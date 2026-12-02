
// ===== [20] EDITOR – Teil 5: Projektverwaltung und Validierung ================
Editor.pages.project = {
  render(main) {
    const form = edEl('div', { class: 'ed-form' }), m = DB.meta, json = Project.toJSON();
    const sec = t => form.appendChild(edEl('div', { class: 'ed-h3', text: t }));
    const row = kids => form.appendChild(edEl('div', { class: 'ed-chips', style: 'margin:6px 0' }, kids));
    const hint = t => form.appendChild(edEl('div', { class: 'ed-hint', text: t }));
    form.appendChild(edEl('h2', { text: 'Projekt: ' + (m.title || '') }));
    hint('Projekt-ID "' + m.id + '" · Revision ' + (m.revision | 0) + ' · zuletzt gespeichert: ' + (m.savedAt ? new Date(m.savedAt).toLocaleString('de-CH') : '–') + ' · geladen aus: ' + (Project.source === 'working' ? 'Arbeitskopie im Browser' : 'eingebetteten Daten dieser HTML-Datei') + ' · Grösse: ' + Math.round(json.length / 1024) + ' KB');
    hint(DB.maps.length + ' Karten · ' + DB.monsters.length + ' Monster · ' + DB.moves.length + ' Attacken · ' + DB.items.length + ' Gegenstände · ' + DB.trainers.length + ' Trainer · ' + DB.gyms.length + ' Arenen · ' + Object.keys(DB.sprites).length + ' Sprites · ' + DB.tiles.length + ' Tiles');
    sec('Speichern und Laden (Arbeitskopie im Browser)');
    row([edBtn('Projekt speichern', () => { Editor.save(); Editor.render(); }, 'pri'),
      edBtn('Arbeitskopie laden', async () => {
        const wc = Store.get(LS + 'project.' + DB.meta.id); if (!wc) { Editor.toast('Für dieses Projekt ist keine Arbeitskopie gespeichert.', true); return; }
        if (!(await Editor.confirm('Das aktuelle Projekt durch die zuletzt gespeicherte Arbeitskopie ersetzen? (Lässt sich mit "Rückgängig" zurücknehmen.)', 'Laden'))) return;
        try { Editor.importJSONText(wc); Editor.dirty = false; Editor.updateStatus(); Editor.toast('Arbeitskopie geladen.'); } catch (e) { Editor.alert('Die Arbeitskopie konnte nicht gelesen werden: ' + e.message); }
      }),
      edBtn('Arbeitskopie verwerfen', async () => { if (!(await Editor.confirm('Alle im Browser gespeicherten Änderungen verwerfen und die in dieser HTML-Datei eingebetteten Originaldaten laden?', 'Verwerfen'))) return; Editor.replaceProject(() => Project.discardWorking()); Editor.dirty = false; Editor.updateStatus(); Editor.toast('Die eingebetteten Daten wurden geladen.'); }, 'danger')]);
    hint('Die Arbeitskopie liegt nur in diesem Browser und gilt nur für diese Editor-Datei (eine neuere Arbeitskopie hat hier Vorrang vor den eingebetteten Daten). Die reine Spieldatei benutzt sie nie. Dauerhaft sichern: JSON oder Editor-Datei exportieren.');
    sec('Export und Import');
    row([edBtn('Spiel exportieren (ohne Editor)', () => Editor.exportHTML(false), 'pri'), edBtn('Editor-Datei exportieren (zum Weiterbearbeiten)', () => Editor.exportHTML(true)), edBtn('Projekt als JSON exportieren', () => { Project.exportJSON(); Editor.snap = JSON.stringify(DB); Editor.toast('JSON-Datei exportiert.'); }),
      edBtn('JSON-Projekt importieren…', async () => {
        const f = await Save.pickFile('.json,application/json'); if (!f) return;
        try { Editor.importJSONText(f.text); Editor.toast('Projekt "' + DB.meta.title + '" importiert.'); } catch (e) { Editor.alert('Import fehlgeschlagen: ' + e.message); }
      })]);
    hint('„Spiel exportieren“ erzeugt die Datei für Spieler: nur das Spiel mit allen Daten, der Editor ist nicht enthalten. „Editor-Datei exportieren“ erzeugt wieder eine Datei wie diese (Spiel + Editor), die direkt im Editor startet und erneut bearbeitet und exportiert werden kann.');
    row([edBtn('Testversion exportieren… (zeitlich begrenzt)', () => Editor.exportTrial())]);
    hint('Für Tester: Die Testversion läuft nur eine festgelegte Zeit ab dem ersten Start, danach sperrt sie sich. Der Editor ist darin nicht enthalten. Hinweis: Das ist eine Hürde, kein Kopierschutz – wer die Datei bearbeitet, kann die Sperre entfernen.');
    sec('Sicherheitskopien (max. 3, im Browser)');
    row([edBtn('Sicherheitskopie anlegen', async () => { const v = await Editor.dialog({ title: 'Sicherheitskopie anlegen', fields: [{ k: 'label', label: 'Bezeichnung', t: 'text' }], values: { label: 'Stand ' + new Date().toLocaleString('de-CH') } }); if (!v) return; if (Project.backup(v.label)) { Editor.toast('Sicherheitskopie angelegt.'); Editor.render(); } else Editor.alert('Die Sicherheitskopie konnte nicht angelegt werden (Browser-Speicher voll?). Bitte als JSON exportieren.'); })]);
    const list = Project.backupList();
    if (!list.length) hint('Noch keine Sicherheitskopien vorhanden.');
    for (const b of list.slice().reverse()) form.appendChild(edEl('div', { class: 'ed-row', style: 'align-items:center' }, [edEl('div', { class: 'ed-rowbody' }, [edEl('b', { text: b.label || 'Sicherung' }), edEl('div', { class: 'ed-hint', text: new Date(b.t).toLocaleString('de-CH') + ' · ' + Math.round(b.size / 1024) + ' KB' })]),
      edEl('div', { class: 'ed-rowbtns' }, [edBtn('Wiederherstellen', async () => { if (!(await Editor.confirm('Das aktuelle Projekt durch diese Sicherheitskopie ersetzen? (Lässt sich mit "Rückgängig" zurücknehmen.)', 'Wiederherstellen'))) return; let ok = false; try { Editor.replaceProject(() => { ok = Project.restoreBackup(b.t); }); } catch (e) { ok = false; } if (ok) { Editor.dirty = true; Editor.updateStatus(); Editor.toast('Sicherheitskopie wiederhergestellt.'); } else Editor.alert('Die Sicherheitskopie konnte nicht gelesen werden.'); }, 'sm'),
        edBtn('Löschen', async () => { if (await Editor.confirm('Diese Sicherheitskopie löschen?', 'Löschen')) { Project.deleteBackup(b.t); Editor.render(); } }, 'sm danger')])]));
    sec('Testen');
    row([edBtn('▶ Spiel ab Start testen', () => Editor.test(), 'on'), edBtn('Validierung öffnen', () => Editor.go({ page: 'validate' }))]);
    hint('Testspiele verwenden einen eigenen Speicherplatz. F2 führt aus dem Spiel zurück in den Editor. "Hier testen" im Karteneditor startet an einer beliebigen Position mit dem Testteam (Einstellungen).');
    main.appendChild(form);
  }
};
// Ersetzt das Projekt durch JSON-Text (als ein Rückgängig-Schritt). Wirft bei ungültigen Daten.
Editor.importJSONText = function (text) { let err = null; Editor.replaceProject(() => { try { Project.importJSON(text); } catch (e) { err = e; } }); if (err) throw err; Editor.dirty = true; Editor.updateStatus(); };

