// SCHRAUBI (Nr. 53, Stahl): lockere Schraube – grosser Linsenkopf mit Kreuzschlitz und Gesicht, Messing-Unterlegscheibe,
// Gewindeschaft mit Spitze, kleine Stahlärmchen; Glanz, Kratzer, ein paar Rostflecken, Drehbewegungs-Striche.
'use strict';
const STEEL = ['#ffffff', '#d8e2ee', '#a2b0c4', '#68768e', '#3c465c'], HEADR = ['#ffffff', '#c2cede', '#94a2ba', '#626e88', '#3a4258'], STEELD = ['#d4dde8', '#9eaabd', '#7c8aa0', '#56627a', '#363f54'];
const BRASS = ['#fff2c4', '#f2cf74', '#cc9c42', '#8e6426', '#5c3c12'];
const L = '#161a26';
// Gewindeschaft: Kern + schräge Gewindegänge (je ein eigenes Teil -> plastische Rippen)
function shaft(P, cx, y0, y1, w0, steel, steelD, k) {
  const wAt = y => w0 * Math.min(1, (y1 - y) / ((y1 - y0) * 0.55));
  const tilt = y => cx - (y - y0) * 0.08;
  P.begin(steelD, { round: 6 * k }).poly([[tilt(y0) - w0, y0], [tilt(y0) + w0, y0], [tilt(y1 - (y1 - y0) * 0.55) + w0, y1 - (y1 - y0) * 0.55], [tilt(y1), y1], [tilt(y1 - (y1 - y0) * 0.55) - w0, y1 - (y1 - y0) * 0.55]]).end();
  const n = Math.round((y1 - y0) / (8.5 * k)), ids = [];
  for (let i = 0; i < n; i++) {
    const y = y0 + 4 * k + i * 8.5 * k, w = wAt(y + 2 * k) + 3 * k; if (w < 4 * k) break;
    ids.push(P.begin(steel, { round: 3 * k, shadow: 3 }).stroke([[tilt(y) - w, y + 3.2 * k], [tilt(y), y + 0.6 * k], [tilt(y) + w, y - 2.6 * k]], 2.6 * k, 2.2 * k).end());
  }
  return ids;
}
module.exports = {
  size: 160,
  front(P, kind) {
    const steel = P.mat(STEEL, { line: '#1a1f2c', gloss: true, soft: 0.6 }), steelH = P.mat(HEADR, { line: '#1a1f2c', gloss: true, soft: 0.8 }), steelD = P.mat(STEELD, { line: '#141824', gloss: true, soft: 0.6 }), brass = P.mat(BRASS, { line: '#3a2208', gloss: true });
    // ferner Arm (rechts, hängt)
    P.begin(steelD, { round: 3 }).stroke([[92, 100], [110, 108], [120, 120]], 5, 4).end();
    P.begin(steelD, { round: 5 }).ell(122, 124, 8, 7.5).end();
    // Gewindeschaft mit Spitze
    const th = shaft(P, 78, 86, 156, 19, steel, steelD, 1.05);
    // Rost und Kratzer am Gewinde
    for (const [i, x] of [[4, 64], [5, 80], [2, 88]]) if (th[i] != null) P.onPiece(th[i], () => { P.dEll(x, 124 - (5 - i) * 8.5 + 2, 2.6, 1.6, '#a85a2a'); P.dEll(x + 1, 124 - (5 - i) * 8.5 + 2, 1.2, 0.9, '#d4823e'); });
    // Messing-Unterlegscheibe
    P.begin(brass, { round: 3 }).ell(78, 90, 38, 7).end();
    P.begin(brass, { round: 4, shadow: 2 }).ell(78, 87, 38, 7).end();
    P.dStroke([[50, 88], [78, 91], [106, 88]], 0.5, 0.5, '#8e6426'); P.dStroke([[48, 84.5], [60, 82.5]], 0.6, 0.6, '#fff6d0');
    // Linsenkopf (flache Unterseite)
    const head = P.begin(steelH, { round: 28 }).ell(78, 50, 56, 38).poly([[18, 80], [140, 80], [140, 100], [18, 100]], true).end();
    P.toneShift(head, (x, y) => y > 74, 1);
    P.toneShift(head, (x, y) => ((x - 140) / 30) ** 2 + ((y - 54) / 24) ** 2 < 1 && ((Math.floor(x) + Math.floor(y)) & 1), 1);
    // Kreuzschlitz oben auf dem Kopf (perspektivisch, folgt der Wölbung)
    P.dStroke([[48, 32], [62, 25], [78, 23], [94, 24], [108, 30]], 2.4, 2.4, '#262c3a'); P.dStroke([[50, 34.5], [62, 27.8], [78, 25.8], [94, 26.8], [106, 32.6]], 0.6, 0.6, '#c8d2e0');
    P.dPoly([[75, 13], [81, 13], [82.5, 35], [73.5, 35]], '#262c3a'); P.dStroke([[74, 34.6], [82, 34.6]], 0.5, 0.5, '#c8d2e0'); P.dStroke([[81.6, 15], [82.6, 33]], 0.5, 0.5, '#c8d2e0');
    // Kratzer und Glanz auf dem Kopf
    P.onPiece(head, () => {
      for (const p of [[[104, 44], [112, 40]], [[110, 56], [116, 54]], [[38, 66], [44, 70]]]) { P.dStroke(p, 0.5, 0.4, '#6e7a8e'); P.dStroke(p.map(q => [q[0], q[1] + 1]), 0.4, 0.3, '#ffffff'); }
      P.dStroke([[30, 56], [32, 42], [42, 30]], 1.8, 1, '#ffffff'); P.dStroke([[38, 64], [36, 58]], 1, 0.8, '#ffffff');
      P.dEll(44, 66, 6, 3.5, '#f2a8b8'); P.dEll(110, 64, 5, 3, '#f2a8b8');
    });
    // Gesicht: verdreht schielende Augen, schiefes Grinsen mit Zunge
    if (kind === 'b') { P.eyeClosed(60, 52, 10, 11, { line: L }); P.eyeClosed(96, 50, 9, 11, { line: L }); }
    else if (kind === 'h') { P.eyeHurt(60, 52, 9, 10, { side: 1, line: L }); P.eyeHurt(96, 50, 8, 10, { side: -1, line: L }); }
    else { P.eye(60, 52, 10, 12, '#2a7ad8', { line: L, lookX: 0.5, lookY: -0.3 }); P.eye(96, 50, 9, 11, '#2a7ad8', { line: L, lookX: -0.7, lookY: 0.4 }); }
    if (kind === 'h') { P.dEll(78, 72, 6.5, 5, L); P.dEll(78, 74, 4, 2.2, '#e8607a'); P.dEll(132, 30, 3.5, 4.5, '#7ab8ff'); P.dEll(132, 27, 1.6, 1.6, '#e8f4ff'); P.dPoly([[129, 28], [132, 21], [135, 28]], '#7ab8ff'); }
    else { P.dStroke([[66, 68], [74, 73], [86, 72], [92, 67]], 1.1, 1.1, L); P.dEll(84, 74.5, 3.4, 2.8, '#e8607a'); P.dStroke([[84, 73], [84, 76]], 0.4, 0.4, '#b83a5a'); }
    // naher Arm (links, winkt)
    P.begin(steel, { round: 3 }).stroke([[64, 100], [44, 96], [30, 82]], 5.2, 4.2).end();
    P.begin(steel, { round: 5 }).ell(27, 76, 8.5, 8).end();
    P.dStroke([[22, 72], [24, 70]], 0.7, 0.7, '#ffffff');
    // Dreh-Striche (dreht durch)
    P.dStroke([[38, 132], [44, 141], [56, 146]], 1, 0.7, '#68768e'); P.dPoly([[54, 142.5], [61, 146.5], [54, 150]], '#68768e');
    P.dStroke([[118, 134], [112, 142], [100, 147]], 1, 0.7, '#68768e');
    P.dStroke([[134, 96], [142, 94]], 0.8, 0.6, '#8a96aa'); P.dStroke([[136, 103], [146, 102]], 0.8, 0.6, '#8a96aa');
  },
  back(P) {
    const steel = P.mat(STEEL, { line: '#1a1f2c', gloss: true, soft: 0.6 }), steelH = P.mat(HEADR, { line: '#1a1f2c', gloss: true, soft: 0.8 }), steelD = P.mat(STEELD, { line: '#141824', gloss: true, soft: 0.6 }), brass = P.mat(BRASS, { line: '#3a2208', gloss: true });
    P.begin(steelD, { round: 3 }).stroke([[46, 78], [30, 74], [20, 62]], 3.6, 3).end(); P.begin(steelD, { round: 4 }).ell(18, 58, 6, 5.5).end();
    shaft(P, 66, 72, 124, 15, steel, steelD, 0.85);
    P.begin(brass, { round: 3 }).ell(64, 74, 31, 6).end(); P.begin(brass, { round: 4, shadow: 2 }).ell(64, 71, 31, 6).end();
    const head = P.begin(steelH, { round: 24 }).ell(64, 40, 46, 32).poly([[10, 66], [118, 66], [118, 80], [10, 80]], true).end();
    P.toneShift(head, (x, y) => y > 60, 1);
    P.dStroke([[34, 22], [48, 15], [64, 13], [80, 15], [94, 22]], 2.2, 2.2, '#262c3a'); P.dStroke([[36, 24.4], [48, 17.6], [64, 15.6], [80, 17.6], [92, 24.4]], 0.5, 0.5, '#c8d2e0');
    P.dPoly([[61.5, 5], [66.5, 5], [68, 24], [60, 24]], '#262c3a'); P.dStroke([[60.5, 23.6], [67.5, 23.6]], 0.5, 0.5, '#c8d2e0');
    P.onPiece(head, () => { P.dStroke([[30, 46], [34, 34], [44, 26]], 1.4, 0.9, '#ffffff'); for (const p of [[[80, 44], [88, 40]], [[52, 52], [58, 56]]]) P.dStroke(p, 0.4, 0.3, '#6e7a8e'); P.dEll(90, 50, 2.4, 1.6, '#a85a2a'); });
    P.begin(steel, { round: 3 }).stroke([[80, 78], [96, 74], [106, 62]], 3.8, 3.2).end(); P.begin(steel, { round: 4 }).ell(108, 58, 6.4, 6).end();
  }
};
