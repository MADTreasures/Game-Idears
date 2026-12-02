// BLITZEL (Nr. 11, Elektro): Funkentier – kleiner gelber Zweibeiner mit Blitz-Krone auf dem Kopf, grossem Blitzschweif,
// cremefarbenem Bauch, braunen Zickzack-Streifen, roten Funkenbacken und knisternden Funken.
'use strict';
const FUR = ['#fff8c0', '#ffd93e', '#f2b62a', '#c8781c', '#8a4614'], CREAM = ['#ffffff', '#fff8de', '#ffeab4', '#e4c07a', '#b88a4a'];
const BOLT = ['#ffffff', '#fffbd0', '#fff27a', '#ffd23a', '#f0a020'], GLOW = ['#ffd860', '#ffb028', '#f48a14', '#d0620c', '#9a400a'], PAW = ['#fff6dc', '#ffe2a2', '#eebe66', '#c48836', '#86561e'];
const STRIPE = '#9a5214', LINE = '#40220a';
// Blitz aus Segmenten (jedes Segment ein Viereck mit Breite w0 -> w1), alles in EINEM Teil
function boltShape(P, c, w0, w1, g) {
  g = g || 0; c = c.map(p => p.slice()); const n = c.length - 1;
  if (g) { const ex = (a, b) => { const dx = a[0] - b[0], dy = a[1] - b[1], l = Math.hypot(dx, dy); a[0] += dx / l * g * 1.6; a[1] += dy / l * g * 1.6; }; ex(c[n], c[n - 1]); ex(c[0], c[1]); w0 += g; w1 += g; }
  for (let i = 0; i < n; i++) {
    const a = c[i], b = c[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l;
    const wa = w0 + (w1 - w0) * i / n, wb = i === n - 1 ? 0.6 + g : w0 + (w1 - w0) * (i + 1) / n;
    P.poly([[a[0] + nx * wa, a[1] + ny * wa], [b[0] + nx * wb, b[1] + ny * wb], [b[0] - nx * wb, b[1] - ny * wb], [a[0] - nx * wa, a[1] - ny * wa]]);
  }
}
// Blitz mit orangem Leuchtrand: aussen kräftig orange, innen hell
function bolt2(P, mo, mi, c, w0, w1) { P.begin(mo, { round: 3 }); boltShape(P, c, w0, w1, 2.6); P.end(); P.begin(mi, { round: 4, noShadow: true }); boltShape(P, c, w0, w1); P.end(); }
// Blitz-Krone aus Zacken: [Basis-x, Basis-y, halbe Breite, Spitze]
function crown2(P, mo, mi, sp) {
  const tri = (k) => { for (const [bx, by, hw, t] of sp) { const dx = t[0] - bx, dy = t[1] - by, l = Math.hypot(dx, dy); P.poly([[bx - hw + k, by + 4], [bx - hw + k, by], [t[0] - dx / l * k * 1.6, t[1] - dy / l * k * 1.6], [bx + hw - k, by], [bx + hw - k, by + 4]]); } };
  P.begin(mo, { round: 3 }); tri(0); P.end(); P.begin(mi, { round: 4, noShadow: true }); tri(2.6); P.end();
}
// kleiner Funke (Kreuz mit hellem Kern)
function spark(P, x, y, r, col) { P.dStroke([[x - r, y], [x + r, y]], 0.7, 0.5, col); P.dStroke([[x, y - r], [x, y + r]], 0.7, 0.5, col); P.dEll(x, y, 1.3, 1.3, '#ffffff'); }
// Zickzack-Streifen (dunkel mit hellerem Rand)
function zig(P, pts, r) { P.dStroke(pts, r, r * 0.55, STRIPE); }
module.exports = {
  size: 160,
  front(P, kind) {
    const fur = P.mat(FUR, { line: LINE }), furD = P.mat(FUR.map((c, i) => FUR[Math.min(4, i + 1)]), { line: '#36200a' });
    const cream = P.mat(CREAM, { line: '#6a4414' }), bolt = P.mat(BOLT, { gloss: true, soft: 0.6, noOutline: true }), glow = P.mat(GLOW, { line: '#5a2a06', soft: 0.5 }), paw = P.mat(PAW, { line: LINE });
    // --- Blitzschweif (hinter dem Körper) ---
    const tail = P.begin(fur, { round: 6 }).stroke([[96, 130], [112, 126], [122, 116]], 8, 7).end();
    P.onPiece(tail, () => { zig(P, [[106, 122], [110, 128]], 1.4); zig(P, [[114, 118], [119, 124]], 1.4); });
    bolt2(P, glow, bolt, [[116, 120], [138, 98], [124, 92], [146, 64], [133, 58], [151, 20]], 9, 6);
    for (const s of [[[120, 114], [134, 99]], [[130, 88], [144, 68]], [[140, 54], [149, 32]]]) P.dStroke(s, 0.9, 0.5, '#ffffff');
    // --- fernes Bein und Fuss ---
    P.begin(furD).ell(102, 134, 15, 14).end();
    P.begin(paw).ell(106, 149, 13, 7).end();
    // --- ferner Arm (hinter dem Körper, links) ---
    P.begin(furD, { round: 5 }).stroke([[64, 98], [52, 104], [44, 106]], 6, 5).end();
    P.begin(paw, { round: 4 }).ell(41, 106, 6, 5).end();
    P.dStroke([[37, 104], [39, 106]], 0.5, 0.5, '#a8742e'); P.dStroke([[37, 108], [39, 109]], 0.5, 0.5, '#a8742e');
    // --- Rumpf ---
    const body = P.begin(fur).ell(82, 114, 30, 33).end();
    P.onPiece(body, () => { zig(P, [[104, 90], [111, 96], [104, 101], [112, 107]], 2); zig(P, [[107, 111], [113, 116], [106, 121], [112, 127]], 2); });
    // Bauch mit zottigem Brustfell oben
    const belly = P.begin(cream, { round: 13 }).poly([[60, 102], [64, 96], [68, 100], [72, 93], [76, 99], [81, 93], [85, 100], [90, 97], [96, 112], [94, 132], [84, 144], [70, 144], [60, 134], [56, 118]]).end();
    for (const [a, b] of [[[68, 108], [71, 111]], [[64, 122], [67, 125]], [[78, 132], [81, 135]], [[84, 112], [87, 115]]]) P.dStroke([a, b], 0.6, 0.4, '#e0b874');
    // --- nahes Bein (Keule) und Fuss ---
    const thigh = P.begin(fur).ell(86, 136, 17, 15).end();
    P.onPiece(thigh, () => zig(P, [[94, 126], [99, 131], [94, 135], [99, 140]], 1.6));
    P.begin(paw).ell(72, 150, 17, 8).end();
    for (const x of [62, 70, 78]) P.dStroke([[x, 147], [x - 1, 153]], 0.6, 0.6, '#a8742e');
    // --- naher Arm (vor der Brust, nach links vorgestreckt) ---
    P.begin(fur, { round: 5 }).stroke([[94, 102], [82, 110], [68, 112]], 7.5, 5.5).end();
    P.begin(paw, { round: 4 }).ell(64, 112, 7, 6).end();
    P.dStroke([[59, 109], [61, 112]], 0.5, 0.5, '#a8742e'); P.dStroke([[60, 114], [63, 117]], 0.5, 0.5, '#a8742e');
    // --- Blitz-Krone (hinter dem Kopf) ---
    crown2(P, glow, bolt, [[42, 42, 6, [32, 22]], [52, 36, 7, [48, 6]], [62, 38, 6, [68, 14]], [80, 36, 6, [76, 12]], [92, 32, 7, [96, 3]], [104, 38, 6, [114, 14]]]);
    // --- Kopf mit Schnauze ---
    const head = P.begin(fur).ell(74, 60, 37, 29).ell(44, 70, 22, 15, -0.1).end();
    // Wangenbüschel (zottig, nach hinten)
    P.begin(fur, { round: 5 }).poly([[96, 70], [118, 64], [110, 72], [122, 76], [108, 80], [116, 88], [96, 84]]).end();
    P.toneShift(head, (x, y) => y > 80 && x > 50, 1);
    // helle Schnauze / Unterkiefer
    P.begin(cream, { round: 7 }).poly([[22, 72], [34, 70], [50, 72], [58, 78], [50, 86], [36, 86], [24, 80]]).end();
    // Zickzack-Streifen auf der Stirn
    P.onPiece(head, () => { zig(P, [[84, 36], [91, 42], [85, 47], [92, 53]], 1.8); zig(P, [[99, 42], [104, 48], [98, 53], [103, 59]], 1.8); });
    // rote Funkenbacke
    P.onPiece(head, () => { P.dEll(94, 74, 7, 5, '#ee6a34'); P.dEll(93, 73, 4, 2.5, '#ffa066'); P.px(92, 72, '#ffe0c0'); });
    // Augen
    const ln = '#2a1606';
    if (kind === 'b') { P.eyeClosed(52, 56, 7, 9, { line: ln }); P.eyeClosed(80, 54, 9, 10, { line: ln }); }
    else if (kind === 'h') { P.eyeHurt(52, 56, 6, 8, { side: 1, line: ln }); P.eyeHurt(80, 54, 8, 9, { side: -1, line: ln }); }
    else { P.eye(52, 55, 7, 10, '#2a6ac8', { line: ln, lookX: -0.5 }); P.eye(80, 53, 9, 11, '#2a6ac8', { line: ln, lookX: -0.5 }); }
    // Fellstriche
    for (const [a, b] of [[[66, 36], [70, 40]], [[108, 64], [112, 68]], [[62, 84], [66, 87]]]) P.dStroke([a, b], 0.6, 0.4, '#c8781c');
    // Nase und Maul
    P.dEll(23, 68, 4, 3, '#3a2008'); P.dEll(22, 67, 1.5, 1, '#8a6a4a');
    if (kind === 'h') { P.dEll(38, 80, 7, 5, '#3a1808'); P.dEll(38, 82, 4, 2.5, '#e8607a'); P.dEll(116, 46, 3, 4, '#7ac8ff'); P.dEll(116, 44, 1.5, 1.5, '#e8f8ff'); }
    else { P.dStroke([[25, 75], [32, 79], [44, 78], [50, 75]], 0.9, 0.9, '#3a2008'); P.dEll(38, 81, 3.5, 2, '#e8607a'); P.dStroke([[28, 76], [30, 79]], 0.5, 0.5, '#fffbe8'); }
    // Funken
    for (const [x, y, r] of [[16, 30], [124, 32], [142, 110], [18, 120]].map((p, i) => [...p, [4, 3.5, 3, 2.5][i]])) spark(P, x, y, r, '#46c4ff');
  },
  back(P) {
    const fur = P.mat(FUR, { line: LINE }), furD = P.mat(FUR.map((c, i) => FUR[Math.min(4, i + 1)]), { line: '#36200a' });
    const bolt = P.mat(BOLT, { gloss: true, soft: 0.6, noOutline: true }), glow = P.mat(GLOW, { line: '#5a2a06', soft: 0.5 }), paw = P.mat(PAW, { line: LINE });
    // Schweif nach links oben (von hinten gesehen)
    const tail = P.begin(fur, { round: 6 }).stroke([[56, 108], [40, 104], [30, 94]], 7, 6).end();
    P.onPiece(tail, () => { zig(P, [[46, 102], [42, 108]], 1.2); });
    bolt2(P, glow, bolt, [[34, 98], [16, 78], [28, 72], [10, 46], [22, 40], [8, 6]], 8, 5);
    for (const s of [[[30, 92], [18, 79]], [[22, 68], [10, 50]]]) P.dStroke(s, 0.8, 0.5, '#ffffff');
    // Füsse und Arme
    P.begin(furD, { round: 5 }).stroke([[40, 84], [32, 94], [30, 98]], 5.5, 4.5).end(); P.begin(furD, { round: 5 }).stroke([[90, 84], [98, 94], [100, 98]], 5.5, 4.5).end();
    // Rumpf (birnenförmig) mit Keulen
    const body = P.begin(fur).ell(65, 100, 28, 22).ell(65, 84, 22, 16).end();
    P.onPiece(body, () => { for (const x of [55, 66, 77]) zig(P, [[x - 3, 88], [x + 3, 94], [x - 3, 100], [x + 3, 106]], 1.8); });
    for (const [x, d] of [[42, -1], [88, 1]]) { const t = P.begin(fur, { round: 10 }).ell(x, 108, 13, 12, d * 0.3).end(); P.onPiece(t, () => zig(P, [[x + d * 2, 100], [x + d * 6, 104], [x + d * 2, 108], [x + d * 6, 112]], 1.4)); }
    P.begin(paw).ell(44, 120, 12, 6).end(); P.begin(paw).ell(86, 120, 12, 6).end();
    // Krone hinter/über dem Kopf
    crown2(P, glow, bolt, [[42, 38, 6, [32, 18]], [50, 32, 7, [46, 4]], [58, 32, 6, [62, 12]], [70, 32, 6, [66, 12]], [78, 32, 7, [82, 4]], [86, 38, 6, [96, 18]]]);
    // Hinterkopf mit Wangenbüscheln
    P.begin(fur, { round: 5 }).poly([[38, 58], [24, 54], [30, 62], [22, 68], [36, 70]]).end();
    P.begin(fur, { round: 5 }).poly([[92, 58], [106, 54], [100, 62], [108, 68], [94, 70]]).end();
    // Hinterkopf mit zottigem Nackenfell (Zacken nach unten über den Rücken)
    const head = P.begin(fur, { round: 16 }).ell(65, 54, 33, 26).poly([[36, 64], [94, 64], [90, 76], [84, 72], [78, 82], [72, 74], [65, 84], [58, 74], [52, 82], [46, 72], [40, 76]]).end();
    P.onPiece(head, () => { zig(P, [[56, 34], [62, 40], [56, 45], [62, 51]], 1.6); zig(P, [[70, 34], [76, 40], [70, 45], [76, 51]], 1.6); for (const [a, b] of [[[44, 56], [48, 60]], [[84, 58], [88, 62]], [[64, 64], [66, 70]]]) P.dStroke([a, b], 0.6, 0.4, '#c8781c'); });
    for (const [x, y] of [[112, 40], [116, 104], [10, 112]]) spark(P, x, y, 3, '#46c4ff');
  }
};
