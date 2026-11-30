
// ===== [09] EREIGNISSYSTEM ===================================================
// Bedingungen und Aktionen sind reine Daten. Jede Art ist hier registriert, zusammen mit
// einer Feldbeschreibung ("fields"), aus der der Editor automatisch Formulare erzeugt.
// Feldtypen: text, area, int, bool, select(opts), ref(Tabelle), op, flag, var, npc, dir,
//            layer, path, conds, actions
const OPS = { '>=': (a, b) => a >= b, '<=': (a, b) => a <= b, '==': (a, b) => a === b, '!=': (a, b) => a !== b, '>': (a, b) => a > b, '<': (a, b) => a < b };
function cmp(a, op, b) { return (OPS[op] || OPS['>='])(+a || 0, +b || 0); }
const F_OP = { k: 'op', label: 'Vergleich', t: 'op', def: '>=' };

const Cond = {
  defs: {
    flag: { label: 'Ereignis-Flag ist gesetzt', fields: [{ k: 'flag', label: 'Flag', t: 'flag' }], test: c => Game.flag(c.flag) },
    var: { label: 'Variable hat Wert', fields: [{ k: 'name', label: 'Variable', t: 'var' }, F_OP, { k: 'value', label: 'Wert', t: 'int', def: 0 }], test: c => cmp(Game.getVar(c.name), c.op, c.value) },
    hasItem: { label: 'Spieler besitzt Gegenstand', fields: [{ k: 'item', label: 'Gegenstand', t: 'ref', ref: 'items' }, { k: 'n', label: 'Anzahl', t: 'int', def: 1 }], test: c => Bag.has(c.item, c.n || 1) },
    hasBadge: { label: 'Spieler besitzt Arenamedaille', fields: [{ k: 'gym', label: 'Arena', t: 'ref', ref: 'gyms' }], test: c => G.badges.includes(c.gym) },
    badges: { label: 'Anzahl Arenamedaillen', fields: [F_OP, { k: 'n', label: 'Anzahl', t: 'int', def: 1 }], test: c => cmp(G.badges.length, c.op, c.n) },
    trainerDefeated: { label: 'Trainer wurde besiegt', fields: [{ k: 'trainer', label: 'Trainer', t: 'ref', ref: 'trainers' }], test: c => !!G.defeated[c.trainer] },
    questActive: { label: 'Quest läuft', fields: [{ k: 'quest', label: 'Quest', t: 'ref', ref: 'quests' }], test: c => G.quests[c.quest] === 'active' },
    questDone: { label: 'Quest abgeschlossen', fields: [{ k: 'quest', label: 'Quest', t: 'ref', ref: 'quests' }], test: c => G.quests[c.quest] === 'done' },
    caught: { label: 'Monsterart wurde gefangen', fields: [{ k: 'species', label: 'Monster', t: 'ref', ref: 'monsters' }], test: c => !!G.caught[c.species] },
    blockAt: { label: 'Schiebbarer Fels liegt auf Feld', fields: [{ k: 'x', label: 'X', t: 'int' }, { k: 'y', label: 'Y', t: 'int' }], test: c => World.ents.some(e => e.kind === 'event' && !e.hidden && e.def.pushable && e.x === (c.x | 0) && e.y === (c.y | 0)) },
    seen: { label: 'Monsterart wurde gesehen', fields: [{ k: 'species', label: 'Monster', t: 'ref', ref: 'monsters' }], test: c => !!G.seen[c.species] },
    dexCaught: { label: 'Anzahl gefangener Arten', fields: [F_OP, { k: 'n', label: 'Anzahl', t: 'int', def: 1 }], test: c => cmp(Game.caughtCount(), c.op, c.n) },
    money: { label: 'Spieler besitzt Geldbetrag', fields: [F_OP, { k: 'n', label: 'Betrag', t: 'int', def: 100 }], test: c => cmp(G.money, c.op, c.n) },
    hasParty: { label: 'Spieler hat ein Monster dabei', fields: [], test: () => G.party.length > 0 },
    inParty: { label: 'Monsterart ist im Team', fields: [{ k: 'species', label: 'Monster', t: 'ref', ref: 'monsters' }], test: c => G.party.some(m => m.species === c.species) },
    partyLevel: { label: 'Höchstes Level im Team', fields: [F_OP, { k: 'n', label: 'Level', t: 'int', def: 10 }], test: c => cmp(Math.max(0, ...G.party.map(m => m.level)), c.op, c.n) },
    chance: { label: 'Zufall (Prozent)', fields: [{ k: 'pct', label: 'Wahrscheinlichkeit %', t: 'int', def: 50 }], test: c => Math.random() * 100 < (+c.pct || 0) }
  },
  test(c) { const d = c && Cond.defs[c.k]; if (!d) return true; let r = false; try { r = !!d.test(c); } catch (e) { r = false; } return c.not ? !r : r; },
  all(list) { if (!list) return true; for (const c of list) if (!Cond.test(c)) return false; return true; }
};

