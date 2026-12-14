#!/usr/bin/env python3
"""Re-render only some shots of an episode into its full-frame folder (frames are numbered by absolute time).
usage: rerender.py <mod> <frames_dir> <words_url> <a-b,...in voice time> [--O 0.3] [--workers 3]
Ranges are merged, padded by one frame, and split across workers; each worker runs record.mjs --from/--to in turn."""
import subprocess, sys, os
mod, out, words, spec = sys.argv[1:5]
O = float(sys.argv[sys.argv.index('--O') + 1]) if '--O' in sys.argv else 0.3
W = int(sys.argv[sys.argv.index('--workers') + 1]) if '--workers' in sys.argv else 3
rs = sorted((float(a) + O - 0.034, float(b) + O + 0.034) for a, b in (x.split('-') for x in spec.split(',')))
m = []
for a, b in rs:
    if m and a <= m[-1][1]: m[-1][1] = max(m[-1][1], b)
    else: m.append([max(0, a), b])
tot = sum(b - a for a, b in m); per = tot / W
jobs = [[] for _ in range(W)]; k = acc = 0
for a, b in m:  # cut ranges so each worker gets about the same length
    while b - a > 1e-6:
        take = min(b - a, per * (k + 1) - acc) if k < W - 1 else b - a
        jobs[k].append((a, a + take)); acc += take; a += take
        if k < W - 1 and acc >= per * (k + 1) - 1e-6: k += 1
print(f'{len(m)} ranges, {tot:.1f} s total')
procs = []
for i, js in enumerate(jobs):
    if not js: continue
    cmd = ' && '.join(f'node pipeline/three/record.mjs {out} --mod {mod} --words {words} --from {a:.3f} --to {b:.3f}' for a, b in js)
    log = open(f'{out}_re{i}.log', 'w'); procs.append(subprocess.Popen(cmd, shell=True, stdout=log, stderr=subprocess.STDOUT))
for p in procs: p.wait()
print('rerender done', [p.returncode for p in procs])
