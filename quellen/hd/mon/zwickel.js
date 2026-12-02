// ZWICKEL (Nr. 35, Kampf/Wasser): Boxkrebs – rundlicher orangeroter Krebs, Stielaugen mit entschlossenen Brauen,
// zwei Scheren wie Boxhandschuhe in Deckung erhoben (mit weissen Bandagen), sechs Beinchen, gepunkteter Panzer.
'use strict';
const SHELL = ['#ffd4b4', '#f9a274', '#e8704a', '#b64634', '#7a282a'], CLAW = ['#ffb69a', '#f2785a', '#d44c3a', '#9c2e2c', '#64181e'];
const BELLY = ['#fff7ec', '#ffe6cc', '#f8cca4', '#d89c78', '#a66c52'], WRAP = ['#ffffff', '#f6f2ec', '#e4dcd0', '#b8ac9c', '#857a6c'];
const LINE = '#3a0e0c';
const sh = (R, k) => R.map((c, i) => R[Math.max(0, Math.min(4, i + k))]);
// Bein mit Gelenk: Punkte Ansatz -> Knie -> Spitze
function leg(P, m, pts, r) { P.begin(m, { round: 3, shadow: 2 }).stroke(pts.slice(0, 2), r, r * 0.8).end(); P.begin(m, { round: 3, shadow: 2 }).stroke(pts.slice(1), r * 0.8, 1).end(); }
// Boxhandschuh-Schere: Stulpe (weiss mit rotem Streifen), Faustteil, Daumen innen, Naht und Glanz. dir = Seite des Daumens (+1 rechts)
function glove(P, M, x, y, s, dir, wristTo) {
  const cuff = P.begin(M.wrap, { round: 5 }).stroke([[x, y + 20 * s], wristTo], 8.5 * s, 7 * s).end();
  P.onPiece(cuff, () => { const mx = x + (wristTo[0] - x) * 0.45, my = y + 20 * s + (wristTo[1] - y - 20 * s) * 0.45; P.dStroke([[mx - 9 * s, my], [mx + 9 * s, my]], 1.6 * s, 1.6 * s, '#d44c3a'); P.dStroke([[mx - 9 * s, my - 4 * s], [mx + 9 * s, my - 4 * s]], 0.5, 0.5, '#b8ac9c'); });
  const fist = P.begin(M.claw, { round: 15 * s }).ell(x, y, 17 * s, 18 * s).ell(x + dir * 2 * s, y + 10 * s, 14 * s, 12 * s).end();
  P.onPiece(fist, () => {
    P.dStroke([[x - 13 * s, y + 3 * s], [x - 4 * s, y + 6 * s], [x + 6 * s, y + 6 * s], [x + 13 * s, y + 2 * s]], 0.7, 0.7, '#9c2e2c');      // Naht Finger/Handfläche
    P.dEll(x - 6 * s, y - 9 * s, 6 * s, 3.5 * s, '#ff9c80', -0.4); P.dEll(x - 7 * s, y - 10 * s, 3 * s, 1.6 * s, '#ffd8c4', -0.4);
  });
  const th = P.begin(M.claw, { round: 6 * s }).ell(x + dir * 13 * s, y + 7 * s, 6 * s, 10 * s, dir * 0.35).end();
  P.onPiece(th, () => P.dEll(x + dir * 12 * s, y + 2 * s, 2 * s, 3 * s, '#ff9c80', dir * 0.35));
  return fist;
}
module.exports = {
  size: 160,
  front(P, kind) {
    const shell = P.mat(SHELL, { line: LINE }), shellD = P.mat(sh(SHELL, 1), { line: LINE }), belly = P.mat(BELLY, { line: '#5a2a1a' });
    const M = { claw: P.mat(CLAW, { line: '#34080c' }), wrap: P.mat(WRAP, { line: '#4a3a30' }) }, eyeB = P.mat(['#ffffff', '#fdfaf6', '#f2ebe4', '#cfc2b8', '#9c8c84'], { line: '#2a0c0c' });
    // Beine (hinten rechts dunkler, vorne links)
    for (const p of [[[110, 118], [134, 110], [146, 126], [152, 144]], [[108, 128], [128, 128], [138, 142], [140, 153]], [[102, 134], [116, 140], [120, 150], [120, 155]]]) leg(P, shellD, p, 5.2);
    for (const p of [[[50, 118], [26, 110], [14, 126], [8, 144]], [[52, 128], [30, 128], [22, 142], [20, 153]], [[58, 134], [44, 140], [40, 150], [40, 155]]]) leg(P, shell, p, 5.6);
    // ferner Arm + Handschuh (rechts, etwas kleiner)
    P.begin(shellD, { round: 5 }).stroke([[118, 102], [134, 88], [134, 76]], 7, 6.5).end();
    glove(P, { claw: P.mat(sh(CLAW, 1), { line: '#34080c' }), wrap: P.mat(sh(WRAP, 1), { line: '#4a3a30' }) }, 134, 36, 0.98, -1, [134, 76]);
    // Stielaugen (hinter dem Panzerrand)
    for (const [x0, y0, x1, y1] of [[68, 92, 61, 58], [94, 90, 99, 56]]) { const st = P.begin(shell, { round: 4 }).stroke([[x0, y0], [x1, y1]], 5.5, 4.5).end(); P.onPiece(st, () => { for (const t of [0.35, 0.65]) P.dStroke([[x0 + (x1 - x0) * t - 4, y0 + (y1 - y0) * t + 1], [x0 + (x1 - x0) * t + 4, y0 + (y1 - y0) * t - 1]], 0.5, 0.5, '#b64634'); }); }
    P.begin(eyeB, { round: 9 }).ell(60, 50, 12.5, 13.5).end(); P.begin(eyeB, { round: 9 }).ell(100, 48, 11.5, 12.5).end();
    // Panzer mit Randzacken, Punkten
    const body = P.begin(shell, { round: 22 }).ell(80, 114, 50, 30).end();
    P.onPiece(body, () => {
      for (const [x, y, r] of [[56, 100, 3], [108, 98, 3.5], [120, 112, 3], [44, 112, 2.5], [96, 90, 2.5], [64, 90, 2.5]]) { P.dEll(x, y, r, r * 0.75, '#f9a274'); P.dEll(x - r * 0.3, y - r * 0.25, r * 0.45, r * 0.35, '#ffd4b4'); }
      for (let i = 0; i < 4; i++) { const x = 40 + i * 4, y = 100 - i * 4; P.dPoly([[x - 2, y + 2], [x - 3, y - 2], [x + 2, y]], '#b64634'); }
    });
    P.toneShift(body, (x, y) => y > 128 || x > 122, 1);
    // heller Unterbauch
    P.begin(belly, { round: 6 }).ell(80, 138, 30, 5.5).end();
    P.onPiece(body, () => { for (const [x, y] of [[50, 92], [60, 120], [72, 124], [88, 124], [100, 120], [112, 124], [126, 104], [84, 94], [36, 110], [118, 92]]) { P.dEll(x, y, 1.3, 1.1, '#b64634'); P.dEll(x - 0.5, y - 0.6, 0.6, 0.5, '#ffd4b4'); } });
    // naher Arm + Handschuh (links, gross)
    P.begin(shell, { round: 6 }).stroke([[38, 110], [28, 96], [26, 80]], 8, 7.5).end();
    glove(P, M, 26, 38, 1.12, 1, [26, 82]);
    // Augen
    const E = [[60, 50, 9.5, 10.5, 1], [100, 48, 8.8, 9.8, -1]], L = '#2a0c0c';
    if (kind === 'b') E.forEach(([x, y, rx, ry]) => { P.dEll(x, y, rx * 1.2, ry * 1.2, '#f2885e'); P.dEll(x - rx * 0.3, y - ry * 0.4, rx * 0.6, ry * 0.4, '#f9a274'); P.eyeClosed(x, y, rx, ry, { line: L }); });
    else if (kind === 'h') { E.forEach(([x, y, rx, ry, s]) => P.eyeHurt(x, y, rx - 1.5, ry - 1.5, { side: s, line: L })); P.dEll(116, 64, 2.8, 3.8, '#8ad0ff'); P.dEll(116, 63, 1.3, 1.5, '#e8f6ff'); }
    else { E.forEach(([x, y, rx, ry]) => P.eye(x, y, rx * 0.86, ry * 0.86, '#2a4aa0', { line: L, lookX: -0.4 })); }
    // entschlossene Brauen
    P.dStroke([[48, 36], [58, 37], [69, 41]], 1.7, 1.3, L); P.dStroke([[90, 40], [100, 35], [109, 34]], 1.6, 1.2, L);
    // Mund: entschlossenes Grinsen mit Zähnchen
    if (kind === 'h') { P.dEll(80, 108, 7, 5.5, '#3a0e0c'); P.dEll(80, 110, 4.5, 2.6, '#f07a8a'); }
    else { P.dPoly([[66, 103], [94, 102], [90, 110], [70, 110]], '#3a0e0c'); P.dPoly([[68, 103.5], [92, 102.5], [90, 106], [70, 106.5]], '#ffffff'); for (const x of [74, 80, 86]) P.dStroke([[x, 103], [x, 106]], 0.4, 0.4, '#cfc2b8'); P.dEll(80, 109, 5, 1.4, '#e06a7a'); }
    P.dEll(52, 112, 5, 2.6, '#f08a7a'); P.dEll(108, 110, 5, 2.6, '#f08a7a');
  },
  back(P) {
    const shell = P.mat(SHELL, { line: LINE }), shellD = P.mat(sh(SHELL, 1), { line: LINE });
    const M = { claw: P.mat(CLAW, { line: '#34080c' }), wrap: P.mat(WRAP, { line: '#4a3a30' }) }, eyeB = P.mat(sh(SHELL, 0), { line: LINE });
    for (const p of [[[38, 96], [18, 90], [8, 106], [4, 120]], [[40, 104], [22, 106], [16, 118], [14, 124]], [[46, 110], [34, 114], [30, 122], [30, 125]]]) leg(P, shellD, p, 4.5);
    for (const p of [[[90, 96], [110, 90], [120, 106], [124, 120]], [[88, 104], [106, 106], [112, 118], [114, 124]], [[82, 110], [94, 114], [98, 122], [98, 125]]]) leg(P, shellD, p, 4.5);
    // Stielaugen von hinten
    for (const [x0, y0, x1, y1] of [[54, 72, 50, 52], [74, 72, 78, 52]]) P.begin(shell, { round: 3 }).stroke([[x0, y0], [x1, y1]], 4, 3.5).end();
    P.begin(eyeB, { round: 7 }).ell(50, 48, 9, 9).end(); P.begin(eyeB, { round: 7 }).ell(78, 48, 9, 9).end();
    // Arme und Handschuhe erhoben
    P.begin(shell, { round: 5 }).stroke([[34, 88], [20, 76], [18, 62]], 6, 5.5).end(); P.begin(shell, { round: 5 }).stroke([[94, 88], [108, 76], [110, 62]], 6, 5.5).end();
    glove(P, M, 20, 30, 0.9, -1, [18, 64]); glove(P, M, 108, 30, 0.9, 1, [110, 64]);
    // Panzer von hinten/oben: Mittelfurche, Höcker, Punkte
    const body = P.begin(shell, { round: 22 }).ell(64, 92, 42, 26).end();
    P.onPiece(body, () => {
      P.dStroke([[64, 70], [64, 116]], 0.8, 0.8, '#b64634'); P.dStroke([[40, 84], [52, 90], [54, 104]], 0.7, 0.7, '#b64634'); P.dStroke([[88, 84], [76, 90], [74, 104]], 0.7, 0.7, '#b64634');
      for (const [x, y, r] of [[52, 78, 4], [76, 78, 4], [44, 98, 3], [84, 98, 3], [64, 96, 3.5], [64, 82, 2.5]]) { P.dEll(x, y, r, r * 0.75, '#f9a274'); P.dEll(x - r * 0.3, y - r * 0.25, r * 0.45, r * 0.35, '#ffd4b4'); }
    });
    P.toneShift(body, (x, y) => y > 106, 1);
  }
};
