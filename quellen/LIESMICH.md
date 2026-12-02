# Quellen von Animora – Morgenrot

Aus diesen Dateien werden `Animora-Morgenrot.html` (Spiel), `Animora-Morgenrot-Editor.html` (Spiel + Editor) und
`Animora-Morgenrot-Cheat.html` (Spiel + Cheat-Menü, nur zum Testen) gebaut.

- `src/` – Programmcode in Abschnitten (00 Kopfdokumentation … 13 Hauptprogramm, 20 Editor, 30 Cheats – nur in der Cheat-Datei)
- `hd/` – die neu gezeichneten, farbigen Animora-Bilder in 4-facher Auflösung (seit 1.5): `hd/mon/<id>.js` je Animora,
  Malwerkzeug `hd/hdpaint.js`, Anleitung `hd/ANLEITUNG.md`; Vorschau: `cd hd && node render.js <id>` -> `hd/out/<id>.png`
- `hd/BILDPROMPTS.md` – Prompts (englisch) für alle Bilder jedes Animoras und aller Trainer, um sie mit einem Bildgenerator neu zu
  erstellen; Quellen `hd/prompts/subjects.js` (Animoras) und `hd/prompts/trainer_subjects.js` (Trainer), Prüfung `node hd/prompts/check_prompts.js`. `node hd/prompts/build_prompts.js` (braucht `hd/cache`) baut daraus das Werkzeug
  `Animora-Bildprompts.html` (im Hauptordner): Prompts kopieren, neu generierte Bilder je Animora ablegen (im Browser gespeichert),
  alle Bilder als ZIP herunterladen
- `data/farbwelt.js` – Farbregeln der Spielwelt für den Modus BILDER FARBIG (Palette je Kachel, Figur, Gegenstand;
  Liste der frei stehenden Möbel, um die der echte Boden sichtbar bleibt)
- `data/content.js`, `data/maps.js` – Spielinhalte und Karten; `data/make_data.js` setzt alles zum Projekt-JSON zusammen,
  `data/animora.js` benennt beim Bauen "Monster" in "Animora(s)" um
- `art/` – Pixelgrafik und Musik als Module (Zeichen `.0123` je Bildpunkt)
- `build.js` – baut die drei HTML-Dateien: `node build.js --out <Pfad>/Animora-Morgenrot.html`
- `tools_sheet.js`, `tools_maps.js` – Kontaktbögen für Grafiken und Kartenübersichten
- `tools_galerie.js` – alle Animoras als Bildseiten (Nummer, Bild, Name, Typen, Entwicklung; im Modus FARBIG die
  HD-Bilder mit Rückansicht):
  `node tools_galerie.js <Spiel.html> <Ausgabeordner>`
- `tools_atlas.js` – Kartenatlas: Weltkarte und jede Karte beschriftet (nummerierte Ausgänge mit Ziel und Seitenzahl,
  Trainer mit Team und Sichtlinie, Gegenstände, Personen, Besonderes, wilde Animoras):
  `node tools_atlas.js <Spiel.html> <Ausgabeordner>`
- Tests liegen in `../tests` (`node tests/run_all.js`)
