#!/bin/bash
# Traces de sauts reprenables : run.sh <worktree> <tag> <seed> <JT> [RESET]
S=/tmp/claude-0/s/899846484430/scratchpad; W=$1; T=$2; SD=$3; JT=$4; RS=${5:-keys}; FR=${6:-}; O=$S/v/jt/${T}_${SD}_${RS}${FR:+_from$FR}
[ -s $O.json ] && exit 0
cd $W && { echo "# $T seed $SD JT=$JT RESET=$RS FROM=${FR:--1.0} — $(date -Is) — commit $(git rev-parse --short HEAD) — charge $(cut -d' ' -f1-3 /proc/loadavg)"; SEED=$SD JT=$JT RESET=$RS FROM=${FR:--1.0} JSON=$O.json.tmp timeout 7000 node tools/bench/jump-trace.cjs; echo "# fin code $? $(date -Is)"; } > $O.txt 2>&1
[ -s $O.json.tmp ] && mv $O.json.tmp $O.json; echo "$T $SD $RS fini $(date -Is)"
