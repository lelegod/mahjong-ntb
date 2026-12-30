// Serves the game and the accounts API from one address. Each user can only reach their own data.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { extname, join, sep } from 'node:path';
import { gzipSync } from 'node:zlib';
import { tx } from './db.js';
import { checkPassword, DAYS, hashPassword, hashToken, Limit, nameOk, newSession, passOk } from './auth.js';

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.webmanifest': 'application/manifest+json' };
const HEADERS = {
  'x-content-type-options': 'nosniff', 'referrer-policy': 'same-origin', 'strict-transport-security': 'max-age=15552000',
  'content-security-policy': "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'",
};
const MAX_ROUNDS = 5000, COOKIE = 'mj_session';

class Fail extends Error { constructor(status, code) { super(code); this.status = status; } }
const num = x => typeof x === 'number' && Number.isFinite(x), size = x => JSON.stringify(x).length;
const plain = x => !!x && typeof x === 'object' && !Array.isArray(x);
const okRound = r => plain(r) && typeof r.id === 'string' && r.id.length < 60 && num(r.at) && (r.done === undefined || num(r.done)) && num(r.rank) && Array.isArray(r.scores) && r.scores.length === 4 && r.scores.every(num)
  && Array.isArray(r.bots) && Array.isArray(r.games) && r.games.length <= 16 && r.games.every(plain) && size(r) < 20000;
const okSave = {
  round: v => v === null || plain(v) && plain(v.cfg) && Array.isArray(v.answers) && size(v) < 100000,
  set: v => plain(v) && size(v) < 2000,
};

function loadFiles(root) {
  const files = new Map();
  for (const e of readdirSync(root, { recursive: true, withFileTypes: true })) if (e.isFile()) {
    const full = join(e.parentPath, e.name), path = '/' + full.slice(root.length).split(sep).filter(Boolean).join('/'), body = readFileSync(full), type = TYPES[extname(e.name)];
    if (!type) continue;
    const f = { type, body, gz: /text|json|svg/.test(type) ? gzipSync(body) : null, etag: `"${createHash('sha256').update(body).digest('base64url').slice(0, 20)}"` };
    files.set(path, f); if (path === '/index.html') files.set('/', f);
  }
  return files;
}
const readJson = q => new Promise((ok, no) => {
  const parts = []; let n = 0;
  q.on('data', d => { n += d.length; if (n > 2e6) { no(new Fail(413, 'too_large')); q.removeAllListeners('data'); q.resume(); } else parts.push(d); });
  q.on('end', () => { try { const x = JSON.parse(Buffer.concat(parts)); if (!plain(x)) throw 0; ok(x); } catch { no(new Fail(400, 'bad_request')); } });
  q.on('error', no);
});

