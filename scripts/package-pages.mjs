import { createHash } from 'node:crypto';
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { brotliCompressSync, constants, gzipSync } from 'node:zlib';

const root = fileURLToPath(new URL('../', import.meta.url));
const site = join(root, 'dist/pages');

function outputPath(path) {
  const output = join(site, path);
  mkdirSync(dirname(output), { recursive: true });
  return output;
}

function copy(path, destination = path) {
  copyFileSync(join(root, path), outputPath(destination));
}

function write(path, data) {
  writeFileSync(outputPath(path), data);
}

for (const path of [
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
  copy(path);
}

const digests = {};
for (const [name, path] of [
  ['cmudict', 'corpus/cmudict.dict'],
  ['wordnet', 'corpus/wordnet.tsv'],
]) {
  const source = readFileSync(join(root, path));
  const brotli = brotliCompressSync(source, {
    params: { [constants.BROTLI_PARAM_QUALITY]: 11 },
  });
  const gzip = gzipSync(source, { level: 9 });
  const packed = { brotli, gzip };
  digests[name] = {};
  for (const [format, bytes] of Object.entries(packed)) {
    const hash = createHash('sha256').update(bytes).digest('hex').slice(0, 20);
    const output = `corpus/packed/${name}-${format}-${hash}.bin`;
    digests[name][format] = output;
    write(output, bytes);
  }
  console.log(`${name}: ${source.length} bytes raw, ${brotli.length} Brotli, ${gzip.length} gzip`);
}

function selectCorpus(assets) {
  for (const format of ['brotli', 'gzip']) {
    try {
      new DecompressionStream(format);
      return { format, paths: [assets.cmudict[format], assets.wordnet[format]] };
    } catch {
      // Try the next format if this browser lacks a streaming decoder.
    }
  }
  return { paths: ['corpus/cmudict.dict', 'corpus/wordnet.tsv'] };
}

const initializer = `const getHostedCorpus = () => (${selectCorpus.toString()})(${JSON.stringify(digests)});`;
const engine = readFileSync(join(root, 'apps/web/engine.js'), 'utf8');
write('apps/web/engine.js', `${initializer}\nself.bloodHostedCorpus = getHostedCorpus;\n${engine}`);

const studio = readFileSync(join(root, 'apps/web/index.html'), 'utf8');
write('apps/web/index.html', studio.replace('<html lang="en">', '<html lang="en" data-hosting="static">'));
copy('apps/landing/index.html', 'index.html');
copy('apps/landing/landing.css', 'landing.css');
copy('apps/landing/landing.js', 'landing.js');
for (const name of ['write', 'explore', 'rehearse']) copy('docs/assets/' + name + '.png', 'media/' + name + '.png');
copy('docs/assets/hero-banner.webp', 'media/studio.webp');

const warmup = readFileSync(join(root, 'apps/landing/warm-studio.js'), 'utf8');
write('warm-studio.js', `${initializer}\n${warmup}`);
write('_headers', '/corpus/packed/*\n  Cache-Control: public, max-age=31536000, immutable\n');
