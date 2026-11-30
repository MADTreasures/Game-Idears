// Monster pixel art, Erweiterung 3 / Gruppe C (build-time asset module).
// Exports { sprites: { key: {w,h,px:[rows]} } } – chars: '.' transparent, '0' lightest .. '3' darkest.
// Gleicher Stil und gleiche Werkzeuge wie art_mon.js (Ebenen-Maler: Formen -> Schattierung -> Kontur,
// danach von Hand gesetzte Pixel-Patches für Gesichter und Details).
//   nebling (Geist/Wasser), orakli (Psycho/Glitzer), schraubi (Stahl), bohrox (Stahl/Boden),
//   pilzling (Pflanze/Gift), fungor (Pflanze/Gift)
'use strict';
const { G, L, ell, poly, stroke, bez, line, mark, patch, rect, dither, put, at } = require('./art_mon.js')._tools;
const sprites = {};
function S(key, w, h, draw) { const g = G(w, h); draw(g); sprites[key] = { w, h, px: g.map(r => r.join('')) }; }

// ---------- gemeinsame Bausteine ----------
const EYE_BIG = [' 333 ', '30033', '30033', '33333', '33333', ' 333 '];
const EYE_MID = [' 33 ', '3003', '3033', '3333', ' 33 '];
const EYE_SM = ['333', '303', '333'];
const SPARK_L = ['  3  ', ' 303 ', '30003', ' 303 ', '  3  '];
const SPARK_S = [' 3 ', '303', ' 3 '];
const DROP = [' 3 ', ' 3 ', '303', '313', ' 3 '];
const DROP_S = [' 3 ', '303', ' 3 '];
// Kurve nur auf bereits gefüllten Pixeln nachziehen (Nähte, Rillen, Muster)
function mcurve(g, pts, c) { for (let i = 1; i < pts.length; i++) mark(g, pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c); }
// einzelne Punkte nur auf gefüllten Pixeln
function fleck(g, pts, c) { pts.forEach(p => { const k = at(g, p[0], p[1]); if (k !== '.' && k !== '3') put(g, p[0], p[1], c); }); }
// heller Tupfen mit dunklem Rand unten rechts (nur auf gefüllten Pixeln)
function spot(g, cx, cy, rx, ry) {
  for (let y = Math.floor(cy - ry) - 1; y <= Math.ceil(cy + ry) + 1; y++) for (let x = Math.floor(cx - rx) - 1; x <= Math.ceil(cx + rx) + 1; x++) {
    const k = at(g, x, y); if (k === '.' || k === '3') continue;
    const dx = (x - cx) / rx, dy = (y - cy) / ry, d = dx * dx + dy * dy;
    if (d <= 1) put(g, x, y, '0'); else if (d <= 1.9 && (x > cx || y > cy)) put(g, x, y, '2');
  }
}
// Niete: heller Punkt mit Schatten
function rivet(g, x, y) { fleck(g, [[x, y]], '0'); fleck(g, [[x + 1, y + 1]], '3'); }

// =====================================================================
//  FRONT 40x40
// =====================================================================

// 1 NEBLING – Nebelschwade mit grossen Augen, Tröpfchen und waberndem Unterkörper
S('mon_nebling_front', 40, 40, g => {
  patch(g, 2, 3, DROP); patch(g, 35, 6, DROP); patch(g, 1, 27, DROP_S); patch(g, 36, 24, DROP_S); patch(g, 4, 34, DROP);
  // lose Nebelfetzen
  L(g, t => ell(t, 3.5, 17, 2.6, 2, '0'), { hl: 0 }); L(g, t => ell(t, 36, 16.5, 2.4, 1.8, '0'), { hl: 0 });
  L(g, t => {
    ell(t, 20, 15, 12, 9.5, '0'); ell(t, 10.5, 17, 5.5, 6, '0'); ell(t, 29.5, 16.5, 5.5, 6, '0'); ell(t, 15, 8, 6.5, 5.5, '0'); ell(t, 25, 7.5, 6, 5, '0');
    // wabernder Unterkörper, läuft nach rechts unten in eine Fahne aus
    poly(t, [[7, 19], [6, 26], [9, 31], [12, 26], [15, 33], [18, 27], [21, 35], [24, 29], [28, 37], [33, 38], [36, 35], [32, 33], [31, 27], [33, 19]], '0');
  }, { sh: 2, hl: 0 });
  // Schwaden-Linien
  mcurve(g, [[9, 11], [11, 9], [13, 10]], '1'); mcurve(g, [[27, 10], [29, 11], [31, 13]], '1');
  mcurve(g, [[10, 24], [11, 27]], '1'); mcurve(g, [[16, 26], [16, 30]], '1'); mcurve(g, [[22, 27], [23, 32]], '1'); mcurve(g, [[28, 29], [30, 34]], '1');
  dither(g, 24, 30, 35, 37, '1', '0', 0);
  // Gesicht
  patch(g, 12, 12, EYE_BIG); patch(g, 22, 12, EYE_BIG);
  patch(g, 17, 20, ['3    3', ' 3333 ']);
  fleck(g, [[10, 19], [11, 19], [28, 19], [29, 19], [10, 20], [29, 20]], '2');
  // Tröpfchen auf dem Kopf
  patch(g, 19, 3, [' 3 ', '303', '303', ' 3 ']);
});

