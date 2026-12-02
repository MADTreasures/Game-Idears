// GRABATOR (Nr. 13, Boden/Gestein): Steindachs – Entwicklung von Buddler. Wuchtiger Dachs mit Dachsmaske, Schultern voller
// Steinplatten (mit Rissen und Moos), langen Elfenbeinkrallen bis zum Boden, hellem Bauch und grimmigem Blick.
'use strict';
const FUR = ['#c8b096', '#a48a6c', '#86705a', '#5e4e40', '#3c3028'], FURD = ['#8a7460', '#6e5a4a', '#56463a', '#3e322a', '#2a221c'];
const CREAM = ['#ffffff', '#f8f0e4', '#e8dac6', '#c4b098', '#94806a'], MASK = ['#7a6a5e', '#4e443c', '#3a322c', '#2a2420', '#1a1614'];
const STONE = ['#eceae4', '#bcb6aa', '#968e80', '#6c6458', '#463f38'], STONE2 = ['#dcd8cc', '#a8a294', '#827a6c', '#5c5448', '#3a342e'];
const CLAW = ['#ffffff', '#fffaee', '#eee2c6', '#c0ae8c', '#7e6c50'];
// Steinplatte mit Riss und Moos
const JIT = [1, 0.86, 1.04, 0.92, 1.06, 0.84, 1.02, 0.9, 1.05];
function stone(P, m, cx, cy, rx, ry, rot, crack, moss) {
  const pts = [], n = 9; for (let k = 0; k < n; k++) { const a = rot + k * Math.PI * 2 / n + 0.3, j = JIT[(k + Math.round(cx)) % n]; pts.push([cx + Math.cos(a) * rx * j, cy + Math.sin(a) * ry * j]); }
  const id = P.begin(m, { round: Math.min(rx, ry) * 0.35 }).poly(pts).end();
  P.onPiece(id, () => {
    const c0 = [cx + rx * 0.1, cy + ry * 0.05];
    P.dPoly([c0, ...pts.slice(0, 3).map(([x, y]) => [x - (x - cx) * 0.12, y - (y - cy) * 0.12])], m.r[3]);
    P.dPoly([c0, ...pts.slice(4, 8).map(([x, y]) => [x - (x - cx) * 0.16, y - (y - cy) * 0.16])], m.r[1]);
    P.dStroke([c0, [pts[3][0] - (pts[3][0] - cx) * 0.15, pts[3][1] - (pts[3][1] - cy) * 0.15]], 0.5, 0.5, m.r[2]);
    if (crack) { P.dStroke(crack, 0.8, 0.5, '#3a342e'); P.dStroke(crack.map(p => [p[0] + 0.8, p[1] + 0.8]), 0.4, 0.3, '#d8d4c8'); }
    if (moss) for (const [x, y, r] of moss) { P.dEll(x, y, r, r * 0.7, '#5a8a3a'); P.dEll(x - r * 0.25, y - r * 0.25, r * 0.55, r * 0.4, '#8ab85a'); }
  });
  return id;
}
module.exports = {
  size: 160,
  front(P, kind) {
    const fur = P.mat(FUR, { line: '#1e1610' }), furD = P.mat(FURD, { line: '#140e0a' }), cream = P.mat(CREAM, { line: '#4a3a2a' });
    const mask = P.mat(MASK, { line: '#0e0a08' }), st = P.mat(STONE, { line: '#221e1a' }), st2 = P.mat(STONE2, { line: '#1e1a16' }), claw = P.mat(CLAW, { line: '#4a3a22', gloss: true });
    // --- Beine (kurz, kräftig) ---
    for (const x of [62, 100]) { P.begin(furD, { round: 8 }).ell(x, 140, 14, 12).end(); }
    // --- Rumpf ---
    const body = P.begin(fur, { round: 30 }).ell(80, 104, 44, 40).end();
    P.onPiece(body, () => { for (const [a, b] of [[[46, 96], [50, 102]], [[112, 96], [108, 102]], [[50, 120], [54, 126]], [[110, 120], [106, 126]]]) P.dStroke([a, b], 0.8, 0.5, '#5e4e40'); });
    const belly = P.begin(cream, { round: 18 }).ell(80, 118, 28, 27).end();
    P.onPiece(belly, () => { for (const [a, b] of [[[70, 104], [73, 108]], [[86, 108], [89, 112]], [[74, 124], [77, 128]], [[90, 126], [92, 130]], [[64, 118], [66, 122]]]) P.dStroke([a, b], 0.6, 0.4, '#c4b098'); });
    // Füsse mit Krallen
    for (const x of [58, 102]) { P.begin(furD, { round: 6 }).ell(x, 148, 13, 6).end(); for (let i = -1; i <= 1; i++) P.begin(claw, { round: 2, noShadow: true }).poly([[x + i * 7 - 2.2, 150], [x + i * 7 + 2.2, 150], [x + i * 7 - 1, 156]]).end(); }
    // --- Arme bis zum Boden, riesige Krallenpranken ---
    for (const d of [-1, 1]) {
      const sx = 80 + d * 40;
      const arm = P.begin(fur, { round: 12 }).stroke([[sx, 76], [sx + d * 10, 104], [sx + d * 10, 128]], 15, 12).ell(sx + d * 4, 88, 16, 18, d * 0.2).end();
      P.onPiece(arm, () => { for (const [y, o] of [[96, 2], [108, -2], [118, 3]]) P.dStroke([[sx + d * (6 + o), y], [sx + d * (9 + o), y + 6]], 0.7, 0.4, '#5e4e40'); });
      P.begin(furD, { round: 9 }).ell(sx + d * 10, 134, 15, 10).end();
      for (let i = 0; i < 4; i++) { const bx = sx + d * 10 - 11 + i * 7.3; P.begin(claw, { round: 3, shadow: 2 }).poly([[bx - 3, 136], [bx + 3, 136], [bx + 1.4 - d * 0.5, 150], [bx - 1 - d * 1.5, 154], [bx - 2.8, 146]]).end(); }
    }
    // --- Steinplatten auf den Schultern ---
    stone(P, st2, 26, 76, 15, 13, 0.4, [[20, 70], [26, 76], [24, 82]], null);
    stone(P, st2, 134, 76, 15, 13, -0.4, [[138, 70], [132, 76], [136, 82]], null);
    stone(P, st, 36, 58, 24, 18, -0.3, [[26, 52], [34, 58], [32, 66], [40, 70]], [[46, 46, 4], [52, 52, 2.5]]);
    stone(P, st, 124, 56, 24, 18, 0.3, [[134, 50], [126, 56], [128, 64], [120, 68]], [[112, 44, 4], [106, 50, 2.5]]);
    stone(P, st, 52, 44, 13, 10, -0.2, [[48, 40], [54, 46]], null);
    stone(P, st, 108, 42, 13, 10, 0.2, [[112, 38], [106, 44]], [[104, 36, 2.5]]);
    // --- Kopf mit Dachsmaske ---
    for (const d of [-1, 1]) { P.begin(furD, { round: 5 }).ell(78 + d * 25, 44, 8, 7).end(); P.dEll(78 + d * 25, 45, 4, 3.5, '#c8a898'); }
    const head = P.begin(cream, { round: 18 }).ell(78, 66, 31, 27).end();
    // dunkle Maskenstreifen (durch die Augen nach hinten)
    P.onPiece(head, () => {
      for (const d of [-1, 1]) { const X = (x) => 78 + d * (x - 78);
        P.dPoly([[X(73), 74], [X(66), 76], [X(56), 66], [X(52), 50], [X(54), 38], [X(64), 36], [X(68), 52]].map(p => p), '#342c26');
        P.dPoly([[X(70), 70], [X(66), 72], [X(58), 62], [X(56), 48], [X(60), 40], [X(64), 42], [X(66), 54]], '#4a4038'); }
    });
    P.toneShift(head, (x, y) => y > 84, 1);
    // Schnauze
    const muz = P.begin(cream, { round: 9 }).ell(78, 80, 15, 11).end();
    P.dEll(78, 74, 6, 4.5, '#2a2020'); P.dEll(76, 72.5, 2.2, 1.3, '#8a7a7a'); P.dEll(75.5, 75, 1, 1, '#120c0c'); P.dEll(80.5, 75, 1, 1, '#120c0c');
    // Augen (streng, mit Brauen)
    const ln = '#0e0a08';
    if (kind === 'b') { P.eyeClosed(64, 62, 6, 6, { line: '#f8f0e4' }); P.eyeClosed(93, 62, 6, 6, { line: '#f8f0e4' }); }
    else if (kind === 'h') { P.eyeHurt(64, 62, 5.5, 6, { side: 1, line: '#f8f0e4' }); P.eyeHurt(93, 62, 5.5, 6, { side: -1, line: '#f8f0e4' }); }
    else { P.eye(64, 63, 6, 6.5, '#d89a2a', { line: ln, lookX: -0.4, iris: 0.86 }); P.eye(93, 63, 6, 6.5, '#d89a2a', { line: ln, lookX: -0.4, iris: 0.86 }); }
    if (kind !== 'b') { P.dStroke([[56, 52], [70, 57]], 1.6, 1.2, '#f8f0e4'); P.dStroke([[101, 52], [87, 57]], 1.6, 1.2, '#f8f0e4'); }
    // Maul
    if (kind === 'h') { P.dEll(78, 87, 6, 4, '#2a1414'); P.dEll(78, 88, 3.5, 2, '#d86a70'); P.dEll(112, 74, 3, 4, '#7ac8ff'); P.dEll(112, 72.5, 1.5, 1.5, '#e8f8ff'); }
    else { P.dStroke([[78, 79], [78, 83]], 0.6, 0.6, '#4a3a2a'); P.dStroke([[70, 85], [74, 87], [78, 85], [82, 87], [86, 85]], 0.8, 0.8, '#2a2020'); P.dPoly([[73, 86], [74.5, 89], [76, 86.5]], '#ffffff'); P.dPoly([[80, 86.5], [81.5, 89], [83, 86]], '#ffffff'); }
  },
  back(P) {
    const fur = P.mat(FUR, { line: '#1e1610' }), furD = P.mat(FURD, { line: '#140e0a' }), cream = P.mat(CREAM, { line: '#4a3a2a' });
    const st = P.mat(STONE, { line: '#221e1a' }), st2 = P.mat(STONE2, { line: '#1e1a16' }), claw = P.mat(CLAW, { line: '#4a3a22', gloss: true });
    for (const x of [44, 84]) P.begin(furD, { round: 6 }).ell(x, 118, 13, 7).end();
    // Arme mit Krallen
    for (const d of [-1, 1]) {
      const sx = 64 + d * 38;
      P.begin(fur, { round: 10 }).stroke([[sx, 66], [sx + d * 6, 96], [sx + d * 8, 108]], 13, 10).end();
      P.begin(furD, { round: 7 }).ell(sx + d * 8, 112, 12, 8).end();
      for (let i = 0; i < 3; i++) { const bx = sx + d * 8 - 7 + i * 7; P.begin(claw, { round: 2, shadow: 2 }).poly([[bx - 2.6, 114], [bx + 2.6, 114], [bx, 125]]).end(); }
    }
    // Rücken mit hellem Rückenstreif
    const body = P.begin(fur, { round: 28 }).ell(64, 82, 38, 38).end();
    P.onPiece(body, () => {
      P.dPoly([[55, 48], [73, 48], [70, 112], [64, 118], [58, 112]], '#d8c8b0'); P.dPoly([[58, 48], [70, 48], [68, 108], [64, 112], [60, 108]], '#e8dcc8');
      for (let y = 56; y < 110; y += 9) { P.dStroke([[60, y], [62, y + 4]], 0.6, 0.4, '#b8a488'); P.dStroke([[68, y + 4], [66, y + 8]], 0.6, 0.4, '#b8a488'); }
      for (const [a, b] of [[[40, 80], [44, 86]], [[88, 80], [84, 86]], [[42, 100], [46, 106]], [[86, 100], [82, 106]]]) P.dStroke([a, b], 0.8, 0.5, '#5e4e40');
    });
    // Steinplatten
    stone(P, st2, 18, 66, 13, 12, 0.4, [[14, 62], [20, 68]], null);
    stone(P, st2, 110, 66, 13, 12, -0.4, [[114, 62], [108, 68]], null);
    stone(P, st, 30, 50, 22, 17, -0.3, [[20, 44], [28, 50], [26, 58], [34, 62]], [[40, 40, 3.5]]);
    stone(P, st, 98, 50, 22, 17, 0.3, [[108, 44], [100, 50], [102, 58], [94, 62]], [[88, 40, 3.5]]);
    // Hinterkopf mit Streifen
    for (const d of [-1, 1]) P.begin(furD, { round: 5 }).ell(64 + d * 20, 28, 7, 6).end();
    const head = P.begin(cream, { round: 14 }).ell(64, 40, 24, 18).end();
    P.onPiece(head, () => { P.dPoly([[44, 30], [54, 24], [58, 44], [52, 56], [42, 48]], '#3a322c'); P.dPoly([[84, 30], [74, 24], [70, 44], [76, 56], [86, 48]], '#3a322c'); });
  }
};
