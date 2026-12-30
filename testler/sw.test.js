// docs/sw.js: zayıf ağda açılış, dosyaların takım olarak değişmesi, armaların saklanması. Ağ ve önbellek burada taklit edilir.
const test = require('node:test'), is = require('node:assert/strict'), fs = require('node:fs'), vm = require('node:vm');
const KOK = 'https://ornek.test/M/', ARMA = 'https://a.espncdn.com/combiner/i?img=/i/a.png&w=144&h=144', SRC = fs.readFileSync(require('node:path').join(__dirname, '../docs/sw.js'), 'utf8').replace('SURE = 3000', 'SURE = 60');
const bekle = ms => new Promise(r => setTimeout(r, ms));
function kur() {
  const D = new Map(), L = {}, ad = x => new URL(typeof x === 'string' ? x : x.url, KOK).href, o = { ag: null, istek: [], simdi: Date.now() };
  const kap = m => ({ match: async x => { const r = m.get(ad(x)); return r && r.clone(); }, put: async (x, r) => { m.set(ad(x), r); }, delete: async x => m.delete(ad(x)), keys: async () => [...m.keys()] });
  const caches = { open: async n => { if (!D.has(n)) D.set(n, new Map()); return kap(D.get(n)); }, has: async n => D.has(n), delete: async n => D.delete(n), keys: async () => [...D.keys()] };
  class Istek { constructor(u, a = {}) { this.url = u; this.method = 'GET'; Object.assign(this, a); } }
  class Tarih extends Date { static now() { return o.simdi; } }
  vm.runInNewContext(SRC, { URL, Response, Promise, setTimeout: (f, n) => { const z = setTimeout(f, n); if (n > 1000) z.unref(); return z; }, clearTimeout, AbortController, caches, Request: Istek, Date: Tarih, location: new URL(KOK + 'sw.js'), self: { addEventListener: (k, f) => { L[k] = f; }, skipWaiting() {}, clients: { claim() {} } }, fetch: async (x, a) => { const u = ad(x); o.istek.push(u); return o.ag(u, x, a); } });
  const son = async k => { const l = []; L[k]({ waitUntil: p => l.push(p) }); await Promise.all(l); };
  o.D = D; o.kuru = async () => { await son('install'); await son('activate'); };
  o.iste = async (u, a = {}) => { let y = 'ağa bırakıldı'; const arka = []; L.fetch({ request: new Istek(ad(u), a), respondWith: p => { y = p; }, waitUntil: p => arka.push(p) }); const r = await y; o.arka = Promise.all(arka); return typeof r === 'string' ? r : r.text(); };
  o.ac = () => o.iste('./', { mode: 'navigate' }); return o;
}
const surum = v => async () => new Response(v), kop = async () => { throw new TypeError('yok'); };

test('ağ iyiyse yeni sürümle açılır, bütün dosyalar aynı sürümdendir', async () => {
  const o = kur(); o.ag = surum('1'); await o.kuru(); o.ag = surum('2');
  is.equal(await o.ac(), '2'); is.equal(await o.iste('app.js'), '2'); is.equal(await o.iste('veri.js'), '2');
});
test('ağ yoksa ya da takılıysa saklanan takımla açılır', async () => {
  const o = kur(); o.ag = surum('1'); await o.kuru();
  o.ag = kop; is.equal(await o.ac(), '1');
  o.ag = () => new Promise(() => {}); const b = Date.now(); is.equal(await o.ac(), '1'); is.equal(await o.iste('app.js'), '1'); is.ok(Date.now() - b < 1000);
});
test('bir dosya inmezse ya da hata dönerse eski takım bütün kalır', async () => {
  const o = kur(); o.ag = surum('1'); await o.kuru();
  for (const y of [kop, async () => new Response('yok', { status: 404 })]) { o.ag = u => u.endsWith('veri.js') ? y() : new Response('2'); is.equal(await o.ac(), '1'); for (const x of ['app.js', 'veri.js', 'stil.css']) is.equal(await o.iste(x), '1'); }
});
test('geç inen sürüm açık sayfaya karışmaz, sonraki açılışta gelir', async () => {
  const o = kur(); o.ag = surum('1'); await o.kuru();
  o.ag = async u => { await bekle(u.endsWith('app.js') ? 150 : 1); return new Response('2'); };
  is.equal(await o.ac(), '1'); await o.arka; is.equal(await o.iste('app.js'), '1'); is.equal(await o.iste('veri.js'), '1');
  o.ag = kop; is.equal(await o.ac(), '2'); is.equal(await o.iste('app.js'), '2'); is.equal(await o.iste('veri.js'), '2'); is.ok(!o.D.has('futbol-2-yeni'));
});
test('sürüm bakışı ve başka kaynaklar saklanana takılmaz', async () => {
  const o = kur(); o.ag = surum('1'); await o.kuru();
  is.equal(await o.iste('app.js', { cache: 'no-store' }), 'ağa bırakıldı'); is.equal(await o.iste('https://site.web.api.espn.com/x'), 'ağa bırakıldı');
});
test('arma saklanır, internetsiz görünür, bir aydan eskiyse arkada tazelenir', async () => {
  const o = kur(); o.ag = async (u, x) => { is.equal(x.mode, 'cors'); return new Response('arma1'); };
  is.equal(await o.iste(ARMA), 'arma1'); o.ag = kop; is.equal(await o.iste(ARMA), 'arma1');
  let n = o.istek.length; o.ag = surum('arma2'); is.equal(await o.iste(ARMA), 'arma1'); is.equal(o.istek.length, n);
  o.simdi += 31 * 864e5; is.equal(await o.iste(ARMA), 'arma1'); await o.arka; is.equal(await o.iste(ARMA), 'arma2');
});
test('bulunamayan arma saklanmaz; izinli istek olmazsa düz istenir', async () => {
  const o = kur(); o.ag = async () => new Response('yok', { status: 404 }); await o.iste(ARMA); is.equal(o.D.get('futbol-arma-1').size, 0);
  o.ag = async (u, x) => { if (x.mode === 'cors') throw new TypeError('izin'); return new Response('düz'); }; is.equal(await o.iste(ARMA), 'düz');
});
test('fotoğrafın adresi değişince yenisi gelir', async () => {
  const o = kur(); o.ag = surum('eski'); is.equal(await o.iste('foto/1.jpg?aaaaaa'), 'eski'); o.ag = surum('yeni'); is.equal(await o.iste('foto/1.jpg?aaaaaa'), 'eski'); is.equal(await o.iste('foto/1.jpg?bbbbbb'), 'yeni');
});
test('saklanan resim sayısı sınırlıdır, eski önbellek silinir', async () => {
  const o = kur(); o.ag = surum('1'); o.D.set('futbol-1', new Map()); await o.kuru(); is.ok(!o.D.has('futbol-1'));
  const m = new Map(); for (let i = 0; i < 850; i++) m.set('https://a.espncdn.com/' + i, new Response('x')); o.D.set('futbol-arma-1', m); await o.ac(); await o.arka; is.equal(m.size, 800); is.ok(!m.has('https://a.espncdn.com/0'));
});
test('saklanan dosya listesi sayfanın kullandıklarını kapsar', () => {
  const h = fs.readFileSync(require('node:path').join(__dirname, '../docs/index.html'), 'utf8');
  for (const m of h.matchAll(/(?:src|href)="([^":]+\.\w+)"/g)) is.ok(SRC.includes(`'${m[1]}'`), m[1]);
});
