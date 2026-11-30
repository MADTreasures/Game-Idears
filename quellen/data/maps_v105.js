// Karten des Grundspiels als ASCII-Raster + Skripte. T = Zuordnung Tile-Kurzname -> Tile-ID.
'use strict';
module.exports = function (T) {
  const OUT = {
    '.': { g: 'grass' }, ',': { g: 'grass2' }, '_': { g: 'path' }, 'T': { g: 'grass', o: 'tree' }, 'g': { g: 'grass', d: 'tallgrass' },
    'f': { g: 'flower_a' }, 'w': { g: 'water_a' }, 'F': { g: 'grass', o: 'fence' }, 'S': { g: 'grass', o: 'sign' }, '=': { g: 'grass', o: 'ledge' },
    'R': { g: 'grass', o: 'rock' }, 'B': { g: 'grass', o: 'bush' }, 'M': { g: 'grass', o: 'mailbox' }, 'C': { g: 'grass', o: 'cave' }
  };
  const IN = {
    'x': { g: 'black' }, 'W': { g: 'wall_in' }, 'V': { g: 'wall_in_win' }, 'P': { g: 'wall_in_pic' }, 'o': {}, 'c': { g: 'carpet' },
    'b': { o: 'bed_top' }, 'd': { o: 'bed_bot' }, 'p': { o: 'pc' }, 'v': { o: 'tv' }, 'a': { o: 'table' }, 's': { o: 'stool' }, 'k': { o: 'shelf_top' }, 'K': { o: 'shelf_bot' },
    'l': { o: 'plant' }, 'u': { o: 'stairs_up' }, 'n': { o: 'stairs_down' }, '[': { o: 'counter_l' }, '-': { o: 'counter_m' }, ']': { o: 'counter_r' }, 'h': { o: 'healer' },
    'G': { o: 'goods' }, 'm': { o: 'machine' }, 'q': { o: 'basket' }, 'X': { o: 'statue' }, 'D': { o: 'dogbed' }
  };
  const tid = n => { if (!(n in T)) throw new Error('Unbekanntes Tile: ' + n); return T[n]; };
  const maps = [];
  function mk(id, name, kind, song, rows, floor) {
    const h = rows.length, w = rows[0].length, L = { ground: [], deco: [], objects: [], collision: [], encounter: [] }, leg = kind === 'outdoor' ? OUT : IN;
    rows.forEach((r, y) => {
      if (r.length !== w) throw new Error(id + ': Zeile ' + y + ' hat Länge ' + r.length + ' statt ' + w);
      for (const ch of r) {
        const c = leg[ch]; if (!c) throw new Error(id + ': unbekanntes Zeichen "' + ch + '" in Zeile ' + y);
        L.ground.push(tid(c.g || floor || 'grass')); L.deco.push(c.d ? tid(c.d) : 0); L.objects.push(c.o ? tid(c.o) : 0); L.collision.push(0); L.encounter.push(0);
      }
    });
    const m = { id, name, w, h, kind, song, border: kind === 'outdoor' ? tid('tree') : tid('black'), layers: L, connections: {}, npcs: [], events: [], warps: [], encounters: [] };
    maps.push(m); return m;
  }
  const set = (m, layer, x, y, n) => { m.layers[layer][y * m.w + x] = n ? tid(n) : 0; };
  const BUILD = {
    house: ['wall_l', 'door', 'wall_win', 'wall_r'], gym: ['wall_l', 'sign_gym', 'door', 'wall_win', 'wall_win', 'wall_r'],
    heal: ['wall_l', 'sign_heal', 'door', 'wall_win', 'wall_r'], shop: ['wall_l', 'sign_shop', 'door', 'wall_win', 'wall_r'], lab: ['wall_l', 'wall_win', 'door', 'sign_lab', 'wall_win', 'wall_r']
  };
  function buildRows(wall) { const w = wall.length, e = (l, m, r) => wall.map((_, i) => i === 0 ? l : i === w - 1 ? r : m); return [e('roof_l', 'roof_m', 'roof_r'), e('roof_bl', 'roof_bm', 'roof_br'), wall]; }
  // Stempelt ein Gebäude; liefert die Position der Tür.
  function building(m, type, x, y) { const rows = buildRows(BUILD[type]); rows.forEach((r, j) => r.forEach((n, i) => set(m, 'objects', x + i, y + j, n))); return { x: x + BUILD[type].indexOf('door'), y: y + 2 }; }
  let wid = 1;
  // Tür aussen <-> Fussmatte innen (beide Richtungen).
  function door(out, d, inn, cx, cy, extra) {
    out.warps.push(Object.assign({ id: 'w' + wid++, x: d.x, y: d.y, kind: 'step', toMap: inn.id, toX: cx, toY: cy, toDir: 'up', cond: [] }, extra || {}));
    inn.warps.push({ id: 'w' + wid++, x: cx, y: cy, kind: 'push', dir: 'down', toMap: out.id, toX: d.x, toY: d.y + 1, toDir: 'down', cond: [] });
  }
  const say = t => ({ k: 'say', text: t });
  const flag = (f, not) => (not ? { k: 'flag', flag: f, not: true } : { k: 'flag', flag: f });
  const page = (cond, acts) => ({ if: cond || [], do: acts });
  const npc = (m, id, name, charset, x, y, dir, pages, extra) => { const n = Object.assign({ id, name, x, y, charset, dir: dir || 'down', move: 'none', range: 1, trainer: '', visibleIf: [], pages: pages || [] }, extra || {}); m.npcs.push(n); return n; };
  const ev = (m, id, name, x, y, pages, extra) => { const e = Object.assign({ id, name, x, y, trigger: 'interact', sprite: '', solid: false, once: false, visibleIf: [], pages: pages || [] }, extra || {}); m.events.push(e); return e; };
  const sign = (m, id, x, y, text) => ev(m, id, 'Schild', x, y, [page([], [say(text)])]);
  const pouch = (m, id, x, y, item, n, extra) => ev(m, id, 'Gegenstand', x, y, [page([], [{ k: 'giveItem', item, n: n || 1 }])], Object.assign({ sprite: 's_pouch', solid: true, once: true }, extra || {}));

  // ===== Welpenhain (Startdorf) ==============================================
  const dorf = mk('welpenhain', 'WELPENHAIN', 'outdoor', 'dorf', [
    'TTTTTTTTT__TTTTTTTTT',
    'T........__........T',
    'T........__........T',
    'T........__........T',
    'T........__........T',
    'T.M_.....__...._S..T',
    'T.._____________...T',
    'T..f.....__.....f..T',
    'T.FFFFF..__........T',
    'T........__........T',
    'T.wwww...__........T',
    'T.wwww...__........T',
    'T.wwww...____S_....T',
    'T..f.....__........T',
    'T.......S__....f...T',
    'T,,......__.,......T',
    'T........__........T',
    'TTTTTTTTTTTTTTTTTTTT'
  ]);
  const dHome = building(dorf, 'house', 2, 2), dRival = building(dorf, 'house', 14, 2), dLab = building(dorf, 'lab', 12, 9);
  set(dorf, 'ground', 9, 16, 'grass'); set(dorf, 'ground', 10, 16, 'grass');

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
  ev(zimmer, 'tv', 'Fernseher', 1, 4, [page([], [say('Im Fernsehen läuft „Deutschland sucht den Superwelpen“. Ein Glutwelp jagt gerade seinem eigenen Schweif hinterher.')])]);
  ev(zimmer, 'regal', 'Regal', 5, 2, [page([], [say('Lauter Bücher: „Leinenführigkeit für Anfänger“, „1000 Monster und wie man sie krault“...')])]);
  ev(zimmer, 'bett', 'Bett', 0, 2, [page([], [say('Dein Bett. Schön weich – aber jetzt wird nicht geschlafen!')])]);
  npc(haus, 'mama', 'Mama', 'mom', 5, 3, 'left', [
    page([flag('has_starter', true)], [say('Guten Morgen, {PLAYER}! Professor Leinweber hat nach dir gefragt.\n\nSein Labor steht im Südosten des Dorfes. Lass ihn nicht warten!')]),
    page([], [say('Du siehst erschöpft aus. Ruht euch kurz bei mir aus!'), { k: 'heal' }, say('So! Du und deine Monster seid wieder munter. Pass gut auf dich auf, {PLAYER}!')])
  ]);
  ev(haus, 'korb', 'Hundekorb', 6, 4, [page([], [say('Ein gemütliches Hundekörbchen. Darin lag früher Mamas alter Nagrotz.')])]);

  const hausR = mk('haus_rivale', 'HAUS VON NEBENAN', 'indoor', 'haus', [
    'WWPWWVWW',
    'vooooolk',
    'oooooooK',
    'oooaoooo',
    'oooosooo',
    'oocooooo'
  ], 'floor_wood');
  door(dorf, dRival, hausR, 2, 5);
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
  const starter = (id, x, species, text, n, rival) => ev(labor, id, 'Starter-Körbchen', x, 4, [
    page([flag('has_starter', true)], [{ k: 'showMonster', species }, {
      k: 'ask', text: text + ' Möchtest du es an die Leine nehmen?', yes: [
        { k: 'giveMonster', species, level: 5 }, { k: 'setVar', name: 'starter', op: '=', value: n }, { k: 'setFlag', flag: 'has_starter', value: true },
        say('Prof. Leinweber: Eine ausgezeichnete Wahl! Ihr werdet sicher ein tolles Team.\n\nNimm auch diese Hundeleinen mit. Damit kannst du wilde Monster anleinen, wenn du sie im Kampf geschwächt hast.'),
        { k: 'giveItem', item: 'leine', n: 5 }, { k: 'setFlag', flag: 'has_dex', value: true },
        say('Und hier: das Monsterlexikon! Es merkt sich jedes Monster, das du siehst oder anleinst.\n\n{PLAYER} erhält das Monsterlexikon!'),
        { k: 'turnNpc', npc: 'rival', dir: 'left' },
        say('{RIVAL}: Hey! Dann nehme ich dieses hier! Los, {PLAYER} – lass uns sofort ausprobieren, wer das bessere Team ist!'),
        { k: 'battle', trainer: rival, canLose: true, win: [say('{RIVAL}: Grr... Ich trainiere und werde viel stärker als du! Wart\'s nur ab!')], lose: [say('{RIVAL}: Ha! Hab ich\'s doch gewusst. Ich bin eben der Beste!')] },
        { k: 'fade', mode: 'out' }, { k: 'hideNpc', map: '', npc: 'rival' }, { k: 'setFlag', flag: 'rival_left', value: true }, { k: 'wait', frames: 20 }, { k: 'fade', mode: 'in' },
        say('Prof. Leinweber: Nördlich des Dorfes beginnt Route 1. Im hohen Gras leben wilde Monster. Viel Erfolg, {PLAYER}!')
      ], no: [{ k: 'hideMonster' }, say('Lass dir ruhig Zeit mit der Entscheidung.')]
    }]),
    page([], [say(starterDone)])
  ]);
  starter('korb1', 2, 'glutwelp', 'An dieser Leine wartet GLUTWELP, das feurige Welpen-Monster.', 1, 'rival_a');
  starter('korb2', 4, 'quappel', 'An dieser Leine wartet QUAPPEL, das verspielte Wasser-Monster.', 2, 'rival_b');
  starter('korb3', 6, 'sprossel', 'An dieser Leine wartet SPROSSEL, das sanfte Pflanzen-Monster.', 3, 'rival_c');
  npc(labor, 'prof', 'Prof. Leinweber', 'prof', 4, 2, 'down', [
    page([flag('has_starter', true)], [say('Ah, {PLAYER}! Schön, dass du da bist.\n\nAuf den Tischen liegen drei Leinen – an jeder wartet ein junges Monster auf einen Trainer. Such dir eines aus!')]),
    page([{ k: 'dexCaught', op: '>=', n: 5 }], [say('Schon ' + '5 oder mehr Arten im Lexikon? Grossartig, {PLAYER}! Aus dir wird ein echter Leinenmeister.')]),
    page([], [say('Schwäche wilde Monster im Kampf und wirf dann eine Leine aus. Schlafende oder paralysierte Monster lassen sich besonders leicht anleinen!')])
  ]);
  npc(labor, 'rival', '{RIVAL}', 'rival', 7, 3, 'left', [page([], [say('{RIVAL}: Na endlich, {PLAYER}! Such dir schnell ein Monster aus – ich will auch eins!')])], { visibleIf: [flag('rival_left', true)] });
  npc(labor, 'assistent', 'Assistent', 'man', 8, 5, 'down', [page([], [say('Ich bin der Assistent des Professors.\n\nWusstest du? Je weniger LP ein wildes Monster hat, desto leichter lässt es sich anleinen.')])], { move: 'wander', range: 1 });
  ev(labor, 'apparat', 'Apparat', 2, 1, [page([], [say('Ein surrender Apparat. Auf dem Display steht: „Leinenreissfestigkeit: 100 %“.')])]);

  // ----- NPCs und Ereignisse im Dorf ------------------------------------------
  const halt = [page([flag('has_starter', true)], [{ k: 'exclaim', npc: 'opa' }, say('Opa Bruno: Halt, {PLAYER}! Im hohen Gras leben wilde Monster!\n\nOhne eigenes Monster ist das viel zu gefährlich. Geh zuerst zu Professor Leinweber ins Labor!'), { k: 'movePlayer', path: 'D' }])];
  ev(dorf, 'halt1', 'Routensperre', 9, 1, halt, { trigger: 'step' }); ev(dorf, 'halt2', 'Routensperre', 10, 1, U_clone(halt), { trigger: 'step' });
  npc(dorf, 'opa', 'Opa Bruno', 'oldman', 12, 2, 'left', [
    page([flag('has_starter', true)], [say('Opa Bruno: Nach Norden geht es zur Route 1. Aber nicht ohne eigenes Monster, hörst du?')]),
    page([], [say('Opa Bruno: Ein prächtiges Monster hast du da! Halte die Leine immer schön locker, dann folgt es dir überallhin.')])
  ]);
  npc(dorf, 'maedchen', 'Mädchen', 'girl', 6, 9, 'down', [page([], [say('Ich übe Leinenwerfen! Wenn ich gross bin, leine ich hundert Monster an!')])], { move: 'wander', range: 2 });
  npc(dorf, 'angler', 'Mann', 'man', 6, 12, 'left', [page([], [say('Der Teich ist herrlich ruhig. Quappel lieben solche Tümpel.')])]);
  sign(dorf, 's_dorf', 8, 14, 'WELPENHAIN\nWo jede Reise an der Leine beginnt.');
  sign(dorf, 's_rival', 16, 5, 'Hier wohnt {RIVAL}.');
  sign(dorf, 's_lab', 13, 12, 'MONSTERLABOR\nProf. Leinweber');
  ev(dorf, 'post', 'Briefkasten', 2, 5, [page([], [say('Der Briefkasten von {PLAYER}. Nur Werbung vom Leinenladen in Bellstadt.')])]);
  pouch(dorf, 'item1', 17, 15, 'trank', 1);

  // ===== Route 1 ==============================================================
  const r1 = mk('route1', 'ROUTE 1', 'outdoor', 'route', [
    'TTTTTTTTT__TTTTTTTTT',
    'T........__........T',
    'T..gggg..__..gggg..T',
    'T..gggg..__..gggg..T',
    'T..gggg..__........T',
    'T........__....S...T',
    'TTTTTTT..__..TTTTTTT',
    'T.....gggg_gg......T',
    'T.....gggg_gg......T',
    'T.....gggg_gg......T',
    'T....._____........T',
    'TTTT..__..TTTTTTTTTT',
    'T.....__...........T',
    'T.gggg__gggggg.....T',
    'T.gggg__gggggg..B..T',
    'T.gggg__gggggg.....T',
    'T.....__...........T',
    'T=====__====.======T',
    'T.....__...........T',
    'T..f..__....gggg...T',
    'T.....__....gggg...T',
    'T.....____..gggg...T',
    'T........__........T',
    'T..gg....__...f....T',
    'T..gg....__........T',
    'T........__..S.....T',
    'T........__........T',
    'TTTTTTTTT__TTTTTTTTT'
  ]);
  r1.encounters.push({ zone: 1, name: 'Hohes Gras', rate: 12, slots: [{ species: 'nagri', min: 2, max: 4, weight: 45 }, { species: 'piepsel', min: 2, max: 4, weight: 30 }, { species: 'krabbli', min: 3, max: 4, weight: 20 }, { species: 'blitzel', min: 4, max: 5, weight: 5 }] });
  npc(r1, 'timo', 'Timo', 'boy', 4, 20, 'right', [], { trainer: 'timo' });
  npc(r1, 'lena', 'Lena', 'girl', 13, 8, 'left', [], { trainer: 'lena' });
  npc(r1, 'wanderer', 'Wanderer', 'man', 12, 23, 'left', [
    page([flag('r1_trank', true)], [say('Neu auf Reisen? Dann nimm das hier. Man weiss nie, was im hohen Gras lauert!'), { k: 'giveItem', item: 'trank', n: 1 }, { k: 'setFlag', flag: 'r1_trank', value: true }]),
    page([], [say('Tränke kannst du auch mitten im Kampf einsetzen. Öffne dazu einfach deinen Beutel!')])
  ]);
  sign(r1, 's1', 15, 5, 'ROUTE 1 - PFOTENPFAD\nNorden: Bellstadt');
  sign(r1, 's2', 13, 25, 'ROUTE 1\nSüden: Welpenhain\n\nTipp: Über Sprungkanten kannst du nur von oben hinunterhüpfen.');
  pouch(r1, 'item1', 3, 9, 'leine', 2);
  pouch(r1, 'item2', 17, 18, 'gegengift', 1);
  pouch(r1, 'glocke', 17, 14, 'gloeckchen', 1, { name: 'Glöckchen (Quest)', visibleIf: [{ k: 'questActive', quest: 'glocke' }] });

  // ===== Bellstadt ============================================================
  const stadt = mk('bellstadt', 'BELLSTADT', 'outdoor', 'stadt', [
    'TTTTTTTTTTTTTTTTTTTTTTTT',
    'T......................T',
    'T......................T',
    'T......................T',
    'T......................T',
    'T..._..S....._....._...T',
    'T..._________________..T',
    'T........__............T',
    'T.f......__.......f....T',
    'T........__............T',
    'T........__............T',
    'T........__............T',
    'T..._....__..._........T',
    'T...____________________',
    'T........__....S.......T',
    'T.ww.....__............T',
    'T.ww.....__.....f......T',
    'T........__............T',
    'T......S.__............T',
    'TTTTTTTTT__TTTTTTTTTTTTT'
  ]);
  const dGym = building(stadt, 'gym', 2, 2), dOma = building(stadt, 'house', 12, 2), dTipp = building(stadt, 'house', 18, 2), dHeal = building(stadt, 'heal', 2, 9), dShop = building(stadt, 'shop', 12, 9);
  dorf.connections.north = { map: 'route1', offset: 0 }; r1.connections.south = { map: 'welpenhain', offset: 0 };
  r1.connections.north = { map: 'bellstadt', offset: 0 }; stadt.connections.south = { map: 'route1', offset: 0 };

  const heilz = mk('heilzentrum', 'HEILZENTRUM', 'indoor', 'heilzentrum', [
    'WWWWPWWWWW',
    'ooooooomop',
    '[--h--]ooo',
    'oooooooooo',
    'oooooooooo',
    'oooocooooo'
  ], 'floor_tile');
  door(stadt, dHeal, heilz, 4, 5);
  npc(heilz, 'pflegerin', 'Pflegerin', 'nurse', 3, 1, 'down', [
    page([{ k: 'hasParty', not: true }], [say('Willkommen im Monster-Heilzentrum! Oh – du hast ja gar kein Monster dabei.')]),
    page([], [{
      k: 'ask', text: 'Willkommen im Monster-Heilzentrum! Sollen wir deine Monster gesund pflegen?',
      yes: [say('Dann nehme ich deine Monster kurz an die Leine...'), { k: 'heal' }, { k: 'setRespawn' }, say('Deine Monster sind wieder topfit! Beehre uns bald wieder!')],
      no: [say('Bis zum nächsten Mal!')]
    }])
  ]);
  ev(heilz, 'pc', 'Monsterspeicher', 9, 1, [page([{ k: 'hasParty' }], [say('{PLAYER} schaltet den Computer ein. Verbindung zum Monsterspeicher steht.'), { k: 'storage' }]), page([], [say('Der Computer des Heilzentrums.')])]);
  npc(heilz, 'besucherin', 'Besucherin', 'girl', 7, 4, 'left', [page([], [say('Am Computer dort oben kannst du Monster einlagern und wieder abholen. Mehr als sechs kann niemand an der Leine führen!')])]);

  const shop = mk('shop', 'LEINENLADEN', 'indoor', 'haus', [
    'WWWPWWWW',
    'oooGGGGG',
    '[-]ooooo',
    'ooooGGoo',
    'oooooooo',
    'ooocoooo'
  ], 'floor_tile');
  door(stadt, dShop, shop, 3, 5);
  npc(shop, 'verkaeufer', 'Verkäufer', 'clerk', 1, 1, 'down', [page([], [say('Willkommen im Leinenladen!'), { k: 'shop', shop: 'shop_bellstadt' }])]);
  npc(shop, 'kunde', 'Kunde', 'man', 6, 4, 'up', [
    page([{ k: 'hasBadge', gym: 'gym1', not: true }], [say('Die richtig guten Leinen verkaufen sie hier nur an Trainer mit Arenamedaille. So eine Gemeinheit!')]),
    page([], [say('Oh, eine Buddelmedaille! Dann zeigt dir der Verkäufer jetzt auch die Starkleinen.')])
  ]);

  const arena = mk('arena', 'ARENA BELLSTADT', 'indoor', 'arena', [
    'WWWWPWWWW',
    'XoooooooX',
    'ooooooooo',
    'XXXXXXooX',
    'ooooooooo',
    'ooooooooo',
    'XooXXXXXX',
    'ooooooooo',
    'ooooooooo',
    'XooocoooX'
  ], 'floor_gym');
  door(stadt, dGym, arena, 4, 9);
  npc(arena, 'wanda', 'Wanda', 'leader', 4, 1, 'down', [], { trainer: 'wanda' });
  npc(arena, 'mona', 'Mona', 'digger', 5, 4, 'right', [], { trainer: 'mona' });
  npc(arena, 'karl', 'Karl', 'digger', 3, 7, 'left', [], { trainer: 'karl' });
  npc(arena, 'helfer', 'Arena-Helfer', 'man', 6, 8, 'left', [
    page([{ k: 'hasBadge', gym: 'gym1' }], [say('Was für ein Kampf! Du bist jetzt offiziell Träger der Buddelmedaille!')]),
    page([], [say('Yo, Herausforderer! Wanda setzt auf Boden-Monster.\n\nWasser und Pflanzen sind stark gegen sie – Feuer und Elektro haben es schwer!')])
  ]);

  const hausO = mk('haus_oma', 'HAUS VON OMA HILDE', 'indoor', 'haus', [
    'WWVWWPWW',
    'kooooovo',
    'Kooaoooo',
    'ooosoooo',
    'ooooooDo',
    'oocooooo'
  ], 'floor_wood');
  door(stadt, dOma, hausO, 2, 5);
  npc(hausO, 'oma', 'Oma Hilde', 'oldwoman', 5, 3, 'left', [
    page([{ k: 'questDone', quest: 'glocke' }], [say('Oma Hilde: Danke nochmal, mein Kind. Hörst du? Mein Glöckchen klingelt wieder!')]),
    page([{ k: 'questActive', quest: 'glocke' }, { k: 'hasItem', item: 'gloeckchen', n: 1 }], [say('Oma Hilde: Mein Glöckchen! Du hast es wirklich gefunden!'), { k: 'takeItem', item: 'gloeckchen', n: 1 }, { k: 'completeQuest', quest: 'glocke' }, say('Oma Hilde: Die Starkleinen gehörten meinem Mann. Bei dir sind sie in guten Händen.')]),
    page([{ k: 'questActive', quest: 'glocke' }], [say('Oma Hilde: Hast du mein Glöckchen schon gefunden? Es muss auf Route 1 liegen, ganz in der Nähe eines Busches.')]),
    page([], [say('Oma Hilde: Ach herrje... Beim Spazierengehen auf Route 1 habe ich das Glöckchen meines alten Hundes verloren.\n\nMeine Beine tragen mich nicht mehr so weit. Würdest du danach suchen?'), { k: 'startQuest', quest: 'glocke' }])
  ]);
  ev(hausO, 'korb', 'Hundekorb', 6, 4, [page([], [say('Ein altes Hundekörbchen. Auf dem Kissen ist ein Name gestickt: „Bello“.')])]);

  const hausT = mk('haus_sammler', 'HAUS DER SAMMLERIN', 'indoor', 'haus', [
    'WWPWWVWW',
    'lookkoov',
    'oooKKooo',
    'ooooooao',
    'oooooooo',
    'oocooooo'
  ], 'floor_wood');
  door(stadt, dTipp, hausT, 2, 5);
  npc(hausT, 'sammlerin', 'Sammlerin', 'woman', 2, 2, 'down', [
    page([flag('sammler_geschenk')], [say('Sammle fleissig weiter! Irgendwo wartet immer noch ein Monster, das du nicht kennst.')]),
    page([{ k: 'dexCaught', op: '>=', n: 3 }], [say('Oh! Du hast schon drei verschiedene Monsterarten angeleint? Dafür habe ich etwas für dich!'), { k: 'giveItem', item: 'supertrank', n: 2 }, { k: 'setFlag', flag: 'sammler_geschenk', value: true }]),
    page([], [say('Ich liebe Monster in allen Formen! Wenn du drei verschiedene Arten angeleint hast, komm wieder – fleissige Sammler bekommen bei mir eine Belohnung.')])
  ]);
  npc(hausT, 'junge', 'Junge', 'boy', 5, 4, 'up', [page([], [say('Merksatz aus der Schule: Feuer schlägt Pflanze, Pflanze schlägt Wasser, Wasser schlägt Feuer!')])]);

  npc(stadt, 'waechter', 'Wächter', 'man', 22, 13, 'left', [page([], [say('Halt! Der Knochenweg ist nur etwas für erfahrene Trainer.\n\nZeig mir zuerst die Buddelmedaille aus der Arena von Bellstadt!')])], { visibleIf: [{ k: 'hasBadge', gym: 'gym1', not: true }] });
  npc(stadt, 'waechter2', 'Wächter', 'man', 22, 12, 'down', [page([], [say('Die Buddelmedaille! Respekt. Der Weg nach Osten ist frei – pass auf dich auf!')])], { visibleIf: [{ k: 'hasBadge', gym: 'gym1' }] });
  npc(stadt, 'frau', 'Frau', 'woman', 7, 8, 'down', [page([], [say('Willkommen in Bellstadt! Hier bellen angeblich sogar die Stadttore.')])], { move: 'wander', range: 2 });
  npc(stadt, 'junge', 'Junge', 'boy', 17, 16, 'down', [page([], [say('In der Arena kämpft Wanda mit Boden-Monstern. Die graben sich überall durch!')])], { move: 'turn' });
  npc(stadt, 'opa', 'Alter Mann', 'oldman', 11, 17, 'left', [page([], [say('Das Haus mit der Pfote ist das Heilzentrum. Dort werden Monster kostenlos gesund gepflegt.')])]);
  sign(stadt, 's_arena', 7, 5, 'ARENA VON BELLSTADT\nLeiterin: Wanda, die Unermüdliche');
  sign(stadt, 's_shop', 15, 14, 'LEINENLADEN\nAlles für Monster und Trainer');
  sign(stadt, 's_stadt', 7, 18, 'BELLSTADT\nDie Stadt mit Biss');

  // ===== Route 2 (Erweiterungspunkt) ==========================================
  const r2 = mk('route2', 'ROUTE 2', 'outdoor', 'route', [
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    'T............................T',
    'T..gggg.......RR.....gggg....T',
    'T..gggg.......RR.....gggg....T',
    'T..gggg..............gggg....T',
    'TTTTT.....ggggg.......TT...FTT',
    '___________________________F.T',
    'T.........ggggg.......TT...FTT',
    'T...ww.........R.....S.......T',
    'T...ww.......................T',
    'T............................T',
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTT'
  ]);
  stadt.connections.east = { map: 'route2', offset: 7 }; r2.connections.west = { map: 'bellstadt', offset: -7 };
  r2.encounters.push({ zone: 1, name: 'Hohes Gras', rate: 12, slots: [{ species: 'kiesling', min: 8, max: 10, weight: 30 }, { species: 'buddler', min: 8, max: 10, weight: 30 }, { species: 'piepsel', min: 8, max: 10, weight: 20 }, { species: 'nagrotz', min: 10, max: 11, weight: 10 }, { species: 'blitzel', min: 9, max: 11, weight: 10 }] });
  npc(r2, 'otto', 'Otto', 'digger', 12, 8, 'up', [], { trainer: 'otto' });
  npc(r2, 'mia', 'Mia', 'girl', 18, 4, 'down', [], { trainer: 'mia' });
  const rival2 = (n, t) => page([{ k: 'var', name: 'starter', op: '==', value: n }], [
    say('{RIVAL}: {PLAYER}! Du hast also auch die Buddelmedaille? Dann zeig mal, ob du seit dem Labor etwas gelernt hast!'),
    { k: 'battle', trainer: t, canLose: false, win: [say('{RIVAL}: Tss. Diesmal hattest du Glück. Wir sehen uns in der nächsten Stadt – falls die Strasse je fertig wird!'), { k: 'setFlag', flag: 'rival2_done', value: true }], lose: [] }
  ]);
  npc(r2, 'rival', '{RIVAL}', 'rival', 22, 6, 'left', [rival2(1, 'rival2_a'), rival2(2, 'rival2_b'), rival2(3, 'rival2_c'), page([], [say('{RIVAL}: Ohne Monster brauchst du hier gar nicht erst anzutreten!')])], { visibleIf: [flag('rival2_done', true)] });
  npc(r2, 'arbeiter', 'Bauarbeiter', 'digger', 26, 6, 'left', [page([], [say('Hier entsteht Route 3. Bis die Strasse fertig ist, geht es leider nicht weiter.\n\nKleiner Tipp: Mit F2 öffnest du den Editor – dort baust du die Welt einfach selbst weiter!')])]);
  sign(r2, 's1', 21, 8, 'ROUTE 2 - KNOCHENWEG\nOsten: Baustelle Route 3');
  pouch(r2, 'item1', 9, 3, 'starkleine', 2);
  pouch(r2, 'item2', 25, 7, 'meisterleine', 1);
  pouch(r2, 'item3', 7, 9, 'supertrank', 1);

  // ===== Bauvorlagen für den Editor ===========================================
  const prefabs = [];
  const prefab = (id, name, rows) => { const h = rows.length, w = rows[0].length, z = new Array(w * h).fill(0); prefabs.push({ id, name, w, h, ground: z.slice(), deco: z.slice(), objects: [].concat(...rows).map(n => n ? tid(n) : 0) }); };
  prefab('pf_haus', 'Wohnhaus', buildRows(BUILD.house)); prefab('pf_heil', 'Heilzentrum', buildRows(BUILD.heal)); prefab('pf_shop', 'Shop', buildRows(BUILD.shop));
  prefab('pf_arena', 'Arena', buildRows(BUILD.gym)); prefab('pf_labor', 'Labor', buildRows(BUILD.lab));
  prefab('pf_hain', 'Baumgruppe 3x2', [['tree', 'tree', 'tree'], ['tree', 'tree', 'tree']]);
  prefab('pf_bett', 'Bett', [['bed_top'], ['bed_bot']]); prefab('pf_regal', 'Regal', [['shelf_top'], ['shelf_bot']]);
  prefab('pf_tresen', 'Tresen', [['counter_l', 'counter_m', 'counter_r']]);
  return { maps, prefabs };

  function U_clone(o) { return JSON.parse(JSON.stringify(o)); }
};
