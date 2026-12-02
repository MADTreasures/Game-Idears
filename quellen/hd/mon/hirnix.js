// HIRNIX (Nr. 33, Psycho): Grübler – schwebendes rosa Gehirn mit kleinem Gesicht darunter, Hypno-Augen, Fangarme wie eine Qualle.
'use strict';
const BRAIN = ['#ffeef6', '#fbbcd8', '#f094bf', '#cc6698', '#9a4474'], FACE = ['#fff2fa', '#fadaee', '#f2c0de', '#d494be', '#a46a96'];
const TENT = ['#fbe2f2', '#f0b4d6', '#dc8cbc', '#b46496', '#844270'];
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
// Hypno-Auge: normales Auge, darüber ein heller Spiralring in der Iris
function hypnoEye(P, cx, cy, rx, ry, line) {
  P.eye(cx, cy, rx, ry, '#8a4ad0', { line, lookX: -0.2, lookY: -0.1 });
  const pts = []; for (let a = 0; a <= Math.PI * 3.2; a += 0.2) { const k = 0.25 + a / (Math.PI * 3.2) * 0.5; pts.push([cx - 0.5 + Math.cos(a) * rx * k, cy + ry * 0.1 + Math.sin(a) * ry * k]); }
  P.dStroke(pts, 0.55, 0.55, '#d8b4ff');
  P.dEll(cx - rx * 0.36, cy - ry * 0.28, 2.4, 2.6, '#ffffff'); P.dEll(cx + rx * 0.3, cy + ry * 0.36, 1, 1, '#ffffff');
}
module.exports = {
  size: 160,
  front(P, kind) {
    const L = '#4a1a38';
    const brain = P.mat(BRAIN, { line: '#6a2650' }), gy = P.mat(BRAIN, { line: '#7e3062', soft: 0.6 }), brainD = P.mat(BRAIN.map((c, i) => BRAIN[Math.min(4, i + 1)]), { line: '#5a1e44' }), gyD = P.mat(BRAIN.map((c, i) => BRAIN[Math.min(4, i + 1)]), { line: '#6a2650', soft: 0.6 });
    const face = P.mat(FACE, { line: L }), tent = P.mat(TENT, { line: L }), tentD = P.mat(TENT.map((c, i) => TENT[Math.min(4, i + 1)]), { line: '#3a1028' });
    // hintere Fangarme
    for (const t of [[[58, 124], [54, 138], [58, 148], [54, 154]], [[100, 122], [106, 136], [102, 146], [108, 152]]]) P.begin(tentD, { round: 4 }).stroke(t, 5.5, 2.4).end();
    // Gesicht / Kopfkugel unter dem Hirn
    const fc = P.begin(face, { round: 22 }).ell(78, 106, 42, 30).end();
    // vordere Fangarme mit eingerollten Spitzen und Saugnäpfen
    const tents = [[[50, 124], [40, 134], [36, 144], [42, 153], [49, 150], [47, 144]], [[68, 128], [66, 140], [70, 148], [64, 155]], [[90, 128], [94, 140], [90, 148], [96, 155]], [[108, 122], [118, 132], [122, 142], [117, 151], [110, 150], [111, 144]]];
    for (const t of tents) {
      P.begin(tent, { round: 4.5 }).stroke(t, 6.4, 2.4).end();
      for (let i = 1; i < t.length - 1; i++) { const [x, y] = t[i]; P.dEll(x - 1.5, y + 1, 1.6, 1.2, '#ffe2ee'); P.dEll(x - 1.5, y + 1.6, 0.8, 0.6, '#c27098'); }
    }
    // Hirn: hintere (linke) Hälfte dunkler, vordere (rechte) Hälfte grösser; ihr Rand bildet die Mittelfurche
    lobe(P, BRAIN, '#5a1e44', 52, 50, 41, 37, 15, 4.6, 11, 1);
    lobe(P, BRAIN, '#6a2650', 106, 49, 47, 41, 16, 5, 29, 0);
    // Wangen, Schatten unter dem Hirn
    P.toneShift(fc, (x, y) => y < 92, 1);
    P.onPiece(fc, () => { P.dEll(48, 118, 6.5, 3.4, '#f49cbc'); P.dEll(110, 115, 6.5, 3.4, '#f49cbc'); });
    // Augen
    if (kind === 'b') { P.eyeClosed(60, 104, 11, 10, { line: L }); P.eyeClosed(97, 102, 10, 10, { line: L }); }
    else if (kind === 'h') { P.eyeHurt(60, 104, 9, 9, { side: 1, line: L }); P.eyeHurt(97, 102, 9, 9, { side: -1, line: L }); }
    else { hypnoEye(P, 60, 104, 11, 12, L); hypnoEye(P, 97, 102, 10.5, 11.5, L); }
    // Mund
    if (kind === 'h') { P.dEll(79, 123, 6, 5, '#3a0e24'); P.dEll(79, 125, 3.6, 2.4, '#f07a9a'); P.dEll(122, 92, 2.6, 3.6, '#8ad0ff'); P.dEll(122, 91, 1.2, 1.4, '#e8f6ff'); }
    else { P.dEll(79, 123, 3.8, 3.4, '#3a0e24'); P.dEll(79, 124, 2.2, 1.6, '#e8708e'); }
    // Psycho-Funkeln
    for (const [x, y, s] of [[8, 96, 4], [152, 98, 4], [16, 116, 3], [146, 120, 3]]) sparkle(P, x, y, s, '#ffffff', '#c48ae8');
  },
  back(P) {
    const brain = P.mat(BRAIN, { line: '#6a2650' }), gy = P.mat(BRAIN, { line: '#7e3062', soft: 0.6 });
    const face = P.mat(FACE, { line: '#4a1a38' }), tent = P.mat(TENT, { line: '#4a1a38' }), tentD = P.mat(TENT.map((c, i) => TENT[Math.min(4, i + 1)]), { line: '#3a1028' });
    for (const t of [[[48, 96], [44, 108], [48, 120]], [[80, 96], [84, 108], [80, 120]]]) P.begin(tentD, { round: 3 }).stroke(t, 4.5, 2).end();
    P.begin(face, { round: 16 }).ell(64, 86, 30, 20).end();
    for (const t of [[[40, 98], [32, 106], [30, 114], [35, 121], [40, 118]], [[56, 102], [54, 112], [58, 121]], [[72, 102], [74, 112], [70, 121]], [[88, 98], [96, 106], [98, 114], [93, 121], [88, 118]]]) P.begin(tent, { round: 3.5 }).stroke(t, 5, 2).end();
    // Hirn von hinten: zwei gleich grosse Hälften
    lobe(P, BRAIN, '#6a2650', 39, 46, 31, 34, 13, 4, 7, 0);
    lobe(P, BRAIN, '#6a2650', 89, 46, 31, 34, 13, 4, 53, 0);
  }
};
