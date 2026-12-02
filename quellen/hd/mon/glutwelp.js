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
    const dark = '#c4602a', deep = '#9a4220', lite = '#ffb870';
    const tail = P.begin(fur).stroke([[64, 92], [84, 84], [96, 64], [92, 46]], 8, 6).end();
    P.onPiece(tail, () => { for (const [y, x] of [[84, 80], [76, 88], [66, 93], [56, 93]]) P.dStroke([[x - 4, y + 2], [x + 4, y - 2]], 0.7, 0.5, dark); });
    P.begin(flame, { round: 9 }).poly([[84, 52], [86, 36], [92, 28], [92, 18], [100, 26], [104, 14], [108, 30], [110, 24], [110, 42], [104, 54], [92, 58]]).end();
    const body = P.begin(fur).ell(56, 96, 30, 22).end();
    P.onPiece(body, () => {
      P.dPoly([[50, 76], [62, 76], [66, 84], [62, 88], [67, 94], [62, 99], [65, 106], [58, 112], [54, 112], [47, 106], [50, 99], [45, 94], [50, 88], [46, 84]], '#dc7834');   // gezackter Fellstreifen am Rücken
      for (const y of [84, 94, 104]) { P.dStroke([[50, y - 2], [56, y + 2], [62, y - 2]], 0.6, 0.6, dark); }
      for (const [x, y, d] of [[36, 90, -1], [32, 100, -1], [40, 108, -1], [76, 90, 1], [80, 100, 1], [72, 108, 1], [48, 112, -1], [64, 112, 1]]) P.dStroke([[x, y], [x + 3 * d, y + 5]], 0.7, 0.4, dark);
      for (const [x, y] of [[44, 82], [68, 82], [38, 96]]) P.dStroke([[x, y], [x + 2, y - 4]], 0.6, 0.3, lite);
    });
    P.begin(cream).ell(40, 110, 10, 5).end(); P.begin(cream).ell(72, 110, 10, 5).end();
    for (const x of [34, 40, 46, 66, 72, 78]) P.dEll(x, 113, 1.6, 1.2, '#e8b088');   // Ballen der Pfoten
    const head = P.begin(fur).ell(52, 58, 30, 27).end();
    P.onPiece(head, () => {
      for (const [x, y, d] of [[30, 52, -1], [28, 64, -1], [34, 76, -1], [74, 52, 1], [76, 64, 1], [70, 76, 1]]) P.dStroke([[x, y], [x + 4 * d, y + 4]], 0.8, 0.4, dark);
      for (const [x, y] of [[44, 42], [52, 40], [60, 42], [48, 50], [58, 50]]) P.dStroke([[x, y], [x + 1, y + 5]], 0.7, 0.4, lite);
      P.dEll(52, 80, 14, 6, dark);                                     // Nackenschatten
      for (const x of [44, 52, 60]) P.dStroke([[x, 74], [x + 1, 82]], 0.8, 0.4, deep);   // Nackenfell
    });
    const earL = P.begin(ear).poly([[26, 44], [16, 58], [16, 80], [26, 86], [32, 70], [34, 52]]).end();
    const earR = P.begin(ear).poly([[78, 44], [88, 58], [88, 80], [78, 86], [72, 70], [70, 52]]).end();
    P.onPiece(earL, () => { P.dStroke([[26, 50], [22, 64], [24, 80]], 0.9, 0.5, '#7a2a18'); P.dStroke([[30, 56], [28, 70]], 0.6, 0.4, '#c8603a'); });
    P.onPiece(earR, () => { P.dStroke([[78, 50], [82, 64], [80, 80]], 0.9, 0.5, '#7a2a18'); P.dStroke([[74, 56], [76, 70]], 0.6, 0.4, '#c8603a'); });
    P.begin(flame, { round: 7 }).poly([[42, 32], [44, 20], [50, 24], [52, 8], [60, 20], [64, 12], [66, 28], [60, 36], [48, 38]]).end();
    for (const [x, y] of [[40, 16], [68, 10], [112, 20]]) { P.dEll(x, y, 1.2, 1.2, '#ffd040'); P.px(x, y, '#fffbd0'); }   // Funken
  }
};
