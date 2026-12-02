// KISSI (Nr. 49, Psycho): verschlafenes Kissen – rosa Kopfkissen mit Zipfelecken, Ziernaht und aufgedruckten Monden/Sternen,
// gestreifte Schlafmütze mit Bommel, schläfrige Augen, Schlafblase, schwebende "Z".
'use strict';
const PIL = ['#fff6fb', '#fcdcea', '#f2bcd4', '#d48cb0', '#a26088'], CAP = ['#eeeaff', '#c4bcf0', '#9c92dc', '#7468b8', '#4c4290'];
const FLUFF = ['#ffffff', '#fdfbff', '#f0ecf8', '#cfc6e2', '#9c92b8'], LINE = '#4a2238';
const hexRGB = h => [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)];
function recolor(P, id, fn, R) {
  const r = R.map(hexRGB), S = P.s, W = P.W;
  for (let y = 1; y < P.H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const i = y * W + x; if (P.owner[i] !== id || !fn(x / S, y / S)) continue;
    if (P.owner[i - 1] !== id || P.owner[i + 1] !== id || P.owner[i - W] !== id || P.owner[i + W] !== id) continue;
    const c = r[P.tone[i]]; P.rgb[i * 4] = c[0]; P.rgb[i * 4 + 1] = c[1]; P.rgb[i * 4 + 2] = c[2];
  }
}
// pralles Kissen: Superellipse (n = 2.6) mit leicht eingezogenen Kanten zwischen den Ecken
function pillowPts(cx, cy, a, b, n) { const p = []; for (let i = 0; i < 64; i++) { const t = i / 64 * Math.PI * 2, c = Math.cos(t), s = Math.sin(t); p.push([cx + a * Math.sign(c) * Math.abs(c) ** (2 / n), cy + b * Math.sign(s) * Math.abs(s) ** (2 / n)]); } return p; }
// Zipfel an einer Ecke: Teil aus Dreieck, Richtung a
function tuft(P, m, x, y, a, l) { const dx = Math.cos(a), dy = Math.sin(a), nx = -dy, ny = dx; P.begin(m, { round: 3, shadow: 2 }).poly([[x + nx * 9, y + ny * 9], [x + dx * l * 0.6 + nx * 3, y + dy * l * 0.6 + ny * 3], [x + dx * l, y + dy * l], [x + dx * l * 0.6 - nx * 3, y + dy * l * 0.6 - ny * 3], [x - nx * 9, y - ny * 9], [x - dx * 4, y - dy * 4]]).end(); }
// Ziernaht: gestrichelte Linie entlang eines Pfades
function seam(P, pts, col) { let acc = 0; for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], L = Math.hypot(x1 - x0, y1 - y0); for (let t = 0; t < L; t += 1) { if (((acc + t) % 5) < 3) P.px(x0 + (x1 - x0) * t / L, y0 + (y1 - y0) * t / L, col); } acc += L; } }
function moon(P, x, y, r, c) { P.dEll(x, y, r, r, c); P.dEll(x + r * 0.45, y - r * 0.3, r * 0.8, r * 0.8, '#fde4ef'); }
function star(P, x, y, r, c) { P.dPoly([[x, y - r], [x + r * 0.3, y - r * 0.3], [x + r, y], [x + r * 0.3, y + r * 0.3], [x, y + r], [x - r * 0.3, y + r * 0.3], [x - r, y], [x - r * 0.3, y - r * 0.3]], c); }
// schläfriges Auge: nur die untere Hälfte offen, dickes Oberlid mit Wimpern
function halfEll(P, cx, cy, rx, ry, col) { const p = []; for (let i = 0; i <= 20; i++) { const a = Math.PI * i / 20; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); } P.dPoly(p, col); }
function sleepyEye(P, cx, cy, rx, ry, iris, line) {
  halfEll(P, cx, cy - 1, rx + 1.6, ry + 1.6, line); halfEll(P, cx, cy - 1, rx, ry, '#fbfbff');
  halfEll(P, cx - 0.5, cy - 1, rx * 0.72, ry * 0.85, iris[0]); halfEll(P, cx - 0.5, cy + ry * 0.15, rx * 0.5, ry * 0.55, iris[1]); halfEll(P, cx - 0.5, cy - 1, rx * 0.36, ry * 0.5, line);
  P.dEll(cx - rx * 0.3, cy + ry * 0.25, 1.4, 1.2, '#ffffff');
  P.dStroke([[cx - rx - 2, cy - 1.5], [cx, cy - 2.6], [cx + rx + 2, cy - 1.5]], 1.4, 1.4, line);
  P.dStroke([[cx - rx - 1, cy - 1], [cx - rx - 4, cy + 1.5]], 0.6, 0.5, line); P.dStroke([[cx + rx + 1, cy - 1], [cx + rx + 4, cy + 1.5]], 0.6, 0.5, line);
}
// "Z" mit Kontur
function zz(P, x, y, s) { const z = [[x - s, y - s], [x + s, y - s], [x - s, y + s], [x + s, y + s]]; P.dStroke(z, s * 0.42 + 0.9, s * 0.42 + 0.9, '#4c4290'); P.dStroke(z, s * 0.42, s * 0.42, '#c4bcf0'); }
module.exports = {
  size: 160,
  front(P, kind) {
    const pil = P.mat(PIL, { line: LINE }), pilD = P.mat(PIL.map((c, i) => PIL[Math.min(4, i + 1)]), { line: LINE }), cap = P.mat(CAP, { line: '#2a2050' }), fluff = P.mat(FLUFF, { line: '#4a4270' });
    const CX = 80, CY = 106, A = 66, B = 46, N = 3.4, K = Math.SQRT1_2 ** (2 / N);
    // Zipfel an den Ecken (Ansatz unter dem Kissen)
    tuft(P, pilD, CX + A * K - 4, CY - B * K + 4, -0.65, 21); tuft(P, pilD, CX + A * K - 4, CY + B * K - 4, 0.65, 19);
    tuft(P, pil, CX - A * K + 4, CY - B * K + 4, -2.5, 21); tuft(P, pil, CX - A * K + 4, CY + B * K - 4, 2.5, 19);
    // Kissen
    const body = P.begin(pil, { round: 30 }).poly(pillowPts(CX, CY, A, B, N)).end();
    const sp = pillowPts(CX, CY, A - 7, B - 7, N); seam(P, sp.concat([sp[0]]), '#d698b8');
    // Druckmuster: Monde und Sterne
    P.onPiece(body, () => { for (const [x, y, r] of [[30, 124, 4.5], [128, 134, 4], [122, 80, 3.6], [52, 144, 3.2], [100, 128, 3]]) moon(P, x, y, r, '#a89ce0'); for (const [x, y, r] of [[34, 86, 4], [134, 108, 4.2], [80, 138, 3.4], [112, 146, 2.6], [24, 104, 3], [62, 128, 2.6], [140, 84, 2.4]]) star(P, x, y, r, '#f2cc5e'); });
    P.toneShift(body, (x, y) => y > 140 || x > 138, 1);
    // Schlafmütze: Kegel mit Streifen, Zipfel hängt nach rechts, Bommel, flauschiger Rand
    const cp = P.begin(cap, { round: 16 }).stroke([[76, 62], [84, 40], [102, 28], [124, 30], [138, 44]], 28, 4).poly([[0, 64], [160, 64], [160, 160], [0, 160]], true).end();
    recolor(P, cp, (x, y) => (((x * 0.7 + y) % 16) + 16) % 16 < 7, ['#ffffff', '#fbf8ff', '#ece8fa', '#c4bcf0', '#9c92dc']);
    P.begin(fluff, { round: 7 }).ell(141, 50, 9, 9).ell(135, 46, 5, 5).ell(147, 56, 5, 5).ell(146, 44, 5, 5).ell(137, 56, 5, 5).end();
    const cuff = P.begin(fluff, { round: 6 }).stroke([[40, 64], [60, 60], [80, 59], [100, 60], [116, 64]], 7, 7).end();
    P.onPiece(cuff, () => { for (let x = 42; x < 116; x += 6) P.dStroke([[x, 62], [x + 2, 66]], 0.5, 0.5, '#cfc6e2'); });
    // Augen: schläfrig
    const E = [[58, 96, 9.5, 8.5, 1], [102, 94, 9, 8, -1]];
    if (kind === 'b') E.forEach(([x, y, rx, ry]) => P.eyeClosed(x, y - 2, rx, ry, { line: LINE }));
    else if (kind === 'h') { E.forEach(([x, y, rx, ry, s]) => P.eyeHurt(x, y, rx - 1, ry - 0.5, { side: s, line: LINE })); P.dEll(126, 82, 2.8, 3.8, '#8ad0ff'); P.dEll(126, 81, 1.3, 1.5, '#e8f6ff'); }
    else E.forEach(([x, y, rx, ry]) => sleepyEye(P, x, y, rx, ry, ['#7a5ab8', '#b49ae6'], LINE));
    P.onPiece(body, () => { P.dEll(42, 112, 7, 3.6, '#f4a0c0'); P.dEll(118, 110, 7, 3.6, '#f4a0c0'); });
    // Mund + Schlafblase
    if (kind === 'h') { P.dEll(80, 116, 6, 5, '#3a1428'); P.dEll(80, 118, 3.6, 2.2, '#f07a9a'); }
    else { P.dEll(80, 115, 3.4, 2.8, '#3a1428'); P.dEll(80, 116, 2, 1.3, '#e8708e'); }
    if (kind === 'b') { P.dEll(70, 120, 6.5, 6.5, '#7ab8e4'); P.dEll(70, 120, 5.5, 5.5, '#e0f4ff'); P.dEll(68, 118, 1.8, 1.5, '#ffffff'); }
    // Z z z
    zz(P, 24, 36, 6.5); zz(P, 10, 18, 4.5); zz(P, 30, 10, 3.2);
  },
  back(P) {
    const pil = P.mat(PIL, { line: LINE }), pilD = P.mat(PIL.map((c, i) => PIL[Math.min(4, i + 1)]), { line: LINE }), cap = P.mat(CAP, { line: '#2a2050' }), fluff = P.mat(FLUFF, { line: '#4a4270' });
    const CX = 64, CY = 86, A = 54, B = 36, N = 3.4, K = Math.SQRT1_2 ** (2 / N);
    tuft(P, pilD, CX - A * K + 4, CY - B * K + 4, -2.5, 16); tuft(P, pilD, CX + A * K - 4, CY - B * K + 4, -0.65, 16); tuft(P, pil, CX - A * K + 4, CY + B * K - 4, 2.5, 15); tuft(P, pil, CX + A * K - 4, CY + B * K - 4, 0.65, 15);
    const body = P.begin(pil, { round: 26 }).poly(pillowPts(CX, CY, A, B, N)).end();
    const sp = pillowPts(CX, CY, A - 6, B - 6, N); seam(P, sp.concat([sp[0]]), '#d698b8');
    // Reissverschluss-Naht und Pflegeetikett
    P.onPiece(body, () => { P.dStroke([[28, 108], [100, 108]], 0.8, 0.8, '#a66c8e'); for (let x = 30; x < 100; x += 3) P.dStroke([[x, 107], [x, 109.5]], 0.4, 0.4, '#d698b8'); });
    const tag = P.mat(['#ffffff', '#fbfbff', '#eef0fa', '#c8cce0', '#9a9eb8'], { line: '#4a4270' });
    P.begin(tag, { round: 2 }).poly([[100, 104], [112, 100], [116, 112], [104, 116]]).end(); P.dStroke([[104, 106], [111, 104]], 0.4, 0.4, '#9c92dc'); P.dStroke([[105, 109], [112, 107]], 0.4, 0.4, '#9c92dc');
    P.toneShift(body, (x, y) => y > 112, 1);
    const cp = P.begin(cap, { round: 14 }).stroke([[62, 50], [68, 32], [84, 20], [102, 22], [112, 34]], 24, 3.5).poly([[0, 54], [128, 54], [128, 128], [0, 128]], true).end();
    recolor(P, cp, (x, y) => (((x * 0.7 + y) % 13) + 13) % 13 < 5.5, ['#ffffff', '#fbf8ff', '#ece8fa', '#c4bcf0', '#9c92dc']);
    P.begin(fluff, { round: 6 }).ell(114, 40, 7.5, 7.5).ell(109, 36, 4.2, 4.2).ell(119, 45, 4.2, 4.2).ell(118, 34, 4.2, 4.2).end();
    P.begin(fluff, { round: 5 }).stroke([[32, 54], [48, 50], [64, 49], [80, 50], [96, 54]], 6, 6).end();
    zz(P, 16, 26, 5); zz(P, 8, 12, 3.2);
  }
};
