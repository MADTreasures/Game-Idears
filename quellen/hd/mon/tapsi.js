// TAPSI (Nr. 72, Eis): Pingukind – rundes, flauschiges Pinguinküken, weisse Gesichtsmaske, Federschopf,
// rot-weiss gestreifter Strickschal, winkt mit einem Flügel.
'use strict';
const BLUE = ['#9ab4e6', '#5f80c4', '#3e5c9e', '#2c4078', '#1c2a54'], WHITE = ['#ffffff', '#fbfcff', '#e8eef8', '#bcc8de', '#8c9aba'];
const ORANGE = ['#fff0b0', '#ffc860', '#f39a2c', '#c86a1c', '#8a4210'], SCARF = ['#ffb0a0', '#f2706a', '#d8434a', '#a42a3a', '#6e1a2a'];
const SCARF2 = '#fff1dc';
// Daunen: kleine weiche Bögen
const down = (P, pts, col, r) => { for (const [x, y] of pts) P.dStroke([[x - 2.5, y - 1], [x, y + 1], [x + 2.5, y - 1]], r || 0.5, r || 0.5, col); };
module.exports = {
  size: 160,
  front(P, kind) {
    const blue = P.mat(BLUE, { line: '#0e1428' }), blueD = P.mat(BLUE.map((c, i) => BLUE[Math.min(4, i + 1)]), { line: '#0a0e20' });
    const white = P.mat(WHITE, { line: '#2a3456' }), orange = P.mat(ORANGE, { line: '#5a2608', gloss: true, soft: 0.5 }), scarf = P.mat(SCARF, { line: '#4a0e18' });
    // ferner Flügel (rechts, erhoben – winkt)
    P.begin(blueD, { round: 7 }).poly([[110, 96], [120, 84], [130, 70], [138, 60], [146, 58], [148, 66], [144, 80], [134, 96], [122, 110]]).end();
    P.dStroke([[122, 96], [132, 82], [140, 66]], 0.7, 0.5, '#5f80c4');
    // Füsse (Schwimmfüsse mit drei Zehen)
    const foot = x => P.begin(orange, { round: 4 }).ell(x, 146, 10, 5).ell(x - 8, 150, 5.5, 4).ell(x, 151.5, 5.5, 4).ell(x + 8, 150.5, 5.5, 4).end();
    foot(62); foot(100);
    for (const x of [62, 100]) { P.dStroke([[x - 4, 148], [x - 5, 152]], 0.5, 0.5, '#c86a1c'); P.dStroke([[x + 4, 148], [x + 4, 152]], 0.5, 0.5, '#c86a1c'); }
    // Körper (flauschig: kleine Daunenbuckel am Rand)
    const body = P.begin(blue).ell(82, 108, 44, 39);
    for (const [x, y] of [[40, 112], [44, 128], [122, 112], [118, 128], [56, 140], [108, 140]]) body.ell(x, y, 6, 6);
    const bodyId = body.end();
    // weisser Bauch
    const belly = P.begin(white, { round: 16 }).poly([[50, 98], [58, 94], [64, 100], [72, 94], [80, 100], [88, 94], [96, 100], [104, 96], [108, 110], [106, 128], [96, 142], [80, 146], [62, 142], [52, 130], [48, 114]]).end();
    P.onPiece(belly, () => down(P, [[62, 118], [76, 124], [90, 116], [70, 134], [86, 136], [98, 128], [58, 104], [96, 106]], '#ccd6e8'));
    P.onPiece(bodyId, () => down(P, [[112, 104], [116, 118], [108, 132], [114, 92]], '#2c4078'));
    // naher Flügel (links, hängt herab)
    P.begin(blue, { round: 7 }).poly([[50, 96], [40, 104], [30, 118], [24, 132], [28, 136], [38, 130], [50, 116], [56, 104]]).end();
    P.dStroke([[44, 106], [32, 128]], 0.6, 0.4, '#2c4078');
    // Kopf
    const head = P.begin(blue).ell(78, 58, 40, 34).end();
    // Federschopf
    P.begin(blue, { round: 5 }).stroke([[70, 30], [66, 20], [58, 14]], 5, 1.6).stroke([[78, 28], [78, 16], [84, 6]], 5.5, 1.8).stroke([[86, 30], [92, 20], [100, 18]], 4.5, 1.5).end();
    P.dStroke([[78, 24], [79, 14]], 0.5, 0.4, '#2c4078'); P.dStroke([[68, 24], [63, 18]], 0.5, 0.4, '#2c4078');
    // weisse Gesichtsmaske (Herzform)
    const mask = P.begin(white, { round: 12 }).ell(60, 60, 17, 20).ell(94, 58, 16, 19).ell(76, 74, 24, 14).end();
    P.onPiece(head, () => down(P, [[106, 40], [112, 52], [98, 32], [50, 34]], '#2c4078'));
    // Wangen
    P.onPiece(mask, () => { P.dEll(50, 76, 6, 3.5, '#f8b4bc'); P.dEll(102, 74, 5, 3, '#f8b4bc'); });
    // Augen
    if (kind === 'b') { P.eyeClosed(60, 58, 9, 10, { line: '#0e1428' }); P.eyeClosed(92, 56, 8, 9, { line: '#0e1428' }); }
    else if (kind === 'h') { P.eyeHurt(60, 58, 8, 9, { side: 1, line: '#0e1428' }); P.eyeHurt(92, 56, 7, 8, { side: -1, line: '#0e1428' }); }
    else { P.eye(60, 57, 9, 11, '#2a3a7a', { line: '#0e1428', lookX: -0.5 }); P.eye(92, 55, 8, 10, '#2a3a7a', { line: '#0e1428', lookX: -0.5 }); }
    // Schnabel
    if (kind === 'h') {
      P.begin(orange, { round: 3, noShadow: true }).poly([[64, 70], [74, 66], [82, 70], [72, 74]]).end();
      P.dEll(73, 78, 5, 3.5, '#3a1410'); P.dEll(73, 79, 3, 1.8, '#e86a7a');
      P.begin(orange, { round: 2, noShadow: true }).poly([[66, 82], [74, 81], [80, 83], [72, 86]]).end();
    } else {
      P.begin(orange, { round: 3, noShadow: true }).poly([[63, 72], [74, 67], [83, 71], [74, 80]]).end();
      P.dStroke([[66, 74], [76, 74]], 0.5, 0.5, '#c86a1c');
    }
    // Strickschal: Band um den Hals, Knoten vorne links, hängendes Ende mit Fransen
    const band = P.begin(scarf, { round: 7 }).stroke([[38, 84], [50, 92], [66, 97], [82, 98], [98, 96], [112, 90], [120, 84]], 8, 7.5).end();
    P.onPiece(band, () => { for (const x of [48, 66, 84, 102, 116]) P.dPoly([[x - 3, 86], [x + 3, 86], [x + 6, 108], [x, 108]], SCARF2); });
    P.onPiece(band, () => { for (const x of [48, 66, 84, 102, 116]) P.dStroke([[x + 4, 90], [x + 6, 104]], 0.5, 0.5, '#e0c8b0'); });
    const end = P.begin(scarf, { round: 6 }).poly([[50, 98], [62, 100], [64, 114], [62, 130], [50, 131], [48, 116]]).end();
    P.onPiece(end, () => { for (const y of [106, 120]) P.dPoly([[44, y], [68, y + 1], [68, y + 6], [44, y + 5]], SCARF2); });
    for (const x of [51, 55, 59, 62]) P.begin(scarf, { round: 1, noShadow: true }).stroke([[x, 130], [x - 0.5, 136]], 1.5, 1.1).end();
    const knot = P.begin(scarf, { round: 4 }).ell(56, 98, 7.5, 6.5, 0.3).end();                                  // Knoten
    P.onPiece(knot, () => { P.dPoly([[52, 90], [57, 90], [60, 106], [55, 106]], SCARF2); P.dStroke([[50, 97], [54, 103]], 0.5, 0.5, '#a42a3a'); });
    if (kind === 'h') { P.dEll(120, 34, 3, 4, '#7ab8ff'); P.dEll(120, 32, 1.5, 1.5, '#e8f4ff'); }
  },
  back(P) {
    const blue = P.mat(BLUE, { line: '#0e1428' }), blueD = P.mat(BLUE.map((c, i) => BLUE[Math.min(4, i + 1)]), { line: '#0a0e20' });
    const orange = P.mat(ORANGE, { line: '#5a2608', gloss: true, soft: 0.5 }), scarf = P.mat(SCARF, { line: '#4a0e18' }), white = P.mat(WHITE, { line: '#2a3456' });
    // Füsse
    for (const x of [44, 84]) P.begin(orange, { round: 3 }).ell(x, 118, 10, 5).end();
    // erhobener Flügel (links, winkt)
    P.begin(blueD, { round: 6 }).poly([[38, 78], [28, 66], [18, 52], [12, 40], [8, 34], [4, 38], [6, 50], [14, 68], [26, 88]]).end();
    // Körper
    const body = P.begin(blue).ell(64, 88, 40, 32);
    for (const [x, y] of [[26, 92], [102, 92], [34, 108], [94, 108]]) body.ell(x, y, 6, 6);
    const bodyId = body.end();
    // Schwänzchen
    P.begin(blueD, { round: 4 }).poly([[54, 110], [74, 110], [72, 118], [68, 122], [64, 119], [60, 122], [56, 118]]).end();
    // naher Flügel (rechts, herab)
    P.begin(blue, { round: 6 }).poly([[96, 72], [108, 80], [118, 94], [124, 106], [122, 112], [114, 110], [104, 100], [94, 88]]).end();
    // Kopf
    const head = P.begin(blue).ell(64, 46, 34, 28).end();
    P.onPiece(head, () => down(P, [[50, 34], [76, 32], [64, 50], [42, 50], [86, 48], [62, 28]], '#2c4078', 0.4));
    P.onPiece(bodyId, () => down(P, [[44, 96], [64, 104], [84, 96], [54, 110], [76, 110], [34, 104], [94, 104]], '#2c4078', 0.4));
    P.begin(blue, { round: 4 }).stroke([[58, 22], [54, 12], [46, 6]], 4, 1.4).stroke([[64, 20], [64, 11], [68, 4]], 4.5, 1.5).stroke([[70, 22], [76, 12], [84, 10]], 3.8, 1.3).end();
    // Schal mit Knoten im Nacken und zwei hängenden Enden
    const band = P.begin(scarf, { round: 6 }).stroke([[30, 64], [44, 70], [64, 72], [84, 70], [98, 64]], 7, 7).end();
    P.onPiece(band, () => { for (const x of [36, 52, 68, 84, 98]) P.dPoly([[x - 3, 60], [x + 3, 60], [x + 5, 80], [x - 1, 80]], SCARF2); });
    for (const [pts] of [[[[60, 74], [52, 88], [50, 100], [56, 102], [62, 90], [66, 76]]], [[[68, 74], [76, 88], [82, 98], [88, 96], [82, 84], [74, 72]]]]) {
      const e = P.begin(scarf, { round: 5 }).poly(pts).end();
      P.onPiece(e, () => { P.dPoly([[44, 84], [90, 82], [90, 87], [44, 89]], SCARF2); });
    }
    for (const [x, y] of [[51, 101], [54, 102], [57, 102], [83, 98], [86, 97], [89, 96]]) P.begin(scarf, { round: 1, noShadow: true }).stroke([[x, y], [x, y + 4]], 1.2, 1).end();
    const knot = P.begin(scarf, { round: 3 }).ell(64, 73, 6.5, 5.5, 0.3).end(); P.onPiece(knot, () => P.dPoly([[60, 66], [65, 66], [68, 80], [63, 80]], SCARF2));
  }
};
