#!/bin/bash
# Planches avant / après : une par graine, ligne du haut = avant (aedd8ed), ligne du bas = après (d6ff7b9)
S=/tmp/claude-0/s/899846484430/scratchpad; O=$S/x/shots/planches; mkdir -p $O
for SD in 21 22 24; do
  case $SD in 21) N="feinte 2376/5785 #1";; 22) N="passement 2594/3584 #4";; 24) N="feinte 2374/4683 #1";; esac
  A=($(ls $S/x/shots/avant/g$SD/*.png 2>/dev/null | sort)); B=($(ls $S/x/shots/apres/g$SD/*.png 2>/dev/null | sort))
  [ ${#A[@]} -gt 0 ] && [ ${#B[@]} -gt 0 ] || { echo "g$SD incomplet (${#A[@]} / ${#B[@]})"; continue; }
  args=(); for f in "${A[@]}"; do args+=(-label "avant $(basename $f .png | grep -o '[+-][0-9]*ms$')" "$f"); done
  for f in "${B[@]}"; do args+=(-label "après $(basename $f .png | grep -o '[+-][0-9]*ms$')" "$f"); done
  montage "${args[@]}" -tile ${#A[@]}x2 -geometry 448x360+4+4 -pointsize 18 -title "$N (graine $SD)" $O/g$SD.png && echo "g$SD ok"
done
