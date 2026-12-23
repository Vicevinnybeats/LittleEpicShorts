#!/bin/bash
# Number 2 of The Five: "The sea", an invented story, 43 s. Zelva-kit look on the Ricks Clips engine. Free tools only.
# usage: five02_render.sh [build|frames|post]   (K = Ricks Clips kit checkout, SP = folder with the Zelva captions.py + Poppins)
set -e
R=$(cd "$(dirname "$(readlink -f "$0")")/../../.." && pwd); D=$(dirname "$(readlink -f "$0")"); D7=$D/../day07_roy
K=${K:-/home/user/kit/src/ricksclips-style}; P=$K/projects/five02sea; SP=${SP:-/tmp/claude-0/s/254337065712/scratchpad/hodges}
B=$R/build/five02; V=$R/episodes/five-02-sea; FR=${FR:-$B/frames}; SHARE=${SHARE:-/home/user/LittleEpicShorts/build/share}; OUT=$SHARE/five-02-sea-${VER:-v2}.mp4
mkdir -p $B; STEP=${1:-build}
if [ $STEP = build ]; then
[ -d $P ] || (cd $K && python3 tools/new_project.py five02sea)
VD=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $V/voice.wav)
python3 $D/times.py $D/words.json $P/web/times.js $VD
cp $D/cast.js $P/five02sea_cast.js; cp $D/chx.js $D7/rig.js $D/geo.js $D/story.js $P/web/
(cd $K && python3 tools/build_toon.py projects/five02sea >/dev/null && sed 's/up = Math.max(0, ph) \* 30/up = Math.max(0, ph) * (opts.run ? 84 : 30)/; s/^    case "laugh": openM/    case "joy": { const D = [...qc([mx - 27, my - 9], [mx, my - 3], [mx + 27, my - 9], 8), ...qc([mx + 27, my - 9], [mx + 22, my + 23], [mx, my + 23], 8), ...qc([mx, my + 23], [mx - 22, my + 23], [mx - 27, my - 9], 8)]; zfill(g, D, dark, 4); clip(g, D, () => { g.fillStyle = "#f5efe2"; g.fillRect(mx - 30, my - 14, 60, 15); ell(g, mx, my + 24, 15, 11, tongue, 0); }); zfill(g, D, null, 4); break; }\n&/' $D7/zel.js | cat - $D/zadd.js >> projects/five02sea/web/toon.js)
cp $D/world.part.js $D/tail.part.js $D/assemble.py $P/; (cd $P && python3 assemble.py)
(cd $P/web && node $D/centercheck.mjs) > $B/centercheck.txt; grep -E "FAIL|WALL|all shots" $B/centercheck.txt || true
(cd $P/web && node $D7/camproxy.mjs) > $B/camproxy.txt; tail -1 $B/camproxy.txt
(cd $P/web && node -e "import('./story.js').then(S=>console.log(JSON.stringify(S.CUTS)))") > $B/cuts.json
python3 $D/caps.py $SP/zk/fonts/Poppins-ExtraBold.ttf $D/words.json $B/caps.ass 107-110:23
fi
if [ $STEP = frames ]; then
N=$(cd $P/web && node -e "import('./story.js').then(S=>console.log(S.TOTAL-1))")
(cd $P; seq 0 ${PART:-60} $N | RESUME=1 xargs -P 2 -I{} bash -c 'b=$(( {} + '${PART:-60}' - 1 )); [ $b -gt '$N' ] && b='$N'; /home/user/ext/renderslot.sh node ../../tools/render.mjs '$FR' {}-$b '${ST:-1}' '${Q:-0.93}) 2>&1 | grep -E "ERR|done"
fi
if [ $STEP = post ]; then
python3 $D/sound.py $V/voice.wav $D/words.json $B/mix.wav
(cd $B && ffmpeg -y -loglevel error -framerate 30 -i $FR/f%04d.jpg -i mix.wav -map 0:v -map 1:a -vf "subtitles=caps.ass:fontsdir=$SP/zk/fonts" \
  -c:v libx264 -crf 18 -maxrate 8M -bufsize 16M -preset slow -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart $B/out_tmp.mp4)
mv $B/out_tmp.mp4 $OUT
python3 $D7/flowcheck.py $OUT $B/cuts.json > $B/flowcheck.txt; tail -1 $B/flowcheck.txt
python3 $D7/sheet_v3.py $OUT $B/cuts.json ${OUT%.mp4}-sheet.jpg
fi
echo DONE $STEP
