#!/bin/bash
# Non-régression sur le commit final, machine sans autre mesure : interface ×2, match en ligne, unitaires passe 2, perf 6 tours
S=/tmp/claude-0/s/899846484430/scratchpad; W=$S/wFin2; O=$S/x/nr
until grep -q toutfini $S/x/shots/all.log 2>/dev/null; do sleep 30; done
cd $W
h(){ echo "# $1 — commit $(git rev-parse --short HEAD) — $(date -Is) — charge $(cut -d' ' -f1-3 /proc/loadavg)"; }
for i in 1 2; do [ -f $O/ui_$i.txt ] || { h "interface passe $i"; timeout 1800 npm run test:ui; echo "# fin code $? $(date -Is)"; } > $O/ui_$i.txt 2>&1; done
[ -f $O/duel.txt ] || { h "match en ligne"; timeout 1800 node tests/duel.e2e.cjs; echo "# fin code $? $(date -Is)"; } > $O/duel.txt 2>&1
[ -f $S/x/unit/fin2_2.tap ] || { h "unitaires passe 2"; npm test; echo "# fin code $? $(date -Is)"; } > $S/x/unit/fin2_2.tap 2>&1
echo "perf début $(date -Is)" >> $O/queue.log
bash $S/f/perfF/perf.sh wCur wFin2 6 > $S/f/perfF/perf.log 2>&1
echo "fini $(date -Is)" >> $O/queue.log
