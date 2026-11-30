// Mimik-Varianten der Vorderansicht für die 14 Grundmonster aus art_mon.js.
//   mon_<id>_front_blink  – Augen geschlossen (Lidstrich)
//   mon_<id>_front_hurt   – getroffen: Augen zusammengekniffen ("> <"), Mund offen, Schweisstropfen neben dem Kopf
// Die Varianten entstehen aus dem Basis-Sprite: Zeilen kopieren, Pixel im Gesicht gezielt überschreiben.
// Der Umriss bleibt gleich (put() schreibt nie auf durchsichtige Pixel); nur der Schweisstropfen liegt frei neben dem Kopf.
'use strict';
const base = require('./art_mon.js').sprites;
const sprites = {};

function grid(id) { const s = base['mon_' + id + '_front']; if (!s) throw new Error('Basis-Sprite fehlt: ' + id); return s.px.map(r => r.split('')); }
function put(px, x, y, c) {
  if (y < 0 || y >= px.length || x < 0 || x >= px[y].length) throw new Error('ausserhalb des Sprites: ' + x + ',' + y);
  if (px[y][x] === '.') throw new Error('Umriss würde sich ändern bei ' + x + ',' + y);
  px[y][x] = c;
}
const span = (px, y, x0, x1, c) => { for (let x = x0; x <= x1; x++) put(px, x, y, c); };
const dots = (px, list, c) => { for (const [x, y] of list) put(px, x, y, c); };
// Schweisstropfen (3x4) auf freiem Hintergrund; nimmt die erste Stelle, an der alles durchsichtig ist.
function drop(px, places) {
  const cells = [[1, 0, '3'], [0, 1, '3'], [1, 1, '0'], [2, 1, '3'], [0, 2, '3'], [1, 2, '0'], [2, 2, '3'], [1, 3, '3']];
  for (const [x, y] of places) {
    let free = true;
    for (let dy = -1; dy <= 4 && free; dy++) for (let dx = -1; dx <= 3 && free; dx++) { const r = px[y + dy]; if (r && r[x + dx] !== undefined && r[x + dx] !== '.') free = false; }
    if (!free) continue;
    for (const [dx, dy, c] of cells) px[y + dy][x + dx] = c;
    return true;
  }
  return false;
}
// "‿" (ruhig geschlossenes Auge) für ein Auge mit linker Spalte x0, rechter Spalte x1 auf Zeile y
const lidU = (x0, x1, y) => { const l = [[x0, y], [x1, y]]; for (let x = x0 + 1; x < x1; x++) l.push([x, y + 1]); return l; };
const lidLine = (x0, x1, y) => { const l = []; for (let x = x0; x <= x1; x++) l.push([x, y]); return l; };

