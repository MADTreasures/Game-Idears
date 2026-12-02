
// ===== [20] EDITOR – Teil 2: Schemas und Datenbank-Seiten ====================
// Editor.SCHEMAS beschreibt je Datentabelle: Titel, ID-Präfix, Standardobjekt (make) und Formularfelder.
// Ein neues Datenfeld im Editor = eine Zeile in "fields". Feldtypen siehe Editor.field (Teil 1).
(function () {
  const firstId = t => (DB[t] && DB[t][0] ? DB[t][0].id : '');
  const WAVES = [['sq50', 'Rechteck 50%'], ['sq25', 'Rechteck 25%'], ['sq12', 'Rechteck 12%'], ['tri', 'Dreieck'], ['noise', 'Rauschen']];
  const STAT_OPTS = () => Object.keys(STAT_NAME).map(k => [k, STAT_NAME[k]]);
  const one = (o, ...ks) => ks.includes(o.k);
  const stat = (k, label) => ({ k: 'base.' + k, label: label, t: 'int', min: 1, max: 255 });

  Editor.SCHEMAS = {
    monsters: {
      title: 'Monster', table: 'monsters', prefix: 'mon', icon: m => m.sprites && m.sprites.icon, iconScale: 2, label: m => '#' + (m.no | 0) + ' ' + (m.name || '?'),
      make: (id, name) => ({ id: id, no: Math.max(0, ...DB.monsters.map(m => m.no | 0)) + 1, name: name, kind: '', types: [firstId('types')], base: { hp: 45, atk: 45, def: 45, spc: 45, spd: 45 }, catchRate: 150, expYield: 60, growth: 'medium', learnset: firstId('moves') ? [{ level: 1, move: firstId('moves') }] : [], evolutions: [], sprites: { front: '', back: '', icon: '' }, desc: '' }),
      fields: [
        { k: 'name', label: 'Name', t: 'text' }, { k: 'no', label: 'Lexikon-Nr.', t: 'int', min: 0 }, { k: 'kind', label: 'Monsterart', t: 'text', ph: 'z.B. Funkenwelpe' },
        { k: 'types', label: 'Elementtypen', t: 'types' },
        { t: 'group', label: 'Basiswerte', fields: [stat('hp', 'LP'), stat('atk', 'Angriff'), stat('def', 'Verteid.'), stat('spc', 'Spezial'), stat('spd', 'Initiative')] },
        { k: 'catchRate', label: 'Fangwahrscheinlichkeit', t: 'int', min: 1, max: 255, help: '1 = sehr schwer … 255 = sehr leicht' },
        { k: 'expYield', label: 'EP-Ertrag', t: 'int', min: 1, max: 999 },
        { k: 'growth', label: 'Wachstum', t: 'select', opts: [['fast', 'schnell'], ['medium', 'mittel'], ['slow', 'langsam']] },
        { t: 'h', label: 'Attacken nach Levelaufstieg' },
        { k: 'learnset', label: 'Lernliste', t: 'list', add: 'Attacke', of: [{ k: 'level', label: 'Level', t: 'int', min: 1, max: MAX_LEVEL, def: 1 }, { k: 'move', label: 'Attacke', t: 'ref', ref: 'moves' }] },
        { t: 'h', label: 'Entwicklungen' },
        { k: 'evolutions', label: 'Entwicklungen', t: 'list', add: 'Entwicklung', of: [{ k: 'to', label: 'wird zu', t: 'ref', ref: 'monsters' }, { k: 'kind', label: 'Bedingung', t: 'select', opts: [['level', 'ab Level'], ['item', 'durch Gegenstand']], def: 'level', re: true }, { k: 'level', label: 'Level', t: 'int', min: 1, max: MAX_LEVEL, def: 16, if: o => o.kind !== 'item' }, { k: 'item', label: 'Gegenstand', t: 'ref', ref: 'items', if: o => o.kind === 'item' }] },
        { t: 'h', label: 'Grafiken' },
        { k: 'colors', label: 'Farben (farbige Bilder)', t: 'text', ph: '#fff1d6 #f39a3c #b8452a #2a1410', help: 'Vier Farben für die farbigen Bilder in 4-facher Auflösung: hell, Haupt, dunkel, Kontur (entsprechen den Stufen 0–3 der Zeichnung). Leer = Farben nach dem ersten Typ.' },
        { k: 'sprites.front', label: 'Vorderansicht', t: 'sprite', prefix: 'mon_', w0: 40, h0: 40 }, { k: 'sprites.back', label: 'Rückansicht', t: 'sprite', prefix: 'mon_', w0: 28, h0: 28, help: 'bis 32 px Breite wird 2× vergrössert gezeigt' }, { k: 'sprites.icon', label: 'Menü-Sprite', t: 'sprite', prefix: 'mon_', w0: 16, h0: 16 },
        { k: 'sprites.blink', label: 'Vorderansicht: Blinzeln', t: 'sprite', prefix: 'mon_', w0: 40, h0: 40, help: 'leer = kein Blinzeln' }, { k: 'sprites.ouch', label: 'Vorderansicht: getroffen', t: 'sprite', prefix: 'mon_', w0: 40, h0: 40, help: 'wird kurz nach Treffern und bei wenig LP gezeigt' },
        { k: 'sprites.frontAtk', label: 'Vorderansicht beim Angriff', t: 'sprite', prefix: 'mon_', w0: 40, h0: 40, help: 'leer = kein eigenes Angriffsbild' }, { k: 'sprites.backAtk', label: 'Rückansicht beim Angriff', t: 'sprite', prefix: 'mon_', w0: 28, h0: 28 },
        { t: 'h', label: 'Auftritt im Kampf' },
        { k: 'idle', label: 'Leerlauf-Bewegung', t: 'select', opts: () => Object.keys(MON_IDLE).map(k => [k, MON_IDLE[k]]), def: '' },
        { k: 'fx', label: 'Dauer-Effekt', t: 'select', opts: () => Object.keys(MON_FX).map(k => [k, MON_FX[k]]), def: '' },
        { k: 'needLeash', label: 'Nur fangbar mit', t: 'ref', ref: 'items', opt: true, help: 'leer = jede Leine' },
        { t: 'custom', label: 'Beschädigte Form', render: m => edBtn(m.hurt ? 'Beschädigte Form entfernen' : 'Beschädigte Form anlegen…', () => { if (m.hurt) delete m.hurt; else m.hurt = { types: [firstId('types')], lock: [], front: '', back: '', fx: '', text: '' }; Editor.commit(); Editor.render(); }, 'sm', 'Solange die LP unter dem Maximum liegen, hat das Monster andere Typen und Bilder (z.B. eine Flasche mit Riss).') },
        { k: 'hurt.types', label: '… Typen', t: 'types', if: o => !!o.hurt }, { k: 'hurt.lock', label: '… Attacken dieser Typen nur beschädigt', t: 'types', if: o => !!o.hurt },
        { k: 'hurt.front', label: '… Vorderansicht', t: 'sprite', prefix: 'mon_', w0: 40, h0: 40, if: o => !!o.hurt }, { k: 'hurt.back', label: '… Rückansicht', t: 'sprite', prefix: 'mon_', w0: 28, h0: 28, if: o => !!o.hurt },
        { k: 'hurt.fx', label: '… Dauer-Effekt', t: 'select', opts: () => [['', 'wie Grundform']].concat(Object.keys(MON_FX).filter(k => k && k !== 'none').map(k => [k, MON_FX[k]])), def: '', if: o => !!o.hurt },
        { k: 'hurt.text', label: '… Meldung', t: 'text', if: o => !!o.hurt, help: '{NAME} = Monster, {TYP} = neue Typen' },
        { k: 'burst', label: 'Platzt und wird zu', t: 'ref', ref: 'monsters', opt: true, help: 'Wird es besiegt, verwandelt es sich einmal pro Kampf in diese Art (halbe LP).' },
        { k: 'desc', label: 'Lexikon-Beschreibung', t: 'area' }
      ]
    },
    moves: {
      title: 'Attacken', table: 'moves', prefix: 'atk', label: m => m.name || '?',
      make: (id, name) => ({ id: id, name: name, type: firstId('types'), cat: 'phys', power: 40, acc: 100, pp: 25, prio: 0, target: 'enemy', effects: [], anim: 'hit', sfx: 'hit', desc: '' }),
      fields: [
        { k: 'name', label: 'Name', t: 'text' }, { k: 'type', label: 'Typ', t: 'ref', ref: 'types' },
        { k: 'cat', label: 'Kategorie', t: 'select', opts: [['phys', 'Physisch'], ['spec', 'Speziell'], ['status', 'Statusattacke']] },
        { k: 'power', label: 'Schaden (Stärke)', t: 'int', min: 0, max: 250 }, { k: 'acc', label: 'Genauigkeit %', t: 'int', min: 0, max: 100, help: '0 = trifft immer' },
        { k: 'pp', label: 'Attackenpunkte (AP)', t: 'int', min: 1, max: 64 }, { k: 'prio', label: 'Priorität', t: 'int', min: -5, max: 5, help: 'höher = greift zuerst an' },
        { k: 'target', label: 'Ziel', t: 'select', opts: [['enemy', 'Gegner'], ['self', 'Anwender']] },
        { t: 'h', label: 'Statusveränderungen und Zusatzeffekte' },
        { k: 'effects', label: 'Effekte', t: 'list', add: 'Effekt', of: [
          { k: 'k', label: 'Effekt', t: 'select', opts: () => Object.keys(EFFECT_KINDS).map(k => [k, EFFECT_KINDS[k]]), re: true },
          { k: 'status', label: 'Status', t: 'select', opts: () => Object.keys(STATUS).map(s => [s, STATUS[s].name]), if: o => one(o, 'status') },
          { k: 'stat', label: 'Wert', t: 'select', opts: STAT_OPTS, if: o => one(o, 'stat') }, { k: 'stages', label: 'Stufen (+/−)', t: 'int', min: -6, max: 6, def: -1, if: o => one(o, 'stat') },
          { k: 'pct', label: 'Prozent', t: 'int', min: 1, max: 100, def: 50, if: o => one(o, 'heal', 'drain', 'recoil') },
          { k: 'chance', label: 'Chance % (leer=100)', t: 'int', min: 1, max: 100, opt: true, if: o => one(o, 'status', 'stat', 'confuse', 'flinch') },
          { k: 'target', label: 'Ziel', t: 'select', opts: [['', 'wie Attacke'], ['enemy', 'Gegner'], ['self', 'Anwender']], def: '', if: o => one(o, 'status', 'stat', 'confuse') }] },
        { k: 'anim', label: 'Animation', t: 'select', opts: () => Object.keys(Battle.ANIMS) }, { k: 'sfx', label: 'Soundeffekt', t: 'ref', ref: 'sfx', opt: true },
        { k: 'desc', label: 'Beschreibung', t: 'area' }
      ]
    },
    types: {
      title: 'Elementtypen', table: 'types', prefix: 'typ', label: t => t.name || '?',
      make: (id, name) => ({ id: id, name: name }),
      fields: [{ k: 'name', label: 'Name', t: 'text' }, { k: 'immune', label: 'Immun gegen Status', t: 'statuslist' }, { k: 'hitStatus', label: 'Bekommt einen Status, wenn eine Attacke dieses Typs trifft', t: 'list', add: 'Regel', of: [{ k: 'type', label: 'Attacken-Typ', t: 'ref', ref: 'types' }, { k: 'status', label: 'Status', t: 'select', opts: () => Object.keys(STATUS).map(s => [s, STATUS[s].name]) }] }, { k: 'thaws', label: 'Attacken tauen Frost auf', t: 'bool' },
        { k: 'idle', label: 'Leerlauf der Monster', t: 'select', opts: () => Object.keys(MON_IDLE).filter(k => k).map(k => [k, MON_IDLE[k]]), def: 'breathe' }, { k: 'fx', label: 'Dauer-Effekt der Monster', t: 'select', opts: () => [['', 'keiner']].concat(Object.keys(MON_FX).filter(k => k && k !== 'none').map(k => [k, MON_FX[k]])), def: '' }],
      extra: form => { form.appendChild(edEl('div', { class: 'ed-h3', text: 'Typeneffektivität (Zeile greift Spalte an – Klick wechselt 1 → 2 → ½ → 0)' })); form.appendChild(Editor.typeMatrix()); }
    },
    items: {
      title: 'Gegenstände', table: 'items', prefix: 'item', icon: i => i.sprite, label: i => i.name || '?',
      make: (id, name) => ({ id: id, name: name, cat: 'misc', price: 100, desc: '', sprite: DB.sprites.i_generic ? 'i_generic' : '' }),
      fields: [
        { k: 'name', label: 'Name', t: 'text', help: 'max. 12 Zeichen empfohlen' },
        { k: 'cat', label: 'Kategorie', t: 'select', opts: () => Object.keys(ITEM_CATS).map(k => [k, ITEM_CATS[k]]), re: true },
        { k: 'price', label: 'Preis', t: 'int', min: 0, max: 999999, help: 'Verkauf zum halben Preis; 0 = unverkäuflich' },
        { k: 'leash', label: 'Fangstärke', t: 'num', min: 0, if: o => o.cat === 'leash', help: '1 = normal, 1.5 = verstärkt, 2.2 = Profi, ab 255 = fängt garantiert' },
        { k: 'leashStyle', label: 'Aussehen der Leine', t: 'select', opts: [['', 'nach Fangstärke'], ['0', 'einfaches Seil'], ['1', 'verstärkt'], ['2', 'Profi (Sternmarke)'], ['3', 'Meister (Krone, funkelt)']], def: '', if: o => o.cat === 'leash' },
        { k: 'fieldUse', label: 'Benutzen im Feld', t: 'select', opts: [['', 'nichts Besonderes'], ['fish', 'Angeln (vor Wasser)'], ['bike', 'Velo (auf-/absteigen)'], ['repel', 'hält wilde Monster fern (Schritte)'], ['home', 'zurück zum letzten Heilzentrum']], def: '', if: o => o.cat === 'key' || o.cat === 'misc' },
        { k: 'heal', label: 'Heilt LP', t: 'int', min: 0, max: 9999, if: o => o.cat === 'heal', help: '9999 = vollständig' },
        { k: 'cures', label: 'Heilt Status', t: 'cures', if: o => o.cat === 'status' || o.cat === 'heal' },
        { k: 'revive', label: 'Belebt mit % LP', t: 'int', min: 1, max: 100, if: o => o.cat === 'revive' },
        { k: 'steps', label: 'Wirkt wie viele Schritte', t: 'int', min: 1, max: 9999, def: 100, if: o => o.fieldUse === 'repel' },
        { k: 'bait', label: 'Leckerli: Fangchance ×', t: 'num', min: 0, max: 10, opt: true, if: o => o.cat === 'misc', help: 'im Kampf werfen; die nächste Leine hält besser (leer = kein Leckerli)' },
        { k: 'ivUp', label: 'Kraftfutter: Anlagen +', t: 'int', min: 0, max: 15, opt: true, if: o => o.cat === 'misc', help: 'hebt alle Werte eines Monsters dauerhaft (leer = nein)' },
        { k: 'light', label: 'Licht im Nebel (+Felder Sicht)', t: 'int', min: 0, max: 9, opt: true, if: o => o.cat === 'key' || o.cat === 'misc' },
        { k: 'levelUp', label: 'Level-Gegenstand: Level +', t: 'int', min: 0, max: 10, opt: true, if: o => o.cat === 'misc', help: 'das Monster steigt sofort so viele Level auf (leer = nein)' },
        { k: 'ap', label: 'Füllt AP auf (je Attacke)', t: 'int', min: 0, max: 99, opt: true, if: o => o.cat === 'heal', help: '99 = alle Attacken wieder voll' },
        { k: 'teachFor', label: 'Lehr-Gegenstand für Monster', t: 'ref', ref: 'monsters', opt: true, if: o => o.cat === 'key' || o.cat === 'misc', help: 'nur diese Art kann ihn tragen; sie lernt danach nach und nach die Attacken unten (leer = kein Lehr-Gegenstand)' },
        { k: 'teachMoves', label: 'Attacken (der Reihe nach)', t: 'reflist', ref: 'moves', if: o => !!o.teachFor },
        { k: 'teachEvery', label: 'Neue Attacke alle wie viele Level', t: 'int', min: 1, max: 50, def: 5, if: o => !!o.teachFor },
        { k: 'sprite', label: 'Sprite', t: 'sprite', prefix: 'i_' }, { k: 'desc', label: 'Beschreibung', t: 'area' }
      ]
    },
    trainers: {
      title: 'Trainer', table: 'trainers', prefix: 'trainer', icon: t => { const c = Data.charset(t.charset); return c && c.d ? c.d[0] : ''; }, label: t => ((t.cls || '') + ' ' + (t.name || '?')).trim(),
      make: (id, name) => ({ id: id, cls: 'Trainer', name: name, charset: firstId('charsets'), sprite: '', team: firstId('monsters') ? [{ species: firstId('monsters'), level: 5 }] : [], reward: 100, intro: 'Lass uns kämpfen!', defeat: 'Ich habe verloren...', after: 'Das war ein guter Kampf.', sight: 3, repeatable: false, cond: [], ai: 'smart', song: '' }),
      fields: [
        { k: 'name', label: 'Name', t: 'text' }, { k: 'cls', label: 'Trainerklasse', t: 'text', ph: 'z.B. Jungspund' },
        { k: 'charset', label: 'Figur (Oberwelt)', t: 'ref', ref: 'charsets' }, { k: 'sprite', label: 'Kampfgrafik', t: 'sprite', prefix: 'tr_', w0: 40, h0: 48, help: 'leer = vergrösserte Oberwelt-Figur' },
        { t: 'h', label: 'Monsterteam' },
        { k: 'team', label: 'Team', t: 'list', add: 'Monster', of: [{ k: 'species', label: 'Monster', t: 'ref', ref: 'monsters' }, { k: 'level', label: 'Level', t: 'int', min: 1, max: MAX_LEVEL, def: 5 }, { k: 'moves', label: 'Attacken (leer = automatisch nach Level)', t: 'reflist', ref: 'moves' }] },
        { k: 'reward', label: 'Preisgeld', t: 'int', min: 0, max: 99999 },
        { k: 'ai', label: 'Kampf-KI', t: 'select', opts: [['smart', 'überlegt (wählt wirksame Attacken)'], ['random', 'zufällig']] },
        { k: 'items', label: 'Heilgegenstände (KI)', t: 'list', add: 'Gegenstand', of: [{ k: 'item', label: 'Gegenstand', t: 'ref', ref: 'items' }, { k: 'n', label: 'Anzahl', t: 'int', min: 1, max: 9, def: 1 }] },
        { k: 'song', label: 'Kampfmusik', t: 'ref', ref: 'songs', opt: true, help: 'leer = Standard' },
        { t: 'h', label: 'Dialoge' },
        { k: 'intro', label: 'Vor dem Kampf', t: 'area' }, { k: 'defeat', label: 'Nach der Niederlage (im Kampf)', t: 'area' }, { k: 'after', label: 'Später (beim Ansprechen)', t: 'area' },
        { t: 'h', label: 'Verhalten' },
        { k: 'sight', label: 'Sichtweite (Felder)', t: 'int', min: 0, max: 10, help: '0 = kämpft nur, wenn man ihn anspricht' },
        { k: 'repeatable', label: 'Wiederholbarer Kampf', t: 'bool' }, { k: 'cond', label: 'Kampfbedingungen', t: 'conds' }
      ]
    },
    shops: {
      title: 'Shops', table: 'shops', prefix: 'shop', label: s => s.name || '?',
      make: (id, name) => ({ id: id, name: name, stock: [] }),
      fields: [{ k: 'name', label: 'Name', t: 'text' }, { t: 'custom', label: '', render: () => edEl('div', { class: 'ed-hint', text: 'Einem NPC zuweisen: im Karteneditor beim NPC die Vorlage "Händler" wählen (Aktion "Shop öffnen").' }) },
        { k: 'stock', label: 'Sortiment', t: 'list', add: 'Ware', of: [{ k: 'item', label: 'Gegenstand', t: 'ref', ref: 'items' }, { k: 'price', label: 'Preis (leer = Standard)', t: 'int', min: 0, opt: true }, { k: 'cond', label: 'Nur erhältlich, wenn', t: 'conds', empty: '(immer erhältlich) ' }] }]
    },
    gyms: {
      title: 'Arenen', table: 'gyms', prefix: 'gym', icon: g => g.badge && g.badge.sprite, label: g => g.name || '?',
      make: (id, name) => ({ id: id, name: name, map: firstId('maps'), leader: firstId('trainers'), trainers: [], badge: { name: 'Neue Medaille', sprite: DB.sprites.badge_empty ? 'badge_empty' : '' }, entryCond: [], entryDenied: '', needTrainers: false, leaderDenied: '', rewards: [], winText: '' }),
      fields: [
        { k: 'name', label: 'Name', t: 'text' }, { k: 'map', label: 'Arena-Karte', t: 'ref', ref: 'maps', help: 'Übergänge auf diese Karte prüfen die Zugangsbedingungen' },
        { k: 'leader', label: 'Arena-Leiter', t: 'ref', ref: 'trainers', help: 'Sieg über diesen Trainer vergibt die Medaille (einmalig)' },
        { k: 'trainers', label: 'Arena-Trainer', t: 'reflist', ref: 'trainers' },
        { k: 'needTrainers', label: 'Leiter erst nach allen Trainern', t: 'bool' }, { k: 'leaderDenied', label: 'Text, falls noch Trainer fehlen', t: 'text' },
        { t: 'h', label: 'Arenamedaille' },
        { k: 'badge.name', label: 'Name der Medaille', t: 'text' }, { k: 'badge.sprite', label: 'Medaillen-Sprite', t: 'sprite', prefix: 'badge_' },
        { t: 'h', label: 'Zugang' },
        { k: 'entryCond', label: 'Zugangsbedingungen', t: 'conds' }, { k: 'entryDenied', label: 'Text bei verweigertem Zutritt', t: 'text' },
        { t: 'h', label: 'Sieg' },
        { k: 'rewards', label: 'Belohnungen (einmalig)', t: 'actions' }, { k: 'winText', label: 'Text nach der Belohnung', t: 'area' },
        { t: 'custom', label: '', render: () => edEl('div', { class: 'ed-hint', text: 'Neue Gebiete freischalten: einem Übergang, Wächter-NPC oder einer Shop-Ware die Bedingung "Spieler besitzt Arenamedaille" geben.' }) }
      ]
    },
    quests: {
      title: 'Quests', table: 'quests', prefix: 'quest', label: q => q.name || '?',
      make: (id, name) => ({ id: id, name: name, desc: '', rewards: [] }),
      fields: [{ k: 'name', label: 'Name', t: 'text' }, { k: 'desc', label: 'Beschreibung', t: 'area' }, { k: 'rewards', label: 'Belohnungen beim Abschluss', t: 'actions' },
        { t: 'custom', label: '', render: () => edEl('div', { class: 'ed-hint', text: 'Starten/Abschliessen über die Aktionen "Quest starten" / "Quest abschliessen" bei NPCs und Ereignissen; abfragen über die Bedingungen "Quest läuft" / "Quest abgeschlossen".' }) }]
    },
    charsets: {
      title: 'Figuren', table: 'charsets', prefix: 'figur', icon: c => (c.d || [])[0], iconScale: 2, label: c => c.name || c.id,
      make: (id, name) => { const base = DB.charsets[0] || {}; return { id: id, name: name, d: (base.d || ['', '']).slice(), u: (base.u || ['', '']).slice(), s: (base.s || ['', '']).slice() }; },
      fields: [{ k: 'name', label: 'Name', t: 'text' }, { t: 'custom', label: '', render: () => edEl('div', { class: 'ed-hint', text: 'Je Richtung zwei Frames (stehend / Schritt). Die Seitenansicht blickt nach links; rechts wird gespiegelt. Animationsvorschau im Pixel-Editor.' }) },
        { k: 'd.0', label: 'Unten – stehend', t: 'sprite', prefix: 'c_' }, { k: 'd.1', label: 'Unten – Schritt', t: 'sprite', prefix: 'c_' },
        { k: 'u.0', label: 'Oben – stehend', t: 'sprite', prefix: 'c_' }, { k: 'u.1', label: 'Oben – Schritt', t: 'sprite', prefix: 'c_' },
        { k: 's.0', label: 'Seite – stehend', t: 'sprite', prefix: 'c_' }, { k: 's.1', label: 'Seite – Schritt', t: 'sprite', prefix: 'c_' }]
    },
    tiles: {
      title: 'Tiles', table: 'tiles', prefix: '', icon: t => t.sprite, iconScale: 1, label: t => t.name || '?', numeric: true,
      make: (id, name) => ({ id: id, name: name, sprite: '', solid: false, kind: '' }),
      fields: [{ k: 'name', label: 'Name', t: 'text' }, { k: 'sprite', label: 'Sprite (16×16)', t: 'sprite', prefix: 't_' },
        { k: 'frames', label: 'Animationsframes', t: 'spritelist', help: 'leer = nicht animiert' }, { k: 'speed', label: 'Ticks pro Frame', t: 'int', min: 4, max: 240, opt: true, help: 'leer = 28 (60 Ticks = 1 Sekunde)' },
        { k: 'solid', label: 'Nicht begehbar', t: 'bool' }, { k: 'kind', label: 'Art', t: 'select', opts: () => Object.keys(TILE_KINDS).map(k => [k, TILE_KINDS[k]]) }]
    },
    songs: {
      title: 'Musik', table: 'songs', prefix: 'song', label: s => s.name || s.id,
      make: (id, name) => ({ id: id, name: name, bpm: 120, loop: true, tracks: [{ wave: 'sq50', vol: 0.5, seq: 'c4:4 e4:4 g4:4 c5:4' }] }),
      buttons: s => [edBtn('▶ Abspielen', () => { Sound.unlock(); Sound.invalidate(); Sound.stopSong(); Sound.playSong(s.id, true); }, 'sm on'), edBtn('■ Stopp', () => { Sound.stopSong(); Sound.wantId = ''; }, 'sm')],
      fields: [{ k: 'name', label: 'Name', t: 'text' }, { k: 'bpm', label: 'Tempo (bpm)', t: 'int', min: 30, max: 300 }, { k: 'loop', label: 'Endlosschleife', t: 'bool', def: true },
        { t: 'custom', label: '', render: () => edEl('div', { class: 'ed-hint', text: 'Notation: note+oktave:länge, Länge in Sechzehnteln (4 = Viertel). Beispiel: c4:4 e4:2 f#4:2 r:4 – r = Pause. Rauschen: k (Kick), s (Snare), h (Hi-Hat). Kürzere Spuren wiederholen sich.' }) },
        { k: 'tracks', label: 'Spuren', t: 'list', add: 'Spur', of: [{ k: 'wave', label: 'Klang', t: 'select', opts: WAVES }, { k: 'vol', label: 'Lautstärke', t: 'num', min: 0, max: 1, def: 0.5 }, { k: 'seq', label: 'Noten', t: 'area', rows: 4 }] }]
    },
    sfx: {
      title: 'Soundeffekte', table: 'sfx', prefix: 'sfx', label: s => s.name || s.id,
      make: (id, name) => ({ id: id, name: name, steps: [{ w: 'sq50', f: 880, d: 0.08, v: 0.4 }] }),
      buttons: s => [edBtn('▶ Abspielen', () => { Sound.unlock(); if (!Opt.sound) Editor.toast('Der Ton ist in den Optionen des Spiels ausgeschaltet.', true); setTimeout(() => Sound.sfx(s.id), 60); }, 'sm on')],
      fields: [{ k: 'name', label: 'Name', t: 'text' },
        { k: 'steps', label: 'Schritte (nacheinander)', t: 'list', add: 'Schritt', of: [{ k: 'w', label: 'Klang', t: 'select', opts: WAVES }, { k: 'f', label: 'Frequenz Hz', t: 'num', min: 0, def: 880 }, { k: 'f2', label: 'Ziel-Hz (Slide)', t: 'num', min: 0, opt: true }, { k: 'd', label: 'Dauer s', t: 'num', min: 0.005, max: 3, def: 0.08 }, { k: 'v', label: 'Lautstärke', t: 'num', min: 0, max: 1, def: 0.4 }] }]
    }
  };

  // Felder der Projekt-Einstellungen (DB.meta).
  Editor.META_FIELDS = [
    { t: 'h', label: 'Projekt' },
    { k: 'title', label: 'Spieltitel', t: 'text' }, { k: 'subtitle', label: 'Untertitel (Titelbild)', t: 'text', opt: true }, { k: 'author', label: 'Autor', t: 'text' },
    { k: 'id', label: 'Projekt-ID', t: 'text', help: 'Bestimmt den Speicherplatz für Spielstände und Arbeitskopie – nur ändern, wenn ein neues Spiel entstehen soll.' },
    { t: 'h', label: 'Spielstart' },
    { k: 'startMap', label: 'Startkarte', t: 'ref', ref: 'maps' }, { t: 'group', label: 'Startposition', fields: [{ k: 'startX', label: 'X', t: 'int', min: 0 }, { k: 'startY', label: 'Y', t: 'int', min: 0 }, { k: 'startDir', label: 'Blick', t: 'dir' }] },
    { k: 'startMoney', label: 'Startgeld', t: 'int', min: 0 }, { k: 'playerCharset', label: 'Spielerfigur', t: 'ref', ref: 'charsets' }, { k: 'bikeCharset', label: 'Spielerfigur auf dem Velo', t: 'ref', ref: 'charsets', opt: true },
    { k: 'defaultName', label: 'Vorgabe Spielername', t: 'text' }, { k: 'defaultRival', label: 'Vorgabe Rivalenname', t: 'text', help: 'leer = keine Abfrage' },
    { k: 'intro', label: 'Begrüssung (Neues Spiel)', t: 'area', rows: 5 }, { k: 'outro', label: 'Abschluss der Begrüssung', t: 'area' },
    { t: 'h', label: 'Regeln' },
    { k: 'dexFlag', label: 'Lexikon ab Flag', t: 'flag', help: 'leer = von Anfang an im Menü' },
    { k: 'whiteoutLoss', label: 'Geldverlust bei Niederlage', t: 'num', min: 0, max: 1, help: '0.25 = ein Viertel; gilt nur, wenn die Schwierigkeitsstufe nichts vorgibt' },
    { t: 'h', label: 'Schwierigkeitsstufen (Auswahl bei NEUES SPIEL, später in den OPTIONEN)' },
    { k: 'difficulties', label: 'Stufen', t: 'list', add: 'Stufe', of: [
      { k: 'name', label: 'Name', t: 'text', help: 'max. 17 Zeichen' }, { k: 'desc', label: 'Beschreibung', t: 'text' },
      { k: 'enemy', label: 'Trainer-Level ×', t: 'num', min: 0.3, max: 3, def: 1 }, { k: 'exp', label: 'EP ×', t: 'num', min: 0.1, max: 10, def: 1 }, { k: 'catch', label: 'Fangchance ×', t: 'num', min: 0.1, max: 10, def: 1 },
      { k: 'money', label: 'Preisgeld ×', t: 'num', min: 0, max: 10, def: 1 }, { k: 'loss', label: 'Geldverlust (0–1)', t: 'num', min: 0, max: 1, def: 0.25 },
      { k: 'ai', label: 'Gegner-KI', t: 'select', opts: [['dumb', 'tollpatschig'], ['normal', 'normal'], ['sharp', 'gnadenlos']], def: 'normal' }] },
    { k: 'titleMonster', label: 'Monster im Titelbild', t: 'ref', ref: 'monsters', opt: true },
    { t: 'h', label: 'Standardmusik' },
    { k: 'songs.title', label: 'Titelbild', t: 'ref', ref: 'songs', opt: true }, { k: 'songs.wild', label: 'Kampf (wild)', t: 'ref', ref: 'songs', opt: true }, { k: 'songs.trainer', label: 'Kampf (Trainer)', t: 'ref', ref: 'songs', opt: true },
    { k: 'songs.leader', label: 'Kampf (Arenaleiter)', t: 'ref', ref: 'songs', opt: true }, { k: 'songs.victory', label: 'Sieg', t: 'ref', ref: 'songs', opt: true }, { k: 'songs.evolution', label: 'Entwicklung', t: 'ref', ref: 'songs', opt: true },
    { t: 'h', label: 'Testspiel aus dem Editor' },
    { k: 'testTeam', label: 'Testteam ("Hier testen")', t: 'list', add: 'Monster', of: [{ k: 'species', label: 'Monster', t: 'ref', ref: 'monsters' }, { k: 'level', label: 'Level', t: 'int', min: 1, max: MAX_LEVEL, def: 10 }] }
  ];
})();

