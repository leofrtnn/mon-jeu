#!/bin/bash
S=/tmp/claude-0/s/899846484430/scratchpad; O=$S/y/nr; W=$S/wFin3; cd $W
R="bash $S/y/fam/run.sh"
$R $W Con c6b & $R $W Con gk & $R $W Con tk & $R $W Con th & wait
echo "familles finies $(date -Is)" >> $O/log
sk(){ echo "# Con seed $1 $(date -Is) $(git rev-parse --short HEAD)"; SEED=$1 SK=1 SPEED=20 JSON=$S/y/sk/Prb$1.json timeout 7000 node tools/bench/anim-probe.cjs 6000; echo "# fin $? $(date -Is)"; }
fp(){ echo "# commit $(git rev-parse --short HEAD) $(date -Is)"; for a in "" 104 300; do echo "== determinism $a"; node tools/bench/determinism.mjs $a; done; node tools/bench/fast-fingerprint.mjs 40; echo "# fin $? $(date -Is)"; }
sk 21 > $S/y/sk/Prb21.txt 2>&1 & sk 22 > $S/y/sk/Prb22.txt 2>&1 & sk 24 > $S/y/sk/Prb24.txt 2>&1 & fp > $O/empreintes.txt 2>&1 & wait
echo "sondes finies $(date -Is)" >> $O/log
h(){ echo "# $1 — commit $(git rev-parse --short HEAD) — $(date -Is) — charge $(cut -d' ' -f1-3 /proc/loadavg)"; }
for i in 1 2; do { h "interface passe $i"; timeout 1800 npm run test:ui; echo "# fin code $? $(date -Is)"; } > $O/ui_$i.txt 2>&1; done
{ h "match en ligne"; timeout 1800 node tests/duel.e2e.cjs; echo "# fin code $? $(date -Is)"; } > $O/duel.txt 2>&1
{ h unitaires; npm test; echo "# fin code $? $(date -Is)"; } > $O/unit.tap 2>&1
echo "tout fini $(date -Is)" >> $O/log
