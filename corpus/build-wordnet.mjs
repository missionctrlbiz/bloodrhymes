import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const corpusDir = join(root, 'corpus');
const cacheDir = join(root, 'build', 'corpus-cache');
const tarballUrl = 'https://registry.npmjs.org/wordnet-db/-/wordnet-db-3.1.14.tgz';
const expectedTarSha256 = '9b93831ae01771d02f360c1ebf3fe415ed2426a31f2201cb0943025c7403e79a';

mkdirSync(cacheDir, { recursive: true });
const tgzPath = join(cacheDir, 'wordnet-db-3.1.14.tgz');
if (!existsSync(tgzPath)) {
  const res = await fetch(tarballUrl);
  if (!res.ok) throw new Error(`Failed to fetch ${tarballUrl}: ${res.status}`);
  writeFileSync(tgzPath, Buffer.from(await res.arrayBuffer()));
}
const actualSha = createHash('sha256').update(readFileSync(tgzPath)).digest('hex');
if (actualSha !== expectedTarSha256) {
  throw new Error(`WordNet archive SHA-256 mismatch: expected ${expectedTarSha256}, got ${actualSha}`);
}

const dictDir = join(cacheDir, 'package', 'dict');
if (!existsSync(join(dictDir, 'data.noun'))) {
  execFileSync('tar', ['-xzf', tgzPath, '-C', cacheDir], { stdio: 'inherit' });
}

// Extract official WordNet 3.1 license header from data.noun lines 1..29
const dataNounHeader = readFileSync(join(dictDir, 'data.noun'), 'utf8')
  .split(/\r?\n/)
  .slice(0, 29)
  .map((l) => l.replace(/^\s*\d+\s?/, '').trimEnd())
  .join('\n')
  .trim() + '\n';
writeFileSync(join(corpusDir, 'WORDNET-LICENSE'), dataNounHeader, 'utf8');

