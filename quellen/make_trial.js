// Erzeugt die Testversion: läuft bis genau 7 Tage nach dem Erzeugen (fester Stichtag in der Datei), danach gesperrt – auch in einer frischen Kopie.
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
(async () => {
  const src = '/home/user/Game-Idears/Animora-Morgenrot.html', out = path.join(__dirname, '..', 'Animora-Morgenrot-Testversion-7-Tage.html');
  const b = await chromium.launch(); const p = await b.newPage(); await p.goto('file://' + src); await p.waitForFunction(() => typeof Engine !== 'undefined' && Engine.ticks > 2);
  const html = await p.evaluate(() => Project.buildTrialHTML(168, 0)); fs.writeFileSync(out, html);
  const cfg = JSON.parse(html.match(/window\.LM_TRIAL = (\{.*?\});/)[1]);
  console.log(out, Math.round(html.length / 1024) + ' KB', 'läuft ab:', new Date(cfg.until).toISOString(), 'Stunden:', cfg.hours);
  // Gegenprobe in frischem Profil: läuft jetzt, ist nach dem Stichtag gesperrt
  const c2 = await b.newContext(); const q = await c2.newPage(); await q.goto('file://' + out); await q.waitForFunction(() => typeof Engine !== 'undefined' && Engine.ticks > 2);
  const now = await q.evaluate(() => ({ active: Trial.active(), expired: Trial.expired, left: Trial.leftText(), editorBlocked: (Engine.toggleEditor(), !Engine.editorOpen) }));
  const c3 = await b.newContext(); const r = await c3.newPage(); await r.addInitScript(u => { const D = Date.now; Date.now = () => D() + (u - D()) + 60000; }, cfg.until); await r.goto('file://' + out); await r.waitForTimeout(1500);
  const later = await r.evaluate(() => ({ expired: Trial.expired, locked: Trial.locked, world: typeof World !== 'undefined' && World.active }));
  console.log('jetzt:', JSON.stringify(now), '| nach Ablauf (frisches Profil):', JSON.stringify(later));
  await b.close();
})();
