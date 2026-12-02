// MAGNO (Nr. 76, Stahl/Elektro): Magnet – roter Hufeisenmagnet mit Tiefe (3D), silberne Polschuhe mit + und −,
// Gesicht auf dem Bogen, Funken zwischen den Polen, eine angezogene Schraube, Feld-Funkeln ringsum.
'use strict';
const RED = ['#ffb4a4', '#ec4a4a', '#cc3038', '#96202e', '#5e1222'], REDS = ['#d84a48', '#a82a34', '#86202c', '#641826', '#44101c'];
const STEEL = ['#ffffff', '#ccd6e2', '#9eaabb', '#6c7688', '#464e5e'], STEELS = ['#a8b2c2', '#828c9e', '#646e80', '#4a5262', '#323846'];
// Hufeisen-Maske: Bogen um (cx,cy) mit Aussen-/Innenradius, Schenkel bis y1
function shoe(P, cx, cy, R, r, y1) {
  P.ell(cx, cy, R, R).poly([[cx - R - 2, cy], [cx + R + 2, cy], [cx + R + 2, cy + R + 2], [cx - R - 2, cy + R + 2]], true).ell(cx, cy, r, r, 0, true);
  P.poly([[cx - R, cy - 0.5], [cx - r, cy - 0.5], [cx - r, y1], [cx - R, y1]]).poly([[cx + r, cy - 0.5], [cx + R, cy - 0.5], [cx + R, y1], [cx + r, y1]]);
  return P;
}
function spark(P, x, y, s) { P.dPoly([[x, y - s], [x + s * 0.3, y - s * 0.3], [x + s, y], [x + s * 0.3, y + s * 0.3], [x, y + s], [x - s * 0.3, y + s * 0.3], [x - s, y], [x - s * 0.3, y - s * 0.3]], '#ffe98c'); P.dEll(x, y, s * 0.3, s * 0.3, '#ffffff'); }
function zap(P, pts) { P.dStroke(pts, 1.6, 1.6, '#f8c444'); P.dStroke(pts, 0.7, 0.7, '#fffbe0'); }
// Schraube (klein): Kopf mit Schlitz, Gewindeschaft
function screw(P, steel, x, y, a, k) {
  const c = Math.cos(a), s = Math.sin(a), T = (u, v) => [x + u * c - v * s, y + u * s + v * c];
  P.begin(steel, { round: 2 }).poly([T(0, -2.2 * k), T(12 * k, -1.6 * k), T(15 * k, 0), T(12 * k, 1.6 * k), T(0, 2.2 * k)]).end();
  for (let i = 2; i < 12; i += 2.5) P.dStroke([T(i * k, -2 * k), T((i + 1.2) * k, 2 * k)], 0.4, 0.4, '#545e70');
  P.begin(steel, { round: 3 }).ell(x, y, 4 * k, 4 * k).end(); P.dStroke([T(-2.5 * k, -1.5 * k), T(2.5 * k, 1.5 * k)].map(p => p), 0.5, 0.5, '#363c4a');
}
module.exports = {
  size: 160,
  front(P, kind) {
    const red = P.mat(RED, { line: '#3a0a14', gloss: true, soft: 0.45 }), redS = P.mat(REDS, { line: '#2a0610' }), steel = P.mat(STEEL, { line: '#262c3a', gloss: true, soft: 0.45 }), steelS = P.mat(STEELS, { line: '#1c2030' });
    const cx = 74, cy = 72, R = 56, r = 22, y1 = 118, dx = 10, dy = -7;
    // Feld-Funkeln
    for (const [x, y, s] of [[10, 60, 4], [150, 44, 3.5], [14, 110, 3], [152, 100, 4], [26, 30, 2.5]]) spark(P, x, y, s);
    // Seitenfläche (Tiefe) – nach rechts oben versetzt
    shoe(P.begin(redS, { round: 6 }), cx + dx, cy + dy, R, r, y1 + dy).end();
    P.begin(steelS, { round: 4 }).poly([[cx - R + dx, y1 + dy], [cx - r + dx, y1 + dy], [cx - r + dx, 144 + dy], [cx - R + dx, 144 + dy]]).poly([[cx + r + dx, y1 + dy], [cx + R + dx, y1 + dy], [cx + R + dx, 144 + dy], [cx + r + dx, 144 + dy]]).end();
    // Verbindungen der Kanten (damit der Körper geschlossen wirkt)
    P.begin(redS, { round: 4, noShadow: true }).poly([[cx + R - 2, cy], [cx + R + dx, cy + dy], [cx + R + dx, y1 + dy], [cx + R, y1]]).end();
    P.begin(steelS, { round: 3, noShadow: true }).poly([[cx + R - 1, y1], [cx + R + dx, y1 + dy], [cx + R + dx, 144 + dy], [cx + R, 144]]).end();
    P.begin(steelS, { round: 3, noShadow: true }).poly([[cx + r - 1, y1], [cx + r + dx, y1 + dy], [cx + r + dx, 144 + dy], [cx + r, 144]]).end();
    // Vorderfläche: roter Bogen
    const body = shoe(P.begin(red, { round: 9 }), cx, cy, R, r, y1).end();
    // Polschuhe (silbern)
    const poleL = P.begin(steel, { round: 6 }).poly([[cx - R, y1 - 1], [cx - r, y1 - 1], [cx - r, 146], [cx - R, 146]]).end();
    const poleR = P.begin(steel, { round: 6 }).poly([[cx + r, y1 - 1], [cx + R, y1 - 1], [cx + R, 146], [cx + r, 146]]).end();
    // + und −
    const plus = (x, y) => { P.dStroke([[x - 5, y], [x + 5, y]], 1.4, 1.4, '#d8434a'); P.dStroke([[x, y - 5], [x, y + 5]], 1.4, 1.4, '#d8434a'); P.dStroke([[x - 4.5, y - 0.7], [x + 4.5, y - 0.7]], 0.4, 0.4, '#ffd0c8'); };
    plus(cx - (R + r) / 2, 133); P.dStroke([[cx + (R + r) / 2 - 6, 133], [cx + (R + r) / 2 + 6, 133]], 1.5, 1.5, '#3a5ab8'); P.dStroke([[cx + (R + r) / 2 - 5, 132.3], [cx + (R + r) / 2 + 5, 132.3]], 0.4, 0.4, '#a8c0ff');
    // Lackdetails: Kratzer, abgeplatzte Stellen, Glanzkante
    P.onPiece(body, () => {
      P.dStroke([[24, 80], [26, 58], [34, 38], [46, 26]], 1, 0.8, '#ff8a80');
      for (const [a, b] of [[[112, 60], [118, 66]], [[30, 92], [34, 98]], [[116, 98], [114, 106]]]) P.dStroke([a, b], 0.5, 0.4, '#ffd0c8');
      P.dEll(120, 82, 2.5, 1.6, '#bcc6d2'); P.px(119, 81, '#ffffff'); P.dEll(26, 108, 2, 1.3, '#bcc6d2');
    });
    P.onPiece(poleL, () => P.dStroke([[cx - R + 4, 124], [cx - R + 4, 140]], 0.8, 0.6, '#ffffff'));
    P.onPiece(poleR, () => P.dStroke([[cx + r + 4, 124], [cx + r + 4, 140]], 0.8, 0.6, '#ffffff'));
    // angezogene Schraube am rechten Pol
    screw(P, steel, 142, 96, 2.9, 1.25);
    // Funken zwischen den Polen
    zap(P, [[cx - r + 2, 128], [cx - 8, 122], [cx - 2, 134], [cx + 6, 124], [cx + r - 2, 130]]);
    // Gesicht auf dem Bogen
    P.onPiece(body, () => { P.dEll(34, 56, 6, 3.4, '#ff8a8a'); P.dEll(114, 50, 5.5, 3.2, '#ff8a8a'); });
    if (kind === 'b') { P.eyeClosed(50, 38, 11, 10, { line: '#2a0a14' }); P.eyeClosed(96, 34, 10, 9, { line: '#2a0a14' }); }
    else if (kind === 'h') { P.eyeHurt(50, 38, 9, 9, { side: 1, line: '#2a0a14' }); P.eyeHurt(96, 34, 8, 8, { side: -1, line: '#2a0a14' }); }
    else { P.eye(50, 37, 11, 12, '#2a4ab0', { line: '#2a0a14', lookX: -0.4 }); P.eye(96, 33, 10, 11, '#2a4ab0', { line: '#2a0a14', lookX: -0.4 }); }
    if (kind === 'h') { P.dEll(73, 44, 5, 4, '#3a0a14'); P.dEll(73, 45.5, 3, 1.8, '#ff9aa0'); P.dEll(126, 30, 3, 4, '#7ab8ff'); P.dEll(126, 28, 1.5, 1.5, '#e8f4ff'); }
    else { P.dStroke([[66, 41], [70, 45], [76, 46], [81, 43]], 0.9, 0.9, '#3a0a14'); P.dEll(74, 47, 2.6, 1.4, '#ff9aa0'); }
  },
  back(P) {
    const red = P.mat(RED, { line: '#3a0a14', gloss: true, soft: 0.45 }), redS = P.mat(REDS, { line: '#2a0610' }), steel = P.mat(STEEL, { line: '#262c3a', gloss: true, soft: 0.45 }), steelS = P.mat(STEELS, { line: '#1c2030' });
    const cx = 64, cy = 60, R = 48, r = 18, y1 = 98, dx = -7, dy = -5;
    for (const [x, y, s] of [[6, 30, 3], [122, 50, 3.5], [120, 96, 2.5], [8, 84, 2.5]]) spark(P, x, y, s);
    shoe(P.begin(redS, { round: 5 }), cx + dx, cy + dy, R, r, y1 + dy).end();
    P.begin(steelS, { round: 3 }).poly([[cx - R + dx, y1 + dy], [cx - r + dx, y1 + dy], [cx - r + dx, 120 + dy], [cx - R + dx, 120 + dy]]).poly([[cx + r + dx, y1 + dy], [cx + R + dx, y1 + dy], [cx + R + dx, 120 + dy], [cx + r + dx, 120 + dy]]).end();
    const body = shoe(P.begin(red, { round: 8 }), cx, cy, R, r, y1).end();
    P.begin(steel, { round: 5 }).poly([[cx - R, y1 - 1], [cx - r, y1 - 1], [cx - r, 121], [cx - R, 121]]).end();
    P.begin(steel, { round: 5 }).poly([[cx + r, y1 - 1], [cx + R, y1 - 1], [cx + R, 121], [cx + r, 121]]).end();
    P.dStroke([[cx - (R + r) / 2 - 5, 110], [cx - (R + r) / 2 + 5, 110]], 1.2, 1.2, '#3a5ab8');
    const px = cx + (R + r) / 2; P.dStroke([[px - 5, 110], [px + 5, 110]], 1.2, 1.2, '#d8434a'); P.dStroke([[px, 105], [px, 115]], 1.2, 1.2, '#d8434a');
    P.onPiece(body, () => { P.dStroke([[22, 54], [28, 34], [44, 18], [60, 14]], 0.8, 0.6, '#ff9a90'); P.dStroke([[42, 44], [56, 36], [72, 36], [86, 44]], 0.5, 0.5, '#a42a38'); P.dEll(96, 70, 2, 1.3, '#bcc6d2'); });
    zap(P, [[cx - r + 2, 108], [cx - 6, 102], [cx, 112], [cx + 6, 104], [cx + r - 2, 110]]);
    screw(P, steel, 12, 74, 0.3, 1);
  }
};
