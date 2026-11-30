# Quellen von Animora – Morgenrot

Aus diesen Dateien werden `Animora-Morgenrot.html` (Spiel) und `Animora-Morgenrot-Editor.html` (Spiel + Editor) gebaut.

- `src/` – Programmcode in Abschnitten (00 Kopfdokumentation … 13 Hauptprogramm, 20 Editor)
- `data/content.js`, `data/maps.js` – Spielinhalte und Karten; `data/make_data.js` setzt alles zum Projekt-JSON zusammen,
  `data/animora.js` benennt beim Bauen "Monster" in "Animora(s)" um
- `art/` – Pixelgrafik und Musik als Module (Zeichen `.0123` je Bildpunkt)
- `build.js` – baut beide HTML-Dateien: `node build.js --out <Pfad>/Animora-Morgenrot.html`
- `tools_sheet.js`, `tools_maps.js` – Kontaktbögen für Grafiken und Kartenübersichten
- Tests liegen in `../tests` (`node tests/run_all.js`)
