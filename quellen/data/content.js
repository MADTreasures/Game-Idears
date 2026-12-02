// Spielinhalte des Grundspiels (ohne Karten): Typen, Attacken, Monster, Items, Trainer, Shops, Arenen, Quests.
'use strict';

// idle = Leerlauf-Bewegung der Monster dieses Typs im Kampf, fx = kleine Dauer-Effekte (beides rein dekorativ).
const types = [
  { id: 'normal', name: 'Normal' }, { id: 'feuer', name: 'Feuer', immune: ['burn'], thaws: true, fx: 'ember' }, { id: 'wasser', name: 'Wasser', fx: 'drip' },
  { id: 'pflanze', name: 'Pflanze', fx: 'leaf' }, { id: 'elektro', name: 'Elektro', fx: 'spark' }, { id: 'gestein', name: 'Gestein' }, { id: 'boden', name: 'Boden', fx: 'dust' },
  { id: 'flug', name: 'Flug', idle: 'hover' }, { id: 'gift', name: 'Gift', immune: ['poison'], fx: 'bubble' }, { id: 'eis', name: 'Eis', immune: ['freeze'], fx: 'flake' },
  { id: 'geist', name: 'Geist', immune: ['fear'], idle: 'hover', fx: 'wisp' }, { id: 'psycho', name: 'Psycho', idle: 'wobble' }, { id: 'kampf', name: 'Kampf', idle: 'hop' }, { id: 'kaefer', name: 'Käfer', idle: 'wobble' }, { id: 'drache', name: 'Drache' },
  { id: 'plastik', name: 'Plastik', immune: ['poison'], idle: 'wobble', hitStatus: [{ type: 'feuer', status: 'burn' }, { type: 'wasser', status: 'micro' }] }, { id: 'kaese', name: 'Käse', fx: 'smell' }, { id: 'buero', name: 'Büro', immune: ['sleep'], fx: 'paper' }, { id: 'glitzer', name: 'Glitzer', immune: ['blind'], fx: 'twinkle' },
  { id: 'stahl', name: 'Stahl', immune: ['poison'] }
];

