// Monster pixel art, batch 4a for Animora: the new element "Schere" (scissors/pincers) and friends –
// schnippi/schnappox, kneifel/zangar, pudelox, heckli/trimmor, wuschel/zottelux, summsi/brummbar.
// Same format and painter as art_mon.js. Exports { sprites: { key: {w,h,px:[rows]} } } – '.' transparent, '0' lightest .. '3' darkest.
// Every front sprite is drawn by one function of kind – 'n' (normal), 'b' (blink) or 'h' (hurt) – via trio(id, kind => g => ...).
'use strict';
const { G, L, ell, poly, stroke, bez, line, mark, patch, rect, put, at } = require('./art_mon.js')._tools;
const sprites = {};
function S(key, w, h, draw) { const g = G(w, h); draw(g); sprites[key] = { w, h, px: g.map(r => r.join('')) }; }
function A(key, rows) { const w = rows[0].length; rows.forEach((r, i) => { if (r.length !== w) throw new Error(key + ' Zeile ' + i + ': ' + r.length + ' statt ' + w); }); sprites[key] = { w, h: rows.length, px: rows.slice() }; }
function trio(id, front) { S('mon_' + id + '_front', 40, 40, front('n')); S('mon_' + id + '_front_blink', 40, 40, front('b')); S('mon_' + id + '_front_hurt', 40, 40, front('h')); }
function mcurve(g, pts, c) { for (let i = 1; i < pts.length; i++) mark(g, pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c); }
function fleck(g, pts, c) { pts.forEach(p => { const k = at(g, p[0], p[1]); if (k !== '.' && k !== '3') put(g, p[0], p[1], c); }); }
function dots(g, pts, c) { pts.forEach(p => put(g, p[0], p[1], c)); }
// closed eye: calm lid line in a box of w x h at (x, y)
function lid(g, x, y, w, h) { const m = y + Math.floor(h / 2); put(g, x, m, '3'); put(g, x + w - 1, m, '3'); for (let i = 1; i < w - 1; i++) put(g, x + i, m + 1, '3'); }
// squeezed eye: '>' (dir 1) or '<' (dir -1) in a box of w x h at (x, y)
function squeeze(g, x, y, w, h, dir) {
  const m = y + Math.floor((h - 1) / 2), x0 = dir > 0 ? x : x + w - 1, x1 = dir > 0 ? x + w - 1 : x;
  line(g, x0, y, x1, m, '3'); line(g, x0, y + h - 1, x1, m, '3');
}
const DROP = [' 3 ', '303', '303', ' 3 '];
const EYE_BIG = [' 333 ', '30033', '30033', '33333', '33333', ' 333 '];

// =====================================================================
//  1 SCHNIPPI (Schere) – a tiny living pair of scissors: the finger rings are its eyes, the blades its legs
// =====================================================================
trio('schnippi', kind => g => {
  // blades = legs, crossing at the rivet
  L(g, t => poly(t, [[19, 29.5], [25, 26.5], [31.5, 37], [30.5, 38.6], [29, 38]], '0'), { sh: 1, hl: 0 });
  L(g, t => poly(t, [[14, 26.5], [20.5, 29.5], [10.5, 38], [9, 38.6], [8, 37]], '0'), { sh: 1, hl: 0 });
  mark(g, 14, 32, 11, 36, '1'); mark(g, 25, 32, 28, 36, '1');                        // bevel of the cutting edge
  // little body around the rivet
  L(g, t => ell(t, 19.5, 27.5, 6, 5.6, '1'), { sh: 1 });
  // rings
  for (const cx of [13.5, 25.5]) {
    L(g, t => ell(t, cx, 15.5, 6.3, 6.3, '2'), { sh: 1, hl: 1 });
    L(g, t => ell(t, cx, 15.5, 3.4, 3.4, kind === 'b' ? '1' : '0'), { noShade: true });
  }
  fleck(g, [[10, 12], [11, 11], [12, 10], [22, 12], [23, 11], [24, 10]], '0');           // gloss on the handles
  // face: cheeky sideways glance
  if (kind === 'n') { for (const x of [11, 23]) patch(g, x, 14, [' 33 ', '3033', '3333', ' 33 ']); }
  else if (kind === 'b') { lid(g, 11, 14, 6, 3); lid(g, 23, 14, 6, 3); }
  else { squeeze(g, 11, 13, 5, 5, 1); squeeze(g, 24, 13, 5, 5, -1); }
  if (kind === 'h') { patch(g, 17, 23, [' 3333 ', '322223', '322223', ' 3333 ']); patch(g, 33, 6, DROP); }
  else { patch(g, 16, 23, ['3      3', '33333333', ' 300003 ', '  3333  ']); }
  // rivet
  patch(g, 18, 28, [' 33 ', '3003', '3013', ' 33 ']);
});

S('mon_schnippi_back', 28, 28, g => {
  const m = p => [27 - p[0], p[1]];
  const blade = [[9, 15.5], [14.5, 18.5], [5.5, 27.5], [4, 27.9], [3.2, 27]];
  L(g, t => poly(t, blade.map(m), '0'), { sh: 1, hl: 0 });
  L(g, t => poly(t, blade, '0'), { sh: 1, hl: 0 });
  mark(g, 10, 20, 6, 25, '1'); mark(g, 17, 20, 21, 25, '1');
  L(g, t => ell(t, 13.5, 16.5, 5, 4.6, '1'), { sh: 1 });
  for (const cx of [7.5, 19.5]) {
    L(g, t => ell(t, cx, 6.5, 6, 6, '2'), { sh: 1, hl: 1 });
    L(g, t => ell(t, cx, 6.5, 3, 3, '1'), { noShade: true });
  }
  dots(g, [[3, 3], [4, 2], [15, 3], [16, 2]], '0');
  dots(g, [[6, 5], [7, 4], [18, 5], [19, 4]], '0');                                   // light falling through the rings
  patch(g, 12, 15, [' 33 ', '3003', '3013', ' 33 ']);
});

A('mon_schnippi_icon', [
  '..3333....3333..',
  '.322223..322223.',
  '3233002332330023',
  '3233002332330023',
  '3200002332000023',
  '.322223..322223.',
  '..333333333333..',
  '.....311113.....',
  '....31300313....',
  '....31133113....',
  '...3013333103...',
  '...3003..3003...',
  '..3003....3003..',
  '..303......303..',
  '.303........303.',
  '.33..........33.'
]);

// =====================================================================
//  2 SCHNAPPOX (Schere/Stahl) – evolution of schnippi: tailor's shears warrior, blades spread like arms, rivet as belt buckle
// =====================================================================
trio('schnappox', kind => g => {
  const m = p => [39 - p[0], p[1]];
  // blade legs
  const leg = [[13, 27], [20.5, 29], [12, 38], [9.5, 38.7], [7.5, 37.2]];
  for (const f of [m, p => p]) L(g, t => poly(t, leg.map(f), '1'), { sh: 1, hl: 1 });
  mark(g, 16, 30, 11, 37, '0'); mark(g, 26, 30, 30, 36, '0');
  // blade arms, spread wide: broad tailor's blades
  const arm = [[14, 14], [12, 24.5], [6, 19.5], [2, 13.5], [0.3, 6], [4.5, 8], [9.5, 11.5]];
  for (const f of [m, p => p]) L(g, t => poly(t, arm.map(f), '1'), { sh: 1, hl: 1 });
  mark(g, 10, 20, 3, 11, '2'); mark(g, 10, 19, 3, 10, '0');                          // ground cutting edge (left)
  mark(g, 29, 20, 36, 11, '2'); mark(g, 30, 20, 37, 11, '0');
  // torso
  L(g, t => poly(t, [[11.5, 14.5], [27.5, 14.5], [27, 22], [24.5, 29.5], [14.5, 29.5], [12, 22]], '1'), { sh: 2 });
  // shoulder plates
  L(g, t => ell(t, 11.5, 17.5, 3, 3.2, '2'), { sh: 1, hl: 1 }); L(g, t => ell(t, 27.5, 17.5, 3, 3.2, '2'), { sh: 1, hl: 1 });
  // belt with rivet buckle
  L(g, t => rect(t, 14, 24, 25, 26, '2'), { noShade: true });
  patch(g, 17, 23, [' 3333 ', '300003', '303303', '300013', ' 3333 ']);
  // rings = head
  for (const cx of [14.5, 24.5]) {
    L(g, t => ell(t, cx, 7.5, 5.8, 5.8, '2'), { sh: 1, hl: 1 });
    L(g, t => ell(t, cx, 7.5, 3, 3, kind === 'b' ? '1' : '0'), { noShade: true });
  }
  dots(g, [[11, 3], [10, 4], [21, 3], [22, 3]], '0');
  if (kind === 'n') {
    patch(g, 12, 4, ['3333  ', '333333', ' 03333', ' 0033 ']); patch(g, 22, 4, ['  3333', '333333', '33330 ', ' 3300 ']);
  } else if (kind === 'b') { lid(g, 12, 6, 6, 3); lid(g, 22, 6, 6, 3); }
  else { squeeze(g, 12, 5, 5, 5, 1); squeeze(g, 23, 5, 5, 5, -1); }
  if (kind === 'h') { patch(g, 17, 16, [' 3333 ', '322223', '322223', ' 3333 ']); patch(g, 33, 0, DROP); }
  else patch(g, 15, 17, ['  333333  ', ' 3      3 ', '3        3']);
});

