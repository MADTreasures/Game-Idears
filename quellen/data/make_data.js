// Baut das komplette Projekt-JSON des Grundspiels aus Grafik-, Audio- und Inhaltsmodulen.
'use strict';
const tilesArt = require('../art/art_tiles.js'), charsArt = require('../art/art_chars.js'), monArt = require('../art/art_mon.js'), audio = require('../art/audio_data.js');
const ART2 = ['art_tiles2', 'art_chars2', 'art_mon2a', 'art_mon2b', 'art_mon2c', 'art_ramboss', 'art_bike', 'art_mon3a', 'art_mon3b', 'art_mon3c', 'art_moor', 'art_expr1', 'art_expr2', 'art_expr3', 'art_expr4', 'art_mon4a', 'art_mon4b', 'art_mon4c', 'art_mon4d', 'art_chars3', 'art_krone', 'art_donrath'].filter(n => require('fs').existsSync(require('path').join(__dirname, '..', 'art', n + '.js'))).map(n => require('../art/' + n + '.js').sprites);
const C = require('./content.js');
// [id, sprite-Kurzname, Anzeigename, solid, kind, frames]
const TILE_DEFS = [
  [1, 'grass', 'Rasen', 0], [2, 'grass2', 'Rasen mit Halmen', 0], [3, 'path', 'Weg', 0], [4, 'tallgrass', 'Hohes Gras', 0, 'grass', ['t_tallgrass', 't_tallgrass_b'], 34],
  [5, 'flower_a', 'Blumen', 0, '', ['t_flower_a', 't_flower_b']], [6, 'water_a', 'Wasser', 1, 'water', ['t_water_a', 't_water_b', 't_water_c'], 24],
  [7, 'tree', 'Baum', 1, '', ['t_tree', 't_tree_b'], 52], [8, 'bush', 'Busch', 1], [9, 'rock', 'Fels', 1], [10, 'fence', 'Zaun', 1], [11, 'sign', 'Schild', 1], [12, 'ledge', 'Sprungkante', 1, 'ledge'],
  [13, 'mailbox', 'Briefkasten', 1], [14, 'cave', 'Höhleneingang', 0],
  [20, 'roof_l', 'Dach links', 1], [21, 'roof_m', 'Dach Mitte', 1], [22, 'roof_r', 'Dach rechts', 1], [23, 'roof_bl', 'Traufe links', 1], [24, 'roof_bm', 'Traufe Mitte', 1], [25, 'roof_br', 'Traufe rechts', 1],
  [26, 'wall_l', 'Hauswand links', 1], [27, 'wall_m', 'Hauswand', 1], [28, 'wall_r', 'Hauswand rechts', 1], [29, 'wall_win', 'Hauswand mit Fenster', 1], [30, 'door', 'Haustür', 0],
  [31, 'sign_heal', 'Emblem Heilzentrum', 1], [32, 'sign_shop', 'Emblem Shop', 1], [33, 'sign_gym', 'Emblem Arena', 1], [34, 'sign_lab', 'Emblem Labor', 1],
  [40, 'floor_wood', 'Dielenboden', 0], [41, 'floor_tile', 'Fliesenboden', 0], [42, 'floor_gym', 'Arenaboden', 0], [43, 'carpet', 'Fussmatte', 0],
  [44, 'wall_in', 'Innenwand', 1], [45, 'wall_in_win', 'Innenwand mit Fenster', 1], [46, 'wall_in_pic', 'Innenwand mit Bild', 1],
  [47, 'bed_top', 'Bett (oben)', 1], [48, 'bed_bot', 'Bett (unten)', 1], [49, 'pc', 'Computer', 1], [50, 'tv', 'Fernseher', 1], [51, 'table', 'Tisch', 1], [52, 'stool', 'Hocker', 1],
  [53, 'shelf_top', 'Regal (oben)', 1], [54, 'shelf_bot', 'Regal (unten)', 1], [55, 'plant', 'Topfpflanze', 1], [56, 'stairs_up', 'Treppe hoch', 0, 'stairs'], [57, 'stairs_down', 'Treppe runter', 0, 'stairs'],
  [58, 'counter_l', 'Tresen links', 1, 'counter'], [59, 'counter_m', 'Tresen Mitte', 1, 'counter'], [60, 'counter_r', 'Tresen rechts', 1, 'counter'], [61, 'healer', 'Heilstation', 1, 'counter'],
  [62, 'goods', 'Warenregal', 1], [63, 'machine', 'Apparat', 1], [64, 'basket', 'Tisch mit Körbchen', 1], [65, 'statue', 'Statue', 1], [66, 'dogbed', 'Hundekörbchen', 1], [67, 'black', 'Leere (schwarz)', 1],
  // --- Erweiterung 1.1: neue Böden, Objekte (transparent, passen auf jeden Boden), zweiter Gebäudestil ---
  [70, 'sand', 'Sand', 0], [71, 'pave', 'Pflaster', 0], [72, 'road', 'Strasse', 0], [73, 'snow', 'Schnee', 0], [74, 'dirt', 'Erde', 0], [75, 'floor_office', 'Büroteppich', 0], [76, 'floor_plastic', 'Kunststoffboden', 0],
  [77, 'deepsnow', 'Tiefschnee', 0, 'grass', ['t_deepsnow', 't_deepsnow_b'], 40], [78, 'drygrass', 'Dürres Gras', 0, 'grass', ['t_drygrass', 't_drygrass_b'], 40],
  [80, 'junk', 'Schrotthaufen', 1], [81, 'bin', 'Mülltonne', 1], [82, 'bottles', 'Flaschen', 1], [83, 'bench', 'Bank', 1], [84, 'lamp', 'Laterne', 1], [85, 'well', 'Brunnen', 1], [86, 'bonestatue', 'Knochenstatue', 1],
  [87, 'cheese', 'Käselaib', 1], [88, 'crate', 'Kiste', 1], [89, 'minecart', 'Lore', 1], [90, 'pine', 'Tanne', 1], [91, 'snowrock', 'Schneefels', 1], [92, 'hydrant', 'Hydrant', 1], [93, 'flowerpot', 'Blumenkübel', 1],
  [94, 'stall', 'Marktstand', 1], [95, 'perch', 'Vogelstange', 1], [96, 'recycle', 'Recyclingtonne', 1], [97, 'desk', 'Schreibtisch', 1], [98, 'cabinet', 'Aktenschrank', 1], [99, 'papers', 'Papierstapel', 1],
  [100, 'cheeseshelf', 'Käseregal', 1], [101, 'pot', 'Fonduetopf', 1], [102, 'tree_rod', 'Baum mit Angel', 1],
  [103, 'sign_x', 'Schild (frei)', 1], [104, 'fence_x', 'Zaun (frei)', 1], [105, 'rock_x', 'Fels (frei)', 1], [106, 'bush_x', 'Busch (frei)', 1], [107, 'mailbox_x', 'Briefkasten (frei)', 1],
  [110, 'roof2_l', 'Flachdach links', 1], [111, 'roof2_m', 'Flachdach Mitte', 1], [112, 'roof2_r', 'Flachdach rechts', 1], [113, 'roof2_bl', 'Dachkante links', 1], [114, 'roof2_bm', 'Dachkante Mitte', 1], [115, 'roof2_br', 'Dachkante rechts', 1],
  [116, 'wall2_l', 'Ziegelwand links', 1], [117, 'wall2_m', 'Ziegelwand', 1], [118, 'wall2_r', 'Ziegelwand rechts', 1], [119, 'wall2_win', 'Ziegelwand mit Fenster', 1], [120, 'door2', 'Eingang (Block)', 0],
  [121, 'sign_fish', 'Emblem Angler', 1], [122, 'sign_cheese', 'Emblem Käse', 1], [123, 'sign_office', 'Emblem Amt', 1], [124, 'sign_plastic', 'Emblem Recycling', 1],
  // --- Höhle (Rätselräume) und Velowerkstatt ---
  [130, 'cave_floor', 'Höhlenboden', 0], [131, 'cave_wall', 'Höhlenwand', 1], [132, 'cave_wall_b', 'Höhlenwand (Front)', 1], [133, 'torch_a', 'Wandfackel', 1, '', ['t_torch_a', 't_torch_b'], 12],
  [134, 'plate', 'Druckplatte', 0], [135, 'plate_on', 'Druckplatte (gedrückt)', 0], [136, 'cave_door', 'Höhlenausgang', 0], [137, 'cliff', 'Felswand', 1], [138, 'tablet', 'Steintafel', 1], [139, 'pedestal', 'Steinsockel', 1],
  [140, 'sign_bike', 'Emblem Velowerkstatt', 1], [141, 'workbench', 'Werkbank', 1], [142, 'tires', 'Reifenstapel', 1], [143, 'toolwall', 'Werkzeugwand', 1],
  // --- Nebelmoor (Version 1.2) ---
  [150, 'moor', 'Moorboden', 0], [151, 'swamp_a', 'Sumpfwasser', 1, 'water', ['t_swamp_a', 't_swamp_b'], 30], [152, 'deadtree', 'Kahler Baum', 1, '', ['t_deadtree', 't_deadtree_b'], 64], [153, 'oldstone', 'Gedenkstein', 1],
  [154, 'lantern_a', 'Laterne', 1, '', ['t_lantern_a', 't_lantern_b'], 16], [155, 'reed', 'Schilf', 1], [156, 'pumpkin', 'Kürbis', 1], [157, 'sign_ghost', 'Emblem Spuk-Arena', 1],
  [158, 'floor_spook', 'Alte Dielen', 0], [159, 'candle', 'Kerzenständer', 1], [160, 'crystal', 'Kristallkugel', 1], [161, 'curtain', 'Wand mit Vorhang', 1],
  [162, 'ice', 'Eis (rutschig)', 0, 'ice'],
  // --- Sturmwald (Version 1.4) ---
  [170, 'flagstone', 'Steinplatten', 0], [171, 'ruin_col', 'Säulenstumpf', 1], [172, 'ruin_wall', 'Ruinenmauer', 1]
];
const CHARSETS = [['mama', 'Mama des Rivalen'], ['figaro', 'Meister Figaro'], ['frieda', 'Meisterin Frieda'], ['volt', 'Meister Volt'], ['lin', 'Meisterin Lin'], ['selma', 'Selma'], ['medium', 'Medium'], ['ghostfan', 'Geisterfan'], ['bike', 'Spieler auf dem Velo'], ['falk', 'Falk'], ['polly', 'Polly'], ['urs', 'Urs'], ['stempel', 'Dr. Stempel'], ['worker', 'Arbeiter'], ['office', 'Beamter'], ['senn', 'Senn'], ['fisher', 'Angler'], ['teen', 'Teenie'], ['punk', 'Punk'], ['kid', 'Kind'], ['sailor', 'Matrose'], ['hero', 'Spieler'], ['rival', 'Rivale'], ['mom', 'Mutter'], ['prof', 'Professor'], ['boy', 'Junge'], ['girl', 'Mädchen'], ['man', 'Mann'], ['woman', 'Frau'], ['oldman', 'Opa'], ['oldwoman', 'Oma'], ['nurse', 'Pflegerin'], ['clerk', 'Verkäufer'], ['digger', 'Gräber'], ['leader', 'Arenaleiterin']];

