// Spielinhalte des Grundspiels (ohne Karten): Typen, Attacken, Monster, Items, Trainer, Shops, Arena, Quests.
'use strict';

const types = [
  { id: 'normal', name: 'Normal' }, { id: 'feuer', name: 'Feuer', immune: ['burn'], thaws: true }, { id: 'wasser', name: 'Wasser' },
  { id: 'pflanze', name: 'Pflanze' }, { id: 'elektro', name: 'Elektro' }, { id: 'gestein', name: 'Gestein' }, { id: 'boden', name: 'Boden' },
  { id: 'flug', name: 'Flug' }, { id: 'gift', name: 'Gift', immune: ['poison'] }, { id: 'eis', name: 'Eis', immune: ['freeze'] },
  { id: 'geist', name: 'Geist' }, { id: 'psycho', name: 'Psycho' }, { id: 'kampf', name: 'Kampf' }, { id: 'kaefer', name: 'Käfer' }, { id: 'drache', name: 'Drache' }
];

// Typentabelle: [Angreifer, sehr effektiv gegen, nicht sehr effektiv gegen, wirkungslos gegen]
const chartSrc = [
  ['normal', '', 'gestein', 'geist'],
  ['feuer', 'pflanze eis kaefer', 'feuer wasser gestein drache', ''],
  ['wasser', 'feuer gestein boden', 'wasser pflanze drache', ''],
  ['pflanze', 'wasser gestein boden', 'feuer pflanze gift flug kaefer drache', ''],
  ['elektro', 'wasser flug', 'elektro pflanze drache', 'boden'],
  ['gestein', 'feuer eis flug kaefer', 'kampf boden', ''],
  ['boden', 'feuer elektro gift gestein', 'pflanze kaefer', 'flug'],
  ['flug', 'pflanze kampf kaefer', 'elektro gestein', ''],
  ['gift', 'pflanze', 'gift boden gestein geist', ''],
  ['eis', 'pflanze boden flug drache', 'feuer wasser eis', ''],
  ['geist', 'geist psycho', '', 'normal'],
  ['psycho', 'kampf gift', 'psycho', ''],
  ['kampf', 'normal gestein eis', 'flug gift psycho kaefer', 'geist'],
  ['kaefer', 'pflanze psycho', 'feuer kampf flug geist', ''],
  ['drache', 'drache', '', '']
];
const typeChart = {};
for (const [a, se, nve, no] of chartSrc) {
  const row = typeChart[a] = {};
  for (const t of se.split(' ').filter(Boolean)) row[t] = 2;
  for (const t of nve.split(' ').filter(Boolean)) row[t] = 0.5;
  for (const t of no.split(' ').filter(Boolean)) row[t] = 0;
}

