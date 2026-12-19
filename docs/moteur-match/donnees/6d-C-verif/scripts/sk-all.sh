#!/bin/bash
S=/tmp/claude-0/s/899846484430/scratchpad
for T in Av Cur; do W=$S/w$T
  for SD in 21 22 24; do $S/v/sk/run.sh $W $T $SD & done; wait
done
echo toutfini
