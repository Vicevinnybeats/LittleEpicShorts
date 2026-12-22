#!/bin/bash
# Day 3 (new count): Ann Hodges (Sylacauga meteorite, 1954) in the Zelva-kit look on the Ricks Clips engine. Free tools only.
# K = the Ricks Clips kit checkout (MIT, not in this repo), SP = scratchpad with the Zelva kit's captions.py + Poppins font.
# Voice: release qwen-luck-07-zelva-13 (voice.wav, words.json script-aligned) in build/voice07.
# usage: hodges_render.sh [build|frames|post|all]   (build = project files only; frames = render; post = blur, sound, mix, captions)
set -e
R=$(cd "$(dirname "$(readlink -f "$0")")/../../.." && pwd); D=$(dirname "$(readlink -f "$0")")
K=${K:-/home/user/kit/src/ricksclips-style}; P=$K/projects/hodges; SP=${SP:-/tmp/claude-0/s/254337065712/scratchpad/hodges}
B=$R/build/hod; V=$R/build/voice07; FR=$B/frames3; OUT=$R/build/share/luck-07-hodges-zelva-v3.mp4; mkdir -p $B $R/build/share
STEP=${1:-all}
if [ $STEP = build ] || [ $STEP = all ]; then
# 1. words: the release's script-aligned words, with a few starts moved to the waveform (silencedetect): squeezed hook + pauses
python3 - <<PY
import json
w = json.load(open('$V/words.json')); w = w['words'] if isinstance(w, dict) else w
fix = {('and', 3.40): (3.30, 3.45), ('hit', 3.55): (3.45, 3.6), ('her.', 3.70): (3.6, 3.85), ('She', 29.44): (29.88, 30.02),
       ('But', 57.42): (57.98, 58.15), ('then...', 58.08): (58.15, 58.45), ('to', 67.06): (68.28, 68.4), ('keep', 68.36): (68.4, 68.64),
       ('Because', 84.42): (85.0, 85.32), ('dollars...', 66.78): (66.78, 67.5), ('roof...', 2.40): (2.4, 2.8)}
for x in w:
    k = (x['w'], round(x['s'], 2))
    if k in fix: x['s'], x['e'] = fix.pop(k)
assert not fix, fix
json.dump({'words': w}, open('$V/words.final.json', 'w'), indent=0)
PY
VD=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $V/voice.wav)
python3 $D/times.py $V/words.final.json $P/web/times.js $VD
# 2. project: cast -> toon.js (+ Zelva rig with Hodges additions), story, world, assemble
ln -sf $D/hodges_cast.js $P/hodges_cast.js; cp $D/chx.js $D/zsheet.html $P/web/
(cd $K && python3 tools/build_toon.py projects/hodges >/dev/null && cat $D/zel.js >> projects/hodges/web/toon.js)
cp $D/story.js $D/world.part.js $D/tail.part.js $D/assemble.py $P/; cp $D/story.js $P/web/; (cd $P && python3 assemble.py)
fi
if [ $STEP = frames ] || [ $STEP = all ]; then
# 3. frames (two parts in parallel, resumable)
N=$(cd $P/web && node -e "import('./story.js').then(S=>console.log(S.TOTAL-1))"); H=$(( (N + 1) / 2 ))
(cd $P && RESUME=1 node ../../tools/render.mjs $FR 0-$((H-1)) & cd $P && RESUME=1 node ../../tools/render.mjs $FR $H-$N & wait) 2>&1 | grep -E "ERR|done"
fi
if [ $STEP = post ] || [ $STEP = all ]; then
(cd $P/web && node $D/centercheck.mjs) > $B/centercheck.txt; tail -1 $B/centercheck.txt
(cd $P/web && node $D/camflow.mjs) > $B/camflow.txt; tail -1 $B/camflow.txt
# 4. sound: effects + music, then the mix (voice first, fx -26, music ~-26, master -14)
python3 $D/sfx_hodges.py $V/voice.wav $P/web/times.js $B/fx.wav $B/music.wav
ffmpeg -y -loglevel error -framerate 30 -i $FR/f%04d.jpg -c:v libx264 -crf 14 -pix_fmt yuv420p $B/picture.mp4
python3 $R/pipeline/audio/mix_real.py $V/voice.wav $B/fx.wav $B/picture.mp4 $B/mixed.mp4 --fx -26 --music $B/music.wav --keep $B/stems
# 5. captions (Zelva captions.py, digits for numbers), restyled to the v3 rule: yellow #F2D600, thin dark outline, block centred at 78 % height
python3 $D/capwords.py $V/words.final.json $B/capwords.json; python3 $SP/zk/tools/captions.py $B/capwords.json $B/caps0.ass
python3 - $B/caps0.ass $B/caps.ass <<'PY'
import re, sys
s = open(sys.argv[1]).read()
s = re.sub(r'^Style: Zelva,.*$', 'Style: Zelva,Poppins ExtraBold,74,&H0000D6F2,&H0000D6F2,&H00141012,&H66000000,-1,0,0,0,100,100,0,0,1,4,1,5,60,60,0,1', s, flags=re.M)
s = re.sub(r'(^Dialogue: [^,]*,[^,]*,[^,]*,Zelva,[^,]*,[^,]*,[^,]*,[^,]*,[^,]*,)\{', lambda m: m.group(1) + '{\\an5\\pos(540,1498)', s, flags=re.M)
open(sys.argv[2], 'w').write(s)
PY
(cd $B && ffmpeg -y -loglevel error -i mixed.mp4 -vf "subtitles=caps.ass:fontsdir=$SP/zk/fonts" -c:v libx264 -crf 18 -maxrate 7M -bufsize 14M \
  -preset slow -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart $OUT)
# 6. checks on the final: optical flow (moving / fast %), cuts
(cd $P/web && node -e "import('./story.js').then(S=>console.log(JSON.stringify(S.SHOTS.slice(1).map(s=>s.a))))") > $B/cuts.json
python3 $D/flowcheck.py $OUT $B/cuts.json --csv $B/flow.csv --per-shot > $B/flowcheck.txt; head -3 $B/flowcheck.txt
fi
echo DONE $STEP
