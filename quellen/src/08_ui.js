
// ===== [08] UI ===============================================================
// frame(): wartet bis zum nächsten Engine-Tick (Grundlage aller async-Abläufe).
function frame() { return new Promise(res => Engine.waiters.push(res)); }
async function wait(n) { for (let i = 0; i < n; i++) await frame(); }

const UI = {
  layers: [],   // Zeichenstapel: Objekte mit draw(); später eingefügte liegen oben
  COLS: 18,     // Zeichen pro Textzeile
  push(l) { UI.layers.push(l); return l; },
  pop(l) { const i = UI.layers.indexOf(l); if (i >= 0) UI.layers.splice(i, 1); },
  draw() { for (const l of UI.layers) l.draw(); },
  reset() { UI.layers = []; UI.pic.species = null; UI.portrait.key = null; Gfx.fade = 0; Gfx.invert = false; },

  // --- Textbox (unten, 2 Zeilen) ---
  tb: {
    lines: ['', ''], more: false, t: 0,
    draw() {
      Gfx.box(0, 96, 160, 48); Gfx.text(this.lines[0], 8, 108); Gfx.text(this.lines[1], 8, 124);
      if (this.more && (Engine.ticks >> 4) & 1) Gfx.text('▼', 144, 132);
    }
  },
  tbShow() { UI.pop(UI.tb); UI.push(UI.tb); },
  tbHide() { UI.pop(UI.tb); UI.tb.lines = ['', '']; UI.tb.more = false; },
  tbSet(text) { const p = UI.format(text)[0] || []; UI.tb.lines = [p[0] || '', p[1] || '']; UI.tb.more = false; UI.tbShow(); },

  // Ersetzt Platzhalter und bricht Text um. Ergebnis: Seiten -> Zeilen.
  subst(text) {
    return U.lines(text).replace(/\{(\w+)(?::([\w.]+))?\}/g, (m, k, arg) => {
      if (!G) return m;
      if (k === 'PLAYER') return G.name; if (k === 'RIVAL') return G.rival; if (k === 'MONEY') return String(G.money);
      if (k === 'VAR') return String(Game.getVar(arg)); return m;
    });
  },
  wrap(text, cols) {
    const out = [];
    for (const hard of String(text).split('\n')) {
      let line = '';
      for (let w of hard.split(' ')) {
        while (w.length > cols) { if (line) { out.push(line); line = ''; } out.push(w.substr(0, cols)); w = w.substr(cols); }
        if (!line) line = w; else if (line.length + 1 + w.length <= cols) line += ' ' + w; else { out.push(line); line = w; }
      }
      out.push(line);
    }
    return out;
  },
  format(text) { return UI.subst(text).split(/\n\s*\n|\f/).map(p => UI.wrap(p.trim(), UI.COLS)).filter(p => p.length && (p.length > 1 || p[0] !== '')); },

  async waitPress(arrow) {
    UI.tb.more = !!arrow;
    for (;;) { await frame(); if (Input.hit('a') || Input.hit('b')) break; }
    UI.tb.more = false; if (arrow) Sound.sfx('text');
  },
  // Zeigt Text in der Textbox. opts: wait (auf Taste warten, Standard true), keep (Box stehen lassen),
  // auto (Ticks, nach denen ohne Taste fortgesetzt wird)
  async say(text, opts) {
    opts = opts || {}; const pages = UI.format(text), tb = UI.tb;
    if (!pages.length) return;
    UI.tbShow();
    for (let pi = 0; pi < pages.length; pi++) {
      const lines = pages[pi]; tb.lines = ['', ''];
      for (let li = 0; li < lines.length; li++) {
        if (li >= 2) { await UI.waitPress(true); tb.lines[0] = tb.lines[1]; tb.lines[1] = ''; await wait(2); }
        const row = Math.min(li, 1), full = lines[li]; let n = 0, acc = 0;
        while (n < full.length) {
          await frame();
          let spd = Opt.text === 0 ? 0.34 : Opt.text === 1 ? 1 : 3;
          if (Input.held('a') || Input.held('b')) spd = Math.max(4, spd * 4);
          acc += spd; while (acc >= 1 && n < full.length) { n++; acc -= 1; }
          tb.lines[row] = full.substr(0, n);
        }
      }
      const last = pi === pages.length - 1;
      if (!last || opts.wait !== false) {
        if (opts.auto) { for (let i = 0; i < opts.auto; i++) { await frame(); if (Input.hit('a') || Input.hit('b')) break; } }
        else await UI.waitPress(true);
      }
    }
    if (!opts.keep) UI.tbHide();
  },

  // --- Menüs ---
  // o: {x, y, w, items:[string | {label, right}], sel, rows (sichtbare Zeilen), pitch (8|16), cols, cw,
  //     cancel (B erlaubt, Standard true), onSel(index), onKey(key, index) -> true beendet mit {key,index}}
  openMenu(o) {
    // Einspaltige Menüs wachsen automatisch auf die nötige Breite (soweit der Bildschirm reicht).
    if ((o.cols || 1) === 1) {
      let need = 0; for (const it of o.items) { const l = String(typeof it === 'string' ? it : it.label).length, r = it.right != null ? String(it.right).length : 0; need = Math.max(need, 24 + l * 8 + (r ? r * 8 + 8 : 0)); }
      if (o.title) need = Math.max(need, o.title.length * 8 + 24);
      if (need > o.w) { o.w = Math.min(SCREEN_W, need); if (o.x + o.w > SCREEN_W) o.x = SCREEN_W - o.w; }
    }
    const m = {
      o: o, sel: U.clamp(o.sel | 0, 0, Math.max(0, o.items.length - 1)), top: 0, active: true,
      get rows() { return Math.min(o.rows || Math.ceil(o.items.length / (o.cols || 1)), Math.ceil(o.items.length / (o.cols || 1))) || 1; },
      get pitch() { return o.pitch || 16; },
      get off() { return o.title ? 4 : 0; },      // Menüs mit Titel: Einträge etwas tiefer
      get h() { return o.h || (this.pitch === 16 ? this.rows * 16 + 8 : this.rows * this.pitch + 14) + this.off; },
      draw() {
        const cols = o.cols || 1, cw = o.cw || 0, p = this.pitch, items = o.items;
        Gfx.box(o.x, o.y, o.w, this.h);
        if (o.title) { const tt = o.title.substr(0, Math.max(1, (o.w - 24) >> 3)); Gfx.rect(o.x + 8, o.y, tt.length * 8, 8, 0); Gfx.text(tt, o.x + 8, o.y); }
        for (let r = 0; r < this.rows; r++) for (let c = 0; c < cols; c++) {
          const i = (this.top + r) * cols + c; if (i >= items.length) continue;
          const it = items[i], label = typeof it === 'string' ? it : it.label, ty = o.y + 8 + this.off + r * p, tx = o.x + 16 + c * cw;
          const right = it.right != null ? String(it.right) : '';
          const avail = cols > 1 && c < cols - 1 ? cw - 8 : o.x + o.w - 8 - tx - (right ? right.length * 8 + 4 : 0);   // Platz bis zum Rahmen
          Gfx.text(String(label).substr(0, Math.max(1, avail >> 3)), tx, ty);
          if (right) Gfx.textR(right, o.x + o.w - 8, ty);
          if (i === this.sel) Gfx.text('▶', tx - 8, ty, this.active ? 3 : 1);
        }
        if (cols === 1 && items.length > this.rows) {
          if (this.top > 0) Gfx.text('▲', o.x + o.w - 16, o.y);
          if (this.top + this.rows < items.length) Gfx.text('▼', o.x + o.w - 16, o.y + this.h - 8);
        }
      },
      fix() { const cols = o.cols || 1, row = Math.floor(this.sel / cols); if (row < this.top) this.top = row; if (row >= this.top + this.rows) this.top = row - this.rows + 1; },
      async choose() {
        const cols = o.cols || 1, n = o.items.length; this.active = true; this.fix();
        if (o.onSel) o.onSel(this.sel);
        for (;;) {
          await frame(); const old = this.sel;
          if (n > 0) {
            if (Input.rep('down')) this.sel = this.sel + cols < n ? this.sel + cols : (cols === 1 ? 0 : this.sel);
            if (Input.rep('up')) this.sel = this.sel - cols >= 0 ? this.sel - cols : (cols === 1 ? n - 1 : this.sel);
            if (cols > 1) { if (Input.rep('right') && this.sel % cols < cols - 1 && this.sel + 1 < n) this.sel++; if (Input.rep('left') && this.sel % cols > 0) this.sel--; }
          }
          if (this.sel !== old) { Sound.sfx('select'); this.fix(); if (o.onSel) o.onSel(this.sel); }
          if (o.onKey) { for (const k of ['left', 'right', 'start']) if (Input.hit(k) && o.onKey(k, this.sel)) { this.active = false; return { key: k, index: this.sel }; } }
          if (Input.hit('a') && n > 0) { Sound.sfx('confirm'); this.active = false; return this.sel; }
          if (Input.hit('b') && o.cancel !== false) { Sound.sfx('cancel'); this.active = false; return -1; }
        }
      },
      close() { UI.pop(m); }
    };
    UI.push(m); return m;
  },
  async menu(o) { const m = UI.openMenu(o); const r = await m.choose(); m.close(); return r; },
  // Ja/Nein-Frage über der Textbox.
  async ask(text, defNo) {
    await UI.say(text, { wait: false, keep: true });
    const r = await UI.menu({ x: 104, y: 56, w: 56, items: ['JA', 'NEIN'], sel: defNo ? 1 : 0 });
    UI.tbHide(); return r === 0;
  },
  // Text + Auswahlliste; liefert Index oder -1.
  async choice(text, options, cancel, sel) {
    await UI.say(text, { wait: false, keep: true });
    options = options.map(s => String(s).substr(0, 17));
    const w = Math.min(160, Math.max(...options.map(s => s.length)) * 8 + 24), rows = Math.min(options.length, 5);
    const r = await UI.menu({ x: 160 - w, y: 96 - (rows * 16 + 8), w: w, items: options, rows: rows, cancel: cancel !== false, sel: U.clamp(sel | 0, 0, options.length - 1) });
    UI.tbHide(); return r;
  },
  // Mengenwahl (Shop, Wegwerfen): liefert Anzahl oder 0 bei Abbruch.
  async number(o) {
    let n = 1; const max = Math.max(1, o.max | 0);
    const bw = o.price != null ? 104 : 48, bx = Math.min(o.x, SCREEN_W - bw);
    const l = UI.push({ draw() { Gfx.box(bx, o.y, bw, 24); Gfx.text('×' + U.pad(n, 2, '0'), bx + 8, o.y + 8); if (o.price != null) Gfx.textR('$' + (n * o.price), bx + bw - 8, o.y + 8); } });
    try {
      for (;;) {
        await frame(); const old = n;
        if (Input.rep('up')) n = n < max ? n + 1 : 1; if (Input.rep('down')) n = n > 1 ? n - 1 : max;
        if (Input.rep('right')) n = Math.min(max, n + 10); if (Input.rep('left')) n = Math.max(1, n - 10);
        if (n !== old) Sound.sfx('select');
        if (Input.hit('a')) { Sound.sfx('confirm'); return n; }
        if (Input.hit('b')) { Sound.sfx('cancel'); return 0; }
      }
    } finally { UI.pop(l); }
  },

  // --- Namenseingabe (Zeichenraster) ---
  NAME_PAGES: [
    ['ABCDEFGHI', 'JKLMNOPQR', 'STUVWXYZÄ', 'ÖÜ-.!?012', "3456789' "],
    ['abcdefghi', 'jklmnopqr', 'stuvwxyzä', 'öüß.!?012', "3456789' "]
  ],
  async nameEntry(o) {
    let name = '', page = 0, cx = 0, cy = 0; const max = o.max || 8;
    const l = UI.push({
      draw() {
        Gfx.clear(0); Gfx.text(o.title || 'NAME?', 8, 4);
        if (o.icon) Gfx.monSpr(o.icon, 136, 0);
        for (let i = 0; i < max; i++) { if (i < name.length) Gfx.text(name[i], 40 + i * 8, 18); Gfx.rect(40 + i * 8, 27, 7, 1, i === name.length ? 3 : 1); }
        Gfx.box(0, 32, 160, 92);
        const rows = UI.NAME_PAGES[page];
        for (let r = 0; r < 5; r++) for (let c = 0; c < 9; c++) { const ch = rows[r][c]; Gfx.text(ch === ' ' ? '_' : ch, 16 + c * 16, 40 + r * 16, ch === ' ' ? 1 : 3); if (cy === r && cx === c) Gfx.text('▶', 8 + c * 16, 40 + r * 16); }
        const opts = [page ? 'ABC' : 'abc', 'LÖSCH', 'ENDE'];
        opts.forEach((s, i) => { Gfx.text(s, 16 + i * 48, 130); if (cy === 5 && cx === i) Gfx.text('▶', 8 + i * 48, 130); });
      }
    });
    try {
      for (;;) {
        await frame(); const ox = cx, oy = cy;
        const wmax = cy === 5 ? 2 : 8;
        if (Input.rep('right')) cx = cx < wmax ? cx + 1 : 0; if (Input.rep('left')) cx = cx > 0 ? cx - 1 : wmax;
        if (Input.rep('down')) { if (cy === 4) { cy = 5; cx = Math.min(2, Math.floor(cx / 3)); } else if (cy === 5) { cy = 0; cx = cx * 3; } else cy++; }
        if (Input.rep('up')) { if (cy === 0) { cy = 5; cx = Math.min(2, Math.floor(cx / 3)); } else if (cy === 5) { cy = 4; cx = cx * 3; } else cy--; }
        if (cx !== ox || cy !== oy) Sound.sfx('select');
        if (Input.hit('start')) { cy = 5; cx = 2; }
        if (Input.hit('b')) { if (name.length) { name = name.slice(0, -1); Sound.sfx('cancel'); } }
        if (Input.hit('a')) {
          Sound.sfx('confirm');
          if (cy < 5) { if (name.length < max) name += UI.NAME_PAGES[page][cy][cx]; if (name.length >= max) { cy = 5; cx = 2; } }
          else if (cx === 0) page = 1 - page;
          else if (cx === 1) name = name.slice(0, -1);
          else { name = name.trim(); return name || o.def || ''; }
        }
      }
    } finally { UI.pop(l); }
  },

  // --- Monsterbild (z.B. bei der Starterwahl): Rahmen mit Vorderansicht, Name und Typ, links über der Textbox ---
  pic: {
    species: null,
    draw() {
      if (!this.species) return;
      const sp = Data.mon(this.species), c = Gfx.mon(sp.sprites.front), cw = Gfx.dw(c), ch = Gfx.dh(c), name = sp.name.substr(0, 10);
      const w = U.clamp(Math.max(cw + 16, name.length * 8 + 16), 56, 100), h = U.clamp(ch + 38, 56, 94);
      const x = Math.max(0, 52 - (w >> 1)), y = Math.max(0, 48 - (h >> 1)), cx = x + (w >> 1), ih = h - 38;
      Gfx.box(x, y, w, h);
      Gfx.ctx.save(); Gfx.ctx.beginPath(); Gfx.ctx.rect(x + 5, y + 5, w - 10, ih + 4); Gfx.ctx.clip();      // übergrosse Sprites bleiben im Rahmen
      Gfx.drawC(c, cx - (cw >> 1), y + 8 + Math.max(0, (ih - ch) >> 1)); Gfx.ctx.restore();
      Gfx.textC(name, cx, y + h - 26);
      Gfx.textC(sp.types.filter(Boolean).map(t => Data.type(t).name.toUpperCase().substr(0, 7)).join('/').substr(0, (w - 16) >> 3), cx, y + h - 16, 2);
    }
  },
  showMon(species) { if (!Data.hasMon(species)) return; UI.pic.species = species; UI.pop(UI.pic); UI.push(UI.pic); },
  // Beliebiges Bild im Rahmen zeigen (Aktion "showPicture"), z.B. ein Porträt während eines Gesprächs.
  portrait: { key: null, draw() { if (!this.key || !DB.sprites[this.key]) return; const c = Gfx.get(this.key), w = U.clamp(c.width + 16, 40, 120), h = U.clamp(c.height + 14, 40, 92), x = Math.max(0, 52 - (w >> 1)), y = Math.max(0, 48 - (h >> 1)); Gfx.box(x, y, w, h); Gfx.ctx.drawImage(c, x + ((w - c.width) >> 1), y + ((h - c.height) >> 1)); } },
  showPortrait(key) { if (!DB.sprites[key]) return; UI.portrait.key = key; UI.pop(UI.portrait); UI.push(UI.portrait); },
  hidePortrait() { UI.pop(UI.portrait); UI.portrait.key = null; },
  hideMon() { UI.pop(UI.pic); UI.pic.species = null; },

  // --- Blenden (stufenweise wie auf dem Game Boy) ---
  async fadeOut(dark, step) { const s = dark ? -1 : 1; for (let i = 1; i <= 3; i++) { Gfx.fade = s * i; await wait(step || 4); } },
  async fadeIn(dark, step) { const s = dark ? -1 : 1; for (let i = 2; i >= 0; i--) { Gfx.fade = s * i; await wait(step || 4); } },
  // Kleines Hinweisfenster oben (z.B. Ortsname); verschwindet von selbst.
  banner(text, ticks) { UI.bannerText = String(text || '').substr(0, 18); UI.bannerT = ticks || 110; },
  drawBanner() {
    if (!(UI.bannerT > 0)) return; UI.bannerT--;
    const w = UI.bannerText.length * 8 + 16, y = UI.bannerT > 100 ? -(UI.bannerT - 100) * 2 : UI.bannerT < 10 ? -(10 - UI.bannerT) * 2 : 0;
    Gfx.box(0, y, w, 24); Gfx.text(UI.bannerText, 8, y + 8);
  }
};
