// Çalıştırma: node --test testler/veri.test.js   (ağ istemez; örnek yanıtlar elle kuruldu)
const test = require('node:test'), is = require('node:assert/strict'), V = require('../docs/veri.js');
const tak = (id, ad, ek = {}) => ({ team: { id, displayName: ad, shortDisplayName: ad, color: '112233', logo: `https://a.espncdn.com/i/teamlogos/soccer/500/${id}.png` }, ...ek });
const olay = (id, tarih, h, a, st, ek = {}) => ({ id, date: tarih, status: { displayClock: st.saat || "0'", type: { name: st.ad, state: st.hal } }, competitions: [{ timeValid: ek.saatli !== false, details: ek.gol, venue: { fullName: 'Stat' }, competitors: [{ homeAway: 'home', ...h }, { homeAway: 'away', ...a }] }], ...(ek.lig ? { league: { slug: ek.lig } } : {}) });
const BITTI = { ad: 'STATUS_FULL_TIME', hal: 'post' }, ONCE = { ad: 'STATUS_SCHEDULED', hal: 'pre' }, CANLI = { ad: 'STATUS_SECOND_HALF', hal: 'in', saat: "63'" };
const SIMDI = Date.parse('2026-12-27T17:00Z');
const kur = (yanit, oku) => { const istek = []; const k = new V.Kaynak({ simdi: () => SIMDI, oku, al: async u => { istek.push(u); const r = yanit(u); if (r instanceof Error) throw r; return r; } }); return { k, istek }; };

