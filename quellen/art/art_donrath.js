// DONRATH – Krone des Sturms (legendär, Elektro/Flug): geflügelter Hirsch mit weissem Fell, dunklen (indigo) Schwingen mit
// hellen Federspitzen und Goldband, goldenem Geweih und einer Krone aus Blitzen zwischen den Geweihspitzen.
// Dazu: Effektbilder der Attacke STURMKRONE und die Kacheln des Sturmwalds (Ruinen).
// Gleicher Maler wie art_mon.js (Formen -> Schattierung -> Kontur). Exportiert { sprites: { key: {w,h,px:[rows]} } }.
'use strict';
const { G, L, ell, poly, stroke, bez, line, mark, patch, rect, dither, put, at } = require('./art_mon.js')._tools;
const sprites = {};
function S(key, w, h, draw) { const g = G(w, h); draw(g); sprites[key] = { w, h, px: g.map(r => r.join('')) }; }
function A(key, rows) { const w = rows[0].length; rows.forEach((r, i) => { if (r.length !== w) throw new Error(key + ' Zeile ' + i + ': ' + r.length + ' statt ' + w); }); sprites[key] = { w, h: rows.length, px: rows.map(r => r.replace(/ /g, '.')) }; }
const NS = { noShade: true };
const mx = (w, p) => [w - 1 - p[0], p[1]];

// =============================================================================================
//  Vorderansicht 48x48: Hirsch in Dreiviertelansicht nach links, Kopf erhoben, Schwingen als grosses V nach oben gespreizt,
//  goldenes Geweih mit Blitzkrone. Licht von oben links. Fell 0 -> 1 -> 2, Kontur 3; Schwingen 2 mit Federkanten 3,
//  Deckfedern-Schuppen und Kielen in 1, weissen Spitzen; Gold 1 mit Glanz 0 und Schatten 2.
// =============================================================================================
const P = (g, pts, c) => pts.forEach(([x, y]) => put(g, x, y, c));
const inside = (g, x, y) => { const c = at(g, x, y); return c !== '.' && c !== '3'; };
const tint = (g, pts, from, to) => pts.forEach(([x, y]) => { if (at(g, x, y) === from) put(g, x, y, to); });
const Y = 2;      // Körper 2 Pixel tiefer: oben Platz für Geweih und Krone

