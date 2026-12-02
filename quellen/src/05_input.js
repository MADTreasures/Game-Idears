
// ===== [05] EINGABE & SHELL ==================================================
// Shell: erzeugt das HTML-Gerüst (Bildschirm, schlichte Touch-Tasten, Hinweisleiste) und das CSS.
// Bewusst ohne Geräte-Optik: Steuerung per Tastatur oder über einfache Bildschirmtasten.
const LM_CSS = `
html,body{margin:0;height:100%;background:#15171c;overflow:hidden;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
#lm-root{position:fixed;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;background:#15171c;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
#lm-screen{display:block;image-rendering:pixelated;image-rendering:crisp-edges;background:#081820;box-shadow:0 0 0 2px #2c313c}
#lm-hint{color:#7d8698;font-size:12px;display:flex;gap:10px;align-items:center;flex-wrap:wrap;justify-content:center;padding:0 8px;text-align:center}
#lm-hint button{background:#2b303b;color:#c9d1e0;border:1px solid #454c5c;border-radius:6px;padding:4px 10px;font-size:12px;cursor:pointer}
#lm-hint button:hover{background:#3b4252}
#lm-touch{display:none}
#lm-root.touch #lm-touch{display:flex;width:100%;max-width:520px;justify-content:space-between;align-items:flex-end;padding:0 16px;box-sizing:border-box}
#lm-root.touch #lm-keys{display:none}
#lm-pad{display:grid;grid-template-columns:repeat(3,54px);grid-template-rows:repeat(3,54px);gap:4px}
#lm-act{display:grid;grid-template-columns:repeat(2,64px);grid-template-rows:64px 40px;gap:8px}
.lm-b{display:flex;align-items:center;justify-content:center;background:#2b303b;color:#d5dbe8;border:1px solid #454c5c;border-radius:10px;font-size:20px;font-weight:600}
.lm-b.on{background:#4f5a70}
#lm-pad .u{grid-column:2;grid-row:1} #lm-pad .l{grid-column:1;grid-row:2} #lm-pad .r{grid-column:3;grid-row:2} #lm-pad .d{grid-column:2;grid-row:3}
#lm-act .m{grid-column:1 / span 2;grid-row:2;font-size:14px}
@media (orientation:landscape){
 #lm-root.touch #lm-touch{position:absolute;left:0;right:0;bottom:44px;max-width:none;pointer-events:none;padding:0 14px}
 #lm-root.touch #lm-pad,#lm-root.touch #lm-act{pointer-events:auto}
 #lm-root.touch #lm-hint{position:absolute;bottom:6px;left:0;right:0}
}
`;

const Shell = {
  root: null, canvas: null, wantK: 1,
  init() {
    const st = document.createElement('style'); st.textContent = LM_CSS; document.head.appendChild(st);
    const root = Shell.root = document.createElement('div'); root.id = 'lm-root';
    const b = (k, cls, label) => '<div class="lm-b ' + cls + '" data-k="' + k + '">' + label + '</div>';
    root.innerHTML = '<canvas id="lm-screen" width="' + SCREEN_W + '" height="' + SCREEN_H + '"></canvas>' +
      '<div id="lm-touch"><div id="lm-pad">' + b('up', 'u', '▲') + b('left', 'l', '◀') + b('right', 'r', '▶') + b('down', 'd', '▼') + '</div>' +
      '<div id="lm-act">' + b('b', 'b', 'B') + b('a', 'a', 'A') + b('start', 'm', 'Menü') + '</div></div>' +
      '<div id="lm-hint"><span id="lm-keys">Pfeile/WASD: Bewegen · Z/Enter: A · X/Esc: B · M: Menü · F2: Editor</span>' +
      '<button id="lm-btn-touch" type="button">Touch-Tasten</button><button id="lm-btn-editor" type="button">Editor (F2)</button></div>';
    document.body.appendChild(root);
    Shell.canvas = root.querySelector('#lm-screen');
    root.querySelector('#lm-btn-touch').addEventListener('click', () => { Opt.touch = root.classList.contains('touch') ? 'off' : 'on'; saveOpt(); Shell.applyTouch(); });
    root.querySelector('#lm-btn-editor').addEventListener('click', () => Engine.toggleEditor());
    window.addEventListener('resize', Shell.layout);
    Shell.applyTouch();
  },
  applyTouch() {
    const coarse = window.matchMedia && window.matchMedia('(pointer:coarse)').matches;
    Shell.root.classList.toggle('touch', Opt.touch === 'on' || (Opt.touch === 'auto' && coarse));
    Shell.layout();
  },
  // Skaliert den Bildschirm ganzzahlig (pixelgenau) in den verfügbaren Platz.
  layout() {
    const touch = Shell.root.classList.contains('touch'), W = window.innerWidth, H = window.innerHeight, land = W > H;
    let aw = W - 16, ah = H - 56;
    if (touch) { if (land) { aw -= 400; ah = H - 44; } else ah -= 200; }
    let s = Math.min(aw / SCREEN_W, ah / SCREEN_H);
    s = s >= 1 ? Math.floor(s) : Math.max(0.5, s);
    Shell.canvas.style.width = Math.round(SCREEN_W * s) + 'px'; Shell.canvas.style.height = Math.round(SCREEN_H * s) + 'px';
    // interne Auflösung: so viele Bildpunkte, wie die Anzeige wirklich hat (höchstens 4 je Game-Boy-Pixel) – damit die
    // farbigen Animora-Bilder (4-fache Auflösung) scharf sind; im KLASSISCH-Modus genügt 1.
    Shell.wantK = Opt.hd === false ? 1 : Math.max(1, Math.min(4, Math.round(s * (window.devicePixelRatio || 1))));
    if (typeof Gfx !== 'undefined' && Gfx.cv) Gfx.setScale(Shell.wantK);
  }
};

