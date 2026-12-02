// KNOLLI (Nr. 74, Boden/Pflanze): Kartoffel – knubbelige Knolle mit Keimling (zwei Blätter) obendrauf, müde
// halb geschlossene Augen, kleines Lächeln, Kartoffelaugen (Dellen), Erdkrümel, kurze Stummelfüsse.
'use strict';
const SKIN = ['#f8e2aa', '#ecd08e', '#d0a460', '#a67a3e', '#76522a'], FOOT = ['#e0b878', '#c09050', '#9a6c36', '#744e24', '#503416'];
const LEAF = ['#e4ffb0', '#a6e06a', '#6cbc40', '#46902c', '#2c641e'], STEM = ['#d8f0a0', '#a8d070', '#7aac48', '#56843a', '#3a5c28'];
let seed = 1; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
// Delle (Kartoffelauge): dunkle Mulde mit hellem Unterrand
const dimple = (P, x, y, r) => { P.dEll(x, y, r * 1.3, r, '#9a6e38'); P.dEll(x - 0.4, y - 0.4, r * 0.8, r * 0.55, '#76522a'); P.dStroke([[x - r, y + r * 0.9], [x + r, y + r * 0.9]], 0.5, 0.5, '#f4dca0'); };
// Blatt: mandelförmig von Ansatz b zur Spitze t, Breite w, leicht gebogen; mit Mittelrippe und Seitenadern
function leafAt(P, m, b, t, w, bend, vein) {
  const dx = t[0] - b[0], dy = t[1] - b[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, nx = -uy, ny = ux, pts = [], mid = [];
  const at = (s, k) => [b[0] + dx * s + nx * (k + bend * L * s * (1 - s)), b[1] + dy * s + ny * (k + bend * L * s * (1 - s))];
  for (let i = 0; i <= 12; i++) { const s = i / 12; pts.push(at(s, w * Math.sin(Math.PI * Math.pow(s, 0.8)))); mid.push(at(s, 0)); }
  for (let i = 11; i >= 1; i--) { const s = i / 12; pts.push(at(s, -w * Math.sin(Math.PI * Math.pow(s, 0.8)))); }
  const id = P.begin(m, { round: Math.max(3, w * 0.8) }).poly(pts).end();
  P.dStroke(mid.slice(1, 11), 0.6, 0.4, vein);
  for (const s of [0.3, 0.5, 0.7]) for (const k of [1, -1]) P.dStroke([at(s, 0), at(s + 0.12, k * w * 0.6)], 0.4, 0.3, vein);
  return id;
}
module.exports = {
  size: 160,
  front(P, kind) {
    const skin = P.mat(SKIN, { line: '#3a2410' }), foot = P.mat(FOOT, { line: '#2a1a08' }), leaf = P.mat(LEAF, { line: '#1a3a10' }), stem = P.mat(STEM, { line: '#1e3a12' });
    const lid = P.mat(SKIN.map((c, i) => SKIN[Math.min(4, i + 1)]), { line: '#3a2410', soft: 0.4 });
    // Stummelfüsse
    for (const x of [54, 106]) P.begin(foot, { round: 6 }).ell(x, 144, 15, 9).end();
    // Knolle (unregelmässig, aus mehreren Buckeln)
    const body = P.begin(skin).ell(80, 96, 58, 44, -0.1).ell(46, 88, 26, 32).ell(116, 104, 24, 30).ell(84, 116, 46, 24).end();
    P.toneShift(body, (x, y) => y > 128 && x > 34, 1);
    // Kartoffelaugen, Erdflecken, feine Schalenlinien
    P.onPiece(body, () => {
      for (const [x, y, r] of [[114, 68, 2.8], [130, 98, 2.3], [36, 70, 2.4], [100, 128, 2.6], [46, 122, 2.2], [124, 120, 2]]) dimple(P, x, y, r);
      seed = 7; for (let i = 0; i < 60; i++) { const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()), x = 80 + Math.cos(a) * 54 * d, y = 96 + Math.sin(a) * 40 * d; if (Math.abs(x - 78) < 34 && Math.abs(y - 100) < 20) continue; P.px(x, y, rnd() < 0.5 ? '#a67a3e' : '#b88a4a'); }
      for (const [a, b] of [[[28, 96], [30, 106]], [[134, 84], [136, 92]], [[84, 138], [92, 138]]]) P.dStroke([a, b], 0.5, 0.4, '#a67a3e');
      for (const [x, y] of [[54, 70], [94, 60], [72, 132], [134, 110]]) { P.dEll(x, y, 3.4, 2.2, '#8a6a46'); P.px(x - 1, y - 1, '#6a5038'); P.px(x + 3, y + 2, '#8a6a46'); }
    });
    // Keimling: Stiel und zwei Blätter
    P.onPiece(body, () => { P.dEll(80, 56, 6, 2.5, '#a67a3e'); });
    P.begin(stem, { round: 3 }).stroke([[80, 58], [80, 44], [83, 32]], 3.6, 2.4).end();
    leafAt(P, leaf, [82, 34], [44, 22], 9, -0.12, '#3c8226');
    leafAt(P, leaf, [84, 32], [118, 12], 8.5, 0.12, '#3c8226');
    // Wangen
    P.onPiece(body, () => { P.dEll(42, 106, 7, 4, '#f2a08a'); P.dEll(114, 104, 6, 3.5, '#f2a08a'); });
    // müde Augen (Lider halb zu)
    const sleepy = (cx, cy, rx, ry) => {
      P.eye(cx, cy, rx, ry, '#6a4a1e', { line: '#2a1808', lookX: -0.4, lookY: 0.6 });
      P.begin(lid, { round: 4, noShadow: true }).ell(cx, cy, rx + 2.2, ry + 2.2).poly([[cx - rx - 4, cy - ry * 0.05], [cx + rx + 4, cy + ry * 0.15], [cx + rx + 4, cy + ry + 4], [cx - rx - 4, cy + ry + 4]], true).end();
      P.dStroke([[cx - rx - 2, cy - ry * 0.02], [cx, cy + ry * 0.08], [cx + rx + 2, cy + ry * 0.12]], 1.1, 1.1, '#2a1808');
    };
    if (kind === 'b') { P.eyeClosed(60, 92, 11, 9, { line: '#2a1808' }); P.eyeClosed(98, 90, 10, 8, { line: '#2a1808' }); }
    else if (kind === 'h') { P.eyeHurt(60, 92, 9, 9, { side: 1, line: '#2a1808' }); P.eyeHurt(98, 90, 8, 8, { side: -1, line: '#2a1808' }); }
    else { sleepy(60, 92, 11, 10); sleepy(98, 90, 10, 9); }
    // Mund
    if (kind === 'h') { P.dEll(78, 114, 6, 5, '#3a1a0c'); P.dEll(78, 116, 3.6, 2.2, '#e86a6a'); P.dEll(126, 72, 3, 4, '#7ab8ff'); P.dEll(126, 70, 1.5, 1.5, '#e8f4ff'); }
    else { P.dStroke([[68, 110], [74, 114], [80, 115], [86, 113], [90, 110]], 0.9, 0.9, '#3a1a0c'); P.dEll(79, 116.5, 3, 1.5, '#e8806a'); }
  },
  back(P) {
    const skin = P.mat(SKIN, { line: '#3a2410' }), foot = P.mat(FOOT, { line: '#2a1a08' }), leaf = P.mat(LEAF, { line: '#1a3a10' }), stem = P.mat(STEM, { line: '#1e3a12' });
    for (const x of [38, 90]) P.begin(foot, { round: 5 }).ell(x, 116, 13, 7).end();
    const body = P.begin(skin).ell(64, 80, 54, 38, 0.08).ell(34, 76, 24, 26).ell(94, 70, 24, 26).ell(64, 96, 44, 18).end();
    P.toneShift(body, (x, y) => y > 106, 1);
    P.onPiece(body, () => {
      for (const [x, y, r] of [[44, 66, 2.2], [86, 62, 2.4], [96, 92, 2], [32, 90, 1.8], [64, 100, 2.2], [70, 76, 2]]) dimple(P, x, y, r);
      seed = 11; for (let i = 0; i < 70; i++) { const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()), x = 64 + Math.cos(a) * 50 * d, y = 80 + Math.sin(a) * 34 * d; P.px(x, y, rnd() < 0.5 ? '#a67a3e' : '#b88a4a'); }
      for (const [x, y] of [[54, 86], [80, 104], [30, 78], [104, 80]]) { P.dEll(x, y, 3, 2, '#8a6a46'); P.px(x + 2.5, y + 1.5, '#8a6a46'); }
      for (const [a, b] of [[[20, 84], [22, 92]], [[110, 66], [112, 74]], [[56, 64], [64, 62]]]) P.dStroke([a, b], 0.4, 0.3, '#a67a3e');
    });
    P.begin(stem, { round: 3 }).stroke([[64, 46], [64, 36], [66, 26]], 3, 2.2).end();
    leafAt(P, leaf, [65, 28], [34, 18], 7.5, 0.12, '#3c8226');
    leafAt(P, leaf, [67, 26], [96, 10], 7, -0.12, '#3c8226');
  }
};