// eyes: Zeilenabschnitte [y, x0, x1], die das Auge im Basis-Sprite belegt (werden mit Hautton "skin" übermalt).
// blink/hurt: Pixel (Ton 3), die danach gesetzt werden. mouth: [[y, x0, x1, ton], ...] für den offenen Mund.
const SPEC = {
  glutwelp: {
    skin: '1', eyes: [[11, 11, 13], [12, 10, 14], [13, 10, 14], [14, 10, 14], [15, 10, 14], [16, 11, 13], [11, 19, 21], [12, 18, 22], [13, 18, 22], [14, 18, 22], [15, 18, 22], [16, 19, 21]],
    blink: lidU(10, 14, 14).concat(lidU(18, 22, 14)),
    hurt: [[10, 12], [11, 12], [12, 13], [13, 13], [14, 14], [12, 15], [13, 15], [10, 16], [11, 16], [21, 12], [22, 12], [19, 13], [20, 13], [18, 14], [19, 15], [20, 15], [21, 16], [22, 16]],
    mouth: [[18, 12, 12, '0'], [19, 10, 14, '3'], [20, 10, 10, '3'], [20, 11, 13, '2'], [20, 14, 14, '3'], [21, 11, 13, '3']], drop: [[3, 1], [30, 2], [34, 1]]
  },
  lohwolf: {
    skin: '1', eyes: [[11, 8, 11], [12, 9, 12], [13, 10, 11]],
    blink: lidLine(8, 12, 12),
    hurt: [[11, 11], [12, 11], [9, 12], [10, 12], [11, 13], [12, 13]],
    mouth: [[17, 3, 8, '3'], [17, 5, 5, '0']], drop: [[0, 9], [1, 3]]
  },
  quappel: {
    skin: '1', eyes: [[17, 10, 12], [18, 9, 13], [19, 9, 13], [20, 9, 13], [21, 9, 13], [22, 10, 12], [17, 21, 23], [18, 20, 24], [19, 20, 24], [20, 20, 24], [21, 20, 24], [22, 21, 23]],
    blink: lidU(9, 13, 20).concat(lidU(20, 24, 20)),
    hurt: [[9, 18], [10, 18], [11, 19], [12, 19], [13, 20], [11, 21], [12, 21], [9, 22], [10, 22], [23, 18], [24, 18], [21, 19], [22, 19], [20, 20], [21, 21], [22, 21], [23, 22], [24, 22]],
    mouth: [[25, 14, 18, '0'], [26, 15, 17, '0'], [25, 15, 17, '3'], [26, 14, 18, '3'], [27, 15, 17, '3'], [26, 16, 16, '2']], drop: [[3, 1], [33, 1], [1, 2]]
  },
  lurchon: {
    skin: '1', eyes: [[9, 9, 10], [10, 8, 11], [11, 8, 11], [12, 9, 10], [9, 17, 18], [10, 16, 19], [11, 16, 19], [12, 17, 18]],
    blink: lidLine(8, 11, 11).concat(lidLine(16, 19, 11)),
    hurt: [[8, 9], [9, 9], [10, 10], [11, 10], [8, 11], [9, 11], [18, 9], [19, 9], [16, 10], [17, 10], [18, 11], [19, 11]],
    mouth: [[17, 9, 15, '3'], [17, 11, 11, '0']], drop: [[34, 7], [35, 3]]
  },
  sprossel: {
    skin: '0', eyes: [[21, 8, 9], [22, 7, 10], [23, 7, 10], [24, 7, 10], [25, 8, 9], [21, 14, 15], [22, 13, 16], [23, 13, 16], [24, 13, 16], [25, 14, 15]],
    blink: lidU(7, 10, 23).concat(lidU(13, 16, 23)),
    hurt: [[7, 21], [8, 22], [9, 23], [10, 23], [8, 24], [7, 25], [16, 21], [15, 22], [13, 23], [14, 23], [15, 24], [16, 25]],
    mouth: [[27, 8, 10, '3'], [28, 8, 10, '3'], [28, 9, 9, '2']], drop: [[0, 20], [1, 14]]
  },
  rankhorn: {
    skin: '1', eyes: [[11, 8, 9], [12, 7, 10], [13, 7, 10], [14, 7, 10], [15, 8, 9]],
    blink: lidLine(7, 10, 13),
    hurt: [[10, 11], [9, 12], [7, 13], [8, 13], [9, 14], [10, 15]],
    mouth: [[18, 4, 8, '3'], [18, 6, 6, '2']], drop: [[1, 10], [0, 5]]
  },
  nagri: {
    skin: '1', eyes: [[11, 9, 10], [12, 8, 11], [13, 8, 11], [14, 8, 11], [15, 9, 10], [11, 16, 17], [12, 16, 19], [13, 16, 19], [14, 16, 19], [15, 17, 18]],
    blink: lidU(8, 11, 13).concat(lidU(16, 19, 13)),
    hurt: [[8, 11], [9, 12], [10, 13], [11, 13], [9, 14], [8, 15], [19, 11], [18, 12], [16, 13], [17, 13], [18, 14], [19, 15]],
    mouth: [[18, 10, 11, '3'], [18, 13, 14, '3']], drop: [[31, 10], [32, 14]]
  },
  nagrotz: {
    skin: '1', eyes: [[16, 7, 10], [17, 7, 10], [18, 8, 9], [16, 14, 17], [17, 14, 17], [18, 15, 16]],
    blink: lidLine(7, 10, 17).concat(lidLine(14, 17, 17)),
    eyesHurt: [[14, 18, 18], [15, 7, 8], [15, 15, 17], [16, 7, 10], [17, 7, 10], [18, 8, 9], [16, 14, 17], [17, 14, 17], [18, 15, 16]],
    hurt: [[7, 14], [8, 15], [9, 16], [10, 16], [8, 17], [7, 18], [17, 14], [16, 15], [14, 16], [15, 16], [16, 17], [17, 18]],
    mouth: [[21, 8, 12, '3'], [21, 9, 11, '2']], drop: [[30, 4], [31, 2]]
  },
  piepsel: {
    skin: '1', eyes: [[13, 10, 13], [14, 10, 13], [15, 10, 13], [16, 10, 13], [17, 10, 13], [13, 16, 20], [14, 16, 20], [15, 16, 20], [16, 16, 20], [17, 16, 20]],
    blink: lidU(10, 13, 15).concat(lidU(16, 20, 15)),
    hurt: [[10, 13], [11, 14], [12, 15], [13, 15], [11, 16], [10, 17], [20, 13], [19, 14], [17, 15], [18, 15], [19, 16], [20, 17]],
    mouth: [[22, 7, 7, '3'], [22, 8, 10, '2'], [22, 11, 11, '3'], [23, 8, 10, '3']], drop: [[5, 11], [4, 6]]
  },
  krabbli: {
    skin: '0', eyes: [[13, 8, 9], [14, 7, 10], [15, 7, 10], [16, 7, 10], [17, 8, 9], [13, 14, 15], [14, 13, 16], [15, 13, 16], [16, 13, 16], [17, 14, 15]],
    blink: lidU(7, 10, 15).concat(lidU(13, 16, 15)),
    hurt: [[7, 13], [8, 14], [9, 15], [10, 15], [8, 16], [7, 17], [16, 13], [15, 14], [13, 15], [14, 15], [15, 16], [16, 17]],
    mouth: [[19, 10, 12, '3']], drop: [[23, 11], [24, 5]]
  },
  blitzel: {
    skin: '1', eyes: [[8, 9, 11], [9, 9, 12], [10, 9, 12], [11, 10, 11], [8, 16, 18], [9, 15, 18], [10, 15, 18], [11, 16, 17]],
    blink: lidLine(9, 12, 10).concat(lidLine(15, 18, 10)),
    hurt: [[9, 9], [10, 9], [11, 10], [12, 10], [9, 11], [10, 11], [17, 9], [18, 9], [15, 10], [16, 10], [17, 11], [18, 11]],
    mouth: [[14, 7, 10, '3']], drop: [[2, 7], [1, 2]]
  },
  buddler: {
    skin: '1', eyes: [[19, 10, 11], [20, 9, 12], [21, 9, 12], [22, 10, 11], [19, 17, 18], [20, 16, 19], [21, 16, 19], [22, 17, 18]],
    blink: lidLine(9, 12, 21).concat(lidLine(16, 19, 21)),
    hurt: [[9, 19], [10, 19], [11, 20], [12, 20], [9, 21], [10, 21], [18, 19], [19, 19], [16, 20], [17, 20], [18, 21], [19, 21]],
    mouth: [[26, 9, 11, '3']], drop: [[33, 17], [34, 12]]
  },
  grabator: {
    skin: '1', eyes: [[16, 14, 16], [17, 14, 17], [18, 15, 16], [16, 23, 25], [17, 22, 25], [18, 23, 24]],
    blink: lidLine(14, 17, 17).concat(lidLine(22, 25, 17)),
    hurt: [[14, 15], [15, 16], [16, 17], [17, 17], [15, 18], [14, 19], [25, 15], [24, 16], [22, 17], [23, 17], [24, 18], [25, 19]],
    mouth: [[24, 16, 21, '3'], [24, 18, 19, '2']], drop: [[30, 3], [18, 2], [2, 2], [35, 2]]
  },
  kiesling: {
    skin: '1', eyes: [[21, 11, 14], [22, 11, 14], [23, 12, 13], [21, 20, 23], [22, 20, 23], [23, 21, 22]],   // Zeile 20 (Lid unter der Zornesbraue) bleibt als geschlossenes Auge stehen
    blink: [],
    eyesHurt: [[20, 11, 14], [21, 11, 14], [22, 11, 14], [23, 12, 13], [20, 20, 23], [21, 20, 23], [22, 20, 23], [23, 21, 22]],
    hurt: [[11, 20], [12, 20], [13, 21], [14, 21], [11, 22], [12, 22], [22, 20], [23, 20], [20, 21], [21, 21], [22, 22], [23, 22]],
    mouth: [[28, 15, 19, '3'], [29, 14, 20, '3'], [29, 16, 18, '2']], drop: [[1, 17], [1, 10]]
  }
};