// Typentabelle: [Angreifer, sehr effektiv gegen, nicht sehr effektiv gegen, wirkungslos gegen]
// Die vier Spass-Typen: PLASTIK (verrottet nie, schmilzt aber und wird von Steinen und Fäusten zerdrückt), KÄSE (stinkt Geister weg, schmilzt, wird von Käfern gefressen),
// BÜRO (Formulare bremsen Kämpfer und Drachen, Papier brennt und weicht auf, glaubt nicht an Geister), GLITZER (blendet, wird im Dreck stumpf).
const chartSrc = [
  ['normal', '', 'gestein stahl', 'geist'],
  ['feuer', 'pflanze eis kaefer plastik kaese buero stahl', 'feuer wasser gestein drache', ''],
  ['wasser', 'feuer gestein boden buero', 'wasser pflanze drache', ''],
  ['pflanze', 'wasser gestein boden', 'feuer pflanze gift flug kaefer drache plastik stahl', ''],
  ['elektro', 'wasser flug', 'elektro pflanze drache plastik', 'boden'],
  ['gestein', 'feuer eis flug kaefer plastik', 'kampf boden stahl', ''],
  ['boden', 'feuer elektro gift gestein glitzer stahl', 'pflanze kaefer', 'flug'],
  ['flug', 'pflanze kampf kaefer buero', 'elektro gestein stahl', ''],
  ['gift', 'pflanze kaese', 'gift boden gestein geist plastik', 'stahl'],
  ['eis', 'pflanze boden flug drache', 'feuer wasser eis stahl', ''],
  ['geist', 'geist psycho', '', 'normal buero'],
  ['psycho', 'kampf gift', 'psycho buero stahl', ''],
  ['kampf', 'normal gestein eis plastik stahl', 'flug gift psycho kaefer', 'geist'],
  ['kaefer', 'pflanze psycho kaese buero', 'feuer kampf flug geist stahl', ''],
  ['drache', 'drache', 'glitzer stahl', ''],
  ['plastik', 'wasser pflanze flug', 'feuer gestein plastik gift stahl', ''],
  ['kaese', 'geist kampf', 'feuer kaefer kaese gift stahl', ''],
  ['buero', 'kampf drache psycho', 'feuer wasser buero plastik', ''],
  ['glitzer', 'geist drache psycho', 'boden gestein glitzer plastik stahl', ''],
  ['stahl', 'gestein eis glitzer plastik', 'feuer wasser elektro stahl', '']       // Stahl (Metall) zerschneidet und zerdrückt Plastik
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
  mv('handkante', 'Handkante', 'kampf', 'phys', 50, 100, 25, 'punch', 'punch', 'Ein präziser Schlag. Trifft oft besonders empfindlich.', [{ k: 'crit' }]),
  // --- stärkere Attacken für spätere Gebiete ---
  mv('glutregen', 'Glutregen', 'feuer', 'spec', 85, 90, 10, 'fire', 'fire', 'Glühende Funken regnen herab. Kann verbrennen.', [{ k: 'status', status: 'burn', chance: 20 }]),
  mv('flutwelle', 'Flutwelle', 'wasser', 'spec', 85, 90, 10, 'water', 'water', 'Eine mächtige Welle rollt über den Gegner.'),
  mv('bluetensturm', 'Blütensturm', 'pflanze', 'spec', 85, 90, 10, 'leaf', 'leaf', 'Ein Wirbel aus Blüten. Senkt manchmal die Genauigkeit.', [{ k: 'stat', stat: 'acc', stages: -1, chance: 20 }]),
  mv('donnerkeil', 'Donnerkeil', 'elektro', 'spec', 85, 90, 10, 'spark', 'spark', 'Ein gewaltiger Blitz. Kann paralysieren.', [{ k: 'status', status: 'para', chance: 20 }]),
  mv('felslawine', 'Felslawine', 'gestein', 'phys', 75, 90, 10, 'rock', 'rock', 'Felsbrocken prasseln herab. Der Gegner schreckt manchmal zurück.', [{ k: 'flinch', chance: 20 }]),
  mv('abgrund', 'Abgrund', 'boden', 'phys', 85, 90, 10, 'hole', 'rock', 'Der Boden tut sich unter dem Gegner auf.'),
  mv('sturzflug', 'Sturzflug', 'flug', 'phys', 80, 95, 10, 'wind', 'wind', 'Stürzt sich aus grosser Höhe herab. Der Anwender verletzt sich etwas.', [{ k: 'recoil', pct: 20 }]),
  mv('hornstoss', 'Hornstoss', 'kaefer', 'phys', 65, 100, 20, 'punch', 'bug', 'Ein wuchtiger Stoss mit dem Horn.'),
  mv('schlammwurf', 'Schlammwurf', 'gift', 'spec', 60, 100, 20, 'poison', 'poison', 'Wirft stinkenden Schlamm. Vergiftet häufig.', [{ k: 'status', status: 'poison', chance: 30 }]),
  mv('guesellawine', 'Güsellawine', 'gift', 'phys', 80, 90, 10, 'rock', 'poison', 'Eine Lawine aus Abfall. Kann vergiften.', [{ k: 'status', status: 'poison', chance: 20 }]),
  mv('eiszapfen', 'Eiszapfen', 'eis', 'phys', 45, 100, 25, 'ice', 'ice', 'Schleudert spitze Eiszapfen.'),
  mv('frostbiss', 'Frostbiss', 'eis', 'phys', 65, 95, 15, 'ice', 'bite', 'Ein eiskalter Biss. Kann den Gegner einfrieren.', [{ k: 'status', status: 'freeze', chance: 10 }]),
  mv('spukball', 'Spukball', 'geist', 'spec', 65, 100, 15, 'ghost', 'ghost', 'Eine Kugel aus Schatten. Senkt manchmal den Spezialwert.', [{ k: 'stat', stat: 'spc', stages: -1, chance: 20 }]),
  mv('verschlinger', 'Verschlinger', 'geist', 'phys', 70, 100, 15, 'hole', 'ghost', 'Verschlingt Lebenskraft und heilt den Anwender.', [{ k: 'drain', pct: 50 }]),
  mv('gedankenstoss', 'Gedankenhieb', 'psycho', 'spec', 50, 100, 25, 'psy', 'psy', 'Ein Stoss aus purer Gedankenkraft.'),
  mv('hirnwelle', 'Hirnwelle', 'psycho', 'spec', 75, 100, 10, 'psy', 'psy', 'Verwirrende Gedankenwellen. Kann den Gegner verwirren.', [{ k: 'confuse', chance: 20 }]),
  mv('scherenhieb', 'Scherenhieb', 'kampf', 'phys', 60, 100, 20, 'slash', 'punch', 'Zwickt kräftig zu. Trifft oft besonders empfindlich.', [{ k: 'crit' }]),
  mv('superkante', 'Superkante', 'kampf', 'phys', 85, 95, 10, 'claw', 'punch', 'Die Schere schnappt zu und schlägt. Trifft oft empfindlich.', [{ k: 'crit' }]),
  // Die drei Künste des Goldbands (nur RAMBOSS, über den Lehr-Gegenstand "goldband")
  mv('bollwerk', 'Bollwerk', 'stahl', 'status', 0, 0, 10, 'buff', 'stat_up', 'Wird zum Bollwerk. Die Verteidigung steigt gewaltig.', [{ k: 'stat', stat: 'def', stages: 3, target: 'self' }], { target: 'self' }),
  mv('kriegsschrei', 'Kriegsschrei', 'kampf', 'status', 0, 100, 5, 'wind', 'rock', 'Der Gegner erzittert und kann drei Runden nicht angreifen.', [{ k: 'status', status: 'shake' }]),
  mv('endschlag', 'Endschlag', 'kampf', 'phys', 250, 100, 1, 'punch', 'rock', 'Besiegt jeden Gegner mit einem Schlag. Gelingt nur einmal!', [{ k: 'ohko' }]),
  // --- Version 1.3: Attacken der neuen Animoras (Schnipp, Kneifzange, Schleifen und Haarschnitt gehören dem Scheren-Animora Schnippi) ---
  mv('schnipp', 'Schnipp', 'stahl', 'phys', 40, 100, 30, 'slash', 'hit', 'Ein schneller, frecher Schnitt.'),
  mv('kneifzange', 'Kneifzange', 'stahl', 'phys', 70, 95, 15, 'slash', 'punch', 'Packt fest zu. Der Gegner schreckt manchmal zurück.', [{ k: 'flinch', chance: 20 }]),
  mv('schleifen', 'Schleifen', 'stahl', 'status', 0, 0, 20, 'buff', 'stat_up', 'Schärft die Klingen. Der Angriff steigt stark.', [{ k: 'stat', stat: 'atk', stages: 2, target: 'self' }], { target: 'self' }),
  mv('haarschnitt', 'Haarschnitt', 'stahl', 'status', 0, 90, 15, 'slash', 'stat_down', 'Eine peinliche Frisur. Die Verteidigung des Gegners sinkt stark.', [{ k: 'stat', stat: 'def', stages: -2 }]),
  mv('tintenstrahl', 'Tintenstrahl', 'gift', 'spec', 60, 100, 20, 'goo', 'poison', 'Ein Strahl Tinte ins Gesicht. Kann blenden.', [{ k: 'status', status: 'blind', chance: 30 }]),
  mv('ballonknall', 'Ballonknall', 'plastik', 'spec', 75, 100, 15, 'bag', 'hit', 'PENG! Der Gegner schreckt manchmal zurück.', [{ k: 'flinch', chance: 20 }]),
  mv('magnetzug', 'Magnetzug', 'stahl', 'spec', 65, 100, 20, 'spark', 'spark', 'Zieht den Gegner an. Bremst ihn manchmal.', [{ k: 'stat', stat: 'spd', stages: -1, chance: 30 }]),
  mv('baerenhug', 'Bärenhug', 'normal', 'phys', 85, 100, 10, 'punch', 'punch', 'Eine Umarmung, die Kraft kostet – den Gegner.', [{ k: 'drain', pct: 30 }]),
  mv('nudelholz', 'Nudelholz', 'kampf', 'phys', 95, 95, 10, 'punch', 'hit_super', 'Wer nicht hören will ... Der Gegner schreckt oft zurück.', [{ k: 'flinch', chance: 30 }]),
  mv('standpauke', 'Standpauke', 'normal', 'status', 0, 100, 10, 'wind', 'rock', 'Eine Predigt, die sitzt. Der Gegner bekommt Angst.', [{ k: 'status', status: 'fear' }]),
  mv('kniestoss', 'Kniestoss', 'kampf', 'phys', 75, 95, 15, 'punch', 'punch', 'Ein harter Stoss mit voller Wucht.'),
  mv('drachenklaue', 'Drachenklaue', 'drache', 'phys', 75, 100, 15, 'slash', 'hit', 'Reisst mit mächtigen Klauen.'),
  // --- Plastik ---
  mv('knisterhieb', 'Knisterhieb', 'plastik', 'phys', 40, 100, 30, 'bag', 'wind', 'Ein raschelnder Schlag mit knisternder Folie.'),
  mv('tuetenwurf', 'Tütenwurf', 'plastik', 'spec', 55, 95, 20, 'bag', 'wind', 'Stülpt dem Gegner eine Tüte über. Bremst ihn manchmal.', [{ k: 'stat', stat: 'spd', stages: -1, chance: 30 }]),
  mv('mikroplastik', 'Mikroplastik', 'plastik', 'spec', 70, 100, 15, 'dust', 'poison', 'Winzige Teilchen dringen überall ein. Kann vergiften.', [{ k: 'status', status: 'poison', chance: 20 }]),
  mv('folienwand', 'Folienwand', 'plastik', 'status', 0, 0, 20, 'buff', 'stat_up', 'Wickelt sich in Folie und erhöht die Verteidigung stark.', [{ k: 'stat', stat: 'def', stages: 2, target: 'self' }], { target: 'self' }),
  // --- Käse ---
  mv('kaesewurf', 'Käsewurf', 'kaese', 'phys', 45, 100, 25, 'goo', 'hit', 'Wirft einen harten Käselaib.'),
  mv('stinkwolke', 'Stinkwolke', 'kaese', 'spec', 50, 100, 20, 'poison', 'wind', 'Unerträglicher Käseduft. Der Gegner schreckt oft zurück.', [{ k: 'flinch', chance: 30 }]),
  mv('loecherblick', 'Löcherblick', 'kaese', 'status', 0, 100, 20, 'status', 'stat_down', 'Starrt Löcher in die Deckung. Senkt die Verteidigung stark.', [{ k: 'stat', stat: 'def', stages: -2 }]),
  mv('fonduebad', 'Fonduebad', 'kaese', 'spec', 75, 95, 10, 'goo', 'fire', 'Übergiesst den Gegner mit heissem Käse. Kann verbrennen.', [{ k: 'status', status: 'burn', chance: 20 }]),
  // --- Büro ---
  mv('stempelhieb', 'Stempelhieb', 'buero', 'phys', 50, 100, 25, 'punch', 'punch', 'ABGELEHNT! Ein Stempel mit voller Wucht.'),
  mv('formular', 'Formular A38', 'buero', 'status', 0, 75, 15, 'paper', 'sleep', 'So langweilig, dass der Gegner darüber einschläft.', [{ k: 'status', status: 'sleep' }]),
  mv('ueberstunde', 'Überstunde', 'buero', 'status', 0, 0, 15, 'buff', 'stat_up', 'Arbeitet verbissen weiter. Angriff und Initiative steigen.', [{ k: 'stat', stat: 'atk', stages: 1, target: 'self' }, { k: 'stat', stat: 'spd', stages: 1, target: 'self' }], { target: 'self' }),
  mv('aktenflut', 'Aktenflut', 'buero', 'spec', 70, 95, 15, 'paper', 'wind', 'Begräbt den Gegner unter Akten. Bremst ihn manchmal.', [{ k: 'stat', stat: 'spd', stages: -1, chance: 20 }]),
  // --- Glitzer ---
  mv('funkelstrahl', 'Funkelstrahl', 'glitzer', 'spec', 45, 100, 25, 'glitter', 'psy', 'Ein glitzernder Strahl. Blendet den Gegner manchmal.', [{ k: 'stat', stat: 'acc', stages: -1, chance: 10 }]),
  mv('konfetti', 'Konfetti', 'glitzer', 'phys', 60, 100, 20, 'glitter', 'wind', 'Eine Ladung Konfetti mitten ins Gesicht.'),
  mv('glanzpolitur', 'Glanzpolitur', 'glitzer', 'status', 0, 0, 20, 'buff', 'stat_up', 'Poliert sich auf Hochglanz. Der Spezialwert steigt stark.', [{ k: 'stat', stat: 'spc', stages: 2, target: 'self' }], { target: 'self' }),
  mv('discokugel', 'Discokugel', 'glitzer', 'spec', 75, 100, 10, 'glitter', 'spark', 'Tausend Lichtpunkte wirbeln. Kann den Gegner verwirren.', [{ k: 'confuse', chance: 20 }]),
  // --- Stahl (und die Attacken des legendären RAMBOSS) ---
  mv('eisenfaust', 'Eisenfaust', 'stahl', 'phys', 70, 100, 15, 'punch', 'punch', 'Ein Hieb mit der stählernen Faust.'),
  mv('klingenhieb', 'Klingenhieb', 'stahl', 'phys', 90, 90, 10, 'slash', 'hit', 'Die Klinge am Schweif saust herab. Trifft oft besonders empfindlich.', [{ k: 'crit' }]),
  mv('stahlhaut', 'Stahlhaut', 'stahl', 'status', 0, 0, 15, 'buff', 'stat_up', 'Härtet die Panzerplatten. Die Verteidigung steigt stark.', [{ k: 'stat', stat: 'def', stages: 2, target: 'self' }], { target: 'self' }),
  mv('stirnband', 'Stirnband', 'kampf', 'status', 0, 0, 15, 'buff', 'stat_up', 'Zieht das rote Stirnband fester. Der Angriff steigt stark.', [{ k: 'stat', stat: 'atk', stages: 2, target: 'self' }], { target: 'self' }),
  mv('urgewalt', 'Urgewalt', 'kampf', 'phys', 100, 85, 5, 'punch', 'punch', 'Entfesselte Kraft. Der Anwender verletzt sich selbst.', [{ k: 'recoil', pct: 25 }]),
  // --- Version 1.2: Attacken der neuen Monster und Endstufen ---
  mv('lavaflut', 'Lavaflut', 'feuer', 'spec', 95, 85, 5, 'fire', 'fire', 'Glühende Lava ergiesst sich über den Gegner. Verbrennt häufig.', [{ k: 'status', status: 'burn', chance: 30 }]),
  mv('sturzflut', 'Sturzflut', 'wasser', 'spec', 95, 85, 5, 'water', 'water', 'Eine gewaltige Wasserwand reisst alles mit.'),
  mv('wurzelschlag', 'Wurzelschlag', 'pflanze', 'phys', 90, 90, 10, 'leaf', 'rock', 'Mächtige Wurzeln brechen aus dem Boden.'),
  mv('eissturm', 'Eissturm', 'eis', 'spec', 85, 90, 10, 'ice', 'ice', 'Ein Sturm aus Eiskristallen. Kann einfrieren.', [{ k: 'status', status: 'freeze', chance: 10 }]),
  mv('lakenwurf', 'Lakenwurf', 'geist', 'phys', 55, 100, 20, 'ghost', 'wind', 'Wirft ein Laken über den Gegner. Er sieht manchmal schlechter.', [{ k: 'stat', stat: 'acc', stages: -1, chance: 20 }]),
  mv('gruselschrei', 'Gruselschrei', 'geist', 'spec', 80, 100, 10, 'ghost', 'ghost', 'Ein markerschütternder Schrei. Der Gegner schreckt manchmal zurück.', [{ k: 'flinch', chance: 20 }]),
  mv('schlaflied', 'Schlaflied', 'psycho', 'status', 0, 70, 15, 'sleep', 'sleep', 'Ein leises Lied wiegt den Gegner in den Schlaf.', [{ k: 'status', status: 'sleep' }]),
  mv('geistesblitz', 'Geistesblitz', 'psycho', 'spec', 90, 100, 10, 'psy', 'spark', 'Eine plötzliche, geniale Idee trifft den Gegner mit voller Wucht.'),
  mv('albdruck', 'Albdruck', 'psycho', 'spec', 85, 90, 10, 'psy', 'ghost', 'Ein böser Traum legt sich auf den Gegner. Er schläft manchmal ein.', [{ k: 'status', status: 'sleep', chance: 10 }]),
  mv('wuergegriff', 'Würgegriff', 'normal', 'phys', 70, 100, 15, 'bite', 'hit', 'Umschlingt den Gegner und drückt zu. Bremst ihn manchmal.', [{ k: 'stat', stat: 'spd', stages: -1, chance: 30 }]),
  mv('drachensturm', 'Drachensturm', 'drache', 'spec', 95, 90, 5, 'wind', 'fire', 'Flügelschläge entfachen einen tosenden Sturm.'),
  mv('schraubhieb', 'Schraubhieb', 'stahl', 'phys', 50, 100, 25, 'punch', 'hit', 'Dreht sich blitzschnell in den Gegner hinein.'),
  mv('bohrstoss', 'Bohrstoss', 'stahl', 'phys', 80, 95, 10, 'slash', 'rock', 'Ein rotierender Stoss. Trifft oft besonders empfindlich.', [{ k: 'crit' }]),
  mv('sporenwolke', 'Sporenwolke', 'pflanze', 'status', 0, 85, 20, 'poison', 'poison', 'Giftige Sporen vergiften den Gegner.', [{ k: 'status', status: 'poison' }]),
  mv('pilzhieb', 'Pilzhieb', 'pflanze', 'phys', 60, 100, 20, 'punch', 'leaf', 'Ein Hieb mit dem schweren Pilzhut.'),
  // --- Version 1.2: kreative Attacken je Typ (viele mit den neuen Zuständen GEBLENDET und ANGST) ---
  mv('gebell', 'Gebell', 'normal', 'status', 0, 85, 20, 'status', 'stat_down', 'Lautes Gebell jagt dem Gegner Angst ein.', [{ k: 'status', status: 'fear' }]),
  mv('leinenhieb', 'Leinenhieb', 'normal', 'phys', 65, 100, 20, 'slash', 'hit', 'Ein Peitschenhieb mit der eigenen Leine.'),
  mv('apportieren', 'Apportieren', 'normal', 'phys', 80, 100, 10, 'punch', 'hit', 'Holt das Stöckchen. Und den Gegner gleich mit.'),
  mv('funkentanz', 'Funkentanz', 'feuer', 'status', 0, 0, 15, 'buff', 'stat_up', 'Tanzt im Funkenregen. Angriff und Initiative steigen.', [{ k: 'stat', stat: 'atk', stages: 1, target: 'self' }, { k: 'stat', stat: 'spd', stages: 1, target: 'self' }], { target: 'self' }),
  mv('grillparty', 'Grillparty', 'feuer', 'spec', 75, 100, 15, 'fire', 'fire', 'Der Gegner landet auf dem Rost. Kann verbrennen.', [{ k: 'status', status: 'burn', chance: 15 }]),
  mv('regenguss', 'Regenguss', 'wasser', 'spec', 55, 100, 20, 'water', 'water', 'Ein Platzregen. Der Gegner sieht kaum noch etwas.', [{ k: 'status', status: 'blind', chance: 25 }]),
  mv('wasserbombe', 'Wasserbombe', 'wasser', 'phys', 75, 95, 15, 'water', 'water', 'Eine pralle Wasserbombe platzt am Gegner.'),
  mv('heuschnupfen', 'Heuschnupfen', 'pflanze', 'status', 0, 90, 15, 'leaf', 'leaf', 'Pollen bringen den Gegner zum Niesen. Er ist geblendet.', [{ k: 'status', status: 'blind' }]),
  mv('klettenwurf', 'Klettenwurf', 'pflanze', 'phys', 50, 100, 20, 'leaf', 'leaf', 'Kletten bleiben am Gegner hängen und bremsen ihn.', [{ k: 'stat', stat: 'spd', stages: -1 }]),
  mv('stroboskop', 'Stroboskop', 'elektro', 'status', 0, 85, 15, 'spark', 'spark', 'Grelle Blitze blenden den Gegner.', [{ k: 'status', status: 'blind' }]),
  mv('kurzschluss', 'Kurzschluss', 'elektro', 'spec', 100, 80, 5, 'spark', 'spark', 'Entlädt alles auf einmal. Der Anwender verletzt sich selbst.', [{ k: 'recoil', pct: 20 }]),
  mv('steinschlag', 'Steinschlag', 'gestein', 'phys', 60, 95, 20, 'rock', 'rock', 'Lose Steine prasseln herab.'),
  mv('felsrolle', 'Felsrolle', 'gestein', 'phys', 90, 85, 10, 'rock', 'rock', 'Rollt als Felskugel in den Gegner. Tut selbst auch weh.', [{ k: 'recoil', pct: 20 }]),
  mv('fallgrube', 'Fallgrube', 'boden', 'phys', 60, 100, 15, 'hole', 'rock', 'Der Gegner plumpst in eine Grube. Bremst ihn manchmal.', [{ k: 'stat', stat: 'spd', stages: -1, chance: 30 }]),
  mv('schlammbad', 'Schlammbad', 'boden', 'status', 0, 0, 10, 'heal', 'heal_tick', 'Ein wohliges Schlammbad. Stellt die Hälfte der LP wieder her.', [{ k: 'heal', pct: 50 }], { target: 'self' }),
  mv('klecksbombe', 'Klecksbombe', 'flug', 'phys', 50, 100, 20, 'wind', 'hit', 'Ein Klecks von oben, mitten ins Gesicht. Kann blenden.', [{ k: 'status', status: 'blind', chance: 30 }]),
  mv('federsturm', 'Federsturm', 'flug', 'spec', 70, 100, 15, 'wind', 'wind', 'Ein Wirbel aus Federn. Senkt manchmal die Genauigkeit.', [{ k: 'stat', stat: 'acc', stages: -1, chance: 20 }]),
  mv('stinksocke', 'Stinksocke', 'gift', 'spec', 65, 100, 15, 'poison', 'poison', 'Riecht wie eine Woche Turnschuh. Der Gegner schreckt oft zurück.', [{ k: 'flinch', chance: 20 }]),
  mv('schneeball', 'Schneeball', 'eis', 'phys', 50, 100, 25, 'ice', 'hit', 'Ein harter Schneeball.'),
  mv('gefrierbrand', 'Gefrierbrand', 'eis', 'spec', 70, 95, 15, 'ice', 'burn', 'So kalt, dass es brennt. Verbrennt manchmal.', [{ k: 'status', status: 'burn', chance: 20 }]),
  mv('buh', 'Buh!', 'geist', 'status', 0, 90, 20, 'ghost', 'ghost', 'Erschreckt den Gegner. Er bekommt Angst.', [{ k: 'status', status: 'fear' }]),
  mv('kettenrassel', 'Kettenrassel', 'geist', 'spec', 60, 100, 20, 'ghost', 'ghost', 'Unheimliches Rasseln. Macht dem Gegner manchmal Angst.', [{ k: 'status', status: 'fear', chance: 20 }]),
  mv('kopfkino', 'Kopfkino', 'psycho', 'spec', 70, 100, 15, 'psy', 'psy', 'Lässt den Gegner Unsinn sehen. Kann verwirren.', [{ k: 'confuse', chance: 20 }]),
  mv('pendelblick', 'Pendelblick', 'psycho', 'status', 0, 65, 15, 'sleep', 'sleep', 'Du wirst gaaanz müde ... Der Gegner schläft ein.', [{ k: 'status', status: 'sleep' }]),
  mv('schwitzgriff', 'Schwitzgriff', 'kampf', 'phys', 65, 100, 20, 'punch', 'punch', 'Nimmt den Gegner in den Schwitzkasten. Bremst ihn manchmal.', [{ k: 'stat', stat: 'spd', stages: -1, chance: 30 }]),
  mv('luftboxen', 'Luftboxen', 'kampf', 'status', 0, 0, 15, 'buff', 'stat_up', 'Wärmt sich auf. Angriff und Initiative steigen.', [{ k: 'stat', stat: 'atk', stages: 1, target: 'self' }, { k: 'stat', stat: 'spd', stages: 1, target: 'self' }], { target: 'self' }),
  mv('summton', 'Summton', 'kaefer', 'status', 0, 85, 15, 'bug', 'bug', 'Ein nerviges Summen verwirrt den Gegner.', [{ k: 'confuse' }]),
  mv('ameisenheer', 'Ameisenheer', 'kaefer', 'phys', 75, 100, 15, 'bug', 'bug', 'Tausend kleine Füsse überrennen den Gegner.'),
  mv('hortgier', 'Hortgier', 'drache', 'status', 0, 0, 10, 'buff', 'stat_up', 'Denkt an seinen Schatz. Der Angriff steigt stark.', [{ k: 'stat', stat: 'atk', stages: 2, target: 'self' }], { target: 'self' }),
  mv('luftpolster', 'Luftpolster', 'plastik', 'status', 0, 0, 10, 'heal', 'heal_tick', 'Plopp, plopp, plopp. Das beruhigt und heilt 40 % der LP.', [{ k: 'heal', pct: 40 }], { target: 'self' }),
  mv('plastikregen', 'Plastikregen', 'plastik', 'spec', 80, 95, 10, 'bag', 'wind', 'Tüten, Becher und Deckel hageln auf den Gegner.'),
  mv('raclette', 'Raclette', 'kaese', 'phys', 80, 95, 10, 'goo', 'fire', 'Streicht heissen Käse über den Gegner. Kann verbrennen.', [{ k: 'status', status: 'burn', chance: 20 }]),
  mv('kaesefuesse', 'Käsefüsse', 'kaese', 'status', 0, 90, 15, 'poison', 'wind', 'Zieht die Schuhe aus. Der Gegner bekommt es mit der Angst zu tun.', [{ k: 'status', status: 'fear' }]),
  mv('mahnung', 'Mahnung', 'buero', 'status', 0, 90, 15, 'paper', 'stat_down', 'Die dritte Mahnung! Der Gegner bekommt Angst.', [{ k: 'status', status: 'fear' }]),
  mv('locherhieb', 'Locherhieb', 'buero', 'phys', 65, 100, 20, 'punch', 'hit', 'Stanzt zwei saubere Löcher. Trifft oft besonders empfindlich.', [{ k: 'crit' }]),
  mv('tackersalve', 'Tackersalve', 'buero', 'phys', 80, 90, 10, 'slash', 'hit', 'Klack, klack, klack! Eine Salve Heftklammern.'),
  mv('blendwerk', 'Blendwerk', 'glitzer', 'status', 0, 90, 15, 'glitter', 'psy', 'Gleissendes Funkeln blendet den Gegner.', [{ k: 'status', status: 'blind' }]),
  mv('glitzerbombe', 'Glitzerbombe', 'glitzer', 'spec', 85, 90, 10, 'glitter', 'spark', 'Glitzer überall. Kann den Gegner blenden.', [{ k: 'status', status: 'blind', chance: 20 }]),
  mv('nietenhagel', 'Nietenhagel', 'stahl', 'phys', 65, 95, 15, 'rock', 'hit', 'Ein Hagel aus Nieten und Muttern.'),
  // Version 1.4: Signatur-Attacke von DONRATH (eigene Animation "crown": Blitzkrone über dem Gegner, drei Einschläge)
  mv('kronenblitz', 'Kronenblitz', 'elektro', 'spec', 110, 90, 5, 'crown', 'spark', 'Die Blitzkrone entlädt sich über dem Gegner. Kann paralysieren.', [{ k: 'status', status: 'para', chance: 30 }])
];