Editor.pages.validate = {
  render(main) {
    const form = edEl('div', { class: 'ed-form' }); let issues;
    try { issues = Editor.validate(); } catch (e) { console.error(e); issues = [{ level: 'error', msg: 'Die Validierung ist abgebrochen: ' + e.message }]; }
    const ne = issues.filter(i => i.level === 'error').length, nw = issues.length - ne;
    form.appendChild(edEl('h2', {}, ['Validierung der Spieldaten', edBtn('Erneut prüfen', () => Editor.render(), 'sm')]));
    form.appendChild(edEl('p', { class: ne ? 'ed-err' : nw ? 'ed-warn' : '', text: ne || nw ? ne + ' Fehler, ' + nw + ' Hinweise. Klick auf eine Meldung springt zum Eintrag.' : 'Keine Probleme gefunden. Das Projekt ist konsistent.' }));
    for (const i of issues) form.appendChild(edEl('div', { class: 'ed-issue', onclick: () => { if (i.go) Editor.go(i.go); } }, [edEl('b', { class: i.level === 'error' ? 'ed-err' : 'ed-warn', text: i.level === 'error' ? 'FEHLER' : 'Hinweis' }), edEl('span', { text: i.msg })]));
    main.appendChild(form);
  }
};

// Prüft das gesamte Projekt. Liefert [{level:'error'|'warn', msg, go?}] (go = Sprungziel für Editor.go).
Editor.validate = function () {
  Data.reindex();
  const out = [], err = (msg, go) => out.push({ level: 'error', msg: msg, go: go }), warn = (msg, go) => out.push({ level: 'warn', msg: msg, go: go });
  const has = (table, id) => id != null && id !== '' && !!Data.idx[table] && Data.idx[table][id] != null;
  const sprOk = (key, what, go, required) => { if (!key) { if (required) warn(what + ' hat kein Sprite.', go); return; } if (!DB.sprites[key]) err(what + ': Sprite "' + key + '" fehlt.', go); };
  // Prüft jeden Eintrag einer Tabelle einzeln; ein beschädigter Eintrag wird gemeldet statt die Prüfung abzubrechen.
  const rows = t => (DB[t] || []).filter(e => e && typeof e === 'object');
  const guardEach = (table, fn) => { for (const e of rows(table)) { try { fn(e); } catch (x) { err((TITLES[table] || table) + ' "' + e.id + '" ist beschädigt und konnte nicht vollständig geprüft werden (' + x.message + ').', table === 'maps' ? { page: 'maps', map: e.id } : { page: table, id: e.id }); } } };
  const TITLES = { monsters: 'Monster', moves: 'Attacke', items: 'Gegenstand', trainers: 'Trainer', shops: 'Shop', gyms: 'Arena', quests: 'Quest', maps: 'Karte', tiles: 'Tile', charsets: 'Figur', songs: 'Musikstück', sfx: 'Soundeffekt', types: 'Typ' };
  // --- doppelte IDs ---
  for (const t of TABLES) { const seen = {}; for (const e of DB[t]) { if (!e || e.id == null || e.id === '') { err('Tabelle "' + t + '" enthält einen Eintrag ohne ID.', { page: t === 'prefabs' ? 'maps' : t }); continue; } if (seen[e.id]) err('Doppelte ID "' + e.id + '" in ' + (TITLES[t] || t) + '.', { page: t, id: e.id }); seen[e.id] = true; } }
  // --- Sprites ---
  for (const k in DB.sprites) { const s = DB.sprites[k]; if (!s || !Array.isArray(s.px) || s.px.length !== s.h || s.px.some(r => typeof r !== 'string' || r.length !== s.w)) err('Sprite "' + k + '" ist beschädigt (Zeilenzahl/-länge passt nicht zu ' + (s ? s.w + '×' + s.h : '?') + ').', { page: 'pixel', sprite: k }); }
  // --- Einstellungen ---
  const meta = DB.meta, sm = Data.map(meta.startMap), goMeta = { page: 'meta' };
  if (!sm) err('Die Startkarte "' + meta.startMap + '" existiert nicht.', goMeta);
  else if (meta.startX < 0 || meta.startY < 0 || meta.startX >= sm.w || meta.startY >= sm.h) err('Die Startposition (' + meta.startX + ', ' + meta.startY + ') liegt ausserhalb der Startkarte.', goMeta);
  else if (Editor.cellSolid(sm, meta.startX, meta.startY)) warn('Die Startposition liegt auf einem nicht begehbaren Feld.', { page: 'maps', map: sm.id });
  if (!has('charsets', meta.playerCharset)) err('Die Spielerfigur "' + meta.playerCharset + '" existiert nicht.', goMeta);
  if (meta.bikeCharset && !has('charsets', meta.bikeCharset)) warn('Die Velo-Figur "' + meta.bikeCharset + '" existiert nicht.', goMeta);
  if (meta.titleMonster && !has('monsters', meta.titleMonster)) warn('Das Titelbild-Monster "' + meta.titleMonster + '" existiert nicht.', goMeta);
  for (const k in meta.songs || {}) if (meta.songs[k] && !has('songs', meta.songs[k])) warn('Standardmusik "' + k + '": Musikstück "' + meta.songs[k] + '" fehlt.', goMeta);
  for (const t of (meta.testTeam || []).filter(Boolean)) if (!has('monsters', t.species)) warn('Testteam: Monster "' + t.species + '" existiert nicht.', goMeta);
  if (!Array.isArray(meta.difficulties) || !meta.difficulties.length) warn('Es ist keine Schwierigkeitsstufe definiert (es gilt dann die Standardstufe).', goMeta);
  for (const d of (meta.difficulties || []).filter(Boolean)) { if (!d.name) warn('Eine Schwierigkeitsstufe hat keinen Namen.', goMeta); else if (d.name.length > 17) warn('Schwierigkeitsstufe "' + d.name + '": Name länger als 17 Zeichen (wird abgeschnitten).', goMeta); if (!(d.enemy > 0) || !(d.exp > 0) || !(d.catch > 0)) warn('Schwierigkeitsstufe "' + d.name + '": die Faktoren für Level, EP und Fangchance müssen grösser als 0 sein.', goMeta); }
  if (!DB.types.length) err('Es ist kein Elementtyp definiert.', { page: 'types' });
  for (const a in DB.typeChart) { if (!has('types', a)) warn('Typentabelle: unbekannter Angriffstyp "' + a + '".', { page: 'types' }); for (const d in DB.typeChart[a]) if (!has('types', d)) warn('Typentabelle: unbekannter Verteidigungstyp "' + d + '" (bei ' + a + ').', { page: 'types' }); }
  // --- Tiles, Figuren ---
  guardEach('tiles', t => { const go = { page: 'tiles', id: t.id }; if (!(+t.id > 0)) err('Tile "' + t.name + '" hat keine gültige Zahlen-ID.', go); sprOk(t.sprite, 'Tile "' + t.name + '"', go, true); for (const f of t.frames || []) sprOk(f, 'Tile "' + t.name + '" (Animation)', go); if (t.kind && !(t.kind in TILE_KINDS)) warn('Tile "' + t.name + '": unbekannte Art "' + t.kind + '".', go); });
  guardEach('charsets', c => { const go = { page: 'charsets', id: c.id }; for (const d of ['d', 'u', 's']) for (let i = 0; i < 2; i++) sprOk((c[d] || [])[i], 'Figur "' + (c.name || c.id) + '" (' + d + i + ')', go, true); });
  // --- Monster ---
  const nos = {};
  guardEach('monsters', m => {
    const go = { page: 'monsters', id: m.id }, n = 'Monster "' + m.name + '"';
    if (!m.name) warn('Monster "' + m.id + '" hat keinen Namen.', go); else if (m.name.length > 10) warn(n + ': Name länger als 10 Zeichen (wird im Kampf abgeschnitten).', go);
    if (nos[m.no]) warn(n + ': Lexikon-Nr. ' + m.no + ' ist doppelt vergeben (auch ' + nos[m.no] + ').', go); nos[m.no] = m.name;
    if (!m.types || !m.types.length) err(n + ' hat keinen Typ.', go); for (const t of m.types || []) if (!has('types', t)) err(n + ': Typ "' + t + '" existiert nicht.', go);
    for (const s of STATS) if (!(m.base && m.base[s] > 0)) err(n + ': Basiswert ' + STAT_LABEL[s] + ' muss grösser als 0 sein.', go);
    if (!(m.catchRate >= 1 && m.catchRate <= 255)) warn(n + ': Fangwahrscheinlichkeit sollte zwischen 1 und 255 liegen.', go);
    if (!m.learnset || !m.learnset.length) warn(n + ' kann keine Attacke erlernen.', go); else if (!m.learnset.some(l => l.level <= 1)) warn(n + ' beherrscht auf Level 1 keine Attacke.', go);
    for (const l of m.learnset || []) if (!has('moves', l.move)) err(n + ': Attacke "' + l.move + '" (Level ' + l.level + ') existiert nicht.', go);
    for (const e of m.evolutions || []) { if (!has('monsters', e.to)) err(n + ': Entwicklung zu unbekannter Art "' + e.to + '".', go); else if (e.to === m.id) err(n + ' entwickelt sich zu sich selbst.', go); if (e.kind === 'item' && !has('items', e.item)) err(n + ': Entwicklungs-Gegenstand "' + e.item + '" existiert nicht.', go); if (e.kind !== 'item' && !(e.level >= 1 && e.level <= MAX_LEVEL)) warn(n + ': Entwicklungslevel ' + e.level + ' ist ungültig.', go); }
    sprOk(m.sprites && m.sprites.front, n + ' (Vorderansicht)', go, true); sprOk(m.sprites && m.sprites.back, n + ' (Rückansicht)', go, true); sprOk(m.sprites && m.sprites.icon, n + ' (Menü-Sprite)', go, true);
    sprOk(m.sprites && m.sprites.frontAtk, n + ' (Vorderansicht beim Angriff)', go); sprOk(m.sprites && m.sprites.backAtk, n + ' (Rückansicht beim Angriff)', go);
    if (m.needLeash && !has('items', m.needLeash)) err(n + ': Leine "' + m.needLeash + '" existiert nicht.', go);
    if (m.hurt) { for (const t of (m.hurt.types || []).concat(m.hurt.lock || [])) if (!has('types', t)) err(n + ' (beschädigte Form): Typ "' + t + '" existiert nicht.', go); sprOk(m.hurt.front, n + ' (beschädigt, Vorderansicht)', go); sprOk(m.hurt.back, n + ' (beschädigt, Rückansicht)', go); }
    if (m.burst) { if (!has('monsters', m.burst)) err(n + ': platzt zu unbekannter Art "' + m.burst + '".', go); else if (m.burst === m.id) err(n + ' platzt zu sich selbst.', go); }
    if (m.fx && !(m.fx in MON_FX)) warn(n + ': unbekannter Dauer-Effekt "' + m.fx + '".', go); if (m.idle && !(m.idle in MON_IDLE)) warn(n + ': unbekannte Leerlauf-Bewegung "' + m.idle + '".', go);
  });
  // --- Attacken ---
  guardEach('moves', m => {
    const go = { page: 'moves', id: m.id }, n = 'Attacke "' + m.name + '"';
    if (!has('types', m.type)) err(n + ': Typ "' + m.type + '" existiert nicht.', go);
    if (m.name && m.name.length > 12) warn(n + ': Name länger als 12 Zeichen (wird in Menüs abgeschnitten).', go);
    if (!['phys', 'spec', 'status'].includes(m.cat)) err(n + ': unbekannte Kategorie "' + m.cat + '".', go);
    else if (m.cat !== 'status' && !(m.power > 0)) warn(n + ' ist eine Schadensattacke ohne Stärke.', go); else if (m.cat === 'status' && !(m.effects || []).length) warn(n + ' ist eine Statusattacke ohne Effekt.', go);
    if (m.anim && !Battle.ANIMS[m.anim]) warn(n + ': Animation "' + m.anim + '" existiert nicht.', go); if (m.sfx && !has('sfx', m.sfx)) warn(n + ': Soundeffekt "' + m.sfx + '" existiert nicht.', go);
    for (const e of m.effects || []) { if (!(e.k in EFFECT_KINDS)) err(n + ': unbekannter Effekt "' + e.k + '".', go); else if (e.k === 'status' && !STATUS[e.status]) err(n + ': unbekannter Status "' + e.status + '".', go); else if (e.k === 'stat' && !(e.stat in STAT_NAME)) err(n + ': unbekannter Wert "' + e.stat + '".', go); else if (e.k === 'stat' && !(e.stages | 0)) warn(n + ': Wertänderung um 0 Stufen.', go); }
  });
  // --- Gegenstände, Shops ---
  guardEach('items', i => { const go = { page: 'items', id: i.id }, n = 'Gegenstand "' + i.name + '"'; if (!(i.cat in ITEM_CATS)) err(n + ': unbekannte Kategorie "' + i.cat + '".', go); if (i.cat === 'leash' && !(i.leash > 0)) warn(n + ': Hundeleine ohne Fangstärke.', go); if (i.cat === 'heal' && !(i.heal > 0) && !(i.ap > 0)) warn(n + ': Heilgegenstand ohne LP-Wirkung.', go); if (i.name && i.name.length > 12) warn(n + ': Name länger als 12 Zeichen.', go); sprOk(i.sprite, n, go); });
  guardEach('items', i => { const go = { page: 'items', id: i.id }, n = 'Gegenstand "' + i.name + '"'; if (!i.teachFor) return; if (!has('monsters', i.teachFor)) err(n + ': Monster "' + i.teachFor + '" existiert nicht.', go); if (!(i.teachMoves || []).length) warn(n + ': Lehr-Gegenstand ohne Attacken.', go); for (const mv of i.teachMoves || []) if (!has('moves', mv)) err(n + ': Attacke "' + mv + '" existiert nicht.', go); });
  guardEach('shops', s => { const go = { page: 'shops', id: s.id }; if (!(s.stock || []).length) warn('Shop "' + s.name + '" hat kein Sortiment.', go); for (const e of s.stock || []) if (!has('items', e.item)) err('Shop "' + s.name + '": Gegenstand "' + e.item + '" existiert nicht.', go); });
  // --- Trainer, Arenen ---
  guardEach('trainers', t => {
    const go = { page: 'trainers', id: t.id }, n = 'Trainer "' + t.name + '" (' + t.id + ')';
    if (!(t.team || []).length) err(n + ' hat kein Monsterteam.', go);
    for (const m of t.team || []) { if (!has('monsters', m.species)) err(n + ': Monster "' + m.species + '" existiert nicht.', go); if (!(m.level >= 1 && m.level <= MAX_LEVEL)) warn(n + ': Level ' + m.level + ' ist ungültig.', go); for (const mv of m.moves || []) if (!has('moves', mv)) err(n + ': Attacke "' + mv + '" existiert nicht.', go); }
    if (!has('charsets', t.charset)) err(n + ': Figur "' + t.charset + '" existiert nicht.', go); sprOk(t.sprite, n + ' (Kampfgrafik)', go);
    if (t.song && !has('songs', t.song)) warn(n + ': Musikstück "' + t.song + '" existiert nicht.', go); for (const i of t.items || []) if (!has('items', i.item)) err(n + ': Gegenstand "' + i.item + '" existiert nicht.', go);
  });
  guardEach('gyms', g => {
    const go = { page: 'gyms', id: g.id }, n = 'Arena "' + g.name + '"';
    if (!has('maps', g.map)) err(n + ': Karte "' + g.map + '" existiert nicht.', go); if (!has('trainers', g.leader)) err(n + ': Arena-Leiter "' + g.leader + '" existiert nicht.', go);
    for (const t of g.trainers || []) if (!has('trainers', t)) err(n + ': Arena-Trainer "' + t + '" existiert nicht.', go);
    if (!g.badge || !g.badge.name) warn(n + ': Die Medaille hat keinen Namen.', go); sprOk(g.badge && g.badge.sprite, n + ' (Medaille)', go, true);
    if (rows('gyms').some(o => o !== g && o.leader === g.leader)) warn(n + ': Der Leiter "' + g.leader + '" leitet mehrere Arenen.', go);
  });
  // --- Musik ---
  guardEach('songs', s => { const go = { page: 'songs', id: s.id }; if (!(s.tracks || []).length) warn('Musikstück "' + s.id + '" hat keine Spuren.', go); for (const tr of s.tracks || []) { const bad = String(tr.seq || '').trim().split(/\s+/).filter(t => t && !/^([a-g]#?\d?|r|k|s|h):\d+$/.test(t)); if (bad.length) warn('Musikstück "' + s.id + '": ' + bad.length + ' ungültige Noten (z.B. "' + bad[0] + '").', go); } });
  // --- Karten ---
  const reach = {}, edges = {};
  guardEach('maps', m => {
    const go = { page: 'maps', map: m.id }, n = 'Karte "' + m.name + '" (' + m.id + ')'; edges[m.id] = edges[m.id] || [];
    let badTiles = 0, hasGrass = false, hasWater = false; const zones = {};
    for (const l of ['ground', 'deco', 'objects', 'collision', 'encounter']) if (!m.layers || !Array.isArray(m.layers[l]) || m.layers[l].length !== m.w * m.h) err(n + ': Ebene "' + l + '" hat die falsche Grösse.', go);
    for (const l of ['ground', 'deco', 'objects']) ((m.layers && m.layers[l]) || []).forEach((id, i) => { if (!id) return; const t = Data.tile(id), z = ((m.layers.encounter || [])[i]) | 0; if (!t) badTiles++; else if (t.kind === 'grass') { if (z === 0 || z === 1) hasGrass = true; } else if (t.kind === 'water') hasWater = true; });      // Gras mit eigener Zone (2-8) braucht keine Tabelle für Zone 1
    for (const z of (m.layers && m.layers.encounter) || []) if (z >= 1 && z <= 8) zones[z] = true;
    if (badTiles) err(n + ': ' + badTiles + ' Felder verwenden nicht mehr vorhandene Tiles.', go);
    if (m.border && !Data.tile(m.border)) warn(n + ': Rand-Tile #' + m.border + ' existiert nicht.', go); if (m.ambient && !(m.ambient in MAP_AMBIENT)) warn(n + ': unbekannte Teilchen-Art "' + m.ambient + '".', go); if (m.song && !has('songs', m.song)) warn(n + ': Musikstück "' + m.song + '" existiert nicht.', go);
    for (const d of ['north', 'south', 'west', 'east']) {
      const c = m.connections && m.connections[d]; if (!c || !c.map) continue; const o = Data.map(c.map), od = { north: 'south', south: 'north', west: 'east', east: 'west' }[d];
      if (!o) { err(n + ': Verbindung nach ' + d + ' führt zur unbekannten Karte "' + c.map + '".', go); continue; } edges[m.id].push(o.id);
      const back = o.connections && o.connections[od]; if (!back || back.map !== m.id) warn(n + ': fehlende Kartenverbindung – "' + o.name + '" ist nicht in Gegenrichtung (' + od + ') mit dieser Karte verbunden.', { page: 'maps', map: o.id }); else if ((back.offset | 0) !== -(c.offset | 0)) warn(n + ': Der Versatz der Verbindung nach ' + d + ' passt nicht zur Gegenrichtung auf "' + o.name + '".', go);
    }
    const ids = {};
    for (const [kind, list, label] of [['npc', m.npcs || [], 'NPC'], ['event', m.events || [], 'Ereignis'], ['warp', m.warps || [], 'Übergang']]) for (const e of list) {
      const g2 = { page: 'maps', map: m.id, kind: kind, ent: e.id }, en = n + ', ' + label + ' "' + e.id + '"';
      if (ids[kind + e.id]) err(en + ': ID ist auf dieser Karte doppelt vergeben.', g2); ids[kind + e.id] = true;
      if (e.x < 0 || e.y < 0 || e.x >= m.w || e.y >= m.h) { err(en + ' liegt ausserhalb der Karte (' + e.x + ', ' + e.y + ').', g2); continue; }
      if (kind === 'npc') {
        if (!has('charsets', e.charset)) err(en + ': Figur "' + e.charset + '" existiert nicht.', g2); if (e.trainer && !has('trainers', e.trainer)) err(en + ': Trainer "' + e.trainer + '" existiert nicht.', g2);
        if (Editor.cellSolid(m, e.x, e.y)) warn(en + ' steht auf einem nicht begehbaren Feld.', g2); if (!e.trainer && !(e.pages || []).some(p => (p.do || []).length)) warn(en + ' hat weder Dialog noch Aktionen.', g2);
      } else if (kind === 'event') { sprOk(e.sprite, en, g2); if (!(e.pages || []).some(p => (p.do || []).length)) warn(en + ' hat keine Aktionen.', g2); if (!['interact', 'step', 'enter', 'push'].includes(e.trigger)) err(en + ': unbekannter Auslöser "' + e.trigger + '".', g2); if (e.trigger === 'step' && (e.solid || Editor.cellSolid(m, e.x, e.y))) warn(en + ' soll betreten werden, das Feld ist aber blockiert.', g2); }
      else {
        const t = Data.map(e.toMap);
        if (!t) { err(en + ': fehlerhafter Kartenübergang – Zielkarte "' + e.toMap + '" existiert nicht.', g2); continue; } edges[m.id].push(t.id);
        if (e.toX < 0 || e.toY < 0 || e.toX >= t.w || e.toY >= t.h) err(en + ': Zielposition (' + e.toX + ', ' + e.toY + ') liegt ausserhalb von "' + t.name + '".', g2); else if (Editor.cellSolid(t, e.toX, e.toY)) warn(en + ': Das Zielfeld (' + e.toX + ', ' + e.toY + ') auf "' + t.name + '" ist nicht begehbar.', g2);
        if (Editor.cellSolid(m, e.x, e.y)) warn(en + ' liegt auf einem nicht begehbaren Feld und ist nicht erreichbar.', g2);
        if (e.kind === 'push' && !DIRS[e.dir || 'down']) err(en + ': ungültige Richtung "' + e.dir + '".', g2);
        if ((m.warps || []).some(o => o !== e && o.x === e.x && o.y === e.y && (o.kind || 'step') === (e.kind || 'step'))) warn(en + ': Auf diesem Feld liegen mehrere Übergänge derselben Art.', g2);
      }
    }
    const tabs = {};
    for (const t of m.encounters || []) {
      if (t.method === 'fog') { if (tabs.fog) warn(n + ': Es gibt mehrere Nebel-Tabellen (nur die erste zählt).', go); tabs.fog = true; if (!(m.fogSight > 0)) warn(n + ': Nebel-Tabelle, aber die Karte hat keinen Nebel (Sichtweite 0).', go); }
      else if (t.method === 'fish') { if (tabs.fish) warn(n + ': Es gibt mehrere Angel-Tabellen (nur die erste zählt).', go); tabs.fish = true; if (!hasWater) warn(n + ': Angel-Tabelle "' + (t.name || '') + '", aber kein Wasser auf der Karte.', go); }
      else { if (tabs[t.zone]) warn(n + ': Für Zone ' + t.zone + ' gibt es mehrere Begegnungstabellen (nur die erste zählt).', go); tabs[t.zone] = true; }
      if (!(t.slots || []).length) warn(n + ': Begegnungstabelle "' + (t.name || t.zone) + '" enthält keine Monster.', go); if (!(t.rate > 0)) warn(n + ': Begegnungstabelle "' + (t.name || t.zone) + '" hat die Rate 0.', go);
      for (const s of t.slots || []) { if (!has('monsters', s.species)) err(n + ': Begegnung mit unbekanntem Monster "' + s.species + '".', go); if ((s.min | 0) > (s.max | 0)) warn(n + ': Begegnung ' + s.species + ' hat Mindestlevel > Maximallevel.', go); if (!(s.min >= 1) || s.max > MAX_LEVEL) warn(n + ': Begegnung ' + s.species + ' hat ein ungültiges Level.', go); }
    }
    if (hasGrass && !tabs[1]) warn(n + ': Es gibt hohes Gras, aber keine Begegnungstabelle für Zone 1.', go);
    for (const z in zones) if (!tabs[z]) warn(n + ': Zone ' + z + ' ist auf der Karte eingezeichnet, hat aber keine Begegnungstabelle.', go);
  });
  // --- Bedingungen und Aktionen (alle Tabellen) ---
  const flagsSet = {}, flagsUsed = {}, varsSet = {}, varsUsed = {};
  if (meta.dexFlag) flagsUsed[meta.dexFlag] = goMeta;
  Editor.walkScripts((kind, o, w) => {
    try {
    const defs = kind === 'cond' ? Cond.defs : Act.defs, d = defs[o.k], what = w.label + ': ' + (kind === 'cond' ? 'Bedingung' : 'Aktion');
    if (!d) { err(what + ' unbekannter Art "' + o.k + '" (fehlerhaftes Ereignis).', w); return; }
    for (const f of d.fields) {
      const v = o[f.k];
      if (f.t === 'ref') { if (v == null || v === '' || v === 0) { if (!f.opt) err(what + ' "' + d.label + '": Feld "' + f.label + '" ist leer.', w); } else if (f.ref === 'tiles' ? !Data.tile(v) : !has(f.ref, v)) err(what + ' "' + d.label + '": ' + (TITLES[f.ref] || f.ref) + ' "' + v + '" existiert nicht.', w); }
      else if (f.t === 'flag') { if (!v) err(what + ' "' + d.label + '": Flag-Name fehlt.', w); else if (o.k === 'setFlag') flagsSet[v] = true; else flagsUsed[v] = w; }
      else if (f.t === 'var') { if (!v) err(what + ' "' + d.label + '": Variablenname fehlt.', w); else if (kind === 'act') varsSet[v] = true; else varsUsed[v] = w; }
      else if (f.t === 'npc' && v && v !== 'player' && w.map) { const m = Data.map(o.map || w.map); if (m && !(m.npcs || []).some(n => n.id === v)) warn(what + ' "' + d.label + '": NPC "' + v + '" gibt es auf der Karte "' + m.id + '" nicht.', w); }
      else if (f.t === 'op' && v && !OPS[v]) err(what + ' "' + d.label + '": ungültiger Vergleich "' + v + '".', w);
      else if (f.t === 'area' && o.k === 'say' && !String(v || '').trim()) warn(what + ' "Dialog anzeigen" hat keinen Text.', w);
    }
    if (o.k === 'teleport') { const t = Data.map(o.map); if (t) { if (w.map) (edges[w.map] = edges[w.map] || []).push(t.id); if (o.x < 0 || o.y < 0 || o.x >= t.w || o.y >= t.h) err(what + ' "Teleport": Ziel (' + o.x + ', ' + o.y + ') liegt ausserhalb von "' + t.name + '".', w); } }
    if (o.k === 'setTile') { const t = Data.map(o.map || w.map); if (t && (o.x < 0 || o.y < 0 || o.x >= t.w || o.y >= t.h)) err(what + ' "Tile ändern": Position liegt ausserhalb der Karte.', w); }
    } catch (x) { err(w.label + ': beschädigte ' + (kind === 'cond' ? 'Bedingung' : 'Aktion') + ' (' + x.message + ').', w); }
  });
  for (const f in flagsUsed) if (!flagsSet[f] && f.indexOf('once|') !== 0) warn('Das Flag "' + f + '" wird abgefragt, aber nirgends gesetzt.', flagsUsed[f]);
  for (const v in varsUsed) if (!varsSet[v]) warn('Die Variable "' + v + '" wird abgefragt, aber nirgends verändert.', varsUsed[v]);
  // --- Erreichbarkeit der Karten ab Spielstart ---
  if (sm) { const st = [sm.id]; reach[sm.id] = true; while (st.length) for (const o of edges[st.pop()] || []) if (!reach[o]) { reach[o] = true; st.push(o); } for (const m of rows('maps')) if (!reach[m.id]) warn('Karte "' + m.name + '" (' + m.id + ') ist vom Spielstart aus über keinen Übergang erreichbar (fehlende Kartenverbindung).', { page: 'maps', map: m.id }); }
  // --- Trainer/Shops/Quests, die nirgends vorkommen ---
  const usedTr = {}, usedShop = {}, usedQuest = {};
  for (const m of rows('maps')) for (const n of m.npcs || []) if (n && n.trainer) usedTr[n.trainer] = true;
  Editor.walkScripts((kind, o) => { if (o.k === 'battle') usedTr[o.trainer] = true; if (o.k === 'shop') usedShop[o.shop] = true; if (o.k === 'startQuest') usedQuest[o.quest] = true; });
  for (const t of rows('trainers')) if (!usedTr[t.id]) warn('Trainer "' + t.name + '" (' + t.id + ') ist keinem NPC und keinem Ereignis zugewiesen.', { page: 'trainers', id: t.id });
  for (const s of rows('shops')) if (!usedShop[s.id]) warn('Shop "' + s.name + '" wird von keinem NPC geöffnet.', { page: 'shops', id: s.id });
  for (const q of rows('quests')) if (!usedQuest[q.id]) warn('Quest "' + q.name + '" wird nirgends gestartet.', { page: 'quests', id: q.id });
  // --- Textlängen: Die Engine schneidet zu lange Texte ab, damit nichts über Rahmen hinausläuft. Hier wird davor gewarnt. ---
  const lines = (t, n) => UI.wrap(String(t || ''), n).length;
  for (const m of rows('monsters')) { const go = { page: 'monsters', id: m.id }; if (m.colors && !/^\s*#[0-9a-f]{6}(\s+#[0-9a-f]{6}){3}\s*$/i.test(m.colors)) warn('Monster "' + m.name + '": Farben bitte als vier Farbcodes angeben, z.B. #fff1d6 #f39a3c #b8452a #2a1410 (sonst gelten die Farben des Typs).', go); if ((m.kind || '').length > 10) warn('Monster "' + m.name + '": Monsterart länger als 10 Zeichen (wird im Lexikon abgeschnitten).', go); if (lines(m.desc, 18) > 7) warn('Monster "' + m.name + '": Lexikontext länger als 7 Zeilen à 18 Zeichen (wird abgeschnitten).', go); }
  for (const i of rows('items')) { const go = { page: 'items', id: i.id }; if ((i.name || '').length > 12) warn('Gegenstand "' + i.name + '": Name länger als 12 Zeichen (wird in Listen abgeschnitten).', go); if (lines(i.desc, 18) > 3) warn('Gegenstand "' + i.name + '": Beschreibung länger als 3 Zeilen à 18 Zeichen (wird abgeschnitten).', go); }
  for (const m of rows('maps')) if ((m.name || '').length > 18) warn('Karte "' + m.id + '": Name länger als 18 Zeichen (Ortsanzeige wird abgeschnitten).', { page: 'maps', map: m.id });
  for (const g of rows('gyms')) if (g.badge && (g.badge.name || '').length > 15) warn('Arena "' + g.name + '": Medaillenname länger als 15 Zeichen (wird abgeschnitten).', { page: 'gyms', id: g.id });
  for (const q of rows('quests')) if ((q.name || '').length > 17) warn('Quest "' + q.name + '": Name länger als 17 Zeichen (wird im Trainerpass abgeschnitten).', { page: 'quests', id: q.id });
  out.sort((a, b) => (a.level === b.level ? 0 : a.level === 'error' ? -1 : 1));
  return out;
};

// Dialog + Download einer zeitlich begrenzten Testversion (siehe Project.buildTrialHTML und Trial).
Editor.exportTrial = async function () {
  const v = await Editor.dialog({
    title: 'Testversion exportieren', ok: 'Exportieren',
    text: 'Erzeugt eine eigene HTML-Datei für Tester. Sie läuft ab dem ersten Start die angegebene Zeit und sperrt sich danach. Der Editor ist darin gesperrt.',
    fields: [{ k: 'hours', label: 'Laufzeit ab dem ersten Start (Stunden)', t: 'int', min: 1, max: 8760 }, { k: 'days', label: 'Datei verfällt spätestens nach (Tagen ab heute)', t: 'int', min: 0, max: 3650 }],
    values: { hours: 24, days: 7 }
  });
  if (!v) return;
  Editor.flush();
  try { Project.exportTrial(v.hours, v.days); Editor.snap = JSON.stringify(DB); Editor.toast('Testversion exportiert: ' + Project.fileBase() + '_Testversion.html (' + (+v.hours || 24) + ' Stunden Laufzeit)'); }
  catch (e) { Editor.alert('Export fehlgeschlagen: ' + e.message); }
  Editor.updateStatus();
};
