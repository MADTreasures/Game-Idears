// Monster pixel art, Erweiterung 4 / Gruppe C (build-time asset module).
// Exports { sprites: { key: {w,h,px:[rows]} } } – chars: '.' transparent, '0' lightest .. '3' darkest.
// Gleicher Stil und gleiche Werkzeuge wie art_mon.js (Ebenen-Maler: Formen -> Schattierung -> Kontur,
// danach von Hand gesetzte Pixel-Patches für Gesichter und Details).
//   magnatron (Stahl/Elektro), ballo + zeppox (Plastik/Flug), murmel + kristallo (Gestein/Glitzer),
//   wurmli + lindwurm (Drache/Boden), nebulor (Geist/Eis), orakulon (Psycho/Glitzer),
//   schlundor (Boden/Geist), mamabaer (Normal/Kampf)
// Jede Vorderansicht entsteht aus EINER Zeichenfunktion fn(g, kind): 'n' normal, 'b' blinzeln, 'h' getroffen.
'use strict';
const { G, L, ell, poly, stroke, bez, line, mark, patch, rect, dither, put, at } = require('./art_mon.js')._tools;
const sprites = {};
function chk(key, w, h, px) { if (px.length !== h) throw new Error(key + ': ' + px.length + ' Zeilen statt ' + h); px.forEach((r, i) => { if (r.length !== w || !/^[.0123]+$/.test(r)) throw new Error(key + ' Zeile ' + i + ': "' + r + '"'); }); }
function S(key, w, h, draw) { const g = G(w, h); draw(g); const px = g.map(r => r.join('')); chk(key, w, h, px); sprites[key] = { w, h, px }; }
function A(key, rows) { chk(key, 16, 16, rows); sprites[key] = { w: 16, h: 16, px: rows.slice() }; }   // von Hand gezeichnet
// drei Vorderansichten aus einer Zeichenfunktion
function fronts(id, fn) { [['', 'n'], ['_blink', 'b'], ['_hurt', 'h']].forEach(v => S('mon_' + id + '_front' + v[0], 40, 40, g => fn(g, v[1]))); }

// ---------- gemeinsame Bausteine ----------
const EYE_BIG = [' 333 ', '30033', '30033', '33333', '33333', ' 333 '];
const EYE_MID = [' 33 ', '3003', '3033', '3333', ' 33 '];
const SPARK_L = ['  3  ', ' 303 ', '30003', ' 303 ', '  3  '];
const SPARK_S = [' 3 ', '303', ' 3 '];
const SWEAT = [' 3 ', '303', '303', ' 3 '];
function mcurve(g, pts, c) { for (let i = 1; i < pts.length; i++) mark(g, pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c); }   // nur auf gefüllten Pixeln
function pline(g, pts, c) { for (let i = 1; i < pts.length; i++) line(g, pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c); }
function fleck(g, pts, c) { pts.forEach(p => { const k = at(g, p[0], p[1]); if (k !== '.' && k !== '3') put(g, p[0], p[1], c); }); }
// Formen nur dort übernehmen, wo schon Fläche ist (nicht auf Kontur)
function inlay(g, draw) { const t = G(g.w, g.h); draw(t); for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) if (t[y][x] !== '.' && g[y][x] !== '.' && g[y][x] !== '3') g[y][x] = t[y][x]; }
// Auge an (x,y): big = 5x6, sonst 4x5; right = rechtes Auge (für "<" beim Treffer)
function eye(g, x, y, kind, o) {
  o = o || {}; const big = !!o.big;
  if (kind === 'n') patch(g, x, y, o.px || (big ? EYE_BIG : EYE_MID));
  else if (kind === 'b') patch(g, x, y + (big ? 3 : 2), big ? ['3   3', ' 333 '] : ['3  3', ' 33 ']);
  else if (big) patch(g, x, y + 1, o.right ? ['   33', ' 33  ', '3    ', ' 33  ', '   33'] : ['33   ', '  33 ', '    3', '  33 ', '33   ']);
  else patch(g, x, y + 1, o.right ? ['  33', '33  ', '  33'] : ['33  ', '  33', '33  ']);
}

// =====================================================================
//  1 MAGNATRON – Magnetroboter (Stahl/Elektro): Hufeisenmagnet als Kopf, Funken zwischen den Polen,
//    kleine Hufeisen als Hände, schwebende Schrauben und Muttern
// =====================================================================
const NUT = [' 333 ', '30013', '30313', '31113', ' 333 '];
const SCREW = ['33333', '30013', '33333', ' 303 ', ' 313 ', ' 303 ', ' 313 ', '  3  '];
function magnatron(g, k) {
  // schwebende Teile und Funken
  patch(g, 0, 5, NUT); patch(g, 35, 7, SCREW); patch(g, 35, 21, NUT); patch(g, 0, 15, SCREW);
  patch(g, 1, 0, SPARK_S); if (k !== 'h') patch(g, 36, 1, SPARK_S); put(g, 37, 18, '3'); put(g, 2, 26, '3'); put(g, 38, 29, '3');
  // Beine und Füsse
  L(g, t => { rect(t, 13, 34, 17, 36, '1'); rect(t, 22, 34, 26, 36, '1'); }, { noShade: true });
  L(g, t => { rect(t, 12, 37, 18, 38, '2'); rect(t, 21, 37, 27, 38, '2'); rect(t, 12, 37, 17, 37, '1'); rect(t, 21, 37, 26, 37, '1'); }, { noShade: true });
  // Arme
  L(g, t => { stroke(t, [[9, 29], [5.5, 30], [5, 32]], 1.3, 1.3, '2'); stroke(t, [[30, 29], [33.5, 30], [34, 32]], 1.3, 1.3, '2'); }, { noShade: true });
  // Hufeisen-Hände (Pole nach unten)
  for (const x of [2, 31]) patch(g, x, 32, [' 33333 ', '3122223', '3223223', '323 323', '303 303', '333 333']);
  // Rumpf mit grosser Schraube auf der Brust
  L(g, t => poly(t, [[12, 26], [27, 26], [29, 29], [27, 34], [12, 34], [10, 29]], '1'), { sh: 1 });
  L(g, t => ell(t, 19.5, 30, 2.6, 2.6, '0'), { noShade: true });
  line(g, 18, 31, 21, 29, '3');
  fleck(g, [[13, 28], [26, 28], [14, 33], [25, 33]], '3');
  // Schultergelenke
  L(g, t => { ell(t, 9, 28, 2.2, 2.2, '0'); ell(t, 30, 28, 2.2, 2.2, '0'); }, { sh: 1 });
  // Hufeisenmagnet: Pole oben (hell), Bogen unten als Kopf
  L(g, t => {
    rect(t, 7, 1, 12, 15, '2'); rect(t, 27, 1, 32, 15, '2'); rect(t, 7, 12, 32, 20, '2'); ell(t, 19.5, 19, 12.5, 6, '2');
    rect(t, 7, 1, 12, 4, '0'); rect(t, 27, 1, 32, 4, '0'); rect(t, 7, 5, 12, 5, '3'); rect(t, 27, 5, 32, 5, '3');
  }, { sh: 1, hl: 1 });
  // Blitz zwischen den Polen
  pline(g, [[14, 3], [17, 5], [18, 2], [21, 7], [22, 4], [25, 5]], '3'); pline(g, [[14, 4], [17, 6]], '3'); pline(g, [[22, 5], [25, 6]], '3');
  put(g, 16, 9, '3'); put(g, 23, 9, '3'); put(g, 20, 1, '3');
  // Gesichtsschirm
  L(g, t => rect(t, 10, 14, 29, 22, '0'), { noShade: true });
  eye(g, 12, 16, k, {}); eye(g, 22, 16, k, { right: true });
  if (k === 'n') { patch(g, 11, 14, ['33   ', '  333']); patch(g, 22, 14, ['   33', '333  ']); }   // strenge Brauen
  if (k === 'h') { patch(g, 18, 19, ['333', '323', '323', '333']); patch(g, 35, 0, SWEAT); }
  else patch(g, 17, 21, ['33333']);
}
fronts('magnatron', magnatron);

// Rückansicht: Magnet von hinten mit Nietenplatte, Blitz zwischen den Polen
S('mon_magnatron_back', 28, 28, g => {
  patch(g, 0, 10, NUT); patch(g, 23, 15, ['3333', '3013', '3333', ' 31 ', ' 33 ', ' 31 ', ' 3  ']); patch(g, 24, 0, SPARK_S); put(g, 1, 3, '3');
  L(g, t => { rect(t, 3, 22, 6, 27, '2'); rect(t, 20, 22, 23, 27, '2'); }, { noShade: true });
  L(g, t => poly(t, [[8, 19], [19, 19], [22, 22], [21, 27], [6, 27], [5, 22]], '1'), { sh: 1 });
  mark(g, 13, 20, 13, 27, '2'); mark(g, 14, 20, 14, 27, '2'); fleck(g, [[8, 22], [19, 22], [8, 26], [19, 26]], '3');
  L(g, t => { ell(t, 5, 21.5, 2.4, 2.2, '1'); ell(t, 22, 21.5, 2.4, 2.2, '1'); }, { sh: 1 });
  L(g, t => {
    rect(t, 3, 1, 8, 12, '2'); rect(t, 19, 1, 24, 12, '2'); rect(t, 3, 9, 24, 14, '2'); ell(t, 13.5, 13.5, 10.5, 5, '2');
    rect(t, 3, 1, 8, 3, '0'); rect(t, 19, 1, 24, 3, '0'); rect(t, 3, 4, 8, 4, '3'); rect(t, 19, 4, 24, 4, '3');
  }, { sh: 1, hl: 1 });
  pline(g, [[10, 2], [12, 4], [13, 1], [15, 5], [16, 3], [18, 4]], '3'); put(g, 11, 6, '3'); put(g, 17, 7, '3');
  // Rückenplatte mit Nieten und Lüftungsschlitzen
  L(g, t => rect(t, 9, 11, 18, 15, '1'), { noShade: true });
  patch(g, 10, 12, ['3 3333 3', '        ', '3 3333 3']); fleck(g, [[9, 11], [10, 11]], '0');
});

