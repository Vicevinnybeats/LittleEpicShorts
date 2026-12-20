#!/bin/bash
set -e
K=/tmp/claude-0/-home-user/74ae06c2-bea1-51e2-9c0f-c2a8c501c8f5/scratchpad/ext/ricksclips; S=/tmp/claude-0/-home-user/74ae06c2-bea1-51e2-9c0f-c2a8c501c8f5/scratchpad; OUT=$S/kst/full
cd $K
RESUME=1 WEB=$K/projects/okene/web node tools/render.mjs $OUT 0-2831 1 0.95 2>&1 | grep -v "GL Driver"
python3 tools/captions.py /tmp/claude-0/-home-user/74ae06c2-bea1-51e2-9c0f-c2a8c501c8f5/scratchpad/ext/ae_stories/okene_full/words.json $S/kst/caps.ass
cd $S/kst
ffmpeg -y -loglevel error -framerate 30 -i full/f%04d.jpg -i /home/user/LittleEpicShorts/build/three/ep5emo/final.mp4 -map 0:v -map 1:a \
  -vf "subtitles=caps.ass:fontsdir=$K/tools/fonts" -c:v libx264 -crf 18 -maxrate 7M -bufsize 14M -preset slow -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -shortest /home/user/LittleEpicShorts/build/share/luck-05-okene-kit.mp4
echo ENCODED
