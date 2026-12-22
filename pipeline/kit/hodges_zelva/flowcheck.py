"""flowcheck: how much of the film the camera moves, measured from the pixels (beomap-lab zelva-animated grammar:
Zelva's camera moves in 45-51 % of frames and is FAST in only 15-26 %).
OpenCV Farneback dense optical flow on downscaled grey frames (270x480); the global motion of a frame = the median flow
magnitude over the whole frame (so a zoom/push-in counts, a character waving in a corner does not), in % of the frame
width per frame. Frame pairs across a cut (and the frame pair at a big image jump) are skipped.
  moving: global motion >= 0.05 %W/frame (1.5 %W per second, about half a pixel per frame at 1080 wide)
  fast:   global motion >= 0.50 %W/frame (15 %W per second; a push-in/zoom burst, a truck, an impact shake)
usage: python3 flowcheck.py <video.mp4 | frames dir> [cuts.json: list of first frames of each shot] [--csv out.csv] [--per-shot]"""
import argparse, json, os
import cv2
import numpy as np

MOVING, FAST, W, H = 0.05, 0.50, 270, 480
ap = argparse.ArgumentParser(); ap.add_argument('src'); ap.add_argument('cuts', nargs='?'); ap.add_argument('--csv'); ap.add_argument('--per-shot', action='store_true')
A = ap.parse_args(); src, csv = A.src, A.csv
cuts = set(json.load(open(A.cuts))) if A.cuts else set()


def frames():
    if os.path.isdir(src):
        names = sorted(n for n in os.listdir(src) if n.endswith('.jpg'))
        for n in names:
            yield int(''.join(c for c in n if c.isdigit())), cv2.imread(os.path.join(src, n))
    else:
        cap = cv2.VideoCapture(src); i = 0
        while True:
            ok, im = cap.read()
            if not ok: break
            yield i, im; i += 1


prev, rows = None, []
for i, im in frames():
    g = cv2.cvtColor(cv2.resize(im, (W, H), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2GRAY)
    if prev is not None:
        if i in cuts:
            rows.append((i, None))
        else:
            fl = cv2.calcOpticalFlowFarneback(prev, g, None, 0.5, 4, 21, 3, 5, 1.1, 0)
            mag = np.hypot(fl[..., 0], fl[..., 1])
            m = float(np.median(mag)) / W * 100
            diff = float(np.mean(cv2.absdiff(prev, g)))
            rows.append((i, None if (not cuts and diff > 40) else m))
    prev = g
vals = [(i, m) for i, m in rows if m is not None]
n = len(vals); mv = sum(m >= MOVING for _, m in vals); fa = sum(m >= FAST for _, m in vals)
print(f'flowcheck {os.path.basename(src)}: {n} frame pairs measured ({len(rows) - n} skipped at cuts)')
print(f'  camera moving (>= {MOVING} %W/frame): {100 * mv / n:.1f} %   (target 45-51 %)')
print(f'  camera FAST   (>= {FAST} %W/frame): {100 * fa / n:.1f} %   (target 15-26 %)')
if csv:
    with open(csv, 'w') as fo:
        fo.write('frame,motion_pctW\n'); [fo.write(f'{i},{"" if m is None else round(m, 4)}\n') for i, m in rows]
if A.per_shot and cuts:
    cs = sorted(cuts | {0}); D = dict(vals)
    for k, a in enumerate(cs):
        b = cs[k + 1] if k + 1 < len(cs) else max(D) + 1
        v = [D[f] for f in range(a, b) if f in D]
        if v: print(f'  shot @{a:5d}: moving {100 * np.mean([x >= MOVING for x in v]):5.1f} %  fast {100 * np.mean([x >= FAST for x in v]):5.1f} %  max {max(v):.2f}')