A('mon_magnatron_icon', [
  '................',
  '.3333......3333.',
  '.3003.3..3.3003.',
  '.3333..33..3333.',
  '.3223......3223.',
  '.32233333333223.',
  '.32300000000323.',
  '.32303300330323.',
  '.32303300330323.',
  '.32300000000323.',
  '.32300333300323.',
  '.33333333333333.',
  '..331111111133..',
  '.3323110011323..',
  '.3.3333333333.3.',
  '....333..333....'
]);

// =====================================================================
//  2 BALLO – Ballontier-Hund (Plastik/Flug): verdrehte Ballonwürste, Knoten als Nase, Schnur am Schwanz
// =====================================================================
const KNOT = ['33', '33'];
function ballo(g, k) {
  // Grundform: alles um den Standpunkt (20,38) auf 88 % verkleinert
  const Z = 0.88, P = (x, y) => [20 + (x - 20) * Z, 38 + (y - 38) * Z], R = p => [Math.round(p[0]), Math.round(p[1])];
  const sausage = (a, b2, r0, r1, c, o) => L(g, t => stroke(t, [P(a[0], a[1]), P(b2[0], b2[1])], r0 * Z, r1 * Z, c), o);
  // Schnur am Schwanzknoten
  pline(g, [[35, 10], [37, 8], [38, 11], [37, 15], [36, 18], [38, 22], [38, 26]].map(q => R(P(q[0] - 1.2, q[1]))), '3');
  // Schwanz
  sausage([30.5, 23], [33, 14], 2.6, 2.4, '1');
  patch(g, 31, 12, KNOT);
  // ferne Beine
  sausage([20.5, 30], [22, 34.5], 2.5, 2.5, '2', { hl: 1, sh: 0 }); sausage([32.5, 30], [34, 34.5], 2.5, 2.5, '2', { hl: 1, sh: 0 });
  // Rumpf
  sausage([17, 26.5], [29, 26.5], 4.1, 4.1, '1', { sh: 2 });
  // nahe Beine
  sausage([15, 30.5], [13.5, 34.5], 2.9, 2.9, '1'); sausage([27.5, 30.5], [27, 34.5], 2.9, 2.9, '1');
  // Hals
  sausage([15.5, 20], [15.5, 23], 2.9, 2.9, '1');
  // Ohren
  sausage([18.5, 8.5], [22, 4], 2.6, 2.4, '2', { hl: 1, sh: 0 }); sausage([11, 8.5], [8.5, 4], 2.7, 2.5, '1');
  // Kopf (etwas grösser als der Rest) und Schnauze
  L(g, t => ell(t, 15.2, 16.4, 6.8, 5.8, '1'), { sh: 2 });
  L(g, t => stroke(t, [[10.3, 20.6], [6.4, 20.6]], 2.7, 2.5, '1'));
  patch(g, 1, 20, KNOT);
  // Glanzlichter
  fleck(g, [[20, 26], [21, 26], [22, 26], [23, 26], [14, 33], [14, 34], [25, 33], [25, 34], [30, 20], [30, 21], [6, 19], [7, 19], [8, 19], [10, 9], [10, 10], [13, 12], [14, 12]], '0');
  // Gesicht
  eye(g, 10, 12, k, {}); eye(g, 16, 12, k, { right: true });
  if (k === 'h') { patch(g, 6, 20, ['333', '323', '333']); patch(g, 25, 9, SWEAT); }
  else pline(g, [[5, 21], [7, 22], [10, 21]], '3');
}
fronts('ballo', ballo);

// Rückansicht: der Hund blickt nach rechts hinten, Schwanz mit Knoten und Schnur vorn links
S('mon_ballo_back', 28, 28, g => {
  pline(g, [[3, 7], [1, 5], [0, 8], [1, 11], [2, 13], [0, 16], [1, 19]], '3');
  L(g, t => stroke(t, [[7, 17], [4.6, 10.5]], 2, 1.8, '1'));
  patch(g, 3, 7, KNOT);
  // ferne Beine
  L(g, t => stroke(t, [[13.5, 22], [12.5, 25.5]], 1.9, 1.9, '2'), { hl: 1, sh: 0 });
  L(g, t => stroke(t, [[21.5, 22], [22.5, 25.5]], 1.9, 1.9, '2'), { hl: 1, sh: 0 });
  // Rumpf
  L(g, t => stroke(t, [[8.5, 19.5], [17.5, 19.5]], 3.1, 3.1, '1'), { sh: 2 });
  // nahe Beine
  L(g, t => stroke(t, [[8.5, 22.5], [8, 25.5]], 2.2, 2.2, '1'));
  L(g, t => stroke(t, [[17.5, 22.5], [18.5, 25.5]], 2.2, 2.2, '1'));
  // Hals, Schnauze (zeigt weg), Ohren, Hinterkopf
  L(g, t => stroke(t, [[18, 14.5], [18, 16.5]], 2.2, 2.2, '1'));
  L(g, t => stroke(t, [[22, 12.5], [25, 12]], 2, 1.8, '1')); patch(g, 26, 11, ['3', '3']);
  L(g, t => stroke(t, [[21, 6.5], [23, 3]], 1.9, 1.7, '2'), { hl: 1, sh: 0 });
  L(g, t => stroke(t, [[15.5, 6.5], [13.5, 3]], 2, 1.8, '1'));
  L(g, t => ell(t, 18.5, 10, 5.2, 4.5, '1'), { sh: 2 });
  fleck(g, [[10, 17], [11, 17], [12, 17], [13, 17], [5, 12], [5, 13], [7, 23], [7, 24], [16, 23], [16, 24], [16, 7], [17, 7], [14, 4]], '0');
});

A('mon_ballo_icon', [
  '...33...33......',
  '..3013.3223.....',
  '..3013.3223.....',
  '...33333333.....',
  '..3001111113.33.',
  '..3013113113.313',
  '.33313113113.313',
  '3001111111133123',
  '3211133333333123',
  '.33333000000013.',
  '.....3111111113.',
  '.....3111111123.',
  '.....3113331123.',
  '.....3123..3123.',
  '.....3123..3123.',
  '......33....33..'
]);

// =====================================================================
//  3 ZEPPOX – Zeppelin-Wal (Plastik/Flug): riesiger Ballonwal, Flossen aus Ballonwürsten, Knoten am Heck,
//    kleine Gondel an Schnüren
// =====================================================================
function zeppox(g, k) {
  // Heckflossen (Ballonwürste) und Knoten mit Schnur
  L(g, t => stroke(t, [[30, 11], [35.5, 3.5]], 2.8, 2.4, '2'), { hl: 1, sh: 0 });
  L(g, t => stroke(t, [[30, 22], [35.5, 29]], 2.8, 2.4, '2'), { hl: 1, sh: 0 });
  // Gondel an Schnüren
  line(g, 11, 28, 12, 32, '3'); line(g, 25, 28, 24, 32, '3'); line(g, 18, 29, 18, 32, '3');
  L(g, t => { rect(t, 10, 33, 26, 35, '1'); rect(t, 12, 36, 24, 37, '2'); }, { noShade: true });
  patch(g, 11, 33, ['333 333 333 333', '303 303 303 303']); fleck(g, [[10, 33], [10, 34]], '0');
  // Rumpf
  L(g, t => { ell(t, 17.5, 16.5, 16.6, 12.6, '1'); ell(t, 15.5, 22, 13.6, 6.6, '0'); }, { sh: 2 });
  patch(g, 34, 15, ['333 ', '3233', '333 ']);
  pline(g, [[38, 17], [39, 19], [38, 22], [39, 25]], '3');
  // Nähte (Kehlfurchen unten, Hüllenbahnen oben)
  mcurve(g, [[3, 22], [9, 25], [17, 26], [27, 24]], '1'); mcurve(g, [[6, 25], [12, 27], [19, 28], [25, 26]], '1');
  mcurve(g, [[21, 5], [26, 9], [28, 15], [27, 20]], '2'); mcurve(g, [[13, 4], [15, 7], [16, 10]], '2');
  // Seitenflosse
  L(g, t => stroke(t, [[18, 22], [23, 27.5]], 2.5, 2.1, '2'), { hl: 1, sh: 0 });
  // Glanzlichter
  fleck(g, [[6, 9], [7, 8], [8, 7], [9, 7], [10, 6], [5, 11], [33, 7], [34, 6], [32, 24], [20, 23]], '0');
  // Gesicht
  eye(g, 6, 13, k, { big: true });
  if (k === 'h') { patch(g, 3, 20, ['3333', '3223', '3333']); patch(g, 1, 3, SWEAT); }
  else { pline(g, [[1, 19], [3, 21], [7, 22], [11, 21]], '3'); put(g, 12, 20, '3'); }
  fleck(g, [[12, 17], [13, 17], [12, 18], [13, 18]], '2');
}
fronts('zeppox', zeppox);

