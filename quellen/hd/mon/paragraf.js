// PARAGRAF (Nr. 29, Büro/Psycho): Aktenwesen – ein Wesen in Form eines Paragrafenzeichens, dessen Leib aus
// aufeinandergestapelten Akten besteht (Aktendeckel und beschriebene Blätter, farbige Registerreiter). Der Kopf ist ein
// Aktendeckel mit Reiter, dicker Hornbrille und Fliege; der Schwanz endet in einem gespitzten Bleistift.
// Neben ihm steht ein kleiner Holzstempel (Erinnerung an Stempli). Kleine violette Paragrafen schweben (Psycho).
'use strict';
const MANILA = ['#fff4d4', '#f2d898', '#dcb868', '#b08a44', '#7a5c2a'];
const PAPER = ['#ffffff', '#fbfaf4', '#e6e2d2', '#bcb6a2', '#8c8674'];
const GREENBAR = ['#eeffe6', '#c4eab4', '#9cd08c', '#6aa45e', '#44783e'];
const PATH = [[112, 36], [100, 22], [78, 15], [55, 18], [39, 31], [35, 48], [46, 62], [70, 70], [97, 78], [116, 92], [120, 110], [108, 126], [86, 135], [62, 137], [42, 131], [30, 119], [24, 103], [23, 86]];
// Catmull-Rom-Spline durch die Punkte, gleichmässig nach Bogenlänge abgetastet
function spline(pts, n) {
  const dense = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let k = 0; k < 12; k++) { const t = k / 12, t2 = t * t, t3 = t2 * t; dense.push([0, 1].map(j => 0.5 * ((2 * p1[j]) + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3))); }
  }
  dense.push(pts[pts.length - 1]);
  const L = [0]; for (let i = 1; i < dense.length; i++) L.push(L[i - 1] + Math.hypot(dense[i][0] - dense[i - 1][0], dense[i][1] - dense[i - 1][1]));
  const out = []; let j = 0;
  for (let i = 0; i <= n; i++) { const want = L[L.length - 1] * i / n; while (j < L.length - 2 && L[j + 1] < want) j++; const f = (want - L[j]) / Math.max(1e-6, L[j + 1] - L[j]); out.push([dense[j][0] + (dense[j + 1][0] - dense[j][0]) * f, dense[j][1] + (dense[j + 1][1] - dense[j][1]) * f]); }
  return out;
}
// kleines Paragrafenzeichen
function sect(P, x, y, s, col) {
  P.dStroke([[x + 2 * s, y - 4 * s], [x, y - 5 * s], [x - 2 * s, y - 3.5 * s], [x - 0.5 * s, y - 1.5 * s], [x + 2 * s, y], [x + 0.5 * s, y + 1.6 * s]], 0.7 * s, 0.7 * s, col);
  P.dStroke([[x - 0.5 * s, y - 1.6 * s], [x - 2 * s, y], [x + 0.5 * s, y + 1.5 * s], [x + 2 * s, y + 3.5 * s], [x, y + 5 * s], [x - 2 * s, y + 4 * s]], 0.7 * s, 0.7 * s, col);
}
// Leib aus Aktenstücken; T bildet Punkte ab (Vorder-/Rückansicht), k = Massstab, back = Rückansicht
function body(P, M, T, k, back) {
  const n = 22, sp = spline(PATH, n).map(T), rad = i => (i < 3 ? 11.5 + i * 0.9 : i > n - 6 ? 14 - (i - (n - 6)) * 1.3 : 14) * k;
  const tabs = { 5: M.red, 9: M.blue, 13: M.green, 17: M.red };
  // vom Schwanz zum Kopf zeichnen
  for (let i = n - 1; i >= 0; i--) {
    if (i >= n - 1) continue;                                      // letztes Stück = Bleistift (separat)
    const a = sp[i], b = sp[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l, r = rad(i);
    if (tabs[i]) { const s = (i % 2 ? 1 : -1) * (back ? -1 : 1), m = [(a[0] + b[0]) / 2 + nx * r * s, (a[1] + b[1]) / 2 + ny * r * s]; P.begin(tabs[i], { round: 2, shadow: 2 }).poly([[m[0] - dx * 0.25 - nx * 2 * s, m[1] - dy * 0.25 - ny * 2 * s], [m[0] - dx * 0.2 + nx * 4.5 * k * s, m[1] - dy * 0.2 + ny * 4.5 * k * s], [m[0] + dx * 0.2 + nx * 4.5 * k * s, m[1] + dy * 0.2 + ny * 4.5 * k * s], [m[0] + dx * 0.25 - nx * 2 * s, m[1] + dy * 0.25 - ny * 2 * s]]).end(); }
    const bar = i % 2 === 0, m = bar ? M.bar : M.paper;
    const N = j => { const p = sp[Math.max(0, j - 1)], q = sp[Math.min(n, j + 1)], ll = Math.hypot(q[0] - p[0], q[1] - p[1]); return [-(q[1] - p[1]) / ll, (q[0] - p[0]) / ll]; };
    const [n0x, n0y] = N(i), [n1x, n1y] = N(i + 1), r1 = rad(i + 1), c = [a[0] - dx * 0.04, a[1] - dy * 0.04], e = [b[0] + dx * 0.04, b[1] + dy * 0.04];
    const id = P.begin(m, { round: r * 0.55, shadow: 2 }).poly([[c[0] + n0x * r, c[1] + n0y * r], [e[0] + n1x * r1, e[1] + n1y * r1], [e[0] - n1x * r1, e[1] - n1y * r1], [c[0] - n0x * r, c[1] - n0y * r]]).end();
    P.onPiece(id, () => {
      // Lochrand (Endlospapier) beidseitig, Textzeilen in der Mitte
      for (const o of [-0.74, 0.74]) for (const t of [0.2, 0.7]) { const x = a[0] + dx * t + nx * r * o, y = a[1] + dy * t + ny * r * o; P.dEll(x, y, 1.1 * k, 1.1 * k, '#8c8674'); P.px(x - 0.4, y - 0.4, '#5a5446'); }
      for (const o of [-0.3, 0.05, 0.38]) { const t0 = 0.08 + (i * 0.13 + o) % 0.15, t1 = 0.78 - ((i + 2) * 0.17 + o) % 0.22; P.dStroke([[a[0] + dx * t0 + nx * r * o, a[1] + dy * t0 + ny * r * o], [a[0] + dx * t1 + nx * r * o, a[1] + dy * t1 + ny * r * o]], 0.5, 0.5, bar ? '#5e8a5a' : '#6a6a7a'); }
      if (i % 4 === 1) for (let q = -0.9; q <= 0.9; q += 0.3) P.px(a[0] + nx * r * q, a[1] + ny * r * q, '#a8a290');   // Perforation
    });
  }
  // Bleistift am Schwanzende
  const a = sp[n - 1], b = sp[n], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l;
  const p1 = [b[0] + ux * 8 * k, b[1] + uy * 8 * k], p2 = [p1[0] + ux * 8 * k, p1[1] + uy * 8 * k], nx = -uy, ny = ux, r = 5.5 * k;
  P.begin(M.yellow, { round: 3 }).poly([[a[0] + nx * r, a[1] + ny * r], [p1[0] + nx * r, p1[1] + ny * r], [p1[0] - nx * r, p1[1] - ny * r], [a[0] - nx * r, a[1] - ny * r]]).end();
  P.dStroke([[a[0] + nx * r * 0.3, a[1] + ny * r * 0.3], [p1[0] + nx * r * 0.3, p1[1] + ny * r * 0.3]], 0.5 * k, 0.5 * k, '#fff4a0');
  P.dStroke([[a[0] - nx * r * 0.4, a[1] - ny * r * 0.4], [p1[0] - nx * r * 0.4, p1[1] - ny * r * 0.4]], 0.5 * k, 0.5 * k, '#c89a20');
  P.begin(M.wood, { round: 3 }).poly([[p1[0] + nx * r, p1[1] + ny * r], [p2[0] + nx * 1.4 * k, p2[1] + ny * 1.4 * k], [p2[0] - nx * 1.4 * k, p2[1] - ny * 1.4 * k], [p1[0] - nx * r, p1[1] - ny * r]]).end();
  P.begin(M.lead, { round: 1.5 }).poly([[p2[0] + nx * 1.6 * k, p2[1] + ny * 1.6 * k], [p2[0] + ux * 4 * k, p2[1] + uy * 4 * k], [p2[0] - nx * 1.6 * k, p2[1] - ny * 1.6 * k]]).end();
  return sp;
}
function stamp(P, M, x, y, k) {
  P.begin(M.wood, { round: 4 }).poly([[x - 11 * k, y], [x + 11 * k, y], [x + 11 * k, y + 8 * k], [x - 11 * k, y + 8 * k]]).end();
  P.begin(M.red, { round: 2 }).poly([[x - 10.5 * k, y + 8 * k], [x + 10.5 * k, y + 8 * k], [x + 10.5 * k, y + 11 * k], [x - 10.5 * k, y + 11 * k]]).end();
  P.begin(M.wood, { round: 3 }).poly([[x - 4 * k, y], [x - 2.5 * k, y - 7 * k], [x + 2.5 * k, y - 7 * k], [x + 4 * k, y]]).end();
  P.begin(M.wood, { round: 5 }).ell(x, y - 11 * k, 6.5 * k, 6 * k).end();
}
function mats(P) {
  return {
    manila: P.mat(MANILA, { line: '#3a2a10', soft: 0.55 }), paper: P.mat(PAPER, { line: '#2a2620', soft: 0.55 }), bar: P.mat(GREENBAR, { line: '#14261a', soft: 0.55 }),
    red: P.mat('#e04a3e', { line: '#3a0a08' }), blue: P.mat('#3a82d8', { line: '#0a1a3a' }), green: P.mat('#4ab060', { line: '#0a2a10' }),
    yellow: P.mat(['#fff8c0', '#ffe060', '#f2c02a', '#c08a18', '#7a5410'], { line: '#3a2608' }), wood: P.mat(['#f6d6a2', '#d29c5e', '#b07840', '#82522a', '#58361a'], { line: '#3a2010' }),
    lead: P.mat(['#a8a8b8', '#6a6a7a', '#4a4a58', '#32323e', '#1e1e28'], { line: '#0a0a10', gloss: true }), frame: P.mat(['#8a7a9a', '#4a3e5a', '#2a2236', '#1a1424', '#0e0a16'], { line: '#06040a', gloss: true })
  };
}
module.exports = {
  size: 160,
  front(P, kind) {
    const M = mats(P);
    // schwebende Paragrafen (Psycho)
    sect(P, 14, 20, 1.3, '#b070e0'); sect(P, 150, 74, 1.1, '#b070e0'); sect(P, 70, 102, 1, '#c890f0');
    for (const [x, y] of [[26, 12], [142, 64], [6, 30]]) P.px(x, y, '#e0c8ff');
    stamp(P, M, 140, 132, 1);
    body(P, M, p => p, 1, false);
    // Kopf: Aktendeckel mit Reiter
    P.begin(M.red, { round: 3 }).poly([[106, 18], [110, 8], [124, 8], [126, 18]]).end();
    const hd = P.begin(M.manila, { round: 15 }).ell(124, 34, 27, 22).ell(108, 42, 16, 13).end();
    P.onPiece(hd, () => { P.dStroke([[100, 26], [112, 18], [130, 16]], 0.6, 0.6, '#fff4d4'); P.dStroke([[140, 42], [142, 30]], 0.6, 0.6, '#b08a44'); });
    // Fliege
    P.begin(M.red, { round: 3 }).poly([[108, 52], [100, 46], [98, 56], [108, 55]]).end(); P.begin(M.red, { round: 3 }).poly([[110, 52], [120, 46], [121, 57], [110, 55]]).end();
    P.begin(M.red, { round: 2 }).ell(109, 53, 3, 3).end();
    // Augen hinter der Brille
    const L = '#1a1424';
    if (kind === 'b') { P.eyeClosed(108, 33, 6, 5, { line: L }); P.eyeClosed(130, 32, 5.5, 5, { line: L }); }
    else if (kind === 'h') { P.eyeHurt(108, 33, 5.5, 6, { side: 1, line: L }); P.eyeHurt(130, 32, 5, 5.5, { side: -1, line: L }); }
    else { P.eye(108, 34, 6, 6.5, '#8a4ad0', { line: L, lookX: -0.7, iris: 0.85 }); P.eye(130, 33, 5.5, 6, '#8a4ad0', { line: L, lookX: -0.7, iris: 0.85 }); }
    // Hornbrille
    P.begin(M.frame, { round: 2, noShadow: true }).poly([[97, 24], [119, 24], [119, 42], [97, 42]]).poly([[100, 27], [116, 27], [116, 39], [100, 39]], true).end();
    P.begin(M.frame, { round: 2, noShadow: true }).poly([[122, 23], [141, 23], [141, 40], [122, 40]]).poly([[125, 26], [138, 26], [138, 37], [125, 37]], true).end();
    P.begin(M.frame, { round: 1, noShadow: true }).stroke([[118, 30], [123, 29]], 1.4, 1.4).end();
    P.dStroke([[101, 37], [105, 29]], 0.5, 0.5, '#ffffff'); P.dStroke([[126, 35], [129, 28]], 0.5, 0.5, '#ffffff');
    // strenge Brauen über der Brille, Mund
    P.dStroke([[98, 21], [116, 19]], 1.1, 1.1, '#5a3a14'); P.dStroke([[124, 18], [140, 20]], 1.1, 1.1, '#5a3a14');
    if (kind === 'h') { P.dEll(104, 47, 4, 3, '#3a1408'); P.dEll(104, 48, 2.6, 1.6, '#e06a6a'); P.dEll(146, 22, 2.6, 3.4, '#7ab8ff'); P.dEll(146, 20.8, 1.2, 1.2, '#e8f4ff'); }
    else P.dStroke([[98, 46], [104, 48], [111, 46]], 0.8, 0.8, '#3a2008');
  },
  back(P) {
    const M = mats(P);
    sect(P, 116, 16, 1.2, '#b070e0'); sect(P, 10, 70, 1, '#b070e0');
    const T = ([x, y]) => [128 - x * 0.78 - 2, y * 0.78 + 4];
    stamp(P, M, ...T([140, 132]), 0.8);
    body(P, M, T, 0.8, true);
    const [hx, hy] = T([122, 34]);
    P.begin(M.red, { round: 3 }).poly([[hx + 2, hy - 13], [hx - 2, hy - 21], [hx - 13, hy - 21], [hx - 14, hy - 13]].map(([x, y]) => [x + 6, y])).end();
    const hd = P.begin(M.manila, { round: 11 }).ell(hx, hy, 19, 15).end();
    P.onPiece(hd, () => { P.dStroke([[hx - 12, hy - 10], [hx + 4, hy - 13]], 0.6, 0.6, '#fff4d4'); P.dStroke([[hx - 16, hy + 2], [hx + 14, hy + 4]], 0.6, 0.6, '#b08a44'); });
    // Aktenschild auf dem Hinterkopf, Brillenbügel an den Seiten, Fliegenband
    P.onPiece(hd, () => { const lx = hx + 2, ly = hy - 7; P.dPoly([[lx - 8, ly - 3], [lx + 8, ly - 3], [lx + 8, ly + 4], [lx - 8, ly + 4]], '#7a5c2a'); P.dPoly([[lx - 7, ly - 2], [lx + 7, ly - 2], [lx + 7, ly + 3], [lx - 7, ly + 3]], '#ffffff'); P.dStroke([[lx - 5, ly], [lx + 5, ly]], 0.4, 0.4, '#6a6a7a'); P.dStroke([[lx - 5, ly + 1.8], [lx + 2, ly + 1.8]], 0.4, 0.4, '#6a6a7a'); for (const yy of [hy + 4, hy + 8]) P.dStroke([[hx - 14, yy], [hx + 14, yy + 1]], 0.4, 0.4, '#c8a460'); });
    P.begin(M.red, { round: 2 }).stroke([[hx - 10, hy + 14], [hx + 10, hy + 14]], 1.6, 1.6).end();
  }
};
