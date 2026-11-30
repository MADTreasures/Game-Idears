// SCHEROX neu: der Krabbenkönig (Entwicklung von Zwickel, Kampf/Wasser) – Krone auf dem Haupt, riesige erhobene Scheren,
// finsterer Blick. Ersetzt die Bilder aus art_mon3a.js / art_expr3.js (dieses Modul wird zuletzt geladen).
// Gleiches Format und derselbe Maler wie art_mon.js. Exportiert { sprites: { key: {w,h,px:[rows]} } }.
'use strict';
const { G, L, ell, poly, stroke, line, mark, patch, rect, put, at } = require('./art_mon.js')._tools;
const sprites = {};
function S(key, w, h, draw) { const g = G(w, h); draw(g); sprites[key] = { w, h, px: g.map(r => r.join('')) }; }
function A(key, rows) { const w = rows[0].length; rows.forEach((r, i) => { if (r.length !== w) throw new Error(key + ' Zeile ' + i + ': ' + r.length + ' statt ' + w); }); sprites[key] = { w, h: rows.length, px: rows.slice() }; }
const mx = (w, p) => [w - 1 - p[0], p[1]];

// Krone (von Hand gezeichnet): drei Zacken mit Kugeln, Stirnband mit Edelstein.
const CROWN = [
  '....3333....',
  '....3003....',
  '.3..3333..3.',
  '303.3113.303',
  '313.3113.313',
  '313331133313',
  '301111111113',
  '322222222223',
  '311130031113',
  '311130031123',
  '333333333333'
].map(r => r.replace(/\./g, ' '));
const CROWN_BACK = [
  '...3333...',
  '...3003...',
  '.3.3333.3.',
  '3033113303',
  '3133113313',
  '3011111113',
  '3222222223',
  '3111111123',
  '3333333333'
].map(r => r.replace(/\./g, ' '));

// Gesichtsausdruck: 'n' normal, 'b' blinzeln, 'h' getroffen
function face(g, kind) {
  for (const side of [0, 1]) {
    const m = p => side ? mx(40, p) : p, P = (x, y, c) => { const q = m([x, y]); put(g, q[0], q[1], c); };
    if (kind === 'n') {
      // Auge: weiss mit Pupille zur Mitte, darüber eine wuchtige, schräge Braue (böser Blick)
      [[12, 21], [13, 21], [14, 21], [15, 21], [12, 22], [13, 22], [14, 22], [15, 22], [13, 23], [14, 23]].forEach(p => P(p[0], p[1], '0'));
      [[14, 21], [15, 21], [14, 22], [15, 22]].forEach(p => P(p[0], p[1], '3'));
      P(14, 21, '0');
      [[10, 18], [11, 18], [10, 19], [11, 19], [12, 19], [13, 19], [12, 20], [13, 20], [14, 20], [15, 20], [16, 20], [16, 21], [11, 20], [11, 21], [11, 22], [12, 23], [13, 24], [14, 24], [15, 23], [16, 22]].forEach(p => P(p[0], p[1], '3'));
    } else if (kind === 'b') {
      [[10, 18], [11, 18], [10, 19], [11, 19], [12, 19], [13, 19], [12, 20], [13, 20], [14, 20], [15, 20], [16, 20]].forEach(p => P(p[0], p[1], '3'));
      [[11, 22], [12, 22], [13, 23], [14, 23], [15, 22], [16, 22]].forEach(p => P(p[0], p[1], '3'));            // geschlossenes Lid
    } else {
      [[11, 19], [12, 20], [13, 21], [14, 22], [13, 23], [12, 24], [11, 25], [15, 22]].forEach(p => P(p[0], p[1], '3'));    // ">" bzw. "<" zusammengekniffen
      [[12, 19], [13, 20], [14, 21], [13, 24], [12, 25]].forEach(p => P(p[0], p[1], '3'));
    }
  }
  if (kind === 'h') {       // Mund weit offen, Schweisstropfen
    patch(g, 16, 25, ['.333333.', '33222233', '32000023', '33222233', '.333333.'].map(r => r.replace(/\./g, ' ')));
    patch(g, 23, 1, [' 3 ', '303', '303', ' 3 ']);
  } else {                  // breites Maul mit Zähnen
    patch(g, 14, 26, ['3          3', '333333333333', ' 3030303030 ', '  33333333  ']);
  }
}

