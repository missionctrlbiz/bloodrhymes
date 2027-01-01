#!/usr/bin/env node
/**
 * BloodRhymes Local MCP Server (v0.10.0)
 * Zero-dependency stdio JSON-RPC 2.0 server backed directly by Blood WASM,
 * CMUdict, and Princeton WordNet 3.1.
 *
 * Usage:
 *   node mcp/server.mjs
 *   node mcp/server.mjs --allow-kb --kb ./path/to/artist-kb.json
 *
 * Security invariants:
 * - Local read-only only; zero network calls, zero disk writes.
 * - Ordinary logs go strictly to stderr (stdout is reserved for JSON-RPC).
 * - artist_kb_search is refused unless --allow-kb and a readable --kb file are provided.
 */
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
import { fileURLToPath } from 'node:url';

const BASE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ARGS = process.argv.slice(2);
const ALLOW_KB = ARGS.includes('--allow-kb');
const kbFlagIdx = ARGS.indexOf('--kb');
const KB_PATH = kbFlagIdx >= 0 && ARGS[kbFlagIdx + 1] ? path.resolve(ARGS[kbFlagIdx + 1]) : null;

const PROTOCOL_VERSION = '2024-11-05';
const SERVER_INFO = { name: 'bloodrhymes-mcp', version: '0.10.0' };

let engineState = null;

function log(...args) {
  process.stderr.write(`[bloodrhymes-mcp] ${args.join(' ')}\n`);
}

async function ensureEngine() {
  if (engineState) return engineState;
  const wasmBytes = fs.readFileSync(path.join(BASE, 'build/bloodrhymes.wasm'));
  const dictBytes = fs.readFileSync(path.join(BASE, 'corpus/cmudict.dict'));
  const lexBytes = fs.readFileSync(path.join(BASE, 'corpus/wordnet.tsv'));

  const { instance: { exports: e } } = await WebAssembly.instantiate(wasmBytes, {});
  e.__wasm_call_ctors?.();

  const put = (bytes) => {
    const ptr = e.blood_alloc(bytes.length, 16) >>> 0;
    if (!ptr) throw new Error('WASM allocation failed');
    new Uint8Array(e.memory.buffer, ptr, bytes.length).set(bytes);
    return ptr;
  };

  const dPtr = put(dictBytes);
  const lPtr = put(lexBytes);
  const cap = 1048576;
  const outPtr = put(new Uint8Array(cap));
  const handle = e.open_studio(dPtr, dictBytes.length, lPtr, lexBytes.length, outPtr, 0);
  e.blood_free(dPtr, dictBytes.length);
  e.blood_free(lPtr, lexBytes.length);
  if (!handle) throw new Error('Failed to open Blood studio index');

  const query = (text, mode) => {
    const b = Buffer.from(String(text || ''), 'utf8');
    const p = put(b);
    const n = e.lookup_index(handle, p, b.length, mode, outPtr, cap);
    e.blood_free(p, b.length);
    if (n < 0) throw new Error(`Blood lookup failed with code ${n}`);
    if (n === 0) return [];
    const raw = Buffer.from(e.memory.buffer, outPtr, n).toString('utf8');
    return JSON.parse(raw);
  };

  engineState = { query };
  log('Blood WASM index ready (CMUdict + WordNet 3.1).');
  return engineState;
}

function loadKb() {
  if (!ALLOW_KB || !KB_PATH) return null;
  if (!fs.existsSync(KB_PATH)) return null;
  return JSON.parse(fs.readFileSync(KB_PATH, 'utf8'));
}

const TOOLS = [
  {
    name: 'rhyme_lookup',
    description: 'Find exact or near rhymes using the offline Blood phonetic engine (CMUdict).',
    inputSchema: {
      type: 'object',
      properties: {
        word: { type: 'string', description: 'Word or phrase to rhyme against' },
        mode: { type: 'string', enum: ['exact', 'near'], default: 'exact' },
        limit: { type: 'number', minimum: 1, maximum: 100, default: 24 }
      },
      required: ['word']
    }
  },
  {
    name: 'pronunciation_analyze',
    description: 'Analyze lines of lyrics for syllable counts, rhyme families, and stress patterns.',
    inputSchema: {
      type: 'object',
      properties: {
        text: { type: 'string', description: 'Lyric text (newline-separated lines)' }
      },
      required: ['text']
    }
  },
  {
    name: 'dictionary_lookup',
    description: 'Return offline Princeton WordNet 3.1 definitions, synonyms, and idioms for a word.',
    inputSchema: {
      type: 'object',
      properties: {
        term: { type: 'string', description: 'Word to define' },
        limit: { type: 'number', minimum: 1, maximum: 50, default: 20 }
      },
      required: ['term']
    }
  },
  {
    name: 'word_map',
    description: 'Return connected rhymes, synonyms, related words, and idioms for building a word map.',
    inputSchema: {
      type: 'object',
      properties: {
        term: { type: 'string', description: 'Center word of the map' },
        limit: { type: 'number', minimum: 1, maximum: 60, default: 32 }
      },
      required: ['term']
    }
  },
  {
    name: 'artist_kb_search',
    description: 'Read-only search over an explicitly granted local Artist KB JSON export (--allow-kb --kb <file>).',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Keyword to match in songs, lyrics, notes, or overrides' },
        limit: { type: 'number', minimum: 1, maximum: 50, default: 20 }
      },
      required: ['query']
    }
  }
];

