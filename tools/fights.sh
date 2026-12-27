#!/usr/bin/env bash
# Alle Kämpfe von Akt 1 durchrechnen, auf vier Prozesse verteilt.  bash tools/fights.sh [Kämpfe] [Filter] [+Stufe]
set -u
cd "$(dirname "$0")/.."
TMP="$(mktemp -d)"
for i in 0 1 2 3; do
  SHARD="$i/4" timeout "${LIMIT:-100}" "${GODOT:-godot}" --headless --path . -s tools/fights.gd -- "${1:-12}" "${2:-}" "${3:-0}" >"$TMP/$i" 2>&1 &
done
wait
grep -hE "SCRIPT ERROR|Parse Error" -A3 "$TMP"/* | head -20
grep -h "^R" "$TMP"/* | sort -t$'\t' -k2,2 -k3,3 | awk -F'\t' '
{ k=$2; w[k,$3]=100*$5/$4; s[k,$3]=$6/$4/10; t[k,$3]=$7; f[k]=$8; if (!(k in o)) { o[k]=++n; name[n]=k } }
function c(k,w1) { return sprintf("%3d %% %3.0f s%-4s", w[k,w1], s[k,w1], (t[k,w1] ? " Z" t[k,w1] : "")) }
END { printf "%-20s %-15s %-15s %-15s %s\n", "Kampf", "klug", "halb", "stur", "Gegner";
  for (i=1;i<=n;i++) { k=name[i]; printf "%-20s %s  %s  %s  %s\n", k, c(k,"klug"), c(k,"halb"), c(k,"stur"), f[k] } }'
rm -rf "$TMP"
