#!/usr/bin/env bash
# Android-App bauen und prüfen. Ergebnis: build/xarc-<Version>.apk und ein Link, der die Veröffentlichung vorbereitet.
# Braucht den Schlüssel in der Umgebung (README, „Android-App bauen“). Der Text zur Version steht in docs/neuigkeiten.md.
set -euo pipefail
cd "$(dirname "$0")/.."
GODOT="${GODOT:-godot}"
# Unterschrift der Apps, die schon auf Handys sind (öffentlicher Fingerabdruck). Android nimmt Updates nur mit derselben an.
SIGNED_BY="2e0a09ce896a97f8191f3295622db63447a975a49b9a69b681d4dbff159c4623"

VERSION="$(sed -n 's/^config\/version="\(.*\)"$/\1/p' project.godot)"
CODE="$(sed -n 's/^version\/code=//p' export_presets.cfg)"
IFS=. read -r a b c <<<"$VERSION"
[ "$CODE" = "$((a * 10000 + b * 100 + c))" ] || { echo "version/code in export_presets.cfg muss $((a * 10000 + b * 100 + c)) sein, ist $CODE"; exit 1; }
: "${GODOT_ANDROID_KEYSTORE_RELEASE_PATH:?Schlüssel fehlt, siehe README}"

mkdir -p build
touch build/.gdignore
OUT="build/xarc-$VERSION.apk"
rm -f "$OUT"
"$GODOT" --headless --path . --export-release Android "$OUT" 2>&1 | grep -E "ERROR|FEHLER" || true
[ -s "$OUT" ] || { echo "Export fehlgeschlagen"; exit 1; }

SIGNER="$(ls -d "${ANDROID_HOME:-/opt/android}"/build-tools/*/apksigner 2>/dev/null | sort -V | tail -1)"
if [ -n "$SIGNER" ]; then
  "$SIGNER" verify --print-certs "$OUT" | grep -qi "SHA-256 digest: $SIGNED_BY" || {
    echo "Achtung: anderer Schlüssel als bisher. Android lehnt diese App als Update ab."; exit 1; }
  echo "Unterschrift stimmt."
fi
ls -la "$OUT" | awk '{printf "%s  %.1f MB\n", $NF, $5 / 1048576}'
python3 - "$VERSION" "$(git rev-parse --abbrev-ref HEAD)" <<'PY'
import re, sys, urllib.parse
version, branch = sys.argv[1:]
text = open("docs/neuigkeiten.md", encoding="utf-8").read()
part = re.search(r"^## %s\b[^\n]*\n(.*?)(?=^## |\Z)" % re.escape(version), text, re.S | re.M)
if not part:
    sys.exit("In docs/neuigkeiten.md fehlt der Abschnitt „## %s“." % version)
q = urllib.parse.urlencode({"tag": "v" + version, "target": branch, "title": "xARC " + version, "body": part.group(1).strip()}, quote_via=urllib.parse.quote)
print("Veröffentlichen: https://github.com/Longuspong/SOFI/releases/new?" + q)
PY
