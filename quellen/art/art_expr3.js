// Mimik-Varianten der Vorderansichten: <key>_blink (Augen zu) und <key>_hurt (getroffen: Augen zusammengekniffen, Mund offen, Schweisstropfen).
// Jede Variante ist das Original-Sprite mit gezielt überschriebenen Pixeln im Gesicht – Grösse und Umriss bleiben gleich
// (einzige Ausnahme: der kleine Schweisstropfen der _hurt-Variante neben dem Kopf).
'use strict';
const SRC = Object.assign({}, require('./art_mon2c.js').sprites, require('./art_ramboss.js').sprites, require('./art_mon3a.js').sprites);
const sprites = {};

const grid = id => { const s = SRC['mon_' + id + '_front']; if (!s) throw new Error('Basis-Sprite fehlt: ' + id); return s.px.map(r => r.split('')); };
const put = (g, x, y, c) => { if (y < 0 || y >= g.length || x < 0 || x >= g[0].length) throw new Error('ausserhalb: ' + x + ',' + y); if (g[y][x] === '.') throw new Error('Pixel ausserhalb des Umrisses: ' + x + ',' + y); g[y][x] = c; };
const span = (g, y, x0, x1, c) => { for (let x = x0; x <= x1; x++) put(g, x, y, c); };
const fill = (g, list, c) => { for (const [y, x0, x1] of list) span(g, y, x0, x1, c); };
const box = (g, x0, y0, x1, y1, c) => { for (let y = y0; y <= y1; y++) span(g, y, x0, x1, c); };
// Zusammengekniffenes Auge: Winkel ">" bzw. "<", 2 Pixel dick. h = 5: 4 breit x 5 hoch; h = 3: 3 breit x 3 hoch (für kleine Augen).
const chev = (g, x0, y0, dir, h) => { const off = h === 3 ? [0, 1, 0] : [0, 1, 2, 1, 0], m = h === 3 ? 1 : 2; off.forEach((o, i) => { const x = dir === '>' ? x0 + o : x0 + m - o; put(g, x, y0 + i, '3'); put(g, x + 1, y0 + i, '3'); }); };
// Schweisstropfen (3x4) – als einziges Element ausserhalb des Umrisses; muss auf freie Fläche fallen.
const drop = (g, x, y) => { ['.3.', '303', '303', '.3.'].forEach((r, j) => r.split('').forEach((c, i) => { if (c === '.') return; if (g[y + j][x + i] !== '.') throw new Error('Tropfen überdeckt Sprite bei ' + (x + i) + ',' + (y + j)); g[y + j][x + i] = c; })); };
const make = (id, blink, hurt) => {
  const w = SRC['mon_' + id + '_front'].w, h = SRC['mon_' + id + '_front'].h;
  const a = grid(id); blink(a); sprites['mon_' + id + '_front_blink'] = { w, h, px: a.map(r => r.join('')) };
  const b = grid(id); hurt(b); sprites['mon_' + id + '_front_hurt'] = { w, h, px: b.map(r => r.join('')) };
};

