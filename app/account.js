// Saving and accounts. Everything is written to this browser first, so play never waits for the network.
// A signed-in user has their own drawer in the browser, and changes are sent to the server shortly after.
const hosted = /claude/.test(location.hostname); // the claude.ai page has no server
const raw = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('mj.' + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('mj.' + k, JSON.stringify(v)); } catch { /* private mode: play on without saving */ } },
  del(k) { try { localStorage.removeItem('mj.' + k); } catch { /* nothing saved */ } },
};
const PRIVATE = ['round', 'rounds', 'set', 'round.at', 'set.at', 'round.new', 'set.new', 'up', 'wipe', 'rev'], SYNCED = ['round', 'set'];
export const account = { user: raw.get('user', null), on: !hosted && !!raw.get('accounts', false), expired: false, state: 'saved' }; // state: saved | saving | waiting (no connection)
let skew = raw.get('skew', 0), changed = () => {}, busy = null, again = false, timer = 0;
const at = k => (account.user ? `u${account.user.id}.` : '') + k;
const now = () => Date.now() + skew; // the server's clock, so devices with a wrong clock still agree on what is newest
const clear = user => { for (const k of PRIVATE) raw.del((user ? `u${user.id}.` : '') + k); };

export const store = {
  get: (k, d) => raw.get(PRIVATE.includes(k) ? at(k) : k, d),
  set(k, v) { raw.set(PRIVATE.includes(k) ? at(k) : k, v); if (SYNCED.includes(k)) mark(k); },
  del(k) { const had = this.get(k, null) !== null; raw.del(at(k)); if (had && SYNCED.includes(k)) mark(k); },
  addRound(r) {
    const all = this.get('rounds', []); if (all.some(x => x.id === r.id)) return;
    r.done = now(); raw.set(at('rounds'), [...all, r]);
    if (account.user) { raw.set(at('up'), [...this.get('up', []), r.id]); soon(0); }
  },
  wipeRounds() { raw.del(at('rounds')); raw.del(at('up')); if (account.user) { raw.set(at('wipe'), now()); soon(0); } },
};
function mark(k) { if (!account.user) return; raw.set(at(k + '.at'), now()); raw.set(at(k + '.new'), true); soon(1500); }
function soon(ms) { account.state = 'saving'; clearTimeout(timer); timer = setTimeout(sync, ms); }

