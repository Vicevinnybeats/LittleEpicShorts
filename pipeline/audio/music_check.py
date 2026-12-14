"""Short-term loudness (3 s windows) of the music stem against the Zelva targets: bed ~-33, never under -40,
one swell ~-27 at 70-90 % of the runtime.  usage: python3 pipeline/audio/music_check.py <music.wav> [print step s]"""
import sys
import numpy as np, pyloudnorm as pyln, soundfile as sf
x, sr = sf.read(sys.argv[1]); step = float(sys.argv[2]) if len(sys.argv) > 2 else 5.0
m = pyln.Meter(sr, block_size=0.4)
dur = len(x) / sr; rows = []
for t in np.arange(3.0, dur, 0.5):
    seg = x[int((t - 3) * sr):int(t * sr)]
    rows.append((t, m.integrated_loudness(seg) if np.abs(seg).max() > 0 else -99))
v = np.array([s for _, s in rows]); tt = np.array([t for t, _ in rows])
k = int(v.argmax())
print(f'min S {v.min():.1f} at {tt[v.argmin()]:.1f}s   max S {v.max():.1f} at {tt[k]:.1f}s ({tt[k] / dur:.0%} of {dur:.1f}s)   median {np.median(v):.1f}')
print(' '.join(f'{t:.0f}:{s:.0f}' for t, s in rows if abs(t / step - round(t / step)) < 1e-6))