function front(kind) {
  return g => {
    // Beine: drei pro Seite, spitz zulaufend
    for (const side of [0, 1]) {
      const m = p => side ? mx(40, p) : p;
      L(g, t => stroke(t, [m([11, 29]), m([5, 30.5]), m([2, 36])], 1.7, 0.8, '2'), { hl: 0 });
      L(g, t => stroke(t, [m([12, 31]), m([8, 34]), m([6.5, 39])], 1.7, 0.8, '2'), { hl: 0 });
      L(g, t => stroke(t, [m([15, 32]), m([14, 35.5]), m([14.5, 39])], 1.6, 0.8, '2'), { hl: 0 });
    }
    // Scherenarme
    for (const side of [0, 1]) { const m = p => side ? mx(40, p) : p; L(g, t => stroke(t, [m([5.5, 16]), m([6, 21]), m([10, 25])], 2.4, 2.6, '2')); }
    // Panzer mit Stacheln am Rand
    L(g, t => {
      ell(t, 19.5, 24.5, 11.5, 7.2, '1');
      for (const side of [0, 1]) { const m = p => side ? mx(40, p) : p; poly(t, [m([8, 22]), m([6.5, 17.5]), m([10.5, 19.5])], '1'); poly(t, [m([10.5, 20]), m([10.5, 15.5]), m([13.5, 18.5])], '1'); poly(t, [m([8.5, 27]), m([5.2, 26]), m([8.5, 24])], '1'); }
    }, { sh: 2, hl: 1 });
    // Bauchplatte mit Segmenten
    L(g, t => ell(t, 19.5, 30.2, 6.2, 1.6, '0'), { ol: false, hl: 0, sh: 0, noShade: true });
    mark(g, 16, 29, 16, 31, '1'); mark(g, 19, 29, 19, 31, '1'); mark(g, 20, 29, 20, 31, '1'); mark(g, 23, 29, 23, 31, '1');
    // Scheren: grosser Finger mit Hakenspitze, kleiner Daumen, Zacken an der Aussenkante
    for (const side of [0, 1]) {
      const m = p => side ? mx(40, p) : p, P = (x, y, c) => { const q = m([x, y]); put(g, q[0], q[1], c); };
      L(g, t => {
        poly(t, [[1.5, 16], [0.5, 9], [2, 4.5], [5, 1.2], [9, 0.6], [11.6, 2.4], [8.6, 5], [9.2, 9], [9.8, 13.5], [8, 17.2], [4, 18]].map(m), '2');
        poly(t, [[0.8, 12], [-0.5, 10.5], [0.6, 9.4]].map(m), '2'); poly(t, [[1.4, 7], [0.2, 5], [2, 4.6]].map(m), '2');
      }, { sh: 2, hl: 2 });
      L(g, t => poly(t, [[7.5, 16.5], [9.2, 11.4], [10.9, 9.8], [10.8, 13], [9.6, 16.8], [7.6, 18]].map(m), '2'), { sh: 1, hl: 1 });
      // Glanzlicht und Sägezähne an der Innenkante
      [[3, 5], [4, 4], [5, 3], [3, 6], [2, 8]].forEach(p => { const q = m(p); if (at(g, q[0], q[1]) !== '3' && at(g, q[0], q[1]) !== '.') put(g, q[0], q[1], '0'); });
      [[9, 7], [9, 9], [10, 11]].forEach(p => P(p[0], p[1], '3'));
    }
    patch(g, 14, 6, CROWN);
    face(g, kind);
  };
}
S('mon_scherox_front', 40, 40, front('n'));
S('mon_scherox_front_blink', 40, 40, front('b'));
S('mon_scherox_front_hurt', 40, 40, front('h'));

