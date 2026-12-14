"""Sound for the full Day-6 episode (Nicholas Alkemade, fell 18,000 ft with no parachute), made in code (free, no samples).
Writes fx.wav and voice.wav stems; mix.sh sets loudness so effects sit >=10 LU under the voice.
usage: python3 sfx_ep6.py voice.wav words.json out_dir"""
import json, sys, wave, os
import numpy as np
from scipy.signal import lfilter

SR = 48000
DUR, O = 87.7, 0.3
rng = np.random.default_rng(16)
N = int(DUR * SR)
t = np.arange(N) / SR
V = lambda x: x + O  # voice time -> scene time
# shot list (voice times) read from ep4.js: (start, end, set, light)
import re
_src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'src', 'ep6.js')).read()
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
# bomber: four-engine drone with a slow beat + air rush
drone = (np.sin(2 * np.pi * 58 * t) + 0.6 * np.sin(2 * np.pi * 61.5 * t) + 0.4 * np.sin(2 * np.pi * 116 * t)) * 0.03
air = lp(noise, 0.993) * 0.6 + lp(noise, 0.9985) * 0.6
sky = air + drone * (0.8 + 0.2 * np.sin(2 * np.pi * 0.4 * t))
# inside the turret: engines louder and boxier, metal rattle
rattle = (noise - lp(noise, 0.6)) * 0.01 * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 7 * t)))
turret = drone * 1.6 + lp(noise, 0.997) * 0.5 + rattle
# fire: crackle (random pops) over a low roar
crack = np.zeros(N)
for s in np.arange(0, DUR, 0.05):
    n = int(0.02 * SR); ct = np.arange(n) / SR
    place(crack, rng.standard_normal(n) * np.exp(-ct * 300) * rng.uniform(0, 0.12), s + rng.uniform(0, 0.05))
fire = lp(noise, 0.995) * 0.8 + crack
# free fall: rushing wind that swells
fall = lp(noise, 0.97) * 0.35 + lp(noise, 0.995) * 1.0
# forest at night: very quiet wind in the pines + snow hush; dawn: same, a few birds
pines = lp(noise, 0.9992) * 0.5 + lp(noise, 0.98) * 0.03
birds = np.zeros(N)
for s in np.arange(0, DUR, 1.7):
    n = int(0.12 * SR); ct = np.arange(n) / SR; f0 = rng.uniform(2600, 3600)
    place(birds, np.sin(2 * np.pi * (f0 + 900 * np.sin(2 * np.pi * 18 * ct)) * ct) * np.sin(np.linspace(0, np.pi, n)) * 0.008, s + rng.uniform(0, 1.2))
# office: room tone + a slow wall clock
office = lp(noise, 0.998) * 0.25
for s in np.arange(0, DUR, 1.0):
    place(office, click(3000, 0.015, 0.02), s)
# wreck: cold wind + a little smoke crackle
wreck = lp(noise, 0.9985) * 0.8 + crack * 0.35
def bed(st, light):
    if st == 'sky': return sky + (fire * 0.6 if light == 'nightFire' else 0)
    if st == 'turret': return turret + (fire * 0.8 if light == 'turretFire' else 0)
    if st == 'fall': return fall + (drone * 0.4 + fire * 0.3 if light == 'nightFire' else 0)
    if st == 'forest': return pines + (birds if light == 'dawn' else 0)
    if st == 'office': return office
    if st == 'wreck': return wreck
    return 0 * t
for s, e, st, light in SETS:
    fx += bed(st, light) * gate(V(s), V(e), 0.05)

# ---- blackout: everything sinks away (matches the picture fade 40.4 -> 41.8) ----
fx *= np.clip(1 - 0.85 * np.clip((t - V(40.4)) / 1.4, 0, 1) * (t < V(41.9)), 0.15, 1)

