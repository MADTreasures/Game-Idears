// Monster pixel art, Erweiterung 3 Gruppe B: Geist- und Psycho-Monster samt Entwicklungen (build-time asset module).
// Exports { sprites: { key: {w,h,px:[rows]} } } – chars: '.' transparent, '0' lightest .. '3' darkest.
// Gleicher Stil und gleiche Werkzeuge wie art_mon.js (Ebenen-Maler: Formen -> Schattierung -> Kontur,
// danach von Hand gesetzte ASCII-Patches für Gesichter und Details).
//   glaziel (Eis, aus Frostel), lakengraf (Geist, aus Spukel), geniux (Psycho, aus Hirnix), wuergon (Gift, aus Schlinger),
//   socki (Geist) -> sockrates (Geist/Psycho), kissi (Psycho) -> albtraum (Psycho/Geist)
'use strict';
const { G, L, ell, poly, stroke, bez, line, mark, patch, rect, dither, put, at } = require('./art_mon.js')._tools;
const sprites = {};
function A(key, rows) { const w = Math.max(...rows.map(r => r.length)); sprites[key] = { w, h: rows.length, px: rows.map(r => r.replace(/ /g, '.').padEnd(w, '.')) }; }
function S(key, w, h, draw) { const g = G(w, h); draw(g); sprites[key] = { w, h, px: g.map(r => r.join('')) }; }

// ---------- gemeinsame Bausteine ----------
const EYE_BIG = [' 333 ', '30033', '30033', '33333', '33333', ' 333 '];
const EYE_MID = [' 33 ', '3003', '3033', '3333', ' 33 '];
const SPARK_L = ['  3  ', ' 303 ', '30003', ' 303 ', '  3  '];
const SPARK_S = [' 3 ', '303', ' 3 '];
const BOLT = ['  33', ' 33 ', '3333', ' 33 ', '33  '];          // kleiner Gedankenblitz
const BOLT_R = BOLT.map(r => r.split('').reverse().join(''));
// Kurve nur auf bereits gefüllten Pixeln nachziehen (Falten, Muster)
function mcurve(g, pts, c) { for (let i = 1; i < pts.length; i++) mark(g, pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c); }
// freie Linie entlang einer Punktliste
function pline(g, pts, c) { for (let i = 1; i < pts.length; i++) line(g, pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c); }
// einzelne Punkte nur auf gefüllten, nicht-Kontur-Pixeln setzen
function fleck(g, pts, c) { pts.forEach(p => { const k = at(g, p[0], p[1]); if (k !== '.' && k !== '3') put(g, p[0], p[1], c); }); }
// Querstreifen: alle gefüllten Pixel einer Zeile/Spalte im Bereich umfärben (nur Ton 0/1, Kontur bleibt)
function hband(g, y0, y1, x0, x1, c) { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const k = at(g, x, y); if (k === '0' || k === '1') put(g, x, y, c); } }
function hirnFalten(g, list, w) { for (const pts of list) { mcurve(g, pts, '2'); mcurve(g, pts.map(p => [w - p[0], p[1]]), '2'); } }

// =====================================================================
//  FRONT SPRITES 40x40
// =====================================================================

// 1 GLAZIEL – elegantes Schneewiesel mit Eiszapfen-Mähne und Kristallschweif
S('mon_glaziel_front', 40, 40, g => {
  // Kristallschweif rechts: der Schweif schwingt nach oben, die Spitze ist ein Eiskristall
  L(g, t => stroke(t, bez([24, 34], [36, 38], [35, 27]), 2.2, 1.4, '0'), { sh: 1 });
  L(g, t => { poly(t, [[35, 10], [39, 19], [35, 28], [31, 19]], '0'); poly(t, [[35, 14], [37, 19], [35, 24], [33, 19]], '1'); }, { noShade: true });
  mark(g, 35, 11, 35, 27, '2'); mark(g, 32, 19, 38, 19, '2');
  // Hinterpfoten
  L(g, t => ell(t, 14, 37.2, 4.2, 1.9, '0')); L(g, t => ell(t, 25, 37.2, 4.2, 1.9, '0'));
  // Eiszapfen-Mähne hinter Kopf und Hals (dunkler als das Fell, helle Lichtkante)
  L(g, t => { poly(t, [[16, 8], [26, 1], [22, 11]], '1'); poly(t, [[19, 11], [29, 7], [23, 15]], '1'); poly(t, [[21, 15], [29, 14], [24, 20]], '1'); poly(t, [[22, 20], [28, 22], [24, 25]], '1'); }, { sh: 0, hl: 1 });
  // schlanker, aufgerichteter Körper
  L(g, t => { stroke(t, bez([12, 16], [20, 20], [18, 32], 14), 4.4, 5.6, '0'); ell(t, 19.5, 33, 7, 4.2, '0'); }, { sh: 2 });
  mcurve(g, bez([13, 22], [16, 27], [14, 34], 8), '1');
  // Vorderpfoten vor der Brust
  L(g, t => stroke(t, [[12, 23], [9, 28]], 1.7, 1.5, '0')); L(g, t => stroke(t, [[17, 25], [15, 30]], 1.7, 1.5, '0'));
  // Ohren und Kopf
  L(g, t => poly(t, [[6, 8], [5, 0], [11, 6]], '0'), { sh: 1 }); mark(g, 7, 3, 8, 6, '1');
  L(g, t => poly(t, [[13, 6], [17, 0], [18, 8]], '0'), { sh: 1 }); mark(g, 16, 3, 16, 6, '1');
  L(g, t => { ell(t, 12, 12, 8, 6.2, '0'); ell(t, 6, 15, 4.2, 3.2, '0'); }, { sh: 2 });
  // elegante Mandelaugen, Nase, feines Lächeln, Stirnkristall
  patch(g, 7, 9, [' 3333', '30033', ' 3333', '  33 ']); patch(g, 14, 9, ['3333 ', '30033', '33333', ' 33  ']);
  patch(g, 2, 14, ['33', '33']); patch(g, 4, 17, ['3    ', ' 3333']);
  patch(g, 11, 6, [' 3 ', '313', ' 3 ']);
  put(g, 10, 15, '1'); put(g, 11, 16, '1');
  patch(g, 0, 3, SPARK_S); patch(g, 30, 1, SPARK_L); patch(g, 36, 31, SPARK_S); put(g, 3, 24, '3'); put(g, 30, 30, '3');
});

