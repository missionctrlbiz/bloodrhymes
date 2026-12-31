// CI smoke test for the BloodRhymes WASM engine under Node.
//
// It exercises the exact export path used by apps/web/engine.js and
// mcp/server.mjs (open_studio + lookup_index), not the stateless query
// entry used by the browser parity suite in cli/test.mjs.
//
// Run after `node cli/build.mjs` has produced build/bloodrhymes.wasm:
//   node scripts/ci-wasm-smoke.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(root, p));

const wasmBytes = read('build/bloodrhymes.wasm');
const dictBytes = read('corpus/cmudict.dict');
const lexBytes = read('corpus/wordnet.tsv');

const { instance } = await WebAssembly.instantiate(wasmBytes, {});
const e = instance.exports;
assert.ok(e.memory, 'wasm memory export missing');
e.__wasm_call_ctors?.();

const put = (bytes) => {
  const ptr = e.blood_alloc(bytes.length, 16) >>> 0;
  if (!ptr) throw new Error('blood_alloc returned null');
  new Uint8Array(e.memory.buffer, ptr, bytes.length).set(bytes);
  return ptr;
};

const cap = 1048576;
const dPtr = put(dictBytes);
const lPtr = put(lexBytes);
const outPtr = put(new Uint8Array(cap));

const handle = e.open_studio(dPtr, dictBytes.length, lPtr, lexBytes.length, outPtr, 0);
e.blood_free(dPtr, dictBytes.length);
e.blood_free(lPtr, lexBytes.length);
assert.ok(handle, 'open_studio returned no index handle');

function lookup(text, mode, limit = 24) {
  const input = Buffer.from(text, 'utf8');
  const p = put(input);
  let n;
  try {
    n = e.lookup_index(handle, p, input.length, mode, outPtr, cap);
  } finally {
    e.blood_free(p, input.length);
  }
  if (n < 0) throw new Error(`lookup_index(${JSON.stringify(text)}, mode ${mode}) failed with ${n}`);
  if (n === 0) return [];
  return JSON.parse(Buffer.from(e.memory.buffer, outPtr, n).toString('utf8'));
}

// Mode 0 = exact rhyme ranking (same default the web worker requests).
const leave = lookup('leave', 0, 24);
assert.ok(Array.isArray(leave) && leave.length > 0, 'expected rhyme hits for "leave"');
const words = leave
  .map((h) => h?.entry?.word ?? h?.word ?? '')
  .filter(Boolean)
  .map((w) => String(w).toLowerCase());

for (const expected of ['believe', 'achieve', 'grieve']) {
  assert.ok(
    words.includes(expected),
    `expected common songwriting rhyme "${expected}" in results for "leave"; got: ${words.slice(0, 12).join(', ')}`,
  );
}
// Note: the raw engine ranks phonetic matches (including rare tokens such as
// aviv/aleve). The web UI's signal.js re-ranks and demotes that noise; this
// smoke covers the engine contract, not the browser ranking policy.

// Mode 2 = syllable count / pronunciation analysis.
const syllables = lookup('memory', 2);
assert.ok(Array.isArray(syllables) && syllables.length > 0, 'expected syllable result for "memory"');
assert.equal(syllables[0].syllables, 3, `memory should be 3 syllables, got ${syllables[0].syllables}`);

console.log('PASS Node WASM smoke: open_studio + lookup_index (rhyme + syllables)');
console.log(`  leave top rhymes: ${words.slice(0, 8).join(', ')}`);
console.log(`  memory syllable payload: ${JSON.stringify(syllables[0]).slice(0, 120)}`);
