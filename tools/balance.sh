#!/usr/bin/env bash
# Balance messen, auf vier Prozesse verteilt.  bash tools/balance.sh <Modus> [Kämpfe je Prozess] [3|5]
# Modi: length, arcs, formations, tactics, chargers (EL=terra), nodes (ROW=0 … 3 oder NODES=molok.0,flare.3.1), small, branches (ARC=bloom, CHARGER=fire …), quirks
set -u
cd "$(dirname "$0")/.."
MODE="${1:-length}"; N="${2:-60}"; SIZE="${3:-3}"; P="${P:-4}"
TMP="$(mktemp -d)"
for i in $(seq 0 $((P-1))); do
  SHARD="$i/$P" "${GODOT:-godot}" --headless --path . -s tools/balance.gd -- "$MODE" "$N" "$SIZE" >"$TMP/$i" 2>&1 &
done
wait
grep -hE "SCRIPT ERROR|Parse Error" -A3 "$TMP"/* | head -20
grep -h "^R" "$TMP"/* | awk -F'\t' '{n[$2]+=$3; w[$2]+=$4; d[$2]+=$5; r[$2]+=$6; l[$2]+=$7}
END {for (k in n) printf "%-34s %5d Kämpfe  %5.1f %% Siege  %5.1f s im Schnitt%s%s\n", k, n[k], 100*w[k]/n[k], d[k]/n[k]/10, (r[k] ? "  " r[k] " im Zeitlimit" : ""), (l[k] ? sprintf("  Vorsprung %+5.1f %%", l[k]/n[k]/10) : "")}' | sort
rm -rf "$TMP"