const Act = {
  defs: {
    say: { label: 'Dialog anzeigen', fields: [{ k: 'text', label: 'Text (Leerzeile = neue Seite; {PLAYER}, {RIVAL})', t: 'area' }], run: async a => { await UI.say(a.text); } },
    ask: {
      label: 'Ja/Nein-Frage', fields: [{ k: 'text', label: 'Frage', t: 'area' }, { k: 'yes', label: 'Bei JA', t: 'actions' }, { k: 'no', label: 'Bei NEIN', t: 'actions' }],
      run: async (a, ctx) => { if (await UI.ask(a.text)) await Script.run(a.yes, ctx); else await Script.run(a.no, ctx); }
    },
    choice: {
      label: 'Auswahl (Ergebnis in Variable)', fields: [{ k: 'text', label: 'Text', t: 'area' }, { k: 'options', label: 'Optionen (mit ; getrennt)', t: 'text' }, { k: 'name', label: 'Variable (0,1,2.. / -1 = Abbruch)', t: 'var' }],
      run: async a => { const o = String(a.options || '').split(';').map(s => s.trim()).filter(Boolean); Game.setVar(a.name, o.length ? await UI.choice(a.text, o) : -1); }
    },
    if: {
      label: 'Verzweigung (Wenn/Dann/Sonst)', fields: [{ k: 'cond', label: 'Wenn', t: 'conds' }, { k: 'then', label: 'Dann', t: 'actions' }, { k: 'else', label: 'Sonst', t: 'actions' }],
      run: async (a, ctx) => { await Script.run(Cond.all(a.cond) ? a.then : a.else, ctx); }
    },
    giveItem: {
      label: 'Gegenstand vergeben', fields: [{ k: 'item', label: 'Gegenstand', t: 'ref', ref: 'items' }, { k: 'n', label: 'Anzahl', t: 'int', def: 1 }],
      run: async a => { const it = Data.item(a.item), n = Math.max(1, a.n | 0); if (it.stub) return; Bag.add(a.item, n); const d = Sound.jingle('j_item'); await UI.say('{PLAYER} erhält ' + (n > 1 ? n + '× ' : '') + it.name + '!', { auto: Math.max(40, d * 60) }); }
    },
    takeItem: { label: 'Gegenstand entfernen', fields: [{ k: 'item', label: 'Gegenstand', t: 'ref', ref: 'items' }, { k: 'n', label: 'Anzahl', t: 'int', def: 1 }], run: async a => { Bag.remove(a.item, Math.min(Bag.count(a.item), Math.max(1, a.n | 0))); } },
    giveMoney: { label: 'Geld vergeben', fields: [{ k: 'n', label: 'Betrag', t: 'int', def: 100 }], run: async a => { Game.addMoney(a.n | 0); Sound.sfx('buy'); await UI.say('{PLAYER} erhält $' + (a.n | 0) + '!'); } },
    takeMoney: { label: 'Geld entfernen', fields: [{ k: 'n', label: 'Betrag', t: 'int', def: 100 }], run: async a => { Game.addMoney(-(a.n | 0)); } },
    giveMonster: {
      label: 'Monster vergeben', fields: [{ k: 'species', label: 'Monster', t: 'ref', ref: 'monsters' }, { k: 'level', label: 'Level', t: 'int', def: 5 }],
      run: async a => {
        if (!Data.hasMon(a.species)) return; const m = Mon.create(a.species, a.level || 5), sp = Mon.sp(m);
        UI.showMon(a.species);                       // das neue Monster ist während der Übergabe zu sehen
        const d = Sound.jingle('j_catch'); await UI.say('{PLAYER} erhält ' + sp.name + '!', { auto: Math.max(40, d * 60) });
        await Menus.nickname(m); UI.hideMon();
        if (Mon.give(m) === 'storage') await UI.say(Mon.name(m) + ' wurde in den Animora-Speicher gebracht.');
      }
    },
    showMonster: { label: 'Monsterbild zeigen (z.B. Starterwahl)', fields: [{ k: 'species', label: 'Monster', t: 'ref', ref: 'monsters' }], run: async a => { UI.showMon(a.species); } },
    hideMonster: { label: 'Monsterbild ausblenden', fields: [], run: async () => { UI.hideMon(); } },
    showPicture: { label: 'Bild zeigen (z.B. Porträt im Gespräch)', fields: [{ k: 'sprite', label: 'Sprite', t: 'sprite', prefix: 'tr_' }], run: async a => { UI.showPortrait(a.sprite); } },
    hidePicture: { label: 'Bild ausblenden', fields: [], run: async () => { UI.hidePortrait(); } },
    battle: {
      label: 'Trainerkampf starten', fields: [{ k: 'trainer', label: 'Trainer', t: 'ref', ref: 'trainers' }, { k: 'canLose', label: 'Niederlage erlaubt (Geschichte geht weiter)', t: 'bool' }, { k: 'win', label: 'Nach Sieg', t: 'actions' }, { k: 'lose', label: 'Nach Niederlage', t: 'actions' }],
      run: async (a, ctx) => {
        const tr = Data.trainer(a.trainer); if (!tr) return;
        const res = await Trainers.fight(tr, { canLose: !!a.canLose });
        if (res === 'win') await Script.run(a.win, ctx);
        else if (res === 'lose') { if (a.canLose) await Script.run(a.lose, ctx); else ctx.stop = true; }
      }
    },
    wildBattle: {
      label: 'Kampf gegen wildes Monster', fields: [{ k: 'species', label: 'Monster', t: 'ref', ref: 'monsters' }, { k: 'level', label: 'Level', t: 'int', def: 5 },
        { k: 'strong', label: 'Rudelführer (beste Anlagen)', t: 'bool' }, { k: 'noFlee', label: 'Flucht unmöglich', t: 'bool' }, { k: 'win', label: 'Nach Sieg oder Fang', t: 'actions' }, { k: 'flee', label: 'Nach Flucht', t: 'actions' }],
      // strong: alle Anlagen auf dem Höchstwert; noFlee: weder FLUCHT noch Fluchtgegenstände; win/flee: Folgeaktionen je nach Ausgang.
      run: async (a, ctx) => {
        if (!Data.hasMon(a.species) || !G.party.some(Mon.alive)) return; const mon = Mon.create(a.species, a.level || 5);
        if (a.strong) { for (const k of STATS) mon.iv[k] = 15; mon.hp = Mon.maxHp(mon); }
        const res = await Battle.start({ kind: 'wild', enemy: [mon], noFlee: !!a.noFlee, boss: !!a.strong }); if (await World.afterBattle(res, false)) { ctx.stop = true; return; }
        await Script.run(res === 'flee' ? a.flee : a.win, ctx);
      }
    },
    teleport: {
      label: 'Spieler teleportieren', fields: [{ k: 'map', label: 'Karte', t: 'ref', ref: 'maps' }, { k: 'x', label: 'X', t: 'int' }, { k: 'y', label: 'Y', t: 'int' }, { k: 'dir', label: 'Blickrichtung', t: 'dir' }],
      run: async a => { await World.warp(a.map, a.x | 0, a.y | 0, a.dir || World.p.dir, { fade: true }); }
    },
    movePlayer: { label: 'Spieler bewegen', fields: [{ k: 'path', label: 'Weg (U/D/L/R, z.B. DDL)', t: 'path' }], run: async a => { for (const d of Script.path(a.path)) await World.walkPlayer(d); } },
    moveNpc: {
      label: 'NPC bewegen', fields: [{ k: 'npc', label: 'NPC-ID (leer = dieser NPC)', t: 'npc' }, { k: 'path', label: 'Weg (U/D/L/R)', t: 'path' }],
      run: async (a, ctx) => { const e = Script.ent(a.npc, ctx); if (!e) return; for (const d of Script.path(a.path)) await World.walkEnt(e, d); }
    },
    turnNpc: { label: 'NPC drehen', fields: [{ k: 'npc', label: 'NPC-ID (leer = dieser NPC)', t: 'npc' }, { k: 'dir', label: 'Richtung', t: 'dir' }], run: async (a, ctx) => { const e = Script.ent(a.npc, ctx); if (e) e.dir = a.dir || 'down'; } },
    turnPlayer: { label: 'Spieler drehen', fields: [{ k: 'dir', label: 'Richtung', t: 'dir' }], run: async a => { World.p.dir = a.dir || 'down'; } },
    exclaim: { label: 'Ausrufezeichen zeigen', fields: [{ k: 'npc', label: 'NPC-ID (leer = dieser NPC, "player" = Spieler)', t: 'npc' }], run: async (a, ctx) => { await World.exclaim(a.npc === 'player' ? World.p : (Script.ent(a.npc, ctx) || World.p)); } },
    showNpc: { label: 'NPC erscheinen lassen', fields: [{ k: 'map', label: 'Karte (leer = aktuelle)', t: 'ref', ref: 'maps', opt: true }, { k: 'npc', label: 'NPC-ID', t: 'npc' }], run: async (a, ctx) => { Script.npcState(a, ctx, false); } },
    hideNpc: { label: 'NPC verschwinden lassen', fields: [{ k: 'map', label: 'Karte (leer = aktuelle)', t: 'ref', ref: 'maps', opt: true }, { k: 'npc', label: 'NPC-ID (leer = dieser NPC)', t: 'npc' }], run: async (a, ctx) => { Script.npcState(a, ctx, true); } },
    setFlag: { label: 'Ereignis-Flag setzen (Weg freischalten, Tür öffnen ...)', fields: [{ k: 'flag', label: 'Flag', t: 'flag' }, { k: 'value', label: 'Gesetzt', t: 'bool', def: true }], run: async a => { Game.setFlag(a.flag, a.value !== false); } },
    setVar: {
      label: 'Variable verändern', fields: [{ k: 'name', label: 'Variable', t: 'var' }, { k: 'op', label: 'Operation', t: 'select', opts: [['=', 'setzen auf'], ['+', 'erhöhen um'], ['-', 'verringern um']], def: '=' }, { k: 'value', label: 'Wert', t: 'int', def: 1 }],
      run: async a => { const v = Game.getVar(a.name), n = +a.value || 0; Game.setVar(a.name, a.op === '+' ? v + n : a.op === '-' ? v - n : n); }
    },
    startQuest: { label: 'Quest starten', fields: [{ k: 'quest', label: 'Quest', t: 'ref', ref: 'quests' }], run: async a => { await Quests.start(a.quest); } },
    completeQuest: { label: 'Quest abschliessen', fields: [{ k: 'quest', label: 'Quest', t: 'ref', ref: 'quests' }], run: async a => { await Quests.complete(a.quest); } },
    heal: { label: 'Team heilen', fields: [{ k: 'silent', label: 'Ohne Animation', t: 'bool' }], run: async a => { if (a.silent) Mon.healParty(); else await Menus.healAnim(); } },
    shop: { label: 'Shop öffnen', fields: [{ k: 'shop', label: 'Shop', t: 'ref', ref: 'shops' }], run: async a => { await Menus.shop(a.shop); } },
    storage: { label: 'Monsterspeicher öffnen', fields: [], run: async () => { await Menus.storage(); } },
    setRespawn: { label: 'Rückkehrpunkt setzen (Heilzentrum)', fields: [], run: async () => { G.respawn = { map: World.mapId, x: World.p.x, y: World.p.y, dir: World.p.dir }; } },
    giveBadge: { label: 'Arenamedaille vergeben', fields: [{ k: 'gym', label: 'Arena', t: 'ref', ref: 'gyms' }], run: async a => { const g = Data.gym(a.gym); if (g) await Gyms.award(g); } },
    setTile: {
      label: 'Tile auf Karte ändern (Hindernis entfernen)', fields: [{ k: 'map', label: 'Karte (leer = aktuelle)', t: 'ref', ref: 'maps', opt: true }, { k: 'x', label: 'X', t: 'int' }, { k: 'y', label: 'Y', t: 'int' }, { k: 'layer', label: 'Ebene', t: 'layer', def: 'objects' }, { k: 'tile', label: 'Tile (leer = entfernen)', t: 'ref', ref: 'tiles', opt: true }],
      run: async a => { G.tiles[(a.map || World.mapId) + '|' + (a.layer || 'objects') + '|' + (a.x | 0) + '|' + (a.y | 0)] = +a.tile || 0; World.dirtyTiles(); }
    },
    music: { label: 'Musik abspielen', fields: [{ k: 'song', label: 'Musikstück', t: 'ref', ref: 'songs' }], run: async a => { Sound.playSong(a.song); } },
    sfx: { label: 'Soundeffekt abspielen', fields: [{ k: 'sfx', label: 'Effekt', t: 'ref', ref: 'sfx' }], run: async a => { Sound.sfx(a.sfx); } },
    wait: { label: 'Warten', fields: [{ k: 'frames', label: 'Dauer (60 = 1 Sekunde)', t: 'int', def: 30 }], run: async a => { await wait(U.clamp(a.frames | 0, 1, 600)); } },
    fade: { label: 'Bildschirm ab-/aufblenden', fields: [{ k: 'mode', label: 'Modus', t: 'select', opts: [['out', 'abblenden'], ['in', 'aufblenden']], def: 'out' }], run: async a => { if (a.mode === 'in') await UI.fadeIn(); else await UI.fadeOut(); } },
    end: { label: 'Ereignis beenden', fields: [], run: async (a, ctx) => { ctx.stop = true; } }
  }
};

