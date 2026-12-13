"""Sound for the full Day-1 episode, made in code (free, no samples).
Writes two stems so the effects can be set well UNDER the voice (brain/mistakes.md rule 25):
  fx.wav    - room tones, whooshes, steps, page flips, stamp, plane, flash, blasts, ringing, train
  voice.wav - the narration placed at the scene offset
Effects are ducked under every word here; mix.sh sets the loudness (voice -15 LUFS, effects about -28 LUFS).
usage: python3 sfx_ep1.py voice.wav words.json out_dir"""
import json, sys, wave, os
import numpy as np
from scipy.signal import lfilter

SR = 48000
DUR, O = 93.2, 0.3
rng = np.random.default_rng(11)
N = int(DUR * SR)
t = np.arange(N) / SR
V = lambda x: x + O  # voice time -> scene time

# shot starts (voice times) = cuts
CUTS = [1.28, 2.76, 4.3, 6.4, 8.0, 10.0, 12.28, 14.72, 16.62, 18.3, 19.32, 20.58, 22.44, 24.54, 25.94, 28.62, 30.32, 31.58,
        32.66, 33.74, 34.72, 36.06, 38.02, 38.9, 40.92, 42.76, 45.14, 46.88, 48.04, 49.36, 51.46, 53.98, 55.02, 57.24, 58.24,
        59.66, 61.14, 62.04, 64.22, 66.28, 67.44, 69.18, 70.6, 72.78, 75.48, 77.1, 79.32, 81.92, 84.96, 87.16, 89.18, 90.54]
CARDS = [0.15, 8.0, 16.62, 18.3, 32.66, 40.95, 55.84, 57.24, 61.14, 66.28, 70.6, 75.6, 77.82, 79.32, 81.92, 84.96, 87.16]
SETS = [(-1, 1.28, 'street'), (1.28, 2.76, 'map'), (2.76, 4.3, 'desk'), (4.3, 6.4, 'street'), (6.4, 8.0, 'desk'), (8.0, 10.0, 'street'),
        (10.0, 14.72, 'office'), (14.72, 16.62, 'map'), (16.62, 18.3, 'office'), (18.3, 19.32, 'desk'), (19.32, 20.58, 'office'),
        (20.58, 25.94, 'street'), (25.94, 28.62, 'desk'), (28.62, 30.32, 'office'), (30.32, 42.76, 'street'), (42.76, 49.36, 'dust'),
        (49.36, 51.46, 'shelter'), (51.46, 55.02, 'train'), (55.02, 57.24, 'map'), (57.24, 58.24, 'desk'), (58.24, 62.04, 'office'),
        (62.04, 64.22, 'memory'), (64.22, 69.18, 'office'), (69.18, 70.6, 'after'), (70.6, 72.78, 'map'), (72.78, 75.48, 'after'),
        (75.48, 79.32, 'home'), (79.32, 81.92, 'desk'), (81.92, 84.96, 'home'), (84.96, 87.16, 'street'), (87.16, 89.18, 'dust'),
        (89.18, 90.54, 'home'), (90.54, 99, 'street')]


def read_wav(p):
    with wave.open(p) as w:
        sr, ch, n = w.getframerate(), w.getnchannels(), w.getnframes()
        a = np.frombuffer(w.readframes(n), dtype=np.int16).astype(np.float32) / 32768
    a = a.reshape(-1, ch).mean(1)
    if sr != SR:
        x = np.arange(int(len(a) * SR / sr)) * sr / SR
        a = np.interp(x, np.arange(len(a)), a)
    return a


def lp(x, a):  # one-pole low-pass; a closer to 1 = darker
    return lfilter([1 - a], [1, -a], x)


def place(buf, clip, at, gain=1.0):
    i0 = int(at * SR)
    if i0 < 0: clip = clip[-i0:]; i0 = 0
    if i0 >= N: return
    clip = clip[: N - i0]
    buf[i0:i0 + len(clip)] += clip * gain


def gate(a, b, fade=0.08):  # 0..1 window in scene time
    return np.clip((t - a) / fade, 0, 1) * np.clip((b - t) / fade, 0, 1)


