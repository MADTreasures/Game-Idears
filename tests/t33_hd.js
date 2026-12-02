// Version 1.5: Animoras neu gezeichnet – farbig in 4-facher Auflösung (HD, quellen/hd). Geprüft werden die Engine
// (interne Auflösung k, HD-Bilder aus DB.hd, logische Grössen, Silhouette/Blitz/Spiegeln, Blenden), dass ALLE Animoras eine
// HD-Zeichnung haben, die Darstellung im Kampf und in den Menüs, die Option FARBIG/KLASSIK, die Anzeige auf einem Handy
// und die Editor-Datei.
const { open, ff, press, mash, snap, montage, newGame } = require('./lib.js');
const { chromium } = require('playwright'); const fs = require('fs');
const ok = (c, msg) => { console.log((c ? 'PASS ' : 'FAIL ') + msg); if (!c) process.exitCode = 1; };
const FILE = require('./lib.js').FILE;
(async () => {
  const { browser, page, errors: errs0 } = await open();
  // Diese Browser-Warnung entsteht nur, weil der Test Bilder mehrfach Pixel für Pixel ausliest (das Spiel tut das nie).
  const errors = { get length() { return errs0.filter(e => !/willReadFrequently/.test(e)).length; }, slice: (a, b) => errs0.filter(e => !/willReadFrequently/.test(e)).slice(a, b) };
  const ev = (f, a) => page.evaluate(f, a);
  await page.waitForFunction(() => Gfx.hdDone, null, { timeout: 15000 });
  await newGame(page);

  // ---------- 1) Engine und Daten ----------
  const e = await ev(() => ({ k: Gfx.k, w: Gfx.cv.width, h: Gfx.cv.height, hd: Opt.hd, css: Shell.canvas.style.width }));
  ok(e.hd === true && e.k === 4 && e.w === 640 && e.h === 576, 'Standard FARBIG: interne Auflösung 4 Bildpunkte je Game-Boy-Pixel (' + e.w + 'x' + e.h + ', Anzeige ' + e.css + ')');
  const all = await ev(() => {
    const bad = [], miss = [];
    for (const m of DB.monsters) {
      const sp = m.sprites; if (!DB.hd[sp.front]) { miss.push(m.id); continue; }
      for (const k of ['front', 'blink', 'ouch', 'back', 'icon']) {
        const key = sp[k]; if (!key) continue; const c = Gfx.hd[key], d = DB.hd[key];
        if (!c || !d) { bad.push(m.id + ': ' + k + ' fehlt'); continue; }
        const L = k === 'back' ? 64 : k === 'icon' ? 16 : DB.sprites[sp.front].w;
        if (Gfx.dw(c) !== L || Gfx.dh(c) !== L || c.width !== L * 4 || c.height !== L * 4) bad.push(key + ': ' + c.width + 'x' + c.height + ' / ' + Gfx.dw(c));
        if ((k === 'blink' || k === 'ouch') && !d.base) bad.push(key + ': kein Ausschnitt');
      }
    }
    return { bad, miss, n: DB.monsters.length - miss.length, kb: Math.round(JSON.stringify(DB.hd).length / 1024) };
  });
  ok(all.miss.length === 0, 'Alle Animoras sind neu in HD gezeichnet (' + all.n + ')' + (all.miss.length ? ' – noch ohne HD: ' + all.miss.join(', ') : ''));
  ok(all.bad.length === 0, 'Vorne/Blinzeln/Getroffen in 4-facher Grösse, Rückansicht 64x64, Symbol 16x16 (in Game-Boy-Pixeln)' + (all.bad.length ? ': ' + all.bad.slice(0, 6).join(' | ') : ''));
  ok(all.kb < 6000, 'HD-Daten: ' + all.kb + ' KB');
  const modes = await ev(() => {
    const key = Data.mon('glutwelp').sprites.front, base = Gfx.mon(key), sil = Gfx.mon(key, false, 'sil'), wh = Gfx.mon(key, false, 'white'), fl = Gfx.mon(key, true);
    const px = c => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; for (let i = (c.width * (c.height >> 1)) * 4; i < d.length; i += 4) if (d[i + 3]) return [d[i], d[i + 1], d[i + 2]].join(); return ''; };
    const col = c => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 16) if (d[i + 3] && !Gfx.pal.some(p => p[0] === d[i] && p[1] === d[i + 1] && p[2] === d[i + 2])) n++; return n; };
    const same = (a, b) => a.getContext('2d').getImageData(0, 0, a.width, a.height).data.join() === b.getContext('2d').getImageData(0, 0, b.width, b.height).data.join();
    return { sil: px(sil) === Gfx.pal[3].join(), wh: px(wh) === Gfx.pal[0].join(), flip: fl.width === base.width && !same(fl, base), colored: col(base) > 500, classic: Gfx.mon('t_grass').width === 16 && Gfx.mon('tr_rival').width === DB.sprites.tr_rival.w,
      blink: !same(Gfx.mon(Data.mon('glutwelp').sprites.blink), base) };
  });
  ok(modes.colored, 'Die HD-Bilder sind farbig');
  ok(modes.sil && modes.wh && modes.flip && modes.blink, 'Dunkle Silhouette (Entwicklung), weisser Trefferblitz, gespiegelt, Blinzeln');
  ok(modes.classic, 'Kacheln und Trainerbilder behalten ihre klassische Pixelgrösse (eigene Farbpalette)');
  const furn = await ev(() => {
    const key = DB.tiles.find(t => t.name === 'Fernseher').sprite, alpha = c => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (!d[i]) n++; return n; };
    const col = alpha(Gfx.get(key)); Opt.hd = false; Gfx.invalidate(); const cls = alpha(Gfx.get(key)); Opt.hd = true; Gfx.invalidate();
    return { col, cls, n: Object.keys(DB.sfree || {}).length };
  });
  ok(furn.n >= 10 && furn.col > 20 && furn.cls === 0, 'Frei stehende Möbel: Im Modus FARBIG ist der Boden um den Fernseher durchsichtig (' + furn.col + ' Punkte), KLASSIK unverändert (' + JSON.stringify(furn) + ')');

  // ---------- 2) Kampf ----------
  await ev(() => { Mon.give(Mon.create('glutwelp', 20)); World.encCooldown = 1e9; G.flags.has_starter = true; G.flags.has_dex = true; World.run(async () => { const r = await Battle.start({ kind: 'wild', enemy: [Mon.create('quappel', 12)] }); await World.afterBattle(r, false); }); });      // wie im Spiel: danach wieder einblenden
  await mash(page, "Battle.active && UI.layers.some(l => l.o && l.o.cols === 2)", 3000);
  await snap(page, 'Kampf (FARBIG)');
  const bat = await ev(() => {
    Engine.draw(); const d = Gfx.ctx.getImageData(0, 0, Gfx.cv.width, Gfx.cv.height).data, W = Gfx.cv.width;
    const isGB = i => Gfx.pal.some(c => c[0] === d[i] && c[1] === d[i + 1] && c[2] === d[i + 2]);
    const count = (x0, y0, x1, y1) => { let n = 0, tot = 0; for (let y = y0 * 4; y < y1 * 4; y += 2) for (let x = x0 * 4; x < x1 * 4; x += 2) { tot++; if (!isGB((y * W + x) * 4)) n++; } return n / tot; };
    return { enemy: count(100, 4, 150, 50), player: count(4, 36, 68, 96), box: count(0, 100, 160, 144) };
  });
  ok(bat.enemy > 0.15 && bat.player > 0.15, 'Im Kampf erscheinen Gegner und eigenes Animora farbig (' + Math.round(bat.enemy * 100) + ' % / ' + Math.round(bat.player * 100) + ' % farbige Punkte)');
  ok(bat.box === 0, 'Menü und Textfeld nutzen nur die vier Farben der Oberfläche');
  const anim = await ev(() => ({ miss: Object.keys(Battle.ANIMS).filter(n => !Battle.ANIM_COLORS[n]), fxMiss: ['ember', 'drip', 'spark', 'flake', 'wisp', 'twinkle', 'bubble', 'leaf'].filter(n => !Battle.FX_COLORS[n]) }));
  ok(anim.miss.length === 0 && anim.fxMiss.length === 0, 'Jede Kampfanimation und jeder Dauer-Effekt hat eigene Farben (Feuer orange, Wasser blau …)' + (anim.miss.length ? ': ohne Farben ' + anim.miss.join(', ') : ''));
  const fade = await ev(() => { Gfx.fade = 3; Engine.draw(); const r = Gfx.read().data; let n = 0, w = 0; const c0 = Gfx.pal[0]; for (let i = 0; i < r.length; i += 4) { n++; if (r[i] === c0[0] && r[i + 1] === c0[1] && r[i + 2] === c0[2]) w++; } Gfx.fade = 0; Engine.draw(); return w / n; });
  ok(fade > 0.98, 'Blende nach Weiss erfasst auch die farbigen Bilder (' + Math.round(fade * 100) + ' % weiss)');
  await ev(() => Bot.free(8000));
  ok(await ev(() => !Battle.active && Gfx.fade === 0 && !World.lock), 'Nach dem Kampf ist die Welt wieder eingeblendet');

  // ---------- 3) Menüs ----------
  await ev(() => { for (const id of ['quappel', 'sprossel', 'donrath', 'ramboss', 'summsi']) Mon.give(Mon.create(id, 30)); });
  await press(page, 'start', 8);
  let items = await ev(() => UI.layers.filter(l => l.o && l.o.items).pop().o.items.map(i => i.label || i));
  for (let i = 0; i < items.indexOf('ANIMORA'); i++) await press(page, 'down', 3);
  await press(page, 'a', 12); await snap(page, 'Team (farbige Symbole)');
  await press(page, 'a', 8); await press(page, 'a', 14); await snap(page, 'Zusammenfassung');
  for (let i = 0; i < 4; i++) await press(page, 'b', 8);
  await ev(() => { UI.showMon('donrath'); }); await ff(page, 4); await snap(page, 'Bild-Einblendung'); await ev(() => { UI.pop(UI.pic); UI.pic.species = null; });
  ok(errors.length === 0, 'Menüs mit HD-Bildern ohne Fehler' + (errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''));

  // ---------- 4) Option KLASSIK ----------
  await press(page, 'start', 8);
  items = await ev(() => UI.layers.filter(l => l.o && l.o.items).pop().o.items.map(i => i.label || i));
  for (let i = 0; i < items.indexOf('OPTIONEN'); i++) await press(page, 'down', 3);
  await press(page, 'a', 10);
  const opt = await ev(() => UI.layers.filter(l => l.o && l.o.items).pop().o.items.map(i => i.label || i));
  ok(opt.some(s => /^BILDER +FARBIG$/.test(s)), 'OPTIONEN zeigen "BILDER FARBIG"');
  for (let i = 0; i < opt.findIndex(s => /^BILDER/.test(s)); i++) await press(page, 'down', 3);
  await press(page, 'a', 6);
  const cl = await ev(() => ({ hd: Opt.hd, k: Gfx.k, w: Gfx.cv.width, item: UI.layers.filter(l => l.o && l.o.items).pop().o.items.find(s => /^BILDER/.test(s)), mon: Gfx.mon(Data.mon('glutwelp').sprites.front).width }));
  ok(cl.hd === false && cl.k === 1 && cl.w === 160 && cl.item === 'BILDER KLASSIK' && cl.mon === 40, 'BILDER KLASSIK: wieder 160x144 und die grünen 1x-Bilder (' + JSON.stringify(cl) + ')');
  await press(page, 'a', 6);
  ok(await ev(() => Opt.hd === true && Gfx.k === 4), 'Zurück auf FARBIG');
  await press(page, 'b', 8); await press(page, 'b', 8);
  ok(await ev(() => JSON.parse(localStorage.getItem('leinenmeister.options')).hd === true), 'Die Einstellung wird gespeichert');

  // ---------- 5) Tempo in Echtzeit bei k = 4 ----------
  const fps = await ev(async () => { World.enter('bellstadt', 12, 12, 'down'); Engine.manual = false; await new Promise(r => setTimeout(r, 300)); const t0 = Engine.ticks, a = performance.now(); await new Promise(r => setTimeout(r, 1500)); const n = (Engine.ticks - t0) / ((performance.now() - a) / 1000); Engine.manual = true; return n; });
  ok(fps > 50, 'Bei 4-facher Auflösung läuft das Spiel flüssig (' + fps.toFixed(0) + ' Ticks je Sekunde)');
  ok(errors.length === 0, 'keine JS-Fehler' + (errors.length ? ': ' + errors.slice(0, 4).join(' | ') : ''));
  await montage(page, 'hd.png', 3);
  await browser.close();

  // ---------- 6) Handy: Pixeldichte ----------
  {
    const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 2.625, isMobile: true, hasTouch: true }), p = await ctx.newPage(); const errs = [];
    p.on('pageerror', e => errs.push(e.message));
    await p.goto('file://' + FILE); await p.waitForFunction(() => typeof Engine !== 'undefined' && Engine.ticks > 2 && Gfx.hdDone);
    const m = await p.evaluate(() => ({ k: Gfx.k, css: parseFloat(Shell.canvas.style.width), dpr: devicePixelRatio, w: Gfx.cv.width }));
    ok(m.k === Math.min(4, Math.round(m.css / 160 * m.dpr)) && m.w === 160 * m.k, 'Handy (412 px breit, Pixeldichte ' + m.dpr + '): Anzeige ' + m.css + ' px, interne Auflösung k = ' + m.k);
    ok(errs.length === 0, 'Handy: keine JS-Fehler');
    await b.close();
  }
  // ---------- 7) Editor-Datei: HD-Daten bleiben erhalten ----------
  {
    const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 1360, height: 820 } })).newPage(); const errs = [];
    p.on('pageerror', e => errs.push(e.message));
    await p.goto('file://' + FILE.replace(/\.html$/, '-Editor.html')); await p.waitForFunction(() => typeof Editor !== 'undefined' && Engine.editorOpen && Gfx.hdDone);
    const r = await p.evaluate(() => ({ hd: Object.keys(DB.hd).length, val: Editor.validate().filter(i => i.level === 'error').length }));
    ok(r.hd > 0 && r.val === 0, 'Editor-Datei: ' + r.hd + ' HD-Bilder geladen, Prüfung ohne Fehler');
    ok(errs.length === 0, 'Editor: keine JS-Fehler');
    await b.close();
  }
  ok(fs.statSync(FILE).size < 8 * 1024 * 1024, 'Spieldatei: ' + Math.round(fs.statSync(FILE).size / 1024) + ' KB');
})().catch(e => { console.log('FAIL Ausnahme: ' + (e && e.stack || e)); process.exitCode = 1; });
