"""Day 2 (Hodges) captions, owner's 22 Dec spec: Poppins ExtraBold ~104 px, yellow #F2D600, dark outline ~6, a soft dark shadow
(readable on light sets), 1-3 words, always ONE line inside 60 px side margins (a chunk that would overflow is shrunk, or split
if it would need to shrink under 88 %), block centred at 76 % of the height (under the faces, which sit at ~42 %).
Chunking = the Zelva kit's captions.py, digits for numbers (capwords.py output).
usage: python3 caps.py <captions.py dir> <font .ttf> capwords.json out.ass"""
import sys, json
sys.path.insert(0, sys.argv[1]); import captions as C
from PIL import ImageFont
FONT = ImageFont.truetype(sys.argv[2], 104)
W, H, SIZE, OUTL, Y = 1080, 1920, 104, 6, round(1920 * 0.76)
MAXW = W - 2 * 60 - 2 * OUTL
words = json.load(open(sys.argv[3]))['words']
width = lambda c: FONT.getlength(" ".join(w["w"] for w in c))
out = []
def push(c):
    if width(c) * 0.88 > MAXW and len(c) > 1:
        h = (len(c) + 1) // 2; push(c[:h]); push(c[h:]); return
    out.append(c)
for c in C.chunks(words):
    while len(c) > 3: h = (len(c) + 1) // 2; push(c[:h]); c = c[h:]
    push(c)
head = f"""[Script Info]
ScriptType: v4.00+
PlayResX: {W}
PlayResY: {H}
WrapStyle: 2

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Cap,Poppins ExtraBold,{SIZE},&H0000D6F2,&H0000D6F2,&H00141012,&H00000000,-1,0,0,0,100,100,0,0,1,{OUTL},0,5,60,60,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
L, worst = [], 0
for i, c in enumerate(out):
    st = c[0]['s']; en = out[i + 1][0]['s'] if i + 1 < len(out) else c[-1]['e'] + 0.4
    en = min(en, c[-1]['e'] + 0.6)
    txt = ' '.join(w['w'] for w in c); sc = min(100, int(100 * MAXW / width(c))); worst = max(worst, width(c) * sc / 100)
    pop = f"\\fscx{round(sc*0.92)}\\fscy{round(sc*0.92)}\\t(0,66,\\fscx{sc}\\fscy{sc})"
    # soft shadow: a blurred dark copy under the text, offset down-right
    L.append(f"Dialogue: 0,{C.ts(st)},{C.ts(en)},Cap,,0,0,0,,{{\\an5\\pos({W//2 + 5},{Y + 7})\\fad(80,0){pop}\\1c&H000000&\\3c&H000000&\\1a&H50&\\3a&H50&\\bord{OUTL + 6}\\blur9}}{txt}")
    L.append(f"Dialogue: 1,{C.ts(st)},{C.ts(en)},Cap,,0,0,0,,{{\\an5\\pos({W//2},{Y})\\fad(80,0){pop}}}{txt}")
open(sys.argv[4], 'w', encoding='utf-8').write(head + '\n'.join(L) + '\n')
print(f"{len(out)} chunks, max {max(len(c) for c in out)} words, size {SIZE}, outline {OUTL}, centre y {Y} (76 %), widest line {worst:.0f} px of {MAXW} allowed")
