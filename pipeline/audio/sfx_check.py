"""Check sheet for a real-sound fx track: per window, the fx level (dB, after the mix gains), the voice level, and every
cue as a marker with its kind; plus a spectrogram strip. Look at it next to stills at the cue times.
usage: python3 pipeline/audio/sfx_check.py <mix dir with v_n.wav fx_n.wav> <cues.json> <out.png> [t0 t1]"""
import json, sys, os
import numpy as np, soundfile as sf
import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt

d, cj, out = sys.argv[1:4]
v, sr = sf.read(os.path.join(d, 'v_n.wav')); f, _ = sf.read(os.path.join(d, 'fx_n.wav'))
v = v.mean(1) if v.ndim > 1 else v; f = f.mean(1) if f.ndim > 1 else f
t0 = float(sys.argv[4]) if len(sys.argv) > 4 else 0; t1 = float(sys.argv[5]) if len(sys.argv) > 5 else len(f) / sr
w = int(0.05 * sr)
def db(x):
    n = len(x) // w; r = np.sqrt((x[:n * w].reshape(n, w) ** 2).mean(1) + 1e-12); return 20 * np.log10(r)
tt = np.arange(len(f) // w) * w / sr
cues = json.load(open(cj))['cues']
fig, ax = plt.subplots(2, 1, figsize=(max(12, (t1 - t0) * 0.9), 7), sharex=True, gridspec_kw={'height_ratios': [2, 1]})
ax[0].plot(tt, db(v)[:len(tt)], color='#888', lw=0.8, label='voice')
ax[0].plot(tt, db(f)[:len(tt)], color='#d33', lw=0.9, label='fx')
ax[0].set_ylim(-70, 0); ax[0].legend(loc='upper right'); ax[0].grid(alpha=0.3)
ks = sorted({c['kind'] for c in cues}); cm = plt.get_cmap('tab20')
for c in cues:
    if c['t'] < t0 or c['t'] > t1: continue
    col = cm(ks.index(c['kind']) % 20)
    if 'end' in c: ax[0].axvspan(c['t'], c['end'], ymin=0, ymax=0.04, color=col, alpha=0.6)
    else:
        ax[0].axvline(c['t'], color=col, lw=0.8, alpha=0.8)
        ax[0].text(c['t'], -3 - 5 * (hash(c['kind']) % 6), c['kind'], fontsize=7, rotation=90, va='top', color=col)
ax[1].specgram(f[int(t0 * sr):int(t1 * sr)], NFFT=2048, Fs=sr, noverlap=1024, cmap='magma', xextent=(t0, t1), vmin=-140)
ax[1].set_ylim(0, 12000); ax[0].set_xlim(t0, t1)
plt.tight_layout(); plt.savefig(out, dpi=70)
print('ok', out)
