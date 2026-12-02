// WUSCHEL (Nr. 62, Normal): Staubwelpe – runder Wollmaus-Welpe aus Staub und Hundehaaren, Schlappohren aus Fusseln, heller Schopf.
'use strict';
const GREY = ['#faf7f2', '#ddd6cc', '#b9afa3', '#857a6e', '#5a5048'], CREAM = ['#fffdf8', '#f8f0e2', '#e8d8c0', '#c0a888', '#907858'];
const EAR = ['#b0a090', '#94826f', '#76655a', '#574a42', '#3a302c'], PAW = ['#ffffff', '#f6f0e6', '#e4dacb', '#bcae9a', '#8e806e'];
const rnd = (i, k) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
// flauschiger Rand: Ellipse mit vielen kurzen, schmalen Haarspitzen (im aktuellen Teil); curl dreht die Spitzen
function fuzz(P, cx, cy, rx, ry, n, len, seed, a0, a1, curl) {
  a0 = a0 == null ? 0 : a0; a1 = a1 == null ? Math.PI * 2 : a1; curl = curl == null ? 0.18 : curl;
  P.ell(cx, cy, rx, ry);
  for (let i = 0; i < n; i++) {
    const a = a0 + (a1 - a0) * (i + rnd(i, seed) * 0.6) / n, l = len * (0.5 + rnd(i, seed + 3) * 0.7), at = a + curl * (rnd(i, seed + 5) + 0.3);
    const ex = Math.cos(a), ey = Math.sin(a), bx = cx + ex * rx * 0.96, by = cy + ey * ry * 0.96, nx = -ey, ny = ex, hw = 2.4 + rnd(i, seed + 7) * 1.4;
    P.poly([[bx - nx * hw, by - ny * hw], [cx + Math.cos(at) * (rx + l), cy + Math.sin(at) * (ry + l)], [bx + nx * hw, by + ny * hw]]);
  }
}
// Fellbüschel mit gezacktem Unterrand: Bogen oben (Punktliste), Zacken nach unten
function ruff(P, top, depth, n, seed) {
  const pts = top.slice(), x0 = top[top.length - 1][0], x1 = top[0][0], yb = Math.max(...top.map(p => p[1]));
  for (let i = 0; i <= n; i++) { const f = i / n, x = x0 + (x1 - x0) * f, d = depth * (i % 2 ? 1 : 0.55) * (0.8 + rnd(i, seed) * 0.4) * (0.6 + 0.4 * Math.sin(f * Math.PI)); pts.push([x + (i % 2 ? 1.5 : 0), yb + d * 0.4 + (i % 2 ? d * 0.6 : 0)]); }
  P.poly(pts);
}
// Schlappohr aus Fusseln: Lappen mit zottigem Ende
function ear(P, m, x, y, l, w, dir) {
  P.begin(m, { round: 7 }).ell(x, y + l * 0.35, w, l * 0.42, dir * 0.25);
  for (let i = 0; i < 5; i++) { const f = i / 4 - 0.5, bx = x + f * w * 1.4 + dir * l * 0.1, by = y + l * 0.62 - Math.abs(f) * 4; P.poly([[bx - 2.6, by - 3], [bx + dir * 1.5 + f * 4, by + 7 + rnd(i, x) * 6], [bx + 2.6, by - 3]]); }
  P.poly([[x - w * 0.5, y], [x + dir * 2, y - 6], [x + w * 0.6, y + 2]]);
  P.end();
}
function flicks(P, list, col, w) { for (const [x, y, a, l] of list) { const c = Math.cos(a), s = Math.sin(a); P.dStroke([[x, y], [x + c * l * 0.5 + s * 1.2, y + s * l * 0.5 - c * 1.2], [x + c * l, y + s * l]], w || 0.6, 0.3, col); } }
// Haarlocke (Schopf): geschwungener Strich, der sich einrollt
function curl(P, m, pts, r0) { P.begin(m, { round: 4, shadow: 2 }).stroke(pts, r0, 0.9).end(); }
module.exports = {
  size: 160,
  front(P, kind) {
    const grey = P.mat(GREY, { line: '#2e2622' }), greyD = P.mat(GREY.map((c, i) => GREY[Math.min(4, i + 1)]), { line: '#241e1a' });
    const cream = P.mat(CREAM, { line: '#4a3a2a' }), earM = P.mat(EAR, { line: '#1e1816' }), paw = P.mat(PAW, { line: '#4a3e32' });
    // Schwänzchen
    P.begin(greyD, { round: 6 }); fuzz(P, 136, 108, 8, 7, 9, 7, 4, -2, 1.6); P.end();
    // fernes Schlappohr
    ear(P, earM, 124, 66, 34, 11, 1);
    // ferne Pfoten
    P.begin(paw).ell(116, 147, 10, 6.5).end(); P.begin(paw).ell(94, 149, 10, 6.5).end();
    // Körper: flauschiger Wollball
    const body = P.begin(grey, { round: 34 }); fuzz(P, 80, 102, 50, 42, 46, 9, 2); P.end();
    // Fellbüschel (Brust und Seiten) mit gezacktem Unterrand
    const chest = P.begin(grey, { round: 12 }); ruff(P, [[112, 122], [104, 116], [92, 118], [80, 116], [68, 118], [56, 116], [44, 122]], 14, 12, 3); P.end();
    const side = P.begin(grey, { round: 10 }); ruff(P, [[132, 96], [126, 88], [116, 86], [108, 92]], 14, 5, 5); P.end();
    // Schopf: heller Fusselwirbel
    const tuft = P.begin(cream, { round: 9 }); fuzz(P, 80, 64, 16, 7, 12, 5, 7, Math.PI, Math.PI * 2, 0.3); P.end();
    curl(P, cream, [[74, 62], [70, 52], [74, 42], [82, 38], [88, 42], [86, 48], [81, 47]], 6.5);
    curl(P, cream, [[88, 62], [92, 54], [98, 50], [102, 52]], 4);
    curl(P, cream, [[70, 64], [64, 58], [62, 50]], 3.6);
    // Fellstriche
    P.onPiece(body, () => {
      flicks(P, [[48, 70, 2.3, 9], [60, 64, 2.0, 8], [100, 64, 1.1, 8], [38, 84, 2.1, 9], [118, 78, 1.3, 8], [110, 70, 1.2, 7], [36, 100, 1.9, 8], [124, 104, 1.5, 7]], '#857a6e', 0.65);
      flicks(P, [[44, 76, 2.2, 7], [56, 66, 2.1, 6], [36, 92, 2.0, 6]], '#faf7f2', 0.6);
      for (const [x, y] of [[112, 60], [126, 98]]) P.dStroke([[x, y], [x + 6, y + 3], [x + 12, y + 1]], 0.45, 0.45, '#8a5a3a');   // Hundehaare
    });
    P.onPiece(chest, () => flicks(P, [[52, 124, 1.7, 8], [64, 124, 1.6, 8], [92, 124, 1.5, 8], [104, 124, 1.4, 8], [78, 126, 1.6, 7]], '#857a6e', 0.6));
    P.onPiece(side, () => flicks(P, [[118, 92, 1.5, 8], [126, 94, 1.4, 7]], '#857a6e', 0.6));
    // nahes Schlappohr
    ear(P, earM, 30, 68, 36, 12, -1);
    // Schnäuzchen
    const muz = P.begin(cream, { round: 9 }); fuzz(P, 72, 115, 15, 10, 16, 3.5, 9, 0, Math.PI * 2, 0.1); P.end();
    // vordere Pfoten
    P.begin(paw).ell(54, 150, 12, 7).end(); P.begin(paw).ell(80, 151, 11, 6.5).end();
    for (const x of [48, 54, 60, 75, 81, 87]) P.dStroke([[x, 148], [x, 154]], 0.5, 0.5, '#9e8e78');
    // Wangen
    P.onPiece(body, () => { P.dEll(44, 110, 6, 3.5, '#eea8a0'); P.dEll(102, 108, 6, 3.5, '#eea8a0'); });
    // Augen
    const L = '#1c1a18';
    if (kind === 'b') { P.eyeClosed(56, 92, 10, 11, { line: L }); P.eyeClosed(92, 90, 9, 10, { line: L }); }
    else if (kind === 'h') { P.eyeHurt(56, 92, 9, 10, { side: 1, line: L }); P.eyeHurt(92, 90, 8, 9, { side: -1, line: L }); }
    else { P.eye(56, 92, 10, 12, '#5a4a7a', { line: L, lookX: -0.4 }); P.eye(92, 90, 9, 11, '#5a4a7a', { line: L, lookX: -0.4 }); }
    // Nase und Mund
    P.dPoly([[65, 107], [77, 107], [71, 113]], '#2a2220'); P.dEll(71, 108.5, 5, 2.2, '#2a2220'); P.dEll(69, 107.6, 1.8, 0.8, '#8a7a7a');
    if (kind === 'h') { P.dEll(72, 121, 5.5, 4.5, '#2a1a18'); P.dEll(72, 122.5, 3.5, 2.2, '#e87a88'); P.dPoly([[110, 72], [107, 79], [113, 79]], '#4a8ae0'); P.dEll(110, 80, 3, 3.2, '#4a8ae0'); P.dEll(110, 79.5, 2.1, 2.3, '#9ad0ff'); P.dEll(109, 78.6, 0.8, 0.8, '#ffffff'); }
    else { P.dStroke([[71, 113], [71, 117]], 0.6, 0.6, '#2a2220'); P.dStroke([[63, 116], [67, 119], [71, 117], [75, 119], [79, 116]], 0.7, 0.7, '#2a2220'); }
    // Staubflöckchen in der Luft
    for (const [x, y, r] of [[16, 46, 2.2], [24, 36, 1.4], [142, 40, 2], [150, 52, 1.3], [12, 60, 1.2]]) { P.dEll(x, y, r + 0.8, r + 0.8, '#857a6e'); P.dEll(x, y, r, r, '#ddd6cc'); P.dEll(x - r * 0.3, y - r * 0.3, r * 0.4, r * 0.4, '#ffffff'); }
  },
  back(P) {
    const grey = P.mat(GREY, { line: '#2e2622' }), greyD = P.mat(GREY.map((c, i) => GREY[Math.min(4, i + 1)]), { line: '#241e1a' });
    const cream = P.mat(CREAM, { line: '#4a3a2a' }), earM = P.mat(EAR, { line: '#1e1816' }), paw = P.mat(PAW, { line: '#4a3e32' });
    P.begin(paw).ell(38, 118, 11, 6).end(); P.begin(paw).ell(90, 118, 11, 6).end();
    ear(P, earM, 24, 44, 30, 10, -1); ear(P, earM, 104, 44, 30, 10, 1);
    const body = P.begin(grey, { round: 30 }); fuzz(P, 64, 72, 42, 38, 40, 8, 6); P.end();
    const r1 = P.begin(grey, { round: 10 }); ruff(P, [[100, 90], [90, 84], [76, 86], [64, 84], [52, 86], [38, 84], [28, 90]], 14, 14, 2); P.end();
    const r2 = P.begin(grey, { round: 10 }); ruff(P, [[90, 64], [80, 58], [64, 56], [48, 58], [38, 64]], 12, 10, 4); P.end();
    P.begin(cream, { round: 8 }); fuzz(P, 64, 40, 14, 6, 10, 4, 7, Math.PI, Math.PI * 2, 0.3); P.end();
    curl(P, cream, [[60, 38], [56, 28], [60, 20], [68, 18], [72, 22], [70, 27], [66, 26]], 5.5);
    curl(P, cream, [[70, 38], [76, 32], [82, 30]], 3.4);
    P.onPiece(body, () => { flicks(P, [[30, 70, 1.9, 8], [98, 70, 1.2, 8], [40, 50, 2.2, 7], [88, 50, 1.0, 7], [64, 46, 1.6, 6]], '#857a6e', 0.6); P.dStroke([[44, 72], [50, 75], [56, 73]], 0.4, 0.4, '#8a5a3a'); });
    P.onPiece(r1, () => flicks(P, [[40, 94, 1.7, 8], [56, 94, 1.6, 8], [72, 94, 1.5, 8], [88, 94, 1.4, 8]], '#857a6e', 0.6));
    P.onPiece(r2, () => flicks(P, [[50, 66, 1.7, 7], [64, 66, 1.6, 7], [78, 66, 1.5, 7]], '#857a6e', 0.6));
    P.begin(greyD, { round: 6 }); fuzz(P, 64, 108, 7, 6, 10, 5, 11); P.end();
  }
};