// Rückansicht 28x28: Panzer von hinten, beide Scheren erhoben, Krone dazwischen
S('mon_scherox_back', 28, 28, g => {
  for (const side of [0, 1]) { const m = p => side ? mx(28, p) : p; L(g, t => stroke(t, [m([4.5, 12]), m([5, 16]), m([8, 19])], 2.0, 2.2, '2')); }
  L(g, t => { ell(t, 13.5, 22.5, 11.5, 7.5, '2'); for (const side of [0, 1]) { const m = p => side ? mx(28, p) : p; poly(t, [m([4, 19]), m([2.5, 15.5]), m([6.5, 17])], '2'); poly(t, [m([7.5, 16.5]), m([8, 13]), m([10.5, 15.5])], '2'); } }, { sh: 2, hl: 2 });
  mark(g, 13, 17, 13, 27, '1'); mark(g, 14, 17, 14, 27, '1'); mark(g, 8, 20, 6, 27, '1'); mark(g, 19, 20, 21, 27, '1'); mark(g, 4, 23, 23, 23, '3');
  for (const side of [0, 1]) {
    const m = p => side ? mx(28, p) : p;
    L(g, t => poly(t, [[1, 12.5], [0.3, 6.5], [1.8, 3], [4.5, 0.8], [7.5, 0.8], [9, 2.6], [6.6, 4.4], [7, 8], [7.4, 11], [6, 13.4], [3, 13.8]].map(m), '2'), { sh: 2, hl: 2 });
    L(g, t => poly(t, [[5.2, 12.8], [6.4, 8.8], [7.5, 7.8], [7.5, 10.4], [6.8, 13.2]].map(m), '2'), { sh: 1, hl: 1 });
    [[2, 4], [3, 3], [2, 6]].forEach(p => { const q = m(p); if (at(g, q[0], q[1]) !== '3' && at(g, q[0], q[1]) !== '.') put(g, q[0], q[1], '0'); });
  }
  patch(g, 9, 5, CROWN_BACK);
});

// Menübild 16x16
A('mon_scherox_icon', [
  '....3..33..3....',
  '.33.30300303.33.',
  '3223300000033223',
  '3222333333332223',
  '3222331111332223',
  '.32310311301323.',
  '..3311111111133.',
  '.31111111111113.',
  '.31303030303013.',
  '.31133333333113.',
  '.32111111111123.',
  '..322222222223..',
  '.3.3333333333.3.',
  '3.3..3....3..3.3',
  '..3.3......3.3..',
  '................'
]);

// ---------- Goldband-Suche: Gegenstände und Kartenobjekte (16x16) ----------
A('i_goldband', [
  '................',
  '................',
  '................',
  '..333333333.....',
  '.30000000003....',
  '3001111111003.3.',
  '3011111111103303',
  '3001111111003003',
  '.30000000003.303',
  '..333333333.3003',
  '...........30303',
  '...........303.3',
  '............3...',
  '................',
  '................',
  '................'
]);
A('i_orden', [
  '................',
  '....33....33....',
  '....323..323....',
  '.....323323.....',
  '......3223......',
  '.....333333.....',
  '....30000003....',
  '...3001111003...',
  '...3013333103...',
  '...3013113103...',
  '...3013333103...',
  '...3001111003...',
  '....30000003....',
  '.....333333.....',
  '................',
  '................'
]);
A('s_glint', [
  '................',
  '................',
  '................',
  '.......3........',
  '.......3........',
  '......303.......',
  '....3300033.....',
  '......303.......',
  '.......3...3....',
  '.......3..303...',
  '...........3....',
  '................',
  '................',
  '................',
  '................',
  '................'
]);
const BRAZIER = [
  '.33333333333333.',
  '.31111111111123.',
  '..312222222223..',
  '...3333333333...',
  '......3223......',
  '......3223......',
  '.....332233.....',
  '....31222213....',
  '....33333333....',
  '................'
];
A('s_brazier_off', ['................', '................', '................', '................', '................', '................'].concat(BRAZIER));
A('s_brazier_on', [
  '........3.......',
  '.......303..3...',
  '..3...30003.....',
  '.....3001003....',
  '....300110003...',
  '....301111003...'
].concat(BRAZIER));

// Goldknochen (Level-Gegenstand)
S('i_knochen', 16, 16, g => {
  L(g, t => { ell(t, 3.5, 5.5, 2, 2, '0'); ell(t, 3.5, 10.5, 2, 2, '0'); ell(t, 12.5, 5.5, 2, 2, '0'); ell(t, 12.5, 10.5, 2, 2, '0'); rect(t, 4, 7, 12, 9, '0'); }, { noShade: true });
  for (let x = 4; x <= 12; x++) put(g, x, 9, '1'); put(g, 3, 11, '1'); put(g, 12, 11, '1'); put(g, 4, 11, '1'); put(g, 13, 11, '1');
  put(g, 8, 2, '3'); put(g, 7, 3, '3'); put(g, 9, 3, '3'); put(g, 8, 4, '3'); put(g, 8, 3, '0');       // Funkeln
});