// Attacken: [id, name, typ, kategorie, stärke, genauigkeit, ap, animation, sfx, beschreibung, effekte?, extra?]
const mv = (id, name, type, cat, power, acc, pp, anim, sfx, desc, effects, extra) => Object.assign({ id, name, type, cat, power, acc, pp, prio: 0, target: 'enemy', effects: effects || [], anim, sfx, desc }, extra || {});
const moves = [
  mv('rempler', 'Rempler', 'normal', 'phys', 40, 100, 35, 'hit', 'hit', 'Ein kräftiger Stoss mit dem ganzen Körper.'),
  mv('krallenhieb', 'Krallenhieb', 'normal', 'phys', 40, 100, 35, 'slash', 'hit', 'Scharfe Krallen. Trifft oft besonders empfindlich.', [{ k: 'crit' }]),
  mv('knurrer', 'Knurrer', 'normal', 'status', 0, 100, 40, 'status', 'stat_down', 'Drohendes Knurren senkt den Angriff des Gegners.', [{ k: 'stat', stat: 'atk', stages: -1 }]),
  mv('wedler', 'Wedler', 'normal', 'status', 0, 100, 30, 'status', 'stat_down', 'Lenkt den Gegner ab und senkt seine Verteidigung.', [{ k: 'stat', stat: 'def', stages: -1 }]),
  mv('blitzstart', 'Blitzstart', 'normal', 'phys', 40, 100, 30, 'hit', 'hit', 'Ein blitzschneller Angriff, der fast immer zuerst trifft.', [], { prio: 1 }),
  mv('zubeisser', 'Zubeisser', 'normal', 'phys', 60, 100, 25, 'bite', 'bite', 'Kräftiger Biss. Der Gegner schreckt manchmal zurück.', [{ k: 'flinch', chance: 10 }]),
  mv('wuchtstoss', 'Wuchtstoss', 'normal', 'phys', 85, 90, 15, 'punch', 'hit', 'Rücksichtsloser Ansturm. Der Anwender verletzt sich selbst.', [{ k: 'recoil', pct: 25 }]),
  mv('kampfschrei', 'Kampfschrei', 'normal', 'status', 0, 0, 20, 'buff', 'stat_up', 'Ein mutiger Schrei erhöht den eigenen Angriff.', [{ k: 'stat', stat: 'atk', stages: 1, target: 'self' }], { target: 'self' }),
  mv('panzern', 'Panzern', 'normal', 'status', 0, 0, 30, 'buff', 'stat_up', 'Spannt den Körper an und erhöht die Verteidigung.', [{ k: 'stat', stat: 'def', stages: 1, target: 'self' }], { target: 'self' }),
  mv('verschnaufer', 'Verschnaufer', 'normal', 'status', 0, 0, 10, 'heal', 'heal_tick', 'Kurze Pause. Stellt die Hälfte der LP wieder her.', [{ k: 'heal', pct: 50 }], { target: 'self' }),
  mv('zuendler', 'Zündler', 'feuer', 'spec', 40, 100, 25, 'fire', 'fire', 'Kleine Flammen. Kann den Gegner verbrennen.', [{ k: 'status', status: 'burn', chance: 10 }]),
  mv('flammenbiss', 'Flammenbiss', 'feuer', 'phys', 65, 95, 15, 'fire', 'bite', 'Biss mit glühenden Zähnen. Kann verbrennen.', [{ k: 'status', status: 'burn', chance: 10 }]),
  mv('spritzer', 'Spritzer', 'wasser', 'spec', 40, 100, 25, 'water', 'water', 'Ein gezielter Wasserstrahl.'),
  mv('wasserschwall', 'Wasserwoge', 'wasser', 'spec', 65, 100, 20, 'water', 'water', 'Eine Welle, die den Gegner manchmal bremst.', [{ k: 'stat', stat: 'spd', stages: -1, chance: 20 }]),
  mv('blatthieb', 'Blatthieb', 'pflanze', 'phys', 45, 100, 25, 'leaf', 'leaf', 'Scharfe Blätter. Trifft oft besonders empfindlich.', [{ k: 'crit' }]),
  mv('saugranke', 'Saugranke', 'pflanze', 'spec', 40, 100, 20, 'leaf', 'leaf', 'Ranken entziehen dem Gegner Kraft und heilen den Anwender.', [{ k: 'drain', pct: 50 }]),
  mv('dornensalve', 'Dornensalve', 'pflanze', 'spec', 65, 95, 15, 'leaf', 'leaf', 'Ein Hagel spitzer Dornen.'),
  mv('schlummerstaub', 'Schlafstaub', 'pflanze', 'status', 0, 75, 15, 'sleep', 'sleep', 'Feiner Blütenstaub lässt den Gegner einschlafen.', [{ k: 'status', status: 'sleep' }]),
  mv('zapper', 'Zapper', 'elektro', 'spec', 40, 100, 30, 'spark', 'spark', 'Ein kleiner Stromschlag. Kann paralysieren.', [{ k: 'status', status: 'para', chance: 10 }]),
  mv('blitzschlag', 'Blitzschlag', 'elektro', 'spec', 65, 100, 15, 'spark', 'spark', 'Ein greller Blitz. Kann paralysieren.', [{ k: 'status', status: 'para', chance: 10 }]),
  mv('laehmfunke', 'Lähmfunke', 'elektro', 'status', 0, 90, 20, 'spark', 'spark', 'Knisternde Funken paralysieren den Gegner.', [{ k: 'status', status: 'para' }]),
  mv('kieselwurf', 'Kieselwurf', 'gestein', 'phys', 50, 90, 15, 'rock', 'rock', 'Schleudert harte Steine auf den Gegner.'),
  mv('buddelhieb', 'Buddelhieb', 'boden', 'phys', 50, 100, 25, 'dust', 'rock', 'Ein Hieb mit erdverkrusteten Grabklauen.'),
  mv('staubwolke', 'Staubwolke', 'boden', 'status', 0, 100, 15, 'dust', 'wind', 'Aufgewirbelter Staub senkt die Genauigkeit des Gegners.', [{ k: 'stat', stat: 'acc', stages: -1 }]),
  mv('erdstoss', 'Erdstoss', 'boden', 'phys', 70, 100, 15, 'rock', 'rock', 'Lässt den Boden unter dem Gegner erbeben.'),
  mv('pieker', 'Pieker', 'flug', 'phys', 35, 100, 35, 'slash', 'hit', 'Pickt mit spitzem Schnabel.'),
  mv('boee', 'Böe', 'flug', 'spec', 40, 100, 35, 'wind', 'wind', 'Ein kräftiger Windstoss.'),
  mv('schwingenhieb', 'Flügelhieb', 'flug', 'phys', 60, 100, 25, 'wind', 'wind', 'Ein harter Schlag mit ausgebreiteten Flügeln.'),
  mv('knabberer', 'Knabberer', 'kaefer', 'phys', 45, 100, 25, 'bug', 'bug', 'Nagt mit scharfen Kauwerkzeugen.'),
  mv('fadenwurf', 'Fadenwurf', 'kaefer', 'status', 0, 95, 40, 'status', 'stat_down', 'Klebrige Fäden senken die Initiative stark.', [{ k: 'stat', stat: 'spd', stages: -2 }]),
  mv('giftdorn', 'Giftdorn', 'gift', 'phys', 30, 100, 35, 'poison', 'poison', 'Ein giftiger Stachel. Vergiftet häufig.', [{ k: 'status', status: 'poison', chance: 30 }]),
  mv('wirrblick', 'Wirrblick', 'psycho', 'status', 0, 90, 15, 'psy', 'psy', 'Ein hypnotischer Blick verwirrt den Gegner.', [{ k: 'confuse' }]),
  mv('eishauch', 'Eishauch', 'eis', 'spec', 55, 95, 15, 'ice', 'ice', 'Eisiger Atem. Kann den Gegner einfrieren.', [{ k: 'status', status: 'freeze', chance: 10 }]),
  mv('schattenstoss', 'Schattenhieb', 'geist', 'phys', 40, 100, 30, 'ghost', 'ghost', 'Greift aus dem Schatten an und trifft meist zuerst.', [], { prio: 1 }),
  mv('drachenodem', 'Drachenodem', 'drache', 'spec', 60, 100, 20, 'fire', 'fire', 'Ein mächtiger Atem. Kann paralysieren.', [{ k: 'status', status: 'para', chance: 20 }]),
  mv('handkante', 'Handkante', 'kampf', 'phys', 50, 100, 25, 'punch', 'punch', 'Ein präziser Schlag. Trifft oft besonders empfindlich.', [{ k: 'crit' }])
];

