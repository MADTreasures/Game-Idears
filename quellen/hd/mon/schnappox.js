// SCHNAPPOX (Nr. 58, Plastik/Stahl): Schneider – grosse Schneiderschere: blaue Griffe (ein runder, ein langer Ring) mit
// grimmigen Augen, Nabe als Rumpf mit Gürtel und Schnalle, Massband um den Hals, vier mondhell geschliffene Klingen als
// Arme und Beine, Glanzfunkeln an den Schneiden.
'use strict';
const PLA = ['#c8d8ff', '#4676dc', '#2c56bc', '#1c3a8a', '#102256'], STEEL = ['#ffffff', '#e6ecf4', '#b4c0d0', '#7a889e', '#4c566c'];
const STEELD = ['#eaf0f6', '#bcc6d4', '#96a2b6', '#68748c', '#434c60'], TAPE = ['#fff8d0', '#ffe27a', '#f2c640', '#c08e22', '#805a12'];
const LEATH = ['#c8906a', '#9c6440', '#7a4a2c', '#56321c', '#381e10'];
const L = '#0a1230';
function blade(P, m, x0, y0, x1, y1, w, side) {
  const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l, nx = -uy * side, ny = ux * side;
  const pt = (t, k) => [x0 + dx * t + nx * w * k, y0 + dy * t + ny * w * k];
  const id = P.begin(m, { round: 6 }).poly([pt(0, -1), pt(0.55, -0.95), pt(0.9, -0.5), pt(1, 0), pt(0.85, 0.35), pt(0.4, 0.8), pt(0, 1)]).end();
  P.onPiece(id, () => {
    P.dStroke([pt(0.02, 0.62), pt(0.4, 0.55), pt(0.84, 0.22)], 0.9, 0.5, '#f8fbff');
    P.dStroke([pt(0.04, 0.4), pt(0.4, 0.32), pt(0.8, 0.08)], 0.45, 0.3, '#7a889e');
    P.dStroke([pt(0.12, -0.55), pt(0.6, -0.5)], 1, 0.5, '#ffffff');
    P.dStroke([pt(0.5, -0.2), pt(0.56, -0.05)], 0.35, 0.35, '#7a889e'); P.dStroke([pt(0.28, 0.1), pt(0.32, 0.26)], 0.35, 0.35, '#7a889e');
  });
  return pt;
}
function glint(P, x, y, r) { P.dStroke([[x - r, y], [x + r, y]], 0.5, 0.5, '#ffffff'); P.dStroke([[x, y - r], [x, y + r]], 0.5, 0.5, '#ffffff'); P.dEll(x, y, 1.2, 1.2, '#ffffff'); }
function ring(P, m, cx, cy, Rx, Ry, rx, ry, rot) {
  const id = P.begin(m, { round: 7 }).ell(cx, cy, Rx, Ry, rot).ell(cx, cy, rx, ry, rot, true).end();
  P.onPiece(id, () => P.dStroke([[cx - Rx * 0.74, cy - Ry * 0.1], [cx - Rx * 0.55, cy - Ry * 0.58], [cx - Rx * 0.15, cy - Ry * 0.82]], 1.6, 1, '#e8f0ff'));
  return id;
}
module.exports = {
  size: 160,
  front(P, kind) {
    const pla = P.mat(PLA, { line: '#0c1638', gloss: true, soft: 0.6 }), steel = P.mat(STEEL, { line: '#141a28', gloss: true, soft: 0.65 }), steelD = P.mat(STEELD, { line: '#101624', gloss: true, soft: 0.65 });
    const tape = P.mat(TAPE, { line: '#4a3208' }), leath = P.mat(LEATH, { line: '#24120a' }), gold = P.mat(['#fff6c8', '#fadc78', '#e2b040', '#b07a24', '#764612'], { line: '#4a2a08', gloss: true });
    // hintere Klingen: rechter Arm und rechtes Bein
    blade(P, steelD, 96, 80, 152, 26, 9, 1);
    blade(P, steelD, 88, 112, 130, 154, 10, -1);
    // Griffschenkel
    P.begin(pla, { round: 6 }).stroke([[56, 54], [68, 70], [78, 82]], 9, 8).end();
    P.begin(pla, { round: 6 }).stroke([[106, 52], [94, 70], [84, 82]], 9, 8).end();
    // Griffe: runder Ring links, langer Ring rechts (wie bei echter Schneiderschere)
    const cL = [50, 34], cR = [110, 30];
    ring(P, pla, cL[0], cL[1], 27, 25, 15.5, 14.5, -0.1); ring(P, pla, cR[0], cR[1], 30, 22, 17.5, 12, 0.12);
    // vordere Klingen: linker Arm und linkes Bein
    blade(P, steel, 62, 82, 8, 28, 9.5, -1);
    blade(P, steel, 72, 112, 30, 154, 10.5, 1);
    // Nabe/Rumpf mit Gürtel
    const hub = P.begin(pla, { round: 14 }).ell(80, 98, 26, 23).end();
    P.onPiece(hub, () => P.dStroke([[58, 92], [62, 84], [70, 78]], 1.6, 1, '#e8f0ff'));
    const belt = P.begin(leath, { round: 3 }).ell(80, 114, 25, 5).poly([[50, 100], [110, 100], [110, 109], [50, 109]], true).ell(80, 109, 24.4, 3).end();
    P.onPiece(belt, () => { for (let x = 58; x <= 102; x += 6) P.px(x, 113, '#381e10'); });
    P.begin(gold, { round: 2, shadow: 2 }).poly([[89, 108], [99, 107], [99, 117], [89, 118]]).poly([[92, 110.5], [96, 110.3], [96, 114.6], [92, 114.8]], true).end();
    // Massband um den Hals, ein Ende hängt herab
    const tp = P.begin(tape, { round: 3 }).stroke([[56, 88], [66, 80], [80, 77.5], [94, 80], [104, 88]], 3.4, 3.4).stroke([[102, 86], [108, 98], [110, 110], [108, 124]], 3.2, 3).end();
    P.onPiece(tp, () => { for (let i = 0; i < 15; i++) { const x = 58 + i * 3.2, y = 78.5 + (x - 80) * (x - 80) * 0.016; P.dStroke([[x, y - 1.6], [x, y + (i % 2 ? 0 : 1)]], 0.3, 0.3, '#5a3a10'); } for (let y = 92; y < 122; y += 3) P.dStroke([[106.4 + (y - 92) * 0.06, y], [109.2 + (y - 92) * 0.05, y]], 0.3, 0.3, '#5a3a10'); P.dEll(108, 121, 1.2, 1.2, '#d04040'); });
    // Gelenkschraube
    P.begin(steel, { round: 4 }).ell(78, 102, 6, 5.5).end();
    P.dStroke([[74.5, 102], [81.5, 102]], 0.6, 0.6, '#2a3040'); P.dStroke([[78, 98.5], [78, 105.5]], 0.6, 0.6, '#2a3040'); P.px(76, 100, '#ffffff');
    // Mund: grimmiges Zackengrinsen (Klingenzähne)
    if (kind !== 'h') {
      P.dPoly([[64, 87], [94, 86], [90, 94], [68, 94.5]], L);
      for (let i = 0; i < 5; i++) { const x = 66 + i * 5.6; P.dPoly([[x, 87.4], [x + 5, 87.2], [x + 2.5, 90.6]], '#f4f8ff'); P.dPoly([[x + 2.6, 94.2], [x + 5.2, 94], [x + 4, 91.4]], '#dfe6f0'); }
    } else { P.dEll(79, 91, 7, 5, L); P.dEll(79, 93, 4.4, 2.2, '#e8607a'); }
    // Augen in den Ringen (grimmig)
    const EL = '#0a1230';
    if (kind === 'n') {
      P.eye(cL[0], cL[1], 15, 14, '#d03a2a', { line: EL, lookX: -0.4, lookY: 0.3, iris: 0.66 }); P.eye(cR[0], cR[1], 16.5, 11.4, '#d03a2a', { line: EL, lookX: -0.4, lookY: 0.3, iris: 0.6 });
      P.dPoly([[34, 18], [66, 28], [66, 34], [34, 25]], '#26449a'); P.dStroke([[35, 25], [66, 33.4]], 1.2, 1.2, EL);
      P.dPoly([[94, 26], [128, 16], [128, 22], [94, 32]], '#26449a'); P.dStroke([[94, 31.4], [127, 21.6]], 1.2, 1.2, EL);
    } else {
      P.dEll(cL[0], cL[1], 16.4, 15.4, '#9ab8f4', -0.1); P.dEll(cR[0], cR[1], 18, 12.8, '#9ab8f4', 0.12);
      P.dEll(cL[0] - 4, cL[1] - 5, 6, 4, '#c8dafc'); P.dEll(cR[0] - 4, cR[1] - 4, 6, 3.4, '#c8dafc');
      if (kind === 'b') { P.eyeClosed(cL[0], cL[1], 10, 8, { line: EL }); P.eyeClosed(cR[0], cR[1], 11, 6, { line: EL }); }
      else { P.eyeHurt(cL[0], cL[1], 9, 8, { side: 1, line: EL }); P.eyeHurt(cR[0], cR[1], 9, 7, { side: -1, line: EL }); }
    }
    // Schweisstropfen getroffen
    if (kind === 'h') { P.dEll(146, 52, 3.2, 4.2, '#7ab8ff'); P.dEll(146, 49, 1.5, 1.5, '#e8f4ff'); P.dPoly([[143, 50], [146, 43], [149, 50]], '#7ab8ff'); }
    // Mondlicht-Funkeln an den Schneiden
    glint(P, 18, 40, 4); glint(P, 140, 36, 3.5); glint(P, 40, 144, 3); glint(P, 122, 146, 3);
  },
  back(P) {
    const pla = P.mat(PLA, { line: '#0c1638', gloss: true, soft: 0.6 }), steel = P.mat(STEEL, { line: '#141a28', gloss: true, soft: 0.65 }), steelD = P.mat(STEELD, { line: '#101624', gloss: true, soft: 0.65 });
    const tape = P.mat(TAPE, { line: '#4a3208' }), leath = P.mat(LEATH, { line: '#24120a' });
    blade(P, steelD, 60, 86, 26, 122, 8, 1); blade(P, steelD, 68, 86, 102, 122, 8, -1);
    blade(P, steel, 52, 70, 6, 26, 7.5, -1); blade(P, steel, 76, 70, 122, 26, 7.5, 1);
    P.begin(pla, { round: 5 }).stroke([[42, 46], [54, 60], [62, 70]], 7, 6.5).end();
    P.begin(pla, { round: 5 }).stroke([[88, 46], [76, 60], [66, 70]], 7, 6.5).end();
    const eyeB = P.mat(['#ffffff', '#f6f4fa', '#dcd8e6', '#aaa4be', '#7c7696'], { line: '#0c1638' });
    P.begin(eyeB, { round: 10 }).ell(40, 30, 13, 12).end(); P.begin(eyeB, { round: 10 }).ell(90, 28, 15, 10).end();
    ring(P, pla, 40, 30, 22, 20, 12.5, 11.5, 0.1); ring(P, pla, 90, 28, 25, 18, 14.5, 9.5, -0.12);
    P.begin(pla, { round: 12 }).ell(64, 78, 20, 18).end();
    const belt = P.begin(leath, { round: 3 }).ell(64, 88, 20, 3.6).poly([[40, 76], [90, 76], [90, 85.5], [40, 85.5]], true).ell(64, 85.5, 19.4, 2).end();
    P.begin(tape, { round: 3 }).stroke([[46, 66], [56, 70], [64, 71], [72, 70], [82, 66]], 3, 3).stroke([[50, 68], [42, 80], [40, 94]], 2.8, 2.6).end();
    P.begin(steel, { round: 3 }).ell(64, 74, 4, 3.6).end();
    glint(P, 14, 36, 3); glint(P, 114, 36, 3);
  }
};
