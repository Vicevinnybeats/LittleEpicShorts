"""Sound for the full Day-4 episode (Roy Sullivan, 7 lightning strikes), made in code (free, no samples).
Writes fx.wav and voice.wav stems; mix.sh sets loudness so effects sit >=10 LU under the voice.
usage: python3 sfx_ep4.py voice.wav words.json out_dir"""
import json, sys, wave, os
import numpy as np
from scipy.signal import lfilter

SR = 48000
DUR, O = 85.7, 0.3
rng = np.random.default_rng(13)
N = int(DUR * SR)
t = np.arange(N) / SR
V = lambda x: x + O  # voice time -> scene time
# shot list (voice times) read from ep4.js: (start, end, set, light)
import re
_src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'src', 'ep4.js')).read()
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
_strikes = re.search(r"const STRIKES = \[([^\]]+)\]", _src).group(1)
STRIKES = [float(x) for x in _strikes.split(',')]
# every bolt drawn in ep4.js (voice time, near = crack + thunder, far = rumble only)
BOLTS = [(1.0, 'near'), (2.2, 'far'), (2.75, 'far'), (13.55, 'near'), (17.1, 'near'), (24.6, 'near'), (30.9, 'near'), (49.0, 'near'), (55.6, 'near'), (61.35, 'near')] + [(64.15 + k * 0.2, 'far') for k in range(7)]

# ---- beds: rain, wind in the trees, birds (fair weather), room tone, engine, lake lapping, museum hall ----
rainbed = (noise - lp(noise, 0.7)) * 0.05 + lp(noise, 0.995) * 0.35
wind = lp(noise, 0.9985) * (0.8 + 0.4 * np.sin(2 * np.pi * 0.13 * t))
leaves = (lp(noise, 0.9) - lp(noise, 0.99)) * (0.4 + 0.6 * np.sin(2 * np.pi * 0.21 * t) ** 2) * 0.6
birds = np.zeros(N)
for s in np.arange(0.3, DUR, 0.9):
    n = int(0.18 * SR); ct = np.arange(n) / SR; f0 = rng.uniform(2600, 4200)
    place(birds, np.sin(2 * np.pi * (f0 + 900 * np.sin(ct * 60)) * ct) * np.exp(-ct * 18) * 0.012, s + rng.uniform(0, 0.6))
room = lp(noise, 0.997) * 0.6
engine = (np.sin(2 * np.pi * 38 * t) + 0.5 * np.sin(2 * np.pi * 76 * t) + 0.2 * np.sin(2 * np.pi * 114 * t)) * 0.03 + lp(noise, 0.998) * 0.25
lap = lp(noise, 0.97) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.4 * t)) ** 3 * 0.8
hall = lp(noise, 0.996) * 0.4 + lp(noise, 0.9) * 0.02
roofrain = lp(noise, 0.85) * 0.12
fire = np.zeros(N)
for s in np.arange(0, DUR, 0.05):
    place(fire, click(rng.uniform(800, 3000), 0.01, rng.uniform(0.0, 0.08)), s + rng.uniform(0, 0.05))
def bed(st, light):
    if st == 'station': return room * 0.8 + roofrain
    if st == 'museum': return hall
    b = wind * 0.6 + leaves
    if light in ('storm',): b = b + rainbed
    if light in ('day', 'golden'): b = b * 0.6 + birds
    if light in ('gather', 'stormDry', 'lake'): b = b + wind * 0.4
    if st == 'lake': b = b + lap
    return b
for s, e, st, light in SETS:
    fx += bed(st, light) * gate(V(s), V(e), 0.05)

# ---- truck engine while it drives (1969, 1973), gear-up when he speeds away ----
for a, b, g in [(21.2, 25.4, 1.0), (39.95, 47.5, 1.0)]:
    fx += engine * gate(V(a), V(b), 0.3) * g
