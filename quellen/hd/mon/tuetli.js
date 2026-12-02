// TÜTLI (Nr. 19, Plastik): Tütengeist – eine vom Wind belebte Plastiktüte: zwei Henkel wie Öhrchen, offene Tütenöffnung,
// zerknitterte Falten, glänzende Folie, ausgefranster Saum wie ein Gespensterkleid und ein verblichener Sonnen-Aufdruck.
'use strict';
const FOIL = ['#ffffff', '#f2f8fc', '#dde8f0', '#b2c4d2', '#8ca2b4'], INSIDE = ['#d0dce6', '#b4c4d2', '#9aaebe', '#7e94a8', '#62788e'];
const LN = '#2a3a4c', CREASE = '#aabdcc', SHINE = '#ffffff';
// Henkel-Schlaufe mit Knitterzacken
function handle(P, m, pts, r) { const id = P.begin(m, { round: 3 }).stroke(pts, r, r).end(); return id; }
// Bogen-Punkte (Henkel-Schlaufe): von links unten über oben nach rechts unten
function arc(cx, cy, rx, ry, tilt) { const p = []; for (let i = 0; i <= 16; i++) { const t = Math.PI - i * Math.PI / 16; p.push([cx + rx * Math.cos(t) + tilt * Math.sin(t), cy - ry * Math.sin(t)]); } return p; }
function loop(P, m, cx, cy, rx, ry, tilt, r) {
  const pts = arc(cx, cy, rx, ry, tilt), id = handle(P, m, pts, r);
  P.onPiece(id, () => { for (const i of [3, 7, 10, 13]) { const [x, y] = pts[i]; P.dStroke([[x - 2, y - 1], [x + 1.5, y + 1.5]], 0.5, 0.4, CREASE); } const [x, y] = pts[6]; P.dStroke([[x - 1, y - 2], [x + 3, y - 3]], 0.6, 0.5, SHINE); });
  return id;
}
function shade(P, id, fn, n) { const m = P.mats[id], S = P.s; for (let y = 0; y < P.H; y++) for (let x = 0; x < P.W; x++) { const i = y * P.W + x; if (P.owner[i] !== id || P.tone[i] >= 4 || !fn(x / S, y / S, x, y)) continue; const t = Math.max(0, Math.min(4, P.tone[i] + n)); P.tone[i] = t; const c = m.r[t]; P.rgb[i * 4] = c[0]; P.rgb[i * 4 + 1] = c[1]; P.rgb[i * 4 + 2] = c[2]; } }
// verblichener Sonnen-Aufdruck
function print(P, x, y, s) {
  for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; P.dStroke([[x + Math.cos(a) * 7 * s, y + Math.sin(a) * 7 * s], [x + Math.cos(a) * 10 * s, y + Math.sin(a) * 10 * s]], 1 * s, 0.6 * s, '#f4a070'); }
  P.dEll(x, y, 5.5 * s, 5.5 * s, '#f08a5a'); P.dEll(x - 1 * s, y - 1 * s, 3.5 * s, 3.5 * s, '#f8b484');
}
module.exports = {
  size: 160,
  front(P, kind) {
    const foil = P.mat(FOIL, { line: LN, gloss: true, soft: 0.5 }), inside = P.mat(INSIDE, { line: LN, soft: 0.4 }), foilD = P.mat(FOIL.map((c, i) => FOIL[Math.min(4, i + 1)]), { line: LN, gloss: true, soft: 0.5 });
    // --- Henkel (hinterer Teil der Schlaufen) ---
    loop(P, foil, 48, 50, 14, 40, -3, 4.6);
    loop(P, foil, 112, 50, 14, 40, 3, 4.6);
    // --- Innenseite (Öffnung) ---
    P.begin(inside, { round: 6 }).ell(80, 46, 54, 11).end();
    // --- Tütenkörper mit ausgefranstem Saum ---
    const bag = P.begin(foil, { round: 22 }).poly([[26, 46], [52, 52], [80, 56], [108, 52], [134, 46], [144, 72], [148, 106], [144, 130], [138, 148], [128, 138], [118, 152], [106, 140], [94, 154], [82, 142], [70, 154], [58, 141], [46, 152], [36, 139], [24, 148], [16, 130], [12, 104], [16, 72]]).end();
    shade(P, bag, (x, y, X, Y) => { const d = (x - 80) * 0.5 + (y - 96) * 0.9; return d > 50 || (d > 42 && (X + Y) % 2 === 0); }, 1);
    // Knitterfalten und Glanzstreifen
    P.onPiece(bag, () => {
      for (const c of [[[30, 66], [36, 84], [32, 100]], [[128, 66], [124, 86], [130, 104]], [[46, 118], [52, 132], [48, 146]], [[110, 116], [106, 130], [112, 146]], [[80, 124], [78, 140]], [[64, 60], [70, 68]], [[100, 60], [94, 68]], [[20, 112], [28, 120]], [[138, 116], [132, 124]]]) { P.dStroke(c, 0.8, 0.5, CREASE); P.dStroke(c.map(p => [p[0] - 1.2, p[1]]), 0.5, 0.4, SHINE); }
      P.dStroke([[24, 74], [20, 96]], 1.4, 0.8, SHINE); P.dStroke([[26, 102], [25, 108]], 1, 0.7, SHINE);
      print(P, 118, 118, 1);
      P.dStroke([[110, 116], [106, 130]], 0.8, 0.5, CREASE);
    });
    // --- Gesicht ---
    const ln = '#1a2230';
    if (kind === 'b') { P.eyeClosed(60, 86, 9, 10, { line: ln }); P.eyeClosed(98, 84, 10, 11, { line: ln }); }
    else if (kind === 'h') { P.eyeHurt(60, 86, 8, 9, { side: 1, line: ln }); P.eyeHurt(98, 84, 9, 10, { side: -1, line: ln }); }
    else { P.eye(60, 86, 8.5, 10.5, '#30405e', { line: ln, lookX: -0.4, iris: 0.92 }); P.eye(98, 84, 9.5, 11.5, '#30405e', { line: ln, lookX: -0.4, iris: 0.92 }); }
    P.dEll(46, 102, 6, 3.5, '#f8c0cc'); P.dEll(112, 100, 6, 3.5, '#f8c0cc');
    if (kind === 'h') { P.dEll(78, 108, 7, 6, '#2a3040'); P.dEll(78, 110, 4, 2.6, '#f07a90'); P.dEll(130, 66, 3, 4, '#7ac8ff'); P.dEll(130, 64.5, 1.5, 1.5, '#e8f8ff'); }
    else { P.dStroke([[68, 102], [74, 107], [82, 107], [88, 102]], 1, 1, '#2a3040'); P.dEll(78, 108.5, 3, 1.6, '#f07a90'); }
  },
  back(P) {
    const foil = P.mat(FOIL, { line: LN, gloss: true, soft: 0.5 }), foilD = P.mat(FOIL.map((c, i) => FOIL[Math.min(4, i + 1)]), { line: LN, gloss: true, soft: 0.5 });
    loop(P, foilD, 38, 44, 12, 36, -2, 4.2);
    loop(P, foilD, 90, 44, 12, 36, 2, 4.2);
    P.begin(P.mat(INSIDE, { line: LN, soft: 0.4 }), { round: 6 }).ell(64, 42, 46, 9).end();
    const bag = P.begin(foil, { round: 24 }).poly([[18, 42], [40, 47], [64, 50], [88, 47], [110, 42], [120, 64], [124, 92], [120, 112], [112, 124], [102, 116], [92, 126], [80, 116], [68, 126], [56, 116], [44, 126], [34, 116], [24, 124], [12, 110], [8, 88], [10, 62]]).end();
    shade(P, bag, (x, y, X, Y) => { const d = (x - 64) * 0.5 + (y - 76) * 0.9; return d > 38 || (d > 30 && (X + Y) % 2 === 0); }, 1);
    P.onPiece(bag, () => {
      for (const c of [[[22, 56], [28, 72], [24, 88]], [[106, 56], [102, 74], [108, 92]], [[46, 68], [52, 84], [48, 104]], [[80, 62], [76, 80], [82, 100]], [[64, 92], [62, 112]], [[36, 98], [42, 108]], [[96, 98], [92, 112]], [[56, 54], [60, 60]], [[74, 54], [70, 60]]]) { P.dStroke(c, 0.7, 0.5, CREASE); P.dStroke(c.map(p => [p[0] - 0.8, p[1]]), 0.5, 0.4, SHINE); }
      P.dStroke([[18, 60], [15, 84]], 1.6, 1, SHINE);
      print(P, 92, 80, 1.2);
    });
  }
};
