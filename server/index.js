// Optional backend, no dependencies: keeps the round history so several devices share it, and runs large simulations.
// Settings: ACCESS_KEY (required), ALLOW_ORIGIN (the address of the app), DATA_DIR, PORT.
import { createServer } from 'node:http';
import { timingSafeEqual, createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync, renameSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { pool } from '../tools/pool.js';
import { merge, summary } from '../app/engine/sim.js';
import { BOTS } from '../app/engine/bots.js';
const { ACCESS_KEY, ALLOW_ORIGIN = '', DATA_DIR = './data', PORT = 8109 } = process.env;
if (!ACCESS_KEY || ACCESS_KEY.length < 16) { console.error('Set ACCESS_KEY to a random text of at least 16 characters.'); process.exit(1); }
mkdirSync(DATA_DIR, { recursive: true });
const file = join(DATA_DIR, 'rounds.json'), rounds = new Map((existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : []).map(r => [r.id, r]));
const hash = s => createHash('sha256').update(s).digest(), key = hash('Bearer ' + ACCESS_KEY);
const save = () => { writeFileSync(file + '.tmp', JSON.stringify([...rounds.values()])); renameSync(file + '.tmp', file); };
const num = x => typeof x === 'number' && Number.isFinite(x);
const valid = r => r && typeof r.id === 'string' && r.id.length < 60 && num(r.at) && num(r.rank) && Array.isArray(r.scores) && r.scores.length === 4 && r.scores.every(num) && Array.isArray(r.games) && r.games.length <= 16;
const body = q => new Promise((ok, no) => { let s = ''; q.setEncoding('utf8'); q.on('data', d => { s += d; if (s.length > 5e6) { no(new Error('Too large')); q.destroy(); } }); q.on('end', () => { try { ok(JSON.parse(s)); } catch (e) { no(e); } }); });
let busy = false;
createServer(async (q, r) => {
  const send = (code, x) => r.writeHead(code, { 'content-type': 'application/json' }).end(JSON.stringify(x));
  if (ALLOW_ORIGIN) { r.setHeader('access-control-allow-origin', ALLOW_ORIGIN); r.setHeader('access-control-allow-headers', 'authorization,content-type'); r.setHeader('vary', 'origin'); }
  if (q.method === 'OPTIONS') return r.writeHead(204).end();
  const path = new URL(q.url, 'http://x').pathname;
  if (path === '/health') return send(200, { ok: true });
  if (!timingSafeEqual(hash(q.headers.authorization || ''), key)) return send(401, { error: 'Wrong key' });
  try {
    if (path === '/rounds' && q.method === 'GET') return send(200, [...rounds.values()]);
    if (path === '/rounds' && q.method === 'POST') {
      const list = await body(q); if (!Array.isArray(list) || !list.every(valid)) return send(400, { error: 'Not a list of rounds' });
      let added = 0; for (const x of list) if (!rounds.has(x.id)) { rounds.set(x.id, x); added++; }
      if (added) save();
      return send(200, [...rounds.values()]);
    }
    if (path === '/simulate' && q.method === 'POST') { // { players:[4 bot keys], rounds, seed, minPoints }
      const b = await body(q), n = Math.min(4000, Math.max(1, b.rounds | 0));
      if (!Array.isArray(b.players) || b.players.length !== 4 || !b.players.every(k => Object.hasOwn(BOTS, k))) return send(400, { error: 'players: four of ' + Object.keys(BOTS).join(', ') });
      if (busy) return send(429, { error: 'Another simulation is running' });
      busy = true;
      try {
        const stats = {}, seed = b.seed | 0 || 1, rules = { minPoints: b.minPoints === 0 ? 0 : 5 };
        await pool(Array.from({ length: n }, (_, i) => ({ id: i, keys: [0, 1, 2, 3].map(s => b.players[(s + i) % 4]), seed: seed + (i >> 2), rules })), x => merge(stats, x.stats));
        return send(200, Object.fromEntries(Object.entries(stats).map(([k, a]) => [k, summary(a)])));
      } finally { busy = false; }
    }
    send(404, { error: 'Not found' });
  } catch (e) { if (!r.headersSent) send(e instanceof SyntaxError ? 400 : 500, { error: e instanceof SyntaxError ? 'Bad JSON' : 'Server error' }); if (!(e instanceof SyntaxError)) console.error(e); }
}).listen(PORT, () => console.log('Backend on port ' + PORT));
