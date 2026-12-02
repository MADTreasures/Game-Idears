// KLECKSO (Nr. 66, Gift): Klecks – ein glänzender Tintenklecks mit eigenem Kopf: Spritzer-Ränder, Tropfen als Beinchen,
// eine kleine Pfütze, freches Grinsen; auf dem Kopf eine Pinselspitze mit eingetunkter, eingerollter Spitze.
'use strict';
const INK = ['#8282de', '#46469e', '#34347a', '#24245c', '#15153a'], INKD = ['#46469e', '#34347a', '#28286a', '#1c1c4e', '#101030'];
const BRISTLE = ['#fffaf0', '#f6ead6', '#e2ccaa', '#b89a74', '#86684a'], FERRULE = ['#ffffff', '#e4e6f0', '#b8bccc', '#8288a0', '#545a72'];
const rnd = (i, k) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
// glänzende Lichtpunkte (nasse Tinte)
function shine(P, list) { for (const [x, y, rx, ry, a] of list) { P.dEll(x, y, rx, ry, '#c8c8f8', a || -0.5); P.dEll(x - rx * 0.2, y - ry * 0.2, rx * 0.55, ry * 0.5, '#ffffff', a || -0.5); } }
// Pinselspitze: Zwinge, Borstenkegel mit Streifen, eingerollte Tintenspitze
function brush(P, x, y, s, M) {
  P.begin(M.bristle, { round: 6 * s }).poly([[x - 12 * s, y], [x - 10 * s, y - 14 * s], [x - 4 * s, y - 26 * s], [x + 4 * s, y - 32 * s], [x + 9 * s, y - 24 * s], [x + 12 * s, y - 10 * s], [x + 12 * s, y]]).end();
  for (const k of [-6, -1, 4, 8]) P.dStroke([[x + k * s, y - 1], [x + k * s * 0.6 + 2 * s, y - 22 * s]], 0.5, 0.35, '#b89a74');
  P.begin(M.ink, { round: 4 * s }).poly([[x - 6 * s, y - 22 * s], [x - 2 * s, y - 30 * s], [x + 4 * s, y - 33 * s]]).stroke([[x + 4 * s, y - 32 * s], [x + 10 * s, y - 36 * s], [x + 16 * s, y - 34 * s], [x + 17 * s, y - 29 * s], [x + 13 * s, y - 27 * s]], 3.6 * s, 1.6 * s).poly([[x - 6 * s, y - 22 * s], [x + 8 * s, y - 26 * s], [x + 9 * s, y - 20 * s], [x + 2 * s, y - 18 * s]]).end();
  P.dEll(x + 14 * s, y - 25 * s, 1.6 * s, 2.2 * s, '#30306a'); P.dEll(x + 14 * s, y - 25.6 * s, 0.8 * s, 0.9 * s, '#a8a8ec');
  P.begin(M.ferrule, { round: 4 * s }).ell(x, y + 3 * s, 14 * s, 4 * s).poly([[x - 14 * s, y + 3 * s], [x - 13 * s, y - 4 * s], [x + 13 * s, y - 4 * s], [x + 14 * s, y + 3 * s]]).ell(x, y - 4 * s, 13 * s, 3 * s).end();
  P.dStroke([[x - 13 * s, y - 1 * s], [x + 13 * s, y - 1 * s]], 0.5, 0.5, '#8288a0'); P.dStroke([[x - 9 * s, y - 3 * s], [x - 9 * s, y + 4 * s]], 0.8, 0.8, '#ffffff');
}
module.exports = {
  size: 160,
  front(P, kind) {
    const ink = P.mat(INK, { line: '#0a0a24', gloss: true, soft: 0.6 }), inkD = P.mat(INKD, { line: '#080818', gloss: true, soft: 0.6 });
    const M = { bristle: P.mat(BRISTLE, { line: '#4a3420' }), ink, ferrule: P.mat(FERRULE, { line: '#2a2e40', gloss: true }) };
    // Pfütze
    P.begin(inkD, { round: 3, noShadow: true }).ell(80, 149, 52, 6).ell(36, 150, 10, 4).ell(126, 148, 9, 4).end();
    // Klecks-Körper: Hauptform mit Spritzer-Lappen und Tropfen-Beinchen (ein Teil)
    P.begin(ink, { round: 30 }).ell(78, 98, 46, 38);
    for (const [x, y, rx, ry] of [[34, 84, 14, 12], [124, 88, 14, 13], [42, 122, 15, 12], [116, 120, 16, 12], [60, 64, 18, 12], [98, 64, 16, 12], [26, 104, 8, 7], [134, 108, 7, 7]]) P.ell(x, y, rx, ry);
    for (const [x, l, r] of [[52, 20, 7], [74, 22, 8], [98, 20, 7], [118, 14, 6]]) P.stroke([[x, 124], [x, 124 + l]], r, r * 0.85);
    // kleine Spritzer am Rand (ausgezogene Zacken)
    for (const [a, l] of [[-2.6, 16], [-0.5, 14], [0.2, 12], [2.9, 12], [-1.9, 10]]) { const c = Math.cos(a), s = Math.sin(a); P.stroke([[78 + c * 40, 96 + s * 34], [78 + c * (52 + l * 0.5), 96 + s * (44 + l * 0.5)]], 4, 1.4); P.ell(78 + c * (58 + l * 0.6), 96 + s * (48 + l * 0.6), 3, 3); }
    const body = P.end();
    P.toneShift(body, (x, y) => y > 128, 1);
    shine(P, [[46, 72, 5, 3], [64, 60, 6, 3], [36, 80, 3, 2], [30, 102, 2, 1.5], [46, 116, 3, 2], [52, 132, 1.6, 3, 0], [74, 134, 1.6, 3, 0], [98, 132, 1.5, 2.5, 0]]);
    // Spritzer in der Luft
    for (const [x, y, r] of [[14, 70, 3], [20, 60, 1.8], [146, 74, 2.6], [150, 64, 1.5], [12, 128, 2.2], [148, 130, 2]]) { P.dEll(x, y, r + 0.8, r + 0.8, '#0a0a24'); P.dEll(x, y, r, r, '#4a4a8e'); P.dEll(x - r * 0.3, y - r * 0.35, r * 0.4, r * 0.35, '#c8c8f8'); }
    // Pinselspitze auf dem Kopf
    brush(P, 80, 58, 1, M);
    // Gesicht
    const L = '#0a0a24';
    if (kind === 'b') { P.eyeClosed(58, 92, 11, 11, { line: '#f0f0ff' }); P.eyeClosed(96, 90, 10, 10, { line: '#f0f0ff' }); }
    else if (kind === 'h') { P.eyeHurt(58, 92, 10, 10, { side: 1, line: '#f0f0ff' }); P.eyeHurt(96, 90, 9, 9, { side: -1, line: '#f0f0ff' }); }
    else { P.eye(58, 92, 11, 12, '#d04aa0', { line: L, lookX: -0.6, iris: 0.6 }); P.eye(96, 90, 10, 11, '#d04aa0', { line: L, lookX: -0.6, iris: 0.6 }); }
    // freche Augenbrauen
    P.dStroke([[44, 76], [56, 78], [68, 84]], 2, 1.4, '#14143a'); P.dStroke([[86, 82], [96, 76], [108, 76]], 2, 1.4, '#14143a');
    if (kind === 'h') {
      P.dEll(76, 118, 12, 8, '#0c0c26'); P.dEll(76, 121, 7, 3.5, '#e86a9a'); P.dPoly([[66, 112], [86, 112], [84, 115], [68, 115]], '#f0f0ff');
      P.dPoly([[124, 64], [121, 71], [127, 71]], '#8ad0ff'); P.dEll(124, 72, 3, 3.2, '#8ad0ff'); P.dEll(124, 71.5, 2.1, 2.3, '#d8f0ff');
    } else {
      // breites Grinsen mit Zähnen
      P.dPoly([[54, 110], [100, 108], [94, 122], [78, 126], [62, 122]], '#0c0c26');
      P.dPoly([[58, 111], [97, 109.5], [95, 114], [60, 115]], '#f4f4ff');
      for (const x of [64, 71, 78, 85, 92]) P.dStroke([[x, 110], [x, 114.5]], 0.5, 0.5, '#9a9acc');
      P.dEll(80, 121, 6, 2.6, '#c84a8a');
    }
  },
  back(P) {
    const ink = P.mat(INK, { line: '#0a0a24', gloss: true, soft: 0.6 }), inkD = P.mat(INKD, { line: '#080818', gloss: true, soft: 0.6 });
    const M = { bristle: P.mat(BRISTLE, { line: '#4a3420' }), ink, ferrule: P.mat(FERRULE, { line: '#2a2e40', gloss: true }) };
    P.begin(inkD, { round: 3, noShadow: true }).ell(64, 120, 46, 5).ell(22, 121, 8, 3).end();
    P.begin(ink, { round: 28 }).ell(64, 78, 42, 34);
    for (const [x, y, rx, ry] of [[26, 70, 12, 11], [102, 70, 12, 11], [32, 98, 13, 10], [96, 98, 13, 10], [50, 50, 14, 10], [80, 50, 14, 10]]) P.ell(x, y, rx, ry);
    for (const [x, l, r] of [[40, 16, 6], [58, 18, 7], [76, 18, 7], [92, 14, 6]]) P.stroke([[x, 100], [x, 100 + l]], r, r * 0.85);
    const body = P.end();
    P.toneShift(body, (x, y) => y > 104, 1);
    shine(P, [[36, 60, 5, 3], [52, 46, 6, 3], [26, 66, 2.5, 1.6], [30, 94, 2.5, 1.6], [42, 106, 1.4, 2.5, 0], [60, 108, 1.4, 2.5, 0]]);
    for (const [x, y, r] of [[10, 56, 2.6], [118, 60, 2.2], [114, 112, 1.8]]) { P.dEll(x, y, r + 0.8, r + 0.8, '#0a0a24'); P.dEll(x, y, r, r, '#4a4a8e'); }
    brush(P, 66, 44, 0.9, M);
  }
};