// 2 LAKENGRAF – Bettlaken-Gespenst als Graf: Krone, hoher Kragen, Umhang, überheblicher Blick
S('mon_lakengraf_front', 40, 40, g => {
  // Umhang (dunkel) hinter dem Laken
  L(g, t => poly(t, [[6, 18], [2, 30], [1, 38], [8, 36], [14, 39], [20, 37], [26, 39], [32, 36], [39, 38], [38, 30], [34, 18]], '2'), { noShade: true });
  // hoher Stehkragen
  L(g, t => { poly(t, [[8, 22], [3, 7], [14, 17]], '2'); poly(t, [[8, 20], [5, 11], [12, 17]], '1'); }, { noShade: true });
  L(g, t => { poly(t, [[32, 22], [37, 7], [26, 17]], '2'); poly(t, [[32, 20], [35, 11], [28, 17]], '1'); }, { noShade: true });
  // Laken: Kopf und Körper mit gezacktem Saum
  L(g, t => {
    ell(t, 20, 15, 9.5, 9.5, '0');
    poly(t, [[10.5, 15], [9, 29], [10, 35], [13, 31], [16, 36], [20, 32], [24, 36], [27, 31], [30, 35], [31, 29], [29.5, 15]], '0');
  }, { sh: 2, hl: 0 });
  mcurve(g, [[13, 27], [12, 31]], '1'); mcurve(g, [[20, 28], [20, 31]], '1'); mcurve(g, [[27, 27], [28, 31]], '1');
  // Händchen, die den Umhang raffen
  L(g, t => ell(t, 7.5, 27, 3, 3.3, '0'), { hl: 0 }); L(g, t => ell(t, 32.5, 27, 3, 3.3, '0'), { hl: 0 });
  // Brosche am Kragen
  patch(g, 18, 24, [' 333 ', '32023', ' 333 ']);
  mark(g, 11, 24, 17, 25, '2'); mark(g, 23, 25, 29, 24, '2');
  // Krone
  L(g, t => poly(t, [[13, 8], [12, 0], [16, 4], [20, 0], [24, 4], [28, 0], [27, 8]], '1'), { noShade: true });
  hband(g, 6, 7, 13, 27, '0'); put(g, 16, 6, '2'); put(g, 20, 6, '2'); put(g, 24, 6, '2');
  put(g, 12, 0, '0'); put(g, 20, 0, '0'); put(g, 28, 0, '0');
  // überheblicher Blick: halb geschlossene Lider, hochgezogene Braue, schiefes Lächeln
  patch(g, 12, 13, ['33333', '30033', ' 333 ']); patch(g, 23, 13, ['33333', '33003', ' 333 ']);
  line(g, 12, 10, 16, 11, '3'); line(g, 23, 10, 27, 8, '3');
  patch(g, 16, 19, ['3      ', ' 333333', '      3']);
});

// 3 GENIUX – riesiges Gehirn, winziger Körper, Brille, schwebt, Gedankenblitze
S('mon_geniux_front', 40, 40, g => {
  patch(g, 0, 20, BOLT); patch(g, 36, 21, BOLT_R); patch(g, 1, 0, SPARK_S); patch(g, 36, 0, SPARK_S);
  // dünne Beinchen und Ärmchen (baumeln)
  L(g, t => { stroke(t, [[17.5, 35], [16.5, 38]], 0.9, 0.9, '1'); stroke(t, [[22.5, 35], [23.5, 38]], 0.9, 0.9, '1'); });
  L(g, t => { stroke(t, [[16, 32], [12, 34]], 0.9, 0.9, '1'); stroke(t, [[24, 32], [28, 30]], 0.9, 0.9, '1'); });
  // winziger Körper
  L(g, t => ell(t, 20, 33, 3.6, 3.2, '1'), { sh: 1 });
  // Gesicht unter dem Gehirn
  L(g, t => ell(t, 20, 25, 9, 5.6, '0'), { sh: 1 });
  // riesiges Gehirn
  L(g, t => {
    ell(t, 20, 12, 18, 9.5, '1');
    ell(t, 6, 8.5, 5.5, 5.2, '1'); ell(t, 13.5, 4.8, 6, 4.8, '1'); ell(t, 26.5, 4.8, 6, 4.8, '1'); ell(t, 34, 8.5, 5.5, 5.2, '1');
    ell(t, 3.4, 15, 3.6, 4.8, '1'); ell(t, 36.6, 15, 3.6, 4.8, '1');
    rect(t, 0, 21, 39, 39, '.');
  }, { sh: 2 });
  mark(g, 20, 1, 20, 20, '2');
  hirnFalten(g, [
    bez([1, 15], [3, 9], [7, 12], 6), bez([7, 12], [11, 14], [9, 19], 6),
    bez([7, 4], [6, 9], [11, 9], 6), bez([11, 9], [16, 9], [15, 15], 6), [[15, 15], [13, 19]],
    bez([13, 1], [12, 5], [16, 6], 5), [[4, 18], [6, 19]], [[17, 11], [20, 12]], [[17, 17], [20, 18]], [[3, 6], [5, 8]],
  ], 40);
  fleck(g, [[5, 5], [6, 5], [12, 2], [13, 2], [25, 2], [26, 2], [33, 5]], '0');
  // runde Brille mit Bügel, kleine wache Pupillen, Mund
  patch(g, 11, 21, [' 3333 ', '300003', '300303', '300003', ' 3333 ']);
  patch(g, 23, 21, [' 3333 ', '300003', '303003', '300003', ' 3333 ']);
  patch(g, 17, 23, ['333333']); line(g, 9, 23, 11, 23, '3'); line(g, 29, 23, 31, 23, '3');
  patch(g, 18, 28, ['3333']);
});