async function call(path, body, quick) {
  const t = Date.now();
  const r = await fetch('api/' + path, { method: body ? 'POST' : 'GET', headers: body && { 'content-type': 'application/json' }, body: body && JSON.stringify(body), keepalive: !!quick, signal: AbortSignal.timeout(15000) });
  if (!/json/.test(r.headers.get('content-type') || '')) throw new Error('offline');
  const x = await r.json();
  if (x.now) { skew = Math.round(x.now - (t + Date.now()) / 2); if (Math.abs(skew) < 2000) skew = 0; raw.set('skew', skew); }
  if (!r.ok) throw Object.assign(new Error(x.error || 'server'), { status: r.status });
  return x;
}
/** Sends what changed here and takes over what is newer on the server. */
export function sync(quick) {
  clearTimeout(timer);
  if (!account.user || account.expired) return Promise.resolve(false);
  if (busy) { again = true; return busy; }
  return busy = exchange(quick === true).finally(() => { busy = null; if (again) { again = false; sync(); } });
}
async function exchange(quick) {
  const user = account.user, up = store.get('up', []).slice(0, quick ? 10 : 50), wipe = store.get('wipe'), all = store.get('rounds', []), sent = {};
  const body = { rev: store.get('rev', -1), rounds: all.filter(r => up.includes(r.id)), wipe: wipe ?? undefined };
  for (const k of SYNCED) { sent[k] = store.get(k + '.at', 0); body[k] = { at: sent[k], v: store.get(k + '.new') ? store.get(k, null) : undefined }; }
  try {
    const x = await call('sync', body, quick);
    if (account.user !== user) return false; // signed out meanwhile
    raw.set(at('up'), store.get('up', []).filter(id => !up.includes(id)));
    if (store.get('wipe') === wipe) raw.del(at('wipe'));
    const news = {};
    if (x.rounds && !store.get('wipe')) { // plus the rounds finished here that are not sent yet
      const left = store.get('up', []), ids = new Set(x.rounds.map(r => r.id));
      raw.set(at('rounds'), [...x.rounds, ...store.get('rounds', []).filter(r => left.includes(r.id) && !ids.has(r.id))].sort((a, b) => a.at - b.at)); news.rounds = true;
    }
    raw.set(at('rev'), x.rev);
    for (const k of SYNCED) if (store.get(k + '.at', 0) === sent[k]) { // unchanged here since it was sent
      if (x[k].v !== undefined) { x[k].v === null ? raw.del(at(k)) : raw.set(at(k), x[k].v); news[k] = true; }
      raw.set(at(k + '.at'), x[k].at); raw.del(at(k + '.new'));
    }
    const left = store.get('up', []).length || store.get('wipe') || SYNCED.some(k => store.get(k + '.new'));
    account.state = left ? 'saving' : 'saved'; if (left) again = true;
    changed(news); return true;
  } catch (e) {
    if (account.user !== user) return false;
    if (e.status === 401) account.expired = true;
    account.state = 'waiting'; changed({ user: account.expired }); return false;
  }
}
/** Signs in or creates an account. Rounds played before that on this device move into the account. */
export async function enter(kind, username, password) {
  const { user } = await call(kind, { username, password });
  const same = account.user?.id === user.id, guest = account.user ? null : Object.fromEntries(['round', 'rounds', 'set'].map(k => [k, raw.get(k, null)]));
  if (busy) await busy;
  account.user = user; account.expired = false; raw.set('user', user);
  if (guest?.rounds?.length) {
    const have = new Set(store.get('rounds', []).map(r => r.id)), add = guest.rounds.filter(r => !have.has(r.id));
    raw.set(at('rounds'), [...store.get('rounds', []), ...add]); raw.set(at('up'), [...store.get('up', []), ...add.map(r => r.id)]); raw.del('rounds');
  }
  const ok = await sync();
  if (guest && ok) { // an account that already has an open round or settings keeps its own
    if (guest.round && !store.get('round')) { store.set('round', guest.round); raw.del('round'); }
    if (guest.set && !store.get('set')) store.set('set', guest.set);
  }
  changed({ round: true, set: true, rounds: true, user: !same });
}
export async function leave() { // everything must be on the server before this device forgets it
  if (!account.expired) {
    for (let i = 0; i < 200 && account.state !== 'saved'; i++) if (!await sync()) break;
    if (account.state !== 'saved' && !account.expired) throw new Error('offline');
    await call('logout', {});
  }
  forget();
}
function forget() { const u = account.user; clearTimeout(timer); account.user = null; account.expired = false; account.state = 'saved'; raw.del('user'); clear(u); changed({ round: true, set: true, rounds: true, user: true }); }
export const changePassword = (password, next) => call('password', { password, next });
export async function deleteAccount(password) { await call('delete-account', { password }); forget(); }

/** Starts saving to the server, if this address has one. onChange gets which parts are new. */
export async function startAccount(onChange) {
  changed = onChange; if (hosted) return;
  addEventListener('storage', e => { if (e.key === 'mj.user') location.reload(); }); // signed in or out in another tab
  document.addEventListener('visibilitychange', () => { if (!document.hidden) sync(); else if (account.state !== 'saved') sync(true); });
  addEventListener('online', () => sync());
  setInterval(() => { if (account.state !== 'saved') sync(); }, 30000);
  try {
    const x = await call('me'); raw.set('accounts', account.on = true);
    if (x.user && !account.user) { account.user = x.user; raw.set('user', x.user); }
    else if (account.user && x.user?.id !== account.user.id) account.expired = true;
    changed({ user: true });
  } catch (e) { if (e.message === 'offline' && !account.user) raw.set('accounts', account.on = false); }
  sync();
}
