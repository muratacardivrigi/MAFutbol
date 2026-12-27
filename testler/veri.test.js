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
