/* =====================================================================
* INFORME DE REPORTE E INVESTIGACIÓN DE EVENTO — formato aprobado (caso 2026-004)
* Se arma en el navegador con pdfmake (texto real, no imagen) y se le agregan
* como anexo los PDF originales firmados con pdf-lib. Numeración de página continua.
* Integra Prevención SpA — Daniel Zunino Urrutia
* ===================================================================== */
(function (root) {
'use strict';
var C = { az: '#014617', az2: '#396f4a', na: '#f28c28', na2: '#d57b23', ve: '#2e7d32', ro: '#c62828', tx: '#1f2733', gris: '#6b778c',
borde: '#c9d3e3', lab: '#eaf0f8', tira: '#f3f6fb', decl: '#f5f7fc' };
var W = 505;                         // ancho útil (A4 595 - márgenes 45+45)
var LH = 1.2;                        // alto de línea de Lato
var MED = null;                      // medidor de texto (se inyecta)
function s(x) { return x == null ? '' : String(x).trim(); }
function vacio(x) { x = s(x); return !x || x === '—' || x === '-' || x === '–' || /^(no s[eé]|pendiente)$/i.test(x); }
function ni(x, fem) { return vacio(x) ? (fem ? 'No informada' : 'No informado') : s(x); }
function dma(x) { x = s(x); var m = x.match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? m[3] + '-' + m[2] + '-' + m[1] : x; }
function aFecha(x) { x = s(x); var m = x.match(/^(\d{4})-(\d{2})-(\d{2})/); if (m) return new Date(+m[1], +m[2] - 1, +m[3]);
m = x.match(/^(\d{1,2})[-\/](\d{1,2})[-\/](\d{4})/); return m ? new Date(+m[3], +m[2] - 1, +m[1]) : null; }
function siNo(x) { x = s(x).toUpperCase(); return x === 'SI' || x === 'SÍ' ? 'Sí' : x === 'NO' ? 'No' : s(x); }
function frase(x) { x = s(x); if (x && x === x.toUpperCase() && /[A-ZÁÉÍÓÚÑ]{3}/.test(x)) x = x.charAt(0) + x.slice(1).toLowerCase(); return x; }
function titulo(x) { return s(x).toLowerCase().replace(/(^|\s|-)(\S)/g, function (a, b, c) { return b + c.toUpperCase(); }); }
function rutF(r) { r = s(r).toUpperCase().replace(/[^0-9K]/g, ''); if (r.length < 2) return s(r); var c = r.slice(0, -1), dv = r.slice(-1);
return c.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + '-' + dv; }
function fonoF(t) { var d = s(t).replace(/\D/g, ''); if (d.length === 11 && d.indexOf('56') === 0) d = d.slice(2);
return d.length === 9 ? d[0] + ' ' + d.slice(1, 5) + ' ' + d.slice(5) : s(t); }
function quitaComillas(x) { return s(x).replace(/^[“"«]+|[”"»]+$/g, '').trim(); }
function tiene(d, t) { return (d.tipos || []).indexOf(t) > -1; }
function lesion(d) { return tiene(d, 'Accidente del trabajo') || tiene(d, 'Accidente de trayecto') || tiene(d, 'Posible enfermedad profesional'); }
function docOAL(d) { var a = tiene(d, 'Accidente del trabajo') || tiene(d, 'Accidente de trayecto'), e = tiene(d, 'Posible enfermedad profesional'); return a && e ? 'DIAT / DIEP' : a ? 'DIAT' : e ? 'DIEP' : 'DIAT / DIEP'; }
var FEM = /^(Muñeca|Mano|Cadera|Oreja|Rodilla|Pantorrilla|Canilla|Espalda|Nariz|Boca|Cara|Cabeza|Nuca|Zona|Pierna)/;
function parteTxt(n) { var m = s(n).match(/^(.*) (der|izq)\.$/); if (!m) return s(n); var b = m[1], dd = m[2] === 'der';
if (b === 'Dedos mano') return 'Dedos de la mano ' + (dd ? 'derecha' : 'izquierda'); if (b === 'Dedos pie') return 'Dedos del pie ' + (dd ? 'derecho' : 'izquierdo');
return b + ' ' + (FEM.test(b) ? (dd ? 'derecha' : 'izquierda') : (dd ? 'derecho' : 'izquierdo')); }
function esLK(d) { return tiene(d, 'Ley Karin'); }
function edadEn(nac, f) { var n = aFecha(nac); if (!n || !f) return null; var e = f.getFullYear() - n.getFullYear();
if (f < new Date(f.getFullYear(), n.getMonth(), n.getDate())) e--; return e; }
function antig(ing, f) { var i = aFecha(ing); if (!i || !f) return ''; var mm = (f.getFullYear() - i.getFullYear()) * 12 + (f.getMonth() - i.getMonth());
if (f.getDate() < i.getDate()) mm--; if (mm < 0) return ''; var a = Math.floor(mm / 12), m = mm % 12;
return (a ? a + (a === 1 ? ' año' : ' años') + (m ? ' y ' : '') : '') + (m || !a ? m + (m === 1 ? ' mes' : ' meses') : '') + ' al día del evento'; }
function rico(t, base) {
var out = [], re = /\*\*([^*]+)\*\*/g, i = 0, m; t = s(t);
while ((m = re.exec(t))) { if (m.index > i) out.push({ text: t.slice(i, m.index) }); out.push({ text: m[1], bold: true }); i = re.lastIndex; }
if (i < t.length) out.push({ text: t.slice(i) });
return Object.assign({ text: out.length ? out : '' }, base || {});
}
function parrafos(t) { return s(t).split(/\n\s*\n|\n/).map(function (p) { return p.trim(); }).filter(String); }
function viñetas(t) { // líneas con • -> lista; si no, párrafo
var ls = s(t).split('\n').map(function (x) { return x.trim(); }).filter(String);
if (ls.length && ls.every(function (x) { return /^[•\-·*]/.test(x); }))
return { ul: ls.map(function (x) { var y = quitaComillas(x.replace(/^[•\-·*]\s*/, '')).replace(/\.?$/, '.'); return rico(y); }), margin: [0, 0, 0, 0] };
return { stack: ls.map(function (x) { return rico(quitaComillas(x.replace(/^[•\-·*]\s*/, '')), { margin: [0, 0, 0, 3] }); }) };
}
function lineas(txt, size, bold, ancho) {
if (!MED) return Math.max(1, Math.ceil(s(txt).length * size * 0.5 / ancho));
var n = 0;
s(txt).split('\n').forEach(function (par) {
var pal = par.split(/\s+/).filter(String), lin = 0, cnt = 1, sp = MED(' ', size, bold);
pal.forEach(function (p) { var w = MED(p, size, bold); if (lin && lin + sp + w > ancho) { cnt++; lin = w; } else lin = lin ? lin + sp + w : w; });
n += cnt;
});
return Math.max(1, n);
}
function altoTexto(txt, size, bold, ancho) { return lineas(txt, size, bold, ancho) * size * LH; }
function sobre(n, x, y, w) { return { columns: [{ width: w, stack: [n] }], relativePosition: { x: x, y: y } }; }
function tituloSeccion(n, t, necesita) {
return { esSec: true, margin: [0, 14, 0, 6], stack: [
{ columns: [
{ width: 17, stack: [{ canvas: [{ type: 'rect', x: 0, y: 0, w: 17, h: 17, r: 2.5, color: C.na }] },
sobre({ text: String(n), color: '#fff', bold: true, fontSize: 9, alignment: 'center' }, 0, -14.6, 17)] },
{ text: t, color: C.az, bold: true, fontSize: 12.5, margin: [7, 0.5, 0, 0] }] },
{ canvas: [{ type: 'line', x1: 0, y1: 5, x2: W, y2: 5, lineWidth: 1.2, lineColor: C.az }] }] };
}
function subtitulo(t, necesita) { return { text: t, color: C.az2, bold: true, fontSize: 10, margin: [0, 9, 0, 4] }; }
var bordeL = function (c) { return { hLineWidth: function () { return 0.6; }, vLineWidth: function () { return 0.6; },
hLineColor: function () { return c || C.borde; }, vLineColor: function () { return c || C.borde; },
paddingLeft: function () { return 6; }, paddingRight: function () { return 6; }, paddingTop: function () { return 4.5; }, paddingBottom: function () { return 4.5; } }; };
function kv(pares) {
pares = pares.filter(Boolean);
var body = [], fila = [];
pares.forEach(function (p) {
var lab = { text: p[0], bold: true, fontSize: 7.6, color: C.az, fillColor: C.lab, margin: [0, 1, 0, 0] };
var val = typeof p[1] === 'object' && p[1] !== null && !Array.isArray(p[1]) ? p[1] : { text: s(p[1]), fontSize: 9 };
if (p[2] === 'full') { if (fila.length) { fila.push({ text: '', colSpan: 2 }, {}); body.push(fila); fila = []; }
val.colSpan = 3; body.push([lab, val, {}, {}]); return; }
fila.push(lab, val);
if (fila.length === 4) { body.push(fila); fila = []; }
});
if (fila.length) { fila[1].colSpan = 3; fila.push({}, {}); body.push(fila); }
return { table: { widths: [104, 138, 96, '*'], body: body, dontBreakRows: true }, layout: bordeL() };
}
function cajaRedonda(contenido, alto, opt) {
opt = opt || {};
var w = opt.w || W;
return { width: w, stack: [
{ canvas: [{ type: 'rect', x: 0, y: 0, w: w, h: alto, r: opt.r == null ? 6 : opt.r, color: opt.fondo || '#fff', lineColor: opt.borde || C.borde, lineWidth: opt.lw || 1 }] },
sobre({ stack: contenido }, opt.pad || 9, -alto + (opt.pad || 9), w - 2 * (opt.pad || 9))], margin: opt.margin || [0, 0, 0, 0] };
}
var CAT_TXT = { 'Acción insegura': 'ACCIÓN INSEGURA', 'Condición del equipo': 'CONDICIÓN DEL EQUIPO', 'Condición del entorno': 'CONDICIÓN DEL ENTORNO',
'Organización': 'ORGANIZACIÓN', 'Factor personal': 'FACTOR PERSONAL', 'Factor del trabajo': 'FACTOR DEL TRABAJO' };
function letrasArbol(arbol) {
var ns = (arbol || []).filter(function (n) { return s(n.txt); }), map = {};
var hijos = function (p) { return ns.filter(function (n) { return (n.padre || '') === p; }); };
var raiz = hijos('')[0];
if (!raiz) return { ns: ns, map: map, raiz: null, hijos: hijos };
var ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
hijos(raiz.id).forEach(function (n, i) {
var L = ABC[i] || ('Z' + i); map[n.id] = L;
(function rec(p, pref) { hijos(p.id).forEach(function (h, j) { var k = pref + (pref.length > 1 && /\d$/.test(pref) ? '.' : '') + (j + 1); map[h.id] = k; rec(h, k); }); })(n, L);
});
hijos('').slice(1).forEach(function (r) { map[r.id] = map[r.id] || '?'; });
return { ns: ns, map: map, raiz: raiz, hijos: hijos };
}
function cajaCausa(n, A, ancho) {
var hs = A.hijos(n.id), fondo = !hs.length, principal = !!n.principal;
var col = fondo && !principal ? C.na2 : C.az2, fill = fondo && !principal ? '#fff6ec' : '#ebf0ec';
var etq = 'CAUSA ' + A.map[n.id] + (n.cat && CAT_TXT[n.cat] ? ' · ' + CAT_TXT[n.cat] : '');
var marca = n.tipo === 'P' ? '[Permanente]' : '[Variación]';
var pill = principal ? 'CAUSA PRINCIPAL' : fondo ? 'CAUSA DE FONDO' : '';
var pad = 9, wi = ancho - pad * 2;
var hTxt = altoTexto(n.txt, 9, false, wi);
var alto = pad + 7.5 * LH + 5 + hTxt + (pill ? 18 : 2) + pad - 2; EST.v += 0;
var cont = [
{ text: [{ text: etq + '  ', bold: true, color: col, fontSize: 7.2 }, { text: marca, color: col, fontSize: 7.2, bold: true }], margin: [0, 0, 0, 5] },
{ text: s(n.txt), fontSize: 9, color: C.tx }];
if (pill) {
var pw = MED ? MED(pill, 6.6, true) + 18 : 80;
cont.push({ columns: [{ text: '' }, { width: pw, stack: [{ canvas: [{ type: 'rect', x: 0, y: 0, w: pw, h: 12, r: 6, color: C.na }] },
sobre({ text: pill, color: '#fff', bold: true, fontSize: 6.6, alignment: 'center' }, 0, -10.4, pw)] }], margin: [0, 5, 0, 0] });
}
return cajaRedonda(cont, alto, { w: ancho, fondo: fill, borde: col, lw: 1.1, r: 7, pad: pad });
}
function flecha(ancho, txt, cx) { // flecha corta hacia abajo con texto "¿por qué?"
cx = cx == null ? ancho / 2 : cx;
return { stack: [
{ canvas: [{ type: 'line', x1: cx, y1: 0, x2: cx, y2: 11, lineWidth: 1.4, lineColor: C.az },
{ type: 'polyline', closePath: true, color: C.az, points: [{ x: cx - 3.5, y: 9 }, { x: cx + 3.5, y: 9 }, { x: cx, y: 14 }] }] },
txt ? sobre({ text: txt, italics: true, fontSize: 7, color: C.gris }, cx + 6, -12, 120) : { text: '' }], margin: [0, 2, 0, 3] };
}
var EST = { v: 0 };
function altoCaja(n, A, ancho) { var pill = n.principal || !A.hijos(n.id).length; return 9 + 7.5 * LH + 5 + altoTexto(n.txt, 9, false, ancho - 18) + (pill ? 18 : 2) + 7; }
function arbolPdf(d) {
var A = letrasArbol(d.arbol);
if (!A.raiz) return null;
var ramas = A.hijos(A.raiz.id), out = [];
out.push({ text: 'Árbol de causas', color: C.az, bold: true, fontSize: 10.5, margin: [0, 12, 0, 1] });
out.push({ text: [{ text: 'Se lee desde el hecho final (arriba) hacia sus antecedentes. ' }, { text: 'Variación', bold: true }, { text: ' = algo distinto a lo habitual' },
ramas.concat(A.ns).some(function (n) { return n.tipo === 'P'; }) ? { text: '; ' } : { text: '.' },
ramas.concat(A.ns).some(function (n) { return n.tipo === 'P'; }) ? { text: 'Permanente', bold: true } : { text: '' },
ramas.concat(A.ns).some(function (n) { return n.tipo === 'P'; }) ? { text: ' = condición que siempre estaba.' } : { text: '' }],
fontSize: 7.4, color: C.gris, margin: [0, 0, 0, 8] });
var totalAlto = 40, wf = 300, hf = 9 + 7.2 * LH + 5 + altoTexto(A.raiz.txt, 9.5, false, wf - 18) + 9;
out.push({ columns: [{ text: '' }, cajaRedonda([{ text: 'HECHO FINAL', bold: true, color: C.ro, fontSize: 7.2, margin: [0, 0, 0, 5] },
{ text: s(A.raiz.txt), fontSize: 9.5 }], hf, { w: wf, fondo: '#fdecea', borde: C.ro, lw: 1.1, r: 7 }), { text: '' }] });
totalAlto += hf;
if (!ramas.length) return { stack: out, unbreakable: true, _alto: totalAlto };
for (var k = 0; k < ramas.length; k += 3) {
var fila = ramas.slice(k, k + 3), n = fila.length, gap = 20, cw = n === 1 ? 260 : (W - gap * (n - 1)) / n;
var x0 = n === 1 ? (W - cw) / 2 : 0, centros = fila.map(function (_, i) { return x0 + i * (cw + gap) + cw / 2; });
if (k === 0) { // conector desde el hecho final
var lin = [{ type: 'line', x1: W / 2, y1: 0, x2: W / 2, y2: 8, lineWidth: 1.4, lineColor: C.az }];
if (n > 1) lin.push({ type: 'line', x1: centros[0], y1: 8, x2: centros[n - 1], y2: 8, lineWidth: 1.4, lineColor: C.az });
centros.forEach(function (c) { lin.push({ type: 'line', x1: c, y1: 8, x2: c, y2: 16, lineWidth: 1.4, lineColor: C.az },
{ type: 'polyline', closePath: true, color: C.az, points: [{ x: c - 3.5, y: 14 }, { x: c + 3.5, y: 14 }, { x: c, y: 19 }] }); });
out.push({ stack: [{ canvas: lin }, sobre({ text: '¿por qué pasó?', italics: true, fontSize: 7, color: C.gris }, W / 2 + 6, -19, 120)], margin: [0, 2, 0, 4] });
} else out.push({ text: '', margin: [0, 8, 0, 0] });
var altFila = 0;
fila.forEach(function (r) { var h = altoCaja(r, A, cw); (function rec(p, prof) { A.hijos(p.id).forEach(function (x) { h += 21 + altoCaja(x, A, cw - Math.min(prof, 3) * 10); rec(x, prof + 1); }); })(r, 1); altFila = Math.max(altFila, h); });
totalAlto += altFila + 30;
out.push({ columns: fila.map(function (r) {
var st = [cajaCausa(r, A, cw)];
(function rec(p, prof) {
A.hijos(p.id).forEach(function (h) { var ind = Math.min(prof, 3) * 10;
st.push(flecha(cw, '¿por qué?', cw / 2));
st.push({ margin: [ind, 0, 0, 0], stack: [cajaCausa(h, A, cw - ind)] }); rec(h, prof + 1); });
})(r, 1);
return { width: cw, stack: st };
}), columnGap: gap, margin: [x0, 0, 0, 0] });
}
return { stack: out, unbreakable: true, _alto: totalAlto };
}
function construir(d, X) {
X = X || {};
var t = d.trabajador || {}, srv = d._srv || {}, lk = esLK(d), les = lesion(d);
var fEv = aFecha(d.fecha) || aFecha(d.fechaDMA), cont = [], nSec = 0;
var cliente = s(X.cliente) || 'FERRETERÍA OYM';
var sec = function (tit, nec) { nSec++; return tituloSeccion(nSec, tit, nec); };
var secNum = {};
var cabTxt = [{ text: 'REPORTE E INVESTIGACIÓN DE EVENTO', color: '#fff', bold: true, fontSize: 17 },
{ text: cliente.toUpperCase(), color: C.na, bold: true, fontSize: 9, margin: [0, 4, 0, 0] }];
if (!(X.logo && X.logo.data)) X.logo = { data: 'data:image/png;base64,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' };
var cabLogo = X.logo && X.logo.data ? [{ columns: [{ width: '*', stack: cabTxt }, { width: 68, table: { widths: [64], body: [[{ image: X.logo.data, fit: [58, 28], alignment: 'center', margin: [3, 4, 3, 4], fillColor: '#ffffff' }]] }, layout: 'noBorders' }] }] : cabTxt;
cont.push(cajaRedonda(cabLogo, 62, { fondo: C.az, borde: C.az, r: 6, pad: 13 }));
var tipoTxt = (d.tipos || []).join(' + ') + (d.gravedad ? ' (' + d.gravedad.toLowerCase() + ')' : '');
var celda = function (l, v) { return { stack: [{ text: l, fontSize: 6.4, color: C.gris, bold: true, characterSpacing: 0.3 }, { text: v, bold: true, fontSize: 10, color: C.tx, margin: [0, 3, 0, 0] }], fillColor: C.tira }; };
cont.push({ margin: [0, 9, 0, 0], table: { widths: [150, 98, 92, '*'], body: [[celda('EMPRESA', ni(t.empresa, true) + (t.condicion === 'EXTERNO' ? ' (persona externa)' : t.condicion === 'NO INSCRITO' ? ' (no inscrito en la nómina)' : '')), celda('SUCURSAL', titulo(t.sucursal || d.sucursal)), celda('CASO N°', s(d.id)), celda('TIPO DE EVENTO', tipoTxt)]] },
layout: { hLineWidth: function () { return 0.6; }, vLineWidth: function () { return 0.6; }, hLineColor: function () { return C.borde; }, vLineColor: function () { return C.borde; },
paddingLeft: function () { return 8; }, paddingRight: function () { return 6; }, paddingTop: function () { return 6; }, paddingBottom: function () { return 7; } } });
if (d.gravedad === 'Grave' || d.gravedad === 'Fatal')
cont.push({ margin: [0, 8, 0, 0], table: { widths: ['*'], body: [[{ text: 'ACCIDENTE ' + d.gravedad.toUpperCase() + ': se suspenden las faenas afectadas y se avisa de inmediato a la Inspección del Trabajo y a la SEREMI de Salud (art. 76 Ley 16.744).', bold: true, color: '#8e0000', fontSize: 9, fillColor: '#fdecea' }]] }, layout: bordeL(C.ro) });
var lugarEv = function (d) { var ts = s((d.trabajador || {}).sucursal);
      if (!vacio(d.lugarOtro)) return ['Sucursal o lugar del evento', 'Fuera de sucursal: ' + s(d.lugarOtro)];
      if (!vacio(d.sucursalEvento) && s(d.sucursalEvento).toUpperCase() !== ts.toUpperCase()) return ['Sucursal o lugar del evento', titulo(d.sucursalEvento) + ' (el trabajador pertenece a ' + titulo(ts) + ')'];
      return null; };
    var horaTxt = vacio(d.hora) ? 'No informada' : s(d.hora) + ((d.horaDecl ? d.horaDecl === d.hora : (srv.declTrabajador || srv.autorreporte)) ? ' (según declaración)' : '');
var horario = vacio(d.horaEntrada) && vacio(d.horaSalida) ? 'No informado' : ni(d.horaEntrada) + ' a ' + ni(d.horaSalida);
var dot = vacio(d.hombres) && vacio(d.mujeres) ? 'No informada' : (s(d.hombres) || '0') + (+d.hombres === 1 ? ' hombre' : ' hombres') + ' / ' + (s(d.mujeres) || '0') + (+d.mujeres === 1 ? ' mujer' : ' mujeres');
var b1 = [sec('Datos generales del evento'), kv([['Fecha del evento', dma(d.fechaDMA || d.fecha)], ['Hora aproximada', horaTxt],
lugarEv(d), ['Área / lugar exacto', ni(d.area)], ['Horario de trabajo ese día', horario],
['Dotación de la sucursal', dot], ['Dirección del lugar', ni(d.lugarDireccion, true)],
d.gravedad ? ['Gravedad', d.gravedad] : null,
(d.afectados || []).length ? ['Otras personas afectadas', (d.afectados || []).map(function (a) { return titulo(s(a.nombre)) + (vacio(a.run) ? '' : ' (RUN ' + s(a.run) + ')') + (vacio(a.cargo) ? '' : ', ' + s(a.cargo)); }).join(' · '), 'full'] : null])];
cont.push({ stack: b1 });
if (tiene(d, 'Daño material')) {
cont.push({ stack: [subtitulo('Daño material producido'), kv([
['Bien / vehículo afectado', ni(d.danoBien)], ['Patente / código', ni(d.danoCodigo)],
!vacio(d.danoMarca) || !vacio(d.danoPropietario) ? ['Marca / modelo / año', ni(d.danoMarca)] : null,
!vacio(d.danoMarca) || !vacio(d.danoPropietario) ? ['Propietario', ni(d.danoPropietario)] : null,
['Descripción del daño', ni(d.danoDescPdf || d.danoDesc, true)], ['¿Involucra terceros?', ni(siNo(d.danoTerceros))],
['Costo estimado', ni(d.danoCosto), 'full']])], unbreakable: true });
}
if (tiene(d, 'Accidente de trayecto'))
cont.push({ stack: [subtitulo('Datos del trayecto'), kv([['Sentido', ni(d.trayectoSentido)], ['Medio de transporte', ni(d.trayectoMedio)],
['Origen', ni(d.trayectoOrigen)], ['Destino', ni(d.trayectoDestino)], ['Medio de prueba', ni(d.trayectoPrueba), 'full']])], unbreakable: true });
if (tiene(d, 'Posible enfermedad profesional'))
cont.push({ stack: [subtitulo('Posible enfermedad profesional (DIEP)'), kv([['Agente / factor sospechado', ni((d.epAgente || []).join(', '))], ['Inicio de síntomas', ni(dma(d.epInicio))],
['Síntomas que refiere', ni(d.epSintomas), 'full'], ['Tiempo de exposición', ni(d.epExposicion)], ['Tareas y frecuencia', ni(d.epTareas)]])], unbreakable: true });
if (d.gravedad === 'Grave' || d.gravedad === 'Fatal') {
var P = d.protocolo || {}, PR = [['suspension', 'Suspender faenas afectadas'], ['inspeccion', 'Aviso a la Inspección del Trabajo'], ['seremi', 'Aviso a la SEREMI de Salud'], ['mutual', 'Aviso a la mutualidad']];
cont.push({ stack: [subtitulo('Protocolo de accidente ' + d.gravedad.toLowerCase()), tablaAzul(['Acción', 'Estado', 'Fecha y hora', 'Detalle'], [150, 60, 80, '*'],
PR.map(function (x) { var o = P[x[0]] || {}; return [x[1], { text: o.e || 'Pendiente', bold: true, color: o.e === 'Hecho' ? C.ve : C.ro }, s(o.f).replace('T', ' ') || '—', s(o.det) || '—']; }))], unbreakable: true });
}
var e = edadEn(t.nacimiento, fEv), ant = antig(t.ingreso, fEv);
var nacTxt = vacio(t.nacimiento) ? 'No informado' : (e != null && e >= 15 && e <= 90 ? dma(t.nacimiento) + ' — ' + e + ' años' : dma(t.nacimiento) + ' (por confirmar)');
var ingTxt = vacio(t.ingreso) ? 'No informado' : (ant ? dma(t.ingreso) + ' — ' + ant : dma(t.ingreso) + ' (por confirmar)');
var est = vacio(d.estatura) ? 'No informado' : (/[,.]/.test(d.estatura) || +d.estatura < 3 ? s(d.estatura).replace('.', ',') + ' m' : (+d.estatura / 100).toFixed(2).replace('.', ',') + ' m');
cont.push({ stack: [sec(lk && (d.tipos || []).length === 1 ? 'Datos de la persona denunciante' : 'Datos del trabajador'), kv([
['Nombre completo', ni(t.nombre)], ['RUN (C.D.I.)', ni(rutF(t.run))],
['Dirección', ni(titulo(t.direccion) === t.direccion ? t.direccion : t.direccion, true)], ['Comuna', ni(titulo(t.comuna), true)],
['Teléfono', ni(fonoF(t.telefono))], ['Nacionalidad', ni(titulo(t.nacionalidad), true)],
['Fecha de nacimiento / Edad', nacTxt], les ? ['Estatura / Peso', est + ' / ' + (vacio(d.peso) ? 'No informado' : s(d.peso) + ' kg')] : ['Cargo / oficio', ni(frase(t.cargo || d.oficio))],
les ? ['Cargo / oficio', ni(frase(t.cargo || d.oficio))] : ['Tipo de contrato', ni(d.contrato)],
les ? ['Tipo de contrato', ni(d.contrato)] : ['Fecha de ingreso / Antigüedad', ingTxt],
les ? ['Fecha de ingreso / Antigüedad', ingTxt] : ['Sistema de salud', ni(t.salud)],
les ? ['Sistema de salud', ni(t.salud)] : ['Contacto de emergencia', ni(t.emergencia)],
les ? ['Contacto de emergencia', ni(t.emergencia)] : ['Jefatura directa', ni(t.jefatura, true)],
les ? ['Jefatura directa', ni(t.jefatura, true)] : null])], unbreakable: true });
if (les) {
var evaB = null;
if (d.eva !== '' && d.eva != null) {
var EV = ['#1b9e3e', '#5cb85c', '#8bc34a', '#cddc39', '#ffeb3b', '#ffc107', '#ff9800', '#ff7043', '#f4511e', '#e53935', '#b71c1c'];
evaB = { margin: [0, 6, 0, 0], table: { widths: Array(11).fill('*'), body: [EV.map(function (c, i) { var on = String(d.eva) === String(i);
return { text: String(i), alignment: 'center', bold: on, fontSize: on ? 11 : 8.5, color: i > 7 || on ? '#fff' : '#333', fillColor: on ? '#000' : c }; })] },
layout: { hLineWidth: function () { return 1.5; }, vLineWidth: function () { return 1.5; }, hLineColor: function () { return '#fff'; }, vLineColor: function () { return '#fff'; } } };
}
cont.push({ stack: [sec(tiene(d, 'Posible enfermedad profesional') && !tiene(d, 'Accidente del trabajo') && !tiene(d, 'Accidente de trayecto') ? 'Molestia y atención' : 'Lesión y atención', 160),
kv([['Parte(s) del cuerpo', ni((d.partes || []).map(parteTxt).join(', ')), 'full'], ['Tipo de lesión', ni(d.tipoLesion)], ['Dolor (EVA 0 a 10)', d.eva === '' || d.eva == null ? 'No informado' : String(d.eva)],
['¿Requiere atención inmediata?', ni(siNo(d.requiereAtencion))], ['¿Acepta derivación al OAL?', ni(siNo(d.aceptaDerivacion))],
s(d.aceptaDerivacion).toUpperCase() === 'NO' ? ['Motivo de la negativa', ni(d.motivoNegativa), 'full'] : null,
['Centro de atención', ni(d.centro)], ['Folio ' + docOAL(d), ni(d.folioDiat)],
['Reposo', vacio(d.reposoDesde) ? 'No informado' : dma(d.reposoDesde) + (d.reposoHasta ? ' al ' + dma(d.reposoHasta) : '')], ['Días perdidos', ni(d.diasPerdidos)],
['Fecha de alta', ni(dma(d.fechaAlta), true)]]), evaB || { text: '' }], unbreakable: true });
}
if (!lk || (d.tipos || []).length > 1) cont.push(bloqueDeclaracion(d, X, sec, secNum));
if (lk) cont.push({ stack: [sec('Denuncia Ley Karin (Ley 21.643)'), kv([['Conducta denunciada', ni((d.lkConducta || []).join(', ')), 'full'],
['Recepción de la denuncia', ni(dma(d.lkRecepcion), true)], ['Forma de recepción', ni(d.lkForma, true)], ['Persona denunciada', ni(d.lkDenunciado, true), 'full'],
['Relato de los hechos', ni(d.lkRelato), 'full'], ['Medidas de resguardo', ni((d.lkResguardo || []).join(', ')), 'full'], ['Investigación', ni(d.lkInvestiga, true)],
['Aviso a la Dirección del Trabajo', ni(dma(d.lkAvisoDT))], ['Derivación psicológica OAL', ni(siNo(d.lkPsico), true)]])] });
var tl = lineaTiempo(d);
if (tl || (d.testigos || []).some(function (w) { return s(w.nombre); })) {
var bloq = [sec('Investigación del evento', tl ? Math.min((tl._alto || 200) + 30, 600) : 120)];
if (tl) bloq.push(tl);
var tes = (d.testigos || []).filter(function (w) { return s(w.nombre); });
if (tes.length) {
bloq.push(subtitulo('Testigos'));
bloq.push(tablaAzul(['N°', 'Nombre', 'Calidad', 'Lo que informa'], [20, 120, 80, '*'], tes.map(function (w, i) {
return [String(i + 1), { text: [{ text: s(w.nombre) }, { text: w.externo === 'SI' ? '\nExterno' + (w.empresaExt ? ': ' + w.empresaExt : '') : (w.cargo ? '\n' + frase(w.cargo) : ''), fontSize: 7.5, color: C.gris }] },
ni(w.clase), vacio(w.relato) ? { text: 'Sin relato registrado (ver anexos si respondió por enlace).', color: C.gris, italics: true } : { stack: parrafos(w.relato).map(function (p) { return rico(p, { margin: [0, 0, 0, 3] }); }) }];
})));
}
cont.push({ stack: bloq });
}
var hayCausas = ['accInseguras', 'condInseguras', 'factPersonales', 'factTrabajo'].some(function (k) { return !vacio(d[k]); });
var arb = arbolPdf(d);
if (hayCausas || arb) {
secNum.causas = nSec + 1;
var bc = [sec('Causas del evento', 200)];
if (hayCausas) bc.push(cuadrosCausas(d));
cont.push({ stack: bc });
if (arb) cont.push(arb);
}
var A = letrasArbol(d.arbol);
var meds = (d.inmediatas || []).map(function (m) { return Object.assign({ _inm: true }, m); }).concat(d.medidas || []).filter(function (m) { return s(m.medida); });
var vistas = {}; meds = meds.filter(function (m) { var k = s(m.medida).toLowerCase().replace(/\W+/g, ''); if (vistas[k]) return false; vistas[k] = 1; return true; });
if (meds.length) {
cont.push({ stack: [sec('Medidas correctivas', 110), tablaAzul(['N°', 'Medida', 'Atiende', 'Responsable / firma', 'Plazo', 'Estado'], [20, '*', 52, 108, 58, 56],
meds.map(function (m, i) {
var at = (m.atiende || []).map(function (id) { return A.map[id] ? 'Causa ' + A.map[id] : ''; }).filter(String);
var resp = (m.responsables && m.responsables.length ? m.responsables : s(m.responsable).split(/\s*;\s*|\n/)).filter(String);
var cum = m.estado === 'Cumplida';
return [{ text: String(i + 1), alignment: 'center' }, { text: s(m.medida) }, { text: at.length ? at.join('\n') : 'General', alignment: 'center' },
{ text: resp.length ? resp.join('\n') : 'Por asignar', color: resp.length ? C.tx : C.ro }, { text: m._inm ? 'Inmediato' : (dma(m.plazo) || 'Por definir'), alignment: 'center' },
{ text: cum ? 'Cumplida' + (m.cumplida ? '\n' + dma(m.cumplida) : '') : 'Pendiente', bold: true, color: cum ? C.ve : C.na2, alignment: 'center' }];
}), true)] });
}
var concl = (d.conclusiones || []).filter(function (c) { return c && !vacio(c.x); });
if (concl.length) {
var CC = [C.az, C.ro, C.na, C.az2, C.ve, '#6a1b9a', '#00838f'];
cont.push({ stack: [sec('Conclusiones', 120), { _alto: concl.reduce(function (a, c) { return a + Math.ceil((s(c.x).length + 30) / 105) * 10.5 + 11; }, 0), table: { widths: [22, '*'], dontBreakRows: true, body: concl.map(function (c, i) {
return [{ stack: [{ canvas: [{ type: 'rect', x: 0, y: 0, w: 15, h: 15, r: 2.5, color: CC[i % CC.length] }] }, sobre({ text: String(i + 1), color: '#fff', bold: true, fontSize: 8.5, alignment: 'center' }, 0, -13.2, 15)], fillColor: '#f7f9fd' },
{ text: [{ text: s(c.t) ? s(c.t).replace(/\.?$/, '. ') : '', bold: true }].concat(rico(c.x).text), fontSize: 8.8, fillColor: '#f7f9fd', lineHeight: 1.08 }];
}) }, layout: { hLineWidth: function () { return 0.6; }, vLineWidth: function (i, n) { return i === 1 ? 0 : 0.6; }, hLineColor: function () { return C.borde; }, vLineColor: function () { return C.borde; },
paddingLeft: function (i) { return i ? 2 : 5; }, paddingRight: function () { return 6; }, paddingTop: function () { return 5; }, paddingBottom: function () { return 5; } } },
vacio(d.porConfirmar) ? { text: '' } : { text: [{ text: 'Por confirmar: ', bold: true }, { text: s(d.porConfirmar) }], fontSize: 7.6, color: C.gris, margin: [0, 4, 0, 0] }] });
}
if (!esLK(d) && (s(d.ds44Part) || s(d.ds44Genero) || s(d.ds44Cphs) || s(d.ds44Matriz))) {
var grave = d.gravedad === 'Grave' || d.gravedad === 'Fatal', gen = s((d.trabajador || {}).genero);
cont.push({ stack: [sec('Cumplimiento del DS 44 (art. 71)', 150), kv([
['Metodología', 'Árbol de causas (metodología del organismo administrador).'],
['Participación de los trabajadores', ni(d.ds44Part)],
['Representante de los trabajadores', ni(d.ds44Repr)],
gen ? ['Sexo del trabajador', /^F/i.test(gen) ? 'Mujer' : /^M/i.test(gen) ? 'Hombre' : titulo(gen)] : null,
['Comité Paritario informado el', ni(dma(d.ds44Cphs))],
grave ? ['Sesión extraordinaria del comité', ni(dma(d.ds44CphsExt))] : null,
['Matriz de riesgos revisada', s(d.ds44Matriz) ? s(d.ds44Matriz) + (s(d.ds44MatrizF) ? ' (' + dma(d.ds44MatrizF) + ')' : '') : 'No informado'],
['Enfoque de género', { text: ni(d.ds44Genero), fontSize: 9 }, 'full']]) ] });
}
var parts = (d.participantes || []).filter(function (p) { return s(p.nombre); });
if (!parts.length) parts = [{}, {}];
cont.push({ stack: [sec('Participantes de la investigación', 110), tablaAzul(['N°', 'Nombre', 'RUN', 'Cargo', 'Firma'], [20, 160, 80, 110, '*'],
parts.map(function (p, i) { return [{ text: String(i + 1), alignment: 'center', margin: [0, 10, 0, 10] }, { text: s(p.nombre), margin: [0, 10, 0, 10] },
{ text: rutF(p.run), alignment: 'center', margin: [0, 10, 0, 10] }, { text: frase(p.cargo), margin: [0, 10, 0, 10] }, { text: '' }]; }), true)] });
var fotos = (X.fotos || []).filter(function (f) { return f.data; });
var vids = (X.videos || srv.videos || []);
if (fotos.length || vids.length) {
var bf = [sec('Registro fotográfico' + (vids.length ? ' y videos' : ''), 260)];
fotos.forEach(function (f, i) { f._n = i + 1; });
var i = 0;
while (i < fotos.length) {
var f = fotos[i], ancha = f.w && f.h && f.w > f.h * 1.25;
if (ancha) { bf.push({ _alto: 200, stack: [{ image: f.data, fit: [380, f.w / f.h > 4 ? 90 : 170], alignment: 'center' }, pie(f)], margin: [0, 6, 0, 6], unbreakable: true }); i++; continue; }
var grupo = []; while (i < fotos.length && grupo.length < 3 && !(fotos[i].w > fotos[i].h * 1.25)) grupo.push(fotos[i++]);
bf.push({ _alto: 275, columns: grupo.map(function (g) { return { width: (W - 24) / 3, stack: [{ image: g.data, fit: [(W - 24) / 3, 245], alignment: 'center' }, pie(g)] }; }), columnGap: 12, margin: [0, 6, 0, 6], unbreakable: true });
}
if (vids.length) {
bf.push(subtitulo('Videos (medios de prueba en la carpeta del caso)'));
bf.push({ ul: vids.map(function (v, k) { return { text: [{ text: 'Video ' + (k + 1) + (s(v.nota) ? ' — ' + s(v.nota) : '') + ': ' }, { text: s(v.nombre) || 'ver video', link: v.url, color: C.az2, decoration: 'underline' }], fontSize: 8.6 }; }) });
}
cont.push({ stack: bf });
}
cont.push({ text: 'Registrado por: ' + (s(d.registradoPor) || s(X.usuario)) + (/asesor/i.test(s(d.registradoPor)) || !/Zunino/i.test(s(d.registradoPor)) ? '' : ', Asesor en Prevención de Riesgos') +
' · Documento generado el ' + s(X.generado || '').slice(0, 10) + '.', fontSize: 7.6, color: C.gris, margin: [0, 12, 0, 0] });
return cont;
}
function pie(f) { return { text: [{ text: 'Foto ' + f._n, bold: true }, { text: s(f.nota) ? ' — ' + s(f.nota) : '' }], fontSize: 7.4, color: C.gris, alignment: 'center', margin: [0, 4, 0, 0] }; }
function tablaAzul(cabeza, anchos, filas, cebra) {
var est = 22; filas.forEach(function (r) { var mx = 1; r.forEach(function (c, k) { var w = typeof anchos[k] === 'number' ? anchos[k] : 180, tx = typeof c === 'object' ? JSON.stringify(c.text || c.stack || '') : String(c);
mx = Math.max(mx, Math.ceil(tx.length * 4.4 / Math.max(w - 10, 10))); }); est += mx * 10.5 + 13; });
return { _alto: est, table: { headerRows: 1, widths: anchos, dontBreakRows: true, body: [cabeza.map(function (h) { return { text: h, bold: true, color: '#fff', fillColor: C.az, fontSize: 7.8, alignment: 'center' }; })]
.concat(filas.map(function (r, i) { return r.map(function (c) { c = typeof c === 'object' ? c : { text: s(c) }; c.fontSize = c.fontSize || 8.6; if (cebra && i % 2 === 1 && !c.fillColor) c.fillColor = '#eef3fb'; return c; }); })) },
layout: { hLineWidth: function () { return 0.6; }, vLineWidth: function () { return 0.6; }, hLineColor: function () { return C.borde; }, vLineColor: function () { return C.borde; },
paddingLeft: function () { return 5; }, paddingRight: function () { return 5; }, paddingTop: function (i) { return i ? 6 : 5; }, paddingBottom: function (i) { return i ? 6 : 5; } } };
}
function bloqueDeclaracion(d, X, sec) {
var t = d.trabajador || {}, srv = d._srv || {};
var relato = s(d.declRelato), que = s(d.declQue), sug = s(d.declSugerencia);
if (!relato && !que) { // casos antiguos: separar el texto armado
var dec = s(d.declaracion);
var m1 = dec.match(/^Qué pasó:\s*(.+?)\.?\s*(\n|$)/i); if (m1) { que = m1[1]; dec = dec.replace(m1[0], ''); }
var m3 = dec.match(/Cómo se podría evitar \(opinión del trabajador\):\s*([\s\S]+)$/i); if (m3) { sug = m3[1].trim(); dec = dec.replace(m3[0], ''); }
dec = dec.replace(/^Qué pudo haber pasado:.*$/im, function (x) { que = que ? que + '. ' + x : x; return ''; });
relato = dec.trim();
}
var firma = X.firmaTrab, fechaDecl = dma(d.fechaDeclaracion) || s((firma && firma.fecha) || '').slice(0, 10);
var b = [sec('Declaración del trabajador', 260), kv([['¿Qué labor realizaba?', ni(d.labor, true)], ['¿Trabajo habitual?', ni(siNo(d.habitual))],
['¿Practica algún deporte?', vacio(d.deporte) ? 'No' : s(d.deporte)], ['Fecha de la declaración', fechaDecl ? fechaDecl + (firma ? ' (firma electrónica)' : '') : 'No informada']])];
var caja = [{ text: 'YO, ' + s(t.nombre) + ', DECLARO QUE:', bold: true, fontSize: 9.2, color: C.az, margin: [0, 0, 0, 8] }];
if (que) caja.push({ text: [{ text: 'Qué pasó: ', bold: true }, { text: que.replace(/\.?$/, '.') }], fontSize: 9, margin: [0, 0, 0, 7] });
if (relato) caja.push({ text: '“' + quitaComillas(relato) + '”', italics: true, fontSize: 9, lineHeight: 1.12, margin: [0, 0, 0, 8] });
else caja.push({ text: 'Sin relato registrado.', italics: true, color: C.gris, fontSize: 9, margin: [0, 0, 0, 8] });
var anexoTxt = X.anexos && X.anexos.length ? 'Transcripción literal de la declaración del trabajador. Documento original firmado: Anexo 1.' : 'Transcripción literal de la declaración del trabajador.';
caja.push({ columns: [
{ width: '*', stack: [{ text: 'Declaro que lo informado es verdadero y corresponde a lo que sé de los hechos.', italics: true, fontSize: 7.8, color: '#33435c' },
{ text: anexoTxt, fontSize: 6.6, color: C.gris, margin: [0, 2, 0, 0] }], margin: [0, firma ? 26 : 22, 0, 0] },
{ width: 150, stack: firma && firma.data ? [{ image: firma.data, fit: [118, 42], alignment: 'center' },
{ text: 'Firma electrónica simple (Ley 19.799)', fontSize: 6.6, color: C.ve, alignment: 'center', margin: [0, 2, 0, 0] },
{ text: s(firma.fecha), fontSize: 6.6, color: C.ve, alignment: 'center' }]
: [{ canvas: [{ type: 'line', x1: 10, y1: 38, x2: 140, y2: 38, lineWidth: 0.7, lineColor: '#333' }] }, { text: 'Firma del trabajador', fontSize: 7, color: C.gris, alignment: 'center', margin: [0, 2, 0, 0] }] }] });
if (sug) caja.push({ text: [{ text: 'Cómo se podría evitar (opinión del trabajador): ', bold: true }, { text: sug }], fontSize: 8.8, margin: [0, 8, 0, 0] });
b.push({ margin: [0, 8, 0, 0], table: { widths: ['*'], body: [[{ stack: caja, fillColor: C.decl }]] },
layout: { hLineWidth: function () { return 0.6; }, vLineWidth: function (i) { return i === 0 ? 3 : 0.6; }, hLineColor: function () { return C.borde; },
vLineColor: function (i) { return i === 0 ? C.az : C.borde; }, paddingLeft: function () { return 10; }, paddingRight: function () { return 10; }, paddingTop: function () { return 9; }, paddingBottom: function () { return 9; } } });
var tom = X.firmaTom || {}, nomR = s(tom.nombre || d.entrevistador), carR = s(tom.cargo || d.entrevistadorCargo);
var linea = '____________________';
b.push({ margin: [0, 8, 0, 0], table: { widths: ['*'], body: [[{ fillColor: C.decl, text: [{ text: 'Certificación de quien recibe la declaración. ', bold: true },
{ text: 'Yo, ' }, { text: nomR || linea, bold: !!nomR }, { text: ', cargo ' }, { text: carR || linea, bold: !!carR },
{ text: ', certifico que la declaración anterior fue entregada ante mí por el trabajador ' + s(t.nombre) + ', de la empresa ' }, { text: ni(t.empresa, true), bold: true },
{ text: ', y que se ajusta a los hechos relatados y registrados en este documento.' }], fontSize: 8.8, lineHeight: 1.1 }]] },
layout: { hLineWidth: function () { return 0.6; }, vLineWidth: function () { return 0.6; }, hLineColor: function () { return C.borde; }, vLineColor: function () { return C.borde; },
paddingLeft: function () { return 10; }, paddingRight: function () { return 10; }, paddingTop: function () { return 8; }, paddingBottom: function () { return 8; } } });
b.push({ columns: [{ text: '' }, { width: 230, stack: [
tom.data ? { image: tom.data, fit: [120, 40], alignment: 'center' } : { text: '', margin: [0, 34, 0, 0] },
{ canvas: [{ type: 'line', x1: 0, y1: 2, x2: 230, y2: 2, lineWidth: 0.7, lineColor: '#333' }] },
{ text: nomR && tom.data ? nomR + (carR ? ' — ' + carR : '') : 'Nombre y firma de quien recibe la declaración', fontSize: 7, color: C.gris, alignment: 'center', margin: [0, 3, 0, 0] }] }], margin: [0, 6, 0, 0] });
return { stack: b, unbreakable: true, _alto: 330 + Math.ceil((relato.length + que.length + sug.length) / 95) * 11 };
}
function lineaTiempo(d) {
var txt = s(d.descripcion);
if (!txt) return null;
var p = { a: '', d: '', s: '' }, m = txt.split(/\n?\s*(ANTES|DURANTE|DESPU[ÉE]S)\s*(?:\([^)]*\))?\s*:\s*/i);
if (m.length > 1) { for (var i = 1; i < m.length; i += 2) { var k = /^A/i.test(m[i]) ? 'a' : /^DU/i.test(m[i]) ? 'd' : 's'; p[k] = (p[k] ? p[k] + '\n' : '') + s(m[i + 1]); } }
else p.d = txt;
var col = [[C.az2, '#ebf0ec', 'ANTES', p.a], [C.na, '#fef4ea', 'DURANTE', p.d], [C.ve, '#edf7ee', 'DESPUÉS', p.s]];
var cw = W / 3, cs = [];
cs.push({ type: 'line', x1: cw / 2, y1: 16, x2: W - cw / 2, y2: 16, lineWidth: 1.6, lineColor: '#9fb0cc' });
col.forEach(function (c, i) { var x = cw * i + cw / 2; cs.push({ type: 'ellipse', x: x, y: 16, r1: 8, r2: 8, color: '#fff', lineColor: c[0], lineWidth: 2.2 }, { type: 'ellipse', x: x, y: 16, r1: 3.6, r2: 3.6, color: c[0] }); });
var cab = { columns: col.map(function (c) { return { width: cw, text: c[2], bold: true, color: c[0], fontSize: 7.6, alignment: 'center' }; }) };
var cuerpo = col.map(function (c, i) {
var ps = parrafos(c[3]); return { fillColor: c[1], stack: ps.length ? ps.map(function (x) { return rico(x, { fontSize: 8.8, margin: [0, 0, 0, 7], lineHeight: 1.08 }); }) : [{ text: 'No informado', color: C.gris, fontSize: 8.8 }],
border: [true, true, true, true], borderColor: [c[0], c[0], c[0], c[0]] };
});
var mx = Math.max(p.a.length, p.d.length, p.s.length);
return { _alto: 70 + Math.ceil(mx / 30) * 10.5, stack: [cab, { canvas: cs, margin: [0, 1, 0, 0] }, { margin: [0, 4, 0, 0], table: { widths: ['*', '*', '*'], body: [cuerpo] },
layout: { hLineWidth: function () { return 1; }, vLineWidth: function () { return 1; }, paddingLeft: function () { return 7; }, paddingRight: function () { return 7; }, paddingTop: function () { return 7; }, paddingBottom: function () { return 2; } } }],
unbreakable: true };
}
function cuadrosCausas(d) {
var X4 = [['CAUSAS INMEDIATAS — ACCIONES INSEGURAS', d.accInseguras, C.ro, '#fdecea'], ['CAUSAS INMEDIATAS — CONDICIONES INSEGURAS', d.condInseguras, C.na, '#fef4ea'],
['CAUSAS BÁSICAS — FACTORES PERSONALES', d.factPersonales, C.az2, '#ebf0ec'], ['CAUSAS BÁSICAS — FACTORES DEL TRABAJO', d.factTrabajo, C.az, '#ebf0ec']];
var cab = function (x) { return { text: x[0], bold: true, color: '#fff', fontSize: 7.6, fillColor: x[2], border: [true, true, true, false], borderColor: [x[2], x[2], x[2], x[2]], margin: [2, 2, 0, 2] }; };
var cue = function (x) { var v = vacio(x[1]) ? { text: 'Sin causas identificadas en esta categoría.', color: C.gris, italics: true } : viñetas(x[1]);
v.fontSize = 8.8; v.fillColor = x[3]; v.border = [true, false, true, true]; v.borderColor = [x[2], x[2], x[2], x[2]]; v.margin = [2, 3, 0, 3]; return v; };
var sp = { text: '', border: [false, false, false, false] };
var fila = function (a, b) { return [[cab(a), sp, cab(b)], [cue(a), sp, cue(b)]]; };
return { stack: [0, 2].map(function (k) { return { margin: [0, k ? 9 : 2, 0, 0], table: { widths: ['*', 10, '*'], dontBreakRows: true, body: fila(X4[k], X4[k + 1]) },
layout: { hLineWidth: function () { return 0.8; }, vLineWidth: function () { return 0.8; }, paddingLeft: function () { return 6; }, paddingRight: function () { return 6; }, paddingTop: function () { return 4; }, paddingBottom: function () { return 4; } } }; }), unbreakable: true };
}
function sinUnb(n) { if (!n || typeof n !== 'object') return; if (Array.isArray(n)) { n.forEach(sinUnb); return; }
delete n.unbreakable; ['stack', 'columns', 'ul', 'ol'].forEach(function (k) { if (n[k]) sinUnb(n[k]); });
if (n.table && n.table.body) n.table.body.forEach(function (r) { r.forEach(sinUnb); }); }
function plano(cont) {
var out = [];
cont.forEach(function (n) {
if (!n || typeof n !== 'object') return;
var tieneSec = n.stack && n.stack[0] && n.stack[0].esSec;
if (n.unbreakable && n._alto != null && n._alto > 690) n.unbreakable = false;   // más alto que una página: se deja cortar
if (n.unbreakable) { var u = true; sinUnb(n.stack || n.columns || []); if (n.table) sinUnb(n); n.unbreakable = u;
if (tieneSec) delete n.stack[0].id; out.push(n); return; }
if (tieneSec) { // el título va siempre pegado a lo primero que sigue (sin títulos huérfanos)
var resto = n.stack.slice(1), prim = resto.shift(), sc = n.stack[0]; delete sc.id;
var g = { stack: [sc, prim] }, alto = prim && prim._alto != null ? prim._alto : 300;
sinUnb(g.stack); if (alto < 640) g.unbreakable = true; out.push(g);
resto.forEach(function (r) { var u = !!r.unbreakable && !(r._alto > 690); sinUnb(r); if (u) r.unbreakable = true; out.push(r); }); return; }
var u2 = !!n.unbreakable; sinUnb(n); if (u2) n.unbreakable = true; out.push(n);
});
return out;
}
function docDef(d, X, nAnexo, anexosInfo) {
var cont = plano(construir(d, X));
(anexosInfo || []).forEach(function (a, ia) {
for (var p = 0; p < a.paginas; p++) cont.push({ text: '', pageBreak: 'before', anexo: true });
});
var total = function (pc) { return pc; };
var nAx = (anexosInfo || []).reduce(function (s, a) { return s + a.paginas; }, 0);
var mapaAnexo = function (pagina, pc) { // devuelve {n, de, titulo, pie} si la página es de anexo
var ini = pc - nAx; if (pagina <= ini) return null; var k = pagina - ini;
for (var i = 0; i < anexosInfo.length; i++) { if (k <= anexosInfo[i].paginas) return { num: i + 1, p: k, de: anexosInfo[i].paginas, t: anexosInfo[i].titulo, pie: anexosInfo[i].pie }; k -= anexosInfo[i].paginas; }
return null;
};
var asesor = s(X.asesor) || 'Daniel Zunino Urrutia — Asesor en Prevención de Riesgos (Reg. BB/P-226)';
return {
pageSize: 'A4', pageMargins: [45, 40, 45, 52],
info: { title: 'Reporte e Investigación de Evento — Caso ' + s(d.id), author: asesor.split(' — ')[0] + ' — Integra Prevención SpA', subject: (d.tipos || []).join(' + '), creator: 'Portal Integra Prevención' },
defaultStyle: { font: 'Lato', fontSize: 9, color: C.tx, lineHeight: 1.05 },
background: function (pagina, tam) {
var a = mapaAnexo(pagina, X._pc || 0);
var fondo = [{ canvas: [{ type: 'rect', x: 0, y: 0, w: tam.width, h: 11, color: C.az }, { type: 'rect', x: 0, y: 0, w: 108, h: 11, color: C.na }] }];
if (a) { var txt = 'ANEXO ' + a.num + ' — ' + a.t + (a.de > 1 ? ' (' + a.p + '/' + a.de + ')' : ''), w = (MED ? MED(txt, 7.4, true) : txt.length * 4) + 34;
fondo.push({ absolutePosition: { x: tam.width - 45 - w, y: 18 }, columns: [{ width: w, stack: [{ canvas: [{ type: 'rect', x: 0, y: 0, w: w, h: 17, r: 5, color: C.na }] },
sobre({ text: txt, color: '#fff', bold: true, fontSize: 7.4, alignment: 'center' }, 0, -13.2, w)] }] }); }
return fondo;
},
footer: function (pagina, pc) {
var a = mapaAnexo(pagina, pc);
return { margin: [45, 14, 45, 0], stack: [{ canvas: [{ type: 'line', x1: 0, y1: 0, x2: W, y2: 0, lineWidth: 0.6, lineColor: '#b9c6dc' }] },
{ columns: [{ text: a ? s(a.pie) + ' · Integra Prevención SpA' : asesor + ' · Integra Prevención SpA', fontSize: 6.8, color: C.gris },
{ text: 'Caso N° ' + s(d.id) + ' · Página ' + pagina + ' de ' + pc, fontSize: 6.8, color: C.gris, alignment: 'right', width: 150 }], margin: [0, 6, 0, 0] }] };
},
content: cont
};
}
function b64aBytes(b) { var bin = atob(b), u = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u; }
async function generar(d, X, libs) {
libs = libs || {};
var pdfMake = libs.pdfMake || root.pdfMake, PDFLib = libs.PDFLib || root.PDFLib;
MED = libs.medidor || MED;
var anexos = [];
for (var i = 0; i < (X.anexos || []).length; i++) {
var a = X.anexos[i];
try { var bytes = a.bytes || b64aBytes(a.b64); var doc = await PDFLib.PDFDocument.load(bytes, { ignoreEncryption: true });
anexos.push({ titulo: a.titulo, pie: a.pie, paginas: doc.getPageCount(), doc: doc, bytes: bytes }); } catch (e) { console.warn('anexo', e); }
}
X.anexos = anexos;
var dd = docDef(d, X, 0, anexos);
var buf = await new Promise(function (ok, ko) { try { pdfMake.createPdf(dd, null, libs.fuentes).getBuffer(function (b) { ok(b); }); } catch (e) { ko(e); } });
var base = await PDFLib.PDFDocument.load(buf);
var pc = base.getPageCount();
if (anexos.length) {
X._pc = pc; dd = docDef(d, X, 0, anexos);
buf = await new Promise(function (ok) { pdfMake.createPdf(dd, null, libs.fuentes).getBuffer(function (b) { ok(b); }); });
base = await PDFLib.PDFDocument.load(buf); pc = base.getPageCount();
var nAx = anexos.reduce(function (s, a) { return s + a.paginas; }, 0), pag = pc - nAx;
for (var k = 0; k < anexos.length; k++) {
var orig = anexos[k].doc;
for (var j = 0; j < anexos[k].paginas; j++) {
var emb = await base.embedPage(orig.getPage(j)), dest = base.getPage(pag++);
var Wp = dest.getWidth(), Hp = dest.getHeight(), ow = emb.width, oh = emb.height;
var esc = Math.min((Wp - 70) / ow, (Hp - 48 - 58) / oh);
dest.drawPage(emb, { x: (Wp - ow * esc) / 2, y: Hp - 44 - oh * esc, width: ow * esc, height: oh * esc });
}
}
}
base.setTitle('Reporte e Investigación de Evento — Caso ' + s(d.id));
return await base.save();
}
function nombreArchivo(d) {
var p = titulo(s((d.trabajador || {}).nombre)).split(' ').filter(String);
var r = p.length >= 4 ? [p[0], p[2]] : p.length === 3 ? [p[0], p[1]] : p;
var base = esLK(d) ? 'Informe Ley Karin ' + s(d.id) : 'Informe ' + r.join(' ');
return (base + ' ' + dma(d.fechaDMA || d.fecha)).replace(/[\/\\:*?"<>|_]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 110) + '.pdf';
}
root.Informe = { generar: generar, docDef: docDef, nombreArchivo: nombreArchivo, letrasArbol: letrasArbol, setMedidor: function (f) { MED = f; } };
})(typeof window !== 'undefined' ? window : global);
