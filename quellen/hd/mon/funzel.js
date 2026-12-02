// FUNZEL (Nr. 68, Feuer/Geist): Kerzlein – kleine Wachskerze, die sich vor der Dunkelheit fürchtet: Wachstropfen, flackernde
// Flamme, ängstliche grosse Augen, Stummelärmchen vor dem Mund; unten zerfliesst sie zu einem geisterhaften Schweif.
'use strict';
const WAX = ['#fffef6', '#fff6dc', '#f4e6c2', '#d8c096', '#a88e68'], WAXG = ['#f6f0ff', '#e6dcf8', '#cdbfee', '#a294d0', '#7466a8'];
const FLAME = ['#fff4a8', '#ffc444', '#ff9630', '#e85c1e', '#b03814'], CORE = ['#ffffff', '#fffef0', '#fff6c0', '#ffe27a', '#ffc23e'];
const WICK = ['#7a6a5a', '#4a3e34', '#2e2620', '#1e1812', '#100c08'];
// Kerzenkörper mit Geisterschweif (ein Teil), x0..x1 Breite, yt Oberkante, yb Ansatz des Schweifs
function candle(P, m, x0, x1, yt, yb, tail) {
  const w = x1 - x0, cx = (x0 + x1) / 2;
  P.begin(m, { round: w * 0.3 }).ell(cx, yt, w / 2, w * 0.14).poly([[x0, yt], [x1, yt], [x1 + 1, yb], [x0 - 1, yb]]);
  // welliger Geisterschweif: n weiche Zipfel, leicht nach links geschwungen
  const n = tail.n, d = tail.d, sw = w / n;
  P.poly([[x0 - 1, yb - 4], [x1 + 1, yb - 4], [x1 + 1, yb + 4], [x0 - 1, yb + 4]]);
  for (let i = 0; i < n; i++) { const a = x0 + (i + 0.5) * sw, k = i % 2 ? 0.8 : 1; P.stroke([[a, yb], [a - sw * 0.05, yb + d * 0.45 * k], [a - sw * 0.3, yb + d * 0.8 * k], [a - sw * 0.5, yb + d * k]], sw * 0.56, 2.2); }
  return P.end();
}
function drip(P, m, x, y, l, w) { P.begin(m, { round: w * 0.9, shadow: 2 }).stroke([[x, y], [x + 0.5, y + l * 0.6], [x, y + l]], w, w * 1.15).end(); }
function flame(P, M, x, y, h, w, lean) {
  const L = lean || 0;
  P.begin(M.flame, { round: w * 0.7, noShadow: true }).poly([[x - w, y], [x - w * 0.95, y - h * 0.35], [x - w * 0.5 + L * 0.3, y - h * 0.7], [x + L, y - h], [x + w * 0.45 + L * 0.5, y - h * 0.66], [x + w * 0.95, y - h * 0.32], [x + w, y]]).ell(x, y, w, w * 0.8).end();
  P.begin(M.core, { round: w * 0.4, noShadow: true }).ell(x, y - h * 0.05, w * 0.48, w * 0.5).poly([[x - w * 0.45, y - h * 0.05], [x + L * 0.5, y - h * 0.62], [x + w * 0.45, y - h * 0.05]]).end();
}
module.exports = {
  size: 160,
  front(P, kind) {
    const wax = P.mat(WAX, { line: '#5a4228', soft: 0.6 }), waxG = P.mat(WAXG, { line: '#3a2e5a', soft: 0.6 }), wick = P.mat(WICK, { line: '#0a0604' });
    const M = { flame: P.mat(FLAME, { line: '#8a2a0a', gloss: true, soft: 0.6 }), core: P.mat(CORE, { noOutline: true, gloss: true, soft: 0.4 }) };
    // Lichtschein und Funken
    for (const [x, y, r] of [[44, 24, 2.2], [114, 20, 2.6], [126, 40, 1.6], [32, 42, 1.5], [104, 8, 1.3], [58, 10, 1.2], [140, 60, 1.6], [18, 62, 1.4]]) { P.dEll(x, y, r + 1, r + 1, '#ffd27a'); P.dEll(x, y, r, r, '#fff6c8'); P.px(x, y, '#ffffff'); }
    // Kerze: Wachskörper, unten Geisterschweif (lila getönt)
    const body = candle(P, wax, 40, 120, 58, 120, { n: 4, d: 32 });
    P.toneShift(body, (x, y) => x > 108 && y > 64, 1);
    // geisterhafter Übergang: unterer Teil violett
    { const { hex } = require('../hdpaint.js'), R = WAXG.map(hex), W = P.W; for (let y = 116; y < 158; y++) for (let x = 24; x < 136; x++) { const i = y * W + x; if (P.owner[i] !== body || P.tone[i] === 4 && (P.owner[i + 1] !== body || P.owner[i + W] !== body || P.owner[i - 1] !== body)) continue; if (y < 118 + Math.sin(x * 0.35) * 2.5) continue; const c = R[P.tone[i]]; P.rgb[i * 4] = c[0]; P.rgb[i * 4 + 1] = c[1]; P.rgb[i * 4 + 2] = c[2]; } }
    // Wachsoberseite (geschmolzene Mulde)
    P.begin(wax, { round: 4, noShadow: true }).ell(80, 58, 40, 10).end();
    P.dEll(80, 59, 34, 7, '#f4e6c2'); P.dEll(80, 60.5, 27, 4.6, '#ffeec8');
    // Wachstropfen über den Rand
    for (const [x, y, l, w] of [[44, 60, 30, 4.4], [56, 65, 12, 3.4], [104, 65, 14, 3.6], [116, 60, 36, 4.4]]) drip(P, wax, x, y, l, w);
    // Wachsrillen
    P.onPiece(body, () => { for (const x of [52, 108]) P.dStroke([[x, 100], [x, 118]], 0.5, 0.5, '#e8d6b0'); });
    // Docht und Flamme
    P.begin(wick, { round: 2 }).stroke([[80, 60], [80, 52], [82, 48]], 2, 1.5).end();
    flame(P, M, 80, 50, 44, 15, 3);
    // Ärmchen ängstlich vor dem Körper
    P.begin(wax, { round: 5 }).stroke([[44, 100], [30, 106], [34, 116]], 6.5, 7).end();
    P.begin(wax, { round: 5 }).stroke([[116, 98], [130, 104], [126, 114]], 6.5, 7).end();
    // Wangen
    P.onPiece(body, () => { P.dEll(52, 108, 7, 3.6, '#f6a890'); P.dEll(108, 106, 7, 3.6, '#f6a890'); });
    // Augen: gross und ängstlich, Brauen hochgezogen
    const L = '#2a1a0c';
    if (kind === 'b') { P.eyeClosed(64, 90, 11, 11, { line: L }); P.eyeClosed(98, 88, 10, 10.5, { line: L }); }
    else if (kind === 'h') { P.eyeHurt(64, 90, 10, 10, { side: 1, line: L }); P.eyeHurt(98, 88, 9, 9.5, { side: -1, line: L }); }
    else { P.eye(64, 90, 11, 13, '#c86a20', { line: L, lookX: -0.5, lookY: 0.4, iris: 0.62 }); P.eye(98, 88, 10, 12.5, '#c86a20', { line: L, lookX: -0.5, lookY: 0.4, iris: 0.62 }); }
    // Mund: zittrige Wellenlinie
    if (kind === 'h') { P.dEll(81, 112, 6, 6.5, '#3a1a0c'); P.dEll(81, 114.5, 3.6, 2.6, '#e86a6a'); }
    else P.dStroke([[71, 112], [75, 109], [79, 112], [83, 109], [87, 112], [91, 109]], 0.9, 0.9, '#3a1a0c');
    // Angstschweiss
    { P.dPoly([[118, 76], [115, 83], [121, 83]], '#4a8ae0'); P.dEll(118, 84, 3, 3.2, '#4a8ae0'); P.dEll(118, 83.5, 2.1, 2.3, '#9ad0ff'); P.dEll(117, 82.6, 0.8, 0.8, '#ffffff'); }
  },
  back(P) {
    const wax = P.mat(WAX, { line: '#5a4228', soft: 0.6 }), wick = P.mat(WICK, { line: '#0a0604' });
    const M = { flame: P.mat(FLAME, { line: '#8a2a0a', gloss: true, soft: 0.6 }), core: P.mat(CORE, { noOutline: true, gloss: true, soft: 0.4 }) };
    for (const [x, y, r] of [[34, 20, 2], [96, 14, 2.2], [104, 34, 1.4], [26, 40, 1.4]]) { P.dEll(x, y, r + 1, r + 1, '#ffd27a'); P.dEll(x, y, r, r, '#fff6c8'); }
    const body = candle(P, wax, 30, 98, 50, 96, { n: 4, d: 26 });
    P.toneShift(body, (x, y) => x > 90 && y > 60, 1);
    { const { hex } = require('../hdpaint.js'), R = WAXG.map(hex), W = P.W; for (let y = 196; y < 254; y++) for (let x = 40; x < 210; x++) { const i = y * W + x; if (P.owner[i] !== body || P.tone[i] === 4 && (P.owner[i + 1] !== body || P.owner[i + W] !== body || P.owner[i - 1] !== body)) continue; if (y < 188 + Math.sin(x * 0.18) * 4) continue; const c = R[P.tone[i]]; P.rgb[i * 4] = c[0]; P.rgb[i * 4 + 1] = c[1]; P.rgb[i * 4 + 2] = c[2]; } }
    P.begin(wax, { round: 4, noShadow: true }).ell(64, 50, 34, 8.5).end();
    P.dEll(64, 51, 29, 5.6, '#f4e6c2'); P.dEll(64, 52, 23, 3.8, '#ffeec8');
    for (const [x, y, l, w] of [[36, 52, 24, 3.8], [50, 56, 12, 3.2], [80, 56, 26, 3.6], [94, 52, 16, 3.6]]) drip(P, wax, x, y, l, w);
    P.onPiece(body, () => { for (const x of [44, 64, 84]) P.dStroke([[x, 76], [x, 92]], 0.5, 0.5, '#e8d6b0'); });
    P.begin(wax, { round: 5 }).stroke([[32, 80], [20, 86], [20, 94]], 5.5, 6).end(); P.begin(wax, { round: 5 }).stroke([[96, 80], [108, 86], [108, 94]], 5.5, 6).end();
    P.begin(wick, { round: 2 }).stroke([[64, 52], [64, 44], [66, 40]], 1.7, 1.3).end();
    flame(P, M, 64, 42, 36, 13, 3);
  }
};
