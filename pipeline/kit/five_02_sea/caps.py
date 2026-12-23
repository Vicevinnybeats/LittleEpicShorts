"""Day 4 "The elevator" captions (from day03_call/caps.py): Poppins ExtraBold drawn at a real 118 px em, yellow #F2D600, thick dark outline, soft shadow, 1-3 words on ONE line
(max 960 px wide; longer chunks are split, only a single long word is shrunk), centre at 76 % of the height.
libass scales a font so that ascent + descent (OS/2 win metrics) = Fontsize, so Fontsize = 118 * (winAscent + winDescent) / unitsPerEm.
usage: python3 caps.py <font .ttf> words.json out.ass [from-to:y ...]   (from-to = word numbers whose captions sit at another height, y in % of H)"""
import sys, json, struct
ts = lambda t: f'{int(t // 3600)}:{int(t // 60 % 60):02d}:{t % 60:05.2f}'
from PIL import ImageFont
W, H, EM, OUTL, Y, MAXW = 1080, 1920, 118, 9, round(1920 * 0.76), 960
d = open(sys.argv[1], 'rb').read(); tb = {d[12 + 16 * i:16 + 16 * i]: struct.unpack('>I', d[20 + 16 * i:24 + 16 * i])[0] for i in range(struct.unpack('>H', d[4:6])[0])}
upm = struct.unpack('>H', d[tb[b'head'] + 18:tb[b'head'] + 20])[0]; wa, wd = struct.unpack('>HH', d[tb[b'OS/2'] + 74:tb[b'OS/2'] + 78])
SIZE = 212   # house value for Poppins ExtraBold at a ~118 px drawn em
FONT = ImageFont.truetype(sys.argv[1], 121); words = json.load(open(sys.argv[2]))['words']
width = lambda c: FONT.getlength(" ".join(w["w"] for w in c))
# every sentence is cut on its own: fewest chunks first, then no chunk ending on a small word, then the most even widths
WEAK = {'a', 'the', 'to', 'an', 'this', 'just', 'on', 'and', 'or', 'they', 'for', 'of', 'into', 'at'}
def cut(c):
    n = len(c); best = {n: (0, 0, [])}
    for i in range(n - 1, -1, -1):
        for j in range(i + 1, min(n, i + 3) + 1):
            w = width(c[i:j])
            if j - i > 1 and w > MAXW - 2 * OUTL: break
            k = best[j]; pen = (3 if j < n and c[j - 1]['w'].lower() in WEAK else 0) + (w / 900) ** 2 + (0.8 if w < 250 and n > 1 else 0) + (3.5 if j < n and c[j]['s'] - c[i]['s'] < 0.3 else 0)
            cand = (k[0] + 1.6 + pen, 0, [c[i:j]] + k[2])
            if i not in best or cand[0] < best[i][0]: best[i] = cand
    return best[0][2]
out, sent = [], []
for w in words:
    sent.append(w)
    if w['w'][-1] in '.?!:': out += cut(sent); sent = []
if sent: out += cut(sent)
head = f"""[Script Info]
ScriptType: v4.00+
PlayResX: {W}
PlayResY: {H}
WrapStyle: 2
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Cap,Poppins ExtraBold,{SIZE},&H0000D6F2,&H0000D6F2,&H00141012,&H00000000,0,0,0,0,100,100,0,0,1,{OUTL},0,5,20,20,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
BLUE = "&H00FFE9BE&"
MOVE = [(*map(int, a.split(':')[0].split('-')), round(H * float(a.split(':')[1]) / 100)) for a in sys.argv[4:]]; Y0 = Y
L, worst = [], 0
for i, c in enumerate(out):
    n_ = words.index(c[0]); Y = next((y for a, b, y in MOVE if a <= n_ <= b), Y0)
    st = c[0]['s']; en = out[i + 1][0]['s'] if i + 1 < len(out) else c[-1]['e'] + 0.4
    en = min(en, c[-1]['e'] + 0.6); txt = ' '.join(w['w'] for w in c); sc = min(100, int(100 * (MAXW - 2 * OUTL) / width(c))); worst = max(worst, width(c) * sc / 100)
    pop = f"\\fscx{round(sc*0.92)}\\fscy{round(sc*0.92)}\\t(0,66,\\fscx{sc}\\fscy{sc})"
    L.append(f"Dialogue: 0,{ts(st)},{ts(en)},Cap,,0,0,0,,{{\\an5\\pos({W//2 + 5},{Y + 8}){pop}\\1c&H000000&\\3c&H000000&\\1a&H58&\\3a&H58&\\bord{OUTL + 6}\\blur9}}{txt}")
    L.append(f"Dialogue: 1,{ts(st)},{ts(en)},Cap,,0,0,0,,{{\\an5\\pos({W//2},{Y}){pop}{'' if c[0]['who'] == 'n' else chr(92) + '1c' + BLUE}}}{txt}")
open(sys.argv[3], 'w', encoding='utf-8').write(head + '\n'.join(L) + '\n')
print(f"{len(out)} chunks, max {max(len(c) for c in out)} words, em {EM} px = ASS size {SIZE} (win metrics {wa}+{wd}/{upm}), outline {OUTL}, widest {worst:.0f} px")
