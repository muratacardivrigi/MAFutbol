// Ekran kodu. Veri veri.js'ten gelir; buradaki her metin esc() ile yazılır.
(() => {
'use strict';
const { LIGLER, SABIT, KATALOG, ligSec, ligBul, MILLI, TURKIYE, ILK_FAVORI, Kaynak, sade, ligAdi, espnGunu, sarkan, canliTablo, zilTemiz, uyariSure, uyariListesi, tercihYaz, tercihOku } = window.Veri;
const $ = q => document.querySelector(q), esc = x => String(x ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
// Biçimleyici kurmak pahalıdır (sayfa başına 60 kez kurulunca kaydırma takılıyordu): her biçim bir kez kurulur.
const BICIM = new Map(), g = (d, o) => { const k = JSON.stringify(o); let f = BICIM.get(k); if (!f) BICIM.set(k, f = new Intl.DateTimeFormat('tr-TR', o)); return f.format(d); };
const key = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const oku = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (_) { return null; } };
const yaz = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} };
// Eklenen ligler; ilk kurulumda Dünya Kupası ekli gelir.
let EK = ligSec(oku('futbol.ekligler') || ['fifa.world']);
const al = async u => { const c = new AbortController(), z = setTimeout(() => c.abort(), 20000); try { const r = await fetch(u, { signal: c.signal, credentials: 'omit' }); if (!r.ok) throw new Error(r.status); return await r.json(); } finally { clearTimeout(z); } };

const K = new Kaynak({ al, oku: () => oku('futbol.veri'), sakla: d => yaz('futbol.veri', d), degisti: () => { bilgi.f = 1; bilgiGeldi(); } });
// Yeni gelen bilgi ekrana toplu işlenir; parmak kaydırırken ya da sayfa süzülürken bekletilir (yoksa kaydırma takılır).
const bilgi = { f: 0, c: 0, z: 0, tut: 0 };   // tut: son parmak hareketinin saati
function bilgiGeldi() { bilgi.c = 1; if (!bilgi.z) bilgi.z = setTimeout(bilgiIsle, 60); }
function bilgiIsle() { bilgi.z = 0; if (!bilgi.c) return; if (gecis || Date.now() - bilgi.tut < 2500) { bilgi.z = setTimeout(bilgiIsle, 200); return; } const f = bilgi.f; bilgi.c = bilgi.f = 0; if (f) hazirla(); ciz(); if (f) takvimeYaz(); }
let FAV = oku('futbol.takimlar'); if (!Array.isArray(FAV) || !FAV.every(x => typeof x === 'string')) FAV = [...ILK_FAVORI];
let B = new Set(FAV), T = K.d.t, M = [], GUN = {};
let FAVLIG = new Set((x => Array.isArray(x) ? x : [])(oku('futbol.ligler')).filter(k => LIGLER.some(l => l.k === k)));
const benim = m => B.has(m.h) || B.has(m.a);
const anaLig = l => LIGLER.some(x => x.k === l);
const bugun = () => key(new Date());
const ayBasi = d => new Date(d.getFullYear(), d.getMonth(), 1);
// spor: üstteki ⚽ / 🎾 düğmesi. Son seçilen spor açılışta gelir.
const ILK = () => ({ spor: 'futbol', sekme: 'mac', gun: bugun(), tgun: bugun(), ay: +ayBasi(new Date()), puan: 'eng.1' });
let s = { ...ILK(), ...(oku('mas.spor') === 'tenis' ? { spor: 'tenis', sekme: 'tmac' } : {}) };
let sonH = '', duzen = false, arama = '', acikMac = null, sonGun = bugun();

// Görünecek maçlar: ana ligler + yalnız favorilerin oynadığı kupa ve milli maçlar.
function hazirla() {
  T = K.d.t; M = Object.values(K.d.m).filter(m => T[m.h] && T[m.a] && (anaLig(m.l) || benim(m))).sort((a, b) => a.t - b.t || (a.i < b.i ? -1 : 1));
  GUN = {}; for (const m of M) (GUN[key(new Date(m.t))] ??= []).push(m);
}
function favDegis(i) { FAV = B.has(i) ? FAV.filter(x => x !== i) : [...FAV, i]; B = new Set(FAV); yaz('futbol.takimlar', FAV); hazirla(); ciz(); if (B.has(i)) K.yenile(FAV); else takvimeYaz(); }

// --- Takvim uyarıları: yalnız Mac uygulamasında (Takvim'e o yazar, iCloud öbür cihazlara taşır). Sayfada zil görünmez. ---
const TK = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.takvim;
let ZIL = zilTemiz(oku('futbol.zil')), acikZil = null, tkv = null, sonYazi = '';
const SURE = [[1440, '1 gün önce'], [120, '2 saat önce'], [60, '1 saat önce'], [30, '30 dakika önce'], [15, '15 dakika önce'], [0, 'Maç başlarken']];
const sureAd = n => (SURE.find(x => x[0] === n) || [0, n + ' dakika önce'])[1], sureler = l => l.length ? l.map(sureAd).join('<br>') : 'Uyarı yok';
const GUNK = { fav: 'Yalnız takımlarım', lig: 'Takımlarım ve favori liglerim', hepsi: 'Listemdeki bütün liglerin maçları' };
const GENEL = { fav: 1, favlig: 1, oyuncu: 1, tur: 1 }, tenisZil = () => ZIL.oyuncu.length + ZIL.tur.length > 0;   // GENEL: tek düğmeyle kurulan uyarılar
const zilAl = (t, k) => t in GENEL ? ZIL[t] : t === 'mac' ? (K.d.m[k] ? uyariSure(K.d.m[k], ZIL, B, FAVLIG) : []) : ZIL[t][k] || [];
const zilKisa = l => l.length > 1 ? l.length + ' uyarı' : l.length ? sureAd(l[0]) : 'Uyarı kur';
const zilli = m => TK && m.s === 'pre' && uyariSure(m, ZIL, B, FAVLIG).length > 0;
const zilDugme = (t, k) => TK ? `<button class="cam zil ${zilAl(t, k).length ? 'acik' : ''}" data-zil="${esc(t + ':' + k)}">🔔 ${zilKisa(zilAl(t, k))}</button>` : '';
// Pencerede seçilenler "Tamam" denene kadar yalnız acikZil içinde durur.
function zilAc(x) { const j = x.indexOf(':'), t = x.slice(0, j), k = x.slice(j + 1); acikZil = { t, k, ...(t === 'gun' ? { g: ZIL.gun && { ...ZIL.gun } } : { l: [...zilAl(t, k)] }) }; yaprak(); }
function zilSec(n) { const l = acikZil.l; acikZil.l = n < 0 ? [] : l.includes(n) ? l.filter(x => x !== n) : [...l, n].sort((a, b) => b - a); yaprak(); }
function gunSec(x) { const g = acikZil.g || { s: 10, k: 'fav' }; acikZil.g = x === 'yok' ? null : x in GUNK ? { ...g, k: x } : { ...g, s: +x }; yaprak(); }
function zilKaydet() {
  const { t, k, l, g } = acikZil, m = K.d.m[k];
  if (t === 'gun') ZIL.gun = g; else if (t in GENEL) ZIL[t] = l;
  else if (t === 'mac' ? m && l.join() === uyariSure(m, ZIL, B, FAVLIG, false).join() : !l.length) delete ZIL[t][k]; else ZIL[t][k] = l;
  for (const i in ZIL.mac) if (K.d.m[i] && K.d.m[i].s === 'post') delete ZIL.mac[i];
  yaz('futbol.zil', ZIL); acikZil = null; ciz(); takvimeYaz(); if (tenisZil()) TN.yenile();
}
// Tenis bilgisi parça parça gelir: takvim, gelenler durulunca bir kez yazılır.
let uyariZ = 0; function uyariGeldi() { if (!TK || !tenisZil()) return; clearTimeout(uyariZ); uyariZ = setTimeout(takvimeYaz, 1500); }
async function takvimeYaz() {
  const tn = tenisZil(); if (!TK || K.yuk || !K.d.son || (tn && TN.suruyor())) return;
  const dolu = !!(ZIL.gun || Object.keys(GENEL).some(x => ZIL[x].length) || [ZIL.mac, ZIL.takim, ZIL.lig].some(x => Object.keys(x).length)); if (!dolu && !oku('futbol.takvimVar')) return;
  // Bağlantı eksikse yalnız bilinen maçlar ve özetler kaldırılır: yüklenemeyen maçın uyarısı silinmesin.
  const tum = Object.values(K.d.m), l = [...uyariListesi(tum, T, ZIL, B, FAVLIG, Date.now()), ...(tn ? TN.uyarilar(ZIL) : [])], v = new Set(l.map(m => m.i));
  const y = { maclar: l, tam: !K.hata && (!tn || TN.saglam()), kaldir: [...tum.map(m => m.i), ...TN.bilinen(), ...tum.map(m => 'gun-' + key(new Date(m.t)))].filter(i => !v.has(i)) }, im = JSON.stringify([l, y.tam]); if (im === sonYazi) return;
  sonYazi = im; yaz('futbol.takvimVar', dolu);
  try { tkv = await TK.postMessage(y); } catch (_) { tkv = { hata: 'yazma' }; }
  if (tkv.hata) sonYazi = ''; else { tkv.o = l.filter(m => m.i.startsWith('gun-')).length; tkv.n = l.filter(m => m.i.startsWith('tn-')).length; tkv.m = l.length - tkv.o - tkv.n; yaz('futbol.takvimSon', Date.now()); } ciz();
}
function tkvYazi() {
  if (!tkv) return '';
  if (tkv.hata === 'izin') return 'Takvim izni yok. Sistem Ayarları → Gizlilik ve Güvenlik → Takvimler bölümünde MASport için Tam Erişim seç, sonra MASport\'u kapatıp aç.';
  if (tkv.hata) return 'Takvime yazılamadı. MASport\'u kapatıp yeniden aç.';
  return `Takvimde ${tkv.m} futbol maçı${tkv.n ? `, ${tkv.n} tenis maçı` : ''}${tkv.o ? ` ve ${tkv.o} günlük özet` : ''} var` + (tkv.icloud ? '. iPhone ve iPad\'ine iCloud ile gelir.' : ', ama iCloud takvimi bulunamadı: uyarılar yalnız bu Mac\'te gelir.') + ` Son denetim: ${g(oku('futbol.takvimSon') || Date.now(), { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}. Mac açıkken her gün 09:00, 15:00 ve 21:00\'de kendiliğinden denetlenir.`;
}

