// Mimik-Frames (Blinzeln, Getroffen) für 14 Monster aus art_mon3b.js / art_mon3c.js und zwei Wurf-Frames des Spielers.
// Jedes Bild ist das Basis-Sprite mit gezielt überschriebenen Pixeln (gleicher Umriss, nur Gesicht und kleine Details).
'use strict';
const A = require('./art_mon3b.js').sprites, B = require('./art_mon3c.js').sprites, C = require('./art_chars.js').sprites;
const sprites = {};
const grid = s => s.px.map(r => r.split(''));
const put = (g, x, y, ch) => { if (y >= 0 && y < g.length && x >= 0 && x < g[0].length) g[y][x] = ch; };
// Schreibt eine Zeichenfolge ab (x, y); '~' lässt das Feld unverändert.
const row = (g, y, x, str) => { for (let i = 0; i < str.length; i++) if (str[i] !== '~') put(g, x + i, y, str[i]); };
const fill = (g, x0, y0, x1, y1, ch) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) put(g, x, y, ch); };
// Schweisstropfen 3x4 (nur auf freie, durchsichtige Felder).
const drop = (g, x, y) => { const d = ['~3~', '303', '303', '~3~']; d.forEach((r, j) => { for (let i = 0; i < 3; i++) if (r[i] !== '~' && g[y + j] && g[y + j][x + i] === '.') g[y + j][x + i] = r[i]; }); };
// Kleiner Treffer-Stern 5x5 (nur auf freie Felder).
const star = (g, x, y) => { const d = ['~~3~~', '~303~', '30003', '~303~', '~~3~~']; d.forEach((r, j) => { for (let i = 0; i < 5; i++) if (r[i] !== '~' && g[y + j] && g[y + j][x + i] === '.') g[y + j][x + i] = r[i]; }); };
function make(src, id, blink, hurt) {
  const base = src['mon_' + id + '_front']; if (!base) throw new Error('Basis fehlt: ' + id);
  for (const [suffix, fn] of [['blink', blink], ['hurt', hurt]]) { const g = grid(base); fn(g); sprites['mon_' + id + '_front_' + suffix] = { w: base.w, h: base.h, px: g.map(r => r.join('')) }; }
}

