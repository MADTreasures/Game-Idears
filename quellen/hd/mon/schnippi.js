// SCHNIPPI (Nr. 57, Plastik/Stahl): Scherchen – kleine Bastelschere: rote Plastikgriffe, in deren Ringen die Augen sitzen,
// Plastiknabe mit Mund und Kreuzschlitz-Gelenkschraube, die Stahlklingen sind die Beine (Schliff, Glanz, Kratzer).
'use strict';
const PLA = ['#ffd6cc', '#ea4440', '#c82a34', '#8c1a2c', '#560e1e'], STEEL = ['#ffffff', '#e2e8f0', '#b0bccc', '#76849a', '#4a5468'];
const STEELD = ['#e8eef4', '#bac4d2', '#94a0b4', '#66728a', '#424b5e'];
const L = '#2a0a12';
// Klinge: von der Nabe (x0,y0) zur Spitze (x1,y1); Schneide auf der Seite side (+1 rechts, -1 links)
function blade(P, m, x0, y0, x1, y1, w, side) {
  const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l, nx = -uy * side, ny = ux * side;
  const pt = (t, k) => [x0 + dx * t + nx * w * k, y0 + dy * t + ny * w * k];
  const id = P.begin(m, { round: 5 }).poly([pt(0, -1), pt(0.55, -0.95), pt(0.9, -0.5), pt(1, 0), pt(0.85, 0.35), pt(0.4, 0.8), pt(0, 1)]).end();
  P.onPiece(id, () => {
    P.dStroke([pt(0.02, 0.62), pt(0.4, 0.55), pt(0.84, 0.22)], 0.8, 0.5, '#f4f8ff');          // Schliff (helle Schneide)
    P.dStroke([pt(0.04, 0.4), pt(0.4, 0.32), pt(0.8, 0.08)], 0.4, 0.3, '#76849a');
    P.dStroke([pt(0.12, -0.55), pt(0.6, -0.5)], 0.9, 0.5, '#ffffff');                           // Glanzstreif
    P.dStroke([pt(0.5, -0.2), pt(0.56, -0.05)], 0.35, 0.35, '#76849a'); P.dStroke([pt(0.3, 0.1), pt(0.34, 0.25)], 0.35, 0.35, '#76849a');   // Kratzer
  });
  return id;
}
// Griffring mit Auge im Loch
function ring(P, m, cx, cy, R, r, rot) {
  const id = P.begin(m, { round: 7 }).ell(cx, cy, R, R * 0.92, rot).ell(cx, cy, r, r * 0.9, rot, true).end();
  P.onPiece(id, () => { P.dStroke([[cx - R * 0.72, cy - R * 0.2], [cx - R * 0.52, cy - R * 0.6], [cx - R * 0.15, cy - R * 0.8]], 1.6, 1, '#ffe4dc'); });
  return id;
}
module.exports = {
  size: 160,
  front(P, kind) {
    const pla = P.mat(PLA, { line: '#3a0a14', gloss: true, soft: 0.6 }), steel = P.mat(STEEL, { line: '#161c2a', gloss: true, soft: 0.65 }), steelD = P.mat(STEELD, { line: '#121826', gloss: true, soft: 0.65 });
    // hintere Klinge (rechtes Bein)
    blade(P, steelD, 88, 96, 136, 154, 12, -1);
    // Griffschenkel zur Nabe
    P.begin(pla, { round: 6 }).stroke([[58, 66], [70, 82], [80, 94]], 10, 8.5).end();
    P.begin(pla, { round: 6 }).stroke([[104, 62], [94, 80], [84, 94]], 9.5, 8.5).end();
    // Griffringe (gross) mit Augen
    const cL = [48, 42], cR = [110, 38];
    ring(P, pla, cL[0], cL[1], 31, 18, -0.15); ring(P, pla, cR[0], cR[1], 27, 15.5, 0.15);
    const EL = '#200810';
    if (kind === 'n') {
      P.eye(cL[0], cL[1], 17, 16, '#3a2a8a', { line: EL, lookX: -0.4, iris: 0.72 }); P.eye(cR[0], cR[1], 14.4, 13.6, '#3a2a8a', { line: EL, lookX: -0.4, iris: 0.72 });
    } else {
      P.dEll(cL[0], cL[1], 18.4, 16.8, '#ffb0a4', -0.15); P.dEll(cR[0], cR[1], 16, 14.4, '#ffb0a4', 0.15);
      P.dEll(cL[0] - 4, cL[1] - 5, 7, 4.6, '#ffd4cc'); P.dEll(cR[0] - 3, cR[1] - 4, 6, 4, '#ffd4cc');
      if (kind === 'b') { P.eyeClosed(cL[0], cL[1], 11, 9, { line: EL }); P.eyeClosed(cR[0], cR[1], 9.5, 8, { line: EL }); }
      else { P.eyeHurt(cL[0], cL[1], 9, 9, { side: 1, line: EL }); P.eyeHurt(cR[0], cR[1], 8, 8, { side: -1, line: EL }); }
    }
    // vordere Klinge (linkes Bein)
    blade(P, steel, 76, 96, 26, 154, 12.5, 1);
    // Plastiknabe mit Gesicht und Gelenkschraube
    const hub = P.begin(pla, { round: 12 }).ell(82, 94, 20, 17).end();
    P.onPiece(hub, () => { P.dStroke([[66, 88], [70, 82], [78, 79]], 1.4, 0.9, '#ffe4dc'); P.dEll(68, 96, 4, 2.4, '#ff9a90'); P.dEll(97, 94, 3.6, 2.2, '#ff9a90'); });
    P.begin(steel, { round: 4 }).ell(83, 102, 6.5, 6).end();
    P.dStroke([[79, 102], [87, 102]], 0.7, 0.7, '#2a3040'); P.dStroke([[83, 98], [83, 106]], 0.7, 0.7, '#2a3040'); P.px(81, 100, '#ffffff');
    if (kind === 'h') { P.dEll(82, 91, 5, 4, L); P.dEll(82, 92.5, 3, 1.8, '#ff9aa6'); P.dEll(144, 20, 3.2, 4.2, '#7ab8ff'); P.dEll(144, 17, 1.5, 1.5, '#e8f4ff'); P.dPoly([[141, 18], [144, 11], [147, 18]], '#7ab8ff'); }
    else { P.dPoly([[74, 88], [90, 87], [87, 93], [82, 95], [77, 93]], L); P.dEll(82, 93, 3.4, 1.6, '#ff8a9a'); P.dPoly([[76, 88], [79, 88], [77.6, 90.4]], '#ffffff'); }
    // Schnipp-Striche
    for (const [a, b] of [[[14, 102], [6, 98]], [[16, 110], [6, 110]], [[16, 118], [8, 122]]]) P.dStroke([a, b], 0.7, 0.5, '#8a94a8');
  },
  back(P) {
    const pla = P.mat(PLA, { line: '#3a0a14', gloss: true, soft: 0.6 }), steel = P.mat(STEEL, { line: '#161c2a', gloss: true, soft: 0.65 }), steelD = P.mat(STEELD, { line: '#121826', gloss: true, soft: 0.65 });
    blade(P, steelD, 60, 76, 22, 122, 9, 1);
    P.begin(pla, { round: 5 }).stroke([[44, 50], [54, 64], [62, 76]], 7.5, 7).end();
    P.begin(pla, { round: 5 }).stroke([[86, 50], [76, 64], [66, 76]], 7.5, 7).end();
    for (const [cx, cy, R, r] of [[38, 32, 25, 14], [90, 32, 25, 14]]) {
      P.begin(P.mat(['#ffffff', '#f6f4fa', '#dcd8e6', '#aaa4be', '#7c7696'], { line: '#2a0a14' }), { round: 10 }).ell(cx, cy, r + 1, r).end();
      ring(P, pla, cx, cy, R, r, 0);
    }
    blade(P, steel, 68, 76, 106, 122, 9, -1);
    P.begin(pla, { round: 8 }).ell(64, 76, 15, 12).end();
    P.begin(steel, { round: 3 }).ell(64, 78, 5, 4.6).end();
    P.dEll(64, 76, 1.6, 1.6, '#4a5468');
  }
};
