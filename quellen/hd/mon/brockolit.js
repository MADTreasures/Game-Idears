// BROCKOLIT (Nr. 18, Gestein): Findling – Entwicklung von Kiesling. Wuchtiger, kantiger Felsbrocken mit einer Krone aus
// moosbewachsenen Steinknollen (wie ein Brokkoli), dicken Steinarmen mit Fäusten, mürrischem Blick und vielen Rissen.
'use strict';
const STONE = ['#f2ece0', '#c4b49c', '#a08e78', '#72624f', '#4a3e31'], STONED = ['#c4b49c', '#a08e78', '#82715d', '#5c4e3e', '#3c3228'];
const MOSS = ['#cceb94', '#8cc456', '#5e9a3a', '#3e7028', '#24481a'], MOSSD = ['#a8d878', '#72ac46', '#4c8430', '#335e22', '#1e3e14'];
const JIT = [1, 0.94, 1.03, 0.97, 1.04, 0.93, 1.02, 0.96, 1.05, 0.95, 1.01, 0.97];
function rockPts(cx, cy, rx, ry, rot, n) { const p = []; for (let k = 0; k < n; k++) { const a = rot + k * Math.PI * 2 / n, j = JIT[k % 12]; p.push([cx + Math.cos(a) * rx * j, cy + Math.sin(a) * ry * j]); } return p; }
function shade(P, id, fn, n) { const m = P.mats[id], S = P.s; for (let y = 0; y < P.H; y++) for (let x = 0; x < P.W; x++) { const i = y * P.W + x; if (P.owner[i] !== id || P.tone[i] >= 4 || !fn(x / S, y / S, x, y)) continue; const t = Math.max(0, Math.min(4, P.tone[i] + n)); P.tone[i] = t; const c = m.r[t]; P.rgb[i * 4] = c[0]; P.rgb[i * 4 + 1] = c[1]; P.rgb[i * 4 + 2] = c[2]; } }
function volume(P, id, cx, cy, r) { shade(P, id, (x, y, X, Y) => { const d = (x - cx) * 0.55 + (y - cy) * 0.85; return d > r + 3 || (d > r && (X + Y) % 2 === 0) || (d > r - 4 && X % 2 === 0 && Y % 2 === 0); }, 1); }
function crack(P, c) { P.dStroke(c, 0.8, 0.5, '#3e3226'); P.dStroke(c.map(p => [p[0] + 1, p[1] + 1]), 0.4, 0.3, '#e8dcc8'); }
// Moosknolle wie ein Brokkoliröschen: Hauptkugel + kleine Buckel am oberen Rand, gesprenkelt
function floret(P, m, cx, cy, r) {
  P.begin(m, { round: r * 0.7 }).ell(cx, cy, r, r * 0.86);
  for (let k = 0; k < 6; k++) { const a = Math.PI * (1.05 + k * 0.18); P.ell(cx + Math.cos(a) * r * 0.82, cy + Math.sin(a) * r * 0.72, r * 0.32, r * 0.3); }
  const id = P.end();
  P.onPiece(id, () => {
    for (let k = 0; k < 7; k++) { const a = k * 2.4, d = r * (0.25 + (k % 3) * 0.2); P.dEll(cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.8, 1.3, 1.1, k % 2 ? '#b8e07a' : '#3e7028'); }
    P.dEll(cx - r * 0.35, cy - r * 0.35, r * 0.22, r * 0.15, '#d8f4a8');
  });
  return id;
}
module.exports = {
  size: 160,
  front(P, kind) {
    const st = P.mat(STONE, { line: '#221a12' }), stD = P.mat(STONED, { line: '#1a140e' }), moss = P.mat(MOSS, { line: '#16300e' }), mossD = P.mat(MOSSD, { line: '#10260a' });
    // --- hintere Moosknollen ---
    floret(P, mossD, 60, 22, 15); floret(P, mossD, 100, 22, 15);
    // --- Füsse ---
    P.begin(stD, { round: 6 }).poly(rockPts(104, 146, 16, 9, 0.2, 8)).end();
    P.begin(st, { round: 6 }).poly(rockPts(58, 147, 17, 9, 0, 8)).end();
    // --- ferner Arm (rechts) ---
    P.begin(stD, { round: 8 }).stroke([[134, 84], [144, 104]], 12, 11).end();
    const fR = P.begin(stD, { round: 7 }).poly(rockPts(146, 116, 12, 13, 0.3, 8)).end();
    P.onPiece(fR, () => { P.dStroke([[138, 112], [146, 114]], 0.6, 0.6, '#5c4e3e'); P.dStroke([[138, 118], [146, 120]], 0.6, 0.6, '#5c4e3e'); });
    // --- Körper: kantiger Findling ---
    const body = P.begin(st, { round: 26 }).poly(rockPts(80, 92, 60, 54, -0.1, 12)).end();
    volume(P, body, 80, 92, 30);
    P.onPiece(body, () => {
      // Kanten/Facetten
      P.dStroke([[22, 80], [34, 70], [40, 56]], 0.6, 0.6, '#8a7862'); P.dStroke([[118, 128], [132, 118], [138, 102]], 0.6, 0.6, '#5c4e3e');
      for (const c of [[[28, 104], [34, 110], [32, 118], [40, 124]], [[126, 72], [118, 80], [122, 88], [116, 96]], [[96, 132], [102, 126], [110, 130]], [[60, 52], [66, 58], [64, 64]]]) crack(P, c);
      for (const [x, y, r, c, h] of [[42, 128, 2.2, '#d0a060', '#f0d09a'], [120, 104, 1.8, '#b0706a', '#d8a098'], [104, 58, 1.6, '#8a98a8', '#c0ccd8'], [30, 88, 1.5, '#d0a060', '#f0d09a']]) { P.dEll(x, y, r, r * 0.8, c); P.px(x - 0.6, y - 0.6, h); }
      for (const [x, y] of [[50, 62], [112, 116], [68, 132], [130, 92], [24, 96], [90, 54]]) P.px(x, y, '#72624f');
      for (const [x, y] of [[44, 70], [100, 122], [76, 126], [36, 112]]) P.px(x, y, '#efe6d6');
    });
    // --- vordere Moosknollen (sitzen auf dem Felsen) ---
    floret(P, moss, 80, 22, 17);
    floret(P, moss, 42, 42, 15); floret(P, moss, 118, 42, 15);
    // herabhängendes Moos
    for (const [x, y, r] of [[34, 56, 4], [44, 54, 3], [118, 56, 4], [128, 60, 3], [62, 42, 3], [100, 42, 3]]) P.begin(moss, { round: 2, noShadow: true }).ell(x, y, r, r * 0.8).end();
    // --- naher Arm (links) mit Faust ---
    P.begin(st, { round: 8 }).stroke([[28, 88], [18, 108]], 13, 12).end();
    const fL = P.begin(st, { round: 7 }).poly(rockPts(16, 120, 13, 14, 0.2, 8)).end();
    P.onPiece(fL, () => { for (const y of [114, 120, 126]) P.dStroke([[8, y], [18, y + 1]], 0.6, 0.6, '#72624f'); });
    // --- Gesicht ---
    const ln = '#1e1610';
    if (kind === 'b') { P.eyeClosed(56, 90, 9, 9, { line: ln }); P.eyeClosed(94, 88, 10, 10, { line: ln }); }
    else if (kind === 'h') { P.eyeHurt(56, 90, 8, 9, { side: 1, line: ln }); P.eyeHurt(94, 88, 9, 10, { side: -1, line: ln }); }
    else {
      P.eye(56, 92, 8.5, 10, '#3a5a8a', { line: ln, lookX: -0.4, iris: 0.8 }); P.eye(94, 90, 9.5, 11, '#3a5a8a', { line: ln, lookX: -0.4, iris: 0.8 });
      P.dPoly([[44, 77], [68, 86], [68, 79], [44, 75]], '#c4b49c'); P.dPoly([[82, 84], [107, 75], [107, 73], [82, 77]], '#c4b49c');
      P.dStroke([[45, 79], [68, 88]], 0.9, 0.9, ln); P.dStroke([[82, 86], [106, 77]], 0.9, 0.9, ln);
    }
    // schwere Stein-Brauen
    P.begin(stD, { round: 3 }).poly([[38, 70], [44, 66], [70, 78], [68, 84]]).end();
    P.begin(stD, { round: 3 }).poly([[112, 64], [106, 62], [80, 76], [82, 82]]).end();
    // Mund (mürrisch, breit)
    if (kind === 'h') { P.dEll(74, 120, 9, 6, '#2a2018'); P.dEll(74, 122, 5.5, 3, '#d87a80'); P.dEll(124, 78, 3, 4, '#7ac8ff'); P.dEll(124, 76.5, 1.5, 1.5, '#e8f8ff'); }
    else { P.dStroke([[58, 124], [64, 117], [74, 114], [84, 116], [90, 122]], 1.2, 1.2, '#2a2018'); P.dStroke([[64, 118], [84, 117]], 0.4, 0.4, '#5a4a3a'); }
    P.onPiece(body, () => { P.dEll(42, 106, 5, 3, '#c09488'); P.dEll(108, 104, 5, 3, '#c09488'); });
  },
  back(P) {
    const st = P.mat(STONE, { line: '#221a12' }), stD = P.mat(STONED, { line: '#1a140e' }), moss = P.mat(MOSS, { line: '#16300e' }), mossD = P.mat(MOSSD, { line: '#10260a' });
    P.begin(stD, { round: 5 }).poly(rockPts(42, 120, 14, 7, 0, 8)).end(); P.begin(stD, { round: 5 }).poly(rockPts(86, 120, 14, 7, 0.3, 8)).end();
    for (const d of [-1, 1]) { P.begin(stD, { round: 7 }).stroke([[64 + d * 44, 70], [64 + d * 49, 88]], 10, 9).end(); P.begin(stD, { round: 6 }).poly(rockPts(64 + d * 50, 98, 10, 11, 0.2, 8)).end(); }
    const body = P.begin(st, { round: 24 }).poly(rockPts(64, 76, 52, 46, 0.15, 12)).end();
    volume(P, body, 64, 76, 26);
    P.onPiece(body, () => {
      for (const c of [[[60, 60], [66, 70], [62, 80], [70, 90]], [[66, 70], [78, 74]], [[30, 84], [36, 92], [32, 100]], [[98, 88], [92, 96], [96, 104]]]) crack(P, c);
      for (const [x, y, r, c, h] of [[40, 104, 2, '#d0a060', '#f0d09a'], [96, 70, 1.7, '#b0706a', '#d8a098'], [84, 106, 1.5, '#8a98a8', '#c0ccd8']]) { P.dEll(x, y, r, r * 0.8, c); P.px(x - 0.5, y - 0.5, h); }
      for (const [x, y] of [[48, 70], [80, 96], [26, 72], [104, 80]]) P.px(x, y, '#72624f');
      // Moosflecken
      for (const [x, y, rx, ry] of [[36, 60, 9, 6], [92, 58, 8, 5], [56, 98, 6, 4]]) { P.dEll(x, y, rx, ry, '#5e9a3a'); P.dEll(x - 1, y - 1, rx * 0.7, ry * 0.6, '#8cc456'); P.px(x - 2, y - 2, '#cceb94'); }
    });
    floret(P, mossD, 44, 30, 14); floret(P, mossD, 84, 30, 14);
    floret(P, moss, 64, 22, 15); floret(P, moss, 28, 42, 12); floret(P, moss, 100, 42, 12);
  }
};