// 2 ORAKLI – Wahrsager-Kristallkugel auf Kissen, Gesicht in der Kugel, Kopftuch
S('mon_orakli_front', 40, 40, g => {
  patch(g, 0, 2, SPARK_L); patch(g, 35, 15, SPARK_L); patch(g, 1, 19, SPARK_S); patch(g, 36, 1, SPARK_S); put(g, 6, 10, '3'); put(g, 33, 9, '3'); put(g, 3, 27, '3');
  // Kissen mit Quasten
  L(g, t => stroke(t, [[5, 34], [2, 38]], 1.1, 1.7, '1')); L(g, t => stroke(t, [[35, 34], [38, 38]], 1.1, 1.7, '1'));
  L(g, t => ell(t, 20, 34.5, 16, 4.6, '2'), { sh: 1 });
  mcurve(g, [[6, 33], [12, 31], [20, 31], [28, 31], [34, 33]], '1');
  fleck(g, [[9, 35], [13, 37], [20, 37], [27, 37], [31, 35]], '1');
  // Sockel
  L(g, t => poly(t, [[13, 28], [27, 28], [30, 33], [10, 33]], '1'), { sh: 1 });
  mcurve(g, [[12, 30], [28, 30]], '3');
  // Kugel (gläsern: heller Glanz oben links)
  L(g, t => { ell(t, 20, 16.5, 12.5, 12.5, '1'); ell(t, 16, 13, 7.5, 6.5, '0'); ell(t, 22, 20, 6, 5, '0'); }, { sh: 2, hl: 0 });
  // Sternchen in der Kugel
  patch(g, 9, 20, SPARK_S); patch(g, 28, 13, SPARK_S); fleck(g, [[12, 25], [27, 24], [24, 26]], '3');
  // Gesicht: geheimnisvoll halb geschlossene Augen, kleines Lächeln
  patch(g, 13, 14, ['3333', '3003', '3033', ' 33 ']); patch(g, 22, 14, ['3333', '3003', '3033', ' 33 ']);
  patch(g, 12, 12, ['33   ', '  333']); patch(g, 22, 12, ['  333', '33   ']);
  patch(g, 17, 21, ['3    3', ' 3333 ']);
  fleck(g, [[19, 18], [20, 18]], '2');
  // Kopftuch mit Punkten und Knoten
  L(g, t => { ell(t, 20, 16.5, 13.2, 13.2, '2'); rect(t, 0, 10, 39, 39, '.'); }, { noShade: true });
  fleck(g, [[13, 6], [17, 4], [22, 5], [26, 7], [20, 8], [10, 9], [29, 9], [15, 9], [24, 9]], '0');
  mcurve(g, [[8, 9], [32, 9]], '1');
  L(g, t => { ell(t, 32, 9, 2.6, 2.4, '2'); }, { noShade: true });
  L(g, t => { stroke(t, [[33, 10], [37, 13]], 1.6, 0.8, '2'); stroke(t, [[32, 11], [34, 16]], 1.5, 0.8, '2'); }, { noShade: true });
});

