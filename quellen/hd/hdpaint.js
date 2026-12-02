// HD-Maler für detaillierte, farbige Animora-Bilder (Version 1.5).
// Gezeichnet wird in der Endauflösung (z.B. 192x192 für ein 48x48-Animora). Ein Bild besteht aus "Teilen" (Kopf, Ohr,
// Bauch, Schweif …): Jedes Teil ist eine Maske aus Formen und hat ein Material (Farbrampe mit 5 Tönen + Konturfarbe).
// Beim Abschliessen eines Teils wird es plastisch schattiert (Höhenfeld aus dem Abstand zum Rand, Licht von oben links,
// gerasterte Übergänge wie in Pixel-Art), mit selektiver Kontur versehen und wirft einen Schlagschatten auf die Teile
// dahinter. Danach können Details (Augen, Muster, Fellstriche) direkt mit Farben gemalt werden.
'use strict';
const zlib = require('zlib');

const hex = h => [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)];
const mixC = (a, b, t) => [Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t), Math.round(a[2] + (b[2] - a[2]) * t)];
// Farbrampe aus einer Grundfarbe: 0 Glanz, 1 hell, 2 Grundton, 3 Schatten, 4 Tiefschatten (Schatten leicht ins Kühle/Violette)
function ramp(base, opt) {
  opt = opt || {}; const b = hex(base), warm = hex(opt.light || '#fff8e8'), cool = hex(opt.shadow || '#2a1e4a');
  return [mixC(b, warm, opt.hl == null ? 0.62 : opt.hl), mixC(b, warm, 0.3), b, mixC(b, cool, 0.32), mixC(b, cool, 0.58)];
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);

