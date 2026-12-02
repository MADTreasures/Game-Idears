// BUDDLER (Nr. 12, Boden): Maulwurf – rundlicher Samtpelz-Maulwurf mit gelbem Grubenhelm samt Lampe, rosa Rüsselnase,
// riesigen rosa Grabhänden mit Elfenbeinkrallen, Schnurrhaaren und Stummelschwanz.
'use strict';
const FUR = ['#c8a690', '#a07e68', '#80604e', '#5a4034', '#3a281e'], CREAM = ['#ffffff', '#fbefe2', '#ecd6c0', '#c8a88c', '#9a7a60'];
const PINK = ['#fff0ee', '#ffc6c0', '#f29c98', '#c46a70', '#8a4450'], CLAW = ['#ffffff', '#fffaee', '#eee2c6', '#c0ae8c', '#7e6c50'];
const HELM = ['#fff6b8', '#ffd448', '#f2a822', '#c47018', '#804010'], GLASS = ['#ffffff', '#fffde6', '#fff09a', '#f4c440', '#b48420'];
const METAL = ['#f4f6f8', '#c8ccd4', '#9aa0ac', '#6a7080', '#40444e'];
// grosse Grabhand: Handfläche + 4 Krallen (nach unten/links)
function hand(P, m, claw, x, y, s, dir) {
  const palm = P.begin(m, { round: 8 }).ell(x, y, 17 * s, 11 * s, dir * 0.15).end();
  for (let i = 0; i < 4; i++) {
    const bx = x - 12 * s + i * 8 * s, by = y + 5 * s;
    P.begin(claw, { round: 3, shadow: 2 }).poly([[bx - 3.8 * s, by - 2], [bx + 3.8 * s, by - 2], [bx + 2 * s, by + 7 * s], [bx - 3 * s * dir, by + 12 * s], [bx - 3.2 * s, by + 5 * s]]).end();
  }
  P.onPiece(palm, () => { for (let i = 0; i < 3; i++) P.dStroke([[x - 8 * s + i * 8 * s, y - 2 * s], [x - 8 * s + i * 8 * s, y + 6 * s]], 0.6, 0.6, '#c46a70'); });
}
module.exports = {
  size: 160,
  front(P, kind) {
    const fur = P.mat(FUR, { line: '#1e120c' }), furD = P.mat(FUR.map((c, i) => FUR[Math.min(4, i + 1)]), { line: '#160c08' });
    const cream = P.mat(CREAM, { line: '#5a3e2a' }), pink = P.mat(PINK, { line: '#5a2030' }), claw = P.mat(CLAW, { line: '#4a3a22', gloss: true });
    const helm = P.mat(HELM, { line: '#3a1e06', gloss: true }), glass = P.mat(GLASS, { line: '#5a3a08', gloss: true }), metal = P.mat(METAL, { line: '#22242c', gloss: true });
    // --- Stummelschwanz und Hinterfuss ---
    P.begin(fur, { round: 5 }).stroke([[128, 104], [142, 98], [148, 92]], 6, 4).end();
    P.begin(pink, { round: 6 }).ell(132, 140, 16, 8).end();
    for (const x of [122, 129, 136, 143]) P.begin(claw, { round: 2, noShadow: true }).poly([[x - 2.4, 142], [x + 2.4, 142], [x - 2, 150]]).end();
    // --- Körper (rund, samtig) ---
    const body = P.begin(fur, { round: 26 }).ell(88, 106, 46, 37).end();
    P.onPiece(body, () => { for (const [a, b] of [[[110, 78], [116, 82]], [[120, 92], [126, 96]], [[118, 112], [124, 116]], [[100, 88], [104, 92]], [[106, 126], [112, 128]], [[128, 106], [132, 110]]]) P.dStroke([a, b], 0.7, 0.4, '#5a4034'); });
    // Bauch
    P.begin(cream, { round: 14 }).ell(76, 118, 26, 19).end();
    for (const [a, b] of [[[70, 110], [73, 113]], [[84, 120], [87, 123]], [[64, 124], [67, 127]]]) P.dStroke([a, b], 0.5, 0.4, '#c8a88c');
    // --- Kopf ---
    const head = P.begin(fur, { round: 18 }).ell(62, 78, 38, 29).ell(36, 92, 20, 13, 0.2).end();
    P.toneShift(head, (x, y) => y < 66 && x > 34, 1);                // Schatten unter der Helmkrempe
    // helle Schnauze
    P.begin(cream, { round: 8 }).ell(34, 94, 18, 11, 0.15).end();
    // Rüsselnase
    P.begin(pink, { round: 5 }).ell(18, 88, 8, 6.5, 0.2).end();
    P.dEll(14, 89, 1.2, 1.8, '#8a4450'); P.dEll(19, 91, 1.2, 1.8, '#8a4450'); P.dEll(16, 85, 2, 1.2, '#ffffff');
    // Schnurrhaare
    for (const w of [[[28, 90], [10, 80]], [[30, 94], [8, 96]], [[32, 98], [12, 106]]]) P.dStroke(w, 0.5, 0.4, '#3a281e');
    for (const w of [[[50, 92], [62, 88]], [[50, 96], [62, 98]]]) P.dStroke(w, 0.45, 0.35, '#5a4034');
    // Wangen
    P.onPiece(head, () => P.dEll(76, 94, 6, 3.5, '#d89488'));
    // Augen (klein-gemütlich, im Helmschatten)
    const ln = '#160c08';
    if (kind === 'b') { P.eyeClosed(44, 78, 6, 7, { line: ln }); P.eyeClosed(68, 76, 7, 8, { line: ln }); }
    else if (kind === 'h') { P.eyeHurt(44, 78, 5.5, 6.5, { side: 1, line: ln }); P.eyeHurt(68, 76, 6.5, 7.5, { side: -1, line: ln }); }
    else { P.eye(44, 78, 6, 7.5, '#6a3a1e', { line: ln, lookX: -0.5, iris: 0.86 }); P.eye(68, 76, 7, 8.5, '#6a3a1e', { line: ln, lookX: -0.5, iris: 0.86 }); }
    // Maul
    if (kind === 'h') { P.dEll(36, 104, 5.5, 4, '#2a1410'); P.dEll(36, 105, 3.5, 2, '#e87a80'); }
    else { P.dStroke([[24, 98], [30, 102], [40, 102]], 0.8, 0.8, '#3a1e14'); P.dPoly([[28, 101], [30, 105], [32, 101]], '#ffffff'); P.dPoly([[33, 102], [35, 105], [37, 102]], '#ffffff'); }
    // --- Grubenhelm: Kuppel mit Mittelrippe, Krempe, Lampe ---
    const dome = P.begin(helm, { round: 18 }).ell(66, 58, 38, 32).poly([[20, 58], [112, 58], [112, 96], [20, 96]], true).end();
    P.onPiece(dome, () => { P.dStroke([[70, 28], [75, 56]], 3, 3, '#c47018'); P.dStroke([[69, 28], [74, 56]], 1.3, 1.3, '#ffe680'); for (const [x, y] of [[94, 42], [100, 52], [86, 34]]) { P.dEll(x, y, 1.6, 1.4, '#c47018'); P.px(x - 0.5, y - 0.5, '#ffe680'); } P.dStroke([[52, 44], [58, 38]], 0.9, 0.7, '#c47018'); P.dStroke([[96, 30], [100, 34]], 0.7, 0.6, '#c47018'); });
    P.begin(helm, { round: 4 }).ell(64, 60, 48, 7).end();
    P.begin(metal, { round: 4 }).ell(44, 46, 11, 10).end();
    P.begin(glass, { round: 5 }).ell(43, 46, 7.5, 7).end();
    P.dEll(40.5, 43.5, 2.4, 2, '#ffffff'); P.px(46, 49, '#ffffff');
    // --- Grabhände (riesig, rosa) mit Fellmanschetten ---
    P.begin(fur, { round: 8 }).stroke([[62, 108], [52, 122]], 11, 10).end();
    hand(P, pink, claw, 40, 132, 1.05, 1);
    P.begin(fur, { round: 8 }).stroke([[102, 110], [96, 124]], 11, 10).end();
    hand(P, pink, claw, 88, 134, 1.05, 1);
    if (kind === 'h') { P.dEll(98, 72, 3, 4, '#7ac8ff'); P.dEll(97, 70.5, 1.5, 1.5, '#e8f8ff'); }
  },
  back(P) {
    const fur = P.mat(FUR, { line: '#1e120c' }), furD = P.mat(FUR.map((c, i) => FUR[Math.min(4, i + 1)]), { line: '#160c08' });
    const pink = P.mat(PINK, { line: '#5a2030' }), claw = P.mat(CLAW, { line: '#4a3a22', gloss: true });
    const helm = P.mat(HELM, { line: '#3a1e06', gloss: true }), metal = P.mat(METAL, { line: '#22242c', gloss: true });
    // Hände seitlich
    for (const d of [-1, 1]) {
      P.begin(fur, { round: 7 }).stroke([[64 + d * 30, 86], [64 + d * 40, 96]], 10, 9).end();
      P.begin(pink, { round: 7 }).ell(64 + d * 46, 100, 11, 13, d * 0.3).end();
      for (let i = 0; i < 3; i++) P.begin(claw, { round: 2, shadow: 2 }).poly([[64 + d * (48 + i * 2), 92 + i * 7], [64 + d * (55 + i * 2), 94 + i * 7], [64 + d * (60 + i), 102 + i * 6]]).end();
    }
    // Füsse
    P.begin(pink, { round: 5 }).ell(44, 120, 12, 6).end(); P.begin(pink, { round: 5 }).ell(84, 120, 12, 6).end();
    // Körper
    const body = P.begin(fur, { round: 26 }).ell(64, 86, 42, 36).end();
    P.onPiece(body, () => { for (const [a, b] of [[[46, 82], [42, 92]], [[82, 82], [86, 92]], [[56, 100], [54, 110]], [[72, 100], [74, 110]], [[64, 84], [64, 94]], [[38, 100], [36, 106]], [[90, 100], [92, 106]]]) P.dStroke([a, b], 0.7, 0.4, '#5a4034'); });
    P.begin(fur, { round: 4 }).stroke([[64, 112], [64, 118]], 5, 3.5).end();
    // Hinterkopf
    const head = P.begin(fur, { round: 14 }).ell(64, 60, 32, 20).end();
    P.onPiece(head, () => { for (const [a, b] of [[[48, 64], [46, 70]], [[80, 64], [82, 70]], [[64, 66], [64, 72]]]) P.dStroke([a, b], 0.6, 0.4, '#5a4034'); });
    P.toneShift(head, (x, y) => y > 72, 1);
    // Helm von hinten mit Riemen
    const dome = P.begin(helm, { round: 18 }).ell(64, 46, 36, 32).poly([[20, 48], [108, 48], [108, 84], [20, 84]], true).end();
    P.onPiece(dome, () => { P.dStroke([[64, 16], [64, 46]], 3, 3, '#c47018'); P.dStroke([[63, 16], [63, 46]], 1.3, 1.3, '#ffe680'); for (const [x, y] of [[44, 30], [84, 30], [38, 40], [90, 40]]) { P.dEll(x, y, 1.6, 1.4, '#c47018'); P.px(x - 0.5, y - 0.5, '#ffe680'); } P.dStroke([[76, 22], [80, 26]], 0.7, 0.6, '#c47018'); });
    P.begin(helm, { round: 4 }).ell(64, 50, 46, 7).end();
    P.begin(metal, { round: 3 }).poly([[55, 54], [73, 54], [73, 63], [55, 63]]).end();
    P.dStroke([[58, 58.5], [70, 58.5]], 0.6, 0.6, '#40444e');
  }
};
