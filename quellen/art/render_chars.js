// Renders contact sheets for art_chars.js (dev helper for the art fork)
'use strict';
const path = require('path');
const B = path.join(__dirname, '..');
delete require.cache[require.resolve('./art_chars.js')];
const { sprites } = require('./art_chars.js');
const { sheet, validate, Img } = require(path.join(B, 'tools/png.js'));
const errs = validate(sprites);
if (errs.length) { console.log('VALIDATION ERRORS:\n' + errs.join('\n')); }
const cKeys = Object.keys(sprites).filter(k => k.startsWith('c_'));
const tKeys = Object.keys(sprites).filter(k => k.startsWith('tr_'));
const which = process.argv[2] || 'all';
if ((which === 'all' || which === 'c') && cKeys.length) console.log(sheet(sprites, cKeys, path.join(B, 'out/chars_sheet.png'), { scale: 5, cols: 6 }));
if ((which === 'all' || which === 't') && tKeys.length) console.log(sheet(sprites, tKeys, path.join(B, 'out/trainers_sheet.png'), { scale: 4, cols: 4 }));
// in-game look: figures on light ground at 3x (how they will actually appear)
if (which === 'all' || which === 'c') {
  const names = [...new Set(cKeys.map(k => k.split('_')[1]))];
  const sc = 3, img = new Img(names.length * 20 * sc, 4 * 20 * sc, [224, 248, 208]);
  names.forEach((n, i) => {
    ['d0', 'd1', 's0', 'u0'].forEach((f, j) => img.sprite(sprites['c_' + n + '_' + f], (i * 20 + 2) * sc, (j * 20 + 2) * sc, sc, false));
  });
  img.save(path.join(B, 'out/chars_ingame.png'));
}
console.log('chars:', cKeys.length, 'portraits:', tKeys.length, 'errors:', errs.length);
