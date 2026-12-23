#!/bin/bash
# finish.sh <mix.wav> <share dir> [noenc]: noenc = no video (the captioned versions are encoded from the frames by pipeline/longcaps.py). Otherwise final mp4 (temp name, then mv), review mp4 (< 190 MB), srt, chapter times, one sheet per chapter
set -e
D=$(cd "$(dirname "$0")" && pwd); B=$(realpath "$D/../../../build/lf02"); MIX=$1; S=$2; N=16124; L=671.833; mkdir -p "$S"
python3 - "$B/frames" $N <<'P'
import os, sys
d = sys.argv[1]; bad = [f for f in range(int(sys.argv[2])) if not os.path.exists(f'{d}/f{f:05d}.jpg') or os.path.getsize(f'{d}/f{f:05d}.jpg') < 9000 or open(f'{d}/f{f:05d}.jpg', 'rb').read()[-2:] != b'\xff\xd9']
print('missing or broken frames:', bad[:20], len(bad)); sys.exit(bool(bad))
P
P=(-framerate 24 -i "$B/frames/f%05d.jpg"); C=(-pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -movflags +faststart)
enc() { # <name> <video rate> <max> <audio rate> <filter>
  local T="$S/.$1.tmp.mp4"
  ffmpeg -loglevel error -y "${P[@]}" -frames:v $N $5 -c:v libx264 -preset ${6:-medium} -b:v $2 -maxrate $3 -bufsize 24M -passlogfile "$B/x264-$1" -pass 1 -pix_fmt yuv420p -an -f null /dev/null
  ffmpeg -loglevel error -y "${P[@]}" -i "$MIX" -frames:v $N $5 -c:v libx264 -preset ${6:-medium} -b:v $2 -maxrate $3 -bufsize 24M -passlogfile "$B/x264-$1" -pass 2 "${C[@]}" -af volume=-0.3dB -c:a aac -b:a $4 -t $L "$T"; mv "$T" "$S/$1.mp4"; }
[ "$3" = noenc ] || { enc lf02-boys-v1 9M 16M 320k ""
enc lf02-boys-v1-review 2050k 5M 160k "-vf scale=1280:720:flags=lanczos"; }
cp "$B/lf02-boys-v1.srt" "$S/lf02-boys-v1.srt"
python3 - "$B" "$S" <<'P'
import json, sys
from PIL import Image
B, S = sys.argv[1:]; sh = json.load(open(B + '/snd/shots.json'))['shots']
T = ['The black island', 'The plan', 'Eight days', 'The empty island', 'The garden', 'The leg', 'The raft', 'The rules', 'The boat', 'Going home']
with open(S + '/lf02-boys-v1-chapters.txt', 'w') as o:
    for c in range(1, 11):
        q = [s for s in sh if s['ch'] == c]; t = int(q[0]['a']); o.write(f'{t // 60}:{t % 60:02d} {T[c - 1]}\n')
        w, h, n = 480, 270, 5; I = Image.new('RGB', (n * w, -(-len(q) // n) * h))
        for i, s in enumerate(q): I.paste(Image.open(f"{B}/frames/f{int((s['a'] + s['b']) / 2 * 24):05d}.jpg").resize((w, h)), (i % n * w, i // n * h))
        I.save(f'{S}/lf02-boys-v1-sheet-ch{c:02d}.jpg', quality=85)
P
