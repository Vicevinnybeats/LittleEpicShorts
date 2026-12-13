"""Sound for the full Day-3 episode (Violet Jessop), made in code (free, no samples).
Writes fx.wav and voice.wav stems; mix.sh sets loudness so effects sit >=10 LU under the voice.
usage: python3 sfx_ep3.py voice.wav words.json out_dir"""
import json, sys, wave, os
import numpy as np
from scipy.signal import lfilter

SR = 48000
DUR, O = 84.6, 0.3
rng = np.random.default_rng(13)
N = int(DUR * SR)
t = np.arange(N) / SR
V = lambda x: x + O  # voice time -> scene time
HAWKE, BERG, MINE, KNOCK = 20.85, 35.3, 58.0, 67.3
# shot list (voice times) read from ep3.js: bed = sea light preset, or the set name
import re
_src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'src', 'ep3.js')).read()
SETS = [(float(a), float(b), (l if s == 'sea' else s)) for a, b, s, l in re.findall(r"shot\((-?[\d.]+), ([\d.]+), '(\w+)', '(\w+)'", _src)]
CARDS = [float(a) for a in re.findall(r"\[([\d.]+), [\d.]+, '[^']+'\]", _src[_src.index('const CARDS'):_src.index('const LOWER')])]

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

# ---- beds (quiet): sea swell, wind, ship interior, quay, ward, pampas, desk, under water ----
swell = lp(noise, 0.9992) * (0.9 + 0.5 * np.sin(2 * np.pi * 0.11 * t) + 0.3 * np.sin(2 * np.pi * 0.27 * t + 2))
wash = (noise - lp(noise, 0.6)) * 0.02 * (0.5 + 0.5 * np.sin(2 * np.pi * 0.16 * t)) ** 2
wind = lp(noise, 0.9985) * (0.8 + 0.4 * np.sin(2 * np.pi * 0.13 * t))
room = lp(noise, 0.997) * 0.6
engine = (np.sin(2 * np.pi * 42 * t) + 0.4 * np.sin(2 * np.pi * 84 * t)) * 0.02 + lp(noise, 0.998) * 0.2
creak = np.zeros(N)
for s in np.arange(1, DUR, 3.7):
    n = int(0.5 * SR); ct = np.arange(n) / SR
    c = np.sin(2 * np.pi * (180 + 60 * np.sin(ct * 9)) * ct) * np.sin(np.linspace(0, np.pi, n)) * 0.01
    place(creak, c, s + rng.uniform(0, 1))
gullc = np.zeros(N)
for s in np.arange(0.5, DUR, 2.3):
    n = int(0.35 * SR); ct = np.arange(n) / SR
    place(gullc, np.sin(2 * np.pi * (1500 - 900 * ct) * ct) * np.exp(-ct * 6) * 0.01, s + rng.uniform(0, 1.2))
crowd = lp(noise, 0.95) * 0.5 * (0.7 + 0.3 * np.sin(2 * np.pi * 0.5 * t))
under = lp(noise, 0.9996) * 2.0
bed = {
    'day': swell + wash + gullc, 'aegean': swell + wash + gullc * 0.7, 'quay': room * 0.5 + crowd + gullc + wash * 0.5,
    'night': swell * 0.8 + wash * 0.6, 'nightBoat': swell * 0.9 + wash * 0.8 + creak, 'dawn': swell * 0.8 + wash * 0.6 + gullc * 0.4,
    'deck': wind * 0.8 + swell * 0.4 + creak, 'corr': room + engine + creak * 0.6, 'dock': room * 0.5 + crowd + gullc,
    'ward': room * 0.7 + engine * 0.5, 'pampas': wind * 0.7 + gullc * 0.0 + (noise - lp(noise, 0.5)) * 0.004,
    'desk': room * 0.5, 'under': under, 'inside': room + engine,
}
for s, e, name in SETS:
    fx += bed.get(name, room) * gate(V(s), V(e), 0.05)

# ---- whoosh on every cut (soft), card pops ----
for s, e, name in SETS[1:]:
    place(fx, whoosh(0.26, 0.2), V(s) - 0.16)
for c in CARDS:
    place(fx, add(click(1800, 0.05, 0.1), thump(0.15, 120, 0.13)), V(c))

# ---- footsteps (corridor, quay, decks), tray clink ----
step = lp(rng.standard_normal(int(0.12 * SR)), 0.85) * np.exp(-np.linspace(0, 7, int(0.12 * SR)))
for a, b, g in [(10.4, 14.0, 0.25), (28.9, 32.0, 0.25), (36.5, 38.4, 0.2), (45.5, 49.2, 0.3), (50.9, 53.7, 0.25), (53.9, 55.4, 0.2), (74.5, 76.2, 0.25)]:
    for s in np.arange(V(a), V(b), 0.48): place(fx, step, s + rng.uniform(0, 0.04), g)
