
// ===== [03] RENDERING ========================================================
// Geräte-Einstellungen (nicht Teil des Spielstands): Textgeschwindigkeit, Ton, Palette.
// Musik ist standardmässig AUS und wird nur auf Wunsch eingeschaltet (OPTIONEN -> MUSIK). v = Version der Vorgaben.
const Opt = (function () {
  const stored = Store.getJSON(LS + 'options') || {};
  if ((stored.v | 0) < 2) delete stored.music;            // ältere Vorgabe (Musik an) nicht übernehmen
  return Object.assign({ text: 1, sound: true, music: false, pal: 'gruen', touch: 'auto', hd: true }, stored, { v: 2 });
})();
function saveOpt() { Store.setJSON(LS + 'options', Opt); }

const Gfx = {
  PALETTES: {
    gruen: { name: 'KLASSIK', c: ['#e0f8d0', '#88c070', '#346856', '#081820'] },
    dmg: { name: 'ERBSE', c: ['#9bbc0f', '#8bac0f', '#306230', '#0f380f'] },
    pocket: { name: 'GRAU', c: ['#f4f4f4', '#a8a8a8', '#585858', '#101010'] },
    sepia: { name: 'SEPIA', c: ['#f6e8c8', '#c8a878', '#806040', '#281808'] }
  },
  // Oberfläche im Modus BILDER FARBIG (Game-Boy-Color-Stil): weisse Kästen, hellblauer und blauer Rahmen, dunkle Schrift
  UI_COLORS: ['#f8f8f0', '#a8c0e0', '#5070b0', '#181828'],
  pal: [], css: [], lut: {}, cache: {}, fontAtlas: null, fontMap: {}, spalRGB: {},
  fade: 0,        // Palettenblende: >0 = Richtung hell, <0 = Richtung dunkel (ganzzahlig, -3..3)
  invert: false,  // Bildschirm invertieren (Kampfeffekte)
  cv: null, ctx: null,
  k: 1,           // interne Auflösung: Bildpunkte je Game-Boy-Pixel (1..4). Welt und Menüs werden k-fach vergrössert gezeichnet,
                  // farbige Animora-Bilder (HD, 4-fache Auflösung) zeigen bei k = 4 jeden ihrer Bildpunkte.

  init(canvas) {
    Gfx.cv = canvas; Gfx.ctx = canvas.getContext('2d', { willReadFrequently: true });
    Gfx.k = 0; Gfx.setScale(Shell.wantK || 1); Gfx.setPalette(Opt.pal);
  },
  // Interne Auflösung setzen (Shell.layout wählt k nach Anzeigegrösse x Pixeldichte). Alle Zeichenbefehle bleiben in
  // Game-Boy-Koordinaten (160x144); die Transformation vergrössert sie.
  setScale(k) {
    k = Math.max(1, Math.min(4, Math.round(k) || 1)); if (!Gfx.cv || (Gfx.k === k && Gfx.cv.width === SCREEN_W * k)) return;
    Gfx.k = k; Gfx.cv.width = SCREEN_W * k; Gfx.cv.height = SCREEN_H * k;
    Gfx.ctx.setTransform(k, 0, 0, k, 0, 0); Gfx.ctx.imageSmoothingEnabled = false;
  },
  // Das aktuelle Bild in Game-Boy-Auflösung (160x144) als ImageData – für Tests und Pixel-Auswertungen.
  read() {
    const c = document.createElement('canvas'); c.width = SCREEN_W; c.height = SCREEN_H; const x = c.getContext('2d');
    x.imageSmoothingEnabled = false; x.drawImage(Gfx.cv, 0, 0, Gfx.cv.width, Gfx.cv.height, 0, 0, SCREEN_W, SCREEN_H);
    return x.getImageData(0, 0, SCREEN_W, SCREEN_H);
  },
  setPalette(id) {
    const p = Opt.hd !== false ? { c: Gfx.UI_COLORS } : (Gfx.PALETTES[id] || Gfx.PALETTES.gruen);      // farbig: Oberflächenfarben; Grafiken eigene Paletten (DB.spal)
    Gfx.css = p.c.slice(); Gfx.pal = p.c.map(h => [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]);
    Gfx.lut = {}; Gfx.pal.forEach((c, i) => { Gfx.lut[(c[0] << 16) | (c[1] << 8) | c[2]] = i; });
    Gfx.invalidate();
  },
  // Sprite-Cache leeren (nach Palettenwechsel oder wenn der Editor Grafiken geändert hat).
  invalidate() { Gfx.cache = {}; Gfx.fontAtlas = null; Gfx.spalRGB = {}; },
  // Palette einer Grafik: im Modus FARBIG aus DB.spal (Game-Boy-Color-Stil), sonst die gewählte Game-Boy-Palette
  palOf(key) {
    if (Opt.hd === false || !key || !DB.spal || !DB.spal[key]) return Gfx.pal;
    let p = Gfx.spalRGB[key]; if (!p) p = Gfx.spalRGB[key] = String(DB.spal[key]).trim().split(/\s+/).map(h => [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]);
    return p.length === 4 && p.every(c => c.every(v => v >= 0)) ? p : Gfx.pal;
  },

  // Liefert ein fertig eingefärbtes Canvas für ein Sprite. mode: '' | 'sil' (dunkle Silhouette) | 'white'
  get(key, flip, mode) {
    const ck = key + '|' + (flip ? 1 : 0) + '|' + (mode || '');
    let c = Gfx.cache[ck];
    if (!c) { c = Gfx.cache[ck] = Gfx.render(DB.sprites[key] || Gfx.MISSING, flip, mode, key); }
    return c;
  },
  MISSING: { w: 16, h: 16, px: ['3333333333333333', '3000000000000003', '3033300000033303', '3030000000000303', '3030033333300303', '3000030000300003', '3000000003300003', '3000000033000003', '3000000330000003', '3000000330000003', '3000000000000003', '3030000330000303', '3030000000000303', '3033300000033303', '3000000000000003', '3333333333333333'] },
  render(s, flip, mode, key) {
    const w = Math.max(1, s.w | 0), h = Math.max(1, s.h | 0);
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d'), img = x.createImageData(w, h), d = img.data, px = s.px || [], P = Gfx.palOf(key), out = Gfx.outside(s, key, mode);
    for (let j = 0; j < h; j++) {
      const row = px[j] || '';
      for (let i = 0; i < w; i++) {
        const si = flip ? w - 1 - i : i, ch = row.charCodeAt(si) - 48;   // '0'..'3' -> 0..3
        if (ch < 0 || ch > 3 || ch !== ch || (out && out[j * w + si])) continue;   // '.' und alles andere = transparent, ebenso der Boden um frei stehende Möbel
        const col = mode === 'sil' ? Gfx.pal[3] : mode === 'white' ? Gfx.pal[0] : P[ch], o = (j * w + i) * 4;
        d[o] = col[0]; d[o + 1] = col[1]; d[o + 2] = col[2]; d[o + 3] = 255;
      }
    }
    x.putImageData(img, 0, 0);
    return c;
  },
  // Frei stehende Möbel (DB.sfree[key] = Ränder 'tblr', an denen der Boden anschliesst): Im Modus FARBIG wird alles ausserhalb
  // der Kontur (Stufe 3) durchsichtig, damit der echte Boden darunter sichtbar ist – sonst stünde das Möbel auf einem Viereck
  // in seinen eigenen Farben. Gesucht wird von den genannten Rändern aus über alle Pixel, die keine Kontur sind.
  outside(s, key, mode) {
    const e = Opt.hd !== false && !mode && key && DB.sfree && DB.sfree[key]; if (!e) return null;
    const w = s.w | 0, h = s.h | 0, px = s.px || [], m = new Uint8Array(w * h), st = [];
    const seed = (i, j) => st.push(i, j);
    for (let i = 0; i < w; i++) { if (e.includes('t')) seed(i, 0); if (e.includes('b')) seed(i, h - 1); }
    for (let j = 0; j < h; j++) { if (e.includes('l')) seed(0, j); if (e.includes('r')) seed(w - 1, j); }
    while (st.length) {
      const j = st.pop(), i = st.pop(); if (i < 0 || j < 0 || i >= w || j >= h || m[j * w + i]) continue;
      if ((px[j] || '')[i] === '3') continue;
      m[j * w + i] = 1; seed(i + 1, j); seed(i - 1, j); seed(i, j + 1); seed(i, j - 1);
    }
    return m;
  },
  spr(key, x, y, flip, mode) { Gfx.ctx.drawImage(Gfx.get(key, flip, mode), x | 0, y | 0); },
  sprS(key, x, y, scale, flip, mode) { const c = Gfx.get(key, flip, mode); Gfx.ctx.drawImage(c, x | 0, y | 0, c.width * scale, c.height * scale); },
  // Teilausschnitt eines Sprites zeichnen (z.B. Gras über Füssen, Besiegt-Animation).
  sprClip(key, x, y, sx, sy, sw, sh, flip, scale) {
    const c = Gfx.get(key, flip); scale = scale || 1;
    sw = Math.min(sw, c.width - sx); sh = Math.min(sh, c.height - sy); if (sw <= 0 || sh <= 0) return;
    Gfx.ctx.drawImage(c, sx, sy, sw, sh, x | 0, y | 0, sw * scale, sh * scale);
  },
  // ----- Farbige Animora-Bilder in 4-facher Auflösung (HD) -----
  // Jedes Animora ist in hoher Auflösung neu gezeichnet (Quellen: quellen/hd/mon/<id>.js, gebaut zu PNG in DB.hd).
  // DB.hd[spriteKey] = { w, h, png } (w/h in Game-Boy-Pixeln, Bild 4x so gross) oder { w, h, base, x, y, png } = Ausschnitt,
  // der über das Bild "base" gelegt wird (Blinzeln, getroffen). Gfx.loadHD dekodiert alles beim Start (asynchron, wenige ms);
  // bis dahin und für Animoras ohne HD-Bild wird das klassische 1x-Bild gezeigt. Gfx.mon(key) liefert das passende Bild;
  // Canvas.lw/.lh = Grösse in Game-Boy-Pixeln. Gezeichnet wird mit Gfx.drawC / Gfx.monSpr.
  hd: {}, hdDone: false,
  loadHD() {
    const src = DB.hd || {}, keys = Object.keys(src), hd = {}; Gfx.hdDone = false;
    const img = u => new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = u; });
    const canvasOf = (i, m) => { const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; c.getContext('2d').drawImage(i, 0, 0); c.lw = m.w; c.lh = m.h; return c; };
    const p = Promise.all(keys.filter(k => !src[k].base).map(k => img(src[k].png).then(i => { if (i) hd[k] = canvasOf(i, src[k]); })))
      .then(() => Promise.all(keys.filter(k => src[k].base).map(k => img(src[k].png).then(i => {
        const b = hd[src[k].base]; if (!i || !b) return;
        const c = document.createElement('canvas'); c.width = b.width; c.height = b.height; c.lw = b.lw; c.lh = b.lh;
        const x = c.getContext('2d'); x.drawImage(b, 0, 0); x.clearRect(src[k].x, src[k].y, i.width, i.height); x.drawImage(i, src[k].x, src[k].y); hd[k] = c;
      }))))
      .then(() => { Gfx.hd = hd; Gfx.hdDone = true; Gfx.invalidate(); });
    return p;
  },
  mon(key, flip, mode) {
    const base = Opt.hd !== false ? Gfx.hd[key] : null;
    if (!base) { const c = Gfx.get(key, flip, mode); if (!c.lw) { c.lw = c.width; c.lh = c.height; } return c; }
    if (!flip && !mode) return base;
    const ck = 'hd|' + key + '|' + (flip ? 1 : 0) + '|' + (mode || '');
    let c = Gfx.cache[ck];
    if (!c) {
      c = document.createElement('canvas'); c.width = base.width; c.height = base.height; c.lw = base.lw; c.lh = base.lh;
      const x = c.getContext('2d'); if (flip) { x.translate(c.width, 0); x.scale(-1, 1); } x.drawImage(base, 0, 0);
      if (mode) { x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = Gfx.css[mode === 'sil' ? 3 : 0]; x.fillRect(0, 0, c.width, c.height); }      // dunkle Silhouette / weisser Blitz
      Gfx.cache[ck] = c;
    }
    return c;
  },
  dw(c) { return c.lw || c.width; },
  dh(c) { return c.lh || c.height; },
  // Bild in Game-Boy-Koordinaten zeichnen (Ziel x,y,w,h; Ausschnitt sx,sy,sw,sh ebenfalls in Game-Boy-Pixeln).
  drawC(c, x, y, w, h, sx, sy, sw, sh) {
    const lw = Gfx.dw(c), lh = Gfx.dh(c), f = c.width / lw, ctx = Gfx.ctx;
    if (w == null) { w = lw; h = lh; }
    if (sx == null) { sx = 0; sy = 0; sw = lw; sh = lh; }
    if (sw <= 0 || sh <= 0 || w <= 0 || h <= 0) return;
    if (f > 1) { ctx.imageSmoothingEnabled = Gfx.k * w / lw < f; ctx.imageSmoothingQuality = 'high'; }      // verkleinert: weich, sonst Pixel für Pixel
    ctx.drawImage(c, sx * f, sy * f, sw * f, sh * f, x, y, w, h);
    if (f > 1) ctx.imageSmoothingEnabled = false;
  },
  monSpr(key, x, y, flip, mode) { Gfx.drawC(Gfx.mon(key, flip, mode), x | 0, y | 0); },
  rect(x, y, w, h, shade) { if (w <= 0 || h <= 0) return; Gfx.ctx.fillStyle = Gfx.css[shade]; Gfx.ctx.fillRect(x | 0, y | 0, w | 0, h | 0); },
  clear(shade) { Gfx.rect(0, 0, SCREEN_W, SCREEN_H, shade || 0); },
  line(x0, y0, x1, y1, shade) { // Bresenham, pixelgenau
    x0 |= 0; y0 |= 0; x1 |= 0; y1 |= 0;
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy; Gfx.ctx.fillStyle = Gfx.css[shade];
    for (let n = 0; n < 400; n++) {
      Gfx.ctx.fillRect(x0, y0, 1, 1); if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; }
    }
  },
  // Klassischer Textrahmen: dreifache Linie mit abgerundeten Ecken, Inhalt ab x+8 / y+8.
  box(x, y, w, h) {
    Gfx.rect(x, y, w, h, 0);
    Gfx.rect(x + 2, y + 1, w - 4, 1, 3); Gfx.rect(x + 2, y + h - 2, w - 4, 1, 3); Gfx.rect(x + 1, y + 2, 1, h - 4, 3); Gfx.rect(x + w - 2, y + 2, 1, h - 4, 3);
    Gfx.rect(x + 2, y + 2, w - 4, 1, 1); Gfx.rect(x + 2, y + h - 3, w - 4, 1, 1); Gfx.rect(x + 2, y + 2, 1, h - 4, 1); Gfx.rect(x + w - 3, y + 2, 1, h - 4, 1);
    Gfx.rect(x + 3, y + 3, w - 6, 1, 3); Gfx.rect(x + 3, y + h - 4, w - 6, 1, 3); Gfx.rect(x + 3, y + 3, 1, h - 6, 3); Gfx.rect(x + w - 4, y + 3, 1, h - 6, 3);
  },
  // --- Bitmap-Font (8x8) aus DB.font.glyphs ---
  buildFont() {
    const glyphs = DB.font.glyphs || {}, chars = Object.keys(glyphs);
    Gfx.fontMap = {}; Gfx.fontAtlas = [];
    for (let shade = 0; shade < 4; shade++) {
      const c = document.createElement('canvas'); c.width = Math.max(8, chars.length * 8); c.height = 8;
      const x = c.getContext('2d'); x.fillStyle = Gfx.css[shade];
      chars.forEach((ch, n) => {
        Gfx.fontMap[ch] = n; const hex = glyphs[ch] || '';
        for (let r = 0; r < 8; r++) { const b = parseInt(hex.substr(r * 2, 2), 16) || 0; for (let k = 0; k < 8; k++) if (b & (0x80 >> k)) x.fillRect(n * 8 + k, r, 1, 1); }
      });
      Gfx.fontAtlas.push(c);
    }
  },
  text(str, x, y, shade) {
    if (!Gfx.fontAtlas) Gfx.buildFont();
    const a = Gfx.fontAtlas[shade == null ? 3 : shade]; str = String(str); x |= 0; y |= 0;
    for (let i = 0; i < str.length; i++) {
      const ch = str[i]; if (ch === ' ') continue;
      let n = Gfx.fontMap[ch]; if (n == null) n = Gfx.fontMap['?']; if (n == null) continue;
      Gfx.ctx.drawImage(a, n * 8, 0, 8, 8, x + i * 8, y, 8, 8);
    }
  },
  textR(str, xRight, y, shade) { str = String(str); Gfx.text(str, xRight - str.length * 8, y, shade); },
  textC(str, cx, y, shade) { str = String(str); Gfx.text(str, cx - str.length * 4, y, shade); },
  // Nachbearbeitung des fertigen Bildes: Palettenblende und Invertierung (wie Game-Boy-Palettenregister).
  present() {
    if (!Gfx.fade && !Gfx.invert) return;
    const img = Gfx.ctx.getImageData(0, 0, Gfx.cv.width, Gfx.cv.height), d = img.data, pal = Gfx.pal, lut = Gfx.lut, f = Gfx.fade | 0;
    for (let i = 0; i < d.length; i += 4) {
      let idx = lut[(d[i] << 16) | (d[i + 1] << 8) | d[i + 2]];
      if (idx === undefined) {
        // farbige Bildpunkte: beim Invertieren die Farbe umkehren, beim Blenden zur Zielfarbe hin mischen
        if (Gfx.invert) { d[i] = 255 - d[i]; d[i + 1] = 255 - d[i + 1]; d[i + 2] = 255 - d[i + 2]; }
        const t = Math.min(1, Math.abs(f) / 3), c = f > 0 ? pal[0] : pal[3]; if (t) { d[i] += (c[0] - d[i]) * t; d[i + 1] += (c[1] - d[i + 1]) * t; d[i + 2] += (c[2] - d[i + 2]) * t; }
        continue;
      }
      if (Gfx.invert) idx = 3 - idx;
      idx -= f; if (idx < 0) idx = 0; else if (idx > 3) idx = 3;
      const c = pal[idx]; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2];
    }
    Gfx.ctx.putImageData(img, 0, 0);
  }
};

