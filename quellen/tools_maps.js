// Kartenübersicht: node tools_maps.js <html> <outdir> [mapIdRegex] [scale]
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
(async () => {
  const file = path.resolve(process.argv[2] || 'out/Leinenmeister.html'), out = process.argv[3] || 'out/maps', re = new RegExp(process.argv[4] || '.'), sc = +(process.argv[5] || 2);
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1600, height: 1200 } });
  p.on('pageerror', e => console.log('PAGEERROR', e.message));
  await p.goto('file://' + file); await p.waitForFunction(() => typeof Engine !== 'undefined' && Engine.ticks > 2);
  const ids = await p.evaluate(() => DB.maps.map(m => m.id));
  for (const id of ids.filter(i => re.test(i))) {
    const dim = await p.evaluate(({ id, sc }) => {
      const m = Data.map(id); let c = document.getElementById('ov'); if (!c) { c = document.createElement('canvas'); c.id = 'ov'; c.style.cssText = 'position:fixed;left:0;top:0;z-index:99999;image-rendering:pixelated'; document.body.appendChild(c); }
      c.width = m.w * 16; c.height = m.h * 16; c.style.width = m.w * 16 * sc + 'px'; c.style.height = m.h * 16 * sc + 'px';
      const old = Gfx.ctx, x = c.getContext('2d'); Gfx.ctx = x;
      for (const layer of ['ground', 'deco', 'objects']) for (let ty = 0; ty < m.h; ty++) for (let tx = 0; tx < m.w; tx++) { const t = m.layers[layer][ty * m.w + tx]; if (t) World.drawTile(t, tx * 16, ty * 16); }
      for (const e of m.events) { if (e.sprite && DB.sprites[e.sprite]) Gfx.spr(e.sprite, e.x * 16, e.y * 16); x.strokeStyle = '#06f'; x.strokeRect(e.x * 16 + 1.5, e.y * 16 + 1.5, 13, 13); }
      for (const n of m.npcs) { const cs = Data.charset(n.charset); if (cs) Gfx.spr(({ down: cs.d, up: cs.u, left: cs.s, right: cs.s })[n.dir || 'down'][0], n.x * 16, n.y * 16); x.strokeStyle = n.trainer ? '#f00' : '#f80'; x.strokeRect(n.x * 16 + .5, n.y * 16 + .5, 15, 15); }
      for (const w of m.warps) { x.strokeStyle = '#f0f'; x.strokeRect(w.x * 16 + 2.5, w.y * 16 + 2.5, 11, 11); }
      const enc = m.layers.encounter; x.fillStyle = 'rgba(255,0,0,.18)'; for (let i = 0; i < enc.length; i++) if (enc[i]) x.fillRect((i % m.w) * 16, Math.floor(i / m.w) * 16, 16, 16);
      x.fillStyle = 'rgba(0,0,0,.55)'; x.font = '7px sans-serif'; for (let tx = 0; tx < m.w; tx++) x.fillText(tx, tx * 16 + 2, 7); for (let ty = 0; ty < m.h; ty++) x.fillText(ty, 1, ty * 16 + 14);
      Gfx.ctx = old; return { w: m.w * 16 * sc, h: m.h * 16 * sc };
    }, { id, sc });
    await p.setViewportSize({ width: Math.max(200, dim.w), height: Math.max(200, dim.h) });
    await (await p.$('#ov')).screenshot({ path: path.join(out, id + '.png') });
  }
  await b.close(); console.log('ok', ids.filter(i => re.test(i)).length);
})();