const Input = {
  down: {}, hits: {}, pend: {}, hold: {}, dirStack: [],
  KEYS: {
    ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
    KeyZ: 'a', KeyY: 'a', Enter: 'a', Space: 'a', KeyX: 'b', Escape: 'b', Backspace: 'b', KeyM: 'start'
  },
  init() {
    window.addEventListener('keydown', e => {
      Sound.unlock();
      if (e.code === 'F2') { e.preventDefault(); Engine.toggleEditor(); return; }
      if (Engine.editorOpen || Input.typing(e)) return;
      const k = Input.KEYS[e.code]; if (!k) return;
      e.preventDefault(); if (!e.repeat) Input.set(k, true);
    });
    window.addEventListener('keyup', e => { const k = Input.KEYS[e.code]; if (k) Input.set(k, false); });
    window.addEventListener('blur', () => Input.releaseAll());
    // --- Touch: vier Richtungstasten (Finger darf zwischen ihnen gleiten) und A / B / Menü ---
    const pad = document.getElementById('lm-pad');
    let cur = null;
    const mark = (k, on) => { const el = pad.querySelector('[data-k="' + k + '"]'); if (el) el.classList.toggle('on', on); };
    const setDir = d => { if (d === cur) return; if (cur) { Input.set(cur, false); mark(cur, false); } cur = d; if (d) { Input.set(d, true); mark(d, true); } };
    const dirAt = e => { const el = document.elementFromPoint(e.clientX, e.clientY), k = el && el.getAttribute ? el.getAttribute('data-k') : null; return DIRS[k] ? k : null; };
    pad.addEventListener('pointerdown', e => { e.preventDefault(); Sound.unlock(); try { pad.setPointerCapture(e.pointerId); } catch (x) { /* egal */ } setDir(dirAt(e)); });
    pad.addEventListener('pointermove', e => { if (cur === null && !e.buttons) return; const d = dirAt(e); if (d) setDir(d); });
    const padUp = e => { e.preventDefault(); setDir(null); };
    pad.addEventListener('pointerup', padUp); pad.addEventListener('pointercancel', padUp);
    document.querySelectorAll('#lm-act .lm-b').forEach(b => {
      const k = b.getAttribute('data-k');
      b.addEventListener('pointerdown', e => { e.preventDefault(); Sound.unlock(); Input.set(k, true); b.classList.add('on'); });
      const up = e => { e.preventDefault(); Input.set(k, false); b.classList.remove('on'); };
      b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('pointerleave', up);
    });
    document.addEventListener('pointerdown', () => Sound.unlock(), { passive: true });
    document.addEventListener('contextmenu', e => { if (!Engine.editorOpen) e.preventDefault(); });
  },
  typing(e) { const t = e.target && e.target.tagName; return t === 'INPUT' || t === 'TEXTAREA' || t === 'SELECT'; },
  set(k, on) {
    if (on && !Input.down[k]) Input.pend[k] = true;
    Input.down[k] = on;
    if (DIRS[k]) { Input.dirStack = Input.dirStack.filter(d => d !== k); if (on) Input.dirStack.push(k); }
  },
  releaseAll() { Input.down = {}; Input.dirStack = []; },
  // Einmal pro Tick: wandelt gesammelte Tastendrücke in "hits" (Flanken) um.
  poll() {
    Input.hits = Input.pend; Input.pend = {};
    for (const k of ['up', 'down', 'left', 'right', 'a', 'b', 'start']) Input.hold[k] = Input.down[k] ? (Input.hold[k] || 0) + 1 : 0;
  },
  hit(k) { return !!Input.hits[k]; },
  held(k) { return !!Input.down[k]; },
  rep(k) { return !!Input.hits[k] || (Input.hold[k] > 16 && Input.hold[k] % 5 === 0); }, // Tastenwiederholung für Menüs
  dir() { // zuletzt gedrückte Richtung (auch kurze Antipper zählen)
    if (Input.dirStack.length) return Input.dirStack[Input.dirStack.length - 1];
    for (const d of DIR_LIST) if (Input.hits[d]) return d;
    return null;
  },
  clear() { Input.hits = {}; Input.pend = {}; }
};