const ls = s => s.trim().split(/\s+/).map(p => { const [l, m] = p.split(':'); return { level: +l, move: m }; });
const mon = (no, id, name, kind, types, base, catchRate, expYield, learn, evo, desc) => ({
  id, no, name, kind, types, base: { hp: base[0], atk: base[1], def: base[2], spc: base[3], spd: base[4] }, catchRate, expYield, growth: 'medium',
  learnset: ls(learn), evolutions: evo ? [{ to: evo[0], kind: 'level', level: evo[1] }] : [],
  sprites: { front: 'mon_' + id + '_front', back: 'mon_' + id + '_back', icon: 'mon_' + id + '_icon' }, desc
});
const monsters = [
  mon(1, 'glutwelp', 'Glutwelp', 'Glutwelpe', ['feuer'], [39, 52, 43, 55, 65], 45, 64, '1:rempler 1:knurrer 6:zuendler 10:blitzstart 14:zubeisser 19:flammenbiss 25:kampfschrei 31:wuchtstoss', ['lohwolf', 16], 'Seine Schweifspitze glimmt, wenn es sich freut. Zieht beim Spazieren kräftig an der Leine.'),
  mon(2, 'lohwolf', 'Lohwolf', 'Feuerwolf', ['feuer'], [60, 74, 60, 78, 88], 45, 142, '1:rempler 1:knurrer 1:zuendler 10:blitzstart 14:zubeisser 20:flammenbiss 27:kampfschrei 34:wuchtstoss', null, 'Seine lodernde Mähne wird heisser, je treuer es seinem Trainer ergeben ist.'),
  mon(3, 'quappel', 'Quappel', 'Tümpelkind', ['wasser'], [46, 46, 60, 52, 45], 45, 64, '1:rempler 1:wedler 6:spritzer 10:panzern 14:zubeisser 19:wasserschwall 25:verschnaufer 31:eishauch', ['lurchon', 16], 'Lebt in klaren Tümpeln. Wedelt mit den Kiemenbüscheln, wenn es Hunger hat.'),
  mon(4, 'lurchon', 'Lurchon', 'Kammmolch', ['wasser'], [66, 65, 82, 72, 60], 45, 142, '1:rempler 1:wedler 1:spritzer 10:panzern 14:zubeisser 20:wasserschwall 27:verschnaufer 34:eishauch', null, 'Stellt bei Gefahr seinen Rückenkamm auf. Kann stundenlang unter Wasser bleiben.'),
  mon(5, 'sprossel', 'Sprossel', 'Keimling', ['pflanze'], [47, 50, 50, 60, 43], 45, 64, '1:rempler 1:knurrer 6:blatthieb 10:saugranke 14:schlummerstaub 19:dornensalve 25:panzern 31:wuchtstoss', ['rankhorn', 16], 'Der Spross auf seinem Kopf dreht sich stets zur Sonne. Liebt lange Spaziergänge.'),
  mon(6, 'rankhorn', 'Rankhorn', 'Rankenbock', ['pflanze'], [65, 74, 68, 80, 58], 45, 142, '1:rempler 1:knurrer 1:blatthieb 10:saugranke 14:schlummerstaub 20:dornensalve 27:panzern 34:wuchtstoss', null, 'Seine Hörner sind lebende Ranken. Im Frühling blühen sie in voller Pracht.'),
  mon(7, 'nagri', 'Nagri', 'Nagemaus', ['normal'], [30, 50, 35, 25, 70], 255, 51, '1:rempler 1:wedler 5:blitzstart 9:zubeisser 15:kampfschrei 21:wuchtstoss', ['nagrotz', 13], 'Knabbert an allem – am liebsten an herumliegenden Leinen. Überall zu finden.'),
  mon(8, 'nagrotz', 'Nagrotz', 'Raufnager', ['normal'], [55, 78, 58, 45, 95], 127, 110, '1:rempler 1:wedler 5:blitzstart 9:zubeisser 15:kampfschrei 21:wuchtstoss', null, 'Verteidigt sein Revier mit grimmigem Blick. Seine Hauer zerbeissen sogar Äste.'),
  mon(9, 'piepsel', 'Piepsel', 'Flaumvogel', ['normal', 'flug'], [40, 45, 40, 35, 60], 255, 50, '1:pieker 1:knurrer 5:boee 9:staubwolke 13:blitzstart 18:schwingenhieb', null, 'Plustert sich auf, um grösser zu wirken. Singt schon vor Sonnenaufgang.'),
  mon(10, 'krabbli', 'Krabbli', 'Blattlarve', ['kaefer'], [45, 35, 50, 25, 40], 255, 45, '1:rempler 1:fadenwurf 6:knabberer 9:giftdorn 14:panzern', null, 'Frisst täglich das Doppelte seines Gewichts an Blättern. Sehr friedlich.'),
  mon(11, 'blitzel', 'Blitzel', 'Funkentier', ['elektro'], [35, 50, 35, 55, 90], 120, 80, '1:krallenhieb 1:wedler 5:zapper 9:blitzstart 13:laehmfunke 18:blitzschlag', null, 'Lädt sich beim Rennen durchs Gras auf. Sein Schweif knistert vor Spannung.'),
  mon(12, 'buddler', 'Buddler', 'Maulwurf', ['boden'], [40, 55, 50, 30, 50], 200, 60, '1:krallenhieb 1:staubwolke 6:buddelhieb 11:panzern 16:erdstoss 22:handkante', ['grabator', 15], 'Gräbt in einer Nacht Tunnel von der Länge eines ganzen Dorfes.'),
  mon(13, 'grabator', 'Grabator', 'Steindachs', ['boden', 'gestein'], [65, 85, 80, 45, 60], 90, 130, '1:krallenhieb 1:staubwolke 6:buddelhieb 11:panzern 15:kieselwurf 18:erdstoss 24:handkante', null, 'Seine Schultern sind von Steinplatten bedeckt. Ein Hieb spaltet Felsbrocken.'),
  mon(14, 'kiesling', 'Kiesling', 'Steinwicht', ['gestein'], [40, 60, 85, 25, 20], 190, 62, '1:rempler 1:panzern 7:kieselwurf 13:staubwolke 18:wuchtstoss', null, 'Liegt tagelang reglos am Wegesrand. Wird mürrisch, wenn man darüber stolpert.')
];

