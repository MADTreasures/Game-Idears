
// ===== [13] HAUPTPROGRAMM ====================================================
// Testversion: Enthält die Datei den Start-Schalter window.LM_TRIAL = {id, hours, until}, läuft das Spiel nur
// "hours" Stunden ab dem ersten Start (gemerkt im localStorage) und längstens bis zum Zeitpunkt "until".
// Der Editor ist dann gesperrt. Das ist eine Hürde, kein echter Kopierschutz (die Datei läuft ohne Server).
const Trial = {
  cfg: window.LM_TRIAL && typeof window.LM_TRIAL === 'object' ? window.LM_TRIAL : null, first: 0, expired: false, locked: false,
  active() { return !!Trial.cfg; },
  key() { return LS + 'trial.' + (Trial.cfg.id || 'x'); },
  init() {
    if (!Trial.cfg) return; const now = Date.now(), st = Store.getJSON(Trial.key()) || {};
    if (!(st.first > 0)) st.first = now;
    if (st.last > 0 && now < st.last - 600000) Trial.expired = true;          // Systemuhr wurde zurückgestellt
    st.last = Math.max(+st.last || 0, now); Store.setJSON(Trial.key(), st); Trial.first = st.first; Trial.check();
  },
  end() { const c = Trial.cfg; let e = Trial.first + (+c.hours || 24) * 3600000; if (c.until > 0) e = Math.min(e, c.until); return e; },
  left() { return Math.max(0, Trial.end() - Date.now()); },
  leftText() { const m = Math.ceil(Trial.left() / 60000); return Math.floor(m / 60) + ':' + U.pad(m % 60, 2, '0'); },
  check() { if (Trial.cfg && !Trial.expired && Date.now() >= Trial.end()) Trial.expired = true; return Trial.expired; },
  // Wird regelmässig aus Engine.tick aufgerufen.
  beat() {
    if (!Trial.cfg || Trial.locked) return; const st = Store.getJSON(Trial.key()) || { first: Trial.first };
    st.last = Math.max(+st.last || 0, Date.now()); Store.setJSON(Trial.key(), st);
    if (Trial.check()) Trial.lock();
  },
  // Sperrt das Spiel dauerhaft (Spielstand wird vorher gesichert).
  lock() {
    Trial.locked = true; Trial.expired = true;
    if (G && World.active) Save.write();
    Engine.reset(); G = null; Sound.stopSong(); Sound.wantId = '';
    UI.push({
      draw() {
        Gfx.clear(0); if (DB.sprites.s_logo) Gfx.spr('s_logo', 80 - (DB.sprites.s_logo.w >> 1), 6);
        Gfx.box(4, 44, 152, 96); Gfx.textC('TESTVERSION', 80, 54); Gfx.textC('ABGELAUFEN', 80, 64);
        ['Die Testzeit ist', 'vorbei. Danke', 'fürs Testen!', '', 'Dein Spielstand', 'bleibt erhalten.'].forEach((l, i) => Gfx.textC(l, 80, 80 + i * 9, 2));
      }
    });
  }
};

