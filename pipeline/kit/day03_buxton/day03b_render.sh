#!/bin/bash
# Day 3: Laura Buxton and the balloon, ~53 s, Zelva-kit look on the Ricks Clips engine. Free tools only.
# K = the Ricks Clips kit checkout (MIT, not in this repo), SP = folder with the Zelva kit's captions.py + Poppins font.
# Voice: voice.wav + words.json of release qwen-day03-buxton-16 (Kokoro) in build/day03b/voice; Patrick Hand (OFL, npm @fontsource/patrick-hand) in build/day03b/font.
# usage: day03b_render.sh [build|checks|frames|post|all]
set -e
R=$(cd "$(dirname "$(readlink -f "$0")")/../../.." && pwd); D=$(dirname "$(readlink -f "$0")")
K=${K:-/home/user/kit/src/ricksclips-style}; P=$K/projects/day03b; SP=${SP:-/tmp/claude-0/s/254337065712/scratchpad/hodges}
B=$R/build/day03b; V=$B/voice; FR=$B/frames; SHARE=${SHARE:-/home/user/LittleEpicShorts/build/share}; OUT=$SHARE/day03-buxton-v1.mp4
mkdir -p $B; STEP=${1:-all}
if [ $STEP = build ] || [ $STEP = all ]; then
[ -d $P ] || (cd $K && python3 tools/new_project.py day03b)
python3 - <<PY
import json
w = json.load(open('$V/words.json')); w = w['words'] if isinstance(w, dict) else w
fx = json.load(open('$D/words.fix.json'))
for x in w:
    k = f"{x['w']}@{x['s']:.2f}"
    if k in fx: x['s'], x['e'] = fx.pop(k)
assert not fx, fx
for a, b in zip(w, w[1:]): a['e'] = min(a['e'], b['s'])
json.dump({'words': w}, open('$B/words.final.json', 'w'), indent=0)
PY
VD=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $V/voice.wav)
python3 $D/times.py $B/words.final.json $P/web/times.js $VD
cp $D/buxton_cast.js $P/day03b_cast.js; cp $D/chx.js $D/rig.js $D/zsheet.html $D/story.js $P/web/; cp $B/font/package/files/patrick-hand-latin-400-normal.woff2 $P/web/patrick-hand.woff2
(cd $K && python3 tools/build_toon.py projects/day03b >/dev/null && cat $D/zel.js >> projects/day03b/web/toon.js)
cp $D/story.js $D/world.part.js $D/tail.part.js $D/assemble.py $P/; (cd $P && python3 assemble.py)
fi
if [ $STEP = checks ] || [ $STEP = build ] || [ $STEP = all ]; then
(cd $P/web && node $D/centercheck.mjs) > $B/centercheck.txt; tail -1 $B/centercheck.txt
(cd $P/web && node $D/camproxy.mjs) > $B/camproxy.txt; tail -1 $B/camproxy.txt
(cd $P/web && node -e "import('./story.js').then(S=>console.log(JSON.stringify(S.CUTS.map(c=>({...c,size:S.SIZE_OF[c.id],cell:S.MOVE_OF[c.id]})))))") > $B/cuts.json
python3 $D/capwords.py $B/words.final.json $B/capwords.json
python3 $D/caps.py $SP/zk/tools $SP/zk/fonts/Poppins-ExtraBold.ttf $B/capwords.json $B/caps.ass
fi
if [ $STEP = frames ] || [ $STEP = all ]; then
grep -q "all shots pass" $B/centercheck.txt
N=$(cd $P/web && node -e "import('./story.js').then(S=>console.log(S.TOTAL-1))"); A=$(( (N + 1) / 3 )); C=$(( 2 * (N + 1) / 3 ))
(cd $P; for p in 0-$((A-1)) $A-$((C-1)) $C-$N; do RESUME=1 node ../../tools/render.mjs $FR $p & done; wait) 2>&1 | grep -E "ERR|done"
fi
if [ $STEP = post ] || [ $STEP = all ]; then
python3 $D/sfx_buxton.py $V/voice.wav $P/web/times.js $B/fx.wav $B/music.wav
VD=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $V/voice.wav)
ffmpeg -y -loglevel error -f lavfi -i color=black:s=108x192:r=30 -t $VD -pix_fmt yuv420p $B/black.mp4
python3 $R/pipeline/audio/mix_real.py $V/voice.wav $B/fx.wav $B/black.mp4 $B/mixed.mp4 --fx -26 --music $B/music.wav --keep $B/stems
python3 $D/remix_v3.py $B/stems $P/web/times.js $B/mix.wav
(cd $B && ffmpeg -y -loglevel error -framerate 30 -i frames/f%04d.jpg -i mix.wav -map 0:v -map 1:a -vf "subtitles=caps.ass:fontsdir=$SP/zk/fonts" \
  -c:v libx264 -crf 18 -maxrate 8M -bufsize 16M -preset slow -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart $B/out_tmp.mp4)
mv $B/out_tmp.mp4 $OUT
python3 $D/flowcheck.py $OUT $B/cuts.json > $B/flowcheck.txt; tail -3 $B/flowcheck.txt
python3 $D/sheet_v3.py $OUT $B/cuts.json ${OUT%.mp4}-sheet.jpg
fi
echo DONE $STEP
