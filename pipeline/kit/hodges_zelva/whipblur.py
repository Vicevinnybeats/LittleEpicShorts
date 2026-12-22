"""Motion blur on the whip-pan frames (the engine renders sharp frames). In place, once, after the render.
usage: python3 whipblur.py <frames dir> <web dir with story.js>"""
import json, os, subprocess, sys
import numpy as np
from PIL import Image
d, web = sys.argv[1:3]
W = json.loads(subprocess.check_output(['node', '-e', "import('./story.js').then(S=>console.log(JSON.stringify(S.whipFrames())))"], cwd=web))
for w in W:
    p = os.path.join(d, f"f{w['f']:04d}.jpg"); a = np.asarray(Image.open(p)).astype(np.float32)
    n = int(6 + 18 * w['k']); step = max(1, int(110 * w['k'] / n))
    acc = sum(np.roll(a, i * step - n * step // 2, axis=w.get('axis', 1)) for i in range(n)) / n
    Image.fromarray(acc.clip(0, 255).astype(np.uint8)).save(p, quality=95)
print(len(W), 'whip frames blurred')
