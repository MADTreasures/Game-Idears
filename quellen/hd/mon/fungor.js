// FUNGOR (Nr. 56, Pflanze/Gift): Pilzriese – riesiger, breiter Fliegenpilzhut mit Tupfen und Lamellen, kantiger Stielkörper
// mit strengem Gesicht und buschigem Moosschnurrbart, bemooste Arme, Manschette, schwere Füsse; unter dem Hut schläft
// eine Schnecke, vom Hutrand tropft es, violette Sporen.
'use strict';
const CAP = ['#ff9c86', '#e65e4c', '#c84a3e', '#8e2a2c', '#5a1620'], STEM = ['#fff8ec', '#f6e6cc', '#e4cca8', '#b89a76', '#8a6c52'];
const GILL = ['#f4dcc0', '#e0c09c', '#c8a07c', '#9a7656', '#6a4e38'], FOOT = ['#c8946c', '#a06c46', '#7a4e32', '#583420', '#3a2014'];
const MOSS = ['#c8e88a', '#8ec85a', '#62a03e', '#3e742c', '#24481e'], SPORE = ['#f0d8ff', '#c89af0', '#9a5ad0', '#6c3aa0', '#442070'];
const SHELLC = ['#fff0c0', '#f0c870', '#d09a44', '#9a6a2a', '#64421a'], SNAIL = ['#e8f0d8', '#c4d4b0', '#a0b48e', '#76886a', '#50604a'];
const DROP = ['#ffffff', '#d8f2ff', '#8ccaf0', '#4a90cc', '#28609e'];
const L = '#2a140c';
function spots(P, list) { for (const [x, y, rx, ry, a] of list) { P.dEll(x + 0.8, y + 1, rx, ry, '#c89a88', a); P.dEll(x, y, rx, ry, '#fff2e4', a); P.dEll(x - rx * 0.3, y - ry * 0.3, rx * 0.35, ry * 0.3, '#ffffff', a); } }
function spores(P, m, list) { for (const [x, y, r] of list) { P.begin(m, { round: r, noShadow: true }).ell(x, y, r, r).end(); P.px(x - r * 0.4, y - r * 0.4, '#ffffff'); } }
// Moospolster: Büschel aus kleinen Kugeln (dunkel, mittel, hell)
function moss(P, id, list) {
  P.onPiece(id, () => {
    for (const [x, y, rx, ry] of list) {
      const b = []; for (let i = 0; i < 7; i++) b.push([x + Math.cos(i * 2.4) * rx * (i ? 0.65 : 0), y + Math.sin(i * 2.4) * ry * (i ? 0.5 : 0), ry * (i ? 0.62 : 0.8)]);
      for (const [bx, by, r] of b) P.dEll(bx + 0.6, by + 1, r + 0.6, r + 0.4, '#24481e');
      for (const [bx, by, r] of b) P.dEll(bx, by, r, r * 0.9, '#3e742c');
      for (const [bx, by, r] of b) P.dEll(bx - r * 0.2, by - r * 0.25, r * 0.65, r * 0.55, '#62a03e');
      for (const [bx, by, r] of b) P.px(bx - r * 0.35, by - r * 0.4, '#a8dc6e');
    }
  });
}
function drop(P, m, x, y, s) { P.begin(m, { round: 3 * s, noShadow: true }).ell(x, y + 2 * s, 3 * s, 3.2 * s).poly([[x - 2.4 * s, y + 0.6 * s], [x, y - 4 * s], [x + 2.4 * s, y + 0.6 * s]]).end(); P.px(x - 1 * s, y + 1 * s, '#ffffff'); }
function snail(P, sh, sn, x, y, k, sleeping) {
  P.begin(sn, { round: 3 * k }).stroke([[x - 9 * k, y + 3 * k], [x + 8 * k, y + 3 * k]], 3 * k, 2.4 * k).ell(x - 10 * k, y, 3.6 * k, 3.4 * k).end();
  P.begin(sn, { round: 1.5 * k, noShadow: true }).stroke([[x - 11 * k, y - 2 * k], [x - 13 * k, y - 7 * k]], 0.9 * k, 0.8 * k).stroke([[x - 9 * k, y - 2 * k], [x - 9 * k, y - 7.5 * k]], 0.9 * k, 0.8 * k).end();
  const s = P.begin(sh, { round: 6 * k }).ell(x + 1 * k, y - 3 * k, 7 * k, 6.5 * k).end();
  const sp = []; for (let a = 0; a < 9; a += 0.3) { const r = 0.6 * k + a * 0.62 * k; sp.push([x + 1 * k + Math.cos(a) * r, y - 3 * k + Math.sin(a) * r * 0.95]); }
  P.onPiece(s, () => P.dStroke(sp, 0.5, 0.6, '#9a6a2a'));
  if (sleeping) P.dStroke([[x - 12 * k, y + 0.5 * k], [x - 10 * k, y + 0.5 * k]], 0.4, 0.4, '#3a4430');
}
// kleines "z" (Schlaf)
function zz(P, x, y, s, c) { P.dStroke([[x, y], [x + s, y], [x, y + s], [x + s, y + s]], 0.45, 0.45, c); }
module.exports = {
  size: 160,
  front(P, kind) {
    const cap = P.mat(CAP, { line: '#34080e', soft: 0.6 }), stem = P.mat(STEM, { line: '#4a2e1c' }), gill = P.mat(GILL, { line: '#3a2414' }), foot = P.mat(FOOT, { line: '#24120a' });
    const spore = P.mat(SPORE, { line: '#2a1048', gloss: true }), mossM = P.mat(MOSS, { line: '#183410' }), sh = P.mat(SHELLC, { line: '#3a2208' }), sn = P.mat(SNAIL, { line: '#2a3424' }), dropM = P.mat(DROP, { line: '#163a6a', gloss: true });
    // ferner Arm (rechts, hängt)
    const armR = P.begin(stem, { round: 8 }).stroke([[114, 80], [128, 96], [132, 120]], 10, 8.5).end();
    P.begin(stem, { round: 7 }).ell(133, 126, 10, 9).end();
    moss(P, armR, [[126, 96, 5, 3.4], [131, 112, 4, 3]]);
    // Füsse
    P.begin(foot, { round: 8 }).ell(102, 146, 17, 9).end();
    // Körper: kantiger, mächtiger Stiel
    const body = P.begin(stem, { round: 20 }).poly([[44, 66], [116, 66], [120, 108], [116, 134], [44, 134], [40, 108]]).ell(80, 132, 38, 10).end();
    P.onPiece(body, () => { for (const p of [[[50, 112], [52, 126]], [[108, 110], [106, 126]], [[60, 118], [62, 130]], [[98, 116], [97, 128]]]) P.dStroke(p, 0.5, 0.4, '#d4b896'); });
    moss(P, body, [[110, 82, 5, 3]]);
    P.begin(foot, { round: 8 }).ell(60, 148, 18, 9).end();
    for (const x of [48, 55, 62]) P.dStroke([[x, 147], [x, 153]], 0.5, 0.5, '#3a2014');
    // Manschette: gewellter Ring unten am Stiel
    const ring = P.begin(stem, { round: 5 }).ell(80, 122, 42, 7);
    for (let i = 0; i < 8; i++) P.ell(46 + i * 9.7, 129 + (i % 2) * 1.5, 6, 4);
    const rg = P.end();
    P.onPiece(rg, () => { for (let i = 0; i < 8; i++) P.dStroke([[46 + i * 9.7, 124], [46 + i * 9.7, 131]], 0.4, 0.4, '#c8aa86'); });
    // Lamellen
    const gl = P.begin(gill, { round: 6 }).ell(80, 62, 70, 9).end();
    P.onPiece(gl, () => { for (let a = -1.48; a <= 1.48; a += 0.08) P.dStroke([[80 + Math.sin(a) * 30, 68], [80 + Math.sin(a) * 68, 58 + 3 * Math.cos(a)]], 0.4, 0.4, '#9a7656'); });
    // Hut: breit und schwer
    const hat = P.begin(cap, { round: 30 }).ell(80, 52, 76, 46).poly([[0, 56], [160, 56], [160, 120], [0, 120]], true).ell(80, 56, 76, 5).end();
    P.toneShift(hat, (x, y) => y > 55, 1);
    P.onPiece(hat, () => {
      spots(P, [[50, 22, 10, 6.5, -0.2], [86, 13, 11, 6, 0.05], [120, 24, 9, 6, 0.3], [28, 40, 7, 6.5, -0.5], [68, 36, 12, 7.5, 0], [106, 42, 10, 6.5, 0.1], [140, 42, 6, 6, 0.6], [16, 54, 4, 3, 0], [44, 50, 6, 4, 0], [86, 52, 5, 3, 0], [128, 54, 4, 2.6, 0]]);
      P.dStroke([[18, 36], [34, 20], [56, 10]], 1.8, 1, '#ffc0b0');
    });
    // naher Arm (links, hängt) mit Moos
    const armL = P.begin(stem, { round: 8 }).stroke([[46, 80], [32, 96], [28, 120]], 11, 9).end();
    P.begin(stem, { round: 7 }).ell(27, 126, 11, 10).end();
    moss(P, armL, [[36, 90, 6, 4], [29, 108, 5, 3.4]]);
    for (const p of [[[22, 128], [24, 132]], [[28, 130], [30, 134]]]) P.dStroke(p, 0.5, 0.5, '#b89a76');
    // Gesicht: streng, buschige Brauen, Moos-Schnurrbart
    P.onPiece(body, () => { P.dEll(54, 102, 5.5, 3, '#f0a898'); P.dEll(106, 100, 5, 3, '#f0a898'); });
    if (kind === 'b') { P.eyeClosed(64, 88, 7, 7, { line: L }); P.eyeClosed(96, 86, 6, 7, { line: L }); }
    else if (kind === 'h') { P.eyeHurt(64, 88, 6, 7, { side: 1, line: L }); P.eyeHurt(96, 86, 6, 7, { side: -1, line: L }); }
    else { P.eye(64, 88, 7, 8, '#4a7a2a', { line: L, lookX: -0.5 }); P.eye(96, 86, 6, 8, '#4a7a2a', { line: L, lookX: -0.5 }); }
    P.dStroke([[54, 78], [64, 79], [73, 82]], 2.6, 1.8, '#5a3a24'); P.dStroke([[88, 80], [96, 77], [105, 77]], 2.4, 1.7, '#5a3a24');
    if (kind === 'h') { P.dEll(80, 112, 6, 5, L); P.dEll(80, 113.5, 3.6, 2, '#e8607a'); }
    else P.dStroke([[72, 114], [80, 112], [88, 114]], 1, 1, L);
    const must = P.begin(mossM, { round: 4 }).poly([[80, 100], [70, 98], [60, 101], [54, 108], [60, 106], [66, 108], [74, 106], [80, 104], [86, 106], [94, 108], [100, 106], [106, 107], [100, 100], [90, 98]]).end();
    P.onPiece(must, () => { for (const x of [62, 68, 74, 86, 92, 98]) P.dStroke([[x, 101], [x - (x < 80 ? 2 : -2), 106]], 0.4, 0.4, '#3e742c'); });
    if (kind === 'h') { P.dEll(130, 76, 3.2, 4.2, '#7ab8ff'); P.dEll(130, 73, 1.5, 1.5, '#e8f4ff'); P.dPoly([[127, 74], [130, 67], [133, 74]], '#7ab8ff'); }
    // schlafende Schnecke auf der Schulter unter dem Hut
    snail(P, sh, sn, 126, 72, 1.25, true);
    zz(P, 140, 62, 4, '#4a5a7a'); zz(P, 146, 54, 3, '#4a5a7a');
    // Tropfen vom Hutrand, Sporen
    drop(P, dropM, 14, 66, 1); drop(P, dropM, 150, 72, 0.9); drop(P, dropM, 10, 84, 0.7);
    spores(P, spore, [[12, 104, 2.6], [8, 140, 2], [150, 100, 2.4], [148, 136, 2], [140, 152, 1.6]]);
  },
  back(P) {
    const cap = P.mat(CAP, { line: '#34080e', soft: 0.6 }), stem = P.mat(STEM, { line: '#4a2e1c' }), gill = P.mat(GILL, { line: '#3a2414' }), foot = P.mat(FOOT, { line: '#24120a' });
    const spore = P.mat(SPORE, { line: '#2a1048', gloss: true }), sh = P.mat(SHELLC, { line: '#3a2208' }), sn = P.mat(SNAIL, { line: '#2a3424' });
    P.begin(foot, { round: 7 }).ell(44, 118, 15, 7).end(); P.begin(foot, { round: 7 }).ell(84, 118, 15, 7).end();
    const arms = [];
    for (const [pts, e] of [[[[32, 66], [20, 80], [16, 98]], [15, 103]], [[[96, 66], [108, 80], [112, 98]], [113, 103]]]) { arms.push(P.begin(stem, { round: 7 }).stroke(pts, 9, 7.5).end()); P.begin(stem, { round: 6 }).ell(e[0], e[1], 9, 8).end(); }
    const body = P.begin(stem, { round: 18 }).poly([[32, 54], [96, 54], [100, 88], [96, 108], [32, 108], [28, 88]]).ell(64, 106, 34, 8).end();
    moss(P, body, [[44, 80, 6, 3.4], [82, 90, 5, 3], [62, 70, 4, 2.4]]);
    for (const a of arms) moss(P, a, [[20, 78, 4, 2.6], [108, 78, 4, 2.6], [16, 92, 3.6, 2.4], [112, 92, 3.6, 2.4]]);
    P.begin(stem, { round: 4 }).ell(64, 98, 36, 6);
    for (let i = 0; i < 7; i++) P.ell(34 + i * 10, 104 + (i % 2) * 1.2, 5.4, 3.6);
    P.end();
    P.begin(gill, { round: 5 }).ell(64, 50, 58, 7).end();
    const hat = P.begin(cap, { round: 26 }).ell(64, 42, 62, 38).poly([[0, 46], [128, 46], [128, 100], [0, 100]], true).ell(64, 46, 62, 4).end();
    P.toneShift(hat, (x, y) => y > 45, 1);
    P.onPiece(hat, () => {
      spots(P, [[40, 18, 8, 5, -0.2], [70, 10, 9, 5, 0.05], [98, 20, 7, 5, 0.3], [22, 32, 6, 5, -0.5], [56, 30, 10, 6, 0], [86, 34, 8, 5, 0.1], [112, 34, 5, 5, 0.6], [36, 42, 5, 3, 0], [70, 42, 4, 2.6, 0]]);
      P.dStroke([[14, 30], [28, 16], [46, 8]], 1.4, 0.9, '#ffc0b0');
    });
    snail(P, sh, sn, 102, 56, 1, true);
    spores(P, spore, [[8, 70, 2.2], [120, 76, 2], [122, 108, 1.6], [6, 110, 1.6]]);
  }
};
