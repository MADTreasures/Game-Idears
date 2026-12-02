// VULKANIS (Nr. 38, Feuer/Gestein): Lavawolf – Endstufe von Glutwelp/Lohwolf. Massiger Wolf mit Felsplatten (Helm, Schulter,
// Rücken, Schenkel, Beinschienen), in deren Rissen Lava glüht; mächtige Flammenmähne, Flammenschweif, glühende Augen, Reisszähne.
'use strict';
const FLAME = ['#ffffff', '#fffbd0', '#fff07a', '#ffd040', '#ffa42a'], DEEP = ['#ffd878', '#ffaa36', '#ff7a22', '#e04a1a', '#a02414'];
const FUR = ['#ffb070', '#f27a36', '#d65a2a', '#a43c1e', '#6a2214'], FURD = ['#e88a50', '#c4562a', '#a8421e', '#7a2c16', '#4e1a0e'];
const ROCK = ['#bcaa9e', '#8c786e', '#655047', '#463630', '#2a201c'], ROCKD = ['#7c6a62', '#5c4a42', '#47382f', '#33282a', '#221a18'];
const tongue = (P, x, y, a, l, w, c, draw) => {
  const r = a * Math.PI / 180, dx = Math.cos(r), dy = Math.sin(r), nx = -dy, ny = dx, L = [], R = [];
  for (let i = 0; i <= 10; i++) {
    const s = i / 10, hw = w * Math.pow(1 - s, 0.8) * (0.9 + 0.4 * Math.sin(Math.PI * s * 0.9)), off = c * l * (s * s * 1.1 - 0.1 * Math.sin(Math.PI * s)), bx = x + dx * l * s + nx * off, by = y + dy * l * s + ny * off;
    L.push([bx - nx * hw, by - ny * hw]); R.push([bx + nx * hw, by + ny * hw]);
  }
  const pts = L.concat(R.reverse()); if (draw) draw(pts); else P.poly(pts);
};
function fire(P, deep, flame, list) {
  P.begin(deep, { round: 9 }); for (const t of list) tongue(P, ...t); P.end();
  P.begin(flame, { round: 7, shadow: 2 }); for (const t of list) tongue(P, t[0] + 1, t[1] + 3, t[2] + 2, t[3] * 0.56, t[4] * 0.6, t[5] * 0.8); P.end();
  for (const t of list) tongue(P, t[0] + 1.5, t[1] + 4, t[2] + 2, t[3] * 0.22, t[4] * 0.24, t[5] * 0.5, pts => P.dPoly(pts, '#ffffff'));
}
// glühender Lavariss (dunkelroter Rand, orange, gelber Kern)
function crack(P, pts, w) { P.dStroke(pts, w * 1.5, w * 0.9, '#a8240e'); P.dStroke(pts, w, w * 0.6, '#ff7a1a'); P.dStroke(pts, w * 0.45, w * 0.3, '#ffe878'); }
// Felsplatte mit Rissen und Kanten-Glanz
function plate(P, m, pts, cracks, opt) {
  const id = P.begin(m, Object.assign({ round: 6 }, opt || {})).poly(pts).end();
  P.onPiece(id, () => { for (const c of cracks || []) crack(P, c, 1.2); });
  return id;
}
module.exports = {
  size: 160,
  front(P, kind) {
    const fur = P.mat(FUR, { line: '#2e0c06' }), furD = P.mat(FURD, { line: '#260a06' }), cream = P.mat('#ffe4c4', { line: '#5a2a14', hl: 0.7 });
    const rock = P.mat(ROCK, { line: '#140c0a', soft: 0.75 }), rockD = P.mat(ROCKD, { line: '#100a08', soft: 0.75 }), claw = P.mat('#3a302c', { line: '#0c0806', gloss: true });
    const deep = P.mat(DEEP, { line: '#7a1c08', gloss: true, soft: 0.75 }), flame = P.mat(FLAME, { gloss: true, soft: 0.6, noOutline: true });
    // --- Schweif mit Felsringen und grosser Flamme ---
    P.begin(fur).stroke([[124, 98], [136, 90], [140, 76]], 11, 9).end();
    plate(P, rock, [[128, 98], [130, 86], [142, 82], [146, 92], [138, 98]], [[[134, 86], [138, 90], [137, 95]]]);
    fire(P, deep, flame, [[140, 80, -100, 56, 15, 0.38], [133, 82, -126, 34, 11, 0.4], [145, 82, -70, 28, 10, -0.3]]);
    // --- ferne Beine mit Beinschienen ---
    P.begin(furD).stroke([[80, 112], [78, 132], [78, 144]], 10, 8).end();
    P.begin(furD).stroke([[112, 108], [118, 126], [114, 140], [114, 144]], 11, 8).end();
    plate(P, rockD, [[69, 134], [76, 126], [88, 130], [89, 146], [69, 146]], [], { round: 5 }); plate(P, rockD, [[105, 132], [112, 124], [123, 128], [123, 146], [105, 146]], [], { round: 5 });
    for (const x of [72, 78, 84, 108, 114, 120]) P.begin(claw, { round: 2, noShadow: true }).poly([[x - 2.5, 146], [x + 2.5, 146], [x - 1, 152]]).end();
    // --- Rumpf ---
    const body = P.begin(fur).ell(100, 100, 40, 28, -0.06).end();
    P.toneShift(body, (x, y) => y > 114, 1);
    // Felsplatten auf dem Rücken (mit Lava)
    plate(P, rock, [[84, 74], [102, 70], [112, 80], [104, 92], [86, 90]], [[[90, 75], [96, 80], [93, 85], [98, 89]], [[96, 80], [104, 79]]]);
    plate(P, rock, [[106, 74], [124, 76], [130, 88], [118, 96], [108, 88]], [[[113, 78], [118, 84], [115, 89], [120, 93]], [[118, 84], [126, 85]]]);
    // Schenkel mit Felsplatte
    P.begin(fur, { round: 15 }).ell(124, 104, 21, 22, -0.2).end();
    plate(P, rock, [[112, 96], [128, 88], [142, 98], [138, 114], [122, 118], [112, 108]], [[[118, 94], [125, 99], [121, 105], [127, 112]], [[125, 99], [134, 100], [138, 104]]]);
    // --- nahe Beine: stämmig, mit Felsschienen und Krallen ---
    P.begin(fur).stroke([[130, 114], [138, 130], [134, 142], [134, 146]], 12, 9).end();
    P.begin(fur).stroke([[62, 108], [60, 130], [60, 146]], 13, 9.5).end();
    plate(P, rock, [[47, 132], [54, 122], [66, 120], [74, 128], [74, 148], [47, 148]], [[[58, 124], [61, 131], [58, 137], [62, 143]], [[61, 131], [67, 134]]], { round: 7 });
    plate(P, rock, [[122, 132], [128, 124], [140, 122], [148, 130], [148, 148], [122, 148]], [[[134, 125], [137, 132], [134, 138], [138, 144]]], { round: 7 });
    for (const x of [50, 57, 64, 71, 126, 133, 140, 147]) P.begin(claw, { round: 2, noShadow: true }).poly([[x - 3, 147], [x + 3, 147], [x - 1.5, 154]]).end();
    // --- Brust: zottiger Latz ---
    P.begin(cream, { round: 10 }).poly([[44, 70], [58, 78], [72, 72], [84, 84], [84, 98], [78, 112], [74, 122], [70, 114], [66, 124], [60, 114], [54, 120], [50, 108], [42, 98], [40, 82]]).end();
    for (const z of [[[56, 90], [60, 98]], [[66, 100], [68, 108]], [[52, 102], [54, 110]], [[74, 88], [76, 96]]]) P.dStroke(z, 0.6, 0.4, '#d8a878');
    // --- mächtige Flammenmähne über Nacken und Schultern ---
    fire(P, deep, flame, [[116, 84, -48, 30, 12, 0.45], [106, 80, -58, 42, 14, 0.45], [96, 74, -68, 54, 16, 0.45], [84, 66, -78, 58, 17, 0.45], [74, 56, -88, 52, 16, 0.45], [66, 48, -100, 39, 14, 0.45]]);
    // Schulterplatte
    plate(P, rock, [[70, 88], [86, 80], [98, 90], [94, 106], [80, 112], [70, 102]], [[[78, 86], [84, 92], [80, 98], [86, 106]], [[84, 92], [92, 94]]]);
    // --- Kopf ---
    P.begin(furD, { round: 5 }).poly([[33, 52], [23, 18], [30, 18], [53, 42]]).end();                                      // fernes Ohr
    P.dPoly([[35, 46], [27, 24], [30, 24], [45, 42]], '#5a1a10');
    const head = P.begin(fur, { round: 15 }).ell(55, 60, 27, 23).end();
    P.toneShift(head, (x, y) => y > 72, 1);
    const snout = P.begin(fur, { round: 10 }).poly([[41, 52], [27, 56], [13, 60], [7, 66], [9, 74], [25, 76], [45, 78], [55, 68]]).end();
    P.begin(cream, { round: 6 }).poly([[11, 74], [27, 78], [45, 80], [55, 78], [49, 88], [33, 90], [19, 84]]).end();         // Unterkiefer
    P.begin(cream, { round: 7 }).poly([[49, 70], [63, 72], [75, 68], [87, 74], [79, 78], [87, 86], [75, 84], [77, 92], [65, 86], [57, 90], [49, 80]]).end();
    // Felshelm über Stirn und Nasenrücken
    plate(P, rock, [[17, 58], [33, 52], [49, 42], [65, 36], [75, 42], [69, 48], [53, 52], [37, 58], [23, 62]], [[[43, 48], [51, 46], [59, 42]]], { round: 4 });
    // nahes Ohr (mit Felsspitze)
    P.begin(fur, { round: 6 }).poly([[63, 44], [73, 12], [81, 14], [91, 46], [77, 50]]).end();
    P.begin(furD, { round: 4, noShadow: true }).poly([[69, 42], [75, 20], [80, 22], [85, 44]]).end();
    // Nase und Maul mit Reisszähnen
    P.dEll(9, 67, 5, 4, '#1a0c08'); P.dEll(7.5, 65.5, 1.8, 1.1, '#7a6060');
    if (kind === 'h') {
      P.dPoly([[11, 75], [33, 76], [49, 78], [41, 88], [21, 84]], '#2a0806'); P.dEll(31, 84, 7, 2.6, '#e05a5a');
      P.dPoly([[17, 76], [19, 81], [21, 76]], '#ffffff'); P.dPoly([[37, 77], [39, 82], [41, 77.5]], '#ffffff');
    } else {
      P.dStroke([[9, 74], [27, 77], [49, 76]], 0.9, 0.9, '#2a0c08'); P.dStroke([[49, 76], [53, 73]], 0.8, 0.6, '#2a0c08');
      P.dPoly([[19, 75.5], [21.5, 82], [24, 76]], '#ffffff'); P.dPoly([[37, 76.5], [39, 82], [41, 77]], '#ffffff');
      P.dStroke([[19.5, 76], [21.5, 81]], 0.4, 0.4, '#c8b8a0');
    }
    // Augen: schmal, glühend, mit kräftigen Brauen
    const lidCol = P.mats[head].r[2];
    if (kind === 'b') { P.eyeClosed(39, 60, 5, 5, { line: '#1a0604' }); P.eyeClosed(63, 60, 7.5, 6, { line: '#1a0604' }); }
    else if (kind === 'h') { P.eyeHurt(39, 60, 4.5, 5, { side: 1, line: '#1a0604' }); P.eyeHurt(63, 60, 6.5, 6, { side: -1, line: '#1a0604' }); P.dEll(93, 58, 2.8, 3.6, '#7ab8ff'); P.dEll(92.5, 57, 1.2, 1.2, '#e8f4ff'); }
    else {
      P.eye(39, 60, 4.6, 5.4, '#ffb21e', { line: '#1a0604', lookX: -0.8, iris: 0.92, white: '#fff4d0' }); P.eye(63, 60, 7.5, 7.2, '#ffb21e', { line: '#1a0604', lookX: -0.8, iris: 0.88, white: '#fff4d0' });
      P.dPoly([[33, 52], [46, 52], [46, 57.5], [33, 55]], lidCol); P.dPoly([[53, 50], [73, 50], [73, 53], [53, 58]], lidCol);
      P.dStroke([[33, 55.5], [45.5, 57.6]], 1.2, 0.9, '#1a0604'); P.dStroke([[53, 58], [72, 53]], 1.5, 1, '#1a0604');
    }
    for (const [a, b] of [[[78, 60], [82, 64]], [[96, 116], [100, 122]], [[104, 112], [106, 118]]]) P.dStroke([a, b], 0.6, 0.4, '#a43c1e');
  },
  back(P) {
    const fur = P.mat(FUR, { line: '#2e0c06' }), furD = P.mat(FURD, { line: '#260a06' }), cream = P.mat('#ffe4c4', { line: '#5a2a14' });
    const rock = P.mat(ROCK, { line: '#140c0a', soft: 0.75 }), claw = P.mat('#3a302c', { line: '#0c0806', gloss: true });
    const deep = P.mat(DEEP, { line: '#7a1c08', gloss: true, soft: 0.75 }), flame = P.mat(FLAME, { gloss: true, soft: 0.6, noOutline: true });
    // Schweif
    P.begin(fur).stroke([[82, 104], [98, 98], [108, 84]], 9, 8).end();
    plate(P, rock, [[96, 102], [98, 92], [108, 88], [112, 96], [104, 102]], [[[102, 94], [106, 98]]]);
    fire(P, deep, flame, [[108, 86, -90, 40, 12, 0.4], [102, 88, -124, 26, 9, 0.4], [113, 88, -62, 22, 8, -0.3]]);
    // Hinterbeine mit Schienen
    for (const s of [-1, 1]) {
      const x = 64 + s * 25;
      P.begin(furD).stroke([[x, 102], [x, 116]], 10, 9).end();
      plate(P, rock, [[x - 11, 112], [x - 6, 106], [x + 6, 106], [x + 11, 112], [x + 11, 122], [x - 11, 122]], [[[x - s * 2, 108], [x + s * 1, 114], [x - s * 1, 119]]], { round: 5 });
      for (const k of [-7, 0, 7]) P.begin(claw, { round: 2, noShadow: true }).poly([[x + k - 2.5, 121], [x + k + 2.5, 121], [x + k, 126]]).end();
    }
    // massiger Rumpf
    const body = P.begin(fur, { round: 24 }).ell(64, 96, 36, 20).ell(64, 80, 28, 18).end();
    P.toneShift(body, (x, y) => y > 106, 1);
    // Rückenplatten links und rechts der Wirbelsäule
    for (const s of [-1, 1]) {
      plate(P, rock, [[64 + s * 8, 76], [64 + s * 24, 76], [64 + s * 31, 90], [64 + s * 22, 98], [64 + s * 10, 92]], [[[64 + s * 14, 79], [64 + s * 19, 85], [64 + s * 16, 90], [64 + s * 21, 95]], [[64 + s * 19, 85], [64 + s * 26, 86]]]);
      plate(P, rock, [[64 + s * 20, 102], [64 + s * 33, 98], [64 + s * 36, 108], [64 + s * 26, 113]], [[[64 + s * 26, 101], [64 + s * 29, 106], [64 + s * 27, 110]]]);
    }
    fire(P, deep, flame, [[64, 104, -90, 22, 10, 0.25], [64, 90, -90, 24, 10, -0.25]]);
    // Halsfell
    P.begin(cream, { round: 6 }).poly([[34, 66], [38, 74], [32, 78], [42, 80], [40, 86], [50, 80], [78, 80], [88, 86], [86, 80], [96, 78], [90, 74], [94, 66], [64, 76]]).end();
    // Flammenmähne hinter dem Kopf (lodert nach oben)
    fire(P, deep, flame, [[44, 70, -120, 30, 13, -0.3], [84, 70, -60, 30, 13, 0.3], [50, 56, -104, 40, 14, -0.3], [78, 56, -76, 40, 14, 0.3], [64, 50, -90, 46, 14, 0.2]]);
    // Kopf von hinten: Wangenfell, Ohren, Felshelm, Flammenschopf
    const head = P.begin(fur, { round: 16 }).ell(64, 56, 24, 20).poly([[40, 56], [34, 62], [42, 64], [36, 70], [46, 70], [64, 74], [82, 70], [92, 70], [86, 64], [94, 62], [88, 56]]).end();
    P.toneShift(head, (x, y) => y > 66, 1);
    for (const s of [-1, 1]) {
      P.begin(fur, { round: 6 }).poly([[64 + s * 8, 44], [64 + s * 22, 12], [64 + s * 28, 14], [64 + s * 25, 50]]).end();
      P.begin(furD, { round: 3, noShadow: true }).poly([[64 + s * 14, 40], [64 + s * 22, 20], [64 + s * 24, 44]]).end();
    }
    plate(P, rock, [[46, 48], [52, 38], [64, 34], [76, 38], [82, 48], [76, 58], [64, 62], [52, 58]], [[[56, 42], [62, 48], [58, 54]], [[62, 48], [70, 46], [74, 52]]], { round: 7 });
    fire(P, deep, flame, [[64, 38, -90, 26, 10, 0.35], [58, 40, -116, 16, 7, -0.3], [70, 40, -64, 16, 7, 0.3]]);
  }
};