// Linker Flügel (der rechte ist gespiegelt): Vorderkante von der Schulter zur Spitze oben links, Hinterkante mit fünf Federzacken.
const WING = [[25, 23], [20, 17], [14, 11], [8, 6], [3, 2], [1, 1], [1, 5], [0, 9], [2, 10], [1, 14], [3, 15], [3, 19], [6, 19], [7, 23], [11, 22], [12, 26], [16, 24], [18, 28], [23, 27]];
const TIPS = [[[1, 5], [0, 9], [2, 9.5], [3, 6]], [[1, 11], [1, 14], [3, 15], [4, 11.5]], [[3, 16], [3, 19], [6, 19], [6.5, 16.5]], [[7, 20], [7, 23], [11, 22], [10, 20]], [[12, 23], [12, 26], [16, 24], [15, 22.5]]];
const SEPS = [[[6, 5], [2.5, 9.5]], [[9, 8], [3.5, 15]], [[12, 11], [6.5, 19]], [[15, 14], [11, 22]], [[18, 17], [16, 24]]];
const QUILLS = [[[5, 5], [2, 8]], [[8, 8], [2, 13]], [[11, 11], [4, 17]], [[14, 14], [8, 21]], [[17, 17], [13, 23]], [[20, 20], [18, 26]]];
function wing(g, side) {
  const m = p => (side ? [47 - p[0], p[1]] : [p[0], p[1]]), M = (a, b, c) => { const A = m(a), B = m(b); mark(g, Math.round(A[0]), Math.round(A[1]), Math.round(B[0]), Math.round(B[1]), c); };
  L(g, t => poly(t, WING.map(m), '2'), { sh: 1, hl: 0 });
  for (const tip of TIPS) L(g, t => poly(t, tip.map(m), '0'), { noShade: true, ol: false });
  for (const q of [[1, 8], [2, 14], [4, 18], [9, 22], [14, 24]]) { const Q = m(q); if (at(g, Q[0], Q[1]) === '0') put(g, Q[0], Q[1], '1'); }   // Spitzen unten beschattet
  if (side) for (const [a, b] of QUILLS.slice(0, 4)) M(a, b, '1');               // Kiele der Handschwingen (nur rechts – links liegt der Kopf davor)
  for (const [a, b] of SEPS) M(a, b, '3');                                       // Federkanten
  // Deckfedern: helles Band entlang des Flügelbugs mit gewellter Unterkante. Links liegt der Kopf davor: dort bleibt der
  // Flügel dunkel, damit sich der weisse Kopf klar abhebt (nur die äussere Hälfte bekommt das Band).
  if (!side) { L(g, t => poly(t, [[12, 9.6], [4, 2.4], [2, 1.2], [5, 5.6], [8, 8.4], [11, 11.4], [13, 12.4]], '1'), { noShade: true, ol: false }); for (const q of [[5, 6], [8, 9], [11, 12]]) { put(g, q[0], q[1], '3'); if (inside(g, q[0] + 1, q[1] - 1)) put(g, q[0] + 1, q[1] - 1, '2'); } M([13, 10], [4, 3], '0'); return; }
  L(g, t => poly(t, [[25, 22], [14, 11], [4, 2.4], [2, 1.2], [5, 5.6], [8, 8.4], [11, 11.4], [14, 14.4], [17, 17.4], [20, 20.4], [23, 23.4]].map(m), '1'), { noShade: true, ol: false });
  for (const q of [[5, 6], [8, 9], [11, 12], [14, 15], [17, 18], [20, 21]]) { const Q = m(q); put(g, Q[0], Q[1], '3'); const R = m([q[0] + 1, q[1] - 1]); if (inside(g, R[0], R[1])) put(g, R[0], R[1], '2'); }
  // Flügelbug: helle Vorderkante
  M([24, 21], [13, 10], '0'); M([13, 10], [4, 3], '0');
}

function face(g, kind) {
  if (kind === 'n') {
    P(g, [[14, 11 + Y], [15, 11 + Y], [16, 11 + Y], [17, 11 + Y]], '3');                                  // Oberlid
    P(g, [[14, 12 + Y], [17, 12 + Y]], '3'); put(g, 15, 12 + Y, '0'); put(g, 16, 12 + Y, '1');             // Lichtpunkt, goldene Iris
    P(g, [[15, 13 + Y], [16, 13 + Y]], '3'); put(g, 13, 11 + Y, '3');                                      // Unterlid, Wimper vorn
  } else if (kind === 'b') {
    P(g, [[13, 12 + Y], [14, 12 + Y], [15, 13 + Y], [16, 13 + Y], [17, 12 + Y]], '3');
  } else {
    P(g, [[14, 11 + Y], [15, 12 + Y], [16, 13 + Y], [16, 11 + Y], [14, 13 + Y]], '3');                      // zusammengekniffen
  }
  P(g, [[7, 10 + Y], [8, 10 + Y], [7, 11 + Y]], '3'); put(g, 8, 11 + Y, '2');                               // Nase mit Nüster
  if (kind === 'h') { P(g, [[9, 13 + Y], [10, 13 + Y], [11, 13 + Y], [10, 14 + Y]], '3'); put(g, 10, 13 + Y, '2'); }   // Maul auf
  else P(g, [[9, 13 + Y], [10, 13 + Y], [11, 13 + Y]], '1');                                                  // Maullinie
}

