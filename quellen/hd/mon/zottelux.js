// ZOTTELUX (Nr. 63, Normal): Zottelhund – grosser, zotteliger Hirtenhund (entwickelt aus Wuschel): grauer Pelz, cremefarbener
// Kopf, lange Stirnfransen über den Augen (die man nie sieht), dicke schwarze Nase, Zunge raus, lange Fusselohren, Buschschwanz.
'use strict';
const GREY = ['#d8d0c6', '#b8ad9f', '#988b7d', '#6e6256', '#4a4038'], CREAM = ['#fffcf4', '#f8eedc', '#eadbc2', '#c6ae8c', '#957c5e'];
const EAR = ['#b09a84', '#927a64', '#74604e', '#55463a', '#3a2e26'], PAW = ['#fff8ee', '#efe3d0', '#dccab0', '#b29c7e', '#86705a'];
const rnd = (i, k) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
// flauschiger Rand (kurze Haarspitzen) im aktuellen Teil
function fuzz(P, cx, cy, rx, ry, n, len, seed, a0, a1, curl) {
  a0 = a0 == null ? 0 : a0; a1 = a1 == null ? Math.PI * 2 : a1; curl = curl == null ? 0.18 : curl;
  P.ell(cx, cy, rx, ry);
  for (let i = 0; i < n; i++) {
    const a = a0 + (a1 - a0) * (i + rnd(i, seed) * 0.6) / n, l = len * (0.5 + rnd(i, seed + 3) * 0.7), at = a + curl * (rnd(i, seed + 5) + 0.3);
    const ex = Math.cos(a), ey = Math.sin(a), bx = cx + ex * rx * 0.96, by = cy + ey * ry * 0.96, nx = -ey, ny = ex, hw = 2.2 + rnd(i, seed + 7) * 1.2;
    P.poly([[bx - nx * hw, by - ny * hw], [cx + Math.cos(at) * (rx + l), cy + Math.sin(at) * (ry + l)], [bx + nx * hw, by + ny * hw]]);
  }
}
// hängende Zotteln am Unterrand einer Ellipse (im aktuellen Teil)
function fringe(P, cx, cy, rx, ry, n, len, w, seed, a0, a1) {
  for (let i = 0; i < n; i++) {
    const a = a0 + (a1 - a0) * (i + 0.5) / n, x = cx + Math.cos(a) * rx * 0.9, y = cy + Math.sin(a) * ry * 0.9, l = len * (0.7 + rnd(i, seed) * 0.5), sw = (rnd(i, seed + 1) - 0.5) * 5 + Math.cos(a) * 4;
    P.stroke([[x, y], [x + sw * 0.5, y + l * 0.55], [x + sw, y + l]], w, 1.4);
  }
}
// einzelne Haarsträhne als eigenes Teil (Wurzel r, Spitze t, Bogen b)
function strand(P, m, r, t, w, b, opt) {
  const dx = t[0] - r[0], dy = t[1] - r[1], l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l, pt = (f, k) => [r[0] + dx * f + nx * k, r[1] + dy * f + ny * k];
  P.begin(m, Object.assign({ round: Math.max(2.5, w * 0.75), shadow: 3 }, opt || {})).stroke([pt(0, 0), pt(0.35, b * 0.8), pt(0.7, b), pt(1, b * 0.3)], w, 0.7).end();
}
function flicks(P, list, col, w) { for (const [x, y, a, l] of list) { const c = Math.cos(a), s = Math.sin(a); P.dStroke([[x, y], [x + c * l * 0.5 + s * 1.2, y + s * l * 0.5 - c * 1.2], [x + c * l, y + s * l]], w || 0.6, 0.3, col); } }
// langes Zottelohr: Lappen mit welligen Strähnen
function longEar(P, m, x, y, l, dir, seed) {
  P.begin(m, { round: 8 }).ell(x, y + l * 0.3, 11, l * 0.32, dir * 0.12);
  for (let i = 0; i < 5; i++) { const f = i / 4 - 0.5, rx = x + f * 16, ry = y + l * 0.3 + Math.abs(f) * 4, L = l * (0.62 + rnd(i, seed) * 0.2) - Math.abs(f) * 8, sw = dir * 3 + f * 6; P.stroke([[rx, ry], [rx + sw * 0.3 + 2, ry + L * 0.4], [rx + sw * 0.7 - 2, ry + L * 0.75], [rx + sw, ry + L]], 4.4, 1); }
  P.end();
}
// Fransenhaube: Strähnen fallen über eine Kuppel (Mitte cx/cy, Radien R) nach unten, Spitzen enden auf einem Bogen
function mop(P, m, mD, cx, cy, Rx, Ry, tipY, sideY, n, seed, span) {
  span = span || 1.25; const list = [];
  for (let i = 0; i < n; i++) {
    const u = (i / (n - 1)) * 2 - 1, th = u * span, sx = Math.sin(th), cy0 = Math.cos(th), root = [cx + sx * Rx * 0.55, cy - cy0 * Ry];
    const bulge = [cx + sx * (Rx + 4), cy - cy0 * Ry * 0.35], tY = tipY + (sideY - tipY) * u * u + (rnd(i, seed) - 0.5) * 6, tip = [cx + sx * (Rx + 2) + u * 4 + (rnd(i, seed + 4) - 0.5) * 4, tY];
    const mid = [bulge[0] * 0.6 + tip[0] * 0.4, Math.max(bulge[1], cy - Ry * 0.2) * 0.4 + tY * 0.6];
    list.push([root, bulge, mid, tip, u]);
  }
  const draw = (mm, pts, w) => P.begin(mm, { round: Math.max(2.5, w * 0.7), shadow: 3 }).stroke(pts, w, 0.8).end();
  list.forEach(([r, b, md, t, u], i) => { if (i % 2) draw(mD, [[r[0], r[1] + 4], [b[0] + u * 3, b[1] + 2], [md[0] + u * 4, md[1] + 3], [t[0] + u * 6, t[1] + 5]], 5.6); });
  list.sort((a, b) => Math.abs(b[4]) - Math.abs(a[4]));
  list.forEach(([r, b, md, t, u], i) => draw(m, [r, b, md, [t[0] + (rnd(i, seed + 9) - 0.5) * 3 + u * 3, t[1]]], 5.8 + rnd(i, seed + 7) * 1.4));
}
module.exports = {
  size: 160,
  front(P, kind) {
    const grey = P.mat(GREY, { line: '#2a221c', soft: 0.75 }), soft = P.mat(GREY, { noOutline: true, soft: 0.7 }), cream = P.mat(CREAM, { line: '#4a3624', soft: 0.7 });
    const creamD = P.mat(CREAM.map((c, i) => CREAM[Math.min(4, i + 1)]), { line: '#3e2c1c', soft: 0.7 }), creamS = P.mat(CREAM, { noOutline: true, soft: 0.7 });
    const hair = P.mat(CREAM, { line: '#86684a', soft: 0.75 }), hairD = P.mat(CREAM.map((c, i) => CREAM[Math.min(4, i + 1)]), { line: '#6e543a', soft: 0.7 });
    const earM = P.mat(EAR, { line: '#1e1610' }), paw = P.mat(PAW, { line: '#3e3020' });
    const nose = P.mat(['#9a90a0', '#5a5260', '#2e2834', '#1c1822', '#0e0c12'], { line: '#08060a', gloss: true });
    // Buschschwanz (hinten rechts, aufgestellt)
    P.begin(grey, { round: 10 }); for (const [x, y, r, sd] of [[128, 118, 10, 1], [136, 104, 10, 2], [141, 90, 9, 3], [142, 76, 7, 4]]) fuzz(P, x, y, r, r, 10, 6, sd); fringe(P, 138, 100, 10, 18, 4, 12, 3.4, 6, 0.2, 1.4); P.end();
    flicks(P, [[134, 102, 1.9, 8], [139, 88, 2.0, 7], [128, 116, 1.6, 7]], '#6e6256', 0.6);
    // fernes Ohr
    longEar(P, earM, 98, 56, 54, 1, 3);
    // Rumpf mit hängenden Zotteln
    P.begin(paw).ell(126, 149, 12, 6).end();
    P.begin(grey, { round: 28 }); fuzz(P, 98, 106, 38, 30, 44, 10, 5); const body = P.end();
    for (const [x, y, rx, ry, sd] of [[118, 94, 13, 10, 1], [122, 120, 14, 12, 2], [102, 124, 15, 10, 3], [108, 106, 13, 9, 4]]) { P.begin(soft, { round: 9, shadow: 3 }); fuzz(P, x, y, rx, ry, 12, 8, sd, 0.15, Math.PI - 0.15, 0.25); P.end(); }
    flicks(P, [[118, 98, 1.8, 8], [124, 124, 1.6, 9], [104, 128, 1.7, 8], [110, 110, 1.7, 8], [132, 104, 1.6, 7]], '#6e6256', 0.6);
    // Brustlatz (creme)
    P.begin(cream, { round: 16 }).ell(70, 112, 25, 20); fringe(P, 70, 112, 25, 20, 9, 14, 4.4, 7, 0.1, Math.PI - 0.1); P.end();
    for (const [x, y, rx, ry, sd] of [[60, 120, 11, 8, 5], [80, 122, 11, 8, 6]]) { P.begin(creamS, { round: 8, shadow: 3 }).ell(x, y, rx, ry); fringe(P, x, y, rx, ry, 4, 9, 3.4, sd, 0.3, Math.PI - 0.3); P.end(); }
    // Vorderbeine: zottelige Säulen, Pfoten schauen unten heraus
    for (const [x, sd] of [[56, 1], [86, 2]]) {
      P.begin(paw).ell(x - 2, 150, 11.5, 6).end();
      for (const dx of [-7, -1, 5]) P.dStroke([[x - 2 + dx, 149], [x - 2 + dx, 154]], 0.5, 0.5, '#86705a');
      P.begin(cream, { round: 8 }).stroke([[x, 118], [x - 1, 134]], 9.5, 9); for (const dx of [-7, -2.5, 2, 6.5]) P.stroke([[x + dx, 130], [x + dx - 0.5, 140], [x + dx - 1.5 + rnd(dx, sd) * 2, 147]], 3.4, 0.8); P.end();
      flicks(P, [[x - 5, 124, 1.65, 10], [x + 3, 126, 1.5, 10], [x - 1, 134, 1.6, 7]], '#c6ae8c', 0.6);
    }
    // Kopf
    P.begin(cream, { round: 24 }); fuzz(P, 62, 66, 35, 29, 30, 7, 9); P.end();
    // nahes Ohr
    longEar(P, earM, 26, 60, 56, -1, 7);
    // Schnauze mit Bart
    P.begin(cream, { round: 12 }).ell(44, 92, 20, 12); fringe(P, 44, 92, 20, 12, 7, 12, 4, 11, 0.2, Math.PI - 0.2); const muz = P.end();
    // Fransenhaube über den Augen
    mop(P, hair, hairD, 60, 66, 32, 32, 82, 98, 15, 5, 1.35);
    for (const [x, a] of [[56, -2.2], [62, -1.5], [67, -0.9]]) P.begin(hair, { round: 3, shadow: 2 }).stroke([[x, 38], [x + Math.cos(a) * 5, 38 + Math.sin(a) * 6], [x + Math.cos(a) * 7 + 2, 36 + Math.sin(a) * 9]], 3, 0.8).end();
    // Nase (gross, glänzend) und Maul
    P.begin(nose, { round: 5, noShadow: true }).ell(32, 87, 9, 5.5).poly([[24, 88], [40, 88], [35, 94], [29, 94]]).end();
    P.dStroke([[27, 90], [29, 91.5]], 0.7, 0.6, '#08060a'); P.dStroke([[37, 90], [35, 91.5]], 0.7, 0.6, '#08060a'); P.dEll(29, 84.5, 2.6, 1.3, '#c8c0d0');
    const MC = '#3a2418';
    if (kind === 'h') {
      P.dEll(40, 103, 8, 6.5, MC); P.dEll(40, 105.5, 5, 3, '#e86a7a'); P.dPoly([[34, 98.5], [37, 98.5], [35.5, 101]], '#ffffff'); P.dPoly([[43, 98.5], [46, 98.5], [44.5, 101]], '#ffffff');
      for (const [x, y] of [[98, 44], [106, 56]]) { P.dPoly([[x, y - 6], [x - 3, y + 1], [x + 3, y + 1]], '#4a8ae0'); P.dEll(x, y + 2, 3, 3.2, '#4a8ae0'); P.dEll(x, y + 1.5, 2.1, 2.3, '#9ad0ff'); P.dEll(x - 1, y + 0.6, 0.8, 0.8, '#ffffff'); }
    } else if (kind === 'b') {
      P.dStroke([[32, 95], [32, 98]], 0.7, 0.7, MC); P.dStroke([[22, 97], [27, 101], [32, 98], [39, 101], [46, 97]], 0.8, 0.8, MC);
    } else {
      P.dStroke([[32, 95], [32, 98]], 0.7, 0.7, MC); P.dStroke([[22, 97], [27, 100], [32, 98], [39, 100], [46, 97]], 0.8, 0.8, MC);
      P.dPoly([[29, 99], [39, 99], [39, 107], [36, 111], [32, 111], [29, 107]], '#7a2a30'); P.dPoly([[30, 99], [38, 99], [38, 106.5], [35.5, 110], [32.5, 110], [30, 106.5]], '#f07a88');
      P.dStroke([[34, 100], [34, 107]], 0.5, 0.5, '#c8506a'); P.dEll(32, 102, 1.4, 1, '#ffb0c0');
    }
  },
  back(P) {
    const grey = P.mat(GREY, { line: '#2a221c', soft: 0.75 }), soft = P.mat(GREY, { noOutline: true, soft: 0.7 }), cream = P.mat(CREAM, { line: '#4a3624', soft: 0.7 });
    const creamD = P.mat(CREAM.map((c, i) => CREAM[Math.min(4, i + 1)]), { line: '#3e2c1c', soft: 0.7 }), earM = P.mat(EAR, { line: '#1e1610' }), paw = P.mat(PAW, { line: '#3e3020' });
    const hair = P.mat(CREAM, { line: '#86684a', soft: 0.75 }), hairD = P.mat(CREAM.map((c, i) => CREAM[Math.min(4, i + 1)]), { line: '#6e543a', soft: 0.7 });
    P.begin(paw).ell(36, 119, 12, 5.5).end(); P.begin(paw).ell(92, 119, 12, 5.5).end();
    P.begin(grey, { round: 28 }); fuzz(P, 64, 84, 40, 30, 44, 9, 5); const body = P.end();
    for (const [x, y, rx, ry, sd] of [[40, 92, 14, 11, 1], [88, 92, 14, 11, 2], [64, 102, 15, 9, 3], [34, 72, 10, 9, 4], [94, 72, 10, 9, 5]]) { P.begin(soft, { round: 9, shadow: 3 }); fuzz(P, x, y, rx, ry, 12, 8, sd, 0.15, Math.PI - 0.15, 0.25); P.end(); }
    flicks(P, [[36, 96, 1.7, 8], [86, 96, 1.5, 8], [62, 104, 1.6, 7], [32, 74, 1.8, 6], [94, 74, 1.4, 6]], '#6e6256', 0.6);
    P.begin(grey, { round: 9 }); for (const [x, y, r, sd] of [[86, 108, 8, 1], [98, 102, 8, 2], [106, 92, 7, 3], [109, 82, 6, 4]]) fuzz(P, x, y, r, r, 10, 5, sd); P.end();
    flicks(P, [[96, 102, 2.4, 7], [105, 90, 2.0, 6]], '#6e6256', 0.6);
    longEar(P, earM, 34, 40, 44, -1, 3); longEar(P, earM, 94, 40, 44, 1, 5);
    P.begin(cream, { round: 20 }); fuzz(P, 64, 46, 29, 24, 28, 6, 9); P.end();
    mop(P, hair, hairD, 64, 48, 27, 26, 74, 80, 14, 3, 1.5);
    for (const [x, a] of [[60, -2.2], [65, -1.5], [70, -0.9]]) P.begin(hair, { round: 3, shadow: 2 }).stroke([[x, 26], [x + Math.cos(a) * 4, 26 + Math.sin(a) * 5], [x + Math.cos(a) * 6 + 2, 24 + Math.sin(a) * 8]], 2.6, 0.8).end();
  }
};
