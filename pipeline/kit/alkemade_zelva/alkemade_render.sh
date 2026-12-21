#!/bin/bash
# Day 2 (new count): Nicholas Alkemade in the Zelva-kit look on the Ricks Clips engine. Free tools only.
# K = the Ricks Clips kit checkout (MIT, not in this repo), SP = scratchpad with the Zelva kit's captions.py + Poppins font.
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
# 3. frames (two parts in parallel, resumable)
N=$(cd $P/web && node -e "import('./story.js').then(S=>console.log(S.TOTAL-1))")
(cd $P && RESUME=1 node ../../tools/render.mjs $B/frames 0-1399 & cd $P && RESUME=1 node ../../tools/render.mjs $B/frames 1400-$N & wait) 2>&1 | grep -E "ERR|done"
python3 $D/whipblur.py $B/frames $P/web   # motion blur on the whip-pan frames (run once)
(cd $P/web && node $D/camcheck.mjs)      # camera-motion check: every shot must change its framing a lot
# 4. sound: effects + composed music, then the mix (voice -15, fx -26, music as written ~-26, master -14)
python3 $D/sfx_alkemade.py $V/voice.wav $P/web/times.js $B/fx.wav $B/music.wav
ffmpeg -y -loglevel error -framerate 30 -i $B/frames/f%04d.jpg -c:v libx264 -crf 14 -pix_fmt yuv420p $B/picture.mp4
python3 $R/pipeline/audio/mix_real.py $V/voice.wav $B/fx.wav $B/picture.mp4 $B/mixed.mp4 --fx -26 --music $B/music.wav --keep $B/stems
# 5. captions (Zelva captions.py, digits for numbers) burned in; posting copy
python3 $D/capwords.py $V/words.final.json $B/capwords.json; python3 $SP/zk/tools/captions.py $B/capwords.json $B/caps.ass
(cd $B && ffmpeg -y -loglevel error -i mixed.mp4 -vf "subtitles=caps.ass:fontsdir=$SP/zk/fonts" -c:v libx264 -crf 18 -maxrate 7M -bufsize 14M \
  -preset slow -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart $R/build/share/luck-06-alkemade-zelva.mp4)
echo DONE