S('mon_schnappox_back', 28, 28, g => {
  const m = p => [27 - p[0], p[1]];
  const leg = [[8, 22], [14.5, 24], [9, 28.5], [4.5, 28.5]];
  for (const f of [m, p => p]) L(g, t => poly(t, leg.map(f), '1'), { sh: 1, hl: 1 });
  // blade arms spread wide
  const arm = [[9, 13], [7, 22], [3, 18], [0.6, 12], [0.2, 5], [2.8, 7], [6.5, 10.5]];
  for (const f of [m, p => p]) L(g, t => poly(t, arm.map(f), '0'), { sh: 1, hl: 0 });
  mark(g, 6, 19, 1, 9, '1'); mark(g, 21, 19, 26, 9, '1');
  // back plate with spine ridge, belt and rivet
  L(g, t => poly(t, [[7, 13], [20, 13], [19.5, 19], [18, 25.5], [9, 25.5], [7.5, 19]], '1'), { sh: 2 });
  mark(g, 13, 15, 13, 20, '2'); mark(g, 14, 15, 14, 20, '0');
  L(g, t => rect(t, 9, 21, 18, 22, '2'), { noShade: true });
  patch(g, 12, 20, ['3333', '3003', '3013', '3333']);
  // rings from behind
  for (const cx of [8.5, 18.5]) {
    L(g, t => ell(t, cx, 7, 5.6, 5.6, '2'), { sh: 1, hl: 1 });
    L(g, t => ell(t, cx, 7, 2.6, 2.6, '1'), { noShade: true });
  }
  fleck(g, [[5, 4], [6, 3], [15, 4], [16, 3], [7, 6], [8, 5], [17, 6], [18, 5]], '0');
});

A('mon_schnappox_icon', [
  '...3333..3333...',
  '..322223322223..',
  '..323333333323..',
  '..320033330023..',
  '3.320303303023.3',
  '33.3222332223.33',
  '303.33333333.303',
  '3103111111113013',
  '.31033333333013.',
  '..333100001333..',
  '...3133003313...',
  '...3211111123...',
  '..301333333103..',
  '..3013....3103..',
  '.3013......3103.',
  '.333........333.'
]);

// =====================================================================
//  3 KNEIFEL (Käfer/Schere) – small earwig, pincer at the tail end, curious eyes
// =====================================================================
trio('kneifel', kind => g => {
  // tail arching over the back, banded segments
  L(g, t => stroke(t, bez([22, 30], [38, 33], [33.5, 22], 16), 4.6, 2.6, '1', { band: { c: '2', every: 4.2, w: 1.1 } }), { sh: 1, hl: 1 });
  // pincer at the tail end, opening to the left
  L(g, t => { stroke(t, bez([33, 21], [32, 11], [22.5, 10.5], 12), 1.8, 0.7, '2'); stroke(t, bez([31.5, 23], [26, 21.5], [22.5, 16], 12), 1.8, 0.7, '2'); }, { hl: 1, sh: 0 });
  // legs
  L(g, t => { stroke(t, [[17, 32], [15, 36.5], [12.5, 37.5]], 1.3, 1, '2'); stroke(t, [[22, 33], [22, 37], [20, 37.8]], 1.3, 1, '2'); stroke(t, [[27, 33], [28.5, 36.5], [27, 37.8]], 1.3, 1, '2'); }, { noShade: true });
  // thorax
  L(g, t => ell(t, 20, 29, 6.5, 5.6, '1'), { sh: 2 });
  mcurve(g, [[22, 24], [24, 28], [23, 33]], '2');
  // antennae
  L(g, t => { stroke(t, bez([9, 19], [5, 12], [1.5, 13], 10), 0.7, 0.6, '2'); stroke(t, bez([14, 18], [13.5, 13], [17.5, 12], 10), 0.7, 0.6, '2'); }, { noShade: true, ol: true });
  // head
  L(g, t => { ell(t, 12, 25.5, 8.2, 7.4, '1'); ell(t, 10.5, 29.5, 5, 2.6, '0'); }, { sh: 1 });
  // face
  if (kind === 'n') { patch(g, 5, 21, [' 333 ', '30033', '30033', '33333', '33333', ' 333 ']); patch(g, 13, 21, [' 333 ', '30033', '30033', '33333', '33333', ' 333 ']); }
  else if (kind === 'b') { lid(g, 5, 22, 5, 4); lid(g, 13, 22, 5, 4); }
  else { squeeze(g, 6, 21, 4, 5, 1); squeeze(g, 13, 21, 4, 5, -1); }
  if (kind === 'h') { patch(g, 9, 28, [' 333 ', '32223', ' 333 ']); patch(g, 0, 17, DROP); }
  else patch(g, 9, 29, ['3   3', ' 333 ']);
});

S('mon_kneifel_back', 28, 28, g => {
  // antennae and head (far side, looking up right)
  L(g, t => { stroke(t, bez([21, 9], [22, 3], [26.5, 2.5], 10), 0.6, 0.5, '2'); stroke(t, bez([16, 9], [15, 4], [11.5, 2.5], 10), 0.6, 0.5, '2'); }, { noShade: true });
  L(g, t => ell(t, 19, 12.5, 5.6, 5, '1'), { sh: 1 });
  patch(g, 22, 10, ['33', '03']);
  // legs
  L(g, t => { stroke(t, [[20, 23], [24, 25], [25, 28]], 1.1, 0.9, '2'); stroke(t, [[9, 25], [7, 28]], 1.1, 0.9, '2'); stroke(t, [[22, 19], [26, 20], [27, 23]], 1.1, 0.9, '2'); }, { noShade: true });
  // body with segment lines
  L(g, t => ell(t, 15, 20.5, 8, 6.6, '1'), { sh: 2 });
  mcurve(g, bez([9, 17], [15, 14], [21, 17], 8), '2'); mcurve(g, bez([7, 21], [15, 18], [23, 21], 8), '2'); mcurve(g, bez([8, 25], [15, 22], [22, 25], 8), '2');
  // tail and pincer in front
  L(g, t => stroke(t, bez([11, 24], [0, 27], [3.5, 13], 14), 3.6, 2.2, '1', { band: { c: '2', every: 3.6, w: 1 } }), { sh: 1, hl: 1 });
  L(g, t => { stroke(t, bez([3, 12], [2.5, 4], [10, 2], 12), 1.6, 0.6, '2'); stroke(t, bez([5, 13.5], [9.5, 12], [12, 6.5], 12), 1.6, 0.6, '2'); }, { hl: 1, sh: 0 });
});

