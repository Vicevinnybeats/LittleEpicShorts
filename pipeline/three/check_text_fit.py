#!/usr/bin/env python3
"""Check that every caption, title card and name card stays inside the 1080 px frame (owner 17 Dec: "sometimes
its out of the window"). Measures with the real font (Poppins Black) and the same sizes/positions as drawText.

usage: python3 pipeline/three/check_text_fit.py <scene.js> [words.json]
  scene.js   pipeline/three/src/epNr.js (reads its CARDS, LOWER and whether drawText scales text to fit)
  words.json the caption words (default: none -> captions skipped unless the scene scales them)
Exit code 1 when something is out of the frame or under the Shorts buttons.

Limits: frame 0..1080; keep text boxes inside 40..1040; the name card (y 63 % of the height) must end before
x 960, because the Shorts like/comment buttons cover the right edge at that height.
"""
import json, re, sys
from PIL import ImageFont

FONT = 'assets/fonts/Poppins-Black.ttf'
f = lambda px: ImageFont.truetype(FONT, int(round(px)))
src = open(sys.argv[1], encoding='utf-8').read()
words = json.load(open(sys.argv[2])) if len(sys.argv) > 2 else None
dt = src[src.find('function drawText'):]
dt = dt[:dt.find('post.capTex.needsUpdate')]
cap_fit = '980 / (g.measureText' in dt
card_fit = '900 / (w + 68)' in dt
name_fit = '900 / (w0 + 48)' in dt
sub_fit = '900 / (w20 + 48)' in dt
bad = []

def strs(block):
    return [m[1] for m in re.findall(r"""(['"])((?:\\.|(?!\1).)*)\1""", block)]

# title cards: [s, e, 'TEXT'] entries in the CARDS block
m = re.search(r'const CARDS = \[(.*?)\]\s*\.map', src, re.S)
cards = [t for t in strs(m.group(1)) if t.strip()] if m else []
for t in cards:
    w = f(104).getlength(t)
    box = (w + 68) * 1.25  # the card pops in at 1.25x
    if not card_fit and box > 1000:
        bad.append(f'CARD "{t}": {box:.0f} px wide at the pop (max 1000)')
# name cards
for m in re.finditer(r"""text:\s*(?P<q>['"])(?P<t>.*?)(?P=q),\s*sub:\s*(?P<q2>['"])(?P<s>.*?)(?P=q2)""", src):
    t, sub = m.group('t'), m.group('s')
    w = f(64).getlength(t)
    right = 70 - 24 + (min(w + 48, 900) if name_fit else w + 48)
    if right > 960:
        bad.append(f'NAME "{t}": box ends at x {right:.0f} (max 960{", scale it to fit" if not name_fit else ""})')
    w2 = f(36).getlength(sub)
    right2 = 70 - 24 + (min(w2 + 48, 900) if sub_fit else w2 + 48)
    if right2 > 960:
        bad.append(f'SUB "{sub}": box ends at x {right2:.0f} (max 960)')
# captions: 3 words or up to punctuation, 92 px popping in at 1.15x, 16 px stroke
if words and not cap_fit:
    chunks, cur = [], []
    for w in words:
        cur.append(w)
        if len(cur) == 3 or re.search(r'[.,!?:]$', w['w']):
            chunks.append(cur); cur = []
    if cur:
        chunks.append(cur)
    for c in chunks:
        t = re.sub(r'[.,:]$', '', ' '.join(w['w'] for w in c))
        wd = f(92 * 1.15).getlength(t) + 16
        if wd > 1000:
            bad.append(f'CAPTION "{t}" at {c[0]["s"]:.1f}s: {wd:.0f} px (max 1000, add the 980 px fit)')
print(f'{sys.argv[1]}: fit guards caption={cap_fit} card={card_fit} name={name_fit} sub={sub_fit}; '
      f'{len(cards)} cards checked')
for b in bad:
    print('  OUT:', b)
print('OK, all text inside the frame' if not bad else f'{len(bad)} problem(s)')
sys.exit(1 if bad else 0)
