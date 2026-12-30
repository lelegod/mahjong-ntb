// Local web server for the app: npm run play, then open the printed address (phone on the same wifi works too).
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { networkInterfaces } from 'node:os';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../app', import.meta.url)), port = +process.env.PORT || 8108;
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.webmanifest': 'application/manifest+json' };
createServer(async (q, r) => {
  if (q.url.startsWith('/api/')) return r.writeHead(204).end(); // no accounts here, see server/
  try {
    const path = normalize(join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname)));
    if (path !== root + sep && !path.startsWith(root + sep)) throw 0;
    const file = path.endsWith(sep) ? path + 'index.html' : path;
    const data = await readFile(file); // read first, so a missing file is a clean 404
    r.writeHead(200, { 'content-type': types[extname(file)] || 'application/octet-stream', 'cache-control': 'no-cache' }).end(data);
  } catch { r.writeHead(404).end('Not found'); }
}).listen(port, () => {
  console.log(`http://localhost:${port}`);
  for (const l of Object.values(networkInterfaces()).flat()) if (l.family === 'IPv4' && !l.internal) console.log(`http://${l.address}:${port}`);
});
