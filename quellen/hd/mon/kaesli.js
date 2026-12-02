// KÄSLI (Nr. 26, Käse): Käsestück – ein Block Bergkäse mit Löchern, orangebrauner Rinde an der Seite, runden
// Mäuseohren aus Käse, Schnurrhaaren, :3-Mäulchen, kurzen Beinchen und einem Ringelschwanz. Leicht beleidigte Brauen.
'use strict';
const TOP = ['#fffde8', '#fff2b0', '#ffe486', '#eebc58', '#c48c34'];
const FRONT = ['#fff6c0', '#ffe27c', '#f4c854', '#d8a03a', '#a8742a'];
const RIND = ['#f8c878', '#e2a24a', '#c8842e', '#9e621e', '#6e4014'];
const LINE = '#4a2a0c';
// Käseloch: dunkle Höhlung, unten heller (Innenwand im Licht), oben dunkle Kante
function hole(P, x, y, rx, ry, deep, lite) {
  P.dEll(x, y, rx, ry, deep);
  P.dEll(x + rx * 0.12, y + ry * 0.28, rx * 0.78, ry * 0.62, lite);
  P.dEll(x - rx * 0.05, y - ry * 0.1, rx * 0.72, ry * 0.55, deep);
}
module.exports = {
  size: 160,
  front(P, kind) {
    const top = P.mat(TOP, { line: LINE, soft: 0.5 }), front = P.mat(FRONT, { line: LINE, soft: 0.5 }), rind = P.mat(RIND, { line: '#3a1e08', soft: 0.5 });
    const ear = P.mat(FRONT, { line: LINE }), earIn = P.mat(['#ffd8b0', '#f8b880', '#e89a60', '#c07040', '#8a4a28'], { line: '#5a2a10' }), leg = P.mat(RIND, { line: '#3a1e08' });
    // Ringelschwanz (hinter allem)
    P.begin(leg, { round: 2 }).stroke([[130, 118], [140, 122], [148, 116], [152, 104], [150, 92], [144, 88], [139, 92], [141, 98], [146, 97]], 2.6, 1.3).end();
    // Ohren (runde Käsescheiben mit Loch)
    for (const [x, y, r] of [[40, 34, 17], [92, 24, 17]]) {
      P.begin(ear, { round: 9 }).ell(x, y, r, r * 0.95).end();
      const id = P.begin(earIn, { round: 6, noShadow: true }).ell(x + 1.5, y + 1.5, r * 0.62, r * 0.58).end();
      P.onPiece(id, () => P.dEll(x - 2, y - 2, r * 0.3, r * 0.25, '#ffe0c0'));
    }
    // Beine (hinten an der Rindenseite, vorne zwei)
    P.begin(leg, { round: 5 }).stroke([[124, 120], [126, 136]], 7, 6.5).end();
    P.begin(leg, { round: 4 }).ell(127, 138, 9, 5).end();
    // Block: Oberseite, Seite (Rinde), Vorderseite
    const notch = (erase) => P.ell(76, 60, 7, 5.5, 0, true);
    const T = P.begin(top, { round: 7 }).poly([[16, 62], [46, 40], [136, 36], [106, 58]]); notch(); const tId = P.end();
    const S = P.begin(rind, { round: 6 }).poly([[106, 58], [136, 36], [138, 112], [108, 136]]).ell(138, 72, 4, 6, 0, true).end();
    const F = P.begin(front, { round: 7 }).poly([[16, 62], [106, 58], [108, 136], [18, 140]]); notch(); const fId = P.end();
    P.toneShift(fId, (x, y) => y > 128, 1);
    // Löcher
    P.onPiece(tId, () => { for (const [x, y, rx, ry] of [[52, 50, 7, 3], [100, 44, 5, 2.2], [76, 46, 3.5, 1.6], [118, 41, 3, 1.4]]) hole(P, x, y, rx, ry, '#c48c34', '#eebc58'); });
    let sd = 11; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
    P.onPiece(fId, () => { for (let i = 0; i < 60; i++) P.px(20 + rnd() * 84, 64 + rnd() * 72, rnd() < 0.5 ? '#e8b850' : '#fff4c0'); });
    P.onPiece(tId, () => { for (let i = 0; i < 30; i++) { const u = rnd(), v = rnd(); P.px(16 + u * 90 + v * 30, 62 - v * 22 - u * 4, rnd() < 0.5 ? '#eebc58' : '#ffffff'); } });
    P.onPiece(fId, () => { for (const [x, y, rx, ry] of [[96, 86, 6, 7], [28, 124, 5, 5], [92, 122, 4, 4], [60, 70, 3, 3], [26, 74, 2.5, 2.5]]) hole(P, x, y, rx, ry, '#a8742a', '#e0ac48'); });
    P.onPiece(S, () => {
      for (const [x, y, rx, ry] of [[120, 70, 3, 5], [126, 104, 2.5, 4], [116, 118, 2, 3]]) { P.dEll(x, y, rx, ry, '#7a4a18'); P.dEll(x + 0.6, y + ry * 0.3, rx * 0.6, ry * 0.5, '#c8842e'); }
      for (let i = 0; i < 26; i++) { const x = 110 + ((i * 37) % 26), y = 50 + ((i * 53) % 84); if (y < 58 + (x - 106) * -0.7 + 4) continue; P.px(x, y, i % 2 ? '#9e621e' : '#f0b860'); }
    });
    // Kanten-Glanz (Oberkante der Vorderseite)
    P.dStroke([[18, 63], [68, 60]], 0.6, 0.6, '#fffbe0'); P.dStroke([[85, 59], [104, 58.5]], 0.6, 0.6, '#fffbe0');
    // Vorderbeine
    for (const x of [38, 88]) { P.begin(leg, { round: 5 }).stroke([[x, 136], [x, 146]], 7.5, 7).end(); P.begin(leg, { round: 4 }).ell(x - 1, 149, 10, 5).end(); P.dStroke([[x - 4, 147], [x - 4, 151]], 0.5, 0.5, '#6e4014'); P.dStroke([[x + 1, 147], [x + 1, 151]], 0.5, 0.5, '#6e4014'); }
    // Gesicht
    const L = '#3a1e08';
    if (kind === 'b') { P.eyeClosed(42, 94, 10, 10, { line: L }); P.eyeClosed(72, 92, 9, 10, { line: L }); }
    else if (kind === 'h') { P.eyeHurt(42, 94, 9, 9, { side: 1, line: L }); P.eyeHurt(72, 92, 8, 8.5, { side: -1, line: L }); }
    else { P.eye(42, 94, 10, 11, '#7a4a1a', { line: L, lookX: -0.5 }); P.eye(72, 92, 9, 10.5, '#7a4a1a', { line: L, lookX: -0.5 }); }
    // beleidigte Brauen (innen hochgezogen)
    P.dStroke([[31, 76], [42, 78], [51, 82]], 1.1, 1.5, L); P.dStroke([[63, 80], [72, 76], [82, 74]], 1.5, 1.1, L);
    P.dEll(30, 112, 6, 3.5, '#f4a070'); P.dEll(86, 110, 5.5, 3.2, '#f4a070');      // Wangen
    // Näschen und Mund
    P.dPoly([[54, 104], [62, 104], [58, 108]], '#d0605a'); P.px(56, 104.5, '#f8a090');
    if (kind === 'h') { P.dEll(58, 116, 6, 5, '#3a1008'); P.dEll(58, 118, 4, 2.4, '#e86a6a'); P.dEll(114, 30, 3, 4, '#7ab8ff'); P.dEll(114, 28.5, 1.4, 1.4, '#e8f4ff'); }
    else { P.dStroke([[49, 113], [53, 116], [58, 113], [63, 116], [67, 113]], 0.9, 0.9, L); P.dStroke([[58, 108], [58, 113]], 0.7, 0.7, L); }
    // Schnurrhaare (ragen über den Blockrand)
    for (const [a, b] of [[[34, 106], [6, 100]], [[34, 110], [5, 110]], [[34, 114], [8, 120]], [[84, 104], [100, 100]], [[84, 108], [102, 108]]]) P.dStroke([a, b], 0.7, 0.5, '#5a3410');
  },
  back(P) {
    const top = P.mat(TOP, { line: LINE, soft: 0.5 }), front = P.mat(FRONT, { line: LINE, soft: 0.5 }), rind = P.mat(RIND, { line: '#3a1e08', soft: 0.5 });
    const ear = P.mat(FRONT, { line: LINE }), leg = P.mat(RIND, { line: '#3a1e08' });
    for (const x of [26, 92]) { P.begin(leg, { round: 4 }).stroke([[x, 108], [x, 116]], 6.5, 6).end(); P.begin(leg, { round: 4 }).ell(x, 118, 8, 4.5).end(); }
    for (const [x, y, r] of [[36, 30, 14], [88, 26, 14]]) P.begin(ear, { round: 8 }).ell(x, y, r, r * 0.95).end();
    // Oberseite, rechte Schnittfläche, Rückseite (Rinde)
    const T = P.begin(top, { round: 6 }).poly([[12, 50], [30, 34], [116, 34], [100, 50]]).end();
    P.onPiece(T, () => { for (const [x, y, rx, ry] of [[44, 42, 6, 2.6], [84, 40, 4, 1.8], [104, 38, 3, 1.3]]) hole(P, x, y, rx, ry, '#c48c34', '#eebc58'); });
    const S = P.begin(front, { round: 5 }).poly([[100, 50], [116, 34], [118, 92], [102, 110]]).end();
    P.onPiece(S, () => { for (const [x, y, rx, ry] of [[110, 64, 3, 5], [109, 90, 2.5, 4]]) hole(P, x, y, rx, ry, '#a8742a', '#e0ac48'); });
    const B = P.begin(rind, { round: 6 }).poly([[12, 50], [100, 50], [102, 110], [14, 112]]).end();
    P.onPiece(B, () => {
      for (const [x, y, rx, ry] of [[30, 70, 3, 3], [82, 96, 2.5, 2.5], [66, 64, 2, 2]]) { P.dEll(x, y, rx, ry, '#7a4a18'); P.dEll(x + 0.5, y + 0.7, rx * 0.6, ry * 0.5, '#c8842e'); }
      for (let i = 0; i < 40; i++) P.px(16 + ((i * 37) % 84), 54 + ((i * 53) % 54), i % 2 ? '#9e621e' : '#f0b860');
    });
    P.toneShift(B, (x, y) => y > 102, 1);
    P.begin(leg, { round: 2 }).stroke([[36, 98], [22, 102], [10, 96], [6, 84], [10, 76], [16, 76], [17, 82], [13, 84]], 2.8, 1.4).end();
  }
};
