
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
  pal: [], css: [], lut: {}, cache: {}, fontAtlas: null, fontMap: {},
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
    const p = Gfx.PALETTES[id] || Gfx.PALETTES.gruen;
    Gfx.css = p.c.slice(); Gfx.pal = p.c.map(h => [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]);
    Gfx.lut = {}; Gfx.pal.forEach((c, i) => { Gfx.lut[(c[0] << 16) | (c[1] << 8) | c[2]] = i; });
    Gfx.invalidate();
  },
  // Sprite-Cache leeren (nach Palettenwechsel oder wenn der Editor Grafiken geändert hat).
  invalidate() { Gfx.cache = {}; Gfx.fontAtlas = null; Gfx.hdIndex = null; },

  // Liefert ein fertig eingefärbtes Canvas für ein Sprite. mode: '' | 'sil' (dunkle Silhouette) | 'white'
  get(key, flip, mode) {
    const ck = key + '|' + (flip ? 1 : 0) + '|' + (mode || '');
    let c = Gfx.cache[ck];
    if (!c) { c = Gfx.cache[ck] = Gfx.render(DB.sprites[key] || Gfx.MISSING, flip, mode); }
    return c;
  },
  MISSING: { w: 16, h: 16, px: ['3333333333333333', '3000000000000003', '3033300000033303', '3030000000000303', '3030033333300303', '3000030000300003', '3000000003300003', '3000000033000003', '3000000330000003', '3000000330000003', '3000000000000003', '3030000330000303', '3030000000000303', '3033300000033303', '3000000000000003', '3333333333333333'] },
  render(s, flip, mode) {
    const w = Math.max(1, s.w | 0), h = Math.max(1, s.h | 0);
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d'), img = x.createImageData(w, h), d = img.data, px = s.px || [];
    for (let j = 0; j < h; j++) {
      const row = px[j] || '';
      for (let i = 0; i < w; i++) {
        const ch = row.charCodeAt(flip ? w - 1 - i : i) - 48;   // '0'..'3' -> 0..3
        if (ch < 0 || ch > 3 || ch !== ch) continue;            // '.' und alles andere = transparent
        const col = Gfx.pal[mode === 'sil' ? 3 : mode === 'white' ? 0 : ch], o = (j * w + i) * 4;
        d[o] = col[0]; d[o + 1] = col[1]; d[o + 2] = col[2]; d[o + 3] = 255;
      }
    }
    x.putImageData(img, 0, 0);
    return c;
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
  // Sie werden zur Laufzeit aus den 1x-Bildern (Editor-Format '.0123') abgeleitet: zweimal EPX-Glättung, neue dünnere
  // Aussenkontur, Einfärben mit den vier Farben des Animoras (Monster.colors: hell, Haupt, dunkel, Kontur; ohne Angabe
  // nach Typ) und Licht von oben links (helle Kante, zwei Schattenstufen). So bleiben alle Bilder im Editor bearbeitbar.
  // Gfx.mon(key) liefert das HD-Bild (oder das gewöhnliche, wenn es kein Animora-Bild ist bzw. FARBIG aus ist);
  // Canvas.lw/.lh = Grösse in Game-Boy-Pixeln. Gezeichnet wird mit Gfx.drawC / Gfx.monSpr.
  TYPE_COLORS: {
    normal: '#fff4e0 #d8b48a #8a6446 #241810', feuer: '#fff1d6 #f39a3c #b8452a #2a1410', wasser: '#eefaff #7cc6ef #2f6fb5 #0f1c3a', pflanze: '#f2ffd8 #8fd05a #3f8a3a #13240f',
    elektro: '#fffbe0 #f5d63a #b8862a #2a1e08', gestein: '#f4eee2 #b8a282 #6e5a44 #1e1812', boden: '#fbefdc #c8925a #7a5232 #22160c', flug: '#ffffff #a8d4f2 #5a8ac0 #141c2c',
    gift: '#f8eaff #b07ad8 #6a3a96 #1c0e28', eis: '#f6ffff #a8e8f4 #4ea0c4 #0e2230', geist: '#f0eaff #9a86d0 #4e3e8a #120c24', psycho: '#fff0f8 #f08ec0 #a8467e #280c1c',
    kampf: '#fff0e4 #d0704a #8a3424 #220c08', kaefer: '#f4ffd8 #a8d44a #5b8a2a #16200c', drache: '#eefaf4 #5ab8a0 #2e6a7a #0c1a20', plastik: '#ffffff #cfe6f2 #7fa8c4 #1a2530',
    kaese: '#fffbe4 #f2d060 #c08a30 #2a1c08', buero: '#fafaf4 #c8c4b4 #7c7868 #1c1a16', glitzer: '#fff6fe #f4b8e4 #b874c8 #24102a', stahl: '#f6f8fa #b9bec8 #6a7284 #14161c'
  },
  hdIndex: null,
  monColors(m) {
    const ok = s => typeof s === 'string' && /^\s*#[0-9a-f]{6}(\s+#[0-9a-f]{6}){3}\s*$/i.test(s);
    const src = ok(m.colors) ? m.colors : (Gfx.TYPE_COLORS[(m.types || [])[0]] || Gfx.TYPE_COLORS.normal);
    return src.trim().split(/\s+/).map(h => [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]);
  },
  hdColors(key) {
    if (!Gfx.hdIndex) {
      Gfx.hdIndex = {};
      for (const m of DB.monsters || []) { const c = Gfx.monColors(m), sp = m.sprites || {}, hu = m.hurt || {}; for (const k of [sp.front, sp.back, sp.icon, sp.blink, sp.ouch, sp.frontAtk, sp.backAtk, hu.front, hu.back]) if (k && !Gfx.hdIndex[k]) Gfx.hdIndex[k] = c; }
    }
    return Gfx.hdIndex[key] || null;
  },
  mon(key, flip, mode) {
    const cols = Opt.hd !== false && DB.sprites[key] ? Gfx.hdColors(key) : null;
    if (!cols) { const c = Gfx.get(key, flip, mode); if (!c.lw) { c.lw = c.width; c.lh = c.height; } return c; }
    const ck = 'hd|' + key + '|' + (flip ? 1 : 0) + '|' + (mode || '');
    let c = Gfx.cache[ck];
    if (!c) c = Gfx.cache[ck] = Gfx.renderHD(DB.sprites[key], cols, flip, mode);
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
    if (f > 1) { ctx.imageSmoothingEnabled = Gfx.k < f; ctx.imageSmoothingQuality = 'high'; }
    ctx.drawImage(c, sx * f, sy * f, sw * f, sh * f, x, y, w, h);
    if (f > 1) ctx.imageSmoothingEnabled = false;
  },
  monSpr(key, x, y, flip, mode) { Gfx.drawC(Gfx.mon(key, flip, mode), x | 0, y | 0); },
  renderHD(s, cols, flip, mode) {
    const w = Math.max(1, s.w | 0), h = Math.max(1, s.h | 0), px = s.px || [], g = new Int8Array(w * h);
    for (let y = 0; y < h; y++) { const r = px[y] || ''; for (let x = 0; x < w; x++) { const ch = r.charCodeAt(flip ? w - 1 - x : x) - 48; g[y * w + x] = ch >= 0 && ch <= 3 ? ch : -1; } }
    const at1 = (x, y) => (x < 0 || y < 0 || x >= w || y >= h) ? -1 : g[y * w + x];
    // 1) Aussenkontur entfernen, wo sie eine Fläche umrandet (reine Linien wie Fühler bleiben)
    const g2 = g.slice();
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (g[y * w + x] !== 3) continue;
      const a = at1(x - 1, y), b = at1(x + 1, y), c = at1(x, y - 1), d = at1(x, y + 1);
      if ((a < 0 || b < 0 || c < 0 || d < 0) && ((a >= 0 && a <= 2) || (b >= 0 && b <= 2) || (c >= 0 && c <= 2) || (d >= 0 && d <= 2))) g2[y * w + x] = -1;
    }
    // 2) zweimal EPX -> 4-fache Grösse, geglättete Diagonalen
    const epx = (src, w, h) => {
      const W = w * 2, o = new Int8Array(W * h * 2), A = (x, y) => (x < 0 || y < 0 || x >= w || y >= h) ? -1 : src[y * w + x];
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const P = A(x, y), a = A(x, y - 1), b = A(x + 1, y), c = A(x - 1, y), d = A(x, y + 1), i = 2 * y * W + 2 * x;
        o[i] = (c === a && c !== d && a !== b) ? a : P; o[i + 1] = (a === b && a !== c && b !== d) ? b : P;
        o[i + W] = (d === c && d !== b && c !== a) ? c : P; o[i + W + 1] = (b === d && b !== a && d !== c) ? d : P;
      }
      return o;
    };
    const W = w * 4, H = h * 4, e = epx(epx(g2, w, h), w * 2, h * 2), E = (x, y) => (x < 0 || y < 0 || x >= W || y >= H) ? -1 : e[y * W + x];
    // 3) neue Aussenkontur (Radius 2.5 Bildpunkte) -> Wert 4
    const o = new Int8Array(W * H), R2 = 6.25;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const v = e[y * W + x]; if (v >= 0) { o[y * W + x] = v; continue; }
      let near = false; for (let dy = -2; dy <= 2 && !near; dy++) for (let dx = -2; dx <= 2; dx++) if (dx * dx + dy * dy <= R2 && E(x + dx, y + dy) >= 0) { near = true; break; }
      o[y * W + x] = near ? 4 : -1;
    }
    // 4) Farben mit Licht und Schatten
    const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
    const dark = (c, k) => mix(mix(c, [0, 0, 0], k), [40, 40, 90], k * 0.25), light = (c, k) => mix(c, [255, 250, 225], k);
    const line = dark(cols[3], 0.35), O = (x, y) => (x < 0 || y < 0 || x >= W || y >= H) ? -1 : o[y * W + x];
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.lw = w; cv.lh = h;
    const ctx = cv.getContext('2d'), img = ctx.createImageData(W, H), d = img.data;
    const fixed = mode === 'sil' ? Gfx.pal[3] : mode === 'white' ? Gfx.pal[0] : null;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const v = o[y * W + x]; if (v < 0) continue;
      let c;
      if (fixed) c = fixed;
      else if (v === 4) c = line;
      else if (v === 3) c = cols[3];
      else {
        c = cols[v];
        const out = (dx, dy) => O(x + dx, y + dy) !== v;
        if (out(2, 2) || out(3, 3) || out(0, 3) || out(3, 0)) c = dark(c, v === 2 ? 0.32 : 0.24);
        else if (out(5, 5) || out(6, 6)) c = dark(c, 0.11);
        else if (out(-2, -2) || out(-1, -3) || out(-3, -1)) c = light(c, v === 0 ? 0.45 : 0.32);
      }
      const i = (y * W + x) * 4; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    return cv;
  },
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
        // farbiges Animora-Bild: beim Blenden zur Zielfarbe hin mischen; beim Invertieren wie ein Graustufenbild behandeln
        if (!Gfx.invert) { const t = Math.min(1, Math.abs(f) / 3), c = f > 0 ? pal[0] : pal[3]; d[i] += (c[0] - d[i]) * t; d[i + 1] += (c[1] - d[i + 1]) * t; d[i + 2] += (c[2] - d[i + 2]) * t; continue; }
        const lum = d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11; idx = lum > 190 ? 0 : lum > 120 ? 1 : lum > 55 ? 2 : 3;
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
