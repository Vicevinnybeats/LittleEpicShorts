#!/bin/bash
# usage: render_shots.sh <first idx> <last idx>  (1-based shot order in scene.py); skips shots already rendered
cd /tmp/claude-0/-home-user/74ae06c2-bea1-51e2-9c0f-c2a8c501c8f5/scratchpad/ext
ST=ae_stories/okene_full
mkdir -p $ST/parts
names=$(grep -oP '^S\("\K\w+' $ST/scene.py)
i=0
for n in $names; do
  i=$((i+1)); [ $i -lt $1 ] || [ $i -gt $2 ] && continue
  out=$ST/parts/$(printf %02d $i)_$n.mp4
  [ -s "$out" ] && continue
  PYTHONPATH=$PWD/animation-engine xvfb-run -a -s "-screen 0 1280x1024x24" animation-engine/.venv/bin/python -m engine render $ST --quality preview --shot $n > $ST/parts/log_$n.txt 2>&1 || { echo "FAIL $n"; tail -5 $ST/parts/log_$n.txt; exit 1; }
  mv $ST/out/preview.mp4 "$out"; echo "done $i $n $(date -u +%H:%M)"
done
