// NAGROTZ (Nr. 8, Normal): Raufnager – Entwicklung von Nagri. Bulliger Nager mit Stachelfell-Kamm über Kopf und Rücken,
// grimmigem Blick, mächtigen Hauern, eingerissenem Ohr, Narbe, geballter Faust, gestreiftem Rücken und dickem Ringelschwanz.
'use strict';
const FUR = ['#ecc89c', '#c4925e', '#a27046', '#76502e', '#4e341e'], FURD = ['#cc9c6a', '#b4885a', '#946640', '#6a4628', '#46301a'];
const SPIKE = ['#a07a58', '#7a5838', '#5e3e26', '#442c1a', '#2c1c10'], EAR = ['#f8c8c0', '#e8a4a0', '#cc8484', '#a46266', '#764448'];
const TOOTH = ['#ffffff', '#fffcf0', '#f4ecd0', '#d8c8a0', '#a8946a'];
function tuft(P, m, x, y, a, l, w) { const r = a * Math.PI / 180, dx = Math.cos(r), dy = Math.sin(r), nx = -dy, ny = dx; P.poly([[x - nx * w, y - ny * w], [x + dx * l * 0.55 - nx * w * 0.5 + dx * 2, y + dy * l * 0.55 - ny * w * 0.5], [x + dx * l, y + dy * l], [x + dx * l * 0.5 + nx * w * 0.6, y + dy * l * 0.5 + ny * w * 0.6], [x + nx * w, y + ny * w]]); }
module.exports = {
  size: 160,
  front(P, kind) {
    const fur = P.mat(FUR, { line: '#1e140c' }), furD = P.mat(FURD, { line: '#1a1008' }), cream = P.mat('#fbecd8', { line: '#5e3e26', hl: 0.7 }), spike = P.mat(SPIKE, { line: '#140c06' });
    const ear = P.mat(EAR, { line: '#3a1a18', soft: 0.4 }), tooth = P.mat(TOOTH, { line: '#3a2a14' }), claw = P.mat(TOOTH, { line: '#2a1e10' }), nose = P.mat('#5a3a3a', { line: '#140a08', gloss: true });
    // --- dicker Ringelschwanz ---
    const tp = [[104, 134], [124, 142], [142, 136], [152, 120], [154, 102], [150, 88]];
    const tail = P.begin(fur, { round: 6 }).stroke(tp, 8, 3.5).end();
    P.onPiece(tail, () => { for (let i = 1; i < tp.length; i++) { const a = tp[i - 1], b = tp[i]; for (const t of [0.35, 0.8]) { const x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t, dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), r = 9 - 5 * (i - 1 + t) / tp.length; P.dStroke([[x - dy / l * r, y + dx / l * r], [x + dy / l * r, y - dx / l * r]], 1.6, 1.6, '#7a5434'); } } });
    // --- Stachelfell über den Rücken (hinten) ---
    P.begin(spike, { round: 5 }); for (const [x, y, a, l] of [[96, 64, -40, 24], [106, 74, -26, 24], [114, 86, -12, 22], [120, 98, 2, 20], [122, 112, 16, 16], [86, 56, -56, 22]]) tuft(P, spike, x, y, a, l, 7); P.end();
    // --- ferner Arm mit Faust ---
    P.begin(furD).stroke([[100, 90], [112, 104], [114, 116]], 9, 7).end();
    P.begin(furD, { round: 5 }).ell(115, 120, 8, 7).end();
    // --- Körper ---
    const body = P.begin(fur).ell(84, 108, 36, 33).end();
    P.toneShift(body, (x, y) => Math.hypot(x - 76, y - 98) > 36, 1);
    P.onPiece(body, () => { for (const [a, b] of [[[100, 78], [110, 84]], [[106, 90], [116, 96]], [[108, 104], [118, 108]], [[106, 118], [114, 122]]]) P.dStroke([a, b], 2, 1.2, '#7a5434'); });
    const chest = P.begin(cream, { round: 12 }).poly([[56, 92], [64, 96], [70, 90], [78, 96], [86, 90], [92, 98], [96, 116], [90, 134], [74, 140], [60, 132], [52, 114]]).end();
    P.onPiece(chest, () => { for (const [a, b] of [[[66, 106], [70, 112]], [[80, 104], [84, 110]], [[72, 122], [76, 128]]]) P.dStroke([a, b], 0.6, 0.4, '#d8b890'); });
    // --- Beine, Füsse mit Krallen ---
    P.begin(fur, { round: 12 }).ell(100, 134, 15, 12).end();
    P.begin(fur, { round: 12 }).ell(62, 136, 16, 12).end();
    for (const [x, m] of [[104, furD], [56, fur]]) { P.begin(m, { round: 6 }).ell(x, 147, 16, 7).end(); for (const dx of [-14, -8, -2]) P.begin(claw, { round: 2, noShadow: true }).poly([[x + dx - 1.5, 147], [x + dx + 2, 147], [x + dx - 3, 153]]).end(); }
    // --- naher Arm: muskulös, Faust nach vorn ---
    P.begin(fur).stroke([[66, 92], [48, 104], [38, 112]], 11, 8.5).end();
    const fist = P.begin(fur, { round: 6 }).ell(32, 114, 10, 9).end();
    P.onPiece(fist, () => { for (const y of [110, 114, 118]) P.dStroke([[24, y], [30, y + 0.5]], 0.6, 0.6, '#7a5434'); });
    for (const [x, y] of [[23, 109], [22, 114], [23, 119]]) P.begin(claw, { round: 1.5, noShadow: true }).poly([[x + 2, y - 1.6], [x + 2, y + 1.6], [x - 2.5, y]]).end();
    // --- Ohren ---
    P.begin(furD, { round: 8 }).ell(34, 26, 13, 15, -0.4).end(); P.begin(ear, { round: 5, noShadow: true }).ell(34, 27, 8, 10, -0.4).end();
    // --- Kopf mit Stachelkamm ---
    P.begin(spike, { round: 5 }); for (const [x, y, a, l] of [[44, 38, -110, 20], [54, 34, -96, 24], [64, 34, -80, 26], [74, 38, -64, 24], [82, 44, -48, 22]]) tuft(P, spike, x, y, a, l, 7); P.end();
    const head = P.begin(fur, { round: 16 }).ell(58, 62, 32, 27).end();
    P.toneShift(head, (x, y) => Math.hypot(x - 52, y - 54) > 30, 1);
    P.begin(cream, { round: 9 }).ell(36, 76, 19, 13, 0.1).end();                                                           // Schnauze
    // nahes Ohr mit Kerbe
    const ne = P.begin(fur, { round: 8 }).ell(88, 30, 14, 16, 0.4).poly([[92, 18], [100, 20], [96, 26]], true).end();
    P.begin(ear, { round: 5, noShadow: true }).ell(88, 31, 9, 11, 0.4).poly([[92, 20], [99, 22], [95, 27]], true).end();
    // Narbe über der Wange
    P.onPiece(head, () => { P.dStroke([[76, 70], [84, 80]], 0.9, 0.9, '#7a5434'); for (const t of [0.3, 0.7]) P.dStroke([[76 + 8 * t - 2, 70 + 10 * t + 1.5], [76 + 8 * t + 2, 70 + 10 * t - 1.5]], 0.6, 0.6, '#7a5434'); });
    // Augen: schmal, grimmig, mit dicken Brauen
    const lid = P.mats[head].r[1];
    if (kind === 'b') { P.eyeClosed(44, 58, 7, 6, { line: '#1e140c' }); P.eyeClosed(70, 56, 8, 7, { line: '#1e140c' }); P.dStroke([[36, 48], [52, 54]], 2, 1.4, '#3a2414'); P.dStroke([[62, 52], [80, 46]], 2.2, 1.4, '#3a2414'); }
    else if (kind === 'h') { P.eyeHurt(44, 58, 6.5, 6, { side: 1, line: '#1e140c' }); P.eyeHurt(70, 56, 7, 6.5, { side: -1, line: '#1e140c' }); P.dEll(96, 52, 2.8, 3.6, '#7ab8ff'); P.dEll(95.5, 51, 1.2, 1.2, '#e8f4ff'); }
    else {
      P.eye(44, 58, 7, 7.5, '#c83a1e', { line: '#1e140c', lookX: -0.6, iris: 0.8 }); P.eye(70, 56, 8, 8, '#c83a1e', { line: '#1e140c', lookX: -0.6, iris: 0.78 });
      P.dPoly([[34, 46], [54, 46], [54, 56], [34, 50]], lid); P.dPoly([[60, 44], [82, 44], [82, 47], [60, 54]], lid);
      P.dStroke([[35, 49], [53, 55.5]], 2, 1.4, '#3a2414'); P.dStroke([[61, 53.5], [81, 46.5]], 2.2, 1.4, '#3a2414');
    }
    // Nase, Schnurrhaare, Maul mit Hauern
    P.begin(nose, { round: 3 }).ell(20, 72, 5.5, 4.2).end();
    for (const [a, b] of [[[24, 78], [4, 74]], [[24, 81], [6, 86]], [[50, 80], [64, 76]]]) P.dStroke([a, b], 0.5, 0.4, '#3a2414');
    if (kind === 'h') { P.dPoly([[24, 82], [46, 82], [48, 90], [36, 94], [26, 90]], '#2a1008'); P.dEll(36, 91, 6, 2.2, '#d85a6a'); }
    else P.dStroke([[22, 82], [30, 84], [40, 83], [48, 85], [52, 82]], 0.9, 0.9, '#2a1a10');
    P.begin(tooth, { round: 2, noShadow: true }).poly([[28, 83], [35, 83], [34.5, 94], [28.5, 93]]).end();
    P.begin(tooth, { round: 2, noShadow: true }).poly([[35.5, 83], [42, 83.5], [41.5, 93.5], [35.5, 94]]).end();
  },
  back(P) {
    const fur = P.mat(FUR, { line: '#1e140c' }), furD = P.mat(FURD, { line: '#1a1008' }), spike = P.mat(SPIKE, { line: '#140c06' }), ear = P.mat(EAR, { line: '#3a1a18', soft: 0.4 });
    // Schwanz
    const tp = [[70, 110], [92, 116], [110, 108], [118, 92], [116, 78]];
    const tail = P.begin(fur, { round: 6 }).stroke(tp, 7, 3).end();
    P.onPiece(tail, () => { for (let i = 1; i < tp.length; i++) { const a = tp[i - 1], b = tp[i]; for (const t of [0.35, 0.8]) { const x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t, dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), r = 8 - 4.5 * (i - 1 + t) / tp.length; P.dStroke([[x - dy / l * r, y + dx / l * r], [x + dy / l * r, y - dx / l * r]], 1.4, 1.4, '#7a5434'); } } });
    for (const x of [42, 82]) P.begin(furD, { round: 6 }).ell(x, 118, 13, 6).end();
    // breiter Rücken
    const body = P.begin(fur).ell(62, 90, 34, 28).end();
    P.toneShift(body, (x, y) => Math.hypot(x - 56, y - 82) > 32, 1);
    P.onPiece(body, () => { for (const s of [-1, 1]) for (const y of [78, 90, 102]) P.dStroke([[62 + s * 10, y], [62 + s * 24, y + 4]], 1.8, 1, '#7a5434'); });
    for (const s of [-1, 1]) { P.begin(fur).stroke([[62 + s * 30, 80], [62 + s * 38, 94], [62 + s * 38, 104]], 9, 7).end(); P.begin(fur, { round: 5 }).ell(62 + s * 38, 107, 7.5, 6.5).end(); }
    // Stachelkamm entlang der Wirbelsäule
    P.begin(spike, { round: 4 }); for (let y = 110; y >= 70; y -= 10) { tuft(P, spike, 60, y, -90 - 38, 16, 5); tuft(P, spike, 64, y - 5, -90 + 38, 16, 5); } P.end();
    // Kopf, Ohren
    for (const s of [-1, 1]) { P.begin(fur, { round: 8 }).ell(62 + s * 26, 28, 12, 14, s * 0.3).end(); P.begin(furD, { round: 5, noShadow: true }).ell(62 + s * 26, 29, 7, 9, s * 0.3).end(); }
    const head = P.begin(fur, { round: 16 }).ell(62, 50, 28, 22).end();
    P.toneShift(head, (x, y) => Math.hypot(x - 56, y - 44) > 27, 1);
    P.begin(spike, { round: 4 }); for (const [x, a, l] of [[50, -120, 18], [56, -104, 22], [62, -90, 24], [68, -76, 22], [74, -60, 18]]) tuft(P, spike, x, 38, a, l, 6); P.end();
    for (const s of [-1, 1]) for (const dy of [-2, 3]) P.dStroke([[62 + s * 26, 60 + dy], [62 + s * 42, 56 + dy * 2.5]], 0.5, 0.4, '#3a2414');
  }
};