const ls = s => s.trim().split(/\s+/).map(p => { const [l, m] = p.split(':'); return { level: +l, move: m }; });
// extra: weitere Felder, z.B. { fx: 'flies', burst: 'gueselmob', idle: 'none', growth: 'slow', atk: true (eigene Angriffsbilder) }
const mon = (no, id, name, kind, types, base, catchRate, expYield, learn, evo, desc, extra) => {
  const m = {
    id, no, name, kind, types, base: { hp: base[0], atk: base[1], def: base[2], spc: base[3], spd: base[4] }, catchRate, expYield, growth: 'medium',
    learnset: ls(learn), evolutions: evo ? [{ to: evo[0], kind: 'level', level: evo[1] }] : [],
    sprites: { front: 'mon_' + id + '_front', back: 'mon_' + id + '_back', icon: 'mon_' + id + '_icon' }, desc
  };
  const x = Object.assign({}, extra || {});
  if (x.atk) { m.sprites.frontAtk = 'mon_' + id + '_front_atk'; m.sprites.backAtk = 'mon_' + id + '_back_atk'; delete x.atk; }
  return Object.assign(m, x);
};
const monsters = [
  mon(1, 'glutwelp', 'Glutwelp', 'Glutwelpe', ['feuer'], [39, 52, 43, 55, 65], 45, 64, '1:rempler 1:knurrer 6:zuendler 10:blitzstart 14:zubeisser 19:flammenbiss 25:kampfschrei 31:wuchtstoss 37:glutregen', ['lohwolf', 16], 'Seine Schweifspitze glimmt, wenn es sich freut. Zieht beim Spazieren kräftig an der Leine.'),
  mon(2, 'lohwolf', 'Lohwolf', 'Feuerwolf', ['feuer'], [60, 74, 60, 78, 88], 45, 142, '1:rempler 1:knurrer 1:zuendler 10:blitzstart 14:zubeisser 20:flammenbiss 27:kampfschrei 31:glutregen 36:wuchtstoss', ['vulkanis', 34], 'Seine lodernde Mähne wird heisser, je treuer es seinem Trainer ergeben ist.'),
  mon(3, 'quappel', 'Quappel', 'Tümpelkind', ['wasser'], [46, 46, 60, 52, 45], 45, 64, '1:rempler 1:wedler 6:spritzer 10:panzern 14:zubeisser 19:wasserschwall 25:verschnaufer 31:eishauch 37:flutwelle', ['lurchon', 16], 'Lebt in klaren Tümpeln. Wedelt mit den Kiemenbüscheln, wenn es Hunger hat.'),
  mon(4, 'lurchon', 'Lurchon', 'Kammmolch', ['wasser'], [66, 65, 82, 72, 60], 45, 142, '1:rempler 1:wedler 1:spritzer 10:panzern 14:zubeisser 20:wasserschwall 27:verschnaufer 31:flutwelle 36:eishauch', ['hydrax', 34], 'Stellt bei Gefahr seinen Rückenkamm auf. Kann stundenlang unter Wasser bleiben.'),
  mon(5, 'sprossel', 'Sprossel', 'Keimling', ['pflanze'], [47, 50, 50, 60, 43], 45, 64, '1:rempler 1:knurrer 6:blatthieb 10:saugranke 14:schlummerstaub 19:dornensalve 25:panzern 31:wuchtstoss 37:bluetensturm', ['rankhorn', 16], 'Der Spross auf seinem Kopf dreht sich stets zur Sonne. Liebt lange Spaziergänge.'),
  mon(6, 'rankhorn', 'Rankhorn', 'Rankenbock', ['pflanze'], [65, 74, 68, 80, 58], 45, 142, '1:rempler 1:knurrer 1:blatthieb 10:saugranke 14:schlummerstaub 20:dornensalve 27:panzern 31:bluetensturm 36:wuchtstoss', ['waldkron', 34], 'Seine Hörner sind lebende Ranken. Im Frühling blühen sie in voller Pracht.'),
  mon(7, 'nagri', 'Nagri', 'Nagemaus', ['normal'], [30, 50, 35, 25, 70], 255, 51, '1:rempler 1:wedler 5:blitzstart 9:zubeisser 15:kampfschrei 21:wuchtstoss', ['nagrotz', 13], 'Knabbert an allem – am liebsten an herumliegenden Leinen. Überall zu finden.'),
  mon(8, 'nagrotz', 'Nagrotz', 'Raufnager', ['normal'], [55, 78, 58, 45, 95], 127, 110, '1:rempler 1:wedler 5:blitzstart 9:zubeisser 15:kampfschrei 21:wuchtstoss', null, 'Verteidigt sein Revier mit grimmigem Blick. Seine Hauer zerbeissen sogar Äste.'),
  mon(9, 'piepsel', 'Piepsel', 'Flaumvogel', ['normal', 'flug'], [40, 45, 40, 35, 60], 255, 50, '1:pieker 1:knurrer 5:boee 9:staubwolke 13:blitzstart 18:schwingenhieb', ['federix', 16], 'Plustert sich auf, um grösser zu wirken. Singt schon vor Sonnenaufgang.'),
  mon(10, 'krabbli', 'Krabbli', 'Blattlarve', ['kaefer'], [45, 35, 50, 25, 40], 255, 45, '1:rempler 1:fadenwurf 6:knabberer 9:giftdorn 14:panzern', ['panzerit', 11], 'Frisst täglich das Doppelte seines Gewichts an Blättern. Sehr friedlich.'),
  mon(11, 'blitzel', 'Blitzel', 'Funkentier', ['elektro'], [35, 50, 35, 55, 90], 120, 80, '1:krallenhieb 1:wedler 5:zapper 9:blitzstart 13:laehmfunke 18:blitzschlag', ['voltigo', 21], 'Lädt sich beim Rennen durchs Gras auf. Sein Schweif knistert vor Spannung.'),
  mon(12, 'buddler', 'Buddler', 'Maulwurf', ['boden'], [40, 55, 50, 30, 50], 200, 60, '1:krallenhieb 1:staubwolke 6:buddelhieb 11:panzern 16:erdstoss 22:handkante', ['grabator', 15], 'Gräbt in einer Nacht Tunnel von der Länge eines ganzen Dorfes.'),
  mon(13, 'grabator', 'Grabator', 'Steindachs', ['boden', 'gestein'], [65, 85, 80, 45, 60], 90, 130, '1:krallenhieb 1:staubwolke 6:buddelhieb 11:panzern 15:kieselwurf 18:erdstoss 24:handkante 30:felslawine', null, 'Seine Schultern sind von Steinplatten bedeckt. Ein Hieb spaltet Felsbrocken.'),
  mon(14, 'kiesling', 'Kiesling', 'Steinwicht', ['gestein'], [40, 60, 85, 25, 20], 190, 62, '1:rempler 1:panzern 7:kieselwurf 13:staubwolke 18:wuchtstoss', ['brockolit', 20], 'Liegt tagelang reglos am Wegesrand. Wird mürrisch, wenn man darüber stolpert.'),
  mon(15, 'federix', 'Federix', 'Greifvogel', ['normal', 'flug'], [63, 70, 55, 50, 85], 90, 122, '1:pieker 1:knurrer 5:boee 9:staubwolke 13:blitzstart 18:schwingenhieb 26:sturzflug 32:kampfschrei', null, 'Kreist stundenlang über den Feldern. Sein Schrei ist drei Dörfer weit zu hören.'),
  mon(16, 'panzerit', 'Panzerit', 'Panzertier', ['kaefer'], [60, 70, 85, 35, 45], 120, 115, '1:rempler 1:fadenwurf 6:knabberer 9:giftdorn 11:panzern 15:hornstoss 22:wuchtstoss', null, 'Sein Panzer glänzt wie poliert. Rollt sich bei Regen zu einer Kugel zusammen.'),
  mon(17, 'voltigo', 'Voltigo', 'Blitzwicht', ['elektro'], [60, 70, 55, 85, 110], 60, 150, '1:krallenhieb 1:wedler 5:zapper 9:blitzstart 13:laehmfunke 18:blitzschlag 26:donnerkeil', null, 'So schnell, dass man nur einen Lichtstreif sieht. Schläft in Steckdosennähe.'),
  mon(18, 'brockolit', 'Brockolit', 'Findling', ['gestein'], [70, 90, 115, 40, 30], 75, 140, '1:rempler 1:panzern 7:kieselwurf 13:staubwolke 18:wuchtstoss 24:felslawine', null, 'Wird oft für einen Findling gehalten. Bewegt sich nur, wenn es unbedingt sein muss.'),
  mon(19, 'tuetli', 'Tütli', 'Tütengeist', ['plastik'], [40, 38, 36, 46, 56], 220, 55, '1:rempler 4:knisterhieb 8:boee 12:tuetenwurf 17:folienwand', ['folion', 19], 'Eine Tüte, die der Wind zum Leben erweckt hat. Raschelt, wenn sie sich freut.'),
  mon(20, 'folion', 'Folion', 'Flugfolie', ['plastik', 'flug'], [58, 55, 50, 70, 82], 90, 135, '1:rempler 1:knisterhieb 8:boee 12:tuetenwurf 17:folienwand 19:schwingenhieb 25:mikroplastik 31:sturzflug', null, 'Segelt wie ein Drachen im Wind. Verheddert sich leider oft in Bäumen.'),
  // FLASCHI ist zuerst reines PLASTIK. Sobald es Schaden hat (LP unter dem Maximum), bekommt die Flasche einen Riss:
  // anderes Bild, Typ WASSER, und erst dann gehen seine Wasser-Attacken. Voll geheilt ist die Flasche wieder dicht.
  mon(21, 'flaschi', 'Flaschi', 'PET-Wicht', ['plastik'], [55, 45, 70, 65, 40], 150, 80, '1:rempler 1:spritzer 8:knisterhieb 13:panzern 18:wasserschwall 24:mikroplastik 30:flutwelle', null, 'Eine Flasche aus PLASTIK. Bekommt sie einen Riss, spritzt Wasser heraus und sie wird zum Typ WASSER.',
    { hurt: { types: ['wasser'], lock: ['wasser'], front: 'mon_flaschi_front_riss', back: 'mon_flaschi_back_riss', fx: 'drip', text: '{NAME} bekommt einen Riss! Wasser spritzt heraus – jetzt ist es vom Typ {TYP}!', lockText: 'Die Flasche ist noch dicht! Erst mit einem Riss kann {NAME} Wasser-Attacken einsetzen.' } }),
  mon(22, 'frostel', 'Frostel', 'Eiswiesel', ['eis'], [50, 60, 45, 60, 85], 120, 95, '1:krallenhieb 1:wedler 8:eiszapfen 14:blitzstart 20:eishauch 27:frostbiss', ['glaziel', 28], 'Flitzt lautlos über den Schnee. Seine Pfoten hinterlassen kleine Eisblumen.'),
  mon(23, 'gueselsack', 'Güselsack', 'Müllsack', ['plastik'], [70, 55, 75, 40, 20], 100, 90, '1:rempler 1:panzern 10:knisterhieb 16:tuetenwurf 22:wuchtstoss 28:mikroplastik', null, 'Ein prall gefüllter Müllsack. Niemand weiss, was drin ist – bis er platzt.', { burst: 'gueselmob', idle: 'wobble' }),
  mon(24, 'gueselmob', 'Güselmob', 'Müllhaufen', ['gift', 'plastik'], [60, 80, 50, 60, 70], 60, 110, '1:giftdorn 1:knisterhieb 12:schlammwurf 20:tuetenwurf 26:guesellawine', null, 'Dosen, Gräten und Bananenschalen, die sich zusammengerottet haben. Fliegen lieben es.', { fx: 'flies' }),
  mon(25, 'bodenlos', 'Bodenlos', 'Lochwesen', ['boden', 'geist'], [75, 85, 70, 70, 30], 45, 150, '1:staubwolke 1:schattenstoss 10:buddelhieb 18:verschlinger 24:erdstoss 30:abgrund', ['schlundor', 36], 'Sieht aus wie ein harmloses Loch. Was darin haust, zeigt sich nur beim Angriff.', { atk: true, idle: 'none', fx: 'dust' }),
  mon(26, 'kaesli', 'Käsli', 'Käsestück', ['kaese'], [50, 45, 55, 50, 40], 190, 60, '1:rempler 1:wedler 6:kaesewurf 12:stinkwolke 18:loecherblick 23:verschnaufer', ['fonduro', 22], 'Ein Stück Bergkäse mit Beinen. Je älter, desto würziger – und beleidigter.'),
  mon(27, 'fonduro', 'Fonduro', 'Fonduetopf', ['kaese', 'feuer'], [80, 65, 75, 90, 45], 60, 150, '1:kaesewurf 1:zuendler 12:stinkwolke 18:loecherblick 22:fonduebad 28:flammenbiss 34:glutregen', null, 'In seinem Topf blubbert ewig heisser Käse. Wer sein Brot verliert, muss kämpfen.'),
  mon(28, 'stempli', 'Stempli', 'Stempel', ['buero'], [45, 60, 50, 40, 50], 180, 62, '1:rempler 1:knurrer 7:stempelhieb 13:formular 19:ueberstunde', ['paragraf', 24], 'Stempelt alles ab, was nicht bei drei auf dem Baum ist. Liebt Vorschriften.'),
  mon(29, 'paragraf', 'Paragraf', 'Aktenwesen', ['buero', 'psycho'], [70, 80, 75, 90, 60], 60, 155, '1:stempelhieb 1:knurrer 13:formular 19:ueberstunde 24:aktenflut 30:hirnwelle', null, 'Kennt jede Vorschrift auswendig. Kämpft erst nach dem Ausfüllen dreier Formulare.'),
  mon(30, 'glimmi', 'Glimmi', 'Glitzerfee', ['glitzer'], [40, 35, 40, 60, 65], 180, 60, '1:rempler 1:wedler 6:funkelstrahl 12:glanzpolitur 17:konfetti', ['discora', 23], 'Hinterlässt überall Glitzer. Den bekommt man nie wieder aus den Kleidern.'),
  mon(31, 'discora', 'Discora', 'Discokugel', ['glitzer', 'elektro'], [65, 55, 60, 100, 95], 60, 155, '1:funkelstrahl 1:zapper 12:glanzpolitur 17:konfetti 23:discokugel 29:blitzschlag 35:donnerkeil', null, 'Dreht sich pausenlos und wirft Lichtpunkte an die Wand. Tanzt die ganze Nacht.'),
  mon(32, 'spukel', 'Spukel', 'Laken', ['geist'], [45, 40, 40, 75, 75], 120, 90, '1:schattenstoss 1:wirrblick 12:spukball 20:verschlinger 28:hirnwelle', ['lakengraf', 30], 'Ein vergessenes Bettlaken, das nachts durch die Gassen spukt. Fürchtet Waschtage.'),
  mon(33, 'hirnix', 'Hirnix', 'Grübler', ['psycho'], [50, 35, 45, 90, 70], 100, 95, '1:wirrblick 1:gedankenstoss 14:panzern 20:hirnwelle 27:verschnaufer', ['geniux', 32], 'Denkt so angestrengt nach, dass es schwebt. Vergisst dabei meist, worüber.'),
  mon(34, 'schlinger', 'Schlinger', 'Giftnatter', ['gift'], [55, 70, 55, 50, 65], 130, 85, '1:giftdorn 1:wedler 9:zubeisser 15:schlammwurf 22:fadenwurf 28:guesellawine', ['wuergon', 28], 'Lauert zwischen Unrat und im hohen Gras. Ihr Zischen klingt wie ein Luftballon.'),
  mon(35, 'zwickel', 'Zwickel', 'Boxkrebs', ['kampf', 'wasser'], [55, 80, 70, 40, 55], 120, 95, '1:handkante 1:panzern 10:spritzer 16:scherenhieb 22:wasserschwall 28:kniestoss', ['scherox', 28], 'Trainiert täglich mit seinen Scheren. Zwickt aus Prinzip alles, was am Ufer steht.'),
  mon(36, 'drakling', 'Drakling', 'Jungdrache', ['drache'], [60, 80, 60, 75, 65], 30, 170, '1:krallenhieb 1:knurrer 10:drachenodem 18:zubeisser 26:drachenklaue 34:wuchtstoss', ['drakor', 40], 'Sehr selten. Sammelt glänzende Dinge und bewacht sie fauchend.', { growth: 'slow' }),
  // Legendär: wartet in der Kriegerhöhle (Route 4) hinter zwei Rätseln und lässt sich nur mit der Meisterleine bändigen.
  mon(37, 'ramboss', 'Ramboss', 'Urkrieger', ['stahl', 'kampf'], [100, 125, 110, 70, 85], 3, 250, '1:eisenfaust 1:handkante 1:stahlhaut 1:stirnband 42:kniestoss 46:klingenhieb 52:urgewalt', null, 'Legendärer Krieger aus Stahl und Zorn. Bindet vor jedem Kampf sein rotes Stirnband.', { growth: 'slow', needLeash: 'meisterleine' }),
  // --- Version 1.2: Endstufen der Starter, Weiterentwicklungen, neue Geist-/Psycho-/Stahl-/Pflanzen-Monster ---
  mon(38, 'vulkanis', 'Vulkanis', 'Lavawolf', ['feuer', 'gestein'], [80, 100, 85, 95, 90], 45, 210, '1:rempler 1:knurrer 1:zuendler 14:zubeisser 20:flammenbiss 27:kampfschrei 31:glutregen 34:felslawine 40:wuchtstoss 46:lavaflut', null, 'In seinen Felsplatten glüht Lava. Wo es schläft, schmilzt im Winter der Schnee.'),
  mon(39, 'hydrax', 'Hydrax', 'Flutdrache', ['wasser', 'drache'], [90, 85, 100, 95, 75], 45, 210, '1:rempler 1:wedler 1:spritzer 14:zubeisser 20:wasserschwall 27:verschnaufer 31:flutwelle 34:drachenodem 40:eishauch 46:sturzflut', null, 'Herrscht über stille Seen. Ein Schlag seines Schwanzes löst eine Flutwelle aus.'),
  mon(40, 'waldkron', 'Waldkron', 'Baumhirsch', ['pflanze', 'boden'], [90, 100, 90, 95, 70], 45, 210, '1:rempler 1:knurrer 1:blatthieb 14:schlummerstaub 20:dornensalve 27:panzern 31:bluetensturm 34:erdstoss 40:wuchtstoss 46:wurzelschlag', null, 'Sein Geweih ist eine ganze Baumkrone. Vögel bauen darin ihre Nester.'),
  mon(41, 'glaziel', 'Glaziel', 'Eiswiesel', ['eis'], [70, 85, 65, 85, 110], 60, 150, '1:krallenhieb 1:wedler 8:eiszapfen 14:blitzstart 20:eishauch 27:frostbiss 33:eissturm', null, 'Seine Mähne besteht aus Eiszapfen. Es läuft so leicht, dass kein Schnee knirscht.'),
  mon(42, 'lakengraf', 'Lakengraf', 'Spukgraf', ['geist'], [70, 60, 65, 105, 95], 60, 155, '1:schattenstoss 1:wirrblick 12:spukball 20:verschlinger 28:hirnwelle 30:lakenwurf 36:gruselschrei', null, 'Ein Laken von Adel. Besteht darauf, nur mit Weichspüler gewaschen zu werden.'),
  mon(43, 'geniux', 'Geniux', 'Superhirn', ['psycho'], [75, 45, 65, 125, 90], 50, 160, '1:wirrblick 1:gedankenstoss 14:panzern 20:hirnwelle 27:verschnaufer 32:geistesblitz 38:albdruck', null, 'Weiss alles, ausser wo seine Brille ist. Sie sitzt auf seiner Nase.'),
  mon(44, 'wuergon', 'Würgon', 'Würgnatter', ['gift'], [80, 100, 80, 65, 85], 60, 150, '1:giftdorn 1:wedler 9:zubeisser 15:schlammwurf 22:fadenwurf 28:wuergegriff 34:guesellawine', null, 'Umarmt gern. Leider merkt es nicht, wann es loslassen sollte.'),
  mon(45, 'scherox', 'Scherox', 'Krabbkönig', ['kampf', 'wasser'], [80, 115, 95, 55, 70], 60, 155, '1:handkante 1:panzern 10:spritzer 16:scherenhieb 22:wasserschwall 28:superkante 31:kniestoss 36:flutwelle 42:urgewalt', null, 'Der König der Uferboxer. Seine Krone hat er in tausend Kämpfen verteidigt. Seine Superkante spaltet Felsen.'),
  mon(46, 'drakor', 'Drakor', 'Flugdrache', ['drache', 'flug'], [90, 115, 85, 100, 90], 15, 230, '1:krallenhieb 1:knurrer 10:drachenodem 18:zubeisser 26:drachenklaue 34:wuchtstoss 40:sturzflug 46:drachensturm', null, 'Fliegt über den Wolken und zeigt sich nur selten. Sein Hort glänzt im Mondlicht.', { growth: 'slow' }),
  mon(47, 'socki', 'Socki', 'Socke', ['geist'], [40, 45, 40, 60, 65], 180, 60, '1:rempler 1:wirrblick 8:schattenstoss 15:lakenwurf 22:spukball', ['sockrates', 28], 'Die Socke, die in der Waschmaschine verschwand. Sucht bis heute ihre Zwillingssocke.'),
  mon(48, 'sockrates', 'Sockrates', 'Denksocke', ['geist', 'psycho'], [70, 60, 70, 105, 85], 60, 155, '1:schattenstoss 1:wirrblick 15:lakenwurf 22:spukball 28:gedankenstoss 34:hirnwelle 40:gruselschrei', null, 'Weiss, dass es nichts weiss. Vor allem nicht, wo die andere Socke ist.'),
  mon(49, 'kissi', 'Kissi', 'Kissen', ['psycho'], [55, 35, 55, 60, 35], 180, 60, '1:rempler 1:schlaflied 9:gedankenstoss 16:verschnaufer 23:hirnwelle', ['albtraum', 30], 'Ein Kissen, das selbst ständig einschläft. Wer es knuddelt, träumt schön.'),
  mon(50, 'albtraum', 'Albtraum', 'Traumwolke', ['psycho', 'geist'], [85, 55, 75, 110, 65], 55, 160, '1:gedankenstoss 1:schlaflied 16:verschnaufer 23:hirnwelle 30:spukball 36:albdruck 42:gruselschrei', null, 'Aus dem zerrissenen Kissen quellen dunkle Träume. Fürchtet sich vor dem Wecker.'),
  mon(51, 'nebling', 'Nebling', 'Nebelwicht', ['geist', 'wasser'], [55, 40, 50, 80, 70], 110, 95, '1:spritzer 1:schattenstoss 14:staubwolke 20:spukball 26:wasserschwall 33:flutwelle', ['nebulor', 34], 'Eine Nebelschwade mit Augen. Kitzelt Wanderer im Nacken und kichert dann.'),
  mon(52, 'orakli', 'Orakli', 'Glaskugel', ['psycho', 'glitzer'], [60, 35, 70, 95, 60], 90, 105, '1:funkelstrahl 1:wirrblick 14:glanzpolitur 20:gedankenstoss 27:hirnwelle 34:discokugel', ['orakulon', 34], 'Sagt die Zukunft voraus. Meistens das Wetter von gestern.'),
  mon(53, 'schraubi', 'Schraubi', 'Schraube', ['stahl'], [45, 60, 70, 30, 40], 170, 62, '1:rempler 1:panzern 8:schraubhieb 15:stahlhaut 21:eisenfaust', ['bohrox', 28], 'Eine lockere Schraube. Dreht durch, wenn man sie in die falsche Richtung dreht.'),
  mon(54, 'bohrox', 'Bohrox', 'Bohrkäfer', ['stahl', 'boden'], [75, 100, 110, 45, 55], 60, 155, '1:schraubhieb 1:panzern 15:stahlhaut 21:eisenfaust 28:buddelhieb 34:erdstoss 40:bohrstoss', null, 'Bohrt sich durch Fels wie durch Butter. Die Bergleute von Grubenau lieben es.'),
  mon(55, 'pilzling', 'Pilzling', 'Pilzkind', ['pflanze', 'gift'], [50, 45, 55, 55, 35], 180, 60, '1:rempler 1:giftdorn 7:blatthieb 13:sporenwolke 19:saugranke', ['fungor', 26], 'Wächst über Nacht. Wer an seinem Hut schnuppert, muss drei Tage niesen.'),
  mon(56, 'fungor', 'Fungor', 'Pilzriese', ['pflanze', 'gift'], [85, 75, 85, 85, 40], 60, 150, '1:blatthieb 1:giftdorn 13:sporenwolke 19:saugranke 26:pilzhieb 32:schlammwurf 38:bluetensturm', null, 'Unter seinem Hut ist es immer feucht und schattig. Schnecken halten dort Mittagsschlaf.'),
  // --- Version 1.3: Animoras der neuen Routen, der Siegerstrasse und der Liga (Schnippi, das Scheren-Animora, ist Plastik/Stahl) ---
  mon(57, 'schnippi', 'Schnippi', 'Scherchen', ['plastik', 'stahl'], [40, 55, 45, 30, 60], 190, 62, '1:schnipp 1:wedler 7:blitzstart 12:scherenhieb 15:haarschnitt 17:schleifen 22:kneifzange', ['schnappox', 24], 'Eine kleine Schere mit Plastikgriffen und Klingen aus Stahl. Will alles kürzen: Gras, Haare, Schnürsenkel.'),
  mon(58, 'schnappox', 'Schnappox', 'Schneider', ['plastik', 'stahl'], [65, 95, 90, 45, 70], 75, 150, '1:schnipp 1:wedler 7:blitzstart 12:scherenhieb 15:haarschnitt 17:schleifen 22:kneifzange 24:stahlhaut 30:eisenfaust 36:nietenhagel 42:klingenhieb', null, 'Schneidet Stoff, Blech und dumme Sprüche. Seine Klingen schleift es jeden Abend am Mondlicht.'),
  mon(59, 'doesli', 'Dösli', 'Blechdose', ['stahl'], [45, 50, 70, 30, 35], 190, 62, '1:rempler 1:panzern 7:schraubhieb 13:nietenhagel 19:stahlhaut 24:eisenfaust', ['blechor', 26], 'Eine verbeulte Dose, die jemand liegen gelassen hat. Scheppert beim Laufen und hasst Dosenöffner.'),
  mon(60, 'blechor', 'Blechor', 'Ritterdose', ['stahl', 'kampf'], [75, 95, 115, 45, 50], 60, 160, '1:rempler 1:panzern 7:schraubhieb 13:nietenhagel 19:stahlhaut 24:eisenfaust 26:handkante 32:kneifzange 38:klingenhieb 44:bohrstoss', null, 'Ein Ritter aus Dosen. Sein Schild ist ein Deckel, sein Schwert ein Dosenöffner. Zerdrückt Plastik wie nichts.'),
  mon(61, 'stachli', 'Stachli', 'Heckenigel', ['pflanze'], [60, 65, 70, 55, 60], 120, 110, '1:rempler 1:knurrer 7:blatthieb 13:klettenwurf 19:dornensalve 25:saugranke 31:wuchtstoss 37:bluetensturm', null, 'Seine Stacheln sind kleine Zweige, die im Frühling blühen. Wer es streichelt, braucht eine Pinzette.'),
  mon(62, 'wuschel', 'Wuschel', 'Staubwelpe', ['normal'], [45, 45, 40, 35, 55], 255, 50, '1:rempler 1:wedler 5:gebell 9:zubeisser 14:leinenhieb 19:apportieren', ['zottelux', 20], 'Entsteht unter Betten aus Staub und Hundehaaren. Niest, wenn man es streichelt.'),
  mon(63, 'zottelux', 'Zottelux', 'Zottelhund', ['normal'], [85, 80, 75, 55, 65], 90, 140, '1:rempler 1:wedler 5:gebell 9:zubeisser 14:leinenhieb 19:apportieren 20:kampfschrei 26:wuchtstoss 34:baerenhug', null, 'Niemand hat je seine Augen gesehen. Es findet trotzdem jeden Ball und jede Wurst.'),
  mon(64, 'summsi', 'Summsi', 'Hummel', ['kaefer', 'flug'], [40, 40, 40, 40, 60], 255, 50, '1:pieker 1:summton 6:knabberer 10:boee 13:blitzstart 15:giftdorn', ['brummbar', 18], 'Zu rund zum Fliegen, sagt die Wissenschaft. Summsi hat das nie gelesen.'),
  mon(65, 'brummbar', 'Brummbar', 'Bienenbär', ['kaefer', 'flug'], [80, 85, 75, 55, 60], 90, 140, '1:pieker 1:summton 6:knabberer 10:boee 13:blitzstart 15:giftdorn 18:schwingenhieb 24:ameisenheer 30:wuchtstoss 36:sturzflug', null, 'Halb Biene, halb Bär und ganz verrückt nach Honig. Brummt so tief, dass Fenster klirren.'),
  mon(66, 'kleckso', 'Kleckso', 'Klecks', ['gift'], [45, 35, 45, 55, 50], 190, 60, '1:rempler 1:wirrblick 7:giftdorn 12:tintenstrahl 18:schlammwurf 22:stinksocke', ['schmierax', 24], 'Ein Tintenklecks mit eigenem Kopf. Hinterlässt Spuren auf Teppichen, Hausaufgaben und Nasen.'),
  mon(67, 'schmierax', 'Schmierax', 'Sprayer', ['gift', 'wasser'], [80, 60, 70, 95, 65], 75, 150, '1:rempler 1:wirrblick 7:giftdorn 12:tintenstrahl 18:schlammwurf 24:wasserschwall 30:stinksocke 36:guesellawine 42:flutwelle', null, 'Besprüht nachts Mauern mit seinem Namen. Schreibt ihn jedes Mal falsch.'),
  mon(68, 'funzel', 'Funzel', 'Kerzlein', ['feuer', 'geist'], [40, 35, 40, 60, 55], 150, 70, '1:zuendler 1:buh 9:schattenstoss 15:funkentanz 21:spukball 26:kettenrassel', ['lampyr', 30], 'Eine Kerze, die sich vor der Dunkelheit fürchtet. Flackert, wenn jemand "Buh" sagt.'),
  mon(69, 'lampyr', 'Lampyr', 'Spuklampe', ['feuer', 'geist'], [65, 50, 70, 110, 85], 60, 160, '1:zuendler 1:buh 9:schattenstoss 15:funkentanz 21:spukball 30:kettenrassel 36:glutregen 42:gruselschrei', null, 'Hängt in verlassenen Sälen und zündet sich selbst an. Wer ihr folgt, landet selten zu Hause.'),
  mon(70, 'wolkli', 'Wolkli', 'Wölkchen', ['flug', 'wasser'], [45, 30, 40, 55, 55], 180, 60, '1:spritzer 1:boee 8:staubwolke 14:regenguss 20:wasserschwall 25:federsturm', ['gewittor', 28], 'Regnet immer genau dort, wo jemand Wäsche aufgehängt hat. Meint es nicht böse.'),
  mon(71, 'gewittor', 'Gewittor', 'Gewitter', ['flug', 'elektro'], [75, 55, 70, 105, 90], 60, 160, '1:spritzer 1:boee 8:staubwolke 14:regenguss 20:wasserschwall 28:blitzschlag 34:federsturm 40:donnerkeil', null, 'Grollt schon Stunden vor dem Kampf. Seine Blitze treffen fast immer – nur nie den Blitzableiter.'),
  mon(72, 'tapsi', 'Tapsi', 'Pingukind', ['eis'], [50, 45, 50, 45, 40], 180, 62, '1:rempler 1:wedler 6:schneeball 12:eiszapfen 18:spritzer 23:eishauch', ['frackel', 26], 'Rutscht mehr, als es läuft. Trägt seinen Schal auch im Sommer, sicher ist sicher.'),
  mon(73, 'frackel', 'Frackel', 'Frackvogel', ['eis', 'wasser'], [85, 75, 85, 85, 70], 60, 160, '1:rempler 1:wedler 6:schneeball 12:eiszapfen 18:spritzer 23:eishauch 26:wasserschwall 32:frostbiss 38:flutwelle 44:eissturm', null, 'Immer im Frack, immer höflich. Verbeugt sich vor jedem Kampf und fährt dann eiskalt Schlittschuh.'),
  mon(74, 'knolli', 'Knolli', 'Kartoffel', ['boden', 'pflanze'], [55, 50, 60, 35, 25], 200, 60, '1:rempler 1:panzern 7:buddelhieb 13:saugranke 19:schlammbad 24:erdstoss', ['roestor', 28], 'Schläft am liebsten im warmen Acker. Wer es ausgräbt, bekommt einen sehr müden Blick.'),
  mon(75, 'roestor', 'Röstor', 'Röstigolem', ['boden', 'feuer'], [90, 95, 100, 60, 35], 60, 160, '1:rempler 1:panzern 7:buddelhieb 13:saugranke 19:schlammbad 24:erdstoss 28:flammenbiss 34:grillparty 40:felslawine 46:lavaflut', null, 'Aussen knusprig, innen heiss. Die ganze Bergregion streitet, wer es zuerst gebraten hat.'),
  mon(76, 'magno', 'Magno', 'Magnet', ['stahl', 'elektro'], [40, 45, 65, 60, 45], 150, 75, '1:rempler 1:zapper 9:schraubhieb 15:magnetzug 21:laehmfunke 26:blitzschlag', ['magnatron', 30], 'Zieht Schrauben, Schlüssel und Löffel an. Mag Kühlschränke und klebt stundenlang daran.'),
  mon(77, 'magnatron', 'Magnatron', 'Magnetbot', ['stahl', 'elektro'], [75, 70, 110, 110, 60], 55, 165, '1:rempler 1:zapper 9:schraubhieb 15:magnetzug 21:laehmfunke 26:blitzschlag 30:stahlhaut 36:nietenhagel 42:donnerkeil', null, 'Um seinen Kopf kreist alles, was aus Eisen ist. In seiner Nähe spinnen Kompasse und Velocomputer.'),
  mon(78, 'ballo', 'Ballo', 'Ballonhund', ['plastik', 'flug'], [45, 40, 35, 50, 65], 170, 62, '1:rempler 1:boee 7:knisterhieb 13:luftpolster 19:ballonknall 24:schwingenhieb', ['zeppox', 27], 'Ein Hund aus Luftballons. Quietscht beim Laufen und hat panische Angst vor Kakteen.'),
  mon(79, 'zeppox', 'Zeppox', 'Luftschiff', ['plastik', 'flug'], [95, 60, 65, 85, 70], 60, 155, '1:rempler 1:boee 7:knisterhieb 13:luftpolster 19:ballonknall 27:schwingenhieb 33:plastikregen 39:sturzflug', null, 'Schwebt gemächlich über die Täler. In seiner Gondel reisen Ballos mit, die noch nicht fliegen können.'),
  mon(80, 'murmel', 'Murmel', 'Glasmurmel', ['gestein', 'glitzer'], [40, 45, 65, 50, 45], 170, 65, '1:rempler 1:funkelstrahl 8:kieselwurf 14:blendwerk 20:steinschlag 26:glanzpolitur', ['kristallo', 32], 'Rollt Hänge hinunter und kichert dabei. Kinder tauschen es gegen drei gewöhnliche Murmeln.'),
  mon(81, 'kristallo', 'Kristallo', 'Kristall', ['gestein', 'glitzer'], [70, 85, 115, 100, 55], 50, 170, '1:rempler 1:funkelstrahl 8:kieselwurf 14:blendwerk 20:steinschlag 26:glanzpolitur 32:felslawine 38:glitzerbombe 44:felsrolle', null, 'Wächst tausend Jahre lang im Berg. In seinem Kern glimmt ein Licht, das nie ausgeht.'),
  mon(82, 'wurmli', 'Wurmli', 'Drachwurm', ['drache', 'boden'], [55, 70, 55, 45, 45], 45, 120, '1:krallenhieb 1:staubwolke 10:buddelhieb 18:drachenodem 26:erdstoss 32:drachenklaue', ['lindwurm', 38], 'Ein Drache, der noch im Boden steckt. Streckt jedem die Zunge heraus, der vorbeigeht.', { growth: 'slow' }),
  mon(83, 'lindwurm', 'Lindwurm', 'Erddrache', ['drache', 'boden'], [100, 115, 90, 80, 65], 20, 220, '1:krallenhieb 1:staubwolke 10:buddelhieb 18:drachenodem 26:erdstoss 32:drachenklaue 38:fallgrube 44:drachensturm 50:urgewalt', null, 'Hat keine Flügel und braucht keine. Wo es sich durch den Berg windet, entstehen neue Höhlen.', { growth: 'slow' }),
  mon(84, 'nebulor', 'Nebulor', 'Nebelriese', ['geist', 'eis'], [80, 55, 70, 110, 80], 50, 170, '1:spritzer 1:schattenstoss 14:staubwolke 20:spukball 26:wasserschwall 33:flutwelle 34:eishauch 40:gruselschrei 46:eissturm', null, 'Ein Nebel, der zu Eis gefriert, wenn er wütend wird. Im Moor erzählt man sich, er sei so gross wie der Kirchturm.'),
  mon(85, 'orakulon', 'Orakulon', 'Wahrsager', ['psycho', 'glitzer'], [85, 45, 85, 125, 75], 45, 175, '1:funkelstrahl 1:wirrblick 14:glanzpolitur 20:gedankenstoss 27:hirnwelle 34:geistesblitz 40:glitzerbombe 46:albdruck', null, 'Kennt die Zukunft und verrät sie niemandem. Lächelt nur wissend, kurz bevor etwas schiefgeht.'),
  mon(86, 'schlundor', 'Schlundor', 'Schlund', ['boden', 'geist'], [100, 110, 90, 85, 35], 30, 200, '1:staubwolke 1:schattenstoss 10:buddelhieb 18:verschlinger 24:erdstoss 30:abgrund 36:gruselschrei 42:fallgrube 48:urgewalt', null, 'Ein Loch mit Zähnen. Was hineinfällt, hört man lange fallen. Ein Aufprall wurde nie gehört.', { idle: 'none' }),
  // Das Animora der Endgegnerin (Mama des Rivalen). In freier Wildbahn extrem selten.
  mon(87, 'mamabaer', 'Mamabär', 'Bärenmama', ['normal', 'kampf'], [115, 120, 100, 70, 80], 10, 240, '1:rempler 1:gebell 1:handkante 20:kampfschrei 30:kniestoss 38:baerenhug 44:nudelholz 50:urgewalt 55:standpauke', null, 'Die stärkste Mama der Welt. Schützt ihre Jungen mit Nudelholz und fester Umarmung.', { growth: 'slow' }),
  // Version 1.4: zweites legendäres Animora – lebt im Sturmwald hinter der Siegerstrasse, folgt nur der Meisterleine
  mon(88, 'donrath', 'Donrath', 'Sturmkrone', ['elektro', 'flug'], [95, 90, 85, 125, 115], 3, 260, '1:boee 1:zapper 1:schwingenhieb 1:blitzschlag 30:laehmfunke 36:federsturm 40:donnerkeil 45:kronenblitz 50:sturzflug 56:kurzschluss', null, 'Ein geflügelter Hirsch. Zwischen seinen goldenen Geweihspitzen formt sich eine Krone aus Blitzen.', { growth: 'slow', needLeash: 'meisterleine' })
];

