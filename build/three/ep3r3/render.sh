#!/bin/bash
# Day 3 v3 (grip + motion fixes): full render in 3 processes (frames build/three/ep3r3x)
cd /home/user/LittleEpicShorts
F=build/three/ep3r3x; mkdir -p $F
DUR=$(grep -oE 'NEW_DUR = [0-9.]+' pipeline/three/src/ep3r2_edl.js | grep -oE '[0-9.]+$')
P=3; pids=()
for i in $(seq 0 $((P-1))); do
  a=$(python3 -c "print(round($DUR*$i/$P,3))"); b=$(python3 -c "print(1e9 if $i==$P-1 else round($DUR*($i+1)/$P,3))")
  nice -n 5 node pipeline/three/record.mjs $F --mod ep3r3 --words /build/three/ep3r2/words.json --from $a --to $b > ${F}_p$i.log 2>&1 & pids+=($!)
done
for p in "${pids[@]}"; do wait $p; done
echo "frames $(ls $F | grep -c '^f.*jpg$') / $(python3 -c "print(round($DUR*30))")"