A('mon_kneifel_icon', [
  '..........3...3.',
  '.3...3....32.23.',
  '..3...3...32223.',
  '..3..3.....323..',
  '...333333..323..',
  '..31111113.323..',
  '.3111111113323..',
  '.303311033323...',
  '.333311333323...',
  '.333311333323...',
  '.31111111133....',
  '.3100000013.....',
  '..30033003......',
  '...333333.......',
  '..3..3..3.......',
  '................'
]);

// =====================================================================
//  4 ZANGAR (Käfer/Schere) – evolution of kneifel: armoured stag beetle with huge serrated mandibles
// =====================================================================
trio('zangar', kind => g => {
  // small tail pincer (the earwig's heritage)
  L(g, t => { stroke(t, bez([36, 23], [39.5, 16], [35.5, 11], 10), 1.7, 0.7, '2'); stroke(t, bez([33.5, 21], [30.5, 16], [33.5, 11.5], 10), 1.7, 0.7, '2'); }, { hl: 1, sh: 0 });
  // legs: far side dark, near side jointed with claws
  L(g, t => { stroke(t, [[16, 31], [12.5, 34.5], [11.5, 38.2]], 2, 1.2, '2'); stroke(t, [[24.5, 32], [22.5, 35], [23.5, 38.2]], 2, 1.2, '2'); stroke(t, [[32, 30.5], [36, 33.5], [36, 38.2]], 2, 1.2, '2'); }, { hl: 1, sh: 0 });
  // wing covers
  L(g, t => ell(t, 27, 24.5, 10.6, 8.8, '2'), { sh: 2, hl: 2 });
  mcurve(g, bez([19, 18.5], [30, 14.5], [37, 24], 10), '3');
  mcurve(g, bez([20, 22], [29, 18.5], [35, 26], 10), '1');
  fleck(g, [[21, 19], [22, 18], [24, 17], [25, 17], [28, 22], [29, 22], [30, 23]], '0');
  mcurve(g, bez([20, 30], [28, 32.5], [35, 27], 8), '1');
  // neck shield
  L(g, t => ell(t, 17, 24, 6.6, 7.2, '2'), { sh: 1, hl: 2 });
  fleck(g, [[15, 18], [16, 18], [17, 18], [14, 19]], '0');
  // mandibles: huge, serrated on the inside
  L(g, t => {
    stroke(t, bez([6.5, 23], [-1.5, 14], [5.5, 2.5], 14), 2.9, 1, '2'); stroke(t, bez([15.5, 22.5], [24, 14], [16.5, 2.5], 14), 2.9, 1, '2');
    poly(t, [[4, 14.5], [8.2, 14.5], [4.6, 18]], '2'); poly(t, [[3.6, 8.5], [7.6, 9], [4, 12]], '2');
    poly(t, [[18, 14.5], [13.8, 14.5], [17.4, 18]], '2'); poly(t, [[18.4, 8.5], [14.4, 9], [18, 12]], '2');
  }, { hl: 1, sh: 0 });
  // head
  L(g, t => { ell(t, 11, 28, 7.6, 6.2, '1'); ell(t, 10, 31.5, 4.6, 2.4, '0'); }, { sh: 1 });
  // face: the round eyes of kneifel, now under heavy brows
  if (kind === 'n') { patch(g, 4, 23, ['33   ', ' 3333', '30033', '30333', '33333', ' 333 ']); patch(g, 12, 23, ['   33', '3333 ', '30033', '30333', '33333', ' 333 ']); }
  else if (kind === 'b') { patch(g, 4, 23, ['33   ', ' 3333']); patch(g, 12, 23, ['   33', '3333 ']); lid(g, 4, 25, 5, 3); lid(g, 12, 25, 5, 3); }
  else { squeeze(g, 5, 24, 4, 5, 1); squeeze(g, 12, 24, 4, 5, -1); }
  if (kind === 'h') { patch(g, 8, 30, [' 333 ', '32223', ' 333 ']); patch(g, 24, 4, DROP); }
  else patch(g, 8, 31, [' 333 ', '3   3']);
});

S('mon_zangar_back', 28, 28, g => {
  // legs
  L(g, t => { stroke(t, [[5, 19], [1.5, 21], [0.8, 25]], 1.3, 0.9, '2'); stroke(t, [[23, 18], [26, 20], [27, 24]], 1.3, 0.9, '2'); stroke(t, [[22, 13], [25.5, 13], [27, 16]], 1.2, 0.8, '2'); stroke(t, [[9, 13], [5, 13.5], [3.5, 16.5]], 1.2, 0.8, '2'); }, { noShade: true });
  // mandibles
  L(g, t => {
    stroke(t, bez([12.5, 10], [6.5, 5.5], [11, 0.6], 12), 2.1, 0.8, '2'); stroke(t, bez([20.5, 10], [27, 5.5], [22, 0.6], 12), 2.1, 0.8, '2');
    poly(t, [[10, 5], [13, 5.2], [10.6, 7.6]], '2'); poly(t, [[23, 5], [20, 5.2], [22.4, 7.6]], '2');
  }, { hl: 1, sh: 0 });
  // neck shield and wing covers
  L(g, t => ell(t, 16.5, 12.5, 6.4, 4, '2'), { sh: 1, hl: 2 });
  L(g, t => ell(t, 14, 21, 10.4, 8.4, '2'), { sh: 2, hl: 2 });
  mcurve(g, [[16, 13], [15, 20], [13.5, 27]], '3');
  mcurve(g, bez([8, 16], [6, 21], [8, 27], 8), '1'); mcurve(g, bez([21, 15], [23, 21], [20, 27], 8), '1');
  fleck(g, [[8, 15], [9, 14], [11, 14], [7, 17]], '0');
});

A('mon_zangar_icon', [
  '...33......33...',
  '..3223....3223..',
  '.3223......3223.',
  '.32233....33223.',
  '.3223......3223.',
  '.32233....33223.',
  '..3223....3223..',
  '..332233332233..',
  '..322222222223..',
  '.31333111133313.',
  '.31303111130313.',
  '.31333111133313.',
  '.31111111111113.',
  '..310003300013..',
  '...3333333333...',
  '..33..33..33....'
]);

