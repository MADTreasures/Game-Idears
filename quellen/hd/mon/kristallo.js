// KRISTALLO (Nr. 81, Gestein/Glitzer): Kristall – Wesen aus geschliffenem Eis- und Amethystkristall: facettierter Kopf
// mit Kristallkrone, Brustkristall mit Murmels Glaskugel als leuchtendem Kern, Kristallsplitter-Strahlenkranz, Arme
// und Beine aus Kristallblöcken. Facetten als einzelne Flächen (hell zur Lichtseite, dunkel zur Schattenseite).
'use strict';
const ICE = ['#ffffff', '#cdeafc', '#9cccf2', '#6c9ede', '#466cb4'], GLASS = ['#ffffff', '#a8e6f6', '#72cae8', '#3e9ccc', '#1e6496'];
const C = { iceL: '#eef9ff', iceM: '#bfe2f8', iceD: '#86b0e0', vioL: '#e6dcff', vioM: '#b8a0f0', vioD: '#8668cc' };
function sparkle(P, x, y, s) { P.dPoly([[x, y - s], [x + s * 0.25, y - s * 0.25], [x + s, y], [x + s * 0.25, y + s * 0.25], [x, y + s], [x - s * 0.25, y + s * 0.25], [x - s, y], [x - s * 0.25, y - s * 0.25]], '#e6dcff'); P.dEll(x, y, s * 0.28, s * 0.28, '#ffffff'); }
// Kristallsplitter: zwei Facetten entlang der Mittelkante von Basis b zur Spitze t
function shard(P, M, b, t, w, vio, opt) {
  const dx = t[0] - b[0], dy = t[1] - b[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, nx = -uy, ny = ux, k = (opt && opt.k) || 0.7;
  const A = (s, o) => [b[0] + ux * L * s + nx * o, b[1] + uy * L * s + ny * o];
  const lightN = (nx * -0.55 + ny * -0.8) > 0 ? 1 : -1;              // welche Seite zum Licht zeigt
  const sideL = lightN, sideD = -lightN;
  const mL = vio ? M.vioL : M.iceL, mD = vio ? M.vioD : M.iceD, line = vio ? '#d6c8ff' : '#ffffff';
  P.begin(mL, { round: 2, noShadow: !!(opt && opt.noShadow) }).poly([A(0, 0), A(0, w * sideL), A(k, w * sideL), [t[0], t[1]]]).end();
  P.begin(mD, { round: 2, noShadow: true }).poly([A(0, 0), A(0, w * sideD), A(k, w * sideD), [t[0], t[1]]]).end();
  P.dStroke([A(0.08, w * sideL * 0.15), A(0.92, w * sideL * 0.04)], 0.4, 0.3, line);
}
// Schliff: helle Kante oben/links, dunkle Kante unten/rechts, innere Lichtbrechungen
function cut(P, id, pts, streaks) {
  P.onPiece(id, () => {
    const n = pts.length;
    for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, nx = -(b[1] - a[1]), ny = b[0] - a[0], lit = (nx * -0.55 + ny * -0.8) < 0; P.dStroke([a, b], 1.4, 1.4, lit ? '#f2faff' : '#7aa2d8'); }
    for (const [a, b, c] of streaks) P.dStroke([a, b], 0.5, 0.4, c || '#ffffff');
  });
}
function core(P, glass, cx, cy, R) {
  for (const [r, c] of [[R + 7, '#d8f6ff'], [R + 4, '#f2fcff']]) P.dEll(cx, cy, r, r, c);
  const id = P.begin(glass, { round: R * 0.7 }).ell(cx, cy, R, R).end();
  P.onPiece(id, () => {
    P.dEll(cx, cy + R * 0.15, R * 0.6, R * 0.5, '#d8f6ff'); P.dEll(cx, cy + R * 0.15, R * 0.32, R * 0.28, '#ffffff');
    const band = []; for (let i = 0; i <= 10; i++) { const t = i / 10; band.push([cx - R + 2 * R * t, cy + R * 0.45 + Math.sin(t * Math.PI * 2.2 + 0.4) * R * 0.14]); }
    P.dStroke(band, R * 0.14, R * 0.14, '#3a7ab8'); P.dStroke(band.map(p => [p[0], p[1] - R * 0.1]), 0.5, 0.5, '#9ad6ff');
    P.dPoly([[cx - R * 0.66, cy - R * 0.3], [cx - R * 0.5, cy - R * 0.62], [cx - R * 0.2, cy - R * 0.78], [cx - R * 0.42, cy - R * 0.44]], '#ffffff');
  });
  for (const [a, l] of [[-0.3, 1.9], [1.2, 1.7], [2.6, 1.8], [4.1, 1.7], [5.3, 1.9]]) P.dStroke([[cx + Math.cos(a) * (R + 2), cy + Math.sin(a) * (R + 2)], [cx + Math.cos(a) * R * l, cy + Math.sin(a) * R * l]], 0.5, 0.3, '#ffffff');
  return id;
}
module.exports = {
  size: 160,
  front(P, kind) {
    const M = {}; for (const k in C) M[k] = P.mat(C[k], { flat: true, line: k.startsWith('vio') ? '#2a1660' : '#14305a' });
    const ice = P.mat(ICE, { line: '#14305a', soft: 0.45 }), glass = P.mat(GLASS, { line: '#0e2a44', gloss: true, soft: 0.45 });
    for (const [x, y, s] of [[10, 20, 4], [150, 40, 4.5], [8, 92, 3], [152, 92, 3.5], [140, 150, 3]]) sparkle(P, x, y, s);
    // Strahlenkranz aus Splittern hinter dem Körper
    shard(P, M, [62, 84], [24, 30], 9, true); shard(P, M, [96, 82], [134, 28], 9, true);
    shard(P, M, [56, 96], [8, 74], 10, false); shard(P, M, [102, 94], [152, 70], 10, false);
    shard(P, M, [56, 108], [10, 118], 9, true); shard(P, M, [104, 106], [150, 120], 9, true);
    // Beine
    for (const x of [64, 94]) {
      P.begin(M.iceL, { round: 2 }).poly([[x - 11, 130], [x, 130], [x, 154], [x - 12, 154]]).end();
      P.begin(M.iceD, { round: 2, noShadow: true }).poly([[x, 130], [x + 11, 130], [x + 12, 154], [x, 154]]).end();
      P.dStroke([[x - 10, 146], [x + 10, 146]], 0.4, 0.4, '#ffffff');
    }
    // Rumpf: grosser Edelstein (Mitte schattiert, Seitenfacetten flach)
    P.begin(M.iceL, { round: 2 }).poly([[50, 98], [62, 98], [60, 134], [46, 116]]).end();
    P.begin(M.iceD, { round: 2, noShadow: true }).poly([[98, 98], [110, 98], [114, 116], [100, 134]]).end();
    const torso = P.begin(ice, { round: 10 }).poly([[60, 96], [100, 96], [102, 134], [60, 134]]).end();
    cut(P, torso, [[60, 96], [100, 96], [102, 134], [60, 134]], [[[64, 120], [72, 100]], [[94, 100], [98, 112], '#cdb8ff'], [[86, 130], [96, 118]]]);
    P.begin(M.iceM, { round: 2, noShadow: true }).poly([[62, 126], [100, 126], [102, 134], [60, 134]]).end();
    core(P, glass, 80, 112, 11);
    // Arme: Kristallblöcke mit Splitterhänden
    shard(P, M, [108, 102], [136, 142], 8, false); shard(P, M, [116, 124], [132, 150], 5, true, { noShadow: true });
    shard(P, M, [52, 102], [24, 142], 8.5, false); shard(P, M, [44, 124], [26, 152], 5.5, true, { noShadow: true });
    // Kopf: Prisma mit Deckfläche und Seitenfläche, Gesicht auf der Vorderfläche
    P.begin(M.iceD, { round: 2 }).poly([[98, 50], [108, 44], [110, 80], [98, 90]]).end();
    const head = P.begin(ice, { round: 9 }).poly([[56, 50], [98, 50], [100, 84], [92, 92], [62, 92], [54, 84]]).end();
    cut(P, head, [[56, 50], [98, 50], [100, 84], [92, 92], [62, 92], [54, 84]], [[[58, 62], [66, 52]], [[92, 88], [98, 78], '#cdb8ff']]);
    P.begin(M.iceL, { round: 2, noShadow: true }).poly([[56, 50], [66, 42], [108, 44], [98, 50]]).end();
    // Kristallkrone
    shard(P, M, [66, 44], [58, 18], 5, true); shard(P, M, [76, 43], [74, 10], 5.5, false); shard(P, M, [88, 43], [92, 8], 6, true); shard(P, M, [100, 45], [110, 20], 5, false);
    P.onPiece(head, () => { P.dEll(62, 80, 5, 3, '#f0b4dc'); P.dEll(94, 78, 4.5, 2.8, '#f0b4dc'); P.dStroke([[58, 54], [64, 52]], 0.5, 0.5, '#ffffff'); });
    if (kind === 'b') { P.eyeClosed(67, 68, 7, 7, { line: '#14305a' }); P.eyeClosed(90, 67, 6.5, 6.5, { line: '#14305a' }); }
    else if (kind === 'h') { P.eyeHurt(67, 68, 6.5, 7, { side: 1, line: '#14305a' }); P.eyeHurt(90, 67, 6, 6.5, { side: -1, line: '#14305a' }); }
    else { P.eye(67, 67, 7, 8.5, '#7a5ad0', { line: '#14305a', lookX: -0.5 }); P.eye(90, 66, 6.5, 8, '#7a5ad0', { line: '#14305a', lookX: -0.5 }); }
    if (kind === 'h') { P.dEll(77, 84, 4.5, 3.5, '#14305a'); P.dEll(77, 85, 2.6, 1.5, '#e888b8'); P.dEll(112, 56, 3, 4, '#7ab8ff'); P.dEll(112, 54, 1.5, 1.5, '#e8f4ff'); }
    else P.dStroke([[71, 83], [77, 84], [84, 82]], 0.9, 0.9, '#14305a');
  },
  back(P) {
    const M = {}; for (const k in C) M[k] = P.mat(C[k], { flat: true, line: k.startsWith('vio') ? '#2a1660' : '#14305a' });
    const ice = P.mat(ICE, { line: '#14305a', soft: 0.45 });
    for (const [x, y, s] of [[8, 12, 3], [122, 20, 3], [120, 112, 2.5]]) sparkle(P, x, y, s);
    shard(P, M, [48, 66], [16, 20], 7, true); shard(P, M, [80, 66], [112, 20], 7, true);
    shard(P, M, [44, 78], [4, 60], 8, false); shard(P, M, [84, 78], [124, 60], 8, false);
    shard(P, M, [44, 90], [6, 100], 7, true); shard(P, M, [84, 90], [122, 100], 7, true);
    for (const x of [52, 76]) { P.begin(M.iceL, { round: 2 }).poly([[x - 10, 104], [x, 104], [x, 124], [x - 10, 124]]).end(); P.begin(M.iceD, { round: 2, noShadow: true }).poly([[x, 104], [x + 10, 104], [x + 10, 124], [x, 124]]).end(); }
    P.begin(M.iceL, { round: 2 }).poly([[36, 78], [46, 76], [46, 108], [34, 94]]).end();
    P.begin(M.iceD, { round: 2, noShadow: true }).poly([[82, 76], [92, 78], [94, 94], [82, 108]]).end();
    const torso = P.begin(ice, { round: 9 }).poly([[46, 74], [82, 74], [82, 108], [46, 108]]).end();
    cut(P, torso, [[46, 74], [82, 74], [82, 108], [46, 108]], [[[50, 98], [58, 78]], [[70, 104], [80, 84], '#cdb8ff'], [[60, 80], [66, 76]]]);
    P.onPiece(torso, () => { P.dPoly([[56, 84], [72, 84], [76, 96], [64, 102], [52, 96]], '#b4d8f6'); P.dStroke([[56, 84], [72, 84]], 0.6, 0.6, '#ffffff'); P.dStroke([[64, 84], [64, 102]], 0.5, 0.5, '#86b0e0'); P.dEll(64, 92, 6, 5, '#d8f6ff'); P.dEll(64, 92, 3, 2.6, '#ffffff'); });
    shard(P, M, [86, 80], [108, 112], 6, false); shard(P, M, [42, 80], [20, 112], 6.5, false);
    P.begin(M.iceD, { round: 2 }).poly([[82, 38], [90, 32], [90, 62], [82, 70]]).end();
    const hb = P.begin(ice, { round: 8 }).poly([[44, 38], [84, 38], [84, 66], [78, 72], [50, 72], [44, 66]]).end();
    cut(P, hb, [[44, 38], [84, 38], [84, 66], [78, 72], [50, 72], [44, 66]], [[[48, 56], [56, 42]], [[74, 68], [82, 56], '#cdb8ff'], [[58, 64], [70, 46]]]);
    P.begin(M.iceL, { round: 2, noShadow: true }).poly([[44, 38], [52, 32], [90, 32], [84, 38]]).end();
    shard(P, M, [52, 34], [46, 12], 4.5, true); shard(P, M, [62, 33], [60, 4], 5, false); shard(P, M, [72, 33], [76, 4], 5, true); shard(P, M, [82, 34], [90, 12], 4.5, false);
  }
};
