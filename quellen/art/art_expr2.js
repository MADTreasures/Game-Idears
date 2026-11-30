// Mimik-Varianten der Vorderansichten (40x40) für 15 Monster aus art_mon2a.js / art_mon2b.js:
//   mon_<id>_front_blink  – Augen geschlossen (ruhiger Lidstrich)
//   mon_<id>_front_hurt   – getroffen: Augen zusammengekniffen ("> <"), Mund offen, Schweisstropfen neben dem Kopf
// Die Varianten entstehen aus den Basis-Sprites; es werden nur Pixel im Gesicht überschrieben (Umriss bleibt gleich).
// Einzige Ausnahme: der kleine Schweisstropfen der hurt-Variante liegt auf bisher transparenten Pixeln.
'use strict';
const base = Object.assign({}, require('./art_mon2a.js').sprites, require('./art_mon2b.js').sprites);
const sprites = {}, problems = [];

// Tropfen (3x4) mit Spitze oben; x = Mittelspalte, y = oberste Zeile.
const drop = (x, y) => [[x, y, '3', 1], [x - 1, y + 1, '303', 1], [x - 1, y + 2, '303', 1], [x, y + 3, '3', 1]];

// patches: [x, y, 'zeichen...', extra?]  – schreibt die Zeichen ab (x,y) nach rechts. extra = liegt ausserhalb des Umrisses (Tropfen).
function variant(id, kind, patches) {
  const src = base['mon_' + id + '_front'];
  if (!src) { problems.push(id + ': Basis-Sprite fehlt'); return; }
  const px = src.px.map(r => r.split(''));
  for (const [x, y, str, extra] of patches) {
    for (let i = 0; i < str.length; i++) {
      const X = x + i, c = str[i];
      if (y < 0 || y >= src.h || X < 0 || X >= src.w) { problems.push(id + '_' + kind + ': (' + X + ',' + y + ') ausserhalb'); continue; }
      const was = px[y][X];
      if (!extra && was === '.') problems.push(id + '_' + kind + ': (' + X + ',' + y + ') liegt ausserhalb des Umrisses');
      if (extra && was !== '.') problems.push(id + '_' + kind + ': Tropfen bei (' + X + ',' + y + ') trifft das Monster');
      px[y][X] = c;
    }
  }
  sprites['mon_' + id + '_front_' + kind] = { w: src.w, h: src.h, px: px.map(r => r.join('')) };
}
const both = (id, blink, hurt) => { variant(id, 'blink', blink); variant(id, 'hurt', hurt); };

// ---------------------------------------------------------------- art_mon2a.js
// FEDERIX: Adlerauge (Braue Zeile 9, Auge Zeile 10, Lid Zeile 11), Schnabelspalt Zeile 14
both('federix',
  [[10, 10, '11111'], [10, 9, '111111'], [10, 11, '033330']],
  [[10, 9, '133111'], [10, 10, '111331'], [10, 11, '033000'], [3, 15, '333333']].concat(drop(5, 5)));

// PANZERIT: zwei Augen (Spalten 4-7 und 10-13, Zeilen 23-27), Mund Zeile 30
both('panzerit',
  [[5, 23, '22'], [11, 23, '22'], [4, 24, '2222'], [10, 24, '2222'], [4, 25, '0000'], [10, 25, '0000']],
  [[5, 23, '22'], [11, 23, '22'], [4, 24, '3322'], [4, 25, '0033'], [4, 26, '3300'], [5, 27, '00'],
    [10, 24, '2233'], [10, 25, '3300'], [10, 26, '0033'], [11, 27, '00'], [7, 30, '333'], [6, 29, '00000']].concat(drop(2, 17)));

// VOLTIGO: ein Auge (Spalten 7-11, Zeilen 15-18), Schnauze Zeile 22
both('voltigo',
  [[7, 15, '11'], [7, 16, '1111'], [9, 18, '11']],
  [[7, 15, '3311'], [7, 16, '1133'], [7, 17, '33111'], [9, 18, '11'], [3, 22, '33333']].concat(drop(9, 5)));

// BROCKOLIT: schräge Brauen (Zeilen 19-21), Augen Zeilen 22-25, Mundbogen Zeilen 29-31
both('brockolit',
  [[12, 22, '11111'], [12, 23, '1111'], [13, 25, '11'], [23, 22, '1111'], [23, 23, '1111'], [24, 25, '11']],
  [[12, 22, '33111'], [12, 23, '1133'], [12, 24, '3311'], [13, 25, '11'], [23, 22, '1133'], [23, 23, '3311'], [23, 24, '1133'], [24, 25, '11'],
    [16, 30, '33000033'], [15, 31, '1333333331']].concat(drop(36, 11)));