// 3 SCHRAUBI – freche Schraube: Schlitzkopf mit Gesicht, Gewinde, Mutter als Gürtel
S('mon_schraubi_front', 40, 40, g => {
  // Arme: links winkend, rechts in die Hüfte gestemmt
  L(g, t => stroke(t, [[12, 23], [6, 20], [4, 15]], 1.4, 1.3, '1')); L(g, t => ell(t, 4, 12.5, 2.6, 2.6, '0'));
  patch(g, 1, 10, ['3', ' ']); put(g, 7, 10, '3'); put(g, 8, 8, '3'); put(g, 0, 8, '3');
  L(g, t => stroke(t, [[28, 23], [34, 25], [31, 29]], 1.4, 1.3, '1')); L(g, t => ell(t, 30.5, 29.5, 2.5, 2.3, '0'));
  // Gewindeschaft mit Spitze
  L(g, t => poly(t, [[14, 16], [26, 16], [26, 31], [23.5, 35], [20.5, 39], [19.5, 39], [16.5, 35], [14, 31]], '1'), { sh: 2 });
  for (let y = 28; y <= 38; y += 3) { mcurve(g, [[13, y + 2], [27, y - 1]], '3'); mcurve(g, [[13, y + 3], [27, y]], '0'); }
  // Mutter (Sechskant) als Gürtel
  L(g, t => poly(t, [[11, 20], [29, 20], [32, 23.5], [29, 27], [11, 27], [8, 23.5]], '0'), { sh: 1, hl: 0 });
  mcurve(g, [[15, 21], [15, 26]], '2'); mcurve(g, [[25, 21], [25, 26]], '2'); fleck(g, [[19, 23], [20, 23], [21, 23], [19, 24], [20, 24], [21, 24]], '2'); fleck(g, [[20, 23]], '3');
  // Linsenkopf
  L(g, t => { ell(t, 20, 10.5, 14, 9.5, '1'); rect(t, 0, 17, 39, 39, '.'); rect(t, 16, 0, 23, 3, '.'); }, { sh: 2 });
  mcurve(g, [[7, 15], [33, 15]], '2');
  // Schlitz: Kerbe oben im Kopf, innen dunkel
  rect(g, 16, 2, 23, 3, '2'); fleck(g, [[10, 4], [11, 3], [12, 3], [9, 6]], '0');
  // freches Gesicht: Augenbrauen schräg, ein Auge zugekniffen, Zunge
  patch(g, 12, 6, ['33   ', '  333']); patch(g, 23, 6, ['  333', '33   ']);
  patch(g, 13, 8, EYE_MID); patch(g, 23, 10, ['3  3', ' 33 ']);
  patch(g, 15, 13, ['3       3', ' 3333333 ', '   322   ']);
});

// 4 BOHROX – bulliger Stahl-Bohrkäfer mit Spiralbohrer als Nase und Nietenpanzer (Blick nach links)
S('mon_bohrox_front', 40, 40, g => {
  // Beine hinten
  L(g, t => ell(t, 32, 36, 5, 2.8, '2')); L(g, t => ell(t, 36, 30.5, 3, 3, '2'));
  // Panzerkörper
  L(g, t => ell(t, 26.5, 20, 13, 13, '1'), { sh: 2 });
  // Plattennähte und Nieten
  mcurve(g, [[23, 8], [21, 14], [21, 25], [23, 32]], '3'); mcurve(g, [[32, 8], [34, 14], [34, 25], [32, 32]], '3'); mcurve(g, [[21, 19], [34, 19]], '3');
  [[27, 11], [36, 14], [25, 16], [30, 16], [25, 23], [30, 23], [36, 23], [27, 29]].forEach(p => rivet(g, p[0], p[1]));
  fleck(g, [[25, 10], [26, 9], [27, 9], [28, 9]], '0');
  // heller Kopf mit dunkler Stirnplatte
  L(g, t => ell(t, 13.5, 21, 9, 9, '0'), { sh: 2, hl: 0 });
  L(g, t => { ell(t, 13.5, 21, 9.6, 9.6, '2'); rect(t, 0, 17, 39, 39, '.'); }, { noShade: true });
  rivet(g, 9, 14); rivet(g, 14, 13); rivet(g, 19, 15);
  // Spiralbohrer als Nase, nach links unten
  L(g, t => stroke(t, [[9.5, 28], [0.6, 36.6]], 5.6, 0.4, '0', { band: { c: '2', every: 3, w: 1.2 } }), { noShade: true });
  // grimmige Augen unter dem Helmrand
  patch(g, 6, 17, ['33333', '30033', '30333', ' 333 ']); patch(g, 15, 17, ['33333', '33003', '33303', ' 333 ']);
  // Vorderbeine mit Krallen
  L(g, t => ell(t, 19.5, 36.5, 5.2, 2.6, '2')); L(g, t => ell(t, 26, 37.4, 3.6, 2, '2'));
  patch(g, 15, 38, ['0 0 0']); patch(g, 29, 38, ['0 0 0']);
});