class Painter {
  constructor(W, H, scale) {
    this.W = W; this.H = H; this.s = scale || 1;       // s: Zeichnungskoordinaten werden mit s multipliziert (z.B. Rückansicht in doppelter Grösse)
    this.rgb = new Uint8ClampedArray(W * H * 4);       // fertiges Bild
    this.owner = new Int16Array(W * H).fill(-1);        // welches Teil liegt hier (für Schlagschatten), -1 = keins/Detail
    this.tone = new Int8Array(W * H);                    // Tonstufe des Teils an dieser Stelle
    this.mats = []; this.cur = null;
    this.light = norm([-0.55, -0.8, 1.05]);
  }
  // Material: Farbrampe (Array von 5 Farben oder Grundfarbe), Konturfarbe, Rundung (Radius der Wölbung in Pixeln)
  mat(base, opt) {
    opt = opt || {};
    const r = Array.isArray(base) ? base.map(c => typeof c === 'string' ? hex(c) : c) : ramp(base, opt);
    const line = opt.line ? hex(opt.line) : mixC(r[4], [10, 6, 20], 0.55);
    return { r, line, soft: opt.soft != null ? opt.soft : 0.55, round: opt.round, flat: !!opt.flat, rim: opt.rim !== false, gloss: !!opt.gloss, noOutline: !!opt.noOutline };
  }
  // ----- Teile -----
  begin(mat, opt) { this.cur = { mat, mask: new Uint8Array(this.W * this.H), opt: opt || {} }; return this; }
  end() {
    const P = this.cur; this.cur = null; if (!P) return;
    const id = this.mats.length; this.mats.push(P.mat);
    shadePiece(this, P, id);
    return id;
  }
  // Formen (füllen die Maske des aktuellen Teils; mit erase = true wird ausgeschnitten)
  _set(x, y, v) { if (x < 0 || y < 0 || x >= this.W || y >= this.H) return; this.cur.mask[y * this.W + x] = v; }
  ell(cx, cy, rx, ry, rot, erase) {
    const S = this.s; cx *= S; cy *= S; rx *= S; ry *= S;
    const v = erase ? 0 : 1, c = Math.cos(rot || 0), s = Math.sin(rot || 0), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
      const dx = x + 0.5 - cx, dy = y + 0.5 - cy, u = dx * c + dy * s, w = -dx * s + dy * c;
      if ((u * u) / (rx * rx) + (w * w) / (ry * ry) <= 1) this._set(x, y, v);
    }
    return this;
  }
  poly(pts, erase) {
    pts = pts.map(p => [p[0] * this.s, p[1] * this.s]);
    const v = erase ? 0 : 1; let y0 = Infinity, y1 = -Infinity; for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const yc = y + 0.5, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xa, ya] = pts[i], [xb, yb] = pts[j]; if ((ya > yc) !== (yb > yc)) xs.push(xa + (yc - ya) * (xb - xa) / (yb - ya)); }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k] - 0.5); x <= Math.floor(xs[k + 1] - 0.5); x++) this._set(x, y, v);
    }
    return this;
  }
  // Strich mit veränderlicher Breite entlang einer Punktliste (Radius r0 am Anfang, r1 am Ende)
  stroke(pts, r0, r1, erase) {
    const S = this.s; pts = pts.map(p => [p[0] * S, p[1] * S]); r0 *= S; r1 *= S; const keep = this.s; this.s = 1;
    try { return this._stroke(pts, r0, r1, erase); } finally { this.s = keep; }
  }
  _stroke(pts, r0, r1, erase) {
    const L = []; let tot = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L.push(d); tot += d; }
    let acc = 0;
    for (let i = 1; i < pts.length; i++) {
      const [xa, ya] = pts[i - 1], [xb, yb] = pts[i], n = Math.max(1, Math.ceil(L[i - 1] * 2));
      for (let k = 0; k <= n; k++) { const t = k / n, f = tot ? (acc + L[i - 1] * t) / tot : 0, r = r0 + (r1 - r0) * f; this.ell(xa + (xb - xa) * t, ya + (yb - ya) * t, r, r, 0, erase); }
      acc += L[i - 1];
    }
    return this;
  }
  // ----- Details direkt malen (ohne Schattierung) -----
  px(x, y, col) { x = Math.round(x * this.s); y = Math.round(y * this.s); if (x < 0 || y < 0 || x >= this.W || y >= this.H) return; const i = (y * this.W + x) * 4, c = typeof col === 'string' ? hex(col) : col; this.rgb[i] = c[0]; this.rgb[i + 1] = c[1]; this.rgb[i + 2] = c[2]; this.rgb[i + 3] = 255; this.owner[y * this.W + x] = -1; }
  _px(x, y, col) { const k = this.s; this.s = 1; try { this.px(x, y, col); } finally { this.s = k; } }
  dEll(cx, cy, rx, ry, col, rot) { const S = this.s; cx *= S; cy *= S; rx *= S; ry *= S; const c = Math.cos(rot || 0), s = Math.sin(rot || 0), R = Math.max(rx, ry) + 1; for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) { const dx = x + 0.5 - cx, dy = y + 0.5 - cy, u = dx * c + dy * s, w = -dx * s + dy * c; if ((u * u) / (rx * rx) + (w * w) / (ry * ry) <= 1) this._px(x, y, col); } return this; }
  dPoly(pts, col) { const keep = this.cur; this.cur = { mask: new Uint8Array(this.W * this.H) }; this.poly(pts); const m = this.cur.mask; this.cur = keep; for (let i = 0; i < m.length; i++) if (m[i]) this._px(i % this.W, (i / this.W) | 0, col); return this; }
  dStroke(pts, r0, r1, col) { const keep = this.cur; this.cur = { mask: new Uint8Array(this.W * this.H) }; this.stroke(pts, r0, r1); const m = this.cur.mask; this.cur = keep; for (let i = 0; i < m.length; i++) if (m[i]) this._px(i % this.W, (i / this.W) | 0, col); return this; }
  // nur dort malen, wo schon ein bestimmtes Teil liegt (z.B. Muster auf dem Körper)
  onPiece(id, fn) { const keep = this.px.bind(this), self = this; this.px = function (x, y, col) { x = Math.round(x * self.s); y = Math.round(y * self.s); if (x < 0 || y < 0 || x >= self.W || y >= self.H || self.owner[y * self.W + x] !== id) return; const k = self.s; self.s = 1; try { keep(x, y, col); } finally { self.s = k; } self.owner[y * self.W + x] = id; }; try { fn(); } finally { this.px = keep; } return this; }
  // vorhandene Pixel eines Teils um n Tonstufen verschieben (Schatten/Licht nachträglich, z.B. unter dem Kinn)
  toneShift(id, maskFn, n) { const S = this.s, f = maskFn; maskFn = (x, y) => f(x / S, y / S); const m = this.mats[id]; for (let y = 0; y < this.H; y++) for (let x = 0; x < this.W; x++) { const i = y * this.W + x; if (this.owner[i] !== id || !maskFn(x, y)) continue; const t = Math.max(0, Math.min(4, this.tone[i] + n)); this.tone[i] = t; const c = m.r[t]; this.rgb[i * 4] = c[0]; this.rgb[i * 4 + 1] = c[1]; this.rgb[i * 4 + 2] = c[2]; } return this; }
  // Ausdrucksstarkes Auge: Kontur, Weiss, Iris mit Verlauf, Pupille, zwei Glanzlichter. look = Blickrichtung (-1..1)
  eye(cx, cy, rx, ry, iris, opt) {
    opt = opt || {}; const ir = ramp(iris), lid = hex(opt.line || '#1a1020'), white = hex(opt.white || '#fbfbff'), lx = (opt.lookX || 0) * rx * 0.25, ly = (opt.lookY || 0) * ry * 0.2;
    this.dEll(cx, cy, rx + 1.6, ry + 1.6, lid);
    this.dEll(cx, cy, rx, ry, white);
    const irx = rx * (opt.iris || 0.78), iry = ry * (opt.iris || 0.82);
    this.dEll(cx + lx, cy + ly + ry * 0.08, irx, iry, ir[3]);
    this.dEll(cx + lx, cy + ly + ry * 0.2, irx * 0.82, iry * 0.7, ir[2]);
    this.dEll(cx + lx, cy + ly + ry * 0.42, irx * 0.6, iry * 0.36, ir[1]);
    this.dEll(cx + lx, cy + ly + ry * 0.08, irx * 0.5, iry * 0.56, lid);
    // Oberlid (dicker) und Glanzlichter
    for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) { const t = (x + 0.5 - cx) / (rx + 1.2); if (Math.abs(t) > 1) continue; const y = cy - (ry + 1.2) * Math.sqrt(1 - t * t); this.px(x, y - 0.5, lid); this.px(x, y + 0.5, lid); }
    this.dEll(cx + lx - irx * 0.38, cy + ly - iry * 0.32, Math.max(1.2, irx * 0.3), Math.max(1.2, iry * 0.3), '#ffffff');
    this.dEll(cx + lx + irx * 0.35, cy + ly + iry * 0.38, Math.max(0.7, irx * 0.14), Math.max(0.7, iry * 0.14), '#ffffff');
    return this;
  }
  eyeClosed(cx, cy, rx, ry, opt) { opt = opt || {}; const lid = opt.line || '#1a1020'; for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) { const t = (x + 0.5 - cx) / (rx + 1); if (Math.abs(t) > 1) continue; const y = cy + ry * 0.15 + ry * 0.45 * Math.sqrt(1 - t * t); this.px(x, y, lid); this.px(x, y + 1, lid); } return this; }
  eyeHurt(cx, cy, rx, ry, opt) { opt = opt || {}; const lid = opt.line || '#1a1020', s = opt.side || 1; for (let i = -rx; i <= rx; i += 0.5) { const t = i / rx; this.px(cx + i, cy - ry * 0.55 * (1 - Math.abs(t)) * 0 + (s * t > 0 ? -1 : 1) * ry * 0.5 * (1 - Math.abs(t)), lid); } this.dStroke([[cx - rx, cy - ry * 0.6], [cx + rx * 0.6, cy], [cx - rx, cy + ry * 0.6]].map(p => s > 0 ? p : [2 * cx - p[0], p[1]]), 1.1, 1.1, lid); return this; }
  // Ausgabe
  png() { return encodePNG(this.W, this.H, this.rgb); }
  dataURL() { return 'data:image/png;base64,' + this.png().toString('base64'); }
}

