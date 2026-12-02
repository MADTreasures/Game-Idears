// RÖSTOR (Nr. 75, Boden/Feuer): Röstigolem – grosser Golem aus Rösti: goldene Kartoffelraspel, aussen dunkel
// knusprig, in Rissen glüht es heiss; kräftige Arme, kurze Beine, strenger Blick, Dampfschwaden, Keimling (wie Knolli).
'use strict';
const CRISP = ['#ffe8a0', '#f4c25a', '#dc9636', '#a8621e', '#6e3a12'], CRISPD = ['#e8a848', '#c47e2c', '#9a5a1c', '#6e3a12', '#48220a'];
const GLOW = ['#fffbe0', '#ffe88a', '#ffb43c', '#f0701e', '#b8341a'], LEAF = ['#e4ffb0', '#a6e06a', '#6cbc40', '#46902c', '#2c641e'];
const STEM = ['#d8f0a0', '#a8d070', '#7aac48', '#56843a', '#3a5c28'];
let seed = 1; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
// Raspelstruktur: viele kurze, schräge Streifen in hell und dunkel innerhalb eines Ellipsenbereichs
function shreds(P, cx, cy, rx, ry, n, s, skip) {
  seed = s;
  for (let i = 0; i < n; i++) {
    const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()), x = cx + Math.cos(a) * rx * d, y = cy + Math.sin(a) * ry * d;
    if (skip && skip(x, y)) { rnd(); rnd(); continue; }
    const ang = (rnd() < 0.5 ? -0.7 : 0.75) + (rnd() - 0.5) * 0.6, l = 4 + rnd() * 5, dx = Math.cos(ang) * l, dy = Math.sin(ang) * l;
    const c = i % 3 === 0 ? '#ffe08a' : i % 3 === 1 ? '#b8742a' : '#f6cd6a';
    P.dStroke([[x - dx, y - dy], [x + dx, y + dy]], 0.6, 0.6, c);
    if (i % 3 === 1) P.dStroke([[x - dx + 0.8, y - dy - 0.8], [x + dx + 0.8, y + dy - 0.8]], 0.4, 0.4, '#ffe8a0');
  }
}
// knuspriger Rand: Teil nahe am Umriss eine Stufe dunkler (Ellipsen-Abstand)
const crispRim = (P, id, cx, cy, rx, ry, k) => { P.toneShift(id, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 > k, 1); };
// verbrannte Krümel am Rand
function burnt(P, cx, cy, rx, ry, n, s) { seed = s; for (let i = 0; i < n; i++) { const a = rnd() * Math.PI * 2, d = 0.76 + rnd() * 0.22, x = cx + Math.cos(a) * rx * d, y = cy + Math.sin(a) * ry * d, ang = a + Math.PI / 2 + (rnd() - 0.5) * 1.2, l = 3 + rnd() * 4, dx = Math.cos(ang) * l, dy = Math.sin(ang) * l; P.dStroke([[x - dx, y - dy], [x + dx, y + dy]], 1, 0.8, '#7a3e12'); P.dStroke([[x - dx * 0.6, y - dy * 0.6], [x + dx * 0.6, y + dy * 0.6]], 0.5, 0.4, '#48220a'); } }
// glühender Riss
function crack(P, pts) { P.dStroke(pts, 3, 2.2, '#f0a040'); P.dStroke(pts, 1.8, 1.2, '#6e1a0a'); P.dStroke(pts, 1.1, 0.7, '#f0701e'); P.dStroke(pts.map(p => [p[0] - 0.3, p[1] - 0.3]), 0.5, 0.4, '#ffe88a'); }
function leafAt(P, m, b, t, w, bend, vein) {
  const dx = t[0] - b[0], dy = t[1] - b[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, nx = -uy, ny = ux, pts = [], mid = [];
  const at = (s, k) => [b[0] + dx * s + nx * (k + bend * L * s * (1 - s)), b[1] + dy * s + ny * (k + bend * L * s * (1 - s))];
  for (let i = 0; i <= 12; i++) { const s = i / 12; pts.push(at(s, w * Math.sin(Math.PI * Math.pow(s, 0.8)))); mid.push(at(s, 0)); }
  for (let i = 11; i >= 1; i--) { const s = i / 12; pts.push(at(s, -w * Math.sin(Math.PI * Math.pow(s, 0.8)))); }
  const id = P.begin(m, { round: Math.max(3, w * 0.8) }).poly(pts).end();
  P.dStroke(mid.slice(1, 11), 0.6, 0.4, vein);
  for (const s of [0.3, 0.5, 0.7]) for (const k of [1, -1]) P.dStroke([at(s, 0), at(s + 0.12, k * w * 0.6)], 0.4, 0.3, vein);
  return id;
}
// Dampf: weiche, wellige Schwaden
function steam(P, x, y, h, ph) { const pts = []; for (let i = 0; i <= 8; i++) pts.push([x + Math.sin(i * 0.9 + ph) * 2.6, y - h * i / 8]); P.dStroke(pts, 1.3, 0.6, '#c8c0b4'); P.dStroke(pts.map(p => [p[0] - 0.6, p[1] - 0.4]), 0.7, 0.3, '#ffffff'); }
module.exports = {
  size: 160,
  front(P, kind) {
    const crisp = P.mat(CRISP, { line: '#3a1a06', soft: 0.6 }), crispD = P.mat(CRISPD, { line: '#2a1004' }), leaf = P.mat(LEAF, { line: '#1a3a10' }), stem = P.mat(STEM, { line: '#1e3a12' });
    // Dampfschwaden hinter dem Körper
    steam(P, 30, 46, 20, 0); steam(P, 134, 40, 22, 1.5); steam(P, 42, 30, 14, 2.6);
    // ferner Arm (rechts)
    const armR = P.begin(crispD, { round: 10 }).ell(132, 100, 18, 26, -0.2).ell(138, 124, 15, 13).end();
    P.onPiece(armR, () => shreds(P, 134, 108, 16, 28, 26, 5));
    // Beine
    for (const x of [58, 102]) { const l = P.begin(crispD, { round: 8 }).ell(x, 140, 16, 14).end(); P.onPiece(l, () => shreds(P, x, 140, 14, 12, 12, x)); }
    // Rumpf (kuppelförmig)
    const B = [80, 90, 50, 52];
    const body = P.begin(crisp).ell(80, 92, 50, 50).ell(80, 118, 46, 24);
    for (const [x, y] of [[36, 70], [52, 48], [74, 40], [98, 44], [118, 62], [128, 90], [34, 98], [40, 126], [120, 126]]) body.ell(x, y, 8, 7);
    const bodyId = body.end();
    crispRim(P, bodyId, 80, 94, 50, 52, 0.62);
    P.onPiece(bodyId, () => shreds(P, 80, 92, 50, 52, 150, 3, (x, y) => x > 46 && x < 112 && y > 78 && y < 124));
    P.onPiece(bodyId, () => burnt(P, 80, 92, 52, 54, 46, 17));
    P.onPiece(bodyId, () => { for (const [x, y] of [[46, 56], [112, 60], [126, 100], [36, 112], [100, 40], [66, 136]]) { P.dEll(x, y, 2.6, 1.8, '#5a2a0a'); P.px(x - 1, y - 1, '#8a4614'); } });
    // glühende Risse (innen heiss)
    crack(P, [[60, 52], [66, 60], [64, 68]]); crack(P, [[104, 126], [110, 132], [108, 140]]);
    // Keimling obendrauf (wie bei Knolli, jetzt mit drei Blättern)
    P.begin(stem, { round: 3 }).stroke([[78, 42], [78, 30], [80, 20]], 3.4, 2.4).end();
    leafAt(P, leaf, [80, 22], [50, 8], 7.5, -0.14, '#3c8226');
    leafAt(P, leaf, [81, 20], [108, 4], 7, 0.14, '#3c8226');
    leafAt(P, leaf, [79, 30], [100, 26], 5, 0.1, '#3c8226');
    // naher Arm (links, grosse Faust)
    const armL = P.begin(crisp, { round: 10 }).ell(28, 100, 18, 26, 0.25).ell(22, 126, 17, 14).end();
    P.onPiece(armL, () => shreds(P, 26, 108, 18, 30, 34, 9));
    crispRim(P, armL, 26, 110, 18, 30, 0.6); P.onPiece(armL, () => burnt(P, 26, 110, 18, 30, 10, 19));
    crack(P, [[30, 92], [26, 100], [30, 106]]);
    for (const [a, b] of [[[12, 124], [18, 126]], [[14, 132], [20, 133]]]) P.dStroke([a, b], 0.6, 0.6, '#6e3a12');
    // Gesicht: heller, glatter Bereich in der Mitte
    const face = P.begin(P.mat(CRISP, { noOutline: true, soft: 0.35 }), { noShadow: true, round: 14 }).ell(80, 102, 32, 22).end();
    P.onPiece(face, () => shreds(P, 80, 102, 32, 22, 26, 13, (x, y) => Math.abs(x - 80) < 26 && Math.abs(y - 102) < 15));
    // Augen mit strengen Brauen
    if (kind === 'b') { P.eyeClosed(64, 98, 9, 7, { line: '#2a1004' }); P.eyeClosed(98, 96, 8, 6, { line: '#2a1004' }); }
    else if (kind === 'h') { P.eyeHurt(64, 98, 8, 7, { side: 1, line: '#2a1004' }); P.eyeHurt(98, 96, 7, 6, { side: -1, line: '#2a1004' }); }
    else {
      const lid = (cx, cy, rx, ry, inner) => { const a = inner > 0 ? [cy - ry * 0.85, cy - ry * 0.05] : [cy - ry * 0.05, cy - ry * 0.85]; P.begin(crispD, { round: 3, noShadow: true }).ell(cx, cy, rx + 2.2, ry + 2.2).poly([[cx - rx - 4, a[0]], [cx + rx + 4, a[1]], [cx + rx + 4, cy + ry + 4], [cx - rx - 4, cy + ry + 4]], true).end(); };
      P.eye(64, 98, 9, 9, '#d0501e', { line: '#2a1004', lookX: -0.5, iris: 0.85 }); P.eye(98, 96, 8, 8.5, '#d0501e', { line: '#2a1004', lookX: -0.5, iris: 0.85 });
      lid(64, 98, 9, 9, 1); lid(98, 96, 8, 8.5, -1);
    }
    P.begin(crispD, { round: 2, noShadow: true }).poly([[50, 84], [56, 81], [78, 88], [75, 92]]).end();
    P.begin(crispD, { round: 2, noShadow: true }).poly([[84, 90], [104, 82], [110, 84], [86, 93]]).end();
    // Mund
    if (kind === 'h') { P.dEll(80, 118, 8, 5, '#3a1004'); P.dEll(80, 120, 5, 2.4, '#f0701e'); }
    else { P.dStroke([[68, 117], [74, 116], [80, 117], [86, 116], [92, 115]], 1, 1, '#3a1004'); P.dStroke([[70, 119], [90, 118]], 0.4, 0.4, '#ffe08a'); }
    if (kind === 'h') { P.dEll(122, 70, 3, 4, '#7ab8ff'); P.dEll(122, 68, 1.5, 1.5, '#e8f4ff'); }
  },
  back(P) {
    const crisp = P.mat(CRISP, { line: '#3a1a06', soft: 0.6 }), crispD = P.mat(CRISPD, { line: '#2a1004' }), leaf = P.mat(LEAF, { line: '#1a3a10' }), stem = P.mat(STEM, { line: '#1e3a12' });
    steam(P, 14, 40, 18, 0); steam(P, 112, 36, 18, 1.5); steam(P, 22, 26, 12, 2.6);
    for (const x of [44, 84]) { const l = P.begin(crispD, { round: 7 }).ell(x, 112, 14, 12).end(); P.onPiece(l, () => shreds(P, x, 112, 12, 10, 10, x)); }
    const body = P.begin(crisp).ell(64, 76, 42, 44).ell(64, 98, 40, 20);
    for (const [x, y] of [[28, 58], [42, 38], [62, 32], [84, 36], [100, 54], [30, 84], [98, 84]]) body.ell(x, y, 7, 6);
    const bodyId = body.end();
    crispRim(P, bodyId, 64, 78, 42, 44, 0.6);
    P.onPiece(bodyId, () => shreds(P, 64, 76, 42, 44, 150, 21));
    P.onPiece(bodyId, () => burnt(P, 64, 78, 44, 46, 30, 23));
    P.onPiece(bodyId, () => { for (const [x, y] of [[40, 50], [86, 56], [56, 96], [76, 74], [48, 76]]) { P.dEll(x, y, 2.4, 1.6, '#5a2a0a'); } });
    crack(P, [[70, 50], [76, 58], [72, 66], [78, 74]]); crack(P, [[44, 92], [50, 98], [48, 104]]);
    for (const s of [-1, 1]) { const a = P.begin(crisp, { round: 9 }).ell(64 + s * 46, 86, 15, 22, -s * 0.2).ell(64 + s * 50, 106, 13, 11).end(); P.onPiece(a, () => shreds(P, 64 + s * 47, 92, 15, 26, 30, 30 + s)); crispRim(P, a, 64 + s * 47, 94, 15, 26, 0.6); }
    P.begin(stem, { round: 3 }).stroke([[64, 34], [64, 24], [66, 16]], 3, 2.2).end();
    leafAt(P, leaf, [65, 18], [38, 8], 6.5, 0.14, '#3c8226');
    leafAt(P, leaf, [67, 16], [92, 4], 6, -0.14, '#3c8226');
  }
};
