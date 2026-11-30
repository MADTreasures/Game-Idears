#!/bin/sh
# Baut das Spiel und kopiert beide HTML-Dateien ins Repository.
cd "$(dirname "$0")" && node build.js > out/build.log 2>&1 || { grep -v "^    at" out/build.log | head -30; exit 1; }
cp out/Animora-Morgenrot.html out/Animora-Morgenrot-Editor.html /home/user/Game-Idears/ && tail -1 out/build.log | cut -c1-140
