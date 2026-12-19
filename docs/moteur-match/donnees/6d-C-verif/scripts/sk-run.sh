#!/bin/bash
# Sondes SK reprenables : run.sh <worktree> <tag> <seed>
S=/tmp/claude-0/s/899846484430/scratchpad; W=$1; T=$2; SD=$3; O=$S/v/sk/${T}${SD}
[ -s $O.json ] && { echo "$T$SD déjà fait"; exit 0; }
cd $W && { echo "# $T seed $SD — $(date -Is) — commit $(git rev-parse --short HEAD) — charge $(cut -d' ' -f1-3 /proc/loadavg)"; SEED=$SD SK=1 SPEED=20 JSON=$O.json.tmp timeout 7000 node tools/bench/anim-probe.cjs 6000; echo "# fin code $? $(date -Is)"; } > $O.txt 2>&1
[ -s $O.json.tmp ] && mv $O.json.tmp $O.json
echo "$T$SD fini $(date -Is)"
