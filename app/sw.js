// Newest version when online, last saved copy when offline.
const NAME = 'majiang-108-v16';
const FILES = ['./', 'style.css', 'ui.js', 'match.js', 'i18n.js', 'tile-art.js', 'glyphs.js', 'faces.webp', 'art.js', 'sound.js', 'sim-worker.js', 'manifest.webmanifest', 'icon.svg', 'data/analysis.json',
  ...['tiles', 'rules', 'score', 'distance', 'game', 'bots', 'sim'].map(f => `engine/${f}.js`)];
self.addEventListener('install', e => e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const copy = r.clone(); caches.open(NAME).then(c => c.put(e.request, copy)); } return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true })));
});
