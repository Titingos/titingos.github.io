(() => {
const C = window.CFG, PG = window.PAGINAS, $ = s => document.querySelector(s);
let pag = window.PAGINA || location.pathname.replace(/^\/|\/.*$/g, '') || 'catalogo'; if (!PG[pag]) pag = 'catalogo';
const url = window.VISTA ? p => '#p=' + p : p => '/' + p + '/';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const plata = v => 'C$' + Math.round(v).toLocaleString('en-US'), arriba10 = v => Math.ceil(Math.round(v * 100) / 1000) * 10;
const guardar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }, leer = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };

// ---------- tallas: "M (7/8)", "8", "8Y" y "5T" se buscan igual
function talla(t) {
  const x = String(t).toUpperCase().replace(/\s/g, ''); let m;
  if ((m = x.match(/\((.+)\)/))) { const n = m[1].split('/'); return { l: m[1], b: n, o: n.reduce((a, b) => a + +b, 0) / n.length }; }
  if ((m = x.match(/^(\d+)T$/))) return { l: x, b: [x], sim: [m[1]], o: +m[1] - .05 };
  if ((m = x.match(/^(\d+)-(\d+)M$/))) return { l: m[1] + '-' + m[2] + ' meses', b: [x], o: (+m[1] + +m[2]) / 24 };
  if ((m = x.match(/^(\d+)-(\d+)Y$/))) return { l: m[1] + '-' + m[2] + ' años', b: [x, m[1] + '-' + m[2]], sim: [m[1], m[2], m[1] + 'T', m[2] + 'T'], o: (+m[1] + +m[2]) / 2 };
  if ((m = x.match(/^(\d+)Y?$/))) return { l: m[1], b: [m[1]], o: +m[1] };
  return { l: String(t), b: [x], o: 50 };
}
const pide = (i, q) => i.T.b.includes(q) || (pag !== 'pijamas' && (i.T.sim || []).includes(q));

// ---------- nombre en español y agrupación por estilo (los 7 primeros números del código Children's Place) y color
function nombre(i, manga) {
  const n = i.n, col = Object.keys(window.COLORES).filter(c => n.toLowerCase().includes(c)).sort((a, b) => b.length - a.length)[0], co = col ? window.COLORES[col] : '';
  const masc = s => s.replace(/a$/, 'o').replace('celesto', 'celeste');
  if (i.c === 'Pijamas') { const p = window.PIJAMAS.find(p => p[0].test(n)); if (p) return [p[1]]; }
  if (i.c === 'Camisas de Vestir') {
    if (/oxford/i.test(n) && /uniform/i.test(n)) return ['Camisa Oxford ' + co + (manga ? ' ' + manga : '')];
    if (/checkered/i.test(n)) return ['Camisa a cuadritos ' + co]; if (/plaid/i.test(n)) return ['Camisa a cuadros escoceses ' + co];
  }
  if (i.c === 'Polos' && co) return ['Polo ' + masc(co) + (/girls/i.test(n) ? ' niña' : ' niño')];
  if (/jeans/i.test(i.c) && /wash/i.test(n)) return [/light/i.test(n) ? 'Jeans azul claro' : i.k.startsWith('3044415') ? 'Jeans azul intenso' : 'Jeans azul oscuro'];
  if (/chino/i.test(i.c) && co) return ['Pantalón ' + masc(co) + (/pull on/i.test(n) ? ' con elástico' : '')];
  let s = n.replace(/^Shein\s+/i, '').replace(/\s*\((preadolescente|niña|bebé|bebé niña)\)/i, '').replace(/\(bebé niño\)/i, 'niño').replace(/conjunto set burdeos moño/i, 'conjunto burdeos con moño').trim();
  return [s.charAt(0).toUpperCase() + s.slice(1)];
}
let items = [], porSku = {}, promos = {}, hora = 0;
const CAL = { k: 'TIT-0034', c: 'Calcetines', n: 'Calcetines Santa 3D', m: '', p: 120 };
function cargar(d) {
  promos = d.promos || {}; hora = d.hora;
  const mg = {}; d.items.forEach(i => { const m = i.n.match(/manga (larga|corta)/i); if (m && i.c === 'Camisas de Vestir') mg[i.k.slice(0, 7)] = m[0].toLowerCase(); });
  items = d.items.map(i => Object.assign({}, i));
  if (C.calcetines) ['S 0-6 meses', 'M 6-12 meses'].forEach((t, k) => items.push(Object.assign({}, CAL, { id: CAL.k + '-' + 'SM'[k], t: t, img: C.pijamas + '01_santa3d.jpg' })));
  const fotos = {};
  items.forEach(i => { i.id = i.id || i.k; const m = mg[i.k.slice(0, 7)], r = i.img ? [i.n, i.img] : nombre(i, m); i.N = r[0]; i.T = i.c === 'Calcetines' ? { l: i.t, b: [i.t], o: i.id.endsWith('S') ? .25 : .75 } : talla(i.t); i.img = r[1] || i.img;
    i.G = i.c + '|' + i.N + '|' + i.p; if (!i.img) { const f = fotos[i.G] = fotos[i.G] || {}; f[i.f] = (f[i.f] || 0) + (/manga/i.test(i.n) ? 10 : 1); } });
  // una foto por modelo: la que más se repite (y primero la que dice la manga)
  items.forEach(i => { if (!i.img) { const f = fotos[i.G]; const id = Object.keys(f).sort((a, b) => f[b] - f[a])[0]; i.img = (window.FOTOS || []).includes(id) ? '/fotos/' + id + '.jpg' : 'https://drive.google.com/thumbnail?id=' + id + '&sz=w800'; } });
  porSku = {}; items.forEach(i => { porSku[i.id] = i; });
}
const deP = p => { const P = PG[p]; return P.todas ? P.todas.reduce((a, q) => a.concat(deP(q)), []).filter((x, i, a) => a.indexOf(x) === i) : items.filter(P.es); };
const modelos = l => { const g = {}; l.forEach(i => (g[i.G] = g[i.G] || []).push(i)); return Object.values(g).map(v => v.sort((a, b) => a.T.o - b.T.o)).sort((a, b) => b.length - a.length || a[0].N.localeCompare(b[0].N)); }; // primero los que tienen más tallas