function ligEkCikar(k) {
  const var_ = EK.includes(k); EK = ligSec(var_ ? EK.filter(x => x !== k) : [...EK, k]); yaz('futbol.ekligler', EK);
  if (var_) { FAVLIG.delete(k); yaz('futbol.ligler', [...FAVLIG]); if (k in ZIL.lig) { delete ZIL.lig[k]; yaz('futbol.zil', ZIL); } if (s.puan === k) s.puan = LIGLER[0].k; K.ligSil(k); }
  hazirla(); ciz(); K.yenile(FAV); takvimeYaz();
}
// Favori ligler yalnız takvim uyarılarına yarar: iPhone/iPad'de gösterilmez. Oradan kopyalanan metinde boş gider, boş gelen seçim Mac'tekini silmez.
function favLigDegis(k) { if (!FAVLIG.delete(k)) FAVLIG.add(k); yaz('futbol.ligler', [...FAVLIG]); ciz(); takvimeYaz(); }

// Favorileri başka cihaza taşıma: bir cihazda Kopyala, öbüründe Yapıştır (sunucu yok).
let tasi = '';
async function favKopyala() {
  const y = tercihYaz(FAV, TK ? [...FAVLIG] : [], EK, TN.fav(), TN.tur()); let ok = false;
  try { await navigator.clipboard.writeText(y); ok = true; } catch (_) {
    const k = document.createElement('textarea'); k.value = y; document.body.append(k); k.select(); try { ok = document.execCommand('copy'); } catch (_) {} k.remove();
  }
  tasi = ok ? 'Kopyalandı. Şimdi öbür cihazda Ayarlar → Yapıştır düğmesine dokun.' : 'Kopyalanamadı.'; ciz();
}
function favAl(y) {
  const t = tercihOku(y);
  if (!t) tasi = 'Kopyalanmış favori bulunamadı. Önce öbür cihazda Kopyala düğmesine bas.';
  else { if (t.ek) { const eski = EK; EK = ligSec(t.ek); yaz('futbol.ekligler', EK); eski.filter(k => !EK.includes(k)).forEach(k => K.ligSil(k)); } FAV = t.takim; B = new Set(FAV); if (t.lig.length) { FAVLIG = new Set(t.lig); yaz('futbol.ligler', t.lig); } yaz('futbol.takimlar', FAV); if (t.oyuncu) TN.favYaz(t.oyuncu); if (t.tur) TN.turYaz(t.tur); if (t.tur || t.oyuncu) TN.yenile(); tasi = `Tamam: ${FAV.length} favori takım${t.oyuncu ? `, ${t.oyuncu.length} tenisçi` : ''}${t.tur ? `, ${Object.keys(t.tur).length} tenis turnuvası` : ''}${TK && t.lig.length ? `, ${t.lig.length} favori lig` : ''}${t.ek ? ' ve listendeki bütün ligler' : ''} alındı.`; hazirla(); K.yenile(FAV); takvimeYaz(); }
  ciz(); return !!t;
}
async function favYapistir() { let y; try { y = await navigator.clipboard.readText(); } catch (_) { tasi = 'Aşağıdaki kutuya yapıştır.'; return ciz(); } favAl(y); }

// Yeni sürüm: uygulamaya dönünce yayındaki app.js'in SURUM satırına bakılır; farklıysa sayfa kendini yeniler, kalınan yer korunur.
// Mac'te sayfa uygulamanın içindedir, orada sürümü kurulum yeniler.
const YERLI = location.protocol === 'mafutbol:'; let sonBakis = Date.now();
async function surumBak() {
  if (YERLI) return null; sonBakis = Date.now();
  try { const r = await fetch('app.js', { cache: 'no-store' }), v = r.ok && /^const SURUM = '([^']{1,40})';$/m.exec(await r.text()); return v && v[1] !== SURUM ? v[1] : null; } catch (_) { return null; }
}
// Yenilenen sayfa kalınan yerden açılsın diye: gnc 1 = Ayarlar'daki güncelleme sürsün, 2 = çekerek yenileme sürsün.
let gidiyor = false; const donYaz = x => { try { sessionStorage.setItem('futbol.don', JSON.stringify({ s, y: Math.max(0, scrollY), ...x })); } catch (_) {} };
function surumeGec(v, gnc) {
  const e = oku('futbol.denendi'); if (e && e.v === v && Date.now() - e.t < 10 * 60e3) return false;   // yenileme eskiyi getirdiyse döngüye girme
  yaz('futbol.denendi', { v, t: Date.now() }); donYaz({ gnc }); gidiyor = true;
  location.reload(); return true;
}
async function kendiniYenile() {
  if (YERLI || document.hidden || Date.now() - sonBakis < 60e3) return;
  const t = Date.now(), v = await surumBak(); if (v && Date.now() - t < 5000 && !document.hidden && !acikMac && !acikZil && !(s.sekme in ARAMALI) && !guncelleniyor) surumeGec(v);
}
// Ayarlar → Güncelle
let gnc = '', guncelleniyor = false; const ARAMALI = { ekle: 1, ligekle: 1, tekle: 1 };   // yazı yazılan sayfalar: kendiliğinden yenileme bekler
async function hepsiniGuncelle(surumTamam) {
  if (guncelleniyor) return; guncelleniyor = true; gnc = ''; ciz();
  const v = surumTamam ? null : await surumBak(); if (v && surumeGec(v, 1)) return;
  const r = await K.guncelle(FAV), th = s.spor === 'tenis' ? await TN.yenile(1) : 0; guncelleniyor = false;
  gnc = !r.mac && !r.tablo ? 'Maç bilgisi alınamadı. İnternetin çalışıyorsa maç kaynağı bozulmuş ya da değişmiş olabilir. Eldeki bilgiler duruyor. Bir saat sonra yeniden dene, düzelmezse Claude\'a “maç kaynağı bozuldu” yaz.'
    : r.hata || !r.mac || !r.tablo ? 'Bir kısmı alınamadı. Eldeki bilgiler duruyor, birazdan yeniden dene.'
    : `Tamam: ${r.mac} maç ve ${r.tablo} puan tablosu yenilendi.` + (v ? ' Uygulamanın yeni sürümü birkaç dakika sonra gelecek.' : '');
  if (s.spor === 'tenis') gnc += th ? ' Tenis bilgisi alınamadı.' : ' Tenis de yenilendi.';
  ciz(); takvimeYaz();
}
// Ekranı aşağı çekince yenileme. Safari sekmesinde hareketi Safari yapar (sayfayı yeniden yükler, kalınan yer pagehide ile korunur);
// ana ekrandan açılan uygulamada iOS bunu sunmaz, hareketi cekKur izler.
const cekK = document.createElement('div'); cekK.id = 'cek'; cekK.setAttribute('role', 'status'); document.body.append(cekK);
let cekiyor = false, cekZ = 0;
function cekGoster(y, oran, don) { clearTimeout(cekZ); cekK.innerHTML = `<i class="${don ? 'don' : ''}" style="transform:rotate(${Math.round(oran * 270)}deg)"></i>${esc(y)}`; cekK.style.opacity = Math.min(1, oran * 1.6); cekK.style.transform = `translate(-50%,${Math.round(Math.min(1, oran) * 60 - 60)}px)`; }
const cekGizle = () => { cekK.style.opacity = 0; cekK.style.transform = 'translate(-50%,-60px)'; };
async function cekGuncelle(surumTamam) {
  if (cekiyor || guncelleniyor) return cekiyor || cekGizle(); cekiyor = true; cekGoster('Güncelleniyor…', 1, 1);
  const uyu = n => new Promise(r => setTimeout(r, n, 'gec')), v = surumTamam ? null : await Promise.race([surumBak(), uyu(5000)]);
  if (v && v !== 'gec' && !acikMac && !acikZil && !(s.sekme in ARAMALI) && surumeGec(v, 2)) return;
  const tn = s.spor === 'tenis', r = await Promise.race([tn ? TN.yenile(1) : K.yenile(FAV, true).then(() => K.bitsin()), uyu(30e3)]), ht = tn ? r : K.hata; cekiyor = false;
  cekGoster(r === 'gec' ? 'Bağlantı yavaş, yenileme sürüyor' : ht ? 'Bağlantı yok ya da eksik' : 'Güncellendi ✓', 1); cekZ = setTimeout(cekGizle, r === 'gec' || ht ? 3000 : 1500);
}
function cekKur() {
  const ESIK = 95;
  document.addEventListener('touchstart', e => {
    if (cekiyor || guncelleniyor || e.touches.length !== 1 || scrollY > 0 || acikMac || acikZil) return;
    // Dinleyiciler dokunulan öğede: ekran o sırada yeniden çizilirse olaylar belgeye ulaşmaz.
    const h = e.target, x0 = e.touches[0].clientX, y0 = e.touches[0].clientY; let yon = 0, hazir = false;
    const bit = () => { h.removeEventListener('touchmove', oyna); h.removeEventListener('touchend', birak); h.removeEventListener('touchcancel', vazgec); };
    const vazgec = () => { bit(); if (!cekiyor) cekGizle(); }, birak = () => { bit(); if (hazir) cekGuncelle(); else if (!cekiyor) cekGizle(); };
    const oyna = o => {
      const p = o.touches[0], dy = p.clientY - y0, dx = Math.abs(p.clientX - x0);
      if (o.touches.length !== 1 || scrollY > 0) return vazgec();
      if (!yon) { if (Math.max(dx, Math.abs(dy)) < 10) return; if (dy < dx * 1.5) return vazgec(); yon = 1; }
      hazir = dy >= ESIK; cekGoster(hazir ? 'Bırak, güncellensin' : 'Güncellemek için çek', Math.max(0, Math.min(1, dy / ESIK)));
    };
    h.addEventListener('touchmove', oyna, { passive: true }); h.addEventListener('touchend', birak); h.addEventListener('touchcancel', vazgec);
  }, { passive: true });
}
// Mac'in günlük takvim denetimi buradan çağırır: maç saatleri yenilenir, takvim yeniden yazılır. İnternet yoksa birkaç kez denenir.
async function denetle() {
  await K.bitsin();
  for (let i = 0; i < 3; i++) { await Promise.all([K.yenile(FAV), tenisZil() && TN.yenile()]); await K.bitsin(); if (!K.hata && (!tenisZil() || TN.saglam())) break; await new Promise(r => setTimeout(r, 30e3)); }
  sonYazi = ''; await takvimeYaz(); return { hata: K.hata, takvim: tkv ? tkv.hata || 'tamam' : 'uyarı yok', mac: (tkv && tkv.m) || 0, tenis: (tkv && tkv.n) || 0, ozet: (tkv && tkv.o) || 0 };
}

