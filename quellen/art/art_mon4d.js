// Monster pixel art, batch 4d: doesli, blechor, stachli.
// Same format and painter as art_mon.js. Exports { sprites: { key: {w,h,px:[rows]} } } – '.' transparent, '0' lightest .. '3' darkest.
// Each monster: front (40x40) in three expressions (normal / blink / hurt) from ONE drawing function, back (28x28), icon (16x16).
'use strict';
const { G, L, ell, poly, stroke, bez, line, mark, patch, rect, dither, put, at } = require('./art_mon.js')._tools;
const sprites = {};
function S(key, w, h, draw) { const g = G(w, h); draw(g); sprites[key] = { w, h, px: g.map(r => r.join('')) }; }
function A(key, rows) { const w = 16; if (rows.length !== 16) throw new Error(key + ': ' + rows.length + ' Zeilen'); rows.forEach((r, i) => { if (r.length !== w) throw new Error(key + ' Zeile ' + i + ': ' + r.length + ' statt ' + w); }); sprites[key] = { w, h: rows.length, px: rows.slice() }; }
// front sprite in all three expressions: draw(g, kind) with kind 'n' normal, 'b' blink, 'h' hurt
function F(id, draw) {
  S('mon_' + id + '_front', 40, 40, g => draw(g, 'n'));
  S('mon_' + id + '_front_blink', 40, 40, g => draw(g, 'b'));
  S('mon_' + id + '_front_hurt', 40, 40, g => draw(g, 'h'));
}
function mcurve(g, pts, c) { for (let i = 1; i < pts.length; i++) mark(g, pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c); }
function pline(g, pts, c) { for (let i = 1; i < pts.length; i++) line(g, pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c); }
// recolour single pixels, but only inside the body (never on outline or background)
function fleck(g, pts, c) { pts.forEach(p => { const k = at(g, p[0], p[1]); if (k !== '.' && k !== '3') put(g, p[0], p[1], c); }); }
const flip = rows => rows.map(r => r.split('').reverse().join(''));

// ---------- shared face bits ----------
function lid(g, x, y, w, c) { put(g, x, y, c); put(g, x + w - 1, y, c); for (let i = 1; i < w - 1; i++) put(g, x + i, y + 1, c); }
function squint(g, x, y, right, c, big) {
  const rows = big ? ['33  ', ' 33 ', '  33', ' 33 ', '33  '] : ['3  ', ' 3 ', '  3', ' 3 ', '3  '];
  patch(g, x, y, (right ? flip(rows) : rows).map(r => r.replace(/3/g, c)));
}
function sweat(g, x, y) { patch(g, x, y, [' 3 ', ' 3 ', '303', '303', ' 3 ']); }

// ---------- Blechdose ----------
// Zylinder leicht von oben gesehen: Deckelellipse um (cx, y0), Bodenellipse um (cx, y1), halbe Breite rx, Ellipsenhöhe ry.
// top(v, u, n) färbt den Deckel, side(v, u, n) den Mantel: v = Zeile unter der jeweiligen Oberkante, u = -1..1 quer, n = Zeilenzahl
function canShape(t, o) {
  const x0 = Math.ceil(o.cx - o.rx), x1 = Math.floor(o.cx + o.rx);
  for (let x = x0; x <= x1; x++) {
    const u = (x - o.cx) / o.rx, off = o.ry * Math.sqrt(Math.max(0, 1 - u * u));
    const ya = Math.round(o.y0 - off), yb = Math.round(o.y0 + off), yc = Math.round(o.y1 + off);
    for (let y = ya; y <= yc; y++) {
      let c;
      if (y < yb) c = o.top ? o.top(y - ya, u, yb - ya) : '1';
      else if (y === yb) c = o.rim || '2';
      else c = o.side(y - yb, u, yc - yb);
      put(t, x, y, c);
    }
  }
}
// Blechglanz: heller Streifen links, Schatten rechts
const metal = u => (u > -0.76 && u < -0.5) ? '0' : u > 0.7 ? '2' : '1';
const paper = u => u > 0.7 ? '1' : '0';
// stehende Aufreisslasche (wie ein Haarbüschel): Ring mit durchsichtigem Loch, Hals zur Niete
const TAB = [
  '   333333 ',
  '  30000013',
  ' 300333013',
  ' 303...303',
  ' 303...313',
  ' 300333113',
  '  3000113 ',
  '  301113  ',
  '  30113   '
];

