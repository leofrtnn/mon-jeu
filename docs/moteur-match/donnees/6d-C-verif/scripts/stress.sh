#!/bin/bash
# Passes npm test sous charge artificielle : stress.sh <N processus> <passes>
S=/tmp/claude-0/s/899846484430/scratchpad; NP=$1; N=$2; P=()
for i in $(seq $NP); do node -e 'for(;;){}' & P+=($!); done
sleep 15; bash $S/v/unit/campagne.sh $S/v/unit $N stress$NP
kill ${P[@]}; echo "stress fini"
