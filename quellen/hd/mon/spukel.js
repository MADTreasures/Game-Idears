// SPUKEL (Nr. 32, Geist): Laken – ein vergessenes Bettlaken, das spukt: weisses Laken mit weichen Falten, gezacktem Saum
// mit Naht, Pflegeetikett mit Waschsymbolen, verschmitzte Augen und herausgestreckte Zunge. Um die Mitte ist eine
// Wäscheleine geknotet, deren Ende mit einer Wäscheklammer hinterherbaumelt.
'use strict';
const SHEET = ['#ffffff', '#f6f6fe', '#dedef2', '#aaaad0', '#7676a4'];
const ROPE = ['#fff6e0', '#eedcb0', '#d4bc88', '#a88e5c', '#76603a'];
const PEG = ['#fbe0b0', '#dcb070', '#bc8a4a', '#8e622e', '#5e3e1a'];
// Laken-Umriss: Kuppel oben, Saum unten mit Zacken (pts = Zackenspitzen)
function sheetShape(P, cx, top, w, bottom, n, lean) {
  const pts = [];
  for (let i = 0; i <= 16; i++) { const a = Math.PI + (i / 16) * Math.PI; pts.push([cx + Math.cos(a) * w + lean * (1 + Math.sin(a)), top + w * 0.95 + Math.sin(a) * w * 0.95]); }
  const right = cx + w + 4, left = cx - w - 4;
  pts.push([right + 2, bottom - 18]);
  for (let i = 0; i <= n; i++) { const x = right - (right - left) * (i / n), up = i % 2 === 0; pts.push([x + (up ? 0 : 0), up ? bottom - 7 + (i === 0 || i === n ? 0 : 0) : bottom + 2]); }
  pts.push([left - 2, bottom - 18]);
  P.poly(pts);
  return pts;
}
module.exports = {
  size: 160,
  front(P, kind) {
    const sheet = P.mat(SHEET, { line: '#2a2a56', soft: 0.6 }), rope = P.mat(ROPE, { line: '#3a2a12' }), peg = P.mat(PEG, { line: '#2e1a08' });
    const steel = P.mat(['#ffffff', '#dfe4ea', '#aab2bc', '#7a828e', '#525a66'], { line: '#262a32', gloss: true });
    // Geisterschweif-Wölkchen
    for (const [x, y, r] of [[140, 40, 3], [148, 30, 2], [14, 52, 2.4]]) P.dEll(x, y, r, r, '#e4e4f8');
    // Wäscheklammer am Leinenende (hinten rechts)
    P.begin(rope, { round: 2, noShadow: true }).stroke([[116, 108], [130, 116], [138, 128], [138, 136]], 2, 1.8).end();
    P.begin(peg, { round: 3 }).poly([[130, 134], [136, 132], [142, 154], [137, 155]]).end();
    P.begin(peg, { round: 3 }).poly([[140, 132], [146, 134], [144, 155], [139, 154]]).end();
    P.begin(steel, { round: 1.5 }).ell(138.5, 143, 5, 2.2).end();
    // Arm rechts (hinten)
    P.begin(sheet, { round: 8 }).ell(116, 96, 12, 9, -0.5).end();
    // Laken
    P.begin(sheet, { round: 22 }); const hem = sheetShape(P, 76, 18, 42, 146, 8, -4); const body = P.end();
    P.toneShift(body, (x, y) => ((x - 66) / 46) ** 2 + ((y - 84) / 76) ** 2 > 1 && x > 76, 1);
    for (const [x0, w] of [[50, 4], [72, 3.5], [96, 4]]) P.toneShift(body, (x, y) => y > 112 && Math.abs(x - (x0 + (y - 112) * (x0 - 76) * 0.012)) < w * Math.min(1, (y - 112) / 14), 1);
    // Falten
    P.onPiece(body, () => {
      for (const [a, b, c] of [[[52, 112], [48, 128], [46, 144]], [[72, 114], [70, 132], [70, 146]], [[96, 112], [98, 130], [100, 144]], [[110, 70], [112, 80], [114, 90]]]) { P.dStroke([a, b, c], 1, 0.6, '#dedef2'); P.dStroke([a, b, c].map(([x, y]) => [x + 1.4, y]), 0.6, 0.4, '#aaaad0'); }
      P.dStroke([[44, 44], [52, 30], [64, 24]], 2.2, 1.2, '#ffffff');
      // Saumnaht
      for (let i = 0; i < hem.length - 1; i++) { const [x0, y0] = hem[i], [x1, y1] = hem[i + 1]; if (y0 < 126 || y1 < 126) continue; for (let t = 0.2; t < 1; t += 0.45) P.px(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t - 3, '#aaaad0'); }
      // Pflegeetikett mit Waschsymbolen
      P.dPoly([[100, 128], [112, 126], [113, 138], [101, 140]], '#7676a4'); P.dPoly([[101, 129], [111, 127], [112, 137], [102, 139]], '#f0f4ff');
      P.dPoly([[103, 130], [108, 129.5], [107.5, 133], [103.5, 133.5]], '#5a8ad8'); P.dStroke([[104, 135.5], [109, 135]], 0.4, 0.4, '#7676a4'); P.dEll(110, 131, 1.2, 1.2, '#5a8ad8');
    });
    // Arm links (erhoben, "Buh!")
    P.begin(sheet, { round: 8 }).ell(30, 86, 11, 9, 0.9).ell(24, 76, 7, 7).end();
    // Wäscheleine um die Mitte, Knoten vorne rechts
    const rp = P.begin(rope, { round: 3 }).stroke([[34, 100], [50, 106], [76, 108], [100, 106], [116, 100]], 3, 3).end();
    P.onPiece(rp, () => { for (let x = 36; x < 116; x += 4) P.dStroke([[x, 104], [x + 2, 109]], 0.5, 0.5, '#a88e5c'); });
    P.begin(rope, { round: 3 }).ell(104, 106, 4.5, 4).end();
    P.begin(rope, { round: 2 }).stroke([[104, 108], [100, 116], [102, 122]], 2, 1.6).end();
    // Gesicht
    const L = '#1e1e44';
    if (kind === 'b') { P.eyeClosed(58, 64, 10, 9, { line: L }); P.eyeClosed(90, 62, 9, 9, { line: L }); }
    else if (kind === 'h') { P.eyeHurt(58, 64, 9, 9, { side: 1, line: L }); P.eyeHurt(90, 62, 8.5, 8.5, { side: -1, line: L }); }
    else {
      P.eye(58, 65, 9.5, 10, '#4a3ab0', { line: L, lookX: -0.6 }); P.eye(90, 63, 9, 9.5, '#4a3ab0', { line: L, lookX: -0.6 });
      // verschmitzte, schräge Oberlider
      P.dPoly([[46, 48], [70, 54], [70, 62], [46, 54]], '#f6f6fe'); P.dPoly([[78, 56], [102, 46], [102, 52], [78, 60]], '#f6f6fe');
      P.dStroke([[47, 54], [69, 61]], 1.4, 1, L); P.dStroke([[79, 59], [101, 51]], 1, 1.4, L);
    }
    if (kind === 'h') { P.dEll(74, 84, 7, 6, '#2a1030'); P.dEll(74, 86, 4.5, 2.8, '#f07a90'); P.dEll(118, 50, 3, 4, '#7ab8ff'); P.dEll(118, 48.5, 1.4, 1.4, '#e8f4ff'); }
    else {
      P.dStroke([[58, 80], [66, 84], [76, 85], [86, 83], [92, 78]], 1.1, 1.1, L);
      P.dPoly([[70, 84], [80, 84], [80, 92], [75, 95], [70, 92]], '#2a1030'); P.dPoly([[71, 84.5], [79, 84.5], [79, 91], [75, 93.5], [71, 91]], '#f47a94'); P.dStroke([[75, 86], [75, 91]], 0.5, 0.5, '#c84a6a');
    }
    P.dEll(46, 78, 5, 3, '#ffc8dc'); P.dEll(102, 74, 4.5, 2.8, '#ffc8dc');
  },
  back(P) {
    const sheet = P.mat(SHEET, { line: '#2a2a56', soft: 0.6 }), rope = P.mat(ROPE, { line: '#3a2a12' }), peg = P.mat(PEG, { line: '#2e1a08' });
    const steel = P.mat(['#ffffff', '#dfe4ea', '#aab2bc', '#7a828e', '#525a66'], { line: '#262a32', gloss: true });
    P.begin(sheet, { round: 7 }).ell(18, 72, 10, 8, 0.4).end(); P.begin(sheet, { round: 7 }).ell(110, 74, 10, 8, -0.4).end();
    P.begin(sheet, { round: 20 }); const hem = sheetShape(P, 64, 10, 38, 120, 8, 0); const body = P.end();
    P.toneShift(body, (x, y) => ((x - 56) / 42) ** 2 + ((y - 62) / 70) ** 2 > 1 && x > 64, 1);
    for (const [x0, w] of [[42, 3.5], [64, 3], [86, 3.5]]) P.toneShift(body, (x, y) => y > 90 && Math.abs(x - (x0 + (y - 90) * (x0 - 64) * 0.012)) < w * Math.min(1, (y - 90) / 12), 1);
    P.onPiece(body, () => {
      for (const [a, b] of [[[42, 90], [40, 116]], [[64, 92], [64, 118]], [[86, 90], [88, 116]]]) { P.dStroke([a, b], 0.9, 0.5, '#dedef2'); P.dStroke([a, b].map(([x, y]) => [x + 1.3, y]), 0.5, 0.4, '#aaaad0'); }
      P.dStroke([[34, 34], [42, 22], [54, 16]], 2, 1.1, '#ffffff');
      // aufgenähter Flicken
      P.dPoly([[70, 40], [86, 38], [88, 52], [72, 54]], '#5a6aa8'); P.dPoly([[71, 41], [85, 39], [87, 51], [73, 53]], '#a8c4f4');
      for (const o of [0, 4, 8]) P.dStroke([[71.5 + o * 0.12, 43 + o], [86.5 + o * 0.12, 41 + o]], 0.7, 0.7, '#ffffff');
      for (const [x, y] of [[73, 39.5], [77, 39], [81, 38.5], [85, 38], [88.5, 42], [89, 46], [89.5, 50], [86, 54], [82, 54.5], [78, 55], [74, 55.5], [70.5, 51], [70, 47], [69.5, 43]]) P.px(x, y, '#5a5a8a');
    });
    const rp = P.begin(rope, { round: 3 }).stroke([[26, 78], [44, 84], [64, 86], [84, 84], [102, 78]], 2.6, 2.6).end();
    P.onPiece(rp, () => { for (let x = 28; x < 102; x += 3.5) P.dStroke([[x, 82], [x + 1.6, 86.5]], 0.45, 0.45, '#a88e5c'); });
    P.begin(rope, { round: 3 }).ell(64, 87, 4, 3.5).end();
    P.begin(rope, { round: 2, noShadow: true }).stroke([[64, 89], [70, 100], [82, 108], [94, 108]], 1.8, 1.6).end();
    P.begin(peg, { round: 2 }).poly([[92, 104], [97, 102], [106, 118], [102, 120]]).end(); P.begin(peg, { round: 2 }).poly([[99, 101], [104, 102], [108, 118], [104, 119]]).end();
    P.begin(steel, { round: 1.5 }).ell(101, 109, 4, 1.8, 0.4).end();
  }
};
