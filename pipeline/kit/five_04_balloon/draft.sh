#!/bin/bash
# draft stills of every shot + a contact sheet to look at. usage: draft.sh <name> [shot,shot | all] [positions, e.g. "0.2 0.85"]
D=$(dirname "$(readlink -f "$0")"); R=$(cd $D/../../.. && pwd); P=/home/user/kit/src/ricksclips-style/projects/five04balloon; O=$R/build/five04/draft_$1; mkdir -p $O; rm -f $O/f*.jpg
L=$(cd $P/web && node -e "import('./story.js').then(S=>{const W='${2:-all}',p='${3:-0.2 0.85}'.split(' ').map(Number);console.log(S.CUTS.filter(c=>W=='all'||W.split(',').includes(c.id)).flatMap(c=>p.map(x=>Math.round(c.a+(c.b-c.a)*x))).join(','))})")
(cd $P && HASH='#s0.4' /home/user/ext/renderslot.sh node ../../tools/render.mjs $O $L 1 0.9) | grep -v "GPU stall" | tail -5
python3 - $O $R/build/five04/draft_$1.jpg $R/build/five04/cuts.json ${4:-10} <<'Y'
import sys, glob, json; from PIL import Image, ImageDraw
fs = sorted(glob.glob(sys.argv[1] + '/f*.jpg')); C = json.load(open(sys.argv[3])); n = int(sys.argv[4]); W = 2000 // n; H = W * 16 // 9
S = Image.new('RGB', (W * n, (H + 16) * -(-len(fs) // n))); d = ImageDraw.Draw(S)
for i, p in enumerate(fs):
    f = int(p[-8:-4]); im = Image.open(p).resize((W, H)); x, y = i % n * W, i // n * (H + 16); S.paste(im, (x, y)); d.text((x + 4, y + H + 2), f"{next((c['id'] for c in C if c['a'] <= f <= c['b']), '')} {f}", fill='yellow'); d.line([(x, y + H * .72), (x + 12, y + H * .72)], fill='red')
S.save(sys.argv[2], quality=88)
Y
