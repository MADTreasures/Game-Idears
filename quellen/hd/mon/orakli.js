// ORAKLI (Nr. 52, Psycho/Glitzer): Glaskugel – Wahrsagekugel mit Gesicht im Glas, violettes Sternentuch mit Knoten,
// in der Kugel wirbelt lila Nebel mit Sternchen; sie ruht auf einem Samtkissen in einem goldenen Krallenständer.
'use strict';
const GLASS = ['#ffffff', '#dcf2ff', '#9ccef0', '#6c98d6', '#4c5eaa'];
const CLOTH = ['#d2b0f0', '#a87ad8', '#8a5ab8', '#643a94', '#40226a'];
const GOLD = ['#fff6c8', '#fadc78', '#e2b040', '#b07a24', '#764612'];
const VEL = ['#c48ae0', '#9a5ac4', '#7a3aa4', '#58247e', '#3a145a'];
function star(P, x, y, r, c) { const pts = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]); } P.dPoly(pts, c); }
function sparkle(P, x, y, r, c1, c2) {
  P.dPoly([[x, y - r], [x + r * 0.25, y - r * 0.25], [x + r, y], [x + r * 0.25, y + r * 0.25], [x, y + r], [x - r * 0.25, y + r * 0.25], [x - r, y], [x - r * 0.25, y - r * 0.25]], c1);
  P.dEll(x, y, Math.max(0.8, r * 0.22), Math.max(0.8, r * 0.22), c2);
}
// Glaskugel mit Innenleben (Nebel, Sterne, Lichtbrechung)
function ball(P, m, cx, cy, r, face) {
  const id = P.begin(m, { round: r * 0.9 }).ell(cx, cy, r, r).end();
  P.onPiece(id, () => {
    // lila Nebelschleier im Inneren
    for (let y = Math.floor(cy + r * 0.35); y < cy + r; y++) for (let x = cx - r; x < cx + r; x++) if (((x + y) & 1) && (y > cy + r * 0.55 || ((x >> 1) + y) % 3 === 0)) P.px(x, y, '#b8a8ea');
    const sw = []; for (let a = 0; a < 7.5; a += 0.25) { const rr = r * 0.1 + a * r * 0.07; sw.push([cx + 6 + Math.cos(a + 2) * rr * 1.3, cy + r * 0.55 + Math.sin(a + 2) * rr * 0.4]); }
    P.dStroke(sw, 1, 2.6, '#c8b4f0'); P.dStroke(sw.map(p => [p[0], p[1] - 1.2]), 0.5, 1.3, '#ece4fc');
    for (const [x, y, s] of [[cx - r * 0.5, cy + r * 0.45, 2.2], [cx + r * 0.55, cy + r * 0.3, 2.6], [cx + r * 0.15, cy + r * 0.7, 1.8], [cx - r * 0.2, cy - r * 0.55, 1.6], [cx + r * 0.62, cy - r * 0.2, 1.4]]) sparkle(P, x, y, s * 1.6, '#ffffff', '#ffffff');
    // Lichtbrechung unten rechts (heller Sichelrand)
    const arc = []; for (let a = 0.15; a < 1.5; a += 0.08) arc.push([cx + Math.cos(a) * (r - 5), cy + Math.sin(a) * (r - 5)]);
    P.dStroke(arc, 1.4, 1.4, '#d8f0ff');
  });
  return id;
}
function shine(P, cx, cy, r) {
  const arc = []; for (let a = 3.5; a < 4.5; a += 0.06) arc.push([cx + Math.cos(a) * (r - 7), cy + Math.sin(a) * (r - 7)]);
  P.dStroke(arc, 2.6, 1.2, '#ffffff'); P.dEll(cx - r * 0.52, cy - r * 0.2, 2.2, 2.2, '#ffffff');
}
module.exports = {
  size: 160,
  front(P, kind) {
    const glass = P.mat(GLASS, { line: '#1e2a5e', gloss: true, soft: 0.5 }), cloth = P.mat(CLOTH, { line: '#2a1048' }), gold = P.mat(GOLD, { line: '#4a2a08', gloss: true }), vel = P.mat(VEL, { line: '#26083e' });
    // goldener Ständer mit Fuss
    P.begin(gold, { round: 6 }).poly([[46, 138], [110, 138], [118, 148], [124, 150], [124, 154], [32, 154], [32, 150], [38, 148]]).end();
    for (const x of [44, 78, 112]) P.begin(gold, { round: 4, noShadow: true }).ell(x, 152, 7, 4).end();
    // Samtkissen mit Quasten
    const cush = P.begin(vel, { round: 10 }).ell(78, 128, 54, 15).end();
    P.onPiece(cush, () => { P.dStroke([[28, 128], [52, 134], [78, 136], [104, 134], [128, 128]], 0.8, 0.8, '#e2b040'); for (const x of [40, 62, 94, 116]) star(P, x, 134, 2.2, '#fadc78'); });
    for (const x of [24, 132]) { P.begin(gold, { round: 3 }).ell(x, 130, 4, 4).end(); P.begin(gold, { round: 3, noShadow: true }).poly([[x - 3, 132], [x + 3, 132], [x + 5, 146], [x - 5, 146]]).end(); P.dStroke([[x - 2, 136], [x - 3, 145]], 0.4, 0.4, '#b07a24'); P.dStroke([[x + 1, 136], [x + 2, 145]], 0.4, 0.4, '#b07a24'); }
    // Tuchenden des Knotens (hinter der Kugel)
    P.begin(cloth, { round: 5 }).poly([[122, 56], [140, 70], [146, 92], [138, 96], [130, 76], [118, 66]]).end();
    // die Glaskugel
    const cx = 78, cy = 76, r = 48;
    ball(P, glass, cx, cy, r);
    // Gesicht im Glas
    const L = '#1e1a4a';
    P.dEll(52, 92, 7, 4, '#f4b8dc'); P.dEll(104, 90, 6, 3.5, '#f4b8dc');
    if (kind === 'b') { P.eyeClosed(60, 78, 10, 11, { line: L }); P.eyeClosed(96, 76, 9, 11, { line: L }); }
    else if (kind === 'h') { P.eyeHurt(60, 78, 9, 10, { side: 1, line: L }); P.eyeHurt(96, 76, 8, 10, { side: -1, line: L }); }
    else {
      P.eye(60, 78, 10, 12, '#8a4ac8', { line: L, lookX: -0.4 }); P.eye(96, 76, 9, 12, '#8a4ac8', { line: L, lookX: -0.4 });
      for (const [x, y, d] of [[50, 68, -1], [86, 66, -1]]) P.dStroke([[x, y], [x + d * 3, y - 3]], 0.7, 0.5, L);
    }
    if (kind === 'h') { P.dEll(78, 100, 6.5, 5.5, L); P.dEll(78, 102, 4, 2.5, '#e8708a'); P.dEll(130, 98, 3.5, 4.5, '#7ab8ff'); P.dEll(130, 95, 1.6, 1.6, '#e8f4ff'); P.dPoly([[127, 96], [130, 89], [133, 96]], '#7ab8ff'); }
    else { P.dStroke([[68, 96], [74, 101], [82, 101], [88, 96]], 1, 1, L); P.dEll(78, 102, 3, 1.6, '#e8708a'); }
    shine(P, cx, cy, r);
    // goldener Fassungsring vor der Kugel (vordere Hälfte) mit Edelsteinen
    const ring = P.begin(gold, { round: 4, shadow: 3 }).ell(78, 116, 44, 13).ell(78, 112, 40, 9, 0, true).poly([[20, 60], [140, 60], [140, 115], [20, 115]], true).end();
    P.onPiece(ring, () => { for (const x of [50, 106]) P.dEll(x, 124.5, 2.2, 2, '#9a5ad8'); P.dEll(78, 127.5, 3, 2.6, '#c04aa0'); P.dEll(77, 126.5, 1, 1, '#ffd0f0'); });
    // Sternentuch um den Kopf
    const cap = P.begin(cloth, { round: 10 }).ell(cx, cy, r + 2, r + 2).ell(cx + 2, cy + 22, r + 14, r + 4, -0.08, true).end();
    P.onPiece(cap, () => { for (const [x, y, s] of [[56, 36, 3], [78, 30, 3.4], [100, 34, 3], [42, 46, 2.4], [116, 44, 2.6]]) star(P, x, y, s, '#ffd85a'); P.dStroke([[34, 52], [56, 44], [80, 40], [104, 42], [124, 50]], 0.6, 0.6, '#b48ae2'); });
    // Knoten mit zwei Schlaufen und zwei Tuchenden
    P.begin(cloth, { round: 6 }).ell(130, 40, 10, 6, -0.5).end(); P.begin(cloth, { round: 6 }).ell(134, 56, 10, 6, 0.5).end();
    P.begin(cloth, { round: 6 }).poly([[124, 52], [134, 62], [140, 84], [132, 88], [126, 68]]).end();
    P.begin(cloth, { round: 5 }).ell(125, 49, 5.5, 5.5).end();
    P.dStroke([[130, 66], [134, 82]], 0.5, 0.4, '#643a94');
    // Glitzer
    for (const [x, y, s] of [[16, 30, 6], [144, 20, 5], [148, 112, 4], [10, 106, 4.5], [30, 10, 3]]) sparkle(P, x, y, s, '#c8a0f0', '#ffffff');
  },
  back(P) {
    const glass = P.mat(GLASS, { line: '#1e2a5e', gloss: true, soft: 0.5 }), cloth = P.mat(CLOTH, { line: '#2a1048' }), gold = P.mat(GOLD, { line: '#4a2a08', gloss: true }), vel = P.mat(VEL, { line: '#26083e' });
    P.begin(gold, { round: 5 }).poly([[34, 110], [94, 110], [100, 118], [104, 120], [104, 124], [24, 124], [24, 120], [28, 118]]).end();
    const cush = P.begin(vel, { round: 8 }).ell(64, 104, 44, 12).end();
    P.onPiece(cush, () => { P.dStroke([[24, 104], [44, 109], [64, 111], [84, 109], [104, 104]], 0.7, 0.7, '#e2b040'); });
    const cx = 64, cy = 62, r = 40;
    ball(P, glass, cx, cy, r);
    shine(P, cx, cy, r);
    P.begin(gold, { round: 4, shadow: 3 }).ell(64, 94, 37, 11).ell(64, 90, 33, 7.5, 0, true).poly([[10, 40], [118, 40], [118, 93], [10, 93]], true).end();
    const cap = P.begin(cloth, { round: 9 }).ell(cx, cy, r + 2, r + 2).ell(cx, cy + 20, r + 12, r + 4, 0, true).end();
    P.onPiece(cap, () => { for (const [x, y, s] of [[46, 30, 2.6], [64, 26, 3], [82, 30, 2.6]]) star(P, x, y, s, '#ffd85a'); });
    // Knoten am Hinterkopf mit zwei Tuchenden
    P.begin(cloth, { round: 5 }).poly([[62, 40], [50, 58], [46, 80], [54, 82], [60, 62]]).end();
    P.begin(cloth, { round: 5 }).poly([[66, 40], [78, 58], [84, 78], [76, 80], [68, 60]]).end();
    P.begin(cloth, { round: 6 }).ell(54, 36, 9, 6, -0.4).end(); P.begin(cloth, { round: 6 }).ell(74, 36, 9, 6, 0.4).end();
    P.begin(cloth, { round: 4 }).ell(64, 38, 5.5, 5).end();
    for (const [x, y, s] of [[12, 22, 4.5], [116, 16, 4], [118, 84, 3.5]]) sparkle(P, x, y, s, '#c8a0f0', '#ffffff');
  }
};