// ===== [06] SPIELSTAND =======================================================
let G = null;   // aktueller Spielzustand (wird gespeichert) – Aufbau siehe Kopfkommentar

// Migrationen des Spielstandformats: SAVE_MIGRATIONS[v] hebt einen Stand von v auf v+1.
const SAVE_MIGRATIONS = {};

const Game = {
  testMode: false,   // true, wenn aus dem Editor heraus getestet wird (eigener Speicherplatz)
  fresh() {
    const m = DB.meta;
    return {
      format: 'leinenmeister-save', version: SAVE_VERSION, projectId: m.id, name: m.defaultName, rival: m.defaultRival,
      map: m.startMap, x: m.startX, y: m.startY, dir: m.startDir || 'down', money: m.startMoney | 0, time: 0, steps: 0,
      party: [], storage: [], bag: {}, seen: {}, caught: {}, flags: {}, vars: {}, defeated: {}, badges: [], quests: {},
      respawn: { map: m.startMap, x: m.startX, y: m.startY, dir: m.startDir || 'down' }, npcState: {}, tiles: {}, uid: 1,
      diff: Math.min(1, (m.difficulties || []).length - 1),     // Schwierigkeitsstufe (Index in DB.meta.difficulties)
      bike: false                                               // sitzt auf dem Velo (wirkt nur im Freien)
    };
  },
  flag(k) { return !!G.flags[k]; },
  setFlag(k, v) { if (v === false) delete G.flags[k]; else G.flags[k] = true; },
  getVar(k) { return +G.vars[k] || 0; },
  setVar(k, v) { G.vars[k] = +v || 0; },
  addMoney(n) { G.money = U.clamp(G.money + (n | 0), 0, 999999); },
  // Aktuelle Schwierigkeitsstufe (Objekt aus DB.meta.difficulties).
  diff() { const l = DB.meta.difficulties || []; return l[G ? G.diff | 0 : 1] || l[1] || l[0] || {}; },
  timeStr() { const s = Math.floor(G.time), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return U.pad(h, 2, '0') + ':' + U.pad(m, 2, '0'); },
  seenCount() { return Object.keys(G.seen).filter(id => Data.hasMon(id)).length; },
  caughtCount() { return Object.keys(G.caught).filter(id => Data.hasMon(id)).length; }
};

