#!/bin/bash
S=/tmp/claude-0/s/899846484430/scratchpad; O=$S/f/nr; W=$S/wFin4; cd $W
h(){ echo "# $1 — commit $(git rev-parse --short HEAD) — $(date -Is) — charge $(cut -d' ' -f1-3 /proc/loadavg)"; }
for i in 1 2; do { h "interface passe $i"; timeout 1800 npm run test:ui; echo "# fin code $? $(date -Is)"; } > $O/ui_$i.txt 2>&1; done
{ h "match en ligne"; timeout 1800 node tests/duel.e2e.cjs; echo "# fin code $? $(date -Is)"; } > $O/duel.txt 2>&1
echo "interface finie $(date -Is)" >> $O/log
