// Pixel-Art für die Velo-Aufgabe: Spieler auf dem Velo (Charset "bike"), Velo-Sprites, Icons und Werkstatt-Kacheln.
// Format wie die übrigen art_*.js: { w, h, px:[zeilen] }, '.' = transparent, '0'..'3' = hell..dunkel.
// Kopf und Mütze stammen unverändert von der Spielerfigur (art_chars.js), die Wand-Kacheln bauen auf art_tiles.js auf.
'use strict';
const hero = require('./art_chars.js').sprites, tiles = require('./art_tiles.js').sprites;
const sprites = {};
const S = (key, rows) => { sprites[key] = { w: rows[0].length, h: rows.length, px: rows }; };
const head = k => hero[k].px.slice(0, 9);          // Zeilen 0..8: Mütze und Gesicht

// ----- Spieler auf dem Velo ----------------------------------------------------
// Von vorn: breiter Lenker mit Lampe quer vor dem Körper, darunter das schmale Vorderrad; die Füsse wechseln auf den Pedalen.
S('c_bike_d0', head('c_hero_d0').concat([
  '...3111111113...',
  '..313111111313..',
  '.33033300333033.',
  '..323.3223.323..',
  '..323.3213.333..',
  '..333.3123......',
  '.......33.......'
]));
S('c_bike_d1', head('c_hero_d0').concat([
  '...3111111113...',
  '..313111111313..',
  '.33033300333033.',
  '..323.3223.323..',
  '..333.3123.323..',
  '......3213.333..',
  '.......33.......'
]));
// Von hinten: Rücken, Lenkerenden seitlich, Sattel und Hinterrad mit Rücklicht.
S('c_bike_u0', head('c_hero_u0').concat([
  '...3222222223...',
  '..313222222313..',
  '.33033222233033.',
  '..323.3333.323..',
  '..323.3003.333..',
  '..333.3223......',
  '.......33.......'
]));
S('c_bike_u1', head('c_hero_u0').concat([
  '...3222222223...',
  '..313222222313..',
  '.33033222233033.',
  '..323.3333.323..',
  '..333.3003.323..',
  '......3223.333..',
  '.......33.......'
]));
// Seitenansicht nach LINKS: zwei Räder, Rahmen, Arm am Lenker; Speichen und Bein wechseln.
S('c_bike_s0', head('c_hero_s0').concat([
  '..33031111133...',
  '.3333.311122333.',
  '33.133.32233.133',
  '3..1.332233..1.3',
  '3.1..333333.1..3',
  '331.33.33.331.33',
  '.3333......3333.'
]));
S('c_bike_s1', head('c_hero_s0').concat([
  '..33031111133...',
  '.3333.311122333.',
  '331.33.322331.33',
  '3.1..3.3223.1..3',
  '3..1.333333..1.3',
  '33.133..3333.133',
  '.3333......3333.'
]));

// ----- Velo als Gegenstand / Fundstück -----------------------------------------
const BIKE = [
  '................',
  '................',
  '................',
  '................',
  '.3333....3333...',
  '.3.3......3.....',
  '...33333333.....',
  '...33.....3.....',
  '..3333...3.333..',
  '.3.3.33..33...3.',
  '3..3..3333..1..3',
  '3.111.3.333111.3',
  '3..1..3333..1..3',
  '.3...3....3...3.',
  '..333......333..',
  '................'
];
S('s_bike', BIKE);
S('i_bike', BIKE.slice(2).concat(['................', '................']));   // als Icon etwas höher gesetzt
// Kaputt: liegt schief, das Vorderrad fehlt (nackte Gabel), das Hinterrad ist verbogen, Teile liegen herum.
const BROKEN = [
  '................',
  '................',
  '................',
  '...3............',
  '..33.....3333...',
  '.3.3......3.....',
  '...33333333.....',
  '...33.....3.....',
  '...3.3...3.333..',
  '..3...3..33...3.',
  '..3....333..1..3',
  '.3.....33331113.',
  '3..........313..',
  '.3.3......3...3.',
  '..3........333..',
  '................'
];
S('s_bike_broken', BROKEN);
S('i_bike_broken', BROKEN.slice(1).concat(['................']));