// Zusätzliche Attacken der Version 1.2, einsortiert nach Level (schwache früh, starke spät).
const EXTRA = {
  glutwelp: '23:funkentanz 28:grillparty', lohwolf: '24:funkentanz 29:grillparty', vulkanis: '24:funkentanz 29:grillparty 37:felsrolle',
  quappel: '22:regenguss 28:wasserbombe', lurchon: '23:regenguss 29:wasserbombe', hydrax: '23:regenguss 29:wasserbombe 43:hortgier',
  sprossel: '12:klettenwurf 22:heuschnupfen', rankhorn: '12:klettenwurf 23:heuschnupfen', waldkron: '12:klettenwurf 23:heuschnupfen 37:fallgrube',
  nagri: '12:gebell 18:leinenhieb', nagrotz: '12:gebell 18:leinenhieb 26:apportieren', piepsel: '11:klecksbombe', federix: '11:klecksbombe 22:federsturm',
  krabbli: '12:summton', panzerit: '12:summton 19:ameisenheer', blitzel: '15:stroboskop', voltigo: '15:stroboskop 30:kurzschluss',
  buddler: '13:fallgrube 19:schlammbad', grabator: '13:fallgrube 21:schlammbad 27:steinschlag', kiesling: '10:steinschlag', brockolit: '10:steinschlag 28:felsrolle',
  tuetli: '15:luftpolster', folion: '15:luftpolster 22:federsturm 28:plastikregen', flaschi: '16:luftpolster 27:regenguss 33:plastikregen',
  frostel: '5:schneeball 24:gefrierbrand', glaziel: '5:schneeball 24:gefrierbrand', gueselsack: '14:stinksocke', gueselmob: '16:stinksocke 30:plastikregen',
  bodenlos: '14:buh 21:fallgrube', kaesli: '15:kaesefuesse', fonduro: '15:kaesefuesse 25:raclette', stempli: '10:mahnung 16:locherhieb', paragraf: '10:mahnung 16:locherhieb 27:tackersalve',
  glimmi: '9:blendwerk', discora: '9:blendwerk 20:stroboskop 26:glitzerbombe', spukel: '8:buh 16:kettenrassel', lakengraf: '8:buh 16:kettenrassel',
  hirnix: '10:kopfkino 17:pendelblick', geniux: '10:kopfkino 17:pendelblick', schlinger: '12:stinksocke', wuergon: '12:stinksocke 31:schwitzgriff',
  zwickel: '13:luftboxen 19:schwitzgriff 25:wasserbombe', scherox: '13:luftboxen 19:schwitzgriff 25:wasserbombe 33:kneifzange', drakling: '14:hortgier', drakor: '14:hortgier 30:federsturm',
  ramboss: '36:luftboxen 44:nietenhagel', socki: '5:buh 12:stinksocke', sockrates: '5:buh 12:stinksocke 31:kopfkino', kissi: '13:pendelblick 20:kopfkino', albtraum: '13:pendelblick 20:kopfkino 33:kettenrassel',
  nebling: '8:buh 17:regenguss', orakli: '8:blendwerk 17:pendelblick 30:glitzerbombe', schraubi: '12:nietenhagel', bohrox: '12:nietenhagel 31:fallgrube',
  pilzling: '10:klettenwurf 16:heuschnupfen', fungor: '10:klettenwurf 16:heuschnupfen'
};
for (const m of monsters) if (EXTRA[m.id]) m.learnset = m.learnset.concat(ls(EXTRA[m.id])).map((l, i) => [l, i]).sort((a, b) => a[0].level - b[0].level || a[1] - b[1]).map(x => x[0]);

