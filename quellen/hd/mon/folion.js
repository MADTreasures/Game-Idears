// FOLION (Nr. 20, Plastik/Flug): Flugfolie – Entwicklung von Tütli. Die Tüte hat sich zu einem Drachen gespannt: vier
// glänzende Folienfelder über einem Holzkreuz, Knitterfalten, der Sonnen-Aufdruck, und die alten Henkel hängen als
// verdrehte Schweifbänder mit bunten Schleifen herab.
'use strict';
const FOIL = ['#ffffff', '#f2f8fc', '#dde8f0', '#b2c4d2', '#8ca2b4'], FOIL2 = ['#f4fafe', '#dcebf5', '#c2d8e8', '#97b2c8', '#7090aa'];
const FOIL3 = ['#e4f0f8', '#c8dcec', '#a8c4dc', '#7fa2c0', '#5c7e9e'], WOOD = ['#f8e0b0', '#e0b878', '#b88a4e', '#86603a', '#5a3e24'];
const BOW1 = ['#ffd8c8', '#ff9a70', '#f0703e', '#c04a26', '#8a2c14'], BOW2 = ['#d8ecff', '#8ac4f4', '#4a94d8', '#2a6aa8', '#184878'];
const LN = '#22344a', CREASE = '#9fb6c8', SHINE = '#ffffff';
function shade(P, id, fn, n) { const m = P.mats[id], S = P.s; for (let y = 0; y < P.H; y++) for (let x = 0; x < P.W; x++) { const i = y * P.W + x; if (P.owner[i] !== id || P.tone[i] >= 4 || !fn(x / S, y / S, x, y)) continue; const t = Math.max(0, Math.min(4, P.tone[i] + n)); P.tone[i] = t; const c = m.r[t]; P.rgb[i * 4] = c[0]; P.rgb[i * 4 + 1] = c[1]; P.rgb[i * 4 + 2] = c[2]; } }
function print(P, x, y, s) {
  for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; P.dStroke([[x + Math.cos(a) * 7 * s, y + Math.sin(a) * 7 * s], [x + Math.cos(a) * 10 * s, y + Math.sin(a) * 10 * s]], 1 * s, 0.6 * s, '#f4a070'); }
  P.dEll(x, y, 5.5 * s, 5.5 * s, '#f08a5a'); P.dEll(x - 1 * s, y - 1 * s, 3.5 * s, 3.5 * s, '#f8b484');
}
// verdrehtes Schweifband (abwechselnd hell/dunkel) mit Schleifen
function ribbon(P, mA, mB, pts, r) {
  // geglättete Kurve durch die Punkte
  const sm = []; for (let i = 0; i + 1 < pts.length; i++) { const [a, b] = [pts[i], pts[i + 1]]; for (let t = 0; t < 1; t += 0.25) sm.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } sm.push(pts[pts.length - 1]);
  const S = []; for (let i = 0; i < sm.length; i++) { const p0 = sm[Math.max(0, i - 1)], p1 = sm[i], p2 = sm[Math.min(sm.length - 1, i + 1)]; S.push([(p0[0] + p1[0] * 2 + p2[0]) / 4, (p0[1] + p1[1] * 2 + p2[1]) / 4]); }
  const id = P.begin(mA, { round: 3, shadow: 2 }).stroke(S, r, r * 0.75).end();
  P.onPiece(id, () => { for (let i = 1; i + 1 < pts.length; i++) { const [x, y] = pts[i]; P.dStroke([[x - r * 0.8, y - r * 0.5], [x + r * 0.8, y + r * 0.5]], 0.6, 0.6, '#7fa2c0'); P.dStroke([[x - r * 0.8, y - r * 0.5 - 1.2], [x + r * 0.3, y + r * 0.2 - 1.2]], 0.4, 0.4, '#ffffff'); } });
}
function bow(P, m, x, y, s, a) {
  const c = Math.cos(a), sn = Math.sin(a), R = (u, v) => [x + (u * c - v * sn) * s, y + (u * sn + v * c) * s];
  P.begin(m, { round: 3, shadow: 2 }).poly([R(0, 0), R(-9, -6), R(-10, 5)]).poly([R(0, 0), R(9, -6), R(10, 5)]).end();
  P.begin(m, { round: 2, noShadow: true }).ell(x, y, 2.6 * s, 2.6 * s).end();
}
module.exports = {
  size: 160,
  front(P, kind) {
    const f1 = P.mat(FOIL, { line: LN, gloss: true, soft: 0.5 }), f2 = P.mat(FOIL2, { line: LN, gloss: true, soft: 0.5 }), f3 = P.mat(FOIL3, { line: LN, gloss: true, soft: 0.5 });
    const rA = P.mat(FOIL2, { line: LN, soft: 0.5 }), rB = P.mat(FOIL3, { line: LN, soft: 0.5 }), wood = P.mat(WOOD, { line: '#3a2614' });
    const b1 = P.mat(BOW1, { line: '#5a1a08' }), b2 = P.mat(BOW2, { line: '#0e2a4a' });
    // --- Schweifbänder (die alten Henkel) ---
    ribbon(P, rA, rB, [[70, 112], [62, 120], [66, 130], [56, 138], [60, 148], [52, 154]], 3.4);
    ribbon(P, rA, rB, [[96, 110], [104, 120], [100, 130], [110, 138], [106, 148], [114, 153]], 3.4);
    bow(P, b1, 62, 126, 1, -0.3); bow(P, b2, 102, 126, 1, 0.3); bow(P, b2, 56, 144, 0.85, 0.2); bow(P, b1, 110, 144, 0.85, -0.2);
    // --- vier Folienfelder (Drachen), Licht von oben links ---
    const T = [78, 8], L = [8, 60], R = [152, 52], B = [86, 116], C = [80, 58];
    const ul = P.begin(f1, { round: 18 }).poly([T, C, L, [30, 36], [52, 18]]).end();
    const ur = P.begin(f2, { round: 18 }).poly([T, [106, 18], [132, 32], R, C]).end();
    const ll = P.begin(f2, { round: 18 }).poly([L, C, B, [52, 96], [26, 76]]).end();
    const lr = P.begin(f3, { round: 18 }).poly([C, R, [126, 82], [104, 104], B]).end();
    // Folien-Volumen und Knitter
    shade(P, lr, (x, y, X, Y) => (x - 80) * 0.6 + (y - 58) > 40 && (X + Y) % 2 === 0, 1);
    P.onPiece(ul, () => { for (const c of [[[34, 50], [44, 42]], [[56, 34], [62, 26]], [[22, 58], [30, 54]]]) { P.dStroke(c, 0.6, 0.4, CREASE); P.dStroke(c.map(p => [p[0], p[1] - 1]), 0.4, 0.3, SHINE); } P.dStroke([[40, 30], [60, 18]], 1.2, 0.7, SHINE); });
    P.onPiece(ur, () => { for (const c of [[[112, 34], [122, 42]], [[96, 22], [104, 30]], [[130, 46], [140, 48]]]) { P.dStroke(c, 0.6, 0.4, CREASE); P.dStroke(c.map(p => [p[0], p[1] - 1]), 0.4, 0.3, SHINE); } });
    P.onPiece(ll, () => { for (const c of [[[30, 70], [40, 76]], [[56, 86], [64, 98]]]) { P.dStroke(c, 0.6, 0.4, CREASE); P.dStroke(c.map(p => [p[0] - 1, p[1]]), 0.4, 0.3, SHINE); } });
    P.onPiece(lr, () => { print(P, 112, 76, 0.9); P.dStroke([[100, 92], [110, 98]], 0.6, 0.4, CREASE); });
    // Holzkreuz unter der Folie (durchscheinend, an den Ecken sichtbar)
    for (const [a, b] of [[[78, 8], [80, 20]], [[84, 104], [86, 116]], [[8, 60], [20, 59]], [[140, 53], [152, 52]]]) P.begin(wood, { round: 2, noShadow: true }).stroke([a, b], 1.8, 1.8).end();
    // --- Gesicht ---
    const ln = '#1a2230';
    if (kind === 'b') { P.eyeClosed(62, 52, 7.5, 8.5, { line: ln }); P.eyeClosed(98, 50, 8.5, 9.5, { line: ln }); }
    else if (kind === 'h') { P.eyeHurt(62, 52, 7, 8, { side: 1, line: ln }); P.eyeHurt(98, 50, 8, 9, { side: -1, line: ln }); }
    else { P.eye(62, 52, 7.5, 9, '#30405e', { line: ln, lookX: -0.4, iris: 0.92 }); P.eye(98, 50, 8.5, 10, '#30405e', { line: ln, lookX: -0.4, iris: 0.92 }); }
    P.dEll(50, 66, 5, 3, '#f8c0cc'); P.dEll(110, 64, 5, 3, '#f8c0cc');
    if (kind === 'h') { P.dEll(80, 72, 6, 5, '#2a3040'); P.dEll(80, 73.5, 3.5, 2.2, '#f07a90'); P.dEll(120, 30, 3, 4, '#7ac8ff'); P.dEll(120, 28.5, 1.5, 1.5, '#e8f8ff'); }
    else { P.dStroke([[72, 68], [77, 72], [84, 72], [89, 68]], 1, 1, '#2a3040'); P.dEll(80, 73.5, 2.6, 1.4, '#f07a90'); }
    // Windlinien
    for (const w of [[[4, 96], [20, 94], [28, 98]], [[132, 110], [148, 106], [156, 110]], [[6, 22], [18, 20]]]) P.dStroke(w, 0.7, 0.5, '#a8c8e0');
  },
  back(P) {
    const f1 = P.mat(FOIL, { line: LN, gloss: true, soft: 0.5 }), f2 = P.mat(FOIL2, { line: LN, gloss: true, soft: 0.5 }), f3 = P.mat(FOIL3, { line: LN, gloss: true, soft: 0.5 });
    const rA = P.mat(FOIL2, { line: LN, soft: 0.5 }), rB = P.mat(FOIL3, { line: LN, soft: 0.5 }), wood = P.mat(WOOD, { line: '#3a2614' });
    const b1 = P.mat(BOW1, { line: '#5a1a08' }), b2 = P.mat(BOW2, { line: '#0e2a4a' });
    ribbon(P, rA, rB, [[56, 92], [48, 100], [52, 108], [44, 114], [48, 120], [42, 124]], 3);
    ribbon(P, rA, rB, [[72, 92], [80, 100], [76, 108], [84, 114], [80, 120], [86, 124]], 3);
    bow(P, b1, 50, 104, 0.85, -0.3); bow(P, b2, 78, 104, 0.85, 0.3);
    const T = [64, 4], L = [4, 46], R = [124, 46], B = [64, 96], C = [64, 46];
    const ul = P.begin(f2, { round: 16 }).poly([T, C, L, [22, 26], [42, 12]]).end();
    const ur = P.begin(f1, { round: 16 }).poly([T, [86, 12], [106, 26], R, C]).end();
    const ll = P.begin(f3, { round: 16 }).poly([L, C, B, [40, 80], [18, 64]]).end();
    const lr = P.begin(f2, { round: 16 }).poly([C, R, [110, 64], [88, 80], B]).end();
    P.onPiece(ul, () => { print(P, 38, 34, 0.9); });
    P.onPiece(lr, () => { for (const c of [[[80, 62], [90, 70]], [[96, 54], [104, 58]]]) { P.dStroke(c, 0.6, 0.4, CREASE); P.dStroke(c.map(p => [p[0], p[1] - 0.8]), 0.4, 0.3, SHINE); } });
    P.onPiece(ur, () => { P.dStroke([[78, 14], [98, 26]], 1, 0.6, SHINE); });
    // Holzkreuz von hinten (sichtbar, mit Schnur umwickelt)
    P.begin(wood, { round: 2 }).stroke([[64, 6], [64, 94]], 2.2, 2.2).end();
    P.begin(wood, { round: 2 }).stroke([[6, 46], [122, 46]], 2.2, 2.2).end();
    for (const [x, y] of [[64, 46], [64, 8], [64, 92], [8, 46], [120, 46]]) { P.dStroke([[x - 2.5, y - 2.5], [x + 2.5, y + 2.5]], 0.6, 0.6, '#f4f0e8'); P.dStroke([[x - 2.5, y + 2.5], [x + 2.5, y - 2.5]], 0.6, 0.6, '#f4f0e8'); }
    // Drachenschnur
    P.dStroke([[64, 46], [96, 72], [118, 120]], 0.5, 0.5, '#8a7a6a');
  }
};
