"""Sound for the full Day-2 episode (Vesna Vulovic), made in code (free, no samples).
Writes fx.wav and voice.wav stems; mix.sh sets loudness so effects sit >=10 LU under the voice.
usage: python3 sfx_ep2.py voice.wav words.json out_dir"""
import json, sys, wave, os
import numpy as np
from scipy.signal import lfilter

SR = 48000
DUR, O = 102.4, 0.3
rng = np.random.default_rng(12)
N = int(DUR * SR)
t = np.arange(N) / SR
V = lambda x: x + O  # voice time -> scene time
BOOM, SPLIT, HIT = 41.1, 42.6, 54.0

SETS = [(-1, 1.9, 'sky'), (1.9, 3.9, 'sky'), (3.9, 5.6, 'hosp'), (5.6, 7.7, 'crew'), (7.7, 9.5, 'apron'), (9.5, 11.8, 'room'),
        (11.8, 14.1, 'room'), (14.1, 16.3, 'apron'), (16.3, 18.8, 'room'), (18.8, 20.6, 'crew'), (20.6, 22.4, 'crew'),
        (22.4, 25.0, 'crew'), (25.0, 27.2, 'desk'), (27.2, 28.3, 'harbour'), (28.3, 30.0, 'harbour'), (30.0, 32.35, 'apron'),
        (32.35, 33.6, 'apron'), (33.6, 35.6, 'cabin'), (35.6, 37.6, 'sky'), (37.6, 39.76, 'sky'), (39.76, BOOM, 'hold'),
        (BOOM, SPLIT, 'sky'), (SPLIT, 45.6, 'sky'), (45.6, 47.6, 'cabin'), (47.6, 50.0, 'cabin'), (50.0, 53.1, 'sky'),
        (53.1, 56.0, 'hill'), (56.0, 59.1, 'hill'), (59.1, 62.3, 'hill'), (62.3, 63.95, 'hill'), (63.95, 66.6, 'hill'),
        (66.6, 71.2, 'hill'), (71.2, 73.5, 'hosp'), (73.5, 76.1, 'hosp'), (76.1, 78.5, 'hosp'), (78.5, 79.9, 'hosp'),
        (79.9, 81.7, 'hosp'), (81.7, 84.9, 'crew'), (84.9, 88.9, 'desk'), (88.9, 90.8, 'desk'), (90.8, 93.9, 'desk'),
        (93.9, 96.3, 'harbour'), (96.3, 98.0, 'hill'), (98.0, 99.5, 'crew'), (99.5, 120, 'sky')]
CARDS = [0.1, 2.4, 9.6, 21.3, 23.1, 26.2, 28.9, 30.2, 33.8, 36.4, 37.9, 60.6, 67.1, 76.6, 80.1, 83.6, 85.2, 91.0, 95.2, 96.5]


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
room = lp(noise, 0.997) * 0.6
hum = (np.sin(2 * np.pi * 50 * t) + 0.4 * np.sin(2 * np.pi * 100 * t)) * 0.02
wind = lp(noise, 0.9985) * (0.8 + 0.4 * np.sin(2 * np.pi * 0.13 * t) + 0.3 * np.sin(2 * np.pi * 0.31 * t + 1))
gust = (noise - lp(noise, 0.7)) * 0.03 * (0.5 + 0.5 * np.sin(2 * np.pi * 0.2 * t))
jet = (np.sin(2 * np.pi * 88 * t) + 0.5 * np.sin(2 * np.pi * 176.4 * t)) * 0.015 + lp(noise, 0.99) * 0.25
bed = {
    'room': room * 0.6 + lp(noise, 0.999) * 0.3,
    'crew': room * 0.7 + hum,
    'desk': room * 0.5,
    'harbour': room * 0.8 + (noise - lp(noise, 0.5)) * 0.008 * (np.sin(2 * np.pi * 0.7 * t) > 0.3),
    'apron': wind * 0.7 + jet * 0.8,
    'cabin': lp(noise, 0.995) * 1.0 + hum * 1.5,
    'sky': wind * 1.2 + gust,
    'hold': lp(noise, 0.997) * 1.0 + hum,
    'hill': wind * 0.8 + gust * 0.5,
    'hosp': room * 0.5 + np.sin(2 * np.pi * 1000 * t) * (np.mod(t, 1.2) < 0.06) * 0.006,
}
for s, e, name in SETS:
    fx += bed[name] * gate(V(s), V(e), 0.05)

# ---- whoosh on every cut (soft), card pops ----
for s, e, name in SETS[1:]:
    place(fx, whoosh(0.26, 0.2), V(s) - 0.16)
