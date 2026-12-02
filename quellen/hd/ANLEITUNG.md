# HD-Animoras zeichnen – Anleitung

Ziel: Jedes Animora des Spiels "Animora – Morgenrot" wird **neu, detailliert und farbig** in vierfacher Auflösung gezeichnet.
Die neuen Bilder ersetzen grüne Game-Boy-Bilder (40×40 Pixel). Sie sollen aussehen wie hochwertige, detaillierte
Pixel-Art (Stil späterer Handheld-Monsterspiele): klare Silhouette, plastische Schattierung, ausdrucksstarke Augen,
Fell-/Schuppen-/Federdetails, Muster, Glanzlichter. Design (Körperbau, Haltung, Merkmale) bleibt dem bisherigen Animora treu.

## Dateien
- Werkzeug: `hd/hdpaint.js` (NICHT ändern), Renderer: `hd/render.js` (NICHT ändern).
- Vorbilder (genau so gut oder besser): `hd/mon/glutwelp.js`, `hd/mon/quappel.js`, `hd/mon/sprossel.js`, `hd/mon/donrath.js`.
- Bisheriges Design: `hd/ref/<id>.png` (links Vorderansicht, rechts Rückansicht, grün, 4× vergrössert).
- Daten (Name, Art, Typen, Beschreibung, Entwicklung): `hd/ref/monsters.json`.
- Du schreibst NUR `hd/mon/<id>.js` für die dir zugeteilten Animoras. Keine anderen Dateien ändern.

## Ablauf je Animora
1. `hd/ref/<id>.png` ansehen (Read-Werkzeug), Eintrag in `hd/ref/monsters.json` lesen (Beschreibung, Typen, Entwicklungslinie).
2. `hd/mon/<id>.js` schreiben (Format unten).
3. `cd hd && node render.js <id>` → `hd/out/<id>.png` (vorne normal, blinzeln, getroffen, hinten, Symbol). Ansehen!
4. Zum Prüfen vergrössern: `python3 -c "from PIL import Image; im=Image.open('out/<id>.png'); im.resize((im.width*2,im.height*2),Image.NEAREST).save('out/<id>_z.png')"`.
5. Verbessern, bis es wirklich gut aussieht (meist 3–6 Durchgänge). Typische Fehler: zu flach (zu wenige Teile), zu kleine
   Augen/Kopf, Teile wirken wie Papierschnipsel, Farben zu blass, Figur füllt die Fläche nicht, Details fehlen.

## Modulformat
```js
'use strict';
module.exports = {
  size: 160,                     // 160 für alle Animoras (Ramboss/Donrath: 192)
  front(P, kind) { ... },        // kind: 'n' normal, 'b' blinzeln (Augen zu), 'h' getroffen (Augen zusammengekniffen, Mund auf, ggf. Schweisstropfen)
  back(P) { ... }                // Rückansicht (das eigene Animora im Kampf, von hinten/oben), Koordinaten 0..128 (wird doppelt so fein gerendert)
};
```
- Vorderansicht: Leinwand `size×size`. Das Animora schaut in Dreiviertelansicht nach **links** (zum Spieler). Es füllt etwa 85–90 %
  der Fläche, der tiefste Punkt (Füsse) liegt bei etwa `size-8`. Nichts darf über den Rand ragen.
- Blinzeln und Getroffen ändern NUR das Gesicht (Augen, Mund, evtl. Schweisstropfen). Alles andere identisch zeichnen.
- Rückansicht: von hinten (Rücken, Hinterkopf, Ohren/Hörner, Schweif, Flügel), Koordinaten 0..128, Füsse bei y≈122,
  füllt die Fläche gut aus. Keine Augen (ausser das Wesen hat z.B. Augen am Hinterkopf).
- Kleine Symbole werden automatisch aus der Vorderansicht verkleinert.

## Werkzeug (hdpaint.js)
- `P.mat(farbe, opt)` – Material. `farbe` = Grundfarbe ('#rrggbb', daraus wird eine 5-Ton-Rampe: Glanz, hell, Grund, Schatten,
  Tiefschatten) ODER eigene Rampe `['#..' ×5]` (hell → dunkel). opt: `line` (Konturfarbe, dunkel, passend zur Farbe),
  `gloss: true` (glänzend: Metall, Glas, Flammen, Wasser), `soft` (0..1, Stärke der Schattierung, Standard 0.55), `hl` (Glanzanteil).
- Teile: `P.begin(mat, opt)` … Formen … `P.end()` → liefert die Teil-Nummer. Jedes Teil wird plastisch schattiert (Licht oben links),
  bekommt eine Kontur und wirft einen kleinen Schlagschatten auf die Teile dahinter. **Reihenfolge = hinten nach vorne.**
  opt: `round` (Wölbungsradius in Pixeln: klein = flacher Rand, gross = runde Kugel), `noShadow: true`, `shadow: n` (Länge).
  Mehrere Formen zwischen begin/end bilden EIN Teil (gemeinsame Kontur).
- Formen: `ell(cx, cy, rx, ry, rot)`, `poly([[x,y],...])`, `stroke([[x,y],...], r0, r1)` (Strich mit Radius r0 am Anfang, r1 am Ende),
  Ausschneiden mit letztem Parameter `erase = true` (`ell(..., rot, true)`, `poly(pts, true)`, `stroke(pts, r0, r1, true)`).
- Details ohne Schattierung (Farbe direkt): `P.dEll(cx, cy, rx, ry, farbe, rot)`, `P.dPoly(pts, farbe)`, `P.dStroke(pts, r0, r1, farbe)`,
  `P.px(x, y, farbe)`. `P.onPiece(teil, () => { ... })` malt nur auf ein bestimmtes Teil (Muster, Flecken, Wangen).
  `P.toneShift(teil, (x, y) => bedingung, n)` verschiebt Tonstufen (n = +1 dunkler, -1 heller), z.B. Schatten unter dem Kinn.
- Augen: `P.eye(cx, cy, rx, ry, irisfarbe, { line, lookX, lookY, iris })` (Kontur, Weiss, Iris mit Verlauf, Pupille, Glanzlichter),
  `P.eyeClosed(cx, cy, rx, ry, { line })`, `P.eyeHurt(cx, cy, rx, ry, { side: 1|-1, line })`. Augen gross und lebendig zeichnen;
  böse/strenge Animoras mit Augenbrauen (dStroke) und schmaleren Augen.

## Stilregeln
- Satte, stimmige Farben je Animora (Vorschlag in `farbvorschlag` der Aufgabe: hell, Haupt, Akzent, dunkel). Kontur dunkel und
  farblich passend (nicht schwarz für helle Wesen: dunkles Braun, Dunkelblau, Dunkelviolett).
- Viele Teile statt einer grossen Fläche: Kopf, Schnauze, Ohren, Bauch, Beine, Pfoten, Schweif, Hörner … jeweils eigenes Teil.
- Details: Fellstriche (`dStroke` in Schattenfarbe), Muster, Zähne/Krallen, Nasenlöcher, Wangen, Glanzpunkte, Nähte (Gegenstände),
  Rost/Kratzer (Metall), Adern (Blätter), Schuppen (kleine Bögen), Federn (einzelne Federformen) usw.
- Gegenstands-Animoras (Socke, Dose, Schere, Kissen …) sehen aus wie das Ding mit Gesicht – mit Materialdetails.
- Lieber etwas grösser und kräftiger als zu zierlich. Die Figur muss auch klein (Symbol 64×64) noch erkennbar sein.
- Sauber: keine Teile, die zufällig herausstechen; keine harten Fehlfarben; nichts abgeschnitten.
