#!/bin/bash
# encode.sh <frames dir> <mix.wav> <captions.ass> <frame count> <volume trim dB> <out prefix>: final (9 Mbit/s) and review copy (<190 MB) in one pass over the frames
set -e
FR=$1; MIX=$2; A=$3; N=$4; V=$5; O=$6; T=$(python3 -c "print($N/24)"); D=$(dirname "$O"); B=$(basename "$O"); C=(-pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -t $T -movflags +faststart)
ffmpeg -loglevel error -y -framerate 24 -i "$FR/f%05d.jpg" -i "$MIX" -filter_complex "[0:v]ass=$A:fontsdir=/home/user/ext/capfont,format=yuv420p,split[a][b];[1:a]volume=${V}dB,asplit[c][d]" \
 -map '[a]' -map '[c]' -frames:v $N -c:v libx264 -preset fast -b:v 9M -maxrate 16M -bufsize 24M -c:a aac -b:a 320k "${C[@]}" "$D/.$B.tmp.mp4" \
 -map '[b]' -map '[d]' -frames:v $N -c:v libx264 -preset fast -b:v 1900k -maxrate 3600k -bufsize 7200k -c:a aac -b:a 256k "${C[@]}" "$D/.$B-review.tmp.mp4"
mv "$D/.$B.tmp.mp4" "$O.mp4"; mv "$D/.$B-review.tmp.mp4" "$O-review.mp4"