def whoosh(dur, gain=1.0, rev=False):
    n = int(dur * SR); x = rng.standard_normal(n)
    a = np.linspace(0.985, 0.6, n)
    y = np.empty(n); s = 0.0
    for i in range(n):
        s = s * a[i] + x[i] * (1 - a[i]); y[i] = s
    y = y * np.sin(np.linspace(0, np.pi, n)) ** 2
    y = y / (np.abs(y).max() + 1e-9) * gain
    return y[::-1] if rev else y


def thump(dur=0.35, f0=70, gain=1.0):
    bt = np.arange(int(dur * SR)) / SR
    return np.sin(2 * np.pi * f0 * bt * (1 - bt / dur * 0.4)) * np.exp(-bt * 14) * gain


def click(f=2400, dur=0.03, gain=1.0):
    n = int(dur * SR)
    return np.sin(2 * np.pi * f * np.arange(n) / SR) * np.exp(-np.linspace(0, 9, n)) * gain


def add(*cs):
    n = max(len(c) for c in cs); o = np.zeros(n)
    for c in cs: o[:len(c)] += c
    return o


fx = np.zeros(N)
noise = rng.standard_normal(N)

# ---- beds per set (quiet) ----
bed = {k: np.zeros(N) for k in ['street', 'office', 'map', 'desk', 'shelter', 'train', 'home', 'dust', 'after', 'memory']}
cic = noise - lp(noise, 0.6)
bed['street'] = cic * (0.55 + 0.45 * np.sin(2 * np.pi * 52 * t) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.35 * t))) * 0.035 + lp(noise, 0.995) * 0.5
room = lp(noise, 0.997) * 0.6
bed['office'] = room
bed['desk'] = room * 0.7
bed['map'] = room * 0.5
bed['home'] = room * 0.6 + np.sin(2 * np.pi * 1760 * t) * np.exp(-((t % 4.1) * 3)) * 0.01
cr = (noise - lp(noise, 0.3)) * (np.sin(2 * np.pi * 4.5 * t) > 0.6) * 0.02
bed['shelter'] = cr + lp(noise, 0.998) * 0.5
rumble = lp(noise, 0.9985) * 1.1
bed['dust'] = rumble + lp(noise, 0.98) * 0.05
bed['after'] = rumble * 0.9 + lp(noise, 0.97) * 0.04
bed['memory'] = lp(noise, 0.999) * 0.9
clack = np.zeros(N)
for k in np.arange(V(51.46), V(55.02), 0.42):
    place(clack, add(thump(0.12, 160, 0.5), lp(rng.standard_normal(int(0.12 * SR)), 0.7) * np.exp(-np.linspace(0, 12, int(0.12 * SR))) * 0.25), k)
    place(clack, thump(0.12, 150, 0.4), k + 0.11)
bed['train'] = lp(noise, 0.996) * 1.0 + clack
for s, e, name in SETS:
    fx += bed[name] * gate(V(s), V(e), 0.05)

# ---- whoosh on every cut (soft), card pops ----
for c in CUTS:
    place(fx, whoosh(0.26, 0.22), V(c) - 0.16)
for c in CARDS:
    place(fx, add(click(1800, 0.05, 0.12), thump(0.15, 120, 0.15)), V(c))

# ---- footsteps on the street while he walks ----
step = lp(rng.standard_normal(int(0.12 * SR)), 0.85) * np.exp(-np.linspace(0, 7, int(0.12 * SR)))
for a, b in [(4.3, 6.1), (20.58, 24.0), (30.7, 34.2), (58.24, 59.66)]:
    for s in np.arange(V(a), V(b), 0.55): place(fx, step, s, 0.35)

# ---- calendar page flips ----
flip = (rng.standard_normal(int(0.16 * SR)) - lp(rng.standard_normal(int(0.16 * SR)), 0.5)) * np.sin(np.linspace(0, np.pi, int(0.16 * SR))) * 0.12
for s in [2.95, 3.35, 3.75, 57.3]: place(fx, flip, V(s))