// =====================================================================
//  1 DÖSLI – verbeulte Blechdose (Stahl)
// =====================================================================
const doesliSide = (v, u, n) => v === 2 || v === n - 1 ? '2' : (v >= 4 && v <= n - 3) ? paper(u) : (v === n && u > 0.2) ? '2' : metal(u);
const doesliTop = (v, u, n) => (v === 0 || v === n - 1 || Math.abs(u) > 0.8) ? '0' : '1';
F('doesli', (g, k) => {
  // Stummelfüsse und Ärmchen
  L(g, t => ell(t, 14.4, 36.3, 3.4, 1.7, '1'), { sh: 1, hl: 1 }); L(g, t => ell(t, 24.6, 36.3, 3.4, 1.7, '1'), { sh: 1, hl: 1 });
  L(g, t => stroke(t, [[10.5, 28], [7, 25]], 1.5, 1.8, '1'), { sh: 1, hl: 1 });
  L(g, t => stroke(t, [[28.5, 30], [32, 31.8]], 1.5, 1.8, '1'), { sh: 1, hl: 1 });
  // Dose mit Beule
  L(g, t => {
    canShape(t, { cx: 19.5, rx: 9.5, ry: 2.6, y0: 17, y1: 32, rim: '3', top: doesliTop, side: doesliSide });
    poly(t, [[30.5, 20.4], [26.8, 23.4], [30.5, 27]], '.');
  }, { noShade: true });
  pline(g, [[26, 23], [24, 22]], '3'); mark(g, 26, 24, 24, 26, '2'); fleck(g, [[25, 24], [26, 25], [27, 26]], '0');
  // Niete und Lasche
  patch(g, 16, 8, TAB);
  // Gesicht auf dem Etikett
  if (k === 'n') {
    patch(g, 12, 24, [' 333 ', '30033', '30033', '33333', '33333', ' 333 ']);
    patch(g, 19, 26, ['33333', '30033', '33333', ' 333 ']);                                // halb gesenktes Lid: frecher Blick
  } else if (k === 'b') { lid(g, 12, 26, 5, '3'); lid(g, 19, 26, 5, '3'); }
  else { squint(g, 12, 24, false, '3', true); squint(g, 20, 24, true, '3', true); }
  if (k === 'h') { patch(g, 16, 30, [' 33 ', '3223', '3223', ' 33 ']); sweat(g, 33, 11); }
  else patch(g, 14, 30, ['3    3', ' 3333 ', '  313 ', '   3  ']);                         // Grinsen mit Zungenspitze
});

S('mon_doesli_back', 28, 28, g => {
  L(g, t => ell(t, 9.4, 25.8, 2.9, 1.5, '1'), { sh: 1, hl: 1 }); L(g, t => ell(t, 17.6, 25.8, 2.9, 1.5, '1'), { sh: 1, hl: 1 });
  L(g, t => stroke(t, [[5.5, 20], [2.6, 21.6]], 1.3, 1.6, '1'), { sh: 1, hl: 1 });
  L(g, t => stroke(t, [[21.5, 18], [24.6, 15.6]], 1.3, 1.6, '1'), { sh: 1, hl: 1 });
  L(g, t => {
    canShape(t, { cx: 13.5, rx: 8.5, ry: 2.4, y0: 10, y1: 22, rim: '3', top: doesliTop, side: doesliSide });
    poly(t, [[3.5, 12.6], [7, 15.2], [3.5, 18.4]], '.');
  }, { noShade: true });
  pline(g, [[8, 15], [9, 14]], '3'); mark(g, 8, 16, 9, 18, '2'); fleck(g, [[7, 17], [8, 17]], '1');
  patch(g, 8, 2, flip(TAB));
  // Strichcode auf der Etikettrückseite
  for (const [x, h] of [[11, 4], [13, 4], [14, 4], [16, 4], [18, 4], [19, 4]]) for (let i = 0; i < h; i++) put(g, x, 17 + i, '3');
  fleck(g, [[11, 22], [13, 22], [15, 22], [16, 22], [18, 22]], '2');
});

