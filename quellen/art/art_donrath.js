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

// Blitz-Zickzack als dicke helle Linie mit dunkler Kontur
function bolt(g, pts, w) { L(g, t => { for (let i = 1; i < pts.length; i++) stroke(t, [pts[i - 1], pts[i]], w || 0.75, w || 0.75, '0'); }, NS); }

// Ein Flügel aus einzelnen Federn (jede Feder eigene Ebene -> dunkle Trennlinien). side 0 = links, 1 = rechts gespiegelt.
function wing(g, W, root, feathers, coverts, band) {
  const m = p => (root.side ? mx(W, p) : p);
  for (const f of feathers) {
    L(g, t => {
      stroke(t, [f.a, f.b, f.c].map(m), f.r0, f.r1, '2');
      stroke(t, [f.b2 || f.b, f.c].map(m), f.r0 * 0.75, f.r1, '0');       // helle Federspitze
    }, { sh: 1, hl: 0 });
  }
  L(g, t => poly(t, coverts.map(m), '2'), { sh: 1, hl: 1 });
  if (band) L(g, t => stroke(t, band.map(m), 0.9, 0.7, '1'), { sh: 0, hl: 1 });
}

// ---------------------------------------------------------------------------------------------
//  Vorderansicht 48x48 (kind: 'n' normal, 'b' blinzeln, 'h' getroffen)
// ---------------------------------------------------------------------------------------------
// Linker Flügel als V nach oben: Vorderkante (Arm) von der Schulter zur Spitze oben links, Hinterkante mit Federzacken.
const WING = [[25, 23], [20, 17], [14, 11], [8, 6], [3, 2], [1, 1], [1, 5], [0, 9], [2, 10], [1, 14], [3, 15], [3, 19], [6, 19], [7, 23], [11, 22], [12, 26], [16, 24], [18, 28], [23, 27]];
const TIPS = [[[1, 5], [0, 9], [2, 9.5], [3, 6]], [[1, 11], [1, 14], [3, 15], [4, 11.5]], [[3, 16], [3, 19], [6, 19], [6.5, 16.5]], [[7, 20], [7, 23], [11, 22], [10, 20]], [[12, 23], [12, 26], [16, 24], [15, 22.5]]];
const SEPS = [[[6, 5], [2.5, 9.5]], [[9, 8], [3.5, 15]], [[12, 11], [6.5, 19]], [[15, 14], [11, 22]], [[18, 17], [16, 24]]];
function wingL(g, side, dx) {
  const m = p => (side ? [47 - p[0] + (dx | 0), p[1]] : [p[0] + (dx | 0), p[1]]);
  L(g, t => poly(t, WING.map(m), '2'), { sh: 1, hl: 0 });
  for (const tip of TIPS) L(g, t => poly(t, tip.map(m), '0'), { noShade: true, ol: false });
  for (const [a, b] of SEPS) { const A = m(a), B = m(b); mark(g, A[0], A[1], B[0], B[1], '3'); }
  // Arm (helle Vorderkante) und Goldband
  for (const [a, b] of [[[24, 21], [13, 10]], [[13, 10], [4, 3]]]) { const A = m(a), B = m(b); mark(g, A[0], A[1], B[0], B[1], '0'); }
  for (const [a, b] of [[[22, 22], [14, 15]], [[14, 15], [9, 11]]]) { const A = m(a), B = m(b); mark(g, A[0], A[1], B[0], B[1], '1'); }
}

function face(g, kind) {
  const Y = 2;
  if (kind === 'n') { patch(g, 15, 10 + Y, ['333', '301', '333']); put(g, 18, 11 + Y, '1'); }           // goldenes Auge mit Lichtpunkt
  else if (kind === 'b') { patch(g, 15, 11 + Y, ['3333']); }
  else { patch(g, 15, 9 + Y, ['3  ', ' 33', '3  ']); }
  patch(g, 7, 10 + Y, ['33', '33']);                                                                     // Nase
  if (kind === 'h') { patch(g, 9, 13 + Y, ['3333', ' 33 ']); patch(g, 26, 8, [' 3 ', '303', '303', ' 3 ']); }   // Maul auf, Schweisstropfen
  put(g, 19, 9 + Y, '1'); put(g, 20, 9 + Y, '1');                                                       // goldenes Stirnzeichen
}

