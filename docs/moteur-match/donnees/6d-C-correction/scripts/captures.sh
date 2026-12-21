#!/bin/bash
# Captures avant / après des 3 contacts corrigés (une graine à la fois, avant et après en parallèle, charge basse)
S=/tmp/claude-0/s/899846484430/scratchpad
while pgrep -f "anim-probe.cjs|contact-case.cjs" >/dev/null; do sleep 30; done; sleep 30
shot(){ W=$1; T=$2; SD=$3; K=$4; O=$5; D=$S/x/shots/$T/g$SD; [ -f $D/fini ] && return; mkdir -p $D; (cd $W && { echo "# $T g$SD commit $(git rev-parse --short HEAD) $(date -Is) charge $(cut -d' ' -f1-3 /proc/loadavg)"; SEED=$SD SK=1 KEYS=$K OFFS=$O TRIES=4000 timeout 5000 node tools/bench/anim-shots.cjs $D 1; } > $D/log.txt 2>&1 && touch $D/fini); echo "$T $SD fini $(date -Is)"; }
for SD in 21 22 24; do
  case $SD in 21) K=2376:4447.573; O=0.2667,0.3,0.3167;; 22) K=2594:2792.75; O=0.9167,0.9333,0.95;; 24) K=2374:3494.552; O=0.2667,0.2833,0.3;; esac
  shot $S/wCur avant $SD $K $O & shot $S/wFin2 apres $SD $K $O & wait
done; echo toutfini
