"""Sound for the full Day-7 episode (Ann Hodges, hit by a meteorite on her couch, 1954), made in code (free, no samples).
Writes fx.wav and voice.wav stems; mix.sh sets loudness so effects sit >=10 LU under the voice.
usage: python3 sfx_ep7.py voice.wav words.json out_dir"""
import json, sys, wave, os
import numpy as np
from scipy.signal import lfilter

SR = 48000
DUR, O = 77.6, 0.3
rng = np.random.default_rng(17)
N = int(DUR * SR)
t = np.arange(N) / SR
V = lambda x: x + O  # voice time -> scene time
# shot list (voice times) read from ep4.js: (start, end, set, light)
import re
_src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'src', 'ep7.js')).read()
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
birds = np.zeros(N)
for s in np.arange(0, DUR, 1.3):
    n = int(0.14 * SR); ct = np.arange(n) / SR; f0 = rng.uniform(2800, 3800)
    place(birds, np.sin(2 * np.pi * (f0 + 700 * np.sin(2 * np.pi * 22 * ct)) * ct) * np.sin(np.linspace(0, np.pi, n)) * 0.007, s + rng.uniform(0, 1.0))
breeze = lp(noise, 0.9985) * 0.45
town = breeze + birds
murmur = np.zeros(N)  # crowd: many soft band-passed babble blips
for s in np.arange(0, DUR, 0.09):
    n = int(rng.uniform(0.15, 0.35) * SR); x = rng.standard_normal(n); x = lp(x, 0.8) - lp(x, 0.97)
    place(murmur, x * np.sin(np.linspace(0, np.pi, n)) * rng.uniform(0.2, 0.6) * 0.25, s)
high = lp(noise, 0.97) * 0.4 + lp(noise, 0.995) * 0.9
tick = np.zeros(N)
for s in np.arange(0, DUR, 1.0): place(tick, click(3200, 0.012, 0.03), s)
# the console radio: a soft warm pad (two chords, no melody) under room tone
pad = sum(np.sin(2 * np.pi * f * t) for f in (196, 247, 294)) * (0.5 + 0.5 * (np.sin(2 * np.pi * t / 8) > 0)) + sum(np.sin(2 * np.pi * f * t) for f in (220, 262, 330)) * (0.5 - 0.5 * (np.sin(2 * np.pi * t / 8) > 0))
room = lp(noise, 0.998) * 0.25 + tick + pad * 0.004
ring = np.sin(2 * np.pi * 3100 * t) * 0.004  # ears ringing after the hit
office = lp(noise, 0.998) * 0.25 + tick
museum = lp(noise, 0.999) * 0.35 + lp(noise, 0.99) * 0.01
crick = (noise - lp(noise, 0.4)) * 0.02 * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 14 * t))) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.6 * t))
farm = breeze * 1.2 + birds * 0.7 + crick
def bed(st, light):
    if st == 'town': return high if light == 'high' else town
    if st == 'room': return room + (ring if light == 'roomHit' else 0)
    if st == 'law': return office
    if st == 'museum': return museum
    if st == 'farm': return farm
    return 0 * t
for s, e, st, light in SETS:
    fx += bed(st, light) * gate(V(s), V(e), 0.05)
fx += murmur * gate(V(39.08), V(56.44), 0.4) * 1.0

# ---- the meteor: roaring rush (hook, the sky streak, the loop) ----
def roar(a, b, gain):
    n = int((b - a) * SR); ct = np.arange(n) / SR
    x = lp(rng.standard_normal(n), 0.96) * 0.6 + lp(rng.standard_normal(n), 0.995) * 1.2 + (rng.standard_normal(n) - lp(rng.standard_normal(n), 0.5)) * 0.02
    env = np.clip(ct / 0.3, 0, 1) * np.clip((b - a - ct) / 0.2, 0, 1) * (0.6 + 0.4 * ct / (b - a))
    place(fx, x * env * gain, V(a))
