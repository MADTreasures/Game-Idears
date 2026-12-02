// DONRATH (Nr. 88, Elektro/Flug, legendär): Krone des Sturms – nach dem Originalbild: weisser Hirsch, indigofarbene
// Schwingen mit weissen Spitzen und Goldband, goldenes Geweih, dazwischen eine Krone aus Blitzen, goldene Zeichnungen.
'use strict';
const FUR = ['#ffffff', '#f7f5ff', '#e4e0f6', '#b8b0dc', '#8078ac'], WING = ['#a8a0ec', '#7268cc', '#4c41a0', '#332a80', '#20185c'];
const TIPW = ['#ffffff', '#f4f2ff', '#dcd8f2', '#aea6d4', '#7e76aa'], GOLD = ['#fff6c8', '#fadc78', '#e4b444', '#b07a24', '#764612'];
const BOLT = ['#ffffff', '#fffbe0', '#ffe98c', '#f8c444', '#d08a1a'], HOOF = ['#625c7a', '#423c58', '#2a2440', '#1a162e', '#0e0c1c'];
// Punkt auf einem Linienzug bei Anteil t (0..1)
function along(pts, t) {
  const L = []; let tot = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L.push(d); tot += d; }
  let want = t * tot; for (let i = 1; i < pts.length; i++) { if (want <= L[i - 1] || i === pts.length - 1) { const f = Math.min(1, want / L[i - 1]); return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f]; } want -= L[i - 1]; }
  return pts[pts.length - 1];
}
// eine Feder: Ansatz p, Richtung a (Grad), Länge l, Breite w, leicht gebogen (bend), optional helle Spitze
function feather(P, p, a, l, w, m, tipM, tipFrac, bend) {
  const r = a * Math.PI / 180, dx = Math.cos(r), dy = Math.sin(r), nx = -dy, ny = dx, b = bend || 0;
  const pt = (s, k) => [p[0] + dx * l * s + nx * (w * k + b * l * s * s), p[1] + dy * l * s + ny * (w * k + b * l * s * s)];
  const shape = [pt(0, -0.7), pt(0.3, -1), pt(0.7, -0.95), pt(0.9, -0.6), pt(1, 0), pt(0.9, 0.6), pt(0.7, 0.95), pt(0.3, 1), pt(0, 0.7)];
  P.begin(m, { round: Math.max(3, w * 0.7), shadow: 3 }).poly(shape).end();
  if (tipM) { const f = 1 - tipFrac; P.begin(tipM, { round: 3, noShadow: true }).poly([pt(f, -0.96), pt(0.9, -0.6), pt(1, 0), pt(0.9, 0.6), pt(f, 0.96)]).end(); }
  P.dStroke([pt(0.05, 0), pt(0.85, 0)], 0.5, 0.35, tipM ? '#3a3088' : '#2a2270');            // Kiel
}
// Flügel aus drei Federreihen entlang eines Knochens; dir = +1 (nach rechts) oder -1 (nach links gespiegelt)
function drawWing(P, bone, dir, M, scale) {
  const S = scale || 1, ang = a => dir > 0 ? a : 180 - a;
  const row = (n, t0, t1, a0, a1, l0, l1, w, m, tipM, tipF, bend) => { for (let i = 0; i < n; i++) { const f = i / (n - 1); feather(P, along(bone, t0 + (t1 - t0) * f), ang(a0 + (a1 - a0) * f), (l0 + (l1 - l0) * f) * S, w * S, m, tipM, tipF, (bend || 0) * dir); } };
  row(10, 0.12, 1, 20, -78, 48, 66, 7, M.wing, M.tip, 0.42, 0.06);       // Schwungfedern (lang, weisse Spitzen)
  row(9, 0.08, 0.92, 14, -66, 32, 42, 8, M.wing2, M.tip, 0.25, 0.05);    // Armfedern
  row(8, 0.04, 0.84, 6, -56, 18, 22, 8.5, M.cov, null, 0, 0.03);        // Deckfedern
  // goldene Vorderkante entlang des Knochens
  P.dStroke(bone.slice(0, 3), 3.2 * S, 2.2 * S, '#b07a24'); P.dStroke(bone.slice(0, 3).map(p => [p[0] - dir * 0.6, p[1] - 0.8]), 2.2 * S, 1.4 * S, '#f2cc5e');
}
module.exports = {
  size: 192,
  front(P, kind) {
    const fur = P.mat(FUR, { line: '#2a2448' }), furD = P.mat(FUR.map((c, i) => FUR[Math.min(4, i + 1)]), { line: '#221c3c' }), wing = P.mat(WING, { line: '#0e0a2a' }), wingL = P.mat(WING.map((c, i) => WING[Math.max(0, i - 1)]), { line: '#120e34' });
    const tip = P.mat(TIPW, { line: '#2a2448' }), gold = P.mat(GOLD, { line: '#3a2208', gloss: true }), bolt = P.mat(BOLT, { line: '#6a4208', gloss: true, soft: 0.5 }), hoof = P.mat(HOOF, { line: '#06040e', gloss: true });
    const M = { wing: P.mat(WING, { line: '#0e0a2a' }), wing2: P.mat(WING.map((c, i) => WING[Math.min(4, i + 1)]), { line: '#0a0822' }), cov: P.mat(['#8a80d8', '#5c52b4', '#40368e', '#2c2470', '#1c1652'], { line: '#0a0822' }), tip: P.mat(TIPW, { line: '#2a2448' }) };
    // --- ferne Schwinge (links, hinter Hals und Kopf) ---
    drawWing(P, [[100, 100], [76, 82], [46, 64], [18, 46], [4, 36]], -1, M, 0.92);
    // --- Schweif: weiche, wehende Quaste ---
    P.begin(fur, { round: 9 }).poly([[150, 114], [166, 108], [180, 116], [174, 122], [186, 132], [174, 134], [182, 150], [166, 142], [154, 130]]).end();
    for (const p of [[[164, 116], [176, 128]], [[160, 124], [172, 140]]]) P.dStroke(p, 0.7, 0.4, '#b8b0dc');
    // --- ferne Beine (eine Stufe dunkler) ---
    const leg = (m, pts, r) => P.begin(m, { round: 4 }).stroke(pts, r[0], r[1]).end();
    leg(furD, [[100, 140], [96, 158], [96, 172], [96, 181]], [6.5, 3.4]);
    leg(furD, [[132, 140], [140, 156], [136, 170], [136, 181]], [8, 3.4]);
    const hoofAt = (x, far) => { P.begin(gold, { noShadow: true, round: 2 }).ell(x, 179.5, 5, 2.2).end(); P.begin(hoof, { round: 3 }).poly([[x - 5, 181], [x + 5, 181], [x + 6.5, 189], [x + 1, 189], [x, 186], [x - 1, 189], [x - 6.5, 189]]).end(); };
    hoofAt(96, true); hoofAt(136, true);
    // --- nahe Schwinge (rechts oben, gross) ---
    drawWing(P, [[118, 100], [130, 70], [148, 42], [170, 18], [188, 4]], 1, M, 1);
    // --- Rumpf mit Schulter und Schenkel (eigene Teile -> Muskelzeichnung) ---
    const body = P.begin(fur).ell(122, 126, 40, 22, -0.06).end();
    P.begin(fur, { round: 14 }).ell(104, 122, 18, 20, 0.2).end();                                     // Schulter
    const haunch = P.begin(fur, { round: 16 }).ell(146, 124, 20, 22, -0.2).end();                       // Schenkel
    // --- nahe Beine: Vorderbein mit Knie, Hinterbein mit Sprunggelenk ---
    leg(fur, [[90, 132], [86, 150], [86, 164], [86, 181]], [7.5, 3.6]);
    leg(fur, [[152, 136], [160, 152], [154, 166], [154, 181]], [7, 3.6]);
    for (const x of [86, 154]) P.begin(fur, { round: 3, noShadow: true }).poly([[x - 6, 178], [x - 4, 171], [x, 174], [x + 4, 171], [x + 6, 178]]).end();
    hoofAt(86, false); hoofAt(154, false);
    // --- Hals (geschwungen) ---
    P.begin(fur, { round: 16 }).poly([[94, 56], [106, 42], [118, 66], [126, 100], [112, 128], [92, 124], [88, 100], [90, 78]]).end();
    // --- Brustmähne aus einzelnen Strähnen ---
    for (const [x, y, a, l] of [[94, 70, 1.9, 22], [92, 84, 1.95, 24], [90, 98, 2.0, 26], [92, 110, 1.85, 24], [98, 118, 1.6, 20], [100, 62, 2.2, 16]]) {
      const tx = x + Math.cos(a) * l, ty = y + Math.sin(a) * l;
      P.begin(fur, { round: 5, shadow: 2 }).poly([[x + 6, y - 5], [x - 3, y - 4], [tx - 2, ty - 2], [tx, ty + 2], [x + 4, y + 8]]).end();
    }
    for (const p of [[[86, 88], [80, 100]], [[84, 104], [78, 116]], [[90, 118], [86, 128]]]) P.dStroke(p, 0.7, 0.4, '#b8b0dc');
    // goldene Zeichnungen (Blitz-Schwünge) auf Schulter und Schenkel
    P.onPiece(haunch, () => { const z = [[140, 110], [150, 118], [143, 124], [154, 132]]; P.dStroke(z, 2.6, 1.6, '#b07a24'); P.dStroke(z.map(p => [p[0], p[1] - 1]), 1.9, 1.1, '#f2cc5e'); });
    P.onPiece(body, () => { const z = [[112, 112], [122, 116], [116, 124], [128, 130]]; P.dStroke(z, 2.4, 1.4, '#b07a24'); P.dStroke(z.map(p => [p[0], p[1] - 1]), 1.7, 1, '#f2cc5e'); });
    // --- Kopf: keilförmig, Schnauze nach oben links, grosses Ohr ---
    P.begin(fur, { round: 6 }).poly([[102, 40], [114, 20], [122, 18], [118, 32], [110, 46]]).end();        // Ohr
    P.dPoly([[106, 38], [115, 24], [118, 24], [114, 34], [109, 41]], '#d0b4e4');
    const head = P.begin(fur, { round: 12 }).poly([[50, 34], [56, 27], [68, 25], [82, 22], [96, 24], [106, 34], [106, 48], [98, 58], [84, 56], [66, 48], [54, 42]]).end();
    P.toneShift(head, (x, y) => y > 49 && x < 100, 1);                                                   // Unterkiefer im Schatten
    P.dEll(52, 33, 4, 3.2, '#2a2240'); P.dEll(51, 32, 1.4, 1, '#8a82a8');                                // Nase
    P.dStroke([[54, 40], [64, 46]], 0.8, 0.6, '#8a82b0');                                                  // Maul
    P.dPoly([[84, 26], [88, 22], [92, 26], [88, 30]], '#e4b444'); P.px(88, 25, '#fff6c8');                 // goldene Stirnraute
    if (kind === 'b') P.eyeClosed(78, 36, 6, 4, { line: '#1c1630' });
    else if (kind === 'h') P.eyeHurt(78, 36, 5, 4, { side: 1, line: '#1c1630' });
    else { P.eye(78, 35, 6.5, 4.6, '#e8b030', { line: '#1c1630', lookX: -0.7, lookY: -0.3, iris: 0.9 }); P.dStroke([[70, 33], [66, 31]], 0.7, 0.4, '#1c1630'); }
    if (kind === 'h') P.dEll(60, 46, 3.5, 2.5, '#2a2240');
    // --- Geweih: zwei goldene, geschwungene Stangen mit je drei Sprossen ---
    const ant = (pts, r0, r1) => P.begin(gold, { round: 3, noShadow: true }).stroke(pts, r0, r1).end();
    ant([[84, 24], [78, 14], [70, 8], [60, 6]], 3.2, 1.8); ant([[96, 24], [104, 14], [114, 8], [126, 8]], 3.2, 1.8);
    ant([[78, 15], [80, 6], [84, 1]], 2.2, 1.2); ant([[70, 9], [66, 2], [62, -1]], 2, 1.1);
    ant([[104, 15], [104, 6], [108, 1]], 2.2, 1.2); ant([[114, 9], [120, 2], [124, -1]], 2, 1.1);
    // --- Krone aus Blitzen: gezackter Bogen über dem Kopf zwischen den Geweihspitzen ---
    if (kind !== 'h') {
      P.begin(bolt, { round: 3, noShadow: true }).poly([[60, 6], [66, 12], [72, 4], [78, 12], [86, 2], [92, 12], [100, 2], [106, 12], [114, 4], [120, 12], [126, 8], [124, 14], [118, 16], [112, 10], [106, 17], [100, 8], [92, 17], [86, 8], [78, 17], [72, 10], [66, 17], [62, 12]]).end();
      for (const [x, y] of [[56, 3], [130, 4], [90, 22], [66, 20], [114, 21]]) { P.px(x, y, '#ffffff'); for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) P.px(x + a, y + b, '#ffe98c'); }
    } else {
      P.begin(bolt, { round: 2, noShadow: true }).poly([[60, 6], [66, 12], [72, 4], [76, 9], [70, 14], [66, 17], [62, 12]]).end();
      P.begin(bolt, { round: 2, noShadow: true }).poly([[126, 8], [120, 12], [114, 4], [110, 9], [116, 14], [118, 16], [124, 14]]).end();
      P.dEll(132, 30, 3, 4, '#7ab8ff'); P.dEll(132, 28, 1.5, 1.5, '#e8f4ff');                                // Schweisstropfen
    }
  },
  back(P) {
    const fur = P.mat(FUR, { line: '#2a2448' }), wing = P.mat(WING, { line: '#0e0a2a' }), wingL = P.mat(WING.map((c, i) => WING[Math.max(0, i - 1)]), { line: '#120e34' });
    const tip = P.mat(TIPW, { line: '#2a2448' }), gold = P.mat(GOLD, { line: '#3a2208', gloss: true }), bolt = P.mat(BOLT, { line: '#6a4208', gloss: true, soft: 0.5 }), hoof = P.mat(HOOF, { line: '#06040e', gloss: true });
    const M = { wing: P.mat(WING, { line: '#0e0a2a' }), wing2: P.mat(WING.map((c, i) => WING[Math.min(4, i + 1)]), { line: '#0a0822' }), cov: P.mat(['#8a80d8', '#5c52b4', '#40368e', '#2c2470', '#1c1652'], { line: '#0a0822' }), tip: P.mat(TIPW, { line: '#2a2448' }) };
    drawWing(P, [[56, 76], [40, 56], [24, 36], [10, 18], [2, 8]], -1, M, 0.72);
    drawWing(P, [[72, 76], [88, 56], [104, 36], [118, 18], [126, 8]], 1, M, 0.72);
    for (const x of [46, 82]) { P.begin(fur).stroke([[x, 100], [x, 118]], 5, 4).end(); P.begin(gold, { noShadow: true }).ell(x, 118, 5, 2).end(); P.begin(hoof).poly([[x - 5, 119], [x + 5, 119], [x + 6, 126], [x - 6, 126]]).end(); }
    const body = P.begin(fur).ell(64, 92, 26, 18).end();
    P.onPiece(body, () => { for (const z of [[[50, 84], [56, 88], [52, 94], [58, 98]], [[78, 84], [72, 88], [76, 94], [70, 98]]]) { P.dStroke(z, 1.8, 1.2, '#b07a24'); P.dStroke(z.map(p => [p[0], p[1] - 0.7]), 1.3, 0.9, '#f2cc5e'); } });
    P.begin(fur, { round: 6 }).ell(64, 104, 8, 7).end();
    P.begin(fur).stroke([[64, 84], [64, 62], [64, 46]], 12, 10).end();
    P.begin(fur).poly([[50, 36], [40, 26], [44, 40]]).end(); P.begin(fur).poly([[78, 36], [88, 26], [84, 40]]).end();
    P.begin(fur, { round: 10 }).ell(64, 38, 14, 12).end();
    for (const s of [[[58, 28], [52, 18], [46, 10]], [[70, 28], [76, 18], [82, 10]]]) P.begin(gold, { round: 3, noShadow: true }).stroke(s, 2.6, 1.6).end();
    for (const s of [[[54, 21], [58, 12], [58, 6]], [[74, 21], [70, 12], [70, 6]]]) P.begin(gold, { round: 2, noShadow: true }).stroke(s, 1.8, 1.1).end();
    P.begin(bolt, { round: 2, noShadow: true }).poly([[46, 10], [50, 6], [54, 10], [58, 4], [62, 9], [64, 3], [66, 9], [70, 4], [74, 10], [78, 6], [82, 10], [80, 12], [76, 9], [70, 13], [66, 8], [62, 13], [58, 8], [54, 13], [50, 9], [48, 12]]).end();
  }
};
