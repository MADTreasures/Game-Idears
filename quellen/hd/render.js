// Rendert HD-Animoras als Vorschau: node render.js <id...> -> out/<id>.png (vorne normal/blinzeln/getroffen, hinten, Symbol)
'use strict';
const { Painter, encodePNG, downscale } = require('./hdpaint.js'); const fs = require('fs'), path = require('path');
const zlib = require('zlib');
// Vorderansicht in der Endgrösse (4 x logische Grösse); Rückansicht logisch 2 x so gross (wie bisher im Kampf), gezeichnet
// in halben Koordinaten mit scale 2 – also mit doppelt so vielen Bildpunkten.
// Rückansicht: immer 64x64 Game-Boy-Pixel (256 Bildpunkte), gezeichnet in Koordinaten 0..128 mit scale 2.
function draw(def, which, kind) { const back = which === 'back', S = back ? 256 : def.size; const P = new Painter(S, S, back ? 2 : 1); def[which](P, kind); return P; }
function build(id) {
  const def = require('./mon/' + id + '.js'), out = {};
  for (const k of ['n', 'b', 'h']) out['front_' + k] = draw(def, 'front', k);
  out.back = draw(def, 'back');
  const f = out.front_n, icon = downscale(f.rgb, f.W, f.H, 64, 64); out.icon = { W: 64, H: 64, rgb: icon };
  return out;
}
module.exports = { build };
if (require.main === module) {
  fs.mkdirSync(path.join(__dirname, 'out'), { recursive: true });
  for (const id of process.argv.slice(2)) {
    const o = build(id), list = [o.front_n, o.front_b, o.front_h, o.back, o.icon];
    // Vorschau: alles nebeneinander auf hellem Grund, dazu verkleinert wie im Spiel auf einem kleinen Bildschirm
    const gap = 12, W = list.reduce((s, p) => s + p.W + gap, gap), H = Math.max(...list.map(p => p.H)) + gap * 2, buf = new Uint8ClampedArray(W * H * 4);
    for (let i = 0; i < W * H; i++) { buf[i * 4] = 236; buf[i * 4 + 1] = 242; buf[i * 4 + 2] = 228; buf[i * 4 + 3] = 255; }
    let x0 = gap; for (const p of list) { for (let y = 0; y < p.H; y++) for (let x = 0; x < p.W; x++) { const s = (y * p.W + x) * 4; if (!p.rgb[s + 3]) continue; const d = ((y + gap) * W + x + x0) * 4; buf[d] = p.rgb[s]; buf[d + 1] = p.rgb[s + 1]; buf[d + 2] = p.rgb[s + 2]; } x0 += p.W + gap; }
    fs.writeFileSync(path.join(__dirname, 'out', id + '.png'), encodePNG(W, H, buf)); console.log('out/' + id + '.png', W + 'x' + H);
  }
}
