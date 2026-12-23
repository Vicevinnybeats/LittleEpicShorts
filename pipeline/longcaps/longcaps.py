"""Burned-in captions for the long films (1920x1080). usage: longcaps.py <kit dir with times.js> <shots.json> <out.ass> [font.ttf]
times.js -> one-line chunks of 2-6 words, yellow, low in the picture; lifted while a low key word or a side/map drawing is on screen."""
import json, re, subprocess, sys
from PIL import ImageFont
kit, shots, out = sys.argv[1:4]; font = sys.argv[4] if len(sys.argv) > 4 else '/home/user/ext/capfont/Poppins-ExtraBold.ttf'
PX, MAXW, BASE = 86, 1300, 1030   # letter size (em), widest line, bottom edge
F = ImageFont.truetype(font, PX)
a, d = F.getmetrics(); FS = round(PX * (a + d) / PX)   # ASS size counts ascent+descent
LINE = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', f"import('{kit}/times.js').then(m=>console.log(JSON.stringify(m.LINE)))"]))
wid = lambda ws: F.getlength(' '.join(ws))
W = lambda s: re.sub(r"[^a-z0-9' -]", '', s.lower())
# low things on screen -> caption bottom edge at y
lift = []
for ch in range(1, 11):
    for m in re.finditer(r"k: 'key', text: '[^']*', (?:w: \[(\d+), '([^']*)'\])([^}]*)", open(f'{kit}/ch{ch:02d}.js').read()):
        o = dict(re.findall(r'(\w+): ([\d.]+)', m[3])); y, px = float(o.get('y', 930)), float(o.get('px', 150))
        if y < 700 or 'x' in o: continue
        L = LINE[int(m[1])]; first = m[2].lower().split()[0]
        t = next((w[1] for w in L if W(w[0]).startswith(first)), L[0][1]); lift.append((t - .1, t + float(o.get('dur', 1.4)) + .05, y - px * .62))
for s in json.load(open(shots))['shots']:
    if s['line'] in json.loads(sys.argv[5] if len(sys.argv) > 5 else '[]'): lift.append((s['a'], s['b'], 820))
WEAK = set("a an the of in on at to and or but from with by for is are was were has have had be been it's their his her its my your our this that into up as so if than they he she it we i you not no two".split())
def split(P):   # best cut of one phrase: full lines, no lone words, no line that ends on a small word
    n = len(P); best = [0] + [1e9] * n; prev = [0] * (n + 1)
    for j in range(1, n + 1):
        for i in range(max(0, j - 7), j):
            q = P[i:j]; w = wid([c[0] for c in q]); d = q[-1][2] - q[0][1]
            if w > MAXW and j - i > 1: continue
            gap = max([q[k + 1][1] - q[k][2] for k in range(len(q) - 1)] or [0])
            c = 1 + abs(len(q) - 4) * .35 + (1.5 if len(q) == 1 and n > 1 else 0) + (1 if d < .6 else 0) + (.8 if j < n and W(q[-1][0]) in WEAK else 0) + (2 if gap > .35 else 0)
            if best[i] + c < best[j]: best[j], prev[j] = best[i] + c, i
    r = []; j = n
    while j: r.insert(0, P[prev[j]:j]); j = prev[j]
    return r
if len(sys.argv) > 6: lift += [tuple(x) for x in json.loads(sys.argv[6])]   # extra windows [from s, to s, bottom y]
chunks = []
for L in LINE[1:]:
    cur = []
    for w in L:
        cur.append(w); end = w[0].rstrip('"\u201d\u2019\'')[-1:]
        if end in '.?!:' or (end in ',;' and len(cur) >= 3): chunks += split(cur); cur = []
    if cur: chunks += split(cur)
T = lambda t: f'{int(t // 3600)}:{int(t // 60 % 60):02d}:{t % 60:05.2f}'
with open(out, 'w') as o:
    o.write(f"""[Script Info]
ScriptType: v4.00+
PlayResX: 1920
PlayResY: 1080
WrapStyle: 2
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: C,Poppins ExtraBold,{FS},&H0000D6F2,&H0000D6F2,&H00100B0B,&H80000000,0,0,0,0,100,100,0,0,1,6,2,2,20,20,20,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
""")
    for i, c in enumerate(chunks):
        s = c[0][1]; e = c[-1][2]; nx = chunks[i + 1][0][1] if i + 1 < len(chunks) else e + .6
        e = nx if nx - e < .45 else e + .3
        y = min([Y for p, q, Y in lift if min(e, q) - max(s, p) > .12] or [BASE])
        o.write(f"Dialogue: 0,{T(s)},{T(e)},C,,0,0,0,,{{\\pos(960,{y:.0f})}}{' '.join(w[0] for w in c)}\n")
print(len(chunks), 'captions, widest', round(max(wid([w[0] for w in c]) for c in chunks)), 'px, shortest', round(min((chunks[i + 1][0][1] if i + 1 < len(chunks) else c[-1][2]) - c[0][1] for i, c in enumerate(chunks)), 2), 's; lifted:', [(round(p, 1), round(q, 1), round(Y)) for p, q, Y in lift])
