#!/bin/bash
# Loudness + final encode for a three.js episode. Voice at -15 LUFS, effects at -28 LUFS (13 LU under), mix to -14.
# Video: x264 CRF 17, max 16 Mbps (was CRF 23 / 6 Mbps: too soft after Instagram re-compression). Override with CRF= MAXRATE= env.
# usage: pipeline/three/mix.sh <audio_dir with voice.wav fx.wav> <frames_dir> <out.mp4> [fps]
set -e
A=$1; F=$2; OUT=$3; FPS=${4:-30}
ffmpeg -loglevel error -y -i $A/voice.wav -af loudnorm=I=-15:TP=-1.5:LRA=11 -ar 48000 $A/v_n.wav
ffmpeg -loglevel error -y -i $A/fx.wav -af loudnorm=I=-28:TP=-6:LRA=20 -ar 48000 $A/fx_n.wav
ffmpeg -loglevel error -y -i $A/v_n.wav -i $A/fx_n.wav -filter_complex "amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11" -ar 48000 $A/mix.wav
ffmpeg -loglevel error -y -framerate $FPS -i $F/f%05d.jpg -i $A/mix.wav -c:v libx264 -preset slow -crf ${CRF:-17} -maxrate ${MAXRATE:-16M} -bufsize ${BUFSIZE:-32M} -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart $OUT
for f in $A/v_n.wav $A/fx_n.wav $A/mix.wav; do echo -n "$f "; ffmpeg -hide_banner -i $f -af ebur128 -f null - 2>&1 | grep -E "^\s+I:" | tail -1; done