const items = [
  { id: 'leine', name: 'Hundeleine', cat: 'leash', price: 200, leash: 1, sprite: 'i_leash', desc: 'Eine einfache Leine zum Anleinen wilder Monster.' },
  { id: 'starkleine', name: 'Starkleine', cat: 'leash', price: 600, leash: 1.5, sprite: 'i_leash2', desc: 'Verstärkte Leine. Hält besser als die normale.' },
  { id: 'profileine', name: 'Profileine', cat: 'leash', price: 1200, leash: 2.2, sprite: 'i_leash3', desc: 'Profi-Leine für besonders sture Monster.' },
  { id: 'meisterleine', name: 'Meisterleine', cat: 'leash', price: 9800, leash: 255, sprite: 'i_leash4', desc: 'Die beste Leine. Jedes wilde Monster folgt ihr.' },
  { id: 'trank', name: 'Trank', cat: 'heal', price: 300, heal: 20, sprite: 'i_potion', desc: 'Stellt 20 LP eines Monsters wieder her.' },
  { id: 'supertrank', name: 'Supertrank', cat: 'heal', price: 700, heal: 50, sprite: 'i_potion2', desc: 'Stellt 50 LP eines Monsters wieder her.' },
  { id: 'kaeseschnitte', name: 'Käseschnitte', cat: 'heal', price: 450, heal: 80, sprite: 'i_generic', desc: 'Schön warm. Stellt 80 LP wieder her.' },
  { id: 'hypertrank', name: 'Hypertrank', cat: 'heal', price: 1500, heal: 200, sprite: 'i_potion2', desc: 'Stellt 200 LP eines Monsters wieder her.' },
  { id: 'gegengift', name: 'Gegengift', cat: 'status', price: 100, cures: ['poison'], sprite: 'i_antidote', desc: 'Heilt ein vergiftetes Monster.' },
  { id: 'allheiler', name: 'Allheiler', cat: 'status', price: 600, cures: 'all', sprite: 'i_cure', desc: 'Heilt alle Statusprobleme eines Monsters.' },
  { id: 'beleber', name: 'Beleber', cat: 'revive', price: 1500, revive: 50, sprite: 'i_revive', desc: 'Belebt ein besiegtes Monster mit halben LP.' },
  { id: 'topbeleber', name: 'Top-Beleber', cat: 'revive', price: 4000, revive: 100, sprite: 'i_revive', desc: 'Belebt ein besiegtes Monster mit vollen LP.' },
  { id: 'leckerli', name: 'Leckerli', cat: 'misc', price: 350, bait: 1.6, sprite: 'i_generic', desc: 'Im Kampf werfen: die nächste Leine hält besser.' },
  { id: 'duftspray', name: 'Duftspray', cat: 'misc', price: 500, fieldUse: 'repel', steps: 120, sprite: 'i_antidote', desc: 'Hält 120 Schritte wilde Monster fern.' },
  { id: 'heimleine', name: 'Heimleine', cat: 'misc', price: 600, fieldUse: 'home', sprite: 'i_leash', desc: 'Führt zurück zum letzten Heilzentrum.' },
  { id: 'kraftfutter', name: 'Kraftfutter', cat: 'misc', price: 3000, ivUp: 2, sprite: 'i_potion', desc: 'Stärkt alle Werte eines Monsters dauerhaft.' },
  { id: 'laterne', name: 'Laterne', cat: 'key', price: 0, light: 1, sprite: 't_lantern_a', desc: 'Im Nebel siehst du damit ein Feld weiter.' },
  { id: 'kraftriegel', name: 'Kraftriegel', cat: 'heal', price: 1200, ap: 99, sprite: 'i_potion', desc: 'Füllt die AP aller Attacken eines Monsters auf.' },
  { id: 'goldknochen', name: 'Goldknochen', cat: 'misc', price: 4800, levelUp: 1, sprite: 'i_knochen', desc: 'Ein Monster steigt sofort ein Level auf.' },
  { id: 'kriegerorden', name: 'Kriegerorden', cat: 'key', price: 0, sprite: 'i_orden', desc: 'Alter Orden mit einer geballten Faust.' },
  { id: 'goldband', name: 'Goldband', cat: 'key', price: 0, teachFor: 'ramboss', teachMoves: ['bollwerk', 'kriegsschrei', 'endschlag'], teachEvery: 5, sprite: 'i_goldband', desc: 'Goldenes Stirnband für RAMBOSS.' },
  { id: 'hundepfeife', name: 'Hundepfeife', cat: 'escape', price: 400, sprite: 'i_whistle', desc: 'Lenkt Monster ab. Flucht klappt immer.' },
  { id: 'angel', name: 'Angel', cat: 'key', price: 0, fieldUse: 'fish', sprite: 'i_rod', desc: 'Vor einem Gewässer benutzen, um zu angeln.' },
  { id: 'stadtplan', name: 'Stadtplan', cat: 'key', price: 500, sprite: 'i_generic', desc: 'Eine Karte von Bellstadt und Umgebung.' },
  { id: 'gloeckchen', name: 'Glöckchen', cat: 'key', price: 0, sprite: 'i_bell', desc: 'Ein kleines Glöckchen. Es gehört Oma Hilde.' },
  { id: 'formular_a38', name: 'Formular A38', cat: 'key', price: 0, sprite: 'i_generic', desc: 'Ein Formular in dreifacher Ausführung.' },
  { id: 'velo_kaputt', name: 'Schrottvelo', cat: 'key', price: 0, sprite: 'i_bike_broken', desc: 'Völlig verbogen. Fünf Teile fehlen.' },
  { id: 'veloteil', name: 'Veloteil', cat: 'key', price: 0, sprite: 'i_gear', desc: 'Ersatzteil für ein Velo. Fünf braucht es.' },
  { id: 'velo', name: 'Velo', cat: 'key', price: 0, fieldUse: 'bike', sprite: 'i_bike', desc: 'Im Beutel benutzen: auf- und absteigen.' }
];

