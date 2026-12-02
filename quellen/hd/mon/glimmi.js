// GLIMMI (Nr. 30, Glitzer): Glitzerfee – ein rosa Tropfenwesen mit geschwungener Spitze und Sternchen daran, übersät mit
// Glitzerpunkten, heller Bauch, schillernde Feenflügelchen, winkt mit einem Ärmchen, hält im anderen einen Sternstab.
// Funkelnde Sterne rundherum.
'use strict';
const SKIN = ['#ffe8f8', '#f6acde', '#e47cc8', '#b4569e', '#7a3478'];
const BELLY = ['#ffffff', '#fff4fc', '#fcdcf2', '#e4b0d8', '#b880b0'];
const WING = ['#ffffff', '#eef8ff', '#d4e8fc', '#b0c8f0', '#8a9ad8'];
const GOLD = ['#fffbe0', '#ffe98a', '#f8c844', '#d0962a', '#946018'];
// vierzackiger Funkelstern
function spark(P, x, y, r, col) {
  P.dPoly([[x, y - r], [x + r * 0.28, y - r * 0.28], [x + r, y], [x + r * 0.28, y + r * 0.28], [x, y + r], [x - r * 0.28, y + r * 0.28], [x - r, y], [x - r * 0.28, y - r * 0.28]], col);
  P.dEll(x, y, Math.max(0.8, r * 0.22), Math.max(0.8, r * 0.22), '#ffffff');
}
function glitter(P, id, box, n, seed) {
  let sd = seed; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  const cols = ['#ffffff', '#fff2a0', '#c8f4ff', '#ffffff', '#e8c0ff'];
  P.onPiece(id, () => { for (let i = 0; i < n; i++) { const x = box[0] + rnd() * (box[2] - box[0]), y = box[1] + rnd() * (box[3] - box[1]), c = cols[i % cols.length]; P.px(x, y, c); if (i % 5 === 0) { P.px(x + 1, y, c); P.px(x - 1, y, c); P.px(x, y + 1, c); P.px(x, y - 1, c); } } });
}
function star(P, m, x, y, r, rot) {
  const pts = []; for (let i = 0; i < 10; i++) { const a = rot + i * Math.PI / 5 - Math.PI / 2, rr = i % 2 ? r * 0.45 : r; pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]); }
  return P.begin(m, { round: r * 0.5, shadow: 2 }).poly(pts).end();
}
// Feenflügel: länglich-runde, schillernde Form mit Adern
function wing(P, m, base, tip, w) {
  const dx = tip[0] - base[0], dy = tip[1] - base[1], l = Math.hypot(dx, dy), an = Math.atan2(dy, dx), nx = -dy / l, ny = dx / l;
  const id = P.begin(m, { round: 6, shadow: 2 }).ell(base[0] + dx * 0.52, base[1] + dy * 0.52, l * 0.54, w * 0.62, an).ell(base[0] + dx * 0.72 + nx * w * 0.12, base[1] + dy * 0.72 + ny * w * 0.12, l * 0.3, w * 0.55, an).end();
  P.onPiece(id, () => {
    P.dStroke([base, [base[0] + dx * 0.92, base[1] + dy * 0.92]], 0.5, 0.35, '#9ab0e4');
    for (const f of [0.35, 0.6]) for (const s of [1, -1]) P.dStroke([[base[0] + dx * f, base[1] + dy * f], [base[0] + dx * (f + 0.25) + nx * w * 0.45 * s, base[1] + dy * (f + 0.25) + ny * w * 0.45 * s]], 0.4, 0.3, '#b0c4ec');
    P.dEll(base[0] + dx * 0.7 + nx * w * 0.2, base[1] + dy * 0.7 + ny * w * 0.2, w * 0.16, w * 0.12, '#fce4f8');
    P.dEll(base[0] + dx * 0.5 - nx * w * 0.2, base[1] + dy * 0.5 - ny * w * 0.2, w * 0.12, w * 0.1, '#dcf8f4');
  });
}
module.exports = {
  size: 160,
  front(P, kind) {
    const skin = P.mat(SKIN, { line: '#4a1846' }), belly = P.mat(BELLY, { line: '#8a4a8e', soft: 0.45 }), wingM = P.mat(WING, { line: '#4a5aa0', soft: 0.4 });
    const foot = P.mat(SKIN.map((c, i) => SKIN[Math.min(4, i + 1)]), { line: '#3a1238' }), gold = P.mat(GOLD, { line: '#5a3608', gloss: true });
    // Funkeln im Hintergrund
    for (const [x, y, r, c] of [[18, 30, 6, '#fff09a'], [142, 26, 5, '#f8c6ea'], [12, 112, 4, '#c8f4ff'], [150, 140, 4.5, '#fff09a'], [36, 8, 3, '#e8c0ff'], [140, 92, 3, '#c8f4ff']]) spark(P, x, y, r, c);
    // Flügel (hinten)
    wing(P, wingM, [100, 84], [150, 46], 15); wing(P, wingM, [104, 100], [146, 118], 10);
    wing(P, wingM, [58, 82], [20, 52], 12);
    // Füsse
    P.begin(foot, { round: 6 }).ell(60, 146, 13, 7).end(); P.begin(foot, { round: 6 }).ell(98, 146, 13, 7).end();
    // Arm rechts (unten) mit Sternstab
    P.begin(skin, { round: 5 }).stroke([[110, 112], [122, 120], [128, 118]], 6, 5).end();
    P.begin(gold, { round: 1.5 }).stroke([[128, 124], [136, 96]], 1.6, 1.4).end();
    const st = star(P, gold, 138, 90, 10, 0.2);
    P.onPiece(st, () => P.dEll(136, 88, 2, 1.6, '#ffffff'));
    P.begin(skin, { round: 5 }).ell(130, 118, 6.5, 6).end();
    // Körper: Tropfen mit geschwungener Spitze
    const body = P.begin(skin, { round: 30 }).ell(78, 106, 42, 40).poly([[42, 86], [58, 54], [74, 32], [86, 18], [92, 12], [94, 22], [98, 44], [112, 76], [116, 92]]).end();
    glitter(P, body, [36, 12, 122, 146], 120, 7);
    P.onPiece(body, () => { P.dStroke([[56, 74], [66, 52], [78, 34]], 2.2, 1.2, '#ffe8f8'); P.dStroke([[58, 70], [67, 52], [76, 38]], 0.9, 0.5, '#ffffff'); });
    P.toneShift(body, (x, y) => y > 132 && x > 70, 1);
    // Bauch
    const bl = P.begin(belly, { round: 16 }).ell(76, 122, 28, 20).end();
    glitter(P, bl, [48, 102, 104, 142], 25, 13);
    // Sternchen an der Spitze
    const ts = star(P, gold, 93, 11, 8, -0.15);
    P.onPiece(ts, () => P.dEll(91.5, 9.5, 1.6, 1.3, '#ffffff'));
    // Arm links (winkend, erhoben)
    P.begin(skin, { round: 5 }).stroke([[46, 100], [34, 88], [28, 74]], 6.5, 5.5).end();
    P.begin(skin, { round: 5 }).ell(27, 70, 7, 7.5).end();
    P.dStroke([[22, 62], [18, 58]], 0.6, 0.6, '#c470b8'); P.dStroke([[30, 60], [31, 55]], 0.6, 0.6, '#c470b8');
    // Gesicht
    const L = '#3a1238';
    if (kind === 'b') { P.eyeClosed(62, 92, 10, 11, { line: L }); P.eyeClosed(94, 90, 9, 10.5, { line: L }); }
    else if (kind === 'h') { P.eyeHurt(62, 92, 9, 10, { side: 1, line: L }); P.eyeHurt(94, 90, 8, 9.5, { side: -1, line: L }); }
    else {
      P.eye(62, 92, 10, 12, '#9a4ad8', { line: L, lookX: -0.4 }); P.eye(94, 90, 9, 11.5, '#9a4ad8', { line: L, lookX: -0.4 });
      for (const [x, y] of [[66, 96], [97.5, 94]]) { P.px(x, y, '#ffffff'); P.px(x + 1, y, '#ffffff'); P.px(x - 1, y, '#ffffff'); P.px(x, y + 1, '#ffffff'); P.px(x, y - 1, '#ffffff'); }
      P.dStroke([[50, 80], [54, 77]], 0.7, 0.7, L); P.dStroke([[104, 78], [107, 81]], 0.7, 0.7, L);    // Wimpern
    }
    P.dEll(47, 106, 6, 3.5, '#ff6aa8'); P.dEll(109, 104, 5.5, 3.2, '#ff6aa8');
    if (kind === 'h') { P.dEll(78, 112, 6, 5, '#4a1030'); P.dEll(78, 114, 4, 2.4, '#ff7a98'); P.dEll(116, 68, 3, 4, '#7ab8ff'); P.dEll(116, 66.5, 1.4, 1.4, '#e8f4ff'); }
    else { P.dPoly([[68, 106], [88, 105], [84, 112], [78, 114], [72, 112]], L); P.dEll(78, 111.5, 4, 2, '#ff6a90'); P.dStroke([[69, 106], [87, 105]], 0.5, 0.5, L); }
  },
  back(P) {
    const skin = P.mat(SKIN, { line: '#4a1846' }), wingM = P.mat(WING, { line: '#4a5aa0', soft: 0.4 });
    const foot = P.mat(SKIN.map((c, i) => SKIN[Math.min(4, i + 1)]), { line: '#3a1238' }), gold = P.mat(GOLD, { line: '#5a3608', gloss: true });
    for (const [x, y, r, c] of [[14, 20, 5, '#fff09a'], [116, 16, 4.5, '#f8c6ea'], [10, 96, 3.5, '#c8f4ff'], [120, 104, 4, '#fff09a']]) spark(P, x, y, r, c);
    P.begin(foot, { round: 5 }).ell(44, 118, 11, 6).end(); P.begin(foot, { round: 5 }).ell(84, 118, 11, 6).end();
    P.begin(skin, { round: 4 }).stroke([[30, 84], [18, 70], [14, 58]], 5.5, 4.5).end(); P.begin(skin, { round: 4 }).ell(13, 55, 6, 6).end();
    P.begin(skin, { round: 4 }).stroke([[98, 86], [110, 96], [116, 96]], 5, 4.4).end(); P.begin(skin, { round: 4 }).ell(118, 95, 5.5, 5).end();
    const body = P.begin(skin, { round: 26 }).ell(64, 84, 36, 34).poly([[32, 68], [46, 42], [58, 24], [66, 12], [70, 8], [72, 16], [76, 36], [90, 62], [98, 78]]).end();
    glitter(P, body, [28, 6, 100, 118], 110, 21);
    P.toneShift(body, (x, y) => y > 106, 1);
    // Flügel auf dem Rücken (gut sichtbar)
    wing(P, wingM, [58, 70], [18, 34], 14); wing(P, wingM, [70, 70], [112, 36], 14);
    wing(P, wingM, [58, 80], [26, 98], 9); wing(P, wingM, [70, 80], [102, 98], 9);
    const ts = star(P, gold, 70, 9, 7, 0.1); P.onPiece(ts, () => P.dEll(69, 7.5, 1.4, 1.1, '#ffffff'));
  }
};
