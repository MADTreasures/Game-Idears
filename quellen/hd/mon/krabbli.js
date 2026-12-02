// KRABBLI (Nr. 10, Käfer): Blattlarve – gelbgrüne Raupe mit grossem Kopf, Fühlern mit Kugelspitzen, grossen Augen, Körpersegmenten
// mit hellem Bauchband und gelben Tupfen, Stummelbeinchen; knabbert an einem angebissenen Blatt.
'use strict';
const SKIN = ['#eaffb0', '#bce05a', '#9ccc3e', '#6c9e2c', '#4a7420'], SKIND = ['#bce05a', '#a4d046', '#86b434', '#5e8828', '#3e5e1a'];
const LEAF = ['#9adc78', '#5cb04a', '#3a8a3a', '#2a6a2e', '#1a4a20'], BALL = ['#fffbe0', '#ffe88a', '#f8c83a', '#d0901e', '#9a6010'];
module.exports = {
  size: 160,
  front(P, kind) {
    const skin = P.mat(SKIN, { line: '#16200c' }), skinD = P.mat(SKIND, { line: '#121a0a' }), belly = P.mat('#f4ffd8', { line: '#4a6a22', hl: 0.7 });
    const foot = P.mat('#5b8a2a', { line: '#16200c' }), ball = P.mat(BALL, { line: '#5a3a08', gloss: true }), leafM = P.mat(LEAF, { line: '#0c240e' }), stalk = P.mat('#5b8a2a', { line: '#16200c' });
    // --- Körpersegmente von hinten (Schwanzspitze) nach vorn ---
    const segs = [[146, 136, 11, 10], [132, 130, 15, 15], [114, 122, 19, 19], [96, 110, 22, 22], [80, 94, 23, 23]];
    for (const [x, y, rx, ry] of segs.slice(0, 4)) for (const dx of [-0.45, 0.35]) P.begin(foot, { round: 3 }).ell(x + dx * rx, y + ry * 0.85, 3.6, 4.5).end();
    P.begin(skin, { round: 4 }).poly([[150, 130], [158, 122], [154, 134]]).end();                                               // Schwanzstachel
    const ids = [];
    for (const [x, y, rx, ry] of segs) {
      const id = P.begin(skin, { round: Math.min(rx, ry) * 0.9 }).ell(x, y, rx, ry).end(); ids.push(id);
      P.toneShift(id, (px, py) => Math.hypot(px - (x - rx * 0.25), py - (y - ry * 0.3)) > ry * 1.05, 1);
      P.onPiece(id, () => { P.dEll(x - rx * 0.05, y + ry * 0.62, rx * 0.8, ry * 0.32, '#f4ffd8'); P.dEll(x - rx * 0.1, y + ry * 0.55, rx * 0.7, ry * 0.12, '#ffffff'); P.dEll(x + rx * 0.15, y - ry * 0.42, rx * 0.22, ry * 0.2, '#e0a020'); P.dEll(x + rx * 0.15, y - ry * 0.45, rx * 0.16, ry * 0.14, '#f8d040'); P.dEll(x + rx * 0.1, y - ry * 0.5, rx * 0.06, ry * 0.05, '#fff6c0'); });
    }
    // vordere Beinchen am Brustsegment
    for (const [x, y] of [[62, 108], [70, 114]]) P.begin(foot, { round: 3 }).ell(x, y, 3.6, 5).end();
    // --- angebissenes Blatt (vorn unten links) ---
    const lf = P.begin(leafM, { round: 8 }).poly([[18, 150], [10, 136], [14, 118], [26, 104], [42, 98], [52, 106], [50, 124], [38, 142]]).ell(48, 101, 4, 4, 0, true).ell(52, 108, 4, 4, 0, true).ell(51, 115, 3.6, 3.6, 0, true).end();
    P.onPiece(lf, () => { P.dStroke([[18, 148], [28, 126], [42, 104]], 0.7, 0.4, '#1e5a22'); for (const [a, b] of [[[24, 136], [14, 130]], [[28, 126], [40, 124]], [[34, 116], [24, 110]], [[22, 142], [34, 140]], [[38, 110], [46, 114]]]) P.dStroke([a, b], 0.5, 0.3, '#1e5a22'); });
    P.begin(stalk, { round: 2 }).stroke([[18, 150], [14, 154]], 1.6, 1.2).end();
    // --- Fühler mit Kugelspitzen ---
    P.begin(skinD, { round: 2 }).stroke([[46, 38], [38, 22], [30, 12]], 2.2, 1.6).end();
    P.begin(skinD, { round: 2 }).stroke([[70, 36], [80, 20], [90, 12]], 2.2, 1.6).end();
    P.begin(ball, { round: 5 }).ell(29, 11, 6, 6).end(); P.begin(ball, { round: 5 }).ell(91, 11, 6, 6).end();
    // --- Kopf ---
    const head = P.begin(skin, { round: 22 }).ell(56, 62, 34, 29).end();
    P.toneShift(head, (x, y) => Math.hypot(x - 50, y - 54) > 33, 1);
    P.onPiece(head, () => { P.dEll(32, 78, 6.5, 4, '#f4a8a0'); P.dEll(82, 78, 6.5, 4, '#f4a8a0'); for (const [x, y] of [[52, 38], [62, 37], [72, 42]]) P.dEll(x, y, 2, 1.6, '#76a832'); });
    // Augen
    if (kind === 'b') { P.eyeClosed(42, 64, 10, 11, { line: '#16200c' }); P.eyeClosed(72, 62, 10, 11, { line: '#16200c' }); }
    else if (kind === 'h') { P.eyeHurt(42, 64, 9, 10, { side: 1, line: '#16200c' }); P.eyeHurt(72, 62, 9, 10, { side: -1, line: '#16200c' }); P.dEll(92, 52, 2.8, 3.6, '#7ab8ff'); P.dEll(91.5, 51, 1.2, 1.2, '#e8f4ff'); }
    else { P.eye(42, 64, 10, 12, '#2a2a1e', { line: '#16200c', lookX: -0.5 }); P.eye(72, 62, 10, 12, '#2a2a1e', { line: '#16200c', lookX: -0.5 }); }
    // Mund mit kleinen Beisszangen
    if (kind === 'h') { P.dEll(54, 86, 6, 5, '#2a1a10'); P.dEll(54, 88, 3.6, 2, '#e86a7a'); }
    else { P.dStroke([[48, 84], [54, 87], [60, 84]], 0.9, 0.9, '#16200c'); P.dEll(54, 87.5, 2, 1.2, '#e86a7a'); }
  },
  back(P) {
    const skin = P.mat(SKIN, { line: '#16200c' }), skinD = P.mat(SKIND, { line: '#121a0a' }), foot = P.mat('#5b8a2a', { line: '#16200c' }), ball = P.mat(BALL, { line: '#5a3a08', gloss: true });
    // Segmente kommen auf den Betrachter zu (unten gross), Kopf oben
    const segs = [[64, 64, 22, 15], [64, 80, 25, 16], [64, 96, 28, 16], [64, 110, 30, 13]];
    for (const s of [-1, 1]) for (const [y, dx] of [[116, 28], [102, 27], [86, 24]]) P.begin(foot, { round: 3 }).ell(64 + s * dx, y, 4, 5).end();
    for (const [x, y, rx, ry] of segs) {
      const id = P.begin(skin, { round: Math.min(rx, ry) * 0.9 }).ell(x, y, rx, ry).end();
      P.toneShift(id, (px, py) => Math.hypot((px - (x - rx * 0.2)) / rx, (py - (y - ry * 0.4)) / ry) > 0.98, 1);
      P.onPiece(id, () => { for (const s of [-1, 1]) { P.dEll(x + s * rx * 0.42, y - ry * 0.2, 3.4, 2.8, '#e0a020'); P.dEll(x + s * rx * 0.42, y - ry * 0.26, 2.4, 2, '#f8d040'); P.px(x + s * rx * 0.42 - 0.6, y - ry * 0.4, '#fff6c0'); } });
    }
    P.begin(skin, { round: 3 }).poly([[60, 120], [64, 126], [68, 120]]).end();
    P.begin(skinD, { round: 2 }).stroke([[54, 34], [44, 20], [36, 12]], 2, 1.5).end(); P.begin(skinD, { round: 2 }).stroke([[74, 34], [84, 20], [92, 12]], 2, 1.5).end();
    P.begin(ball, { round: 5 }).ell(35, 11, 5.5, 5.5).end(); P.begin(ball, { round: 5 }).ell(93, 11, 5.5, 5.5).end();
    const head = P.begin(skin, { round: 18 }).ell(64, 44, 26, 21).end();
    P.toneShift(head, (x, y) => Math.hypot(x - 58, y - 36) > 25, 1);
    P.onPiece(head, () => { for (const [x, y] of [[56, 30], [66, 28], [74, 34]]) P.dEll(x, y, 2, 1.6, '#76a832'); });
  }
};