const tr = (id, cls, name, charset, sprite, team, reward, intro, defeat, after, extra) => Object.assign({ id, cls, name, charset, sprite, team: team.map(t => ({ species: t[0], level: t[1] })), reward, intro, defeat, after, sight: 3, repeatable: false, cond: [], ai: 'smart', song: '' }, extra || {});
const rivalT = (id, team, reward, defeat, intro, after, sight) => tr(id, 'Rivale', '{RIVAL}', 'rival', 'tr_rival', team, reward, intro || '', defeat, after || '', { sight: sight || 0 });
const trainers = [
  // --- Rivale: sein Starter ist immer der, der gegen deinen im Vorteil ist (a: du hast Glutwelp, b: Quappel, c: Sprossel) ---
  rivalT('rival_a', [['quappel', 5]], 150, 'Was?! Das war nur Anfängerglück!'),
  rivalT('rival_b', [['sprossel', 5]], 150, 'Was?! Das war nur Anfängerglück!'),
  rivalT('rival_c', [['glutwelp', 5]], 150, 'Was?! Das war nur Anfängerglück!'),
  rivalT('rival2_a', [['piepsel', 9], ['tuetli', 9], ['quappel', 11]], 600, 'Schon wieder verloren?! Na warte!', '{RIVAL}: {PLAYER}! Du hast also auch die Federmedaille? Dann zeig mal, ob du seit dem Labor etwas gelernt hast!', '{RIVAL}: Tss. Diesmal hattest du Glück. In Tupperwil hole ich mir die nächste Medaille vor dir!', 3),
  rivalT('rival2_b', [['piepsel', 9], ['tuetli', 9], ['sprossel', 11]], 600, 'Schon wieder verloren?! Na warte!', '{RIVAL}: {PLAYER}! Du hast also auch die Federmedaille? Dann zeig mal, ob du seit dem Labor etwas gelernt hast!', '{RIVAL}: Tss. Diesmal hattest du Glück. In Tupperwil hole ich mir die nächste Medaille vor dir!', 3),
  rivalT('rival2_c', [['piepsel', 9], ['tuetli', 9], ['glutwelp', 11]], 600, 'Schon wieder verloren?! Na warte!', '{RIVAL}: {PLAYER}! Du hast also auch die Federmedaille? Dann zeig mal, ob du seit dem Labor etwas gelernt hast!', '{RIVAL}: Tss. Diesmal hattest du Glück. In Tupperwil hole ich mir die nächste Medaille vor dir!', 3),
  rivalT('rival3_a', [['federix', 20], ['folion', 20], ['zwickel', 21], ['lurchon', 23]], 1800, 'Das gibt es doch nicht! Mein Team war perfekt!', '{RIVAL}: Da bist du ja endlich! Ich warte hier schon ewig. Bevor du in die Berge steigst, musst du an MIR vorbei!', '{RIVAL}: Oben in Käsingen riecht alles nach Käse. Passt ja zu dir. Pah!', 3),
  rivalT('rival3_b', [['federix', 20], ['folion', 20], ['zwickel', 21], ['rankhorn', 23]], 1800, 'Das gibt es doch nicht! Mein Team war perfekt!', '{RIVAL}: Da bist du ja endlich! Ich warte hier schon ewig. Bevor du in die Berge steigst, musst du an MIR vorbei!', '{RIVAL}: Oben in Käsingen riecht alles nach Käse. Passt ja zu dir. Pah!', 3),
  rivalT('rival3_c', [['federix', 20], ['folion', 20], ['zwickel', 21], ['lohwolf', 23]], 1800, 'Das gibt es doch nicht! Mein Team war perfekt!', '{RIVAL}: Da bist du ja endlich! Ich warte hier schon ewig. Bevor du in die Berge steigst, musst du an MIR vorbei!', '{RIVAL}: Oben in Käsingen riecht alles nach Käse. Passt ja zu dir. Pah!', 3),
  rivalT('rival4_a', [['federix', 28], ['voltigo', 28], ['brockolit', 29], ['fonduro', 29], ['lurchon', 31]], 3200, 'Okay, okay. Du bist wirklich gut geworden.', '{RIVAL}: Endstation, {PLAYER}! Nur einer von uns wird LEINENMEISTER. Und das bin ich!', '{RIVAL}: Na los, hol dir die letzte Medaille. Aber eins sag ich dir: Nächstes Mal gewinne ich. Bestimmt.', 3),
  rivalT('rival4_b', [['federix', 28], ['voltigo', 28], ['brockolit', 29], ['fonduro', 29], ['rankhorn', 31]], 3200, 'Okay, okay. Du bist wirklich gut geworden.', '{RIVAL}: Endstation, {PLAYER}! Nur einer von uns wird LEINENMEISTER. Und das bin ich!', '{RIVAL}: Na los, hol dir die letzte Medaille. Aber eins sag ich dir: Nächstes Mal gewinne ich. Bestimmt.', 3),
  rivalT('rival4_c', [['federix', 28], ['voltigo', 28], ['brockolit', 29], ['fonduro', 29], ['lohwolf', 31]], 3200, 'Okay, okay. Du bist wirklich gut geworden.', '{RIVAL}: Endstation, {PLAYER}! Nur einer von uns wird LEINENMEISTER. Und das bin ich!', '{RIVAL}: Na los, hol dir die letzte Medaille. Aber eins sag ich dir: Nächstes Mal gewinne ich. Bestimmt.', 3),
  // --- Route 1: Pfotenpfad ---
  tr('timo', 'Jungspund', 'Timo', 'boy', 'tr_boy', [['nagri', 3], ['piepsel', 4]], 80, 'Hey! Du hast ja ein Monster dabei! Dann lass uns kämpfen!', 'Ui, du bist echt gut!', 'Ich übe im hohen Gras weiter. Da wimmelt es von Monstern!'),
  tr('lena', 'Göre', 'Lena', 'girl', 'tr_girl', [['krabbli', 5], ['nagri', 5]], 110, 'Meine Lieblinge und ich sind unschlagbar!', 'Menno! Meine armen Lieblinge...', 'Im Heilzentrum von Bellstadt werden Monster kostenlos gepflegt.'),
  tr('sepp', 'Angler', 'Sepp', 'fisher', 'tr_worker', [['flaschi', 5], ['zwickel', 6]], 140, 'Pssst! Du verscheuchst mir die Fische! Das gibt Ärger!', 'Na toll. Jetzt beisst heute gar nichts mehr.', 'Im Teich schwimmt mehr Plastik als Fisch. Mit einer Angel holst du beides heraus.'),
  // --- Arena Bellstadt (Flug) ---
  tr('vroni', 'Vogelfan', 'Vroni', 'girl', 'tr_girl', [['piepsel', 6], ['piepsel', 7]], 190, 'Tschilp! Meine Piepsel pfeifen auf dich!', 'Ausgepfiffen...', 'Vögel mögen keine Blitze und keine Steine. Aber das weisst du sicher.', { sight: 4 }),
  tr('till', 'Vogelfan', 'Till', 'boy', 'tr_boy', [['piepsel', 7], ['tuetli', 7]], 210, 'Was fliegt, gewinnt! Sogar meine Tüte kann fliegen!', 'Abgestürzt...', 'Falk hat sein Federix selbst aufgezogen. Es hört aufs Wort!', { sight: 4 }),
  tr('falk', 'Leiter', 'Falk', 'falk', 'tr_falk', [['piepsel', 7], ['piepsel', 8], ['federix', 9]], 1000, 'Ich bin Falk, der Leiter der Arena von Bellstadt!\n\nMeine Monster kennen jeden Aufwind. Mal sehen, ob du mit beiden Beinen am Boden mithalten kannst!', 'Donnerwetter! Du hast uns die Flügel gestutzt.', 'Mit der Federmedaille lässt dich der Wächter am Nordtor passieren. Guten Flug, äh, gute Reise!', { sight: 0, items: [{ item: 'trank', n: 1 }] }),
  // --- Route 2: Knisterweg ---
  tr('otto', 'Wanderer', 'Otto', 'man', 'tr_worker', [['kiesling', 10], ['nagrotz', 11]], 280, 'Auf dem Knisterweg gilt: Wer mich sieht, muss kämpfen!', 'Du hast mich abgehängt!', 'Weiter nördlich liegt Tupperwil. Dort wird alles wiederverwertet. Wirklich alles.', { sight: 4 }),
  tr('mia', 'Göre', 'Mia', 'girl', 'tr_girl', [['piepsel', 10], ['blitzel', 11]], 280, 'Mein Blitzel ist das schnellste Monster weit und breit!', 'So schnell verloren...', 'Blitzel sind selten. Im Gras von Route 1 habe ich meins gefunden.', { sight: 3 }),
  tr('jonas', 'Teenie', 'Jonas', 'teen', 'tr_teen', [['tuetli', 11], ['schlinger', 11]], 300, 'Yo! Hast du meine Tüte gesehen? Ach, da ist sie ja. Kampf!', 'Voll unfair, Mann.', 'Plastik-Monster lachen über Wasser und Pflanzen. Feuer und Fäuste mögen sie gar nicht.', { sight: 3 }),
  tr('kim', 'Knirps', 'Kim', 'kid', 'tr_boy', [['krabbli', 10], ['krabbli', 10], ['panzerit', 12]], 260, 'Ich hab die meisten Käfer von allen! Guck!', 'Meine schönen Käfer...', 'Krabbli entwickelt sich schon ganz früh. Dann hat es einen richtigen Panzer!', { sight: 3 }),
  // --- Arena Tupperwil (Plastik) ---
  tr('rolf', 'Recycler', 'Rolf', 'worker', 'tr_worker', [['tuetli', 11], ['flaschi', 12]], 420, 'Bei uns wird nichts weggeworfen. Ausser dir, aus der Arena!', 'Ab in die Tonne mit mir...', 'Sortier deine Attacken gut: Feuer schmilzt Plastik, Kampf und Gestein zerdrücken es.', { sight: 4 }),
  tr('tara', 'Recyclerin', 'Tara', 'worker', 'tr_worker', [['flaschi', 12], ['tuetli', 12], ['tuetli', 12]], 450, 'Drei Tonnen, drei Monster, null Chancen für dich!', 'Falsch sortiert...', 'Polly sammelt seit Jahren jede Tüte, die der Wind herweht.', { sight: 4 }),
  tr('polly', 'Leiterin', 'Polly', 'polly', 'tr_polly', [['tuetli', 11], ['flaschi', 12], ['folion', 13]], 1900, 'Willkommen in der Arena von Tupperwil! Ich bin Polly.\n\nMeine Monster halten hundert Jahre und länger. Mal sehen, wie lange DU durchhältst!', 'Unverwüstlich bist du also auch. Respekt!', 'Die Recyclingmedaille öffnet dir den Schrottpfad nach Osten. Aber pass auf die Müllsäcke auf – die platzen!', { sight: 0, items: [{ item: 'trank', n: 1 }] }),
  // --- Route 3: Schrottpfad ---
  tr('zoe', 'Punk', 'Zoe', 'punk', 'tr_teen', [['gueselsack', 17], ['schlinger', 17]], 480, 'Müll ist die schönste Kunst! Und du stehst mir im Bild!', 'Voll der Abturn.', 'Ein Güselsack ist erst besiegt, wenn auch der Müll darin besiegt ist. Krass, oder?', { sight: 3 }),
  tr('hans', 'Arbeiter', 'Hans', 'worker', 'tr_worker', [['buddler', 16], ['kiesling', 17], ['grabator', 18]], 520, 'Feierabend? Erst wenn ich dich besiegt habe!', 'Schicht im Schacht.', 'In Grubenau gräbt jeder. Sogar die Arenaleiterin ist von Bellstadt hierher umgezogen.', { sight: 4 }),
  tr('luca', 'Teenie', 'Luca', 'teen', 'tr_teen', [['blitzel', 18], ['folion', 19]], 540, 'Mein Folion hebt gleich ab – und du gleich mit!', 'Bruchlandung...', 'Tütli entwickelt sich auf Level 19. Lohnt sich!', { sight: 3 }),
  tr('kurt', 'Angler', 'Kurt', 'fisher', 'tr_worker', [['flaschi', 17], ['zwickel', 18]], 500, 'Im Schrotteich beisst nur Plastik an. Und ich!', 'Leine gerissen...', 'Mit der Angel fängst du Monster, die sonst niemand zu Gesicht bekommt.', { sight: 3 }),
  tr('maxx', 'Punk', 'Maxx', 'punk', 'tr_teen', [['gueselsack', 18], ['gueselsack', 19]], 560, 'Zwei Säcke voll Ärger, nur für dich!', 'Alles geplatzt...', 'Wenn der Sack platzt, hat der Müll nur noch halb so viel Kraft. Dann schnell draufhauen!', { sight: 4 }),
  // --- Arena Grubenau (Boden/Gestein) ---
  tr('karl', 'Gräber', 'Karl', 'digger', 'tr_digger', [['buddler', 17], ['kiesling', 17], ['grabator', 18]], 640, 'Halt! Zu Wanda kommst du nur über mich!', 'Verschüttet...', 'Boden-Monster mögen kein Wasser und keine Pflanzen. Aber sag das nicht weiter!', { sight: 4 }),
  tr('mona', 'Gräberin', 'Mona', 'digger', 'tr_digger', [['brockolit', 18], ['grabator', 19]], 680, 'Ich grabe dir eine Grube, aus der du nicht mehr herauskommst!', 'Selbst hineingefallen...', 'Wandas neuestes Monster ist ein Loch. Ja, wirklich. Ein Loch.', { sight: 4 }),
  tr('wanda', 'Leiterin', 'Wanda', 'leader', 'tr_leader', [['grabator', 16], ['brockolit', 17], ['bodenlos', 19]], 2600, 'Ich bin Wanda, die Leiterin der Arena von Grubenau!\n\nMeine Monster graben sich durch jeden Widerstand. Und mein neuestes verschlingt den Rest. Zeig mir, wie fest du deine Leine im Griff hast!', 'Stark! Du und deine Monster seid ein eingespieltes Team.', 'Mit der Buddelmedaille darfst du den Bergpfad hinauf nach Käsingen. Zieh dich warm an!', { sight: 0, items: [{ item: 'supertrank', n: 1 }] }),
  // --- Route 4: Alpsteig ---
  tr('alois', 'Senn', 'Alois', 'senn', 'tr_senn', [['kaesli', 23], ['kaesli', 24], ['frostel', 24]], 760, 'Auf meiner Alp gibt es nur Käse und Kämpfe!', 'Jetzt ist mir die Milch sauer geworden.', 'Käse-Monster schmelzen bei Feuer dahin. Und Käfer fressen sie einfach auf.', { sight: 4 }),
  tr('heidi', 'Sennerin', 'Heidi', 'senn', 'tr_senn', [['kaesli', 24], ['federix', 25]], 780, 'Holadrio! Hier oben hört dich niemand verlieren!', 'Das Echo lacht mich aus...', 'Im Schnee leben Frostel. Sie sind flink, aber Feuer mögen sie gar nicht.', { sight: 3 }),
  tr('beat', 'Wanderer', 'Beat', 'man', 'tr_worker', [['frostel', 24], ['brockolit', 25]], 800, 'Der Berg ruft! Und er ruft: Kampf!', 'Abgestürzt.', 'Käsingen liegt gleich hinter dem Pass. Dort riecht man die Arena schon von weitem.', { sight: 4 }),
  tr('nora', 'Teenie', 'Nora', 'teen', 'tr_teen', [['hirnix', 24], ['spukel', 25], ['frostel', 25]], 820, 'Mein Hirnix hat vorhergesehen, dass du verlierst.', 'Es hat sich wohl verrechnet.', 'Spukel erscheinen nur an unheimlichen Orten. Zum Beispiel hier oben im Nebel.', { sight: 3 }),
  tr('lars', 'Knirps', 'Lars', 'kid', 'tr_boy', [['nagrotz', 24], ['panzerit', 24], ['voltigo', 25]], 700, 'Ich bin ganz alleine hier hochgewandert! Kämpf mit mir!', 'Ich will zu meiner Mama.', 'Mein Voltigo war früher ein Blitzel. Auf Level 21 ist es plötzlich riesig geworden!', { sight: 3 }),
  // --- Arena Käsingen (Käse) ---
  tr('reto', 'Käser', 'Reto', 'senn', 'tr_senn', [['kaesli', 22], ['kaesli', 22], ['fonduro', 23]], 900, 'Wer zu Urs will, muss erst durch den Käsekeller!', 'Durchgefallen wie ein Loch im Käse.', 'Urs rührt sein Fondue seit dreissig Jahren. Es ist noch nie angebrannt.', { sight: 4 }),
  tr('vreni', 'Käserin', 'Vreni', 'senn', 'tr_senn', [['fonduro', 23], ['frostel', 23]], 940, 'Heiss und kalt – gleich weisst du nicht mehr, wo dir der Kopf steht!', 'Abgekühlt...', 'Gift und Käfer sind der Albtraum jedes Käsers.', { sight: 4 }),
  tr('urs', 'Leiter', 'Urs', 'urs', 'tr_urs', [['kaesli', 22], ['frostel', 23], ['fonduro', 24], ['fonduro', 26]], 3400, 'Grüezi! Ich bin Urs, Käsermeister und Leiter der Arena von Käsingen.\n\nBei mir wird nichts überstürzt. Guter Käse braucht Zeit – deine Niederlage auch.', 'Potz Blitz! Du hast mir die Löcher aus dem Käse gekämpft.', 'Die Löchermedaille gehört dir. Im Westen liegt Amtshausen. Nimm dir etwas zu lesen mit – dort dauert alles ewig.', { sight: 0, items: [{ item: 'supertrank', n: 1 }] }),
  // --- Route 5: Aktenallee ---
  tr('kunz', 'Beamter', 'Kunz', 'office', 'tr_office', [['stempli', 29], ['stempli', 30], ['paragraf', 31]], 1100, 'Haben Sie eine Kampfgenehmigung? Nein? Dann kämpfen wir eben ohne!', 'Das wird ein Nachspiel haben. Schriftlich.', 'Büro-Monster schlafen nie ein. Aber Wasser, Feuer und Wind bringen jede Akte durcheinander.', { sight: 4 }),
  tr('jo', 'Punk', 'Jo', 'punk', 'tr_teen', [['gueselmob', 30], ['schlinger', 31], ['folion', 31]], 1050, 'Ordnung ist was für Spiesser! Ich mach hier Unordnung!', 'Aufgeräumt...', 'Mein Güselmob war mal ein Sack. Hab ihn nach dem Platzen angeleint. Geht!', { sight: 3 }),
  tr('ole', 'Matrose', 'Ole', 'sailor', 'tr_worker', [['flaschi', 30], ['zwickel', 31], ['frostel', 31]], 1080, 'Ahoi! Ich hab mich verlaufen. Kämpfen wir, bis mir der Weg einfällt!', 'Mann über Bord!', 'Im Brunnen von Amtshausen soll ein Drakling gesehen worden sein. Seemannsgarn? Wer weiss.', { sight: 3 }),
  tr('finn', 'Teenie', 'Finn', 'teen', 'tr_teen', [['glimmi', 30], ['discora', 32]], 1120, 'Meine Monster sind die Stars jeder Party!', 'Die Party ist vorbei.', 'Glitzer blendet Geister, Drachen und Psycho-Monster. Im Dreck wird er aber stumpf.', { sight: 3 }),
  tr('gerda', 'Beamtin', 'Gerda', 'office', 'tr_office', [['hirnix', 31], ['paragraf', 32]], 1150, 'Ihr Anliegen wird bearbeitet. Bitte kämpfen Sie so lange.', 'Abgelehnt?! Mein eigener Antrag?!', 'Der Amtsleiter Dr. Stempel hat noch nie einen Kampf ohne Formular begonnen.', { sight: 4 }),
  // --- Arena Amtshausen (Büro/Glitzer) ---
  tr('egli', 'Beamter', 'Egli', 'office', 'tr_office', [['stempli', 27], ['paragraf', 28], ['paragraf', 28]], 1300, 'Schalter 1! Bitte ziehen Sie eine Niederlage!', 'Schalter vorübergehend geschlossen.', 'Geister haben im Amt keine Wirkung. An die glaubt hier nämlich keiner.', { sight: 4 }),
  tr('ida', 'Beamtin', 'Ida', 'office', 'tr_office', [['glimmi', 27], ['discora', 28], ['hirnix', 29]], 1350, 'Schalter 2! Hier wird mit Glanz und Gloria abgefertigt!', 'Der Glanz ist ab.', 'Dr. Stempel feiert heimlich gern. Daher die Discokugel im Büro.', { sight: 4 }),
  // --- Route 6: Nebelpfad ---
  tr('luna', 'Medium', 'Luna', 'medium', 'tr_medium', [['socki', 31], ['kissi', 31], ['orakli', 32]], 1400, 'Die Kugel hat mir verraten, dass du kommst. Und dass du verlierst!', 'Die Kugel hat wohl einen Sprung.', 'Im Nebel verliert man leicht eine Socke. Daraus werden hier Monster.', { sight: 3 }),
  tr('nico', 'Geisterfan', 'Nico', 'ghostfan', 'tr_boy', [['spukel', 31], ['nebling', 32]], 1350, 'Buuuh! Hab ich dich erschreckt? Nein? Dann kämpfen wir eben!', 'Jetzt hab ICH mich erschreckt.', 'Unter dem Laken bin ich gar kein Geist. Aber sag das nicht weiter.', { sight: 3 }),
  tr('rob', 'Teenie', 'Rob', 'teen', 'tr_teen', [['bohrox', 32], ['fungor', 32], ['voltigo', 32]], 1450, 'Ich hab mich im Nebel verlaufen. Schuld bist bestimmt du!', 'Und jetzt hab ich auch noch verloren.', 'Geist-Monster lachen über normale Attacken. Nimm lieber Geist oder Käse!', { sight: 4 }),
  tr('cleo', 'Medium', 'Cleo', 'medium', 'tr_medium', [['albtraum', 32], ['geniux', 33]], 1500, 'Ich sehe ... ich sehe ... einen Kampf in deiner Zukunft!', 'Das habe ich nicht kommen sehen.', 'Selma, die Arenaleiterin, schläft nie. Sagt man. Ich habe sie noch nie gähnen sehen.', { sight: 3 }),
  // --- Arena Nebelmoor (Geist/Psycho) ---
  tr('vera', 'Medium', 'Vera', 'medium', 'tr_medium', [['lakengraf', 32], ['sockrates', 32]], 1600, 'Die Geister flüstern mir deine Schwächen zu!', 'Sie haben geflunkert.', 'Käfer und Geister setzen Psycho-Monstern zu. Glitzer blendet beide.', { sight: 4 }),
  tr('kaspar', 'Geisterfan', 'Kaspar', 'ghostfan', 'tr_boy', [['albtraum', 32], ['nebling', 32], ['orakli', 33]], 1650, 'Huhuuu! Zittere, Sterblicher!', 'Ich zittere ja selber.', 'In der Arena brennen hundert Kerzen. Niemand weiss, wer sie anzündet.', { sight: 4 }),
  tr('selma', 'Leiterin', 'Selma', 'selma', 'tr_selma', [['sockrates', 32], ['geniux', 33], ['lakengraf', 33], ['albtraum', 35]], 6000, 'Willkommen im Nebel, Leinenmeister. Ich bin Selma.\n\nMeine Monster kommen aus Träumen und alten Wäschekörben. Zeig mir, ob du auch im Dunkeln die Leine findest.', 'Der Nebel lichtet sich ... du hast gewonnen.', 'Die Spukmedaille gehört dir. Nun kennst du jede Arena dieses Landes. Schlaf gut – falls du dich noch traust.', { sight: 0, items: [{ item: 'hypertrank', n: 1 }] }),
  // --- Kampfschule Amtshausen: drei Kämpfe ohne Pause (wiederholbar) ---
  tr('dojo1', 'Schüler', 'Timon', 'teen', 'tr_teen', [['scherox', 33], ['nagrotz', 33], ['federix', 33]], 800, '', 'Stark! Aber das war erst der Anfang.', '', { sight: 0, repeatable: true }),
  tr('dojo2', 'Schülerin', 'Ronja', 'girl', 'tr_girl', [['voltigo', 34], ['glaziel', 34], ['bohrox', 34]], 1000, '', 'Uff. Jetzt kommt die Meisterin.', '', { sight: 0, repeatable: true }),
  tr('dojo3', 'Meisterin', 'Kira', 'leader', 'tr_leader', [['wuergon', 35], ['fungor', 35], ['drakor', 36], ['scherox', 36]], 2500, '', 'Verbeugung. Du hast die Kampfschule bezwungen.', '', { sight: 0, repeatable: true }),
  // Die drei Wächter der Kriegergruft (Suche nach dem Goldband)
  tr('gruft1', 'Wächter', 'Erz', 'leader', 'tr_leader', [['bohrox', 39], ['grabator', 39], ['panzerit', 40]], 1500, '', 'Du stehst fest. Die erste Prüfung ist bestanden.', '', { sight: 0 }),
  tr('gruft2', 'Wächter', 'Sturm', 'leader', 'tr_leader', [['federix', 40], ['voltigo', 40], ['scherox', 41]], 1500, '', 'Du schlägst hart. Die zweite Prüfung ist bestanden.', '', { sight: 0 }),
  tr('gruft3', 'Wächter', 'Glut', 'leader', 'tr_leader', [['vulkanis', 41], ['drakor', 41], ['wuergon', 42]], 2000, '', 'Du siegst. Die dritte Prüfung ist bestanden.', '', { sight: 0 }),
  tr('stempel', 'Chef', 'Dr. Stempel', 'stempel', 'tr_stempel', [['paragraf', 27], ['discora', 28], ['drakling', 29], ['paragraf', 31]], 5000, 'Ich bin Dr. Stempel, Amtsleiter von Amtshausen und Leiter dieser Arena.\n\nIhr Antrag auf einen Arenakampf wurde nach nur drei Jahren genehmigt. Bitte hier unterschreiben. Und hier. Und jetzt: Kampf!', 'Unerhört! Das... das stempele ich Ihnen ab. GENEHMIGT!', 'Sie halten nun alle fünf Medaillen. Damit sind Sie amtlich beglaubigter LEINENMEISTER. Herzlichen Glückwunsch!', { sight: 0, items: [{ item: 'supertrank', n: 1 }] }),
  // --- Version 1.3: Trainer der fünf Zwischenrouten (Level steigen sanft: nie mehr als 5 über der Etappe davor) ---
  tr('n2a', 'Hundefan', 'Bea', 'girl', 'tr_girl', [['wuschel', 9], ['wuschel', 10]], 240, 'Sitz! Platz! Kampf!', 'Aus! Pfui! Na gut, du hast gewonnen.', 'Wuschel findet man hier im hohen Gras. Sie haaren fürchterlich.'),
  tr('n2b', 'Käferfan', 'Linus', 'kid', 'tr_boy', [['summsi', 9], ['krabbli', 9], ['krabbli', 10]], 230, 'Guck mal, was ich alles gefangen habe!', 'Jetzt sind alle müde.', 'Summsi sind zu rund zum Fliegen. Sie tun es trotzdem.'),
  tr('n2c', 'Wanderer', 'Gustav', 'man', 'tr_worker', [['nagri', 10], ['piepsel', 10]], 260, 'Der Wiesenpfad ist der schönste Weg der Welt. Und der kämpferischste!', 'Die Aussicht ist trotzdem schön.', 'Weiter nördlich beginnt der Knisterweg nach Tupperwil.'),
  tr('n2d', 'Näherin', 'Nadja', 'woman', 'tr_girl', [['schnippi', 10], ['tuetli', 11]], 300, 'Schnipp, schnapp! Mein Schnippi schneidet alles zu!', 'Verschnitten ...', 'Schnippi hat Griffe aus Plastik und Klingen aus Stahl. Stahl ist stark gegen Plastik, Gestein, Eis und Glitzer.'),
  tr('n3a', 'Gärtner', 'Anton', 'worker', 'tr_worker', [['stachli', 13], ['pilzling', 13], ['stachli', 14]], 380, 'Betreten der Hecken verboten! Kämpfen erlaubt!', 'Da ist mir was über den Kopf gewachsen.', 'In den Hecken wohnen Stachli. Fass sie besser nicht an.'),
  tr('n3b', 'Coiffeuse', 'Rosi', 'woman', 'tr_girl', [['schnippi', 14], ['schnippi', 14]], 400, 'Waschen, schneiden, verlieren! Der Nächste, bitte!', 'Oh je. Die Frisur sitzt nicht.', 'Im Rasthaus gleich nebenan pflegen sie deine Animoras gesund.'),
  tr('n3c', 'Maler', 'Pablo', 'man', 'tr_worker', [['kleckso', 13], ['kleckso', 15]], 420, 'Halt still! Du bist mein nächstes Kunstwerk!', 'Verkleckst.', 'Kleckso spritzt Tinte ins Gesicht. Dann trifft man kaum noch.'),
  tr('n3d', 'Teenie', 'Yara', 'teen', 'tr_teen', [['doesli', 14], ['summsi', 14], ['wuschel', 15]], 410, 'In diesem Heckenlabyrinth kenne nur ich mich aus!', 'Okay, du kennst dich auch aus.', 'Hinter den Hecken liegt Route 3, dann kommt Grubenau.'),
  tr('n4a', 'Mineur', 'Franz', 'digger', 'tr_digger', [['murmel', 19], ['kiesling', 20], ['knolli', 20]], 600, 'Am Geröllhang rollt alles bergab. Du auch!', 'Jetzt bin ich selber gerollt.', 'Murmeln entwickeln sich spät, aber dann glitzert der ganze Berg.'),
  tr('n4b', 'Bäuerin', 'Trudi', 'senn', 'tr_senn', [['knolli', 20], ['knolli', 21]], 620, 'Hände weg von meinen Kartoffeln!', 'Na gut. Nimm dir eine.', 'Aus einem Knolli wird mit Level 28 ein Röstor. Aussen knusprig, innen heiss.'),
  tr('n4c', 'Tüftler', 'Edi', 'worker', 'tr_worker', [['magno', 21], ['schraubi', 21]], 650, 'Achtung, mein Magno zieht dir den Gürtel aus!', 'Kurzschluss.', 'Magno klebt an allem, was aus Eisen ist. Auch an anderen Animoras.'),
  tr('n4d', 'Hundefan', 'Ben', 'boy', 'tr_boy', [['zottelux', 21], ['brummbar', 22]], 680, 'Mein Zottelux sieht nichts. Aber es riecht, dass du verlierst!', 'Es hat sich wohl verrochen.', 'Oben am Alpsteig liegt Schnee. Zieh dich warm an.'),
  tr('n5a', 'Ballonfan', 'Pia', 'girl', 'tr_girl', [['ballo', 25], ['ballo', 26], ['wolkli', 26]], 820, 'Meine Animoras sind federleicht. Dich blasen wir einfach weg!', 'Pffffft. Die Luft ist raus.', 'Plastik fängt im Feuer an zu brennen und zerbröselt im Wasser zu Mikroplastik. Pass auf deine Ballos auf.'),
  tr('n5b', 'Eisläufer', 'Sven', 'teen', 'tr_teen', [['tapsi', 25], ['frackel', 27]], 860, 'Auf dem Eis bin ich unschlagbar. Neben dem Eis eigentlich auch!', 'Ausgerutscht.', 'Tapsi werden mit Level 26 zu Frackel. Dann tragen sie Fliege.'),
  tr('n5c', 'Imker', 'Hugo', 'man', 'tr_worker', [['brummbar', 26], ['brummbar', 27], ['panzerit', 27]], 880, 'Psst! Meine Bienen schlafen. Jetzt nicht mehr. Kampf!', 'Die sind aber sauer auf mich.', 'Im Rasthaus am Wolkensteig gibt es heissen Tee. Und Heilung.'),
  tr('n5d', 'Pilotin', 'Amelie', 'woman', 'tr_girl', [['wolkli', 27], ['zeppox', 28]], 920, 'Bitte anschnallen, wir starten zum Kampf!', 'Notlandung.', 'Hinter dem Wolkensteig führt Route 5 hinunter nach Amtshausen.'),
  tr('n6a', 'Nachtwächter', 'Kuno', 'oldman', 'tr_worker', [['funzel', 30], ['lampyr', 31]], 1200, 'Hört, ihr Leut, und lasst euch sagen: Hier wird jetzt gekämpft!', 'Mir ist das Licht ausgegangen.', 'Am Laternenweg brennen die Lampen Tag und Nacht. Dahinter beginnt der Nebel.'),
  tr('n6b', 'Sprayer', 'Dario', 'punk', 'tr_teen', [['schmierax', 30], ['gueselmob', 31]], 1180, 'Die Wand da ist mein Meisterwerk. Und du bist die Unterschrift!', 'Übermalt.', 'Schmierax schreibt seinen Namen überall hin. Immer falsch.'),
  tr('n6c', 'Coiffeur', 'Enzo', 'man', 'tr_worker', [['zottelux', 31], ['schnappox', 31]], 1250, 'Ihr Haar! Furchtbar! Das schneiden wir im Kampf zurecht!', 'Mamma mia. Mein Kamm ist gebrochen.', 'Mein Meister Figaro frisiert in der ANIMORA-LIGA. Er schneidet schneller als sein Schatten.'),
  tr('n6d', 'Gärtnerin', 'Flora', 'senn', 'tr_senn', [['stachli', 31], ['fungor', 32]], 1300, 'Meine Hecken sind in Form. Bist du es auch?', 'Zurückgestutzt.', 'Hinter dem Tor beginnt Route 6. Nimm die Laterne mit.'),
  // --- Siegerstrasse: die letzten Trainer vor der Liga ---
  tr('sieg1', 'Ass', 'Mira', 'teen', 'tr_teen', [['gewittor', 34], ['frackel', 34], ['blechor', 35]], 1800, 'Nur die Besten kommen bis hierher. Und die Allerbesten an mir vorbei!', 'Du gehörst wohl dazu.', 'Die Liga hat vier Meister. Und dann kommt noch jemand.'),
  tr('sieg2', 'Ass', 'Thore', 'man', 'tr_worker', [['roestor', 34], ['magnatron', 35], ['kristallo', 35]], 1850, 'Sechs Medaillen? Zeig mal, ob sie echt sind!', 'Echt. Eindeutig echt.', 'Im Rasthaus am Ende der Strasse kannst du dich ausruhen.'),
  tr('sieg3', 'Drachenfan', 'Ilja', 'boy', 'tr_boy', [['wurmli', 35], ['drakling', 35], ['wurmli', 36]], 1900, 'Drachen sind die Stärksten! Auch die, die noch im Boden stecken!', 'Sie müssen noch wachsen.', 'Wurmli wird erst mit Level 38 zum Lindwurm. Geduld.'),
  tr('sieg4', 'Ass', 'Greta', 'medium', 'tr_medium', [['lampyr', 35], ['nebulor', 36], ['orakulon', 36]], 1950, 'Mein Orakulon wusste, dass du kommst. Es hat mir aber nicht gesagt, wie es ausgeht.', 'Jetzt weiss ich es.', 'Meisterin Lin kämpft mit Drachen und Geistern. Glitzer und Eis helfen.'),
  tr('sieg5', 'Veteranin', 'Olga', 'leader', 'tr_leader', [['vulkanis', 36], ['hydrax', 36], ['waldkron', 37]], 2200, 'Ich habe die Liga dreimal fast gewonnen. Fast! An mir kommst du nicht vorbei.', 'Viermal fast.', 'Am Ende der Liga wartet nicht, wen du erwartest.'),
  // --- Die Animora-Liga: vier Meister, dann der Rivale ... und seine Mama ---
  tr('liga1', 'Meister', 'Figaro', 'figaro', 'tr_figaro', [['zottelux', 35], ['blechor', 35], ['bohrox', 36], ['schnappox', 36], ['scherox', 37]], 4000, 'Willkommen im Salon Figaro! Ich bin der Meister der scharfen Klingen.\n\nSchnipp, schnapp, und der Kampf ist ab!', 'Mamma mia! Meine schöne Frisur!', '', { sight: 0, ai: 'smart', items: [{ item: 'hypertrank', n: 1 }] }),
  tr('liga2', 'Meisterin', 'Frieda', 'frieda', 'tr_frieda', [['frackel', 37], ['glaziel', 37], ['hydrax', 38], ['nebulor', 38], ['schmierax', 39]], 4500, 'Ahoi! Kapitänin Frieda, Meisterin von Eis und Wasser.\n\nBei mir geht jeder baden. Kalt.', 'Mann über Bord – und das bin ich.', '', { sight: 0, ai: 'smart', items: [{ item: 'hypertrank', n: 1 }] }),
  tr('liga3', 'Meister', 'Volt', 'volt', 'tr_volt', [['voltigo', 39], ['bohrox', 39], ['discora', 40], ['magnatron', 40], ['gewittor', 41]], 5000, 'Ich bin Volt, Meister von Stahl und Strom.\n\nMeine Maschinen laufen wie geschmiert. Du gleich nicht mehr.', 'Sicherung durchgebrannt.', '', { sight: 0, ai: 'smart', items: [{ item: 'hypertrank', n: 2 }] }),
  tr('liga4', 'Meisterin', 'Lin', 'lin', 'tr_lin', [['lakengraf', 41], ['sockrates', 41], ['lindwurm', 42], ['drakor', 42], ['schlundor', 43]], 5500, 'Ich bin Lin. Drachen und Geister folgen mir aufs Wort.\n\nHinter mir wartet nur noch einer. Aber an mir kommt niemand vorbei.', 'Die Drachen verneigen sich. Geh.', '', { sight: 0, ai: 'smart', items: [{ item: 'hypertrank', n: 2 }] }),
  tr('mama', 'Mama von', '{RIVAL}', 'mama', 'tr_mama', [['zottelux', 45], ['brummbar', 45], ['frackel', 46], ['kristallo', 46], ['lindwurm', 47], ['mamabaer', 48]], 12000, '', 'Na also. Geht doch. Du bist wirklich gut, Kind.', '', { sight: 0, ai: 'smart', items: [{ item: 'hypertrank', n: 3 }] }),
  // Version 1.4: Sturmwald (hinter der Siegerstrasse)
  tr('wald1', 'Rangerin', 'Sina', 'woman', 'tr_girl', [['federix', 37], ['gewittor', 38]], 2300, 'Im Sturmwald fängt man kein Animora. Man verdient sich seinen Respekt!', 'Respekt. Den hast du dir verdient.', 'Oben bei den Ruinen thront es: der Hirsch mit der Blitzkrone.'),
  tr('wald2', 'Sturmjäger', 'Ole', 'punk', 'tr_teen', [['voltigo', 37], ['magnatron', 38], ['discora', 38]], 2400, 'Ich warte seit Wochen auf den perfekten Blitz. Und du stehst mir im Licht!', 'Wie vom Blitz getroffen ...', 'DONRATH folgt nur einer MEISTERLEINE. Mit allem anderen lacht es dich aus.')
];