const items = [
  { id: 'leine', name: 'Hundeleine', cat: 'leash', price: 200, leash: 1, sprite: 'i_leash', desc: 'Eine einfache Leine zum Anleinen wilder Monster.' },
  { id: 'starkleine', name: 'Starkleine', cat: 'leash', price: 600, leash: 1.5, sprite: 'i_leash2', desc: 'Verstärkte Leine. Hält besser als die normale.' },
  { id: 'profileine', name: 'Profileine', cat: 'leash', price: 1200, leash: 2.2, sprite: 'i_leash3', desc: 'Profi-Leine für besonders sture Monster.' },
  { id: 'meisterleine', name: 'Meisterleine', cat: 'leash', price: 9800, leash: 255, sprite: 'i_leash4', desc: 'Die beste Leine. Jedes wilde Monster folgt ihr.' },
  { id: 'trank', name: 'Trank', cat: 'heal', price: 300, heal: 20, sprite: 'i_potion', desc: 'Stellt 20 LP eines Monsters wieder her.' },
  { id: 'supertrank', name: 'Supertrank', cat: 'heal', price: 700, heal: 50, sprite: 'i_potion2', desc: 'Stellt 50 LP eines Monsters wieder her.' },
  { id: 'gegengift', name: 'Gegengift', cat: 'status', price: 100, cures: ['poison'], sprite: 'i_antidote', desc: 'Heilt ein vergiftetes Monster.' },
  { id: 'allheiler', name: 'Allheiler', cat: 'status', price: 600, cures: 'all', sprite: 'i_cure', desc: 'Heilt alle Statusprobleme eines Monsters.' },
  { id: 'beleber', name: 'Beleber', cat: 'revive', price: 1500, revive: 50, sprite: 'i_revive', desc: 'Belebt ein besiegtes Monster mit halben LP.' },
  { id: 'hundepfeife', name: 'Hundepfeife', cat: 'escape', price: 400, sprite: 'i_whistle', desc: 'Lenkt wilde Monster ab. Flucht gelingt immer.' },
  { id: 'stadtplan', name: 'Stadtplan', cat: 'key', price: 500, sprite: 'i_generic', desc: 'Eine Karte von Bellstadt und Umgebung.' },
  { id: 'gloeckchen', name: 'Glöckchen', cat: 'key', price: 0, sprite: 'i_bell', desc: 'Ein kleines Glöckchen. Es gehört Oma Hilde.' }
];

