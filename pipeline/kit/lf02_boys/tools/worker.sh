#!/bin/bash
# render worker: worker.sh <id> <webdir> <framesdir> [step] [quality]; chunks in story order, resumable, one machine slot per chunk. Worker 2 pauses while a Short (wt-apollo / wt-roy) renders in full resolution.
cd "$(dirname "$0")/.."; ID=$1; export WEB=$2 RESUME=1; OUT=$3; ST=${4:-1}; Q=${5:-0.94}; N=$((160*ST)); mkdir -p "$OUT/lock"; TOTAL=${TOTAL:-16124}
for ((a=0;a<TOTAL;a+=N)); do b=$((a+N-1)); [ $b -ge $TOTAL ] && b=$((TOTAL-1))
  mkdir "$OUT/lock/$a" 2>/dev/null || continue
  while [ "$ID" -gt 1 ] && [ "$ST" = 1 ] && pgrep -f "render.mjs /home/user/wt-(apollo|roy)" >/dev/null; do sleep 20; done
  r=$(/home/user/ext/renderslot.sh node tools/render.mjs "$OUT" $a-$b $ST $Q 2>&1 | tail -1); echo "$ID $a-$b $r"
  case "$r" in done*|nothing*) ;; *) rmdir "$OUT/lock/$a";; esac; sleep 5; done; echo "$ID finished"
