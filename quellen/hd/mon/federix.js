// FEDERIX (Nr. 15, Normal/Flug): Greifvogel – Entwicklung von Piepsel. Stolzer Greif in Schieferblau: Hakenschnabel,
// langer Federschopf, heller Gesichtsfleck, gefleckter Bauch, erhobene Schwingen mit dunklen Schwungfedern, Fänge mit Krallen.
'use strict';
const BLUE = ['#c8e2fa', '#8cb6e6', '#5e8ece', '#3e68aa', '#28487e'], DARK = ['#5a7ac4', '#3a58a0', '#263e80', '#182a60', '#0e1a40'];
const CREAM = ['#ffffff', '#fffaf0', '#f6ead0', '#d8c4a0', '#a89070'], BEAK = ['#fff0b0', '#ffcc5a', '#f0a030', '#c07420', '#844c14'];
const TALON = ['#8a8a9a', '#5a5a6c', '#3a3a4a', '#262632', '#16161e'];
// Feder: Ansatz p, Richtung a (Grad), Länge l, Breite w; optional dunkle Spitze (Anteil tipF)
function feather(P, m, tipM, p, a, l, w, tipF, line) {
  const r = a * Math.PI / 180, dx = Math.cos(r), dy = Math.sin(r), nx = -dy, ny = dx, pt = (s, k) => [p[0] + dx * l * s + nx * w * k, p[1] + dy * l * s + ny * w * k];
  P.begin(m, { round: Math.max(2.5, w * 0.7), shadow: 3 }).poly([pt(0, -0.7), pt(0.3, -1), pt(0.75, -0.9), pt(0.93, -0.5), pt(1, 0), pt(0.93, 0.5), pt(0.75, 0.9), pt(0.3, 1), pt(0, 0.7)]).end();
  if (tipM) { const f = 1 - tipF; P.begin(tipM, { round: 2.5, noShadow: true }).poly([pt(f, -0.95), pt(0.93, -0.5), pt(1, 0), pt(0.93, 0.5), pt(f, 0.95)]).end(); }
  P.dStroke([pt(0.06, 0), pt(0.88, 0)], 0.5, 0.35, line || '#1e3476');
}
// Punkt auf einem Linienzug bei Anteil t
function along(pts, t) {
  const L = []; let tot = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L.push(d); tot += d; }
  let want = t * tot; for (let i = 1; i < pts.length; i++) { if (want <= L[i - 1] || i === pts.length - 1) { const f = Math.min(1, want / L[i - 1]); return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f]; } want -= L[i - 1]; }
  return pts[pts.length - 1];
}
// Schwinge entlang eines Flügelknochens: Schwungfedern (dunkle Spitzen), Armfedern, Deckfedern, Vorderkante
function wing(P, M, bone, a0, a1, L, k) {
  const row = (n, t0, t1, b0, b1, l0, l1, w, m, tip, tf, line) => { for (let i = 0; i < n; i++) { const f = i / (n - 1); feather(P, m, tip, along(bone, t0 + (t1 - t0) * f), b0 + (b1 - b0) * f, (l0 + (l1 - l0) * f) * k, w * k, tf, line); } };
  row(8, 0.1, 1, a0, a1, L[0], L[1], 6.5, M.wing, M.tip, 0.4, '#14245a');
  row(7, 0.06, 0.9, a0 - 6, a1 + 4, L[0] * 0.62, L[1] * 0.6, 7, M.wing2, null, 0, '#28467e');
  row(6, 0.02, 0.8, a0 - 12, a1 + 8, L[0] * 0.34, L[1] * 0.32, 7.5, M.cov, null, 0, '#3e68aa');
  P.begin(M.wing2, { round: 4, noShadow: true }).stroke(bone.slice(0, 4), 5 * k, 3 * k).end();
}
module.exports = {
  size: 160,
  front(P, kind) {
    const blue = P.mat(BLUE, { line: '#0e1a3a' }), blueD = P.mat(BLUE.map((c, i) => BLUE[Math.min(4, i + 1)]), { line: '#0c1630' }), dark = P.mat(DARK, { line: '#080e26' });
    const cream = P.mat(CREAM, { line: '#4a3a24' }), beak = P.mat(BEAK, { line: '#3a1c06', gloss: true }), talon = P.mat(TALON, { line: '#0a0a10', gloss: true }), leg = P.mat(BEAK, { line: '#4a2a0a' });
    const M = { wing: P.mat(BLUE.map((c, i) => BLUE[Math.min(4, i + 1)]), { line: '#0c1630' }), wing2: P.mat(BLUE, { line: '#0e1a3a' }), cov: P.mat(['#e0f0ff', '#a8cdf0', '#7aa8dc', '#5682c0', '#3a5e98'], { line: '#0e1a3a' }), tip: P.mat(DARK, { line: '#080e26' }) };
    // --- ferne Schwinge (hinter dem Kopf, nach oben) ---
    wing(P, M, [[84, 76], [80, 60], [78, 46], [78, 38], [80, 33]], -170, -100, [19, 21], 1);
    // --- Schwanzfedern ---
    for (const [a, l] of [[34, 40], [22, 46], [10, 42]]) feather(P, dark, null, [106, 124], a, l, 7, 0, '#5a7ac4');
    for (const [a, l] of [[28, 30], [16, 32]]) feather(P, blue, null, [106, 124], a, l, 6.5, 0, '#3e68aa');
    // --- nahe Schwinge (rechts, erhoben) ---
    wing(P, M, [[96, 84], [104, 64], [110, 44], [114, 30], [116, 21]], 44, -22, [30, 36], 1);
    // --- Beine mit Fängen ---
    const foot = (x, m) => {
      P.begin(leg, { round: 2 }).stroke([[x, 130], [x, 144]], 3.4, 3).end();
      P.onPiece(P.mats.length - 1, () => { for (let y = 134; y < 144; y += 3) P.dStroke([[x - 2.5, y], [x + 2.5, y]], 0.4, 0.4, '#c07420'); });
      P.begin(leg, { round: 2 }).stroke([[x, 144], [x - 9, 148]], 2.4, 2).stroke([[x, 144], [x - 4, 150]], 2.4, 2).stroke([[x, 144], [x + 6, 149]], 2.2, 2).end();
      for (const [tx, ty, d] of [[x - 10, 148, -1], [x - 5, 150, -1], [x + 7, 149, 1]]) P.begin(talon, { round: 1.5, noShadow: true }).poly([[tx, ty - 2], [tx + d * 2.6, ty + 1], [tx + d * 1, ty + 4], [tx - d * 0.6, ty + 1.6]]).end();
    };
    foot(92, leg); foot(66, leg);
    // --- Körper ---
    const body = P.begin(blue).ell(80, 100, 31, 35).end();
    P.toneShift(body, (x, y) => Math.hypot(x - 72, y - 90) > 34, 1);
    const bel = P.begin(cream, { round: 14 }).poly([[56, 80], [64, 76], [76, 80], [86, 78], [94, 88], [96, 110], [90, 128], [76, 136], [62, 130], [52, 112], [50, 94]]).end();
    P.onPiece(bel, () => { for (const [x, y] of [[62, 92], [74, 90], [86, 96], [58, 106], [70, 104], [82, 110], [64, 120], [76, 122], [88, 120]]) { P.dPoly([[x - 3, y - 2], [x, y + 2.4], [x + 3, y - 2], [x, y - 0.4]], '#3e5a96'); } });
    // Federhosen
    for (const [x, y] of [[66, 126], [94, 124]]) { const t = P.begin(blue, { round: 8 }).ell(x, y, 11, 10).end(); P.onPiece(t, () => { for (const dx of [-5, 0, 5]) P.dStroke([[x + dx - 1, y + 4], [x + dx, y + 9]], 0.6, 0.4, '#3e68aa'); }); }
    // --- Kopf ---
    for (const [p, a, l, w] of [[[68, 30], -40, 30, 5.5], [[70, 36], -18, 32, 6], [[68, 42], 2, 28, 5.5]]) feather(P, dark, null, p, a, l, w, 0, '#5a7ac4');   // Schopf
    const head = P.begin(blue, { round: 15 }).ell(56, 50, 25, 21).end();
    P.toneShift(head, (x, y) => Math.hypot(x - 50, y - 42) > 24, 1);
    // heller Gesichtsfleck und Kehle
    P.begin(cream, { round: 7 }).poly([[34, 50], [46, 54], [58, 60], [66, 66], [62, 74], [50, 76], [38, 68], [32, 58]]).end();
    // Hakenschnabel
    const lo = kind === 'h' ? 4 : 0;
    P.begin(beak, { round: 3 }).poly([[38, 60], [28, 61 + lo], [22, 62 + lo], [28, 66 + lo], [38, 66]]).end();
    if (kind === 'h') { P.dPoly([[38, 58], [24, 61.5], [38, 62 + lo]], '#4a1010'); P.dEll(33, 62, 3, 1.4, '#e86a6a'); }
    P.begin(beak, { round: 5 }).poly([[42, 44], [32, 46], [22, 50], [14, 56], [12, 64], [16, 66], [18, 60], [26, 60], [40, 60], [46, 54]]).end();
    P.dPoly([[12, 62], [14, 57], [18, 59], [16, 66]], '#3a2a2a'); P.dEll(30, 51, 1.6, 1.1, '#844c14');
    P.dStroke([[20, 52], [34, 48]], 0.6, 0.4, '#fff6d0');
    // Augen: scharf, mit Brauenwulst
    const lid = P.mats[head].r[1];
    if (kind === 'b') { P.eyeClosed(42, 46, 4, 4.5, { line: '#0e1a3a' }); P.eyeClosed(60, 45, 7, 6, { line: '#0e1a3a' }); }
    else if (kind === 'h') { P.eyeHurt(42, 46, 3.6, 4.5, { side: 1, line: '#0e1a3a' }); P.eyeHurt(60, 45, 6.5, 6, { side: -1, line: '#0e1a3a' }); P.dEll(78, 40, 2.6, 3.4, '#9ad0ff'); P.dEll(77.5, 39, 1.2, 1.2, '#f0f8ff'); }
    else {
      P.eye(42, 46, 4, 5, '#f0b020', { line: '#0e1a3a', lookX: -0.8, iris: 0.9 }); P.eye(60, 45, 7, 7, '#f0b020', { line: '#0e1a3a', lookX: -0.8, iris: 0.86 });
      P.dPoly([[36, 38], [48, 38], [48, 42.5], [36, 40.5]], lid); P.dPoly([[52, 35], [70, 35], [70, 38], [52, 42.5]], lid);
      P.dStroke([[37, 40.8], [47.5, 42.6]], 1.1, 0.8, '#0e1a3a'); P.dStroke([[52.5, 42.4], [68.5, 38.2]], 1.4, 1, '#0e1a3a');
    }
  },
  back(P) {
    const blue = P.mat(BLUE, { line: '#0e1a3a' }), dark = P.mat(DARK, { line: '#080e26' }), cream = P.mat(CREAM, { line: '#4a3a24' }), leg = P.mat(BEAK, { line: '#4a2a0a' }), talon = P.mat(TALON, { line: '#0a0a10', gloss: true });
    const M = { wing: P.mat(BLUE.map((c, i) => BLUE[Math.min(4, i + 1)]), { line: '#0c1630' }), wing2: P.mat(BLUE, { line: '#0e1a3a' }), cov: P.mat(['#e0f0ff', '#a8cdf0', '#7aa8dc', '#5682c0', '#3a5e98'], { line: '#0e1a3a' }), tip: P.mat(DARK, { line: '#080e26' }) };
    // Schwingen weit ausgebreitet
    wing(P, M, [[54, 68], [44, 58], [36, 50], [30, 45], [26, 42]], 116, 190, [30, 26], 0.85);
    wing(P, M, [[74, 68], [84, 58], [92, 50], [98, 45], [102, 42]], 64, -10, [30, 26], 0.85);
    // Schwanzfedern
    for (const [a, l] of [[70, 26], [90, 30], [110, 26]]) feather(P, dark, null, [64, 96], a, l, 6.5, 0, '#5a7ac4');
    for (const [a, l] of [[80, 22], [100, 22]]) feather(P, blue, null, [64, 96], a, l, 6, 0, '#3e68aa');
    // Fänge
    for (const x of [50, 78]) { P.begin(leg, { round: 2 }).stroke([[x, 106], [x, 116]], 2.8, 2.4).end(); for (const d of [-1, 1]) P.begin(talon, { round: 1.5, noShadow: true }).poly([[x + d * 2, 116], [x + d * 7, 118], [x + d * 6, 122], [x + d * 2, 119]]).end(); }
    // Rücken
    const body = P.begin(blue).ell(64, 82, 24, 26).end();
    P.toneShift(body, (x, y) => Math.hypot(x - 58, y - 74) > 24, 1);
    P.onPiece(body, () => { for (const [x, y] of [[56, 74], [72, 74], [64, 86], [54, 94], [74, 94]]) P.dPoly([[x - 4, y - 2], [x, y + 3], [x + 4, y - 2], [x, y]], '#3e68aa'); });
    // Kopf mit Schopf
    for (const [a, l] of [[60, 26], [90, 28], [120, 26]]) feather(P, dark, null, [64, 46], a, l, 5, 0, '#5a7ac4');
    const head = P.begin(blue, { round: 14 }).ell(64, 42, 18, 16).end();
    P.toneShift(head, (x, y) => Math.hypot(x - 60, y - 36) > 17, 1);
    for (const [p, a, l] of [[[64, 30], -90, 18], [[58, 32], -116, 16], [[70, 32], -64, 16]]) feather(P, dark, null, p, a, l, 4.5, 0, '#5a7ac4');
  }
};