const tr = (id, cls, name, charset, sprite, team, reward, intro, defeat, after, extra) => Object.assign({ id, cls, name, charset, sprite, team: team.map(t => ({ species: t[0], level: t[1] })), reward, intro, defeat, after, sight: 3, repeatable: false, cond: [], ai: 'smart', song: '' }, extra || {});
const trainers = [
  tr('rival_a', 'Rivale', '{RIVAL}', 'rival', 'tr_rival', [['quappel', 5]], 150, '', 'Was?! Das war nur Anfängerglück!', '', { sight: 0 }),
  tr('rival_b', 'Rivale', '{RIVAL}', 'rival', 'tr_rival', [['sprossel', 5]], 150, '', 'Was?! Das war nur Anfängerglück!', '', { sight: 0 }),
  tr('rival_c', 'Rivale', '{RIVAL}', 'rival', 'tr_rival', [['glutwelp', 5]], 150, '', 'Was?! Das war nur Anfängerglück!', '', { sight: 0 }),
  tr('timo', 'Jungspund', 'Timo', 'boy', 'tr_boy', [['nagri', 3], ['piepsel', 4]], 80, 'Hey! Du hast ja ein Monster dabei! Dann lass uns kämpfen!', 'Ui, du bist echt gut!', 'Ich übe im hohen Gras weiter. Da wimmelt es von Monstern!'),
  tr('lena', 'Göre', 'Lena', 'girl', 'tr_girl', [['krabbli', 5], ['nagri', 5]], 110, 'Meine Lieblinge und ich sind unschlagbar!', 'Menno! Meine armen Lieblinge...', 'Im Heilzentrum von Bellstadt werden Monster kostenlos gepflegt.'),
  tr('karl', 'Gräber', 'Karl', 'digger', 'tr_digger', [['buddler', 8], ['kiesling', 8]], 240, 'Halt! Zu Wanda kommst du nur über mich!', 'Verschüttet...', 'Boden-Monster mögen kein Wasser und keine Pflanzen. Aber sag das nicht weiter!', { sight: 4 }),
  tr('mona', 'Gräberin', 'Mona', 'digger', 'tr_digger', [['kiesling', 9], ['buddler', 9]], 270, 'Ich grabe dir eine Grube, aus der du nicht mehr herauskommst!', 'Selbst hineingefallen...', 'Wanda ist die stärkste Buddlerin von ganz Bellstadt.', { sight: 4 }),
  tr('wanda', 'Leiterin', 'Wanda', 'leader', 'tr_leader', [['buddler', 10], ['kiesling', 10], ['grabator', 12]], 1200, 'Ich bin Wanda, die Leiterin der Arena von Bellstadt!\n\nMeine Monster graben sich durch jeden Widerstand. Zeig mir, wie fest du deine Leine im Griff hast!', 'Stark! Du und deine Monster seid ein eingespieltes Team.', 'Mit der Buddelmedaille lässt dich der Wächter am Osttor passieren. Viel Glück auf dem Knochenweg!', { sight: 0, items: [{ item: 'trank', n: 1 }] }),
  tr('otto', 'Gräber', 'Otto', 'digger', 'tr_digger', [['kiesling', 10], ['nagrotz', 11]], 330, 'Auf dem Knochenweg gilt: Wer mich sieht, muss kämpfen!', 'Du hast mich untergraben!', 'Weiter östlich wird noch gebaut. Schade eigentlich.', { sight: 4 }),
  tr('mia', 'Göre', 'Mia', 'girl', 'tr_girl', [['piepsel', 10], ['blitzel', 11]], 300, 'Mein Blitzel ist das schnellste Monster weit und breit!', 'So schnell verloren...', 'Blitzel sind selten. Im Gras von Route 1 habe ich meins gefunden.', { sight: 3 }),
  tr('rival2_a', 'Rivale', '{RIVAL}', 'rival', 'tr_rival', [['piepsel', 12], ['nagrotz', 13], ['quappel', 14]], 700, '', 'Schon wieder verloren?! Na warte!', '', { sight: 0 }),
  tr('rival2_b', 'Rivale', '{RIVAL}', 'rival', 'tr_rival', [['piepsel', 12], ['nagrotz', 13], ['sprossel', 14]], 700, '', 'Schon wieder verloren?! Na warte!', '', { sight: 0 }),
  tr('rival2_c', 'Rivale', '{RIVAL}', 'rival', 'tr_rival', [['piepsel', 12], ['nagrotz', 13], ['glutwelp', 14]], 700, '', 'Schon wieder verloren?! Na warte!', '', { sight: 0 })
];