roar(-0.3, 1.08, 0.5); roar(17.5, 20.28, 0.3); roar(74.6, 77.3, 0.45)
# ---- the roof crash (hook) ----
place(fx, add(thump(0.6, 50, 0.9), lp(rng.standard_normal(int(0.9 * SR)), 0.85) * np.exp(-np.linspace(0, 7, int(0.9 * SR))) * 0.7), V(2.12))
# ---- BANG through the ceiling, plaster patter, the radio, the hip ----
place(fx, add(thump(0.8, 42, 1.0), lp(rng.standard_normal(int(1.2 * SR)), 0.8) * np.exp(-np.linspace(0, 6, int(1.2 * SR))) * 0.9), V(20.88))
for i in range(24):
    place(fx, click(rng.uniform(600, 1600), 0.03, rng.uniform(0.05, 0.2)), V(20.95 + rng.uniform(0, 1.4)))
place(fx, add(thump(0.35, 85, 0.8), click(420, 0.12, 0.5), click(260, 0.2, 0.3)), V(24.62))  # wooden radio cabinet
place(fx, add(thump(0.4, 60, 0.9), lp(rng.standard_normal(int(0.25 * SR)), 0.7) * np.exp(-np.linspace(0, 8, int(0.25 * SR))) * 0.4), V(26.95))  # the hip (soft, quilt)
place(fx, whoosh(1.4, 0.2, rev=True), V(28.0))  # dust settling
place(fx, add(thump(0.3, 70, 0.5), click(500, 0.08, 0.2)), V(31.3))  # rock on the floor
# ---- camera flash pops (reporters) ----
for s in (42.75, 43.05):
    place(fx, add(click(5200, 0.02, 0.35), (rng.standard_normal(int(0.15 * SR)) - lp(rng.standard_normal(int(0.15 * SR)), 0.6)) * np.exp(-np.linspace(0, 6, int(0.15 * SR))) * 0.12), V(s))
# ---- the Air Force truck door + footsteps on the path ----
place(fx, add(thump(0.25, 90, 0.5), click(300, 0.1, 0.25)), V(43.6))
for s in np.arange(44.8, 46.6, 0.42): place(fx, click(900, 0.04, 0.12), V(s))
# ---- "It's real" / "A meteorite": small magic sting ----
n = int(1.8 * SR); ct = np.arange(n) / SR
place(fx, (np.sin(2 * np.pi * 660 * ct) + 0.6 * np.sin(2 * np.pi * 990 * ct) + 0.4 * np.sin(2 * np.pi * 1320 * ct)) * np.clip(ct / 0.05, 0, 1) * np.exp(-ct * 1.8) * 0.03, V(47.7))
# ---- the lawsuit paper slap + counting the notes ----
place(fx, add(thump(0.15, 140, 0.5), (rng.standard_normal(int(0.1 * SR)) - lp(rng.standard_normal(int(0.1 * SR)), 0.5)) * np.exp(-np.linspace(0, 9, int(0.1 * SR))) * 0.3), V(56.85))
for s in np.arange(58.4, 60.5, 0.24):
    n = int(0.06 * SR); place(fx, (rng.standard_normal(n) - lp(rng.standard_normal(n), 0.4)) * np.exp(-np.linspace(0, 7, n)) * 0.1, V(s))
# ---- museum footsteps (echoey) ----
for s in np.arange(65.9, 67.6, 0.5):
    c = click(1100, 0.05, 0.1); place(fx, c, V(s)); place(fx, c * 0.3, V(s) + 0.12)
# ---- the new car: two-tone horn toot ----
n = int(0.45 * SR); ct = np.arange(n) / SR
horn = (np.sign(np.sin(2 * np.pi * 350 * ct)) + np.sign(np.sin(2 * np.pi * 440 * ct))) * np.clip(ct / 0.02, 0, 1) * np.clip((0.45 - ct) / 0.04, 0, 1)
horn = lp(horn, 0.6) * 0.05
place(fx, horn, V(71.3)); place(fx, horn, V(71.85))
# ---- whoosh on every cut (soft), card pops ----
for s, e, st, light in SETS[1:]:
    if s < 74: place(fx, whoosh(0.26, 0.16), V(s) - 0.16)
for c in CARDS:
    place(fx, add(click(1800, 0.05, 0.1), thump(0.15, 120, 0.13)), V(c))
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