const Script = {
  running: 0,
  // Führt eine Aktionsliste aus. ctx.self = auslösender NPC/Ereignis (Laufzeitobjekt), ctx.stop bricht ab.
  async run(list, ctx) {
    ctx = ctx || {};
    for (const a of list || []) {
      if (ctx.stop) break;
      const d = a && Act.defs[a.k];
      if (!d) { console.warn('Leinenmeister: unbekannte Aktion', a); continue; }
      try { await d.run(a, ctx); } catch (e) { console.error('Leinenmeister: Fehler in Aktion', a, e); }
    }
    return ctx;
  },
  path(s) { const M = { U: 'up', D: 'down', L: 'left', R: 'right' }; return String(s || '').toUpperCase().split('').map(c => M[c]).filter(Boolean); },
  ent(id, ctx) { if (!id) return ctx && ctx.self && ctx.self.kind === 'npc' ? ctx.self : null; return World.ents.find(e => e.kind === 'npc' && e.def.id === id) || null; },
  npcState(a, ctx, hidden) {
    const id = a.npc || (ctx && ctx.self && ctx.self.def.id); if (!id) return;
    G.npcState[(a.map || World.mapId) + '|' + id] = { hidden: hidden }; World.refresh();
  }
};

// ----- Quests ----------------------------------------------------------------
const Quests = {
  async start(id) { const q = Data.quest(id); if (!q || G.quests[id]) return; G.quests[id] = 'active'; Sound.sfx('confirm'); await UI.say('Neue Aufgabe:\n' + q.name); },
  async complete(id) {
    const q = Data.quest(id); if (!q || G.quests[id] === 'done') return; G.quests[id] = 'done';
    const d = Sound.jingle('j_item'); await UI.say('Aufgabe erledigt:\n' + q.name, { auto: Math.max(50, d * 60) });
    await Script.run(q.rewards, {});
  }
};