const badge = [{ k: 'hasBadge', gym: 'gym1' }];
const shops = [
  {
    id: 'shop_bellstadt', name: 'Leinenladen Bellstadt', stock: [
      { item: 'leine' }, { item: 'trank' }, { item: 'gegengift' }, { item: 'hundepfeife' }, { item: 'stadtplan' },
      { item: 'starkleine', cond: badge }, { item: 'supertrank', cond: badge }, { item: 'allheiler', cond: badge }, { item: 'beleber', cond: badge },
      { item: 'profileine', cond: badge }, { item: 'meisterleine', cond: badge }
    ]
  }
];

const gyms = [
  {
    id: 'gym1', name: 'Arena von Bellstadt', map: 'arena', leader: 'wanda', trainers: ['karl', 'mona'],
    badge: { name: 'Buddelmedaille', sprite: 'badge_buddel' },
    entryCond: [{ k: 'hasParty' }], entryDenied: 'Ohne ein eigenes Monster hast du in der Arena nichts verloren!',
    needTrainers: true, leaderDenied: 'Wanda: Langsam! Beweise dich zuerst gegen meine beiden Gräber.',
    rewards: [{ k: 'giveItem', item: 'profileine', n: 2 }],
    winText: 'Wanda: Die Buddelmedaille gehört dir! Im Leinenladen gibt es jetzt neue Ware für dich, und der Weg nach Osten steht dir offen.'
  }
];