const report = [];
for (const id of Object.keys(SPEC)) {
  const sp = SPEC[id], src = grid(id);
  // Plausibilität: die angegebenen Augenabschnitte sollen im Basis-Sprite überwiegend dunkel/hell (3 oder 0) sein
  let n = 0, eye = 0; for (const [y, x0, x1] of sp.eyes) for (let x = x0; x <= x1; x++) { n++; if (src[y][x] === '3' || (sp.skin !== '0' && src[y][x] === '0')) eye++; }
  // --- Blinzeln ---
  const b = grid(id);
  for (const [y, x0, x1] of sp.eyes) span(b, y, x0, x1, sp.skin);
  dots(b, sp.blink, '3');
  sprites['mon_' + id + '_front_blink'] = { w: 40, h: 40, px: b.map(r => r.join('')) };
  // --- Getroffen ---
  const h = grid(id);
  for (const [y, x0, x1] of (sp.eyesHurt || sp.eyes)) span(h, y, x0, x1, sp.skin);
  dots(h, sp.hurt, '3');
  for (const [y, x0, x1, c] of sp.mouth) span(h, y, x0, x1, c);
  const dr = drop(h, sp.drop);
  sprites['mon_' + id + '_front_hurt'] = { w: 40, h: 40, px: h.map(r => r.join('')) };
  report.push(id + ': Augenpixel ' + eye + '/' + n + (dr ? '' : ' (kein Platz für Tropfen)'));
}