// 4 WUERGON – aufgerichtete Würgeschlange mit Haube und Giftzähnen, dicker geringelter Körper
S('mon_wuergon_front', 40, 40, g => {
  // Schwanzspitze rechts
  L(g, t => stroke(t, bez([31, 33], [39, 33], [37, 24]), 2.2, 0.8, '1', { band: { c: '2', every: 4, w: 2 } }));
  // Windungen (unten breit, darüber schmaler)
  L(g, t => ell(t, 20, 34.5, 17, 4.6, '1'), { sh: 1 });
  L(g, t => ell(t, 20, 29, 13, 4.2, '1'), { sh: 1 });
  for (let x = 5; x <= 35; x += 6) { mark(g, x, 31, x + 1, 38, '2'); mark(g, x + 1, 31, x + 2, 38, '2'); }
  for (let x = 9; x <= 31; x += 6) { mark(g, x, 25, x + 1, 32, '2'); mark(g, x + 1, 25, x + 2, 32, '2'); }
  // dicker Hals
  L(g, t => stroke(t, [[20, 27], [20, 14]], 5.2, 5.2, '1', { band: { c: '2', every: 5, w: 2 } }), { sh: 1 });
  L(g, t => stroke(t, [[20, 27], [20, 16]], 2.6, 2.6, '0'), { noShade: true, ol: false });
  for (let y = 18; y <= 26; y += 2) mark(g, 18, y, 22, y, '1');
  // gespreizte Haube
  L(g, t => { ell(t, 20, 12, 15.5, 9.5, '1'); ell(t, 20, 13, 10.5, 7.2, '0'); }, { sh: 2 });
  mcurve(g, bez([7, 9], [5, 13], [8, 18], 8), '2'); mcurve(g, bez([33, 9], [35, 13], [32, 18], 8), '2');
  patch(g, 8, 11, ['33', '33']); patch(g, 30, 11, ['33', '33']);
  // Kopf mit zornigen Augen
  L(g, t => ell(t, 20, 9, 7.2, 6.6, '1'), { sh: 1 });
  patch(g, 14, 5, ['33    ', '3003  ', ' 3033 ', '  333 ']); patch(g, 21, 5, ['    33', '  3003', ' 3303 ', ' 333  ']);
  put(g, 19, 9, '3'); put(g, 21, 9, '3');
  // aufgerissenes Maul mit Giftzähnen und gespaltener Zunge
  patch(g, 15, 11, ['3333333333', '3033333303', '3033333303', ' 30333303 ', '  333333  ']);
  pline(g, [[20, 15], [20, 19]], '3'); put(g, 19, 20, '3'); put(g, 21, 20, '3'); put(g, 18, 21, '3'); put(g, 22, 21, '3');
  // Gifttropfen
  patch(g, 16, 16, ['3', '3']); put(g, 24, 17, '3');
});

// 5 SOCKI – verlorene Ringelsocke als kleines Gespenst (Loch an der Ferse)
S('mon_socki_front', 40, 40, g => {
  // Schwebe-Spuren und Funkeln
  patch(g, 3, 5, SPARK_S); patch(g, 33, 17, SPARK_S); put(g, 31, 6, '3'); put(g, 2, 21, '3');
  pline(g, [[12, 38], [16, 38]], '3'); pline(g, [[20, 39], [26, 39]], '3'); pline(g, [[29, 37], [31, 37]], '3');
  // Socke: Schaft (oben) und Fuss (nach links)
  L(g, t => {
    stroke(t, [[23, 9], [23, 24], [20, 29], [10, 30]], 6.6, 5.6, '0');
    rect(t, 15, 3, 31, 8, '0');
  }, { sh: 2 });
  // Bündchen mit Rippen
  hband(g, 4, 8, 15, 31, '1'); for (let x = 16; x <= 30; x += 2) mark(g, x, 4, x, 8, '2');
  // Ringel am Schaft und am Fuss
  hband(g, 19, 20, 16, 30, '2'); hband(g, 23, 24, 16, 30, '2');
  for (const x of [17, 18, 12, 13]) mark(g, x, 23, x, 36, '2');
  // dunkle Zehenkappe
  for (let y = 23; y <= 36; y++) for (let x = 2; x <= 8; x++) { const k = at(g, x, y); if (k === '0' || k === '1') put(g, x, y, '1'); }
  // Ferse mit Loch
  L(g, t => ell(t, 27, 28.5, 3.4, 3.4, '1'), { sh: 0, hl: 0 });
  patch(g, 26, 27, ['33', '33', '33']); put(g, 28, 28, '3'); put(g, 25, 29, '2');
  // loser Faden am Loch
  pline(g, [[30, 30], [32, 32], [31, 34]], '3');
  // Gesicht
  patch(g, 17, 11, EYE_MID); patch(g, 24, 11, EYE_MID);
  patch(g, 20, 16, ['3   3', ' 333 ']);
  fleck(g, [[16, 15], [17, 15], [28, 15], [29, 15]], '1');
});

