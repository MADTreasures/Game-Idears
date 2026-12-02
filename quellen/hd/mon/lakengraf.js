// LAKENGRAF (Nr. 42, Geist): Spukgraf – das adelige Laken: weisses Laken mit Spitzensaum, goldene Krone mit Edelsteinen,
// violetter Umhang mit hohem, spitzem Stehkragen und karminrotem Futter, Rüschen-Jabot mit Brosche, goldene Gliederkette
// mit Wappen-Medaillon (statt Spukels Wäscheleine), Monokel, gezwirbelter Schnurrbart und hochnäsiger Blick.
'use strict';
const SHEET = ['#ffffff', '#f6f6fe', '#dedef2', '#aaaad0', '#7676a4'];
const CAPE = ['#b8a0e4', '#8a6cc8', '#6a4a9a', '#4a3274', '#2e1c4e'];
const LINING = ['#ffa8bc', '#e4506e', '#b42e50', '#7c1a38', '#4c0e22'];
const GOLD = ['#fffbe0', '#ffe98a', '#f2c040', '#c88a22', '#8a5812'];
function sheetShape(P, cx, top, w, bottom, n, lean) {
  const pts = [];
  for (let i = 0; i <= 16; i++) { const a = Math.PI + (i / 16) * Math.PI; pts.push([cx + Math.cos(a) * w + lean * (1 + Math.sin(a)), top + w * 0.95 + Math.sin(a) * w * 0.95]); }
  const right = cx + w + 6, left = cx - w - 6;
  pts.push([right + 2, bottom - 18]);
  for (let i = 0; i <= n; i++) { const x = right - (right - left) * (i / n), up = i % 2 === 0; pts.push([x, up ? bottom - 7 : bottom + 2]); }
  pts.push([left - 2, bottom - 18]);
  P.poly(pts);
  return pts;
}
function crown(P, gold, x, y, w, h, tilt) {
  const R = ([px, py]) => [x + px * Math.cos(tilt) - py * Math.sin(tilt), y + px * Math.sin(tilt) + py * Math.cos(tilt)];
  const pts = [[-w, 0], [-w, -h * 0.75], [-w * 0.55, -h * 0.35], [-w * 0.3, -h], [0, -h * 0.4], [w * 0.3, -h], [w * 0.55, -h * 0.35], [w, -h * 0.75], [w, 0]].map(R);
  const id = P.begin(gold, { round: 3, shadow: 3 }).poly(pts).end();
  P.onPiece(id, () => { P.dStroke([R([-w, -2]), R([w, -2])], 1, 1, '#c88a22'); P.dStroke([R([-w, -3.2]), R([w, -3.2])], 0.5, 0.5, '#fffbe0'); });
  for (const [px, c] of [[-w * 0.5, '#e0304a'], [0, '#3a7ae0'], [w * 0.5, '#30b060']]) { const [gx, gy] = R([px, -h * 0.2]); P.dEll(gx, gy, 2, 2, '#2a1008'); P.dEll(gx, gy, 1.4, 1.4, c); P.px(gx - 0.5, gy - 0.5, '#ffffff'); }
  for (const px of [-w, -w * 0.3, w * 0.3, w]) { const [bx, by] = R([px, px === -w || px === w ? -h * 0.75 : -h]); P.begin(gold, { round: 2, noShadow: true }).ell(bx, by - 1, 2.2, 2.2).end(); }
}
function lace(P, hem, minY, s) {
  for (let i = 0; i < hem.length - 1; i++) {
    const [x0, y0] = hem[i], [x1, y1] = hem[i + 1]; if (y0 < minY || y1 < minY) continue;
    const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.round(L / (5 * s)));
    for (let k = 0; k < n; k++) { const t = (k + 0.5) / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t; P.dEll(x, y + 1.2 * s, 2.6 * s, 2.2 * s, '#7676a4'); P.dEll(x, y + 1 * s, 2 * s, 1.7 * s, '#ffffff'); P.dEll(x, y + 1.2 * s, 0.7 * s, 0.7 * s, '#aaaad0'); }
  }
}
module.exports = {
  size: 160,
  front(P, kind) {
    const sheet = P.mat(SHEET, { line: '#2a2a56', soft: 0.6 }), cape = P.mat(CAPE, { line: '#140c24', soft: 0.6 }), lining = P.mat(LINING, { line: '#2a0610', soft: 0.6 });
    const gold = P.mat(GOLD, { line: '#4a2a08', gloss: true }), ruff = P.mat(SHEET, { line: '#5a5a8a', soft: 0.5 }), gem = P.mat(['#f0d8ff', '#b07ae8', '#8a48d0', '#5e2a9a', '#3a1666'], { line: '#1a0830', gloss: true });
    // Stehkragen (hinter dem Kopf): aussen violett, innen Futter
    const col = P.begin(cape, { round: 7 }).poly([[54, 72], [34, 56], [16, 34], [8, 12], [24, 20], [40, 22], [56, 26], [78, 24], [102, 24], [118, 20], [134, 16], [152, 10], [146, 32], [128, 54], [104, 70]]).end();
    const lin = P.begin(P.mat(LINING.map((c, i) => LINING[Math.min(4, i + 1)]), { line: '#2a0610', soft: 0.5 }), { round: 5, noShadow: true }).poly([[58, 66], [40, 52], [24, 32], [19, 20], [36, 26], [56, 30], [78, 28], [102, 28], [122, 24], [142, 17], [137, 32], [122, 50], [102, 64]]).end();
    P.onPiece(lin, () => { for (const [x, y] of [[20, 22], [36, 27], [56, 30], [104, 28], [124, 24], [140, 19]]) P.dStroke([[x < 80 ? 58 : 102, 64], [x, y]], 0.6, 0.5, '#4c0e22'); });
    // Umhang: Futter (dahinter) und Aussenseite
    P.begin(lining, { round: 10 }).poly([[56, 56], [38, 66], [24, 100], [12, 134], [6, 152], [80, 150], [154, 152], [148, 134], [136, 100], [122, 66], [104, 56]]).end();
    const cl = P.begin(cape, { round: 12 }).poly([[50, 58], [36, 68], [22, 100], [12, 134], [6, 152], [18, 146], [28, 154], [38, 146], [48, 152], [52, 140], [46, 108], [50, 76]]).end();
    const cr = P.begin(cape, { round: 12 }).poly([[110, 58], [124, 68], [138, 100], [148, 134], [154, 152], [142, 146], [132, 154], [122, 146], [112, 152], [108, 140], [114, 108], [110, 76]]).end();
    for (const [id, s] of [[cl, 1], [cr, -1]]) P.onPiece(id, () => { for (const [x0, x1] of [[36, 22], [44, 36]]) { const a = 80 - (80 - x0) * s, b = 80 - (80 - x1) * s; P.dStroke([[a, 84], [b, 146]], 0.9, 0.6, '#4a3274'); P.dStroke([[a + 1.4 * s, 86], [b + 1.4 * s, 146]], 0.5, 0.4, '#8a6cc8'); } });
    // Arme: links an die Hüfte gestützt, rechts erhoben (vornehme Geste)
    P.begin(sheet, { round: 7 }).stroke([[46, 96], [34, 108], [42, 120]], 7, 6).end();
    P.begin(sheet, { round: 7 }).stroke([[110, 96], [122, 88], [128, 76]], 7, 6).end();
    // Laken
    P.begin(sheet, { round: 22 }); const hem = sheetShape(P, 78, 30, 36, 146, 8, -3); const body = P.end();
    P.toneShift(body, (x, y) => ((x - 70) / 40) ** 2 + ((y - 90) / 70) ** 2 > 1 && x > 78, 1);
    for (const [x0, w] of [[56, 3.5], [78, 3], [100, 3.5]]) P.toneShift(body, (x, y) => y > 118 && Math.abs(x - (x0 + (y - 118) * (x0 - 78) * 0.012)) < w * Math.min(1, (y - 118) / 12), 1);
    P.onPiece(body, () => P.dStroke([[50, 54], [56, 42], [68, 36]], 2.2, 1.2, '#ffffff'));
    lace(P, hem, 128, 1);
    // Spitzenmanschetten
    P.begin(ruff, { round: 3 }).ell(42, 121, 6, 4.5, 0.5).end(); P.begin(ruff, { round: 3 }).ell(129, 74, 6, 4.5, -0.3).end();
    P.begin(sheet, { round: 5 }).ell(44, 124, 5, 4.5).end(); P.begin(sheet, { round: 5 }).ell(130, 70, 5, 5).end();
    // Gliederkette mit Medaillon
    for (let i = 0; i <= 14; i++) { const t = i / 14, x = 44 + t * 68, y = 112 + Math.sin(t * Math.PI) * 6; P.begin(gold, { round: 1.5, noShadow: true }).ell(x, y, i % 2 ? 2.8 : 2.2, i % 2 ? 1.8 : 2.4).end(); }
    const med = P.begin(gold, { round: 5 }).ell(78, 120, 7.5, 8).end();
    P.onPiece(med, () => { P.dEll(78, 120, 5, 5.5, '#c88a22'); P.dEll(78, 120, 4.2, 4.6, '#f2c040'); P.dPoly([[75, 117], [81, 117], [81, 121], [78, 124], [75, 121]], '#8a48d0'); P.px(76.5, 118, '#f0d8ff'); });
    // Jabot (Rüschen) mit Brosche
    for (const [y0, y1, w0, w1] of [[86, 96, 5, 10], [92, 102, 7, 13], [98, 110, 9, 15]]) {
      P.begin(ruff, { round: 3, shadow: 2 }).poly([[77 - w0, y0], [77 + w0, y0], [77 + w1, y1 - 2], [77 - w1, y1 - 2]]);
      for (let x = -w1 + 2.5; x <= w1 - 2; x += 5) P.ell(77 + x, y1 - 2, 2.8, 2.4);
      const id = P.end();
      P.onPiece(id, () => { for (let x = -w1 + 2.5; x <= w1 - 2; x += 5) { P.dStroke([[77 + x * 0.55, y0 + 2], [77 + x, y1 - 2]], 0.45, 0.45, '#c8c8e4'); P.dEll(77 + x, y1 - 1.5, 0.8, 0.8, '#aaaad0'); } });
    }
    P.begin(gem, { round: 3 }).ell(77, 84, 4.2, 4.2).end(); P.begin(gold, { round: 1, noShadow: true }).ell(77, 84, 5, 5).ell(77, 84, 3.6, 3.6, 0, true).end(); P.px(76, 83, '#ffffff');
    // Krone (schief aufgesetzt)
    crown(P, gold, 82, 28, 15, 16, 0.12);
    // Gesicht: hochnäsig
    const L = '#1e1e44';
    if (kind === 'b') { P.eyeClosed(64, 54, 8, 7, { line: L }); P.eyeClosed(94, 52, 7.5, 7, { line: L }); }
    else if (kind === 'h') { P.eyeHurt(64, 54, 8, 8, { side: 1, line: L }); P.eyeHurt(94, 52, 7.5, 7.5, { side: -1, line: L }); }
    else {
      P.eye(64, 55, 8, 8, '#6a3ab0', { line: L, lookX: -0.7, lookY: 0.4 }); P.eye(94, 53, 7.5, 7.5, '#6a3ab0', { line: L, lookX: -0.7, lookY: 0.4 });
      P.dPoly([[54, 44], [75, 44], [74, 55], [54, 54]], '#f6f6fe'); P.dPoly([[85, 42], [104, 42], [104, 52], [85, 53]], '#f6f6fe');   // schwere Lider
      P.dStroke([[55, 54], [73, 55]], 1.3, 1.3, L); P.dStroke([[86, 53], [103, 52]], 1.3, 1.3, L);
    }
    // gewölbte Brauen
    P.dStroke([[54, 44], [62, 40], [72, 42]], 1, 1.2, L); P.dStroke([[86, 40], [95, 36], [104, 40]], 1.2, 1, L);
    // Monokel am rechten Auge mit Kettchen
    P.begin(gold, { round: 1, noShadow: true }).ell(94, 53, 11, 11).ell(94, 53, 9.4, 9.4, 0, true).end();
    P.dStroke([[88, 48], [91, 45]], 0.6, 0.6, '#ffffff');
    P.dStroke([[104, 58], [108, 70], [104, 80], [82, 84]], 0.6, 0.6, '#c88a22');
    // Schnurrbart und Mund
    P.dStroke([[78, 66], [72, 69], [66, 68], [63, 64]], 1.6, 0.8, '#4a3a6a'); P.dStroke([[78, 66], [84, 68], [90, 67], [92, 63]], 1.6, 0.8, '#4a3a6a');
    if (kind === 'h') { P.dEll(78, 74, 5, 4, '#2a1030'); P.dEll(78, 75.5, 3.2, 2, '#f07a90'); P.dEll(116, 40, 3, 4, '#7ab8ff'); P.dEll(116, 38.5, 1.4, 1.4, '#e8f4ff'); }
    else P.dStroke([[72, 74], [80, 74], [86, 72]], 0.8, 0.8, L);
    P.dEll(54, 64, 4.5, 2.6, '#ffc8dc'); P.dEll(102, 62, 4, 2.4, '#ffc8dc');
  },
  back(P) {
    const sheet = P.mat(SHEET, { line: '#2a2a56', soft: 0.6 }), cape = P.mat(CAPE, { line: '#140c24', soft: 0.6 }), lining = P.mat(LINING, { line: '#2a0610', soft: 0.6 });
    const gold = P.mat(GOLD, { line: '#4a2a08', gloss: true });
    // Laken (Saum schaut unter dem Umhang hervor)
    P.begin(sheet, { round: 18 }); const hem = sheetShape(P, 64, 22, 30, 120, 8, 0); const body = P.end();
    lace(P, hem, 104, 0.85);
    // Stehkragen von hinten (Futter innen sichtbar oben)
    // Umhang
    const c = P.begin(cape, { round: 16 }).poly([[42, 48], [86, 48], [100, 60], [110, 90], [118, 118], [106, 114], [98, 122], [88, 114], [78, 122], [64, 114], [50, 122], [40, 114], [30, 122], [22, 114], [10, 118], [18, 90], [28, 60]]).end();
    P.onPiece(c, () => { for (const [a, b] of [[[46, 60], [36, 116]], [[64, 58], [64, 116]], [[82, 60], [92, 116]]]) { P.dStroke([a, b], 1, 0.7, '#4a3274'); P.dStroke([[a[0] + 1.6, a[1]], [b[0] + 1.6, b[1]]], 0.6, 0.4, '#8a6cc8'); } });
    // Kopf (Laken) über dem Umhang, Krone
    const hd = P.begin(sheet, { round: 18 }).ell(64, 44, 27, 22).poly([[38, 48], [90, 48], [94, 60], [34, 60]]).end();
    P.toneShift(hd, (x, y) => ((x - 58) / 26) ** 2 + ((y - 38) / 24) ** 2 > 1 && x > 62, 1);
    P.onPiece(hd, () => { P.dStroke([[44, 38], [50, 28], [60, 24]], 1.8, 1, '#ffffff'); P.dStroke([[52, 50], [50, 58]], 0.7, 0.5, '#c8c8e4'); P.dStroke([[76, 50], [78, 58]], 0.7, 0.5, '#c8c8e4'); });
    // Stehkragen von hinten: Aussenseite, vor dem unteren Hinterkopf
    P.begin(lining, { round: 3, noShadow: true }).poly([[10, 24], [6, 12], [22, 20], [16, 28]]).end(); P.begin(lining, { round: 3, noShadow: true }).poly([[118, 24], [122, 12], [106, 20], [112, 28]]).end();
    const col = P.begin(cape, { round: 7 }).poly([[40, 64], [24, 50], [12, 30], [8, 16], [22, 22], [36, 32], [50, 46], [64, 50], [78, 46], [92, 32], [106, 22], [120, 16], [116, 30], [104, 50], [88, 64]]).end();
    P.onPiece(col, () => { for (const [x, y] of [[14, 24], [30, 30], [46, 44], [82, 44], [98, 30], [114, 24]]) P.dStroke([[x < 64 ? 44 : 84, 62], [x, y]], 0.6, 0.5, '#4a3274'); });
    // Umhangschliesse (Kette) im Nacken
    for (let i = 0; i <= 8; i++) { const t = i / 8, x = 44 + t * 40, y = 63 + Math.sin(t * Math.PI) * 3; P.begin(gold, { round: 1.2, noShadow: true }).ell(x, y, i % 2 ? 2.2 : 1.8, i % 2 ? 1.4 : 2).end(); }
    crown(P, gold, 66, 24, 13, 14, 0.1);
  }
};
