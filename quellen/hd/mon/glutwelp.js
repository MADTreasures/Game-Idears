// GLUTWELP (Nr. 1, Feuer): Feuerwelpe – sitzt, Schlappohren, Flammenschopf, glühende Schweifspitze, grosse Augen.
'use strict';
module.exports = {
  size: 160,
  front(P, kind) {
    const fur = P.mat('#f0903a', { line: '#4a1a0c' }), furD = P.mat('#c8582a', { line: '#3a1208' }), cream = P.mat('#ffe8c4', { line: '#6a3418', hl: 0.7 });
    const flame = P.mat(['#fffbd0', '#ffe46a', '#ffb02e', '#f06a1e', '#b8301a'], { line: '#6a1a08', gloss: true, soft: 0.7 }), ear = P.mat('#a8442a', { line: '#3a1008' });
    // Schweif mit Flammenspitze (hinter dem Körper)
    P.begin(fur).stroke([[104, 128], [124, 116], [134, 96], [132, 80]], 9, 6).end();
    P.begin(flame, { round: 10 }).poly([[120, 86], [124, 70], [130, 62], [128, 50], [136, 58], [140, 44], [146, 60], [150, 54], [150, 72], [144, 86], [132, 90]]).end();
    // Hinterbein / Keule
    P.begin(fur).ell(104, 124, 24, 22).end();
    P.begin(cream).ell(110, 146, 14, 7).end();
    // Rumpf
    P.begin(fur).ell(80, 114, 33, 30).end();
    // Brust und Bauch (cremefarben, mit gezacktem Fellrand oben)
    P.begin(cream).poly([[54, 92], [62, 98], [68, 92], [74, 99], [82, 93], [88, 100], [94, 96], [96, 118], [88, 138], [70, 142], [56, 130], [50, 110]]).end();
    // Vorderbeine mit Pfoten
    P.begin(fur).stroke([[62, 120], [60, 136], [60, 146]], 9, 8).end();
    P.begin(fur).stroke([[88, 122], [90, 138], [90, 146]], 9, 8).end();
    const paw = P.begin(cream).ell(58, 150, 12, 7).end(); P.begin(cream).ell(92, 150, 12, 7).end();
    for (const x of [52, 58, 64, 86, 92, 98]) P.dStroke([[x, 146], [x, 152]], 0.6, 0.6, '#9a5a30');
    // fernes Ohr (hinter dem Kopf)
    P.begin(ear).poly([[96, 40], [112, 46], [120, 66], [118, 92], [108, 96], [100, 80], [96, 60]]).end();
    // Kopf
    const head = P.begin(fur).ell(72, 62, 38, 33).ell(58, 80, 24, 16).end();
    // Schnauze
    P.begin(cream, { round: 9 }).ell(56, 80, 21, 14, -0.15).end();
    // Flammenschopf
    P.begin(flame, { round: 8 }).poly([[60, 34], [62, 22], [68, 26], [70, 10], [78, 22], [84, 14], [86, 30], [80, 38], [66, 40]]).end();
    // nahes Schlappohr (vor dem Kopf, links)
    P.begin(ear).poly([[42, 40], [30, 46], [22, 66], [24, 92], [34, 98], [42, 84], [46, 62], [52, 46]]).end();
    P.onPiece(head, () => { P.dEll(44, 88, 7, 4, '#f4a080'); P.dEll(96, 82, 6, 3.5, '#f4a080'); });     // rosige Wangen
    // Augen
    if (kind === 'b') { P.eyeClosed(56, 60, 9, 10); P.eyeClosed(88, 58, 8, 9); }
    else if (kind === 'h') { P.eyeHurt(56, 60, 8, 9, { side: 1 }); P.eyeHurt(88, 58, 7, 8, { side: -1 }); }
    else { P.eye(56, 60, 9, 11, '#6a3a1a', { lookX: -0.5 }); P.eye(88, 58, 8, 10, '#6a3a1a', { lookX: -0.5 }); }
    // Nase und Maul
    P.dEll(40, 74, 6, 4.5, '#2a1410'); P.dEll(38, 72, 2, 1.2, '#7a5a5a');
    if (kind === 'h') { P.dEll(52, 90, 7, 6, '#3a1410'); P.dEll(52, 92, 4.5, 3, '#e86a6a'); }
    else { P.dStroke([[40, 78], [42, 85], [50, 88]], 0.9, 0.9, '#3a1410'); P.dStroke([[50, 88], [58, 86]], 0.9, 0.9, '#3a1410'); P.dEll(48, 90, 4, 3, '#e86a7a'); }
    // Fellstriche auf Kopf und Brust
    for (const [a, b] of [[[88, 36], [92, 44]], [[96, 50], [102, 54]], [[100, 104], [104, 112]], [[64, 106], [68, 112]], [[76, 108], [80, 114]]]) P.dStroke([a, b], 0.6, 0.4, '#b85a28');
  },
  back(P) {
    const fur = P.mat('#f0903a', { line: '#4a1a0c' }), cream = P.mat('#ffe8c4', { line: '#6a3418' }), ear = P.mat('#a8442a', { line: '#3a1008' });
    const flame = P.mat(['#fffbd0', '#ffe46a', '#ffb02e', '#f06a1e', '#b8301a'], { line: '#6a1a08', gloss: true, soft: 0.7 });
    P.begin(fur).stroke([[64, 92], [84, 84], [96, 64], [92, 46]], 8, 6).end();
    P.begin(flame, { round: 9 }).poly([[84, 52], [86, 36], [92, 28], [92, 18], [100, 26], [104, 14], [108, 30], [110, 24], [110, 42], [104, 54], [92, 58]]).end();
    P.begin(fur).ell(56, 96, 30, 22).end();
    P.begin(cream).ell(40, 110, 10, 5).end(); P.begin(cream).ell(72, 110, 10, 5).end();
    P.begin(fur).ell(52, 58, 30, 27).end();
    P.begin(ear).poly([[26, 44], [16, 58], [16, 80], [26, 86], [32, 70], [34, 52]]).end();
    P.begin(ear).poly([[78, 44], [88, 58], [88, 80], [78, 86], [72, 70], [70, 52]]).end();
    P.begin(flame, { round: 7 }).poly([[42, 32], [44, 20], [50, 24], [52, 8], [60, 20], [64, 12], [66, 28], [60, 36], [48, 38]]).end();
    for (const [a, b] of [[[48, 50], [52, 58]], [[58, 66], [62, 74]], [[46, 88], [50, 96]]]) P.dStroke([a, b], 0.6, 0.4, '#b85a28');
  }
};