// 5 PILZLING – kleiner Pilz mit gepunktetem Hut, Stummelbeinen und verschmitztem Blick
S('mon_pilzling_front', 40, 40, g => {
  // Füsse
  L(g, t => ell(t, 15, 37.3, 3.8, 2, '1')); L(g, t => ell(t, 25, 37.3, 3.8, 2, '1'));
  // Ärmchen
  L(g, t => stroke(t, [[12, 28], [7, 30]], 1.7, 1.4, '0'), { hl: 0 }); L(g, t => stroke(t, [[28, 28], [33, 25]], 1.7, 1.4, '0'), { hl: 0 });
  // Stiel
  L(g, t => { ell(t, 20, 29, 9, 7.5, '0'); rect(t, 12, 18, 28, 26, '0'); }, { sh: 2, hl: 0 });
  // Hutunterseite mit Lamellen
  L(g, t => ell(t, 20, 19, 16, 3.8, '2'), { noShade: true });
  for (let x = 7; x <= 33; x += 3) fleck(g, [[x, 20], [x, 21]], '3');
  // Hut
  L(g, t => { ell(t, 20, 17, 17, 15, '1'); rect(t, 0, 19, 39, 39, '.'); }, { sh: 2 });
  spot(g, 13, 9, 3.2, 2.6); spot(g, 24, 6, 2.6, 2.1); spot(g, 29, 13, 2.8, 2.3); spot(g, 19, 13, 2.2, 1.8); spot(g, 7, 15, 2, 1.6); spot(g, 34, 16, 1.4, 1.2);
  // verschmitztes Gesicht: ein Auge halb zu, schiefes Grinsen
  patch(g, 14, 24, EYE_MID); patch(g, 22, 25, ['3333', '3003', ' 33 ']);
  patch(g, 13, 22, ['  333', '33   ']);
  patch(g, 16, 31, ['3      ', ' 33333 ', '      3']);
  fleck(g, [[12, 29], [13, 29], [27, 29], [28, 29]], '2');
});

// 6 FUNGOR – Pilzriese mit breitem Hut, Sporenwolke und moosigen Armen
S('mon_fungor_front', 40, 40, g => {
  // Füsse
  L(g, t => ell(t, 14, 37.4, 5.2, 2.2, '1')); L(g, t => ell(t, 26, 37.4, 5.2, 2.2, '1'));
  // moosige Arme mit Pranken
  L(g, t => { stroke(t, [[10, 21], [4, 26], [4, 32]], 2.8, 2.4, '1'); ell(t, 4.5, 33.5, 3.4, 2.8, '1'); }, { sh: 1 });
  L(g, t => { stroke(t, [[30, 21], [36, 26], [36, 32]], 2.8, 2.4, '1'); ell(t, 35.5, 33.5, 3.4, 2.8, '1'); }, { sh: 1 });
  dither(g, 0, 20, 9, 36, '1', '2', 0); dither(g, 31, 20, 39, 36, '1', '2', 1);
  patch(g, 2, 35, ['3 3 3']); patch(g, 33, 35, ['3 3 3']);
  // Körper (dicker Stiel)
  L(g, t => poly(t, [[11, 15], [29, 15], [31, 30], [29, 36], [11, 36], [9, 30]], '0'), { sh: 2, hl: 0 });
  // Moos am Bauch
  dither(g, 10, 31, 30, 35, '0', '1', 0); mcurve(g, [[11, 31], [14, 30], [17, 31], [20, 30], [23, 31], [26, 30], [29, 31]], '2');
  // Hutunterseite
  L(g, t => ell(t, 20, 15.5, 19, 3.8, '2'), { noShade: true });
  for (let x = 4; x <= 36; x += 3) fleck(g, [[x, 17], [x, 18]], '3');
  // Hut
  L(g, t => { ell(t, 20, 14, 19.4, 12.6, '1'); rect(t, 0, 16, 39, 39, '.'); }, { sh: 2 });
  spot(g, 10, 8, 3.6, 2.6); spot(g, 21, 5, 3.2, 2.2); spot(g, 31, 9, 3, 2.3); spot(g, 16, 12, 2.2, 1.6); spot(g, 26, 13, 2, 1.5); spot(g, 5, 13, 1.6, 1.3); spot(g, 36, 13, 1.3, 1.1);
  // Sporenwolke
  [[1, 1], [4, 0], [37, 1], [39, 4], [0, 5], [34, 0], [38, 18], [1, 18], [39, 22], [0, 21]].forEach(p => put(g, p[0], p[1], '3'));
  patch(g, 0, 23, [' 3 ', '303', ' 3 ']); patch(g, 37, 24, [' 3 ', '303', ' 3 ']); patch(g, 0, 8, ['33', '33']); patch(g, 38, 8, ['33', '33']);
  // grimmiges Gesicht mit buschigen Brauen
  patch(g, 12, 20, ['3333   ', ' 33333 ', '    333']); patch(g, 21, 20, ['   3333', ' 33333 ', '333    ']);
  patch(g, 14, 23, ['333', '303', '333']); patch(g, 23, 23, ['333', '303', '333']);
  patch(g, 15, 27, [' 33333333 ', '3 0 33 0 3', ' 33333333 ']);
});

