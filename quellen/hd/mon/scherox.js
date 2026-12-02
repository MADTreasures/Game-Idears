// SCHEROX (Nr. 45, Kampf/Wasser): Krabbenkönig – Entwicklung von Zwickel: wuchtiger dunkelroter Krabbenpanzer mit Stacheln
// und Kampfnarben, goldene Krone mit Edelsteinen, riesige offene Scheren mit Sägezähnen (die weissen Bandagen sind geblieben),
// grimmige Augen mit schweren Brauen, Zahnreihen-Grinsen, kräftige Stachelbeine. Wirkt wie ein Endgegner.
'use strict';
const SHELL = ['#ffbea2', '#f08064', '#dc543c', '#a2342e', '#681c24'], CLAW = ['#ffa48a', '#e8664e', '#c43e2e', '#8a2228', '#52101a'];
const BELLY = ['#fff2e4', '#ffdcc0', '#f4bc94', '#d08c6a', '#9a5a44'], WRAP = ['#ffffff', '#f6f2ec', '#e4dcd0', '#b8ac9c', '#857a6c'];
const GOLD = ['#fff6c8', '#fadc78', '#e4b444', '#b07a24', '#764612'], LINE = '#2a0608';
const sh = (R, k) => R.map((c, i) => R[Math.max(0, Math.min(4, i + k))]);
function leg(P, m, pts, r) {
  P.begin(m, { round: 3, shadow: 2 }).stroke(pts.slice(0, 2), r, r * 0.85).end();
  const lo = P.begin(m, { round: 3, shadow: 2 }).stroke(pts.slice(1), r * 0.85, 1.2).end();
  const [a, b] = pts.slice(1, 3); P.dPoly([[a[0] - 2, a[1] - 2], [a[0] + (a[0] < 80 ? -5 : 5), a[1] - 6], [a[0] + 2, a[1] - 1]], '#f08064');   // Gelenkstachel
  return lo;
}
// Riesenschere: dicker Ballen + Scherenkopf, aus dem ein Schlitz ausgeschnitten ist (zwei gebogene Finger, Spitzen fast
// zusammen), Gelenklinie am beweglichen Finger, Sägezähne am Schlitz, Glanz, Narben. dir = +1: beweglicher Finger rechts
function claw(P, m, x, y, s, dir) {
  const q = pts => pts.map(([a, b]) => [x + a * s * dir, y + b * s]);
  const E = (cx, cy, rx, ry, rot, er) => { const [p] = q([[cx, cy]]); P.ell(p[0], p[1], rx * s, ry * s, (rot || 0) * dir, er); };
  P.begin(m, { round: 15 * s });
  E(0, 4, 21, 25, 0.1); E(-1, -26, 17, 27, 0.08);
  E(4, -34, 6.5, 13, 0.25, true); P.poly(q([[1, -42], [9, -42], [6, -58], [1, -58]]), true);
  const id = P.end();
  const T = q([[3, -22]])[0];
  P.onPiece(id, () => {
    P.dStroke(q([[8, -20], [16, -14], [20, -16]]), 0.8, 0.8, '#52101a');                                              // Gelenk des beweglichen Fingers
    P.dEll(...q([[-9, -12]])[0], 6 * s, 12 * s, '#e8664e', dir * 0.2); P.dEll(...q([[-11, -16]])[0], 2.4 * s, 6 * s, '#ffc0a8', dir * 0.2);
    P.dEll(...q([[-6, -38]])[0], 2.5 * s, 5 * s, '#ffb49c', dir * 0.3);
    for (const [a, b] of [[6, 6], [12, -2], [-2, 16], [10, 14], [-12, 8]]) P.dEll(...q([[a, b]])[0], 1.4 * s, 1.2 * s, '#8a2228');
    P.dStroke(q([[-14, 12], [-6, 8], [-10, 2]]), 0.6, 0.6, '#ffc8b4');
  });
  // Sägezähne entlang des Schlitzes (links fester, rechts beweglicher Finger)
  for (const b of [-26, -32, -38, -44]) { P.dPoly(q([[-2.4, b - 2], [2, b - 0.5], [-2.4, b + 2]]), '#fff0e4'); P.dPoly(q([[10.6, b - 1], [6.4, b + 0.6], [10.6, b + 3]]), '#fff0e4'); }
  return id;
}
module.exports = {
  size: 160,
  front(P, kind) {
    const shell = P.mat(SHELL, { line: LINE }), shellD = P.mat(sh(SHELL, 1), { line: LINE }), belly = P.mat(BELLY, { line: '#4a1a10' }), gold = P.mat(GOLD, { line: '#3a2208', gloss: true });
    const wrap = P.mat(WRAP, { line: '#4a3a30' }), wrapD = P.mat(sh(WRAP, 1), { line: '#4a3a30' });
    const Mn = { claw: P.mat(CLAW, { line: LINE }) }, Mf = { claw: P.mat(sh(CLAW, 1), { line: LINE }) };
    const L = '#1a0406';
    // Beine: dick, mit Gelenkstacheln
    for (const p of [[[112, 116], [136, 106], [148, 124], [154, 144]], [[110, 126], [132, 126], [142, 140], [146, 153]], [[104, 134], [120, 140], [126, 150], [128, 155]]]) leg(P, shellD, p, 6.5);
    for (const p of [[[48, 116], [24, 106], [12, 124], [6, 144]], [[50, 126], [28, 126], [18, 140], [14, 153]], [[56, 134], [40, 140], [34, 150], [32, 155]]]) leg(P, shell, p, 7);
    // ferner Arm, Bandage, Schere (rechts)
    P.begin(shellD, { round: 6 }).stroke([[122, 100], [138, 98], [138, 90]], 9, 8).end();
    const wf = P.begin(wrapD, { round: 5 }).stroke([[138, 94], [136, 80]], 9, 8.5).end();
    P.onPiece(wf, () => { P.dStroke([[128, 88], [148, 86]], 1.5, 1.5, '#c43e2e'); P.dStroke([[130, 93], [134, 95]], 0.5, 0.5, '#b8ac9c'); });
    claw(P, Mf.claw, 134, 56, 0.95, -1);
    // naher Arm, Bandage, Riesenschere (links)
    P.begin(shell, { round: 6 }).stroke([[40, 110], [22, 106], [18, 96]], 9.5, 8.5).end();
    const wn = P.begin(wrap, { round: 5 }).stroke([[19, 100], [21, 86]], 9.5, 9).end();
    P.onPiece(wn, () => { P.dStroke([[8, 94], [30, 91]], 1.6, 1.6, '#c43e2e'); P.dStroke([[10, 99], [16, 101]], 0.5, 0.5, '#b8ac9c'); P.dStroke([[24, 86], [30, 88]], 0.5, 0.5, '#b8ac9c'); });
    // Panzer mit Stachelrand
    const body = P.begin(shell, { round: 24 }).ell(80, 110, 56, 32);
    for (let i = 0; i < 9; i++) { const a = Math.PI * (1.08 + i * 0.105), bx = 80 + Math.cos(a) * 54, by = 110 + Math.sin(a) * 30, ox = Math.cos(a) * 9, oy = Math.sin(a) * 9; P.poly([[bx - oy * 0.5, by + ox * 0.5], [bx + ox, by + oy], [bx + oy * 0.5, by - ox * 0.5]]); }
    P.end();
    P.onPiece(body, () => {
      for (const [x, y, r] of [[52, 96, 3.5], [110, 94, 4], [124, 110, 3], [40, 112, 3], [98, 86, 2.5], [62, 86, 2.5]]) { P.dEll(x, y, r, r * 0.75, '#f08064'); P.dEll(x - r * 0.3, y - r * 0.25, r * 0.45, r * 0.35, '#ffbea2'); }
      // Kampfnarben
      P.dStroke([[108, 104], [120, 118]], 0.7, 0.7, '#ffd0bc'); P.dStroke([[116, 104], [110, 116]], 0.7, 0.7, '#ffd0bc'); P.dStroke([[40, 98], [50, 104], [46, 110]], 0.7, 0.7, '#ffd0bc');
      for (const [x, y] of [[60, 122], [74, 128], [90, 128], [104, 122], [118, 126], [128, 98], [36, 124]]) P.dEll(x, y, 1.3, 1.1, '#8a2228');
    });
    P.toneShift(body, (x, y) => y > 128 || x > 126, 1);
    // Krone (gold, fünf Zacken, Edelsteine, Perlen)
    const crown = P.begin(gold, { round: 4 }).poly([[60, 74], [62, 56], [68, 64], [72, 46], [78, 60], [82, 40], [86, 60], [92, 46], [96, 64], [102, 56], [104, 74]]).end();
    P.begin(gold, { round: 3, noShadow: true }).ell(82, 72, 23, 5).end();
    for (const [x, y, c] of [[70, 72, '#3a7ae0'], [82, 72, '#e02a3a'], [94, 72, '#3ac070']]) { P.dEll(x, y, 3, 2.6, '#3a2208'); P.dEll(x, y, 2.2, 1.9, c); P.dEll(x - 0.7, y - 0.7, 0.8, 0.7, '#ffffff'); }
    for (const [x, y] of [[62, 55], [72, 45], [82, 39], [92, 45], [102, 55]]) { P.dEll(x, y, 2.6, 2.6, '#3a2208'); P.dEll(x, y, 1.9, 1.9, '#fff8f0'); P.px(x - 0.6, y - 0.6, '#ffffff'); }
    P.onPiece(crown, () => P.dStroke([[84, 50], [82, 58]], 0.5, 0.5, '#b07a24'));
    // naher Riesenschere (links)
    claw(P, Mn.claw, 24, 62, 1.08, 1);
    // Augen auf kurzen Stielen
    for (const [x0, y0, x1, y1] of [[66, 92, 62, 86], [96, 92, 100, 85]]) P.begin(shell, { round: 4 }).stroke([[x0, y0], [x1, y1]], 6, 5.5).end();
    const eyeB = P.mat(['#ffffff', '#fbf4ee', '#efe2d8', '#c8b4a8', '#947c74'], { line: L });
    P.begin(eyeB, { round: 7 }).ell(60, 86, 11, 10).end(); P.begin(eyeB, { round: 7 }).ell(102, 84, 10, 9.5).end();
    const E = [[60, 87, 8.5, 7.5, 1], [102, 85, 7.8, 7, -1]];
    if (kind === 'b') E.forEach(([x, y, rx, ry]) => { P.dEll(x, y, rx + 1.6, ry + 1.6, '#c84a36'); P.dEll(x - 2, y - 2, rx * 0.6, ry * 0.4, '#f08064'); P.eyeClosed(x, y, rx, ry, { line: L }); });
    else if (kind === 'h') { E.forEach(([x, y, rx, ry, s]) => P.eyeHurt(x, y, rx - 1, ry - 1, { side: s, line: L })); P.dEll(120, 66, 2.8, 3.8, '#8ad0ff'); P.dEll(120, 65, 1.3, 1.5, '#e8f6ff'); }
    else E.forEach(([x, y, rx, ry, s]) => { P.eye(x, y, rx, ry, '#e8a020', { line: L, lookX: -0.5, iris: 0.7 }); const i = x + s * rx * 1.25, o = x - s * rx * 1.25; P.dPoly([[o, y - ry - 1.5], [i, y - ry - 1.5], [i, y - ry * 0.05], [o, y - ry * 0.75]], '#dc543c'); P.dStroke([[o, y - ry * 0.75], [i, y - ry * 0.05]], 1.1, 1.1, L); });
    // schwere Brauen (V-förmig)
    P.dPoly([[46, 73], [72, 82], [71, 86], [46, 77]], L); P.dPoly([[90, 81], [116, 72], [116, 76], [91, 85]], L);
    // Zahnreihen-Maul
    if (kind === 'h') { P.dPoly([[64, 106], [98, 106], [94, 120], [68, 120]], '#3a0408'); P.dEll(81, 117, 10, 3, '#e06070'); for (let x = 66; x < 98; x += 5) P.dPoly([[x, 106], [x + 4, 106], [x + 2, 110]], '#ffffff'); }
    else {
      P.dPoly([[60, 106], [102, 105], [98, 118], [64, 118]], '#3a0408');
      for (let x = 62; x < 100; x += 5) { P.dPoly([[x, 106], [x + 4.4, 106], [x + 2.2, 112]], '#fffaf0'); P.dPoly([[x + 1, 118], [x + 5, 118], [x + 3, 112.5]], '#efe2d8'); }
    }
  },
  back(P) {
    const shell = P.mat(SHELL, { line: LINE }), shellD = P.mat(sh(SHELL, 1), { line: LINE }), gold = P.mat(GOLD, { line: '#3a2208', gloss: true }), wrap = P.mat(WRAP, { line: '#4a3a30' });
    const clawM = P.mat(CLAW, { line: LINE });
    for (const p of [[[40, 96], [18, 88], [8, 104], [4, 120]], [[42, 104], [22, 106], [14, 118], [12, 125]], [[48, 110], [34, 116], [28, 124], [28, 126]]]) leg(P, shellD, p, 5.2);
    for (const p of [[[88, 96], [110, 88], [120, 104], [124, 120]], [[86, 104], [106, 106], [114, 118], [116, 125]], [[80, 110], [94, 116], [100, 124], [100, 126]]]) leg(P, shellD, p, 5.2);
    // Arme, Bandagen, Scheren
    for (const d of [-1, 1]) {
      const x = 64 + d * 46;
      P.begin(shell, { round: 5 }).stroke([[64 + d * 30, 88], [x, 76], [x, 66]], 7, 6.5).end();
      const w = P.begin(wrap, { round: 4 }).stroke([[x, 70], [x, 60]], 7.5, 7).end(); P.onPiece(w, () => P.dStroke([[x - 8, 65], [x + 8, 64]], 1.2, 1.2, '#c43e2e'));
      claw(P, clawM, x, 48, 0.8, -d);
    }
    // Augenstiele von hinten
    for (const x of [52, 76]) { P.begin(shell, { round: 4 }).stroke([[x, 66], [x, 58]], 4.5, 4).end(); P.begin(shellD, { round: 6 }).ell(x, 54, 8, 7).end(); }
    // Panzer von hinten mit Stacheln, Krone dahinter-oben
    const crown = P.begin(gold, { round: 3 }).poly([[48, 70], [50, 50], [56, 58], [59, 40], [64, 52], [69, 40], [72, 58], [78, 50], [80, 70]]).end();
    P.begin(gold, { round: 3, noShadow: true }).ell(64, 64, 16, 4).end();
    for (const [x, y] of [[50, 49], [59, 39], [69, 39], [78, 49]]) { P.dEll(x, y, 2, 2, '#3a2208'); P.dEll(x, y, 1.4, 1.4, '#fff8f0'); }
    const body = P.begin(shell, { round: 22 }).ell(64, 92, 46, 28);
    for (let i = 0; i < 9; i++) { const a = Math.PI * (1.08 + i * 0.105), bx = 64 + Math.cos(a) * 44, by = 92 + Math.sin(a) * 26, ox = Math.cos(a) * 8, oy = Math.sin(a) * 8; P.poly([[bx - oy * 0.5, by + ox * 0.5], [bx + ox, by + oy], [bx + oy * 0.5, by - ox * 0.5]]); }
    P.end();
    P.onPiece(body, () => {
      P.dStroke([[64, 70], [64, 118]], 0.8, 0.8, '#a2342e'); P.dStroke([[38, 84], [50, 90], [52, 106]], 0.7, 0.7, '#a2342e'); P.dStroke([[90, 84], [78, 90], [76, 106]], 0.7, 0.7, '#a2342e');
      for (const [x, y, r] of [[50, 78, 4], [78, 78, 4], [40, 100, 3], [88, 100, 3], [64, 96, 3.5]]) { P.dEll(x, y, r, r * 0.75, '#f08064'); P.dEll(x - r * 0.3, y - r * 0.25, r * 0.45, r * 0.35, '#ffbea2'); }
      P.dStroke([[82, 88], [92, 98]], 0.6, 0.6, '#ffd0bc'); P.dStroke([[90, 88], [84, 98]], 0.6, 0.6, '#ffd0bc');
    });
    P.toneShift(body, (x, y) => y > 108, 1);
  }
};