// Rückansicht: Heck mit Ballonflossen und Knoten vorn links, Rumpf nach rechts hinten
S('mon_zeppox_back', 28, 28, g => {
  line(g, 10, 19, 11, 22, '3'); line(g, 20, 19, 19, 22, '3'); line(g, 15, 20, 15, 22, '3');
  L(g, t => { rect(t, 9, 23, 21, 24, '1'); rect(t, 11, 25, 19, 25, '2'); }, { noShade: true });
  patch(g, 10, 23, ['33 33 33 33']);
  L(g, t => { ell(t, 15, 10.5, 12.2, 9.2, '1'); ell(t, 16, 15, 9, 3.6, '0'); }, { sh: 2 });
  // Hüllenbahnen laufen zum Heck zusammen
  mcurve(g, [[4, 9], [10, 5], [18, 3]], '2'); mcurve(g, [[4, 10], [13, 8], [26, 8]], '2'); mcurve(g, [[4, 12], [12, 13], [26, 12]], '2');
  fleck(g, [[9, 4], [10, 3], [11, 3], [12, 2], [7, 6]], '0');
  L(g, t => stroke(t, [[17, 15], [21.5, 19]], 1.9, 1.6, '2'), { hl: 1, sh: 0 });
  L(g, t => stroke(t, [[6, 7], [2.5, 2]], 2.3, 2, '2'), { hl: 1, sh: 0 });
  L(g, t => stroke(t, [[6, 14], [2.5, 20]], 2.3, 2, '2'), { hl: 1, sh: 0 });
  patch(g, 1, 9, ['33 ', '323', '33 ']);
  pline(g, [[0, 12], [1, 14], [0, 17]], '3');
});

A('mon_zeppox_icon', [
  '..............3.',
  '....333333...323',
  '..33000001333223',
  '.300111111113223',
  '.30331111111323.',
  '30033111111133..',
  '30111111111113..',
  '3233300000001323',
  '.30000000000323.',
  '.310000000113223',
  '..33111111333223',
  '....333333...323',
  '.....3....3...3.',
  '....33333333....',
  '....30303033....',
  '.....333333.....'
]);

// =====================================================================
//  4 MURMEL – Glasmurmel (Gestein/Glitzer): Wirbel im Inneren, zwei kleine Füsse, Funkeln
// =====================================================================
// Wirbelband der Murmel: geschwungenes Band, nur auf gefüllten Pixeln (cx,cy = Mitte, s = Massstab)
function swirl(g, cx, cy, s, c) {
  inlay(g, t => {
    stroke(t, bez([cx, cy], [cx - 4.5 * s, cy - 6 * s], [cx - 11.5 * s, cy + 0.5 * s]), 1.7 * s, 0.5, c);
    stroke(t, bez([cx, cy], [cx + 4.5 * s, cy + 6 * s], [cx + 11.5 * s, cy - 1.5 * s]), 1.7 * s, 0.5, c);
  });
}
function murmel(g, k) {
  patch(g, 1, 6, SPARK_L); patch(g, 34, 22, SPARK_L); patch(g, 33, 4, SPARK_S); patch(g, 2, 28, SPARK_S); put(g, 36, 13, '3'); put(g, 5, 18, '3');
  // Füsse
  L(g, t => { ell(t, 14.5, 36, 3.6, 2, '2'); ell(t, 25.5, 36, 3.6, 2, '2'); }, { hl: 1, sh: 0 });
  // Kugel
  L(g, t => { ell(t, 20, 21, 12.7, 12.7, '1'); ell(t, 17.5, 18, 9.5, 8.5, '0'); }, { sh: 1, hl: 0 });
  // Wirbel im Inneren
  swirl(g, 20, 26.5, 1, '2');
  mcurve(g, [[15, 31], [18, 31], [21, 32], [24, 32]], '2');
  // Glanz
  fleck(g, [[11, 13], [12, 12], [13, 11], [14, 10], [15, 10], [10, 15]], '1');
  // Gesicht
  eye(g, 13, 13, k, {}); eye(g, 21, 13, k, { right: true });
  if (k === 'h') { patch(g, 17, 18, ['333', '323', '333']); patch(g, 31, 9, SWEAT); }
  else patch(g, 16, 19, ['3   3', ' 333 ']);
}
fronts('murmel', murmel);

// Rückansicht: der Wirbel füllt die ganze Kugel
S('mon_murmel_back', 28, 28, g => {
  patch(g, 0, 3, SPARK_S); patch(g, 23, 14, SPARK_L); put(g, 25, 4, '3'); put(g, 2, 17, '3');
  L(g, t => { ell(t, 10, 24.5, 3, 1.7, '2'); ell(t, 18.5, 24.5, 3, 1.7, '2'); }, { hl: 1, sh: 0 });
  L(g, t => { ell(t, 14, 13, 9.7, 9.7, '1'); ell(t, 12, 10.5, 6.5, 5.5, '0'); }, { sh: 1, hl: 0 });
  swirl(g, 14, 14.5, 0.8, '2'); swirl(g, 14, 19, 0.55, '2');
  mcurve(g, [[8, 8], [11, 6], [15, 6]], '1');
});

A('mon_murmel_icon', [
  '.............3..',
  '.....333333.303.',
  '....31111123.3..',
  '...3100001123...',
  '..310000001123..',
  '..300300300123..',
  '.31003003001123.',
  '.31000000001123.',
  '.32100330011223.',
  '..322000022123..',
  '..321222211223..',
  '...3211122223...',
  '....32222223....',
  '....33333333....',
  '...3222332223...',
  '....333..333....'
]);

// =====================================================================
//  5 KRISTALLO – Kristallgolem (Gestein/Glitzer): Leib aus Kristallspitzen, die Murmel glüht als Kern in der Brust
// =====================================================================
// Kristallspitze von der Basis (bx,by) zur Spitze (tx,ty), halbe Breite w; helle Facette links, dunkle rechts
function shard(t, bx, by, tx, ty, w, cl, cd) {
  const dx = tx - bx, dy = ty - by, len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len, nx = -uy, ny = ux, k = 0.68;
  const mid = [bx + ux * len * k, by + uy * len * k];
  const A1 = [[bx + nx * w * 0.8, by + ny * w * 0.8], [mid[0] + nx * w, mid[1] + ny * w]], B1 = [[bx - nx * w * 0.8, by - ny * w * 0.8], [mid[0] - nx * w, mid[1] - ny * w]];
  const aLeft = (A1[1][0] + A1[1][1] * 0.4) < (B1[1][0] + B1[1][1] * 0.4);
  poly(t, [[bx, by], A1[0], A1[1], [tx, ty], mid], aLeft ? cl : cd);
  poly(t, [[bx, by], B1[0], B1[1], [tx, ty], mid], aLeft ? cd : cl);
}
function kristallo(g, k) {
  patch(g, 0, 0, SPARK_L); patch(g, 35, 27, SPARK_S); put(g, 30, 1, '3'); put(g, 1, 30, '3'); patch(g, 26, 0, SPARK_S);
  const sh = (bx, by, tx, ty, w, cl, cd) => L(g, t => shard(t, bx, by, tx, ty, w, cl || '0', cd || '2'), { noShade: true });
  // Kristalle im Rücken
  sh(13, 16, 7, 2, 2.6, '1', '2'); sh(26, 16, 33, 3, 2.6, '1', '2');
  // Beine
  L(g, t => { poly(t, [[12, 31], [18, 31], [18, 38], [10, 38]], '1'); poly(t, [[15, 31], [18, 31], [18, 38], [15, 38]], '2'); poly(t, [[21, 31], [27, 31], [29, 38], [21, 38]], '1'); poly(t, [[25, 31], [27, 31], [29, 38], [25, 38]], '2'); }, { noShade: true });
  // Arme: lange Spitzen nach unten
  sh(7, 22, 3.5, 35.5, 2.8); sh(32, 22, 36, 35.5, 2.8);
  // Schulterkristalle
  sh(10, 22, 2, 9, 3.2); sh(8, 23, 0, 18.5, 2); sh(29, 22, 37.5, 9.5, 3.2); sh(31, 23, 39.5, 19, 2);
  // Rumpf: breiter, facettierter Brustkristall
  L(g, t => {
    poly(t, [[10, 18], [29, 18], [33, 24], [27, 32.5], [12, 32.5], [6, 24]], '1');
    poly(t, [[10, 18], [14, 18], [12, 25], [6, 24]], '0'); poly(t, [[6, 24], [12, 25], [15, 32.5], [12, 32.5]], '1');
    poly(t, [[25, 18], [29, 18], [33, 24], [27, 25]], '2'); poly(t, [[27, 25], [33, 24], [27, 32.5], [24, 32.5]], '2');
    poly(t, [[15, 32.5], [12, 25], [16, 28], [23, 28], [27, 25], [24, 32.5]], '2');
  }, { noShade: true });
  mark(g, 7, 24, 12, 25, '2'); mark(g, 12, 25, 14, 32, '2'); mark(g, 27, 25, 32, 24, '3'); mark(g, 27, 25, 25, 32, '3');
  fleck(g, [[15, 19], [16, 19], [17, 19], [22, 19], [23, 19]], '0');
  // glühender Kern (die Murmel) mit Wirbel
  L(g, t => ell(t, 19.5, 24.5, 4, 4, '0'), { noShade: true });
  swirl(g, 19.5, 24.5, 0.36, '2'); fleck(g, [[17, 22], [18, 22]], '1');
  put(g, 19, 18, '3'); put(g, 20, 19, '3'); put(g, 14, 29, '3'); put(g, 25, 29, '3');   // Strahlen um den Kern
  // Kopf: kantiger Edelstein mit Zacken
  sh(16, 7, 14, 0.5, 1.8); sh(22, 7, 24.5, 0, 1.8); sh(19, 6, 19.5, 1.5, 1.5);
  L(g, t => {
    poly(t, [[13, 7], [25, 7], [28, 12], [25, 18.5], [14, 18.5], [11, 12]], '1');
    poly(t, [[13, 7], [16, 7], [14, 18.5], [11, 12]], '0'); poly(t, [[23, 7], [25, 7], [28, 12], [25, 18.5], [24, 18.5]], '2');
  }, { noShade: true });
  // Gesicht
  eye(g, 14, 10, k, {}); eye(g, 20, 10, k, { right: true });
  if (k === 'h') { patch(g, 17, 15, ['333', '323', '333']); patch(g, 36, 1, SWEAT); }
  else patch(g, 16, 16, ['33333']);
}
fronts('kristallo', kristallo);

