// FROSTEL (Nr. 22, Eis): Eiswiesel – flinkes, weiss-eisblaues Wiesel mit hohen Ohren, grossen Augen, Eiskristall-Zacken
// auf dem Rücken, buschigem Schweif mit Kristallspitze, blauen Pfötchen und kleinen Eisblumen auf dem Schnee.
'use strict';
const FUR = ['#f6fdff', '#d2f0fb', '#aadcf0', '#74b4d8', '#4c8abc'], FURD = ['#d2f0fb', '#aadcf0', '#8ac8e6', '#5e9cc8', '#3e74a6'];
const ICE = ['#ffffff', '#c4f0ff', '#84d6f8', '#4cb0e8', '#2a78c0'], BLUE = ['#d4ecff', '#92bef0', '#5e8ed6', '#3e68ae', '#26457e'];
const LN = '#173350';
function crystal(P, m, x, y, a, l, w) { const dx = Math.sin(a), dy = -Math.cos(a), nx = -dy, ny = dx; return P.begin(m, { round: 3, shadow: 2 }).poly([[x + nx * w, y + ny * w], [x + dx * l * 0.7 + nx * w * 0.8, y + dy * l * 0.7 + ny * w * 0.8], [x + dx * l, y + dy * l], [x + dx * l * 0.7 - nx * w * 0.8, y + dy * l * 0.7 - ny * w * 0.8], [x - nx * w, y - ny * w]]).end(); }
function facet(P, x, y, a, l) { P.dStroke([[x, y], [x + Math.sin(a) * l * 0.9, y - Math.cos(a) * l * 0.9]], 0.5, 0.3, '#ffffff'); }
function flake(P, x, y, r, c) { for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3; P.dStroke([[x - Math.cos(a) * r, y - Math.sin(a) * r], [x + Math.cos(a) * r, y + Math.sin(a) * r]], 0.6, 0.6, c); } P.dEll(x, y, 1.2, 1.2, '#ffffff'); }
function sparkle(P, x, y, r) { const st = 1 / P.s; for (let i = -r; i <= r; i += st) { P.px(x + i, y, '#8ad0f4'); P.px(x, y + i, '#8ad0f4'); } P.px(x, y, '#ffffff'); P.px(x + st, y, '#d4f0ff'); P.px(x - st, y, '#d4f0ff'); P.px(x, y + st, '#d4f0ff'); P.px(x, y - st, '#d4f0ff'); }
module.exports = {
  size: 160,
  front(P, kind) {
    const fur = P.mat(FUR, { line: LN }), furD = P.mat(FURD, { line: '#12293f' }), ice = P.mat(ICE, { line: '#103a66', gloss: true }), blue = P.mat(BLUE, { line: '#101e3a' });
    // --- Eisblumen auf dem Boden ---
    flake(P, 20, 150, 4, '#8ad0f4'); flake(P, 140, 154, 3, '#8ad0f4');
    // --- buschiger Schweif mit Kristallspitze ---
    const tail = P.begin(fur, { round: 12 }).stroke([[118, 124], [134, 112], [141, 92], [137, 74]], 10, 12).end();
    P.onPiece(tail, () => { for (const [a, b] of [[[132, 112], [138, 106]], [[139, 92], [143, 86]], [[133, 82], [139, 78]]]) P.dStroke([a, b], 0.6, 0.4, '#5e9cc8'); });
    for (const [x, y, a, l] of [[133, 68, -0.5, 22], [141, 68, 0.1, 26], [146, 78, 0.6, 12], [127, 74, -1.0, 14]]) { crystal(P, ice, x, y, a, l, 5); facet(P, x, y, a, l); }
    // --- ferne Beine ---
    P.begin(furD, { round: 5 }).stroke([[66, 120], [62, 140]], 8, 6.5).end(); P.begin(blue, { round: 4 }).ell(60, 145, 7.5, 5).end();
    P.begin(furD, { round: 5 }).stroke([[118, 122], [122, 140]], 8.5, 6.5).end(); P.begin(blue, { round: 4 }).ell(122, 145, 7.5, 5).end();
    // --- Eiszacken auf dem Rücken ---
    for (const [x, y, a, l] of [[92, 98, -0.2, 20], [106, 98, 0.15, 24], [120, 102, 0.5, 20]]) { crystal(P, ice, x, y, a, l, 6); facet(P, x, y, a, l); }
    // --- Körper ---
    const body = P.begin(fur, { round: 18 }).ell(96, 117, 37, 22, -0.05).end();
    P.onPiece(body, () => { for (const [a, b] of [[[104, 106], [108, 110]], [[118, 112], [122, 116]], [[90, 104], [94, 108]]]) P.dStroke([a, b], 0.6, 0.4, '#5e9cc8'); });
    P.begin(fur, { round: 12 }).ell(120, 118, 15, 15).end();                               // Keule
    // Bauch
    P.begin(P.mat(['#ffffff', '#ffffff', '#eef8fc', '#c4dcea', '#94b4ca'], { line: '#2a4a66' }), { round: 8 }).ell(88, 128, 22, 7).end();
    // --- nahe Beine ---
    P.begin(fur, { round: 5 }).stroke([[78, 120], [76, 142]], 9, 7).end(); P.begin(blue, { round: 4 }).ell(74, 147, 9, 5.5).end();
    P.begin(fur, { round: 5 }).stroke([[128, 124], [134, 142]], 9, 7).end(); P.begin(blue, { round: 4 }).ell(135, 147, 9, 5.5).end();
    for (const x of [70, 74, 78, 131, 135, 139]) P.dStroke([[x, 145], [x, 150]], 0.45, 0.45, '#26457e');
    // weisse Brustkrause
    P.begin(P.mat(['#ffffff', '#ffffff', '#eef8fc', '#c4dcea', '#94b4ca'], { line: '#2a4a66' }), { round: 7 }).poly([[50, 96], [76, 92], [80, 104], [74, 110], [70, 104], [66, 114], [60, 106], [54, 112], [52, 104], [46, 106]]).end();
    // --- Ohren (fern hinten) ---
    P.begin(furD, { round: 5 }).poly([[66, 50], [80, 12], [88, 56]]).end();
    P.dPoly([[71, 49], [80, 22], [84, 52]], '#5e8ed6');
    // --- Kopf mit Wangenfell ---
    const head = P.begin(fur, { round: 18 }).ell(56, 73, 34, 29).poly([[26, 76], [16, 86], [28, 88], [22, 96], [36, 94], [38, 100]]).poly([[84, 74], [96, 82], [86, 86], [94, 94], [80, 92]]).end();
    P.toneShift(head, (x, y) => y > 94 && x > 40 && x < 80, 1);
    // Schneeflocken-Zeichen auf der Stirn
    P.onPiece(head, () => { for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3 + 0.5; P.dStroke([[58 - Math.cos(a) * 5, 54 - Math.sin(a) * 5], [58 + Math.cos(a) * 5, 54 + Math.sin(a) * 5]], 0.8, 0.8, '#5e8ed6'); } P.dEll(58, 54, 1.4, 1.4, '#d4ecff'); });
    // nahes Ohr
    P.begin(fur, { round: 5 }).poly([[26, 58], [24, 12], [52, 48]]).end();
    P.dPoly([[30, 54], [28, 22], [46, 48]], '#5e8ed6'); P.dPoly([[32, 50], [30, 30], [42, 46]], '#92bef0');
    // Schnauze
    P.begin(P.mat(['#ffffff', '#ffffff', '#f0faff', '#c4dcea', '#94b4ca'], { line: '#2a4a66' }), { round: 7 }).ell(52, 88, 13, 8).end();
    // Augen
    const ln = '#0e2036';
    if (kind === 'b') { P.eyeClosed(40, 72, 8, 9, { line: ln }); P.eyeClosed(70, 70, 9, 10, { line: ln }); }
    else if (kind === 'h') { P.eyeHurt(40, 72, 7.5, 8.5, { side: 1, line: ln }); P.eyeHurt(70, 70, 8.5, 9.5, { side: -1, line: ln }); }
    else { P.eye(40, 72, 8, 10, '#6a58d8', { line: ln, lookX: -0.4 }); P.eye(70, 70, 9, 11, '#6a58d8', { line: ln, lookX: -0.4 }); }
    // Nase und Mund
    P.dPoly([[48, 82], [55, 82], [51.5, 86]], '#3e68ae'); P.px(50, 82.5, '#d4ecff');
    if (kind === 'h') { P.dEll(52, 92, 5, 4, '#1a2a44'); P.dEll(52, 93.5, 3, 1.8, '#f08aa0'); P.dEll(92, 54, 3, 4, '#9ad8ff'); P.dEll(92, 52.5, 1.5, 1.5, '#f0faff'); }
    else { P.dStroke([[51.5, 86], [51.5, 89]], 0.6, 0.6, '#3e68ae'); P.dStroke([[45, 89], [48, 91], [51.5, 89], [55, 91], [58, 89]], 0.7, 0.7, '#3e68ae'); }
    P.dEll(32, 86, 4.5, 2.6, '#f8c0d0'); P.dEll(78, 84, 4.5, 2.6, '#f8c0d0');
    // Schnurrhaare
    for (const w of [[[40, 88], [26, 86]], [[40, 91], [28, 94]]]) P.dStroke(w, 0.4, 0.3, '#5e9cc8');
    for (const [x, y, r] of [[12, 30, 4], [104, 30, 3.5], [100, 66, 2.5], [150, 130, 3]]) sparkle(P, x, y, r);
  },
  back(P) {
    const fur = P.mat(FUR, { line: LN }), furD = P.mat(FURD, { line: '#12293f' }), ice = P.mat(ICE, { line: '#103a66', gloss: true }), blue = P.mat(BLUE, { line: '#101e3a' });
    // Schweif nach links oben
    P.begin(fur, { round: 10 }).stroke([[40, 106], [25, 96], [19, 78], [23, 62]], 9, 11).end();
    for (const [x, y, a, l] of [[21, 56, -0.4, 16], [29, 56, 0.2, 20], [16, 64, -1.0, 10]]) { crystal(P, ice, x, y, a, l, 4.5); facet(P, x, y, a, l); }
    for (const x of [46, 86]) { P.begin(blue, { round: 4 }).ell(x, 120, 9, 5).end(); }
    // Körper
    for (const [x, y, a, l] of [[50, 80, -1.0, 30], [56, 74, -0.45, 30], [76, 74, 0.45, 30], [82, 80, 1.0, 30]]) { crystal(P, ice, x, y, a, l, 5.5); facet(P, x, y, a, l); }
    const body = P.begin(fur, { round: 22 }).ell(66, 96, 32, 26).end();
    P.onPiece(body, () => { for (const [a, b] of [[[50, 90], [48, 96]], [[82, 90], [84, 96]], [[64, 100], [64, 106]]]) P.dStroke([a, b], 0.6, 0.4, '#5e9cc8'); });
    for (const d of [-1, 1]) P.begin(fur, { round: 10 }).ell(66 + d * 22, 108, 12, 12).end();
    // Kopf von hinten mit Ohren
    for (const d of [-1, 1]) { P.begin(fur, { round: 4 }).poly([[66 + d * 10, 40], [66 + d * 26, 2], [66 + d * 30, 44]]).end(); P.dStroke([[66 + d * 26, 4], [66 + d * 27, 12]], 1, 0.6, '#5e8ed6'); }
    const head = P.begin(fur, { round: 16 }).ell(66, 50, 27, 21).poly([[40, 54], [30, 62], [42, 64], [36, 70], [50, 68]]).poly([[92, 54], [102, 62], [90, 64], [96, 70], [82, 68]]).end();
    P.onPiece(head, () => { for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3 + 0.5; P.dStroke([[66 - Math.cos(a) * 5, 42 - Math.sin(a) * 5], [66 + Math.cos(a) * 5, 42 + Math.sin(a) * 5]], 0.8, 0.8, '#5e8ed6'); } });
    P.toneShift(head, (x, y) => y > 64, 1);
    for (const [x, y, r] of [[110, 24, 3.5], [116, 90, 3], [104, 54, 2]]) sparkle(P, x, y, r);
    flake(P, 112, 118, 3.5, '#8ad0f4');
  }
};
