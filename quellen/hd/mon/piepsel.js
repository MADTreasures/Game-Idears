// PIEPSEL (Nr. 9, Normal/Flug): Flaumvogel – kugelrundes, aufgeplustertes Vögelchen in Himmelblau mit dunkelblauem
// Federkrönchen, cremefarbenem Tupfenbauch, orangem Schnabel und Füssen, gestreiftem Flügel und Schwanzfedern.
'use strict';
const BLUE = ['#dcf0ff', '#a6d0f2', '#82b6e6', '#5a8ccc', '#3e64a4'], BLUED = ['#b4d8f6', '#94c0ec', '#72a2da', '#4e7cbc', '#365a96'];
const CREST = ['#6a8ad0', '#4466b4', '#2e4a94', '#203676', '#142452'], ORANGE = ['#ffe0b0', '#ffaa6a', '#e8763e', '#b8502a', '#82341c'];
// fluffige Kugel: Ellipse mit kleinen Federbüscheln am Rand
function fluff(P, cx, cy, rx, ry, n, k, from, to) { P.ell(cx, cy, rx, ry); for (let i = 0; i < n; i++) { const a = from + (to - from) * i / (n - 1); P.ell(cx + Math.cos(a) * rx * 0.96, cy + Math.sin(a) * ry * 0.96, k, k * 0.8); } }
function feather(P, m, x, y, a, l, w, line) { const r = a * Math.PI / 180, dx = Math.cos(r), dy = Math.sin(r), nx = -dy, ny = dx; P.begin(m, { round: Math.max(2, w * 0.6), shadow: 2 }).poly([[x + nx * w * 0.6, y + ny * w * 0.6], [x + dx * l * 0.5 + nx * w, y + dy * l * 0.5 + ny * w], [x + dx * l * 0.9 + nx * w * 0.6, y + dy * l * 0.9 + ny * w * 0.6], [x + dx * l, y + dy * l], [x + dx * l * 0.9 - nx * w * 0.6, y + dy * l * 0.9 - ny * w * 0.6], [x + dx * l * 0.5 - nx * w, y + dy * l * 0.5 - ny * w], [x - nx * w * 0.6, y - ny * w * 0.6]]).end(); if (line) P.dStroke([[x + dx * 2, y + dy * 2], [x + dx * l * 0.85, y + dy * l * 0.85]], 0.5, 0.35, line); }
module.exports = {
  size: 160,
  front(P, kind) {
    const blue = P.mat(BLUE, { line: '#1c2a48' }), blueD = P.mat(BLUED, { line: '#18243e' }), cream = P.mat('#fffbe8', { line: '#6a5a3a', hl: 0.7 });
    const crest = P.mat(CREST, { line: '#0c1430' }), orange = P.mat(ORANGE, { line: '#4a1a0a' }), wingM = P.mat(BLUED, { line: '#18243e' }), tip = P.mat(CREST, { line: '#0c1430' });
    // --- Schwanzfedern (hinten rechts) ---
    for (const [a, l] of [[30, 34], [14, 38], [-2, 32]]) { feather(P, tip, 112, 126, a, l, 7, '#6a8ad0'); }
    for (const [a, l] of [[22, 26], [6, 28]]) feather(P, wingM, 112, 126, a, l, 6, '#6e9cd0');
    // --- Beine mit Zehen ---
    for (const x of [70, 94]) { P.begin(orange, { round: 2 }).stroke([[x, 132], [x, 146]], 2.6, 2.2).end(); P.begin(orange, { round: 2 }).stroke([[x - 9, 151], [x, 146], [x + 7, 151]], 1.8, 1.6).stroke([[x, 146], [x - 2, 152]], 1.8, 1.6).end(); }
    // --- Körper (aufgeplustert) ---
    P.begin(blue, { round: 30 }); fluff(P, 82, 104, 40, 35, 10, 6.5, 0.2, 2.94); const body = P.end();
    P.toneShift(body, (x, y) => Math.hypot(x - 74, y - 94) > 38, 1);
    P.begin(cream, { round: 18 }); fluff(P, 72, 112, 27, 25, 8, 5, 0.4, 2.8); const bel = P.end();
    P.onPiece(bel, () => { for (const [x, y] of [[64, 104], [76, 100], [86, 108], [68, 116], [80, 120], [60, 124], [72, 128], [88, 124], [56, 112]]) P.dStroke([[x - 2.2, y - 1.6], [x, y + 0.6], [x + 2.2, y - 1.6]], 0.7, 0.7, '#d8b884'); });
    // --- Flügel (rechts, angelegt, mit Federreihen) ---
    const wing = P.begin(wingM, { round: 12 }).poly([[94, 84], [110, 82], [124, 92], [132, 108], [134, 126], [126, 130], [118, 126], [112, 132], [104, 124], [96, 110]]).end();
    P.onPiece(wing, () => { for (const [pts, c] of [[[[100, 98], [112, 94], [124, 100]], '#5c88c0'], [[[102, 110], [116, 106], [130, 114]], '#5c88c0']]) P.dStroke(pts, 0.8, 0.6, c); });
    for (const [x, y, a, l] of [[120, 116, 70, 16], [126, 112, 60, 18], [112, 118, 84, 14]]) feather(P, tip, x, y, a, l, 4.5, '#6a8ad0');
    // --- Kopf ---
    P.begin(blue, { round: 22 }); fluff(P, 66, 60, 32, 28, 8, 5, 3.5, 5.9); const head = P.end();
    P.toneShift(head, (x, y) => Math.hypot(x - 58, y - 52) > 30, 1);
    // Federkrönchen
    for (const [x, y, a, l, w] of [[54, 38, -118, 20, 6], [64, 36, -92, 26, 7], [74, 38, -66, 22, 6]]) feather(P, crest, x, y, a, l, w, '#6a8ad0');
    P.onPiece(head, () => { P.dEll(52, 80, 6, 3.6, '#f8a890'); P.dEll(90, 74, 6, 3.6, '#f8a890'); for (const [a, b] of [[[80, 46], [84, 50]], [[88, 56], [92, 58]]]) P.dStroke([a, b], 0.6, 0.4, '#6e9cd0'); });
    // Augen
    if (kind === 'b') { P.eyeClosed(50, 60, 8, 10, { line: '#1c1a20' }); P.eyeClosed(76, 58, 9, 11, { line: '#1c1a20' }); }
    else if (kind === 'h') { P.eyeHurt(50, 60, 7.5, 9, { side: 1, line: '#1c1a20' }); P.eyeHurt(76, 58, 8, 10, { side: -1, line: '#1c1a20' }); P.dEll(96, 50, 2.8, 3.6, '#7ab8ff'); P.dEll(95.5, 49, 1.2, 1.2, '#e8f4ff'); }
    else { P.eye(50, 60, 8, 10.5, '#2a3a6a', { line: '#1c1a20', lookX: -0.5 }); P.eye(76, 58, 9, 11.5, '#2a3a6a', { line: '#1c1a20', lookX: -0.5 }); }
    // Schnabel (singend leicht offen, getroffen weit offen)
    const o = kind === 'h' ? 6 : 2;
    P.begin(orange, { round: 4 }).poly([[46, 70], [36, 72 + o], [28, 74 + o], [36, 78 + o], [46, 78]]).end();                // Unterschnabel
    P.dPoly([[46, 69], [32, 72 + o * 0.6], [46, 73 + o * 0.8]], '#5a1a14');
    if (kind === 'h') P.dEll(40, 74.5 + o * 0.6, 3.5, 1.6, '#f07a7a');
    P.begin(orange, { round: 5 }).poly([[48, 61], [36, 63], [24, 71], [34, 73], [48, 72], [52, 66]]).end();                // Oberschnabel
    P.dEll(38, 66, 1.3, 0.9, '#82341c'); P.dStroke([[30, 70], [44, 69]], 0.5, 0.4, '#ffd0a0');
  },
  back(P) {
    const blue = P.mat(BLUE, { line: '#1c2a48' }), blueD = P.mat(BLUED, { line: '#18243e' }), crest = P.mat(CREST, { line: '#0c1430' }), orange = P.mat(ORANGE, { line: '#4a1a0a' }), wingM = P.mat(BLUED, { line: '#18243e' }), tip = P.mat(CREST, { line: '#0c1430' });
    // Schwanzfedern unten
    for (const [a, l] of [[40, 24], [70, 22], [110, 22], [140, 24]]) feather(P, tip, 64, 100, a, l, 6, '#6a8ad0');
    for (const [a, l] of [[55, 18], [125, 18]]) feather(P, wingM, 64, 100, a, l, 5, '#6e9cd0');
    // Füsse
    for (const x of [48, 80]) P.begin(orange, { round: 2 }).stroke([[x - 6, 122], [x, 118], [x + 6, 122]], 1.8, 1.6).stroke([[x, 112], [x, 118]], 2.2, 2).end();
    // Körper
    P.begin(blue, { round: 28 }); fluff(P, 64, 84, 36, 30, 9, 5.5, 0.2, 2.94); const body = P.end();
    P.toneShift(body, (x, y) => Math.hypot(x - 58, y - 76) > 34, 1);
    // Flügel links und rechts: angelegt, aus Federreihen
    for (const s of [-1, 1]) {
      for (const [dx, y, a, l, w] of [[40, 74, 96, 34, 6.5], [35, 72, 92, 36, 6.5], [30, 70, 88, 34, 6.5]]) feather(P, tip, 64 + s * dx, y, s > 0 ? 180 - a : a, l, w, '#6a8ad0');
      for (const [dx, y, a, l, w] of [[38, 66, 94, 26, 7], [32, 64, 90, 26, 7], [26, 64, 86, 22, 6.5]]) feather(P, wingM, 64 + s * dx, y, s > 0 ? 180 - a : a, l, w, '#4e7cbc');
      const cov = P.begin(blue, { round: 8 }).ell(64 + s * 32, 70, 12, 9, s * -0.3).end();
      P.onPiece(cov, () => { for (const k of [-4, 1, 6]) P.dStroke([[64 + s * (32 + k) - 2, 72], [64 + s * (32 + k), 75], [64 + s * (32 + k) + 2, 72]], 0.6, 0.6, '#5a8ccc'); });
    }
    // Kopf und Krönchen
    P.begin(blue, { round: 20 }); fluff(P, 64, 44, 26, 22, 7, 4.5, 3.4, 6.0); const head = P.end();
    P.toneShift(head, (x, y) => Math.hypot(x - 58, y - 38) > 25, 1);
    P.onPiece(head, () => { for (const [a, b] of [[[54, 40], [56, 46]], [[70, 40], [72, 46]], [[62, 50], [64, 56]]]) P.dStroke([a, b], 0.6, 0.4, '#6e9cd0'); });
    for (const [x, y, a, l, w] of [[56, 26, -120, 18, 5.5], [64, 24, -90, 22, 6.5], [72, 26, -60, 18, 5.5]]) feather(P, crest, x, y, a, l, w, '#6a8ad0');
  }
};
