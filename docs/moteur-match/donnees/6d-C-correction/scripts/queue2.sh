#!/bin/bash
# Suite de la non-régression (commit final d6ff7b9), une mesure à la fois :
# interface passe 2, match en ligne, unitaires passe 2, captures graines 21 et 24 (outil corrigé pour la mi-temps), performances 6 tours
S=/tmp/claude-0/s/899846484430/scratchpad; W=$S/wFin2; O=$S/x/nr
while pgrep -f "tests/ui.e2e.cjs" >/dev/null; do sleep 15; done
cd $W
h(){ echo "# $1 — commit $(git rev-parse --short HEAD) — $(date -Is) — charge $(cut -d' ' -f1-3 /proc/loadavg)"; }
[ -f $O/ui_2.txt ] || { h "interface passe 2"; timeout 1800 npm run test:ui; echo "# fin code $? $(date -Is)"; } > $O/ui_2.txt 2>&1
[ -f $O/duel.txt ] || { h "match en ligne"; timeout 1800 node tests/duel.e2e.cjs; echo "# fin code $? $(date -Is)"; } > $O/duel.txt 2>&1
[ -f $S/x/unit/fin2_2.tap ] || { h "unitaires passe 2"; npm test; echo "# fin code $? $(date -Is)"; } > $S/x/unit/fin2_2.tap 2>&1
echo "captures début $(date -Is)" >> $O/queue2.log
shot(){ W2=$1; T=$2; SD=$3; K=$4; OF=$5; D=$S/x/shots/$T/g$SD; ls $D/*.png >/dev/null 2>&1 && return; mkdir -p $D; (cd $W2 && { echo "# $T g$SD (outil avec reprise de mi-temps, DBG) commit $(git rev-parse --short HEAD) $(date -Is) charge $(cut -d' ' -f1-3 /proc/loadavg)"; DBG=1 SEED=$SD SK=1 KEYS=$K OFFS=$OF TRIES=20000 timeout 9000 node tools/bench/anim-shots.cjs $D 1; echo "# fin code $? $(date -Is)"; } > $D/log.txt 2>&1); }
shot $S/wCur avant 21 2376:4447.573 0.2667,0.3,0.3167 & shot $S/wFin2 apres 21 2376:4447.573 0.2667,0.3,0.3167 &
shot $S/wCur avant 24 2374:3494.552 0.2667,0.2833,0.3 & shot $S/wFin2 apres 24 2374:3494.552 0.2667,0.2833,0.3 & wait
echo "perf début $(date -Is)" >> $O/queue2.log
bash $S/f/perfF/perf.sh wCur wFin2 6 > $S/f/perfF/perf.log 2>&1
echo "fini $(date -Is)" >> $O/queue2.log