// 6 SOCKRATES – Philosophen-Socke: weisser Bart, Lorbeerkranz, Toga, nachdenklich erhobener Zeh
S('mon_sockrates_front', 40, 40, g => {
  patch(g, 34, 2, SPARK_S); put(g, 2, 3, '3'); put(g, 36, 30, '3');
  // erhobener "Finger": schmaler Zipfel der Toga mit Zeigezeh
  L(g, t => stroke(t, [[30, 25], [34, 17], [34, 9]], 2.2, 1.5, '0'), { sh: 1 });
  put(g, 34, 8, '0'); mark(g, 33, 12, 35, 12, '1');
  // Schaft als Körper (geringelt)
  L(g, t => stroke(t, [[21, 38], [21, 20]], 7.4, 6.6, '0'), { sh: 2 });
  hband(g, 34, 35, 13, 29, '2');
  // Toga: schräg über die Schulter gelegt
  L(g, t => {
    poly(t, [[12, 22], [19, 19], [30, 26], [32, 39], [10, 39]], '1');
    poly(t, [[12, 22], [16, 17], [22, 16], [31, 24], [30, 27], [19, 20]], '0');
  }, { sh: 1 });
  mcurve(g, [[16, 24], [14, 38]], '2'); mcurve(g, [[21, 25], [20, 38]], '2'); mcurve(g, [[26, 27], [27, 38]], '2');
  // Fuss als Kopf (nach links), dunkle Zehenkappe als Nase
  L(g, t => stroke(t, [[25, 12], [11, 12]], 6.4, 5.4, '0'), { sh: 2 });
  for (let y = 6; y <= 18; y++) for (let x = 3; x <= 9; x++) { const k = at(g, x, y); if (k === '0' || k === '1') put(g, x, y, '1'); }
  // gestopftes Loch an der Ferse (Hinterkopf)
  patch(g, 28, 13, ['3 3', ' 3 ', '3 3']);
  // Lorbeerkranz
  L(g, t => { for (let i = 0; i < 6; i++) ell(t, 10 + i * 3.6, 5 - Math.sin(i / 5 * Math.PI) * 1.5, 1.5, 1.1, '1'); }, { noShade: true });
  for (let i = 0; i < 6; i++) put(g, Math.round(10 + i * 3.6), Math.round(5 - Math.sin(i / 5 * Math.PI) * 1.5), '0');
  // buschige Braue und weises, halb geschlossenes Auge
  patch(g, 11, 8, ['33333 ', ' 00003']); patch(g, 12, 10, ['3333', '3003', ' 33 ']);
  // weisser Rauschebart
  L(g, t => { ell(t, 11, 19, 5.2, 4.2, '0'); ell(t, 7, 17.5, 3, 3, '0'); ell(t, 15, 21, 3.4, 3.6, '0'); ell(t, 11, 24, 2.6, 3, '0'); }, { noShade: true });
  mcurve(g, [[9, 17], [9, 21]], '1'); mcurve(g, [[12, 18], [12, 25]], '1'); mcurve(g, [[15, 19], [15, 23]], '1');
  patch(g, 7, 15, ['33333']);
});

// 7 KISSI – verschlafenes kleines Kissen mit Zipfeln, Schlafmütze, halb geschlossenen Augen
S('mon_kissi_front', 40, 40, g => {
  // Zzz
  patch(g, 1, 1, ['3333', '  3 ', ' 3  ', '3333']); patch(g, 7, 6, ['333', ' 3 ', '333']);
  // Kissen mit vier Zipfeln
  L(g, t => poly(t, [[5, 13], [12, 15], [20, 14], [28, 15], [35, 13], [33, 20], [34, 26], [33, 32], [36, 39], [28, 36.5], [20, 37.5], [12, 36.5], [4, 39], [7, 32], [6, 26], [7, 20]], '0'), { sh: 2 });
  // seitliche Zipfel als Ärmchen
  L(g, t => poly(t, [[7, 23], [1, 27], [7, 29]], '0'), { sh: 1 }); L(g, t => poly(t, [[33, 23], [39, 27], [33, 29]], '0'), { sh: 1 });
  // Kissenbezug: Pünktchen und Naht
  fleck(g, [[11, 19], [29, 20], [10, 31], [30, 31], [20, 33], [15, 34], [25, 34]], '1');
  mcurve(g, [[9, 16], [12, 17], [20, 16], [28, 17], [31, 16]], '1');
  // Schlafmütze mit Bommel (hängt nach rechts)
  L(g, t => { poly(t, [[11, 15], [13, 7], [20, 2], [29, 3], [35, 8], [36, 13], [31, 9], [27, 9], [28, 15]], '1'); }, { sh: 1 });
  mcurve(g, [[15, 8], [18, 13]], '2'); mcurve(g, [[20, 4], [23, 12]], '2'); mcurve(g, [[26, 4], [28, 9]], '2');
  L(g, t => stroke(t, [[11, 15], [28, 15]], 1.6, 1.6, '0'), { noShade: true });
  L(g, t => ell(t, 36, 15.5, 2.6, 2.6, '0'), { noShade: true });
  // halb geschlossene Augen, Gähn-Mund, rosa Bäckchen
  patch(g, 11, 22, ['333333', '300333', ' 3333 ']); patch(g, 23, 22, ['333333', '333003', ' 3333 ']);
  patch(g, 18, 28, [' 33 ', '3223', ' 33 ']);
  fleck(g, [[10, 27], [11, 27], [28, 27], [29, 27]], '1');
});

