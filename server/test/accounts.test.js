// Needs an empty Postgres database: TEST_DATABASE_URL=postgres://... npm test
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';
import { createApp } from '../app.js';
import { openDb } from '../db.js';

const url = process.env.TEST_DATABASE_URL, opts = { skip: url ? false : 'TEST_DATABASE_URL is not set' };
let db, server, base, n = 0;
before(async () => {
  if (!url) return;
  db = await openDb(url, 1); await db.query('truncate users restart identity cascade');
  server = createServer(createApp(db, fileURLToPath(new URL('../../app', import.meta.url)))); await new Promise(ok => server.listen(0, '127.0.0.1', ok)); base = `http://127.0.0.1:${server.address().port}`;
});
after(async () => { server?.closeAllConnections(); server?.close(); await db?.end(); });

/** One browser: keeps its cookie. */
const device = (ip = `10.0.0.${++n}`) => {
  const d = { cookie: '' };
  d.call = async (path, body, headers = {}) => {
    const r = await fetch(base + path, { method: body === undefined ? 'GET' : 'POST', headers: { 'x-forwarded-for': ip, cookie: d.cookie, ...(body === undefined ? {} : { 'content-type': 'application/json' }), ...headers }, body: body === undefined ? undefined : JSON.stringify(body) });
    const c = r.headers.get('set-cookie'); if (c) { d.set = c; d.cookie = c.split(';')[0]; }
    return { status: r.status, ...(await r.json()) };
  };
  return d;
};
const round = (id, at = 1000) => ({ id, at, rank: 1, scores: [1, 2, 3, 4], bots: ['acak', 'acak', 'acak'], games: [{ winner: 0, points: 5 }] });
const save = seed => ({ cfg: { seed }, answers: [[{ a: 'pass' }]] });
const PW = 'rahasia-sekali';

