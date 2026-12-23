#!/bin/bash
# finish_cable.sh <share dir> [version=v1]: check frames, mix, captions, final + review mp4, srt, chapter times, one sheet per chapter. Never overwrites a finished file.
set -e
D=$(dirname "$(readlink -f "$0")"); R=$(cd $D/../../.. && pwd); B=$R/build/lf04; S=${1:?share dir}; V=${2:-v1}; O=$S/lf04-cablecar-$V; [ -e $O.mp4 ] && { echo "$O.mp4 exists"; exit 1; }
N=$(cd $D && node -e "import('./story.js').then(s=>console.log(s.TOTAL))")
python3 - "$B/frames" "$N" <<'P'
import os, sys
d, n = sys.argv[1], int(sys.argv[2]); bad = [f for f in range(n) if not os.path.exists(f'{d}/f{f:05d}.jpg') or os.path.getsize(f'{d}/f{f:05d}.jpg') < 9000 or open(f'{d}/f{f:05d}.jpg', 'rb').read()[-2:] != b'\xff\xd9']
print('missing or broken frames:', bad[:20], len(bad)); sys.exit(bool(bad))
P
python3 $R/pipeline/longcaps/longcaps.py $D $B/snd/shots.json $B/caps.ass
bash $R/pipeline/longcaps/encode.sh $B/frames $B/mix.wav $B/caps.ass $N 0 $O
cp -n $B/film.srt $O.srt
python3 - "$O" "$B" "$S" "$V" <<'P'
import json, subprocess, sys
from PIL import Image
O, B, S, V = sys.argv[1:]; sh = json.load(open(B + '/snd/shots.json'))['shots']; import tempfile, os
T = ['The stop', 'Forty metres', 'The food cabin', 'The light', 'One minute a day', 'No answer', 'The cable', 'Two people', 'Zero', 'The white road']
with open(O + '-chapters.txt', 'w') as o:
    for c in range(1, 11):
        q = [s for s in sh if s['ch'] == c]; t = int(q[0]['a']) if c > 1 else 0; o.write(f'{t // 60}:{t % 60:02d} {T[c - 1]}\n'); w, h, n = 480, 270, 5; I = Image.new('RGB', (n * w, -(-len(q) // n) * h))
        for i, s in enumerate(q):   # from the finished mp4, captions included
            f = tempfile.mktemp('.jpg'); subprocess.run(['ffmpeg', '-loglevel', 'error', '-ss', f"{(s['a'] + s['b']) / 2:.3f}", '-i', O + '.mp4', '-frames:v', '1', '-vf', f'scale={w}:{h}', f], check=True); I.paste(Image.open(f), (i % n * w, i // n * h)); os.remove(f)
        I.save(f'{O}-sheet-ch{c:02d}.jpg', quality=85)
P