A('mon_doesli_icon', [
  '.......3333.....',
  '......30..03....',
  '......30..03....',
  '.......3003.....',
  '..333333013333..',
  '.30000000000013.',
  '.32222222222223.',
  '.30111111111123.',
  '.30000000000013.',
  '.30330000330013.',
  '.30330000330013.',
  '.30003003000013.',
  '.30000330000013.',
  '.32222222222223.',
  '.31111111111223.',
  '..333333333333..'
]);

// =====================================================================
//  2 BLECHOR – Dosenritter mit Deckelschild und Dosenöffner-Schwert (Stahl/Kampf), Entwicklung von Dösli
// =====================================================================
// Dosendeckel als Rundschild: Mittelpunkt (cx, cy), Radius r
function lidShield(g, cx, cy, r) {
  L(g, t => {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
      const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy); if (d > r) continue;
      const lit = dx + dy < 0;                                                             // Licht von links oben
      let c;
      if (d > r - 1.3) c = lit ? '0' : '1';                                                // Bördelrand
      else if (d > r - 2.3) c = '2';                                                       // Rille
      else if (d > r * 0.34) c = (dx + dy > r * 0.55) ? '1' : '0';                          // Deckelfläche
      else if (d > r * 0.34 - 1) c = '2';                                                  // Prägering
      else c = lit ? '0' : '1';
      put(t, x, y, c);
    }
  }, { noShade: true });
}
// Helm: offene Gesichtsöffnung im Mantel (folgt der Rundung -> entschlossener Brauenbogen)
const helmSide = (v, u, n) => {
  if (v >= 2 && u > -0.76 && u < 0.66) return v === 2 ? '3' : '0';
  if (v >= 2 && u > -0.86 && u < 0.78) return '3';
  return v === n ? (u > 0.2 ? '2' : '1') : metal(u);
};
const torsoSide = (v, u, n) => v === 2 || v === n - 1 ? '2' : (v >= 3 && v <= n - 2) ? paper(u) : (v === n && u > 0.2) ? '2' : metal(u);
// Dosenöffner-Klinge: Schaft mit Schneidhaken (wie die Dosenöffner-Klinge eines Taschenmessers)
const OPENER = [
  '     333  ',
  '    30003 ',
  '   3000013',
  '  30000013',
  '  30000113',
  '  30001113',
  '  30013113',
  '  3013.313',
  '  3013  3 ',
  '  3013    ',
  '  3013    ',
  '  3013    ',
  ' 30013    ',
  ' 3013     ',
  ' 3013     ',
  ' 3013     ',
  ' 3013     ',
  '30013     ',
  '3013      ',
  '3013      ',
  '3333      '
];
const legSide = (v, u, n) => v === 2 ? '2' : u < -0.3 ? '0' : u > 0.5 ? '2' : '1';
F('blechor', (g, k) => {
  // Dosenöffner als Schwert: Klinge mit Schneidhaken, dunkler Griff
  patch(g, 30, 0, OPENER);
  L(g, t => stroke(t, [[31, 28.4], [31.6, 20.6]], 1, 1, '2'), { noShade: true });
  // Beine (kleine Dosen) und Füsse
  L(g, t => { canShape(t, { cx: 15, rx: 2.5, ry: 0, y0: 30, y1: 34, side: legSide }); canShape(t, { cx: 24, rx: 2.5, ry: 0, y0: 30, y1: 34, side: legSide }); }, { noShade: true });
  L(g, t => ell(t, 14.2, 36.6, 3.9, 1.7, '1'), { sh: 1, hl: 1 }); L(g, t => ell(t, 24.6, 36.6, 3.9, 1.7, '1'), { sh: 1, hl: 1 });
  // Rumpfdose mit Etikett
  L(g, t => canShape(t, { cx: 19.5, rx: 7, ry: 2, y0: 20, y1: 28, side: torsoSide }), { noShade: true });
  // Schwertarm: Schulterkappe, Arm, Faust
  L(g, t => stroke(t, [[27.5, 25], [30.6, 24.6]], 1.4, 1.4, '1'), { sh: 1, hl: 1 });
  L(g, t => ell(t, 27.8, 23.4, 2.8, 2.2, '1'), { sh: 1, hl: 1 });
  L(g, t => ell(t, 31.6, 24.2, 2.4, 2.3, '1'), { sh: 1, hl: 1 });
  // Helmdose mit Gesichtsöffnung
  L(g, t => canShape(t, { cx: 19.5, rx: 9, ry: 2.4, y0: 9, y1: 19, rim: '3', top: doesliTop, side: helmSide }), { noShade: true });
  // Lasche als Helmbusch
  patch(g, 15, 0, TAB);
  // Gesicht
  if (k === 'n') {
    patch(g, 14, 15, ['333  ', '30033', '30033', '33333', ' 333 ']);                         // Lider fallen zur Mitte ab: entschlossen
    patch(g, 20, 15, ['  333', '30033', '30033', '33333', ' 333 ']);
  } else if (k === 'b') { lid(g, 14, 17, 5, '3'); lid(g, 20, 17, 5, '3'); }
  else { squint(g, 14, 15, false, '3', true); squint(g, 21, 15, true, '3', true); }
  if (k === 'h') { patch(g, 17, 19, ['3333', '3223', '3333']); sweat(g, 5, 7); }
  else patch(g, 17, 20, ['3  3', ' 33 ']);
  // Deckelschild
  lidShield(g, 7.5, 26, 6.5);
});

