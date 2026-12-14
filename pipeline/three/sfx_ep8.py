"""Sound for the full Day-8 episode (Laura Buxton's balloon, 2001), made in code (free, no samples).
Writes fx.wav and voice.wav stems; mix.sh sets loudness so effects sit >=10 LU under the voice.
usage: python3 sfx_ep8.py voice.wav words.json out_dir"""
import json, sys, wave, os
import numpy as np
from scipy.signal import lfilter

SR = 48000
DUR, O = 82.1, 0.3
rng = np.random.default_rng(18)
N = int(DUR * SR)
t = np.arange(N) / SR
V = lambda x: x + O  # voice time -> scene time
# shot list (voice times) read from ep8.js: (start, end, set, light)
import re
_src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'src', 'ep8.js')).read()
SETS = [(float(a), DUR - O + 0.01 if b.startswith('DURATION') else float(b), s, l) for a, b, s, l in re.findall(r"shot\((-?[\d.]+), ([\d.]+|DURATION - O \+ 0\.01), '(\w+)', '(\w+)'", _src)]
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

def chirps(step, f_lo, f_hi, gain, seed_off=0.0):
    b = np.zeros(N)
    for s in np.arange(seed_off, DUR, step):
        n = int(0.14 * SR); ct = np.arange(n) / SR; f0 = rng.uniform(f_lo, f_hi)
        place(b, np.sin(2 * np.pi * (f0 + 700 * np.sin(2 * np.pi * 22 * ct)) * ct) * np.sin(np.linspace(0, np.pi, n)) * gain, s + rng.uniform(0, step * 0.8))
    return b

# ---- beds ----
breeze = lp(noise, 0.9985) * 0.45
birds = chirps(1.2, 2800, 3800, 0.007)
town = lp(noise, 0.9995) * 0.3  # far-off traffic rumble of the Potteries
garden = breeze + birds + town
air = lp(noise, 0.97) * 0.35 + lp(noise, 0.995) * 0.9  # wind up high
sheep = np.zeros(N)
for s in np.arange(2.0, DUR, 6.5):  # a distant bleat now and then
    n = int(0.55 * SR); ct = np.arange(n) / SR; f = 330 + 30 * np.sin(2 * np.pi * 7 * ct)
    place(sheep, lp(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)), 0.7) * np.sin(np.linspace(0, np.pi, n)) * (0.6 + 0.4 * np.sin(2 * np.pi * 6 * ct)) * 0.012, s + rng.uniform(0, 3))
crick = (noise - lp(noise, 0.4)) * 0.015 * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 14 * t))) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.6 * t))
wilts = breeze * 1.1 + chirps(1.5, 2400, 3400, 0.006, 0.4) + sheep + crick
tick = np.zeros(N)
for s in np.arange(0, DUR, 1.0): place(tick, click(3200, 0.012, 0.025), s)
room = lp(noise, 0.998) * 0.25 + tick  # the study with the map: room tone + a clock
pad = sum(np.sin(2 * np.pi * f * t) for f in (220, 277, 330, 440)) * 0.006  # warm A-major glow for golden hour
def bed(st, light):
    if st == 'garden': return garden + (pad if light == 'gold' else 0)
    if st == 'country': return air
    if st == 'wilts': return wilts + (pad if light == 'gold' else 0)
    if st == 'map': return room
    return 0 * t
for s, e, st, light in SETS:
    fx += bed(st, light) * gate(V(s), V(e), 0.05)

def squeak(f0=900, dur=0.18, gain=0.08):  # rubber squeak (balloon knot, map marker)
    n = int(dur * SR); ct = np.arange(n) / SR
    f = f0 * (1 + 0.25 * np.sin(2 * np.pi * 30 * ct))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.linspace(0, np.pi, n)) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 45 * ct))) * gain

def rustle(dur, gain):  # leaves / paper
    n = int(dur * SR); x = rng.standard_normal(n); x = x - lp(x, 0.6)
    return x * (0.4 + 0.6 * np.abs(np.sin(np.linspace(0, 9, n)))) * np.sin(np.linspace(0, np.pi, n)) * gain

# ---- hook: balloon drifting up, wind ----
place(fx, whoosh(2.6, 0.18), V(-0.3))
# ---- the pen writing the card (scratch bursts) ----
for s in np.arange(15.6, 20.6, 0.13):
    n = int(rng.uniform(0.05, 0.1) * SR); x = rng.standard_normal(n) - lp(rng.standard_normal(n), 0.3)
    place(fx, x * np.sin(np.linspace(0, np.pi, n)) * 0.025, V(s) + rng.uniform(0, 0.05))
