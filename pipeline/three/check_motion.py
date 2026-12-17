#!/usr/bin/env python3
"""Find shots that barely move (owner 17 Dec: "here its not animated").

Decodes the video small, blurred and grey (blur removes the film grain, which would otherwise count as motion),
finds the cuts, and measures how much the PICTURE changes over half a second inside every shot. The caption band,
the title-card band and the name-card area are masked out so text pops don't count.

usage: python3 pipeline/three/check_motion.py <video.mp4> [--min 3.0]
  score = median change over 0.5 s (grey levels 0-255, picture area). Below --min = STILL (frozen picture).
NOTE: a slow camera push on a person who doesn't move still scores OK here. That case ("SAME AIRLINE", Day 2) is caught
by the pose rule: every shot with a person must change pose (gesture, head, body, walk, talk) between its first,
middle and last still -> look at the 3-stills sheet per shot before rendering.
"""
import subprocess, argparse
import numpy as np

ap = argparse.ArgumentParser()
ap.add_argument('video'); ap.add_argument('--min', type=float, default=3.0)
ap.add_argument('--cut', type=float, default=12.0, help='1-frame change that counts as a cut')
a = ap.parse_args()
FPS, W, H, K = 10, 54, 96, 5
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', a.video, '-vf', f'fps={FPS},gblur=sigma=3,scale={W}:{H}:flags=area,format=gray',
                      '-f', 'rawvideo', '-'], capture_output=True, check=True).stdout
fr = np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(np.float32)
m = np.ones((H, W), bool)
m[int(H * 0.08):int(H * 0.27)] = False  # title cards
m[int(H * 0.56):int(H * 0.86)] = False  # name cards + captions
diff = lambda i, j: float(np.abs(fr[j] - fr[i])[m].mean())
d1 = [diff(i - 1, i) for i in range(1, len(fr))]
cuts = [0] + [i for i in range(1, len(fr)) if d1[i - 1] > a.cut] + [len(fr)]
bad = 0
print(f'{"start":>7} {"end":>7} {"len":>5} {"motion":>7}')
for s, e in zip(cuts[:-1], cuts[1:]):
    if e - s < K + 3:
        continue  # very short shots / flashes always read as moving
    sc = float(np.median([diff(i, i + K) for i in range(s + 1, e - K)]))
    flag = 'STILL' if sc < a.min else ''
    bad += bool(flag)
    print(f'{s / FPS:7.1f} {e / FPS:7.1f} {(e - s) / FPS:5.1f} {sc:7.2f} {flag}')
print(f'{bad} still shot(s) below {a.min}')
