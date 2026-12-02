// MURMEL (Nr. 80, Gestein/Glitzer): Glasmurmel – klare, türkisblaue Glaskugel mit eingeschlossener blauer Wirbelfahne,
// Luftbläschen, Fensterspiegelung und Lichtfleck unten rechts; fröhliches Gesicht, kleine facettierte Kristallfüsschen.
'use strict';
const GLASS = ['#ffffff', '#a8e6f6', '#72cae8', '#3e9ccc', '#1e6496'], GEM = ['#e8f4ff', '#8ec4f4', '#5a94dc', '#3a68b0', '#22427a'];
function sparkle(P, x, y, s) { P.dPoly([[x, y - s], [x + s * 0.25, y - s * 0.25], [x + s, y], [x + s * 0.25, y + s * 0.25], [x, y + s], [x - s * 0.25, y + s * 0.25], [x - s, y], [x - s * 0.25, y - s * 0.25]], '#bfe8ff'); P.dEll(x, y, s * 0.28, s * 0.28, '#ffffff'); }
// facettierter Kristallfuss
function gemFoot(P, m, x, y, w, h) {
  const id = P.begin(m, { round: 3 }).poly([[x - w, y], [x - w * 0.6, y - h], [x + w * 0.6, y - h], [x + w, y], [x + w * 0.6, y + h * 0.7], [x - w * 0.6, y + h * 0.7]]).end();
  P.dPoly([[x - w * 0.6, y - h], [x - w * 0.15, y - h], [x - w * 0.35, y], [x - w + 0.6, y]], '#bfe0ff');
  P.dStroke([[x - w * 0.35, y], [x + w * 0.35, y]], 0.4, 0.4, '#e8f4ff'); P.dStroke([[x + w * 0.6, y - h], [x + w * 0.35, y], [x + w * 0.6, y + h * 0.7]], 0.4, 0.4, '#3a68b0');
  return id;
}
// Glaskugel mit Wirbel, Bläschen und Spiegelungen
function marble(P, m, cx, cy, R, face) {
  const id = P.begin(m, { round: R * 0.7 }).ell(cx, cy, R, R).end();
  P.onPiece(id, () => {
    // heller Lichtfleck unten rechts im Inneren (gebündeltes Licht), etwas dunklere Tiefe oben rechts
    P.dEll(cx + R * 0.28, cy + R * 0.42, R * 0.5, R * 0.36, '#c8f0fa', -0.5); P.dEll(cx + R * 0.32, cy + R * 0.48, R * 0.3, R * 0.18, '#eafaff', -0.5);
    // eingeschlossene Wirbelfahne (blau mit hellem Rand)
    const band = [], band2 = [];
    for (let i = 0; i <= 16; i++) { const t = i / 16, x = cx - R + 2 * R * t, w = Math.sin(t * Math.PI * 2.2 + 0.4); band.push([x, cy + R * 0.28 + w * R * 0.12]); band2.push([x, cy + R * 0.5 + w * R * 0.1 + Math.sin(t * 7) * 1.2]); }
    P.dPoly(band.concat(band2.slice().reverse()), '#3a7ab8');
    P.dPoly(band.concat(band2.map(p => [p[0], p[1] - (p[1] - band[band2.indexOf(p)][1]) * 0.55]).reverse()), '#4e94d0');
    P.dStroke(band, 1, 1, '#9ad6ff'); P.dStroke(band.map(p => [p[0], p[1] + 0.8]), 0.4, 0.4, '#e0f6ff');
    P.dStroke(band2, 0.8, 0.8, '#245c94');
    // zweite, schmale Fahne
    const thin = []; for (let i = 0; i <= 12; i++) { const t = i / 12; thin.push([cx - R * 0.8 + 1.6 * R * t, cy + R * 0.72 + Math.sin(t * Math.PI * 2 + 1) * R * 0.06]); } P.dStroke(thin, 1.2, 1.2, '#5aaed6'); P.dStroke(thin.map(p => [p[0], p[1] - 0.8]), 0.4, 0.4, '#d8f4ff');
    // Luftbläschen
    for (const [x, y, r] of [[0.45, -0.1, 0.05], [0.55, 0.05, 0.03], [-0.6, 0.1, 0.035], [0.2, 0.75, 0.03]]) { P.dEll(cx + x * R, cy + y * R, r * R + 0.6, r * R + 0.6, '#5aaed6'); P.dEll(cx + x * R, cy + y * R, r * R, r * R, '#e8faff'); P.px(cx + x * R - r * R * 0.4, cy + y * R - r * R * 0.4, '#ffffff'); }
    // Fensterspiegelung oben links + Glanzpunkt + Randlicht
    P.dPoly([[cx - R * 0.66, cy - R * 0.3], [cx - R * 0.5, cy - R * 0.62], [cx - R * 0.18, cy - R * 0.8], [cx - R * 0.12, cy - R * 0.62], [cx - R * 0.42, cy - R * 0.44], [cx - R * 0.56, cy - R * 0.18]], '#f4fcff');
    P.dPoly([[cx - R * 0.6, cy - R * 0.32], [cx - R * 0.48, cy - R * 0.56], [cx - R * 0.3, cy - R * 0.66], [cx - R * 0.42, cy - R * 0.46], [cx - R * 0.54, cy - R * 0.26]], '#ffffff');
    P.dEll(cx + R * 0.1, cy - R * 0.74, R * 0.06, R * 0.05, '#ffffff');
    const rim = []; for (let a = 0.15; a < 1.45; a += 0.08) rim.push([cx + Math.cos(a) * R * 0.88, cy + Math.sin(a) * R * 0.88]); P.dStroke(rim, 0.8, 0.6, '#eafaff');
  });
  return id;
}
module.exports = {
  size: 160,
  front(P, kind) {
    const glass = P.mat(GLASS, { line: '#0e2a44', gloss: true, soft: 0.45 }), gem = P.mat(GEM, { line: '#0e1a3a', gloss: true, soft: 0.5 });
    for (const [x, y, s] of [[14, 30, 5], [146, 54, 4], [16, 112, 3.5], [148, 118, 5], [130, 18, 3]]) sparkle(P, x, y, s);
    gemFoot(P, gem, 104, 146, 15, 6);
    const body = marble(P, glass, 80, 82, 58);
    gemFoot(P, gem, 58, 147, 16, 6.5);
    // Gesicht
    P.onPiece(body, () => { P.dEll(48, 84, 7, 4, '#f6a8c8'); P.dEll(108, 82, 6, 3.6, '#f6a8c8'); });
    if (kind === 'b') { P.eyeClosed(60, 66, 9, 10, { line: '#0e2a44' }); P.eyeClosed(96, 64, 8, 9, { line: '#0e2a44' }); }
    else if (kind === 'h') { P.eyeHurt(60, 66, 8, 9, { side: 1, line: '#0e2a44' }); P.eyeHurt(96, 64, 7, 8, { side: -1, line: '#0e2a44' }); }
    else { P.eye(60, 65, 9, 11, '#2a5aa8', { line: '#0e2a44', lookX: -0.4 }); P.eye(96, 63, 8, 10.5, '#2a5aa8', { line: '#0e2a44', lookX: -0.4 }); }
    if (kind === 'h') { P.dEll(77, 88, 6, 5, '#0e2a44'); P.dEll(77, 90, 3.6, 2.2, '#f07a9a'); P.dEll(124, 46, 3, 4, '#7ab8ff'); P.dEll(124, 44, 1.5, 1.5, '#e8f4ff'); }
    else { P.dStroke([[66, 82], [72, 88], [80, 90], [88, 87], [92, 81]], 1, 1, '#0e2a44'); P.dEll(79, 91, 3.6, 1.8, '#f07a9a'); }
  },
  back(P) {
    const glass = P.mat(GLASS, { line: '#0e2a44', gloss: true, soft: 0.45 }), gem = P.mat(GEM, { line: '#0e1a3a', gloss: true, soft: 0.5 });
    for (const [x, y, s] of [[8, 14, 3.5], [120, 30, 3], [118, 92, 3.5], [10, 84, 2.5]]) sparkle(P, x, y, s);
    gemFoot(P, gem, 44, 116, 12, 5); gemFoot(P, gem, 84, 116, 12, 5);
    marble(P, glass, 64, 64, 50);
  }
};
