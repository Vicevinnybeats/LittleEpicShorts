#!/bin/bash
# lf01 (Joe Simpson long-form, 16:9) full render at 24 fps in segments: 3 workers render one segment each, encode it to
# a near-lossless mp4 and delete its frames (the disk can't hold all ~15,700 frames at once). Re-running skips finished
# segments. Output: build/three/lf01/full/video.mp4 (no audio; the music + voice mix is added after).
cd /home/user/LittleEpicShorts
OUT=build/three/lf01/full; mkdir -p $OUT
FPS=24; SEG=50
DUR=$(python3 -c "import json;w=json.load(open('build/three/lf01/words.json'));w=w['words'] if isinstance(w,dict) else w;print(w[-1]['e']+3.2)")
N=$(python3 -c "import math;print(math.ceil($DUR/$SEG))")
seg() {
  k=$1; a=$((k*SEG)); b=$(((k+1)*SEG)); d=$OUT/seg$(printf %02d $k)
  [ -f $d.mp4 ] && { echo "seg $k done before"; return; }
  mkdir -p $d
  # resume: drop the newest frame (may be half-written) and continue after the last whole one
  from=$a; last=$(ls $d | grep '^f.*jpg$' | sort | tail -n 1)
  if [ -n "$last" ]; then rm -f $d/$last; prev=$(ls $d | grep '^f.*jpg$' | sort | tail -n 1)
    [ -n "$prev" ] && from=$(python3 -c "print(($((10#$(echo $prev | grep -oE '[0-9]+')))+1)/$FPS - 0.001)"); fi
  nice -n 5 node pipeline/three/record.mjs $d --mod lf01 --fps $FPS --words /build/three/lf01/words.json --from $from --to $b >> $d.log 2>&1 || { echo "seg $k RENDER FAILED"; return 1; }
  first=$(ls $d | grep '^f.*jpg$' | sort | head -n 1 | grep -oE '[0-9]+'); n=$(ls $d | grep -c '^f.*jpg$')
  ffmpeg -loglevel error -y -framerate $FPS -start_number $((10#$first)) -i $d/f%05d.jpg -frames:v $n -c:v libx264 -preset medium -crf 12 -pix_fmt yuv420p $d.tmp.mp4 \
    && mv $d.tmp.mp4 $d.mp4 && rm -rf $d && echo "seg $k ok ($n frames)" || echo "seg $k ENCODE FAILED"
}
export -f seg; export OUT FPS SEG
seq 0 $((N-1)) | xargs -P 3 -I{} bash -c 'seg {}'
ls $OUT/seg*.mp4 | sed 's#.*/#file #' > $OUT/list.txt
if [ $(wc -l < $OUT/list.txt) -eq $N ]; then
  (cd $OUT && ffmpeg -loglevel error -y -f concat -safe 0 -i list.txt -c copy video.mp4) && echo "ALL DONE $OUT/video.mp4"
else echo "MISSING segments: $(wc -l < $OUT/list.txt)/$N"; fi