// =====================================================================
//  5 PUDELOX (Normal/Schere) – proud poodle hairdresser: pompom fur, comb behind the ear, scissors as tail tip
// =====================================================================
// scalloped pompom (drawn into a layer)
function pom(t, cx, cy, rx, ry, c, n) { ell(t, cx, cy, rx, ry, c); n = n || 8; for (let k = 0; k < n; k++) { const a = Math.PI * 2 * k / n + 0.3; ell(t, cx + Math.cos(a) * rx * 0.78, cy + Math.sin(a) * ry * 0.78, Math.max(1.2, rx * 0.42), Math.max(1.2, ry * 0.42), c); } }
trio('pudelox', kind => g => {
  // tail with the scissors tip: blades up, two little rings below the rivet
  L(g, t => stroke(t, [[30, 23], [33, 20], [34, 16]], 1.1, 0.9, '1'), { noShade: true });
  L(g, t => { poly(t, [[33.2, 11], [35.4, 10], [31, 0.6], [29.8, 1.5]], '0'); poly(t, [[32.8, 10], [35, 11], [38.4, 1.5], [37.2, 0.6]], '0'); }, { noShade: true });
  patch(g, 29, 12, [' 33 ', '3  3', '3  3', ' 33 ']); patch(g, 35, 12, [' 33 ', '3  3', '3  3', ' 33 ']);
  patch(g, 32, 10, ['3333', '3033', ' 33 ']);
  // far legs: slim
  L(g, t => { line(t, 27, 27, 27, 36, '2'); line(t, 21, 27, 21, 36, '2'); }, { noShade: true });
  patch(g, 25, 37, ['3333', '3223', '3333']); patch(g, 19, 37, ['3333', '3223', '3333']);
  // body (clipped short)
  L(g, t => ell(t, 24.5, 24.6, 7.2, 4.2, '1'), { sh: 2 });
  // hip pompom and near hind leg
  L(g, t => stroke(t, [[31.5, 27], [32, 33]], 1.4, 1.2, '1'));
  L(g, t => pom(t, 31, 24.8, 3.5, 3.5, '0', 7), { sh: 2, hl: 0 });
  L(g, t => pom(t, 32, 34, 2.5, 2.1, '0', 6), { sh: 1, hl: 0 });
  patch(g, 30, 36, ['33333', '31123', '33333']);
  // near front leg
  L(g, t => stroke(t, [[16, 28], [15.5, 33]], 1.4, 1.2, '1'));
  L(g, t => pom(t, 15.5, 34, 2.5, 2.1, '0', 6), { sh: 1, hl: 0 });
  patch(g, 13, 36, ['33333', '31123', '33333']);
  // neck
  L(g, t => stroke(t, [[15, 18], [16, 22]], 2.4, 2.4, '1'));
  // chest pompom
  L(g, t => pom(t, 17, 24.2, 5.8, 5, '0', 9), { sh: 2, hl: 0 });
  // comb tucked behind the ear
  patch(g, 21, 6, ['333333333', '300000013', '333333333', '3 3 3 3 3', '3 3 3 3 3']);
  // head and muzzle, nose held high
  L(g, t => { ell(t, 13, 14, 6.4, 6, '1'); stroke(t, [[9, 17.2], [3.6, 15.6]], 2.4, 1.8, '1'); }, { sh: 1 });
  patch(g, 0, 13, [' 33', '333', '33 ']);
  // ear pompom and top knot
  L(g, t => pom(t, 20, 15.5, 2.8, 5.4, '0', 8), { sh: 2, hl: 0 });
  L(g, t => pom(t, 15, 4.6, 5.2, 3.3, '0', 9), { sh: 2, hl: 0 });
  // curls
  fleck(g, [[13, 3], [14, 2], [17, 4], [18, 3], [14, 6], [19, 13], [20, 17], [21, 14], [14, 23], [15, 22], [18, 24], [19, 23], [16, 27], [20, 26], [30, 23], [31, 22], [32, 25]], '1');
  // face
  if (kind === 'n') { patch(g, 8, 11, ['33333 ', ' 3003 ', ' 3033 ', '  33  ']); }
  else if (kind === 'b') { patch(g, 8, 12, ['3    3', ' 3333 ']); }
  else { squeeze(g, 9, 11, 4, 5, 1); }
  if (kind === 'h') { patch(g, 3, 16, [' 333 ', '32223', ' 333 ']); patch(g, 4, 6, DROP); }
  else dots(g, [[4, 17], [5, 17], [6, 17], [7, 17], [8, 17], [9, 16]], '3');
});

S('mon_pudelox_back', 28, 28, g => {
  // clipped back and hip pompoms
  L(g, t => ell(t, 17, 24.5, 7, 4.5, '1'), { sh: 2 });
  L(g, t => pom(t, 11.5, 25.5, 3.6, 3.4, '0', 7), { sh: 2, hl: 0 });
  L(g, t => pom(t, 23, 25.5, 3.6, 3.4, '0', 7), { sh: 2, hl: 0 });
  // comb behind the right ear
  patch(g, 22, 6, ['333333', '300013', '333333', '3 3 3 ', '3 3 3 ']);
  // head far away (looking up right), ears, top knot
  L(g, t => ell(t, 18, 11, 4.4, 4, '1'), { sh: 1 });
  L(g, t => pom(t, 12.6, 12.5, 2.3, 4.2, '0', 7), { sh: 1, hl: 0 });
  L(g, t => pom(t, 23.4, 12.5, 2.3, 4.2, '0', 7), { sh: 1, hl: 0 });
  L(g, t => pom(t, 18, 4.6, 4.8, 3.3, '0', 8), { sh: 2, hl: 0 });
  // collar pompom
  L(g, t => pom(t, 18, 19.5, 5.6, 3.5, '0', 8), { sh: 2, hl: 0 });
  fleck(g, [[16, 3], [17, 2], [20, 5], [16, 19], [17, 18], [20, 20], [12, 11], [23, 11], [13, 14], [24, 14]], '1');
  // tail with scissors tip, close to the viewer
  L(g, t => stroke(t, [[11, 23], [7.5, 19.5], [6.5, 15]], 1, 0.8, '1'), { noShade: true });
  L(g, t => { poly(t, [[5.2, 9.5], [7.2, 8.6], [3.2, 0.5], [2, 1.4]], '0'); poly(t, [[5.8, 8.6], [7.8, 9.5], [11, 1.4], [9.8, 0.5]], '0'); }, { noShade: true });
  patch(g, 2, 10, [' 33 ', '3  3', '3  3', ' 33 ']); patch(g, 8, 10, [' 33 ', '3  3', '3  3', ' 33 ']);
  patch(g, 5, 8, ['3333', '3033', ' 33 ']);
});

A('mon_pudelox_icon', [
  '.....333333.....',
  '....30000003....',
  '...3001000003...',
  '...3000001013...',
  '.33333333333333.',
  '3003311111133003',
  '3000311111130003',
  '3010303110330103',
  '3000333113330003',
  '3001311001131003',
  '3011310330131103',
  '.33331000013333.',
  '.....333333.....',
  '....30000003....',
  '...3001000103...',
  '...3333333333...'
]);

// =====================================================================
//  6 HECKLI (Pflanze/Schere) – small round hedge bush, two tiny garden-shear hands, shy smile
// =====================================================================
// leafy blob: ellipse with a scalloped rim
function bush(t, cx, cy, rx, ry, c, n, r) { ell(t, cx, cy, rx, ry, c); for (let k = 0; k < n; k++) { const a = Math.PI * 2 * k / n + 0.2; ell(t, cx + Math.cos(a) * rx * 0.93, cy + Math.sin(a) * ry * 0.93, r, r, c); } }
// leaf texture: small light leaves with a dark gap below, on a jittered grid; skip(x, y) keeps areas clean
function leaves(g, x0, y0, x1, y1, skip) {
  for (let y = y0, r = 0; y <= y1; y += 3, r++) for (let x = x0 + (r % 2) * 2; x <= x1; x += 4) {
    const j = (x * 7 + y * 13) % 5, xx = x + (j % 2), yy = y + (j > 2 ? 1 : 0);
    if (skip && skip(xx, yy)) continue;
    if (j === 4) { fleck(g, [[xx, yy]], '2'); continue; }
    fleck(g, [[xx, yy], [xx + 1, yy - 1]], '0'); fleck(g, [[xx + 1, yy], [xx + 2, yy + 1]], '2');
  }
}
// little pair of garden shears (hand drawn): pointed blades, rivet, short straight handles
const SHEAR = ['33     33', '303   303', '3003 3003', ' 3003003 ', '  30003  ', '   303   ', '   333   ', '  32323  ', ' 323 323 ', '323   323', '33     33'];
trio('heckli', kind => g => {
  // feet
  L(g, t => { ell(t, 15, 36.8, 3.2, 1.6, '2'); ell(t, 25, 36.8, 3.2, 1.6, '2'); }, { hl: 1, sh: 0 });
  // twig arms and garden-shear hands
  L(g, t => { stroke(t, [[11, 29], [8, 27.5]], 0.8, 0.8, '2'); stroke(t, [[28, 29], [31, 27.5]], 0.8, 0.8, '2'); }, { noShade: true });
  patch(g, 0, 16, SHEAR); patch(g, 31, 16, SHEAR);
  // sprout
  L(g, t => { poly(t, [[19, 16], [14, 13.5], [14.5, 10.5], [19, 12]], '0'); poly(t, [[20, 16], [25.5, 12.5], [24.5, 9.5], [20, 11.5]], '0'); }, { sh: 1, hl: 0 });
  mark(g, 15, 12, 18, 14, '2'); mark(g, 24, 11, 21, 14, '2');
  // bush body
  L(g, t => bush(t, 19.5, 26.5, 9.8, 9.2, '1', 14, 2.2), { sh: 2, hl: 1 });
  leaves(g, 8, 17, 31, 36, (x, y) => x > 9 && x < 27 && y > 21 && y < 33);
  // face
  if (kind === 'n') { patch(g, 12, 23, EYE_BIG); patch(g, 20, 23, EYE_BIG); }
  else if (kind === 'b') { lid(g, 12, 24, 5, 4); lid(g, 20, 24, 5, 4); }
  else { squeeze(g, 12, 23, 5, 5, 1); squeeze(g, 20, 23, 5, 5, -1); }
  dots(g, [[11, 30], [12, 30], [13, 30], [24, 30], [25, 30], [26, 30]], '2');             // blush
  if (kind === 'h') { patch(g, 16, 30, [' 333 ', '32223', ' 333 ']); patch(g, 30, 11, DROP); }
  else patch(g, 16, 30, ['3   3', ' 333 ']);
});