function front(kind) {
  return g => {
    const Y = 2;      // Körper 2 Pixel tiefer: oben Platz für Geweih und Blitzkrone
    wingL(g, 0, 0); wingL(g, 1, 0);
    // Schweif
    L(g, t => poly(t, [[36, 29 + Y], [41, 28 + Y], [44, 31 + Y], [43, 34 + Y], [45, 37 + Y], [40, 36 + Y], [37, 33 + Y]], '0'), { sh: 1, hl: 0 });
    mark(g, 40, 31 + Y, 43, 34 + Y, '1');
    // hintere (ferne) Beine
    L(g, t => stroke(t, [[35, 33 + Y], [37.5, 39], [36, 44]], 1.5, 1.0, '1'), { sh: 1, hl: 0 });
    L(g, t => stroke(t, [[21, 33 + Y], [19.5, 40], [19, 44]], 1.4, 1.0, '1'), { sh: 1, hl: 0 });
    // Rumpf
    L(g, t => ell(t, 28, 30.5 + Y, 9.5, 5, '0'), { sh: 2, hl: 1 });
    // vordere (nahe) Beine
    L(g, t => stroke(t, [[24, 33 + Y], [24, 40], [23.5, 44]], 1.6, 1.0, '0'), { sh: 1, hl: 0 });
    L(g, t => stroke(t, [[33, 33 + Y], [34.5, 39.5], [33.5, 44]], 1.7, 1.0, '0'), { sh: 1, hl: 0 });
    for (const [x, c] of [[18, '2'], [22, '3'], [32, '3'], [35, '2']]) patch(g, x, 44, ['111', c + c + c, c + c + c]);
    // Hals (schräg nach oben links) mit Brustmähne
    L(g, t => { stroke(t, [[24, 27 + Y], [21, 20 + Y], [18, 14 + Y]], 3.0, 2.4, '0'); poly(t, [[19, 27 + Y], [19, 22 + Y], [21, 24 + Y], [22, 20 + Y], [24, 23 + Y], [26, 21 + Y], [28, 27 + Y], [25, 31 + Y], [21, 30 + Y]], '0'); }, { sh: 1, hl: 0 });
    mark(g, 21, 25 + Y, 22, 28 + Y, '1'); mark(g, 25, 24 + Y, 25, 28 + Y, '1');
    // Goldzeichnung an der Flanke
    mark(g, 29, 27 + Y, 33, 27 + Y, '1'); mark(g, 33, 27 + Y, 35, 30 + Y, '1'); mark(g, 30, 30 + Y, 32, 32 + Y, '1');
    // Kopf, nach oben links gereckt (liegt vor dem dunklen linken Flügel)
    L(g, t => { ell(t, 17.5, 11.5 + Y, 4.8, 3.6, '0'); poly(t, [[15, 9 + Y], [8.5, 9.5 + Y], [7.5, 11.5 + Y], [9, 13 + Y], [13, 14 + Y], [16, 14.5 + Y]], '0'); }, { sh: 1, hl: 0 });
    mark(g, 10, 13 + Y, 14, 13 + Y, '1');                                     // Kinnlinie
    L(g, t => poly(t, [[20, 10 + Y], [25, 7.5 + Y], [23, 11.5 + Y]], '0'), { sh: 1, hl: 0 });   // Ohr
    put(g, 23, 9 + Y, '2'); put(g, 22, 10 + Y, '2');
    // Geweih und Blitzkrone pixelgenau, in EINER Ebene (gemeinsame Kontur, keine Gitter aus Umrisslinien):
    // zwei goldene Stangen mit je einer Sprosse; die Sprossen tragen die weisse Zickzack-Krone von Spitze zu Spitze.
    L(g, t => {
      const P = (pts, c) => pts.forEach(([x, y]) => put(t, x, y, c));
      P([[15, 10], [14, 9], [13, 8], [12, 7], [11, 6], [10, 5], [9, 5], [15, 9], [14, 8], [13, 7], [14, 6], [14, 5]], '1');
      P([[19, 10], [20, 9], [21, 8], [22, 7], [23, 6], [24, 5], [25, 5], [19, 9], [20, 8], [21, 7], [20, 6], [20, 5]], '1');
      // Zickzack-Krone, 2 Pixel dick: Spitzen bei x = 11, 17, 23, Täler auf den Sprossen (x = 14, 20), Enden auf den Stangen
      const K = [[9, 3], [11, 0], [14, 3], [17, 0], [20, 3], [23, 0], [25, 3]], yAt = x => { for (let k = 1; k < K.length; k++) if (x <= K[k][0]) { const [x0, y0] = K[k - 1], [x1, y1] = K[k]; return Math.round(y0 + (y1 - y0) * (x - x0) / (x1 - x0)); } return 3; };
      const on = x => kind !== 'h' || x <= 14 || x >= 20;        // getroffen: die Krone flackert und reisst in der Mitte ab
      for (let x = 9; x <= 25; x++) { if (!on(x)) continue; const a = yAt(x), b = x < 25 ? yAt(x + 1) : a; for (let y = Math.min(a, b); y <= Math.max(a, b) + 1; y++) put(t, x, y, '0'); }
    }, NS);
    put(g, 13, 8, '0'); put(g, 21, 8, '0');                    // Glanz auf dem Gold
    face(g, kind);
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
    const m = p => (side ? [31 - p[0], p[1]] : p);
    L(g, t => poly(t, WB.map(m), '2'), { sh: 1, hl: 0 });
    for (const tip of WB_TIPS) L(g, t => poly(t, tip.map(m), '0'), { noShade: true, ol: false });
    for (const [a, b] of WB_SEPS) { const A = m(a), B = m(b); mark(g, A[0], A[1], B[0], B[1], '3'); }
    { const A = m([13, 18]), B = m([3, 3]); mark(g, A[0], A[1], B[0], B[1], '0'); }
    { const A = m([12, 19]), B = m([7, 12]); mark(g, A[0], A[1], B[0], B[1], '1'); }
  }
  // Hinterbeine und Rumpf von hinten
  L(g, t => { stroke(t, [[11, 26], [10.5, 31]], 1.4, 1.1, '1'); stroke(t, [[21, 26], [21.5, 31]], 1.4, 1.1, '1'); }, { sh: 1, hl: 0 });
  L(g, t => ell(t, 16, 24.5, 7.5, 5, '0'), { sh: 2, hl: 1 });
  mark(g, 12, 21, 14, 23, '1'); mark(g, 20, 21, 18, 23, '1');                       // Goldzeichnung auf dem Rücken
  L(g, t => ell(t, 16, 27.5, 2.6, 2.4, '0'), { sh: 1, hl: 0 });                    // Stummelschweif
  // Hals und Hinterkopf
  L(g, t => { stroke(t, [[16, 21], [16.5, 15], [17, 11]], 2.8, 2.4, '0'); }, { sh: 1, hl: 0 });
  L(g, t => { ell(t, 17, 9.5, 3.6, 3, '0'); poly(t, [[13.5, 9], [10, 7], [12.5, 10.5]], '0'); poly(t, [[20.5, 9], [24, 7], [21.5, 10.5]], '0'); }, { sh: 1, hl: 0 });
  put(g, 12, 8, '2'); put(g, 22, 8, '2');
  // Geweih und Blitzkrone (eine Ebene)
  L(g, t => {
    const P = (pts, c) => pts.forEach(([x, y]) => put(t, x, y, c));
    P([[15, 7], [14, 6], [13, 5], [12, 4], [11, 4], [14, 5], [14, 4]], '1');
    P([[19, 7], [20, 6], [21, 5], [22, 4], [23, 4], [20, 5], [20, 4]], '1');
    const K = [[11, 2], [12.5, 0], [14, 2], [17, 0], [20, 2], [21.5, 0], [23, 2]], yAt = x => { for (let k = 1; k < K.length; k++) if (x <= K[k][0]) { const [x0, y0] = K[k - 1], [x1, y1] = K[k]; return Math.round(y0 + (y1 - y0) * (x - x0) / (x1 - x0)); } return 2; };
    for (let x = 11; x <= 23; x++) { const a = yAt(x), b = x < 23 ? yAt(x + 1) : a; for (let y = Math.min(a, b); y <= Math.max(a, b) + 1; y++) put(t, x, y, '0'); }
  }, NS);
});

