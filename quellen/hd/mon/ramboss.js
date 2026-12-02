// RAMBOSS (Nr. 37, Stahl/Kampf, legendär): Urkrieger aus Stahl und Zorn – gewaltiger Stahlkrieger mit schwarzer
// Stachelmähne, rotem Stirnband mit wehenden Enden, Narben, glühenden Augen, Schulterpanzern mit Nieten, V-Brustplatte,
// rotem Gürtelband und zwei riesigen Stahlfäusten (eine drohend erhoben). Gross wie ein Endgegner.
'use strict';
const STEEL = ['#f6f9fd', '#b8c2d2', '#929db2', '#646e85', '#3e455a'], STEELD = ['#a8b2c4', '#8590a6', '#6a748a', '#4a5268', '#2e3448'];
const FACE = ['#f4f6fa', '#d6dbe4', '#b2b9c7', '#828aa0', '#575e74'], HAIR = ['#8a849a', '#55505f', '#3a3644', '#262330', '#17151e'];
const RED = ['#ffb4a4', '#f0604e', '#c8382e', '#8e2224', '#5c1418'], GOLD = ['#fff4c0', '#f8d468', '#e0aa38', '#a8701e', '#704410'];
const LN = '#120f18';
function shade(P, id, fn, n) { const m = P.mats[id], S = P.s; for (let y = 0; y < P.H; y++) for (let x = 0; x < P.W; x++) { const i = y * P.W + x; if (P.owner[i] !== id || P.tone[i] >= 4 || !fn(x / S, y / S, x, y)) continue; const t = Math.max(0, Math.min(4, P.tone[i] + n)); P.tone[i] = t; const c = m.r[t]; P.rgb[i * 4] = c[0]; P.rgb[i * 4 + 1] = c[1]; P.rgb[i * 4 + 2] = c[2]; } }
// Metall-Spiegelung: diagonales dunkles Band (gerasterte Ränder) + heller Streif
function metal(P, id, x0, y0, w) { shade(P, id, (x, y, X, Y) => { const d = (x - x0) + (y - y0) * 0.6; return (d > 0 && d < w) || ((d > -2 && d <= 0 || d >= w && d < w + 2) && (X + Y) % 2 === 0); }, 1); }
function rivets(P, pts) { for (const [x, y] of pts) { P.dEll(x, y, 1.6, 1.6, '#4e5568'); P.dEll(x - 0.4, y - 0.4, 0.9, 0.9, '#fafcff'); } }
function scratch(P, pts) { P.dStroke(pts, 0.5, 0.4, '#6a7284'); P.dStroke(pts.map(p => [p[0] + 0.8, p[1] + 0.8]), 0.4, 0.3, '#f0f4fa'); }
// riesige Stahlfaust: Block mit vier Fingern (Knöchelreihe), Daumen, Nieten. up = Faust zeigt die Fingerseite nach vorn
function fist(P, m, mD, x, y, w, h, thumbLeft) {
  const id = P.begin(m, { round: 9 }).poly([[x - w / 2 + 4, y - h / 2], [x + w / 2 - 4, y - h / 2], [x + w / 2, y - h / 2 + 5], [x + w / 2, y + h / 2 - 4], [x + w / 2 - 5, y + h / 2], [x - w / 2 + 5, y + h / 2], [x - w / 2, y + h / 2 - 4], [x - w / 2, y - h / 2 + 5]]).end();
  metal(P, id, x - w * 0.2, y - h * 0.1, w * 0.18);
  P.onPiece(id, () => {
    for (let i = 1; i < 4; i++) { const fx = x - w / 2 + i * w / 4; P.dStroke([[fx, y - h / 2 + 2], [fx, y + h * 0.12]], 0.8, 0.8, '#4e5568'); P.dStroke([[fx + 1, y - h / 2 + 3], [fx + 1, y + h * 0.1]], 0.4, 0.4, '#e8ecf4'); }
    P.dStroke([[x - w / 2 + 2, y + h * 0.14], [x + w / 2 - 2, y + h * 0.14]], 0.9, 0.9, '#4e5568');
    for (let i = 0; i < 4; i++) { const fx = x - w / 2 + w / 8 + i * w / 4; P.dEll(fx - 1, y - h / 2 + 4, w / 14, 1.6, '#fafcff'); }
  });
  // Daumen quer über die Finger
  const tx = thumbLeft ? x - w * 0.12 : x + w * 0.12;
  P.begin(mD, { round: 5, shadow: 3 }).poly([[thumbLeft ? x - w / 2 - 2 : x + w / 2 + 2, y + h * 0.02], [tx, y + h * 0.18], [tx, y + h * 0.4], [thumbLeft ? x - w / 2 - 2 : x + w / 2 + 2, y + h * 0.36]]).end();
  return id;
}
// wehendes Bandende
function tail(P, m, pts, r0, r1) {
  const sm = []; for (let i = 0; i + 1 < pts.length; i++) for (let t = 0; t < 1; t += 0.2) sm.push([pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t]); sm.push(pts[pts.length - 1]);
  for (let k = 0; k < 2; k++) for (let i = 1; i + 1 < sm.length; i++) sm[i] = [(sm[i - 1][0] + sm[i][0] * 2 + sm[i + 1][0]) / 4, (sm[i - 1][1] + sm[i][1] * 2 + sm[i + 1][1]) / 4];
  const id = P.begin(m, { round: 3, shadow: 3 }).stroke(sm, r0, r1).end();
  P.onPiece(id, () => { P.dStroke(sm.slice(1, -2).map(p => [p[0], p[1] - r0 * 0.35]), 0.5, 0.4, '#ff9c88'); });
  const e = sm[sm.length - 1], f = sm[sm.length - 3]; P.begin(m, { round: 2, noShadow: true }).poly([[e[0], e[1] - r1], [e[0] + 4, e[1] - r1 - 2], [e[0] + 1, e[1]], [e[0] + 4, e[1] + r1 + 2], [e[0], e[1] + r1], [f[0], f[1]]]).end();
  return id;
}
module.exports = {
  size: 192,
  front(P, kind) {
    const st = P.mat(STEEL, { line: LN, soft: 0.6 }), stD = P.mat(STEELD, { line: LN, soft: 0.6 }), face = P.mat(FACE, { line: LN });
    const hair = P.mat(HAIR, { line: '#08070c', gloss: true }), red = P.mat(RED, { line: '#2a0808' }), gold = P.mat(GOLD, { line: '#3a2208', gloss: true });
    // --- Stirnband-Enden (wehen nach rechts hinten) ---
    tail(P, red, [[132, 40], [148, 30], [160, 32], [172, 20], [184, 16]], 5.5, 3.2);
    tail(P, red, [[132, 46], [150, 50], [162, 44], [174, 50], [186, 46]], 5, 3);
    // --- ferner Arm: Faust drohend erhoben ---
    P.begin(stD, { round: 10 }).stroke([[68, 82], [48, 80], [38, 72]], 12, 11).end();
    const fa = P.begin(stD, { round: 10 }).stroke([[38, 74], [36, 56]], 12, 14).end();
    P.begin(red, { round: 4 }).poly([[22, 52], [50, 52], [51, 59], [21, 59]]).end();                       // rotes Armband
    fist(P, st, stD, 36, 32, 40, 34, true);
    // --- Beine ---
    const legF = P.begin(stD, { round: 12 }).stroke([[84, 140], [66, 158], [62, 172]], 16, 12).end();
    P.begin(stD, { round: 7 }).ell(66, 158, 10, 9).end();                                                  // Knieschutz
    P.begin(hair, { round: 6 }).poly([[42, 172], [76, 170], [80, 184], [38, 184]]).end();                 // Stiefel
    P.dStroke([[44, 176], [74, 175]], 0.6, 0.6, '#55505f');
    const legN = P.begin(st, { round: 12 }).stroke([[114, 140], [130, 158], [134, 172]], 17, 13).end();
    P.begin(st, { round: 7 }).ell(130, 158, 11, 10).end();
    rivets(P, [[130, 154], [125, 160], [135, 161]]);
    P.begin(hair, { round: 6 }).poly([[118, 170], [152, 170], [160, 184], [116, 184]]).end();
    P.dStroke([[120, 176], [154, 175]], 0.6, 0.6, '#55505f');
    // --- Rumpf mit V-Brustplatte ---
    const torso = P.begin(st, { round: 22 }).poly([[60, 74], [98, 64], [138, 74], [144, 102], [126, 138], [76, 138], [60, 106]]).end();
    metal(P, torso, 86, 90, 10); metal(P, torso, 112, 70, 5);
    P.onPiece(torso, () => {
      P.dPoly([[70, 80], [98, 74], [126, 80], [100, 116]], '#bfc6d2'); P.dPoly([[74, 82], [98, 77], [104, 80], [100, 108]], '#e2e6ee');
      P.dStroke([[70, 80], [100, 116], [126, 80]], 1, 1, '#4e5568');
      for (const y of [118, 128]) P.dStroke([[82, y], [118, y - 1]], 0.7, 0.7, '#7a8396');
      P.dStroke([[100, 116], [100, 136]], 0.7, 0.7, '#7a8396');
      rivets(P, [[72, 96], [128, 96], [84, 126], [116, 126]]);
      scratch(P, [[112, 90], [120, 100]]); scratch(P, [[80, 100], [86, 106]]);
    });
    // Gürtel mit rotem Band und Goldschnalle
    P.begin(red, { round: 6 }).poly([[74, 130], [128, 130], [126, 142], [76, 142]]).end();
    P.begin(red, { round: 4 }).poly([[84, 140], [92, 140], [90, 160], [80, 156]]).end();                  // hängendes Bandende
    P.begin(gold, { round: 4 }).poly([[94, 129], [108, 129], [108, 143], [94, 143]]).end();
    P.dPoly([[98, 133], [104, 133], [104, 139], [98, 139]], '#a8701e');
    // --- Schulterpanzer ---
    const shF = P.begin(stD, { round: 10 }).ell(64, 78, 18, 15, -0.3).end();
    P.onPiece(shF, () => rivets(P, [[56, 74], [66, 70], [72, 78]]));
    // --- Kopf: Stachelmähne hinten, Gesicht, Stirnband ---
    P.begin(hair, { round: 8 }).poly([[70, 46], [62, 26], [74, 32], [72, 10], [86, 24], [90, 4], [100, 22], [110, 2], [114, 22], [126, 8], [124, 28], [136, 22], [130, 44], [124, 60], [76, 60]]).end();
    const head = P.begin(face, { round: 14 }).poly([[76, 36], [122, 34], [126, 52], [120, 72], [106, 80], [88, 80], [76, 70], [72, 52]]).end();
    P.toneShift(head, (x, y) => y > 72 || (x > 116 && y > 50), 1);
    P.begin(face, { round: 4 }).ell(124, 56, 4, 7).end();                                                   // Ohr
    // Stirnband mit Knoten
    const band = P.begin(red, { round: 5 }).poly([[72, 34], [126, 32], [128, 42], [72, 44]]).end();
    P.onPiece(band, () => { P.dStroke([[74, 36], [124, 34]], 0.6, 0.6, '#ffb4a4'); P.dStroke([[74, 42], [126, 40]], 0.6, 0.6, '#8e2224'); });
    P.begin(red, { round: 4 }).ell(130, 42, 6, 6).end();
    // vordere Haarsträhnen über dem Band
    P.begin(hair, { round: 4 }).poly([[76, 34], [84, 24], [86, 34]]).poly([[96, 32], [102, 18], [106, 32]]).poly([[112, 32], [120, 20], [120, 32]]).end();
    // Gesicht
    const ln = '#0c0a10';
    if (kind === 'b') { P.eyeClosed(86, 60, 6, 4, { line: ln }); P.eyeClosed(110, 60, 6, 4, { line: ln }); }
    else if (kind === 'h') { P.eyeHurt(86, 60, 5.5, 4, { side: 1, line: ln }); P.eyeHurt(110, 60, 5.5, 4, { side: -1, line: ln }); }
    else {
      P.eye(86, 60, 6, 4, '#f04a1a', { line: ln, lookX: -0.6, iris: 0.9 }); P.eye(110, 60, 6, 4, '#f04a1a', { line: ln, lookX: -0.6, iris: 0.9 });
      P.dPoly([[78, 54], [95, 59], [95, 56], [78, 52]], '#d6dbe4'); P.dPoly([[101, 59], [118, 54], [118, 52], [101, 56]], '#d6dbe4');
      P.dStroke([[79, 55], [94, 59.5]], 1, 1, ln); P.dStroke([[102, 59.5], [117, 55]], 1, 1, ln);
    }
    // Brauen: schwer, zornig (V-förmig)
    P.begin(hair, { round: 3, shadow: 2 }).poly([[74, 46], [97, 54], [96, 58], [76, 52]]).end();
    P.begin(hair, { round: 3, shadow: 2 }).poly([[122, 44], [99, 54], [100, 58], [120, 50]]).end();
    P.dStroke([[96, 50], [98, 46]], 0.6, 0.5, '#575e74'); P.dStroke([[100, 50], [99, 46]], 0.6, 0.5, '#575e74');
    P.dStroke([[97, 58], [95, 68], [99, 70]], 0.8, 0.6, '#5e6478');                                     // Nase
    P.dStroke([[112, 64], [118, 74]], 0.7, 0.6, '#7a3a3a'); P.dStroke([[110, 67], [118, 69]], 0.5, 0.5, '#7a3a3a');   // Narbe
    if (kind === 'h') { P.dPoly([[86, 72], [106, 72], [102, 80], [90, 80]], '#2a1416'); P.dPoly([[89, 72], [103, 72], [102, 74], [90, 74]], '#ffffff'); P.dEll(140, 60, 3.5, 4.5, '#7ac8ff'); P.dEll(139.5, 58.5, 1.6, 1.6, '#e8f8ff'); }
    else { P.dPoly([[86, 72], [108, 71], [107, 77], [87, 77]], '#2a1416'); P.dPoly([[87, 72.5], [107, 71.5], [107, 76], [87, 76.5]], '#ffffff'); for (const x of [92, 97, 102]) P.dStroke([[x, 72], [x, 76.5]], 0.4, 0.4, '#8c94a6'); P.dStroke([[87, 74.3], [107, 73.8]], 0.4, 0.4, '#8c94a6'); }
    // --- naher Schulterpanzer und Arm mit Riesenfaust ---
    P.begin(st, { round: 12 }).stroke([[138, 90], [158, 108], [160, 118]], 14, 13).end();
    P.begin(red, { round: 4 }).poly([[146, 124], [174, 124], [174, 131], [146, 131]]).end();
    const shN = P.begin(st, { round: 12 }).poly([[118, 70], [140, 64], [160, 74], [162, 92], [150, 100], [130, 94], [120, 84]]).end();
    metal(P, shN, 134, 70, 7);
    P.onPiece(shN, () => { rivets(P, [[132, 72], [146, 70], [156, 80], [150, 92]]); P.dStroke([[124, 80], [148, 86], [158, 96]], 0.7, 0.7, '#7a8396'); scratch(P, [[138, 76], [144, 84]]); });
    fist(P, st, stD, 160, 146, 42, 34, true);
  },
  back(P) {
    const st = P.mat(STEEL, { line: LN, soft: 0.6 }), stD = P.mat(STEELD, { line: LN, soft: 0.6 }), hair = P.mat(HAIR, { line: '#08070c', gloss: true }), red = P.mat(RED, { line: '#2a0808' });
    // Beine und Stiefel
    for (const [x, d] of [[44, -1], [84, 1]]) { P.begin(stD, { round: 8 }).stroke([[64 + d * 12, 92], [x, 108], [x, 114]], 11, 9).end(); P.begin(hair, { round: 5 }).poly([[x - 12, 112], [x + 12, 112], [x + 13, 124], [x - 13, 124]]).end(); }
    // linke Faust erhoben, rechte unten
    P.begin(stD, { round: 8 }).stroke([[40, 52], [22, 46], [18, 32]], 10, 10).end();
    P.begin(red, { round: 3 }).poly([[8, 30], [28, 30], [28, 35], [8, 35]]).end();
    fist(P, st, stD, 18, 18, 26, 22, false);
    P.begin(stD, { round: 8 }).stroke([[88, 54], [104, 70], [106, 80]], 10, 10).end();
    P.begin(red, { round: 3 }).poly([[96, 82], [116, 82], [116, 87], [96, 87]]).end();
    fist(P, st, stD, 106, 96, 28, 22, false);
    // breiter Rücken mit Wirbelplatten
    const back = P.begin(st, { round: 18 }).poly([[30, 50], [64, 42], [98, 50], [102, 72], [88, 100], [40, 100], [26, 72]]).end();
    metal(P, back, 40, 50, 8);
    P.onPiece(back, () => {
      for (let i = 0; i < 5; i++) { const y = 52 + i * 9; P.dPoly([[58, y], [70, y], [68, y + 6], [60, y + 6]], '#7a8396'); P.dPoly([[59, y], [69, y], [68, y + 3], [60, y + 3]], '#d4dae4'); }
      P.dStroke([[40, 60], [54, 90]], 0.7, 0.7, '#7a8396'); P.dStroke([[88, 60], [74, 90]], 0.7, 0.7, '#7a8396');
      rivets(P, [[38, 56], [90, 56], [44, 84], [84, 84]]); scratch(P, [[78, 66], [84, 74]]);
    });
    P.begin(red, { round: 5 }).poly([[38, 94], [90, 94], [88, 102], [40, 102]]).end();
    for (const d of [-1, 1]) { const sh = P.begin(st, { round: 10 }).ell(64 + d * 34, 52, 16, 13, d * 0.3).end(); P.onPiece(sh, () => rivets(P, [[64 + d * 30, 46], [64 + d * 40, 52]])); }
    // Kopf von hinten: Stachelmähne, Stirnband mit Knoten und wehenden Enden
    tail(P, red, [[68, 30], [80, 36], [90, 30], [102, 36], [112, 30]], 3.6, 2.4);
    tail(P, red, [[68, 32], [78, 44], [90, 42], [98, 52], [108, 50]], 3.4, 2.2);
    P.begin(hair, { round: 8 }).poly([[44, 40], [42, 22], [48, 26], [46, 8], [56, 18], [60, 2], [66, 16], [72, 2], [76, 18], [84, 8], [82, 26], [88, 22], [84, 42], [64, 48]]).end();
    P.begin(red, { round: 4 }).poly([[44, 26], [84, 26], [84, 33], [44, 33]]).end();
    P.begin(red, { round: 3 }).ell(66, 30, 4.5, 4.5).end();
    P.begin(hair, { round: 4 }).poly([[46, 34], [64, 34], [82, 34], [80, 44], [64, 48], [48, 44]]).end();
  }
};
