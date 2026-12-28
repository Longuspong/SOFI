#!/usr/bin/env bash
# Baut das Spiel fürs Web nach build/web. Läuft hier und bei Vercel. Fehlt Godot, wird es geladen (tools/godot.sh).
set -euo pipefail
cd "$(dirname "$0")/.."
source tools/godot.sh web_nothreads_release.zip

rm -rf build/web
mkdir -p build/web
touch build/.gdignore
"$GODOT" --headless --path . --import 2>&1 | grep -E "ERROR|Parse" || true
"$GODOT" --headless --path . --export-release Web build/web/index.html 2>&1 | grep -vE "savepack|daemon at tcp" || true
cp tools/export/icon-32.png tools/export/icon-180.png tools/export/icon-192.png tools/export/icon-512.png tools/export/manifest.webmanifest tools/export/sw.js build/web/
test -s build/web/index.wasm && test -s build/web/index.pck
ls -la build/web