// 8 ALBTRAUM – zerrissenes dunkles Kissen, aus dem Traumwolken quellen; leuchtende Augen, Hörnchen
S('mon_albtraum_front', 40, 40, g => {
  // herumfliegende Federn
  patch(g, 0, 22, [' 33 ', '3003', ' 303', '  33']); patch(g, 35, 30, ['33  ', '303 ', ' 303', '  33']); put(g, 37, 20, '3'); put(g, 2, 33, '3');
  // dunkle Traumwolken (quellen oben aus dem Riss)
  L(g, t => {
    ell(t, 20, 8, 9, 6.5, '1'); ell(t, 11, 10, 6, 5, '1'); ell(t, 29, 10, 6, 5, '1');
    ell(t, 15, 4.5, 5, 4, '1'); ell(t, 25, 4.5, 5, 4, '1'); ell(t, 6, 13, 3.6, 3.2, '1'); ell(t, 34, 13, 3.6, 3.2, '1');
  }, { sh: 2 });
  mcurve(g, bez([9, 9], [12, 6], [15, 9], 6), '2'); mcurve(g, bez([18, 5], [21, 2], [24, 6], 6), '2'); mcurve(g, bez([26, 10], [29, 7], [32, 10], 6), '2');
  mcurve(g, bez([14, 12], [17, 10], [20, 13], 6), '2');
  // dunkles Kissen mit Zipfeln
  L(g, t => poly(t, [[4, 18], [11, 20], [15, 18], [18, 21], [21, 17], [24, 21], [27, 18], [30, 20], [36, 18], [34, 24], [35, 29], [34, 34], [37, 39], [29, 37], [20, 38], [11, 37], [3, 39], [6, 34], [5, 29], [6, 24]], '2'), { sh: 0, hl: 1 });
  // Hörnchen an den oberen Zipfeln
  L(g, t => poly(t, [[5, 20], [1, 11], [9, 19]], '0'), { sh: 1 }); L(g, t => poly(t, [[35, 20], [39, 11], [31, 19]], '0'), { sh: 1 });
  // Flicken und Naht
  patch(g, 26, 31, ['33333', '31113', '31113', '33333']); put(g, 25, 32, '3'); put(g, 31, 33, '3');
  pline(g, [[9, 33], [14, 34]], '3'); put(g, 10, 32, '3'); put(g, 12, 35, '3'); put(g, 13, 33, '3');
  // leuchtende, schräge Augen
  patch(g, 9, 23, ['3333   ', '300033 ', '3000003', ' 300003', '  3333 ']); patch(g, 24, 23, ['   3333', ' 330003', '3000003', '300003 ', ' 3333  ']);
  // Zackengrinsen
  patch(g, 13, 30, ['33333333333333', '30303030303030', '03030303030303', '33333333333333'].map(r => r.substr(0, 12)));
});

// =====================================================================
//  BACK SPRITES 28x28
// =====================================================================

S('mon_glaziel_back', 28, 28, g => {
  // Kristallschweif links
  L(g, t => stroke(t, bez([9, 24], [2, 26], [3, 18]), 1.8, 1.2, '0'), { sh: 1 });
  L(g, t => { poly(t, [[3, 4], [6, 11], [3, 18], [0, 11]], '0'); poly(t, [[3, 7], [4, 11], [3, 15], [2, 11]], '1'); }, { noShade: true });
  mark(g, 3, 5, 3, 17, '2');
  // Körper von hinten
  L(g, t => { stroke(t, bez([17, 11], [13, 16], [14, 23], 10), 4.2, 5.4, '0'); ell(t, 14, 24.5, 6.6, 3.4, '0'); }, { sh: 2 });
  // Eiszapfen-Mähne den Rücken hinab (nach links abstehend)
  L(g, t => { poly(t, [[14, 8], [8, 3], [12, 12]], '1'); poly(t, [[13, 12], [7, 9], [11, 16]], '1'); poly(t, [[12, 16], [7, 15], [11, 20]], '1'); }, { sh: 0, hl: 1 });
  // Ohren, Hinterkopf, Schnauze
  L(g, t => poly(t, [[14, 6], [13, 0], [18, 4]], '0'), { sh: 1 }); L(g, t => poly(t, [[21, 4], [25, 0], [25, 7]], '0'), { sh: 1 });
  mark(g, 14, 2, 16, 4, '1'); mark(g, 24, 2, 23, 5, '1');
  L(g, t => { ell(t, 19.5, 8.5, 6.2, 5.2, '0'); ell(t, 25, 10.5, 2.4, 1.9, '0'); }, { sh: 1 });
  patch(g, 22, 7, ['33', '03']); put(g, 27, 10, '3');
  put(g, 16, 18, '1'); put(g, 14, 21, '1'); put(g, 18, 22, '1');
  patch(g, 23, 20, SPARK_S);
});

