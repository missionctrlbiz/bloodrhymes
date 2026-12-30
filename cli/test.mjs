import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const path = (name) => fileURLToPath(new URL('../' + name, import.meta.url));
const read = (name) => readFileSync(path(name));
for (const [name, hash] of Object.entries(JSON.parse(read('corpus/manifest.json')).sha256)) {
  assert.equal(createHash('sha256').update(read('corpus/' + name)).digest('hex'), hash, name);
}
function run(args, status = 0) {
  const exe = path(process.platform === 'win32' ? 'build/cli/bloodrhymes.exe' : 'build/cli/bloodrhymes');
  const r = spawnSync(exe, args, { cwd: tmpdir(), encoding: 'utf8', timeout: 45000 });
  assert.equal(r.status, status, r.error?.message || r.stderr);
  if (status) assert.equal(r.stdout, '');
  return r;
}

assert.match(run(['--help']).stdout, /map/);
assert.match(run(['search-kb', 'test'], 2).stderr, /unavailable/);
assert.match(run(['map', 'echo', '--lexicon', 'missing.tsv'], 2).stderr, /unavailable/i);
assert.match(run(['rhyme', 'zzzzzzunknown'], 2).stderr, /Unknown/);
assert.match(run(['rhyme', 'night', '--dict', 'missing.dict'], 2).stderr, /unavailable/);
assert.match(run(['rhyme', 'night', '--limit', '0'], 2).stderr, /Limit/);

const fixture = path('cli/sample.dict');
const invalid = run(['syllables', 'read', '--dict', fixture, '--json']);
assert.match(invalid.stderr, /row 4/);
assert.equal(JSON.parse(invalid.stdout).length, 2);

// Verify custom pronunciation overrides file
const tmpOvr = join(tmpdir(), `bloodrhymes-ovr-${process.pid}.dict`);
writeFileSync(tmpOvr, 'akobo AA0 K OW1 B OW0\n', 'utf8');
try {
  const ovrSyl = JSON.parse(run(['syllables', 'akobo', '--overrides', tmpOvr, '--json']).stdout);
  assert.equal(ovrSyl[0].syllables, 3);
  assert.equal(ovrSyl[0].entry.stress, '010');
} finally {
  rmSync(tmpOvr, { force: true });
}

// Verify v0.3 relationship modes & Why? explanations on full CMUdict + WordNet
const visual = JSON.parse(run(['rhyme', 'love', '--mode', 'visual', '--json']).stdout);
assert.ok(visual.some((h) => h.entry.word === 'move' && h.kind === 'visual' && h.why.includes('-ove')));

const compound = JSON.parse(run(['rhyme', 'echo', '--mode', 'compound', '--json']).stdout);
assert.ok(compound.some((h) => h.entry.word === 'let go' && h.kind === 'compound'));

const multi = JSON.parse(run(['rhyme', 'telemetry', '--mode', 'multi', '--json']).stdout);
assert.ok(multi.length > 0 && multi.every((h) => h.syllables >= 2));

const fits = JSON.parse(run(['fits', 'memory', '--target-syllables', '3', '--meaning', 'music', '--vocab', 'symphony', '--json']).stdout);
assert.ok(fits.slice(0, 3).some((h) => h.entry.word === 'symphony' && h.why.includes('song pad')));
assert.ok(fits.slice(0, 3).some((h) => h.why.includes("fits meaning 'music'")));

const cases = [
  ['rhyme', 'light', 0],
  ['rhyme', 'night', 1],
  ['syllables', 'read', 2],
  ['syllables', 'good night', 2],
  ['analyze', 'Day light! / |\nGood night |\nzzzzzzunknown', 3],
  ['map', 'term=echo\tsense=\tlimit=16', 4],
  ['explore', 'anchor=echo\tmode=compound\tphrases=1\tlimit=10', 5],
];

const expected = cases.map(([cmd, text, mode]) => {
  const cliArgs =
    mode === 4
      ? ['map', 'echo', '--limit', '16', '--json']
      : mode === 5
        ? ['rhyme', 'echo', '--mode', 'compound', '--limit', '10', '--json']
        : [cmd, text, '--json', ...(mode === 1 ? ['--mode', 'near'] : [])];
  const r = run(cliArgs);
  assert.equal(r.stderr, '');
  return JSON.parse(r.stdout);
});

assert.deepEqual(expected[0], JSON.parse(run(['rhyme', 'LIGHT', '--json']).stdout));
assert.ok(expected[0].length && expected[0].every((h) => h.entry.tail === 'AY1 T' && h.distance === 0 && h.kind === 'exact'));
assert.ok(expected[1].length && expected[1].every((h) => h.distance > 0 && h.entry.tail !== 'AY1 T' && h.kind === 'slant'));
assert.equal(expected[2].length, 2);
assert.equal(expected[3][0].syllables, 2);
assert.deepEqual(expected[4].map((l) => l.group), [1, 1, 0]);
assert.equal(expected[4][0].family, 'A');
assert.equal(expected[4][0].bars, 1);
assert.equal(expected[4][0].breaths, 1);
assert.deepEqual(expected[4][2].unknown, ['zzzzzzunknown']);
assert.equal(expected[5].term, 'echo');
assert.ok(expected[5].senses.length >= 2 && expected[5].idioms.length >= 1 && expected[5].edges.length >= 6);
assert.ok(expected[6].some((h) => h.entry.word === 'let go'));
console.log('PASS corpus checksums, v0.3 CLI contract, relationship modes, WordNet map and rankings');

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
try {
  const ctx = await browser.newContext({ offline: true });
  const page = await ctx.newPage();
  const combinedBundle = Buffer.concat([
    read('corpus/cmudict.dict'),
    Buffer.from('\n===LEXICON===\n', 'utf8'),
    read('corpus/wordnet.tsv'),
  ]);
  const actual = await page.evaluate(async ({ wasm, dict, cases }) => {
    const decode = (b64) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
    const { instance: { exports: e } } = await WebAssembly.instantiate(decode(wasm), {});
    e.__wasm_call_ctors?.();
    const data = decode(dict);
    function put(bytes) {
      const addr = e.blood_alloc(bytes.length, 16) >>> 0;
      if (!addr) throw Error('allocation failed');
      new Uint8Array(e.memory.buffer, addr, bytes.length).set(bytes);
      return addr;
    }
    const p = put(data), cap = 131072, out = put(new Uint8Array(cap));
    return cases.map(([, text, mode]) => {
      const input = new TextEncoder().encode(text), q = put(input);
      const lim = mode === 4 ? 16 : mode === 5 ? 10 : 20;
      const n = e.query(p, data.length, q, input.length, mode, lim, out, cap);
      e.blood_free(q, input.length);
      if (n < 0) throw Error('lookup failed: ' + n);
      return JSON.parse(new TextDecoder().decode(new Uint8Array(e.memory.buffer, out, n)));
    });
  }, { wasm: read('build/bloodrhymes.wasm').toString('base64'), dict: combinedBundle.toString('base64'), cases });
  assert.deepEqual(actual, expected);
  console.log('PASS seven full-corpus offline Chromium WASM comparisons (including WordNet map & compound phrases)');
} finally {
  await browser.close();
}