# ---- tying the string: rubber squeaks ----
for s in (21.0, 21.35, 21.8): place(fx, squeak(rng.uniform(800, 1100)), V(s))
# ---- release: soft whoosh up + wind ----
place(fx, whoosh(1.2, 0.3), V(23.18))
fx += air * 0.35 * gate(V(24.14), V(33.42), 0.3)
# ---- map: pin taps + marker squeak along the route ----
place(fx, add(click(1500, 0.04, 0.2), thump(0.1, 180, 0.15)), V(28.6))
place(fx, squeak(1300, 1.2, 0.035), V(29.0))
place(fx, add(click(1500, 0.04, 0.2), thump(0.1, 180, 0.15)), V(31.0))
# ---- coming down, into the hedge: falling whistle, leafy rustle + soft pop ----
n = int(1.6 * SR); ct = np.arange(n) / SR
place(fx, np.sin(2 * np.pi * np.cumsum(1400 - 700 * ct / 1.6) / SR) * np.sin(np.linspace(0, np.pi, n)) * 0.02, V(33.5))
place(fx, rustle(0.7, 0.35), V(35.05))
place(fx, add(click(700, 0.05, 0.4), thump(0.12, 160, 0.3)), V(35.1))  # the pop
# ---- the farmer: boots on the lane, crumpling rubber ----
for s in np.arange(37.4, 38.6, 0.45): place(fx, add(click(500, 0.05, 0.12), thump(0.08, 120, 0.06)), V(s))
for s in (38.9, 39.2): place(fx, squeak(600, 0.25, 0.05), V(s))
# ---- the wheelie bin: lid creak open ----
n = int(0.6 * SR); ct = np.arange(n) / SR
creak = lp(np.sign(np.sin(2 * np.pi * np.cumsum(180 + 60 * ct) / SR)), 0.8) * np.sin(np.linspace(0, np.pi, n)) * 0.04
place(fx, creak, V(41.0))
place(fx, rustle(0.4, 0.2), V(43.0))  # unfolding the card
# ---- walking to the cottage, the gate, the front door ----
for s in np.arange(49.4, 51.3, 0.42): place(fx, add(click(700, 0.04, 0.1), thump(0.07, 110, 0.05)), V(s))
place(fx, creak * 0.7, V(49.6))  # garden gate
for s in (51.5, 51.75): place(fx, add(thump(0.12, 150, 0.35), click(900, 0.04, 0.15)), V(s))  # knock knock
place(fx, creak[::-1] * 1.1, V(51.9))  # door opens
# ---- "And her name...": small magic sting ----
n = int(1.8 * SR); ct = np.arange(n) / SR
place(fx, (np.sin(2 * np.pi * 660 * ct) + 0.6 * np.sin(2 * np.pi * 990 * ct) + 0.4 * np.sin(2 * np.pi * 1320 * ct)) * np.clip(ct / 0.05, 0, 1) * np.exp(-ct * 1.8) * 0.03, V(53.9))
# ---- the car in the lane: door shut ----
place(fx, add(thump(0.25, 90, 0.5), click(300, 0.1, 0.25)), V(57.0))
# ---- the pets: two little woofs, rabbit thump, guinea pig wheeks ----
def woof(gain=0.12):
    n = int(0.16 * SR); ct = np.arange(n) / SR
    return lp(np.sign(np.sin(2 * np.pi * np.cumsum(420 - 900 * ct) / SR)), 0.75) * np.exp(-ct * 14) * gain
place(fx, woof(), V(60.3)); place(fx, woof(0.1), V(60.8))
place(fx, thump(0.12, 90, 0.35), V(62.3)); place(fx, thump(0.12, 90, 0.3), V(62.9))
for s in (63.9, 64.15, 64.4, 65.0):
    n = int(0.12 * SR); ct = np.arange(n) / SR
    place(fx, np.sin(2 * np.pi * np.cumsum(1800 + 1600 * ct / 0.12) / SR) * np.sin(np.linspace(0, np.pi, n)) * 0.025, V(s))
# ---- the twist: bin lid SLAM (what nearly happened) ----
place(fx, add(thump(0.5, 55, 0.9), click(260, 0.15, 0.4), lp(rng.standard_normal(int(0.4 * SR)), 0.8) * np.exp(-np.linspace(0, 8, int(0.4 * SR))) * 0.4), V(70.2))
# ---- the end: balloon up again (loop) ----
place(fx, whoosh(2.4, 0.25), V(79.8))
# ---- whoosh on every cut (soft), card pops ----
for s, e, st, light in SETS[1:]:
    if s < 79: place(fx, whoosh(0.26, 0.16), V(s) - 0.16)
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
