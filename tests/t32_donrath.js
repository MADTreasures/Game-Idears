// Version 1.4: DONRATH – Krone des Sturms. Zweites legendäres Animora (Elektro/Flug, Nr. 88) im neuen STURMWALD hinter der
// Siegerstrasse: Weg dorthin, Waldhüter, zwei Trainer, versteckte Meisterleine, Begegnung im Tempel, nur mit der Meisterleine
// fangbar, Signatur-Attacke KRONENBLITZ mit eigener Animation, Gewitter über dem Wald.
const { open, ff, press, mash, snap, montage, newGame } = require('./lib.js');
const ok = (c, msg) => { console.log((c ? 'PASS ' : 'FAIL ') + msg); if (!c) process.exitCode = 1; };
(async () => {
  const { browser, page, errors } = await open();
  const ev = (f, a) => page.evaluate(f, a);
  await newGame(page);

  // ---------- 1) Daten und Grafiken ----------
  const d = await ev(() => {
    const m = Data.mon('donrath'), sp = k => DB.sprites[m.sprites[k]] || {}, mv = Data.move('kronenblitz');
    return { n: DB.monsters.length, last: DB.monsters[DB.monsters.length - 1].id, no: m.no, types: m.types.join('/'), need: m.needLeash, kind: m.kind, catchRate: m.catchRate,
      front: sp('front').w + 'x' + sp('front').h, back: sp('back').w + 'x' + sp('back').h, icon: sp('icon').w + 'x' + sp('icon').h, blink: !!DB.sprites[m.sprites.front + '_blink'], hurt: !!DB.sprites[m.sprites.front + '_hurt'],
      move: [mv.type, mv.cat, mv.power, mv.acc, mv.pp, mv.anim].join('/'), anim: typeof Battle.ANIMS.crown === 'function', at45: m.learnset.some(l => l.level === 45 && l.move === 'kronenblitz'),
      moves45: Mon.create('donrath', 45).moves.map(x => x.id).join(','), total: m.base ? Object.values(m.base).reduce((a, b) => a + b, 0) : 0, tiles: ['flagstone', 'ruin_col', 'ruin_wall'].every(n => DB.tiles.some(t => t.name === n || t.id && Data.tile(t.id) && Data.tile(t.id).sprite === 't_' + n)) };
  });
  ok(d.n === 88 && d.last === 'donrath' && d.no === 88, 'DONRATH ist Animora Nr. 88 (jetzt ' + d.n + ' Animoras)');
  ok(d.types === 'elektro/flug' && d.kind === 'Sturmkrone' && d.need === 'meisterleine' && d.catchRate === 3, 'Typ Elektro/Flug, Art "Sturmkrone", nur mit der Meisterleine fangbar');
  ok(d.front === '48x48' && d.back === '32x32' && d.icon === '16x16' && d.blink && d.hurt, 'Eigene Grafiken: Kampfbild 48x48 (mit Blinzeln und "getroffen"), Rückansicht 32x32, Symbol 16x16');
  ok(d.move === 'elektro/spec/110/90/5/crown' && d.anim && d.at45, 'Signatur-Attacke KRONENBLITZ (Elektro, 110, eigene Animation "crown"), gelernt mit Level 45');
  ok(d.moves45.split(',').includes('kronenblitz'), 'Ein Donrath mit Level 45 kann Kronenblitz: ' + d.moves45);

  // ---------- 2) Der Weg: Siegerstrasse -> Sturmwald ----------
  await ev(() => {
    G.party = []; Mon.give(Mon.create('vulkanis', 70)); Mon.give(Mon.create('hydrax', 70)); G.flags.has_starter = true; G.flags.has_dex = true;
    G.badges = DB.gyms.map(g => g.id); World.encCooldown = 1e9;
    window.__says = []; const o = UI.say; UI.say = function (t, opts) { window.__says.push(UI.subst(String(t))); return o.call(UI, t, opts); };
    World.enter('siegerstrasse', 26, 7, 'right');
  });
  await ff(page, 4);
  ok(await ev(() => Data.map('siegerstrasse').connections.east && Data.map('siegerstrasse').connections.east.map === 'sturmwald'), 'Die Siegerstrasse führt im Osten weiter in den Sturmwald');
  ok(await ev(() => Bot.edge('east', 'sturmwald')), 'Zu Fuss über das Ende der Siegerstrasse in den Sturmwald');
  ok(await ev(() => World.mapId === 'sturmwald' && World.p.x === 0 && World.p.y === 11 && World.map.ambient === 'storm'), 'Ankunft am Westrand des Sturmwalds (Gewitter über dem Wald)');
  await ff(page, 30); await snap(page, 'Sturmwald');
  // Gewitter: Regen immer, ein kurzer Blitz (das Bild hellt sich auf) etwa alle 9 Sekunden
  const storm = await ev(() => {
    const light = () => { Engine.draw(); const px = Gfx.ctx.getImageData(0, 0, 160, 144).data, c0 = Gfx.pal[0]; let n = 0; for (let i = 0; i < px.length; i += 4) if (px[i] === c0[0] && px[i + 1] === c0[1] && px[i + 2] === c0[2]) n++; return n; };
    const a0 = World.anim; World.anim = 540 * 7 + 200; const calm = light(); World.anim = 540 * 7 + 1; const flash = light(); World.anim = 540 * 7 + 6; const bolt = light(); World.anim = a0; return { calm, flash, bolt };
  });
  ok(storm.flash > storm.calm * 1.3, 'Gewitter: Beim Blitz hellt das Bild auf (' + storm.calm + ' -> ' + storm.flash + ' helle Pixel), sonst nur Regen');
  await ev(() => { World.anim = 540 * 7 + 1; }); await snap(page, 'Blitz über dem Wald'); await ev(() => { World.anim = 540 * 7 + 100; });
  // Kämpfe ab hier mitschreiben (die Trainer stehen zwischen Eingang, Teich und Tempel)
  await ev(() => { window.__b = []; const bs = Battle.start; Battle.start = async function (cfg) { const r = { tr: cfg.trainer && cfg.trainer.id, foes: cfg.enemy.map(m => m.species + ':' + m.level) }; window.__b.push(r); r.res = await bs.call(Battle, cfg); Mon.healParty(); return r.res; }; });
  // Waldhüter
  await ev(async () => { await Bot.goto(2, 11); await Bot.talk('up'); await Bot.free(); });
  ok(await ev(() => window.__says.some(s => /Waldhüter/.test(s) && /MEISTERLEINE/.test(s) && /gespalten/.test(s))), 'Der Waldhüter erzählt von DONRATH, der Meisterleine und dem gespaltenen Baum');
  // versteckte Meisterleine im gespaltenen Baum
  const ml0 = await ev(() => Bag.count('meisterleine'));
  await ev(async () => { await Bot.goto(22, 13); await Bot.talk('up'); await Bot.free(); });
  ok(await ev(n => Bag.count('meisterleine') === n + 1, ml0), 'Im vom Blitz gespaltenen Baum am Teich steckt eine Meisterleine');
  await ev(async () => { await Bot.talk('up'); await Bot.free(); });
  ok(await ev(n => Bag.count('meisterleine') === n + 1, ml0), '... aber nur eine');
  // hinauf zum Tempel (unterwegs fordern die beiden Trainer heraus)
  ok(await ev(async () => (await Bot.goto(8, 11)) && Bot.goto(15, 3)), 'Der Weg vom Eingang führt hinauf zur Tempelruine');
  const tb = await ev(() => window.__b.filter(b => b.tr).map(b => b.tr + ':' + b.res).join(' '));
  ok(/wald1:win/.test(tb) && /wald2:win/.test(tb), 'Unterwegs: Rangerin Sina und Sturmjäger Ole (' + tb + ')');

  // ---------- 3) Begegnung und Fang ----------
  await ev(() => { Bag.add('profileine', 2); });
  await ev(() => Bot.talk('up'));
  await mash(page, "UI.pic && UI.pic.species === 'donrath'", 2000); await snap(page, 'Donrath erscheint');
  ok(await ev(() => UI.pic && UI.pic.species === 'donrath'), 'Vor dem Kampf zeigt sich DONRATH in voller Grösse');
  await mash(page, "Battle.active && UI.layers.some(l => l.o && l.o.cols === 2)", 5000); await snap(page, 'Kampf gegen Donrath');
  ok(await ev(() => Battle.active && Battle.E().species === 'donrath' && Battle.E().level === 45), 'Im Tempel wartet DONRATH (Lv 45)');
  ok(await ev(() => window.__says.some(s => /Krone aus Blitzen/.test(s))), 'Die Begegnung beschreibt die Blitzkrone');
  // Animation Kronenblitz: Bilder während der Animation (Krone wächst, Blitze schlagen ein)
  const anim = await ev(async () => {
    const shots = [], base = (() => { Engine.draw(); return Gfx.ctx.getImageData(0, 0, 160, 144).data; })();
    let done = false; Battle.runAnim('crown', 'e', 'p').then(() => { done = true; });
    const diff = () => { Engine.draw(); const px = Gfx.ctx.getImageData(0, 0, 160, 144).data; let n = 0; for (let i = 0; i < px.length; i += 4) if (px[i] !== base[i]) n++; return n; };
    for (let i = 0; i < 120 && !done; i++) { Engine.tick(); await LMDebug.yield(); if (i % 6 === 0) shots.push(diff()); if (i === 18 || i === 36) window.__snapNow = (window.__snapNow || 0) + 1; }
    return { done, max: Math.max(...shots), frames: shots.length };
  });
  ok(anim.done && anim.max > 200, 'Die Animation KRONENBLITZ läuft durch und zeichnet sichtbar (bis ' + anim.max + ' veränderte Pixel)');
  // Bild mitten in der Animation (Krone über dem Gegner)
  await ev(() => { window.__animDone = false; Battle.runAnim('crown', 'p', 'e').then(() => { window.__animDone = true; }); });      // Donrath greift an: Krone über dem eigenen Animora
  await ff(page, 19); await snap(page, 'Kronenblitz: die Krone wächst');
  await ff(page, 14); await snap(page, 'Kronenblitz: Einschlag');
  for (let i = 0; i < 40 && !(await ev(() => window.__animDone)); i++) await ff(page, 5);       // warten, ohne Tasten zu drücken
  // gewöhnliche Leine wird abgelehnt
  await press(page, 'down', 3); await press(page, 'a', 8);
  await ev(() => { const top = UI.layers[UI.layers.length - 1]; top.sel = top.o.items.findIndex(s => /Profi/.test(s.label || s)); }); await press(page, 'a', 6); await ff(page, 60);
  ok(await ev(() => /würde diese Leine/.test(UI.tb.lines.join(' '))) && await ev(() => Bag.count('profileine') === 2), 'Eine gewöhnliche Leine wird gar nicht erst geworfen: ' + await ev(() => UI.tb.lines.join(' ')));
  await mash(page, "UI.layers.some(l => l.o && l.o.cols === 2)", 800);
  // mit der Meisterleine fangen
  await press(page, 'down', 3); await press(page, 'a', 8);
  await ev(() => { const top = UI.layers[UI.layers.length - 1]; top.sel = top.o.items.findIndex(s => /Meister/.test(s.label || s)); }); await press(page, 'a', 6);
  await mash(page, 'Battle.v && Battle.v.leash && Battle.v.leash.on', 600); await ff(page, 20); await snap(page, 'Meisterleine fliegt');
  await ev(() => Bot.free(30000));
  ok(await ev(() => G.caught.donrath && (G.party.some(m => m.species === 'donrath') || G.storage.some(m => m.species === 'donrath'))), 'DONRATH ist angeleint');
  ok(await ev(() => { World.enter('sturmwald', 15, 3, 'up'); return Bot.ent('donrath').hidden; }), 'Der Tempel ist danach leer');
  // eigenes Donrath: Rückansicht im Kampf und Kronenblitz in der Hand des Spielers
  await ev(() => { G.party = [G.party.find(m => m.species === 'donrath') || G.storage.find(m => m.species === 'donrath')]; G.party[0].hp = Mon.maxHp(G.party[0]); World.run(async () => { await Battle.start({ kind: 'wild', enemy: [Mon.create('nagri', 30)] }); }); });
  await mash(page, "Battle.active && UI.layers.some(l => l.o && l.o.cols === 2)", 3000); await snap(page, 'Eigenes Donrath');
  ok(await ev(() => Battle.P().species === 'donrath' && Battle.P().moves.some(m => m.id === 'kronenblitz')), 'Im eigenen Team kann DONRATH Kronenblitz einsetzen');
  await ev(() => Bot.free(20000));
  // Lexikon
  await ev(() => { G.party.forEach(m => { m.hp = Mon.maxHp(m); }); });
  ok(errors.length === 0, 'keine JS-Fehler' + (errors.length ? ': ' + errors.slice(0, 4).join(' | ') : ''));
  await montage(page, 'donrath.png', 4);
  await browser.close();
})().catch(e => { console.log('FAIL Ausnahme: ' + (e && e.stack || e)); process.exitCode = 1; });
