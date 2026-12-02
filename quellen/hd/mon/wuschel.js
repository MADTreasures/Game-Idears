// WUSCHEL (Nr. 62, Normal): Staubwelpe – runder Wollmaus-Welpe aus Staub und Hundehaaren, Schlappohren aus Fusseln, heller Schopf.
'use strict';
const GREY = ['#eeeae2', '#d6cec3', '#b4a99c', '#837768', '#584d44'], CREAM = ['#fffdf8', '#f8f0e2', '#e8d8c0', '#c0a888', '#907858'];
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
  P.begin(m, { round: 7 }).ell(x, y + l * 0.42, w * 0.9, l * 0.46, dir * 0.3);
  for (let i = 0; i < 5; i++) { const f = i / 4 - 0.5, bx = x + f * w * 1.4 + dir * l * 0.1, by = y + l * 0.62 - Math.abs(f) * 4; P.poly([[bx - 2.6, by - 3], [bx + dir * 1.5 + f * 4, by + 7 + rnd(i, x) * 6], [bx + 2.6, by - 3]]); }
  P.end();
}
function flicks(P, list, col, w) { for (const [x, y, a, l] of list) { const c = Math.cos(a), s = Math.sin(a); P.dStroke([[x, y], [x + c * l * 0.5 + s * 1.2, y + s * l * 0.5 - c * 1.2], [x + c * l, y + s * l]], w || 0.6, 0.3, col); } }
// Haarlocke (Schopf): geschwungener Strich, der sich einrollt
function curl(P, m, pts, r0) { P.begin(m, { round: 4, shadow: 2 }).stroke(pts, r0, 0.9).end(); }
module.exports = {
  size: 160,
  front(P, kind) {
    const grey = P.mat(GREY, { line: '#2e2622', soft: 0.75 }), greyD = P.mat(GREY.map((c, i) => GREY[Math.min(4, i + 1)]), { line: '#241e1a' });
    const cream = P.mat(CREAM, { line: '#4a3a2a' }), earM = P.mat(EAR, { line: '#1e1816' }), paw = P.mat(PAW, { line: '#4a3e32' });
    // Schwänzchen
    P.begin(grey, { round: 6 }); fuzz(P, 136, 108, 9, 8, 12, 7, 4, -2.2, 1.8); P.end();
    // fernes Schlappohr
    ear(P, earM, 128, 60, 40, 11, 1);
    // ferne Pfoten
    P.begin(paw).ell(116, 147, 10, 6.5).end(); P.begin(paw).ell(94, 149, 10, 6.5).end();
    // Körper: flauschiger Wollball
    P.begin(grey, { round: 34 }); fuzz(P, 80, 102, 50, 42, 46, 9, 2); const body = P.end();
    // Fellbüschel (Brust und Seiten) mit gezacktem Unterrand
    const soft = P.mat(GREY, { noOutline: true, soft: 0.7 });
    const clumps = [];
    for (const [x, y, rx, ry, sd] of [[60, 70, 14, 9, 1], [102, 70, 14, 9, 2], [124, 90, 11, 12, 3], [38, 96, 10, 12, 4], [118, 116, 14, 11, 5], [44, 124, 14, 11, 6], [98, 128, 15, 11, 7], [70, 132, 16, 10, 8]]) { P.begin(soft, { round: 9, shadow: 3 }); fuzz(P, x, y, rx, ry, 12, 6, sd, 0.15, Math.PI - 0.15, 0.25); clumps.push(P.end()); }
    // Schopf: heller Fusselwirbel
    P.begin(cream, { round: 10 }); fuzz(P, 80, 58, 16, 11, 20, 11, 7, Math.PI * 0.85, Math.PI * 2.15, 0.35); const tuft = P.end();
    P.onPiece(tuft, () => flicks(P, [[74, 62, -1.9, 7], [84, 60, -1.3, 7]], '#c0a888', 0.55));
    // Fellstriche
    P.onPiece(body, () => {
      flicks(P, [[48, 70, 2.3, 9], [60, 64, 2.0, 8], [100, 64, 1.1, 8], [38, 84, 2.1, 9], [118, 78, 1.3, 8], [110, 70, 1.2, 7], [36, 100, 1.9, 8], [124, 104, 1.5, 7]], '#857a6e', 0.65);
      flicks(P, [[44, 76, 2.2, 7], [56, 66, 2.1, 6], [36, 92, 2.0, 6]], '#faf7f2', 0.6);
      for (const [x, y] of [[112, 60], [126, 98]]) P.dStroke([[x, y], [x + 6, y + 3], [x + 12, y + 1]], 0.45, 0.45, '#8a5a3a');   // Hundehaare
    });
    clumps.forEach((c, i) => P.onPiece(c, () => { const [x, y] = [[60, 70], [102, 70], [124, 90], [38, 96], [118, 116], [44, 124], [98, 128], [70, 132]][i]; flicks(P, [[x - 5, y + 2, 1.7, 7], [x + 3, y + 3, 1.5, 7]], '#857a6e', 0.6); }));
    // nahes Schlappohr
    ear(P, earM, 28, 62, 42, 12, -1);
    flicks(P, [[26, 76, 1.75, 10], [34, 78, 1.6, 10], [30, 70, 1.8, 8]], '#574a42', 0.6); flicks(P, [[24, 70, 1.9, 6]], '#b0a090', 0.5);
    // Schnäuzchen
    P.begin(cream, { round: 9 }); fuzz(P, 72, 115, 15, 10, 16, 3.5, 9, 0, Math.PI * 2, 0.1); const muz = P.end();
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
    const grey = P.mat(GREY, { line: '#2e2622', soft: 0.75 }), greyD = P.mat(GREY.map((c, i) => GREY[Math.min(4, i + 1)]), { line: '#241e1a' });
    const cream = P.mat(CREAM, { line: '#4a3a2a' }), earM = P.mat(EAR, { line: '#1e1816' }), paw = P.mat(PAW, { line: '#4a3e32' });
    P.begin(paw).ell(38, 118, 11, 6).end(); P.begin(paw).ell(90, 118, 11, 6).end();
    ear(P, earM, 24, 44, 30, 10, -1); ear(P, earM, 104, 44, 30, 10, 1);
    P.begin(grey, { round: 30 }); fuzz(P, 64, 72, 42, 38, 40, 8, 6); const body = P.end();
    const soft = P.mat(GREY, { noOutline: true, soft: 0.7 }), CL = [[48, 52, 13, 9], [80, 52, 13, 9], [32, 72, 11, 11], [96, 72, 11, 11], [64, 66, 14, 10], [46, 92, 15, 11], [82, 92, 15, 11], [64, 102, 14, 9]], cl = [];
    CL.forEach(([x, y, rx, ry], i) => { P.begin(soft, { round: 9, shadow: 3 }); fuzz(P, x, y, rx, ry, 12, 6, i + 3, 0.15, Math.PI - 0.15, 0.25); cl.push(P.end()); });
    cl.forEach((c, i) => P.onPiece(c, () => { const [x, y] = CL[i]; flicks(P, [[x - 5, y + 2, 1.7, 7], [x + 3, y + 3, 1.5, 7]], '#857a6e', 0.6); }));
    P.begin(cream, { round: 9 }); fuzz(P, 64, 36, 14, 9, 18, 9, 7, Math.PI * 0.85, Math.PI * 2.15, 0.35); P.end();

    P.onPiece(body, () => { flicks(P, [[30, 70, 1.9, 8], [98, 70, 1.2, 8], [40, 50, 2.2, 7], [88, 50, 1.0, 7], [64, 46, 1.6, 6]], '#857a6e', 0.6); P.dStroke([[44, 72], [50, 75], [56, 73]], 0.4, 0.4, '#8a5a3a'); });
    P.begin(grey, { round: 6 }); fuzz(P, 64, 106, 8, 7, 14, 5, 11); P.end(); flicks(P, [[61, 104, 1.6, 6], [66, 104, 1.5, 6]], '#837768', 0.5);
  }
};
