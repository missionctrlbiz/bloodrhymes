import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const site = join(root, 'dist/pages');

for (const path of [
  'apps/web/engine.js',
  'apps/web/signal.js',
  'apps/web/signal.css',
  'assets/brand/favicon.ico',
  'assets/brand/favicon.svg',
  'assets/brand/apple-touch-icon.png',
  'build/bloodrhymes.wasm',
  'corpus/cmudict.dict',
  'corpus/wordnet.tsv',
  'corpus/LICENSE',
  'corpus/WORDNET-LICENSE',
  'LICENSE',
]) {
  const output = join(site, path);
  mkdirSync(dirname(output), { recursive: true });
  copyFileSync(join(root, path), output);
}

const studio = readFileSync(join(root, 'apps/web/index.html'), 'utf8');
writeFileSync(join(site, 'apps/web/index.html'),
  studio.replace('<html lang="en">', '<html lang="en" data-hosting="static">'));
writeFileSync(join(site, 'index.html'), `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<title>BloodRhymes — Lyric Studio</title>
<meta http-equiv="refresh" content="0; url=./apps/web/">
<a href="./apps/web/">Open BloodRhymes</a>
</html>
`);