S('mon_lakengraf_back', 28, 28, g => {
  // Lakensaum schaut unten heraus
  L(g, t => poly(t, [[6, 20], [6, 25], [8, 27.9], [11, 25], [14, 27.9], [17, 25], [20, 27.9], [22, 25], [22, 20]], '0'), { sh: 1, hl: 0 });
  // Umhang von hinten
  L(g, t => poly(t, [[8, 10], [3, 18], [2, 26], [7, 24], [11, 26], [14, 24], [17, 26], [21, 24], [26, 26], [25, 18], [20, 10]], '2'), { noShade: true });
  mcurve(g, [[9, 13], [7, 23]], '1'); mcurve(g, [[14, 12], [14, 23]], '1'); mcurve(g, [[19, 13], [21, 23]], '1');
  // Stehkragen
  L(g, t => { poly(t, [[7, 14], [4, 3], [12, 11]], '2'); poly(t, [[21, 14], [24, 3], [16, 11]], '2'); }, { noShade: true });
  // Hinterkopf (Laken) und Krone
  L(g, t => ell(t, 14, 8.5, 6.2, 5.6, '0'), { sh: 1, hl: 0 });
  L(g, t => poly(t, [[9, 5], [8, 0], [11, 2], [14, 0], [17, 2], [20, 0], [19, 5]], '1'), { noShade: true });
  hband(g, 4, 4, 9, 19, '0'); put(g, 8, 0, '0'); put(g, 14, 0, '0'); put(g, 20, 0, '0');
  mcurve(g, [[12, 9], [12, 12]], '1'); mcurve(g, [[16, 8], [17, 12]], '1');
});

S('mon_geniux_back', 28, 28, g => {
  patch(g, 0, 15, ['  3', ' 3 ', '333', ' 3 ', '3  ']); patch(g, 25, 16, ['3  ', ' 3 ', '333', ' 3 ', '  3']);
  // Beinchen, winziger Körper
  L(g, t => { stroke(t, [[12.5, 24], [11.5, 27]], 0.8, 0.8, '1'); stroke(t, [[15.5, 24], [16.5, 27]], 0.8, 0.8, '1'); stroke(t, [[11, 22], [8, 23]], 0.8, 0.8, '1'); stroke(t, [[17, 22], [20, 21]], 0.8, 0.8, '1'); });
  L(g, t => ell(t, 14, 22.5, 2.8, 2.6, '1'), { sh: 1 });
  // Hinterkopf mit Brillenbügeln
  L(g, t => ell(t, 14, 17.5, 6.5, 3.8, '0'), { sh: 1 });
  line(g, 5, 17, 8, 17, '3'); line(g, 20, 17, 23, 17, '3');
  // riesiges Gehirn von hinten
  L(g, t => {
    ell(t, 14, 8.5, 13, 7, '1'); ell(t, 4.4, 6.5, 4.2, 4, '1'); ell(t, 9.5, 3.6, 4.6, 3.6, '1'); ell(t, 18.5, 3.6, 4.6, 3.6, '1'); ell(t, 23.6, 6.5, 4.2, 4, '1');
    ell(t, 2.6, 11, 2.6, 3.4, '1'); ell(t, 25.4, 11, 2.6, 3.4, '1'); rect(t, 0, 15, 27, 27, '.');
  }, { sh: 2 });
  mark(g, 14, 1, 14, 14, '2');
  hirnFalten(g, [bez([1, 11], [3, 7], [6, 9], 5), bez([6, 9], [9, 10], [7, 14], 5), bez([5, 3], [4, 7], [8, 7], 5), bez([8, 7], [12, 7], [11, 12], 5), [[11, 12], [10, 14]], [[9, 1], [10, 4]]], 28);
  fleck(g, [[3, 4], [4, 4], [8, 1], [9, 1], [17, 1]], '0');
});

S('mon_wuergon_back', 28, 28, g => {
  // Schwanzspitze links
  L(g, t => stroke(t, bez([5, 23], [0, 22], [1, 15]), 1.8, 0.7, '1', { band: { c: '2', every: 4, w: 2 } }));
  // Windungen
  L(g, t => ell(t, 14, 24.5, 12.5, 3.6, '1'), { sh: 1 });
  L(g, t => ell(t, 14, 20.5, 9.5, 3.2, '1'), { sh: 1 });
  for (let x = 3; x <= 25; x += 5) { mark(g, x, 22, x + 1, 27, '2'); mark(g, x + 1, 22, x + 2, 27, '2'); }
  for (let x = 7; x <= 21; x += 5) { mark(g, x, 18, x + 1, 22, '2'); mark(g, x + 1, 18, x + 2, 22, '2'); }
  // Hals und Haube von hinten mit Brillenzeichnung
  L(g, t => stroke(t, [[14, 19], [14, 12]], 3.8, 3.8, '1', { band: { c: '2', every: 4, w: 2 } }), { sh: 1 });
  L(g, t => ell(t, 14, 8.5, 11.5, 7.5, '1'), { sh: 2 });
  mcurve(g, bez([4, 6], [3, 9], [5, 13], 6), '2'); mcurve(g, bez([24, 6], [25, 9], [23, 13], 6), '2');
  patch(g, 8, 6, [' 333 ', '30003', '30303', '30003', ' 333 ']); patch(g, 15, 6, [' 333 ', '30003', '30303', '30003', ' 333 ']);
  patch(g, 12, 11, ['3  3', ' 33 ']);
  // Kopf lugt oben heraus, Zunge
  L(g, t => ell(t, 14, 2.8, 4.4, 2.6, '1'), { sh: 1 });
  put(g, 18, 1, '3'); put(g, 19, 0, '3'); put(g, 19, 2, '3');
});

