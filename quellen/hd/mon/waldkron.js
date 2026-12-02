// WALDKRON (Nr. 40, Pflanze/Boden): Baumhirsch – Endstufe von Sprossel/Rankhorn. Mächtiger Hirsch, dessen Holzgeweih sich zu
// einer ganzen Baumkrone verzweigt (Laubballen, Beeren, ein Vogelnest mit Eiern); Rindensattel mit Moos und Pilzen, Blattmähne,
// Blätterbart, Wurzelbeine mit Hufen.
'use strict';
const FUR = ['#e2f0b4', '#a8c46a', '#7a9a4a', '#5a7838', '#3e5628'], FURD = ['#a8c46a', '#8aac56', '#6a8a40', '#4e6a30', '#344a20'];
const BARK = ['#c8a07a', '#9a7450', '#6a4a2e', '#4e3420', '#321e12'], HOOF = ['#7a6450', '#584634', '#3c2e22', '#281e16', '#18120c'];
const LEAF1 = ['#a8e070', '#74c04e', '#4e9a3a', '#3a7a30', '#265a24'], LEAF2 = ['#7cc05a', '#509a40', '#3a7a34', '#2a5e2a', '#1a401c'];
const MOSS = ['#c8ec7a', '#9ed050', '#76ae3a', '#56882c', '#3a6020'];
function leaf(P, m, x, y, a, l, w) { const r = a * Math.PI / 180, dx = Math.cos(r), dy = Math.sin(r), nx = -dy, ny = dx; P.begin(m, { round: Math.max(2, w * 0.6), shadow: 2 }).poly([[x, y], [x + dx * l * 0.3 + nx * w, y + dy * l * 0.3 + ny * w], [x + dx * l * 0.7 + nx * w * 0.8, y + dy * l * 0.7 + ny * w * 0.8], [x + dx * l, y + dy * l], [x + dx * l * 0.7 - nx * w * 0.8, y + dy * l * 0.7 - ny * w * 0.8], [x + dx * l * 0.3 - nx * w, y + dy * l * 0.3 - ny * w]]).end(); P.dStroke([[x + dx, y + dy], [x + dx * l * 0.8, y + dy * l * 0.8]], 0.5, 0.3, '#1e4a1c'); }
// Laubballen: Wolke aus Blattbüscheln, mit Blattzeichnung
function crown(P, m, cx, cy, r, seed, marks) {
  P.begin(m, { round: r * 0.8 });
  P.ell(cx, cy, r, r * 0.8);
  for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2 + seed, k = 0.62 + 0.18 * Math.sin(seed * 3 + i * 2.1); P.ell(cx + Math.cos(a) * r * 0.72, cy + Math.sin(a) * r * 0.55, r * k * 0.55, r * k * 0.5); }
  const id = P.end();
  P.onPiece(id, () => { for (let i = 0; i < 9; i++) { const a = i * 2.4 + seed, d = (i % 3 + 1) / 3.6 * r, x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d * 0.75; P.dStroke([[x - 2, y + 1], [x, y - 1], [x + 2, y + 1]], 0.55, 0.55, marks[i % 2]); } });
  return id;
}
function berries(P, list) { for (const [x, y] of list) { P.dEll(x, y, 2, 2, '#7a1a22'); P.dEll(x - 0.2, y - 0.2, 1.5, 1.5, '#d83a3a'); P.px(x - 0.6, y - 0.8, '#ffc0c0'); } }
function shroom(P, x, y, s) { P.dPoly([[x - 1 * s, y], [x + 1 * s, y], [x + 1.2 * s, y + 3 * s], [x - 1.2 * s, y + 3 * s]], '#f4ecd8'); P.dEll(x, y - 0.4 * s, 3.2 * s, 2 * s, '#7a2a1a'); P.dEll(x - 0.4 * s, y - 0.8 * s, 2.6 * s, 1.4 * s, '#c84a2a'); P.px(x - 1 * s, y - 1 * s, '#ffe8d8'); P.px(x + 1 * s, y - 0.4 * s, '#ffe8d8'); }
module.exports = {
  size: 160,
  front(P, kind) {
    const fur = P.mat(FUR, { line: '#161408' }), furD = P.mat(FURD, { line: '#121006' }), belly = P.mat('#f0f8dc', { line: '#3a4a22', hl: 0.7 });
    const bark = P.mat(BARK, { line: '#1a0e06', soft: 0.7 }), hoof = P.mat(HOOF, { line: '#0c0806', gloss: true }), moss = P.mat(MOSS, { line: '#1a3010' });
    const lf1 = P.mat(LEAF1, { line: '#0e2a0c' }), lf2 = P.mat(LEAF2, { line: '#0a200a' }), leafM = P.mat(LEAF2, { line: '#0a200a' });
    // --- hintere Laubballen der Krone ---
    for (const [x, y, r, sd] of [[22, 34, 14, 0.3], [56, 20, 16, 1.1], [92, 18, 16, 2.2], [126, 26, 15, 0.7], [146, 42, 11, 1.7]]) crown(P, lf2, x, y, r, sd, ['#2a5e2a', '#5cae48']);
    // --- Geweih: Holzäste, die sich in die Krone verzweigen ---
    const br = (pts, r0, r1) => { const id = P.begin(bark, { round: 3 }).stroke(pts, r0, r1).end(); P.onPiece(id, () => { for (let i = 1; i < pts.length; i++) P.dStroke([pts[i - 1], pts[i]].map(p => [p[0] + 1, p[1] + 0.5]), 0.45, 0.45, '#4e3420'); }); };
    br([[40, 56], [32, 46], [24, 38], [14, 34]], 4.5, 2); br([[30, 46], [36, 34], [40, 24]], 2.6, 1.4); br([[24, 38], [20, 28]], 2, 1.2);
    br([[54, 54], [64, 44], [78, 34], [96, 28], [114, 30]], 5.5, 2.2); br([[64, 44], [60, 30], [56, 20]], 3, 1.5); br([[80, 34], [86, 22], [92, 16]], 3, 1.5); br([[98, 29], [114, 22], [128, 24]], 2.6, 1.4); br([[108, 30], [126, 36], [140, 44]], 2.4, 1.2);
    // --- vordere Laubballen ---
    for (const [x, y, r, sd] of [[10, 26, 7, 2.9], [34, 26, 13, 2.6], [72, 26, 14, 0.2], [108, 14, 12, 1.4], [138, 32, 11, 2.0], [116, 42, 9, 0.9], [48, 36, 9, 1.9]]) crown(P, lf1, x, y, r, sd, ['#3a7a30', '#a8e070']);
    berries(P, [[30, 30], [38, 22], [66, 22], [76, 30], [112, 10], [140, 28], [118, 44], [50, 38], [146, 36]]);
    // Vogelnest mit Eiern
    P.dEll(96, 10, 4, 3.4, '#9ad0e8'); P.dEll(95.4, 9.2, 1.6, 1.2, '#e4f6ff'); P.dEll(102, 11, 3.6, 3, '#a8d8ee'); P.px(97, 11, '#4a7a9a'); P.px(103, 12, '#4a7a9a');
    P.begin(bark, { round: 4, noShadow: true }).poly([[88, 11], [110, 11], [108, 17], [100, 19], [90, 17]]).end();
    for (const [a, b] of [[[90, 13], [100, 15]], [[96, 16], [108, 13]], [[92, 16], [104, 17]]]) P.dStroke([a, b], 0.5, 0.5, '#c8a07a');
    // --- ferne Beine ---
    P.begin(furD).stroke([[82, 114], [80, 132], [80, 145]], 6.5, 4).end();
    P.begin(furD).stroke([[116, 112], [122, 128], [118, 138], [118, 145]], 8, 4).end();
    for (const x of [80, 118]) P.begin(hoof, { round: 3 }).poly([[x - 5, 144], [x + 5, 144], [x + 6, 150], [x + 0.5, 150], [x, 147], [x - 0.5, 150], [x - 6, 150]]).end();
    // --- Blattschwanz ---
    for (const [a, l] of [[-60, 22], [-30, 20], [-92, 16]]) leaf(P, leafM, 134, 96, a, l, 6.5);
    // --- Rumpf ---
    const body = P.begin(fur).ell(100, 106, 38, 22).end();
    P.toneShift(body, (x, y) => y > 118, 1);
    P.begin(fur, { round: 14 }).ell(126, 106, 17, 19, -0.2).end();
    P.begin(belly, { round: 8 }).ell(94, 120, 22, 7).end();
    // Rindensattel mit Moos und Pilzen
    const sad = P.begin(bark, { round: 8 }).poly([[74, 88], [96, 84], [118, 86], [134, 94], [128, 106], [112, 112], [92, 112], [76, 104]]).end();
    P.onPiece(sad, () => { for (const pts of [[[82, 94], [96, 92], [110, 96]], [[80, 102], [98, 104], [124, 100]], [[90, 108], [116, 106]]]) P.dStroke(pts, 0.6, 0.6, '#3e2a18'); for (const [x, y] of [[104, 99], [88, 98]]) { P.dEll(x, y, 2.4, 1.6, '#4e3420'); P.dEll(x, y, 1.2, 0.7, '#9a7450'); } });
    P.begin(moss, { round: 4, shadow: 2 }).ell(84, 87, 9, 4).ell(98, 84, 8, 4).ell(112, 86, 9, 4).ell(126, 92, 7, 4).end();
    shroom(P, 120, 86, 1.1); shroom(P, 92, 82, 0.9);
    // --- nahe Beine (unten wie Wurzeln) ---
    P.begin(fur).stroke([[130, 116], [138, 130], [133, 140], [133, 146]], 9.5, 5).end();
    P.begin(fur).stroke([[66, 112], [64, 130], [64, 146]], 9.5, 5.5).end();
    for (const x of [64, 133]) { P.begin(bark, { round: 3, noShadow: true }).poly([[x - 5.5, 146], [x - 6, 134], [x - 2, 138], [x, 130], [x + 2, 138], [x + 6, 134], [x + 5.5, 146]]).end(); P.begin(hoof, { round: 3 }).poly([[x - 6, 145], [x + 6, 145], [x + 7.5, 153], [x + 1, 153], [x, 150], [x - 1, 153], [x - 7.5, 153]]).end(); }
    // --- Hals mit heller Kehle und Blattmähne ---
    P.begin(fur, { round: 12 }).poly([[40, 70], [60, 62], [78, 82], [84, 102], [64, 110], [52, 92]]).end();
    P.begin(belly, { round: 8 }).poly([[44, 80], [58, 84], [68, 100], [62, 110], [52, 98]]).end();
    for (const [x, y, a, l] of [[78, 88, 100, 22], [70, 80, 106, 24], [62, 72, 112, 20]]) leaf(P, leafM, x, y, a, l, 7);
    for (const [x, y, a, l] of [[74, 78, -50, 16], [66, 70, -70, 16]]) leaf(P, lf1, x, y, a, l, 6);
    // --- Kopf ---
    P.begin(furD, { round: 4 }).poly([[30, 62], [12, 60], [6, 66], [20, 68], [32, 68]]).end();                               // fernes Ohr
    const head = P.begin(fur, { round: 13 }).ell(46, 64, 20.5, 17).end();
    const snout = P.begin(fur, { round: 9 }).poly([[36, 60], [26, 66], [16, 74], [14, 84], [22, 88], [34, 86], [48, 76]]).end();
    P.toneShift(head, (x, y) => y > 74, 1);
    P.begin(belly, { round: 6 }).poly([[16, 76], [24, 74], [32, 80], [30, 88], [20, 89], [13, 84]]).end();
    for (const [x, y, a, l] of [[28, 88, 94, 18], [34, 86, 76, 15], [22, 88, 110, 14]]) leaf(P, leafM, x, y, a, l, 5.5);     // Blätterbart
    P.begin(fur, { round: 5 }).poly([[58, 62], [74, 58], [86, 62], [74, 68], [60, 70]]).end();                               // nahes Ohr
    P.dPoly([[62, 64], [74, 61], [82, 62], [72, 66], [62, 67]], '#d8eab0');
    P.onPiece(snout, () => P.dStroke([[20, 74], [32, 66]], 0.7, 0.4, '#d8eab0'));
    P.dEll(16, 80, 1.8, 1.3, '#161408'); P.dEll(22, 78, 1.5, 1.1, '#161408');
    if (kind === 'h') { P.dEll(23, 86, 4.5, 3, '#161408'); P.dEll(23, 87, 3, 1.6, '#e86a7a'); }
    else { P.dStroke([[16, 85], [22, 87], [29, 85]], 0.8, 0.8, '#161408'); P.dStroke([[20, 81], [22, 87]], 0.6, 0.6, '#161408'); }
    // Augen: ruhig und weise, mit Brauen
    const lid = P.mats[head].r[2];
    if (kind === 'b') { P.eyeClosed(32, 62, 4.5, 5, { line: '#161408' }); P.eyeClosed(49, 62, 7, 7, { line: '#161408' }); }
    else if (kind === 'h') { P.eyeHurt(32, 62, 4, 5, { side: 1, line: '#161408' }); P.eyeHurt(49, 62, 6.5, 6.5, { side: -1, line: '#161408' }); P.dEll(66, 54, 2.6, 3.4, '#7ab8ff'); P.dEll(65.5, 53, 1.2, 1.2, '#e8f4ff'); }
    else {
      P.eye(32, 62, 4.4, 5.6, '#b8761a', { line: '#161408', lookX: -0.7, iris: 0.86 }); P.eye(49, 62, 7, 7.6, '#b8761a', { line: '#161408', lookX: -0.7, iris: 0.82 });
      P.dPoly([[26, 54], [38, 54], [38, 57.5], [26, 56]], lid); P.dPoly([[41, 52], [57, 52], [57, 55], [41, 57.5]], lid);
      P.dStroke([[26.5, 56.3], [37.5, 57.4]], 1, 0.7, '#161408'); P.dStroke([[41.5, 57.3], [56.5, 54.8]], 1.2, 0.8, '#161408');
    }
    for (const [a, b] of [[[100, 116], [104, 122]], [[136, 112], [138, 118]], [[60, 66], [62, 70]]]) P.dStroke([a, b], 0.6, 0.4, '#5a7838');
  },
  back(P) {
    const fur = P.mat(FUR, { line: '#161408' }), furD = P.mat(FURD, { line: '#121006' });
    const bark = P.mat(BARK, { line: '#1a0e06', soft: 0.7 }), hoof = P.mat(HOOF, { line: '#0c0806', gloss: true }), moss = P.mat(MOSS, { line: '#1a3010' });
    const lf1 = P.mat(LEAF1, { line: '#0e2a0c' }), lf2 = P.mat(LEAF2, { line: '#0a200a' }), leafM = P.mat(LEAF2, { line: '#0a200a' });
    // Beine
    for (const x of [44, 84]) { P.begin(furD).stroke([[x, 100], [x, 116]], 7, 5).end(); P.begin(hoof, { round: 3 }).poly([[x - 6, 116], [x + 6, 116], [x + 7, 123], [x + 1, 123], [x, 120], [x - 1, 123], [x - 7, 123]]).end(); }
    // Rumpf mit Rindensattel
    const body = P.begin(fur, { round: 22 }).ell(64, 98, 32, 18).ell(64, 82, 25, 16).end();
    P.toneShift(body, (x, y) => y > 106, 1);
    for (const [a, l] of [[-90, 18], [-60, 14], [-120, 14]]) leaf(P, leafM, 64, 108, a, l, 6);
    const sad = P.begin(bark, { round: 8 }).poly([[44, 80], [64, 74], [84, 80], [88, 96], [76, 104], [52, 104], [40, 96]]).end();
    P.onPiece(sad, () => { for (const pts of [[[48, 86], [64, 82], [80, 86]], [[46, 96], [64, 92], [82, 96]]]) P.dStroke(pts, 0.6, 0.6, '#3e2a18'); P.dEll(60, 90, 2.4, 1.6, '#4e3420'); });
    P.begin(moss, { round: 4, shadow: 2 }).ell(52, 78, 8, 4).ell(64, 74, 9, 4).ell(76, 78, 8, 4).end();
    shroom(P, 72, 76, 1); shroom(P, 54, 76, 0.8);
    // Hals mit Blattmähne
    P.begin(fur, { round: 10 }).ell(64, 64, 15, 14).end();
    for (const s of [-1, 1]) for (const [y, a, l] of [[74, 60, 20], [64, 46, 20]]) leaf(P, leafM, 64 + s * 4, y, s > 0 ? 90 - a : 90 + a, l, 7);
    // Kopf von hinten, Ohren
    for (const s of [-1, 1]) { P.begin(fur, { round: 4 }).poly([[64 + s * 12, 50], [64 + s * 28, 48], [64 + s * 36, 54], [64 + s * 26, 58], [64 + s * 12, 58]]).end(); P.dPoly([[64 + s * 16, 52], [64 + s * 28, 51], [64 + s * 32, 54], [64 + s * 18, 55]], '#d8eab0'); }
    const hd = P.begin(fur, { round: 12 }).ell(64, 50, 17, 15).end();
    P.toneShift(hd, (x, y) => y > 58, 1);
    // Geweih-Krone
    for (const [x, y, r, sd] of [[20, 32, 14, 0.3], [44, 18, 15, 1.1], [84, 18, 15, 2.2], [108, 32, 14, 0.7]]) crown(P, lf2, x, y, r, sd, ['#2a5e2a', '#5cae48']);
    const br = (pts, r0, r1) => P.begin(bark, { round: 3 }).stroke(pts, r0, r1).end();
    for (const s of [-1, 1]) { br([[64 + s * 6, 40], [64 + s * 14, 30], [64 + s * 28, 24], [64 + s * 42, 26]], 4, 2); br([[64 + s * 14, 30], [64 + s * 16, 20]], 2.4, 1.3); br([[64 + s * 28, 24], [64 + s * 36, 16]], 2.2, 1.2); }
    for (const [x, y, r, sd] of [[30, 26, 12, 2.6], [64, 14, 12, 0.2], [98, 26, 12, 1.4], [11, 42, 7, 2], [117, 42, 7, 0.9], [46, 30, 8, 1.2], [82, 30, 8, 2.4]]) crown(P, lf1, x, y, r, sd, ['#3a7a30', '#a8e070']);
    berries(P, [[26, 22], [40, 16], [60, 10], [70, 18], [94, 22], [104, 30], [14, 40], [48, 30]]);
    P.dEll(86, 12, 3.6, 3, '#9ad0e8'); P.dEll(85.4, 11.2, 1.4, 1, '#e4f6ff');
    P.begin(bark, { round: 4, noShadow: true }).poly([[78, 13], [96, 13], [94, 18], [86, 20], [80, 18]]).end();
  }
};
