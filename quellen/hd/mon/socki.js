// SOCKI (Nr. 47, Geist): verlorene Socke – schwebende weiss-lila Ringelsocke mit Rippenbündchen, violetten Streifen,
// Spitze und Ferse in Lila, Loch in der Ferse mit ausgefransten Fäden, loser Faden, Geisterschimmer darunter.
'use strict';
const SOCK = ['#ffffff', '#fbf3fc', '#ecdcf0', '#c6aed6', '#9478ae'], STRIPE = ['#eadcfa', '#c8a8e6', '#a27ec8', '#7a58a6', '#4e3678'];
const DARK = ['#c8a8e6', '#9a74c4', '#7a56a8', '#5a3c86', '#3a2660'], LINE = '#3a2450';
const hexRGB = h => [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)];
// Pixel eines Teils (ohne Kontur) in einer anderen Farbrampe umfärben – Tonstufe bleibt, dadurch bleibt die Schattierung
function recolor(P, id, fn, R, dt) {
  const r = R.map(hexRGB), S = P.s, W = P.W;
  for (let y = 1; y < P.H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const i = y * W + x; if (P.owner[i] !== id || !fn(x / S, y / S)) continue;
    if (P.owner[i - 1] !== id || P.owner[i + 1] !== id || P.owner[i - W] !== id || P.owner[i + W] !== id) continue;
    const t = Math.max(0, Math.min(4, P.tone[i] + (dt || 0))), c = r[t]; P.tone[i] = t; P.rgb[i * 4] = c[0]; P.rgb[i * 4 + 1] = c[1]; P.rgb[i * 4 + 2] = c[2];
  }
}
function sparkle(P, x, y, s) { P.dStroke([[x - s, y], [x + s, y]], 0.6, 0.6, '#c8a8e6'); P.dStroke([[x, y - s], [x, y + s]], 0.6, 0.6, '#c8a8e6'); P.dEll(x, y, 1.3, 1.3, '#ffffff'); }
module.exports = {
  size: 160,
  front(P, kind) {
    const sock = P.mat(SOCK, { line: LINE }), cuff = P.mat(STRIPE, { line: LINE }), inside = P.mat(['#6a4a8a', '#4e3470', '#3a2458', '#2a1844', '#1c0e30'], { line: LINE, soft: 0.3 });
    // Geisterschimmer und Bewegungsstriche unter der Socke
    P.dEll(74, 152, 46, 4.5, '#e2d4ee'); P.dEll(74, 152, 30, 2.8, '#d2bfe4');
    for (const [x0, x1, y] of [[30, 52, 146], [66, 96, 148], [108, 124, 144]]) P.dStroke([[x0, y], [x1, y]], 0.9, 0.9, '#b49ad0');
    // Sockenkörper: Schaft, Ferse, Fuss (ein Teil)
    const body = P.begin(sock, { round: 22 }).stroke([[82, 40], [84, 96]], 26, 27).stroke([[98, 118], [38, 122]], 21, 17).ell(102, 112, 25, 27).end();
    // Streifen (umgefärbt, gebogen wie um einen Zylinder), Spitze und Ferse lila
    recolor(P, body, (x, y) => { const c = (x - 82) * (x - 82) * 0.004; return (y - c > 74 && y - c < 84) || (y - c > 94 && y - c < 102); }, STRIPE);
    recolor(P, body, (x, y) => x < 44 + (y - 122) * 0.3, DARK);
    recolor(P, body, (x, y) => (x - 112) ** 2 / 400 + (y - 120) ** 2 / 420 < 1 && x > 96, DARK);
    // Maschen: feine V-Stiche
    P.onPiece(body, () => { for (let y = 40; y < 142; y += 5) for (let x = 30 + ((y / 5) % 2) * 3; x < 128; x += 6) { P.px(x - 1, y, '#d8c4e4'); P.px(x, y + 1, '#d8c4e4'); P.px(x + 1, y, '#d8c4e4'); } });
    // Loch in der Ferse mit Fransen
    P.onPiece(body, () => { P.dEll(116, 120, 7, 6, '#5a3c86'); P.dEll(116, 120.5, 5.5, 4.6, '#1c0e30'); P.dEll(117, 122, 2.5, 1.6, '#3a2458'); for (const [a, b] of [[[109, 116], [106, 113]], [[111, 125], [108, 128]], [[122, 117], [125, 114]], [[121, 125], [124, 128]], [[115, 114], [115, 110]]]) P.dStroke([a, b], 0.5, 0.5, '#c8a8e6'); });
    // Bündchen mit Rippen und Öffnung
    const cf = P.begin(cuff, { round: 8 }).poly([[54, 14], [110, 14], [111, 36], [53, 36]]).ell(82, 14, 28, 6).ell(82, 36, 29, 5).end();
    P.onPiece(cf, () => { for (let x = 56; x <= 108; x += 4) P.dStroke([[x, 16], [x + (x - 82) * 0.02, 38]], 0.55, 0.55, '#7a58a6'); });
    P.begin(inside, { round: 4, noShadow: true }).ell(82, 13, 24, 4.5).end();
    // loser Faden an der Spitze
    P.dStroke([[26, 128], [18, 134], [22, 140], [14, 144]], 0.7, 0.7, '#7a56a8');
    // Gesicht
    const E = [[70, 56, 8, 9.5, 1], [96, 55, 7.5, 9, -1]];
    if (kind === 'b') E.forEach(([x, y, rx, ry]) => P.eyeClosed(x, y, rx, ry, { line: LINE }));
    else if (kind === 'h') { E.forEach(([x, y, rx, ry, s]) => P.eyeHurt(x, y, rx - 1, ry - 1, { side: s, line: LINE })); P.dEll(118, 46, 2.8, 3.8, '#8ad0ff'); P.dEll(118, 45, 1.3, 1.5, '#e8f6ff'); }
    else E.forEach(([x, y, rx, ry]) => P.eye(x, y, rx, ry, '#7a4ac0', { line: LINE, lookX: -0.4, lookY: -0.2 }));
    P.onPiece(body, () => { P.dEll(60, 68, 5, 2.6, '#f4b0d0'); P.dEll(106, 67, 5, 2.6, '#f4b0d0'); });
    if (kind === 'h') { P.dEll(83, 70, 5.5, 4.5, '#2a1440'); P.dEll(83, 72, 3.4, 2, '#f07a9a'); }
    else { P.dStroke([[76, 67], [82, 71], [89, 67]], 1, 1, LINE); }
    for (const [x, y, s] of [[30, 30, 4], [136, 46, 4], [22, 86, 3], [140, 90, 3]]) sparkle(P, x, y, s);
  },
  back(P) {
    const sock = P.mat(SOCK, { line: LINE }), cuff = P.mat(STRIPE, { line: LINE }), inside = P.mat(['#6a4a8a', '#4e3470', '#3a2458', '#2a1844', '#1c0e30'], { line: LINE, soft: 0.3 });
    P.dEll(62, 124, 40, 3, '#e2d4ee');
    // von hinten: Schaft, Ferse (mit Loch) nach vorn, Fuss geht nach links weg
    const body = P.begin(sock, { round: 20 }).stroke([[62, 36], [64, 84]], 24, 25).stroke([[60, 100], [26, 104]], 18, 14).ell(66, 98, 26, 22).end();
    recolor(P, body, (x, y) => { const c = (x - 63) * (x - 63) * 0.004; return (y - c > 58 && y - c < 67) || (y - c > 76 && y - c < 83); }, STRIPE);
    recolor(P, body, (x, y) => (x - 66) ** 2 / 500 + (y - 104) ** 2 / 300 < 1, DARK);
    recolor(P, body, (x, y) => x < 20, DARK);
    P.onPiece(body, () => { for (let y = 30; y < 122; y += 4) for (let x = 10 + ((y / 4) % 2) * 2.5; x < 100; x += 5) { P.px(x - 0.5, y, '#d8c4e4'); P.px(x, y + 0.5, '#d8c4e4'); P.px(x + 0.5, y, '#d8c4e4'); } });
    P.onPiece(body, () => { P.dEll(68, 104, 7, 5.5, '#5a3c86'); P.dEll(68, 104.5, 5.5, 4.2, '#1c0e30'); for (const [a, b] of [[[61, 101], [58, 98]], [[75, 101], [78, 98]], [[63, 108], [60, 111]], [[74, 108], [77, 111]]]) P.dStroke([a, b], 0.45, 0.45, '#c8a8e6'); });
    const cf = P.begin(cuff, { round: 7 }).poly([[36, 12], [90, 12], [91, 32], [35, 32]]).ell(63, 12, 27, 5).ell(63, 32, 28, 4.5).end();
    P.onPiece(cf, () => { for (let x = 38; x <= 88; x += 3.5) P.dStroke([[x, 14], [x, 34]], 0.45, 0.45, '#7a58a6'); });
    P.begin(inside, { round: 3, noShadow: true }).ell(63, 11, 23, 4).end();
    for (const [x, y, s] of [[14, 30, 3.5], [112, 40, 3.5], [110, 90, 3]]) sparkle(P, x, y, s);
  }
};
