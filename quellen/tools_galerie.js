// Übersicht aller Animoras als Bildseiten (PNG): Nummer, Bild, Name, Art, Typen und Entwicklung.
// Aufruf:  node tools_galerie.js <Spiel.html> <Ausgabeordner> [proSeite=15] [Spalten=3]
// Die Daten und Bilder kommen direkt aus der HTML-Datei – die Seiten zeigen also genau den Stand dieser Datei.
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
const [file, outDir, perArg, colArg] = process.argv.slice(2);
if (!file || !outDir) { console.error('Aufruf: node tools_galerie.js <Spiel.html> <Ausgabeordner> [proSeite] [Spalten]'); process.exit(1); }
const PER = +perArg || 15, COLS = +colArg || 3;
(async () => {
  fs.mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch(), page = await (await browser.newContext({ viewport: { width: COLS * 272 + 48, height: 900 }, deviceScaleFactor: 2 })).newPage();
  await page.goto('file://' + path.resolve(file)); await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.ticks > 2 && (typeof Gfx.loadHD !== 'function' || Gfx.hdDone));
  const pages = await page.evaluate(([PER, COLS]) => {
    Engine.manual = true;
    const P = Gfx.pal.map(c => 'rgb(' + c.join(',') + ')'), name = id => Data.hasMon(id) ? Data.mon(id).name : id, pad3 = n => String(n).padStart(3, '0');
    const from = {}; for (const m of DB.monsters) for (const e of m.evolutions) if (Data.hasMon(e.to)) from[e.to] = { id: m.id, level: e.level | 0 };
    const css = document.createElement('style');
    css.textContent = '#gal{position:absolute;left:0;top:0;z-index:99999;background:' + P[0] + ';color:' + P[3] + ';font-family:Inter,Arial,sans-serif;width:' + (COLS * 272 + 48) + 'px}' +
      '#gal .pg{padding:24px 24px 20px;box-sizing:border-box}#gal h1{margin:0;font-size:30px;font-weight:900;letter-spacing:1px}#gal .sub{font-size:17px;font-weight:600;color:' + P[2] + ';margin:4px 0 18px}' +
      '#gal .grid{display:grid;grid-template-columns:repeat(' + COLS + ',1fr);gap:16px}#gal .card{border:3px solid ' + P[3] + ';border-radius:10px;background:' + (Opt.hd !== false ? '#ffffff' : '#f4fde9') + ';padding:10px 8px 12px;text-align:center;box-shadow:4px 4px 0 ' + P[2] + '}' +
      '#gal .no{font-size:15px;font-weight:800;color:' + P[2] + ';text-align:left;padding-left:4px}#gal .pic{height:196px;display:flex;align-items:flex-end;justify-content:center}' +
      '#gal canvas{image-rendering:pixelated;display:block}#gal .pic canvas+canvas{margin-left:-6px;opacity:.95}#gal .nm{font-size:25px;font-weight:900;margin-top:6px}#gal .kd{font-size:14px;font-weight:600;color:' + P[2] + ';margin-top:1px}' +
      '#gal .ty{margin-top:8px;display:flex;gap:6px;justify-content:center;flex-wrap:wrap}#gal .ty span{background:' + P[2] + ';color:' + P[0] + ';font-size:14px;font-weight:800;border-radius:6px;padding:3px 9px;letter-spacing:.5px}' +
      '#gal .ev{margin-top:8px;font-size:14px;font-weight:600;line-height:1.35;min-height:38px}#gal .ev b{font-weight:900}#gal .ft{margin-top:16px;font-size:13px;font-weight:600;color:' + P[2] + ';text-align:right}';
    document.head.appendChild(css);
    const gal = document.createElement('div'); gal.id = 'gal'; document.body.appendChild(gal);
    const n = DB.monsters.length, total = Math.ceil(n / PER), ids = [];
    for (let p = 0; p < total; p++) {
      const list = DB.monsters.slice(p * PER, (p + 1) * PER), pg = document.createElement('div'); pg.className = 'pg'; pg.id = 'gal-' + (p + 1); ids.push(pg.id);
      pg.innerHTML = '<h1>' + DB.meta.title.toUpperCase() + '</h1><div class="sub">Alle ' + n + ' Animoras · Seite ' + (p + 1) + ' von ' + total + ' · Nr. ' + pad3(list[0].no) + '–' + pad3(list[list.length - 1].no) + '</div><div class="grid"></div><div class="ft">Stand: Version ' + LM_VERSION + '</div>';
      const grid = pg.querySelector('.grid');
      for (const m of list) {
        // Farbige HD-Bilder (Vorderansicht gross, Rückansicht klein daneben), sonst die klassischen Bilder 4x
        const copy = (src, w, h) => { const cv = document.createElement('canvas'); cv.width = src.width; cv.height = src.height; cv.getContext('2d').drawImage(src, 0, 0); cv.style.width = w + 'px'; cv.style.height = h + 'px'; return cv; };
        const hd = typeof Gfx.mon === 'function' && Opt.hd !== false && Gfx.hd && Gfx.hd[m.sprites.front], cvs = [];
        if (hd) { const f = Gfx.mon(m.sprites.front), b = Gfx.mon(m.sprites.back), fs = 176 / f.width, bs = 72 / b.width; cvs.push(copy(f, f.width * fs, f.height * fs), copy(b, b.width * bs, b.height * bs)); }
        else { const src = Gfx.get(m.sprites.front); cvs.push(copy(src, src.width * 4, src.height * 4)); }
        const ev = []; if (from[m.id]) ev.push('aus <b>' + name(from[m.id].id) + '</b> (Lv. ' + from[m.id].level + ')');
        for (const e of m.evolutions) if (Data.hasMon(e.to)) ev.push('wird ab Lv. ' + (e.level | 0) + ' zu <b>' + name(e.to) + '</b>');
        const card = document.createElement('div'); card.className = 'card';
        card.innerHTML = '<div class="no">Nr. ' + pad3(m.no) + '</div><div class="pic"></div><div class="nm">' + m.name + '</div><div class="kd">' + (m.kind || '') + '</div><div class="ty">' + m.types.map(t => '<span>' + (Data.idx.types[t] ? Data.idx.types[t].name : t).toUpperCase() + '</span>').join('') + '</div><div class="ev">' + (ev.join('<br>') || '&nbsp;') + '</div>';
        cvs.forEach(cv => card.querySelector('.pic').appendChild(cv)); grid.appendChild(card);
      }
      gal.appendChild(pg);
    }
    return ids;
  }, [PER, COLS]);
  await page.evaluate(() => document.fonts && document.fonts.ready);
  for (let i = 0; i < pages.length; i++) { const f = path.join(outDir, 'Animoras-Seite-' + (i + 1) + '.png'); await (await page.$('#' + pages[i])).screenshot({ path: f }); console.log('OK ' + f + '  ' + (fs.statSync(f).size / 1024).toFixed(0) + ' KB'); }
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
