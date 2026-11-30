// Kontaktbogen: node tools_sheet.js <modul.js> <out.png> [filterRegex] [scale] [cols]
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const mod = require(path.resolve(process.argv[2])), out = process.argv[3], re = new RegExp(process.argv[4] || '.'), sc = +(process.argv[5] || 3), cols = +(process.argv[6] || 12);
  const keys = Object.keys(mod.sprites).filter(k => re.test(k)); const sp = {}; keys.forEach(k => sp[k] = mod.sprites[k]);
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1400, height: 900 } });
  await p.setContent('<body style="margin:0;background:#888"><canvas id=c></canvas></body>');
  const dim = await p.evaluate(({ sp, sc, cols }) => {
    const keys = Object.keys(sp), mw = Math.max(...keys.map(k => sp[k].w)), mh = Math.max(...keys.map(k => sp[k].h)), cw = Math.max(mw * sc + 8, 74), ch = mh * sc + 18;
    const c = document.getElementById('c'); c.width = cols * cw; c.height = Math.ceil(keys.length / cols) * ch; const x = c.getContext('2d');
    x.fillStyle = '#9bbc0f'; x.fillRect(0, 0, c.width, c.height); const pal = ['#e0f8d0', '#88c070', '#346856', '#081820'];
    keys.forEach((k, i) => { const s = sp[k], ox = (i % cols) * cw + 4, oy = Math.floor(i / cols) * ch + 2;
      x.fillStyle = '#c8e8a8'; x.fillRect(ox, oy, s.w * sc, s.h * sc);
      s.px.forEach((r, yy) => { for (let xx = 0; xx < r.length; xx++) { const ch2 = r[xx]; if (ch2 === '.') continue; x.fillStyle = pal[+ch2]; x.fillRect(ox + xx * sc, oy + yy * sc, sc, sc); } });
      x.fillStyle = '#000'; x.font = '9px sans-serif'; x.fillText(k.replace(/^(t_|mon_|c_|s_|i_)/, '').substr(0, 15), ox, oy + s.h * sc + 10); });
    return { w: c.width, h: c.height };
  }, { sp, sc, cols });
  await p.setViewportSize({ width: Math.min(2000, dim.w), height: Math.min(4000, dim.h) });
  await (await p.$('#c')).screenshot({ path: out }); await b.close(); console.log(out, keys.length, dim);
})();
