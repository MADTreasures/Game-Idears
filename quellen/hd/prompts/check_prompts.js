// Prüft alle Prompts: Bildaufbau-Regel vorhanden, nichts Verbotenes, keine Widersprüche, Länge
const P = require('./build_prompts.js'); const out = []; let n = 0;
const BAD = [[/\bleash/i, 1], [/\brope\b/i, 0], [/Z Z Z|"Z/, 0], [/ground shadow, only/, 0], [/fills most of the image/, 0], [/as if pulling/i, 0]];
for (const st of Object.keys(P.STYLES)) for (const d of P.data) {
  const all = [['vorne', P.front(d.s, P.STYLES[st])], ['hinten', P.back(d.s, P.STYLES[st], d.bk)], ['blinzeln', P.blink(d.s, P.STYLES[st])], ['getroffen', P.ouch(d.s, P.STYLES[st])]].concat((d.extra || []).map(x => [x.file, x.tpl.replace('%STYLE%', P.STYLES[st])]));
  for (const [k, t] of all) {
    n++;
    if (!t.includes(P.FRAME)) out.push(d.id + ' ' + k + ': Bildaufbau-Regel fehlt');
    if (!t.includes(P.STYLES[st])) out.push(d.id + ' ' + k + ': Stil fehlt');
    if (/%STYLE%/.test(t)) out.push(d.id + ' ' + k + ': Platzhalter übrig');
    for (const [re, max] of BAD) { const c = (t.match(new RegExp(re.source, 'gi')) || []).length; if (c > max) out.push(d.id + ' ' + k + ': ' + re + ' ' + c + 'x'); }
    if (/collar/i.test(t.replace('no dog collar', '').replace('stand-up collar', ''))) out.push(d.id + ' ' + k + ': collar');
    if (k === 'hinten' && /facing left/.test(t)) out.push(d.id + ' hinten: facing left');
    if (t.length > 1700) out.push(d.id + ' ' + k + ': lang ' + t.length);
  }
}
for (const st of Object.keys(P.STYLES)) for (const t of P.trainers) for (const x of t.slots) {
  n++; const txt = x.tpl.replace('%TSTYLE%', P.STYLES[st].replace('creature illustration', 'character illustration'));
  if (/%/.test(txt)) out.push(t.key + ' ' + x.k + ': Platzhalter übrig');
  if (!/No leash, no rope/.test(txt)) out.push(t.key + ' ' + x.k + ': Regel fehlt');
  if ((txt.match(/\bleash/gi) || []).length > 1) out.push(t.key + ' ' + x.k + ': Leine erwähnt');
  if (/creature illustration/.test(txt)) out.push(t.key + ' ' + x.k + ': Stil nicht angepasst');
  if (/\?/.test(txt)) out.push(t.key + ' ' + x.k + ': Fragezeichen');
}
const subj = Object.entries(require('./subjects.js'));
for (const [id, s] of subj) { if (/\bfacing right\b|\bcut off\b|\bbackground\b/i.test(s)) out.push(id + ': Motiv enthält Bildaufbau-Angabe'); if (s.length < 120) out.push(id + ': Motiv sehr kurz'); }
console.log('geprüft:', n, 'Prompts (beide Stile) –', out.length ? 'Befunde:\n' + out.join('\n') : 'keine Befunde');
const L = P.data.flatMap(d => [P.front(d.s, P.STYLES.pixel), P.back(d.s, P.STYLES.pixel, d.bk), P.blink(d.s, P.STYLES.pixel), P.ouch(d.s, P.STYLES.pixel)].map(t => t.length)); console.log('Länge (Pixel-Art): min', Math.min(...L), 'max', Math.max(...L));
