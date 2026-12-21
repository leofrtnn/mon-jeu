#!/bin/bash
# Sondes des familles validées, reprenables : run.sh <worktree> <tag> <famille: c6b|gk|tk|th> [seed]
S=/tmp/claude-0/s/899846484430/scratchpad; W=$1; T=$2; F=$3; SD=${4:-21}; O=$S/x/fam/${T}_${F}_${SD}
[ -s $O.json ] && exit 0
case $F in c6b) E="LOD=simple";; gk) E="GK=1";; tk) E="TK=1";; th) E="TH=1";; esac
cd $W && { echo "# $T $F seed $SD ($E SPEED=20) — $(date -Is) — commit $(git rev-parse --short HEAD) — charge $(cut -d' ' -f1-3 /proc/loadavg)"; env $E SEED=$SD SPEED=20 JSON=$O.json.tmp timeout 7000 node tools/bench/anim-probe.cjs 6000; echo "# fin code $? $(date -Is)"; } > $O.txt 2>&1
[ -s $O.json.tmp ] && mv $O.json.tmp $O.json; echo "$T $F $SD fini $(date -Is)"