// ---------- art_mon3b ----------
make(A, 'glaziel', g => {
  row(g, 9, 8, '0000'); row(g, 10, 7, '00000'); row(g, 11, 7, '33333'); row(g, 12, 9, '00');
  row(g, 9, 14, '0000'); row(g, 10, 14, '00000'); row(g, 11, 14, '33333'); row(g, 12, 15, '00');
}, g => {
  row(g, 9, 8, '3300'); row(g, 10, 7, '00033'); row(g, 11, 8, '3300'); row(g, 12, 9, '00');
  row(g, 9, 14, '0033'); row(g, 10, 14, '33000'); row(g, 11, 14, '00330'); row(g, 12, 15, '00');
  row(g, 16, 5, '33'); row(g, 17, 4, '3333');
  drop(g, 0, 8);
});
make(A, 'lakengraf', g => {
  row(g, 13, 12, '00000'); row(g, 14, 12, '33333'); row(g, 15, 13, '000');
  row(g, 13, 23, '00000'); row(g, 14, 23, '33333'); row(g, 15, 24, '000');
}, g => {
  row(g, 13, 12, '33000'); row(g, 14, 12, '00330'); row(g, 15, 12, '33000');
  row(g, 13, 23, '00033'); row(g, 14, 23, '03300'); row(g, 15, 23, '00033');
  put(g, 16, 19, '0'); row(g, 19, 18, '3333'); row(g, 20, 17, '332233'); row(g, 21, 18, '3333'); put(g, 22, 21, '0');
  drop(g, 8, 3);
});
make(A, 'geniux', g => {
  row(g, 23, 12, '3330'); row(g, 23, 24, '0333');
}, g => {
  row(g, 22, 12, '3300'); row(g, 23, 12, '0033'); row(g, 24, 12, '3300');
  row(g, 22, 24, '0033'); row(g, 23, 24, '3300'); row(g, 24, 24, '0033');
  row(g, 27, 18, '3333'); row(g, 28, 18, '3223'); row(g, 29, 18, '3333');
  drop(g, 31, 24);
});
make(A, 'wuergon', g => {
  row(g, 6, 15, '11'); row(g, 7, 14, '333'); row(g, 6, 24, '11'); row(g, 7, 24, '333');
}, g => {
  row(g, 6, 15, '33'); row(g, 7, 14, '331'); row(g, 6, 24, '33'); row(g, 7, 24, '133');
  drop(g, 2, 5); star(g, 33, 1);
});
make(A, 'socki', g => {
  fill(g, 17, 11, 20, 15, '0'); put(g, 17, 15, '1'); row(g, 13, 17, '3003'); row(g, 14, 18, '33');
  fill(g, 24, 11, 27, 15, '0'); row(g, 13, 24, '3003'); row(g, 14, 25, '33');
}, g => {
  fill(g, 17, 11, 20, 15, '0'); put(g, 17, 15, '1'); row(g, 12, 17, '33'); row(g, 13, 19, '33'); row(g, 14, 17, '33');
  fill(g, 24, 11, 27, 15, '0'); row(g, 12, 26, '33'); row(g, 13, 24, '33'); row(g, 14, 26, '33');
  put(g, 20, 16, '0'); put(g, 24, 16, '0'); row(g, 16, 21, '333'); row(g, 17, 20, '33333'); row(g, 18, 21, '333');
  drop(g, 12, 10);
});
make(A, 'sockrates', g => {
  row(g, 10, 12, '0000'); row(g, 11, 12, '3333'); row(g, 12, 13, '00');
}, g => {
  row(g, 10, 12, '0033'); row(g, 11, 12, '3300'); row(g, 12, 12, '0033');
  row(g, 16, 8, '333'); put(g, 9, 17, '3');
  drop(g, 2, 6);
});
make(A, 'kissi', g => {
  row(g, 22, 11, '000000'); row(g, 23, 11, '333333'); row(g, 24, 12, '0000');
  row(g, 22, 23, '000000'); row(g, 23, 23, '333333'); row(g, 24, 24, '0000');
}, g => {
  row(g, 22, 11, '333000'); row(g, 23, 11, '000333'); row(g, 24, 11, '333000');
  row(g, 22, 23, '000333'); row(g, 23, 23, '333000'); row(g, 24, 23, '000333');
  row(g, 28, 18, '3333'); row(g, 29, 17, '322223'); row(g, 30, 18, '3333');
  fill(g, 0, 1, 5, 4, '.'); fill(g, 6, 6, 10, 8, '.');      // hellwach: die "z" verschwinden
  star(g, 1, 2);
});
make(A, 'albtraum', g => {
  fill(g, 9, 23, 15, 27, '2'); fill(g, 24, 23, 30, 27, '2');
  row(g, 25, 10, '333'); row(g, 26, 13, '33'); row(g, 26, 25, '33'); row(g, 25, 27, '333');
}, g => {
  fill(g, 9, 23, 15, 27, '2'); fill(g, 24, 23, 30, 27, '2');
  row(g, 23, 10, '00'); row(g, 24, 12, '00'); row(g, 25, 14, '00'); row(g, 26, 12, '00'); row(g, 27, 10, '00');
  row(g, 23, 28, '00'); row(g, 24, 26, '00'); row(g, 25, 24, '00'); row(g, 26, 26, '00'); row(g, 27, 28, '00');
  row(g, 32, 13, '33333333333'); row(g, 33, 13, '03030303030'); row(g, 34, 13, '33333333333');
  drop(g, 36, 22);
});

