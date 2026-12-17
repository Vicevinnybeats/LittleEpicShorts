"""Split a re-hook voice run (one script line per insert) into insert clips for edl.py.
usage: python3 pipeline/three/split_inserts.py <raw_voice.wav 24k> <raw_words.json> <script.txt> <placed voice 48k> <out dir> <name per line, e.g. B,D>
Each line is cut at its last word, trimmed by energy (-40 dBFS, 10 ms frames, -0.03/+0.08 s), resampled to 48 kHz,
matched in loudness to the placed voice (RMS of the active frames), soft-limited above 0.85 when the peak would pass 0.97,
and saved as <name>.wav (+ <name>_24k.wav) with <name>.wav.words.json (word times from the clip start)."""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy.signal import resample_poly


def active_rms(x, sr):
    n = int(sr * 0.01); f = x[: len(x) // n * n].reshape(-1, n)
    r = np.sqrt((f ** 2).mean(1) + 1e-12); thr = r.max() * 10 ** (-30 / 20)
    return float(np.sqrt((f[r > thr] ** 2).mean()))


def main(raw, rawwords, script, placed, out, names):
    x, sr = sf.read(raw); x = x if x.ndim == 1 else x.mean(1)
    words = json.load(open(rawwords)); lines = [l.strip() for l in open(script) if l.strip()]
    names = names.split(','); assert len(names) == len(lines), (names, lines)
    pv, psr = sf.read(placed); pv = pv if pv.ndim == 1 else pv.mean(1); assert psr == 48000
    target = active_rms(pv, psr)
    os.makedirs(out, exist_ok=True); wi = 0
    for name, line in zip(names, lines):
        n = len(line.split()); ws = words[wi: wi + n]; wi += n
        a = ws[0]['s'] - 0.25; b = ws[-1]['e'] + 0.35
        if wi < len(words): b = min(b, (ws[-1]['e'] + words[wi]['s']) / 2)
        seg = x[max(0, int(a * sr)): int(b * sr)]
        fr = int(sr * 0.01); e = np.array([np.sqrt((seg[i:i + fr] ** 2).mean() + 1e-12) for i in range(0, len(seg) - fr, fr)])
        on = np.flatnonzero(20 * np.log10(e / e.max()) > -40)
        t0 = max(0.0, on[0] * 0.01 - 0.03); t1 = min(len(seg) / sr, (on[-1] + 1) * 0.01 + 0.08)
        clip = seg[int(t0 * sr): int(t1 * sr)]
        sf.write(os.path.join(out, f'{name}_24k.wav'), clip, sr)
        y = resample_poly(clip, 48000 // sr, 1) if sr != 48000 else clip
        y = y * target / active_rms(y, 48000)
        if np.abs(y).max() > 0.97:
            k = 0.85; ab = np.abs(y); over = ab > k
            y[over] = np.sign(y[over]) * (k + (0.97 - k) * np.tanh((ab[over] - k) / (0.97 - k)))
        sf.write(os.path.join(out, f'{name}.wav'), y.astype(np.float32), 48000, subtype='PCM_16')
        off = max(0.0, a) + t0
        wj = [{'w': w['w'], 's': round(max(0.0, w['s'] - off), 3), 'e': round(w['e'] - off, 3)} for w in ws]
        json.dump(wj, open(os.path.join(out, f'{name}.wav.words.json'), 'w'))
        print(f'{name}: {len(y) / 48000:.2f}s peak {np.abs(y).max():.2f} "{line}"')


if __name__ == '__main__':
    main(*sys.argv[1:7])
