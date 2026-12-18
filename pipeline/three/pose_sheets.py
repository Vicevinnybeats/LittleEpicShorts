#!/usr/bin/env python3
"""Per-shot start / middle / end strips for the pose rule (mistake 103: every shot with a person must move).

Takes three folders of --shots stills (e.g. fractions 0.12, 0.5, 0.88; same file order) and writes contact sheets
with one row per shot: start | middle | end. Also prints a change score per shot (start vs end, grey, blurred,
caption and card bands masked) so frozen shots are easy to find; low scores go first in the printed list.

usage: python3 pipeline/three/pose_sheets.py <dir_start> <dir_mid> <dir_end> <out_dir> [--per 12] [--low 15]
"""
import argparse, glob, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ap = argparse.ArgumentParser()
ap.add_argument('a'); ap.add_argument('b'); ap.add_argument('c'); ap.add_argument('out')
ap.add_argument('--per', type=int, default=12); ap.add_argument('--low', type=int, default=15)
o = ap.parse_args()
A, B, C = (sorted(glob.glob(os.path.join(d, '*.jpg'))) for d in (o.a, o.b, o.c))
assert len(A) == len(B) == len(C), (len(A), len(B), len(C))
os.makedirs(o.out, exist_ok=True)


def grey(p):
    im = Image.open(p).convert('L').resize((192, 108)).filter(ImageFilter.GaussianBlur(1.5))
    g = np.asarray(im, np.float32)
    return g[int(108 * 0.22):int(108 * 0.8)]  # drop the card band (top) and caption band (bottom)


scores = []
for i, (a, c) in enumerate(zip(A, C)):
    scores.append((float(np.abs(grey(a) - grey(c)).mean()), i))
TW, TH = 320, 180
for s in range(0, len(A), o.per):
    rows = list(range(s, min(s + o.per, len(A))))
    sheet = Image.new('RGB', (2 * 3 * TW + 20, ((len(rows) + 1) // 2) * TH), 'black'); d = ImageDraw.Draw(sheet)
    for k, i in enumerate(rows):
        x0, y = (k % 2) * (3 * TW + 20), (k // 2) * TH
        for j, p in enumerate((A[i], B[i], C[i])):
            sheet.paste(Image.open(p).resize((TW, TH)), (x0 + j * TW, y))
        sc = next(v for v, n in scores if n == i)
        d.rectangle([x0, y, x0 + 92, y + 20], fill='black'); d.text((x0 + 4, y + 4), f'{i:03d}  d={sc:4.1f}', fill='yellow')
    sheet.save(os.path.join(o.out, f'p{s // o.per:02d}.jpg'), quality=80)
print('lowest change (start vs end):')
for v, i in sorted(scores)[:o.low]:
    print(f'  {i:03d}  {v:5.1f}  {os.path.basename(B[i])}')