const OPENER_B = [   // Rückansicht: Haken zeigt nach links
  '  333   ',
  ' 30003  ',
  '3000013 ',
  '30000013',
  '30000113',
  '30011113',
  '30130013',
  '303.3013',
  ' 3  3013',
  '    3013',
  '    3013',
  '    3013',
  '    3013',
  '    3333'
];
const helmBack = (v, u, n) => (v === 2 || v === n - 1) ? '2' : v === n ? (u > 0.2 ? '2' : '1') : metal(u);
S('mon_blechor_back', 28, 28, g => {
  patch(g, 0, 0, OPENER_B);
  L(g, t => stroke(t, [[5.5, 20.4], [5.5, 14.6]], 1, 1, '2'), { noShade: true });
  // Schild (Innenseite) schaut rechts hervor
  L(g, t => { ell(t, 22.8, 19.6, 3.6, 4.2, '0'); ell(t, 21.6, 19.6, 3.4, 3.2, '1'); }, { noShade: true });
  // Beine
  L(g, t => { canShape(t, { cx: 12, rx: 2, ry: 0, y0: 24, y1: 27, side: legSide }); canShape(t, { cx: 18, rx: 2, ry: 0, y0: 24, y1: 27, side: legSide }); }, { noShade: true });
  // Rumpfdose mit Strichcode
  L(g, t => canShape(t, { cx: 15, rx: 6, ry: 1.6, y0: 16, y1: 23, side: torsoSide }), { noShade: true });
  for (const x of [12, 14, 15, 17, 18]) for (let y = 21; y <= 23; y++) put(g, x, y, '3');
  // Schwertarm
  L(g, t => stroke(t, [[9.4, 19.4], [6.6, 18.2]], 1.2, 1.2, '1'), { sh: 1, hl: 1 });
  L(g, t => ell(t, 9.4, 18.4, 2.2, 1.8, '1'), { sh: 1, hl: 1 });
  L(g, t => ell(t, 5.6, 17.4, 2, 2, '1'), { sh: 1, hl: 1 });
  // Helmdose von hinten
  L(g, t => canShape(t, { cx: 15, rx: 7, ry: 2, y0: 9, y1: 15, rim: '3', top: doesliTop, side: helmBack }), { noShade: true });
  patch(g, 10, 0, flip(TAB));
});