// ----- Arena-System ----------------------------------------------------------
// Arenen sind reine Daten (DB.gyms). Medaillen = gewonnene Arenen (G.badges enthält Arena-IDs).
const Gyms = {
  byLeader(trainerId) { return DB.gyms.find(g => g.leader === trainerId) || null; },
  byMap(mapId) { return DB.gyms.find(g => g.map === mapId) || null; },
  // Text, falls der Zutritt verweigert wird, sonst null.
  entryDenied(gym) { return Cond.all(gym.entryCond) ? null : (gym.entryDenied || 'Die Arena ist noch verschlossen.'); },
  leaderBlocked(gym) {
    if (!gym.needTrainers) return null;
    return gym.trainers.every(t => !Data.trainer(t) || G.defeated[t]) ? null : (gym.leaderDenied || 'Besiege zuerst alle Trainer dieser Arena!');
  },
  // Vergibt Medaille und einmalige Belohnungen (nie doppelt).
  async award(gym) {
    if (G.badges.includes(gym.id)) return;
    G.badges.push(gym.id);
    const d = Sound.jingle('j_badge'); await UI.say('{PLAYER} erhält die ' + gym.badge.name + '!', { auto: Math.max(60, d * 60) });
    await Script.run(gym.rewards, {});
    if (gym.winText) await UI.say(gym.winText);
    World.refresh();
  }
};

