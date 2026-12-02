// SPROSSEL (Nr. 5, Pflanze): Keimling – kleine Schildkröte aus Grün, Spross mit zwei Blättern auf dem Kopf, Blattstacheln am Rücken.
'use strict';
module.exports = {
  size: 160,
  front(P, kind) {
    const skin = P.mat('#8ed060', { line: '#1e4a14' }), shell = P.mat('#3f9a48', { line: '#0e2e12' }), leaf = P.mat('#5cbf4a', { line: '#123a10' });
    const belly = P.mat('#f2fbd6', { line: '#4a7a2a', hl: 0.7 }), stem = P.mat('#7a5a34', { line: '#2a1a0c' }), foot = P.mat('#7cc04e', { line: '#1a4010' });
    // Blattstacheln auf dem Rücken (hinten)
    for (const [x, y, a, l] of [[96, 66, -0.6, 26], [110, 70, -0.2, 28], [122, 80, 0.2, 26], [130, 94, 0.55, 22], [84, 66, -0.95, 22]]) {
      const tip = [x + Math.sin(a) * l, y - Math.cos(a) * l]; P.begin(leaf, { round: 6 }).poly([[x - 7, y + 4], tip, [x + 7, y + 4]]).end();
      P.dStroke([[x, y + 2], [x + Math.sin(a) * l * 0.75, y - Math.cos(a) * l * 0.75]], 0.6, 0.4, '#2e7a2a');
    }
    // Panzer / Rücken
    const sh = P.begin(shell).ell(104, 104, 38, 30).end();
    P.onPiece(sh, () => { for (const [x, y] of [[98, 96], [116, 104], [104, 116], [90, 110]]) { P.dEll(x, y, 7, 5.5, '#57b45a'); P.dEll(x - 1, y - 1, 4, 3, '#78cc6e'); } });
    // Beine
    for (const [x, y] of [[118, 132], [92, 136]]) P.begin(foot).ell(x, y, 11, 8).end();
    // Körper vorn und Kopf
    P.begin(skin).ell(72, 112, 30, 24).end();
    P.begin(belly, { round: 12 }).ell(70, 120, 20, 14).end();
    for (const [x, y] of [[52, 138], [80, 140]]) P.begin(foot).ell(x, y, 12, 8).end();
    for (const x of [46, 52, 58, 74, 80, 86]) P.dStroke([[x, 140], [x, 145]], 0.5, 0.5, '#2e6a1e');
    const head = P.begin(skin).ell(62, 76, 34, 29).end();
    // Spross mit zwei Blättern
    P.begin(stem).stroke([[66, 50], [64, 36], [68, 24]], 2.8, 2).end();
    P.begin(leaf, { round: 7 }).poly([[68, 26], [52, 12], [36, 14], [44, 26], [60, 30]]).end();
    P.begin(leaf, { round: 7 }).poly([[68, 26], [80, 8], [98, 6], [92, 20], [76, 30]]).end();
    P.dStroke([[66, 26], [44, 18]], 0.6, 0.4, '#2e7a2a'); P.dStroke([[70, 26], [92, 12]], 0.6, 0.4, '#2e7a2a');
    // Augen
    if (kind === 'b') { P.eyeClosed(48, 76, 9, 10, { line: '#13260c' }); P.eyeClosed(80, 74, 9, 10, { line: '#13260c' }); }
    else if (kind === 'h') { P.eyeHurt(48, 76, 8, 9, { side: 1, line: '#13260c' }); P.eyeHurt(80, 74, 8, 9, { side: -1, line: '#13260c' }); }
    else { P.eye(48, 76, 9, 11, '#2a7a2a', { line: '#13260c', lookX: -0.4 }); P.eye(80, 74, 9, 11, '#2a7a2a', { line: '#13260c', lookX: -0.4 }); }
    P.onPiece(head, () => { P.dEll(38, 92, 6, 3.5, '#f4a8a0'); P.dEll(90, 90, 6, 3.5, '#f4a8a0'); });
    if (kind === 'h') { P.dEll(62, 96, 7, 5, '#1e3a12'); P.dEll(62, 98, 4, 2.5, '#f07a80'); }
    else P.dStroke([[54, 94], [62, 98], [70, 94]], 0.9, 0.9, '#1e3a12');
  },
  back(P) {
    const skin = P.mat('#8ed060', { line: '#1e4a14' }), shell = P.mat('#3f9a48', { line: '#0e2e12' }), leaf = P.mat('#5cbf4a', { line: '#123a10' }), stem = P.mat('#7a5a34', { line: '#2a1a0c' }), foot = P.mat('#7cc04e', { line: '#1a4010' });
    for (const [x, y] of [[30, 112], [98, 112]]) P.begin(foot).ell(x, y, 11, 7).end();
    const sh = P.begin(shell).ell(64, 88, 44, 32).end();
    P.onPiece(sh, () => { for (const [x, y] of [[50, 84], [78, 84], [64, 100], [40, 100], [88, 100]]) { P.dEll(x, y, 8, 6, '#57b45a'); P.dEll(x - 1, y - 1, 4.5, 3.5, '#78cc6e'); } });
    for (const [x, y, a, l] of [[40, 62, -0.5, 22], [56, 56, -0.15, 24], [72, 56, 0.15, 24], [88, 62, 0.5, 22]]) { const tip = [x + Math.sin(a) * l, y - Math.cos(a) * l]; P.begin(leaf, { round: 5 }).poly([[x - 6, y + 4], tip, [x + 6, y + 4]]).end(); }
    P.begin(skin).ell(64, 46, 24, 20).end();
    P.begin(stem).stroke([[64, 28], [62, 18], [66, 10]], 2.4, 1.8).end();
    P.begin(leaf, { round: 6 }).poly([[66, 12], [52, 2], [40, 4], [46, 14], [60, 16]]).end(); P.begin(leaf, { round: 6 }).poly([[66, 12], [76, 2], [90, 2], [86, 12], [72, 16]]).end();
  }
};
