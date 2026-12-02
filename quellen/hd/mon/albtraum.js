// ALBTRAUM (Nr. 50, Psycho/Geist): Traumwolke – Entwicklung von Kissi: dunkles, oben aufgerissenes Kissen, aus dem eine
// finstere Traumwolke quillt (mit glühenden Augenpaaren, Mondsichel, Sternen), Füllwatte am Riss, böse leuchtende Augen,
// aufgeplatzte Naht als Zickzack-Maul mit Kreuzstichen, Flicken, ausgefranste Zipfel, herumfliegende Federn.
'use strict';
const PIL = ['#e2b6cc', '#b8869e', '#8e5e7e', '#66405e', '#42263e'], CLOUD = ['#8c7cc4', '#5e4e9a', '#40327a', '#2c225a', '#1a1238'];
const FLUFF = ['#ffffff', '#f8f6ff', '#e6e0f4', '#bcb2d8', '#8a80aa'], PATCH = ['#d8f0e8', '#a8d4c4', '#78b0a0', '#52887c', '#325c56'];
const LINE = '#140a1e';
const hexRGB = h => [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)];
function pillowPts(cx, cy, a, b, n) { const p = []; for (let i = 0; i < 64; i++) { const t = i / 64 * Math.PI * 2, c = Math.cos(t), s = Math.sin(t); p.push([cx + a * Math.sign(c) * Math.abs(c) ** (2 / n), cy + b * Math.sign(s) * Math.abs(s) ** (2 / n)]); } return p; }
// ausgefranster Zipfel: zwei Spitzen
function tuft(P, m, x, y, a, l) { const dx = Math.cos(a), dy = Math.sin(a), nx = -dy, ny = dx; P.begin(m, { round: 3, shadow: 2 }).poly([[x + nx * 9, y + ny * 9], [x + dx * l + nx * 4, y + dy * l + ny * 4], [x + dx * l * 0.6, y + dy * l * 0.6], [x + dx * l * 0.9 - nx * 5, y + dy * l * 0.9 - ny * 5], [x - nx * 9, y - ny * 9], [x - dx * 4, y - dy * 4]]).end(); }
function feather(P, x, y, a, l) { const c = Math.cos(a), s = Math.sin(a); P.dEll(x, y, l, l * 0.32, '#3a2e6a', a); P.dEll(x, y, l - 0.8, l * 0.32 - 0.8, '#f4f0ff', a); P.dStroke([[x - c * l, y - s * l], [x + c * l * 0.8, y + s * l * 0.8]], 0.45, 0.45, '#b4a8d8'); }
// Wolke: eine dunkle Gesamtform (mit Kontur) + weiche Bausche ohne Kontur davor + Ranken
function cloud(P, puffs, front, wisps) {
  const back = P.mat(CLOUD.map((c, i) => CLOUD[Math.min(4, i + 1)]), { line: LINE, soft: 0.6 }), soft = P.mat(CLOUD, { line: LINE, soft: 0.6, noOutline: true });
  for (const [pts, r] of wisps) P.begin(back, { round: 3 }).stroke(pts, r, 1).end();
  P.begin(back, { round: 18 }); for (const [x, y, r] of puffs) P.ell(x, y, r, r * 0.9); P.end();
  for (const [x, y, r] of front) P.begin(soft, { round: r * 0.85, shadow: 3 }).ell(x, y, r, r * 0.85).end();
}
function star(P, x, y, r, c) { P.dPoly([[x, y - r], [x + r * 0.3, y - r * 0.3], [x + r, y], [x + r * 0.3, y + r * 0.3], [x, y + r], [x - r * 0.3, y + r * 0.3], [x - r, y], [x - r * 0.3, y - r * 0.3]], c); }
// böses Auge: oben schräg zur Mitte abgeschnitten, blass-gelb leuchtend, rote Iris
function angryEye(P, cx, cy, rx, ry, dir, line) {
  const shape = k => { const p = [[cx - dir * (rx + k), cy - ry * 0.75 - k], [cx + dir * (rx + k), cy - ry * 0.05 - k * 0.6]]; for (let i = 1; i < 16; i++) { const t = i / 16 * Math.PI; p.push([cx + dir * Math.cos(t) * (rx + k), cy - ry * 0.05 + Math.sin(t) * (ry + k) * 0.95 - (1 - Math.cos(t)) * 0.35 * ry]); } return p; };
  P.dPoly(shape(1.8), line); P.dPoly(shape(0), '#fff8c8');
  P.dEll(cx - dir * 1, cy + ry * 0.2, rx * 0.46, ry * 0.5, '#c02040'); P.dEll(cx - dir * 1, cy + ry * 0.34, rx * 0.3, ry * 0.26, '#ff6a6a'); P.dEll(cx - dir * 1, cy + ry * 0.2, rx * 0.2, ry * 0.3, line);
  P.dEll(cx - dir * 1 - rx * 0.18, cy + ry * 0.02, 1.2, 1.2, '#ffffff');
}
module.exports = {
  size: 160,
  front(P, kind) {
    const pil = P.mat(PIL, { line: LINE }), pilD = P.mat(PIL.map((c, i) => PIL[Math.min(4, i + 1)]), { line: LINE }), fluff = P.mat(FLUFF, { line: '#4a4270' }), patch = P.mat(PATCH, { line: '#14302c' });
    const cl = [P.mat(CLOUD.map((c, i) => CLOUD[Math.min(4, i + 1)]), { line: LINE, soft: 0.6 }), P.mat(CLOUD, { line: LINE, soft: 0.6 })];
    // Traumwolke
    cloud(P, [[48, 36, 22], [108, 34, 22], [78, 26, 23], [22, 60, 18], [138, 58, 18], [14, 78, 10], [148, 78, 10], [62, 48, 24], [100, 46, 24], [80, 58, 26]],
      [[50, 40, 15], [104, 38, 15], [78, 30, 14], [28, 62, 11], [132, 60, 11], [78, 56, 16]],
      [[[[13, 70], [6, 60], [9, 48], [17, 50]], 3.6], [[[147, 70], [154, 58], [151, 46], [143, 50]], 3.6]]);
    // Wirbel, Sterne, Mondsichel und glühende Augenpaare in der Wolke
    P.dStroke([[34, 50], [40, 44], [48, 46], [46, 52], [40, 50]], 0.7, 0.7, '#8c7cc4'); P.dStroke([[112, 36], [120, 30], [128, 34], [124, 40], [118, 37]], 0.7, 0.7, '#8c7cc4');
    for (const [x, y, r] of [[30, 32, 2.8], [132, 20, 3.2], [96, 16, 2.4], [16, 56, 2.2], [146, 46, 2.4]]) star(P, x, y, r, '#f8e890');
    P.dEll(62, 22, 6, 6, '#f8e890'); P.dEll(65, 20, 5, 5, '#40327a');
    for (const [x, y] of [[86, 40], [120, 54], [32, 68], [46, 26]]) { P.dEll(x, y, 3.2, 1.9, '#ffe04a', 0.25); P.dEll(x + 8, y - 1, 3.2, 1.9, '#ffe04a', -0.25); P.dEll(x + 0.5, y + 0.3, 1.1, 1.1, '#c02040'); P.dEll(x + 8.5, y - 0.7, 1.1, 1.1, '#c02040'); }
    // Zipfel (ausgefranst)
    const CX = 80, CY = 112, A = 66, B = 40, N = 3.4, K = Math.SQRT1_2 ** (2 / N);
    tuft(P, pilD, CX + A * K - 4, CY - B * K + 4, -0.65, 18); tuft(P, pilD, CX + A * K - 4, CY + B * K - 4, 0.65, 16);
    tuft(P, pil, CX - A * K + 4, CY - B * K + 4, -2.5, 18); tuft(P, pil, CX - A * K + 4, CY + B * K - 4, 2.5, 16);
    // Kissen mit aufgerissener Oberkante (Zickzack ausgeschnitten)
    const tear = [[14, 60]]; for (let x = 18; x <= 146; x += 8) tear.push([x, 76 + ((x / 8) % 2 ? 8 : 0) + Math.sin(x * 0.7) * 2]); tear.push([146, 60]);
    const body = P.begin(pil, { round: 26 }).poly(pillowPts(CX, CY, A, B, N)).poly(tear, true).end();
    P.toneShift(body, (x, y) => y > 142 || x > 138, 1);
    // Füllwatte am Riss
    for (const [x, y, r] of [[30, 80, 6], [46, 84, 5], [66, 80, 6.5], [92, 82, 5.5], [112, 80, 6], [130, 84, 5], [20, 86, 4]]) P.begin(fluff, { round: 4, shadow: 2 }).ell(x, y, r, r * 0.8).ell(x + r * 0.7, y - r * 0.4, r * 0.6, r * 0.5).end();
    // Flicken unten rechts mit Stichen
    const pt = P.begin(patch, { round: 4 }).poly([[112, 120], [134, 116], [138, 138], [116, 142]]).end();
    P.onPiece(pt, () => { for (let k = 0; k < 4; k++) P.dStroke([[116 + k * 5, 118 - k], [117 + k * 5, 141 - k]], 0.4, 0.4, '#52887c'); });
    for (const [a, b] of [[[110, 124], [114, 122]], [[111, 132], [115, 131]], [[132, 114], [134, 118]], [[124, 116], [125, 119]], [[136, 126], [140, 126]], [[136, 134], [140, 133]], [[120, 140], [121, 144]], [[128, 139], [129, 143]]]) P.dStroke([a, b], 0.6, 0.6, '#e8e0ff');
    // Augen
    const E = [[58, 100, 10, 9, 1], [100, 98, 9.5, 8.5, -1]];
    if (kind === 'b') E.forEach(([x, y, rx, ry, d]) => P.dStroke([[x - d * rx, y - 2], [x, y + 2], [x + d * rx, y + 1]], 1.3, 1.3, LINE));
    else if (kind === 'h') { E.forEach(([x, y, rx, ry, s]) => P.eyeHurt(x, y, rx - 1.5, ry - 1, { side: s, line: LINE })); P.dEll(124, 88, 2.8, 3.8, '#8ad0ff'); P.dEll(124, 87, 1.3, 1.5, '#e8f6ff'); }
    else E.forEach(([x, y, rx, ry, d]) => angryEye(P, x, y, rx, ry, d, LINE));
    P.dPoly([[44, 86], [70, 94], [69, 98], [44, 90]], LINE); P.dPoly([[88, 93], [114, 84], [114, 88], [89, 97]], LINE);
    // Maul: aufgeplatzte Zickzack-Naht mit Kreuzstichen
    if (kind === 'h') { P.dPoly([[60, 118], [100, 116], [96, 132], [64, 132]], '#1a0e2a'); P.dEll(80, 129, 9, 3, '#c05070'); }
    else {
      const top = [], bot = []; for (let x = 52; x <= 110; x += 4) { top.push([x, 120 + (x % 8 ? 0 : 3)]); bot.push([x, 128 - (x % 8 ? 3 : 0)]); }
      P.dPoly(top.concat(bot.reverse()), '#1a0e2a');
      for (let x = 54; x < 108; x += 8) { P.dPoly([[x, 120], [x + 4, 120], [x + 2, 124.5]], '#fff8e8'); P.dPoly([[x + 4, 128], [x + 8, 128], [x + 6, 123.5]], '#e6e0f4'); }
    }
    for (const x0 of [46, 112]) { P.dStroke([[x0 - 3, 120], [x0 + 3, 128]], 0.6, 0.6, '#e8e0ff'); P.dStroke([[x0 + 3, 120], [x0 - 3, 128]], 0.6, 0.6, '#e8e0ff'); }
    // Federn
    feather(P, 8, 112, -0.6, 6); feather(P, 152, 104, 0.8, 5.5); feather(P, 146, 140, -0.3, 4.5);
  },
  back(P) {
    const pil = P.mat(PIL, { line: LINE }), pilD = P.mat(PIL.map((c, i) => PIL[Math.min(4, i + 1)]), { line: LINE }), fluff = P.mat(FLUFF, { line: '#4a4270' }), patch = P.mat(PATCH, { line: '#14302c' });
    const cl = [P.mat(CLOUD.map((c, i) => CLOUD[Math.min(4, i + 1)]), { line: LINE, soft: 0.6 }), P.mat(CLOUD, { line: LINE, soft: 0.6 })];
    cloud(P, [[40, 32, 18], [88, 30, 18], [64, 24, 20], [18, 50, 15], [110, 48, 15], [12, 64, 8], [116, 64, 8], [50, 42, 20], [80, 40, 20], [64, 50, 22]],
      [[42, 34, 12], [86, 32, 12], [64, 28, 12], [64, 50, 14], [22, 52, 9], [106, 50, 9]],
      [[[[11, 58], [5, 48], [7, 38], [14, 40]], 3], [[[117, 58], [123, 48], [121, 38], [114, 40]], 3]]);
    for (const [x, y, r] of [[24, 26, 2.4], [106, 18, 2.6], [76, 12, 2]]) star(P, x, y, r, '#f8e890');
    P.dStroke([[30, 42], [36, 36], [44, 38], [42, 44], [36, 42]], 0.6, 0.6, '#8c7cc4'); P.dStroke([[90, 32], [96, 26], [104, 30], [100, 36], [95, 33]], 0.6, 0.6, '#8c7cc4');
    const CX = 64, CY = 92, A = 54, B = 32, N = 3.4, K = Math.SQRT1_2 ** (2 / N);
    tuft(P, pilD, CX - A * K + 4, CY - B * K + 4, -2.5, 15); tuft(P, pilD, CX + A * K - 4, CY - B * K + 4, -0.65, 15); tuft(P, pil, CX - A * K + 4, CY + B * K - 4, 2.5, 14); tuft(P, pil, CX + A * K - 4, CY + B * K - 4, 0.65, 14);
    const tear = [[10, 50]]; for (let x = 14; x <= 116; x += 7) tear.push([x, 64 + ((x / 7) % 2 ? 7 : 0)]); tear.push([118, 50]);
    const body = P.begin(pil, { round: 22 }).poly(pillowPts(CX, CY, A, B, N)).poly(tear, true).end();
    P.toneShift(body, (x, y) => y > 116, 1);
    for (const [x, y, r] of [[24, 68, 5], [42, 70, 4.5], [62, 68, 5.5], [84, 70, 4.5], [102, 68, 5]]) P.begin(fluff, { round: 4, shadow: 2 }).ell(x, y, r, r * 0.8).ell(x + r * 0.7, y - r * 0.4, r * 0.6, r * 0.5).end();
    const pt = P.begin(patch, { round: 3 }).poly([[24, 92], [42, 90], [44, 108], [26, 110]]).end();
    P.onPiece(pt, () => { for (let k = 0; k < 3; k++) P.dStroke([[28 + k * 5, 91], [29 + k * 5, 109]], 0.35, 0.35, '#52887c'); });
    for (const [a, b] of [[[22, 96], [26, 95]], [[23, 104], [27, 103]], [[42, 94], [46, 94]], [[43, 102], [47, 102]]]) P.dStroke([a, b], 0.5, 0.5, '#e8e0ff');
    P.onPiece(body, () => { P.dStroke([[52, 112], [104, 112]], 0.7, 0.7, '#30265a'); for (let x = 54; x < 104; x += 3) P.dStroke([[x, 111], [x, 113.5]], 0.35, 0.35, '#9686cc'); });
    feather(P, 6, 96, -0.6, 4.5); feather(P, 122, 86, 0.8, 4);
  }
};
