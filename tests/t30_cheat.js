// Cheat-Version (Animora-Morgenrot-Cheat.html): nur zum Testen gedacht. Geprüft wird
//  - die Trennung: weder das Spiel noch die Editor-Datei enthalten Cheat-Code, die Cheat-Datei enthält keinen Editor
//  - der eigene Spielstand (der echte wird nur kopiert, nie überschrieben)
//  - das CHEATS-Menü, bedient mit echten Tastendrücken: alle Items, Geld, Tempo, Rennen, Teleport, Medaillen, Team, Wilde, 1 LP, durch Wände
//  - Teleport auf JEDE Karte: Ankunft auf einem freien Feld, von dem aus man die Karte auch wieder verlassen kann
const { open, ff, press, shot, mash, snap, montage, newGame, installBot, FILE } = require('./lib.js');
const fs = require('fs');
const CHEAT = FILE.replace(/\.html$/, '-Cheat.html'), EDFILE = FILE.replace(/\.html$/, '-Editor.html');
const ok = (c, msg) => { console.log((c ? 'PASS ' : 'FAIL ') + msg); if (!c) process.exitCode = 1; };
const codeOf = html => { const a = html.indexOf('id="lm-engine">') + 15, b = html.indexOf('</' + 'script>', a); return html.slice(a, b); };
(async () => {
  // ---------- 1) Dateien ----------
  const game = fs.readFileSync(FILE, 'utf8'), ed = fs.readFileSync(EDFILE, 'utf8'), ch = fs.readFileSync(CHEAT, 'utf8');
  const noComments = s => codeOf(s).replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');      // die Kopfdokumentation darf die Cheat-Datei erwähnen
  ok(!/\nconst Cheat\b/.test(game) && !/CHEATS/.test(noComments(game)), 'Animora-Morgenrot.html enthält keinen Cheat-Code');
  ok(!/\nconst Cheat\b/.test(ed) && !/CHEATS/.test(noComments(ed)), 'Animora-Morgenrot-Editor.html enthält keinen Cheat-Code');
  ok(/\nconst Cheat\b/.test(ch) && !/\nconst (Editor|ED_CSS)\b/.test(ch) && /Cheat-Version/.test(ch.slice(0, 2000)), 'Animora-Morgenrot-Cheat.html: Cheat-Modul drin, kein Editor, Seitentitel mit "Cheat-Version"');
  ok(codeOf(ch).length - codeOf(game).length < 20000 && codeOf(ch).length > codeOf(game).length, 'Die Cheat-Datei ist das Spiel plus ein kleines Modul (' + (codeOf(ch).length - codeOf(game).length) + ' Zeichen mehr)');

  // ---------- 2) Normales Spiel: kein Menüeintrag; echten Spielstand anlegen ----------
  let s = await open();
  let page = s.page; const ev = (f, a) => page.evaluate(f, a);
  await newGame(page);
  ok(await ev(() => typeof Cheat === 'undefined' && !Menus.extra), 'Normales Spiel: kein Cheat-Objekt, keine Zusatzeinträge');
  await press(page, 'start', 8);
  let items = await ev(() => UI.layers.filter(l => l.o && l.o.items).map(l => l.o.items)[0]);
  ok(items && !items.includes('CHEATS') && items[items.length - 1] === 'ZURÜCK', 'Normales Spiel: Hauptmenü ohne CHEATS: ' + JSON.stringify(items));
  await press(page, 'b', 8);
  const real = await ev(() => { G.money = 1234; G.flags.echter_stand = true; Save.write(); return { key: Save.key(), text: Store.get(Save.key()) }; });
  ok(!!real.text && !/\.cheat$/.test(real.key), 'Echter Spielstand gespeichert unter ' + real.key);

  // ---------- 3) Cheat-Datei im selben Browser: eigener Spielstand ----------
  await page.goto('file://' + CHEAT); await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.ticks > 2);
  await ev(() => { Engine.manual = true; Opt.text = 2; });
  await ff(page, 20); await shot(page, 'cheat_titel.png');
  const t0 = await ev(() => ({ key: Save.key(), copied: Cheat.copied, has: Save.exists(), hint: document.getElementById('lm-keys').textContent, title: document.title }));
  ok(t0.key === real.key + '.cheat' && t0.copied && t0.has, 'Cheat-Datei: eigener Spielstand ' + t0.key + ', beim ersten Start aus dem echten kopiert');
  ok(/CHEAT-VERSION/.test(t0.hint) && /Cheat-Version/.test(t0.title), 'Cheat-Datei ist gekennzeichnet (Seitentitel "' + t0.title + '", Hinweiszeile)');
  await press(page, 'a', 10);
  items = await ev(() => UI.layers.filter(l => l.o && l.o.items).map(l => l.o.items)[0]);
  ok(items && items[0] === 'FORTSETZEN', 'Titelmenü bietet FORTSETZEN (kopierter Stand): ' + JSON.stringify(items));
  await press(page, 'a', 10); await mash(page, 'World.active && !World.lock && Gfx.fade === 0', 2000); await installBot(page);
  ok(await ev(() => G.money === 1234 && G.flags.echter_stand === true), 'Der kopierte Stand ist geladen (Geld $1234)');
  await ev(() => {
    World.encCooldown = 1e9; G.flags.has_starter = true; G.flags.has_dex = true; if (!G.party.length) Mon.give(Mon.create(DB.monsters[0].id, 5));
    window.__says = []; const o = UI.say; UI.say = function (t, opts) { window.__says.push(UI.subst(String(t))); return o.call(UI, t, opts); };
    window.__menu = () => { const l = UI.layers.filter(l => l.o && l.o.items); const m = l[l.length - 1]; return m ? { title: m.o.title || '', items: m.o.items.map(i => typeof i === 'string' ? i : i.label), sel: m.sel, rows: m.rows } : null; };
    // Wählt im obersten Menü den Eintrag, der mit "label" beginnt – mit echten Tastendrücken (runter, dann A).
    window.__choose = async label => { const m = window.__menu(); if (!m) return 'kein Menü'; const k = m.items.findIndex(i => i.indexOf(label) === 0); if (k < 0) return 'fehlt: ' + label; const key = k > m.sel && k - m.sel <= m.items.length / 2 || k < m.sel && m.sel - k > m.items.length / 2 ? 'down' : 'up'; for (let i = 0; i < m.items.length + 2 && window.__menu().sel !== k; i++) await LMDebug.press(key, 3); if (window.__menu().sel !== k) return 'nicht erreicht'; await LMDebug.press('a', 6); return 'ok'; };
  });
  const choose = l => ev(l => window.__choose(l), l), menu = () => ev(() => window.__menu());
  await ff(page, 10); await shot(page, 'cheat_welt.png');
  const mark = await ev(() => { Engine.draw(); const a = Array.from(Gfx.read().data).slice(135 * 640, 144 * 640).join(); const o = Cheat.overlay; Cheat.overlay = () => { }; Engine.draw(); const b = Array.from(Gfx.read().data).slice(135 * 640, 144 * 640).join(); Cheat.overlay = o; return a !== b; });
  ok(mark, 'In der Welt steht unten links die Marke CHEAT');

  // ---------- 4) Hauptmenü -> CHEATS ----------
  await press(page, 'start', 8);
  let m = await menu();
  ok(m && m.items[0] === 'CHEATS' && m.items.includes('SPEICHERN') && m.items[m.items.length - 1] === 'ZURÜCK' && m.rows === 8, 'Hauptmenü: CHEATS steht zuoberst, die Liste rollt (' + m.items.length + ' Einträge, 8 sichtbar)');
  await snap(page, 'Hauptmenü mit CHEATS');
  ok(await choose('CHEATS') === 'ok', 'CHEATS lässt sich mit A öffnen');
  m = await menu();
  ok(m && m.title === 'CHEATS' && m.items.length === 13, 'CHEATS-Menü: ' + JSON.stringify(m && m.items));
  await snap(page, 'CHEATS-Menü');

  // ALLE ITEMS: erst Verbrauchsgegenstände, wichtige Gegenstände nur auf Nachfrage
  ok(await choose('ALLE ITEMS') === 'ok', 'ALLE ITEMS gewählt');
  await mash(page, "UI.layers.some(l => l.o && l.o.items && l.o.items[0] === 'JA')", 600);
  let bag = await ev(() => ({ use: DB.items.filter(i => i.cat !== 'key').every(i => Bag.count(i.id) === 99), keys: DB.items.filter(i => i.cat === 'key' && Bag.has(i.id)).length, nKeys: DB.items.filter(i => i.cat === 'key').length, n: DB.items.filter(i => i.cat !== 'key').length, ask: window.__menu().sel }));
  ok(bag.use && bag.keys < bag.nKeys, 'Alle ' + bag.n + ' Verbrauchsgegenstände liegen 99-mal im Beutel; wichtige Gegenstände noch nicht (' + bag.keys + '/' + bag.nKeys + ')');
  ok(bag.ask === 1, 'Die Nachfrage nach den wichtigen Gegenständen steht auf NEIN (kein Versehen möglich)');
  await snap(page, 'Nachfrage wichtige Gegenstände');
  await press(page, 'up', 3); await press(page, 'a', 6);
  await mash(page, "(() => { const m = window.__menu(); return m && m.title === 'CHEATS'; })() && !UI.layers.includes(UI.tb)", 600);
  bag = await ev(() => ({ keys: DB.items.filter(i => i.cat === 'key').every(i => Bag.count(i.id) === 1), n: DB.items.length, all: DB.items.every(i => Bag.has(i.id)) }));
  ok(bag.keys && bag.all, 'Nach JA: alle ' + bag.n + ' Gegenstände im Beutel (wichtige je 1)');

  // GELD
  const money0 = await ev(() => G.money);
  await choose('GELD'); await mash(page, "(() => { const m = window.__menu(); return m && m.title === 'CHEATS'; })() && !UI.layers.includes(UI.tb)", 600);
  ok(await ev(() => G.money) === money0 + 50000, 'GELD: $' + money0 + ' -> $' + (money0 + 50000));

  // TEMPO und RENNEN (Menütexte zeigen den Zustand)
  await choose('TEMPO'); m = await menu(); const tempo = [m.items[2]];
  await choose('TEMPO'); tempo.push((await menu()).items[2]); await choose('TEMPO'); tempo.push((await menu()).items[2]); await choose('TEMPO'); tempo.push((await menu()).items[2]);
  ok(tempo.join() === 'TEMPO: 2x,TEMPO: 4x,TEMPO: 8x,TEMPO: 1x', 'TEMPO schaltet 2x -> 4x -> 8x -> 1x: ' + tempo.join(' / '));
  await choose('RENNEN'); m = await menu();
  ok(m.items[3] === 'RENNEN: AN' && await ev(() => Cheat.run), 'RENNEN: AN');
  await choose('MEDAILLEN'); m = await menu();
  const nG = await ev(() => DB.gyms.length);
  ok(m.items[5] === 'MEDAILLEN: ' + nG + '/' + nG && await ev(() => G.badges.length === DB.gyms.length), 'MEDAILLEN: alle ' + nG + ' auf einen Schlag');
  await choose('WILDE'); await choose('GEGNER 1 LP'); await choose('DURCH WAND'); m = await menu();
  ok(m.items[9] === 'WILDE: AUS' && m.items[10] === 'GEGNER 1 LP: AN' && m.items[11] === 'DURCH WAND: AN', 'Schalter: ' + m.items.slice(9, 12).join(' / '));
  await snap(page, 'Schalter gesetzt');
  await ev(() => { Cheat.ko = false; Cheat.ghost = false; Cheat.noWild = false; Cheat.run = false; });

  // TEAM LEVEL +5 und ANIMORA HOLEN über das Menü
  const lv0 = await ev(() => G.party.map(m => m.level));
  await choose('TEAM LEVEL'); await mash(page, "(() => { const m = window.__menu(); return m && m.title === 'CHEATS'; })() && !UI.layers.includes(UI.tb)", 600);
  const lv1 = await ev(() => G.party.map(m => m.level));
  ok(lv1.every((l, i) => l === Math.min(100, lv0[i] + 5)), 'TEAM LEVEL +5: ' + lv0.join() + ' -> ' + lv1.join());
  await choose('ANIMORA HOLEN'); m = await menu();
  ok(m && m.title === 'WELCHES?' && m.items.length === await ev(() => DB.monsters.length) && m.rows === 8, 'ANIMORA HOLEN: Liste mit allen ' + (m && m.items.length) + ' Animoras');
  await snap(page, 'Animora holen');
  await press(page, 'right', 3); await press(page, 'right', 3); const pg = [(await menu()).sel]; await press(page, 'left', 3); pg.push((await menu()).sel); await press(page, 'left', 3); await press(page, 'left', 3); pg.push((await menu()).sel);
  ok(pg.join() === '16,8,0', 'RECHTS/LINKS blättert seitenweise durch die Liste (Auswahl ' + pg.join(' -> ') + ')');
  const n0 = await ev(() => G.party.length);
  ok(await choose(String(await ev(() => DB.monsters.length)).padStart(3, '0')) === 'ok', 'Letztes Animora der Liste ist erreichbar (Liste rollt)');
  await mash(page, "(() => { const m = window.__menu(); return m && m.title === 'CHEATS'; })() && !UI.layers.includes(UI.tb)", 600);
  ok(await ev(n0 => G.party.length === n0 + 1 && G.party[n0].species === DB.monsters[DB.monsters.length - 1].id && G.caught[DB.monsters[DB.monsters.length - 1].id] === true, n0), 'Es ist im Team und im Lexikon eingetragen');

  // TELEPORT über das Menü: Aussenkarte -> Innenraum
  ok(await choose('TELEPORT') === 'ok', 'TELEPORT gewählt');
  m = await menu(); const places = await ev(() => Cheat.places().map(p => ({ id: p.map && p.map.id, name: p.map ? p.map.name : '', inner: p.inner.map(x => x.id) })));
  ok(m && m.title === 'WOHIN?' && m.items.length === places.length, 'Teleport-Liste: ' + places.length + ' Orte');
  await snap(page, 'Teleport: Orte');
  const all = await ev(() => DB.maps.map(m => m.id)), listed = places.flatMap(p => (p.id ? [p.id] : []).concat(p.inner));
  ok(listed.length === all.length && all.every(id => listed.includes(id)), 'Jede der ' + all.length + ' Karten steht genau einmal in der Teleport-Liste');
  const sieg = places.find(p => p.id === 'siegerstrasse');
  ok(await choose(sieg.name) === 'ok', 'Ort gewählt: ' + sieg.name);
  m = await menu();
  ok(m && m.items[0] === 'DRAUSSEN' && m.items.length === sieg.inner.length + 1, 'Untermenü: DRAUSSEN + ' + sieg.inner.length + ' Innenräume: ' + JSON.stringify(m && m.items));
  await snap(page, 'Teleport: Innenräume');
  const halle = await ev(() => Data.map('liga_halle').name);
  ok(await choose(halle) === 'ok', 'Innenraum gewählt: ' + halle);
  await mash(page, "World.mapId === 'liga_halle' && !World.lock && Gfx.fade === 0", 2000);
  ok(await ev(() => World.mapId === 'liga_halle' && !UI.layers.length && !World.blocked(World.p.x, World.p.y)), 'Teleport in die Liga-Halle: angekommen, Menüs sind zu');
  await snap(page, 'In der Liga-Halle');

  // ---------- 5) Teleport auf jede Karte ----------
  const tp = await ev(async () => {
    const bad = [];
    for (const m of DB.maps) {
      const e = Cheat.entry(m); World.enter(m.id, e.x, e.y, e.dir);
      const p = World.p; if (World.mapId !== m.id || p.x !== e.x || p.y !== e.y) { bad.push(m.id + ': nicht angekommen'); continue; }
      if (World.cellSolid(e.x, e.y) || World.entAt(e.x, e.y, true)) { bad.push(m.id + ': Ankunft in einem Hindernis (' + e.x + ',' + e.y + ')'); continue; }
      // Von hier aus muss ein Ausgang (Tür, Treppe oder offener Kartenrand) erreichbar sein.
      const seen = new Set([e.y * m.w + e.x]), todo = [[e.x, e.y]]; let exit = false;
      const edge = (x, y) => (m.connections.north && y === 0) || (m.connections.south && y === m.h - 1) || (m.connections.west && x === 0) || (m.connections.east && x === m.w - 1);
      while (todo.length && !exit) {
        const [x, y] = todo.shift(); if (m.warps.some(w => w.x === x && w.y === y) || edge(x, y)) { exit = true; break; }
        for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { const nx = x + dx, ny = y + dy, k = ny * m.w + nx; if (nx < 0 || ny < 0 || nx >= m.w || ny >= m.h || seen.has(k)) continue; if (m.warps.some(w => w.x === nx && w.y === ny)) { exit = true; break; } if (World.blocked(nx, ny)) continue; seen.add(k); todo.push([nx, ny]); }
      }
      if (!exit && (m.warps.length || Object.keys(m.connections).length)) bad.push(m.id + ': kein Ausgang erreichbar von (' + e.x + ',' + e.y + ')');
    }
    return { n: DB.maps.length, bad: bad };
  });
  ok(tp.bad.length === 0, 'Teleport-Ankunft auf allen ' + tp.n + ' Karten: freies Feld mit erreichbarem Ausgang' + (tp.bad.length ? ' – ' + tp.bad.join(' | ') : ''));
  // Echte Sprünge (mit Überblendung und Eintritts-Ereignissen) an weit entfernte Orte
  for (const id of ['eisgrotte', 'liga_thron', 'wolkensteig', 'welpenhain']) {
    const r = await ev(async id => { let done = false; Cheat.go(id).then(() => { done = true; }); for (let i = 0; i < 2000 && !done; i++) { Engine.tick(); await LMDebug.yield(); } const fin = done && await Bot.until(() => World.mapId === id && !World.lock && Gfx.fade === 0, 3000); return { fin, map: World.mapId, free: !World.blocked(World.p.x, World.p.y) }; }, id);
    ok(r.fin && r.map === id && r.free, 'Cheat.go("' + id + '"): angekommen und spielbereit');
    await snap(page, 'Teleport: ' + id);
  }

  // ---------- 6) Rennen, Tempo, durch Wände ----------
  await ev(() => { World.enter('welpenhain', 4, 11, 'down'); World.encCooldown = 1e9; });
  await ff(page, 4);
  const walk = await ev(async () => {
    const run = async (dir, steps) => { const t0 = Engine.ticks, p = World.p, s0 = p.step; Input.set(dir, true); for (let i = 0; i < 4000 && p.step - s0 < steps; i++) { Engine.tick(); await LMDebug.yield(); } Input.set(dir, false); for (let i = 0; i < 40 && p.moving; i++) Engine.tick(); return Engine.ticks - t0; };
    // freie Gerade suchen
    const m = World.map; let best = null; for (let y = 1; y < m.h - 1 && !best; y++) for (let x = 1; x + 5 < m.w; x++) { let okk = true; for (let i = 0; i <= 5; i++) if (World.blocked(x + i, y) || World.warpAt(x + i, y, 'step') || World.zoneAt(x + i, y) || World.kindAt(x + i, y) === 'ledge') okk = false; if (okk) { best = [x, y]; break; } }
    if (!best) return null;
    World.enter(World.mapId, best[0], best[1], 'right'); Cheat.run = false; const slow = await run('right', 5);
    World.enter(World.mapId, best[0], best[1], 'right'); Cheat.run = true; const fast = await run('right', 5); Cheat.run = false;
    return { slow, fast, x: World.p.x - best[0] };
  });
  ok(walk && walk.fast * 2.5 < walk.slow && walk.x === 5, 'RENNEN: 5 Felder in ' + (walk && walk.fast) + ' statt ' + (walk && walk.slow) + ' Ticks');
  const ghost = await ev(async () => {
    const m = World.map, p = World.p; let spot = null;
    for (let y = 1; y < m.h - 1 && !spot; y++) for (let x = 1; x < m.w - 2; x++) if (!World.blocked(x, y) && World.cellSolid(x + 1, y) && World.kindAt(x + 1, y) !== 'ledge' && !World.warpAt(x + 1, y) && !World.warpAt(x, y)) { spot = [x, y]; break; }
    if (!spot) return null;
    const go = async () => { World.enter(World.mapId, spot[0], spot[1], 'right'); Input.set('right', true); for (let i = 0; i < 40; i++) { Engine.tick(); await LMDebug.yield(); if (World.p.x !== spot[0]) break; } Input.set('right', false); for (let i = 0; i < 40 && World.p.moving; i++) Engine.tick(); return World.p.x - spot[0]; };
    Cheat.ghost = false; const a = await go(); Cheat.ghost = true; const b = await go(); const inWall = World.cellSolid(World.p.x, World.p.y); Cheat.ghost = false;
    const restored = World.blocked(spot[0] + 1, spot[1]);
    return { a, b, inWall, restored };
  });
  ok(ghost && ghost.a === 0 && ghost.b >= 1 && ghost.inWall && ghost.restored, 'DURCH WAND: ohne Cheat bleibt man stehen, mit Cheat geht man ins Hindernis; danach gelten die Wände wieder');
  // Tempo in Echtzeit: Ticks je Sekunde bei 1x und 4x
  const speed = await ev(async () => {
    World.enter('welpenhain', 4, 11, 'down'); Engine.manual = false;
    const meas = async ms => { const t0 = Engine.ticks, a = performance.now(); await new Promise(r => setTimeout(r, ms)); return (Engine.ticks - t0) / ((performance.now() - a) / 1000); };
    Cheat.speed = 1; await meas(200); const one = await meas(1200); Cheat.speed = 4; const four = await meas(1200); Cheat.speed = 1; Engine.manual = true; return { one, four };
  });
  ok(speed.one > 20 && speed.four / speed.one > 3.2 && speed.four / speed.one < 4.8, 'TEMPO 4x: ' + speed.four.toFixed(0) + ' statt ' + speed.one.toFixed(0) + ' Ticks je Sekunde (Faktor ' + (speed.four / speed.one).toFixed(2) + ')');

  // ---------- 7) Wilde Animoras aus / Gegner 1 LP ----------
  const wild = await ev(async () => {
    // Karte mit Gras suchen
    let spot = null; for (const m of DB.maps) { if (!m.encounters.some(t => !t.method && (t.zone | 0) === 1) || m.fogSight > 0) continue; World.enter(m.id, 1, 1, 'down'); for (let y = 0; y < m.h && !spot; y++) for (let x = 0; x < m.w; x++) if (World.zoneAt(x, y) === 1 && !World.blocked(x, y)) { spot = [m.id, x, y]; break; } if (spot) break; }
    if (!spot) return null;
    const rnd = Math.random; World.enter(spot[0], spot[1], spot[2], 'down'); World.encCooldown = 0; Math.random = () => 0;
    Cheat.noWild = true; const off = World.checkEncounter(); const lockOff = World.lock;
    Cheat.noWild = false; Cheat.ko = true; const on = World.checkEncounter(); Math.random = rnd;
    await Bot.until(() => Battle.active && UI.layers.some(l => l.o && l.o.cols === 2), 1500);
    const E = Battle.E(), hp = E && E.hp, shown = Battle.v && Battle.v.eHp;
    return { map: spot[0], off, lockOff, on, hp, shown, active: Battle.active };
  });
  ok(wild && wild.off === false && !wild.lockOff, 'WILDE: AUS – im hohen Gras von ' + (wild && wild.map) + ' taucht nichts auf, selbst wenn der Zufall es erzwingt');
  ok(wild && wild.on === true && wild.active, 'WILDE: AN – dieselbe Stelle löst wieder einen Kampf aus');
  ok(wild && wild.hp === 1, 'GEGNER 1 LP: Der Gegner hat bei der Befehlswahl noch 1 LP');
  await snap(page, 'Gegner mit 1 LP');
  const won = await ev(async () => { await Bot.free(4000); const r = !Battle.active && G.party.some(Mon.alive); Cheat.ko = false; return r; });
  ok(won, 'Der Kampf ist mit einer Attacke gewonnen');

  // ---------- 8) Team: Entwicklung beim Level-Cheat, Heilen, Speicher ----------
  const team = await ev(() => {
    G.party = [Mon.create('zwickel', 25)]; G.party[0].hp = 1; G.party[0].status = 'poison'; Cheat.levelUp(5);
    const a = G.party[0], r = { sp: a.species, lv: a.level, full: a.hp === Mon.maxHp(a), st: a.status, moves: a.moves.map(m => m.id), nm: a.moves.length };
    a.hp = 0; a.moves[0].pp = 0; Cheat.heal(); r.healed = a.hp === Mon.maxHp(a) && a.moves[0].pp === Data.move(a.moves[0].id).pp;
    G.party = [Mon.create('zwickel', 98)]; Cheat.levelUp(5); r.cap = G.party[0].level;
    while (G.party.length < 6) Mon.give(Mon.create(DB.monsters[0].id, 5)); const st0 = G.storage.length; r.where = Cheat.give('ramboss'); r.stored = G.storage.length === st0 + 1 && G.storage[st0].species === 'ramboss' && G.storage[st0].level === 100;
    return r;
  });
  ok(team.sp === 'scherox' && team.lv === 30 && team.full && !team.st && team.nm <= 4 && team.moves.includes('superkante'), 'TEAM LEVEL +5: Zwickel Lv25 -> ' + team.sp + ' Lv' + team.lv + ', geheilt, Attacken ' + team.moves.join('/'));
  ok(team.healed, 'TEAM HEILEN füllt LP und AP');
  ok(team.cap === 100, 'Level-Cheat hört bei Level 100 auf');
  ok(team.where === 'storage' && team.stored, 'ANIMORA HOLEN bei vollem Team: landet im Animora-Speicher (auf dem Level des stärksten Teammitglieds)');

  // ---------- 9) Speichern: nur der Cheat-Stand ändert sich ----------
  const sv = await ev(real => { G.flags.cheat_stand = true; World.enter('welpenhain', 4, 11, 'down'); Save.write(); return { cheat: Store.get(Save.key()), realNow: Store.get(real.key), same: Store.get(real.key) === real.text }; }, real);
  ok(sv.same && /cheat_stand/.test(sv.cheat) && !/cheat_stand/.test(sv.realNow), 'SPEICHERN in der Cheat-Datei lässt den echten Spielstand unverändert');
  // Das normale Spiel sieht den Cheat-Stand nicht
  ok(s.errors.length === 0, 'keine JS-Fehler (Cheat-Datei)' + (s.errors.length ? ': ' + s.errors.slice(0, 4).join(' | ') : ''));
  await montage(page, 'cheat_uebersicht.png', 4);
  await page.goto('file://' + FILE); await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.ticks > 2);
  const back = await ev(() => { const st = Save.read(); return { key: Save.key(), money: st && st.money, flag: st && st.flags.cheat_stand, bag: st && Object.keys(st.bag).length }; });
  ok(back.money === 1234 && !back.flag && back.key === real.key, 'Zurück im normalen Spiel: Stand wie vorher ($' + back.money + ', ' + back.bag + ' Sorten im Beutel, keine Cheat-Spuren)');
  await s.browser.close();

  // ---------- 10) Cheat-Datei ohne vorhandenen Spielstand: neues Spiel, Tempo wirkt nicht im Titelbild-Absturz ----------
  s = await open(CHEAT); page = s.page;
  ok(await page.evaluate(() => !Cheat.copied && !Save.exists()), 'Frischer Browser: nichts zu kopieren, kein Spielstand');
  await newGame(page);
  await page.evaluate(() => { Cheat.speed = 8; Engine.manual = false; }); await page.waitForTimeout(600);
  await page.evaluate(() => { Engine.manual = true; Cheat.speed = 1; });
  ok(await page.evaluate(() => World.active && !!G && Menus.extra.length === 1), 'Neues Spiel in der Cheat-Datei läuft, auch mit TEMPO 8x');
  ok(s.errors.length === 0, 'keine JS-Fehler (frischer Start)' + (s.errors.length ? ': ' + s.errors.slice(0, 4).join(' | ') : ''));
  await s.browser.close();
})().catch(e => { console.log('FAIL Ausnahme: ' + (e && e.stack || e)); process.exitCode = 1; });
