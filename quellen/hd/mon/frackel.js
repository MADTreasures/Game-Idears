// FRACKEL (Nr. 73, Eis/Wasser): Frackvogel – grosser, eleganter Pinguin im Frack mit weisser Hemdbrust, Knöpfen,
// roter Fliege, Monokel, zurückgekämmtem Schopf, wehendem Schal (wie Tapsi) und Schlittschuhkufen unter den Füssen.
'use strict';
const NAVY = ['#8494cc', '#4e5f9c', '#303f72', '#1f2a52', '#131a38'], SATIN = ['#9aa8dc', '#5a6cae', '#3a4a86', '#26325e', '#161e40'];
const WHITE = ['#ffffff', '#fbfcff', '#e8eef8', '#bcc8de', '#8c9aba'], ORANGE = ['#fff0b0', '#ffc860', '#f39a2c', '#c86a1c', '#8a4210'];
const SCARF = ['#ffb0a0', '#f2706a', '#d8434a', '#a42a3a', '#6e1a2a'], SCARF2 = '#fff1dc';
const STEEL = ['#ffffff', '#e4ecf4', '#b4c0d0', '#7a8698', '#4a5466'], GOLD = ['#fff6c8', '#fadc78', '#e4b444', '#b07a24', '#764612'];
// Band entlang einer Mittellinie (für den wehenden Schal): liefert Umriss und Querstreifen
function ribbon(pts, w0, w1) {
  const L = [], n = pts.length, left = [], right = [], cross = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = w0 + (w1 - w0) * i / (n - 1);
    const nx = -dy / l * w, ny = dx / l * w; left.push([pts[i][0] + nx, pts[i][1] + ny]); right.push([pts[i][0] - nx, pts[i][1] - ny]); const k = Math.max(0.3, (w - 1.6) / w); cross.push([[pts[i][0] + nx * k, pts[i][1] + ny * k], [pts[i][0] - nx * k, pts[i][1] - ny * k]]);
  }
  return { outline: left.concat(right.reverse()), cross };
}
function wavyScarf(P, scarf, pts, w0, w1, every) {
  const r = ribbon(pts, w0, w1), id = P.begin(scarf, { round: 5 }).poly(r.outline).end();
  P.onPiece(id, () => r.cross.forEach((c, i) => { if (i % every === 1) P.dStroke(c, 2.2, 2.2, SCARF2); }));
  const e = pts[pts.length - 1], q = pts[pts.length - 2], dx = e[0] - q[0], dy = e[1] - q[1], l = Math.hypot(dx, dy);
  for (let k = -1; k <= 1; k++) { const ox = -dy / l * w1 * 0.7 * k, oy = dx / l * w1 * 0.7 * k; P.begin(scarf, { round: 1, noShadow: true }).stroke([[e[0] + ox, e[1] + oy], [e[0] + ox + dx / l * 4, e[1] + oy + dy / l * 4]], 1, 0.8).end(); }
  return id;
}
module.exports = {
  size: 160,
  front(P, kind) {
    const navy = P.mat(NAVY, { line: '#070a18' }), navyD = P.mat(NAVY.map((c, i) => NAVY[Math.min(4, i + 1)]), { line: '#05070f' }), satin = P.mat(SATIN, { line: '#070a18', gloss: true });
    const white = P.mat(WHITE, { line: '#2a3456' }), orange = P.mat(ORANGE, { line: '#5a2608', gloss: true, soft: 0.5 }), scarf = P.mat(SCARF, { line: '#4a0e18' });
    const steel = P.mat(STEEL, { line: '#262c3a', gloss: true }), gold = P.mat(GOLD, { line: '#4a2a08', gloss: true });
    // wehender Schal hinter dem Kopf (nach rechts)
    wavyScarf(P, scarf, [[98, 66], [106, 62], [114, 60], [120, 62], [126, 64], [132, 62], [138, 56], [142, 52], [146, 50], [150, 52]], 7.5, 6, 2);
    // Frackschösse hinten rechts
    P.begin(navyD, { round: 6 }).poly([[98, 110], [114, 112], [126, 124], [136, 142], [138, 152], [128, 148], [122, 140], [116, 150], [106, 142], [100, 128]]).end();
    P.dStroke([[118, 126], [124, 146]], 0.6, 0.5, '#303f72');
    // ferner Flügel (rechts, am Rücken angelegt)
    P.begin(navyD, { round: 6 }).poly([[108, 74], [120, 86], [128, 104], [130, 120], [124, 124], [114, 108], [106, 90]]).end();
    // Füsse mit Schlittschuhkufen
    const skate = (x) => {
      P.begin(steel, { round: 2, noShadow: true }).poly([[x - 14, 151], [x + 12, 151], [x + 14, 153], [x + 12, 155], [x - 14, 155], [x - 17, 152]]).end();
      for (const dx of [-8, 6]) P.begin(steel, { round: 1, noShadow: true }).poly([[dx + x - 2, 146], [dx + x + 2, 146], [dx + x + 2, 151], [dx + x - 2, 151]]).end();
      P.begin(orange, { round: 4 }).ell(x, 142, 11, 5).ell(x - 9, 145, 5.5, 3.8).ell(x - 1, 146.5, 5.5, 3.8).ell(x + 7, 146, 5.5, 3.8).end();
      P.dStroke([[x - 5, 143], [x - 6, 147]], 0.5, 0.5, '#c86a1c'); P.dStroke([[x + 3, 143], [x + 3, 147]], 0.5, 0.5, '#c86a1c');
    };
    skate(100); skate(62);
    // Körper (Frack)
    const body = P.begin(navy).ell(80, 98, 40, 47).end();
    // Hemdbrust
    const shirt = P.begin(white, { round: 14 }).ell(74, 106, 25, 36).end();
    P.onPiece(shirt, () => { P.dStroke([[68, 80], [66, 136]], 0.5, 0.5, '#d4dcea'); P.dStroke([[82, 80], [84, 136]], 0.5, 0.5, '#d4dcea'); });
    // Revers (glänzender Satin)
    P.begin(satin, { round: 5 }).poly([[50, 68], [64, 72], [70, 84], [64, 110], [58, 128], [50, 112], [46, 90]]).end();
    P.begin(satin, { round: 5 }).poly([[100, 66], [88, 72], [82, 84], [88, 108], [94, 124], [102, 106], [106, 86]]).end();
    // Knöpfe
    for (const y of [92, 106, 120]) { P.dEll(75, y, 3, 3, '#141a30'); P.dEll(74.5, y - 0.8, 1.6, 1.4, '#4e5f9c'); P.px(74, y - 1.5, '#c8d4ff'); }
    // Uhrkette am Monokel (vom Auge zum Revers)
    // naher Flügel (links, elegant abgespreizt)
    P.begin(navy, { round: 7 }).poly([[48, 72], [38, 82], [28, 98], [20, 112], [18, 122], [24, 122], [34, 112], [46, 96], [54, 84]]).end();
    P.dStroke([[42, 84], [30, 104], [24, 116]], 0.6, 0.5, '#1f2a52');
    // Kopf
    const head = P.begin(navy).ell(76, 44, 32, 30).end();
    // zurückgekämmter Schopf
    P.begin(navy, { round: 5 }).poly([[78, 16], [88, 8], [102, 4], [116, 6], [108, 10], [120, 14], [106, 18], [112, 24], [98, 22], [90, 24]]).end();
    P.dStroke([[90, 14], [108, 8]], 0.5, 0.4, '#4e5f9c'); P.dStroke([[94, 18], [110, 16]], 0.5, 0.4, '#1f2a52');
    // weisse Gesichtsflecken
    const mask = P.begin(white, { round: 10 }).ell(62, 44, 14, 15).ell(90, 42, 13, 14).ell(74, 56, 19, 10).end();
    P.onPiece(mask, () => { P.dEll(54, 58, 5, 3, '#f8b4bc'); P.dEll(98, 56, 4.5, 2.8, '#f8b4bc'); });
    // Augen mit Brauen
    if (kind === 'b') { P.eyeClosed(62, 43, 8, 8, { line: '#0e1428' }); P.eyeClosed(90, 41, 7, 7, { line: '#0e1428' }); }
    else if (kind === 'h') { P.eyeHurt(62, 43, 7, 8, { side: 1, line: '#0e1428' }); P.eyeHurt(90, 41, 6, 7, { side: -1, line: '#0e1428' }); }
    else { P.eye(62, 43, 8, 9, '#2a3a7a', { line: '#0e1428', lookX: -0.5 }); P.eye(90, 41, 7, 8.5, '#2a3a7a', { line: '#0e1428', lookX: -0.5 }); }
    P.dStroke([[54, 30], [62, 28], [70, 31]], 0.9, 0.7, '#0e1428'); P.dStroke([[84, 28], [92, 26], [99, 29]], 0.9, 0.7, '#0e1428');
    // Monokel (goldener Ring am fernen Auge) mit Kette
    for (let a = 0; a < Math.PI * 2; a += 0.05) { P.px(90 + Math.cos(a) * 11, 41 + Math.sin(a) * 11.5, '#764612'); P.px(90 + Math.cos(a) * 10, 41 + Math.sin(a) * 10.5, a > 2.6 && a < 4.4 ? '#fff6c8' : '#e4b444'); }
    P.dStroke([[96, 51], [100, 60], [100, 68]], 0.5, 0.5, '#e4b444');
    // Schnabel
    if (kind === 'h') {
      P.begin(orange, { round: 3, noShadow: true }).poly([[48, 53], [64, 49], [74, 53], [62, 57]]).end();
      P.dEll(64, 61, 6, 4, '#3a1410'); P.dEll(64, 62, 3.6, 2, '#e86a7a');
      P.begin(orange, { round: 2, noShadow: true }).poly([[54, 66], [64, 64], [72, 66], [62, 69]]).end();
    } else {
      P.begin(orange, { round: 3, noShadow: true }).poly([[46, 56], [62, 49], [74, 53], [62, 61]]).end();
      P.dStroke([[50, 56], [66, 56]], 0.5, 0.5, '#c86a1c'); P.dEll(60, 52.5, 1.2, 0.8, '#8a4210');
    }
    // Schal um den Hals und rote Fliege
    const band = P.begin(scarf, { round: 6 }).stroke([[48, 66], [62, 72], [78, 74], [94, 72], [106, 64]], 5.5, 5.5).end();
    P.onPiece(band, () => { for (const x of [54, 70, 86, 102]) P.dPoly([[x - 3, 62], [x + 3, 62], [x + 5, 82], [x - 1, 82]], SCARF2); });
    P.begin(scarf, { round: 4 }).poly([[60, 73], [74, 79], [60, 88]]).poly([[92, 73], [78, 79], [92, 88]]).end();
    P.begin(scarf, { round: 3 }).ell(76, 80, 4.5, 4.5).end();
    P.dStroke([[64, 77], [70, 79]], 0.5, 0.5, '#a42a3a'); P.dStroke([[64, 84], [70, 81]], 0.5, 0.5, '#a42a3a'); P.dStroke([[88, 77], [82, 79]], 0.5, 0.5, '#a42a3a'); P.dStroke([[88, 84], [82, 81]], 0.5, 0.5, '#a42a3a');
    if (kind === 'h') { P.dEll(112, 30, 3, 4, '#7ab8ff'); P.dEll(112, 28, 1.5, 1.5, '#e8f4ff'); }
  },
  back(P) {
    const navy = P.mat(NAVY, { line: '#070a18' }), navyD = P.mat(NAVY.map((c, i) => NAVY[Math.min(4, i + 1)]), { line: '#05070f' }), satin = P.mat(SATIN, { line: '#070a18', gloss: true });
    const orange = P.mat(ORANGE, { line: '#5a2608', gloss: true, soft: 0.5 }), scarf = P.mat(SCARF, { line: '#4a0e18' }), steel = P.mat(STEEL, { line: '#262c3a', gloss: true });
    // wehendes Schalende nach links
    wavyScarf(P, scarf, [[46, 54], [40, 50], [34, 46], [28, 46], [22, 48], [16, 46], [12, 40], [9, 37], [6, 36]], 5, 4.2, 2);
    // Füsse mit Kufen
    for (const x of [44, 84]) {
      P.begin(steel, { round: 2, noShadow: true }).poly([[x - 12, 122], [x + 12, 122], [x + 13, 125], [x - 13, 125]]).end();
      P.begin(orange, { round: 3 }).ell(x, 118, 10, 4.5).end();
    }
    // Flügel
    P.begin(navyD, { round: 6 }).poly([[30, 60], [22, 74], [16, 92], [14, 104], [20, 104], [28, 90], [34, 74]]).end();
    P.begin(navyD, { round: 6 }).poly([[98, 60], [106, 74], [112, 92], [114, 104], [108, 104], [100, 90], [94, 74]]).end();
    // Rumpf mit Frack
    const body = P.begin(navy).ell(64, 80, 34, 38).end();
    // Frackschösse (geteilt in der Mitte)
    P.begin(navy, { round: 6 }).poly([[34, 92], [63, 96], [63, 112], [60, 124], [52, 114], [42, 106]]).end();
    P.begin(navy, { round: 6 }).poly([[94, 92], [65, 96], [65, 112], [68, 124], [76, 114], [86, 106]]).end();
    P.onPiece(body, () => { P.dStroke([[34, 90], [64, 94], [94, 90]], 0.6, 0.6, '#131a38'); P.dStroke([[64, 62], [64, 93]], 0.5, 0.5, '#1f2a52'); P.dStroke([[46, 58], [42, 74], [44, 90]], 0.5, 0.5, '#1f2a52'); P.dStroke([[82, 58], [86, 74], [84, 90]], 0.5, 0.5, '#1f2a52'); P.dStroke([[52, 62], [50, 74]], 0.6, 0.4, '#8494cc'); });
    for (const x of [56, 72]) { P.dEll(x, 92, 2.6, 2.6, '#c8a440'); P.dEll(x - 0.5, 91.5, 1.2, 1.2, '#fff6c8'); }
    // Kopf und Schopf
    P.begin(navy).ell(64, 36, 26, 24).end();
    P.begin(navy, { round: 3 }).stroke([[58, 18], [66, 10], [78, 4]], 4, 1.4).stroke([[64, 18], [74, 12], [88, 10]], 4, 1.4).stroke([[60, 20], [56, 10], [58, 2]], 3.2, 1.2).end();
    P.dStroke([[64, 14], [74, 8]], 0.4, 0.3, '#4e5f9c');
    // Schal mit Knoten im Nacken
    const band = P.begin(scarf, { round: 5 }).stroke([[40, 52], [52, 58], [64, 60], [76, 58], [88, 52]], 5, 5).end();
    P.onPiece(band, () => { for (const x of [46, 60, 74, 86]) P.dPoly([[x - 2.5, 48], [x + 2.5, 48], [x + 4, 66], [x - 1, 66]], SCARF2); });
    for (const [a, b] of [[[24, 72], [18, 94]], [[104, 72], [110, 94]]]) P.dStroke([a, b], 0.5, 0.4, '#303f72');
  }
};
