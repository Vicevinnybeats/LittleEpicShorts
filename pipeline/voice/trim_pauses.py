"""Shorten long pauses in a narration so the episode stays ~80-90 s (brain/mistakes.md #49).

usage: python3 pipeline/voice/trim_pauses.py <ep_dir> [--keep 0.5] [--beat 0.8] [--beats 23.5,47.0,...]
Reads <ep_dir>/voice.wav + words.json, keeps the originals as voice_orig.wav + words_untrimmed.json,
writes the trimmed voice.wav, remapped words.json and pause_cuts.json (cut ranges in original seconds).
A pause is a run of >=0.4 s under -45 dBFS (10 ms RMS). Each pause keeps --keep s (--beat s when it starts or ends within
0.3 s of a --beats time: a slightly longer beat before a twist), split evenly around the cut, with 10 ms fades.
"""
import argparse, json, os, shutil, wave
import numpy as np

ap = argparse.ArgumentParser()
ap.add_argument('dir'); ap.add_argument('--keep', type=float, default=0.5); ap.add_argument('--beat', type=float, default=0.8)
ap.add_argument('--beats', default='')
a = ap.parse_args()
vp, wp = os.path.join(a.dir, 'voice.wav'), os.path.join(a.dir, 'words.json')
vo, wo = os.path.join(a.dir, 'voice_orig.wav'), os.path.join(a.dir, 'words_untrimmed.json')
if not os.path.exists(vo): shutil.copy(vp, vo)
if not os.path.exists(wo): shutil.copy(wp, wo)
w = wave.open(vo); sr, ch, sw = w.getframerate(), w.getnchannels(), w.getsampwidth()
x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).reshape(-1, ch).astype(np.float32)
mono = x.mean(1) / 32768
hop = int(sr * 0.01); n = len(mono) // hop
db = 20 * np.log10(np.sqrt((mono[:n * hop].reshape(n, hop) ** 2).mean(1) + 1e-12))
beats = [float(b) for b in a.beats.split(',') if b]
cuts, s = [], None
for i, q in enumerate(list(db < -45) + [False]):
    if q and s is None: s = i
    if not q and s is not None:
        t0, t1 = s / 100, i / 100
        keep = a.beat if any(abs(t0 - b) < 0.3 or abs(t1 - b) < 0.3 for b in beats) else a.keep
        if t1 - t0 >= 0.4 and t1 - t0 > keep + 0.05:
            mid = (t0 + t1) / 2; half = (t1 - t0 - keep) / 2
            cuts.append([round(mid - half, 4), round(mid + half, 4)])
        s = None
fade = int(sr * 0.01); ramp = np.linspace(1, 0, fade)[:, None]
parts, prev = [], 0
for c0, c1 in cuts:
    i0, i1 = int(c0 * sr), int(c1 * sr)
    seg = x[prev:i0].copy(); seg[-fade:] *= ramp
    parts.append(seg); prev = i1
    nxt = x[prev:prev + fade]; x[prev:prev + fade] = nxt * ramp[::-1]
parts.append(x[prev:])
y = np.concatenate(parts)
with wave.open(vp, 'wb') as o:
    o.setnchannels(ch); o.setsampwidth(sw); o.setframerate(sr); o.writeframes(np.clip(y, -32768, 32767).astype(np.int16).tobytes())
def remap(t):
    r = 0.0
    for c0, c1 in cuts:
        if t >= c1: r += c1 - c0
        elif t > c0: return round(c0 - r, 3)
    return round(t - r, 3)
words = json.load(open(wo))
out = [{'w': d['w'], 's': remap(d['s']), 'e': remap(d['e'])} for d in words]
for d in out:
    if d['e'] - d['s'] < 0.15: d['e'] = round(d['s'] + 0.15, 3)
json.dump(out, open(wp, 'w'), indent=0)
json.dump(cuts, open(os.path.join(a.dir, 'pause_cuts.json'), 'w'))
print(json.dumps({'cuts': len(cuts), 'removed_s': round(sum(c1 - c0 for c0, c1 in cuts), 2), 'orig_s': round(len(x) / sr, 2), 'new_s': round(len(y) / sr, 2)}))
