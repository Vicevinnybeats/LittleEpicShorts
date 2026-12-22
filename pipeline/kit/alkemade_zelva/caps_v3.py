"""Captions for v3 (beomap-lab zelva-animated spec): the Zelva-kit chunking (captions.py), max 3 words per chunk,
yellow #F2D600 with a thin dark outline, block centred at ~78 % of the height, digits as digits (capwords.py).
usage: python3 caps_v3.py <captions.py dir> capwords.json out.ass"""
import sys, re
sys.path.insert(0, sys.argv[1]); import captions as C
import json
words = json.load(open(sys.argv[2]))['words']
out = []
for c in C.chunks(words):
    while len(c) > 3: h = (len(c) + 1) // 2; out.append(c[:h]); c = c[h:]
    out.append(c)
W, H = 1080, 1920; size = round(H * 0.038); outline = max(4, round(size * 0.08)); marginv = round(H * (1 - 0.78)) - size // 2
head = f"""[Script Info]
ScriptType: v4.00+
PlayResX: {W}
PlayResY: {H}
WrapStyle: 0

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Zelva,Poppins ExtraBold,{size},&H0000D6F2,&H0000D6F2,&H001A1615,&H66000000,-1,0,0,0,100,100,0,0,1,{outline},2,2,{round(W*0.12)},{round(W*0.12)},{marginv},1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
L = []
for i, c in enumerate(out):
    st = c[0]['s']; en = out[i + 1][0]['s'] if i + 1 < len(out) else c[-1]['e'] + 0.3
    en = min(en, c[-1]['e'] + 0.6)
    L.append(f"Dialogue: 0,{C.ts(st)},{C.ts(en)},Zelva,,0,0,0,,{{\\fad(80,0)\\fscx92\\fscy92\\t(0,66,\\fscx100\\fscy100)}}{' '.join(w['w'] for w in c)}")
open(sys.argv[3], 'w', encoding='utf-8').write(head + '\n'.join(L) + '\n')
print(len(L), 'chunks, max', max(len(c) for c in out), 'words, size', size, 'outline', outline, 'centre at 78 %')