for s in [11.2, 12.6]: place(fx, click(3200, 0.05, 0.06), V(s))

# ---- ship horns (deep, far) ----
def horn(dur=1.6, f=72, gain=0.25):
    n = int(dur * SR); ht = np.arange(n) / SR
    env = np.clip(ht / 0.15, 0, 1) * np.clip((dur - ht) / 0.3, 0, 1)
    return (np.sin(2 * np.pi * f * ht) + 0.5 * np.sin(2 * np.pi * f * 2 * ht) + 0.25 * np.sin(2 * np.pi * f * 3 * ht)) * env * gain
place(fx, horn(), V(14.3)); place(fx, horn(1.2), V(32.3)); place(fx, horn(1.0, 96, 0.15), V(43.8))

# ---- collision with HMS Hawke: crunch + metal groan + splash ----
place(fx, whoosh(0.5, 0.3, rev=True), V(HAWKE) - 0.5)
bt = np.arange(int(2.5 * SR)) / SR
crunch = (lp(rng.standard_normal(len(bt)), 0.9) * 3 + np.sin(2 * np.pi * (55 - 10 * bt) * bt)) * np.exp(-bt * 1.8)
place(fx, crunch, V(HAWKE), 0.4)
place(fx, np.sin(2 * np.pi * (140 + 40 * np.sin(bt * 3)) * bt) * np.exp(-bt * 1.2) * 0.06, V(HAWKE) + 0.2)
splash = lp(rng.standard_normal(int(1.4 * SR)), 0.5) * np.exp(-np.linspace(0, 4, int(1.4 * SR)))
place(fx, splash, V(HAWKE) + 0.05, 0.2)

# ---- iceberg scrape: long grinding + ice chunks ----
st = np.arange(int(1.8 * SR)) / SR
scrape = lp(rng.standard_normal(len(st)), 0.8) * (0.6 + 0.4 * np.sin(2 * np.pi * 23 * st)) * np.sin(np.linspace(0, np.pi, len(st)))
place(fx, scrape, V(BERG), 0.25)
for k in range(6): place(fx, add(click(1100 + 250 * k, 0.05, 0.1), thump(0.12, 150 + 30 * k, 0.12)), V(BERG) + 0.3 + k * 0.22)

# ---- baby: soft coo when handed over (tiny, not crying) ----
ct = np.arange(int(0.4 * SR)) / SR
coo = np.sin(2 * np.pi * (420 + 80 * np.sin(ct * 8)) * ct) * np.sin(np.linspace(0, np.pi, len(ct))) * 0.04
place(fx, coo, V(41.0))
# ---- the woman runs off: quick steps ----
for s in np.arange(V(46.3), V(49.0), 0.22): place(fx, step, s, 0.28)

# ---- the mine: rising tension -> boom + water column ----
place(fx, whoosh(0.8, 0.4, rev=True), V(MINE) - 0.8)
bt = np.arange(int(4.0 * SR)) / SR
boom = (np.sin(2 * np.pi * (42 - 14 * bt / 4) * bt) + 0.5 * lp(rng.standard_normal(len(bt)), 0.97) * 4) * np.exp(-bt * 1.1)
place(fx, boom, V(MINE), 0.5)
place(fx, splash, V(MINE) + 0.3, 0.3)
# ---- sinking: groans, then propeller churn (rhythmic whoosh) ----
place(fx, np.sin(2 * np.pi * (90 + 20 * np.sin(bt * 1.3)) * bt) * np.exp(-bt * 0.6) * 0.05, V(59.2))
churn = lp(noise, 0.97) * (0.5 + 0.5 * np.sin(2 * np.pi * 2.2 * t)) ** 2 * 1.5
for a, b in [(61.4, 65.75), (79.7, 80.85)]:
    fx += churn * gate(V(a), V(b), 0.3)
# ---- jump + splash, under water muffle, keel knock ----
place(fx, splash, V(65.2), 0.35)
for s in np.arange(V(65.8), V(68.6), 0.13): place(fx, click(600 + rng.uniform(0, 500), 0.03, 0.04), s)  # bubbles
place(fx, add(thump(0.5, 55, 0.6), click(300, 0.08, 0.2)), KNOCK + O)
place(fx, splash, V(68.6), 0.2)

# ---- desk: page flips; end: night swell rises, loops to frame 0 ----
flip = (rng.standard_normal(int(0.16 * SR)) - lp(rng.standard_normal(int(0.16 * SR)), 0.5)) * np.sin(np.linspace(0, np.pi, int(0.16 * SR))) * 0.12
for s in [4.3, 49.4, 72.0]: place(fx, flip, V(s))
place(fx, whoosh(1.7, 0.3, rev=True), DUR - 1.7)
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