const Save = {
  key() { return LS + 'save.' + DB.meta.id + (Game.testMode ? '.test' : ''); },
  exists() { return !!Store.get(Save.key()); },
  // Spielstände der Versionen 1.0.x (alte Welt, alte Projekt-ID) lassen sich nicht 1:1 laden. Sie können aber ÜBERNOMMEN werden:
  // Team, Monsterspeicher, Beutel, Geld und Lexikon bleiben erhalten, die Geschichte beginnt in der neuen Welt im Startdorf.
  legacyKeys: ['leinenmeister'],
  legacy() { for (const id of Save.legacyKeys) { if (id === DB.meta.id) continue; try { const s = JSON.parse(Store.get(LS + 'save.' + id) || 'null'); if (s && s.format === 'leinenmeister-save' && Array.isArray(s.party)) return s; } catch (e) { /* unlesbar */ } } return null; },
  adoptLegacy() {
    const o = Save.legacy(); if (!o) return false; const f = Game.fresh();
    for (const k of ['name', 'rival', 'money', 'time', 'steps', 'party', 'storage', 'bag', 'seen', 'caught']) if (o[k] != null && typeof o[k] === typeof f[k]) f[k] = o[k];
    G = Save.sanitize(f);
    for (const k of Object.keys(G.seen)) if (!Data.hasMon(k)) delete G.seen[k]; for (const k of Object.keys(G.caught)) if (!Data.hasMon(k)) delete G.caught[k];
    if (G.party.length) {       // wer schon ein Team hat, muss den Starter nicht noch einmal wählen
      const all = G.party.concat(G.storage).map(m => m.species), line = [['glutwelp', 'lohwolf', 'vulkanis'], ['quappel', 'lurchon', 'hydrax'], ['sprossel', 'rankhorn', 'waldkron']];
      G.flags.has_starter = G.flags.has_dex = G.flags.rival_left = true; G.vars.starter = Math.max(1, line.findIndex(l => l.some(s => all.includes(s))) + 1);
      G.party.forEach(m => { m.hp = Mon.maxHp(m); m.status = ''; });
    }
    return true;
  },
  write() { if (World.map) { G.map = World.mapId; G.x = World.p.x; G.y = World.p.y; G.dir = World.p.dir; } return Store.set(Save.key(), JSON.stringify(G)); },
  read() { const s = Store.getJSON(Save.key()); return s ? Save.prepare(s) : null; },
  del() { Store.del(Save.key()); },
  prepare(s) {
    if (!s || s.format !== 'leinenmeister-save') throw new Error('Kein Animora-Spielstand.');
    if ((s.version | 0) > SAVE_VERSION) throw new Error('Der Spielstand stammt aus einer neueren Version.');
    return Save.sanitize(Save.migrate(s));
  },
  migrate(s) { if (!s.version) s.version = 1; while (s.version < SAVE_VERSION && SAVE_MIGRATIONS[s.version]) { SAVE_MIGRATIONS[s.version](s); s.version++; } return s; },
  // Macht einen Spielstand robust gegen inzwischen geänderte Projektdaten.
  sanitize(s) {
    const f = Game.fresh();
    for (const k in f) if (s[k] == null || typeof s[k] !== typeof f[k]) s[k] = f[k];
    const okMon = m => m && Data.hasMon(m.species) && Array.isArray(m.moves);
    s.party = s.party.filter(okMon).slice(0, PARTY_MAX); s.storage = s.storage.filter(okMon);
    for (const m of s.party.concat(s.storage)) { m.moves = m.moves.filter(mv => mv && Data.idx.moves[mv.id]).slice(0, 4); m.iv = m.iv || { hp: 8, atk: 8, def: 8, spc: 8, spd: 8 }; m.level = U.clamp(m.level | 0, 1, MAX_LEVEL); }
    for (const id of Object.keys(s.bag)) if (!Data.idx.items[id] || !(s.bag[id] > 0)) delete s.bag[id];
    s.badges = s.badges.filter(id => Data.gym(id));
    const map = Data.map(s.map);
    if (!map || s.x < 0 || s.y < 0 || s.x >= map.w || s.y >= map.h) { s.map = f.map; s.x = f.x; s.y = f.y; s.dir = f.dir; }
    if (!Data.map(s.respawn.map)) s.respawn = f.respawn;
    return s;
  },
  exportFile() { Save.write(); Project.download(Project.fileBase() + '.spielstand.json', JSON.stringify(G), 'application/json'); },
  importText(text) { const s = Save.prepare(JSON.parse(text)); Store.set(Save.key(), JSON.stringify(s)); return s; },
  // Öffnet einen Dateidialog und liefert den Dateitext (oder null bei Abbruch).
  pickFile(accept) {
    return new Promise(res => {
      const inp = document.createElement('input'); inp.type = 'file'; inp.accept = accept || '.json'; inp.style.display = 'none';
      let done = false; const fin = v => { if (!done) { done = true; inp.remove(); res(v); } };
      inp.addEventListener('change', () => { const f = inp.files && inp.files[0]; if (!f) return fin(null); const r = new FileReader(); r.onload = () => fin({ name: f.name, text: String(r.result), file: f }); r.onerror = () => fin(null); r.readAsText(f); });
      inp.addEventListener('cancel', () => fin(null));
      document.body.appendChild(inp); inp.click();
      Save._pickCancel = () => fin(null);
    });
  }
};

