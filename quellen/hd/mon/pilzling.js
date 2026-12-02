// PILZLING (Nr. 55, Pflanze/Gift): Pilzkind – grosser roter Fliegenpilzhut mit cremeweissen Tupfen und Lamellen,
// rundlicher Stielkörper mit verschlafen-frechem Gesicht, Manschette, Ärmchen und braunen Füsschen; violette Sporen.
'use strict';
const CAP = ['#ffb4a0', '#f47a62', '#e04a3c', '#a82a2e', '#701822'], STEM = ['#fffaf0', '#fbefdc', '#f0dcbe', '#cfb08e', '#a2826a'];
const GILL = ['#f8e6cc', '#e8ccaa', '#d4b08a', '#a8845e', '#7a5a40'], FOOT = ['#d4a07a', '#b07a52', '#8a5a3a', '#663e26', '#44261a'];
const SPORE = ['#f0d8ff', '#c89af0', '#9a5ad0', '#6c3aa0', '#442070'];
const L = '#2a140c';
function spots(P, list) { for (const [x, y, rx, ry, a] of list) { P.dEll(x + 0.8, y + 1, rx, ry, '#d8b8a0', a); P.dEll(x, y, rx, ry, '#fff6ec', a); P.dEll(x - rx * 0.3, y - ry * 0.3, rx * 0.35, ry * 0.3, '#ffffff', a); } }
function spores(P, m, list) { for (const [x, y, r] of list) { P.begin(m, { round: r, noShadow: true }).ell(x, y, r, r).end(); P.px(x - r * 0.4, y - r * 0.4, '#ffffff'); } }
module.exports = {
  size: 160,
  front(P, kind) {
    const cap = P.mat(CAP, { line: '#3a0a10', soft: 0.6 }), stem = P.mat(STEM, { line: '#4a2e1c' }), gill = P.mat(GILL, { line: '#3a2414' }), foot = P.mat(FOOT, { line: '#24120a' }), spore = P.mat(SPORE, { line: '#2a1048', gloss: true });
    // Füsschen
    P.begin(foot, { round: 7 }).ell(98, 146, 14, 8).end();
    // ferner Arm (rechts, ausgestreckt)
    P.begin(stem, { round: 5 }).stroke([[104, 108], [118, 104], [128, 96]], 6, 5).end();
    P.begin(stem, { round: 5 }).ell(131, 93, 7, 6.5).end();
    // Stielkörper
    const body = P.begin(stem, { round: 22 }).ell(76, 112, 33, 34).end();
    P.onPiece(body, () => { for (const p of [[[52, 124], [56, 136]], [[100, 120], [98, 134]], [[64, 132], [66, 142]], [[90, 132], [88, 142]]]) P.dStroke(p, 0.5, 0.4, '#dcc4a2'); });
    P.begin(foot, { round: 7 }).ell(60, 148, 15, 8).end();
    for (const x of [50, 56, 62]) P.dStroke([[x, 147], [x, 152]], 0.5, 0.5, '#4a2a18');
    // Manschette (Ring am Stiel) mit Wellenrand
    const ring = P.begin(stem, { round: 4 }).ell(76, 82, 26, 5).ell(56, 86, 5, 3.4).ell(66, 88, 5, 3.4).ell(76, 89, 5, 3.4).ell(86, 88, 5, 3.4).ell(96, 86, 5, 3.4).end();
    // Lamellen (Unterseite des Huts)
    const gl = P.begin(gill, { round: 6 }).ell(78, 70, 60, 10).end();
    P.onPiece(gl, () => { for (let a = -1.45; a <= 1.45; a += 0.1) P.dStroke([[78 + Math.sin(a) * 18, 76], [78 + Math.sin(a) * 58, 66 + 3 * Math.cos(a)]], 0.4, 0.4, '#a8845e'); });
    // Hut
    const hat = P.begin(cap, { round: 30 }).ell(78, 54, 66, 48).poly([[0, 64], [160, 64], [160, 120], [0, 120]], true).ell(78, 64, 66, 5).end();
    P.toneShift(hat, (x, y) => y > 63, 1);
    P.onPiece(hat, () => {
      spots(P, [[54, 24, 8, 6, -0.2], [86, 16, 9, 6, 0.1], [112, 28, 7, 5.5, 0.3], [36, 42, 6, 7, -0.5], [70, 40, 10, 7, 0], [102, 48, 8, 6, 0.1], [128, 50, 5, 6, 0.6], [24, 58, 4, 3.5, 0], [50, 56, 6, 4, 0], [134, 36, 3.5, 3, 0], [84, 58, 3.5, 2.5, 0], [118, 62, 3, 2, 0]]);
      P.dStroke([[28, 38], [42, 22], [60, 12]], 1.6, 1, '#ffd0c0');
    });
    // naher Arm (links, winkt)
    P.begin(stem, { round: 5 }).stroke([[52, 110], [38, 102], [30, 90]], 6.5, 5).end();
    P.begin(stem, { round: 5 }).ell(28, 85, 7.5, 7).end();
    P.dStroke([[24, 82], [26, 79]], 0.5, 0.5, '#cfb08e');
    // Gesicht (verschlafen-frech)
    P.onPiece(body, () => { P.dEll(52, 120, 6, 3.4, '#f8a8a0'); P.dEll(100, 118, 5, 3, '#f8a8a0'); });
    if (kind === 'b') { P.eyeClosed(62, 108, 8, 9, { line: L }); P.eyeClosed(90, 106, 7, 9, { line: L }); }
    else if (kind === 'h') { P.eyeHurt(62, 108, 7, 8, { side: 1, line: L }); P.eyeHurt(90, 106, 7, 8, { side: -1, line: L }); }
    else {
      P.eye(62, 108, 8, 10, '#7a3a2a', { line: L, lookX: -0.5 }); P.eye(90, 106, 7, 10, '#7a3a2a', { line: L, lookX: -0.5 });
      P.dPoly([[82, 95], [98, 95], [98, 101], [82, 102]], '#f6e6cc'); P.dStroke([[82, 102], [90, 100.6], [98, 101.4]], 1.1, 1, L);   // halb geschlossenes Lid rechts
    }
    if (kind === 'h') { P.dEll(76, 126, 6, 5, L); P.dEll(76, 128, 3.6, 2.2, '#e8607a'); P.dEll(116, 96, 3.2, 4.2, '#7ab8ff'); P.dEll(116, 93, 1.5, 1.5, '#e8f4ff'); P.dPoly([[113, 94], [116, 87], [119, 94]], '#7ab8ff'); }
    else { P.dStroke([[68, 124], [76, 126], [86, 122]], 1, 1, L); P.dStroke([[86, 122], [88, 120]], 0.7, 0.6, L); }
    // Sporenwölkchen und Sporen
    spores(P, spore, [[18, 116, 3], [10, 130, 2.2], [144, 82, 3], [152, 96, 2.2], [138, 126, 2.4], [22, 142, 1.8], [150, 114, 1.8], [10, 92, 2.2], [146, 70, 1.6]]);
    for (const [x, y] of [[6, 110], [152, 130]]) { P.dStroke([[x - 2.5, y], [x + 2.5, y]], 0.4, 0.4, '#c89af0'); P.dStroke([[x, y - 2.5], [x, y + 2.5]], 0.4, 0.4, '#c89af0'); }
  },
  back(P) {
    const cap = P.mat(CAP, { line: '#3a0a10', soft: 0.6 }), stem = P.mat(STEM, { line: '#4a2e1c' }), gill = P.mat(GILL, { line: '#3a2414' }), foot = P.mat(FOOT, { line: '#24120a' }), spore = P.mat(SPORE, { line: '#2a1048', gloss: true });
    P.begin(foot, { round: 6 }).ell(48, 118, 12, 6).end(); P.begin(foot, { round: 6 }).ell(80, 118, 12, 6).end();
    for (const [pts, e] of [[[[40, 86], [26, 80], [18, 70]], [16, 66]], [[[88, 86], [102, 80], [110, 70]], [112, 66]]]) { P.begin(stem, { round: 4 }).stroke(pts, 5.4, 4.4).end(); P.begin(stem, { round: 4 }).ell(e[0], e[1], 6, 5.6).end(); }
    const body = P.begin(stem, { round: 18 }).ell(64, 90, 28, 28).end();
    P.onPiece(body, () => { for (const p of [[[54, 98], [56, 110]], [[74, 96], [76, 110]], [[64, 104], [64, 114]]]) P.dStroke(p, 0.5, 0.4, '#dcc4a2'); });
    P.begin(stem, { round: 4 }).ell(64, 70, 26, 6).ell(44, 75, 5, 3.4).ell(54, 77, 5, 3.4).ell(64, 78, 5, 3.4).ell(74, 77, 5, 3.4).ell(84, 75, 5, 3.4).end();
    P.begin(gill, { round: 5 }).ell(64, 60, 50, 8).end();
    const hat = P.begin(cap, { round: 26 }).ell(64, 50, 58, 44).poly([[0, 60], [128, 60], [128, 100], [0, 100]], true).ell(64, 60, 58, 5).end();
    P.toneShift(hat, (x, y) => y > 60, 1);
    P.onPiece(hat, () => {
      spots(P, [[44, 22, 7, 5, -0.2], [74, 16, 8, 5.5, 0.1], [98, 30, 6, 5, 0.3], [28, 40, 5, 6, -0.5], [60, 36, 9, 6, 0], [88, 46, 7, 5, 0.1], [110, 50, 4, 5, 0.6], [40, 52, 5, 3.5, 0], [64, 54, 4, 3, 0]]);
      P.dStroke([[22, 36], [34, 22], [50, 12]], 1.4, 0.9, '#ffd0c0');
    });
    spores(P, spore, [[10, 90, 2.6], [118, 84, 2.4], [116, 104, 2], [12, 108, 1.8]]);
  }
};
