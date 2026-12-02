
// ===== [12] MENÜS, SHOP, HEILZENTRUM, MONSTERSPEICHER ========================
const Menus = {
  dexAvailable() { return !DB.meta.dexFlag || Game.flag(DB.meta.dexFlag); },
  // Hauptmenü (Taste M). Einträge erscheinen abhängig vom Spielfortschritt.
  async main() {
    Sound.sfx('confirm'); let sel = 0;
    for (;;) {
      const items = [];
      if (Menus.dexAvailable()) items.push(['LEXIKON', Menus.dex]);
      if (G.party.length) items.push(['ANIMORA', () => Menus.party({ mode: 'menu' })]);
      items.push(['BEUTEL', () => Menus.bag({ mode: 'field' })], ['PASS', Menus.card], ['MEDAILLEN', Menus.badges], ['SPEICHERN', Menus.save], ['OPTIONEN', Menus.options], ['ZURÜCK', null]);
      for (const x of (Menus.extra || []).slice().reverse()) items.unshift(x);      // Zusatzeinträge (im normalen Spiel keine; die Cheat-Datei hängt hier CHEATS ein)
      const m = UI.openMenu({ x: 64, y: 0, w: 96, rows: 8, items: items.map(i => i[0]), sel: Math.min(sel, items.length - 1), onKey: k => k === 'start' });
      const r = await m.choose(); m.close();
      if (r < 0 || typeof r === 'object' || !items[r][1]) return;
      sel = r; await items[r][1]();
      if (Menus.after) { const f = Menus.after; Menus.after = null; await f(); return; }      // z.B. Angel aus dem Beutel: Menü schliessen, dann angeln
    }
  },

  // --- Monsterteam -------------------------------------------------------------
  drawMonRow(m, y, selected, mark) {
    const sp = Mon.sp(m), bob = selected && (Engine.ticks >> 4) & 1 ? -1 : 0;
    if (selected) Gfx.text('▶', 0, y + 4); else if (mark) Gfx.text('▶', 0, y + 4, 1);
    Gfx.monSpr(sp.sprites.icon, 9, y + bob);
    Gfx.text(Mon.name(m).substr(0, 10), 28, y); Gfx.textR(m.hp <= 0 ? 'K.O.' : m.status ? STATUS[m.status].tag : 'Lv' + m.level, 152, y);
    const max = Mon.maxHp(m), w = m.hp <= 0 ? 0 : Math.max(1, Math.round(48 * m.hp / max));
    Gfx.rect(28, y + 11, 50, 4, 3); Gfx.rect(29, y + 12, 48, 2, 0); Gfx.rect(29, y + 12, w, 2, m.hp * 5 <= max ? 3 : 2);
    Gfx.textR(m.hp + '/' + max, 152, y + 9);
  },
  // o.mode: 'menu' (ansehen/umsortieren) | 'battle' (Wechsel wählen) | 'pick' (Monster auswählen). Liefert Index oder -1.
  async party(o) {
    o = o || {}; const st = { sel: U.clamp(o.cur | 0, 0, Math.max(0, G.party.length - 1)), swap: -1, msg: o.msg || 'Wähle ein Animora.' };
    const layer = UI.push({ draw() { Gfx.clear(0); G.party.forEach((m, i) => Menus.drawMonRow(m, 3 + i * 18, i === st.sel, i === st.swap)); Gfx.box(0, 112, 160, 32); Gfx.text((st.swap >= 0 ? 'Tauschen mit ...?' : st.msg).substr(0, 18), 8, 124); } });
    try {
      for (;;) {
        await frame(); const n = G.party.length, old = st.sel; if (!n) return -1;
        if (Input.rep('down')) st.sel = (st.sel + 1) % n; if (Input.rep('up')) st.sel = (st.sel + n - 1) % n;
        if (st.sel !== old) Sound.sfx('select');
        if (Input.hit('b')) { Sound.sfx('cancel'); if (st.swap >= 0) st.swap = -1; else if (!o.forced) return -1; }
        if (!Input.hit('a')) continue;
        Sound.sfx('confirm'); const m = G.party[st.sel];
        if (o.mode === 'pick') return st.sel;
        if (st.swap >= 0) { const a = G.party[st.swap]; G.party[st.swap] = m; G.party[st.sel] = a; st.swap = -1; continue; }
        const opts = o.mode === 'battle' ? ['WECHSEL', 'WERTE', 'ZURÜCK'] : ['WERTE', 'TAUSCH', 'ZURÜCK'];
        const r = await UI.menu({ x: 80, y: 56, w: 80, items: opts });
        const c = r < 0 ? 'ZURÜCK' : opts[r];
        if (c === 'WERTE') await Menus.summary(G.party, st.sel);
        else if (c === 'TAUSCH') { if (n > 1) st.swap = st.sel; }
        else if (c === 'WECHSEL') {
          if (m.hp <= 0) await UI.say(Mon.name(m) + ' kann nicht mehr kämpfen!');
          else if (st.sel === o.cur && !o.forced) await UI.say(Mon.name(m) + ' kämpft bereits!');
          else return st.sel;
        }
      }
    } finally { UI.pop(layer); }
  },
  // Werteseite (2 Seiten: Werte / Attacken). list = Monsterliste, i = Startindex; oben/unten blättert.
  async summary(list, i) {
    let page = 0;
    const layer = UI.push({
      draw() {
        const m = list[i], sp = Mon.sp(m), max = Mon.maxHp(m); Gfx.clear(0);
        const c = Gfx.mon(Mon.frontKey(m)); Gfx.drawC(c, 28 - (Gfx.dw(c) >> 1), 46 - Gfx.dh(c));
        Gfx.text('No.' + U.pad(sp.no | 0, 3, '0'), 4, 50);
        Gfx.text(Mon.name(m).substr(0, 11), 64, 4); Gfx.text('Lv' + m.level, 64, 14); Gfx.textR(m.hp <= 0 ? 'K.O.' : m.status ? STATUS[m.status].tag : 'OK', 152, 14);
        Gfx.text('LP', 64, 26); Gfx.textR(m.hp + '/' + max, 152, 26);
        Gfx.rect(64, 36, 90, 4, 3); Gfx.rect(65, 37, 88, 2, 0); Gfx.rect(65, 37, m.hp <= 0 ? 0 : Math.max(1, Math.round(88 * m.hp / max)), 2, 2);
        Gfx.text(Mon.types(m).filter(Boolean).map(t => Data.type(t).name.toUpperCase().substr(0, 7)).join('/').substr(0, 11), 64, 44, 2);
        Gfx.box(0, 60, 160, 84);
        if (page === 0) {
          [['atk', 8, 68], ['def', 84, 68], ['spc', 8, 80], ['spd', 84, 80]].forEach(a => { Gfx.text(STAT_LABEL[a[0]], a[1], a[2]); Gfx.textR(Mon.stat(m, a[0]), a[1] + 64, a[2]); });
          const band = m.teach && Data.idx.items[m.teach.item] ? Data.item(m.teach.item) : null, y0 = band ? 94 : 96, dy = band ? 10 : 12;      // mit Lehr-Gegenstand (Goldband) eine Zeile mehr
          Gfx.text('EP', 8, y0); Gfx.textR(m.exp, 152, y0);
          Gfx.text('BIS LV' + Math.min(MAX_LEVEL, m.level + 1), 8, y0 + dy); Gfx.textR(Mon.expToNext(m), 152, y0 + dy);
          if (band) { const nx = Mon.teachNext(m); Gfx.text(band.name.toUpperCase().substr(0, 9), 8, y0 + dy * 2, 2); Gfx.textR(nx ? 'NEU: LV' + nx : 'KOMPLETT', 152, y0 + dy * 2, 2); }
          Gfx.text('TRAINER', 8, band ? 126 : 124); Gfx.textR(UI.subst(m.ot || '?').substr(0, 9), 152, band ? 126 : 124);
        } else {
          m.moves.forEach((mv, k) => { const d = Data.move(mv.id), y = 67 + k * 18; Gfx.text(d.name.substr(0, 12), 8, y); Gfx.textR(d.cat === 'status' ? '---' : String(d.power), 152, y); Gfx.text(Data.type(d.type).name.toUpperCase().substr(0, 8), 16, y + 8, 2); Gfx.textR('AP' + U.pad(mv.pp, 2) + '/' + U.pad(d.pp, 2), 152, y + 8, 2); });
        }
        Gfx.text(page ? '◀' : '▶', 144, 50, 2);
      }
    });
    try {
      for (;;) {
        await frame();
        if (Input.hit('a') || Input.hit('right') || Input.hit('left')) { page = 1 - page; Sound.sfx('select'); }
        if (Input.rep('down') && list.length > 1) { i = (i + 1) % list.length; Sound.sfx('select'); }
        if (Input.rep('up') && list.length > 1) { i = (i + list.length - 1) % list.length; Sound.sfx('select'); }
        if (Input.hit('b')) { Sound.sfx('cancel'); return; }
      }
    } finally { UI.pop(layer); }
  },

  // Beschreibungsfeld unten (3 Zeilen à 18 Zeichen) – für Beutel und Shop.
  drawDesc(text) { Gfx.box(0, 96, 160, 48); UI.wrap(UI.subst(text || ''), 18).slice(0, 3).forEach((l, i) => Gfx.text(l, 8, 106 + i * 10)); },

  // --- Beutel ------------------------------------------------------------------
  // o.mode: 'field' (benutzen/wegwerfen) | 'battle' (liefert {item, target?} oder null) | 'sell' (liefert item oder null)
  async bag(o) {
    o = o || {}; let sel = 0, cur = null;
    const filter = o.mode === 'battle' ? (it => (['leash', 'heal', 'status', 'revive', 'escape'].includes(it.cat) || it.bait > 0) && !it.teachFor) : o.mode === 'sell' ? (it => it.cat !== 'key' && it.price > 0) : null;
    const desc = UI.push({ draw() { Gfx.clear(0); if (cur && cur.sprite) Gfx.spr(cur.sprite, 4, 1); Gfx.text(o.mode === 'sell' ? 'VERKAUF' : 'BEUTEL', 24, 5); Gfx.textR('$' + G.money, 152, 5); Menus.drawDesc(cur ? cur.desc : ''); } });
    try {
      for (;;) {
        const list = Bag.list(filter);
        if (!list.length) { cur = null; await UI.say(o.mode === 'sell' ? 'Du hast nichts zu verkaufen.' : 'Der Beutel ist leer.'); return null; }
        const items = list.map(e => ({ label: e.item.name.substr(0, 12), right: e.item.cat === 'key' ? '' : '×' + U.pad(e.n, 2) }));
        sel = Math.min(sel, list.length - 1);
        const r = await UI.menu({ x: 0, y: 18, w: 160, rows: 4, items: items, sel: sel, onSel: i => { cur = list[i].item; } });
        if (r < 0) return null;
        sel = r; const it = list[r].item;
        if (o.mode === 'sell') return it;
        if (o.mode === 'battle') {
          if (Bag.targetsMon(it)) { const t = await Menus.party({ mode: 'pick', msg: 'Für wen?' }); if (t < 0) continue; return { item: it, target: t }; }
          return { item: it };
        }
        const acts = it.cat === 'key' ? ['BENUTZEN', 'ZURÜCK'] : ['BENUTZEN', 'WEGWERFEN', 'ZURÜCK'];
        const a = await UI.menu({ x: 64, y: 40, w: 96, items: acts });
        if (a < 0 || acts[a] === 'ZURÜCK') continue;
        if (acts[a] === 'WEGWERFEN') {
          const n = await UI.number({ x: 72, y: 72, max: Bag.count(it.id) });
          if (n > 0 && await UI.ask(n + '× ' + it.name + ' wegwerfen?', true)) { Bag.remove(it.id, n); await UI.say(it.name + ' wurde weggeworfen.'); }
          continue;
        }
        await Menus.useItemField(it); if (Menus.after) return null;
      }
    } finally { UI.pop(desc); }
  },
  async useItemField(it) {
    const evo = G.party.some(m => Mon.evolution(m, { kind: 'item', item: it.id }));
    if (Bag.targetsMon(it) || evo) {
      if (!G.party.length) { await UI.say('Du hast kein Animora dabei.'); return; }
      const t = await Menus.party({ mode: 'pick', msg: 'Für wen?' }); if (t < 0) return;
      const m = G.party[t], e = Mon.evolution(m, { kind: 'item', item: it.id });
      if (e) { Bag.remove(it.id, 1); await Menus.evolve(m, e.to); return; }
      if (!Bag.targetsMon(it)) { await UI.say('Das hätte keine Wirkung.'); return; }
      if (it.levelUp > 0) {            // Level-Gegenstand (Goldknochen): sofort ein Level, mit neuen Attacken und Entwicklung wie nach einem Kampf
        if (m.hp <= 0 || m.level >= MAX_LEVEL) { await UI.say('Das hätte keine Wirkung.'); return; }
        Bag.remove(it.id, 1); await UI.say(Mon.name(m) + ' knabbert am ' + it.name + ' ...', { keep: true, auto: 50 });
        for (let n = 0; n < (it.levelUp | 0) && m.level < MAX_LEVEL; n++) for (const up of Mon.addExp(m, Mon.expFor(Mon.sp(m), m.level + 1) - m.exp)) await Battle.levelUp(m, up);
        UI.tbHide(); const e2 = Mon.evolution(m, { kind: 'level' }); if (e2) await Menus.evolve(m, e2.to);
        return;
      }
      const r = Bag.useOnMon(it, m); if (r.ok) { Bag.remove(it.id, 1); Sound.sfx('heal_tick'); }
      await UI.say(r.msg); return;
    }
    if (it.fieldUse === 'fish') { Menus.after = () => World.fish(); return; }
    if (it.fieldUse === 'bike') { Menus.after = () => World.toggleBike(); return; }
    if (it.fieldUse === 'home') { Menus.after = () => World.goHome(it); return; }
    if (it.fieldUse === 'repel') { const n = +it.steps || 100; Bag.remove(it.id, 1); World.encCooldown = Math.max(World.encCooldown, n); Sound.sfx('confirm'); await UI.say('{PLAYER} versprüht ' + it.name + '. Die nächsten ' + n + ' Schritte halten wilde Animoras Abstand.'); return; }
    if (it.bait > 0) { await UI.say('Das wirfst du am besten einem wilden Animora im Kampf zu. Danach hält die Leine besser.'); return; }
    if (it.light > 0) { await UI.say('Die ' + it.name + ' leuchtet von selbst, sobald es neblig wird. Du siehst damit weiter.'); return; }
    if (it.cat === 'leash') await UI.say('Hundeleinen kannst du nur im Kampf gegen wilde Animoras auswerfen.');
    else if (it.cat === 'escape') await UI.say('Das hilft dir nur im Kampf gegen wilde Animoras.');
    else await UI.say('{PLAYER} betrachtet ' + it.name + '. Hier lässt sich das nicht benutzen.');
  },

  // --- Monsterlexikon ----------------------------------------------------------
  async dex() {
    const list = DB.monsters.slice().sort((a, b) => (a.no | 0) - (b.no | 0)); let sel = 0;
    const head = UI.push({ draw() { Gfx.clear(0); Gfx.text('GES.' + U.pad(Game.seenCount(), 4), 8, 4); Gfx.textR('GEF.' + U.pad(Game.caughtCount(), 4), 152, 4); } });
    try {
      for (;;) {
        const items = list.map(sp => ({ label: U.pad(sp.no | 0, 3, '0') + ' ' + (G.seen[sp.id] ? sp.name.substr(0, 10) : '-----'), right: G.caught[sp.id] ? '♥' : '' }));
        if (!items.length) { await UI.say('Das Lexikon ist leer.'); return; }
        const r = await UI.menu({ x: 0, y: 16, w: 160, rows: 7, items: items, sel: sel }); if (r < 0) return;
        sel = r; const sp = list[r];
        if (!G.seen[sp.id]) { await UI.say('Über dieses Animora ist noch nichts bekannt.'); continue; }
        const page = UI.push({
          draw() {
            Gfx.clear(0); const c = Gfx.mon(sp.sprites.front); Gfx.drawC(c, 32 - (Gfx.dw(c) >> 1), 52 - Gfx.dh(c));
            Gfx.text('No.' + U.pad(sp.no | 0, 3, '0'), 72, 6); Gfx.text(sp.name.substr(0, 10), 72, 18); Gfx.text((sp.kind || '').substr(0, 10), 72, 30, 2);
            sp.types.filter(Boolean).forEach((t, k) => Gfx.text(Data.type(t).name.toUpperCase().substr(0, 10), 72, 42 + k * 9, 2));
            Gfx.box(0, 60, 160, 84);
            UI.wrap(G.caught[sp.id] ? (sp.desc || 'Keine Beschreibung.') : 'Noch nicht gefangen. Fange es, um mehr zu erfahren!', 18).slice(0, 7).forEach((l, i) => Gfx.text(l, 8, 68 + i * 10));
          }
        });
        await wait(2); for (;;) { await frame(); if (Input.hit('a') || Input.hit('b')) break; }
        Sound.sfx('cancel'); UI.pop(page);
      }
    } finally { UI.pop(head); }
  },

  // --- Trainerpass & Medaillen -------------------------------------------------
  async card() {
    let page = 0;
    const l = UI.push({
      draw() {
        Gfx.clear(0); Gfx.box(0, 0, 160, 144);
        if (page === 0) {
          Gfx.text('TRAINERPASS', 8, 8); Gfx.rect(8, 18, 144, 1, 3);
          Gfx.text('NAME', 8, 26); Gfx.text(G.name.substr(0, 10), 56, 26); Gfx.text('GELD', 8, 40); Gfx.text('$' + G.money, 56, 40);
          Gfx.text('ZEIT', 8, 54); Gfx.text(Game.timeStr(), 56, 54);
          Gfx.text('GESEHEN', 8, 72); Gfx.textR(Game.seenCount(), 108, 72); Gfx.text('GEFANGEN', 8, 84); Gfx.textR(Game.caughtCount(), 108, 84);
          Gfx.text('MEDAILLEN', 8, 96); Gfx.textR(G.badges.length, 108, 96); Gfx.text('SCHRITTE', 8, 108); Gfx.textR(G.steps < 1000 ? G.steps : Math.floor(G.steps / 1000) + 'k', 108, 108);
          if (DB.sprites.tr_hero) Gfx.spr(DB.sprites.tr_hero_blink && Engine.ticks % 160 < 7 ? 'tr_hero_blink' : 'tr_hero', 112, 58);
          DB.gyms.slice(0, 8).forEach((g, i) => Gfx.spr(G.badges.includes(g.id) && g.badge.sprite ? g.badge.sprite : 'badge_empty', 8 + i * 18, 120));
        } else {
          Gfx.text('AUFGABEN', 8, 8); Gfx.rect(8, 18, 144, 1, 3);
          const qs = DB.quests.filter(q => G.quests[q.id]);
          if (!qs.length) Gfx.text('Noch keine.', 8, 28, 2);
          Gfx.text('STUFE', 8, 118, 2); Gfx.text(String(Game.diff().name || '').substr(0, 17), 8, 128);
          qs.slice(0, 4).forEach((q, i) => { Gfx.text((G.quests[q.id] === 'done' ? '♥' : '▶') + q.name.substr(0, 17), 8, 26 + i * 22); Gfx.text(G.quests[q.id] === 'done' ? 'erledigt' : UI.wrap(q.desc || '', 17)[0], 16, 35 + i * 22, 2); });
        }
        Gfx.text(page ? '◀' : '▶', 144, 8, 2);
      }
    });
    for (;;) { await frame(); if (Input.hit('a') || Input.hit('left') || Input.hit('right')) { page = 1 - page; Sound.sfx('select'); } if (Input.hit('b')) break; }
    Sound.sfx('cancel'); UI.pop(l);
  },
  async badges() {
    const l = UI.push({
      draw() {
        Gfx.clear(0); Gfx.box(0, 0, 160, 144); Gfx.text('ARENAMEDAILLEN', 8, 8); Gfx.rect(8, 18, 144, 1, 3);
        if (!DB.gyms.length) Gfx.text('Keine Arenen.', 8, 28, 2);
        DB.gyms.slice(0, 7).forEach((g, i) => { const has = G.badges.includes(g.id); Gfx.spr(has && g.badge.sprite ? g.badge.sprite : 'badge_empty', 8, 22 + i * 17); Gfx.text(has ? g.badge.name.substr(0, 15) : '???', 30, 26 + i * 17, has ? 3 : 2); });
      }
    });
    await wait(2); for (;;) { await frame(); if (Input.hit('a') || Input.hit('b')) break; }
    Sound.sfx('cancel'); UI.pop(l);
  },
  async save() {
    if (!(await UI.ask('Möchtest du das Spiel speichern?'))) return;
    if (Save.write()) { Sound.sfx('save'); await UI.say('{PLAYER} hat das Spiel gespeichert!' + (Game.testMode ? '\n\n(Testmodus: eigener Speicherplatz)' : '')); }
    else await UI.say('Speichern fehlgeschlagen! Der Browser erlaubt keinen Zugriff auf den lokalen Speicher. Nutze den Spielstand-Export im Titelmenü.');
  },
  async options() {
    let sel = 0; const pals = Object.keys(Gfx.PALETTES), touch = ['auto', 'on', 'off'], tl = { auto: 'AUTO', on: 'AN', off: 'AUS' };
    for (;;) {
      const inGame = World.active && !Battle.active;
      const ds = DB.meta.difficulties || [];
      // Einstellungen als [Text, Aktion]; FARBE (Game-Boy-Paletten) gibt es nur bei BILDER KLASSIK
      const rows = [['TEXT   ' + ['LANGSAM', 'MITTEL', 'SCHNELL'][Opt.text], () => { Opt.text = (Opt.text + 1) % 3; }], ['TON    ' + (Opt.sound ? 'AN' : 'AUS'), () => { Opt.sound = !Opt.sound; }],
        ['MUSIK  ' + (Opt.music ? 'AN' : 'AUS'), () => { Opt.music = !Opt.music; Sound.applyOptions(); }],
        ['BILDER ' + (Opt.hd !== false ? 'FARBIG' : 'KLASSIK'), () => { Opt.hd = Opt.hd === false; Gfx.setPalette(Opt.pal); World.dirtyTiles(); Shell.layout(); }]]      // farbig (Game Boy Color, Animoras in 4-facher Auflösung) oder klassisch grün
        .concat(Opt.hd === false ? [['FARBE  ' + Gfx.PALETTES[Opt.pal].name, () => { Opt.pal = pals[(pals.indexOf(Opt.pal) + 1) % pals.length]; Gfx.setPalette(Opt.pal); World.dirtyTiles(); }]] : [], [['TOUCH  ' + tl[Opt.touch], () => { Opt.touch = touch[(touch.indexOf(Opt.touch) + 1) % 3]; Shell.applyTouch(); }]]);
      const items = rows.map(r => r[0]).concat(inGame && ds.length > 1 ? ['STUFE  ' + ((G.diff | 0) + 1) + '/' + ds.length] : [], inGame ? ['ZUM TITELBILD'] : [], ['ZURÜCK']);
      const r = await UI.menu({ x: 0, y: 0, w: 160, items: items, sel: sel, title: 'OPTIONEN' }); if (r < 0 || items[r] === 'ZURÜCK') return;
      if (items[r].indexOf('STUFE') === 0) { const i = await UI.choice('Schwierigkeit: ' + Game.diff().name + '. Neue Stufe wählen?', ds.map(d => d.name), true, G.diff); if (i >= 0) { G.diff = i; await UI.say(ds[i].name + ': ' + (ds[i].desc || '')); } sel = r; continue; }
      if (items[r] === 'ZUM TITELBILD') { if (await UI.ask('Ohne Speichern zum Titelbild?', true)) { Engine.toTitle(); await new Promise(() => { }); } sel = r; continue; }
      sel = r;
      if (rows[r]) rows[r][1]();
      saveOpt();
    }
  },

  // --- Shop --------------------------------------------------------------------
  async shop(id) {
    const shop = Data.shop(id); if (!shop) { await UI.say('Dieser Laden hat leider geschlossen. (Shop fehlt)'); return; }
    let desc = null;   // Beschreibung des markierten Artikels (null = Textbox der Engine sichtbar)
    const money = UI.push({ draw() { Gfx.box(88, 0, 72, 24); Gfx.textR('$' + G.money, 152, 8); if (desc != null) Menus.drawDesc(desc); } });
    try {
      let sel = 0;
      for (;;) {
        UI.tbSet('Was darf es sein?');
        sel = await UI.menu({ x: 0, y: 0, w: 88, items: ['KAUFEN', 'VERKAUF', 'TSCHÜSS'], sel: sel });
        if (sel < 0 || sel === 2) break;
        if (sel === 0) {
          const stock = shop.stock.filter(s => Data.idx.items[s.item] && Cond.all(s.cond)).map(s => ({ item: Data.item(s.item), price: s.price != null && s.price !== '' ? s.price | 0 : Data.item(s.item).price | 0 }));
          if (!stock.length) { await UI.say('Zurzeit ist leider alles ausverkauft.'); continue; }
          let bs = 0; UI.tbHide();
          for (;;) {
            const r = await UI.menu({ x: 0, y: 24, w: 160, rows: 4, items: stock.map(s => ({ label: s.item.name.substr(0, 12), right: (s.item.name.length > 11 && s.price > 999 ? '' : '$') + s.price })), sel: bs, onSel: i => { desc = stock[i].item.desc || ''; } });
            desc = null;
            if (r < 0) break; bs = r; const s = stock[r], max = Math.min(99 - Bag.count(s.item.id), s.price > 0 ? Math.floor(G.money / s.price) : 99);
            if (Bag.count(s.item.id) >= 99) { await UI.say('Davon kannst du nicht mehr tragen.'); continue; }
            if (max < 1) { await UI.say('Dafür reicht dein Geld leider nicht.'); continue; }
            const n = await UI.number({ x: 72, y: 72, max: max, price: s.price }); if (!n) continue;
            if (!(await UI.ask(n + '× ' + s.item.name + ' für $' + (n * s.price) + '?'))) continue;
            Game.addMoney(-n * s.price); Bag.add(s.item.id, n); Sound.sfx('buy'); await UI.say('Bitte sehr! Vielen Dank!');
          }
        } else {
          for (;;) {
            UI.tbHide(); const it = await Menus.bag({ mode: 'sell' }); if (!it) break;
            const price = Math.floor((it.price | 0) / 2), n = await UI.number({ x: 72, y: 72, max: Bag.count(it.id), price: price }); if (!n) continue;
            if (!(await UI.ask(n + '× ' + it.name + ' für $' + (n * price) + ' verkaufen?'))) continue;
            Bag.remove(it.id, n); Game.addMoney(n * price); Sound.sfx('buy'); await UI.say('Verkauft für $' + (n * price) + '.');
          }
        }
      }
      await UI.say('Vielen Dank! Bis bald!');
    } finally { UI.pop(money); UI.tbHide(); }
  },

  // --- Heilzentrum -------------------------------------------------------------
  async healAnim() {
    let lit = 0, flash = false;
    const l = UI.push({
      draw() {
        const n = G.party.length, w = Math.max(48, n * 20 + 16), x = 80 - (w >> 1); Gfx.box(x, 28, w, 40);
        G.party.forEach((m, i) => { const ix = x + 8 + i * 20; Gfx.monSpr(Mon.sp(m).sprites.icon, ix, 36); if (i < lit) { Gfx.rect(ix + 7, 56, 3, 7, 3); Gfx.rect(ix + 5, 58, 7, 3, 3); if (flash) Battle.star(ix + 8, 34, 3, 3); } else Gfx.rect(ix + 5, 59, 7, 1, 1); });
      }
    });
    await wait(20);
    for (let i = 1; i <= G.party.length; i++) { lit = i; Sound.sfx('heal_tick'); await wait(18); }
    const d = Sound.jingle('j_heal');
    for (let i = 0; i < Math.max(8, Math.round(d * 60 / 12)); i++) { flash = !flash; await wait(12); }
    Mon.healParty(); UI.pop(l);
  },

  // --- Monsterspeicher ---------------------------------------------------------
  async pickStored(title) {
    if (!G.storage.length) { await UI.say('Der Animora-Speicher ist leer.'); return -1; }
    return UI.menu({ x: 0, y: 0, w: 160, rows: 6, title: title, items: G.storage.map(m => ({ label: Mon.name(m).substr(0, 10), right: 'Lv' + m.level })) });
  },
  async storage() {
    Sound.sfx('confirm'); let sel = 0;
    const bg = UI.push({ draw() { Gfx.clear(0); Gfx.box(0, 116, 160, 28); Gfx.text('TEAM ' + G.party.length + '/' + PARTY_MAX, 8, 126); Gfx.textR('LAGER ' + G.storage.length, 152, 126); } });
    try {
      for (;;) {
        sel = await UI.menu({ x: 0, y: 0, w: 160, title: 'ANIMORASPEICHER', items: ['ANIMORA ABHOLEN', 'ANIMORA EINLAGERN', 'ANIMORA TAUSCHEN', 'WERTE ANSEHEN', 'FREILASSEN', 'ABMELDEN'], sel: sel });
        if (sel < 0 || sel === 5) return;
        if (sel === 0) {
          if (G.party.length >= PARTY_MAX) { await UI.say('Dein Team ist voll! Lagere zuerst ein Animora ein.'); continue; }
          const i = await Menus.pickStored('ABHOLEN'); if (i < 0) continue;
          const m = G.storage.splice(i, 1)[0]; G.party.push(m); await UI.say(Mon.name(m) + ' ist jetzt im Team.');
        } else if (sel === 1) {
          if (G.party.length <= 1) { await UI.say('Du brauchst mindestens ein Animora im Team!'); continue; }
          const i = await Menus.party({ mode: 'pick', msg: 'Wen einlagern?' }); if (i < 0) continue;
          if (!G.party.some((m, k) => k !== i && Mon.alive(m))) { await UI.say('Du brauchst ein kampffähiges Animora im Team!'); continue; }
          const m = G.party.splice(i, 1)[0]; Mon.heal(m); G.storage.push(m); await UI.say(Mon.name(m) + ' wurde eingelagert.');
        } else if (sel === 2) {
          if (!G.storage.length) { await UI.say('Der Animora-Speicher ist leer.'); continue; }
          const i = await Menus.party({ mode: 'pick', msg: 'Wen abgeben?' }); if (i < 0) continue;
          const j = await Menus.pickStored('TAUSCHEN GEGEN'); if (j < 0) continue;
          if (!Mon.alive(G.storage[j]) && !G.party.some((m, k) => k !== i && Mon.alive(m))) { await UI.say('Du brauchst ein kampffähiges Animora im Team!'); continue; }
          const a = G.party[i], b = G.storage[j]; Mon.heal(a); G.party[i] = b; G.storage[j] = a;
          await UI.say(Mon.name(a) + ' wurde gegen ' + Mon.name(b) + ' getauscht.');
        } else if (sel === 3) { const j = await Menus.pickStored('WERTE'); if (j >= 0) await Menus.summary(G.storage, j); }
        else if (sel === 4) {
          const j = await Menus.pickStored('FREILASSEN'); if (j < 0) continue;
          if (await UI.ask(Mon.name(G.storage[j]) + ' wirklich freilassen?', true)) { const m = G.storage.splice(j, 1)[0]; await UI.say(Mon.name(m) + ' wurde freigelassen. Mach\'s gut!'); }
        }
      }
    } finally { UI.pop(bg); }
  },

  // --- Spitzname, Attacken lernen, Entwicklung ---------------------------------
  async nickname(m) {
    const sp = Mon.sp(m);
    if (!(await UI.ask('Möchtest du ' + sp.name + ' einen Spitznamen geben?', true))) return;
    const n = await UI.nameEntry({ title: 'SPITZNAME?', max: 10, def: '', icon: sp.sprites.icon });
    m.nick = n && n !== sp.name ? n : '';
  },
  async learnMove(m, id) {
    const mv = Data.move(id), nm = Mon.name(m); if (mv.stub || Mon.knows(m, id)) return;
    if (m.moves.length < 4) { m.moves.push({ id: id, pp: mv.pp }); const d = Sound.jingle('j_item'); await UI.say(nm + ' lernt ' + mv.name + '!', { keep: true, auto: Math.max(50, d * 60) }); return; }
    for (;;) {
      if (await UI.ask(nm + ' will ' + mv.name + ' lernen, kennt aber schon vier Attacken. Eine Attacke vergessen?')) {
        const i = await UI.menu({ x: 32, y: 34, w: 128, h: 62, pitch: 11, rows: 4, title: 'VERGESSEN?', items: m.moves.map(x => Data.move(x.id).name) });
        if (i < 0) continue;
        const old = Data.move(m.moves[i].id).name; m.moves[i] = { id: id, pp: mv.pp };
        await UI.say('1, 2 und... schwupp! ' + nm + ' hat ' + old + ' vergessen...', { keep: true });
        const d = Sound.jingle('j_item'); await UI.say('...und ' + mv.name + ' gelernt!', { keep: true, auto: Math.max(50, d * 60) }); return;
      }
      if (await UI.ask(mv.name + ' wirklich nicht lernen?')) { await UI.say(nm + ' hat ' + mv.name + ' nicht gelernt.', { keep: true }); return; }
    }
  },
  // Entwicklungsszene (B bricht ab). Liefert true, wenn sich das Monster entwickelt hat.
  async evolve(m, to) {
    const from = Mon.sp(m), target = Data.mon(to), nm = Mon.name(m); let show = 'a', sil = false;
    const l = UI.push({ draw() { Gfx.clear(0); const c = Gfx.mon((show === 'a' ? from : target).sprites.front, false, sil ? 'sil' : ''); Gfx.drawC(c, 80 - (Gfx.dw(c) >> 1), 76 - Gfx.dh(c)); Gfx.box(0, 96, 160, 48); } });
    const prev = Sound.wantId; Sound.playSong((DB.meta.songs || {}).evolution);
    try {
      await UI.say('Nanu? ' + nm + ' entwickelt sich!', { keep: true, auto: 70 });
      sil = true; let cancelled = false;
      for (let n = 0, gap = 20; gap >= 2 && !cancelled; n++, gap = Math.max(1, gap - 1 - (n >> 3))) {
        show = show === 'a' ? 'b' : 'a'; if (!(n & 3)) Sound.sfx('evolve_flash');
        for (let i = 0; i < gap; i++) { await frame(); if (Input.hit('b')) { cancelled = true; break; } }
        if (n > 46) break;
      }
      if (cancelled) { show = 'a'; sil = false; await UI.say('Hm? Die Entwicklung wurde abgebrochen.', { keep: true }); return false; }
      show = 'b'; Gfx.fade = 3; await wait(6); sil = false; await UI.fadeIn();
      Mon.evolve(m, to); Mon.own(to);
      const d = Sound.jingle('j_badge');
      await UI.say('Glückwunsch! ' + nm + ' wurde zu ' + target.name + '!', { keep: true, auto: Math.max(90, d * 60) });
      for (const mv of Mon.evoMoves(from, target, m)) await Menus.learnMove(m, mv);
      return true;
    } finally { UI.pop(l); UI.tbHide(); Sound.playSong(prev); }
  }
};
