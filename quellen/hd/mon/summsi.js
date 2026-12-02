// SUMMSI (Nr. 64, Käfer/Flug): Hummel – kugelrund, zu rund zum Fliegen: flauschiger gelber Kopf, gestreifter Hinterleib,
// kleine glasige Flügel, Fühler mit Kugelspitzen, Stummelbeinchen. Entwickelt sich zu Brummbar.
'use strict';
const YEL = ['#fff8c8', '#ffe27a', '#f4c43c', '#d0902a', '#9a5e20'], DARK = ['#7a6458', '#584640', '#3e302c', '#2a201e', '#181210'];
const WING = ['#ffffff', '#f2faff', '#d6ecfa', '#a8cce6', '#7aa0c4'], CREAM = ['#fffdf0', '#fff4cc', '#f6e0a0', '#d8b46a', '#a8803e'];
const rnd = (i, k) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
// flauschiger Rand im aktuellen Teil
function fuzz(P, cx, cy, rx, ry, n, len, seed, a0, a1) {
  a0 = a0 == null ? 0 : a0; a1 = a1 == null ? Math.PI * 2 : a1; P.ell(cx, cy, rx, ry);
  for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * (i + rnd(i, seed) * 0.5) / n, l = len * (0.5 + rnd(i, seed + 3) * 0.6), ex = Math.cos(a), ey = Math.sin(a), nx = -ey, ny = ex, bx = cx + ex * rx * 0.97, by = cy + ey * ry * 0.97, hw = 2 + rnd(i, seed + 7); P.poly([[bx - nx * hw, by - ny * hw], [cx + Math.cos(a + 0.05) * (rx + l), cy + Math.sin(a + 0.05) * (ry + l)], [bx + nx * hw, by + ny * hw]]); }
}
// Flügel: Ellipse mit Adern
function wing(P, m, x, y, rx, ry, rot, veins) {
  const id = P.begin(m, { round: 6, shadow: 2 }).ell(x, y, rx, ry, rot).end();
  const c = Math.cos(rot), s = Math.sin(rot), pt = (u, v) => [x + u * c - v * s, y + u * s + v * c];
  P.onPiece(id, () => { P.dStroke([pt(-rx * 0.9, 0), pt(rx * 0.7, -ry * 0.1)], 0.5, 0.4, veins); P.dStroke([pt(-rx * 0.2, 0), pt(rx * 0.4, ry * 0.55)], 0.45, 0.35, veins); P.dStroke([pt(-rx * 0.1, -ry * 0.05), pt(rx * 0.5, -ry * 0.6)], 0.45, 0.35, veins); P.dEll(...pt(-rx * 0.2, -ry * 0.35), rx * 0.25, ry * 0.18, '#ffffff', rot); });
  return id;
}
// Fühler mit Kugelspitze
function antenna(P, m, tipM, pts) { P.begin(m, { round: 2, noShadow: true }).stroke(pts, 1.8, 1.4).end(); const t = pts[pts.length - 1]; P.begin(tipM, { round: 4 }).ell(t[0], t[1], 4.6, 4.4).end(); }
// Teil-Pixel in einem Bereich mit einer anderen Rampe färben (Tonstufe bleibt erhalten -> Streifen folgen der Wölbung)
function recolor(P, id, fn, ramp) {
  const { hex } = require('../hdpaint.js'), R = ramp.map(hex), W = P.W, S = P.s;
  for (let y = 1; y < P.H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const i = y * W + x; if (P.owner[i] !== id || !fn(x / S, y / S)) continue;
    if (P.owner[i - 1] !== id || P.owner[i + 1] !== id || P.owner[i - W] !== id || P.owner[i + W] !== id) continue;
    const c = R[P.tone[i]]; P.rgb[i * 4] = c[0]; P.rgb[i * 4 + 1] = c[1]; P.rgb[i * 4 + 2] = c[2];
  }
}
function flicks(P, list, col, w) { for (const [x, y, a, l] of list) { const c = Math.cos(a), s = Math.sin(a); P.dStroke([[x, y], [x + c * l * 0.5 + s * 1, y + s * l * 0.5 - c * 1], [x + c * l, y + s * l]], w || 0.6, 0.3, col); } }
module.exports = {
  size: 160,
  front(P, kind) {
    const yel = P.mat(YEL, { line: '#4a2a10', soft: 0.65 }), dark = P.mat(DARK, { line: '#0e0a08' }), wingM = P.mat(WING, { line: '#3e5e80', gloss: true, soft: 0.4 });
    const cream = P.mat(CREAM, { line: '#5a3c14' }), sting = P.mat(DARK, { line: '#0e0a08', gloss: true });
    // ferner Flügel
    wing(P, wingM, 112, 50, 24, 13, -0.75, '#8ab0d4');
    // Beinchen (hinten)
    for (const [x0, x1] of [[96, 98], [116, 120]]) { P.begin(dark, { round: 3 }).stroke([[x0, 124], [x0 + 1, 138], [x1, 146]], 3.6, 3).end(); P.begin(yel, { round: 3 }).ell(x1 + 1, 148, 5, 3.4).end(); }
    // Stachel
    P.begin(sting, { round: 3 }).poly([[140, 104], [154, 110], [140, 116]]).end();
    // Hinterleib: gestreift und flauschig
    P.begin(yel, { round: 30 }); fuzz(P, 106, 102, 38, 34, 34, 5, 2); const abd = P.end();
    P.toneShift(abd, (x, y) => y > 122 || x > 134, 1);
    for (const [xc, w] of [[100, 5], [118, 5.5], [136, 4.2]]) recolor(P, abd, (x, y) => Math.abs(x - (xc - Math.pow((y - 102) / 34, 2) * 7)) < w, DARK);
    P.onPiece(abd, () => flicks(P, [[104, 76, 1.9, 6], [124, 84, 1.6, 6], [126, 122, 1.5, 6], [106, 130, 1.6, 6]], '#d0902a', 0.55));
    // flauschiger Kragen
    P.begin(cream, { round: 10 }); fuzz(P, 84, 90, 14, 30, 34, 3.5, 5); const col = P.end();
    P.onPiece(col, () => flicks(P, [[86, 72, 1.7, 5], [88, 86, 1.6, 5], [86, 100, 1.5, 5]], '#d8b46a', 0.5));
    // Kopf
    P.begin(yel, { round: 30 }); fuzz(P, 56, 88, 38, 35, 34, 5, 7); const head = P.end();
    P.onPiece(head, () => { flicks(P, [[30, 64, -1.0, 6], [44, 56, -1.4, 6], [72, 56, -1.8, 6], [86, 70, -2.3, 6], [26, 104, 2.4, 5]], '#d0902a', 0.55); P.dEll(32, 106, 7, 4, '#f49a7a'); P.dEll(80, 104, 7, 4, '#f49a7a'); });
    // Fühler
    antenna(P, dark, yel, [[46, 56], [40, 40], [30, 28], [24, 24]]); antenna(P, dark, yel, [[66, 54], [74, 38], [84, 28], [92, 26]]);
    // Vorderbeinchen
    for (const [x0, x1] of [[48, 44], [70, 72]]) { P.begin(dark, { round: 3 }).stroke([[x0, 118], [x0 - 1, 136], [x1, 144]], 3.8, 3).end(); P.begin(yel, { round: 3 }).ell(x1 - 1, 147, 5.5, 3.6).end(); }
    // naher Flügel
    wing(P, wingM, 100, 44, 26, 14, -1.05, '#8ab0d4');
    // Augen (gross und dunkel glänzend)
    const L = '#2a1a10';
    if (kind === 'b') { P.eyeClosed(42, 86, 10, 12, { line: L }); P.eyeClosed(72, 84, 9, 11, { line: L }); }
    else if (kind === 'h') { P.eyeHurt(42, 86, 9, 10, { side: 1, line: L }); P.eyeHurt(72, 84, 8, 9, { side: -1, line: L }); }
    else { P.eye(42, 86, 10, 12.5, '#4a2e1a', { line: L, lookX: -0.4, iris: 0.85 }); P.eye(72, 84, 9, 11.5, '#4a2e1a', { line: L, lookX: -0.4, iris: 0.85 }); }
    // Mund
    if (kind === 'h') { P.dEll(56, 110, 6, 5, '#3a1a10'); P.dEll(56, 111.5, 3.8, 2.6, '#e86a7a'); P.dPoly([[88, 66], [85, 73], [91, 73]], '#4a8ae0'); P.dEll(88, 74, 3, 3.2, '#4a8ae0'); P.dEll(88, 73.5, 2.1, 2.3, '#9ad0ff'); P.dEll(87, 72.6, 0.8, 0.8, '#ffffff'); }
    else { P.dStroke([[46, 104], [52, 110], [60, 110], [66, 104]], 0.9, 0.9, '#3a1a10'); P.dEll(56, 111, 3.5, 2, '#e8707a'); }
  },
  back(P) {
    const yel = P.mat(YEL, { line: '#4a2a10', soft: 0.65 }), dark = P.mat(DARK, { line: '#0e0a08' }), wingM = P.mat(WING, { line: '#3e5e80', gloss: true, soft: 0.4 });
    const cream = P.mat(CREAM, { line: '#5a3c14' }), sting = P.mat(DARK, { line: '#0e0a08', gloss: true });
    for (const x of [44, 84]) { P.begin(dark, { round: 3 }).stroke([[x, 100], [x, 112], [x + (x < 64 ? -3 : 3), 118]], 3, 2.6).end(); P.begin(yel, { round: 3 }).ell(x + (x < 64 ? -3 : 3), 120, 4.5, 3).end(); }
    P.begin(yel, { round: 28 }); fuzz(P, 64, 84, 38, 32, 34, 4, 2); const abd = P.end();
    P.toneShift(abd, (x, y) => y > 106, 1);
    for (const [yc, w] of [[76, 4.6], [92, 5], [106, 3.8]]) recolor(P, abd, (x, y) => Math.abs(y - (yc - (1 - Math.pow((x - 64) / 40, 2)) * 5)) < w, DARK);
    P.begin(sting, { round: 3 }).poly([[58, 112], [64, 124], [70, 112]]).end();
    P.begin(cream, { round: 8 }); fuzz(P, 64, 58, 28, 10, 34, 3.5, 5); P.end();
    P.begin(yel, { round: 24 }); fuzz(P, 64, 42, 26, 22, 28, 4, 7); const head = P.end();
    P.onPiece(head, () => flicks(P, [[50, 30, -1.2, 5], [64, 26, -1.57, 5], [78, 30, -1.9, 5], [44, 46, 2.2, 5], [84, 46, 0.9, 5]], '#d0902a', 0.55));
    antenna(P, dark, yel, [[54, 24], [48, 16], [40, 10]]); antenna(P, dark, yel, [[74, 24], [80, 16], [88, 10]]);
    wing(P, wingM, 40, 58, 22, 12, -2.4, '#8ab0d4'); wing(P, wingM, 88, 58, 22, 12, -0.74, '#8ab0d4');
  }
};
