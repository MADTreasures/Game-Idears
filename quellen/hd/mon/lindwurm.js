// LINDWURM (Nr. 83, Drache/Boden): Erddrache ohne Flügel – mächtiger, aufgerollter Wurmdrache (zwei Windungen),
// aufgerichteter Hals mit Schuppenbauch und Rückenzacken (wie Wurmli), langer Drachenkopf mit Fangzähnen,
// zurückgeschwungenen Hörnern, Bartfäden und Nackenkamm; Felsbrocken und Erdkrümel am Boden.
'use strict';
const SKIN = ['#c4e8a0', '#7cb85a', '#5a9442', '#3e6c30', '#264a1e'], SKIND = ['#9cc87e', '#5e9644', '#467a34', '#305826', '#1c3a14'];
const BELLY = ['#fffbe8', '#fbf0cc', '#ecd89c', '#c4a86a', '#8e7442'], BONE = ['#ffffff', '#fff4d8', '#ecd8a4', '#c0a46c', '#86703e'];
const STONE = ['#f2f0ea', '#cfcbc0', '#a8a294', '#7c766a', '#544f46'], SOIL = ['#c8946a', '#a87448', '#8a5a34', '#68401e', '#462a12'];
function scales(P, pts, col) { for (const [x, y] of pts) P.dStroke([[x - 3, y + 0.5], [x - 1.5, y - 1.2], [x, y - 1.6], [x + 1.5, y - 1.2], [x + 3, y + 0.5]], 0.5, 0.5, col); }
function spike(P, bone, b, t, w) { const dx = t[0] - b[0], dy = t[1] - b[1], L = Math.hypot(dx, dy), nx = -dy / L * w, ny = dx / L * w; return P.begin(bone, { round: 3, shadow: 2 }).poly([[b[0] + nx, b[1] + ny], [t[0], t[1]], [b[0] - nx, b[1] - ny]]).end(); }
// Windung als dicker Schlauch entlang einer Ellipse: 'back' = hintere (obere) Hälfte, 'front' = vordere (untere) Hälfte
function arc(cx, cy, rx, ry, a0, a1) { const pts = []; for (let i = 0; i <= 24; i++) { const a = a0 + (a1 - a0) * i / 24; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); } return pts; }
function coil(P, skin, skinD, belly, cx, cy, rx, ry, r, part) {
  if (part === 'back') { const id = P.begin(skinD, { round: r * 0.9 }).stroke(arc(cx, cy, rx, ry, Math.PI * 1.02, Math.PI * 1.98), r * 0.9, r * 0.9).end(); P.onPiece(id, () => scales(P, arc(cx, cy - r * 0.3, rx, ry, Math.PI * 1.15, Math.PI * 1.85).filter((p, i) => i % 3 === 0), '#305826')); return id; }
  const pts = arc(cx, cy, rx, ry, -0.06, Math.PI + 0.06), id = P.begin(skin, { round: r * 0.95 }).stroke(pts, r, r).end();
  P.onPiece(id, () => {
    const low = arc(cx, cy + r * 0.62, rx, ry, 0.05, Math.PI - 0.05); P.dStroke(low, r * 0.36, r * 0.36, '#ecd89c'); P.dStroke(arc(cx, cy + r * 0.46, rx, ry, 0.05, Math.PI - 0.05), 0.5, 0.5, '#fffbe8');
    low.forEach((p, i) => { if (i % 2 === 0) P.dStroke([[p[0], p[1] - r * 0.34], [p[0], p[1] + r * 0.36]], 0.5, 0.5, '#c4a86a'); });
    scales(P, arc(cx, cy - r * 0.2, rx, ry, 0.25, Math.PI - 0.25).filter((p, i) => i % 3 === 1), '#3e6c30');
    P.dStroke(arc(cx, cy - r * 0.55, rx, ry, 0.9, Math.PI - 0.5), 0.6, 0.6, '#a8dc84');
  });
  return id;
}
function boulder(P, stone, x, y, rx, ry) { const id = P.begin(stone, { round: Math.min(rx, ry) * 0.8 }).poly([[x - rx, y + ry * 0.6], [x - rx * 0.8, y - ry * 0.4], [x - rx * 0.2, y - ry], [x + rx * 0.6, y - ry * 0.7], [x + rx, y + ry * 0.1], [x + rx * 0.8, y + ry * 0.7], [x, y + ry]]).end(); P.dStroke([[x - rx * 0.3, y - ry * 0.5], [x, y], [x - rx * 0.1, y + ry * 0.5]], 0.5, 0.4, '#7c766a'); return id; }
module.exports = {
  size: 160,
  front(P, kind) {
    const skin = P.mat(SKIN, { line: '#0e1a08' }), skinD = P.mat(SKIND, { line: '#0a1406' }), belly = P.mat(BELLY, { line: '#5a4420', hl: 0.6 }), bone = P.mat(BONE, { line: '#4a3a18' });
    const stone = P.mat(STONE, { line: '#2e2a24' }), soil = P.mat(SOIL, { line: '#2a1808' });
    // Erdboden
    P.begin(soil, { round: 6 }).ell(80, 148, 76, 9).end();
    // Schwanz rechts (hinter den Windungen), mit Zackenspitze
    P.begin(skinD, { round: 7 }).stroke([[126, 140], [142, 128], [150, 110], [148, 94]], 9, 3.5).end();
    spike(P, bone, [148, 96], [150, 78], 4.5); spike(P, bone, [146, 112], [156, 106], 3); spike(P, bone, [140, 126], [150, 124], 3);
    // Nackenkamm (dunkle Zacken hinter dem Kopf)
    for (const [b, t, w] of [[[96, 40], [118, 32], 6], [[98, 50], [120, 50], 6], [[96, 60], [114, 66], 5]]) P.begin(skinD, { round: 3 }).poly([[b[0], b[1] - w], t, [b[0], b[1] + w]]).end();
    // Windungen: hintere Hälften
    coil(P, skin, skinD, belly, 80, 130, 60, 13, 11, 'back');
    coil(P, skin, skinD, belly, 84, 110, 44, 10, 10, 'back');
    // Hals aus der oberen Windung, Rückenzacken
    for (const [b, t, w] of [[[112, 98], [126, 94], 5], [[114, 84], [128, 78], 5], [[110, 70], [124, 62], 4.5], [[104, 58], [116, 50], 4]]) spike(P, bone, b, t, w);
    const neck = P.begin(skin, { round: 15 }).stroke([[100, 112], [110, 92], [106, 70], [92, 52]], 18, 13).end();
    P.onPiece(neck, () => scales(P, [[110, 98], [112, 86], [108, 74], [102, 62], [116, 92]], '#3e6c30'));
    const bel = P.begin(belly, { round: 6 }).stroke([[88, 110], [94, 92], [90, 72], [79, 58]], 8, 6.5).end();
    P.onPiece(bel, () => { for (const y of [62, 70, 78, 86, 94, 102]) P.dStroke([[78, y - 1], [88, y + 1], [100, y + 1]], 0.6, 0.6, '#c4a86a'); });
    // Windungen: vordere Hälften (untere zuerst, die obere liegt darauf)
    coil(P, skin, skinD, belly, 80, 130, 60, 13, 11, 'front');
    coil(P, skin, skinD, belly, 84, 110, 44, 10, 10, 'front');
    // Felsbrocken und Krümel
    boulder(P, stone, 14, 144, 10, 8); boulder(P, stone, 146, 146, 8, 6); boulder(P, stone, 30, 152, 5, 4);
    for (const [x, y] of [[54, 152], [112, 154], [92, 152]]) { P.dEll(x, y, 3, 2, '#8a5a34'); P.dEll(x - 0.6, y - 0.6, 1.8, 1, '#c8946a'); }
    // Hörner (zurückgeschwungen, gerippt)
    for (const [pts, r0] of [[[[84, 28], [102, 18], [120, 14], [136, 18]], 6], [[[76, 26], [88, 12], [104, 5], [118, 4]], 5.5]]) {
      const h = P.begin(bone, { round: 4 }).stroke(pts, r0, 1).end();
      P.onPiece(h, () => { for (let i = 1; i < 4; i++) { const p = pts[i - 1], q = pts[i]; P.dStroke([[(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 - 3], [(p[0] + q[0]) / 2 + 1, (p[1] + q[1]) / 2 + 3]], 0.4, 0.4, '#c0a46c'); } });
    }
    // Unterkiefer
    const jaw = kind === 'h' ? [[70, 58], [28, 64], [24, 72], [34, 74], [72, 66]] : [[70, 56], [26, 58], [22, 64], [32, 66], [72, 64]];
    P.begin(skinD, { round: 5 }).poly(jaw).end();
    if (kind === 'h') P.dPoly([[30, 60], [66, 56], [68, 62], [34, 66]], '#6a1a24');
    // Kopf: Schädel und lange Schnauze
    const head = P.begin(skin, { round: 12 }).ell(80, 40, 22, 18).poly([[64, 28], [40, 34], [20, 40], [14, 48], [18, 56], [40, 58], [70, 56]]).end();
    P.toneShift(head, (x, y) => y > 53 && x < 76, 1);
    P.onPiece(head, () => { scales(P, [[88, 32], [94, 42], [86, 50], [52, 36], [38, 40]], '#3e6c30'); P.dStroke([[24, 44], [44, 40], [60, 38]], 0.5, 0.5, '#9cd47a'); });
    // Fangzähne
    for (const [x, l] of [[26, 7], [36, 5], [58, 6], [48, 4]]) P.begin(bone, { round: 2, noShadow: true }).poly([[x - 2, 55], [x + 2, 55], [x, 55 + l]]).end();
    // Nasenloch, Brauenwulst, Bartfäden
    P.dEll(19, 45, 2.4, 1.6, '#0e1a08'); P.dEll(18.5, 44.5, 1, 0.6, '#5a9442');
    P.dStroke([[22, 50], [14, 58], [8, 68], [10, 78], [6, 86]], 0.9, 0.4, '#ecd8a4'); P.dStroke([[32, 56], [28, 66], [32, 76], [28, 84]], 0.8, 0.4, '#ecd8a4');
    // Augen: streng, bernsteinfarben
    if (kind === 'b') P.eyeClosed(72, 39, 7, 5, { line: '#0e1a08' });
    else if (kind === 'h') P.eyeHurt(72, 39, 6.5, 5, { side: 1, line: '#0e1a08' });
    else { P.eye(72, 39, 7.5, 6, '#e8a020', { line: '#0e1a08', lookX: -0.7, iris: 0.88 }); }
    P.begin(skinD, { round: 3, noShadow: true }).poly([[60, 33], [70, 29], [82, 30], [84, 34], [74, 33], [62, 36]]).end();
    P.begin(skinD, { round: 3, noShadow: true }).poly([[88, 26], [96, 24], [100, 28], [92, 30]]).end();
    if (kind === 'h') { P.dEll(104, 30, 3, 4, '#7ab8ff'); P.dEll(104, 28, 1.5, 1.5, '#e8f4ff'); }
    else P.dStroke([[24, 57], [44, 57], [66, 56]], 0.6, 0.6, '#0e1a08');
  },
  back(P) {
    const skin = P.mat(SKIN, { line: '#0e1a08' }), skinD = P.mat(SKIND, { line: '#0a1406' }), belly = P.mat(BELLY, { line: '#5a4420', hl: 0.6 }), bone = P.mat(BONE, { line: '#4a3a18' });
    const stone = P.mat(STONE, { line: '#2e2a24' }), soil = P.mat(SOIL, { line: '#2a1808' });
    P.begin(soil, { round: 5 }).ell(64, 120, 62, 7).end();
    // Schwanz links
    P.begin(skinD, { round: 6 }).stroke([[22, 112], [10, 100], [6, 84], [10, 72]], 7.5, 3).end(); spike(P, bone, [10, 74], [8, 58], 4);
    coil(P, skin, skinD, belly, 64, 106, 50, 11, 9.5, 'back');
    coil(P, skin, skinD, belly, 64, 90, 38, 8, 8.5, 'back');
    // Hals mit Rückenzacken in der Mitte
    for (const [b, t] of [[[50, 84], [38, 80]], [[48, 70], [36, 64]], [[50, 56], [38, 48]]]) spike(P, bone, b, t, 4.5);
    const neck = P.begin(skin, { round: 12 }).stroke([[64, 94], [58, 74], [56, 56], [58, 40]], 15, 12).end();
    P.onPiece(neck, () => scales(P, [[54, 80], [64, 74], [54, 64], [66, 88], [52, 90], [62, 58]], '#3e6c30'));
    P.begin(belly, { round: 4, noShadow: true }).stroke([[74, 92], [70, 74], [68, 58], [68, 46]], 4, 3.5).end();
    coil(P, skin, skinD, belly, 64, 106, 50, 11, 9.5, 'front');
    coil(P, skin, skinD, belly, 64, 90, 38, 8, 8.5, 'front');
    // Dreiviertel-Rückansicht: Kopf im Profil nach rechts oben, Hörner und Nackenkamm zum Betrachter
    for (const [b, t, w] of [[[50, 30], [34, 24], 5], [[50, 40], [34, 42], 5], [[52, 50], [38, 56], 4]]) P.begin(skinD, { round: 3 }).poly([[b[0], b[1] - w], t, [b[0], b[1] + w]]).end();
    P.begin(skinD, { round: 4 }).poly([[64, 40], [96, 40], [100, 46], [90, 48], [66, 46]]).end();
    const head = P.begin(skin, { round: 11 }).ell(60, 32, 17, 14).poly([[66, 22], [86, 24], [100, 28], [104, 34], [96, 40], [66, 42]]).end();
    P.toneShift(head, (x, y) => y > 38 && x > 64, 1);
    P.onPiece(head, () => { scales(P, [[52, 28], [62, 22], [56, 38], [80, 30], [70, 32]], '#3e6c30'); P.dStroke([[70, 26], [90, 28], [100, 31]], 0.4, 0.4, '#a8dc84'); });
    P.begin(skinD, { round: 2, noShadow: true }).poly([[70, 24], [80, 22], [84, 26], [74, 28]]).end();
    P.dEll(101, 31, 1.6, 1.2, '#0e1a08');
    for (const [pts, r0] of [[[[56, 22], [44, 14], [30, 11], [16, 13]], 5], [[[62, 20], [54, 10], [42, 5], [30, 5]], 4.5]]) P.begin(bone, { round: 3 }).stroke(pts, r0, 1).end();
    P.dStroke([[100, 38], [106, 48], [104, 58], [108, 66]], 0.7, 0.3, '#ecd8a4'); P.dStroke([[90, 44], [92, 54], [88, 62]], 0.6, 0.3, '#ecd8a4');
    boulder(P, stone, 12, 118, 8, 6); boulder(P, stone, 116, 118, 9, 7);
  }
};