const quests = [
  { id: 'glocke', name: 'Omas Glöckchen', desc: 'Suche das Glöckchen auf Route 1 und bring es Oma Hilde.', rewards: [{ k: 'giveItem', item: 'starkleine', n: 3 }] }
];

const meta = {
  id: 'leinenmeister', title: 'Leinenmeister', author: '', revision: 1, savedAt: 0,
  startMap: 'zimmer', startX: 3, startY: 4, startDir: 'down', startMoney: 3000, playerCharset: 'hero',
  defaultName: 'LEO', defaultRival: 'RICO', dexFlag: 'has_dex', whiteoutLoss: 0.25, titleMonster: 'glutwelp',
  intro: 'Hallo! Willkommen in der Welt der Monster!\n\nIch bin Professor Leinweber. Man nennt mich den Leinen-Professor.\n\nÜberall in unserer Welt leben Monster. Wir fangen sie nicht ein – wir leinen sie an! Mit einer guten Hundeleine und viel Vertrauen werden sie zu treuen Gefährten.',
  outro: '{PLAYER}! Nimm die Leine fest in die Hand – dein grosses Abenteuer beginnt!',
  songs: { title: 'title', wild: 'kampf_wild', trainer: 'kampf_trainer', leader: 'kampf_leiter', victory: 'sieg', evolution: 'evolution' },
  testTeam: [{ species: 'glutwelp', level: 12 }, { species: 'quappel', level: 10 }]
};

module.exports = { types, typeChart, moves, monsters, items, trainers, shops, gyms, quests, meta };
