// FONDURO (Nr. 27, Käse/Feuer): Fonduetopf – ein glasierter Caquelon aus Terrakotta mit weissem Edelweiss-Muster, voll
// blubberndem Käse, der über den Rand tropft. Ein Käsefaden-Arm hält eine Fonduegabel mit Brotwürfel, eine zweite Gabel
// steckt im Käse. Darunter ein schmiedeeisernes Rechaud mit Brenner und Flamme, oben Dampfschwaden.
'use strict';
const CHEESE = ['#fffbe0', '#ffe27c', '#f4c854', '#d8a03a', '#a8742a'];
const POT = ['#f8b080', '#d8704a', '#b04e34', '#843424', '#5a2018'];
const IRON = ['#9a96a8', '#5e5a6c', '#3e3a4a', '#2a2634', '#1a1622'];
const FLAME = ['#fffbd0', '#ffe46a', '#ffa82e', '#f06a1e', '#b8301a'];
const BREAD = ['#fff0c8', '#f4cc84', '#dca050', '#b07430', '#7a4c1c'];
function steam(P, pts) { P.dStroke(pts, 2.2, 1, '#d8d4e8'); P.dStroke(pts.map(([x, y]) => [x - 0.6, y - 0.6]), 1.2, 0.5, '#ffffff'); }
function edelweiss(P, x, y, r) {
  for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; P.dEll(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.8, r * 0.7, r * 0.42, '#fff8f0', a); }
  P.dEll(x, y, r * 0.45, r * 0.4, '#f4d060');
}
function fork(P, steel, handle, a, b, knob) {
  P.begin(steel, { round: 1.5, noShadow: true }).stroke([a, b], 1.3, 1.3).end();
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l;
  const h0 = [b[0] - ux * 18, b[1] - uy * 18];
  P.begin(handle, { round: 2.5 }).stroke([h0, b], 2.6, 3).end();
  if (knob) P.begin(handle, { round: 2 }).ell(b[0] + ux * 2, b[1] + uy * 2, 3.4, 3.4).end();
}
module.exports = {
  size: 160,
  front(P, kind) {
    const cheese = P.mat(CHEESE, { line: '#5a3a0c', gloss: true, soft: 0.6 }), pot = P.mat(POT, { line: '#2a0c08', gloss: true, soft: 0.65 }), potL = P.mat(POT.map((c, i) => POT[Math.max(0, i - 1)]), { line: '#2a0c08', gloss: true });
    const iron = P.mat(IRON, { line: '#08060c', gloss: true }), flame = P.mat(FLAME, { line: '#6a1a08', gloss: true, soft: 0.7 }), brass = P.mat('#d8a838', { line: '#3a2408', gloss: true });
    const steel = P.mat(['#ffffff', '#dfe4ea', '#aab2bc', '#7a828e', '#525a66'], { line: '#262a32', gloss: true }), red = P.mat('#d8403a', { line: '#3a0808', gloss: true }), blue = P.mat('#3a78d8', { line: '#0a1a3a', gloss: true });
    const bread = P.mat(BREAD, { line: '#3a2008' });
    // Dampf
    steam(P, [[60, 34], [54, 26], [60, 18], [54, 10], [58, 4]]); steam(P, [[84, 36], [90, 28], [84, 20], [90, 12]]); steam(P, [[72, 30], [70, 22], [74, 14]]);
    // Rechaud: hinteres Bein, Brenner, Flamme
    P.begin(iron, { round: 2 }).stroke([[78, 126], [80, 150]], 2.4, 2.2).end();
    P.begin(brass, { round: 4 }).poly([[63, 138], [93, 138], [89, 150], [67, 150]]).ell(78, 138, 15, 3.5).end();
    P.dEll(78, 138, 11, 2.2, '#3a2408');
    // Griff des Caquelons (hinten rechts)
    const hd = P.begin(potL, { round: 4 }).stroke([[118, 80], [138, 70], [152, 62]], 6, 5).end();
    P.onPiece(hd, () => { P.dEll(146, 65, 2.4, 2, '#5a2018'); P.dStroke([[124, 75], [148, 62]], 0.6, 0.6, '#ffd0b0'); });
    // Topf
    const body = P.begin(pot, { round: 26 }).ell(76, 94, 50, 33).ell(76, 106, 40, 18).end();
    P.toneShift(body, (x, y) => y > 114, 1);
    // weisses Muster: Punktband und Edelweiss
    P.onPiece(body, () => {
      for (let i = 0; i < 15; i++) { const t = -1 + i / 7, x = 76 + t * 44, y = 112 + (1 - t * t) * 6; P.dEll(x, y, 1.3, 1.3, '#fff2e4'); }
      edelweiss(P, 42, 108, 3.4); edelweiss(P, 110, 106, 3.2);
      P.dStroke([[34, 84], [38, 76]], 1.2, 0.8, '#ffd8b8'); P.dStroke([[36, 96], [36, 90]], 1, 0.6, '#ffd8b8');
    });
    // Rand des Topfes
    P.begin(potL, { round: 4 }).ell(76, 66, 52, 12).ell(76, 64, 46, 8, 0, true).end();
    // Käse im Topf + Überlauf, der herunter tropft
    const ch = P.begin(cheese, { round: 6 }).ell(76, 64, 46, 8.5)
      .stroke([[34, 68], [32, 76], [33, 84]], 4, 3.4).stroke([[50, 72], [50, 82], [51, 88]], 3.8, 3.2).stroke([[66, 74], [66, 79]], 3.4, 3).stroke([[96, 74], [97, 84], [96, 90]], 4, 3.4).stroke([[114, 70], [116, 78]], 3.6, 3).ell(76, 72, 40, 5).end();
    P.onPiece(ch, () => {
      for (const [x, y, r] of [[56, 62, 3], [92, 63, 2.4], [74, 60, 1.8], [104, 66, 1.6], [64, 66, 1.4]]) { P.dEll(x, y, r + 0.6, r, '#d8a03a'); P.dEll(x, y - 0.4, r * 0.7, r * 0.6, '#fff4c0'); P.px(x - r * 0.3, y - r * 0.5, '#ffffff'); }
    });
    // Blase, die gerade platzt
    P.begin(cheese, { round: 4 }).ell(84, 56, 5, 4.5).end(); P.dEll(82.5, 54.5, 1.4, 1.2, '#ffffff');
    // zweite Gabel steckt im Käse (Griff blau)
    fork(P, steel, blue, [98, 62], [116, 30], true);
    // Käsefaden-Arm links mit Gabel und Brotwürfel
    const arm = P.begin(cheese, { round: 5 }).stroke([[38, 70], [26, 70], [17, 62], [14, 48]], 6.5, 4.2).stroke([[24, 72], [24, 80], [25, 84]], 2.6, 2).end();
    P.begin(cheese, { round: 4 }).ell(14, 46, 6, 5).end();
    fork(P, steel, red, [20, 56], [34, 20], false);
    P.begin(steel, { round: 1, noShadow: true }).stroke([[33, 22], [36, 12]], 0.9, 0.8).end(); P.begin(steel, { round: 1, noShadow: true }).stroke([[35, 22], [40, 13]], 0.9, 0.8).end();
    const br = P.begin(bread, { round: 4 }).poly([[30, 4], [42, 2], [46, 12], [36, 16], [28, 12]]).end();
    P.onPiece(br, () => { P.dPoly([[30, 4], [42, 2], [44, 6], [32, 8]], '#b07430'); P.dEll(36, 11, 1.2, 1, '#dca050'); P.dEll(41, 9, 1, 0.8, '#dca050'); });
    P.begin(cheese, { round: 3 }).ell(36, 14, 6, 3).stroke([[38, 15], [39, 20]], 2, 1.4).end();          // Käse am Brot
    P.begin(cheese, { round: 3 }).ell(12, 44, 4.5, 4).end();                                                // Hand
    // Flamme leckt am Topfboden
    P.begin(flame, { round: 6 }).poly([[64, 136], [62, 128], [66, 122], [70, 126], [72, 116], [77, 124], [82, 114], [86, 124], [90, 120], [92, 130], [90, 136]]).end();
    P.dPoly([[70, 136], [72, 130], [76, 124], [80, 129], [83, 124], [86, 136]], '#fff8c0');
    // Rechaud vorne: Ring und zwei Beine
    P.begin(iron, { round: 2 }).stroke([[44, 122], [36, 140], [30, 150]], 2.8, 2.4).end();
    P.begin(iron, { round: 2 }).stroke([[108, 122], [116, 140], [122, 150]], 2.8, 2.4).end();
    P.begin(iron, { round: 2 }).ell(76, 122, 36, 6).ell(76, 121, 32, 3.6, 0, true).end();
    for (const x of [30, 122]) P.begin(iron, { round: 2 }).ell(x, 151, 5, 2.4).end();
    // Gesicht auf dem Topf
    const L = '#2a0c08';
    if (kind === 'b') { P.eyeClosed(58, 96, 9, 9, { line: L }); P.eyeClosed(90, 95, 8.5, 9, { line: L }); }
    else if (kind === 'h') { P.eyeHurt(58, 96, 8, 8.5, { side: 1, line: L }); P.eyeHurt(90, 95, 7.5, 8, { side: -1, line: L }); }
    else { P.eye(58, 97, 8.5, 10, '#6a3010', { line: L, lookX: -0.5 }); P.eye(90, 96, 8, 9.5, '#6a3010', { line: L, lookX: -0.5 }); }
    P.dEll(44, 106, 5.5, 3, '#f08870'); P.dEll(104, 105, 5, 3, '#f08870');
    if (kind === 'h') { P.dEll(74, 112, 7, 5.5, '#3a0c08'); P.dEll(74, 114, 4.5, 2.6, '#f07a70'); P.dEll(128, 92, 3, 4, '#7ab8ff'); P.dEll(128, 90.5, 1.4, 1.4, '#e8f4ff'); }
    else {
      P.dPoly([[62, 106], [88, 105], [84, 114], [76, 117], [67, 114]], '#3a0c08');
      P.dPoly([[63, 106.5], [87, 105.5], [86, 108.5], [64, 109.5]], '#fff6e8');
      P.dEll(76, 114, 5, 2.4, '#f07a70');
    }
  },
  back(P) {
    const cheese = P.mat(CHEESE, { line: '#5a3a0c', gloss: true, soft: 0.6 }), pot = P.mat(POT, { line: '#2a0c08', gloss: true, soft: 0.65 }), potL = P.mat(POT.map((c, i) => POT[Math.max(0, i - 1)]), { line: '#2a0c08', gloss: true });
    const iron = P.mat(IRON, { line: '#08060c', gloss: true }), flame = P.mat(FLAME, { line: '#6a1a08', gloss: true, soft: 0.7 });
    const steel = P.mat(['#ffffff', '#dfe4ea', '#aab2bc', '#7a828e', '#525a66'], { line: '#262a32', gloss: true }), red = P.mat('#d8403a', { line: '#3a0808', gloss: true }), blue = P.mat('#3a78d8', { line: '#0a1a3a', gloss: true });
    steam(P, [[50, 24], [44, 16], [50, 8], [46, 2]]); steam(P, [[78, 26], [84, 18], [78, 10]]);
    P.begin(flame, { round: 5 }).poly([[54, 112], [52, 104], [58, 98], [62, 104], [66, 96], [70, 104], [76, 100], [78, 112]]).end();
    for (const [a, b] of [[[30, 100], [22, 120]], [[98, 100], [106, 120]]]) { P.begin(iron, { round: 2 }).stroke([a, b], 2.6, 2.2).end(); P.begin(iron, { round: 2 }).ell(b[0], b[1] + 1, 4.5, 2.2).end(); }
    const hd = P.begin(potL, { round: 4 }).stroke([[24, 64], [14, 56], [8, 48]], 5, 4.4).end();
    const body = P.begin(pot, { round: 22 }).ell(64, 72, 44, 30).ell(64, 86, 36, 16).end();
    P.toneShift(body, (x, y) => y > 92, 1);
    P.onPiece(body, () => { for (let i = 0; i < 13; i++) { const t = -1 + i / 6, x = 64 + t * 38, y = 92 + (1 - t * t) * 6; P.dEll(x, y, 1.1, 1.1, '#fff2e4'); } edelweiss(P, 64, 80, 3.4); });
    P.begin(potL, { round: 4 }).ell(64, 50, 46, 16).ell(64, 49, 41, 12, 0, true).end();
    const ch = P.begin(cheese, { round: 7 }).ell(64, 49, 41, 12.5).stroke([[30, 54], [29, 62], [30, 66]], 3.4, 3).stroke([[96, 56], [97, 64]], 3.2, 2.8).end();
    P.onPiece(ch, () => { for (const [x, y, r] of [[48, 46, 3], [76, 50, 2.6], [62, 42, 2], [88, 46, 1.6], [56, 54, 1.6]]) { P.dEll(x, y, r + 0.6, r, '#d8a03a'); P.dEll(x, y - 0.4, r * 0.7, r * 0.6, '#fff4c0'); P.px(x - r * 0.3, y - r * 0.5, '#ffffff'); } });
    fork(P, steel, red, [52, 48], [36, 18], true); fork(P, steel, blue, [76, 48], [96, 20], true);
    P.begin(iron, { round: 2 }).ell(64, 102, 32, 5).ell(64, 101, 28, 3, 0, true).end();
  }
};
