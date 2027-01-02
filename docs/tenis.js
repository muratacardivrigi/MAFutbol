// Kadın tenisi ekranları. app.js kurar ve ortak araçları (y) verir; her metin esc() ile yazılır.
window.TenisEkran = y => {
'use strict';
const { SLAM, slamBul, bilgi, TURLAR, turAd, TenisKaynak, tenisSure, tenisUyari } = window.TenisVeri, { sarkan } = window.Veri, { esc, g, key, S } = y;
const N = new TenisKaynak({ al: y.al, oku: () => y.oku('tenis.veri'), sakla: d => y.yaz('tenis.veri', d), degisti: () => { if (S().spor === 'tenis') y.bilgiGeldi(); y.uyariGeldi(); } });
let FAV = y.oku('tenis.oyuncular'); if (!Array.isArray(FAV) || !FAV.every(x => typeof x === 'string')) FAV = ['5604'];
// Favori turnuvalar numarayla durur, her yıl geçerlidir: { '970': '0105' }
const turTemiz = o => Object.fromEntries(Object.entries(o && typeof o === 'object' && !Array.isArray(o) ? o : {}).filter(([k, v]) => /^\d{1,6}$/.test(k) && /^(0[1-9]|1[0-2])([0-2]\d|3[01])$/.test(v)).slice(0, 60));
N.fav = turTemiz(y.oku('tenis.turnuvalar'));
const tno = id => String(id).split('-')[0], favTur = id => tno(id) in N.fav;
let SIRALI = null, siraKay = null;
const sira = () => { if (siraKay !== N.d.r) { siraKay = N.d.r; SIRALI = new Map(N.d.r.map(x => [x.i, x])); } return SIRALI; };
const bugun = () => key(new Date()), gunBas = k => new Date(k + 'T00:00').getTime();
const gunAy = t => g(t, { day: 'numeric', month: 'long' }), gunAd = t => g(t, { day: 'numeric', month: 'long', weekday: 'long', ...(new Date(t).getFullYear() !== new Date().getFullYear() ? { year: 'numeric' } : {}) });
// 3 - 10 Ocak ya da 31 Ocak - 6 Şubat
const aralik = e => { const a = new Date(e.bas), b = new Date(e.son - 864e5); return (a.getMonth() === b.getMonth() ? a.getDate() : gunAy(a)) + ' - ' + gunAy(b); };
const benim = m => FAV.includes(m.h) || FAV.includes(m.a);
const maclar = f => Object.values(N.d.m).filter(f).sort((a, b) => a.t - b.t || (a.i < b.i ? -1 : 1));
const bayrak = (u, c = '') => /^[a-z]{2,4}$/.test(u || '') ? `<img class="byr ${c}" alt="" src="https://a.espncdn.com/combiner/i?img=/i/teamlogos/countries/500/${u}.png&w=80&h=80">` : `<span class="byr ${c}"></span>`;
// Oyuncu fotoğrafı: kaynağınki, yoksa foto/ klasöründeki serbest lisanslı olan (tenis-foto.js), o da yoksa bayrak.
const TF = window.TenisFoto || {};
const foto = i => { const o = sira().get(i), u = (N.d.p[i] || {}).u, k = /^\d+$/.test(i) && (o && o.f ? `https://a.espncdn.com/combiner/i?img=/i/headshots/tennis/players/full/${i}.png&w=350&h=254` : TF[i] ? `foto/${i}.jpg?${TF[i][4]}` : ''); return k ? `<span class="fo"><img class="yuz" alt="" src="${k}">${bayrak(u)}</span>` : bayrak(u, 'buyuk'); };
const ad = i => i ? esc((N.d.p[i] || {}).n || '?') : 'Belli değil';
const etk = id => (bilgi(id) || N.d.e[id] || {}).ad || (N.d.e[id] || {}).n || 'Turnuva', yer = id => { const b = bilgi(id), e = N.d.e[id] || {}; return b ? `${b.s === b.u ? '' : b.s + ', '}${b.u}` : e.y || ''; }, sirasi = id => (bilgi(id) || {}).sira || 0;
const duzey = id => { const b = bilgi(id); return b && b.duzey ? `<em class="duz d${b.sira}">${b.duzey}</em>` : ''; };
const yilli = id => esc(etk(id)) + (slamBul(id) ? ' ' + id.split('-')[1] : '');
const ulke = i => (sira().get(i) || {}).ul || '';
const bekle = v => N.hata ? '<div class="bos">Tenis bilgisi alınamadı.<br>İnternet bağlantını kontrol et.<br><br><button class="cam" data-tyenile="1">Yeniden dene</button></div>' : `<div class="bos">${v || 'Yükleniyor…'}</div>`;
const alt = () => (N.hata && N.d.son ? `<div class="durum">Bağlantı yok ya da eksik. Son yenileme: ${g(N.d.son, { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}</div>` : N.d.son ? `<div class="durum">Son yenileme: ${g(N.d.son, { hour: '2-digit', minute: '2-digit' })} · Saatler Türkiye saati</div>` : '') + y.surum();

const zilli = m => { const z = y.zil(); return z && tenisSure(m, z, FAV, favTur).length > 0; };
function mac(m, yer) {
  const sat = (i, seri, k) => { const w = m.s === 'post' && m.w ? (m.w === k ? 'kaz' : 'yen') : ''; return `<button class="ts ${w}" ${i ? `data-oyuncu="${esc(i)}"` : 'disabled'}>${bayrak((N.d.p[i] || {}).u)}<span>${FAV.includes(i) ? '★ ' : ''}${ad(i)}${seri ? ` <em>${+seri}</em>` : ''}</span>${(m.st || []).map((s, j) => { const b = s[k - 1], r = s[2 - k], sur = m.s === 'in' && j === m.st.length - 1; return `<b class="${sur ? 'sur' : b > r ? 'al' : ''}">${+b}${s.length > 2 && b < r ? `<sup>${+s[2]}</sup>` : ''}</b>`; }).join('')}</button>`; };
  const d = m.s === 'in' ? (m.d === 'ara' ? 'Ara verildi' : `● Canlı${m.st && m.st.length ? `, ${m.st.length}. set` : ''}`) : m.s === 'ert' ? 'Ertelendi' : m.s === 'post' ? (m.d === 'ret' ? 'Çekilmeyle bitti' : m.d === 'wo' ? 'Hükmen bitti' : 'Bitti') : m.b ? 'Saati belli değil' : g(m.t, { hour: '2-digit', minute: '2-digit' });
  return `<div class="tm ${m.s === 'in' ? 'can' : ''}"><div class="tu"><b>${zilli(m) ? '🔔 ' : ''}${d}</b><span>${[yer ? etk(m.e) : '', turAd(m.r), m.k].filter(Boolean).map(esc).join(' · ')}</span></div>${sat(m.h, m.sh, 1)}${sat(m.a, m.sa, 2)}</div>`;
}
const gunlu = (l, yer) => { let q = '', h = ''; for (const m of l) { const k = key(new Date(m.t)); if (k !== q) { q = k; h += `<div class="tar">${gunAd(m.t)}</div>`; } h += mac(m, yer); } return h; };
// Rakipleri belli olmayan maçlar tek satırda toplanır.
const belli = l => l.filter(m => m.h || m.a), belirsiz = l => { const n = l.filter(m => !m.h && !m.a).length; return n ? `<div class="durum">${n} maçın oyuncuları henüz belli değil.</div>` : ''; };
const renk = id => slamBul(id) || { a: '#7c3aed', b: '#1e1b4b' };
const turKart = (id, l, ek) => { const r = renk(id); return `<div class="kart lig" style="--a:${r.a};--b:${r.b}"><button class="kb" data-tur="${esc(id)}">${favTur(id) ? '★' : '🎾'} ${esc(etk(id))}${duzey(id)}<span>${ek} ›</span></button>${l}</div>`; };

// Favori oyuncunun maçı hem Oyuncularım'da hem turnuvasında durur.
function kartlar(l) {
  const f = l.filter(benim); let h = '';
  if (f.length) h += `<div class="kart"><div class="kb"><div class="yildiz">★</div>Oyuncularım<span>${f.length} maç</span></div>${f.map(m => mac(m, 1)).join('')}</div>`;
  const e = [...new Set(l.map(m => m.e))].sort((a, b) => favTur(b) - favTur(a) || sirasi(b) - sirasi(a) || etk(a).localeCompare(etk(b), 'tr'));
  for (const id of e) { const x = l.filter(m => m.e === id), o = { in: 0, pre: 1, ert: 2, post: 3 }; h += turKart(id, belli(x).sort((a, b) => o[a.s] - o[b.s] || a.t - b.t).map(m => mac(m)).join('') + belirsiz(x), x.length + ' maç'); }
  return h;
}
function gunIci(k) {
  const l = maclar(m => key(new Date(m.t)) === k), gc = k === bugun() ? kartlar(maclar(m => sarkan(m, Date.now()))) : '', h = (gc ? '<div class="ara ilk">Dün gece başlayan maçlar</div>' + gc + (l.length ? '<div class="ara">Bugünün maçları</div>' : '') : '') + kartlar(l);
  if (gc && !l.length && N.gunVar(gunBas(k))) return h + '<div class="durum">Bugün başlayan maç yok.</div>';
  if (h) return h;
  if (!N.gunVar(gunBas(k))) return bekle('Maçlar yükleniyor…');
  return '<div class="bos">Bu gün maç yok.</div>' + (k >= bugun() ? siradaki(3) : '');
}
function siradaki(n) {
  const t = Date.now(), l = Object.entries(N.d.e).filter(([, e]) => e.bas > t).sort((a, b) => a[1].bas - b[1].bas).slice(0, n);
  return l.length ? '<div class="ara">Sıradaki turnuvalar</div>' + l.map(([id]) => satirTur(id)).join('') : '';
}
function satirTur(id) { const e = N.d.e[id] || {}, r = renk(id); return `<button class="lgk" data-tur="${esc(id)}" style="--a:${r.a};--b:${r.b}"><div><b>${favTur(id) ? '★ ' : ''}${yilli(id)}</b><small>${[e.bas ? `${aralik(e)}${e.son < Date.now() ? ' ' + new Date(e.son).getFullYear() : ''}` : '', yer(id)].filter(Boolean).map(esc).join(' · ')}</small></div>${duzey(id)}<i>›</i></button>`; }

const sampiyon = id => { const m = Object.values(N.d.m).find(x => x.e === id && x.r === 'f' && x.s === 'post' && x.w); return m ? (m.w === 1 ? m.h : m.a) : ''; };
// Grand Slam kartında en son oynanan ya da süren yıl açılır.
function slamYil(s) { const y = new Date().getFullYear(), e = N.d.e[s.no + '-' + y], bas = e && e.bas ? e.bas : new Date(y, +s.ref.slice(0, 2) - 1, +s.ref.slice(2) - 10).getTime(); return Date.now() >= bas ? y : y - 1; }
const oyKart = i => { const o = sira().get(i), n = maclar(m => (m.h === i || m.a === i) && (m.s === 'in' || m.s === 'pre'))[0], p = maclar(m => (m.h === i || m.a === i) && m.s === 'post').pop(), m = n || p, r = m && (m.h === i ? m.a : m.h);
  return `<button class="tkk oy" data-oyuncu="${esc(i)}">${foto(i)}<b>${ad(i)}</b><small>${o ? `Dünya ${o.s}. sırada<br>${y.bin(o.p)} puan` : 'İlk 150 dışında'}${m ? `<br>${n ? (n.s === 'in' ? 'Şu an oynuyor' : gunAy(m.t) + (m.b ? '' : ', ' + g(m.t, { hour: '2-digit', minute: '2-digit' }))) : (m.w === (m.h === i ? 1 : 2) ? 'Son maç: kazandı' : 'Son maç: kaybetti')}<br>${ad(r)}<br>${esc(etk(m.e))}` : ''}</small></button>`; };

const E = {
  tmac() {
    const k = S().tgun, bas = new Date(k + 'T12:00'), bu = k === bugun(), c = maclar(m => m.s === 'in' && (key(new Date(m.t)) === k || (bu && sarkan(m, Date.now())))).length, fv = new Set(maclar(benim).map(m => key(new Date(m.t))));
    let h = `<div class="ust"><h1>${bu ? 'Bugün' : gunAy(bas)}</h1><div class="sag">${c ? `<div class="cam canli">● ${c} canlı</div>` : ''}${bu ? '' : `<button class="cam" data-tngun="${bugun()}">Bugüne dön</button>`}${y.ayarDugme}</div></div><div class="gunler">`;
    for (let i = -10; i <= 14; i++) { const d = new Date(bas); d.setDate(d.getDate() + i); const q = key(d); h += `<button class="gun ${q === k ? 'sec' : ''} ${fv.has(q) ? 'var' : ''}" data-tngun="${q}"><small>${g(d, { weekday: 'short' })}</small><b>${d.getDate()}</b><small>${g(d, { month: 'short' })}</small><i></i></button>`; }
    return h + '</div>' + gunIci(k) + alt();
  },
  tturnuva() {
    const t = Date.now(), slam = SLAM.map(s => { const yil = slamYil(s), id = s.no + '-' + yil, e = N.d.e[id] || {}, w = sampiyon(id), son = N.d.e[s.no + '-' + (yil + 1)] || {};
      const a = w ? `${yil} şampiyonu: ${ad(w)}` : e.bas <= t && e.son > t ? 'Şu an oynanıyor' : `${yil} sonuçları`;
      return `<button class="lgk" data-tur="${id}" style="--a:${s.a};--b:${s.b}"><div><b>${favTur(id) ? '★ ' : ''}${esc(s.ad)}</b><small>${a}<br>${son.bas ? `Sıradaki: ${gunAy(son.bas)} ${new Date(son.bas).getFullYear()}` : esc(s.yer)}</small></div><i>›</i></button>`; }).join('');
    // Favori turnuva hem kendi bölümünde hem öbür listelerdeki yerinde durur.
    const fv = Object.keys(N.fav).map(n => N.baski(n)).filter(Boolean).sort((a, b) => ((N.d.e[a].son || t) < t) - ((N.d.e[b].son || t) < t) || (N.d.e[a].bas || 0) - (N.d.e[b].bas || 0)), sezon = S().sezon && N.sezonVar();
    const bu = Object.entries(N.d.e).filter(([i, e]) => !slamBul(i) && (e.bas ? e.bas <= t && e.son > t : maclar(m => m.e === i && Math.abs(m.t - t) < 3 * 864e5).length)), ge = Object.entries(N.d.e).filter(([i, e]) => e.bas > t && (sezon || e.bas < t + 45 * 864e5)).sort((a, b) => a[1].bas - b[1].bas);
    return `<div class="ust"><h1>Turnuvalar</h1>${y.ayarDugme}</div><div class="ara ilk">Grand Slam</div>${slam}${fv.length ? '<div class="ara">★ Favori turnuvalarım</div>' + fv.map(satirTur).join('') : ''}${bu.length ? '<div class="ara">Bu hafta</div>' + bu.map(([i]) => satirTur(i)).join('') : ''}${ge.length ? '<div class="ara">Sıradaki turnuvalar</div><div class="tar" style="margin:0 6px 9px">Önem sırası: Grand Slam, WTA 1000, 500, 250, 125</div>' + ge.map(([i]) => satirTur(i)).join('') : ''}${sezon ? '' : `<button class="kapat" data-tsezon="1" ${N.suren.has('sezon') ? 'disabled' : ''}>${N.suren.has('sezon') ? 'Yükleniyor…' : 'Bütün sezonu göster'}</button>`}${alt()}`;
  },
  tsira() {
    const n = S().tadet || 50, l = N.d.r.slice(0, n), ok = x => { const f = x.o ? x.o - x.s : 0; return f > 0 ? `<i class="yuk">▲${f}</i>` : f < 0 ? `<i class="dus">▼${-f}</i>` : '<i>–</i>'; };
    if (!l.length) return `<div class="ust"><h1>Sıralama</h1>${y.ayarDugme}</div>` + bekle();
    return `<div class="ust"><h1>Dünya Sıralaması</h1>${y.ayarDugme}</div><div class="kart lig" style="--a:#6d28d9;--b:#1e1b4b"><table class="tsr"><tr><th></th><th></th><th style="text-align:left">Oyuncu</th><th>Puan</th></tr>${l.map(x => `<tr data-oyuncu="${esc(x.i)}" class="${FAV.includes(x.i) ? 'ben' : ''}" style="--t:#0f766e"><td>${x.s}</td><td class="ok">${ok(x)}</td><td class="ad"><div>${bayrak(x.u)}<span>${FAV.includes(x.i) ? '★ ' : ''}${esc(x.n)}<small>${esc(x.ul)}</small></span></div></td><td>${y.bin(x.p)}</td></tr>`).join('')}</table></div>${n < 100 && N.d.r.length > n ? '<button class="kapat" data-tadet="100">100\'e kadar göster</button>' : ''}<div class="durum">Ok, geçen haftaya göre değişimi gösterir. Puanlar WTA sıralamasından.</div>${alt()}`;
  },
  toyuncu() { return `<div class="ust"><h1>Oyuncularım</h1>${y.ayarDugme}</div><div class="tkg">${FAV.map(oyKart).join('')}<button class="tkk ekle" data-git="tekle"><span>+</span><b>Oyuncu ekle</b></button></div>${alt()}`; },
  tekle() {
    const a = y.sade(y.arama()), l = N.d.r.filter(x => !a || y.sade(x.n + ' ' + x.ul).includes(a));
    return `<div class="ust">${y.geri()}<h1 class="kucuk">Favori oyuncular</h1></div><input class="ara2" id="ara" data-s="tekle" type="search" placeholder="Oyuncu ya da ülke ara" autocomplete="off" autocorrect="off" value="${esc(y.arama())}"><div id="liste">${l.length ? `<div class="kart"><div class="kb">Dünya sıralaması, ilk 150</div>${l.map(x => `<button class="sat ${FAV.includes(x.i) ? 'acik' : ''}" data-tfav="${esc(x.i)}">${bayrak(x.u)}<span>${esc(x.n)}<br><em>${x.s}. sıra · ${esc(x.ul)}</em></span><i>${FAV.includes(x.i) ? '★' : '+'}</i></button>`).join('')}</div>` : N.d.r.length ? '<div class="bos">Bu adla oyuncu bulunamadı.<br>Listede ilk 150 var.</div>' : bekle()}</div>`;
  },
  tfoto() {
    const l = Object.entries(TF).sort((a, b) => a[1][0].localeCompare(b[1][0], 'tr'));
    return `<div class="ust">${y.geri()}<h1 class="kucuk">Fotoğraf kaynakları</h1></div><div class="durum sol">Bu fotoğraflar Wikimedia Commons'tan alındı, yüz çevresinden kesilip küçültüldü. Her biri yanında yazan lisansla paylaşılabilir. Öbür oyuncu fotoğrafları ESPN'den gelir.</div>${l.map(([i, x]) => `<a class="sat" href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(x[3])}" target="_blank" rel="noopener noreferrer"><img class="yuz kck" alt="" loading="lazy" src="foto/${esc(i)}.jpg"><span>${esc(x[0])}<br><em>${esc(x[1])} · ${esc(x[2])}</em></span></a>`).join('')}`;
  },
  ttur() {
    const id = S().turK, s = slamBul(id), yil = +id.split('-')[1], e = N.d.e[id] || {}, t = Date.now(), l = maclar(m => m.e === id), w = sampiyon(id), tam = N.d.z['t.' + id];
    let h = `<div class="ust">${y.geri()}<button class="fav ${favTur(id) ? 'acik' : ''}" data-tturfav="${esc(id)}">${favTur(id) ? '★ Favorim' : '☆ Favori yap'}</button></div><div class="kb ligbas">🎾 ${esc(etk(id))}</div>`;
    const bi = bilgi(id), rs = !s && bi && bi.d !== 'F' && e.n && e.n !== bi.ad ? e.n : '';
    if (bi || e.y) h += `<div class="tbil">${duzey(id)}<span>${[yer(id), bi && bi.z].filter(Boolean).map(esc).join(' · ')}</span>${bi && bi.puan ? `<small>Şampiyonu ${y.bin(bi.puan)} puan alır${bi.puan === 125 ? '. Ana turun altındaki küçük turnuvalardan' : ''}.</small>` : bi && bi.d === 'F' ? '<small>Sezonun en iyi 8 oyuncusu oynar.</small>' : ''}${rs ? `<small>Resmî adı: ${esc(rs)}</small>` : ''}</div>`;
    if (s) { const by = slamYil(s); h += `<div class="cipler">${[by + 1, by, by - 1].map(q => `<button class="cip ${q === yil ? 'sec' : ''}" data-turyil="${s.no}-${q}">${q}</button>`).join('')}</div>`; }
    if (e.bas) h += `<div class="tar" style="margin:0 8px 12px">${aralik(e)} ${new Date(e.son).getFullYear()}</div>`;
    if (e.bas > t && !belli(l).length) return h + `<div class="bos">${gunAy(e.bas)} günü başlıyor.<br>Kura çekilince maçlar burada görünür.</div>` + alt();
    if (!tam && !belli(l).length) return h + bekle(); if (!belli(l).length) return h + '<div class="bos">Bu turnuvanın maç bilgisi yok.</div>' + alt();
    const var_ = TURLAR.filter(([k]) => belli(l).some(m => m.r === k)), ac = var_.find(([k]) => l.some(m => m.r === k && (m.s === 'in' || m.s === 'pre') && m.h && m.a)) || var_[0], b = S().tturB || (w && tam ? 'yol' : ac && ac[0]);
    if (w) h += `<div class="kahr tsamp" style="--h:${renk(id).a};--w:${renk(id).b}"><small>🏆 ${yil} şampiyonu</small><button data-oyuncu="${esc(w)}">${foto(w)}<b>${ad(w)}</b></button><small>${esc(ulke(w))}</small></div>`;
    h += `<div class="cipler turlar">${(w ? [['yol', 'Şampiyonun yolu']] : []).concat(var_).map(([k, a]) => `<button class="cip ${k === b ? 'sec' : ''}" data-tturb="${k}">${a}</button>`).join('')}</div>`;
    const x = b === 'yol' ? l.filter(m => m.r !== 'e' && (m.h === w || m.a === w)).reverse() : l.filter(m => m.r === b);
    return h + (gunlu(b === 'yol' ? x : belli(x)) || bekle()) + belirsiz(x) + (tam ? '' : '<div class="durum">Bütün maçlar yükleniyor…</div>') + alt();
  },
  toyun() {
    const i = S().oyunK, o = sira().get(i), l = maclar(m => m.h === i || m.a === i), ge = l.filter(m => m.s === 'in' || m.s === 'pre'), bit = l.filter(m => m.s === 'post').reverse(), fv = FAV.includes(i), eks = eksik();
    let h = `<div class="ust">${y.geri()}<button class="fav ${fv ? 'acik' : ''}" data-tfav="${esc(i)}">${fv ? '★ Oyuncum' : '☆ Favori yap'}</button></div><div class="kahr tsamp" style="--h:#7c3aed;--w:#0f766e">${foto(i)}<b>${ad(i)}</b><small>${[o && o.ul, o && o.y ? o.y + ' yaşında' : ''].filter(Boolean).map(esc).join(' · ')}</small>${o ? `<div class="say">${o.s}.</div><small>dünya sıralaması · ${y.bin(o.p)} puan</small>` : '<small>İlk 150 dışında</small>'}</div>`;
    if (ge.length) h += '<div class="ara">Sıradaki maçlar</div>' + gunlu(ge, 1);
    if (bit.length) h += '<div class="ara">Son maçlar</div>' + gunlu(bit.slice(0, 40), 1);
    if (!l.length) h += '<div class="bos">Bu oyuncunun yakın günlerde maçı yok.</div>';
    return h + (eks.length ? `<button class="kapat" data-tslam="1" ${slamYuk ? 'disabled' : ''}>${slamYuk ? 'Yükleniyor…' : 'Grand Slam maçlarını da getir'}</button><div class="durum">Bir kez indirilir, yaklaşık ${String((eks.length * .16).toFixed(1)).replace('.', ',')} MB.</div>` : '') + alt();
  }
};
// Oyuncu sayfası için: her Grand Slam'in son yılı.
const eksik = () => SLAM.map(s => s.no + '-' + slamYil(s)).filter(id => !N.d.z['t.' + id]);
let slamYuk = false;
async function slamlar() { if (slamYuk) return; slamYuk = true; y.ciz(); for (const id of eksik()) await N.turIste(id); slamYuk = false; y.ciz(); }
const favYaz = l => { FAV = l; y.yaz('tenis.oyuncular', FAV); };
const turYaz = o => { N.fav = turTemiz(o); y.yaz('tenis.turnuvalar', N.fav); };
function turFavDegis(id) { const n = tno(id), o = { ...N.fav }, s = slamBul(id); if (n in o) delete o[n]; else o[n] = s ? s.ref : N.ayGun(id); turYaz(o); y.ciz(); y.uyariGeldi(); }
function favDegis(i) { FAV = FAV.includes(i) ? FAV.filter(x => x !== i) : [...FAV, i]; y.yaz('tenis.oyuncular', FAV); y.ciz(); y.uyariGeldi(); }
// Açık sayfanın verisi. zorla: aşağı çekme.
async function yenile(zorla) { const s = S(), i = [N.yenile(zorla)]; if (s.sekme === 'tmac') i.push(N.gunIste(gunBas(s.tgun), zorla)); if (s.sekme === 'ttur') i.push(N.turIste(s.turK, zorla)); return (await Promise.all(i)).some(Boolean) ? 1 : 0; }
function tikla(d) {
  if (d.tngun) { y.guncelle({ tgun: d.tngun }, 1); N.gunIste(gunBas(d.tngun)); }
  else if (d.tur) { y.git({ sekme: 'ttur', turK: d.tur, tturB: undefined }); N.turIste(d.tur); }
  else if (d.turyil) { y.guncelle({ turK: d.turyil, tturB: undefined }, 1); N.turIste(d.turyil); }
  else if (d.tturb) y.guncelle({ tturB: d.tturb });
  else if (d.oyuncu) y.git({ sekme: 'toyun', oyunK: d.oyuncu });
  else if (d.tfav) favDegis(d.tfav);
  else if (d.tturfav) turFavDegis(d.tturfav);
  else if (d.tsezon) { y.guncelle({ sezon: 1 }); N.sezonIste(); y.ciz(); }
  else if (d.tadet) y.guncelle({ tadet: +d.tadet });
  else if (d.tslam) slamlar();
  else if (d.tyenile) yenile(1);
  else return false; return true;
}
const zemin = x => x.sekme === 'ttur' ? [renk(x.turK).a, renk(x.turK).b] : ['#6d28d9', '#0f766e'];
return { E, N, yenile, tikla, zemin, canli: () => N.canli(), fav: () => FAV, favYaz, tur: () => N.fav, turYaz, turAdlar: () => Object.keys(N.fav).map(n => slamBul(n) || bilgi(n + '-' + new Date().getFullYear()) || bilgi(n + '-' + (new Date().getFullYear() + 1)) || { ad: (N.d.e[N.baski(n)] || {}).n }).map(x => x.ad).filter(Boolean).join(', '),
  uyarilar: zil => tenisUyari(N.d, zil, FAV, favTur, Date.now()), bilinen: () => Object.keys(N.d.m).map(i => 'tn-' + i), suruyor: () => N.suren.has('yenile'), saglam: () => !N.hata && !!N.d.son, adlar: () => FAV.map(i => (N.d.p[i] || {}).n).filter(Boolean).join(', ') };
};