// Load CMUdict normalized word set
const cmuWords = new Set();
for (const row of readFileSync(join(corpusDir, 'cmudict.dict'), 'utf8').split(/\r?\n/)) {
  const clean = row.split('#')[0].trim();
  if (!clean || clean.startsWith(';;;')) continue;
  const sp = clean.indexOf(' ');
  if (sp < 0) continue;
  let key = clean.slice(0, sp).toLowerCase().replace(/’/g, "'");
  const paren = key.indexOf('(');
  if (paren > 0 && key.endsWith(')')) key = key.slice(0, paren);
  if (/^[a-z][a-z'-]*$/.test(key)) cmuWords.add(key);
}

const POS_FILES = [
  ['n', 'noun', 'data.noun', 'index.noun'],
  ['v', 'verb', 'data.verb', 'index.verb'],
  ['a', 'adj', 'data.adj', 'index.adj'],
  ['r', 'adv', 'data.adv', 'index.adv'],
];
const POS_CODE_TO_NAME = { n: 'noun', v: 'verb', a: 'adj', s: 'adj', r: 'adv' };

// Map key `${posCode}:${offset}` -> synset object
const synsets = new Map();

function cleanLemma(raw) {
  return raw.replace(/\([^)]*\)$/, '').replace(/_/g, ' ').toLowerCase().trim();
}

function cleanGloss(rawGloss) {
  let g = rawGloss.trim();
  // Remove quoted example sentences after semicolon to keep compact & crisp
  const parts = g.split(';').map((s) => s.trim()).filter((s) => s && !s.startsWith('"'));
  g = (parts[0] || g.split('"')[0] || g).replace(/\s+/g, ' ').trim();
  if (g.length > 130) g = g.slice(0, 127).trimEnd() + '...';
  return g.replace(/[\t\r\n]/g, ' ');
}

for (const [posCode, , dataFile] of POS_FILES) {
  const lines = readFileSync(join(dictDir, dataFile), 'utf8').split(/\r?\n/);
  for (const line of lines) {
    if (!line || line.startsWith(' ')) continue;
    const bar = line.indexOf('|');
    if (bar < 0) continue;
    const meta = line.slice(0, bar).trim().split(/\s+/);
    const gloss = cleanGloss(line.slice(bar + 1));
    const offset = meta[0];
    const ssType = meta[2];
    const wCnt = parseInt(meta[3], 16);
    const words = [];
    let idx = 4;
    for (let i = 0; i < wCnt; i++) {
      words.push(cleanLemma(meta[idx]));
      idx += 2;
    }
    const pCnt = parseInt(meta[idx++], 10);
    const ptrs = [];
    for (let i = 0; i < pCnt; i++) {
      const sym = meta[idx];
      const targetOffset = meta[idx + 1];
      const targetPos = meta[idx + 2];
      const srcTgt = meta[idx + 3];
      idx += 4;
      ptrs.push({ sym, targetKey: `${targetPos === 's' ? 'a' : targetPos}:${targetOffset}`, srcTgt });
    }
    synsets.set(`${posCode}:${offset}`, {
      key: `${posCode}:${offset}`,
      pos: POS_CODE_TO_NAME[ssType] || POS_CODE_TO_NAME[posCode],
      words,
      ptrs,
      gloss,
    });
  }
}

// Collect multiword idioms & map component headwords -> idioms
const headwordIdioms = new Map();
const idiomEntries = [];
const STOP_HEADS = new Set(['a', 'an', 'the', 'of', 'in', 'on', 'at', 'to', 'for', 'by', 'with', 'and', 'or', 'as', 'is', 'be', 'it', 'up', 'out']);

for (const [, , , indexFile] of POS_FILES) {
  const posCode = indexFile.endsWith('noun') ? 'n' : indexFile.endsWith('verb') ? 'v' : indexFile.endsWith('adj') ? 'a' : 'r';
  const lines = readFileSync(join(dictDir, indexFile), 'utf8').split(/\r?\n/);
  for (const line of lines) {
    if (!line || line.startsWith(' ')) continue;
    const parts = line.trim().split(/\s+/);
    const rawLemma = parts[0];
    if (!rawLemma.includes('_')) continue;
    const phrase = rawLemma.replace(/_/g, ' ').toLowerCase();
    const tokens = phrase.split(' ').filter(Boolean);
    if (tokens.length < 2 || tokens.length > 4) continue;
    if (!tokens.every((t) => /^[a-z'-]+$/.test(t) && cmuWords.has(t))) continue;
    const pCnt = parseInt(parts[3], 10);
    const tagSenseCntIdx = 4 + pCnt + 1;
    const tagCnt = parseInt(parts[tagSenseCntIdx], 10) || 0;
    const firstOffset = parts[tagSenseCntIdx + 1];
    const ss = synsets.get(`${posCode}:${firstOffset}`);
    if (!ss || !ss.gloss) continue;
    // Prefer tagged / common idioms & verbal phrases so we don't bloat with obscure binomial taxonomy
    if (tagCnt < 1 && posCode === 'n' && tokens.length > 2) continue;
    if (tagCnt < 1 && /\b(genus|species|family|acid|syndrome|disease|artery|vein|nerve|muscle)\b/i.test(ss.gloss)) continue;
    let addedToHead = false;
    for (const tok of tokens) {
      if (STOP_HEADS.has(tok) || tok.length < 3) continue;
      let arr = headwordIdioms.get(tok);
      if (!arr) { arr = []; headwordIdioms.set(tok, arr); }
      if (arr.length < 5 && !arr.some((x) => x.phrase === phrase)) {
        arr.push({ phrase, tagCnt, ss });
        addedToHead = true;
      }
    }
    if (addedToHead && (tagCnt >= 1 || posCode === 'v' || posCode === 'r')) {
      idiomEntries.push({ phrase, posCode, ss, tagCnt });
    }
  }
}

function addUnique(list, candidate, selfTerm, maxCount) {
  if (list.length >= maxCount) return;
  if (!candidate || candidate === selfTerm) return;
  if (!/^[a-z][a-z '-]{1,26}$/.test(candidate)) return;
  const toks = candidate.split(' ');
  if (toks.length > 3) return;
  if (toks.length === 1 && !cmuWords.has(candidate)) return;
  if (!list.includes(candidate)) list.push(candidate);
}

const rows = [];
const seenIds = new Set();

function emitSense(term, posLabel, senseNum, ss, lemmaIdx) {
  const id = `${term.replace(/ /g, '_')}.${posLabel[0]}.${senseNum}`;
  if (seenIds.has(id)) return;
  seenIds.add(id);

  const synonyms = [];
  const antonyms = [];
  const family = [];
  const related = [];

  for (const w of ss.words) addUnique(synonyms, w, term, 6);

  for (const p of ss.ptrs) {
    const target = synsets.get(p.targetKey);
    if (!target) continue;
    const srcIdx = parseInt(p.srcTgt.slice(0, 2), 16);
    const tgtIdx = parseInt(p.srcTgt.slice(2, 4), 16);
    if (srcIdx !== 0 && lemmaIdx > 0 && srcIdx !== lemmaIdx) continue;
    const picked = tgtIdx > 0 && target.words[tgtIdx - 1] ? [target.words[tgtIdx - 1]] : target.words.slice(0, 2);

    if (p.sym === '!') {
      for (const w of picked) addUnique(antonyms, w, term, 4);
    } else if (p.sym === '+' || p.sym === '\\' || p.sym === '<') {
      for (const w of picked) addUnique(family, w, term, 5);
    } else if (p.sym === '&' || p.sym === '$') {
      for (const w of picked) addUnique(synonyms, w, term, 6);
    } else if ('@~*>;#%=c'.includes(p.sym[0])) {
      for (const w of picked) addUnique(related, w, term, 6);
    }
  }

  const idioms = (headwordIdioms.get(term) || [])
    .sort((a, b) => b.tagCnt - a.tagCnt || a.phrase.localeCompare(b.phrase))
    .slice(0, 4)
    .map((x) => x.phrase);

  rows.push([
    id,
    term,
    posLabel,
    ss.gloss,
    synonyms.join(','),
    antonyms.join(','),
    family.join(','),
    related.join(','),
    idioms.join(','),
  ].join('\t'));
}

// Emit single-word entries present in CMUdict (top 2 senses per POS in frequency order)
for (const [posCode, posName, , indexFile] of POS_FILES) {
  const lines = readFileSync(join(dictDir, indexFile), 'utf8').split(/\r?\n/);
  for (const line of lines) {
    if (!line || line.startsWith(' ')) continue;
    const parts = line.trim().split(/\s+/);
    const lemma = parts[0].toLowerCase();
    if (lemma.includes('_') || !cmuWords.has(lemma)) continue;
    const synsetCnt = parseInt(parts[2], 10);
    const pCnt = parseInt(parts[3], 10);
    const firstOffsetIdx = 4 + pCnt + 2;
    const limit = Math.min(synsetCnt, 2);
    for (let s = 0; s < limit; s++) {
      const offset = parts[firstOffsetIdx + s];
      const ss = synsets.get(`${posCode}:${offset}`);
      if (!ss || !ss.gloss) continue;
      const lemmaIdx = ss.words.indexOf(lemma) + 1;
      emitSense(lemma, posName, s + 1, ss, lemmaIdx);
    }
  }
}

// Emit top multiword idioms directly searchable as terms
idiomEntries
  .sort((a, b) => b.tagCnt - a.tagCnt || a.phrase.localeCompare(b.phrase))
  .slice(0, 2500)
  .forEach((entry) => {
    emitSense(entry.phrase, 'idiom', 1, entry.ss, 0);
  });

rows.sort((a, b) => a.split('\t', 1)[0].localeCompare(b.split('\t', 1)[0]));
const header = '# BloodRhymes lexical graph v1 (derived from Princeton WordNet 3.1; see WORDNET-LICENSE)\n# id\tterm\tpos\tgloss\tsynonyms\tantonyms\tfamily\trelated\tidioms\n';
const outPath = join(corpusDir, 'wordnet.tsv');
writeFileSync(outPath, header + rows.join('\n') + '\n', 'utf8');

const tsvSha = createHash('sha256').update(readFileSync(outPath)).digest('hex');
const licSha = createHash('sha256').update(readFileSync(join(corpusDir, 'WORDNET-LICENSE'))).digest('hex');
console.log(JSON.stringify({ rows: rows.length, bytes: readFileSync(outPath).length, wordnetTsvSha256: tsvSha, wordnetLicenseSha256: licSha }, null, 2));
