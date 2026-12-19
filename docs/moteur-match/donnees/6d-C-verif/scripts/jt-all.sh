#!/bin/bash
S=/tmp/claude-0/s/899846484430/scratchpad; R=$S/v/jt/run.sh
J21="2283:4939.698,2379:5169.135"; J22="2594:2479.177,27396:3511.396"; J24="2374:1199.917"
$R $S/w6dB 6dB 21 $J21 & $R $S/w6dB 6dB 22 $J22 & $R $S/w6dB 6dB 24 $J24 & wait
$R $S/wCur Cur 21 $J21 & $R $S/wCur Cur 22 $J22 & $R $S/wCur Cur 24 $J24 & wait
$R $S/wCur Cur 21 $J21 fresh & $R $S/wCur Cur 22 $J22 fresh & $R $S/wCur Cur 24 $J24 fresh & wait
echo toutfini
