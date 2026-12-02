// DÖSLI (Nr. 59, Stahl): Blechdose – verbeulte Konservendose mit Aufreisslasche als Haarbüschel, Rillen, rotem Etikett
// (Fischlogo, Strichcode hinten), Beulen, Kratzern und Rostflecken; grummeliges Gesicht, Stummelärmchen, kleine Füsse.
'use strict';
const TIN = ['#ffffff', '#e2e8f0', '#b4bece', '#7a8698', '#4c5668'], TIND = ['#eef2f6', '#c4ccd8', '#9aa6b8', '#687488', '#444e60'];
const LABEL = ['#ff9c86', '#e65a48', '#c84434', '#8e2a26', '#5a1818'];
const L = '#1a1214';
// Zylinder-Schattierung: rechte Seite dunkler, heller Lichtstreifen links
function cyl(P, id, x0, x1) { const w = x1 - x0; P.toneShift(id, (x, y) => x > x0 + w * 0.8, 1); P.toneShift(id, (x, y) => x > x0 + w * 0.92, 1); P.toneShift(id, (x, y) => x > x0 + w * 0.1 && x < x0 + w * 0.2, -1); }
// Bogen auf dem Zylinder (Rille / Etikettkante)
function arc(cx, rx, y, ry) { const p = []; for (let x = cx - rx; x <= cx + rx + 0.01; x += 2) { const t = (x - cx) / rx; p.push([x, y + ry * Math.sqrt(Math.max(0, 1 - t * t))]); } return p; }
function rib(P, cx, rx, y, ry) { P.dStroke(arc(cx, rx - 1, y, ry), 0.6, 0.6, '#68748a'); P.dStroke(arc(cx, rx - 1, y + 1.4, ry), 0.5, 0.5, '#f4f8fc'); }
module.exports = {
  size: 160,
  front(P, kind) {
    const tin = P.mat(TIN, { line: '#161a24', gloss: true, soft: 0.6 }), tinD = P.mat(TIND, { line: '#121620', gloss: true, soft: 0.6 }), label = P.mat(LABEL, { line: '#3a0c0c', soft: 0.5 });
    const cx = 78, rx = 42, top = 46, bot = 136, ry = 11;
    // Füsse
    P.begin(tinD, { round: 5 }).ell(98, 148, 13, 7).end();
    // ferner Arm
    P.begin(tinD, { round: 6 }).ell(126, 106, 8, 10, 0.4).end();
    // Dosenkörper
    const body = P.begin(tin, { round: 12 }).poly([[cx - rx, top], [cx + rx, top], [cx + rx, bot], [cx - rx, bot]]).ell(cx, bot, rx, ry).ell(cx + rx + 3, 70, 5, 9, 0.2, true).end();
    cyl(P, body, cx - rx, cx + rx);
    P.begin(tinD, { round: 5 }).ell(58, 150, 14, 7).end();
    for (const x of [50, 56, 62]) P.dStroke([[x, 149], [x, 154]], 0.5, 0.5, '#444e60');
    // Rillen oben und unten
    for (const y of [52, 57]) rib(P, cx, rx, y, 7);
    for (const y of [126, 131]) rib(P, cx, rx, y, 7);
    // Etikett
    const lab = P.begin(label, { round: 8 }).poly([...arc(cx, rx + 0.6, 92, 8), ...arc(cx, rx + 0.6, 114, 9).reverse()]).end();
    cyl(P, lab, cx - rx, cx + rx);
    P.onPiece(lab, () => {
      P.dStroke(arc(cx, rx, 96.5, 8.4), 1.4, 1.4, '#fff0d8'); P.dStroke(arc(cx, rx, 114, 8.8), 1.2, 1.2, '#f2c640');
      // Fischlogo
      P.dEll(68, 108, 10, 5.5, '#fff0d8'); P.dPoly([[58, 108], [51, 103], [51, 113]], '#fff0d8'); P.dEll(74, 107, 1.3, 1.3, '#5a1818');
      for (const x of [64, 68]) P.dStroke([[x, 105], [x - 1.5, 108], [x, 111]], 0.35, 0.35, '#e6a890');
      for (const [x0, x1, y] of [[84, 108, 106], [84, 104, 111], [86, 110, 116]]) P.dStroke([[x0, y], [x1, y + 0.6]], 0.6, 0.6, '#ffd8c4');
    });
    // Rand unten
    P.begin(tinD, { round: 3 }).stroke(arc(cx, rx, bot - 1, ry), 2.2, 2.2).end();
    // Deckel mit Bördelrand
    const lid = P.begin(tinD, { round: 6 }).ell(cx, top, rx, ry).end();
    P.onPiece(lid, () => { P.dEll(cx, top + 0.5, rx - 8, ry - 3, '#9aa6b8'); P.dEll(cx, top, rx - 9, ry - 3.6, '#c4ccd8'); P.dStroke([[cx - 20, top - 3], [cx - 6, top - 6]], 0.6, 0.6, '#ffffff'); });
    const rim = P.begin(tin, { round: 3 }).ell(cx, top, rx + 1.5, ry + 1.5).ell(cx, top, rx - 3, ry - 2.6, 0, true).end();
    // Aufreisslasche (steht wie ein Haarbüschel hoch)
    P.begin(tin, { round: 3 }).poly([[cx - 3, top - 2], [cx + 7, top - 4], [cx + 6, top - 12], [cx - 2, top - 10]]).end();
    P.begin(tin, { round: 4 }).ell(cx + 5, top - 22, 10, 13, 0.25).ell(cx + 5.5, top - 23, 5.4, 7.6, 0.25, true).end();
    P.begin(tinD, { round: 2, noShadow: true }).ell(cx + 1, top - 2, 3, 2).end();
    // Beulen, Kratzer, Rost
    P.onPiece(body, () => {
      P.dEll(112, 70, 6, 10, '#68748a', 0.2); P.dEll(111, 69, 4, 8, '#9aa6b8', 0.2); P.dStroke([[106, 60], [107, 66], [105, 72], [107, 80]], 0.6, 0.5, '#ffffff'); P.dStroke([[115, 62], [113, 70], [115, 78]], 0.5, 0.4, '#4c5668');
      for (const p of [[[46, 120], [54, 126]], [[96, 122], [104, 118]], [[48, 76], [52, 80]]]) { P.dStroke(p, 0.45, 0.35, '#7a8698'); P.dStroke(p.map(q => [q[0] + 0.7, q[1] + 0.7]), 0.35, 0.3, '#ffffff'); }
      P.dEll(110, 128, 3, 2, '#9a5a2e'); P.dEll(111, 128.5, 1.4, 1, '#c87a40'); P.dEll(46, 132, 2, 1.4, '#9a5a2e');
      P.dStroke([[46, 56], [46, 132]], 1.4, 1.4, '#ffffff');
    });
    P.onPiece(rim, () => { P.dEll(56, 58, 4, 2, '#7a8698'); });
    // Gesicht (grummelig): ein Auge zusammengekniffen
    if (kind === 'b') { P.eyeClosed(60, 74, 9, 10, { line: L }); P.eyeClosed(94, 72, 8, 10, { line: L }); }
    else if (kind === 'h') { P.eyeHurt(60, 74, 8, 9, { side: 1, line: L }); P.eyeHurt(94, 72, 7, 9, { side: -1, line: L }); }
    else {
      P.eye(60, 74, 9, 11, '#3a5a8a', { line: L, lookX: -0.5 }); P.eye(94, 73, 8, 9, '#3a5a8a', { line: L, lookX: -0.5 });
      P.dPoly([[85, 63], [103, 61], [103, 70], [85, 71]], '#d4dae4'); P.dStroke([[85, 71], [94, 69.4], [103, 70]], 1.2, 1, L);
      P.dStroke([[50, 61], [60, 59], [70, 62]], 1.3, 0.9, L); P.dStroke([[85, 63], [94, 60], [104, 58]], 1.3, 0.9, L);
    }
    P.dEll(48, 84, 5, 2.8, '#f4a8b0'); P.dEll(106, 82, 4.4, 2.6, '#f4a8b0');
    if (kind === 'h') { P.dEll(77, 88, 6, 4.4, L); P.dEll(77, 89.5, 3.6, 2, '#e8607a'); P.dEll(130, 64, 3.2, 4.2, '#7ab8ff'); P.dEll(130, 61, 1.5, 1.5, '#e8f4ff'); P.dPoly([[127, 62], [130, 55], [133, 62]], '#7ab8ff'); }
    else { P.dStroke([[67, 88], [72, 86], [77, 88], [82, 86], [87, 88]], 0.9, 0.9, L); }
    // naher Arm (Stummel, angewinkelt)
    P.begin(tin, { round: 6 }).ell(32, 102, 8, 11, -0.5).end();
    P.dStroke([[28, 96], [30, 94]], 0.6, 0.6, '#ffffff');
  },
  back(P) {
    const tin = P.mat(TIN, { line: '#161a24', gloss: true, soft: 0.6 }), tinD = P.mat(TIND, { line: '#121620', gloss: true, soft: 0.6 }), label = P.mat(LABEL, { line: '#3a0c0c', soft: 0.5 });
    const cx = 64, rx = 34, top = 44, bot = 108, ry = 9;
    P.begin(tinD, { round: 4 }).ell(48, 118, 11, 5).end(); P.begin(tinD, { round: 4 }).ell(80, 118, 11, 5).end();
    P.begin(tinD, { round: 5 }).ell(26, 80, 7, 9, 0.5).end(); P.begin(tinD, { round: 5 }).ell(102, 80, 7, 9, -0.5).end();
    const body = P.begin(tin, { round: 10 }).poly([[cx - rx, top], [cx + rx, top], [cx + rx, bot], [cx - rx, bot]]).ell(cx, bot, rx, ry).end();
    cyl(P, body, cx - rx, cx + rx);
    for (const y of [52, 57]) rib(P, cx, rx, y, 6);
    for (const y of [99, 104]) rib(P, cx, rx, y, 6);
    const lab = P.begin(label, { round: 7 }).poly([...arc(cx, rx + 0.5, 64, 6.5), ...arc(cx, rx + 0.5, 88, 7.5).reverse()]).end();
    cyl(P, lab, cx - rx, cx + rx);
    P.onPiece(lab, () => {
      P.dPoly([[50, 72], [78, 72], [78, 88], [50, 88]], '#fff6ea');
      for (let i = 0; i < 18; i++) { const x = 52 + i * 1.4; if ([2, 5, 6, 9, 13, 15].includes(i)) continue; P.dStroke([[x, 74], [x, 84]], i % 3 ? 0.3 : 0.5, i % 3 ? 0.3 : 0.5, '#2a1a1a'); }
      P.dStroke([[52, 86.4], [76, 86.4]], 0.3, 0.3, '#6a5a5a');
      P.dStroke(arc(cx, rx, 66, 7), 1.2, 1.2, '#fff0d8');
    });
    P.begin(tinD, { round: 3 }).stroke(arc(cx, rx, bot - 1, ry), 1.8, 1.8).end();
    const lid = P.begin(tinD, { round: 5 }).ell(cx, top, rx, ry).end();
    P.onPiece(lid, () => { P.dEll(cx, top + 0.5, rx - 7, ry - 2.6, '#9aa6b8'); P.dEll(cx, top, rx - 8, ry - 3.2, '#c4ccd8'); });
    P.begin(tin, { round: 3 }).ell(cx, top, rx + 1.4, ry + 1.4).ell(cx, top, rx - 2.6, ry - 2.2, 0, true).end();
    P.begin(tin, { round: 3 }).poly([[cx - 2, top - 2], [cx + 5, top - 3], [cx + 4, top - 10], [cx - 1, top - 8]]).end();
    P.begin(tin, { round: 3 }).ell(cx + 3, top - 18, 8, 10, -0.2).ell(cx + 3.4, top - 19, 4.2, 6, -0.2, true).end();
    P.onPiece(body, () => { P.dEll(40, 94, 6, 7, '#7a8698', -0.3); P.dEll(41, 93, 4, 5, '#9aa6b8', -0.3); P.dStroke([[36, 48], [36, 104]], 1.2, 1.2, '#ffffff'); P.dEll(86, 98, 2.4, 1.6, '#9a5a2e'); });
  }
};
