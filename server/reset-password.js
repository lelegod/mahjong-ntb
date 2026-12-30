// Gives a player who forgot their password a new one: npm run reset-password -- <username>
import { randomBytes } from 'node:crypto';
import { hashPassword } from './auth.js';
import { openDb, tx } from './db.js';

const name = process.argv[2];
if (!name || !process.env.DATABASE_URL) { console.error('Usage: DATABASE_URL=... npm run reset-password -- <username>'); process.exit(1); }
const db = await openDb(process.env.DATABASE_URL, 1), pass = randomBytes(9).toString('base64url'), hash = await hashPassword(pass);
const found = await tx(db, async c => {
  const u = (await c.query('update users set pass = $2 where name_key = $1 returning id, name', [name.toLowerCase(), hash])).rows[0];
  if (u) await c.query('delete from sessions where user_id = $1', [u.id]);
  return u;
});
console.log(found ? `New password for ${found.name}: ${pass}` : `No user called ${name}`);
await db.end(); process.exit(found ? 0 : 1);