function norm(v) { const l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; }
// Abstandsfeld (Chamfer 3-4) innerhalb der Maske
function distField(mask, W, H) {
  const INF = 1e9, d = new Float32Array(W * H);
  for (let i = 0; i < d.length; i++) d[i] = mask[i] ? INF : 0;
  const at = (x, y) => (x < 0 || y < 0 || x >= W || y >= H) ? 0 : d[y * W + x];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (!d[i]) continue; d[i] = Math.min(d[i], at(x - 1, y) + 1, at(x, y - 1) + 1, at(x - 1, y - 1) + 1.414, at(x + 1, y - 1) + 1.414); }
  for (let y = H - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--) { const i = y * W + x; if (!d[i]) continue; d[i] = Math.min(d[i], at(x + 1, y) + 1, at(x, y + 1) + 1, at(x + 1, y + 1) + 1.414, at(x - 1, y + 1) + 1.414); }
  return d;
}
function shadePiece(P, piece, id) {
  const { W, H } = P, mask = piece.mask, m = piece.mat, d = distField(mask, W, H);
  let maxd = 0; for (let i = 0; i < d.length; i++) if (d[i] > maxd) maxd = d[i];
  const R = piece.opt.round || m.round || Math.max(3, Math.min(maxd, 40) * 0.95);
  const h = new Float32Array(W * H); for (let i = 0; i < h.length; i++) { if (!mask[i]) continue; const t = Math.min(d[i], R) / R; h[i] = Math.sqrt(1 - (1 - t) * (1 - t)) * R; }
  const H_ = (x, y) => (x < 0 || y < 0 || x >= W || y >= H) ? 0 : h[y * W + x];
  const L = P.light, old = new Int16Array(P.owner);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x; if (!mask[i]) continue;
    let t;
    if (m.flat) t = 2;
    else {
      const nx = -(H_(x + 1, y) - H_(x - 1, y)) * 0.5, ny = -(H_(x, y + 1) - H_(x, y - 1)) * 0.5, n = norm([nx, ny, 1]);
      const lam = n[0] * L[0] + n[1] * L[1] + n[2] * L[2];               // -1..1, flach = L[2]
      const v = (1 - lam) / (1 - L[2] * 0.3) * 2.6 * m.soft + (1 - m.soft) * 2 - 0.15;   // ~0 (Glanz) .. 4 (Tiefschatten)
      t = Math.max(0, Math.min(4, Math.floor(v + (BAYER[(y & 3) * 4 + (x & 3)] - 0.5) * 0.6)));      // schmale gerasterte Übergänge
      if (m.gloss && lam > 0.985) t = 0;
      if (!m.gloss && t === 0 && lam < 0.97) t = 1;
    }
    const c = m.r[t], o = i * 4; P.rgb[o] = c[0]; P.rgb[o + 1] = c[1]; P.rgb[o + 2] = c[2]; P.rgb[o + 3] = 255; P.owner[i] = id; P.tone[i] = t;
  }
  // Kontur auf dem Rand der Maske: unten/rechts dunkel, oben/links eine Stufe weicher (selektive Kontur)
  if (!m.noOutline) {
    const M = (x, y) => (x < 0 || y < 0 || x >= W || y >= H) ? 0 : mask[y * W + x];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x; if (!mask[i]) continue;
      const l = !M(x - 1, y), r = !M(x + 1, y), u = !M(x, y - 1), dn = !M(x, y + 1); if (!(l || r || u || dn)) continue;
      const behind = [old[i - 1], old[i + 1], old[i - W], old[i + W]].some(v => v >= 0) && !(l && r) ;
      let c = m.line; if ((u || l) && !(dn || r) && m.rim) c = mixC(m.line, m.r[3], 0.55);
      if (behind && !(dn || r)) c = mixC(m.line, m.r[3], 0.35);
      const o = i * 4; P.rgb[o] = c[0]; P.rgb[o + 1] = c[1]; P.rgb[o + 2] = c[2]; P.tone[i] = 4;
    }
  }
  // Schlagschatten auf die Teile dahinter (versetzt nach unten rechts, 2 Stufen nahe, 1 Stufe weiter weg)
  if (!piece.opt.noShadow) {
    const off = piece.opt.shadow || 4;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x; if (mask[i] || P.owner[i] < 0 || P.owner[i] === id) continue;
      let k = 0; for (let s = 1; s <= off && !k; s++) { const sx = x - Math.round(s * 0.6), sy = y - s; if (sx >= 0 && sy >= 0 && mask[sy * W + sx]) k = s <= off / 2 ? 2 : 1; }
      if (!k) continue; const pm = P.mats[P.owner[i]], t = Math.min(4, P.tone[i] + k); if (P.tone[i] === 4) continue; P.tone[i] = t; const c = pm.r[t], o = i * 4; P.rgb[o] = c[0]; P.rgb[o + 1] = c[1]; P.rgb[o + 2] = c[2];
    }
  }
}

