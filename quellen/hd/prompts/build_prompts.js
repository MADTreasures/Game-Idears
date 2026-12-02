// Baut die Prompt-Seite (HTML, Artifact) und eine Markdown-Fassung für das Repo.
'use strict';
const fs = require('fs'), path = require('path');
const HD = path.join(__dirname, '..', 'build', 'hd');
const S = require('./subjects.js'), M0 = require(path.join(HD, 'ref', 'monsters.json')), M = (Array.isArray(M0) ? M0 : Object.values(M0)).sort((a, b) => a.no - b.no);
const TYPES = { feuer: 'Feuer', wasser: 'Wasser', pflanze: 'Pflanze', normal: 'Normal', flug: 'Flug', kaefer: 'Käfer', elektro: 'Elektro', boden: 'Boden', gestein: 'Gestein', plastik: 'Plastik', eis: 'Eis', gift: 'Gift', geist: 'Geist', kaese: 'Käse', buero: 'Büro', psycho: 'Psycho', glitzer: 'Glitzer', kampf: 'Kampf', drache: 'Drache', stahl: 'Stahl' };
const name = id => (M.find(m => m.id === id) || {}).name || id;
const data = M.map(m => {
  const evo = [];
  for (const f of m.from || []) { const src = M.find(x => x.id === f), e = (src.evo || []).find(s => s.startsWith(m.id + '@')); evo.push('aus ' + src.name + (e ? ' (Lv. ' + e.split('@')[1] + ')' : '')); }
  for (const e of m.evo || []) { const [to, lv] = e.split('@'); evo.push('wird ab Lv. ' + lv + ' zu ' + name(to)); }
  let icon = ''; try { icon = require(path.join(HD, 'cache', m.id + '.json')).entries.icon.png || ''; } catch (e) { /* ohne Bild */ }
  return { id: m.id, no: m.no, name: m.name, kind: m.kind, types: m.types.map(t => TYPES[t] || t), evo: evo.join(' · '), legend: ['ramboss', 'donrath'].includes(m.id), s: S[m.id], icon };
});
// Vorlagen (englisch): Stil + Bildaufbau; die Seite setzt den gewählten Stil ein
const STYLES = {
  pixel: 'Style: detailed high-resolution pixel art sprite, crisp dark colored outlines, cel shading with 3 to 4 tones per color, vibrant harmonious colors, light coming from the upper left.',
  illu: 'Style: clean 2D game creature illustration, bold dark colored outlines, cel shading, vibrant harmonious colors, light coming from the upper left, simple clear shapes that stay readable when small.'
};
// Bildaufbau für alle Prompts: alles im Bild, freier Rand, keine Leine (Gegenstände nur, wenn sie zum Animora gehören)
const FRAME = 'Composition: the complete creature, including ears, horns, tail, wings, flames and any small effects, is fully inside the image with a clear empty white margin of at least 10 percent on every side; nothing touches the image border and nothing is cut off. Centered, the creature fills about 80 percent of the image. No leash, no dog collar, no harness, no extra characters or objects that are not described above, no landscape, no floor, no cast shadow, no text, no border (a hole, pit or puddle that belongs to the creature is part of it). Plain white background. Square image (1:1).';
const front = (s, st) => 'Original creature design for a cute monster-collecting RPG. ' + s + ' ' + st + ' Three-quarter view, facing left, full body. ' + FRAME;
const back = (s, st, bk) => 'Back view of an original creature for a cute monster-collecting RPG. This is how the creature looks from the front: ' + s + ' Now show exactly this creature ' + (bk || 'from behind and slightly above, as if standing right behind it: its back, the back of its head, its ears or horns, tail and wings are visible; eyes and mouth are hidden.') + ' Same colors and proportions. ' + st + ' Full body. ' + FRAME;
// Blinzeln und Getroffen: als Bearbeitung der fertigen Vorderansicht, damit sich nur das Gesicht ändert
const edit = (what, s, st) => 'Edit of the front view image of this creature (use the finished front view as the reference image): change ONLY ' + what + ' Everything else stays exactly the same: same pose, same position and size in the frame, same colors, same details, same plain white background. The creature: ' + s + ' ' + st + ' Three-quarter view facing left, full body. ' + FRAME;
const blink = (s, st) => edit('the eyes: they are gently closed, as in the middle of a blink (closed eyelids drawn as soft curved lines). If the creature\'s eyes are hidden, keep the image unchanged.', s, st);
const ouch = (s, st) => edit('the facial expression: it has just been hit, eyes squeezed shut in pain (like > <), mouth open in a grimace, a small sweat drop next to its head.', s, st);
// Rückansicht für Wesen ohne Rücken (Löcher)
const BACKS = {
  bodenlos: 'seen from behind and slightly above: the round earthen pit with grass tufts and pebbles on its rim, looking into the dark opening; from this side no eyes are visible.',
  schlundor: 'seen from behind and slightly above: the round stony crater from behind, looking down into the huge dark maw with rows of sharp teeth along the far edge; from this side the eyes and the tongue are not visible.'
};
// Zusätzliche Bilder, die das Spiel braucht (Platzhalter %STYLE% setzt die Seite ein)
const EXTRA = {
  bodenlos: [
    { k: 'atk_front', label: 'Angriff vorne', file: 'angriff-vorne', tpl: 'Original creature design for a cute monster-collecting RPG. The attack pose of a hole creature: out of a round earthen pit with grass tufts, pebbles and a tiny mushroom on its rim, a dark earth-brown creature shoots up, with two short pointed horns, glowing yellow eyes, a wide grin full of sharp teeth and long arms with clawed hands raised high. Its lower body stays inside the pit. %STYLE% Three-quarter view, facing left. ' + FRAME },
    { k: 'atk_back', label: 'Angriff hinten', file: 'angriff-hinten', tpl: 'Back view of an original creature for a cute monster-collecting RPG, in its attack pose: a dark earth-brown creature rises out of a round earthen pit with grass tufts and pebbles on its rim. Seen from behind and slightly above: its back, the back of its head with two short pointed horns and its raised arms with clawed hands are visible; eyes and mouth are hidden. Its lower body stays inside the pit. %STYLE% ' + FRAME }
  ],
  flaschi: [
    { k: 'riss_front', label: 'Riss vorne', file: 'riss-vorne', tpl: edit('the bottle: it now has a few cracks, and water sprays out of the cracks in small jets and droplets; the face looks worried. Keep the blue cap, the arms and the blue water inside.', S.flaschi, '%STYLE%') },
    { k: 'riss_back', label: 'Riss hinten', file: 'riss-hinten', tpl: edit('the bottle: it now has a few cracks, and water sprays out of the cracks in small jets and droplets.', S.flaschi, '%STYLE%').replace('Edit of the front view image of this creature (use the finished front view as the reference image)', 'Edit of the back view image of this creature (use the finished back view as the reference image)').replace('Three-quarter view facing left, full body.', 'Back view, full body.') }
  ]
};
for (const d of data) { if (BACKS[d.id]) d.bk = BACKS[d.id]; if (EXTRA[d.id]) d.extra = EXTRA[d.id]; }
// ---------- Trainer ----------
// Platzhalter %TSTYLE% = gewählter Stil, auf Figuren statt Wesen angepasst (setzt die Seite ein)
const FRAME_T = 'Composition: the complete figure from head to toe, including hair, hat, hands and anything it holds, is fully inside the image with a clear empty white margin of at least 10 percent on every side; nothing touches the image border and nothing is cut off. Centered, the figure fills about 85 percent of the image height. No leash, no rope, no animals or creatures, no extra characters or objects that are not described above, no landscape, no floor, no cast shadow, no text, no border. Plain white background. Square image (1:1).';
const FRAME_TB = 'Composition: only the upper body from the waist up, seen from behind; head, hair and both arms (also when raised) are fully inside the image with a clear empty white margin of at least 10 percent at the top and on both sides; only the waist reaches the bottom edge. No leash, no rope, no animals or creatures, no other characters, no text, no border. Plain white background. Square image (1:1).';
const tFront = s => 'Original character design for a cute monster-collecting RPG: a human trainer. ' + s + ' Friendly, expressive proportions with a slightly large head; full body, standing, front view turned slightly to the left. %TSTYLE% ' + FRAME_T;
const tBack = s => 'Back view of an original character for a cute monster-collecting RPG, as seen at the start of a battle from right behind and slightly above. This is how the character looks from the front: ' + s + ' Now show this character from behind, only the upper body from the waist up: the back of the head and hair, the back of the clothes, both arms relaxed; the face is not visible. %TSTYLE% ' + FRAME_TB;
const tEdit = (view, what, s) => 'Edit of the ' + view + ' image of this character (use the finished ' + view + ' as the reference image): change ONLY ' + what + ' Everything else stays exactly the same: same position and size in the frame, same colors, same clothes, same plain white background. The character: ' + s + ' %TSTYLE% ' + (view === 'back view' ? FRAME_TB : FRAME_T);
const TS = require('./trainer_subjects.js'), DBX = require(path.join(HD, '..', 'data', 'make_data.js'))(), { encodePNG } = require(path.join(HD, 'hdpaint.js'));
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const trIcon = key => {      // bisheriges Trainerbild in seinen Farben als PNG
  const sp = DBX.sprites['tr_' + key]; if (!sp) return '';
  const pal = (DBX.spal['tr_' + key] || '#ffffff #a8a8a8 #555555 #000000').split(' ').map(hex), buf = new Uint8ClampedArray(sp.w * sp.h * 4);
  sp.px.forEach((row, y) => [...row].forEach((c, x) => { if (c < '0' || c > '3') return; const o = (y * sp.w + x) * 4, p = pal[+c]; buf[o] = p[0]; buf[o + 1] = p[1]; buf[o + 2] = p[2]; buf[o + 3] = 255; }));
  return 'data:image/png;base64,' + Buffer.from(encodePNG(sp.w, sp.h, buf)).toString('base64');
};
const trainers = TS.map(t => {
  const slots = [{ k: 'main', label: t.extra ? 'Vorne' : 'Bild', file: t.extra ? 'vorne' : '', tpl: tFront(t.s) }];
  for (const x of t.extra || []) slots.push({ k: x.k, label: x.label, file: x.file, opt: !!x.opt, tpl: x.back ? tBack(t.s) : tEdit(x.edit === 'back' ? 'back view' : 'front view', x.what, t.s) });
  return { id: 'tr_' + t.key, key: t.key, trainer: true, name: t.name, role: t.role, icon: trIcon(t.key), slots };
});
module.exports = { data, trainers, STYLES, front, back, blink, ouch, FRAME };
if (require.main === module) {
  const tpl = fs.readFileSync(path.join(__dirname, 'page.html'), 'utf8');
  const fnSrc = 'const STYLES = ' + JSON.stringify(STYLES) + ';\nconst FRAME = ' + JSON.stringify(FRAME) + ';\nconst front = ' + front.toString() + ';\nconst back = ' + back.toString() + ';\nconst edit = ' + edit.toString() + ';\nconst blink = ' + blink.toString() + ';\nconst ouch = ' + ouch.toString() + ';\nconst PROMPTS = { front, back, blink, ouch };';
  const page = tpl.replace('/*DATA*/', 'const DATA = ' + JSON.stringify(data) + ';\nconst TR = ' + JSON.stringify(trainers) + ';\n' + fnSrc);
  fs.writeFileSync(path.join(__dirname, 'animora-bildprompts.html'), page);      // fürs Artifact (Gerüst kommt beim Veröffentlichen dazu)
  // Eigenständige Datei zum Herunterladen: vollständiges HTML-Dokument
  fs.writeFileSync(path.join(__dirname, 'Animora-Bildprompts.html'), '<!doctype html>\n<html lang="de">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n<style>html{color-scheme:light}:root{padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}body{margin:0}img{max-width:100%}[hidden]{display:none!important}</style>\n</head>\n<body>\n' + page + '\n</body>\n</html>\n');
  // Markdown fürs Repo (Stil Pixel-Art)
  const md = ['# Animora – Bildprompts für einen Bildgenerator', '',
    'Je Animora vier Prompts (englisch): **Vorderansicht** (schaut nach links, Dreiviertelansicht), **Rückansicht** (das eigene Animora im Kampf) sowie freiwillig **Blinzeln** und **Getroffen** (als Bearbeitung der fertigen Vorderansicht).',
    'Stil hier: Pixel-Art. Für gezeichneten Stil den Satz "Style: …" ersetzen durch:', '', '> ' + STYLES.illu, '',
    'Technik: quadratisch, weisser Hintergrund, ganze Figur, nichts abgeschnitten, kein Text. Dateien benennen als `001-glutwelp-vorne.png`, `-hinten`, `-blinzeln`, `-getroffen`.', ''];
  const tst = STYLES.pixel.replace('creature illustration', 'character illustration');
  for (const d of data) md.push('## Nr. ' + String(d.no).padStart(3, '0') + ' ' + d.name + ' (' + d.kind + ', ' + d.types.join('/') + ')' + (d.evo ? ' – ' + d.evo : ''), '', '**Vorne:**', '', '```', front(d.s, STYLES.pixel), '```', '', '**Hinten:**', '', '```', back(d.s, STYLES.pixel, d.bk), '```', '', '**Blinzeln (freiwillig):**', '', '```', blink(d.s, STYLES.pixel), '```', '', '**Getroffen (freiwillig):**', '', '```', ouch(d.s, STYLES.pixel), '```', '', ...(d.extra || []).flatMap(x => ['**' + x.label + ' (wird im Spiel gebraucht):**', '', '```', x.tpl.replace('%STYLE%', STYLES.pixel), '```', '']));
  md.push('# Trainer', '', 'Bilder der Trainer im Kampf (gleicher Stil wie die Animoras). Dateinamen: `trainer-<name>.png`, beim Spieler `trainer-hero-vorne.png` usw.', '');
  for (const t of trainers) { md.push('## ' + t.name + ' (`tr_' + t.key + '`) – ' + t.role, ''); for (const x of t.slots) md.push('**' + x.label + (x.opt ? ' (freiwillig)' : '') + ':**', '', '```', x.tpl.replace('%TSTYLE%', tst), '```', ''); }
  fs.writeFileSync(path.join(__dirname, 'BILDPROMPTS.md'), md.join('\n'));
  console.log('ok', data.length, Math.round(fs.statSync(path.join(__dirname, 'animora-bildprompts.html')).size / 1024) + ' KB');
}