// ===== [04] SOUND ============================================================
// Kleiner Chiptune-Synthesizer: Rechteck (50/25/12.5 %), Dreieck, Rauschen.
// Musikformat siehe Kopfkommentar (DB.songs / DB.sfx).
const Sound = {
  ac: null, music: null, sfxOut: null, waves: {}, noiseBuf: null,
  cur: null,          // laufender Song {id, tracks, pos[], time[]}
  curId: '', wantId: '', timer: 0, parsed: {}, jingleUntil: 0,
  NOTE: { c: 0, 'c#': 1, d: 2, 'd#': 3, e: 4, f: 5, 'f#': 6, g: 7, 'g#': 8, a: 9, 'a#': 10, b: 11 },

  // Muss aus einer Nutzereingabe heraus aufgerufen werden (Browser-Richtlinie).
  unlock() {
    if (Sound.ac) { if (Sound.ac.state === 'suspended') Sound.ac.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    try {
      const ac = Sound.ac = new AC();
      Sound.music = ac.createGain(); Sound.music.gain.value = 0.16; Sound.music.connect(ac.destination);
      Sound.sfxOut = ac.createGain(); Sound.sfxOut.gain.value = 0.22; Sound.sfxOut.connect(ac.destination);
      for (const [id, duty] of [['sq25', 0.25], ['sq12', 0.125]]) {
        const n = 32, re = new Float32Array(n), im = new Float32Array(n);
        for (let k = 1; k < n; k++) re[k] = (2 / (k * Math.PI)) * Math.sin(k * Math.PI * duty);
        Sound.waves[id] = ac.createPeriodicWave(re, im);
      }
      const len = ac.sampleRate, buf = ac.createBuffer(1, len, ac.sampleRate), ch = buf.getChannelData(0);
      for (let i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
      Sound.noiseBuf = buf;
      Sound.timer = setInterval(Sound.pump, 60);
      if (Sound.wantId && !(typeof Engine !== 'undefined' && Engine.editorOpen)) { const w = Sound.wantId; Sound.curId = ''; Sound.playSong(w); }
    } catch (e) { Sound.ac = null; }
  },
  invalidate() { Sound.parsed = {}; },
  parse(song) {
    if (Sound.parsed[song.id]) return Sound.parsed[song.id];
    const tracks = (song.tracks || []).map(tr => {
      const ev = [];
      for (const tok of String(tr.seq || '').trim().split(/\s+/)) {
        const m = /^([a-g]#?|r|k|s|h)(\d)?:(\d+)$/.exec(tok); if (!m) continue;
        const len = Math.max(1, +m[3]); let f = 0, drum = '';
        if (m[1] === 'r') f = 0;
        else if (tr.wave === 'noise') drum = m[1];
        else if (m[1] in Sound.NOTE) f = 440 * Math.pow(2, (Sound.NOTE[m[1]] - 9 + ((+m[2] || 4) - 4) * 12) / 12);
        ev.push({ f: f, drum: drum, len: len });
      }
      return { wave: tr.wave || 'sq50', vol: tr.vol == null ? 0.5 : tr.vol, ev: ev };
    }).filter(t => t.ev.length);
    return (Sound.parsed[song.id] = { tracks: tracks, step: 60 / (song.bpm || 120) / 4, loop: song.loop !== false });
  },
  // force = true spielt auch bei ausgeschalteter Musik (Vorschau im Editor).
  playSong(id, force) {
    Sound.wantId = id || '';
    if (!Sound.ac || (!Opt.music && !force)) { Sound.cur = null; Sound.curId = ''; return; }
    if (id === Sound.curId && Sound.cur) return;
    Sound.stopSong(); Sound.wantId = id || '';
    const song = Data.song(id); if (!song) return;
    const p = Sound.parse(song), t0 = Math.max(Sound.ac.currentTime, Sound.jingleUntil) + 0.06;
    Sound.cur = { p: p, pos: p.tracks.map(() => 0), time: p.tracks.map(() => t0), out: Sound.music }; Sound.curId = id;
  },
  stopSong() {
    Sound.cur = null; Sound.curId = '';
    if (Sound.ac && Sound.music) { // laufende Noten hart abschneiden: neuen Ausgang verwenden
      const old = Sound.music, ac = Sound.ac; old.gain.setTargetAtTime(0, ac.currentTime, 0.02); setTimeout(() => { try { old.disconnect(); } catch (e) { /* egal */ } }, 300);
      Sound.music = ac.createGain(); Sound.music.gain.value = 0.16; Sound.music.connect(ac.destination);
    }
  },
  // Kurze Melodie über der Musik (pausiert die Musik währenddessen). Liefert die Dauer in Sekunden.
  jingle(id) {
    const song = Data.song(id); if (!song || !Sound.ac || !Opt.sound) return 0;
    const p = Sound.parse(song), ac = Sound.ac, t0 = ac.currentTime + 0.03; let dur = 0;
    for (const tr of p.tracks) { let t = t0; for (const e of tr.ev) { Sound.note(tr, e, t, p.step, Sound.sfxOut); t += e.len * p.step; } dur = Math.max(dur, t - t0); }
    Sound.jingleUntil = t0 + dur;
    if (Sound.cur) { // Musik stumm schalten und danach fortsetzen
      const id2 = Sound.curId; Sound.stopSong(); Sound.wantId = id2;
      setTimeout(() => { if (Sound.wantId === id2 && !Sound.cur) Sound.playSong(id2); }, dur * 1000 - 40);
    }
    return dur;
  },
  pump() { // plant Noten ca. 0,25 s im Voraus
    const s = Sound.cur, ac = Sound.ac; if (!s || !ac || ac.state !== 'running') return;
    const ahead = ac.currentTime + 0.25;
    s.p.tracks.forEach((tr, i) => {
      let guard = 0;
      while (s.time[i] < ahead && guard++ < 64) {
        if (s.pos[i] >= tr.ev.length) { if (!s.p.loop) return; s.pos[i] = 0; }
        const e = tr.ev[s.pos[i]++]; if (s.time[i] > ac.currentTime - 0.05) Sound.note(tr, e, s.time[i], s.p.step, s.out);
        s.time[i] += e.len * s.p.step;
      }
    });
  },
  note(tr, e, t, step, out) {
    const ac = Sound.ac, dur = e.len * step;
    if (tr.wave === 'noise') {
      if (!e.drum) return;
      const d = e.drum === 'k' ? [140, 0.09, 1.0] : e.drum === 's' ? [2600, 0.09, 0.7] : [8000, 0.03, 0.4];
      Sound.tone('noise', d[0], d[0], t, d[1], tr.vol * d[2], out); return;
    }
    if (!e.f) return;
    Sound.tone(tr.wave, e.f, e.f, t, Math.max(0.03, dur * 0.92), tr.vol, out);
  },
  // Einzelner Ton/Rauschstoss mit kurzer Hüllkurve.
  tone(wave, f, f2, t, dur, vol, out) {
    const ac = Sound.ac, g = ac.createGain(); let src;
    if (wave === 'noise') {
      src = ac.createBufferSource(); src.buffer = Sound.noiseBuf; src.loop = true;
      const fl = ac.createBiquadFilter(); fl.type = f > 3000 ? 'highpass' : 'lowpass'; fl.frequency.setValueAtTime(Math.max(40, f), t);
      if (f2 && f2 !== f) fl.frequency.exponentialRampToValueAtTime(Math.max(40, f2), t + dur);
      src.connect(fl); fl.connect(g);
    } else {
      src = ac.createOscillator();
      if (wave === 'tri') src.type = 'triangle'; else if (Sound.waves[wave]) src.setPeriodicWave(Sound.waves[wave]); else src.type = 'square';
      src.frequency.setValueAtTime(Math.max(20, f), t);
      if (f2 && f2 !== f) src.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + dur);
      src.connect(g);
    }
    const v = Math.max(0.0001, vol);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.004);
    g.gain.setValueAtTime(v, t + Math.max(0.005, dur - 0.015)); g.gain.linearRampToValueAtTime(0.0001, t + dur);
    g.connect(out); src.start(t); src.stop(t + dur + 0.02);
  },
  sfx(id) {
    const def = Data.sfxDef(id); if (!def || !Sound.ac || !Opt.sound || Sound.ac.state !== 'running') return;
    let t = Sound.ac.currentTime + 0.005;
    for (const s of def.steps || []) { const d = Math.max(0.005, +s.d || 0.05); if (s.f > 0 && s.v !== 0) Sound.tone(s.w || 'sq50', +s.f, +s.f2 || +s.f, t, d, s.v == null ? 0.5 : +s.v, Sound.sfxOut); t += d; }
  },
  applyOptions() { if (!Opt.music) Sound.stopSong(); else if (Sound.wantId) { const w = Sound.wantId; Sound.curId = ''; Sound.playSong(w); } }
};
