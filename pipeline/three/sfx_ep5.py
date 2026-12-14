"""Sound for the full Day-5 episode (Harrison Okene, 60 hours in an air pocket), made in code (free, no samples).
Writes fx.wav and voice.wav stems; mix.sh sets loudness so effects sit >=10 LU under the voice.
usage: python3 sfx_ep4.py voice.wav words.json out_dir"""
import json, sys, wave, os
import numpy as np
from scipy.signal import lfilter

SR = 48000
DUR, O = 95.7, 0.3
rng = np.random.default_rng(15)
N = int(DUR * SR)
t = np.arange(N) / SR
V = lambda x: x + O  # voice time -> scene time
# shot list (voice times) read from ep4.js: (start, end, set, light)
import re
_src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'src', 'ep5.js')).read()
SETS = [(float(a), float(b), s, l) for a, b, s, l in re.findall(r"shot\((-?[\d.]+), ([\d.]+), '(\w+)', '(\w+)'", _src)]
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

# ---- beds ----
waves = lp(noise, 0.996) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.11 * t) ** 2) * 0.9 + (noise - lp(noise, 0.8)) * 0.012
wind = lp(noise, 0.9985) * (0.8 + 0.4 * np.sin(2 * np.pi * 0.17 * t))
rain = (noise - lp(noise, 0.7)) * 0.05 + lp(noise, 0.995) * 0.3
gulls = np.zeros(N)
for s in np.arange(0.5, DUR, 2.3):
    n = int(0.35 * SR); ct = np.arange(n) / SR; f0 = rng.uniform(1300, 1900)
    place(gulls, np.sin(2 * np.pi * (f0 - 500 * ct / 0.35) * ct) * np.sin(np.linspace(0, np.pi, n)) * 0.01, s + rng.uniform(0, 1.5))
engine = (np.sin(2 * np.pi * 42 * t) + 0.5 * np.sin(2 * np.pi * 84 * t)) * 0.025 + lp(noise, 0.998) * 0.2
room = lp(noise, 0.997) * 0.5 + engine * 0.5
# underwater: deep rumble + muffled churn, slow swell
under = lp(noise, 0.9993) * 2.2 * (0.7 + 0.3 * np.sin(2 * np.pi * 0.07 * t)) + lp(noise, 0.99) * 0.05
# air pocket: close, damp room tone + water lapping on metal + slow drips
lap = lp(noise, 0.97) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.35 * t)) ** 3 * 0.5
pocket = lp(noise, 0.998) * 0.5 + lap
drips = np.zeros(N)
for s in np.arange(0, DUR, 1.1):
    n = int(0.08 * SR); ct = np.arange(n) / SR; f0 = rng.uniform(900, 1500)
    place(drips, np.sin(2 * np.pi * (f0 + 1800 * ct / 0.08) * ct) * np.exp(-ct * 60) * 0.06, s + rng.uniform(0, 0.8))
pocket = pocket + drips
ship = lp(noise, 0.996) * 0.35 + engine * 0.7 + gulls
hiss = (noise - lp(noise, 0.5)) * 0.015 + lp(noise, 0.998) * 0.3
def bed(st, light):
    if st == 'sea':
        b = waves + wind * 0.5
        if light == 'night': b = b + rain + wind * 0.5
        return b
    if st == 'bath': return room if light == 'bath' else under * 0.6 + lap
    if st == 'pocket': return pocket * (0.7 if light == 'pocketDark' else 1.0)
    if st == 'bed': return under * (1.2 if light == 'deepNight' else 1.0)
    if st == 'deck': return ship + waves * 0.4
    if st == 'chin': return hiss
    return 0 * t
for s, e, st, light in SETS:
    fx += bed(st, light) * gate(V(s), V(e), 0.05)

# ---- bubbles: random blips; used under water and for divers ----
def bubbles(a, b, rate, gain, seed):
    r = np.random.default_rng(seed); out = np.zeros(N)
    for s in np.arange(V(a), V(b), 1 / rate):
        n = int(0.05 * SR); ct = np.arange(n) / SR; f0 = r.uniform(500, 1400)
        place(out, np.sin(2 * np.pi * (f0 + 2500 * ct) * ct) * np.exp(-ct * 70) * r.uniform(0.3, 1) * gain, s + r.uniform(0, 1 / rate))
    return out
for s, e, st, light in SETS:
    if st == 'bed': fx += bubbles(s, e, 6, 0.05, int(s * 10))
