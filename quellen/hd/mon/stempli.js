// STEMPLI (Nr. 28, Büro): Stempel – ein lackierter Holzstempel: runder Knauf als Kopf mit strengem Gesicht, gedrechselter
// Hals mit Messingring, kurze Holzärmchen (einer mit erhobenem Zeigefinger: "Vorschrift!"), darunter der Holzblock mit
// Messingschild und roter Gummiplatte, an der noch Stempelfarbe klebt.
'use strict';
const WOOD = ['#f6d6a2', '#d29c5e', '#b07840', '#82522a', '#58361a'];
const WOODD = ['#e0b47c', '#b8804a', '#966032', '#6c4222', '#482a14'];
const RUB = ['#ff9a8a', '#e05848', '#b83a30', '#862622', '#561616'];
const BRASS = ['#fff6c8', '#f4d46a', '#d8a838', '#a87420', '#704a12'];
// Bogen einer Ellipse als Punktliste (für Maserung)
const arc = (cx, cy, rx, ry, a0, a1, n) => { const p = []; for (let i = 0; i <= (n || 10); i++) { const a = a0 + (a1 - a0) * i / (n || 10); p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); } return p; };
// kleines Etikett mit rotem Stempelabdruck (Kreis mit Haken)
function label(P, pts, c) {
  P.dPoly(pts, '#5a3a1c'); const [a, b, d, e] = pts; P.dPoly([[a[0] + 0.8, a[1] + 0.6], [b[0] - 0.8, b[1] + 0.6], [d[0] - 0.8, d[1] - 0.6], [e[0] + 0.8, e[1] - 0.6]], '#fbf6ea');
  P.dEll(c[0], c[1], 4.2, 2.6, '#c83a30'); P.dEll(c[0], c[1], 3.2, 1.8, '#fbf6ea'); P.dStroke([[c[0] - 1.6, c[1]], [c[0] - 0.4, c[1] + 1], [c[0] + 1.8, c[1] - 1.2]], 0.5, 0.5, '#c83a30');
}
module.exports = {
  size: 160,
  front(P, kind) {
    const wood = P.mat(WOOD, { line: '#3a2010', soft: 0.62 }), woodD = P.mat(WOODD, { line: '#2e180a', soft: 0.62 });
    const top = P.mat(WOOD.map((c, i) => WOOD[Math.max(0, i - 1)]), { line: '#3a2010', soft: 0.45 }), side = P.mat(WOODD, { line: '#2e180a', soft: 0.45 });
    const rub = P.mat(RUB, { line: '#2a0806', soft: 0.5 }), brass = P.mat(BRASS, { line: '#3a2408', gloss: true });
    // --- Holzblock ---
    const T = P.begin(top, { round: 5 }).poly([[12, 118], [36, 104], [146, 104], [120, 118]]).end();
    const S = P.begin(side, { round: 5 }).poly([[120, 118], [146, 104], [146, 126], [120, 140]]).end();
    const F = P.begin(wood, { round: 6 }).poly([[12, 118], [120, 118], [120, 140], [12, 140]]).end();
    P.begin(rub, { round: 3 }).poly([[14, 140], [120, 140], [120, 148], [14, 148]]).end();
    P.begin(P.mat(RUB.map((c, i) => RUB[Math.min(4, i + 1)]), { line: '#2a0806' }), { round: 3 }).poly([[120, 140], [144, 127], [144, 134], [120, 148]]).end();
    // Holzmaserung
    P.onPiece(F, () => { for (const [y, x0, x1] of [[124, 16, 60], [128, 40, 112], [134, 18, 90], [125, 80, 116]]) P.dStroke([[x0, y], [(x0 + x1) / 2, y + 1.2], [x1, y]], 0.5, 0.5, '#a8723e'); });
    P.onPiece(T, () => { for (const [x0, y0, x1, y1] of [[30, 114, 70, 108], [80, 112, 130, 106], [50, 116, 100, 110]]) P.dStroke([[x0, y0], [x1, y1]], 0.5, 0.5, '#d8a868'); });
    P.onPiece(S, () => { P.dStroke([[124, 124], [142, 114]], 0.5, 0.5, '#7e522c'); P.dStroke([[124, 132], [142, 122]], 0.5, 0.5, '#7e522c'); });
    P.onPiece(T, () => label(P, [[106, 108], [130, 108], [124, 116], [100, 116]], [115, 112]));
    // Messingschild mit Schrift
    const pl = P.begin(brass, { round: 2, shadow: 2 }).poly([[34, 122], [86, 122], [86, 136], [34, 136]]).end();
    P.onPiece(pl, () => { P.dStroke([[40, 127], [80, 127]], 0.6, 0.6, '#704a12'); P.dStroke([[40, 131], [72, 131]], 0.6, 0.6, '#704a12'); for (const [x, y] of [[36, 124], [84, 124], [36, 134], [84, 134]]) P.px(x, y, '#704a12'); });
    // rote Stempelfarbe tropft vom Gummi
    P.dEll(30, 149, 3, 2.2, '#b83a30'); P.dEll(98, 149.5, 4, 2, '#b83a30'); P.dEll(97, 149, 2, 1, '#ff9a8a');
    // --- Hals mit Messingring ---
    P.begin(wood, { round: 6 }).ell(78, 104, 26, 6).end();
    const nk = P.begin(wood, { round: 10 }).poly([[64, 102], [68, 90], [70, 78], [86, 78], [88, 90], [92, 102]]).end();
    P.toneShift(nk, (x, y) => x > 84, 1);
    P.begin(brass, { round: 3 }).ell(78, 84, 11, 3.6).end();
    // --- Ärmchen ---
    P.begin(woodD, { round: 5 }).stroke([[88, 92], [104, 96], [114, 92]], 5, 4.4).end();
    P.begin(wood, { round: 5 }).ell(118, 90, 7, 6).end();
    P.begin(woodD, { round: 5 }).stroke([[68, 92], [50, 92], [38, 84]], 5, 4.4).end();
    P.begin(wood, { round: 5 }).ell(34, 80, 7, 6.5).end();
    P.begin(wood, { round: 2.5 }).stroke([[32, 76], [31, 62]], 2.6, 2.3).end();                   // erhobener Zeigefinger
    // --- Knauf (Kopf) ---
    const head = P.begin(wood, { round: 25 }).ell(76, 44, 36, 34).end();
    P.onPiece(head, () => {
      for (const [k, c] of [[0.9, '#8a5a30'], [0.76, '#96643a'], [0.62, '#9a6a3e']]) P.dStroke(arc(76, 46, 36 * k, 34 * k, -1.1, 1.1, 12), 0.6, 0.6, c);
      P.dStroke([[50, 28], [56, 20], [66, 16]], 2.2, 1.2, '#f6d6a2'); P.dStroke([[52, 26], [57, 20], [64, 17]], 1, 0.6, '#ffffff');   // Lackglanz
      P.dEll(62, 15, 1.5, 1, '#ffffff');
    });
    P.toneShift(head, (x, y) => ((x - 76) / 36) ** 2 + ((y - 44) / 34) ** 2 > 0.8 && y > 50 && x > 66, 1);
    // Gesicht (streng)
    const L = '#2e1608';
    if (kind === 'b') { P.eyeClosed(62, 50, 8, 7, { line: L }); P.eyeClosed(90, 48, 7.5, 7, { line: L }); }
    else if (kind === 'h') { P.eyeHurt(62, 50, 7.5, 8, { side: 1, line: L }); P.eyeHurt(90, 48, 7, 7.5, { side: -1, line: L }); }
    else {
      P.eye(62, 51, 8, 8.5, '#3a6a9a', { line: L, lookX: -0.6 }); P.eye(90, 49, 7.5, 8, '#3a6a9a', { line: L, lookX: -0.6 });
      P.dPoly([[52, 40], [72, 46], [72, 49], [52, 44]], '#d29c5e'); P.dPoly([[80, 45], [100, 38], [100, 42], [80, 48]], '#d29c5e');   // strenge Lider
    }
    P.dStroke([[51, 37], [72, 45]], 1.9, 1.5, L); P.dStroke([[80, 44], [100, 36]], 1.9, 1.5, L);
    if (kind === 'h') { P.dEll(74, 66, 7, 5, '#3a1008'); P.dEll(74, 68, 4.5, 2.4, '#e86a6a'); P.dEll(108, 30, 3, 4, '#7ab8ff'); P.dEll(108, 28.5, 1.4, 1.4, '#e8f4ff'); }
    else { P.dStroke([[64, 68], [70, 65], [78, 65], [84, 68]], 1, 1, L); }
    P.dEll(50, 60, 5, 2.8, '#e8907a'); P.dEll(100, 58, 4.5, 2.6, '#e8907a');
  },
  back(P) {
    const wood = P.mat(WOOD, { line: '#3a2010', soft: 0.62 }), woodD = P.mat(WOODD, { line: '#2e180a', soft: 0.62 });
    const top = P.mat(WOOD.map((c, i) => WOOD[Math.max(0, i - 1)]), { line: '#3a2010', soft: 0.45 }), side = P.mat(WOODD, { line: '#2e180a', soft: 0.45 });
    const rub = P.mat(RUB, { line: '#2a0806', soft: 0.5 }), brass = P.mat(BRASS, { line: '#3a2408', gloss: true });
    // Block von hinten oben: grosse Oberseite
    const T = P.begin(top, { round: 5 }).poly([[8, 92], [26, 74], [120, 74], [104, 92]]).end();
    P.onPiece(T, () => { for (const [x0, y0, x1, y1] of [[22, 88], [60, 84]].map(([a, b]) => [a, b, a + 40, b - 8])) P.dStroke([[x0, y0], [x1, y1]], 0.5, 0.5, '#d8a868'); });
    P.onPiece(T, () => label(P, [[84, 78], [108, 78], [100, 88], [76, 88]], [92, 83]));
    P.begin(side, { round: 4 }).poly([[104, 92], [120, 74], [120, 96], [104, 112]]).end();
    const F = P.begin(wood, { round: 5 }).poly([[8, 92], [104, 92], [104, 112], [8, 112]]).end();
    P.onPiece(F, () => { P.dStroke([[14, 100], [60, 101], [96, 99]], 0.5, 0.5, '#a8723e'); P.dStroke([[20, 106], [80, 107]], 0.5, 0.5, '#a8723e'); });
    P.begin(rub, { round: 3 }).poly([[10, 112], [104, 112], [104, 119], [10, 119]]).end();
    P.begin(wood, { round: 5 }).ell(64, 76, 22, 5).end();
    P.begin(wood, { round: 8 }).poly([[52, 76], [56, 64], [58, 54], [70, 54], [72, 64], [76, 76]]).end();
    P.begin(brass, { round: 3 }).ell(64, 60, 9, 3).end();
    P.begin(woodD, { round: 4 }).stroke([[56, 66], [40, 66], [30, 60]], 4.4, 4).end(); P.begin(wood, { round: 4 }).ell(27, 58, 6, 5.5).end();
    P.begin(woodD, { round: 4 }).stroke([[72, 66], [88, 68], [98, 64]], 4.4, 4).end(); P.begin(wood, { round: 4 }).ell(101, 62, 6, 5.5).end();
    const head = P.begin(wood, { round: 20 }).ell(64, 30, 28, 26).end();
    P.onPiece(head, () => { for (const k of [0.88, 0.7, 0.5]) { P.dStroke(arc(64, 30, 28 * k, 26 * k, -1.2, 1.2, 12), 0.6, 0.6, '#8a5a30'); P.dStroke(arc(64, 30, 28 * k, 26 * k, Math.PI - 1.2, Math.PI + 1.2, 12), 0.6, 0.6, '#9a6a3e'); } P.dStroke([[44, 16], [52, 10], [60, 8]], 1.8, 1, '#fff4dc'); });
  }
};
