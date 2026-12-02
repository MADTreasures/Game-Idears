// BOHROX (Nr. 54, Stahl/Boden): Bohrkäfer – gepanzerter Stahlkäfer mit grossem Gewindebohrer als Nase (Messingring
// wie Schraubis Unterlegscheibe), Grubenhelm mit Lampe, Panzerplatten mit Kreuzschlitz-Nieten, Erdkrümel, sechs Beine.
'use strict';
const STEEL = ['#ffffff', '#d2dce8', '#9aa8bc', '#64728a', '#3a4458'], SHELL = ['#e8eef6', '#a8b6ca', '#7a8aa4', '#4e5c78', '#2e3850'];
const BRONZE = ['#f8d8b0', '#d09a64', '#a46a3c', '#74462a', '#4a2a18'], DARK = ['#8a8e9c', '#5e6272', '#444858', '#2e3140', '#1c1e2a'];
const BRASS = ['#fff2c4', '#f2cf74', '#cc9c42', '#8e6426', '#5c3c12'], LAMP = ['#ffffff', '#fffbd8', '#ffe880', '#f4c040', '#c08a20'];
const L = '#141824';
// Bohrer: Kegel von B (Basis, halbe Breite W) zur Spitze T, mit schrägen Gewindegängen als eigene Teile
function drill(P, B, T, W, steel, core, k) {
  const ax = T[0] - B[0], ay = T[1] - B[1], len = Math.hypot(ax, ay), ux = ax / len, uy = ay / len, nx = -uy, ny = ux;
  P.begin(core, { round: 6 * k }).poly([[B[0] + nx * W, B[1] + ny * W], T, [B[0] - nx * W, B[1] - ny * W]]).end();
  const n = Math.floor(len / (6.5 * k));
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) * 6.5 * k / len, w = W * (1 - t) - 0.6 * k; if (w < 2.4 * k) break;
    const cx = B[0] + ax * t, cy = B[1] + ay * t, sl = 3.4 * k;
    P.begin(steel, { round: 2.4 * k, shadow: 2 }).stroke([[cx + nx * w - ux * sl, cy + ny * w - uy * sl], [cx + ux * 0.4, cy + uy * 0.4], [cx - nx * w + ux * sl, cy - ny * w + uy * sl]], 2.3 * k, 1.6 * k).end();
  }
  P.begin(steel, { round: 2, noShadow: true }).ell(T[0] - ux * 2.5 * k, T[1] - uy * 2.5 * k, 2.6 * k, 2.6 * k).end();
}
// Kreuzschlitz-Niete
function rivet(P, m, x, y, r) { P.begin(m, { round: r, noShadow: true }).ell(x, y, r, r).end(); P.dStroke([[x - r * 0.55, y], [x + r * 0.55, y]], 0.4, 0.4, '#2a303e'); P.dStroke([[x, y - r * 0.55], [x, y + r * 0.55]], 0.4, 0.4, '#2a303e'); }
function leg(P, m, pts, r, j) { P.begin(m, { round: 3 }).stroke(pts.slice(0, 2), r, r * 0.85).end(); P.begin(m, { round: 3 }).stroke(pts.slice(1), r * 0.85, r * 0.6).end(); if (j) P.begin(j, { round: 3, noShadow: true }).ell(pts[1][0], pts[1][1], r * 0.95, r * 0.95).end(); const e = pts[pts.length - 1]; P.begin(m, { round: 2, noShadow: true }).poly([[e[0] - r * 1.6, e[1] + 1], [e[0] - r * 0.4, e[1] - 2], [e[0] + r * 1.4, e[1] + 1], [e[0] + r * 0.2, e[1] + 2.5]]).end(); }
module.exports = {
  size: 160,
  front(P, kind) {
    const steel = P.mat(STEEL, { line: '#161a26', gloss: true, soft: 0.7 }), shell = P.mat(SHELL, { line: '#121626', gloss: true, soft: 0.75 }), bronze = P.mat(BRONZE, { line: '#2a160a', gloss: true });
    const dark = P.mat(DARK, { line: '#0e0f16', gloss: true }), brass = P.mat(BRASS, { line: '#3a2208', gloss: true }), lamp = P.mat(LAMP, { line: '#5a3a08', gloss: true, soft: 0.4 });
    const core = P.mat(['#c4cede', '#8a98ae', '#66748c', '#46526a', '#2c3448'], { line: '#121626', gloss: true });
    // ferne Beine (dunkel, hinten)
    leg(P, dark, [[112, 116], [130, 130], [136, 150]], 4.4);
    leg(P, dark, [[80, 118], [92, 134], [96, 150]], 4.2);
    // Unterleib (Bronze)
    P.begin(bronze, { round: 10 }).ell(96, 116, 42, 18).end();
    // Panzer (Flügeldecken) mit Mittelnaht, Querband und Nieten
    const sh = P.begin(shell, { round: 34 }).ell(106, 80, 46, 48).end();
    P.onPiece(sh, () => {
      P.dStroke([[96, 34], [102, 60], [104, 90], [100, 124]], 1.2, 1.2, '#2e3850'); P.dStroke([[97.6, 34], [103.6, 60], [105.6, 90], [101.6, 124]], 0.5, 0.5, '#c8d4e4');
      P.dStroke([[64, 82], [90, 88], [120, 88], [150, 80]], 3.4, 3.4, '#74462a'); P.dStroke([[64, 81], [90, 87], [120, 87], [150, 79]], 2.2, 2.2, '#a46a3c'); P.dStroke([[66, 79.6], [90, 85.6], [120, 85.6], [148, 78]], 0.5, 0.5, '#e8b888');
      for (const p of [[[124, 44], [134, 52]], [[132, 104], [140, 98]], [[82, 104], [86, 112]], [[116, 64], [120, 66]]]) { P.dStroke(p, 0.5, 0.4, '#4e5c78'); P.dStroke(p.map(q => [q[0] + 0.8, q[1] + 0.8]), 0.4, 0.3, '#e8eef6'); }
      P.dStroke([[78, 50], [90, 38], [104, 33]], 1.8, 1, '#ffffff');
      // Erdkrümel und Kratzspuren vom Graben
      for (const [x, y, r] of [[132, 116, 2.2], [126, 120, 1.6], [140, 110, 1.4], [116, 122, 1.8]]) { P.dEll(x, y, r, r * 0.8, '#7a5236'); P.dEll(x - 0.4, y - 0.4, r * 0.5, r * 0.4, '#a87a52'); }
    });
    for (const [x, y] of [[74, 76], [92, 90], [114, 90], [136, 86], [112, 50], [130, 64], [86, 58], [120, 108], [82, 108]]) rivet(P, steel, x, y, 3.2);
    // nahe Beine
    const legM = P.mat(['#b4bccc', '#7c8698', '#5a6274', '#3c4252', '#24283a'], { line: '#0e1018', gloss: true });
    leg(P, legM, [[118, 118], [138, 128], [144, 150]], 6, bronze);
    leg(P, legM, [[90, 122], [104, 136], [106, 151]], 6, bronze);
    leg(P, legM, [[62, 114], [56, 132], [50, 151]], 6.2, bronze);
    // Fühler
    P.begin(dark, { round: 2 }).stroke([[64, 60], [70, 42], [82, 32]], 1.8, 1.4).end(); P.begin(steel, { round: 3, noShadow: true }).ell(83, 31, 3.6, 3.4).end();
    P.begin(dark, { round: 2 }).stroke([[50, 62], [46, 44], [36, 34]], 1.8, 1.4).end(); P.begin(steel, { round: 3, noShadow: true }).ell(35, 33, 3.6, 3.4).end();
    // Kopf
    const head = P.begin(steel, { round: 20 }).ell(60, 88, 32, 28).end();
    P.toneShift(head, (x, y) => y > 106, 1);
    // Bohrer mit Messingring
    drill(P, [36, 106], [3, 140], 17, steel, core, 1);
    P.begin(brass, { round: 3 }).ell(39, 103, 4.5, 18, -0.75).end();
    P.dStroke([[28, 93], [48, 112]], 0.5, 0.5, '#fff2c4');
    // Grubenhelm mit Krempe und Lampe
    const helm = P.begin(bronze, { round: 16 }).ell(60, 74, 31, 18).poly([[20, 74], [100, 74], [100, 100], [20, 100]], true).end();
    P.begin(bronze, { round: 4 }).ell(58, 76, 36, 5.5, -0.06).end();
    P.onPiece(helm, () => { P.dStroke([[60, 57], [60, 73]], 1.4, 1.4, '#74462a'); P.dStroke([[59, 57], [59, 73]], 0.5, 0.5, '#e8b888'); P.dStroke([[40, 66], [48, 60]], 1, 0.7, '#f8d8b0'); });
    P.begin(dark, { round: 4 }).ell(42, 66, 7.5, 7).end();
    P.begin(lamp, { round: 5 }).ell(41, 66, 5.4, 5.4).end();
    P.dEll(39.5, 64.5, 1.6, 1.6, '#ffffff');
    for (const [a, b] of [[[33, 62], [26, 58]], [[33, 67], [25, 67]], [[34, 71], [27, 75]]]) P.dStroke([a, b], 0.6, 0.4, '#ffe880');
    // Augen unter der Krempe (entschlossen)
    if (kind === 'b') { P.eyeClosed(50, 90, 7, 7, { line: L }); P.eyeClosed(74, 88, 6, 7, { line: L }); }
    else if (kind === 'h') { P.eyeHurt(50, 90, 6, 7, { side: 1, line: L }); P.eyeHurt(74, 88, 6, 7, { side: -1, line: L }); }
    else {
      P.eye(50, 90, 7, 8, '#e07a1a', { line: L, lookX: -0.6 }); P.eye(74, 88, 6, 8, '#e07a1a', { line: L, lookX: -0.6 });
    }
    P.dStroke([[42, 82], [50, 82], [57, 85]], 1.4, 1, L); P.dStroke([[68, 82], [75, 80], [81, 81]], 1.3, 0.9, L);
    if (kind === 'h') { P.dEll(66, 104, 5, 4, L); P.dEll(66, 105.5, 3, 1.8, '#e8607a'); P.dEll(92, 60, 3.2, 4.2, '#7ab8ff'); P.dEll(92, 57, 1.5, 1.5, '#e8f4ff'); P.dPoly([[89, 58], [92, 51], [95, 58]], '#7ab8ff'); }
    else { P.dStroke([[58, 104], [64, 106], [72, 104]], 1, 1, L); P.dPoly([[60, 104.5], [63, 104.8], [61.5, 107.5]], '#ffffff'); }
    // Steinsplitter um die Bohrspitze
    for (const [x, y, r] of [[10, 112, 2.6], [16, 144, 2.2], [4, 104, 1.6], [22, 150, 1.6]]) { P.dPoly([[x - r, y], [x, y - r], [x + r, y + r * 0.3], [x - r * 0.2, y + r]], '#8a6a4e'); P.px(x - r * 0.3, y - r * 0.3, '#c8a882'); }
  },
  back(P) {
    const steel = P.mat(STEEL, { line: '#161a26', gloss: true, soft: 0.7 }), shell = P.mat(SHELL, { line: '#121626', gloss: true, soft: 0.75 }), bronze = P.mat(BRONZE, { line: '#2a160a', gloss: true });
    const dark = P.mat(DARK, { line: '#0e0f16', gloss: true }), brass = P.mat(BRASS, { line: '#3a2208', gloss: true }), lamp = P.mat(LAMP, { line: '#5a3a08', gloss: true, soft: 0.4 });
    const core = P.mat(['#c4cede', '#8a98ae', '#66748c', '#46526a', '#2c3448'], { line: '#121626', gloss: true });
    // Bohrer ragt vorn (oben) heraus
    drill(P, [72, 32], [98, 4], 13, steel, core, 0.85);
    P.begin(brass, { round: 3 }).ell(72, 33, 4.5, 13, -0.82).end();
    P.begin(dark, { round: 2 }).stroke([[52, 30], [44, 16], [36, 10]], 1.5, 1.2).end(); P.begin(steel, { round: 2, noShadow: true }).ell(35, 9, 3, 3).end();
    P.begin(bronze, { round: 12 }).ell(64, 34, 22, 12).poly([[30, 36], [100, 36], [100, 60], [30, 60]], true).end();
    const legM = P.mat(['#b4bccc', '#7c8698', '#5a6274', '#3c4252', '#24283a'], { line: '#0e1018', gloss: true });
    for (const [pts, r] of [[[[30, 74], [14, 84], [10, 104]], 5], [[[98, 74], [114, 84], [118, 104]], 5], [[[32, 98], [20, 108], [18, 122]], 5.2], [[[96, 98], [108, 108], [110, 122]], 5.2]]) leg(P, legM, pts, r, bronze);
    const sh = P.begin(shell, { round: 30 }).ell(64, 76, 44, 44).end();
    P.onPiece(sh, () => {
      P.dStroke([[64, 32], [64, 120]], 1.2, 1.2, '#2e3850'); P.dStroke([[65.4, 32], [65.4, 120]], 0.5, 0.5, '#c8d4e4');
      P.dStroke([[20, 76], [42, 80], [86, 80], [108, 76]], 3, 3, '#74462a'); P.dStroke([[20, 75], [42, 79], [86, 79], [108, 75]], 2, 2, '#a46a3c'); P.dStroke([[22, 73.6], [42, 77.6], [86, 77.6], [106, 73.6]], 0.5, 0.5, '#e8b888');
      P.dStroke([[34, 54], [44, 42], [56, 36]], 1.6, 0.9, '#ffffff');
      for (const p of [[[84, 50], [92, 56]], [[40, 100], [46, 104]], [[80, 104], [88, 98]]]) P.dStroke(p, 0.5, 0.4, '#4e5c78');
      for (const [x, y, r] of [[88, 110, 2], [82, 114, 1.5], [44, 112, 1.6]]) P.dEll(x, y, r, r * 0.8, '#7a5236');
    });
    for (const [x, y] of [[40, 80], [56, 82], [72, 82], [88, 80], [44, 54], [84, 54], [50, 104], [78, 104]]) rivet(P, steel, x, y, 2.4);
  }
};
