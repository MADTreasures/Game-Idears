// WOLKLI (Nr. 70, Flug/Wasser): Wölkchen – kleine, bauschige Regenwolke mit fröhlichem Gesicht; unter ihr fallen
// Regentropfen (immer genau auf die Wäsche). Entwickelt sich zu Gewittor.
'use strict';
const CLOUD = ['#ffffff', '#f6fbff', '#dfeefb', '#adc8e8', '#7a98c4'], CLOUDB = ['#e6f0fc', '#cadcf2', '#adc6e8', '#8aa6d0', '#6680b0'];
const DROP = ['#ffffff', '#cde8ff', '#8cc4f2', '#5a94d4', '#3a68a8'];
// Regentropfen (Spitze oben)
function drop(P, m, x, y, s) { P.begin(m, { round: 3 * s, noShadow: true }).ell(x, y, 3.4 * s, 3.8 * s).poly([[x - 3.2 * s, y - 1 * s], [x, y - 10 * s], [x + 3.2 * s, y - 1 * s]]).end(); P.dEll(x - 1.1 * s, y - 0.5 * s, 0.9 * s, 1.4 * s, '#ffffff'); }
// Wolke: hintere Bausche (eigene Teile), Silhouette (ein Teil), weiche innere Bausche (ohne Kontur)
function cloud(P, M, back, outer, inner, under) {
  for (const [x, y, r] of back) P.begin(M.back, { round: r * 0.8, shadow: 4 }).ell(x, y, r, r * 0.9).end();
  P.begin(M.cloud, { round: 26 }); for (const [x, y, rx, ry] of outer) P.ell(x, y, rx, ry || rx * 0.9); const main = P.end();
  P.toneShift(main, (x, y) => y > under + Math.sin(x * 0.22) * 3, 1);
  for (const [x, y, r] of inner) P.begin(M.soft, { round: r * 0.8, shadow: 3 }).ell(x, y, r, r * 0.85).end();
  return main;
}
module.exports = {
  size: 160,
  front(P, kind) {
    const M = { cloud: P.mat(CLOUD, { line: '#2a4468', soft: 0.65 }), back: P.mat(CLOUDB, { line: '#22385a', soft: 0.6 }), soft: P.mat(CLOUD, { noOutline: true, soft: 0.55 }) }, dr = P.mat(DROP, { line: '#1e3a6a', gloss: true });
    // Regen
    for (const [x, y, s] of [[40, 130, 1.1], [60, 146, 1.2], [84, 134, 1.1], [104, 148, 1.2], [124, 130, 1], [28, 150, 0.85], [142, 146, 0.85], [80, 154, 0.7], [118, 154, 0.6]]) drop(P, dr, x, y, s);
    const main = cloud(P, M,
      [[118, 58, 18], [52, 54, 18], [138, 84, 16], [24, 86, 16]],
      [[80, 90, 46, 34], [84, 54, 26], [54, 66, 22], [112, 70, 22], [32, 96, 18], [128, 96, 18], [50, 112, 16, 12], [80, 116, 18, 12], [110, 112, 16, 12]],
      [[78, 46, 14], [50, 62, 11], [108, 64, 10], [30, 90, 9], [130, 92, 9]], 110);
    // Glanz
    for (const [x, y, r] of [[74, 38, 6], [46, 58, 4.5], [104, 60, 4]]) P.dEll(x, y, r, r * 0.55, '#ffffff', -0.4);
    // Gesicht
    P.onPiece(main, () => { P.dEll(50, 102, 7, 4, '#f8b4c4'); P.dEll(110, 100, 7, 4, '#f8b4c4'); });
    const L = '#142238';
    if (kind === 'b') { P.eyeClosed(64, 86, 11, 12, { line: L }); P.eyeClosed(98, 84, 10, 11, { line: L }); }
    else if (kind === 'h') { P.eyeHurt(64, 86, 10, 10, { side: 1, line: L }); P.eyeHurt(98, 84, 9, 9.5, { side: -1, line: L }); }
    else { P.eye(64, 86, 11, 13, '#3a7ac8', { line: L, lookX: -0.4 }); P.eye(98, 84, 10, 12, '#3a7ac8', { line: L, lookX: -0.4 }); }
    if (kind === 'h') { P.dEll(81, 106, 6, 5.5, L); P.dEll(81, 108, 3.6, 2.6, '#f07a90'); P.dPoly([[124, 70], [121, 77], [127, 77]], '#4a8ae0'); P.dEll(124, 78, 3, 3.2, '#4a8ae0'); P.dEll(124, 77.5, 2.1, 2.3, '#9ad0ff'); P.dEll(123, 76.6, 0.8, 0.8, '#ffffff'); }
    else { P.dPoly([[70, 102], [92, 101], [88, 109], [81, 111], [74, 109]], L); P.dEll(81, 108, 5, 2.4, '#f07a90'); P.dPoly([[72, 102], [90, 101.4], [89, 103], [73, 103.4]], '#ffffff'); }
  },
  back(P) {
    const M = { cloud: P.mat(CLOUD, { line: '#2a4468', soft: 0.65 }), back: P.mat(CLOUDB, { line: '#22385a', soft: 0.6 }), soft: P.mat(CLOUD, { noOutline: true, soft: 0.55 }) }, dr = P.mat(DROP, { line: '#1e3a6a', gloss: true });
    for (const [x, y, s] of [[32, 104, 1], [50, 116, 1.1], [70, 108, 1], [90, 118, 1.1], [106, 104, 0.9], [62, 124, 0.7]]) drop(P, dr, x, y, s);
    cloud(P, M,
      [[38, 44, 16], [92, 42, 16], [16, 70, 13], [112, 70, 13]],
      [[64, 72, 40, 28], [64, 42, 22], [40, 54, 18], [88, 54, 18], [22, 78, 15], [106, 78, 15], [40, 92, 14, 10], [64, 96, 16, 10], [88, 92, 14, 10]],
      [[60, 36, 12], [36, 52, 9], [86, 50, 9], [20, 74, 8], [108, 74, 8], [64, 64, 14], [44, 72, 10], [84, 72, 10]], 90);
    for (const [x, y, r] of [[58, 30, 5], [34, 48, 3.5], [82, 46, 3.5]]) P.dEll(x, y, r, r * 0.55, '#ffffff', -0.4);
  }
};