// Zahnrad: rechnerisch gezeichnet, damit es rund und symmetrisch wird.
function gear(size, cx, cy, rBody, rTooth, rHole, teeth, coreShade) {
  const inside = (x, y) => {
    const dx = x + 0.5 - cx, dy = y + 0.5 - cy, r = Math.sqrt(dx * dx + dy * dy); if (r < rHole) return false; if (r <= rBody) return true; if (r > rTooth) return false;
    const a = (Math.atan2(dy, dx) / (2 * Math.PI) * teeth + teeth) % 1; return a < 0.25 || a > 0.75;
  };
  const rows = [];
  for (let y = 0; y < size; y++) {
    let row = '';
    for (let x = 0; x < size; x++) {
      if (!inside(x, y)) { row += '.'; continue; }
      const edge = !inside(x + 1, y) || !inside(x - 1, y) || !inside(x, y + 1) || !inside(x, y - 1) || x === 0 || y === 0 || x === size - 1 || y === size - 1;
      const dx = x + 0.5 - cx, dy = y + 0.5 - cy; row += edge ? '3' : (dx + dy < -1.5 ? coreShade : dx + dy > 2.5 ? '2' : '1');
    }
    rows.push(row);
  }
  return rows;
}
S('i_gear', gear(16, 8, 8, 5.2, 7.4, 2.1, 8, '0'));
// Fundstück am Boden: kleineres Zahnrad mit dunkler Kontur und hellem Kern, daneben ein Stück Kette.
(() => {
  const g = gear(16, 7, 8, 4.3, 6.2, 1.6, 8, '0').map(r => r.split(''));
  const put = (x, y, c) => { if (g[y] && g[y][x] !== undefined) g[y][x] = c; };
  for (const [x, y] of [[12, 13], [13, 12], [14, 11], [14, 13], [15, 12]]) put(x, y, '3');
  put(13, 13, '0'); put(14, 12, '0');
  S('s_gear', g.map(r => r.join('')));
})();

// ----- Werkstatt -----------------------------------------------------------------
// Emblem an der Hauswand (deckend): Rahmen und Wand vom Laden-Emblem, darin ein Velorad.
(() => {
  const base = tiles.t_sign_shop.px.map(r => r.split(''));
  for (let y = 2; y <= 11; y++) for (let x = 3; x <= 12; x++) base[y][x] = '0';
  const icon = [                 // Velorad mit Speichen und Nabe
    '...3333...',
    '.33.22.33.',
    '.32.22.23.',
    '3..2222..3',
    '3222332223',
    '3222332223',
    '3..2222..3',
    '.32.22.23.',
    '.33.22.33.',
    '...3333...'
  ];
  icon.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] !== '.') base[2 + j][3 + i] = r[i]; });
  S('t_sign_bike', base.map(r => r.join('')));
})();
// Werkbank mit Schraubstock und Schraubenschlüssel (transparent).
S('t_workbench', [
  '................',
  '..........33.33.',
  '..3..3....3333..',
  '..3333.....33...',
  '..3113.....33...',
  '.333333....33...',
  '3333333333333333',
  '3000000000000113',
  '3111111111111223',
  '3333333333333333',
  '.32.33333333.23.',
  '.32.30000013.23.',
  '.32.33333333.23.',
  '.32..........23.',
  '.32..........23.',
  '.33..........33.'
]);
// Stapel Veloreifen (transparent): oben liegt ein Reifen mit Loch, darunter zwei weitere.
S('t_tires', [
  '................',
  '....33333333....',
  '..332222222233..',
  '.32211333311223.',
  '.32213333331223.',
  '.32211333311223.',
  '.33222222222233.',
  '..333333333333..',
  '.32222222222223.',
  '.32121212121223.',
  '.33222222222233.',
  '..333333333333..',
  '.32222222222223.',
  '.32121212121223.',
  '.33222222222233.',
  '..333333333333..'
]);
// Innenwand mit aufgehängtem Werkzeug (deckend): Schraubenschlüssel, Hammer, Schraubenzieher.
(() => {
  const base = tiles.t_wall_in.px.map(r => r.split(''));
  const tools = [
    '................',
    '................',
    '.3.3..33333.....',
    '.333..32223..33.',
    '..3...33333..23.',
    '..3.....3....23.',
    '..3.....3....33.',
    '..3.....3.....3.',
    '.333....3.....3.',
    '.3.3....3.....3.',
    '................'
  ];
  tools.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] !== '.') base[j][i] = r[i]; });
  S('t_toolwall', base.map(r => r.join('')));
})();

// Selbstprüfung: jede Zeile 16 Zeichen, nur erlaubte Zeichen.
for (const k in sprites) {
  const s = sprites[k];
  if (s.px.length !== s.h) throw new Error(k + ': ' + s.px.length + ' Zeilen statt ' + s.h);
  s.px.forEach((r, y) => { if (r.length !== s.w || /[^.0123]/.test(r)) throw new Error(k + ': Zeile ' + y + ' ungültig "' + r + '"'); });
  if (s.w !== 16 || s.h !== 16) throw new Error(k + ': Grösse ' + s.w + 'x' + s.h);
}
module.exports = { sprites };
