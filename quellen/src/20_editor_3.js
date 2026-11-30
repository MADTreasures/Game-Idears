
// ===== [20] EDITOR – Teil 3: Karteneditor (inkl. NPCs, Ereignisse, Übergänge) ==
// Automatische Kollision eines Feldes wie in World.cellSolid, aber für beliebige Karten (ohne Spielstand).
Editor.cellSolid = function (m, x, y) { return Data.solidAt(m, x, y); };

Editor.pages.maps = (function () {
  // Zustand des Karteneditors (bleibt beim Schliessen/Testen erhalten).
  // zoom = Vergrösserung (auch gebrochen); fit = Zoom automatisch so wählen, dass die ganze Karte sichtbar ist; sideOpen = Eigenschaftenfenster (schmale Bildschirme)
  const M = { mapId: null, layer: 'ground', tool: 'select', move: null, tile: 1, colVal: 2, zoneVal: 1, zoom: 2, fit: true, fitZoom: 0, sideOpen: false, grid: true, dim: true, allLayers: true, sel: null, clip: null, stamp: null, ent: null, pick: null, palTab: 'tiles', palFilter: '', palCat: '', pan: false, panning: null, hover: null, drag: null, entDrag: null, down: false, wide: false, sx: 0, sy: 0 };
  const TILE_LAYERS = ['ground', 'deco', 'objects'];
  const LAYERS = [['ground', 'Boden'], ['deco', 'Dekoration'], ['objects', 'Objekte'], ['collision', 'Kollision'], ['encounter', 'Begegnungszonen'], ['npcs', 'NPCs'], ['events', 'Ereignisse'], ['warps', 'Übergänge']];
  const TOOLS = [['select', 'Auswählen', 'S'], ['pen', 'Stift', 'B'], ['erase', 'Radierer', 'E'], ['fill', 'Füllen', 'F'], ['rect', 'Rechteck', 'R'], ['pick', 'Pipette', 'I']];
  const SEL_LAYERS = ['ground', 'deco', 'objects', 'collision', 'encounter'];
  const ENT_KIND = { npcs: 'npc', events: 'event', warps: 'warp' }, ENT_LAYER = { npc: 'npcs', event: 'events', warp: 'warps' }, ENT_LABEL = { npc: 'NPC', event: 'Ereignis', warp: 'Übergang' };
  const ZONE_COL = ['', '#4fc3f7', '#ffb74d', '#ba68c8', '#81c784', '#e57373', '#fff176', '#4db6ac', '#f06292'];
  let cv = null, cx = null, wrap = null, side = null, statusEl = null, zoomLbl = null, zoomBarEl = null, raf = 0, pinch = null, resizeT = 0;
  const ptrs = new Map();                        // aktive Zeiger (für Zwei-Finger-Zoom)
  const ZOOMS = [0.25, 0.33, 0.5, 0.75, 1, 1.5, 2, 3, 4, 5, 6];

  const map = () => Data.map(M.mapId) || DB.maps[0] || null;
  const isTileLayer = () => TILE_LAYERS.includes(M.layer);
  const isPaintLayer = () => isTileLayer() || M.layer === 'collision' || M.layer === 'encounter';
  const curVal = () => M.layer === 'collision' ? M.colVal : M.layer === 'encounter' ? M.zoneVal : M.tile;
  const entList = (m, kind) => kind === 'npc' ? m.npcs : kind === 'event' ? m.events : m.warps;
  const curEnt = () => { const m = map(); return m && M.ent ? entList(m, M.ent.kind).find(e => e.id === M.ent.id) || null : null; };
  const firstId = t => (DB[t] && DB[t][0] ? DB[t][0].id : '');
  const normRect = d => ({ x: Math.min(d.x0, d.x1), y: Math.min(d.y0, d.y1), w: Math.abs(d.x1 - d.x0) + 1, h: Math.abs(d.y1 - d.y0) + 1 });
  const commit = () => { Data.reindex(); Editor.commit(); };
  function rerender() { if (wrap) { M.sx = wrap.scrollLeft; M.sy = wrap.scrollTop; } Editor.render(); }
  // --- Zoom ----------------------------------------------------------------------
  // Grösster Zoom, bei dem die ganze Karte in die Arbeitsfläche passt.
  // Die Zoom-Leiste liegt entweder unten (waagrecht) oder rechts (senkrecht); dafür wird Platz freigehalten, damit sie nie Karte verdeckt.
  function fitFor(vertical) {
    const m = map(); if (!m || !wrap) return 0; const aw = wrap.clientWidth - 14 - (vertical ? 60 : 0), ah = wrap.clientHeight - 14 - (vertical ? 0 : 56); if (aw < 40 || ah < 40) return 0;
    const z = Math.min(aw / (m.w * 16), ah / (m.h * 16));
    return U.clamp(z >= 1 ? Math.floor(z * 4) / 4 : Math.floor(z * 20) / 20, 0.2, 6);      // ab 1x in Viertelschritten
  }
  function setBar() { if (!wrap || !zoomBarEl) return; wrap.classList.toggle('barv', !!M.barV); wrap.classList.toggle('barh', !M.barV); zoomBarEl.classList.toggle('v', !!M.barV); }
  function showZoom() { if (zoomLbl) zoomLbl.textContent = Math.round(M.zoom * 100) + '%'; }
  function applyFit() {
    setBar(); if (!M.fit) return; const zh = fitFor(false), zv = fitFor(true); if (!zh && !zv) return;
    M.barV = zv > zh; setBar(); M.zoom = M.fitZoom = Math.max(zh, zv); showZoom();      // die Lage wählen, die den grösseren Zoom erlaubt
  }
  function zoomStep(dir) { const z = dir > 0 ? ZOOMS.find(v => v > M.zoom + 0.001) : ZOOMS.slice().reverse().find(v => v < M.zoom - 0.001); M.zoom = z || (dir > 0 ? 6 : 0.25); M.fit = false; rerender(); }
  function fitAll() { M.fit = true; M.fitZoom = 0; M.sx = M.sy = 0; if (wrap) { wrap.scrollLeft = 0; wrap.scrollTop = 0; } Editor.render(); }
  window.addEventListener('resize', () => {     // Bildschirm gedreht / Fenstergrösse geändert: Karte neu einpassen (ohne die Oberfläche neu aufzubauen)
    clearTimeout(resizeT); resizeT = setTimeout(() => { if (Engine.editorOpen && Editor.page === 'maps' && M.fit && cv && cv.isConnected) { applyFit(); draw(); } }, 180);
  });
  function uniqueEntId(list, prefix) { let n = list.length + 1, id; do { id = prefix + n++; } while (list.some(e => e.id === id)); return id; }

  // --- Zeichnen ----------------------------------------------------------------
  function draw() { if (!raf) raf = requestAnimationFrame(() => { raf = 0; try { drawNow(); } catch (e) { console.warn('Leinenmeister-Editor: Karte konnte nicht gezeichnet werden', e); } }); }
  function marker(x, y, col, txt) { cx.fillStyle = col; cx.globalAlpha = 0.85; cx.fillRect(x * 16 + 1, y * 16 + 1, 14, 14); cx.globalAlpha = 1; cx.fillStyle = '#fff'; cx.font = 'bold 9px sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(txt, x * 16 + 8, y * 16 + 8.5); }
  function outline(x, y, w, h, col, lw) { cx.strokeStyle = col; cx.lineWidth = lw || 1; cx.strokeRect(x * 16 + 0.5, y * 16 + 0.5, w * 16 - 1, h * 16 - 1); }
  function drawStamp(s, ox, oy, m) {
    for (const l of TILE_LAYERS) { const a = s.layers[l]; if (!a) continue; for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) { const t = Data.tile(a[j * s.w + i]); if (t && ox + i < m.w && oy + j < m.h) cx.drawImage(Gfx.get(t.sprite), (ox + i) * 16, (oy + j) * 16); } }
  }
  function drawNow() {
    const m = map(); if (!m || !cv || !cv.isConnected) return;
    const z = M.zoom, W = Math.max(1, Math.round(m.w * 16 * z)), H = Math.max(1, Math.round(m.h * 16 * z));
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    cx.setTransform(z, 0, 0, z, 0, 0); cx.imageSmoothingEnabled = false;
    cx.fillStyle = '#081820'; cx.fillRect(0, 0, m.w * 16, m.h * 16);
    const tl = isTileLayer();
    for (const l of TILE_LAYERS) {
      cx.globalAlpha = tl && M.dim && l !== M.layer && M.tool !== 'select' ? 0.4 : 1; const a = m.layers[l];      // beim Auswählen nichts abschwächen (es wirkt über alle Ebenen)
      for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
        const id = a[y * m.w + x]; if (!id) continue; const t = Data.tile(id);
        if (t) cx.drawImage(Gfx.get(t.sprite), x * 16, y * 16); else { cx.fillStyle = '#f0f'; cx.fillRect(x * 16 + 2, y * 16 + 2, 12, 12); }
      }
    }
    cx.globalAlpha = 1;
    if (M.layer === 'collision') for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
      const v = m.layers.collision[y * m.w + x];
      if (Editor.cellSolid(m, x, y)) { cx.fillStyle = 'rgba(255,60,60,' + (v === 2 ? 0.55 : 0.3) + ')'; cx.fillRect(x * 16, y * 16, 16, 16); }
      if (v === 1) { cx.fillStyle = 'rgba(80,255,120,0.4)'; cx.fillRect(x * 16, y * 16, 16, 16); outline(x, y, 1, 1, '#50ff78'); } else if (v === 2) outline(x, y, 1, 1, '#ff5050');
    }
    if (M.layer === 'encounter') for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
      const v = m.layers.encounter[y * m.w + x] | 0; let grass = false;
      for (const l of TILE_LAYERS) { const t = Data.tile(m.layers[l][y * m.w + x]); if (t && t.kind === 'grass') grass = true; }
      const eff = v === 9 ? 0 : v > 0 ? v : grass ? 1 : 0;
      if (eff) { cx.fillStyle = ZONE_COL[eff] || '#fff'; cx.globalAlpha = v > 0 ? 0.6 : 0.3; cx.fillRect(x * 16, y * 16, 16, 16); cx.globalAlpha = 1; cx.fillStyle = '#000'; cx.font = (v > 0 ? 'bold ' : '') + '9px sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(String(eff), x * 16 + 8, y * 16 + 8.5); }
      else if (v === 9) { cx.strokeStyle = '#f66'; cx.lineWidth = 1; cx.beginPath(); cx.moveTo(x * 16 + 3, y * 16 + 3); cx.lineTo(x * 16 + 13, y * 16 + 13); cx.moveTo(x * 16 + 13, y * 16 + 3); cx.lineTo(x * 16 + 3, y * 16 + 13); cx.stroke(); }
    }
    // Ereignisse, Übergänge, NPCs (auf fremden Ebenen blasser)
    const fade = k => { cx.globalAlpha = M.layer === ENT_LAYER[k] || !isPaintLayer() ? 1 : 0.55; };
    fade('event'); for (const e of m.events) { if (e.sprite && DB.sprites[e.sprite]) cx.drawImage(Gfx.get(e.sprite), e.x * 16, e.y * 16); if (!e.sprite || M.layer === 'events') { cx.globalAlpha *= e.sprite ? 0.6 : 1; marker(e.x, e.y, '#2f7fd0', e.trigger === 'step' ? '▣' : e.trigger === 'enter' ? '⟳' : 'E'); fade('event'); } }
    fade('warp'); for (const w of m.warps) marker(w.x, w.y, '#8e44c8', w.kind === 'push' ? ({ down: '↓', up: '↑', left: '←', right: '→' })[w.dir || 'down'] : 'W');
    fade('npc'); for (const n of m.npcs) {
      const cs = Data.charset(n.charset), d = n.dir || 'down', key = cs ? (d === 'down' ? cs.d : d === 'up' ? cs.u : cs.s || [])[0] : null;
      if (key && DB.sprites[key]) cx.drawImage(Gfx.get(key, d === 'right'), n.x * 16, n.y * 16 - 4); else marker(n.x, n.y, '#c8a020', 'N');
      if (M.layer === 'npcs') { outline(n.x, n.y, 1, 1, n.trainer ? '#ff7043' : '#ffd24a'); const tr = n.trainer && Data.trainer(n.trainer); if (tr && tr.sight > 0) { const v = DIRS[d]; cx.strokeStyle = '#ff7043'; cx.setLineDash([2, 2]); cx.beginPath(); cx.moveTo(n.x * 16 + 8, n.y * 16 + 8); cx.lineTo((n.x + v.x * tr.sight) * 16 + 8, (n.y + v.y * tr.sight) * 16 + 8); cx.stroke(); cx.setLineDash([]); } }
    }
    cx.globalAlpha = 1;
    if (m.id === DB.meta.startMap) marker(DB.meta.startX | 0, DB.meta.startY | 0, '#2e9e4f', 'S');
    if (M.grid && z >= 0.5) { cx.strokeStyle = 'rgba(0,0,0,0.25)'; cx.lineWidth = 1 / z; cx.beginPath(); for (let x = 0; x <= m.w; x++) { cx.moveTo(x * 16, 0); cx.lineTo(x * 16, m.h * 16); } for (let y = 0; y <= m.h; y++) { cx.moveTo(0, y * 16); cx.lineTo(m.w * 16, y * 16); } cx.stroke(); }
    const e = curEnt(); if (e) outline(e.x, e.y, 1, 1, '#fff', 2);
    if (M.sel) {
      const r = M.sel, ox = M.move ? M.move.dx : 0, oy = M.move ? M.move.dy : 0, on = (i, j) => !r.mask || r.mask[j * r.w + i];
      if (ox || oy) { cx.globalAlpha = 0.85; for (const l of TILE_LAYERS) if (selLayers(r).includes(l)) for (let j = 0; j < r.h; j++) for (let i = 0; i < r.w; i++) { if (!on(i, j)) continue; const t = Data.tile(m.layers[l][(r.y + j) * m.w + r.x + i]); if (t) cx.drawImage(Gfx.get(t.sprite), (r.x + i + ox) * 16, (r.y + j + oy) * 16); } cx.globalAlpha = 1; }   // Vorschau beim Verschieben
      cx.fillStyle = 'rgba(255,210,74,0.25)'; for (let j = 0; j < r.h; j++) for (let i = 0; i < r.w; i++) if (on(i, j)) cx.fillRect((r.x + i + ox) * 16, (r.y + j + oy) * 16, 16, 16);
      cx.setLineDash([3, 2]); outline(r.x + ox, r.y + oy, r.w, r.h, '#ffd24a', 1.5); cx.setLineDash([]);
    }
    if (M.drag) { const r = normRect(M.drag); cx.fillStyle = 'rgba(255,210,74,0.25)'; cx.fillRect(r.x * 16, r.y * 16, r.w * 16, r.h * 16); outline(r.x, r.y, r.w, r.h, '#ffd24a'); }
    if (M.hover && !M.down) {
      if (M.stamp && isPaintLayer() && !M.pick) { cx.globalAlpha = 0.7; drawStamp(M.stamp, M.hover.x, M.hover.y, m); cx.globalAlpha = 1; outline(M.hover.x, M.hover.y, Math.min(M.stamp.w, m.w - M.hover.x), Math.min(M.stamp.h, m.h - M.hover.y), '#4fc3f7'); }
      else outline(M.hover.x, M.hover.y, 1, 1, M.pick ? '#50ff78' : 'rgba(255,255,255,0.8)');
    }
  }

  // --- Bearbeiten ----------------------------------------------------------------
  function setCell(m, layer, x, y, v) { if (x < 0 || y < 0 || x >= m.w || y >= m.h) return; m.layers[layer][y * m.w + x] = v; }
  function flood(m, layer, x, y, v) {
    const a = m.layers[layer], from = a[y * m.w + x]; if (from === v) return; const st = [[x, y]];
    while (st.length) { const [px, py] = st.pop(); if (px < 0 || py < 0 || px >= m.w || py >= m.h || a[py * m.w + px] !== from) continue; a[py * m.w + px] = v; st.push([px + 1, py], [px - 1, py], [px, py + 1], [px, py - 1]); }
  }
  function placeStamp(m, s, ox, oy) {
    for (const l in s.layers) { const a = s.layers[l]; if (!a || !m.layers[l]) continue; for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) { const v = a[j * s.w + i] | 0; if (s.exact || v) setCell(m, l, ox + i, oy + j, v); } }
  }
  // --- Auswahl: Bereich (Rechteck) oder zusammenhängende "Sache" (Maske); sel = {x,y,w,h,layers,mask?} -------
  const selLayers = r => r.layers || (M.allLayers ? SEL_LAYERS : [isPaintLayer() ? M.layer : 'ground']);
  const inSel = (r, x, y) => !!r && x >= r.x && y >= r.y && x < r.x + r.w && y < r.y + r.h && (!r.mask || !!r.mask[(y - r.y) * r.w + (x - r.x)]);
  function baseGround(m) { const cnt = {}; let best = 0; for (const t of m.layers.ground) if (t) { cnt[t] = (cnt[t] || 0) + 1; if (!best || cnt[t] > cnt[best]) best = t; } return best; }   // häufigster Boden: füllt Lücken
  function entAtCell(m, c) { for (const kind of ['npc', 'event', 'warp']) { const e = entList(m, kind).find(o => o.x === c.x && o.y === c.y); if (e) return { kind: kind, e: e }; } return null; }
  function entsInSel(m, r) { const out = []; if (!selLayers(r).includes('objects')) return out; for (const kind of ['npc', 'event', 'warp']) for (const e of entList(m, kind)) if (inSel(r, e.x, e.y)) out.push({ kind: kind, e: e }); return out; }
  // Antippen wählt die zusammenhängende Sache unter dem Feld: Objekte (z.B. ein Haus) vor Dekoration vor Boden (gleiche Tiles, z.B. ein Teich).
  function smartSelect(m, c) {
    if (M.layer === 'collision' || M.layer === 'encounter') return { x: c.x, y: c.y, w: 1, h: 1, layers: [M.layer] };
    for (const l of ['objects', 'deco', 'ground']) {
      const a = m.layers[l], v0 = a[c.y * m.w + c.x] | 0; if (!v0) continue;
      const hit = i => l === 'ground' ? a[i] === v0 : !!a[i], seen = new Set([c.y * m.w + c.x]), st = [[c.x, c.y]]; let x0 = c.x, x1 = c.x, y0 = c.y, y1 = c.y;
      while (st.length && seen.size <= 160) {
        const [px, py] = st.pop(); x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py);
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = px + dx, ny = py + dy, k = ny * m.w + nx; if (nx < 0 || ny < 0 || nx >= m.w || ny >= m.h || seen.has(k) || !hit(k)) continue; seen.add(k); st.push([nx, ny]); }
      }
      const w = x1 - x0 + 1, h = y1 - y0 + 1;
      if (seen.size > 120 || w > 14 || h > 14) return { x: c.x, y: c.y, w: 1, h: 1, layers: [l] };      // zu gross (z.B. Waldrand, Rasen): nur das eine Feld
      const mask = new Array(w * h).fill(false); for (const k of seen) mask[(Math.floor(k / m.w) - y0) * w + (k % m.w - x0)] = true;
      return { x: x0, y: y0, w: w, h: h, layers: [l], mask: mask.every(Boolean) ? null : mask };
    }
    return { x: c.x, y: c.y, w: 1, h: 1, layers: [isTileLayer() ? M.layer : 'ground'] };
  }
  // Übergang verschoben: Rückwege auf der Zielkarte, die auf (oder direkt neben) das alte Feld zeigen, wandern mit.
  function fixReturn(m, w, ox, oy) {
    const dst = Data.map(w.toMap), dx = w.x - ox, dy = w.y - oy; if (!dst || dst === m || (!dx && !dy)) return;
    for (const r of dst.warps) if (r.toMap === m.id && Math.abs((r.toX | 0) - ox) + Math.abs((r.toY | 0) - oy) <= 1) { r.toX = U.clamp((r.toX | 0) + dx, 0, m.w - 1); r.toY = U.clamp((r.toY | 0) + dy, 0, m.h - 1); }
  }
  // Verschiebt den Inhalt der Auswahl um dx/dy Felder (NPCs, Ereignisse und Übergänge darauf wandern mit).
  function moveSel(dx, dy) {
    const m = map(), r = M.sel; if (!m || !r || (!dx && !dy)) return; const base = baseGround(m), ents = entsInSel(m, r), lifted = {};
    for (const l of selLayers(r)) { const a = m.layers[l], buf = lifted[l] = new Array(r.w * r.h).fill(null); for (let j = 0; j < r.h; j++) for (let i = 0; i < r.w; i++) { if (r.mask && !r.mask[j * r.w + i]) continue; const k = (r.y + j) * m.w + r.x + i; buf[j * r.w + i] = a[k] | 0; a[k] = l === 'ground' ? base : 0; } }
    for (const l in lifted) for (let j = 0; j < r.h; j++) for (let i = 0; i < r.w; i++) { const v = lifted[l][j * r.w + i]; if (v !== null) setCell(m, l, r.x + i + dx, r.y + j + dy, v); }
    for (const en of ents) { const ox = en.e.x, oy = en.e.y; en.e.x = U.clamp(ox + dx, 0, m.w - 1); en.e.y = U.clamp(oy + dy, 0, m.h - 1); if (en.kind === 'warp') fixReturn(m, en.e, ox, oy); }
    r.x += dx; r.y += dy;
  }
  function copySel(cut) {
    const m = map(), r = M.sel; if (!m || !r) { Editor.toast('Zuerst mit "Auswählen" etwas markieren.', true); return; }
    const base = baseGround(m), clip = { w: r.w, h: r.h, exact: !r.mask, layers: {} };
    for (const l of selLayers(r)) { const a = clip.layers[l] = []; for (let j = 0; j < r.h; j++) for (let i = 0; i < r.w; i++) { const k = (r.y + j) * m.w + r.x + i, on = !r.mask || r.mask[j * r.w + i]; a.push(on ? m.layers[l][k] | 0 : 0); if (cut && on) m.layers[l][k] = l === 'ground' ? base : 0; } }
    M.clip = clip; if (cut) { commit(); draw(); }
    Editor.toast((cut ? 'Ausgeschnitten' : 'Kopiert') + ': ' + r.w + '×' + r.h + ' Felder. Mit "Einfügen" platzieren.');
  }
  function paste() { if (!M.clip) { Editor.toast('Die Zwischenablage ist leer.', true); return; } M.stamp = M.clip; M.tool = 'pen'; M.sel = null; if (!isPaintLayer()) M.layer = 'ground'; rerender(); Editor.toast('Klick auf die Karte fügt ein. Esc beendet das Einfügen.'); }
  // Löscht den Inhalt der Auswahl (Boden wird mit dem häufigsten Boden-Tile aufgefüllt, damit kein Loch entsteht).
  async function clearSel() {
    const m = map(), r = M.sel; if (!m || !r) return; const ents = entsInSel(m, r); let withEnts = false;
    if (ents.length) { const v = await Editor.dialog({ title: 'Auswahl löschen', ok: 'Löschen', text: 'In der Auswahl ' + (ents.length === 1 ? 'liegt 1 NPC/Ereignis/Übergang.' : 'liegen ' + ents.length + ' NPCs/Ereignisse/Übergänge.'), fields: [{ k: 'ents', label: 'Diese ebenfalls löschen', t: 'bool' }], values: { ents: true } }); if (!v) return; withEnts = !!v.ents; }
    const base = baseGround(m);
    for (const l of selLayers(r)) for (let j = 0; j < r.h; j++) for (let i = 0; i < r.w; i++) if (!r.mask || r.mask[j * r.w + i]) setCell(m, l, r.x + i, r.y + j, l === 'ground' ? base : 0);
    if (withEnts) for (const en of ents) { const list = entList(m, en.kind); list.splice(list.indexOf(en.e), 1); }
    M.sel = null; commit(); rerender();
  }
  function deselect() { M.sel = null; M.ent = null; M.move = null; renderSide(); renderPal(); draw(); }
  async function savePrefab() {
    const m = map(), r = M.sel; if (!m || !r) { Editor.toast('Zuerst mit dem Auswahl-Werkzeug einen Bereich markieren.', true); return; }
    const v = await Editor.dialog({ title: 'Auswahl als Vorlage speichern', fields: [{ k: 'name', label: 'Name der Vorlage', t: 'text' }], values: { name: 'Vorlage ' + (DB.prefabs.length + 1) } }); if (!v) return;
    const p = { id: Data.newId('prefabs', 'vorlage'), name: v.name || 'Vorlage', w: r.w, h: r.h };
    for (const l of TILE_LAYERS) { p[l] = []; for (let j = 0; j < r.h; j++) for (let i = 0; i < r.w; i++) p[l].push(m.layers[l][(r.y + j) * m.w + r.x + i] | 0); }
    DB.prefabs.push(p); M.palTab = 'prefabs'; commit(); rerender();
  }
  function newEnt(kind, m, c) {
    const id = uniqueEntId(entList(m, kind), kind);
    if (kind === 'npc') return { id: id, name: '', x: c.x, y: c.y, charset: Data.charset('man') ? 'man' : firstId('charsets'), dir: 'down', move: 'none', range: 2, trainer: '', visibleIf: [], pages: [{ if: [], do: [{ k: 'say', text: 'Hallo!' }] }] };
    if (kind === 'event') return { id: id, name: '', x: c.x, y: c.y, trigger: 'interact', sprite: '', solid: false, once: false, visibleIf: [], pages: [{ if: [], do: [{ k: 'say', text: '...' }] }] };
    return { id: id, x: c.x, y: c.y, kind: 'step', dir: 'down', toMap: m.id, toX: c.x, toY: c.y, toDir: '', cond: [], denied: '' };
  }
  function deleteEnt() { const m = map(), e = curEnt(); if (!m || !e) return; const l = entList(m, M.ent.kind); l.splice(l.indexOf(e), 1); M.ent = null; commit(); rerender(); }
  function doPick(c) {
    const p = M.pick, m = map(); M.pick = null;
    if (p.type === 'test') { Editor.test({ map: m.id, x: c.x, y: c.y }); return; }
    if (p.type === 'start') { DB.meta.startMap = m.id; DB.meta.startX = c.x; DB.meta.startY = c.y; commit(); Editor.toast('Startposition gesetzt: ' + m.name + ' (' + c.x + ', ' + c.y + ')'); rerender(); return; }
    if (p.type === 'warp') {
      const src = Data.map(p.map), w = src && src.warps.find(x => x.id === p.id);
      if (w) { w.toMap = m.id; w.toX = c.x; w.toY = c.y; commit(); }
      M.mapId = p.map; M.layer = 'warps'; M.ent = { kind: 'warp', id: p.id }; rerender();
    }
  }
  function cell(e, clampIt) {
    const m = map(), r = cv.getBoundingClientRect(); let x = Math.floor((e.clientX - r.left) / (r.width || 1) * m.w), y = Math.floor((e.clientY - r.top) / (r.height || 1) * m.h);
    if (clampIt) { x = U.clamp(x, 0, m.w - 1); y = U.clamp(y, 0, m.h - 1); } else if (x < 0 || y < 0 || x >= m.w || y >= m.h) return null;
    return { x: x, y: y };
  }
  // Zwei Finger auf der Karte: zoomen und verschieben. Ein dabei begonnener Strich wird verworfen.
  function startPinch() {
    if (M.down) {
      M.down = false; M.drag = null; M.entDrag = null;
      if (JSON.stringify(DB) !== Editor.snap) { Data.init(JSON.parse(Editor.snap)); if (M.ent && !curEnt()) M.ent = null; renderSide(); renderPal(); }
    }
    M.panning = null; M.hover = null; M.move = null;
    const p = Array.from(ptrs.values()), a = p[0], b = p[1], r = cv.getBoundingClientRect();
    pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, z: M.zoom, px: ((a.x + b.x) / 2 - r.left) / M.zoom, py: ((a.y + b.y) / 2 - r.top) / M.zoom };
  }
  function movePinch() {
    if (ptrs.size < 2) return; const p = Array.from(ptrs.values()), a = p[0], b = p[1], mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
    M.zoom = U.clamp(pinch.z * (Math.hypot(a.x - b.x, a.y - b.y) || 1) / pinch.d, 0.2, 6); M.fit = false; showZoom();
    drawNow(); const r = cv.getBoundingClientRect();
    wrap.scrollLeft += r.left + pinch.px * M.zoom - mx; wrap.scrollTop += r.top + pinch.py * M.zoom - my;   // der Kartenpunkt bleibt unter den Fingern
  }
  function onDown(e) {
    e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (x) { /* egal */ }
    ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (ptrs.size >= 2) { if (!pinch) startPinch(); return; }
    if (document.activeElement && document.activeElement !== document.body && document.activeElement.blur) document.activeElement.blur();   // Tastenkürzel sollen danach der Karte gelten
    if (M.pan || e.button === 1) { M.panning = { x: e.clientX, y: e.clientY, sl: wrap.scrollLeft, st: wrap.scrollTop }; return; }   // Karte verschieben (Hand-Werkzeug / mittlere Maustaste)
    const m = map(), c = cell(e); if (!m || !c) return;
    if (M.pick) { doPick(c); return; }
    M.down = true; M.hover = c;
    if (ENT_KIND[M.layer]) {
      const kind = ENT_KIND[M.layer], list = entList(m, kind); let en = list.find(o => o.x === c.x && o.y === c.y), created = false;
      if (!en) { en = newEnt(kind, m, c); list.push(en); created = true; }
      M.ent = { kind: kind, id: en.id }; M.entDrag = { e: en, moved: created, kind: kind, ox: en.x, oy: en.y }; renderSide(); renderPal(); draw(); return;
    }
    if (M.tool === 'select' && e.button !== 2 && !M.stamp) {
      M.curTool = 'select';
      if (M.sel && inSel(M.sel, c.x, c.y)) { M.move = { x0: c.x, y0: c.y, dx: 0, dy: 0 }; draw(); return; }          // in die Auswahl greifen: verschieben
      const hit = entAtCell(m, c);                                                                                   // NPC/Ereignis/Übergang antippen: auswählen, ziehen verschiebt
      if (hit) { M.sel = null; M.ent = { kind: hit.kind, id: hit.e.id }; M.entDrag = { e: hit.e, moved: false, kind: hit.kind, ox: hit.e.x, oy: hit.e.y }; renderSide(); renderPal(); draw(); return; }
      if (M.ent) { M.ent = null; renderSide(); renderPal(); }
      M.drag = { x0: c.x, y0: c.y, x1: c.x, y1: c.y }; M.sel = null; renderSel(); draw(); return;
    }
    const tool = e.button === 2 ? 'pick' : M.tool; M.curTool = tool;
    if (M.stamp && tool === 'pen') placeStamp(m, M.stamp, c.x, c.y);
    else if (tool === 'pen' || tool === 'erase') setCell(m, M.layer, c.x, c.y, tool === 'erase' ? 0 : curVal());
    else if (tool === 'fill') flood(m, M.layer, c.x, c.y, curVal());
    else if (tool === 'rect' || tool === 'select') { M.drag = { x0: c.x, y0: c.y, x1: c.x, y1: c.y }; if (tool === 'select') M.sel = null; }
    else if (tool === 'pick') { const v = m.layers[M.layer][c.y * m.w + c.x] | 0; if (M.layer === 'collision') M.colVal = v; else if (M.layer === 'encounter') M.zoneVal = v; else if (v) M.tile = v; M.stamp = null; M.down = false; if (M.tool === 'pick') M.tool = 'pen'; rerender(); return; }
    draw();
  }
  function onMove(e) {
    const m = map(); if (!m || !cv) return;
    if (ptrs.has(e.pointerId)) ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinch) { movePinch(); return; }
    if (M.panning) { wrap.scrollLeft = M.panning.sl - (e.clientX - M.panning.x); wrap.scrollTop = M.panning.st - (e.clientY - M.panning.y); return; }
    const c = cell(e, M.down); M.hover = c;
    if (statusEl) statusEl.textContent = c ? 'X ' + c.x + ', Y ' + c.y : '';
    if (M.down && c) {
      if (M.move && M.sel) { const r = M.sel; M.move.dx = U.clamp(c.x - M.move.x0, -r.x, m.w - r.x - r.w); M.move.dy = U.clamp(c.y - M.move.y0, -r.y, m.h - r.y - r.h); }
      else if (M.entDrag) { const en = M.entDrag.e; if (en.x !== c.x || en.y !== c.y) { en.x = c.x; en.y = c.y; M.entDrag.moved = true; M.entDrag.dragged = true; } }
      else if (M.drag) { M.drag.x1 = c.x; M.drag.y1 = c.y; }
      else if (M.curTool === 'pen' && !M.stamp) setCell(m, M.layer, c.x, c.y, curVal());
      else if (M.curTool === 'erase') setCell(m, M.layer, c.x, c.y, 0);
    }
    draw();
  }
  function onUp(e) {
    if (e && e.pointerId != null) ptrs.delete(e.pointerId);
    if (pinch) { if (!ptrs.size) { pinch = null; rerender(); } return; }
    if (M.panning) { M.panning = null; return; }
    if (!M.down) return; M.down = false; const m = map(); if (!m) return;
    if (M.move) { const mv = M.move; M.move = null; if (mv.dx || mv.dy) { moveSel(mv.dx, mv.dy); commit(); } renderSel(); draw(); return; }
    if (M.entDrag) { const d = M.entDrag; M.entDrag = null; if (d.kind === 'warp' && d.dragged) fixReturn(m, d.e, d.ox, d.oy); if (d.moved) { commit(); renderPal(); } renderSide(); draw(); return; }
    if (M.drag) {
      const r = normRect(M.drag); M.drag = null;
      if (M.curTool === 'rect') { const v = curVal(); for (let j = 0; j < r.h; j++) for (let i = 0; i < r.w; i++) setCell(m, M.layer, r.x + i, r.y + j, v); }
      else if (r.w === 1 && r.h === 1) {      // nur angetippt: die zusammenhängende Sache unter dem Feld wählen
        M.sel = smartSelect(m, r); const l = M.sel.layers[0]; if (isTileLayer() && TILE_LAYERS.includes(l)) M.layer = l;
        rerender(); return;
      }
      else { r.layers = M.allLayers ? SEL_LAYERS.slice() : [isPaintLayer() ? M.layer : 'ground']; M.sel = r; rerender(); return; }
    }
    commit(); draw();
  }

  // --- Kartenverwaltung ----------------------------------------------------------
  async function newMap() {
    const v = await Editor.dialog({ title: 'Neue Karte', fields: [{ k: 'id', label: 'ID (dauerhaft)', t: 'text' }, { k: 'name', label: 'Name', t: 'text' }, { k: 'w', label: 'Breite (Felder)', t: 'int', min: 1, max: 120 }, { k: 'h', label: 'Höhe (Felder)', t: 'int', min: 1, max: 120 }, { k: 'kind', label: 'Art', t: 'select', opts: [['outdoor', 'Aussenbereich'], ['indoor', 'Innenraum'], ['cave', 'Höhle']] }, { k: 'fill', label: 'Boden füllen mit', t: 'ref', ref: 'tiles', opt: true }], values: { id: Data.newId('maps', 'karte'), name: 'Neue Karte', w: 20, h: 18, kind: 'outdoor', fill: firstId('tiles') } });
    if (!v) return; const id = Editor.cleanId(v.id);
    if (!id || Data.map(id)) { Editor.toast('Die ID "' + id + '" ist ungültig oder bereits vergeben.', true); return; }
    const m = Data.fixMap({ id: id, name: v.name || id, w: v.w, h: v.h, kind: v.kind, song: '', border: 0 });
    if (v.fill) m.layers.ground.fill(+v.fill);
    DB.maps.push(m); M.mapId = id; M.ent = null; M.sel = null; commit(); rerender();
  }
  function dupMap() { const m = map(); if (!m) return; const c = U.clone(m); c.id = Data.newId('maps', 'karte'); c.name = m.name + ' (Kopie)'; DB.maps.push(c); M.mapId = c.id; M.ent = null; commit(); rerender(); }
  async function delMap() {
    const m = map(); if (!m) return; if (DB.maps.length <= 1) { Editor.toast('Die letzte Karte kann nicht gelöscht werden.', true); return; }
    if (!(await Editor.confirm('Karte "' + m.name + '" (' + m.id + ') mit allen NPCs, Ereignissen und Übergängen löschen?', 'Löschen'))) return;
    DB.maps.splice(DB.maps.indexOf(m), 1); M.mapId = DB.maps[0].id; M.ent = null; M.sel = null; commit(); rerender();
  }
  // Grösse ändern; dx/dy verschieben den Inhalt (z.B. um links/oben Platz zu schaffen).
  // NPCs, Ereignisse, Übergänge, Startposition und nahtlose Kartenränder wandern mit.
  function resizeMap(m, w, h, dx, dy) {
    w = U.clamp(w | 0, 1, 200); h = U.clamp(h | 0, 1, 200); dx |= 0; dy |= 0;
    for (const l in m.layers) { const old = m.layers[l], a = new Array(w * h).fill(0); for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) { const nx = x + dx, ny = y + dy; if (nx >= 0 && ny >= 0 && nx < w && ny < h) a[ny * w + nx] = old[y * m.w + x] | 0; } m.layers[l] = a; }
    for (const list of [m.npcs, m.events, m.warps]) for (const e of list) { e.x = U.clamp(e.x + dx, 0, w - 1); e.y = U.clamp(e.y + dy, 0, h - 1); }
    if (dx || dy) for (const o of DB.maps) for (const wp of o.warps) if (wp.toMap === m.id) { wp.toX = U.clamp((wp.toX | 0) + dx, 0, w - 1); wp.toY = U.clamp((wp.toY | 0) + dy, 0, h - 1); }
    if (DB.meta.startMap === m.id) { DB.meta.startX = U.clamp((DB.meta.startX | 0) + dx, 0, w - 1); DB.meta.startY = U.clamp((DB.meta.startY | 0) + dy, 0, h - 1); }
    if (dx || dy) {   // Versatz der nahtlosen Verbindungen anpassen, damit die Ränder weiter zusammenpassen
      const adj = (c, side, d) => { if (c && c[side] && c[side].map) c[side].offset = (c[side].offset | 0) + d; };
      adj(m.connections, 'north', dx); adj(m.connections, 'south', dx); adj(m.connections, 'west', dy); adj(m.connections, 'east', dy);
      for (const o of DB.maps) { if (o === m || !o.connections) continue; for (const side of ['north', 'south']) if (o.connections[side] && o.connections[side].map === m.id) adj(o.connections, side, -dx); for (const side of ['west', 'east']) if (o.connections[side] && o.connections[side].map === m.id) adj(o.connections, side, -dy); }
    }
    m.w = w; m.h = h;
  }
  // Dialog "Karte vergrössern / verkleinern": Felder je Seite anfügen (negativ = entfernen); neue Felder werden auf Wunsch mit einem Boden gefüllt.
  async function resizeDialog() {
    const m = map(); if (!m) return;
    const cnt = {}; let best = 0; for (const t of m.layers.ground) if (t) { cnt[t] = (cnt[t] || 0) + 1; if (!best || cnt[t] > cnt[best]) best = t; }
    const v = await Editor.dialog({
      title: 'Karte vergrössern / verkleinern', ok: 'Grösse ändern',
      text: 'Aktuelle Grösse: ' + m.w + ' × ' + m.h + ' Felder (Breite × Höhe).\nGib an, wie viele Felder an welcher Seite dazukommen sollen. Negative Zahlen entfernen Felder. Vorhandene Inhalte, NPCs, Ereignisse und Übergänge bleiben erhalten.',
      fields: [{ k: 'right', label: 'Rechts anfügen', t: 'int', min: -199, max: 199 }, { k: 'bottom', label: 'Unten anfügen', t: 'int', min: -199, max: 199 },
        { k: 'left', label: 'Links anfügen', t: 'int', min: -199, max: 199 }, { k: 'top', label: 'Oben anfügen', t: 'int', min: -199, max: 199 },
        { k: 'fill', label: 'Neue Felder füllen mit (Boden)', t: 'ref', ref: 'tiles', opt: true }],
      values: { right: 0, bottom: 0, left: 0, top: 0, fill: best || '' }
    });
    if (!v) return;
    const L = v.left | 0, T = v.top | 0, ow = m.w, oh = m.h, w = ow + L + (v.right | 0), h = oh + T + (v.bottom | 0);
    if (w < 1 || h < 1 || w > 200 || h > 200) { Editor.toast('Die neue Grösse wäre ' + w + ' × ' + h + ' Felder – erlaubt sind 1 bis 200 Felder je Richtung.', true); return; }
    if (w === ow && h === oh && !L && !T) return;
    resizeMap(m, w, h, L, T);
    if (+v.fill) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (x < L || y < T || x >= L + ow || y >= T + oh) m.layers.ground[y * w + x] = +v.fill;   // nur die neu entstandenen Felder
    M.sel = null; M.fit = true; M.fitZoom = 0; M.sx = M.sy = 0; commit(); rerender();
    Editor.toast('Die Karte "' + m.name + '" ist jetzt ' + w + ' × ' + h + ' Felder gross.');
  }

  // --- Feldbeschreibungen: Karte, NPC, Ereignis, Übergang ------------------------
  const idField = kind => ({ t: 'custom', label: 'ID', render: (o) => edEl('input', { type: 'text', value: o.id, style: 'width:130px', onchange: ev => { const m = map(), v = Editor.cleanId(ev.target.value); if (!v || entList(m, kind).some(x => x !== o && x.id === v)) { ev.target.value = o.id; Editor.toast('Die ID ist leer oder auf dieser Karte bereits vergeben.', true); return; } o.id = v; M.ent = { kind: kind, id: v }; commit(); renderPal(); } }) });
  const posField = { t: 'group', label: 'Position', fields: [{ k: 'x', label: 'X', t: 'int', min: 0 }, { k: 'y', label: 'Y', t: 'int', min: 0 }] };
  const pagesField = { k: 'pages', label: 'Seiten (die erste Seite, deren Bedingungen erfüllt sind, wird ausgeführt)', t: 'list', block: true, add: 'Seite', rowTitle: (it, i) => 'Seite ' + (i + 1), make: () => ({ if: [], do: [] }), of: [{ k: 'if', label: 'Wenn', t: 'conds', empty: '(immer) ' }, { k: 'do', label: 'Aktionen', t: 'actions' }] };
  async function setPages(o, pages, extra) {
    if ((o.pages || []).some(p => (p.do || []).length > 1 || (p.if || []).length) && !(await Editor.confirm('Die vorhandenen Seiten dieses Eintrags werden ersetzt. Fortfahren?', 'Ersetzen'))) return;
    o.pages = pages; if (extra) Object.assign(o, extra); commit(); renderSide(); draw();
  }
  const NPC_TEMPLATES = [
    ['Einfacher Dialog', o => setPages(o, [{ if: [], do: [{ k: 'say', text: 'Hallo! Schönes Wetter heute, nicht wahr?' }] }])],
    ['Heiler', o => setPages(o, [{ if: [], do: [{ k: 'ask', text: 'Willkommen im Heilzentrum! Sollen wir deine Monster pflegen?', yes: [{ k: 'setRespawn' }, { k: 'heal' }, { k: 'say', text: 'Deine Monster sind wieder topfit! Bis bald!' }], no: [{ k: 'say', text: 'Bis zum nächsten Mal!' }] }] }])],
    ['Händler', async o => { if (!DB.shops.length) { Editor.toast('Lege zuerst unter "Shops" einen Shop an.', true); return; } const v = await Editor.dialog({ title: 'Händler: Shop zuweisen', fields: [{ k: 'shop', label: 'Shop', t: 'ref', ref: 'shops' }], values: { shop: firstId('shops') } }); if (v) setPages(o, [{ if: [], do: [{ k: 'shop', shop: v.shop }] }]); }],
    ['Gegenstand schenken (einmalig)', async o => {
      const v = await Editor.dialog({ title: 'Gegenstand schenken (einmalig)', fields: [{ k: 'item', label: 'Gegenstand', t: 'ref', ref: 'items' }, { k: 'n', label: 'Anzahl', t: 'int', min: 1, max: 99 }, { k: 'text', label: 'Text beim Schenken', t: 'area' }, { k: 'after', label: 'Text danach', t: 'area' }], values: { item: firstId('items'), n: 1, text: 'Hier, das ist für dich!', after: 'Pass gut darauf auf!' } }); if (!v) return;
      const flag = 'geschenk_' + M.mapId + '_' + o.id;
      setPages(o, [{ if: [{ k: 'flag', flag: flag }], do: [{ k: 'say', text: v.after }] }, { if: [], do: [{ k: 'say', text: v.text }, { k: 'giveItem', item: v.item, n: v.n }, { k: 'setFlag', flag: flag, value: true }] }]);
    }],
    ['Monsterspeicher', o => setPages(o, [{ if: [], do: [{ k: 'storage' }] }])]
  ];
  const EVENT_TEMPLATES = [
    ['Schild', async o => { const v = await Editor.dialog({ title: 'Schild', fields: [{ k: 'text', label: 'Text auf dem Schild', t: 'area' }], values: { text: 'Ein Wegweiser.' } }); if (v) setPages(o, [{ if: [], do: [{ k: 'say', text: v.text }] }], { trigger: 'interact', sprite: '', solid: false, once: false, name: o.name || 'Schild' }); }],
    ['Gegenstand am Boden', async o => { const v = await Editor.dialog({ title: 'Gegenstand am Boden', fields: [{ k: 'item', label: 'Gegenstand', t: 'ref', ref: 'items' }, { k: 'n', label: 'Anzahl', t: 'int', min: 1, max: 99 }], values: { item: firstId('items'), n: 1 } }); if (v) setPages(o, [{ if: [], do: [{ k: 'giveItem', item: v.item, n: v.n }] }], { trigger: 'interact', sprite: DB.sprites.s_pouch ? 's_pouch' : '', solid: true, once: true, name: o.name || 'Gegenstand' }); }],
    ['Auslöser (Feld betreten)', o => setPages(o, [{ if: [], do: [{ k: 'say', text: 'Hier passiert etwas!' }] }], { trigger: 'step', sprite: '', solid: false })]
  ];
  const tplField = list => ({ t: 'custom', label: 'Vorlagen', render: o => edEl('span', { class: 'ed-chips' }, list.map(t => edBtn(t[0], () => t[1](o), 'sm'))) });
  const NPC_FIELDS = [idField('npc'), { k: 'name', label: 'Name', t: 'text' }, posField,
    { k: 'charset', label: 'Figur', t: 'ref', ref: 'charsets' }, { k: 'dir', label: 'Blickrichtung', t: 'dir' },
    { k: 'move', label: 'Bewegung', t: 'select', opts: [['none', 'steht still'], ['turn', 'dreht sich'], ['wander', 'läuft umher'], ['pace_h', 'pendelt waagrecht'], ['pace_v', 'pendelt senkrecht']], re: true },
    { k: 'range', label: 'Reichweite', t: 'int', min: 0, max: 20, if: o => o.move && o.move !== 'none' && o.move !== 'turn' },
    { k: 'trainer', label: 'Trainerkampf', t: 'ref', ref: 'trainers', opt: true, help: 'Kampf bei Sichtkontakt oder Ansprechen' },
    { k: 'visibleIf', label: 'Erscheint nur, wenn', t: 'conds', empty: '(immer sichtbar) ' }, tplField(NPC_TEMPLATES), pagesField];
  const EVENT_FIELDS = [idField('event'), { k: 'name', label: 'Name', t: 'text' }, posField,
    { k: 'trigger', label: 'Auslöser', t: 'select', opts: [['interact', 'Ansprechen (A-Taste)'], ['step', 'Spieler betritt das Feld'], ['enter', 'Beim Betreten der Karte'], ['push', 'Nachdem ein Fels verschoben wurde']] },
    { k: 'sprite', label: 'Sprite', t: 'sprite' }, { k: 'solid', label: 'Blockiert das Feld', t: 'bool' }, { k: 'pushable', label: 'Schiebbarer Fels', t: 'bool', help: 'Der Spieler kann das Ereignis feldweise verschieben (mit "Blockiert das Feld" kombinieren). Beim Betreten der Karte liegt es wieder am Ausgangsort.' }, { k: 'once', label: 'Nur einmal (verschwindet danach)', t: 'bool' },
    { k: 'visibleIf', label: 'Erscheint nur, wenn', t: 'conds', empty: '(immer sichtbar) ' }, tplField(EVENT_TEMPLATES), pagesField];
  const WARP_FIELDS = [idField('warp'), posField,
    { k: 'kind', label: 'Art', t: 'select', opts: [['step', 'Feld betreten (Tür, Treppe)'], ['push', 'Vom Feld aus in eine Richtung laufen (Ausgang)']], re: true },
    { k: 'dir', label: 'Laufrichtung', t: 'dir', if: o => o.kind === 'push' },
    { k: 'toMap', label: 'Zielkarte', t: 'ref', ref: 'maps' }, { t: 'group', label: 'Zielposition', fields: [{ k: 'toX', label: 'X', t: 'int', min: 0 }, { k: 'toY', label: 'Y', t: 'int', min: 0 }] },
    { k: 'toDir', label: 'Blick nach Ankunft', t: 'dir', opt: true },
    { t: 'custom', label: '', render: o => edEl('span', { class: 'ed-chips' }, [
      edBtn('Ziel auf Karte wählen', () => { M.pick = { type: 'warp', map: M.mapId, id: o.id }; if (Data.map(o.toMap)) M.mapId = o.toMap; M.ent = null; rerender(); Editor.toast('Zielfeld auf der Karte anklicken (Karte oben wechselbar, Esc bricht ab).'); }, 'sm'),
      edBtn('Rückweg erzeugen', () => makeReturn(o), 'sm'),
      edBtn('Zur Zielkarte', () => { if (Data.map(o.toMap)) { M.mapId = o.toMap; M.ent = null; rerender(); } }, 'sm')]) },
    { k: 'cond', label: 'Nur passierbar, wenn', t: 'conds', empty: '(immer) ' }, { k: 'denied', label: 'Text, falls gesperrt', t: 'text' }];
  // Erzeugt auf der Zielkarte den passenden Übergang zurück.
  function makeReturn(w) {
    const src = map(), dst = Data.map(w.toMap); if (!dst) { Editor.toast('Die Zielkarte fehlt.', true); return; }
    let r;
    if (w.kind === 'push') { const d = DIRS[w.dir || 'down']; r = { x: (w.toX | 0) - d.x, y: (w.toY | 0) - d.y, kind: 'step', dir: 'down', toMap: src.id, toX: w.x, toY: w.y, toDir: OPP[w.dir || 'down'] }; }
    else { const back = OPP[w.toDir || 'up'], d = DIRS[back]; r = { x: w.toX | 0, y: w.toY | 0, kind: 'push', dir: back, toMap: src.id, toX: w.x + d.x, toY: w.y + d.y, toDir: back }; }
    r.x = U.clamp(r.x, 0, dst.w - 1); r.y = U.clamp(r.y, 0, dst.h - 1);
    if (dst.warps.some(o => o.x === r.x && o.y === r.y && o.toMap === src.id)) { Editor.toast('Auf der Zielkarte gibt es dort bereits einen Rückweg.', true); return; }
    r.id = uniqueEntId(dst.warps, 'warp'); r.cond = []; r.denied = ''; dst.warps.push(r); commit();
    Editor.toast('Rückweg auf "' + dst.name + '" bei (' + r.x + ', ' + r.y + ') angelegt.');
  }
  const CONN = [['north', 'Norden'], ['south', 'Süden'], ['west', 'Westen'], ['east', 'Osten']];
  function connField() {
    return { t: 'custom', label: 'Nahtlose Verbindungen (Kartenränder)', block: true, render: m => {
      const box = edEl('div', { class: 'ed-lst' });
      for (const [d, label] of CONN) {
        const c = m.connections[d] || { map: '', offset: 0 };
        const upd = () => { if (c.map) m.connections[d] = { map: c.map, offset: c.offset | 0 }; else delete m.connections[d]; commit(); draw(); };
        box.appendChild(edEl('div', { class: 'ed-row ed-inl', style: 'align-items:center' }, [edEl('b', { text: label, style: 'width:52px' }),
          Editor.select(Editor.refOpts('maps').filter(o => o[0] !== m.id), c.map, v => { c.map = v; upd(); }, true),
          edEl('input', { type: 'number', value: c.offset | 0, title: 'Versatz der Nachbarkarte (Felder)', style: 'width:56px', onchange: ev => { c.offset = parseInt(ev.target.value, 10) || 0; upd(); } }),
          edBtn('⇄', () => { const o = Data.map(c.map); if (!o) return; o.connections[OPP_CONN[d]] = { map: m.id, offset: -(c.offset | 0) }; commit(); Editor.toast('Gegenrichtung auf "' + o.name + '" eingetragen.'); }, 'sm', 'Gegenrichtung auf der Nachbarkarte eintragen')]));
      }
      box.appendChild(edEl('div', { class: 'ed-hint', text: 'Der Spieler läuft am Kartenrand ohne Übergang auf die Nachbarkarte. Versatz = Verschiebung der Nachbarkarte entlang des Randes.' }));
      return box;
    } };
  }
  const OPP_CONN = { north: 'south', south: 'north', west: 'east', east: 'west' };
  const MAP_FIELDS = [{ k: 'name', label: 'Name', t: 'text' },
    { k: 'kind', label: 'Art', t: 'select', opts: [['outdoor', 'Aussenbereich'], ['indoor', 'Innenraum'], ['cave', 'Höhle']] },
    { k: 'song', label: 'Musik', t: 'ref', ref: 'songs', opt: true }, { k: 'border', label: 'Rand-Tile', t: 'ref', ref: 'tiles', opt: true },
    { k: 'ambient', label: 'Schwebende Teilchen', t: 'select', opts: () => Object.keys(MAP_AMBIENT).map(k => [k, MAP_AMBIENT[k]]), def: '' },
    { k: 'fogSight', label: 'Nebel: Sichtweite in Feldern', t: 'int', min: 0, max: 9, opt: true, help: 'leer/0 = kein Nebel. Ausserhalb der Sichtweite verschwindet die Karte im Nebel; eine Begegnungstabelle mit Art "Nebel" lässt überall Monster auftauchen.' },
    { t: 'custom', label: 'Grösse', render: m => edEl('span', { class: 'ed-chips' }, [m.w + ' × ' + m.h + ' Felder', edBtn('Ändern…', resizeDialog, 'sm', 'Karte vergrössern oder verkleinern')]) },
    connField(),
    { t: 'h', label: 'Begegnungen (wilde Monster)' },
    { t: 'custom', label: '', render: () => edEl('div', { class: 'ed-hint', text: 'Hohes Gras gehört automatisch zu Zone 1. Weitere Zonen auf der Ebene "Begegnungszonen" malen. Tabellen mit Art "Angeln" gelten für alle Gewässer der Karte (% = Bisschance).' }) },
    { k: 'encounters', label: 'Begegnungstabellen', t: 'list', block: true, add: 'Tabelle', make: m => ({ zone: Math.min(8, m.encounters.length + 1), name: 'Zone ' + (m.encounters.length + 1), rate: 10, slots: [] }), of: [
      { t: 'group', label: '', fields: [{ k: 'zone', label: 'Zone', t: 'int', min: 1, max: 8 }, { k: 'name', label: 'Name', t: 'text', w: 100 }, { k: 'rate', label: '% je Schritt', t: 'int', min: 0, max: 100 }, { k: 'method', label: 'Art', t: 'select', opts: [['', 'Laufen'], ['fish', 'Angeln'], ['fog', 'Nebel (überall)']], def: '' }] },
      { k: 'slots', label: 'Monster', t: 'list', add: 'Monster', of: [{ k: 'species', label: 'Monster', t: 'ref', ref: 'monsters' }, { k: 'min', label: 'Level von', t: 'int', min: 1, max: MAX_LEVEL, def: 2 }, { k: 'max', label: 'bis', t: 'int', min: 1, max: MAX_LEVEL, def: 4 }, { k: 'weight', label: 'Häufigkeit', t: 'int', min: 1, max: 999, def: 10 }, { k: 'cond', label: 'Nur wenn', t: 'conds', empty: '(immer) ' }] }] }];

  // --- Oberfläche ------------------------------------------------------------------
  let palBox = null, selBox = null;
  // Leiste vorn in der Werkzeugzeile: zeigt, was gewählt ist, und bietet die passenden Aktionen (wichtig für Touch ohne Tastatur).
  function renderSel() {
    if (!selBox) return; selBox.innerHTML = ''; const m = map(), e = curEnt(), r = M.sel;
    if (e) {
      selBox.appendChild(edEl('b', { text: ENT_LABEL[M.ent.kind] + ' "' + (e.name || e.id) + '"' }));
      selBox.appendChild(edBtn('Bearbeiten', () => { M.sideOpen = true; renderSide(); const b = Editor.main.querySelector('.ed-propbtn'); if (b) b.classList.add('on'); }, 'sm ed-drawerbtn', 'Eigenschaften öffnen'));
      selBox.appendChild(edBtn('Löschen', deleteEnt, 'sm danger', 'Entf'));
      selBox.appendChild(edBtn('✕', deselect, 'sm', 'Auswahl aufheben (Esc)'));
      selBox.appendChild(edEl('small', { text: 'Ziehen = verschieben' }));
    } else if (r && m) {
      const ls = selLayers(r), name = ls.length > 1 ? 'alle Ebenen' : (LAYERS.find(l => l[0] === ls[0]) || ['', ls[0]])[1];
      selBox.appendChild(edEl('b', { text: 'Auswahl ' + r.w + '×' + r.h + ' (' + name + ')' }));
      selBox.appendChild(edBtn('Kopieren', () => copySel(false), 'sm', 'Strg+C'));
      selBox.appendChild(edBtn('Löschen', clearSel, 'sm danger', 'Entf'));
      selBox.appendChild(edBtn('✕', deselect, 'sm', 'Auswahl aufheben (Esc)'));
      selBox.appendChild(edEl('small', { text: 'Ziehen = verschieben' }));
    }
    selBox.style.display = e || (r && m) ? '' : 'none'; Editor.updHints();
  }
  function renderSide() {
    if (!side) return; const top = side.scrollTop; side.innerHTML = ''; const m = map(); if (!m) return;
    side.style.width = M.wide ? 'min(620px,60vw)' : ''; side.classList.toggle('wide', M.wide); side.classList.toggle('open', M.sideOpen);
    const shut = edBtn('▶ Zuklappen', () => { M.sideOpen = false; side.classList.remove('open'); const b = Editor.main.querySelector('.ed-propbtn'); if (b) b.classList.remove('on'); }, 'sm ed-drawerbtn', 'Eigenschaften ausblenden');
    const widen = edBtn(M.wide ? '⇥' : '⇤', () => { M.wide = !M.wide; renderSide(); }, 'sm', 'Eigenschaftenfenster breiter/schmaler');
    const e = curEnt();
    if (e) {
      const kind = M.ent.kind;
      side.appendChild(edEl('h2', { style: 'margin:0 0 8px;font-size:14px;display:flex;gap:6px;align-items:center' }, [ENT_LABEL[kind] + ' "' + e.id + '"', edEl('span', { class: 'ed-spacer' }), shut, widen, edBtn('Löschen', deleteEnt, 'sm danger', 'Entf'), edBtn('✕', () => { M.ent = null; renderSide(); renderPal(); draw(); }, 'sm', 'Auswahl aufheben')]));
      side.appendChild(Editor.fields(e, kind === 'npc' ? NPC_FIELDS : kind === 'event' ? EVENT_FIELDS : WARP_FIELDS, () => { e.x = U.clamp(e.x | 0, 0, m.w - 1); e.y = U.clamp(e.y | 0, 0, m.h - 1); commit(); draw(); }, { mapId: m.id, rerender: renderSide }));
    } else {
      side.appendChild(edEl('h2', { style: 'margin:0 0 8px;font-size:14px;display:flex;gap:6px;align-items:center' }, ['Karte "' + m.id + '"', edEl('span', { class: 'ed-spacer' }), shut, widen]));
      side.appendChild(Editor.fields(m, MAP_FIELDS, () => { commit(); draw(); const o = Editor.main.querySelector('.ed-mapsel option[value="' + m.id + '"]'); if (o) o.textContent = m.name + ' (' + m.id + ')'; }, { mapId: m.id, rerender: renderSide }));
    }
    side.scrollTop = top; renderSel();
  }
  function prefabCanvas(p) {
    const sc = Math.max(1, Math.min(2, Math.floor(160 / (p.w * 16)))) || 1, c = edEl('canvas', { width: p.w * 16 * sc, height: p.h * 16 * sc, class: 'ed-prev' }), x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.scale(sc, sc);
    for (const l of TILE_LAYERS) (p[l] || []).forEach((id, i) => { const t = Data.tile(id); if (t) x.drawImage(Gfx.get(t.sprite), (i % p.w) * 16, Math.floor(i / p.w) * 16); });
    return c;
  }
  function renderPal() {
    if (!palBox) return; palBox.innerHTML = ''; const m = map(); if (!m) return;
    const head = edEl('div', { class: 'ed-listhead' }), body = edEl('div', { class: 'ed-pal' });
    if (isTileLayer()) {
      head.appendChild(edBtn('Tiles', () => { M.palTab = 'tiles'; renderPal(); }, 'sm' + (M.palTab === 'tiles' ? ' on' : '')));
      head.appendChild(edBtn('Vorlagen', () => { M.palTab = 'prefabs'; renderPal(); }, 'sm' + (M.palTab === 'prefabs' ? ' on' : '')));
      if (M.palTab === 'tiles') {
        head.appendChild(edEl('input', { type: 'search', placeholder: 'Tile suchen…', value: M.palFilter, oninput: ev => { M.palFilter = ev.target.value; fill(); } }));
        const cats = [['', 'Alle Tiles'], ['walk', 'Begehbar'], ['solid', 'Nicht begehbar'], ['anim', 'Animiert']].concat(Object.keys(TILE_KINDS).filter(Boolean).map(k => ['k:' + k, TILE_KINDS[k]]));
        head.appendChild(Editor.select(cats, M.palCat, v => { M.palCat = v; fill(); }));
        const fill = () => {
          body.innerHTML = ''; const q = M.palFilter.trim().toLowerCase(), cat = M.palCat;
          for (const t of DB.tiles) {
            if (q && (t.name + ' ' + t.sprite + ' ' + (TILE_KINDS[t.kind] || '')).toLowerCase().indexOf(q) < 0) continue;
            if (cat === 'walk' ? t.solid : cat === 'solid' ? !t.solid : cat === 'anim' ? !(t.frames && t.frames.length) : cat.indexOf('k:') === 0 ? t.kind !== cat.slice(2) : false) continue;
            const c = Editor.spriteCanvas(t.sprite, 2); c.title = t.name + ' (#' + t.id + ')' + (t.solid ? ' – nicht begehbar' : '') + (t.kind ? ' – ' + TILE_KINDS[t.kind] : ''); c.className = !M.stamp && M.tile === t.id ? 'on' : ''; c.setAttribute('data-tile', t.id);
            c.addEventListener('click', () => { M.tile = t.id; M.stamp = null; M.sel = null; M.ent = null; if (M.tool === 'erase' || M.tool === 'pick' || M.tool === 'select') M.tool = 'pen'; rerender(); });   // Tile wählen = malen
            body.appendChild(edEl('span', { class: 'ed-palitem' }, [c, t.solid || t.kind ? edEl('i', { text: t.kind === 'grass' ? 'G' : t.kind === 'water' ? 'W' : t.kind === 'ledge' ? 'K' : t.kind === 'counter' ? 'T' : t.kind === 'stairs' ? 'S' : '■' }) : null]));
          }
        };
        fill();
      } else {
        if (!DB.prefabs.length) body.appendChild(edEl('div', { class: 'ed-hint', text: 'Noch keine Vorlagen. Bereich mit dem Auswahl-Werkzeug markieren und "Als Vorlage" wählen.' }));
        for (const p of DB.prefabs) {
          const c = prefabCanvas(p); c.title = p.name + ' (' + p.w + '×' + p.h + ')'; c.setAttribute('data-prefab', p.id); c.style.cursor = 'pointer';
          c.addEventListener('click', () => { M.stamp = { w: p.w, h: p.h, exact: false, layers: { ground: p.ground, deco: p.deco, objects: p.objects } }; M.tool = 'pen'; rerender(); });
          body.appendChild(edEl('div', { class: 'ed-prefab' }, [c, edEl('div', { style: 'display:flex;gap:4px;align-items:center' }, [edEl('span', { text: p.name, style: 'flex:1;overflow:hidden;text-overflow:ellipsis' }),
            edBtn('✎', async () => { const v = await Editor.dialog({ title: 'Vorlage umbenennen', fields: [{ k: 'name', label: 'Name', t: 'text' }], values: { name: p.name } }); if (v) { p.name = v.name; commit(); renderPal(); } }, 'sm'),
            edBtn('✕', async () => { if (await Editor.confirm('Vorlage "' + p.name + '" löschen?', 'Löschen')) { DB.prefabs.splice(DB.prefabs.indexOf(p), 1); commit(); renderPal(); } }, 'sm danger')])]));
        }
      }
    } else if (M.layer === 'collision') {
      head.appendChild(edEl('b', { text: 'Kollision malen' }));
      for (const [v, l, h] of [[0, 'Automatisch', 'ergibt sich aus den Tiles'], [1, 'Frei', 'immer begehbar'], [2, 'Blockiert', 'nie begehbar']]) body.appendChild(edEl('div', { class: 'ed-palopt' }, [edBtn(l, () => { M.colVal = v; if (M.tool === 'erase' || M.tool === 'select' || M.tool === 'pick') M.tool = 'pen'; rerender(); }, M.colVal === v ? 'on' : ''), edEl('div', { class: 'ed-hint', text: h })]));
      body.appendChild(edEl('div', { class: 'ed-hint', text: 'Rot hinterlegte Felder sind nicht begehbar.' }));
    } else if (M.layer === 'encounter') {
      head.appendChild(edEl('b', { text: 'Begegnungszone malen' }));
      for (let v = 0; v <= 9; v++) { const b = edBtn(v === 0 ? 'Auto' : v === 9 ? 'Keine' : 'Zone ' + v, () => { M.zoneVal = v; if (M.tool === 'erase' || M.tool === 'select' || M.tool === 'pick') M.tool = 'pen'; rerender(); }, M.zoneVal === v ? 'on' : ''); if (v > 0 && v < 9) b.style.borderLeft = '6px solid ' + ZONE_COL[v]; body.appendChild(b); }
      body.appendChild(edEl('div', { class: 'ed-hint', text: 'Auto: hohes Gras = Zone 1. "Keine" unterdrückt Begegnungen auch im hohen Gras. Die Monster je Zone stehen rechts unter "Begegnungstabellen".' }));
    } else {
      const kind = ENT_KIND[M.layer], list = entList(m, kind);
      head.appendChild(edEl('b', { text: LAYERS.find(l => l[0] === M.layer)[1] + ' (' + list.length + ')' }));
      body.classList.add('ed-pallist');
      body.appendChild(edEl('div', { class: 'ed-hint', style: 'padding:6px 8px', text: 'Klick auf ein leeres Feld legt an, Klick wählt aus, Ziehen verschiebt, Entf löscht.' }));
      for (const e of list) body.appendChild(edEl('div', { class: 'ed-item' + (M.ent && M.ent.kind === kind && M.ent.id === e.id ? ' on' : ''), onclick: () => { M.ent = { kind: kind, id: e.id }; M.sideOpen = true; renderSide(); renderPal(); draw(); const el = cv; if (wrap) { wrap.scrollLeft = e.x * 16 * M.zoom - wrap.clientWidth / 2; wrap.scrollTop = e.y * 16 * M.zoom - wrap.clientHeight / 2; } } }, [edEl('span', { text: e.id + (e.name ? ' – ' + e.name : kind === 'warp' ? ' → ' + e.toMap : '') }), edEl('small', { text: e.x + ',' + e.y })]));
    }
    palBox.appendChild(head); palBox.appendChild(body); Editor.hintScroll(head); Editor.hintScroll(body);
  }
  function render(main) {
    if (!map()) { main.appendChild(edEl('div', { class: 'ed-form' }, [edEl('p', { text: 'Dieses Projekt enthält noch keine Karte.' }), edBtn('Neue Karte anlegen', newMap, 'pri')])); cv = null; return; }
    const m = map(); M.mapId = m.id;
    if (!Data.tile(M.tile) && DB.tiles[0]) M.tile = DB.tiles[0].id;
    if (M.ent && !curEnt()) M.ent = null;
    if (M.sel && (M.sel.x + M.sel.w > m.w || M.sel.y + M.sel.h > m.h)) M.sel = null;
    // Werkzeugleisten
    main.classList.add('ed-mapmain');
    if (M.lastMap !== m.id) { if (M.lastMap != null) { M.fit = true; M.fitZoom = 0; M.sx = M.sy = 0; } M.lastMap = m.id; }   // andere Karte: wieder ganz einpassen
    if (M.fit && M.fitZoom && M.zoom !== M.fitZoom) M.fit = false;      // Zoom wurde von aussen gesetzt
    const mapSel = Editor.select(DB.maps.map(x => [x.id, x.name + ' (' + x.id + ')']), m.id, v => { M.mapId = v; M.ent = null; M.sel = null; M.sx = M.sy = 0; M.fit = true; M.fitZoom = 0; rerender(); }); mapSel.classList.add('ed-mapsel');
    const row1 = edEl('div', { class: 'ed-tools' }, [edEl('b', { class: 'ed-rowlbl', text: 'Karte:' }), mapSel,
      edBtn('Grösse…', resizeDialog, 'sm', 'Karte vergrössern oder verkleinern (' + m.w + ' × ' + m.h + ' Felder)'),
      edBtn('☰ Eigenschaften', () => { M.sideOpen = !M.sideOpen; renderSide(); const b = Editor.main.querySelector('.ed-propbtn'); if (b) b.classList.toggle('on', M.sideOpen); }, 'sm ed-drawerbtn ed-propbtn' + (M.sideOpen ? ' on' : ''), 'Eigenschaften der Karte bzw. des gewählten NPCs/Ereignisses/Übergangs'), edBtn('Neu', newMap, 'sm pri'), edBtn('Duplizieren', dupMap, 'sm'), edBtn('Löschen', delMap, 'sm danger'), edEl('span', { class: 'ed-sep' }),
      edBtn('Startposition setzen', () => { M.pick = { type: 'start' }; rerender(); Editor.toast('Feld anklicken, auf dem das Spiel beginnen soll (Esc bricht ab).'); }, 'sm' + (M.pick && M.pick.type === 'start' ? ' on' : '')),
      edBtn('▶ Hier testen', () => { M.pick = { type: 'test' }; rerender(); Editor.toast('Feld anklicken, an dem das Testspiel starten soll (Esc bricht ab).'); }, 'sm' + (M.pick && M.pick.type === 'test' ? ' on' : ''), 'Testspiel an einer Position dieser Karte starten')]);
    if (M.pick && M.pick.type === 'warp') row1.appendChild(edEl('span', { class: 'ed-warn', text: ' Zielfeld für Übergang "' + M.pick.id + '" anklicken …' }));
    const row2 = edEl('div', { class: 'ed-tools' }, [edEl('b', { class: 'ed-rowlbl', text: 'Ebene:' })]);
    LAYERS.forEach(([id, label], i) => row2.appendChild(edBtn(label, () => { M.layer = id; M.stamp = null; if (ENT_KIND[id]) M.sel = null; else M.ent = M.ent; rerender(); }, 'sm' + (M.layer === id ? ' on' : ''), 'Taste ' + (i + 1))));
    const row3 = edEl('div', { class: 'ed-tools' }); selBox = edEl('span', { class: 'ed-selbar' }); row3.appendChild(selBox);
    if (isPaintLayer()) {
      for (const [id, label, key] of TOOLS) row3.appendChild(edBtn(label, () => { M.tool = id; if (id !== 'pen') M.stamp = null; rerender(); }, 'sm' + (M.tool === id && !(M.stamp && id !== 'pen') ? ' on' : ''), 'Taste ' + key));
      row3.appendChild(edEl('span', { class: 'ed-sep' }));
      row3.appendChild(edBtn('Kopieren', () => copySel(false), 'sm', 'Strg+C')); row3.appendChild(edBtn('Ausschneiden', () => copySel(true), 'sm', 'Strg+X')); row3.appendChild(edBtn('Einfügen', paste, 'sm', 'Strg+V'));
      row3.appendChild(edBtn('Als Vorlage', savePrefab, 'sm', 'Auswahl als wiederverwendbare Vorlage speichern'));
      row3.appendChild(edEl('label', { title: 'Kopieren/Ausschneiden erfasst alle Ebenen statt nur der aktiven' }, [edEl('input', { type: 'checkbox', checked: M.allLayers, onchange: ev => { M.allLayers = ev.target.checked; } }), ' alle Ebenen']));
      row3.appendChild(edEl('span', { class: 'ed-sep' }));
    }
    // Zoom und Verschieben liegen als schwebende Leiste auf der Karte (immer erreichbar, auch auf kleinen Bildschirmen).
    zoomLbl = edEl('span', { title: 'Zoom' });
    const zoomBar = zoomBarEl = edEl('div', { class: 'ed-zoombar' }, [
      edBtn('✋', () => { M.pan = !M.pan; rerender(); }, 'sm' + (M.pan ? ' on' : ''), 'Kartenausschnitt durch Ziehen verschieben (auch: mittlere Maustaste, zwei Finger)'),
      edBtn('−', () => zoomStep(-1), 'sm', 'verkleinern'), zoomLbl, edBtn('+', () => zoomStep(1), 'sm', 'vergrössern'),
      (() => { const b = edBtn('', fitAll, 'sm' + (M.fit ? ' on' : ''), 'Ganze Karte zeigen (Taste 0)'); b.appendChild(edEl('i', { class: 'ed-icofit' })); b.appendChild(edEl('span', { class: 'ed-lbl2', text: ' Ganze Karte' })); return b; })()]);
    row3.appendChild(edEl('label', {}, [edEl('input', { type: 'checkbox', checked: M.grid, onchange: ev => { M.grid = ev.target.checked; draw(); } }), ' Raster']));
    row3.appendChild(edEl('label', { title: 'Andere Tile-Ebenen blasser darstellen' }, [edEl('input', { type: 'checkbox', checked: M.dim, onchange: ev => { M.dim = ev.target.checked; draw(); } }), ' Ebenen abschwächen']));
    statusEl = edEl('span', { class: 'ed-hint', style: 'margin-left:auto' }); row3.appendChild(statusEl);
    cv = edEl('canvas'); cx = cv.getContext('2d');
    cv.addEventListener('pointerdown', onDown); cv.addEventListener('pointermove', onMove); cv.addEventListener('pointerup', onUp); cv.addEventListener('pointercancel', onUp);
    cv.addEventListener('pointerleave', () => { if (!M.down) { M.hover = null; draw(); } }); cv.addEventListener('contextmenu', ev => ev.preventDefault());
    wrap = edEl('div', { class: 'ed-mapwrap' }, cv);
    wrap.addEventListener('wheel', ev => { if (!ev.ctrlKey && !ev.metaKey) return; ev.preventDefault(); zoomStep(ev.deltaY < 0 ? 1 : -1); }, { passive: false });   // Strg + Mausrad zoomt
    ptrs.clear(); pinch = null;
    palBox = edEl('div', { class: 'ed-col ed-palcol' }); side = edEl('div', { class: 'ed-side' });
    main.appendChild(palBox); main.appendChild(edEl('div', { class: 'ed-col', style: 'flex:1;min-width:0;min-height:0' }, [edEl('div', { class: 'ed-toolrows' }, [row1, row2, row3]), edEl('div', { class: 'ed-maparea' }, [wrap, zoomBar])])); main.appendChild(side);
    renderPal(); renderSide(); applyFit(); showZoom(); for (const r of [row1, row2, row3]) Editor.hintScroll(r);
    try { drawNow(); } catch (e) { console.warn('Leinenmeister-Editor: Karte konnte nicht gezeichnet werden', e); } wrap.scrollLeft = M.sx; wrap.scrollTop = M.sy;
  }
  return {
    state: M, render: render, redraw: draw, resizeMap: resizeMap,
    goto(t) { if (t.map && Data.map(t.map) && t.map !== M.mapId) { M.mapId = t.map; M.sx = M.sy = 0; M.fit = true; M.fitZoom = 0; } if (t.kind && t.ent) { M.ent = { kind: t.kind, id: t.ent }; M.layer = ENT_LAYER[t.kind]; } else if (t.map) M.ent = null; },
    key(e, k, mod) {
      if (k === 'escape') { if (M.pick || M.stamp || M.sel || M.ent) { M.pick = null; M.stamp = null; M.sel = null; M.ent = null; rerender(); return true; } return false; }
      if (k === 'delete' || k === 'backspace') { if (curEnt()) deleteEnt(); else if (M.sel) clearSel(); return true; }
      if (M.sel && !mod && /^arrow/.test(k)) { const d = { arrowleft: [-1, 0], arrowright: [1, 0], arrowup: [0, -1], arrowdown: [0, 1] }[k], m = map(), r = M.sel; if (d && r.x + d[0] >= 0 && r.y + d[1] >= 0 && r.x + r.w + d[0] <= m.w && r.y + r.h + d[1] <= m.h) { moveSel(d[0], d[1]); commit(); draw(); } return true; }   // Pfeiltasten verschieben die Auswahl
      if (mod && k === 'c') { copySel(false); return true; } if (mod && k === 'x') { copySel(true); return true; } if (mod && k === 'v') { paste(); return true; }
      if (mod) return false;
      const tool = TOOLS.find(t => t[2].toLowerCase() === k); if (tool && isPaintLayer()) { M.tool = tool[0]; if (tool[0] !== 'pen') M.stamp = null; rerender(); return true; }
      if (k === 'g') { M.grid = !M.grid; rerender(); return true; }
      if (k === '+' || k === '=') { zoomStep(1); return true; } if (k === '-') { zoomStep(-1); return true; } if (k === '0') { fitAll(); return true; }
      if (/^[1-8]$/.test(k)) { M.layer = LAYERS[+k - 1][0]; M.stamp = null; rerender(); return true; }
      return false;
    }
  };
})();