// Prüfung: Masse, Zeichen, gleicher Umriss wie das Basis-Sprite (ausser dem Tropfen), sichtbarer Unterschied
function validate() {
  const errs = [];
  for (const k of Object.keys(sprites)) {
    const s = sprites[k], id = k.replace(/^mon_|_front_(blink|hurt)$/g, ''), o = base['mon_' + id + '_front'];
    if (s.w !== 40 || s.h !== 40 || s.px.length !== 40) errs.push(k + ': falsche Masse');
    let diff = 0, outline = 0;
    s.px.forEach((r, y) => {
      if (r.length !== 40 || /[^.0123]/.test(r)) errs.push(k + ': Zeile ' + y + ' ungültig');
      for (let x = 0; x < 40; x++) { if (r[x] !== o.px[y][x]) diff++; if ((r[x] === '.') !== (o.px[y][x] === '.')) outline++; }
    });
    if (diff < 4) errs.push(k + ': kaum Unterschied zum Original (' + diff + ' Pixel)');
    if (/_blink$/.test(k) ? outline > 0 : outline > 8) errs.push(k + ': Umriss weicht ab (' + outline + ' Pixel)');
  }
  return errs;
}
const errs = validate();
if (errs.length) throw new Error('art_expr1: ' + errs.join('; '));

module.exports = { sprites, validate, report };
