#!/usr/bin/env bash
# Neue Version der Android-App auf GitHub veröffentlichen. Läuft dort bei jedem Hochladen (.github/workflows/app.yml).
#   bash tools/release.sh check     schreibt „build=yes“, wenn es die Version aus project.godot noch nicht gibt und der Schlüssel da ist
#   bash tools/release.sh publish   stellt build/xarc-<Version>.apk mit dem Text aus docs/neuigkeiten.md online
set -euo pipefail
cd "$(dirname "$0")/.."
VERSION="$(sed -n 's/^config\/version="\(.*\)"$/\1/p' project.godot)"

case "${1:-}" in
  check)
    known="$(gh release list --exclude-drafts --limit 200 --json tagName --jq '.[].tagName')"
    if grep -qxF "v$VERSION" <<<"$known"; then
      echo "::notice title=Nichts zu tun::Version $VERSION ist schon veröffentlicht."
    elif [ -z "${XARC_KEYSTORE:-}" ]; then
      echo "::warning title=Schlüssel fehlt::Version $VERSION ist neu, aber das Secret XARC_KEYSTORE fehlt noch. So geht es: README, „Neue Version veröffentlichen“."
    else
      echo "Version $VERSION ist neu und wird gebaut."
      echo "build=yes" >>"$GITHUB_OUTPUT"
    fi
    ;;
  publish)
    # Die Versionsmarke darf GitHub erst dann auf genau diesen Stand setzen, wenn der Arbeitsablauf auch im Hauptzweig liegt.
    # Bis dahin sitzt sie auf dem Hauptzweig. Für die App zählt nur die angehängte Datei.
    target=()
    git fetch -q --depth 1 origin "$DEFAULT_BRANCH"
    if git diff --quiet FETCH_HEAD HEAD -- .github/workflows; then target=(--target "$(git rev-parse HEAD)"); fi
    gh release create "v$VERSION" "build/xarc-$VERSION.apk" --title "xARC $VERSION" --notes-file build/neuigkeiten.md "${target[@]}"
    echo "::notice title=Veröffentlicht::Version $VERSION ist online. In der App auf „Aktualisieren“ tippen."
    ;;
  *) echo "Aufruf: bash tools/release.sh check|publish"; exit 1 ;;
esac