// ----- PNG-Kodierung (RGBA, ohne Filter) -----
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function crc32(buf) { let c = 0xffffffff; for (let i = 0; i < buf.length; i++) c = CRC[(c ^ buf[i]) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }
function chunk(type, data) { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td)); return Buffer.concat([len, td, crc]); }
function encodePNG(W, H, rgba) {
  const raw = Buffer.alloc((W * 4 + 1) * H); for (let y = 0; y < H; y++) { raw[y * (W * 4 + 1)] = 0; Buffer.from(rgba.buffer, rgba.byteOffset + y * W * 4, W * 4).copy(raw, y * (W * 4 + 1) + 1); }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4); ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}
// verkleinern (Flächenmittel) – für Menü-Symbole aus der Vorderansicht
function downscale(src, W, H, w, h) {
  const out = new Uint8ClampedArray(w * h * 4), fx = W / w, fy = H / h;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let r = 0, g = 0, b = 0, a = 0, n = 0;
    for (let yy = Math.floor(y * fy); yy < Math.floor((y + 1) * fy); yy++) for (let xx = Math.floor(x * fx); xx < Math.floor((x + 1) * fx); xx++) { const i = (yy * W + xx) * 4; n++; if (src[i + 3]) { r += src[i]; g += src[i + 1]; b += src[i + 2]; a++; } }
    const o = (y * w + x) * 4; if (a * 2 >= n) { out[o] = r / a; out[o + 1] = g / a; out[o + 2] = b / a; out[o + 3] = 255; }
  }
  return out;
}
module.exports = { Painter, ramp, hex, mixC, encodePNG, downscale };
