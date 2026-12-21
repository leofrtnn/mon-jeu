#!/bin/bash
# Suite des captures : graines 22 et 24 lancées pendant que la 21 se termine (la 21 est déjà en cours)
S=/tmp/claude-0/s/899846484430/scratchpad
shot(){ W=$1; T=$2; SD=$3; K=$4; O=$5; D=$S/x/shots/$T/g$SD; [ -f $D/fini ] && return; mkdir -p $D; (cd $W && { echo "# $T g$SD commit $(git rev-parse --short HEAD) $(date -Is) charge $(cut -d' ' -f1-3 /proc/loadavg)"; SEED=$SD SK=1 KEYS=$K OFFS=$O TRIES=4000 timeout 7000 node tools/bench/anim-shots.cjs $D 1; } > $D/log.txt 2>&1 && touch $D/fini); echo "$T $SD fini $(date -Is)"; }
shot $S/wCur avant 22 2594:2792.75 0.9167,0.9333,0.95 & shot $S/wFin2 apres 22 2594:2792.75 0.9167,0.9333,0.95 & wait
shot $S/wCur avant 24 2374:3494.552 0.2667,0.2833,0.3 & shot $S/wFin2 apres 24 2374:3494.552 0.2667,0.2833,0.3 & wait
while pgrep -f "anim-shots.cjs" >/dev/null; do sleep 20; done
echo toutfini