// Rückansicht: Kristallfächer auf dem Rücken, Kopfzacken dazwischen
S('mon_kristallo_back', 28, 28, g => {
  patch(g, 0, 0, SPARK_S); put(g, 26, 1, '3'); put(g, 1, 22, '3');
  const sh = (bx, by, tx, ty, w, cl, cd) => L(g, t => shard(t, bx, by, tx, ty, w, cl || '0', cd || '2'), { noShade: true });
  L(g, t => { poly(t, [[8, 23], [13, 23], [13, 27], [7, 27]], '1'); poly(t, [[11, 23], [13, 23], [13, 27], [11, 27]], '2'); poly(t, [[15, 23], [20, 23], [21, 27], [15, 27]], '1'); poly(t, [[18, 23], [20, 23], [21, 27], [18, 27]], '2'); }, { noShade: true });
  sh(4.5, 16, 2, 25.5, 2.2); sh(23.5, 16, 26, 25.5, 2.2);
  sh(7, 16, 1, 6, 2.6); sh(5, 17, 0, 13, 1.6); sh(21, 16, 27, 6, 2.6); sh(23, 17, 27.5, 13.5, 1.6);
  L(g, t => { poly(t, [[7, 13], [21, 13], [23, 18], [19, 24.5], [9, 24.5], [5, 18]], '1'); poly(t, [[7, 13], [10, 13], [9, 24.5], [5, 18]], '0'); poly(t, [[18, 13], [21, 13], [23, 18], [19, 24.5]], '2'); }, { noShade: true });
  sh(11, 5, 10, 0.5, 1.4); sh(17, 5, 18.5, 0.5, 1.4); sh(14, 4.5, 14, 1, 1.2);
  L(g, t => { poly(t, [[9, 5], [19, 5], [21, 9], [19, 13.5], [9, 13.5], [7, 9]], '1'); poly(t, [[9, 5], [11, 5], [10, 13.5], [7, 9]], '0'); poly(t, [[17, 5], [19, 5], [21, 9], [19, 13.5]], '2'); }, { noShade: true });
  // Rückenkristalle
  sh(10.5, 22, 8, 9, 2.5, '0', '1'); sh(17.5, 22, 20.5, 8.5, 2.5, '1', '2'); sh(14, 23, 14, 12.5, 2.1, '0', '2');
});

A('mon_kristallo_icon', [
  '......3..3......',
  '.....303303.....',
  '.3..33333333..3.',
  '303.30111123.313',
  '303.30311323.313',
  '3023303113233023',
  '3023301111233023',
  '.30230133123023.',
  '.30233333333023.',
  '..330113312233..',
  '...3013003223...',
  '...3013003223...',
  '...3011331223...',
  '....31233123....',
  '....33333333....',
  '................'
]);

// =====================================================================
//  6 WURMLI – Drachenwurm (Drache/Boden): schaut aus einem Erdhaufen, winzige Hörner, freche Zunge
// =====================================================================
function mound(g, pts, crumbs) {
  crumbs.forEach(c => L(g, t => ell(t, c[0], c[1], c[2], c[3], '1')));
  L(g, t => poly(t, pts, '2'), { sh: 0, hl: 1 });
}
function wurmli(g, k) {
  // Schwanzspitze schaut rechts aus dem Haufen
  L(g, t => { stroke(t, [[30.5, 34.5], [32, 30.5], [33.5, 28.5]], 1.6, 1, '1'); poly(t, [[33, 29.5], [31.8, 26.5], [34.3, 24.5], [36.2, 27.5], [34.8, 30]], '1'); });
  // Erdhaufen
  mound(g, [[3, 39], [4, 36], [8, 33.2], [13, 31.6], [20, 31], [27, 31.6], [32, 33.6], [35.5, 36], [36.5, 39]], [[5, 32.3, 1.5, 1.2], [36, 32.5, 1.3, 1.1]]);
  fleck(g, [[8, 36], [11, 34], [13, 37], [29, 35], [32, 37], [26, 33], [34, 37], [16, 35]], '3');
  fleck(g, [[7, 37], [15, 37], [28, 37], [31, 35], [12, 33], [24, 37]], '1');
  ell(g, 20, 33.2, 6.4, 1.9, '3');
  // Leib mit Rückenzacken
  L(g, t => { poly(t, [[24.3, 23], [27.4, 21.8], [26.2, 24.8]], '2'); poly(t, [[25.6, 26.3], [28.8, 26.3], [26.2, 29]], '2'); poly(t, [[24.8, 30], [27.5, 31.2], [24.5, 32.6]], '2'); }, { noShade: true });
  L(g, t => { stroke(t, [[21, 33], [23, 27.5], [20, 21.5]], 4, 3.8, '1'); stroke(t, [[19.3, 33], [21, 27.5], [18.3, 22]], 2.3, 2.3, '0'); }, { sh: 1 });
  mcurve(g, [[17, 25], [21, 26]], '1'); mcurve(g, [[18, 28], [22, 29]], '1'); mcurve(g, [[17, 31], [21, 31]], '1');
  // Hörnchen
  L(g, t => { stroke(t, [[13, 12.5], [12, 10.5], [12.5, 8.8]], 1.2, 0.5, '0'); stroke(t, [[20.5, 12.5], [22, 10.5], [21.5, 8.8]], 1.2, 0.5, '0'); }, { noShade: true });
  // Kopf
  L(g, t => { ell(t, 16.5, 17.5, 7.8, 6.4, '1'); ell(t, 12.2, 20.3, 5.2, 3.2, '0'); }, { sh: 2 });
  // Gesicht
  eye(g, 10, 13, k, { big: true }); eye(g, 17, 13, k, { big: true, right: true });
  fleck(g, [[9, 19], [12, 19]], '3');
  patch(g, 10, 23, ['3223', '3223', '3223', ' 33 ']);                        // freche Zunge
  if (k === 'h') { patch(g, 9, 20, ['333333', '322223', '322223']); patch(g, 26, 10, SWEAT); }
  else { pline(g, [[7, 21], [10, 22], [15, 22]], '3'); put(g, 16, 21, '3'); }
}
fronts('wurmli', wurmli);

// Rückansicht: Hinterkopf mit Hörnchen, Rückenzacken laufen den Leib hinab in den Erdhaufen
S('mon_wurmli_back', 28, 28, g => {
  L(g, t => { stroke(t, [[4.5, 21], [3.5, 17], [2.5, 15]], 1.5, 1, '1'); poly(t, [[2, 16], [0.5, 13], [3, 11], [5, 13.5], [4, 16]], '1'); });
  mound(g, [[0, 27], [1, 23], [5, 20], [11, 18.5], [18, 18.5], [23, 20], [26, 23], [27, 27]], [[25.5, 19, 1.3, 1.1]]);
  fleck(g, [[4, 23], [7, 25], [21, 22], [23, 25], [10, 22], [19, 25]], '3'); fleck(g, [[5, 25], [22, 24], [9, 24]], '1');
  ell(g, 14, 20.5, 5.5, 1.8, '3');
  L(g, t => stroke(t, [[14, 21], [13, 16], [14.5, 12]], 3.6, 3.4, '1'), { sh: 1 });
  L(g, t => { stroke(t, [[11, 4], [9.8, 2.2], [10.2, 0.8]], 1.1, 0.5, '0'); stroke(t, [[19, 4], [20.5, 2.2], [20, 0.8]], 1.1, 0.5, '0'); }, { noShade: true });
  L(g, t => { ell(t, 15, 8, 6.6, 5.4, '1'); ell(t, 20.5, 10, 3.2, 2.4, '1'); }, { sh: 2 });
  patch(g, 20, 6, ['33', '03', '33']);
  // Rückenzacken
  for (const p of [[14, 6], [13, 10], [12, 14], [12, 18]]) L(g, t => poly(t, [[p[0] - 1.6, p[1] + 1.5], [p[0], p[1] - 2], [p[0] + 1.6, p[1] + 1.5]], '2'), { noShade: true });
});