fx += engine * 0.8 * gate(V(43.1), V(47.5), 0.2) * (1 + 0.5 * np.clip((t - V(43.1)) / 1.5, 0, 1))
# ---- door, footsteps (running 1942, walking yard/camp/summit), hat flies ----
step = lp(rng.standard_normal(int(0.12 * SR)), 0.85) * np.exp(-np.linspace(0, 7, int(0.12 * SR)))
for a, b, g, dt in [(14.8, 17.2, 0.35, 0.19), (28.3, 30.9, 0.22, 0.42), (52.65, 55.6, 0.2, 0.42), (65.75, 68.3, 0.2, 0.45), (47.5, 48.6, 0.2, 0.42)]:
    for s in np.arange(V(a), V(b), dt): place(fx, step, s + rng.uniform(0, 0.03), g)
place(fx, add(thump(0.2, 90, 0.3), click(900, 0.06, 0.15)), V(47.6))
place(fx, whoosh(0.5, 0.2), V(49.1))
# ---- hair on fire: crackle (1972, 1973) ----
for a, b in [(37.0, 39.6), (49.05, 51.6)]:
    fx += fire * gate(V(a), V(b), 0.15)
# ---- radio chatter in the station (filtered noise bursts) ----
for s in np.arange(V(35.1), V(36.9), 0.35):
    n = int(0.22 * SR); place(fx, (rng.standard_normal(n) - lp(rng.standard_normal(n), 0.6)) * np.sin(np.linspace(0, np.pi, n)) * 0.03, s)
# ---- whoosh on every cut (soft), card pops ----
for s, e, st, light in SETS[1:]:
    place(fx, whoosh(0.26, 0.18), V(s) - 0.16)
for c in CARDS:
    place(fx, add(click(1800, 0.05, 0.1), thump(0.15, 120, 0.13)), V(c))
# ---- tally marks: a short chalk scratch + tiny spark tick as each mark is drawn on (at every strike) ----
for i, s in enumerate([17.1, 24.6, 30.9, 36.95, 49.0, 55.6, 61.35]):
    n = int(0.22 * SR); dt_ = np.arange(n) / SR
    rng = np.random.default_rng(31 + i)
    nz = rng.standard_normal(n); hp = nz - lp(nz, 0.6)  # bright noise
    grain = 0.6 + 0.4 * np.sign(np.sin(2 * np.pi * (38 + 6 * i) * dt_))  # stick-slip chatter
    scratch = hp * grain * np.minimum(1, dt_ / 0.02) * np.exp(-dt_ * 9) * 0.1
    tick = np.sin(2 * np.pi * 2600 * dt_) * np.exp(-dt_ * 40) * 0.05
    place(fx, add(scratch, tick), V(s) + 0.02)

# ---- lightning: crack (bright noise burst) + thunder (long low rumble); far bolts = rumble only ----
def thunder(dur, gain, seed):
    r = np.random.default_rng(seed); n = int(dur * SR); bt = np.arange(n) / SR
    x = lp(r.standard_normal(n), 0.997) * 6 + lp(r.standard_normal(n), 0.99) * 1.5
    rumble = 0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 1.3 * bt + r.uniform(0, 3))) + 0.3 * np.abs(np.sin(2 * np.pi * 3.1 * bt))
    return x * rumble * np.exp(-bt * 1.1) * np.clip(bt / 0.05, 0, 1) * gain
def crack(gain, seed):
    r = np.random.default_rng(seed); n = int(0.5 * SR); bt = np.arange(n) / SR
    x = (r.standard_normal(n) - lp(r.standard_normal(n), 0.4)) * np.exp(-bt * 14)
    x += (r.standard_normal(n) - lp(r.standard_normal(n), 0.4)) * np.exp(-np.clip(bt - 0.13, 0, 9) * 16) * (bt > 0.13) * 0.7
    return x * gain
for k, (ts, kind) in enumerate(BOLTS):
    if kind == 'near':
        place(fx, crack(0.9, 100 + k), V(ts))
        place(fx, thunder(3.0, 0.9, 200 + k), V(ts) + 0.05)
    else:
        place(fx, thunder(2.2, 0.25, 300 + k), V(ts) + 0.4)
# distant thunder now and then in storm shots
for s, e, st, light in SETS:
    if light in ('storm', 'stormDry', 'gather') and e - s > 1.2:
        place(fx, thunder(2.5, 0.2, int(abs(s) * 10) + 7), V(s) + 0.3)
# ending: rain rises into the loop
place(fx, whoosh(1.7, 0.25, rev=True), DUR - 1.7)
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
