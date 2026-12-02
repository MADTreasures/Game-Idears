// FLASCHI (Nr. 21, Plastik): PET-Wicht – eine durchsichtige PET-Flasche mit blauem Riffeldeckel, Wasser im Bauch
// (Wellenlinie, Luftbläschen), Rillenringen, Glanzstreifen, Blütenfuss und kleinen Plastikärmchen (eins winkt).
'use strict';
const PET = ['#ffffff', '#eef9ff', '#d2eef9', '#9ccce4', '#6aa4c6'], WATER = ['#d4f4ff', '#78d0f2', '#46a4d8', '#2c78b0', '#1a5084'];
const CAP = ['#b0dcff', '#58a4ec', '#2e72cc', '#1c4e9c', '#0f306c'], LN = '#12304a';
function shade(P, id, fn, n) { const m = P.mats[id], S = P.s; for (let y = 0; y < P.H; y++) for (let x = 0; x < P.W; x++) { const i = y * P.W + x; if (P.owner[i] !== id || P.tone[i] >= 4 || !fn(x / S, y / S, x, y)) continue; const t = Math.max(0, Math.min(4, P.tone[i] + n)); P.tone[i] = t; const c = m.r[t]; P.rgb[i * 4] = c[0]; P.rgb[i * 4 + 1] = c[1]; P.rgb[i * 4 + 2] = c[2]; } }
// Flaschenumriss: Hals, Schulter, Rumpf mit abgerundeten Ecken (cx Mitte, Masse wie Vorderansicht skaliert)
function bottle(cx, top, w, h, neck) {
  const L = cx - w / 2, R = cx + w / 2, B = top + h, p = [];
  p.push([cx - neck, top], [cx + neck, top], [cx + neck, top + 10]);
  for (let i = 0; i <= 6; i++) { const t = i / 6; p.push([cx + neck + (R - cx - neck) * Math.sin(t * Math.PI / 2), top + 10 + 18 * (1 - Math.cos(t * Math.PI / 2))]); }
  p.push([R, B - 10]);
  for (let i = 1; i <= 4; i++) { const a = i / 4 * Math.PI / 2; p.push([R - 10 + 10 * Math.cos(a), B - 10 + 10 * Math.sin(a)]); }
  for (let i = 0; i <= 4; i++) { const a = Math.PI / 2 + i / 4 * Math.PI / 2; p.push([L + 10 + 10 * Math.cos(a), B - 10 + 10 * Math.sin(a)]); }
  p.push([L, top + 28]);
  for (let i = 6; i >= 0; i--) { const t = i / 6; p.push([cx - neck - (cx - neck - L) * Math.sin(t * Math.PI / 2), top + 10 + 18 * (1 - Math.cos(t * Math.PI / 2))]); }
  p.push([cx - neck, top + 10]);
  return p;
}
module.exports = {
  size: 160,
  front(P, kind) {
    const pet = P.mat(PET, { line: LN, gloss: true, soft: 0.5 }), petD = P.mat(PET.map((c, i) => PET[Math.min(4, i + 1)]), { line: LN, gloss: true, soft: 0.5 });
    const water = P.mat(WATER, { line: '#1a4a7a', soft: 0.45 }), cap = P.mat(CAP, { line: '#0a1e44', gloss: true });
    // --- Ärmchen (hinten) ---
    P.begin(petD, { round: 4 }).stroke([[122, 74], [136, 60], [140, 44]], 5, 4.5).end();
    P.begin(petD, { round: 4 }).ell(141, 38, 7, 7).end();
    P.dStroke([[135, 34], [137, 31]], 0.5, 0.5, '#6aa4c6'); P.dStroke([[146, 34], [148, 32]], 0.5, 0.5, '#6aa4c6');
    // --- Blütenfuss (drei Füsschen) ---
    for (const [x, m] of [[56, petD], [104, petD], [80, pet]]) P.begin(m, { round: 6 }).ell(x, 145, 15, 8).end();
    // --- Flasche ---
    const pts = bottle(80, 22, 96, 122, 15);
    const body = P.begin(pet, { round: 20 }).poly(pts).end();
    // --- Wasser im Bauch (Welle oben) ---
    const wave = []; for (let x = 28; x <= 132; x += 2) wave.push([x, 86 + Math.sin((x - 28) / 104 * Math.PI * 3) * 2.4]);
    const wat = P.begin(water, { round: 14, noShadow: true }).poly(bottle(80, 26, 88, 114, 11)).poly([[20, 0], [140, 0], [140, 86], ...wave.slice().reverse(), [20, 86]], true).end();
    // Wasser-Glanz, Bläschen
    P.onPiece(wat, () => {
      for (const [x, y, r] of [[46, 118, 2.4], [52, 108, 1.5], [110, 122, 2], [104, 100, 1.3], [62, 128, 1.2], [96, 130, 1.6], [116, 106, 1.1]]) { P.dEll(x, y, r, r, '#b4e8ff'); P.px(x - r * 0.4, y - r * 0.4, '#ffffff'); }
      P.dStroke(wave.slice(2, 50).map(([x, y]) => [x, y + 2]), 0.6, 0.6, '#a8e4ff');
    });
    // Rillenringe und Glanzstreifen auf dem Plastik
    P.onPiece(body, () => {
      for (const y of [62, 132]) { P.dStroke([[34, y], [126, y]], 0.6, 0.6, '#9ccce4'); P.dStroke([[34, y + 1.2], [126, y + 1.2]], 0.4, 0.4, '#ffffff'); }
    });
    for (const y of [62, 132]) { P.dStroke([[33, y], [37, y]], 0.8, 0.8, LN); P.dStroke([[123, y], [127, y]], 0.8, 0.8, LN); }
    P.dStroke([[40, 50], [40, 128]], 2.2, 2.2, '#ffffff'); P.dStroke([[46, 56], [46, 80]], 0.8, 0.8, '#ffffff'); P.dStroke([[118, 56], [118, 124]], 1.2, 1.2, '#e4f6ff');
    P.dStroke([[72, 24], [72, 34]], 1, 1, '#ffffff');
    // --- Deckel mit Riffeln und Ring ---
    P.begin(cap, { round: 3 }).poly([[62, 18], [98, 18], [98, 23], [62, 23]]).end();
    const c = P.begin(cap, { round: 6 }).poly([[63, 4], [97, 4], [99, 8], [99, 18], [61, 18], [61, 8]]).end();
    P.onPiece(c, () => { for (let x = 66; x <= 94; x += 4) P.dStroke([[x, 7], [x, 16]], 0.7, 0.7, '#1c4e9c'); P.dStroke([[64, 6], [96, 6]], 0.6, 0.6, '#b0dcff'); });
    // --- Ärmchen vorn (links, unten) ---
    P.begin(pet, { round: 4 }).stroke([[36, 96], [24, 108], [20, 118]], 5, 4.5).end();
    P.begin(pet, { round: 4 }).ell(19, 122, 6.5, 6.5).end();
    // --- Gesicht ---
    const ln = '#0e2236';
    if (kind === 'b') { P.eyeClosed(62, 70, 9, 10, { line: ln }); P.eyeClosed(98, 68, 10, 11, { line: ln }); }
    else if (kind === 'h') { P.eyeHurt(62, 70, 8, 9, { side: 1, line: ln }); P.eyeHurt(98, 68, 9, 10, { side: -1, line: ln }); }
    else { P.eye(62, 70, 8.5, 10.5, '#1e5aa8', { line: ln, lookX: -0.4, iris: 0.9 }); P.eye(98, 68, 9.5, 11.5, '#1e5aa8', { line: ln, lookX: -0.4, iris: 0.9 }); }
    P.dEll(48, 88, 5.5, 3, '#f8b8c8'); P.dEll(112, 86, 5.5, 3, '#f8b8c8');
    if (kind === 'h') { P.dEll(80, 96, 7, 5.5, '#0e2236'); P.dEll(80, 98, 4, 2.4, '#f07a90'); P.dEll(124, 46, 3, 4, '#7ac8ff'); P.dEll(124, 44.5, 1.5, 1.5, '#e8f8ff'); }
    else { P.dStroke([[72, 92], [77, 97], [84, 97], [89, 92]], 1, 1, ln); P.dEll(80, 98, 2.6, 1.5, '#f07a90'); }
  },
  back(P) {
    const pet = P.mat(PET, { line: LN, gloss: true, soft: 0.5 }), petD = P.mat(PET.map((c, i) => PET[Math.min(4, i + 1)]), { line: LN, gloss: true, soft: 0.5 });
    const water = P.mat(WATER, { line: '#1a4a7a', soft: 0.45 }), cap = P.mat(CAP, { line: '#0a1e44', gloss: true });
    // Arme: links winkend, rechts unten
    P.begin(petD, { round: 4 }).stroke([[26, 60], [14, 46], [12, 34]], 4.5, 4).end(); P.begin(petD, { round: 4 }).ell(12, 29, 6, 6).end();
    P.begin(petD, { round: 4 }).stroke([[102, 80], [112, 92], [114, 100]], 4.5, 4).end(); P.begin(petD, { round: 4 }).ell(115, 104, 5.5, 5.5).end();
    for (const [x, m] of [[44, petD], [84, petD], [64, pet]]) P.begin(m, { round: 5 }).ell(x, 117, 13, 7).end();
    const body = P.begin(pet, { round: 18 }).poly(bottle(64, 20, 80, 98, 13)).end();
    const wave = []; for (let x = 22; x <= 106; x += 2) wave.push([x, 70 + Math.sin((x - 22) / 84 * Math.PI * 3) * 2]);
    const wat = P.begin(water, { round: 12, noShadow: true }).poly(bottle(64, 23, 73, 92, 10)).poly([[10, 0], [118, 0], [118, 70], ...wave.slice().reverse(), [10, 70]], true).end();
    shade(P, wat, (x, y, X, Y) => x > 88 && (X + Y) % 2 === 0, 1);
    P.onPiece(wat, () => { for (const [x, y, r] of [[40, 96, 2], [48, 86, 1.3], [88, 100, 1.6], [76, 84, 1.1]]) { P.dEll(x, y, r, r, '#b4e8ff'); P.px(x - 0.5, y - 0.5, '#ffffff'); } });
    P.onPiece(body, () => { for (const y of [52, 108]) { P.dStroke([[28, y], [100, y]], 0.6, 0.6, '#9ccce4'); P.dStroke([[28, y + 0.8], [100, y + 0.8]], 0.4, 0.4, '#ffffff'); } });
    P.dStroke([[32, 44], [32, 104]], 1.8, 1.8, '#ffffff'); P.dStroke([[96, 46], [96, 102]], 1, 1, '#e4f6ff');
    P.begin(cap, { round: 3 }).poly([[50, 16], [78, 16], [78, 21], [50, 21]]).end();
    const c = P.begin(cap, { round: 5 }).poly([[51, 3], [77, 3], [79, 6], [79, 16], [49, 16], [49, 6]]).end();
    P.onPiece(c, () => { for (let x = 53; x <= 75; x += 3) P.dStroke([[x, 5], [x, 14]], 0.5, 0.5, '#1c4e9c'); });
  }
};