# ---- the night fighter: engine pass (rising buzz) + gun bursts ----
n = int(2.2 * SR); ct = np.arange(n) / SR; f = 95 + 60 * ct / 2.2
ph = 2 * np.pi * np.cumsum(f) / SR
place(fx, (np.sin(ph) + 0.5 * np.sin(2 * ph)) * np.sin(np.linspace(0, np.pi, n)) ** 2 * 0.12, V(16.2))
def burst(at, k=9, gain=0.35):
    for i in range(k):
        place(fx, add(thump(0.08, 110, gain), (rng.standard_normal(int(0.05 * SR)) * np.exp(-np.linspace(0, 8, int(0.05 * SR)))) * gain * 0.5), at + i * 0.07)
burst(V(17.35)); burst(V(17.85), 7)
# ---- fire catches: whoomph ----
place(fx, add(whoosh(0.9, 0.5, rev=True), thump(0.5, 50, 0.6)), V(18.1))
# ---- turret doors slide open (metal scrape) ----
n = int(0.7 * SR); ct = np.arange(n) / SR
place(fx, (noise[:n] - lp(noise[:n], 0.5)) * (0.5 + 0.5 * np.sin(2 * np.pi * 23 * ct)) * np.sin(np.linspace(0, np.pi, n)) * 0.06, V(20.7))
# ---- the jump: a lurch + the wind grabs him ----
place(fx, add(thump(0.3, 70, 0.5), whoosh(1.6, 0.5)), V(29.3))
# ---- branches: cracks as he hits each tier, then the snow thump ----
for i, s in enumerate(np.linspace(45.1, 46.8, 6)):
    place(fx, add(click(rng.uniform(900, 1600), 0.06, 0.5), (rng.standard_normal(int(0.25 * SR)) - lp(rng.standard_normal(int(0.25 * SR)), 0.7)) * np.exp(-np.linspace(0, 9, int(0.25 * SR))) * 0.25), V(s))
place(fx, add(thump(0.6, 45, 0.9), lp(rng.standard_normal(int(0.6 * SR)), 0.9) * np.exp(-np.linspace(0, 8, int(0.6 * SR))) * 0.6), V(47.55))
# ---- the whistle: two shrill blasts ----
for s, d in [(58.9, 0.5), (59.55, 0.35)]:
    n = int(d * SR); ct = np.arange(n) / SR
    tone = np.sin(2 * np.pi * (2900 + 120 * np.sin(2 * np.pi * 34 * ct)) * ct)
    place(fx, tone * np.clip(ct / 0.02, 0, 1) * np.clip((d - ct) / 0.04, 0, 1) * 0.08, V(s))
# ---- villagers' footsteps crunching in the snow ----
for s in np.arange(60.3, 62.5, 0.32):
    n = int(0.12 * SR)
    place(fx, (rng.standard_normal(n) - lp(rng.standard_normal(n), 0.8)) * np.exp(-np.linspace(0, 6, n)) * 0.09, V(s + rng.uniform(-0.04, 0.04)))
# ---- officers walking to the wreck (crunch) ----
for s in np.arange(67.8, 69.3, 0.36):
    n = int(0.12 * SR)
    place(fx, (rng.standard_normal(n) - lp(rng.standard_normal(n), 0.8)) * np.exp(-np.linspace(0, 6, n)) * 0.07, V(s))
# ---- "there it is": a soft reveal sting ----
n = int(1.6 * SR); ct = np.arange(n) / SR
place(fx, (np.sin(2 * np.pi * 440 * ct) + 0.6 * np.sin(2 * np.pi * 660 * ct)) * np.clip(ct / 0.4, 0, 1) * np.exp(-ct * 1.6) * 0.03, V(69.6))
# ---- the stamp on the certificate ----
place(fx, add(thump(0.25, 90, 0.8), click(400, 0.06, 0.4)), V(78.55))
# ---- whoosh on every cut (soft), card pops ----
for s, e, st, light in SETS[1:]:
    if s < 84: place(fx, whoosh(0.26, 0.16), V(s) - 0.16)
for c in CARDS:
    place(fx, add(click(1800, 0.05, 0.1), thump(0.15, 120, 0.13)), V(c))
# ending: back into the burning plane for the loop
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
