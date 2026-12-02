/* ============================================================================
   ANIMORA – MORGENROT   (Retro-RPG mit Spieleeditor; Engine und frühere Versionen hiessen "Leinenmeister")
   Die Monster heissen im Spiel ANIMORA (Mehrzahl ANIMORAS). Im Code und in den Daten bleibt es bei "Mon"/"monsters";
   die Spieltexte in den Quelldaten werden beim Bauen umbenannt (data/animora.js).
   Engine-Version: 1.5.0   |   Datenformat (Projekt): 1   |   Spielstandformat: 1
   ============================================================================

   Es gibt ZWEI Dateien mit demselben Aufbau aus zwei Script-Elementen:

     1. Script-Element  id="lm-engine"  -> der gesamte Programmcode (dieser Text).
        CSS und HTML-Gerüst werden zur Laufzeit per JavaScript erzeugt.
     2. Script-Element  id="lm-data" type="application/json"
        -> ALLE Spielinhalte als ein versioniertes JSON-Objekt ("Projekt" / DB).

   - Animora-Morgenrot.html         = das REINE SPIEL für Spieler. Der Editor ist darin NICHT enthalten
                                  (kein Menüpunkt, kein Knopf, kein F2, kein Editor-Code).
   - Animora-Morgenrot-Editor.html  = Spiel + Editor. Startet direkt im Editor (Mini-Script
                                  window.LM_START = "editor"); mit "#spiel" am Ende der Adresse startet
                                  auch sie im Spiel. Nur diese Datei kann exportieren.

   Der Editor-Code steht im Programmcode zwischen den Marken LM_ED_A und LM_ED_B (siehe Abschnitt
   [01], LM_stripEditor). Der Export des Editors (Project.buildHTML) erzeugt wahlweise
     - "Spiel exportieren":        Programmcode OHNE den Editor + aktuelle Daten  (Datei für Spieler)
     - "Editor-Datei exportieren": Programmcode unverändert + aktuelle Daten     (zum Weiterbearbeiten;
                                   wieder voll editier- und exportierbar)
   LM_hasEditor() sagt zur Laufzeit, welche der beiden Dateien läuft. Bei Änderungen am Code beide
   Dateien neu erzeugen.

   CHEAT-VERSION: Animora-Morgenrot-Cheat.html = das reine Spiel + das Modul Cheat (Quelle src/30_cheat.js, nur
   build.js fügt es ein – es steht weder in der Spiel- noch in der Editor-Datei und wird von keinem Export
   erzeugt). Gedacht NUR ZUM TESTEN. Im Hauptmenü steht zuoberst CHEATS (Einhängepunkt Menus.extra, im normalen
   Spiel leer): ALLE ITEMS (je 99; wichtige Gegenstände nach Rückfrage), GELD, TEMPO 1x/2x/4x/8x (mehrere Ticks
   je Bild), RENNEN, TELEPORT auf jede Karte (Cheat.entry sucht ein freies Feld vor einer Tür bzw. am Kartenrand),
   alle MEDAILLEN, TEAM HEILEN, TEAM LEVEL +5, ANIMORA HOLEN, WILDE AN/AUS, GEGNER 1 LP, DURCH WAND.
   In langen Listen blättert LINKS/RECHTS seitenweise. Eigener Spielstand: Schlüssel = normaler Schlüssel +
   ".cheat"; ist er leer, wird beim Start der normale Stand hineinkopiert – der echte Stand wird nie geändert.

   TESTVERSION: Editor -> Projekt -> "Testversion exportieren" (Project.buildTrialHTML) erzeugt
   die reine Spieldatei (ohne Editor) mit dem Mini-Script  window.LM_TRIAL = {id, hours, until}.  Das Modul Trial
   (Abschnitt [13]) lässt das Spiel dann nur "hours" Stunden ab dem ersten Start laufen (Zeitpunkt
   im localStorage, Schlüssel leinenmeister.trial.<id>), längstens bis "until", und sperrt den
   Editor. Reine Hürde ohne Server: Wer die Datei bearbeitet, kann die Sperre entfernen.

   ----------------------------------------------------------------------------
   1. SOFTWAREARCHITEKTUR (Abschnitte in dieser Reihenfolge im Code)
   ----------------------------------------------------------------------------
   Jeder Abschnitt beginnt mit einer Banner-Zeile  "// ===== [NN] NAME =====".

   [01] KERN          Konstanten, Hilfsfunktionen (U), LM_buildHTML (Export-Vorlage)
   [02] DATENBANK     Data  : lädt/migriert/indiziert das Projekt (globale Variable DB)
                      Project: Arbeitskopie (localStorage), JSON-/HTML-Export, Download
   [03] RENDERING     Gfx   : 160x144-Canvas, 4-Farben-Paletten, Sprite-Cache,
                              Bitmap-Font, Textrahmen, Paletten-Blenden
   [04] SOUND         Sound : WebAudio-Synthesizer (Rechteck/Dreieck/Rauschen),
                              Musik-Sequencer und Soundeffekte aus DB.songs / DB.sfx
   [05] EINGABE       Input : Tastatur + schlichte Bildschirmtasten (Touch), Shell (DOM/CSS)
   [06] SPIELSTAND    Game  : Laufzeitzustand G (Spieler, Team, Beutel, Flags ...)
                      Save  : Speichern/Laden/Export/Import/Migration (localStorage)
   [07] MONSTER       Mon   : Instanzen, Werteformeln, EP/Level, Lernen, Entwicklung
                      Bag   : Inventar und Gegenstandswirkungen
   [08] UI            frame()/wait(), UI: Textbox, Menüs, Ja/Nein, Mengenwahl, Namenseingabe
   [09] EREIGNISSE    Cond  : Bedingungs-Registry     (Cond.defs)
                      Act   : Aktions-Registry        (Act.defs)
                      Script: Interpreter für Aktionslisten
                      Quests, Gyms (Arena-System), Trainers
   [10] WELT          World : Karten, Ebenen, Kollision, Kartenübergänge, NPCs,
                              Ereignisse, Trainer-Sichtlinien, Zufallsbegegnungen
   [11] KAMPF         Battle: rundenbasierter Kampf, Schaden, Status, KI,
                              Fangsystem (Hundeleinen), Animationen, EP, Entwicklung
   [12] MENÜS         Menus : Hauptmenü, Team, Beutel, Lexikon, Trainerpass, Medaillen,
                              Optionen; Shop, Heilzentrum, Monsterspeicher
   [13] HAUPTPROGRAMM Title (Titelbild, Neues Spiel), Engine (Spielschleife, Boot),
                      LMDebug (Testschnittstelle für automatisierte Tests)
   [20] EDITOR        Editor: visueller Spieleeditor (moderne DOM-Oberfläche),
                              Karten-, NPC-, Monster-, Pixel-, Attacken-, Trainer-,
                              Begegnungs-, Gegenstands-, Shop-, Arena-, Ereignis- und
                              Questeditor, Validierung, Projekt-Import/-Export

   ABLAUFMODELL: Die Spielschleife (Engine.tick, 60 Hz) ruft World.update() und
   zeichnet World/Battle + UI.layers. Längere Abläufe (Dialoge, Kämpfe, Menüs,
   Ereignisse) sind async-Funktionen, die mit "await frame()" auf den nächsten
   Tick warten. Dadurch ist Ablauf-Code linear lesbar:
       await UI.say('Hallo!');  if (await UI.ask('Kämpfen?')) await Battle.start(...)
   Während ein Script läuft, ist World.lock > 0 (Spieler nicht steuerbar).

   ----------------------------------------------------------------------------
   2. SPIELDATENSTRUKTUR (Projekt-JSON, globale Variable DB)
   ----------------------------------------------------------------------------
   Alle Inhalte haben stabile String-IDs (Ausnahme: Tiles haben stabile Zahlen-IDs,
   weil Karten sie millionenfach referenzieren). IDs niemals nachträglich ändern.

   DB = {
     format: "leinenmeister-project", version: 1,
     meta: { id, title, author, revision, savedAt,          // Projektidentität
             startMap, startX, startY, startDir, startMoney, // Spielstart
             playerCharset, bikeCharset (Figur auf dem Velo), defaultName, defaultRival,
             dexFlag,            // Flag, ab dem das Lexikon im Menü erscheint ("" = immer)
             whiteoutLoss,       // Geldverlust bei Niederlage (0..1), falls die Stufe nichts vorgibt
             difficulties:[{id,name,desc, enemy (Faktor Trainer-Level), exp, catch, money (Faktoren),
                            loss (Geldverlust 0..1), ai:"dumb|normal|sharp"}], // Schwierigkeitsstufen
             titleMonster, intro, outro, // Titelbild-Monster, Begrüssungstexte
             songs:{title,wild,trainer,leader,victory,evolution}, // Standard-Musikstücke
             testTeam:[{species,level}]  // Team für "Karte testen" im Editor
           },
     types:     [ { id, name, immune:[statusIds]?, thaws?,      // immune: z.B. Feuer gegen "burn"
                    idle?, fx? } ],  // Leerlauf-Bewegung (MON_IDLE) und Dauer-Effekt (MON_FX) der Monster dieses Typs
     typeChart: { <angreiferTyp>: { <verteidigerTyp>: faktor } },  // fehlend = 1
     sprites:   { <key>: { w, h, px: [zeilen] } },   // '.'=transparent, '0'..'3' = hell..dunkel
     font:      { glyphs: { <zeichen>: "16 Hex-Ziffern (8 Zeilen à 8 Bit)" } },
     tiles:     [ { id:Zahl, name, sprite, frames:[keys]?, speed? (Ticks je Frame, Vorgabe 28), solid, kind } ],
                  // kind: "" | "grass" (Begegnungen) | "water" | "ledge" (Sprungkante) | "ice" (man rutscht weiter) ...
                  //       | "counter" (Ansprechen über Tresen hinweg)
     prefabs:   [ { id, name, w, h, ground:[], deco:[], objects:[] } ], // Bauvorlagen (0 = unverändert)
     charsets:  [ { id, name, d:[k0,k1], u:[k0,k1], s:[k0,k1] } ],     // s = Blick nach links
     moves:     [ { id, name, type, cat:"phys|spec|status", power, acc, pp, prio,
                    target:"enemy|self", effects:[...], anim, sfx, desc } ],
                  // effects: {k:"status",status,chance,target} {k:"stat",stat,stages,chance,target}
                  //          {k:"confuse",chance} {k:"flinch",chance} {k:"heal",pct}
                  //          {k:"drain",pct} {k:"recoil",pct} {k:"crit"}
     monsters:  [ { id, no, name, kind, types:[t1,t2?], base:{hp,atk,def,spc,spd},
                    catchRate(1-255), expYield, growth:"fast|medium|slow",
                    learnset:[{level,move}], evolutions:[{to,kind:"level|item",level,item}],
                    sprites:{front,back,icon, frontAtk?,backAtk? (Bild während des eigenen Angriffs),
                             blink? (Augen zu: Blinzeln/Schlaf), ouch? (getroffen / wenig LP)}, desc,
                    idle? (MON_IDLE), fx? (MON_FX, z.B. "flies"),
                    burst? (Art, in die es sich einmal pro Kampf verwandelt, statt besiegt zu sein; halbe LP),
                    needLeash? (Item-ID: nur diese Leine kann es bändigen, z.B. legendäre Monster),
                    hurt? { types:[...], lock:[typen], front, back, fx, text, lockText }  // beschädigte Form: gilt, solange
                          // die LP unter dem Maximum liegen (andere Typen/Bilder; Attacken der lock-Typen gehen nur dann)
                  } ],
     items:     [ { id, name, cat:"leash|heal|status|revive|escape|key|misc", price, desc,
                    sprite, leash (Fangstärke; >=255 = garantiert), heal (LP; 9999 = voll),
                    cures:[statusIds]|"all", revive (Prozent LP), evoItem?,
                    leashStyle? (0..3: Aussehen der Leine),
                    fieldUse? ("fish" = Angel, "bike" = Velo, "repel" = hält wilde Monster "steps" Schritte fern,
                               "home" = zurück zum letzten Heilzentrum),
                    bait? (Faktor: Leckerli, erhöht die Fangchance des nächsten Wurfs), ivUp? (hebt alle Anlagen),
                    light? (Felder mehr Sicht im Nebel, wirkt vom Beutel aus) } ],
     trainers:  [ { id, name, cls, charset, sprite, team:[{species,level,moves?}],
                    reward, intro, defeat, after, sight, repeatable, cond:[...],
                    ai:"smart|random", song, items:[{item,n}] } ],
     shops:     [ { id, name, stock:[{item, price?, cond?:[...]}] } ],
     gyms:      [ { id, name, map, leader, trainers:[ids], badge:{name,sprite},
                    entryCond:[...], entryDenied, needTrainers, leaderDenied,
                    rewards:[Aktionen], winText } ],
     quests:    [ { id, name, desc, rewards:[Aktionen] } ],
     maps:      [ { id, name, w, h, kind:"outdoor|indoor|cave", song, border, ambient? (MAP_AMBIENT: Schnee, Papier ...),
                    fogSight? (Nebel: Sichtweite in Feldern; alles dahinter verschwindet, siehe World.drawFog),
                    layers:{ ground:[], deco:[], objects:[],      // Tile-IDs, zeilenweise
                             collision:[],   // 0=automatisch (aus Tiles), 1=frei, 2=blockiert
                             encounter:[] }, // 0=automatisch (hohes Gras=Zone 1), 1-8=Zone, 9=keine
                    connections:{ north|south|west|east: {map, offset} }, // nahtlose Ränder
                    npcs:   [ { id, name, x, y, charset, dir, move:"none|turn|wander|pace_h|pace_v",
                                range, trainer, visibleIf:[...], pages:[{if:[...], do:[...]}] } ],
                    events: [ { id, name, x, y, trigger:"interact|step|enter|push" (push = nachdem ein Fels verschoben wurde),
                                sprite, solid, pushable? (schiebbarer Fels; liegt bei jedem Betreten wieder am Ausgangsort),
                                once, visibleIf:[...], pages:[{if:[...], do:[...]}] } ],
                    warps:  [ { id, x, y, kind:"step|push", dir, toMap, toX, toY, toDir,
                                cond:[...], denied } ],
                    encounters:[ { zone, name, rate, method? ("fish" = nur beim Angeln; rate = Bisschance;
                                   "fog" = auf Nebelkarten überall, auch ausserhalb des Grases),
                                   slots:[{species,min,max,weight,cond?}] } ] } ],
     songs:     [ { id, name, bpm, loop, tracks:[{wave, vol, seq}] } ],
     sfx:       [ { id, name, steps:[{w,f,f2?,d,v}] } ]
   }

   BEDINGUNGEN  { k:<art>, ...felder, not? }   – siehe Cond.defs  (z.B. {k:"hasBadge",gym:"gym1"})
   AKTIONEN     { k:<art>, ...felder }         – siehe Act.defs   (z.B. {k:"say",text:"Hallo"})
   Beide Registries enthalten je Eintrag "label" und "fields"; der Editor erzeugt
   daraus automatisch die Formulare. Es gibt bewusst KEINE frei ausführbaren Codefelder.

   SPIELSTAND G (getrennt vom Projekt, localStorage-Schlüssel leinenmeister.save.<projektId>):
     { format:"leinenmeister-save", version, projectId, name, rival, map, x, y, dir,
       money, time, steps, party:[monster], storage:[monster], bag:{itemId:anzahl},
       seen:{}, caught:{}, flags:{}, vars:{}, defeated:{trainerId:true}, badges:[gymId],
       quests:{id:"active|done"}, respawn:{map,x,y,dir}, npcState:{}, tiles:{},
       diff (Index der Schwierigkeitsstufe in DB.meta.difficulties), bike (sitzt auf dem Velo) }
     Monster-Instanz: { uid, species, nick, level, exp, hp, status, sleep, iv:{...},
                        moves:[{id,pp}], ot }

   ----------------------------------------------------------------------------
   3. NEUE FUNKTIONEN HINZUFÜGEN
   ----------------------------------------------------------------------------
   - Neue Inhalte (Karten, Monster, Attacken, Trainer, Arenen ...) NUR über Daten
     bzw. den Editor – die Engine referenziert keine konkreten Inhalte per ID.
   - Neue Ereignis-Aktion:   Eintrag in Act.defs  { label, fields, run: async (a, ctx) => {} }
   - Neue Bedingung:         Eintrag in Cond.defs { label, fields, test: (c) => bool }
   - Neuer Attacken-Effekt:  Battle.applyEffect erweitern + EFFECT_KINDS (Editor-Liste)
   - Neue Kampfanimation:    Eintrag in Battle.ANIMS
   - Neuer Dauer-Effekt um Monster: Zweig in Battle.monFx + Name in MON_FX; neue Kartenteilchen:
     Zweig in World.drawAmbient + Name in MAP_AMBIENT
   - Neue Schwierigkeitsstufe: Eintrag in DB.meta.difficulties (Editor -> Spiel & Regeln)
   - Neuer Tile-Typ (z.B. Surfen): Tile.kind ergänzen (TILE_KINDS) + World.passable/afterStep
   - Neuer Gegenstandstyp:   ITEM_CATS + Bag.useOnMon / Battle.useItem
   - Neue Menüseite:         Funktion in Menus + Eintrag in Menus.main
   - Neues Feld in einer Datentabelle: Standardwert in Data.migrate setzen, Feld im
     passenden Editor-Schema (Editor.SCHEMAS) ergänzen, hier dokumentieren.

   ----------------------------------------------------------------------------
   4. EDITOR ERWEITERN
   ----------------------------------------------------------------------------
   Der Editor ist schema-getrieben: Editor.SCHEMAS beschreibt je Datentabelle die
   Formularfelder  { k, label, t, ... }  mit Feldtypen
     text | area | int | num | bool | select (opts) | ref (Tabelle) | sprite | types |
     list (of: Felder) | conds | actions | lines
   Ein neues Feld = eine Zeile im Schema. Bedingungen/Aktionen kommen automatisch
   aus Cond.defs/Act.defs. Neue Editor-Seite: Eintrag in Editor.PAGES.
   LAYOUT: Das Aussehen steht in ED_CSS (Teil 1). Unter 1100 px Breite gilt das kompakte
   Layout (Media-Queries am Ende von ED_CSS): Navigation als Leiste oben, im Karteneditor
   (.ed-mapmain) Palette unten und Eigenschaften (.ed-side) als ausklappbares Fenster.
   Der Karten-Zoom (Editor.pages.maps.state: zoom, fit) passt sich der Fläche an.

   ----------------------------------------------------------------------------
   5. MIGRATION
   ----------------------------------------------------------------------------
   - Projekt: DB.version < DATA_VERSION -> Data.migrate() wendet DATA_MIGRATIONS[v]
     der Reihe nach an (jede Funktion hebt die Daten von Version v auf v+1).
   - Spielstand: Save.migrate() analog über SAVE_MIGRATIONS. Save.sanitize() entfernt
     Verweise auf gelöschte Inhalte (Monsterarten, Karten, Items), damit alte
     Spielstände nach Projektänderungen nicht abstürzen.
   - Bei Formatänderungen: DATA_VERSION/SAVE_VERSION erhöhen, Migration ergänzen,
     Änderungsprotokoll fortschreiben.

   ----------------------------------------------------------------------------
   6. BEKANNTE TECHNISCHE EINSCHRÄNKUNGEN
   ----------------------------------------------------------------------------
   - Ein Speicherplatz pro Projekt (zusätzlich Datei-Export/-Import).
   - localStorage ist auf ca. 5 MB begrenzt (Arbeitskopie + Sicherungen des Editors);
     für dauerhafte Sicherung immer JSON- oder HTML-Export verwenden.
   - Nahtlose Kartenränder zeigen nur die Tiles der Nachbarkarte (keine NPCs).
   - Ton startet erst nach der ersten Eingabe (Browser-Richtlinie).
   - Die Spielschleife ist an requestAnimationFrame gebunden (max. 60 Ticks/s).
   - Im Code dürfen die Zeichenfolgen für schliessende Script-Tags und HTML-Kommentar-
     Anfänge nicht wörtlich vorkommen (sonst bricht die Einbettung) – stets zusammensetzen.
   - Arbeitskopie des Editors: Beim Start gewinnt der neuere Stand (eingebettete Daten
     oder Arbeitskopie im localStorage, Vergleich über meta.savedAt). Das Titelbild zeigt
     "(ARBEITSKOPIE)", wenn die Arbeitskopie geladen wurde. Chrome teilt localStorage
     zwischen allen lokal geöffneten Dateien; Projekte werden über meta.id getrennt.
   - Texte mit mehr als zwei Zeilen werden wie im Original seitenweise mit A weitergeblättert;
     Ja/Nein-Fragen erscheinen erst nach der letzten Zeile.

   ----------------------------------------------------------------------------
   7. TESTEN UND FEHLERSUCHE
   ----------------------------------------------------------------------------
   - LMDebug (Abschnitt [13]) ist eine Testschnittstelle: Engine.manual = true hält die
     Echtzeitschleife an; LMDebug.ff(n) spult n Ticks vor, LMDebug.press(taste) drückt
     eine Taste, LMDebug.walk('UDLR') läuft Schritte, LMDebug.until(bedingung) wartet.
     Alle Module (G, DB, World, Battle, UI, Mon, Bag ...) sind in der Browser-Konsole
     direkt ansprechbar, z.B.  Mon.give(Mon.create('glutwelp', 20))  oder
     World.enter('bellstadt', 9, 12).
   - Im Projektordner liegen unter tests/ automatisierte Playwright-Tests
     (node tests/run_all.js), die Spielablauf, Kampf, Fangen, Shop, Speicher, Arena,
     Speichern/Laden, Editor und HTML-Export prüfen. Nach Änderungen ausführen.
   - Fehler in Ereignissen/Aktionen werden abgefangen und in der Konsole protokolliert
     ("Leinenmeister: ..."), damit fehlerhafte Daten das Spiel nicht anhalten.

   ----------------------------------------------------------------------------
   8. ÄNDERUNGSPROTOKOLL
   ----------------------------------------------------------------------------
   1.0.0  Erste Version: Engine, Startgebiet (Welpenhain, Route 1, Bellstadt, Arena,
          Route 2), 14 Monster, Hundeleinen-Fangsystem, Editor, HTML-Export.
          Schlichte Oberfläche ohne Geräte-Optik; Menüs passen ihre Breite an und
          kürzen zu lange Texte, damit nichts über Rahmen hinausläuft.
   1.0.1  Starterwahl zeigt das Monster (Bild, Name, Typ). Neue Aktionen "showMonster" /
          "hideMonster" (UI.showMon / UI.hideMon); "giveMonster" zeigt das Monster bei
          der Übergabe.
   1.0.2  Editor leichter erreichbar: Eintrag EDITOR im Titelmenü, Direktstart über
          "#editor" und die Begleitdatei Animora-Morgenrot-Editor.html.
          Zeitlich begrenzte Testversionen (Trial, Project.buildTrialHTML, Editor-Schaltfläche).
   1.0.3  Editor für schmale Bildschirme (Tablet, Handy, Faltgerät): Navigation als Leiste,
          Karte über die ganze Breite, "Ganze Karte"-Zoom als Vorgabe, Zwei-Finger-Zoom,
          Tile-Palette als Leiste unten, Eigenschaften als ausklappbares Fenster.
          Musik ist standardmässig AUS (OPTIONEN -> MUSIK); im Editor läuft nie Musik.
   1.0.4  Karteneditor: Schaltfläche "Grösse…" neben der Kartenauswahl; Dialog fügt Felder je
          Seite an oder entfernt sie, füllt neue Felder mit Boden und passt die nahtlosen
          Kartenränder an. Wischbare Leisten zeigen einen Pfeil; Kopfleiste passt aufs Handy.
   1.0.5  Karteneditor: Werkzeug "Auswählen" als Vorgabe. Antippen wählt die zusammenhängende
          Sache (Haus, Teich, NPC ...), Ziehen verschiebt sie, die Auswahl-Leiste bietet
          Kopieren/Löschen/Bearbeiten. Übergänge samt Rückweg wandern beim Verschieben mit.
   1.1.0  Grosse Erweiterung. WELT: Startdorf neu angelegt (Hundewiese, Ausgang nach Osten), vier neue
          Städte (Tupperwil, Grubenau, Käsingen, Amtshausen) mit Routen 2-5, zusammen 5 Arenen in neuer
          Reihenfolge (Flug, Plastik, Boden/Gestein, Käse, Büro/Glitzer), 36 Monster, 19 Typen (neu:
          Plastik, Käse, Büro, Glitzer), 71 Attacken, viel mehr Personen, vier Aufgaben.
          ENGINE: Schwierigkeitsstufen (DB.meta.difficulties, G.diff, Game.diff()); Angeln (Item.fieldUse
          "fish", Begegnungstabelle method "fish", World.fish); platzende Monster (Monster.burst,
          Battle.burst/unburst); Angriffsbilder (sprites.frontAtk/backAtk); Leerlauf-Bewegungen und
          Dauer-Effekte im Kampf (MON_IDLE, MON_FX, Battle.monFx); neue Leinen-Animation je Leinenart
          (Battle.leashStyle/drawLeash); animierte Kacheln mit Tempo und Versatz je Feld (Tile.speed),
          aufwirbelndes Gras, Kartenteilchen (Map.ambient, World.drawAmbient); 5 neue Kampfanimationen.
          BALANCE: Arenaleiter liegen auf MITTEL etwa auf dem erwarteten Level des Spielers; siehe
          tests/t24_balance.js (Simulation der Leiterkämpfe je Stufe und Starter).
          VELO: Aufgabe in Tupperwil (kaputtes Velo + 5 Teile -> Werkstatt); G.bike, World.riding/toggleBike,
          DB.meta.bikeCharset, Item.fieldUse "bike" (zu Fuss 1, mit B 2, auf dem Velo 3 Pixel je Tick).
          RÄTSEL: schiebbare Felsen (Event.pushable, World.pushBlock), Auslöser "push", Bedingung "blockAt".
          LEGENDÄR: Typ Stahl, RAMBOSS (Stahl/Kampf) in der Kriegerhöhle auf Route 4 hinter zwei Rätseln;
          Monster.needLeash = nur mit der Meisterleine fangbar (liegt im Schnee am Alpsteig).
   1.1.1  Spiel und Editor getrennt: Animora-Morgenrot.html ist das reine Spiel ohne Editor, der Editor steckt
          nur noch in Animora-Morgenrot-Editor.html. Export: "Spiel exportieren" (ohne Editor) und
          "Editor-Datei exportieren". Testversionen enthalten keinen Editor mehr. Die Spieldatei
          beachtet keine Arbeitskopie des Editors. Data.solidAt (statische Kollisionsprüfung).
   1.2.0  Neues Gebiet: Route 6 (Nebelpfad) und Nebelmoor mit sechster Arena (Geist/Psycho, Leiterin Selma),
          Südtor in Amtshausen. 56 Monster: dritte Stufe für alle drei Starter (ab Level 34), Weiter-
          entwicklungen für Frostel, Spukel, Hirnix, Schlinger, Zwickel, Drakling; neu Socki/Sockrates,
          Kissi/Albtraum, Nebling, Orakli, Schraubi/Bohrox, Pilzling/Fungor. Kartenteilchen "Nebel".
          BESCHÄDIGTE FORM (Monster.hurt, Mon.hurtForm/types/moveLocked, Battle.crack): FLASCHI ist Plastik;
          mit Schaden bekommt die Flasche einen Riss, wird Typ Wasser und kann erst dann Wasser-Attacken einsetzen.
          SPIELSTÄNDE: Stände der Versionen 1.1.x laufen unverändert weiter (gleiche Projekt-ID, bestehende Karten
          behalten ihre Koordinaten; Prüfvorlage tests/fixtures/spielstand_1_1_1.json). Stände der alten Welt (1.0.x)
          lassen sich am Titelbild übernehmen (Save.adoptLegacy: Team, Speicher, Beutel, Geld, Lexikon).
          NEBEL als Mechanik (Map.fogSight, World.fogSight/drawFog/fogAppear, Begegnungsart "fog", Item.light): auf Route 6
          und in Nebelmoor sieht man nur 2-3 Felder weit, Monster tauchen als Schatten überall auf; die Laterne hilft.
          EIS (Tile-Art "ice", World.afterStep): man rutscht, bis etwas im Weg ist -> Eisgrotte bei Käsingen (Rutschrätsel;
          tests/t27 beweist, dass es keine Sackgasse gibt). QUIZ (Aktion "choice"), KAMPFSCHULE (drei Trainerkämpfe ohne
          Heilung, wiederholbar), RUDELFÜHRER (Aktion wildBattle mit strong/noFlee/win/flee: beste Anlagen, keine Flucht).
          GEGENSTÄNDE: Top-Beleber, Leckerli (Item.bait), Duftspray (fieldUse "repel"), Heimleine (fieldUse "home"),
          Kraftfutter (Item.ivUp), Laterne (Item.light). STATUS: Geblendet (halbe Trefferchance) und Angst (traut sich
          manchmal nicht anzugreifen) – beide klingen ab und enden mit dem Kampf (STATUS.volatile); Typ-Immunitäten.
          130 ATTACKEN (39 neu, jede Art lernt bis in hohe Level dazu). GRAFIK: alle 56 Monster blinzeln und verziehen
          bei Treffern das Gesicht (sprites.blink/ouch), weisser Trefferblitz mit Rückstoss, Stauchen/Strecken beim
          Ausholen, Bodenschatten, Wurf-Bilder des Spielers (tr_hero_back_b/_c). ZWICKEL wird ab Level 28 zu SCHEROX,
          dem Krabbenkönig mit Krone (neue Bilder in art_krone, Attacke Superkante); bei einer Entwicklung lernt ein
          Monster jetzt auch die Attacken der neuen Form, deren Level es schon überschritten hat (Mon.evoMoves).
          GOLDBAND (Lehr-Gegenstand: Item.teachFor/teachMoves/teachEvery, Mon.teachAt, m.teach): RAMBOSS lernt damit alle
          5 Level BOLLWERK (Verteidigung +3), KRIEGSSCHREI (Status "shake": drei Runden kein Angriff, je Gegner einmal pro
          Kampf) und ENDSCHLAG (Effekt "ohko": K.-o. mit einem Schlag, 1 AP). Das Band liegt am Ende einer Hinweiskette:
          Pergament unter Ramboss -> Seherin -> Kriegerorden (Route 6) -> Arno (Grubenau) -> Kriegergruft am Alpsteig
          (Losung, drei Wächter, Flammenrätsel). KRAFTRIEGEL (Item.ap) füllt AP auf, GOLDKNOCHEN (Item.levelUp) gibt ein
          Level. Eigene Kampfanimation "claw" für die Superkante. NEUER NAME: das Spiel heisst ANIMORA – MORGENROT, die
          Dateien Animora-Morgenrot(.html/-Editor.html); Spielstand-Schlüssel und Projekt-ID bleiben wie bisher.
          Figuren auf der Karte blinzeln
          (Sprite <frame>_blink, wird in data/make_data aus dem Standbild erzeugt; World.drawChar).
   1.3.0  STUFEN heissen EINFACH / MITTEL / SCHWIERIG. STAHL ("Metall") ist jetzt sehr effektiv gegen Plastik; das
          Scheren-Animora Schnippi (und Schnappox) ist Plastik/Stahl. Einen eigenen Typ "Schere" gibt es nicht.
          TYP-FOLGEN (DB.types[].hitStatus = [{type, status}]): PLASTIK fängt bei Feuer-Treffern Feuer und zerbröselt bei
          Wasser-Treffern zu MIKROPLASTIK (neuer Status "micro": jede Runde 1/8 LP, 25 % mehr Schaden). Folion/Tütli schwächer.
          87 ANIMORAS (31 neue, davon 15 Weiterentwicklungen; Nebling, Orakli und Bodenlos entwickeln sich jetzt), 145 Attacken.
          FÜNF ZWISCHENROUTEN zum Leveln (Wiesenpfad, Heckengasse, Geröllhang, Wolkensteig, Laternenweg; je vier Trainer,
          zwei mit Rasthaus), eingehängt zwischen Stadt und bisheriger Route – die alten Karten behalten ihre Koordinaten.
          LEVELKURVE: von Etappe zu Etappe steigen die Trainer-Level um höchstens 5 (tests/t29 prüft das).
          SIEGERSTRASSE (nur mit sechs Medaillen) und ANIMORA-LIGA: Halle mit Heilung, vier Meister (Klingen, Eis/Wasser,
          Stahl/Elektro, Drache/Geist), Thronsaal. Schlussszene: der Rivale weint und ruft seine Mama – sie ist die
          Endgegnerin (sechs Animoras bis Level 48, Mamabär). Champion wird man erst dort (Flag "champion").
          Die Karten der Version 1.3 entstehen in data/maps.js auf einer "Leinwand" (cv/cvP/cvV/cvR) statt aus Textzeilen.
          Quellen liegen jetzt im Repository unter quellen/.
   1.3.1  CHEAT-VERSION als eigene, vierte Datei (Animora-Morgenrot-Cheat.html, nur zum Testen): Menü CHEATS mit allen
          Gegenständen, Geld, Tempo, Rennen, Teleport, Medaillen, Team-Hilfen, Schaltern für wilde Animoras, 1-LP-Gegner
          und Wände; eigener Spielstand. Das normale Spiel bleibt unverändert bis auf den leeren Einhängepunkt
          Menus.extra und das rollende Hauptmenü (8 Zeilen). tests/t30 prüft Cheats und Trennung.
   1.3.2  CHEAT-VERSION: Mit TEMPO 2x/4x/8x hing das Spiel fest (A und B kamen nicht mehr an), weil mehrere Ticks direkt
          hintereinander liefen und der zweite die Tastendrücke des ersten löschte, bevor ein Menü sie sah. Jetzt läuft
          jeder Zusatz-Tick als eigene Aufgabe; die Tastenwiederholung bleibt in echter Zeit gleich. tests/t31 bedient die
          Cheat-Datei in Echtzeit mit echten Tasten und mit den Touch-Tasten (Handy-Grösse) bei jedem Tempo.
   1.4.0  DONRATH – Krone des Sturms: zweites legendäres Animora (Nr. 88, Elektro/Flug, nur mit der MEISTERLEINE fangbar),
          geflügelter Hirsch mit goldenem Geweih und Blitzkrone (Grafiken in art/art_donrath.js). Signatur-Attacke KRONENBLITZ
          mit eigener Animation "crown". Neue Karte STURMWALD östlich am Ende der Siegerstrasse (nur mit sechs Medaillen
          erreichbar): Gewitter (Map.ambient "storm": Regen, alle ~9 s ein Blitz, das Bild hellt sich zeilenweise auf),
          Tempelruine mit neuen Kacheln (Steinplatten, Säulenstumpf, Ruinenmauer), Waldhüter mit Hinweisen, zwei Trainer,
          eine versteckte Meisterleine im vom Blitz gespaltenen Baum. Donrath (Lv 45) wartet im Tempel, bis es gefangen ist.
   1.5.0  ANIMORAS NEU GEZEICHNET: FARBIG IN 4-FACHER AUFLÖSUNG (HD). Welt, Figuren, Menüs und Schrift bleiben im
          Game-Boy-Look; alle Animora-Bilder (vorne, blinzeln, getroffen, hinten, Symbol) sind neu, detailliert und farbig.
            - Zeichnungen: quellen/hd/mon/<id>.js, gemalt mit dem HD-Maler quellen/hd/hdpaint.js (Teile mit Farbrampen,
              plastische Schattierung, Kontur, Schlagschatten, Augen-Helfer); Anleitung quellen/hd/ANLEITUNG.md.
              build.js -> data/make_data.js -> hd/build_hd.js rendert sie zu PNG in DB.hd (Zwischenspeicher hd/cache).
            - DB.hd[spriteKey] = { w, h, png } (w/h in Game-Boy-Pixeln, Bild 4x so gross; Rückansicht 64x64) oder
              { w, h, base, x, y, png } = Ausschnitt über "base" (Blinzeln, getroffen). Gfx.loadHD dekodiert beim Start.
            - Gfx.k = interne Auflösung (1..4 Bildpunkte je Game-Boy-Pixel; Shell.layout: Anzeigegrösse x Pixeldichte).
              Gezeichnet wird weiter in 160x144-Koordinaten (Canvas-Transformation).
            - Gfx.mon(key) liefert das HD-Bild (sonst das klassische 1x-Bild); Canvas.lw/.lh = Grösse in Game-Boy-Pixeln;
              zeichnen mit Gfx.drawC / Gfx.monSpr. Gfx.present blendet/invertiert auch farbige Bildpunkte;
              Gfx.read() liefert das Bild in 160x144 (für Tests).
            - Die 1x-Bilder bleiben im Editor bearbeitbar und gelten für Animoras ohne HD-Zeichnung sowie für
              OPTIONEN -> BILDER KLASSIK (dann k = 1).
          GANZES SPIEL FARBIG (Game-Boy-Color-Stil): Jede Grafik (Kacheln, Figuren, Trainerbilder, Gegenstände, Medaillen,
          Logo …) hat eine eigene Palette aus vier Farben (DB.spal[spriteKey] = '#c0 #c1 #c2 #c3', erzeugt aus den Regeln in
          data/farbwelt.js); Gfx.palOf(key) wählt sie, Gfx.render färbt damit. Die Oberfläche nutzt Gfx.UI_COLORS (weisse
          Kästen, blauer Rahmen, dunkle Schrift), der LP-Balken wird grün/gelb/rot. Animora-Symbole auf der Karte (z.B.
          Ramboss) erscheinen als HD-Bild. BILDER KLASSIK schaltet alles zurück auf die gewählte grüne Game-Boy-Palette
          (OPTIONEN -> FARBE gibt es nur dort).
          Frei stehende Möbel (Fernseher, Computer, Tische, Hocker, Betten, Topfpflanzen …; DB.sfree[spriteKey] = Ränder
          'tblr' mit Boden) zeigen im Modus FARBIG den echten Boden rundherum: Gfx.outside macht alles ausserhalb der
          Kontur durchsichtig. Alle 88 Animoras sind neu gezeichnet (hd/mon/*.js).
          Kampfanimationen und Dauer-Effekte sind farbig (Battle.ANIM_COLORS / Battle.FX_COLORS: Feuer orange, Wasser blau …;
          neue Animationen brauchen dort einen Eintrag, sonst nutzen sie die Farben der Oberfläche).
   ============================================================================ */
'use strict';
