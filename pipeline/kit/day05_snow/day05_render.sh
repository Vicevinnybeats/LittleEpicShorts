#!/bin/bash
# Day 5 "The snow never stops" (Short). usage: day05_render.sh voice|build|frames|post     Free tools only. Engine/world/cast live in ../lf04_cablecar.
set -e
D=$(dirname "$(readlink -f "$0")"); L=$D/../lf04_cablecar; R=$(cd $D/../../.. && pwd); B=$R/build/day05; FR=$B/frames; W=/home/user/kit/src/ricksclips-style/projects/day05snow/web; F=/home/user/ext/capfont; OUT=${OUT:-/home/user/LittleEpicShorts/build/share/day05-snow-v1.mp4}; mkdir -p $B
case $1 in
voice) /home/user/ext/kvenv/bin/python $L/voice.py $R/episodes/day05-snow/voice-cfg.json $B; python3 $L/mktimes.py $B/words.json $D/times.js;;
build) python3 $L/build.py day05; node $L/tools/center.mjs day05; (cd $W && node -e "import('./story.js').then(S=>console.log(JSON.stringify(S.CUTS)))") > $B/cuts.json; python3 $D/../day03_call/caps.py $F/Poppins-ExtraBold.ttf $B/words.json $B/caps.ass;;
frames) N=$(cd $W && node -e "import('./story.js').then(S=>console.log(S.TOTAL-1))"); mkdir -p $FR; seq 0 60 $N | RESUME=1 WEB=$W xargs -P ${J:-3} -I{} bash -c 'b=$(( {} + 59 )); [ $b -gt '$N' ] && b='$N'; /home/user/ext/renderslot.sh node '$L'/tools/render.mjs '$FR' {}-$b 1 0.93';;
post) N=$(ls $FR/f*.jpg | wc -l); python3 $D/sound.py $B/voice.wav $B/words.json $N $B/mix.wav
(cd $B && ffmpeg -y -loglevel error -framerate 30 -i $FR/f%05d.jpg -i mix.wav -map 0:v -map 1:a -vf "subtitles=caps.ass:fontsdir=$F" -c:v libx264 -crf 18 -maxrate 8M -bufsize 16M -preset slow -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart out_tmp.mp4); mv -n $B/out_tmp.mp4 $OUT
python3 $D/../day07_roy/flowcheck.py $OUT $B/cuts.json | tail -3; python3 $D/../day07_roy/sheet_v3.py $OUT $B/cuts.json ${OUT%.mp4}-sheet.jpg;;
esac