A('mon_wurmli_icon', [
  '....3......3....',
  '...303....303...',
  '...3333333333...',
  '...3000000023...',
  '..303311331123..',
  '..300311031123..',
  '.30133113311123.',
  '.30000001111123.',
  '.30300300111223.',
  '..3333333112223.',
  '...3223.333333..',
  '...3223..31123..',
  '.33333333311233.',
  '3222222223112323',
  '3222122222212223',
  '.33333333333333.'
]);

// =====================================================================
//  7 LINDWURM – Schlangendrache (Drache/Boden): aufgerollt, gehörnter Kopf erhoben, lange Barteln
// =====================================================================
function lindwurm(g, k) {
  // Erdbrocken
  L(g, t => ell(t, 2.5, 37.5, 2.2, 1.5, '2'), { hl: 1, sh: 0 }); L(g, t => ell(t, 37.5, 37.8, 1.8, 1.2, '2'), { hl: 1, sh: 0 });
  // Schwanzspitze
  L(g, t => { stroke(t, [[33, 31], [36.5, 27], [36.5, 22]], 2.2, 1.2, '1'); poly(t, [[35, 22.5], [34, 18.5], [37, 15.5], [39.5, 19], [38.5, 22.5]], '1'); });
  // Hals (hinter den Windungen angesetzt), Rückenzacken
  const neck = bez([25, 26], [31, 13], [20.5, 10.5], 16);
  L(g, t => { for (let i = 3; i < neck.length - 5; i += 3) { const p = neck[i]; poly(t, [[p[0] + 1, p[1] - 3.5], [p[0] + 6, p[1] - 3.5], [p[0] + 3, p[1] + 1.5]], '2'); } }, { noShade: true });
  L(g, t => { stroke(t, neck, 4.6, 3.8, '1'); stroke(t, neck.map(p => [p[0] - 2.2, p[1] + 1.2]), 2.2, 1.8, '0'); }, { sh: 1 });
  mcurve(g, [[22, 14], [25, 17]], '1'); mcurve(g, [[22, 18], [26, 20]], '1'); mcurve(g, [[21, 22], [25, 23]], '1');
  // Windungen: unten breit, darüber schmaler
  L(g, t => { ell(t, 19.5, 33.5, 16.5, 4.6, '1'); ell(t, 18.5, 35.5, 13.5, 1.8, '0'); }, { sh: 1 });
  L(g, t => { ell(t, 19, 27, 12.6, 4.2, '1'); ell(t, 18, 28.8, 10, 1.6, '0'); }, { sh: 1 });
  fleck(g, [[9, 26], [13, 25], [17, 25], [21, 25], [25, 26], [28, 27], [7, 32], [11, 31], [15, 32], [19, 31], [23, 32], [27, 31], [31, 32], [34, 33]], '2');
  // Hörner
  L(g, t => stroke(t, [[15, 6], [17.5, 2], [21.5, 0.8]], 1.3, 0.6, '1'), { noShade: true });
  L(g, t => stroke(t, [[19.5, 7], [24.5, 4], [30.5, 2.5]], 1.6, 0.6, '0'), { noShade: true });
  // Kopf
  L(g, t => { ell(t, 16, 10.5, 6.4, 5.4, '1'); ell(t, 8.5, 12.5, 6.6, 3.8, '1'); ell(t, 9, 14.3, 5.2, 1.9, '0'); }, { sh: 1 });
  L(g, t => poly(t, [[12, 17], [13.5, 22], [16, 17]], '0'), { noShade: true });     // Kinnbart
  // Barteln
  pline(g, [[6, 16], [5, 19], [6, 22], [8, 24], [10, 23]], '3'); pline(g, [[2, 14], [0, 16], [0, 19], [1, 21]], '3');
  // Gesicht: strenges Auge unter schräger Braue
  if (k === 'n') patch(g, 10, 6, ['   3333', '333003 ', ' 300333', ' 303333', '  3333 ']);
  else if (k === 'b') patch(g, 10, 6, ['   3333', '333    ', '       ', ' 33333 ']);
  else patch(g, 11, 6, ['33   ', '  33 ', '    3', '  33 ', '33   ']);
  fleck(g, [[4, 11], [6, 11]], '3');
  pline(g, [[1, 13], [0, 12]], '3'); put(g, 0, 14, '3');                       // Zungenspitze
  if (k === 'h') { patch(g, 3, 13, ['33333', '32223', '33333']); patch(g, 8, 2, SWEAT); }
  else { pline(g, [[3, 14], [6, 15], [11, 15]], '3'); put(g, 12, 14, '3'); put(g, 5, 16, '0'); put(g, 9, 16, '0'); }
}
fronts('lindwurm', lindwurm);

// Rückansicht: Windungen unten, der Hals wölbt sich links empor, der Kopf blickt nach rechts hinten,
// die Hörner weisen zum Betrachter
S('mon_lindwurm_back', 28, 28, g => {
  L(g, t => { stroke(t, [[3.5, 21], [2, 17], [2.5, 14]], 1.6, 1, '1'); poly(t, [[1.5, 15], [0.5, 11.5], [3, 9], [5, 12], [4, 15]], '1'); });
  const neck = bez([10, 19], [4.5, 9], [13.5, 7.5], 14);
  L(g, t => { for (let i = 3; i < neck.length - 4; i += 3) { const q = neck[i]; poly(t, [[q[0] - 1, q[1] - 2.8], [q[0] - 5, q[1] - 2.6], [q[0] - 2.2, q[1] + 1.2]], '2'); } }, { noShade: true });
  L(g, t => stroke(t, neck, 3.4, 2.9, '1'), { sh: 1 });
  mcurve(g, [[8, 16], [11, 15]], '2'); mcurve(g, [[7, 13], [10, 12]], '2'); mcurve(g, [[8, 10], [11, 9]], '2');
  L(g, t => { ell(t, 14, 23.6, 12.4, 3.6, '1'); ell(t, 13, 25.2, 10, 1.3, '0'); }, { sh: 1 });
  L(g, t => { ell(t, 14.5, 19.3, 9.4, 3, '1'); ell(t, 13.5, 20.4, 7.2, 1.1, '0'); }, { sh: 1 });
  fleck(g, [[8, 18], [11, 18], [15, 18], [19, 18], [22, 19], [5, 23], [9, 22], [13, 22], [17, 22], [21, 22], [24, 23]], '2');
  L(g, t => stroke(t, [[16.5, 4.5], [14.5, 1.8], [11.5, 0.8]], 1.1, 0.5, '1'), { noShade: true });
  L(g, t => { ell(t, 16.5, 7.5, 4.6, 3.8, '1'); ell(t, 21.5, 9, 3.6, 2.4, '1'); }, { sh: 1 });
  L(g, t => stroke(t, [[14.5, 5.5], [10.5, 3.5], [6, 3]], 1.3, 0.5, '0'), { noShade: true });
  patch(g, 19, 6, ['333', ' 03']); pline(g, [[24, 10], [26, 12], [25, 15], [26, 17]], '3'); put(g, 25, 8, '3');
});

A('mon_lindwurm_icon', [
  '...........3333.',
  '.........3300003',
  '.....3333003333.',
  '...3301111123...',
  '.33011333311123.',
  '3001111303111123',
  '3031111133111123',
  '3000000011111223',
  '.333333301112223',
  '.3.3..3300112223',
  '3..3....30112223',
  '3...33333011223.',
  '..33300011112233',
  '.300111111112223',
  '.322111111122223',
  '..3333333333333.'
]);

