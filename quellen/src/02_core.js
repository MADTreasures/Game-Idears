
// ===== [01] KERN: Konstanten & Hilfsfunktionen ===============================
const LM_VERSION = '1.5.0';
const DATA_VERSION = 1;      // Version des Projekt-Datenformats (DB.version)
const SAVE_VERSION = 1;      // Version des Spielstandformats (G.version)
const SCREEN_W = 160, SCREEN_H = 144, TILE = 16;
const DIRS = { down: { x: 0, y: 1 }, up: { x: 0, y: -1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 } };
const DIR_LIST = ['down', 'up', 'left', 'right'];
const OPP = { down: 'up', up: 'down', left: 'right', right: 'left' };
const DIR_LABEL = { down: 'unten', up: 'oben', left: 'links', right: 'rechts' };
const LS = 'leinenmeister.';
const TABLES = ['types', 'tiles', 'prefabs', 'charsets', 'moves', 'monsters', 'items', 'trainers', 'shops', 'gyms', 'quests', 'maps', 'songs', 'sfx'];
const STATS = ['hp', 'atk', 'def', 'spc', 'spd'];
const STAT_LABEL = { hp: 'LP', atk: 'ANGR', def: 'VERT', spc: 'SPEZ', spd: 'INIT' };
const STAT_NAME = { atk: 'Angriff', def: 'Verteidigung', spc: 'Spezial', spd: 'Initiative', acc: 'Genauigkeit', eva: 'Fluchtwert' };
const STATUS = {
  poison: { name: 'Gift', tag: 'GIF' }, burn: { name: 'Brand', tag: 'BRT' }, para: { name: 'Paralyse', tag: 'PAR' },
  sleep: { name: 'Schlaf', tag: 'SLF' }, freeze: { name: 'Frost', tag: 'EIS' },
  micro: { name: 'Mikroplastik', tag: 'MIK' },                // zerbröselt: verliert jede Runde 1/8 LP und nimmt 25 % mehr Schaden (Plastik, das nass wird)
  // Flüchtige Zustände (volatile): halten 3-5 Runden und enden spätestens mit dem Kampf.
  blind: { name: 'Geblendet', tag: 'BLD', volatile: true },   // Attacken treffen nur halb so oft
  fear: { name: 'Angst', tag: 'ANG', volatile: true },        // greift in 40 % der Fälle nicht an
  // turns = feste Dauer; once = wirkt bei jedem Monster nur einmal pro Kampf
  shake: { name: 'Zittern', tag: 'ZIT', volatile: true, turns: 3, once: true }   // kann drei Runden lang gar nicht angreifen
};
const ITEM_CATS = { leash: 'Hundeleine', heal: 'Heilung', status: 'Statusheilung', revive: 'Beleber', escape: 'Fluchtitem', key: 'Schlüsselitem', misc: 'Sonstiges' };
const TILE_KINDS = { '': 'Normal', grass: 'Hohes Gras', water: 'Wasser', ledge: 'Sprungkante', counter: 'Tresen', stairs: 'Treppe', ice: 'Eis (man rutscht weiter)' };
const EFFECT_KINDS = { status: 'Status zufügen', stat: 'Wert verändern', confuse: 'Verwirren', flinch: 'Zurückschrecken', heal: 'Selbstheilung (%)', drain: 'LP absaugen (%)', recoil: 'Rückstoss (%)', crit: 'Hohe Volltrefferquote', ohko: 'K.-o. mit einem Schlag (besiegt jeden Gegner)' };
const GROWTH = { fast: 0.8, medium: 1, slow: 1.25 };
// Dauer-Effekte um ein Monster im Kampf (Monster.fx bzw. Typ.fx): kleine Partikel, die es lebendiger wirken lassen.
const MON_FX = { '': 'nach Typ', none: 'keine', flies: 'Fliegen', ember: 'Funken', drip: 'Tropfen', spark: 'Blitzchen', flake: 'Schneeflocken', wisp: 'Irrlichter', twinkle: 'Glitzern', bubble: 'Giftblasen', smell: 'Duftwolken', paper: 'Papierfetzen', leaf: 'Blätter', dust: 'Staub' };
// Leerlauf-Bewegung eines Monsters im Kampf (Monster.idle bzw. Typ.idle).
const MON_IDLE = { '': 'nach Typ', breathe: 'Atmen', hover: 'Schweben', hop: 'Hüpfen', wobble: 'Wackeln', none: 'keine' };
// Schwebende Teilchen auf einer Karte (Map.ambient).
const MAP_AMBIENT = { '': 'keine', fog: 'Nebel', snow: 'Schnee', leaves: 'Blätter', dust: 'Staub', glitter: 'Glitzer', paper: 'Papier', flies: 'Fliegen', storm: 'Gewitter' };
// Standard-Schwierigkeitsstufen (DB.meta.difficulties): enemy = Faktor für Trainer-Level, exp/catch/money = Faktoren,
// loss = Geldverlust bei Niederlage (0..1), ai = dumb | normal | sharp.
const DEFAULT_DIFFICULTIES = [
  { id: 'leicht', name: 'EINFACH', desc: 'Gegner sind schwächer, dein Team lernt schneller und Animoras lassen sich leichter anleinen.', enemy: 0.85, exp: 1.5, catch: 1.5, money: 1.25, loss: 0, ai: 'dumb' },
  { id: 'mittel', name: 'MITTEL', desc: 'Die ausgewogene Standardstufe.', enemy: 1, exp: 1, catch: 1, money: 1, loss: 0.25, ai: 'normal' },
  { id: 'schwer', name: 'SCHWIERIG', desc: 'Gegner sind stärker und schlauer, Niederlagen kosten das halbe Geld.', enemy: 1.12, exp: 0.9, catch: 0.8, money: 0.9, loss: 0.5, ai: 'sharp' }
];
const MAX_LEVEL = 100, PARTY_MAX = 6;