// Geweih: zwei goldene Stangen wie eine Lyra, je eine Sprosse; dazwischen auf dem Kopf die KRONE AUS BLITZEN:
// drei gezackte Blitzspitzen auf einem Stirnreif, umgeben von Funken. Von Hand gesetzt (keine Kontur-Gitter).
const CROWN = [
  ' 3   3   3 ',
  '303 303 303',
  '3003300 3003'.slice(0, 11),
  '30033003003',
  '30000000003',
  '31010101013',
  '33333333333'
];
const CROWN_HURT = [
  '           ',
  ' 3       3 ',
  '303     303',
  '30033 33003',
  '30000000003',
  '31010101013',
  '33333333333'
];
function antlers(g, kind) {
  L(g, t => {
    P(t, [[14, 10], [13, 9], [12, 8], [11, 7], [10, 6], [9, 5], [9, 4], [8, 3], [8, 2], [13, 10], [12, 9], [11, 8], [10, 7]], '1');      // ferne Stange (links)
    P(t, [[10, 5], [11, 4], [11, 3], [11, 2]], '1');                                                                                      // ... Sprosse
    P(t, [[20, 10], [21, 9], [22, 8], [23, 7], [24, 6], [25, 5], [25, 4], [26, 3], [26, 2], [21, 10], [22, 9], [23, 8], [24, 7]], '1');  // nahe Stange (rechts)
    P(t, [[24, 5], [23, 4], [23, 3], [23, 2]], '1');
  }, { noShade: true });
  P(g, [[12, 8], [10, 6], [22, 8], [24, 6], [8, 3], [26, 3]], '0'); P(g, [[14, 10], [20, 10], [11, 7], [23, 7]], '2');    // Glanz / Schatten
  // Krone (11 breit) mittig auf dem Kopf, x 12..22, y 3..9
  const rows = kind === 'h' ? CROWN_HURT : CROWN;
  rows.forEach((r, dy) => { for (let dx = 0; dx < r.length; dx++) if (r[dx] !== ' ') put(g, 12 + dx, 3 + dy, r[dx]); });
  // Blitz-Funken über den Zacken und an den Geweihspitzen
  if (kind !== 'h') {
    for (const [x, y] of [[13, 1], [17, 0], [21, 1]]) { put(g, x, y, '0'); P(g, [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]].filter(([a, b]) => b >= 0 && at(g, a, b) === '.'), '3'); }
    for (const [x, y] of [[7, 0], [27, 0]]) { put(g, x, y, '0'); P(g, [[x - 1, y], [x + 1, y], [x, y + 1]].filter(([a, b]) => at(g, a, b) === '.'), '3'); }
  }
}

