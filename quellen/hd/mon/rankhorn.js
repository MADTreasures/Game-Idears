// RANKHORN (Nr. 6, Pflanze): Rankenbock – Entwicklung von Sprossel. Grüner Bock auf vier Beinen, mächtige Schneckenhörner
// aus lebendem Holz mit umschlingender Ranke, Blättern und Blüten; Blattmähne über Nacken und Rücken, Blätterbart, Blattschwanz.
'use strict';
const FUR = ['#e6fac0', '#a8dc6e', '#7cc04a', '#55963a', '#3a6e2c'], FURD = ['#a8dc6e', '#86c254', '#64a43e', '#4a7e32', '#325a24'];
const LEAF = ['#9adc78', '#5cb04a', '#3a8a3a', '#2a6a2e', '#1a4a20'], WOOD = ['#d8b890', '#b08a5c', '#8a643c', '#664628', '#44301a'];
const HOOF = ['#8a7058', '#6a523c', '#4c3828', '#34261a', '#20160e'];
// Spirale: Mittelpunkt c, Startwinkel a0, Drehung (Grad, Vorzeichen = Richtung), Radius r0 -> r1, Abplattung sy
function spiral(c, a0, turn, r0, r1, sy, n) { const out = []; for (let i = 0; i <= n; i++) { const f = i / n, a = (a0 + turn * f) * Math.PI / 180, r = r0 + (r1 - r0) * f; out.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r * sy]); } return out; }
function flower(P, x, y, r, col) { for (let i = 0; i < 5; i++) { const a = i * 1.2566 - 1.57; P.dEll(x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.75, r * 0.75, col); } P.dEll(x, y, r * 0.55, r * 0.55, '#ffd84a'); P.px(x - 0.4, y - 0.4, '#fff6c0'); }
function leaf(P, m, x, y, a, l, w) { const r = a * Math.PI / 180, dx = Math.cos(r), dy = Math.sin(r), nx = -dy, ny = dx; const id = P.begin(m, { round: Math.max(2, w * 0.6), shadow: 2 }).poly([[x, y], [x + dx * l * 0.3 + nx * w, y + dy * l * 0.3 + ny * w], [x + dx * l * 0.7 + nx * w * 0.8, y + dy * l * 0.7 + ny * w * 0.8], [x + dx * l, y + dy * l], [x + dx * l * 0.7 - nx * w * 0.8, y + dy * l * 0.7 - ny * w * 0.8], [x + dx * l * 0.3 - nx * w, y + dy * l * 0.3 - ny * w]]).end(); P.dStroke([[x + dx * 1, y + dy * 1], [x + dx * l * 0.8, y + dy * l * 0.8]], 0.5, 0.3, '#1e5a22'); return id; }
// Horn aus Holz mit Querrillen, umschlungen von einer grünen Ranke mit Blättern und Blüten
function horn(P, wood, vine, leafM, pts, r0, r1, flowers) {
  const id = P.begin(wood, { round: 5 }).stroke(pts, r0, r1).end();
  P.onPiece(id, () => { for (let i = 2; i < pts.length - 1; i += 2) { const a = pts[i - 1], b = pts[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l, r = r0 + (r1 - r0) * i / pts.length; P.dStroke([[pts[i][0] + nx * r, pts[i][1] + ny * r], [pts[i][0] - nx * r, pts[i][1] - ny * r]], 0.6, 0.6, '#664628'); } });
  const v = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, r = (r0 + (r1 - r0) * i / (pts.length - 1)) * 0.8, s = Math.sin(i * 1.3); return [p[0] - dy / l * r * s, p[1] + dx / l * r * s]; });
  P.begin(vine, { round: 2, noShadow: true }).stroke(v, 1.6, 1).end();
  for (const [i, a, l] of flowers.leaves) leaf(P, leafM, v[i][0], v[i][1], a, l, l * 0.38);
  for (const [i, r, c] of flowers.blooms) flower(P, v[i][0], v[i][1], r, c);
  return id;
}
module.exports = {
  size: 160,
  front(P, kind) {
    const fur = P.mat(FUR, { line: '#12200e' }), furD = P.mat(FURD, { line: '#0e1a0a' }), belly = P.mat('#f4ffe0', { line: '#3a5a22', hl: 0.7 });
    const leafM = P.mat(LEAF, { line: '#0c240e' }), leafL = P.mat('#6cc04e', { line: '#123a10' }), wood = P.mat(WOOD, { line: '#24160a' }), vine = P.mat('#4aa43a', { line: '#123a10' }), hoof = P.mat(HOOF, { line: '#100a06', gloss: true });
    // --- fernes Horn (hinter dem Kopf) ---
    horn(P, wood, vine, leafL, spiral([46, 30], 200, 150, 16, 13, 0.9, 12), 6.5, 4, { leaves: [[6, 250, 9]], blooms: [[10, 2.4, '#ffd0e4']] });
    // --- Blattschwanz ---
    for (const [a, l] of [[-64, 26], [-34, 24], [-96, 20]]) leaf(P, leafM, 130, 88, a, l, 7);
    // --- ferne Beine ---
    P.begin(furD).stroke([[80, 112], [80, 130], [80, 144]], 8, 5).end();
    P.begin(furD).stroke([[112, 108], [118, 124], [114, 136], [114, 144]], 9, 5).end();
    for (const x of [80, 114]) P.begin(hoof, { round: 3 }).poly([[x - 5, 143], [x + 5, 143], [x + 6.5, 150], [x + 0.5, 150], [x, 147], [x - 0.5, 150], [x - 6.5, 150]]).end();
    // --- Rumpf ---
    const body = P.begin(fur).ell(98, 101, 38, 25).end();
    P.toneShift(body, (x, y) => Math.hypot(x - 92, y - 92) > 34, 1);
    const bel = P.begin(belly, { round: 10 }).ell(92, 116, 24, 9).end();
    P.begin(fur, { round: 14 }).ell(124, 103, 19, 21, -0.2).end();
    // --- nahe Beine ---
    P.begin(fur).stroke([[128, 114], [136, 128], [131, 138], [131, 146]], 11, 6).end();
    P.begin(fur).stroke([[66, 110], [64, 128], [64, 146]], 11, 6.5).end();
    for (const x of [64, 131]) { P.begin(belly, { round: 3, noShadow: true }).poly([[x - 6, 142], [x - 4, 137], [x, 140], [x + 4, 137], [x + 6, 142]]).end(); P.begin(hoof, { round: 3 }).poly([[x - 6, 145], [x + 6, 145], [x + 7.5, 153], [x + 1, 153], [x, 150], [x - 1, 153], [x - 7.5, 153]]).end(); }
    // --- Blattmähne über Nacken und Rücken (hängende Blätter) ---
    const maneTop = [[50, 50], [64, 58], [80, 70], [96, 76], [112, 78], [126, 84]];
    P.begin(leafM, { round: 8 }).stroke(maneTop, 10, 7).end();
    for (const [x, y, a, l] of [[122, 86, 100, 18], [110, 82, 96, 22], [98, 80, 92, 24], [86, 76, 98, 26], [76, 70, 104, 26], [66, 62, 110, 22]]) leaf(P, leafM, x, y, a, l, 7);
    for (const [x, y, a, l] of [[116, 74, -60, 16], [102, 70, -72, 18], [88, 64, -84, 18], [74, 54, -96, 16]]) leaf(P, leafL, x, y, a, l, 6);
    flower(P, 96, 78, 2.6, '#ffffff'); flower(P, 118, 80, 2.2, '#ffd0e4');
    // --- Hals und Kopf ---
    P.begin(fur, { round: 12 }).poly([[38, 58], [58, 50], [76, 74], [82, 98], [60, 108], [50, 86]]).end();
    P.begin(belly, { round: 8 }).poly([[44, 72], [56, 76], [64, 86], [68, 98], [64, 108], [60, 100], [56, 106], [54, 96], [50, 98], [50, 88], [46, 84]]).end();
    P.begin(furD, { round: 4 }).poly([[30, 52], [14, 54], [8, 60], [22, 60], [32, 58]]).end();                                // fernes Ohr
    const head = P.begin(fur, { round: 13 }).ell(45, 53, 21, 17.5).end();
    const snout = P.begin(fur, { round: 9 }).poly([[34, 50], [24, 56], [15, 64], [13, 74], [20, 80], [32, 78], [46, 68]]).end();
    P.toneShift(head, (x, y) => y > 64, 1);
    P.begin(belly, { round: 6 }).poly([[15, 66], [22, 64], [30, 70], [28, 80], [18, 81], [12, 75]]).end();                    // helle Schnauzenspitze
    // Blätterbart
    for (const [x, y, a, l] of [[26, 80, 96, 18], [32, 78, 80, 16], [20, 80, 112, 14]]) leaf(P, leafM, x, y, a, l, 5.5);
    // nahes Ohr
    P.begin(fur, { round: 5 }).poly([[56, 52], [70, 50], [80, 56], [70, 60], [58, 60]]).end();
    P.dPoly([[60, 54], [70, 53], [76, 56], [68, 58], [60, 58]], '#c8e8a0');
    // --- nahes Horn: grosse Schnecke ---
    horn(P, wood, vine, leafL, spiral([70, 36], 205, 335, 25, 7, 0.95, 32), 10.5, 4.5, { leaves: [[6, 230, 11], [16, 340, 10], [24, 60, 9]], blooms: [[3, 3, '#ffd0e4'], [12, 3.2, '#ffffff'], [20, 2.8, '#ff9ac0'], [27, 2.4, '#ffffff']] });
    P.onPiece(snout, () => P.dStroke([[18, 66], [30, 58]], 0.7, 0.4, '#d0f0a8'));
    // Nase, Maul
    P.dEll(15, 70, 1.8, 1.3, '#12200e'); P.dEll(21, 68, 1.5, 1.1, '#12200e');
    if (kind === 'h') { P.dEll(21, 77, 4.5, 3, '#12200e'); P.dEll(21, 78, 3, 1.6, '#e86a7a'); }
    else { P.dStroke([[14, 76], [20, 78], [27, 76]], 0.8, 0.8, '#12200e'); P.dStroke([[18, 72], [20, 78]], 0.6, 0.6, '#12200e'); }
    // Augen
    const lid = P.mats[head].r[2];
    if (kind === 'b') { P.eyeClosed(30, 52, 4.5, 5, { line: '#12200e' }); P.eyeClosed(48, 52, 7, 7, { line: '#12200e' }); }
    else if (kind === 'h') { P.eyeHurt(30, 52, 4, 5, { side: 1, line: '#12200e' }); P.eyeHurt(48, 52, 6.5, 6.5, { side: -1, line: '#12200e' }); P.dEll(64, 66, 2.6, 3.4, '#7ab8ff'); P.dEll(63.5, 65, 1.2, 1.2, '#e8f4ff'); }
    else {
      P.eye(30, 52, 4.6, 6, '#c07a1a', { line: '#12200e', lookX: -0.7, iris: 0.86 }); P.eye(48, 52, 7, 8, '#c07a1a', { line: '#12200e', lookX: -0.7, iris: 0.82 });
      P.dPoly([[40, 42], [56, 42], [56, 44.5], [40, 47]], lid); P.dStroke([[40.5, 46.8], [55.5, 44.4]], 1.1, 0.8, '#12200e'); P.dStroke([[25, 45], [33, 45.5]], 0.9, 0.6, '#12200e');
    }
    for (const [a, b] of [[[96, 104], [100, 110]], [[106, 92], [110, 98]], [[134, 112], [136, 118]]]) P.dStroke([a, b], 0.6, 0.4, '#55963a');
  },
  back(P) {
    const fur = P.mat(FUR, { line: '#12200e' }), furD = P.mat(FURD, { line: '#0e1a0a' });
    const leafM = P.mat(LEAF, { line: '#0c240e' }), leafL = P.mat('#6cc04e', { line: '#123a10' }), wood = P.mat(WOOD, { line: '#24160a' }), vine = P.mat('#4aa43a', { line: '#123a10' }), hoof = P.mat(HOOF, { line: '#100a06', gloss: true });
    // Hinterbeine
    for (const x of [44, 84]) { P.begin(furD).stroke([[x, 100], [x, 116]], 7, 5).end(); P.begin(hoof, { round: 3 }).poly([[x - 6, 116], [x + 6, 116], [x + 7, 123], [x + 1, 123], [x, 120], [x - 1, 123], [x - 7, 123]]).end(); }
    // Rumpf
    const body = P.begin(fur, { round: 22 }).ell(64, 96, 30, 18).ell(64, 80, 24, 16).end();
    P.toneShift(body, (x, y) => y > 104, 1);
    // Blattschwanz
    for (const [a, l] of [[-90, 18], [-60, 14], [-120, 14]]) leaf(P, leafM, 64, 104, a, l, 6);
    // Blattmähne: Blätter hängen zu beiden Seiten des Rückens
    P.begin(leafM, { round: 8 }).stroke([[64, 52], [64, 72], [64, 92]], 9, 7).end();
    for (const s of [-1, 1]) for (const [y, a, l] of [[90, 76, 20], [80, 62, 22], [70, 50, 22], [60, 40, 20]]) leaf(P, leafM, 64 + s * 4, y, s > 0 ? 90 - a + 0 : 90 + a, l, 7);
    for (const [y, l] of [[86, 14], [74, 16], [62, 16]]) leaf(P, leafL, 64, y, -90, l, 5);
    flower(P, 58, 82, 2.4, '#ffffff'); flower(P, 70, 70, 2.2, '#ffd0e4');
    // Kopf von hinten mit Ohren und zwei Schneckenhörnern
    for (const s of [-1, 1]) { P.begin(fur, { round: 4 }).poly([[64 + s * 12, 46], [64 + s * 28, 46], [64 + s * 36, 52], [64 + s * 26, 55], [64 + s * 12, 54]]).end(); P.dPoly([[64 + s * 16, 49], [64 + s * 28, 49], [64 + s * 32, 52], [64 + s * 18, 52]], '#c8e8a0'); }
    const hd = P.begin(fur, { round: 12 }).ell(64, 46, 18, 16).end();
    P.toneShift(hd, (x, y) => y > 54, 1);
    P.onPiece(hd, () => { for (const [a, b] of [[[58, 40], [60, 46]], [[68, 42], [70, 48]], [[62, 52], [64, 56]]]) P.dStroke([a, b], 0.6, 0.4, '#55963a'); });
    horn(P, wood, vine, leafL, spiral([40, 30], -10, -330, 18, 6, 0.95, 26), 6.5, 3, { leaves: [[10, 200, 9], [18, 120, 8]], blooms: [[3, 2.6, '#ffd0e4'], [12, 2.8, '#ffffff'], [22, 2.2, '#ff9ac0']] });
    horn(P, wood, vine, leafL, spiral([88, 30], 190, 330, 18, 6, 0.95, 26), 6.5, 3, { leaves: [[10, -20, 9], [18, 60, 8]], blooms: [[3, 2.6, '#ffffff'], [12, 2.8, '#ffd0e4'], [22, 2.2, '#ffffff']] });
  }
};