const U = {
  clamp(v, a, b) { return v < a ? a : v > b ? b : v; },
  rnd() { return Math.random(); },
  randInt(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); },
  pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; },
  clone(o) { return JSON.parse(JSON.stringify(o)); },
  pad(v, n, ch) { let s = String(v); while (s.length < n) s = (ch || ' ') + s; return s; },
  padR(v, n) { let s = String(v); while (s.length < n) s += ' '; return s; },
  esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); },
  weighted(list, wf) { // gewichtete Zufallsauswahl
    let sum = 0; for (const e of list) sum += Math.max(0, wf(e));
    if (sum <= 0) return list[0] || null;
    let r = Math.random() * sum;
    for (const e of list) { r -= Math.max(0, wf(e)); if (r < 0) return e; }
    return list[list.length - 1];
  },
  lines(t) { return Array.isArray(t) ? t.join('\n\n') : String(t == null ? '' : t); }
};

// localStorage-Zugriff, der niemals Ausnahmen wirft (z.B. privater Modus, Quota).
const Store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } },
  del(k) { try { localStorage.removeItem(k); } catch (e) { /* egal */ } },
  getJSON(k) { const s = Store.get(k); if (!s) return null; try { return JSON.parse(s); } catch (e) { return null; } },
  setJSON(k, o) { return Store.set(k, JSON.stringify(o)); }
};

// ===== [02] DATENBANK ========================================================
let DB = null;   // das geladene Projekt (siehe Kopfkommentar, Abschnitt 2)

// Migrationen des Projektformats: DATA_MIGRATIONS[v] hebt Daten von Version v auf v+1.
const DATA_MIGRATIONS = {};

