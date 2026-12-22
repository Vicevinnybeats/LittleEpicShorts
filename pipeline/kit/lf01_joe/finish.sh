#!/bin/bash
# finish.sh <mix.wav> <share dir>: final mp4 (temp name, then mv), srt, chapter times, one sheet per chapter
set -e
D=$(cd "$(dirname "$0")" && pwd); B=$(realpath "$D/../../../build/lf01"); MIX=$1; S=$2; mkdir -p "$S"
python3 - "$B/frames" <<'P'
import os, sys
d = sys.argv[1]; bad = [f for f in range(13598) if not os.path.exists(f'{d}/f{f:05d}.jpg') or os.path.getsize(f'{d}/f{f:05d}.jpg') < 9000 or open(f'{d}/f{f:05d}.jpg', 'rb').read()[-2:] != b'\xff\xd9']
print('missing or broken frames:', bad[:20], len(bad)); sys.exit(bool(bad))
P
# two passes at 9 Mbit/s: about 660 MB for the whole film
P=(-framerate 24 -i "$B/frames/f%05d.jpg"); V=(-c:v libx264 -preset medium -b:v 9M -maxrate 16M -bufsize 24M -passlogfile "$B/x264")
ffmpeg -loglevel error -y "${P[@]}" -frames:v 13598 "${V[@]}" -pass 1 -pix_fmt yuv420p -an -f null /dev/null
ffmpeg -loglevel error -y "${P[@]}" -i "$MIX" -frames:v 13598 "${V[@]}" -pass 2 -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -af volume=-0.3dB -c:a aac -b:a 320k -t 566.583 -movflags +faststart "$S/.lf01-joe-v1.tmp.mp4"
mv "$S/.lf01-joe-v1.tmp.mp4" "$S/lf01-joe-v1.mp4"; cp "$B/lf01-joe-v1.srt" "$S/lf01-joe-v1.srt"
python3 - "$B" "$S" <<'P'
import json, sys
from PIL import Image
B, S = sys.argv[1:]; sh = json.load(open(B + '/snd/shots.json'))['shots']
T = ['Hanging in the dark', 'The wall', 'The fall', 'Three hundred feet', 'One hour', 'The hole', 'Joe is dead', 'Twenty minutes', 'The last night', 'The rope']
with open(S + '/lf01-joe-v1-chapters.txt', 'w') as o:
    for c in range(1, 11):
        q = [s for s in sh if s['ch'] == c]; t = int(q[0]['a']); o.write(f'{t // 60}:{t % 60:02d} {T[c - 1]}\n')
        w, h, n = 480, 270, 5; I = Image.new('RGB', (n * w, -(-len(q) // n) * h))
        for i, s in enumerate(q): I.paste(Image.open(f"{B}/frames/f{int((s['a'] + s['b']) / 2 * 24):05d}.jpg").resize((w, h)), (i % n * w, i // n * h))
        I.save(f'{S}/lf01-joe-v1-sheet-ch{c:02d}.jpg', quality=85)
P
