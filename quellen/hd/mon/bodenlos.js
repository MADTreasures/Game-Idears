// BODENLOS (Nr. 25, Boden/Geist): Lochwesen – ein rundes Erdloch mit einem Rand aus Erdklumpen, Grasbüscheln und Steinen.
// Innen sieht man die Erdschichten mit Wurzeln, darunter tiefe Schwärze, aus der zwei glimmende Augen schauen.
// Über dem Loch schweben ein paar Kiesel (Geisterkraft).
'use strict';
const EARTH = ['#e8c098', '#b07c56', '#8a5a3e', '#62402e', '#40281e'];
const WALL = ['#8a6048', '#6e4a38', '#563828', '#40281e', '#2c1a14'];
const STONE = ['#eeeae4', '#c4bcb4', '#9a9088', '#706660', '#4c4440'];
const GRASS = ['#d8f0a0', '#9cd060', '#6aa83c', '#467a28', '#2c5018'];
// Punkt auf einer Ellipse
const on = (cx, cy, rx, ry, a) => [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
// Erdwall rund ums Loch: ein Ring (Aussenellipse mit Buckeln minus Innenellipse) -> wird wie ein Wulst schattiert
function mound(P, cx, cy, rx, ry, w, M, seed) {
  let sd = seed * 9973 + 7; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  const id = P.begin(M.earth, { round: w * 0.6 });
  P.ell(cx, cy, rx + w, ry + w * 0.85);
  for (let i = 0; i < 13; i++) { const a = (i / 13) * Math.PI * 2 + seed + rnd() * 0.3; const [x, y] = on(cx, cy, rx + w * 0.8, ry + w * 0.65, a); P.ell(x, y, w * (0.4 + rnd() * 0.3), w * (0.3 + rnd() * 0.2), a + Math.PI / 2); }
  P.ell(cx, cy + 2, rx - 2, ry - 3, 0, true);
  const piece = P.end();
  P.toneShift(piece, (x, y) => ((x - cx) / (rx + w * 0.55)) ** 2 + ((y - cy) / (ry + w * 0.5)) ** 2 > 1 && y > cy + ry * 0.3, 1);
  P.toneShift(piece, (x, y) => ((x - cx) / (rx + 3)) ** 2 + ((y - cy - 2) / (ry + 2)) ** 2 < 1 && y < cy, 1);
  P.onPiece(piece, () => { for (let i = 0; i < 140; i++) { const a = rnd() * Math.PI * 2, f = 1 + rnd() * 0.32, [x, y] = on(cx, cy, rx * f, ry * f, a); P.px(x, y, rnd() < 0.6 ? '#62402e' : '#d8a880'); } });
  return piece;
}
function clods(P, cx, cy, rx, ry, w, M, front, seed) {
  let sd = seed * 7919 + 3; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 9; i++) {
    const a = Math.PI + (i / 9) * Math.PI * 2 + rnd() * 0.3, lower = Math.sin(a) > 0; if (lower !== front) continue;
    const [x, y] = on(cx, cy, rx + w * 0.45, ry + w * 0.4, a), r = w * (0.32 + rnd() * 0.16);
    const pts = []; for (let k = 0; k < 7; k++) { const t = (k / 7) * Math.PI * 2, rr = r * (0.75 + rnd() * 0.45); pts.push([x + Math.cos(t) * rr * 1.25, y + Math.sin(t) * rr * 0.9]); }
    P.begin(M.earth, { round: r * 0.7, shadow: 3 }).poly(pts).end();
  }
}
function grass(P, x, y, M, s) {
  s = s || 1;
  for (const [dx, h, lean] of [[-4, 12, -4], [0, 16, -1], [4, 11, 3], [-1, 9, 5]]) P.begin(M.grass, { round: 2, noShadow: true }).poly([[x + dx * s - 2 * s, y], [x + dx * s + lean * s, y - h * s], [x + dx * s + 2 * s, y]]).end();
}
module.exports = {
  size: 160,
  front(P, kind) {
    const M = { earth: P.mat(EARTH, { line: '#2a160e' }), grass: P.mat(GRASS, { line: '#16300c' }) };
    const wall = P.mat(WALL, { line: '#1a0e0a', noOutline: true, soft: 0.4 }), stone = P.mat(STONE, { line: '#2a2420' }), stoneG = P.mat(['#e8e0f8', '#b8a8d8', '#8a7ab0', '#625488', '#423660'], { line: '#1e1430' });
    const cx = 80, cy = 98;
    // --- schwebende Kiesel mit Geisterschimmer ---
    for (const [x, y, r] of [[30, 22, 5], [126, 16, 6], [80, 10, 4], [146, 42, 3.5], [12, 50, 3.5]]) {
      P.begin(stoneG, { round: r }).ell(x, y, r * 1.2, r).end();
    }
    for (const [x, y] of [[44, 30], [110, 30], [62, 18], [100, 6], [138, 28]]) { P.px(x, y, '#ffffff'); for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) P.px(x + a, y + b, '#b89ce8'); }
    // --- hinterer Rand ---
    mound(P, cx, cy, 52, 35, 16, M, 0.4);
    clods(P, cx, cy, 52, 35, 16, M, false, 2);
    grass(P, 44, 58, M, 1.1); grass(P, 114, 58, M, 1.2); grass(P, 80, 52, M, 0.9);
    // --- das Loch: Schwärze und die hintere Innenwand mit Erdschichten ---
    P.dEll(cx, cy + 2, 51, 33, '#1a1016');
    P.dEll(cx, cy + 4, 44, 27, '#120a10'); P.dEll(cx, cy + 6, 36, 20, '#0a060a');
    const w = P.begin(wall, { round: 8, noShadow: true }).ell(cx, cy + 2, 51, 33).ell(cx, cy + 18, 58, 34, 0, true).end();
    P.onPiece(w, () => {
      for (const [dy, c] of [[6, '#40281e'], [12, '#2c1a14']]) P.dStroke([[cx - 50, cy - 6 + dy], [cx - 28, cy - 27 + dy], [cx, cy - 32 + dy], [cx + 28, cy - 27 + dy], [cx + 50, cy - 6 + dy]], 0.8, 0.8, c);
    });
    // Schwärze nach unten in die Wand hinein auflösen (gerastert)
    P.onPiece(w, () => { for (let y = 60; y < 100; y++) for (let x = 20; x < 140; x++) { const e = ((x - cx) / 58) ** 2 + ((y - cy - 18) / 34) ** 2; if (e < 1.18 && ((x + y) % 2 === 0)) P.px(x, y, '#1a1016'); if (e < 1.06 && ((x + y) % 2 === 1)) P.px(x, y, '#120a10'); } });
    // Wurzeln hängen von oben herein
    for (const r of [[[62, 62], [60, 72], [64, 80], [62, 88]], [[100, 60], [104, 70], [100, 78]], [[84, 58], [84, 66]]]) { P.dStroke(r, 1.2, 0.5, '#2c1a14'); P.dStroke(r.map(([x, y]) => [x - 0.6, y]), 0.6, 0.3, '#8a6048'); }
    // --- Augen in der Tiefe ---
    const ex1 = 63, ex2 = 97, ey = 106;
    if (kind === 'b') { P.eyeClosed(ex1, ey, 11, 7, { line: '#a89cc0' }); P.eyeClosed(ex2, ey - 1, 10, 7, { line: '#a89cc0' }); }
    else if (kind === 'h') {
      P.eyeHurt(ex1, ey, 9, 9, { side: 1, line: '#d8cce8' }); P.eyeHurt(ex2, ey - 1, 8, 8.5, { side: -1, line: '#d8cce8' });
      P.dEll(80, 124, 5, 4, '#d8cce8'); P.dEll(80, 124.5, 3.6, 2.8, '#3a1a2a');
    } else {
      P.eye(ex1, ey, 11, 11, '#f0b030', { line: '#060408', lookX: -0.6, lookY: 0.2 }); P.eye(ex2, ey - 1, 10, 10.5, '#f0b030', { line: '#060408', lookX: -0.6, lookY: 0.2 });
      // halb geschlossene, lauernde Lider
      P.dPoly([[ex1 - 14, ey - 15], [ex1 + 14, ey - 15], [ex1 + 13, ey - 4], [ex1 - 13, ey - 6]], '#0a060a'); P.dPoly([[ex2 - 13, ey - 16], [ex2 + 13, ey - 16], [ex2 + 12, ey - 6], [ex2 - 12, ey - 4]], '#0a060a');
      P.dStroke([[ex1 - 12, ey - 6], [ex1 + 12, ey - 4]], 1, 1, '#060408'); P.dStroke([[ex2 - 11, ey - 4], [ex2 + 11, ey - 6]], 1, 1, '#060408');
    }
    // --- vorderer Rand ---
    clods(P, cx, cy, 52, 35, 16, M, true, 2);
    for (const [x, y, rx, ry] of [[24, 120, 7, 5], [118, 140, 8, 5.5], [70, 146, 6, 4], [140, 112, 5, 4]]) { const id = P.begin(stone, { round: 5 }).ell(x, y, rx, ry).end(); P.onPiece(id, () => P.dStroke([[x - rx * 0.4, y - ry * 0.2], [x + rx * 0.2, y + ry * 0.3]], 0.5, 0.5, '#706660')); }
    grass(P, 36, 138, M, 1); grass(P, 104, 146, M, 1.1); grass(P, 142, 124, M, 0.9); grass(P, 16, 108, M, 0.9);
    // kleiner Pilz am Rand
    P.begin(P.mat('#f4ead8', { line: '#4a3a2a' }), { round: 2 }).stroke([[132, 138], [132, 130]], 1.8, 1.6).end();
    const cap = P.begin(P.mat('#d8584a', { line: '#3a0e0a' }), { round: 4 }).ell(132, 128, 6.5, 4).ell(132, 131, 6.5, 2, 0, true).end();
    P.onPiece(cap, () => { P.dEll(130, 126.5, 1.2, 0.9, '#fff4e8'); P.dEll(134.5, 127.5, 0.9, 0.7, '#fff4e8'); });
  },
  back(P) {
    const M = { earth: P.mat(EARTH, { line: '#2a160e' }), grass: P.mat(GRASS, { line: '#16300c' }) };
    const wall = P.mat(WALL, { line: '#1a0e0a', noOutline: true, soft: 0.4 }), stone = P.mat(STONE, { line: '#2a2420' }), stoneG = P.mat(['#e8e0f8', '#b8a8d8', '#8a7ab0', '#625488', '#423660'], { line: '#1e1430' });
    const cx = 64, cy = 74;
    for (const [x, y, r] of [[20, 14, 4], [104, 10, 4.5], [64, 6, 3]]) { P.begin(stoneG, { round: r }).ell(x, y, r * 1.2, r).end(); }
    mound(P, cx, cy, 42, 31, 13, M, 1.3); clods(P, cx, cy, 42, 31, 13, M, false, 5);
    grass(P, 34, 40, M, 0.9); grass(P, 94, 38, M, 1);
    P.dEll(cx, cy + 2, 41, 29, '#1a1016'); P.dEll(cx, cy + 4, 34, 23, '#120a10'); P.dEll(cx, cy + 6, 26, 16, '#0a060a');
    const w = P.begin(wall, { round: 6, noShadow: true }).ell(cx, cy + 2, 41, 29).ell(cx, cy + 18, 48, 32, 0, true).end();
    P.onPiece(w, () => {
      P.dStroke([[cx - 38, cy - 4], [cx - 20, cy - 19], [cx, cy - 23], [cx + 20, cy - 19], [cx + 38, cy - 4]], 0.7, 0.7, '#40281e');
      for (let y = 40; y < 80; y++) for (let x = 14; x < 114; x++) { const e = ((x - cx) / 48) ** 2 + ((y - cy - 18) / 32) ** 2; if (e < 1.2 && ((x + y) % 2 === 0)) P.px(x, y, '#1a1016'); if (e < 1.07 && ((x + y) % 2 === 1)) P.px(x, y, '#120a10'); }
    });
    for (const r of [[[50, 46], [48, 56], [52, 62]], [[80, 44], [83, 54]]]) P.dStroke(r, 1, 0.4, '#2c1a14');
    // zwei schwache Glanzpunkte tief unten
    P.dEll(56, 84, 1.4, 1, '#f0b030'); P.dEll(72, 84, 1.3, 1, '#f0b030');
    clods(P, cx, cy, 42, 31, 13, M, true, 5);
    for (const [x, y, rx, ry] of [[20, 96, 6, 4], [96, 112, 6, 4.5]]) P.begin(stone, { round: 4 }).ell(x, y, rx, ry).end();
    grass(P, 30, 112, M, 0.9); grass(P, 108, 98, M, 0.9);
  }
};
