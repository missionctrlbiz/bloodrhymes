// Stages the runnable BloodRhymes web distribution into
// dist/BloodRhymes-Web/ — the same runtime file set as the v0.10.0 web zip:
// static app, prebuilt WASM, corpus, brand assets, MCP server and docs art.
//
// The folder is intentionally runnable: `node serve-web.mjs` from its root.
// CI zips the staged folder into the downloadable artifact.
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outRoot = join(root, 'dist');
const stage = join(outRoot, 'BloodRhymes-Web');

const files = [
  '.env.example',
  'LICENSE',
  'package.json',
  'README.md',
  'serve-web.mjs',
  'build/bloodrhymes.wasm',
];

const dirs = [
  'config',
  'corpus',
  'mcp',
  'apps/web',
  'assets/brand',
  'docs/assets',
];

const required = [
  'serve-web.mjs',
  'apps/web/index.html',
  'apps/web/signal.js',
  'apps/web/signal.css',
  'apps/web/engine.js',
  'build/bloodrhymes.wasm',
  'corpus/cmudict.dict',
  'corpus/wordnet.tsv',
  'assets/brand/favicon.ico',
];

rmSync(stage, { recursive: true, force: true });
mkdirSync(stage, { recursive: true });

for (const rel of files) {
  const src = join(root, rel);
  if (!existsSync(src)) throw new Error(`required file missing before packaging: ${rel}`);
  const dst = join(stage, rel);
  mkdirSync(dirname(dst), { recursive: true });
  cpSync(src, dst);
}

for (const rel of dirs) {
  const src = join(root, rel);
  if (!existsSync(src)) throw new Error(`required directory missing before packaging: ${rel}`);
  cpSync(src, join(stage, rel), { recursive: true });
}

for (const rel of required) {
  if (!existsSync(join(stage, rel))) throw new Error(`staged package is missing ${rel}`);
}

let count = 0;
let bytes = 0;
function walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else {
      count += 1;
      bytes += statSync(full).size;
    }
  }
}
walk(stage);

console.log(`Staged web package at ${stage}`);
console.log(`  ${count} files · ${(bytes / 1024 / 1024).toFixed(2)} MiB`);
for (const rel of required) console.log(`  ok  ${rel}`);
