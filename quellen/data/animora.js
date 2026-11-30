// Die Monster heissen im Spiel offiziell ANIMORA (Mehrzahl: ANIMORAS). Die Quelltexte (content.js, maps.js) schreiben "Monster";
// beim Bauen wird hier umbenannt. Einzahl ("ein Monster", "das wilde Monster") -> Animora, sonst (Mehrzahl, Genitiv "Monsters",
// Dativ "Monstern") -> Animoras. Zusammensetzungen: Monsterspeicher -> Animora-Speicher, Geist-Monster -> Geist-Animoras.
'use strict';
const SING = /^(ein|kein|dein|mein|sein|ihr|euer|unser|das|dem|einem|keinem|deinem|meinem|seinem|ihrem|diesem|jedem|jedes|dieses|welches|manches|einen|pro|je|vom|zum|im|am|beim|ans|ins|aufs)$/i;
const DET_SING = /^(ein|kein|dein|mein|sein|ihr|das|dem|einem|keinem|deinem|meinem|seinem|ihrem|diesem|jedem|jedes|dieses|einen|vom|zum|im|am|beim|ins|ans)$/i;
const words = s => s.split(/[\s"'(«»„“]+/).filter(Boolean);
function singular(before) {            // before = Text vor dem Wort
  const w = words(before.replace(/[.,;:!?…]+\s*$/, m => /[.!?…:]/.test(m) ? ' § ' : ' ')), p1 = (w[w.length - 1] || '').replace(/[.,;:!?]+$/, ''), p2 = (w[w.length - 2] || '').replace(/[.,;:!?]+$/, '');
  if (p1 === '§' || !p1) return false;                       // Satzanfang: "Monster sind ..." -> Mehrzahl
  if (SING.test(p1)) return true;
  if (/(es|em)$/.test(p1) && !/^(alles|vieles|dieses|jenes)$/i.test(p1) && p1.length > 3) return true;      // wildes, starkem ...
  if (/en$/.test(p1) && DET_SING.test(p2)) return true;                                                      // "einem wilden Monster"
  if (/e$/.test(p1) && /^(das|dieses|jedes)$/i.test(p2)) return true;                                        // "das wilde Monster"
  return false;
}
function animora(s) {
  if (typeof s !== 'string' || !/monster/i.test(s)) return s;
  // Zusammensetzungen mit Monster vorn
  s = s.replace(/Monster(speicher|lexikon|arten|art|team|liste|name|namen|fang|freund|freunde|kampf|kämpfe)(s?)/g, (m, r, e) => 'Animora-' + r[0].toUpperCase() + r.slice(1) + e);
  s = s.replace(/MONSTER(SPEICHER|LEXIKON)/g, (m, r) => 'ANIMORA-' + r);
  // Zusammensetzungen mit Monster hinten: "Geist-Monster", "Wassermonster"
  s = s.replace(/([A-Za-zÄÖÜäöüß]+)(-M|m)onster(n|s)?(?![a-zäöü])/g, (m, a, sep, suf, off, all) => a + '-' + (!suf && singular(all.slice(0, off)) ? 'Animora' : 'Animoras'));
  s = s.replace(/(MONSTER|Monster)(n|N|s|S)?(?![a-zäöüA-ZÄÖÜ])/g, (m, w, suf, off, all) => { const up = w === 'MONSTER', one = !suf && singular(all.slice(0, off)); return up ? (one ? 'ANIMORA' : 'ANIMORAS') : (one ? 'Animora' : 'Animoras'); });
  return s;
}
const SKIP = new Set(['id', 'species', 'item', 'map', 'sprite', 'charset', 'trainer', 'flag', 'quest', 'gym', 'k', 'to', 'move', 'type', 'cat', 'anim', 'sfx', 'song', 'toMap', 'kind_', 'front', 'back', 'icon']);
function walk(o, log, where) {
  if (Array.isArray(o)) { o.forEach((x, i) => { if (typeof x === 'string') { const n = animora(x); if (n !== x) { if (log) log.push([where, x, n]); o[i] = n; } } else walk(x, log, where); }); return; }
  if (!o || typeof o !== 'object') return;
  for (const k of Object.keys(o)) { const v = o[k]; if (typeof v === 'string') { if (SKIP.has(k)) continue; const n = animora(v); if (n !== v) { if (log) log.push([where + '.' + k, v, n]); o[k] = n; } } else if (k !== 'sprites' && k !== 'layers' && k !== 'songs' && k !== 'sfx' && k !== 'font') walk(v, log, where + (o.id ? '[' + o.id + ']' : '') ); }
}
module.exports = { animora, walk };
