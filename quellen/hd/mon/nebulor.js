// NEBULOR (Nr. 84, Geist/Eis): Nebelriese – riesige, zornige Nebelgestalt; wo sie wütend wird, gefriert der Nebel:
// Eiskrone auf dem Wolkenkopf, erhobene Nebelarme mit Eiskrallen, Eiszapfen am Saum, gefrorene Schwanzspitze, Schneeflocken.
'use strict';
const MIST = ['#ffffff', '#e2eafc', '#bac8ec', '#8494d0', '#5a68ae'], MISTD = ['#d4def8', '#aebce8', '#8e9ed8', '#6474b8', '#46529a'];
const ICE = ['#ffffff', '#c4f2ff', '#6ccdf4', '#2c94d6', '#1a58a0'];
const L = '#141a40';
function snow(P, x, y, r, c) {
  for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3 + Math.PI / 2, dx = Math.cos(a) * r, dy = Math.sin(a) * r; P.dStroke([[x - dx, y - dy], [x + dx, y + dy]], 0.6, 0.6, c); }
  P.dEll(x, y, 1, 1, '#ffffff');
}
// Eiskristall: Basis (x,y), Richtung a (0 = nach oben, im Uhrzeigersinn), Länge l, halbe Breite w
function shard(P, m, x, y, a, l, w, opt) {
  const s = Math.sin(a), c = -Math.cos(a), nx = -c, ny = s, pt = (f, k) => [x + s * l * f + nx * w * k, y + c * l * f + ny * w * k];
  P.begin(m, Object.assign({ round: Math.max(2, w * 0.7) }, opt || {})).poly([pt(0, -1), pt(0.66, -0.95), pt(1, 0), pt(0.66, 0.95), pt(0, 1)]).end();
  P.dStroke([pt(0.1, -0.2), pt(0.8, -0.1)], 0.5, 0.4, '#ffffff');
}
function fade(P, id, y0) { P.toneShift(id, (x, y) => y > y0 && ((Math.floor(x) + Math.floor(y)) & 1), 1); }
module.exports = {
  size: 160,
  front(P, kind) {
    const mist = P.mat(MIST, { line: '#1c2452', soft: 0.65 }), mistD = P.mat(MISTD, { line: '#161c46', soft: 0.65 }), ice = P.mat(ICE, { line: '#0e3064', gloss: true, soft: 0.6 });
    // eingerollter Schwanz mit gefrorener Spitze (hinten rechts)
    P.begin(mistD, { round: 7 }).stroke([[104, 120], [122, 134], [138, 140], [150, 130], [148, 118], [140, 116]], 13, 4).end();
    shard(P, ice, 141, 118, -0.9, 14, 4.5);
    // ferner Arm (rechts erhoben) mit Eiskrallen
    for (const [a, l] of [[-0.25, 20], [0.2, 23], [0.62, 18]]) shard(P, ice, 142, 58, a, l, 5.5);
    P.begin(mistD, { round: 8 }).stroke([[116, 96], [134, 84], [142, 68]], 10, 8).ell(142, 62, 10, 8).end();
    P.begin(ice, { round: 4, noShadow: true }).ell(142, 70, 9, 4, 0.2).end();
    // Körper: mächtiger Wolkenleib mit gezacktem, gefrierendem Saum
    const body = P.begin(mist).ell(80, 80, 48, 38).ell(36, 78, 12, 16).ell(124, 78, 10, 16)
      .poly([[38, 92], [40, 116], [42, 134], [54, 128], [62, 140], [72, 130], [84, 142], [96, 130], [106, 138], [112, 124], [118, 108], [124, 86]]).end();
    fade(P, body, 126);
    // Eiszapfen am Saum
    for (const [x, y, l, w] of [[44, 130, 16, 4.5], [62, 136, 18, 5], [84, 138, 16, 5.5], [104, 134, 14, 4.5], [74, 130, 10, 3.5]]) shard(P, ice, x, y, Math.PI, l, w, { noShadow: true });
    // Wolkenpuffe am Kopf und an den Seiten
    for (const [x, y, rx, ry] of [[118, 50, 12, 11], [42, 52, 13, 12], [98, 40, 15, 12], [66, 40, 16, 13], [128, 96, 8, 10], [36, 104, 8, 10]]) P.begin(mist, { round: 10, shadow: 3 }).ell(x, y, rx, ry).end();
    // Eiskrone: Kristalle wachsen aus dem Wolkenkopf
    for (const [x, y, a, l, w] of [[46, 44, -0.6, 22, 6], [64, 36, -0.2, 30, 8], [86, 34, 0.12, 30, 8.5], [106, 40, 0.5, 24, 6.5], [122, 48, 0.9, 16, 5]]) shard(P, ice, x, y, a, l, w);
    // Wirbel auf dem Bauch und Frostmuster
    P.onPiece(body, () => {
      const sp = []; for (let a = 0; a < 10.5; a += 0.3) { const r = 2 + a * 1.5; sp.push([100 + Math.cos(a) * r, 110 + Math.sin(a) * r * 0.8]); }
      P.dStroke(sp, 0.9, 1.4, '#8494d0'); P.dStroke(sp.map(p => [p[0] - 1, p[1] - 1]), 0.5, 0.8, '#ffffff');
      for (const [x, y, r] of [[50, 116, 4], [118, 116, 3], [72, 124, 3]]) snow(P, x, y, r, '#5cbcf0');
    });
    // naher Arm (links erhoben) mit Eiskrallen
    for (const [a, l] of [[-0.6, 20], [-0.15, 24], [0.3, 20]]) shard(P, ice, 16, 60, a, l, 5.5);
    P.begin(mist, { round: 8 }).stroke([[40, 104], [22, 92], [14, 76], [16, 68]], 10, 8).ell(16, 64, 10, 8).end();
    P.begin(ice, { round: 4, noShadow: true }).ell(15, 72, 9, 4, -0.2).end();
    P.dStroke([[24, 94], [18, 82]], 0.7, 0.5, '#8494d0');
    // Gesicht: zornig, mit Brauen
    const B = '#1a2252';
    if (kind === 'b') { P.eyeClosed(62, 78, 9, 9, { line: L }); P.eyeClosed(98, 76, 8, 9, { line: L }); }
    else if (kind === 'h') { P.eyeHurt(62, 78, 8, 9, { side: 1, line: L }); P.eyeHurt(98, 76, 8, 9, { side: -1, line: L }); }
    else {
      P.eye(62, 78, 9, 10, '#1e86d0', { line: L, lookX: -0.4, iris: 0.8 }); P.eye(98, 76, 8, 10, '#1e86d0', { line: L, lookX: -0.4, iris: 0.8 });
      // schräge Oberlider (zornig)
      P.dPoly([[50, 64], [74, 70], [74, 74], [50, 70]], '#e2eafc'); P.dStroke([[52, 70], [73, 74]], 1.2, 1.2, L);
      P.dPoly([[86, 70], [110, 62], [110, 68], [86, 74]], '#e2eafc'); P.dStroke([[87, 73], [108, 67]], 1.2, 1.2, L);
    }
    P.dStroke([[48, 62], [62, 64], [74, 70]], 2.6, 1.6, B); P.dStroke([[112, 58], [100, 61], [88, 68]], 2.4, 1.5, B);
    // Mund: grimmig offen mit Eiszähnchen
    if (kind === 'h') { P.dEll(80, 102, 9, 7, B); P.dEll(80, 104, 5.5, 3.5, '#6a88c8'); P.dEll(140, 30, 3.5, 4.5, '#7ab8ff'); P.dEll(140, 27, 1.6, 1.6, '#e8f4ff'); P.dPoly([[137, 28], [140, 21], [143, 28]], '#7ab8ff'); }
    else {
      P.dPoly([[66, 96], [94, 94], [90, 106], [70, 107]], B); P.dEll(80, 104, 7, 2.5, '#5a78b8');
      for (const x of [70, 78, 86]) P.dPoly([[x, 95.5], [x + 4, 95.2], [x + 2, 100]], '#f4fbff');
    }
    // Schneeflocken
    for (const [x, y, r] of [[8, 112, 4.5], [152, 90, 4], [8, 146, 3.5], [152, 154, 3], [134, 12, 4], [22, 18, 3.5]]) snow(P, x, y, r, '#5cb0ec');
  },
  back(P) {
    const mist = P.mat(MIST, { line: '#1c2452', soft: 0.65 }), mistD = P.mat(MISTD, { line: '#161c46', soft: 0.65 }), ice = P.mat(ICE, { line: '#0e3064', gloss: true, soft: 0.6 });
    P.begin(mistD, { round: 6 }).stroke([[78, 98], [96, 110], [110, 114], [120, 104], [116, 96], [110, 96]], 11, 3).end();
    shard(P, ice, 111, 98, -1, 11, 3.6);
    for (const [cx, dir] of [[14, -1], [114, 1]]) {
      for (const [a, l] of [[-0.45, 15], [0, 18], [0.45, 15]]) shard(P, ice, cx, 40, a + dir * 0.15, l, 4.2);
      P.begin(mist, { round: 7 }).stroke([[64 + dir * 32, 80], [64 + dir * 44, 66], [cx, 52], [cx, 46]], 8, 6.5).ell(cx, 43, 8, 6.5).end();
      P.begin(ice, { round: 3, noShadow: true }).ell(cx, 50, 7.5, 3.2, dir * 0.2).end();
    }
    const body = P.begin(mist).ell(64, 68, 40, 34)
      .poly([[28, 74], [24, 96], [28, 110], [38, 104], [48, 114], [58, 106], [70, 116], [80, 106], [92, 112], [96, 100], [102, 74]]).end();
    fade(P, body, 96);
    for (const [x, y, l, w] of [[30, 106, 14, 4], [48, 110, 12, 4], [70, 112, 12, 4], [90, 108, 12, 3.6]]) shard(P, ice, x, y, Math.PI, l, w, { noShadow: true });
    for (const [x, y, rx, ry] of [[96, 42, 10, 9], [34, 44, 11, 10], [78, 34, 13, 10], [50, 34, 14, 11], [28, 82, 6, 9], [100, 82, 6, 9]]) P.begin(mist, { round: 8, shadow: 3 }).ell(x, y, rx, ry).end();
    for (const [x, y, a, l, w] of [[38, 38, -0.55, 16, 5], [54, 30, -0.18, 24, 6.5], [74, 30, 0.18, 24, 6.5], [90, 36, 0.55, 16, 5]]) shard(P, ice, x, y, a, l, w);
    P.onPiece(body, () => {
      const sp = []; for (let a = 0; a < 11; a += 0.3) { const r = 2 + a * 1.6; sp.push([62 + Math.cos(a) * r, 70 + Math.sin(a) * r * 0.85]); }
      P.dStroke(sp, 0.8, 1.2, '#8494d0'); P.dStroke(sp.map(p => [p[0] - 0.7, p[1] - 0.7]), 0.4, 0.6, '#ffffff');
      for (const [x, y, r] of [[38, 94, 3], [88, 96, 3]]) snow(P, x, y, r, '#5cbcf0');
    });
    for (const [x, y, r] of [[6, 76, 3.5], [122, 70, 3], [6, 112, 3]]) snow(P, x, y, r, '#5cb0ec');
  }
};