S('mon_heckli_back', 28, 28, g => {
  patch(g, 0, 8, ['3     3', '33   33', '303 303', ' 30303 ', '  333  ', ' 32323 ', '323 323']);
  patch(g, 21, 8, ['3     3', '33   33', '303 303', ' 30303 ', '  333  ', ' 32323 ', '323 323']);
  L(g, t => { stroke(t, [[7, 17], [5, 15.5]], 0.7, 0.7, '2'); stroke(t, [[20, 17], [22, 15.5]], 0.7, 0.7, '2'); }, { noShade: true });
  L(g, t => { poly(t, [[13, 8], [8.5, 6], [9.5, 2.5], [13, 4]], '0'); poly(t, [[14, 8], [19.5, 5], [18, 1.5], [14, 3.5]], '0'); }, { sh: 1, hl: 0 });
  mark(g, 10, 4, 12, 6, '2'); mark(g, 18, 3, 15, 6, '2');
  L(g, t => bush(t, 13.5, 18, 8.6, 8.8, '1', 12, 2), { sh: 2, hl: 1 });
  leaves(g, 5, 10, 22, 27);
});

A('mon_heckli_icon', [
  '....33...33.....',
  '...3003.3003....',
  '.....303303.....',
  '...3333333333...',
  '..310110110123..',
  '.31111111111123.',
  '3101111111111123',
  '3110331110331123',
  '3113331113331123',
  '3113331113331223',
  '3122111111122123',
  '3111113113111223',
  '.31011133111223.',
  '..312111112223..',
  '...3333333333...',
  '....333..333....'
]);

// =====================================================================
//  7 TRIMMOR (Pflanze/Schere) – evolution of heckli: tall topiary beast clipped into muscles, hedge-trimmer blades as forearms
// =====================================================================
// hedge-trimmer blade (tip up): flat bar with teeth on both sides
const TRIM = ['  333  ', ' 30103 ', '3301033', ' 30103 ', '3301033', ' 30103 ', '3301033', ' 30103 ', '3301033', ' 30103 ', '3301033', ' 30103 ', '3301033', ' 30103 ', '3301033'];
const TRIM_S = ['  3  ', ' 303 ', '33033', ' 303 ', '33033', ' 303 ', '33033', ' 303 ', '33033', ' 303 ', '33033', ' 303 '];
trio('trimmor', kind => g => {
  // trunk legs with root feet
  L(g, t => { rect(t, 14, 29, 17, 36, '2'); rect(t, 22, 29, 25, 36, '2'); }, { hl: 1, sh: 0 });
  patch(g, 12, 36, ['  33333 ', ' 3222223', '33333333']); patch(g, 20, 36, [' 33333  ', '3222223 ', '33333333']);
  // trimmer blades: left one hanging down, right one raised
  patch(g, 1, 24, TRIM.slice().reverse()); patch(g, 32, 0, TRIM);
  // upper arms
  L(g, t => stroke(t, [[7, 20], [4.5, 24]], 2.4, 2.2, '1'), { sh: 1 });
  L(g, t => stroke(t, [[32, 18], [35, 15]], 2.4, 2.2, '1'), { sh: 1 });
  // torso, clipped into a V
  L(g, t => poly(t, [[10, 14.5], [29, 14.5], [31, 19], [27, 29.5], [12, 29.5], [8, 19]], '1'), { sh: 2 });
  // shoulders: clipped balls
  L(g, t => bush(t, 8, 17, 4.4, 4.2, '1', 9, 1.6), { sh: 1 }); L(g, t => bush(t, 31, 17, 4.4, 4.2, '1', 9, 1.6), { sh: 1 });
  // head: clipped block with the sprout on top
  L(g, t => { poly(t, [[19, 5], [14.5, 3.5], [15, 0.6], [19, 2]], '0'); poly(t, [[20, 5], [25, 2.6], [24, 0], [20, 1.6]], '0'); }, { sh: 1, hl: 0 });
  L(g, t => poly(t, [[13, 4.5], [26, 4.5], [27.4, 6], [27.4, 13], [25, 15.4], [14, 15.4], [11.6, 13], [11.6, 6]], '1'), { sh: 1 });
  leaves(g, 5, 6, 34, 28, (x, y) => (x > 12 && x < 27 && y > 5 && y < 15) || (x > 16 && x < 23 && y > 15));
  // muscles: chest and belly lines
  mcurve(g, [[11, 21], [14, 22.5], [18, 22.5], [19.5, 21]], '3'); mcurve(g, [[19.5, 21], [21, 22.5], [25, 22.5], [28, 21]], '3');
  mcurve(g, [[19.5, 17], [19.5, 28]], '2'); mcurve(g, [[15, 25.5], [24, 25.5]], '2');
  // face
  if (kind === 'n') { patch(g, 13, 6, ['333   ', ' 33333', ' 30033', ' 33333', '  333 ']); patch(g, 20, 6, ['   333', '33333 ', '30033 ', '33333 ', ' 333  ']); }
  else if (kind === 'b') { patch(g, 13, 6, ['333   ', '   333']); patch(g, 20, 6, ['   333', '333   ']); lid(g, 14, 8, 5, 2); lid(g, 20, 8, 5, 2); }
  else { squeeze(g, 14, 7, 4, 5, 1); squeeze(g, 21, 7, 4, 5, -1); }
  if (kind === 'h') { patch(g, 17, 11, [' 3333 ', '322223', ' 3333 ']); patch(g, 28, 0, DROP); }
  else patch(g, 16, 12, [' 333333 ', '3      3']);
});

S('mon_trimmor_back', 28, 28, g => {
  // trunk legs
  L(g, t => { rect(t, 9, 23, 12, 28, '2'); rect(t, 16, 23, 19, 28, '2'); }, { hl: 1, sh: 0 });
  // blades: raised on the left, hanging on the right
  patch(g, 0, 0, TRIM_S); patch(g, 23, 17, TRIM_S.slice().reverse());
  L(g, t => stroke(t, [[5, 13], [3, 11]], 1.8, 1.6, '1'), { sh: 1 });
  L(g, t => stroke(t, [[23, 14.5], [25, 17]], 1.8, 1.6, '1'), { sh: 1 });
  // back, clipped into a V
  L(g, t => poly(t, [[7, 11], [21, 11], [22.5, 15], [19.5, 24.5], [8.5, 24.5], [5.5, 15]], '1'), { sh: 2 });
  L(g, t => bush(t, 5.5, 13.5, 3.4, 3.2, '1', 8, 1.3), { sh: 1 }); L(g, t => bush(t, 22.5, 13.5, 3.4, 3.2, '1', 8, 1.3), { sh: 1 });
  // head block with sprout
  L(g, t => { poly(t, [[13.5, 4], [10, 2.6], [10.5, 0.3], [13.5, 1.4]], '0'); poly(t, [[14.5, 4], [18.5, 2], [17.5, 0], [14.5, 1.2]], '0'); }, { sh: 1, hl: 0 });
  L(g, t => poly(t, [[9.5, 3.5], [18.5, 3.5], [19.6, 4.6], [19.6, 10], [18, 11.6], [10, 11.6], [8.4, 10], [8.4, 4.6]], '1'), { sh: 1 });
  leaves(g, 3, 5, 24, 23);
  mcurve(g, [[14, 13], [14, 23]], '3'); mcurve(g, [[8, 17], [11, 19], [13, 18]], '2'); mcurve(g, [[20, 17], [17, 19], [15, 18]], '2');
});

