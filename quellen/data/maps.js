// Karten des Grundspiels als ASCII-Raster + Skripte. T = Zuordnung Tile-Kurzname -> Tile-ID.
// Welt: Welpenhain -> Route 1 -> Bellstadt -> Wiesenpfad -> Route 2 -> Tupperwil -> Heckengasse -> Route 3 -> Grubenau -> Geröllhang -> Route 4 -> Käsingen
//       -> Wolkensteig -> Route 5 -> Amtshausen -> Laternenweg -> Route 6 -> Nebelmoor -> Siegerstrasse -> Animora-Liga
'use strict';
module.exports = function (T) {
  // Aussenbereich. Zeichen ohne "g" übernehmen den Boden des linken Nachbarfeldes (Objekte passen sich so dem Untergrund an).
  const OUT = {
    '.': { g: 'grass' }, ',': { g: 'grass2' }, '_': { g: 'dirt' }, 'T': { g: 'grass', o: 'tree' }, 'g': { g: 'grass', d: 'tallgrass' },
    'f': { g: 'flower_a' }, 'w': { g: 'water_a' }, '=': { g: 'grass', o: 'ledge' }, 'C': { g: 'grass', o: 'cave' }, 'Z': { g: 'grass', o: 'cliff' }, 'E': { g: 'grass', o: 'tree_rod' },
    's': { g: 'sand' }, 'p': { g: 'pave' }, 'r': { g: 'road' }, 'n': { g: 'snow' }, 'd': { g: 'dirt' },
    'N': { g: 'snow', d: 'deepsnow', z: 2 }, 'D': { g: 'dirt', d: 'drygrass', z: 2 }, 'P': { g: 'snow', o: 'pine' }, 'Q': { g: 'snow', o: 'snowrock' },
    'F': { o: 'fence_x' }, 'S': { o: 'sign_x' }, 'R': { o: 'rock_x' }, 'B': { o: 'bush_x' }, 'M': { o: 'mailbox_x' },
    'J': { o: 'junk' }, 'U': { o: 'bin' }, 'O': { o: 'bottles' }, 'h': { o: 'bench' }, 'L': { o: 'lamp' }, 'W': { o: 'well' }, 'X': { o: 'bonestatue' },
    'K': { o: 'cheese' }, 'c': { o: 'crate' }, 'm': { o: 'minecart' }, 'H': { o: 'hydrant' }, 'o': { o: 'flowerpot' }, 'A': { o: 'stall' }, 'Y': { o: 'recycle' },
    'u': { g: 'moor' }, 'v': { g: 'swamp_a' }, 'I': { o: 'deadtree' }, 'l': { o: 'oldstone' }, 'i': { o: 'lantern_a' }, 'e': { o: 'reed' }, 'k': { o: 'pumpkin' },
    'x': { g: 'flagstone' }, 'V': { o: 'ruin_col' }, 'y': { o: 'ruin_wall' }
  };
  const IN = {
    'x': { g: 'black' }, 'W': { g: 'wall_in' }, 'V': { g: 'wall_in_win' }, 'P': { g: 'wall_in_pic' }, 'o': {}, 'c': { g: 'carpet' },
    'b': { o: 'bed_top' }, 'd': { o: 'bed_bot' }, 'p': { o: 'pc' }, 'v': { o: 'tv' }, 'a': { o: 'table' }, 's': { o: 'stool' }, 'k': { o: 'shelf_top' }, 'K': { o: 'shelf_bot' },
    'l': { o: 'plant' }, 'u': { o: 'stairs_up' }, 'n': { o: 'stairs_down' }, '[': { o: 'counter_l' }, '-': { o: 'counter_m' }, ']': { o: 'counter_r' }, 'h': { o: 'healer' },
    'G': { o: 'goods' }, 'm': { o: 'machine' }, 'q': { o: 'basket' }, 'X': { o: 'statue' }, 'D': { o: 'dogbed' },
    'r': { o: 'perch' }, 'Y': { o: 'recycle' }, 'e': { o: 'crate' }, 'M': { o: 'minecart' }, 'C': { o: 'cheeseshelf' }, 'z': { o: 'pot' }, 'H': { o: 'cheese' },
    't': { o: 'desk' }, 'i': { o: 'cabinet' }, 'j': { o: 'papers' }, 'J': { o: 'junk' }, 'U': { o: 'bin' }, 'O': { o: 'bottles' }, 'f': { o: 'flowerpot' },
    '#': { g: 'cave_wall' }, '=': { g: 'cave_wall_b' }, '^': { g: 'torch_a' }, '_': { g: 'plate' }, 'E': { g: 'cave_door' }, 'A': { o: 'tablet' }, 'S': { o: 'pedestal' },
    'w': { o: 'workbench' }, 'y': { o: 'tires' }, 'T': { g: 'toolwall' }, 'B': { o: 'candle' }, 'Q': { o: 'crystal' }, 'R': { g: 'curtain' }, 'F': { g: 'cave_floor' }
  };
  const tid = n => { if (!(n in T)) throw new Error('Unbekanntes Tile: ' + n); return T[n]; };
  const maps = [], errs = [];
  function mk(id, name, kind, song, rows, floor, extra) {
    const h = rows.length, w = rows[0].length, L = { ground: [], deco: [], objects: [], collision: [], encounter: [] }, leg = kind === 'outdoor' ? OUT : IN;
    rows.forEach((r, y) => {
      if (r.length !== w) { errs.push(id + ': Zeile ' + y + ' hat Länge ' + r.length + ' statt ' + w + '  ' + r); r = (r + '.'.repeat(w)).substr(0, w); }
      let prev = floor || 'grass';
      for (const ch of r) {
        const c = leg[ch]; if (!c) throw new Error(id + ': unbekanntes Zeichen "' + ch + '" in Zeile ' + y);
        const g = c.g || (kind === 'outdoor' ? prev : floor) || 'grass';
        if (kind === 'outdoor' && c.g && !c.o && c.g !== 'water_a' && c.g !== 'swamp_a') prev = c.g === 'grass2' || c.g === 'flower_a' ? 'grass' : c.g;
        L.ground.push(tid(g)); L.deco.push(c.d ? tid(c.d) : 0); L.objects.push(c.o ? tid(c.o) : 0); L.collision.push(0); L.encounter.push(c.z || 0);
      }
    });
    const m = Object.assign({ id, name, w, h, kind, song, border: kind === 'outdoor' ? tid('tree') : tid('black'), layers: L, connections: {}, npcs: [], events: [], warps: [], encounters: [] }, extra || {});
    maps.push(m); return m;
  }
  const set = (m, layer, x, y, n) => { m.layers[layer][y * m.w + x] = n ? tid(n) : 0; };
  const BUILD = {
    house: ['wall_l', 'door', 'wall_win', 'wall_r'], gym: ['wall_l', 'sign_gym', 'door', 'wall_win', 'wall_win', 'wall_r'],
    heal: ['wall_l', 'sign_heal', 'door', 'wall_win', 'wall_r'], shop: ['wall_l', 'sign_shop', 'door', 'wall_win', 'wall_r'], lab: ['wall_l', 'wall_win', 'door', 'sign_lab', 'wall_win', 'wall_r'],
    gym_ghost: ['wall_l', 'sign_ghost', 'door', 'wall_win', 'wall_win', 'wall_r'],
    fish: ['wall_l', 'sign_fish', 'door', 'wall_r'], bike: ['wall_l', 'sign_bike', 'door', 'wall_r'], gym_plastic: ['wall_l', 'sign_plastic', 'door', 'wall_win', 'wall_win', 'wall_r'],
    gym_cheese: ['wall_l', 'sign_cheese', 'door', 'wall_win', 'wall_win', 'wall_r'], gym_office: ['wall_l', 'sign_office', 'door', 'wall_win', 'wall_win', 'wall_r'],
    house2: ['wall2_l', 'door2', 'wall2_win', 'wall2_r'], block: ['wall2_l', 'wall2_win', 'door2', 'wall2_win', 'wall2_win', 'wall2_r']
  };
  function buildRows(wall) {
    const w = wall.length, s = wall[0].indexOf('wall2') === 0 ? 'roof2' : 'roof', e = (l, m, r) => wall.map((_, i) => i === 0 ? l : i === w - 1 ? r : m);
    return [e(s + '_l', s + '_m', s + '_r'), e(s + '_bl', s + '_bm', s + '_br'), wall];
  }
  // Stempelt ein Gebäude; liefert die Position der Tür.
  function building(m, type, x, y) {
    const rows = buildRows(BUILD[type]), di = BUILD[type].findIndex(n => n === 'door' || n === 'door2');
    rows.forEach((r, j) => r.forEach((n, i) => set(m, 'objects', x + i, y + j, n)));
    return { x: x + di, y: y + 2 };
  }
  let wid = 1;
  // Tür aussen <-> Fussmatte innen (beide Richtungen).
  function door(out, d, inn, cx, cy, extra) {
    out.warps.push(Object.assign({ id: 'w' + wid++, x: d.x, y: d.y, kind: 'step', toMap: inn.id, toX: cx, toY: cy, toDir: 'up', cond: [] }, extra || {}));
    inn.warps.push({ id: 'w' + wid++, x: cx, y: cy, kind: 'push', dir: 'down', toMap: out.id, toX: d.x, toY: d.y + 1, toDir: 'down', cond: [] });
  }
  // Nahtlose Verbindung zweier Karten. dir = Richtung von a aus; off = Versatz (Nachbar-Koordinate = eigene - off).
  const OPP = { north: 'south', south: 'north', east: 'west', west: 'east' };
  function link(a, dir, b, off) { a.connections[dir] = { map: b.id, offset: off }; b.connections[OPP[dir]] = { map: a.id, offset: -off }; }
  const say = t => ({ k: 'say', text: t });
  const flag = (f, not) => (not ? { k: 'flag', flag: f, not: true } : { k: 'flag', flag: f });
  const badge = (g, not) => (not ? { k: 'hasBadge', gym: g, not: true } : { k: 'hasBadge', gym: g });
  const page = (cond, acts) => ({ if: cond || [], do: acts });
  const npc = (m, id, name, charset, x, y, dir, pages, extra) => { const n = Object.assign({ id, name, x, y, charset, dir: dir || 'down', move: 'none', range: 1, trainer: '', visibleIf: [], pages: pages || [] }, extra || {}); m.npcs.push(n); return n; };
  // Einfache Person mit einem einzigen Text.
  const talk = (m, id, name, charset, x, y, dir, text, extra) => npc(m, id, name, charset, x, y, dir, [page([], [say(text)])], extra);
  const ev = (m, id, name, x, y, pages, extra) => { const e = Object.assign({ id, name, x, y, trigger: 'interact', sprite: '', solid: false, once: false, visibleIf: [], pages: pages || [] }, extra || {}); m.events.push(e); return e; };
  const sign = (m, id, x, y, text) => { set(m, 'objects', x, y, 'sign_x'); return ev(m, id, 'Schild', x, y, [page([], [say(text)])]); };
  const look = (m, id, name, x, y, text) => ev(m, id, name, x, y, [page([], [say(text)])]);
  const pouch = (m, id, x, y, item, n, extra) => ev(m, id, 'Gegenstand', x, y, [page([], [{ k: 'giveItem', item, n: n || 1 }])], Object.assign({ sprite: 's_pouch', solid: true, once: true }, extra || {}));
  const trainer = (m, id, name, charset, x, y, dir, extra) => npc(m, id, name, charset, x, y, dir, [], Object.assign({ trainer: id }, extra || {}));
  const enc = (m, zone, name, rate, slots, method) => { const t = { zone, name, rate, slots: slots.map(s => ({ species: s[0], min: s[1], max: s[2], weight: s[3] })) }; if (method) t.method = method; m.encounters.push(t); };
  const fish = (m, slots) => enc(m, 8, 'Angeln', 70, slots, 'fish');
  // Wächter, der einen Durchgang versperrt, bis eine Medaille vorliegt; danach steht er daneben.
  function guard(m, id, x, y, dir, x2, y2, dir2, gym, deny, ok) {
    talk(m, id, 'Wächter', 'man', x, y, dir, deny, { visibleIf: [badge(gym, true)] });
    talk(m, id + '_ok', 'Wächter', 'man', x2, y2, dir2, ok, { visibleIf: [badge(gym)] });
  }
  // Rivale als Trainer am Wegesrand: je nach gewähltem Starter ein anderes Team (var starter = 1..3).
  function rival(m, prefix, x, y, dir, sight) {
    ['a', 'b', 'c'].forEach((s, i) => npc(m, 'rival_' + s, '{RIVAL}', 'rival', x, y, dir, [], { trainer: prefix + '_' + s, sight: sight, visibleIf: [{ k: 'var', name: 'starter', op: '==', value: i + 1 }] }));
  }

  // ----- Standard-Innenräume ---------------------------------------------------
  function healCenter(id, town, d, visitor) {
    const m = mk(id, 'HEILZENTRUM', 'indoor', 'heilzentrum', ['WWWWPWWWWW', 'ooooooomop', '[--h--]ooo', 'oooooooooo', 'oooooooooo', 'oooocooooo'], 'floor_tile');
    door(town, d, m, 4, 5);
    npc(m, 'pflegerin', 'Pflegerin', 'nurse', 3, 1, 'down', [
      page([{ k: 'hasParty', not: true }], [say('Willkommen im Monster-Heilzentrum! Oh – du hast ja gar kein Monster dabei.')]),
      page([], [{
        k: 'ask', text: 'Willkommen im Monster-Heilzentrum! Sollen wir deine Monster gesund pflegen?',
        yes: [say('Dann nehme ich deine Monster kurz an die Leine...'), { k: 'heal' }, { k: 'setRespawn' }, say('Deine Monster sind wieder topfit! Beehre uns bald wieder!')],
        no: [say('Bis zum nächsten Mal!')]
      }])
    ]);
    ev(m, 'pc', 'Monsterspeicher', 9, 1, [page([{ k: 'hasParty' }], [say('{PLAYER} schaltet den Computer ein. Verbindung zum Monsterspeicher steht.'), { k: 'storage' }]), page([], [say('Der Computer des Heilzentrums.')])]);
    if (visitor) talk(m, 'besuch', visitor[0], visitor[1], 7, 4, 'left', visitor[2]);
    return m;
  }
  function shopMap(id, name, town, d, shopId, greet, customer) {
    const m = mk(id, name, 'indoor', 'haus', ['WWWPWWWW', 'oooGGGGG', '[-]ooooo', 'ooooGGoo', 'oooooooo', 'ooocoooo'], 'floor_tile');
    door(town, d, m, 3, 5);
    npc(m, 'verkaeufer', 'Verkäufer', 'clerk', 1, 1, 'down', [page([], [say(greet), { k: 'shop', shop: shopId }])]);
    if (customer) npc(m, 'kunde', customer[0], customer[1], 6, 4, 'up', customer[2]);
    return m;
  }
  const HOUSES = [
    ['WWVWWPWW', 'kooooovo', 'Kooaoooo', 'ooosoooo', 'ooooooDo', 'oocooooo'],
    ['WWPWWVWW', 'lookkoov', 'oooKKooo', 'ooooooao', 'oooooooo', 'oocooooo'],
    ['WWPWWVWW', 'vooooolk', 'oooooooK', 'oooaoooo', 'oooosooo', 'oocooooo'],
    ['WVWWPWWW', 'bookoofo', 'dooKoooo', 'oooooaso', 'oloooooo', 'oocooooo']
  ];
  function house(id, name, town, d, variant, floor) { const m = mk(id, name, 'indoor', 'haus', HOUSES[variant], floor || 'floor_wood'); door(town, d, m, 2, 5); return m; }
  // Arena: Zickzack-Parcours mit zwei Trainern und dem Leiter. obst = Hindernis (Zeichen aus IN), mirror = gespiegelt.
  function gymMap(id, name, town, d, floor, obst, mirror, leader, t1, t2, helperBefore, helperAfter, gymId) {
    let rows = ['WWWWPWWWW', 'XoooooooX', 'ooooooooo', 'XXXXXXooX', 'ooooooooo', 'ooooooooo', 'XooXXXXXX', 'ooooooooo', 'ooooooooo', 'XooocoooX'].map((r, y) => y === 0 ? r : r.replace(/X/g, obst));
    if (mirror) rows = rows.map((r, y) => y === 0 ? r : r.split('').reverse().join(''));
    const m = mk(id, name, 'indoor', 'arena', rows, floor), fx = x => mirror ? 8 - x : x, fd = dd => !mirror ? dd : dd === 'left' ? 'right' : dd === 'right' ? 'left' : dd;
    door(town, d, m, 4, 9);
    trainer(m, leader[0], leader[1], leader[2], 4, 1, 'down');
    trainer(m, t2[0], t2[1], t2[2], fx(5), 4, fd('right'));
    trainer(m, t1[0], t1[1], t1[2], fx(3), 7, fd('left'));
    npc(m, 'helfer', 'Arena-Helfer', 'man', fx(6), 8, fd('left'), [page([badge(gymId)], [say(helperAfter)]), page([], [say(helperBefore)])]);
    return m;
  }
  const clone = o => JSON.parse(JSON.stringify(o));

  // ===== Welpenhain (Startdorf) ==============================================
  // Hundewiese in der Dorfmitte, Labor im Nordwesten, dein Zuhause im Westen, Teich im Südosten. Ausgang nach OSTEN.
  const dorf = mk('welpenhain', 'WELPENHAIN', 'outdoor', 'dorf', [
    'TTTTTTTTTTTTTTTTTTTTTTTT',
    'T......................T',
    'T......................T',
    'T......................T',
    'T..._........f..._.....T',
    'T...______________.....T',
    'T...f...FFFFFFFF_......T',
    'T.......F.f....F_....f.T',
    'T.......F..X...F________',
    'T.......F....f.F_......T',
    'T.......FFF..FFF_......T',
    'T..._......__..._...W..T',
    'T..._______________....T',
    'T............Ewwwww....T',
    'T.,..........wwwwww..f.T',
    'T..S..........wwww.....T',
    'T,,....................T',
    'TTTTTTTTTTTTTTTTTTTTTTTT'
  ]);
  const dLab = building(dorf, 'lab', 2, 1), dRival = building(dorf, 'house', 16, 1), dHome = building(dorf, 'house', 3, 8);
  fish(dorf, [['flaschi', 4, 6, 50], ['zwickel', 4, 6, 40], ['quappel', 5, 5, 10]]);

  // ----- Innenräume Welpenhain ------------------------------------------------
  const zimmer = mk('zimmer', 'DEIN ZIMMER', 'indoor', 'haus', [
    'WWVWWPWW',
    'boopokon',
    'doooKKoo',
    'oooooooo',
    'ovoooolo',
    'oooooooo'
  ], 'floor_wood');
  set(zimmer, 'objects', 4, 2, null); set(zimmer, 'objects', 5, 1, 'shelf_top');
  const haus = mk('haus_spieler', 'DEIN ZUHAUSE', 'indoor', 'haus', [
    'WWVWWVWW',
    'koooooou',
    'Kooooolo',
    'ooaaoooo',
    'oosoooDo',
    'oocooooo'
  ], 'floor_wood');
  zimmer.warps.push({ id: 'w' + wid++, x: 7, y: 1, kind: 'step', toMap: 'haus_spieler', toX: 6, toY: 1, toDir: 'left', cond: [] });
  haus.warps.push({ id: 'w' + wid++, x: 7, y: 1, kind: 'step', toMap: 'zimmer', toX: 6, toY: 1, toDir: 'left', cond: [] });
  door(dorf, dHome, haus, 2, 5);
  ev(zimmer, 'pc', 'Computer', 3, 1, [page([{ k: 'hasParty' }], [say('{PLAYER} schaltet den Computer ein. Verbindung zum Monsterspeicher steht.'), { k: 'storage' }]), page([], [say('Dein Computer. Der Monsterspeicher ist noch leer – du hast ja noch gar kein Monster!')])]);
  look(zimmer, 'tv', 'Fernseher', 1, 4, 'Im Fernsehen läuft „Das grosse Leinenwerfen“. Ein Glutwelp jagt gerade seinem eigenen Schweif hinterher.');
  look(zimmer, 'regal', 'Regal', 5, 2, 'Lauter Bücher: „Leinenführigkeit für Anfänger“, „1000 Monster und wie man sie krault“...');
  look(zimmer, 'bett', 'Bett', 0, 2, 'Dein Bett. Schön weich – aber jetzt wird nicht geschlafen!');
  npc(haus, 'mama', 'Mama', 'mom', 5, 3, 'left', [
    page([flag('has_starter', true)], [say('Guten Morgen, {PLAYER}! Professor Leinweber hat nach dir gefragt.\n\nSein Labor steht ganz oben im Dorf, gleich hinter der Hundewiese. Lass ihn nicht warten!')]),
    page([flag('champion')], [say('Mein Kind ist LEINENMEISTER! Ich habe es schon dem ganzen Dorf erzählt. Zweimal.'), { k: 'heal' }]),
    page([], [say('Du siehst erschöpft aus. Ruht euch kurz bei mir aus!'), { k: 'heal' }, say('So! Du und deine Monster seid wieder munter. Pass gut auf dich auf, {PLAYER}!')])
  ]);
  look(haus, 'korb', 'Hundekorb', 6, 4, 'Ein gemütliches Hundekörbchen. Darin lag früher Mamas alter Nagrotz.');

  const hausR = house('haus_rivale', 'HAUS VON NEBENAN', dorf, dRival, 2);
  npc(hausR, 'nachbarin', 'Frau Sommer', 'woman', 4, 2, 'down', [
    page([flag('has_starter', true)], [say('Hallo {PLAYER}! {RIVAL} ist schon zu Professor Leinweber gerannt. Dieser Wirbelwind!')]),
    page([], [say('{RIVAL} will der beste Leinenmeister der Welt werden. Lass dich davon bloss nicht einschüchtern!')])
  ]);

  const labor = mk('labor', 'MONSTERLABOR', 'indoor', 'labor', [
    'WWPWWVWWPW',
    'kkmooooomk',
    'KKoooooooK',
    'oooooooooo',
    'ooqoqoqooo',
    'oooooooooo',
    'oooooooooo',
    'oooocooooo'
  ], 'floor_tile');
  door(dorf, dLab, labor, 4, 7);
  const starterDone = 'Die Leine liegt leer im Körbchen. Dieses Monster hat schon ein Zuhause gefunden.';
  const starter = (id, x, species, text, n, rivalId) => ev(labor, id, 'Starter-Körbchen', x, 4, [
    page([flag('has_starter', true)], [{ k: 'showMonster', species }, {
      k: 'ask', text: text + ' Möchtest du es an die Leine nehmen?', yes: [
        { k: 'giveMonster', species, level: 5 }, { k: 'setVar', name: 'starter', op: '=', value: n }, { k: 'setFlag', flag: 'has_starter', value: true },
        say('Prof. Leinweber: Eine ausgezeichnete Wahl! Ihr werdet sicher ein tolles Team.\n\nNimm auch diese Hundeleinen mit. Damit kannst du wilde Monster anleinen, wenn du sie im Kampf geschwächt hast.'),
        { k: 'giveItem', item: 'leine', n: 5 }, { k: 'setFlag', flag: 'has_dex', value: true },
        say('Und hier: das Monsterlexikon! Es merkt sich jedes Monster, das du siehst oder anleinst.\n\n{PLAYER} erhält das Monsterlexikon!'),
        { k: 'turnNpc', npc: 'rival', dir: 'left' },
        say('{RIVAL}: Hey! Dann nehme ich dieses hier! Los, {PLAYER} – lass uns sofort ausprobieren, wer das bessere Team ist!'),
        { k: 'battle', trainer: rivalId, canLose: true, win: [say('{RIVAL}: Grr... Ich trainiere und werde viel stärker als du! Wart\'s nur ab!')], lose: [say('{RIVAL}: Ha! Hab ich\'s doch gewusst. Ich bin eben der Beste!')] },
        { k: 'fade', mode: 'out' }, { k: 'hideNpc', map: '', npc: 'rival' }, { k: 'setFlag', flag: 'rival_left', value: true }, { k: 'wait', frames: 20 }, { k: 'fade', mode: 'in' },
        say('Prof. Leinweber: Im Osten des Dorfes beginnt Route 1. Im hohen Gras leben wilde Monster. Viel Erfolg, {PLAYER}!')
      ], no: [{ k: 'hideMonster' }, say('Lass dir ruhig Zeit mit der Entscheidung.')]
    }]),
    page([], [say(starterDone)])
  ]);
  starter('korb1', 2, 'glutwelp', 'An dieser Leine wartet GLUTWELP, das feurige Welpen-Monster.', 1, 'rival_a');
  starter('korb2', 4, 'quappel', 'An dieser Leine wartet QUAPPEL, das verspielte Wasser-Monster.', 2, 'rival_b');
  starter('korb3', 6, 'sprossel', 'An dieser Leine wartet SPROSSEL, das sanfte Pflanzen-Monster.', 3, 'rival_c');
  npc(labor, 'prof', 'Prof. Leinweber', 'prof', 4, 2, 'down', [
    page([flag('has_starter', true)], [say('Ah, {PLAYER}! Schön, dass du da bist.\n\nAuf den Tischen liegen drei Leinen – an jeder wartet ein junges Monster auf einen Trainer. Such dir eines aus!')]),
    page([flag('champion')], [say('Prof. Leinweber: LEINENMEISTER {PLAYER}! Ich wusste es vom ersten Tag an.\n\nAber das Lexikon ist noch nicht voll, oder? Die Welt steckt voller Monster!')]),
    page([{ k: 'dexCaught', op: '>=', n: 12 }], [say('Zwölf Arten oder mehr im Lexikon? Unglaublich, {PLAYER}! Hier, die kannst du sicher brauchen.'), { k: 'if', cond: [flag('prof_geschenk', true)], then: [{ k: 'giveItem', item: 'profileine', n: 3 }, { k: 'setFlag', flag: 'prof_geschenk', value: true }], else: [] }]),
    page([{ k: 'dexCaught', op: '>=', n: 5 }], [say('Schon 5 oder mehr Arten im Lexikon? Grossartig, {PLAYER}! Aus dir wird ein echter Leinenmeister.')]),
    page([], [say('Schwäche wilde Monster im Kampf und wirf dann eine Leine aus. Schlafende oder paralysierte Monster lassen sich besonders leicht anleinen!')])
  ]);
  npc(labor, 'rival', '{RIVAL}', 'rival', 7, 3, 'left', [page([], [say('{RIVAL}: Na endlich, {PLAYER}! Such dir schnell ein Monster aus – ich will auch eins!')])], { visibleIf: [flag('rival_left', true)] });
  talk(labor, 'assistent', 'Assistent', 'man', 8, 5, 'down', 'Ich bin der Assistent des Professors.\n\nWusstest du? Je weniger LP ein wildes Monster hat, desto leichter lässt es sich anleinen.', { move: 'wander', range: 1 });
  talk(labor, 'forscherin', 'Forscherin', 'woman', 1, 6, 'right', 'Wir haben vier ganz neue Typen entdeckt: PLASTIK, KÄSE, BÜRO und GLITZER.\n\nFrag mich nicht, wie das passieren konnte. Die Natur ist seltsam.');
  look(labor, 'apparat', 'Apparat', 2, 1, 'Ein surrender Apparat. Auf dem Display steht: „Leinenreissfestigkeit: 100 %“.');

  // ----- NPCs und Ereignisse im Dorf ------------------------------------------
  ev(dorf, 'halt', 'Routensperre', 22, 8, [page([flag('has_starter', true)], [{ k: 'exclaim', npc: 'opa' }, say('Opa Bruno: Halt, {PLAYER}! Im hohen Gras leben wilde Monster!\n\nOhne eigenes Monster ist das viel zu gefährlich. Geh zuerst zu Professor Leinweber ins Labor!'), { k: 'movePlayer', path: 'L' }])], { trigger: 'step' });
  npc(dorf, 'opa', 'Opa Bruno', 'oldman', 21, 7, 'down', [
    page([flag('has_starter', true)], [say('Opa Bruno: Nach Osten geht es zur Route 1. Aber nicht ohne eigenes Monster, hörst du?')]),
    page([], [say('Opa Bruno: Ein prächtiges Monster hast du da! Halte die Leine immer schön locker, dann folgt es dir überallhin.')])
  ]);
  talk(dorf, 'maedchen', 'Mädchen', 'girl', 10, 11, 'down', 'Ich übe Leinenwerfen! Wenn ich gross bin, leine ich hundert Monster an!', { move: 'wander', range: 2 });
  npc(dorf, 'angler', 'Angler', 'fisher', 12, 15, 'right', [
    page([{ k: 'hasItem', item: 'angel', n: 1 }], [say('Oh, du hast die Angel vom Baum geholt! Behalt sie ruhig.\n\nStell dich ans Wasser und drück A. Mal sehen, was anbeisst!')]),
    page([], [say('Mir ist was Dummes passiert. Beim Auswerfen ist mir die Angel aus der Hand geflogen – mitten in den Baum am Teich!\n\nIch komme da nicht hoch. Wenn du sie herunterholst, darfst du sie behalten.')])
  ]);
  talk(dorf, 'hundefreund', 'Hundefreund', 'man', 12, 10, 'up', 'Das ist unsere Hundewiese. Hier dürfen die Monster des Dorfes ohne Leine toben.\n\nDie Knochenstatue hat der Professor gestiftet.');
  talk(dorf, 'kind', 'Kind', 'kid', 19, 13, 'left', 'Im Teich schwimmt was Glänzendes! Mama sagt, das sei nur eine alte Flasche.', { move: 'turn' });
  talk(dorf, 'frau', 'Frau', 'woman', 7, 13, 'down', 'Professor Leinweber wohnt praktisch in seinem Labor. Ich habe ihn noch nie ohne Leine in der Hand gesehen.', { move: 'wander', range: 2 });
  look(dorf, 'nagri', 'Nagri', 10, 8, 'Ein Nagri döst in der Sonne. Sein Schwänzchen zuckt im Traum.').sprite = 'mon_nagri_icon';
  look(dorf, 'piepsel', 'Piepsel', 13, 7, 'Ein Piepsel hüpft über die Wiese und pickt nach Krümeln.').sprite = 'mon_piepsel_icon';
  dorf.events.filter(e => e.sprite).forEach(e => { e.solid = true; });
  look(dorf, 'statue', 'Knochenstatue', 11, 8, 'Eine Statue in Form eines Knochens. Darauf steht: „Dem treuesten Freund des Menschen.“');
  look(dorf, 'brunnen', 'Brunnen', 20, 11, 'Ein alter Ziehbrunnen. Das Wasser ist kühl und klar.');
  sign(dorf, 's_dorf', 3, 15, 'WELPENHAIN\nWo jede Reise an der Leine beginnt.');
  ev(dorf, 'post', 'Briefkasten', 2, 11, [page([], [say('Der Briefkasten von {PLAYER}. Nur Werbung vom Leinenladen in Bellstadt.')])]);
  set(dorf, 'objects', 2, 11, 'mailbox_x');
  // Die Angel hängt in einem Baum am Teich.
  ev(dorf, 'angelbaum', 'Baum mit Angel', 13, 13, [
    page([flag('got_rod', true)], [say('In den Ästen dieses Baumes hängt etwas... Eine Angel!\n\n{PLAYER} schüttelt kräftig am Stamm.'), { k: 'sfx', sfx: 'bump' }, { k: 'wait', frames: 20 }, { k: 'sfx', sfx: 'bump' }, { k: 'wait', frames: 20 },
      { k: 'setTile', map: '', x: 13, y: 13, layer: 'objects', tile: T.tree }, { k: 'giveItem', item: 'angel', n: 1 }, { k: 'setFlag', flag: 'got_rod', value: true },
      say('Mit der Angel kannst du in Teichen und Seen nach Monstern fischen. Stell dich ans Ufer und drück A!')]),
    page([], [say('Ein ganz normaler Baum. Die Angel hast du ja schon.')])
  ]);
  pouch(dorf, 'item1', 21, 15, 'trank', 1);

  // ===== Route 1: Pfotenpfad (West -> Ost) ====================================
  const r1 = mk('route1', 'ROUTE 1', 'outdoor', 'route', [
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    'T......gggg......T.....ww........T',
    'T......gggg......T.....ww...gggg.T',
    'T..f...gggg..........S......gggg.T',
    'T.............TT....____....gggg.T',
    'T...S.........TT....__..__________',
    '_______..gggg.TT..____..T........T',
    'T....._..gggg....__.....T..f.....T',
    'T....._______..___..gggg.........T',
    'T===.==.....____....gggg...B.....T',
    'T.......gggg........gggg.........T',
    'T..f....gggg..R..............ww..T',
    'T.......gggg.................ww..T',
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT'
  ], null, { ambient: 'leaves' });
  link(dorf, 'east', r1, 2);
  enc(r1, 1, 'Hohes Gras', 12, [['nagri', 2, 4, 32], ['piepsel', 2, 4, 26], ['krabbli', 3, 4, 20], ['blitzel', 3, 5, 12], ['kiesling', 3, 5, 10]]);
  fish(r1, [['flaschi', 5, 7, 55], ['zwickel', 5, 7, 45]]);
  trainer(r1, 'timo', 'Timo', 'boy', 10, 5, 'down');
  trainer(r1, 'lena', 'Lena', 'girl', 19, 10, 'right');
  trainer(r1, 'sepp', 'Sepp', 'fisher', 25, 3, 'left', { sight: 2 });
  npc(r1, 'wanderer', 'Wanderer', 'man', 4, 8, 'up', [
    page([flag('r1_trank', true)], [say('Neu auf Reisen? Dann nimm das hier. Man weiss nie, was im hohen Gras lauert!'), { k: 'giveItem', item: 'trank', n: 1 }, { k: 'setFlag', flag: 'r1_trank', value: true }]),
    page([], [say('Tränke kannst du auch mitten im Kampf einsetzen. Öffne dazu einfach deinen Beutel!')])
  ]);
  talk(r1, 'sammler', 'Käfersammler', 'kid', 15, 11, 'left', 'Pssst! Im Gras wackelt was. Wenn das Gras raschelt, sitzt bestimmt ein Krabbli drin!', { move: 'turn' });
  // Rudelführer: besonders starke Einzelgänger, die auf den Routen warten (sichtbar, greifen beim Ansprechen an).
  const alpha = (m, id, x, y, species, level, text, reward) => ev(m, id, 'Rudelführer', x, y, [page([], [say(text), { k: 'ask', text: 'Den Rudelführer herausfordern? Er ist viel stärker als seine Artgenossen, und Flucht ist nicht möglich!', yes: [{ k: 'wildBattle', species: species, level: level, strong: true, noFlee: true, win: [{ k: 'setFlag', flag: id, value: true }, say('Der Rudelführer hat seinen Platz geräumt. Wo er lag, findest du etwas.'), reward] }], no: [say('Du ziehst dich langsam zurück. Der Rudelführer lässt dich nicht aus den Augen.')] }])], { sprite: 'mon_' + species + '_icon', solid: true, visibleIf: [flag(id, true)] });
  alpha(r1, 'alpha_nagrotz', 30, 7, 'nagrotz', 10, 'Ein riesiges NAGROTZ mit zerbissenem Ohr versperrt den Weg. Es knurrt: Das ist SEIN Revier!', { k: 'giveItem', item: 'leckerli', n: 3 });
  sign(r1, 's1', 4, 5, 'ROUTE 1 - PFOTENPFAD\nOsten: Bellstadt\nWesten: Welpenhain');
  sign(r1, 's2', 21, 3, 'Tipp: Über Sprungkanten kannst du nur von oben hinunterhüpfen.');
  pouch(r1, 'item1', 2, 11, 'leine', 2);
  pouch(r1, 'item2', 31, 7, 'gegengift', 1);
  pouch(r1, 'glocke', 28, 9, 'gloeckchen', 1, { name: 'Glöckchen (Quest)', visibleIf: [{ k: 'questActive', quest: 'glocke' }] });

  // ===== Bellstadt ============================================================
  const stadt = mk('bellstadt', 'BELLSTADT', 'outdoor', 'stadt', [
    'TTTTTTTTTTTTT_TTTTTTTTTTTT',
    'T............_...........T',
    'T............_...........T',
    'T............_...........T',
    'T............_...........T',
    'T..._....._.._...._......T',
    'T...________________.....T',
    'T.f.......pppppp.........T',
    'T........LppWpppL....f...T',
    'T.........pppppp.........T',
    '__________pppppp.........T',
    'T.........pppppp.........T',
    'T.............__.........T',
    'T.............__.........T',
    'T.............__.........T',
    'T...____________________.T',
    'T..f.....h..........www..T',
    'T.S.................www..T',
    'T........................T',
    'TTTTTTTTTTTTTTTTTTTTTTTTTT'
  ]);
  link(r1, 'east', stadt, -5);
  const dGym = building(stadt, 'gym', 2, 2), dTipp = building(stadt, 'house', 9, 2), dOma = building(stadt, 'house', 17, 2);
  const dHeal = building(stadt, 'heal', 2, 12), dShop = building(stadt, 'shop', 9, 12), dWohn = building(stadt, 'house', 16, 12), dFish = building(stadt, 'fish', 20, 12);
  fish(stadt, [['flaschi', 8, 10, 55], ['zwickel', 8, 10, 35], ['quappel', 8, 9, 10]]);

  healCenter('heilzentrum', stadt, dHeal, ['Besucherin', 'girl', 'Am Computer dort oben kannst du Monster einlagern und wieder abholen. Mehr als sechs kann niemand an der Leine führen!']);
  shopMap('shop', 'LEINENLADEN', stadt, dShop, 'shop_bellstadt', 'Willkommen im Leinenladen!', ['Kunde', 'man', [
    page([badge('gym1', true)], [say('Die richtig guten Leinen verkaufen sie hier nur an Trainer mit Arenamedaille. So eine Gemeinheit!')]),
    page([], [say('Oh, eine Federmedaille! Dann zeigt dir der Verkäufer jetzt auch die Starkleinen.')])
  ]]);
  gymMap('arena', 'ARENA BELLSTADT', stadt, dGym, 'floor_gym', 'r', false, ['falk', 'Falk', 'falk'], ['till', 'Till', 'boy'], ['vroni', 'Vroni', 'girl'],
    'Yo, Herausforderer! Falk setzt auf Flug-Monster.\n\nElektro und Gestein holen sie vom Himmel – Pflanzen und Käfer haben es schwer!', 'Was für ein Kampf! Du bist jetzt offiziell Träger der Federmedaille!', 'gym1');

  const hausO = house('haus_oma', 'HAUS VON OMA HILDE', stadt, dOma, 0);
  npc(hausO, 'oma', 'Oma Hilde', 'oldwoman', 5, 3, 'left', [
    page([{ k: 'questDone', quest: 'glocke' }], [say('Oma Hilde: Danke nochmal, mein Kind. Hörst du? Mein Glöckchen klingelt wieder!')]),
    page([{ k: 'questActive', quest: 'glocke' }, { k: 'hasItem', item: 'gloeckchen', n: 1 }], [say('Oma Hilde: Mein Glöckchen! Du hast es wirklich gefunden!'), { k: 'takeItem', item: 'gloeckchen', n: 1 }, { k: 'completeQuest', quest: 'glocke' }, say('Oma Hilde: Die Starkleinen gehörten meinem Mann. Bei dir sind sie in guten Händen.')]),
    page([{ k: 'questActive', quest: 'glocke' }], [say('Oma Hilde: Hast du mein Glöckchen schon gefunden? Es muss auf Route 1 liegen, ganz in der Nähe eines Busches.')]),
    page([], [say('Oma Hilde: Ach herrje... Beim Spazierengehen auf Route 1 habe ich das Glöckchen meines alten Hundes verloren.\n\nMeine Beine tragen mich nicht mehr so weit. Würdest du danach suchen?'), { k: 'startQuest', quest: 'glocke' }])
  ]);
  look(hausO, 'korb', 'Hundekorb', 6, 4, 'Ein altes Hundekörbchen. Auf dem Kissen ist ein Name gestickt: „Bello“.');

  const hausT = house('haus_sammler', 'HAUS DER SAMMLERIN', stadt, dTipp, 1);
  npc(hausT, 'sammlerin', 'Sammlerin', 'woman', 2, 2, 'down', [
    page([flag('sammler_geschenk')], [say('Sammle fleissig weiter! Irgendwo wartet immer noch ein Monster, das du nicht kennst.')]),
    page([{ k: 'dexCaught', op: '>=', n: 3 }], [say('Oh! Du hast schon drei verschiedene Monsterarten angeleint? Dafür habe ich etwas für dich!'), { k: 'giveItem', item: 'supertrank', n: 2 }, { k: 'setFlag', flag: 'sammler_geschenk', value: true }]),
    page([], [say('Ich liebe Monster in allen Formen! Wenn du drei verschiedene Arten angeleint hast, komm wieder – fleissige Sammler bekommen bei mir eine Belohnung.')])
  ]);
  npc(hausT, 'junge', 'Junge', 'boy', 5, 4, 'up', [
    page([flag('kiesling_geschenk')], [say('Merksatz aus der Schule: Feuer schlägt Pflanze, Pflanze schlägt Wasser, Wasser schlägt Feuer! Und Steine schlagen Vögel.')]),
    page([{ k: 'hasParty' }], [say('Du willst in die Arena? Gegen Falks Vögel hilft ein harter Brocken!\n\nMein KIESLING liegt bei mir nur herum. Bei dir erlebt es mehr. Pass gut darauf auf!'), { k: 'giveMonster', species: 'kiesling', level: 8 }, { k: 'setFlag', flag: 'kiesling_geschenk', value: true }]),
    page([], [say('Merksatz aus der Schule: Feuer schlägt Pflanze, Pflanze schlägt Wasser, Wasser schlägt Feuer!')])
  ]);
  const hausW = house('haus_bell', 'WOHNHAUS', stadt, dWohn, 3);
  talk(hausW, 'vater', 'Mann', 'man', 5, 2, 'down', 'Ich habe die Schwierigkeit auf EINFACH gestellt. Na und? Meine Monster lernen so viel schneller!\n\nIn den OPTIONEN kann man die Stufe jederzeit ändern.');
  talk(hausW, 'tochter', 'Teenie', 'teen', 2, 3, 'right', 'Mein Papa ist so peinlich. ECHTE Trainer spielen auf SCHWIERIG.');
  const huette = house('anglerhuette', 'ANGLERHÜTTE', stadt, dFish, 2);
  npc(huette, 'anglerin', 'Anglerin', 'fisher', 4, 2, 'down', [
    page([{ k: 'hasItem', item: 'angel', n: 1 }], [say('Eine Angel! Dann weisst du ja Bescheid: ans Ufer stellen, A drücken, warten.\n\nIn jedem Gewässer beisst etwas anderes an. Im Stadtteich gibt es sogar wilde Quappel!')]),
    page([], [say('Ohne Angel kein Fang. Man munkelt, in Welpenhain hänge eine in einem Baum am Teich. Wie die da wohl hingekommen ist?')])
  ]);

  guard(stadt, 'waechter', 13, 1, 'down', 12, 1, 'right', 'gym1', 'Halt! Der Knisterweg ist nur etwas für erfahrene Trainer.\n\nZeig mir zuerst die Federmedaille aus der Arena von Bellstadt!', 'Die Federmedaille! Respekt. Der Weg nach Norden ist frei – pass auf dich auf!');
  talk(stadt, 'frau', 'Frau', 'woman', 7, 8, 'down', 'Willkommen in Bellstadt! Hier bellen angeblich sogar die Stadttore.', { move: 'wander', range: 2 });
  talk(stadt, 'junge', 'Junge', 'boy', 18, 9, 'down', 'In der Arena kämpft Falk mit Flug-Monstern. Pflanzen haben es dort schwer!\n\nIm Gras von Route 1 leben BLITZEL und KIESLING. Die holen jeden Vogel vom Himmel.', { move: 'turn' });
  talk(stadt, 'opa', 'Alter Mann', 'oldman', 8, 16, 'right', 'Das Haus mit der Pfote ist das Heilzentrum. Dort werden Monster kostenlos gesund gepflegt.');
  talk(stadt, 'teen', 'Teenie', 'teen', 17, 8, 'left', 'Der Brunnen ist der Treffpunkt der Stadt. Ich warte hier schon seit drei Stunden auf meine Freunde.');
  talk(stadt, 'kind', 'Kind', 'kid', 19, 17, 'right', 'Im Teich wohnt ein Zwickel! Es hat mich in den Zeh gezwickt!', { move: 'turn' });
  talk(stadt, 'matrose', 'Matrose', 'sailor', 5, 17, 'up', 'Ich suche das Meer. Hier ist nur ein Teich. Ich glaube, ich bin falsch abgebogen.', { move: 'wander', range: 1 });
  look(stadt, 'brunnen', 'Stadtbrunnen', 12, 8, 'Der Stadtbrunnen von Bellstadt. Auf dem Grund glitzern ein paar Münzen.');
  sign(stadt, 's_stadt', 2, 17, 'BELLSTADT\nDie Stadt mit Biss');

  // ===== Route 2: Knisterweg (Süd -> Nord) ====================================
  const r2 = mk('route2', 'ROUTE 2', 'outdoor', 'route', [
    'TTTTTTTTT_TTTTTTTTTT',
    'T........_.........T',
    'T..gggg.._...gggg..T',
    'T..gggg.._...gggg..T',
    'T........_____.....T',
    'T.S..........._....T',
    'TTTTTT..gggg.._....T',
    'T.......gggg.._..O.T',
    'T..ww...gggg.__....T',
    'T..ww.......__.....T',
    'T.........___......T',
    'T===.====._..======T',
    'T........._........T',
    'T..gggg..._..gggg..T',
    'T..gggg..._..gggg..T',
    'T..gggg.___..gggg..T',
    'T......._..........T',
    'TTTT...._....TTTTTTT',
    'T......._..........T',
    'T.gggg.._____......T',
    'T.gggg......_...J..T',
    'T.gggg......_......T',
    'T..........__..B...T',
    'T...f....___.......T',
    'T........_...gggg..T',
    'T........_...gggg..T',
    'T........_.........T',
    'TTTTTTTT._TTTTTTTTTT',
    'T....S..._.........T',
    'TTTTTTTTT_TTTTTTTTTT'
  ]);
  link(stadt, 'north', r2, 4);
  enc(r2, 1, 'Hohes Gras', 12, [['tuetli', 8, 10, 26], ['schlinger', 9, 11, 18], ['piepsel', 8, 10, 12], ['kiesling', 8, 10, 10], ['buddler', 9, 10, 8], ['pilzling', 8, 10, 10], ['krabbli', 8, 9, 6], ['nagrotz', 10, 11, 5], ['blitzel', 9, 11, 5], ['flaschi', 9, 10, 5]]);
  fish(r2, [['flaschi', 9, 11, 60], ['zwickel', 9, 11, 40]]);
  rival(r2, 'rival2', 7, 26, 'right', 3);
  trainer(r2, 'otto', 'Otto', 'man', 13, 22, 'left', { sight: 4 });
  trainer(r2, 'mia', 'Mia', 'girl', 6, 18, 'right');
  trainer(r2, 'jonas', 'Jonas', 'teen', 14, 12, 'left');
  trainer(r2, 'kim', 'Kim', 'kid', 5, 4, 'right');
  talk(r2, 'frau', 'Spaziergängerin', 'woman', 16, 9, 'left', 'Hier oben weht ständig der Wind. Darum fliegen überall Tütli herum.\n\nTupperwil sammelt sie alle wieder ein. Angeblich.', { move: 'wander', range: 1 });
  sign(r2, 's1', 5, 28, 'ROUTE 2 - KNISTERWEG\nNorden: Tupperwil\nSüden: Bellstadt');
  sign(r2, 's2', 2, 5, 'TUPPERWIL - 5 Minuten\nBitte keinen Abfall liegen lassen!');
  pouch(r2, 'item1', 17, 7, 'starkleine', 2);
  pouch(r2, 'item2', 1, 7, 'supertrank', 1);
  pouch(r2, 'item3', 15, 20, 'trank', 2);

  // ===== Tupperwil (Plastik-Stadt) ============================================
  const tup = mk('tupperwil', 'TUPPERWIL', 'outdoor', 'stadt', [
    'TTTTTTTTTTTTTTTTTTTTTTTTTT',
    'T........................T',
    'T........................T',
    'T........................T',
    'T........................T',
    'T.pppppppppppppppppppppp.T',
    'T.pL..Y......pp......L.p.T',
    'T.p....fff...pp...O....p.T',
    'T.p..........pp........p.T',
    'T.pppppppppppppppppppppp.T',
    'T.p..........pp........ppp',
    'T.p...U......pp....h...p.T',
    'T.p..........pp........p.T',
    'T.pppppppppppppppppppppp.T',
    'T............pp..........T',
    'T............pp..........T',
    'T............pp..........T',
    'T..pppppppppppppppppppp..T',
    'T............p...........T',
    'TTTTTTTTTTTTTpTTTTTTTTTTTT'
  ]);
  link(r2, 'north', tup, -4);
  const dT1 = building(tup, 'house2', 3, 2), dGym2 = building(tup, 'gym_plastic', 10, 2), dMayor = building(tup, 'block', 18, 2);
  const dHeal2 = building(tup, 'heal', 3, 14), dT2 = building(tup, 'house2', 8, 14), dShop2 = building(tup, 'shop', 17, 14);
  healCenter('heil2', tup, dHeal2, ['Recycler', 'worker', 'Sogar die Verbände werden hier wiederverwendet. Äh... gewaschen natürlich!']);
  shopMap('shop2', 'DOSENLADEN', tup, dShop2, 'shop_tupperwil', 'Willkommen im Dosenladen! Alles frisch, alles dicht!', ['Kundin', 'woman', [page([], [say('Die Dosen hier halten ewig. Meine Grossmutter hat noch welche von ihrer Grossmutter.')])]]);
  gymMap('arena2', 'ARENA TUPPERWIL', tup, dGym2, 'floor_plastic', 'Y', true, ['polly', 'Polly', 'polly'], ['rolf', 'Rolf', 'worker'], ['tara', 'Tara', 'worker'],
    'Yo! Polly kämpft mit Plastik-Monstern.\n\nWasser, Pflanze und Elektro perlen einfach ab. Feuer, Kampf und Gestein dagegen wirken prima!', 'Sauber sortiert und sauber gewonnen! Die Recyclemedaille steht dir gut.', 'gym2');
  const rathaus = mk('rathaus', 'RATHAUS TUPPERWIL', 'indoor', 'haus', ['WWPWWVWWPW', 'iioooooolf', 'oootttoooo', 'oooooooooo', 'oUoooooYoo', 'oooocooooo'], 'floor_office');
  door(tup, dMayor, rathaus, 4, 5);
  npc(rathaus, 'mayor', 'Bürgermeister', 'office', 4, 1, 'down', [
    page([{ k: 'questDone', quest: 'muell' }], [say('Bürgermeister: Seit deiner Putzaktion ist der Schrottpfad schon viel sauberer. Also... ein bisschen.')]),
    page([{ k: 'questActive', quest: 'muell' }, { k: 'seen', species: 'gueselmob' }], [say('Bürgermeister: Du hast einen GÜSELSACK zum Platzen gebracht? Und der Müll hat GEKÄMPFT? Faszinierend. Und eklig.'), { k: 'completeQuest', quest: 'muell' }, say('Bürgermeister: Tupperwil dankt dir! Bitte wasch dir die Hände.')]),
    page([{ k: 'questActive', quest: 'muell' }], [say('Bürgermeister: Die Müllsäcke liegen auf dem Schrottpfad im Osten herum. Bring einen zum Platzen und berichte mir!')]),
    page([badge('gym2', true)], [say('Bürgermeister: Willkommen in Tupperwil, der saubersten Stadt der Welt!\n\nKomm wieder, wenn du Pollys Medaille hast. Dann hätte ich eine Aufgabe für dich.')]),
    page([], [say('Bürgermeister: Auf dem Schrottpfad liegen Müllsäcke herum, die sich BEWEGEN. Niemand traut sich hin.\n\nBring einen zum Platzen und sieh nach, was drin ist!'), { k: 'startQuest', quest: 'muell' }])
  ]);
  talk(rathaus, 'sekretaer', 'Sekretär', 'office', 8, 3, 'left', 'Der Bürgermeister trennt sogar seine Gedanken nach Farben.');
  const hausP1 = house('haus_tup1', 'WOHNUNG', tup, dT1, 1, 'floor_plastic');
  talk(hausP1, 'oma', 'Alte Frau', 'oldwoman', 2, 2, 'down', 'Früher war hier alles aus Holz. Dann kam das Plastik. Hält länger, sagt man. Leider.');
  npc(hausP1, 'lia', 'Lia', 'kid', 5, 4, 'up', [
    page([{ k: 'questDone', quest: 'velo' }], [say('Lia: Du fährst MEIN Velo? Cool! Behalt es. Ich bin eh zu gross dafür geworden. Aber klingel mal, wenn du vorbeifährst!')]),
    page([{ k: 'questActive', quest: 'velo' }, flag('velo_gefunden')], [say('Lia: Du hast es gefunden? Oje, so kaputt... In der Velowerkstatt am Platz flicken sie alles. Dafür brauchen sie aber die fünf Teile, die fehlen.')]),
    page([{ k: 'questActive', quest: 'velo' }], [say('Lia: Mein Velo liegt bestimmt irgendwo im Schrott am Schrottpfad, östlich der Stadt. Da kommt man nur mit Pollys Medaille hin.')]),
    page([], [say('Lia: Mein Velo ist weg! Die Müllabfuhr hat es aus Versehen mitgenommen und auf den Schrottpfad gekippt.\n\nWenn du es findest und flicken lässt, darfst du es behalten!'), { k: 'startQuest', quest: 'velo' }])
  ]);
  Object.assign(look(hausP1, 'raschel', 'Tütli', 1, 4, 'Raschel, raschel! Lias Tütli heisst Raschel. Es schläft im Altpapier.'), { sprite: 'mon_tuetli_icon', solid: true });
  const hausP2 = house('haus_tup2', 'WOHNUNG', tup, dT2, 3, 'floor_plastic');
  npc(hausP2, 'bastler', 'Bastler', 'man', 5, 2, 'down', [
    page([flag('bastler_geschenk')], [say('Aus drei Flaschen und einer Schnur baue ich dir alles. Na ja, fast alles.')]),
    page([{ k: 'caught', species: 'tuetli' }], [say('Du hast ein TÜTLI angeleint? Zeig her! Wunderschön, dieses Knistern.\n\nHier, selbst gebastelt!'), { k: 'giveItem', item: 'starkleine', n: 3 }, { k: 'setFlag', flag: 'bastler_geschenk', value: true }]),
    page([], [say('Ich bastle Leinen aus alten Tüten. Wenn du mir ein angeleintes TÜTLI zeigst, schenke ich dir welche!')])
  ]);
  // Velowerkstatt am Platz: repariert das kaputte Velo, sobald fünf Veloteile beisammen sind.
  const dBike = building(tup, 'bike', 8, 6);
  const werk = mk('werkstatt', 'VELOWERKSTATT', 'indoor', 'haus', ['WTWWPTWW', 'wooooooy', 'ooooooyo', 'oowooooo', 'oooooooo', 'oocooooo'], 'floor_tile');
  door(tup, dBike, werk, 2, 5);
  npc(werk, 'mech', 'Mechanikerin', 'worker', 4, 2, 'down', [
    page([{ k: 'questDone', quest: 'velo' }], [say('Mechanikerin: Na, läuft das Velo rund? Im BEUTEL kannst du jederzeit auf- und absteigen. Drinnen wird geschoben!')]),
    page([{ k: 'hasItem', item: 'velo_kaputt', n: 1 }, { k: 'hasItem', item: 'veloteil', n: 5 }], [
      say('Mechanikerin: Ein kaputtes Velo UND alle fünf Teile? Her damit! Das haben wir gleich.'),
      { k: 'takeItem', item: 'velo_kaputt', n: 1 }, { k: 'takeItem', item: 'veloteil', n: 5 },
      { k: 'fade', mode: 'out' }, { k: 'sfx', sfx: 'bump' }, { k: 'wait', frames: 25 }, { k: 'sfx', sfx: 'catch_click' }, { k: 'wait', frames: 25 }, { k: 'sfx', sfx: 'bump' }, { k: 'wait', frames: 25 }, { k: 'fade', mode: 'in' },
      say('Mechanikerin: Kette drauf, Klingel dran, Rad gerichtet. Fertig! Wie neu.'), { k: 'giveItem', item: 'velo', n: 1 }, { k: 'completeQuest', quest: 'velo' },
      say('Mechanikerin: Benutze das VELO im BEUTEL, um aufzusteigen. Im Freien bist du damit fast dreimal so schnell wie zu Fuss!')
    ]),
    page([{ k: 'hasItem', item: 'velo_kaputt', n: 1 }], [say('Mechanikerin: Uff, das sieht übel aus. Kette, Klingel, Sattel, Lampe, Pedal: alles weg!\n\nBring mir fünf Veloteile. Die liegen bestimmt noch irgendwo herum: hier in der Stadt, am Knisterweg und auf dem Schrottpfad.')]),
    page([], [say('Mechanikerin: Willkommen in der Velowerkstatt! Bring mir ein kaputtes Velo und die fehlenden Teile, dann mache ich es wieder flott.')])
  ]);
  talk(werk, 'lehrling', 'Lehrling', 'teen', 6, 4, 'left', 'Ich darf erst Schläuche flicken. In drei Jahren dann vielleicht eine Klingel montieren.');
  const part = (m, id, x, y, text) => ev(m, id, 'Veloteil', x, y, [page([], [say(text), { k: 'giveItem', item: 'veloteil', n: 1 }])], { sprite: 's_gear', solid: true, once: true, visibleIf: [{ k: 'questActive', quest: 'velo' }] });
  part(tup, 'veloteil1', 9, 11, 'Im Gras liegt eine Veloklingel. Ring, ring!');
  part(r2, 'veloteil2', 17, 2, 'Eine Velokette hängt im Gebüsch.');
  guard(tup, 'waechter', 24, 10, 'left', 24, 9, 'down', 'gym2', 'Stopp! Der Schrottpfad ist gesperrt. Dort platzen dauernd Müllsäcke.\n\nOhne Recyclemedaille lasse ich niemanden durch!', 'Mit der Recyclemedaille darfst du durch. Aber sag nachher nicht, ich hätte dich nicht gewarnt!');
  npc(tup, 'recycler', 'Recycler', 'worker', 7, 8, 'up', [
    page([flag('pfand_geschenk')], [say('Gelb für Plastik, Blau für Papier, Grün für Glas. Und Monster bitte nicht in die Tonne!')]),
    page([{ k: 'hasParty' }], [say('He, du! Diese Pfandflasche hat niemand abgeholt. Und sie... bewegt sich.\n\nIch kann sie doch nicht einschmelzen! Nimmst du sie mit? Gegen Boden und Gestein ist sie Gold wert.'), { k: 'giveMonster', species: 'flaschi', level: 16 }, { k: 'setFlag', flag: 'pfand_geschenk', value: true }]),
    page([], [say('Gelb für Plastik, Blau für Papier, Grün für Glas.')])
  ]);
  talk(tup, 'punk', 'Punk', 'punk', 19, 8, 'down', 'Diese Stadt ist mir zu sauber. Ich geh rüber zum Schrottpfad, da ist es gemütlicher.');
  talk(tup, 'frau', 'Frau', 'woman', 16, 11, 'left', 'Pollys Arena besteht komplett aus alten Flaschen. Im Sommer riecht es dort etwas streng.', { move: 'turn' });
  talk(tup, 'junge', 'Junge', 'boy', 10, 12, 'right', 'Wenn ein Güselsack besiegt wird, platzt er! Dann kämpft der ganze Müll weiter. Das ist sooo cool!', { move: 'wander', range: 2 });
  talk(tup, 'opa', 'Alter Mann', 'oldman', 20, 11, 'left', 'Ich sitze hier und zähle Tüten. Heute schon siebenundvierzig.');
  talk(tup, 'teen', 'Teenie', 'teen', 5, 18, 'right', 'Im Süden liegt Bellstadt. Da gibt es noch richtige Bäume. Krass, oder?');
  sign(tup, 's_stadt', 11, 18, 'TUPPERWIL\nHier wird alles wiederverwertet.');
  look(tup, 'flaschen', 'Flaschenkunst', 18, 7, 'Ein Kunstwerk aus leeren Flaschen. Titel: „Pfand“.');

  // ===== Route 3: Schrottpfad (West -> Ost) ===================================
  const r3 = mk('route3', 'ROUTE 3', 'outdoor', 'route', [
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    'T....gggg....J.....www......dddddDDD.T',
    'T.J..gggg..........www..O...dDDDDDDD.T',
    'T....gggg...rrrrr..www......dDDDDDDD.T',
    'T...........r...r...........dddDDDDD.T',
    'TTTT..U.....r.J.r......gggg.dddddddd.T',
    'T......rrrrrr...r..c...gggg..rrrrrrrrr',
    'rrrrrrrr........rrrrrrrrrrrrrr.......T',
    'T....S....gggg.........J.....r..U....T',
    'T.........gggg..O............r.......T',
    'T..J......gggg.......gggg....rS......T',
    'T....................gggg.........J..T',
    'T.......c............gggg............T',
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT'
  ], null, { ambient: 'flies' });
  link(tup, 'east', r3, 3);
  enc(r3, 1, 'Hohes Gras', 12, [['gueselsack', 15, 18, 28], ['tuetli', 15, 17, 16], ['schlinger', 15, 18, 16], ['flaschi', 15, 17, 12], ['schraubi', 15, 17, 10], ['nagrotz', 16, 18, 8], ['pilzling', 15, 17, 6], ['panzerit', 16, 17, 7], ['spukel', 16, 18, 5]]);
  enc(r3, 2, 'Löcherfeld', 10, [['buddler', 16, 18, 45], ['kiesling', 16, 18, 35], ['grabator', 18, 19, 10], ['bodenlos', 18, 20, 10]]);
  fish(r3, [['flaschi', 16, 18, 60], ['zwickel', 16, 18, 30], ['schlinger', 16, 18, 10]]);
  trainer(r3, 'zoe', 'Zoe', 'punk', 9, 4, 'down');
  trainer(r3, 'hans', 'Hans', 'worker', 14, 9, 'up', { sight: 2 });
  trainer(r3, 'kurt', 'Kurt', 'fisher', 22, 2, 'left', { sight: 2 });
  trainer(r3, 'luca', 'Luca', 'teen', 20, 9, 'up', { sight: 2 });
  trainer(r3, 'maxx', 'Maxx', 'punk', 27, 10, 'right', { sight: 2 });
  talk(r3, 'sammler', 'Schrottsammler', 'oldman', 18, 5, 'left', 'Was andere wegwerfen, ist mein Schatz. Diese Kiste zum Beispiel. Herrlich!');
  talk(r3, 'bauer', 'Bäuerin', 'woman', 26, 3, 'right', 'Auf dem Feld da drüben verschwinden ständig Rüben. Einfach weg! Als hätte der Boden sie verschluckt.');
  ev(r3, 'loch', 'Seltsames Loch', 31, 5, [page([], [say('Im Feld klafft ein tiefes, dunkles Loch.\n\n...\n\nEs starrt zurück!'), { k: 'setFlag', flag: 'loch_weg', value: true }, { k: 'wildBattle', species: 'bodenlos', level: 20 }])], { sprite: 'mon_bodenlos_icon', solid: true, visibleIf: [flag('loch_weg', true)] });
  ev(r3, 'velo', 'Kaputtes Velo', 14, 1, [page([], [say('Zwischen dem Schrott liegt ein Velo! Aber es ist völlig verbogen. Kette, Klingel, Sattel, Lampe und ein Pedal fehlen.'), { k: 'giveItem', item: 'velo_kaputt', n: 1 }, { k: 'setFlag', flag: 'velo_gefunden', value: true },
    say('Die Velowerkstatt in Tupperwil kann es sicher flicken – wenn du die fünf fehlenden Teile findest.')])], { sprite: 's_bike_broken', solid: true, visibleIf: [{ k: 'questActive', quest: 'velo' }, flag('velo_gefunden', true)] });
  part(r3, 'veloteil3', 18, 1, 'Am Ufer des Schrotteichs liegt ein Velosattel.');
  part(r3, 'veloteil4', 2, 12, 'Unter den Bäumen liegt eine Velolampe.');
  part(r3, 'veloteil5', 34, 9, 'Neben der Tonne liegt ein einzelnes Pedal.');
  sign(r3, 's1', 5, 8, 'ROUTE 3 - SCHROTTPFAD\nOsten: Grubenau\nWesten: Tupperwil');
  alpha(r3, 'alpha_gueselmob', 16, 2, 'gueselmob', 22, 'Ein besonders grosser, besonders stinkender Müllhaufen. Die Fliegen bilden eine Krone über ihm ... er bewegt sich!', { k: 'giveItem', item: 'kraftfutter', n: 1 });
  sign(r3, 's2', 30, 10, 'Achtung, Löcherfeld!\nBetreten auf eigene Gefahr.');
  pouch(r3, 'item1', 1, 1, 'supertrank', 1);
  pouch(r3, 'item2', 14, 4, 'allheiler', 1);
  pouch(r3, 'item3', 36, 1, 'profileine', 1);
  pouch(r3, 'item4', 35, 11, 'beleber', 1);

  // ===== Grubenau (Bergbaudorf) ===============================================
  const grub = mk('grubenau', 'GRUBENAU', 'outdoor', 'dorf', [
    'TTTTTTTTTTTTTdTTTTTTTTTTTT',
    'T............d...........T',
    'T............d...........T',
    'T............d...........T',
    'T............d...........T',
    'T..dddddddddddddddddddd..T',
    'T..d.....m...d....c...d..T',
    'T..d..R......d......R.d..T',
    'T..d.........d........d..T',
    'T..dddddddddddddddddddd..T',
    'dddd....c....d...........T',
    'T..d.........d....m......T',
    'T..d.........d...........T',
    'T..d.........d...........T',
    'T..d.........d...........T',
    'T..dddddddddddddddddddd..T',
    'T....f.............ww....T',
    'T.S................ww..R.T',
    'T........................T',
    'TTTTTTTTTTTTTTTTTTTTTTTTTT'
  ]);
  link(r3, 'east', grub, -4);
  const dBauer = building(grub, 'house', 3, 2), dG2 = building(grub, 'house', 8, 2), dGym3 = building(grub, 'gym', 16, 2);
  const dHeal3 = building(grub, 'heal', 5, 12), dShop3 = building(grub, 'shop', 15, 12);
  fish(grub, [['flaschi', 18, 20, 50], ['zwickel', 18, 21, 50]]);
  healCenter('heil3', grub, dHeal3, ['Bergmann', 'digger', 'Im Stollen kriegt man Staub in jede Ritze. Die Pflegerin pustet meinen Buddler jedes Mal aus.']);
  shopMap('shop3', 'KRAMLADEN', grub, dShop3, 'shop_grubenau', 'Glück auf! Was darf es sein?', ['Bergmann', 'digger', [page([], [say('Profileinen gibt es hier erst mit Wandas Medaille. Die reissen nicht mal, wenn ein Grabator daran zieht.')])]]);
  gymMap('arena3', 'ARENA GRUBENAU', grub, dGym3, 'floor_gym', 'e', false, ['wanda', 'Wanda', 'leader'], ['mona', 'Mona', 'digger'], ['karl', 'Karl', 'digger'],
    'Yo! Wanda setzt auf Boden- und Gestein-Monster.\n\nWasser und Pflanzen sind stark gegen sie – Feuer und Elektro haben es schwer! Und ihr BODENLOS... ist ein Loch.', 'Du hast dich durchgegraben! Die Buddelmedaille gehört dir.', 'gym3');
  const hausB = house('haus_bauer', 'BAUERNHAUS', grub, dBauer, 0);
  npc(hausB, 'bauer', 'Bauer Sepp', 'oldman', 5, 3, 'left', [
    page([{ k: 'questDone', quest: 'loch' }], [say('Bauer: Seit das Loch weg ist, wachsen die Rüben wieder. Du bist ein Schatz!')]),
    page([{ k: 'questActive', quest: 'loch' }, flag('loch_weg')], [say('Bauer: Das Loch war ein MONSTER?! Und es hat meine Rüben gefressen? Na, das erklärt einiges.'), { k: 'completeQuest', quest: 'loch' }]),
    page([{ k: 'questActive', quest: 'loch' }], [say('Bauer: Das Loch ist im Rübenfeld am Ostende des Schrottpfads. Sei vorsichtig!')]),
    page([], [say('Bauer: In meinem Rübenfeld am Schrottpfad ist ein Loch. Gestern war es noch nicht da. Und heute Morgen war es woanders!\n\nKannst du dir das mal ansehen?'), { k: 'startQuest', quest: 'loch' }])
  ]);
  const hausG = house('haus_grub', 'BERGMANNSHAUS', grub, dG2, 2);
  talk(hausG, 'frau', 'Bergmannsfrau', 'woman', 4, 2, 'down', 'Mein Mann gräbt den ganzen Tag. Abends gräbt er im Garten weiter. Ich habe aufgegeben.');
  talk(hausG, 'kind', 'Kind', 'kid', 5, 4, 'left', 'Kiesling wird auf Level 20 zu einem riesigen Brocken! Hab ich im Lexikon gelesen.');
  guard(grub, 'waechter', 13, 1, 'down', 12, 1, 'right', 'gym3', 'Halt! Der Alpsteig ist steil und verschneit.\n\nOhne Buddelmedaille lasse ich dich da nicht hoch!', 'Die Buddelmedaille! Dann schaffst du auch den Berg. Zieh dich warm an!');
  talk(grub, 'arbeiter', 'Bergmann', 'digger', 9, 7, 'right', 'Glück auf! In Grubenau gräbt jeder. Die einen nach Erz, die anderen nach Rüben.', { move: 'wander', range: 1 });
  talk(grub, 'arbeiter2', 'Arbeiter', 'worker', 18, 8, 'left', 'Wanda ist von Bellstadt hierher gezogen. Dort war ihr der Boden zu weich.');
  talk(grub, 'frau', 'Frau', 'woman', 6, 16, 'right', 'Im Norden geht es hinauf in die Berge. Oben in Käsingen machen sie den besten Käse der Welt.', { move: 'turn' });
  talk(grub, 'opa', 'Alter Bergmann', 'oldman', 16, 10, 'down', 'Früher haben wir im Stollen ein Loch gefunden, das sich bewegt hat. Keiner hat mir geglaubt.');
  // Suche nach dem Goldband, Schritt 4: Der alte Wächter Arno verrät den Weg, wenn er seinen Orden zurückbekommt.
  npc(grub, 'arno', 'Alter Arno', 'oldman', 18, 17, 'right', [
    page([flag('gruft_offen')], [say('Arno: Die Gruft liegt am ALPSTEIG, ganz im Nordosten, hinter einem Felsbrocken. Sprich die Losung: "Die Faust ruht nie."\n\nUnd merk dir, wie ein Kämpfer wächst: Erst lernt er STEHEN, dann SCHLAGEN, dann SIEGEN.')]),
    page([{ k: 'hasItem', item: 'kriegerorden' }], [say('Arno: Das ... das ist ja mein Orden! Vierzig Jahre habe ich in der Gruft des Faustordens Wache gehalten. Ohne ihn war ich nur ein alter Mann am Weiher.'), { k: 'takeItem', item: 'kriegerorden', n: 1 }, { k: 'sfx', sfx: 'confirm' }, say('Arno: Du suchst das GOLDBAND für RAMBOSS? Dann hast du es verdient, den Weg zu kennen.\n\nDie Gruft liegt am ALPSTEIG, ganz im Nordosten, hinter einem Felsbrocken. Sprich die Losung: "Die Faust ruht nie."'), say('Drei Wächter werden dich prüfen, einer nach dem anderen. Danach warten vier Flammen.\n\nMerk dir, wie ein Kämpfer wächst: Erst lernt er STEHEN, dann SCHLAGEN, dann SIEGEN. Mehr verrate ich nicht.'), { k: 'setFlag', flag: 'gruft_offen', value: true }]),
    page([flag('gb_seherin')], [say('Arno: Lass mich. Ohne meinen Orden bin ich kein Krieger mehr. Ich habe ihn im Moor verloren, auf dem Weg nach Nebelmoor. Irgendwo bei einem Kürbis.')]),
    page([], [say('Arno: Früher war ich Wächter. Heute schaue ich den Fischen zu. Die prügeln sich wenigstens nicht.')])
  ]);
  talk(grub, 'kind', 'Kind', 'kid', 22, 16, 'left', 'Ich angle hier jeden Tag. Aber ich hab gar keine Angel. Nur einen Stock.', { move: 'turn' });
  look(grub, 'lore', 'Lore', 9, 6, 'Eine Lore voller Geröll. Ein Kiesling schläft darin – oder ist es nur ein Stein?');
  sign(grub, 's_stadt', 2, 17, 'GRUBENAU\nTief verwurzelt.');

  // ===== Route 4: Alpsteig (Süd -> Nord, hinauf in den Schnee) ================
  const r4 = mk('route4', 'ROUTE 4', 'outdoor', 'route', [
    'PPPPPPPPPdPPPPPPPPPP',
    'PnnnnnnnnndnnnnnnnnP',
    'PnNNNNnnnndnnQnnnnnP',
    'PnNNNNnnnddnnnnNNNnP',
    'PnNNNNnnndnnnnnNNNnP',
    'PnnnnnPPndnnnnnNNNnP',
    'PnnQnnPPndddnnnnnnnP',
    'PnnnnnnnnnndnnnPnnnP',
    'PPPPnnnNNNndnnnnnnnP',
    'PnnnnnnNNNnddddnnnnP',
    'PnnwwnnNNNnnnndnnQnP',
    'PnnwwnnnnnnnnndnnnnP',
    'PnnnnnnnPnnndddnnnnP',
    'PnQnnnnnnnnndnnnNNnP',
    'PnnnnnNNNnnddnnnNNnP',
    'PPnnnnNNNnndnnnnnnPP',
    'T.nnnnnnnnnd.nnnn..T',
    'T...n....._d...n...T',
    'T..gggg..._.....R..T',
    'T..gggg..._..gggg..T',
    'T..gggg.__...gggg..T',
    'T......._....gggg..T',
    'T===.===_.=====.===T',
    'T......._..........T',
    'T.gggg.._____......T',
    'T.gggg......_...f..T',
    'T.gggg......_......T',
    'T.........___..S...T',
    'TTTTTTTT._TTTTTTTTTT',
    'TZCZ....._.........T',
    'T........_.........T',
    'TTTTTTTTT_TTTTTTTTTT'
  ], null, { ambient: 'snow' });
  link(grub, 'north', r4, 4);
  enc(r4, 1, 'Bergwiese', 12, [['kaesli', 22, 25, 35], ['federix', 22, 25, 20], ['hirnix', 23, 25, 15], ['panzerit', 22, 24, 10], ['brockolit', 23, 25, 10], ['spukel', 23, 25, 10]]);
  enc(r4, 2, 'Tiefschnee', 12, [['frostel', 23, 26, 55], ['kaesli', 24, 26, 20], ['brockolit', 24, 26, 15], ['spukel', 24, 26, 10]]);
  fish(r4, [['zwickel', 24, 26, 50], ['flaschi', 24, 26, 40], ['lurchon', 25, 26, 10]]);
  rival(r4, 'rival3', 7, 27, 'right', 3);
  trainer(r4, 'lars', 'Lars', 'kid', 13, 23, 'left', { sight: 4 });
  trainer(r4, 'heidi', 'Heidi', 'senn', 5, 21, 'right');
  trainer(r4, 'alois', 'Alois', 'senn', 14, 17, 'left', { sight: 3 });
  trainer(r4, 'beat', 'Beat', 'man', 9, 12, 'right', { sight: 4 });
  trainer(r4, 'nora', 'Nora', 'teen', 13, 5, 'left', { sight: 3 });
  talk(r4, 'wanderin', 'Wanderin', 'woman', 17, 19, 'left', 'Weiter oben liegt Schnee. Im Tiefschnee verstecken sich Frostel. Man sieht nur ihre Ohren!', { move: 'turn' });
  talk(r4, 'senn', 'Alter Senn', 'senn', 5, 10, 'left', 'Der Bergsee friert nie ganz zu. Wer eine Angel hat, zieht hier die dicksten Brocken heraus.');
  // Im Schnee ganz oben liegt die verlorene Meisterleine des Abenteurers (siehe Zettel in der Kriegerhöhle).
  ev(r4, 'schneefels', 'Verschneiter Fels', 13, 2, [
    page([flag('ml_gefunden', true)], [say('Im Schnee neben dem Fels glitzert etwas ...\n\nEine Leine! Sie ist mit goldenen Fäden durchwirkt.'), { k: 'giveItem', item: 'meisterleine', n: 1 }, { k: 'setFlag', flag: 'ml_gefunden', value: true }]),
    page([], [say('Ein verschneiter Fels. Hier lag die Meisterleine.')])
  ]);
  talk(r4, 'hoehlenforscher', 'Höhlenforscher', 'oldman', 5, 30, 'up', 'In dieser Höhle soll ein uralter Krieger hausen. Ich habe mich nur bis zum ersten Tor getraut.\n\nDie Felsbrocken dort lassen sich schieben! Und wer sich verrennt, geht einfach kurz hinaus.');
  sign(r4, 's1', 15, 27, 'ROUTE 4 - ALPSTEIG\nNorden: Käsingen\nSüden: Grubenau');
  // ----- Kriegergruft (Suche nach dem Goldband, Schritte 5-7): Felsbrocken mit Losung, drei Wächter, Flammenrätsel, Truhe -----
  set(r4, 'objects', 16, 1, 'cliff'); set(r4, 'objects', 17, 1, 'cave'); set(r4, 'objects', 18, 1, 'cliff');
  const gruft = mk('gruft', 'KRIEGERGRUFT', 'cave', 'arena', [
    '#############',
    '###==^=^==###',
    '###oooooAo###',
    '###ooooooo###',
    '#####=o=#####',
    '#=^==ooo==^=#',
    '#ooooooooooo#',
    '#ooooooooooo#',
    '#Aooooooooo##',
    '#####=o=#####',
    '######o######',
    '######o######',
    '######o######',
    '######o######',
    '#=^==ooo==^=#',
    '#Aoooooooooo#',
    '#ooooooooooo#',
    '######E######'
  ], 'cave_floor');
  door(r4, { x: 17, y: 1 }, gruft, 6, 16);
  ev(r4, 'gruftfels', 'Felsbrocken', 17, 1, [
    page([flag('gruft_offen')], [say('Du sagst laut: "Die Faust ruht nie!"'), { k: 'sfx', sfx: 'rock' }, { k: 'wait', frames: 20 }, say('Der Felsbrocken rollt knirschend zur Seite. Dahinter klafft ein Spalt im Berg.'), { k: 'setFlag', flag: 'gruft_weg', value: true }]),
    page([], [say('Ein Felsbrocken lehnt an der Bergwand. Dahinter zieht es kalt hervor. Er bewegt sich keinen Millimeter.')])
  ], { sprite: 't_boulder', solid: true, visibleIf: [flag('gruft_weg', true)] });
  look(gruft, 'tafel_a', 'Steintafel', 1, 15, 'In den Stein gemeisselt: "Hier ruhen die Krieger des Faustordens. Wer das GOLDBAND begehrt, stelle sich drei Wächtern – und entzünde dann die vier Flammen."');
  const waechter = (n, y, name, intro) => npc(gruft, 'waechter' + n, 'Wächter ' + name, 'leader', 6, y, 'down', [page([], [say(intro), { k: 'battle', trainer: 'gruft' + n, win: [{ k: 'setFlag', flag: 'gruft_w' + n, value: true }, say('Der Wächter verneigt sich und gibt den Weg frei.')] }])], { visibleIf: [flag('gruft_w' + n, true)] });
  waechter(1, 13, 'Erz', 'Wächter Erz: Halt! Ein Krieger lernt zuerst zu STEHEN. Erste Prüfung: Halte meinem Ansturm stand!');
  waechter(2, 11, 'Sturm', 'Wächter Sturm: Wer steht, lernt zu SCHLAGEN. Zweite Prüfung: Zeig mir, wie hart du triffst!');
  waechter(3, 9, 'Glut', 'Wächter Glut: Wer schlägt, lernt zu SIEGEN. Dritte Prüfung: Besiege mich – erst danach wartet die Krone!');
  // Flammenrätsel: vier Feuerschalen in der Reihenfolge FUSS, FAUST, LORBEER, KRONE entzünden. Variable "gruft_seq" zählt mit.
  look(gruft, 'tafel_b', 'Steintafel', 1, 8, 'In den Stein gemeisselt: "Vier Flammen ehren den ersten Meister. Entzünde sie so, wie ein Kämpfer wächst: Erst lernt er STEHEN. Dann lernt er SCHLAGEN. Dann lernt er SIEGEN. Und zuletzt trägt er die KRONE."');
  const aus = [{ k: 'setVar', name: 'gruft_seq', op: '=', value: 0 }, { k: 'sfx', sfx: 'bump' }, say('Ein kalter Windstoss! Alle Flammen erlöschen. Das war die falsche Reihenfolge.')];
  const schale = (id, x, zeichen, nr) => {
    ev(gruft, id, 'Feuerschale (' + zeichen + ')', x, 6, [
      page([], [{ k: 'ask', text: 'In den Sockel dieser Feuerschale ist ein Zeichen gemeisselt: ' + zeichen + '. Entzünden?', yes: [{ k: 'if', cond: [{ k: 'var', name: 'gruft_seq', op: '==', value: nr - 1 }],
        then: nr < 4 ? [{ k: 'setVar', name: 'gruft_seq', op: '=', value: nr }, { k: 'sfx', sfx: 'fire' }, say('Die Flamme lodert auf und brennt ruhig weiter.')]
          : [{ k: 'setVar', name: 'gruft_seq', op: '=', value: 4 }, { k: 'setFlag', flag: 'gruft_tor', value: true }, { k: 'sfx', sfx: 'fire' }, { k: 'wait', frames: 20 }, { k: 'sfx', sfx: 'rock' }, say('Alle vier Flammen brennen! Ein tiefes Grollen geht durch die Gruft. Im Norden öffnet sich das Tor.')],
        else: aus }], no: [] }])
    ], { sprite: 's_brazier_off', solid: true, visibleIf: [{ k: 'var', name: 'gruft_seq', op: '<', value: nr }] });
    ev(gruft, id + '_an', 'Feuerschale (' + zeichen + ', brennt)', x, 6, [page([], [say('Die Flamme über dem Zeichen ' + zeichen + ' brennt ruhig.')])], { sprite: 's_brazier_on', solid: true, visibleIf: [{ k: 'var', name: 'gruft_seq', op: '>=', value: nr }] });
  };
  schale('schale_lorbeer', 2, 'ein LORBEERKRANZ', 3); schale('schale_fuss', 4, 'ein FUSS', 1); schale('schale_krone', 8, 'eine KRONE', 4); schale('schale_faust', 10, 'eine FAUST', 2);
  ev(gruft, 'grufttor', 'Steintor', 6, 4, [page([], [say('Ein massives Steintor mit vier eingemeisselten Flammen. Es rührt sich nicht.')])], { sprite: 't_gate', solid: true, visibleIf: [flag('gruft_tor', true)] });
  ev(gruft, 'truhe', 'Steintruhe', 6, 2, [page([], [say('In einer steinernen Truhe liegt, in rotes Tuch gewickelt, ein goldenes Stirnband. Es ist warm, als hätte es eben noch jemand getragen.'), { k: 'completeQuest', quest: 'goldband' }, say('Gib das GOLDBAND im Beutel RAMBOSS. Alle fünf Level erwacht dann eine alte Kunst in ihm.')])], { sprite: 's_pouch', solid: true, once: true });
  look(gruft, 'tafel_c', 'Steintafel', 8, 2, 'In den Stein gemeisselt: "Trägt der Krieger das GOLDBAND, erwachen drei Künste: BOLLWERK, KRIEGSSCHREI und zuletzt der ENDSCHLAG. Der Endschlag besiegt jeden Gegner, doch er gelingt nur ein einziges Mal. Dann braucht der Krieger Ruhe – oder einen KRAFTRIEGEL."');
  alpha(r4, 'alpha_glaziel', 4, 7, 'glaziel', 30, 'Im Schnee liegt ein schneeweisses Wiesel, gross wie ein Wolf. Als du näher kommst, stellt es die Eiszapfen-Mähne auf!', { k: 'giveItem', item: 'goldknochen', n: 1 });
  sign(r4, 's2', 12, 16, 'Ab hier Schneefall!\nIm Tiefschnee leben wilde Monster.');
  pouch(r4, 'item1', 1, 23, 'supertrank', 2);
  pouch(r4, 'item2', 17, 6, 'profileine', 2);
  pouch(r4, 'item3', 1, 9, 'beleber', 1);
  pouch(r4, 'item4', 18, 13, 'allheiler', 1);

  // ===== Kriegerhöhle (Route 4): zwei Rätsel, dahinter das legendäre RAMBOSS ====
  const hoehle = mk('hoehle', 'KRIEGERHÖHLE', 'cave', 'arena', [
    '###############',
    '##====^=^====##',
    '##oooooSooooo##',
    '##ooooooooooo##',
    '##ooooooooooo##',
    '######=o=######',
    '#==^==ooo==^==#',
    '#oAooooooooooo#',
    '#ooooooooooooo#',
    '#ooooooooooooo#',
    '######=o=######',
    '#==^==ooo==^==#',
    '#oo_ooooooo_oo#',
    '#ooooooooooooo#',
    '#oAooooooooooo#',
    '#######E#######'
  ], 'cave_floor');
  door(r4, { x: 2, y: 29 }, hoehle, 7, 14);
  // Rätsel 1: zwei Felsbrocken auf die beiden Siegel schieben -> das erste Tor öffnet sich.
  const boulder = (id, x, y) => ev(hoehle, id, 'Felsbrocken', x, y, [page([], [say('Ein schwerer Felsbrocken. Mit etwas Anlauf lässt er sich schieben.')])], { sprite: 't_boulder', solid: true, pushable: true });
  boulder('fels1', 5, 13); boulder('fels2', 9, 13);
  ev(hoehle, 'siegel', 'Siegel-Mechanik', 0, 0, [page([flag('hoehle_tor1', true), { k: 'blockAt', x: 3, y: 12 }, { k: 'blockAt', x: 11, y: 12 }], [
    { k: 'sfx', sfx: 'catch_click' }, { k: 'setTile', map: '', x: 3, y: 12, layer: 'ground', tile: T.plate_on }, { k: 'setTile', map: '', x: 11, y: 12, layer: 'ground', tile: T.plate_on },
    { k: 'setFlag', flag: 'hoehle_tor1', value: true }, { k: 'sfx', sfx: 'rock' }, say('Rumms! Beide Siegel sind beschwert. Im Norden öffnet sich ein Tor.')])], { trigger: 'push' });
  const gate = (id, x, y, f) => ev(hoehle, id, 'Steintor', x, y, [page([], [say('Ein massives Steintor. Es rührt sich keinen Millimeter.')])], { sprite: 't_gate', solid: true, visibleIf: [flag(f, true)] });
  gate('tor1', 7, 10, 'hoehle_tor1'); gate('tor2', 7, 5, 'hoehle_tor2');
  look(hoehle, 'tafel1', 'Steintafel', 2, 14, 'In den Stein gemeisselt: "Zwei Wächter aus Fels sollen auf den Siegeln ruhen. Wer sich verrennt, verlasse die Höhle und kehre zurück."');
  ev(hoehle, 'zettel', 'Zettel', 12, 14, [page([], [say('Ein vergilbter Zettel:\n\n"Ich habe es gesehen: RAMBOSS! Aber es zerreisst jede gewöhnliche Leine wie Papier. NUR DIE MEISTERLEINE KANN ES BÄNDIGEN.\n\nMeine habe ich ausgerechnet oben am Alpsteig im Schnee verloren, bei einem verschneiten Fels. So ein Pech! – Ein Abenteurer"')])], { sprite: 's_note', solid: true });
  // Rätsel 2: drei Hebel in der richtigen Reihenfolge (Stirnband, Faust, Schweif) -> das innere Tor öffnet sich. Variable "hebel" zählt mit.
  look(hoehle, 'tafel2', 'Steintafel', 2, 7, 'In den Stein gemeisselt: "So rüstet sich der Krieger: Zuerst bindet er das STIRNBAND. Dann ballt er die FAUST. Zuletzt schwingt er den SCHWEIF."');
  const reset = [{ k: 'setVar', name: 'hebel', op: '=', value: 0 }, { k: 'sfx', sfx: 'bump' }, say('Klonk ... Alle Hebel springen zurück. Das war die falsche Reihenfolge.')];
  const lever = (id, x, name, need) => {
    ev(hoehle, id, 'Hebel (' + name + ')', x, 8, [
      page([flag('hoehle_tor2')], [say('Der Hebel ist fest eingerastet.')]),
      page([], [{ k: 'ask', text: 'Auf dem Sockel dieses Hebels ist ein Zeichen eingemeisselt: ' + name + '. Hebel umlegen?', yes: [{ k: 'if', cond: [{ k: 'var', name: 'hebel', op: '==', value: need }],
        then: need < 2 ? [{ k: 'setVar', name: 'hebel', op: '=', value: need + 1 }, { k: 'sfx', sfx: 'catch_click' }, say('Klack! Der Hebel rastet ein.')]
          : [{ k: 'setVar', name: 'hebel', op: '=', value: 3 }, { k: 'setFlag', flag: 'hoehle_tor2', value: true }, { k: 'sfx', sfx: 'catch_click' }, { k: 'wait', frames: 20 }, { k: 'sfx', sfx: 'rock' }, say('Klack! Ein tiefes Grollen geht durch die Höhle. Das innere Tor öffnet sich!')],
        else: reset }], no: [] }])
    ], { sprite: 't_lever_off', solid: true, visibleIf: [{ k: 'var', name: 'hebel', op: '<=', value: need }] });
    ev(hoehle, id + '_an', 'Hebel (' + name + ', umgelegt)', x, 8, [page([flag('hoehle_tor2')], [say('Der Hebel ist fest eingerastet.')]), page([], [{ k: 'ask', text: 'Dieser Hebel (' + name + ') ist schon umgelegt. Alle Hebel zurückstellen?', yes: reset, no: [] }])], { sprite: 't_lever_on', solid: true, visibleIf: [{ k: 'var', name: 'hebel', op: '>', value: need }] });
  };
  lever('hebel_faust', 3, 'eine FAUST', 1); lever('hebel_schweif', 7, 'ein SCHWEIF', 2); lever('hebel_band', 11, 'ein STIRNBAND', 0);
  // Die Kammer des Kriegers
  ev(hoehle, 'ramboss', 'Ramboss', 7, 2, [page([], [say('Auf dem Sockel thront ein gewaltiges Monster mit rotem Stirnband. Langsam öffnet es ein Auge ...'), { k: 'sfx', sfx: 'rock' }, say('RAMBOSS: GRRROOOAAAR!'), { k: 'wildBattle', species: 'ramboss', level: 40 }])], { sprite: 'mon_ramboss_icon', solid: true, visibleIf: [{ k: 'caught', species: 'ramboss', not: true }] });
  look(hoehle, 'tafel3', 'Steintafel', 4, 2, 'In den Stein gemeisselt: "Hier wacht RAMBOSS, der Krieger aus Stahl. Kein gewöhnliches Band hält ihn."');
  set(hoehle, 'objects', 4, 2, 'tablet');
  // Suche nach dem Goldband, Schritt 1: Wo Ramboss sass, liegt nach dem Fang ein Pergament.
  ev(hoehle, 'pergament', 'Altes Pergament', 7, 2, [page([], [say('Wo RAMBOSS sass, liegt ein altes Pergament:\n\n"Dem Krieger fehlt seine Krone: das GOLDBAND seines ersten Meisters. Es ruht in der Gruft des Faustordens.\n\nDen Weg weist dir, wer in die Kugel blickt – dort, wo der Nebel wohnt."'), { k: 'startQuest', quest: 'goldband' }])], { sprite: 's_note', solid: true, visibleIf: [{ k: 'caught', species: 'ramboss' }] });

  // ===== Käsingen (Bergdorf im Schnee) ========================================
  const kaes = mk('kaesingen', 'KÄSINGEN', 'outdoor', 'dorf', [
    'PPPPPPPPPPPPPPPPPPPPPPPPPP',
    'PnnnnnnnnnnnnnnnnnnnnnnnnP',
    'PnnnnnnnnnnnnnnnnnnnnnnnnP',
    'PnnnnnnnnnnnnnnnnnnnnnnnnP',
    'PnnnnnnnnnnnnnnnnnnnnnnnnP',
    'PnnnndnnnnnnndnnnnnnndnnnP',
    'PnnnnddddddddddddddddddnnP',
    'PnKnnnnnnnnnndnnnnAnnnnnnP',
    'PnnnnnQnnnnnndnnnnnnnnnKnP',
    'PnnnnnnnnnnnndnnnnnnnnnnnP',
    'ddddddddddddddnnnnnwwwnnnP',
    'PnnnnnnnnnnnndnnnnnwwwnnnP',
    'PnnnnnnnnnnnndnnnnnnnnnnnP',
    'PnnnnnnnnnnnndnnnnnnnnnnnP',
    'PnnnnnnnnnnnndnnnnnnnnnnnP',
    'PnnnndddddddddddddddnnnnnP',
    'PnnnnnnnnnnnndnnnnnnnQnnnP',
    'PnSnnnnnnnnnndnnnKnnnnnnnP',
    'PnnnnnnnnnnnndnnnnnnnnnnnP',
    'PPPPPPPPPPPPPdPPPPPPPPPPPP'
  ], null, { ambient: 'snow' });
  link(r4, 'north', kaes, -4);
  const dGym4 = building(kaes, 'gym_cheese', 3, 2), dK1 = building(kaes, 'house', 12, 2), dK2 = building(kaes, 'house', 19, 2);
  const dHeal4 = building(kaes, 'heal', 3, 12), dShop4 = building(kaes, 'shop', 17, 12);
  fish(kaes, [['zwickel', 26, 28, 50], ['flaschi', 26, 28, 35], ['lurchon', 27, 28, 15]]);
  // ----- Eisgrotte: Rutschrätsel. Auf Eis gleitet man weiter, bis etwas im Weg ist (beste Lösung: 8 Rutschpartien).
  // Der Uferstreifen unten ist fester Boden; das Layout ist so gewählt, dass man von JEDEM erreichbaren Feld zurück zum Eingang kommt (tests/t27 prüft das). -----
  set(kaes, 'objects', 22, 1, 'cliff'); set(kaes, 'objects', 23, 1, 'cave'); set(kaes, 'objects', 24, 1, 'cliff');
  const grotte = mk('eisgrotte', 'EISGROTTE', 'cave', 'route', [
    '#############',
    '######F######',
    '#ooooSooSooo#',
    '#oooooSooooo#',
    '#ooooooSoooo#',
    '#oooooooSSoo#',
    '#ooooooooooo#',
    '#ooooooooooo#',
    '#oooSooooooo#',
    '#ooSoSoooSoo#',
    '#FFFFFFFFFFF#',
    '######F######',
    '######E######'
  ], 'ice');
  door(kaes, { x: 23, y: 1 }, grotte, 6, 11);
  ev(grotte, 'tafel', 'Eistafel', 5, 11, [page([], [say('In das Eis geritzt: "Wer aufs Eis tritt, gleitet, bis ihn etwas aufhält. Der Schatz liegt geradeaus – und doch nicht."')])], { sprite: 's_note', solid: true });
  ev(grotte, 'schatz', 'Eistruhe', 6, 1, [page([], [say('In einer Truhe aus Eis liegen drei Dinge, sorgfältig in Stroh verpackt.'), { k: 'giveItem', item: 'topbeleber', n: 1 }, { k: 'giveItem', item: 'kraftfutter', n: 1 }, { k: 'giveItem', item: 'goldknochen', n: 1 }, { k: 'setFlag', flag: 'eisgrotte', value: true }])], { sprite: 's_pouch', solid: true, once: true });
  talk(kaes, 'eisfan', 'Schlittschuhfan', 'teen', 23, 3, 'up', 'In der Grotte da oben ist alles spiegelglatt. Ich bin eine Stunde lang nur im Kreis gerutscht!', { move: 'turn' });
  healCenter('heil4', kaes, dHeal4, ['Sennerin', 'senn', 'Nach einem Tag im Schnee gibt es nichts Besseres als ein warmes Heilzentrum. Und Fondue.']);
  shopMap('shop4', 'KÄSELÄDELI', kaes, dShop4, 'shop_kaesingen', 'Grüezi! Die Käseschnitten sind noch warm!', ['Kunde', 'man', [page([], [say('Eine Käseschnitte heilt mehr als ein Supertrank und kostet weniger. Nur die Finger kleben danach.')])]]);
  gymMap('arena4', 'ARENA KÄSINGEN', kaes, dGym4, 'floor_wood', 'C', true, ['urs', 'Urs', 'urs'], ['reto', 'Reto', 'senn'], ['vreni', 'Vreni', 'senn'],
    'Yo! Urs kämpft mit Käse-Monstern.\n\nFeuer lässt sie schmelzen, Gift lässt sie schimmeln und Käfer fressen sie auf. Geister und Kämpfer sollten sich aber in Acht nehmen!', 'Du hast den Käsekeller bezwungen! Die Löchermedaille ist echt löchrig.', 'gym4');
  const hausK1 = house('haus_kaes1', 'CHALET', kaes, dK1, 3);
  npc(hausK1, 'grosi', 'Grosi', 'oldwoman', 5, 2, 'down', [
    page([flag('grosi_geschenk')], [say('Grosi: Iss, Kind, iss! Du bist ja nur Haut und Knochen.')]),
    page([], [say('Grosi: Du bist den ganzen Berg hochgewandert? Du armes Ding! Hier, nimm etwas Warmes mit.'), { k: 'giveItem', item: 'kaeseschnitte', n: 3 }, { k: 'setFlag', flag: 'grosi_geschenk', value: true }])
  ]);
  talk(hausK1, 'enkel', 'Enkel', 'kid', 2, 3, 'right', 'Mein Käsli ist heute Morgen im Fonduetopf eingeschlafen. Jetzt ist es ein Fonduro!');
  const hausK2 = house('haus_kaes2', 'CHALET', kaes, dK2, 1);
  talk(hausK2, 'kaeser', 'Käser', 'senn', 2, 2, 'down', 'Guter Käse braucht Löcher. Aber wer macht die Löcher? Niemand weiss es. Ich vermute: Bodenlos.');
  talk(hausK2, 'tourist', 'Tourist', 'man', 5, 4, 'up', 'Ich bin wegen der Aussicht hier. Leider schneit es seit drei Wochen.');
  guard(kaes, 'waechter', 1, 10, 'right', 1, 9, 'down', 'gym4', 'Halt! Die Aktenallee führt nach Amtshausen. Dort braucht man für alles einen Nachweis.\n\nZeig mir zuerst die Löchermedaille!', 'Die Löchermedaille, sehr schön. Du darfst passieren. Vergiss deinen Ausweis nicht!');
  talk(kaes, 'senn', 'Senn', 'senn', 8, 8, 'down', 'Holadrio! Willkommen in Käsingen. Hier oben ist die Luft gut und der Käse besser.', { move: 'wander', range: 2 });
  talk(kaes, 'marktfrau', 'Marktfrau', 'woman', 18, 8, 'up', 'Frischer Bergkäse! Heute im Angebot: derselbe wie gestern.');
  talk(kaes, 'teen', 'Teenie', 'teen', 16, 11, 'right', 'Im See leben Lurchon. Mit etwas Geduld beisst eines an!', { move: 'turn' });
  talk(kaes, 'kind', 'Kind', 'kid', 9, 17, 'right', 'Ich baue einen Schneemann. Er sieht aus wie ein Käsli. Alles hier sieht aus wie ein Käsli.', { move: 'wander', range: 1 });
  talk(kaes, 'opa', 'Alter Mann', 'oldman', 22, 15, 'left', 'Urs und ich waren zusammen in der Käserschule. Er hat schon damals mit dem Essen gekämpft.');
  talk(kaes, 'matrose', 'Matrose', 'sailor', 5, 17, 'up', 'Das Meer ist hier oben auch nicht. Ich frage mal in Amtshausen nach. Die haben sicher ein Formular dafür.');
  look(kaes, 'laib', 'Käselaib', 2, 7, 'Ein riesiger Käselaib. Er ist älter als du und riecht auch so.');
  sign(kaes, 's_stadt', 2, 17, 'KÄSINGEN\nAlles Käse. Im besten Sinn.');

  // ===== Route 5: Aktenallee (Ost -> West) ====================================
  const r5 = mk('route5', 'ROUTE 5', 'outdoor', 'route', [
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTPPPPPPPP',
    'T...F...gggg......gggg.........nnNNNnP',
    'T...F...gggg..h...gggg....R....nnNNNnP',
    'T...F...gggg..............gggg.nnnnnnP',
    'T...F.........ppppppp.....gggg..nnQnnP',
    'T.L.F.pppppppppLh...p.....gggg...nnnnP',
    'ppppppp...J.........p..S..........dnnP',
    'T.L.F...gggg........ppppppppp__ddddddd',
    'T...F...gggg..U.............p....nnnnP',
    'T...F...gggg........gggg....pL...nnNNP',
    'T...F...............gggg.........nnNNP',
    'T...F..O............gggg..f.....nnnnnP',
    'T...F...........................nnnnnP',
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTPPPPPP'
  ], null, { ambient: 'paper' });
  link(kaes, 'west', r5, 3);
  enc(r5, 1, 'Hohes Gras', 12, [['stempli', 28, 31, 26], ['glimmi', 28, 31, 22], ['hirnix', 29, 31, 12], ['kissi', 28, 31, 10], ['socki', 28, 31, 10], ['spukel', 29, 31, 6], ['gueselsack', 29, 31, 6], ['voltigo', 30, 32, 5], ['drakling', 30, 32, 3]]);
  enc(r5, 2, 'Tiefschnee', 12, [['frostel', 28, 31, 60], ['kaesli', 28, 30, 25], ['brockolit', 28, 31, 15]]);
  rival(r5, 'rival4', 5, 5, 'down', 3);
  trainer(r5, 'ole', 'Ole', 'sailor', 30, 5, 'down', { sight: 2 });
  trainer(r5, 'finn', 'Finn', 'teen', 24, 9, 'up', { sight: 2 });
  trainer(r5, 'jo', 'Jo', 'punk', 21, 8, 'up', { sight: 2 });
  trainer(r5, 'gerda', 'Gerda', 'office', 16, 3, 'down', { sight: 2 });
  trainer(r5, 'kunz', 'Kunz', 'office', 9, 4, 'down', { sight: 2 });
  talk(r5, 'bote', 'Amtsbote', 'office', 13, 8, 'left', 'Ich habe einen Stapel Akten fallen lassen. Der Wind hat sie über die ganze Allee verteilt. Das gibt Ärger!', { move: 'wander', range: 1 });
  talk(r5, 'frau', 'Spaziergängerin', 'woman', 25, 2, 'down', 'Seit die Akten herumfliegen, wimmelt es hier von Stempli. Die stempeln sogar die Bäume ab.');
  sign(r5, 's1', 23, 6, 'ROUTE 5 - AKTENALLEE\nWesten: Amtshausen\nOsten: Käsingen');
  pouch(r5, 'akte', 1, 11, 'formular_a38', 1, { name: 'Formular A38 (Quest)', visibleIf: [{ k: 'questActive', quest: 'akte' }] });
  pouch(r5, 'item1', 35, 1, 'hypertrank', 1);
  pouch(r5, 'item2', 7, 11, 'profileine', 2);
  pouch(r5, 'item3', 29, 11, 'beleber', 1);
  pouch(r5, 'item4', 1, 1, 'allheiler', 2);

  // ===== Amtshausen (Bürostadt) ===============================================
  const amt = mk('amtshausen', 'AMTSHAUSEN', 'outdoor', 'stadt', [
    'TTTTTTTTTTTTTTTTTTTTTTTTTT',
    'T........................T',
    'T........................T',
    'T........................T',
    'T........................T',
    'T.rrrrrrrrrrrrrrrrrrrrrr.T',
    'T.rLppppppppppppppppppLr.T',
    'T.rpp.....o.ww.o.....ppr.T',
    'T.rpp..h....ww....h..ppr.T',
    'T.rpp................ppr.T',
    'T.rpppppppppppppppppppprrr',
    'T.rpp................ppr.T',
    'T.rLppppppppHpppppppppLr.T',
    'T.rrrrrrrrrrrrrrrrrrrrrr.T',
    'T...............r........T',
    'T...............r........T',
    'T...............r........T',
    'T..rrrrrrrrrrrrrrrrrrrr..T',
    'T...............r........T',
    'TTTTTTTTTTTTTTTTrTTTTTTTTT'
  ]);
  link(r5, 'west', amt, -4);
  const dAmt = building(amt, 'block', 2, 2), dGym5 = building(amt, 'gym_office', 10, 2), dA1 = building(amt, 'house2', 19, 2);
  const dHeal5 = building(amt, 'heal', 3, 14), dShop5 = building(amt, 'shop', 10, 14), dA2 = building(amt, 'house2', 18, 14);
  fish(amt, [['flaschi', 30, 32, 55], ['zwickel', 30, 33, 35], ['drakling', 30, 30, 10]]);
  healCenter('heil5', amt, dHeal5, ['Beamter', 'office', 'Hier muss man zum Heilen keine Nummer ziehen. Ein Skandal! Ich habe mich beschwert.']);
  shopMap('shop5', 'AMTSKIOSK', amt, dShop5, 'shop_amtshausen', 'Guten Tag. Bitte halten Sie Ihr Geld bereit.', ['Kundin', 'woman', [
    page([badge('gym5', true)], [say('Die Meisterleine gibt es nur für Leinenmeister. Logisch, eigentlich.')]),
    page([], [say('Ein LEINENMEISTER! Darf ich ein Autogramm? In dreifacher Ausführung, bitte.')])
  ]]);
  gymMap('arena5', 'ARENA AMTSHAUSEN', amt, dGym5, 'floor_office', 'i', false, ['stempel', 'Dr. Stempel', 'stempel'], ['ida', 'Ida', 'office'], ['egli', 'Egli', 'office'],
    'Yo! Dr. Stempel mischt Büro- und Glitzer-Monster.\n\nBüro fürchtet Feuer, Wasser, Wind und Käfer. Glitzer wird im Dreck stumpf: nimm Boden-Attacken! Geister wirken hier gar nicht.', 'GENEHMIGT! Du bist amtlich beglaubigter LEINENMEISTER!', 'gym5');
  const amtIn = mk('amt', 'DAS AMT', 'indoor', 'haus', ['WWPWWVWWPW', 'iojoooojoi', '[--]oo[--]', 'oooooooooo', 'ofoooooofo', 'oooocooooo'], 'floor_office');
  door(amt, dAmt, amtIn, 4, 5);
  npc(amtIn, 'beamtin', 'Beamtin', 'office', 1, 1, 'down', [
    page([{ k: 'questDone', quest: 'akte' }], [say('Beamtin: Ihr Vorgang ist abgeschlossen. Bitte gehen Sie weiter.')]),
    page([{ k: 'questActive', quest: 'akte' }, { k: 'hasItem', item: 'formular_a38', n: 1 }], [say('Beamtin: Das Formular A38! In dreifacher Ausführung! Sie haben keine Ahnung, was Sie mir ersparen.'), { k: 'takeItem', item: 'formular_a38', n: 1 }, { k: 'completeQuest', quest: 'akte' }, say('Beamtin: Als Dank erhalten Sie diese Leine aus der Asservatenkammer. Bitte hier quittieren.')]),
    page([{ k: 'questActive', quest: 'akte' }], [say('Beamtin: Das Formular A38 muss irgendwo auf der Aktenallee liegen. Der Bote hat es dort verloren.')]),
    page([], [say('Beamtin: Schalter 1. Ohne Formular A38 kann ich nichts für Sie tun.\n\nLeider hat unser Bote das letzte Exemplar auf der Aktenallee verloren. Würden Sie es suchen?'), { k: 'startQuest', quest: 'akte' }])
  ]);
  talk(amtIn, 'beamter', 'Beamter', 'office', 8, 1, 'down', 'Schalter 2. Zuständig für Anträge auf Antragsformulare. Schalter 1 ist da drüben.');
  talk(amtIn, 'wartender', 'Wartender', 'oldman', 5, 4, 'up', 'Ich warte seit Dienstag. Welcher Dienstag? Das weiss ich nicht mehr.');
  const hausA1 = house('haus_amt1', 'WOHNUNG', amt, dA1, 2, 'floor_office');
  // Quiz: drei Fragen zu Typen und Spielmechanik; Variable "quiz" zählt die richtigen Antworten.
  const frage = (text, opts, right) => [{ k: 'choice', text: text, options: opts, name: 'quiz_a' }, { k: 'if', cond: [{ k: 'var', name: 'quiz_a', op: '==', value: right }], then: [{ k: 'sfx', sfx: 'confirm' }, { k: 'setVar', name: 'quiz', op: '+', value: 1 }, say('Richtig!')], else: [{ k: 'sfx', sfx: 'bump' }, say('Leider falsch.')] }];
  npc(hausA1, 'quiz', 'Quizmeister', 'office', 6, 4, 'left', [
    page([{ k: 'questDone', quest: 'quiz' }], [say('Quizmeister: Du hast mein Quiz bestanden. Seither stelle ich die Fragen nur noch meinem Spiegelbild.')]),
    page([], [say('Quizmeister: Willkommen beim grossen Leinenmeister-Quiz! Drei Fragen, drei richtige Antworten – dann winkt ein Preis.'), { k: 'startQuest', quest: 'quiz' }, { k: 'setVar', name: 'quiz', op: '=', value: 0 }]
      .concat(frage('Frage 1: Welcher Typ ist gegen PLASTIK besonders stark?', 'Wasser;Feuer;Elektro', 1), frage('Frage 2: Was passiert, wenn FLASCHI einen Riss bekommt?', 'Es flieht;Wird Typ Wasser;Es schläft ein', 1), frage('Frage 3: Womit lässt sich RAMBOSS bändigen?', 'Profileine;Leckerli;Meisterleine', 2),
        [{ k: 'if', cond: [{ k: 'var', name: 'quiz', op: '>=', value: 3 }], then: [say('Quizmeister: Drei von drei! Bravo. Hier ist dein Preis.'), { k: 'completeQuest', quest: 'quiz' }], else: [say('Quizmeister: Das reicht leider nicht. Komm wieder, wenn du mehr weisst. Die Fragen bleiben dieselben. Psst!')] }]))
  ]);
  talk(hausA1, 'frau', 'Frau', 'woman', 4, 2, 'down', 'Mein Glimmi hat die ganze Wohnung vollgeglitzert. Der Vermieter verlangt ein Formular dafür.');
  const hausA2 = house('haus_amt2', 'WOHNUNG', amt, dA2, 3, 'floor_office');
  npc(hausA2, 'zocker', 'Zocker', 'teen', 5, 2, 'down', [
    page([flag('champion')], [say('Du bist LEINENMEISTER? Auf welcher Stufe? Unter SCHWIERIG zählt das nicht. Sorry, ist so.')]),
    page([], [say('Ich spiele nur auf SCHWIERIG. Da sind die Gegner stärker und schlauer. Alles andere ist was für Anfänger.')])
  ]);
  // Kampfschule: drei Trainer hintereinander ohne Heilung dazwischen (jederzeit wiederholbar; die Belohnung gibt es einmal).
  const dojoWin = [{ k: 'if', cond: [{ k: 'questDone', quest: 'dojo', not: true }], then: [say('Kira: Drei Siege am Stück. Du bist würdig. Nimm das als Zeichen meiner Achtung.'), { k: 'completeQuest', quest: 'dojo' }], else: [say('Kira: Wieder bestanden. Deine Monster werden immer stärker.')] }];
  const dojoLose = [say('Kira: Genug für heute. Ruh dich aus und versuche es wieder. Die Kampfschule ist immer offen.')];
  npc(amt, 'kira', 'Meisterin Kira', 'leader', 5, 11, 'right', [page([{ k: 'hasParty' }], [{ k: 'startQuest', quest: 'dojo' }, { k: 'ask', text: 'Kira: Das ist die Kampfschule von Amtshausen. Drei Kämpfe hintereinander, keine Pause, keine Heilung dazwischen. Traust du dich?', yes: [
    say('Kira: Dann los. Timon, du zuerst!'),
    { k: 'battle', trainer: 'dojo1', canLose: true, lose: dojoLose, win: [say('Kira: Weiter. Ronja!'), { k: 'battle', trainer: 'dojo2', canLose: true, lose: dojoLose, win: [say('Kira: Und nun trittst du gegen mich an.'), { k: 'battle', trainer: 'dojo3', canLose: true, lose: dojoLose, win: dojoWin }] }] }
  ], no: [say('Kira: Komm wieder, wenn du bereit bist.')] }]), page([], [say('Kira: Ohne Monster gibt es hier nichts zu lernen.')])]);
  talk(amt, 'beamter', 'Beamter', 'office', 6, 9, 'right', 'Willkommen in Amtshausen. Bitte gehen Sie rechts, grüssen Sie links und füllen Sie nichts falsch aus.', { move: 'wander', range: 1 });
  talk(amt, 'beamtin', 'Beamtin', 'office', 17, 11, 'left', 'Mittagspause ist von 11.45 bis 13.15 Uhr. Kämpfe bitte nur ausserhalb der Pausenzeiten.');
  talk(amt, 'frau', 'Frau', 'woman', 9, 8, 'right', 'Im Brunnen soll ein Drakling wohnen. Das Amt streitet es ab. Es gibt nämlich kein Formular für Drachen.', { move: 'turn' });
  talk(amt, 'opa', 'Alter Mann', 'oldman', 19, 8, 'left', 'Dr. Stempel war schon Amtsleiter, als ich ein Kind war. Er hat damals meinen Schnuller abgestempelt.');
  talk(amt, 'kind', 'Kind', 'kid', 13, 18, 'up', 'Wenn ich gross bin, werde ich Stempel. Nicht Beamter. Stempel!', { move: 'wander', range: 2 });
  talk(amt, 'punk', 'Punk', 'punk', 22, 18, 'left', 'Ich hab ein Graffiti beantragt. Bearbeitungszeit: vier Jahre. Voll der Abturn.');
  talk(amt, 'matrose', 'Matrose', 'sailor', 4, 18, 'right', 'Sie sagen, für das Meer bin ich hier falsch. Ich soll es in Welpenhain am Teich versuchen. Na dann!');
  look(amt, 'brunnen', 'Amtsbrunnen', 13, 8, 'Der Amtsbrunnen. Baden, Angeln und Münzenwerfen nur mit Genehmigung. Steht da. Hält sich niemand dran.');
  sign(amt, 's_stadt', 8, 18, 'AMTSHAUSEN\nOrdnung muss sein.');
  guard(amt, 'waechter', 16, 18, 'up', 15, 18, 'right', 'gym5', 'Halt! Im Süden liegt das Nebelmoor. Dort spukt es. Sagt das Amt natürlich nicht offiziell.\n\nOhne Stempelmedaille darf ich niemanden durchlassen.', 'Die Stempelmedaille! Dann wünsche ich viel Mut. Im Nebel immer schön auf dem Weg bleiben!');
  set(amt, 'objects', 8, 18, 'sign_x');

  // ===== Route 6: Nebelpfad (Amtshausen -> Süden) =============================
  const r6 = mk('route6', 'ROUTE 6', 'outdoor', 'route', [
    'TTTTTTTTT_TTTTTTTTTT',
    'T........_.........T',
    'T..gggg.._...uuuu..T',
    'T..gggg..__..uvvu..T',
    'T..gggg...u..uvvu..T',
    'T.........u..uuuu.lT',
    'TTTTT..uuuuuu...TTTT',
    'T...I..u....gggg...T',
    'T......uu...gggg...T',
    'T.gggg..u...gggg.I.T',
    'T.gggg..uuu........T',
    'T.gggg....u..l.....T',
    'T...l.....uu.......T',
    'TTTTTTT....u..TTTTTT',
    'T..vvv.....u.......T',
    'T..vvv..i..uu.gggg.T',
    'T...........u.gggg.T',
    'T..I........u.gggg.T',
    'T.....gggg..u......T',
    'T.....gggg.uu...k..T',
    'T.....gggg.u.......T',
    'T..l.......u....I..T',
    'TTTTTTTTT..u.TTTTTTT',
    'T........uuu.......T',
    'T........u.........T',
    'TTTTTTTTTuTTTTTTTTTT'
  ], null, { ambient: 'fog', fogSight: 2 });      // Nebel: nur 2 Felder Sicht (mit Laterne 3)
  link(amt, 'south', r6, 7);
  enc(r6, 1, 'Sumpfgras', 12, [['socki', 31, 34, 22], ['kissi', 31, 34, 20], ['nebling', 32, 35, 16], ['orakli', 32, 35, 10], ['fungor', 32, 34, 10], ['lakengraf', 33, 35, 8], ['bohrox', 33, 34, 8], ['geniux', 33, 35, 6]]);
  // Suche nach dem Goldband, Schritt 3: Der verlorene Orden glänzt zwischen Kürbis (16,19) und totem Baum (16,21) – sichtbar erst nach dem Hinweis der Seherin.
  ev(r6, 'orden', 'Etwas Glänzendes', 16, 20, [page([], [say('Im Schlamm glänzt etwas ... ein alter Orden mit einer geballten Faust darauf!'), { k: 'giveItem', item: 'kriegerorden', n: 1 }, { k: 'setFlag', flag: 'gb_orden', value: true }])], { sprite: 's_glint', solid: true, visibleIf: [flag('gb_seherin'), flag('gb_orden', true)] });
  enc(r6, 7, 'Aus dem Nebel', 5, [['nebling', 32, 35, 30], ['socki', 31, 34, 25], ['spukel', 31, 34, 15], ['kissi', 31, 34, 15], ['lakengraf', 33, 35, 10], ['albtraum', 33, 35, 5]], 'fog');   // überall, auch ausserhalb des Grases
  fish(r6, [['nebling', 31, 34, 55], ['scherox', 32, 34, 30], ['flaschi', 31, 33, 15]]);
  trainer(r6, 'luna', 'Luna', 'medium', 12, 8, 'left', { sight: 3 });
  trainer(r6, 'nico', 'Nico', 'ghostfan', 7, 11, 'right', { sight: 3 });
  trainer(r6, 'rob', 'Rob', 'teen', 15, 14, 'left', { sight: 4 });
  trainer(r6, 'cleo', 'Cleo', 'medium', 8, 20, 'right', { sight: 3 });
  npc(r6, 'wanderer', 'Verirrter', 'man', 10, 1, 'left', [
    page([flag('laterne_geschenk', true)], [say('Du willst da hinein? Im Nebel sieht man keine zwei Schritte weit, und überall tauchen plötzlich Monster auf!\n\nNimm meine Laterne, damit siehst du etwas weiter. Ich gehe keinen Meter mehr.'), { k: 'giveItem', item: 'laterne', n: 1 }, { k: 'setFlag', flag: 'laterne_geschenk', value: true }]),
    page([], [say('Ich wollte nur kurz zum Kiosk. Das war vor drei Tagen. Dieser Nebel! Zum Glück hast du jetzt die Laterne.')])
  ]);
  talk(r6, 'oma', 'Kräuterfrau', 'oldwoman', 16, 23, 'left', 'Im Moor wachsen die besten Pilze. Manche wachsen einem sogar hinterher.');
  look(r6, 'stein1', 'Gedenkstein', 18, 5, 'Auf dem Stein steht: "Hier ruht meine linke Socke. Sie war die bessere von beiden."');
  look(r6, 'stein2', 'Gedenkstein', 13, 11, 'Verwitterte Schrift: "Wer im Nebel pfeift, bekommt Antwort."');
  sign(r6, 's1', 5, 1, 'ROUTE 6 - NEBELPFAD\nSüden: Nebelmoor\nNorden: Amtshausen');
  pouch(r6, 'item1', 1, 12, 'hypertrank', 1);
  pouch(r6, 'item2', 18, 18, 'beleber', 1);
  pouch(r6, 'item3', 1, 21, 'profileine', 2);
  pouch(r6, 'item4', 17, 2, 'allheiler', 2);

  // ===== Nebelmoor (Moordorf mit Spuk-Arena) ==================================
  const moor = mk('nebelmoor', 'NEBELMOOR', 'outdoor', 'dorf', [
    'TTTTTTTTTTTTTuTTTTTTTTTTTT',
    'T............u...........T',
    'T............u...........T',
    'T............u...........T',
    'T............u...........T',
    'T....u.......u...u.......T',
    'T....uuuuuuuuuuuuu.......T',
    'T.I..........u.....vvvv..T',
    'T.....l..i...u..e..vvvv..T',
    'T............u.....vvvv.IT',
    'T..k.........u...........T',
    'T............u......l....T',
    'T............u...........T',
    'T............u...........T',
    'T............u...........T',
    'T....uuuuuuuuuuuuuuu.....T',
    'T..I......e........i..l..T',
    'T.S..............k.......T',
    'T........................T',
    'TTTTTTTTTTTTTTTTTTTTTTTTTT'
  ], null, { ambient: 'fog', fogSight: 3 });
  link(r6, 'south', moor, -4);
  const dGym6 = building(moor, 'gym_ghost', 3, 2), dM1 = building(moor, 'house', 16, 2), dHeal6 = building(moor, 'heal', 3, 12), dM2 = building(moor, 'house', 8, 12), dShop6 = building(moor, 'shop', 16, 12);
  fish(moor, [['nebling', 35, 38, 55], ['scherox', 35, 38, 35], ['drakling', 34, 36, 10]]);
  healCenter('heil6', moor, dHeal6, ['Geisterfan', 'ghostfan', 'Die Pflegerin hier heilt sogar Gespenster. Die bezahlen allerdings nie.']);
  shopMap('shop6', 'NEBELKRÄMER', moor, dShop6, 'shop_nebelmoor', 'Tritt näher ... Im Nebel sieht man die Preise nicht so genau.', ['Kunde', 'oldman', [page([], [say('Die Meisterleine verkauft er nur an Leute mit Spukmedaille. Alle anderen kriegen Gänsehaut. Gratis.')])]]);
  gymMap('arena6', 'ARENA NEBELMOOR', moor, dGym6, 'floor_spook', 'B', true, ['selma', 'Selma', 'selma'], ['kaspar', 'Kaspar', 'ghostfan'], ['vera', 'Vera', 'medium'],
    'Yo! Selma mischt Geist- und Psycho-Monster.\n\nGeist trifft beide hart, Käfer ärgern Psycho, Glitzer und Käse vertreiben Geister. Normale Attacken und Kampf-Attacken gehen bei Geistern ins Leere!', 'Du hast dich nicht gegruselt! Die Spukmedaille gehört dir.', 'gym6');
  const hausM1 = mk('haus_seherin', 'HAUS DER SEHERIN', 'indoor', 'haus', ['WRWWPWRW', 'BooooooB', 'oooQoooo', 'oooooooo', 'olooooko', 'oocooooo'].map(r => r.replace('k', 'K')), 'floor_spook');
  door(moor, dM1, hausM1, 2, 5);
  npc(hausM1, 'seherin', 'Seherin', 'medium', 3, 1, 'down', [
    // Suche nach dem Goldband, Schritt 2: Die Seherin weiss, wer den Weg kennt und wo sein verlorener Orden liegt.
    page([{ k: 'questDone', quest: 'goldband' }], [say('Seherin: Die Kugel zeigt ... einen Krieger mit goldenem Stirnband. Es steht ihm ausgezeichnet.')]),
    page([flag('gruft_offen')], [say('Seherin: Die Kugel zeigt ... den Alpsteig, ganz oben im Nordosten. Einen Fels vor einem Spalt, drei Wächter, vier Flammen. Mehr sehe ich nicht.')]),
    page([{ k: 'hasItem', item: 'kriegerorden' }], [say('Seherin: Du hast den Orden gefunden! Bring ihn dem alten ARNO in GRUBENAU. Er sitzt am Weiher und starrt ins Wasser.')]),
    page([flag('gb_seherin')], [say('Seherin: Der KRIEGERORDEN liegt im Moor der ROUTE 6, zwischen einem Kürbis und einem toten Baum. Er gehört dem alten ARNO in GRUBENAU. Die Kugel irrt sich nie. Fast nie.')]),
    page([{ k: 'caught', species: 'ramboss' }], [{ k: 'startQuest', quest: 'goldband' }, say('Seherin: Die Kugel zeigt ... einen Krieger mit rotem Stirnband an deiner Leine! Du hast RAMBOSS gebändigt.\n\nIhm fehlt das GOLDBAND seines ersten Meisters. Es ruht in der Gruft des Faustordens. Den Eingang kennt nur noch einer: der alte ARNO in GRUBENAU. Früher war er dort Wächter.'), say('Aber er spricht mit niemandem mehr, seit er seinen KRIEGERORDEN verloren hat.\n\nMoment ... die Kugel zeigt ihn! Er liegt im Moor der ROUTE 6, zwischen einem Kürbis und einem toten Baum.'), { k: 'setFlag', flag: 'gb_seherin', value: true }]),
    page([{ k: 'hasBadge', gym: 'gym6' }], [say('Seherin: Die Kugel zeigt ... eine Höhle am Alpsteig. Zwei Siegel, drei Hebel, ein uralter Krieger. Warst du schon dort?')]),
    page([], [say('Seherin: Die Kugel zeigt ... Nebel. Hm. Das zeigt sie hier immer.\n\nMoment! Ich sehe eine Arena voller Kerzen. Und Selma, die auf dich wartet.')])
  ]);
  const hausM2 = house('haus_moor', 'MOORHÜTTE', moor, dM2, 0, 'floor_spook');
  npc(hausM2, 'kind', 'Kind', 'kid', 5, 3, 'left', [
    page([{ k: 'questDone', quest: 'socke' }], [say('Kind: SOCKI darf bei dir bleiben. Aber wasch es nie bei sechzig Grad, versprochen?')]),
    page([{ k: 'questActive', quest: 'socke' }, { k: 'caught', species: 'socki' }], [say('Kind: Du hast ein SOCKI an der Leine? Das ist sie! Meine Socke! Sie ... lebt?!'), { k: 'completeQuest', quest: 'socke' }, say('Kind: Bei dir hat sie es besser als in meiner Schublade. Hier, das ist für dich!')]),
    page([{ k: 'questActive', quest: 'socke' }], [say('Kind: Meine Socke ist bestimmt draussen im Sumpfgras. Wenn du ein SOCKI angeleint hast, zeig es mir!')]),
    page([], [say('Kind: Mir fehlt eine Socke! Mama sagt, die Waschmaschine hat sie gefressen. Aber ich glaube, sie ist ausgebüxt.\n\nIm Nebel schweben nämlich Socken herum. Leinst du eine für mich an?'), { k: 'startQuest', quest: 'socke' }])
  ]);
  talk(hausM2, 'mama', 'Mutter', 'woman', 2, 2, 'down', 'In diesem Dorf verschwinden dauernd Socken, Kissen und Bettlaken. Ich wasche nur noch von Hand.');
  talk(moor, 'fan', 'Geisterfan', 'ghostfan', 9, 9, 'right', 'Buh! ... Ach, du erschrickst ja gar nicht. Hier erschrickt niemand mehr.', { move: 'wander', range: 2 });
  talk(moor, 'opa', 'Alter Moorbauer', 'oldman', 16, 10, 'left', 'Früher war hier ein See. Dann kam der Nebel und blieb. Die Fische fanden das nicht lustig.');
  talk(moor, 'frau', 'Frau', 'woman', 22, 11, 'left', 'Flaschi aus dem Sumpf haben oft schon einen Riss. Dann sind sie Wasser-Monster, bis man sie heilt.', { move: 'turn' });
  talk(moor, 'medium', 'Medium', 'medium', 7, 16, 'right', 'Ich spreche mit Geistern. Meistens übers Wetter. Die haben sonst nicht viel zu erzählen.');
  talk(moor, 'kind', 'Kind', 'kid', 20, 17, 'left', 'In der Arena wohnt ein Kissen, das böse Träume macht. Ich schlafe deshalb ohne Kissen!', { move: 'wander', range: 1 });
  talk(moor, 'matrose', 'Matrose', 'sailor', 17, 8, 'right', 'Endlich Wasser! Na gut, Sumpf. Aber für einen Matrosen ohne Meer ist das schon fast Heimat.');
  look(moor, 'kuerbis', 'Kürbis', 3, 10, 'Ein geschnitzter Kürbis. Er grinst dich an. Du grinst zurück.');
  look(moor, 'stein', 'Gedenkstein', 6, 8, 'In den Stein geritzt: "Dem unbekannten Bettlaken."');
  sign(moor, 's_stadt', 2, 17, 'NEBELMOOR\nHier sieht man die Hand vor Augen nicht. Und das ist gut so.');

  // ===== Bauvorlagen für den Editor ===========================================
  const prefabs = [];
  const prefab = (id, name, rows) => { const h = rows.length, w = rows[0].length, z = new Array(w * h).fill(0); prefabs.push({ id, name, w, h, ground: z.slice(), deco: z.slice(), objects: [].concat(...rows).map(n => n ? tid(n) : 0) }); };
  prefab('pf_haus', 'Wohnhaus', buildRows(BUILD.house)); prefab('pf_heil', 'Heilzentrum', buildRows(BUILD.heal)); prefab('pf_shop', 'Shop', buildRows(BUILD.shop));
  prefab('pf_arena', 'Arena', buildRows(BUILD.gym)); prefab('pf_labor', 'Labor', buildRows(BUILD.lab));
  prefab('pf_haus2', 'Wohnblock (klein)', buildRows(BUILD.house2)); prefab('pf_block', 'Wohnblock (gross)', buildRows(BUILD.block));
  prefab('pf_hain', 'Baumgruppe 3x2', [['tree', 'tree', 'tree'], ['tree', 'tree', 'tree']]);
  prefab('pf_bett', 'Bett', [['bed_top'], ['bed_bot']]); prefab('pf_regal', 'Regal', [['shelf_top'], ['shelf_bot']]);
  prefab('pf_tresen', 'Tresen', [['counter_l', 'counter_m', 'counter_r']]);

  // =================================================================================================================
  // Version 1.3: fünf ZWISCHENROUTEN (zwischen Stadt und bisheriger Route; mehr Kämpfe zum Leveln, zwei Rasthäuser),
  // SIEGERSTRASSE und ANIMORA-LIGA. Bestehende Karten behalten ihre Koordinaten; nur die Verbindungen werden umgehängt.
  // Die Karten entstehen auf einer "Leinwand": cv(Breite, Höhe, Boden, Rand), danach werden Wege, Gras usw. eingetragen.
  // =================================================================================================================
  const cv = (w, h, fill, edge) => Array.from({ length: h }, (_, y) => Array.from({ length: w }, (_, x) => (x === 0 || y === 0 || x === w - 1 || y === h - 1) ? edge : fill));
  const cvP = (g, x, y, str) => { for (let i = 0; i < str.length; i++) g[y][x + i] = str[i]; };
  const cvV = (g, x, y0, y1, ch) => { for (let y = y0; y <= y1; y++) g[y][x] = ch; };
  const cvR = (g, x0, y0, x1, y1, ch) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) g[y][x] = ch; };
  const cvS = (g, list) => { for (const [x, y, ch] of list) g[y][x] = ch; };
  const rowsOf = g => g.map(r => r.join(''));
  const rasthaus = (id, m, x, y, text) => healCenter(id, m, building(m, 'heal', x, y), ['Wanderer', 'man', text]);

  // ----- WIESENPFAD: Bellstadt -> Route 2 (Level 7-11) -----
  let g = cv(20, 18, '.', 'T');
  cvV(g, 9, 0, 3, '_'); cvP(g, 10, 3, '_'); cvP(g, 10, 4, '__'); cvP(g, 11, 5, '__'); cvP(g, 12, 6, '__'); cvP(g, 13, 7, '__'); cvP(g, 14, 8, '__'); cvV(g, 15, 9, 10, '_'); cvP(g, 10, 11, '______'); cvV(g, 9, 11, 17, '_');
  cvR(g, 4, 1, 7, 3, 'g'); cvR(g, 13, 1, 15, 3, 'g'); cvR(g, 2, 7, 5, 9, 'g'); cvR(g, 3, 13, 5, 15, 'g');
  cvS(g, [[17, 2, 'f'], [2, 4, 'f'], [5, 5, 'R'], [16, 6, 'B'], [8, 8, 'f'], [5, 11, 'B'], [12, 14, 'R'], [15, 13, 'f'], [15, 15, 'B']]);
  const wiese = mk('wiesenpfad', 'WIESENPFAD', 'outdoor', 'route', rowsOf(g));
  link(stadt, 'north', wiese, 4); link(wiese, 'north', r2, 0);
  enc(wiese, 1, 'Hohes Gras', 12, [['wuschel', 7, 9, 30], ['summsi', 7, 9, 24], ['nagri', 7, 9, 12], ['piepsel', 7, 9, 10], ['krabbli', 7, 8, 8], ['schnippi', 8, 9, 16]]);
  trainer(wiese, 'n2a', 'Bea', 'girl', 6, 14, 'right'); trainer(wiese, 'n2b', 'Linus', 'kid', 13, 12, 'left', { sight: 4 });
  trainer(wiese, 'n2c', 'Gustav', 'man', 8, 5, 'right', { sight: 4 }); trainer(wiese, 'n2d', 'Nadja', 'woman', 12, 1, 'left');
  sign(wiese, 's1', 7, 16, 'WIESENPFAD\nNorden: Route 2\nSüden: Bellstadt');
  pouch(wiese, 'item1', 17, 4, 'trank', 2); pouch(wiese, 'item2', 2, 11, 'leine', 3);
  talk(wiese, 'schaefer', 'Schäfer', 'oldman', 17, 9, 'left', 'Hier oben kannst du in Ruhe trainieren. Die Wuschel tun keinem was. Sie haaren nur.', { move: 'turn' });

  // ----- HECKENGASSE: Tupperwil -> Route 3 (Level 12-15), mit Rasthaus -----
  g = cv(26, 14, '.', 'T');
  cvP(g, 0, 7, '_'.repeat(26)); cvV(g, 12, 4, 6, '_');
  cvR(g, 2, 1, 4, 3, 'g'); cvR(g, 20, 1, 22, 3, 'g'); cvR(g, 8, 9, 10, 11, 'g');
  cvV(g, 7, 2, 5, 'B'); cvV(g, 17, 2, 3, 'B'); cvP(g, 17, 4, 'BBBB'); cvP(g, 2, 5, 'BBBB'); cvV(g, 21, 5, 6, 'B');
  cvV(g, 5, 8, 10, 'B'); cvP(g, 2, 11, 'BBBB'); cvV(g, 13, 8, 10, 'B'); cvP(g, 13, 11, 'BBBB'); cvP(g, 16, 9, 'BBBBBB'); cvV(g, 21, 10, 11, 'B');
  cvS(g, [[23, 5, 'f'], [2, 9, 'f']]);
  const hecke = mk('heckengasse', 'HECKENGASSE', 'outdoor', 'route', rowsOf(g));
  link(tup, 'east', hecke, 3); link(hecke, 'east', r3, 0);
  rasthaus('rast1', hecke, 10, 1, 'Zwischen den Hecken verläuft man sich leicht. Gut, dass es dieses Rasthaus gibt.');
  enc(hecke, 1, 'Hohes Gras', 12, [['stachli', 12, 14, 26], ['schnippi', 12, 14, 20], ['doesli', 12, 14, 20], ['kleckso', 12, 14, 16], ['wuschel', 12, 14, 10], ['summsi', 12, 14, 8]]);
  trainer(hecke, 'n3a', 'Anton', 'worker', 9, 5, 'right'); trainer(hecke, 'n3b', 'Rosi', 'woman', 15, 6, 'left');
  trainer(hecke, 'n3c', 'Pablo', 'man', 9, 8, 'up', { sight: 2 }); trainer(hecke, 'n3d', 'Yara', 'teen', 18, 8, 'up', { sight: 2 });
  sign(hecke, 's1', 3, 6, 'HECKENGASSE\nOsten: Route 3\nWesten: Tupperwil\nRasthaus gleich hier');
  pouch(hecke, 'item1', 23, 1, 'supertrank', 1); pouch(hecke, 'item2', 15, 10, 'leckerli', 2);

  // ----- GERÖLLHANG: Grubenau -> Route 4 (Level 18-22) -----
  g = cv(20, 18, 'd', 'T');
  cvV(g, 9, 0, 3, 's'); cvP(g, 10, 3, 's'); cvV(g, 10, 4, 5, 's'); cvP(g, 11, 5, 's'); cvV(g, 11, 6, 7, 's'); cvP(g, 12, 7, 's'); cvV(g, 12, 8, 10, 's'); cvP(g, 11, 10, 's'); cvV(g, 11, 11, 12, 's'); cvP(g, 10, 12, 's'); cvV(g, 10, 13, 14, 's'); cvP(g, 9, 14, 's'); cvV(g, 9, 15, 17, 's');
  cvR(g, 3, 2, 5, 4, 'D'); cvR(g, 13, 2, 15, 4, 'D'); cvR(g, 2, 8, 5, 10, 'D'); cvR(g, 15, 9, 17, 11, 'D'); cvR(g, 3, 14, 5, 16, 'D');
  cvS(g, [[2, 1, 'R'], [15, 1, 'R'], [17, 4, 'R'], [2, 5, 'R'], [15, 6, 'R'], [5, 7, 'R'], [8, 9, 'R'], [4, 12, 'R'], [15, 13, 'R'], [13, 15, 'R']]);
  const hang = mk('geroellhang', 'GERÖLLHANG', 'outdoor', 'route', rowsOf(g), null, { ambient: 'dust' });
  link(grub, 'north', hang, 4); link(hang, 'north', r4, 0);
  enc(hang, 2, 'Trockenes Gras', 12, [['murmel', 18, 20, 26], ['knolli', 18, 20, 24], ['magno', 18, 20, 16], ['kiesling', 18, 20, 12], ['buddler', 18, 19, 10], ['wuschel', 18, 19, 6], ['zottelux', 20, 21, 6]]);
  trainer(hang, 'n4a', 'Franz', 'digger', 6, 15, 'right'); trainer(hang, 'n4b', 'Trudi', 'senn', 14, 12, 'left', { sight: 4 });
  trainer(hang, 'n4c', 'Edi', 'worker', 8, 7, 'right'); trainer(hang, 'n4d', 'Ben', 'boy', 12, 2, 'left');
  sign(hang, 's1', 7, 16, 'GERÖLLHANG\nNorden: Route 4 (Alpsteig)\nSüden: Grubenau\nAchtung, rollende Murmeln!');
  pouch(hang, 'item1', 17, 6, 'supertrank', 2); pouch(hang, 'item2', 1, 12, 'starkleine', 2);

  // ----- WOLKENSTEIG: Käsingen -> Route 5 (Level 24-28), mit Rasthaus -----
  g = cv(26, 14, 'n', 'P');
  cvP(g, 0, 7, 'd'.repeat(26)); cvV(g, 12, 4, 6, 'd');
  cvR(g, 2, 1, 4, 3, 'N'); cvR(g, 20, 1, 22, 3, 'N'); cvR(g, 8, 9, 10, 11, 'N'); cvR(g, 19, 9, 22, 11, 'N');
  cvS(g, [[7, 2, 'Q'], [7, 4, 'Q'], [18, 4, 'Q'], [4, 5, 'Q'], [19, 6, 'Q'], [5, 8, 'Q'], [17, 8, 'Q'], [3, 10, 'Q'], [14, 10, 'Q']]);
  const steig = mk('wolkensteig', 'WOLKENSTEIG', 'outdoor', 'route', rowsOf(g), null, { ambient: 'snow' });
  link(kaes, 'west', steig, 3); link(steig, 'west', r5, 0);
  rasthaus('rast2', steig, 10, 1, 'Draussen pfeift der Wind. Hier drin gibt es Tee und eine warme Decke für deine Animoras.');
  enc(steig, 2, 'Tiefschnee', 12, [['wolkli', 24, 26, 24], ['tapsi', 24, 26, 22], ['ballo', 24, 26, 18], ['frostel', 24, 26, 14], ['brummbar', 25, 26, 10], ['murmel', 24, 26, 6], ['frackel', 26, 27, 6]]);
  trainer(steig, 'n5a', 'Pia', 'girl', 9, 8, 'up', { sight: 2 }); trainer(steig, 'n5b', 'Sven', 'teen', 16, 6, 'down', { sight: 2 });
  trainer(steig, 'n5c', 'Hugo', 'man', 5, 6, 'down', { sight: 2 }); trainer(steig, 'n5d', 'Amelie', 'woman', 21, 8, 'up', { sight: 2 });
  sign(steig, 's1', 23, 6, 'WOLKENSTEIG\nWesten: Route 5\nOsten: Käsingen\nRasthaus in der Mitte');
  pouch(steig, 'item1', 23, 1, 'supertrank', 2); pouch(steig, 'item2', 1, 12, 'profileine', 1);

  // ----- LATERNENWEG: Amtshausen -> Route 6 (Level 28-32) -----
  g = cv(20, 18, '.', 'T');
  cvV(g, 9, 0, 17, 'p');
  cvR(g, 4, 1, 6, 3, 'g'); cvR(g, 14, 2, 16, 4, 'g'); cvR(g, 5, 8, 7, 10, 'g'); cvR(g, 14, 10, 16, 12, 'g'); cvR(g, 2, 15, 4, 16, 'g');
  cvS(g, [[11, 1, 'L'], [8, 4, 'L'], [11, 6, 'L'], [8, 10, 'L'], [11, 12, 'L'], [8, 15, 'L'], [3, 5, 'f'], [15, 6, 'B'], [2, 7, 'B'], [15, 8, 'f'], [3, 13, 'B'], [16, 14, 'B']]);
  const latern = mk('laternenweg', 'LATERNENWEG', 'outdoor', 'route', rowsOf(g));
  link(amt, 'south', latern, 7); link(latern, 'south', r6, 0);
  enc(latern, 1, 'Hohes Gras', 12, [['funzel', 29, 31, 30], ['stachli', 29, 31, 14], ['kleckso', 28, 30, 14], ['doesli', 28, 30, 10], ['magno', 29, 30, 10], ['schmierax', 30, 31, 10], ['blechor', 30, 31, 6], ['murmel', 29, 31, 6]]);
  trainer(latern, 'n6a', 'Kuno', 'oldman', 10, 3, 'left', { sight: 1 }); trainer(latern, 'n6b', 'Dario', 'punk', 8, 7, 'right', { sight: 1 });
  trainer(latern, 'n6c', 'Enzo', 'man', 10, 11, 'left', { sight: 1 }); trainer(latern, 'n6d', 'Flora', 'senn', 8, 13, 'right', { sight: 1 });
  sign(latern, 's1', 7, 16, 'LATERNENWEG\nSüden: Route 6 (Nebelpfad)\nNorden: Amtshausen\nDie Lampen brennen Tag und Nacht.');
  pouch(latern, 'item1', 17, 6, 'hypertrank', 1); pouch(latern, 'item2', 2, 10, 'allheiler', 1);

  // ----- SIEGERSTRASSE: Nebelmoor (Osttor) -> Animora-Liga (Level 33-37), mit Rasthaus -----
  set(moor, 'objects', 25, 13, null); set(moor, 'ground', 25, 13, 'moor'); for (let x = 19; x <= 24; x++) set(moor, 'ground', x, 13, 'moor');
  g = cv(30, 14, '.', 'T');
  cvP(g, 0, 7, 'p'.repeat(26)); cvV(g, 11, 4, 6, 'p'); cvV(g, 24, 4, 6, 'p');
  cvV(g, 3, 1, 6, 'T'); cvV(g, 3, 8, 12, 'T');                                   // Baumreihe: am Torwächter kommt niemand vorbei
  // Vier Engstellen: Baumreihen lassen nur die Strasse frei, daneben steht je ein Trainer – auf der Siegerstrasse weicht man keinem aus.
  cvV(g, 7, 1, 5, 'T'); cvV(g, 7, 8, 12, 'T'); cvV(g, 13, 4, 6, 'T'); cvV(g, 13, 9, 12, 'T'); cvV(g, 17, 1, 5, 'T'); cvV(g, 17, 8, 12, 'T'); cvV(g, 20, 1, 6, 'T'); cvV(g, 20, 9, 12, 'T');
  cvR(g, 4, 1, 6, 3, 'g'); cvR(g, 4, 9, 6, 11, 'g'); cvR(g, 14, 9, 16, 11, 'g'); cvR(g, 14, 2, 16, 4, 'g');
  cvS(g, [[5, 5, 'R'], [18, 5, 'f'], [9, 9, 'R'], [25, 9, 'R'], [10, 11, 'R'], [22, 11, 'f'], [27, 6, 'f'], [18, 10, 'f']]);
  cvP(g, 26, 7, 'pppp');                                                          // Version 1.4: die Strasse führt am Ende weiter in den Sturmwald
  const sieg = mk('siegerstrasse', 'SIEGERSTRASSE', 'outdoor', 'route', rowsOf(g));
  link(moor, 'east', sieg, 6);
  rasthaus('rast3', sieg, 9, 1, 'Letzte Rast vor der Liga. Atme tief durch. Und pack genug Hypertränke ein.');
  const dLiga = building(sieg, 'gym', 22, 1);
  npc(sieg, 'torwart', 'Torwächter', 'man', 3, 7, 'left', [page([], [say('Torwächter: Halt! Die SIEGERSTRASSE betritt nur, wer alle sechs Medaillen trägt.')])], { visibleIf: [{ k: 'badges', op: '<', n: 6 }] });
  npc(sieg, 'torwart_ok', 'Torwächter', 'man', 4, 6, 'down', [page([], [say('Torwächter: Sechs Medaillen! Respekt. Am Ende der Strasse wartet die ANIMORA-LIGA. Viel Glück!')])], { visibleIf: [{ k: 'badges', op: '>=', n: 6 }] });
  enc(sieg, 1, 'Hohes Gras', 12, [['wurmli', 33, 35, 20], ['blechor', 33, 35, 6], ['kristallo', 33, 35, 14], ['lampyr', 33, 35, 14], ['gewittor', 33, 35, 12], ['frackel', 33, 35, 12], ['magnatron', 33, 35, 10], ['roestor', 33, 35, 10], ['zeppox', 33, 35, 5], ['mamabaer', 37, 37, 1]]);
  trainer(sieg, 'sieg1', 'Mira', 'teen', 7, 6, 'down', { sight: 1 }); trainer(sieg, 'sieg2', 'Thore', 'man', 13, 8, 'up', { sight: 1 });
  trainer(sieg, 'sieg3', 'Ilja', 'boy', 17, 6, 'down', { sight: 1 }); trainer(sieg, 'sieg4', 'Greta', 'medium', 20, 8, 'up', { sight: 1 }); trainer(sieg, 'sieg5', 'Olga', 'leader', 25, 4, 'left', { sight: 1 });      // Olga steht direkt vor der Liga-Tür
  sign(sieg, 's1', 1, 6, 'SIEGERSTRASSE\nNur mit allen sechs Medaillen.\nOsten: ANIMORA-LIGA');
  pouch(sieg, 'item1', 28, 12, 'topbeleber', 1); pouch(sieg, 'item2', 5, 12, 'hypertrank', 2); pouch(sieg, 'item3', 28, 1, 'kraftriegel', 1);

  // ----- ANIMORA-LIGA: Halle (Heilung, Speicher, Kiosk), vier Meister, Thronsaal -----
  const halle = mk('liga_halle', 'ANIMORA-LIGA', 'indoor', 'heilzentrum', ['WWWWPWWWWW', 'ooooooompu', '[--h--]ooo', 'oooooooooo', 'GGoooooooo', 'oooocooooo'], 'floor_tile');      // wie im Heilzentrum: die Maschine schliesst den Bereich hinter dem Tresen ab
  door(sieg, dLiga, halle, 4, 5);
  npc(halle, 'pflegerin', 'Pflegerin', 'nurse', 3, 1, 'down', [page([], [{ k: 'ask', text: 'Willkommen in der ANIMORA-LIGA! Sollen wir deine Monster vor den Kämpfen gesund pflegen?',
    yes: [say('Dann nehme ich deine Monster kurz an die Leine...'), { k: 'heal' }, { k: 'setRespawn' }, say('Alle wieder topfit! Die Treppe rechts führt zu den vier Meistern. Viel Glück!')], no: [say('Wie du meinst. Die Meister warten.')] }])]);
  ev(halle, 'pc', 'Monsterspeicher', 8, 1, [page([{ k: 'hasParty' }], [say('{PLAYER} schaltet den Computer ein. Verbindung zum Monsterspeicher steht.'), { k: 'storage' }]), page([], [say('Der Computer der Liga.')])]);
  npc(halle, 'kiosk', 'Verkäuferin', 'clerk', 0, 3, 'right', [page([], [say('Liga-Kiosk! Letzte Gelegenheit für Tränke und Leinen.'), { k: 'shop', shop: 'shop_liga' }])]);
  talk(halle, 'fan', 'Liga-Fan', 'teen', 7, 4, 'left', 'Vier Meister hintereinander: scharfe Klingen, Eis und Wasser, Stahl und Strom, Drachen und Geister. Zwischen den Kämpfen darfst du jederzeit hierher zurück.', { move: 'turn' });
  const ligaRoom = (n, floor, obst) => mk('liga' + n, 'LIGA - SAAL ' + n, 'indoor', 'arena', ['WWWWuWWWW', 'XoooooooX', 'ooooooooo', 'ooooooooo', 'XoooooooX', 'ooooooooo', 'ooooooooo', 'XoooooooX', 'oooocoooo'].map((r, y) => y === 0 ? r : r.replace(/X/g, obst)), floor);
  const tor = (m, tr) => ev(m, 'tor', 'Meistertor', 4, 1, [page([], [say('Das Tor zum nächsten Saal ist verschlossen. Erst muss der Meister dieses Saals besiegt sein.')])], { sprite: 't_gate', solid: true, visibleIf: [{ k: 'trainerDefeated', trainer: tr, not: true }] });
  const saal1 = ligaRoom(1, 'floor_gym', 'X'), saal2 = ligaRoom(2, 'floor_tile', 'X'), saal3 = ligaRoom(3, 'floor_office', 'X'), saal4 = ligaRoom(4, 'floor_spook', 'B');
  door(halle, { x: 9, y: 1 }, saal1, 4, 8); door(saal1, { x: 4, y: 0 }, saal2, 4, 8); door(saal2, { x: 4, y: 0 }, saal3, 4, 8); door(saal3, { x: 4, y: 0 }, saal4, 4, 8);
  [[saal1, 'liga1', 'Figaro', 'figaro'], [saal2, 'liga2', 'Frieda', 'frieda'], [saal3, 'liga3', 'Volt', 'volt'], [saal4, 'liga4', 'Lin', 'lin']].forEach(([m, id, name, cs]) => { trainer(m, id, name, cs, 4, 3, 'down', { sight: 0 }); tor(m, id); });
  const thron = mk('liga_thron', 'THRONSAAL', 'indoor', 'arena', ['WWWWPWWWW', 'XoooooooX', 'ooooooooo', 'ooooooooo', 'XoooooooX', 'ooooooooo', 'ooooooooo', 'oooocoooo'], 'carpet');
  door(saal4, { x: 4, y: 0 }, thron, 4, 7);
  // Schlussszene: Der Rivale gibt den Champion, verliert die Nerven und ruft seine Mama. Sie ist die wahre Meisterin der Liga.
  const mamaWin = [
    say('Mama von {RIVAL}: Na also. Geht doch. So gut hat seit zwanzig Jahren niemand mehr gegen mich gekämpft.'),
    say('Mama von {RIVAL}: {RIVAL}, sag schön Gratulation.\n\n{RIVAL}: ... Gratuliere.'),
    { k: 'setFlag', flag: 'champion', value: true }, { k: 'setFlag', flag: 'liga_champion', value: true }, { k: 'heal', silent: true }, { k: 'sfx', sfx: 'confirm' },
    say('{PLAYER} ist CHAMPION der ANIMORA-LIGA und darf sich ab heute LEINENMEISTER nennen!'),
    { k: 'completeQuest', quest: 'liga' },
    say('Mama von {RIVAL}: Und jetzt ab nach Hause mit dir. Deine Mutter platzt vor Stolz. Ich habe ihr schon geschrieben.')
  ];
  npc(thron, 'rivale', '{RIVAL}', 'rival', 4, 3, 'down', [
    // Eigenes Flag "liga_champion": in Spielständen aus Version 1.2 ist "champion" schon seit der fünften Arena gesetzt – die Szene soll trotzdem laufen.
    page([flag('liga_champion')], [say('{RIVAL}: Nächstes Jahr gewinne ICH. Wirst schon sehen. Meine Mama trainiert mich jetzt jeden Tag. Auch sonntags.')]),
    // Wer gegen die Mama verliert, darf es beliebig oft wieder versuchen.
    page([flag('liga_mama')], [say('{RIVAL}: Schnief. Du schon wieder?\n\nMAMAAA! {PLAYER} ist wieder da!'), { k: 'showPicture', sprite: 'tr_mama' }, say('Mama von {RIVAL}: Noch einmal? Aber gern. Ich habe Zeit.'), { k: 'hidePicture' }, { k: 'battle', trainer: 'mama', win: mamaWin }]),
    page([], [
      { k: 'startQuest', quest: 'liga' },
      say('{RIVAL}: {PLAYER}! Du? HIER?\n\nTja. Zu spät. Ich habe alle vier Meister besiegt. ICH bin der Champion der ANIMORA-LIGA!'),
      say('{RIVAL}: Na los, komm her. Ich mache dich fertig, so wie ... wie ...'),
      { k: 'wait', frames: 30 },
      say('{RIVAL}: Moment. Du hast Figaro besiegt? Und Frieda? Volt? Sogar LIN?\n\n... Mit diesem Team?'),
      { k: 'sfx', sfx: 'bump' }, { k: 'wait', frames: 20 },
      say('{RIVAL}s Unterlippe beginnt zu zittern.'),
      { k: 'showPicture', sprite: 'tr_rival_cry' }, { k: 'sfx', sfx: 'stat_down' },
      say('{RIVAL}: Ich ... ich kann das nicht! Du bist viel zu stark geworden!\n\nMAMAAAAA!'),
      { k: 'hidePicture' }, { k: 'fade', mode: 'out' }, { k: 'setFlag', flag: 'liga_mama', value: true }, { k: 'showNpc', map: '', npc: 'mama' }, { k: 'turnNpc', npc: 'rivale', dir: 'up' }, { k: 'wait', frames: 20 }, { k: 'fade', mode: 'in' },
      { k: 'sfx', sfx: 'rock' }, { k: 'showPicture', sprite: 'tr_mama' },
      say('Eine Tür fliegt auf.\n\nMama von {RIVAL}: WER hat meinen Schatz zum Weinen gebracht?!'),
      say('Mama von {RIVAL}: Ach, {PLAYER}. Du bist das. Deine Mutter und ich trinken jeden Donnerstag Kaffee.'),
      say('Mama von {RIVAL}: Weisst du eigentlich, wer {RIVAL} das Kämpfen beigebracht hat? Wer diese Liga jedes Jahr gewinnt und es nur keinem erzählt?'),
      say('Mama von {RIVAL}: Putz dir die Nase, Schatz. Mama regelt das.'),
      { k: 'hidePicture' },
      { k: 'battle', trainer: 'mama', win: mamaWin }
    ])
  ]);
  npc(thron, 'mama', 'Mama von {RIVAL}', 'mama', 4, 1, 'down', [
    page([flag('liga_champion')], [say('Mama von {RIVAL}: Champion {PLAYER}. Klingt gut. Aber ruh dich nicht aus: Nächstes Jahr trete ich wieder an. Und ich habe Zeit zum Üben.')]),
    page([], [say('Mama von {RIVAL}: Sprich mit meinem Schatz. Der muss da jetzt durch.')])
  ], { visibleIf: [flag('liga_mama')] });
  // ----- STURMWALD (Version 1.4): hinter der Siegerstrasse, Gewitter, Tempelruine mit dem legendären DONRATH -----
  // Weg: West-Eingang (y = 11) -> Waldhüter -> zwei Trainer -> Treppe hinauf zur Tempelruine. Im vom Blitz gespaltenen Baum am
  // Teich steckt eine MEISTERLEINE (Donrath folgt keiner anderen Leine; der Liga-Kiosk verkauft sie auch).
  const wald = mk('sturmwald', 'STURMWALD', 'outdoor', 'route', [
    'TTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTyyyVxxxVyyyTTT',
    'TTTTTTTTTTyxxxxxxxxxyTTT',
    'TT.gTTTTTTVxxxxxxxxxVTTT',
    'T.ggg.TTTTxxxxxxxxxxxTTT',
    'T.ggg.fTTTTVxxxxxxxVTTTT',
    'T..,.ggTTTTTTxxdxxTTTTTT',
    'TT..gggTTTTTTT.d.TTTTTTT',
    'TTT..gg..TTT...d..TTTTTT',
    'TTT.....dddddddd.gg.TTTT',
    'TT....R.d...,...gggg.wwT',
    'dddddddddff.TT..ggg.wwwT',
    'TT.gg....TTTTT.....wwwIT',
    'TT.ggg..TTTTT...gg..ww.T',
    'TTT.gg...TTT...ggggg...T',
    'TTTT......,...gggg.R..TT',
    'TTTTTgg....V.....f..TTTT',
    'TTTTTggg..TTT.....TTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTT'
  ], null, { ambient: 'storm' });
  link(sieg, 'east', wald, -4);
  enc(wald, 1, 'Sturmwiese', 12, [['gewittor', 35, 37, 20], ['voltigo', 35, 37, 16], ['federix', 35, 37, 16], ['lampyr', 35, 37, 12], ['discora', 35, 37, 12], ['fungor', 35, 37, 10], ['zeppox', 36, 38, 8], ['magnatron', 36, 38, 6]]);
  enc(wald, 8, 'Angeln', 70, [['flaschi', 34, 36, 60], ['scherox', 35, 37, 40]], 'fish');
  sign(wald, 's1', 4, 10, 'STURMWALD\nWesten: Siegerstrasse\nOben im Wald: der alte Sturmtempel');
  talk(wald, 'hueter', 'Waldhüter', 'oldman', 2, 10, 'down', 'Waldhüter: Hörst du den Donner? Dann ist DONRATH wach, die Krone des Sturms. Es wacht oben im alten Tempel.\n\nKeine gewöhnliche Leine hält es, nur eine MEISTERLEINE. Den Liga-Kiosk kennst du ja.\n\nUnd am Teich steht ein Baum, den der Blitz gespalten hat. Seither glänzt etwas in seinem Spalt ...');
  trainer(wald, 'wald1', 'Sina', 'woman', 12, 8, 'down', { sight: 1 }); trainer(wald, 'wald2', 'Ole', 'punk', 16, 7, 'left', { sight: 1 });
  pouch(wald, 'item1', 1, 4, 'hypertrank', 2); pouch(wald, 'item2', 21, 15, 'topbeleber', 1);
  ev(wald, 'blitzbaum', 'Gespaltener Baum', 22, 12, [page([], [say('Der Baum ist vom Blitz gespalten. Im verkohlten Spalt glänzt etwas ...'), { k: 'giveItem', item: 'meisterleine', n: 1 }])], { once: true });
  ev(wald, 'donrath', 'Donrath', 15, 2, [page([], [
    say('Ein Donnerschlag lässt den Boden beben. Auf dem alten Tempel steht ein weisser Hirsch mit gewaltigen Schwingen.'),
    { k: 'sfx', sfx: 'spark' }, { k: 'showMonster', species: 'donrath' },
    say('Zwischen seinen goldenen Geweihspitzen knistert eine Krone aus Blitzen. DONRATH senkt den Kopf und sieht dich an.'),
    say('DONRATH: KRRROOOOOM!'), { k: 'hideMonster' },
    { k: 'wildBattle', species: 'donrath', level: 45 }
  ])], { sprite: 'mon_donrath_icon', solid: true, visibleIf: [{ k: 'caught', species: 'donrath', not: true }] });
  ev(wald, 'tafel', 'Steintafel', 13, 4, [page([], [say('In den Stein gemeisselt: "Hier wohnt der Sturm. Wer ihn an die Leine nehmen will, braucht die beste Leine – und ein starkes Herz."')])]);
  set(wald, 'objects', 13, 4, 'tablet');
  if (errs.length) throw new Error('Kartenfehler:\n  ' + errs.join('\n  '));
  return { maps, prefabs };
};
