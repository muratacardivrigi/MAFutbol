// Veri katmanı: ESPN açık ucu. Türkiye Kupası orada yok: yalnız Galatasaray ve
// Fenerbahçe için TheSportsDB'den. Ekran kodu burada YOK.
// Aynı dosya hem sayfada hem testlerde (node) çalışır.
(function (kok) {
'use strict';
// Bu sıra Ligler sayfasının sırasıdır; değiştirme.
const LIGLER = [
  { k: 'eng.1', ad: 'Premier League', kisa: 'Premier', a: '#7e22ce', b: '#2e1065', logo: 'leaguelogos/soccer/500-dark/23.png' },
  { k: 'uefa.champions', ad: 'Şampiyonlar Ligi', kisa: 'Şamp. Ligi', a: '#1d4ed8', b: '#0b1a4a', logo: 'leaguelogos/soccer/500-dark/2.png' },
  { k: 'esp.1', ad: 'La Liga', kisa: 'La Liga', a: '#ea580c', b: '#7f1d1d', logo: 'leaguelogos/soccer/500-dark/15.png' },
  { k: 'tur.1', ad: 'Türkiye Süper Ligi', kisa: 'Süper Lig', a: '#0e7490', b: '#0b2f4a', logo: 'leaguelogos/soccer/500-dark/18.png' }
];
const DK = { k: 'fifa.world', ad: 'Dünya Kupası 2026', kisa: 'Dünya Kup.', a: '#15803d', b: '#052e16', logo: 'leaguelogos/soccer/500-dark/4.png' };
// Ligler → + ile eklenebilenler: kullanıcının seçtiği üç lig ve UEFA turnuvaları (2026-12-30). Dünya Kupası ekli gelir.
// g: listedeki bölüm · y: ülke ya da açıklama (aramada da geçer) · aylar: tek seferlik turnuva · tsiz: puan tablosu yok.
const L5K = 'leaguelogos/soccer/500-dark/';
const KATALOG = [
  { k: 'ger.1', g: 'lig', y: 'Almanya', ad: 'Bundesliga', kisa: 'Bundesliga', a: '#b91c1c', b: '#450a0a', logo: L5K + '10.png' },
  { k: 'ita.1', g: 'lig', y: 'İtalya', ad: 'Serie A', kisa: 'Serie A', a: '#0369a1', b: '#082f49', logo: L5K + '12.png' },
  { k: 'fra.1', g: 'lig', y: 'Fransa', ad: 'Ligue 1', kisa: 'Ligue 1', a: '#1e3a8a', b: '#0b1220', logo: L5K + '9.png' },
  { k: 'uefa.europa', g: 'kupa', y: 'Avrupa kupası, UEFA', ad: 'Avrupa Ligi', kisa: 'Avrupa Ligi', a: '#ea580c', b: '#431407', logo: L5K + '2310.png' },
  { k: 'uefa.europa.conf', g: 'kupa', y: 'Avrupa kupası, UEFA', ad: 'Konferans Ligi', kisa: 'Konferans L.', a: '#15803d', b: '#052e16', logo: L5K + '20296.png' },
  { k: 'uefa.super_cup', g: 'kupa', y: 'Avrupa kupası, UEFA', ad: 'UEFA Süper Kupa', kisa: 'UEFA Süper K.', a: '#1d4ed8', b: '#0b1a4a', logo: L5K + '1272.png', tsiz: 1 },
  { ...DK, g: 'milli', y: 'Millî takımlar, FIFA', aylar: ['202606', '202607'] },
  { k: 'uefa.euro', g: 'milli', y: 'Avrupa Şampiyonası, millî takımlar', ad: 'EURO 2024', kisa: 'EURO 2024', a: '#1e40af', b: '#500724', logo: L5K + '74.png', aylar: ['202406', '202407'] },
  { k: 'uefa.euroq', g: 'milli', y: 'Avrupa Şampiyonası, millî takımlar', ad: 'EURO 2028 elemeleri', kisa: 'EURO elemesi', a: '#0369a1', b: '#1e1b4b', logo: L5K + '56.png', aylar: ['202703', '202706', '202709', '202710', '202711', '202803'] },
  { k: 'uefa.nations', g: 'milli', y: 'Millî takımlar, UEFA', ad: 'Uluslar Ligi', kisa: 'Uluslar Ligi', a: '#6d28d9', b: '#0f172a', logo: L5K + '2395.png' }
];
// Eklenen ligler LIGLER'in sonuna, eklenme sırasıyla girer (millî turnuvalar en sonda); ilk dördü yerinde kalır. Dizi yerinde değişir: her yer aynı listeyi görür.
const SABIT = LIGLER.length;
function ligSec(ek) {
  const l = [...new Set(Array.isArray(ek) ? ek : [])].map(k => KATALOG.find(x => x.k === k)).filter(Boolean);
  LIGLER.length = SABIT; LIGLER.push(...l.filter(x => x.g !== 'milli'), ...l.filter(x => x.g === 'milli')); return LIGLER.slice(SABIT).map(x => x.k);
}
const ligBul = k => LIGLER.find(x => x.k === k) || KATALOG.find(x => x.k === k) || null;
// Yalnız favori takım oynuyorsa gösterilen kupalar. Listede olmayan turnuva (hazırlık vb.) alınmaz.
const KUPA = {
  'eng.fa': 'FA Cup', 'eng.league_cup': 'Lig Kupası', 'eng.charity': 'Community Shield',
  'esp.copa_del_rey': 'Kral Kupası', 'esp.super_cup': 'İsp. Süper K.', 'tur.cup': 'Türkiye Kup.',
  'uefa.champions_qual': 'Ş. Ligi ön eleme', 'uefa.europa': 'Avrupa Ligi', 'uefa.europa_qual': 'Avrupa L. ön el.',
  'uefa.europa.conf': 'Konferans Ligi', 'uefa.europa.conf_qual': 'Konf. L. ön el.', 'uefa.super_cup': 'UEFA Süper K.',
  'fifa.cwc': 'Kulüpler DK', 'fifa.intercontinental_cup': 'Kıtalararası K.'
};
const MILLI = {
  'fifa.world': 'Dünya Kup.', 'fifa.worldq.uefa': 'DK elemesi', 'uefa.euro': 'Avrupa Şamp.', 'uefa.euroq': 'EURO elemesi',
  'uefa.nations': 'Uluslar Ligi', 'fifa.friendly': 'Hazırlık'
};
const TURKIYE = '465';
const ILK_FAVORI = ['432', '436', '359', '364', '360', '382', '363', '306', '83', '86', TURKIYE];

const AD = { '1895': 'Beşiktaş', '436': 'Fenerbahçe', '6870': 'Kasımpaşa', '7656': 'Rizespor', '996': 'Gençlerbirliği', '7914': 'Başakşehir',
  '789': 'Göztepe', '20729': 'Eyüpspor', '19267': 'Erzurumspor', '20070': 'Gaziantep FK', '360': 'Man. United', '382': 'Man. City',
  '384': 'Crystal Palace', '367': 'Tottenham', '393': 'N. Forest', '110': 'Inter', '132': 'Bayern Münih', '521': 'Slovan Bratislava',
  '306': 'Hull City', '887': 'AEK Atina', '160': 'PSG', '2980': 'Bodo/Glimt',
  '122': 'Köln', '104': 'Roma', '3236': 'Le Havre', '2290': 'Kızılyıldız', '433': 'Sparta Prag' };
const ULKE = { 'Slovakia': 'Slovakya', 'Azerbaijan': 'Azerbaycan', 'France': 'Fransa', 'Belgium': 'Belçika', 'Italy': 'İtalya',
  'Australia': 'Avustralya', 'United States': 'ABD', 'Romania': 'Romanya', 'Spain': 'İspanya', 'Georgia': 'Gürcistan', 'Bulgaria': 'Bulgaristan',
  'North Macedonia': 'K. Makedonya', 'Mexico': 'Meksika', 'Hungary': 'Macaristan', 'Montenegro': 'Karadağ', 'Wales': 'Galler', 'Germany': 'Almanya',
  'England': 'İngiltere', 'Scotland': 'İskoçya', 'Netherlands': 'Hollanda', 'Croatia': 'Hırvatistan', 'Switzerland': 'İsviçre', 'Austria': 'Avusturya',
  'Norway': 'Norveç', 'Sweden': 'İsveç', 'Czechia': 'Çekya', 'Brazil': 'Brezilya', 'Argentina': 'Arjantin', 'Portugal': 'Portekiz', 'Colombia': 'Kolombiya',
  'Ecuador': 'Ekvador', 'Morocco': 'Fas', 'Tunisia': 'Tunus', 'Algeria': 'Cezayir', 'Egypt': 'Mısır', 'South Africa': 'Güney Afrika', 'Ivory Coast': 'Fildişi Sahili',
  'Cape Verde': 'Yeşil Burun', 'Congo DR': 'Kongo DC', 'Ghana': 'Gana', 'Japan': 'Japonya', 'South Korea': 'Güney Kore', 'Saudi Arabia': 'Suudi Arabistan',
  'Iran': 'İran', 'Iraq': 'Irak', 'Jordan': 'Ürdün', 'Qatar': 'Katar', 'Uzbekistan': 'Özbekistan', 'New Zealand': 'Yeni Zelanda', 'Canada': 'Kanada',
  'Bosnia-Herzegovina': 'Bosna-Hersek', 'Bosnia and Herzegovina': 'Bosna-Hersek', 'Greece': 'Yunanistan', 'Poland': 'Polonya', 'Denmark': 'Danimarka', 'Finland': 'Finlandiya',
  'Republic of Ireland': 'İrlanda', 'Northern Ireland': 'K. İrlanda', 'Serbia': 'Sırbistan', 'Slovenia': 'Slovenya', 'Ukraine': 'Ukrayna', 'Albania': 'Arnavutluk',
  'Armenia': 'Ermenistan', 'Lithuania': 'Litvanya', 'Latvia': 'Letonya', 'Estonia': 'Estonya', 'Iceland': 'İzlanda', 'Cyprus': 'Güney Kıbrıs', 'Israel': 'İsrail', 'Curacao': 'Curaçao', 'Kosovo': 'Kosova', 'Faroe Islands': 'Faroe Adaları', 'Kazakhstan': 'Kazakistan', 'Luxembourg': 'Lüksemburg', 'Liechtenstein': 'Lihtenştayn', 'Gibraltar': 'Cebelitarık' };
const RENK = { '432': ['#a90432', '#f5a300'], '436': ['#12326e', '#e8c400'], '359': ['#db0007', '#7a0010'], '364': ['#c8102e', '#6d0818'], '360': ['#da020e', '#5c0a0a'],
  '382': ['#5fa8dc', '#1c3a63'], '363': ['#1546a8', '#0a1f52'], '306': ['#f28800', '#7a3d00'], '83': ['#8f1140', '#1b3f94'], '86': ['#c9a44a', '#3a3f8f'], '465': ['#e30a17', '#7f0610'],
  '1895': ['#3a3a3a', '#111111'], '997': ['#7a1433', '#2b8cc4'], '132335': ['#0b8a3c', '#b3131b'], '995': ['#0b8a3c', '#111111'], '6870': ['#12326e', '#64748b'], '7914': ['#ff6600', '#091453'],
  '7656': ['#0a7a4b', '#1546a8'], '789': ['#e0a800', '#c1121f'], '996': ['#b3131b', '#111111'], '7648': ['#17843b', '#0b3d1d'], '132334': ['#b3131b', '#111111'], '19267': ['#1f5fbf', '#0a2a5c'],
  '9078': ['#e07a00', '#0b8a3c'], '11429': ['#c1121f', '#5c0a10'], '20070': ['#a3131b', '#111111'], '20729': ['#6b21a8', '#d4a017'] };

// site.api.espn.com KULLANMA: Safari motoruna 403 veriyor (ölçüldü 2026-12-27); bu adres tarayıcılara açık.
const ESPN = 'https://site.web.api.espn.com/apis/site/v2/sports/soccer/';
const TABLO = 'https://site.web.api.espn.com/apis/v2/sports/soccer/';
const TSDB = 'https://www.thesportsdb.com/api/v1/json/123/';
// ESPN kimliği → TheSportsDB kimliği
const TR_KUPA = { '432': '133804', '436': '133807' };
const DK_AYLAR = ['202606', '202607'];
const DAK = 60e3, SAAT = 60 * DAK;

const iki = n => String(n).padStart(2, '0');
function sezonAylari(simdi) {
  const y = simdi.getMonth() >= 6 ? simdi.getFullYear() : simdi.getFullYear() - 1, r = [];
  for (let i = 0; i < 11; i++) { const a = 7 + i; r.push((y + Math.floor(a / 12)) + iki(a % 12 + 1)); }
  return r;
}
// Ligin sorulacak ayları. İlk dört lig ağustosta başlar; eklenenler temmuzdan sorulur.
function ligAylari(l, simdi) {
  if (l.aylar) return l.aylar; const sez = sezonAylari(simdi);
  return LIGLER.indexOf(l) < SABIT ? sez : [sez[0].slice(0, 4) + '07', ...sez];
}
// ESPN günleri ABD doğu saatine göre ayırır; Türkiye'de gece yarısını geçen maç bir önceki gündedir.
function espnGunu(t) {
  const p = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(t));
  return p.replace(/-/g, '');
}
// Dün başlayıp gece yarısını geçen maç "Bugün"de de görünür: sürerken canlı, bitince başlamasından 6 saat sonrasına kadar.
function sarkan(m, simdi) {
  const gece = new Date(simdi).setHours(0, 0, 0, 0), f = simdi - m.t; if (m.t >= gece || m.b) return false;
  return m.s === 'in' ? f < 12 * SAAT : m.s === 'pre' ? f < 4 * SAAT : m.s === 'post' && m.t >= gece - 3 * SAAT && f < 6 * SAAT;
}
const sade = s => String(s || '').toLocaleLowerCase('tr').replace(/ı/g, 'i').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');

// Güvenlik: arma yalnız bilinen iki resim adresinden gelebilir.
function armaYolu(u) {
  if (typeof u !== 'string') return '';
  if (u.startsWith('https://a.espncdn.com/i/')) return u.slice(24);
  if (u.startsWith('https://r2.thesportsdb.com/')) return u;
  return '';
}
// ESPN'in bazı renkleri çiğ (0000fa gibi): doygunluk ve parlaklık sınırlanır.
function yumusat(x) {
  let [r, g, b] = [0, 2, 4].map(i => parseInt(x.slice(i, i + 2), 16) / 255); const u = Math.max(r, g, b), a = Math.min(r, g, b), d = u - a; let l = (u + a) / 2, h = 0;
  let s = d ? d / (1 - Math.abs(2 * l - 1)) : 0; if (d) h = u === r ? ((g - b) / d + 6) % 6 : u === g ? (b - r) / d + 2 : (r - g) / d + 4;
  s = Math.min(s, 0.72); l = Math.min(Math.max(l, 0.24), 0.5);
  const f = n => { const k = (n + h * 2) % 12; return Math.round(255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0'); };
  return '#' + f(0) + f(8) + f(4);
}
const GRI = '#64748b';
function renkler(id, c, d) {
  if (RENK[id]) return RENK[id];
  const ok = x => /^[0-9a-f]{6}$/i.test(x || '') && !/^(ffffff|000000)$/i.test(x);
  const r = ok(c) ? yumusat(c) : ok(d) ? yumusat(d) : GRI;
  return [r, ok(d) ? yumusat(d) : r];
}
function takimCoz(t, milli) {
  const id = String(t.id), ham = t.displayName || t.name || '?', r = renkler(id, t.color, t.alternateColor);
  const belirsiz = /^TBD/.test(ham);
  const o = { n: belirsiz ? 'Belli değil' : AD[id] || (id === TURKIYE ? 'Türkiye' : ULKE[ham]) || t.shortDisplayName || ham, l: armaYolu(t.logo || (t.logos && t.logos[0] && t.logos[0].href)), r: r[0], r2: r[1] };
  if (milli) o.u = 1;
  return [id, o];
}
const skor = x => { const s = x && x.score; const n = Number(s && typeof s === 'object' ? s.value : s); return Number.isFinite(n) ? n : 0; };
const penalti = x => { const n = Number(x && x.shootoutScore); return Number.isFinite(n) ? n : null; };

// s: 'pre' başlamadı · 'in' oynanıyor · 'post' bitti · 'ert' ertelendi/iptal
function macCoz(e, lig, yaz) {
  const c = e.competitions && e.competitions[0]; if (!c || !c.competitors) return null;
  const ev = c.competitors.find(x => x.homeAway === 'home'), dep = c.competitors.find(x => x.homeAway === 'away');
  if (!ev || !dep || !ev.team || !dep.team) return null;
  const st = (e.status || c.status || {}).type || {}, milli = lig in MILLI;
  const [h, ht] = takimCoz(ev.team, milli), [a, at] = takimCoz(dep.team, milli);
  yaz(h, ht); yaz(a, at);
  let s = st.state === 'in' ? 'in' : st.state === 'post' ? 'post' : 'pre';
  if (/POSTPONED|CANCEL|ABANDON|SUSPEND/.test(st.name || '')) s = 'ert';
  const m = { i: String(e.id), l: lig, t: Date.parse(e.date), h, a, s };
  if ((c.timeValid !== undefined ? c.timeValid : e.timeValid) === false) m.b = 1; // saati belli değil
  if (s === 'in' || s === 'post') { m.x = skor(ev); m.y = skor(dep); }
  if (s === 'in') m.e = st.name === 'STATUS_HALFTIME' ? 'Devre arası' : ((e.status || c.status).displayClock || 'Canlı');
  if (s === 'post') { const p = penalti(ev), q = penalti(dep); if (p !== null && q !== null && (p || q)) m.p = p + '-' + q; else if (/AET|EXTRA/.test(st.name || '')) m.uz = 1; }
  if (c.venue && c.venue.fullName) m.st = c.venue.fullName;
  // Eleme turu: puan durumunu etkilemez.
  const asama = (e.season && e.season.slug) || '';
  if (/^uefa\.(champions|europa|europa\.conf)$/.test(lig) ? asama && asama !== 'league-phase' : /round-of|final|3rd-place|play-?offs?$|knockout/.test(asama)) m.el = 1;
  if (Array.isArray(c.details)) {
    m.g = c.details.filter(d => (d.scoringPlay || d.redCard) && !d.shootout).map(d => {
      const k = (d.athletesInvolved || [])[0] || {};
      return [(d.clock && d.clock.displayValue) || '', String(d.team && d.team.id) === h ? 0 : 1, k.displayName || '', d.redCard ? 'kk' : d.ownGoal ? 'ko' : d.penaltyKick ? 'pe' : ''];
    });
  }
  return m;
}
function tabloCoz(d, yaz, milli) {
  const g = (d.children || []).map(c => ({ ad: c.name, e: ((c.standings && c.standings.entries) || []) })).filter(x => x.e.length);
  return g.map(x => ({ ad: x.ad, r: x.e.map(e => {
    const v = {}; (e.stats || []).forEach(s => { v[s.name] = Number(s.value) || 0; });
    const [i, t] = takimCoz(e.team, milli); yaz(i, t);
    return { i, sira: v.rank || 0, o: v.gamesPlayed || 0, g: v.wins || 0, b: v.ties || 0, m: v.losses || 0, a: v.pointDifferential || 0, f: v.pointsFor || 0, p: v.points || 0, z: (e.note && e.note.description) || '' };
  }).sort((p, q) => p.sira - q.sira) }));
}
// Eşit puanda sıra. IKILI liglerinde takımlar birbirleriyle iki maçı da oynadıysa önce ikili averaj;
// oynamadılarsa ve öbür liglerde genel averaj, sonra atılan gol.
const IKILI = ['esp.1', 'tur.1', 'ita.1'];
function esitSirala(l, lig, oyn) {
  const id = new Set(l.map(e => e.i)), ara = oyn.filter(m => id.has(m.h) && id.has(m.a)), k = {};
  if (IKILI.includes(lig) && ara.length === l.length * (l.length - 1)) {
    for (const e of l) k[e.i] = [0, 0];
    for (const m of ara) { const f = m.x - m.y; k[m.h][0] += f > 0 ? 3 : f ? 0 : 1; k[m.a][0] += f < 0 ? 3 : f ? 0 : 1; k[m.h][1] += f; k[m.a][1] -= f; }
  }
  const v = e => k[e.i] || [0, 0];
  return [...l].sort((a, b) => v(b)[0] - v(a)[0] || v(b)[1] - v(a)[1] || b.a - a.a || (b.f || 0) - (a.f || 0) || a.sira - b.sira);
}
// Canlı puan durumu: ESPN tablosu oynanan maçı içermez, biteni de geç ekler. Tablodaki O, eldeki oynanan maç
// sayısından azsa eksik olan son maçlar eklenir; tablo maçı zaten saydıysa eklenmez. Gelen tablo değişmez.
// Satırda c: [attığı, yediği] (yalnız maçı şu an oynanıyorsa). Bölge (z) takıma değil sıraya aittir.
function canliTablo(gr, maclar, lig, simdi) {
  const oyn = maclar.filter(m => m.l === lig && !m.el && (m.s === 'in' || m.s === 'post')).sort((a, b) => (a.s === 'in') - (b.s === 'in') || a.t - b.t);
  return (gr || []).map(g => {
    const yeni = new Set();
    const r = g.r.map(e => {
      const l = oyn.filter(m => m.h === e.i || m.a === e.i), eksik = l.length - e.o, y = { ...e };
      const at = m => m.h === e.i ? [m.x, m.y] : [m.y, m.x], c = l.find(m => m.s === 'in'); if (c) y.c = at(c);
      for (const m of eksik > 0 ? l.slice(-eksik) : []) {
        if (m.s === 'post' && m.t < simdi - 24 * SAAT) continue;
        const [p, q] = at(m); yeni.add(e.i); y.o++; y.a += p - q; y.f = (y.f || 0) + p;
        if (p > q) { y.g++; y.p += 3; } else if (p === q) { y.b++; y.p++; } else y.m++;
      }
      return y;
    });
    if (!yeni.size) return { ad: g.ad, r };
    const puan = [...new Set(r.map(e => e.p))].sort((a, b) => b - a);
    // Eşit puanlı takımların hiçbiri değişmediyse ESPN'in sırası geçerlidir.
    const s = puan.flatMap(p => { const l = r.filter(e => e.p === p); return l.some(e => yeni.has(e.i)) ? esitSirala(l, lig, oyn) : l; });
    return { ad: g.ad, r: s.map((e, i) => ({ ...e, z: g.r[i].z })) };
  });
}
// bul(ad): rakip ESPN'de tanınan bir takımsa onun kimliği (iki kaynağın kimlikleri farklı, ada göre eşlenir).
function kupaCoz(x, bul, yaz) {
  if (!x || String(x.idLeague) !== '4960') return null;
  const taraf = (ad, id, arma) => {
    const v = Object.keys(TR_KUPA).find(k => TR_KUPA[k] === String(id)) || bul(ad); if (v) return v;
    const k = 'ts' + id; yaz(k, { n: ad || '?', l: armaYolu(arma), r: '#64748b', r2: '#334155' }); return k;
  };
  const t = Date.parse(x.dateEvent + 'T' + (x.strTime || '00:00:00') + 'Z'); if (!Number.isFinite(t)) return null;
  const d = String(x.strStatus || ''), var_ = x.intHomeScore !== null && x.intHomeScore !== undefined && x.intHomeScore !== '';
  const m = { i: 'ts' + x.idEvent, l: 'tur.cup', t, h: taraf(x.strHomeTeam, x.idHomeTeam, x.strHomeTeamBadge), a: taraf(x.strAwayTeam, x.idAwayTeam, x.strAwayTeamBadge), s: 'pre' };
  if (x.strPostponed === 'yes' || /^(PST|CANC|ABD)/i.test(d)) m.s = 'ert';
  else if (var_ && !/^NS|not started/i.test(d)) { m.s = /^(1H|2H|HT|ET|BT|P|LIVE)$/i.test(d) ? 'in' : 'post'; m.x = +x.intHomeScore || 0; m.y = +x.intAwayScore || 0; if (m.s === 'in') m.e = /^HT$/i.test(d) ? 'Devre arası' : ''; if (/^AET$/i.test(d)) m.uz = 1; }
  if (!x.strTime || x.strTime === '00:00:00') m.b = 1;
  if (x.strVenue) m.st = x.strVenue;
  if (m.s === 'post') m.g = [];   // bu kaynakta golcü bilgisi yok
  return m;
}

function bosDepo() { return { s: 1, m: {}, t: {}, p: {}, z: {} }; }

class Kaynak {
  // al(url) → JSON; sakla/oku → kalıcı kayıt; degisti() → ekrana haber
  constructor({ al, oku, sakla, degisti, simdi }) {
    this.al = al; this.sakla = sakla || (() => {}); this.degisti = degisti || (() => {}); this.simdi = simdi || (() => Date.now());
    let d = null; try { d = oku && oku(); } catch (_) {}
    this.d = d && d.s === 1 && d.m && d.t ? d : bosDepo();
    this.hata = 0; this.is = null; this.yuk = 0; this.say = { mac: 0, tablo: 0 };
  }
  yazTakim(id, t) { const e = this.d.t[id]; if (e && e.u && !t.u) t.u = 1; if (e && !t.l) t.l = e.l; if (e && e.r !== GRI && t.r === GRI) { t.r = e.r; t.r2 = e.r2; } this.d.t[id] = t; } // puan tablosunda renk yok: maçtan gelen korunur
  bul(ad) {
    const s = sade(ad); if (s.length < 4) return null;
    return (((this.d.p['tur.1'] || [])[0] || { r: [] }).r.map(x => x.i)).find(i => { const n = sade(this.d.t[i] && this.d.t[i].n); return n && (n === s || (Math.min(n.length, s.length) > 4 && (n.startsWith(s) || s.startsWith(n)))); }) || null;
  }
  async kupaAl(id) {
    for (const u of ['eventsnext.php?id=', 'eventslast.php?id=']) {
      const r = await this.al(TSDB + u + TR_KUPA[id]);
      for (const x of r.events || r.results || []) { const m = kupaCoz(x, a => this.bul(a), (i, t) => this.yazTakim(i, t)); if (m) this.koy(m); }
    }
    this.d.z['k.' + id] = this.simdi();
  }
  koy(m) { const e = this.d.m[m.i]; if (e) { if (!m.g && e.g) m.g = e.g; if (!m.st && e.st) m.st = e.st; if (e.f && !m.f) m.f = e.f; } this.d.m[m.i] = m; }

  async ayAl(lig, ay) {
    const d = await this.al(`${ESPN}${lig}/scoreboard?dates=${ay}&limit=300`), f = lig + '.' + ay, yeni = new Set();
    for (const e of d.events || []) { const m = macCoz(e, lig, (i, t) => this.yazTakim(i, t)); if (m) { m.f = f; this.koy(m); yeni.add(m.i); } }
    this.say.mac += yeni.size;
    // Boş yanıt arıza olabilir: eldeki maçlar ancak dolu yanıtta ayıklanır.
    if (yeni.size) for (const i in this.d.m) if (this.d.m[i].f === f && !yeni.has(i)) delete this.d.m[i];
    this.d.z[f] = this.simdi();
  }
  async tabloAl(lig) {
    const g = tabloCoz(await this.al(`${TABLO}${lig}/standings`), (i, t) => this.yazTakim(i, t), lig in MILLI);
    if (g.length) { this.d.p[lig] = g; this.say.tablo++; } this.d.z['p.' + lig] = this.simdi();
  }
  async takimAl(id) {
    const [g, s] = await Promise.all([this.al(`${ESPN}all/teams/${id}/schedule`), this.al(`${ESPN}all/teams/${id}/schedule?fixture=true`)]);
    const milli = !!(this.d.t[id] && this.d.t[id].u) || id === TURKIYE;
    for (const e of [...(g.events || []), ...(s.events || [])]) {
      const lig = e.league && e.league.slug; if (!lig || LIGLER.some(l => l.k === lig)) continue;
      if (!(milli ? lig in MILLI : lig in KUPA)) continue;
      const m = macCoz(e, lig, (i, t) => this.yazTakim(i, t)); if (m) this.koy(m);
    }
    this.d.z['t.' + id] = this.simdi();
  }
  // limit olmazsa yalnız ilk 100 maç gelir: yoğun günde alt ligler eksik kalır.
  async gunAl(gun) {
    const d = await this.al(`${ESPN}all/scoreboard?dates=${gun}&limit=500`); let bitti = false;
    for (const e of d.events || []) {
      const v = this.d.m[String(e.id)]; if (!v) continue;
      const m = macCoz(e, v.l, (i, t) => this.yazTakim(i, t)); if (!m) continue;
      if (v.s === 'in' && m.s === 'post') bitti = true; this.koy(m);
    }
    if (bitti) for (const l of LIGLER) delete this.d.z['p.' + l.k];
  }
  // Oynanan ya da başlama saati gelmiş maç var mı?
  canliMi() { const n = this.simdi(); return Object.values(this.d.m).some(m => !m.b && (m.s === 'in' || (m.s === 'pre' && m.t <= n + 2 * DAK && m.t > n - 4 * SAAT)) && m.l !== 'tur.cup'); }

  gerekenler(fav, zorla) {
    const n = this.simdi(), z = this.d.z, yas = k => n - (z[k] || 0), ay = espnGunu(n).slice(0, 6), r = [], gun = new Date(n), GUN = 24 * SAAT;
    const acik = {}; for (const m of Object.values(this.d.m)) if (m.f && m.s !== 'post' && m.t < n) acik[m.f] = 1;
    for (const l of LIGLER) {
      const aylar = ligAylari(l, gun), bitti = aylar[aylar.length - 1] < ay;   // geçmiş turnuva değişmez: seyrek sorulur
      if (!l.tsiz && yas('p.' + l.k) > (bitti ? 30 * GUN : zorla ? 0 : 10 * DAK)) r.push([1, () => this.tabloAl(l.k)]);
      [...aylar].sort((p, q) => Math.abs(p - ay) - Math.abs(q - ay)).forEach((a, j) => {
        const f = l.k + '.' + a, y = yas(f), simdiki = a === ay;
        const sure = bitti ? 30 * GUN : simdiki ? (zorla ? 0 : 10 * DAK) : a < ay && !acik[f] ? 7 * GUN : zorla ? SAAT : 12 * SAAT;
        if (!z[f] || y > sure) r.push([simdiki ? 0 : 2 + j, () => this.ayAl(l.k, a)]);
      });
    }
    for (const id of fav) if (!id.startsWith('ts') && yas('t.' + id) > (zorla ? 5 * DAK : 2 * SAAT)) r.push([3, () => this.takimAl(id)]);
    return r.sort((p, q) => p[0] - q[0]).map(x => x[1]);
  }
  // Kupa kaynağı yalnız sıradaki ve son maçı verir: açıldıkça birikir. Oynanan kupa maçı varken sık sorulur.
  // İkincil kaynaktır ve sık sorguda reddeder: ana veriden sonra, tek tek; hatası sayfayı "bağlantı yok" yapmaz.
  async kupalar(fav, zorla) {
    const n = this.simdi(), oyun = Object.values(this.d.m).some(m => m.l === 'tur.cup' && m.s !== 'post' && m.s !== 'ert' && m.t < n && m.t > n - 6 * SAAT);
    const l = fav.filter(i => TR_KUPA[i] && n - (this.d.z['k.' + i] || 0) > (oyun ? 4 * DAK : zorla ? 20 * DAK : 3 * SAAT));
    if (!l.length) return; await this.kos(l.map(i => () => this.kupaAl(i)), 1); this.kaydet(); this.degisti();
  }
  async kos(isler, ayni) {
    let hata = 0; const q = [...isler]; let son = Date.now();
    const isci = async () => { while (q.length) { const f = q.shift(); try { await f(); } catch (_) { hata++; } this.yuk = Math.max(0, this.yuk - 1); if (Date.now() - son > 350) { son = Date.now(); this.degisti(); } } };
    await Promise.all(Array.from({ length: ayni }, isci)); return hata;
  }
  yenile(fav, zorla) {
    if (this.is) { this.tekrar = [fav, zorla]; return this.is; }
    this.is = (async () => {
      const g = this.gerekenler(fav, zorla); this.yuk = g.length; if (g.length) this.degisti();
      let h = await this.kos(g, 6);
      if (Object.keys(this.d.m).length) try { await this.gunAl(espnGunu(this.simdi())); } catch (_) { h++; }
      this.hata = h; if (!h) this.d.son = this.simdi();
      this.kaydet(); this.yuk = 0; this.degisti();
      await this.kupalar(fav, zorla);
    })().finally(() => { this.is = null; const t = this.tekrar; this.tekrar = null; if (t) this.yenile(...t); });
    return this.is;
  }
  // Süren yenileme (ve ardına eklenen) bitene kadar bekler.
  async bitsin() { while (this.is) await this.is; }
  // Ayarlar → Güncelle: her şey yeniden istenir, alınamayan bir kez daha denenir. Eldeki maçlar silinmez; kaynak bozuksa eski bilgi durur.
  // Kupa kaynağı sık sorguda reddettiği için onun süresine dokunulmaz.
  async guncelle(fav) {
    await this.bitsin(); this.say = { mac: 0, tablo: 0 };
    for (const k in this.d.z) if (!/^(k\.|fifa\.world)/.test(k)) delete this.d.z[k];
    await this.yenile(fav, true); await this.bitsin(); if (this.hata) { await this.yenile(fav); await this.bitsin(); }
    return { ...this.say, hata: this.hata };
  }
  async canli() { if (this.is || !this.canliMi()) return false; try { await this.gunAl(espnGunu(this.simdi())); this.hata = 0; this.d.son = this.simdi(); } catch (_) { this.hata = 1; } this.kaydet(); this.degisti(); return true; }
  // Listeden çıkarılan lig: maçları ve tablosu silinir. Favorilerin kupa ve milli maçları takım ucundan yeniden gelsin diye onların damgası da silinir.
  ligSil(lig) {
    for (const i in this.d.m) if (this.d.m[i].l === lig) delete this.d.m[i];
    delete this.d.p[lig]; for (const k in this.d.z) if (k === 'p.' + lig || (k.startsWith(lig + '.') && /^\d{6}$/.test(k.slice(lig.length + 1))) || (k.startsWith('t.') && (lig in KUPA || lig in MILLI))) delete this.d.z[k];
    this.kaydet();
  }
  async dunyaKupasi() { const e = DK_AYLAR.filter(a => !this.d.z['fifa.world.' + a]); if (!e.length) return; this.hata = await this.kos(e.map(a => () => this.ayAl('fifa.world', a)), 2); this.kaydet(); this.degisti(); }
  // Eski sezonun maçları ve kullanılmayan kayıtlar birikmesin.
  kaydet() {
    const n = this.simdi(), a = sezonAylari(new Date(n))[0], bas = Date.UTC(+a.slice(0, 4), +a.slice(4) - 2, 1);
    const ilk = {}; for (const l of LIGLER) { const y = ligAylari(l, new Date(n))[0]; ilk[l.k] = Math.min(bas, Date.UTC(+y.slice(0, 4), +y.slice(4) - 1, 1) - 24 * SAAT); }
    for (const i in this.d.m) if (this.d.m[i].t < (ilk[this.d.m[i].l] ?? bas) && this.d.m[i].l !== 'fifa.world') delete this.d.m[i];
    this.sakla(this.d);
  }
}
// Takvim uyarıları (yalnız Mac'te seçilir). mac/takim/lig: kimlik → [kaç dakika önce, …]; maçta [] = bu maç için kapalı.
// fav / favlig: favori takımların / favori liglerin bütün maçları. gun: { s: saat, k: 'fav' | 'lig' (takımlar + favori ligler) | 'hepsi' } → her maç günü "Bugün …" özeti.
// oyuncu / tur: favori tenisçilerin bütün maçları / favori tenis turnuvalarında çeyrek final ve sonrası (listesi tenis-veri.js'te).
function zilTemiz(z) {
  const sure = x => [...new Set((Array.isArray(x) ? x : [x]).filter(n => Number.isInteger(n) && n >= 0 && n <= 10080))].sort((a, b) => b - a);
  const r = { mac: {}, takim: {}, lig: {}, fav: sure(z && z.fav), favlig: sure(z && z.favlig), oyuncu: sure(z && z.oyuncu), tur: sure(z && z.tur), gun: null }, g = z && z.gun;
  for (const t of ['mac', 'takim', 'lig']) for (const k in (z && z[t]) || {}) { const v = z[t][k], l = sure(v); if (l.length || (t === 'mac' && (v === -1 || (Array.isArray(v) && !v.length)))) r[t][k] = l; }
  if (g && Number.isInteger(g.s) && g.s >= 0 && g.s < 24) r.gun = { s: g.s, k: ['lig', 'hepsi'].includes(g.k) ? g.k : 'fav' };
  return r;
}
// Öncelik: maçın kendi seçimi, takımınki (iki takım da seçiliyse ikisi birden), favori takımlar, lig, favori ligler.
function uyariSure(m, zil, fav, favLig, kendi = true) {
  if (kendi && zil.mac[m.i]) return zil.mac[m.i];
  const t = [...(zil.takim[m.h] || []), ...(zil.takim[m.a] || [])];
  if (t.length) return [...new Set(t)].sort((a, b) => b - a);
  return zil.fav.length && (fav.has(m.h) || fav.has(m.a)) ? zil.fav : zil.lig[m.l] || (favLig.has(m.l) ? zil.favlig : []);
}
// Takvime yazılacaklar: başlamamış ve saati belli maçlar, sonra günlük özetler.
function uyariListesi(maclar, T, zil, fav, favLig, simdi) {
  const l = maclar.filter(m => m.s === 'pre' && !m.b && m.t > simdi && T[m.h] && T[m.a]).sort((a, b) => a.t - b.t || (a.i < b.i ? -1 : 1));
  const ad = m => T[m.h].n + ' - ' + T[m.a].n, r = [];
  for (const m of l) { const dk = uyariSure(m, zil, fav, favLig); if (dk.length) r.push({ i: m.i, t: m.t, dk, ad: ad(m), not: (LIGLER.find(x => x.k === m.l) || { ad: ligAdi(m.l) }).ad, yer: m.st || '', sure: 120 }); }
  if (zil.gun) {
    const gun = new Map(), saat = t => { const x = new Date(t); return iki(x.getHours()) + ':' + iki(x.getMinutes()); };
    for (const m of l) if (fav.has(m.h) || fav.has(m.a) || (zil.gun.k === 'lig' && favLig.has(m.l)) || (zil.gun.k === 'hepsi' && LIGLER.some(x => x.k === m.l))) { const x = new Date(m.t), k = new Date(x.getFullYear(), x.getMonth(), x.getDate(), zil.gun.s).getTime(); if (k > simdi) gun.set(k, [...(gun.get(k) || []), m]); }
    for (const [t, g] of gun) {
      const x = new Date(t), sat = m => saat(m.t) + ' ' + ad(m), one = [...g].sort((a, b) => (fav.has(b.h) || fav.has(b.a)) - (fav.has(a.h) || fav.has(a.a)) || a.t - b.t).slice(0, 3).sort((a, b) => a.t - b.t);
      r.push({ i: `gun-${x.getFullYear()}-${iki(x.getMonth() + 1)}-${iki(x.getDate())}`, t, dk: [0], ad: `Bugün ${g.length} maç: ` + one.map(sat).join(', ') + (g.length > 3 ? ` ve ${g.length - 3} maç daha` : ''), not: g.map(m => sat(m) + ' (' + ligAdi(m.l) + ')').join('\n'), yer: '', sure: 15 });
    }
  }
  return r;
}
// Favorileri cihazlar arasında panoyla taşımak için kısa metin.
const tercihYaz = (takim, lig, ek = [], oyuncu, tur) => `MASport favoriler: ${takim.join(',')} | ${lig.join(',')} | ${ek.join(',')}${oyuncu ? ' | ' + oyuncu.join(',') : ''}${oyuncu && tur ? ' | ' + Object.entries(tur).map(x => x.join('.')).join(',') : ''}`;
function tercihOku(y) {
  const m = /MA(?:Sport|Futbol) favoriler: ([0-9a-z,]*) \| ([a-z0-9._,]*)(?: \| ([a-z0-9._,]*)(?: \| ([0-9,]*)(?: \| ([0-9.,]*))?)?)?/.exec(String(y || '').slice(0, 5000)); if (!m) return null;
  const takim = [...new Set(m[1].split(',').filter(x => /^(ts)?\d{1,9}$/.test(x)))].slice(0, 100), ek = m[3] === undefined ? null : [...new Set(m[3].split(',').filter(k => KATALOG.some(l => l.k === k)))];
  const var_ = [...LIGLER.slice(0, SABIT).map(l => l.k), ...(ek || LIGLER.slice(SABIT).map(l => l.k))], lig = var_.filter(k => m[2].split(',').includes(k));
  const tur = m[5] === undefined ? undefined : Object.fromEntries(m[5].split(',').filter(x => /^\d{1,6}\.\d{4}$/.test(x)).slice(0, 60).map(x => x.split('.')));
  const oyuncu = m[4] === undefined ? undefined : [...new Set(m[4].split(',').filter(x => /^\d{1,9}$/.test(x)))].slice(0, 100);
  return takim.length || lig.length ? { takim, lig, ek, ...(oyuncu ? { oyuncu } : {}), ...(tur ? { tur } : {}) } : null;
}
const ligAdi = k => { const l = ligBul(k); return (l && l.kisa) || KUPA[k] || MILLI[k] || ''; };
kok.Veri = { ULKE, LIGLER, SABIT, KATALOG, ligSec, ligBul, ligAylari, DK, KUPA, MILLI, TURKIYE, ILK_FAVORI, Kaynak, macCoz, tabloCoz, canliTablo, esitSirala, zilTemiz, uyariSure, uyariListesi, tercihYaz, tercihOku, kupaCoz, sezonAylari, espnGunu, sarkan, sade, armaYolu, ligAdi };
if (typeof module !== 'undefined') module.exports = kok.Veri;
})(typeof window !== 'undefined' ? window : globalThis);