// =====================================================================
//  8 NEBULOR – Nebelgeist (Geist/Eis), Entwicklung von Nebling: turmhohe Schwade, wirbelnde Arme,
//    frostiger Atem, Eiskristalle statt Tröpfchen
// =====================================================================
const SNOW = ['  3  ', '3 3 3', ' 333 ', '3 3 3', '  3  '];
function nebulor(g, k) {
  patch(g, 34, 0, SNOW); patch(g, 35, 27, SPARK_S); patch(g, 0, 1, SPARK_S); put(g, 37, 21, '3'); put(g, 1, 38, '3');
  // wirbelnde Arme, oben zur Spirale eingerollt
  const armL = bez([12, 17], [1, 19], [3, 10], 12).concat(bez([3, 10], [4, 4], [9, 6], 8));
  const armR = bez([28, 18], [39, 21], [37, 11], 12).concat(bez([37, 11], [36, 5], [31, 7], 8));
  L(g, t => stroke(t, armL, 2.9, 1.3, '0'), { sh: 1, hl: 0 }); L(g, t => stroke(t, armR, 2.9, 1.3, '0'), { sh: 1, hl: 0 });
  mcurve(g, [[5, 16], [4, 13], [5, 9], [7, 8]], '1'); mcurve(g, [[35, 17], [36, 14], [35, 10], [33, 9]], '1');
  // Leib: hohe Schwade, läuft nach rechts unten in eine Fahne aus
  L(g, t => {
    ell(t, 20, 10, 9, 7, '0'); ell(t, 13.5, 8.5, 4.8, 4.6, '0'); ell(t, 26.5, 8, 4.8, 4.6, '0'); ell(t, 20, 5.5, 6, 4, '0');
    ell(t, 20, 20, 9.5, 8.5, '0'); ell(t, 13, 18, 4.5, 4.5, '0'); ell(t, 27.5, 18, 4.5, 4.5, '0');
    poly(t, [[11, 21], [10, 28], [12, 33], [15, 28], [17, 36], [20, 30], [23, 38], [27, 39], [32, 39], [35, 36], [31, 35], [30, 29], [30, 21]], '0');
  }, { sh: 2, hl: 0 });
  // Schwadenlinien und Brustwirbel
  mcurve(g, [[12, 6], [14, 5], [16, 6]], '1'); mcurve(g, [[25, 5], [27, 5], [29, 7]], '1');
  mcurve(g, [[18, 26], [20, 24], [23, 24], [25, 26], [24, 28], [21, 28], [20, 27]], '1');
  mcurve(g, [[13, 26], [13, 29]], '1'); mcurve(g, [[18, 31], [18, 33]], '1'); mcurve(g, [[24, 32], [25, 35]], '1'); mcurve(g, [[28, 31], [29, 34]], '1');
  dither(g, 22, 32, 35, 39, '1', '0', 0);
  // frostiger Atem: Eiswölkchen wachsen nach links unten, Flocken stieben davon
  L(g, t => ell(t, 11.5, 20.5, 1.9, 1.5, '0'), { hl: 0 }); L(g, t => ell(t, 7, 24.5, 2.8, 2.1, '0'), { hl: 0 }); L(g, t => ell(t, 3.5, 30, 3.2, 2.5, '0'), { hl: 0 });
  patch(g, 0, 21, SPARK_S); patch(g, 7, 30, SNOW); put(g, 2, 25, '3'); put(g, 11, 27, '3'); put(g, 5, 35, '3');
  // Eiszapfen unter dem rechten Arm
  patch(g, 34, 21, ['303', '303', ' 3 ']);
  // Eiskristall auf dem Kopf
  patch(g, 18, 0, ['  3  ', ' 303 ', '30003', ' 303 ']);
  // Gesicht: strenger Blick, pustender Mund
  eye(g, 13, 9, k, { big: true }); eye(g, 22, 9, k, { big: true, right: true });
  if (k === 'n') { patch(g, 12, 7, ['33    ', '  3333']); patch(g, 22, 7, ['    33', '3333  ']); }
  if (k === 'h') { patch(g, 16, 16, ['33333', '32223', '32223', '33333']); patch(g, 30, 1, SWEAT); }
  else patch(g, 15, 16, [' 33 ', '3223', '3223', ' 33 ']);
  fleck(g, [[27, 15], [28, 15], [29, 15]], '2');
}
fronts('nebulor', nebulor);

// Rückansicht: Schwade von hinten, Arme rollen sich nach oben ein, Wirbel auf dem Rücken
S('mon_nebulor_back', 28, 28, g => {
  patch(g, 23, 0, SNOW); put(g, 1, 1, '3'); put(g, 2, 22, '3'); patch(g, 0, 17, SPARK_S);
  const aL = bez([8, 12], [0, 14], [2, 6], 10).concat(bez([2, 6], [3, 2], [6.5, 4], 6));
  const aR = bez([20, 12], [28, 14], [26, 7], 10).concat(bez([26, 7], [25, 3], [21.5, 5], 6));
  L(g, t => stroke(t, aL, 2.1, 1, '0'), { sh: 1, hl: 0 }); L(g, t => stroke(t, aR, 2.1, 1, '0'), { sh: 1, hl: 0 });
  L(g, t => {
    ell(t, 14, 7, 6.5, 5, '0'); ell(t, 9.5, 6, 3.5, 3.3, '0'); ell(t, 18.5, 5.5, 3.5, 3.3, '0'); ell(t, 14, 4, 4.2, 3, '0');
    ell(t, 14, 14, 6.8, 6, '0'); ell(t, 9, 12.5, 3.2, 3.2, '0'); ell(t, 19.5, 12.5, 3.2, 3.2, '0');
    poly(t, [[7, 14], [6, 19], [8, 23], [10, 19], [12, 25], [14, 21], [16, 26], [19, 27], [23, 27], [25, 25], [22, 24], [21, 20], [21, 14]], '0');
  }, { sh: 2, hl: 0 });
  mcurve(g, [[10, 11], [13, 9], [16, 10], [17, 13], [15, 15], [12, 14], [12, 12]], '1');
  mcurve(g, [[10, 4], [12, 3], [14, 4]], '1'); mcurve(g, [[9, 18], [9, 20]], '1'); mcurve(g, [[13, 20], [13, 22]], '1'); mcurve(g, [[18, 21], [19, 24]], '1');
  dither(g, 15, 22, 26, 27, '1', '0', 0);
  patch(g, 12, 0, [' 3 ', '303', ' 3 ']);
});

A('mon_nebulor_icon', [
  '......3333......',
  '....33000033....',
  '...3000000003...',
  '.33300000000333.',
  '3003330000333003',
  '3033033003303303',
  '3003033003303003',
  '.33300000000333.',
  '...3000330003...',
  '...3000330013...',
  '...3000000013...',
  '...3000000113...',
  '...3111011013...',
  '....313113113...',
  '.....3.3133113..',
  '........3..33...'
]);

// =====================================================================
//  9 ORAKULON – Wahrsagergeist (Psycho/Glitzer), Entwicklung von Orakli: grosse Kristallkugel mit Gesicht,
//    Turban mit Juwel, schwebende Hände, Karten und Sterne
// =====================================================================
const CARD = ['33333', '30003', '30303', '33033', '30303', '30003', '33333'];
function orakulon(g, k) {
  patch(g, 34, 20, SPARK_L); patch(g, 1, 0, SPARK_S); patch(g, 36, 0, SPARK_S); put(g, 3, 9, '3'); put(g, 1, 33, '3'); put(g, 38, 33, '3'); patch(g, 2, 22, SPARK_S);
  // schwebende Karten
  patch(g, 1, 12, CARD); patch(g, 34, 27, CARD);
  // Gewand mit Quasten (das Kissen von Orakli ist zum wehenden Schleier geworden)
  L(g, t => stroke(t, [[9, 34], [5, 38]], 1.1, 1.7, '1')); L(g, t => stroke(t, [[30, 34], [33, 38.5]], 1.1, 1.5, '1'));
  L(g, t => poly(t, [[10, 32], [30, 32], [31, 36], [28, 39], [25, 36], [22, 39], [19, 36], [16, 39], [13, 36], [10, 39], [8, 36]], '2'), { sh: 1 });
  fleck(g, [[12, 35], [16, 34], [20, 35], [24, 34], [28, 35]], '0');
  // Sockelkragen
  L(g, t => poly(t, [[12, 29], [28, 29], [31, 33], [9, 33]], '1'), { sh: 1 });
  mcurve(g, [[11, 31], [29, 31]], '3');
  // Kugel (gläsern: heller Glanz oben links)
  L(g, t => { ell(t, 20, 18, 12.6, 12.6, '1'); ell(t, 16, 14.5, 7.5, 6.5, '0'); ell(t, 22, 21.5, 6, 5, '0'); }, { sh: 2, hl: 0 });
  patch(g, 9, 20, SPARK_S); patch(g, 28, 15, SPARK_S); fleck(g, [[24, 26], [16, 26]], '3');
  // Gesicht: geheimnisvoll halb geschlossene Augen, wissendes Lächeln
  if (k === 'n') {
    patch(g, 12, 15, ['33333', '30033', '30333', ' 333 ']); patch(g, 22, 15, ['33333', '30033', '30333', ' 333 ']);
    patch(g, 11, 13, ['33    ', '  3333']); patch(g, 22, 13, ['3333  ', '    33']);
  } else if (k === 'b') { patch(g, 12, 16, ['3   3', ' 333 ']); patch(g, 22, 16, ['3   3', ' 333 ']); patch(g, 11, 13, ['33    ', '  3333']); patch(g, 22, 13, ['3333  ', '    33']); }
  else { eye(g, 12, 14, k, { big: true }); eye(g, 22, 14, k, { big: true, right: true }); }
  if (k === 'h') { patch(g, 18, 21, ['333', '323', '323', '333']); patch(g, 33, 3, SWEAT); }
  else patch(g, 17, 22, ['3    3', ' 3333 ']);
  fleck(g, [[19, 19], [20, 19]], '2');
  // schwebende Hände, beschwörend um die Kugel gelegt
  for (const sd of [0, 1]) {
    const m = q => sd ? [39 - q[0], q[1]] : q;
    L(g, t => { const c = m([8.5, 27.5]), th = m([11, 25.5]); ell(t, c[0], c[1], 2.9, 2.5, '0'); ell(t, th[0], th[1], 1.2, 1.5, '0'); }, { sh: 1, hl: 0 });
    const a1 = m([7, 28]), a2 = m([9, 28]); put(g, a1[0], a1[1], '2'); put(g, a2[0], a2[1], '2');
  }
  // Turban mit Punkten, Juwel und Knoten
  L(g, t => { ell(t, 20, 7, 12.4, 6.8, '2'); rect(t, 0, 11, 39, 39, '.'); }, { sh: 0, hl: 1 });
  mcurve(g, [[9, 9], [14, 5], [19, 3]], '1'); mcurve(g, [[31, 9], [26, 5], [21, 3]], '1'); mcurve(g, [[8, 10], [32, 10]], '3');
  fleck(g, [[11, 5], [14, 2], [25, 2], [28, 4], [11, 8], [29, 8], [15, 8], [25, 8]], '0');
  patch(g, 17, 3, ['  33  ', ' 3003 ', '300013', '301113', ' 3113 ', '  33  ']);
  L(g, t => ell(t, 32.5, 9, 2.4, 2.2, '2'), { noShade: true });
  L(g, t => { stroke(t, [[33.5, 10.5], [37, 13.5]], 1.5, 0.8, '2'); stroke(t, [[32.5, 11.5], [34, 17]], 1.4, 0.8, '2'); }, { noShade: true });
}
fronts('orakulon', orakulon);