S('mon_socki_back', 28, 28, g => {
  patch(g, 23, 2, SPARK_S); pline(g, [[6, 27], [10, 27]], '3'); pline(g, [[13, 27], [17, 27]], '3');
  // Socke gespiegelt: Fuss zeigt nach rechts
  L(g, t => { stroke(t, [[11, 7], [11, 17], [13, 20], [21, 21]], 4.8, 4.2, '0'); rect(t, 5, 2, 17, 6, '0'); }, { sh: 2 });
  hband(g, 3, 6, 5, 17, '1'); for (let x = 6; x <= 16; x += 2) mark(g, x, 3, x, 6, '2');
  hband(g, 9, 10, 6, 16, '2'); hband(g, 13, 14, 6, 16, '2');
  for (const x of [15, 16, 19, 20]) mark(g, x, 16, x, 26, '2');
  for (let y = 16; y <= 26; y++) for (let x = 22; x <= 27; x++) { const k = at(g, x, y); if (k === '0' || k === '1') put(g, x, y, '1'); }
  // Ferse mit Loch (jetzt links unten), loser Faden
  L(g, t => ell(t, 8, 20, 2.8, 2.8, '1'), { sh: 0, hl: 0 });
  patch(g, 7, 19, ['33', '33']); put(g, 9, 20, '3');
  pline(g, [[5, 22], [3, 24], [4, 26]], '3');
});

S('mon_sockrates_back', 28, 28, g => {
  patch(g, 0, 1, SPARK_S);
  // erhobener Zeigezeh (von hinten links)
  L(g, t => stroke(t, [[7, 18], [4, 12], [4, 6]], 1.7, 1.2, '0'), { sh: 1 });
  // Schaft und Toga von hinten
  L(g, t => stroke(t, [[14, 27], [14, 15]], 5.6, 5, '0'), { sh: 2 });
  L(g, t => { poly(t, [[7, 16], [15, 13], [21, 16], [22, 27.9], [6, 27.9]], '1'); poly(t, [[21, 16], [16, 12], [10, 12], [7, 16], [9, 18], [15, 14]], '0'); }, { sh: 1 });
  mcurve(g, [[10, 18], [9, 27]], '2'); mcurve(g, [[14, 17], [14, 27]], '2'); mcurve(g, [[18, 18], [19, 27]], '2');
  // Fuss als Kopf (nach rechts), Zehenkappe
  L(g, t => stroke(t, [[10, 8], [20, 8]], 4.8, 4.2, '0'), { sh: 2 });
  for (let y = 3; y <= 13; y++) for (let x = 20; x <= 26; x++) { const k = at(g, x, y); if (k === '0' || k === '1') put(g, x, y, '1'); }
  patch(g, 7, 8, ['3 3', ' 3 ', '3 3']);
  // Lorbeerkranz von hinten, Bartspitze schaut rechts hervor
  L(g, t => { for (let i = 0; i < 5; i++) ell(t, 8 + i * 3.2, 3.6 - Math.sin(i / 4 * Math.PI) * 1.2, 1.3, 1, '1'); }, { noShade: true });
  L(g, t => { ell(t, 21, 14, 2.6, 2.6, '0'); ell(t, 23, 12.5, 1.8, 1.8, '0'); }, { noShade: true });
  mcurve(g, [[21, 13], [21, 16]], '1');
});

S('mon_kissi_back', 28, 28, g => {
  patch(g, 0, 0, ['333', ' 3 ', '333']);
  // Kissen von hinten mit Knopfleiste
  L(g, t => poly(t, [[3, 9], [8, 10.5], [14, 10], [20, 10.5], [25, 9], [23.5, 14], [24, 18], [23.5, 22], [26, 27.9], [20, 26], [14, 26.5], [8, 26], [2, 27.9], [4.5, 22], [4, 18], [4.5, 14]], '0'), { sh: 2 });
  L(g, t => poly(t, [[5, 16], [0, 19], [5, 21]], '0'), { sh: 1 }); L(g, t => poly(t, [[23, 16], [27, 19], [23, 21]], '0'), { sh: 1 });
  mcurve(g, [[7, 18], [21, 18]], '1'); patch(g, 9, 17, ['33', '33']); patch(g, 13, 17, ['33', '33']); patch(g, 17, 17, ['33', '33']);
  fleck(g, [[8, 13], [20, 14], [8, 23], [20, 23], [14, 22]], '1');
  // Schlafmütze von hinten (Bommel hängt nach links)
  L(g, t => poly(t, [[19, 10], [18, 5], [13, 1], [7, 2], [3, 6], [2, 9], [5, 6.5], [8, 6.5], [8, 10]], '1'), { sh: 1 });
  mcurve(g, [[16, 5], [14, 9]], '2'); mcurve(g, [[12, 3], [10, 8]], '2');
  L(g, t => stroke(t, [[8, 10.5], [19, 10.5]], 1.3, 1.3, '0'), { noShade: true });
  L(g, t => ell(t, 2.2, 11, 2, 2, '0'), { noShade: true });
});

S('mon_albtraum_back', 28, 28, g => {
  patch(g, 24, 20, ['33 ', '303', ' 33']);
  // Traumwolken
  L(g, t => { ell(t, 14, 6, 6.5, 4.6, '1'); ell(t, 8, 7.5, 4.4, 3.6, '1'); ell(t, 20, 7.5, 4.4, 3.6, '1'); ell(t, 11, 3.2, 3.6, 2.8, '1'); ell(t, 17, 3.2, 3.6, 2.8, '1'); ell(t, 4.5, 9.5, 2.6, 2.4, '1'); ell(t, 23.5, 9.5, 2.6, 2.4, '1'); }, { sh: 2 });
  mcurve(g, bez([6, 7], [8, 5], [11, 7], 5), '2'); mcurve(g, bez([13, 4], [15, 2], [17, 5], 5), '2'); mcurve(g, bez([18, 8], [20, 6], [22, 8], 5), '2');
  // dunkles Kissen von hinten
  L(g, t => poly(t, [[3, 13], [8, 14.5], [11, 13], [13, 15], [15, 12.5], [17, 15], [19, 13], [21, 14.5], [25, 13], [23.5, 17], [24.5, 21], [23.5, 24], [26, 27.9], [20, 26.5], [14, 27], [8, 26.5], [2, 27.9], [4.5, 24], [3.5, 21], [4.5, 17]], '2'), { sh: 0, hl: 1 });
  // Hörnchen
  L(g, t => poly(t, [[4, 14], [1, 7], [7, 13.5]], '0'), { sh: 1 }); L(g, t => poly(t, [[24, 14], [27, 7], [21, 13.5]], '0'), { sh: 1 });
  // grosse Flickennaht quer über den Rücken
  pline(g, [[7, 20], [21, 21]], '3'); for (let x = 8; x <= 20; x += 3) { put(g, x, 19, '3'); put(g, x + 1, 22, '3'); }
  patch(g, 9, 23, ['3333', '3113', '3333']);
});

