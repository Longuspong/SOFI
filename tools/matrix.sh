#!/usr/bin/env bash
# Geht der bessere Plan auf? Siegquoten je Paarung aus echten Gegnerteams.
#   bash tools/matrix.sh forms|tactics [Kämpfe je Paarung] [Filter]      SHOW=1 zeigt jedes Gegnerteam einzeln
#   EVEN=datei.json merkt sich die ausgeglichenen Gegnerstärken und spart beim nächsten Mal die halbe Zeit
set -u
cd "$(dirname "$0")/.."
T="$(mktemp -d)"
for i in 0 1 2 3; do SHARD="$i/4" timeout "${LIMIT:-110}" "${GODOT:-godot}" --headless --path . -s tools/matrix.gd -- "${1:-forms}" "${2:-3}" "${3:-}" >"$T/$i" 2>&1 & done
wait
grep -hE "SCRIPT ERROR|Parse Error" -A3 "$T"/* | head -20
cat "$T"/* | grep "^R" >"$T/all"
[ -n "${EVEN:-}" ] && [ ! -f "$EVEN" ] && cat "$T"/[0-3] | grep "^E" | awk -F'\t' 'BEGIN{printf "{"} {printf "%s\"%s\":%d",(NR>1?",":""),$2,$3} END{print "}"}' >"$EVEN"
if [ "${1:-forms}" = forms ]; then COLS="wall wedge pincer fan"; else COLS="instinct focus hunt guard volley"; fi
awk -F'\t' -v cols="$COLS" 'BEGIN {m=split(cols,c," ")} {k=$2" gegen "$3; n[k,$4]+=$5; w[k,$4]+=$6; a[$2" alle",$4]+=$6; b[$2" alle",$4]+=$5; K[k]=1; A[$2" alle"]=1}
END {printf "%-20s","eigene →"; for(i=1;i<=m;i++) printf "%10s",c[i]; print "";
 for (k in K) {printf "%-20s",k; for(i=1;i<=m;i++) printf "%8.0f %%",100*w[k,c[i]]/n[k,c[i]]; print ""}
 for (k in A) {printf "%-20s",k; for(i=1;i<=m;i++) printf "%8.0f %%",100*a[k,c[i]]/b[k,c[i]]; print ""}}' "$T/all" | sort
[ -n "${SHOW:-}" ] && awk -F'\t' '{printf "%-18s Stärke %4d  sie %-8s ich %-8s %d/%d\n",$7,$8,$3,$4,$6,$5}' "$T/all" | sort
rm -rf "$T"
