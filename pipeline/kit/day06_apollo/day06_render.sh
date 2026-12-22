#!/bin/bash
# Day 6: Apollo 13, ~63 s, Zelva-kit look on the Ricks Clips engine. Free tools only.
# K = the Ricks Clips kit checkout (MIT, not in this repo), SP = folder with the Zelva kit's captions.py + Poppins font.
# Voice: episodes/day06-apollo13/voice.wav, copied to build/day06/voice; word times = words.json here (own forced alignment, align.py).
# usage: day06_render.sh [build|checks|frames|post|all]
set -e
R=$(cd "$(dirname "$(readlink -f "$0")")/../../.." && pwd); D=$(dirname "$(readlink -f "$0")")
K=${K:-/home/user/kit/src/ricksclips-style}; P=$K/projects/day06a; SP=${SP:-/tmp/claude-0/s/254337065712/scratchpad/hodges}
B=$R/build/day06; V=$B/voice; FR=$B/frames; SHARE=${SHARE:-/home/user/LittleEpicShorts/build/share}; OUT=$SHARE/day06-apollo13-v1.mp4
mkdir -p $B; STEP=${1:-all}
if [ $STEP = build ] || [ $STEP = all ]; then
[ -d $P ] || (cd $K && python3 tools/new_project.py day06a)
python3 - <<PY
import json
w = json.load(open('$D/words.json')); w = w['words'] if isinstance(w, dict) else w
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
cp $D/apollo_cast.js $P/day06a_cast.js; cp $D/chx.js $D/rig.js $D/zsheet.html $D/story.js $P/web/
(cd $K && python3 tools/build_toon.py projects/day06a >/dev/null && cat $D/zel.js >> projects/day06a/web/toon.js)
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
N=$(cd $P/web && node -e "import('./story.js').then(S=>console.log(S.TOTAL-1))")
# J workers over short parts (each < 10 min) so that machine-wide render slots rotate; SLOT = optional slot wrapper; RESUME skips finished frames
J=${J:-2}; L=${PART:-240}; SLOT=${SLOT:-$([ -x /home/user/ext/renderslot.sh ] && echo /home/user/ext/renderslot.sh)}; cd $P
for try in 1 2 3; do [ "$(ls $FR 2>/dev/null | wc -l)" -gt $N ] && break
seq 0 $L $N | while read a; do z=$((a + L - 1)); [ $z -gt $N ] && z=$N; echo $a-$z; done | xargs -P $J -I{} sh -c "RESUME=1 $SLOT node ../../tools/render.mjs $FR {} 2>&1 | grep -E 'ERR|rror|done' || true"; done
echo frames $(ls $FR | wc -l) of $((N + 1)); [ "$(ls $FR | wc -l)" -gt $N ]
fi
if [ $STEP = post ] || [ $STEP = all ]; then
python3 $D/sfx_apollo.py $V/voice.wav $P/web/times.js $B/fx.wav $B/music.wav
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