// ---------- Kampfanimation "Schere" (Superkante): grosse Krebsschere, offen und zugeschnappt (24x24, Spitze nach rechts) ----------
A('fx_claw_open', [
  '.........3333333........',
  '......333222222233......',
  '....3322111111222233....',
  '...321100000111122223...',
  '..32100000011112222223..',
  '.3210000011112222222223.',
  '.32100011122223333333333',
  '321001112222333.........',
  '32101122223303..........',
  '3211122223..3...........',
  '321122223...............',
  '322222223...............',
  '322222223...............',
  '3222222223..3...........',
  '32222222223303..........',
  '.3222222222333..........',
  '.32222222222223333......',
  '..3222222222222222333...',
  '..32222222222222222223..',
  '...322222222222222223...',
  '....3322222222222233....',
  '......33332222223333....',
  '..........333333........',
  '........................'
]);
A('fx_claw_shut', [
  '........................',
  '........................',
  '.........3333333........',
  '......333222222233......',
  '....3322111111222233....',
  '...321100000111122223...',
  '..32100000011112222223..',
  '.3210000011112222222223.',
  '.32100011122222222222223',
  '321001112222223333333333',
  '321011222233330303030303',
  '321112222222223333333333',
  '322222222222222222222223',
  '.3222222222222222222223.',
  '.322222222222222222223..',
  '..3222222222222222223...',
  '...33222222222222233....',
  '.....3333222222333......',
  '.........333333.........',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................'
]);

// ---------- LOGO "ANIMORA" mit aufgehender Sonne (Morgenrot), 144x30 – ersetzt das alte Logo aus art_tiles.js ----------
sprites.s_logo = (() => {
  const W = 144, H = 30, SC = 3, GAP = 3, Y0 = 4, BASE = Y0 + 7 * SC + 1;
  const F = {
    A: ['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'], N: ['#...#', '##..#', '#.#.#', '#.#.#', '#..##', '#...#', '#...#'], I: ['###', '.#.', '.#.', '.#.', '.#.', '.#.', '###'],
    M: ['#...#', '##.##', '#.#.#', '#.#.#', '#...#', '#...#', '#...#'], O: ['.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'], R: ['####.', '#...#', '#...#', '####.', '#.#..', '#..#.', '#...#']
  };
  const word = 'ANIMORA'.split(''), total = word.reduce((a, c) => a + F[c][0].length * SC, 0) + GAP * (word.length - 1);
  const g = Array.from({ length: H }, () => Array(W).fill('.')), solid = Array.from({ length: H }, () => Array(W).fill(false));
  const set = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < W && y < H) g[y][x] = c; };
  // Sonne hinter dem Wort: halbe Scheibe über dem Horizont, darüber gestrichelte Strahlen
  const cx = (W - 1) / 2;
  for (let y = 0; y <= BASE; y++) for (let x = 0; x < W; x++) { const d = Math.hypot(x - cx, y - BASE); if (d <= 24) set(x, y, d > 22 ? '2' : '1'); }
  for (let a = 12; a <= 168; a += 13) for (let r = 28; r < 60; r++) if ((r % 6) < 3) { const x = cx + Math.cos(a * Math.PI / 180) * r, y = BASE - Math.sin(a * Math.PI / 180) * r * 0.62; set(x, y, '1'); set(x + 1, y, '1'); }
  // Buchstaben (5x7-Raster, dreifach vergrössert)
  let x0 = Math.floor((W - total) / 2);
  for (const c of word) { const gl = F[c]; gl.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] === '#') for (let dy = 0; dy < SC; dy++) for (let dx = 0; dx < SC; dx++) solid[Y0 + j * SC + dy][x0 + i * SC + dx] = true; }); x0 += gl[0].length * SC + GAP; }
  const S = (x, y) => y >= 0 && x >= 0 && y < H && x < W && solid[y][x];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { if (S(x, y)) continue; let near = false; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (S(x + dx, y + dy)) near = true; if (near) g[y][x] = '0'; }      // heller Rand, damit das Wort vor der Sonne lesbar bleibt
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (!S(x, y) && (S(x - 1, y - 1) || S(x - 2, y - 2))) g[y][x] = '2';                                                                                                  // Schlagschatten
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (S(x, y)) g[y][x] = !S(x, y - 1) && S(x, y + 1) && ((x + y) & 1) === 0 && false ? '2' : '3';
  // Horizont mit kleinen Wellen
  for (let x = 4; x < W - 4; x++) { g[BASE + 1][x] = '3'; if ((x % 9) < 6) g[BASE + 3][x] = '2'; if ((x % 11) < 4) g[Math.min(H - 1, BASE + 4)][x + 1 < W ? x + 1 : x] = '1'; }
  return { w: W, h: H, px: g.map(r => r.join('')) };
})();

module.exports = { sprites };