test('lig sırası korunur', () => is.deepEqual(V.LIGLER.map(l => l.k), ['eng.1', 'uefa.champions', 'esp.1', 'tur.1']));
test('sezon ayları: aralıkta ve temmuzda', () => {
  is.deepEqual(V.sezonAylari(new Date(2026, 11, 27)), ['202608', '202609', '202610', '202611', '202612', '202701', '202702', '202703', '202704', '202705', '202706']);
  is.equal(V.sezonAylari(new Date(2027, 5, 30))[0], '202608'); is.equal(V.sezonAylari(new Date(2027, 6, 1))[0], '202708');
});
test('Türkiye\'de gece yarısını geçen maç ESPN\'de önceki gündür', () => is.equal(V.espnGunu('2026-12-28T01:00Z'), '20261227'));
test('biten, canlı, başlamamış, ertelenen ve saati belli olmayan maç', () => {
  const T = {}, y = (i, t) => { T[i] = t; };
  const b = V.macCoz(olay('1', '2026-12-20T17:00Z', tak('432', 'Galatasaray', { score: '2' }), tak('1895', 'Besiktas', { score: '1' }), BITTI), 'tur.1', y);
  is.equal(b.s, 'post'); is.equal(b.x, 2); is.equal(b.y, 1); is.equal(T['1895'].n, 'Beşiktaş');
  is.equal(V.macCoz(olay('2', '2026-12-27T16:30Z', tak('360', 'M'), tak('393', 'N'), CANLI), 'eng.1', y).e, "63'");
  const p = V.macCoz(olay('3', '2027-02-14T20:00Z', tak('1', 'A', { score: '0' }), tak('2', 'B', { score: '0' }), ONCE, { saatli: false }), 'tur.1', y);
  is.equal(p.s, 'pre'); is.equal(p.b, 1); is.equal(p.x, undefined);
  is.equal(V.macCoz(olay('4', '2026-12-20T17:00Z', tak('1', 'A'), tak('2', 'B'), { ad: 'STATUS_POSTPONED', hal: 'post' }), 'tur.1', y).s, 'ert');
});
test('goller doğru tarafa; kendi kalesine, penaltı, kırmızı kart', () => {
  const g = (t, ek) => ({ clock: { displayValue: "10'" }, team: { id: t }, athletesInvolved: [{ displayName: 'X' }], ...ek });
  const m = V.macCoz(olay('1', '2026-12-20T17:00Z', tak('1', 'A', { score: 1 }), tak('2', 'B', { score: 1 }), BITTI, { gol: [g('1', { scoringPlay: true, ownGoal: true }), g('2', { scoringPlay: true, penaltyKick: true }), g('2', { redCard: true }), g('1', { yellowCard: true }), g('1', { scoringPlay: true, shootout: true })] }), 'eng.1', () => {});
  is.deepEqual(m.g.map(x => [x[1], x[3]]), [[0, 'ko'], [1, 'pe'], [1, 'kk']]);
});
test('takvim yanıtındaki nesne skor okunur', () => { const m = V.macCoz(olay('1', '2026-12-16T20:00Z', tak('1', 'A', { score: { value: 3 } }), tak('2', 'B', { score: { value: 0 } }), BITTI), 'eng.league_cup', () => {}); is.equal(m.x, 3); });
test('arma yalnız bilinen adresten', () => { is.equal(V.armaYolu('https://a.espncdn.com/i/teamlogos/soccer/500/1.png'), 'teamlogos/soccer/500/1.png'); is.equal(V.armaYolu('https://kotu.example/i/x.png'), ''); is.equal(V.armaYolu('javascript:1'), ''); });
test('kupalar: kulüpte yalnız izinli turnuvalar, millîde millî turnuvalar', async () => {
  const { k } = kur(u => ({ events: u.includes('fixture') ? [] : [olay('10', '2026-12-16T20:00Z', tak('364', 'L'), tak('349', 'B'), BITTI, { lig: 'eng.league_cup' }), olay('11', '2026-08-01T20:00Z', tak('364', 'L'), tak('5', 'Z'), BITTI, { lig: 'club.friendly' }), olay('12', '2026-12-26T20:00Z', tak('364', 'L'), tak('9', 'Q'), BITTI, { lig: 'eng.1' })] }));
  await k.takimAl('364'); is.deepEqual(Object.keys(k.d.m), ['10']);
});
test('ay yenilenince iptal edilen maç düşer, boş yanıt hiçbir şeyi silmez', async () => {
  let e = [olay('1', '2026-12-20T17:00Z', tak('1', 'A'), tak('2', 'B'), BITTI), olay('2', '2026-12-21T17:00Z', tak('1', 'A'), tak('2', 'B'), BITTI)];
  const { k } = kur(() => ({ events: e })); await k.ayAl('tur.1', '202612'); is.equal(Object.keys(k.d.m).length, 2);
  e = []; await k.ayAl('tur.1', '202612'); is.equal(Object.keys(k.d.m).length, 2);
  e = [olay('2', '2026-12-21T17:00Z', tak('1', 'A'), tak('2', 'B'), BITTI)]; await k.ayAl('tur.1', '202612'); is.deepEqual(Object.keys(k.d.m), ['2']);
});
test('canlı yenileme yalnız bilinen maçları günceller, maç bitince puan durumu tazelenir', async () => {
  let st = CANLI; const { k } = kur(() => ({ events: [olay('1', '2026-12-27T16:30Z', tak('1', 'A', { score: '1' }), tak('2', 'B', { score: '0' }), st), olay('99', '2026-12-27T16:30Z', tak('7', 'Y'), tak('8', 'Z'), CANLI)] }));
  k.d.m['1'] = { i: '1', l: 'eng.1', t: SIMDI - 18e5, h: '1', a: '2', s: 'pre' }; k.d.z['p.eng.1'] = SIMDI;
  is.equal(k.canliMi(), true); await k.canli(); is.equal(k.d.m['1'].x, 1); is.equal(k.d.m['99'], undefined); is.equal(k.d.z['p.eng.1'], SIMDI);
  st = BITTI; await k.canli(); is.equal(k.d.m['1'].s, 'post'); is.equal(k.d.z['p.eng.1'], undefined); is.equal(k.canliMi(), false);
});
test('ağ yokken eldeki veri korunur ve hata sayılır', async () => {
  const { k } = kur(() => new Error('ag')); k.d.m['1'] = { i: '1', l: 'eng.1', t: SIMDI, h: '1', a: '2', s: 'pre' };
  await k.yenile(['432']); is.ok(k.hata > 0); is.equal(Object.keys(k.d.m).length, 1); is.equal(k.d.son, undefined);
});
test('ikinci açılışta yalnız gerekenler istenir', async () => {
  const { k, istek } = kur(() => ({ events: [], children: [] })); await k.yenile(['364']); const ilk = istek.length; is.ok(ilk >= 50);
  istek.length = 0; await k.yenile(['364']); is.ok(istek.length <= 1, 'fazla istek: ' + istek.length);
});
test('Türkiye Kupası yalnız Galatasaray ve Fenerbahçe için sorulur', async () => {
  const x = (id, h, hi, a, ai, ek) => ({ idEvent: id, idLeague: '4960', dateEvent: '2026-12-23', strTime: '17:30:00', strHomeTeam: h, idHomeTeam: hi, strAwayTeam: a, idAwayTeam: ai, intHomeScore: '7', intAwayScore: '0', strStatus: 'FT', strPostponed: 'no', ...ek });
  const { k, istek } = kur(u => u.includes('eventslast') && u.endsWith('133804') ? { results: [x('5', 'Galatasaray', '133804', 'Muşspor', '77'), x('6', 'Galatasaray', '133804', 'Gaziantep', '78', { idLeague: '4339' })] } : { events: null });
  await k.yenile(['432', '364', '1895']);
  is.deepEqual(istek.filter(u => u.includes('thesportsdb')).map(u => u.split('=')[1]), ['133804', '133804']);
  const m = k.d.m.ts5; is.equal(m.h, '432'); is.equal(m.a, 'ts77'); is.equal(m.x, 7); is.equal(m.s, 'post'); is.equal(m.t, Date.parse('2026-12-23T17:30Z')); is.equal(k.d.m.ts6, undefined);
});
test('kupada rakip Süper Lig takımıysa tanınır', () => { const { k } = kur(() => ({})); k.d.p['tur.1'] = [{ r: [{ i: '20070' }, { i: '1895' }] }]; k.d.t = { '20070': { n: 'Gaziantep FK' }, '1895': { n: 'Beşiktaş' } }; is.equal(k.bul('Gaziantep'), '20070'); is.equal(k.bul('Beşiktaş'), '1895'); is.equal(k.bul('Muşspor'), null); });
test('bozuk kayıt temiz başlatır', () => { is.deepEqual(kur(() => ({}), () => ({ s: 0 })).k.d.m, {}); is.deepEqual(kur(() => ({}), () => { throw 1; }).k.d.m, {}); });
test('takım renkleri geçerli ve yumuşatılmış', () => { let r; V.macCoz(olay('1', '2026-12-20T17:00Z', { team: { id: '900', displayName: 'A', color: '0000fa' } }, { team: { id: '901', displayName: 'B', color: '"><x', alternateColor: 'ffffff' } }, ONCE), 'eng.1', (i, t) => { (r ||= {})[i] = t; }); is.match(r['900'].r, /^#[0-9a-f]{6}$/); is.notEqual(r['900'].r, '#0000fa'); is.equal(r['901'].r, '#64748b'); is.equal(r['901'].r2, '#64748b'); });
test('kupa kaynağı yanıt vermezse ana veri başarılı sayılır', async () => {
  const { k } = kur(u => u.includes('thesportsdb') ? new Error('429') : { events: [], children: [] });
  await k.yenile(['432']); is.equal(k.hata, 0); is.equal(k.d.son, SIMDI); is.equal(k.d.z['k.432'], undefined);
});

// --- canlı puan durumu ---
const sat = (i, sira, o, g, b, m, a, f, z = '') => ({ i, sira, o, g, b, m, a, f, p: g * 3 + b, z });
const oyun = (i, h, a, x, y, s = 'post', ek = {}) => ({ i, l: 'eng.1', t: SIMDI - 30 * 864e5 + i * 36e5, h, a, x, y, s, ...ek });
// A 2 maç 6 puan, B 2 maç 3 puan, C 2 maç 3 puan, D 2 maç 0 puan
const ESKI = [oyun(1, 'A', 'B', 2, 0), oyun(2, 'C', 'D', 1, 0), oyun(3, 'A', 'C', 1, 0), oyun(4, 'B', 'D', 3, 0)];
const TAB = () => [{ ad: 'Lig', r: [sat('A', 1, 2, 2, 0, 0, 3, 3, 'Champions League'), sat('B', 2, 2, 1, 0, 1, 1, 3), sat('C', 3, 2, 1, 0, 1, 0, 1), sat('D', 4, 2, 0, 0, 2, -4, 0, 'Relegation')] }];
const simdiki = (i, h, a, x, y, s, ek) => oyun(i, h, a, x, y, s, { t: SIMDI - 36e5, ...ek });
const sira = g => g[0].r.map(e => e.i).join(''), bulS = (g, i) => g[0].r.find(e => e.i === i);
test('canlı galibiyet: puan, averaj ve sıra değişir; kayıtlı tablo değişmez, bölge sırada kalır', () => {
  const t = TAB(), g = V.canliTablo(t, [...ESKI, simdiki(9, 'D', 'C', 5, 0, 'in')], 'eng.1', SIMDI), d = bulS(g, 'D'), c = bulS(g, 'C');
  is.deepEqual([d.o, d.g, d.b, d.m, d.a, d.f, d.p, d.c], [3, 1, 0, 2, 1, 5, 3, [5, 0]]); is.deepEqual([c.o, c.m, c.a, c.p, c.c], [3, 2, -5, 3, [0, 5]]);
  is.equal(sira(g), 'ADBC'); is.deepEqual(g[0].r.map(e => e.z), ['Champions League', '', '', 'Relegation']); is.equal(bulS(g, 'A').c, undefined); is.deepEqual(t, TAB());
});
test('canlı beraberlik: iki takıma birer puan', () => { const g = V.canliTablo(TAB(), [...ESKI, simdiki(9, 'D', 'A', 0, 0, 'in')], 'eng.1', SIMDI); is.deepEqual([bulS(g, 'D').p, bulS(g, 'D').b, bulS(g, 'A').p, bulS(g, 'A').b], [1, 1, 7, 1]); });
test('ESPN maçı tabloya katmışsa ikinci kez sayılmaz, canlı işareti kalır', () => {
  const t = TAB(); t[0].r[3] = sat('D', 4, 3, 1, 0, 2, 1, 5); t[0].r[2] = sat('C', 3, 3, 1, 0, 2, -5, 1);
  const g = V.canliTablo(t, [...ESKI, simdiki(9, 'D', 'C', 5, 0, 'in')], 'eng.1', SIMDI); is.deepEqual([bulS(g, 'D').o, bulS(g, 'D').p, bulS(g, 'C').o], [3, 3, 3]); is.deepEqual(bulS(g, 'D').c, [5, 0]);
  is.equal(bulS(V.canliTablo(t, [...ESKI, simdiki(9, 'D', 'C', 5, 0)], 'eng.1', SIMDI), 'D').p, 3);
});
test('yeni biten maç tabloya girene kadar kaybolmaz; eski eksik maç eklenmez', () => {
  const b = V.canliTablo(TAB(), [...ESKI, simdiki(9, 'D', 'C', 1, 0)], 'eng.1', SIMDI); is.deepEqual([bulS(b, 'D').p, bulS(b, 'D').o, bulS(b, 'D').c], [3, 3, undefined]);
  is.equal(bulS(V.canliTablo(TAB(), [...ESKI, oyun(9, 'D', 'C', 1, 0)], 'eng.1', SIMDI), 'D').p, 0);
});
test('maç yokken, başka ligde ve Şampiyonlar Ligi elemesinde tablo aynı kalır', () => {
  is.deepEqual(V.canliTablo(TAB(), ESKI, 'eng.1', SIMDI), TAB());
  is.deepEqual(V.canliTablo(TAB(), [...ESKI, simdiki(9, 'D', 'C', 5, 0, 'in', { l: 'eng.fa' }), simdiki(10, 'D', 'C', 5, 0, 'pre')], 'eng.1', SIMDI), TAB());
  const o = slug => V.macCoz({ ...olay('9', '2026-12-27T16:30Z', tak('D', 'D', { score: '5' }), tak('C', 'C', { score: '0' }), CANLI), season: { slug } }, 'uefa.champions', () => {});
  const E = ESKI.map(m => ({ ...m, l: 'uefa.champions' }));
  is.deepEqual(V.canliTablo(TAB(), [...E, o('round-of-16')], 'uefa.champions', SIMDI), TAB()); is.equal(bulS(V.canliTablo(TAB(), [...E, o('league-phase')], 'uefa.champions', SIMDI), 'D').p, 3);
  is.deepEqual(V.canliTablo(undefined, [], 'eng.1', SIMDI), []);
});
test('eşit puan: Süper Lig ve La Liga\'da iki maç da oynandıysa ikili averaj, yoksa genel averaj', () => {
  const l = [sat('B', 1, 9, 5, 0, 4, 9, 20), sat('C', 2, 9, 5, 0, 4, 2, 12)], m1 = oyun(1, 'C', 'B', 1, 0), m2 = oyun(2, 'B', 'C', 0, 0), s = (lig, m) => V.esitSirala(l, lig, m).map(e => e.i).join('');
  is.equal(s('tur.1', [m1, m2]), 'CB'); is.equal(s('esp.1', [m1, m2]), 'CB'); is.equal(s('tur.1', [m1]), 'BC'); is.equal(s('eng.1', [m1, m2]), 'BC');
});

// --- takvim uyarıları ---
test('uyarı seçimi: maç > takım > favoriler > lig; birden fazla süre; maçta kapatma', () => {
  const m = { i: '1', l: 'eng.1', h: 'A', a: 'B' }, F = new Set(['B']), L = new Set(['eng.1']), s = (z, kendi, l = new Set()) => V.uyariSure(m, V.zilTemiz(z), F, l, kendi);
  is.deepEqual(s({}), []); is.deepEqual(s({ lig: { 'eng.1': [0, 15] } }), [15, 0]); is.deepEqual(s({ fav: [30], lig: { 'eng.1': [15] } }), [30]);
  is.deepEqual(s({ takim: { A: [0, 15], B: [60, 15] }, fav: [30] }), [60, 15, 0]); is.deepEqual(s({ mac: { 1: [] }, takim: { A: [30] } }), []); is.deepEqual(s({ mac: { 1: [] }, takim: { A: [30] } }, false), [30]);
  is.deepEqual(V.uyariSure(m, V.zilTemiz({ fav: [30] }), new Set(['C']), new Set()), []);
  // favori lig: en son sırada; favori olmayan lige uygulanmaz
  is.deepEqual(s({ favlig: [0, 15] }, true, L), [15, 0]); is.deepEqual(s({ favlig: [15] }), []); is.deepEqual(s({ favlig: [15], lig: { 'eng.1': [60] } }, true, L), [60]); is.deepEqual(s({ favlig: [15], fav: [30] }, true, L), [30]); is.deepEqual(s({ favlig: [15], mac: { 1: [] } }, true, L), []);
});
const UT = { A: { n: 'Arsenal' }, B: { n: 'Hull City' }, C: { n: 'Leeds' } }, um = (i, s, t, ek) => ({ i, s, l: 'eng.1', t, h: 'A', a: 'B', ...ek });
test('uyarı listesi: başlamış, saati belirsiz, ertelenmiş ve geçmiş maç takvime yazılmaz', () => {
  const m = (i, s, t, ek) => um(i, s, SIMDI + t, ek);
  const l = V.uyariListesi([m('5', 'pre', 9e6, { st: 'Emirates' }), m('1', 'pre', 6e6), m('2', 'pre', 6e6, { b: 1 }), m('3', 'in', -6e5), m('4', 'ert', 6e6), m('6', 'pre', -6e4), m('7', 'pre', 6e6, { h: 'yok' })], UT, V.zilTemiz({ takim: { A: [15, 0] } }), new Set(), new Set(), SIMDI);
  is.deepEqual(l.map(x => x.i), ['1', '5']); is.deepEqual(l[1], { i: '5', t: SIMDI + 9e6, dk: [15, 0], ad: 'Arsenal - Hull City', not: 'Premier League', yer: 'Emirates', sure: 120 });
});
test('günün maçları: maç günü başına tek özet, saati geçen gün yazılmaz, kapsam seçilir', () => {
  const t = (g, s) => new Date(2027, 0, g, s).getTime(), simdi = t(2, 11), M = [um('1', 'pre', t(2, 20)), um('2', 'pre', t(3, 22)), um('3', 'pre', t(3, 15), { h: 'C', a: 'B' }), um('4', 'pre', t(4, 18), { h: 'C', a: 'B' }), um('5', 'pre', t(3, 12), { h: 'C', a: 'B' }), um('6', 'pre', t(3, 13), { h: 'C', a: 'B' })];
  const o = (k, l = []) => V.uyariListesi(M, UT, V.zilTemiz({ gun: { s: 10, k } }), new Set(['A']), new Set(l), simdi);
  is.deepEqual(o('fav').map(x => [x.i, x.t, x.ad, x.dk, x.sure]), [['gun-2027-01-03', t(3, 10), 'Bugün 1 maç: 22:00 Arsenal - Hull City', [0], 15]]);
  is.equal(o('lig').length, 1); is.deepEqual(o('lig', ['eng.1']), o('hepsi')); is.equal(o('lig', ['esp.1'])[0].ad, o('fav')[0].ad);
  is.deepEqual(o('hepsi').map(x => x.i), ['gun-2027-01-03', 'gun-2027-01-04']); is.equal(o('hepsi')[0].ad, 'Bugün 4 maç: 12:00 Leeds - Hull City, 13:00 Leeds - Hull City, 22:00 Arsenal - Hull City ve 1 maç daha'); is.equal(o('hepsi')[0].not.split('\n').length, 4);
});
test('bozuk ve eski biçimdeki uyarı kaydı düzeltilir', () => {
  const bos = { mac: {}, takim: {}, lig: {}, fav: [], favlig: [], oyuncu: [], tur: [], gun: null }; is.deepEqual(V.zilTemiz(null), bos); is.deepEqual(V.zilTemiz({ gun: { s: 99 }, fav: 'x', lig: 5 }), bos);
  is.deepEqual(V.zilTemiz({ mac: { 1: -1, 2: 'x', 3: 0 }, takim: { A: -1, B: 15, C: [] }, fav: [0, 15, 15] }), { ...bos, mac: { 1: [], 3: [0] }, takim: { B: [15] }, fav: [15, 0] });
});
test('uygulama açık kalırken: canlı puan, maç bitince ve ESPN tablosu güncellenince aynı kalır', async () => {
  let st = CANLI, o = 2, skor = '1', simdi = SIMDI;
  const satirlar = () => ['A', 'B'].map((i, n) => ({ team: { id: i, displayName: i }, stats: Object.entries(n ? { rank: 2, gamesPlayed: o, losses: o } : { rank: 1, gamesPlayed: o, wins: o, points: 3 * o, pointDifferential: o, pointsFor: o }).map(([name, value]) => ({ name, value })) }));
  const mac = () => olay('9', '2026-12-27T16:30Z', tak('A', 'A', { score: skor }), tak('B', 'B', { score: '0' }), st), es = ['1', '2'].map(i => olay(i, `2026-12-0${i}T17:00Z`, tak('A', 'A', { score: '1' }), tak('B', 'B', { score: '0' }), BITTI));
  const k = new V.Kaynak({ simdi: () => simdi, al: async u => u.includes('standings') ? { children: u.includes('eng.1') ? [{ name: 'L', standings: { entries: satirlar() } }] : [] } : { events: u.includes('all/scoreboard') ? [mac()] : u.includes('eng.1/scoreboard?dates=202612') ? [...es, mac()] : [] } });
  const a = () => { const e = V.canliTablo(k.d.p['eng.1'], Object.values(k.d.m), 'eng.1', simdi)[0].r.find(x => x.i === 'A'); return [e.o, e.p, e.a, !!e.c]; };
  await k.yenile([]); is.deepEqual(a(), [3, 9, 3, true]);
  simdi += 3e4; skor = '2'; is.equal(await k.canli(), true); is.deepEqual(a(), [3, 9, 4, true]);
  simdi += 3e4; st = BITTI; await k.canli(); is.deepEqual(a(), [3, 9, 4, false]);
  simdi += 3e5; await k.yenile([]); is.deepEqual(a(), [3, 9, 4, false]);
  o = 3; simdi += 11 * 6e4; await k.yenile([]); is.deepEqual(a().slice(0, 2), [3, 9]);
});
test('favori taşıma metni: gidiş dönüş, bozuk metin ve yabancı değerler', () => {
  is.deepEqual(V.tercihOku('x ' + V.tercihYaz(['432', '465', 'ts77'], ['tur.1', 'eng.1']) + '\n'), { takim: ['432', '465', 'ts77'], lig: ['eng.1', 'tur.1'], ek: [] });
  is.equal(V.tercihOku('merhaba'), null); is.equal(V.tercihOku(null), null); is.equal(V.tercihOku('MAFutbol favoriler: abc | xyz.9'), null); is.deepEqual(V.tercihOku('MAFutbol favoriler: 432,432,<b> | '), null);
  is.deepEqual(V.tercihOku('MAFutbol favoriler: 432,432,zz | xyz.9'), { takim: ['432'], lig: [], ek: null });
});
test('puan tablosunda renk yoksa takımın maçtan gelen rengi korunur', () => { const { k } = kur(() => ({})); k.yazTakim('9', { n: 'A', l: 'x', r: '#112233', r2: '#445566' }); k.yazTakim('9', { n: 'A', l: 'x', r: '#64748b', r2: '#64748b' }); is.deepEqual([k.d.t['9'].r, k.d.t['9'].r2], ['#112233', '#445566']); k.yazTakim('9', { n: 'A', l: 'x', r: '#aa0000', r2: '#bb0000' }); is.equal(k.d.t['9'].r, '#aa0000'); });
test('Güncelle: her şey yeniden istenir; kaynak bozuksa eldeki maçlar ve tablo durur', async () => {
  let kip = 'iyi', n = 0; const mac = olay('1', '2026-12-20T17:00Z', tak('A', 'A', { score: '1' }), tak('B', 'B', { score: '0' }), BITTI);
  const { k, istek } = kur(u => { n++; if (kip === 'bozuk') return new Error('403'); if (kip === 'yarim' && n === 1) return new Error('zaman aşımı'); if (kip === 'bos') return {}; return u.includes('standings') ? { children: [{ name: 'L', standings: { entries: [{ team: { id: 'A', displayName: 'A' }, stats: [] }] } }] } : { events: u.includes('eng.1/scoreboard?dates=202612') ? [mac] : [] }; });
  await k.yenile([]); const ilk = istek.length; k.d.z['k.432'] = 5; k.d.z['fifa.world.202606'] = 6;
  is.deepEqual(await k.guncelle([]), { mac: 1, tablo: 4, hata: 0 }); is.equal(istek.length, 2 * ilk); is.equal(k.d.z['k.432'], 5); is.equal(k.d.z['fifa.world.202606'], 6);
  kip = 'yarim'; n = 0; const r = await k.guncelle([]); is.equal(r.hata, 0); is.equal(r.tablo, 4);
  for (kip of ['bozuk', 'bos']) { const b = await k.guncelle([]); is.equal(b.mac + b.tablo, 0); is.ok(k.d.m['1']); is.equal(k.d.p['eng.1'].length, 1); }
});
test('eklenen ligler: sıra, bilinmeyen anahtar, aylar', () => {
  is.deepEqual(V.ligSec(['ita.1', 'yok.9', 'ger.1', 'ita.1']), ['ita.1', 'ger.1']); is.deepEqual(V.LIGLER.map(l => l.k), ['eng.1', 'uefa.champions', 'esp.1', 'tur.1', 'ita.1', 'ger.1']);
  const n = new Date(2026, 11, 30); is.equal(V.ligAylari(V.ligBul('ger.1'), n)[0], '202607'); is.equal(V.ligAylari(V.ligBul('eng.1'), n)[0], '202608'); is.deepEqual(V.ligAylari(V.ligBul('uefa.euro'), n), ['202406', '202407']);
  is.deepEqual(V.tercihOku(V.tercihYaz(['432'], ['ger.1', 'eng.1'], ['ger.1', 'uefa.europa.conf'])), { takim: ['432'], lig: ['eng.1', 'ger.1'], ek: ['ger.1', 'uefa.europa.conf'] });
  is.deepEqual(V.tercihOku('MAFutbol favoriler: 432 | eng.1,ger.1'), { takim: ['432'], lig: ['eng.1', 'ger.1'], ek: null });   // eski sürümün metni
  is.deepEqual(V.ligSec(['fifa.world', 'fra.1']), ['fra.1', 'fifa.world']);
  is.deepEqual(V.ligSec(null), []); is.equal(V.LIGLER.length, 4);
});
test('eklenen lig istenir, çıkarılınca yalnız onunkiler silinir', async () => {
  const istek = [], k = new V.Kaynak({ al: async u => { istek.push(u); return {}; }, simdi: () => Date.UTC(2026, 11, 30) });
  V.ligSec(['uefa.europa', 'uefa.euro', 'uefa.super_cup']); await k.yenile([]);
  is.equal(istek.filter(u => u.includes('/uefa.europa/scoreboard')).length, 12); is.equal(istek.filter(u => u.includes('/uefa.euro/scoreboard')).length, 2); is.ok(istek.some(u => u.includes('/uefa.europa/standings'))); is.ok(!istek.some(u => u.includes('/uefa.super_cup/standings')));
  const t = Date.UTC(2026, 11, 1), eu = Date.UTC(2024, 5, 20);
  Object.assign(k.d.m, { a: { i: 'a', l: 'uefa.europa', t }, b: { i: 'b', l: 'uefa.europa.conf', t }, c: { i: 'c', l: 'eng.1', t }, e: { i: 'e', l: 'uefa.euro', t: eu } }); k.d.p['uefa.europa'] = [1]; Object.assign(k.d.z, { 'uefa.europa.conf.202612': 5, 't.432': 5 });
  k.kaydet(); is.ok(k.d.m.e, 'eski turnuva listedeyken silinmez');
  V.ligSec(['uefa.euro']); k.ligSil('uefa.europa'); is.deepEqual(Object.keys(k.d.m), ['b', 'c', 'e']); is.ok(!('uefa.europa.202612' in k.d.z) && !('p.uefa.europa' in k.d.z) && !('t.432' in k.d.z)); is.equal(k.d.z['uefa.europa.conf.202612'], 5); is.ok(k.d.z['eng.1.202612']);
  V.ligSec([]); k.kaydet(); is.ok(!k.d.m.e);
});
test('eleme turu ve grup maçları ayrılır', () => {
  const m = (lig, slug) => V.macCoz({ id: '1', date: '2026-12-01T20:00Z', season: { slug }, status: { type: { state: 'pre' } }, competitions: [{ competitors: [{ homeAway: 'home', team: { id: '1', displayName: 'A' } }, { homeAway: 'away', team: { id: '2', displayName: 'B' } }] }] }, lig, () => {}).el;
  for (const [l, s] of [['uefa.europa', 'knockout-round-playoffs'], ['uefa.champions', 'round-of-16'], ['uefa.euro', 'final'], ['uefa.nations', 'promotionrelegation-playoffs'], ['fifa.world', '3rd-place-match']]) is.equal(m(l, s), 1, l + s);
  for (const [l, s] of [['uefa.europa', 'league-phase'], ['uefa.nations', 'league-phase'], ['uefa.euro', 'group-stage'], ['ger.1', '2026-27-german-bundesliga'], ['eng.1', '2026-27-english-premier-league']]) is.equal(m(l, s), undefined, l + s);
});
test('favori metni: eski ve yeni uygulama adı okunur', () => {
  const y = V.tercihYaz(['432'], ['eng.1']); is.ok(y.startsWith('MASport favoriler: ')); is.deepEqual(V.tercihOku(y), V.tercihOku(y.replace('MASport', 'MAFutbol'))); is.ok(V.tercihOku(y));
});
test('gece yarısını geçen maç: sürerken ve bitince ertesi günün sayfasında da görünür', () => {
  const t = (g, s, d = 0) => new Date(2026, 11, g, s, d).getTime(), m = (g, s, d, hal, ek) => ({ t: t(g, s, d), s: hal, ...ek }), S = V.sarkan;
  is.equal(S(m(30, 22, 30, 'in'), t(30, 23, 50)), false);   // gün daha dönmedi
  is.equal(S(m(30, 22, 30, 'in'), t(31, 0, 5)), true); is.equal(S(m(30, 22, 30, 'post'), t(31, 0, 30)), true); is.equal(S(m(30, 22, 30, 'post'), t(31, 4, 0)), true);
  is.equal(S(m(30, 22, 30, 'post'), t(31, 4, 31)), false);   // sabah yalnız dünün sayfasında
  is.equal(S(m(30, 18, 0, 'post'), t(31, 0, 5)), false); is.equal(S(m(31, 0, 0, 'in'), t(31, 0, 30)), false);   // akşam bitmiş; bugün başlamış
  is.equal(S(m(30, 23, 45, 'pre'), t(31, 0, 5)), true); is.equal(S(m(30, 23, 45, 'pre', { b: 1 }), t(31, 0, 5)), false); is.equal(S(m(30, 22, 30, 'ert'), t(31, 0, 5)), false);
  is.equal(S(m(28, 22, 0, 'in'), t(31, 0, 5)), false);   // takılı kalmış eski kayıt
});
