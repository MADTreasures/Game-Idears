// LAMPYR (Nr. 69, Feuer/Geist): Spuklampe – aus Funzel entwickelt: ein schwebender Kronleuchter. Violette Glaskugel mit
// boshaftem Grinsen, eiserne Krone mit Messingrand, drei Kerzen mit Geisterflammen, geschwungene Eisenarme mit Kristalltropfen,
// unten ein geisterhafter Rauchschweif.
'use strict';
const GLASS = ['#f6ecff', '#d8bef6', '#b490dc', '#8062b4', '#503884'], IRON = ['#8c7ca4', '#5c4e74', '#403456', '#2a2140', '#181226'];
const BRASS = ['#fff2bc', '#f2ca62', '#cc9a3c', '#926626', '#5c3e14'], WAX = ['#fffef6', '#fff6dc', '#f4e6c2', '#d8c096', '#a88e68'];
const FLAME = ['#fff6b8', '#ffc444', '#ff8c30', '#d64a2c', '#8a2a6a'], CORE = ['#ffffff', '#fffef0', '#fff6c0', '#ffe27a', '#ffc23e'];
const GHOST = ['#f6f0ff', '#e2d6f8', '#c6b4ec', '#9a86cc', '#6c5aa4'], CRYS = ['#ffffff', '#f0f6ff', '#d4e2fa', '#a4b6e4', '#7086c0'];
function flame(P, M, x, y, h, w, lean) {
  const L = lean || 0;
  P.begin(M.flame, { round: w * 0.7, noShadow: true }).poly([[x - w, y], [x - w * 0.95, y - h * 0.35], [x - w * 0.5 + L * 0.3, y - h * 0.7], [x + L, y - h], [x + w * 0.45 + L * 0.5, y - h * 0.66], [x + w * 0.95, y - h * 0.32], [x + w, y]]).ell(x, y, w, w * 0.8).end();
  P.begin(M.core, { round: w * 0.4, noShadow: true }).ell(x, y - h * 0.05, w * 0.48, w * 0.5).poly([[x - w * 0.45, y - h * 0.05], [x + L * 0.5, y - h * 0.62], [x + w * 0.45, y - h * 0.05]]).end();
}
// Kerze auf einer Tropfschale: Schale (Messing), Wachszylinder mit Tropfen, Docht, Flamme
function candle(P, M, x, yb, h, r, fh) {
  P.begin(M.brass, { round: 3 }).ell(x, yb + 2, r + 5, 3.2).poly([[x - 3, yb + 2], [x + 3, yb + 2], [x + 2, yb + 8], [x - 2, yb + 8]]).end();
  P.begin(M.wax, { round: r * 0.7 }).poly([[x - r, yb], [x - r, yb - h], [x + r, yb - h], [x + r, yb]]).ell(x, yb - h, r, r * 0.3).end();
  P.begin(M.wax, { round: 2, shadow: 2 }).stroke([[x - r + 1.5, yb - h], [x - r + 1.5, yb - h + h * 0.45]], 1.6, 1.9).end();
  P.begin(M.wax, { round: 2, shadow: 2 }).stroke([[x + r - 2, yb - h], [x + r - 2, yb - h + h * 0.28]], 1.4, 1.7).end();
  P.begin(M.iron, { round: 1, noShadow: true }).stroke([[x, yb - h], [x, yb - h - 4]], 1.1, 0.9).end();
  flame(P, M, x, yb - h - 4, fh, fh * 0.32, 2);
}
// Kristalltropfen
function crystal(P, M, x, y, l) { P.dStroke([[x, y], [x, y + 3]], 0.4, 0.4, '#cc9a3c'); P.begin(M.crys, { round: 2, shadow: 2 }).poly([[x, y + 3], [x + l * 0.3, y + 3 + l * 0.45], [x, y + 3 + l], [x - l * 0.3, y + 3 + l * 0.45]]).end(); P.px(x - 0.5, y + 3 + l * 0.35, '#ffffff'); }
// Geisterschweif
function tail(P, M, pts, r0) { P.begin(M.ghost, { round: 8 }).stroke(pts, r0, 2).end(); }
module.exports = {
  size: 160,
  front(P, kind) {
    const M = { glass: P.mat(GLASS, { line: '#2a1840', gloss: true, soft: 0.6 }), iron: P.mat(IRON, { line: '#0e0818', gloss: true }), brass: P.mat(BRASS, { line: '#3a2408', gloss: true }), wax: P.mat(WAX, { line: '#5a4228', soft: 0.6 }), flame: P.mat(FLAME, { line: '#5a1430', gloss: true, soft: 0.6 }), core: P.mat(CORE, { noOutline: true, gloss: true, soft: 0.4 }), ghost: P.mat(GHOST, { line: '#3a2a60', soft: 0.6 }), crys: P.mat(CRYS, { line: '#3a4a80', gloss: true }) };
    // Geisterschweif unter der Kugel
    tail(P, M, [[80, 108], [84, 124], [78, 138], [68, 146], [62, 142], [66, 136]], 16);
    // Eisenarme (hinter der Kugel ansetzend), geschwungen nach aussen und oben
    P.begin(M.iron, { round: 3 }).stroke([[60, 96], [44, 108], [28, 106], [20, 96], [22, 86]], 3.6, 3).stroke([[100, 96], [116, 108], [132, 106], [140, 96], [138, 86]], 3.6, 3).end();
    P.begin(M.iron, { round: 2 }).stroke([[28, 106], [24, 114], [30, 118], [34, 114]], 2, 1.4).stroke([[132, 106], [136, 114], [130, 118], [126, 114]], 2, 1.4).end();
    for (const [x, y, l] of [[44, 109, 10], [116, 109, 10], [30, 118, 8], [130, 118, 8]]) crystal(P, M, x, y, l);
    // Seitenkerzen
    candle(P, M, 22, 82, 22, 6.5, 26); candle(P, M, 138, 82, 22, 6.5, 26);
    // Glaskugel mit Gesicht
    const globe = P.begin(M.glass, { round: 30 }).ell(80, 88, 32, 30).end();
    P.toneShift(globe, (x, y) => (x - 80) ** 2 / 900 + (y - 92) ** 2 / 700 < 1 && y > 96, 0);
    P.onPiece(globe, () => { P.dEll(62, 72, 6, 4, '#ffffff', -0.6); P.dEll(56, 80, 2, 3, '#ffffff', -0.3); for (const a of [0.9, 1.6, 2.3]) P.dStroke([[80 + Math.cos(a) * 26, 88 + Math.sin(a) * 24], [80 + Math.cos(a) * 30, 88 + Math.sin(a) * 28]], 0.5, 0.5, '#9476c2'); });
    // Messingring unten
    P.begin(M.brass, { round: 3 }).ell(80, 114, 12, 4).end();
    // Eisenkrone mit Messingrand oben auf der Kugel
    P.begin(M.iron, { round: 6 }).ell(80, 62, 22, 7).poly([[58, 62], [60, 52], [66, 56], [72, 48], [80, 54], [88, 48], [94, 56], [100, 52], [102, 62]]).end();
    P.begin(M.brass, { round: 3, noShadow: true }).ell(80, 63, 22, 3.4).end();
    for (const x of [64, 72, 80, 88, 96]) P.dEll(x, 63 + Math.abs(x - 80) * 0.05, 1.2, 1.2, '#fff2bc');
    for (const [x, y] of [[60, 52], [72, 48], [88, 48], [100, 52]]) P.dEll(x, y, 1.8, 1.8, '#f2ca62');
    // Mittelkerze
    candle(P, M, 80, 52, 14, 7, 27);
    // Gesicht: schmale, böse Augen und Zahngrinsen
    const L = '#1e0c2a';
    if (kind === 'b') { P.eyeClosed(68, 84, 7, 6, { line: L }); P.eyeClosed(94, 82, 6.5, 6, { line: L }); }
    else if (kind === 'h') { P.eyeHurt(68, 84, 7, 6, { side: 1, line: L }); P.eyeHurt(94, 82, 6.5, 6, { side: -1, line: L }); }
    else { P.eye(68, 84, 7, 5.5, '#ff8a20', { line: L, lookX: -0.6, iris: 0.8 }); P.eye(94, 82, 6.5, 5.2, '#ff8a20', { line: L, lookX: -0.6, iris: 0.8 }); }
    P.dStroke([[58, 74], [68, 77], [76, 81]], 1.8, 1.2, L); P.dStroke([[87, 79], [95, 74], [104, 73]], 1.8, 1.2, L);
    if (kind === 'h') {
      P.dEll(80, 101, 9, 7, '#1e0c2a'); P.dEll(80, 103, 5, 3.4, '#e86a9a'); P.dPoly([[73, 97], [87, 97], [85, 99.5], [75, 99.5]], '#fffaf0');
      P.dPoly([[112, 70], [109, 77], [115, 77]], '#8ad0ff'); P.dEll(112, 78, 3, 3.2, '#8ad0ff'); P.dEll(112, 77.5, 2.1, 2.3, '#d8f0ff');
    } else {
      P.dPoly([[60, 96], [102, 94], [96, 104], [80, 108], [66, 104]], '#1e0c2a');
      P.dPoly([[63, 96.5], [99, 95], [97, 98.5], [65, 100]], '#fffaf0');
      for (const x of [68, 74, 80, 86, 92]) P.dPoly([[x - 2.6, 99.6 - (x - 64) * 0.04], [x + 2.6, 99.4 - (x - 64) * 0.04], [x, 102.5 - (x - 64) * 0.04]], '#fffaf0');
      P.dPoly([[72, 106], [88, 105.5], [84, 103], [76, 103.5]], '#fffaf0');
      P.dEll(82, 103, 6, 1.6, '#ff8a30');
    }
    // Geisterfunken
    for (const [x, y, r, c] of [[10, 50, 1.8, '#c6b4ec'], [150, 48, 1.8, '#c6b4ec'], [52, 26, 1.4, '#ffc444'], [110, 24, 1.6, '#ffc444'], [16, 130, 1.5, '#c6b4ec'], [146, 128, 1.4, '#c6b4ec']]) { P.dEll(x, y, r + 0.9, r + 0.9, c); P.px(x, y, '#ffffff'); }
  },
  back(P) {
    const M = { glass: P.mat(GLASS, { line: '#2a1840', gloss: true, soft: 0.6 }), iron: P.mat(IRON, { line: '#0e0818', gloss: true }), brass: P.mat(BRASS, { line: '#3a2408', gloss: true }), wax: P.mat(WAX, { line: '#5a4228', soft: 0.6 }), flame: P.mat(FLAME, { line: '#5a1430', gloss: true, soft: 0.6 }), core: P.mat(CORE, { noOutline: true, gloss: true, soft: 0.4 }), ghost: P.mat(GHOST, { line: '#3a2a60', soft: 0.6 }), crys: P.mat(CRYS, { line: '#3a4a80', gloss: true }) };
    tail(P, M, [[64, 94], [68, 106], [62, 116], [54, 120], [48, 116], [52, 111]], 13);
    P.begin(M.iron, { round: 3 }).stroke([[48, 84], [36, 94], [22, 92], [14, 84], [16, 76]], 3, 2.6).stroke([[80, 84], [92, 94], [106, 92], [114, 84], [112, 76]], 3, 2.6).end();
    for (const [x, y, l] of [[34, 95, 8], [94, 95, 8], [22, 93, 6], [106, 93, 6]]) crystal(P, M, x, y, l);
    candle(P, M, 16, 72, 18, 5.5, 20); candle(P, M, 112, 72, 18, 5.5, 20);
    const globe = P.begin(M.glass, { round: 26 }).ell(64, 78, 27, 25).end();
    P.onPiece(globe, () => { P.dEll(50, 64, 5, 3.4, '#ffffff', -0.6); for (const a of [0.6, 1.57, 2.5]) P.dStroke([[64 + Math.cos(a) * 20, 78 + Math.sin(a) * 18], [64 + Math.cos(a) * 25, 78 + Math.sin(a) * 23]], 0.5, 0.5, '#8062b4'); P.dStroke([[64, 58], [64, 100]], 0.5, 0.5, '#9a7ac8'); });
    P.begin(M.brass, { round: 3 }).ell(64, 100, 10, 3.4).end();
    P.begin(M.iron, { round: 5 }).ell(64, 56, 19, 6).poly([[45, 56], [47, 48], [52, 51], [58, 44], [64, 49], [70, 44], [76, 51], [81, 48], [83, 56]]).end();
    P.begin(M.brass, { round: 3, noShadow: true }).ell(64, 57, 19, 3).end();
    for (const [x, y] of [[47, 48], [58, 44], [70, 44], [81, 48]]) P.dEll(x, y, 1.5, 1.5, '#f2ca62');
    candle(P, M, 64, 48, 12, 6, 21);
  }
};