const Data = {
  idx: {},
  init(db) { DB = Data.migrate(db); Data.reindex(); },

  // Ergänzt fehlende Felder mit Standardwerten, damit die Engine nie auf undefined läuft.
  migrate(db) {
    if (!db || typeof db !== 'object') db = {};
    if (!db.version) db.version = 1;
    while (db.version < DATA_VERSION && DATA_MIGRATIONS[db.version]) { DATA_MIGRATIONS[db.version](db); db.version++; }
    db.format = 'leinenmeister-project';
    db.meta = Object.assign({ id: 'projekt', title: 'Animora', author: '', revision: 0, savedAt: 0, startMap: '', startX: 1, startY: 1, startDir: 'down', startMoney: 3000, playerCharset: 'hero', defaultName: 'LEO', defaultRival: 'RICO', dexFlag: '', whiteoutLoss: 0.25, titleMonster: '', intro: '', outro: '', testTeam: [] }, db.meta || {});
    if (!Array.isArray(db.meta.difficulties) || !db.meta.difficulties.length) db.meta.difficulties = U.clone(DEFAULT_DIFFICULTIES);
    db.meta.songs = Object.assign({ title: 'title', wild: 'kampf_wild', trainer: 'kampf_trainer', leader: 'kampf_leiter', victory: 'sieg', evolution: 'evolution' }, db.meta.songs || {});
    for (const t of TABLES) db[t] = Array.isArray(db[t]) ? db[t].filter(e => e && typeof e === 'object') : [];   // defekte Einträge (null) verwerfen
    db.sprites = db.sprites || {}; db.typeChart = db.typeChart || {}; db.hd = db.hd && typeof db.hd === 'object' ? db.hd : {}; db.spal = db.spal && typeof db.spal === 'object' ? db.spal : {}; db.sfree = db.sfree && typeof db.sfree === 'object' ? db.sfree : {};      // sfree: frei stehende Möbel (Boden darunter sichtbar)      // spal: Farbpalette je Grafik (BILDER FARBIG)      // hd: hochaufgelöste Animora-Bilder (PNG), siehe Gfx.loadHD
    db.font = db.font || { glyphs: {} };
    for (const m of db.monsters) {
      m.types = m.types || ['normal']; m.base = Object.assign({ hp: 40, atk: 40, def: 40, spc: 40, spd: 40 }, m.base);
      m.learnset = m.learnset || []; m.evolutions = m.evolutions || []; m.sprites = m.sprites || {};
      if (!m.growth) m.growth = 'medium'; if (!m.catchRate) m.catchRate = 100; if (!m.expYield) m.expYield = 50;
    }
    for (const m of db.moves) { m.effects = m.effects || []; if (!m.cat) m.cat = 'phys'; if (m.acc == null) m.acc = 100; if (!m.pp) m.pp = 20; if (!m.target) m.target = 'enemy'; m.prio = m.prio || 0; m.power = m.power || 0; }
    for (const t of db.trainers) { t.team = t.team || []; t.cond = t.cond || []; if (t.sight == null) t.sight = 3; }
    for (const s of db.shops) s.stock = s.stock || [];
    for (const g of db.gyms) { g.trainers = g.trainers || []; g.entryCond = g.entryCond || []; g.rewards = g.rewards || []; g.badge = g.badge || { name: 'Medaille', sprite: '' }; }
    for (const q of db.quests) q.rewards = q.rewards || [];
    for (const m of db.monsters || []) if (m && m.hurt) { m.hurt.types = m.hurt.types || []; m.hurt.lock = m.hurt.lock || []; }
    for (const m of db.maps) Data.fixMap(m);
    return db;
  },
  fixMap(m) {
    m.w = Math.max(1, m.w | 0); m.h = Math.max(1, m.h | 0);
    m.layers = m.layers || {};
    for (const l of ['ground', 'deco', 'objects', 'collision', 'encounter']) {
      let a = m.layers[l]; if (!Array.isArray(a)) a = [];
      if (a.length !== m.w * m.h) { const b = new Array(m.w * m.h).fill(0); for (let i = 0; i < Math.min(a.length, b.length); i++) b[i] = a[i] | 0; a = b; }
      m.layers[l] = a;
    }
    m.connections = m.connections || {};
    for (const k of ['npcs', 'events', 'warps', 'encounters']) m[k] = Array.isArray(m[k]) ? m[k].filter(e => e && typeof e === 'object') : [];
    for (const n of m.npcs) { n.pages = n.pages || []; n.visibleIf = n.visibleIf || []; n.dir = n.dir || 'down'; n.move = n.move || 'none'; }
    for (const e of m.events) { e.pages = e.pages || []; e.visibleIf = e.visibleIf || []; e.trigger = e.trigger || 'interact'; }
    for (const w of m.warps) { w.kind = w.kind || 'step'; w.cond = w.cond || []; }
    for (const t of m.encounters) { t.slots = Array.isArray(t.slots) ? t.slots.filter(Boolean) : []; for (const sl of t.slots) sl.cond = sl.cond || []; }
    for (const e of m.encounters) e.slots = e.slots || [];
    if (!m.kind) m.kind = 'outdoor';
    return m;
  },
  reindex() {
    Data.idx = {};
    for (const t of TABLES) { const m = Data.idx[t] = {}; for (const e of DB[t]) if (e && e.id != null && !(e.id in m)) m[e.id] = e; }
  },
  // --- Zugriffe mit Ersatzobjekten, damit fehlerhafte Verweise nicht abstürzen ---
  mon(id) { return Data.idx.monsters[id] || Data.stubMon(id); },
  hasMon(id) { return !!Data.idx.monsters[id]; },
  stubMon(id) { return { id: id, no: 0, name: '???', kind: '???', types: [DB.types[0] ? DB.types[0].id : 'normal'], base: { hp: 40, atk: 40, def: 40, spc: 40, spd: 40 }, catchRate: 100, expYield: 30, growth: 'medium', learnset: [], evolutions: [], sprites: {}, desc: '', stub: true }; },
  move(id) { return Data.idx.moves[id] || { id: id, name: '???', type: DB.types[0] ? DB.types[0].id : 'normal', cat: 'phys', power: 30, acc: 100, pp: 20, prio: 0, target: 'enemy', effects: [], anim: 'hit', sfx: 'hit', desc: '', stub: true }; },
  item(id) { return Data.idx.items[id] || { id: id, name: '???', cat: 'misc', price: 0, desc: '', stub: true }; },
  trainer(id) { return Data.idx.trainers[id] || null; },
  shop(id) { return Data.idx.shops[id] || null; },
  gym(id) { return Data.idx.gyms[id] || null; },
  quest(id) { return Data.idx.quests[id] || null; },
  map(id) { return Data.idx.maps[id] || null; },
  tile(id) { return Data.idx.tiles[id] || null; },
  charset(id) { return Data.idx.charsets[id] || null; },
  type(id) { return Data.idx.types[id] || { id: id, name: '???' }; },
  song(id) { return Data.idx.songs[id] || null; },
  sfxDef(id) { return Data.idx.sfx[id] || null; },
  // Typeneffektivität eines Angriffstyps gegen ein Monster (1 oder 2 Typen).
  typeFactor(atk, defTypes) {
    let f = 1; const row = DB.typeChart[atk] || {};
    for (const d of defTypes) if (d && row[d] != null) f *= row[d];
    return f;
  },
  // Statische Kollisionsprüfung eines Kartenfeldes (ohne NPCs/Ereignisse); der Editor und die Tests benutzen sie.
  solidAt(m, x, y) {
    if (x < 0 || y < 0 || x >= m.w || y >= m.h) return true;
    const i = y * m.w + x, col = m.layers.collision[i]; if (col === 1) return false; if (col === 2) return true;
    if (!m.layers.ground[i]) return true;
    for (const l of ['ground', 'deco', 'objects']) { const t = Data.tile(m.layers[l][i]); if (t && t.solid) return true; }
    return false;
  },
  // Erzeugt eine noch unbenutzte ID mit Präfix (für Editor und Laufzeit).
  newId(table, prefix) { let n = DB[table].length + 1, id; do { id = prefix + '_' + n++; } while (Data.idx[table] && Data.idx[table][id]); return id; }
};