// Typentabelle als anklickbare Matrix (DB.typeChart; fehlender Eintrag = Faktor 1).
Editor.typeMatrix = function () {
  const wrap = edEl('div', { style: 'overflow:auto' }), tb = edEl('table', { class: 'ed-matrix' }), types = DB.types;
  const head = edEl('tr', {}, [edEl('th', { text: 'Angriff ↓ / Vert. →' })]); for (const d of types) head.appendChild(edEl('th', { class: 'v', text: d.name })); tb.appendChild(head);
  const show = (td, f) => { td.textContent = f === 1 ? '' : f === 0.5 ? '½' : String(f); td.className = f === 2 ? 'f2' : f === 0.5 ? 'f05' : f === 0 ? 'f0' : ''; };
  for (const a of types) {
    const tr = edEl('tr', {}, [edEl('th', { text: a.name, style: 'text-align:right' })]);
    for (const d of types) {
      const get = () => { const r = DB.typeChart[a.id]; return r && r[d.id] != null ? r[d.id] : 1; };
      const td = edEl('td', { title: a.name + ' gegen ' + d.name, onclick: () => { const next = { 1: 2, 2: 0.5, 0.5: 0, 0: 1 }[get()]; const row = DB.typeChart[a.id] = DB.typeChart[a.id] || {}; if (next === 1) delete row[d.id]; else row[d.id] = next; show(td, next); Editor.commit(); } });
      show(td, get()); tr.appendChild(td);
    }
    tb.appendChild(tr);
  }
  wrap.appendChild(tb); return wrap;
};

