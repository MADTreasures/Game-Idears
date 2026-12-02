// DISCORA (Nr. 31, Glitzer/Elektro): Discokugel – eine Spiegelkugel aus vielen kleinen Spiegelplättchen (einige fangen
// farbiges Licht), mit grossen violetten Kopfhörern (Blitz-Symbol), Plateau-Schuhen und Ärmchen. Farbige Lichtstrahlen und
// Funkelsterne rundherum, kleine Stromfunken an den Kopfhörern.
'use strict';
const SILVER = ['#ffffff', '#e4e8f4', '#c0c8e0', '#8a92b4', '#5a6088'];
const PURP = ['#e8dcff', '#b8a4f0', '#8a72d4', '#5e48a8', '#3a2a74'];
const PAD = ['#8a7ab8', '#5a4a88', '#3e3068', '#2a204a', '#1a1430'];
const SHOE = ['#ffd8f4', '#f490d8', '#d85ab8', '#a03a8a', '#6a2260'];
const GOLD = ['#fffbe0', '#ffe98a', '#f8c844', '#d0962a', '#946018'];
function spark(P, x, y, r, col) {
  P.dPoly([[x, y - r], [x + r * 0.28, y - r * 0.28], [x + r, y], [x + r * 0.28, y + r * 0.28], [x, y + r], [x - r * 0.28, y + r * 0.28], [x - r, y], [x - r * 0.28, y - r * 0.28]], col);
  P.dEll(x, y, Math.max(0.8, r * 0.22), Math.max(0.8, r * 0.22), '#ffffff');
}
// Spiegelplättchen auf einer Kugel (cx, cy, r); spin = Drehung der Kachelung; nur auf Teil id
function mirrorTiles(P, id, cx, cy, r, spin, seed, calm) {
  const S = P.s, L = [-0.5, -0.65, 0.58], LL = Math.hypot(...L), l = L.map(v => v / LL);
  const tint = ['#ff9ad8', '#9ae8ff', '#fff09a', '#c8a8ff', '#ffffff', '#ffb0a0'];
  const hash = (a, b) => { let h = (a * 73856093) ^ (b * 19349663) ^ seed; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const step = 0.2;
  P.onPiece(id, () => {
    for (let py = Math.floor((cy - r) * S); py <= Math.ceil((cy + r) * S); py++) for (let px = Math.floor((cx - r) * S); px <= Math.ceil((cx + r) * S); px++) {
      const x = (px + 0.5) / S, y = (py + 0.5) / S, nx = (x - cx) / r, ny = (y - cy) / r, q = nx * nx + ny * ny; if (q >= 0.97) continue;
      const nz = Math.sqrt(1 - q), lon = Math.atan2(nx, nz) + spin, lat = Math.asin(ny);
      const tu = lon / step, tv = lat / step, iu = Math.floor(tu), iv = Math.floor(tv), fu = tu - iu, fv = tv - iv;
      const cosl = Math.cos(lat), du = Math.min(fu, 1 - fu) * cosl * r * step, dv = Math.min(fv, 1 - fv) * r * step;
      let col;
      const qq = calm && ((x - calm[0]) / calm[2]) ** 2 + ((y - calm[1]) / calm[3]) ** 2 < 1;
      if (du < 0.55 || dv < 0.55) col = qq ? '#a8b0cc' : '#5a6088';                                                   // Fugen
      else {
        const lam = nx * l[0] + ny * l[1] + nz * l[2], h = hash(iu, iv), b = lam * 2.2 + (h - 0.5) * 1.6;
        const quiet = calm && ((x - calm[0]) / calm[2]) ** 2 + ((y - calm[1]) / calm[3]) ** 2 < 1;
        if (h > 0.86 && !quiet) col = tint[Math.floor(h * 1000) % tint.length];
        else if (quiet) col = b > 0.9 ? '#ffffff' : b > 0.1 ? '#eef0fa' : '#d4d9ec';
        else col = b > 1.35 ? '#ffffff' : b > 0.75 ? '#e4e8f4' : b > 0.2 ? '#c0c8e0' : b > -0.4 ? '#8a92b4' : '#6a7098';
        if ((du < 1.3 || dv < 1.3) && fu < 0.5 && fv < 0.5 && col !== '#5a6088') col = col === '#ffffff' ? '#ffffff' : '#eef0fa';   // Kantenlicht
      }
      P.px(x, y, col);
    }
  });
}
function bolt(P, x, y, s, col) { P.dStroke([[x, y], [x + 3 * s, y + 3 * s], [x + 1 * s, y + 4 * s], [x + 5 * s, y + 8 * s]], 0.7 * s, 0.5 * s, col); }
module.exports = {
  size: 160,
  front(P, kind) {
    const ball = P.mat(SILVER, { line: '#2a2850', soft: 0.6 }), purp = P.mat(PURP, { line: '#1e1440', gloss: true }), pad = P.mat(PAD, { line: '#0e0a1e' });
    const shoe = P.mat(SHOE, { line: '#3a0a34', gloss: true }), leg = P.mat(PURP.map((c, i) => PURP[Math.min(4, i + 1)]), { line: '#1e1440' }), gold = P.mat(GOLD, { line: '#5a3608', gloss: true });
    // Lichtstrahlen hinter der Kugel
    for (const [a, c, l] of [[-2.5, '#ffc8ec', 74], [-1.9, '#c8f0ff', 76], [-0.6, '#fff4b0', 78], [-0.2, '#e0d0ff', 76], [2.8, '#c8f0ff', 74], [0.4, '#ffc8ec', 74]]) {
      const x0 = 80 + Math.cos(a) * 48, y0 = 80 + Math.sin(a) * 48, x1 = 80 + Math.cos(a) * l, y1 = 80 + Math.sin(a) * l;
      P.dStroke([[x0, y0], [x1, y1]], 1.4, 0.4, c);
    }
    for (const [x, y, r, c] of [[16, 20, 6, '#fff09a'], [146, 22, 5, '#ffc8ec'], [10, 120, 4, '#c8f4ff'], [150, 128, 5, '#fff09a'], [40, 6, 3, '#e8c0ff']]) spark(P, x, y, r, c);
    for (const [x, y, c] of [[28, 44, '#ff9ad8'], [132, 52, '#9ae8ff'], [20, 86, '#fff09a'], [140, 104, '#c8a8ff'], [124, 10, '#9ae8ff']]) { P.dEll(x, y, 1.6, 1.6, c); P.px(x, y, '#ffffff'); }
    // Beine mit Plateau-Schuhen
    for (const x of [62, 98]) P.begin(leg, { round: 4 }).stroke([[x, 124], [x, 140]], 5, 4.5).end();
    for (const x of [60, 100]) {
      P.begin(shoe, { round: 4 }).poly([[x - 13, 140], [x + 9, 140], [x + 11, 146], [x + 11, 152], [x - 13, 152], [x - 15, 146]]).end();
      P.dStroke([[x - 14, 148], [x + 10, 148]], 0.8, 0.8, '#ffffff');
      P.dEll(x - 6, 143, 2.5, 1.2, '#ffd8f4');
    }
    // hinterer Kopfhörer (rechts, halb verdeckt)
    P.begin(purp, { round: 7 }).ell(128, 80, 11, 17, 0.1).end();
    // Ärmchen
    P.begin(leg, { round: 4 }).stroke([[40, 100], [28, 108], [22, 102]], 4.6, 4).end(); P.begin(purp, { round: 4 }).ell(20, 99, 5.5, 5.5).end();
    P.begin(leg, { round: 4 }).stroke([[118, 104], [130, 112], [136, 104]], 4.6, 4).end(); P.begin(purp, { round: 4 }).ell(138, 101, 5.5, 5.5).end();
    // Kugel
    const cx = 80, cy = 82, r = 46;
    const b = P.begin(ball, { round: 30 }).ell(cx, cy, r, r).end();
    mirrorTiles(P, b, cx, cy, r, 0.35, 77, [85, 94, 34, 24]);
    // Glanzstern oben links
    spark(P, 58, 52, 7, '#ffffff');
    // Kopfhörerbügel
    P.begin(purp, { round: 4 }).stroke([[36, 72], [40, 50], [56, 34], [80, 30], [104, 34], [120, 50], [126, 66]], 5, 5).end();
    P.begin(pad, { round: 3 }).stroke([[58, 34], [80, 30], [102, 34]], 3, 3).end();
    // vorderer Kopfhörer (links)
    const cup = P.begin(purp, { round: 8 }).ell(36, 84, 13, 19, -0.1).end();
    P.begin(pad, { round: 4 }).ell(44, 84, 5, 16, -0.1).end();
    P.onPiece(cup, () => { P.dPoly([[34, 72], [28, 86], [34, 86], [30, 98], [42, 80], [35, 80], [39, 72]], '#fff09a'); P.dStroke([[30, 74], [28, 80]], 0.6, 0.6, '#e8dcff'); });
    // Stromfunken
    bolt(P, 14, 64, 1.2, '#fff09a'); bolt(P, 138, 58, 1, '#fff09a');
    // Gesicht
    const L = '#1e1440';
    if (kind === 'b') { P.eyeClosed(70, 86, 9, 10, { line: L }); P.eyeClosed(100, 84, 8.5, 10, { line: L }); }
    else if (kind === 'h') { P.eyeHurt(70, 86, 8.5, 9, { side: 1, line: L }); P.eyeHurt(100, 84, 8, 8.5, { side: -1, line: L }); }
    else {
      P.eye(70, 86, 9, 11, '#7a4ad8', { line: L, lookX: -0.5 }); P.eye(100, 84, 8.5, 10.5, '#7a4ad8', { line: L, lookX: -0.5 });
      for (const [x, y] of [[73.5, 90], [103, 88]]) { P.px(x, y, '#ffffff'); P.px(x + 1, y, '#ffffff'); P.px(x - 1, y, '#ffffff'); P.px(x, y + 1, '#ffffff'); P.px(x, y - 1, '#ffffff'); }
    }
    P.dEll(58, 100, 5, 3, '#ff8ac8'); P.dEll(112, 98, 4.5, 2.8, '#ff8ac8');
    if (kind === 'h') { P.dEll(84, 106, 6, 5, '#2a0c30'); P.dEll(84, 108, 4, 2.4, '#ff6a90'); P.dEll(124, 46, 3, 4, '#7ab8ff'); P.dEll(124, 44.5, 1.4, 1.4, '#e8f4ff'); }
    else { P.dPoly([[74, 102], [96, 101], [91, 108], [85, 110], [79, 108]], L); P.dEll(85, 107.5, 4, 2, '#ff6a90'); P.dStroke([[75, 102], [95, 101]], 0.5, 0.5, L); }
  },
  back(P) {
    const ball = P.mat(SILVER, { line: '#2a2850', soft: 0.6 }), purp = P.mat(PURP, { line: '#1e1440', gloss: true }), pad = P.mat(PAD, { line: '#0e0a1e' });
    const shoe = P.mat(SHOE, { line: '#3a0a34', gloss: true }), leg = P.mat(PURP.map((c, i) => PURP[Math.min(4, i + 1)]), { line: '#1e1440' });
    for (const [a, c] of [[-2.4, '#ffc8ec'], [-1.6, '#c8f0ff'], [-0.7, '#fff4b0'], [0.3, '#e0d0ff'], [2.9, '#c8f0ff']]) { const x0 = 64 + Math.cos(a) * 40, y0 = 62 + Math.sin(a) * 40, x1 = 64 + Math.cos(a) * 57, y1 = 62 + Math.sin(a) * 57; P.dStroke([[x0, y0], [x1, y1]], 1.2, 0.4, c); }
    for (const [x, y, r, c] of [[12, 16, 5, '#fff09a'], [118, 20, 4, '#ffc8ec'], [8, 100, 3.5, '#c8f4ff'], [120, 108, 4, '#fff09a']]) spark(P, x, y, r, c);
    for (const x of [48, 80]) { P.begin(leg, { round: 3 }).stroke([[x, 100], [x, 112]], 4.4, 4).end(); P.begin(shoe, { round: 3 }).poly([[x - 9, 112], [x + 9, 112], [x + 10, 117], [x + 10, 122], [x - 10, 122], [x - 10, 117]]).end(); P.dStroke([[x - 9, 119], [x + 9, 119]], 0.7, 0.7, '#ffffff'); }
    P.begin(leg, { round: 3 }).stroke([[28, 80], [18, 88], [14, 82]], 4, 3.6).end(); P.begin(purp, { round: 3 }).ell(13, 80, 5, 5).end();
    P.begin(leg, { round: 3 }).stroke([[100, 80], [110, 88], [114, 82]], 4, 3.6).end(); P.begin(purp, { round: 3 }).ell(115, 80, 5, 5).end();
    const b = P.begin(ball, { round: 26 }).ell(64, 64, 40, 40).end();
    mirrorTiles(P, b, 64, 64, 40, 1.9, 31);
    P.begin(purp, { round: 4 }).stroke([[24, 58], [28, 36], [44, 22], [64, 18], [84, 22], [100, 36], [104, 58]], 4.6, 4.6).end();
    P.begin(pad, { round: 3 }).stroke([[46, 22], [64, 18], [82, 22]], 2.6, 2.6).end();
    for (const x of [24, 104]) { const c = P.begin(purp, { round: 7 }).ell(x, 66, 10, 16).end(); P.onPiece(c, () => P.dPoly([[x - 1, 56], [x - 5, 67], [x - 1, 67], [x - 3, 76], [x + 4, 64], [x, 64], [x + 2, 56]], '#fff09a')); }
    // Aufhänger (Öse) oben auf der Kugel
    P.begin(P.mat(SILVER, { line: '#2a2850', gloss: true }), { round: 2 }).ell(64, 25, 4, 3).ell(64, 25, 2, 1.4, 0, true).end();
  }
};