// Rückansicht: Turban von hinten, Knoten mit zwei Zipfeln über der Kugel
S('mon_orakulon_back', 28, 28, g => {
  patch(g, 0, 0, SPARK_S); put(g, 26, 2, '3'); patch(g, 23, 12, ['3333', '3003', '3033', '3003', '3333']); patch(g, 1, 13, SPARK_S);
  L(g, t => stroke(t, [[6, 23], [3, 26.5]], 0.9, 1.3, '1')); L(g, t => stroke(t, [[22, 23], [24.5, 26.5]], 0.9, 1.3, '1'));
  L(g, t => poly(t, [[6, 22], [22, 22], [23, 25], [21, 27.9], [19, 25], [16.5, 27.9], [14, 25], [11.5, 27.9], [9, 25], [7, 27.9], [5, 25]], '2'), { sh: 1 });
  fleck(g, [[8, 24], [12, 23], [16, 24], [20, 23]], '0');
  L(g, t => poly(t, [[8, 20], [20, 20], [22, 23], [6, 23]], '1'), { sh: 1 });
  mcurve(g, [[7, 22], [21, 22]], '3');
  L(g, t => { ell(t, 14, 12, 9.3, 9.3, '1'); ell(t, 10.5, 13.5, 4.5, 4.5, '0'); ell(t, 17.5, 16, 3, 3, '0'); }, { sh: 2, hl: 0 });
  patch(g, 18, 11, SPARK_S); fleck(g, [[8, 17], [20, 17]], '3');
  L(g, t => { ell(t, 14, 5.5, 9.6, 5.6, '2'); rect(t, 0, 9, 27, 27, '.'); }, { sh: 0, hl: 1 });
  mcurve(g, [[6, 7], [10, 4], [14, 2]], '1'); mcurve(g, [[22, 7], [18, 4], [14, 2]], '1'); mcurve(g, [[5, 8], [23, 8]], '3');
  fleck(g, [[8, 3], [11, 6], [17, 6], [20, 3], [7, 6], [21, 6]], '0');
  L(g, t => ell(t, 14, 9, 2.1, 1.9, '2'), { noShade: true });
  L(g, t => { stroke(t, [[13, 10.5], [11, 15.5]], 1.3, 0.7, '2'); stroke(t, [[15, 10.5], [17, 16.5]], 1.3, 0.7, '2'); }, { noShade: true });
});

A('mon_orakulon_icon', [
  '....33333333....',
  '...3221331223...',
  '..320230032023..',
  '.32222301322223.',
  '.32202233220223.',
  '.33333333333333.',
  '.30000000001123.',
  '.30333000333123.',
  '.30033000033123.',
  '.31000000001123.',
  '.32103000031223.',
  '..321033331223..',
  '...3211111223...',
  '..333333333333..',
  '..322022202223..',
  '..33.333.333.3..'
]);

// =====================================================================
//  10 SCHLUNDOR – Schlund (Boden/Geist), Entwicklung von Bodenlos: riesiger Rachen im Boden, gezackte Zähne
//     rund um den Rand, mehrere glühende Augen in der Tiefe, Risse im Erdreich
// =====================================================================
// Zahnreihe entlang eines Ellipsenbogens (Winkel in Grad, Spitze zeigt zur Mitte hin)
function teeth(g, cx, cy, rx, ry, a0, a1, n, len, wid) {
  for (let i = 0; i < n; i++) {
    const a = (a0 + (a1 - a0) * (i + 0.5) / n) * Math.PI / 180, da = wid / 2 / Math.hypot(rx * Math.sin(a), ry * Math.cos(a));
    const p1 = [cx + Math.cos(a - da) * rx, cy + Math.sin(a - da) * ry], p2 = [cx + Math.cos(a + da) * rx, cy + Math.sin(a + da) * ry];
    const bx = cx + Math.cos(a) * rx, by = cy + Math.sin(a) * ry, l = len * (0.8 + 0.4 * ((i * 7) % 3) / 2);
    const tip = [bx - Math.cos(a) * l * 0.55, by - Math.sin(a) * l];
    const t = G(g.w, g.h); poly(t, [p1, p2, tip], '0');
    for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) if (t[y][x] === '0') g[y][x] = (at(t, x + 1, y) === '.' && at(t, x - 1, y) !== '.') ? '1' : '0';
  }
}
function schlundor(g, k) {
  // Risse im Erdreich ringsum
  pline(g, [[5, 11], [3, 8], [4, 5], [1, 2]], '3'); pline(g, [[3, 8], [0, 9]], '3');
  pline(g, [[34, 10], [37, 7], [36, 4], [38, 1]], '3'); pline(g, [[37, 7], [39, 8]], '3');
  pline(g, [[21, 5], [19, 3], [20, 0]], '3'); pline(g, [[19, 3], [16, 2]], '3');
  // Erdbrocken
  L(g, t => ell(t, 10.5, 3, 1.8, 1.4, '1')); L(g, t => ell(t, 29.5, 2.5, 1.5, 1.2, '1'));
  // aufgebrochener Rand aus Erdschollen
  L(g, t => poly(t, [[0, 27], [0.5, 20], [3, 16], [4, 11], [9, 10], [12, 6], [17, 8], [21, 5], [27, 8], [31, 6], [35, 10], [39, 13], [38, 18], [39.9, 22], [39, 28], [39.9, 33], [37, 36], [35, 39.9], [29, 38.5], [25, 39.9], [19, 38.5], [14, 39.9], [10, 38.5], [4, 39], [3, 35], [0, 33]], '1'), { sh: 1 });
  mark(g, 7, 15, 4, 11, '3'); mark(g, 14, 10, 12, 6, '3'); mark(g, 25, 10, 27, 8, '3'); mark(g, 34, 15, 39, 13, '3');
  mark(g, 37, 28, 39, 28, '3'); mark(g, 31, 37, 29, 39, '3'); mark(g, 19, 37, 19, 39, '3'); mark(g, 9, 37, 10, 39, '3'); mark(g, 3, 30, 0, 33, '3'); mark(g, 3, 22, 0, 20, '3');
  // Innenwand, Dunkelheit
  L(g, t => ell(t, 20, 24, 17, 12, '2'), { noShade: true });
  ell(g, 20, 25, 16, 10.6, '3');
  // Zähne: hinten hängen sie herab, vorn ragen sie auf
  teeth(g, 20, 25, 16, 10.6, 200, 340, 8, 3.4, 3.4);
  teeth(g, 20, 25, 16, 10.6, 22, 158, 7, 3.8, 3.8);
  // Augen in der Tiefe
  if (k === 'n') {
    patch(g, 10, 21, ['000    ', '000000 ', '0033000', '0033000', ' 00000 ']); patch(g, 23, 21, ['    000', ' 000000', '0003300', '0003300', ' 00000 ']);
    patch(g, 5, 24, ['000', '030']); patch(g, 32, 24, ['000', '030']); patch(g, 18, 28, ['0000', '0330']);
  } else if (k === 'b') {
    patch(g, 10, 23, ['0     0', ' 00000 ']); patch(g, 23, 23, ['0     0', ' 00000 ']);
    patch(g, 5, 25, ['000']); patch(g, 32, 25, ['000']); patch(g, 18, 29, ['0000']);
  } else {
    patch(g, 10, 21, ['00     ', '  000  ', '     00', '  000  ', '00     ']); patch(g, 23, 21, ['     00', '  000  ', '00     ', '  000  ', '     00']);
    patch(g, 5, 24, ['0 0', ' 0 ']); patch(g, 32, 24, ['0 0', ' 0 ']); patch(g, 18, 28, ['0  0', ' 00 ']);
    patch(g, 24, 0, SWEAT);
  }
}
fronts('schlundor', schlundor);

