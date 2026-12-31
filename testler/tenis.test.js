// Çalıştırma: node --test testler/*.test.js   (ağ istemez; örnek yanıtlar elle kuruldu)
const test = require('node:test'), is = require('node:assert/strict'), T = require('../docs/tenis-veri.js'), V = require('../docs/veri.js');
const GUN = 864e5, SIMDI = Date.parse('2027-01-20T12:00Z');
const oy = (id, ad, yer, ek = {}) => ({ id, homeAway: yer, displayName: ad, logo: 'https://a.espncdn.com/i/teamlogos/countries/500/tur.png', ...ek });
const set = (...l) => l.map(x => Array.isArray(x) ? { value: x[0], tiebreak: x[1] } : { value: x });
const hal = (state, name = 'STATUS_' + state) => ({ type: { state, name } });
const gmac = (id, st, tarih, k, ek = {}) => ({ id: '154-2027', competitionId: id, name: 'Australian Open', location: 'Melbourne, Australia', date: tarih, timeValid: true, competitionType: { slug: 'womens-singles' }, notes: [{ type: 'Round 2 - Margaret Court Arena' }], fullStatus: st, competitors: k, ...ek });
const gun = (...e) => ({ sports: [{ leagues: [{ events: e }] }] });
const kur = (yanit, simdi = SIMDI, oku) => { const istek = []; let s = simdi; const k = new T.TenisKaynak({ simdi: () => s, oku, al: async u => { istek.push(u); const r = yanit(u); if (r instanceof Error) throw r; return r; } }); return { k, istek, ilerle: n => { s += n; } }; };