for c in CARDS:
    place(fx, add(click(1800, 0.05, 0.1), thump(0.15, 120, 0.13)), V(c))

# ---- typewriter + roster card swap in the crew office ----
for s in np.arange(V(5.8), V(7.5), 0.17):
    place(fx, click(3000 + rng.uniform(-400, 400), 0.02, 0.05), s + rng.uniform(0, 0.05))
place(fx, add(click(1400, 0.05, 0.15), thump(0.12, 180, 0.2)), V(23.4))

# ---- footsteps: apron walk, stairs, Honke in snow, the parallel bars ----
step = lp(rng.standard_normal(int(0.12 * SR)), 0.85) * np.exp(-np.linspace(0, 7, int(0.12 * SR)))
snow = lp(rng.standard_normal(int(0.22 * SR)), 0.6) * np.exp(-np.linspace(0, 5, int(0.22 * SR)))
for a, b in [(14.3, 16.1), (30.2, 32.2)]:
    for s in np.arange(V(a), V(b), 0.5): place(fx, step, s, 0.3)
for s in np.arange(V(56.1), V(59.0), 0.6): place(fx, snow, s, 0.3)
for s in np.arange(V(79.0), V(81.6), 0.7): place(fx, step, s, 0.25)
# nurse clapping when she walks
for s in np.arange(V(80.3), V(81.5), 0.35): place(fx, click(1200, 0.04, 0.12), s)

# ---- map route draw, plane taking off on the apron ----
place(fx, whoosh(1.4, 0.12), V(25.3))
fx += jet * gate(V(32.35), V(33.6), 0.4) * 1.2

# ---- the bomb: hold rumble -> flash -> boom -> break-up rumble + debris ----
place(fx, whoosh(0.6, 0.45, rev=True), V(BOOM) - 0.6)
place(fx, rng.standard_normal(int(0.4 * SR)) * np.exp(-np.linspace(0, 10, int(0.4 * SR))) * 0.25, V(BOOM))
bt = np.arange(int(4.0 * SR)) / SR
boom = (np.sin(2 * np.pi * (45 - 15 * bt / 4) * bt) + 0.5 * lp(rng.standard_normal(len(bt)), 0.97) * 4) * np.exp(-bt * 1.1)
place(fx, boom, V(BOOM), 0.45)
rumble = lp(noise, 0.9985) * 1.3
fx += rumble * gate(V(SPLIT), V(45.6), 0.3) * 0.8
for k in range(9):
    place(fx, add(click(900 + 300 * k, 0.04, 0.1), thump(0.1, 200 + 20 * k, 0.12)), V(SPLIT) + 0.2 + k * 0.3 + rng.uniform(0, 0.15))

# ---- galley alarm (soft two-tone) + wind roar while the tail falls ----
alarm = np.sin(2 * np.pi * np.where(np.mod(t, 0.8) < 0.4, 880, 660) * t) * (np.mod(t, 0.4) < 0.3)
fx += alarm * gate(V(45.6), V(50.0), 0.2) * 0.02
fx += rumble * gate(V(45.6), V(50.0), 0.2) * 0.5
fx += (wind * 1.5 + gust * 2) * gate(V(50.0), V(HIT), 0.3)
place(fx, whoosh(2.2, 0.35, rev=True), V(HIT) - 2.2)

# ---- impact in the snow ----
place(fx, thump(0.6, 50, 0.6), V(HIT))
place(fx, lp(rng.standard_normal(int(1.5 * SR)), 0.8) * np.exp(-np.linspace(0, 4, int(1.5 * SR))) * 0.35, V(HIT))
for k in range(5):  # branches cracking
    place(fx, click(700 + 200 * k, 0.05, 0.12), V(HIT) + 0.1 + k * 0.17)

# ---- ambulance siren, far and soft ----
sw = np.sin(2 * np.pi * (700 + 250 * (np.mod(t, 1.4) < 0.7)) * t)
fx += sw * gate(V(62.3), V(71.2), 1.0) * 0.006

# ---- desk: newspaper rustle, book opens, page flip ----
flip = (rng.standard_normal(int(0.16 * SR)) - lp(rng.standard_normal(int(0.16 * SR)), 0.5)) * np.sin(np.linspace(0, np.pi, int(0.16 * SR))) * 0.12
place(fx, flip, V(85.0)); place(fx, flip, V(85.3))
place(fx, thump(0.25, 90, 0.3), V(88.95)); place(fx, flip, V(89.3)); place(fx, flip, V(89.6))

# ---- the end: rising air into the fall (loops to frame 0) ----
place(fx, whoosh(1.7, 0.4, rev=True), DUR - 1.7)
fx += wind * gate(V(99.5), DUR, 0.3) * 1.2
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
