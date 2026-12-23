#!/bin/bash
# all film frames in chunks of 120, resumable, through the shared render slots; stops when the disk has less than 2 GB left. usage: render_film.sh [jobs]
L=$(dirname "$(readlink -f "$0")"); FR=$(cd $L/../../.. && pwd)/build/lf04/frames; export WEB=/home/user/kit/src/ricksclips-style/projects/lf04cable/web RESUME=1; mkdir -p $FR
N=$(cd $WEB && node -e "import('./story.js').then(S=>console.log(S.TOTAL-1))")
seq 0 120 $N | xargs -P ${1:-3} -I{} bash -c 'b=$(( {} + 119 )); [ $b -gt '$N' ] && b='$N'; [ $(df --output=avail -k / | tail -1) -lt 2000000 ] && { echo "disk low, stopped at {}"; exit 255; }; /home/user/ext/renderslot.sh node '$L'/tools/render.mjs '$FR' {}-$b 1 0.88 || echo "FAILED {}"'
echo "all chunks done: $(ls $FR | wc -l) of $((N + 1))"
