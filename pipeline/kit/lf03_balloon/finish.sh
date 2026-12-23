#!/bin/bash
# finish.sh <mix.wav> <share dir>: final mp4 (temp name, then mv), review copy under 190 MB, srt, chapter times, one sheet per chapter
set -e
D=$(cd "$(dirname "$0")" && pwd); B=$(realpath "$D/../../../build/lf03"); MIX=$1; S=$2; mkdir -p "$S"; N=$(cd "$D" && node -e "import('./story.js').then(s=>console.log(s.TOTAL))"); T=$(python3 -c "print($N/24)")
python3 - "$B/frames" "$N" <<'P'
import os, sys
d, n = sys.argv[1], int(sys.argv[2]); bad = [f for f in range(n) if not os.path.exists(f'{d}/f{f:05d}.jpg') or os.path.getsize(f'{d}/f{f:05d}.jpg') < 9000 or open(f'{d}/f{f:05d}.jpg', 'rb').read()[-2:] != b'\xff\xd9']
print('missing or broken frames:', bad[:20], len(bad)); sys.exit(bool(bad))
P
# two passes at 9 Mbit/s
P=(-framerate 24 -i "$B/frames/f%05d.jpg"); V=(-c:v libx264 -preset medium -b:v 9M -maxrate 16M -bufsize 24M -passlogfile "$B/x264"); C=(-color_primaries bt709 -color_trc bt709 -colorspace bt709)
[ -n "$SKIP1" ] || ffmpeg -loglevel error -y "${P[@]}" -frames:v $N "${V[@]}" -pass 1 -pix_fmt yuv420p -an -f null /dev/null   # SKIP1=1: reuse the statistics of an interrupted run
ffmpeg -loglevel error -y "${P[@]}" -i "$MIX" -frames:v $N "${V[@]}" -pass 2 -pix_fmt yuv420p "${C[@]}" -af volume=-0.1dB -c:a aac -b:a 320k -t $T -movflags +faststart "$S/.lf03-balloon-v1.tmp.mp4"
mv "$S/.lf03-balloon-v1.tmp.mp4" "$S/lf03-balloon-v1.mp4"; cp "$B/lf03-balloon-v1.srt" "$S/lf03-balloon-v1.srt"
# review copy: about 170 MB
ffmpeg -loglevel error -y -i "$S/lf03-balloon-v1.mp4" -c:v libx264 -preset medium -b:v 1900k -maxrate 3600k -bufsize 7200k -pix_fmt yuv420p "${C[@]}" -c:a copy -movflags +faststart "$S/.lf03-balloon-v1-review.tmp.mp4"; mv "$S/.lf03-balloon-v1-review.tmp.mp4" "$S/lf03-balloon-v1-review.mp4"
python3 - "$B" "$S" <<'P'
import json, sys
from PIL import Image
B, S = sys.argv[1:]; sh = json.load(open(B + '/snd/shots.json'))['shots']
T = ['The flame', 'The border', 'Too many holes', 'The cloud', 'The newspaper', 'The race', 'The last rope', 'The searchlight', 'Which side?', 'The price']
with open(S + '/lf03-balloon-v1-chapters.txt', 'w') as o:
    for c in range(1, 11):
        q = [s for s in sh if s['ch'] == c]; t = int(q[0]['a']); o.write(f'{t // 60}:{t % 60:02d} {T[c - 1]}\n')
        w, h, n = 480, 270, 5; I = Image.new('RGB', (n * w, -(-len(q) // n) * h))
        for i, s in enumerate(q): I.paste(Image.open(f"{B}/frames/f{int((s['a'] + s['b']) / 2 * 24):05d}.jpg").resize((w, h)), (i % n * w, i // n * h))
        I.save(f'{S}/lf03-balloon-v1-sheet-ch{c:02d}.jpg', quality=85)
P
