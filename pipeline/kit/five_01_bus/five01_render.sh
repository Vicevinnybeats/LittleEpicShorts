#!/bin/bash
# The Five no. 1: "The bus", an invented story, 45 s. Zelva-kit look on the Ricks Clips engine. Free tools only.
# usage: five01_render.sh [build|still|frames|post]   still: FRAMES=1,2,3 SCALE=0.4 OUTD=<dir>
set -e
R=$(cd "$(dirname "$(readlink -f "$0")")/../../.." && pwd); D=$(dirname "$(readlink -f "$0")"); D7=$D/../day07_roy
K=${K:-/home/user/kit/src/ricksclips-style}; P=$K/projects/five01bus; SP=${SP:-/tmp/claude-0/s/254337065712/scratchpad/hodges}
B=$R/build/five01; V=$R/episodes/five-01-bus; FR=${FR:-$B/frames}; SHARE=${SHARE:-/home/user/LittleEpicShorts/build/share}; OUT=$SHARE/five-01-bus-v1.mp4
SLOT=/home/user/ext/renderslot.sh; mkdir -p $B; STEP=${1:-build}
if [ $STEP = build ]; then
[ -d $P ] || (cd $K && python3 tools/new_project.py five01bus)
VD=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $V/voice.wav)
python3 $D/times.py $D/words.json $P/web/times.js $VD
cp $D/cast.js $P/five01bus_cast.js; cp $D/chx.js $D7/rig.js $D/story.js $P/web/
(cd $K && python3 tools/build_toon.py projects/five01bus >/dev/null && cat $D7/zel.js $D/zadd.js >> projects/five01bus/web/toon.js)
cp $D/world.part.js $D/tail.part.js $D/assemble.py $P/; (cd $P && python3 assemble.py)
(cd $P/web && node $D/centercheck.mjs) > $B/centercheck.txt; grep -E "FAIL|all shots" $B/centercheck.txt || true
(cd $P/web && node $D7/camproxy.mjs) > $B/camproxy.txt; tail -1 $B/camproxy.txt
(cd $P/web && node -e "import('./story.js').then(S=>console.log(JSON.stringify(S.CUTS)))") > $B/cuts.json
python3 $D/caps.py $SP/zk/fonts/Poppins-ExtraBold.ttf $D/words.json $B/caps.ass
fi
if [ $STEP = still ]; then (cd $P; HASH="#s${SCALE:-0.4}" $SLOT node ../../tools/render.mjs ${OUTD:-$B/still} $FRAMES 1 0.9) 2>&1 | grep -E "ERR|PAGE|done|rror" || true; fi
if [ $STEP = frames ]; then
N=$(cd $P/web && node -e "import('./story.js').then(S=>console.log(S.TOTAL-1))")
(cd $P; seq 0 ${PART:-60} $N | RESUME=1 xargs -P 2 -I{} bash -c 'b=$(( {} + '${PART:-60}' - 1 )); [ $b -gt '$N' ] && b='$N'; '$SLOT' node ../../tools/render.mjs '$FR' {}-$b 1 '${Q:-0.93}) 2>&1 | grep -E "ERR|done"
fi
if [ $STEP = post ]; then
python3 $D/sound.py $V/voice.wav $D/words.json $B/mix.wav
(cd $B && $SLOT ffmpeg -y -loglevel error -framerate 30 -i $FR/f%04d.jpg -i mix.wav -map 0:v -map 1:a -vf "subtitles=caps.ass:fontsdir=$SP/zk/fonts" \
  -c:v libx264 -crf 18 -maxrate 8M -bufsize 16M -preset slow -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart $B/out_tmp.mp4)
mv $B/out_tmp.mp4 $OUT
python3 $D7/flowcheck.py $OUT $B/cuts.json > $B/flowcheck.txt; tail -1 $B/flowcheck.txt
python3 $D7/sheet_v3.py $OUT $B/cuts.json ${OUT%.mp4}-sheet.jpg
fi
echo DONE $STEP
