// SCHLINGER (Nr. 34, Gift): Giftnatter – grüne Natter, zu zwei Ringen aufgerollt, Hals aufgerichtet, Kopf nach links,
// violette Rautenmuster, gelblicher Schuppenbauch, gespaltene Zunge, Gifttropfen, Schwanzspitze hinten hochgereckt.
'use strict';
const BODY = ['#e2ffae', '#b2de5e', '#88c03e', '#5a922e', '#34602a'], BELLY = ['#ffffee', '#fbf6cc', '#efe6a0', '#c6b872', '#8e8250'];
const LINE = '#1c2a12', PURP = '#5a3a7a', PURPL = '#9a78c0';
const sh = (R, k) => R.map((c, i) => R[Math.max(0, Math.min(4, i + k))]);
const arc = (cx, cy, rx, ry, a0, a1, n) => { const p = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); } return p; };
// Raute (Rückenmuster) mit hellem Kern
function diamond(P, x, y, s, rot) { const c = Math.cos(rot || 0), si = Math.sin(rot || 0), q = pts => pts.map(([a, b]) => [x + a * c - b * si, y + a * si + b * c]); P.dPoly(q([[-s, 0], [0, -s * 0.8], [s, 0], [0, s * 0.8]]), PURP); P.dPoly(q([[-s * 0.45, 0], [0, -s * 0.36], [s * 0.45, 0], [0, s * 0.36]]), PURPL); }
// Bauchschuppen: helle Bänder mit Querfugen entlang eines Pfades (auf ein Teil begrenzt)
function bellyBands(P, id, pts, r, col) { P.onPiece(id, () => { for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], a = Math.atan2(y1 - y0, x1 - x0), nx = -Math.sin(a), ny = Math.cos(a), mx = (x0 + x1) / 2, my = (y0 + y1) / 2; P.dStroke([[mx - nx * r, my - ny * r], [mx + nx * r, my + ny * r]], 0.5, 0.5, col); } }); }
// Schlangenauge: gelbe Iris ohne Weiss, senkrechte Schlitzpupille, Glanzlichter
function snakeEye(P, cx, cy, rx, ry, look) {
  P.dEll(cx, cy, rx + 1.5, ry + 1.5, '#14200c'); P.dEll(cx, cy, rx, ry, '#e0a81c'); P.dEll(cx + 0.5, cy + ry * 0.2, rx * 0.85, ry * 0.75, '#f6d040'); P.dEll(cx + 0.5, cy + ry * 0.45, rx * 0.55, ry * 0.35, '#fff08a');
  P.dEll(cx + look, cy + 0.5, rx * 0.28, ry * 0.78, '#14200c');
  P.dEll(cx - rx * 0.4, cy - ry * 0.38, 2.2, 2.4, '#ffffff'); P.dEll(cx + rx * 0.4, cy + ry * 0.42, 1, 1, '#ffffff');
}
module.exports = {
  size: 160,
  front(P, kind) {
    const body = P.mat(BODY, { line: LINE }), bodyD = P.mat(sh(BODY, 1), { line: LINE }), bodyDD = P.mat(sh(BODY, 2), { line: LINE }), belly = P.mat(BELLY, { line: '#4a4020' });
    // Schwanz (hinten rechts hochgereckt, mit Ringeln)
    const tail = [[118, 128], [138, 122], [148, 106], [146, 90], [140, 82]];
    const tl = P.begin(bodyD, { round: 4 }).stroke(tail, 8, 1.5).end();
    P.onPiece(tl, () => { for (const [x, y] of [[143, 112], [148, 100], [146, 90]]) P.dEll(x, y, 4, 2, PURP, -1.2); });
    // unterer Ring: hinterer Bogen, vorderer Bogen
    P.begin(bodyDD, { round: 7 }).stroke(arc(80, 134, 58, 9, Math.PI, Math.PI * 2, 16), 10, 10).end();
    const lowF = arc(80, 134, 58, 9, 0, Math.PI, 18), low = P.begin(body, { round: 8 }).stroke(lowF, 10, 10).end();
    // mittlerer Ring: hinterer Bogen, Hals, vorderer Bogen
    P.begin(bodyDD, { round: 7 }).stroke(arc(84, 116, 42, 8, Math.PI, Math.PI * 2, 14), 10, 10).end();
    const neckP = [[98, 116], [106, 94], [105, 72], [96, 54], [80, 40]];
    const neck = P.begin(body, { round: 8 }).stroke(neckP, 11.5, 10).end();
    const nbP = [[90, 116], [95, 96], [93, 76], [86, 62], [74, 52]];
    const nb = P.begin(belly, { round: 4 }).stroke(nbP, 5.8, 5).end();
    { const q = []; for (let i = 1; i < nbP.length; i++) for (let k = 0; k < 3; k++) { const t = k / 3; q.push([nbP[i - 1][0] + (nbP[i][0] - nbP[i - 1][0]) * t, nbP[i - 1][1] + (nbP[i][1] - nbP[i - 1][1]) * t]); } q.push(nbP[nbP.length - 1]); bellyBands(P, nb, q, 7, '#b8a868'); }
    const midF = arc(84, 116, 42, 8, 0, Math.PI, 16), mid = P.begin(body, { round: 8 }).stroke(midF, 10.5, 10.5).end();
    // Bauchstreifen unten an den Ringen
    for (const [id, cx, cy, rx, ry, r] of [[low, 80, 134, 58, 9, 10], [mid, 84, 116, 42, 8, 10.5]]) P.onPiece(id, () => { const b = arc(cx, cy + r * 0.62, rx, ry, 0.35, Math.PI - 0.35, 20); P.dStroke(b, 3.4, 3.4, '#efe6a0'); P.dStroke(b.map(([x, y]) => [x, y - 2.4]), 0.6, 0.6, '#fbf6cc'); for (let i = 1; i < b.length; i += 1) P.dStroke([[b[i][0], b[i][1] - 3], [b[i][0], b[i][1] + 3]], 0.45, 0.45, '#c6b872'); });
    // Rautenmuster auf Ringen und Hals
    P.onPiece(low, () => { for (let i = 1; i < 9; i++) { const a = Math.PI * i / 9, x = 80 + Math.cos(a) * 58, y = 134 + Math.sin(a) * 9 - 4; diamond(P, x, y, 5.5); } });
    P.onPiece(mid, () => { for (let i = 1; i < 7; i++) { const a = Math.PI * i / 7, x = 84 + Math.cos(a) * 42, y = 116 + Math.sin(a) * 8 - 4; diamond(P, x, y, 5); } });
    P.onPiece(neck, () => { for (const [x, y, r] of [[107, 104, 1.4], [108, 86, 1.6], [104, 68, 1.0], [94, 52, 0.6]]) diamond(P, x, y, 5.5, r); });
    // Schuppenandeutung (kleine Bögen) auf Ringen und Hals
    for (const id of [low, mid, neck]) P.onPiece(id, () => { for (let y = 40; y < 156; y += 5) for (let x = (y % 10 ? 2 : 5); x < 156; x += 6) P.dStroke([[x - 1.5, y], [x, y + 1.2], [x + 1.5, y]], 0.4, 0.4, '#74aa36'); });
    // Kopf: breiter Keil, Schnauze nach links
    const head = P.begin(body, { round: 12 }).ell(60, 32, 29, 19, -0.08).poly([[40, 18], [20, 26], [15, 35], [22, 43], [44, 46]]).end();
    P.begin(belly, { round: 4 }).poly([[20, 41], [30, 45], [46, 48], [68, 48], [80, 43], [74, 51], [52, 54], [32, 51]]).end();   // heller Unterkiefer
    P.onPiece(head, () => {
      diamond(P, 76, 20, 8, 0.3); P.dPoly([[56, 12], [66, 14], [61, 19]], PURP); P.dEll(28, 30, 4.5, 3, '#c4ea7c');
      for (const [x, y] of [[84, 30], [80, 38], [88, 22], [54, 42], [62, 40]]) P.dStroke([[x - 2, y], [x, y + 1.6], [x + 2, y]], 0.45, 0.45, '#5a922e');
    });
    P.toneShift(head, (x, y) => y > 42 || x > 84, 1);
    P.dEll(22, 30, 1.8, 1.2, '#1c2a12');                                       // Nasenloch
    // Augen (nahes grosses, fernes kleineres)
    if (kind === 'b') { P.eyeClosed(42, 26, 9, 8, { line: '#14200c' }); P.eyeClosed(70, 24, 7, 7, { line: '#14200c' }); }
    else if (kind === 'h') { P.eyeHurt(42, 26, 7.5, 7.5, { side: 1, line: '#14200c' }); P.eyeHurt(70, 24, 6.5, 6.5, { side: -1, line: '#14200c' }); }
    else { snakeEye(P, 42, 26, 8.5, 9.5, -1.5); snakeEye(P, 70, 24, 7, 8, -1.5); P.dStroke([[31, 15], [40, 13], [51, 17]], 1.4, 1, '#14200c'); P.dStroke([[63, 14], [71, 13], [78, 16]], 1.2, 0.9, '#14200c'); }
    // Maul, Zähnchen, Zunge, Gifttropfen
    if (kind === 'h') {
      P.dPoly([[19, 39], [38, 37], [54, 41], [44, 50], [26, 48]], '#3a1020'); P.dPoly([[26, 44], [42, 43], [44, 48], [28, 48]], '#d05a7a');
      P.dPoly([[32, 38], [35, 38], [33.5, 42]], '#ffffff'); P.dEll(92, 20, 2.6, 3.6, '#8ad0ff'); P.dEll(92, 19, 1.2, 1.4, '#e8f6ff');
    } else {
      P.dStroke([[19, 39], [30, 41], [44, 42], [57, 41], [64, 37]], 1, 1, '#1c2a12');
      P.dPoly([[32, 41], [35.5, 41], [33.7, 46.5]], '#ffffff'); P.dPoly([[43, 42], [46.5, 42], [44.7, 47.5]], '#ffffff');
      P.dStroke([[17, 39], [11, 43], [7, 45]], 1.4, 1, '#d8304a'); P.dStroke([[7, 45], [3, 42.5]], 0.9, 0.7, '#d8304a'); P.dStroke([[7, 45], [4, 49.5]], 0.9, 0.7, '#d8304a');
    }
    for (const [x, y, r] of [[34, 53, 2.4], [30, 66, 3.2]]) { P.dEll(x, y, r + 0.8, r * 1.3 + 0.8, '#3a1a50'); P.dPoly([[x - r * 0.7 - 0.8, y - r * 0.5], [x, y - r * 2.6 - 0.8], [x + r * 0.7 + 0.8, y - r * 0.5]], '#3a1a50'); P.dEll(x, y, r, r * 1.3, '#8a44b4'); P.dPoly([[x - r * 0.7, y - r * 0.6], [x, y - r * 2.4], [x + r * 0.7, y - r * 0.6]], '#8a44b4'); P.dEll(x - r * 0.3, y - r * 0.2, r * 0.35, r * 0.45, '#e0c4f4'); }
  },
  back(P) {
    const body = P.mat(BODY, { line: LINE }), bodyD = P.mat(sh(BODY, 1), { line: LINE }), bodyDD = P.mat(sh(BODY, 2), { line: LINE });
    const scales = id => P.onPiece(id, () => { for (let y = 20; y < 128; y += 4) for (let x = (y % 8 ? 2 : 4.5); x < 128; x += 5) P.dStroke([[x - 1.2, y], [x, y + 1], [x + 1.2, y]], 0.35, 0.35, '#74aa36'); });
    const tl = P.begin(bodyD, { round: 4 }).stroke([[36, 106], [18, 100], [9, 86], [11, 72], [17, 64]], 7, 1.5).end();
    P.onPiece(tl, () => { for (const [x, y] of [[13, 94], [9, 82]]) P.dEll(x, y, 3.5, 1.8, PURP, 1.2); });
    P.begin(bodyDD, { round: 6 }).stroke(arc(64, 106, 48, 8, Math.PI, Math.PI * 2, 14), 9.5, 9.5).end();
    const low = P.begin(body, { round: 7 }).stroke(arc(64, 106, 48, 8, 0, Math.PI, 16), 9.5, 9.5).end();
    P.begin(bodyDD, { round: 6 }).stroke(arc(64, 90, 36, 7, Math.PI, Math.PI * 2, 12), 9.5, 9.5).end();
    const neck = P.begin(body, { round: 8 }).stroke([[64, 92], [67, 74], [65, 56], [60, 42]], 11, 9.5).end();
    const mid = P.begin(body, { round: 7 }).stroke(arc(64, 90, 36, 7, 0, Math.PI, 14), 9.5, 9.5).end();
    for (const id of [low, mid, neck]) scales(id);
    P.onPiece(low, () => { for (let i = 1; i < 8; i++) { const a = Math.PI * i / 8; diamond(P, 64 + Math.cos(a) * 48, 106 + Math.sin(a) * 8 - 3, 4.8); } });
    P.onPiece(mid, () => { for (let i = 1; i < 6; i++) { const a = Math.PI * i / 6; diamond(P, 64 + Math.cos(a) * 36, 90 + Math.sin(a) * 7 - 3, 4.5); } });
    P.onPiece(neck, () => { for (const [x, y] of [[66, 82], [66, 68], [63, 55]]) diamond(P, x, y, 5.5, Math.PI / 2); });
    // Hinterkopf: Keil mit Augenwülsten an den Seiten, Schnauze leicht nach links
    const head = P.begin(body, { round: 10 }).ell(60, 34, 22, 15, -0.15).ell(42, 40, 11, 8, -0.3).end();
    scales(head);
    P.onPiece(head, () => { diamond(P, 62, 32, 8, -0.15); P.dPoly([[48, 26], [55, 22], [54, 28]], PURP); P.dPoly([[76, 22], [70, 20], [71, 26]], PURP); });
    P.toneShift(head, (x, y) => y > 40, 1);
  }
};
