#!/bin/bash
set -e
S=/tmp/claude-0/-home-user/74ae06c2-bea1-51e2-9c0f-c2a8c501c8f5/scratchpad; K=$S/ext/ricksclips
mkdir -p $S/zst/full
cd $K && RESUME=1 WEB=$K/projects/okene_zelva/web node tools/render.mjs $S/zst/full 0-2831 1 0.95 2>&1 | grep -v "GL Driver" | tail -2
cd $S/zst && ffmpeg -y -loglevel error -framerate 30 -i full/f%04d.jpg -i /home/user/LittleEpicShorts/build/three/ep5emo/final.mp4 -map 0:v -map 1:a \
  -vf "subtitles=caps.ass:fontsdir=$S/zk/fonts" -c:v libx264 -crf 18 -maxrate 7M -bufsize 14M -preset slow -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -shortest /home/user/LittleEpicShorts/build/share/luck-05-okene-zelva.mp4
echo ENCODED
