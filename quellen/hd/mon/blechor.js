// BLECHOR (Nr. 60, Stahl/Kampf): Ritterdose – Ritter aus Konservendosen: Dosenhelm mit Visierschlitz und Aufreisslasche
// als Helmzier (rote Etikett-Feder), Dosenrumpf mit rotem Etikett-Wappenrock, Deckel als Schulterstücke und Schild,
// Dosenöffner als Schwert; Rillen, Beulen, Kratzer, Nieten.
'use strict';
const TIN = ['#ffffff', '#dfe6ee', '#aeb8c8', '#727e94', '#465064'], TIND = ['#e8eef4', '#bcc6d4', '#929eb2', '#626e86', '#3e4860'];
const LABEL = ['#ff9c86', '#e65a48', '#c84434', '#8e2a26', '#5a1818'], GRIP = ['#ffb0a0', '#e0503e', '#b8302c', '#7e1c22', '#4c0e16'];
const GOLD = ['#fff6c8', '#fadc78', '#e2b040', '#b07a24', '#764612'];
const L = '#141824';
function cyl(P, id, x0, x1) { const w = x1 - x0; P.toneShift(id, (x, y) => x > x0 + w * 0.8, 1); P.toneShift(id, (x, y) => x > x0 + w * 0.92, 1); P.toneShift(id, (x, y) => x > x0 + w * 0.1 && x < x0 + w * 0.2, -1); }
function arc(cx, rx, y, ry) { const p = []; for (let x = cx - rx; x <= cx + rx + 0.01; x += 2) { const t = (x - cx) / rx; p.push([x, y + ry * Math.sqrt(Math.max(0, 1 - t * t))]); } return p; }
function rib(P, cx, rx, y, ry) { P.dStroke(arc(cx, rx - 1, y, ry), 0.55, 0.55, '#626e86'); P.dStroke(arc(cx, rx - 1, y + 1.3, ry), 0.45, 0.45, '#f4f8fc'); }
// Dose (Zylinder mit Deckel oben): liefert Teil-Nummer des Körpers
function can(P, tin, tinD, cx, rx, top, bot, ry, ribs) {
  const id = P.begin(tin, { round: Math.min(10, rx * 0.4) }).poly([[cx - rx, top], [cx + rx, top], [cx + rx, bot], [cx - rx, bot]]).ell(cx, bot, rx, ry).end();
  cyl(P, id, cx - rx, cx + rx);
  for (const y of ribs || []) rib(P, cx, rx, y, ry * 0.7);
  P.begin(tinD, { round: 3 }).stroke(arc(cx, rx, bot - 0.5, ry), 1.6, 1.6).end();
  const lid = P.begin(tinD, { round: 4 }).ell(cx, top, rx, ry).end();
  P.onPiece(lid, () => { P.dEll(cx, top + 0.4, rx * 0.8, ry * 0.7, '#929eb2'); P.dEll(cx, top, rx * 0.76, ry * 0.62, '#bcc6d4'); });
  P.begin(tin, { round: 2 }).ell(cx, top, rx + 1.2, ry + 1.2).ell(cx, top, rx - 2.4, ry - 2, 0, true).end();
  return id;
}
// Deckel als Schild: Rand, konzentrische Rillen, Lasche, Beulen
function shield(P, tin, tinD, cx, cy, rx, ry) {
  P.begin(tinD, { round: 4 }).ell(cx + 2, cy + 2, rx, ry).end();
  const id = P.begin(tin, { round: 10 }).ell(cx, cy, rx, ry).end();
  P.onPiece(id, () => {
    for (const k of [0.84, 0.62, 0.4]) { P.dEll(cx, cy, rx * k, ry * k, '#727e94'); P.dEll(cx - 0.6, cy - 0.6, rx * k - 1.2, ry * k - 1.2, k === 0.4 ? '#dfe6ee' : '#c4ceda'); P.dEll(cx + 0.4, cy + 0.4, rx * k - 2.2, ry * k - 2.2, k === 0.4 ? '#eef2f6' : '#dfe6ee'); }
    P.dStroke([[cx - rx * 0.7, cy - ry * 0.1], [cx - rx * 0.5, cy - ry * 0.55], [cx - rx * 0.1, cy - ry * 0.75]], 1.4, 0.8, '#ffffff');
    P.dEll(cx + rx * 0.45, cy + ry * 0.5, 5, 3.4, '#727e94', -0.5); P.dEll(cx + rx * 0.43, cy + ry * 0.47, 3.4, 2.2, '#aeb8c8', -0.5);       // Beule
    for (const p of [[[cx - rx * 0.6, cy + ry * 0.4], [cx - rx * 0.3, cy + ry * 0.62]], [[cx + rx * 0.2, cy - ry * 0.5], [cx + rx * 0.5, cy - ry * 0.3]]]) { P.dStroke(p, 0.45, 0.35, '#626e86'); P.dStroke(p.map(q => [q[0] + 0.6, q[1] + 0.6]), 0.35, 0.3, '#ffffff'); }
    P.dEll(cx - rx * 0.55, cy + ry * 0.62, 2.2, 1.5, '#9a5a2e');
  });
  P.begin(tin, { round: 3 }).ell(cx, cy, rx + 1, ry + 1).ell(cx, cy, rx - 3, ry - 3, 0, true).end();     // Bördelrand
  P.begin(tin, { round: 3 }).ell(cx + 2, cy - 1, 7, 5.4, 0.3).ell(cx + 2.2, cy - 1.2, 3.6, 2.6, 0.3, true).end();   // Lasche
  P.begin(tinD, { round: 2, noShadow: true }).ell(cx - 3, cy + 1, 2.4, 2.2).end();
  return id;
}
module.exports = {
  size: 160,
  front(P, kind) {
    const tin = P.mat(TIN, { line: '#141824', gloss: true, soft: 0.6 }), tinD = P.mat(TIND, { line: '#10141e', gloss: true, soft: 0.6 }), label = P.mat(LABEL, { line: '#3a0c0c', soft: 0.5 });
    const grip = P.mat(GRIP, { line: '#2a060c', gloss: true }), gold = P.mat(GOLD, { line: '#4a2a08', gloss: true });
    // Schwert: Dosenöffner (Hebelöffner) – Klinge mit Haken, roter Griff; erhoben in der fernen Hand
    // ferner Arm (Dosensegment)
    can(P, tinD, tinD, 120, 7, 80, 92, 2.6, []);
    const sw = P.begin(tin, { round: 4 }).poly([[119, 92], [130, 92], [130, 34], [134, 26], [140, 20], [148, 20], [152, 26], [150, 34], [146, 30], [142, 30], [138, 36], [136, 44], [131, 48], [129, 92]])
      .poly([[119, 92], [121, 30], [125, 24], [130, 24], [130, 92]]).end();
    P.onPiece(sw, () => {
      P.dStroke([[121.6, 88], [122.6, 32], [126, 26.5]], 0.6, 0.4, '#ffffff'); P.dStroke([[128, 88], [128, 36]], 0.45, 0.35, '#727e94');
      P.dPoly([[123, 40], [127, 40], [127, 50], [123, 50]], '#1a1e2a'); P.dStroke([[123, 50.3], [127, 50.3]], 0.4, 0.4, '#f4f8fc');       // Hebelloch
      P.dStroke([[135, 26], [140, 22], [147, 22]], 0.5, 0.4, '#ffffff');
      for (const [x, y] of [[124, 70], [125, 78]]) P.dStroke([[x, y], [x + 3, y + 2]], 0.35, 0.3, '#727e94');
    });
    P.dPoly([[146, 30], [150, 34], [148, 37]], '#e8eef6');
    P.begin(gold, { round: 2 }).ell(124.5, 94, 9, 3).end();
    P.begin(grip, { round: 3 }).stroke([[124.5, 96], [124.5, 114]], 3.8, 3.6).end();
    for (const y of [100, 105, 110]) P.dStroke([[121, y], [128, y + 1.6]], 0.4, 0.4, '#7e1c22');
    P.begin(gold, { round: 2 }).ell(124.5, 117, 4.4, 3.4).end();
    P.begin(tinD, { round: 5 }).ell(124, 103, 7.5, 7).end();
    // Beine: je zwei Dosen
    for (const [x, near] of [[96, false], [62, true]]) {
      const m = near ? tin : tinD;
      can(P, m, tinD, x, 12, 116, 130, 3.6, [123]);
      can(P, m, tinD, x, 13, 132, 146, 4, [139]);
      P.begin(tinD, { round: 4 }).ell(x - 3, 150, 17, 5).end();
    }
    // Rumpf: grosse Dose mit Etikett-Wappenrock
    const cx = 80, rx = 32;
    const body = can(P, tin, tinD, cx, rx, 68, 112, 8, [74, 106]);
    const lab = P.begin(label, { round: 8 }).poly([...arc(cx, rx + 0.6, 80, 6.5), ...arc(cx, rx + 0.6, 100, 7).reverse()]).end();
    cyl(P, lab, cx - rx, cx + rx);
    P.onPiece(lab, () => {
      P.dStroke(arc(cx, rx, 84, 6.6), 0.9, 0.9, '#f2c640'); P.dStroke(arc(cx, rx, 100, 7), 0.9, 0.9, '#f2c640');
      // Wappen: zwei gekreuzte Dosenöffner auf Schild
      P.dPoly([[72, 86], [88, 86], [88, 94], [80, 100], [72, 94]], '#fff0d8'); P.dPoly([[74, 87.5], [86, 87.5], [86, 93.4], [80, 98], [74, 93.4]], '#c84434');
      P.dStroke([[75, 89], [85, 96]], 0.6, 0.6, '#fff0d8'); P.dStroke([[85, 89], [75, 96]], 0.6, 0.6, '#fff0d8');
    });
    P.onPiece(body, () => { P.dEll(104, 102, 4, 5, '#727e94', 0.3); P.dEll(103, 101, 2.6, 3.4, '#aeb8c8', 0.3); P.dStroke([[54, 72], [54, 108]], 1.2, 1.2, '#ffffff'); });
    // Schulterstücke: Deckel-Kuppeln
    for (const [x, m] of [[110, tinD], [50, tin]]) { const sp = P.begin(m, { round: 8 }).ell(x, 72, 13, 8).end(); P.onPiece(sp, () => { P.dEll(x, 72, 8, 4.6, '#929eb2'); P.dEll(x - 0.6, 71.4, 6.6, 3.6, '#dfe6ee'); }); }
    for (const [x, y] of [[44, 70], [56, 70], [104, 70], [116, 70]]) { P.dEll(x, y, 1.6, 1.4, '#465064'); P.px(x - 0.5, y - 0.5, '#ffffff'); }
    // Kopf: Dosenhelm mit Visier
    const head = can(P, tin, tinD, 78, 25, 24, 62, 7, [30, 58]);
    P.onPiece(head, () => { P.dStroke([[57, 28], [57, 60]], 1, 1, '#ffffff'); P.dEll(96, 34, 3, 4, '#727e94'); P.dEll(95.4, 33.4, 1.8, 2.6, '#aeb8c8'); });
    // Visierschlitz mit Augen
    P.dPoly([[56, 36], [100, 35], [100, 53], [56, 54]], '#1a1e2a'); P.dPoly([[57, 37], [99, 36], [99, 38], [57, 39]], '#0e1018');
    P.dStroke([[56, 54.6], [100, 53.6]], 0.6, 0.6, '#f4f8fc');
    if (kind === 'b') { P.eyeClosed(68, 44, 7, 6, { line: '#a8b4c8' }); P.eyeClosed(89, 43, 6, 6, { line: '#a8b4c8' }); }
    else if (kind === 'h') { P.eyeHurt(68, 45, 6, 6, { side: 1, line: '#e8eef6' }); P.eyeHurt(89, 44, 5, 6, { side: -1, line: '#e8eef6' }); }
    else {
      P.eye(68, 45, 7, 7, '#2a8ad8', { line: '#0a0c12', lookX: -0.5, iris: 0.8 }); P.eye(89, 44, 6, 7, '#2a8ad8', { line: '#0a0c12', lookX: -0.5, iris: 0.8 });
      P.dStroke([[60, 38.5], [69, 39.5], [75, 42]], 1.4, 1, '#0a0c12'); P.dStroke([[83, 41], [89, 38.5], [96, 38]], 1.3, 1, '#0a0c12');
    }
    // Atemschlitz / Mund
    if (kind === 'h') { P.dEll(78, 58.5, 5, 3, '#1a1e2a'); P.dEll(78, 59.5, 3, 1.4, '#e8607a'); P.dEll(108, 30, 3.2, 4.2, '#7ab8ff'); P.dEll(108, 27, 1.5, 1.5, '#e8f4ff'); P.dPoly([[105, 28], [108, 21], [111, 28]], '#7ab8ff'); }
    else { P.dStroke([[70, 58.4], [86, 57.8]], 1, 1, '#1a1e2a'); P.dStroke([[70, 59.8], [86, 59.2]], 0.4, 0.4, '#f4f8fc'); }
    // Helmzier: Aufreisslasche und rote Etikettfeder
    P.begin(label, { round: 5 }).poly([[82, 20], [92, 10], [106, 4], [118, 6], [110, 10], [116, 14], [104, 16], [96, 22]]).end();
    P.dStroke([[86, 18], [100, 9], [114, 7]], 0.5, 0.4, '#8e2a26');
    P.begin(tin, { round: 3 }).poly([[76, 22], [83, 21], [82, 14], [77, 15]]).end();
    P.begin(tin, { round: 3 }).ell(79, 8, 7, 7.5, 0.15).ell(79.3, 7.6, 3.4, 4, 0.15, true).end();
    // naher Arm verdeckt, Schild (Dosendeckel) vorn links
    shield(P, tin, tinD, 36, 108, 27, 30);
  },
  back(P) {
    const tin = P.mat(TIN, { line: '#141824', gloss: true, soft: 0.6 }), tinD = P.mat(TIND, { line: '#10141e', gloss: true, soft: 0.6 }), label = P.mat(LABEL, { line: '#3a0c0c', soft: 0.5 });
    const grip = P.mat(GRIP, { line: '#2a060c', gloss: true }), gold = P.mat(GOLD, { line: '#4a2a08', gloss: true }), leath = P.mat(['#c8906a', '#9c6440', '#7a4a2c', '#56321c', '#381e10'], { line: '#24120a' });
    // Schwert rechts erhoben
    const sw = P.begin(tin, { round: 3 }).poly([[102, 76], [110, 76], [110, 28], [113, 22], [118, 17], [124, 17], [127, 22], [125, 28], [122, 25], [119, 25], [116, 30], [114, 36], [110, 40], [110, 76]])
      .poly([[102, 76], [103, 24], [106, 19], [110, 19], [110, 76]]).end();
    P.onPiece(sw, () => { P.dStroke([[104, 72], [104.6, 26]], 0.45, 0.35, '#ffffff'); P.dPoly([[105, 32], [108, 32], [108, 40], [105, 40]], '#1a1e2a'); });
    P.begin(gold, { round: 2 }).ell(106, 78, 7, 2.6).end();
    P.begin(grip, { round: 3 }).stroke([[106, 80], [106, 94]], 3.2, 3).end();
    P.begin(gold, { round: 2 }).ell(106, 96, 3.6, 2.8).end();
    for (const [x, near] of [[48, true], [80, true]]) { can(P, tin, tinD, x, 10, 96, 108, 3, [102]); can(P, tin, tinD, x, 11, 110, 120, 3.2, []); P.begin(tinD, { round: 3 }).ell(x, 123, 13, 3.4).end(); }
    can(P, tinD, tinD, 100, 6, 64, 74, 2.2, []); P.begin(tinD, { round: 4 }).ell(105, 84, 6.5, 6).end();
    const cx = 64, rx = 28;
    can(P, tin, tinD, cx, rx, 56, 94, 7, [61, 89]);
    const lab = P.begin(label, { round: 7 }).poly([...arc(cx, rx + 0.5, 66, 5.5), ...arc(cx, rx + 0.5, 84, 6).reverse()]).end();
    cyl(P, lab, cx - rx, cx + rx);
    P.onPiece(lab, () => { P.dPoly([[54, 71], [74, 71], [74, 83], [54, 83]], '#fff6ea'); for (let i = 0; i < 13; i++) { if ([2, 5, 9].includes(i)) continue; const x = 56 + i * 1.4; P.dStroke([[x, 73], [x, 81]], i % 3 ? 0.3 : 0.5, i % 3 ? 0.3 : 0.5, '#2a1a1a'); } });
    for (const [x, m] of [[92, tinD], [36, tin]]) { const sp = P.begin(m, { round: 6 }).ell(x, 60, 11, 6.5).end(); P.onPiece(sp, () => { P.dEll(x, 60, 7, 3.8, '#929eb2'); P.dEll(x - 0.5, 59.5, 5.6, 3, '#dfe6ee'); }); }
    const head = can(P, tin, tinD, 64, 21, 22, 52, 6, [28, 48]);
    P.onPiece(head, () => P.dStroke([[47, 26], [47, 50]], 0.9, 0.9, '#ffffff'));
    P.begin(label, { round: 4 }).poly([[60, 16], [52, 8], [42, 4], [34, 6], [40, 10], [36, 14], [46, 14], [54, 20]]).end();
    P.begin(tin, { round: 2 }).poly([[61, 20], [67, 19], [66, 13], [62, 14]]).end();
    P.begin(tin, { round: 3 }).ell(64, 8, 6, 6.4).ell(64.2, 7.6, 2.8, 3.4, 0, true).end();
    // Schild links von hinten: Rückseite des Deckels mit Lederriemen
    const sh = P.begin(tinD, { round: 8 }).ell(24, 86, 21, 24).end();
    P.onPiece(sh, () => { for (const k of [0.8, 0.55]) { P.dEll(24, 86, 21 * k, 24 * k, '#626e86'); P.dEll(24.5, 86.5, 21 * k - 1.2, 24 * k - 1.2, '#929eb2'); } });
    P.begin(tin, { round: 3 }).ell(24, 86, 22, 25).ell(24, 86, 19, 22, 0, true).end();
    P.begin(leath, { round: 2 }).stroke([[14, 78], [34, 94]], 2.6, 2.6).end();
    P.begin(tinD, { round: 4 }).ell(28, 88, 6, 5.5).end();
  }
};
