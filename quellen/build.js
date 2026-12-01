// Build: node build.js [--out pfad]   -> <pfad> (reines Spiel) und <pfad ohne .html>-Editor.html (mit Editor)
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process');
const args = process.argv.slice(2), outI = args.indexOf('--out');
const out = outI >= 0 ? args[outI + 1] : path.join(__dirname, 'out', 'Animora-Morgenrot.html');
const dir = path.join(__dirname, 'src');
// Dateien 30_* (Cheats) gehören nur in die Cheat-Datei – weder ins Spiel noch in die Editor-Datei.
const allFiles = fs.readdirSync(dir).filter(f => f.endsWith('.js')).sort(), isCheat = f => f.startsWith('30_'), files = allFiles.filter(f => !isCheat(f));
const T = new Function(fs.readFileSync(path.join(dir, '01_template.js'), 'utf8') + '; return { LM_buildHTML, LM_stripEditor, LM_ED_A, LM_ED_B };')();
// Der Editor (Dateien 20_*) wird zwischen zwei Marken gesetzt, damit ihn LM_stripEditor für die reine Spieldatei herausschneiden kann.
const read = f => fs.readFileSync(path.join(dir, f), 'utf8').replace(/\s+$/, ''), isEd = f => f.startsWith('20_');
const parts = []; files.forEach((f, i) => { if (isEd(f) && !isEd(files[i - 1] || '')) parts.push(T.LM_ED_A); parts.push(read(f)); if (isEd(f) && !isEd(files[i + 1] || '')) parts.push(T.LM_ED_B); });
const code = '\n' + parts.join('\n') + '\n', gameCode = T.LM_stripEditor(code);
if (gameCode === code || /\nconst (Editor|ED_CSS)\b/.test(gameCode)) { console.error('Der Editor liess sich nicht aus dem Spielcode entfernen.'); process.exit(1); }
// Cheat-Datei: reiner Spielcode + Cheat-Modul, eingefügt vor dem Start-Abschnitt [99].
const bootAt = gameCode.indexOf('// ===== [99] START'), cheatSrc = allFiles.filter(isCheat).map(f => fs.readFileSync(path.join(dir, f), 'utf8').replace(/\s+$/, '')).join('\n');
if (bootAt < 0 || !cheatSrc) { console.error('Cheat-Modul oder Start-Abschnitt fehlt.'); process.exit(1); }
const cheatCode = gameCode.slice(0, bootAt) + cheatSrc + '\n' + gameCode.slice(bootAt);
if (/\nconst Cheat\b/.test(gameCode) || /\nconst Cheat\b/.test(code) || /CHEATS/.test(gameCode.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, ''))) { console.error('Cheat-Code darf nicht im Spiel oder in der Editor-Datei stehen.'); process.exit(1); }
for (const bad of ['</' + 'script', '<' + 'script', '<' + '!--']) { const i = (code + cheatSrc).toLowerCase().indexOf(bad); if (i >= 0) { console.error('VERBOTENE ZEICHENFOLGE ' + bad + ' bei Zeichen ' + i + ': ' + code.substr(Math.max(0, i - 60), 120)); process.exit(1); } }
for (const [n, c] of [['voll', code], ['spiel', gameCode], ['cheat', cheatCode]]) {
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
// 3) Animora-Morgenrot-Cheat.html = Spiel + Cheat-Menü (nur zum Testen; eigener Spielstand).
const chOut = out.replace(/\.html$/, '-Cheat.html');
fs.writeFileSync(chOut, T.LM_buildHTML(cheatCode, json, db.meta.title + ' (Cheat-Version)'));
console.log('OK ' + chOut + '  ' + (fs.statSync(chOut).size / 1024).toFixed(0) + ' KB (Cheat-Version, nur zum Testen)');
console.log('OK ' + edOut + '  ' + (fs.statSync(edOut).size / 1024).toFixed(0) + ' KB (mit Editor)');
console.log('OK ' + out + '  ' + (html.length / 1024).toFixed(0) + ' KB  (Spielcode ' + (gameCode.length / 1024).toFixed(0) + ' KB ohne Editor, mit Editor ' + (code.length / 1024).toFixed(0) + ' KB; Daten ' + (json.length / 1024).toFixed(0) + ' KB)');