// ---------- GLIMMI (runde Kulleraugen, Lächeln) ----------
{
  const L = [[19, 12, 14], [20, 11, 15], [21, 11, 15], [22, 11, 15], [23, 11, 15], [24, 12, 14]], R = [[19, 21, 23], [20, 20, 24], [21, 20, 24], [22, 20, 24], [23, 20, 24], [24, 21, 23]];
  make('glimmi',
    g => { fill(g, L, '1'); fill(g, R, '1'); span(g, 22, 11, 15, '3'); span(g, 22, 20, 24, '3'); put(g, 11, 21, '3'); put(g, 15, 21, '3'); put(g, 20, 21, '3'); put(g, 24, 21, '3'); },
    g => { fill(g, L, '1'); fill(g, R, '1'); chev(g, 11, 20, '>', 5); chev(g, 21, 20, '<', 5);
      put(g, 15, 27, '0'); put(g, 19, 27, '0'); span(g, 28, 16, 18, '0'); span(g, 27, 16, 18, '3'); span(g, 28, 15, 19, '3'); span(g, 29, 16, 18, '3'); put(g, 17, 28, '1'); drop(g, 29, 8); });
}
// ---------- DISCORA (Kugelgesicht) ----------
{
  const L = [[17, 14, 16], [18, 13, 17], [19, 13, 17], [20, 13, 17], [21, 13, 17], [22, 14, 16]], R = [[17, 22, 24], [18, 21, 25], [19, 21, 25], [20, 21, 25], [21, 21, 25], [22, 22, 24]];
  make('discora',
    g => { fill(g, L, '0'); fill(g, R, '0'); span(g, 20, 13, 17, '3'); span(g, 20, 21, 25, '3'); put(g, 13, 19, '3'); put(g, 17, 19, '3'); put(g, 21, 19, '3'); put(g, 25, 19, '3'); },
    g => { fill(g, L, '0'); fill(g, R, '0'); chev(g, 13, 18, '>', 5); chev(g, 22, 18, '<', 5);
      put(g, 17, 24, '0'); put(g, 21, 24, '0'); span(g, 25, 18, 20, '0'); span(g, 24, 18, 20, '3'); span(g, 25, 17, 21, '3'); span(g, 26, 18, 20, '3'); put(g, 19, 25, '1'); drop(g, 6, 5); });
}
// ---------- SPUKEL (schräge Schelmenaugen, Grinsen mit Zunge) ----------
{
  const L = [[9, 9, 11], [10, 9, 12], [11, 9, 13], [12, 10, 13], [13, 11, 12]], R = [[9, 22, 24], [10, 21, 24], [11, 20, 24], [12, 20, 23], [13, 21, 22]];
  make('spukel',
    g => { fill(g, L, '0'); fill(g, R, '0'); span(g, 11, 9, 13, '3'); span(g, 11, 20, 24, '3'); put(g, 9, 10, '3'); put(g, 13, 12, '3'); put(g, 24, 10, '3'); put(g, 20, 12, '3'); },
    g => { fill(g, L, '0'); fill(g, R, '0'); chev(g, 9, 9, '>', 5); chev(g, 21, 9, '<', 5);
      put(g, 21, 15, '0'); put(g, 10, 16, '0'); put(g, 11, 16, '0'); put(g, 20, 16, '0'); span(g, 17, 12, 19, '0'); span(g, 18, 15, 18, '0'); span(g, 19, 15, 18, '0'); span(g, 20, 16, 17, '0');
      span(g, 15, 14, 16, '3'); span(g, 16, 13, 17, '3'); span(g, 17, 13, 17, '3'); span(g, 18, 14, 16, '3'); span(g, 16, 14, 16, '2'); drop(g, 27, 3); });
}
// ---------- HIRNIX (Spiralaugen, kleiner O-Mund) ----------
make('hirnix',
  g => { box(g, 11, 21, 17, 26, '0'); box(g, 22, 21, 28, 26, '0'); span(g, 24, 12, 16, '3'); span(g, 24, 23, 27, '3'); put(g, 11, 23, '3'); put(g, 17, 23, '3'); put(g, 22, 23, '3'); put(g, 28, 23, '3'); },
  g => { box(g, 11, 21, 17, 26, '0'); box(g, 22, 21, 28, 26, '0'); chev(g, 12, 21, '>', 5); chev(g, 23, 21, '<', 5);
    box(g, 17, 27, 21, 29, '3'); span(g, 28, 18, 20, '2'); drop(g, 4, 21); });
// ---------- SCHLINGER (ein Auge im Profil) ----------
make('schlinger',
  g => { span(g, 5, 9, 12, '1'); span(g, 6, 9, 12, '3'); span(g, 7, 11, 12, '1'); },
  g => { span(g, 4, 8, 12, '1'); span(g, 5, 9, 12, '1'); span(g, 6, 9, 12, '1'); span(g, 7, 9, 12, '1'); chev(g, 9, 4, '>', 5); drop(g, 25, 1); });
// ---------- ZWICKEL (Stielaugen) ----------
make('zwickel',
  g => { box(g, 17, 12, 18, 14, '0'); box(g, 22, 12, 23, 14, '0'); span(g, 14, 15, 18, '3'); span(g, 14, 22, 25, '3'); },
  g => { box(g, 17, 12, 18, 14, '0'); box(g, 22, 12, 23, 14, '0'); chev(g, 16, 13, '>', 3); chev(g, 22, 13, '<', 3);
    put(g, 17, 28, '0'); put(g, 22, 28, '0'); span(g, 29, 18, 21, '0'); span(g, 28, 18, 21, '3'); span(g, 29, 17, 22, '3'); span(g, 30, 18, 21, '3'); span(g, 29, 19, 20, '1'); drop(g, 19, 4); });
// ---------- DRAKLING ----------
{
  const L = [[8, 14, 16], [9, 13, 17], [10, 13, 17], [11, 13, 17], [12, 13, 17], [13, 14, 16]], R = [[8, 22, 24], [9, 21, 25], [10, 21, 25], [11, 21, 25], [12, 21, 25], [13, 22, 24]];
  make('drakling',
    g => { fill(g, L, '1'); fill(g, R, '1'); span(g, 11, 13, 17, '3'); span(g, 11, 21, 25, '3'); put(g, 13, 10, '3'); put(g, 17, 10, '3'); put(g, 21, 10, '3'); put(g, 25, 10, '3'); },
    g => { fill(g, L, '1'); fill(g, R, '1'); chev(g, 13, 9, '>', 5); chev(g, 22, 9, '<', 5); span(g, 19, 7, 10, '3'); span(g, 20, 7, 10, '3'); put(g, 8, 19, '0'); drop(g, 31, 5); });
}
// ---------- RAMBOSS (48x48) ----------
make('ramboss',
  g => { span(g, 13, 20, 22, '1'); span(g, 13, 26, 28, '1'); span(g, 14, 20, 22, '3'); span(g, 14, 26, 28, '3'); },
  g => { box(g, 20, 11, 28, 14, '1'); chev(g, 20, 11, '>', 5); chev(g, 25, 11, '<', 5);
    span(g, 18, 23, 25, '3'); drop(g, 37, 0); });