// ===== [07] MONSTER & INVENTAR ===============================================
const Mon = {
  // Erzeugt eine Monster-Instanz der Art speciesId auf dem angegebenen Level.
  create(speciesId, level, opts) {
    opts = opts || {}; const sp = Data.mon(speciesId); level = U.clamp(level | 0, 1, MAX_LEVEL);
    const m = {
      uid: (G ? G.uid++ : 0), species: speciesId, nick: '', level: level, exp: Mon.expFor(sp, level), hp: 1, status: '', sleep: 0,
      iv: { hp: U.randInt(0, 15), atk: U.randInt(0, 15), def: U.randInt(0, 15), spc: U.randInt(0, 15), spd: U.randInt(0, 15) }, moves: [], ot: G ? G.name : ''
    };
    let ids = opts.moves && opts.moves.length ? opts.moves.slice(0, 4) : Mon.defaultMoves(sp, level);
    m.moves = ids.map(id => ({ id: id, pp: Data.move(id).pp }));
    m.hp = Mon.maxHp(m);
    return m;
  },
  // Die (bis zu) vier zuletzt erlernbaren Attacken bis zum Level.
  defaultMoves(sp, level) {
    const ids = [];
    for (const l of sp.learnset.slice().sort((a, b) => a.level - b.level)) if (l.level <= level && Data.idx.moves[l.move] && !ids.includes(l.move)) ids.push(l.move);
    const out = ids.slice(-4);
    if (!out.length && DB.moves[0]) out.push(DB.moves[0].id);
    return out;
  },
  sp(m) { return Data.mon(m.species); },
  // Beschädigte Form (Monster.hurt): solange die LP unter dem Maximum liegen, gelten andere Typen und Bilder
  // (z.B. FLASCHI: Plastik -> bekommt einen Riss -> Wasser). Vollständig geheilt ist es wieder die Grundform.
  hurtForm(m) { const h = Mon.sp(m).hurt; return h && h.types && h.types.length && m.hp > 0 && m.hp < Mon.maxHp(m) ? h : null; },
  types(m) { const h = Mon.hurtForm(m); return h ? h.types : Mon.sp(m).types; },
  // Attacken bestimmter Typen (hurt.lock) gehen nur in der beschädigten Form.
  moveLocked(m, move) { const h = Mon.sp(m).hurt; return !!(h && h.lock && move && h.lock.includes(move.type) && !Mon.hurtForm(m)); },
  frontKey(m) { const h = Mon.hurtForm(m), sp = Mon.sp(m).sprites; return h && DB.sprites[h.front] ? h.front : sp.front; },
  backKey(m) { const h = Mon.hurtForm(m), sp = Mon.sp(m).sprites; return h && DB.sprites[h.back] ? h.back : sp.back; },
  // Leerlauf-Bewegung und Dauer-Effekt einer Art: eigene Angabe, sonst die des ersten Typs, der eine hat.
  idleOf(sp) { if (sp.idle) return sp.idle; for (const t of sp.types || []) { const d = Data.type(t); if (d && d.idle) return d.idle; } return 'breathe'; },
  fxOf(sp) { if (sp.fx) return sp.fx === 'none' ? '' : sp.fx; for (const t of sp.types || []) { const d = Data.type(t); if (d && d.fx) return d.fx; } return ''; },
  name(m) { return m.nick || Mon.sp(m).name; },
  stat(m, k) {
    const sp = Mon.sp(m), b = sp.base[k] | 0, iv = (m.iv && m.iv[k]) | 0, core = Math.floor((b * 2 + iv) * m.level / 100);
    return k === 'hp' ? core + m.level + 10 : core + 5;
  },
  maxHp(m) { return Mon.stat(m, 'hp'); },
  stats(m) { const o = {}; for (const k of STATS) o[k] = Mon.stat(m, k); return o; },
  expFor(sp, level) { return level <= 1 ? 0 : Math.floor((GROWTH[sp.growth] || 1) * level * level * level); },
  expToNext(m) { return m.level >= MAX_LEVEL ? 0 : Math.max(0, Mon.expFor(Mon.sp(m), m.level + 1) - m.exp); },
  expFrac(m) { if (m.level >= MAX_LEVEL) return 0; const sp = Mon.sp(m), a = Mon.expFor(sp, m.level), b = Mon.expFor(sp, m.level + 1); return U.clamp((m.exp - a) / Math.max(1, b - a), 0, 1); },
  alive(m) { return m && m.hp > 0; },
  firstAlive(party) { return party.findIndex(Mon.alive); },
  heal(m) { m.hp = Mon.maxHp(m); m.status = ''; m.sleep = 0; for (const mv of m.moves) mv.pp = Data.move(mv.id).pp; },
  healParty() { for (const m of G.party) Mon.heal(m); },
  // Fügt EP hinzu; liefert eine Liste der erreichten Level: [{level, before:{stats}, after:{stats}, learn:[moveIds]}]
  addExp(m, amount) {
    const ups = []; if (m.level >= MAX_LEVEL) return ups;
    m.exp += Math.max(0, amount | 0); const sp = Mon.sp(m);
    while (m.level < MAX_LEVEL && m.exp >= Mon.expFor(sp, m.level + 1)) {
      const before = Mon.stats(m); m.level++; const after = Mon.stats(m);
      m.hp = Math.min(after.hp, m.hp + (after.hp - before.hp));
      ups.push({ level: m.level, before: before, after: after, learn: Mon.learnsAt(sp, m.level).concat(Mon.teachAt(m)) });
    }
    return ups;
  },
  learnsAt(sp, level) { return sp.learnset.filter(l => l.level === level && Data.idx.moves[l.move]).map(l => l.move); },
  // Lehr-Gegenstand (Item.teachFor/teachMoves/teachEvery, z.B. Goldband): Das Monster trägt ihn (m.teach = {item, from, n}) und lernt
  // alle "teachEvery" Level nach dem Anlegen die nächste Attacke der Liste. Liefert die jetzt fälligen Attacken und zählt weiter.
  teachAt(m) {
    const t = m.teach, it = t && Data.idx.items[t.item] ? Data.item(t.item) : null; if (!it || it.teachFor !== m.species) return [];
    const list = it.teachMoves || [], ev = Math.max(1, it.teachEvery | 0 || 5), out = [];
    while (t.n < list.length && m.level >= t.from + ev * (t.n + 1)) { const id = list[t.n++]; if (Data.idx.moves[id] && !m.moves.some(x => x.id === id)) out.push(id); }
    return out;
  },
  // Level, auf dem die nächste Attacke des Lehr-Gegenstands kommt (0 = keine mehr)
  teachNext(m) { const t = m.teach, it = t && Data.idx.items[t.item] ? Data.item(t.item) : null; if (!it || t.n >= (it.teachMoves || []).length) return 0; return t.from + Math.max(1, it.teachEvery | 0 || 5) * (t.n + 1); },
  // Attacken, die ein Monster bei der Entwicklung zu "target" lernt: alles vom aktuellen Level, dazu die (höchstens zwei) jüngsten
  // Attacken, die nur die neue Form kennt und deren Level schon erreicht ist – so geht bei später Entwicklung nichts verloren.
  evoMoves(from, target, m) {
    const old = new Set(from.learnset.map(l => l.move)), own = target.learnset.filter(l => l.level <= m.level && !old.has(l.move) && Data.idx.moves[l.move]).slice(-2).map(l => l.move);
    return own.concat(Mon.learnsAt(target, m.level)).filter((id, i, a) => a.indexOf(id) === i && !m.moves.some(x => x.id === id));
  },
  knows(m, moveId) { return m.moves.some(mv => mv.id === moveId); },
  // Prüft, ob eine Entwicklung möglich ist. trig: {kind:'level'} oder {kind:'item', item}
  evolution(m, trig) {
    for (const e of Mon.sp(m).evolutions) {
      if (!Data.hasMon(e.to)) continue;
      if (trig.kind === 'level' && (e.kind || 'level') === 'level' && m.level >= (e.level | 0)) return e;
      if (trig.kind === 'item' && e.kind === 'item' && e.item === trig.item) return e;
    }
    return null;
  },
  evolve(m, to) { const ratio = m.hp / Mon.maxHp(m); m.species = to; m.hp = Math.max(m.hp > 0 ? 1 : 0, Math.round(Mon.maxHp(m) * ratio)); },
  // Registriert ein Monster im Lexikon.
  see(id) { if (Data.hasMon(id)) G.seen[id] = true; },
  own(id) { if (Data.hasMon(id)) { G.seen[id] = true; G.caught[id] = true; } },
  // Fügt ein Monster dem Team hinzu oder lagert es ein. Liefert 'party' oder 'storage'.
  give(m) { Mon.own(m.species); if (G.party.length < PARTY_MAX) { G.party.push(m); return 'party'; } G.storage.push(m); return 'storage'; }
};

