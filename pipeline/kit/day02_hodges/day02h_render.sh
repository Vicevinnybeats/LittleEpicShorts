#!/bin/bash
# Day 2 (new episode count): Ann Hodges, ~50 s landlady cut, Zelva-kit look on the Ricks Clips engine. Free tools only.
# K = the Ricks Clips kit checkout (MIT, not in this repo), SP = scratchpad with the Zelva kit's captions.py + Poppins font.
# Voice: the Chatterbox release (voice.wav, words.json script-aligned) unpacked in build/day02h/voice.
# usage: day02h_render.sh [build|checks|frames|post|all]
set -e
R=$(cd "$(dirname "$(readlink -f "$0")")/../../.." && pwd); D=$(dirname "$(readlink -f "$0")")
K=${K:-/home/user/kit/src/ricksclips-style}; P=$K/projects/day02h; SP=${SP:-/tmp/claude-0/s/254337065712/scratchpad/hodges}
B=$R/build/day02h; V=$B/voice; FR=$B/frames; SHARE=${SHARE:-/home/user/LittleEpicShorts/build/share}; OUT=$SHARE/day02-hodges-v2.mp4
mkdir -p $B
STEP=${1:-all}
if [ $STEP = build ] || [ $STEP = all ]; then
# 1. words: the release's script-aligned words, with starts moved to the waveform where words.fix.json says so
python3 - <<PY
import json, os
w = json.load(open('$V/words.json')); w = w['words'] if isinstance(w, dict) else w
fx = json.load(open('$D/words.fix.json')) if os.path.exists('$D/words.fix.json') else {}
for x in w:
    k = f"{x['w']}@{x['s']:.2f}"
    if k in fx: x['s'], x['e'] = fx.pop(k)
assert not fx, fx
json.dump({'words': w}, open('$B/words.final.json', 'w'), indent=0)
PY
VD=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $V/voice.wav)
python3 $D/times.py $B/words.final.json $P/web/times.js $VD
# 2. project: cast -> toon.js (+ Zelva rig with the Hodges additions), story, world, assemble
ln -sf $D/hodges_cast.js $P/hodges_cast.js; cp $D/chx.js $D/zsheet.html $P/web/
(cd $K && python3 tools/build_toon.py projects/day02h >/dev/null && cat $D/zel.js >> projects/day02h/web/toon.js)
cp $D/story.js $D/world.part.js $D/tail.part.js $D/assemble.py $P/; cp $D/story.js $P/web/; (cd $P && python3 assemble.py)
fi
if [ $STEP = checks ] || [ $STEP = build ] || [ $STEP = all ]; then
# 3. before the render: the person centred in every frame (must pass); camera-motion proxy; cuts; captions
(cd $P/web && node $D/centercheck.mjs) > $B/centercheck.txt; tail -1 $B/centercheck.txt; grep -q "all shots pass" $B/centercheck.txt
(cd $P/web && node $D/camproxy.mjs) > $B/camproxy.txt; tail -1 $B/camproxy.txt
(cd $P/web && node -e "import('./story.js').then(S=>console.log(JSON.stringify(S.CUTS.map(c=>({...c,size:S.SIZE_OF[c.id],cell:S.MOVE_OF[c.id]})))))") > $B/cuts.json
python3 $D/capwords.py $B/words.final.json $B/capwords.json
python3 $D/caps.py $SP/zk/tools $SP/zk/fonts/Poppins-ExtraBold.ttf $B/capwords.json $B/caps.ass
fi
if [ $STEP = frames ] || [ $STEP = all ]; then
# 4. frames (two parts in parallel, resumable)
N=$(cd $P/web && node -e "import('./story.js').then(S=>console.log(S.TOTAL-1))"); H=$(( (N + 1) / 2 ))
(cd $P && RESUME=1 node ../../tools/render.mjs $FR 0-$((H-1)) & cd $P && RESUME=1 node ../../tools/render.mjs $FR $H-$N & wait) 2>&1 | grep -E "ERR|done"
fi
if [ $STEP = post ] || [ $STEP = all ]; then
# 5. sound: effects + music; the mix (voice first) for the stems; re-level: bed never silent, swells, -14 LUFS, true peak <= -1.5 dBTP
python3 $D/sfx_hodges.py $V/voice.wav $P/web/times.js $B/fx.wav $B/music.wav
VD=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $V/voice.wav)
ffmpeg -y -loglevel error -f lavfi -i color=black:s=108x192:r=30 -t $VD -pix_fmt yuv420p $B/black.mp4
python3 $R/pipeline/audio/mix_real.py $V/voice.wav $B/fx.wav $B/black.mp4 $B/mixed.mp4 --fx -26 --music $B/music.wav --keep $B/stems
python3 $D/remix_v3.py $B/stems $P/web/times.js $B/mix.wav
# 6. captions burned in; encode to a temp name, then move into place
(cd $B && ffmpeg -y -loglevel error -framerate 30 -i frames/f%04d.jpg -i mix.wav -map 0:v -map 1:a -vf "subtitles=caps.ass:fontsdir=$SP/zk/fonts" \
  -c:v libx264 -crf 18 -maxrate 7M -bufsize 14M -preset slow -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart $B/out_tmp.mp4)
mv $B/out_tmp.mp4 $OUT
# 7. checks on the final: optical flow on the full-res render (moving 45-51 % / fast 15-26 % of frames), contact sheet
python3 $D/flowcheck.py $OUT $B/cuts.json > $B/flowcheck.txt; tail -3 $B/flowcheck.txt
python3 $D/sheet_v3.py $OUT $B/cuts.json ${OUT%.mp4}-sheet.jpg
fi
echo DONE $STEP
