// GENIUX (Nr. 43, Psycho): Superhirn – riesiges, knisterndes Gehirn, darunter ein kleines kluges Gesicht mit runder Brille,
// kurzer Körper mit Ärmchen (Zeigefinger erhoben: "Eigentlich …") und Füsschen. Entwicklung von Hirnix (gleiche Farben, grösser).
'use strict';
const BRAIN = ['#ffe8f4', '#f8b0d2', '#e886b8', '#c05a92', '#8a3a6e'], FACE = ['#fff0fa', '#f8d4ea', '#f0b8da', '#cc88b4', '#9a5e8c'];
const LIMB = ['#fbe0f0', '#f2b2d4', '#de8abb', '#b46294', '#844070'];
// Rampe um k Stufen verschieben (k > 0 dunkler)
const sh = (R, k) => R.map((c, i) => R[Math.max(0, Math.min(4, i + k))]);
// Hirnhälfte: gewellte Grundform (Ellipse mit Bogenrand) + Labyrinth aus kleinen U-Bögen ("Windungen"), jeder ein eigenes Teil.
// Windungen oben links heller, unten rechts dunkler -> die ganze Hälfte wirkt wie eine Kugel. R = Farbrampe, k = Grundverschiebung
function lobe(P, R, line, cx, cy, rx, ry, sp, r, seed, k) {
  let s = seed; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  P.begin(P.mat(sh(R, k), { line })).ell(cx, cy, rx * 0.9, ry * 0.9);
  for (let a = 0; a < Math.PI * 2; a += Math.PI / 11) P.ell(cx + Math.cos(a) * rx * 0.88, cy + Math.sin(a) * ry * 0.88, r * 2.1, r * 2.1);
  P.end();
  const M = [-1, 0, 1].map(d => P.mat(sh(R, k + d), { line, soft: 0.6 }));
  const inside = (x, y, q) => ((x - cx) / (rx * q)) ** 2 + ((y - cy) / (ry * q)) ** 2 <= 1;
  const clamp = (x, y) => { const q = 0.86, dx = (x - cx) / (rx * q), dy = (y - cy) / (ry * q), d = Math.hypot(dx, dy); return d <= 1 ? [x, y] : [cx + dx / d * rx * q, cy + dy / d * ry * q]; };
  const list = [];
  for (let row = 0, y = cy - ry; y <= cy + ry; y += sp * 0.8, row++) for (let x = cx - rx + (row % 2) * sp * 0.5; x <= cx + rx; x += sp) {
    const jx = x + (rnd() - 0.5) * sp * 0.3, jy = y + (rnd() - 0.5) * sp * 0.3; if (!inside(jx, jy, 0.95)) continue;
    const a0 = Math.floor(rnd() * 4) * Math.PI / 2 + (rnd() - 0.5) * 0.6, w = sp * (0.3 + rnd() * 0.1), leg = sp * (0.2 + rnd() * 0.25), pts = [];
    const ex = Math.cos(a0 + Math.PI / 2), ey = Math.sin(a0 + Math.PI / 2);
    pts.push([jx + Math.cos(a0) * w - ex * leg, jy + Math.sin(a0) * w - ey * leg]);
    for (let t = 0; t <= Math.PI + 0.01; t += Math.PI / 6) pts.push([jx + Math.cos(a0 + t) * w, jy + Math.sin(a0 + t) * w]);
    pts.push([jx + Math.cos(a0 + Math.PI) * w - ex * leg, jy + Math.sin(a0 + Math.PI) * w - ey * leg]);
    list.push({ pts: pts.map(p => clamp(p[0], p[1])), x: jx, y: jy });
  }
  list.sort((a, b) => a.y - b.y);
  for (const g of list) { const d = Math.hypot((g.x - cx + rx * 0.3) / rx, (g.y - cy + ry * 0.35) / ry); P.begin(M[d < 0.5 ? 0 : d > 0.95 ? 2 : 1], { round: r * 0.95, shadow: 2 }).stroke(g.pts, r, r).end(); }
}
function sparkle(P, x, y, s, c1, c2) { P.dStroke([[x - s, y], [x + s, y]], 0.6, 0.6, c2); P.dStroke([[x, y - s], [x, y + s]], 0.6, 0.6, c2); P.dEll(x, y, 1.4, 1.4, c1); }
// Psycho-Blitz: kleiner gezackter Blitz als glänzendes Teil (x, y = obere Spitze, s = Grösse, d = Richtung)
function zap(P, x, y, s, d) {
  const m = P.mat(['#ffffff', '#f4e6ff', '#d4acff', '#a070e8', '#6a40b8'], { line: '#3a1a7a', gloss: true, soft: 0.45 });
  const q = pts => pts.map(([a, b]) => [x + a * s * d, y + b * s]);
  P.begin(m, { round: 2, noShadow: true }).poly(q([[0, 0], [5, 0], [3, 7], [7, 7], [-1, 20], [1, 10], [-3, 10]])).end();
}
module.exports = {
  size: 160,
  front(P, kind) {
    const L = '#4a1638', face = P.mat(FACE, { line: L }), limb = P.mat(LIMB, { line: L }), limbD = P.mat(sh(LIMB, 1), { line: '#3a0e2c' });
    const glass = P.mat(['#fff6d8', '#ffe08a', '#e8b440', '#b07a1c', '#704a10'], { line: '#4a2a08', gloss: true });
    // hinteres Ärmchen (in die Hüfte gestemmt) und Beine
    P.begin(limbD, { round: 4 }).stroke([[98, 128], [112, 132], [110, 142]], 4.6, 3.6).end();
    P.begin(limbD, { round: 4 }).stroke([[90, 140], [94, 148]], 5, 4.5).end(); P.begin(limbD, { round: 4 }).ell(98, 150, 9, 4.5).end();
    // Körper
    const body = P.begin(face, { round: 14 }).ell(80, 134, 20, 16).end();
    P.onPiece(body, () => P.dEll(78, 138, 10, 8, '#fae2f2'));
    P.begin(limb, { round: 4 }).stroke([[70, 142], [66, 149]], 5.2, 4.6).end(); P.begin(limb, { round: 4 }).ell(62, 151, 9.5, 4.8).end();
    // Kopf unter dem Hirn
    const head = P.begin(face, { round: 20 }).ell(80, 108, 36, 24).end();
    // Hirn: riesig, zwei Hälften
    lobe(P, BRAIN, '#561a40', 56, 54, 43, 41, 16, 5, 17, 1);
    lobe(P, BRAIN, '#661e4c', 104, 54, 46, 41, 17, 5.4, 41, 0);
    P.toneShift(head, (x, y) => y < 98, 1);
    // vorderes Ärmchen mit erhobenem Zeigefinger
    P.begin(limb, { round: 4 }).stroke([[64, 128], [48, 128], [40, 116]], 4.8, 4).end();
    P.begin(limb, { round: 4 }).ell(39, 113, 5.5, 5).stroke([[38, 110], [37, 100]], 2.2, 2).end();
    // Wangen
    P.onPiece(head, () => { P.dEll(52, 118, 6, 3, '#f08cb8'); P.dEll(108, 116, 6, 3, '#f08cb8'); });
    // Augen (klug, halb gesenkte Lider) hinter der Brille
    const E = [[64, 108, 8, 8.5], [96, 106, 7.5, 8]];
    if (kind === 'b') E.forEach(([x, y, rx, ry]) => P.eyeClosed(x, y, rx, ry, { line: L }));
    else if (kind === 'h') E.forEach(([x, y, rx, ry], i) => P.eyeHurt(x, y, rx - 1, ry - 1, { side: i ? -1 : 1, line: L }));
    else E.forEach(([x, y, rx, ry]) => { P.eye(x, y, rx, ry, '#7a3ac8', { line: L, lookX: -0.4, lookY: 0.2 }); P.dPoly([[x - rx - 2, y - ry - 2], [x + rx + 2, y - ry - 2], [x + rx + 2, y - ry * 0.25], [x - rx - 2, y - ry * 0.05]], '#f8d4ea'); P.dStroke([[x - rx - 1, y - ry * 0.05], [x + rx + 1, y - ry * 0.25]], 1, 1, L); });
    // runde Brille: goldener Rahmen, Glanzstriche, Steg und Bügel
    for (const [x, y, rx, ry] of E) {
      for (let a = 0; a < Math.PI * 2; a += 0.05) { const px = x + Math.cos(a) * (rx + 4.5), py = y + Math.sin(a) * (ry + 4.5); P.dEll(px, py, 1.5, 1.5, a > 3.3 && a < 5.6 ? '#ffe08a' : '#b07a1c'); }
      for (let a = 0; a < Math.PI * 2; a += 0.05) P.px(x + Math.cos(a) * (rx + 6.2), y + Math.sin(a) * (ry + 6.2), '#4a2a08');
      P.dStroke([[x - rx * 0.6, y + ry * 0.2], [x - rx * 0.1, y - ry * 0.5]], 0.7, 0.7, '#ffffff');
    }
    P.dStroke([[76, 104], [80, 102], [84, 104]], 1.3, 1.3, '#b07a1c'); P.dStroke([[110, 104], [116, 102]], 1.3, 1.3, '#b07a1c');
    // Mund
    if (kind === 'h') { P.dEll(82, 124, 6, 4.5, '#3a0e24'); P.dEll(82, 126, 3.6, 2, '#f07a9a'); P.dEll(124, 98, 2.6, 3.6, '#8ad0ff'); P.dEll(124, 97, 1.2, 1.4, '#e8f6ff'); }
    else { P.dStroke([[74, 123], [80, 125], [88, 122], [91, 119]], 1, 1, '#3a0e24'); }
    // knisternde Psycho-Energie
    zap(P, 10, 3, 1.1, 1); zap(P, 150, 4, 1, -1); zap(P, 4, 104, 0.7, 1);
    for (const [x, y] of [[20, 96], [146, 104], [30, 9]]) { P.dStroke([[x - 4, y], [x + 4, y]], 0.6, 0.6, '#b884f0'); P.dStroke([[x, y - 4], [x, y + 4]], 0.6, 0.6, '#b884f0'); P.dEll(x, y, 1.3, 1.3, '#ffffff'); }
  },
  back(P) {
    const face = P.mat(FACE, { line: '#4a1638' }), limb = P.mat(LIMB, { line: '#4a1638' });
    for (const x of [52, 76]) { P.begin(limb, { round: 4 }).stroke([[x, 108], [x, 118]], 5, 4.5).end(); P.begin(limb, { round: 4 }).ell(x, 120, 8, 4).end(); }
    P.begin(face, { round: 12 }).ell(64, 104, 20, 14).end();
    P.begin(limb, { round: 4 }).stroke([[46, 100], [34, 104], [30, 112]], 4, 3.4).end(); P.begin(limb, { round: 4 }).stroke([[82, 100], [94, 104], [98, 112]], 4, 3.4).end();
    P.begin(face, { round: 16 }).ell(64, 86, 30, 16).end();
    lobe(P, BRAIN, '#661e4c', 39, 48, 30, 37, 14, 4.2, 5, 0);
    lobe(P, BRAIN, '#661e4c', 89, 48, 30, 37, 14, 4.2, 71, 0);
    zap(P, 6, 2, 0.8, 1); zap(P, 122, 2, 0.8, -1);
  }
};