// ---------------------------------------------------------------------------------------------
//  Menübild 16x16: Kopf von vorn mit Geweih, Blitzkrone und kleinen Schwingen
// ---------------------------------------------------------------------------------------------
S('mon_donrath_icon', 16, 16, g => {
  const M = p => [15 - p[0], p[1]];
  for (const m of [p => p, M]) L(g, t => poly(t, [[5, 9], [2, 4], [0, 5], [0, 10], [2, 13], [5, 12]].map(m), '2'), { sh: 1, hl: 0 });       // Schwingen
  for (const m of [p => p, M]) { const a = m([1, 7]), b = m([1, 11]); mark(g, a[0], a[1], b[0], b[1], '0'); }                            // helle Federspitzen
  for (const m of [p => p, M]) L(g, t => poly(t, [[5.5, 8], [2.5, 7], [4.5, 10]].map(m), '0'), { sh: 1, hl: 0 });                          // Ohren
  L(g, t => { ell(t, 7.5, 9.5, 3.2, 2.8, '0'); poly(t, [[5.5, 11], [9.5, 11], [8.5, 14.5], [6.5, 14.5]], '0'); }, { sh: 1, hl: 0 });       // Kopf
  L(g, t => {
    const P = (pts, c) => pts.forEach(([x, y]) => put(t, x, y, c));
    P([[6, 6], [5, 5], [4, 4], [4, 3], [9, 6], [10, 5], [11, 4], [11, 3]], '1');
    const K = [[3, 2], [5, 0], [7.5, 2], [10, 0], [12, 2]], yAt = x => { for (let k = 1; k < K.length; k++) if (x <= K[k][0]) { const [x0, y0] = K[k - 1], [x1, y1] = K[k]; return Math.round(y0 + (y1 - y0) * (x - x0) / (x1 - x0)); } return 2; };
    for (let x = 3; x <= 12; x++) { const a = yAt(x), b = x < 12 ? yAt(x + 1) : a; for (let y = Math.min(a, b); y <= Math.max(a, b); y++) put(t, x, y, '0'); }
  }, NS);
  put(g, 6, 9, '3'); put(g, 9, 9, '3'); put(g, 7, 14, '3'); put(g, 8, 14, '3'); put(g, 7, 8, '1'); put(g, 8, 8, '1');
});

// ---------------------------------------------------------------------------------------------
//  Kacheln des Sturmwalds (16x16): moosige Steinplatten (Boden), Säulenstumpf und Ruinenmauer (Objekte, Hintergrund durchsichtig)
// ---------------------------------------------------------------------------------------------
A('t_flagstone', [
  '0000000200000000',
  '0100000200000010',
  '0000000200000000',
  '0000000200010000',
  '0000010200000000',
  '0000000200000000',
  '1000000200000001',
  '2222222222222222',
  '0002000000000200',
  '0002000000000200',
  '0002001000000200',
  '0102000000000200',
  '0002000000010201',
  '0002000000000200',
  '0002000100000200',
  '2222222222222222'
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
