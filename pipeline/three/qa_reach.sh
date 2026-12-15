#!/bin/bash
# QA contact check: render stills at every shot's start/mid/end and list reach misses (hand-object gaps) + page errors.
# usage: pipeline/three/qa_reach.sh N   -> build/three/epNqr.log (stills are deleted afterwards, only the log is kept)
N=$1; cd "$(dirname "$0")/../.."
case $N in 1) W=/build/three/full/words.json ;; *) W=/build/three/ep$N/words.json ;; esac
T=$(python3 - "$N" <<'PY'
import re,sys
s=open(f'pipeline/three/src/ep{sys.argv[1]}.js').read()
m=re.findall(r"shot\((-?[\d.]+),\s*([\d.]+),",s)
ts=[]
for a,b in m:
    a=max(float(a),-0.3)+0.3; b=float(b)+0.3
    ts+= [a+0.07,(a+b)/2,b-0.07]
print(','.join(f"{t:.2f}" for t in ts))
PY
)
D=build/three/ep${N}qr; rm -rf $D; mkdir -p $D
nice -n 10 node pipeline/three/record.mjs $D --mod ep$N --words $W --times $T > ${D}.log 2>&1
echo "day $N: $(ls $D | wc -l) stills; reach misses > 0.02 m:"
grep -oE "reach .* misses by [0-9.]+ m.*t=[0-9.]+" ${D}.log | awk '{ for(i=1;i<=NF;i++) if($i=="by") m=$(i+1); if (m+0 > 0.02) print }' | sort -u | head -40
grep -E "pageerror|Error" ${D}.log | head -5
rm -rf $D
