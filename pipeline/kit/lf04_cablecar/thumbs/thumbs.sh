#!/bin/bash
# thumbs.sh <new, not yet existing work dir> [share dir]: web copy with the thumbnail story -> stills -> words, 1280x720 jpgs and the small sheet
set -e
D=$(dirname "$(readlink -f "$0")"); W=${1:?work dir}; [ -e "$W" ] && { echo "$W exists, give a new dir"; exit 1; }; mkdir -p $W; cp -r ${WEBSRC:-/home/user/kit/src/ricksclips-style/projects/lf04cable/web} $W/web; cp $D/story.js $W/web/story.js
F=$(cd $W/web && node -e "import('./story.js').then(s=>console.log(s.SHOTS.slice(0,3).map(x=>Math.ceil(x.t0*s.FPS)+8).join(',')))")
WEB=$W/web /home/user/ext/renderslot.sh node $D/../tools/render.mjs $W $F 1 0.97; python3 $D/finish.py $W ${2:-$W}
