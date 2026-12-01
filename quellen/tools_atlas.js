// Kartenatlas: alle Karten als beschriftete Bildseiten (PNG).
//   Seite 1: Weltkarte (alle Aussenkarten zusammengesetzt) mit Inhaltsverzeichnis
//   danach je eine Seite pro Stadt/Route mit ihren Innenräumen und Höhlen.
// Auf jeder Karte: nummerierte Ausgänge (blau, "von hier nach dort", mit Seitenzahl), Trainer (rot, mit Sichtlinie und Team),
// Gegenstände (gelb), Personen (orange: Heilung, Laden, Aufgaben, Geschenke), Besonderes (violett: Rudelführer, Starter,
// PC, Rätsel …) und Gebiete mit wilden Animoras (farbig hinterlegt, mit Liste).
// Alle Angaben kommen direkt aus der Spieldatei – die Seiten zeigen genau den Stand dieser Datei.
// Aufruf:  node tools_atlas.js <Spiel.html> <Ausgabeordner>
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
const [file, outDir] = process.argv.slice(2);
if (!file || !outDir) { console.error('Aufruf: node tools_atlas.js <Spiel.html> <Ausgabeordner>'); process.exit(1); }

function ATLAS() {
  Engine.manual = true;
  const warn = [], WIDTH = 1232;
  const RIVAL = DB.meta.defaultRival || 'RIVALE';
  const txt = s => String(s == null ? '' : s).replace(/\{RIVAL\}/g, RIVAL).replace(/\{PLAYER\}/g, 'Spieler');
  const esc = s => txt(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const SMALL = /^(von|der|die|das|des|dem|den|am|im|zum|zur|und|bei|auf|an|in)$/;
  const nice = s => { s = txt(s); if (s !== s.toUpperCase()) return s; return s.toLowerCase().split(' ').map((w, i) => i && SMALL.test(w) ? w : w.replace(/(^|[\-–(])(\S)/g, (a, b, c) => b + c.toUpperCase())).join(' '); };
  const mapName = id => Data.map(id) ? nice(Data.map(id).name) : id;
  const monName = id => Data.hasMon(id) ? Data.mon(id).name : id;
  const itemName = id => Data.idx.items[id] ? Data.item(id).name : id;
  const trName = tr => (txt(tr.cls) + ' ' + txt(tr.name)).trim();
  const quest = id => { const q = DB.quests.find(q => q.id === id); return q ? '„' + q.name + '“' : id; };
  const walk = (acts, f) => { for (const a of acts || []) { if (!a || typeof a !== 'object') continue; f(a); for (const v of Object.values(a)) if (Array.isArray(v)) { if (v.length && v[0] && typeof v[0] === 'object' && 'k' in v[0]) walk(v, f); else for (const o of v) if (o && Array.isArray(o.do)) walk(o.do, f); } } };
  const actsOf = e => { const l = []; for (const pg of e.pages || []) walk(pg.do, a => l.push(a)); return l; };
  // Wer setzt welches Flag? (für verständliche Bedingungen: "nach Steintruhe (Kriegergruft)" statt eines Flag-Namens)
  const setter = {}, starterOf = {};
  const scan = (acts, f) => { if (!Array.isArray(acts)) return; f(acts); for (const a of acts) if (a && typeof a === 'object') for (const v of Object.values(a)) if (Array.isArray(v)) { if (v.length && v[0] && typeof v[0] === 'object' && 'k' in v[0]) scan(v, f); else for (const o of v) if (o && Array.isArray(o.do)) scan(o.do, f); } };
  for (const m of DB.maps) for (const e of m.events.concat(m.npcs)) for (const pg of e.pages || []) scan(pg.do, arr => {
    for (const a of arr) if (a && a.k === 'setFlag' && a.value !== false && !setter[a.flag]) setter[a.flag] = { name: e.name || e.id, map: m.id };
    const gm = arr.find(a => a && a.k === 'giveMonster'), sv = arr.find(a => a && a.k === 'setVar' && a.name === 'starter'); if (gm && sv) starterOf[sv.value] = gm.species;
  });
  let curMap = '';
  const FLAGS = { has_starter: 'Starter-Animora erhalten', has_dex: 'Lexikon erhalten', champion: 'Champion', liga_champion: 'Liga gewonnen', liga_mama: 'Rivale ruft seine Mama' };
  const one = c => {
    const n = !!c.not;
    switch (c.k) {
      case 'badges': return (c.op === '<' || c.op === '<=') ? 'mit weniger als ' + c.n + ' Medaillen' : 'ab ' + c.n + ' Medaillen';
      case 'hasBadge': { const g = DB.gyms.find(g => g.id === c.gym); return (n ? 'ohne ' : 'mit ') + (g ? g.badge.name : c.gym); }
      case 'hasItem': return (n ? 'ohne ' : 'mit ') + itemName(c.item);
      case 'hasParty': return n ? 'ohne Animora' : 'mit eigenem Animora';
      case 'dexCaught': return 'ab ' + c.n + ' gefangenen Animoras';
      case 'questActive': return (n ? 'ausser während ' : 'während ') + quest(c.quest);
      case 'questDone': return n ? 'bis ' + quest(c.quest) + ' erledigt ist' : 'nach ' + quest(c.quest);
      case 'trainerDefeated': { const t = Data.trainer(c.trainer); return (n ? 'bis zum Sieg gegen ' : 'nach Sieg gegen ') + (t ? trName(t) : c.trainer); }
      case 'caught': return n ? 'bis ' + monName(c.species) + ' gefangen ist' : 'nach Fang von ' + monName(c.species);
      case 'seen': return n ? 'bis ' + monName(c.species) + ' gesehen wurde' : 'nachdem ' + monName(c.species) + ' gesehen wurde';
      case 'var': return c.name === 'starter' && starterOf[c.value] && /^==?$/.test(c.op) ? 'bei Starter ' + monName(starterOf[c.value]) : 'je nach Fortschritt';
      case 'flag': { const w = setter[c.flag], f = FLAGS[c.flag] ? FLAGS[c.flag] : w ? '„' + nice(w.name) + '“' + (w.map !== curMap ? ' (' + mapName(w.map) + ')' : '') : 'Ereignis „' + c.flag.replace(/_/g, ' ') + '“'; return (n ? 'bis ' : 'nach ') + f; }
      case 'blockAt': return 'wenn ein Felsblock dort liegt';
      default: return c.k;
    }
  };
  const condText = l => [...new Set((l || []).map(one))].join(', ');
  const DIRW = { north: 'Norden', east: 'Osten', south: 'Süden', west: 'Westen' }, ARROW = { north: '↑', east: '→', south: '↓', west: '←' };

  // ---------- Gruppen und Seiten ----------
  const byId = id => Data.map(id);
  let first = null; { const q = [DB.meta.startMap], s = new Set(q); while (q.length && !first) { const m = byId(q.shift()); if (!m) continue; if (m.kind === 'outdoor') { first = m; break; } for (const w of m.warps) if (byId(w.toMap) && !s.has(w.toMap)) { s.add(w.toMap); q.push(w.toMap); } } }
  first = first || DB.maps.find(m => m.kind === 'outdoor');
  const outs = []; { const q = [first], s = new Set([first.id]); while (q.length) { const m = q.shift(); outs.push(m); for (const d of ['north', 'east', 'south', 'west']) { const c = m.connections[d], n = c && byId(c.map); if (n && n.kind === 'outdoor' && !s.has(n.id)) { s.add(n.id); q.push(n); } } } for (const m of DB.maps) if (m.kind === 'outdoor' && !s.has(m.id)) outs.push(m); }
  const used = new Set(outs.map(m => m.id)), groups = [];
  for (const o of outs) { const inner = [], todo = [o]; while (todo.length) { const m = todo.shift(); for (const w of m.warps) { const t = byId(w.toMap); if (t && !used.has(t.id)) { used.add(t.id); inner.push(t); todo.push(t); } } } groups.push({ title: nice(o.name), maps: [o].concat(inner) }); }
  const rest = DB.maps.filter(m => !used.has(m.id)); if (rest.length) groups.push({ title: 'Weitere Orte', maps: rest });
  const pageOf = {}; groups.forEach((g, i) => { g.page = i + 2; for (const m of g.maps) pageOf[m.id] = g.page; });
  const TOTAL = groups.length + 1;

  // ---------- Ausgänge (nummeriert) ----------
  const edgeRuns = (m, d) => {
    const cells = []; const n = d === 'north' || d === 'south' ? m.w : m.h;
    for (let i = 0; i < n; i++) cells.push(d === 'north' ? [i, 0] : d === 'south' ? [i, m.h - 1] : d === 'west' ? [0, i] : [m.w - 1, i]);
    const runs = []; let cur = null; for (const c of cells) { if (!Data.solidAt(m, c[0], c[1])) { if (!cur) runs.push(cur = []); cur.push(c); } else cur = null; } return runs;
  };
  const exits = {}, incoming = {};
  for (const m of DB.maps) {
    const list = [];
    for (const d of ['north', 'east', 'south', 'west']) {
      const c = m.connections[d]; if (!c || !byId(c.map)) continue;
      const runs = edgeRuns(m, d); if (!runs.length) { warn.push(m.id + ': Kartenrand ' + d + ' ohne freies Feld'); continue; }
      list.push({ kind: 'edge', dir: d, to: c.map, cells: runs.map(r => r[Math.floor((r.length - 1) / 2)]), cond: [] });
    }
    const cl = [];
    for (const w of m.warps) {
      if (!byId(w.toMap)) { warn.push(m.id + ': Übergang ins Leere (' + w.toMap + ')'); continue; }
      const k = cl.find(c => c.to === w.toMap && c.cells.some(p => Math.abs(p[0] - w.x) + Math.abs(p[1] - w.y) <= 2));
      if (k) { k.cells.push([w.x, w.y]); k.cond = k.cond.concat(w.cond || []); } else cl.push({ kind: 'warp', wkind: w.kind, to: w.toMap, cells: [[w.x, w.y]], cond: (w.cond || []).slice() });
    }
    for (const c of cl) { c.cells.sort((a, b) => a[1] - b[1] || a[0] - b[0]); c.badge = [c.cells[0]]; list.push(c); }
    for (const e of list) if (e.kind === 'edge') e.badge = e.cells;
    list.sort((a, b) => a.badge[0][1] - b.badge[0][1] || a.badge[0][0] - b.badge[0][0]);
    list.forEach((e, i) => { e.n = i + 1; (incoming[e.to] = incoming[e.to] || []).push({ from: m.id, n: e.n }); });
    exits[m.id] = list;
  }

  // ---------- Inhalte einer Karte ----------
  const kindAt = (m, x, y) => { for (const ly of ['objects', 'deco', 'ground']) { const id = m.layers[ly][y * m.w + x], t = id && Data.tile(id); if (t && t.kind) return t.kind; } return ''; };
  // Bedingungen ohne die "bis ich selbst erledigt bin"-Flags (ein Gegenstand verschwindet ohnehin, wenn man ihn aufhebt)
  const own = (e, l) => { const mine = new Set(actsOf(e).filter(a => a.k === 'setFlag' && a.value !== false).map(a => a.flag)); return (l || []).filter(c => !(c.k === 'flag' && c.not && mine.has(c.flag))); };
  function content(m) {
    curMap = m.id;
    const trainers = [], people = [], items = [], special = [];
    for (const n of m.npcs) {
      const acts = actsOf(n), bat = acts.find(a => a.k === 'battle'), tid = n.trainer || (bat && bat.trainer), tr = tid && Data.trainer(tid);
      const later = condText(own(n, n.visibleIf));
      if (tr) {
        const gym = DB.gyms.find(g => g.leader === tr.id), gymT = DB.gyms.find(g => (g.trainers || []).includes(tr.id));
        trainers.push({ x: n.x, y: n.y, dir: n.dir || 'down', tr, gym, gymT, sight: gym ? 0 : (tr.sight | 0), talk: !n.trainer, later, also: acts.some(a => a.k === 'heal') ? 'heilt danach dein Team' : '' });
        continue;
      }
      const tags = [];
      if (acts.some(a => a.k === 'heal')) tags.push('heilt dein Team');
      for (const a of acts.filter(a => a.k === 'shop')) { const sh = (DB.shops || []).find(s => s.id === a.shop); tags.push('Laden' + (sh ? ': ' + [...new Set((sh.stock || []).map(s => itemName(s.item)))].join(', ') : '')); }
      for (const a of acts.filter(a => a.k === 'startQuest')) tags.push('Aufgabe ' + quest(a.quest));
      const gifts = [...new Set(acts.filter(a => a.k === 'giveItem').map(a => itemName(a.item) + ((a.n | 0) > 1 ? ' ×' + a.n : '')))]; if (gifts.length) tags.push('schenkt ' + gifts.join(', '));
      const mons = acts.filter(a => a.k === 'giveMonster'); if (mons.length) tags.push('schenkt ' + mons.map(a => monName(a.species) + ' Lv' + a.level).join(', '));
      if (acts.some(a => a.k === 'choice')) tags.push('Quiz');
      if (acts.some(a => a.k === 'takeItem') && !acts.some(a => a.k === 'startQuest')) tags.push('möchte etwas haben');
      people.push({ x: n.x, y: n.y, name: nice(n.name || n.id), tags, later });
    }
    const spot = {};
    for (const e of m.events) {
      const acts = actsOf(e), later = condText(own(e, e.visibleIf));
      if (!e.sprite && e.trigger !== 'interact' && Data.solidAt(m, e.x, e.y)) continue;       // unsichtbare Hilfs-Ereignisse in der Wand (Rätsel-Mechanik)
      const wild = acts.find(a => a.k === 'wildBattle'), gm = acts.filter(a => a.k === 'giveMonster'), bat = acts.find(a => a.k === 'battle'), gi = acts.filter(a => a.k === 'giveItem');
      let label = null;
      if (wild) label = 'Wildes ' + monName(wild.species) + ' Lv' + wild.level + (wild.strong ? ' (besonders stark' + (wild.noFlee ? ', keine Flucht' : '') + ')' : '') + (gi.length ? ' – Belohnung: ' + [...new Set(gi.map(a => itemName(a.item)))].join(', ') : '');
      else if (gm.length) label = 'Animora: ' + gm.map(a => monName(a.species) + ' Lv' + a.level).join(' / ');
      else if (bat) { const t = Data.trainer(bat.trainer); label = 'Kampf gegen ' + (t ? trName(t) + ' (' + t.team.map(x => monName(x.species) + ' ' + x.level).join(', ') + ')' : bat.trainer); }
      else if (gi.length) { items.push({ x: e.x, y: e.y, label: [...new Set(gi.map(a => itemName(a.item) + ((a.n | 0) > 1 ? ' ×' + a.n : '')))].join(' / '), hidden: !e.sprite, cond: [...new Set([later, condText(own(e, (e.pages || []).filter(p => JSON.stringify(p.do).includes('"giveItem"')).flatMap(p => p.if || [])))].filter(Boolean))].join(', ') }); continue; }
      else if (acts.some(a => a.k === 'storage')) label = 'PC (Animora-Speicher)';
      else if (acts.some(a => a.k === 'choice')) label = 'Quiz-Frage';
      else if (e.pushable || e.sprite === 't_boulder') label = 'Felsblock (schiebbar)';
      else if (/^t_lever/.test(e.sprite)) label = 'Hebel';
      else if (/^s_brazier/.test(e.sprite)) label = 'Feuerschale';
      else if (e.sprite === 't_gate') label = 'Tor';
      else if (e.sprite === 's_note') label = 'Zettel';
      else if (e.sprite === 's_bike_broken') label = 'Kaputtes Velo';
      else if (e.sprite === 's_glint') label = 'Etwas glitzert';
      else if (e.sprite === 's_gear') label = nice(e.name || 'Zahnrad');
      else if (/tafel/i.test(e.name || '') && acts.every(a => a.k === 'say')) label = nice(e.name) + ' (Hinweis)';
      else if (acts.every(a => ['say', 'sfx', 'wait', 'exclaim'].includes(a.k))) continue;       // Schilder, Statuen, schlafende Tiere
      else label = 'Ereignis „' + nice(e.name || e.id) + '“';
      const key = e.x + ',' + e.y + ',' + label.split(' ')[0]; if (spot[key]) continue; spot[key] = 1;
      special.push({ x: e.x, y: e.y, label, later });
    }
    // wilde Animoras
    const tables = m.encounters.filter(t => t.slots && t.slots.length), zones = {};
    const zt = {}; for (const t of tables) if (!t.method) zt[t.zone | 0] = t;
    for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
      const v = m.layers.encounter ? m.layers.encounter[y * m.w + x] | 0 : 0; let z = v === 9 ? 0 : v > 0 ? v : kindAt(m, x, y) === 'grass' ? 1 : 0;
      if (z && zt[z]) (zones[z] = zones[z] || []).push([x, y]);
    }
    return { trainers, people, items, special, tables, zones };
  }

  // ---------- Pixelbild einer Karte (16 px je Feld) ----------
  function pixels(m) {
    const c = document.createElement('canvas'); c.width = m.w * 16; c.height = m.h * 16;
    const old = Gfx.ctx, x = c.getContext('2d'); Gfx.ctx = x;
    try {
      x.fillStyle = 'rgb(' + Gfx.pal[3].join(',') + ')'; x.fillRect(0, 0, c.width, c.height);
      for (const ly of ['ground', 'deco', 'objects']) for (let ty = 0; ty < m.h; ty++) for (let tx = 0; tx < m.w; tx++) { const t = m.layers[ly][ty * m.w + tx]; if (t) World.drawTile(t, tx * 16, ty * 16); }
      const drawn = new Set();
      for (const e of m.events.slice().sort((a, b) => ((a.visibleIf || []).length) - ((b.visibleIf || []).length))) { if (!e.sprite || !DB.sprites[e.sprite] || drawn.has(e.x + ',' + e.y)) continue; drawn.add(e.x + ',' + e.y); const s = DB.sprites[e.sprite]; Gfx.spr(e.sprite, e.x * 16 + ((16 - s.w) >> 1), e.y * 16 + 16 - s.h); }
      for (const n of m.npcs) { const cs = Data.charset(n.charset); if (!cs) continue; const fr = ({ down: cs.d, up: cs.u, left: cs.s, right: cs.s })[n.dir || 'down'] || cs.d; const k = fr && fr[0], s = k && DB.sprites[k]; if (s) Gfx.spr(k, n.x * 16 + ((16 - s.w) >> 1), n.y * 16 + 16 - s.h); }
    } finally { Gfx.ctx = old; }
    return c;
  }

  // ---------- Darstellung ----------
  const css = document.createElement('style');
  css.textContent = `
  #atlas{position:absolute;left:0;top:0;z-index:99999;background:#eef6e4;color:#14221c;font-family:Inter,Arial,sans-serif;width:1280px}
  #atlas .pg{padding:24px;box-sizing:border-box;width:1280px;background:#eef6e4}
  #atlas h1{margin:0;font-size:30px;font-weight:900;letter-spacing:.5px}
  #atlas .sub{font-size:17px;font-weight:700;color:#346856;margin:4px 0 12px}
  #atlas .key{display:flex;flex-wrap:wrap;gap:14px;font-size:14px;font-weight:600;margin-bottom:18px;align-items:center;background:#fff;border:2px solid #14221c;border-radius:10px;padding:8px 12px}
  #atlas .key span.k{display:inline-flex;align-items:center;gap:6px}
  #atlas .blk{background:#fff;border:3px solid #14221c;border-radius:12px;padding:12px;box-shadow:4px 4px 0 #346856;box-sizing:border-box}
  #atlas .blk h2{margin:0 0 2px;font-size:22px;font-weight:900}
  #atlas .blk .in{font-size:14px;font-weight:600;color:#346856;margin-bottom:8px;line-height:1.5}
  #atlas .mapw{position:relative;display:inline-block;line-height:0;border:2px solid #14221c}
  #atlas .mapw canvas{image-rendering:pixelated;display:block}
  #atlas .bd{position:absolute;display:inline-flex;align-items:center;justify-content:center;font-weight:900;color:#fff;border:2px solid #fff;box-shadow:0 1px 3px rgba(0,0,0,.6);line-height:1;box-sizing:border-box;z-index:3;white-space:nowrap}
  #atlas .lg .bd,#atlas .key .bd,#atlas .in .bd{position:static;box-shadow:none;border-width:1.5px;font-size:11px;height:20px;min-width:20px;padding:0 4px;vertical-align:middle}
  #atlas .ex{background:#1f5fd1;border-radius:999px}
  #atlas .tr{background:#d62828;border-radius:5px}
  #atlas .it{background:#f2b705;color:#14221c !important;border-radius:5px}
  #atlas .pe{background:#ee6c1d;border-radius:5px}
  #atlas .sp{background:#6a3fb5;border-radius:5px}
  #atlas .sight{position:absolute;background:rgba(214,40,40,.22);border:1.5px dashed rgba(214,40,40,.85);box-sizing:border-box;z-index:2}
  #atlas .zone{position:absolute;z-index:1}
  #atlas .lg{columns:3;column-gap:22px;font-size:14px;line-height:1.38;margin-top:10px}
  #atlas .lg.n1{columns:1}
  #atlas .lg h3{font-size:13px;font-weight:900;letter-spacing:.6px;margin:0 0 4px;color:#346856;break-after:avoid}
  #atlas .lg .sec{break-inside:avoid;margin-bottom:10px}
  #atlas .lg .li{break-inside:avoid;margin:0 0 5px;padding-left:2px}
  #atlas .mut{color:#5b6f66;font-weight:500}
  #atlas .sw{display:inline-block;width:18px;height:14px;border:1.5px solid #14221c;vertical-align:middle;margin-right:4px}
  #atlas .row{display:flex;flex-wrap:wrap;gap:16px;align-items:flex-start;margin-top:16px}
  #atlas .ft{margin-top:14px;font-size:13px;font-weight:600;color:#346856;text-align:right}
  #atlas .wl{position:absolute;transform:translate(-50%,-50%);background:rgba(255,255,255,.92);border:2px solid #14221c;border-radius:7px;padding:2px 6px;font-size:12.5px;font-weight:900;line-height:1.15;text-align:center;white-space:nowrap;z-index:3}
  #atlas .wt{line-height:1.25;position:absolute;background:#f2b705;border:2px solid #14221c;border-radius:6px;padding:2px 6px;font-size:12px;font-weight:900;white-space:nowrap;z-index:4;box-shadow:0 1px 4px rgba(0,0,0,.5)}
  #atlas .wl small{display:block;font-size:11px;font-weight:700;color:#346856}
  #atlas .idx{columns:3;column-gap:22px;font-size:14px;line-height:1.45;margin-top:14px}
  #atlas .idx div{break-inside:avoid;margin-bottom:6px}`;
  document.head.appendChild(css);
  const root = document.createElement('div'); root.id = 'atlas'; document.body.appendChild(root);
  const ZC = ['', 'rgba(255,196,0,.38)', 'rgba(255,110,40,.34)', 'rgba(70,170,255,.34)', 'rgba(255,60,160,.30)', 'rgba(0,200,170,.32)', 'rgba(150,100,255,.30)', 'rgba(120,120,120,.35)', 'rgba(0,120,255,.3)'];
  const KEY = '<div class="key"><span class="k"><span class="bd ex">1</span>Ausgang – führt zur genannten Karte</span><span class="k"><span class="bd tr">T1</span>Trainer (Rot gestrichelt: Sichtlinie)</span><span class="k"><span class="bd it">G1</span>Gegenstand</span><span class="k"><span class="bd pe">P1</span>Person</span><span class="k"><span class="bd sp">★1</span>Besonderes</span><span class="k"><span class="sw" style="background:' + ZC[1] + '"></span>Wilde Animoras</span></div>';
  const head = (pg, title) => '<h1>' + esc(DB.meta.title).toUpperCase() + ' · KARTENATLAS</h1><div class="sub">Seite ' + pg + ' von ' + TOTAL + ' · ' + esc(title) + '</div>';
  const foot = '<div class="ft">Stand: Version ' + LM_VERSION + ' · Trainer-Level für MITTEL (EINFACH ×0,85, SCHWIERIG ×1,12)</div>';
  const pgRef = (id, here) => pageOf[id] === here ? '' : ' <span class="mut">(S. ' + pageOf[id] + ')</span>';

  function block(m, here, wide) {
    const maxW = wide ? WIDTH - 28 : (m.w * 16 * 3 <= 560 ? 560 : WIDTH - 28);
    const s = Math.max(1, Math.min(3, Math.floor(maxW / (m.w * 16)))), T = 16 * s, bs = Math.max(19, Math.round(T * 0.56)), fs = Math.max(11, Math.round(bs * 0.55));
    const C = content(m), ex = exits[m.id];
    const b = document.createElement('div'); b.className = 'blk';
    const inc = (incoming[m.id] || []).map(r => esc(mapName(r.from)) + ' <span class="bd ex">' + r.n + '</span>' + (pageOf[r.from] !== here ? ' <span class="mut">(S. ' + pageOf[r.from] + ')</span>' : ''));
    const kindTxt = m.kind === 'outdoor' ? 'Aussenkarte' : m.kind === 'cave' ? 'Höhle' : 'Innenraum';
    b.innerHTML = '<h2>' + esc(nice(m.name)) + '</h2><div class="in">' + kindTxt + ' · ' + m.w + '×' + m.h + ' Felder' + (m.fogSight > 0 ? ' · Nebel: ' + m.fogSight + ' Felder Sicht' : '') + (inc.length ? '<br>Hierher von: ' + inc.join(' · ') : '') + '</div>';
    const mw = document.createElement('div'); mw.className = 'mapw'; const cv = pixels(m); cv.style.width = m.w * T + 'px'; cv.style.height = m.h * T + 'px'; mw.appendChild(cv); b.appendChild(mw);
    const add = (cls, x, y, html, slot) => { const d = document.createElement('div'); d.className = 'bd ' + cls; d.innerHTML = html; d.style.cssText = 'left:' + (x * T - 4 + (slot | 0) * (bs - 2)) + 'px;top:' + (y * T - 5) + 'px;height:' + bs + 'px;min-width:' + bs + 'px;padding:0 ' + Math.round(bs * 0.18) + 'px;font-size:' + fs + 'px'; mw.appendChild(d); };
    const used = {}; const slot = (x, y) => { const k = x + ',' + y; used[k] = (used[k] || 0) + 1; return used[k] - 1; };
    // Gebiete mit wilden Animoras
    for (const z in C.zones) for (const [x, y] of C.zones[z]) { const d = document.createElement('div'); d.className = 'zone'; d.style.cssText = 'left:' + x * T + 'px;top:' + y * T + 'px;width:' + T + 'px;height:' + T + 'px;background:' + (ZC[z] || ZC[1]); mw.appendChild(d); }
    // Sichtlinien
    const sightDone = new Set();
    for (const t of C.trainers) if (t.sight > 0 && !sightDone.has(t.x + ',' + t.y)) { sightDone.add(t.x + ',' + t.y);
      const d = DIRS[t.dir] || DIRS.down; let n = 0; for (let i = 1; i <= t.sight; i++) { const x = t.x + d.x * i, y = t.y + d.y * i; if (Data.solidAt(m, x, y) || m.npcs.some(o => o.x === x && o.y === y)) break; n = i; }
      if (!n) continue; const x0 = Math.min(t.x + d.x, t.x + d.x * n), y0 = Math.min(t.y + d.y, t.y + d.y * n), w = d.x ? n : 1, h = d.y ? n : 1;
      const el = document.createElement('div'); el.className = 'sight'; el.style.cssText = 'left:' + (x0 * T + T * 0.2) + 'px;top:' + (y0 * T + T * 0.2) + 'px;width:' + (w * T - T * 0.4) + 'px;height:' + (h * T - T * 0.4) + 'px'; mw.appendChild(el);
    }
    const sortXY = l => l.sort((a, b) => a.y - b.y || a.x - b.x);
    sortXY(C.trainers); sortXY(C.items); sortXY(C.people); sortXY(C.special);
    for (const e of ex) for (const [x, y] of e.badge) add('ex', x, y, String(e.n), slot(x, y));
    TOT.t += C.trainers.length; TOT.i += C.items.length; TOT.p += C.people.length; TOT.s += C.special.length;
    let tn = 0; C.trainers.forEach((t, i) => { const prev = C.trainers[i - 1]; if (prev && prev.x === t.x && prev.y === t.y) { t.no = prev.no; return; } t.no = ++tn; add('tr', t.x, t.y, 'T' + t.no, slot(t.x, t.y)); });
    C.items.forEach((t, i) => add('it', t.x, t.y, 'G' + (i + 1), slot(t.x, t.y)));
    C.people.forEach((t, i) => add('pe', t.x, t.y, 'P' + (i + 1), slot(t.x, t.y)));
    C.special.forEach((t, i) => add('sp', t.x, t.y, '★' + (i + 1), slot(t.x, t.y)));
    // Legende
    const sec = (title, rows) => rows.length ? '<div class="sec"><h3>' + title + '</h3>' + rows.join('') + '</div>' : '';
    const li = (bd, html) => '<div class="li">' + bd + ' ' + html + '</div>';
    const exRows = ex.map(e => li('<span class="bd ex">' + e.n + '</span>', (e.kind === 'edge' ? 'Weg nach ' + DIRW[e.dir] + ' → ' : (byId(e.to).kind === 'outdoor' ? (m.kind === 'outdoor' ? 'Durchgang → ' : 'Ausgang → ') : byId(e.to).kind === 'cave' ? 'Höhle → ' : 'Tür → ')) + '<b>' + esc(mapName(e.to)) + '</b>' + pgRef(e.to, here) + (e.cond.length ? ' <span class="mut">(nur ' + esc(condText(e.cond)) + ')</span>' : '')));
    const trRows = C.trainers.map((t, i) => li('<span class="bd tr">T' + t.no + '</span>', '<b>' + esc(trName(t.tr)) + '</b>' + (t.gym ? ' <span class="mut">– Arenaleitung, ' + esc(t.gym.badge.name) + '</span>' : t.gymT ? ' <span class="mut">– Arena</span>' : '') + ': ' + esc(t.tr.team.map(x => monName(x.species) + ' ' + x.level).join(', ')) + ' <span class="mut">' + [t.sight > 0 ? 'Sicht ' + t.sight : (t.gym ? '' : 'ansprechen'), t.tr.reward ? '$' + t.tr.reward : '', t.also, esc(t.later)].filter(Boolean).join(' · ') + '</span>'));
    const itRows = C.items.map((t, i) => li('<span class="bd it">G' + (i + 1) + '</span>', '<b>' + esc(t.label) + '</b>' + (t.hidden || t.cond ? ' <span class="mut">' + [t.hidden ? 'versteckt' : '', esc(t.cond)].filter(Boolean).join(' · ') + '</span>' : '')));
    const peRows = C.people.map((t, i) => li('<span class="bd pe">P' + (i + 1) + '</span>', '<b>' + esc(t.name) + '</b>' + (t.tags.length ? ' – ' + esc(t.tags.join(' · ')) : '') + (t.later ? ' <span class="mut">(' + esc(t.later) + ')</span>' : '')));
    const spRows = C.special.map((t, i) => li('<span class="bd sp">★' + (i + 1) + '</span>', esc(t.label) + (t.later ? ' <span class="mut">(' + esc(t.later) + ')</span>' : '')));
    const wiRows = C.tables.map(t => { const z = t.zone | 0, sw = !t.method && C.zones[z] ? '<span class="sw" style="background:' + (ZC[z] || ZC[1]) + '"></span>' : ''; const how = t.method === 'fish' ? ' (mit Angel am Wasser)' : t.method === 'fog' ? ' (überall im Nebel)' : '';
      return '<div class="li">' + sw + '<b>' + esc(t.name) + '</b>' + how + ': ' + esc(t.slots.map(s => monName(s.species) + ' ' + (s.min === s.max || !s.max ? s.min : s.min + '–' + s.max)).join(', ')) + (t.rate != null ? ' <span class="mut">(' + t.rate + ' %)</span>' : '') + '</div>'; });
    const lg = document.createElement('div'); lg.className = 'lg' + (wide ? '' : ' n1');
    lg.innerHTML = sec('AUSGÄNGE', exRows) + sec('TRAINER', trRows) + sec('GEGENSTÄNDE', itRows) + sec('PERSONEN', peRows) + sec('BESONDERES', spRows) + sec('WILDE ANIMORAS', wiRows);
    if (!wide) lg.style.width = Math.max(m.w * T, 380) + 'px';
    if (!lg.textContent.trim()) lg.innerHTML = '<span class="mut">Nichts Besonderes.</span>';
    b.appendChild(lg);
    return b;
  }

  const pages = [], TOT = { t: 0, i: 0, p: 0, s: 0 };
  // ---------- Seite 1: Weltkarte ----------
  {
    // Die Karten werden über ihre Verbindungen aneinandergesetzt. Die Spielwelt ist nicht überall eben: Manche Karte käme dabei
    // auf einer anderen zu liegen (im Spiel sieht man nie beide gleichzeitig). Solche Karten werden auf den nächsten freien Platz
    // versetzt und mit einer gestrichelten Linie an ihren Nachbarn gehängt.
    const pos = {}, links = [], moved = [];
    const free = (X, Y, w, h, gap, skip) => !Object.keys(pos).some(k => { if (k === skip) return false; const o = byId(k), [ox, oy] = pos[k]; return X < ox + o.w + gap && ox < X + w + gap && Y < oy + o.h + gap && oy < Y + h + gap; });
    const natural = (m, d, n, o) => { const [X, Y] = pos[m.id]; return d === 'north' ? [X + o, Y - n.h] : d === 'south' ? [X + o, Y + m.h] : d === 'west' ? [X - n.w, Y + o] : [X + m.w, Y + o]; };
    pos[first.id] = [0, 0]; const q = [first];
    while (q.length) {
      const m = q.shift();
      for (const d of ['north', 'east', 'south', 'west']) {
        const c = m.connections[d], n = c && byId(c.map); if (!n || n.kind !== 'outdoor') continue;
        const [nx, ny] = natural(m, d, n, c.offset | 0);
        if (pos[n.id]) { if ((pos[n.id][0] !== nx || pos[n.id][1] !== ny) && !links.some(l => (l.a === n.id && l.b === m.id) || (l.a === m.id && l.b === n.id))) links.push({ a: m.id, b: n.id, d }); continue; }
        let p = free(nx, ny, n.w, n.h, 0) ? [nx, ny] : null;
        // Ersatzplatz: in der richtigen Himmelsrichtung (z.B. bei "Süden" unterhalb der Ausgangskarte), möglichst nahe am echten Platz
        const [X, Y] = pos[m.id], ok = (px, py) => d === 'south' ? py >= Y + m.h + 2 : d === 'north' ? py + n.h <= Y - 2 : d === 'east' ? px >= X + m.w + 2 : px + n.w <= X - 2;
        for (let r = 1; !p && r < 400; r++) { let best = null, bd = 1e9; for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue; const px = nx + dx, py = ny + dy; if (!ok(px, py) || !free(px, py, n.w, n.h, 3)) continue; const dd = Math.abs(dx) + Math.abs(dy); if (dd < bd) { bd = dd; best = [px, py]; } } p = best; }
        if (p[0] !== nx || p[1] !== ny) { links.push({ a: m.id, b: n.id, d }); moved.push(n.id); }
        pos[n.id] = p; q.push(n);
      }
    }
    if (moved.length) warn.push('Weltkarte: versetzt gezeichnet (würden sich sonst überlappen): ' + moved.join(', '));
    const ws = outs.filter(m => pos[m.id]); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const m of ws) { const [X, Y] = pos[m.id]; x0 = Math.min(x0, X); y0 = Math.min(y0, Y); x1 = Math.max(x1, X + m.w); y1 = Math.max(y1, Y + m.h); }
    const W = x1 - x0, H = y1 - y0, ppt = Math.min(8, WIDTH / W);
    const pg = document.createElement('div'); pg.className = 'pg'; pg.id = 'atlas-1'; pg.innerHTML = head(1, 'Weltkarte – alle Städte und Routen') + '<div class="key"><span class="k">Jede Stadt und Route mit ihrer Seitenzahl im Atlas. Innenräume und Höhlen stehen auf der Seite des Ortes, von dem aus man sie betritt.' + (links.length ? ' Gelbe Schilder: Übergang zu einer Karte, die hier versetzt gezeichnet ist – an ihrer echten Stelle läge sie auf einer anderen Karte.' : '') + '</span></div>';
    const wrap = document.createElement('div'); wrap.className = 'mapw'; wrap.style.background = 'rgb(' + Gfx.pal[3].join(',') + ')';
    const cv = document.createElement('canvas'); cv.width = Math.round(W * ppt * 2); cv.height = Math.round(H * ppt * 2); cv.style.width = W * ppt + 'px'; cv.style.height = H * ppt + 'px'; cv.style.imageRendering = 'auto';
    const x = cv.getContext('2d'); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high';
    for (const m of ws) { const [X, Y] = pos[m.id]; x.drawImage(pixels(m), (X - x0) * ppt * 2, (Y - y0) * ppt * 2, m.w * ppt * 2, m.h * ppt * 2); x.strokeStyle = 'rgba(255,255,255,.75)'; x.lineWidth = 2; x.strokeRect((X - x0) * ppt * 2 + 1, (Y - y0) * ppt * 2 + 1, m.w * ppt * 2 - 2, m.h * ppt * 2 - 2); }
    // Versetzte Karten: gelbe Schilder an beiden Enden des Übergangs ("↓ zu Nebelmoor" / "↑ zu Route 6")
    const mid = (id, d) => { const m = byId(id), [X, Y] = pos[id]; return d === 'north' ? [X + m.w / 2, Y] : d === 'south' ? [X + m.w / 2, Y + m.h] : d === 'west' ? [X, Y + m.h / 2] : [X + m.w, Y + m.h / 2]; };
    const OPP = { north: 'south', south: 'north', east: 'west', west: 'east' };
    const tags = []; for (const l of links) { tags.push({ at: mid(l.a, l.d), d: l.d, text: ARROW[l.d] + ' zu ' + mapName(l.b) }); tags.push({ at: mid(l.b, OPP[l.d]), d: OPP[l.d], text: ARROW[OPP[l.d]] + ' zu ' + mapName(l.a) }); }
    wrap.appendChild(cv);
    for (const t of tags) { const l = document.createElement('div'); l.className = 'wt'; l.textContent = t.text; const [tx, ty] = t.at; l.style.left = (tx - x0) * ppt + 'px'; l.style.top = (ty - y0) * ppt + 'px'; l.style.transform = t.d === 'north' ? 'translate(-50%,-10%)' : t.d === 'south' ? 'translate(-50%,-90%)' : t.d === 'west' ? 'translate(-6%,-50%)' : 'translate(-94%,-50%)'; wrap.appendChild(l); }
    for (const m of ws) { const [X, Y] = pos[m.id], l = document.createElement('div'); l.className = 'wl'; l.style.left = (X - x0 + m.w / 2) * ppt + 'px'; l.style.top = (Y - y0 + m.h / 2) * ppt + 'px'; l.innerHTML = esc(nice(m.name)) + '<small>S. ' + pageOf[m.id] + (m.id === first.id ? ' · Start' : '') + '</small>'; wrap.appendChild(l); }
    pg.appendChild(wrap);
    const idx = document.createElement('div'); idx.className = 'idx';
    idx.innerHTML = groups.map(g => '<div><b>S. ' + g.page + ' ' + esc(g.title) + '</b>' + (g.maps.length > 1 ? '<br><span class="mut">' + esc(g.maps.slice(g.maps[0].kind === 'outdoor' ? 1 : 0).map(m => nice(m.name)).join(', ')) + '</span>' : '') + '</div>').join('');
    pg.appendChild(idx); pg.insertAdjacentHTML('beforeend', foot); root.appendChild(pg); pages.push({ id: pg.id, file: 'Karten-01-Weltkarte.png' });
  }
  // ---------- Seiten je Ort ----------
  for (const g of groups) {
    const pg = document.createElement('div'); pg.className = 'pg'; pg.id = 'atlas-' + g.page; pg.innerHTML = head(g.page, g.title + (g.maps.length > 1 ? ' mit ' + (g.maps.length - 1) + (g.maps.length === 2 ? ' Innenraum' : ' Innenräumen') : '')) + KEY;
    const [o, ...inner] = g.maps[0].kind === 'outdoor' ? g.maps : [null].concat(g.maps);
    if (o) pg.appendChild(block(o, g.page, true));
    if (inner.length) { const row = document.createElement('div'); row.className = 'row'; for (const m of inner) row.appendChild(block(m, g.page, false)); pg.appendChild(row); }
    pg.insertAdjacentHTML('beforeend', foot); root.appendChild(pg);
    pages.push({ id: pg.id, file: 'Karten-' + String(g.page).padStart(2, '0') + '-' + g.title.replace(/[^A-Za-z0-9ÄÖÜäöüß]+/g, '-').replace(/-+$/, '') + '.png' });
  }
  const stats = { maps: DB.maps.length, pages: pages.length, exits: Object.values(exits).reduce((s, l) => s + l.length, 0), trainers: TOT.t, items: TOT.i, people: TOT.p, special: TOT.s,
    dataTrainers: DB.maps.reduce((n, m) => n + m.npcs.filter(x => x.trainer || actsOf(x).some(a => a.k === 'battle')).length, 0),
    dataItems: DB.maps.reduce((n, m) => n + m.events.filter(e => { const a = actsOf(e); return a.some(x => x.k === 'giveItem') && !a.some(x => ['wildBattle', 'giveMonster', 'battle'].includes(x.k)); }).length, 0) };
  return { pages, warn, stats };
}

