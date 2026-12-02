// GEWITTOR (Nr. 71, Flug/Elektro): Gewitter – aus Wolkli entwickelt: riesige, düstere Gewitterwolke mit grimmigem Gesicht
// (dicke Brauen, gelb glühende Augen, Zähne zusammengebissen), aus der unten zwei gezackte Blitze und Regen fahren.
'use strict';
const CLOUD = ['#e4e8f6', '#b4bad4', '#8a90b0', '#62688c', '#40445f'], CLOUDB = ['#9aa0be', '#767c9e', '#5c6284', '#43486a', '#2c304a'];
const BOLT = ['#fffbe0', '#ffe45a', '#f6c42c', '#d8921a', '#8e5410'], DROP = ['#f0f8ff', '#b4d4f4', '#7aa8dc', '#4a78b8', '#2e5088'];
function drop(P, m, x, y, s) { P.begin(m, { round: 3 * s, noShadow: true }).ell(x, y, 3.2 * s, 3.6 * s).poly([[x - 3 * s, y - 1 * s], [x, y - 10 * s], [x + 3 * s, y - 1 * s]]).end(); P.dEll(x - 1 * s, y - 0.5 * s, 0.8 * s, 1.3 * s, '#ffffff'); }
function cloud(P, M, back, outer, inner, under) {
  for (const [x, y, r] of back) P.begin(M.back, { round: r * 0.8, shadow: 4 }).ell(x, y, r, r * 0.9).end();
  P.begin(M.cloud, { round: 28 }); for (const [x, y, rx, ry] of outer) P.ell(x, y, rx, ry || rx * 0.9); const main = P.end();
  P.toneShift(main, (x, y) => y > under + Math.sin(x * 0.22) * 3, 1);
  P.toneShift(main, (x, y) => y > under + 10 + Math.sin(x * 0.3) * 3, 1);
  for (const [x, y, r] of inner) P.begin(M.soft, { round: r * 0.8, shadow: 3 }).ell(x, y, r, r * 0.85).end();
  return main;
}
// Blitz: klassische Zickzackform (oben breit, unten spitz), x/y Ansatz, h Höhe, k Neigung, w Breite
function bolt(P, m, x, y, h, k, w) {
  const q = (u, v) => [x + u * w + v * k, y + v * h];
  P.begin(m, { round: 3, noShadow: true }).poly([q(-1, 0), q(0.9, 0), q(0.25, 0.4), q(1.15, 0.4), q(-0.35, 1), q(0.05, 0.55), q(-0.95, 0.55)]).end();
  P.dStroke([q(-0.2, 0.06), q(-0.35, 0.46), q(0.45, 0.46), q(-0.15, 0.85)], w * 0.16, w * 0.08, '#ffffff');
}
module.exports = {
  size: 160,
  front(P, kind) {
    const M = { cloud: P.mat(CLOUD, { line: '#12141e', soft: 0.65 }), back: P.mat(CLOUDB, { line: '#0e1018', soft: 0.6 }), soft: P.mat(CLOUD, { noOutline: true, soft: 0.55 }) };
    const bm = P.mat(BOLT, { line: '#4a2a06', gloss: true, soft: 0.75 }), dr = P.mat(DROP, { line: '#16284a', gloss: true });
    // Blitze und Regen unter der Wolke
    bolt(P, bm, 40, 100, 54, -14, 10);
    bolt(P, bm, 120, 100, 52, 12, 10);
    for (const [x, y, s] of [[66, 130, 1], [82, 146, 1.1], [98, 132, 1], [58, 152, 0.8], [148, 134, 0.8], [12, 132, 0.8], [92, 156, 0.6]]) drop(P, dr, x, y, s);
    const main = cloud(P, M,
      [[122, 42, 21], [44, 38, 21], [142, 74, 12], [18, 76, 12], [84, 24, 18]],
      [[80, 82, 54, 36], [80, 44, 30], [48, 54, 25], [114, 56, 25], [28, 86, 18], [132, 88, 18], [44, 108, 17, 13], [80, 114, 22, 13], [116, 108, 17, 13]],
      [[74, 34, 16], [42, 48, 13], [112, 48, 12], [26, 80, 9], [134, 82, 9]], 100);
    for (const [x, y, r] of [[70, 26, 6], [38, 44, 4.5], [108, 44, 4]]) P.dEll(x, y, r, r * 0.5, '#f4f6ff', -0.4);
    // elektrische Funken auf der Wolke
    for (const pts of [[[20, 58], [14, 52], [18, 50], [12, 42]], [[142, 58], [148, 52], [144, 50], [150, 42]]]) { P.dStroke(pts, 1.4, 1, '#d8a024'); P.dStroke(pts, 0.7, 0.5, '#fffbc0'); }
    // Gesicht: dicke Brauen, schmale gelbe Augen, zusammengebissene Zähne
    const L = '#12141e';
    if (kind === 'b') { P.eyeClosed(62, 80, 11, 8, { line: L }); P.eyeClosed(100, 78, 10, 8, { line: L }); }
    else if (kind === 'h') { P.eyeHurt(62, 80, 10, 8, { side: 1, line: L }); P.eyeHurt(100, 78, 9, 7.5, { side: -1, line: L }); }
    else { P.eye(62, 82, 11, 8, '#f2c830', { line: L, lookX: -0.5, iris: 0.75 }); P.eye(100, 80, 10.5, 7.8, '#f2c830', { line: L, lookX: -0.5, iris: 0.75 }); }
    P.dPoly([[46, 66], [74, 72], [76, 77], [48, 71]], '#2c304a'); P.dPoly([[86, 74], [114, 64], [116, 69], [88, 78]], '#2c304a');
    if (kind === 'h') {
      P.dEll(81, 102, 9, 7, L); P.dEll(81, 104.5, 5, 3, '#e86a7a'); P.dPoly([[74, 97], [88, 97], [86, 99.5], [76, 99.5]], '#f4f6ff');
      P.dPoly([[130, 62], [127, 69], [133, 69]], '#8ad0ff'); P.dEll(130, 70, 3, 3.2, '#8ad0ff'); P.dEll(130, 69.5, 2.1, 2.3, '#d8f0ff');
    } else {
      P.dPoly([[62, 104], [68, 96], [96, 95], [102, 103], [96, 101], [68, 102]], L);
      P.dPoly([[67, 97.5], [96, 96.5], [99, 101], [96, 100], [68, 101], [64.5, 102]], '#f4f6ff');
      for (const x of [72, 78, 84, 90]) P.dStroke([[x, 97], [x, 101]], 0.5, 0.5, '#8a90b0');
    }
  },
  back(P) {
    const M = { cloud: P.mat(CLOUD, { line: '#12141e', soft: 0.65 }), back: P.mat(CLOUDB, { line: '#0e1018', soft: 0.6 }), soft: P.mat(CLOUD, { noOutline: true, soft: 0.55 }) };
    const bm = P.mat(BOLT, { line: '#4a2a06', gloss: true, soft: 0.75 }), dr = P.mat(DROP, { line: '#16284a', gloss: true });
    bolt(P, bm, 34, 86, 36, -9, 7.5);
    bolt(P, bm, 94, 86, 36, 9, 7.5);
    for (const [x, y, s] of [[52, 104, 0.9], [66, 116, 1], [80, 106, 0.9], [46, 120, 0.7], [118, 110, 0.7]]) drop(P, dr, x, y, s);
    cloud(P, M,
      [[34, 30, 18], [94, 30, 18], [16, 60, 10], [112, 60, 10], [64, 20, 14]],
      [[64, 66, 46, 28], [64, 34, 24], [38, 42, 20], [90, 42, 20], [22, 70, 14], [106, 70, 14], [34, 88, 15, 11], [64, 92, 18, 11], [94, 88, 15, 11]],
      [[60, 28, 13], [34, 38, 10], [90, 38, 10], [22, 66, 7], [106, 66, 7], [64, 54, 14], [42, 60, 10], [86, 60, 10]], 82);
    for (const [x, y, r] of [[56, 22, 5], [30, 34, 3.5], [86, 34, 3.5]]) P.dEll(x, y, r, r * 0.5, '#f4f6ff', -0.4);
    for (const pts of [[[12, 46], [8, 40], [12, 38], [8, 32]], [[116, 46], [120, 40], [116, 38], [120, 32]]]) { P.dStroke(pts, 1.1, 0.8, '#d8a024'); P.dStroke(pts, 0.5, 0.4, '#fffbc0'); }
  }
};
