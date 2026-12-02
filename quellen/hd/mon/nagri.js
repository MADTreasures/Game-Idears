// NAGRI (Nr. 7, Normal): Nagemaus – rundliche Maus, sitzt aufrecht, riesige runde Ohren, Schnurrhaare, Nagezähne, heller
// Bauch, geringelter Ringelschwanz; hält ein angeknabbertes Stück Leine in den Pfötchen.
'use strict';
const FUR = ['#f6dcb2', '#dcaa74', '#c08c58', '#8e603a', '#5e3e26'], FURD = ['#dcaa74', '#c4945e', '#a47448', '#764e30', '#4c321e'];
const EAR = ['#ffe4e4', '#ffc4c8', '#f4a0a8', '#d07a86', '#a05664'];
module.exports = {
  size: 160,
  front(P, kind) {
    const fur = P.mat(FUR, { line: '#22160e' }), furD = P.mat(FURD, { line: '#1e120a' }), cream = P.mat('#fff6e6', { line: '#6a4a2e', hl: 0.7 });
    const ear = P.mat(EAR, { line: '#5a2a30', soft: 0.4 }), pink = P.mat('#f4a0a8', { line: '#6a2a34' }), rope = P.mat('#d8443a', { line: '#4a0e0a' });
    // --- Ringelschwanz (hinten rechts, eingerollt) ---
    const tailPts = []; for (let i = 0; i <= 40; i++) { const f = i / 40, a = (110 - 400 * f) * Math.PI / 180, r = 24 - 16 * f; tailPts.push([128 + Math.cos(a) * r, 104 + Math.sin(a) * r]); }
    const tp = [[98, 140], [116, 138]].concat(tailPts.slice(2));
    const tail = P.begin(fur, { round: 5 }).stroke(tp, 6.5, 3).end();
    P.onPiece(tail, () => { for (let i = 1; i < tp.length - 1; i += 3) { const a = tp[i - 1], b = tp[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, r = 7 - 4 * i / tp.length; P.dStroke([[tp[i][0] - dy / l * r, tp[i][1] + dx / l * r], [tp[i][0] + dy / l * r, tp[i][1] - dx / l * r]], 1.4, 1.4, '#7a5638'); } });
    // --- fernes Ohr ---
    P.begin(furD, { round: 12 }).ell(36, 32, 19, 20, -0.3).end();
    P.begin(ear, { round: 8, noShadow: true }).ell(36, 33, 12, 13, -0.3).end();
    // --- Körper, Bauch ---
    const body = P.begin(fur).ell(76, 112, 33, 31).end();
    P.toneShift(body, (x, y) => x > 96 && y > 112, 1);
    P.begin(cream, { round: 14 }).ell(70, 116, 21, 23).end();
    // --- Füsse ---
    for (const [x, m] of [[94, furD], [52, fur]]) { P.begin(m, { round: 7 }).ell(x, 145, 15, 8).end(); for (const dx of [-11, -6, -1]) P.dEll(x + dx, 148, 2, 1.6, '#f4a0a8'); P.dEll(x + 4, 145, 4, 3, '#f8b8c0'); }
    // --- Pfötchen mit angeknabberter Leine (hängt bis zum Boden, Karabiner am Ende) ---
    const rp = [[78, 101], [64, 104], [50, 101], [40, 108], [34, 122], [36, 136], [42, 142]];
    const rid = P.begin(rope, { round: 3 }).stroke(rp, 3.2, 3).end();
    P.onPiece(rid, () => { for (let i = 1; i < rp.length; i++) { const [a, b] = [rp[i - 1], rp[i]]; for (let t = 0.2; t < 1; t += 0.4) P.dStroke([[a[0] + (b[0] - a[0]) * t - 1.5, a[1] + (b[1] - a[1]) * t - 1.5], [a[0] + (b[0] - a[0]) * t + 1.5, a[1] + (b[1] - a[1]) * t + 1.5]], 0.5, 0.5, '#8a1a16'); } });
    P.begin(P.mat(['#ffffff', '#e8eef4', '#b8c4d0', '#7a8898', '#4a5664'], { line: '#1e242c', gloss: true }), { round: 2 }).ell(44, 146, 4.5, 4).ell(44, 141, 2.4, 2).end();
    P.dEll(44, 146, 1.8, 1.6, '#4a5664');
    for (const [dx, dy] of [[-3, -3], [1, -4], [4, -1]]) P.dStroke([[80, 101], [80 + dx, 101 + dy]], 0.6, 0.4, '#d8443a');
    P.begin(fur, { round: 5 }).ell(50, 104, 7.5, 6.5).end(); P.begin(fur, { round: 5 }).ell(70, 104, 7.5, 6.5).end();
    for (const [x, y] of [[45, 103], [46, 107], [65, 103], [66, 107]]) P.dEll(x, y, 1.4, 1.1, '#f4a0a8');
    // --- Kopf ---
    const head = P.begin(fur, { round: 18 }).ell(68, 64, 36, 30).end();
    P.toneShift(head, (x, y) => y > 82 && x > 72, 1);
    P.begin(cream, { round: 10 }).ell(44, 78, 18, 13, 0.1).end();                                                            // Schnauze
    // nahes Ohr
    P.begin(fur, { round: 12 }).ell(100, 28, 21, 22, 0.25).end();
    P.begin(ear, { round: 8, noShadow: true }).ell(100, 29, 14, 15, 0.25).end();
    P.dStroke([[96, 20], [94, 30]], 0.8, 0.5, '#ffe4e4');
    // Stirnfleck und Fellstriche
    P.onPiece(head, () => { P.dStroke([[70, 38], [74, 46]], 0.7, 0.5, '#946e48'); P.dStroke([[78, 38], [80, 46]], 0.7, 0.5, '#946e48'); P.dEll(96, 80, 7, 4, '#f4b0a0'); });
    // Augen
    if (kind === 'b') { P.eyeClosed(52, 60, 9, 10, { line: '#22160e' }); P.eyeClosed(84, 58, 9, 10, { line: '#22160e' }); }
    else if (kind === 'h') { P.eyeHurt(52, 60, 8, 9, { side: 1, line: '#22160e' }); P.eyeHurt(84, 58, 8, 9, { side: -1, line: '#22160e' }); P.dEll(110, 56, 2.8, 3.6, '#7ab8ff'); P.dEll(109.5, 55, 1.2, 1.2, '#e8f4ff'); }
    else { P.eye(52, 60, 9, 11, '#3a2a1e', { line: '#22160e', lookX: -0.5 }); P.eye(84, 58, 9, 11, '#3a2a1e', { line: '#22160e', lookX: -0.5 }); }
    // Nase, Mund, Nagezähne, Schnurrhaare
    P.begin(pink, { round: 3 }).ell(30, 74, 5, 4).end(); P.px(28.5, 72.5, '#ffe0e4');
    for (const [a, b] of [[[34, 78], [10, 74]], [[34, 81], [10, 84]], [[36, 83], [16, 92]], [[60, 78], [80, 74]], [[60, 81], [82, 82]]]) P.dStroke([a, b], 0.5, 0.4, '#6a4a2e');
    if (kind === 'h') { P.dEll(42, 86, 6, 5, '#3a1a14'); P.dEll(42, 88, 3.5, 2, '#e86a7a'); P.dPoly([[38, 82], [46, 82], [45.5, 85], [38.5, 85]], '#ffffff'); }
    else {
      P.dStroke([[32, 78], [38, 82], [44, 80], [50, 82], [54, 78]], 0.8, 0.8, '#3a2418');
      P.dPoly([[38.5, 82], [44, 81], [44.5, 88], [39, 88.5]], '#ffffff'); P.dStroke([[38.5, 82], [39, 88.5], [44.5, 88], [44, 81]], 0.5, 0.5, '#6a4a2e'); P.dStroke([[41.5, 82], [41.7, 88]], 0.4, 0.4, '#8a7a6a');
    }
  },
  back(P) {
    const fur = P.mat(FUR, { line: '#22160e' }), furD = P.mat(FURD, { line: '#1e120a' }), ear = P.mat(EAR, { line: '#5a2a30', soft: 0.4 });
    // Ringelschwanz rechts
    const tailPts = []; for (let i = 0; i <= 36; i++) { const f = i / 36, a = (100 - 380 * f) * Math.PI / 180, r = 20 - 13 * f; tailPts.push([104 + Math.cos(a) * r, 84 + Math.sin(a) * r]); }
    const tp = [[70, 112], [90, 112]].concat(tailPts.slice(2));
    const tail = P.begin(fur, { round: 5 }).stroke(tp, 5.5, 2.6).end();
    P.onPiece(tail, () => { for (let i = 1; i < tp.length - 1; i += 3) { const a = tp[i - 1], b = tp[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, r = 6 - 3.4 * i / tp.length; P.dStroke([[tp[i][0] - dy / l * r, tp[i][1] + dx / l * r], [tp[i][0] + dy / l * r, tp[i][1] - dx / l * r]], 1.2, 1.2, '#7a5638'); } });
    // Füsse
    for (const x of [44, 80]) { P.begin(furD, { round: 6 }).ell(x, 118, 11, 5.5).end(); }
    // Körper
    const body = P.begin(fur).ell(62, 94, 30, 26).end();
    P.toneShift(body, (x, y) => y > 108 && x > 60, 1);
    P.onPiece(body, () => { P.dStroke([[62, 72], [62, 112]], 0.8, 0.6, '#946e48'); for (const [a, b] of [[[46, 84], [48, 92]], [[78, 84], [76, 92]]]) P.dStroke([a, b], 0.6, 0.4, '#946e48'); });
    // Arme
    for (const s of [-1, 1]) P.begin(fur, { round: 5 }).ell(62 + s * 30, 92, 6, 8, s * 0.3).end();
    // Ohren und Kopf
    for (const s of [-1, 1]) { P.begin(fur, { round: 12 }).ell(62 + s * 30, 26, 19, 20, s * 0.25).end(); P.begin(furD, { round: 8, noShadow: true }).ell(62 + s * 30, 27, 12, 13, s * 0.25).end(); }
    const head = P.begin(fur, { round: 16 }).ell(62, 52, 32, 26).end();
    P.toneShift(head, (x, y) => y > 70 && x > 66, 1);
    P.onPiece(head, () => { for (const [a, b] of [[[56, 34], [58, 42]], [[66, 34], [68, 42]], [[44, 50], [46, 56]]]) P.dStroke([a, b], 0.7, 0.5, '#946e48'); });
    for (const s of [-1, 1]) for (const dy of [-2, 3]) P.dStroke([[62 + s * 30, 62 + dy], [62 + s * 46, 58 + dy * 2.5]], 0.5, 0.4, '#6a4a2e');
  }
};