// ---------- VULKANIS (Auge unter der Felsbraue, Schnauze links) ----------
make('vulkanis',
  g => { span(g, 12, 6, 10, '1'); },
  g => { span(g, 12, 6, 10, '1'); span(g, 13, 7, 10, '1'); chev(g, 7, 12, '>', 3); span(g, 19, 3, 6, '3'); drop(g, 8, 0); });
// ---------- HYDRAX ----------
{
  const L = [[8, 9, 10], [9, 8, 11], [10, 8, 11], [11, 9, 10]], R = [[8, 16, 17], [9, 16, 19], [10, 16, 19], [11, 16, 17]];
  make('hydrax',
    g => { fill(g, L, '1'); fill(g, R, '1'); span(g, 10, 8, 11, '3'); span(g, 10, 16, 19, '3'); },
    g => { fill(g, L, '1'); fill(g, R, '1'); chev(g, 8, 8, '>', 5); chev(g, 16, 8, '<', 5); span(g, 17, 8, 15, '3'); put(g, 10, 17, '0'); put(g, 13, 17, '0'); drop(g, 7, 2); });
}
// ---------- WALDKRON (ein Auge im Profil) ----------
make('waldkron',
  g => { span(g, 11, 8, 9, '1'); span(g, 12, 7, 10, '1'); span(g, 13, 7, 10, '1'); },
  g => { span(g, 11, 8, 9, '1'); span(g, 12, 7, 10, '1'); span(g, 13, 7, 10, '1'); span(g, 14, 7, 10, '1'); chev(g, 8, 11, '>', 5); span(g, 18, 4, 8, '3'); drop(g, 1, 9); });
// ---------- DRAKOR ----------
make('drakor',
  g => { span(g, 9, 12, 15, '1'); span(g, 10, 12, 15, '3'); span(g, 11, 13, 14, '1'); span(g, 9, 19, 22, '1'); span(g, 10, 19, 22, '3'); span(g, 11, 20, 21, '1'); },
  g => { span(g, 9, 12, 15, '1'); span(g, 10, 12, 15, '1'); span(g, 11, 13, 14, '1'); span(g, 9, 19, 22, '1'); span(g, 10, 19, 22, '1'); span(g, 11, 20, 21, '1'); span(g, 8, 11, 15, '1'); span(g, 8, 19, 22, '1'); chev(g, 12, 8, '>', 5); chev(g, 19, 8, '<', 5);
    span(g, 18, 5, 11, '3'); put(g, 6, 18, '0'); put(g, 9, 18, '0'); drop(g, 9, 0); });
// ---------- SCHEROX (breites Visier mit zwei Pupillen) ----------
make('scherox',
  g => { box(g, 17, 13, 18, 14, '0'); box(g, 21, 13, 22, 14, '0'); span(g, 14, 15, 18, '3'); span(g, 14, 21, 24, '3'); },
  g => { box(g, 17, 13, 18, 14, '0'); box(g, 21, 13, 22, 14, '0'); chev(g, 16, 13, '>', 3); chev(g, 21, 13, '<', 3); span(g, 24, 19, 21, '3'); span(g, 25, 18, 21, '3'); drop(g, 20, 4); });

// Prüfung: Masse, Zeichen, Umriss (deckende Pixel) wie das Original; _hurt darf zusätzlich nur den Tropfen (max. 8 Pixel) haben.
function validate() {
  const errs = [];
  for (const k in sprites) {
    const s = sprites[k], o = SRC[k.replace(/_(blink|hurt)$/, '')]; let extra = 0, diff = 0;
    if (s.w !== o.w || s.h !== o.h || s.px.length !== s.h) errs.push(k + ': Masse');
    s.px.forEach((r, y) => { if (r.length !== s.w || /[^.0123]/.test(r)) errs.push(k + ': Zeile ' + y); for (let x = 0; x < r.length; x++) { const a = r[x], b = o.px[y][x]; if (a !== b) diff++; if ((a === '.') !== (b === '.')) { if (b === '.') extra++; else errs.push(k + ': Loch im Umriss bei ' + x + ',' + y); } } });
    if (extra > (/_hurt$/.test(k) ? 8 : 0)) errs.push(k + ': ' + extra + ' Pixel ausserhalb des Umrisses');
    if (diff < 4) errs.push(k + ': unterscheidet sich kaum vom Original (' + diff + ' Pixel)');
  }
  return errs;
}
const errs = validate(); if (errs.length) throw new Error('art_expr3: ' + errs.join('; '));
module.exports = { sprites };
