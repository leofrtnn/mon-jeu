#!/bin/bash
S=/tmp/claude-0/s/899846484430/scratchpad; R=$S/x/fam/run.sh
# attendre la fin des sondes SK de la version corrigée
while [ $(ls $S/v/sk/Fix*.json 2>/dev/null | wc -l) -lt 3 ]; do sleep 30; done
git -C $S/wFix checkout -q --detach 1375f23 && echo "wFix -> $(git -C $S/wFix rev-parse --short HEAD)"
$R $S/wCur Cur c6b & $R $S/wFix Fix c6b & $R $S/wCur Cur gk & wait
$R $S/wFix Fix gk & $R $S/wCur Cur tk & $R $S/wFix Fix tk & wait
$R $S/wCur Cur th & $R $S/wFix Fix th & wait
echo toutfini