// =====================================================================
//  BACK 28x28 (Rückansicht, wird im Kampf 2x gezeigt)
// =====================================================================

S('mon_nebling_back', 28, 28, g => {
  patch(g, 1, 2, DROP_S); patch(g, 24, 4, DROP); patch(g, 0, 19, DROP_S);
  L(g, t => {
    ell(t, 14, 11, 9, 7, '0'); ell(t, 7, 12, 4.2, 4.6, '0'); ell(t, 21, 12, 4.2, 4.6, '0'); ell(t, 10.5, 6, 4.8, 4, '0'); ell(t, 17.5, 5.5, 4.5, 3.8, '0');
    poly(t, [[4, 14], [4, 19], [6, 23], [8, 19], [11, 24], [13, 20], [16, 26], [18, 21], [21, 27], [25, 27], [26, 24], [23, 23], [22, 19], [24, 14]], '0');
  }, { sh: 2, hl: 0 });
  mcurve(g, [[10, 9], [13, 7], [16, 8], [17, 11], [15, 13], [12, 12]], '1');
  mcurve(g, [[7, 17], [8, 20]], '1'); mcurve(g, [[12, 18], [12, 21]], '1'); mcurve(g, [[17, 19], [18, 23]], '1');
  dither(g, 18, 21, 26, 27, '1', '0', 0);
  patch(g, 13, 1, [' 3 ', '303', ' 3 ']);
});

S('mon_orakli_back', 28, 28, g => {
  patch(g, 0, 1, SPARK_S); patch(g, 24, 10, SPARK_S); put(g, 2, 13, '3'); put(g, 25, 2, '3');
  L(g, t => stroke(t, [[3, 24], [1, 27]], 0.9, 1.2, '1')); L(g, t => stroke(t, [[25, 24], [27, 27]], 0.9, 1.2, '1'));
  L(g, t => ell(t, 14, 24.3, 11.5, 3.2, '2'), { sh: 1 });
  mcurve(g, [[4, 23], [9, 22], [14, 22], [19, 22], [24, 23]], '1');
  L(g, t => poly(t, [[9, 19], [19, 19], [21, 23], [7, 23]], '1'), { sh: 1 });
  L(g, t => { ell(t, 14, 11.5, 9, 9, '1'); ell(t, 10.5, 13, 4.5, 4.5, '0'); ell(t, 17, 15, 3, 3, '0'); }, { sh: 2, hl: 0 });
  patch(g, 17, 10, SPARK_S); fleck(g, [[8, 17], [19, 17]], '3');
  // Kopftuch von hinten: grosses Dreieck mit Knoten und zwei Zipfeln
  L(g, t => { ell(t, 14, 11.5, 9.6, 9.6, '2'); rect(t, 0, 8, 27, 27, '.'); poly(t, [[7, 7], [21, 7], [14, 12]], '2'); }, { noShade: true });
  fleck(g, [[9, 4], [13, 3], [17, 4], [20, 6], [11, 6], [15, 6], [14, 9]], '0');
  L(g, t => ell(t, 14, 12.5, 1.7, 1.5, '2'), { noShade: true });
  L(g, t => { stroke(t, [[13, 14], [11, 17]], 1, 0.6, '2'); stroke(t, [[15, 14], [17, 17]], 1, 0.6, '2'); }, { noShade: true });
});

