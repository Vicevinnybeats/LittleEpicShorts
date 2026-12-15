#!/bin/bash
# checks for a finished video: duration, loudness, flicker (A-B-A YAVG spikes > 12), whole-video contact sheet
# usage: pipeline/three/check_video.sh file.mp4 sheet.jpg
F=$1; S=$2
echo "duration/size: $(ffprobe -v error -show_entries format=duration,size -of csv=p=0 $F)"
echo "loudness: $(ffmpeg -hide_banner -i $F -af ebur128 -f null - 2>&1 | grep -E '^\s+I:' | tail -1 | xargs)"
ffmpeg -v error -i $F -vf signalstats,metadata=print:key=lavfi.signalstats.YAVG:file=- -f null - 2>/dev/null | grep -o 'YAVG=[0-9.]*' | cut -d= -f2 | python3 -c "
import sys
y=[float(l) for l in sys.stdin]
s=[i for i in range(1,len(y)-1) if abs(y[i]-y[i-1])>12 and abs(y[i]-y[i+1])>12 and abs(y[i-1]-y[i+1])<6]
print('flicker:',len(y),'frames, spikes',[round(i/30,2) for i in s])"
ffmpeg -v error -y -i $F -vf "fps=1/2,scale=216:384,tile=9x6" -frames:v 1 $S && echo "sheet: $S"
