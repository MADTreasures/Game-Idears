// VOLTIGO (Nr. 17, Elektro): Blitzwicht – Entwicklung von Blitzel. Schlanker gelber Blitzfuchs auf vier Beinen,
// hohe Ohren, Mähne aus Blitzzacken, riesiger Blitzschweif, orange Läufe, Zickzack-Streifen, Funkenbacken.
'use strict';
const FUR = ['#fff8c0', '#ffd93e', '#f2b62a', '#c8781c', '#8a4614'], CREAM = ['#ffffff', '#fff8de', '#ffeab4', '#e4c07a', '#b88a4a'];
const BOLT = ['#ffffff', '#fffbd0', '#fff27a', '#ffd23a', '#f0a020'], GLOW = ['#ffd860', '#ffb028', '#f48a14', '#d0620c', '#9a400a'];
const SOCK = ['#f8b060', '#e08a2e', '#c0661c', '#8e4412', '#5e2a0c'];
const STRIPE = '#9a5214', LINE = '#40220a';
function boltShape(P, c, w0, w1, g) {
  g = g || 0; c = c.map(p => p.slice()); const n = c.length - 1;
  if (g) { const ex = (a, b) => { const dx = a[0] - b[0], dy = a[1] - b[1], l = Math.hypot(dx, dy); a[0] += dx / l * g * 1.6; a[1] += dy / l * g * 1.6; }; ex(c[n], c[n - 1]); ex(c[0], c[1]); w0 += g; w1 += g; }
  for (let i = 0; i < n; i++) {
    const a = c[i], b = c[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l;
    const wa = w0 + (w1 - w0) * i / n, wb = i === n - 1 ? 0.6 + g : w0 + (w1 - w0) * (i + 1) / n;
    P.poly([[a[0] + nx * wa, a[1] + ny * wa], [b[0] + nx * wb, b[1] + ny * wb], [b[0] - nx * wb, b[1] - ny * wb], [a[0] - nx * wa, a[1] - ny * wa]]);
  }
}
function bolt2(P, mo, mi, c, w0, w1) { P.begin(mo, { round: 3 }); boltShape(P, c, w0, w1, 2.6); P.end(); P.begin(mi, { round: 4, noShadow: true }); boltShape(P, c, w0, w1); P.end(); }
// Zacken: [Basis-x, Basis-y, halbe Breite, Spitze]
function crown2(P, mo, mi, sp) {
  const tri = (k) => { for (const [bx, by, hw, t] of sp) { const dx = t[0] - bx, dy = t[1] - by, l = Math.hypot(dx, dy), px = -dy / l, py = dx / l; P.poly([[bx - px * (hw - k) - dx / l * 4, by - py * (hw - k) - dy / l * 4], [bx - px * (hw - k), by - py * (hw - k)], [t[0] - dx / l * k * 1.6, t[1] - dy / l * k * 1.6], [bx + px * (hw - k), by + py * (hw - k)], [bx + px * (hw - k) - dx / l * 4, by + py * (hw - k) - dy / l * 4]]); } };
  P.begin(mo, { round: 3 }); tri(0); P.end(); P.begin(mi, { round: 4, noShadow: true }); tri(2.6); P.end();
}
function spark(P, x, y, r, col) { P.dStroke([[x - r, y], [x + r, y]], 0.7, 0.5, col); P.dStroke([[x, y - r], [x, y + r]], 0.7, 0.5, col); P.dEll(x, y, 1.3, 1.3, '#ffffff'); }
function zig(P, pts, r) { P.dStroke(pts, r, r * 0.55, STRIPE); }
module.exports = {
  size: 160,
  front(P, kind) {
    const fur = P.mat(FUR, { line: LINE }), furD = P.mat(FUR.map((c, i) => FUR[Math.min(4, i + 1)]), { line: '#36200a' });
    const cream = P.mat(CREAM, { line: '#6a4414' }), bolt = P.mat(BOLT, { gloss: true, soft: 0.6, noOutline: true }), glow = P.mat(GLOW, { line: '#5a2a06', soft: 0.5 });
    const sock = P.mat(SOCK, { line: '#3a1806' }), sockD = P.mat(SOCK.map((c, i) => SOCK[Math.min(4, i + 1)]), { line: '#2a1004' });
    const earIn = P.mat(['#fff0e0', '#ffc8a0', '#f0986a', '#c06a44', '#8a4428'], { line: '#4a2010' });
    // --- riesiger Blitzschweif ---
    const tail = P.begin(fur, { round: 7 }).stroke([[118, 98], [132, 90], [138, 78]], 9, 8).end();
    P.onPiece(tail, () => { zig(P, [[126, 90], [131, 95]], 1.4); zig(P, [[132, 82], [138, 86]], 1.4); });
    bolt2(P, glow, bolt, [[134, 84], [154, 62], [140, 56], [152, 34], [138, 30], [146, 4]], 10, 6);
    for (const sg of [[[138, 78], [151, 63]], [[143, 50], [150, 37]], [[140, 24], [144, 10]]]) P.dStroke(sg, 0.9, 0.5, '#ffffff');
    // --- ferne Beine (dunkler) ---
    const legF = (pts, m, mS) => { P.begin(m, { round: 5 }).stroke(pts.slice(0, 2), 7, 5.5).end(); P.begin(mS, { round: 4 }).stroke(pts.slice(1), 5.5, 4.5).end(); };
    legF([[56, 106], [50, 128], [48, 146]], furD, sockD); P.begin(sockD, { round: 3 }).ell(45, 148, 7, 4).end();
    legF([[116, 112], [126, 128], [122, 146]], furD, sockD); P.begin(sockD, { round: 3 }).ell(119, 148, 7, 4).end();
    // --- Blitzmähne entlang Nacken und Rücken ---
    crown2(P, glow, bolt, [[64, 70, 7, [62, 38]], [76, 76, 7, [80, 46]], [88, 82, 7, [98, 56]], [100, 86, 6, [114, 66]], [110, 88, 5, [126, 76]]]);
    // --- Rumpf: Brust, Leib, Keule ---
    const body = P.begin(fur, { round: 16 }).ell(90, 106, 36, 19, -0.05).end();
    P.onPiece(body, () => { zig(P, [[84, 90], [90, 96], [84, 101], [90, 106]], 1.8); zig(P, [[96, 92], [102, 98], [96, 103], [102, 108]], 1.8); });
    P.begin(cream, { round: 8 }).poly([[66, 118], [80, 120], [100, 122], [110, 118], [104, 126], [86, 128], [70, 126]]).end();
    const haunch = P.begin(fur, { round: 14 }).ell(118, 104, 17, 19, -0.3).end();
    P.onPiece(haunch, () => zig(P, [[116, 92], [123, 98], [116, 104], [124, 110]], 1.8));
    // --- nahe Beine mit orangen Läufen ---
    const leg = (pts, r) => { P.begin(fur, { round: 5 }).stroke(pts.slice(0, 2), r, 6).end(); P.begin(sock, { round: 4 }).stroke(pts.slice(1), 6, 5).end(); };
    leg([[124, 112], [134, 130], [130, 148]], 9); P.begin(sock, { round: 3 }).ell(127, 150, 9, 5).end();
    leg([[70, 108], [66, 130], [64, 148]], 9); P.begin(sock, { round: 3 }).ell(60, 150, 9, 5).end();
    for (const x of [55, 60, 65, 122, 127, 132]) P.dStroke([[x, 148], [x, 153]], 0.5, 0.5, '#5e2a0c');
    // --- Hals und Brustkrause ---
    P.begin(fur, { round: 12 }).poly([[44, 66], [64, 54], [78, 70], [80, 96], [66, 112], [50, 102], [44, 84]]).end();
    P.begin(cream, { round: 9 }).poly([[40, 78], [52, 80], [60, 90], [66, 86], [70, 98], [76, 96], [72, 110], [64, 112], [62, 120], [56, 110], [48, 112], [48, 100], [40, 98], [42, 90]]).end();
    // --- fernes Ohr ---
    P.begin(furD, { round: 6 }).poly([[60, 46], [72, 8], [80, 44], [72, 54]]).end();
    // --- Kopf mit langer Schnauze ---
    const head = P.begin(fur, { round: 12 }).ell(48, 56, 22, 18).poly([[30, 50], [10, 64], [12, 70], [30, 76], [46, 72]]).end();
    P.toneShift(head, (x, y) => y > 68 && x > 30, 1);
    P.begin(cream, { round: 5 }).poly([[12, 70], [24, 70], [38, 72], [46, 76], [38, 80], [24, 78]]).end();
    // Wangenbüschel
    P.begin(fur, { round: 4 }).poly([[56, 66], [76, 62], [68, 70], [80, 74], [66, 76], [72, 84], [56, 76]]).end();
    // --- nahes Ohr mit Innenfell ---
    P.begin(fur, { round: 6 }).poly([[36, 46], [40, 4], [56, 40], [50, 48]]).end();
    P.dPoly([[40, 42], [42, 14], [51, 38], [47, 43]], '#f0986a'); P.dPoly([[42, 38], [43, 20], [48, 36]], '#ffc8a0');
    P.dStroke([[38, 6], [40, 14]], 1.2, 0.6, '#c06a1c');
    // Stirnstreifen
    P.onPiece(head, () => { zig(P, [[56, 42], [62, 47], [56, 51], [62, 56]], 1.6); });
    // Funkenbacke
    P.onPiece(head, () => { P.dEll(58, 68, 5, 4, '#ee6a34'); P.dEll(57, 67, 3, 2, '#ffa066'); });
    // Augen (schmaler, entschlossen)
    const ln = '#2a1606';
    if (kind === 'b') { P.eyeClosed(28, 58, 4.5, 6, { line: ln }); P.eyeClosed(46, 56, 7, 8, { line: ln }); }
    else if (kind === 'h') { P.eyeHurt(28, 58, 4, 6, { side: 1, line: ln }); P.eyeHurt(46, 56, 6, 7, { side: -1, line: ln }); }
    else { P.eye(28, 58, 4.5, 7, '#2a6ac8', { line: ln, lookX: -0.7, iris: 0.85 }); P.eye(46, 56, 7, 8, '#2a6ac8', { line: ln, lookX: -0.6, iris: 0.85 }); }
    P.dStroke([[22, 49], [33, 51]], 1, 0.7, ln); P.dStroke([[38, 46], [54, 48]], 1.2, 0.8, ln);    // Brauen
    // Nase und Maul
    P.dEll(11, 66, 3.2, 2.6, '#2a1606'); P.dEll(10, 65, 1.2, 0.9, '#8a6a4a');
    if (kind === 'h') { P.dEll(26, 77, 6, 4, '#3a1808'); P.dEll(26, 78, 3.5, 2, '#e8607a'); P.dEll(84, 30, 3, 4, '#7ac8ff'); P.dEll(84, 28, 1.5, 1.5, '#e8f8ff'); }
    else { P.dStroke([[13, 72], [22, 74], [34, 74], [40, 71]], 0.8, 0.8, '#3a2008'); P.dPoly([[24, 74], [26, 78], [28, 74]], '#ffffff'); }
    // Fellstriche
    for (const [a, b] of [[[96, 112], [100, 115]], [[80, 110], [84, 113]], [[30, 46], [34, 49]]]) P.dStroke([a, b], 0.6, 0.4, '#c8781c');
    // Funken
    for (const [x, y, r] of [[10, 22, 4], [104, 30, 3.5], [148, 108, 3], [8, 112, 3], [96, 150, 2.5]]) spark(P, x, y, r, '#46c4ff');
  },
  back(P) {
    const fur = P.mat(FUR, { line: LINE }), furD = P.mat(FUR.map((c, i) => FUR[Math.min(4, i + 1)]), { line: '#36200a' });
    const bolt = P.mat(BOLT, { gloss: true, soft: 0.6, noOutline: true }), glow = P.mat(GLOW, { line: '#5a2a06', soft: 0.5 });
    const sock = P.mat(SOCK, { line: '#3a1806' }), sockD = P.mat(SOCK.map((c, i) => SOCK[Math.min(4, i + 1)]), { line: '#2a1004' });
    // Blitzschweif links oben
    const tail = P.begin(fur, { round: 6 }).stroke([[48, 92], [34, 84], [28, 72]], 8, 7).end();
    P.onPiece(tail, () => zig(P, [[38, 86], [34, 92]], 1.3));
    bolt2(P, glow, bolt, [[30, 76], [10, 56], [24, 50], [10, 28], [24, 24], [14, 2]], 9, 5);
    for (const sg of [[[26, 70], [13, 57]], [[20, 44], [12, 31]]]) P.dStroke(sg, 0.8, 0.5, '#ffffff');
    // Hinterbeine
    for (const [x, d] of [[42, -1], [86, 1]]) { P.begin(fur, { round: 6 }).stroke([[x, 100], [x + d * 4, 112]], 8, 6).end(); P.begin(sock, { round: 4 }).stroke([[x + d * 4, 110], [x + d * 4, 120]], 6, 5).end(); P.begin(sock, { round: 3 }).ell(x + d * 4, 122, 8, 4).end(); }
    // Rumpf von hinten mit Mähne
    crown2(P, glow, bolt, [[50, 62, 6, [34, 40]], [58, 56, 6, [50, 30]], [66, 54, 6, [70, 26]], [74, 56, 6, [88, 32]], [80, 64, 6, [100, 46]]]);
    const body = P.begin(fur, { round: 16 }).ell(64, 92, 30, 24).end();
    P.onPiece(body, () => { for (const x of [54, 64, 74]) zig(P, [[x - 3, 80], [x + 3, 86], [x - 3, 92], [x + 3, 98]], 1.8); });
    // Kopf mit hohen Ohren
    P.begin(fur, { round: 6 }).poly([[50, 40], [40, 2], [62, 34]]).end(); P.begin(fur, { round: 6 }).poly([[78, 40], [92, 2], [70, 34]]).end();
    P.dStroke([[40, 4], [42, 12]], 1.2, 0.6, '#c06a1c'); P.dStroke([[92, 4], [90, 12]], 1.2, 0.6, '#c06a1c');
    P.begin(fur, { round: 4 }).poly([[46, 50], [30, 48], [38, 56], [30, 62], [46, 62]]).end(); P.begin(fur, { round: 4 }).poly([[84, 50], [100, 48], [92, 56], [100, 62], [84, 62]]).end();
    const head = P.begin(fur, { round: 12 }).ell(65, 48, 22, 18).end();
    P.onPiece(head, () => zig(P, [[62, 34], [68, 39], [62, 43], [68, 48]], 1.5));
    P.toneShift(head, (x, y) => y > 58, 1);
    for (const [x, y] of [[110, 20], [116, 96], [8, 108]]) spark(P, x, y, 3, '#46c4ff');
  }
};