// Erzeugt eine Listen-/Formularseite für eine Datentabelle gemäss Editor.SCHEMAS[key].
Editor.dbPage = function (key) {
  const S = Editor.SCHEMAS[key];
  const pg = {
    filter: '',
    render(main) {
      const table = DB[S.table];
      const cur = () => table.find(e => e && String(e.id) === String(Editor.sel[key])) || null;
      if (!cur() && table.some(Boolean)) Editor.sel[key] = table.find(Boolean).id;
      const items = edEl('div', { class: 'ed-items' }), form = edEl('div', { class: 'ed-form' });
      const drawList = () => {
        items.innerHTML = ''; const q = pg.filter.trim().toLowerCase();
        for (const e of table) {
          if (!e || typeof e !== 'object') continue;
          const label = S.label(e); if (q && (label + ' ' + e.id).toLowerCase().indexOf(q) < 0) continue;
          const row = edEl('div', { class: 'ed-item' + (String(e.id) === String(Editor.sel[key]) ? ' on' : ''), 'data-id': e.id, onclick: () => { Editor.sel[key] = e.id; drawList(); drawForm(); } });
          if (S.icon) row.appendChild(Editor.spriteCanvas(S.icon(e), S.iconScale || 1));
          row.appendChild(edEl('span', { text: label })); row.appendChild(edEl('small', { text: S.numeric ? '#' + e.id : e.id }));
          items.appendChild(row);
        }
        if (!table.length) items.appendChild(edEl('div', { class: 'ed-hint', style: 'padding:10px', text: 'Noch keine Einträge. Mit "Neu" anlegen.' }));
      };
      const onChange = () => { Data.reindex(); if (key === 'songs') Sound.invalidate(); Editor.commit(); const e = cur(), row = e && items.querySelector('.ed-item.on span'); if (row) row.textContent = S.label(e); };
      const drawForm = () => {
        const top = form.scrollTop; form.innerHTML = ''; const e = cur();
        if (!e) { form.appendChild(edEl('div', { class: 'ed-hint', text: 'Kein Eintrag ausgewählt.' })); return; }
        form.appendChild(edEl('h2', {}, [S.title + ': ' + S.label(e), edEl('small', { text: 'ID: ' + e.id }), ...(S.buttons ? S.buttons(e) : [])]));
        form.appendChild(Editor.fields(e, S.fields, onChange, { rerender: drawForm }));
        if (S.extra) S.extra(form, e);
        form.scrollTop = top;
      };
      const add = async () => {
        const auto = S.numeric ? Math.max(0, ...table.map(e => +e.id || 0)) + 1 : Data.newId(S.table, S.prefix);
        const r = await Editor.dialog({ title: S.title + ': neuer Eintrag', fields: (S.numeric ? [] : [{ k: 'id', label: 'ID (dauerhaft, nicht änderbar)', t: 'text' }]).concat([{ k: 'name', label: 'Name', t: 'text' }]), values: { id: auto, name: 'Neu' } });
        if (!r) return; const id = S.numeric ? auto : Editor.cleanId(r.id);
        if (!id || table.some(e => String(e.id) === String(id))) { Editor.toast('Die ID "' + id + '" ist ungültig oder bereits vergeben.', true); return; }
        table.push(S.make(id, r.name || 'Neu')); Editor.sel[key] = id; Data.reindex(); Editor.commit(); Editor.render();
      };
      const dup = () => {
        const e = cur(); if (!e) return; const c = U.clone(e);
        c.id = S.numeric ? Math.max(0, ...table.map(x => +x.id || 0)) + 1 : Data.newId(S.table, S.prefix); if (c.name) c.name = (c.name + ' 2').substr(0, 24);
        if (key === 'monsters') c.no = Math.max(0, ...DB.monsters.map(m => m.no | 0)) + 1;
        table.splice(table.indexOf(e) + 1, 0, c); Editor.sel[key] = c.id; Data.reindex(); Editor.commit(); Editor.render();
      };
      const del = async () => {
        const e = cur(); if (!e) return;
        if (!(await Editor.confirm('"' + S.label(e) + '" (ID ' + e.id + ') wirklich löschen?\nVerweise darauf meldet anschliessend die Validierung.', 'Löschen'))) return;
        const i = table.indexOf(e); table.splice(i, 1); Editor.sel[key] = table.length ? table[Math.min(i, table.length - 1)].id : null; Data.reindex(); Editor.commit(); Editor.render();
      };
      const search = edEl('input', { type: 'search', placeholder: 'Suchen…', value: pg.filter, oninput: ev => { pg.filter = ev.target.value; drawList(); } });
      main.appendChild(edEl('div', { class: 'ed-col ed-list' }, [edEl('div', { class: 'ed-listhead' }, [search, edBtn('Neu', add, 'sm pri'), edBtn('Dupl.', dup, 'sm', 'Duplizieren'), edBtn('Löschen', del, 'sm danger')]), items]));
      main.appendChild(form); drawList(); drawForm();
      const on = items.querySelector('.ed-item.on'); if (on && on.scrollIntoView) on.scrollIntoView({ block: 'nearest' });
    }
  };
  return pg;
};
for (const k of Object.keys(Editor.SCHEMAS)) Editor.pages[k] = Editor.dbPage(k);

// Projekt-Einstellungen (DB.meta) als einzelnes Formular.
Editor.pages.meta = {
  render(main) {
    const form = edEl('div', { class: 'ed-form' });
    const draw = () => { form.innerHTML = ''; form.appendChild(edEl('h2', { text: 'Projekt-Einstellungen' })); form.appendChild(Editor.fields(DB.meta, Editor.META_FIELDS, () => { if (!DB.meta.id) DB.meta.id = 'projekt'; Editor.commit(); }, { rerender: draw })); };
    draw(); main.appendChild(form);
  }
};