const has = g => [{ k: 'hasBadge', gym: g }];
const shops = [
  { id: 'shop_bellstadt', name: 'Leinenladen Bellstadt', stock: [{ item: 'leine' }, { item: 'trank' }, { item: 'gegengift' }, { item: 'hundepfeife' }, { item: 'stadtplan' }, { item: 'starkleine', cond: has('gym1') }, { item: 'supertrank', cond: has('gym1') }, { item: 'leckerli', cond: has('gym1') }] },
  { id: 'shop_tupperwil', name: 'Dosenladen Tupperwil', stock: [{ item: 'leine' }, { item: 'starkleine' }, { item: 'trank' }, { item: 'supertrank' }, { item: 'gegengift' }, { item: 'allheiler' }, { item: 'hundepfeife' }, { item: 'leckerli' }, { item: 'duftspray' }, { item: 'beleber', cond: has('gym2') }] },
  { id: 'shop_grubenau', name: 'Kramladen Grubenau', stock: [{ item: 'leine' }, { item: 'starkleine' }, { item: 'supertrank' }, { item: 'allheiler' }, { item: 'beleber' }, { item: 'hundepfeife' }, { item: 'leckerli' }, { item: 'duftspray' }, { item: 'heimleine' }, { item: 'profileine', cond: has('gym3') }] },
  { id: 'shop_kaesingen', name: 'Käselädeli Käsingen', stock: [{ item: 'kraftriegel' }, { item: 'starkleine' }, { item: 'profileine' }, { item: 'kaeseschnitte' }, { item: 'supertrank' }, { item: 'allheiler' }, { item: 'beleber' }, { item: 'leckerli' }, { item: 'heimleine' }, { item: 'hypertrank', cond: has('gym4') }] },
  { id: 'shop_nebelmoor', name: 'Nebelkrämer Nebelmoor', stock: [{ item: 'kraftriegel' }, { item: 'profileine' }, { item: 'hypertrank' }, { item: 'kaeseschnitte' }, { item: 'allheiler' }, { item: 'beleber' }, { item: 'hundepfeife' }, { item: 'leckerli' }, { item: 'duftspray' }, { item: 'heimleine' }, { item: 'topbeleber' }, { item: 'kraftfutter' }, { item: 'meisterleine', cond: has('gym6') }] },
  { id: 'shop_amtshausen', name: 'Amtskiosk Amtshausen', stock: [{ item: 'kraftriegel' }, { item: 'profileine' }, { item: 'hypertrank' }, { item: 'kaeseschnitte' }, { item: 'allheiler' }, { item: 'beleber' }, { item: 'hundepfeife' }, { item: 'duftspray' }, { item: 'heimleine' }, { item: 'kraftfutter', cond: has('gym5') }, { item: 'meisterleine', cond: has('gym5') }] },
  { id: 'shop_liga', name: 'Liga-Kiosk', stock: [{ item: 'meisterleine' }, { item: 'hypertrank' }, { item: 'allheiler' }, { item: 'topbeleber' }, { item: 'kraftriegel' }, { item: 'beleber' }] },
];

