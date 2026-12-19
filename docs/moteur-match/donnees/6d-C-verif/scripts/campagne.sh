# Campagne de tests unitaires : N passes de « npm test », sortie intégrale conservée par passe.
# Usage : campagne.sh <dossier> <N> <étiquette>
cd /home/user/mon-jeu
O=$1; N=$2; L=$3
for i in $(seq 1 $N); do
  f=$O/${L}_$i.tap
  if [ -f $f ] && grep -q "^# fin " $f; then continue; fi   # (reprise après redémarrage du conteneur)
  { echo "# passe $L $i — début $(date -Is) — commit $(git rev-parse --short HEAD) — node $(node -v) — nproc $(nproc) — charge $(cut -d' ' -f1-3 /proc/loadavg)"; } > $f
  s=$(date +%s.%N)
  npm test >> $f 2>&1; c=$?
  e=$(date +%s.%N)
  echo "# fin $(date -Is) — code $c — durée $(echo "$e - $s" | bc) s — charge $(cut -d' ' -f1-3 /proc/loadavg)" >> $f
  echo "$L $i code $c $(grep -E '^# (pass|fail) ' $f | tr '\n' ' ')"
done; echo fini