// =====================================================================
//  ICONS 16x16 (von Hand gesetzt)
// =====================================================================

A('mon_glaziel_icon', [
  '..3......3......',
  '.303....303..3..',
  '.3003..3003.303.',
  '.30033330033303.',
  '.3000000000303..',
  '3003300033003...',
  '3003300033003.3.',
  '30000033000033.3',
  '.300033330003003',
  '..3000000003003.',
  '...33000003303..',
  '....300000303...',
  '....30000003....',
  '...3003300303...',
  '...303..30303...',
  '...333..3333....',
]);

A('mon_lakengraf_icon', [
  '...3..3..3......',
  '..303303303.....',
  '..300000003.....',
  '..322222223.....',
  '.3300000003333..',
  '32300000000323..',
  '3230333033032233',
  '3230300030032223',
  '3230000000032223',
  '3223000330322223',
  '322300000322223.',
  '32223000322223..',
  '32223000032223..',
  '.3230030030323..',
  '..33033033033...',
  '................',
]);

A('mon_geniux_icon', [
  '...3333..3333...',
  '.3311123311113..',
  '31121123112211.3',
  '3121211231211213',
  '3121121231121213',
  '3211211231211123',
  '.33333333333333.',
  '..330003300033..',
  '.3303033303033..',
  '..330003300033..',
  '...3000000003...',
  '....30333303....',
  '.....333333.....',
  '....3311133.....',
  '....3.333.3.....',
  '.....3...3......',
]);

A('mon_wuergon_icon', [
  '.....333333.....',
  '...3311111133...',
  '..311330033113..',
  '.31130311303113.',
  '.31133111133113.',
  '311103333330113.',
  '311103033030113.',
  '.3110033330013..',
  '..31100000113...',
  '...331222133....',
  '....3112113.....',
  '..33312221333...',
  '.3112111121213..',
  '3121122112112123',
  '.32222222222223.',
  '..333333333333..',
]);

A('mon_socki_icon', [
  '.....3333333....',
  '....311111113...',
  '....311111113...',
  '....300000003...',
  '....303303303...',
  '....303303303...',
  '....322222223...',
  '....300333003...',
  '....322222223...',
  '...3000000003...',
  '.33002002033033.',
  '3110020020313.3.',
  '3110020020033...',
  '.311020020003...',
  '..3333333333....',
  '................',
]);

A('mon_sockrates_icon', [
  '....313131313...',
  '...31313131313..',
  '..3300000000033.',
  '.311003330000033',
  '3110000300000303',
  '3110000000000333',
  '.33300000000033.',
  '.3000330000033.3',
  '3000003333333.30',
  '3003000300113303',
  '.300300031111133',
  '..30030311211113',
  '...3333112111213',
  '.....31121112113',
  '.....32222222223',
  '.....33333333333',
]);

A('mon_kissi_icon', [
  '.......3333.....',
  '.....33111133...',
  '....3112111113..',
  '...31121111313..',
  '.33000000003303.',
  '3000000000000333',
  '.30000000000003.',
  '.30333300333303.',
  '330300300300303.',
  '300033000033000.',
  '.3000003300003..',
  '.3000003300003..',
  '.30010000001003.',
  '3000000000000003',
  '330333333333033.',
  '.33..........33.',
]);

A('mon_albtraum_icon', [
  '....33..333.....',
  '..3311331113....',
  '.311211121113...',
  '.3112111211213..',
  '303311111113303.',
  '30323232323230.3',
  '.3222222222223..',
  '.3233322233323..',
  '.3230032230023..',
  '.3223002200223..',
  '.3222222222223..',
  '.3230303030323..',
  '.3203030303023..',
  '32222222222222 3'.replace(' ', '.'),
  '332333333333233.',
  '.33.........33..',
]);

// ---------- Selbstprüfung ----------
function validate() {
  const errs = [];
  for (const k of Object.keys(sprites)) {
    const s = sprites[k]; if (s.px.length !== s.h) errs.push(k + ': ' + s.px.length + ' Zeilen statt ' + s.h);
    s.px.forEach((r, i) => { if (r.length !== s.w) errs.push(k + ' Zeile ' + i + ': Länge ' + r.length + ' statt ' + s.w); if (/[^.0123]/.test(r)) errs.push(k + ' Zeile ' + i + ': ungültiges Zeichen'); });
    const want = /_front$/.test(k) ? 40 : /_back$/.test(k) ? 28 : 16; if (s.w !== want || s.h !== want) errs.push(k + ': ' + s.w + 'x' + s.h + ' statt ' + want + 'x' + want);
  }
  return errs;
}
const _errs = validate(); if (_errs.length) throw new Error('art_mon3b: ' + _errs.join('; '));

module.exports = { sprites, validate };
