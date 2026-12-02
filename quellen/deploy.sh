#!/bin/sh
# Baut das Spiel, kopiert beide HTML-Dateien ins Repository und gleicht die Quellen (quellen/) ab.
cd "$(dirname "$0")" && node build.js > out/build.log 2>&1 || { grep -v "^    at" out/build.log | head -30; exit 1; }
R=/home/user/Game-Idears
cp out/Animora-Morgenrot.html out/Animora-Morgenrot-Editor.html out/Animora-Morgenrot-Cheat.html $R/ && mkdir -p $R/quellen && rm -rf $R/quellen/src $R/quellen/data $R/quellen/art && cp -r src data art $R/quellen/ && cp build.js deploy.sh make_trial.js tools_sheet.js tools_maps.js tools_galerie.js tools_atlas.js $R/quellen/ && rm -rf $R/quellen/hd && mkdir -p $R/quellen/hd && cp -r hd/mon hd/hdpaint.js hd/render.js hd/build_hd.js hd/ANLEITUNG.md $R/quellen/hd/ && tail -1 out/build.log | cut -c1-140
