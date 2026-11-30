// Build: node build.js [--out pfad]   -> <pfad> (reines Spiel) und <pfad ohne .html>-Editor.html (mit Editor)
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process');
const args = process.argv.slice(2), outI = args.indexOf('--out');
const out = outI >= 0 ? args[outI + 1] : path.join(__dirname, 'out', 'Animora-Morgenrot.html');
const dir = path.join(__dirname, 'src');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.js')).sort();
const T = new Function(fs.readFileSync(path.join(dir, '01_template.js'), 'utf8') + '; return { LM_buildHTML, LM_stripEditor, LM_ED_A, LM_ED_B };')();
// Der Editor (Dateien 20_*) wird zwischen zwei Marken gesetzt, damit ihn LM_stripEditor für die reine Spieldatei herausschneiden kann.
const read = f => fs.readFileSync(path.join(dir, f), 'utf8').replace(/\s+$/, ''), isEd = f => f.startsWith('20_');
const parts = []; files.forEach((f, i) => { if (isEd(f) && !isEd(files[i - 1] || '')) parts.push(T.LM_ED_A); parts.push(read(f)); if (isEd(f) && !isEd(files[i + 1] || '')) parts.push(T.LM_ED_B); });
const code = '\n' + parts.join('\n') + '\n', gameCode = T.LM_stripEditor(code);
if (gameCode === code || /\nconst (Editor|ED_CSS)\b/.test(gameCode)) { console.error('Der Editor liess sich nicht aus dem Spielcode entfernen.'); process.exit(1); }
for (const bad of ['</' + 'script', '<' + 'script', '<' + '!--']) { const i = code.toLowerCase().indexOf(bad); if (i >= 0) { console.error('VERBOTENE ZEICHENFOLGE ' + bad + ' bei Zeichen ' + i + ': ' + code.substr(Math.max(0, i - 60), 120)); process.exit(1); } }
for (const [n, c] of [['voll', code], ['spiel', gameCode]]) {
  const tmp = path.join(__dirname, 'out', '_check_' + n + '_' + process.pid + '.js'); fs.writeFileSync(tmp, c);
  try { cp.execFileSync(process.execPath, ['--check', tmp], { stdio: 'pipe' }); } catch (e) { console.error(String(e.stderr)); fs.unlinkSync(tmp); process.exit(1); }
  fs.unlinkSync(tmp);
}
const db = require('./data/make_data.js')();
const json = JSON.stringify(db), S = 'script';
// 1) Animora-Morgenrot.html = reines Spiel OHNE Editor.  2) Animora-Morgenrot-Editor.html = Spiel + Editor, startet direkt im Editor.
const html = T.LM_buildHTML(gameCode, json, db.meta.title);
fs.writeFileSync(out, html);
const edOut = out.replace(/\.html$/, '-Editor.html');
fs.writeFileSync(edOut, T.LM_buildHTML(code, json, db.meta.title).replace('<body>\n', '<body>\n<' + S + '>window.LM_START = "editor";</' + S + '>\n'));
console.log('OK ' + edOut + '  ' + (fs.statSync(edOut).size / 1024).toFixed(0) + ' KB (mit Editor)');
console.log('OK ' + out + '  ' + (html.length / 1024).toFixed(0) + ' KB  (Spielcode ' + (gameCode.length / 1024).toFixed(0) + ' KB ohne Editor, mit Editor ' + (code.length / 1024).toFixed(0) + ' KB; Daten ' + (json.length / 1024).toFixed(0) + ' KB)');