// ---------- promociones: activas y con fecha en Garso; al vencer se quitan solas
const hoy = () => new Date(Date.now() - 6 * 3600000).toISOString().slice(0, 10); // hora de Nicaragua
const activa = id => { const r = promos[id]; return !!r && (!r[0] || r[0] <= hoy()) && (!r[1] || r[1] >= hoy()); };
const P1 = () => activa('PR-006'), P2 = () => activa('PR-001'), P3 = () => activa('PR-007');
const BANDA = {
  pijama: () => P1() && ['1.ª pijama con 10% · de la 2.ª en adelante 20%', 'Desde 7 pijamas, precio especial'],
  combo: () => P2() && ['20% menos en su camisa o polo al llevar un pantalón', 'Una camisa o polo por cada pantalón · Elija abajo su pantalón'],
  pantalon: () => P2() && ['Con su pantalón, la camisa o polo le sale con 20% menos', 'Una camisa o polo por cada pantalón · Elíjala abajo'],
  tresx2: () => ["3x2 en camisetas Children's Place", 'La de menor precio sale gratis'],
  calcetin: () => P3() && ['C$100 el par si los lleva con una pijama', 'Hasta el 24 de diciembre · Precio normal C$120'],
};
let carro = leer('tit_carro') || []; if (!Array.isArray(carro)) carro = [];
const tipoDe = i => Object.keys(PG).map(p => PG[p]).filter(P => P.tipo && P.es(i)).map(P => P.tipo)[0] || '';
function total() {
  const u = { pijama: [], arriba: [], pantalon: [], calcetin: [], '': [] };
  carro.forEach(c => { const i = porSku[c.k]; if (i) for (let q = 0; q < c.q; q++) u[tipoDe(i)].push(i.p); });
  const s = a => a.reduce((x, y) => x + y, 0), reg = s(Object.values(u).map(s)), det = [], baja = (t, v) => { if (v > .5) det.push([t, v]); };
  const d = a => a.sort((x, y) => y - x);
  if (P1()) { const pj = d(u.pijama), v = pj.length >= 7 ? pj.map(p => arriba10(p * .75)) : pj.map((p, k) => arriba10(p * (k ? .8 : .9))); baja('Promo pijamas', s(pj) - s(v)); }
  if (P2()) baja('20% camisa o polo con pantalón', s(d(u.arriba).slice(0, u.pantalon.length)) * .2);
  if (P3()) baja('Calcetines con pijama', 20 * Math.min(u.calcetin.length, u.pijama.length));
  const desc = s(det.map(x => x[1]));
  return { u: u, reg: reg, det: det, tot: reg - desc, n: s(carro.map(c => porSku[c.k] ? c.q : 0)) };
}

