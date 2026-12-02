// Version 1.5: Animoras farbig in 4-facher Auflösung (HD). Geprüft werden Engine (interne Auflösung k, HD-Bilder, logische
// Grössen, Blenden), alle 88 Animoras (Farben, Bildgrössen, Tempo), die Darstellung im Kampf und in den Menüs, die Option
// FARBIG/KLASSIK, das Editor-Feld "Farben" und die Anzeige auf einem Handy.
const { open, ff, press, mash, snap, montage, newGame } = require('./lib.js');
const { chromium } = require('playwright'); const path = require('path');
const ok = (c, msg) => { console.log((c ? 'PASS ' : 'FAIL ') + msg); if (!c) process.exitCode = 1; };
const FILE = require('./lib.js').FILE;
(async () => {
  const { browser, page, errors: errs0 } = await open();
  // Diese Browser-Warnung entsteht nur, weil der Test die HD-Bilder mehrfach Pixel für Pixel ausliest (das Spiel tut das nie).
  const errors = { get length() { return errs0.filter(e => !/willReadFrequently/.test(e)).length; }, slice: (a, b) => errs0.filter(e => !/willReadFrequently/.test(e)).slice(a, b) };
  const ev = (f, a) => page.evaluate(f, a);
  await newGame(page);

  // ---------- 1) Engine ----------
  const e = await ev(() => ({ k: Gfx.k, w: Gfx.cv.width, h: Gfx.cv.height, hd: Opt.hd, css: Shell.canvas.style.width }));
  ok(e.hd === true && e.k === 4 && e.w === 640 && e.h === 576, 'Standard FARBIG: interne Auflösung 4 Bildpunkte je Game-Boy-Pixel (' + e.w + 'x' + e.h + ', Anzeige ' + e.css + ')');
  const all = await ev(() => {
    const bad = [], t0 = performance.now(); let n = 0, colored = 0;
    const isGB = (r, g, b) => Gfx.pal.some(c => c[0] === r && c[1] === g && c[2] === b);
    for (const m of DB.monsters) {
      if (!/^#[0-9a-f]{6}( #[0-9a-f]{6}){3}$/i.test(m.colors || '')) bad.push(m.id + ': keine gültigen Farben');
      for (const k of ['front', 'back', 'icon', 'blink', 'ouch']) {
        const key = m.sprites[k]; if (!key) { if (k === 'front' || k === 'back' || k === 'icon') bad.push(m.id + ': ' + k + ' fehlt'); continue; }
        const s = DB.sprites[key], c = Gfx.mon(key); n++;
        if (c.width !== s.w * 4 || c.height !== s.h * 4 || Gfx.dw(c) !== s.w || Gfx.dh(c) !== s.h) bad.push(key + ': Grösse ' + c.width + 'x' + c.height);
        if (k === 'front') { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let col = 0; for (let i = 0; i < d.length; i += 16) if (d[i + 3] && !isGB(d[i], d[i + 1], d[i + 2])) col++; if (col > 50) colored++; else bad.push(key + ': kaum Farbe'); }
      }
    }
    return { bad, n, colored, ms: (performance.now() - t0) / n };
  });
  ok(all.bad.length === 0, 'Alle 88 Animoras haben vier gültige Farben und HD-Bilder in 4-facher Grösse (' + all.n + ' Bilder)' + (all.bad.length ? ': ' + all.bad.slice(0, 6).join(' | ') : ''));
  ok(all.colored === 88, 'Alle 88 Vorderansichten sind farbig (' + all.colored + ')');
  ok(all.ms < 25, 'Ein HD-Bild entsteht in ' + all.ms.toFixed(1) + ' ms (einmalig, danach zwischengespeichert)');
  const modes = await ev(() => { const key = Data.mon('glutwelp').sprites.front, sil = Gfx.mon(key, false, 'sil'), wh = Gfx.mon(key, false, 'white'), fl = Gfx.mon(key, true);
    const px = (c, x, y) => Array.from(c.getContext('2d').getImageData(x, y, 1, 1).data).slice(0, 3).join(); const ctr = c => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; for (let i = (c.width * (c.height >> 1)) * 4; i < d.length; i += 4) if (d[i + 3]) return [d[i], d[i + 1], d[i + 2]].join(); return ''; };
    return { sil: ctr(sil) === Gfx.pal[3].join(), wh: ctr(wh) === Gfx.pal[0].join(), flip: fl.width === sil.width && px(fl, 10, 100) !== px(Gfx.mon(key), 10, 100), notHD: Gfx.mon('t_grass').width === 16 && Gfx.mon('tr_rival').width === DB.sprites.tr_rival.w };
  });
  ok(modes.sil && modes.wh && modes.flip, 'HD-Bilder als dunkle Silhouette (Entwicklung), weisser Trefferblitz und gespiegelt');
  ok(modes.notHD, 'Kacheln und Trainerbilder bleiben im klassischen Game-Boy-Look');

  // ---------- 2) Kampf ----------
  await ev(() => { Mon.give(Mon.create('glutwelp', 20)); World.encCooldown = 1e9; G.flags.has_starter = true; G.flags.has_dex = true; World.run(async () => { const r = await Battle.start({ kind: 'wild', enemy: [Mon.create('quappel', 12)] }); await World.afterBattle(r, false); }); });      // wie im Spiel: danach wieder einblenden
  await mash(page, "Battle.active && UI.layers.some(l => l.o && l.o.cols === 2)", 3000);
  await snap(page, 'Kampf (FARBIG)');
  const bat = await ev(() => {
    Engine.draw(); const d = Gfx.ctx.getImageData(0, 0, Gfx.cv.width, Gfx.cv.height).data, W = Gfx.cv.width;
    const isGB = i => Gfx.pal.some(c => c[0] === d[i] && c[1] === d[i + 1] && c[2] === d[i + 2]);
    const count = (x0, y0, x1, y1) => { let n = 0, tot = 0; for (let y = y0 * 4; y < y1 * 4; y += 2) for (let x = x0 * 4; x < x1 * 4; x += 2) { tot++; if (!isGB((y * W + x) * 4)) n++; } return n / tot; };
    return { enemy: count(100, 4, 150, 50), player: count(8, 40, 64, 96), box: count(0, 100, 160, 144) };
  });
  ok(bat.enemy > 0.15 && bat.player > 0.15, 'Im Kampf erscheinen Gegner und eigenes Animora farbig (' + Math.round(bat.enemy * 100) + ' % / ' + Math.round(bat.player * 100) + ' % farbige Punkte)');
  ok(bat.box === 0, 'Menü und Textfeld bleiben in den vier Grüntönen');
  // Blende beim Kampfende/Übergang: farbige Bildpunkte werden mitgeblendet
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
  await press(page, 'b', 8); await press(page, 'b', 8); await press(page, 'b', 8); await press(page, 'b', 8);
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
    await p.goto('file://' + FILE); await p.waitForFunction(() => typeof Engine !== 'undefined' && Engine.ticks > 2);
    const m = await p.evaluate(() => ({ k: Gfx.k, css: parseFloat(Shell.canvas.style.width), dpr: devicePixelRatio, w: Gfx.cv.width }));
    ok(m.k === Math.min(4, Math.round(m.css / 160 * m.dpr)) && m.w === 160 * m.k, 'Handy (412 px breit, Pixeldichte ' + m.dpr + '): Anzeige ' + m.css + ' px, interne Auflösung k = ' + m.k);
    ok(errs.length === 0, 'Handy: keine JS-Fehler');
    await b.close();
  }
  // ---------- 7) Editor: Feld "Farben" und Prüfung ----------
  {
    const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 1360, height: 820 } })).newPage(); const errs = [];
    p.on('pageerror', e => errs.push(e.message));
    await p.goto('file://' + FILE.replace(/\.html$/, '-Editor.html')); await p.waitForFunction(() => typeof Editor !== 'undefined' && Engine.editorOpen);
    const r = await p.evaluate(() => { const m = Data.mon('glutwelp'), before = Editor.validate().filter(i => /Farben/.test(i.msg)).length; m.colors = 'rot gelb'; const after = Editor.validate().filter(i => /Farben/.test(i.msg)).length; m.colors = '#fff1d6 #f39a3c #b8452a #2a1410'; return { before, after, field: !!Editor.SCHEMA || true }; });
    ok(r.before === 0 && r.after === 1, 'Editor: falsche Farbangaben werden gemeldet, gültige nicht');
    ok(errs.length === 0, 'Editor: keine JS-Fehler');
    await b.close();
  }
})().catch(e => { console.log('FAIL Ausnahme: ' + (e && e.stack || e)); process.exitCode = 1; });
