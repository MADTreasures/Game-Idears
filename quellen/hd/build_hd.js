// Baut die HD-Bilder aller Animoras mit eigener Zeichnung (hd/mon/<id>.js) für DB.hd (wird von data/make_data.js aufgerufen).
// Je Animora: Vorderansicht, Blinzeln und "getroffen" (als kleine Ausschnitte über der Vorderansicht), Rückansicht, Symbol.
// Ergebnis: { spriteKey: { w, h, png } | { w, h, base, x, y, png } } – w/h = Grösse in Game-Boy-Pixeln (Bild = 4 x so gross).
// Zwischenspeicher hd/cache/<id>.json (neu gezeichnet wird nur, wenn sich Zeichnung oder Werkzeug ändern).
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const { encodePNG } = require('./hdpaint.js');
const { build } = require('./render.js');
const DIR = __dirname, CACHE = path.join(DIR, 'cache');
const toolHash = crypto.createHash('sha1').update(fs.readFileSync(path.join(DIR, 'hdpaint.js'))).update(fs.readFileSync(path.join(DIR, 'render.js'))).digest('hex');
const url = (W, H, rgb) => 'data:image/png;base64,' + encodePNG(W, H, rgb).toString('base64');
function patch(base, v) {
  let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
  for (let y = 0; y < base.H; y++) for (let x = 0; x < base.W; x++) { const i = (y * base.W + x) * 4; if (base.rgb[i] !== v.rgb[i] || base.rgb[i + 1] !== v.rgb[i + 1] || base.rgb[i + 2] !== v.rgb[i + 2] || base.rgb[i + 3] !== v.rgb[i + 3]) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); } }
  if (x1 < 0) return null;
  const w = x1 - x0 + 1, h = y1 - y0 + 1, out = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const s = ((y + y0) * v.W + x + x0) * 4, d = (y * w + x) * 4; for (let k = 0; k < 4; k++) out[d + k] = v.rgb[s + k]; }
  return { x: x0, y: y0, png: url(w, h, out) };
}
module.exports = function buildHD(monsters) {
  fs.mkdirSync(CACHE, { recursive: true });
  const out = {}, done = [];
  for (const m of monsters) {
    const file = path.join(DIR, 'mon', m.id + '.js'); if (!fs.existsSync(file)) continue;
    const hash = crypto.createHash('sha1').update(toolHash).update(fs.readFileSync(file)).digest('hex'), cf = path.join(CACHE, m.id + '.json');
    let e = null; try { const c = JSON.parse(fs.readFileSync(cf, 'utf8')); if (c.hash === hash) e = c.entries; } catch (err) { /* neu zeichnen */ }
    if (!e) {
      delete require.cache[require.resolve(file)];
      const r = build(m.id), f = r.front_n, L = f.W / 4;
      e = { front: { w: L, h: L, png: url(f.W, f.H, f.rgb) }, back: { w: r.back.W / 4, h: r.back.H / 4, png: url(r.back.W, r.back.H, r.back.rgb) }, icon: { w: 16, h: 16, png: url(64, 64, r.icon.rgb) } };
      const b = patch(f, r.front_b), h = patch(f, r.front_h); if (b) e.blink = Object.assign({ w: L, h: L }, b); if (h) e.ouch = Object.assign({ w: L, h: L }, h);
      fs.writeFileSync(cf, JSON.stringify({ hash, entries: e }));
    }
    const sp = m.sprites;
    if (sp.front) out[sp.front] = e.front; if (sp.back) out[sp.back] = e.back; if (sp.icon) out[sp.icon] = e.icon;
    if (sp.blink && e.blink) out[sp.blink] = Object.assign({ base: sp.front }, e.blink); if (sp.ouch && e.ouch) out[sp.ouch] = Object.assign({ base: sp.front }, e.ouch);
    done.push(m.id);
  }
  return { hd: out, done };
};