const resim = (l, w) => l && l.startsWith('https://') ? l + '/small' : l ? 'https://a.espncdn.com/combiner/i?img=/i/' + encodeURI(l) + `&w=${w}&h=${w}` : '';
const logo = (x, w = 80, c = '') => `<img ${c ? `class="${c}"` : ''} alt="" src="${esc(resim(x.logo, w))}">`;
const img = (i, c = '') => T[i] && T[i].l ? `<img ${c ? `class="${c}"` : ''} alt="" decoding="sync" src="${esc(resim(T[i].l, 144))}">` : `<span ${c ? `class="${c}"` : ''}></span>`;
const arma = i => img(i, 'arma'), ad = i => esc(T[i] ? T[i].n : '?'), renk = i => T[i] ? T[i].r : '#64748b', renk2 = i => T[i] ? T[i].r2 : '#334155';
const saat = m => m.b ? '' : g(m.t, { hour: '2-digit', minute: '2-digit' });
const gunAd = t => g(t, { day: 'numeric', month: 'long', weekday: 'long', ...(Math.abs(t - Date.now()) > 330 * 864e5 ? { year: 'numeric' } : {}) });   // eski turnuvada yıl da yazılır
const durum = m => m.s === 'in' ? (m.e === 'Devre arası' ? m.e : 'Canlı ' + (m.e || '')) : m.s === 'ert' ? 'Ertelendi' : m.p ? `Pen. ${m.p}` : m.uz ? 'Uzatmada bitti' : 'Bitti';

function mac(m, lig) {
  const b = m.s === 'post', c = m.s === 'in', L = lig || zilli(m) ? `<small>${zilli(m) ? '🔔 ' : ''}${lig === 2 && benim(m) ? '★ ' : ''}${lig ? esc(ligAdi(m.l)) : ''}</small>` : '';
  const o = b || c ? `<div class="or ${c ? 'can' : 'bit'}"><b>${m.x} - ${m.y}</b><small>${esc(durum(m))}</small>${L}</div>`
    : `<div class="or">${m.s === 'ert' ? '<small>Ertelendi</small>' : m.b ? '<small>Saati belli değil</small>' : `<b>${saat(m)}</b>`}${L}</div>`;
  const p = m.p ? m.p.split('-').map(Number) : null, hy = b && (p ? p[0] < p[1] : m.x < m.y), ay = b && (p ? p[1] < p[0] : m.y < m.x);
  return `<button class="mac" data-mac="${esc(m.i)}" style="--h:${renk(m.h)};--w:${renk(m.a)}"><div class="tk ${hy ? 'yen' : ''}">${arma(m.h)}<span>${ad(m.h)}</span></div>${o}<div class="tk d ${ay ? 'yen' : ''}">${arma(m.a)}<span>${ad(m.a)}</span></div></button>`;
}
function gunlu(l, lig = 1) { let q = '', h = ''; for (const m of l) { const k = key(new Date(m.t)); if (k !== q) { q = k; h += `<div class="tar">${gunAd(m.t)}</div>`; } h += mac(m, lig); } return h; }
const bekle = () => K.yuk || !K.d.son ? (K.hata ? '<div class="bos">Maç bilgisi alınamadı.<br>İnternet bağlantını kontrol et.<br><br><button class="cam" data-yenile="1">Yeniden dene</button></div>' : '<div class="bos">Maçlar yükleniyor…</div>') : '';

// Favori takımın maçı hem Takımlarım'da hem liginin tablosunda durur: lig tablosu günün bütün maçlarını gösterir.
function kartlar(l) {
  const f = l.filter(benim); let h = '';
  if (f.length) h += `<div class="kart"><div class="kb"><div class="yildiz">★</div>Takımlarım<span>${f.length} maç</span></div>${f.map(m => mac(m, 1)).join('')}</div>`;
  for (const x of LIGLER) { const y = l.filter(m => m.l === x.k); if (y.length) h += `<div class="kart lig" style="--a:${x.a};--b:${x.b}"><button class="kb" ${x.tsiz ? 'data-lig' : 'data-tablo'}="${x.k}">${logo(x)}${esc(x.ad)}<span>${y.length} maç${x.tsiz ? '' : ' · Puan durumu'} ›</span></button>${y.map(m => mac(m)).join('')}</div>`; }
  return h;
}
const geceden = () => M.filter(m => sarkan(m, Date.now()));
function gunIci(k) {
  const l = GUN[k] || [], bu = k === bugun(), gc = bu ? kartlar(geceden()) : '', h = (gc ? '<div class="ara ilk">Dün gece başlayan maçlar</div>' + gc + (l.length ? '<div class="ara">Bugünün maçları</div>' : '') : '') + kartlar(l);
  if (gc && !l.length) return h + '<div class="durum">Bugün başlayan maç yok.</div>';
  if (h) return h;
  if (!M.length) return bekle();
  const n = M.find(m => key(new Date(m.t)) > k && benim(m));
  return '<div class="bos">Bu gün maç yok.</div>' + (n && !bu ? `<div class="ara">Takımlarının sıradaki maçı</div>${gunlu([n])}` : '');
}
const ayarDugme = '<button class="cam disli" data-git="ayar" aria-label="Ayarlar"><svg viewBox="0 0 24 24"><path d="M4 7h8M18 7h2M4 17h2M12 17h8"/><circle cx="15" cy="7" r="2.6"/><circle cx="9" cy="17" r="2.6"/></svg></button>';
const geri = () => '<button class="cam" data-geri="1">‹ Geri</button>';
const favDugme = i => i.startsWith('ts') ? '' : `<button class="fav ${B.has(i) ? 'acik' : ''}" data-fav="${esc(i)}">${B.has(i) ? '★ Takımım' : '☆ Ekle'}</button>`;
// Tablosu olmayan ya da henüz gelmeyen turnuvada takımlar maçlardan çıkarılır.
const adSira = l => [...new Set(l)].filter(i => T[i] && T[i].n !== 'Belli değil').sort((a, b) => T[a].n.localeCompare(T[b].n, 'tr'));
const macTakim = l => Object.values(K.d.m).filter(m => m.l === l).flatMap(m => [m.h, m.a]);
const takimlar = l => { const p = (K.d.p[l] || []).flatMap(x => x.r.map(e => e.i)); return adSira(p.length ? p : macTakim(l)); };
const milliTakim = () => adSira([...macTakim('fifa.world'), ...LIGLER.filter(l => l.k in MILLI).flatMap(l => takimlar(l.k))]);
const izgara = l => `<div class="tg">${l.map(i => `<button data-takim="${esc(i)}" style="--t:${renk(i)}">${B.has(i) ? '<em>★</em>' : ''}${arma(i)}${ad(i)}</button>`).join('')}</div>`;

const BOLGE = { 'Champions League': ['#3b82f6', 'Şampiyonlar Ligi'], 'Champions League qualifying': ['#93c5fd', 'Şampiyonlar Ligi elemesi'], 'Europa League': ['#f97316', 'Avrupa Ligi'], 'Europa League qualifying': ['#f97316', 'Avrupa Ligi elemesi'],
  'Conference League': ['#22c55e', 'Konferans Ligi'], 'Conference League qualifying': ['#22c55e', 'Konferans Ligi elemesi'], 'Relegated': ['#ef4444', 'Küme düşme'], 'Relegation': ['#ef4444', 'Küme düşme'], 'Relegation playoffs': ['#fb7185', 'Küme düşme eleme'],
  'Qualifies for round of 16': ['#3b82f6', 'Son 16'], 'Knockout phase playoffs - seeded': ['#22c55e', 'Eleme turu (seri başı)'], 'Knockout phase playoffs - unseeded': ['#a3e635', 'Eleme turu'], 'Eliminated': ['#ef4444', 'Elendi'],
  'Relegation playoff': ['#fb7185', 'Küme düşme eleme'],
  'Advance to Round of 32': ['#3b82f6', 'Son 32'], 'Best 8 advance': ['#a3e635', 'En iyi üçüncüler'], 'Four best 3rd placed nations qualify for round of 16': ['#a3e635', 'En iyi üçüncüler'] };

// Takvimin görünümü: gün (saat sırasıyla bütün maçlar), hafta (gün gün favoriler), ay. Son seçilen hatırlanır; üçü de s.gun çevresinde açılır.
const TGOR = { gun: 'Gün', hafta: 'Hafta', ay: 'Ay' }; let tgor = oku('futbol.takvimGor'); if (!(tgor in TGOR)) tgor = 'ay';
const ogle = k => new Date(k + 'T12:00'), kayGun = (k, n) => { const x = ogle(k); x.setDate(x.getDate() + n); return key(x); }, haftaBasi = k => kayGun(k, -((ogle(k).getDay() + 6) % 7));
const hucre = (k, max) => { const l = GUN[k] || [], t = [...new Set(l.flatMap(m => [m.h, m.a]).filter(x => B.has(x)))]; return `<button class="hc ${k === bugun() ? 'bugun' : ''} ${k === s.gun ? 'sec' : ''}" data-tgun="${k}">${ogle(k).getDate()}<div>${t.slice(0, max).map(x => img(x)).join('') || (l.length ? `<small>${l.length} maç</small>` : '')}</div></button>`; };
function takvimGor(x) {
  if (x === tgor) return; const a = new Date(s.ay), g = ogle(s.gun), ayni = a.getFullYear() === g.getFullYear() && a.getMonth() === g.getMonth(), b = new Date(), y = {};
  // Ayda başka bir aya gidildiyse gün ve hafta o aydan açılır.
  if (tgor === 'ay' && !ayni) y.gun = a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() ? bugun() : key(a); if (x === 'ay') y.ay = +ayBasi(g);
  tgor = x; yaz('futbol.takvimGor', x); guncelle(y, 1);
}
function takvimKay(n) { if (tgor === 'ay') { const a = new Date(s.ay); guncelle({ ay: +new Date(a.getFullYear(), a.getMonth() + n, 1) }); } else guncelle({ gun: kayGun(s.gun, tgor === 'hafta' ? 7 * n : n) }, 1); }
function takvimGunSec(k) { guncelle({ gun: k }); const e = tgor === 'hafta' && document.querySelector(`#m [data-gb="${k}"]`); if (e) e.scrollIntoView({ block: 'start', behavior: 'smooth' }); }
function haftaGunleri(bas) {
  return Array.from({ length: 7 }, (_, i) => kayGun(bas, i)).map(k => {
    const l = GUN[k] || [], f = l.filter(benim), ic = f.map(m => mac(m, 1)).join('') || (l.length ? '<div class="durum">Takımlarının maçı yok</div>' : '');
    return `<div class="kart hgun ${k === bugun() ? 'bugun' : ''}" data-gb="${k}"><button class="kb" data-gunac="${k}">${g(ogle(k), { weekday: 'long', day: 'numeric', month: 'long' })}<span>${l.length ? l.length + ' maç' : 'Maç yok'} ›</span></button>${ic}</div>`;
  }).join('');
}
function saatSaat(k) {
  const l = GUN[k] || [], gc = k === bugun() ? geceden() : []; let h = gc.length ? '<div class="ara ilk">Dün gece başlayan maçlar</div>' + gc.map(m => mac(m, 2)).join('') : '', q = '';
  for (const m of [...l.filter(m => !m.b), ...l.filter(m => m.b)]) { const t = m.b ? 'Saati belli değil' : saat(m); if (t !== q) { q = t; h += `<div class="saatb">${t}</div>`; } h += mac(m, 2); }
  return h || (M.length ? '<div class="bos">Bu gün maç yok.</div>' : bekle());
}