// TÜTLI: grosse ovale Augen (Spalten 11-15 und 21-25, Zeilen 17-22), Lächeln Zeilen 25-26
both('tuetli',
  [[12, 17, '000'], [11, 18, '00000'], [11, 19, '00000'], [11, 21, '00000'], [12, 22, '000'],
    [22, 17, '000'], [21, 18, '00000'], [21, 19, '00000'], [21, 21, '00000'], [22, 22, '000']],
  [[12, 17, '000'], [11, 18, '33000'], [11, 19, '00330'], [11, 20, '00003'], [11, 21, '00330'], [11, 22, '33000'],
    [22, 17, '000'], [21, 18, '00033'], [21, 19, '03300'], [21, 20, '30000'], [21, 21, '03300'], [21, 22, '00033'],
    [16, 25, '03330'], [16, 26, '33333'], [17, 27, '333']].concat(drop(36, 11)));

// FOLION: linkes Auge auf weisser (0), rechtes auf grauer (1) Fläche; Mund Zeilen 18-19
both('folion',
  [[14, 11, '00'], [13, 12, '0000'], [13, 13, '0000'], [14, 15, '00'], [22, 11, '11'], [21, 12, '1111'], [21, 13, '1111'], [22, 15, '11']],
  [[14, 11, '00'], [13, 12, '3300'], [13, 13, '0033'], [13, 14, '3300'], [14, 15, '00'],
    [22, 11, '11'], [21, 12, '1133'], [21, 13, '3311'], [21, 14, '1133'], [22, 15, '11'],
    [17, 18, '3333'], [17, 19, '3333']].concat(drop(7, 4)));

// FLASCHI: Augen Spalten 12-16 und 22-26, Zeilen 15-20; Lächeln Zeilen 25-26
both('flaschi',
  [[13, 15, '000'], [12, 16, '00000'], [12, 17, '00000'], [12, 19, '00000'], [13, 20, '000'],
    [23, 15, '000'], [22, 16, '00000'], [22, 17, '00000'], [22, 19, '00000'], [23, 20, '000']],
  [[13, 15, '000'], [12, 16, '33000'], [12, 17, '00330'], [12, 18, '00003'], [12, 19, '00330'], [12, 20, '33000'],
    [23, 15, '000'], [22, 16, '00033'], [22, 17, '03300'], [22, 18, '30000'], [22, 19, '03300'], [22, 20, '00033'],
    [17, 25, '1331'], [17, 26, '3333'], [18, 27, '33']].concat(drop(10, 8)));

// FROSTEL: Augen Spalten 6-10 und 14-18, Zeilen 14-19; Schnäuzchen Zeilen 21-22
both('frostel',
  [[7, 14, '000'], [6, 15, '00000'], [6, 16, '00000'], [6, 18, '00000'], [7, 19, '000'],
    [15, 14, '000'], [14, 15, '00000'], [14, 16, '00000'], [14, 18, '00000'], [15, 19, '000']],
  [[7, 14, '000'], [6, 15, '33000'], [6, 16, '00330'], [6, 17, '00003'], [6, 18, '00330'], [6, 19, '33000'],
    [15, 14, '000'], [14, 15, '00033'], [14, 16, '03300'], [14, 17, '30000'], [14, 18, '03300'], [14, 19, '00033'],
    [10, 21, '33333'], [11, 22, '333']].concat(drop(25, 9)));

// ---------------------------------------------------------------- art_mon2b.js
// GÜSELSACK: weisse Augen in einem dunklen Schlitz (Zeilen 21-25)
both('gueselsack',
  [[13, 21, '333'], [12, 22, '33333'], [12, 23, '00000'], [13, 24, '333'], [22, 21, '333'], [21, 22, '33333'], [21, 23, '00000'], [22, 24, '333']],
  [[12, 21, '00333'], [12, 22, '33003'], [12, 23, '33330'], [12, 24, '33003'], [12, 25, '00333'],
    [22, 21, '3300'], [21, 22, '30033'], [21, 23, '03333'], [21, 24, '30033'], [21, 25, '33300'],
    [20, 28, '303'], [20, 29, '333']].concat(drop(32, 7)));

// GÜSELMOB: Augen unter schrägen Brauen (Zeilen 20-22), Zackenmund Zeilen 25-27
both('gueselmob',
  [[15, 20, '1111'], [15, 21, '3333'], [16, 22, '11'], [21, 20, '1111'], [21, 21, '3333'], [22, 22, '11']],
  [[15, 20, '3311'], [15, 21, '1133'], [15, 22, '3311'], [21, 20, '1133'], [21, 21, '3311'], [21, 22, '1133'],
    [16, 26, '333333333'], [17, 27, '3333333']].concat(drop(3, 12)));

