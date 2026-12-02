// QUAPPEL (Nr. 3, Wasser): Tümpelkind – rundes Lurch-Baby mit Kiemenbüscheln, Flossenschweif, heller Bauch, breites Lächeln.
'use strict';
// Kiemenwedel wie beim Axolotl: Stiel, daran beidseitig kleine gefiederte Lappen, Quaste an der Spitze
function frond(P, g, gill, tip, k) {
  P.begin(gill).stroke(g, 4.2 * k, 2.4 * k).end();
  const L = 7, seg = [];
  for (let i = 1; i <= L; i++) { const t = i / (L + 1), a = t < 0.5 ? 0 : 1, f = t < 0.5 ? t * 2 : (t - 0.5) * 2, p0 = g[a], p1 = g[a + 1]; seg.push([p0[0] + (p1[0] - p0[0]) * f, p0[1] + (p1[1] - p0[1]) * f, Math.atan2(p1[1] - p0[1], p1[0] - p0[0])]); }
  seg.forEach(([x, y, an], i) => { const s = i % 2 ? 1 : -1, nx = -Math.sin(an) * s, ny = Math.cos(an) * s, r = (5.2 - i * 0.35) * k; P.begin(tip, { round: 3, noShadow: true }).ell(x + nx * r * 0.9, y + ny * r * 0.9, r * 0.75, r * 0.45, an + s * 0.5).end(); });
  P.begin(tip, { round: 4 }).ell(g[2][0], g[2][1], 5 * k, 4.2 * k).end();
}
const gillL = [[[38, 64], [22, 48], [12, 40]], [[34, 78], [16, 74], [6, 72]], [[38, 92], [22, 100], [12, 108]]];
module.exports = {
  size: 160,
  front(P, kind) {
    const skin = P.mat('#5aaee8', { line: '#14305a' }), belly = P.mat('#e6f6ff', { line: '#2a5a8a', hl: 0.7 }), fin = P.mat('#9ad8f6', { line: '#1e4a7a', soft: 0.4 });
    const gill = P.mat('#f28ab0', { line: '#6a1a3a' }), gillTip = P.mat('#ffc0d8', { line: '#6a1a3a' }), foot = P.mat('#3e8ed4', { line: '#102850' });
    // Flossenschweif (hinten rechts)
    P.begin(fin).poly([[110, 104], [130, 88], [150, 80], [154, 96], [148, 112], [134, 126], [112, 126]]).end();
    for (const [a, b] of [[[118, 108], [146, 88]], [[120, 114], [148, 104]], [[120, 120], [140, 118]]]) P.dStroke([a, b], 0.6, 0.4, '#5aa0d0');
    // Füsse
    P.begin(foot).ell(56, 136, 14, 9).end(); P.begin(foot).ell(100, 136, 14, 9).end();
    // Kiemenbüschel links und rechts (je drei Stiele mit Quasten)
    for (const side of [0, 1]) for (const g of gillL) frond(P, g.map(p => side ? [160 - p[0] + 4, p[1] - 4] : p), gill, gillTip, 1);
    // Körper (Kopf und Rumpf in einem, wie eine Kaulquappe)
    const body = P.begin(skin).ell(78, 90, 46, 42).end();
    P.begin(belly, { round: 18 }).ell(74, 104, 32, 26).end();
    // helle Tupfen auf dem Kopf
    P.onPiece(body, () => { for (const [x, y, r] of [[78, 56, 4], [92, 62, 3], [66, 60, 2.5], [104, 74, 2.5], [56, 54, 2]]) P.dEll(x, y, r, r * 0.8, '#bfe6ff'); });
    // Augen
    if (kind === 'b') { P.eyeClosed(58, 82, 10, 11, { line: '#0c1e3a' }); P.eyeClosed(96, 80, 10, 11, { line: '#0c1e3a' }); }
    else if (kind === 'h') { P.eyeHurt(58, 82, 9, 10, { side: 1, line: '#0c1e3a' }); P.eyeHurt(96, 80, 9, 10, { side: -1, line: '#0c1e3a' }); }
    else { P.eye(58, 82, 10, 12, '#1e5aa8', { line: '#0c1e3a', lookX: -0.3 }); P.eye(96, 80, 10, 12, '#1e5aa8', { line: '#0c1e3a', lookX: -0.3 }); }
    // Mund
    if (kind === 'h') { P.dEll(76, 110, 9, 7, '#14305a'); P.dEll(76, 112, 6, 3.5, '#f07a90'); }
    else { P.dStroke([[60, 104], [68, 112], [78, 114], [88, 112], [94, 104]], 1.1, 1.1, '#14305a'); P.dEll(78, 115, 5, 2.5, '#f07a90'); }
    P.dEll(46, 102, 6, 3.5, '#9ad0f4'); P.dEll(108, 100, 6, 3.5, '#9ad0f4');      // Wangen
  },
  back(P) {
    const skin = P.mat('#5aaee8', { line: '#14305a' }), fin = P.mat('#9ad8f6', { line: '#1e4a7a', soft: 0.4 });
    const gill = P.mat('#f28ab0', { line: '#6a1a3a' }), gillTip = P.mat('#ffc0d8', { line: '#6a1a3a' }), foot = P.mat('#3e8ed4', { line: '#102850' });
    P.begin(fin).poly([[60, 92], [74, 104], [90, 120], [76, 124], [62, 112], [50, 120], [40, 118], [50, 102]]).end();
    P.begin(foot).ell(36, 110, 11, 7).end(); P.begin(foot).ell(84, 110, 11, 7).end();
    for (const side of [0, 1]) for (const g of [[[30, 50], [16, 36], [8, 28]], [[26, 62], [12, 60], [4, 58]], [[30, 74], [16, 82], [8, 90]]]) frond(P, g.map(p => side ? [128 - p[0], p[1]] : p), gill, gillTip, 0.85);
    const body = P.begin(skin).ell(64, 72, 38, 36).end();
    P.onPiece(body, () => {
      for (const [x, y, r] of [[48, 46, 4], [82, 48, 3.5], [40, 60, 3], [88, 64, 2.5], [44, 78, 2.5], [86, 82, 3], [52, 92, 2], [78, 96, 2]]) { P.dEll(x, y, r, r * 0.8, '#bfe6ff'); P.dEll(x + r * 0.3, y + r * 0.3, r * 0.45, r * 0.35, '#8fcaf4'); }
      for (const [x, y] of [[34, 72], [94, 74], [40, 90], [90, 92], [56, 104], [72, 104]]) P.dEll(x, y, 1.4, 1.1, '#3a8acc');
      P.dEll(46, 46, 9, 5, '#8cc8f2', -0.5);                                   // Glanz oben links
    });
  }
};