A('mon_trimmor_icon', [
  '....33....33....',
  '...3003..3003...',
  '..333333333333..',
  '..310110110123..',
  '..311111111123..',
  '..333311113333..',
  '..313031130313..',
  '..313331133313..',
  '..311111111123..',
  '..311333333123..',
  '..313111111323..',
  '..311111111223..',
  '.33333333333333.',
  '3101311111131013',
  '3112311331132113',
  '.33333333333333.'
]);

// =====================================================================
//  8 WUSCHEL (Normal) – fluffy dust-bunny puppy: mostly fur, two shiny eyes, a tiny nose
// =====================================================================
// fur ball with tufts leaning to one side
function fluff(t, cx, cy, rx, ry, c, n, amp, ph, twist) {
  const pts = [];
  for (let k = 0; k < n * 2; k++) {
    const out = k % 2 === 0, a = Math.PI * 2 * (k + (out ? (twist === undefined ? 0.5 : twist) : 0)) / (n * 2) + (ph || 0), r = out ? 1 + amp : 1 - amp * 0.5;
    pts.push([cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r]);
  }
  poly(t, pts, c);
}
trio('wuschel', kind => g => {
  // tail tuft
  L(g, t => fluff(t, 32.5, 30.5, 3.6, 3.4, '1', 5, 0.35, 0.3), { sh: 1 });
  // floppy ears
  L(g, t => { ell(t, 7.2, 21.5, 2.8, 4, '2'); ell(t, 31.8, 21.5, 2.8, 4, '2'); }, { hl: 1, sh: 0 });
  // fur ball: soft cloud with a few tufts sticking out
  L(g, t => {
    bush(t, 19.5, 26.5, 11, 9.4, '1', 12, 2.7);
    poly(t, [[9, 28], [5, 31], [10, 32]], '1'); poly(t, [[30, 28], [34.5, 31.5], [29.5, 32]], '1'); poly(t, [[17, 35], [19.5, 38], [22, 35]], '1');
  }, { sh: 2, hl: 1 });
  // paws
  L(g, t => { ell(t, 12.5, 36.8, 3, 1.5, '0'); ell(t, 26.5, 36.8, 3, 1.5, '0'); }, { sh: 1, hl: 0 });
  dots(g, [[12, 37], [14, 37], [26, 37], [28, 37]], '3');
  // light muzzle
  L(g, t => ell(t, 18.5, 31, 4.6, 2.8, '0'), { noShade: true, ol: false });
  // fur strokes
  mcurve(g, [[27, 22], [29, 24], [28, 26]], '2'); mcurve(g, [[27, 30], [29, 32], [28, 34]], '2'); mcurve(g, [[9, 25], [8, 27], [10, 28]], '2');
  fleck(g, [[11, 20], [12, 19], [10, 22], [26, 19], [27, 20]], '0');
  // light mop on the forehead (it will grow into a fringe one day)
  L(g, t => poly(t, [[14.5, 20], [15.5, 15.5], [17.5, 13.5], [19, 15], [21, 12], [22.5, 14.5], [24.5, 16], [25, 20.5], [23, 19], [22, 22], [20, 19.5], [18.5, 22.5], [17, 19.5], [16, 21.5]], '0'), { sh: 1, hl: 0 });
  // face
  const EYE = [' 333 ', '30033', '30033', '33333', '33303', ' 333 '];
  if (kind === 'n') { patch(g, 11, 22, EYE); patch(g, 21, 22, EYE); }
  else if (kind === 'b') { lid(g, 11, 23, 5, 4); lid(g, 21, 23, 5, 4); }
  else { squeeze(g, 11, 22, 5, 5, 1); squeeze(g, 21, 22, 5, 5, -1); }
  patch(g, 17, 29, ['333', ' 3 ']);
  if (kind === 'h') { patch(g, 16, 31, [' 333 ', '32223', ' 333 ']); patch(g, 34, 12, DROP); }
  else patch(g, 16, 31, ['3 3 3', ' 3 3 ']);
});

S('mon_wuschel_back', 28, 28, g => {
  L(g, t => { ell(t, 3.8, 13.5, 2.5, 3.6, '2'); ell(t, 23.2, 13.5, 2.5, 3.6, '2'); }, { hl: 1, sh: 0 });
  L(g, t => {
    bush(t, 13.5, 17.5, 9.6, 8.6, '1', 12, 2.4);
    poly(t, [[5, 19], [1.5, 21.5], [5.5, 22.5]], '1'); poly(t, [[22, 19], [26, 21.5], [22, 22.5]], '1');
  }, { sh: 2, hl: 1 });
  mcurve(g, [[7, 15], [6, 17], [8, 18]], '2'); mcurve(g, [[19, 14], [21, 16], [20, 18]], '2');
  mcurve(g, [[7, 22], [6, 24], [8, 25]], '2'); mcurve(g, [[20, 21], [22, 23], [21, 25]], '2');
  // light mop on top of the head
  L(g, t => poly(t, [[9.5, 11.5], [10.5, 7], [12.5, 5], [14, 6.5], [15.5, 3.5], [17, 6], [19, 7.5], [19.5, 12], [17.5, 10.5], [16.5, 13.5], [14.5, 11], [13, 14], [11.5, 11]], '0'), { sh: 1, hl: 0 });
  // tail tuft towards the viewer
  L(g, t => fluff(t, 13.5, 21.5, 3.4, 3.2, '0', 6, 0.35, 0.2), { sh: 1, hl: 0 });
});

A('mon_wuschel_icon', [
  '.......3.3......',
  '......30303.....',
  '....33300033....',
  '...3110000113...',
  '.333011111111333',
  '3230111111111323',
  '3231033110331323',
  '3231333113331323',
  '3231333113331323',
  '.33111033011133.',
  '..311030030113..',
  '..321103301123..',
  '...3221111223...',
  '....33333333....',
  '...3003..3003...',
  '...3333..3333...'
]);

