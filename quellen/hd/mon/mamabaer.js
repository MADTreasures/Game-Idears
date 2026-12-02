// MAMABÄR (Nr. 87, Normal/Kampf): Bärenmama – die stärkste Mama der Welt: mächtige Braunbärin mit Küchenschürze
// (Herz auf dem Latz, Tasche, Rüschensaum), eine Pfote in die Hüfte gestemmt, in der anderen ein Nudelholz.
// Strenger, aber gutmütiger Blick.
'use strict';
const FUR = ['#e8c49a', '#c8945e', '#a8703e', '#7a4c28', '#4e2e16'], FURD = ['#c8945e', '#a8703e', '#8a5a30', '#623e20', '#3e2410'];
const CREAM = ['#fffdf6', '#fff4e2', '#f2dfc4', '#cfb08c', '#a08262'], APRON = ['#ffffff', '#fbf6f0', '#ece2d6', '#c6b4a2', '#968270'];
const WOOD = ['#fde6be', '#eec48a', '#d6a060', '#a87240', '#6e4624'], RED = ['#ffc0b8', '#f47a6e', '#d84a44', '#a02c30', '#681a22'];
function flicks(P, list, col, w) { for (const [x, y, a, l] of list) { const c = Math.cos(a), s = Math.sin(a); P.dStroke([[x, y], [x + c * l * 0.5 + s * 1, y + s * l * 0.5 - c * 1], [x + c * l, y + s * l]], w || 0.6, 0.3, col); } }
// Nudelholz senkrecht: Mitte x, oben y0, unten y1
function rollingPin(P, M, x, y0, y1, r) {
  P.begin(M.wood, { round: 3 }).stroke([[x, y0 - 12], [x, y0 + 2]], 2.6, 2.6).ell(x, y0 - 13, 3.6, 3).end();
  P.begin(M.wood, { round: 3 }).stroke([[x, y1 - 2], [x, y1 + 12]], 2.6, 2.6).ell(x, y1 + 13, 3.6, 3).end();
  const id = P.begin(M.wood, { round: r * 0.95 }).poly([[x - r, y0 + 2], [x + r, y0 + 2], [x + r, y1 - 2], [x - r, y1 - 2]]).ell(x, y0 + 2, r, 2.4).ell(x, y1 - 2, r, 2.4).end();
  P.onPiece(id, () => { for (const y of [y0 + 10, y0 + 22, y1 - 12]) P.dStroke([[x - r + 2, y], [x - r + 4, y + 1.5]], 0.5, 0.4, '#a87240'); P.dStroke([[x - r * 0.5, y0 + 5], [x - r * 0.5, y1 - 5]], 0.9, 0.9, '#fff0d0'); P.dEll(x + r * 0.3, y0 + 30, 2, 1.2, '#f4f0ea'); P.dEll(x - r * 0.2, y0 + 16, 1.4, 0.9, '#f4f0ea'); });
}
// Herz
function heart(P, x, y, s, col, hi) { P.dEll(x - 2.6 * s, y - 1.2 * s, 3 * s, 2.8 * s, col); P.dEll(x + 2.6 * s, y - 1.2 * s, 3 * s, 2.8 * s, col); P.dPoly([[x - 5.5 * s, y], [x + 5.5 * s, y], [x, y + 6 * s]], col); if (hi) P.dEll(x - 3 * s, y - 2 * s, 1 * s, 0.8 * s, hi); }
module.exports = {
  size: 160,
  front(P, kind) {
    const fur = P.mat(FUR, { line: '#2a1408', soft: 0.65 }), furD = P.mat(FURD, { line: '#22100a', soft: 0.65 }), cream = P.mat(CREAM, { line: '#5a3a20' });
    const apron = P.mat(APRON, { line: '#4a3828', soft: 0.6 }), red = P.mat(RED, { line: '#4a0c10' }), M = { wood: P.mat(WOOD, { line: '#3e220c', soft: 0.6 }) };
    // Beine und Füsse
    P.begin(furD, { round: 12 }).ell(104, 138, 15, 14).end();
    P.begin(fur, { round: 12 }).ell(60, 140, 16, 14).end();
    // mächtiger Rumpf (birnenförmig)
    const body = P.begin(fur, { round: 34 }).ell(82, 108, 44, 40).ell(82, 84, 34, 22).end();
    P.toneShift(body, (x, y) => x > 112 && y > 90, 1);
    // Schürze: Latz + Rock mit Rüschensaum, Halsband und Bänder
    const ap = P.begin(apron, { round: 18 }).poly([[64, 74], [98, 74], [100, 96], [118, 100], [124, 134], [40, 136], [46, 100], [62, 96]]).end();
    const hem = P.begin(red, { round: 4 }); for (let i = 0; i <= 9; i++) P.ell(42 + i * 9.1, 136 - Math.sin(i / 9 * Math.PI) * 1.5, 5.2, 4.2); P.poly([[40, 132], [124, 130], [124, 136], [40, 138]]); P.end();
    P.onPiece(hem, () => { for (let i = 0; i <= 9; i++) P.dEll(42 + i * 9.1, 137, 1.2, 1.2, '#ffffff'); });
    P.onPiece(ap, () => {
      // Karomuster am Tasche, Nähte
      P.dStroke([[46, 100], [118, 100]], 1.2, 1.2, '#d84a44');
      for (let x = 50; x < 118; x += 6) P.dStroke([[x, 101], [x + 1, 104]], 0.4, 0.4, '#c6b4a2');
    });
    // Herz auf dem Latz
    heart(P, 81, 84, 1.25, '#d84a44', '#ffc0b8'); P.dStroke([[73, 85], [76, 90]], 0.5, 0.4, '#a02c30');
    // Tasche mit Rotkaro-Rand und Naht
    P.begin(apron, { round: 6 }).poly([[68, 110], [96, 110], [95, 126], [69, 126]]).end();
    P.dPoly([[68, 110], [96, 110], [96, 114], [68, 114]], '#d84a44'); for (let x = 70; x < 96; x += 4) P.dPoly([[x, 110], [x + 2, 110], [x + 2, 114], [x, 114]], '#f6a49c');
    for (let x = 71; x < 94; x += 3) P.px(x, 123.5, '#c6b4a2'); for (let y = 116; y < 124; y += 3) { P.px(70.5, y, '#c6b4a2'); P.px(93.5, y, '#c6b4a2'); }
    // Halsträger
    P.dStroke([[66, 75], [62, 66]], 1.3, 1.3, '#ece2d6'); P.dStroke([[96, 75], [100, 66]], 1.3, 1.3, '#ece2d6');
    // linker Arm: Pfote in die Hüfte gestemmt
    P.begin(fur, { round: 12 }).ell(48, 84, 14, 14).stroke([[46, 86], [28, 100], [26, 108]], 12, 11).end();
    P.begin(fur, { round: 10 }).stroke([[26, 108], [34, 116], [44, 118]], 11, 10).end();
    P.begin(fur, { round: 8 }).ell(46, 116, 10, 9).end();
    for (const dy of [-4, 0, 4]) P.dStroke([[48, 116 + dy], [53, 115 + dy]], 0.6, 0.5, '#4e2e16');
    // rechter Arm: hält das Nudelholz hoch
    P.begin(fur, { round: 12 }).ell(114, 84, 14, 14).stroke([[118, 88], [134, 100], [138, 90]], 11, 10).end();
    rollingPin(P, M, 138, 22, 74, 6.5);
    P.begin(fur, { round: 8 }).ell(138, 80, 10, 9).end();
    for (const dy of [-3, 1, 5]) P.dStroke([[130, 79 + dy], [136, 79 + dy]], 0.6, 0.5, '#4e2e16');
    // Füsse mit Zehen
    for (const [x, y, m] of [[58, 150, fur], [108, 149, furD]]) { P.begin(m, { round: 6 }).ell(x, y, 14, 6.5).end(); for (const dx of [-7, 0, 7]) P.dStroke([[x + dx - 2, y - 1], [x + dx - 2, y + 4]], 0.6, 0.5, '#4e2e16'); }
    // Fell-Striche
    P.onPiece(body, () => flicks(P, [[118, 112, 1.7, 7], [114, 128, 1.6, 7], [50, 128, 1.5, 6], [120, 96, 1.8, 6]], '#7a4c28', 0.6));
    // Ohren
    for (const [x, y, r] of [[52, 22, 12], [104, 20, 11]]) { P.begin(fur, { round: 10 }).ell(x, y, r, r).end(); P.dEll(x + 1, y + 1.5, r * 0.55, r * 0.55, '#7a4c28'); P.dEll(x + 1.5, y + 2, r * 0.36, r * 0.36, '#d0907a'); }
    // Kopf
    const head = P.begin(fur, { round: 26 }).ell(78, 46, 33, 28).ell(66, 62, 22, 14).end();
    P.toneShift(head, (x, y) => y > 66 && x > 82, 1);
    P.onPiece(head, () => { flicks(P, [[64, 22, -1.3, 6], [80, 19, -1.6, 6], [96, 23, -1.9, 6], [106, 40, 2.5, 6], [104, 54, 2.2, 5]], '#7a4c28', 0.6); P.dEll(48, 60, 6, 3.2, '#e89a84'); P.dEll(100, 56, 6, 3.2, '#e89a84'); });
    // kleine Haarlocke
    for (const [x, a] of [[72, -2.0], [78, -1.5], [84, -1.1]]) P.begin(fur, { round: 3, shadow: 2 }).stroke([[x, 22], [x + Math.cos(a) * 5, 22 + Math.sin(a) * 6], [x + Math.cos(a) * 7 + 2, 20 + Math.sin(a) * 9]], 3, 0.8).end();
    // Schnauze
    P.begin(cream, { round: 10 }).ell(62, 62, 17, 11.5).end();
    // Augen: streng, aber gutmütig (Lider halb gesenkt, Brauen schräg)
    const L = '#1e120a';
    if (kind === 'b') { P.eyeClosed(58, 42, 8, 8, { line: L }); P.eyeClosed(90, 40, 7.5, 8, { line: L }); }
    else if (kind === 'h') { P.eyeHurt(58, 42, 7.5, 8, { side: 1, line: L }); P.eyeHurt(90, 40, 7, 8, { side: -1, line: L }); }
    else {
      P.eye(58, 43, 8, 8.5, '#5a3418', { line: L, lookX: -0.6, iris: 0.82 }); P.eye(90, 41, 7.5, 8, '#5a3418', { line: L, lookX: -0.6, iris: 0.82 });
      P.dPoly([[49, 33], [67, 33], [67, 39], [58, 38.5], [49, 40]], '#a8703e'); P.dStroke([[49, 39.5], [58, 38.5], [67, 38.8]], 1, 1, L);
      P.dPoly([[82, 31], [98, 31], [98, 37.5], [90, 36.5], [82, 37]], '#a8703e'); P.dStroke([[82, 37], [90, 36.5], [98, 37.5]], 1, 1, L);
    }
    P.dStroke([[46, 30], [56, 30], [68, 34]], 1.8, 1.2, '#4e2e16'); P.dStroke([[82, 32], [92, 28], [101, 29]], 1.8, 1.2, '#4e2e16');
    // Nase und Mund (zufriedenes, strenges Lächeln)
    P.dEll(54, 56, 6.5, 4.5, '#24140c'); P.dEll(52, 54.6, 2.4, 1.2, '#8a6a5a');
    if (kind === 'h') { P.dEll(60, 68, 6.5, 5, '#3a1410'); P.dEll(60, 70, 4, 2.4, '#e86a7a'); P.dPoly([[112, 38], [109, 45], [115, 45]], '#4a8ae0'); P.dEll(112, 46, 3, 3.2, '#4a8ae0'); P.dEll(112, 45.5, 2.1, 2.3, '#9ad0ff'); P.dEll(111, 44.6, 0.8, 0.8, '#ffffff'); }
    else { P.dStroke([[54, 60], [54, 64]], 0.8, 0.8, '#3a1410'); P.dStroke([[46, 66], [50, 68], [54, 65], [60, 68], [68, 65]], 0.9, 0.9, '#3a1410'); }
  },
  back(P) {
    const fur = P.mat(FUR, { line: '#2a1408', soft: 0.65 }), furD = P.mat(FURD, { line: '#22100a', soft: 0.65 }), apron = P.mat(APRON, { line: '#4a3828', soft: 0.6 }), red = P.mat(RED, { line: '#4a0c10' }), M = { wood: P.mat(WOOD, { line: '#3e220c', soft: 0.6 }) };
    for (const x of [42, 86]) P.begin(fur, { round: 10 }).ell(x, 114, 15, 9).end();
    const body = P.begin(fur, { round: 30 }).ell(64, 86, 40, 34).ell(64, 64, 30, 18).end();
    P.toneShift(body, (x, y) => x > 92 && y > 70, 1);
    P.onPiece(body, () => flicks(P, [[40, 96, 1.7, 7], [86, 96, 1.5, 7], [52, 70, 1.6, 6], [78, 70, 1.5, 6], [64, 104, 1.6, 6]], '#7a4c28', 0.6));
    // Schürzenträger gekreuzt und Schleife
    P.dStroke([[44, 58], [82, 90]], 1.6, 1.6, '#ece2d6'); P.dStroke([[84, 58], [46, 90]], 1.6, 1.6, '#ece2d6');
    P.dStroke([[26, 92], [102, 92]], 2, 2, '#ece2d6');
    P.begin(apron, { round: 4 }).poly([[64, 92], [48, 84], [46, 100]]).end(); P.begin(apron, { round: 4 }).poly([[64, 92], [80, 84], [82, 100]]).end();
    P.begin(apron, { round: 3 }).poly([[60, 94], [54, 112], [60, 110]]).poly([[68, 94], [74, 112], [68, 110]]).end();
    P.begin(red, { round: 3 }).ell(64, 92, 4.5, 4).end();
    P.begin(fur, { round: 4 }).ell(64, 104, 5, 4.5).end();
    // Arme: links Nudelholz hoch, rechts in die Hüfte
    P.begin(fur, { round: 10 }).ell(30, 62, 11, 11).stroke([[28, 66], [14, 76], [12, 66]], 9, 8).end();
    rollingPin(P, M, 12, 20, 58, 5);
    P.begin(fur, { round: 7 }).ell(12, 62, 8, 7).end();
    P.begin(fur, { round: 10 }).ell(98, 64, 11, 11).stroke([[100, 66], [116, 80], [104, 92]], 9, 8).end();
    // Kopf von hinten
    for (const [x, y] of [[44, 18], [84, 18]]) P.begin(fur, { round: 8 }).ell(x, y, 10, 10).end();
    const head = P.begin(fur, { round: 22 }).ell(64, 38, 26, 22).end();
    P.onPiece(head, () => flicks(P, [[52, 26, -1.2, 5], [64, 22, -1.57, 5], [76, 26, -1.9, 5], [48, 44, 2.0, 5], [80, 44, 1.1, 5], [64, 50, 1.57, 5]], '#7a4c28', 0.6));
    for (const [x, a] of [[59, -2.0], [64, -1.5], [69, -1.1]]) P.begin(fur, { round: 3, shadow: 2 }).stroke([[x, 18], [x + Math.cos(a) * 4, 18 + Math.sin(a) * 5], [x + Math.cos(a) * 6 + 2, 16 + Math.sin(a) * 7]], 2.6, 0.8).end();
  }
};
