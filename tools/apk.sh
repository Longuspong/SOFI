#!/usr/bin/env bash
# Android-App bauen und prüfen. Ergebnis: build/xarc-<Version>.apk, build/neuigkeiten.md und ein Link, mit dem man sie
# von Hand veröffentlichen kann. Auf GitHub läuft das von selbst (.github/workflows/app.yml).
# Der Schlüssel kommt aus XARC_KEYSTORE (ein Text „Name:Passwort:Datei als Base64“, so liegt er als Secret bei GitHub)
# oder aus GODOT_ANDROID_KEYSTORE_RELEASE_PATH, _USER und _PASSWORD. Siehe README, „Android-App bauen“.
set -euo pipefail
cd "$(dirname "$0")/.."
# Unterschrift der Apps, die schon auf Handys sind (öffentlicher Fingerabdruck). Android nimmt Updates nur mit derselben an.
SIGNED_BY="2e0a09ce896a97f8191f3295622db63447a975a49b9a69b681d4dbff159c4623"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

VERSION="$(sed -n 's/^config\/version="\(.*\)"$/\1/p' project.godot)"
CODE="$(sed -n 's/^version\/code=//p' export_presets.cfg)"
IFS=. read -r a b c <<<"$VERSION"
[ "$CODE" = "$((a * 10000 + b * 100 + c))" ] || { echo "version/code in export_presets.cfg muss $((a * 10000 + b * 100 + c)) sein, ist $CODE"; exit 1; }

mkdir -p build
touch build/.gdignore
LINK="$(python3 - "$VERSION" "$(git rev-parse --abbrev-ref HEAD)" <<'PY'
import re, sys, urllib.parse
version, branch = sys.argv[1:]
text = open("docs/neuigkeiten.md", encoding="utf-8").read()
part = re.search(r"^## %s\b[^\n]*\n(.*?)(?=^## |\Z)" % re.escape(version), text, re.S | re.M)
if not part:
    sys.exit("In docs/neuigkeiten.md fehlt der Abschnitt „## %s“." % version)
body = part.group(1).strip()
open("build/neuigkeiten.md", "w", encoding="utf-8").write(body + "\n")
q = urllib.parse.urlencode({"tag": "v" + version, "target": branch, "title": "xARC " + version, "body": body}, quote_via=urllib.parse.quote)
print("https://github.com/Longuspong/SOFI/releases/new?" + q)
PY
)"

# Schlüssel auspacken und prüfen, bevor etwas Langes anfängt
if [ -n "${XARC_KEYSTORE:-}" ]; then
  rest="${XARC_KEYSTORE#*:}"
  [ "$rest" != "$XARC_KEYSTORE" ] && [ "${rest#*:}" != "$rest" ] || { echo "XARC_KEYSTORE hat nicht die Form Name:Passwort:Datei. Bitte den ganzen Text einfügen."; exit 1; }
  base64 -di <<<"${rest##*:}" >"$TMP/key" 2>/dev/null || true
  export GODOT_ANDROID_KEYSTORE_RELEASE_PATH="$TMP/key" GODOT_ANDROID_KEYSTORE_RELEASE_PASSWORD="${rest%:*}"
  GODOT_ANDROID_KEYSTORE_RELEASE_USER="$(tr -d '[:space:]' <<<"${XARC_KEYSTORE%%:*}")"
  export GODOT_ANDROID_KEYSTORE_RELEASE_USER
fi
: "${GODOT_ANDROID_KEYSTORE_RELEASE_PATH:?Schlüssel fehlt, siehe README}"
ANDROID_HOME="${ANDROID_HOME:-/opt/android}"
JAVA_HOME="${JAVA_HOME:-$(dirname "$(dirname "$(readlink -f "$(command -v java)")")")}"
FOUND="$("$JAVA_HOME/bin/keytool" -list -v -keystore "$GODOT_ANDROID_KEYSTORE_RELEASE_PATH" -alias "$GODOT_ANDROID_KEYSTORE_RELEASE_USER" \
  -storepass:env GODOT_ANDROID_KEYSTORE_RELEASE_PASSWORD 2>/dev/null | sed -n 's/^[[:space:]]*SHA256: *//p' | tr -d ':' | tr 'A-F' 'a-f' | sort -u)" || true
[ -n "$FOUND" ] || { echo "Der Schlüssel lässt sich nicht öffnen: unvollständig kopiert, oder Name oder Passwort stimmen nicht."; exit 1; }
[ "$FOUND" = "$SIGNED_BY" ] || { echo "Das ist nicht der Schlüssel der bisherigen Apps. Android würde diese App als Update ablehnen."; exit 1; }

source tools/godot.sh android_release.apk
# Eigene Einstellungen nur für diesen Bau: Auf einem frischen Rechner kennt Godot weder Java noch das Android-SDK
mkdir -p "$TMP/config/godot"
printf '[gd_resource type="EditorSettings" format=3]\n\n[resource]\nexport/android/java_sdk_path = "%s"\nexport/android/android_sdk_path = "%s"\n' \
  "$JAVA_HOME" "$ANDROID_HOME" >"$TMP/config/godot/editor_settings-$GODOT_VERSION.tres"
OUT="build/xarc-$VERSION.apk"
rm -f "$OUT"
[ -d .godot/imported ] || "$GODOT" --headless --path . --import 2>&1 | grep -E "ERROR|Parse" || true
XDG_CONFIG_HOME="$TMP/config" "$GODOT" --headless --path . --export-release Android "$OUT" >"$TMP/export.log" 2>&1 || true
[ -s "$OUT" ] || { echo "Export fehlgeschlagen:"; grep -vE "^\s*$|%|DONE" "$TMP/export.log" | tail -30; exit 1; }
grep -E "ERROR|FEHLER" "$TMP/export.log" || true

SIGNER="$(ls -d "$ANDROID_HOME"/build-tools/*/apksigner | sort -V | tail -1)"
"$SIGNER" verify --print-certs "$OUT" >"$TMP/certs" 2>/dev/null || true
grep -qi "SHA-256 digest: $SIGNED_BY" "$TMP/certs" || { echo "Die App trägt nicht die richtige Unterschrift."; exit 1; }
echo "Unterschrift stimmt."
ls -la "$OUT" | awk '{printf "%s  %.1f MB\n", $NF, $5 / 1048576}'
[ -n "${GITHUB_ACTIONS:-}" ] || echo "Von Hand veröffentlichen: $LINK"
