// ZEPPOX (Nr. 79, Plastik/Flug): Luftschiff – grosser, praller Ballonkörper (goldgelb mit Bahnen) wie ein freundlicher
// Wal, Leitwerk aus rosa Modellierballons (wie Ballo), Ballonknoten am Heck, Korbgondel an Seilen mit Propeller,
// aus der ein kleines Ballo herausschaut.
'use strict';
const GOLD = ['#fff8d8', '#f8cc5a', '#e4a83a', '#ae7424', '#744614'], PINK = ['#fff0f8', '#f772b2', '#dc4890', '#a82a6e', '#6a1446'];
const PINKD = ['#f088bc', '#cc4a8c', '#ac3472', '#802258', '#52103a'], WICKER = ['#f0c890', '#d49a5a', '#a86a36', '#7a4622', '#4e2a12'];
const BELLY = ['#fffdf4', '#fff4d4', '#f8e2a8', '#d4b474', '#a08446'];
function seg(P, m, a, b, r, opt) {
  const cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2, L = Math.hypot(b[0] - a[0], b[1] - a[1]) / 2 + r * 0.35, ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const id = P.begin(m, Object.assign({ round: r * 0.95 }, opt || {})).ell(cx, cy, L, r, ang).end();
  const c = Math.cos(ang), s = Math.sin(ang), nx = -s, ny = c, side = (nx * -0.55 + ny * -0.8) > 0 ? 1 : -1, o = r * 0.48 * side, p = t => [cx + c * L * t + nx * o, cy + s * L * t + ny * o];
  P.dStroke([p(-0.6), p(-0.1), p(0.35)], Math.max(1, r * 0.2), Math.max(0.6, r * 0.1), '#ffb8dc'); P.dStroke([p(-0.52), p(-0.12), p(0.2)], Math.max(0.6, r * 0.11), 0.5, '#ffffff');
  return id;
}
function knot(P, m, x, y, ang, k) {
  const c = Math.cos(ang), s = Math.sin(ang), T = (u, v) => [x + c * u * k - s * v * k, y + s * u * k + c * v * k];
  P.begin(m, { round: 2, noShadow: true }).poly([T(-3, -2.6), T(4, -1.4), T(6.5, -2.6), T(6.5, 2.6), T(4, 1.4), T(-3, 2.6)]).end();
  P.begin(m, { round: 2, noShadow: true }).ell(...T(8, 0), 2.4 * k, 3.2 * k, ang).end();
}
function rrect(P, x0, y0, x1, y1, r) { return P.poly([[x0 + r, y0], [x1 - r, y0], [x1, y0 + r], [x1, y1 - r], [x1 - r, y1], [x0 + r, y1], [x0, y1 - r], [x0, y0 + r]]).ell(x0 + r, y0 + r, r, r).ell(x1 - r, y0 + r, r, r).ell(x0 + r, y1 - r, r, r).ell(x1 - r, y1 - r, r, r); }
// Korbgeflecht
function weave(P, x0, y0, x1, y1) { for (let y = y0; y < y1; y += 4) for (let x = x0 + ((y - y0) / 4 % 2) * 3; x < x1; x += 6) { P.dStroke([[x, y + 0.5], [x + 3.5, y + 0.5]], 0.6, 0.6, '#7a4622'); P.dStroke([[x + 0.5, y], [x + 3, y]], 0.4, 0.4, '#f0c890'); } }
module.exports = {
  size: 160,
  front(P, kind) {
    const gold = P.mat(GOLD, { line: '#3e2408', gloss: true, soft: 0.5 }), pink = P.mat(PINK, { line: '#3a0c26', gloss: true, soft: 0.45 }), pinkD = P.mat(PINKD, { line: '#2e0a1e', gloss: true, soft: 0.45 });
    const wicker = P.mat(WICKER, { line: '#2e1808' }), rope = '#6a4a2a', belly = P.mat(BELLY, { line: '#5a3e14', soft: 0.4 });
    // Leitwerk hinten (rosa Ballons)
    seg(P, pinkD, [118, 46], [140, 14], 9);
    seg(P, pinkD, [118, 88], [140, 118], 9);
    // Seile zur Gondel
    for (const [a, b] of [[[54, 98], [50, 128]], [[98, 100], [102, 128]], [[70, 104], [66, 128]], [[86, 104], [88, 128]]]) P.dStroke([a, b], 0.6, 0.6, rope);
    // Ballonkörper
    const body = P.begin(gold, { round: 34 }).ell(76, 64, 64, 44).end();
    // Bahnen: abwechselnd eine Stufe dunkler (Schattierung bleibt erhalten)
    const lat = (x, y) => (y - 64) / (44 * Math.sqrt(Math.max(0.02, 1 - ((x - 76) / 64) ** 2)));
    P.toneShift(body, (x, y) => { const k = lat(x, y); return (k > -0.62 && k < -0.24) || (k > 0.18 && k < 0.56); }, 1);
    P.onPiece(body, () => {
      for (const k of [-0.62, -0.24, 0.18, 0.56]) { const pts = []; for (let x = 16; x <= 136; x += 4) pts.push([x, 64 + k * 44 * Math.sqrt(Math.max(0, 1 - ((x - 76) / 64) ** 2))]); P.dStroke(pts, 0.5, 0.5, '#8a5a1c'); }
      P.dStroke([[30, 40], [52, 28], [84, 24], [112, 30]], 1.6, 1, '#fff8d8'); P.dStroke([[36, 38], [56, 29], [80, 26]], 0.7, 0.5, '#ffffff');
    });
    // Ballonknoten am Heck
    knot(P, pink, 137, 64, 0, 1.6);
    // seitliche Flosse vorne (rosa Ballon)
    seg(P, pink, [88, 84], [112, 108], 9);
    // Gondel mit Propeller und mitfahrendem Ballo
    P.begin(pink, { round: 6 }).ell(92, 124, 7, 6.5).end();
    P.begin(pink, { round: 3 }).ell(87, 115, 2.4, 5, -0.3).end(); P.begin(pinkD, { round: 3 }).ell(97, 115, 2.4, 5, 0.3).end();
    P.dEll(89, 123, 1.2, 1.5, '#2a0a1a'); P.dEll(95, 122.5, 1.1, 1.4, '#2a0a1a'); P.px(89, 122, '#ffffff'); P.px(95, 122, '#ffffff');
    const basket = P.begin(wicker, { round: 6 }); rrect(basket, 46, 128, 106, 150, 5); const bk = basket.end();
    P.onPiece(bk, () => weave(P, 47, 134, 106, 150));
    P.begin(wicker, { round: 3, noShadow: true }).poly([[44, 126], [108, 126], [108, 133], [44, 133]]).end();
    P.dStroke([[46, 129], [106, 129]], 0.4, 0.4, '#f0c890');
    P.begin(wicker, { round: 2 }).poly([[106, 136], [116, 136], [116, 140], [106, 140]]).end();
    P.begin(P.mat(['#ffffff', '#e4ecf4', '#b4c0d0', '#7a8698', '#4a5466'], { line: '#262c3a', gloss: true }), { round: 2, noShadow: true }).ell(119, 131, 2.4, 7, 0.2).ell(119, 145, 2.4, 7, -0.2).ell(118, 138, 2.6, 2.6).end();
    // Gesicht vorne links
    if (kind === 'b') { P.eyeClosed(36, 60, 9, 9, { line: '#3e2408' }); P.eyeClosed(62, 54, 7, 8, { line: '#3e2408' }); }
    else if (kind === 'h') { P.eyeHurt(36, 60, 8, 9, { side: 1, line: '#3e2408' }); P.eyeHurt(62, 54, 7, 7, { side: -1, line: '#3e2408' }); }
    else { P.eye(36, 59, 9, 11, '#3a6ac0', { line: '#3e2408', lookX: -0.5 }); P.eye(62, 53, 7, 9.5, '#3a6ac0', { line: '#3e2408', lookX: -0.5 }); }
    P.dEll(20, 68, 4, 2.6, '#ff8a7a'); P.dEll(62, 68, 4.5, 2.6, '#ff8a7a');
    if (kind === 'h') { P.dEll(36, 77, 6, 4.5, '#3e2408'); P.dEll(36, 78.5, 3.6, 2.2, '#ff8a9a'); P.dEll(84, 40, 3, 4, '#7ab8ff'); P.dEll(84, 38, 1.5, 1.5, '#e8f4ff'); }
    else { P.dStroke([[18, 72], [26, 78], [36, 80], [48, 78]], 1, 1, '#3e2408'); P.dStroke([[47, 76], [50, 80]], 0.7, 0.6, '#3e2408'); P.dEll(34, 81.5, 3.6, 1.8, '#ff8a9a'); }
  },
  back(P) {
    const gold = P.mat(GOLD, { line: '#3e2408', gloss: true, soft: 0.5 }), pink = P.mat(PINK, { line: '#3a0c26', gloss: true, soft: 0.45 }), pinkD = P.mat(PINKD, { line: '#2e0a1e', gloss: true, soft: 0.45 });
    const wicker = P.mat(WICKER, { line: '#2e1808' }), rope = '#6a4a2a';
    // Rückansicht schräg von hinten: Heck mit Leitwerk links (nah), Bug rechts (fern)
    seg(P, pinkD, [36, 36], [18, 8], 8);
    for (const [a, b] of [[[44, 84], [40, 102]], [[84, 86], [90, 102]], [[60, 88], [58, 102]], [[72, 88], [74, 102]]]) P.dStroke([a, b], 0.6, 0.6, rope);
    const body = P.begin(gold, { round: 28 }).ell(68, 52, 54, 38).end();
    const lat = (x, y) => (y - 52) / (38 * Math.sqrt(Math.max(0.02, 1 - ((x - 68) / 54) ** 2)));
    P.toneShift(body, (x, y) => { const k = lat(x / 2, y / 2); return (k > -0.62 && k < -0.24) || (k > 0.18 && k < 0.56); }, 1);
    P.onPiece(body, () => {
      for (const k of [-0.62, -0.24, 0.18, 0.56]) { const pts = []; for (let x = 18; x <= 118; x += 3) pts.push([x, 52 + k * 38 * Math.sqrt(Math.max(0, 1 - ((x - 68) / 54) ** 2))]); P.dStroke(pts, 0.4, 0.4, '#8a5a1c'); }
      P.dStroke([[30, 30], [50, 20], [76, 16], [100, 22]], 1.3, 0.8, '#fff8d8'); P.dStroke([[36, 28], [52, 21], [72, 18]], 0.6, 0.4, '#ffffff');
    });
    seg(P, pink, [38, 70], [24, 92], 8);
    knot(P, pink, 16, 52, Math.PI, 1.4);
    // Gondel mit Ballo (von hinten: Ohren)
    P.begin(pink, { round: 5 }).ell(72, 98, 6, 5.5).end(); P.begin(pink, { round: 3 }).ell(68, 90, 2, 4.4, -0.3).end(); P.begin(pink, { round: 3 }).ell(76, 90, 2, 4.4, 0.3).end();
    const basket = P.begin(wicker, { round: 5 }); rrect(basket, 34, 102, 96, 122, 5); const bk = basket.end();
    P.onPiece(bk, () => weave(P, 35, 107, 96, 122));
    P.begin(wicker, { round: 3, noShadow: true }).poly([[32, 100], [98, 100], [98, 106], [32, 106]]).end();
    P.begin(wicker, { round: 2 }).poly([[24, 112], [34, 112], [34, 116], [24, 116]]).end();
    P.begin(P.mat(['#ffffff', '#e4ecf4', '#b4c0d0', '#7a8698', '#4a5466'], { line: '#262c3a', gloss: true }), { round: 2, noShadow: true }).ell(22, 108, 2, 5, 0.2).ell(22, 120, 2, 5, -0.2).ell(22, 114, 2.2, 2.2).end();
  }
};
