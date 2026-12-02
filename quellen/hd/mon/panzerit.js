// PANZERIT (Nr. 16, Käfer): Panzertier – Entwicklung von Krabbli. Hochglänzender, gewölbter Segmentpanzer (wie poliert),
// darunter sechs gegliederte Beinchen; vorn ein mintfarbener Kopf mit grossen Augen, gebogenem Horn und Fühlern mit Kugelspitzen.
'use strict';
const SHELL = ['#bff4e2', '#4cc09e', '#2c9a84', '#1a6c66', '#0e4448'], PLATE = ['#c4f8e6', '#48b496', '#26887a', '#185e5c', '#0c3c40'];
const FACE = ['#f4fff8', '#c8f2e0', '#9ee0c8', '#68b8a0', '#428a7a'], LEG = ['#5aa098', '#3a7c78', '#1e6a6a', '#144a4c', '#0c3032'];
const BALL = ['#fffbe0', '#ffe88a', '#f8c83a', '#d0901e', '#9a6010'];
module.exports = {
  size: 160,
  front(P, kind) {
    const shell = P.mat(SHELL, { line: '#0a1c1c', soft: 0.72 }), plate = P.mat(PLATE, { line: '#0a1c1c', gloss: true, soft: 0.65 }), face = P.mat(FACE, { line: '#0e2a28' });
    const leg = P.mat(LEG, { line: '#061414' }), legD = P.mat(LEG.map((c, i) => LEG[Math.min(4, i + 1)]), { line: '#041010' }), under = P.mat('#2a7a72', { line: '#061414' }), ball = P.mat(BALL, { line: '#5a3a08', gloss: true });
    const horn = P.mat(SHELL, { line: '#0a1c1c', gloss: true });
    // --- ferne Beine ---
    for (const [x, d] of [[84, -1], [108, 0], [130, 1]]) P.begin(legD, { round: 3 }).stroke([[x, 118], [x + 4 + d * 4, 132], [x + 2 + d * 6, 146]], 4.5, 3).end();
    // --- Unterseite ---
    P.begin(under, { round: 8 }).ell(98, 122, 46, 14).end();
    // --- Panzer: grosse glänzende Kuppel aus Segmentplatten ---
    const dome = P.begin(shell, { round: 36 }).ell(100, 80, 55, 52).end();
    P.onPiece(dome, () => {
      for (const x0 of [66, 84, 102, 120, 138]) { const u = (x0 - 100) / 55, top = 80 - 52 * Math.sqrt(1 - u * u), pts = []; for (let k = 0; k <= 12; k++) { const v = k / 12; pts.push([x0 + (x0 - 100) * 0.12 * Math.sin(Math.PI * v) - 4 * v, top + (124 - top) * v]); } P.dStroke(pts, 1.1, 1.1, '#0e4648'); P.dStroke(pts.map(p => [p[0] + 1.6, p[1] + 0.5]), 0.6, 0.6, '#7adcbc'); }
      // Glanzlichter wie poliert
      P.dEll(76, 46, 13, 6, '#ffffff', -0.55); P.dEll(66, 58, 4.5, 2.6, '#ffffff', -0.55); P.dEll(118, 38, 8, 3.5, '#c4f8e6', -0.2); P.dEll(144, 68, 2.5, 7, '#7adcbc', 0.3);
    });
    // Panzerrand (untere Platte)
    P.begin(plate, { round: 6 }).poly([[48, 104], [70, 116], [100, 120], [130, 116], [152, 102], [154, 110], [132, 126], [100, 130], [68, 126], [48, 114]]).end();
    // --- nahe Beine: gegliedert, mit hellen Spitzen ---
    for (const [x, d] of [[72, -1], [100, 0], [126, 1]]) {
      P.begin(leg, { round: 3 }).stroke([[x, 124], [x - 2 + d * 4, 138]], 5, 4).end();
      P.begin(leg, { round: 3 }).stroke([[x - 2 + d * 4, 138], [x - 5 + d * 6, 150]], 4, 2.6).end();
      P.dEll(x - 5 + d * 6, 151, 2.4, 1.8, '#8ee0c4');
    }
    // --- Kopf vorn links mit Horn und Fühlern ---
    P.begin(face, { round: 2 }).stroke([[52, 88], [64, 74], [72, 66]], 2, 1.5).end();
    P.begin(ball, { round: 4 }).ell(73, 64, 5, 5).end();
    const hn = P.begin(horn, { round: 6 }).poly([[32, 96], [35, 72], [38, 56], [44, 42], [50, 32], [54, 28], [54, 38], [52, 56], [52, 74], [54, 96]]).end();
    P.onPiece(hn, () => { P.dStroke([[40, 82], [41, 62], [48, 40]], 0.8, 0.5, '#ffffff'); });
    const head = P.begin(face, { round: 18 }).ell(42, 108, 30, 26).end();
    P.toneShift(head, (x, y) => Math.hypot(x - 36, y - 100) > 29, 1);
    P.begin(face, { round: 2 }).stroke([[28, 88], [20, 72], [14, 62]], 2, 1.5).end();
    P.begin(ball, { round: 4 }).ell(13, 60, 5, 5).end();
    P.onPiece(head, () => { P.dEll(20, 124, 6, 3.6, '#f4a8b0'); P.dEll(66, 122, 6, 3.6, '#f4a8b0'); });
    // Augen
    if (kind === 'b') { P.eyeClosed(30, 108, 9.5, 10, { line: '#0a1c1c' }); P.eyeClosed(58, 106, 9.5, 10, { line: '#0a1c1c' }); }
    else if (kind === 'h') { P.eyeHurt(30, 108, 8.5, 9, { side: 1, line: '#0a1c1c' }); P.eyeHurt(58, 106, 8.5, 9, { side: -1, line: '#0a1c1c' }); P.dEll(76, 98, 2.8, 3.6, '#7ab8ff'); P.dEll(75.5, 97, 1.2, 1.2, '#e8f4ff'); }
    else {
      P.eye(30, 108, 9.5, 11.5, '#1e6a6a', { line: '#0a1c1c', lookX: -0.5 }); P.eye(58, 106, 9.5, 11.5, '#1e6a6a', { line: '#0a1c1c', lookX: -0.5 });
      P.dStroke([[21, 95], [34, 97.5]], 1.1, 0.7, '#0a1c1c'); P.dStroke([[52, 95.5], [66, 92.5]], 1.1, 0.7, '#0a1c1c');
    }
    // Mund mit kleinen Zangen
    if (kind === 'h') { P.dEll(43, 126, 5.5, 4.5, '#0e2a28'); P.dEll(43, 128, 3.4, 1.8, '#e86a7a'); }
    else P.dStroke([[37, 124], [43, 127], [49, 124]], 0.9, 0.9, '#0e2a28');
  },
  back(P) {
    const shell = P.mat(SHELL, { line: '#0a1c1c', soft: 0.72 }), plate = P.mat(PLATE, { line: '#0a1c1c', gloss: true, soft: 0.65 }), leg = P.mat(LEG, { line: '#061414' }), horn = P.mat(SHELL, { line: '#0a1c1c', gloss: true }), ball = P.mat(BALL, { line: '#5a3a08', gloss: true }), face = P.mat(FACE, { line: '#0e2a28' });
    // Horn und Fühler hinter dem Panzer
    P.begin(horn, { round: 5 }).poly([[56, 40], [60, 22], [66, 12], [70, 10], [70, 20], [70, 40]]).end();
    for (const s of [-1, 1]) { P.begin(face, { round: 2 }).stroke([[64 + s * 10, 40], [64 + s * 20, 22], [64 + s * 26, 16]], 1.8, 1.4).end(); P.begin(ball, { round: 4 }).ell(64 + s * 27, 14, 4.5, 4.5).end(); }
    // Beine seitlich
    for (const s of [-1, 1]) for (const y of [88, 98, 106]) P.begin(leg, { round: 3 }).stroke([[64 + s * 40, y], [64 + s * 50, y + 6], [64 + s * 52, y + 12]], 4, 2.6).end();
    // Panzer
    const dome = P.begin(shell, { round: 36 }).ell(64, 72, 50, 46).end();
    P.onPiece(dome, () => {
      for (const y of [44, 60, 76, 92, 106]) { const w = 50 * Math.sqrt(Math.max(0, 1 - ((y - 74) / 46) ** 2)); P.dStroke([[64 - w, y], [64 - w * 0.5, y + 4], [64, y + 5], [64 + w * 0.5, y + 4], [64 + w, y]], 1, 1, '#1a5e60'); P.dStroke([[64 - w * 0.95, y + 1.4], [64 - w * 0.5, y + 5.4], [64, y + 6.4], [64 + w * 0.5, y + 5.4], [64 + w * 0.95, y + 1.4]], 0.5, 0.5, '#8ee0c4'); }
      P.dEll(46, 46, 10, 5, '#ffffff', -0.5); P.dEll(40, 56, 3.4, 2, '#ffffff', -0.5); P.dEll(80, 40, 6, 3, '#d4fff0', -0.3);
    });
    P.begin(plate, { round: 6 }).poly([[18, 98], [40, 112], [64, 116], [88, 112], [110, 98], [112, 108], [90, 120], [64, 124], [38, 120], [16, 108]]).end();
  }
};
