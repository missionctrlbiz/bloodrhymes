import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const base = fileURLToPath(new URL('.', import.meta.url));
const PORT = Number(process.env.PORT || 4173);
const mime = {
  html: 'text/html; charset=utf-8',
  css: 'text/css; charset=utf-8',
  js: 'text/javascript; charset=utf-8',
  wasm: 'application/wasm',
  svg: 'image/svg+xml',
  ico: 'image/x-icon',
  png: 'image/png',
  jpg: 'image/jpeg'
};

const files = new Set([
  'assets/brand/favicon.ico',
  'assets/brand/apple-touch-icon.png',
  'build/bloodrhymes.wasm',
  'corpus/cmudict.dict',
  'corpus/wordnet.tsv',
  'corpus/LICENSE',
  'corpus/WORDNET-LICENSE',
  ...['index.html', 'signal.css', 'signal.js', 'engine.js'].map(name => 'apps/web/' + name),
  ...fs.readdirSync(path.join(base, 'assets/brand')).filter(name => name.endsWith('.svg')).map(name => 'assets/brand/' + name)
]);

// Optional loopback proxy for any OpenAI-compatible gateway (LiteLLM, vLLM, Ollama, OpenAI, etc.)
// Keeps API keys strictly server-side in environment variables — never exposed to the browser.
const PROXY_BASE = (process.env.OPENAI_BASE_URL || '').trim().replace(/\/+$/, '');
const PROXY_KEY = (process.env.OPENAI_API_KEY || '').trim();

http.createServer(async (req, res) => {
  const pathname = (req.url || '/').split('?')[0];

  if (pathname === '/api/proxy/models' && req.method === 'GET') {
    if (!PROXY_BASE) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ error: 'Set OPENAI_BASE_URL (and optional OPENAI_API_KEY) before starting serve-web.mjs. See .env.example.' }));
    }
    try {
      const headers = PROXY_KEY ? { Authorization: 'Bearer ' + PROXY_KEY } : {};
      const r = await fetch(PROXY_BASE + '/models', { headers });
      const text = await r.text();
      res.writeHead(r.status, { 'Content-Type': 'application/json' });
      return res.end(text);
    } catch (err) {
      res.writeHead(502, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ error: String(err.message || err) }));
    }
  }

  if (pathname === '/api/proxy/chat' && req.method === 'POST') {
    if (!PROXY_BASE) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ error: 'Set OPENAI_BASE_URL (and optional OPENAI_API_KEY) before starting serve-web.mjs. See .env.example.' }));
    }
    let body = '';
    for await (const chunk of req) {
      body += chunk;
      if (body.length > 100000) { res.writeHead(413); return res.end('Payload too large'); }
    }
    try {
      const headers = { 'Content-Type': 'application/json', ...(PROXY_KEY ? { Authorization: 'Bearer ' + PROXY_KEY } : {}) };
      const r = await fetch(PROXY_BASE + '/chat/completions', { method: 'POST', headers, body });
      const text = await r.text();
      res.writeHead(r.status, { 'Content-Type': 'application/json' });
      return res.end(text);
    } catch (err) {
      res.writeHead(502, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ error: String(err.message || err) }));
    }
  }

  let file = pathname.slice(1);
  if (file === 'favicon.ico') file = 'assets/brand/favicon.ico';
  if (!file || file === 'apps/web') { res.writeHead(302, { Location: '/apps/web/' }); return res.end(); }
  if (file === 'apps/web/') file += 'index.html';
  if (!files.has(file)) { res.writeHead(404); return res.end('Not found'); }
  res.setHeader('Content-Type', mime[file.split('.').pop()] || 'application/octet-stream');
  res.setHeader('Content-Security-Policy', "default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; media-src 'self' blob: data:; connect-src 'self' blob: http: https:; frame-ancestors 'none'");
  fs.createReadStream(path.join(base, file)).on('error', () => { res.statusCode = 404; res.end(); }).pipe(res);
}).listen(PORT, '127.0.0.1', () => {
  console.log(`BloodRhymes — Lyric Studio running at http://127.0.0.1:${PORT}/apps/web/`);
  if (PROXY_BASE) console.log(`Optional OpenAI-compatible proxy enabled for ${PROXY_BASE}`);
});