# ---- hanko: ink pad dab + the stamp ----
place(fx, thump(0.2, 140, 0.25), V(25.94 + 0.26 * 2.68))
place(fx, add(thump(0.25, 110, 0.45), click(900, 0.04, 0.15)), V(25.94 + 0.62 * 2.68))
place(fx, add(thump(0.25, 100, 0.45), click(900, 0.04, 0.15)), V(79.32 + 0.47 * 2.6))

# ---- the clocks: ticks ----
tick = click(2600, 0.03, 0.12)
for s in np.arange(V(32.66), V(33.74), 0.5): place(fx, tick, s)
for s in np.arange(V(66.28), V(67.44), 0.5): place(fx, tick, s)

# ---- map: two small booms for "two bombs", line draws, pin pops ----
place(fx, thump(0.5, 55, 0.35), V(1.45)); place(fx, thump(0.5, 50, 0.35), V(1.9))
place(fx, whoosh(1.4, 0.12), V(14.9)); place(fx, click(1500, 0.06, 0.12), V(16.4))
place(fx, whoosh(0.8, 0.12), V(55.1)); place(fx, click(1500, 0.06, 0.15), V(55.95))
place(fx, thump(0.6, 50, 0.3), V(70.6))

# ---- the plane: low drone from "he hears a plane" ----
drone = np.sin(2 * np.pi * 61 * t) + 0.6 * np.sin(2 * np.pi * 122.7 * t) + 0.3 * np.sin(2 * np.pi * 183 * t + np.sin(2 * np.pi * 3 * t))
fx += drone * gate(V(33.9), V(38.3), 1.0) * 0.03

# ---- Hiroshima flash + blast ----
place(fx, whoosh(0.5, 0.5, rev=True), V(38.34) - 0.5)
place(fx, rng.standard_normal(int(0.4 * SR)) * np.exp(-np.linspace(0, 10, int(0.4 * SR))) * 0.25, V(38.34))
bt = np.arange(int(4.0 * SR)) / SR
boom = (np.sin(2 * np.pi * (45 - 15 * bt / 4) * bt) + 0.5 * lp(rng.standard_normal(len(bt)), 0.97) * 4) * np.exp(-bt * 1.1)
place(fx, boom, V(38.4), 0.4)
fx += np.sin(2 * np.pi * 3150 * t) * gate(V(39.6), V(41.6), 0.6) * 0.012
place(fx, whoosh(0.7, 0.45, rev=True), V(43.35) - 0.7)
place(fx, boom, V(43.4), 0.45)
fx += np.sin(2 * np.pi * 3400 * t) * gate(V(46.88), V(48.1), 0.25) * 0.012  # ears ringing

# ---- Nagasaki: window white, hit, boom ----
place(fx, whoosh(0.6, 0.45, rev=True), V(67.95) - 0.6)
place(fx, rng.standard_normal(int(0.4 * SR)) * np.exp(-np.linspace(0, 10, int(0.4 * SR))) * 0.25, V(68.55))
place(fx, boom, V(68.6), 0.45)
fx += np.sin(2 * np.pi * 3150 * t) * gate(V(69.2), V(70.6), 0.5) * 0.01

# ---- the end: rising air into his eye (the loop back to frame 0) ----
place(fx, whoosh(1.7, 0.4, rev=True), DUR - 1.7)

# ---- duck the effects under every word ----
words = json.load(open(sys.argv[2]))
duck = np.ones(N)
for w in words:
    a, b = int((w['s'] + O - 0.06) * SR), int((w['e'] + O + 0.12) * SR)
    duck[max(a, 0):b] = 0.35
duck = lp(duck, 0.9993)
fx *= duck

voice = read_wav(sys.argv[1])
v = np.zeros(N); place(v, voice, O)

os.makedirs(sys.argv[3], exist_ok=True)
for name, x in [('fx', fx), ('voice', v)]:
    x = x / (np.abs(x).max() + 1e-9) * 0.9
    with wave.open(os.path.join(sys.argv[3], name + '.wav'), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype(np.int16).tobytes())
print('ok', DUR)
