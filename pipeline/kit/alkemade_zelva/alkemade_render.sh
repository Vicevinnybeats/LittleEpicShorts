#!/bin/bash
# Day 2 (new count): Nicholas Alkemade in the Zelva-kit look on the Ricks Clips engine. Free tools only.
# K = the Ricks Clips kit checkout (MIT, not in this repo), SP = scratchpad with the Zelva kit's captions.py + Poppins font.
# v3 (22 Dec): 34 cuts, hold -> one fast move -> hold, person always centred (centercheck), flowcheck on the result.
# Voice: release qwen-luck-06-zelva-12 (voice.wav, words.vad.json from the asr workflow with words=yes) in build/voice06.
set -e
R=/home/user/LittleEpicShorts; D=$(dirname "$(readlink -f "$0")")
K=${K:-/home/user/kit/src/ricksclips-style}; P=$K/projects/alkemade; SP=${SP:?scratchpad with zk/tools/captions.py and zk/fonts}
B=$R/build/alk; V=$R/build/voice06; mkdir -p $B $R/build/share
# 1. words: whisper (VAD) words aligned to the script; shot times from the sentence starts
python3 - <<PY
import json, sys; sys.path.insert(0, '$R/pipeline/voice'); from align import align
v = json.load(open('$V/words.vad.json')); v = v['words'] if isinstance(v, dict) else v
out = align(open('$R/episodes/luck-06-zelva/script.txt').read().split(), [(x['w'], x['s'], x['e']) for x in v if x['w'].strip('-, ')])
for x in out:   # whisper squeezed "Burn... or jump." (checked on the waveform)
    if x['w'] == 'or' and 25 < x['s'] < 27: x['s'], x['e'] = 26.6, 26.85
    if x['w'] == 'jump.' and 26 < x['s'] < 28: x['s'], x['e'] = 27.0, 27.45
json.dump({'words': out}, open('$V/words.final.json', 'w'), indent=0)
PY
VD=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $V/voice.wav)
python3 $D/times.py $V/words.final.json $P/web/times.js $VD
# 2. project: cast -> toon.js (+ Zelva rig), story, world, assemble
ln -sf $D/alkemade_cast.js $P/alkemade_cast.js; cp $D/chx.js $D/zsheet.html $P/web/
(cd $K && python3 tools/build_toon.py projects/alkemade && cat $R/pipeline/kit/okene_zelva/zel.js >> projects/alkemade/web/toon.js)
cp $D/story.js $D/world.part.js $D/tail.part.js $D/assemble.py $P/; cp $D/story.js $P/web/; (cd $P && python3 assemble.py)
# 3. checks before the full render (v3: beomap-lab zelva-animated grammar + the centering rule)
(cd $P/web && node $D/centercheck.mjs) || { echo "centercheck failed"; exit 1; }   # head 35-65 % wide / 25-60 % high, whole head in frame, every frame
(cd $P/web && node -e "import('./story.js').then(S=>console.log(JSON.stringify(S.CUTS.map(c=>({...c,size:S.RIG[c.id].size,ang:S.RIG[c.id].ang,cell:S.cellOf(c.id)})))))") > $B/cuts.json
# NOTE: the 270x480 draft OVER-counts camera motion (aliasing shimmer: draft 47 % vs the final 32 % on the same camera).
# Trust only flowcheck on the full-res mp4; camproxy.mjs (no render) predicts the moves' settle speed.
if [ -n "$DRAFT" ]; then   # optional: 270x480 draft (~0.2 s/frame), a rough look only
  rm -rf $B/wd $B/draft && cp -r $P/web $B/wd && sed -i 's/const W = 1080, H = 1920;/const W = 270, H = 480;/' $B/wd/main.js && sed -i 's/width="1080" height="1920"/width="270" height="480"/' $B/wd/index.html
  (cd $P && WEB=$B/wd node ../../tools/render.mjs $B/draft 0-1399 & cd $P && WEB=$B/wd node ../../tools/render.mjs $B/draft 1400-$(($(cd $P/web && node -e "import('./story.js').then(S=>console.log(S.TOTAL-1))"))) & wait) | grep done
  python3 $D/flowcheck.py $B/draft $B/cuts.json; exit 0
fi
# 4. frames (two parts in parallel, resumable)
N=$(cd $P/web && node -e "import('./story.js').then(S=>console.log(S.TOTAL-1))")
(cd $P && RESUME=1 node ../../tools/render.mjs $B/frames3 0-1399 & cd $P && RESUME=1 node ../../tools/render.mjs $B/frames3 1400-$N & wait) 2>&1 | grep -E "ERR|done"
# 5. sound: the effects + music stems of the v2 mix (same voice, same cues), bed re-levelled: never silent, swells, -14 LUFS
[ -f $B/stems/v_n.wav ] || { python3 $D/sfx_alkemade.py $V/voice.wav $P/web/times.js $B/fx.wav $B/music.wav
  ffmpeg -y -loglevel error -f lavfi -i color=black:s=108x192:r=30 -t 94 -pix_fmt yuv420p $B/black.mp4
  python3 $R/pipeline/audio/mix_real.py $V/voice.wav $B/fx.wav $B/black.mp4 $B/mixed.mp4 --fx -26 --music $B/music.wav --keep $B/stems; }
python3 $D/remix_v3.py $B/stems $P/web/times.js $B/mix_v3.wav
# 6. captions (1-3 words, yellow #F2D600, centred at 78 %), encode to a temp name, then move into place (Day 3 waits for it)
python3 $D/capwords.py $V/words.final.json $B/capwords.json; python3 $D/caps_v3.py $SP/zk/tools $B/capwords.json $B/caps_v3.ass
OUT=$R/build/share/luck-06-alkemade-zelva-v3.mp4
(cd $B && ffmpeg -y -loglevel error -framerate 30 -i frames3/f%04d.jpg -i mix_v3.wav -map 0:v -map 1:a -vf "subtitles=caps_v3.ass:fontsdir=$SP/zk/fonts" \
  -c:v libx264 -crf 18 -maxrate 7M -bufsize 14M -preset slow -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart $B/v3_tmp.mp4) && mv $B/v3_tmp.mp4 $OUT
python3 $D/flowcheck.py $OUT $B/cuts.json            # camera moving 45-51 % / fast 15-26 % of frames
python3 $D/sheet_v3.py $OUT $B/cuts.json ${OUT%.mp4}-sheet.jpg
echo DONE
