// SOCKRATES (Nr. 48, Geist/Psycho): Denksocke – Entwicklung von Socki: grosse Wollsocke, kopfüber wie eine Sockenpuppe
// (Bündchen unten als Saum, Fuss oben als Kopf, lila Spitze als Nase), Lorbeerkranz, langer Wollbart, nachdenkliche
// Augen mit hochgezogener Braue, Ärmchen am Kinn, gestopftes Fersenloch, schwebende Denkblase mit Fragezeichen.
'use strict';
const WOOL = ['#fffaf2', '#f8e6cc', '#e8c8a0', '#c09a74', '#8a6a50'], STRIPE = ['#dccaf2', '#b494da', '#8e6cb0', '#684c8a', '#443060'];
const BEARD = ['#ffffff', '#fbf6ee', '#ece2d4', '#c6b6a4', '#928270'], LAUREL = ['#eef6b8', '#bcd86a', '#8eb046', '#628232', '#3c5422'];
const LINE = '#2c1a32';
const hexRGB = h => [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)];
function recolor(P, id, fn, R, dt) {
  const r = R.map(hexRGB), S = P.s, W = P.W;
  for (let y = 1; y < P.H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const i = y * W + x; if (P.owner[i] !== id || !fn(x / S, y / S)) continue;
    if (P.owner[i - 1] !== id || P.owner[i + 1] !== id || P.owner[i - W] !== id || P.owner[i + W] !== id) continue;
    const t = Math.max(0, Math.min(4, P.tone[i] + (dt || 0))), c = r[t]; P.tone[i] = t; P.rgb[i * 4] = c[0]; P.rgb[i * 4 + 1] = c[1]; P.rgb[i * 4 + 2] = c[2];
  }
}
// Lorbeerkranz: Blätter paarweise entlang eines Bogens
function wreath(P, m, pts) { for (let i = 0; i < pts.length - 1; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], a = Math.atan2(y1 - y0, x1 - x0); for (const s of [-1, 1]) P.begin(m, { round: 3, shadow: 2 }).ell(x0 + Math.cos(a + s * 1.1) * 4, y0 + Math.sin(a + s * 1.1) * 4, 5.5, 2.6, a + s * 0.55).end(); } }
// Fäustling: Hand mit Daumen (dir = Daumenseite)
function mitten(P, m, x, y, dir, rot) { const h = P.begin(m, { round: 4 }).ell(x, y, 6.5, 5.5, rot || 0).ell(x + dir * 5, y - 3.5, 2.6, 3.4, (rot || 0) + dir * 0.4).end(); P.onPiece(h, () => P.dStroke([[x - 3, y + 1], [x + 3, y + 1]], 0.45, 0.45, '#c09a74')); }
function sparkle(P, x, y, s) { P.dStroke([[x - s, y], [x + s, y]], 0.6, 0.6, '#b494da'); P.dStroke([[x, y - s], [x, y + s]], 0.6, 0.6, '#b494da'); P.dEll(x, y, 1.3, 1.3, '#ffffff'); }
module.exports = {
  size: 160,
  front(P, kind) {
    const wool = P.mat(WOOL, { line: LINE }), cuff = P.mat(STRIPE, { line: LINE }), beard = P.mat(BEARD, { line: '#5a4a3e' }), laurel = P.mat(LAUREL, { line: '#22320e' });
    const inside = P.mat(['#5a4070', '#44305a', '#322246', '#241834', '#160e22'], { line: LINE, soft: 0.3 });
    // Geisterschimmer
    P.dEll(92, 154, 40, 3.5, '#e2d4ee');
    // Denkblase mit Fragezeichen
    const bub = P.mat(['#ffffff', '#fbf8ff', '#efe8fa', '#cdbfe6', '#9c8cc0'], { line: '#4a3a6a', soft: 0.35 });
    P.begin(bub, { round: 4 }).ell(128, 36, 3, 3).end(); P.begin(bub, { round: 5 }).ell(136, 26, 4.5, 4.5).end();
    P.begin(bub, { round: 8 }).ell(144, 12, 11, 9).end();
    P.dStroke([[140, 9], [142, 6], [147, 6], [148, 10], [144, 13], [144, 15]], 1.1, 1.1, '#6a4a9a'); P.dEll(144, 18, 1.2, 1.2, '#6a4a9a');
    // Sockenkörper kopfüber: Schaft senkrecht, Fuss oben nach links (Kopf), Ferse oben rechts
    const body = P.begin(wool, { round: 24 }).stroke([[92, 118], [92, 80]], 31, 30).stroke([[98, 56], [42, 62]], 30, 24).ell(106, 52, 28, 26).end();
    recolor(P, body, (x, y) => { const c = (x - 92) * (x - 92) * 0.004; return (y + c > 100 && y + c < 108) || (y + c > 114 && y + c < 120); }, STRIPE);
    recolor(P, body, (x, y) => x < 30 + (y - 60) * 0.25, STRIPE);                                     // lila Spitze = Nase
    recolor(P, body, (x, y) => (x - 112) ** 2 / 380 + (y - 44) ** 2 / 300 < 1, STRIPE);                // lila Ferse
    P.onPiece(body, () => { for (let y = 30; y < 132; y += 5) for (let x = 14 + ((y / 5) % 2) * 3; x < 140; x += 6) { P.px(x - 1, y, '#dcc0a0'); P.px(x, y + 1, '#dcc0a0'); P.px(x + 1, y, '#dcc0a0'); } });
    // gestopftes Fersenloch: Flicken mit Stichen
    P.onPiece(body, () => { P.dPoly([[108, 36], [122, 38], [120, 50], [106, 48]], '#f2d8a8'); P.dPoly([[109, 37], [121, 39], [120, 42], [108, 40]], '#fff0d0'); for (const [a, b] of [[[107, 35], [108, 39]], [[113, 36], [113, 40]], [[119, 37], [120, 41]], [[105, 44], [109, 44]], [[105, 48], [109, 47]], [[119, 46], [123, 46]], [[111, 49], [111, 52]], [[117, 49], [116, 52]]]) P.dStroke([a, b], 0.5, 0.5, '#684c8a'); });
    // Saum (Bündchen) unten mit Rippen und Öffnung
    const cf = P.begin(cuff, { round: 8 }).poly([[60, 128], [124, 128], [126, 150], [58, 150]]).ell(92, 150, 34, 5).end();
    P.onPiece(cf, () => { for (let x = 62; x <= 122; x += 4) P.dStroke([[x, 129], [x + (x - 92) * 0.03, 154]], 0.55, 0.55, '#684c8a'); });
    // hinteres Ärmchen (erhoben, erklärend)
    const wD = P.mat(WOOL.map((c, i) => WOOL[Math.min(4, i + 1)]), { line: LINE });
    P.begin(wD, { round: 5 }).stroke([[118, 96], [134, 100], [138, 88]], 6, 5).end(); mitten(P, wD, 139, 84, -1, -0.3);
    // Lorbeerkranz um den Kopf
    wreath(P, laurel, [[30, 44], [42, 34], [56, 28], [70, 26], [84, 26], [98, 26], [112, 28], [126, 36], [132, 46]]);
    P.dStroke([[132, 48], [138, 60], [134, 70]], 1.4, 1, '#8e6cb0'); P.dStroke([[130, 50], [130, 64]], 1.3, 0.9, '#684c8a');
    // Wollbart: ein voller Bart mit welligem Rand, Strähnen und Locken; Schnurrbart
    const bd = P.begin(beard, { round: 9 }).poly([[22, 70], [70, 70], [76, 86], [72, 102], [66, 116], [58, 126], [50, 132], [44, 124], [36, 120], [30, 110], [22, 100], [18, 86]]).ell(36, 116, 7, 6).ell(62, 118, 7, 7).end();
    P.onPiece(bd, () => {
      for (const p of [[[28, 76], [26, 90], [30, 102]], [[38, 78], [36, 94], [40, 110], [36, 118]], [[48, 78], [48, 96], [52, 112], [48, 126]], [[58, 78], [60, 94], [58, 108], [62, 118]], [[68, 78], [70, 90], [66, 104]]]) P.dStroke(p, 0.5, 0.5, '#c6b6a4');
      for (const [x, y] of [[32, 96], [44, 104], [56, 100], [64, 90], [50, 118]]) P.dStroke([[x - 2, y], [x, y - 2], [x + 2, y], [x, y + 2]], 0.4, 0.4, '#ffffff');
    });
    for (const d of [-1, 1]) P.begin(beard, { round: 3, shadow: 2 }).ell(47 + d * 11, 73, 11, 4, d * 0.25).end();
    // nahes Ärmchen: Hand am Bart (Denkerpose)
    P.begin(wool, { round: 5 }).stroke([[70, 116], [62, 112], [56, 102]], 6.5, 5.5).end(); mitten(P, wool, 54, 98, -1, 0.3);
    // Augen: nachdenklich (halb geschlossen, Blick nach oben), eine Braue hochgezogen
    const E = [[44, 54, 7.5, 8, 1], [68, 52, 7, 7.5, -1]];
    if (kind === 'b') E.forEach(([x, y, rx, ry]) => P.eyeClosed(x, y, rx, ry, { line: LINE }));
    else if (kind === 'h') { E.forEach(([x, y, rx, ry, s]) => P.eyeHurt(x, y, rx - 1, ry - 1, { side: s, line: LINE })); P.dEll(84, 40, 2.8, 3.8, '#8ad0ff'); P.dEll(84, 39, 1.3, 1.5, '#e8f6ff'); }
    else E.forEach(([x, y, rx, ry]) => { P.eye(x, y, rx, ry, '#6a4aa8', { line: LINE, lookX: -0.3, lookY: -0.6 }); P.dPoly([[x - rx - 2, y - ry - 2], [x + rx + 2, y - ry - 2], [x + rx + 2, y - ry * 0.2], [x - rx - 2, y - ry * 0.2]], '#f2dcbc'); P.dStroke([[x - rx - 1, y - ry * 0.2], [x + rx + 1, y - ry * 0.2]], 1, 1, LINE); });
    P.dStroke([[36, 42], [44, 40], [52, 42]], 1.3, 1, LINE); P.dStroke([[61, 38], [68, 35], [75, 37]], 1.3, 1, LINE);
    if (kind === 'h') { P.dEll(47, 80, 5, 3.5, '#2a1430'); P.dEll(47, 81, 3, 1.6, '#f07a9a'); }
  },
  back(P) {
    const wool = P.mat(WOOL, { line: LINE }), cuff = P.mat(STRIPE, { line: LINE }), beard = P.mat(BEARD, { line: '#5a4a3e' }), laurel = P.mat(LAUREL, { line: '#22320e' });
    P.dEll(66, 125, 36, 2.5, '#e2d4ee');
    // Bartspitzen links sichtbar
    for (const p of [[[30, 64], [26, 82], [30, 96]], [[38, 66], [36, 86], [40, 100]]]) P.begin(beard, { round: 3 }).stroke(p, 5, 1.6).end();
    const body = P.begin(wool, { round: 22 }).stroke([[68, 94], [68, 66]], 27, 26).stroke([[72, 46], [34, 50]], 25, 20).ell(74, 44, 26, 24).end();
    recolor(P, body, (x, y) => { const c = (x - 68) * (x - 68) * 0.004; return (y + c > 82 && y + c < 89) || (y + c > 94 && y + c < 100); }, STRIPE);
    recolor(P, body, (x, y) => x < 20, STRIPE);
    recolor(P, body, (x, y) => (x - 76) ** 2 / 360 + (y - 40) ** 2 / 260 < 1, STRIPE);
    P.onPiece(body, () => { for (let y = 24; y < 110; y += 4) for (let x = 8 + ((y / 4) % 2) * 2.5; x < 110; x += 5) { P.px(x - 0.5, y, '#dcc0a0'); P.px(x, y + 0.5, '#dcc0a0'); P.px(x + 0.5, y, '#dcc0a0'); } });
    P.onPiece(body, () => { P.dPoly([[68, 32], [82, 33], [81, 46], [67, 45]], '#f2d8a8'); for (const [a, b] of [[[67, 31], [68, 35]], [[74, 32], [74, 36]], [[81, 32], [82, 36]], [[65, 40], [69, 40]], [[79, 42], [83, 42]], [[72, 45], [72, 48]]]) P.dStroke([a, b], 0.45, 0.45, '#684c8a'); });
    const cf = P.begin(cuff, { round: 7 }).poly([[40, 102], [96, 102], [98, 122], [38, 122]]).ell(68, 122, 30, 4).end();
    P.onPiece(cf, () => { for (let x = 42; x <= 94; x += 3.5) P.dStroke([[x, 103], [x, 125]], 0.45, 0.45, '#684c8a'); });
    for (const d of [-1, 1]) { P.begin(wool, { round: 4 }).stroke([[68 + d * 26, 74], [68 + d * 36, 82], [68 + d * 38, 74]], 5, 4.5).end(); mitten(P, wool, 68 + d * 38, 70, d, 0); }
    // Kranz von hinten mit Schleife
    wreath(P, laurel, [[22, 34], [34, 26], [48, 22], [62, 20], [76, 20], [90, 22], [102, 28], [108, 36]]);
    P.dStroke([[100, 34], [108, 48], [104, 58]], 1.3, 0.9, '#8e6cb0'); P.dStroke([[104, 34], [114, 44], [114, 54]], 1.3, 0.9, '#684c8a'); P.dEll(102, 32, 3, 2.4, '#8e6cb0');
  }
};
