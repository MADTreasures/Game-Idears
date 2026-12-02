// VOLTIGO (Nr. 17, Elektro): Blitzwicht – Entwicklung von Blitzel. Schlanker gelber Blitzfuchs auf vier Beinen,
// hohe Ohren, Mähne aus Blitzzacken, riesiger Blitzschweif, orange Läufe, Zickzack-Streifen, Funkenbacken.
'use strict';
const FUR = ['#fff8c0', '#ffd93e', '#f2b62a', '#c8781c', '#8a4614'], CREAM = ['#ffffff', '#fff8de', '#ffeab4', '#e4c07a', '#b88a4a'];
const BOLT = ['#ffffff', '#fffbd0', '#fff27a', '#ffd23a', '#f0a020'], GLOW = ['#ffd860', '#ffb028', '#f48a14', '#d0620c', '#9a400a'];
const SOCK = ['#ffd890', '#f6aa48', '#dc862c', '#a85a1a', '#6e3410'];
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
    const tail = P.begin(fur, { round: 7 }).stroke([[118, 98], [130, 92], [134, 80]], 9, 8).end();
    P.onPiece(tail, () => { zig(P, [[124, 92], [129, 97]], 1.4); zig(P, [[129, 84], [135, 88]], 1.4); });
    bolt2(P, glow, bolt, [[130, 86], [148, 64], [135, 58], [146, 36], [133, 32], [140, 9]], 9, 6);
    for (const sg of [[[134, 80], [146, 65]], [[138, 52], [145, 39]], [[135, 26], [138, 14]]]) P.dStroke(sg, 0.9, 0.5, '#ffffff');
    // --- ferne Beine (dunkler) ---
    const legF = (pts, m, mS) => { P.begin(m, { round: 5 }).stroke(pts.slice(0, 2), 7, 5).end(); P.begin(mS, { round: 4 }).stroke(pts.slice(1), 5, 4).end(); };
    legF([[56, 106], [50, 128], [48, 146]], furD, sockD); P.begin(sockD, { round: 3 }).ell(45, 148, 7, 4).end();
    legF([[116, 112], [126, 128], [122, 146]], furD, sockD); P.begin(sockD, { round: 3 }).ell(119, 148, 7, 4).end();
    // --- Blitzmähne entlang Nacken und Rücken ---
    crown2(P, glow, bolt, [[64, 70, 7, [62, 38]], [76, 76, 7, [80, 46]], [88, 82, 7, [98, 56]], [100, 86, 6, [114, 66]], [110, 88, 5, [126, 76]]]);
    // --- Rumpf: Brust, Leib, Keule ---
    const body = P.begin(fur, { round: 16 }).ell(90, 106, 36, 19, -0.05).poly([[50, 74], [66, 60], [82, 76], [84, 100], [62, 112], [52, 96]]).end();
    P.onPiece(body, () => { zig(P, [[84, 90], [90, 96], [84, 101], [90, 106]], 1.8); zig(P, [[96, 92], [102, 98], [96, 103], [102, 108]], 1.8); });
    P.begin(cream, { round: 8 }).poly([[66, 118], [80, 120], [100, 122], [110, 118], [104, 126], [86, 128], [70, 126]]).end();
    const haunch = P.begin(fur, { round: 14 }).ell(118, 104, 17, 19, -0.3).end();
    P.onPiece(haunch, () => zig(P, [[116, 92], [123, 98], [116, 104], [124, 110]], 1.8));
    // --- nahe Beine mit orangen Läufen ---
    const leg = (pts, r) => { P.begin(fur, { round: 5 }).stroke(pts.slice(0, 2), r, 5.5).end(); P.begin(sock, { round: 4 }).stroke(pts.slice(1), 5.5, 4.2).end(); };
    leg([[124, 112], [134, 130], [130, 148]], 9); P.begin(sock, { round: 3 }).ell(127, 150, 9, 5).end();
    leg([[70, 108], [66, 130], [64, 148]], 9); P.begin(sock, { round: 3 }).ell(60, 150, 9, 5).end();
    for (const x of [55, 60, 65, 122, 127, 132]) P.dStroke([[x, 148], [x, 153]], 0.5, 0.5, '#5e2a0c');
    // --- Brustkrause (zottig, unter dem Kinn) ---
    P.begin(cream, { round: 9 }).poly([[34, 72], [60, 70], [70, 84], [72, 98], [68, 108], [63, 103], [60, 116], [54, 105], [47, 110], [46, 99], [39, 97], [42, 88], [35, 84]]).end();
    for (const [a, b] of [[[50, 90], [53, 96]], [[60, 92], [62, 99]], [[44, 84], [46, 89]]]) P.dStroke([a, b], 0.6, 0.4, '#e0b874');
    // --- fernes Ohr ---
    P.begin(furD, { round: 6 }).poly([[58, 46], [72, 10], [80, 44], [72, 54]]).end();
    // --- Kopf mit langer Schnauze ---
    const head = P.begin(fur, { round: 12 }).ell(46, 57, 25, 20).poly([[28, 50], [10, 64], [12, 70], [28, 77], [44, 74]]).end();
    P.toneShift(head, (x, y) => y > 68 && x > 30, 1);
    P.begin(cream, { round: 5 }).poly([[12, 70], [24, 70], [38, 72], [46, 76], [38, 80], [24, 78]]).end();
    // Wangenbüschel
    P.begin(fur, { round: 4 }).poly([[58, 64], [80, 60], [72, 68], [84, 72], [70, 76], [76, 84], [58, 78]]).end();
    // --- nahes Ohr mit Innenfell ---
    P.begin(fur, { round: 6 }).poly([[34, 46], [38, 6], [56, 40], [50, 48]]).end();
    P.dPoly([[38, 42], [40, 16], [51, 38], [47, 43]], '#f0986a'); P.dPoly([[40, 38], [41, 22], [48, 36]], '#ffc8a0');
    P.dStroke([[36, 8], [38, 16]], 1.2, 0.6, '#c06a1c');
    // Stirnstreifen
    P.onPiece(head, () => { zig(P, [[56, 42], [62, 47], [56, 51], [62, 56]], 1.6); });
    // Funkenbacke
    P.onPiece(head, () => { P.dEll(58, 69, 5, 4, '#ee6a34'); P.dEll(57, 68, 3, 2, '#ffa066'); });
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
    bolt2(P, glow, bolt, [[30, 76], [12, 58], [25, 52], [12, 30], [25, 26], [17, 8]], 8, 5);
    for (const sg of [[[26, 70], [13, 57]], [[20, 44], [12, 31]]]) P.dStroke(sg, 0.8, 0.5, '#ffffff');
    // Hinterbeine
    for (const [x, d] of [[42, -1], [86, 1]]) { P.begin(fur, { round: 6 }).stroke([[x, 100], [x + d * 4, 112]], 8, 6).end(); P.begin(sock, { round: 4 }).stroke([[x + d * 4, 110], [x + d * 4, 120]], 6, 5).end(); P.begin(sock, { round: 3 }).ell(x + d * 4, 122, 8, 4).end(); }
    // Rumpf von hinten mit Mähne
    crown2(P, glow, bolt, [[48, 66, 7, [20, 50]], [52, 60, 7, [28, 30]], [60, 56, 6, [50, 16]], [68, 56, 6, [78, 16]], [76, 60, 7, [100, 30]], [80, 66, 7, [108, 50]]]);
    const body = P.begin(fur, { round: 16 }).ell(64, 94, 30, 23).ell(64, 72, 20, 16).end();
    P.onPiece(body, () => { for (const x of [50, 78]) zig(P, [[x - 3, 84], [x + 3, 90], [x - 3, 96], [x + 3, 102]], 1.8); });
    for (const [x, d] of [[42, -1], [86, 1]]) { const t = P.begin(fur, { round: 10 }).ell(x, 104, 13, 13, d * 0.3).end(); P.onPiece(t, () => zig(P, [[x + d * 1, 96], [x + d * 6, 100], [x + d * 1, 104], [x + d * 6, 108]], 1.4)); }
    // Blitzkamm entlang der Wirbelsäule
    crown2(P, glow, bolt, [[64, 100, 5, [64, 86]], [64, 88, 5, [64, 74]], [64, 76, 5, [64, 62]]]);
    for (const [x, d] of [[42, -1], [86, 1]]) P.begin(sock, { round: 3 }).ell(x + d * 4, 122, 8, 4).end();
    // Kopf mit hohen Ohren
    P.begin(fur, { round: 6 }).poly([[48, 42], [40, 6], [62, 36]]).end(); P.begin(fur, { round: 6 }).poly([[80, 42], [90, 6], [68, 36]]).end();
    P.dStroke([[40, 8], [42, 16]], 1.2, 0.6, '#c06a1c'); P.dStroke([[90, 8], [88, 16]], 1.2, 0.6, '#c06a1c');
    P.begin(fur, { round: 4 }).poly([[46, 52], [28, 50], [36, 58], [28, 64], [46, 64]]).end(); P.begin(fur, { round: 4 }).poly([[84, 52], [102, 50], [94, 58], [102, 64], [84, 64]]).end();
    const head = P.begin(fur, { round: 14 }).ell(65, 50, 25, 20).poly([[42, 58], [88, 58], [84, 68], [78, 64], [72, 72], [65, 66], [58, 72], [52, 64], [46, 68]]).end();
    P.onPiece(head, () => { zig(P, [[62, 36], [68, 41], [62, 45], [68, 50]], 1.5); for (const [a, b] of [[[48, 50], [51, 54]], [[80, 50], [83, 54]]]) P.dStroke([a, b], 0.6, 0.4, '#c8781c'); });
    for (const [x, y] of [[110, 20], [116, 96], [8, 108]]) spark(P, x, y, 3, '#46c4ff');
  }
};
