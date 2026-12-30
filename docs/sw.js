// Sayfa dosyaları: önce ağ (güncelleme hemen gelsin), ağ yoksa saklanan kopya. Armalar ve oyuncu fotoğrafları: önce saklanan.
const K = 'futbol-1', A = 'futbol-arma-1';
const DOSYA = ['./', 'stil.css', 'veri.js', 'tenis-veri.js', 'tenis-foto.js', 'tenis.js', 'app.js', 'manifest.webmanifest', 'simge-180.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(K).then(c => c.addAll(DOSYA))); self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(x => x !== K && x !== A).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (u.hostname === 'a.espncdn.com' || (u.origin === location.origin && u.pathname.includes('/foto/'))) {
    e.respondWith(caches.open(A).then(c => c.match(e.request).then(r => r || fetch(e.request).then(y => { if (y.ok) c.put(e.request, y.clone()); return y; }))));
  } else if (u.origin === location.origin) {
    e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) { const k = r.clone(); caches.open(K).then(c => c.put(e.request, k)); } return r; })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('./'))));
  }
});