test('tur adları', () => {
  const b = { 'Round 1 - Rod Laver Arena': '1', 'Round 4': '4', 'Round of 16': '4', 'Round of 128': '1', 'Quarterfinal': 'c', 'Semifinal': 'y', 'Final': 'f', 'Qualifying Final': 'e', 'Qualifying 1st Round': 'e', 'Round Robin': 'g', '': '' };
  for (const k in b) is.equal(T.turKod(k), b[k], k); is.equal(T.turAd('c'), 'Çeyrek final');
});
test('turnuva adı: Grand Slam Türkçe, sponsor atılır', () => {
  is.equal(T.turnuvaAd('154-2027', 'Australian Open'), 'Avustralya Açık'); is.equal(T.turnuvaAd('970-2027', 'Brisbane International presented by ANZ'), 'Brisbane International'); is.equal(T.turnuvaAd('1-2027', 'Transylvania Open powered by Kaufland'), 'Transylvania Open');
});
test('günlük uç: set, seri başı, kort, durum; çiftler atlanır', () => {
  const p = {}, e = {}, l = T.gunCoz(gun(
    gmac('1', hal('post', 'STATUS_FINAL'), '2027-01-20T08:10Z', [oy('5604', 'Zeynep Sonmez', 'away', { winner: true, tournamentSeed: 10, linescores: set(7, 6) }), oy('9', 'B', 'home', { winner: false, linescores: set(6, 2) })]),
    gmac('2', hal('in'), '2027-01-20T11:00Z', [oy('7', 'C', 'home', { linescores: set(3) }), oy('8', 'D', 'away', { linescores: set(4) })]),
    gmac('3', hal('pre'), '2027-01-21T00:00Z', [oy('-3', 'TBD', 'home'), oy('-4', 'TBD', 'away')], { timeValid: false }),
    gmac('4', hal('post'), '2027-01-20T08:10Z', [], { competitionType: { slug: 'womens-doubles' } })), (i, x) => p[i] = x, (i, x) => e[i] = x);
  is.equal(l.length, 3); is.deepEqual([l[0].h, l[0].a, l[0].w, l[0].sa, l[0].st, l[0].k, l[0].r], ['9', '5604', 2, 10, [[6, 7], [2, 6]], 'Margaret Court Arena', '2']);
  is.deepEqual([l[1].s, l[1].st, l[1].w], ['in', [[3, 4]], undefined]); is.deepEqual([l[2].h, l[2].a, l[2].b], ['', '', 1]); is.equal(p['5604'].n, 'Zeynep Sönmez'); is.equal(p['5604'].u, 'tur'); is.equal(e['154-2027'].n, 'Avustralya Açık'); is.equal(e['154-2027'].y, 'Melbourne');
});
test('turnuva ucu: tie-break, çekilme, maça çıkmama', () => {
  const k = (id, st, a, b) => ({ id, date: '2027-01-20T08:10Z', status: st, round: { displayName: 'Final' }, venue: { court: 'X' }, competitors: [{ id: '1', homeAway: 'home', winner: true, curatedRank: { current: 5 }, athlete: { displayName: 'A' }, linescores: a }, { id: '2', homeAway: 'away', winner: false, athlete: { displayName: 'B' }, linescores: b }] });
  const l = T.turCoz({ id: '154-2027', groupings: [{ grouping: { slug: 'mens-singles' }, competitions: [k('0', hal('post'), [], [])] }, { grouping: { slug: 'womens-singles' }, competitions: [k('1', hal('post', 'STATUS_FINAL'), set([7, 7], 6), set([6, 3], 1)), k('2', hal('post', 'STATUS_RETIRED'), set(2), set(1)), k('3', hal('post', 'STATUS_WALKOVER'), undefined, undefined)] }] }, () => {});
  is.deepEqual(l.map(m => [m.i, m.st, m.d, m.w, m.sh, m.r]), [['1', [[7, 6, 3], [6, 1]], undefined, 1, 5, 'f'], ['2', [[2, 1]], 'ret', 1, 5, 'f'], ['3', [], 'wo', 1, 5, 'f']]);
});
test('sıralama', () => {
  const r = T.siraCoz({ rankings: [{ ranks: [{ current: 2, previous: 5, points: 100.0, athlete: { id: '2', displayName: 'B', flagAltText: 'Kazakhstan', age: 27, flag: { href: 'https://a.espncdn.com/i/teamlogos/countries/500/kaz.png' } } }, { current: 1, previous: 1, points: 200, athlete: { id: '1', displayName: 'A', flagAltText: 'USA', flag: 'https://a.espncdn.com/i/teamlogos/countries/500/usa.png' } }] }] });
  is.deepEqual(r[1], { i: '2', n: 'B', u: 'kaz', ul: 'Kazakistan', s: 2, o: 5, p: 100, y: 27, f: 0 }); is.equal(r[0].ul, 'ABD'); is.equal(r[0].u, 'usa'); is.deepEqual(T.siraCoz({}), []);
});
test('canlı: yalnız maç varken ve küçük uçtan sorulur', async () => {
  const { k, istek, ilerle } = kur(u => gun(gmac('2', hal('in'), '2027-01-20T11:00Z', [oy('7', 'C', 'home', { linescores: set(3) }), oy('8', 'D', 'away', { linescores: set(4) })])));
  is.equal(await k.canli(), false); is.equal(istek.length, 0); await k.gunAl('20270120'); is.equal(await k.canli(), true); is.equal(istek.length, 2); is.ok(istek.every(u => u.includes('/scoreboard/header?')));
  ilerle(9 * 36e5); is.equal(await k.canli(), false);
});
test('Grand Slam sürerken ana yenileme büyük ucu istemez', async () => {
  const { k, istek } = kur(u => u.includes('header') ? gun() : u.includes('rankings') ? { rankings: [] } : { events: [] }); k.d.e['154-2027'] = { n: 'Avustralya Açık', bas: SIMDI - 3 * GUN, son: SIMDI + 12 * GUN };
  await k.yenile(); const g = istek.map(u => (/scoreboard\?dates=(\d+)/.exec(u) || [])[1]).filter(Boolean); is.ok(g.length); is.ok(g.every(x => x < '20270117' || x > '20270201'), g.join());
  const n = istek.length; await k.yenile(); is.equal(istek.length, n, 'hemen ardından yeniden sorulmaz');
});
test('turnuva: başka yılın sayfası kendi gününü sorar, biten turnuva yeniden inmez', async () => {
  const { k, istek, ilerle } = kur(u => ({ events: [{ id: '154-2026', name: 'Australian Open', major: true, date: '2026-01-11T05:00Z', endDate: '2026-02-02T04:59Z', groupings: [] }] }));
  await k.turIste('154-2026'); is.ok(istek[0].endsWith('dates=20260126&limit=1')); is.equal(k.d.e['154-2026'].n, 'Avustralya Açık'); ilerle(40 * GUN); await k.turIste('154-2026', true); is.equal(istek.length, 1); await k.turIste('kötü&x=1'); is.equal(istek.length, 1);
});
test('bağlantı yoksa eldekiler durur, düzelince hata kalkar', async () => {
  let bozuk = false; const { k, ilerle } = kur(u => bozuk ? new Error('yok') : u.includes('header') ? gun(gmac('1', hal('pre'), '2027-01-20T15:00Z', [oy('7', 'C', 'home'), oy('8', 'D', 'away')])) : u.includes('rankings') ? { rankings: [{ ranks: [{ current: 1, points: 5, athlete: { id: '7', displayName: 'C' } }] }] } : { events: [] });
  await k.yenile(); is.equal(k.hata, 0); bozuk = true; ilerle(13 * 36e5); await k.yenile(); is.ok(k.hata); is.equal(k.d.r.length, 1); is.ok(k.d.m['1']); bozuk = false; await k.yenile(1); is.equal(k.hata, 0);
});
test('turnuvadan gelen maç günlük yanıtla silinmez, eski günlük maçlar silinir', async () => {
  const { k } = kur(u => gun(gmac('1', hal('pre'), '2027-01-20T15:00Z', [oy('7', 'C', 'home'), oy('8', 'D', 'away')])));
  k.d.m['1'] = { i: '1', e: '154-2027', t: SIMDI, f: '154-2027', s: 'pre' }; k.d.m['x'] = { i: 'x', e: '154-2027', t: SIMDI, f: '154-2027', s: 'pre' }; k.d.m['y'] = { i: 'y', e: '9-2027', t: SIMDI, f: 'g.20270120', s: 'pre' }; k.d.m['z'] = { i: 'z', e: '9-2026', t: SIMDI - 40 * GUN, f: 'g.20261211', s: 'post' };
  await k.gunAl('20270120'); k.kaydet(); is.deepEqual(Object.keys(k.d.m).sort(), ['1', 'x']); is.equal(k.d.m['1'].f, '154-2027');
});
test('bozuk kayıt boş başlar', () => { for (const x of [null, 5, {}, { s: 2 }, { s: 1, m: {} }]) is.deepEqual(kur(() => ({}), SIMDI, () => x).k.d.r, []); });
test('favori taşıma: tenisçiler de gider, eski metin okunur', () => {
  is.deepEqual(V.tercihOku(V.tercihYaz(['432'], ['eng.1'], [], ['5604', '3126'])), { takim: ['432'], lig: ['eng.1'], ek: [], oyuncu: ['5604', '3126'] });
  is.equal('oyuncu' in V.tercihOku('MAFutbol favoriler: 432 | eng.1 | ger.1'), false);
});
test('favori taşıma: turnuvalar', () => {
  const o = V.tercihOku(V.tercihYaz(['432'], ['eng.1'], [], ['5604'], { 970: '0105', 154: '0126' })); is.deepEqual([o.oyuncu, o.tur], [['5604'], { 970: '0105', 154: '0126' }]);
  const b = V.tercihOku(V.tercihYaz(['432'], [], [], [], {})); is.deepEqual([b.oyuncu, b.tur], [[], {}], 'boş liste de taşınır'); is.deepEqual(V.tercihOku('MAFutbol favoriler: 432 |  |  | 5604 | 970.0105,x.1,9.99').tur, { 970: '0105' });
});
test('favori turnuva: süren, sıradaki, son yıl; tanınmayan bir kez aranır', async () => {
  const { k, istek, ilerle } = kur(u => u.includes('dates=20270325') ? { events: [{ id: '713-2027', name: 'Miami Open presented by Itau', venue: { displayName: 'Miami, USA' }, date: '2027-03-14T05:00Z', endDate: '2027-03-29T04:00Z' }] } : u.includes('header') ? gun() : u.includes('rankings') ? { rankings: [] } : { events: [] });
  k.fav = { 713: '0325' }; is.equal(k.baski('713'), ''); await k.yenile(); is.equal(k.baski('713'), '713-2027'); is.equal(k.d.e['713-2027'].n, 'Miami Open'); is.equal(k.ayGun('713-2027'), '0316');
  const n = istek.filter(u => u.endsWith('20270325')).length; ilerle(8 * GUN); await k.yenile(); is.equal(istek.filter(u => u.endsWith('20270325')).length, n);
  k.d.e['713-2026'] = { n: 'M', bas: SIMDI - 300 * GUN, son: SIMDI - 290 * GUN }; is.equal(k.baski('713'), '713-2027'); k.d.e['713-2028'] = { n: 'M', bas: SIMDI + 400 * GUN, son: SIMDI + 410 * GUN }; is.equal(k.baski('713'), '713-2027'); ilerle(100 * GUN); is.equal(k.baski('713'), '713-2028');
});
test('sezonun kalanı: içinde bulunulan ay sorulmaz', async () => {
  const { k, istek } = kur(() => ({ events: [] })); is.equal(k.sezonVar(), false); await k.sezonIste(); is.equal(istek.length, 11); is.ok(istek[0].endsWith('dates=202702')); is.ok(istek[10].endsWith('dates=202712')); is.equal(k.sezonVar(), true); await k.sezonIste(); is.equal(istek.length, 11);
});
test('turnuva bilgisi: resmî takvimdeki sayılar, düzey yalnız 2027 ve sonrası', () => {
  const n = {}; for (const b of T.TB.values()) { n[b.d] = (n[b.d] || 0) + 1; is.ok(b.ad && b.s && b.u, b.ad); if (b.d !== '125') is.ok(b.z, b.ad); }
  is.deepEqual([n.GS, n.F, n['1000'], n['500'], n['250']], [4, 1, 10, 17, 22]); is.equal(new Set([...T.TB.values()].map(b => b.ad)).size, T.TB.size, 'aynı ad iki kez geçmez');
  is.deepEqual([T.bilgi('970-2027').duzey, T.bilgi('970-2027').u, T.bilgi('970-2026').duzey, T.bilgi('154-2026').duzey, T.bilgi('382-2027').duzey, T.bilgi('99999-2027')], ['WTA 500', 'Avustralya', '', 'Grand Slam', 'Sezon finali', null]);
  for (const s of T.SLAM) is.equal(T.bilgi(s.no).ad, s.ad);
});
test('fotoğraf kaynakları: her fotoğrafın çekeni ve lisansı yazılı, her kaydın dosyası var', () => {
  const fs = require('node:fs'), yol = require('node:path').join(__dirname, '../docs/'); globalThis.window = {}; require('../docs/tenis-foto.js'); const F = globalThis.window.TenisFoto; delete globalThis.window;
  is.deepEqual(fs.readdirSync(yol + 'foto').filter(x => !x.startsWith('.')).sort(), Object.keys(F).map(i => i + '.jpg').sort());
  for (const i in F) { is.ok(/^\d+$/.test(i)); is.equal(F[i].length, 5); is.equal(F[i][4], require('node:crypto').createHash('sha256').update(fs.readFileSync(yol + `foto/${i}.jpg`)).digest('hex').slice(0, 6), i + ': fotoğraf değişmiş, özeti yenile'); is.ok(F[i].every(x => typeof x === 'string' && x), i); is.ok(/^(CC |CC0|Kamu)/.test(F[i][2]), F[i][2]); }
});
test('tenis uyarısı: favori oyuncunun her maçı, favori turnuvada yalnız çeyrek final ve sonrası', () => {
  const m = (i, ek) => ({ i, e: '970-2027', t: SIMDI + 36e5 * +i, h: '1', a: '2', s: 'pre', r: '2', k: 'Court 7', ...ek }), z = (oyuncu, tur) => V.zilTemiz({ oyuncu, tur }), ft = e => e.startsWith('970-');
  const l = [m('1', { h: '5604' }), m('2'), m('3', { r: 'c' }), m('4', { r: 'f', b: 1 }), m('5', { r: 'y', a: '' }), m('6', { r: 'f', s: 'post' }), m('7', { r: 'f', e: '5-2027' }), m('8', { r: 'y', h: '5604' }), m('-1', { h: '5604' })];
  const d = { m: Object.fromEntries(l.map(x => [x.i, x])), p: { 1: { n: 'A' }, 2: { n: 'B' }, 5604: { n: 'Zeynep Sönmez' } }, e: { '970-2027': { n: 'Brisbane', y: 'Brisbane' } } }, u = (...x) => T.tenisUyari(d, z(...x), ['5604'], ft, SIMDI);
  is.deepEqual(u([], []), []); is.deepEqual(u([60], []).map(x => x.i), ['tn-1', 'tn-8']); is.deepEqual(u([], [30]).map(x => x.i), ['tn-3', 'tn-8']);
  const h = u([60, 0], [30]); is.deepEqual(h.map(x => [x.i, x.dk]), [['tn-1', [60, 0]], ['tn-3', [30]], ['tn-8', [60, 0]]]);
  is.equal(h[0].ad, '🎾 Zeynep Sönmez - B'); is.ok(/2\. tur, Court 7$/.test(h[0].not)); is.equal(h[0].yer, 'Brisbane'); is.equal(h[0].sure, 120);
});