// Rückansicht: der Rachen von der anderen Seite, die Augen schielen nach hinten
S('mon_schlundor_back', 28, 28, g => {
  pline(g, [[4, 6], [2, 3], [3, 0]], '3'); pline(g, [[23, 6], [26, 3], [25, 0]], '3'); pline(g, [[14, 2], [13, 0]], '3');
  L(g, t => poly(t, [[0, 18], [0.5, 12], [3, 9], [4, 5], [8, 5], [11, 2.5], [15, 4], [19, 2.5], [23, 5], [27, 7], [26.5, 12], [27.9, 16], [27.9, 22], [26, 25], [23, 27], [18, 27.9], [13, 27], [9, 27.9], [5, 26], [1, 24]], '1'), { sh: 1 });
  mark(g, 6, 10, 4, 6, '3'); mark(g, 12, 6, 11, 3, '3'); mark(g, 19, 6, 20, 3, '3'); mark(g, 24, 11, 27, 8, '3');
  mark(g, 25, 20, 27, 21, '3'); mark(g, 18, 25, 18, 27, '3'); mark(g, 9, 25, 8, 27, '3'); mark(g, 3, 19, 0, 19, '3');
  L(g, t => ell(t, 14, 15.5, 11.6, 8.6, '2'), { noShade: true });
  ell(g, 14, 16.3, 10.8, 7.5, '3');
  teeth(g, 14, 16.3, 10.8, 7.5, 200, 340, 7, 2.8, 3);
  teeth(g, 14, 16.3, 10.8, 7.5, 20, 160, 6, 3, 3.4);
  patch(g, 8, 14, [' 0000', '00030', '0000 ']); patch(g, 16, 14, [' 0000', '00030', '0000 ']);
  patch(g, 13, 19, ['000', '003']); patch(g, 5, 16, ['00', '03']);
});

A('mon_schlundor_icon', [
  '..3....3.....3..',
  '...3...3....3...',
  '....33333333....',
  '..331111111133..',
  '.31133333333113.',
  '3113030303033113',
  '3133333333333123',
  '3130003333000323',
  '3130303333030323',
  '3133333003333323',
  '3133333333333323',
  '3123030303033223',
  '.31200000000223.',
  '.33122222222233.',
  '..333122221333..',
  '....33333333....'
]);

// =====================================================================
//  11 MAMABÄR – Bärenmutter (Normal/Kampf): aufrecht, Schürze mit Herz, Nudelholz in der erhobenen Pranke,
//     die andere Pranke in die Hüfte gestemmt
// =====================================================================
function mamabaer(g, k) {
  // Füsse
  L(g, t => { ell(t, 12.5, 36.8, 5.2, 2.4, '1'); ell(t, 26.5, 36.8, 5.2, 2.4, '1'); }, { sh: 1 });
  patch(g, 8, 38, ['3 3 3']); patch(g, 22, 38, ['3 3 3']);
  // Rumpf mit breiten Schultern
  L(g, t => { ell(t, 19, 27, 12.8, 10.3, '1'); ell(t, 19, 21.5, 12.6, 5.4, '1'); }, { sh: 2 });
  // Schürze: Latz, Rock mit Tasche, Herz
  L(g, t => poly(t, [[13, 19], [25, 19], [25, 25], [29, 27], [30, 35.5], [8, 35.5], [9, 27], [13, 25]], '0'), { noShade: true });
  for (let x = 9; x <= 29; x += 2) put(g, x, 36, '0');
  line(g, 13, 19, 11, 16, '3'); line(g, 25, 19, 27, 16, '3');
  mcurve(g, [[10, 27], [28, 27]], '1');
  patch(g, 16, 29, ['3333333', '3111113', '3000003', '3000003', ' 33333 ']);
  patch(g, 17, 21, ['33 33', '33333', ' 333 ', '  3  ']);
  // linker Arm in die Hüfte gestemmt
  L(g, t => { stroke(t, [[8.5, 21], [3.5, 25.5], [7, 30]], 3, 2.6, '1'); ell(t, 8, 30.5, 2.8, 2.5, '1'); }, { sh: 1 });
  // rechter Arm angewinkelt erhoben
  L(g, t => stroke(t, [[29, 22], [35.5, 23.5], [34, 19]], 3, 2.7, '1'), { sh: 1 });
  // Nudelholz: dicke Walze mit zwei dünnen Griffen
  L(g, t => stroke(t, [[31.6, 19.4], [31, 21.4]], 0.8, 0.8, '0'), { noShade: true });
  L(g, t => stroke(t, [[36.1, 3.8], [36.6, 1.7]], 0.8, 0.8, '0'), { noShade: true });
  L(g, t => poly(t, [[30.4, 14.2], [32.8, 4.6], [38.2, 6], [35.8, 15.6]], '0'), { sh: 1, hl: 0 });
  fleck(g, [[37, 7], [36, 11]], '1');
  // Pranke um den Griff
  L(g, t => ell(t, 32.6, 17.3, 3.1, 2.6, '1'), { sh: 1 });
  put(g, 31, 17, '3'); put(g, 33, 17, '3'); put(g, 35, 17, '3');
  // Ohren
  L(g, t => { ell(t, 9.5, 4.5, 3.6, 3.4, '1'); ell(t, 9.5, 4.8, 1.6, 1.5, '2'); ell(t, 25.5, 4, 3.6, 3.4, '1'); ell(t, 25.5, 4.3, 1.6, 1.5, '2'); }, { noShade: true });
  // Kopf mit heller Schnauze
  L(g, t => { ell(t, 17.5, 11, 9.8, 8.2, '1'); ell(t, 15.5, 15.2, 5.6, 3.6, '0'); }, { sh: 2 });
  patch(g, 14, 12, ['3333', '3333', ' 33 ']); put(g, 15, 12, '0');
  // Gesicht: strenger Blick unter wuchtigen, schrägen Brauen
  if (k !== 'h') { patch(g, 9, 6, ['33     ', '333333 ', '  33333']); patch(g, 19, 6, ['     33', ' 333333', '33333  ']); }
  if (k === 'n') { patch(g, 11, 9, ['3003', '3033', ' 33 ']); patch(g, 20, 9, ['3003', '3033', ' 33 ']); }
  else if (k === 'b') { patch(g, 11, 10, ['3333']); patch(g, 20, 10, ['3333']); }
  else { eye(g, 10, 6, k, { big: true }); eye(g, 20, 6, k, { big: true, right: true }); }
  if (k === 'h') { patch(g, 12, 15, ['33333333', '32222223', ' 322223 ', '  3333  ']); patch(g, 2, 8, SWEAT); }
  else { patch(g, 12, 16, [' 333333 ', '3      3']); put(g, 15, 15, '3'); put(g, 16, 15, '3'); }
}
fronts('mamabaer', mamabaer);

// Rückansicht: breiter Rücken, Schürzenband mit Schleife, Nudelholz in der erhobenen Pranke (links)
S('mon_mamabaer_back', 28, 28, g => {
  // Nudelholz und erhobener Arm
  L(g, t => stroke(t, [[3.2, 2.2], [3, 1]], 0.7, 0.7, '0'), { noShade: true });
  L(g, t => poly(t, [[2.4, 10.8], [1.4, 3.8], [5.4, 3.2], [6.4, 10.2]], '0'), { sh: 1, hl: 0 });
  L(g, t => { stroke(t, [[7, 17], [2.8, 17.5], [4, 13.5]], 2.5, 2.3, '1'); ell(t, 4.4, 12.6, 2.5, 2.2, '1'); }, { sh: 1 });
  // Rumpf, Schürze schaut an den Seiten hervor
  L(g, t => { ell(t, 14.5, 21, 10, 8.5, '1'); ell(t, 14.5, 16.5, 9.5, 4, '1'); }, { sh: 2 });
  L(g, t => { poly(t, [[5, 21], [8, 21], [8, 27.9], [4, 27.9]], '0'); poly(t, [[21, 21], [24, 21], [25, 27.9], [21, 27.9]], '0'); }, { noShade: true });
  // rechter Arm in die Hüfte gestemmt
  L(g, t => { stroke(t, [[22, 16], [26, 19.5], [23.5, 23]], 2.4, 2.1, '1'); }, { sh: 1 });
  // Schürzenbänder: Nackenband, Taillenband mit Schleife
  mcurve(g, [[10, 13], [14, 15], [19, 13]], '3'); mcurve(g, [[5, 21], [24, 21]], '3');
  patch(g, 10, 18, ['333   333', '3003 3003', '300333003', '3003 3003', '333 3 333', '  3   3  ', '  3   3  ']); fleck(g, [[14, 20]], '0');
  // Ohren und Hinterkopf
  L(g, t => { ell(t, 8.6, 3.4, 3.1, 3, '1'); ell(t, 20.4, 3.4, 3.1, 3, '1'); ell(t, 8.6, 3.8, 1.2, 1.1, '2'); ell(t, 20.4, 3.8, 1.2, 1.1, '2'); }, { noShade: true });
  L(g, t => ell(t, 14.5, 8, 7.2, 5.8, '1'), { sh: 2 });
  mcurve(g, [[11, 11], [14, 12], [18, 11]], '2');
});

A('mon_mamabaer_icon', [
  '..33........33..',
  '.3113......3113.',
  '.31213333331213.',
  '.31100000000113.',
  '.30111111111123.',
  '.30331111113323.',
  '.30133311333123.',
  '.30113111131123.',
  '.30113111131123.',
  '.30110000001123.',
  '.30100033000123.',
  '.32100033000123.',
  '.32200333300223.',
  '..3220300003223.',
  '...3322222233...',
  '.....333333.....'
]);

module.exports = { sprites };
