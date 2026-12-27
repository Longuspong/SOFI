#!/usr/bin/env bash
# Welche Teams gewinnen gegen die Rivalen?  bash tools/teams.sh [Teams je Kampf] [Kampf,Kampf] [+Stufe]
set -u
cd "$(dirname "$0")/.."
T="$(mktemp -d)"
for i in 0 1 2 3; do SHARD="$i/4" timeout "${LIMIT:-100}" "${GODOT:-godot}" --headless --path . -s tools/teams.gd -- "${1:-60}" "${2:-}" "${3:-0}" >"$T/$i" 2>&1 & done
wait
grep -hE "SCRIPT ERROR|Parse Error" -A3 "$T"/* | head -20
cat "$T"/* | grep "^R" >"$T/all"
echo "Siege nach Zusammensetzung (Schaden / Front / Unterstützung)"
awk -F'\t' '{k=$2"  "$3" / "$4" / "$5; n[k]++; w[k]+=$6; s[k]+=$7} END {for (k in n) if (n[k]>1) printf "%-26s %4d Teams  %3d %%  %3d s\n", k, n[k], 100*w[k]/n[k], s[k]/n[k]}' "$T/all" | sort
echo "Siege nach Zahl der Schadens-ARCs"
awk -F'\t' '{k=$2"  "$3; n[k]++; w[k]+=$6} END {for (k in n) printf "%-26s %4d Teams  %3d %%\n", k, n[k], 100*w[k]/n[k]}' "$T/all" | sort
echo "Siege, wenn dieser ARC dabei ist"
awk -F'\t' '{m=split($8,a," "); for(i=1;i<=m;i++){n[a[i]]++; w[a[i]]+=$6}} END {for (k in n) printf "%-12s %3d %%\n", k, 100*w[k]/n[k]}' "$T/all" | sort -k2 -rn | paste -sd' ' | fold -w 170 -s
rm -rf "$T"