// Projektverwaltung: Laden beim Start, Arbeitskopie, Export, Sicherungen.
const Project = {
  embedded: null, source: 'embedded', error: '',
  key() { return LS + 'project.' + DB.meta.id; },
  boot() {
    let emb = null;
    try { emb = JSON.parse(document.getElementById('lm-data').textContent); }
    catch (e) { Project.error = 'Die eingebetteten Spieldaten sind beschädigt: ' + e.message; emb = {}; }
    Project.embedded = emb;
    let use = emb; Project.source = 'embedded';
    // Nur in der Editor-Datei: Eine neuere Arbeitskopie des Editors (gleiches Projekt) hat Vorrang vor den eingebetteten Daten.
    // Die reine Spieldatei benutzt immer genau die Daten, die in ihr stecken.
    const id = emb.meta && emb.meta.id;
    const wc = id && LM_hasEditor() ? Store.getJSON(LS + 'project.' + id) : null;
    if (wc && wc.meta && wc.format === 'leinenmeister-project' && (wc.meta.savedAt || 0) > ((emb.meta && emb.meta.savedAt) || 0)) { use = wc; Project.source = 'working'; }
    Data.init(U.clone(use));
  },
  stamp() { DB.meta.revision = (DB.meta.revision | 0) + 1; DB.meta.savedAt = Date.now(); },
  saveWorking() { Project.stamp(); const ok = Store.set(Project.key(), JSON.stringify(DB)); if (ok) Project.source = 'working'; return ok; },
  discardWorking() { Store.del(Project.key()); Data.init(U.clone(Project.embedded)); Project.source = 'embedded'; },
  toJSON() { return JSON.stringify(DB); },
  fileBase() { return (DB.meta.title || 'Animora').replace(/[^\w\-äöüÄÖÜß]+/g, '_').replace(/^_+|_+$/g, ''); },
  exportJSON() { Project.stamp(); Project.download(Project.fileBase() + '.projekt.json', Project.toJSON(), 'application/json'); },
  // Liefert eine eigenständige HTML-Datei mit den aktuellen Daten.
  //   ohne opts          -> reine SPIELDATEI: Engine + Daten, der Editor ist herausgeschnitten (zum Weitergeben an Spieler)
  //   { editor: true }   -> EDITOR-DATEI: Engine + Editor + Daten, startet direkt im Editor (zum Weiterbearbeiten)
  buildHTML(opts) {
    Project.stamp(); const full = document.getElementById('lm-engine').textContent, ed = !!(opts && opts.editor), S = 'script';
    const html = LM_buildHTML(ed ? full : LM_stripEditor(full), Project.toJSON(), DB.meta.title);
    return ed ? html.replace('<body>\n', '<body>\n<' + S + '>window.LM_START = "editor";</' + S + '>\n') : html;
  },
  exportHTML(opts) { Project.download(Project.fileBase() + (opts && opts.editor ? '-Editor' : '') + '.html', Project.buildHTML(opts), 'text/html'); },
  // Zeitlich begrenzte Testversion: die reine Spieldatei plus Start-Schalter window.LM_TRIAL (Auswertung: Trial in Abschnitt [13]).
  // hours = Laufzeit ab dem ersten Start beim Tester; days = die Datei verfällt spätestens so viele Tage nach dem Export (+ Laufzeit).
  buildTrialHTML(hours, days) {
    Project.stamp(); const now = Date.now(), S = 'script', h = U.clamp(+hours || 24, 1, 8760), d = U.clamp(+days || 0, 0, 3650);
    const cfg = { id: 't' + now.toString(36), hours: h, until: now + d * 86400000 + h * 3600000 };
    return LM_buildHTML(LM_stripEditor(document.getElementById('lm-engine').textContent), Project.toJSON(), DB.meta.title + ' (Testversion)')      // ohne Editor
      .replace('<body>\n', '<body>\n<' + S + '>window.LM_TRIAL = ' + JSON.stringify(cfg) + ';</' + S + '>\n');
  },
  exportTrial(hours, days) { Project.download(Project.fileBase() + '_Testversion.html', Project.buildTrialHTML(hours, days), 'text/html'); },
  importJSON(text) {
    const o = JSON.parse(text);
    if (!o || o.format !== 'leinenmeister-project') throw new Error('Keine Animora-Projektdatei.');
    if ((o.version | 0) > DATA_VERSION) throw new Error('Die Projektdatei stammt aus einer neueren Version (' + o.version + ').');
    Data.init(o);
  },
  download(name, text, mime) {
    const blob = new Blob([text], { type: (mime || 'text/plain') + ';charset=utf-8' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
    Project.lastDownload = { name: name, size: text.length };
  },
  // --- Sicherheitskopien (max. 3, im localStorage) ---
  backupList() { return Store.getJSON(LS + 'backups.' + DB.meta.id) || []; },
  backup(label) {
    let list = Project.backupList(); const t = Date.now(), json = Project.toJSON();
    let ok = Store.set(LS + 'backup.' + DB.meta.id + '.' + t, json);
    while (!ok && list.length) { const old = list.shift(); Store.del(LS + 'backup.' + DB.meta.id + '.' + old.t); ok = Store.set(LS + 'backup.' + DB.meta.id + '.' + t, json); }
    if (!ok) return false;
    list.push({ t: t, label: label || '', size: json.length });
    while (list.length > 3) { const old = list.shift(); Store.del(LS + 'backup.' + DB.meta.id + '.' + old.t); }
    Store.setJSON(LS + 'backups.' + DB.meta.id, list);
    return true;
  },
  restoreBackup(t) { const s = Store.get(LS + 'backup.' + DB.meta.id + '.' + t); if (!s) return false; Project.importJSON(s); return true; },
  deleteBackup(t) { const id = DB.meta.id; Store.del(LS + 'backup.' + id + '.' + t); Store.setJSON(LS + 'backups.' + id, Project.backupList().filter(b => b.t !== t)); }
};
