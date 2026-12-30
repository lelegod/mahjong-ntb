import pg from 'pg';

const SCHEMA = `
create table if not exists users (
  id bigserial primary key, name text not null, name_key text not null unique, pass text not null,
  created_at timestamptz not null default now(), rev integer not null default 0, wiped_at double precision not null default 0
);
create table if not exists sessions (
  token text primary key, user_id bigint not null references users on delete cascade, expires_at timestamptz not null
);
create index if not exists sessions_user on sessions (user_id);
create table if not exists saves ( -- the unfinished round and the settings: one of each per user
  user_id bigint not null references users on delete cascade, kind text not null, value jsonb, at double precision not null, primary key (user_id, kind)
);
create table if not exists rounds ( -- finished rounds
  user_id bigint not null references users on delete cascade, id text not null, at double precision not null, data jsonb not null, primary key (user_id, id)
);`;

export async function openDb(url, tries = 30) {
  const pool = new pg.Pool({ connectionString: url, max: 10, connectionTimeoutMillis: 5000 });
  pool.on('error', e => console.error('Database connection lost:', e.message));
  for (let i = 1; ; i++) try { await pool.query(SCHEMA); return pool; } catch (e) { // the database may still be starting
    if (i >= tries) { await pool.end(); throw e; }
    console.log('Waiting for the database:', e.message || e.code); await new Promise(ok => setTimeout(ok, 2000));
  }
}
/** Runs fn in one transaction: everything is saved, or nothing. */
export async function tx(pool, fn) {
  const c = await pool.connect(); let broken;
  try { await c.query('begin'); const x = await fn(c); await c.query('commit'); return x; }
  catch (e) { await c.query('rollback').catch(x => { broken = x; }); throw e; }
  finally { c.release(broken); }
}
