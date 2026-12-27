#!/usr/bin/env bash
# Baut das Spiel fürs Web nach build/web. Läuft hier und bei Vercel.
# Fehlt Godot, wird es geladen und in node_modules/.cache abgelegt (diesen Ordner hebt Vercel zwischen den Bauten auf).
set -euo pipefail
cd "$(dirname "$0")/.."
VERSION=4.8
BASE="https://github.com/godotengine/godot-builds/releases/download/$VERSION-stable"
CACHE="$PWD/node_modules/.cache/godot-$VERSION"
TPL_HOME="${XDG_DATA_HOME:-$HOME/.local/share}/godot/export_templates/$VERSION.stable"

GODOT="${GODOT:-$(command -v godot || true)}"
if [ -z "$GODOT" ]; then
  mkdir -p "$CACHE"
  touch node_modules/.gdignore
  GODOT="$CACHE/godot"
  if [ ! -x "$GODOT" ]; then
    echo "Lade Godot $VERSION …"
    curl -fsSL --retry 5 --retry-all-errors -o "$CACHE/godot.zip" "$BASE/Godot_v$VERSION-stable_linux.x86_64.zip"
    (cd "$CACHE" && { unzip -qo godot.zip 2>/dev/null || python3 -m zipfile -e godot.zip . || bsdtar -xf godot.zip; })
    mv "$CACHE/Godot_v$VERSION-stable_linux.x86_64" "$GODOT"
    chmod +x "$GODOT"
    rm -f "$CACHE/godot.zip"
  fi
fi
"$GODOT" --version

if [ ! -f "$TPL_HOME/web_nothreads_release.zip" ]; then
  mkdir -p "$TPL_HOME" "$CACHE"
  touch node_modules/.gdignore
  if [ ! -f "$CACHE/web_nothreads_release.zip" ]; then
    echo "Lade Web-Vorlage …"
    node tools/export/fetch-template.mjs "$BASE/Godot_v$VERSION-stable_export_templates.tpz" templates/web_nothreads_release.zip "$CACHE/web_nothreads_release.zip"
  fi
  cp "$CACHE/web_nothreads_release.zip" "$TPL_HOME/"
fi

rm -rf build/web
mkdir -p build/web
touch build/.gdignore
"$GODOT" --headless --path . --import 2>&1 | grep -E "ERROR|Parse" || true
"$GODOT" --headless --path . --export-release Web build/web/index.html 2>&1 | grep -vE "savepack|daemon at tcp" || true
cp tools/export/icon-32.png tools/export/icon-180.png tools/export/icon-192.png tools/export/icon-512.png tools/export/manifest.webmanifest tools/export/sw.js build/web/
test -s build/web/index.wasm && test -s build/web/index.pck
ls -la build/web
