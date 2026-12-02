
// ===== [10] WELT =============================================================
// Karten, Kollision, Übergänge, NPCs/Ereignisse, Trainer-Sichtlinien, Begegnungen.
const World = {
  active: false, map: null, mapId: '', ents: [], lock: 0, anim: 0, layerCache: {}, bubble: null, encCooldown: 0, bumpT: 0,
  rustle: null,   // {x,y,t}: aufwirbelndes Gras unter dem Spieler
  bob: null,      // {x,y,t,bite}: Schwimmer beim Angeln
  // Spielerfigur: x/y = Rasterposition; während einer Bewegung läuft mt von 0 bis len (Pixel).
  p: { kind: 'player', x: 0, y: 0, dir: 'down', moving: false, mt: 0, len: 16, dx: 0, dy: 0, speed: 1, step: 0, turn: 0, walked: false, hop: false, scripted: false },

  start() { World.lock = 0; World.dirtyTiles(); UI.bannerT = 0; World.bubble = null; World.active = true; World.enter(G.map, G.x, G.y, G.dir); },

  // --- Kartenzugriff ---------------------------------------------------------
  // Ebenen einer Karte inkl. dauerhafter Änderungen aus dem Spielstand (Aktion "setTile").
  L(map) {
    let c = World.layerCache[map.id];
    if (!c) {
      c = map.layers; const pre = map.id + '|'; let copied = false;
      for (const k in G.tiles) {
        if (k.indexOf(pre) !== 0) continue;
        if (!copied) { c = { ground: c.ground.slice(), deco: c.deco.slice(), objects: c.objects.slice(), collision: c.collision, encounter: c.encounter }; copied = true; }
        const a = k.split('|'), x = +a[2], y = +a[3];
        if (Array.isArray(c[a[1]]) && a[1] !== 'collision' && a[1] !== 'encounter' && x >= 0 && y >= 0 && x < map.w && y < map.h) c[a[1]][y * map.w + x] = G.tiles[k] | 0;
      }
      World.layerCache[map.id] = c;
    }
    return c;
  },
  dirtyTiles() { World.layerCache = {}; },
  // Übersetzt Koordinaten relativ zur aktuellen Karte in {map,x,y}; berücksichtigt nahtlose Nachbarkarten.
  resolve(x, y) {
    const m = World.map; if (x >= 0 && y >= 0 && x < m.w && y < m.h) return { map: m, x: x, y: y };
    const c = m.connections; let n = null, nx = 0, ny = 0;
    if (y < 0 && c.north && (n = Data.map(c.north.map))) { nx = x - (c.north.offset | 0); ny = n.h + y; }
    else if (y >= m.h && c.south && (n = Data.map(c.south.map))) { nx = x - (c.south.offset | 0); ny = y - m.h; }
    else if (x < 0 && c.west && (n = Data.map(c.west.map))) { nx = n.w + x; ny = y - (c.west.offset | 0); }
    else if (x >= m.w && c.east && (n = Data.map(c.east.map))) { nx = x - m.w; ny = y - (c.east.offset | 0); }
    return n && nx >= 0 && ny >= 0 && nx < n.w && ny < n.h ? { map: n, x: nx, y: ny } : null;
  },
  tilesAt(x, y) { const r = World.resolve(x, y); if (!r) return null; const L = World.L(r.map), i = r.y * r.map.w + r.x; return { L: L, i: i, t: [Data.tile(L.objects[i]), Data.tile(L.deco[i]), Data.tile(L.ground[i])] }; },
  kindAt(x, y) { const c = World.tilesAt(x, y); if (!c) return ''; for (const t of c.t) if (t && t.kind) return t.kind; return ''; },
  // Kollision aus Kollisionsebene (1 = frei, 2 = blockiert) bzw. automatisch aus den Tiles.
  cellSolid(x, y) {
    const c = World.tilesAt(x, y); if (!c) return true;
    const col = c.L.collision[c.i]; if (col === 1) return false; if (col === 2) return true;
    if (!c.t[2]) return true;                       // kein Boden = Leere
    for (const t of c.t) if (t && t.solid) return true;
    return false;
  },
  entAt(x, y, solidOnly) {
    for (const e of World.ents) {
      if (e.hidden) continue; if (solidOnly && e.kind === 'event' && !e.def.solid) continue;
      if ((e.x === x && e.y === y) || (e.moving && e.x + e.dx === x && e.y + e.dy === y)) return e;
    }
    return null;
  },
  playerAt(x, y) { const p = World.p; return (p.x === x && p.y === y) || (p.moving && p.x + p.dx * (p.len / 16) === x && p.y + p.dy * (p.len / 16) === y) || (p.moving && p.hop && p.x === x && p.y + 1 === y); },
  blocked(x, y, who) { return World.cellSolid(x, y) || !!World.entAt(x, y, true) || (who && who !== World.p && World.playerAt(x, y)); },
  zoneAt(x, y) { const m = World.map, z = World.L(m).encounter[y * m.w + x] | 0; if (z === 9) return 0; if (z > 0) return z; return World.kindAt(x, y) === 'grass' ? 1 : 0; },
  warpAt(x, y, kind) { return World.map.warps.find(w => w.x === x && w.y === y && (w.kind || 'step') === kind) || null; },

  // --- Kartenwechsel ---------------------------------------------------------
  enter(mapId, x, y, dir, opts) {
    let m = Data.map(mapId);
    if (!m) { m = Data.map(DB.meta.startMap) || DB.maps[0]; if (!m) return false; x = DB.meta.startX; y = DB.meta.startY; }
    const prev = World.map, p = World.p; World.map = m; World.mapId = m.id;
    p.x = U.clamp(x | 0, 0, m.w - 1); p.y = U.clamp(y | 0, 0, m.h - 1); if (dir) p.dir = dir;
    p.moving = false; p.mt = 0; p.hop = false; p.scripted = false;
    World.ents = [];
    for (const d of m.npcs) World.ents.push({ kind: 'npc', def: d, x: d.x | 0, y: d.y | 0, hx: d.x | 0, hy: d.y | 0, dir: d.dir || 'down', moving: false, mt: 0, dx: 0, dy: 0, step: 0, wait: U.randInt(20, 120), hidden: false });
    for (const d of m.events) World.ents.push({ kind: 'event', def: d, x: d.x | 0, y: d.y | 0, hidden: false });
    World.refresh();
    if (m.song) Sound.playSong(m.song);
    if (m.kind === 'outdoor' && (!prev || prev.id !== m.id) && !(opts && opts.quiet)) UI.banner(m.name);
    return true;
  },
  // Sichtbarkeit aller NPCs/Ereignisse neu bestimmen (nach jedem Script und bei Kartenwechsel).
  refresh() {
    for (const e of World.ents) {
      const st = G.npcState[World.mapId + '|' + e.def.id];
      if (e.kind === 'event' && e.def.once && Game.flag(World.onceKey(e))) e.hidden = true;
      else if (st && st.hidden != null) e.hidden = !!st.hidden;
      else e.hidden = !Cond.all(e.def.visibleIf);
    }
  },
  onceKey(e) { return 'once|' + World.mapId + '|' + e.def.id; },
  async warp(mapId, x, y, dir, opts) {
    const fade = !opts || opts.fade !== false;
    if (fade) await UI.fadeOut();
    World.enter(mapId, x, y, dir);
    if (fade) { await wait(6); await UI.fadeIn(); }
    await World.autoEvents();
  },
  warpDenied(w) {
    if (!Cond.all(w.cond)) return w.denied || 'Hier geht es noch nicht weiter.';
    if (!Data.map(w.toMap)) return 'Dieser Übergang führt ins Leere. (Zielkarte fehlt)';
    if (w.toMap !== World.mapId) { const gym = Gyms.byMap(w.toMap); if (gym) { const t = Gyms.entryDenied(gym); if (t) return t; } }
    return null;
  },
  async useWarp(w) {
    const denied = World.warpDenied(w); if (denied) { await UI.say(denied); return; }
    Sound.sfx(World.kindAt(w.x, w.y) === 'stairs' ? 'stairs' : 'door');
    await World.warp(w.toMap, w.toX | 0, w.toY | 0, w.toDir || World.p.dir);
  },
  async autoEvents() { for (const e of World.ents.slice()) if (e.kind === 'event' && e.def.trigger === 'enter' && !e.hidden && World.page(e)) await World.runEnt(e); },

  // --- Scripts ---------------------------------------------------------------
  // Führt einen async-Ablauf aus und sperrt währenddessen die Spielersteuerung.
  async run(fn) {
    World.lock++;
    try { await fn(); } catch (e) { console.error('Leinenmeister: Ablauf-Fehler', e); }
    World.lock = Math.max(0, World.lock - 1); if (!World.lock) { UI.hideMon(); UI.hidePortrait(); } World.refresh(); Input.clear();
  },
  page(e) { return (e.def.pages || []).find(p => Cond.all(p.if)) || null; },
  async runEnt(e, talk) {
    const def = e.def;
    if (e.kind === 'npc') {
      if (talk && !e.moving) e.dir = OPP[World.p.dir];
      const tr = def.trainer ? Data.trainer(def.trainer) : null;
      if (tr && Trainers.canFight(tr)) { await World.engage(e, tr, false); return; }
      const pg = World.page(e);
      if (pg) await Script.run(pg.do, { self: e });
      else if (tr && tr.after) await UI.say(tr.after);
      return;
    }
    const pg = World.page(e); if (!pg) return;
    await Script.run(pg.do, { self: e });
    if (def.once) Game.setFlag(World.onceKey(e), true);
  },
  async exclaim(target) { Sound.sfx('exclaim'); World.bubble = { e: target, t: 40 }; await wait(40); World.bubble = null; },
  // Trainer hat den Spieler entdeckt (bySight) oder wurde angesprochen.
  async engage(e, tr, bySight) {
    const p = World.p;
    if (bySight) {
      await World.exclaim(e);
      for (let i = 0; i < 12; i++) { const d = DIRS[e.dir]; if (e.x + d.x === p.x && e.y + d.y === p.y) break; if (World.cellSolid(e.x + d.x, e.y + d.y) || World.entAt(e.x + d.x, e.y + d.y, true)) break; await World.walkEnt(e, e.dir, true); }
      p.dir = OPP[e.dir];
    }
    await Trainers.fight(tr, {});
  },
  checkSight() {
    if (World.lock || !G.party.some(Mon.alive)) return false; const p = World.p;
    for (const e of World.ents) {
      if (e.kind !== 'npc' || e.hidden || !e.def.trainer || e.moving) continue;
      const tr = Data.trainer(e.def.trainer);
      if (!tr || G.defeated[tr.id] || !Cond.all(tr.cond) || !(tr.sight > 0) || Gyms.byLeader(tr.id)) continue;
      const d = DIRS[e.dir];
      for (let i = 1; i <= tr.sight; i++) {
        const x = e.x + d.x * i, y = e.y + d.y * i;
        if (x === p.x && y === p.y) { World.run(() => World.engage(e, tr, true)); return true; }
        if (World.cellSolid(x, y) || World.entAt(x, y, true)) break;
      }
    }
    return false;
  },
  checkEncounter() {
    if (World.encCooldown > 0) { World.encCooldown--; return false; }
    const p = World.p, m = World.map; if (!G.party.some(Mon.alive)) return false;
    const zone = World.zoneAt(p.x, p.y); let tab = zone ? m.encounters.find(t => (t.zone | 0) === zone && !t.method) : null, fog = false;
    if (!tab && m.fogSight > 0) { tab = m.encounters.find(t => t.method === 'fog'); fog = true; }     // im Nebel tauchen Monster überall auf, nicht nur im Gras
    if (!tab) return false;
    if (Math.random() * 100 >= (tab.rate == null ? 10 : tab.rate)) return false;
    const slots = tab.slots.filter(s => Data.hasMon(s.species) && Cond.all(s.cond)); if (!slots.length) return false;
    const s = U.weighted(slots, q => q.weight == null ? 1 : q.weight), a = s.min | 0 || 1, b = s.max | 0 || a;
    const mon = Mon.create(s.species, U.randInt(Math.min(a, b), Math.max(a, b)));
    World.run(async () => { if (fog) await World.fogAppear(mon); const res = await Battle.start({ kind: 'wild', enemy: [mon] }); await World.afterBattle(res, false); });
    return true;
  },
  // ----- Nebel (Map.fogSight = Sichtweite in Feldern, 0 = kein Nebel) -----------------------------------------
  // Gegenstände mit "light" (z.B. Laterne) vergrössern die Sichtweite.
  fogSight() { const m = World.map; if (!m || !(m.fogSight > 0)) return 0; let s = +m.fogSight, l = 0; for (const i of DB.items) if (i.light > 0 && Bag.has(i.id)) l = Math.max(l, +i.light); return s + l; },
  // Ein Schatten nähert sich aus dem Nebel (vor dem Kampf).
  async fogAppear(mon) {
    const S = World.fogSight() || 3; World.shade = { key: Mon.sp(mon).sprites.front, dist: S + 1.5 }; Sound.sfx('ghost');
    for (let i = 0; i < 56; i++) { World.shade.dist = S + 1.5 - (S + 0.4) * (i / 56); if (i === 40) Sound.sfx('exclaim'); await frame(); }
    await UI.say('Aus dem Nebel taucht etwas auf!'); World.shade = null;
  },
  fogTiles(col) {
    if (World._fog && World._fog.col === col) return World._fog.t;
    const t = [0.25, 0.5, 0.75].map((f, n) => { const c = document.createElement('canvas'); c.width = c.height = 8; const x = c.getContext('2d'); x.fillStyle = col; for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const on = n === 0 ? (i % 2 === 0 && j % 2 === 0 && (i + j) % 4 === 0) || (i % 4 === 2 && j % 4 === 2) : n === 1 ? (i + j) % 2 === 0 : !(i % 2 === 1 && j % 2 === 1); if (on) x.fillRect(i, j, 1, 1); } return c; });
    World._fog = { col: col, t: t }; return t;
  },
  // Deckt alles ausserhalb der Sichtweite mit Nebel zu (gerasterte Übergänge). cx/cy = Spieler in Bildschirm-Pixeln.
  drawFog(cx, cy) {
    const S = World.fogSight(), t = World.fogTiles(Gfx.css[0]), a = World.anim;
    for (let by = 0; by < 18; by++) for (let bx = 0; bx < 20; bx++) {
      const x = bx * 8, y = by * 8, d = Math.hypot(x + 4 - cx, y + 4 - cy) / 16 - S + Math.sin((a + bx * 7 + by * 13) / 30) * 0.12;
      if (d < -0.6) continue;
      if (d >= 1.2) { Gfx.rect(x, y, 8, 8, 0); if ((bx * 5 + by * 3 + (a >> 5)) % 13 === 0) Gfx.rect(x + 2, y + 3, 4, 1, 1); }
      else Gfx.ctx.drawImage(t[d < 0 ? 0 : d < 0.6 ? 1 : 2], x, y);
    }
    const s = World.shade;       // Schatten eines Monsters, das aus dem Nebel kommt
    if (s) { const c = Gfx.get(s.key, false, 'sil'), d = DIRS[World.p.dir]; Gfx.ctx.drawImage(c, Math.round(cx + d.x * s.dist * 16 - c.width / 2), Math.round(cy + d.y * s.dist * 16 - c.height / 2 - 4 + Math.sin(a / 6) * 1.5)); }
  },
  // Heimleine: bringt den Spieler zum zuletzt besuchten Heilzentrum zurück.
  async goHome(it) {
    if (World.map.kind === 'indoor') { await UI.say('Hier drinnen findet die ' + it.name + ' den Heimweg nicht.'); return; }
    const r = G.respawn, m = Data.map(r.map); if (!m) { await UI.say('Die ' + it.name + ' weiss nicht, wohin.'); return; }
    if (!(await UI.ask('Der ' + it.name + ' zum letzten Heilzentrum folgen (' + m.name + ')?'))) return;
    Bag.remove(it.id, 1); Sound.sfx('flee'); await UI.fadeOut(); World.enter(r.map, r.x, r.y, r.dir); await wait(12); await UI.fadeIn();
  },
  // Nach jedem Kampf aufrufen. Liefert true, wenn der Spieler ohnmächtig wurde (Ablauf abbrechen).
  async afterBattle(res, canLose) {
    if (res === 'lose' && !canLose) { await World.whiteout(); return true; }
    if (res === 'lose') Mon.healParty();
    if (World.map && World.map.song) Sound.playSong(World.map.song);
    await UI.fadeIn(); World.encCooldown = 4; return false;
  },
  async whiteout() {
    const d = Game.diff(), loss = Math.floor(G.money * (d.loss != null ? +d.loss : +DB.meta.whiteoutLoss || 0)); Game.addMoney(-loss);
    Mon.healParty(); Gfx.fade = 3;
    const r = G.respawn || {}; World.enter(Data.map(r.map) ? r.map : DB.meta.startMap, r.x, r.y, r.dir || 'down', { quiet: true });
    await wait(40); await UI.fadeIn(false, 8);
    await UI.say('{PLAYER} wurde in Sicherheit gebracht. Deine Animoras sind wieder bei Kräften.' + (loss > 0 ? '\n\nUnterwegs hast du $' + loss + ' verloren...' : ''));
  },

  // --- Bewegung --------------------------------------------------------------
  async walkEnt(e, dir, force) {
    e.dir = dir; const d = DIRS[dir];
    if (!force && World.blocked(e.x + d.x, e.y + d.y, e)) { await wait(8); return false; }
    e.moving = true; e.dx = d.x; e.dy = d.y; e.mt = 0; e.step++;
    while (e.moving) await frame();
    return true;
  },
  async walkPlayer(dir) {
    const p = World.p, d = DIRS[dir]; p.dir = dir;
    if (World.blocked(p.x + d.x, p.y + d.y)) { await wait(8); return false; }
    p.moving = true; p.scripted = true; p.dx = d.x; p.dy = d.y; p.mt = 0; p.len = 16; p.speed = 1; p.hop = false; p.step++;
    while (p.moving) await frame();
    return true;
  },
  tryMove(dir) {
    const p = World.p, d = DIRS[dir], nx = p.x + d.x, ny = p.y + d.y; p.dir = dir;
    const pw = World.warpAt(p.x, p.y, 'push');
    if (pw && (pw.dir || 'down') === dir) { World.run(() => World.useWarp(pw)); return; }
    if (World.kindAt(nx, ny) === 'ledge') {
      if (dir === 'down' && !World.blocked(nx, ny + 1)) { p.moving = true; p.hop = true; p.dx = 0; p.dy = 1; p.mt = 0; p.len = 32; p.speed = 1; p.step++; Sound.sfx('ledge'); }
      else World.bump();
      return;
    }
    const blk = World.entAt(nx, ny, true); if (blk && blk.kind === 'event' && blk.def.pushable) { World.pushBlock(blk, d); return; }
    if (World.blocked(nx, ny)) { World.bump(); return; }
    const sw = World.warpAt(nx, ny, 'step');
    if (sw) { const denied = World.warpDenied(sw); if (denied) { World.run(() => UI.say(denied)); return; } }
    p.moving = true; p.hop = false; p.dx = d.x; p.dy = d.y; p.mt = 0; p.len = 16; p.step++;
  },
  bump() { if (World.anim - World.bumpT > 18) { World.bumpT = World.anim; Sound.sfx('bump'); } },
  // Velo: G.bike merkt sich "aufgestiegen"; gefahren wird nur im Freien und nur, solange ein Gegenstand mit fieldUse "bike" im Beutel ist.
  riding() { return !!(G && G.bike) && World.map && World.map.kind === 'outdoor' && DB.items.some(i => i.fieldUse === 'bike' && Bag.has(i.id)); },
  async toggleBike() {
    if (!World.map || World.map.kind !== 'outdoor') { await UI.say(G.bike ? 'Drinnen schiebst du das Velo. Draussen steigst du wieder auf.' : 'Hier drinnen kannst du nicht Velo fahren!'); return; }
    G.bike = !G.bike; Sound.sfx(G.bike ? 'confirm' : 'cancel');
    await UI.say(G.bike ? '{PLAYER} schwingt sich aufs Velo! Im Freien bist du jetzt viel schneller unterwegs.' : '{PLAYER} steigt vom Velo ab.');
  },
  // Schiebbare Felsen (Ereignis mit pushable): rücken ein Feld weiter, wenn dahinter frei ist. Danach laufen alle Ereignisse mit Auslöser "push".
  pushBlock(b, d) {
    const tx = b.x + d.x, ty = b.y + d.y, m = World.map, k = World.kindAt(tx, ty);
    if (tx < 0 || ty < 0 || tx >= m.w || ty >= m.h || World.blocked(tx, ty) || World.entAt(tx, ty) || World.warpAt(tx, ty, 'step') || World.warpAt(tx, ty, 'push') || k === 'ledge' || k === 'water') { World.bump(); return; }
    b.x = tx; b.y = ty; b.slide = { dx: d.x, dy: d.y, t: 0 }; World.p.pushWait = 12; Sound.sfx('rock');
    const evs = World.ents.filter(e => e.kind === 'event' && !e.hidden && e.def.trigger === 'push' && World.page(e));
    if (evs.length) World.run(async () => { await wait(10); for (const e of evs) await World.runEnt(e); });
  },
  afterStep() {
    const p = World.p, m = World.map; G.steps++; p.walked = true;
    if (p.x >= 0 && p.y >= 0 && p.x < m.w && p.y < m.h && World.kindAt(p.x, p.y) === 'grass') World.rustle = { x: p.x, y: p.y, t: 0 };
    if (p.x < 0 || p.y < 0 || p.x >= m.w || p.y >= m.h) { // nahtloser Wechsel zur Nachbarkarte
      const r = World.resolve(p.x, p.y);
      if (r) { World.enter(r.map.id, r.x, r.y, p.dir); if (World.ents.some(e => e.kind === 'event' && e.def.trigger === 'enter')) World.run(() => World.autoEvents()); }
      else { p.x = U.clamp(p.x, 0, m.w - 1); p.y = U.clamp(p.y, 0, m.h - 1); }
    }
    if (p.scripted) { p.scripted = false; return; }
    const w = World.warpAt(p.x, p.y, 'step');
    if (w) { World.run(() => World.useWarp(w)); return; }
    const ev = World.ents.find(e => e.kind === 'event' && !e.hidden && e.def.trigger === 'step' && e.x === p.x && e.y === p.y);
    if (ev && World.page(ev)) { World.run(() => World.runEnt(ev)); return; }
    if (World.checkSight()) return;
    if (World.checkEncounter()) return;
    if (World.kindAt(p.x, p.y) === 'ice' && !World.lock) {      // Eis: man rutscht weiter, bis etwas im Weg ist
      const d = DIRS[p.dir], nx = p.x + d.x, ny = p.y + d.y;
      if (!World.blocked(nx, ny) && World.kindAt(nx, ny) !== 'ledge' && !World.warpAt(nx, ny, 'step')) { p.moving = true; p.hop = false; p.dx = d.x; p.dy = d.y; p.mt = 0; p.len = 16; p.speed = 2; p.step++; return; }
      World.bump();
    }
    World.control();
  },
  interact() {
    const p = World.p, d = DIRS[p.dir]; let x = p.x + d.x, y = p.y + d.y, e = World.entAt(x, y);
    if (!e && World.kindAt(x, y) === 'counter') e = World.entAt(x + d.x, y + d.y);
    if (e && (e.kind === 'npc' || e.def.trigger === 'interact')) { World.run(() => World.runEnt(e, true)); return; }
    if (!e && World.kindAt(x, y) === 'water' && DB.items.some(i => i.fieldUse === 'fish' && Bag.has(i.id))) World.run(() => World.fish());   // mit Angel vor Wasser: A angelt
  },
  // Angeln: Blickrichtung auf Wasser. Die Fische stehen in einer Begegnungstabelle der Karte mit method = "fish" (rate = Bisschance in %).
  async fish() {
    const p = World.p, d = DIRS[p.dir], x = p.x + d.x, y = p.y + d.y;
    if (World.kindAt(x, y) !== 'water') { await UI.say('Zum Angeln musst du direkt vor einem Gewässer stehen.'); return; }
    if (!G.party.some(Mon.alive)) { await UI.say('Ohne kampfbereites Animora angelst du besser nicht.'); return; }
    World.bob = { x: x, y: y, t: 0, bite: false }; Sound.sfx('throw');
    await UI.say('{PLAYER} wirft die Angel aus...', { keep: true, wait: false });
    const n = U.randInt(60, 150); for (let i = 0; i < n; i++) { World.bob.t = i; await frame(); }
    const tab = World.map.encounters.find(t => t.method === 'fish'), slots = tab ? tab.slots.filter(s => Data.hasMon(s.species) && Cond.all(s.cond)) : [];
    if (!slots.length || Math.random() * 100 >= (tab.rate == null ? 70 : tab.rate)) { World.bob = null; UI.tbHide(); await UI.say(slots.length ? 'Nichts hat angebissen...' : 'Hier scheint nichts zu beissen.'); return; }
    World.bob.bite = true; Sound.sfx('exclaim'); await wait(26); World.bob = null; UI.tbHide();
    await UI.say('Etwas hat angebissen!');
    const s = U.weighted(slots, q => q.weight == null ? 1 : q.weight), a = s.min | 0 || 1, b = s.max | 0 || a;
    const res = await Battle.start({ kind: 'wild', enemy: [Mon.create(s.species, U.randInt(Math.min(a, b), Math.max(a, b)))] });
    await World.afterBattle(res, false);
  },
  // Spielereingaben auswerten (nur wenn keine Bewegung/kein Script läuft).
  control() {
    const p = World.p; if (World.lock || p.moving) return;
    if (p.pushWait > 0) { p.pushWait--; return; }
    if (Input.hit('start')) { World.run(() => Menus.main()); return; }
    if (Input.hit('a')) { World.interact(); return; }
    const dir = Input.dir();
    if (!dir) { p.turn = 0; p.walked = false; return; }
    if (dir !== p.dir && !p.walked) { p.dir = dir; p.turn = 5; return; }   // erst drehen, dann laufen
    if (p.turn > 0) { p.turn--; return; }
    p.speed = World.riding() ? 3 : Input.held('b') ? 2 : 1;       // zu Fuss 1 (mit B: 2), auf dem Velo 3 Pixel je Tick
    World.tryMove(dir);
  },
  updateEnt(e) {
    if (e.slide) { e.slide.t += 2; if (e.slide.t >= 16) e.slide = null; }
    if (e.kind !== 'npc' || e.hidden) return;
    if (e.moving) { e.mt++; if (e.mt >= 16) { e.x += e.dx; e.y += e.dy; e.moving = false; e.mt = 0; } return; }
    const mv = e.def.move; if (World.lock || !mv || mv === 'none') return;
    if (--e.wait > 0) return; e.wait = U.randInt(50, 170);
    let dir = e.dir;
    if (mv === 'turn') { e.dir = U.pick(DIR_LIST); if (!World.p.moving) World.checkSight(); return; }
    if (mv === 'wander') dir = U.pick(DIR_LIST);
    else if (mv === 'pace_h') { if (dir !== 'left' && dir !== 'right') dir = 'left'; e.wait = 30; }
    else if (mv === 'pace_v') { if (dir !== 'up' && dir !== 'down') dir = 'down'; e.wait = 30; }
    const d = DIRS[dir], nx = e.x + d.x, ny = e.y + d.y, range = e.def.range == null ? 2 : e.def.range | 0, m = World.map;
    const ok = nx >= 0 && ny >= 0 && nx < m.w && ny < m.h && Math.abs(nx - e.hx) <= range && Math.abs(ny - e.hy) <= range && !World.blocked(nx, ny, e) && !World.map.warps.some(w => w.x === nx && w.y === ny);
    e.dir = dir;
    if (ok) { e.moving = true; e.dx = d.x; e.dy = d.y; e.mt = 0; e.step++; }
    else if (mv !== 'wander') e.dir = OPP[dir];
    if (!World.p.moving) World.checkSight();
  },
  update() {
    World.anim++; G.time += 1 / 60;
    for (const e of World.ents) World.updateEnt(e);
    const p = World.p;
    if (p.moving) { p.mt += p.speed; if (p.mt >= p.len) { p.x += p.dx * (p.len / 16); p.y += p.dy * (p.len / 16); p.moving = false; p.hop = false; p.mt = 0; World.afterStep(); } return; }
    World.control();
  },

  // --- Zeichnen --------------------------------------------------------------
  // Aktuelles Sprite eines (ggf. animierten) Tiles. ph = Phasenversatz des Feldes, damit z.B. Gras nicht im Gleichtakt wogt.
  tileKey(t, ph) { return t.frames && t.frames.length ? t.frames[(Math.floor(World.anim / (t.speed || 28)) + (ph | 0)) % t.frames.length] : t.sprite; },
  drawTile(id, sx, sy, ph) { const t = Data.tile(id); if (t) Gfx.spr(World.tileKey(t, ph), sx, sy); },
  // Schwebende Teilchen über der Karte (Map.ambient): Schnee, Blätter, Staub, Glitzer, Papier, Fliegen.
  drawAmbient(kind) {
    const a = World.anim;
    // Gewitter (Sturmwald): schräger Regen; etwa alle 9 Sekunden zuckt ein Blitz über den Himmel und das Bild hellt kurz auf
    // (nur jede zweite Zeile, kein greller Vollbild-Blitz).
    if (kind === 'storm') {
      for (let i = 0; i < 22; i++) { const s = (i * 7919) % 101, x = Math.round((s * 37 + a * 1.2) % 176 - 8), y = Math.round((s * 53 + a * 4.5 + i * 13) % 160 - 8); Gfx.line(x, y, x - 2, y + 5, 2); }
      const t = a % 540;
      if (t < 10) {
        if (t < 4) for (let y = t & 1; y < 144; y += 2) Gfx.rect(0, y, 160, 1, 0);
        let x = 24 + ((a / 540 | 0) * 53) % 112, y = 0;
        for (let k = 0; k < 6; k++) { const nx = x + ((k & 1) ? 5 : -5), ny = y + 7; Gfx.line(x - 1, y, nx - 1, ny, 3); Gfx.line(x, y, nx, ny, 0); Gfx.line(x + 1, y, nx + 1, ny, 3); x = nx; y = ny; }
      }
      return;
    }
    if (kind === 'fog') { for (let i = 0; i < 7; i++) { const y = i * 23 - 6 + Math.round(Math.sin((a + i * 40) / 60) * 4), off = ((a * (0.25 + (i & 1) * 0.2) + i * 37) % 16) | 0; for (let x = -16; x < 168; x += 16) { Gfx.rect(x + off, y, 9, 2, 0); Gfx.rect(x + off + 3, y + 2, 8, 1, 0); Gfx.rect(x + off + 11, y + 1, 3, 1, 1); } } return; }
    for (let i = 0; i < 12; i++) {
      const s = (i * 7919) % 101, sp = 0.35 + (i % 4) * 0.15;
      let x = (s * 37 + a * (kind === 'snow' ? 0.15 : kind === 'flies' ? 0 : 0.5) * (i & 1 ? 1 : -0.6)) % 176, y = (s * 53 + a * (kind === 'flies' || kind === 'glitter' ? 0 : sp)) % 160;
      if (x < 0) x += 176; x -= 8; y -= 8;
      if (kind === 'snow') { x += Math.sin((a + s * 9) / 28) * 5; Gfx.rect(x, y, 2, 2, 0); Gfx.rect(x + 2, y + 1, 1, 1, 2); Gfx.rect(x + 1, y + 2, 1, 1, 2); }
      else if (kind === 'leaves') { x += Math.sin((a + s * 5) / 18) * 8; Gfx.rect(x, y, 3, 1, 2); Gfx.rect(x + 1, y + 1, 2, 1, 3); }
      else if (kind === 'dust') Gfx.rect(x, y, 1, 1, 2);
      else if (kind === 'glitter') { if ((a + s * 7) % 50 < 12) { Gfx.rect(x - 1, y, 3, 1, 3); Gfx.rect(x, y - 1, 1, 3, 3); Gfx.rect(x, y, 1, 1, 0); } }
      else if (kind === 'paper') { x += Math.sin((a + s * 3) / 14) * 10; const w = 2 + ((a >> 3) + i & 1) * 2; Gfx.rect(x, y, w + 1, 4, 3); Gfx.rect(x + 1, y + 1, Math.max(1, w - 1), 2, 0); }
      else if (kind === 'flies') { if (i > 5) continue; x += Math.sin(a / (6 + i) + s) * 9; y += Math.cos(a / (5 + i) + s) * 7; Gfx.rect(x, y, 2, 1, 3); Gfx.rect(x + ((a >> 1) & 1), y - 1, 1, 1, 2); }
    }
  },
  drawChar(csId, dir, walking, alt, sx, sy, seed) {
    const cs = Data.charset(csId); if (!cs) { Gfx.spr('?', sx, sy - 4); return; }
    let key, flip = false;
    if (dir === 'down') { key = (cs.d || [])[walking ? 1 : 0]; flip = walking && alt; }
    else if (dir === 'up') { key = (cs.u || [])[walking ? 1 : 0]; flip = walking && alt; }
    else { key = (cs.s || [])[walking ? 1 : 0]; flip = dir === 'right'; }
    if (dir === 'down' && !walking && key && DB.sprites[key + '_blink'] && ((World.anim + (seed | 0) * 53) % 210) < 6) key += '_blink';      // gelegentliches Blinzeln
    Gfx.spr(key || (cs.d || [])[0] || '?', sx, sy - 4, flip);
  },
  grassKey(x, y) { const c = World.tilesAt(x, y); if (!c) return null; for (const t of c.t) if (t && t.kind === 'grass') return World.tileKey(t, x * 3 + y * 5 & 1); return null; },
  draw() {
    const m = World.map, p = World.p; if (!m) { Gfx.clear(3); return; }
    const ppx = p.x * 16 + (p.moving ? p.dx * p.mt : 0), ppy = p.y * 16 + (p.moving ? p.dy * p.mt : 0);
    const camX = ppx - 64, camY = ppy - 64, tx0 = Math.floor(camX / 16), ty0 = Math.floor(camY / 16), L = World.L(m);
    for (let ty = ty0; ty <= ty0 + 9; ty++) for (let tx = tx0; tx <= tx0 + 10; tx++) {
      let LL = L, i = -1;
      if (tx >= 0 && ty >= 0 && tx < m.w && ty < m.h) i = ty * m.w + tx;
      else { const r = World.resolve(tx, ty); if (r) { LL = World.L(r.map); i = r.y * r.map.w + r.x; } }
      const sx = tx * 16 - camX, sy = ty * 16 - camY;
      if (i < 0) { if (m.border) World.drawTile(m.border, sx, sy); else Gfx.rect(sx, sy, 16, 16, 3); continue; }
      if (LL.ground[i]) World.drawTile(LL.ground[i], sx, sy); else Gfx.rect(sx, sy, 16, 16, 3);
      const ph = tx * 3 + ty * 5 & 1;                              // Dekoration/Objekte: Animation je Feld versetzt
      if (LL.deco[i]) World.drawTile(LL.deco[i], sx, sy, ph);
      if (LL.objects[i]) World.drawTile(LL.objects[i], sx, sy, ph);
    }
    const list = World.ents.filter(e => !e.hidden); list.push(p);
    const py = e => e.y * 16 + (e.moving ? e.dy * e.mt : 0);
    list.sort((a, b) => py(a) - py(b));
    for (const e of list) {
      const ex = e.x * 16 + (e.moving ? e.dx * e.mt : 0), ey = py(e), sx = ex - camX, sy = ey - camY;
      if (sx < -16 || sy < -20 || sx > 160 || sy > 150) continue;
      if (e.kind === 'event') { if (e.def.sprite) { const ex = sx - (e.slide ? e.slide.dx * (16 - e.slide.t) : 0), ey = sy - (e.slide ? e.slide.dy * (16 - e.slide.t) : 0), hd = Opt.hd !== false && Gfx.hd[e.def.sprite]; if (hd) Gfx.drawC(hd, ex, ey); else Gfx.spr(e.def.sprite, ex, ey); } continue; }      // Animora-Symbole auf der Karte (z.B. Ramboss) farbig
      const walking = e.moving && ((e.mt % 16) >= 4 && (e.mt % 16) < 12);
      const hop = e.hop ? -Math.round(Math.sin(Math.PI * e.mt / e.len) * 7) : 0;
      World.drawChar(e.kind === 'player' ? (World.riding() && Data.charset(DB.meta.bikeCharset) ? DB.meta.bikeCharset : DB.meta.playerCharset) : e.def.charset, e.dir, walking, (e.step & 1) === 1, sx, sy + hop, e.kind === 'player' ? 0 : e.x * 7 + e.y * 13 + 1);
      if (!e.hop) { // hohes Gras verdeckt die Füsse
        const cy = Math.round(ey / 16), x0 = Math.floor(ex / 16), x1 = Math.floor((ex + 15) / 16);
        for (let gx = x0; gx <= x1; gx++) { const k = World.grassKey(gx, cy); if (k) Gfx.sprClip(k, gx * 16 - camX, cy * 16 - camY + 10, 0, 10, 16, 6); }
      }
    }
    if (World.rustle) {      // Gras wirbelt kurz auf, wenn der Spieler hineintritt
      const r = World.rustle, k = r.t >> 2; r.t++;
      if (r.t > 16 || !DB.sprites.s_rustle_a) World.rustle = null; else Gfx.spr(k & 1 ? 's_rustle_b' : 's_rustle_a', r.x * 16 - camX, r.y * 16 - camY - (k > 1 ? 2 : 0));
    }
    if (World.bob) {         // Schwimmer beim Angeln
      const b = World.bob, bx = b.x * 16 - camX, by = b.y * 16 - camY;
      if (b.bite && DB.sprites.s_splash_a) Gfx.spr((World.anim >> 2) & 1 ? 's_splash_a' : 's_splash_b', bx, by - 2);
      else if (DB.sprites.s_bobber) Gfx.spr('s_bobber', bx + 4, by + 3 + ((b.t >> 4) & 1)); else Gfx.rect(bx + 6, by + 5 + ((b.t >> 4) & 1), 3, 3, 3);
    }
    if (m.ambient) World.drawAmbient(m.ambient);
    if (m.fogSight > 0) World.drawFog(ppx - camX + 8, ppy - camY + 8);
    if (World.bubble) { const e = World.bubble.e; Gfx.spr('s_exclaim', e.x * 16 + (e.moving ? e.dx * e.mt : 0) - camX, e.y * 16 + (e.moving ? e.dy * e.mt : 0) - camY - 19); }
    UI.drawBanner();
  }
};
