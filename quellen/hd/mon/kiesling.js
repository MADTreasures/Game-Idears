// KIESLING (Nr. 14, Gestein): Steinwicht – runder grauer Kieselstein mit mürrischem Gesicht, Moosfleck, kleinem Spross
// obendrauf, Stummelärmchen und kurzen Füsschen. Risse, Sprenkel und Glanz wie ein glatter Flusskiesel.
'use strict';
const STONE = ['#f0eee6', '#c2beb2', '#9e998e', '#706b62', '#47433d'], STONED = ['#c2beb2', '#9e998e', '#7e796f', '#59554e', '#3a3732'];
const MOSS = ['#c8e890', '#8cc456', '#5e9a3a', '#3e7028', '#24481a'], LEAF = ['#d8f4a0', '#8ed05a', '#5aa83c', '#3a7a2a', '#22501a'];
function speckle(P, pts) { for (const [x, y, c] of pts) P.px(x, y, c); }
// weicher Eigenschatten unten rechts (gerastert)
function shade(P, id, fn, n) { const m = P.mats[id], S = P.s; for (let y = 0; y < P.H; y++) for (let x = 0; x < P.W; x++) { const i = y * P.W + x; if (P.owner[i] !== id || P.tone[i] >= 4 || !fn(x / S, y / S, x, y)) continue; const t = Math.max(0, Math.min(4, P.tone[i] + n)); P.tone[i] = t; const c = m.r[t]; P.rgb[i * 4] = c[0]; P.rgb[i * 4 + 1] = c[1]; P.rgb[i * 4 + 2] = c[2]; } }
function volume(P, id, cx, cy, r) { shade(P, id, (x, y, X, Y) => { const d = (x - cx) * 0.55 + (y - cy) * 0.85; return d > r + 3 || (d > r && (X + Y) % 2 === 0) || (d > r - 4 && X % 2 === 0 && Y % 2 === 0); }, 1); }
module.exports = {
  size: 160,
  front(P, kind) {
    const st = P.mat(STONE, { line: '#1e1c18' }), stD = P.mat(STONED, { line: '#161412' }), moss = P.mat(MOSS, { line: '#16300e' });
    const leaf = P.mat(LEAF, { line: '#163a10' }), stem = P.mat(['#c8a878', '#a07c50', '#7a5a34', '#58401f', '#3a2810'], { line: '#2a1a0c' });
    // --- Füsse ---
    P.begin(stD, { round: 6 }).ell(102, 146, 15, 8).end();
    P.begin(st, { round: 6 }).ell(62, 148, 16, 8).end();
    // --- Spross (hinter dem Körper ansetzend) ---
    P.begin(stem, { round: 3 }).stroke([[96, 30], [98, 18], [104, 10]], 2.6, 1.8).end();
    P.begin(leaf, { round: 6 }).poly([[104, 12], [92, 2], [80, 4], [86, 12], [98, 16]]).end();
    P.begin(leaf, { round: 6 }).poly([[104, 12], [114, 2], [128, 4], [122, 14], [108, 16]]).end();
    P.dStroke([[102, 12], [86, 6]], 0.5, 0.4, '#3a7a2a'); P.dStroke([[106, 12], [122, 7]], 0.5, 0.4, '#3a7a2a');
    // --- ferner Arm (rechts erhoben) ---
    P.begin(stD, { round: 6 }).ell(140, 74, 10, 13, 0.5).end();
    // --- Körper: grosser runder Kiesel ---
    const body = P.begin(st, { round: 40 }).ell(80, 88, 58, 56, -0.12).end();
    volume(P, body, 80, 88, 30);
    // Moosfleck oben rechts
    const mp = P.begin(moss, { round: 8 }).poly([[84, 34], [96, 28], [112, 30], [126, 40], [134, 54], [130, 62], [122, 56], [116, 60], [108, 50], [98, 50], [92, 42]]).end();
    P.onPiece(mp, () => { for (let y = 30; y < 62; y += 3) for (let x = 86; x < 134; x += 3) if (((x + y) / 3) % 2 === 0) P.px(x, y, '#9ad060'); for (const [x, y] of [[104, 38], [118, 44], [96, 40], [124, 52]]) P.dEll(x, y, 1.6, 1.2, '#d8f0a0'); });
    for (const [x, y, r] of [[136, 66, 3], [130, 70, 2], [80, 40, 2.2]]) P.begin(moss, { round: 2, noShadow: true }).ell(x, y, r, r * 0.8).end();
    // Risse und Sprenkel
    P.onPiece(body, () => {
      for (const c of [[[30, 100], [36, 104], [34, 112], [40, 118]], [[124, 100], [118, 108], [122, 116]], [[96, 132], [102, 128], [108, 132]]]) { P.dStroke(c, 0.7, 0.5, '#4a4640'); P.dStroke(c.map(p => [p[0] + 1, p[1] + 1]), 0.4, 0.3, '#e0ddd4'); }
      for (const [x, y, r, c, h] of [[44, 120, 2.2, '#c09a6a', '#e0c49a'], [114, 98, 1.8, '#b0706a', '#d8a098'], [70, 50, 1.6, '#c09a6a', '#e0c49a'], [124, 120, 1.4, '#8a98a8', '#c0ccd8']]) { P.dEll(x, y, r, r * 0.8, c); P.px(x - 0.6, y - 0.6, h); }
      speckle(P, [[40, 60, '#7a756b'], [46, 54, '#7a756b'], [118, 84, '#7a756b'], [112, 120, '#7a756b'], [60, 130, '#7a756b'], [130, 90, '#7a756b'], [38, 76, '#e8e6de'], [50, 46, '#e8e6de'], [104, 112, '#e8e6de'], [72, 126, '#e8e6de'], [26, 84, '#7a756b']]);
    });
    // --- naher Arm (links unten) ---
    const arm = P.begin(st, { round: 7 }).ell(22, 112, 12, 14, -0.4).end();
    P.onPiece(arm, () => P.dStroke([[16, 116], [20, 120]], 0.5, 0.5, '#706b62'));
    // --- Gesicht ---
    const ln = '#1a1814';
    if (kind === 'b') { P.eyeClosed(52, 86, 9, 9, { line: ln }); P.eyeClosed(88, 84, 10, 10, { line: ln }); }
    else if (kind === 'h') { P.eyeHurt(52, 86, 8, 9, { side: 1, line: ln }); P.eyeHurt(88, 84, 9, 10, { side: -1, line: ln }); }
    else {
      P.eye(52, 88, 8.5, 10, '#3a5a8a', { line: ln, lookX: -0.4, iris: 0.8 }); P.eye(88, 86, 9.5, 11, '#3a5a8a', { line: ln, lookX: -0.4, iris: 0.8 });
      // mürrische Lider (oberer Teil verdeckt)
      P.dPoly([[40, 74], [64, 82], [64, 76], [40, 72]], '#b2ad a2'.replace(' ', '')); P.dPoly([[76, 80], [101, 72], [101, 70], [76, 74]], '#b2ada2');
      P.dPoly([[41, 76], [64, 84.5], [64, 82], [41, 74]], '#c2beb2'); P.dPoly([[76, 82.5], [100, 74], [100, 72], [76, 80]], '#c2beb2');
      P.dStroke([[42, 77], [64, 85]], 0.9, 0.9, ln); P.dStroke([[76, 83], [100, 75]], 0.9, 0.9, ln);
    }
    // dicke Brauen
    P.dStroke([[38, 70], [62, 78]], 2.6, 2, '#3a3732'); P.dStroke([[102, 66], [78, 76]], 2.8, 2.2, '#3a3732');
    // Mund (mürrisch)
    if (kind === 'h') { P.dEll(70, 114, 8, 6, '#2a2622'); P.dEll(70, 116, 5, 3, '#d87a80'); P.dEll(118, 70, 3, 4, '#7ac8ff'); P.dEll(118, 68.5, 1.5, 1.5, '#e8f8ff'); }
    else { P.dStroke([[58, 116], [64, 110], [72, 108], [80, 110], [84, 114]], 1.1, 1.1, '#2a2622'); }
    // Wangenschatten
    P.onPiece(body, () => { P.dEll(40, 102, 5, 3, '#b49c94'); P.dEll(100, 100, 5, 3, '#b49c94'); });
  },
  back(P) {
    const st = P.mat(STONE, { line: '#1e1c18' }), stD = P.mat(STONED, { line: '#161412' }), moss = P.mat(MOSS, { line: '#16300e' });
    const leaf = P.mat(LEAF, { line: '#163a10' }), stem = P.mat(['#c8a878', '#a07c50', '#7a5a34', '#58401f', '#3a2810'], { line: '#2a1a0c' });
    P.begin(stD, { round: 5 }).ell(44, 120, 13, 6).end(); P.begin(stD, { round: 5 }).ell(84, 120, 13, 6).end();
    P.begin(stD, { round: 5 }).ell(14, 78, 9, 12, -0.5).end(); P.begin(stD, { round: 5 }).ell(114, 86, 9, 11, 0.4).end();
    P.begin(stem, { round: 3 }).stroke([[56, 26], [54, 16], [50, 8]], 2.4, 1.6).end();
    P.begin(leaf, { round: 5 }).poly([[50, 10], [40, 2], [28, 4], [34, 12], [46, 14]]).end(); P.begin(leaf, { round: 5 }).poly([[50, 10], [60, 2], [72, 4], [66, 12], [54, 14]]).end();
    const body = P.begin(st, { round: 36 }).ell(64, 72, 50, 48, 0.1).end();
    volume(P, body, 64, 72, 26);
    const mp = P.begin(moss, { round: 8 }).poly([[22, 54], [30, 36], [44, 26], [60, 24], [64, 32], [56, 40], [50, 50], [40, 52], [32, 62]]).end();
    P.onPiece(mp, () => { for (let y = 24; y < 62; y += 3) for (let x = 22; x < 64; x += 3) if (((x + y) / 3) % 2 === 0) P.px(x, y, '#9ad060'); for (const [x, y] of [[40, 34], [50, 30], [32, 48]]) P.dEll(x, y, 1.4, 1, '#d8f0a0'); });
    for (const [x, y, r] of [[30, 62, 2.4], [24, 58, 1.6], [66, 30, 1.8]]) P.begin(moss, { round: 2, noShadow: true }).ell(x, y, r, r * 0.8).end();
    P.onPiece(body, () => {
      for (const c of [[[70, 56], [76, 66], [72, 74], [80, 84]], [[76, 66], [86, 70]], [[44, 86], [50, 92], [46, 100]], [[96, 92], [90, 100]]]) { P.dStroke(c, 0.7, 0.5, '#4a4640'); P.dStroke(c.map(p => [p[0] + 0.8, p[1] + 0.8]), 0.4, 0.3, '#e0ddd4'); }
      speckle(P, [[92, 50, '#7a756b'], [100, 70, '#7a756b'], [56, 104, '#7a756b'], [34, 76, '#e8e6de'], [86, 106, '#e8e6de'], [24, 90, '#7a756b'], [106, 56, '#e8e6de'], [64, 92, '#7a756b']]);
      for (const [x, y, r, c, h] of [[40, 104, 2, '#c09a6a', '#e0c49a'], [98, 84, 1.7, '#b0706a', '#d8a098'], [80, 40, 1.5, '#8a98a8', '#c0ccd8'], [60, 76, 1.3, '#c09a6a', '#e0c49a']]) { P.dEll(x, y, r, r * 0.8, c); P.px(x - 0.5, y - 0.5, h); }
    });
  }
};
