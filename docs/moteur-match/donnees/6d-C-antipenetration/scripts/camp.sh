#!/bin/bash
S=/tmp/claude-0/s/899846484430/scratchpad; O=$S/f/nr; W=$S/wFin4; cd $W
sk(){ echo "# seed $1 $(date -Is) $(git rev-parse --short HEAD)"; CDP=934$2 SEED=$1 SK=1 SPEED=20 JSON=$O/Prb$1.json timeout 7000 node tools/bench/anim-probe.cjs 6000; echo "# fin $? $(date -Is)"; }
fp(){ echo "# commit $(git rev-parse --short HEAD) $(date -Is)"; for a in "" 104 300; do echo "== determinism $a"; node tools/bench/determinism.mjs $a; done; node tools/bench/fast-fingerprint.mjs 40; echo "# fin $? $(date -Is)"; }
sk 21 1 > $O/Prb21.txt 2>&1 & sk 22 2 > $O/Prb22.txt 2>&1 & sk 24 4 > $O/Prb24.txt 2>&1 & fp > $O/empreintes.txt 2>&1 & wait
echo "sondes finies $(date -Is)" >> $O/log
