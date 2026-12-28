#!/usr/bin/env bash
# Balance messen, auf vier Prozesse verteilt.  bash tools/balance.sh <Modus> [Kämpfe je Prozess] [3|5]
# Modi: length, arcs, roles (wer erfüllt seine Aufgabe, LEVEL=8), formations, tactics, chargers (EL=terra), nodes (ROW=0 … 3 oder NODES=molok.0,flare.3.1), small, branches (ARC=bloom, CHARGER=fire …), quirks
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
grep -h "^Q" "$TMP"/* | awk -F'\t' '{for (i=3;i<=NF;i++) v[$2,i]+=$i; k[$2]=1}
END {for (x in k) {n=v[x,3]; printf "%-10s %5d Kämpfe  %4.1f %% Siege  Schaden %5.1f/s  steckt ein %5.1f/s (%2.0f %% des Teams)  heilt %4.1f/s  Schild %4.1f/s  steht %3.0f %% der Zeit  %4.1f s\n", x, n, 100*v[x,4]/n, v[x,5]/n/10, v[x,6]/n/10, v[x,7]/n/10, v[x,8]/n/10, v[x,9]/n/10, v[x,10]/n/10, v[x,11]/n/10}}' | sort
rm -rf "$TMP"
