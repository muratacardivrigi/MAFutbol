// Kadın tenisi (WTA) veri katmanı: ESPN açık ucu, yalnız tek kadınlar. Ekran kodu burada YOK; testlerde de çalışır.
// Günlük uç (GUN) yaklaşık 8 KB'tır, canlı skor oradan gelir. Turnuvanın tamamı (TUR) Grand Slam'de 160 KB: yalnız sayfası açılınca istenir.
(function (kok) {
'use strict';
const V = typeof module !== 'undefined' ? require('./veri.js') : kok.Veri;
const GUN = 'https://site.web.api.espn.com/apis/v2/scoreboard/header?sport=tennis&league=wta&dates=';
const TUR = 'https://site.web.api.espn.com/apis/site/v2/sports/tennis/wta/scoreboard?dates=';
const SIRA = 'https://site.web.api.espn.com/apis/site/v2/sports/tennis/wta/rankings';
const DAK = 60e3, SAAT = 60 * DAK, GUNMS = 24 * SAAT;

// ref: her yıl turnuvanın içine düşen gün (ay+gün) · son: kadınlar finalinin günü (geçmiş şampiyon küçük uçtan alınsın diye)
const SLAM = [
  { no: '154', ad: 'Avustralya Açık', yer: 'Melbourne', ref: '0126', son: { 2026: '20260131', 2027: '20270130' }, a: '#0284c7', b: '#0c4a6e' },
  { no: '172', ad: 'Roland Garros', yer: 'Paris', ref: '0601', son: { 2026: '20260606', 2027: '20270605' }, a: '#c2410c', b: '#7c2d12' },
  { no: '188', ad: 'Wimbledon', yer: 'Londra', ref: '0705', son: { 2026: '20260711', 2027: '20270710' }, a: '#15803d', b: '#581c87' },
  { no: '189', ad: 'Amerika Açık', yer: 'New York', ref: '0905', son: { 2026: '20260912', 2027: '20270911' }, a: '#1d4ed8', b: '#1e1b4b' }
];
// Kaynak turnuvanın düzeyini vermez: numara|ad|düzey|şehir|ülke|zemin. WTA'nın 2027 takviminden (1 Ekim 2026); her sezon başında gözden geçir.
const LISTE = `154|Avustralya Açık|GS|Melbourne|Avustralya|s
172|Roland Garros|GS|Paris|Fransa|t
188|Wimbledon|GS|Londra|İngiltere|c
189|Amerika Açık|GS|New York|ABD|s
382|WTA Finalleri|F|Charlotte|ABD|k
256|Katar Açık|1000|Doha|Katar|s
25|Dubai Şampiyonası|1000|Dubai|BAE|s
411|Indian Wells|1000|Indian Wells|ABD|s
713|Miami Açık|1000|Miami|ABD|s
413|Madrid Açık|1000|Madrid|İspanya|t
414|Roma Açık|1000|Roma|İtalya|t
421|Kanada Açık|1000|Montreal|Kanada|s
718|Cincinnati Açık|1000|Cincinnati|ABD|s
959|Çin Açık|1000|Pekin|Çin|s
381|Wuhan Açık|1000|Wuhan|Çin|s
970|Brisbane International|500|Brisbane|Avustralya|s
611|Adelaide International|500|Adelaide|Avustralya|s
930|Abu Dabi Açık|500|Abu Dabi|BAE|s
911|Merida Açık|500|Merida|Meksika|s
228|Charleston Açık|500|Charleston|ABD|t
199|Linz Açık|500|Linz|Avusturya|p
254|Stuttgart Açık|500|Stuttgart|Almanya|p
237|Strazburg Açık|500|Strazburg|Fransa|t
997|Queen's Club|500|Londra|İngiltere|c
635|Berlin Açık|500|Berlin|Almanya|c
636|Bad Homburg Açık|500|Bad Homburg|Almanya|c
888|Washington Açık|500|Washington|ABD|s
341|Monterrey Açık|500|Monterrey|Meksika|s
887|Guadalajara Açık|500|Guadalajara|Meksika|s
1009|Singapur Açık|500|Singapur|Singapur|k
963|Ningbo Açık|500|Ningbo|Çin|s
264|Pan Pasifik Açık|500|Tokyo|Japonya|s
925|Auckland Açık|250|Auckland|Yeni Zelanda|s
245|Hobart International|250|Hobart|Avustralya|s
1053|Ostrava Açık|250|Ostrava|Çekya|k
793|Transilvanya Açık|250|Cluj-Napoca|Romanya|k
908|Austin Açık|250|Austin|ABD|s
524|Bogota Açık|250|Bogota|Kolombiya|t
900|Rouen Açık|250|Rouen|Fransa|p
231|Fas Açık|250|Rabat|Fas|t
415|Hertogenbosch Açık|250|Hertogenbosch|Hollanda|c
866|Nottingham Açık|250|Nottingham|İngiltere|c
444|Eastbourne Açık|250|Eastbourne|İngiltere|c
1002|Hamburg Açık|250|Hamburg|Almanya|t
1069|Atina Açık|250|Atina|Yunanistan|s
401|Prag Açık|250|Prag|Çekya|s
874|Yaş Açık|250|Yaş (Iasi)|Romanya|t
1067|Memphis Classic|250|Memphis|ABD|s
1005|Sao Paulo Açık|250|Sao Paulo|Brezilya|s
811|Kore Açık|250|Seul|Güney Kore|s
345|Japonya Açık|250|Osaka|Japonya|s
232|Guangzhou Açık|250|Guangzhou|Çin|s
380|Hong Kong Açık|250|Hong Kong|Çin|s
1089|Filipinler Açık|250|Manila|Filipinler|s
979|Canberra International|125|Canberra|Avustralya|
1055|Manila 125|125|Manila|Filipinler|
503|Mumbai Açık|125|Mumbai|Hindistan|
1087|Perth 1|125|Perth|Avustralya|
1088|Perth 2|125|Perth|Avustralya|
408|Tayland Açık|125|Hua Hin|Tayland|
1056|Oeiras 1|125|Oeiras|Portekiz|
1057|Oeiras 2|125|Oeiras|Portekiz|
1059|Les Sables d'Olonne|125|Les Sables d'Olonne|Fransa|
1012|Antalya 1|125|Antalya|Türkiye|
976|Antalya 2|125|Antalya|Türkiye|
1063|Austin 125|125|Austin|ABD|
1058|Dubrovnik Açık|125|Dubrovnik|Hırvatistan|`;
const ZEMIN = { s: 'Sert kort', k: 'Kapalı sert kort', t: 'Toprak kort', p: 'Kapalı toprak kort', c: 'Çim kort' };
const TB = new Map(LISTE.split('\n').map(x => x.split('|')).map(([no, ad, d, s, u, z]) => [no, { ad, d, s, u, z: ZEMIN[z] || '' }]));
// Düzey yıldan yıla değişebilir: 2027'den önceki yıllarda yalnız Grand Slam'inki yazılır.
function bilgi(id) {
  const [no, y] = String(id).split('-'), b = TB.get(no); if (!b) return null;
  const v = b.d === 'GS' || !(+y < 2027), ad = b.d === 'GS' ? 'Grand Slam' : b.d === 'F' ? 'Sezon finali' : 'WTA ' + b.d;
  return { ...b, duzey: v ? ad : '', puan: !v ? 0 : b.d === 'GS' ? 2000 : +b.d || 0, sira: !v ? 0 : b.d === 'GS' ? 2000 : b.d === 'F' ? 1500 : +b.d };
}
const slamBul = id => SLAM.find(x => String(id).split('-')[0] === x.no) || null;
const AD = { '5604': 'Zeynep Sönmez' };
const ADLAR = { 'Zeynep Sonmez': 'Zeynep Sönmez', 'Ipek Oz': 'İpek Öz', 'Cagla Buyukakcay': 'Çağla Büyükakçay', 'Pemra Ozgen': 'Pemra Özgen', 'Ipek Soylu': 'İpek Soylu' };
const ULKE = { ...V.ULKE, 'Belarus': 'Belarus', 'China': 'Çin', 'Chinese Taipei': 'Çin Taypesi', 'Great Britain': 'Büyük Britanya', 'Indonesia': 'Endonezya', 'Philippines': 'Filipinler', 'Russia': 'Rusya', 'Thailand': 'Tayland', 'USA': 'ABD', 'India': 'Hindistan', 'Turkey': 'Türkiye', 'Hong Kong': 'Hong Kong', 'Puerto Rico': 'Porto Riko', 'Peru': 'Peru', 'Chile': 'Şili' };

// Turlar kısa kodla saklanır; TURLAR'ın sırası sayfadaki sıradır (finalden geriye).
const TURLAR = [['f', 'Final'], ['y', 'Yarı final'], ['c', 'Çeyrek final'], ['4', '4. tur'], ['3', '3. tur'], ['2', '2. tur'], ['1', '1. tur'], ['g', 'Grup'], ['e', 'Elemeler']];
function turKod(x) {
  const y = String(x || '').split(' - ')[0].trim(); let m;
  if (/^qualif/i.test(y)) return 'e'; if (/^quarter/i.test(y)) return 'c'; if (/^semi/i.test(y)) return 'y'; if (/^final/i.test(y)) return 'f'; if (/robin|group/i.test(y)) return 'g';
  if ((m = /round (?:of )?(\d+)/i.exec(y))) return /of/i.test(y) ? { 128: '1', 64: '2', 32: '3', 16: '4' }[m[1]] || '1' : m[1]; return '';
}
const turAd = k => (TURLAR.find(x => x[0] === k) || [0, ''])[1];
const turnuvaAd = (id, n) => { const s = slamBul(id); return s ? s.ad : String(n || '?').replace(/\s+(presented|powered|presentado|in partnership)\b.*$/i, '').trim(); };
// Kaynak bayrağı kimi yerde metin, kimi yerde { href } olarak verir.
const bayrak = u => { const m = /\/countries\/500\/([a-z]{2,4})\.png/.exec(String((u && u.href) || u || '')); return m ? m[1] : ''; };

// Maç: h/a oyuncu kimliği ('' = belli değil) · sh/sa seri başı · st [[6,4],[6,7,5]] (üçüncü sayı: seti kaybedenin tie-break sayısı) · w kazanan (1/2)
// s: 'pre' | 'in' | 'post' | 'ert' · d: 'ret' çekildi, 'wo' maça çıkmadı, 'ara' ara verildi · r tur · k kort · b saati belli değil
// Kaynakta şehrin ülkesi yanlış olabiliyor (Brisbane, New Zealand): yalnız şehir alınır.
const sehir = x => String(x || '').split(',')[0].trim(), kort = x => String(x || '').replace(/^Cent(?:er|re|ral) Court$|^Cent(?:er|re|ral)$/i, 'Merkez Kort').replace(/^Court (?=\w+$)/i, 'Kort ');
function macKur(o, taraf, durum, yaz) {
  if (!Array.isArray(taraf) || taraf.length !== 2) return null;
  const ev = taraf.find(x => x.homeAway === 'home') || taraf[0], dep = taraf.find(x => x !== ev), t = Date.parse(o.t); if (!Number.isFinite(t)) return null;
  const kim = x => { const id = String(x.id || ''), y = x.athlete || x, n = y.displayName || ''; if (!/^\d+$/.test(id) || !n || n === 'TBD') return ''; yaz(id, { n: AD[id] || ADLAR[n] || n, u: bayrak(y.flag || y.logo) }); return id; };
  const ad = (durum && durum.name) || '', hal = (durum && durum.state) || 'pre';
  const m = { i: String(o.i), e: String(o.e), t, h: kim(ev), a: kim(dep), s: /POSTPONED|CANCEL/.test(ad) ? 'ert' : hal === 'in' ? 'in' : hal === 'post' ? 'post' : 'pre', r: o.r };
  const seri = x => Number(x.tournamentSeed ?? (o.kura ? x.curatedRank && x.curatedRank.current : 0)) || 0; if (seri(ev)) m.sh = seri(ev); if (seri(dep)) m.sa = seri(dep);
  if (m.s === 'in' || m.s === 'post') {
    const p = ev.linescores || [], q = dep.linescores || [];
    m.st = Array.from({ length: Math.max(p.length, q.length) }, (_, i) => { const x = p[i] || {}, y = q[i] || {}, r = [Number(x.value) || 0, Number(y.value) || 0], tb = [x.tiebreak, y.tiebreak].map(Number).filter(Number.isFinite); if (tb.length === 2) r.push(Math.min(...tb)); return r; });
  }
  if (m.s === 'post') m.w = ev.winner ? 1 : dep.winner ? 2 : 0;
  if (/RETIRED/.test(ad)) m.d = 'ret'; else if (/WALKOVER/.test(ad)) m.d = 'wo'; else if (/SUSPEND|DELAY/.test(ad)) m.d = 'ara';
  if (o.b === false) m.b = 1; if (o.k) m.k = kort(o.k);
  return m;
}
function gunCoz(d, yaz, yazE) {
  const l = (((d.sports || [])[0] || {}).leagues || [])[0], r = [];
  for (const e of (l && l.events) || []) {
    if (!e.competitionType || e.competitionType.slug !== 'womens-singles') continue;
    const not = ((e.notes || [])[0] || {}).type || '', m = macKur({ i: e.competitionId, e: e.id, t: e.date, b: e.timeValid, r: turKod(not), k: not.split(' - ').slice(1).join(' - ') }, e.competitors, (e.fullStatus || {}).type, yaz);
    if (m) { yazE(m.e, { n: turnuvaAd(e.id, e.name), y: sehir(e.location) }); r.push(m); }
  }
  return r;
}
function turCoz(e, yaz) {
  const g = (e.groupings || []).find(x => x.grouping && x.grouping.slug === 'womens-singles');
  return ((g && g.competitions) || []).map(c => macKur({ i: c.id, e: e.id, t: c.date, b: c.timeValid, r: turKod(c.round && c.round.displayName), k: (c.venue && c.venue.court) || '', kura: 1 }, c.competitors, (c.status || {}).type, yaz)).filter(Boolean);
}
function siraCoz(d) {
  const l = (((d.rankings || [])[0]) || {}).ranks || [];
  return l.map(e => { const a = e.athlete || {}, u = bayrak(a.flag); return { i: String(a.id || ''), n: AD[a.id] || ADLAR[a.displayName] || a.displayName || '?', u, ul: ULKE[a.flagAltText] || a.flagAltText || '', s: Number(e.current) || 0, o: Number(e.previous) || 0, p: Math.round(Number(e.points) || 0), y: Number(a.age) || 0, f: a.headshot ? 1 : 0 }; }).filter(x => x.i && x.s).sort((a, b) => a.s - b.s);
}
// ESPN günü ABD doğu saatiyledir: Türkiye'nin bir günü iki ESPN gününe yayılır.
const etGunleri = bas => [V.espnGunu(bas), V.espnGunu(bas + GUNMS - 1)];

const bos = () => ({ s: 1, m: {}, p: {}, e: {}, r: [], z: {} });
class TenisKaynak {
  constructor({ al, oku, sakla, degisti, simdi }) {
    this.al = al; this.sakla = sakla || (() => {}); this.degisti = degisti || (() => {}); this.simdi = simdi || (() => Date.now());
    let d = null; try { d = oku && oku(); } catch (_) {}
    this.d = d && d.s === 1 && d.m && d.p && d.e && d.z && Array.isArray(d.r) ? d : bos(); this.hata = 0; this.suren = new Map(); this.fav = {}; if (this.d.r.length && !('f' in this.d.r[0])) this.d.z.r = 0;   // fav: favori turnuvalar { numara: 'aygün' }
  }
  oyuncu(id, x) { const e = this.d.p[id]; this.d.p[id] = { n: x.n, u: x.u || (e && e.u) || '' }; }
  etkinlik(id, x) { this.d.e[id] = { ...this.d.e[id], ...x }; }
  // Aynı istek sürerken ikincisi gönderilmez.
  tek(k, f) { if (!this.suren.has(k)) this.suren.set(k, f().finally(() => this.suren.delete(k))); return this.suren.get(k); }
  yas(k) { return this.simdi() - (this.d.z[k] || 0); }

  gunAl(g) {
    return this.tek('g.' + g, async () => {
      const l = gunCoz(await this.al(GUN + g), (i, x) => this.oyuncu(i, x), (i, x) => this.etkinlik(i, x)), f = 'g.' + g, v = new Set(l.map(m => m.i));
      for (const m of l) { const e = this.d.m[m.i]; m.f = e && e.f && !e.f.startsWith('g.') ? e.f : f; this.d.m[m.i] = m; }
      if (l.length) for (const i in this.d.m) if (this.d.m[i].f === f && !v.has(i)) delete this.d.m[i];
      this.d.z[f] = this.simdi();
    });
  }
  siraAl() { return this.tek('r', async () => { const r = siraCoz(await this.al(SIRA)); if (r.length) { this.d.r = r; for (const x of r) this.oyuncu(x.i, x); } this.d.z.r = this.simdi(); }); }
  // Turnuvanın bütün maçları. gun: turnuvanın içine düşen bir ESPN günü.
  turAl(id, gun) {
    return this.tek('t.' + id, async () => {
      const ara = async ek => ((await this.al(TUR + gun + ek)).events || []).find(e => String(e.id) === id);
      const e = (slamBul(id) && await ara('&limit=1')) || await ara(''); if (!e) { this.d.z['t.' + id] = this.simdi(); return; }
      this.etkinlik(id, { n: turnuvaAd(id, e.name), bas: Date.parse(e.date), son: Date.parse(e.endDate) });
      const l = turCoz(e, (i, x) => this.oyuncu(i, x)), v = new Set(l.map(m => m.i));
      for (const m of l) { m.f = id; this.d.m[m.i] = m; } if (l.length) for (const i in this.d.m) if (this.d.m[i].e === id && !v.has(i)) delete this.d.m[i];
      this.d.z['t.' + id] = this.simdi();
    });
  }
  // Önümüzdeki haftaların turnuvaları. Başlamamış turnuva birkaç KB'tır; süren Grand Slam'in içine düşen gün sorulmaz.
  haftaAl(gun) {
    return this.tek('h.' + gun, async () => {
      for (const e of (await this.al(TUR + gun)).events || []) this.etkinlik(String(e.id), { n: turnuvaAd(e.id, e.name), y: sehir(e.venue && e.venue.displayName) || (this.d.e[e.id] || {}).y || '', bas: Date.parse(e.date), son: Date.parse(e.endDate) });
      this.d.z['h.' + gun] = this.simdi();
    });
  }
  // Turnuvanın numarası her yıl aynıdır (970-2026, 970-2027). Gösterilecek yıl: süren, yoksa sıradaki, yoksa sonuncusu.
  baski(no) {
    const n = this.simdi(), l = Object.entries(this.d.e).filter(([i]) => i.split('-')[0] === no).map(([i, e]) => [i, e.bas || Date.UTC(+i.split('-')[1], 0), e.son || 0]).sort((a, b) => a[1] - b[1]);
    const x = l.find(x => x[2] > n) || l[l.length - 1]; return x ? x[0] : '';
  }
  // Turnuvanın içine düşen ay ve gün: öbür yıllarda da bu günün çevresinde aranır.
  ayGun(id) { const e = this.d.e[id] || {}, m = Object.values(this.d.m).find(x => x.e === id), t = e.bas ? e.bas + 2 * GUNMS : m ? m.t : 0; return t ? new Date(t).toISOString().slice(5, 10).replace('-', '') : ''; }
  // Sezonun kalanı, ay ay (başlamamış turnuvalar: toplam yaklaşık 40 KB).
  sezonAylari() { const b = new Date(this.simdi()); return Array.from({ length: 11 }, (_, i) => new Date(Date.UTC(b.getUTCFullYear(), b.getUTCMonth() + 1 + i, 1)).toISOString().slice(0, 7).replace('-', '')); }
  sezonVar() { return this.sezonAylari().slice(0, 10).every(a => this.d.z['h.' + a]); }
  sezonIste() { return this.tek('sezon', async () => this.bitir(await this.kos(this.sezonAylari().filter(a => this.yas('h.' + a) > 7 * GUNMS).map(a => () => this.haftaAl(a))))); }
  slamGunu(s, yil) { return yil + s.ref; }
  gunBayat(g, zorla) {
    const n = this.simdi(), k = 'g.' + g, z = this.d.z[k], bu = V.espnGunu(n); if (!z) return true;
    if (g < bu) { const acik = Object.values(this.d.m).some(m => (m.s === 'pre' || m.s === 'in') && m.t < n && V.espnGunu(m.t) === g); return V.espnGunu(z) <= g || (acik && this.yas(k) > (zorla ? 0 : 10 * DAK)); }
    return this.yas(k) > (g === bu ? (zorla ? 0 : 5 * DAK) : zorla ? 10 * DAK : 3 * SAAT);
  }
  async kos(isler) { let h = 0; const q = [...isler]; await Promise.all(Array.from({ length: 4 }, async () => { while (q.length) { try { await q.shift()(); } catch (_) { h++; } this.degisti(); } })); return h; }
  bitir(h) { this.hata = h; if (!h) this.d.son = this.simdi(); this.kaydet(); this.degisti(); return h; }
  yenile(zorla) {
    return this.tek('yenile', async () => {
      const n = this.simdi(), is = [], yil = new Date(n).getFullYear();
      for (let i = -1; i <= 2; i++) { const g = V.espnGunu(n + i * GUNMS); if (this.gunBayat(g, zorla)) is.push(() => this.gunAl(g)); }
      if (this.yas('r') > (zorla ? 10 * DAK : 12 * SAAT)) is.push(() => this.siraAl());
      for (const x of SLAM) {
        for (const y of [yil, yil + 1]) { const id = x.no + '-' + y, r = Date.UTC(y, +x.ref.slice(0, 2) - 1, +x.ref.slice(2)); if (r <= n + 20 * GUNMS) continue; if (this.yas('h.' + y + x.ref) > 7 * GUNMS && !(this.d.e[id] && this.d.e[id].bas < n)) is.push(() => this.haftaAl(y + x.ref)); break; }
        for (const y in x.son) if (y >= yil - 1 && !this.d.z['g.' + x.son[y]] && !this.d.z['t.' + x.no + '-' + y] && x.son[y] < V.espnGunu(n)) is.push(() => this.gunAl(x.son[y]));
      }
      for (const no in this.fav) if (!slamBul(no)) for (const y of [yil, yil + 1]) {
        const g = this.fav[no], r = Date.UTC(y, +g.slice(0, 2) - 1, +g.slice(2)); if (r <= n + 20 * GUNMS) continue;
        if (this.yas('h.' + y + g) > 7 * GUNMS && !this.d.e[no + '-' + y]) is.push(() => this.haftaAl(y + g)); break;
      }
      const slam = Object.entries(this.d.e).filter(([i, e]) => slamBul(i) && e.bas < n && e.son > n);
      for (const g of [5, 12, 19, 26]) { const t = n + g * GUNMS, k = V.espnGunu(t - (new Date(t).getUTCDay() + 5) % 7 * GUNMS); if (this.yas('h.' + k) > GUNMS && !slam.some(([, e]) => t - 7 * GUNMS < e.son)) is.push(() => this.haftaAl(k)); }
      return this.bitir(await this.kos(is));
    });
  }
  // Seçilen günün (Türkiye) maçları.
  async gunIste(bas, zorla) { const l = etGunleri(bas).filter((g, i, a) => a.indexOf(g) === i && this.gunBayat(g, zorla)); return l.length ? this.bitir(await this.kos(l.map(g => () => this.gunAl(g)))) : 0; }
  gunVar(bas) { return etGunleri(bas).every(g => this.d.z['g.' + g]); }
  turGunu(id) { const s = slamBul(id); if (s) return this.slamGunu(s, id.split('-')[1]); const e = this.d.e[id] || {}, m = Object.values(this.d.m).find(x => x.e === id); return V.espnGunu(m ? m.t : (e.bas || this.simdi()) + 2 * GUNMS); }
  async turIste(id, zorla) {
    const e = this.d.e[id] || {}, n = this.simdi(), z = this.d.z['t.' + id]; if (!/^\d+-\d{4}$/.test(id)) return 0;
    const bitti = e.son && z > e.son + GUNMS; if (z && (bitti || this.yas('t.' + id) < (zorla ? 2 * DAK : e.bas > n ? 6 * SAAT : 30 * DAK))) return 0;
    return this.bitir(await this.kos([() => this.turAl(id, this.turGunu(id))]));
  }
  canliGunler() { const n = this.simdi(); return [...new Set(Object.values(this.d.m).filter(m => m.h && m.a && (m.s === 'in' || (m.s === 'pre' && !m.b && m.t <= n + 2 * DAK)) && m.t > n - 8 * SAAT).map(m => V.espnGunu(m.t)))]; }
  async canli() { const l = this.canliGunler(); if (!l.length || this.suren.has('yenile')) return false; this.bitir(await this.kos(l.map(g => () => this.gunAl(g)))); return true; }
  // Günlük kayıtlar bir ay, turnuva kayıtları iki yıl durur.
  kaydet() {
    const n = this.simdi(), son = new Set(SLAM.flatMap(x => Object.values(x.son).map(g => 'g.' + g)));
    for (const i in this.d.m) { const m = this.d.m[i]; if (m.t < n - (m.f && !m.f.startsWith('g.') ? 730 : son.has(m.f) ? 400 : 30) * GUNMS) delete this.d.m[i]; }
    for (const k in this.d.z) if (/^[gh]\./.test(k) && !son.has(k) && this.yas(k) > 30 * GUNMS) delete this.d.z[k];
    this.sakla(this.d);
  }
}
// Takvim uyarısı (seçim Mac'te, zil: veri.js zilTemiz). Önce favori oyuncu, sonra favori turnuvanın çeyrek finali ve sonrası.
function tenisSure(m, zil, fav, favTur) {
  if (m.s !== 'pre' || m.b || !m.h || !m.a) return [];
  return zil.oyuncu.length && (fav.includes(m.h) || fav.includes(m.a)) ? zil.oyuncu : favTur(m.e) && 'cyf'.includes(m.r || '-') ? zil.tur : [];
}
function tenisUyari(d, zil, fav, favTur, simdi) {
  const ad = i => (d.p[i] || {}).n || '?', r = [];
  for (const m of Object.values(d.m).sort((a, b) => a.t - b.t || (a.i < b.i ? -1 : 1))) {
    const dk = m.t > simdi ? tenisSure(m, zil, fav, favTur) : []; if (!dk.length) continue;
    const b = bilgi(m.e), e = d.e[m.e] || {}; r.push({ i: 'tn-' + m.i, t: m.t, dk, ad: `🎾 ${ad(m.h)} - ${ad(m.a)}`, not: [(b && b.ad) || e.n, turAd(m.r), m.k].filter(Boolean).join(', '), yer: (b && b.s) || e.y || '', sure: 120 });
  }
  return r;
}
kok.TenisVeri = { tenisSure, tenisUyari, SLAM, slamBul, bilgi, TB, TURLAR, turKod, turAd, turnuvaAd, macKur, gunCoz, turCoz, siraCoz, etGunleri, ULKE, TenisKaynak };
if (typeof module !== 'undefined') module.exports = kok.TenisVeri;
})(typeof window !== 'undefined' ? window : globalThis);