// ----- Trainer ---------------------------------------------------------------
const Trainers = {
  team(tr) { return tr.team.filter(t => Data.hasMon(t.species)).map(t => { const m = Mon.create(t.species, U.clamp(Math.round((t.level || 5) * (Game.diff().enemy || 1)), 1, MAX_LEVEL), { moves: (t.moves || []).filter(id => Data.idx.moves[id]) }); m.ot = tr.name; return m; }); },   // Level je nach Schwierigkeitsstufe
  canFight(tr) { return (!G.defeated[tr.id] || tr.repeatable) && Cond.all(tr.cond); },
  // Kompletter Trainerkampf inkl. Dialog, Sieg-Verbuchung und Arena-Belohnung. Liefert 'win' | 'lose' | 'blocked'.
  async fight(tr, opts) {
    opts = opts || {};
    const gym = Gyms.byLeader(tr.id);
    if (gym) { const t = Gyms.leaderBlocked(gym); if (t) { await UI.say(t); return 'blocked'; } }
    if (!G.party.some(Mon.alive)) { await UI.say('Du hast kein kampfbereites Animora dabei!'); return 'blocked'; }
    const team = Trainers.team(tr);
    if (tr.intro) await UI.say(tr.intro);
    if (!team.length) return 'blocked';
    const res = await Battle.start({ kind: 'trainer', trainer: tr, enemy: team });
    if (res === 'win') G.defeated[tr.id] = true;
    await World.afterBattle(res, !!opts.canLose);      // blendet wieder ein bzw. bringt den Spieler in Sicherheit
    if (res !== 'win') return 'lose';
    if (gym) await Gyms.award(gym);
    World.refresh();
    return 'win';
  }
};
