// Newest version when online, last saved copy when offline.
const NAME = 'majiang-108-v17';
const FILES = ['./', 'style.css', 'ui.js', 'match.js', 'i18n.js', 'account.js', 'tile-art.js', 'glyphs.js', 'faces.webp', 'art.js', 'sound.js', 'sim-worker.js', 'manifest.webmanifest', 'icon.svg', 'data/analysis.json',
  ...['tiles', 'rules', 'score', 'distance', 'game', 'bots', 'sim'].map(f => `engine/${f}.js`)];
self.addEventListener('install', e => e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== NAME).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/api/') || u.pathname === '/health') return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const copy = r.clone(); caches.open(NAME).then(c => c.put(e.request, copy)); } return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true })));
});
