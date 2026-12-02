// SCHLUNDOR (Nr. 86, Boden/Geist): Schlund – das ausgewachsene Bodenlos: ein riesiges Loch mit Zahnfleisch und
// Reisszähnen rundherum, aufgeplatzte Erdschollen mit violett glimmenden Rissen, schwebende Felsbrocken, böse rote
// Augen in der Tiefe und eine Zunge, die über den Rand hängt.
'use strict';
const EARTH = ['#d8b0a8', '#a07878', '#7a5660', '#563c48', '#3a2632'];
const SLAB = ['#c8b4bc', '#9a8490', '#76606e', '#54424e', '#382c36'];
const GUM = ['#f0a0b0', '#c85a74', '#9a3a58', '#6e2440', '#48142a'];
const BONE = ['#ffffff', '#fbf6e6', '#e8dcbc', '#bca88a', '#8a7660'];
const ROCK = ['#e0d4f4', '#a898c8', '#7a6aa0', '#54487a', '#362c54'];
const on = (cx, cy, rx, ry, a) => [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
function mound(P, cx, cy, rx, ry, w, m, seed) {
  let sd = seed * 9973 + 7; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  P.begin(m, { round: w * 0.6 });
  P.ell(cx, cy, rx + w, ry + w * 0.85);
  for (let i = 0; i < 13; i++) { const a = (i / 13) * Math.PI * 2 + seed + rnd() * 0.3; const [x, y] = on(cx, cy, rx + w * 0.8, ry + w * 0.65, a); P.ell(x, y, w * (0.4 + rnd() * 0.3), w * (0.3 + rnd() * 0.2), a + Math.PI / 2); }
  P.ell(cx, cy + 2, rx - 2, ry - 3, 0, true);
  const piece = P.end();
  P.toneShift(piece, (x, y) => ((x - cx) / (rx + w * 0.55)) ** 2 + ((y - cy) / (ry + w * 0.5)) ** 2 > 1 && y > cy + ry * 0.3, 1);
  P.onPiece(piece, () => { for (let i = 0; i < 150; i++) { const a = rnd() * Math.PI * 2, f = 1 + rnd() * 0.32, [x, y] = on(cx, cy, rx * f, ry * f, a); P.px(x, y, rnd() < 0.6 ? '#563c48' : '#d8b0a8'); } });
  return piece;
}
// aufgebrochene Erdschollen rund um das Loch (hinter dem Wall), Risse dazwischen glimmen violett
function slabs(P, cx, cy, rx, ry, m, n, seed, glow) {
  let sd = seed * 7919 + 3; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  // gezackte, leuchtende Risse im Boden (hinter den Schollen)
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + rnd() * 0.5, pts = [];
    for (let k = 0; k <= 4; k++) { const f = 0.7 + k * 0.085, j = (rnd() - 0.5) * 0.12; pts.push(on(cx, cy, rx * f, ry * f, a + j)); }
    P.dStroke(pts, 1.6, 0.5, '#5a2a8a'); P.dStroke(pts, 0.8, 0.3, glow);
    const br = pts[2], tip = on(cx, cy, rx * 0.95, ry * 0.95, a + 0.18); P.dStroke([br, tip], 0.9, 0.3, '#5a2a8a');
  }
  let a0 = rnd() * 0.3;
  for (let i = 0; i < n; i++) {
    const span = (Math.PI * 2 / n) * (0.75 + rnd() * 0.5), a1 = a0 + span - 0.07, am = (a0 + a1) / 2;
    if (rnd() < 0.18) { a0 += span; continue; }
    const k = 0.9 + rnd() * 0.12, k2 = 0.86 + rnd() * 0.14, tilt = (rnd() - 0.5) * 4;
    const pts = [on(cx, cy, rx * 0.68, ry * 0.68, a0), on(cx, cy, rx * k2, ry * k2, a0 + 0.04), on(cx, cy, rx * k, ry * k, am + (rnd() - 0.5) * 0.2), on(cx, cy, rx * (k - 0.04), ry * (k - 0.04), a1 - 0.03), on(cx, cy, rx * 0.68, ry * 0.68, a1)].map(([x, y]) => [x, y + tilt * (x - cx) / rx]);
    const id = P.begin(m, { round: 5, shadow: 3 }).poly(pts).end();
    P.onPiece(id, () => { const [x, y] = on(cx, cy, rx * 0.84, ry * 0.84, am); P.dStroke([[x - 3, y - 1], [x + 2, y + 1], [x + 3, y + 3]], 0.5, 0.5, '#54424e'); P.dStroke([[x - 3, y - 2], [x + 1, y - 1]], 0.4, 0.4, '#c8b4bc'); });
    a0 += span;
  }
}
function tooth(P, m, base, tip, w) {
  const dx = tip[0] - base[0], dy = tip[1] - base[1], l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l;
  P.begin(m, { round: Math.max(2, w * 0.6), shadow: 2 }).poly([[base[0] + nx * w, base[1] + ny * w], [base[0] + dx * 0.6 + nx * w * 0.6, base[1] + dy * 0.6 + ny * w * 0.6], tip, [base[0] + dx * 0.6 - nx * w * 0.6, base[1] + dy * 0.6 - ny * w * 0.6], [base[0] - nx * w, base[1] - ny * w]]).end();
}
function teeth(P, m, cx, cy, rx, ry, n, big) {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + Math.PI / n, [bx, by] = on(cx, cy, rx, ry, a), fang = big.includes(i), l = fang ? 15 : 9, w = fang ? 5 : 3.6;
    const tx = bx + (cx - bx) / Math.hypot(cx - bx, cy - by) * l, ty = by + (cy - by) / Math.hypot(cx - bx, cy - by) * l * 1.1;
    tooth(P, m, [bx, by], [tx, ty], w);
  }
}
module.exports = {
  size: 160,
  front(P, kind) {
    const earth = P.mat(EARTH, { line: '#22121c' }), slab = P.mat(SLAB, { line: '#1c121a' }), gum = P.mat(GUM, { line: '#2a0814', gloss: true, soft: 0.6 });
    const bone = P.mat(BONE, { line: '#3a2a20' }), rock = P.mat(ROCK, { line: '#1a1230' }), tongue = P.mat(['#ffb4c4', '#f07090', '#c84a6c', '#922e50', '#5e1a34'], { line: '#2a0814', gloss: true, soft: 0.6 });
    const cx = 80, cy = 92;
    // schwebende Felsbrocken
    for (const [x, y, r, rot] of [[22, 18, 8, 0.3], [134, 14, 9, -0.2], [78, 8, 5, 0.6], [150, 44, 5, 0]]) {
      const id = P.begin(rock, { round: r * 0.8 }).poly([[x - r, y + r * 0.1], [x - r * 0.7, y - r * 0.6], [x - r * 0.1, y - r * 0.9], [x + r * 0.8, y - r * 0.5], [x + r * 1.05, y + r * 0.3], [x + r * 0.3, y + r * 0.85], [x - r * 0.6, y + r * 0.7]].map(([px, py]) => [x + (px - x) * Math.cos(rot) - (py - y) * Math.sin(rot), y + (px - x) * Math.sin(rot) + (py - y) * Math.cos(rot)])).end();
      P.onPiece(id, () => P.dStroke([[x - r * 0.3, y - r * 0.2], [x + r * 0.2, y + r * 0.3]], 0.5, 0.5, '#54487a'));
    }
    for (const [x, y] of [[40, 30], [116, 28], [56, 14], [104, 4], [148, 26], [8, 40]]) { P.px(x, y, '#ffffff'); for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) P.px(x + a, y + b, '#c08cf0'); }
    // aufgebrochene Erdschollen
    slabs(P, cx, cy + 4, 74, 56, slab, 9, 3, '#c890ff');
    // Erdwall
    mound(P, cx, cy, 50, 33, 14, earth, 0.9);
    // Schlund: Schwärze mit rotem Glühen in der Tiefe
    P.dEll(cx, cy + 2, 49, 31, '#1a0a14'); P.dEll(cx, cy + 6, 40, 23, '#24101c'); P.dEll(cx, cy + 10, 28, 14, '#341424'); P.dEll(cx, cy + 12, 16, 7, '#4a1a2c');
    for (let y = cy + 2; y < cy + 26; y++) for (let x = cx - 40; x < cx + 40; x++) if (((x * 3 + y) & 3) === 0 && ((x - cx) / 34) ** 2 + ((y - cy - 10) / 18) ** 2 < 1 && ((x - cx) / 28) ** 2 + ((y - cy - 10) / 14) ** 2 > 1) P.px(x, y, '#341424');
    // Zahnfleisch-Ring
    const g = P.begin(gum, { round: 5, noShadow: true }).ell(cx, cy + 2, 50, 32).ell(cx, cy + 5, 42, 25, 0, true).end();
    P.toneShift(g, (x, y) => y < cy - 10, 1);
    // Reisszähne rundherum
    teeth(P, bone, cx, cy + 4, 45, 28, 16, [2, 5, 10, 13]);
    // Augen im Schlund
    const ex1 = 64, ex2 = 96, ey = 96;
    if (kind === 'b') { P.eyeClosed(ex1, ey, 10, 7, { line: '#c8a8c0' }); P.eyeClosed(ex2, ey - 1, 9, 7, { line: '#c8a8c0' }); }
    else if (kind === 'h') { P.eyeHurt(ex1, ey, 9, 8.5, { side: 1, line: '#f0d8e8' }); P.eyeHurt(ex2, ey - 1, 8, 8, { side: -1, line: '#f0d8e8' }); }
    else {
      P.eye(ex1, ey, 10, 9.5, '#e83a30', { line: '#0a0408', lookX: -0.6, lookY: 0.1 }); P.eye(ex2, ey - 1, 9, 9, '#e83a30', { line: '#0a0408', lookX: -0.6, lookY: 0.1 });
      P.dPoly([[ex1 - 13, ey - 13], [ex1 + 12, ey - 13], [ex1 + 11, ey - 2], [ex1 - 12, ey - 8]], '#1a0a14'); P.dPoly([[ex2 - 11, ey - 14], [ex2 + 12, ey - 14], [ex2 + 11, ey - 9], [ex2 - 10, ey - 3]], '#1a0a14');
    }
    // böse Brauen (hell, damit man sie im Dunkeln sieht)
    P.dStroke([[ex1 - 11, ey - 9], [ex1 + 10, ey - 2]], 1.4, 1.1, '#e070a0'); P.dStroke([[ex2 - 9, ey - 3], [ex2 + 10, ey - 10]], 1.4, 1.1, '#e070a0');
    // Zunge, die über den vorderen Rand hängt
    const t = P.begin(tongue, { round: 7 }).poly([[cx - 12, cy + 20], [cx + 10, cy + 18], [cx + 14, cy + 34], [cx + 12, cy + 50], [cx + 4, cy + 56], [cx - 4, cy + 54], [cx - 8, cy + 42], [cx - 14, cy + 30]]).end();
    P.onPiece(t, () => { P.dStroke([[cx, cy + 24], [cx + 1, cy + 48]], 0.7, 0.5, '#922e50'); P.dEll(cx - 6, cy + 30, 2, 3, '#ffb4c4'); });
    if (kind === 'h') { P.dEll(146, 72, 3, 4, '#7ab8ff'); P.dEll(146, 70.5, 1.4, 1.4, '#e8f4ff'); }
    // vordere Erdklumpen und Steine
    for (const [x, y, r] of [[30, 126, 6], [126, 128, 7], [60, 136, 5], [104, 138, 5]]) P.begin(slab, { round: 4, shadow: 3 }).poly([[x - r * 1.2, y], [x - r * 0.6, y - r * 0.8], [x + r * 0.7, y - r * 0.7], [x + r * 1.2, y + r * 0.2], [x + r * 0.3, y + r * 0.8], [x - r * 0.8, y + r * 0.6]]).end();
  },
  back(P) {
    const earth = P.mat(EARTH, { line: '#22121c' }), slab = P.mat(SLAB, { line: '#1c121a' }), gum = P.mat(GUM, { line: '#2a0814', gloss: true, soft: 0.6 });
    const bone = P.mat(BONE, { line: '#3a2a20' }), rock = P.mat(ROCK, { line: '#1a1230' });
    const cx = 64, cy = 70;
    for (const [x, y, r] of [[16, 12, 6], [110, 10, 7], [64, 6, 4]]) P.begin(rock, { round: r * 0.8 }).poly([[x - r, y], [x - r * 0.5, y - r * 0.8], [x + r * 0.6, y - r * 0.7], [x + r, y + r * 0.1], [x + r * 0.4, y + r * 0.8], [x - r * 0.6, y + r * 0.6]]).end();
    slabs(P, cx, cy + 4, 60, 48, slab, 8, 5, '#c890ff');
    mound(P, cx, cy, 40, 30, 12, earth, 2.1);
    P.dEll(cx, cy + 2, 39, 28, '#1a0a14'); P.dEll(cx, cy + 5, 31, 21, '#24101c'); P.dEll(cx, cy + 8, 21, 13, '#341424'); P.dEll(cx, cy + 10, 12, 6, '#4a1a2c');
    const g = P.begin(gum, { round: 4, noShadow: true }).ell(cx, cy + 2, 40, 29).ell(cx, cy + 4, 33, 23, 0, true).end();
    P.toneShift(g, (x, y) => y < cy - 8, 1);
    teeth(P, bone, cx, cy + 3, 36, 26, 14, [3, 10]);
    P.dEll(cx - 9, cy + 10, 1.6, 1, '#e04040'); P.dEll(cx + 9, cy + 10, 1.6, 1, '#e04040');
    for (const [x, y, r] of [[22, 104, 5], [104, 106, 6]]) P.begin(slab, { round: 4, shadow: 3 }).poly([[x - r * 1.2, y], [x - r * 0.6, y - r * 0.8], [x + r * 0.7, y - r * 0.7], [x + r * 1.2, y + r * 0.2], [x + r * 0.3, y + r * 0.8], [x - r * 0.8, y + r * 0.6]]).end();
  }
};
