// BRUMMBAR (Nr. 65, Käfer/Flug): Bienenbär – kräftiger Honigbär mit Bienenstreifen am Rumpf, Hummelkragen, Fühlern mit
// Kugelspitzen und grossen Glasflügeln (wie Summsi, nur viel grösser). Hält einen Honigtopf, aus dem Honig tropft.
'use strict';
const FUR = ['#fff0b8', '#f8cc6c', '#e4a442', '#b47028', '#7c4818'], STRIPE = ['#a47a5c', '#7c5642', '#5a3a28', '#3e2618', '#26160c'];
const CREAM = ['#fffdf0', '#fff4cc', '#f6e0a0', '#d8b46a', '#a8803e'], WING = ['#ffffff', '#f2faff', '#d6ecfa', '#a8cce6', '#7aa0c4'];
const POT = ['#fad4b0', '#e89a68', '#c8703e', '#944a26', '#602c14'], HONEY = ['#fffbd0', '#ffe070', '#f4b430', '#c87a18', '#8a4a10'];
const DARK = ['#7a6458', '#584640', '#3e302c', '#2a201e', '#181210'];
const rnd = (i, k) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
function fuzz(P, cx, cy, rx, ry, n, len, seed, a0, a1) {
  a0 = a0 == null ? 0 : a0; a1 = a1 == null ? Math.PI * 2 : a1; P.ell(cx, cy, rx, ry);
  for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * (i + rnd(i, seed) * 0.5) / n, l = len * (0.5 + rnd(i, seed + 3) * 0.6), ex = Math.cos(a), ey = Math.sin(a), nx = -ey, ny = ex, bx = cx + ex * rx * 0.97, by = cy + ey * ry * 0.97, hw = 2 + rnd(i, seed + 7); P.poly([[bx - nx * hw, by - ny * hw], [cx + Math.cos(a + 0.05) * (rx + l), cy + Math.sin(a + 0.05) * (ry + l)], [bx + nx * hw, by + ny * hw]]); }
}
function recolor(P, id, fn, ramp) {
  const { hex } = require('../hdpaint.js'), R = ramp.map(hex), W = P.W, S = P.s;
  for (let y = 1; y < P.H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const i = y * W + x; if (P.owner[i] !== id || !fn(x / S, y / S)) continue;
    if (P.owner[i - 1] !== id || P.owner[i + 1] !== id || P.owner[i - W] !== id || P.owner[i + W] !== id) continue;
    const c = R[P.tone[i]]; P.rgb[i * 4] = c[0]; P.rgb[i * 4 + 1] = c[1]; P.rgb[i * 4 + 2] = c[2];
  }
}
function wing(P, m, x, y, rx, ry, rot, veins) {
  const id = P.begin(m, { round: 7, shadow: 2 }).ell(x, y, rx, ry, rot).end();
  const c = Math.cos(rot), s = Math.sin(rot), pt = (u, v) => [x + u * c - v * s, y + u * s + v * c];
  P.onPiece(id, () => { P.dStroke([pt(-rx * 0.9, 0), pt(rx * 0.75, -ry * 0.1)], 0.6, 0.4, veins); P.dStroke([pt(-rx * 0.25, 0), pt(rx * 0.45, ry * 0.6)], 0.5, 0.35, veins); P.dStroke([pt(-rx * 0.1, -ry * 0.05), pt(rx * 0.5, -ry * 0.62)], 0.5, 0.35, veins); P.dStroke([pt(rx * 0.3, -ry * 0.08), pt(rx * 0.75, ry * 0.4)], 0.45, 0.35, veins); P.dEll(...pt(-rx * 0.25, -ry * 0.35), rx * 0.25, ry * 0.16, '#ffffff', rot); });
  return id;
}
function antenna(P, m, tipM, pts, r) { P.begin(m, { round: 2, noShadow: true }).stroke(pts, 2.2, 1.6).end(); const t = pts[pts.length - 1]; P.begin(tipM, { round: 4 }).ell(t[0], t[1], r || 5, (r || 5) * 0.95).end(); }
function flicks(P, list, col, w) { for (const [x, y, a, l] of list) { const c = Math.cos(a), s = Math.sin(a); P.dStroke([[x, y], [x + c * l * 0.5 + s * 1, y + s * l * 0.5 - c * 1], [x + c * l, y + s * l]], w || 0.6, 0.3, col); } }
module.exports = {
  size: 160,
  front(P, kind) {
    const fur = P.mat(FUR, { line: '#3e2010', soft: 0.65 }), cream = P.mat(CREAM, { line: '#5a3c14' }), wingM = P.mat(WING, { line: '#3e5e80', gloss: true, soft: 0.4 });
    const dark = P.mat(DARK, { line: '#0e0a08' }), pot = P.mat(POT, { line: '#3a1608' }), honey = P.mat(HONEY, { line: '#6a3208', gloss: true, soft: 0.6 }), inner = P.mat('#c88a6a', { line: '#4a2010' });
    const stingM = P.mat(DARK, { line: '#0e0a08', gloss: true });
    // grosse Glasflügel hinter dem Körper
    wing(P, wingM, 132, 62, 26, 14, -0.95, '#8ab0d4'); wing(P, wingM, 140, 90, 18, 10, -0.35, '#8ab0d4');
    wing(P, wingM, 26, 58, 24, 13, -2.25, '#8ab0d4');
    // Stachel-Schwänzchen
    P.begin(stingM, { round: 3 }).poly([[118, 126], [144, 136], [122, 140]]).end();
    // Beine
    P.begin(fur, { round: 12 }).ell(108, 138, 16, 13).end();
    P.begin(fur, { round: 12 }).ell(62, 140, 16, 13).end();
    // Rumpf mit Bienenstreifen
    P.begin(fur, { round: 32 }); fuzz(P, 84, 112, 44, 36, 36, 4, 3); const body = P.end();
    P.toneShift(body, (x, y) => y > 134 || x > 120, 1);
    for (const [yc, w] of [[102, 5.2], [118, 5.6], [133, 4.6]]) recolor(P, body, (x, y) => Math.abs(y - (yc + Math.pow((x - 80) / 44, 2) * 5)) < w, STRIPE);
    P.onPiece(body, () => flicks(P, [[114, 90, 1.9, 6], [122, 108, 1.7, 6], [100, 126, 1.6, 6], [70, 110, 1.6, 5]], '#b47028', 0.55));
    // Füsse
    for (const [x, y] of [[58, 149], [112, 148]]) { P.begin(fur, { round: 6 }).ell(x, y, 13, 6.5).end(); for (const dx of [-6, 0, 6]) P.dStroke([[x + dx, y - 1], [x + dx, y + 4]], 0.6, 0.5, '#7c4818'); }
    // Hummelkragen
    P.begin(cream, { round: 10 }); fuzz(P, 80, 84, 34, 10, 42, 4, 5); const col = P.end();
    P.onPiece(col, () => flicks(P, [[62, 88, 1.7, 5], [80, 90, 1.6, 5], [98, 88, 1.5, 5]], '#d8b46a', 0.5));
    // rechter Arm (ruht am Bauch)
    P.begin(fur, { round: 10 }).ell(118, 94, 12, 12).stroke([[120, 96], [126, 112], [116, 124]], 11, 9.5).end();
    P.begin(fur, { round: 6 }).ell(112, 125, 10, 8).end();
    for (const dx of [-4, 1, 6]) P.dStroke([[108 + dx, 122], [107 + dx, 127]], 0.6, 0.5, '#7c4818');
    // Ohren
    for (const [x, y, r] of [[44, 38, 13], [100, 33, 12]]) { P.begin(fur, { round: 10 }).ell(x, y, r, r).end(); P.dEll(x + 1, y + 1, r * 0.55, r * 0.55, '#c88a6a'); P.dEll(x + 2, y + 2, r * 0.38, r * 0.38, '#a86a4a'); }
    // Kopf
    P.begin(fur, { round: 28 }); fuzz(P, 72, 62, 34, 29, 30, 4, 7); const head = P.end();
    P.toneShift(head, (x, y) => y > 82 && x > 80, 1);
    P.onPiece(head, () => { flicks(P, [[54, 40, -1.1, 6], [72, 36, -1.6, 6], [92, 40, -2.0, 6], [102, 58, 2.6, 6], [40, 64, 0.4, 5]], '#b47028', 0.55); P.dEll(40, 80, 7, 4, '#f49a7a'); P.dEll(98, 78, 7, 4, '#f49a7a'); });
    // Fühler (wie Summsi)
    antenna(P, dark, fur, [[62, 36], [56, 24], [46, 16], [40, 14]], 5); antenna(P, dark, fur, [[84, 35], [92, 22], [102, 16], [110, 16]], 5);
    // Schnauze
    P.begin(cream, { round: 10 }).ell(62, 80, 17, 12).end();
    // Augen
    const L = '#2a1a10';
    if (kind === 'b') { P.eyeClosed(50, 60, 9, 10, { line: L }); P.eyeClosed(86, 58, 8.5, 10, { line: L }); }
    else if (kind === 'h') { P.eyeHurt(50, 60, 8, 9, { side: 1, line: L }); P.eyeHurt(86, 58, 7.5, 9, { side: -1, line: L }); }
    else { P.eye(50, 60, 9, 11, '#4a2e1a', { line: L, lookX: -0.4, iris: 0.85 }); P.eye(86, 58, 8.5, 10.5, '#4a2e1a', { line: L, lookX: -0.4, iris: 0.85 }); }
    P.dStroke([[42, 46], [48, 44], [56, 46]], 1, 0.8, '#7c4818'); P.dStroke([[80, 44], [88, 42], [94, 45]], 1, 0.8, '#7c4818');
    // Nase und Maul
    P.dEll(56, 74, 6.5, 4.5, '#2a1610'); P.dEll(54, 72.6, 2.4, 1.2, '#8a6a5a');
    if (kind === 'h') { P.dEll(62, 86, 6, 5, '#3a1410'); P.dEll(62, 88, 4, 2.6, '#e86a7a'); P.dPoly([[22, 70], [19, 77], [25, 77]], '#4a8ae0'); P.dEll(22, 78, 3, 3.2, '#4a8ae0'); P.dEll(22, 77.5, 2.1, 2.3, '#9ad0ff'); P.dEll(21, 76.6, 0.8, 0.8, '#ffffff'); }
    else { P.dStroke([[56, 78], [56, 82]], 0.8, 0.8, '#3a1410'); P.dStroke([[48, 82], [52, 86], [56, 83], [61, 86], [66, 82]], 0.9, 0.9, '#3a1410'); P.dEll(56, 88, 3, 2, '#e8707a'); }
    // Honigtopf im linken Arm
    P.begin(pot, { round: 14 }).ell(32, 130, 19, 17).poly([[18, 114], [46, 114], [44, 120], [20, 120]]).end();
    P.begin(pot, { round: 4 }).ell(32, 112, 16, 4.5).end();
    P.dEll(32, 112, 12.5, 2.8, '#5a2c10');
    P.begin(honey, { round: 5, noShadow: true }).ell(32, 112.5, 12, 2.6).poly([[22, 113], [24, 122], [27, 123], [28, 115], [36, 115], [37, 126], [40, 127], [41, 115], [44, 113]]).end();
    P.dStroke([[18, 126], [46, 126]], 1.4, 1.4, '#e8b44a'); P.dStroke([[18, 127.5], [46, 127.5]], 0.6, 0.6, '#944a26');
    for (const [x, y] of [[24, 138], [38, 140]]) P.dEll(x, y, 1.2, 1.2, '#f8c8a0');
    // linker Arm umfasst den Topf
    P.begin(fur, { round: 10 }).ell(52, 96, 12, 12).stroke([[50, 96], [40, 108], [38, 122]], 11, 9.5).end();
    P.begin(fur, { round: 6 }).ell(38, 128, 10, 8).end();
    for (const dx of [-5, 0, 5]) P.dStroke([[38 + dx, 126], [37 + dx, 132]], 0.6, 0.5, '#7c4818');
    // Honigtropfen am Maul (beim Naschen)
    if (kind !== 'h') { P.dEll(68, 90, 2.2, 2.8, '#c87a18'); P.dEll(68, 89.6, 1.6, 2.2, '#ffd050'); P.px(67.5, 89, '#fffbd0'); }
  },
  back(P) {
    const fur = P.mat(FUR, { line: '#3e2010', soft: 0.65 }), cream = P.mat(CREAM, { line: '#5a3c14' }), wingM = P.mat(WING, { line: '#3e5e80', gloss: true, soft: 0.4 });
    const dark = P.mat(DARK, { line: '#0e0a08' }), stingM = P.mat(DARK, { line: '#0e0a08', gloss: true }), pot = P.mat(POT, { line: '#3a1608' }), honey = P.mat(HONEY, { line: '#6a3208', gloss: true, soft: 0.6 });
    for (const x of [42, 86]) P.begin(fur, { round: 8 }).ell(x, 116, 13, 8).end();
    P.begin(fur, { round: 26 }); fuzz(P, 64, 88, 38, 30, 34, 4, 3); const body = P.end();
    P.toneShift(body, (x, y) => y > 106, 1);
    for (const [yc, w] of [[80, 4.6], [94, 5], [107, 3.8]]) recolor(P, body, (x, y) => Math.abs(y - (yc - (1 - Math.pow((x - 64) / 38, 2)) * 4)) < w, STRIPE);
    P.begin(stingM, { round: 3 }).poly([[58, 114], [64, 126], [70, 114]]).end();
    // Arme seitlich, Topf rechts
    P.begin(fur, { round: 8 }).stroke([[30, 74], [22, 88], [24, 100]], 8, 7).end();
    P.begin(pot, { round: 10 }).ell(106, 96, 13, 12).end(); P.begin(honey, { round: 4, noShadow: true }).ell(106, 85, 9, 2.4).poly([[99, 86], [100, 92], [103, 92], [104, 87]]).end();
    P.begin(fur, { round: 8 }).stroke([[98, 74], [106, 86], [104, 98]], 8, 7).end();
    P.begin(cream, { round: 8 }); fuzz(P, 64, 64, 30, 9, 36, 3.5, 5); P.end();
    for (const [x, y] of [[40, 26], [88, 26]]) P.begin(fur, { round: 8 }).ell(x, y, 10, 10).end();
    P.begin(fur, { round: 24 }); fuzz(P, 64, 45, 30, 24, 30, 4, 7); const head = P.end();
    P.onPiece(head, () => flicks(P, [[50, 33, -1.2, 5], [64, 29, -1.57, 5], [78, 33, -1.9, 5], [42, 49, 2.2, 5], [86, 49, 0.9, 5], [60, 53, 1.6, 5], [70, 55, 1.5, 5]], '#b47028', 0.55));
    antenna(P, dark, fur, [[56, 25], [50, 16], [42, 10]], 4); antenna(P, dark, fur, [[72, 25], [78, 16], [86, 10]], 4);
    wing(P, wingM, 34, 62, 26, 13, -2.5, '#8ab0d4'); wing(P, wingM, 94, 62, 26, 13, -0.64, '#8ab0d4');
    wing(P, wingM, 38, 82, 18, 9, 2.8, '#8ab0d4'); wing(P, wingM, 90, 82, 18, 9, 0.34, '#8ab0d4');
  }
};
