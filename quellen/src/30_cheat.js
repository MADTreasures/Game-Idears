// ===== [30] CHEATS (nur in Animora-Morgenrot-Cheat.html) =====================
// Testhilfe: Dieses Modul steht NICHT im normalen Spiel und nicht in der Editor-Datei – build.js nimmt die Dateien 30_*
// nur in die Cheat-Datei auf. Es hängt sich an vorhandene Funktionen an, ohne sie zu ändern:
//   - Hauptmenü: Eintrag CHEATS (Menus.extra)
//   - eigener Spielstand (Schlüssel endet auf ".cheat"); ist er leer, wird beim Start der normale Stand hineinkopiert –
//     der echte Spielstand wird von dieser Datei nie verändert
//   - Tempo (mehrere Ticks je Bild), Rennen, durch Wände gehen, keine wilden Animoras, Gegner mit 1 LP
const Cheat = {
  speed: 1, run: false, ghost: false, noWild: false, ko: false, copied: false,
  onOff(b) { return b ? 'AN' : 'AUS'; },
  // ----- Gegenstände, Geld, Medaillen -----
  // Füllt den Beutel: Verbrauchsgegenstände auf 99; mit keys = true auch die wichtigen Gegenstände (je 1). Liefert die Zahl der Änderungen.
  allItems(keys) { let n = 0; for (const it of DB.items) { const key = it.cat === 'key'; if (key && !keys) continue; const want = key ? 1 : 99; if (Bag.count(it.id) < want) { G.bag[it.id] = want; n++; } } return n; },
  money(n) { Game.addMoney(n == null ? 50000 : n); return G.money; },
  badges() { const all = DB.gyms.map(g => g.id); G.badges = all.every(id => G.badges.includes(id)) ? [] : all; World.refresh(); return G.badges.length; },
  // ----- Team -----
  heal() { Mon.healParty(); },
  teach(m, id) { if (!Data.idx.moves[id] || m.moves.some(x => x.id === id)) return; if (m.moves.length >= 4) m.moves.shift(); m.moves.push({ id: id, pp: Data.move(id).pp }); },
  // Hebt das ganze Team um n Level; neue Attacken und Entwicklungen kommen ohne Nachfrage dazu.
  levelUp(n) {
    for (const m of G.party) {
      for (let i = 0; i < n && m.level < MAX_LEVEL; i++) {
        for (const up of Mon.addExp(m, Mon.expFor(Mon.sp(m), m.level + 1) - m.exp)) for (const id of up.learn) Cheat.teach(m, id);
        const e = Mon.evolution(m, { kind: 'level' });
        if (e && Data.hasMon(e.to)) { const from = Mon.sp(m); Mon.evolve(m, e.to); Mon.own(e.to); for (const id of Mon.evoMoves(from, Data.mon(e.to), m)) Cheat.teach(m, id); }
      }
      m.hp = Mon.maxHp(m); m.status = ''; m.sleep = 0;
    }
  },
  give(species) { const lv = Math.max(5, ...G.party.map(m => m.level)); return Mon.give(Mon.create(species, lv)); },
  // ----- Teleport -----
  // Sicherer Ankunftsort: vor einer Tür bzw. auf der Fussmatte, sonst hinter einem offenen Kartenrand, sonst das freie Feld nächst der Mitte.
  entry(m) {
    const free = (x, y) => x >= 0 && y >= 0 && x < m.w && y < m.h && !Data.solidAt(m, x, y) && !m.npcs.some(n => n.x === x && n.y === y) && !m.events.some(e => e.solid && e.x === x && e.y === y);
    for (const o of DB.maps) for (const w of o.warps) if (w.toMap === m.id && free(w.toX, w.toY)) return { x: w.toX, y: w.toY, dir: w.toDir || 'down' };
    const E = { north: [0, 1, 'down'], south: [0, -1, 'up'], west: [1, 0, 'right'], east: [-1, 0, 'left'] };
    for (const d in m.connections) for (let i = 0, n = d === 'north' || d === 'south' ? m.w : m.h; i < n; i++) {
      const x = d === 'east' ? m.w - 1 : d === 'west' ? 0 : i, y = d === 'south' ? m.h - 1 : d === 'north' ? 0 : i;
      if (free(x, y) && free(x + E[d][0], y + E[d][1])) return { x: x + E[d][0], y: y + E[d][1], dir: E[d][2] };
    }
    let best = null, bd = 1e9; for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) if (free(x, y)) { const dd = Math.abs(x - m.w / 2) + Math.abs(y - m.h / 2); if (dd < bd) { bd = dd; best = { x: x, y: y, dir: 'down' }; } }
    return best || { x: 1, y: 1, dir: 'down' };
  },
  // Orte als zweistufige Liste: jede Aussenkarte mit den Innenräumen, die man von ihr aus erreicht (ohne über eine andere Aussenkarte zu gehen).
  places() {
    const out = DB.maps.filter(m => m.kind === 'outdoor'), used = new Set(out.map(m => m.id)), list = [];
    for (const o of out) {
      const inner = [], todo = [o];
      while (todo.length) { const m = todo.shift(); for (const w of m.warps) { const t = Data.idx.maps[w.toMap] ? Data.map(w.toMap) : null; if (t && !used.has(t.id)) { used.add(t.id); inner.push(t); todo.push(t); } } }
      list.push({ map: o, inner: inner });
    }
    const rest = DB.maps.filter(m => !used.has(m.id)); if (rest.length) list.push({ map: null, inner: rest });
    return list;
  },
  // Lange Liste (8 Zeilen sichtbar); LINKS/RECHTS blättert eine Seite weiter. Liefert den Index oder -1.
  async pick(title, items, sel) {
    sel = sel | 0;
    for (;;) {
      const r = await UI.menu({ x: 0, y: 0, w: 160, rows: 8, title: title, items: items, sel: sel, cancel: true, onKey: k => k !== 'start' && items.length > 8 });
      if (r && typeof r === 'object') { sel = U.clamp(r.index + (r.key === 'right' ? 8 : -8), 0, items.length - 1); Sound.sfx('select'); continue; }
      return r;
    }
  },
  async go(mapId) { const m = Data.map(mapId), e = Cheat.entry(m); await World.warp(m.id, e.x, e.y, e.dir, { fade: true }); },
  async teleport() {
    const pl = Cheat.places();
    const a = await Cheat.pick('WOHIN?', pl.map(p => p.map ? p.map.name : 'ANDERE ORTE')); if (a < 0) return false;
    const p = pl[a], opts = (p.map ? [p.map] : []).concat(p.inner);
    let b = 0; if (opts.length > 1) { b = await Cheat.pick(p.map ? p.map.name : 'ANDERE ORTE', opts.map((m, i) => i === 0 && p.map ? 'DRAUSSEN' : m.name)); if (b < 0) return false; }
    Menus.after = () => Cheat.go(opts[b].id); return true;      // erst das Hauptmenü schliessen, dann springen
  },
  // ----- Menü -----
  async menu() {
    let sel = 0;
    for (;;) {
      const items = ['ALLE ITEMS', 'GELD +50000', 'TEMPO: ' + Cheat.speed + 'x', 'RENNEN: ' + Cheat.onOff(Cheat.run), 'TELEPORT', 'MEDAILLEN: ' + G.badges.length + '/' + DB.gyms.length, 'TEAM HEILEN', 'TEAM LEVEL +5', 'ANIMORA HOLEN',
        'WILDE: ' + Cheat.onOff(!Cheat.noWild), 'GEGNER 1 LP: ' + Cheat.onOff(Cheat.ko), 'DURCH WAND: ' + Cheat.onOff(Cheat.ghost), 'ZURÜCK'];
      sel = await Cheat.pick('CHEATS', items, sel);
      if (sel < 0 || sel === items.length - 1) return;
      if (sel === 0) {
        Cheat.allItems(false); Sound.sfx('confirm'); await UI.say('Von jedem Gegenstand liegen jetzt 99 Stück im Beutel.');
        if (DB.items.some(it => it.cat === 'key' && !Bag.has(it.id)) && await UI.ask('Auch alle wichtigen Gegenstände (Velo, Schlüssel, Fundstücke)? Damit lassen sich Aufgaben überspringen.', true)) { Cheat.allItems(true); Sound.sfx('confirm'); await UI.say('Auch alle wichtigen Gegenstände sind im Beutel.'); }
        UI.tbHide();
      }
      else if (sel === 1) { Cheat.money(); Sound.sfx('confirm'); await UI.say('Du hast jetzt $' + G.money + '.'); }
      else if (sel === 2) Cheat.speed = Cheat.speed >= 8 ? 1 : Cheat.speed * 2;
      else if (sel === 3) Cheat.run = !Cheat.run;
      else if (sel === 4) { if (await Cheat.teleport()) return; }
      else if (sel === 5) Cheat.badges();
      else if (sel === 6) { Cheat.heal(); Sound.sfx('heal_tick'); await UI.say(G.party.length ? 'Das Team ist wieder topfit.' : 'Du hast noch kein Animora.'); }
      else if (sel === 7) { if (!G.party.length) await UI.say('Du hast noch kein Animora.'); else { Cheat.levelUp(5); Sound.sfx('confirm'); await UI.say('Team: ' + G.party.map(m => Mon.name(m) + ' Lv' + m.level).join(', ') + '.'); } }
      else if (sel === 8) {
        const k = await Cheat.pick('WELCHES?', DB.monsters.map(m => U.pad(m.no | 0, 3, '0') + ' ' + m.name));
        if (k >= 0) { const where = Cheat.give(DB.monsters[k].id); Sound.sfx('confirm'); await UI.say(DB.monsters[k].name + (where === 'storage' ? ' wartet im Animora-Speicher.' : ' ist jetzt in deinem Team.')); }
      }
      else if (sel === 9) Cheat.noWild = !Cheat.noWild;
      else if (sel === 10) Cheat.ko = !Cheat.ko;
      else if (sel === 11) Cheat.ghost = !Cheat.ghost;
    }
  },
  // Kennzeichnung, damit man die Datei nie mit dem echten Spiel verwechselt.
  overlay() {
    if (!G) { if (UI.layers.length <= 1) Gfx.textC('CHEAT-VERSION', 80, 120, 2); return; }      // Titelbild (nicht über dem Titelmenü)
    if (World.active && !World.lock && !Battle.active && !UI.layers.length) { const t = 'CHEAT' + (Cheat.speed > 1 ? ' ' + Cheat.speed + 'x' : ''); Gfx.rect(0, 135, t.length * 8 + 2, 9, 0); Gfx.text(t, 1, 136, 2); }
  }
};
// ----- Anschluss an die Engine -----
(() => {
  Menus.extra = [['CHEATS', Cheat.menu]];
  // eigener Spielstand; der normale wird nur gelesen (einmalige Kopie)
  const key = Save.key; Save.key = function () { return key.call(Save) + '.cheat'; };
  const title = Title.run; Title.run = function () {
    try { const k = Save.key(), base = key.call(Save); if (!Store.get(k) && Store.get(base)) { Store.set(k, Store.get(base)); Cheat.copied = true; } } catch (e) { }
    try { const h = document.getElementById('lm-keys'); if (h && h.textContent.indexOf('CHEATS') < 0) h.textContent = 'CHEAT-VERSION (nur zum Testen) · M/Start: Menü mit CHEATS · Links/Rechts blättert in langen Listen · ' + h.textContent; } catch (e) { }
    return title.apply(Title, arguments);
  };
  // Tempo: zusätzliche Ticks je Bild (nicht im Schrittbetrieb der Tests). WICHTIG: Jeder Zusatz-Tick läuft als eigene Aufgabe
  // (MessageChannel), nie mehrere Ticks direkt hintereinander. Die wartenden Abläufe (Menüs, Texte, Kämpfe) laufen erst weiter,
  // wenn ein Tick ganz zu Ende ist; kämen zwei Ticks am Stück, hätte der zweite die Tastendrücke des ersten schon gelöscht,
  // bevor ein Menü sie sieht – das Spiel hinge fest (Fehler in 1.3.1).
  const tick = Engine.tick, chan = new MessageChannel(); let owed = 0, busy = false;
  chan.port1.onmessage = () => {
    busy = false;
    if (owed <= 0 || Cheat.speed <= 1 || Engine.manual || Engine.editorOpen) { owed = 0; return; }
    owed--; tick.call(Engine);
    if (owed > 0) { busy = true; chan.port2.postMessage(0); }
  };
  Engine.tick = function () {
    tick.call(Engine);
    if (Cheat.speed > 1 && !Engine.manual) { owed = Math.min(owed + Cheat.speed - 1, Cheat.speed * 2); if (!busy) { busy = true; chan.port2.postMessage(0); } }   // langsame Geräte: Rückstand verfällt
  };
  // Tastenwiederholung in Menüs bleibt gleich schnell wie sonst (in echter Zeit) – sonst spränge der Zeiger bei 8x mehrere Zeilen je Tastendruck.
  Input.rep = function (k) { const f = Engine.manual ? 1 : Math.max(1, Cheat.speed), h = Input.hold[k] | 0; return !!Input.hits[k] || (h > 16 * f && h % (5 * f) === 0); };
  // Rennen und durch Wände gehen (nur der Spieler; Kartenränder und Übergänge bleiben wie sie sind)
  const tryMove = World.tryMove;
  World.tryMove = function (dir) {
    if (Cheat.run) World.p.speed = 4;
    if (!Cheat.ghost) return tryMove.call(World, dir);
    const blocked = World.blocked, ent = World.entAt, m = World.map;
    World.blocked = (x, y) => (x < 0 || y < 0 || x >= m.w || y >= m.h) ? blocked.call(World, x, y) : false; World.entAt = () => null;
    try { return tryMove.call(World, dir); } finally { World.blocked = blocked; World.entAt = ent; }
  };
  const enc = World.checkEncounter; World.checkEncounter = function () { return Cheat.noWild ? false : enc.call(World); };
  const choose = Battle.chooseAction; Battle.chooseAction = function () { if (Cheat.ko) { const E = Battle.E(); if (E && E.hp > 1) { E.hp = 1; if (Battle.v) Battle.v.eHp = 1; } } return choose.apply(Battle, arguments); };
  const draw = UI.draw; UI.draw = function () { draw.apply(UI, arguments); try { Cheat.overlay(); } catch (e) { } };
})();