function asText(payload) {
  return { content: [{ type: 'text', text: JSON.stringify(payload, null, 2) }] };
}

async function handleToolCall(name, args = {}) {
  if (name === 'artist_kb_search') {
    if (!ALLOW_KB || !KB_PATH) {
      return {
        isError: true,
        content: [{ type: 'text', text: 'artist_kb_search is disabled. Restart with --allow-kb --kb <export.json>.' }]
      };
    }
    const kb = loadKb();
    if (!kb) {
      return {
        isError: true,
        content: [{ type: 'text', text: `KB file not found: ${KB_PATH}` }]
      };
    }
    const q = String(args.query || '').trim().toLowerCase();
    const limit = Math.min(50, Math.max(1, Number(args.limit) || 20));
    const matches = [];
    for (const proj of kb.projects || []) {
      for (const song of proj.songs || []) {
        const sections = song.sections || [];
        const lyrics = song.lyrics || [];
        sections.forEach((sec, i) => {
          for (const line of String(lyrics[i] || '').split('\n')) {
            if (line.trim() && line.toLowerCase().includes(q)) {
              matches.push({ source: `${proj.name} / ${song.title} / ${sec}`, line: line.trim() });
            }
          }
        });
      }
    }
    const overrides = (kb.kb?.overrides || []).filter(o =>
      String(o.word || '').toLowerCase().includes(q) || String(o.say || '').toLowerCase().includes(q)
    );
    return asText({ source: KB_PATH, query: q, lineMatches: matches.slice(0, limit), pronunciationOverrides: overrides });
  }

  const eng = await ensureEngine();
  if (name === 'rhyme_lookup') {
    const word = String(args.word || '').trim().toLowerCase();
    const mode = args.mode === 'near' ? 1 : 0;
    const limit = Math.min(100, Math.max(1, Number(args.limit) || 24));
    const rows = eng.query(word, mode) || [];
    return asText({
      source: 'cmudict+blood-wasm',
      word,
      mode: mode === 1 ? 'near' : 'exact',
      total: rows.length,
      results: rows.slice(0, limit).map(r => ({ word: r.entry?.word, syllables: r.syllables, why: r.why || null }))
    });
  }
  if (name === 'pronunciation_analyze') {
    const text = String(args.text || '');
    const rows = eng.query(text, 3) || [];
    return asText({ source: 'cmudict+blood-wasm', lines: rows });
  }
  if (name === 'dictionary_lookup') {
    const term = String(args.term || '').trim().toLowerCase();
    const limit = Math.min(50, Math.max(1, Number(args.limit) || 20));
    const map = eng.query(`term=${term}\tlimit=${limit}`, 4) || {};
    return asText({ source: 'wordnet-3.1', term, senses: map.senses || [], idioms: map.idioms || [] });
  }
  if (name === 'word_map') {
    const term = String(args.term || '').trim().toLowerCase();
    const limit = Math.min(60, Math.max(1, Number(args.limit) || 32));
    const exact = (eng.query(term, 0) || []).slice(0, 10).map(r => r.entry?.word);
    const near = (eng.query(term, 1) || []).slice(0, 8).map(r => r.entry?.word);
    const map = eng.query(`term=${term}\tlimit=${limit}`, 4) || {};
    const senses = map.senses || [];
    return asText({
      source: 'cmudict+wordnet-3.1',
      term,
      exactRhymes: exact,
      nearRhymes: near,
      synonyms: [...new Set(senses.flatMap(s => s.synonyms || []))].slice(0, 12),
      related: [...new Set(senses.flatMap(s => s.related || []))].slice(0, 12),
      idioms: (map.idioms || []).slice(0, 6)
    });
  }
  throw new Error(`Unknown tool: ${name}`);
}

function send(msg) {
  process.stdout.write(JSON.stringify(msg) + '\n');
}

const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
rl.on('line', async (line) => {
  if (!line.trim()) return;
  let req;
  try {
    req = JSON.parse(line);
  } catch (err) {
    send({ jsonrpc: '2.0', id: null, error: { code: -32700, message: `Parse error: ${err.message}` } });
    return;
  }
  const { id, method, params } = req;
  try {
    if (method === 'initialize') {
      send({
        jsonrpc: '2.0', id,
        result: { protocolVersion: PROTOCOL_VERSION, capabilities: { tools: {} }, serverInfo: SERVER_INFO }
      });
    } else if (method === 'notifications/initialized') {
      // No response required for notifications
    } else if (method === 'tools/list') {
      send({ jsonrpc: '2.0', id, result: { tools: TOOLS } });
    } else if (method === 'tools/call') {
      const result = await handleToolCall(params?.name, params?.arguments);
      send({ jsonrpc: '2.0', id, result });
    } else if (method === 'ping') {
      send({ jsonrpc: '2.0', id, result: {} });
    } else if (id !== undefined) {
      send({ jsonrpc: '2.0', id, error: { code: -32601, message: `Method not found: ${method}` } });
    }
  } catch (err) {
    log('Error handling', method, err.message);
    if (id !== undefined) {
      send({ jsonrpc: '2.0', id, error: { code: -32000, message: err.message } });
    }
  }
});

log('Started. Public dictionary tools ready.', ALLOW_KB ? `KB search enabled (${KB_PATH})` : 'KB search disabled.');