const Bag = {
  count(id) { return G.bag[id] | 0; },
  has(id, n) { return Bag.count(id) >= (n || 1); },
  add(id, n) { if (!Data.idx.items[id]) return false; G.bag[id] = Math.min(99, Bag.count(id) + (n || 1)); return true; },
  remove(id, n) { n = n || 1; if (Bag.count(id) < n) return false; G.bag[id] -= n; if (G.bag[id] <= 0) delete G.bag[id]; return true; },
  // Liste der Gegenstände im Beutel, sortiert nach Reihenfolge in der Datenbank. filter: optionale Funktion(item)
  list(filter) { return DB.items.filter(it => Bag.count(it.id) > 0 && (!filter || filter(it))).map(it => ({ item: it, n: Bag.count(it.id) })); },
  // Kann der Gegenstand (prinzipiell) auf Monster angewendet werden?
  targetsMon(it) { return it.cat === 'heal' || it.cat === 'status' || it.cat === 'revive' || it.ivUp > 0 || !!it.teachFor || it.levelUp > 0; },
  // Wendet einen Heil-/Status-/Belebungsgegenstand an. Liefert {ok, msg}. Verbraucht den Gegenstand NICHT.
  useOnMon(it, m) {
    const name = Mon.name(m), max = Mon.maxHp(m);
    if (it.teachFor) {            // Lehr-Gegenstand: nur die passende Art kann ihn tragen
      const sp = Data.idx.monsters[it.teachFor] ? Data.mon(it.teachFor) : null, ev = Math.max(1, it.teachEvery | 0 || 5), n = (it.teachMoves || []).length;
      if (m.species !== it.teachFor) return { ok: false, msg: 'Das passt nur ' + (sp ? sp.name : '?') + '.' };
      if (m.teach && m.teach.item === it.id) return { ok: false, msg: name + ' trägt es bereits.' };
      m.teach = { item: it.id, from: Math.min(m.level, Math.max(1, MAX_LEVEL - ev * n)), n: 0 };
      return { ok: true, msg: name + ' bindet sich das ' + it.name + ' um! Alle ' + ev + ' Level lernt es nun eine neue Attacke.' };
    }
    if (it.cat === 'revive') {
      if (m.hp > 0) return { ok: false, msg: 'Das hätte keine Wirkung.' };
      m.hp = Math.max(1, Math.floor(max * (it.revive || 50) / 100)); m.status = ''; m.sleep = 0;
      return { ok: true, msg: name + ' ist wieder bei Kräften!' };
    }
    if (m.hp <= 0) return { ok: false, msg: 'Das hätte keine Wirkung.' };
    if (it.ivUp > 0) {            // Kraftfutter: hebt alle Anlagen (iv, 0..15) dauerhaft an
      m.iv = m.iv || {}; if (STATS.every(k => (m.iv[k] | 0) >= 15)) return { ok: false, msg: name + ' ist schon in Bestform.' };
      for (const k of STATS) m.iv[k] = Math.min(15, (m.iv[k] | 0) + (it.ivUp | 0)); m.hp += Mon.maxHp(m) - max;
      return { ok: true, msg: name + ' wirkt kräftiger! Alle Werte sind dauerhaft gestiegen.' };
    }
    let did = false, msg = '';
    if (it.ap > 0) { for (const mv of m.moves) { const full = Data.move(mv.id).pp; if (mv.pp < full) { mv.pp = Math.min(full, mv.pp + (it.ap | 0)); did = true; } } if (did) msg = name + ' kann seine Attacken wieder einsetzen!'; }      // AP auffüllen
    if (it.heal > 0 && m.hp < max) { const old = m.hp; m.hp = Math.min(max, m.hp + it.heal); msg = name + ' erhält ' + (m.hp - old) + ' LP zurück.'; did = true; }
    const cures = it.cures === 'all' ? Object.keys(STATUS) : (it.cures || []);
    if (m.status && cures.includes(m.status)) { msg = (msg ? msg + ' ' : '') + name + ' ist von ' + STATUS[m.status].name + ' geheilt.'; m.status = ''; m.sleep = 0; did = true; }
    return did ? { ok: true, msg: msg } : { ok: false, msg: 'Das hätte keine Wirkung.' };
  }
};