const E = {
  mac() {
    const bas = new Date(s.gun + 'T12:00'), bu = s.gun === bugun(), c = M.filter(m => m.s === 'in' && (key(new Date(m.t)) === s.gun || (bu && sarkan(m, Date.now())))).length;
    let h = `<div class="ust"><h1>${bu ? 'Bugün' : g(bas, { day: 'numeric', month: 'long' })}</h1><div class="sag">${c ? `<div class="cam canli">● ${c} canlı</div>` : ''}${bu ? '' : `<button class="cam" data-gun="${bugun()}">Bugüne dön</button>`}${ayarDugme}</div></div><div class="gunler">`;
    for (let i = -10; i <= 14; i++) { const d = new Date(bas); d.setDate(d.getDate() + i); const k = key(d); h += `<button class="gun ${k === s.gun ? 'sec' : ''} ${(GUN[k] || []).some(benim) ? 'var' : ''}" data-gun="${k}"><small>${g(d, { weekday: 'short' })}</small><b>${d.getDate()}</b><small>${g(d, { month: 'short' })}</small><i></i></button>`; }
    h += '</div>' + gunIci(s.gun);
    if (bu) { const y = M.filter(m => key(new Date(m.t)) > s.gun && m.s !== 'ert' && benim(m)).slice(0, 6); if (y.length) h += '<div class="ara">Yaklaşan maçlar</div>' + gunlu(y); }
    return h + altBilgi();
  },
  takvim() {
    const a = new Date(s.ay), bas = haftaBasi(s.gun), son = kayGun(bas, 6), bu = bugun(), x = ogle(bas), y = ogle(son);
    const uzak = s.gun !== bu || (tgor === 'ay' && +ayBasi(new Date()) !== s.ay), ad = tgor === 'ay' ? g(a, { month: 'long', year: 'numeric' }) : tgor === 'gun' ? g(ogle(s.gun), { day: 'numeric', month: 'long', weekday: 'long' }) : (x.getMonth() === y.getMonth() ? x.getDate() : g(x, { day: 'numeric', month: 'long' })) + ' - ' + g(y, { day: 'numeric', month: 'long' });
    const ust = `<div class="cipler">${Object.keys(TGOR).map(k => `<button class="cip ${k === tgor ? 'sec' : ''}" data-tgor="${k}">${TGOR[k]}</button>`).join('')}${uzak ? `<button class="cip sonda" data-tbugun="1">Bugün</button>` : ''}</div><div class="ust"><button class="cam" data-ay="-1" aria-label="Önceki">‹</button><h1 class="kucuk">${ad}</h1><button class="cam" data-ay="1" aria-label="Sonraki">›</button></div>`;
    if (tgor === 'gun') return ust + saatSaat(s.gun) + altBilgi();
    const n = new Date(a.getFullYear(), a.getMonth() + 1, 0).getDate(), b = (a.getDay() + 6) % 7, max = innerWidth >= 700 ? 6 : 4, gunler = ['Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct', 'Pz'].map(x => `<em>${x}</em>`).join('');
    if (tgor === 'hafta') return ust + `<div class="ay hafta">${gunler}${Array.from({ length: 7 }, (_, i) => hucre(kayGun(bas, i), max)).join('')}</div>` + (M.length ? haftaGunleri(bas) : bekle()) + altBilgi();
    let h = ust + `<div class="ay">` + gunler + '<div class="hc bosg"></div>'.repeat(b);
    for (let i = 1; i <= n; i++) h += hucre(key(new Date(a.getFullYear(), a.getMonth(), i)), max);
    return h + `</div><div class="ara">${gunAd(new Date(s.gun + 'T12:00'))}</div>` + gunIci(s.gun);
  },
  lig() {
    const kart = (x, alt, d) => `<button class="lgk" ${d} style="--a:${x.a};--b:${x.b}">${x.im ?? logo(x, 144, 'llogo')}<div><b>${TK && FAVLIG.has(x.k) ? '★ ' : ''}${esc(x.ad)}</b><small>${alt}</small></div><i>›</i></button>`;
    const alt = l => { const y = M.filter(m => m.l === l), c = y.filter(m => m.s === 'in').length, n = y.find(m => m.s === 'pre'); return c ? `Şu an ${c} maç oynanıyor` : n ? `Sıradaki maç: ${g(n.t, { day: 'numeric', month: 'long', weekday: 'short' })}` : y.length ? 'Tamamlandı' : K.yuk || !K.d.son ? 'Yükleniyor…' : 'Henüz maç yok'; };
    const lk = x => kart(x, alt(x.k), `data-lig="${x.k}"`), mi = x => x.k in MILLI;
    return `<div class="ust"><h1>Ligler</h1><div class="sag"><button class="cam arti" data-git="ligekle" aria-label="Lig ekle"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></button>${ayarDugme}</div></div>${LIGLER.filter(x => !mi(x)).map(lk).join('')}<div class="ara">Millî takımlar</div>` +
      kart({ ad: 'Türkiye', a: '#dc2626', b: '#7f1d1d', im: T[TURKIYE] ? img(TURKIYE, 'llogo') : '' }, 'Bütün maçlar', `data-takim="${TURKIYE}"`) + LIGLER.filter(mi).map(lk).join('') + altBilgi();
  },
  ligekle() {
    const a = sade(arama), uy = x => !a || sade(x.ad + ' ' + (x.y || '')).includes(a);
    const sat = (x, sb) => { const v = sb || EK.includes(x.k); return `<button class="sat ${v ? 'acik' : ''}" ${sb ? 'disabled' : `data-ligek="${x.k}"`}>${logo(x, 80, 'slogo')}<span>${esc(x.ad)}<br><em>${esc(sb ? 'Hep listede' : x.y)}</em></span><i>${v ? '✓' : '+'}</i></button>`; };
    const bol = (b, l) => l.length ? `<div class="kart"><div class="kb">${b}</div>${l.join('')}</div>` : '', grup = g => KATALOG.filter(x => x.g === g && uy(x)).map(x => sat(x));
    const h = bol('Avrupa ligleri', grup('lig')) + bol('UEFA kupaları', grup('kupa')) + bol('Millî takım turnuvaları', grup('milli')) + bol('Ana ligler', LIGLER.slice(0, SABIT).filter(uy).map(x => sat(x, 1)));
    return `<div class="ust">${geri()}<h1 class="kucuk">Lig ekle</h1></div><input class="ara2" id="ara" data-s="ligekle" type="search" placeholder="Lig, ülke ya da kupa ara" autocomplete="off" autocorrect="off" value="${esc(arama)}"><div id="liste">${h || '<div class="bos">Bu adla lig bulunamadı.<br>Listede Almanya, İtalya, Fransa ligleri ve UEFA kupaları var.</div>'}</div>`;
  },
  ligIci() {
    const x = ligBul(s.ligK) || LIGLER[0], t = takimlar(x.k);
    let h = `<div class="ust">${geri()}<div class="sag">${LIGLER.includes(x) ? zilDugme('lig', x.k) + (!TK ? '' : `<button class="fav ${FAVLIG.has(x.k) ? 'acik' : ''}" data-favlig="${x.k}">${FAVLIG.has(x.k) ? '★ Favorim' : '☆ Favori yap'}</button>`) : ''}</div></div><div class="kb ligbas">${logo(x, 144)}${esc(x.ad)}</div>`;
    const b = s.ligB === 'puan' && x.tsiz ? 'takim' : s.ligB || 'takim';
    h += `<div class="cipler">${[['takim', 'Takımlar'], ['fikstur', 'Fikstür'], ...(x.tsiz ? [] : [['puan', 'Puan durumu']])].map(y => `<button class="cip ${b === y[0] ? 'sec' : ''}" data-ligb="${y[0]}">${y[1]}</button>`).join('')}</div>`;
    if (b === 'fikstur') return h + fikstur(x.k);
    if (b === 'puan') return h + puanTablo(x, s.vurgu) + altBilgi();
    if (!t.length) return h + (bekle() || '<div class="bos">Takımlar henüz belli değil.</div>');
    return h + `<div class="tar" style="margin-bottom:10px">Maçlarını görmek için takıma dokun</div>` + izgara(t);
  },
  puan() {
    const pl = LIGLER.filter(l => !l.tsiz), x = pl.find(l => l.k === s.puan) || pl[0];
    return `<div class="ust"><h1>Puan Durumu</h1>${K.d.p[x.k] && M.some(m => m.l === x.k && m.s === 'in' && !m.el) ? '<div class="cam canli">● Canlı</div>' : ''}</div><div class="cipler">${pl.map(l => `<button class="cip ${l === x ? 'sec' : ''}" data-puan="${l.k}">${esc(l.ad)}</button>`).join('')}</div>` + puanTablo(x) + altBilgi();
  },
  takim() {
    const kart = i => {
      if (!T[i]) return duzen ? `<div class="tkk" style="--t:#334155;--t2:#1e293b"><b>Yükleniyor…</b><button class="cik" data-cikar="${esc(i)}" aria-label="Çıkar">−</button></div>` : '';
      const n = M.find(m => (m.h === i || m.a === i) && (m.s === 'in' || m.s === 'pre')), r = n && (n.h === i ? n.a : n.h);
      const ic = `${arma(i)}<b>${ad(i)}</b><small>${duzen ? '' : n ? `${n.s === 'in' ? 'Şu an oynuyor' : g(n.t, { day: 'numeric', month: 'long', weekday: 'short' }) + (n.b ? '' : ', ' + saat(n))}<br>${ad(r)} ${n.h === i ? '(iç saha)' : '(deplasman)'}` : 'Sıradaki maç belli değil'}</small>`;
      const st = `style="--t:${renk(i)};--t2:${renk2(i)}"`;
      return duzen ? `<div class="tkk" ${st}>${ic}<button class="cik" data-cikar="${esc(i)}" aria-label="${ad(i)} takımını çıkar">−</button></div>` : `<button class="tkk" data-takim="${esc(i)}" ${st}>${ic}</button>`;
    };
    return `<div class="ust"><h1>Takımlarım</h1><div class="sag"><button class="cam" data-duzen="1">${duzen ? 'Bitti' : 'Düzenle'}</button>${ayarDugme}</div></div>${!M.length && bekle() ? bekle() : `<div class="tkg">${FAV.map(kart).join('')}<button class="tkk ekle" data-git="ekle"><span>+</span><b>Takım ekle</b></button></div>`}`;
  },
  ekle() {
    const a = sade(arama), uy = i => !a || sade(T[i].n).includes(a), sat = i => `<button class="sat ${B.has(i) ? 'acik' : ''}" data-fav="${esc(i)}">${arma(i)}${ad(i)}<i>${B.has(i) ? '★' : '+'}</i></button>`;
    const gor = new Set(); let h = '';
    for (const x of [LIGLER[0], LIGLER[2], LIGLER[3], LIGLER[1], ...LIGLER.slice(SABIT).filter(l => !(l.k in MILLI))]) { const l = takimlar(x.k).filter(i => !gor.has(i) && uy(i)); l.forEach(i => gor.add(i)); if (l.length) h += `<div class="kart lig" style="--a:${x.a};--b:${x.b}"><div class="kb">${esc(x.ad)}</div>${l.map(sat).join('')}</div>`; }
    const u = [TURKIYE, ...milliTakim().filter(i => i !== TURKIYE)].filter(i => T[i] && uy(i)); if (u.length) h += `<div class="kart"><div class="kb">Millî takımlar</div>${u.map(sat).join('')}</div>`;
    return `<div class="ust">${geri()}<h1 class="kucuk">Favori takımlar</h1></div><input class="ara2" id="ara" data-s="ekle" type="search" placeholder="Takım ara" autocomplete="off" autocorrect="off" value="${esc(arama)}"><div id="liste">${h || bekle() || '<div class="bos">Bu adla takım bulunamadı.</div>'}</div>`;
  },
  ayar() {
    const sat = (t, k, ic) => `<button class="sat" data-zil="${esc(t + ':' + k)}">${ic}<small>${sureler(ZIL[t][k])}</small></button>`;
    const kart = (b, l) => l.length ? `<div class="kart"><div class="kb">${b}</div>${l.join('')}</div>` : '';
    const genel = (t, b, alt) => `<button class="sat" data-zil="${t}:"><span>${b}<br><em>${alt}</em></span><small>${sureler(ZIL[t])}</small></button>`;
    const ligler = LIGLER.filter(x => FAVLIG.has(x.k)).map(x => esc(x.kisa)).join(', '), f = FAV.filter(i => T[i]);
    let h = `<div class="ust">${geri()}<h1 class="kucuk">Ayarlar</h1></div>` + kart('★ Favori takımlar', [`<button class="sat" data-git="ekle"><span>${FAV.length} takım seçili<div class="logolar">${f.map(i => arma(i)).join('')}</div></span><small>Değiştir ›</small></button>`])
      + kart('🎾 Favori tenisçiler', [`<button class="sat" data-git="tekle"><span>${TN.fav().length} oyuncu seçili<br><em>${esc(TN.adlar())}</em></span><small>Değiştir ›</small></button>`, '<button class="sat" data-git="tfoto"><span>Fotoğraf kaynakları</span><small>›</small></button>'])
      + kart('★ Favori ligler', !TK ? [] : LIGLER.map(x => `<button class="sat ${FAVLIG.has(x.k) ? 'acik' : ''}" data-favlig="${x.k}">${logo(x, 80, 'slogo')}${esc(x.ad)}<i>${FAVLIG.has(x.k) ? '★' : '+'}</i></button>`));
    h += `<div class="kart"><div class="kb">Favorileri başka cihaza taşı</div><div class="durum sol">Favoriler her cihazda ayrı durur. Birinde Kopyala, öbüründe Yapıştır'a dokun: takımlar, tenisçiler, tenis turnuvaları${TK ? ', favori ligler' : ''} ve eklediğin ligler aynı olur.</div><div class="saatler"><button class="cip" data-tasi="kopyala">Kopyala</button><button class="cip" data-tasi="yapistir">Yapıştır</button></div>${tasi ? `<div class="durum">${esc(tasi)}</div>` : ''}${tasi.startsWith('Aşağıdaki') ? '<input class="ara2" id="yapis" type="text" placeholder="Buraya yapıştır" autocomplete="off">' : ''}</div>`;
    h += `<div class="kart"><div class="kb">Güncelle</div><div class="durum sol">Skorlar${YERLI ? '' : ' ve uygulama'} kendiliğinden yenilenir. Bir şey eksik ya da takılı görünürse buna dokun: ${YERLI ? '' : 'yeni sürüme bakılır, '}bütün maçlar ve puan tabloları baştan alınır.${YERLI ? '' : ' Yalnız skorları tazelemek için herhangi bir sayfanın en üstünde ekranı aşağı çek.'}</div><div class="saatler"><button class="cip" data-guncelle="1" ${guncelleniyor ? 'disabled' : ''}>${guncelleniyor ? 'Güncelleniyor…' : 'Şimdi güncelle'}</button></div>${gnc ? `<div class="durum">${esc(gnc)}</div>` : ''}</div>`;
    if (!TK) return h + kart('🔔 Uyarılar', ['<div class="durum">Uyarılar Mac\'teki MASport\'un Ayarlar sayfasında kurulur, bu cihaza Takvim uygulamasından gelir.</div>']) + altBilgi();
    h += kart('🔔 Genel uyarılar', [genel('fav', 'Favori takımlarımın bütün maçları', FAV.length + ' takım'), genel('favlig', 'Favori liglerimin bütün maçları', ligler || 'Önce yukarıdan favori lig seç'),
      genel('oyuncu', '🎾 Favori tenisçilerimin bütün maçları', esc(TN.adlar()) || 'Önce yukarıdan favori tenisçi seç'), genel('tur', '🎾 Favori turnuvalarımda çeyrek final ve sonrası', esc(TN.turAdlar()) || 'Önce Tenis → Turnuvalar\'dan bir turnuvayı favori yap'),
      `<button class="sat" data-zil="gun:"><span>Günün maçları<br><em>Maç olan günlerde “Bugün şu maçlar var”</em></span><small>${ZIL.gun ? 'Saat ' + String(ZIL.gun.s).padStart(2, '0') + ':00<br>' + GUNK[ZIL.gun.k] : 'Kapalı'}</small></button>`]);
    h += kart('🔔 Tek tek kurdukların', [...LIGLER.filter(x => x.k in ZIL.lig).map(x => sat('lig', x.k, esc(x.ad))), ...Object.keys(ZIL.takim).filter(i => T[i]).map(i => sat('takim', i, arma(i) + ad(i))),
      ...Object.keys(ZIL.mac).map(i => K.d.m[i]).filter(m => m && m.s !== 'post' && T[m.h] && T[m.a]).sort((a, b) => a.t - b.t).map(m => sat('mac', m.i, `<span>${ad(m.h)} - ${ad(m.a)}<br><em>${gunAd(m.t)}${m.b ? '' : ', ' + saat(m)}</em></span>`))]);
    return h + `<div class="durum">${esc(tkvYazi())}</div><div class="durum">Tek bir maç, takım ya da lig için: onu aç ve 🔔 düğmesine dokun.</div>` + altBilgi();
  },
  takimIci() {
    const i = s.takimK; if (!T[i]) return `<div class="ust">${geri()}</div>` + bekle();
    // Dünya Kupası sayfasından gelinen favori olmayan milli takımın maçları da görünsün.
    const l = (T[i].u ? Object.values(K.d.m).filter(m => T[m.h] && T[m.a]).sort((a, b) => a.t - b.t) : M).filter(m => m.h === i || m.a === i);
    const n = l.find(m => m.s === 'in') || l.find(m => m.s === 'pre' && m.t > Date.now() - 4 * 36e5), bit = l.filter(m => m.s === 'post'), kal = l.filter(m => m !== n && (m.s === 'pre' || (m.s === 'ert' && m.t > Date.now() - 3 * 864e5)));
    let h = `<div class="ust">${geri()}<div class="sag">${zilDugme('takim', i)}${favDugme(i)}</div></div><div class="kb" style="font-size:25px">${arma(i)}${ad(i)}</div>`;
    if (n) h += buyuk(n);
    h += ligYeri(i);
    if (!l.length) return h + (bekle() || '<div class="bos">Bu takımın listelenen maçı yok.</div>');
    if (bit.length) h += `<div class="ara">Son 5 maç</div><div class="form">${bit.slice(-5).map(m => { const e = m.h === i, a = e ? m.x : m.y, b = e ? m.y : m.x; return `<button data-mac="${esc(m.i)}" class="${a > b ? 'G' : a < b ? 'M' : 'B'}">${img(e ? m.a : m.h)}${a}-${b}</button>`; }).join('')}</div>`;
    const f = s.bolum === 'sonuc' || (!s.bolum && !kal.length) ? 'sonuc' : 'fikstur';
    h += `<div class="cipler" style="margin-top:20px;margin-bottom:0"><button class="cip ${f === 'fikstur' ? 'sec' : ''}" data-bolum="fikstur">Sıradaki maçlar (${kal.length})</button><button class="cip ${f === 'sonuc' ? 'sec' : ''}" data-bolum="sonuc">Sonuçlar (${bit.length})</button></div>`;
    return h + (gunlu(f === 'sonuc' ? [...bit].reverse() : kal) || '<div class="bos">Şimdilik maç yok.</div>');
  }
};
const grupAd = a => /^Group (\w+)$/.test(a) ? a.slice(6) + ' Grubu' : a;
const canliT = l => canliTablo(K.d.p[l], Object.values(K.d.m), l, Date.now());
const TBAS = '<tr><th></th><th style="text-align:left">Takım</th><th>O</th><th class="gizle">G</th><th class="gizle">B</th><th class="gizle">M</th><th>Av</th><th>P</th></tr>';
// hedef: satıra dokununca takım yerine o ligin tablosu açılsın (maç penceresindeki iki satır).
function puanSatir(e, i, hedef, vur) { const z = BOLGE[e.z]; return `<tr ${hedef ? `data-tablo="${esc(hedef)}"` : `data-takim="${esc(e.i)}"`} class="${B.has(e.i) ? 'ben' : ''} ${vur ? 'vur' : ''}" style="--z:${z ? z[0] : 'transparent'};--t:${renk(e.i)}"><td>${i + 1}</td><td class="ad"><div>${arma(e.i)}<span>${ad(e.i)}</span>${e.c ? `<em class="cs">${+e.c[0]}-${+e.c[1]}</em>` : ''}</div></td><td>${+e.o}</td><td class="gizle">${+e.g}</td><td class="gizle">${+e.b}</td><td class="gizle">${+e.m}</td><td>${e.a > 0 ? '+' : ''}${+e.a}</td><td>${+e.p}</td></tr>`; }
// Maç penceresinde iki takımın tablodaki yeri. Kupa, milli maç ve eleme turunda tablo yoktur.
function macPuan(m) {
  if (!anaLig(m.l) || m.el) return '';
  const r = canliT(m.l).flatMap(g => g.r.map((e, i) => [e, i])).filter(x => x[0].i === m.h || x[0].i === m.a), v = `${m.l}:${m.h},${m.a}`;
  return r.length ? `<table>${TBAS}${r.map(x => puanSatir(x[0], x[1], v)).join('')}</table><button class="kapat" data-tablo="${esc(v)}">${esc(ligAdi(m.l))} puan durumu ›</button>` : '';
}
// Takım sayfasında bulunduğu liglerdeki sırası.
const ligYeri = i => LIGLER.map(x => { if (!(K.d.p[x.k] || []).some(g => g.r.some(e => e.i === i))) return ''; for (const g of canliT(x.k)) { const n = g.r.findIndex(e => e.i === i); if (n >= 0) return `<button class="sat" data-tablo="${esc(x.k + ':' + i)}">${logo(x, 80, 'slogo')}${esc(x.ad)}<small>${g.ad && K.d.p[x.k].length > 1 ? esc(grupAd(g.ad)) + ', ' : ''}${n + 1}. sırada<br>${+g.r[n].p} puan ›</small></button>`; } return ''; }).join('');
function puanTablo(x, vur = []) {
  const gor = {}, gr = canliT(x.k); for (const e of gr.flatMap(g => g.r)) { const z = BOLGE[e.z]; if (z) gor[z[1]] = z[0]; }
  const h = gr.map(q => `${gr.length > 1 ? `<div class="grup">${esc(grupAd(q.ad))}</div>` : ''}<table>${TBAS}${q.r.map((e, i) => puanSatir(e, i, '', vur.includes(e.i))).join('')}</table>`).join('');
  return h ? `<div class="kart lig" style="--a:${x.a};--b:${x.b}">${h}<div class="lej">${Object.entries(gor).map(([a, b]) => `<span><i style="background:${b}"></i>${a}</span>`).join('')}</div></div>` : bekle();
}
// Fikstürde gün başlığının yanında ince renkli çizgi: renkler sırayla döner, art arda iki gün hiç aynı olmaz.
const GUNR = ['#2563eb', '#b45309', '#15803d', '#be185d', '#0e7490', '#b91c1c', '#6d28d9', '#4d7c0f'];
function gunKutulari(l) {
  const g = []; for (const m of l) { const k = key(new Date(m.t)); if (!g.length || g[g.length - 1].k !== k) g.push({ k, l: [] }); g[g.length - 1].l.push(m); }
  return g.map((x, i) => `<div class="gunk" style="--g:${GUNR[i % GUNR.length]}"><div class="gunb">${x.k === bugun() ? 'Bugün' : gunAd(x.l[0].t)}<span>${x.l.length} maç</span></div>${x.l.map(m => mac(m)).join('')}</div>`).join('');
}
// Ligin bütün maçları: önce sıradakiler (bugün bitenler de "Bugün" altında durur), öbür düğmede sonuçlar. Uzun liste parça parça açılır.
function fikstur(k) {
  const l = M.filter(m => m.l === k), bit = l.filter(m => m.s === 'post').reverse(), kal = l.filter(m => m.s === 'in' || m.s === 'pre' || (m.s === 'ert' && m.t > Date.now() - 3 * 864e5));
  if (!l.length) return bekle() || '<div class="bos">Fikstür alınamadı.</div>';
  const f = s.bolum || (kal.length ? 'fikstur' : 'sonuc'), y = f === 'sonuc' ? bit : l.filter(m => kal.includes(m) || (m.s === 'post' && key(new Date(m.t)) === bugun())); let n = Math.min(s.adet || 40, y.length);
  while (n < y.length && key(new Date(y[n].t)) === key(new Date(y[n - 1].t))) n++;   // gün ortadan bölünmesin
  return `<div class="cipler ince"><button class="cip ${f === 'fikstur' ? 'sec' : ''}" data-bolum="fikstur">Sıradaki maçlar (${kal.length})</button><button class="cip ${f === 'sonuc' ? 'sec' : ''}" data-bolum="sonuc">Sonuçlar (${bit.length})</button></div>`
    + (gunKutulari(y.slice(0, n)) || '<div class="bos">Şimdilik maç yok.</div>') + (n < y.length ? `<button class="kapat" data-adet="${n + 40}">Daha fazla göster (${y.length - n})</button>` : '') + altBilgi();
}
function kalan(m) { const f = m.t - Date.now(), gn = Math.round((new Date(m.t).setHours(0, 0, 0, 0) - new Date().setHours(0, 0, 0, 0)) / 864e5); if (gn > 0) return gn === 1 ? ['Yarın', ''] : [gn + ' gün', 'kaldı']; if (m.b) return ['Bugün', '']; if (f <= 0) return ['Başlıyor', '']; const st = Math.floor(f / 36e5); return st ? [st + ' saat', 'kaldı'] : [Math.max(1, Math.round(f / 6e4)) + ' dk', 'kaldı']; }
function buyuk(m, sayfa) {
  const sk = m.s === 'in' || m.s === 'post', o = sk ? [m.x + ' - ' + m.y, durum(m)] : m.s === 'ert' ? ['–', 'Ertelendi'] : kalan(m);
  const t = i => sayfa ? `<button data-takim="${esc(i)}">${arma(i)}${ad(i)}</button>` : `<div>${arma(i)}${ad(i)}</div>`;
  return `<div class="kahr" style="--h:${renk(m.h)};--w:${renk(m.a)}" ${sayfa ? '' : `data-mac="${esc(m.i)}"`}><small>${esc(ligAdi(m.l))}</small><div class="iki" style="margin-top:12px">${t(m.h)}<div><div class="say">${o[0]}</div><small>${esc(o[1])}</small></div>${t(m.a)}</div><div style="margin-top:14px"><small>${gunAd(m.t)}${m.b ? ', saati belli değil' : ', ' + saat(m)}</small></div></div>`;
}
// Bu satırı deploy.sh yazar; elle değiştirme.
const SURUM = '2 Ocak 09.12';
const altBilgi = () => yenileme() + `<div class="durum surum">Sürüm ${esc(SURUM)}</div>`;
function yenileme() {
  if (K.yuk) return `<div class="durum">Fikstür yenileniyor…</div>`;
  if (K.hata && K.d.son) return `<div class="durum">Bağlantı yok ya da eksik. Son yenileme: ${g(K.d.son, { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}</div>`;
  return K.d.son ? `<div class="durum">Son yenileme: ${g(K.d.son, { hour: '2-digit', minute: '2-digit' })}</div>` : '';
}
function zilYaprak() {
  const { t, k, l, g } = acikZil, m = t === 'mac' && K.d.m[k], sat = (v, a, sec, veri) => `<button class="sat ${sec ? 'acik' : ''}" data-${veri}="${v}">${a}<i>${sec ? '✓' : ''}</i></button>`;
  const son = '<button class="kapat tamam" data-zilkaydet="1">Tamam</button><button class="kapat" data-kapat="1">Vazgeç</button></div>';
  if (t === 'gun') return `<div class="yap"><div class="kb">🔔 Günün maçları</div>${sat('yok', 'Kapalı', !g, 'gunsec')}<div class="tar">Hangi maçlar?</div>${Object.keys(GUNK).map(x => sat(x, GUNK[x], g && g.k === x, 'gunsec')).join('')}<div class="tar">Saat kaçta?</div><div class="saatler">${[8, 9, 10, 12].map(x => `<button class="cip ${g && g.s === x ? 'sec' : ''}" data-gunsec="${x}">${String(x).padStart(2, '0')}:00</button>`).join('')}</div>${son}`;
  const b = m ? `${ad(m.h)} - ${ad(m.a)}` : t === 'fav' ? 'Favori takımlarımın bütün maçları' : t === 'favlig' ? 'Favori liglerimin bütün maçları' : t === 'oyuncu' ? 'Favori tenisçilerimin bütün maçları' : t === 'tur' ? 'Favori turnuvalarım: çeyrek, yarı final ve final' : t === 'takim' ? `${ad(k)}: bütün maçları` : `${esc((LIGLER.find(x => x.k === k) || {}).ad)}: bütün maçlar`;
  return `<div class="yap"><div class="kb">🔔 ${b}</div><div class="tar">Birden fazla seçebilirsin</div>${sat(-1, 'Uyarı yok', !l.length, 'sure')}${SURE.map(x => sat(x[0], x[1], l.includes(x[0]), 'sure')).join('')}${m && m.b ? '<div class="durum">Bu maçın saati henüz belli değil. Belli olunca takvime eklenir.</div>' : ''}${t === 'oyuncu' || t === 'tur' ? '<div class="durum">Tenis maçları genellikle bir iki gün önceden belli olur. Saat, önceki maçlar uzarsa kayabilir.</div>' : ''}${son}`;
}
function yaprak() {
  const o = $('#ortu'), m = acikMac && K.d.m[acikMac]; o.hidden = !m && !acikZil; if (acikZil) { o.innerHTML = zilYaprak(); return; } if (!m) return;
  const ol = (m.g || []).map(([dk, y, k, t]) => { const y1 = `${t === 'kk' ? '🟥' : '⚽'} ${esc(k)}${t === 'pe' ? ' (pen.)' : t === 'ko' ? ' (kendi kalesine)' : ''}`; return `<div class="ol"><div>${y ? '' : y1}</div><span>${esc(dk)}</span><div>${y ? y1 : ''}</div></div>`; }).join('');
  o.innerHTML = `<div class="yap">${buyuk(m, 1)}${ol || (m.s === 'post' && m.x + m.y > 0 && !m.g ? '<div class="durum">Gol bilgisi alınıyor…</div>' : '')}${macPuan(m)}${m.st ? `<div class="durum">${esc(m.st)}</div>` : ''}${TK && m.s === 'pre' ? `<button class="kapat" data-zil="mac:${esc(m.i)}">🔔 ${zilli(m) ? 'Uyarı: ' + zilAl('mac', m.i).map(sureAd).join(' + ') : 'Uyarı kur'}</button>` : ''}<button class="kapat" data-kapat="1">Kapat</button></div>`;
}
const I = {
  mac: ['Maçlar', '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M12 5v14M3 9.5h3v5H3M21 9.5h-3v5h3"/><circle cx="12" cy="12" r="2.4"/>'],
  takvim: ['Takvim', '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M8.5 3v4M15.5 3v4"/>'],
  lig: ['Ligler', '<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 5.5H4.5c0 3 1.3 4.5 3.700 4.700M16 5.5h3.5c0 3-1.3 4.5-3.700 4.700M12 13v4M8.5 20h7M10 17h4"/>'],
  puan: ['Puan', '<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4 6h.01M4 12h.01M4 18h.01" stroke-width="3"/>'],
  takim: ['Takımlarım', '<path d="M12 3.5l7.5 2.5v5.5c0 4.5-3.200 7.5-7.5 9-4.3-1.5-7.5-4.5-7.5-9V6z"/><path d="M12 8.3l1.200 2.5 2.700.3-2 1.800.6 2.700-2.5-1.400-2.5 1.400.6-2.700-2-1.800 2.700-.3z"/>']
};
// Tenisin menüleri; ekranları tenis.js'te.
const IT = {
  tmac: ['Maçlar', '<circle cx="12" cy="12" r="8.500"/><path d="M5.700 6.300c3.600 3.200 3.600 8.200 0 11.400M18.300 6.300c-3.600 3.200-3.600 8.200 0 11.400"/>'],
  tturnuva: ['Turnuvalar', I.lig[1]],
  tsira: ['Sıralama', I.puan[1]],
  toyuncu: ['Oyuncularım', '<circle cx="12" cy="8" r="3.800"/><path d="M4.500 20c.7-4.200 3.600-6.300 7.500-6.300s6.800 2.100 7.500 6.300"/>']
};
const MENU = () => s.spor === 'tenis' ? IT : I, sporu = k => k in IT ? 'tenis' : 'futbol';
const TN = window.TenisEkran({ al, oku, yaz, esc, g, key, sade, git, guncelle, geri, ayarDugme, ciz: () => ciz(), bilgiGeldi, uyariGeldi, zil: () => TK ? ZIL : null, S: () => s, arama: () => arama, bin: (f => n => f.format(n))(new Intl.NumberFormat('tr-TR')), surum: () => `<div class="durum surum">Sürüm ${esc(SURUM)}</div>` });
Object.assign(E, TN.E);
const sporDugme = () => `<div class="spor">${[['futbol', '⚽ Futbol'], ['tenis', '🎾 Tenis']].map(x => `<button class="${s.spor === x[0] ? 'sec' : ''}" data-spor="${x[0]}">${x[1]}</button>`).join('')}</div>`;
const sayfa = k => (k in I || k in IT ? sporDugme() : '') + E[k]();
// Açık sporun bilgisi yenilenir; Mac'te takvim uyarıları için futbol hep yenilenir.
function yenile(zorla) { if (s.spor !== 'tenis') { if (TK && tenisZil()) TN.yenile(); return K.yenile(FAV, zorla); } if (TK) K.yenile(FAV); return TN.yenile(zorla); }
function sporSec(x) { if (x === s.spor) return; sekme(x === 'tenis' ? 'tmac' : 'mac'); yenile(); }
const SEKME = { ligIci: 'lig', ligekle: 'lig', takimIci: null, ekle: null, ayar: null, ttur: 'tturnuva', toyun: null, tekle: null, tfoto: null };
// Zemin rengi sayfaya göre. Yeni renk eskisinin üstünde belirir: renk her karede yeniden boyanmasın, kaydırma takılmasın.
let zeminR = '';
function zemin(x) {
  let a = '#0f766e', b = '#1d4ed8';
  if (sporu(x.sekme) === 'tenis' || x.spor === 'tenis') { [a, b] = TN.zemin(x); }
  const L = x.sekme === 'puan' ? LIGLER.find(l => l.k === x.puan) : x.sekme === 'ligIci' ? ligBul(x.ligK) : null;
  if (L) { a = L.a; b = L.b; } if (x.sekme === 'takimIci') { a = renk(x.takimK); b = renk2(x.takimK); }
  if (zeminR === a + b) return; const ilk = !zeminR, e = document.createElement('i'), kap = $('#zemin'); zeminR = a + b; e.style.setProperty('--r1', a); e.style.setProperty('--r2', b); kap.append(e);
  while (kap.children.length > 3) kap.firstChild.remove();
  if (!ilk) e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 380, easing: 'ease-out' }).onfinish = () => { while (e.parentNode && kap.firstChild !== e) kap.firstChild.remove(); };
}
// Alt çubuk spor değişince kurulur; seçim balonu (--i) kayarak yer değiştirir.
function cubukSec(k, i) {
  const c = $('#alt'), L = MENU(); if (c.dataset.spor !== s.spor) c.innerHTML = Object.entries(L).map(([k, v]) => `<button data-sekme="${k}"><svg viewBox="0 0 24 24">${v[1]}</svg>${v[0]}</button>`).join('');
  c.dataset.spor = s.spor; c.style.setProperty('--n', Object.keys(L).length); const n = Object.keys(L).indexOf(k); c.classList.toggle('yok', n < 0); if (n >= 0) c.style.setProperty('--i', i ?? n);
  for (const b of c.children) b.classList.toggle('sec', b.dataset.sekme === k);
}
function gunOrtala(kap, y) { const q = kap.querySelector('.gun.sec'); if (q) { const p = q.parentNode; p.scrollLeft = y ?? q.offsetLeft - p.offsetLeft - p.clientWidth / 2 + q.clientWidth / 2; } const t = kap.querySelector('.turlar .sec'); if (t) t.parentNode.scrollLeft = t.offsetLeft - t.parentNode.offsetLeft - t.parentNode.clientWidth / 2 + t.clientWidth / 2; }
function ciz(yukari) {
  zemin(s);
  // Arama yazılırken veri gelirse yazı kutusu yeniden kurulmasın (klavye kapanır): yalnız liste tazelenir.
  const kutu = $('#ara'), y = $('#m .gunler') && !yukari ? $('#m .gunler').scrollLeft : null, h = sayfa(s.sekme);
  if (kutu && s.sekme in ARAMALI && kutu.dataset.s === s.sekme) { const d = document.createElement('div'); d.innerHTML = h; $('#liste').innerHTML = d.querySelector('#liste').innerHTML; }
  // Aynı içerik yeniden kurulmaz: 30 saniyelik yenilemede armalar titremesin.
  else if (h !== sonH || yukari) { if (yan && yan.h === h) $('#m').replaceChildren(...yan.ic.childNodes); else $('#m').innerHTML = h; sonH = h; }
  if (!$('#alt').classList.contains('surukle')) cubukSec(kok()); gunOrtala($('#m'), y);
  yaprak(); if (yukari) scrollTo(0, 0);
}
// Geri gitme tarayıcı geçmişiyle: iPhone'da kenardan kaydırma da çalışır.
const kok = () => s.sekme in SEKME ? SEKME[s.sekme] || s.kok : s.sekme;
function git(y) { tasi = gnc = ''; history.replaceState({ s, y: scrollY }, ''); s = { ...s, kok: kok(), bolum: undefined, adet: undefined, ligB: undefined, vurgu: undefined, ...y }; acikMac = null; duzen = false; arama = ''; history.pushState({ s, y: 0 }, ''); ciz(1); }
// Başka sayfadan lig tablosuna geçiş ('lig' ya da 'lig:takım,takım'): takımların satırı çerçeveli gelir ve ekranın ortasında durur.
function tabloyaGit(x) { const [l, t] = x.split(':'); git({ sekme: 'ligIci', ligK: l, ligB: 'puan', vurgu: t ? t.split(',') : undefined }); const v = document.querySelectorAll('tr.vur'); if (v.length) v[v.length - 1].scrollIntoView({ block: 'center' }); }
function guncelle(y, yukari) { s = { ...s, ...y }; history.replaceState({ s, y: scrollY }, ''); ciz(yukari); }
addEventListener('popstate', e => { acikMac = acikZil = null; if (e.state && e.state.s && E[e.state.s.sekme]) { s = { ...ILK(), ...e.state.s }; ciz(); scrollTo(0, e.state.y || 0); } });
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