function front(kind) {
  return g => {
    const B = 0;        // Körperlage (Rumpf etwas höher -> lange, schlanke Hirschbeine)
    wing(g, 0); wing(g, 1);
    // --- Schweif: wehende, gefiederte Quaste ---
    L(g, t => poly(t, [[36, 27 + B], [40, 25 + B], [43, 26 + B], [42, 28 + B], [45, 30 + B], [42, 31 + B], [44.5, 34.5 + B], [40, 33 + B], [37, 31 + B]], '0'), { sh: 1, hl: 0 });
    mark(g, 39, 28 + B, 42, 29 + B, '1'); mark(g, 39, 30 + B, 42, 33 + B, '1');
    // --- ferne Beine (eine Stufe dunkler) ---
    L(g, t => stroke(t, [[35, 32], [37.4, 38], [36.4, 43.6]], 1.05, 0.8, '1'), { sh: 1, hl: 0 });
    L(g, t => stroke(t, [[21.5, 32], [20.8, 38], [20.2, 43.6]], 1.0, 0.8, '1'), { sh: 1, hl: 0 });
    // --- Rumpf ---
    L(g, t => ell(t, 28, 29.5 + B, 9.5, 4.8, '0'), { sh: 2, hl: 1 });
    for (let x = 19; x <= 38; x++) { tint(g, [[x, 32 + B], [x, 33 + B]], '0', '1'); tint(g, [[x, 33 + B]], '1', '2'); }     // Bauch im Schatten
    // --- nahe Beine: schlank, mit Knie und Sprunggelenk ---
    L(g, t => stroke(t, [[24.4, 31], [24.8, 37], [24, 43.6]], 1.2, 0.8, '0'), { sh: 1, hl: 0 });
    L(g, t => { stroke(t, [[32.6, 30], [34.8, 35.6], [34.4, 38.6], [33.6, 43.6]], 1.3, 0.8, '0'); }, { sh: 1, hl: 0 });
    // Hufe: schwarz, goldener Kronrand, Glanzpunkt
    for (const [x, far] of [[19, true], [23, false], [32.6, false], [35.6, true]]) {
      const X = Math.round(x);
      P(g, [[X, 43], [X + 1, 43], [X + 2, 43]], '1'); P(g, [[X, 44], [X + 1, 44], [X + 2, 44], [X, 45], [X + 1, 45], [X + 2, 45]], far ? '2' : '3'); put(g, X, 44, far ? '1' : '2');
      P(g, [[X - 1, 43], [X - 1, 44], [X - 1, 45], [X + 3, 43], [X + 3, 44], [X + 3, 45], [X, 46], [X + 1, 46], [X + 2, 46]], '3');
    }
    // --- Hals mit Brustmähne ---
    L(g, t => {
      stroke(t, [[24, 26], [21, 20 + Y], [18, 14 + Y]], 3.0, 2.4, '0');
      poly(t, [[20, 20 + Y], [17.5, 22 + Y], [18.5, 23.5 + Y], [16, 25.5 + Y], [18, 26.5 + Y], [16.6, 29 + Y], [19.4, 29.2 + Y], [19, 31.6 + Y], [22, 30.5 + Y], [25, 31], [27, 27], [25, 21 + Y]], '0');
    }, { sh: 1, hl: 0 });
    mark(g, 18, 23 + Y, 20, 25 + Y, '1'); mark(g, 17, 27 + Y, 20, 28 + Y, '1'); mark(g, 19, 30 + Y, 22, 30 + Y, '1'); mark(g, 22, 23 + Y, 23, 27 + Y, '1');
    // --- goldene Blitz-Zeichnung auf Schulter und Schenkel ---
    const zig = pts => { for (let k = 1; k < pts.length; k++) { mark(g, pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1], '1'); mark(g, pts[k - 1][0], pts[k - 1][1] + 1, pts[k][0], pts[k][1] + 1, '2'); } for (let k = 1; k < pts.length; k++) mark(g, pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1], '1'); put(g, pts[0][0], pts[0][1], '0'); };
    zig([[26, 25 + B], [28, 26 + B], [27, 28 + B], [29, 29 + B]]); zig([[33, 26 + B], [35, 27 + B], [34, 29 + B], [36, 30 + B]]);
    // --- Kopf, nach oben links gereckt (vor dem dunklen Flügel) ---
    L(g, t => { ell(t, 17.5, 11.5 + Y, 4.8, 3.6, '0'); poly(t, [[15, 9 + Y], [8.5, 9.5 + Y], [7.5, 11.5 + Y], [9, 13 + Y], [13, 14 + Y], [16, 14.5 + Y]], '0'); }, { sh: 1, hl: 0 });
    tint(g, [[11, 14 + Y], [12, 14 + Y], [13, 14 + Y], [14, 14 + Y], [15, 14 + Y], [16, 15 + Y], [17, 15 + Y], [18, 15 + Y], [19, 14 + Y], [20, 14 + Y]], '0', '1');   // Kinn im Schatten
    // Ohr mit dunkler Innenseite
    L(g, t => poly(t, [[20, 10 + Y], [25, 7.5 + Y], [23, 11.5 + Y]], '0'), { sh: 1, hl: 0 });
    P(g, [[23, 9 + Y], [22, 10 + Y], [24, 8 + Y]], '2'); put(g, 21, 10 + Y, '1');
    antlers(g, kind);
    face(g, kind);
    if (kind === 'h') { P(g, [[29, 6], [29, 7], [28, 8], [30, 8], [29, 9]], '3'); put(g, 29, 8, '0'); }     // Schweisstropfen
  };
}
S('mon_donrath_front', 48, 48, front('n'));
S('mon_donrath_front_blink', 48, 48, front('b'));
S('mon_donrath_front_hurt', 48, 48, front('h'));

