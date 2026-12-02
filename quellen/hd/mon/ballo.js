// BALLO (Nr. 78, Plastik/Flug): Ballonhund – Hund aus rosa Modellierballons: lange Schnauze mit Ballonknoten an der
// Nase, runder Kopf, zwei Ballonohren, Würstchenkörper, vier Ballonbeine, Schwanz mit Knoten und Kringelschnur.
// Glänzend mit Lichtstreifen, kleine Verdrehungen an den Übergängen.
'use strict';
const PINK = ['#fff0f8', '#f772b2', '#dc4890', '#a82a6e', '#6a1446'], PINKD = ['#f088bc', '#cc4a8c', '#ac3472', '#802258', '#52103a'];
// Ballonsegment zwischen zwei Punkten (Würstchen mit runden Enden), Glanzstreifen oben links
function seg(P, m, a, b, r, opt) {
  const cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2, L = Math.hypot(b[0] - a[0], b[1] - a[1]) / 2 + r * 0.35, ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const id = P.begin(m, Object.assign({ round: r * 0.95 }, opt || {})).ell(cx, cy, L, r, ang).end();
  shine(P, cx, cy, L, r, ang);
  return id;
}
// Glanzstreifen auf einem Ballon (auf der Lichtseite)
function shine(P, cx, cy, L, r, ang) {
  const c = Math.cos(ang), s = Math.sin(ang), nx = -s, ny = c, side = (nx * -0.55 + ny * -0.8) > 0 ? 1 : -1, o = r * 0.48 * side;
  const p = t => [cx + c * L * t + nx * o, cy + s * L * t + ny * o];
  P.dStroke([p(-0.6), p(-0.1), p(0.35)], Math.max(1, r * 0.2), Math.max(0.6, r * 0.1), '#ffb8dc');
  P.dStroke([p(-0.52), p(-0.12), p(0.2)], Math.max(0.6, r * 0.11), 0.5, '#ffffff');
  const q = [cx + c * L * 0.55 + nx * o * 0.8, cy + s * L * 0.55 + ny * o * 0.8]; P.dEll(q[0], q[1], Math.max(0.7, r * 0.09), Math.max(0.7, r * 0.09), '#ffffff');
}
function ball(P, m, x, y, r) { const id = P.begin(m, { round: r * 0.95 }).ell(x, y, r, r * 0.96).end(); P.dEll(x - r * 0.42, y - r * 0.5, r * 0.3, r * 0.17, '#ffb8dc', -0.7); P.dEll(x - r * 0.44, y - r * 0.52, r * 0.17, r * 0.09, '#ffffff', -0.7); P.dEll(x - r * 0.1, y - r * 0.66, r * 0.06, r * 0.06, '#ffffff'); return id; }
// Ballonknoten (Mundstück) mit Wulst
function knot(P, m, x, y, ang, k) {
  const c = Math.cos(ang), s = Math.sin(ang), T = (u, v) => [x + c * u * k - s * v * k, y + s * u * k + c * v * k];
  P.begin(m, { round: 2, noShadow: true }).poly([T(-3, -2.6), T(4, -1.4), T(6.5, -2.6), T(6.5, 2.6), T(4, 1.4), T(-3, 2.6)]).end();
  P.begin(m, { round: 2, noShadow: true }).ell(...T(8, 0), 2.4 * k, 3.2 * k, ang).end();
  P.dStroke([T(1, -1.2), T(3.5, -0.8)], 0.4, 0.4, '#ffffff');
}
module.exports = {
  size: 160,
  front(P, kind) {
    const pink = P.mat(PINK, { line: '#3a0c26', gloss: true, soft: 0.45 }), pinkD = P.mat(PINKD, { line: '#2e0a1e', gloss: true, soft: 0.45 });
    // Schwanz mit Knoten und Kringelschnur
    seg(P, pinkD, [124, 90], [140, 52], 10);
    knot(P, pinkD, 143.5, 46, -1.2, 1.1);
    P.dStroke([[147, 34], [150, 28], [146, 22], [150, 16], [154, 12], [152, 6]], 0.6, 0.5, '#8a6a9a');
    // ferne Beine
    seg(P, pinkD, [72, 108], [76, 148], 10.5);
    seg(P, pinkD, [122, 106], [128, 148], 10.5);
    // Körper
    seg(P, pink, [62, 96], [130, 96], 20);
    // nahe Beine
    seg(P, pink, [60, 108], [54, 150], 11.5);
    seg(P, pink, [112, 108], [108, 150], 11.5);
    // Hals
    seg(P, pink, [64, 88], [58, 66], 11);
    // fernes Ohr
    seg(P, pinkD, [70, 40], [84, 10], 10);
    // Kopf
    const head = ball(P, pink, 58, 52, 25);
    // nahes Ohr
    seg(P, pink, [46, 34], [34, 6], 10.5);
    // Schnauze nach links mit Knoten an der Nase
    seg(P, pink, [42, 66], [20, 76], 11.5);
    knot(P, pink, 17, 77.5, Math.PI + 0.42, 1.1);
    // Wangen
    P.onPiece(head, () => { P.dEll(42, 66, 5.5, 3.2, '#ff4a98'); P.dEll(78, 60, 4.5, 2.8, '#ff4a98'); });
    // Augen
    if (kind === 'b') { P.eyeClosed(48, 50, 8, 9, { line: '#3a0c26' }); P.eyeClosed(70, 47, 7, 8, { line: '#3a0c26' }); }
    else if (kind === 'h') { P.eyeHurt(48, 50, 7, 8, { side: 1, line: '#3a0c26' }); P.eyeHurt(70, 47, 6, 7, { side: -1, line: '#3a0c26' }); }
    else { P.eye(48, 49, 8, 10, '#3a2a7a', { line: '#3a0c26', lookX: -0.6 }); P.eye(70, 46, 7, 9.5, '#3a2a7a', { line: '#3a0c26', lookX: -0.6 }); }
    // Mund an der Schnauze
    if (kind === 'h') { P.dEll(32, 82, 4.5, 3.4, '#3a0c26'); P.dEll(32, 83, 2.6, 1.5, '#ff8ab8'); P.dEll(88, 32, 3, 4, '#7ab8ff'); P.dEll(88, 30, 1.5, 1.5, '#e8f4ff'); }
    else { P.dStroke([[22, 82], [28, 85], [35, 83]], 0.8, 0.8, '#3a0c26'); P.dEll(29, 86, 2.2, 1.3, '#ff8ab8'); }
  },
  back(P) {
    const pink = P.mat(PINK, { line: '#3a0c26', gloss: true, soft: 0.45 }), pinkD = P.mat(PINKD, { line: '#2e0a1e', gloss: true, soft: 0.45 });
    // Dreiviertel-Rückansicht: läuft nach rechts hinten weg
    // ferne Vorderbeine
    seg(P, pinkD, [86, 76], [90, 108], 8); seg(P, pinkD, [102, 72], [108, 104], 8);
    // Kopf mit Ohren (fern, rechts oben)
    seg(P, pinkD, [96, 34], [90, 6], 7.5);
    seg(P, pink, [108, 36], [118, 8], 8);
    ball(P, pink, 102, 46, 16);
    seg(P, pink, [112, 52], [124, 58], 7);
    // Hals und Körper diagonal
    seg(P, pink, [90, 70], [98, 54], 8.5);
    seg(P, pink, [40, 94], [94, 70], 18);
    // nahe Hinterbeine
    seg(P, pinkD, [60, 96], [62, 118], 10);
    seg(P, pink, [36, 98], [30, 119], 11);
    // Schwanz (vorne, nah)
    seg(P, pink, [32, 84], [18, 50], 9);
    knot(P, pink, 16, 45, -1.95, 1);
    P.dStroke([[12.5, 34], [8, 28], [12, 22], [6, 16], [8, 8]], 0.5, 0.4, '#8a6a9a');
  }
};