// BODENLOS: helle Augen im dunklen Loch (Zeilen 23-27)
both('bodenlos',
  [[11, 23, '33'], [11, 24, '33333'], [11, 25, '333333'], [11, 26, '000000'], [12, 27, '3333'],
    [27, 23, '33'], [24, 24, '33333'], [23, 25, '333333'], [23, 26, '000000'], [24, 27, '3333']],
  [[11, 23, '003333'], [11, 24, '330033'], [11, 25, '333300'], [11, 26, '330033'], [11, 27, '003333'],
    [23, 23, '333300'], [23, 24, '330033'], [23, 25, '003333'], [23, 26, '330033'], [23, 27, '333300']].concat(drop(28, 5)));

// KÄSLI: Augen Spalten 6-10 und 14-18, Zeilen 22-27; Mäulchen Zeilen 30-31
both('kaesli',
  [[7, 22, '111'], [6, 23, '11111'], [6, 24, '11111'], [6, 26, '11111'], [7, 27, '111'],
    [15, 22, '111'], [14, 23, '11111'], [14, 24, '11111'], [14, 26, '11111'], [15, 27, '111']],
  [[7, 22, '111'], [6, 23, '33111'], [6, 24, '11331'], [6, 25, '11113'], [6, 26, '11331'], [6, 27, '33111'],
    [15, 22, '111'], [14, 23, '11133'], [14, 24, '13311'], [14, 25, '31111'], [14, 26, '13311'], [14, 27, '11133'],
    [10, 30, '33333'], [12, 31, '3']].concat(drop(2, 11)));

// FONDURO: Augen Spalten 12-16 und 22-26, Zeilen 18-23; breites Grinsen Zeilen 24-27
both('fonduro',
  [[13, 18, '111'], [12, 19, '11111'], [12, 20, '11111'], [12, 22, '11111'], [13, 23, '111'],
    [23, 18, '111'], [22, 19, '11111'], [22, 20, '11111'], [22, 22, '11111'], [23, 23, '111']],
  [[13, 18, '111'], [12, 19, '33111'], [12, 20, '11331'], [12, 21, '11113'], [12, 22, '11331'], [12, 23, '33111'],
    [23, 18, '111'], [22, 19, '11133'], [22, 20, '13311'], [22, 21, '31111'], [22, 22, '13311'], [22, 23, '11133'],
    [15, 24, '1'], [24, 24, '1'], [17, 26, '333333']].concat(drop(20, 2)));

// STEMPLI: Augen unter schrägen Brauen (Zeilen 9-11), Mundbogen Zeilen 14-15
both('stempli',
  [[14, 9, '1111'], [14, 10, '3333'], [15, 11, '11'], [22, 9, '1111'], [22, 10, '3333'], [23, 11, '11']],
  [[14, 9, '3311'], [14, 10, '1133'], [14, 11, '3311'], [22, 9, '1133'], [22, 10, '3311'], [22, 11, '1133'],
    [16, 15, '30000003'], [17, 16, '333333']].concat(drop(7, 2)));

// PARAGRAF: Augen hinter eckigen Brillengläsern (innen Spalten 26-28 und 32-34, Zeilen 5-7), Mund Zeilen 10-11
both('paragraf',
  [[26, 5, '111'], [26, 6, '333'], [32, 5, '111'], [32, 6, '333']],
  [[26, 5, '330'], [26, 6, '003'], [26, 7, '330'], [32, 5, '033'], [32, 6, '300'], [32, 7, '033'], [29, 10, '3333']].concat(drop(20, 7)));

// ---------------------------------------------------------------- Prüfung
function validate() {
  const err = problems.slice();
  for (const k in sprites) {
    const s = sprites[k], b = base[k.replace(/_(blink|hurt)$/, '')];
    if (s.w !== 40 || s.h !== 40 || s.px.length !== 40) err.push(k + ': falsche Masse');
    s.px.forEach((r, y) => { if (r.length !== 40) err.push(k + ': Zeile ' + y + ' hat Länge ' + r.length); if (/[^.0-3]/.test(r)) err.push(k + ': Zeile ' + y + ' enthält ungültige Zeichen'); });
    if (b && s.px.join('') === b.px.join('')) err.push(k + ': identisch mit dem Original');
  }
  return err;
}
const errs = validate();
if (errs.length) throw new Error('art_expr2.js:\n  ' + errs.join('\n  '));

module.exports = { sprites, validate };