const Title = {
  async run() {
    const songs = DB.meta.songs || {}; Sound.playSong(songs.title);
    let phase = 0; const mon = Data.hasMon(DB.meta.titleMonster) ? Data.mon(DB.meta.titleMonster) : DB.monsters[0];
    const bg = UI.push({
      draw() {
        Gfx.clear(0);
        if (DB.sprites.s_logo) Gfx.spr('s_logo', 80 - (DB.sprites.s_logo.w >> 1), 4); else Gfx.textC((DB.meta.title || 'ANIMORA').toUpperCase(), 80, 16);
        if (DB.meta.subtitle) Gfx.textC('- ' + String(DB.meta.subtitle).toUpperCase() + ' -', 80, (DB.sprites.s_logo ? 4 + DB.sprites.s_logo.h : 26) + 2, 2);      // Untertitel, z.B. MORGENROT
        if (mon) { const c = Gfx.mon(mon.sprites.front); Gfx.drawC(c, 80 - (Gfx.dw(c) >> 1), (phase ? 80 : 92) - Gfx.dh(c) + (((Engine.ticks >> 5) & 1) ? 1 : 0)); }
        Gfx.rect(0, 94, 160, 1, 3); Gfx.rect(0, 96, 160, 1, 1);
        if (phase === 0) { if ((Engine.ticks >> 5) & 1) Gfx.textC('- A DRÜCKEN -', 80, 108); Gfx.textC(Trial.active() ? 'TESTVERSION ' + Trial.leftText() : 'v' + LM_VERSION + (LM_hasEditor() ? '  F2:EDITOR' : ''), 80, 132, 2); }
        if (Project.source === 'working' && phase === 0) Gfx.textC('(ARBEITSKOPIE)', 80, 120, 2);
      }
    });
    await wait(10);
    for (;;) { await frame(); if (Input.hit('a') || Input.hit('start')) break; }
    Sound.sfx('confirm'); phase = 1; let sel = 0;
    for (;;) {
      const has = Save.exists(), old = !has && !Trial.active() && Save.legacy(), items = (has ? ['FORTSETZEN'] : []).concat(old ? ['ALTER SPIELSTAND'] : [], ['NEUES SPIEL', 'SPIELSTAND', 'OPTIONEN'], LM_hasEditor() && !Trial.active() ? ['EDITOR'] : []);
      const mh = items.length * 10 + 12;
      const r = await UI.menu({ x: 24, y: SCREEN_H - mh, w: 112, h: mh, pitch: 10, rows: items.length, items: items, sel: Math.min(sel, items.length - 1), cancel: false });
      sel = r; const c = items[r];
      if (c === 'FORTSETZEN') {
        let s = null; try { s = Save.read(); } catch (e) { await UI.say('Der Spielstand ist beschädigt: ' + e.message); continue; }
        if (!s) { await UI.say('Kein Spielstand gefunden.'); continue; }
        await UI.fadeOut(); UI.pop(bg); Engine.startGame(s); await wait(4); await UI.fadeIn(); return;
      }
      if (c === 'NEUES SPIEL') {
        if (has && !(await UI.ask('Es gibt bereits einen Spielstand. Trotzdem ein neues Spiel beginnen?', true))) continue;
        await UI.fadeOut(); UI.pop(bg); await Title.newGame(); return;
      }
      if (c === 'OPTIONEN') { await Menus.options(); continue; }
      if (c === 'ALTER SPIELSTAND') {
        if (await UI.ask('Es gibt einen Spielstand aus einer älteren Version. Die Welt wurde seither umgebaut: Team, Animora-Speicher, Beutel, Geld und Lexikon werden übernommen, die Reise beginnt im Startdorf neu. Übernehmen?')) {
          if (Save.adoptLegacy()) { await UI.fadeOut(); UI.pop(bg); const m = DB.meta; const home = Data.map('welpenhain') ? ['welpenhain', 4, 11] : [m.startMap, m.startX, m.startY]; G.map = home[0]; G.x = home[1]; G.y = home[2]; G.dir = 'down'; Engine.startGame(G); Save.write(); await wait(8); await UI.fadeIn(); await UI.say('Willkommen zurück, {PLAYER}! Dein Team ist wohlauf. Die Welt hat sich verändert: Route 1 beginnt jetzt im Osten des Dorfes.'); return; }
        }
        UI.tbHide(); continue;
      }
      if (c === 'EDITOR') { Engine.toggleEditor(); await frame(); continue; }     // Spiel pausiert, solange der Editor offen ist
      const o = ['EXPORTIEREN', 'IMPORTIEREN', 'LÖSCHEN', 'ZURÜCK'], k = await UI.menu({ x: 40, y: 48, w: 112, items: o });
      if (k === 0) { if (!has) await UI.say('Es gibt keinen Spielstand.'); else { try { Project.download(Project.fileBase() + '.spielstand.json', JSON.stringify(Save.read()), 'application/json'); await UI.say('Der Spielstand wurde als Datei exportiert.'); } catch (e) { await UI.say('Export fehlgeschlagen: ' + e.message); } } }
      else if (k === 1) {
        await UI.say('Wähle im Dateidialog eine Spielstand-Datei aus.', { keep: true, wait: false });
        const f = await Save.pickFile('.json'); UI.tbHide();
        if (f) { try { Save.importText(f.text); Sound.sfx('save'); await UI.say('Der Spielstand wurde importiert.'); } catch (e) { await UI.say('Import fehlgeschlagen: ' + e.message); } }
      } else if (k === 2) { if (has && await UI.ask('Spielstand wirklich unwiderruflich löschen?', true)) { Save.del(); await UI.say('Der Spielstand wurde gelöscht.'); } }
    }
  },
  // Neues Spiel: Begrüssung, Namenseingabe, Start im Schlafzimmer.
  async newGame() {
    G = Game.fresh(); const m = DB.meta;
    let prof = true;
    const bg = UI.push({ draw() { Gfx.clear(0); if (prof && DB.sprites.tr_prof) Gfx.spr('tr_prof', 60, 28); else if (!prof) { Gfx.textC('SCHWIERIGKEIT', 80, 12); Gfx.rect(28, 22, 104, 1, 3); } } });
    await wait(4); await UI.fadeIn();
    if (m.intro) await UI.say(m.intro);
    for (;;) {
      await UI.say('Verrate mir bitte deinen Namen!');
      G.name = await UI.nameEntry({ title: 'DEIN NAME?', max: 8, def: m.defaultName });
      if (await UI.ask('Du heisst also ' + G.name + '?')) break;
    }
    if (m.defaultRival) {
      if (await UI.ask('Dein Rivale heisst ' + m.defaultRival + '. Möchtest du ihm einen anderen Namen geben?', true)) G.rival = await UI.nameEntry({ title: 'NAME DES RIVALEN?', max: 8, def: m.defaultRival });
      else G.rival = m.defaultRival;
    }
    const ds = m.difficulties || [];
    if (ds.length > 1) for (;;) {     // Schwierigkeitsstufe wählen (später in den OPTIONEN änderbar)
      prof = false;
      const i = await UI.choice('Wie schwer soll dein Abenteuer sein?', ds.map(d => d.name), false, G.diff);
      G.diff = Math.max(0, i); prof = true;
      if (await UI.ask(ds[G.diff].name + ': ' + (ds[G.diff].desc || '') + ' Passt das?')) break;
    }
    await UI.say(m.outro || '{PLAYER}! Dein grosses Abenteuer beginnt jetzt!');
    await UI.fadeOut(); UI.pop(bg);
    Engine.startGame(G); await wait(8); await UI.fadeIn();
    World.run(() => World.autoEvents());
  }
};