A('mon_blechor_icon', [
  '.....3333....33.',
  '....30..03..3003',
  '.....3003...3013',
  '..3333003333.303',
  '.30000110003.303',
  '.33333333333.303',
  '.30000000013.303',
  '.30330033013.303',
  '.30330033013.303',
  '.300000000133333',
  '.333333333330013',
  '3000030000133333',
  '302203111113.33.',
  '302203000013....',
  '300003333333....',
  '.3333.323323....'
]);

// =====================================================================
//  3 STACHLI – Heckenigel mit Blattstacheln (Pflanze)
// =====================================================================
// Blattspitzen rund um eine Kuppel: Winkel a0..a1 in Grad (0 = rechts, 90 = oben), n Blätter der Länge len
function leafRim(t, cx, cy, rx, ry, a0, a1, n, len, c, sw) {
  for (let i = 0; i < n; i++) {
    const a = (a0 + (a1 - a0) * i / (n - 1)) * Math.PI / 180, ca = Math.cos(a), sa = -Math.sin(a), w = 2.4;
    const px = cx + rx * ca, py = cy + ry * sa, tx = px + ca * len + (sw === undefined ? 0.9 : sw), ty = py + sa * len - 0.5;
    poly(t, [[px - sa * w, py + ca * w], [tx, ty], [px + sa * w, py - ca * w], [px - ca * 2, py - sa * 2]], c);
  }
}
// Heckenlaub: versetzte kleine Blätter (heller Strich, dunkle Unterkante), nach aussen geneigt
function leafTex(g, x0, y0, x1, y1, cx) {
  for (let y = y0, r = 0; y <= y1; y += 3, r++) for (let x = x0 + (r & 1) * 3, c = 0; x <= x1; x += 6, c++) {
    const d = cx === 'mix' ? (((r >> 1) + c) & 1 ? 1 : -1) : x < cx ? -1 : 1;
    for (const [dx, dy, c] of [[0, 0, '0'], [d, -1, '0'], [d, 0, '2'], [0, 1, '2']]) {
      const k = at(g, x + dx, y + dy);
      if (k === '1') put(g, x + dx, y + dy, c); else if (k === '0' && c === '2') put(g, x + dx, y + dy, '1'); else if (k === '2' && c === '0') put(g, x + dx, y + dy, '1');
    }
  }
}
const FLOWER = [' 33 33 ', '3003003', '3000003', ' 30203 ', '3000003', '3003003', ' 33 33 '];
F('stachli', (g, k) => {
  // Füsschen
  L(g, t => ell(t, 30, 35.2, 3, 1.6, '0'), { sh: 1, hl: 0 });
  // Heckenkuppel mit Blattspitzen
  L(g, t => { ell(t, 22.5, 22, 12.6, 11.6, '1'); leafRim(t, 22.5, 22, 12, 11, -42, 172, 10, 3.6, '1'); }, { sh: 1, hl: 2 });
  leafTex(g, 10, 11, 36, 33, 22);
  // Ohr, Gesicht und Bauch
  L(g, t => ell(t, 20.4, 20.6, 2.2, 2.4, '0'), { sh: 1, hl: 0 }); put(g, 20, 20, '1'); put(g, 21, 20, '1');
  L(g, t => { ell(t, 15.5, 28, 8.8, 7.2, '0'); poly(t, [[9.5, 24.5], [3.6, 28], [3.6, 29.6], [9.5, 33]], '0'); }, { sh: 1, hl: 0 });
  L(g, t => ell(t, 11.6, 36, 2.9, 1.5, '0'), { sh: 1, hl: 0 }); L(g, t => ell(t, 21.4, 36, 2.9, 1.5, '0'), { sh: 1, hl: 0 });
  patch(g, 2, 27, [' 33', '333', '333', ' 3 ']);                                           // Nase
  // Blüte auf einem Stachel
  patch(g, 27, 5, FLOWER);
  // Gesicht
  if (k === 'n') {
    patch(g, 10, 23, [' 33 ', '3003', '3003', '3333', '3333', ' 33 ']);
    patch(g, 16, 23, [' 333 ', '30033', '30033', '33333', '33333', ' 333 ']);
  } else if (k === 'b') { lid(g, 10, 25, 4, '3'); lid(g, 16, 25, 5, '3'); }
  else { squint(g, 10, 23, false, '3', true); squint(g, 17, 23, true, '3', true); }
  if (k === 'h') { patch(g, 9, 30, [' 33 ', '3223', '3223', ' 33 ']); sweat(g, 35, 5); }
  else patch(g, 7, 31, ['3    3', ' 3333 ']);
  fleck(g, [[14, 30], [15, 30], [21, 30], [22, 30]], '1');                                 // Bäckchen
});

