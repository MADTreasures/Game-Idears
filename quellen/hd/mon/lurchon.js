// LURCHON (Nr. 4, Wasser): Kammmolch – Entwicklung von Quappel. Steht aufrecht, breiter Kopf mit gezacktem Kamm, rosa
// Kiemenfächer an beiden Seiten, heller getupfter Bauch, kurze Arme, breite Füsse, langer Schwanz mit Flossensaum.
'use strict';
const SKIN = ['#c8ecff', '#86ccf2', '#56aee2', '#3a82be', '#245a92'], CREST = ['#6aa6e0', '#3a7cc4', '#24609e', '#18447a', '#0e2c56'];
const GILL = ['#ffe0ec', '#ffb4d0', '#f28ab0', '#c85a88', '#8e3260'];
// Kiemenfächer: Ansatz b, Strahlen zu den Spitzen tips (gezackter Fächer mit dunkleren Strahlen)
function gillFan(P, m, b, tips, k) {
  const id = P.begin(m, { round: 6 * k });
  for (let i = 0; i < tips.length; i++) { const t = tips[i]; P.stroke([b, [(b[0] + t[0]) / 2, (b[1] + t[1]) / 2 - 2], t], 6 * k, 1.6 * k); }
  for (let i = 0; i + 1 < tips.length; i++) { const t0 = tips[i], t1 = tips[i + 1]; P.poly([b, [t0[0] * 0.75 + b[0] * 0.25, t0[1] * 0.75 + b[1] * 0.25], [(t0[0] + t1[0]) / 2 * 0.6 + b[0] * 0.4, (t0[1] + t1[1]) / 2 * 0.6 + b[1] * 0.4], [t1[0] * 0.75 + b[0] * 0.25, t1[1] * 0.75 + b[1] * 0.25]]); }
  const p = P.end();
  P.onPiece(p, () => { for (const t of tips) P.dStroke([[b[0] * 0.8 + t[0] * 0.2, b[1] * 0.8 + t[1] * 0.2], [b[0] * 0.15 + t[0] * 0.85, b[1] * 0.15 + t[1] * 0.85]], 0.9 * k, 0.4 * k, '#c85a88'); for (const t of tips) P.dEll(t[0] * 0.82 + b[0] * 0.18, t[1] * 0.82 + b[1] * 0.18, 1.4 * k, 1.4 * k, '#ffe0ec'); });
  return p;
}
// gezackter Kamm entlang eines Linienzugs (Spitzen zeigen in Richtung up)
function crestPts(base, h, n) {
  const out = [];
  for (let i = 0; i <= n; i++) {
    const f = i / n, j = f * (base.length - 1), k = Math.min(base.length - 2, Math.floor(j)), g = j - k, x = base[k][0] + (base[k + 1][0] - base[k][0]) * g, y = base[k][1] + (base[k + 1][1] - base[k][1]) * g;
    const hh = h * Math.sin(Math.PI * (0.15 + f * 0.7));
    out.push([x, y + 4]); if (i < n) { const f2 = (i + 0.5) / n, j2 = f2 * (base.length - 1), k2 = Math.min(base.length - 2, Math.floor(j2)), g2 = j2 - k2; out.push([base[k2][0] + (base[k2 + 1][0] - base[k2][0]) * g2 + 3, base[k2][1] + (base[k2 + 1][1] - base[k2][1]) * g2 - h * Math.sin(Math.PI * (0.15 + f2 * 0.7))]); }
  }
  return out;
}
// Flossensaum entlang eines Pfads: oben wTop, unten wBot (verjüngt sich zur Spitze)
function finAround(path, wTop, wBot) {
  const top = [], bot = [];
  for (let i = 0; i < path.length; i++) {
    const a = path[Math.max(0, i - 1)], b = path[Math.min(path.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = dy / l, ny = -dx / l, f = i / (path.length - 1), k = Math.sin(Math.PI * Math.min(1, 0.25 + f * 0.9));
    top.push([path[i][0] + nx * wTop * k, path[i][1] + ny * wTop * k]); bot.push([path[i][0] - nx * wBot * k, path[i][1] - ny * wBot * k]);
  }
  return top.concat(bot.reverse());
}
function foot(P, m, x, y, w, dir) {
  const id = P.begin(m, { round: 6 }).ell(x, y, w, 6.5);
  for (const k of [-1, 0, 1]) P.ell(x + dir * (w - 3) + k * 1.5 * dir, y + 2 + k * 3.2, 4.4, 3.2);
  P.ell(x - dir * (w - 4), y + 1, 4, 3.4); P.end();
  return id;
}
module.exports = {
  size: 160,
  front(P, kind) {
    const skin = P.mat(SKIN, { line: '#0c1a34' }), skinD = P.mat(SKIN.map((c, i) => SKIN[Math.min(4, i + 1)]), { line: '#0a1630' }), belly = P.mat('#e8f8ff', { line: '#24507e', hl: 0.7 });
    const crest = P.mat(CREST, { line: '#081a36', soft: 0.6 }), fin = P.mat(['#e4f6ff', '#b4e2f8', '#8ccaf0', '#5ea4d6', '#3a7cb4'], { line: '#143c6a', soft: 0.4 }), gill = P.mat(GILL, { line: '#5a1a3a' });
    // --- Schwanz mit Flossensaum (hinten rechts) ---
    const tail = [[100, 124], [118, 130], [134, 124], [146, 108], [152, 88], [152, 70]];
    P.begin(fin, { round: 6 }).poly(finAround(tail, 21, 15)).end();
    P.begin(skin).stroke(tail, 11, 2.5).end();
    for (const [a, b] of [[[140, 104], [154, 90]], [[132, 118], [148, 112]], [[146, 86], [158, 78]], [[122, 128], [130, 140]]]) P.dStroke([a, b], 0.6, 0.4, '#5ea4d6');
    // Rückenkamm (hinter dem Körper sichtbar)
    P.begin(crest, { round: 5 }).poly(crestPts([[96, 52], [112, 70], [118, 92], [116, 112]], 12, 5).concat([[100, 110], [96, 70]])).end();
    // --- ferner Arm ---
    P.begin(skinD).stroke([[102, 94], [114, 104], [116, 114]], 7, 5.5).end();
    P.begin(skinD, { round: 4 }).ell(116, 117, 6, 5).ell(121, 121, 3, 2.4).end();
    // --- Rumpf ---
    const body = P.begin(skin).ell(78, 108, 34, 32).end();
    P.toneShift(body, (x, y) => x > 98 && y > 100, 1);
    const bel = P.begin(belly, { round: 18 }).ell(72, 112, 24, 26).end();
    P.onPiece(bel, () => { for (const [x, y, r] of [[64, 102, 2.6], [76, 98, 2], [82, 112, 2.8], [66, 120, 2.2], [76, 126, 2.4], [58, 112, 1.8], [86, 124, 1.8]]) P.dEll(x, y, r, r * 0.85, '#a8d8f4'); });
    P.onPiece(body, () => { for (const [x, y, r] of [[100, 92, 3], [104, 112, 2.6], [96, 128, 2.2], [98, 80, 2.2]]) P.dEll(x, y, r, r * 0.8, '#245a92'); });
    // --- Beine und breite Füsse ---
    P.begin(skin, { round: 12 }).ell(98, 132, 14, 12).end();
    P.begin(skin, { round: 12 }).ell(56, 134, 13, 11).end();
    foot(P, skinD, 100, 146, 14, -1); foot(P, skin, 54, 146, 14, -1);
    for (const [x, y] of [[40, 149], [41.5, 152], [86, 149], [87.5, 152]]) P.dEll(x, y, 1.6, 1.2, '#b4e2f8');
    // --- naher Arm mit Hand ---
    P.begin(skin).stroke([[60, 96], [46, 106], [42, 116]], 7.5, 6).end();
    P.begin(skin, { round: 4 }).ell(42, 119, 6.5, 5.5).ell(35, 121, 3.4, 2.6).ell(38, 125, 3.2, 2.6).ell(44, 125.5, 3, 2.6).end();
    // --- Kiemenfächer (hinter dem Kopf) ---
    gillFan(P, gill, [104, 40], [[124, 10], [140, 22], [146, 42], [140, 60]], 1);
    gillFan(P, gill, [30, 42], [[22, 12], [8, 22], [4, 42], [12, 60]], 1);
    // --- Kopf (breit und flach) mit Kamm ---
    P.begin(crest, { round: 5 }).poly(crestPts([[38, 34], [56, 22], [78, 20], [100, 32]], 14, 6).concat([[96, 40], [44, 40]])).end();
    const head = P.begin(skin, { round: 18 }).ell(68, 56, 42, 26).end();
    P.toneShift(head, (x, y) => y > 72, 1);
    // Augenwülste
    P.begin(skin, { round: 8 }).ell(50, 42, 13, 11).end(); P.begin(skin, { round: 8 }).ell(86, 40, 14, 12).end();
    P.onPiece(head, () => { for (const [x, y, r] of [[70, 36, 2.4], [104, 52, 2.2], [30, 56, 1.8], [96, 66, 1.8]]) P.dEll(x, y, r, r * 0.8, '#245a92'); });
    P.onPiece(head, () => { P.dEll(34, 66, 6, 3, '#9ac8f0'); P.dEll(104, 64, 6, 3, '#9ac8f0'); });
    // Augen: kühl-entschlossen, halb geschlossene Lider
    const lid = P.mats[head].r[1];
    if (kind === 'b') { P.eyeClosed(50, 44, 8, 8, { line: '#0c1a34' }); P.eyeClosed(86, 42, 9, 9, { line: '#0c1a34' }); }
    else if (kind === 'h') { P.eyeHurt(50, 44, 7, 8, { side: 1, line: '#0c1a34' }); P.eyeHurt(86, 42, 8, 8, { side: -1, line: '#0c1a34' }); P.dEll(112, 36, 2.8, 3.6, '#7ab8ff'); P.dEll(111.5, 35, 1.2, 1.2, '#e8f4ff'); }
    else {
      P.eye(50, 44, 8, 8.5, '#e0a01e', { line: '#0c1a34', lookX: -0.6 }); P.eye(86, 42, 9, 9, '#e0a01e', { line: '#0c1a34', lookX: -0.6 });
      P.dPoly([[40, 34], [60, 34], [60, 39], [40, 41]], lid); P.dPoly([[75, 31], [97, 31], [97, 37], [75, 36]], lid);
      P.dStroke([[41, 40.5], [59, 38.6]], 1.2, 0.9, '#0c1a34'); P.dStroke([[76, 36], [96, 36.6]], 1.3, 1, '#0c1a34');
    }
    // breites Maul und Nasenlöcher
    P.dEll(30, 54, 1.4, 1, '#0c1a34'); P.dEll(40, 53, 1.4, 1, '#0c1a34');
    if (kind === 'h') { P.dPoly([[34, 62], [66, 66], [92, 62], [84, 72], [62, 76], [42, 72]], '#0c1a34'); P.dEll(62, 72, 10, 3, '#f07a90'); }
    else { P.dStroke([[28, 62], [44, 66], [64, 67], [84, 65], [98, 60]], 1.1, 1.1, '#0c1a34'); P.dStroke([[98, 60], [101, 57]], 1, 0.7, '#0c1a34'); }
  },
  back(P) {
    const skin = P.mat(SKIN, { line: '#0c1a34' }), skinD = P.mat(SKIN.map((c, i) => SKIN[Math.min(4, i + 1)]), { line: '#0a1630' });
    const crest = P.mat(CREST, { line: '#081a36', soft: 0.6 }), fin = P.mat(['#e4f6ff', '#b4e2f8', '#8ccaf0', '#5ea4d6', '#3a7cb4'], { line: '#143c6a', soft: 0.4 }), gill = P.mat(GILL, { line: '#5a1a3a' });
    // Schwanz nach rechts unten mit Flosse
    const tail = [[64, 108], [86, 111], [104, 104], [116, 92], [121, 80]];
    P.begin(fin, { round: 6 }).poly(finAround(tail, 16, 10)).end();
    P.begin(skin).stroke(tail, 9, 2.4).end();
    // Füsse
    foot(P, skinD, 40, 118, 11, -1); foot(P, skinD, 88, 118, 11, 1);
    // Körper
    const body = P.begin(skin).ell(64, 92, 30, 26).end();
    P.toneShift(body, (x, y) => y > 106, 1);
    P.onPiece(body, () => { for (const [x, y, r] of [[46, 86, 2.6], [82, 82, 2.6], [52, 104, 2.2], [78, 102, 2.4], [40, 98, 1.8], [88, 96, 1.8]]) P.dEll(x, y, r, r * 0.8, '#245a92'); });
    // Arme seitlich
    for (const s of [-1, 1]) { P.begin(skin).stroke([[64 + s * 24, 80], [64 + s * 34, 88], [64 + s * 36, 98]], 6.5, 5).end(); P.begin(skin, { round: 4 }).ell(64 + s * 36, 101, 5.5, 4.5).end(); }
    // Kiemenfächer
    gillFan(P, gill, [38, 50], [[26, 20], [12, 28], [6, 46], [12, 64]], 0.9);
    gillFan(P, gill, [90, 50], [[102, 20], [116, 28], [122, 46], [116, 64]], 0.9);
    // Kopf von hinten
    const head = P.begin(skin, { round: 16 }).ell(64, 56, 36, 20).ell(64, 70, 26, 12).end();
    P.toneShift(head, (x, y) => y > 70, 1);
    P.onPiece(head, () => { for (const [x, y, r] of [[40, 56, 2.2], [88, 58, 2.4], [50, 66, 1.8], [80, 68, 1.8]]) P.dEll(x, y, r, r * 0.8, '#245a92'); });
    P.begin(skin, { round: 6 }).ell(46, 40, 10, 8).end(); P.begin(skin, { round: 6 }).ell(82, 40, 10, 8).end();
    // Kamm vom Scheitel den Rücken hinab (von hinten als schmaler, gezackter Grat)
    const ridge = []; for (let y = 32; y <= 112; y += 8) ridge.push([y % 16 ? 69 : 66, y]);
    const back = []; for (let y = 112; y >= 32; y -= 8) back.push([y % 16 ? 59 : 62, y + 4]);
    P.begin(crest, { round: 3 }).poly(ridge.concat(back)).end();
    P.dStroke([[64, 36], [64, 108]], 0.7, 0.5, '#6aa6e0');
  }
};
