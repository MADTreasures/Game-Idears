// STACHLI (Nr. 61, Pflanze): Heckenigel – kleiner Igel, dessen Stacheln Zweige sind; im Frühling treiben Blätter und Blüten.
'use strict';
const BARK = ['#e8cfa4', '#c09a70', '#93704c', '#6a4e34', '#44301e'], BARKD = ['#c09a70', '#93704c', '#735638', '#523b26', '#342416'];
const CREAM = ['#fffaf0', '#f8eedc', '#ecdcc0', '#c8ae8e', '#9a7e62'], LEAF = ['#c6ec98', '#86c860', '#4a9a3a', '#2e6e2a', '#1a4a1c'];
const PETAL = ['#ffffff', '#fff0f4', '#ffd0de', '#f0a0b8', '#c87090'], COAT = ['#7a5a40', '#5e4430', '#4a3424', '#38261a', '#261810'];
const FUR = ['#e0bc94', '#c49a72', '#a87c56', '#82603f', '#5a412a'];
// ein Zweig-Stachel (Ansatz b, Richtung u, Länge l, Breite w) mit Seitenzweiglein (side = ±1, 0 = keins); liefert Spitze und Zweigende
function twig(P, m, b, u, l, w, side) {
  const nx = -u[1], ny = u[0], bend = 0.06 * l * (side || 1), t = [b[0] + u[0] * l, b[1] + u[1] * l], mid = [b[0] + u[0] * l * 0.5 + nx * bend, b[1] + u[1] * l * 0.5 + ny * bend];
  P.begin(m, { round: 3, shadow: 3 }).stroke([b, mid, t], w, 0.9);
  let q = null;
  if (side) { const p = [b[0] + u[0] * l * 0.5 + nx * bend, b[1] + u[1] * l * 0.5 + ny * bend]; q = [p[0] + (u[0] * 0.6 + nx * side * 0.8) * l * 0.36, p[1] + (u[1] * 0.6 + ny * side * 0.8) * l * 0.36]; P.stroke([p, q], w * 0.42, 0.7); }
  P.end();
  P.dStroke([[b[0] + u[0] * l * 0.25 - nx * w * 0.25, b[1] + u[1] * l * 0.25 - ny * w * 0.25], [b[0] + u[0] * l * 0.3 - nx * w * 0.25, b[1] + u[1] * l * 0.3 - ny * w * 0.25]], 0.5, 0.4, '#4a3420');   // Astknoten
  return { t, q, a: Math.atan2(u[1], u[0]) };
}
function leafAt(P, m, p, a, l) { const c = Math.cos(a), s = Math.sin(a); P.begin(m, { round: 3, shadow: 2 }).ell(p[0] + c * l * 0.5, p[1] + s * l * 0.5, l * 0.55, l * 0.27, a).end(); P.dStroke([[p[0] + c * l * 0.15, p[1] + s * l * 0.15], [p[0] + c * l * 0.85, p[1] + s * l * 0.85]], 0.4, 0.3, '#2e6e2a'); }
function blossom(P, m, x, y, r) {
  for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * Math.PI * 2 / 5; P.begin(m, { round: r * 0.5, shadow: 2 }).ell(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, r * 0.56, r * 0.44, a).end(); }
  P.dEll(x, y, r * 0.34, r * 0.34, '#e8902a'); P.dEll(x - r * 0.08, y - r * 0.1, r * 0.2, r * 0.2, '#ffe070');
}
// Stachelfeld: Zweige strahlen vom Punkt F aus (wie beim Igel nach hinten gekämmt). rows: [Radius, Länge, Breite, Winkel von, bis, Schritt]
function spineField(P, F, rows, mats, inside) {
  const out = [];
  rows.forEach(([r, l, w, a0, a1, st], k) => {
    let n = 0;
    for (let a = a0; a <= a1 + 0.01; a += st) {
      const rad = a * Math.PI / 180, u = [Math.cos(rad), Math.sin(rad)], b = [F[0] + u[0] * r, F[1] + u[1] * r];
      if (inside && !inside(b)) continue;
      const jitter = ((n * 7 + k * 3) % 5 - 2) * 0.8; n++;
      out.push(twig(P, mats[k] || mats[mats.length - 1], b, u, l + jitter, w, (n + k) % 3 === 0 ? 0 : ((n + k) % 2 ? 1 : -1)));
    }
  });
  return out;
}
module.exports = {
  size: 160,
  front(P, kind) {
    const bark = P.mat(BARK, { line: '#24160a' }), barkD = P.mat(BARKD, { line: '#1c1008' }), cream = P.mat(CREAM, { line: '#5a3a20' }), coat = P.mat(COAT, { line: '#1c1008' });
    const leaf = P.mat(LEAF, { line: '#123010' }), petal = P.mat(PETAL, { line: '#7a3a52' }), foot = P.mat('#c89478', { line: '#4a2418' }), fur = P.mat(FUR, { line: '#3a2414' });
    const F = [46, 116];
    // ferne Füsse
    P.begin(foot).ell(124, 147, 10, 5.5).end(); P.begin(foot).ell(80, 149, 10, 5.5).end();
    // Körper (Fell am Bauch, Stachelmantel oben)
    const body = P.begin(fur).ell(96, 116, 44, 30).end();
    P.begin(coat, { round: 18 }).poly([[40, 78], [46, 56], [62, 42], [84, 36], [106, 40], [124, 54], [136, 74], [140, 98], [136, 122], [120, 132], [100, 120], [80, 104], [62, 96]]).end();
    // Zweigstacheln, von hinten (aussen) nach vorne (innen)
    const sp = spineField(P, F, [
      [72, 24, 4.6, -96, 22, 10],
      [60, 24, 4.8, -102, 16, 10],
      [48, 22, 4.8, -108, 4, 11],
      [37, 20, 4.6, -108, -30, 13]
    ], [barkD, bark, bark, bark]);
    // Blätter und Blüten an den Zweigspitzen
    sp.forEach((s, i) => { if (i % 4 === 1) leafAt(P, leaf, s.t, s.a + 0.55, 9.5); else if (s.q && i % 5 === 2) leafAt(P, leaf, s.q, s.a - 0.6, 7.5); });
    blossom(P, petal, sp[5].t[0], sp[5].t[1] + 1, 9);
    blossom(P, petal, sp[11].t[0] + 1, sp[11].t[1], 6.5);
    blossom(P, petal, sp[25].t[0], sp[25].t[1], 5.5);
    // Bauch
    P.begin(cream, { round: 10 }).ell(70, 130, 24, 15).end();
    // Kopf mit spitzer Schnauze
    const head = P.begin(cream, { round: 14 }).ell(60, 104, 29, 26).poly([[42, 90], [14, 110], [16, 116], [24, 120], [48, 126]]).end();
    P.toneShift(head, (x, y) => y > 119 && x > 28, 1);
    // Stachelkranz über der Stirn (liegt auf dem Kopf)
    spineField(P, [62, 112], [[30, 16, 4.4, -128, -58, 14]], [bark]);
    // Ohr
    P.begin(foot, { round: 4 }).ell(80, 84, 6, 7, 0.4).end(); P.dEll(80, 85, 3, 4, '#a8705a', 0.4);
    // vordere Füsse
    P.begin(foot).ell(46, 149, 11, 6).end(); P.begin(foot).ell(100, 149, 11, 6).end();
    for (const x of [40, 46, 52, 94, 100, 106]) P.dStroke([[x, 148], [x, 153]], 0.5, 0.5, '#7a4430');
    // Fellstriche
    P.onPiece(body, () => { for (const [a, b] of [[[118, 126], [122, 132]], [[104, 130], [108, 136]], [[128, 116], [132, 122]], [[90, 134], [94, 140]]]) P.dStroke([a, b], 0.6, 0.4, '#82603f'); });
    for (const [a, b] of [[[82, 110], [86, 116]], [[62, 130], [66, 136]], [[78, 134], [82, 140]]]) P.dStroke([a, b], 0.5, 0.4, '#c8ae8e');
    // Wangen
    P.onPiece(head, () => { P.dEll(30, 116, 5, 3, '#f4a8a0'); P.dEll(78, 114, 5, 3, '#f4a8a0'); });
    // Augen
    const L = '#2a1608';
    if (kind === 'b') { P.eyeClosed(42, 101, 8, 10, { line: L }); P.eyeClosed(66, 99, 8, 10, { line: L }); }
    else if (kind === 'h') { P.eyeHurt(42, 101, 7, 9, { side: 1, line: L }); P.eyeHurt(66, 99, 7, 9, { side: -1, line: L }); }
    else { P.eye(42, 101, 8, 10.5, '#5a3a1a', { line: L, lookX: -0.5 }); P.eye(66, 99, 8, 10.5, '#5a3a1a', { line: L, lookX: -0.5 }); }
    // Nase und Mund
    P.dEll(16, 112, 4.5, 4, '#2a1608'); P.dEll(15, 110.5, 1.6, 1, '#8a6a5a');
    if (kind === 'h') { P.dEll(38, 120, 5, 4, '#3a1a10'); P.dEll(38, 121.5, 3, 2, '#e86a7a'); P.dPoly([[84, 90], [81, 97], [87, 97]], '#4a8ae0'); P.dEll(84, 98, 3.2, 3.4, '#4a8ae0'); P.dEll(84, 97.5, 2.3, 2.5, '#9ad0ff'); P.dEll(83, 96.5, 0.9, 0.9, '#ffffff'); }
    else { P.dStroke([[26, 118], [34, 122], [44, 120]], 0.8, 0.8, '#3a1a10'); P.dEll(36, 123, 2.6, 1.8, '#e87a88'); }
  },
  back(P) {
    const bark = P.mat(BARK, { line: '#24160a' }), barkD = P.mat(BARKD, { line: '#1c1008' }), leaf = P.mat(LEAF, { line: '#123010' }), petal = P.mat(PETAL, { line: '#7a3a52' });
    const foot = P.mat('#c89478', { line: '#4a2418' }), coat = P.mat(COAT, { line: '#1c1008' }), fur = P.mat(FUR, { line: '#3a2414' });
    const F = [64, 48];
    P.begin(foot).ell(40, 118, 10, 5).end(); P.begin(foot).ell(88, 118, 10, 5).end();
    P.begin(fur).ell(64, 102, 36, 16).end();
    P.begin(coat, { round: 16 }).ell(64, 72, 42, 40).end();
    const dome = b => ((b[0] - 64) / 44) ** 2 + ((b[1] - 72) / 42) ** 2 < 1;
    const sp = spineField(P, F, [
      [46, 15, 3.8, 22, 158, 11],
      [37, 16, 4, -4, 184, 12],
      [28, 16, 4, -24, 204, 13],
      [19, 16, 4, -60, 240, 15],
      [10, 15, 3.8, -150, 150, 25],
      [2, 14, 3.6, -120, 240, 45]
    ], [barkD, bark], dome);
    sp.forEach((s, i) => { if (i % 7 === 3) leafAt(P, leaf, s.t, s.a + 0.5, 8); });
    blossom(P, petal, sp[sp.length - 4].t[0], sp[sp.length - 4].t[1], 8);
    blossom(P, petal, sp[20].t[0], sp[20].t[1], 5);
    P.begin(fur, { round: 4 }).ell(64, 112, 4, 5).end();
  }
};