// ---------------------------------------------------------------------------------------------
//  Rückansicht 32x32 (eigenes Donrath im Kampf): Rücken zwischen den erhobenen Schwingen, Kopf von hinten mit Geweih und Krone
// ---------------------------------------------------------------------------------------------
const WB = [[14, 19], [10, 13], [6, 7], [2, 2], [1, 1], [1, 5], [0, 8], [2, 9], [1, 12], [3, 13], [3, 16], [6, 16], [7, 19], [10, 19], [11, 21], [14, 21]];
const WB_TIPS = [[[1, 5], [0, 8], [2, 8.5], [3, 5.5]], [[1, 10], [1, 12], [3, 13], [4, 10.5]], [[3, 14], [3, 16], [6, 16], [6, 14]], [[7, 17], [7, 19], [10, 19], [9.5, 17]]];
const WB_SEPS = [[[5, 5], [2.5, 9]], [[7, 8], [3.5, 13]], [[9, 11], [6.5, 16]], [[11, 14], [10, 19]]];
S('mon_donrath_back', 32, 32, g => {
  for (const side of [0, 1]) {
    const m = p => (side ? [31 - p[0], p[1]] : p), M = (a, b, c) => { const A = m(a), B = m(b); mark(g, Math.round(A[0]), Math.round(A[1]), Math.round(B[0]), Math.round(B[1]), c); };
    L(g, t => poly(t, WB.map(m), '2'), { sh: 1, hl: 0 });
    for (const tip of WB_TIPS) L(g, t => poly(t, tip.map(m), '0'), { noShade: true, ol: false });
    for (const [a, b] of WB_SEPS) M(a, b, '3');
    // Deckfedern-Band mit gewellter Kante und heller Flügelbug
    L(g, t => poly(t, [[14, 18.5], [3, 2.6], [1.6, 1.4], [4, 5.4], [6, 7.6], [8, 10.4], [10, 12.6], [12, 15.4], [14, 17.6]].map(m), '1'), { noShade: true, ol: false });
    for (const q of [[4, 6], [6, 8], [8, 11], [10, 13], [12, 16]]) { const Q = m(q); put(g, Q[0], Q[1], '3'); }
    M([13, 18], [3, 3], '0');
  }
  // Hinterbeine, schlank, mit Hufen
  L(g, t => { stroke(t, [[12, 25], [11.6, 29.4]], 1.05, 0.85, '0'); stroke(t, [[20, 25], [20.4, 29.4]], 1.05, 0.85, '0'); }, { sh: 1, hl: 0 });
  for (const x of [10, 19]) { P(g, [[x, 29], [x + 1, 29], [x + 2, 29]], '1'); P(g, [[x, 30], [x + 1, 30], [x + 2, 30]], '3'); put(g, x, 30, '2'); P(g, [[x - 1, 29], [x - 1, 30], [x + 3, 29], [x + 3, 30], [x, 31], [x + 1, 31], [x + 2, 31]], '3'); }
  // Rumpf von hinten mit Bauchschatten und goldener Blitz-Zeichnung auf dem Rücken
  L(g, t => ell(t, 16, 22.5, 7, 4.6, '0'), { sh: 1, hl: 0 });
  for (let x = 10; x <= 22; x++) tint(g, [[x, 26]], '0', '1');
  P(g, [[11, 20], [12, 21], [11, 22], [12, 23]], '1'); P(g, [[20, 20], [19, 21], [20, 22], [19, 23]], '1'); put(g, 11, 20, '0'); put(g, 20, 20, '0');
  // Stummelschweif, buschig
  L(g, t => ell(t, 16, 24.5, 2.4, 2.2, '0'), { sh: 1, hl: 0 }); put(g, 16, 25, '1');
  // Hals und Hinterkopf mit Mähne
  L(g, t => stroke(t, [[16, 20], [16, 15], [16, 11]], 2.9, 2.5, '0'), { sh: 1, hl: 0 });
  mark(g, 17, 13, 17, 18, '1');
  L(g, t => { ell(t, 16, 9.5, 3.6, 3, '0'); poly(t, [[12.6, 9], [8.6, 6.6], [11.6, 10.6]], '0'); poly(t, [[19.4, 9], [23.4, 6.6], [20.4, 10.6]], '0'); }, { sh: 1, hl: 0 });
  P(g, [[10, 7], [11, 8], [21, 7], [20, 8]], '2');
  // Geweih (Lyra) und Krone von hinten
  L(g, t => {
    P(t, [[14, 7], [13, 6], [12, 5], [11, 4], [11, 3], [10, 2], [10, 1], [12, 4], [12, 3]], '1');
    P(t, [[17, 7], [18, 6], [19, 5], [20, 4], [20, 3], [21, 2], [21, 1], [19, 4], [19, 3]], '1');
  }, { noShade: true });
  P(g, [[12, 5], [19, 5]], '0');
  [' 3 3 3 ', '3030303', '3000003', '3101013', '3333333'].forEach((r, dy) => { for (let dx = 0; dx < r.length; dx++) if (r[dx] !== ' ') put(g, 12 + dx, 2 + dy, r[dx]); });
  for (const [x, y] of [[13, 0], [17, 0]]) { put(g, x, y, '0'); for (const [a, b] of [[x - 1, y], [x + 1, y], [x, y + 1]]) if (at(g, a, b) === '.') put(g, a, b, '3'); }
});

