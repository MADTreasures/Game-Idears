// SCHMIERAX (Nr. 67, Gift/Wasser): Sprayer – aus Kleckso entwickelt: grosser, triefender Farbklecks in Violett mit blauen
// Farbspritzern, reckt eine Spraydose in die Höhe (Sprühnebel), grosse Pinselspitze auf dem Kopf, breites Zahngrinsen.
'use strict';
const PUR = ['#cc94ec', '#9450c0', '#7638a0', '#52267a', '#341454'], PURD = ['#9450c0', '#7638a0', '#602e8c', '#421e68', '#280e42'];
const BLUE = ['#c0e0ff', '#7ab4f2', '#4a8ad8', '#2e62aa', '#1c3e7a'], BRISTLE = ['#fffaf0', '#f6ead6', '#e2ccaa', '#b89a74', '#86684a'];
const METAL = ['#ffffff', '#e4e6f0', '#b8bccc', '#8288a0', '#545a72'], RED = ['#ffc0b0', '#f47a68', '#d84a40', '#a02c2c', '#681a20'];
function recolor(P, id, fn, ramp) {
  const { hex } = require('../hdpaint.js'), R = ramp.map(hex), W = P.W, S = P.s;
  for (let y = 1; y < P.H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const i = y * W + x; if (P.owner[i] !== id || !fn(x / S, y / S)) continue;
    if (P.owner[i - 1] !== id || P.owner[i + 1] !== id || P.owner[i - W] !== id || P.owner[i + W] !== id) continue;
    const c = R[P.tone[i]]; P.rgb[i * 4] = c[0]; P.rgb[i * 4 + 1] = c[1]; P.rgb[i * 4 + 2] = c[2];
  }
}
// Farbklecks-Maske: Kreis mit Ausbuchtungen und Tropfen
function splat(x, y, r, k) { const lobes = [0, 1, 2, 3, 4].map(i => { const a = i * 1.3 + k, d = r * (0.7 + ((i * 7 + k * 3) % 5) * 0.08); return [x + Math.cos(a) * d, y + Math.sin(a) * d, r * 0.38]; }); return (px, py) => (px - x) ** 2 + (py - y) ** 2 < r * r * 0.7 || lobes.some(([lx, ly, lr]) => (px - lx) ** 2 + (py - ly) ** 2 < lr * lr) || (Math.abs(px - x - r * 0.2) < r * 0.22 && py > y && py < y + r * 1.8); }
function shine(P, list) { for (const [x, y, rx, ry, a] of list) { P.dEll(x, y, rx, ry, '#ecc8ff', a == null ? -0.5 : a); P.dEll(x - rx * 0.2, y - ry * 0.2, rx * 0.55, ry * 0.5, '#ffffff', a == null ? -0.5 : a); } }
// Pinselspitze wie bei Kleckso (grösser)
function brush(P, x, y, s, M) {
  P.begin(M.bristle, { round: 6 * s }).poly([[x - 12 * s, y], [x - 10 * s, y - 14 * s], [x - 4 * s, y - 26 * s], [x + 4 * s, y - 32 * s], [x + 9 * s, y - 24 * s], [x + 12 * s, y - 10 * s], [x + 12 * s, y]]).end();
  for (const k of [-6, -1, 4, 8]) P.dStroke([[x + k * s, y - 1], [x + k * s * 0.6 + 2 * s, y - 22 * s]], 0.5, 0.35, '#b89a74');
  P.begin(M.ink, { round: 4 * s }).poly([[x - 6 * s, y - 22 * s], [x - 2 * s, y - 30 * s], [x + 4 * s, y - 33 * s]]).stroke([[x + 4 * s, y - 32 * s], [x + 10 * s, y - 36 * s], [x + 16 * s, y - 34 * s], [x + 17 * s, y - 29 * s], [x + 13 * s, y - 27 * s]], 3.6 * s, 1.6 * s).poly([[x - 6 * s, y - 22 * s], [x + 8 * s, y - 26 * s], [x + 9 * s, y - 20 * s], [x + 2 * s, y - 18 * s]]).end();
  P.begin(M.ferrule, { round: 4 * s }).ell(x, y + 3 * s, 14 * s, 4 * s).poly([[x - 14 * s, y + 3 * s], [x - 13 * s, y - 4 * s], [x + 13 * s, y - 4 * s], [x + 14 * s, y + 3 * s]]).ell(x, y - 4 * s, 13 * s, 3 * s).end();
  P.dStroke([[x - 13 * s, y - 1 * s], [x + 13 * s, y - 1 * s]], 0.5, 0.5, '#8288a0'); P.dStroke([[x - 9 * s, y - 3 * s], [x - 9 * s, y + 4 * s]], 0.8, 0.8, '#ffffff');
}
// Spraydose (senkrecht, Mitte x, Unterkante y)
function can(P, x, y, h, r, M) {
  P.begin(M.label, { round: r * 0.9 }).poly([[x - r, y - h], [x + r, y - h], [x + r, y], [x - r, y]]).ell(x, y, r, r * 0.35).end();
  P.begin(M.metal, { round: r * 0.8 }).ell(x, y - h, r, r * 0.35).poly([[x - r, y - h], [x - r * 0.8, y - h - r * 0.7], [x + r * 0.8, y - h - r * 0.7], [x + r, y - h]]).end();
  P.begin(M.cap, { round: 3 }).poly([[x - r * 0.4, y - h - r * 0.6], [x - r * 0.4, y - h - r * 1.3], [x + r * 0.3, y - h - r * 1.3], [x + r * 0.3, y - h - r * 0.6]]).end();
  P.dEll(x - r * 0.45, y - h - r * 1.0, 0.9, 0.9, '#1a0c10');
  P.dStroke([[x - r, y - h * 0.62], [x + r, y - h * 0.62]], 1.2, 1.2, '#f4f4ff'); P.dStroke([[x - r, y - h * 0.3], [x + r, y - h * 0.3]], 0.7, 0.7, '#1c3e7a');
  P.dPoly([[x - r * 0.2, y - h * 0.55], [x + r * 0.5, y - h * 0.5], [x, y - h * 0.4]], '#f4f4ff');
}
module.exports = {
  size: 160,
  front(P, kind) {
    const pur = P.mat(PUR, { line: '#1a0a2a', gloss: true, soft: 0.6 }), purD = P.mat(PURD, { line: '#14081e', gloss: true, soft: 0.6 });
    const M = { bristle: P.mat(BRISTLE, { line: '#4a3420' }), ink: P.mat(BLUE, { line: '#0e1c40', gloss: true }), ferrule: P.mat(METAL, { line: '#2a2e40', gloss: true }), metal: P.mat(METAL, { line: '#2a2e40', gloss: true }), label: P.mat(BLUE, { line: '#0e1c40', gloss: true, soft: 0.5 }), cap: P.mat(RED, { line: '#3a0c10', gloss: true }) };
    // Pfütze
    P.begin(purD, { round: 3, noShadow: true }).ell(86, 150, 58, 6).ell(34, 151, 10, 4).ell(140, 149, 10, 4).end();
    // Sprühnebel aus der Dose (hinter allem)
    for (const [x, y, r] of [[16, 18, 4.5], [10, 26, 3.2], [22, 11, 2.8], [11, 12, 2], [8, 20, 1.6], [17, 28, 1.8], [26, 18, 1.5]]) { P.dEll(x, y, r + 0.6, r + 0.6, '#5a8ac8'); P.dEll(x, y, r, r, '#a8d0f8'); P.dEll(x - r * 0.25, y - r * 0.25, r * 0.55, r * 0.55, '#e8f4ff'); }
    // Körper: grosser triefender Klecks mit Armen (ein Teil)
    P.begin(pur, { round: 30 }).ell(86, 100, 48, 40);
    for (const [x, y, rx, ry] of [[44, 92, 14, 14], [128, 90, 14, 14], [50, 124, 16, 12], [124, 122, 16, 12], [70, 66, 18, 12], [108, 64, 16, 12], [140, 110, 8, 8]]) P.ell(x, y, rx, ry);
    for (const [x, l, r] of [[56, 22, 7], [78, 24, 8], [102, 22, 8], [124, 16, 6], [140, 12, 4]]) P.stroke([[x, 126], [x, 126 + l]], r, r * 0.85);
    P.stroke([[134, 96], [146, 112], [144, 128]], 9, 7).ell(144, 130, 8, 7);                     // rechter Arm, hängt herab
    P.stroke([[52, 88], [40, 72], [36, 62]], 11, 8);                                                // linker Arm, gereckt
    const body = P.end();
    P.toneShift(body, (x, y) => y > 130, 1);
    // blaue Farbspritzer auf dem Körper (folgen der Wölbung)
    for (const [x, y, r, k] of [[120, 74, 7, 0.3], [58, 126, 6, 1.1], [98, 132, 4, 2], [136, 110, 4, 0.7], [40, 96, 4, 2.6]]) recolor(P, body, splat(x, y, r, k), BLUE);
    shine(P, [[56, 76, 5, 3], [74, 62, 6, 3], [44, 86, 3, 2], [56, 118, 3, 2], [58, 136, 1.6, 3, 0], [80, 138, 1.6, 3, 0], [104, 136, 1.5, 2.5, 0], [34, 64, 2.4, 1.6]]);
    // Spraydose in der linken Hand
    can(P, 34, 62, 30, 9.5, M);
    P.begin(pur, { round: 6 }).ell(36, 56, 12, 9).end();
    for (const dx of [-7, -1, 5]) P.dStroke([[36 + dx, 51], [36 + dx, 59]], 0.7, 0.5, '#341454');
    shine(P, [[31, 52, 2.5, 1.4]]);
    // Pinselspitze
    brush(P, 92, 58, 1.15, M);
    // Spritzer in der Luft
    for (const [x, y, r] of [[152, 70, 2.6], [150, 84, 1.6], [10, 120, 2.2], [16, 104, 1.5]]) { P.dEll(x, y, r + 0.8, r + 0.8, '#1a0a2a'); P.dEll(x, y, r, r, '#8442ac'); P.dEll(x - r * 0.3, y - r * 0.35, r * 0.4, r * 0.35, '#ecc8ff'); }
    // Gesicht
    const L = '#14081e';
    if (kind === 'b') { P.eyeClosed(68, 92, 11, 10, { line: '#fff0ff' }); P.eyeClosed(106, 90, 10, 9, { line: '#fff0ff' }); }
    else if (kind === 'h') { P.eyeHurt(68, 92, 10, 9, { side: 1, line: '#fff0ff' }); P.eyeHurt(106, 90, 9, 8, { side: -1, line: '#fff0ff' }); }
    else { P.eye(68, 92, 11, 10, '#e8c030', { line: L, lookX: -0.7, iris: 0.6 }); P.eye(106, 90, 10, 9.5, '#e8c030', { line: L, lookX: -0.7, iris: 0.6 }); }
    // böse Augenbrauen
    P.dStroke([[52, 78], [64, 80], [78, 88]], 2.4, 1.6, '#1a0a2a'); P.dStroke([[96, 86], [108, 78], [120, 76]], 2.4, 1.6, '#1a0a2a');
    if (kind === 'h') {
      P.dEll(86, 120, 14, 9, '#14081e'); P.dEll(86, 123, 8, 4, '#e86a9a'); P.dPoly([[74, 113], [98, 113], [96, 116.5], [76, 116.5]], '#f4f0ff');
      P.dPoly([[138, 60], [135, 67], [141, 67]], '#8ad0ff'); P.dEll(138, 68, 3, 3.2, '#8ad0ff'); P.dEll(138, 67.5, 2.1, 2.3, '#d8f0ff');
    } else {
      P.dPoly([[58, 110], [118, 106], [110, 124], [90, 130], [70, 126]], '#14081e');
      P.dPoly([[62, 111], [115, 107.5], [112, 113], [64, 116]], '#f6f2ff');
      for (const x of [70, 78, 86, 94, 102, 110]) P.dPoly([[x - 3, 115.5 - (x - 62) * 0.06], [x + 3, 115 - (x - 62) * 0.06], [x, 119 - (x - 62) * 0.06]], '#f6f2ff');
      for (const x of [68, 76, 84, 92, 100, 108]) P.dStroke([[x, 110.5 - (x - 62) * 0.07], [x, 115 - (x - 62) * 0.07]], 0.5, 0.5, '#a898c8');
      P.dEll(90, 125, 8, 3, '#c84a8a');
    }
  },
  back(P) {
    const pur = P.mat(PUR, { line: '#1a0a2a', gloss: true, soft: 0.6 }), purD = P.mat(PURD, { line: '#14081e', gloss: true, soft: 0.6 });
    const M = { bristle: P.mat(BRISTLE, { line: '#4a3420' }), ink: P.mat(BLUE, { line: '#0e1c40', gloss: true }), ferrule: P.mat(METAL, { line: '#2a2e40', gloss: true }), metal: P.mat(METAL, { line: '#2a2e40', gloss: true }), label: P.mat(BLUE, { line: '#0e1c40', gloss: true, soft: 0.5 }), cap: P.mat(RED, { line: '#3a0c10', gloss: true }) };
    P.begin(purD, { round: 3, noShadow: true }).ell(64, 121, 50, 5).ell(16, 121, 8, 3).end();
    for (const [x, y, r] of [[114, 10, 3.5], [121, 16, 2.4], [106, 6, 2], [122, 7, 1.6]]) { P.dEll(x, y, r + 0.5, r + 0.5, '#5a8ac8'); P.dEll(x, y, r, r, '#a8d0f8'); P.dEll(x - r * 0.25, y - r * 0.25, r * 0.55, r * 0.55, '#e8f4ff'); }
    P.begin(pur, { round: 28 }).ell(64, 80, 44, 34);
    for (const [x, y, rx, ry] of [[24, 72, 12, 12], [104, 72, 12, 12], [30, 100, 14, 10], [98, 100, 14, 10], [48, 52, 14, 10], [80, 52, 14, 10]]) P.ell(x, y, rx, ry);
    for (const [x, l, r] of [[36, 16, 6], [54, 18, 7], [74, 18, 7], [92, 14, 6]]) P.stroke([[x, 100], [x, 100 + l]], r, r * 0.85);
    P.stroke([[96, 70], [106, 50], [108, 40]], 9, 7).stroke([[26, 80], [16, 96], [16, 106]], 8, 6).ell(16, 108, 7, 6);
    const body = P.end();
    P.toneShift(body, (x, y) => y > 104, 1);
    for (const [x, y, r, k] of [[40, 64, 6, 0.4], [80, 88, 7, 1.3], [96, 102, 4, 2.2], [50, 100, 4, 0.9]]) recolor(P, body, splat(x, y, r, k), BLUE);
    shine(P, [[36, 60, 5, 3], [50, 46, 6, 3], [24, 66, 2.5, 1.6], [30, 96, 2.5, 1.6], [38, 108, 1.4, 2.5, 0], [56, 110, 1.4, 2.5, 0]]);
    can(P, 108, 40, 22, 7, M);
    P.begin(pur, { round: 6 }).ell(108, 36, 9, 7).end();
    brush(P, 64, 46, 1, M);
  }
};