// =====================================================================
//  9 ZOTTELUX (Normal) – evolution of wuschel: big shaggy sheepdog, eyes hidden under the fringe, tongue out
// =====================================================================
// shaggy mass: blob whose lower rim hangs down in strands
function shag(t, cx, cy, rx, ry, c, n, len) {
  ell(t, cx, cy, rx, ry, c);
  for (let k = 0; k < n; k++) { const x = cx - rx * 0.9 + (2 * rx * 0.9) * k / (n - 1), d = (x - cx) / rx, y = cy + Math.sqrt(Math.max(0, 1 - d * d)) * ry; poly(t, [[x - 1.6, y - 2.5], [x + 1.6, y - 2.5], [x + 0.3, y + len * (k % 2 ? 1 : 0.6)]], c); }
}
trio('zottelux', kind => g => {
  // stubby tail
  L(g, t => fluff(t, 35.5, 26, 3.4, 3.4, '1', 5, 0.35, 0.3), { sh: 1 });
  // shaggy body
  L(g, t => shag(t, 21, 26.5, 13.5, 9, '1', 9, 3.2), { sh: 2, hl: 1 });
  mcurve(g, [[28, 22], [30, 27], [29, 32]], '2'); mcurve(g, [[32, 24], [33, 29], [32, 33]], '2'); mcurve(g, [[25, 28], [26, 33]], '2'); mcurve(g, [[9, 28], [8, 33]], '2');
  // big front paws
  L(g, t => { ell(t, 12, 36.4, 4.2, 2.2, '0'); ell(t, 24, 36.4, 4.2, 2.2, '0'); }, { sh: 1, hl: 0 });
  dots(g, [[10, 37], [12, 37], [14, 37], [22, 37], [24, 37], [26, 37]], '3');
  // light chest bib
  L(g, t => shag(t, 17.5, 28, 5.6, 4.6, '0', 4, 2.4), { sh: 1, hl: 0 });
  // shaggy ears
  L(g, t => shag(t, 5.6, 15, 3.6, 6, '2', 3, 3), { hl: 1, sh: 0 }); L(g, t => shag(t, 29.4, 15, 3.6, 6, '2', 3, 3), { hl: 1, sh: 0 });
  // head: one big light mop, strands hanging down all around
  L(g, t => { ell(t, 17.5, 14.5, 10.6, 9.2, '0'); poly(t, [[7.5, 18], [7, 24.5], [10, 22], [11.5, 26], [14, 21.5]], '0'); poly(t, [[27.5, 18], [28, 24.5], [25, 22], [23.5, 26], [21, 21.5]], '0'); }, { sh: 1, hl: 0 });
  mcurve(g, [[12, 7], [10, 13]], '1'); mcurve(g, [[16, 6], [15, 12]], '1'); mcurve(g, [[20, 6], [21, 12]], '1'); mcurve(g, [[24, 8], [25, 13]], '1');
  mcurve(g, [[9, 19], [10, 23]], '1'); mcurve(g, [[26, 19], [25, 23]], '1'); mcurve(g, [[12, 21], [13, 24]], '1'); mcurve(g, [[23, 21], [22, 24]], '1');
  // shadows under the fringe where the eyes peek out
  L(g, t => { poly(t, [[8.6, 18.4], [12, 13.6], [15.6, 18.4]], '1'); poly(t, [[19.6, 18.4], [23, 13.6], [26.6, 18.4]], '1'); }, { noShade: true, ol: false });
  dots(g, [[12, 14], [11, 15], [13, 15], [23, 14], [22, 15], [24, 15]], '2');
  // big nose
  patch(g, 15, 17, [' 3333 ', '330333', '333333', ' 3333 ']);
  // face
  if (kind === 'n') { patch(g, 10, 16, ['3033', '3333', ' 33 ']); patch(g, 21, 16, ['3033', '3333', ' 33 ']); }
  else if (kind === 'b') { patch(g, 10, 16, ['3  3', ' 33 ']); patch(g, 21, 16, ['3  3', ' 33 ']); }
  else { patch(g, 10, 15, ['33  ', '  33', '33  ']); patch(g, 21, 15, ['  33', '33  ', '  33']); }
  if (kind === 'h') { patch(g, 14, 21, [' 33333 ', '3222223', '3222223', ' 33333 ']); patch(g, 31, 3, DROP); }
  else { patch(g, 13, 21, ['3   33   3', ' 333  333 ']); patch(g, 16, 23, ['3113', '3123', '3123', '3113', ' 33 ']); }
});

S('mon_zottelux_back', 28, 28, g => {
  // shaggy back
  L(g, t => shag(t, 14, 21.5, 12, 6.5, '1', 8, 2.4), { sh: 2, hl: 1 });
  mcurve(g, [[6, 19], [5, 24]], '2'); mcurve(g, [[10, 20], [9, 26]], '2'); mcurve(g, [[18, 20], [19, 26]], '2'); mcurve(g, [[22, 19], [23, 24]], '2');
  // ears
  L(g, t => shag(t, 4, 11, 2.8, 4.6, '2', 3, 2.4), { hl: 1, sh: 0 }); L(g, t => shag(t, 24, 11, 2.8, 4.6, '2', 3, 2.4), { hl: 1, sh: 0 });
  // mop of a head from behind
  L(g, t => { ell(t, 14, 10, 8.6, 8, '0'); poly(t, [[6, 13], [5.6, 19], [8, 17], [9, 20], [11, 16.5]], '0'); poly(t, [[22, 13], [22.4, 19], [20, 17], [19, 20], [17, 16.5]], '0'); poly(t, [[11, 16], [12.5, 20.5], [14, 17.5], [15.5, 20.5], [17, 16]], '0'); }, { sh: 1, hl: 0 });
  for (const [x0, y0, x1, y1] of [[13, 5, 8, 10], [13, 6, 10, 14], [14, 6, 14, 15], [15, 6, 18, 14], [15, 5, 20, 10], [12, 4, 7, 6], [16, 4, 21, 6]]) mark(g, x0, y0, x1, y1, '1');
  // stubby tail
  L(g, t => fluff(t, 14, 24, 2.8, 2.6, '0', 5, 0.35, 0.2), { sh: 1, hl: 0 });
});

A('mon_zottelux_icon', [
  '.....333333.....',
  '...3300100133...',
  '..301001001013..',
  '.33010010010033.',
  '3230100000010323',
  '3230011001100323',
  '3230111001110323',
  '3230303003030323',
  '3230000330000323',
  '.33030033003033.',
  '..300331133003..',
  '..300031130003..',
  '..310031130013..',
  '...333331133333.',
  '.......3113.....',
  '........33......'
]);

// =====================================================================
//  10 SUMMSI (Käfer/Flug) – cute round bumblebee: striped body, small wings
// =====================================================================
// dark stripe along a curve, n pixels thick (only on filled pixels)
function stripe(g, pts, c, n) { for (let d = 0; d < (n || 2); d++) mcurve(g, pts.map(p => [p[0] + d, p[1]]), c); }
trio('summsi', kind => g => {
  // wings
  L(g, t => ell(t, 33, 16.5, 3.4, 4.4, '0'), { sh: 1, hl: 0 });
  L(g, t => ell(t, 26, 15, 3.8, 5, '0'), { sh: 1, hl: 0 });
  mark(g, 25, 12, 26, 18, '1'); mark(g, 33, 14, 33, 19, '1');
  // stinger and dangling legs
  L(g, t => poly(t, [[33.5, 27], [38.6, 29.5], [33.5, 32]], '2'), { noShade: true });
  L(g, t => { stroke(t, [[19, 33], [18, 37.3]], 0.9, 0.7, '2'); stroke(t, [[25, 35], [25, 38]], 0.9, 0.7, '2'); stroke(t, [[30, 34], [31.5, 37.3]], 0.9, 0.7, '2'); }, { noShade: true });
  // abdomen with stripes
  L(g, t => ell(t, 26.5, 27.5, 8.8, 7.8, '1'), { sh: 1, hl: 1 });
  stripe(g, bez([25.5, 19], [29, 27.5], [25.5, 36], 10), '3', 3); stripe(g, bez([31, 21], [34, 27.5], [31, 34], 10), '3', 2);
  // antennae
  L(g, t => { stroke(t, bez([9.5, 17], [7, 12.5], [4, 13.5], 8), 0.6, 0.6, '2'); ell(t, 3.5, 13.5, 1.3, 1.3, '2'); stroke(t, bez([16, 15.5], [15.5, 11.5], [12.5, 11], 8), 0.6, 0.6, '2'); ell(t, 12, 11, 1.3, 1.3, '2'); }, { noShade: true });
  // head
  L(g, t => ell(t, 14, 24, 9, 8.6, '1'), { sh: 1, hl: 1 });
  // face
  if (kind === 'n') { patch(g, 7, 21, EYE_BIG); patch(g, 15, 21, EYE_BIG); }
  else if (kind === 'b') { lid(g, 7, 22, 5, 4); lid(g, 15, 22, 5, 4); }
  else { squeeze(g, 7, 21, 5, 5, 1); squeeze(g, 15, 21, 5, 5, -1); }
  dots(g, [[6, 28], [7, 28], [19, 28], [20, 28]], '2');                                // rosy cheeks
  if (kind === 'h') { patch(g, 11, 28, [' 333 ', '32223', ' 333 ']); patch(g, 18, 10, DROP); }
  else patch(g, 11, 28, ['3   3', ' 333 ']);
});