const Engine = {
  ticks: 0, waiters: [], editorOpen: false, manual: false, acc: 0, last: 0, gen: 0,
  boot() {
    Shell.init(); Project.boot(); Gfx.init(Shell.canvas); Gfx.loadHD(); Input.init();
    if (Project.error) { const d = document.createElement('div'); d.style.cssText = 'position:fixed;left:8px;right:8px;top:8px;background:#7a1f2b;color:#fff;padding:10px;border-radius:6px;font:14px system-ui;z-index:99'; d.textContent = Project.error; document.body.appendChild(d); }
    window.addEventListener('error', e => console.error('Leinenmeister:', e.message));
    requestAnimationFrame(Engine.raf);
    if (Trial.active() || !LM_hasEditor()) {       // reine Spieldatei und Testversion: kein Editor-Knopf, kein Hinweis auf F2
      const b = document.getElementById('lm-btn-editor'), k = document.getElementById('lm-keys'); if (b) b.remove(); if (k) k.textContent = k.textContent.replace(' · F2: Editor', '');
    }
    if (Trial.active()) { Trial.init(); if (Trial.expired) { Trial.lock(); return; } }       // Testversion: Ablauf prüfen
    Engine.toTitle();
    // Editor-Datei: startet direkt im Editor (window.LM_START) bzw. mit #editor in der Adresse; mit #spiel startet auch sie im Spiel.
    const adr = location.hash + location.search;
    if (LM_hasEditor() && !Trial.active() && !/(^|[#?&])spiel\b/i.test(adr) && (window.LM_START === 'editor' || /(^|[#?&])editor\b/i.test(adr))) Engine.toggleEditor();
  },
  raf(ts) {
    requestAnimationFrame(Engine.raf);
    if (Engine.manual || Engine.editorOpen) { Engine.last = ts; return; }
    let dt = ts - (Engine.last || ts); Engine.last = ts; if (dt > 100) dt = 100;
    Engine.acc += dt; if (Engine.acc < 16) return;                 // höchstens 60 Ticks pro Sekunde
    Engine.acc = U.clamp(Engine.acc - 16.667, 0, 16.667);
    Engine.tick();
  },
  // Ein Spieltick: Eingaben einlesen, wartende Abläufe fortsetzen, Welt aktualisieren, zeichnen.
  tick() {
    Engine.ticks++; Input.poll();
    if (Trial.cfg && Engine.ticks % 600 === 0) Trial.beat();        // Testversion: etwa alle 10 Sekunden die Restzeit prüfen
    if (Trial.locked) Engine.waiters = [];
    const w = Engine.waiters; Engine.waiters = []; for (const r of w) r();
    try {
      if (World.active && G && !Battle.active) World.update();
      Engine.draw();
    } catch (e) { console.error('Leinenmeister: Fehler im Spieltick', e); }
  },
  draw() {
    if (Battle.active) Battle.draw(); else if (World.active && G) World.draw(); else Gfx.clear(0);
    UI.draw(); Gfx.present();
  },
  // Bricht alle laufenden Abläufe ab (wartende async-Funktionen werden nie fortgesetzt).
  reset() { Engine.waiters = []; Engine.gen++; UI.reset(); UI.tb.lines = ['', '']; World.active = false; World.lock = 0; Battle.active = false; Battle.v = null; Input.clear(); },
  toTitle() { Engine.reset(); Game.testMode = false; G = null; Title.run(); },
  startGame(state) { G = state; World.start(); },
  toggleEditor() { if (!LM_hasEditor() || Trial.active()) return; if (Engine.editorOpen) Editor.close(); else Editor.open(); },
  // Nach Änderungen im Editor: Caches verwerfen und sauber neu starten.
  reloadData() { Data.reindex(); Gfx.invalidate(); Gfx.loadHD(); Sound.invalidate(); World.dirtyTiles(); },
  // Testspiel aus dem Editor. o: {map, x, y} (optional; sonst Spielstart). Eigener Speicherplatz, Testteam.
  startTest(o) {
    Engine.reloadData(); Engine.reset(); Game.testMode = true; G = Game.fresh();
    if (o && o.map && Data.map(o.map)) {
      G.map = o.map; G.x = o.x | 0; G.y = o.y | 0;
      if (DB.meta.dexFlag) G.flags[DB.meta.dexFlag] = true;
      const team = (DB.meta.testTeam && DB.meta.testTeam.length ? DB.meta.testTeam : DB.monsters.slice(0, 1).map(s => ({ species: s.id, level: 12 })));
      for (const t of team) if (Data.hasMon(t.species)) Mon.give(Mon.create(t.species, t.level || 10));
      const leash = DB.items.find(i => i.cat === 'leash'), heal = DB.items.find(i => i.cat === 'heal');
      if (leash) Bag.add(leash.id, 10); if (heal) Bag.add(heal.id, 5);
    }
    World.start(); Gfx.fade = 0;
    if (!(o && o.map)) World.run(() => World.autoEvents());
  }
};

// Testschnittstelle für automatisierte Tests (Playwright o.ä.) und zum Debuggen in der Konsole.
const LMDebug = {
  _chan: null, _q: [],
  yield() { // Makrotask-Pause, damit alle Promise-Fortsetzungen laufen
    if (!LMDebug._chan) { LMDebug._chan = new MessageChannel(); LMDebug._chan.port1.onmessage = () => { const r = LMDebug._q.shift(); if (r) r(); }; }
    return new Promise(res => { LMDebug._q.push(res); LMDebug._chan.port2.postMessage(0); });
  },
  // Führt n Ticks so schnell wie möglich aus (Engine.manual sollte true sein).
  async ff(n) { for (let i = 0; i < n; i++) { Engine.tick(); await LMDebug.yield(); } },
  // Drückt eine Taste für einen Tick und spult danach n Ticks vor.
  async press(k, n) { Input.pend[k] = true; await LMDebug.ff(n == null ? 2 : n); },
  // Tickt, bis cond() wahr ist (max. Ticks); drückt dabei optional wiederholt eine Taste.
  async until(cond, max, key) { for (let i = 0; i < (max || 2000); i++) { if (cond()) return true; if (key && i % 4 === 0) Input.pend[key] = true; Engine.tick(); await LMDebug.yield(); } return !!cond(); },
  // Läuft Schritt für Schritt (U/D/L/R); bricht ab, sobald ein Script startet.
  async walk(path) {
    const M = { U: 'up', D: 'down', L: 'left', R: 'right' };
    for (const c of path) {
      const d = M[c]; if (!d) continue; if (World.lock) return false;
      World.p.dir = d; World.p.walked = true; Input.set(d, true); await LMDebug.ff(1); Input.set(d, false);
      await LMDebug.until(() => !World.p.moving, 80);
    }
    return true;
  },
  screenText() { return UI.tb.lines.join(' | '); }
};

