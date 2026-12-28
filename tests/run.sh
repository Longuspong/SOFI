#!/usr/bin/env bash
# Alle Tests parallel: jede Testdatei ein Prozess, die langen in Teilen (Vergleich mit dem Web-Stand, Kampfbildschirm).
# Aufruf aus dem Projektordner: bash tests/run.sh
set -u
cd "$(dirname "$0")/.."
GODOT="${GODOT:-godot}"
TMP="$(mktemp -d)"
"$GODOT" --headless --path . --import >"$TMP/import.log" 2>&1
grep -E "SCRIPT ERROR|Parse Error" "$TMP/import.log" && echo "Fehler beim Einlesen"
pids=(); names=()
start() { SHARD="$2" "$GODOT" --headless --path . -s tests/run.gd -- "$1" >"$TMP/$3.log" 2>&1 & pids+=($!); names+=("$3"); }
for i in 0 1 2 3; do start test_parity "$i/4" "parity-$i"; done
for i in 0 1; do start test_view "$i/2" "view-$i"; done
for f in tests/test_*.gd; do
  n="$(basename "$f" .gd)"
  case "$n" in test_parity|test_view) ;; *) start "$n" "0/1" "$n" ;; esac
done
fail=0
for i in "${!pids[@]}"; do
  if wait "${pids[$i]}" && ! grep -q "SCRIPT ERROR" "$TMP/${names[$i]}.log"; then
    echo "ok    ${names[$i]}: $(grep -E 'Tests, ' "$TMP/${names[$i]}.log")"
  else
    fail=1
    echo "FEHLER ${names[$i]}:"
    grep -vE "^(ok|Godot Engine)" "$TMP/${names[$i]}.log" | head -40
  fi
done
rm -rf "$TMP"
exit $fail
