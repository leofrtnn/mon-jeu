cd /tmp/claude-0/s/899846484430/scratchpad/z
for s in 21 22 24; do node perf.js seul $s 15 1 30,60,120; done
node perf.js charge 21,22,24 12 1 30,60,120
node perf.js ralenti4 24 8 4 60
echo TOUT FINI
