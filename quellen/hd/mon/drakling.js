// DRAKLING (Nr. 36, Drache): Jungdrache – pummeliger türkisgrüner Babydrache, grosser Kopf mit runder Schnauze, zwei
// elfenbeinfarbene Hörnchen, riesige Bernsteinaugen, gestreifter Cremebauch, Stummelflügel, Stachelschwanz.
// Sammelt glänzende Dinge: hält stolz eine Goldmünze.
'use strict';
const SKIN = ['#dcfff0', '#8ee0c2', '#46bc9c', '#288a7c', '#165656'], BELLY = ['#fffdf0', '#fff4cc', '#f8e2a0', '#d4b474', '#9a7e4e'];
const HORN = ['#ffffff', '#fff6e0', '#f2dcb0', '#c8a874', '#8a6e46'], WING = ['#eafff6', '#bff0dc', '#8ed8bc', '#5aa892', '#357468'];
const SPIKE = ['#9ae4d0', '#4cb0a0', '#2e8a86', '#1e6066', '#123c44'], GOLD = ['#fff6c8', '#fadc78', '#e4b444', '#b07a24', '#764612'];
const LINE = '#0e2a2c';
const sh = (R, k) => R.map((c, i) => R[Math.max(0, Math.min(4, i + k))]);
// Bauchstreifen (Querschuppen) auf einem Teil
const stripes = (P, id, x0, x1, y0, y1, step, col) => P.onPiece(id, () => { for (let y = y0; y <= y1; y += step) P.dStroke([[x0, y + 1], [(x0 + x1) / 2, y + 2.5], [x1, y + 1]], 0.6, 0.6, col); });
module.exports = {
  size: 160,
  front(P, kind) {
    const skin = P.mat(SKIN, { line: LINE }), skinD = P.mat(sh(SKIN, 1), { line: LINE }), belly = P.mat(BELLY, { line: '#4a3a1a' }), horn = P.mat(HORN, { line: '#3a2a14' });
    const wing = P.mat(WING, { line: LINE, soft: 0.45 }), spike = P.mat(SPIKE, { line: '#0a2228' }), gold = P.mat(GOLD, { line: '#3a2208', gloss: true });
    // Stummelflügel (hinten rechts)
    const w = P.begin(wing, { round: 6 }).poly([[106, 82], [126, 62], [146, 54], [142, 66], [150, 72], [138, 80], [144, 90], [126, 92], [112, 98]]).end();
    P.begin(skinD, { round: 3 }).stroke([[106, 84], [126, 62], [146, 54]], 3.5, 2).end();
    P.onPiece(w, () => { P.dStroke([[124, 66], [140, 78]], 0.7, 0.6, '#5aa892'); P.dStroke([[120, 72], [136, 88]], 0.7, 0.6, '#5aa892'); });
    // Schwanz mit Stacheln (hinter Körper)
    for (const [x, y, a] of [[124, 126, -0.4], [138, 124, 0.1], [146, 112, 0.6]]) P.begin(spike, { round: 3 }).poly([[x - 4, y + 2], [x + Math.sin(a) * 10, y - Math.cos(a) * 10], [x + 4, y + 2]]).end();
    const tail = P.begin(skin, { round: 7 }).stroke([[104, 132], [124, 138], [142, 128], [150, 110], [148, 100]], 11, 3).end();
    P.onPiece(tail, () => P.dStroke([[112, 140], [130, 140], [144, 130]], 1.6, 1, '#fff4cc'));
    // ferner Fuss + Bein
    P.begin(skinD, { round: 8 }).ell(104, 140, 13, 11).end(); P.begin(skinD, { round: 4 }).ell(108, 150, 12, 5).end();
    for (const x of [100, 106, 112]) P.dPoly([[x - 1.5, 151], [x + 1.5, 151], [x, 155]], '#fff6e0');
    // Rücken-Stacheln am Hinterkopf/Nacken
    for (const [x, y, a] of [[104, 72, 0.9], [110, 84, 1.3], [96, 62, 0.5]]) P.begin(spike, { round: 3 }).poly([[x - 4, y - 3], [x + Math.sin(a) * 11, y - Math.cos(a) * 11], [x + 3, y + 4]]).end();
    // Körper und Bauch
    const body = P.begin(skin, { round: 24 }).ell(84, 112, 32, 32).end();
    const bl = P.begin(belly, { round: 12 }).ell(76, 118, 21, 25).end();
    stripes(P, bl, 58, 94, 98, 138, 6, '#d4b474');
    // fernes Ärmchen
    P.begin(skinD, { round: 4 }).stroke([[106, 100], [116, 108], [118, 114]], 5.5, 4.5).end();
    for (const a of [-0.4, 0.2]) P.dPoly([[118 + Math.sin(a) * 3, 116], [119 + Math.sin(a) * 7, 121], [116 + Math.sin(a) * 3, 117]], '#fff6e0');
    // nahes Bein + Fuss mit Krallen
    P.begin(skin, { round: 10 }).ell(64, 138, 15, 12).end(); P.begin(skin, { round: 5 }).ell(58, 149, 15, 5.5).end();
    for (const x of [48, 55, 62]) P.dPoly([[x - 1.8, 150], [x + 1.8, 150], [x - 1, 155]], '#fff6e0');
    // Kopf: gross und rund, Schnauze links
    const head = P.begin(skin, { round: 26 }).ell(72, 56, 37, 31).end();
    const snout = P.begin(skin, { round: 12 }).ell(42, 70, 21, 15, -0.1).end();
    P.begin(belly, { round: 6 }).poly([[26, 76], [40, 82], [58, 84], [76, 82], [70, 90], [50, 92], [34, 86]]).end();   // heller Unterkiefer
    // Hörnchen
    P.begin(horn, { round: 4 }).stroke([[58, 30], [54, 18], [48, 10]], 5, 1.5).end();
    P.begin(horn, { round: 4 }).stroke([[88, 28], [94, 16], [102, 10]], 5, 1.5).end();
    for (const [x, y] of [[56, 24], [91, 22]]) P.dStroke([[x - 3, y], [x + 3, y - 1]], 0.5, 0.5, '#c8a874');
    // Wangen, Stirnschuppen
    P.onPiece(head, () => { P.dEll(98, 72, 6, 3.4, '#f2a0a0'); for (const [x, y] of [[74, 34], [80, 38], [68, 38]]) P.dStroke([[x - 2, y], [x, y + 1.6], [x + 2, y]], 0.5, 0.5, '#368e80'); });
    P.onPiece(snout, () => { P.dEll(36, 64, 6, 3, '#9ee6c8'); });
    // Nasenlöcher
    P.dEll(28, 66, 2, 1.4, LINE); P.dEll(38, 64, 1.8, 1.3, LINE);
    // Augen
    const E = [[58, 52, 11, 13, 1], [90, 50, 10, 12, -1]];
    if (kind === 'b') E.forEach(([x, y, rx, ry]) => P.eyeClosed(x, y, rx, ry, { line: LINE }));
    else if (kind === 'h') { E.forEach(([x, y, rx, ry, s]) => P.eyeHurt(x, y, rx - 2, ry - 2, { side: s, line: LINE })); P.dEll(112, 40, 2.8, 3.8, '#8ad0ff'); P.dEll(112, 39, 1.3, 1.5, '#e8f6ff'); }
    else E.forEach(([x, y, rx, ry]) => P.eye(x, y, rx, ry, '#e8a020', { line: LINE, lookX: -0.5, lookY: 0.1 }));
    // Maul mit kleinem Zahn
    if (kind === 'h') { P.dPoly([[30, 78], [52, 80], [48, 88], [34, 86]], '#2a0e14'); P.dEll(42, 86, 5, 2, '#e8708a'); }
    else { P.dStroke([[28, 78], [40, 81], [54, 81], [62, 77]], 1, 1, LINE); P.dPoly([[44, 81], [48, 81], [46, 85]], '#ffffff'); }
    // nahes Ärmchen mit Goldmünze (vor dem Bauch)
    P.begin(skin, { round: 4 }).stroke([[72, 100], [64, 110], [60, 118]], 6, 5).end();
    const coin = P.begin(gold, { round: 6 }).ell(46, 114, 12, 12).end();
    P.onPiece(coin, () => { P.dEll(46, 114, 8, 8, '#b07a24'); P.dEll(46.5, 114.5, 6.8, 6.8, '#e4b444'); P.dEll(44, 111, 3, 2.4, '#fadc78'); P.dStroke([[44, 109], [48, 109], [44, 114], [48, 119], [44, 119]], 0.7, 0.7, '#764612'); P.dStroke([[37, 108], [40, 105]], 0.6, 0.6, '#ffffff'); });
    for (const [x, y] of [[56, 110], [58, 116], [56, 122]]) P.begin(skin, { round: 2, noShadow: true }).ell(x, y, 3.4, 2.8).end();
    for (const [x, y, r] of [[30, 100, 4], [62, 98, 3], [36, 130, 3]]) { P.dStroke([[x - r, y], [x + r, y]], 0.5, 0.5, '#fadc78'); P.dStroke([[x, y - r], [x, y + r]], 0.5, 0.5, '#fadc78'); P.dEll(x, y, 1, 1, '#ffffff'); }
  },
  back(P) {
    const skin = P.mat(SKIN, { line: LINE }), horn = P.mat(HORN, { line: '#3a2a14' }), wing = P.mat(WING, { line: LINE, soft: 0.45 }), spike = P.mat(SPIKE, { line: '#0a2228' }), skinD = P.mat(sh(SKIN, 1), { line: LINE });
    // Schwanz zur Seite
    const tail = P.begin(skinD, { round: 6 }).stroke([[64, 108], [84, 118], [104, 112], [114, 96], [110, 88]], 9, 2.5).end();
    for (const [x, y, a] of [[90, 114, 0.2], [104, 108, 0.8], [112, 98, 1.3]]) P.begin(spike, { round: 2 }).poly([[x - 3, y], [x + Math.sin(a) * 8, y - Math.cos(a) * 8], [x + 3, y + 1]]).end();
    // Füsse
    for (const x of [44, 82]) P.begin(skinD, { round: 5 }).ell(x, 118, 11, 6).end();
    // Flügel
    for (const d of [-1, 1]) {
      const q = pts => pts.map(([a, b]) => [64 + a * d, b]);
      const w = P.begin(wing, { round: 5 }).poly(q([[14, 60], [34, 40], [54, 32], [50, 44], [58, 50], [46, 56], [52, 66], [34, 68], [20, 76]])).end();
      P.begin(skinD, { round: 3 }).stroke(q([[14, 62], [34, 40], [54, 32]]), 3, 1.8).end();
      P.onPiece(w, () => { P.dStroke(q([[32, 44], [46, 54]]), 0.6, 0.5, '#5aa892'); P.dStroke(q([[28, 50], [42, 64]]), 0.6, 0.5, '#5aa892'); });
    }
    // Ärmchen, Körper, Kopf, Hörnchen, Rückenstacheln
    for (const d of [-1, 1]) P.begin(skinD, { round: 4 }).stroke([[64 + d * 26, 84], [64 + d * 36, 92], [64 + d * 38, 98]], 5, 4).end();
    const body = P.begin(skin, { round: 24 }).ell(64, 96, 32, 26).end();
    P.onPiece(body, () => { for (const [x, y] of [[48, 88], [80, 88], [44, 102], [84, 102], [56, 110], [72, 110]]) P.dStroke([[x - 2.5, y], [x, y + 2], [x + 2.5, y]], 0.5, 0.5, '#288a7c'); });
    for (const d of [-1, 1]) P.begin(skin, { round: 5 }).ell(64 + d * 20, 66, 7, 6).end();
    const head = P.begin(skin, { round: 20 }).ell(64, 50, 27, 23).end();
    P.onPiece(head, () => { for (const [x, y] of [[54, 40], [74, 40], [64, 34], [50, 54], [78, 54]]) P.dStroke([[x - 2.5, y], [x, y + 2], [x + 2.5, y]], 0.5, 0.5, '#288a7c'); });
    P.begin(horn, { round: 3 }).stroke([[54, 32], [50, 21], [44, 14]], 4.2, 1.3).end(); P.begin(horn, { round: 3 }).stroke([[74, 32], [78, 21], [84, 14]], 4.2, 1.3).end();
    for (const [y, s] of [[44, 5], [58, 6], [70, 6], [82, 7], [94, 7], [106, 6], [116, 5]]) P.begin(spike, { round: 2 }).poly([[64 - s * 0.7, y + 3], [64, y - s], [64 + s * 0.7, y + 3]]).end();
  }
};
