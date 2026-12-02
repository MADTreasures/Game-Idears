// DRAKOR (Nr. 46, Drache/Flug): Flugdrache – Entwicklung von Drakling: aufrechter blauer Drache mit langem Hals, länglicher
// Schnauze, zurückgeschwungenen Elfenbeinhörnern, entschlossenen Bernsteinaugen, gestreiftem Cremebauch, riesigen Schwingen
// (Flughaut türkis wie Drakling), türkisen Rückenstacheln und Stachelschwanz mit Pfeilspitze.
'use strict';
const SKIN = ['#e2f4ff', '#9ccff4', '#5a9fd8', '#3a6cac', '#22437a'], BELLY = ['#fffdf0', '#fff4cc', '#f8e2a0', '#d4b474', '#9a7e4e'];
const HORN = ['#ffffff', '#fff6e0', '#f2dcb0', '#c8a874', '#8a6e46'], WING = ['#dcfff0', '#8ee0c2', '#46bc9c', '#288a7c', '#165656'];
const SPIKE = ['#9ae4d0', '#4cb0a0', '#2e8a86', '#1e6066', '#123c44'], LINE = '#0a1636';
const sh = (R, k) => R.map((c, i) => R[Math.max(0, Math.min(4, i + k))]);
const stripes = (P, id, x0, x1, y0, y1, step, col) => P.onPiece(id, () => { for (let y = y0; y <= y1; y += step) P.dStroke([[x0, y + 1], [(x0 + x1) / 2, y + 2.5], [x1, y + 1]], 0.6, 0.6, col); });
// Schwinge: Armknochen (Schulter -> Handgelenk -> Spitze), Fingerknochen fächern zur Flughaut-Unterkante
function wing(P, mWing, mBone, sh0, wr, tip, fingers) {
  const pts = [sh0, wr, tip]; for (const f of fingers) pts.push(f.end, f.mid); pts.push(sh0);
  // Flughaut: zwischen den Fingern nach innen gebogen
  const poly = [sh0, wr, tip]; fingers.forEach((f, i) => { poly.push(f.end); const nx = i + 1 < fingers.length ? fingers[i + 1].end : sh0; poly.push([(f.end[0] + nx[0]) / 2 + (wr[0] - (f.end[0] + nx[0]) / 2) * 0.18, (f.end[1] + nx[1]) / 2 + (wr[1] - (f.end[1] + nx[1]) / 2) * 0.18]); });
  const m = P.begin(mWing, { round: 7 }).poly(poly).end();
  P.onPiece(m, () => fingers.forEach(f => { P.dStroke([wr, f.end], 0.6, 0.6, '#5ad0b0'); }));
  for (const f of fingers) P.begin(mBone, { round: 2, shadow: 2 }).stroke([wr, f.end], 2.4, 1.2).end();
  P.begin(mBone, { round: 3, shadow: 2 }).stroke([sh0, wr, tip], 4.5, 1.6).end();
  P.dPoly([[wr[0] - 2, wr[1] - 1], [wr[0] - 1, wr[1] - 7], [wr[0] + 2, wr[1] - 1]], '#fff6e0');           // Daumenkralle
}
module.exports = {
  size: 160,
  front(P, kind) {
    const skin = P.mat(SKIN, { line: LINE }), skinD = P.mat(sh(SKIN, 1), { line: LINE }), belly = P.mat(BELLY, { line: '#4a3a1a' }), horn = P.mat(HORN, { line: '#3a2a14' });
    const wm = P.mat(WING, { line: '#0c3434', soft: 0.45 }), wmD = P.mat(sh(WING, 1), { line: '#0c3434', soft: 0.45 }), spike = P.mat(SPIKE, { line: '#0a2228' }), bone = P.mat(sh(SKIN, 1), { line: LINE });
    // ferne Schwinge (links hinter Hals und Kopf)
    wing(P, wmD, P.mat(sh(SKIN, 2), { line: LINE }), [98, 74], [106, 30], [118, 6], [{ end: [138, 22] }, { end: [138, 50] }, { end: [122, 70] }]);
    // nahe Schwinge (rechts, gross)
    wing(P, wm, bone, [106, 80], [132, 42], [156, 12], [{ end: [158, 60] }, { end: [154, 90] }, { end: [132, 104] }]);
    // Schwanz mit Stacheln und Pfeilspitze
    for (const [x, y, a] of [[126, 140, -0.1], [142, 134, 0.5], [150, 122, 0.9]]) P.begin(spike, { round: 3 }).poly([[x - 4, y], [x + Math.sin(a) * 11, y - Math.cos(a) * 11], [x + 4, y + 1]]).end();
    P.begin(spike, { round: 4 }).poly([[146, 112], [148, 96], [158, 100], [154, 110]]).end();
    const tail = P.begin(skin, { round: 7 }).stroke([[104, 132], [124, 146], [144, 140], [152, 124], [151, 108]], 12, 3).end();
    P.onPiece(tail, () => P.dStroke([[112, 148], [130, 150], [146, 142]], 1.8, 1, '#fff4cc'));
    // fernes Bein
    P.begin(skinD, { round: 10 }).ell(116, 133, 16, 15).end(); P.begin(skinD, { round: 4 }).ell(120, 150, 14, 5).end();
    for (const x of [111, 118, 125]) P.dPoly([[x - 1.6, 151], [x + 1.6, 151], [x - 0.5, 156]], '#fff6e0');
    // Rückenstacheln (Nacken, Rücken)
    for (const [x, y, a, l] of [[100, 60, 1.0, 10], [106, 74, 1.2, 12], [114, 90, 1.4, 12], [118, 106, 1.6, 11], [92, 48, 0.8, 9]]) P.begin(spike, { round: 3 }).poly([[x - 4, y - 3], [x + Math.sin(a) * l, y - Math.cos(a) * l], [x + 2, y + 5]]).end();
    // fernes Ärmchen
    P.begin(skinD, { round: 4 }).stroke([[112, 94], [122, 104], [120, 114]], 6.5, 5).end();
    // Körper, Bauch
    const body = P.begin(skin, { round: 24 }).ell(90, 112, 33, 36).end();
    P.onPiece(body, () => { for (const [x, y] of [[110, 100], [114, 114], [108, 126], [104, 88]]) P.dStroke([[x - 2.5, y], [x, y + 2], [x + 2.5, y]], 0.5, 0.5, '#3a6cac'); });
    const bl = P.begin(belly, { round: 14 }).ell(80, 116, 22, 30).end();
    stripes(P, bl, 60, 100, 90, 142, 6, '#d4b474');
    // Hals
    const neck = P.begin(skin, { round: 12 }).stroke([[94, 90], [88, 70], [78, 54]], 16, 12).end();
    const nb = P.begin(belly, { round: 5 }).stroke([[82, 92], [78, 72], [70, 58]], 7.5, 5.5).end();
    stripes(P, nb, 62, 92, 58, 90, 5, '#d4b474');
    // nahes Bein + Fuss
    P.begin(skin, { round: 14 }).ell(72, 133, 19, 16).end(); P.begin(skin, { round: 5 }).ell(62, 149, 17, 6).end();
    for (const x of [49, 57, 65]) P.dPoly([[x - 1.8, 150], [x + 1.8, 150], [x - 1, 156]], '#fff6e0');
    // Hörner (zurückgeschwungen) und Ohrflosse
    P.begin(horn, { round: 4 }).stroke([[86, 30], [100, 20], [116, 16]], 4.5, 1.3).end();
    P.begin(wm, { round: 4 }).poly([[84, 44], [102, 36], [108, 46], [96, 50], [104, 56], [88, 56]]).end();
    P.begin(horn, { round: 4 }).stroke([[74, 28], [84, 12], [98, 4]], 5.5, 1.5).end();
    for (const [x, y] of [[80, 19], [90, 9], [96, 22], [106, 18]]) P.dStroke([[x - 2.5, y + 1], [x + 2, y - 2]], 0.5, 0.5, '#c8a874');
    // Kopf mit kräftiger Schnauze, Unterkiefer, Stirnwülsten
    P.begin(P.mat(sh(SKIN, -1), { line: LINE }), { round: 5 }).poly([[22, 52], [44, 57], [66, 57], [80, 52], [76, 61], [52, 65], [30, 61]]).end();
    const head = P.begin(skin, { round: 15 }).ell(74, 40, 20, 17).ell(25, 45, 8.5, 7.5).poly([[64, 25], [46, 29], [30, 35], [20, 42], [18, 50], [26, 54], [46, 56], [72, 56]]).end();
    P.onPiece(head, () => { P.dStroke([[28, 39], [42, 34], [56, 31]], 1.8, 1.2, '#9ccff4'); for (const [x, y] of [[80, 30], [86, 36], [74, 27], [90, 46], [64, 50], [52, 48]]) P.dStroke([[x - 2, y], [x, y + 1.6], [x + 2, y]], 0.5, 0.5, '#3a6cac'); });
    P.toneShift(head, (x, y) => y > 52, 1);
    P.dEll(20, 45, 2.2, 1.6, LINE); P.dEll(28, 41, 1.8, 1.3, LINE);                                    // Nasenlöcher
    const E = [[54, 41, 7.5, 6.8, 1], [78, 37, 6.4, 6, -1]];
    if (kind === 'b') E.forEach(([x, y, rx, ry]) => P.eyeClosed(x, y, rx, ry, { line: LINE }));
    else if (kind === 'h') { E.forEach(([x, y, rx, ry, s]) => P.eyeHurt(x, y, rx - 1, ry - 1, { side: s, line: LINE })); P.dEll(98, 30, 2.8, 3.8, '#8ad0ff'); P.dEll(98, 29, 1.3, 1.5, '#e8f6ff'); }
    else E.forEach(([x, y, rx, ry]) => P.eye(x, y, rx, ry, '#e8a020', { line: LINE, lookX: -0.6, iris: 0.84 }));
    // Stirnwülste (eigene Teile, schräg zur Nasenwurzel) -> entschlossener Blick
    P.begin(skin, { round: 3, shadow: 2 }).poly([[42, 30], [60, 33], [64, 37.5], [58, 37], [44, 34.5]]).end();
    P.begin(skin, { round: 3, shadow: 2 }).poly([[70, 35.5], [84, 28], [88, 30], [86, 33], [72, 37]]).end();
    // Maul mit Fängen
    if (kind === 'h') { P.dPoly([[22, 54], [46, 57], [64, 57], [52, 65], [30, 62]], '#2a0e14'); P.dEll(42, 61, 7, 2, '#e8708a'); P.dPoly([[32, 55.5], [35, 56], [33.5, 60]], '#ffffff'); }
    else { P.dStroke([[19, 53], [34, 56.5], [50, 57], [64, 56], [74, 51]], 1, 1, LINE); for (const x of [32, 48]) P.dPoly([[x - 1.6, 56.5], [x + 1.6, 57], [x, 61.5]], '#ffffff'); }
    // nahes Ärmchen mit Krallen (vorgestreckt)
    P.begin(skin, { round: 6 }).stroke([[74, 96], [56, 108], [44, 98]], 8.5, 6).end();
    for (const [a, b] of [[[41, 94], [34, 89]], [[40, 98], [32, 97]], [[41, 102], [34, 106]]]) { P.dStroke([a, b], 1.3, 0.7, '#3a2a14'); P.dStroke([a, b], 0.8, 0.4, '#fff6e0'); }
  },
  back(P) {
    const skin = P.mat(SKIN, { line: LINE }), skinD = P.mat(sh(SKIN, 1), { line: LINE }), horn = P.mat(HORN, { line: '#3a2a14' });
    const wm = P.mat(WING, { line: '#0c3434', soft: 0.45 }), spike = P.mat(SPIKE, { line: '#0a2228' }), bone = P.mat(sh(SKIN, 1), { line: LINE });
    // Schwingen (beide gespreizt)
    wing(P, wm, bone, [54, 70], [30, 34], [4, 6], [{ end: [2, 44] }, { end: [12, 70] }, { end: [34, 84] }]);
    wing(P, wm, bone, [74, 70], [98, 34], [124, 6], [{ end: [126, 44] }, { end: [116, 70] }, { end: [94, 84] }]);
    // Schwanz
    const tail = P.begin(skinD, { round: 6 }).stroke([[64, 108], [86, 120], [106, 114], [114, 100], [112, 92]], 10, 2.5).end();
    P.begin(spike, { round: 3 }).poly([[108, 92], [110, 80], [118, 84], [116, 92]]).end();
    // Füsse, Körper
    for (const x of [46, 82]) P.begin(skinD, { round: 5 }).ell(x, 118, 11, 6).end();
    const body = P.begin(skin, { round: 22 }).ell(64, 94, 26, 28).end();
    P.onPiece(body, () => { for (const [x, y] of [[50, 86], [78, 86], [48, 102], [80, 102], [56, 112], [72, 112]]) P.dStroke([[x - 2.5, y], [x, y + 2], [x + 2.5, y]], 0.5, 0.5, '#3a6cac'); });
    P.begin(skin, { round: 10 }).stroke([[64, 74], [62, 54], [58, 42]], 11, 9).end();
    // Kopf von hinten mit Hörnern und Ohrflossen
    for (const d of [-1, 1]) P.begin(wm, { round: 3 }).poly([[58 + d * 8, 34], [58 + d * 22, 28], [58 + d * 18, 40]]).end();
    P.begin(horn, { round: 3 }).stroke([[52, 24], [44, 12], [36, 6]], 4, 1.2).end(); P.begin(horn, { round: 3 }).stroke([[64, 24], [72, 12], [80, 6]], 4, 1.2).end();
    const hd = P.begin(skin, { round: 12 }).ell(58, 32, 17, 14).ell(42, 38, 9, 7, 0.3).end();
    P.onPiece(hd, () => { for (const [x, y] of [[52, 26], [64, 26], [58, 34], [48, 36], [68, 36]]) P.dStroke([[x - 2, y], [x, y + 1.6], [x + 2, y]], 0.5, 0.5, '#3a6cac'); });
    for (const [y, s] of [[44, 5], [56, 6], [68, 7], [80, 7], [92, 7], [104, 6], [114, 5]]) P.begin(spike, { round: 2 }).poly([[63 - s * 0.7, y + 3], [63, y - s], [63 + s * 0.7, y + 3]]).end();
  }
};
