# Stellt Godot und einzelne Exportvorlagen bereit, wo sie fehlen (Vercel, GitHub).
# Einbinden aus dem Projektordner: source tools/godot.sh <Vorlage> …   Danach steht das Programm in $GODOT.
# Geladenes liegt in node_modules/.cache. Diesen Ordner hebt Vercel zwischen den Bauten auf.
GODOT_VERSION=4.8
GODOT_BASE="https://github.com/godotengine/godot-builds/releases/download/$GODOT_VERSION-stable"
GODOT_CACHE="$PWD/node_modules/.cache/godot-$GODOT_VERSION"
GODOT_TEMPLATES="${XDG_DATA_HOME:-$HOME/.local/share}/godot/export_templates/$GODOT_VERSION.stable"

GODOT="${GODOT:-$(command -v godot || true)}"
if [ -z "$GODOT" ]; then
  mkdir -p "$GODOT_CACHE"
  touch node_modules/.gdignore
  GODOT="$GODOT_CACHE/godot"
  if [ ! -x "$GODOT" ]; then
    echo "Lade Godot $GODOT_VERSION …"
    curl -fsSL --retry 5 --retry-all-errors -o "$GODOT_CACHE/godot.zip" "$GODOT_BASE/Godot_v$GODOT_VERSION-stable_linux.x86_64.zip"
    (cd "$GODOT_CACHE" && { unzip -qo godot.zip 2>/dev/null || python3 -m zipfile -e godot.zip . || bsdtar -xf godot.zip; })
    mv "$GODOT_CACHE/Godot_v$GODOT_VERSION-stable_linux.x86_64" "$GODOT"
    chmod +x "$GODOT"
    rm -f "$GODOT_CACHE/godot.zip"
  fi
fi
export GODOT
"$GODOT" --version

for template in "$@"; do
  [ -f "$GODOT_TEMPLATES/$template" ] && continue
  mkdir -p "$GODOT_TEMPLATES" "$GODOT_CACHE"
  touch node_modules/.gdignore
  if [ ! -f "$GODOT_CACHE/$template" ]; then
    echo "Lade Vorlage $template …"
    node tools/export/fetch-template.mjs "$GODOT_BASE/Godot_v$GODOT_VERSION-stable_export_templates.tpz" "templates/$template" "$GODOT_CACHE/$template"
  fi
  cp "$GODOT_CACHE/$template" "$GODOT_TEMPLATES/"
done
