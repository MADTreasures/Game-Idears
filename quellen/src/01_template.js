
// ===== [01] KERN: Export-Vorlage =============================================
// Baut die vollständige HTML-Datei aus Programmcode + Projekt-JSON. Wird vom
// HTML-Export des Editors UND vom ursprünglichen Build identisch verwendet.
function LM_buildHTML(code, json, title) {
  const t = String(title || 'Animora').replace(/[<>&"]/g, '');
  const safe = String(json).replace(/</g, '\\u003c');   // JSON darf kein "<" enthalten
  const S = 'script';
  return '<!DOCTYPE html>\n<html lang="de">\n<head>\n<meta charset="utf-8">\n' +
    '<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">\n' +
    '<title>' + t + '</title>\n</head>\n<body>\n' +
    '<' + S + ' id="lm-engine">' + code + '</' + S + '>\n' +
    '<' + S + ' id="lm-data" type="application/json">' + safe + '</' + S + '>\n' +
    '</body>\n</html>\n';
}
// Der Editor steht im Programmcode zwischen zwei Marken. LM_stripEditor schneidet ihn heraus – so entsteht die reine Spieldatei.
// (Die Marken werden hier zusammengesetzt, damit sie im Code nur an den beiden echten Stellen vorkommen.)
const LM_ED_A = '/*[LM-EDITOR-' + 'ANFANG]*/', LM_ED_B = '/*[LM-EDITOR-' + 'ENDE]*/';
function LM_stripEditor(code) { const a = code.indexOf(LM_ED_A), b = code.indexOf(LM_ED_B); return a < 0 || b < a ? code : code.substr(0, a) + code.substr(b + LM_ED_B.length); }
// true, wenn diese Datei den Editor enthält (Editor-Datei); false in der reinen Spieldatei.
function LM_hasEditor() { try { return typeof Editor !== 'undefined'; } catch (e) { return false; } }
