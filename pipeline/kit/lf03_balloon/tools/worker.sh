#!/bin/bash
# full render worker: worker.sh <id> <framesdir>; parts of 480 frames in story order, resumable (finished frames are skipped), each part in one machine-wide render slot.
# Worker 2 pauses while a Short (wt-apollo / wt-roy) renders in full resolution. Locks are for this run only: remove <framesdir>/lock before a restart.
cd "$(dirname "$0")/.."; ID=$1; export RESUME=1; OUT=$2; mkdir -p "$OUT/lock"; TOTAL=$(node -e "import('./story.js').then(s=>console.log(s.TOTAL))")
for ((a=0;a<TOTAL;a+=480)); do b=$((a+479)); [ $b -ge $TOTAL ] && b=$((TOTAL-1))
  while [ "$ID" -gt 1 ] && pgrep -f "render.mjs /home/user/wt-(apollo|roy)" >/dev/null; do sleep 15; done
  mkdir "$OUT/lock/$a" 2>/dev/null || continue
  echo "$ID $a-$b $(/home/user/ext/renderslot.sh node tools/render.mjs "$OUT" $a-$b 1 0.94 2>&1 | tail -1)"; done; echo "$ID finished"