const party = [{ k: 'hasParty' }], noParty = 'Ohne ein eigenes Monster hast du in der Arena nichts verloren!';
const gyms = [
  {
    id: 'gym1', name: 'Arena von Bellstadt', map: 'arena', leader: 'falk', trainers: ['vroni', 'till'], badge: { name: 'Federmedaille', sprite: 'badge_feder' },
    entryCond: party, entryDenied: noParty, needTrainers: true, leaderDenied: 'Falk: Nicht so stürmisch! Beweise dich zuerst gegen meine beiden Vogelfans.',
    rewards: [{ k: 'giveItem', item: 'starkleine', n: 3 }],
    winText: 'Falk: Die Federmedaille gehört dir! Im Leinenladen gibt es jetzt neue Ware für dich, und der Weg nach Norden steht dir offen.'
  },
  {
    id: 'gym2', name: 'Arena von Tupperwil', map: 'arena2', leader: 'polly', trainers: ['rolf', 'tara'], badge: { name: 'Recyclemedaille', sprite: 'badge_recycling' },
    entryCond: has('gym1'), entryDenied: 'Die Tür klemmt. Auf einem Zettel steht: „Zutritt nur mit Federmedaille.“', needTrainers: true, leaderDenied: 'Polly: Erst sortieren, dann kämpfen! Besiege zuerst meine beiden Recycler.',
    rewards: [{ k: 'giveItem', item: 'supertrank', n: 3 }],
    winText: 'Polly: Die Recyclemedaille ist aus hundert Prozent Altplastik. Trag sie mit Stolz! Der Schrottpfad im Osten ist jetzt offen.'
  },
  {
    id: 'gym3', name: 'Arena von Grubenau', map: 'arena3', leader: 'wanda', trainers: ['karl', 'mona'], badge: { name: 'Buddelmedaille', sprite: 'badge_buddel' },
    entryCond: has('gym2'), entryDenied: 'Ein Schild: „Einsturzgefahr! Zutritt nur mit Recyclemedaille.“', needTrainers: true, leaderDenied: 'Wanda: Langsam! Beweise dich zuerst gegen meine beiden Gräber.',
    rewards: [{ k: 'giveItem', item: 'profileine', n: 2 }],
    winText: 'Wanda: Die Buddelmedaille gehört dir! Der Bergpfad im Norden führt nach Käsingen. Zieh dich warm an.'
  },
  {
    id: 'gym4', name: 'Arena von Käsingen', map: 'arena4', leader: 'urs', trainers: ['reto', 'vreni'], badge: { name: 'Löchermedaille', sprite: 'badge_loch' },
    entryCond: has('gym3'), entryDenied: 'Der Käsekeller ist verriegelt. Zutritt nur mit Buddelmedaille.', needTrainers: true, leaderDenied: 'Urs: Nur nicht hetzen. Erst der Keller, dann der Meister.',
    rewards: [{ k: 'giveItem', item: 'kaeseschnitte', n: 5 }],
    winText: 'Urs: Die Löchermedaille! Jedes Loch ist echt, das garantiere ich. Im Westen wartet Amtshausen auf dich.'
  },
  {
    id: 'gym5', name: 'Arena von Amtshausen', map: 'arena5', leader: 'stempel', trainers: ['egli', 'ida'], badge: { name: 'Stempelmedaille', sprite: 'badge_stempel' },
    entryCond: has('gym4'), entryDenied: 'Am Eingang hängt ein Zettel: „Ohne Löchermedaille kein Termin.“', needTrainers: true, leaderDenied: 'Dr. Stempel: Sie waren noch nicht an Schalter 1 und Schalter 2. Bitte hinten anstellen.',
    rewards: [{ k: 'giveItem', item: 'meisterleine', n: 1 }],
    winText: 'Dr. Stempel: Hiermit bescheinige ich amtlich: {PLAYER} hat die Stempelmedaille verdient. Eine fehlt Ihnen noch – und dann wartet die ANIMORA-LIGA.'
  },
  {
    id: 'gym6', name: 'Arena von Nebelmoor', map: 'arena6', leader: 'selma', trainers: ['vera', 'kaspar'], badge: { name: 'Spukmedaille', sprite: 'badge_spuk' },
    entryCond: has('gym5'), entryDenied: 'Die Tür knarrt, geht aber nicht auf. Eine Stimme flüstert: „Erst die Stempelmedaille ...“', needTrainers: true, leaderDenied: 'Selma: Geduld. Erst mein Medium, dann mein Gespenst, dann ich.',
    rewards: [{ k: 'giveItem', item: 'hypertrank', n: 3 }, { k: 'setFlag', flag: 'spukmeister', value: true }],
    winText: 'Selma: Die Spukmedaille. Sie leuchtet im Dunkeln – sehr praktisch, wenn man nachts aufs Klo muss.\n\nDu hast nun alle sechs Medaillen! Im Osten von Nebelmoor beginnt die SIEGERSTRASSE. An ihrem Ende wartet die ANIMORA-LIGA.'
  }
];

const quests = [
  { id: 'glocke', name: 'Omas Glöckchen', desc: 'Suche das Glöckchen auf Route 1 und bring es Oma Hilde.', rewards: [{ k: 'giveItem', item: 'starkleine', n: 3 }] },
  { id: 'muell', name: 'Putzaktion', desc: 'Bring auf dem Schrottpfad einen GÜSELSACK zum Platzen und melde es dem Bürgermeister.', rewards: [{ k: 'giveItem', item: 'profileine', n: 2 }, { k: 'giveMoney', n: 800 }] },
  { id: 'loch', name: 'Das Loch im Feld', desc: 'Sieh dir das seltsame Loch im Rübenfeld bei Grubenau an.', rewards: [{ k: 'giveItem', item: 'supertrank', n: 3 }] },
  { id: 'akte', name: 'Formular A38', desc: 'Finde das Formular auf Route 5 und bring es zum Amt.', rewards: [{ k: 'giveItem', item: 'meisterleine', n: 1 }] },
  { id: 'dojo', name: 'Kampfschule', desc: 'Besiege in der Kampfschule von Amtshausen drei Trainer hintereinander – ohne Pause dazwischen.', rewards: [{ k: 'giveItem', item: 'topbeleber', n: 2 }, { k: 'giveItem', item: 'kraftfutter', n: 1 }, { k: 'giveItem', item: 'goldknochen', n: 1 }] },
  { id: 'goldband', name: 'Das Goldband', desc: 'RAMBOSS fehlt das Goldband seines ersten Meisters. Folge den Hinweisen bis in die Gruft des Faustordens.', rewards: [{ k: 'giveItem', item: 'goldband', n: 1 }, { k: 'giveItem', item: 'kraftriegel', n: 2 }, { k: 'giveItem', item: 'goldknochen', n: 1 }] },
  { id: 'liga', name: 'Die Animora-Liga', desc: 'Besiege in der Liga am Ende der Siegerstrasse die vier Meister – und wer auch immer danach noch kommt.', rewards: [{ k: 'giveItem', item: 'goldknochen', n: 3 }, { k: 'giveMoney', n: 20000 }] },
  { id: 'quiz', name: 'Das grosse Quiz', desc: 'Beantworte beim Quizmeister in Amtshausen drei Fragen richtig.', rewards: [{ k: 'giveItem', item: 'leckerli', n: 5 }, { k: 'giveMoney', n: 1000 }] },
  { id: 'socke', name: 'Die zweite Socke', desc: 'Ein Kind in Nebelmoor vermisst eine Socke. Leine ein SOCKI an und zeig es ihm.', rewards: [{ k: 'giveItem', item: 'profileine', n: 3 }, { k: 'giveMoney', n: 1500 }] },
  { id: 'velo', name: 'Das Velo', desc: 'Finde Lias Velo am Schrottpfad, sammle 5 Veloteile und bring alles in die Velowerkstatt von Tupperwil.', rewards: [] }
];

const meta = {
  id: 'leinenmeister11', title: 'Animora – Morgenrot', subtitle: 'MORGENROT',     // neue ID seit 1.1.0: die Welt wurde umgebaut, Spielstände der Versionen 1.0.x passen nicht mehr und werden so einfach ignoriert author: '', revision: 1, savedAt: 0,
  startMap: 'zimmer', startX: 3, startY: 4, startDir: 'down', startMoney: 3000, playerCharset: 'hero',
  bikeCharset: 'bike',
  defaultName: 'LEO', defaultRival: 'RICO', dexFlag: 'has_dex', whiteoutLoss: 0.25, titleMonster: 'glutwelp',
  intro: 'Hallo! Willkommen in der Welt der Monster!\n\nIch bin Professor Leinweber. Man nennt mich den Leinen-Professor.\n\nÜberall in unserer Welt leben Monster. Wir fangen sie nicht ein – wir leinen sie an! Mit einer guten Hundeleine und viel Vertrauen werden sie zu treuen Gefährten.',
  outro: '{PLAYER}! Nimm die Leine fest in die Hand – dein grosses Abenteuer beginnt!',
  songs: { title: 'title', wild: 'kampf_wild', trainer: 'kampf_trainer', leader: 'kampf_leiter', victory: 'sieg', evolution: 'evolution' },
  // Schwierigkeitsstufen: enemy = Faktor für Trainer-Level, exp/catch/money = Faktoren, loss = Geldverlust bei Niederlage, ai = dumb|normal|sharp
  difficulties: [
    { id: 'leicht', name: 'EINFACH', desc: 'Gegner sind schwächer, dein Team lernt schneller und Monster lassen sich leichter anleinen.', enemy: 0.85, exp: 1.5, catch: 1.5, money: 1.25, loss: 0, ai: 'dumb' },
    { id: 'mittel', name: 'MITTEL', desc: 'Die ausgewogene Standardstufe.', enemy: 1, exp: 1, catch: 1, money: 1, loss: 0.25, ai: 'normal' },
    { id: 'schwer', name: 'SCHWIERIG', desc: 'Gegner sind stärker und schlauer, Niederlagen kosten das halbe Geld.', enemy: 1.12, exp: 0.9, catch: 0.8, money: 0.9, loss: 0.5, ai: 'sharp' }
  ],
  testTeam: [{ species: 'glutwelp', level: 12 }, { species: 'quappel', level: 10 }]
};

module.exports = { types, typeChart, moves, monsters, items, trainers, shops, gyms, quests, meta };