// ---------------------------------------------------------------------------------------------
//  Menübild 16x16: Kopf von vorn mit Geweih, Blitzkrone und kleinen Schwingen
// ---------------------------------------------------------------------------------------------
S('mon_donrath_icon', 16, 16, g => {
  const M = p => [15 - p[0], p[1]];
  for (const m of [p => p, M]) L(g, t => poly(t, [[4, 11], [0.5, 8.5], [0, 13], [2, 15], [5, 14]].map(m), '2'), { sh: 0, hl: 0 });           // Schwingen hinter dem Kopf
  for (const m of [p => p, M]) { const a = m([1, 10]), b = m([1, 13]); mark(g, a[0], a[1], b[0], b[1], '0'); }                               // helle Federspitzen
  for (const m of [p => p, M]) L(g, t => poly(t, [[5.5, 7.5], [1.5, 6], [3, 8.5], [5, 9.5]].map(m), '0'), { sh: 1, hl: 0 });                // Ohren
  L(g, t => { ell(t, 7.5, 10, 3.4, 3.2, '0'); poly(t, [[5.4, 11], [9.6, 11], [9, 14.6], [6, 14.6]], '0'); }, { sh: 1, hl: 0 });           // Kopf
  // Geweih und Krone mit drei Blitz-Zacken (eine Ebene, gemeinsame Kontur)
  L(g, t => {
    const P = (pts, c) => pts.forEach(([x, y]) => put(t, x, y, c));
    P([[6, 6], [5, 5], [5, 4], [9, 6], [10, 5], [10, 4]], '1');
    P([[4, 3], [5, 3], [6, 3], [7, 3], [8, 3], [9, 3], [10, 3], [11, 3], [4, 2], [4, 1], [7, 2], [8, 2], [7, 1], [8, 1], [7, 0], [11, 2], [11, 1]], '0');
  }, NS);
  put(g, 6, 10, '3'); put(g, 9, 10, '3'); put(g, 7, 14, '3'); put(g, 8, 14, '3'); put(g, 7, 8, '1'); put(g, 8, 8, '1');
});

// ---------------------------------------------------------------------------------------------
//  Kacheln des Sturmwalds (16x16): moosige Steinplatten (Boden), Säulenstumpf und Ruinenmauer (Objekte, Hintergrund durchsichtig)
// ---------------------------------------------------------------------------------------------
A('t_flagstone', [            // alte, unregelmässig verlegte Steinplatten mit Moos in den Fugen
  '2000000200000000',
  '2000000200000100',
  '2001000200000000',
  '2000000200000000',
  '2000000211111111',
  '2111111222222122',
  '2222122200000002',
  '0000000200000002',
  '0010000200100002',
  '0000000200000002',
  '0000000200000002',
  '1111111211111112',
  '2212222222222222',
  '2000000000200000',
  '2000100000200000',
  '2111111111211111'
]);
A('t_ruin_col', [
  '................',
  '.....3.33.......',
  '....3033033.....',
  '....30000013....',
  '...3333333333...',
  '...3011111123...',
  '....30101023....',
  '....30101023....',
  '....31101023....',
  '....30111023....',
  '....30101123....',
  '....30101023....',
  '....31101023....',
  '...3333333333...',
  '..311111111123..',
  '..333333333333..'
]);
A('t_ruin_wall', [
  '..3333.....333..',
  '.300003...30003.',
  '3000000333000003',
  '3000000200000003',
  '3222222222222223',
  '3001000020000103',
  '3000000020001003',
  '3222222222222223',
  '3000200000002003',
  '3010200010002003',
  '3000200000002013',
  '3222222222222223',
  '3001000020000003',
  '3000010020000103',
  '3222222222222223',
  '3333333333333333'
]);

module.exports = { sprites };
