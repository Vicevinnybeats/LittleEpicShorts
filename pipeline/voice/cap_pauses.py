"""Shorten long silences in a voice track and move the word timings with them.
usage: python cap_pauses.py voice.wav out.wav [--words words.json --out-words out.json] [--cap 0.9] [--thr 0.01]
Silence = 50 ms windows under --thr RMS. A silence longer than --cap is cut down to --cap from its middle,
with a 15 ms crossfade, so no speech is touched. words.json ({w, s, e} list) is warped by the same cuts."""
import argparse, json
import numpy as np, soundfile as sf

ap = argparse.ArgumentParser()
ap.add_argument("wav"); ap.add_argument("out"); ap.add_argument("--words"); ap.add_argument("--out-words")
ap.add_argument("--cap", type=float, default=0.9); ap.add_argument("--thr", type=float, default=0.01)
a = ap.parse_args()
w, sr = sf.read(a.wav, dtype="float32"); mono = w if w.ndim == 1 else w.mean(1)
hop = int(sr * 0.05); n = len(mono) // hop
quiet = np.array([np.sqrt(np.mean(mono[i * hop:(i + 1) * hop] ** 2)) < a.thr for i in range(n)])
cuts = []  # (start_sample, end_sample) to remove
i = 0
while i < n:
    if quiet[i]:
        j = i
        while j < n and quiet[j]: j += 1
        L = (j - i) * hop
        if L > a.cap * sr:
            rm = L - int(a.cap * sr); mid = i * hop + L // 2
            cuts.append((mid - rm // 2, mid - rm // 2 + rm))
        i = j
    else: i += 1
xf = int(sr * 0.015); parts = []; pos = 0
for s0, s1 in cuts:
    seg = w[pos:s0].copy()
    if parts and len(seg) > xf:  # crossfade the join
        tail = parts[-1][-xf:].copy(); ramp = np.linspace(0, 1, xf).reshape((-1,) + (1,) * (w.ndim - 1))
        parts[-1] = parts[-1][:-xf]; seg[:xf] = tail * (1 - ramp) + seg[:xf] * ramp
    parts.append(seg); pos = s1
parts.append(w[pos:]); out = np.concatenate(parts)
sf.write(a.out, out, sr, subtype="PCM_16")
cs = np.array([c[0] for c in cuts]) / sr; cl = np.array([c[1] - c[0] for c in cuts]) / sr
warp = lambda t: t - cl[cs < t].sum() - (xf / sr) * max(0, int((cs < t).sum()) - 1)
if a.words:
    words = json.load(open(a.words))
    for x in words: x["s"], x["e"] = round(warp(x["s"]), 3), round(warp(x["e"]), 3)
    json.dump(words, open(a.out_words, "w"))
print(f"{len(cuts)} pauses capped at {a.cap}s: {len(w) / sr:.1f}s -> {len(out) / sr:.1f}s")