test('sign up, sign in, sign out', opts, async () => {
  const a = device();
  assert.equal((await a.call('/api/me')).user, null);
  assert.equal((await a.call('/api/signup', { username: 'Budi', password: PW })).user.name, 'Budi');
  assert.match(a.set, /HttpOnly; SameSite=Lax/); assert.doesNotMatch(a.set, /Secure/);
  assert.equal((await a.call('/api/me')).user.name, 'Budi');
  const old = a.cookie; await a.call('/api/logout', {}); a.cookie = old;
  assert.equal((await a.call('/api/me')).user, null, 'the old cookie no longer works');
  assert.equal((await a.call('/api/sync', {})).status, 401);
  assert.equal((await a.call('/api/login', { username: 'bUDI', password: PW }, { 'x-forwarded-proto': 'https' })).status, 200);
  assert.match(a.set, /; Secure/);
});
test('names and passwords are checked', opts, async () => {
  const a = device(), up = (username, password) => a.call('/api/signup', { username, password });
  assert.equal((await up('BUDI', PW)).error, 'taken'); assert.equal((await up('a b', PW)).error, 'bad_name'); assert.equal((await up('<b>x', PW)).error, 'bad_name');
  assert.equal((await up('ani', 'pendek')).error, 'bad_password'); assert.equal((await up('kelinci99', 'Kelinci99')).error, 'same_password'); assert.equal((await up(['x'], {})).error, 'bad_name');
  for (const b of [{ username: 'budi', password: 'salah-semua' }, { username: 'siapa', password: PW }, { username: { a: 1 }, password: [1] }]) assert.equal((await a.call('/api/login', b)).error, 'wrong');
  const both = await Promise.all([device(), device()].map(d => d.call('/api/signup', { username: 'kembar', password: PW })));
  assert.deepEqual(both.map(x => x.status).sort(), [200, 409]);
});
test('guessing a password is stopped, and only for the one guessing', opts, async () => {
  const a = device(); const r = await Promise.all(Array.from({ length: 14 }, () => a.call('/api/login', { username: 'budi', password: 'tebak-tebak' })));
  assert.equal(r.filter(x => x.status === 403).length, 10); assert.equal((await a.call('/api/login', { username: 'budi', password: PW })).status, 429);
  assert.equal((await device().call('/api/login', { username: 'budi', password: PW })).status, 200);
});
test('two devices share rounds, the open round and settings', opts, async () => {
  const a = device(), b = device(); await a.call('/api/signup', { username: 'sinkron', password: PW }); await b.call('/api/login', { username: 'sinkron', password: PW });
  const t = Date.now() - 1000;
  let x = await a.call('/api/sync', { rev: -1, rounds: [round('r1')], round: { at: t, v: save(1) }, set: { at: t, v: { lang: 'en' } } });
  assert.deepEqual([x.rounds.length, x.rev, x.round.v], [1, 1, undefined]);
  let y = await b.call('/api/sync', { rev: -1, rounds: [round('r2', 2000), round('r1')], round: { at: 0 }, set: { at: 0 } });
  assert.deepEqual(y.rounds.map(r => r.id), ['r1', 'r2']); assert.equal(y.round.v.cfg.seed, 1); assert.equal(y.set.v.lang, 'en');
  y = await b.call('/api/sync', { rev: y.rev, round: { at: t + 500, v: save(2) } }); assert.equal(y.rounds, undefined);
  x = await a.call('/api/sync', { rev: x.rev, round: { at: t + 100, v: save(3) } }); // older than what b saved
  assert.equal(x.round.v.cfg.seed, 2); assert.equal(x.rounds.length, 2);
  x = await a.call('/api/sync', { rev: x.rev, round: { at: Date.now() + 9e6, v: null } }); assert.ok(x.round.at <= Date.now(), 'a clock that runs ahead does not win forever');
  y = await b.call('/api/sync', { rev: x.rev, round: { at: t + 500 } }); assert.equal(y.round.v, null);
});
test('a deleted history stays deleted', opts, async () => {
  const a = device(), b = device(); await a.call('/api/signup', { username: 'hapus', password: PW }); await b.call('/api/login', { username: 'hapus', password: PW });
  await a.call('/api/sync', { rounds: [round('r1')] });
  assert.equal((await a.call('/api/sync', { wipe: Date.now(), rev: -1 })).rounds.length, 0);
  assert.equal((await b.call('/api/sync', { rounds: [round('r1')], rev: -1 })).rounds.length, 0);
  assert.equal((await b.call('/api/sync', { rounds: [{ ...round('r2'), done: Date.now() + 5 }], rev: -1 })).rounds.length, 1, 'a round finished afterwards is kept');
});
test('users cannot see each other', opts, async () => {
  const a = device(), b = device(); await a.call('/api/signup', { username: 'satu', password: PW }); await b.call('/api/signup', { username: 'dua', password: PW });
  await a.call('/api/sync', { rounds: [round('sama')], round: { at: 5, v: save(9) } });
  let y = await b.call('/api/sync', { rev: -1, user_id: 1, round: { at: 0 } }); assert.deepEqual([y.rounds.length, y.round.at], [0, 0]);
  await b.call('/api/sync', { rounds: [round('sama')], wipe: Date.now() });
  assert.equal((await a.call('/api/sync', { rev: -1 })).rounds.length, 1);
});
test('bad data and other websites are refused', opts, async () => {
  const a = device(); await a.call('/api/signup', { username: 'nakal', password: PW });
  for (const b of [{ rounds: [{ id: 1 }] }, { rounds: 'x' }, { round: { at: 1, v: 5 } }, { set: { at: 'x' } }, { set: { at: 1, v: { x: 'y'.repeat(3000) } } }, { wipe: 'x' }, { round: { at: 1, v: { cfg: { x: '\u0000' }, answers: [] } } }]) assert.equal((await a.call('/api/sync', b)).status, 400, JSON.stringify(b).slice(0, 60));
  assert.equal((await a.call('/api/sync', {}, { origin: 'https://evil.example' })).status, 403); assert.equal((await a.call('/api/sync', {}, { origin: base })).status, 200);
  assert.equal((await a.call('/api/sync', {}, { 'content-type': 'text/plain' })).status, 403); assert.equal((await a.call('/api/sync', { x: 'y'.repeat(2.1e6) })).status, 413);
  assert.equal((await a.call('/api/nope')).status, 404); assert.equal((await a.call('/api/logout')).status, 404);
});
test('changing the password signs out other devices, deleting removes everything', opts, async () => {
  const a = device(), b = device(); await a.call('/api/signup', { username: 'ganti', password: PW }); await b.call('/api/login', { username: 'ganti', password: PW });
  assert.equal((await a.call('/api/password', { password: 'bukan-ini', next: 'kata-sandi-baru' })).error, 'wrong');
  assert.equal((await a.call('/api/password', { password: PW, next: 'kata-sandi-baru' })).status, 200);
  assert.equal((await b.call('/api/sync', {})).status, 401); assert.equal((await a.call('/api/sync', { rounds: [round('r')] })).status, 200);
  assert.equal((await b.call('/api/login', { username: 'ganti', password: PW })).status, 403);
  assert.equal((await a.call('/api/delete-account', { password: PW })).error, 'wrong'); assert.equal((await a.call('/api/delete-account', { password: 'kata-sandi-baru' })).status, 200);
  assert.equal((await db.query(`select (select count(*) from users where name_key = 'ganti') + (select count(*) from rounds r left join users u on u.id = r.user_id where u.id is null) as n`)).rows[0].n, '0');
});
test('passwords and sessions are stored as hashes', opts, async () => {
  const u = (await db.query('select pass from users')).rows; assert.ok(u.length && u.every(x => /^[0-9a-f]{32}:[0-9a-f]{64}$/.test(x.pass)));
  assert.equal(new Set(u.map(x => x.pass)).size, u.length); assert.ok((await db.query('select token from sessions')).rows.every(x => /^[0-9a-f]{64}$/.test(x.token)));
});
test('serves the game but not the server', opts, async () => {
  const r = await fetch(base + '/'); assert.match(await r.text(), /Majiang 108/); assert.match(r.headers.get('content-security-policy'), /default-src 'self'/); assert.equal(r.headers.get('content-encoding'), 'gzip');
  assert.equal((await fetch(base + '/', { headers: { 'if-none-match': r.headers.get('etag') } })).status, 304);
  for (const p of ['/../server/index.js', '/%2e%2e/server/db.js', '/server/db.js', '/package.json']) assert.equal((await fetch(base + p)).status, 404);
  assert.equal((await fetch(base + '/health')).status, 200);
});
