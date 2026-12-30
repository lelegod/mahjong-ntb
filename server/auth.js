import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const derive = promisify(scrypt), COST = { N: 2 ** 15, r: 8, p: 1, maxmem: 64 * 2 ** 20 };
export const DAYS = 180;
export const nameOk = s => typeof s === 'string' && /^[a-z0-9_.-]{3,20}$/i.test(s);
export const passOk = s => typeof s === 'string' && s.length >= 8 && s.length <= 200;
export const hashToken = t => createHash('sha256').update(t).digest('hex');

export async function hashPassword(pass) {
  const salt = randomBytes(16);
  return `${salt.toString('hex')}:${(await derive(pass.normalize('NFKC'), salt, 32, COST)).toString('hex')}`;
}
const NOBODY = await hashPassword(randomBytes(16).toString('hex'));
/** Takes the same time when the user does not exist. */
export async function checkPassword(pass, stored) {
  const [salt, want] = (stored || NOBODY).split(':').map(x => Buffer.from(x, 'hex'));
  return timingSafeEqual(await derive(pass.normalize('NFKC'), salt, 32, COST), want) && !!stored;
}
/** Only a hash of the token is stored, so a leaked database cannot be used to sign in. */
export async function newSession(db, userId) {
  const token = randomBytes(32).toString('base64url');
  await db.query(`insert into sessions (token, user_id, expires_at) values ($1, $2, now() + $3 * interval '1 day')`, [hashToken(token), userId, DAYS]);
  return token;
}
/** Counts tries per key in a time window. */
export class Limit {
  constructor(max, minutes) { this.max = max; this.ms = minutes * 6e4; this.map = new Map(); }
  full(key) { const x = this.map.get(key); return !!x && x.until > Date.now() && x.n >= this.max; }
  add(key) {
    const now = Date.now(); let x = this.map.get(key);
    if (!x || x.until <= now) this.map.set(key, x = { n: 0, until: now + this.ms });
    x.n++;
    if (this.map.size > 20000) for (const [k, v] of this.map) if (v.until <= now) this.map.delete(k);
  }
  clear(key) { this.map.delete(key); }
}
