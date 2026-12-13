"""Sound for the three.js look test, made in code (free, no samples): clock ticks, cicadas, footsteps,
plane drone, whooshes on cuts, crash-zoom whoosh, flash hit + boom, ear ringing. Voice ducks the beds.
usage: python3 sfx.py voice.wav words.json out.wav"""
import json, sys, wave
import numpy as np

SR = 48000
DUR, VOFF = 13.0, 0.4
CUTS = [1.75, 3.4, 4.9, 6.1, 7.4, 8.6]
rng = np.random.default_rng(7)
N = int(DUR * SR)
t = np.arange(N) / SR


def read_wav(p):
    with wave.open(p) as w:
        sr, ch, n = w.getframerate(), w.getnchannels(), w.getnframes()
        a = np.frombuffer(w.readframes(n), dtype=np.int16).astype(np.float32) / 32768
    a = a.reshape(-1, ch).mean(1)
    if sr != SR:
        x = np.arange(int(len(a) * SR / sr)) * sr / SR
        a = np.interp(x, np.arange(len(a)), a)
    return a


def lp(x, a):  # one-pole low-pass, a in (0,1): higher = darker
    y = np.empty_like(x); s = 0.0
    for i in range(len(x)):
        s = s * a + x[i] * (1 - a); y[i] = s
    return y


def env(start, attack, release, length=None):
    e = np.zeros(N)
    i0 = int(start * SR)
    na, nr = int(attack * SR), int(release * SR)
    seg = np.concatenate([np.linspace(0, 1, max(na, 1)), np.exp(-np.linspace(0, 6, max(nr, 1)))])
    seg = seg[: N - i0] if i0 < N else seg[:0]
    if i0 >= 0: e[i0:i0 + len(seg)] = seg
    return e


def place(buf, clip, at, gain=1.0):
    i0 = int(at * SR)
    if i0 >= N: return
    clip = clip[: N - i0]
    buf[i0:i0 + len(clip)] += clip * gain


out = np.zeros(N)
noise = rng.standard_normal(N)

# cicadas: buzzing noise band with fast AM, fades out at the flash, gone in the white-out
cic = noise - lp(noise, 0.6)
am = 0.55 + 0.45 * np.sin(2 * np.pi * 52 * t) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.35 * t))
cicada = cic * am * 0.05 * np.clip(1 - (t - 8.55) / 0.15, 0, 1)
out += cicada

# clock ticks (shot A), footsteps on dirt (walking until he stops)
tick = np.sin(2 * np.pi * 2600 * np.arange(int(0.03 * SR)) / SR) * np.exp(-np.linspace(0, 9, int(0.03 * SR)))
for s in np.arange(0.15, 1.8, 0.5): place(out, tick, s, 0.25)
step = lp(rng.standard_normal(int(0.12 * SR)), 0.85) * np.exp(-np.linspace(0, 7, int(0.12 * SR)))
for k in range(1, 12):
    s = k / 1.8 - 0.2
    if s < 3.3: place(out, step, s, 0.9 * (1 if s < 2.75 else 0.5))

# the plane: low drone rising from "he hears a plane", strongest in the sky shot
drone_env = np.clip((t - 2.4) / 1.5, 0, 1) * np.clip(1 - (t - 8.0) / 0.4, 0, 1) * (0.6 + 0.4 * np.clip((t - 6.1) / 0.8, 0, 1))
drone = (np.sin(2 * np.pi * 61 * t) + 0.6 * np.sin(2 * np.pi * 122.7 * t) + 0.3 * np.sin(2 * np.pi * 183 * t + np.sin(2 * np.pi * 3 * t)))
out += drone * drone_env * 0.05

# whoosh on every cut (noise swept through a low-pass), bigger for the crash zoom
def whoosh(dur, gain):
    n = int(dur * SR); x = rng.standard_normal(n)
    a = np.linspace(0.97, 0.55, n)
    y = np.empty(n); s = 0.0
    for i in range(n):
        s = s * a[i] + x[i] * (1 - a[i]); y[i] = s
    return y * np.sin(np.linspace(0, np.pi, n)) ** 2 * gain
for c in CUTS:
    big = c == 7.4
    place(out, whoosh(0.45 if big else 0.28, 1.6 if big else 0.9), c - (0.3 if big else 0.18))

# flash: a bright rising hiss into a hit, then a deep boom with a long tail
place(out, whoosh(0.5, 1.0)[::-1], 8.1)
hit = rng.standard_normal(int(0.4 * SR)) * np.exp(-np.linspace(0, 10, int(0.4 * SR)))
place(out, hit, 8.58, 0.5)
bt = np.arange(int(4.0 * SR)) / SR
boom = (np.sin(2 * np.pi * (45 - 15 * bt / 4) * bt) + 0.5 * lp(rng.standard_normal(len(bt)), 0.97) * 4) * np.exp(-bt * 1.1)
place(out, boom, 8.65, 0.55)
# ear ringing through the white-out
ring_env = np.clip((t - 9.6) / 0.8, 0, 1) * np.clip(1 - (t - 12.0) / 0.9, 0, 1)
out += np.sin(2 * np.pi * 3150 * t) * ring_env * 0.035

# voice on top; beds duck under it
voice = read_wav(sys.argv[1])
v = np.zeros(N); place(v, voice, VOFF)
words = json.load(open(sys.argv[2]))
duck = np.ones(N)
for w in words:
    a, b = int((w['s'] + VOFF - 0.05) * SR), int((w['e'] + VOFF + 0.1) * SR)
    duck[a:b] = 0.45
duck = lp(duck, 0.9995)
mix = out * duck + v * 1.0
mix *= np.clip(1 - (t - 12.4) / 0.6, 0, 1) ** 0.5
mix = np.tanh(mix * 1.2) / 1.2
with wave.open(sys.argv[3], 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes())
print('ok', len(mix) / SR)
