// LOHWOLF (Nr. 2, Feuer): Feuerwolf – Entwicklung von Glutwelp. Steht auf vier Beinen, spitze Ohren, kräftige Schnauze,
// lodernde Flammenmähne vom Scheitel über Nacken und Rücken, Flammenschweif, cremefarbener Latz, dunkelrote Flammenzeichnung.
'use strict';
const FLAME = ['#ffffff', '#fffbd0', '#fff07a', '#ffd040', '#ffa42a'], DEEP = ['#ffe890', '#ffc040', '#ff9628', '#ec5a1c', '#b02c16'];
const CORE = '#ffffff', FUR = ['#ffcf90', '#fa9a48', '#e6742c', '#b44a22', '#782c18'], FURD = ['#f0a060', '#d8703a', '#bc5428', '#8e3a1e', '#5e2214'];
// Flammenzunge: Ansatz (x, y), Richtung a (Grad, -90 = oben), Länge l, Breite w, Krümmung c (Spitze biegt nach hinten)
function tongue(P, x, y, a, l, w, c, draw) {
  const r = a * Math.PI / 180, dx = Math.cos(r), dy = Math.sin(r), nx = -dy, ny = dx, L = [], R = [];
  for (let i = 0; i <= 10; i++) {
    const s = i / 10, hw = w * Math.pow(1 - s, 0.8) * (0.9 + 0.4 * Math.sin(Math.PI * s * 0.9)), off = c * l * (s * s * 1.1 - 0.1 * Math.sin(Math.PI * s)), bx = x + dx * l * s + nx * off, by = y + dy * l * s + ny * off;
    L.push([bx - nx * hw, by - ny * hw]); R.push([bx + nx * hw, by + ny * hw]);
  }
  const pts = L.concat(R.reverse()); if (draw) draw(pts); else P.poly(pts);
}
// Flammenbüschel in zwei Lagen (dunkelrot aussen, gelb innen) plus heller Kern
function fire(P, deep, flame, list) {
  P.begin(deep, { round: 9 }); for (const t of list) tongue(P, ...t); P.end();
  P.begin(flame, { round: 7, shadow: 2 }); for (const t of list) tongue(P, t[0] + 1, t[1] + 3, t[2] + 2, t[3] * 0.56, t[4] * 0.6, t[5] * 0.8); P.end();
  for (const t of list) tongue(P, t[0] + 1.5, t[1] + 4, t[2] + 2, t[3] * 0.24, t[4] * 0.26, t[5] * 0.5, pts => P.dPoly(pts, CORE));
}
module.exports = {
  size: 160,
  front(P, kind) {
    const fur = P.mat(FUR, { line: '#3e120a' }), furD = P.mat(FURD, { line: '#341008' }), cream = P.mat('#ffe9c4', { line: '#6a3418', hl: 0.7 }), creamD = P.mat('#ecc89a', { line: '#5a2a14' });
    const ear = P.mat('#9c2f22', { line: '#2a0c08' }), deep = P.mat(DEEP, { line: '#8a240a', gloss: true, soft: 0.75 }), flame = P.mat(FLAME, { line: '#e07a1a', gloss: true, soft: 0.6, noOutline: true });
    // --- Flammenschweif (hinten rechts) ---
    P.begin(fur).stroke([[124, 100], [134, 92], [136, 80]], 9, 8).end();
    fire(P, deep, flame, [[136, 84, -94, 50, 13, 0.4], [130, 86, -126, 30, 10, 0.4], [141, 86, -70, 28, 9, -0.3]]);
    // --- ferne Beine (dunkler) ---
    P.begin(furD).stroke([[82, 110], [80, 130], [80, 146]], 8.5, 6.5).end();
    P.begin(furD).stroke([[112, 108], [118, 126], [114, 140], [114, 146]], 9, 6.5).end();
    P.begin(creamD).ell(78, 150, 9.5, 5.5).end(); P.begin(creamD).ell(113, 150, 9.5, 5.5).end();
    // --- Rumpf und Schenkel ---
    const body = P.begin(fur).ell(100, 100, 38, 25, -0.08).end();
    P.toneShift(body, (x, y) => y > 112, 1);
    const haunch = P.begin(fur, { round: 14 }).ell(124, 102, 19, 21, -0.2).end();
    P.onPiece(body, () => { for (const z of [[[86, 84], [96, 92], [90, 98], [102, 106]], [[102, 82], [110, 90], [104, 96], [114, 102]]]) P.dStroke(z, 2.8, 1, '#9c2f22'); });
    P.onPiece(haunch, () => { P.dStroke([[118, 88], [128, 96], [122, 102], [134, 110]], 3, 1, '#9c2f22'); });
    // --- nahe Beine ---
    P.begin(fur).stroke([[130, 112], [138, 128], [133, 140], [133, 146]], 10, 7).end();
    P.begin(fur).stroke([[64, 106], [62, 128], [62, 146]], 10.5, 7.5).end();
    P.begin(cream).ell(59, 150, 11, 6).end(); P.begin(cream).ell(132, 150, 11, 6).end();
    for (const x of [53, 59, 65, 126, 132, 138]) P.dStroke([[x, 146], [x, 152]], 0.6, 0.6, '#9a5a30');
    for (const x of [51, 57, 63]) P.dStroke([[x, 155], [x - 1, 156]], 0.6, 0.6, '#3a1a10');
    // --- Brust: zottiger cremefarbener Latz ---
    P.begin(cream, { round: 10 }).poly([[48, 66], [62, 72], [74, 68], [84, 80], [82, 94], [78, 106], [74, 118], [70, 110], [66, 120], [61, 110], [55, 116], [52, 104], [46, 94], [44, 80]]).end();
    for (const z of [[[58, 86], [62, 94]], [[68, 96], [70, 104]], [[54, 98], [56, 106]], [[74, 82], [76, 90]]]) P.dStroke(z, 0.6, 0.4, '#d8a878');
    // --- Flammenmähne vom Nacken über den Rücken ---
    fire(P, deep, flame, [[108, 82, -58, 34, 12, 0.45], [96, 76, -70, 46, 14, 0.45], [84, 68, -80, 50, 14, 0.45], [74, 58, -88, 44, 13, 0.45]]);
    // --- Kopf ---
    P.begin(furD, { round: 5 }).poly([[34, 48], [26, 14], [32, 14], [54, 38]]).end();                                      // fernes Ohr
    P.dPoly([[36, 42], [30, 20], [33, 20], [46, 38]], '#7a2418');
    const head = P.begin(fur, { round: 15 }).ell(56, 56, 24, 21).end();
    P.toneShift(head, (x, y) => y > 68, 1);
    const snout = P.begin(fur, { round: 10 }).poly([[44, 48], [30, 52], [16, 56], [8, 62], [10, 70], [26, 72], [44, 72], [54, 64]]).end();
    P.begin(cream, { round: 6 }).poly([[12, 70], [26, 74], [42, 74], [52, 72], [48, 80], [34, 82], [20, 78]]).end();      // Unterkiefer
    // Wangenfell (gezackt, cremefarben)
    P.begin(cream, { round: 7 }).poly([[50, 64], [62, 66], [74, 62], [84, 68], [76, 72], [84, 78], [72, 78], [74, 86], [64, 80], [56, 84], [50, 74]]).end();
    // Flammenschopf auf der Stirn
    fire(P, deep, flame, [[60, 40, -96, 28, 10, 0.45], [68, 42, -76, 24, 8, 0.4], [52, 42, -112, 18, 7, 0.4]]);
    // nahes Ohr mit Innenseite
    P.begin(fur, { round: 6 }).poly([[64, 40], [74, 8], [80, 10], [88, 42], [76, 46]]).end();
    P.begin(ear, { round: 4, noShadow: true }).poly([[69, 38], [75, 15], [79, 17], [82, 40]]).end();
    P.dStroke([[76, 22], [77, 32]], 0.8, 0.5, '#c85a40');
    P.onPiece(snout, () => P.dStroke([[20, 57], [42, 51]], 0.9, 0.5, '#f8a868'));
    // Nase und Maul
    P.dEll(10, 63, 5, 4, '#24100c'); P.dEll(8.5, 61.5, 1.8, 1.1, '#8a6a6a');
    if (kind === 'h') { P.dPoly([[14, 71], [36, 72], [46, 74], [36, 82], [20, 78]], '#3a1008'); P.dEll(30, 78, 6, 2.5, '#e86a6a'); P.dPoly([[20, 72], [22, 76], [24, 72]], '#ffffff'); }
    else { P.dStroke([[12, 70], [28, 73], [46, 71]], 0.85, 0.85, '#3a1410'); P.dPoly([[22, 72], [24, 76.5], [26, 72.5]], '#ffffff'); P.dStroke([[46, 71], [49, 69]], 0.8, 0.6, '#3a1410'); }
    // Augen: mandelförmig, entschlossen (Oberlid schräg abgedeckt)
    const lidCol = P.mats[head].r[2];
    if (kind === 'b') { P.eyeClosed(39, 54, 5, 5, { line: '#2a0c08' }); P.eyeClosed(62, 54, 7, 6, { line: '#2a0c08' }); }
    else if (kind === 'h') { P.eyeHurt(39, 54, 4.5, 5, { side: 1, line: '#2a0c08' }); P.eyeHurt(62, 54, 6, 6, { side: -1, line: '#2a0c08' }); P.dEll(90, 52, 2.6, 3.4, '#7ab8ff'); P.dEll(89.5, 51, 1.2, 1.2, '#e8f4ff'); }
    else {
      P.eye(39, 54, 4.6, 5.6, '#e8a21e', { line: '#2a0c08', lookX: -0.8, iris: 0.9 }); P.eye(62, 54, 7, 7.4, '#e8a21e', { line: '#2a0c08', lookX: -0.8, iris: 0.86 });
      P.dPoly([[33, 46], [46, 46], [46, 50.5], [33, 49]], lidCol); P.dPoly([[53, 44], [72, 44], [72, 47], [53, 51]], lidCol);
      P.dStroke([[33.5, 49.2], [45, 50.6]], 1.1, 0.8, '#2a0c08'); P.dStroke([[53.5, 51], [70.5, 47]], 1.3, 0.9, '#2a0c08');
    }
    // Fellstriche
    for (const [a, b] of [[[76, 56], [80, 60]], [[96, 112], [100, 118]], [[136, 116], [138, 122]], [[30, 60], [36, 62]]]) P.dStroke([a, b], 0.6, 0.4, '#c05a22');
  },
  back(P) {
    const fur = P.mat(FUR, { line: '#3e120a' }), furD = P.mat(FURD, { line: '#341008' }), cream = P.mat('#ffe9c4', { line: '#6a3418' });
    const ear = P.mat('#9c2f22', { line: '#2a0c08' }), deep = P.mat(DEEP, { line: '#8a240a', gloss: true, soft: 0.75 }), flame = P.mat(FLAME, { line: '#e07a1a', gloss: true, soft: 0.6, noOutline: true });
    // Schweif (rechts, hochgestellt)
    P.begin(fur).stroke([[80, 102], [94, 98], [102, 86]], 7.5, 6.5).end();
    fire(P, deep, flame, [[102, 90, -88, 40, 11, 0.4], [96, 92, -124, 26, 8, 0.4], [108, 92, -60, 22, 8, -0.3]]);
    // Hinterbeine und Pfoten
    P.begin(furD).stroke([[42, 104], [40, 118]], 8, 7).end(); P.begin(furD).stroke([[86, 104], [88, 118]], 8, 7).end();
    P.begin(cream).ell(40, 121, 9, 4.5).end(); P.begin(cream).ell(88, 121, 9, 4.5).end();
    // Rumpf von hinten mit Schenkeln
    const body = P.begin(fur, { round: 24 }).ell(64, 98, 31, 19).ell(64, 80, 23, 18).end();
    P.toneShift(body, (x, y) => y > 108, 1);
    for (const s of [-1, 1]) P.dStroke([[64 + s * 14, 104], [64 + s * 20, 112], [64 + s * 28, 114]], 0.7, 0.5, '#b44a22');
    P.onPiece(body, () => { for (const s of [-1, 1]) { const z = [[64 + s * 18, 80], [64 + s * 25, 88], [64 + s * 19, 94], [64 + s * 27, 102]]; P.dStroke(z, 2.6, 1, '#9c2f22'); } });
    // Hals-/Brustfell, das seitlich hervorschaut
    P.begin(cream, { round: 6 }).poly([[38, 64], [42, 72], [36, 76], [44, 78], [42, 84], [52, 78], [76, 78], [86, 84], [84, 78], [92, 76], [86, 72], [90, 64], [64, 74]]).end();
    // Flammenmähne hinter dem Kopf (lodert seitlich und oben hervor) und den Rücken hinab
    fire(P, deep, flame, [[46, 70, -122, 26, 11, -0.3], [82, 70, -58, 26, 11, 0.3], [52, 56, -104, 34, 12, -0.3], [76, 56, -76, 34, 12, 0.3], [64, 50, -90, 38, 12, 0.2]]);
    fire(P, deep, flame, [[64, 102, -90, 20, 9, 0.2], [64, 88, -90, 22, 9, -0.25]]);
    // Kopf von hinten mit Ohren
    const head = P.begin(fur, { round: 16 }).ell(64, 54, 24, 20).poly([[42, 54], [36, 60], [44, 62], [38, 68], [48, 68], [64, 72], [80, 68], [90, 68], [84, 62], [92, 60], [86, 54]]).end();
    P.toneShift(head, (x, y) => y > 64, 1);
    P.onPiece(head, () => { for (const s of [-1, 1]) P.dStroke([[64 + s * 10, 60], [64 + s * 16, 64]], 0.7, 0.5, '#b44a22'); });
    for (const s of [-1, 1]) { P.begin(fur, { round: 6 }).poly([[64 + s * 8, 42], [64 + s * 22, 10], [64 + s * 27, 12], [64 + s * 24, 48]]).end(); P.begin(ear, { round: 3, noShadow: true }).poly([[64 + s * 14, 38], [64 + s * 22, 18], [64 + s * 23, 42]]).end(); }
    // Flammenschopf auf dem Scheitel
    fire(P, deep, flame, [[64, 46, -90, 32, 10, 0.35], [58, 48, -112, 22, 8, -0.3], [70, 48, -68, 22, 8, 0.3]]);
  }
};