# diver regulator breathing (in: hiss, out: bubble burst) on diver shots
def breath(a, b, gain=1.0):
    for s in np.arange(V(a), V(b), 2.6):
        n = int(0.9 * SR); env = np.sin(np.linspace(0, np.pi, n)) ** 2
        place(fx, (rng.standard_normal(n) - lp(rng.standard_normal(n), 0.6)) * env * 0.04 * gain, s)
    fx[:] += bubbles(a + 1.0, b, 14, 0.07 * gain, int(a * 7))
for a, b in [(56.4, 57.75), (60.0, 68.2), (68.2, 72.7), (74.7, 77.9), (86.0, 88.2)]:
    breath(a, b, 0.8)

# ---- storm: thunder rolls in the night sea shots ----
def thunder(dur, gain, seed):
    r = np.random.default_rng(seed); n = int(dur * SR); bt = np.arange(n) / SR
    x = lp(r.standard_normal(n), 0.997) * 6 + lp(r.standard_normal(n), 0.99) * 1.5
    return x * (0.6 + 0.4 * np.abs(np.sin(2 * np.pi * 1.3 * bt))) * np.exp(-bt * 1.1) * np.clip(bt / 0.08, 0, 1) * gain
place(fx, thunder(3.0, 0.3, 5), V(12.4))
place(fx, thunder(3.0, 0.35, 6), V(14.6))

# ---- the capsize: metal groan, crash, the room rolls, water rushes in ----
def groan(dur, f0, gain, seed):
    r = np.random.default_rng(seed); n = int(dur * SR); bt = np.arange(n) / SR
    f = f0 * (1 + 0.15 * np.sin(2 * np.pi * 0.7 * bt) + 0.05 * lp(r.standard_normal(n), 0.999) * 20)
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = (np.sin(ph) + 0.5 * np.sin(2.01 * ph) + 0.3 * np.sin(3.03 * ph)) * (0.5 + 0.5 * lp(np.abs(r.standard_normal(n)), 0.995) * 3)
    return x * np.sin(np.linspace(0, np.pi, n)) * gain
place(fx, groan(2.2, 55, 0.25, 1), V(17.3))
place(fx, add(thump(0.6, 45, 0.9), lp(rng.standard_normal(int(0.8 * SR)), 0.9) * np.exp(-np.linspace(0, 6, int(0.8 * SR))) * 0.8), V(18.15))
place(fx, groan(2.5, 40, 0.35, 2), V(18.3))
place(fx, whoosh(1.0, 0.45), V(18.9))
place(fx, add(thump(0.7, 38, 0.8), lp(rng.standard_normal(int(1.2 * SR)), 0.95) * np.exp(-np.linspace(0, 5, int(1.2 * SR))) * 0.9), V(19.7))
# water rushing in (the flooding bathroom) and the sink down
rush = lp(noise, 0.9) * 0.5 + lp(noise, 0.99) * 0.8
fx += rush * gate(V(24.4), V(29.9), 0.3) * np.clip(1.2 - (t - V(24.4)) / 6, 0.3, 1.2)
place(fx, groan(3.0, 32, 0.3, 3), V(21.0))
place(fx, thump(0.9, 30, 0.7), V(23.6))  # the hull settles on the seabed
# ---- the light in the water: a soft rising shimmer ----
n = int(2.4 * SR); ct = np.arange(n) / SR
place(fx, (np.sin(2 * np.pi * 880 * ct) + np.sin(2 * np.pi * 1320 * ct) * 0.6) * np.clip(ct / 1.6, 0, 1) * np.exp(-np.clip(ct - 1.8, 0, 9) * 6) * 0.025, V(54.2))
# ---- splash: the diver steps off the deck ----
place(fx, add(lp(rng.standard_normal(int(0.9 * SR)), 0.8) * np.exp(-np.linspace(0, 7, int(0.9 * SR))) * 0.6, thump(0.3, 80, 0.3)), V(59.4))
# ---- the hand grab: a sharp hit + bubbles burst ----
place(fx, add(thump(0.4, 60, 0.9), click(700, 0.08, 0.3)), V(66.4))
place(fx, bubbles(66.4, 67.4, 30, 0.12, 9), 0)
# ---- surfacing: a bubbly rise and break ----
place(fx, whoosh(1.6, 0.3, rev=True), V(76.4))
# ---- chamber: door clunk + pressure hiss ----
place(fx, add(thump(0.35, 70, 0.6), click(500, 0.1, 0.2)), V(80.1))
# ---- whoosh on every cut (soft), card pops ----
for s, e, st, light in SETS[1:]:
    if s < 92: place(fx, whoosh(0.26, 0.16), V(s) - 0.16)
for c in CARDS:
    place(fx, add(click(1800, 0.05, 0.1), thump(0.15, 120, 0.13)), V(c))
# ending: the pocket again for the loop
place(fx, whoosh(1.7, 0.22, rev=True), DUR - 1.7)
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
