// The game with accounts. Settings: DATABASE_URL (required), PORT.
import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';
import { createApp } from './app.js';
import { openDb } from './db.js';

const { DATABASE_URL, PORT = 3000 } = process.env;
if (!DATABASE_URL) { console.error('Set DATABASE_URL to the address of the Postgres database.'); process.exit(1); }
const db = await openDb(DATABASE_URL);
const tidy = () => db.query('delete from sessions where expires_at < now()').catch(e => console.error(e.message));
tidy(); setInterval(tidy, 6 * 36e5).unref();
const server = createServer(createApp(db, fileURLToPath(new URL('../app', import.meta.url)))).listen(PORT, () => console.log('Majiang 108 on port ' + PORT));
for (const s of ['SIGTERM', 'SIGINT']) process.once(s, () => { // finish open requests before a redeploy
  setTimeout(() => process.exit(0), 8000).unref(); server.close(() => db.end().then(() => process.exit(0))); server.closeIdleConnections();
});
