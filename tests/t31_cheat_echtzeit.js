// Cheat-Version in ECHTZEIT (ohne Schrittbetrieb), bedient mit echten Tastendrücken und mit den Touch-Tasten in Handy-Grösse.
// Anlass: In 1.3.1 hing das Spiel fest, sobald TEMPO auf 2x stand – A und B kamen nicht mehr an. t30 hatte das nicht gemerkt,
// weil dort das Tempo nur gemessen, das Spiel dabei aber nicht bedient wurde. Hier wird bei jedem Tempo wirklich gespielt:
// Menü öffnen, wählen, Text wegdrücken, Menü schliessen, laufen, kämpfen.
const { chromium } = require('playwright'); const path = require('path');
const { newGame, FILE } = require('./lib.js');
const CHEAT = FILE.replace(/\.html$/, '-Cheat.html'), OUT = path.join(__dirname, 'out');
const ok = (c, msg) => { console.log((c ? 'PASS ' : 'FAIL ') + msg); if (!c) process.exitCode = 1; };
async function start(ctxOpts) {
  const browser = await chromium.launch(), ctx = await browser.newContext(ctxOpts), page = await ctx.newPage(), errors = [];
  page.on('pageerror', e => errors.push('PAGEERROR ' + e.message)); page.on('console', m => { if (m.type() === 'error') errors.push('ERROR ' + m.text()); });
  await page.goto('file://' + CHEAT); await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.ticks > 2);
  await page.evaluate(() => { Engine.manual = true; Opt.text = 2; });
  await newGame(page);
  await page.evaluate(() => {
    World.encCooldown = 1e9; G.flags.has_starter = true; G.flags.has_dex = true; Mon.give(Mon.create(DB.monsters[0].id, 20));
    // freie Gerade im Startdorf suchen (für den Lauftest)
    World.enter('welpenhain', 4, 11, 'down'); const m = World.map; window.__line = null;
    for (let y = 1; y < m.h - 1 && !window.__line; y++) for (let x = 1; x + 9 < m.w; x++) { let f = true; for (let i = 0; i <= 9; i++) if (World.blocked(x + i, y) || World.warpAt(x + i, y, 'step') || World.zoneAt(x + i, y) || World.kindAt(x + i, y) === 'ledge') f = false; if (f) { window.__line = [x, y]; break; } }
    window.__st = () => { const l = UI.layers.filter(l => l.o && l.o.items); const m = l[l.length - 1]; return { speed: Cheat.speed, menu: m ? (m.o.title || 'HAUPT') : '', sel: m ? m.sel : -1, lock: World.lock, tb: UI.layers.includes(UI.tb), ticks: Engine.ticks, step: World.p.step, x: World.p.x, battle: Battle.active, t: performance.now() }; };
    Engine.manual = false;          // ab hier Echtzeit
  });
  return { browser, ctx, page, errors };
}
(async () => {
  // ================= A) Tastatur =================
  let s = await start({ viewport: { width: 700, height: 660 } }), page = s.page;
  const st = () => page.evaluate(() => window.__st());
  const key = async (k, after, hold) => { await page.keyboard.down(k); await page.waitForTimeout(hold || 60); await page.keyboard.up(k); await page.waitForTimeout(after == null ? 220 : after); };
  ok(!!(await page.evaluate(() => window.__line)), 'Startdorf: freie Gerade für den Lauftest gefunden');
  for (const target of [2, 4, 8]) {
    const T = 'TEMPO ' + target + 'x: ';
    await key('m'); let a = await st();
    ok(a.menu === 'HAUPT' && a.sel === 0, T + 'M öffnet das Hauptmenü' + (target > 2 ? ' (bei ' + a.speed + 'x)' : ''));
    await key('Enter'); a = await st();
    ok(a.menu === 'CHEATS', T + 'A öffnet CHEATS');
    await key('ArrowDown'); await key('ArrowDown'); a = await st();
    ok(a.sel === 2, T + 'zweimal RUNTER steht auf Zeile 3 (Auswahl ' + a.sel + ')');
    for (let i = 0; i < 4 && (await st()).speed !== target; i++) await key('Enter', 300);
    a = await st();
    ok(a.speed === target && a.menu === 'CHEATS', T + 'eingestellt, das Menü ist noch da');
    // Ab hier läuft das Spiel im neuen Tempo – genau hier hing 1.3.1 fest.
    for (let i = 0; i < 4; i++) await key('ArrowDown'); a = await st();
    ok(a.sel === 6, T + 'viermal RUNTER bewegt den Zeiger genau vier Zeilen (Auswahl ' + a.sel + ')');
    await key('Enter', 500); a = await st();
    ok(a.tb, T + 'A auf TEAM HEILEN zeigt den Text');
    await key('Enter', 400); a = await st();
    ok(!a.tb && a.menu === 'CHEATS', T + 'A drückt den Text weg, zurück im CHEATS-Menü');
    await key('Escape'); a = await st();
    ok(a.menu === 'HAUPT', T + 'B schliesst CHEATS');
    await key('Escape'); a = await st();
    ok(a.menu === '' && a.lock === 0, T + 'B schliesst das Hauptmenü, die Figur ist frei');
    // Laufen und Tempo messen
    await page.evaluate(() => { World.enter('welpenhain', window.__line[0], window.__line[1], 'right'); }); await page.waitForTimeout(150);
    const b0 = await st(); await page.keyboard.down('ArrowRight'); await page.waitForTimeout(500); const b1 = await st(); await page.keyboard.up('ArrowRight'); await page.waitForTimeout(250);
    const rate = (b1.ticks - b0.ticks) / ((b1.t - b0.t) / 1000), steps = b1.step - b0.step;
    ok(steps >= target && rate > 60 * target * 0.75 && rate < 60 * target * 1.25, T + 'laufen geht (' + steps + ' Schritte in 0,5 s), ' + rate.toFixed(0) + ' Ticks je Sekunde');
  }
  // Gehaltene Taste in einer langen Liste: Wiederholung bleibt bei 8x so schnell wie sonst
  await key('m'); await key('Enter'); for (let i = 0; i < 8; i++) await key('ArrowDown', 120);
  let a = await st(); ok(a.menu === 'CHEATS' && a.sel === 8, 'TEMPO 8x: Zeiger steht auf ANIMORA HOLEN');
  await key('Enter', 300); a = await st(); ok(a.menu === 'WELCHES?' && a.sel === 0, 'TEMPO 8x: Liste der Animoras offen');
  await key('ArrowDown', 250, 700); a = await st();
  ok(a.sel >= 3 && a.sel <= 12, 'TEMPO 8x: RUNTER 0,7 s gehalten rollt ' + a.sel + ' Zeilen (ohne Korrektur wären es über 60)');
  await key('ArrowRight'); const pg = (await st()).sel; ok(pg === a.sel + 8, 'TEMPO 8x: RECHTS blättert genau eine Seite (' + a.sel + ' -> ' + pg + ')');
  await key('Escape'); await key('Escape'); await key('Escape'); a = await st();
  ok(a.menu === '' && a.lock === 0, 'TEMPO 8x: mit B aus allen Menüs zurück');
  // Kampf bei 4x mit echten Tasten
  await page.evaluate(() => { Cheat.speed = 4; World.run(async () => { const res = await Battle.start({ kind: 'wild', enemy: [Mon.create(DB.monsters[6].id, 3)] }); await World.afterBattle(res, false); }); });
  await page.waitForTimeout(400); ok((await st()).battle, 'TEMPO 4x: Kampf gegen ein wildes Animora beginnt');
  let n = 0; for (; n < 80; n++) { const b = await st(); if (!b.battle && !b.lock) break; await key('Enter', 120, 40); }
  a = await st();
  ok(!a.battle && a.lock === 0 && await page.evaluate(() => G.party.some(Mon.alive)), 'TEMPO 4x: Kampf mit der A-Taste durchgespielt (' + n + ' Tastendrücke), danach frei');
  // Zurück auf 1x über das Menü
  await key('m'); await key('Enter'); await key('ArrowDown'); await key('ArrowDown');
  for (let i = 0; i < 4 && (await st()).speed !== 1; i++) await key('Enter', 300);
  a = await st(); ok(a.speed === 1, 'TEMPO lässt sich über das Menü wieder auf 1x stellen');
  await key('Escape'); await key('Escape');
  const r0 = await st(); await page.waitForTimeout(600); const r1 = await st(); const rate1 = (r1.ticks - r0.ticks) / ((r1.t - r0.t) / 1000);
  ok(rate1 > 50 && rate1 < 70, 'Bei 1x läuft das Spiel wieder mit ' + rate1.toFixed(0) + ' Ticks je Sekunde');
  ok(s.errors.length === 0, 'keine JS-Fehler (Tastatur)' + (s.errors.length ? ': ' + s.errors.slice(0, 4).join(' | ') : ''));
  await s.browser.close();

  // ================= B) Handy: Touch-Tasten =================
  s = await start({ viewport: { width: 412, height: 915 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }); page = s.page;
  const touch = await page.evaluate(() => { const on = Shell.root.classList.contains('touch'); if (!on) { Opt.touch = 'on'; Shell.applyTouch(); } return on; });
  ok(true, 'Handy-Ansicht 412x915: Touch-Tasten ' + (touch ? 'erscheinen von selbst' : 'von Hand eingeschaltet'));
  const tap = async (k, after) => { await page.tap('[data-k="' + k + '"]'); await page.waitForTimeout(after == null ? 260 : after); };
  const stT = () => page.evaluate(() => window.__st());
  await tap('start'); a = await stT(); ok(a.menu === 'HAUPT', 'Touch: "Menü" öffnet das Hauptmenü');
  await tap('a'); a = await stT(); ok(a.menu === 'CHEATS', 'Touch: A öffnet CHEATS');
  await tap('down'); await tap('down'); a = await stT(); ok(a.sel === 2, 'Touch: zweimal ▼ steht auf TEMPO');
  await tap('a', 350); a = await stT(); ok(a.speed === 2, 'Touch: A stellt TEMPO auf 2x');
  await page.screenshot({ path: path.join(OUT, 'cheat_handy_tempo2x.png') });
  await tap('a', 350); a = await stT(); ok(a.speed === 4, 'Touch: bei 2x nimmt A den nächsten Druck an (TEMPO 4x) – hier hing 1.3.1');
  await tap('down'); a = await stT(); ok(a.sel === 3, 'Touch: ▼ bewegt den Zeiger bei 4x genau eine Zeile');
  await tap('a'); a = await stT(); ok(await page.evaluate(() => Cheat.run) && a.menu === 'CHEATS', 'Touch: RENNEN lässt sich bei 4x einschalten');
  await tap('b'); a = await stT(); ok(a.menu === 'HAUPT', 'Touch: B schliesst CHEATS');
  await tap('b'); a = await stT(); ok(a.menu === '' && a.lock === 0, 'Touch: B schliesst das Hauptmenü');
  // Steuerkreuz gedrückt halten: laufen bei 4x mit RENNEN
  await page.evaluate(() => { World.enter('welpenhain', window.__line[0], window.__line[1], 'right'); }); await page.waitForTimeout(150);
  const box = await (await page.$('#lm-pad [data-k="right"]')).boundingBox(), cdp = await s.ctx.newCDPSession(page), pt = { x: Math.round(box.x + box.width / 2), y: Math.round(box.y + box.height / 2) };
  const w0 = await stT(); await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [pt] }); await page.waitForTimeout(400); const w1 = await stT(); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await page.waitForTimeout(300);
  const w2 = await stT();
  ok(w1.step - w0.step >= 4, 'Touch: ▶ gehalten – die Figur rennt (' + (w1.step - w0.step) + ' Schritte in 0,4 s)');
  await page.waitForTimeout(200); const w3 = await stT();
  ok(w3.step === w2.step, 'Touch: nach dem Loslassen bleibt die Figur stehen');
  // TELEPORT per Touch bei 4x
  await tap('start'); await tap('a'); for (let i = 0; i < 4; i++) await tap('down', 160);
  a = await stT(); ok(a.menu === 'CHEATS' && a.sel === 4, 'Touch: Zeiger auf TELEPORT');
  await tap('a'); a = await stT(); ok(a.menu === 'WOHIN?', 'Touch: Ortsliste offen');
  await tap('down', 200); await tap('down', 200); const place = await page.evaluate(() => Cheat.places()[2].map.id);
  await tap('a'); a = await stT(); if (a.menu && a.menu !== 'WOHIN?' && a.menu !== 'CHEATS') await tap('a');      // Untermenü: DRAUSSEN
  await page.waitForFunction(id => World.mapId === id && !World.lock && Gfx.fade === 0, place, { timeout: 8000 }).catch(() => { });
  a = await stT(); ok(await page.evaluate(id => World.mapId === id, place) && a.lock === 0 && a.menu === '', 'Touch: Teleport nach "' + place + '" bei 4x, danach frei');
  await page.screenshot({ path: path.join(OUT, 'cheat_handy_teleport.png') });
  ok(s.errors.length === 0, 'keine JS-Fehler (Touch)' + (s.errors.length ? ': ' + s.errors.slice(0, 4).join(' | ') : ''));
  await s.browser.close();
})().catch(e => { console.log('FAIL Ausnahme: ' + (e && e.stack || e)); process.exitCode = 1; });
