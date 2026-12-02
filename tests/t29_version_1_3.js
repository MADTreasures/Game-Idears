// Version 1.3: Stufen EINFACH/MITTEL/SCHWIERIG, Stahl stark gegen Plastik, Plastik fängt Feuer / wird zu MIKROPLASTIK, 87 Animoras,
// fünf Zwischenrouten mit Rasthäusern, sanfte Levelkurve (nie mehr als 5 Level Sprung), Siegerstrasse, Animora-Liga
// und die Schlussszene: Der Rivale weint, seine Mama ist die Endgegnerin.
const { open, ff, press, mash, snap, montage, newGame } = require('./lib.js');
const ok = (c, msg) => { console.log((c ? 'PASS ' : 'FAIL ') + msg); if (!c) process.exitCode = 1; };
(async () => {
  const { browser, page, errors } = await open();
  const ev = (f, a) => page.evaluate(f, a);
  await ff(page, 20); await press(page, 'a', 10);
  // ---------- 1) Schwierigkeitsstufen ----------
  const diffs = await ev(() => DB.meta.difficulties.map(d => d.name).join('|'));
  ok(diffs === 'EINFACH|MITTEL|SCHWIERIG', 'Die drei Stufen heissen ' + diffs);
  await page.reload(); await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.ticks > 2); await ev(() => { Engine.manual = true; Opt.text = 2; });
  await newGame(page);
  await ev(() => {
    G.flags.has_starter = true; G.flags.has_dex = true; World.encCooldown = 1e9;
    window.__says = []; const o = UI.say; UI.say = function (t, opts) { window.__says.push(UI.subst(String(t))); return o.call(UI, t, opts); };
    window.__b = []; const bs = Battle.start; Battle.start = async function (cfg) { const rec = { tr: cfg.trainer && cfg.trainer.id, foes: cfg.enemy.map(m => m.species + ':' + m.level) }; window.__b.push(rec); rec.res = await bs.call(Battle, cfg); return rec.res; };
    window.__pick = async (pick, max) => { for (let i = 0; i < (max || 8000); i++) { if (!World.lock && !Battle.active && Gfx.fade === 0 && i > 8) return true; const top = UI.layers[UI.layers.length - 1]; if (top && top.o && top.o.items && pick) { const k = top.o.items.findIndex(it => pick.includes(typeof it === 'string' ? it : it.label)); if (k >= 0) top.sel = k; } if (i % 4 === 0) Input.pend.a = true; Engine.tick(); await LMDebug.yield(); } return false; };
    window.__use = async id => { const e = World.ents.find(e => e.def.id === id && !e.hidden); if (!e) return 'fehlt'; let at = null; for (const [dx, dy, dir] of [[0, 1, 'up'], [-1, 0, 'right'], [1, 0, 'left'], [0, -1, 'down']]) if (!World.blocked(e.x + dx, e.y + dy) && World.kindAt(e.x + dx, e.y + dy) !== 'water') { at = [e.x + dx, e.y + dy, dir]; break; } if (!at) return 'kein Platz'; World.enter(World.mapId, at[0], at[1], at[2]); await LMDebug.ff(3); const n0 = window.__says.length; Input.pend.a = true; await LMDebug.ff(4); await Bot.until(() => !World.lock && !Battle.active && Gfx.fade === 0 && !World.p.moving, 60000); return window.__says.slice(n0).join(' | '); };
    window.__vis = id => World.ents.some(e => e.def.id === id && !e.hidden);
    // Pflegerin über den Tresen ansprechen (wie ein Spieler: davor stehen, nach oben schauen)
    window.__nurse = async () => { const n0 = window.__says.length; if (!(await Bot.goto(3, 3))) return 'Tresen nicht erreichbar'; await Bot.talk('up'); await Bot.free(); return window.__says.slice(n0).join(' | '); };
  });
  const use = id => ev(id => window.__use(id), id);
  const go = async (map, x, y, dir) => { await ev(([m, x, y, d]) => { World.enter(m, x, y, d); }, [map, x, y, dir || 'down']); await ff(page, 5); };

  // ---------- 2) Stahl ("Metall") gegen Plastik; das Scheren-Animora ----------
  const st = await ev(() => { const f = (a, d) => Data.typeFactor(a, [d]); return { n: DB.types.length, schere: !!Data.idx.types.schere, stahlPl: f('stahl', 'plastik'), plSt: f('plastik', 'stahl'), sch: ['schnippi', 'schnappox'].map(id => Data.mon(id).types.join('/')).join(' '), evo: (Data.mon('schnippi').evolutions[0] || {}).to,
    crab: Data.mon('scherox').types.join('/') + ' ' + Data.move('superkante').type + ' ' + Data.move('scherenhieb').type, gone: ['kneifel', 'zangar', 'heckli', 'trimmor', 'pudelox'].filter(id => Data.idx.monsters[id]), moves: ['schnipp', 'kneifzange', 'schleifen', 'haarschnitt'].map(id => Data.move(id).type).join(), spr: ['kneifel', 'zangar', 'heckli', 'trimmor', 'pudelox'].filter(id => DB.sprites['mon_' + id + '_front']).length }; });
  ok(st.n === 20 && !st.schere, '20 Typen – einen eigenen Typ "Schere" gibt es nicht');
  ok(st.stahlPl === 2 && st.plSt === 0.5, 'STAHL (Metall) ist sehr effektiv gegen Plastik; Plastik richtet gegen Stahl wenig aus');
  ok(st.sch === 'plastik/stahl plastik/stahl' && st.evo === 'schnappox' && st.moves === 'stahl,stahl,stahl,stahl', 'Das Scheren-Animora SCHNIPPI (mit Entwicklung SCHNAPPOX) ist Plastik/Stahl; seine Scheren-Attacken zählen als Stahl');
  ok(st.gone.length === 0 && st.spr === 0 && st.crab === 'kampf/wasser kampf kampf', 'Kneifel, Zangar, Heckli, Trimmor und Pudelox sind entfernt (samt Bildern); die Krabbe ist wieder Kampf/Wasser');

  // ---------- 3) Plastik: fängt Feuer, zerbröselt im Wasser zu Mikroplastik ----------
  const pl = await ev(() => ({ rule: (Data.type('plastik').hitStatus || []).map(h => h.type + '>' + h.status).join(), st: STATUS.micro && STATUS.micro.name + '/' + STATUS.micro.tag, water: Data.typeFactor('wasser', ['plastik']), fire: Data.typeFactor('feuer', ['plastik']), folion: Object.values(Data.mon('folion').base).reduce((a, b) => a + b, 0), cure: Bag.useOnMon(Data.item('allheiler'), Object.assign(Mon.create('tuetli', 10), { status: 'micro' })).ok }));
  ok(pl.rule === 'feuer>burn,wasser>micro' && pl.st === 'Mikroplastik/MIK' && pl.cure, 'Neuer Status MIKROPLASTIK (' + pl.st + '); Regel für Plastik: ' + pl.rule + '; ALLHEILER hilft');
  ok(pl.water === 1 && pl.fire === 2 && pl.folion <= 320, 'Plastik ist anfälliger: Feuer sehr effektiv, Wasser nicht mehr abgeschwächt; FOLION ist schwächer (Wertesumme ' + pl.folion + ' statt 350)');
  const turn = async (mv, rnd) => {
    await ev(([mv, rnd]) => { const P = Battle.P(); P.hp = Mon.maxHp(P); Battle.E().moves = [{ id: 'knurrer', pp: 30 }]; window.__mv = mv; window.__n0 = window.__says.length; window.__rnd = Math.random; Math.random = () => rnd; }, [mv, rnd]);
    await press(page, 'a', 6); await ev(() => { const top = UI.layers[UI.layers.length - 1]; top.sel = Math.max(0, Battle.P().moves.findIndex(m => m.id === window.__mv)); }); await press(page, 'a', 4);
    await mash(page, "(!Battle.active) || (UI.layers.some(l => l.o && l.o.cols === 2) && UI.layers.length <= 2 && window.__says.length > window.__n0)", 3000);
    return ev(() => { Math.random = window.__rnd; const E = Battle.E(); return { txt: window.__says.slice(window.__n0).join(' | '), est: E.status, hp: E.hp, max: Mon.maxHp(E) }; });
  };
  const battle = (species, level) => ev(([s, l]) => { World.run(async () => { const e = Mon.create(s, l); window.__res = await Battle.start({ kind: 'wild', enemy: [e] }); await World.afterBattle(window.__res, false); }); }, [species, level]);
  const endBattle = async () => { await ev(() => { if (Battle.active) Battle.E().hp = 1; window.__mv = 'rempler'; }); await ev(() => Bot.until(() => !World.lock && !Battle.active && Gfx.fade === 0, 30000)); };
  await ev(() => { G.party = []; const m = Mon.create('nagri', 12); m.moves = [{ id: 'spritzer', pp: 30 }, { id: 'zuendler', pp: 30 }, { id: 'rempler', pp: 30 }]; Mon.give(m); World.enter('route5', 9, 9, 'down'); });
  await battle('gueselsack', 60); await mash(page, "Battle.active && UI.layers.some(l => l.o && l.o.cols === 2)", 2500);
  const w1 = await turn('spritzer', 0.5); await snap(page, 'Plastik wird nass: Mikroplastik');
  const lost1 = w1.max - w1.hp;
  ok(w1.est === 'micro' && /zerbröselt zu Mikroplastik/.test(w1.txt) && /zerbröselt weiter/.test(w1.txt), 'Wasser-Treffer auf Plastik: "' + (w1.txt.split(' | ').find(s => /Mikroplastik/.test(s)) || '') + '" – danach verliert es jede Runde LP');
  const dmgCheck = await ev(() => { const E = Battle.E(), P = Battle.P(), lv = P.level, mv = Data.move('rempler'); P.level = 100; setTimeout(() => { P.level = lv; }, 0); const a = Battle.calcDamage('p', mv, false, 1); E.status = ''; const b = Battle.calcDamage('p', mv, false, 1); E.status = 'micro'; return { a, b, tick: Math.max(1, Math.floor(Mon.maxHp(E) / 8)) }; });
  ok(dmgCheck.a > dmgCheck.b && Math.abs(dmgCheck.a - dmgCheck.b * 1.25) <= 1 && lost1 >= dmgCheck.tick, 'Mikroplastik: jede Runde 1/8 LP (' + dmgCheck.tick + ') und 25 % mehr Schaden (' + dmgCheck.b + ' -> ' + dmgCheck.a + ')');
  await endBattle();
  await battle('tuetli', 60); await mash(page, "Battle.active && UI.layers.some(l => l.o && l.o.cols === 2)", 2500);
  const f1 = await turn('zuendler', 0.5); await snap(page, 'Plastik fängt Feuer');
  ok(f1.est === 'burn' && /fängt Feuer/.test(f1.txt), 'Feuer-Treffer auf Plastik: "' + (f1.txt.split(' | ').find(s => /Feuer/.test(s)) || '') + '"');
  await endBattle();
  await battle('flaschi', 60); await mash(page, "Battle.active && UI.layers.some(l => l.o && l.o.cols === 2)", 2500);
  const fl = await turn('spritzer', 0.5);
  ok(fl.est === '' && /Riss/.test(fl.txt), 'FLASCHI bekommt vom Wasser-Treffer nur seinen Riss (es ist dann selbst Typ Wasser), kein Mikroplastik');
  await endBattle();
  await battle('kiesling', 60); await mash(page, "Battle.active && UI.layers.some(l => l.o && l.o.cols === 2)", 2500);
  const nw = await turn('spritzer', 0.5); ok(nw.est === '', 'Andere Typen bekommen von Wasser keinen Status'); await endBattle();

  // ---------- 4) 87 Animoras ----------
  const mons = await ev(() => {
    const wild = new Set(); DB.maps.forEach(m => m.encounters.forEach(t => t.slots.forEach(s => wild.add(s.species))));
    const got = new Set(wild); ['glutwelp', 'quappel', 'sprossel', 'ramboss', 'donrath', 'kiesling', 'flaschi'].forEach(x => got.add(x)); let grow = true; while (grow) { grow = false; for (const m of DB.monsters) if (got.has(m.id)) for (const e of m.evolutions) if (!got.has(e.to)) { got.add(e.to); grow = true; } if (got.has('gueselsack') && !got.has('gueselmob')) { got.add('gueselmob'); grow = true; } }
    // die 31 Neuen der Version 1.3 (Nr. 88 Donrath kam erst mit 1.4)
    const neu = DB.monsters.filter(m => m.no > 56 && m.no <= 87), nag = DB.sprites.mon_nagri_front.px.join();
    return { n: DB.monsters.length, nos: DB.monsters.every((m, i) => m.no === i + 1), neu: neu.length, evo: neu.filter(m => DB.monsters.some(x => x.evolutions.some(e => e.to === m.id))).length,
      noGet: DB.monsters.filter(m => !got.has(m.id)).map(m => m.id), art: neu.filter(m => ['front', 'back', 'icon', 'blink', 'ouch'].every(k => DB.sprites[m.sprites[k]]) && DB.sprites[m.sprites.front].px.join() !== nag).length,
      learn: neu.filter(m => m.learnset.length >= 6 && m.learnset.every((l, i) => Data.idx.moves[l.move] && (i === 0 || l.level >= m.learnset[i - 1].level))).length, moves: DB.moves.length,
      old3: ['nebling>nebulor', 'orakli>orakulon', 'bodenlos>schlundor'].every(s => { const [a, b] = s.split('>'); return Data.mon(a).evolutions.some(e => e.to === b); }), texts: neu.every(m => m.desc && m.kind && m.name.length <= 10 && m.kind.length <= 10) };
  });
  ok(mons.n === 88 && mons.nos && mons.neu === 31, mons.n + ' Animoras (31 neue in 1.3), Lexikon-Nummern lückenlos');
  ok(mons.evo >= 15 && mons.old3, mons.evo + ' der neuen sind Weiterentwicklungen; NEBLING, ORAKLI und BODENLOS haben jetzt eine zweite Stufe');
  ok(mons.noGet.length === 0, 'Jedes Animora ist im Spiel erhältlich (wild, geschenkt oder durch Entwicklung)' + (mons.noGet.length ? ' – fehlt: ' + mons.noGet.join() : ''));
  ok(mons.art === 31, 'Alle 31 neuen Animoras haben eigene Bilder (vorne, hinten, Menü, Blinzeln, getroffen): ' + mons.art + ' von 31');
  ok(mons.learn === 31 && mons.texts && mons.moves >= 144, 'Alle neuen haben mindestens 6 Attacken in aufsteigender Reihenfolge und Lexikontexte; ' + mons.moves + ' Attacken insgesamt');

  // ---------- 5) Zwischenrouten und Rasthäuser ----------
  const world = await ev(() => { const c = (a, d) => (Data.map(a).connections[d] || {}).map; return {
    chain: [c('bellstadt', 'north'), c('wiesenpfad', 'north'), c('tupperwil', 'east'), c('heckengasse', 'east'), c('grubenau', 'north'), c('geroellhang', 'north'), c('kaesingen', 'west'), c('wolkensteig', 'west'), c('amtshausen', 'south'), c('laternenweg', 'south'), c('nebelmoor', 'east')].join(' '),
    back: [c('route2', 'south'), c('route3', 'west'), c('route4', 'south'), c('route5', 'east'), c('route6', 'north')].join(' '),
    tr: ['wiesenpfad', 'heckengasse', 'geroellhang', 'wolkensteig', 'laternenweg', 'siegerstrasse'].map(id => { const m = Data.map(id); return m.npcs.filter(n => n.trainer).length + '/' + m.encounters.length; }).join(' '),
    old: ['route2:20x30', 'route3:38x14', 'route4:20x32', 'route5:38x14', 'route6:20x26', 'nebelmoor:26x20'].every(s => { const [id, d] = s.split(':'), m = Data.map(id); return m.w + 'x' + m.h === d; }), maps: DB.maps.length }; });
  ok(world.chain === 'wiesenpfad route2 heckengasse route3 geroellhang route4 wolkensteig route5 laternenweg route6 siegerstrasse', 'Zwischen jeder Stadt und der bisherigen Route liegt eine neue Route: ' + world.chain);
  ok(world.back === 'wiesenpfad heckengasse geroellhang wolkensteig laternenweg' && world.old, 'Der Rückweg stimmt; die bisherigen Karten haben ihre Grösse behalten (Spielstände bleiben gültig)');
  ok(world.tr === '4/1 4/1 4/1 4/1 4/1 5/1', 'Jede neue Route hat vier Trainer (Siegerstrasse fünf) und wilde Animoras: ' + world.tr);
  await ev(() => { G.party = []; for (const id of ['hydrax', 'waldkron', 'vulkanis', 'drakor', 'magnatron', 'kristallo']) Mon.give(Mon.create(id, 95)); G.badges = ['gym1', 'gym2', 'gym3', 'gym4', 'gym5', 'gym6']; });
  for (const [route, from, dir, rast] of [['heckengasse', 'tupperwil', 'east', 'rast1'], ['wolkensteig', 'kaesingen', 'west', 'rast2']]) {
    const edge = await ev(async ([from, dir, route]) => { World.enter(from, 12, 10, 'down'); await LMDebug.ff(5); return Bot.edge(dir, route); }, [from, dir, route]);
    await ev(() => { G.defeated = Object.assign(G.defeated, { n3a: 1, n3b: 1, n3c: 1, n3d: 1, n5a: 1, n5b: 1, n5c: 1, n5d: 1 }); G.party[0].hp = 1; });
    const inside = await ev(r => Bot.door(r), rast); await snap(page, 'Rasthaus ' + route);
    const txt = await ev(() => window.__nurse());
    ok(edge && inside && /topfit/.test(txt) && await ev(r => G.party[0].hp === Mon.maxHp(G.party[0]) && G.respawn.map === r, rast), 'Von ' + from + ' gelangt man auf die Route ' + route + '; ihr RASTHAUS heilt das Team und merkt sich den Ort');
  }

  // ---------- 6) Levelkurve: nie mehr als 5 Level Sprung ----------
  const curve = await ev(() => {
    const st = [['Route 1', 'timo lena sepp'], ['Arena 1', 'vroni till falk'], ['Rivale', 'rival2_a'], ['Wiesenpfad', 'n2a n2b n2c n2d'], ['Route 2', 'otto mia jonas kim'], ['Arena 2', 'rolf tara polly'], ['Heckengasse', 'n3a n3b n3c n3d'], ['Route 3', 'zoe hans luca kurt maxx'], ['Arena 3', 'karl mona wanda'], ['Rivale', 'rival3_a'],
      ['Geröllhang', 'n4a n4b n4c n4d'], ['Route 4', 'alois heidi beat nora lars'], ['Arena 4', 'reto vreni urs'], ['Wolkensteig', 'n5a n5b n5c n5d'], ['Route 5', 'kunz jo ole finn gerda'], ['Arena 5', 'egli ida stempel'], ['Rivale', 'rival4_a'], ['Laternenweg', 'n6a n6b n6c n6d'], ['Route 6', 'luna nico rob cleo'], ['Arena 6', 'vera kaspar selma'],
      ['Siegerstrasse', 'sieg1 sieg2 sieg3 sieg4 sieg5'], ['Liga 1', 'liga1'], ['Liga 2', 'liga2'], ['Liga 3', 'liga3'], ['Liga 4', 'liga4'], ['Mama', 'mama']];
    let prev = 0; const out = [], bad = [], missing = [];
    for (const [name, ids] of st) { let mx = 0, mn = 999; for (const id of ids.split(' ')) { if (!Data.idx.trainers[id]) { missing.push(id); continue; } for (const t of Data.trainer(id).team) { mx = Math.max(mx, t.level); mn = Math.min(mn, t.level); } } out.push(name + ' ' + mn + '-' + mx); if (prev && mx - prev > 5) bad.push(name + ' +' + (mx - prev)); if (prev && mx < prev - 2) bad.push(name + ' fällt um ' + (prev - mx)); prev = Math.max(prev, mx); }
    const wild = ['wiesenpfad:11', 'heckengasse:15', 'geroellhang:22', 'wolkensteig:28', 'laternenweg:32', 'siegerstrasse:37'].filter(s => { const [id, mx] = s.split(':'); return Data.map(id).encounters.some(t => t.slots.some(x => x.max > +mx)); });
    return { out: out.join(', '), bad, missing, wild, mama: Data.trainer('mama').team.map(t => t.species + ' ' + t.level).join(', ') };
  });
  ok(curve.missing.length === 0 && curve.bad.length === 0, 'Die Trainer-Level steigen von Etappe zu Etappe um höchstens 5: ' + curve.out + (curve.bad.length ? ' !! ' + curve.bad.join('; ') : ''));
  ok(curve.wild.length === 0, 'Wilde Animoras der neuen Routen sind nie stärker als die Trainer dort');

  // ---------- 7) Siegerstrasse: nur mit allen sechs Medaillen ----------
  await ev(() => { G.badges = ['gym1', 'gym2', 'gym3', 'gym4', 'gym5']; World.enter('nebelmoor', 20, 13, 'right'); });
  ok(await ev(async () => { await LMDebug.ff(5); return Bot.edge('east', 'siegerstrasse'); }), 'Im Osten von Nebelmoor beginnt die SIEGERSTRASSE'); await snap(page, 'Tor zur Siegerstrasse');
  const gate5 = await ev(() => ({ guard: window.__vis('torwart'), way: Bot.path(10, 7) }));
  const gtxt = await use('torwart');
  ok(gate5.guard && gate5.way === null && /sechs Medaillen/.test(gtxt), 'Mit fünf Medaillen versperrt der Torwächter den Weg: "' + gtxt + '"');
  await ev(() => { G.badges.push('gym6'); World.refresh(); });
  ok(await ev(() => !window.__vis('torwart') && window.__vis('torwart_ok') && Bot.path(10, 7) !== null), 'Mit allen sechs Medaillen ist der Weg frei');
  await ev(() => { window.__b.length = 0; });
  const walked = await ev(async () => { const w = World.map.warps.find(w => w.toMap === 'liga_halle'); const r = await Bot.goto(w.x, w.y + 1); return r && Object.keys(G.defeated).filter(k => /^sieg/.test(k)).length; });
  ok(walked === 5 && await ev(() => window.__b.filter(b => /^sieg/.test(b.tr)).every(b => b.res === 'win')), 'Auf dem Weg zur Liga stellen sich alle fünf Trainer der Siegerstrasse (' + await ev(() => window.__b.map(b => b.tr).join(' ')) + ')');
  await snap(page, 'Vor der Animora-Liga');

  // ---------- 8) Animora-Liga ----------
  ok(await ev(() => Bot.door('liga_halle')), 'Das Gebäude am Ende der Strasse ist die ANIMORA-LIGA'); await snap(page, 'Liga-Halle');
  await ev(() => { G.party[1].hp = 5; }); const heal = await ev(() => window.__nurse());
  ok(/topfit/.test(heal) && await ev(() => G.party[1].hp === Mon.maxHp(G.party[1]) && G.respawn.map === 'liga_halle' && !!Data.shop('shop_liga')), 'In der Halle: Heilung (Rückkehrpunkt), Speicher und Liga-Kiosk');
  const rooms = [];
  for (const [n, id, name] of [[1, 'liga1', 'Figaro'], [2, 'liga2', 'Frieda'], [3, 'liga3', 'Volt'], [4, 'liga4', 'Lin']]) {
    const stairs = n === 1 ? [9, 1] : [4, 0];        // Treppe: von unten hinaufgehen
    const into = await ev(async ([s, to]) => { const okp = await Bot.goto(s[0], s[1] + 1); await Bot.step('U'); await Bot.free(); await LMDebug.ff(10); return okp && World.mapId === to; }, [stairs, 'liga' + n]);
    const before = await ev(() => ({ gate: window.__vis('tor'), blocked: World.blocked(4, 1) }));
    await ev(() => { window.__b.length = 0; }); await use(id); await ff(page, 5);
    const after = await ev(id => ({ gate: window.__vis('tor'), won: !!G.defeated[id], foes: (window.__b[0] || {}).foes || [] }), id);
    if (n === 1) await snap(page, 'Liga: Saal 1');
    rooms.push(name + ' (' + after.foes.length + ' Animoras bis Lv.' + Math.max(...after.foes.map(f => +f.split(':')[1])) + ')');
    ok(into && before.gate && before.blocked && after.won && !after.gate, 'Saal ' + n + ': Meister ' + name + ' besiegt – erst dann öffnet sich das Tor zum nächsten Saal' + (into && before.gate && before.blocked && after.won && !after.gate ? '' : ' ' + JSON.stringify({ into, before, after }) + ' ' + await ev(() => Bot.st())));
  }
  ok(rooms.length === 4, 'Die vier Meister: ' + rooms.join(', '));
  // Wie in einem Spielstand aus Version 1.2: dort war "champion" schon seit der fünften Arena gesetzt – die Szene muss trotzdem laufen.
  const thr = await ev(async () => { G.flags.champion = true; await Bot.goto(4, 1); await Bot.step('U'); await Bot.free(); await LMDebug.ff(10); return { map: World.mapId, rival: window.__vis('rivale'), mama: window.__vis('mama'), lc: !!G.flags.liga_champion }; });
  ok(thr.map === 'liga_thron' && thr.rival && !thr.mama && !thr.lc, 'Im THRONSAAL wartet scheinbar der Rivale als Champion'); await snap(page, 'Thronsaal: der Rivale');
  // Erster Versuch mit einem viel zu schwachen Team: die Szene läuft, die Mama gewinnt
  await ev(() => { window.__strong = G.party; G.party = [Mon.create('nagri', 5)]; window.__b.length = 0; window.__n0 = window.__says.length; const e = World.ents.find(e => e.def.id === 'rivale'); World.enter('liga_thron', e.x, e.y + 1, 'up'); });
  await ff(page, 3); await press(page, 'a', 4);
  await mash(page, "UI.layers.includes(UI.portrait) && UI.portrait.key === 'tr_rival_cry'", 3000); await snap(page, 'MAMAAAAA!');
  const cry = await ev(() => UI.portrait.key);
  await mash(page, "UI.layers.includes(UI.portrait) && UI.portrait.key === 'tr_mama'", 3000); await snap(page, 'Die Mama erscheint');
  ok(cry === 'tr_rival_cry' && await ev(() => window.__vis('mama') && !!G.flags.liga_mama && window.__says.slice(window.__n0).some(s => /MAMAAAAA/.test(s))), 'Der Rivale bekommt weiche Knie, heult los (eigenes Bild) und ruft seine Mama – sie erscheint im Saal');
  await mash(page, "Battle.active && UI.layers.some(l => l.o && l.o.cols === 2)", 6000); await snap(page, 'Endkampf gegen die Mama');
  const boss = await ev(() => ({ tr: Battle.cfg.trainer.id, cls: UI.subst(Battle.cfg.trainer.cls + ' ' + Battle.cfg.trainer.name), team: Battle.foes.map(m => m.species + ' ' + m.level).join(', '), n: Battle.foes.length, ace: Battle.foes[Battle.foes.length - 1].species, top: Math.max(...Battle.foes.map(m => m.level)), all: Math.max(...DB.trainers.filter(t => t.id !== 'mama').map(t => Math.max(...t.team.map(x => x.level)))), pic: UI.layers.includes(UI.portrait) }));
  ok(boss.tr === 'mama' && boss.n === 6 && boss.ace === 'mamabaer' && boss.top === 48 && boss.top > boss.all && !boss.pic, 'Endgegnerin ist "' + boss.cls + '" mit sechs Animoras, stärker als alle anderen Trainer (bis Lv.' + boss.top + ', sonst höchstens ' + boss.all + '): ' + boss.team);
  await ev(() => Bot.until(() => !World.lock && !Battle.active && Gfx.fade === 0, 120000)); await ff(page, 10);
  const lost = await ev(() => ({ res: (window.__b[0] || {}).res, map: World.mapId, lc: !!G.flags.liga_champion, quest: G.quests.liga }));
  ok(lost.res === 'lose' && lost.map === 'liga_halle' && !lost.lc && lost.quest === 'active', 'Wer gegen die Mama verliert, wacht in der Liga-Halle wieder auf – die besiegten Meister bleiben besiegt');
  // Zweiter Versuch: Rückkampf mit dem starken Team
  await ev(() => { G.party = window.__strong; Mon.healParty(); window.__b.length = 0; window.__n0 = window.__says.length; const m = Data.map('liga_thron'); World.enter('liga_thron', 4, 4, 'up'); });
  await ff(page, 3); const gk0 = await ev(() => Bag.count('goldknochen')); await press(page, 'a', 4);
  await mash(page, "Battle.active && UI.layers.some(l => l.o && l.o.cols === 2)", 6000);
  ok(await ev(() => Battle.cfg.trainer.id === 'mama' && window.__says.slice(window.__n0).some(s => /Noch einmal/.test(s))), 'Der Rückkampf ist jederzeit möglich ("Noch einmal? Aber gern.")');
  await ev(() => Bot.until(() => !World.lock && !Battle.active && Gfx.fade === 0, 120000)); await ff(page, 10); await snap(page, 'Champion!');
  const fin = await ev(() => ({ res: (window.__b[0] || {}).res, champ: !!G.flags.champion && !!G.flags.liga_champion, quest: G.quests.liga, gk: Bag.count('goldknochen'), txt: window.__says.slice(window.__n0).filter(s => /CHAMPION|Gratul/.test(s)).length, healed: G.party.every(m => m.hp === Mon.maxHp(m)) }));
  ok(fin.res === 'win' && fin.champ && fin.quest === 'done' && fin.gk === gk0 + 3 && fin.txt >= 2 && fin.healed, 'Sieg über die Mama: {PLAYER} ist CHAMPION der Animora-Liga (Aufgabe erledigt, 3 Goldknochen, Team geheilt)');
  ok(/Nächstes Jahr/.test(await use('rivale')) && /Champion/.test(await use('mama')), 'Nach dem Sieg haben Rivale und Mama neue Sprüche; der Kampf wiederholt sich nicht');
  await go('haus_spieler', 3, 4, 'down');
  ok(await ev(() => !!Data.gym('gym5') && !Data.gym('gym5').rewards.some(r => r.flag === 'champion')), 'Champion wird man erst in der Liga (nicht mehr schon in Arena 5)');

  await montage(page, 'version_1_3.png', 6);
  console.log('errors:', errors.length ? errors.join('\n') : 'keine');
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
