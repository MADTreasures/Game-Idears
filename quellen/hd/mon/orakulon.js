// ORAKULON (Nr. 85, Psycho/Glitzer): Wahrsager – Glaskugel-Kopf mit grossem Turban (Juwel, Feder), wissendem Lächeln,
// halb geschlossenen Augen; Sternenrobe mit Goldsaum, schwebende Handschuhhände, Tarotkarten und Glitzer.
'use strict';
const GLASS = ['#ffffff', '#e4dcff', '#b8a6f0', '#8676d6', '#5a4cac'];
const TURB = ['#b88ae8', '#8c5ad0', '#6a3aa8', '#4c2484', '#30125c'];
const ROBE = ['#a070e0', '#7848c0', '#5a2ea0', '#3e1a7a', '#260c52'];
const GOLD = ['#fff6c8', '#fadc78', '#e2b040', '#b07a24', '#764612'];
const GLOVE = ['#ffffff', '#fffaff', '#f0e6f6', '#c8b8da', '#9a88b4'];
const CARD = ['#fffdf4', '#fbf2dc', '#efe0bc', '#cbb48a', '#9a8460'];
function star(P, x, y, r, c) { const pts = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]); } P.dPoly(pts, c); }
function sparkle(P, x, y, r, c1, c2) {
  P.dPoly([[x, y - r], [x + r * 0.25, y - r * 0.25], [x + r, y], [x + r * 0.25, y + r * 0.25], [x, y + r], [x - r * 0.25, y + r * 0.25], [x - r, y], [x - r * 0.25, y - r * 0.25]], c1);
  P.dEll(x, y, Math.max(0.8, r * 0.22), Math.max(0.8, r * 0.22), c2);
}
// Tarotkarte (gedreht) mit Symbol: 's' Stern, 'm' Mond, 'e' Auge
function card(P, m, x, y, w, h, a, sym) {
  const c = Math.cos(a), s = Math.sin(a), pt = (u, v) => [x + u * c - v * s, y + u * s + v * c];
  const id = P.begin(m, { round: 2, shadow: 3 }).poly([pt(-w, -h), pt(w, -h), pt(w, h), pt(-w, h)]).end();
  P.onPiece(id, () => {
    P.dPoly([pt(-w + 1.6, -h + 1.6), pt(w - 1.6, -h + 1.6), pt(w - 1.6, h - 1.6), pt(-w + 1.6, h - 1.6)], '#5a2ea0');
    P.dPoly([pt(-w + 2.6, -h + 2.6), pt(w - 2.6, -h + 2.6), pt(w - 2.6, h - 2.6), pt(-w + 2.6, h - 2.6)], '#3e1a7a');
    const [cx, cy] = pt(0, 0);
    if (sym === 's') star(P, cx, cy, w * 0.6, '#fadc78');
    else if (sym === 'm') { P.dEll(cx, cy, w * 0.55, w * 0.55, '#fadc78'); P.dEll(cx + w * 0.25, cy - w * 0.15, w * 0.45, w * 0.45, '#3e1a7a'); }
    else { P.dEll(cx, cy, w * 0.6, w * 0.32, '#fadc78'); P.dEll(cx, cy, w * 0.22, w * 0.22, '#3e1a7a'); }
    for (const [u, v] of [[0, -h + 4], [0, h - 4]]) { const [px, py] = pt(u, v); P.dEll(px, py, 0.9, 0.9, '#fadc78'); }
  });
}
function glove(P, m, x, y, s, flip) {
  const f = flip ? -1 : 1;
  P.begin(m, { round: 6 * s }).ell(x, y, 8 * s, 7 * s).ell(x + f * 6 * s, y - 4 * s, 3 * s, 4.4 * s, f * 0.5).end();
  for (const k of [-1, 0, 1]) P.dStroke([[x - f * 2 * s + k * 2.6 * s, y + 2 * s], [x - f * 2 * s + k * 2.6 * s, y + 5.5 * s]], 0.4, 0.4, '#b4a2c8');
  P.begin(P.__cuff, { round: 3, noShadow: true }).ell(x - f * 7 * s, y + 3 * s, 3.4 * s, 5 * s, f * 0.3).end();
}
module.exports = {
  size: 160,
  front(P, kind) {
    const glass = P.mat(GLASS, { line: '#2a1658', gloss: true, soft: 0.55 }), turb = P.mat(TURB, { line: '#1c0838' }), robe = P.mat(ROBE, { line: '#16062e' });
    const gold = P.mat(GOLD, { line: '#4a2a08', gloss: true }), gloveM = P.mat(GLOVE, { line: '#3a2a58' }), cardM = P.mat(CARD, { line: '#3a2a18' });
    const gem = P.mat(['#ffe0f4', '#ff8acc', '#e03a96', '#a01a66', '#600a3a'], { line: '#3a0420', gloss: true }), feather = P.mat(['#ffffff', '#fff2fa', '#f8d4ec', '#d8a0cc', '#a870a4'], { line: '#4a1a48', soft: 0.5 });
    P.__cuff = gold;
    // Feder (hinter dem Turban)
    P.begin(feather, { round: 6 }).poly([[84, 20], [92, 8], [104, 2], [120, 2], [124, 6], [114, 12], [102, 22], [92, 28]]).end();
    for (let i = 0; i < 6; i++) P.dStroke([[94 + i * 4.4, 20 - i * 2.6], [98 + i * 4.6, 22 - i * 2.6]], 0.45, 0.3, '#d8a0cc');
    P.dStroke([[88, 24], [100, 12], [120, 4]], 0.6, 0.4, '#a870a4');
    // Robe: glockenförmig mit Bogensaum
    const rb = P.begin(robe, { round: 16 }).poly([[50, 94], [104, 94], [122, 124], [134, 146], [18, 146], [32, 124]])
      .ell(30, 146, 10, 6).ell(52, 148, 11, 6).ell(76, 149, 11, 6).ell(100, 148, 11, 6).ell(122, 146, 10, 6).end();
    P.onPiece(rb, () => {
      for (const [x, y, s] of [[44, 124, 3.4], [76, 132, 4], [108, 122, 3.4], [60, 112, 2.4], [94, 112, 2.4], [32, 140, 2.2], [120, 138, 2.2]]) star(P, x, y, s, '#fadc78');
      const hem = []; for (let x = 20; x <= 132; x += 2) hem.push([x, 146 + 3 * Math.abs(Math.sin((x - 20) / 23 * Math.PI))]);
      P.dStroke(hem, 1.4, 1.4, '#e2b040'); P.dStroke(hem.map(p => [p[0], p[1] - 1]), 0.5, 0.5, '#fff0a0');
      for (const [x0, x1] of [[60, 50], [92, 104], [46, 32], [106, 122]]) P.dStroke([[x0, 104], [x1, 144]], 0.8, 1.4, '#3e1a7a');
    });
    // Robenöffnung vorn mit heller Seide und Goldknöpfen
    const inner = P.begin(P.mat(['#fff4fc', '#f4dcf8', '#e2bef0', '#b890d4', '#8a64ac'], { line: '#3a1a5a' }), { round: 6 }).poly([[70, 100], [82, 100], [89, 147], [63, 147]]).end();
    P.dStroke([[70, 100], [63, 146]], 1.2, 1.4, '#e2b040'); P.dStroke([[82, 100], [89, 146]], 1.2, 1.4, '#e2b040');
    for (const y of [110, 122, 134]) { P.dEll(76, y, 2.4, 2.4, '#b07a24'); P.dEll(75.5, y - 0.5, 1.5, 1.5, '#fadc78'); }
    // goldener Kragen
    P.begin(gold, { round: 5 }).ell(76, 96, 30, 8).end();
    for (const x of [54, 66, 78, 90, 100]) P.dStroke([[x, 92], [x + 1, 101]], 0.4, 0.4, '#b07a24');
    // Kopf: Glaskugel
    const cx = 76, cy = 64, r = 34;
    const head = P.begin(glass, { round: 30 }).ell(cx, cy, r, r).end();
    P.onPiece(head, () => {
      for (let y = cy + 14; y < cy + r; y++) for (let x = cx - r; x < cx + r; x++) if (((x + y) & 1) && (y > cy + 22 || ((x >> 1) + y) % 3 === 0)) P.px(x, y, '#c0a4ec');
      for (const [x, y, s] of [[50, 80, 2.4], [102, 74, 2.8], [88, 90, 1.8]]) sparkle(P, x, y, s * 1.4, '#ffffff', '#ffffff');
      const arc = []; for (let a = 0.2; a < 1.4; a += 0.08) arc.push([cx + Math.cos(a) * (r - 4), cy + Math.sin(a) * (r - 4)]);
      P.dStroke(arc, 1.2, 1.2, '#f4e8ff');
    });
    // Gesicht: wissend, halb geschlossene Augen, schiefes Lächeln
    const L = '#200c40';
    P.dEll(50, 76, 6, 3.5, '#f4b0d8'); P.dEll(98, 74, 5, 3, '#f4b0d8');
    if (kind === 'b') { P.eyeClosed(60, 64, 8, 9, { line: L }); P.eyeClosed(92, 62, 7, 9, { line: L }); }
    else if (kind === 'h') { P.eyeHurt(60, 64, 7, 8, { side: 1, line: L }); P.eyeHurt(92, 62, 7, 8, { side: -1, line: L }); }
    else {
      P.eye(60, 66, 8, 9, '#b0308a', { line: L, lookX: -0.5, lookY: 0.4 }); P.eye(92, 64, 7, 9, '#b0308a', { line: L, lookX: -0.5, lookY: 0.4 });
      // schwere, violett geschminkte Oberlider (wissender Blick)
      P.dPoly([[50, 62], [52, 56], [60, 54], [69, 56], [71, 62]], '#7a3ab8'); P.dPoly([[53, 58], [60, 56], [67, 58], [64, 59], [56, 59]], '#a464d8'); P.dStroke([[50, 63], [60, 61.5], [70, 63]], 1.3, 1.1, L);
      P.dPoly([[82, 60], [84, 54], [92, 52], [100, 54], [102, 60]], '#7a3ab8'); P.dPoly([[85, 56], [92, 54], [99, 56], [96, 57], [88, 57]], '#a464d8'); P.dStroke([[83, 61], [92, 59.5], [101, 61]], 1.2, 1.2, L);
      P.dStroke([[49, 62], [46, 60]], 0.6, 0.5, L); P.dStroke([[100, 60], [103, 58]], 0.6, 0.5, L);
    }
    P.dStroke([[52, 52], [62, 50], [70, 52]], 0.9, 0.7, L); P.dStroke([[85, 49], [93, 47], [100, 49]], 0.9, 0.7, L);
    if (kind === 'h') { P.dEll(74, 86, 6, 5, L); P.dEll(74, 88, 3.6, 2.2, '#e8708a'); P.dEll(116, 70, 3.5, 4.5, '#7ab8ff'); P.dEll(116, 67, 1.6, 1.6, '#e8f4ff'); P.dPoly([[113, 68], [116, 61], [119, 68]], '#7ab8ff'); }
    else { P.dStroke([[64, 84], [72, 87], [82, 85], [88, 80]], 1, 1, L); P.dStroke([[88, 80], [90, 79]], 0.7, 0.6, L); }
    // Glanz auf der Kugel
    const arc = []; for (let a = 3.5; a < 4.45; a += 0.06) arc.push([cx + Math.cos(a) * (r - 5), cy + Math.sin(a) * (r - 5)]);
    P.dStroke(arc, 2.2, 1, '#ffffff'); P.dEll(cx - r * 0.55, cy - r * 0.05, 1.8, 1.8, '#ffffff');
    // Turban: gewickelte Stoffbahnen, Goldband, Juwel
    const tb = P.begin(turb, { round: 14 }).ell(76, 34, 40, 20).ell(76, 22, 30, 16).ell(78, 12, 16, 9).end();
    P.onPiece(tb, () => {
      for (const p of [[[40, 36], [60, 20], [84, 12]], [[44, 44], [70, 28], [100, 18]], [[56, 50], [86, 34], [110, 30]], [[80, 50], [104, 40], [114, 40]]]) { P.dStroke(p, 1, 0.6, '#4c2484'); P.dStroke(p.map(q => [q[0] - 1, q[1] - 1.4]), 0.6, 0.4, '#a678e0'); }
      for (const [x, y, s] of [[50, 28, 2.4], [96, 22, 2.4], [104, 42, 2]]) star(P, x, y, s, '#fadc78');
    });
    P.begin(gold, { round: 3, noShadow: true }).ell(68, 42, 9, 8).end();
    P.begin(gem, { round: 5 }).ell(68, 42, 6, 6.5).end();
    P.dEll(66, 39.5, 1.6, 2, '#ffffff');
    P.begin(gem, { round: 2, noShadow: true }).ell(68, 53, 2.6, 3.4).end();
    // schwebende Hände mit Karten
    card(P, cardM, 18, 64, 8, 12, -0.35, 's');
    card(P, cardM, 30, 60, 8, 12, -0.05, 'e');
    glove(P, gloveM, 26, 80, 1.1, false);
    card(P, cardM, 140, 108, 8, 12, 0.3, 'm');
    glove(P, gloveM, 128, 96, 1.1, true);
    // Glitzer
    for (const [x, y, s] of [[14, 22, 6], [144, 30, 4.5], [10, 114, 4], [150, 74, 3.5], [136, 140, 3.5]]) sparkle(P, x, y, s, '#d8a8f0', '#ffffff');
  },
  back(P) {
    const glass = P.mat(GLASS, { line: '#2a1658', gloss: true, soft: 0.55 }), turb = P.mat(TURB, { line: '#1c0838' }), robe = P.mat(ROBE, { line: '#16062e' });
    const gold = P.mat(GOLD, { line: '#4a2a08', gloss: true }), gloveM = P.mat(GLOVE, { line: '#3a2a58' }), feather = P.mat(['#ffffff', '#fff2fa', '#f8d4ec', '#d8a0cc', '#a870a4'], { line: '#4a1a48', soft: 0.5 });
    P.__cuff = gold;
    P.begin(feather, { round: 5 }).poly([[68, 12], [74, 5], [84, 2], [96, 2], [98, 5], [90, 9], [80, 16], [72, 20]]).end();
    P.dStroke([[70, 16], [80, 8], [96, 3.5]], 0.5, 0.35, '#a870a4');
    const rb = P.begin(robe, { round: 14 }).poly([[40, 76], [88, 76], [104, 98], [114, 116], [14, 116], [24, 98]])
      .ell(24, 116, 9, 5).ell(44, 118, 10, 5).ell(64, 119, 10, 5).ell(84, 118, 10, 5).ell(104, 116, 9, 5).end();
    P.onPiece(rb, () => {
      star(P, 64, 102, 8, '#e2b040'); star(P, 64, 102, 5, '#fff0a0');
      for (const [x, y, s] of [[36, 104, 2.6], [92, 104, 2.6], [48, 90, 2], [80, 90, 2]]) star(P, x, y, s, '#fadc78');
      for (const [x0, x1] of [[46, 36], [82, 92], [56, 52], [72, 76]]) P.dStroke([[x0, 84], [x1, 116]], 0.6, 1, '#3e1a7a');
      const hem = []; for (let x = 16; x <= 112; x += 2) hem.push([x, 116 + 2.5 * Math.abs(Math.sin((x - 16) / 20 * Math.PI))]);
      P.dStroke(hem, 1.2, 1.2, '#e2b040');
    });
    P.begin(gold, { round: 4 }).ell(64, 78, 25, 6).end();
    const cx = 64, cy = 52, r = 28;
    const head = P.begin(glass, { round: 24 }).ell(cx, cy, r, r).end();
    P.onPiece(head, () => { for (let y = cy + 12; y < cy + r; y++) for (let x = cx - r; x < cx + r; x++) if (((x + y) & 1) && (y > cy + 18 || ((x >> 1) + y) % 3 === 0)) P.px(x, y, '#c0a4ec'); sparkle(P, 80, 62, 3, '#ffffff', '#ffffff'); });
    const arc = []; for (let a = 3.5; a < 4.45; a += 0.06) arc.push([cx + Math.cos(a) * (r - 4), cy + Math.sin(a) * (r - 4)]);
    P.dStroke(arc, 1.8, 0.9, '#ffffff');
    const tb = P.begin(turb, { round: 12 }).ell(64, 28, 33, 16).ell(64, 18, 25, 13).ell(64, 10, 13, 7).end();
    P.onPiece(tb, () => { for (const p of [[[34, 30], [54, 16], [76, 10]], [[40, 38], [64, 24], [92, 18]], [[60, 42], [84, 32], [96, 34]]]) { P.dStroke(p, 0.9, 0.5, '#4c2484'); P.dStroke(p.map(q => [q[0] - 0.8, q[1] - 1]), 0.5, 0.3, '#a678e0'); } });
    // Turbanende hängt hinten herab
    P.begin(turb, { round: 5 }).poly([[60, 36], [70, 36], [74, 52], [72, 66], [64, 70], [62, 54]]).end();
    P.begin(gold, { round: 3 }).ell(65, 37, 5, 4).end();
    glove(P, gloveM, 16, 82, 0.9, false); glove(P, gloveM, 112, 82, 0.9, true);
    for (const [x, y, s] of [[12, 30, 4], [116, 26, 3.5], [118, 108, 3]]) sparkle(P, x, y, s, '#d8a8f0', '#ffffff');
  }
};
