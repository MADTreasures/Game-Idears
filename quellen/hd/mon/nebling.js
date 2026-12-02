// NEBLING (Nr. 51, Geist/Wasser): Nebelwicht – eine kichernde Nebelschwade mit Wolkenkopf, Ärmchen, ausfransendem
// Nebelsaum, Wirbel auf dem Bauch und einem eingerollten Schwanz-Zipfel; Tautropfen und Glitzer schweben herum.
'use strict';
const MIST = ['#ffffff', '#eef4ff', '#d2def2', '#9eb0d2', '#7282aa'], MISTD = ['#e4ecfa', '#c4d2ec', '#a6b6d8', '#7c8cb8', '#58649a'];
const DROP = ['#ffffff', '#d8f2ff', '#8ccaf0', '#4a90cc', '#28609e'];
function sparkle(P, x, y, r, c1, c2) {
  P.dPoly([[x, y - r], [x + r * 0.28, y - r * 0.28], [x + r, y], [x + r * 0.28, y + r * 0.28], [x, y + r], [x - r * 0.28, y + r * 0.28], [x - r, y], [x - r * 0.28, y - r * 0.28]], c1);
  P.dEll(x, y, Math.max(0.8, r * 0.25), Math.max(0.8, r * 0.25), c2);
}
function drop(P, m, x, y, s) {
  P.begin(m, { round: 3 * s, noShadow: true }).ell(x, y + 2 * s, 3.2 * s, 3.4 * s).poly([[x - 2.6 * s, y + 0.6 * s], [x, y - 4.4 * s], [x + 2.6 * s, y + 0.6 * s]]).end();
  P.px(x - 1 * s, y + 1 * s, '#ffffff');
}
// weicher Übergang nach unten (gerastert): Nebel wird zum Saum hin dunkler/durchscheinender
function fade(P, id, y0, y1) { P.toneShift(id, (x, y) => (y > y0 && ((Math.floor(x) + Math.floor(y)) & 1)) || y > y1, 1); }
module.exports = {
  size: 160,
  front(P, kind) {
    const mist = P.mat(MIST, { line: '#2c3660', soft: 0.65 }), mistD = P.mat(MISTD, { line: '#262e56', soft: 0.65 }), dropM = P.mat(DROP, { line: '#163a6a', gloss: true });
    // eingerollter Schwanz-Zipfel (hinten rechts)
    const tail = P.begin(mistD, { round: 7 }).stroke([[96, 110], [114, 128], [132, 138], [146, 132], [148, 120], [140, 114], [134, 120]], 12, 3).end();
    P.dStroke([[116, 126], [132, 134], [142, 128]], 0.7, 0.5, '#7c8cb8');
    // ferner Arm (rechts, Nebelpuff)
    P.begin(mistD, { round: 7 }).stroke([[110, 72], [126, 62], [136, 54]], 9, 6).ell(138, 52, 8, 7).end();
    // Körper: runder Wolkenkopf, nach unten in einen gezackten, wehenden Nebelsaum auslaufend
    const body = P.begin(mist).ell(76, 70, 46, 40).ell(40, 62, 12, 14)
      .poly([[32, 76], [28, 104], [30, 122], [36, 146], [46, 130], [56, 152], [66, 134], [80, 152], [90, 132], [102, 144], [108, 126], [118, 106], [122, 76]]).end();
    fade(P, body, 120, 136);
    // Wolkenpuffe oben (eigene Teile)
    for (const [x, y, rx, ry] of [[110, 40, 12, 11], [44, 44, 13, 12], [90, 27, 15, 12], [64, 28, 16, 13]]) P.begin(mist, { round: 10, shadow: 3 }).ell(x, y, rx, ry).end();
    // seitliche Wolkenpuffe (Nebel quillt aus dem Körper)
    for (const [x, y, rx, ry] of [[120, 62, 9, 11], [118, 88, 8, 10], [34, 98, 8, 10]]) P.begin(mist, { round: 8, shadow: 3 }).ell(x, y, rx, ry).end();
    // Nebelströmung und Wirbel auf dem Bauch
    P.onPiece(body, () => {
      const sp = []; for (let a = 0; a < 9.5; a += 0.3) { const r = 2 + a * 1.4; sp.push([100 + Math.cos(a) * r, 94 + Math.sin(a) * r * 0.8]); }
      P.dStroke(sp, 0.9, 1.3, '#9eb0d2'); P.dStroke(sp.map(p => [p[0] - 1, p[1] - 1]), 0.5, 0.8, '#ffffff');
      P.dStroke([[40, 110], [44, 122], [42, 134]], 0.7, 0.5, '#9eb0d2'); P.dStroke([[88, 116], [92, 128], [96, 136]], 0.7, 0.5, '#9eb0d2');
    });
    // naher Arm (links, winkt)
    P.begin(mist, { round: 7 }).stroke([[40, 82], [26, 72], [16, 62]], 9, 6).ell(14, 58, 8, 7).end();
    P.dStroke([[22, 64], [30, 72]], 0.6, 0.4, '#9eb0d2');
    // Wangen
    P.onPiece(body, () => { P.dEll(44, 86, 7, 4, '#f2c4dc'); P.dEll(110, 82, 5.5, 3.5, '#f2c4dc'); });
    // Augen
    const L = '#1a2040';
    if (kind === 'b') { P.eyeClosed(58, 66, 10, 11, { line: L }); P.eyeClosed(94, 64, 9, 11, { line: L }); }
    else if (kind === 'h') { P.eyeHurt(58, 66, 9, 10, { side: 1, line: L }); P.eyeHurt(94, 64, 8, 10, { side: -1, line: L }); }
    else { P.eye(58, 66, 10, 12, '#2c4a9a', { line: L, lookX: -0.4, iris: 0.86 }); P.eye(94, 64, 9, 12, '#2c4a9a', { line: L, lookX: -0.4, iris: 0.86 }); }
    // Mund (kichert)
    if (kind === 'h') { P.dEll(74, 92, 7, 6, '#1e2448'); P.dEll(74, 94, 4.5, 3, '#e87a9a'); }
    else { P.dPoly([[64, 84], [84, 84], [80, 92], [74, 95], [68, 92]], '#1e2448'); P.dEll(74, 92, 4.5, 2.4, '#ec8aa6'); P.dStroke([[61, 83], [64, 84]], 0.7, 0.7, '#1e2448'); P.dStroke([[84, 84], [87, 82]], 0.7, 0.7, '#1e2448'); }
    if (kind === 'h') { P.dEll(126, 26, 3.5, 4.5, '#7ab8ff'); P.dEll(126, 23, 1.6, 1.6, '#e8f4ff'); P.dPoly([[123, 24], [126, 17], [129, 24]], '#7ab8ff'); }
    // Tautropfen und Glitzer
    drop(P, dropM, 16, 100, 1.3); drop(P, dropM, 120, 150, 1); drop(P, dropM, 20, 136, 0.9);
    sparkle(P, 20, 26, 6, '#9fd4f8', '#ffffff'); sparkle(P, 140, 22, 5, '#9fd4f8', '#ffffff'); sparkle(P, 150, 92, 4, '#c8e6fc', '#ffffff'); sparkle(P, 8, 120, 3.5, '#c8e6fc', '#ffffff');
  },
  back(P) {
    const mist = P.mat(MIST, { line: '#2c3660', soft: 0.65 }), mistD = P.mat(MISTD, { line: '#262e56', soft: 0.65 }), dropM = P.mat(DROP, { line: '#163a6a', gloss: true });
    P.begin(mistD, { round: 6 }).stroke([[76, 92], [92, 108], [106, 114], [116, 106], [114, 98], [108, 98]], 10, 2.5).end();
    P.begin(mistD, { round: 6 }).stroke([[30, 64], [18, 56], [10, 48]], 7, 5).ell(8, 46, 6, 5.5).end();
    P.begin(mistD, { round: 6 }).stroke([[98, 64], [110, 56], [118, 48]], 7, 5).ell(120, 46, 6, 5.5).end();
    const body = P.begin(mist).ell(64, 62, 38, 34)
      .poly([[28, 70], [24, 94], [28, 120], [38, 106], [48, 124], [58, 108], [70, 124], [80, 106], [92, 118], [96, 100], [102, 70]]).end();
    fade(P, body, 98, 112);
    for (const [x, y, rx, ry] of [[94, 38, 10, 9], [36, 40, 11, 10], [76, 26, 13, 10], [52, 26, 14, 11], [28, 64, 7, 10], [100, 64, 7, 10], [30, 88, 6, 9], [98, 86, 6, 9]]) P.begin(mist, { round: 8, shadow: 3 }).ell(x, y, rx, ry).end();
    P.onPiece(body, () => {
      const sp = []; for (let a = 0; a < 11; a += 0.3) { const r = 2 + a * 1.6; sp.push([62 + Math.cos(a) * r, 64 + Math.sin(a) * r * 0.85]); }
      P.dStroke(sp, 0.8, 1.2, '#9eb0d2'); P.dStroke(sp.map(p => [p[0] - 0.7, p[1] - 0.7]), 0.4, 0.6, '#ffffff');
      P.dStroke([[36, 92], [38, 104]], 0.6, 0.4, '#9eb0d2'); P.dStroke([[84, 92], [88, 104]], 0.6, 0.4, '#9eb0d2');
    });
    drop(P, dropM, 12, 92, 0.9); drop(P, dropM, 118, 80, 0.8);
    sparkle(P, 14, 16, 4, '#9fd4f8', '#ffffff'); sparkle(P, 114, 14, 3.5, '#9fd4f8', '#ffffff');
  }
};