S('mon_summsi_back', 28, 28, g => {
  // antennae and head beyond the body
  L(g, t => { stroke(t, bez([11, 6], [9.5, 2], [7, 1.6], 8), 0.5, 0.5, '2'); ell(t, 6.6, 1.8, 1.1, 1.1, '2'); stroke(t, bez([17, 6], [18.5, 2], [21, 1.6], 8), 0.5, 0.5, '2'); ell(t, 21.4, 1.8, 1.1, 1.1, '2'); }, { noShade: true });
  L(g, t => ell(t, 14, 9, 6, 5, '1'), { sh: 1, hl: 1 });
  // stinger
  L(g, t => poly(t, [[12, 24.5], [14, 27.8], [16, 24.5]], '2'), { noShade: true });
  // abdomen with stripes
  L(g, t => ell(t, 14, 17.5, 8.8, 8, '1'), { sh: 1, hl: 1 });
  for (const y of [13.5, 18, 22.5]) for (const d of [0, 1]) mcurve(g, bez([4, y + d - 1.5], [14, y + d + 1.5], [24, y + d - 1.5], 12), '3');
  // wings on both sides
  L(g, t => ell(t, 5.5, 8.5, 4.6, 5.4, '0'), { sh: 1, hl: 0 }); L(g, t => ell(t, 22.5, 8.5, 4.6, 5.4, '0'), { sh: 1, hl: 0 });
  mark(g, 4, 5, 7, 12, '1'); mark(g, 24, 5, 21, 12, '1');
});

A('mon_summsi_icon', [
  '....3......3....',
  '.33..3....3..33.',
  '3003..3..3..3003',
  '3010333333330103',
  '3013111111113103',
  '.33222222222233.',
  '..311111111113..',
  '.31033111103313.',
  '.31333111133313.',
  '.31333111133313.',
  '.32211111111223.',
  '.31111311311113.',
  '..311113311113..',
  '...3222222223...',
  '....33333333....',
  '................'
]);

// =====================================================================
//  11 BRUMMBAR (Käfer/Flug) – evolution of summsi: burly bee-bear, striped fur, small wings, honey pot
// =====================================================================
const POT = ['  3333333  ', ' 300000003 ', ' 333333333 ', '  3000223  ', ' 300002213 ', '30020222213', '30022222223', '32022222223', '32222222223', ' 322222223 ', '  3333333  '];
trio('brummbar', kind => g => {
  // small wings on the back
  L(g, t => ell(t, 33.5, 13.5, 3.4, 5, '0'), { sh: 1, hl: 0 }); L(g, t => ell(t, 4.5, 15, 3, 4.4, '0'), { sh: 1, hl: 0 });
  mark(g, 33, 10, 34, 16, '1'); mark(g, 4, 12, 5, 17, '1');
  // stinger
  L(g, t => poly(t, [[32, 30.5], [38.6, 32.5], [32, 35]], '2'), { noShade: true });
  // feet
  L(g, t => { ell(t, 13.5, 36.3, 5, 2.4, '1'); ell(t, 27, 36.3, 5, 2.4, '1'); }, { sh: 1 });
  patch(g, 11, 36, ['0 0 0']); patch(g, 25, 36, ['0 0 0']);
  // burly body with stripes
  L(g, t => ell(t, 20.5, 26.5, 12.4, 10, '1'), { sh: 2, hl: 1 });
  for (const y of [21.5, 26.5, 31.5]) for (const d of [0, 1]) mcurve(g, bez([8, y + d - 1], [20.5, y + d + 2], [33, y + d - 1], 14), '3');
  // right arm (far side)
  L(g, t => { stroke(t, [[31, 20], [34.5, 24], [33.5, 28]], 2.8, 2.6, '1'); }, { sh: 1 });
  // left arm reaching for the honey pot
  L(g, t => { stroke(t, [[10, 20], [8, 24], [9.5, 27]], 2.8, 2.5, '1'); }, { sh: 1 });
  // honey pot in front: clay jar, honey running over the rim
  patch(g, 1, 26, POT);
  // ears and antennae
  L(g, t => { stroke(t, [[15, 5], [13.5, 1.6]], 0.5, 0.5, '2'); ell(t, 13.2, 1.4, 1.2, 1.2, '2'); stroke(t, [[22, 5], [23.5, 1.6]], 0.5, 0.5, '2'); ell(t, 23.8, 1.4, 1.2, 1.2, '2'); }, { noShade: true });
  L(g, t => { ell(t, 10.5, 6.5, 3.2, 3.2, '1'); ell(t, 26.5, 6.5, 3.2, 3.2, '1'); }, { sh: 1 });
  dots(g, [[10, 6], [11, 6], [10, 7], [11, 7], [26, 6], [27, 6], [26, 7], [27, 7]], '2');
  // head with light muzzle
  L(g, t => ell(t, 18.5, 12.5, 9.2, 8, '1'), { sh: 1, hl: 1 });
  L(g, t => ell(t, 17.5, 16, 4.4, 3, '0'), { noShade: true, ol: false });
  patch(g, 16, 14, ['3333', ' 33 ']);
  // face
  if (kind === 'n') { patch(g, 11, 9, EYE_BIG); patch(g, 20, 9, EYE_BIG); }
  else if (kind === 'b') { lid(g, 11, 10, 5, 4); lid(g, 20, 10, 5, 4); }
  else { squeeze(g, 11, 9, 5, 5, 1); squeeze(g, 20, 9, 5, 5, -1); }
  if (kind === 'h') { patch(g, 15, 16, [' 3333 ', '322223', ' 3333 ']); patch(g, 31, 1, DROP); }
  else patch(g, 15, 16, ['3 33 3', ' 3  3 ']);
});

S('mon_brummbar_back', 28, 28, g => {
  // honey pot peeking out on the right
  patch(g, 20, 15, POT.map(r => r.slice(0, 8)));
  // ears, antennae, head
  L(g, t => { stroke(t, [[11.5, 3], [10.5, 0.8]], 0.5, 0.5, '2'); ell(t, 10.2, 0.8, 1, 1, '2'); stroke(t, [[16.5, 3], [17.5, 0.8]], 0.5, 0.5, '2'); ell(t, 17.8, 0.8, 1, 1, '2'); }, { noShade: true });
  L(g, t => { ell(t, 8, 4.5, 2.6, 2.6, '1'); ell(t, 20, 4.5, 2.6, 2.6, '1'); }, { sh: 1 });
  L(g, t => ell(t, 14, 8.5, 7, 5.8, '1'), { sh: 1, hl: 1 });
  // arms
  L(g, t => { stroke(t, [[4, 16], [2.5, 21]], 2.3, 2.1, '1'); stroke(t, [[23.5, 16], [24.5, 20]], 2.3, 2.1, '1'); }, { sh: 1 });
  // broad striped back
  L(g, t => ell(t, 14, 20.5, 10.6, 8.6, '1'), { sh: 2, hl: 1 });
  for (const y of [17.5, 22, 26.5]) for (const d of [0, 1]) mcurve(g, bez([3, y + d - 1], [14, y + d + 1.5], [25, y + d - 1], 12), '3');
  // small wings on the shoulder blades
  L(g, t => { poly(t, [[12.5, 16], [9, 9.5], [5.5, 10.5], [5.5, 14.5], [9, 17]], '0'); poly(t, [[15.5, 16], [19, 9.5], [22.5, 10.5], [22.5, 14.5], [19, 17]], '0'); }, { sh: 1, hl: 0 });
  mark(g, 11, 15, 8, 11, '1'); mark(g, 17, 15, 20, 11, '1');
});

A('mon_brummbar_icon', [
  '....3......3....',
  '.33..3....3..33.',
  '3113.3....3.3113',
  '3123333333333213',
  '.33111111111133.',
  '..311111111113..',
  '.31033111103313.',
  '.31333111133313.',
  '.31333100133313.',
  '.31110033001113.',
  '.31110300301113.',
  '..311103301113..',
  '..322222222223..',
  '...3111111113...',
  '....33333333....',
  '................'
]);

// ---------- Selbstprüfung ----------
for (const k in sprites) {
  const s = sprites[k];
  if (s.px.length !== s.h) throw new Error(k + ': ' + s.px.length + ' Zeilen statt ' + s.h);
  s.px.forEach((r, i) => { if (r.length !== s.w) throw new Error(k + ': Zeile ' + i + ' hat ' + r.length + ' statt ' + s.w + ' Zeichen'); if (/[^.0123]/.test(r)) throw new Error(k + ': ungültiges Zeichen in Zeile ' + i); });
}

module.exports = { sprites };