S('mon_schraubi_back', 28, 28, g => {
  L(g, t => stroke(t, [[8, 16], [4, 14], [2, 10]], 1.1, 1, '1')); L(g, t => ell(t, 2.2, 8.5, 1.9, 1.9, '0'));
  L(g, t => stroke(t, [[20, 16], [24, 18], [22, 21]], 1.1, 1, '1')); L(g, t => ell(t, 21.8, 21.6, 1.8, 1.7, '0'));
  L(g, t => poly(t, [[10, 11], [18, 11], [18, 21], [16, 24], [14.5, 27], [13.5, 27], [12, 24], [10, 21]], '1'), { sh: 2 });
  for (let y = 19; y <= 27; y += 3) { mcurve(g, [[9, y - 1], [19, y + 1]], '3'); mcurve(g, [[9, y], [19, y + 2]], '0'); }
  L(g, t => poly(t, [[8, 14], [20, 14], [22, 16.5], [20, 19], [8, 19], [6, 16.5]], '0'), { sh: 1, hl: 0 });
  mcurve(g, [[11, 15], [11, 18]], '2'); mcurve(g, [[17, 15], [17, 18]], '2');
  L(g, t => { ell(t, 14, 7.5, 10, 6.8, '1'); rect(t, 0, 12, 27, 27, '.'); rect(t, 11, 0, 16, 2, '.'); }, { sh: 2 });
  mcurve(g, [[5, 10], [23, 10]], '2');
  rect(g, 11, 1, 16, 2, '2');
  fleck(g, [[8, 6], [9, 5], [10, 5]], '0');
});

S('mon_bohrox_back', 28, 28, g => {
  // Blick nach rechts oben: heller Kopf und Bohrer ragen rechts über den Panzer hinaus
  L(g, t => ell(t, 5, 25, 3.6, 2, '2')); L(g, t => ell(t, 15, 26, 3.6, 1.8, '2'));
  L(g, t => stroke(t, [[21, 8.5], [27.4, 1.5]], 4.2, 0.3, '0', { band: { c: '2', every: 2.6, w: 1.1 } }), { noShade: true });
  L(g, t => ell(t, 19, 11.5, 5.8, 5.8, '0'), { sh: 1, hl: 0 });
  L(g, t => { ell(t, 19, 11.5, 6.3, 6.3, '2'); rect(t, 0, 0, 27, 6, '.'); rect(t, 20, 0, 27, 27, '.'); rect(t, 0, 13, 27, 27, '.'); }, { noShade: true });
  L(g, t => ell(t, 10.5, 15.5, 10, 9.5, '1'), { sh: 2 });
  mcurve(g, [[7, 7], [5, 12], [6, 20], [8, 24]], '3'); mcurve(g, [[14, 7], [15, 12], [15, 20], [13, 24]], '3'); mcurve(g, [[2, 14], [19, 14]], '3');
  [[3, 10], [10, 9], [17, 10], [3, 17], [10, 17], [17, 18], [10, 22]].forEach(p => rivet(g, p[0], p[1]));
  fleck(g, [[8, 8], [9, 7], [10, 7]], '0');
  L(g, t => ell(t, 22, 25, 3.4, 2, '2'));
  patch(g, 23, 26, ['0 0 0']);
});

S('mon_pilzling_back', 28, 28, g => {
  L(g, t => ell(t, 10.5, 26, 2.8, 1.5, '1')); L(g, t => ell(t, 17.5, 26, 2.8, 1.5, '1'));
  L(g, t => stroke(t, [[8, 20], [5, 22]], 1.3, 1.1, '0'), { hl: 0 }); L(g, t => stroke(t, [[20, 20], [23, 18]], 1.3, 1.1, '0'), { hl: 0 });
  L(g, t => { ell(t, 14, 20.5, 6.5, 5.2, '0'); rect(t, 9, 13, 19, 18, '0'); }, { sh: 2, hl: 0 });
  L(g, t => ell(t, 14, 13.5, 11.2, 2.6, '2'), { noShade: true });
  for (let x = 5; x <= 23; x += 3) fleck(g, [[x, 14], [x, 15]], '3');
  L(g, t => { ell(t, 14, 12, 12, 10.5, '1'); rect(t, 0, 14, 27, 27, '.'); }, { sh: 2 });
  spot(g, 8, 6, 2.4, 1.9); spot(g, 17, 4, 2, 1.6); spot(g, 21, 9, 2.1, 1.7); spot(g, 13, 9, 1.9, 1.5); spot(g, 4, 11, 1.3, 1.1);
  mcurve(g, [[12, 19], [13, 23]], '1'); mcurve(g, [[16, 18], [16, 22]], '1');
});

