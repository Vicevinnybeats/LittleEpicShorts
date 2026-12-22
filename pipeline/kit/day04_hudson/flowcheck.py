"""Camera-motion measure (beomap-lab zelva-animated "Measure it"): OpenCV Farneback optical flow on frames downscaled to
270 px wide, a global similarity transform per frame (RANSAC over the flow field, so moving characters and caption pops
do not count), and the mean displacement that transform gives over the frame = camera motion in px/frame (zooms count).
moving >= 0.4 px/frame (above the handheld wobble), fast >= 2.0 px/frame (~0.75 % of the width per frame, ~22 %/s).
Frames are lightly blurred (film grain) and only textured grid points are used. Frame pairs across a hard cut are skipped. Target (Zelva): moving 45-51 % of frames, fast 15-26 %.
usage: python3 flowcheck.py <video.mp4 | frames dir> [cuts.json: [{"id","a","b"}] in frames]  ->  per-cut + total table"""
import sys, os, json, glob, cv2, numpy as np
MOV, FAST, W = 0.4, 2.0, 270
src = sys.argv[1]; cuts = json.load(open(sys.argv[2])) if len(sys.argv) > 2 else None
def frames():
    if os.path.isdir(src):
        for p in sorted(glob.glob(os.path.join(src, 'f*.jpg'))): yield cv2.imread(p)
    else:
        cap = cv2.VideoCapture(src)
        while True:
            ok, im = cap.read()
            if not ok: break
            yield im
gy, gx = np.mgrid[8:480:12, 8:W:12]; pts = np.stack([gx.ravel(), gy.ravel()], 1).astype(np.float32)
mags, prev = [], None
for im in frames():
    g = cv2.GaussianBlur(cv2.cvtColor(cv2.resize(im, (W, round(im.shape[0] * W / im.shape[1])), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2GRAY), (5, 5), 1.0)
    if prev is None: mags.append(0.0); prev = g; continue
    fl = cv2.calcOpticalFlowFarneback(prev, g, None, 0.5, 3, 15, 3, 5, 1.2, 0)
    # only textured points (edges, outlines): flat colour fields carry no motion information
    gm = cv2.blur(np.hypot(cv2.Sobel(prev, cv2.CV_32F, 1, 0), cv2.Sobel(prev, cv2.CV_32F, 0, 1)), (7, 7))[pts[:, 1].astype(int), pts[:, 0].astype(int)]
    sel = gm >= max(12.0, np.percentile(gm, 60)); P = pts[sel] if sel.sum() >= 30 else pts
    d = fl[P[:, 1].astype(int), P[:, 0].astype(int)]
    M, inl = cv2.estimateAffinePartial2D(P, P + d, method=cv2.RANSAC, ransacReprojThreshold=1.0)
    m = 0.0 if M is None else float(np.mean(np.linalg.norm(pts @ M[:, :2].T + M[:, 2] - pts, axis=1)))
    mags.append(m); prev = g
mags = np.array(mags); n = len(mags)
if cuts is None:   # no list: treat big global changes as cuts
    cuts = [{'id': 'all', 'a': 0, 'b': n - 1}]
valid = np.zeros(n, bool)
for c in cuts: valid[c['a'] + 1:c['b'] + 1] = True
valid[0] = False
def pc(sel): v = mags[sel]; return (100 * np.mean(v >= MOV), 100 * np.mean(v >= FAST)) if len(v) else (0, 0)
for c in cuts:
    sel = np.zeros(n, bool); sel[c['a'] + 1:min(n, c['b'] + 1)] = True
    m, f = pc(sel); print(f"{c['id']:<11} {c['b'] - c['a'] + 1:4d}f  moving {m:5.1f} %  fast {f:5.1f} %  peak {mags[sel].max() if sel.any() else 0:5.1f} px")
m, f = pc(valid)
print(f"TOTAL {valid.sum()} frame pairs: moving {m:.1f} % (target 45-51), fast {f:.1f} % (target 15-26)")
json.dump({'moving': round(m, 1), 'fast': round(f, 1), 'mags': [round(x, 3) for x in mags.tolist()]}, open(os.environ.get('FLOWJSON', '/dev/null'), 'w'))
