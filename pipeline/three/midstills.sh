#!/bin/bash
# one mid still per shot for a quick sanity look: pipeline/three/midstills.sh N  -> build/three/epNmid + contact sheet
N=$1; cd "$(dirname "$0")/../.."
case $N in 1) W=/build/three/full/words.json ;; *) W=/build/three/ep$N/words.json ;; esac
T=$(python3 - "$N" <<'PY'
import re,sys
s=open(f'pipeline/three/src/ep{sys.argv[1]}.js').read()
m=re.findall(r"shot\((-?[\d.]+),\s*([\d.]+),",s)
print(','.join(f"{(float(a)+float(b))/2+0.3:.2f}" for a,b in m))
PY
)
D=build/three/ep${N}mid; rm -rf $D; mkdir -p $D
node pipeline/three/record.mjs $D --mod ep$N --words $W --times $T > ${D}.log 2>&1
grep -E "reach|pageerror" ${D}.log | head -5
ffmpeg -loglevel error -y -pattern_type glob -i "$D/t*.jpg" -vf "scale=180:320,tile=10x6" -frames:v 1 $D/sheet.jpg
echo "$(ls $D/t*.jpg | wc -l) stills -> $D/sheet.jpg"