const gunle = k => k === 'mac' ? { gun: bugun() } : k === 'tmac' ? { tgun: bugun() } : {};
function sekme(k) { if (s.sekme === k && (k === 'mac' || k === 'tmac')) return guncelle(gunle(k), 1); const sp = sporu(k); if (sp !== s.spor) yaz('mas.spor', sp); duzen = false; arama = ''; acikMac = null; guncelle({ spor: sp, sekme: k, kok: k, takimK: undefined, ligK: undefined, turK: undefined, oyunK: undefined, ...gunle(k) }, 1); }
// Parmakla sağa sola: ana sayfaların üzerinde komşu menü parmakla birlikte yandan gelir, bırakınca yerine süzülür.
// Alttaki çubukta parmağın altındaki menü seçilir; çubuğa dokununca sayfa yumuşakça belirir.
// Ekranın kenarı iOS'un geri hareketine, yana kayan şeritler (günler, lig düğmeleri) kendilerine bırakılır. İç sayfalarda yalnız çubuk çalışır.
// Cihazda "Hareketi Azalt" açık olsa da geçiş yumuşaktır: kullanıcı böyle istedi.
const YUMUSAK = 'cubic-bezier(.25,.6,.3,1)';
let yan = null, gecis = null;   // yan: gelen sayfanın katmanı · gecis: süren süzülme
function yanSil() { if (yan) yan.d.remove(); yan = null; }
function yanKur(k) {
  if (yan && yan.k === k) return; yanSil(); if (!k) return;
  const e = s; let h; try { s = { ...s, sekme: k, kok: k, takimK: undefined, ligK: undefined, ...gunle(k) }; h = sayfa(k); } finally { s = e; }
  const d = document.createElement('div'), ic = document.createElement('main'); d.id = 'yan'; d.setAttribute('aria-hidden', 'true'); ic.innerHTML = h; d.append(ic); $('#alt').before(d); yan = { k, h, d, ic }; gunOrtala(ic);
}
function gecisBitir() { if (!gecis) return; const g = gecis; gecis = null; clearTimeout(g.z); if (g.k) sekme(g.k); g.a.forEach(x => x.cancel()); $('#m').style.transform = ''; yanSil(); }
// k: yerine oturacak menü (boşsa eski sayfaya dönülür), yon: gelen sayfa sağdaysa 1, soldaysa -1
// Süre, süzülme parmağın hızıyla başlasın diye hesaplanır (eğrinin ilk eğimi 2,4).
function suzul(k, dx, yon, hiz) {
  const W = innerWidth, son = k ? -yon * W : 0, sure = Math.round(Math.max(k ? 300 : 220, Math.min(k ? 430 : 300, 2.4 * Math.abs(son - dx) / Math.max(hiz, .1)))), ayar = { duration: sure, easing: YUMUSAK, fill: 'forwards' };
  const a = [$('#m').animate([{ transform: $('#m').style.transform || 'none' }, { transform: `translate3d(${son}px,0,0)` }], ayar)];
  if (yan) a.push(yan.d.animate([{ transform: yan.d.style.transform }, { transform: `translate3d(${son + yon * W}px,0,0)` }], ayar));
  $('#alt').classList.remove('surukle'); cubukSec(k || s.sekme); if (k) zemin({ ...s, sekme: k });
  gecis = { k, a, z: setTimeout(gecisBitir, sure + 20) };
}
function belir(k) {
  const L = Object.keys(MENU()), n = L.indexOf(kok()), y = L.indexOf(k) - n; sekme(k);
  if (!YERLI && y) $('#m').animate([{ opacity: .1, transform: `translate3d(${y > 0 ? 26 : -26}px,0,0)` }, { opacity: 1, transform: 'none' }], { duration: 260, easing: YUMUSAK });
}
function kaydirKur() {
  const kutu = $('#m'), cubuk = $('#alt'), KENAR = 20;
  document.addEventListener('touchstart', gecisBitir, { passive: true, capture: true });
  document.addEventListener('touchstart', e => {
    if (e.touches.length !== 1 || acikMac || acikZil) return;
    const h = e.target, x0 = e.touches[0].clientX, y0 = e.touches[0].clientY, cb = cubuk.contains(h), SIRA = Object.keys(MENU()), n = SIRA.indexOf(s.sekme); let yon = 0, dx = 0, bas = 0, iz = [];
    if (!cb) { const k = h.closest && h.closest('.gunler,.cipler'); if (n < 0 || duzen || x0 < KENAR || x0 > innerWidth - KENAR || (k && k.scrollWidth > k.clientWidth + 1)) return; }
    const yer = () => { const r = cubuk.getBoundingClientRect(); return Math.max(0, Math.min(SIRA.length - 1, (x0 + dx - r.left) / r.width * SIRA.length - .5)); };
    const komsu = () => SIRA[n + (dx < 0 ? 1 : -1)];
    const bit = () => { bilgi.tut = 0; h.removeEventListener('touchmove', oyna); h.removeEventListener('touchend', birak); h.removeEventListener('touchcancel', vazgec); };
    const vazgec = () => { bit(); if (!yon) return; if (cb) { cubuk.classList.remove('surukle'); cubukSec(kok()); } else suzul(null, dx, dx < 0 ? 1 : -1, 1); };
    const birak = () => {
      if (!yon) return bit();
      if (cb) { bit(); const k = SIRA[Math.round(yer())]; cubuk.classList.remove('surukle'); if (k !== s.sekme) belir(k); else cubukSec(k); return; }
      const t = Date.now(), i = iz.find(x => t - x[0] < 90) || iz[iz.length - 1], v = (dx - i[1]) / Math.max(1, t - i[0]), ileri = v * dx > 0, m = Math.abs(dx);
      if (!komsu() || s.sekme !== SIRA[n] || !(ileri && Math.abs(v) > .15 ? m > 18 : m > 60 && Math.abs(v) < .3)) return vazgec();
      bit(); suzul(komsu(), dx, dx < 0 ? 1 : -1, Math.abs(v));
    };
    const oyna = o => {
      if (o.touches.length !== 1) return vazgec();
      const ham = o.touches[0].clientX - x0, dy = Math.abs(o.touches[0].clientY - y0);
      // Yön: yana belirginse kaydırma başlar, dikey belirginse bırakılır; ikisinin arasındaysa biraz daha beklenir.
      if (!yon) { const ax = Math.abs(ham), en = Math.max(ax, dy); if (en < 8) return; if (dy > ax * 1.6 || (en >= 24 && dy > ax * 1.1)) return bit(); if (ax < dy * 1.1 && en < 24) return; yon = 1; bas = ham; if (cb) cubuk.classList.add('surukle'); }
      bilgi.tut = Date.now();
      if (cb) { dx = ham; const y = yer(); return cubukSec(SIRA[Math.round(y)], y); }
      dx = ham - bas; iz.push([Date.now(), dx]); if (iz.length > 12) iz.shift();   // eşik kadar geriden başlar: ilk anda sıçramaz
      const k = dx ? komsu() : null; yanKur(k); const g = k ? dx : dx * .25;
      kutu.style.transform = `translate3d(${g}px,0,0)`;
      if (yan) { yan.d.style.transform = `translate3d(${dx + (dx < 0 ? innerWidth : -innerWidth)}px,0,0)`; cubuk.classList.add('surukle'); cubukSec(Math.abs(dx) > innerWidth / 2 ? k : s.sekme, n - dx / innerWidth); }
    };
    h.addEventListener('touchmove', oyna, { passive: true }); h.addEventListener('touchend', birak); h.addEventListener('touchcancel', vazgec);
  }, { passive: true });
}
async function macAc(i) {
  acikMac = i; yaprak(); const m = K.d.m[i];
  if (m && m.s === 'post' && !m.g) { try { await K.gunAl(espnGunu(m.t)); } catch (_) {} if (!K.d.m[i].g) K.d.m[i].g = []; K.kaydet(); if (acikMac === i) yaprak(); }
}
document.addEventListener('click', e => {
  const kapa = () => { if (acikZil) acikZil = null; else acikMac = null; yaprak(); };
  if (e.target.id === 'ortu') return kapa();
  const x = e.target.closest('button,[data-takim],[data-mac],[data-tablo],[data-oyuncu]'); if (!x) return; const d = x.dataset;
  if (d.kapat) kapa();
  else if (d.spor) sporSec(d.spor);
  else if (TN.tikla(d)) return;
  else if (d.tablo) tabloyaGit(d.tablo);
  else if (d.zil) zilAc(d.zil);
  else if (d.sure) zilSec(+d.sure);
  else if (d.gunsec) gunSec(d.gunsec);
  else if (d.zilkaydet) zilKaydet();
  else if (d.sekme) belir(d.sekme);
  else if (d.gun) guncelle({ gun: d.gun }, 1);
  else if (d.tgun) takvimGunSec(d.tgun);
  else if (d.ay) takvimKay(+d.ay);
  else if (d.tgor) takvimGor(d.tgor);
  else if (d.gunac) { guncelle({ gun: d.gunac }); takvimGor('gun'); }
  else if (d.tbugun) guncelle({ gun: bugun(), ay: +ayBasi(new Date()) }, 1);
  else if (d.lig) git({ sekme: 'ligIci', ligK: d.lig });
  else if (d.ligek) ligEkCikar(d.ligek);
  else if (d.puan) guncelle({ puan: d.puan }, 1);
  else if (d.ligb) guncelle({ ligB: d.ligb, bolum: undefined, adet: undefined }, 1);
  else if (d.adet) guncelle({ adet: +d.adet });
  else if (d.fav) favDegis(d.fav);
  else if (d.cikar) favDegis(d.cikar);
  else if (d.duzen) { duzen = !duzen; ciz(); }
  else if (d.git === 'ekle') { git({ sekme: 'ekle' }); K.dunyaKupasi(); }
  else if (d.git === 'ligekle') git({ sekme: 'ligekle' });
  else if (d.git === 'tekle') { git({ sekme: 'tekle' }); TN.yenile(); }
  else if (d.git === 'ayar') git({ sekme: 'ayar' });
  else if (d.git === 'tfoto') git({ sekme: 'tfoto' });
  else if (d.favlig) favLigDegis(d.favlig);
  else if (d.tasi) d.tasi === 'kopyala' ? favKopyala() : favYapistir();
  else if (d.guncelle) hepsiniGuncelle();
  else if (d.bolum) guncelle({ bolum: d.bolum, adet: undefined });
  else if (d.mac) macAc(d.mac);
  else if (d.takim) git({ sekme: 'takimIci', takimK: d.takim });
  else if (d.yenile) K.yenile(FAV, true);
  else if (d.geri) history.back();
});
document.addEventListener('input', e => { if (e.target.id === 'yapis') return void favAl(e.target.value); if (e.target.id === 'ara') { arama = e.target.value; ciz(); } });
addEventListener('keydown', e => { if (e.key === 'Escape' && (acikZil || acikMac)) { if (acikZil) acikZil = null; else acikMac = null; yaprak(); } });
addEventListener('resize', () => { if (s.sekme === 'takvim') ciz(); });

