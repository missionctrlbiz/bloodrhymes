import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const file = name => fileURLToPath(new URL('../build/proof/' + name, import.meta.url));
const audioOnly = process.argv.includes('--audio-only');
const bytes = audioOnly ? '' : readFileSync(file('rhyme.wasm')).toString('base64');
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
try {
  const context = await browser.newContext({offline:true, serviceWorkers:'block'});
  const requests = [];
  await context.route('**/*', route => { requests.push(route.request().url()); return route.abort(); });
  const page = await context.newPage();
  const result = await page.evaluate(async bytes => {
    const rate = 48000, repeats = 20, frames = rate * 8; // four bars at 120 bpm
    const ctx = new OfflineAudioContext(1, frames * repeats, rate);
    const buffer = ctx.createBuffer(1, frames + 512, rate);
    buffer.getChannelData(0)[256] = 1;
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    source.loopStart = 256 / rate;
    source.loopEnd = (frames + 256) / rate;
    source.connect(ctx.destination);
    source.start(0, source.loopStart);
    const output = (await ctx.startRendering()).getChannelData(0);
    const impulses = [];
    for (let i=0; i<output.length; i++) if (output[i] > .5) impulses.push(i);
    const errors = impulses.map((sample, i) => sample - frames * i);
    let matrix = '';
    if (bytes.length) {
      const { instance } = await WebAssembly.instantiate(Uint8Array.from(atob(bytes), c => c.charCodeAt(0)), {});
      for (let i=0; i<8; i++) for (let j=0; j<8; j++) matrix += instance.exports.rhymes(i,j);
    }
    return {errors, matrix, online:navigator.onLine};
  }, bytes);
  assert.equal(result.online, false);
  assert.deepEqual(result.errors, Array(20).fill(0));
  assert.deepEqual(requests, []);
  console.log('PASS offline Chromium, 20 four-bar loops at 48 kHz, zero sample drift');
  if (!audioOnly) {
    const families = ['AY T','AY T','AY M','IY D','EH D','IY D','EH D','AY T'];
    const expected = families.flatMap((a,i) => families.map((b,j) => Number(i!==j && a===b))).join('');
    assert.equal(result.matrix, expected);
    assert.equal(execFileSync(file('rhyme.exe'), {encoding:'utf8'}).trim(), expected);
    console.log('PASS all 64 native and browser comparisons against expected families');
  }
} finally { await browser.close(); }

