
// ===== [20] EDITOR – Teil 4: Pixel-Art-Editor =================================
// Bearbeitet DB.sprites[key] = { w, h, px:[zeilen] } direkt ('.' = transparent, '0'..'3' = hell..dunkel).
Editor.pages.pixel = (function () {
  const P = { key: null, tool: 'pen', color: '3', zoom: 0, grid: true, sel: null, clip: null, float: null, filter: '', prefix: '', exportScale: 4, anim: { keys: [], flips: [], speed: 8, i: 0, t: 0, auto: true } };
  const TOOLS = [['pen', 'Stift', 'B'], ['erase', 'Radierer', 'E'], ['fill', 'Füllen', 'F'], ['pick', 'Pipette', 'I'], ['select', 'Auswahl', 'S']];
  const PREFIXES = [['', 'Alle'], ['t_', 'Tiles'], ['c_', 'Figuren'], ['mon_', 'Monster'], ['tr_', 'Trainer'], ['i_', 'Gegenstände'], ['badge_', 'Medaillen'], ['s_', 'Sonstige']];
  let cv = null, cx = null, wrap = null, grid = [], drag = null, last = null, timer = 0, animCv = null, listBox = null;

  const sprite = () => DB.sprites[P.key] || null;
  const inRect = (r, p) => r && p.x >= r.x && p.y >= r.y && p.x < r.x + r.w && p.y < r.y + r.h;
  function load() { const s = sprite(); grid = []; if (!s) return; for (let y = 0; y < s.h; y++) { const row = (s.px[y] || '').split(''); while (row.length < s.w) row.push('.'); grid.push(row.slice(0, s.w).map(c => /[0-3]/.test(c) ? c : '.')); } }
  // Schreibt das Raster zurück ins Projekt (ein Rückgängig-Schritt).
  function store() { const s = sprite(); if (!s) return; s.px = grid.map(r => r.join('')); s.h = grid.length; s.w = grid[0] ? grid[0].length : s.w; Gfx.invalidate(); Editor.commit(); refreshThumb(); drawPreviews(); }
  function zoomNow() { const s = sprite(); if (!s) return 8; if (P.zoom) return P.zoom; const aw = wrap ? wrap.clientWidth - 40 : 500, ah = wrap ? wrap.clientHeight - 40 : 400; return U.clamp(Math.floor(Math.min(aw / s.w, ah / s.h)), 2, 28); }

  // --- Zeichnen ----------------------------------------------------------------
  function paint(ctx, rows, w, h, z, flip, bg) {
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const ch = (rows[y] || '')[flip ? w - 1 - x : x];
      if (ch >= '0' && ch <= '3') ctx.fillStyle = Gfx.css[+ch]; else if (bg === 'checker') ctx.fillStyle = (x + y) & 1 ? '#c9c9c9' : '#efefef'; else if (bg) ctx.fillStyle = bg; else continue;
      ctx.fillRect(x * z, y * z, z, z);
    }
  }
  function draw() {
    const s = sprite(); if (!s || !cv || !cv.isConnected) return; const z = zoomNow();
    if (cv.width !== s.w * z || cv.height !== s.h * z) { cv.width = s.w * z; cv.height = s.h * z; }
    paint(cx, grid, s.w, s.h, z, false, 'checker');
    if (P.float) { const f = P.float; for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) { const ch = f.px[y][x]; if (ch === '.') continue; cx.fillStyle = Gfx.css[+ch]; cx.fillRect((f.x + x) * z, (f.y + y) * z, z, z); } }
    if (P.grid && z >= 4) { cx.strokeStyle = 'rgba(0,0,0,0.18)'; cx.lineWidth = 1; cx.beginPath(); for (let x = 0; x <= s.w; x++) { cx.moveTo(x * z + 0.5, 0); cx.lineTo(x * z + 0.5, s.h * z); } for (let y = 0; y <= s.h; y++) { cx.moveTo(0, y * z + 0.5); cx.lineTo(s.w * z, y * z + 0.5); } cx.stroke();
      cx.strokeStyle = 'rgba(0,0,0,0.4)'; cx.beginPath(); for (let x = 8; x < s.w; x += 8) { cx.moveTo(x * z + 0.5, 0); cx.lineTo(x * z + 0.5, s.h * z); } for (let y = 8; y < s.h; y += 8) { cx.moveTo(0, y * z + 0.5); cx.lineTo(s.w * z, y * z + 0.5); } cx.stroke(); }
    const box = (r, col) => { cx.setLineDash([4, 3]); cx.strokeStyle = col; cx.lineWidth = 2; cx.strokeRect(r.x * z + 1, r.y * z + 1, r.w * z - 2, r.h * z - 2); cx.setLineDash([]); };
    if (drag && drag.type === 'sel') box({ x: Math.min(drag.x0, drag.x1), y: Math.min(drag.y0, drag.y1), w: Math.abs(drag.x1 - drag.x0) + 1, h: Math.abs(drag.y1 - drag.y0) + 1 }, '#ff9800');
    if (P.sel) box(P.sel, '#ff5722'); if (P.float) box(P.float, '#2196f3');
  }
  function refreshThumb() { if (!listBox) return; const it = listBox.querySelector('.ed-item.on'); if (!it) return; const old = it.querySelector('canvas'), s = sprite(); if (old && s) old.replaceWith(thumb(P.key)); }
  function thumb(key) { const s = DB.sprites[key], sc = s && Math.max(s.w, s.h) <= 16 ? 2 : 1, c = Editor.spriteCanvas(key, sc); if (s && Math.max(s.w, s.h) > 32) { c.style.width = Math.round(s.w * 32 / Math.max(s.w, s.h)) + 'px'; c.style.height = Math.round(s.h * 32 / Math.max(s.w, s.h)) + 'px'; } return c; }

  // --- Bearbeiten ----------------------------------------------------------------
  function setPx(x, y, ch) { if (y >= 0 && y < grid.length && x >= 0 && x < grid[y].length) grid[y][x] = ch; }
  function line(a, b, ch) { let x0 = a.x, y0 = a.y; const dx = Math.abs(b.x - x0), dy = -Math.abs(b.y - y0), sx = x0 < b.x ? 1 : -1, sy = y0 < b.y ? 1 : -1; let e = dx + dy; for (let n = 0; n < 600; n++) { setPx(x0, y0, ch); if (x0 === b.x && y0 === b.y) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } } }
  function flood(x, y, ch) { const from = grid[y][x]; if (from === ch) return; const st = [[x, y]]; while (st.length) { const [px, py] = st.pop(); if (py < 0 || py >= grid.length || px < 0 || px >= grid[py].length || grid[py][px] !== from) continue; grid[py][px] = ch; st.push([px + 1, py], [px - 1, py], [px, py + 1], [px, py - 1]); } }
  function region() { const s = sprite(); return P.sel || { x: 0, y: 0, w: s.w, h: s.h }; }
  function cut(r) { const px = []; for (let y = 0; y < r.h; y++) { const row = []; for (let x = 0; x < r.w; x++) row.push((grid[r.y + y] || [])[r.x + x] || '.'); px.push(row); } return px; }
  function stampFloat() {
    const f = P.float; if (!f) return; const s = sprite();
    for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) if (f.px[y][x] !== '.') setPx(f.x + x, f.y + y, f.px[y][x]);
    const x0 = U.clamp(f.x, 0, s.w - 1), y0 = U.clamp(f.y, 0, s.h - 1), x1 = U.clamp(f.x + f.w, 1, s.w), y1 = U.clamp(f.y + f.h, 1, s.h);
    P.sel = x1 > x0 && y1 > y0 ? { x: x0, y: y0, w: x1 - x0, h: y1 - y0 } : null; P.float = null; store();
  }
  // Esc: eingefügten Block verwerfen; ein angehobener (verschobener) Block wandert an seinen Ursprung zurück.
  function cancelFloat() { const f = P.float; if (!f) return; if (f.lifted) { f.x = f.ox; f.y = f.oy; stampFloat(); } else P.float = null; }
  function copy() { if (P.float) { P.clip = { w: P.float.w, h: P.float.h, px: P.float.px.map(r => r.slice()) }; } else { const r = region(); P.clip = { w: r.w, h: r.h, px: cut(r) }; } Editor.toast('Kopiert: ' + P.clip.w + '×' + P.clip.h + ' Pixel.'); }
  function paste() { if (!P.clip) { Editor.toast('Die Zwischenablage ist leer.', true); return; } if (P.float) stampFloat(); const o = P.sel || { x: 0, y: 0 }; P.float = { x: o.x, y: o.y, w: P.clip.w, h: P.clip.h, px: P.clip.px.map(r => r.slice()) }; P.sel = null; P.tool = 'select'; Editor.render(); Editor.toast('Eingefügten Block ziehen; Klick daneben oder Enter übernimmt, Esc verwirft.'); }
  function mirror(horizontal) {
    if (P.float) stampFloat(); const r = region(), px = cut(r);
    for (let y = 0; y < r.h; y++) for (let x = 0; x < r.w; x++) setPx(r.x + x, r.y + y, horizontal ? px[y][r.w - 1 - x] : px[r.h - 1 - y][x]);
    store(); draw();
  }
  function shift(dx, dy) { if (P.float) stampFloat(); const s = sprite(), old = grid.map(r => r.slice()); for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) grid[y][x] = old[(y - dy + s.h) % s.h][(x - dx + s.w) % s.w]; store(); draw(); }
  function clearSel() { if (P.float) { P.float = null; draw(); return; } const r = region(); for (let y = 0; y < r.h; y++) for (let x = 0; x < r.w; x++) setPx(r.x + x, r.y + y, '.'); store(); draw(); }
  function pos(e) { const r = cv.getBoundingClientRect(), z = zoomNow(); return { x: Math.floor((e.clientX - r.left) / z), y: Math.floor((e.clientY - r.top) / z) }; }
  function onDown(e) {
    e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (x) { /* egal */ }
    if (document.activeElement && document.activeElement !== document.body && document.activeElement.blur) document.activeElement.blur();
    const s = sprite(); if (!s) return; const p = pos(e), tool = e.button === 2 ? 'pick' : P.tool;
    if (tool !== 'select' && P.float) stampFloat();
    if (tool === 'pen' || tool === 'erase') { drag = { type: 'draw', ch: tool === 'erase' ? '.' : P.color }; setPx(p.x, p.y, drag.ch); last = p; }
    else if (tool === 'fill') { if (p.x >= 0 && p.y >= 0 && p.x < s.w && p.y < s.h) { flood(p.x, p.y, P.color); store(); } }
    else if (tool === 'pick') { if (grid[p.y] && grid[p.y][p.x] != null) { P.color = grid[p.y][p.x]; if (P.tool === 'pick') P.tool = 'pen'; Editor.render(); return; } }
    else if (tool === 'select') {
      if (P.float && inRect(P.float, p)) drag = { type: 'float', ox: p.x - P.float.x, oy: p.y - P.float.y };
      else if (!P.float && inRect(P.sel, p)) { // Auswahl anheben und verschieben
        const r = P.sel; P.float = { x: r.x, y: r.y, ox: r.x, oy: r.y, w: r.w, h: r.h, px: cut(r), lifted: true };
        for (let y = 0; y < r.h; y++) for (let x = 0; x < r.w; x++) setPx(r.x + x, r.y + y, '.');
        P.sel = null; store(); drag = { type: 'float', ox: p.x - r.x, oy: p.y - r.y };
      } else { if (P.float) stampFloat(); P.sel = null; const c = { x: U.clamp(p.x, 0, s.w - 1), y: U.clamp(p.y, 0, s.h - 1) }; drag = { type: 'sel', x0: c.x, y0: c.y, x1: c.x, y1: c.y }; }
    }
    draw();
  }
  function onMove(e) {
    const s = sprite(); if (!s || !cv) return; const p = pos(e);
    const st = Editor.main.querySelector('.ed-pxstatus'); if (st) st.textContent = p.x >= 0 && p.y >= 0 && p.x < s.w && p.y < s.h ? 'X ' + p.x + ', Y ' + p.y : '';
    if (!drag) return;
    if (drag.type === 'draw') { line(last || p, p, drag.ch); last = p; }
    else if (drag.type === 'float') { P.float.x = p.x - drag.ox; P.float.y = p.y - drag.oy; }
    else if (drag.type === 'sel') { drag.x1 = U.clamp(p.x, 0, s.w - 1); drag.y1 = U.clamp(p.y, 0, s.h - 1); }
    draw();
  }
  function onUp() {
    if (!drag) return; const d = drag; drag = null; last = null;
    if (d.type === 'draw') store();
    else if (d.type === 'sel') { P.sel = { x: Math.min(d.x0, d.x1), y: Math.min(d.y0, d.y1), w: Math.abs(d.x1 - d.x0) + 1, h: Math.abs(d.y1 - d.y0) + 1 }; if (P.sel.w === 1 && P.sel.h === 1) P.sel = null; }
    draw();
  }

  // --- Sprite-Verwaltung -----------------------------------------------------------
  // Wo wird ein Sprite verwendet? Liefert [{label, go}]; rename ersetzt die Verweise.
  function refs(key, rename) {
    const out = [], hit = (label, go) => out.push({ label: label, go: go }), rp = v => (v === key ? (rename || v) : v);
    for (const t of DB.tiles) { if (t.sprite === key || (t.frames || []).includes(key)) hit('Tile "' + t.name + '"', { page: 'tiles', id: t.id }); if (rename) { t.sprite = rp(t.sprite); if (t.frames) t.frames = t.frames.map(rp); } }
    for (const c of DB.charsets) for (const d of ['d', 'u', 's']) { if ((c[d] || []).includes(key)) hit('Figur "' + (c.name || c.id) + '"', { page: 'charsets', id: c.id }); if (rename && c[d]) c[d] = c[d].map(rp); }
    for (const m of DB.monsters) for (const k in m.sprites || {}) { if (m.sprites[k] === key) hit('Monster "' + m.name + '"', { page: 'monsters', id: m.id }); if (rename) m.sprites[k] = rp(m.sprites[k]); }
    for (const i of DB.items) { if (i.sprite === key) hit('Gegenstand "' + i.name + '"', { page: 'items', id: i.id }); if (rename) i.sprite = rp(i.sprite); }
    for (const t of DB.trainers) { if (t.sprite === key) hit('Trainer "' + t.name + '"', { page: 'trainers', id: t.id }); if (rename) t.sprite = rp(t.sprite); }
    for (const g of DB.gyms) { if (g.badge && g.badge.sprite === key) hit('Arena "' + g.name + '"', { page: 'gyms', id: g.id }); if (rename && g.badge) g.badge.sprite = rp(g.badge.sprite); }
    for (const m of DB.maps) for (const e of m.events || []) { if (e.sprite === key) hit('Ereignis "' + e.id + '" (' + m.name + ')', { page: 'maps', map: m.id, kind: 'event', ent: e.id }); if (rename) e.sprite = rp(e.sprite); }
    return out;
  }
  async function newSprite() {
    const v = await Editor.dialog({ title: 'Neues Sprite', text: 'Übliche Grössen: Tile/Figur/Icon 16×16, Monster vorn 40×40, Monster hinten 28×28, Trainer 40×48.', fields: [{ k: 'key', label: 'Name (Schlüssel)', t: 'text' }, { k: 'w', label: 'Breite', t: 'int', min: 1, max: 160 }, { k: 'h', label: 'Höhe', t: 'int', min: 1, max: 144 }], values: { key: (P.prefix || 's_') + 'neu' + (Object.keys(DB.sprites).length + 1), w: 16, h: 16 } });
    if (!v) return; const key = Editor.cleanId(v.key); if (!key || DB.sprites[key]) { Editor.toast('Name ungültig oder bereits vergeben.', true); return; }
    DB.sprites[key] = Editor.blankSprite(v.w, v.h); select(key); Editor.commit(); Editor.render();
  }
  function dupSprite() { const s = sprite(); if (!s) return; let n = 2, key; do { key = P.key + '_' + n++; } while (DB.sprites[key]); DB.sprites[key] = U.clone(s); select(key); Editor.commit(); Editor.render(); }
  async function delSprite() {
    const s = sprite(); if (!s) return; const used = refs(P.key);
    if (!(await Editor.confirm('Sprite "' + P.key + '" löschen?' + (used.length ? '\n\nEs wird noch verwendet von:\n' + used.slice(0, 8).map(u => '• ' + u.label).join('\n') : ''), 'Löschen'))) return;
    delete DB.sprites[P.key]; P.key = null; Gfx.invalidate(); Editor.commit(); Editor.render();
  }
  async function renameSprite() {
    const s = sprite(); if (!s) return; const v = await Editor.dialog({ title: 'Sprite umbenennen', text: 'Alle Verweise (Tiles, Figuren, Monster ...) werden angepasst.', fields: [{ k: 'key', label: 'Neuer Name', t: 'text' }], values: { key: P.key } }); if (!v) return;
    const key = Editor.cleanId(v.key); if (!key || key === P.key) return; if (DB.sprites[key]) { Editor.toast('Dieser Name ist bereits vergeben.', true); return; }
    DB.sprites[key] = s; delete DB.sprites[P.key]; refs(P.key, key); P.key = key; Gfx.invalidate(); Editor.commit(); Editor.render();
  }
  async function resizeSprite() {
    const s = sprite(); if (!s) return; const v = await Editor.dialog({ title: 'Sprite-Grösse ändern', fields: [{ k: 'w', label: 'Breite', t: 'int', min: 1, max: 160 }, { k: 'h', label: 'Höhe', t: 'int', min: 1, max: 144 }, { k: 'anchor', label: 'Inhalt ausrichten', t: 'select', opts: [['tl', 'oben links'], ['c', 'mittig'], ['bc', 'unten mittig']] }], values: { w: s.w, h: s.h, anchor: 'tl' } });
    if (!v) return; if (P.float) stampFloat(); const w = U.clamp(v.w | 0, 1, 160), h = U.clamp(v.h | 0, 1, 144);
    const dx = v.anchor === 'tl' ? 0 : Math.floor((w - s.w) / 2), dy = v.anchor === 'tl' ? 0 : v.anchor === 'c' ? Math.floor((h - s.h) / 2) : h - s.h, ng = [];
    for (let y = 0; y < h; y++) { const row = []; for (let x = 0; x < w; x++) row.push((grid[y - dy] || [])[x - dx] || '.'); ng.push(row); }
    grid = ng; P.sel = null; store(); Editor.render();
  }
  function select(key) { if (P.float) { if (sprite()) stampFloat(); else { P.float = null; } } P.key = key; P.sel = null; P.anim.auto = true; load(); }

  // --- PNG-Import / -Export ------------------------------------------------------
  function pickImage() {
    return new Promise(res => {
      const inp = edEl('input', { type: 'file', accept: 'image/*', style: 'display:none' }); let done = false; const fin = v => { if (!done) { done = true; inp.remove(); res(v); } };
      inp.addEventListener('change', () => { const f = inp.files && inp.files[0]; if (!f) return fin(null); const r = new FileReader(); r.onload = () => fin({ name: f.name, url: String(r.result) }); r.onerror = () => fin(null); r.readAsDataURL(f); });
      inp.addEventListener('cancel', () => fin(null)); document.body.appendChild(inp); inp.click();
    });
  }
  function loadImage(url) { return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('Das Bild konnte nicht gelesen werden.')); i.src = url; }); }
  // Wandelt ein Bild in 4 Helligkeitsstufen + Transparenz. mode: 'fit' | 'orig' | 'place'
  function applyImage(img, mode, lightTransparent) {
    const s = sprite(); if (!s) return; let w = s.w, h = s.h;
    if (mode === 'orig') { w = Math.min(160, img.width); h = Math.min(144, img.height); }
    const c = edEl('canvas', { width: w, height: h }), x = c.getContext('2d'); x.imageSmoothingEnabled = false;
    if (mode === 'place') x.drawImage(img, 0, 0); else x.drawImage(img, 0, 0, w, h);
    const d = x.getImageData(0, 0, w, h).data, lum = []; let lo = 255, hi = 0;
    for (let i = 0; i < w * h; i++) { const a = d[i * 4 + 3]; if (a < 128) { lum.push(-1); continue; } const l = 0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2]; lum.push(l); lo = Math.min(lo, l); hi = Math.max(hi, l); }
    const span = hi - lo, ng = [];
    for (let y = 0; y < h; y++) { const row = []; for (let xx = 0; xx < w; xx++) { const l = lum[y * w + xx]; if (l < 0) { row.push('.'); continue; } const idx = span < 12 ? (l > 191 ? 0 : l > 127 ? 1 : l > 63 ? 2 : 3) : 3 - Math.round((l - lo) / span * 3); row.push(lightTransparent && idx === 0 ? '.' : String(idx)); } ng.push(row); }
    P.float = null; grid = ng; P.sel = null; store();
  }
  async function importPNG() {
    const s = sprite(); if (!s) { Editor.toast('Zuerst ein Sprite auswählen oder anlegen.', true); return; }
    const f = await pickImage(); if (!f) return;
    let img; try { img = await loadImage(f.url); } catch (e) { Editor.alert(e.message); return; }
    const v = await Editor.dialog({ title: 'PNG importieren', text: 'Bild "' + f.name + '": ' + img.width + '×' + img.height + ' Pixel. Farben werden auf 4 Helligkeitsstufen reduziert; transparente Pixel bleiben transparent.', fields: [{ k: 'mode', label: 'Grösse', t: 'select', opts: [['fit', 'auf Sprite-Grösse ' + s.w + '×' + s.h + ' skalieren'], ['orig', 'Sprite auf Bildgrösse ändern (max. 160×144)'], ['place', 'unskaliert oben links einsetzen']] }, { k: 'light', label: 'Hellste Stufe transparent machen', t: 'bool' }], values: { mode: img.width === s.w && img.height === s.h ? 'place' : 'fit', light: false } });
    if (!v) return; applyImage(img, v.mode, v.light); Editor.render();
  }
  function pngCanvas(scale, bg) { const s = sprite(), c = edEl('canvas', { width: s.w * scale, height: s.h * scale }); paint(c.getContext('2d'), grid, s.w, s.h, scale, false, bg || null); return c; }
  function exportPNG() {
    const s = sprite(); if (!s) return; const sc = P.exportScale | 0 || 1, c = pngCanvas(sc);
    c.toBlob(b => { if (!b) return; const a = edEl('a', { href: URL.createObjectURL(b), download: P.key + (sc > 1 ? '@' + sc + 'x' : '') + '.png' }); document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000); Editor.toast('PNG exportiert: ' + a.download); }, 'image/png');
  }

  // --- Animationsvorschau ----------------------------------------------------------
  // Bestimmt die Frame-Folge automatisch (Figuren-Richtung, Tile-Animation) oder nimmt die eingegebene Liste.
  function autoAnim() {
    const A = P.anim, k = P.key; A.keys = [k]; A.flips = [false];
    for (const c of DB.charsets) for (const d of ['d', 'u', 's']) if ((c[d] || []).includes(k)) { const a = c[d]; A.keys = [a[0], a[1], a[0], a[1]]; A.flips = d === 's' ? [false, false, false, false] : [false, false, false, true]; return; }
    for (const t of DB.tiles) if ((t.frames || []).includes(k) && t.frames.length > 1) { A.keys = t.frames.slice(); A.flips = A.keys.map(() => false); return; }
  }
  function stopAnim() { if (timer) { clearInterval(timer); timer = 0; } }
  function startAnim() {
    stopAnim();
    timer = setInterval(() => {
      if (!animCv || !animCv.isConnected || !Engine.editorOpen || Editor.page !== 'pixel') { stopAnim(); return; }
      const A = P.anim; if (++A.t < A.speed) return; A.t = 0; A.i = (A.i + 1) % Math.max(1, A.keys.length); drawAnim();
    }, 33);
  }
  function drawAnim() {
    const A = P.anim, key = A.keys[A.i % Math.max(1, A.keys.length)], s = DB.sprites[key]; if (!animCv) return; const x = animCv.getContext('2d');
    x.fillStyle = Gfx.css[0]; x.fillRect(0, 0, animCv.width, animCv.height); if (!s) return;
    const z = Math.max(1, Math.floor(Math.min(animCv.width / s.w, animCv.height / s.h))); x.save(); x.translate(Math.floor((animCv.width - s.w * z) / 2), Math.floor((animCv.height - s.h * z) / 2));
    paint(x, key === P.key ? grid.map(r => r.join('')) : s.px, s.w, s.h, z, !!A.flips[A.i]); x.restore();
  }

  // --- Oberfläche ------------------------------------------------------------------
  function render(main) {
    const keys = Object.keys(DB.sprites).sort();
    if (!P.key || !DB.sprites[P.key]) { P.key = keys[0] || null; P.float = null; P.sel = null; P.anim.auto = true; }
    load();
    const A = P.anim; if (A.auto) autoAnim();
    // Liste
    listBox = edEl('div', { class: 'ed-items' });
    const fill = () => {
      listBox.innerHTML = ''; const q = P.filter.trim().toLowerCase();
      for (const k of keys) {
        if (P.prefix && k.indexOf(P.prefix) !== 0) continue; if (q && k.toLowerCase().indexOf(q) < 0) continue; const s = DB.sprites[k];
        listBox.appendChild(edEl('div', { class: 'ed-item' + (k === P.key ? ' on' : ''), 'data-key': k, onclick: () => { select(k); Editor.render(); } }, [thumb(k), edEl('span', { text: k }), edEl('small', { text: s.w + '×' + s.h })]));
      }
    };
    fill();
    const list = edEl('div', { class: 'ed-col ed-list' }, [edEl('div', { class: 'ed-listhead' }, [
      edEl('input', { type: 'search', placeholder: 'Sprite suchen…', value: P.filter, oninput: e => { P.filter = e.target.value; fill(); } }),
      Editor.select(PREFIXES, P.prefix, v => { P.prefix = v; fill(); }),
      edBtn('Neu', newSprite, 'sm pri'), edBtn('Dupl.', dupSprite, 'sm'), edBtn('Umben.', renameSprite, 'sm'), edBtn('Löschen', delSprite, 'sm danger')]), listBox]);
    main.appendChild(list);
    const s = sprite();
    if (!s) { main.appendChild(edEl('div', { class: 'ed-form' }, [edEl('p', { text: 'Kein Sprite vorhanden.' }), edBtn('Neues Sprite', newSprite, 'pri')])); cv = null; return; }
    // Werkzeuge
    const tools = edEl('div', { class: 'ed-tools' });
    for (const [id, label, key] of TOOLS) tools.appendChild(edBtn(label, () => { if (P.float && id !== 'select') stampFloat(); P.tool = id; Editor.render(); }, 'sm' + (P.tool === id ? ' on' : ''), 'Taste ' + key));
    tools.appendChild(edEl('span', { class: 'ed-sep' }));
    for (const ch of ['0', '1', '2', '3', '.']) { const sw = edEl('div', { class: 'ed-swatch' + (ch === '.' ? ' ed-checker' : '') + (P.color === ch ? ' on' : ''), title: ch === '.' ? 'Transparent (Taste 5)' : 'Farbe ' + (+ch + 1) + ' (Taste ' + (+ch + 1) + ')', 'data-color': ch, onclick: () => { P.color = ch; if (P.tool === 'erase' || P.tool === 'pick' || P.tool === 'select') P.tool = 'pen'; Editor.render(); } }); if (ch !== '.') sw.style.background = Gfx.css[+ch]; tools.appendChild(sw); }
    tools.appendChild(edEl('span', { class: 'ed-sep' }));
    tools.appendChild(edBtn('Kopieren', copy, 'sm', 'Strg+C')); tools.appendChild(edBtn('Einfügen', paste, 'sm', 'Strg+V')); tools.appendChild(edBtn('Leeren', clearSel, 'sm', 'Auswahl bzw. ganzes Sprite transparent machen (Entf)'));
    tools.appendChild(edBtn('⇋ Spiegeln', () => mirror(true), 'sm', 'horizontal spiegeln')); tools.appendChild(edBtn('⇅ Spiegeln', () => mirror(false), 'sm', 'vertikal spiegeln'));
    for (const [l, dx, dy] of [['←', -1, 0], ['↑', 0, -1], ['↓', 0, 1], ['→', 1, 0]]) tools.appendChild(edBtn(l, () => shift(dx, dy), 'sm', 'Inhalt um 1 Pixel verschieben'));
    const tools2 = edEl('div', { class: 'ed-tools' }, [edEl('b', { text: P.key + ' (' + s.w + '×' + s.h + ')' }), edBtn('Grösse…', resizeSprite, 'sm'), edEl('span', { class: 'ed-sep' }),
      edBtn('PNG importieren', importPNG, 'sm'), edBtn('PNG exportieren', exportPNG, 'sm'), Editor.select([[1, '1×'], [2, '2×'], [4, '4×'], [8, '8×']], P.exportScale, v => { P.exportScale = +v; }), edEl('span', { class: 'ed-sep' }),
      edBtn('−', () => { P.zoom = Math.max(1, zoomNow() - (zoomNow() > 8 ? 2 : 1)); Editor.render(); }, 'sm'), edBtn('Zoom anpassen', () => { P.zoom = 0; Editor.render(); }, 'sm'), edBtn('+', () => { P.zoom = Math.min(40, zoomNow() + (zoomNow() >= 8 ? 2 : 1)); Editor.render(); }, 'sm'),
      edEl('label', {}, [edEl('input', { type: 'checkbox', checked: P.grid, onchange: e => { P.grid = e.target.checked; draw(); } }), ' Raster']), edEl('span', { class: 'ed-hint ed-pxstatus', style: 'margin-left:auto' })]);
    cv = edEl('canvas', { style: 'box-shadow:0 0 0 1px #485166' }); cx = cv.getContext('2d');
    cv.addEventListener('pointerdown', onDown); cv.addEventListener('pointermove', onMove); cv.addEventListener('pointerup', onUp); cv.addEventListener('pointercancel', onUp); cv.addEventListener('contextmenu', e => e.preventDefault());
    wrap = edEl('div', { class: 'ed-mapwrap' }, cv);
    main.appendChild(edEl('div', { class: 'ed-col', style: 'flex:1;min-width:0' }, [tools, tools2, wrap]));
    // Seitenleiste: Vorschau, Animation, Verwendung
    const side = edEl('div', { class: 'ed-side', style: 'width:250px' });
    side.appendChild(edEl('div', { class: 'ed-h3', text: 'Vorschau' }));
    const pv = edEl('div', { style: 'display:flex;gap:8px;align-items:flex-end;flex-wrap:wrap' });
    for (const [sc, bg] of [[1, Gfx.css[0]], [2, Gfx.css[0]], [2, Gfx.css[3]]]) { if (s.w * sc > 220) continue; const c = edEl('canvas', { width: s.w * sc, height: s.h * sc, class: 'ed-pvw', 'data-sc': sc, 'data-bg': bg }); pv.appendChild(c); }
    side.appendChild(pv);
    side.appendChild(edEl('div', { class: 'ed-h3', text: 'Animationsvorschau' }));
    animCv = edEl('canvas', { width: 96, height: 96, style: 'border:1px solid #485166' }); side.appendChild(animCv);
    side.appendChild(edEl('div', { class: 'ed-f blk' }, [edEl('label', { text: 'Frames (Sprite-Namen, mit Komma getrennt)' }), edEl('textarea', { rows: 2, value: A.keys.join(', '), onchange: e => { A.keys = e.target.value.split(/[\s,]+/).filter(k => DB.sprites[k]); if (!A.keys.length) A.keys = [P.key]; A.flips = A.keys.map(() => false); A.auto = false; A.i = 0; e.target.value = A.keys.join(', '); drawAnim(); } })]));
    side.appendChild(edEl('div', { class: 'ed-f' }, [edEl('label', { text: 'Tempo', style: 'width:60px' }), edEl('input', { type: 'range', min: 1, max: 30, value: 31 - A.speed, style: 'flex:1', oninput: e => { A.speed = 31 - (+e.target.value); } })]));
    side.appendChild(edEl('div', { class: 'ed-hint', text: 'Bei Figuren und animierten Tiles werden die Frames automatisch eingetragen.' }));
    const used = refs(P.key);
    side.appendChild(edEl('div', { class: 'ed-h3', text: 'Verwendet von' }));
    if (!used.length) side.appendChild(edEl('div', { class: 'ed-hint', text: 'Noch nirgends. Zuweisen z.B. unter Tiles, Figuren, Monster oder Gegenstände.' }));
    for (const u of used.slice(0, 12)) side.appendChild(edEl('div', { class: 'ed-issue', text: u.label, onclick: () => Editor.go(u.go) }));
    main.appendChild(side);
    drawPreviews = () => { side.querySelectorAll('.ed-pvw').forEach(c => { const x = c.getContext('2d'), sc = +c.getAttribute('data-sc'); x.fillStyle = c.getAttribute('data-bg'); x.fillRect(0, 0, c.width, c.height); paint(x, grid, s.w, s.h, sc, false, null); }); };
    draw(); drawPreviews(); drawAnim(); startAnim();
  }
  let drawPreviews = () => { };
  return {
    state: P, render: render, stopAnim: stopAnim,
    goto(t) { if (t.sprite && DB.sprites[t.sprite]) { P.key = t.sprite; P.sel = null; P.float = null; P.anim.auto = true; P.prefix = ''; P.filter = ''; } },
    onRestore() { P.float = null; P.sel = null; },
    // Für Tests und Erweiterungen: Bild (dataURL) importieren, PNG als dataURL liefern.
    async importDataURL(url, mode, lightTransparent) { load(); applyImage(await loadImage(url), mode || 'fit', !!lightTransparent); Editor.render(); },
    exportDataURL(scale) { load(); return pngCanvas(scale || 1).toDataURL('image/png'); },
    key(e, k, mod) {
      if (k === 'escape') { if (P.float) { cancelFloat(); draw(); drawPreviews(); return true; } if (P.sel) { P.sel = null; draw(); return true; } return false; }
      if (k === 'enter') { if (P.float) { stampFloat(); draw(); drawPreviews(); return true; } return false; }
      if (k === 'delete' || k === 'backspace') { clearSel(); drawPreviews(); return true; }
      if (mod && k === 'c') { copy(); return true; } if (mod && k === 'v') { paste(); return true; }
      if (mod) return false;
      const tool = TOOLS.find(t => t[2].toLowerCase() === k); if (tool) { if (P.float && tool[0] !== 'select') stampFloat(); P.tool = tool[0]; Editor.render(); return true; }
      if (/^[1-5]$/.test(k)) { P.color = k === '5' ? '.' : String(+k - 1); if (P.tool !== 'pen' && P.tool !== 'fill') P.tool = 'pen'; Editor.render(); return true; }
      if (k === 'g') { P.grid = !P.grid; Editor.render(); return true; }
      return false;
    }
  };
})();