S('mon_fungor_back', 28, 28, g => {
  L(g, t => ell(t, 9.5, 26.2, 3.6, 1.6, '1')); L(g, t => ell(t, 18.5, 26.2, 3.6, 1.6, '1'));
  L(g, t => { stroke(t, [[7, 15], [3, 18], [3, 22]], 2, 1.7, '1'); ell(t, 3.2, 23.2, 2.4, 2, '1'); }, { sh: 1 });
  L(g, t => { stroke(t, [[21, 15], [25, 18], [25, 22]], 2, 1.7, '1'); ell(t, 24.8, 23.2, 2.4, 2, '1'); }, { sh: 1 });
  dither(g, 0, 14, 6, 25, '1', '2', 0); dither(g, 22, 14, 27, 25, '1', '2', 1);
  L(g, t => poly(t, [[8, 11], [20, 11], [21.5, 21], [20, 25], [8, 25], [6.5, 21]], '0'), { sh: 2, hl: 0 });
  dither(g, 7, 20, 21, 24, '0', '1', 0); mcurve(g, [[8, 20], [10, 19], [12, 20], [14, 19], [16, 20], [18, 19], [20, 20]], '2');
  mcurve(g, [[12, 13], [12, 18]], '1'); mcurve(g, [[16, 13], [16, 18]], '1');
  L(g, t => ell(t, 14, 11, 13.3, 2.7, '2'), { noShade: true });
  for (let x = 3; x <= 25; x += 3) fleck(g, [[x, 12], [x, 13]], '3');
  L(g, t => { ell(t, 14, 10, 13.6, 9, '1'); rect(t, 0, 11, 27, 27, '.'); }, { sh: 2 });
  spot(g, 7, 5, 2.6, 1.9); spot(g, 15, 3, 2.3, 1.6); spot(g, 22, 6, 2.1, 1.6); spot(g, 11, 8, 1.6, 1.2); spot(g, 18, 8, 1.5, 1.1); spot(g, 3, 9, 1.1, 0.9);
  [[0, 1], [27, 2], [1, 14], [26, 13], [3, 0]].forEach(p => put(g, p[0], p[1], '3'));
});

// =====================================================================
//  ICONS 16x16
// =====================================================================

S('mon_nebling_icon', 16, 16, g => {
  L(g, t => {
    ell(t, 7.5, 6, 5.5, 4.5, '0'); ell(t, 4, 7, 2.6, 2.8, '0'); ell(t, 11, 7, 2.6, 2.8, '0');
    poly(t, [[2, 8], [2, 11], [4, 13], [5, 11], [7, 14], [8, 11], [10, 14], [13, 15], [14, 13], [12, 12], [13, 8]], '0');
  }, { sh: 1, hl: 0 });
  patch(g, 4, 4, ['33 ', '303', '333']); patch(g, 9, 4, ['33 ', '303', '333']);
  patch(g, 6, 9, ['3  3', ' 33 ']);
  patch(g, 13, 1, [' 3 ', '303', ' 3 ']); put(g, 0, 3, '3');
});

S('mon_orakli_icon', 16, 16, g => {
  L(g, t => ell(t, 7.5, 13.6, 6.5, 2, '2'), { sh: 1 });
  L(g, t => { ell(t, 7.5, 7.5, 5.6, 5.6, '1'); ell(t, 6, 6, 3, 2.6, '0'); }, { sh: 1, hl: 0 });
  L(g, t => { ell(t, 7.5, 7.5, 6, 6, '2'); rect(t, 0, 5, 15, 15, '.'); }, { noShade: true });
  fleck(g, [[5, 3], [8, 2], [10, 4]], '0');
  L(g, t => ell(t, 13, 4.5, 1.2, 1.2, '2'), { noShade: true });
  patch(g, 4, 7, ['33', '33']); patch(g, 9, 7, ['33', '33']); fleck(g, [[4, 7], [9, 7]], '0');
  patch(g, 6, 10, ['3  3', ' 33 ']);
  put(g, 0, 1, '3'); patch(g, 13, 9, [' 3 ', '303', ' 3 ']);
});

S('mon_schraubi_icon', 16, 16, g => {
  L(g, t => stroke(t, [[4, 10], [2, 8]], 0.8, 0.8, '1')); L(g, t => stroke(t, [[11, 10], [13, 12]], 0.8, 0.8, '1'));
  L(g, t => poly(t, [[5, 8], [10, 8], [10, 12], [8, 15], [7, 15], [5, 12]], '1'), { sh: 1 });
  mcurve(g, [[5, 12], [10, 11]], '3'); mcurve(g, [[5, 14], [10, 13]], '3');
  L(g, t => poly(t, [[4, 9], [11, 9], [12, 10], [11, 11], [4, 11], [3, 10]], '0'), { sh: 1, hl: 0 });
  L(g, t => { ell(t, 7.5, 4.5, 6.5, 4.5, '1'); rect(t, 0, 8, 15, 15, '.'); }, { sh: 1 });
  patch(g, 6, 0, ['3333', '3223']);
  patch(g, 4, 3, ['33 ', '303', '333']); patch(g, 9, 4, ['333', ' 3 ']);
  patch(g, 6, 6, ['3333', ' 22 ']);
});

