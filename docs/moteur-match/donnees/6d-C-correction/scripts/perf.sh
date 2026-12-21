# Usage : perf.sh <worktree A> <worktree B> <tours>   (ordre ABBA : A-B, B-A, B-A, A-B…, graine = numéro du tour)
S=/tmp/claude-0/s/899846484430/scratchpad; O=$S/f/perfF/perf
run(){ (cd $S/$1 && SEED=$4 REP=3 AB6=1 node tools/bench/render-cost.cjs 15 $2 > $O/$3 2>&1); }
A=$1; B=$2; N=$3
for i in $(seq 1 $N); do
 m=$((i%4)); for sp in 1 4; do
  if [ $m = 1 ] || [ $m = 0 ]; then run $A $sp a${sp}_$i.txt $i; run $B $sp b${sp}_$i.txt $i; else run $B $sp b${sp}_$i.txt $i; run $A $sp a${sp}_$i.txt $i; fi
 done
 echo "tour $i $(date +%T) load $(cut -d' ' -f1 /proc/loadavg)"
done; echo fini
