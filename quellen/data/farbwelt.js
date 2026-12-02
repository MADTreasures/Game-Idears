// Farben der Spielwelt (Version 1.5, Modus BILDER FARBIG): Jede Grafik bekommt – wie beim Game Boy Color – eine eigene
// Palette aus vier Farben für die Stufen 0..3 der Zeichnung (0 = hellste Stufe bzw. Grundfarbe bei Bodenkacheln,
// 3 = Kontur). Ergebnis: DB.spal = { spriteKey: '#c0 #c1 #c2 #c3' }. Grafiken ohne Eintrag nutzen die Farben der
// Oberfläche (Gfx.UI_COLORS). Die Regeln unten gehen nach Kachelnamen, Figuren-IDs und Bildnamen.
'use strict';
const P = {
  grass: '#a0d868 #68b048 #347838 #143018', tallgrass: '#a0d868 #58a040 #2a6a2e #0e2412', flower: '#a0d868 #fff4f8 #f06898 #24401c',
  path: '#f0d8a0 #d0b070 #a07c48 #4a3418', sand: '#f8e8b0 #e8cc80 #b89850 #4a3818', pave: '#e8e4dc #c4bcac #8a8274 #2e2a24',
  road: '#c8c8cc #9a9aa0 #66666e #222228', snow: '#f8fcff #d4e6f4 #9ab8d4 #2a3e52', water: '#88ccf8 #5aa8e8 #2c70c0 #0e2a58',
  tree: '#8ccc5c #4a9a3a #286028 #0c2410', pine: '#e8f4f8 #4a8a5a #24583a #0a2016', rock: '#e8e0d4 #b8a890 #7a6a54 #2a2218',
  wood: '#f4d8a8 #d0a060 #8a5a30 #2e1a0a', roof: '#f8a088 #e05a40 #a02c24 #3a0c0c', roof2: '#c8d8f0 #8aa4d0 #4a64a0 #182040',
  wall: '#fff4dc #e8d0a0 #b08858 #3a2a18', brick: '#f8d8c4 #d88a68 #9a4a34 #3a1810',
  e_heal: '#ffffff #f8b0b0 #e03838 #3a1010', e_shop: '#ffffff #a8c4f8 #3a64c8 #10203a', e_gym: '#fff8e0 #f8c848 #c07818 #3a2008', e_lab: '#ffffff #b8e8d8 #389078 #0e2a22',
  e_fish: '#ffffff #a8d8f8 #3a88c8 #0e2238', e_cheese: '#fffbe0 #f8d860 #c09030 #3a2a08', e_office: '#ffffff #c8c8d0 #6a6a80 #1a1a24', e_plastic: '#ffffff #a8e8c8 #38a070 #0e2a1c',
  e_bike: '#ffffff #f8c090 #e06a28 #3a1808', e_ghost: '#f8f0ff #c8a8e8 #6a48a8 #1c0e30',
  floorWood: '#f8dcb0 #dcac74 #a0703e #3a2412', floorTile: '#f4f6f8 #ccd4de #94a0b0 #2a3038', floorGym: '#f0f0d0 #d0d098 #94945a #2c2c18', mat: '#f8c8b8 #e06858 #a03830 #381010',
  carpet: '#d8e0f0 #a0b0d0 #6070a0 #1a2040', floorPlastic: '#e0f4e8 #b0dcc0 #70a888 #1a3a28', floorSpook: '#e0d0e8 #b098c0 #705880 #201428', caveFloor: '#e0d0b8 #b89c7c #7a6248 #2a2016',
  flag: '#e8e4dc #c0b8a8 #8a8070 #2c2a24', moor: '#c8c098 #a09868 #6a6440 #24220e', ice: '#f0fcff #c0e8f8 #78b8e0 #1a3a5a', innerWall: '#f8f0e0 #e0d4b8 #a89878 #3a3226',
  bed: '#ffffff #f0a0a8 #a8505a #3a1418', tech: '#f0f4f8 #a8bccc #56688a #182030', healer: '#ffffff #f8b8c8 #d8506a #3a1420', plant: '#c8f0a0 #68b048 #8a5a30 #1e2a10',
  stone: '#ece8e0 #c0b8a8 #847a68 #2a2620', mossStone: '#e4ecd8 #b4c0a0 #7a8a64 #24301c', goods: '#f8f0e0 #e0a050 #4a78c0 #2a1a10', metal: '#e0e0e4 #a8a8b0 #6a6a74 #202028',
  bin: '#d8f0d8 #78b878 #3a7a48 #102a18', glass: '#e0f8e8 #88d0a0 #3a8a5a #0e2a1a', red: '#ffd8d0 #e85040 #a02828 #300c0c', lamp: '#fff8c0 #f8d050 #4a4a5a #18181e',
  well: '#d8f0ff #9ac0d8 #6a7890 #1e2430', cheese: '#fffbe0 #f8d860 #c09030 #3a2a08', mailbox: '#ffe0d0 #e05a48 #8a3a2a #2a1010', stall: '#fff4e0 #e86a50 #d8a060 #3a1e10',
  office: '#f8f8f0 #d0c8b0 #8a8068 #26221a', fire: '#fff8c0 #f8b040 #c05020 #3a1408', plate: '#e8e8e0 #b8b8a8 #7a7a6a #24241c', deadtree: '#c8c0b0 #8a7e6c #5a4e40 #1e1812',
  swamp: '#8aa870 #6a8a58 #4a6a40 #182414', reed: '#c8d890 #8aa858 #5a7838 #1a2410', pumpkin: '#ffd8a0 #f08a30 #a85018 #3a1808', candle: '#fff8d0 #f8d870 #b08a3a #2e220c',
  curtain: '#f8e0e8 #c05070 #7a2848 #24101a', caveWall: '#c8b8a8 #8c7868 #5a4838 #1e1610', snowrock: '#f8fcff #c8d4e0 #8a98a8 #262e38', drygrass: '#f0e098 #d0b860 #9a8040 #3a3010',
  black: '#101018 #101018 #101018 #101018', crystal: '#f4f0ff #b8a8f0 #6a58c0 #1a1238', dogbed: '#f8e0c8 #c87850 #8a4a2a #2a140a'
};
// Kacheln nach Namen (erste passende Regel gilt)
const TILES = [
  [/^Rasen|Sprungkante/, 'grass'], [/Hohes Gras/, 'tallgrass'], [/^Blumen$/, 'flower'], [/Blumenkübel|Topfpflanze/, 'plant'], [/^Weg$|^Erde$/, 'path'], [/^Sand$/, 'sand'],
  [/Pflaster/, 'pave'], [/Strasse/, 'road'], [/Tiefschnee|^Schnee$/, 'snow'], [/Sumpfwasser/, 'swamp'], [/Wasser/, 'water'], [/Tanne/, 'pine'], [/Kahler Baum/, 'deadtree'],
  [/Baum|Busch/, 'tree'], [/Schneefels/, 'snowrock'], [/Fels|Höhleneingang/, 'rock'], [/Flachdach|Dachkante/, 'roof2'], [/Dach|Traufe/, 'roof'], [/Ziegelwand|Eingang \(Block\)/, 'brick'],
  [/Hauswand|Haustür/, 'wall'], [/Emblem Heilzentrum/, 'e_heal'], [/Emblem Shop/, 'e_shop'], [/Emblem Arena/, 'e_gym'], [/Emblem Labor/, 'e_lab'], [/Emblem Angler/, 'e_fish'],
  [/Emblem Käse/, 'e_cheese'], [/Emblem Amt/, 'e_office'], [/Emblem Recycling/, 'e_plastic'], [/Emblem Velo/, 'e_bike'], [/Emblem Spuk/, 'e_ghost'],
  [/Dielenboden|Treppe|Tresen|Tisch|Hocker|Regal \(|Zaun|Schild|Bank|Vogelstange|Werkbank|Kiste/, 'wood'], [/Fliesenboden/, 'floorTile'], [/Arenaboden/, 'floorGym'], [/Fussmatte/, 'mat'],
  [/Büroteppich/, 'carpet'], [/Kunststoffboden/, 'floorPlastic'], [/Alte Dielen/, 'floorSpook'], [/Höhlenboden|Höhlenausgang/, 'caveFloor'], [/Steinplatten/, 'flag'], [/Moorboden/, 'moor'],
  [/^Eis/, 'ice'], [/Innenwand/, 'innerWall'], [/Wand mit Vorhang/, 'curtain'], [/Bett/, 'bed'], [/Computer|Fernseher|Apparat/, 'tech'], [/Heilstation/, 'healer'],
  [/Säulenstumpf|Ruinenmauer/, 'mossStone'], [/[Ss]tatue|Gedenkstein|Steintafel|Steinsockel|Felswand/, 'stone'], [/Warenregal/, 'goods'], [/Schrott|Werkzeugwand|Reifenstapel|Lore/, 'metal'],
  [/Mülltonne|Recyclingtonne/, 'bin'], [/Flaschen/, 'glass'], [/Hydrant/, 'red'], [/Laterne/, 'lamp'], [/Brunnen/, 'well'], [/Käse|Fondue/, 'cheese'], [/Briefkasten/, 'mailbox'],
  [/Marktstand/, 'stall'], [/Schreibtisch|Aktenschrank|Papierstapel/, 'office'], [/Wandfackel/, 'fire'], [/Druckplatte/, 'plate'], [/Schilf/, 'reed'], [/Kürbis/, 'pumpkin'],
  [/Kerzenständer/, 'candle'], [/Kristallkugel/, 'crystal'], [/Höhlenwand/, 'caveWall'], [/Dürres Gras/, 'drygrass'], [/Leere/, 'black'], [/Hundekörbchen|Tisch mit Körbchen/, 'dogbed']
];
// Figuren (Charsets und Kampfbilder): 0 Haut/hell, 1 Kleidung, 2 dunkle Kleidung/Haare, 3 Kontur
const PEOPLE = {
  hero: '#ffe4cc #e84a3a #34508c #180e14', bike: '#ffe4cc #e84a3a #34508c #180e14', rival: '#ffe4cc #4a7ad8 #3a2a28 #10121e', mom: '#ffe4cc #f08ab0 #7a3a4a #1e0e14',
  prof: '#ffe4cc #e8ecf0 #7a5a3a #1a1612', boy: '#ffe4cc #5ab04a #3a3a6a #101410', girl: '#ffe4cc #e070c0 #6a3a2a #1e0e18', man: '#ffe4cc #b07848 #3a4a6a #1a120c',
  woman: '#ffe4cc #9a6ad0 #5a3a2a #160e20', oldman: '#ffe4cc #8a9aa8 #e8e8e8 #1a1c20', oldwoman: '#ffe4cc #b8a0d8 #f0f0f0 #1a1420', nurse: '#ffe4cc #f8a8c0 #e8e8f0 #2a1018',
  clerk: '#ffe4cc #4a9ad0 #2a4a6a #0e1a24', digger: '#ffe4cc #f0b030 #6a5a3a #1e160a', leader: '#ffe4cc #2aa0a0 #2a3a4a #0a1a1a', falk: '#ffe4cc #6ab8f0 #3a5a8a #0e1a28',
  polly: '#ffe4cc #58c070 #2a6a4a #0c1a12', urs: '#ffe4cc #a8784a #4a3020 #160e08', stempel: '#ffe4cc #9a9aa8 #3a3a48 #121218', worker: '#ffe4cc #f08a30 #3a4a6a #1e1008',
  office: '#ffe4cc #3a5a9a #2a2a3a #0c0e1c', senn: '#ffe4cc #e04a3a #f4f4f4 #1e0c0a', fisher: '#ffe4cc #8a9a4a #4a4a2a #16180a', teen: '#ffe4cc #f0903a #3a6ab0 #1e1008',
  punk: '#ffe4cc #8a4ac0 #4ab05a #140c1c', kid: '#ffe4cc #f8d040 #e05a3a #201808', sailor: '#ffe4cc #f4f4f8 #2a4a9a #0e1428', mama: '#ffe4cc #e04aa0 #6a2a5a #1e0a18',
  figaro: '#ffe4cc #8a3ab0 #2a2a2a #140a1c', frieda: '#ffe4cc #4aa0e0 #f4f4f8 #0e1a28', volt: '#ffe4cc #f8d830 #3a3a4a #1e1a08', lin: '#ffe4cc #5a3a8a #1e1a2a #0c0a14',
  selma: '#ffe4cc #a05ac8 #3a2a4a #140a1c', medium: '#ffe4cc #7a4aa8 #2a1a3a #100816', ghostfan: '#ffe4cc #8a8aa8 #3a3a5a #121220'
};
const ITEMS = {
  i_leash: '#ffffff #78b0f0 #2a5ab0 #0e1a34', i_leash2: '#ffffff #78d090 #2a8a4a #0e2a18', i_leash3: '#ffffff #f09080 #c03a2a #300c08', i_leash4: '#fffbe0 #f8d060 #8a4ac0 #20102a',
  i_potion: '#ffffff #f8a0b8 #d03a5a #300c18', i_potion2: '#ffffff #c8a0f0 #7a3ab0 #1c0c2a', i_antidote: '#ffffff #a0e0a0 #3a9a4a #0e2a14', i_cure: '#ffffff #f8e080 #c09a20 #302408',
  i_revive: '#fffbe0 #f8d060 #c08020 #30200a', i_whistle: '#ffffff #c8d0dc #6a7a90 #1a1e28', i_bell: '#fffbe0 #f8d060 #b08020 #2e1e08', i_generic: '#fff8ec #e0c8a0 #9a7a50 #2a1e10',
  i_rod: '#fff4e0 #c89a60 #6a4a2a #1e1208', i_bike: '#ffffff #f07060 #3a3a48 #14141a', i_bike_broken: '#ffffff #c08070 #5a5a60 #18181a', i_gear: '#f4f4f8 #b0b4c0 #6a7080 #1a1c22',
  i_goldband: '#fff8d0 #f8d050 #c08820 #3a2408', i_orden: '#fff8d0 #f8c840 #c03a2a #2e1008', i_knochen: '#fffbe0 #f8d870 #c09030 #2e2008'
};
const MISC = {
  s_pouch: '#ffffff #f07a5a #b03a2a #2e0e08', s_exclaim: '#ffffff #f8f8f8 #e03a3a #2a0a0a', s_logo: '#fff6d8 #f8b048 #e0502a #2a0e0a', s_leash_handle: '#ffffff #78b0f0 #2a5ab0 #0e1a34',
  s_leash_hook: '#ffffff #c8d0dc #6a7a90 #1a1e28', s_collar: '#ffffff #f07060 #b02a2a #2a0a0a', s_lasso_a: '#fff4e0 #d0a060 #8a5a30 #2a1a0a', s_lasso_b: '#fff4e0 #d0a060 #8a5a30 #2a1a0a',
  s_tag_star: '#fffbe0 #f8d060 #c08020 #30200a', s_tag_crown: '#fffbe0 #f8d060 #c08020 #30200a', s_heart: '#ffffff #f8a0b8 #e03a5a #300c18', s_bobber: '#ffffff #f06050 #b02a2a #2a0a0a',
  s_splash_a: '#ffffff #a8dcf8 #4a98d8 #0e2a50', s_splash_b: '#ffffff #a8dcf8 #4a98d8 #0e2a50', s_rustle_a: '#c8f0a0 #68b048 #2a6a2e #0e2412', s_rustle_b: '#c8f0a0 #68b048 #2a6a2e #0e2412',
  s_fly_a: '#ffffff #c8d0e0 #4a4a5a #101014', s_fly_b: '#ffffff #c8d0e0 #4a4a5a #101014', s_note: '#fffcf0 #f0e4c8 #b0a080 #2a241a', s_bike: '#ffffff #f07060 #3a3a48 #14141a',
  s_bike_broken: '#ffffff #c08070 #5a5a60 #18181a', s_gear: '#f4f4f8 #b0b4c0 #6a7080 #1a1c22', s_glint: '#ffffff #fff8c0 #f8d050 #8a6a10', s_brazier_off: '#ece8e0 #b8b0a0 #7a7060 #24201a',
  s_brazier_on: '#fff8c0 #f8a040 #a8a090 #2a1a10', fx_claw_open: '#ffffff #f07a5a #8a2a2a #200808', fx_claw_shut: '#ffffff #f07a5a #8a2a2a #200808',
  badge_feder: '#ffffff #a8d8f8 #3a88c8 #0e2238', badge_buddel: '#fff4e0 #d0a060 #8a5a30 #2a1a0a', badge_recycling: '#ffffff #a8e8c8 #38a070 #0e2a1c', badge_loch: '#f0e8ff #a890d0 #5a3a8a #160a24',
  badge_stempel: '#ffffff #f8a0a0 #c03030 #300808', badge_spuk: '#f8f0ff #c8a8e8 #6a48a8 #1c0e30', badge_empty: '#f0f0f0 #c8c8c8 #8a8a8a #2a2a2a'
};
// Frei stehende Möbel in Häusern: Ihre Kacheln enthalten den Boden rundherum (Dielenlinien) in den Farben des Möbels.
// Im Modus FARBIG wird dieser Rand durchsichtig (Gfx.outside); Wert = Ränder, an denen Boden anschliesst (t oben, b unten, l, r).
const FREE = [[/^(Fernseher|Computer|Apparat|Hocker|Hundekörbchen|Tisch mit Körbchen|Tisch|Topfpflanze|Treppe hoch)$/, 'tblr'], [/^Bett \(oben\)$/, 'tlr'], [/^Bett \(unten\)$/, 'blr']];
module.exports = function farbwelt(db) {
  const out = {}, put = (k, p) => { if (k && db.sprites[k] && P[p] !== undefined) out[k] = P[p]; else if (k && db.sprites[k] && /^#/.test(p)) out[k] = p; };
  const missTiles = [];
  for (const t of db.tiles) {
    const r = TILES.find(([re]) => re.test(t.name)); if (!r) { missTiles.push(t.name); continue; }
    for (const k of [t.sprite].concat(t.frames || [])) put(k, r[1]);
  }
  for (const k of Object.keys(db.sprites)) {
    const c = /^c_([a-z]+)_/.exec(k), tr = /^tr_([a-z]+)/.exec(k);
    if (c && PEOPLE[c[1]]) out[k] = PEOPLE[c[1]];
    else if (tr && PEOPLE[tr[1]]) out[k] = PEOPLE[tr[1]];
    else if (ITEMS[k]) out[k] = ITEMS[k];
    else if (MISC[k]) out[k] = MISC[k];
  }
  const sfree = {};
  for (const t of db.tiles) { const r = FREE.find(([re]) => re.test(t.name)); if (r) for (const k of [t.sprite].concat(t.frames || [])) sfree[k] = r[1]; }
  return { spal: out, sfree, missTiles };
};