S('mon_bohrox_icon', 16, 16, g => {
  L(g, t => ell(t, 12, 14, 2.4, 1.2, '2')); L(g, t => ell(t, 7.5, 14.3, 2.2, 1, '2'));
  L(g, t => ell(t, 10.5, 8, 5, 5.5, '1'), { sh: 1 });
  mcurve(g, [[10, 3], [9, 8], [10, 13]], '3'); mcurve(g, [[9, 8], [15, 8]], '3');
  rivet(g, 12, 5); rivet(g, 12, 10);
  L(g, t => ell(t, 5, 7.5, 3.6, 3.6, '0'), { sh: 1, hl: 0 });
  L(g, t => { ell(t, 5, 7.5, 4, 4, '2'); rect(t, 0, 6, 15, 15, '.'); }, { noShade: true });
  L(g, t => stroke(t, [[3.8, 10.6], [0.3, 14.4]], 2.4, 0.3, '0', { band: { c: '2', every: 1.9, w: 0.8 } }), { noShade: true });
  patch(g, 3, 6, ['33', '03']); patch(g, 6, 6, ['33', '03']);
});

S('mon_pilzling_icon', 16, 16, g => {
  L(g, t => ell(t, 5.5, 14.4, 1.8, 1, '1')); L(g, t => ell(t, 9.5, 14.4, 1.8, 1, '1'));
  L(g, t => { ell(t, 7.5, 11, 4, 3.4, '0'); rect(t, 5, 7, 10, 10, '0'); }, { sh: 1, hl: 0 });
  L(g, t => { ell(t, 7.5, 7, 7.4, 6.2, '1'); rect(t, 0, 8, 15, 15, '.'); }, { sh: 1 });
  mcurve(g, [[1, 7], [14, 7]], '2');
  spot(g, 4.5, 3.5, 1.6, 1.3); spot(g, 10, 2.5, 1.3, 1); spot(g, 11.5, 5.5, 1.2, 1);
  patch(g, 5, 9, ['33', '33']); patch(g, 9, 10, ['33']); fleck(g, [[5, 9]], '0');
  patch(g, 6, 12, ['3   ', ' 333']);
});

S('mon_fungor_icon', 16, 16, g => {
  L(g, t => stroke(t, [[3, 10], [1, 12], [1, 14]], 1.2, 1.1, '2'), { noShade: true }); L(g, t => stroke(t, [[12, 10], [14, 12], [14, 14]], 1.2, 1.1, '2'), { noShade: true });
  L(g, t => poly(t, [[4, 7], [11, 7], [12, 13], [11, 15], [4, 15], [3, 13]], '0'), { sh: 1, hl: 0 });
  L(g, t => { ell(t, 7.5, 6.5, 7.6, 6, '1'); rect(t, 0, 8, 15, 15, '.'); }, { sh: 1 });
  mcurve(g, [[1, 7], [14, 7]], '2');
  spot(g, 4, 3.5, 1.7, 1.2); spot(g, 9.5, 2.5, 1.5, 1.1); spot(g, 12, 5.5, 1.1, 0.9);
  patch(g, 4, 9, ['333 ', ' 33 ']); patch(g, 8, 9, [' 333', ' 33 ']);
  patch(g, 5, 12, ['333333', ' 0  0 ']);
  put(g, 0, 0, '3'); put(g, 15, 1, '3');
});

// ---------- Selbstprüfung ----------
function validate() {
  const errs = [];
  for (const k in sprites) {
    const s = sprites[k], want = /_front$/.test(k) ? 40 : /_back$/.test(k) ? 28 : 16;
    if (s.w !== want || s.h !== want || s.px.length !== s.h) errs.push(k + ': Masse ' + s.w + 'x' + s.h + ' (' + s.px.length + ' Zeilen)');
    s.px.forEach((r, i) => { if (r.length !== s.w) errs.push(k + ': Zeile ' + i + ' hat Länge ' + r.length); if (/[^.0123]/.test(r)) errs.push(k + ': Zeile ' + i + ' enthält ungültige Zeichen'); });
  }
  return errs;
}
{ const e = validate(); if (e.length) throw new Error('art_mon3c: ' + e.join('; ')); }

module.exports = { sprites, validate };