// ---------- art_mon3c ----------
make(B, 'nebling', g => {
  fill(g, 12, 12, 16, 17, '0'); row(g, 14, 12, '3~~~3'); row(g, 15, 13, '333');
  fill(g, 22, 12, 26, 17, '0'); row(g, 14, 22, '3~~~3'); row(g, 15, 23, '333');
}, g => {
  fill(g, 12, 12, 16, 17, '0'); row(g, 12, 12, '33'); put(g, 14, 13, '3'); row(g, 14, 15, '33'); put(g, 14, 15, '3'); row(g, 16, 12, '33');
  fill(g, 22, 12, 26, 17, '0'); row(g, 12, 25, '33'); put(g, 24, 13, '3'); row(g, 14, 22, '33'); put(g, 24, 15, '3'); row(g, 16, 25, '33');
  put(g, 17, 20, '0'); put(g, 22, 20, '0'); row(g, 20, 18, '3333'); row(g, 21, 17, '333333'); row(g, 22, 18, '3333');
  drop(g, 33, 2);
});
make(B, 'orakli', g => {
  fill(g, 13, 14, 16, 17, '0'); row(g, 15, 13, '3~~3'); row(g, 16, 14, '33');
  fill(g, 22, 14, 25, 17, '0'); row(g, 15, 22, '3~~3'); row(g, 16, 23, '33');
}, g => {
  fill(g, 13, 14, 16, 17, '0'); row(g, 14, 13, '33'); row(g, 15, 15, '33'); row(g, 16, 13, '33');
  fill(g, 22, 14, 25, 17, '0'); row(g, 14, 24, '33'); row(g, 15, 22, '33'); row(g, 16, 24, '33');
  put(g, 17, 21, '0'); put(g, 22, 21, '0'); row(g, 21, 18, '3333'); row(g, 22, 17, '333333'); row(g, 23, 18, '3333');
  drop(g, 3, 12);
});
make(B, 'schraubi', g => {
  fill(g, 13, 8, 16, 12, '1'); row(g, 10, 13, '3~~3'); row(g, 11, 14, '33');
}, g => {
  fill(g, 13, 8, 16, 12, '1'); row(g, 9, 13, '33'); row(g, 10, 15, '33'); row(g, 11, 13, '33');
  put(g, 23, 10, '1'); put(g, 26, 10, '1'); row(g, 11, 24, '11'); row(g, 9, 25, '33'); row(g, 10, 23, '33'); row(g, 11, 25, '33');
  put(g, 15, 13, '1'); put(g, 23, 13, '1'); row(g, 13, 16, '3333333'); row(g, 14, 16, '3000003');
  drop(g, 36, 4);
});
make(B, 'bohrox', g => {
  put(g, 6, 18, '0'); row(g, 18, 9, '00'); row(g, 19, 5, '033330'); row(g, 20, 7, '000');
  row(g, 18, 15, '00'); row(g, 19, 15, '3333'); row(g, 20, 16, '000');
}, g => {
  row(g, 18, 6, '03300'); row(g, 19, 5, '000033'); row(g, 20, 7, '330');
  row(g, 18, 15, '0033'); row(g, 19, 15, '3300'); row(g, 20, 16, '033');
  row(g, 21, 15, '333'); row(g, 22, 15, '323'); row(g, 23, 15, '333');
  drop(g, 1, 12);
});
make(B, 'pilzling', g => {
  fill(g, 14, 24, 17, 28, '0'); row(g, 26, 14, '3333');
  row(g, 25, 22, '0000'); row(g, 26, 22, '3333'); row(g, 27, 23, '00');
}, g => {
  fill(g, 14, 24, 17, 28, '0'); row(g, 25, 14, '33'); row(g, 26, 16, '33'); row(g, 27, 14, '33');
  row(g, 25, 22, '0033'); row(g, 26, 22, '3300'); row(g, 27, 22, '0033');
  put(g, 16, 31, '0'); put(g, 22, 33, '0'); row(g, 31, 18, '333'); row(g, 32, 17, '32223'); row(g, 33, 18, '333');
  drop(g, 5, 23);
});
make(B, 'fungor', g => {
  row(g, 23, 14, '000'); row(g, 24, 14, '333'); row(g, 25, 14, '000');
  row(g, 23, 23, '000'); row(g, 24, 23, '333'); row(g, 25, 23, '000');
}, g => {
  row(g, 23, 14, '300'); row(g, 24, 14, '033'); row(g, 25, 14, '300');
  row(g, 23, 23, '003'); row(g, 24, 23, '330'); row(g, 25, 23, '003');
  fill(g, 16, 27, 23, 29, '3'); row(g, 28, 18, '2222'); put(g, 15, 28, '3'); put(g, 24, 28, '3');
  drop(g, 2, 19);
});

// ---------- Spieler im Kampf (Rückansicht 28x28): Ausholen und Wurf ----------
(() => {
  const base = C.tr_hero_back; if (!base) throw new Error('tr_hero_back fehlt');
  // b) Ausholen: Hand mit dem Leinengriff ist nach hinten/unten gezogen (drei Zeilen tiefer, Arm angewinkelt).
  const b = grid(base);
  ['......', '......', '......', '......', '..333.', '33...3', '33...3', '33...3', '33...3', '333333', '.30003', '.30003', '333333'].forEach((r, y) => row(b, y, 22, r));
  sprites.tr_hero_back_b = { w: base.w, h: base.h, px: b.map(r => r.join('')) };
  // c) Wurf: Oberkörper leicht vorgebeugt (Kopf 1 Pixel nach rechts), Arm ganz gestreckt, Hand offen – die Leine ist losgelassen.
  const c = grid(base);
  for (let y = 0; y <= 13; y++) { const old = base.px[y]; for (let x = 0; x <= 22; x++) c[y][x] = x === 0 ? '.' : old[x - 1]; }
  ['.333.', '30003', '30003', '33333', '31113', '31113', '31113', '31113', '31113', '31113', '31113', '31113', '31113', '11113'].forEach((r, y) => row(c, y, 23, r));
  sprites.tr_hero_back_c = { w: base.w, h: base.h, px: c.map(r => r.join('')) };
})();

// ---------- Prüfung ----------
function validate() {
  const errs = [];
  for (const k in sprites) { const s = sprites[k]; if (s.px.length !== s.h) errs.push(k + ': ' + s.px.length + ' Zeilen statt ' + s.h); s.px.forEach((r, i) => { if (r.length !== s.w) errs.push(k + ' Zeile ' + i + ': Länge ' + r.length); if (/[^.0123]/.test(r)) errs.push(k + ' Zeile ' + i + ': ungültiges Zeichen'); }); }
  return errs;
}
const errs = validate(); if (errs.length) throw new Error('art_expr4: ' + errs.join('; '));
module.exports = { sprites, validate };
