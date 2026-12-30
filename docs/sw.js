// Sayfa dosyaları TAKIM olarak saklanır ve açılış hep saklanan takımdan yapılır: eski ve yeni dosya karışmaz, tek dosya inmedi diye sayfa boş kalmaz.
// Açılışta yeni takım istenir; SURE içinde bütünüyle inerse onunla açılır. Yetişmezse eldekiyle açılır, sonradan inen takım bir sonraki açılışa kalır (Y).
// Armalar ve oyuncu fotoğrafları: önce saklanan. Arma AY'dan eskiyse gösterilirken arkada tazelenir; fotoğrafın adresinde içeriğinin özeti vardır.
const K = 'futbol-2', Y = 'futbol-2-yeni', A = 'futbol-arma-1', SURE = 3000, AY = 30 * 864e5, SINIR = 800;
const DOSYA = ['./', 'stil.css', 'veri.js', 'tenis-veri.js', 'tenis-foto.js', 'tenis.js', 'app.js', 'manifest.webmanifest', 'simge-180.png'];
const kopya = async (r, ek) => { const b = await r.blob(), h = { 'content-type': r.headers.get('content-type') || b.type, ...ek }; return () => new Response(b, { headers: h }); };
// Biri inmezse ya da bir dakikada bitmezse öbürleri de bırakılır: takılan istekler birikmesin.
async function indir() {
  const d = new AbortController(), z = setTimeout(() => d.abort(), 60e3);
  try { return await Promise.all(DOSYA.map(async x => { const r = await fetch(x, { cache: 'no-cache', signal: d.signal }); if (!r.ok) throw new Error(x); return [x, await kopya(r)]; })); }
  catch (h) { d.abort(); throw h; } finally { clearTimeout(z); }
}
const koy = async (ad, l) => { const c = await caches.open(ad); for (const [x, y] of l) await c.put(x, y()); return c; };
// Geçen açılışta geç inen takım artık yerine geçer.
async function gecir() {
  if (!await caches.has(Y)) return; const y = await caches.open(Y); if (!await y.match('tamam')) return;
  const c = await caches.open(K); for (const x of DOSYA) { const r = await y.match(x); if (r) await c.put(x, r); } await caches.delete(Y);
}
async function ac(e) {
  await gecir().catch(() => {});
  let gec = false, indi = false;
  const is = indir().then(async l => { if (gec) { const c = await koy(Y, l); await c.put('tamam', new Response('1')); } else { indi = true; await koy(K, l); } }).catch(() => {});
  e.waitUntil(is.then(kirp).catch(() => {}));
  await Promise.race([is, new Promise(r => setTimeout(r, SURE))]);
  if (indi) await is; else gec = true;
  return await (await caches.open(K)).match('./') || fetch(e.request);
}
async function kirp() { const c = await caches.open(A), l = await c.keys(); for (const x of l.slice(0, Math.max(0, l.length - SINIR))) await c.delete(x); }
// <img> isteğinin yanıtı okunamaz, saklanamaz; bu yüzden arma ayrıca izinli (cors) istenir.
async function resim(e, arma) {
  const c = await caches.open(A), r = await c.match(e.request.url);
  const al = async () => { const y = await fetch(arma ? new Request(e.request.url, { mode: 'cors', credentials: 'omit' }) : e.request); if (!y.ok) return y; const z = await kopya(y, { 'x-gun': String(Date.now()) }); await c.put(e.request.url, z()).catch(() => {}); return z(); };
  if (!r) return al().catch(() => fetch(e.request));
  if (arma && Date.now() - r.headers.get('x-gun') > AY) e.waitUntil(al().catch(() => {}));
  return r;
}
self.addEventListener('install', e => { e.waitUntil(indir().then(l => koy(K, l))); self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(x => x !== K && x !== Y && x !== A).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url), biz = u.origin === location.origin;
  if (q.method !== 'GET') return;
  if (u.hostname === 'a.espncdn.com') e.respondWith(resim(e, true));
  else if (biz && u.pathname.includes('/foto/')) e.respondWith(resim(e, false));
  else if (biz && q.mode === 'navigate') e.respondWith(ac(e));
  else if (biz && q.cache !== 'no-store' && !u.search) e.respondWith(caches.open(K).then(c => c.match(q.url)).then(r => r || fetch(q)));   // sürüm bakışı (no-store) hep ağa gider
});
