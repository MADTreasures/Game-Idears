// WÜRGON (Nr. 44, Gift): Würgnatter – Entwicklung von Schlinger: grosse Kobra mit gespreiztem Nackenschild, dicke Ringe,
// aufgerissenes Maul mit Giftzähnen, böse Brauen, violette Rauten und Bänder wie bei Schlinger, Schwanzspitze hinten hoch.
'use strict';
const BODY = ['#d4f6a0', '#a2d462', '#76ae44', '#4c8034', '#2c522a'], BELLY = ['#ffffee', '#fbf6cc', '#efe6a0', '#c6b872', '#8e8250'];
const HOODIN = ['#f4ffd4', '#ddf0a4', '#c2e07e', '#90b45a', '#5e8240'], MOUTH = ['#f07a8a', '#c84a64', '#8a2440', '#5a1430', '#3a0a20'];
const LINE = '#18240e', PURP = '#4a2a6a', PURPL = '#8e6ab8';
const sh = (R, k) => R.map((c, i) => R[Math.max(0, Math.min(4, i + k))]);
const arc = (cx, cy, rx, ry, a0, a1, n) => { const p = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); } return p; };
function diamond(P, x, y, s, rot) { const c = Math.cos(rot || 0), si = Math.sin(rot || 0), q = pts => pts.map(([a, b]) => [x + a * c - b * si, y + a * si + b * c]); P.dPoly(q([[-s, 0], [0, -s * 0.8], [s, 0], [0, s * 0.8]]), PURP); P.dPoly(q([[-s * 0.45, 0], [0, -s * 0.36], [s * 0.45, 0], [0, s * 0.36]]), PURPL); }
const scales = (P, id, col, y0, y1) => P.onPiece(id, () => { for (let y = y0; y < y1; y += 5) for (let x = (y % 10 ? 2 : 5); x < 158; x += 6) P.dStroke([[x - 1.5, y], [x, y + 1.2], [x + 1.5, y]], 0.4, 0.4, col); });
function snakeEye(P, cx, cy, rx, ry, look) {
  P.dEll(cx, cy, rx + 1.5, ry + 1.5, '#120c08'); P.dEll(cx, cy, rx, ry, '#e07a14'); P.dEll(cx + 0.5, cy + ry * 0.2, rx * 0.85, ry * 0.75, '#f6b030'); P.dEll(cx + 0.5, cy + ry * 0.45, rx * 0.55, ry * 0.35, '#ffe070');
  P.dEll(cx + look, cy + 0.5, rx * 0.26, ry * 0.8, '#120c08');
  P.dEll(cx - rx * 0.4, cy - ry * 0.35, 1.8, 1.8, '#ffffff'); P.dEll(cx + rx * 0.4, cy + ry * 0.42, 0.9, 0.9, '#ffffff');
}
module.exports = {
  size: 160,
  front(P, kind) {
    const body = P.mat(BODY, { line: LINE }), bodyD = P.mat(sh(BODY, 1), { line: LINE }), bodyDD = P.mat(sh(BODY, 2), { line: LINE });
    const belly = P.mat(BELLY, { line: '#4a4020' }), hoodIn = P.mat(HOODIN, { line: '#3a5224' }), mouth = P.mat(MOUTH, { line: '#2a0610', soft: 0.4 });
    // Schwanz
    const tl = P.begin(bodyD, { round: 5 }).stroke([[122, 132], [144, 124], [153, 106], [150, 90], [143, 82]], 10, 1.8).end();
    P.onPiece(tl, () => { for (const [x, y] of [[148, 116], [153, 102], [150, 90]]) P.dEll(x, y, 5, 2.2, PURP, -1.2); });
    // unterer Ring
    P.begin(bodyDD, { round: 8 }).stroke(arc(80, 134, 62, 7, Math.PI, Math.PI * 2, 18), 12, 12).end();
    const low = P.begin(body, { round: 9 }).stroke(arc(80, 134, 62, 7, 0, Math.PI, 20), 12, 12).end();
    // mittlerer Ring hinten
    P.begin(bodyDD, { round: 8 }).stroke(arc(82, 114, 48, 7, Math.PI, Math.PI * 2, 16), 12, 12).end();
    // Nackenschild (aussen dunkler, innen hell mit Querbändern)
    const hood = P.begin(bodyD, { round: 14 }).ell(78, 52, 54, 40).ell(80, 84, 30, 26).end();
    P.onPiece(hood, () => { for (const [x, y, r] of [[28, 50, 1.4], [32, 32, 0.9], [128, 50, -1.4], [124, 32, -0.9], [48, 18, 0.45], [108, 18, -0.45]]) diamond(P, x, y, 5.5, r); });
    const hin = P.begin(hoodIn, { round: 12 }).ell(80, 56, 44, 31).ell(80, 84, 20, 18).end();
    scales(P, hin, '#a8cc6a', 20, 110);
    P.onPiece(hin, () => { for (const [y, w, c] of [[66, 40, '#90b45a'], [76, 34, '#6a4a8e'], [86, 26, '#90b45a']]) P.dStroke([[80 - w, y - 6], [80 - w * 0.5, y], [80 + w * 0.5, y], [80 + w, y - 6]], 2.2, 2.2, c); });
    // Hals mit Bauchschildern
    const neck = P.begin(body, { round: 12 }).stroke([[90, 118], [88, 98], [82, 78]], 15, 12).end();
    const nb = P.begin(belly, { round: 6 }).stroke([[85, 120], [83, 100], [78, 80]], 8, 6.5).end();
    P.onPiece(nb, () => { for (let y = 82; y < 122; y += 5) P.dStroke([[64, y - 1], [100, y + 2]], 0.5, 0.5, '#b8a868'); });
    // mittlerer Ring vorne
    const mid = P.begin(body, { round: 9 }).stroke(arc(82, 114, 48, 7, 0, Math.PI, 18), 12, 12).end();
    for (const [id, cx, cy, rx, ry, r] of [[low, 80, 134, 62, 7, 12], [mid, 82, 114, 48, 7, 12]]) P.onPiece(id, () => { const b = arc(cx, cy + r * 0.66, rx, ry, 0.3, Math.PI - 0.3, 24); P.dStroke(b, 3.8, 3.8, '#efe6a0'); P.dStroke(b.map(([x, y]) => [x, y - 2.6], 0), 0.6, 0.6, '#fbf6cc'); for (let i = 1; i < b.length; i++) P.dStroke([[b[i][0], b[i][1] - 3.4], [b[i][0], b[i][1] + 3.4]], 0.45, 0.45, '#c6b872'); });
    for (const id of [low, mid, neck]) scales(P, id, '#5e9a38', 60, 156);
    P.onPiece(low, () => { for (let i = 1; i < 10; i++) { const a = Math.PI * i / 10; diamond(P, 80 + Math.cos(a) * 62, 134 + Math.sin(a) * 7 - 5, 6.5); } });
    P.onPiece(mid, () => { for (let i = 1; i < 8; i++) { const a = Math.PI * i / 8; diamond(P, 82 + Math.cos(a) * 48, 114 + Math.sin(a) * 7 - 5, 6); } });
    P.onPiece(neck, () => { diamond(P, 102, 104, 6, 1.4); diamond(P, 99, 88, 5.5, 1.1); });
    // Kopf: Maulinneres, Unterkiefer, Oberkopf
    P.begin(mouth, { round: 4, noShadow: true }).poly([[32, 46], [60, 46], [86, 48], [86, 56], [60, 61], [36, 59]]).end();
    P.begin(belly, { round: 5 }).poly([[32, 57], [48, 55], [70, 57], [88, 54], [86, 63], [70, 69], [48, 69], [34, 63]]).end();
    const head = P.begin(body, { round: 12 }).ell(76, 36, 31, 18).poly([[56, 22], [36, 28], [28, 38], [34, 46], [58, 48], [84, 50]]).end();
    P.onPiece(head, () => { diamond(P, 90, 24, 7.5, 0.2); P.dPoly([[68, 19], [76, 19], [72, 24]], PURP); P.dEll(36, 33, 4.5, 2.8, '#c2e87e'); for (const [x, y] of [[98, 32], [94, 42], [102, 24], [64, 44], [74, 46], [86, 44]]) P.dStroke([[x - 2, y], [x, y + 1.6], [x + 2, y]], 0.45, 0.45, '#4c8034'); });
    P.toneShift(head, (x, y) => y > 46 || x > 100, 1);
    P.dEll(32, 34, 1.8, 1.2, LINE);
    // Giftzähne, Zähnchen, Zunge, Gifttropfen
    for (const [x, y, l] of [[40, 46, 10], [56, 47, 9]]) { P.dPoly([[x - 2.4, y], [x + 2.4, y], [x + 0.4, y + l]], '#4a3a30'); P.dPoly([[x - 1.5, y], [x + 1.5, y], [x + 0.3, y + l - 1.4]], '#ffffff'); }
    for (const x of [46, 64, 72, 80]) P.dPoly([[x - 1.4, 58.5], [x + 1.4, 58.5], [x, 55]], '#ffffff');
    if (kind !== 'h') { P.dStroke([[50, 55], [36, 61], [25, 65]], 1.9, 1.4, '#e0304e'); P.dStroke([[25, 65], [18, 61.5]], 1.2, 0.8, '#e0304e'); P.dStroke([[25, 65], [19, 70.5]], 1.2, 0.8, '#e0304e'); P.dStroke([[48, 55], [36, 60]], 0.5, 0.5, '#ff8a9a'); }
    for (const [x, y, r] of [[42, 61, 2.2], [38, 75, 3]]) { P.dEll(x, y, r + 0.8, r * 1.3 + 0.8, '#2a1440'); P.dEll(x, y, r, r * 1.3, '#8a44b4'); P.dPoly([[x - r * 0.7, y - r * 0.6], [x, y - r * 2.3], [x + r * 0.7, y - r * 0.6]], '#8a44b4'); P.dEll(x - r * 0.3, y - r * 0.2, r * 0.35, r * 0.45, '#e0c4f4'); }
    // Augen: schmal, böse (Lid schräg zur Mitte), dicke Brauen
    const E = [[52, 33, 7.5, 7, 1], [80, 31, 6.8, 6.5, -1]];
    if (kind === 'b') E.forEach(([x, y, rx, ry]) => P.eyeClosed(x, y, rx, ry, { line: '#120c08' }));
    else if (kind === 'h') { E.forEach(([x, y, rx, ry, s]) => P.eyeHurt(x, y, rx - 1, ry - 0.5, { side: s, line: '#120c08' })); P.dEll(108, 20, 2.6, 3.6, '#8ad0ff'); P.dEll(108, 19, 1.2, 1.4, '#e8f6ff'); }
    else E.forEach(([x, y, rx, ry, s]) => { snakeEye(P, x, y, rx, ry, -1); const i = x + s * rx * 1.2, o = x - s * rx * 1.2; P.dPoly([[o, y - ry - 3], [i, y - ry - 3], [i, y - ry * 0.05], [o, y - ry * 0.7]], '#a2d462'); P.dStroke([[o, y - ry * 0.7], [i, y - ry * 0.05]], 1.1, 1.1, '#120c08'); });
    P.dPoly([[41, 21], [62, 28], [61, 31.5], [41, 24.5]], '#18240e'); P.dPoly([[73, 28], [92, 20], [92, 23.5], [74, 31.5]], '#18240e');
  },
  back(P) {
    const body = P.mat(BODY, { line: LINE }), bodyD = P.mat(sh(BODY, 1), { line: LINE }), bodyDD = P.mat(sh(BODY, 2), { line: LINE });
    const sc = id => P.onPiece(id, () => { for (let y = 10; y < 128; y += 4) for (let x = (y % 8 ? 2 : 4.5); x < 128; x += 5) P.dStroke([[x - 1.2, y], [x, y + 1], [x + 1.2, y]], 0.35, 0.35, '#5e9a38'); });
    const tl = P.begin(bodyD, { round: 4 }).stroke([[30, 108], [12, 100], [5, 86], [8, 72], [14, 64]], 8, 1.6).end();
    P.onPiece(tl, () => { for (const [x, y] of [[8, 94], [5, 82]]) P.dEll(x, y, 4, 2, PURP, 1.2); });
    P.begin(bodyDD, { round: 7 }).stroke(arc(64, 108, 52, 6, Math.PI, Math.PI * 2, 16), 10.5, 10.5).end();
    const low = P.begin(body, { round: 8 }).stroke(arc(64, 108, 52, 6, 0, Math.PI, 18), 10.5, 10.5).end();
    P.begin(bodyDD, { round: 7 }).stroke(arc(64, 92, 40, 6, Math.PI, Math.PI * 2, 14), 10.5, 10.5).end();
    const neck = P.begin(body, { round: 10 }).stroke([[64, 94], [64, 76], [64, 66]], 14, 12).end();
    const mid = P.begin(body, { round: 8 }).stroke(arc(64, 92, 40, 6, 0, Math.PI, 16), 10.5, 10.5).end();
    for (const id of [low, mid, neck]) sc(id);
    P.onPiece(low, () => { for (let i = 1; i < 9; i++) { const a = Math.PI * i / 9; diamond(P, 64 + Math.cos(a) * 52, 108 + Math.sin(a) * 6 - 4, 5.2); } });
    P.onPiece(mid, () => { for (let i = 1; i < 7; i++) { const a = Math.PI * i / 7; diamond(P, 64 + Math.cos(a) * 40, 92 + Math.sin(a) * 6 - 4, 5); } });
    // Kopf (nur oben sichtbar) und Nackenschild von hinten mit grossem Rautenmuster
    P.begin(body, { round: 8 }).ell(58, 14, 15, 9, -0.1).end();
    const hood = P.begin(body, { round: 14 }).ell(64, 44, 44, 34).ell(64, 70, 22, 20).end();
    sc(hood);
    P.onPiece(hood, () => {
      P.dPoly([[64, 22], [86, 44], [64, 68], [42, 44]], PURP); P.dPoly([[64, 30], [78, 44], [64, 60], [50, 44]], '#d8eca0'); P.dPoly([[64, 36], [72, 44], [64, 53], [56, 44]], PURP); P.dPoly([[64, 40], [68, 44], [64, 48], [60, 44]], PURPL);
      for (const [x, y, r] of [[28, 40, 1.2], [100, 40, -1.2], [36, 22, 0.7], [92, 22, -0.7], [64, 78, Math.PI / 2]]) diamond(P, x, y, 5.5, r);
    });
    P.toneShift(hood, (x, y) => (x - 64) ** 2 / 44 ** 2 + (y - 44) ** 2 / 34 ** 2 > 0.72 && y > 40, 1);
  }
};
