#!/bin/bash
# full render worker: worker.sh <id> <webdir> <framesdir>; takes chunks of 120 frames in story order, resumable. Workers 2+ wait while another project's render is running.
cd "$(dirname "$0")/.."; ID=$1; export WEB=$2 RESUME=1; OUT=$3; mkdir -p "$OUT/lock"; TOTAL=$(node -e "import('./story.js').then(s=>console.log(s.TOTAL))")
for ((a=0;a<TOTAL;a+=120)); do b=$((a+119)); [ $b -ge $TOTAL ] && b=$((TOTAL-1))
  mkdir "$OUT/lock/$a" 2>/dev/null || continue
  while [ "$ID" -gt 1 ] && pgrep -f "render.mjs /home/user/wt-(buxton|day3)" >/dev/null; do sleep 20; done
  echo "$ID $a-$b $(node tools/render.mjs "$OUT" $a-$b 1 0.94 2>&1 | tail -1)"; done; echo "$ID finished"