function uyan() {
  if (document.hidden) return;
  // Uygulama gece açık kaldıysa "Bugün" yeni güne geçsin.
  if (bugun() !== sonGun) { const eski = sonGun; sonGun = bugun(); if (s.gun === eski) s.gun = sonGun; if (s.tgun === eski) s.tgun = sonGun; }
  hazirla(); ciz(); yenile();
}
document.addEventListener('visibilitychange', () => { uyan(); kendiniYenile(); }); addEventListener('online', uyan);
setInterval(() => { if (!document.hidden) { if (s.spor === 'tenis') TN.canli(); if (s.spor !== 'tenis' || TK) K.canli(); } }, 30e3);
setInterval(() => { if (!document.hidden) uyan(); }, 5 * 60e3);
window.Futbol = { sekme, ayarlar: () => { if (s.sekme !== 'ayar') git({ sekme: 'ayar' }); }, yenile: () => yenile(true), denetle };   // Mac menüsü buradan çağırır
if (location.protocol === 'mafutbol:') document.body.classList.add('masaustu');
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
let don = null; try { don = JSON.parse(sessionStorage.getItem('futbol.don')); sessionStorage.removeItem('futbol.don'); } catch (_) {}
// t: sayfayı Safari yeniledi. Yalnız az önceki yenilemede kalınan yere dönülür.
if (don && don.t && (Date.now() - don.t > 15e3 || (performance.getEntriesByType('navigation')[0] || {}).type !== 'reload')) don = null;
if (don && don.s && E[don.s.sekme]) s = { ...ILK(), ...don.s }; else don = null;
if (!YERLI) { kaydirKur(); addEventListener('pagehide', () => { if (!gidiyor) donYaz({ gnc: 2, t: Date.now() }); }); if (navigator.standalone || matchMedia('(display-mode: standalone)').matches) cekKur(); }
history.replaceState({ s, y: 0 }, '');
hazirla(); ciz(1); if (don) scrollTo(0, don.y || 0);
if (don && don.gnc === 2) cekGuncelle(1); else if (don && don.gnc) hepsiniGuncelle(1); else yenile();
})();
