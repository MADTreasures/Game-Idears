// GÜSELSACK (Nr. 23, Plastik): Müllsack – prall gefüllter, glänzender Abfallsack mit Knoten und gelbem Zugband,
// aus einem Riss in der Folie schauen zwei Augen heraus; Gebührenmarke, Klebeband-Flicken, eine Gräte sticht heraus.
'use strict';
const BAG = ['#b4c2de', '#66739a', '#4a5578', '#333b58', '#20253a'];
const VOID = '#121018';
module.exports = {
  size: 160,
  front(P, kind) {
    const bag = P.mat(BAG, { line: '#0a0c14', soft: 0.6 });
    const bagD = P.mat(BAG.map((c, i) => BAG[Math.min(4, i + 1)]), { line: '#0a0c10', gloss: true, soft: 0.6 });
    const tie = P.mat(['#fff8c8', '#ffe46a', '#f4bc2a', '#c07e1a', '#7a4a12'], { line: '#3a2008', gloss: true });
    const bone = P.mat('#f2ead8', { line: '#5a4a38', hl: 0.7 });
    const tape = P.mat(['#f4f6fa', '#d4d8e0', '#aab0bc', '#7e8492', '#5a6070'], { line: '#363a46', soft: 0.35 });
    const foot = P.mat(BAG.map((c, i) => BAG[Math.min(4, i + 1)]), { line: '#08090c', gloss: true });
    // --- Zipfel des Knotens (hinter dem Hals) ---
    P.begin(bagD, { round: 5 }).poly([[76, 40], [58, 30], [44, 14], [52, 12], [66, 22], [80, 34]]).end();
    P.begin(bagD, { round: 5 }).poly([[86, 38], [100, 24], [116, 10], [120, 18], [106, 32], [92, 42]]).end();
    P.begin(bag, { round: 5 }).poly([[74, 38], [66, 22], [68, 6], [76, 16], [82, 34]]).end();
    P.begin(bag, { round: 5 }).poly([[82, 38], [88, 18], [98, 6], [98, 20], [90, 38]]).end();
    // --- Füsse ---
    P.begin(foot, { round: 5 }).ell(52, 148, 15, 7).end();
    P.begin(foot, { round: 5 }).ell(106, 148, 15, 7).end();
    // --- Sack (prall, mit Beulen vom Inhalt) ---
    const body = P.begin(bag, { round: 30 }).ell(80, 98, 54, 48).ell(42, 112, 24, 28).ell(118, 106, 22, 32).ell(80, 128, 50, 20).ell(98, 70, 24, 18).end();
    // Hals: zusammengeraffte Folie
    const neck = P.begin(bag, { round: 9 }).poly([[60, 62], [70, 46], [74, 38], [86, 38], [92, 46], [104, 62], [80, 68]]).end();
    P.onPiece(neck, () => { for (const [a, b] of [[[72, 44], [66, 60]], [[78, 42], [76, 62]], [[84, 42], [86, 62]], [[88, 44], [96, 60]]]) P.dStroke([a, b], 0.6, 0.9, '#2e3650'); P.dStroke([[75, 44], [70, 56]], 0.5, 0.5, '#a8b6d2'); });
    // Zugband (gelb) mit flatternden Enden
    P.begin(tie, { round: 3 }).stroke([[90, 40], [104, 36], [114, 42], [122, 38]], 2.6, 1.6).end();
    P.begin(tie, { round: 3 }).stroke([[90, 42], [100, 46], [106, 54], [114, 54]], 2.4, 1.6).end();
    P.begin(tie, { round: 4 }).ell(80, 41, 12, 5).end();
    // Falten und Glanzstreifen der Folie
    P.onPiece(body, () => {
      for (const s of [[[62, 64], [52, 80], [50, 96]], [[98, 64], [112, 78], [118, 96]], [[44, 126], [56, 140]], [[110, 128], [100, 142]], [[124, 96], [130, 116]], [[90, 68], [94, 76]], [[70, 66], [64, 74]]]) P.dStroke(s, 0.8, 0.5, '#2e3650');
      for (const s of [[[63, 66], [53, 81], [51, 96]], [[99, 66], [113, 79], [119, 96]], [[45, 125], [57, 139]], [[125, 96], [131, 115]]]) P.dStroke(s.map(([x, y]) => [x + 1.5, y]), 0.5, 0.4, '#8a98b8');
      P.dStroke([[30, 100], [32, 88], [40, 76], [50, 68]], 2.2, 1.2, '#a8b6d2'); P.dStroke([[31, 98], [33, 88], [40, 78], [48, 71]], 1, 0.6, '#eef4ff');
      P.dStroke([[96, 116], [104, 128]], 1.4, 0.8, '#a8b6d2'); P.dStroke([[34, 112], [35, 118]], 1, 0.8, '#a8b6d2'); P.dStroke([[108, 72], [116, 80]], 1.2, 0.6, '#a8b6d2');
      // Gebührenmarke (gelber Kleber) rechts
      P.dPoly([[104, 108], [120, 104], [123, 118], [107, 122]], '#7a5a12'); P.dPoly([[105, 109], [119, 105.5], [121.5, 117], [107.5, 120.5]], '#f6d84a');
      P.dPoly([[106, 110], [118, 107], [118.5, 109], [106.5, 112]], '#fff4b0');
      P.dStroke([[109, 114], [117, 112]], 0.6, 0.6, '#9a6a12'); P.dStroke([[109.5, 117], [115, 115.5]], 0.6, 0.6, '#9a6a12');
    });
    P.toneShift(body, (x, y) => y > 136 && x > 60, 1);
    // --- Fischgräte, die rechts oben aus einem Loch im Sack sticht ---
    P.dEll(121, 84, 7, 5, '#0a0c14', -0.6); P.dEll(121, 84, 5.5, 3.6, VOID, -0.6);
    for (const [x, y, l] of [[127, 78, 10], [133, 72, 11]]) { P.begin(bone, { round: 1.5, noShadow: true }).stroke([[x, y], [x - 6, y - l]], 2.2, 1.2).end(); P.begin(bone, { round: 1.5, noShadow: true }).stroke([[x, y], [x + l * 0.85, y + l * 0.4]], 2.2, 1.2).end(); }
    P.begin(bone, { round: 2, noShadow: true }).stroke([[121, 84], [131, 74], [140, 65]], 3, 2.6).end();
    P.begin(bone, { round: 4 }).poly([[134, 70], [137, 58], [144, 50], [152, 47], [156, 50], [151, 55], [156, 59], [151, 64], [142, 70]]).end();
    P.dEll(146, 55, 2.6, 2.6, '#4a3a2a'); P.px(145, 54, '#d8ccb4');
    P.dStroke([[139, 59], [140, 64], [138, 68]], 0.6, 0.6, '#8a7a62'); P.dStroke([[151, 55], [146, 59]], 0.5, 0.5, '#8a7a62');
    // Klebeband-Flicken links unten
    P.begin(tape, { round: 2, shadow: 2 }).poly([[28, 118], [46, 128], [44, 133], [26, 123]]).end();
    P.begin(tape, { round: 2, shadow: 2 }).poly([[30, 132], [44, 116], [48, 120], [34, 136]]).end();
    // --- Riss mit Gesicht ---
    const rip = [[30, 84], [38, 78], [44, 80], [52, 72], [60, 76], [68, 70], [76, 75], [86, 70], [94, 76], [102, 74], [106, 82], [102, 90], [106, 98], [98, 104], [92, 110], [84, 106], [76, 112], [68, 107], [60, 112], [52, 106], [44, 108], [40, 100], [32, 98], [34, 90]];
    P.dPoly(rip.map(([x, y]) => [x + (x < 68 ? -1 : 1) * 1.2, y + (y < 90 ? -1.2 : 1.2)]), '#0a0c10');
    P.dPoly(rip, VOID);
    P.dPoly([[36, 86], [44, 82], [52, 76], [60, 80], [68, 74], [76, 79], [86, 74], [94, 80], [100, 80], [98, 86], [70, 84], [40, 90]], '#1c1828');   // Innenkante
    // Folienlappen an den Rissrändern (nach aussen gebogen)
    for (const f of [[[30, 84], [22, 78], [26, 88], [34, 90]], [[102, 74], [112, 68], [110, 78], [106, 82]], [[60, 112], [58, 122], [66, 116], [68, 107]]]) P.begin(bag, { round: 2, shadow: 2 }).poly(f).end();
    const L = '#c8ccd8';
    if (kind === 'b') { P.eyeClosed(52, 92, 9, 8, { line: L }); P.eyeClosed(82, 90, 8, 8, { line: L }); }
    else if (kind === 'h') { P.eyeHurt(52, 92, 8, 8, { side: 1, line: L }); P.eyeHurt(82, 90, 7, 7.5, { side: -1, line: L }); }
    else {
      P.eye(52, 92, 9, 9.5, '#c8d830', { line: '#04040a', lookX: -0.6 }); P.eye(82, 90, 8, 9, '#c8d830', { line: '#04040a', lookX: -0.6 });
      // verschmitzte Oberlider
      P.dPoly([[41, 80], [64, 80], [62, 86], [42, 85]], VOID); P.dPoly([[72, 78], [94, 76], [92, 84], [72, 82]], VOID);
      P.dStroke([[43, 86], [61, 84]], 0.9, 0.9, '#04040a'); P.dStroke([[73, 83], [91, 81]], 0.9, 0.9, '#04040a');
    }
    if (kind === 'h') { P.dEll(66, 104, 7, 5, '#3a0e1a'); P.dEll(66, 106, 4.5, 2.6, '#e06a7a'); P.dEll(116, 70, 3, 4, '#7ab8ff'); P.dEll(116, 68.5, 1.4, 1.4, '#e8f4ff'); }
    else {
      P.dStroke([[56, 102], [64, 106], [74, 104], [82, 100]], 0.9, 0.9, '#7a8090');
      P.dPoly([[62, 104], [74, 102], [75, 110], [72, 116], [66, 117], [62, 112]], '#5a1424'); P.dPoly([[63.5, 105], [73, 103.5], [73.5, 110], [71, 114.5], [66.5, 115.5], [63.5, 111]], '#ee6a80');
      P.dEll(66, 108, 1.6, 2.4, '#ffa4b4'); P.dStroke([[68.5, 106], [68.5, 112]], 0.5, 0.5, '#c84058');   // Zunge
    }
  },
  back(P) {
    const bag = P.mat(BAG, { line: '#0a0c14', soft: 0.6 });
    const bagD = P.mat(BAG.map((c, i) => BAG[Math.min(4, i + 1)]), { line: '#0a0c10', gloss: true, soft: 0.6 });
    const tie = P.mat(['#fff8c8', '#ffe46a', '#f4bc2a', '#c07e1a', '#7a4a12'], { line: '#3a2008', gloss: true });
    const tape = P.mat(['#f4f6fa', '#d4d8e0', '#aab0bc', '#7e8492', '#5a6070'], { line: '#363a46', soft: 0.35 });
    P.begin(bagD, { round: 4 }).poly([[60, 30], [46, 20], [34, 8], [42, 6], [54, 14], [64, 26]]).end();
    P.begin(bagD, { round: 4 }).poly([[68, 30], [80, 18], [92, 6], [96, 12], [84, 24], [72, 32]]).end();
    P.begin(bag, { round: 4 }).poly([[60, 30], [56, 16], [60, 4], [66, 12], [68, 28]]).end();
    P.begin(bag, { round: 4 }).poly([[66, 30], [70, 14], [78, 4], [78, 16], [72, 30]]).end();
    for (const x of [40, 90]) P.begin(bagD, { round: 4 }).ell(x, 118, 13, 6).end();
    const body = P.begin(bag, { round: 26 }).ell(64, 80, 48, 38).ell(30, 92, 20, 24).ell(98, 88, 20, 26).ell(64, 104, 44, 16).end();
    const neck = P.begin(bag, { round: 7 }).poly([[48, 50], [56, 38], [60, 30], [70, 30], [74, 38], [82, 50], [64, 54]]).end();
    P.onPiece(neck, () => { for (const [a, b] of [[[58, 36], [54, 48]], [[63, 34], [62, 50]], [[68, 34], [70, 50]], [[72, 36], [78, 48]]]) P.dStroke([a, b], 0.5, 0.7, '#2e3650'); });
    P.begin(tie, { round: 3 }).ell(64, 33, 10, 4).end();
    P.begin(tie, { round: 3 }).stroke([[56, 34], [46, 38], [40, 46]], 1.8, 1.2).end();
    P.onPiece(body, () => {
      for (const s of [[[50, 52], [40, 66], [38, 80]], [[78, 52], [90, 66], [94, 82]], [[64, 56], [64, 70]], [[30, 104], [40, 112]], [[96, 104], [88, 114]]]) P.dStroke(s, 0.7, 0.45, '#2e3650');
      P.dStroke([[20, 92], [22, 80], [30, 66], [40, 58]], 1.8, 1, '#a8b6d2'); P.dStroke([[21, 90], [23, 80], [30, 68], [38, 60]], 0.8, 0.5, '#eef4ff');
      for (const s of [[[54, 90], [58, 100]], [[100, 70], [106, 80]]]) P.dStroke(s, 1, 0.6, '#a8b6d2');
    });
    P.toneShift(body, (x, y) => y > 108, 1);
    // Klebeband-Kreuz über einem Loch
    P.dEll(84, 82, 7, 5, '#121018');
    P.begin(tape, { round: 2, shadow: 2 }).poly([[74, 74], [94, 88], [92, 92], [72, 78]]).end();
    P.begin(tape, { round: 2, shadow: 2 }).poly([[76, 90], [92, 72], [96, 75], [80, 93]]).end();
  }
};