// ---------- pintar
let sel = ''; // talla pedida en el enlace
const SECP = { BEBE: i => i.T.b[0] === '0-3M', PEQUES: i => /T$/.test(i.T.b[0]), NINOS: i => /^\d/.test(i.T.l) && !/[TM]$/.test(i.T.b[0]) };
const enCarro = id => carro.find(c => c.k === id);
function tarjeta(v, solo) {
  const i = v[0], t = tipoDe(i), ts = solo ? v.filter(solo) : v, on = v.some(x => enCarro(x.id)); let pr = plata(i.p), ex = '';
  if (t === 'pijama' && P1()) { pr = 'Con promo ' + plata(arriba10(i.p * .9)); ex = '2.ª en adelante ' + plata(arriba10(i.p * .8)); }
  if (t === 'arriba' && P2()) ex = 'Con pantalón: ' + plata(i.p * .8);
  if (t === 'calcetin') { pr += ' el par'; ex = (P3() ? 'C$100 si los lleva con una pijama. ' : '') + 'Talla por confirmar.'; }
  if (t === 'pantalon' && P2()) { const a = carro.map(c => porSku[c.k]).filter(x => x && tipoDe(x) === 'arriba')[0]; if (a) ex = 'Combo con su ' + a.N.split(' ')[0].toLowerCase() + ': ' + plata(i.p + a.p * .8); }
  return '<article class="card' + (on ? ' sel' : '') + '"><a class="ph" href="#" data-z="' + esc(i.img) + '"><img loading="lazy" referrerpolicy="no-referrer" src="' + esc(i.img) + '" alt="' + esc(i.N) + '"></a><div class="info"><h3>' + esc(i.N) + '</h3><div class="pr">' + pr + (ex ? '<small>' + ex + '</small>' : '') + '</div><div class="lbl">Toque su talla:</div><div class="tl">' +
    ts.map(x => '<button type="button" data-k="' + esc(x.id) + '" class="' + (enCarro(x.id) ? 'on' : '') + '">' + esc(x.T.l) + '</button>').join('') + '</div></div></article>';
}
const rejilla = (l, solo) => '<div class="grid">' + modelos(l).filter(v => !solo || v.some(solo)).map(v => tarjeta(v, solo)).join('') + '</div>';
const orden = q => talla(q).o, letra = q => { const m = q.match(/^(\d+)-(\d+)([MY])$/); return m ? m[1] + '-' + m[2] + (m[3] === 'M' ? ' meses' : ' años') : q; };
/** Las prendas de esa talla; si no hay, aviso claro y las dos tallas más cercanas. */
function porTalla(l, qs, que) {
  const solo = i => qs.some(q => pide(i, q)), hay = l.filter(solo); if (hay.length) return rejilla(l, solo);
  const o = qs.reduce((a, q) => a + orden(q), 0) / qs.length, ls = [...new Map(l.map(i => [i.T.l, i.T.o])).entries()].sort((a, b) => Math.abs(a[1] - o) - Math.abs(b[1] - o)).slice(0, 2).sort((a, b) => a[1] - b[1]).map(x => x[0]);
  return '<p class="aviso">No tenemos ' + (que || '') + 'talla ' + esc(qs.map(letra).join('/')) + ' en este momento.' + (ls.length ? '<br>Estas son las más cercanas: <b>' + ls.map(esc).join(' y ') + '</b>' : '') + '</p>' + (ls.length ? rejilla(l, i => ls.includes(i.T.l)) : '');
}
const wa = t => 'https://wa.me/' + C.whatsapp + '?text=' + encodeURIComponent(t);
const bloque3x2 = () => '<div class="blk"><b>3x2 en camisetas Children\'s Place: pregunte por su talla</b><a href="' + esc(wa("Hola, vi el 3x2 en camisetas Children's Place. Busco talla: " + (sel ? letra(sel) : ''))) + '">Preguntar por WhatsApp</a></div>';
function pintar() {
  const P = PG[pag], l = deP(pag), q = location.hash.slice(1).replace(/^talla-/, '').toUpperCase();
  sel = window.VISTA ? (window.VISTA.talla || '') : (/^(P=|TODAS$|CALCETINES$)/.test(q) || SECP[q] ? '' : /^\d{1,2}(T|-\d{1,2}[MY]?)?$/.test(q) ? q : '');
  const B = P.promo && BANDA[P.promo] && BANDA[P.promo]();
  document.title = P.nom + ' · Titingos';
  let h = '<header><h1>' + esc(P.nom) + '</h1><p>' + esc(P.sub) + '</p></header>' + (B ? '<div class="promo">' + B[0] + '<small>' + B[1] + '</small></div>' : '') + '<p class="how">Toque su talla y luego "Pedir por WhatsApp" 👇<small>Sujeto a disponibilidad. Le confirmamos al momento de su pedido.</small></p>';
  // tallas para tocar arriba
  const ts = [...new Map(l.filter(i => i.c !== 'Calcetines').map(i => [i.T.l, i.T])).values()].sort((a, b) => a.o - b.o), mapa = {};
  ts.forEach(t => t.b.forEach(b => { mapa[b] = t.o; })); const tb = Object.keys(mapa).sort((a, b) => orden(a) - orden(b));
  if (tb.length > 1) h += '<nav><span>Talla:</span>' + (sel ? '<a href="#todas" data-t="">Todas</a>' : '') + tb.map(t => '<a href="#' + t + '" data-t="' + t + '" class="' + (sel === t ? 'on' : '') + '">' + letra(t) + '</a>').join('') + '</nav>';
  if (P.todas) h += '<div class="otras ira">' + P.todas.filter(p => p === 'camisetas' || deP(p).length).map(p => '<a href="' + url(p) + '" data-ir="' + p + '">' + esc((PG[p].corto || PG[p].nom)) + '</a>').join('') + '</div>';
  h += '<main>';
  if (P.promo === 'tresx2') h += bloque3x2();
  if (P.todas) {
    const secs = P.todas.map(p => { const s = deP(p); return [p, sel ? s.filter(i => pide(i, sel)) : s]; });
    if (sel && !secs.some(s => s[1].length)) h += porTalla(l.filter(i => i.c !== 'Calcetines'), [sel]);
    else secs.forEach(([p, s]) => { const extra = p === 'camisetas' ? bloque3x2() : '', b = PG[p].promo && BANDA[PG[p].promo] && BANDA[PG[p].promo](); if (s.length || extra) h += '<section id="s-' + p + '"><h2>' + esc(PG[p].corto || PG[p].nom) + (b && p !== 'camisetas' ? ' <small>· ' + b[0] + '</small>' : '') + '</h2>' + extra + rejilla(s) + '</section>'; });
  } else if (pag === 'pijamas' && !sel) {
    [['bebe', 'Bebé', '0 a 3 meses'], ['peques', 'Pequeños', 'tallas 2T a 5T'], ['ninos', 'Niños y niñas', 'tallas 4 a 14']].forEach(([id, t, s]) => { const f = SECP[id.toUpperCase()]; if (l.some(f)) h += '<section id="' + id + '"><h2>' + t + ' <small>· ' + s + '</small></h2>' + rejilla(l, f) + '</section>'; });
    const c = deP('calcetines'); if (c.length) h += '<section id="calcetines"><h2>Calcetines Santa 3D <small>· para bebé</small></h2>' + rejilla(c) + '</section>';
  } else if (sel) h += '<h2>Talla ' + esc(letra(sel)) + '</h2>' + porTalla(l, [sel]);
  else if (l.length) h += '<h2>Disponibles</h2>' + rejilla(l);
  else if (P.promo !== 'tresx2') h += '<p class="aviso">Por el momento no tenemos en existencia. Escríbanos y le avisamos.</p>';
  // combo: lo que completa la compra, en la misma talla
  if (P.combo) {
    const el = carro.map(c => porSku[c.k]).filter(i => i && P.es(i)).pop(), qs = sel ? [sel] : el ? el.T.b : null, que = P.combo[0] === 'jeans' ? 'pantalón ' : '';
    h += '<section id="combo"><div class="combo"><h2>Arme su combo</h2><p>' + (que ? 'Agregue su pantalón' : 'Agregue su camisa o polo') + (P2() ? (que ? ' y su camisa o polo le sale con 20% menos.' : ' con 20% menos.') : '.') + (qs ? ' Mostrando talla <b>' + esc(qs.map(letra).join('/')) + '</b>.' : '') + '</p></div>';
    P.combo.forEach(p => { const s = deP(p); if (P.combo.length > 1) h += '<h2>' + esc(PG[p].nom) + '</h2>'; h += qs ? porTalla(s, qs, que) : rejilla(s); }); h += '</section>';
  }
  const otras = (P.ver || []).concat(Object.keys(PG)).filter((p, i, a) => p !== pag && a.indexOf(p) === i && (p === 'catalogo' || p === 'camisetas' || deP(p).length));
  h += '<h2>Vea también</h2><div class="otras">' + otras.map((p, k) => '<a class="' + (k < (P.ver || []).length ? 'top' : '') + '" data-p="' + p + '" href="' + url(p) + '">' + esc(p === 'catalogo' ? 'Todo el catálogo' : PG[p].corto || PG[p].nom) + '</a>').join('') + '</div>';
  const f = new Date(hora - 6 * 3600000), hh = f.getUTCHours();
  h += '</main><footer>Titingos Spot, dentro de Plaza Natura, frente a Gallo más Gallo<br>WhatsApp 5863 0045 · Envíos a todo el país<br><small>Actualizado ' + f.getUTCDate() + '/' + (f.getUTCMonth() + 1) + ' ' + (hh % 12 || 12) + ':' + String(f.getUTCMinutes()).padStart(2, '0') + (hh < 12 ? ' am' : ' pm') + '</small></footer>';
  $('#app').innerHTML = h; pintarCarro();
}
function mensaje(T) {
  const l = carro.filter(c => porSku[c.k]).map(c => { const i = porSku[c.k]; return '• ' + (c.q > 1 ? c.q + ' × ' : '') + (i.c === 'Pijamas' && !/^(pijama|mameluco)/i.test(i.N) ? 'Pijama ' : '') + i.N + ', talla ' + i.T.l + ' · ' + plata(i.p * c.q) + ' (' + i.k + ')'; });
  return 'Hola Titingos, quiero hacer este pedido:\n' + l.join('\n') + (T.det.length ? '\n' + T.det.map(d => d[0] + ': -' + plata(d[1])).join('\n') : '') + '\nTotal: ' + plata(T.tot) + ' (sin envío)\nPedido desde ' + (PG[pag].corto || PG[pag].nom).replace(' 🎄', '');
}
function pintarCarro() {
  guardar('tit_carro', carro);
  const T = total(), av = carro.filter(c => !porSku[c.k]); document.body.classList.toggle('has', carro.length > 0); if (!carro.length) { $('#cart').innerHTML = ''; return; }
  let tip = ''; const a = T.u.arriba.length, p = T.u.pantalon.length;
  if (P2() && a > p && deP('jeans').length) { const v = T.u.arriba.sort((x, y) => y - x)[p] * .2; tip = '<a class="tip" data-ir="jeans" href="' + url('jeans') + '">👖 Agregue su pantalón y ahorre ' + plata(v) + '</a>'; }
  else if (P2() && p > a) tip = '<a class="tip" data-ir="polos" href="' + url('polos') + '">👕 Agregue una camisa o polo con 20% menos</a>';
  else if (P3() && T.u.pijama.length > T.u.calcetin.length && deP('calcetines').length) tip = '<a class="tip" data-ir="calcetines" href="' + url('calcetines') + '">🎅 Agregue los calcetines Santa 3D a C$100</a>';
  $('#cart').innerHTML = tip + '<div class="lst">' + carro.map(c => { const i = porSku[c.k]; return '<div><span>' + (i ? '<b>' + esc(i.N) + '</b> · ' + esc(i.T.l) : '<s>' + esc(c.n) + '</s> ya no está disponible') + '</span><span class="q"><button type="button" data-r="' + esc(c.k) + '" aria-label="Quitar uno">−</button>' + (i ? '<b>' + c.q + '</b><button type="button" data-s="' + esc(c.k) + '" aria-label="Agregar uno">+</button>' : '') + '</span></div>'; }).join('') + '</div>' +
    (T.n ? '<a id="go" target="_blank" rel="noopener" href="' + esc(wa(mensaje(T))) + '">Pedir por WhatsApp<small>' + T.n + (T.n > 1 ? ' piezas' : ' pieza') + ' · ' + (T.det.length ? '<s>' + plata(T.reg) + '</s> ' : '') + plata(T.tot) + ', sin envío</small></a>' : '');
}
const repintar = () => { const y = scrollY; pintar(); scrollTo(0, y); };
const bajar = id => { const e = document.getElementById(id); if (e) scrollTo({ top: e.getBoundingClientRect().top + scrollY - 60, behavior: 'smooth' }); return !!e; };
document.addEventListener('click', e => {
  const q = s => e.target.closest(s); let b;
  if ((b = q('a[data-z]'))) { e.preventDefault(); $('#zoom img').src = b.dataset.z; $('#zoom').classList.add('on'); return; }
  if (q('#zoom')) { $('#zoom').classList.remove('on'); return; }
  if ((b = q('[data-k]'))) { const c = enCarro(b.dataset.k); if (c) carro = carro.filter(x => x !== c); else carro.push({ k: b.dataset.k, q: 1, n: porSku[b.dataset.k].N }); return repintar(); }
  if ((b = q('[data-s]'))) { enCarro(b.dataset.s).q++; return repintar(); }
  if ((b = q('[data-r]'))) { const c = enCarro(b.dataset.r); if (--c.q < 1 || !porSku[c.k]) carro = carro.filter(x => x !== c); return repintar(); }
  if ((b = q('[data-ir]'))) { const c = PG[pag].combo; if (c && c.includes(b.dataset.ir) && bajar('combo') || bajar('s-' + b.dataset.ir) || (b.dataset.ir === 'calcetines' && bajar('calcetines'))) { e.preventDefault(); return; } if (window.VISTA) { e.preventDefault(); ir(b.dataset.ir); } return; }
  if (window.VISTA && (b = q('[data-t]'))) { e.preventDefault(); window.VISTA.talla = b.dataset.t; pintar(); return; }
  if (window.VISTA && (b = q('[data-p]'))) { e.preventDefault(); ir(b.dataset.p); }
});
const ir = window.irPagina = p => { pag = p; if (window.VISTA) window.VISTA.talla = ''; pintar(); scrollTo(0, 0); if (window.VISTA && window.VISTA.cambio) window.VISTA.cambio(p); };
const ancla = () => { const h = location.hash.slice(1).toLowerCase(); if (['bebe', 'peques', 'ninos', 'calcetines'].includes(h)) setTimeout(() => bajar(h), 80); };
if (!window.VISTA) addEventListener('hashchange', () => { pintar(); ancla(); if (!location.hash || /^#(todas|\d)/i.test(location.hash)) scrollTo(0, 0); });

// ---------- datos: primero la última lista buena (nunca página vacía) y por detrás la del sistema
const buena = d => d && d.ok && Array.isArray(d.items) && d.items.length >= 20;
const g = leer('tit_lista'), L = window.LISTA; cargar(buena(g) && (!buena(L) || g.hora > L.hora) ? g : L);
pintar(); ancla();
function traer() {
  if (!C.conector) return Promise.resolve(false);
  const ab = new AbortController(), to = setTimeout(() => ab.abort(), 20000);
  return fetch(C.conector, { credentials: 'omit', signal: ab.signal }).then(r => r.json()).then(d => { if (!buena(d)) return false; guardar('tit_lista', d); cargar(d); repintar(); return true; }).catch(() => false).finally(() => clearTimeout(to));
}
traer(); document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - hora > 300000) traer(); });
window.TIT = { total: total, carro: v => { if (v) { carro = v; repintar(); } return carro; }, items: () => items, modelos: p => modelos(deP(p)), mensaje: () => mensaje(total()), traer: traer };
})();