S('mon_stachli_back', 28, 28, g => {
  L(g, t => ell(t, 8.6, 25.6, 2.6, 1.4, '0'), { sh: 1, hl: 0 }); L(g, t => ell(t, 17.6, 25.6, 2.6, 1.4, '0'), { sh: 1, hl: 0 });
  // Wange und Schnauzenspitze schauen rechts hervor
  L(g, t => { ell(t, 21.4, 17.4, 3.6, 3.6, '0'); poly(t, [[23, 14.6], [26.8, 16.4], [26.8, 17.8], [23, 20.6]], '0'); }, { sh: 1, hl: 0 });
  patch(g, 26, 16, ['33', '33']);
  // Heckenkuppel
  L(g, t => { ell(t, 12.6, 14, 9.4, 9.6, '1'); leafRim(t, 12.6, 14, 9, 9.2, 24, 214, 10, 2.8, '1', -0.6); }, { sh: 1, hl: 2 });
  leafTex(g, 3, 5, 23, 23, 'mix');
  L(g, t => ell(t, 20.6, 11.6, 1.8, 1.8, '0'), { sh: 1, hl: 0 });                             // Ohr
  patch(g, 6, 0, FLOWER);
});

A('mon_stachli_icon', [
  '..........33.33.',
  '.....3.3.3003003',
  '....31313.30203.',
  '...3111113003003',
  '..3101101133133.',
  '.311011011011113',
  '.310110110110123',
  '..33333331101123',
  '.300000031011013',
  '3003003003101123',
  '3303003003111223',
  '.303300000312223',
  '..30000110032233',
  '...333333333333.',
  '....3223..3223..',
  '.....33....33...'
]);

// ---------- Selbstprüfung ----------
function selfcheck() {
  for (const k in sprites) {
    const s = sprites[k];
    if (s.px.length !== s.h) throw new Error(k + ': ' + s.px.length + ' Zeilen statt ' + s.h);
    s.px.forEach((r, i) => { if (r.length !== s.w) throw new Error(k + ': Zeile ' + i + ' hat ' + r.length + ' statt ' + s.w + ' Zeichen'); if (/[^.0123]/.test(r)) throw new Error(k + ': ungültiges Zeichen in Zeile ' + i); });
  }
}
const IDS = ['doesli', 'blechor', 'stachli'];
for (const id of IDS) for (const [suf, w] of [['front', 40], ['front_blink', 40], ['front_hurt', 40], ['back', 28], ['icon', 16]]) {
  const s = sprites['mon_' + id + '_' + suf]; if (!s) throw new Error('fehlt: mon_' + id + '_' + suf); if (s.w !== w || s.h !== w) throw new Error('mon_' + id + '_' + suf + ': ' + s.w + 'x' + s.h + ' statt ' + w + 'x' + w);
}
selfcheck();

module.exports = { sprites };
