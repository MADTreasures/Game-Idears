// WURMLI (Nr. 82, Drache/Boden): Drachwurm – kleiner grüner Drache, der noch im Boden steckt: ragt in S-Form aus einem
// Erdhügel, heller Schuppenbauch, Rückenzacken, zwei Hörnchen, grosse Augen, streckt die gespaltene Zunge heraus;
// rechts schaut die Schwanzspitze aus der Erde. Erde mit Steinchen, Krümeln und Grashalmen.
'use strict';
const SKIN = ['#d8f4a8', '#94cc5e', '#6aa846', '#4a7e32', '#2e5420'], BELLY = ['#fffbe8', '#fbf0cc', '#ecd89c', '#c4a86a', '#8e7442'];
const BONE = ['#ffffff', '#fff4d8', '#ecd8a4', '#c0a46c', '#86703e'], SOIL = ['#c8946a', '#a87448', '#8a5a34', '#68401e', '#462a12'];
const STONE = ['#f2f0ea', '#cfcbc0', '#a8a294', '#7c766a', '#544f46'];
let seed = 1; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
// Erdhügel mit Krümeln, Steinchen und Grashalmen
function mound(P, soil, stone, cx, cy, rx, ry, s) {
  const id = P.begin(soil, { round: ry * 0.9 }).ell(cx, cy, rx, ry);
  for (const [dx, dy, r] of [[-0.8, -0.2, 0.3], [0.75, -0.25, 0.3], [-0.3, -0.6, 0.35], [0.35, -0.55, 0.3]]) id.ell(cx + dx * rx, cy + dy * ry, r * rx * 0.5, r * ry * 1.4);
  const m = id.end();
  P.onPiece(m, () => { seed = s; for (let i = 0; i < 60; i++) { const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()), x = cx + Math.cos(a) * rx * d, y = cy + Math.sin(a) * ry * d; P.px(x, y, rnd() < 0.5 ? '#68401e' : '#c8946a'); if (rnd() < 0.3) P.px(x + 1, y, '#68401e'); } });
  return m;
}
function pebble(P, stone, x, y, r) { P.begin(stone, { round: r * 0.8, shadow: 2 }).ell(x, y, r * 1.3, r, -0.2).end(); }
function grass(P, x, y, h) { for (const [dx, a] of [[-2, -0.4], [0, 0], [2, 0.35]]) P.dStroke([[x + dx, y], [x + dx + Math.sin(a) * h, y - h]], 0.8, 0.3, dx ? '#5a9a3a' : '#7cc44c'); }
// Erdkragen vor dem Körper (Wurmli steckt wirklich im Boden)
function lip(P, soil, cx, cy, rx, ry) { const id = P.begin(soil, { round: 3 }).ell(cx, cy, rx, ry).poly([[cx - rx - 1, cy - ry - 1], [cx + rx + 1, cy - ry - 1], [cx + rx + 1, cy - 0.5], [cx - rx - 1, cy - 0.5]], true).ell(cx, cy - 3, rx - 4, ry - 1, 0, true).end(); P.onPiece(id, () => { seed = 3; for (let i = 0; i < 20; i++) P.px(cx - rx + rnd() * rx * 2, cy + rnd() * ry, rnd() < 0.5 ? '#68401e' : '#c8946a'); }); return id; }
// Schuppenreihen (kleine Bögen)
function scales(P, pts, col) { for (const [x, y] of pts) P.dStroke([[x - 3, y + 0.5], [x - 1.5, y - 1.2], [x, y - 1.6], [x + 1.5, y - 1.2], [x + 3, y + 0.5]], 0.5, 0.5, col); }
// Rückenzacke (Dreieck in Knochenfarbe)
function spike(P, bone, b, t, w) { const dx = t[0] - b[0], dy = t[1] - b[1], L = Math.hypot(dx, dy), nx = -dy / L * w, ny = dx / L * w; return P.begin(bone, { round: 3, shadow: 2 }).poly([[b[0] + nx, b[1] + ny], [t[0], t[1]], [b[0] - nx, b[1] - ny]]).end(); }
module.exports = {
  size: 160,
  front(P, kind) {
    const skin = P.mat(SKIN, { line: '#14240c' }), belly = P.mat(BELLY, { line: '#5a4420', hl: 0.6 }), bone = P.mat(BONE, { line: '#4a3a18' });
    const soil = P.mat(SOIL, { line: '#2a1808' }), stone = P.mat(STONE, { line: '#2e2a24' });
    // Schwanzspitze rechts aus der Erde (hinten)
    P.begin(skin, { round: 6 }).stroke([[130, 140], [136, 120], [142, 100]], 9, 4.5).end();
    spike(P, bone, [144, 102], [150, 86], 4.5);
    spike(P, bone, [140, 118], [151, 112], 3.2);
    // Erdhügel
    const m = mound(P, soil, stone, 80, 140, 74, 17, 5);
    // Loch, aus dem Wurmli ragt
    P.dEll(76, 134, 26, 7, '#3a2210'); P.dEll(76, 135, 22, 5, '#24140a');
    // Rückenzacken hinter dem Hals
    for (const [b, t, w] of [[[94, 100], [108, 94], 5.5], [[94, 116], [109, 113], 5.5], [[92, 86], [105, 76], 5], [[86, 74], [96, 62], 4.5]]) spike(P, bone, b, t, w);
    // Hals/Körper in S-Form
    const body = P.begin(skin, { round: 16 }).stroke([[78, 140], [86, 120], [82, 100], [72, 82]], 20, 16).poly([[40, 138], [120, 138], [120, 170], [40, 170]], true).end();
    P.onPiece(body, () => scales(P, [[92, 108], [88, 98], [90, 120], [84, 90], [96, 114], [94, 128], [86, 132]], '#4a7e32'));
    P.onPiece(body, () => { for (const [x, y] of [[90, 104], [92, 124], [86, 94]]) P.dEll(x, y, 2, 1.4, '#4a7e32'); });
    // Schuppenbauch (vorne links am Körper)
    const bel = P.begin(belly, { round: 8 }).stroke([[66, 138], [70, 120], [66, 102], [58, 90]], 10, 8).poly([[40, 137], [120, 137], [120, 170], [40, 170]], true).end();
    P.onPiece(bel, () => { for (const y of [96, 104, 112, 120, 128, 136]) P.dStroke([[54, y - 1], [62, y + 1], [78, y + 1]], 0.6, 0.6, '#c4a86a'); });
    // Erdkragen vorne, Krümel, Steinchen, Gras
    lip(P, soil, 77, 136, 27, 8);
    pebble(P, stone, 22, 146, 5.5); pebble(P, stone, 122, 150, 4.5); pebble(P, stone, 108, 138, 3); pebble(P, stone, 40, 136, 3.2);
    for (const [x, y] of [[50, 132], [104, 132], [116, 140], [34, 146]]) { P.dEll(x, y, 3.4, 2.4, '#8a5a34'); P.dEll(x - 0.6, y - 0.6, 2, 1.2, '#c8946a'); }
    grass(P, 12, 140, 9); grass(P, 148, 140, 8); grass(P, 112, 130, 6); grass(P, 30, 132, 6);
    // Hörnchen
    spike(P, bone, [54, 38], [44, 12], 6); spike(P, bone, [82, 36], [94, 10], 6);
    P.begin(skin, { round: 5 }).poly([[94, 50], [108, 42], [112, 50], [104, 60], [96, 62]]).end();         // Ohrflosse
    P.dStroke([[100, 50], [108, 46]], 0.5, 0.4, '#4a7e32');
    // Kopf mit Schnauze
    const head = P.begin(skin, { round: 20 }).ell(66, 56, 34, 27).ell(40, 68, 22, 15, -0.15).end();
    P.toneShift(head, (x, y) => y > 76 && x > 26, 1);
    // Nasenlöcher und Schuppenpunkte
    P.dEll(24, 64, 2.2, 1.5, '#14240c'); P.dEll(33, 61, 2, 1.3, '#14240c');
    P.onPiece(head, () => { scales(P, [[90, 48], [94, 60], [84, 38], [72, 32], [88, 70]], '#4a7e32'); P.dEll(40, 80, 5.5, 3.2, '#f0a090'); P.dEll(92, 72, 4.5, 2.8, '#f0a090'); });
    // grosse Augen oben auf dem Kopf
    if (kind === 'b') { P.eyeClosed(54, 48, 11, 11, { line: '#14240c' }); P.eyeClosed(84, 46, 10, 10, { line: '#14240c' }); }
    else if (kind === 'h') { P.eyeHurt(54, 48, 10, 10, { side: 1, line: '#14240c' }); P.eyeHurt(84, 46, 9, 9, { side: -1, line: '#14240c' }); }
    else { P.eye(54, 47, 11, 13, '#c8761e', { line: '#14240c', lookX: -0.5 }); P.eye(84, 45, 10, 12, '#c8761e', { line: '#14240c', lookX: -0.5 }); }
    // Maul: frech herausgestreckte, gespaltene Zunge
    if (kind === 'h') { P.dEll(42, 80, 7, 5, '#24100a'); P.dEll(42, 82, 4.5, 2.4, '#e86a7a'); P.dEll(104, 30, 3, 4, '#7ab8ff'); P.dEll(104, 28, 1.5, 1.5, '#e8f4ff'); }
    else {
      P.dStroke([[22, 72], [32, 77], [46, 78], [58, 75]], 0.9, 0.9, '#14240c');
      P.begin(P.mat(['#ffd0d8', '#f888a0', '#e05a7a', '#a83a58', '#6a1a34'], { line: '#4a0a1e' }), { round: 3 }).poly([[34, 76], [43, 76], [42, 88], [41, 95], [38, 90], [34, 96], [33, 88]]).end();
      P.dStroke([[38, 79], [38, 88]], 0.4, 0.4, '#a83a58');
    }
  },
  back(P) {
    const skin = P.mat(SKIN, { line: '#14240c' }), bone = P.mat(BONE, { line: '#4a3a18' }), soil = P.mat(SOIL, { line: '#2a1808' }), stone = P.mat(STONE, { line: '#2e2a24' });
    // Schwanzspitze links hinten
    P.begin(skin, { round: 5 }).stroke([[22, 112], [16, 94], [12, 80]], 7, 3.5).end(); spike(P, bone, [11, 82], [7, 66], 3.8);
    mound(P, soil, stone, 64, 112, 62, 13, 9);
    P.dEll(64, 108, 22, 6, '#3a2210'); P.dEll(64, 109, 18, 4, '#24140a');
    // Dreiviertel-Rückansicht: Kopf schaut nach rechts oben
    for (const [b, t] of [[[48, 100], [36, 96]], [[46, 86], [34, 80]], [[50, 72], [38, 64]]]) spike(P, bone, b, t, 4.5);
    const body = P.begin(skin, { round: 14 }).stroke([[64, 112], [58, 94], [62, 76], [66, 62]], 17, 14).poly([[30, 110], [100, 110], [100, 130], [30, 130]], true).end();
    P.onPiece(body, () => scales(P, [[50, 98], [62, 92], [48, 86], [60, 104], [54, 80], [64, 76], [52, 108]], '#4a7e32'));
    P.begin(P.mat(BELLY, { line: '#5a4420' }), { round: 5, noShadow: true }).stroke([[76, 108], [72, 94], [76, 78], [78, 68]], 4.5, 4).poly([[30, 108], [100, 108], [100, 130], [30, 130]], true).end();
    lip(P, soil, 64, 108, 22, 6);
    P.begin(skin, { round: 4 }).poly([[38, 42], [22, 34], [20, 44], [28, 52], [40, 52]]).end(); P.dStroke([[26, 42], [34, 44]], 0.5, 0.4, '#4a7e32');
    spike(P, bone, [50, 26], [36, 2], 5.5); spike(P, bone, [70, 24], [82, 2], 5.5);
    const head = P.begin(skin, { round: 18 }).ell(58, 44, 26, 23).ell(88, 52, 18, 12, -0.15).end();
    P.toneShift(head, (x, y) => y > 58 && x > 70, 1);
    P.onPiece(head, () => scales(P, [[48, 34], [62, 30], [44, 48], [56, 44], [52, 58], [68, 40]], '#4a7e32'));
    P.dEll(104, 48, 1.8, 1.3, '#14240c');
    pebble(P, stone, 22, 118, 4.5); pebble(P, stone, 106, 116, 4); grass(P, 112, 108, 6); grass(P, 34, 110, 5); grass(P, 90, 112, 5);
  }
};