module.exports = function makeData() {
  const sprites = Object.assign({}, tilesArt.sprites, charsArt.sprites, monArt.sprites, ...ART2);
  for (const k in sprites) sprites[k] = { w: sprites[k].w, h: sprites[k].h, px: sprites[k].px.slice() };
  // Freigestellte Varianten alter Objekte: der Rasen-Hintergrund (vom Rand her zusammenhängend) wird durchsichtig, damit sie auf Schnee, Pflaster usw. passen.
  const cutout = (src, dst) => {
    const s = sprites[src], g = sprites.t_grass, w = s.w, h = s.h, px = s.px.map(r => r.split('')), seen = new Set(), st = [];
    const bg = (x, y) => px[y][x] === g.px[y][x] || px[y][x] === '1';
    for (let i = 0; i < w; i++) { st.push([i, 0], [i, h - 1]); } for (let j = 0; j < h; j++) { st.push([0, j], [w - 1, j]); }
    while (st.length) { const [x, y] = st.pop(), k = y * w + x; if (x < 0 || y < 0 || x >= w || y >= h || seen.has(k) || !bg(x, y)) continue; seen.add(k); st.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]); }
    for (const k of seen) px[Math.floor(k / w)][k % w] = '.';
    sprites[dst] = { w, h, px: px.map(r => r.join('')) };
  };
  for (const n of ['sign', 'fence', 'rock', 'bush', 'mailbox']) cutout('t_' + n, 't_' + n + '_x');
  // Tiefschnee und dürres Gras (Begegnungszonen auf Schnee bzw. Erde): Büschel auf den Bodenkacheln, zwei Frames zum Wogen.
  const tufts = (src, dst, shift, a, b) => {
    const px = sprites[src].px.map(r => r.split(''));
    for (const [x, y] of [[1, 3], [6, 1], [11, 4], [3, 9], [9, 10], [13, 12], [6, 14]]) {
      const put = (dx, dy, c) => { const X = x + dx, Y = y + dy; if (X >= 0 && X < 16 && Y >= 0 && Y < 16) px[Y][X] = c; };
      put(0, 0, a); put(1, -1 + 0, b); put(2, 0, a); put(1, 0, a); put(shift ? 2 : 0, -1, b); put(1, 1, a); put(shift ? 3 : -1, -1, shift ? '.' : '.');
    }
    sprites[dst] = { w: 16, h: 16, px: px.map(r => r.join('').replace(/\./g, sprites[src].px[0][0])) };
  };
  // Eisfläche (Rutschrätsel): heller Grund mit schrägen Glanzstreifen
  sprites.t_ice = { w: 16, h: 16, px: Array.from({ length: 16 }, (_, y) => Array.from({ length: 16 }, (_, x) => ((x + y) % 16 === 3 && y > 1 && y < 9) || ((x + y) % 16 === 5 && y > 3 && y < 7) || ((x + y) % 16 === 12 && y > 8 && y < 14) ? '1' : (x * 7 + y * 13) % 61 === 0 ? '2' : '0').join('')) };
  // Figuren blinzeln (Blick nach unten, stehend): bei allen Figuren mit dem üblichen Augenraster wird die obere Augenreihe zu Haut.
  for (const k of Object.keys(sprites)) {
    if (!/^c_.*_d0$/.test(k) || sprites[k].w !== 16) continue; const p = sprites[k].px, g = (x, y) => p[y][x];
    if (!(g(6, 5) === '3' && g(9, 5) === '3' && g(6, 6) === '3' && g(9, 6) === '3' && g(7, 5) !== '3' && g(8, 5) !== '3' && g(5, 5) !== '3' && g(10, 5) !== '3')) continue;
    const px = p.slice(), skin = g(7, 5); px[5] = px[5].substr(0, 6) + skin + px[5].substr(7, 2) + skin + px[5].substr(10); sprites[k + '_blink'] = { w: 16, h: sprites[k].h, px: px };
  }
  // Grosses Spielerbild (Trainerpass): Augen zu
  if (sprites.tr_hero) { const px = sprites.tr_hero.px.slice(), set = (y, xs, ch) => { const r = px[y].split(''); xs.forEach(x => { r[x] = ch; }); px[y] = r.join(''); }; set(12, [15, 16, 23, 24], '0'); set(13, [15, 16, 23, 24], '0'); set(14, [14, 15, 16, 17, 22, 23, 24, 25], '3'); sprites.tr_hero_blink = { w: sprites.tr_hero.w, h: sprites.tr_hero.h, px: px }; }
  // Mimik-Bilder (Blinzeln / getroffen) den Monstern zuordnen, wenn es sie gibt
  for (const m of C.monsters) { const f = m.sprites.front; if (sprites[f + '_blink']) m.sprites.blink = f + '_blink'; if (sprites[f + '_hurt']) m.sprites.ouch = f + '_hurt'; }
  tufts('t_snow', 't_deepsnow', 0, '2', '1'); tufts('t_snow', 't_deepsnow_b', 1, '2', '1'); tufts('t_dirt', 't_drygrass', 0, '3', '2'); tufts('t_dirt', 't_drygrass_b', 1, '3', '2');
  // Grossbuchstaben-Umlaute höher zeichnen (Punkte in Zeile 0, Buchstabe ab Zeile 1), damit sie sich von ä/ö/ü unterscheiden.
  const font = Object.assign({}, tilesArt.font, {
    'Ä': ['.#..#...', '..##....', '.#..#...', '#....#..', '######..', '#....#..', '#....#..', '........'],
    'Ö': ['.#..#...', '.####...', '#....#..', '#....#..', '#....#..', '#....#..', '.####...', '........'],
    'Ü': ['.#..#...', '#....#..', '#....#..', '#....#..', '#....#..', '#....#..', '.####...', '........']
  });
  const glyphs = {};
  for (const ch in font) glyphs[ch] = font[ch].map(r => parseInt(r.replace(/#/g, '1').replace(/\./g, '0'), 2).toString(16).padStart(2, '0')).join('');
  const tiles = TILE_DEFS.map(d => { const t = { id: d[0], name: d[2], sprite: 't_' + d[1], solid: !!d[3], kind: d[4] || '' }; if (d[5]) t.frames = d[5]; if (d[6]) t.speed = d[6]; for (const f of t.frames || []) if (!sprites[f]) throw new Error('Tile-Frame fehlt: ' + f); if (!sprites[t.sprite]) throw new Error('Tile-Sprite fehlt: ' + t.sprite); return t; });
  const T = {}; TILE_DEFS.forEach(d => { T[d[1]] = d[0]; });
  const charsets = CHARSETS.map(([id, name]) => ({ id, name, d: ['c_' + id + '_d0', 'c_' + id + '_d1'], u: ['c_' + id + '_u0', 'c_' + id + '_u1'], s: ['c_' + id + '_s0', 'c_' + id + '_s1'] }));
  const { maps, prefabs } = require('./maps.js')(T);
  // Textlängen prüfen, damit im Grundspiel nichts über Rahmen hinausläuft.
  const wrap = (t, n) => { const out = []; let line = ''; for (const w of String(t).split(' ')) { if (!line) line = w; else if (line.length + 1 + w.length <= n) line += ' ' + w; else { out.push(line); line = w; } } out.push(line); return out; };
  // Die Monster heissen im Spiel ANIMORA(S): alle Spieltexte werden hier umbenannt (Regeln in data/animora.js), vor den Längenprüfungen.
  { const A = require('./animora.js'); A.walk(C, null, ''); A.walk(maps, null, ''); }
  const tooLong = [];
  for (const m of C.monsters) { if (m.name.length > 10) tooLong.push('Monstername ' + m.name); if ((m.kind || '').length > 10) tooLong.push('Monsterart ' + m.kind); if (wrap(m.desc, 18).length > 7) tooLong.push('Lexikontext ' + m.name); }
  for (const m of C.moves) if (m.name.length > 12) tooLong.push('Attackenname ' + m.name);
  for (const i of C.items) { if (i.name.length > 12) tooLong.push('Itemname ' + i.name); if (wrap(i.desc, 18).length > 3) tooLong.push('Itembeschreibung ' + i.name + ' (' + wrap(i.desc, 18).length + ' Zeilen)'); }
  for (const m of maps) if (m.name.length > 18) tooLong.push('Kartenname ' + m.name);
  for (const g of C.gyms) if (g.badge.name.length > 15) tooLong.push('Medaillenname ' + g.badge.name);
  for (const q of C.quests) if (q.name.length > 17) tooLong.push('Questname ' + q.name);
  for (const t of C.trainers) if (((t.cls || '') + ' ' + t.name).length > 18) tooLong.push('Trainername ' + t.name);
  // Auswahl-Optionen (Aktion "choice") werden im Spiel auf 17 Zeichen gekürzt
  { const walk = (o, where) => { if (Array.isArray(o)) o.forEach(x => walk(x, where)); else if (o && typeof o === 'object') { if (o.k === 'choice') String(o.options || '').split(';').forEach(t => { if (t.trim().length > 17) tooLong.push('Auswahl-Option "' + t.trim() + '" (' + where + ')'); }); Object.keys(o).forEach(k => walk(o[k], where)); } }; for (const m of maps) { walk(m.events, m.id); walk(m.npcs, m.id); } }
  if (tooLong.length) throw new Error('Zu lange Texte:\n  ' + tooLong.join('\n  '));
  // Referenzen prüfen: fehlende Sprites oder IDs fallen so schon beim Bauen auf.
  // Bilder gestrichener Arten (stehen noch in den Grafik-Modulen) nicht ins Spiel übernehmen
  for (const k of Object.keys(sprites)) if (/^mon_(pudelox|kneifel|zangar|heckli|trimmor)_/.test(k)) delete sprites[k];
  // Jedes Animora braucht Mimik-Bilder (Blinzeln / getroffen) – ausser im Platzhalter-Modus
  if (!process.env.LM_PLACEHOLDER) for (const m of C.monsters) for (const k of ['_blink', '_hurt']) if (!sprites[m.sprites.front + k]) { console.error('FEHLT: ' + m.sprites.front + k); process.exitCode = 1; }
  // Platzhalter (nur mit LM_PLACEHOLDER=1, für Zwischenstände während neue Grafiken entstehen): fehlende Bilder werden ersetzt und gemeldet.
  const placeholders = [];
  if (process.env.LM_PLACEHOLDER) {
    for (const m of C.monsters) for (const k of ['front', 'back', 'icon']) if (!sprites[m.sprites[k]]) { sprites[m.sprites[k]] = sprites['mon_nagri_' + k]; placeholders.push(m.sprites[k]); }
    for (const [id] of CHARSETS) for (const f of ['d0', 'd1', 'u0', 'u1', 's0', 's1']) if (!sprites['c_' + id + '_' + f]) { sprites['c_' + id + '_' + f] = sprites['c_leader_' + f]; placeholders.push('c_' + id + '_' + f); }
    for (const t of C.trainers) if (t.sprite && !sprites[t.sprite]) { sprites[t.sprite] = sprites.tr_leader; placeholders.push(t.sprite); }
    if (placeholders.length) console.error('PLATZHALTER für ' + placeholders.length + ' fehlende Bilder: ' + placeholders.slice(0, 8).join(', ') + ' ...');
  }
  const miss = [], csIds = new Set(CHARSETS.map(c => c[0])), ids = t => new Set(C[t].map(o => o.id));
  const monIds = ids('monsters'), itemIds = ids('items'), trIds = ids('trainers'), shopIds = ids('shops'), questIds = ids('quests'), gymIds = ids('gyms'), mapIds = new Set(maps.map(m => m.id));
  for (const [id] of CHARSETS) for (const f of ['d0', 'd1', 'u0', 'u1', 's0', 's1']) if (!sprites['c_' + id + '_' + f]) miss.push('Charset-Sprite c_' + id + '_' + f);
  for (const m of C.monsters) { for (const k in m.sprites) if (!sprites[m.sprites[k]]) miss.push('Monster-Sprite ' + m.sprites[k]); if (m.hurt) for (const k of ['front', 'back']) if (!sprites[m.hurt[k]]) miss.push('Monster-Sprite ' + m.hurt[k]); }
  for (const [tab, rows] of [['Attacke', C.moves], ['Monster', C.monsters], ['Gegenstand', C.items], ['Trainer', C.trainers], ['Quest', C.quests], ['Typ', C.types]]) { const seen = new Set(); for (const r of rows) { if (seen.has(r.id)) miss.push(tab + ' doppelt vergeben: ' + r.id); seen.add(r.id); } }
  for (const i of C.items) if (i.sprite && !sprites[i.sprite]) miss.push('Item-Sprite ' + i.sprite);
  for (const i of C.items) if (i.teachFor) { if (!C.monsters.some(m => m.id === i.teachFor)) miss.push('Lehr-Gegenstand ' + i.id + ': Monster ' + i.teachFor); for (const mv of i.teachMoves || []) if (!C.moves.some(m => m.id === mv)) miss.push('Lehr-Gegenstand ' + i.id + ': Attacke ' + mv); }
  for (const t of C.trainers) { if (!csIds.has(t.charset)) miss.push('Trainer-Charset ' + t.charset); if (t.sprite && !sprites[t.sprite]) miss.push('Trainer-Bild ' + t.sprite); }
  for (const g of C.gyms) { if (!sprites[g.badge.sprite]) miss.push('Medaille ' + g.badge.sprite); if (!mapIds.has(g.map)) miss.push('Arena-Karte ' + g.map); }
  const walk = (o, where) => {
    if (Array.isArray(o)) return o.forEach(x => walk(x, where)); if (!o || typeof o !== 'object') return;
    if (o.k) {
      if (o.item && !itemIds.has(o.item)) miss.push(where + ': Item ' + o.item); if (o.species && !monIds.has(o.species)) miss.push(where + ': Monster ' + o.species);
      if (o.trainer && typeof o.trainer === 'string' && !trIds.has(o.trainer)) miss.push(where + ': Trainer ' + o.trainer); if (o.shop && !shopIds.has(o.shop)) miss.push(where + ': Shop ' + o.shop);
      if (o.quest && !questIds.has(o.quest)) miss.push(where + ': Quest ' + o.quest); if (o.gym && !gymIds.has(o.gym)) miss.push(where + ': Arena ' + o.gym);
    }
    for (const k in o) walk(o[k], where);
  };
  for (const m of maps) {
    for (const n of m.npcs) { if (!csIds.has(n.charset)) miss.push(m.id + '/' + n.id + ': Charset ' + n.charset); if (n.trainer && !trIds.has(n.trainer)) miss.push(m.id + '/' + n.id + ': Trainer ' + n.trainer); walk(n.pages, m.id + '/' + n.id); walk(n.visibleIf, m.id + '/' + n.id); }
    for (const e of m.events) { if (e.sprite && !sprites[e.sprite]) miss.push(m.id + '/' + e.id + ': Sprite ' + e.sprite); walk(e.pages, m.id + '/' + e.id); walk(e.visibleIf, m.id + '/' + e.id); }
    for (const w of m.warps) if (!mapIds.has(w.toMap)) miss.push(m.id + ': Warp nach ' + w.toMap);
    for (const t of m.encounters) for (const sl of t.slots) if (!monIds.has(sl.species)) miss.push(m.id + ': Begegnung ' + sl.species);
    for (const d in m.connections) if (!mapIds.has(m.connections[d].map)) miss.push(m.id + ': Verbindung ' + m.connections[d].map);
  }
  walk(C.gyms, 'Arenen'); walk(C.quests, 'Quests'); walk(C.shops, 'Shops');
  if (miss.length) throw new Error('Fehlende Referenzen:\n  ' + miss.join('\n  '));
  const meta = Object.assign({}, C.meta, { savedAt: Date.now() });
  // HD-Bilder (Version 1.5): neu gezeichnete Animoras aus hd/mon/<id>.js
  const HD = require('../hd/build_hd.js')(C.monsters); console.log('HD-Bilder: ' + HD.done.length + ' von ' + C.monsters.length + ' Animoras');
  // Farben der Spielwelt (BILDER FARBIG): Palette je Grafik
  const FW = require('./farbwelt.js')({ tiles, sprites, charsets }); if (FW.missTiles.length) { console.error('Kacheln ohne Farbregel: ' + FW.missTiles.join(', ')); process.exitCode = 1; }
  return {
    format: 'leinenmeister-project', version: 1, meta, types: C.types, typeChart: C.typeChart, sprites, font: { glyphs }, tiles, prefabs, charsets,
    moves: C.moves, monsters: C.monsters, items: C.items, trainers: C.trainers, shops: C.shops, gyms: C.gyms, quests: C.quests, maps, songs: audio.songs, sfx: audio.sfx, hd: HD.hd, spal: FW.spal, sfree: FW.sfree
  };
};
