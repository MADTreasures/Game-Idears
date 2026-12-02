// HYDRAX (Nr. 39, Wasser/Drache): Flutdrache – Endstufe von Quappel/Lurchon. Aufrechter, massiger Drache: Hörner und
// gezackter Kamm, rosa Kiemenfächer, Flossenschwingen mit Stacheln, gerippter heller Bauch, Krallen, mächtiger Flossenschwanz.
'use strict';
const SKIN = ['#b8e0ff', '#78b4ec', '#4a90d8', '#30689e', '#1e4a7a'], DARK = ['#5a8ed4', '#3466b0', '#1e4a8e', '#14346a', '#0a2048'];
const GILL = ['#ffe0ec', '#ffb4d0', '#f28ab0', '#c85a88', '#8e3260'], MEMB = ['#c4ecff', '#94d2f6', '#6cb4e6', '#4a8ccc', '#3268a8'];
const HORN = ['#ffffff', '#eef4fa', '#cfdbe8', '#9aaec4', '#6a809c'];
function gillFan(P, m, b, tips, k) {
  P.begin(m, { round: 6 * k });
  for (const t of tips) P.stroke([b, [(b[0] + t[0]) / 2, (b[1] + t[1]) / 2 - 2], t], 6 * k, 1.6 * k);
  for (let i = 0; i + 1 < tips.length; i++) { const t0 = tips[i], t1 = tips[i + 1]; P.poly([b, [t0[0] * 0.75 + b[0] * 0.25, t0[1] * 0.75 + b[1] * 0.25], [(t0[0] + t1[0]) / 2 * 0.6 + b[0] * 0.4, (t0[1] + t1[1]) / 2 * 0.6 + b[1] * 0.4], [t1[0] * 0.75 + b[0] * 0.25, t1[1] * 0.75 + b[1] * 0.25]]); }
  const p = P.end();
  P.onPiece(p, () => { for (const t of tips) P.dStroke([[b[0] * 0.8 + t[0] * 0.2, b[1] * 0.8 + t[1] * 0.2], [b[0] * 0.15 + t[0] * 0.85, b[1] * 0.15 + t[1] * 0.85]], 0.9 * k, 0.4 * k, '#c85a88'); });
  return p;
}
// Flossenschwinge: Ansatz b, Stachelspitzen tips; Haut in Bögen zwischen den Spitzen, dunkle Stacheln, feine Adern
function finWing(P, memb, spine, b, tips, k) {
  const pts = [b];
  for (let i = 0; i < tips.length; i++) {
    pts.push(tips[i]); if (i + 1 >= tips.length) break;
    const t0 = tips[i], t1 = tips[i + 1];
    for (const u of [0.2, 0.4, 0.6, 0.8]) { const d = 0.4 * Math.sin(Math.PI * u), x = t0[0] + (t1[0] - t0[0]) * u, y = t0[1] + (t1[1] - t0[1]) * u; pts.push([x + (b[0] - x) * d, y + (b[1] - y) * d]); }
  }
  const id = P.begin(memb, { round: 8 * k }).poly(pts).end();
  P.onPiece(id, () => { for (let i = 0; i + 1 < tips.length; i++) { const t0 = tips[i], t1 = tips[i + 1], m = [(t0[0] + t1[0]) / 2, (t0[1] + t1[1]) / 2]; P.dStroke([[b[0] * 0.7 + m[0] * 0.3, b[1] * 0.7 + m[1] * 0.3], [b[0] * 0.3 + m[0] * 0.7, b[1] * 0.3 + m[1] * 0.7]], 0.5 * k, 0.3 * k, '#3a7cb4'); } });
  for (const t of tips) P.begin(spine, { round: 2, noShadow: true }).stroke([b, [b[0] * 0.4 + t[0] * 0.6, b[1] * 0.4 + t[1] * 0.6 - 1.5], t], 2.6 * k, 0.9 * k).end();
  return id;
}
function finAround(path, wTop, wBot) {
  const top = [], bot = [];
  for (let i = 0; i < path.length; i++) {
    const a = path[Math.max(0, i - 1)], b = path[Math.min(path.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = dy / l, ny = -dx / l, f = i / (path.length - 1), k = Math.sin(Math.PI * Math.min(1, 0.25 + f * 0.9));
    top.push([path[i][0] + nx * wTop * k, path[i][1] + ny * wTop * k]); bot.push([path[i][0] - nx * wBot * k, path[i][1] - ny * wBot * k]);
  }
  return top.concat(bot.reverse());
}
module.exports = {
  size: 160,
  front(P, kind) {
    const skin = P.mat(SKIN, { line: '#0a1430' }), skinD = P.mat(SKIN.map((c, i) => SKIN[Math.min(4, i + 1)]), { line: '#081028' }), dark = P.mat(DARK, { line: '#060e24', soft: 0.6 });
    const belly = P.mat(['#ffffff', '#f2faff', '#d4ecfa', '#a4cce8', '#7aa8cc'], { line: '#1e4a7a' }), memb = P.mat(MEMB, { line: '#143c6a', soft: 0.45 }), gill = P.mat(GILL, { line: '#5a1a3a' });
    const horn = P.mat(DARK, { line: '#060e24', gloss: true }), claw = P.mat(HORN, { line: '#1a2a44', gloss: true });
    // --- Flossenschwingen (hinter dem Körper) ---
    finWing(P, memb, dark, [92, 72], [[76, 22], [94, 6], [114, 8]], 1);
    finWing(P, memb, dark, [106, 80], [[124, 22], [146, 18], [156, 44], [150, 74]], 1);
    // --- Flossenschwanz (rechts unten) ---
    const tail = [[100, 130], [122, 142], [140, 138], [150, 122], [153, 104]];
    P.begin(memb, { round: 6 }).poly(finAround(tail, 15, 8)).end();
    const tl = P.begin(skin).stroke(tail, 15, 3).end();
    P.onPiece(tl, () => { for (const [x, y] of [[118, 136], [132, 136], [143, 126]]) { P.dEll(x, y, 2.6, 2, '#30689e'); P.dEll(x - 0.5, y - 0.5, 1.2, 0.9, '#78b4ec'); } });
    // --- fernes Bein ---
    P.begin(skinD, { round: 12 }).ell(106, 132, 13, 13).end();
    P.begin(skinD, { round: 5 }).ell(110, 148, 13, 6).end();
    for (const x of [101, 108, 115]) P.begin(claw, { round: 2, noShadow: true }).poly([[x - 3, 149], [x + 1, 149], [x - 4, 154]]).end();
    // --- Rückenstacheln ---
    P.begin(dark, { round: 4 }).poly([[88, 66], [102, 62], [98, 72], [112, 72], [106, 82], [120, 86], [112, 94], [122, 102], [112, 106], [118, 118], [104, 118]]).end();
    // --- Rumpf ---
    const body = P.begin(skin).ell(84, 106, 34, 34).end();
    P.toneShift(body, (x, y) => x > 102 && y > 106, 1);
    const bel = P.begin(belly, { round: 10 }).ell(72, 110, 21, 31).end();
    P.onPiece(bel, () => { for (let y = 86; y <= 136; y += 7) P.dStroke([[50, y + (y - 108) * 0.1], [94, y - 2]], 0.7, 0.7, '#9ac4e2'); });
    P.onPiece(body, () => { for (const [x, y] of [[104, 92], [100, 114], [110, 104], [98, 128], [92, 80]]) { P.dEll(x, y, 3, 2.4, '#30689e'); P.dEll(x - 0.6, y - 0.6, 1.4, 1, '#78b4ec'); } });
    // --- nahes Bein mit Krallenfuss ---
    P.begin(skin, { round: 13 }).ell(62, 132, 15, 14).end();
    P.begin(skin, { round: 5 }).ell(56, 148, 15, 6.5).end();
    for (const x of [44, 52, 60]) P.begin(claw, { round: 2, noShadow: true }).poly([[x - 3, 149], [x + 2, 149], [x - 4, 155]]).end();
    // --- naher Arm mit Krallen ---
    P.begin(skin).stroke([[64, 90], [48, 102], [42, 114]], 8.5, 6.5).end();
    P.begin(skin, { round: 4 }).ell(41, 117, 6.5, 5.5).end();
    for (const [x, y] of [[34, 120], [39, 123], [45, 123]]) P.begin(claw, { round: 2, noShadow: true }).poly([[x - 1, y - 2], [x + 2.4, y], [x - 1.5, y + 4]]).end();
    // --- Kiemenfächer, Hals ---
    gillFan(P, gill, [68, 50], [[80, 18], [96, 22], [106, 38], [104, 56], [94, 70]], 1);
    P.begin(skin, { round: 14 }).poly([[50, 56], [70, 50], [88, 68], [92, 88], [66, 96], [54, 80]]).end();
    P.begin(horn, { round: 3 }).stroke([[50, 32], [58, 22], [66, 14], [74, 8]], 4.4, 1).end();                       // fernes Horn
    // --- Kopf ---
    const head = P.begin(skin, { round: 15 }).ell(46, 46, 26, 19).end();
    P.toneShift(head, (x, y) => y > 56, 1);
    const snout = P.begin(skin, { round: 9 }).poly([[34, 38], [18, 40], [6, 46], [4, 54], [12, 58], [34, 60], [52, 56]]).end();
    P.begin(belly, { round: 5 }).poly([[8, 58], [24, 62], [44, 62], [58, 58], [54, 68], [36, 70], [18, 66]]).end();      // Unterkiefer
    P.begin(dark, { round: 4 }).poly([[26, 32], [30, 20], [36, 28], [42, 12], [48, 26], [56, 14], [60, 28], [70, 22], [68, 36], [54, 36], [38, 36]]).end();   // Kamm
    P.begin(horn, { round: 3 }).stroke([[58, 36], [70, 28], [80, 20], [90, 14]], 5.2, 1).end();                         // nahes Horn
    P.onPiece(head, () => { for (const [x, y] of [[60, 46], [64, 52], [56, 54]]) P.dEll(x, y, 1.8, 1.4, '#30689e'); });
    P.onPiece(snout, () => P.dStroke([[10, 48], [30, 42]], 0.8, 0.5, '#a8d4f8'));
    // Nasenloch, Maul mit Zähnen
    P.dEll(9, 48, 2.2, 1.5, '#0a1430');
    if (kind === 'h') { P.dPoly([[8, 58], [30, 61], [50, 60], [42, 68], [20, 66]], '#0a1430'); P.dEll(30, 65, 8, 2.4, '#f07a90'); P.dPoly([[14, 59], [16, 63], [18, 59.5]], '#ffffff'); }
    else { P.dStroke([[6, 57], [28, 60], [50, 59], [56, 55]], 0.9, 0.9, '#0a1430'); P.dPoly([[14, 58.6], [16, 63], [18, 59.2]], '#ffffff'); P.dPoly([[32, 59.8], [34, 64], [36, 59.8]], '#ffffff'); }
    // Augen: streng, mit Brauenwulst
    const lid = P.mats[head].r[2];
    if (kind === 'b') { P.eyeClosed(28, 44, 4.5, 4.5, { line: '#0a1430' }); P.eyeClosed(47, 44, 7, 6, { line: '#0a1430' }); }
    else if (kind === 'h') { P.eyeHurt(28, 44, 4, 4.5, { side: 1, line: '#0a1430' }); P.eyeHurt(47, 44, 6.5, 6, { side: -1, line: '#0a1430' }); P.dEll(64, 40, 2.6, 3.4, '#9ad0ff'); P.dEll(63.5, 39, 1.2, 1.2, '#f0f8ff'); }
    else {
      P.eye(28, 44, 4.4, 5.2, '#f0b020', { line: '#0a1430', lookX: -0.8, iris: 0.9 }); P.eye(47, 44, 7, 7, '#f0b020', { line: '#0a1430', lookX: -0.8, iris: 0.86 });
      P.dPoly([[22, 37], [34, 37], [34, 41.5], [22, 39.5]], lid); P.dPoly([[38, 35], [58, 35], [58, 38], [38, 42]], lid);
      P.dStroke([[23, 40], [33.5, 41.6]], 1.1, 0.8, '#0a1430'); P.dStroke([[38.5, 42], [56, 37.6]], 1.3, 0.9, '#0a1430');
    }
  },
  back(P) {
    const skin = P.mat(SKIN, { line: '#0a1430' }), skinD = P.mat(SKIN.map((c, i) => SKIN[Math.min(4, i + 1)]), { line: '#081028' }), dark = P.mat(DARK, { line: '#060e24', soft: 0.6 });
    const memb = P.mat(MEMB, { line: '#143c6a', soft: 0.45 }), gill = P.mat(GILL, { line: '#5a1a3a' }), horn = P.mat(DARK, { line: '#060e24', gloss: true }), claw = P.mat(HORN, { line: '#1a2a44', gloss: true });
    // Flossenschwingen links und rechts
    finWing(P, memb, dark, [50, 70], [[30, 28], [8, 34], [4, 60], [14, 82]], 0.9);
    finWing(P, memb, dark, [78, 70], [[98, 28], [120, 34], [124, 60], [114, 82]], 0.9);
    // Schwanz
    const tail = [[64, 108], [88, 114], [106, 106], [118, 92], [122, 78]];
    P.begin(memb, { round: 6 }).poly(finAround(tail, 14, 8)).end();
    P.begin(skin).stroke(tail, 12, 2.6).end();
    // Füsse
    for (const x of [40, 88]) { P.begin(skinD, { round: 5 }).ell(x, 118, 12, 5.5).end(); for (const k of [-7, 0, 7]) P.begin(claw, { round: 2, noShadow: true }).poly([[x + k - 2.5, 120], [x + k + 2.5, 120], [x + k, 125]]).end(); }
    // Körper
    const body = P.begin(skin).ell(64, 88, 32, 30).end();
    P.toneShift(body, (x, y) => y > 104, 1);
    P.onPiece(body, () => { for (const [x, y] of [[44, 80], [84, 80], [48, 100], [80, 100], [40, 92], [88, 92]]) { P.dEll(x, y, 3, 2.4, '#30689e'); P.dEll(x - 0.6, y - 0.6, 1.4, 1, '#78b4ec'); } });
    for (const s of [-1, 1]) { P.begin(skin).stroke([[64 + s * 24, 74], [64 + s * 34, 84], [64 + s * 37, 94]], 8, 6).end(); P.begin(skin, { round: 4 }).ell(64 + s * 37, 97, 6, 5).end(); for (const k of [-3, 0, 3]) P.begin(claw, { round: 2, noShadow: true }).poly([[64 + s * 37 + k - 1.5, 100], [64 + s * 37 + k + 1.5, 100], [64 + s * 37 + k, 104]]).end(); }
    // Rückenstacheln (von hinten als Reihe von Zacken)
    for (let y = 108; y >= 60; y -= 12) P.begin(dark, { round: 3, shadow: 3 }).poly([[57, y + 5], [61, y - 6], [64, y - 12], [67, y - 6], [71, y + 5]]).end();
    // Kiemenfächer und Kopf
    gillFan(P, gill, [44, 46], [[30, 22], [20, 30], [16, 46], [22, 58]], 0.85);
    gillFan(P, gill, [84, 46], [[98, 22], [108, 30], [112, 46], [106, 58]], 0.85);
    const head = P.begin(skin, { round: 14 }).ell(64, 44, 22, 17).end();
    P.toneShift(head, (x, y) => y > 54, 1);
    for (const s of [-1, 1]) P.begin(horn, { round: 3 }).stroke([[64 + s * 12, 34], [64 + s * 22, 24], [64 + s * 30, 18], [64 + s * 36, 18]], 4.4, 1.3).end();
    P.begin(dark, { round: 4 }).poly([[56, 34], [58, 22], [62, 30], [64, 18], [66, 30], [70, 22], [72, 34], [64, 40]]).end();
  }
};
