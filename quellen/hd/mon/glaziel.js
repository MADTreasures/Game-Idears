// GLAZIEL (Nr. 41, Eis): Eiswiesel – Entwicklung von Frostel. Aufrecht stehendes, elegantes Eiswiesel mit einer Mähne aus
// Eiszapfen, hohen Ohren, kühlem Halbmond-Blick, Schneeflocken-Zeichen, langem Schweif mit grossem Eiskristall-Blatt.
'use strict';
const FUR = ['#f2fbff', '#c4ebfa', '#98d4ee', '#62aad4', '#3e7eb2'], FURD = ['#c4ebfa', '#98d4ee', '#78bce0', '#4e90c0', '#326a9c'];
const ICE = ['#ffffff', '#c4f0ff', '#84d6f8', '#4cb0e8', '#2a78c0'], BLUE = ['#c8e4ff', '#86b4ec', '#4f80cc', '#335aa0', '#1e3a72'];
const WHITE = ['#ffffff', '#ffffff', '#eef8fc', '#c4dcea', '#94b4ca'], LN = '#0f2a46';
function crystal(P, m, x, y, a, l, w) { const dx = Math.sin(a), dy = -Math.cos(a), nx = -dy, ny = dx; return P.begin(m, { round: 3, shadow: 2 }).poly([[x + nx * w, y + ny * w], [x + dx * l * 0.7 + nx * w * 0.8, y + dy * l * 0.7 + ny * w * 0.8], [x + dx * l, y + dy * l], [x + dx * l * 0.7 - nx * w * 0.8, y + dy * l * 0.7 - ny * w * 0.8], [x - nx * w, y - ny * w]]).end(); }
function facet(P, x, y, a, l) { P.dStroke([[x, y], [x + Math.sin(a) * l * 0.9, y - Math.cos(a) * l * 0.9]], 0.5, 0.3, '#ffffff'); }
function flake(P, x, y, r, c) { for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3; P.dStroke([[x - Math.cos(a) * r, y - Math.sin(a) * r], [x + Math.cos(a) * r, y + Math.sin(a) * r]], 0.6, 0.6, c); } P.dEll(x, y, 1.2, 1.2, '#ffffff'); }
function sparkle(P, x, y, r) { const st = 1 / P.s; for (let i = -r; i <= r; i += st) { P.px(x + i, y, '#8ad0f4'); P.px(x, y + i, '#8ad0f4'); } P.px(x, y, '#ffffff'); P.px(x + st, y, '#d4f0ff'); P.px(x - st, y, '#d4f0ff'); P.px(x, y + st, '#d4f0ff'); P.px(x, y - st, '#d4f0ff'); }
// grosses Kristallblatt (Rhombus mit Mittelgrat und Facetten)
function leafCrystal(P, m, x, y, w, h, rot) {
  const c = Math.cos(rot), s = Math.sin(rot), R = (u, v) => [x + u * c - v * s, y + u * s + v * c];
  const id = P.begin(m, { round: 6 }).poly([R(0, -h), R(w * 0.8, -h * 0.15), R(w * 0.5, h * 0.5), R(0, h), R(-w * 0.5, h * 0.5), R(-w * 0.8, -h * 0.15)]).end();
  P.onPiece(id, () => { P.dStroke([R(0, -h * 0.85), R(0, h * 0.85)], 0.8, 0.6, '#2a78c0'); P.dStroke([R(-w * 0.7, -h * 0.12), R(w * 0.7, -h * 0.12)], 0.6, 0.6, '#4cb0e8'); P.dPoly([R(0, -h * 0.8), R(-w * 0.6, -h * 0.15), R(0, -h * 0.1)], '#e4f9ff'); P.dStroke([R(-w * 0.15, -h * 0.6), R(-w * 0.4, -h * 0.25)], 0.5, 0.5, '#ffffff'); });
  return id;
}
module.exports = {
  size: 160,
  front(P, kind) {
    const fur = P.mat(FUR, { line: LN }), furD = P.mat(FURD, { line: '#0c2238' }), ice = P.mat(ICE, { line: '#0e3866', gloss: true }), blue = P.mat(BLUE, { line: '#0c1a36' }), white = P.mat(WHITE, { line: '#2a4a66' });
    // --- langer Schweif mit Kristallblatt ---
    const tail = P.begin(fur, { round: 8 }).stroke([[96, 134], [118, 144], [138, 136], [146, 116], [144, 100]], 10, 6).end();
    P.onPiece(tail, () => { for (const [x, y] of [[112, 142], [128, 142], [142, 126]]) P.dStroke([[x - 2, y - 3], [x + 2, y + 2]], 1.2, 0.8, '#4f80cc'); });
    leafCrystal(P, ice, 140, 76, 15, 26, 0.18);
    // --- fernes Bein ---
    P.begin(furD, { round: 8 }).ell(104, 132, 13, 14).end();
    P.begin(blue, { round: 4 }).poly([[92, 144], [108, 142], [112, 150], [92, 152]]).end();
    // --- Eiszapfen-Mähne (hängt nach hinten) ---
    for (const [x, y, a, l, w] of [[70, 26, 1.7, 26, 5.5], [78, 36, 1.95, 32, 6.5], [86, 50, 2.2, 34, 7], [90, 66, 2.45, 32, 6.5], [92, 82, 2.65, 26, 6], [92, 96, 2.85, 18, 5]]) { crystal(P, ice, x, y, a, l, w); facet(P, x, y, a, l); }
    // --- ferner Arm ---
    P.begin(furD, { round: 5 }).stroke([[84, 92], [92, 104], [92, 112]], 5.5, 4.5).end(); P.begin(blue, { round: 3 }).ell(92, 115, 5, 4.5).end();
    // --- Rumpf (aufrecht) ---
    const body = P.begin(fur, { round: 22 }).ell(80, 106, 31, 34, 0.08).ell(78, 80, 19, 16).end();
    P.onPiece(body, () => { for (const [a, b] of [[[90, 104], [94, 110]], [[86, 122], [90, 128]], [[92, 90], [94, 96]]]) P.dStroke([a, b], 0.6, 0.4, '#4e90c0'); });
    const belly = P.begin(white, { round: 10 }).poly([[58, 80], [62, 86], [66, 80], [70, 86], [75, 80], [80, 100], [78, 124], [70, 136], [60, 128], [55, 104]]).end();
    // --- nahes Bein: Keule und langer Fuss ---
    const thigh = P.begin(fur, { round: 13 }).ell(86, 128, 17, 16).end();
    P.onPiece(thigh, () => P.dStroke([[90, 122], [94, 128]], 0.6, 0.4, '#4e90c0'));
    P.begin(fur, { round: 5 }).stroke([[80, 136], [76, 146]], 7, 6).end();
    P.begin(blue, { round: 4 }).poly([[60, 146], [80, 142], [86, 148], [84, 153], [58, 153], [56, 150]]).end();
    for (const x of [62, 68, 74]) P.dStroke([[x, 148], [x, 153]], 0.45, 0.45, '#1e3a72');
    // --- naher Arm (vor der Brust, Pfote erhoben) ---
    P.begin(fur, { round: 5 }).stroke([[70, 88], [58, 100], [50, 98]], 6, 5).end();
    P.begin(blue, { round: 4 }).ell(47, 96, 6, 5.5).end();
    P.dStroke([[42, 94], [45, 95]], 0.5, 0.5, '#1e3a72'); P.dStroke([[42, 98], [45, 98]], 0.5, 0.5, '#1e3a72');
    // --- Ohren ---
    P.begin(furD, { round: 5 }).poly([[60, 34], [74, 2], [80, 40]]).end(); P.dPoly([[65, 33], [74, 12], [76, 36]], '#4f80cc');
    // --- Kopf mit langer Schnauze und Wangenfell ---
    const head = P.begin(fur, { round: 14 }).ell(54, 50, 26, 22).poly([[36, 40], [12, 55], [14, 62], [36, 70], [52, 68]]).poly([[66, 58], [84, 62], [74, 66], [82, 74], [64, 72]]).end();
    P.toneShift(head, (x, y) => y > 64 && x > 30 && x < 70, 1);
    P.onPiece(head, () => { P.dPoly([[16, 62], [30, 64], [44, 66], [48, 70], [36, 71], [22, 67]], '#eef8fc'); });
    P.onPiece(head, () => { for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3 + 0.5; P.dStroke([[56 - Math.cos(a) * 4.5, 36 - Math.sin(a) * 4.5], [56 + Math.cos(a) * 4.5, 36 + Math.sin(a) * 4.5]], 0.8, 0.8, '#335aa0'); } P.dEll(56, 36, 1.3, 1.3, '#c8e4ff'); });
    P.begin(fur, { round: 5 }).poly([[38, 40], [36, 0], [58, 36]]).end();
    P.dPoly([[41, 37], [39, 10], [53, 35]], '#4f80cc'); P.dPoly([[43, 34], [41, 18], [50, 33]], '#86b4ec');
    // --- Gesicht: kühler Halbmond-Blick ---
    const ln = '#0a1c30';
    if (kind === 'b') { P.eyeClosed(34, 50, 5, 6, { line: ln }); P.eyeClosed(56, 50, 7, 7.5, { line: ln }); }
    else if (kind === 'h') { P.eyeHurt(34, 50, 5, 6, { side: 1, line: ln }); P.eyeHurt(56, 50, 7, 7.5, { side: -1, line: ln }); }
    else {
      P.eye(34, 51, 5, 6.5, '#6a58d8', { line: ln, lookX: -0.8, iris: 0.86 }); P.eye(56, 51, 7, 8, '#6a58d8', { line: ln, lookX: -0.7, iris: 0.86 });
      P.dPoly([[27, 42], [41, 42], [41, 47.5], [27, 46]], '#c4ebfa'); P.dPoly([[47, 41], [65, 41], [65, 47.5], [47, 46.5]], '#c4ebfa');
      P.dStroke([[28, 46.5], [40, 47.5]], 0.9, 0.9, ln); P.dStroke([[48, 47], [64, 47.5]], 1, 1, ln); P.dStroke([[63, 47.5], [66, 45.5]], 0.7, 0.5, ln);
    }
    P.dStroke([[28, 41], [39, 42]], 0.8, 0.6, '#335aa0'); P.dStroke([[49, 40], [63, 41]], 0.9, 0.7, '#335aa0');
    // Nase, Mund (überlegenes Lächeln)
    P.dEll(13, 58, 3, 2.4, '#1e3a72'); P.px(12, 57, '#c8e4ff');
    if (kind === 'h') { P.dEll(32, 70, 5, 3.5, '#1a2a44'); P.dEll(32, 71, 3, 1.8, '#f08aa0'); P.dEll(86, 30, 3, 4, '#9ad8ff'); P.dEll(86, 28.5, 1.5, 1.5, '#f0faff'); }
    else { P.dStroke([[18, 63], [26, 65], [34, 65]], 0.7, 0.7, '#1e3a72'); P.dStroke([[34, 65], [38, 62]], 0.7, 0.6, '#1e3a72'); }
    P.dEll(62, 62, 4, 2.4, '#e8b8d8');
    for (const [x, y, r] of [[10, 22, 4], [100, 14, 3.5], [112, 110, 2.5], [22, 120, 3]]) sparkle(P, x, y, r);
    flake(P, 40, 154, 3.5, '#8ad0f4'); flake(P, 118, 154, 3, '#8ad0f4');
  },
  back(P) {
    const fur = P.mat(FUR, { line: LN }), furD = P.mat(FURD, { line: '#0c2238' }), ice = P.mat(ICE, { line: '#0e3866', gloss: true }), blue = P.mat(BLUE, { line: '#0c1a36' });
    // Schweif links mit Kristallblatt
    P.begin(fur, { round: 6 }).stroke([[54, 108], [34, 116], [18, 104], [14, 84]], 7, 5).end();
    leafCrystal(P, ice, 16, 60, 13, 22, -0.12);
    for (const x of [48, 80]) P.begin(blue, { round: 4 }).ell(x, 121, 10, 5).end();
    for (const d of [-1, 1]) P.begin(furD, { round: 5 }).stroke([[64 + d * 20, 72], [64 + d * 27, 84]], 5.5, 4.5).end();
    const body = P.begin(fur, { round: 20 }).ell(64, 92, 27, 29).end();
    P.onPiece(body, () => { for (const [a, b] of [[[46, 96], [44, 102]], [[82, 96], [84, 102]]]) P.dStroke([a, b], 0.6, 0.4, '#4e90c0'); });
    for (const d of [-1, 1]) P.begin(fur, { round: 10 }).ell(64 + d * 14, 108, 12, 13).end();
    // Eiszapfen-Mähne den Rücken hinab
    for (const [x, y, a, l, w] of [[56, 52, 3.5, 26, 5], [72, 52, 2.8, 26, 5], [60, 64, 3.3, 30, 5.5], [68, 64, 3.0, 30, 5.5], [64, 76, 3.14, 28, 5]]) { crystal(P, ice, x, y, a, l, w); facet(P, x, y, a, l); }
    // Kopf von hinten mit Ohren
    for (const d of [-1, 1]) { P.begin(fur, { round: 4 }).poly([[64 + d * 8, 30], [64 + d * 22, -2 + 2], [64 + d * 26, 34]]).end(); P.dStroke([[64 + d * 22, 2], [64 + d * 23, 10]], 1, 0.6, '#4f80cc'); }
    const head = P.begin(fur, { round: 14 }).ell(64, 40, 22, 18).poly([[44, 44], [32, 50], [44, 52], [38, 58], [50, 56]]).poly([[84, 44], [96, 50], [84, 52], [90, 58], [78, 56]]).end();
    P.onPiece(head, () => { for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3 + 0.5; P.dStroke([[64 - Math.cos(a) * 4, 32 - Math.sin(a) * 4], [64 + Math.cos(a) * 4, 32 + Math.sin(a) * 4]], 0.7, 0.7, '#335aa0'); } });
    P.toneShift(head, (x, y) => y > 52, 1);
    for (const [x, y, r] of [[108, 24, 3.5], [112, 84, 3], [100, 52, 2]]) sparkle(P, x, y, r);
  }
};