export function createApp(db, root) {
  const files = loadFiles(root);
  const perName = new Limit(10, 15), perIp = new Limit(60, 15), signups = new Limit(40, 60);
  const ip = q => String(q.headers['x-forwarded-for'] || '').split(',').pop().trim() || q.socket.remoteAddress; // the last entry is the one the proxy itself added
  const token = q => /(?:^|;\s*)mj_session=([\w-]{43})(?:;|$)/.exec(q.headers.cookie || '')?.[1];
  const cookie = (q, r, value, age) => r.setHeader('set-cookie', `${COOKIE}=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${age}${q.headers['x-forwarded-proto'] === 'https' ? '; Secure' : ''}`);
  const signIn = async (q, r, c, u) => { const t = await newSession(c, u.id); cookie(q, r, t, DAYS * 86400); return { user: { id: +u.id, name: u.name }, now: Date.now() }; };
  const me = async q => {
    const t = token(q), u = t && (await db.query('select u.*, s.expires_at from sessions s join users u on u.id = s.user_id where s.token = $1 and s.expires_at > now()', [hashToken(t)])).rows[0];
    if (!u) throw new Fail(401, 'signed_out');
    return u;
  };
  /** Checks a password, with a limit on wrong tries per name and per address. */
  const verify = async (q, name, pass, stored) => {
    const a = ip(q), k = String(name).toLowerCase().slice(0, 40) + ' ' + a;
    if (perName.full(k) || perIp.full(a)) throw new Fail(429, 'too_many');
    perName.add(k); perIp.add(a); // counted before the slow check, so many tries at once do not slip through
    if (typeof pass !== 'string' || pass.length > 200 || !await checkPassword(pass, stored)) throw new Fail(403, 'wrong');
    perName.clear(k);
  };

  const api = {
    async 'GET /api/me'(q) { const t = token(q); if (!t) return { user: null, now: Date.now() }; try { const u = await me(q); return { user: { id: +u.id, name: u.name }, now: Date.now() }; } catch (e) { if (e instanceof Fail) return { user: null, now: Date.now() }; throw e; } },
    async 'POST /api/signup'(q, r, b) {
      if (!nameOk(b.username)) throw new Fail(400, 'bad_name');
      if (!passOk(b.password)) throw new Fail(400, 'bad_password');
      if (b.password.toLowerCase() === b.username.toLowerCase()) throw new Fail(400, 'same_password');
      if (signups.full(ip(q))) throw new Fail(429, 'too_many');
      signups.add(ip(q));
      const pass = await hashPassword(b.password);
      return tx(db, async c => {
        const u = (await c.query('insert into users (name, name_key, pass) values ($1, $2, $3) on conflict (name_key) do nothing returning *', [b.username, b.username.toLowerCase(), pass])).rows[0];
        if (!u) throw new Fail(409, 'taken');
        return signIn(q, r, c, u);
      });
    },
    async 'POST /api/login'(q, r, b) {
      const u = nameOk(b.username) ? (await db.query('select * from users where name_key = $1', [b.username.toLowerCase()])).rows[0] : null;
      await verify(q, b.username, b.password, u?.pass);
      return signIn(q, r, db, u);
    },
    async 'POST /api/logout'(q, r) { const t = token(q); if (t) await db.query('delete from sessions where token = $1', [hashToken(t)]); cookie(q, r, '', 0); return { ok: true }; },
    async 'POST /api/password'(q, r, b) {
      const u = await me(q); await verify(q, u.name, b.password, u.pass);
      if (!passOk(b.next)) throw new Fail(400, 'bad_password');
      if (b.next.toLowerCase() === u.name_key) throw new Fail(400, 'same_password');
      const pass = await hashPassword(b.next);
      return tx(db, async c => { // signs out every other device
        await c.query('update users set pass = $2 where id = $1', [u.id, pass]); await c.query('delete from sessions where user_id = $1', [u.id]);
        return signIn(q, r, c, u);
      });
    },
    async 'POST /api/delete-account'(q, r, b) {
      const u = await me(q); await verify(q, u.name, b.password, u.pass);
      await db.query('delete from users where id = $1', [u.id]); cookie(q, r, '', 0); return { ok: true };
    },
    /** Takes this device's changes and answers with whatever is newer here. For the open round and the settings, the latest change wins. */
    async 'POST /api/sync'(q, r, b) {
      const u = await me(q), now = Date.now(), list = b.rounds ?? [];
      if (!Array.isArray(list) || list.length > 100 || !list.every(okRound) || b.wipe !== undefined && !num(b.wipe)) throw new Fail(400, 'bad_request');
      for (const k of ['round', 'set']) if (b[k] !== undefined && !(plain(b[k]) && num(b[k].at) && (b[k].v === undefined || okSave[k](b[k].v)))) throw new Fail(400, 'bad_request');
      const out = await tx(db, async c => {
        const { rev, wiped_at } = (await c.query('select rev, wiped_at from users where id = $1 for update', [u.id])).rows[0] || (() => { throw new Fail(401, 'signed_out'); })();
        const out = { now }; let wiped = wiped_at, changed = 0;
        if (b.wipe > wiped) {
          wiped = Math.min(b.wipe, now);
          changed += (await c.query(`delete from rounds where user_id = $1 and coalesce((data->>'done')::float8, at) <= $2`, [u.id, wiped])).rowCount;
          await c.query('update users set wiped_at = $2 where id = $1', [u.id, wiped]);
        }
        for (const x of list) if ((x.done ?? x.at) > wiped) changed += (await c.query('insert into rounds (user_id, id, at, data) values ($1, $2, $3, $4) on conflict do nothing', [u.id, x.id, x.at, JSON.stringify(x)])).rowCount;
        if (changed) {
          await c.query('delete from rounds where user_id = $1 and id in (select id from rounds where user_id = $1 order by at desc offset $2)', [u.id, MAX_ROUNDS]);
          await c.query('update users set rev = rev + 1 where id = $1', [u.id]);
        }
        out.rev = rev + (changed ? 1 : 0);
        if (b.rev !== rev) out.rounds = (await c.query('select data from rounds where user_id = $1 order by at', [u.id])).rows.map(x => x.data);
        for (const k of ['round', 'set']) {
          const mine = b[k], at = Math.min(mine?.at ?? 0, now);
          if (mine && mine.v !== undefined) await c.query(`insert into saves (user_id, kind, value, at) values ($1, $2, $3, $4)
            on conflict (user_id, kind) do update set value = excluded.value, at = excluded.at where excluded.at > saves.at`, [u.id, k, JSON.stringify(mine.v), at]);
          const s = (await c.query('select value, at from saves where user_id = $1 and kind = $2', [u.id, k])).rows[0];
          out[k] = !s ? { at: 0 } : s.at > at ? { at: s.at, v: s.value } : { at: s.at };
        }
        return out;
      });
      if (u.expires_at - now < (DAYS - 7) * 864e5) { // in use, so keep this device signed in
        await db.query(`update sessions set expires_at = now() + $2 * interval '1 day' where token = $1`, [hashToken(token(q)), DAYS]); cookie(q, r, token(q), DAYS * 86400);
      }
      return out;
    },
  };

  return async (q, r) => {
    const send = (code, x) => { if (!r.headersSent) r.writeHead(code, { 'content-type': 'application/json', 'cache-control': 'no-store' }).end(JSON.stringify(x)); };
    for (const [k, v] of Object.entries(HEADERS)) r.setHeader(k, v);
    try {
      const path = new URL(q.url, 'http://x').pathname;
      if (path === '/health') { await db.query('select 1'); return send(200, { ok: true }); }
      if (path.startsWith('/api/')) {
        const go = Object.hasOwn(api, `${q.method} ${path}`) && api[`${q.method} ${path}`];
        if (!go) throw new Fail(404, 'not_found');
        if (q.method === 'GET') return send(200, await go(q, r));
        // other websites must not be able to act for a signed-in user
        const origin = q.headers.origin;
        if (!/^application\/json\b/.test(q.headers['content-type'] || '') || origin && new URL(origin === 'null' ? 'http://null' : origin).host !== (q.headers['x-forwarded-host'] || q.headers.host)) throw new Fail(403, 'forbidden');
        const body = await readJson(q);
        return send(200, await go(q, r, body));
      }
      if (q.method !== 'GET' && q.method !== 'HEAD') throw new Fail(405, 'not_allowed');
      const f = files.get(path);
      if (!f) throw new Fail(404, 'not_found');
      const head = { 'content-type': f.type, 'cache-control': 'no-cache', etag: f.etag, vary: 'accept-encoding' };
      if (String(q.headers['if-none-match'] || '').includes(f.etag)) return r.writeHead(304, head).end();
      const gz = f.gz && /\bgzip\b/.test(q.headers['accept-encoding'] || ''), body = gz ? f.gz : f.body;
      if (gz) head['content-encoding'] = 'gzip';
      r.writeHead(200, { ...head, 'content-length': body.length }).end(q.method === 'HEAD' ? undefined : body);
    } catch (e) {
      if (e instanceof Fail) return send(e.status, { error: e.message });
      if (e.code === '22P05' || e.code === 'ERR_INVALID_URL') return send(400, { error: 'bad_request' });
      console.error(e); send(500, { error: 'server' });
    }
  };
}
