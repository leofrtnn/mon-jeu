#!/bin/bash
# Capture « avant » graine 21 seule (la passe parallèle a manqué le geste), puis performances 6 tours
S=/tmp/claude-0/s/899846484430/scratchpad; O=$S/x/nr; D=$S/x/shots/avant/g21; mkdir -p $D
(cd $S/wCur && { echo "# avant g21 (seule, outil avec reprise de mi-temps et historique 120 s, DBG) commit $(git rev-parse --short HEAD) $(date -Is) charge $(cut -d' ' -f1-3 /proc/loadavg)"; DBG=1 SEED=21 SK=1 KEYS=2376:4447.573 OFFS=0.2667,0.3,0.3167 TRIES=20000 timeout 9000 node tools/bench/anim-shots.cjs $D 1; echo "# fin code $? $(date -Is)"; } > $D/log.txt 2>&1)
echo "perf début $(date -Is)" >> $O/queue3.log
bash $S/f/perfF/perf.sh wCur wFin2 6 > $S/f/perfF/perf.log 2>&1
echo "fini $(date -Is)" >> $O/queue3.log
