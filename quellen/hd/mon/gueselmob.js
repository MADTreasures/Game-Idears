// GÜSELMOB (Nr. 24, Gift/Plastik): Müllhaufen – eine verbeulte Blechdose als Kopf (Deckel aufgerissen, Giftschleim quillt
// heraus, böse Augen, Zickzack-Gebiss), links eine Flasche, rechts eine grosse Fischgräte, unten ein Haufen zerrissener
// Müllsäcke mit Bananenschale, zerdrückter Getränkedose und Papier. Fliegen kreisen darum.
'use strict';
const BAG = ['#b4c2de', '#66739a', '#4a5578', '#333b58', '#20253a'];
const TIN = ['#ffffff', '#dfe4e8', '#b4bcc4', '#7e8894', '#545c68'];
const LABEL = ['#e6ec9c', '#b8bc68', '#8e9440', '#666a2a', '#44461a'];
const SLIME = ['#f4ffb0', '#d4f060', '#a8d030', '#74a020', '#4a6c14'];
function fly(P, x, y, s, dir) {
  s = s || 1; dir = dir || 1;
  P.dEll(x - 2.5 * s * dir, y - 3 * s, 3.2 * s, 2 * s, '#3a4a5a', -0.5 * dir); P.dEll(x - 2.5 * s * dir, y - 3 * s, 2.4 * s, 1.3 * s, '#e0f0fc', -0.5 * dir);
  P.dEll(x + 1.5 * s * dir, y - 3.2 * s, 2.8 * s, 1.8 * s, '#3a4a5a', 0.5 * dir); P.dEll(x + 1.5 * s * dir, y - 3.2 * s, 2 * s, 1.1 * s, '#c8e0f4', 0.5 * dir);
  P.dEll(x, y, 3.4 * s, 2.4 * s, '#14181c'); P.dEll(x - 0.6 * s, y - 0.6 * s, 1.6 * s, 1 * s, '#4a5a4a');
  P.dEll(x - 3.2 * s * dir, y - 0.2 * s, 1.8 * s, 1.8 * s, '#14181c'); P.px(x - 3.6 * s * dir, y - 0.8 * s, '#e04a3a');
}
function trail(P, pts, col) { for (const [x, y] of pts) P.dEll(x, y, 0.8, 0.8, col); }
module.exports = {
  size: 160,
  front(P, kind) {
    const bag = P.mat(BAG, { line: '#0a0c14', soft: 0.6 }), bagD = P.mat(BAG.map((c, i) => BAG[Math.min(4, i + 1)]), { line: '#080a10', soft: 0.6 });
    const tin = P.mat(TIN, { line: '#22262e', gloss: true, soft: 0.6 }), label = P.mat(LABEL, { line: '#1a1a0c', soft: 0.5 });
    const slime = P.mat(SLIME, { line: '#1e3008', gloss: true, soft: 0.6 }), glass = P.mat(['#c8f0c0', '#6cc078', '#3a9050', '#24683a', '#144424'], { line: '#08200e', gloss: true, soft: 0.7 });
    const bone = P.mat('#f2ead8', { line: '#5a4a38', hl: 0.7 }), banana = P.mat(['#fff8c0', '#ffe25a', '#f0c030', '#c08a20', '#7a5414'], { line: '#3a2608' });
    const peel = P.mat('#fff2c8', { line: '#6a4a14' }), soda = P.mat(['#ffc0b0', '#f06450', '#c83a30', '#8a2228', '#5a161c'], { line: '#2a0808' });
    const paper = P.mat(['#ffffff', '#f6f2e4', '#dcd6c0', '#b4ac90', '#8a8268'], { line: '#4a4434', soft: 0.4 }), cork = P.mat('#b8864a', { line: '#3a2210' });
    // --- Flasche links (wie ein erhobener Arm) ---
    P.begin(glass, { round: 8 }).stroke([[36, 112], [32, 84], [30, 62]], 11, 10).end();
    const neckB = P.begin(glass, { round: 3 }).poly([[22, 60], [38, 60], [32, 44], [30, 24], [24, 24], [24, 44]]).end();
    P.begin(cork, { round: 2 }).poly([[23, 26], [31, 26], [31, 16], [23, 16]]).end();
    P.dStroke([[25, 74], [24, 96]], 1.4, 1, '#e8fff0'); P.dStroke([[26.5, 48], [26, 30]], 0.8, 0.6, '#d8ffe0');
    P.dPoly([[23, 76], [39, 74], [40, 90], [24, 92]], '#5a3a14'); P.dPoly([[24, 77], [38, 75], [39, 89], [25, 91]], '#f4e4b8'); P.dStroke([[27, 82], [36, 81]], 0.6, 0.6, '#b0402a'); P.dStroke([[28, 86], [35, 85]], 0.5, 0.5, '#8a7a5a');
    // --- grosse Fischgräte rechts (wie eine erhobene Waffe) ---
    for (const [x, y, l] of [[116, 70, 12], [122, 60, 13], [128, 50, 13], [134, 40, 11]]) { P.begin(bone, { round: 1.5, noShadow: true }).stroke([[x, y], [x - 9, y - l * 0.6]], 2.2, 1.1).end(); P.begin(bone, { round: 1.5, noShadow: true }).stroke([[x, y], [x + l, y + l * 0.3]], 2.2, 1.1).end(); }
    P.begin(bone, { round: 2 }).stroke([[106, 90], [118, 66], [130, 46], [138, 34]], 3.4, 2.8).end();
    P.begin(bone, { round: 4 }).poly([[132, 42], [131, 30], [136, 20], [144, 13], [154, 9], [151, 16], [146, 21], [154, 21], [149, 30], [140, 40]]).end();
    P.dEll(141, 22, 3, 3, '#4a3a2a'); P.px(140, 21, '#d8ccb4'); P.dStroke([[135, 28], [136, 34], [134, 39]], 0.7, 0.7, '#8a7a62');
    P.begin(bone, { round: 3 }).poly([[104, 92], [96, 100], [100, 104], [106, 98], [112, 104], [114, 98]]).end();   // Schwanzflosse
    // --- Blechdose (Kopf und Rumpf) ---
    const lidBack = P.begin(tin, { round: 5 }).ell(88, 20, 24, 11, -0.3).poly([[64, 30], [66, 26], [70, 28], [72, 24], [76, 28], [80, 36], [66, 38]]).end();
    P.onPiece(lidBack, () => { for (const [r, c] of [[19, '#9aa2ac'], [18, '#eef2f4'], [12, '#9aa2ac'], [11, '#dfe4e8'], [6, '#b4bcc4']]) P.dEll(88, 20, r, r * 0.45, c, -0.3); P.dStroke([[72, 22], [82, 13]], 0.7, 0.7, '#ffffff'); });
    const can = P.begin(tin, { round: 7 }).poly([[50, 40], [110, 40], [110, 114], [50, 114]]).ell(80, 114, 30, 8).ell(80, 40, 30, 8).end();
    P.toneShift(can, (x, y) => x > 98, 1); P.toneShift(can, (x, y) => x > 105, 1); P.toneShift(can, (x, y) => x < 55, -1);
    // Etikett (oliv) mit Rand
    const lab = P.begin(label, { round: 4, noShadow: true }).poly([[50, 52], [110, 52], [110, 104], [50, 104]]).ell(80, 104, 30, 6).ell(80, 52, 30, 6, 0, true).end();
    P.toneShift(lab, (x, y) => x > 98, 1); P.toneShift(lab, (x, y) => x > 105, 1); P.toneShift(lab, (x, y) => x < 54, -1);
    P.onPiece(can, () => { for (const y of [44, 48, 108, 112]) P.dStroke([[51, y + 0.5], [80, y + 8], [109, y + 0.5]], 0.5, 0.5, '#7e8894'); });
    P.onPiece(lab, () => {
      P.dStroke([[51, 58], [80, 64], [109, 58]], 0.6, 0.6, '#c8cc78'); P.dStroke([[51, 100], [80, 107], [109, 100]], 0.6, 0.6, '#5a5e22');
      // Totenkopf-Fisch-Logo rechts auf dem Etikett
      P.dEll(100, 92, 5, 3, '#e6ec9c'); P.dPoly([[94, 92], [90, 88], [90, 96]], '#e6ec9c'); P.px(102, 91, '#44461a');
      // Rostflecken
      for (const [x, y, r] of [[56, 96, 2.4], [104, 70, 1.8], [60, 60, 1.4]]) { P.dEll(x, y, r + 0.8, r, '#7a4a1e'); P.dEll(x - 0.4, y - 0.3, r * 0.5, r * 0.4, '#b8742e'); }
    });
    // Delle rechts
    P.onPiece(lab, () => { P.dEll(104, 84, 4, 7, '#55581f'); P.dStroke([[101, 78], [100, 88]], 0.6, 0.6, '#c8cc78'); });
    // Giftschleim im Dosenrand, läuft über
    const sl = P.begin(slime, { round: 5 }).ell(80, 40, 28, 7).stroke([[60, 42], [58, 50], [59, 56]], 3.5, 2.5).stroke([[96, 44], [97, 54], [96, 60]], 3.2, 2.6).stroke([[74, 46], [74, 50]], 3, 2.5).end();
    P.onPiece(sl, () => { for (const [x, y, r] of [[70, 38, 2.4], [88, 41, 1.8], [80, 36, 1.4]]) { P.dEll(x, y, r, r, '#74a020'); P.dEll(x - r * 0.3, y - r * 0.3, r * 0.4, r * 0.4, '#f4ffb0'); } });
    P.dStroke([[51, 40], [64, 34], [80, 32], [96, 34], [109, 40]], 0.9, 0.9, '#e8eef2');   // Dosenrand
    // --- Müllhaufen unten: zugeknotete und zerrissene Säcke ---
    const knot = (x, y, m) => { P.begin(m, { round: 3 }).poly([[x - 2, y + 4], [x - 10, y - 6], [x - 6, y - 8], [x, y]]).end(); P.begin(m, { round: 3 }).poly([[x + 2, y + 4], [x + 8, y - 8], [x + 11, y - 4], [x + 3, y + 6]]).end(); P.begin(m, { round: 3 }).poly([[x - 3, y + 4], [x - 1, y - 10], [x + 3, y - 10], [x + 3, y + 4]]).end(); };
    knot(22, 96, bagD); knot(138, 92, bagD);
    const bk1 = P.begin(bagD, { round: 16 }).ell(24, 120, 22, 24).poly([[14, 104], [22, 96], [30, 104]]).end();
    const bk2 = P.begin(bagD, { round: 16 }).ell(136, 118, 20, 26).poly([[128, 100], [138, 92], [146, 102]]).end();
    const heapL = P.begin(bag, { round: 16 }).ell(38, 134, 32, 20).end();
    const heapR = P.begin(bag, { round: 16 }).ell(122, 134, 32, 20).end();
    const heapM = P.begin(bag, { round: 14 }).ell(80, 140, 36, 15).ell(66, 132, 14, 10).end();
    for (const pc of [bk1, bk2, heapL, heapR, heapM]) P.onPiece(pc, () => {
      for (const s of [[[24, 128], [36, 136]], [[52, 124], [56, 136]], [[110, 126], [104, 138]], [[130, 122], [138, 134]], [[70, 140], [76, 148]], [[92, 138], [88, 148]], [[18, 106], [14, 118]], [[140, 102], [146, 114]]]) P.dStroke(s, 0.7, 0.4, '#2e3650');
      for (const s of [[[14, 132], [20, 122]], [[100, 128], [108, 122]], [[62, 142], [70, 137]], [[10, 116], [14, 106]], [[124, 108], [128, 102]]]) P.dStroke(s, 1.2, 0.6, '#a8b6d2');
    });
    // Riss im vorderen Sack, aus dem Müll quillt
    P.dPoly([[96, 124], [104, 118], [112, 122], [108, 128], [100, 130]], '#121018');
    // zerknülltes Papier
    const pap = P.begin(paper, { round: 6 }).poly([[98, 118], [106, 112], [116, 114], [120, 122], [114, 128], [104, 128], [98, 124]]).end();
    P.onPiece(pap, () => { for (const s of [[[100, 118], [106, 122], [112, 117]], [[106, 122], [108, 128]], [[112, 117], [118, 123]]]) P.dStroke(s, 0.5, 0.5, '#a8a084'); P.dStroke([[101, 125], [106, 126]], 0.5, 0.5, '#6a84c0'); });
    // zerdrückte Getränkedose
    const sc = P.begin(soda, { round: 5 }).poly([[106, 140], [112, 130], [120, 128], [126, 132], [132, 128], [140, 132], [140, 144], [130, 150], [118, 148], [110, 150]]).end();
    P.begin(tin, { round: 3 }).ell(139, 138, 3.5, 7, 0.2).end();
    P.onPiece(sc, () => { P.dStroke([[112, 137], [118, 134], [124, 138], [130, 141], [137, 137]], 1.6, 1.6, '#ffffff'); P.dStroke([[113, 141], [124, 142], [134, 145]], 0.6, 0.6, '#ffd0c0'); P.dStroke([[118, 130], [120, 146]], 0.6, 0.6, '#8a2228'); P.dStroke([[128, 132], [126, 148]], 0.6, 0.6, '#8a2228'); });
    // Bananenschale vorne links
    P.begin(peel, { round: 4 }).poly([[30, 122], [42, 118], [48, 126], [40, 132]]).end();
    P.begin(banana, { round: 4 }).poly([[38, 118], [22, 126], [14, 142], [20, 146], [28, 132], [42, 126]]).end();
    P.begin(banana, { round: 4 }).poly([[42, 120], [40, 136], [36, 152], [44, 152], [48, 136], [48, 124]]).end();
    P.begin(banana, { round: 4 }).poly([[44, 118], [56, 124], [64, 140], [58, 144], [50, 130], [42, 126]]).end();
    P.begin(banana, { round: 3 }).poly([[38, 120], [40, 110], [46, 108], [48, 112], [46, 122]]).end();
    P.dPoly([[40, 109], [46, 107], [47, 111], [41, 112]], '#5a3a14');
    for (const [x, y] of [[20, 136], [40, 144], [56, 134], [26, 130], [43, 130]]) P.dEll(x, y, 1.4, 1, '#7a5414');
    // Giftpfütze
    P.begin(slime, { round: 3 }).ell(70, 152, 20, 3.6).ell(94, 151, 12, 3).end();
    // --- Gesicht auf dem Etikett ---
    const L = '#1a1a0c';
    if (kind === 'b') { P.eyeClosed(66, 72, 8, 8, { line: L }); P.eyeClosed(92, 72, 7, 8, { line: L }); }
    else if (kind === 'h') { P.eyeHurt(66, 72, 7, 8, { side: 1, line: L }); P.eyeHurt(92, 72, 6.5, 7.5, { side: -1, line: L }); }
    else { P.eye(66, 73, 7.5, 8.5, '#d02828', { line: L, lookX: -0.6 }); P.eye(92, 73, 6.5, 8, '#d02828', { line: L, lookX: -0.6 }); }
    // böse Brauen
    P.dStroke([[56, 60], [74, 66]], 1.8, 1.4, L); P.dStroke([[84, 66], [100, 60]], 1.8, 1.4, L);
    if (kind === 'h') {
      P.dPoly([[62, 86], [96, 86], [92, 100], [66, 100]], '#2a0c10'); P.dEll(79, 97, 9, 3, '#c04050');
      for (let x = 64; x < 94; x += 6) P.dPoly([[x, 86], [x + 6, 86], [x + 3, 90]], '#f4f0dc');
      P.dEll(112, 50, 3, 4, '#7ab8ff'); P.dEll(112, 48.5, 1.4, 1.4, '#e8f4ff');
    } else {
      P.dPoly([[58, 86], [100, 84], [98, 96], [62, 98]], '#2a0c10');
      const top = [], bot = [];
      for (let i = 0; i <= 7; i++) { const x = 59 + i * 5.6; top.push([x, 85.6 - i * 0.28]); }
      for (let i = 0; i < 7; i++) P.dPoly([top[i], top[i + 1], [(top[i][0] + top[i + 1][0]) / 2, top[i][1] + 5]], '#f4f0dc');
      for (let i = 0; i < 6; i++) { const x = 64 + i * 5.6; P.dPoly([[x, 97.6 - i * 0.2], [x + 5.6, 97.4 - i * 0.2], [x + 2.8, 92.6]], '#e8e2c4'); }
      P.dStroke([[58, 86], [62, 98]], 0.7, 0.7, L); P.dStroke([[100, 84], [98, 96]], 0.7, 0.7, L);
    }
    // Fliegen
    fly(P, 16, 26, 1.1, 1); trail(P, [[22, 30], [27, 33], [31, 38]], '#8a8a50');
    fly(P, 118, 14, 1, -1); trail(P, [[112, 18], [108, 24], [110, 30]], '#8a8a50');
    fly(P, 150, 88, 1, -1); trail(P, [[146, 94], [144, 100]], '#8a8a50');
  },
  back(P) {
    const bag = P.mat(BAG, { line: '#0a0c14', soft: 0.6 }), bagD = P.mat(BAG.map((c, i) => BAG[Math.min(4, i + 1)]), { line: '#080a10', soft: 0.6 });
    const tin = P.mat(TIN, { line: '#22262e', gloss: true, soft: 0.6 }), label = P.mat(LABEL, { line: '#1a1a0c', soft: 0.5 });
    const slime = P.mat(SLIME, { line: '#1e3008', gloss: true, soft: 0.6 }), glass = P.mat(['#c8f0c0', '#6cc078', '#3a9050', '#24683a', '#144424'], { line: '#08200e', gloss: true, soft: 0.7 });
    const bone = P.mat('#f2ead8', { line: '#5a4a38', hl: 0.7 }), banana = P.mat(['#fff8c0', '#ffe25a', '#f0c030', '#c08a20', '#7a5414'], { line: '#3a2608' }), cork = P.mat('#b8864a', { line: '#3a2210' });
    // Flasche rechts (von hinten gesehen), Gräte links
    P.begin(glass, { round: 7 }).stroke([[96, 92], [100, 66], [102, 50]], 9, 8).end();
    P.begin(glass, { round: 3 }).poly([[95, 48], [109, 48], [105, 34], [104, 18], [99, 18], [99, 34]]).end();
    P.begin(cork, { round: 2 }).poly([[98, 20], [105, 20], [105, 12], [98, 12]]).end();
    P.dStroke([[97, 66], [96, 84]], 1.2, 0.8, '#e8fff0');
    for (const [x, y, l] of [[30, 56, 10], [26, 46, 11], [22, 36, 9]]) { P.begin(bone, { round: 1.5, noShadow: true }).stroke([[x, y], [x + 8, y - l * 0.5]], 1.8, 1).end(); P.begin(bone, { round: 1.5, noShadow: true }).stroke([[x, y], [x - l, y + l * 0.3]], 1.8, 1).end(); }
    P.begin(bone, { round: 2 }).stroke([[40, 76], [30, 56], [20, 34]], 2.8, 2.3).end();
    P.begin(bone, { round: 3 }).poly([[24, 38], [24, 28], [20, 20], [14, 14], [6, 11], [9, 17], [13, 20], [6, 20], [10, 28], [16, 36]]).end(); P.dEll(17, 21, 2.2, 2.2, '#4a3a2a');
    // Dose von hinten: Rückseite des Etiketts mit Strichcode
    const lid = P.begin(tin, { round: 5 }).ell(60, 18, 20, 9, 0.25).end();
    P.onPiece(lid, () => { for (const [r, c] of [[16, '#9aa2ac'], [15, '#eef2f4'], [10, '#9aa2ac'], [9, '#dfe4e8']]) P.dEll(60, 18, r, r * 0.45, c, 0.25); });
    const can = P.begin(tin, { round: 6 }).poly([[40, 32], [88, 32], [88, 92], [40, 92]]).ell(64, 92, 24, 6).ell(64, 32, 24, 6).end();
    P.toneShift(can, (x, y) => x > 78, 1); P.toneShift(can, (x, y) => x < 44, -1);
    const lab = P.begin(label, { round: 3, noShadow: true }).poly([[40, 42], [88, 42], [88, 84], [40, 84]]).ell(64, 84, 24, 5).ell(64, 42, 24, 5, 0, true).end();
    P.toneShift(lab, (x, y) => x > 78, 1); P.toneShift(lab, (x, y) => x < 44, -1);
    P.onPiece(lab, () => {
      P.dPoly([[52, 58], [76, 58], [76, 74], [52, 74]], '#f4f0dc');
      for (let i = 0; i < 11; i++) { const x = 54 + i * 2; P.dStroke([[x, 60], [x, 70]], i % 3 === 0 ? 0.8 : 0.4, i % 3 === 0 ? 0.8 : 0.4, '#1a1a0c'); }
      P.dStroke([[56, 72.4], [72, 72.4]], 0.3, 0.3, '#1a1a0c');
      for (const [x, y, r] of [[46, 80, 2], [82, 50, 1.6]]) { P.dEll(x, y, r + 0.8, r, '#7a4a1e'); P.dEll(x - 0.4, y - 0.3, r * 0.5, r * 0.4, '#b8742e'); }
    });
    P.begin(slime, { round: 4 }).ell(64, 32, 22, 5).stroke([[50, 34], [49, 42]], 2.6, 2).stroke([[80, 34], [81, 44]], 2.4, 1.8).end();
    // Haufen
    P.begin(bagD, { round: 12 }).ell(18, 106, 16, 16).end(); P.begin(bagD, { round: 12 }).ell(110, 104, 16, 18).end();
    const h1 = P.begin(bag, { round: 14 }).ell(34, 108, 26, 14).end(); const h2 = P.begin(bag, { round: 14 }).ell(94, 108, 28, 14).end(); const h3 = P.begin(bag, { round: 12 }).ell(64, 112, 30, 12).end();
    for (const pc of [h1, h2, h3]) P.onPiece(pc, () => { for (const s of [[[20, 104], [30, 112]], [[86, 102], [96, 110]], [[56, 112], [62, 118]]]) P.dStroke(s, 0.6, 0.4, '#2e3650'); for (const s of [[[14, 106], [20, 98]], [[80, 104], [88, 98]]]) P.dStroke(s, 1, 0.5, '#a8b6d2'); });
    P.begin(banana, { round: 3 }).poly([[96, 98], [84, 104], [80, 116], [86, 118], [90, 108], [100, 104]]).end();
    P.begin(banana, { round: 3 }).poly([[100, 98], [110, 104], [114, 116], [108, 118], [104, 108], [96, 104]]).end();
    fly(P, 60, 6, 0.9, -1); fly(P, 118, 70, 0.9, 1);
  }
};