(async () => {
  fs.mkdirSync(outDir, { recursive: true });
  for (const f of fs.readdirSync(outDir)) if (/^Karten-.*\.png$/.test(f)) fs.unlinkSync(path.join(outDir, f));
  const browser = await chromium.launch(), page = await (await browser.newContext({ viewport: { width: 1280, height: 1000 }, deviceScaleFactor: +(process.env.ATLAS_DSF || 2) })).newPage();
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto('file://' + path.resolve(file)); await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.ticks > 2);
  const res = await page.evaluate(ATLAS);
  await page.evaluate(() => document.fonts && document.fonts.ready);
  for (const p of res.pages) { const f = path.join(outDir, p.file); await (await page.$('#' + p.id)).screenshot({ path: f }); console.log('OK ' + f + '  ' + (fs.statSync(f).size / 1024).toFixed(0) + ' KB'); }
  const S = res.stats;
  console.log('Karten: ' + S.maps + ', Seiten: ' + S.pages + ', Ausgänge: ' + S.exits + ', Trainer: ' + S.trainers + ' (in den Daten ' + S.dataTrainers + '), Gegenstände: ' + S.items + ' (in den Daten ' + S.dataItems + '), Personen: ' + S.people + ', Besonderes: ' + S.special);
  if (S.trainers !== S.dataTrainers || S.items !== S.dataItems) { console.log('FEHLER Zählung stimmt nicht mit den Daten überein'); process.exitCode = 1; }
  for (const w of res.warn) console.log('HINWEIS ' + w);
  for (const e of errors) console.log('FEHLER ' + e);
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
