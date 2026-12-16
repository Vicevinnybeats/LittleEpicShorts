#!/bin/bash
# Ink-style remake of one day: full render (3 processes) -> silent encode -> real-sound mix (voice, fx_real, music).
# usage: pipeline/three/ink_day.sh N [procs]      frames: build/three/epNx   out: build/share/luck-NN-dayN-ink.mp4
# env: GRAIN=0.5 renders a cleaner, less grainy cut (Instagram); SUFFIX=-ig names it luck-NN-dayN-ink-ig.mp4 (use a separate frames dir via FR=).
# Quality: frames JPEG 0.98, x264 CRF 17 / max 16 Mbps (old CRF 23 / 6 Mbps looked soft on Instagram).
set -e
N=$1; P=${2:-3}
cd "$(dirname "$0")/../.."
case $N in
  1) VOICE=build/three/ep1audio/voice.wav; WORDS=/build/three/full/words.json ;;
  2) VOICE=build/three/ep2audio/voice.wav; WORDS=/build/three/ep2/words.json ;;
  *) VOICE=build/three/ep$N/audio/voice.wav; WORDS=/build/three/ep$N/words.json ;;
esac
DUR=$(grep -oE 'DURATION *= *[0-9.]+' pipeline/three/src/ep$N.js | head -1 | grep -oE '[0-9.]+$')
F=${FR:-build/three/ep${N}x}; A=build/three/ep$N/audio_real; NN=$(printf %02d $N)
OUT=build/share/luck-$NN-day$N-ink${SUFFIX:-}.mp4
mkdir -p $F
if [ "${SKIP_RENDER:-0}" != 1 ]; then
  pids=()
  for i in $(seq 0 $((P-1))); do
    a=$(python3 -c "print(round($DUR*$i/$P,3))"); b=$(python3 -c "print(1e9 if $i==$P-1 else round($DUR*($i+1)/$P,3))")
    nice -n 5 node pipeline/three/record.mjs $F --mod ep$N --words $WORDS --from $a --to $b ${GRAIN:+--grain $GRAIN} > ${F}_p$i.log 2>&1 & pids+=($!)
  done
  for p in "${pids[@]}"; do wait $p; done
fi
EXP=$(python3 -c "print(round($DUR*30))"); GOT=$(ls $F | grep -c '^f.*jpg$')
echo "frames $GOT / $EXP"; [ "$GOT" -ge "$EXP" ] || { echo "MISSING FRAMES"; exit 1; }
TMP=$(mktemp -d)/silent.mp4
ffmpeg -loglevel error -y -framerate 30 -i $F/f%05d.jpg -c:v libx264 -preset slow -crf ${CRF:-17} -maxrate ${MAXRATE:-16M} -bufsize ${BUFSIZE:-32M} -pix_fmt yuv420p -movflags +faststart $TMP
[ -f $A/fx_real.wav ] || { echo "no fx_real for day $N"; exit 1; }
python3 pipeline/audio/mix_real.py $VOICE $A/fx_real.wav $TMP $OUT --music $A/music.wav --keep $A 2>&1 | tail -6
echo "done $OUT"
