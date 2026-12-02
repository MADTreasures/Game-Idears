// MAGNATRON (Nr. 77, Stahl/Elektro): Magnetbot – Roboter mit kastenförmigem Kopf, auf dem Magnos roter Hufeisen-
// magnet als "Hörner" sitzt (Funken zwischen den Polen); Gesichtsplatte, Brustplatte mit Blitz, Greifhände wie
// kleine Hufeisen, Nieten und Lüftungsschlitze; um den Kopf kreisen Schraube, Mutter und Bolzen auf einer Bahn.
'use strict';
const RED = ['#ffb4a4', '#ec4a4a', '#cc3038', '#96202e', '#5e1222'];
const STEEL = ['#ffffff', '#d4dce6', '#a8b4c4', '#7684a0', '#4c566c'], DARK = ['#b8c2d0', '#8a96a8', '#687488', '#4c566a', '#323848'];
const PLATE = ['#ffffff', '#f2f5f8', '#dce2ea', '#b0b8c6', '#848c9c'], POLE = ['#ffffff', '#ccd6e2', '#9eaabb', '#6c7688', '#464e5e'];
const GOLD = ['#fff6c8', '#fadc78', '#e4b444', '#b07a24', '#764612'];
function rrect(P, x0, y0, x1, y1, r) { return P.poly([[x0 + r, y0], [x1 - r, y0], [x1, y0 + r], [x1, y1 - r], [x1 - r, y1], [x0 + r, y1], [x0, y1 - r], [x0, y0 + r]]).ell(x0 + r, y0 + r, r, r).ell(x1 - r, y0 + r, r, r).ell(x0 + r, y1 - r, r, r).ell(x1 - r, y1 - r, r, r); }
// Hufeisen nach oben offen: Bogen unten um (cx,cy), Schenkel bis y0
function shoeUp(P, cx, cy, R, r, y0) { P.ell(cx, cy, R, R).poly([[cx - R - 2, cy], [cx + R + 2, cy], [cx + R + 2, cy - R - 2], [cx - R - 2, cy - R - 2]], true).ell(cx, cy, r, r, 0, true); P.poly([[cx - R, cy + 0.5], [cx - r, cy + 0.5], [cx - r, y0], [cx - R, y0]]).poly([[cx + r, cy + 0.5], [cx + R, cy + 0.5], [cx + R, y0], [cx + r, y0]]); return P; }
function zap(P, pts) { P.dStroke(pts, 1.6, 1.6, '#f8c444'); P.dStroke(pts, 0.7, 0.7, '#fffbe0'); }
function spark(P, x, y, s) { P.dPoly([[x, y - s], [x + s * 0.3, y - s * 0.3], [x + s, y], [x + s * 0.3, y + s * 0.3], [x, y + s], [x - s * 0.3, y + s * 0.3], [x - s, y], [x - s * 0.3, y - s * 0.3]], '#ffe98c'); P.dEll(x, y, s * 0.3, s * 0.3, '#ffffff'); }
const rivet = (P, x, y) => { P.dEll(x, y, 1.8, 1.8, '#4c566c'); P.dEll(x - 0.4, y - 0.4, 1.1, 1.1, '#ffffff'); };
// fliegende Eisenteile
function nut(P, m, x, y, r) { const pts = []; for (let i = 0; i < 6; i++) pts.push([x + Math.cos(i * Math.PI / 3 + 0.3) * r, y + Math.sin(i * Math.PI / 3 + 0.3) * r]); P.begin(m, { round: 2, noShadow: true }).poly(pts).ell(x, y, r * 0.42, r * 0.42, 0, true).end(); }
function screw(P, m, x, y, a, k) {
  const c = Math.cos(a), s = Math.sin(a), T = (u, v) => [x + u * c - v * s, y + u * s + v * c];
  P.begin(m, { round: 2, noShadow: true }).poly([T(0, -2.2 * k), T(12 * k, -1.6 * k), T(15 * k, 0), T(12 * k, 1.6 * k), T(0, 2.2 * k)]).end();
  for (let i = 2; i < 12; i += 2.5) P.dStroke([T(i * k, -2 * k), T((i + 1.2) * k, 2 * k)], 0.4, 0.4, '#4c566c');
  P.begin(m, { round: 3, noShadow: true }).ell(x, y, 4 * k, 4 * k).end(); P.dStroke([T(-2.5 * k, -1.5 * k), T(2.5 * k, 1.5 * k)], 0.5, 0.5, '#323848');
}
function bolt(P, m, x, y, a, k) {
  const c = Math.cos(a), s = Math.sin(a), T = (u, v) => [x + u * c - v * s, y + u * s + v * c];
  P.begin(m, { round: 2, noShadow: true }).poly([T(0, -1.8 * k), T(13 * k, -1.8 * k), T(13 * k, 1.8 * k), T(0, 1.8 * k)]).poly([T(-3 * k, -4 * k), T(1 * k, -4 * k), T(1 * k, 4 * k), T(-3 * k, 4 * k)]).end();
  for (let i = 4; i < 13; i += 2.2) P.dStroke([T(i * k, -1.6 * k), T((i + 1) * k, 1.6 * k)], 0.35, 0.35, '#4c566c');
}
// Umlaufbahn (gestrichelte Ellipse)
function orbit(P, cx, cy, rx, ry, from, to) { for (let a = from; a < to; a += 0.16) P.dStroke([[cx + Math.cos(a) * rx, cy + Math.sin(a) * ry], [cx + Math.cos(a + 0.07) * rx, cy + Math.sin(a + 0.07) * ry]], 0.5, 0.5, '#9ab8e8'); }
module.exports = {
  size: 160,
  front(P, kind) {
    const steel = P.mat(STEEL, { line: '#1a1e2a', soft: 0.45 }), dark = P.mat(DARK, { line: '#141822', soft: 0.5 }), plate = P.mat(PLATE, { line: '#2a3040', soft: 0.4 });
    const red = P.mat(RED, { line: '#3a0a14', gloss: true, soft: 0.45 }), pole = P.mat(POLE, { line: '#262c3a', gloss: true, soft: 0.45 }), gold = P.mat(GOLD, { line: '#4a2a08', gloss: true });
    const iron = P.mat(['#ffffff', '#c4ccd8', '#949eae', '#646e80', '#40485a'], { line: '#1a1e2a', gloss: true, soft: 0.45 });
    // hintere Hälfte der Umlaufbahn
    orbit(P, 78, 36, 72, 15, Math.PI, Math.PI * 2);
    // grosser Hufeisenmagnet, der den Kopf umklammert (Pole oben)
    shoeUp(P.begin(red, { round: 7 }), 78, 66, 48, 30, 16).end();
    P.begin(pole, { round: 4 }).poly([[30, 4], [48, 4], [48, 17], [30, 17]]).poly([[108, 4], [126, 4], [126, 17], [108, 17]]).end();
    P.dStroke([[34, 10.5], [44, 10.5]], 1.3, 1.3, '#3a5ab8'); P.dStroke([[112, 10.5], [122, 10.5]], 1.3, 1.3, '#d8434a'); P.dStroke([[117, 5.5], [117, 15.5]], 1.3, 1.3, '#d8434a');
    zap(P, [[50, 10], [58, 4], [64, 14], [72, 5], [80, 14], [88, 5], [96, 14], [102, 6], [106, 10]]);
    // ferner Arm (rechts)
    P.begin(dark, { round: 5 }).stroke([[122, 112], [134, 122], [138, 132]], 7, 6).end();
    P.begin(steel, { round: 6 }).ell(138, 136, 10, 8).end();
    P.begin(red, { round: 4 }).poly([[129, 141], [137, 141], [137, 154], [129, 154]]).poly([[140, 140], [148, 140], [149, 153], [141, 154]]).end();
    P.begin(pole, { round: 2, noShadow: true }).poly([[129, 150], [137, 150], [137, 154], [129, 154]]).poly([[141, 150], [149, 149], [149, 153], [141, 154]]).end();
    // Beine und Füsse
    for (const x of [62, 96]) { P.begin(dark, { round: 5 }).poly([[x - 9, 128], [x + 9, 128], [x + 8, 144], [x - 8, 144]]).end(); for (const y of [133, 138]) P.dStroke([[x - 7, y], [x + 7, y]], 0.5, 0.5, '#4c566a'); }
    for (const x of [60, 98]) { P.begin(steel, { round: 5 }); rrect(P, x - 15, 141, x + 15, 154, 5).end(); P.dStroke([[x - 12, 148], [x + 12, 148]], 0.5, 0.5, '#7684a0'); }
    // Rumpf mit Seitenfläche (Tiefe)
    P.begin(dark, { round: 5 }).poly([[112, 100], [120, 95], [118, 128], [110, 134]]).end();
    const torso = P.begin(steel, { round: 9 }).poly([[40, 100], [114, 100], [110, 136], [44, 136]]).ell(48, 106, 9, 8).ell(106, 106, 9, 8).end();
    const chest = P.begin(plate, { round: 6 }); rrect(chest, 58, 106, 96, 130, 5); chest.end();
    P.begin(gold, { round: 3, noShadow: true }).poly([[82, 108], [69, 120], [76, 120], [71, 129], [87, 116], [80, 116], [85, 108]]).end();
    for (const [x, y] of [[48, 108], [106, 108], [50, 130], [104, 130]]) rivet(P, x, y);
    P.onPiece(torso, () => { P.dStroke([[44, 133], [110, 133]], 0.5, 0.5, '#7684a0'); for (const y of [114, 119, 124]) P.dStroke([[45, y], [53, y]], 0.5, 0.5, '#7684a0'); });
    // Hals
    P.begin(dark, { round: 4 }).poly([[66, 92], [90, 92], [90, 104], [66, 104]]).end();
    for (const y of [96, 100]) P.dStroke([[67, y], [89, y]], 0.4, 0.4, '#323848');
    // Kopf mit Seitenfläche
    P.begin(dark, { round: 5 }).poly([[110, 42], [120, 36], [120, 90], [110, 98]]).end();
    const head = P.begin(steel, { round: 10 }); rrect(head, 40, 40, 114, 98, 10); const hd = head.end();
    const face = P.begin(plate, { round: 8 }); rrect(face, 47, 50, 107, 90, 8); face.end();
    for (const [x, y] of [[44, 44], [110, 44], [44, 94], [110, 94]]) rivet(P, x, y);
    P.onPiece(hd, () => { for (const x of [58, 68, 78, 88]) P.dStroke([[x, 44], [x + 6, 44]], 0.5, 0.5, '#7684a0'); });
    // Augen mit strengen Metallbrauen
    if (kind === 'b') { P.eyeClosed(62, 68, 9, 8, { line: '#141822' }); P.eyeClosed(94, 67, 8, 7, { line: '#141822' }); }
    else if (kind === 'h') { P.eyeHurt(62, 68, 8, 8, { side: 1, line: '#141822' }); P.eyeHurt(94, 67, 7, 7, { side: -1, line: '#141822' }); }
    else { P.eye(62, 68, 9, 9.5, '#2a90d8', { line: '#141822', lookX: -0.5 }); P.eye(94, 67, 8, 9, '#2a90d8', { line: '#141822', lookX: -0.5 }); }
    P.begin(dark, { round: 2, noShadow: true }).poly([[50, 55], [72, 58], [72, 62], [50, 59]]).end();
    P.begin(dark, { round: 2, noShadow: true }).poly([[84, 58], [104, 54], [104, 58], [84, 62]]).end();
    // Mund: Lautsprechergitter
    if (kind === 'h') { P.dEll(77, 83, 7, 4, '#141822'); P.dEll(77, 84, 4, 1.8, '#2a90d8'); }
    else { P.dPoly([[67, 80], [87, 80], [87, 85], [67, 85]], '#323848'); for (const x of [70, 74, 78, 82]) P.dStroke([[x, 81], [x, 84]], 0.4, 0.4, '#8a96a8'); }
    // naher Arm (links): Schulterkugel, kräftiger Oberarm, Greifhand wie ein kleines Hufeisen
    P.begin(dark, { round: 5 }).stroke([[34, 112], [24, 124], [20, 134]], 7.5, 6.5).end();
    for (const y of [120, 126]) P.dStroke([[22, y], [32, y + 2]], 0.5, 0.5, '#4c566a');
    P.begin(steel, { round: 9 }).ell(36, 106, 13, 12).end();
    P.begin(steel, { round: 6 }).ell(18, 138, 10, 8).end();
    P.begin(red, { round: 4 }).poly([[8, 142], [16, 142], [16, 154], [8, 154]]).poly([[21, 142], [29, 142], [29, 154], [21, 154]]).end();
    P.begin(pole, { round: 2, noShadow: true }).poly([[8, 150], [16, 150], [16, 154], [8, 154]]).poly([[21, 150], [29, 150], [29, 154], [21, 154]]).end();
    P.begin(steel, { round: 9 }).ell(120, 104, 12, 11).end();
    // vordere Hälfte der Umlaufbahn mit Eisenteilen
    orbit(P, 78, 36, 72, 15, 0, Math.PI);
    nut(P, iron, 10, 40, 6.5); screw(P, iron, 140, 46, -0.5, 1.3); bolt(P, iron, 138, 22, 2.7, 1.1); nut(P, iron, 18, 22, 4.5);
    for (const [x, y, s] of [[8, 76, 3], [152, 80, 3.5], [154, 6, 2.5], [6, 100, 2.5]]) spark(P, x, y, s);
    if (kind === 'h') { P.dEll(112, 56, 3, 4, '#7ab8ff'); P.dEll(112, 54, 1.5, 1.5, '#e8f4ff'); }
  },
  back(P) {
    const steel = P.mat(STEEL, { line: '#1a1e2a', soft: 0.45 }), dark = P.mat(DARK, { line: '#141822', soft: 0.5 }), plate = P.mat(PLATE, { line: '#2a3040', soft: 0.4 });
    const red = P.mat(RED, { line: '#3a0a14', gloss: true, soft: 0.45 }), pole = P.mat(POLE, { line: '#262c3a', gloss: true, soft: 0.45 });
    const iron = P.mat(['#ffffff', '#c4ccd8', '#949eae', '#646e80', '#40485a'], { line: '#1a1e2a', gloss: true, soft: 0.45 });
    orbit(P, 64, 34, 58, 12, 0, Math.PI);
    for (const x of [46, 82]) { P.begin(dark, { round: 4 }).poly([[x - 6, 100], [x + 6, 100], [x + 5, 114], [x - 5, 114]]).end(); P.begin(steel, { round: 4 }); rrect(P, x - 11, 112, x + 11, 122, 3).end(); }
    for (const s of [-1, 1]) { P.begin(dark, { round: 4 }).stroke([[64 + s * 30, 84], [64 + s * 40, 96], [64 + s * 42, 106]], 5, 4.5).end(); P.begin(steel, { round: 5 }).ell(64 + s * 42, 108, 7, 6).end(); P.begin(red, { round: 3 }).poly([[64 + s * 42 - 7, 111], [64 + s * 42 - 2, 111], [64 + s * 42 - 2, 120], [64 + s * 42 - 7, 120]]).poly([[64 + s * 42 + 2, 111], [64 + s * 42 + 7, 111], [64 + s * 42 + 7, 120], [64 + s * 42 + 2, 120]]).end(); }
    shoeUp(P.begin(red, { round: 6 }), 64, 44, 42, 26, 12).end();
    P.begin(pole, { round: 3 }).poly([[22, 3], [38, 3], [38, 13], [22, 13]]).poly([[90, 3], [106, 3], [106, 13], [90, 13]]).end();
    P.dStroke([[94, 7.5], [102, 7.5]], 1, 1, '#3a5ab8'); P.dStroke([[26, 7.5], [34, 7.5]], 1, 1, '#d8434a'); P.dStroke([[30, 3.5], [30, 11.5]], 1, 1, '#d8434a');
    zap(P, [[40, 8], [46, 4], [52, 11], [58, 4], [64, 11], [70, 4], [76, 11], [82, 4], [88, 8]]);
    const torso = P.begin(steel, { round: 8 }).poly([[36, 76], [92, 76], [88, 104], [40, 104]]).end();
    const pack = P.begin(dark, { round: 5 }); rrect(pack, 46, 80, 82, 100, 4); pack.end();
    for (const y of [85, 90, 95]) P.dStroke([[50, y], [78, y]], 0.6, 0.6, '#323848');
    P.begin(red, { round: 3 }).ell(64, 90, 4, 4).end();
    for (const s of [-1, 1]) P.begin(steel, { round: 7 }).ell(64 + s * 30, 80, 9, 9).end();
    const head = P.begin(steel, { round: 9 }); rrect(head, 32, 32, 96, 78, 9); head.end();
    const panel = P.begin(plate, { round: 5 }); rrect(panel, 44, 44, 84, 66, 4); panel.end();
    for (const y of [50, 55, 60]) P.dStroke([[48, y], [80, y]], 0.6, 0.6, '#7684a0');
    for (const [x, y] of [[34, 38], [94, 38], [34, 74], [94, 74]]) rivet(P, x, y);
    orbit(P, 64, 34, 58, 12, Math.PI, Math.PI * 2);
    nut(P, iron, 8, 38, 5.5); screw(P, iron, 116, 30, 2.4, 1.1); bolt(P, iron, 112, 46, 0.3, 0.9);
  }
};
