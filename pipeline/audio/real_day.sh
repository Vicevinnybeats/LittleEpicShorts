#!/bin/bash
# Real sound for one day: effects + music stems (sfx_real_epN.py), then the mix on the existing video (picture copied).
# usage: pipeline/audio/real_day.sh N        (stems kept in build/three/epN/audio_real/ for the ink-style remake)
set -e
N=$1
case $N in
  1) VOICE=build/three/ep1audio/voice.wav ;;
  2) VOICE=build/three/ep2audio/voice.wav ;;
  *) VOICE=build/three/ep$N/audio/voice.wav ;;
esac
OUT=build/three/ep$N/audio_real
mkdir -p $OUT
python3 pipeline/three/sfx_real_ep$N.py $VOICE $OUT/fx_real.wav $OUT/music.wav 2>&1 | grep -v Warn
python3 pipeline/audio/music_check.py $OUT/music.wav 10
VID=build/share/luck-0$N-day$N-3d.mp4
if [ -f "$VID" ]; then
  python3 pipeline/audio/mix_real.py $VOICE $OUT/fx_real.wav $VID build/share/luck-0$N-day$N-3d-snd.mp4 --music $OUT/music.wav --keep $OUT 2>&1 | tail -6
else
  echo "no video for day $N yet: stems only"
fi
