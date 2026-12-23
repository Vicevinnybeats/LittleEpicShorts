"""Number 5 "The raft": the whole sound track, keyed on words.json and on the picture (times below match story.js). Free tools only:
earshot designs (offline renders) + our own open sea, gulls, rubber raft, plastic bottle and paper bags, synthesised here.
The voice is untouched; effects and score dip under every word. Heartbeats while you pick; near silence before "are not"; then rain.
usage: python3 sound.py voice.wav words.json out.wav"""
import json, os, subprocess, sys
import numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import butter, sosfilt, resample_poly
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'audio'))
from realsfx import Mix, Clip, es, SR  # noqa: E402
voice, words, out = sys.argv[1:4]
WD = json.load(open(words))['words']; w = lambda i: WD[i]['s']; we = lambda i: WD[i]['e']
v, vsr = sf.read(voice, always_2d=True); v = resample_poly(v, SR, vsr, axis=0); v = np.repeat(v[:, :1], 2, 1); n = round(round(len(v) / SR * 30) / 30 * SR); v = np.pad(v, ((0, max(0, n - len(v))), (0, 0)))[:n]; DUR = n / SR
R = np.random.default_rng(4); m = Mix(DUR, seed=44)
filt = lambda x, lo, hi: sosfilt(butter(2, [lo, hi], 'bp', fs=SR, output='sos'), x)
clip = lambda x, name, pk=.5: Clip((x / (np.abs(x).max() + 1e-9) * pk).astype(np.float32), 'synth:' + name)
def one(name, t, db, kind, f=lambda c: c, seed=2, **kw): m.at(f(es(name, seed=seed, **kw)), max(0, t), db=db, kind=kind)
tt = lambda d: np.arange(int(d * SR)) / SR
st = lambda x: np.stack([x, x])
DROP, HIT1, HIT2 = w(13) + .1, w(115) + .12, w(118) + .02   # as in story.js
# ---- synth ----
def gull(d=.55, f0=1150): t = tt(d); f = f0 * (1 + .35 * np.sin(np.pi * t / d)); p = 2 * np.pi * np.cumsum(f) / SR; return clip(st((np.sin(p) + .5 * np.sin(2 * p) + .3 * np.sin(3 * p)) * np.sin(np.pi * t / d) ** .7), 'gull').room(.4, .8)
def surf(d, lo, hi, per=5.): t = tt(d); return clip(filt(R.standard_normal((2, len(t))), lo, hi) * (.45 + .55 * np.sin(np.pi * t / per) ** 2), 'open sea')
def bagr(d=.16): t = tt(d); return clip(filt(R.standard_normal((2, len(t))), 1800, 7000) * np.exp(-t * 20) * (np.abs(np.sin(2 * np.pi * 37 * t)) ** .5), 'paper bags')
def squeak(d=.22, f0=310): t = tt(d); p = 2 * np.pi * np.cumsum(f0 * (1 + .25 * np.sin(np.pi * t / d))) / SR; return clip(st(filt(np.sign(np.sin(p)) * .5 + R.standard_normal(len(t)) * .2, 250, 1500) * np.sin(np.pi * t / d) ** 1.4), 'rubber raft')
def plastic(d=.09): t = tt(d); return clip(filt(R.standard_normal((2, len(t))), 900, 5200) * np.exp(-t * 46), 'empty plastic bottle')
def put(c, t, db, kind): m.at(c, max(0, t), db=db, align='start', kind=kind)
# ---- places: open sea all the time, a little wind, water against the tube; softer in the flashback; then rain ----
m.bed(surf(10, 140, 1500, 5), 0, w(78), db=-24, fade=.05, kind='open sea'); m.bed(surf(10, 110, 800, 6), w(78), w(106), db=-27, fade=.4, kind='sea, evening'); m.bed(surf(10, 140, 1500, 5), w(106), DUR, db=-25, fade=.4, kind='open sea')
m.bed(es('wind/open', seed=5), 0, w(119), db=-31, fade=.05, kind='wind')
for i, t in enumerate(np.arange(.7, w(119), 2.35)): one('water/plop', t, -20 if t < w(78) or t > w(106) else -23, 'water on the raft', seed=i % 3 + 1)
for t in (1.3, w(18) + .1, w(35), w(62), w(84), w(111) + .3): put(squeak(f0=280 + 40 * (t % 1.7)), t, -23, 'the raft creaks')
for t, k in ((.9, 1), (w(14) + .3, 1.1), (w(57) + .4, .95)): put(gull(f0=1150 * k), t, -25, 'gull')
m.bed(es('rain/water', seed=2), w(119), DUR, db=-12, fade=.12, kind='rain'); m.bed(es('rain/tent', seed=3), w(119), DUR, db=-16, fade=.12, kind='rain on the raft')
# ---- moments ----
one('drip/plink', .35, -9, 'one drop'); one('impact/deep', w(4), -9, 'alone on the sea')
for i, t in enumerate(np.arange(w(5) + .1, w(8), .21)): put(plastic(), t, -13, 'the bottle')
for i, t in enumerate(np.arange(w(9), w(12), .17)): put(plastic(), t, -14, 'he shakes the bottle')
one('drip/drop', DROP + .12, -4, 'the last drop'); one('timpani/hit', w(13) + .3, -11, 'empty')
one('impact/deep', w(15), -6, 'somebody drank it', seed=2); one('note/pizzicato', w(16), -11, 'eyes'); one('note/pizzicato', w(17), -11, 'eyes', seed=3)
one('whoosh/cloth', w(21) - .1, -12, 'not me'); one('pop/soft', w(21), -12, 'not me'); put(bagr(.3), w(25), -5, 'she hides the bags'); put(bagr(.2), w(25) + .16, -7, 'she hides the bags'); one('whoosh/pass', w(25), -14, 'she hides the bags')
one('timpani/hit', w(29), -12, 'the old man'); one('whoosh/cloth', w(31), -13, 'he looks away'); one('breath/pant', w(39) - .1, -17, 'she cries', seed=2)
one('whoosh/airy', w(46) - .1, -13, 'pick one'); one('impact/punch', w(48), -5, 'now')
for k in range(3): one('heartbeat/pulse', w(48) + .3 + .36 * k, -5, 'time to pick', seed=1)
one('stab/chord', w(51), -9, 'angry', f=lambda c: c.lp(2600)); one('impact/punch', w(56), -9, 'water!')
for t in np.arange(w(52), w(57), .14): put(plastic(), t, -13, 'he shakes the bottle')
one('sigh/person', w(61) + .32, -15, 'nobody says a word')
one('impact/deep', w(64), -7, 'you see it', seed=3); m.swell(es('riser/dark', seed=4), w(66), db=-14, kind='you see it')
for i, t in enumerate((w(66), w(68), w(70), w(72))): one('timpani/hit', t, -9 + i * .6, 'dry lips', seed=i % 3 + 1); one('whoosh/soft', t - .08, -15, 'dry lips', seed=i % 3 + 1)
one('drip/plink', w(75), -8, 'your lips'); one('impact/deep', w(77), -2, 'yours are not', seed=3); one('gasp/breath', w(77) + .35, -11, 'gasp')
one('whoosh_big/swell', w(78) - .25, -12, 'back in time')
for i in (81, 83): one('whoosh/soft', w(i) - .05, -15, 'another day', seed=i % 3 + 1)
one('whoosh_big/reverse', w(84) - .3, -14, 'now again'); one('drip/drop', w(87), -13, 'wet cloth'); one('whoosh_big/swell', w(88) - .2, -14, 'back in time', seed=2)
one('ice/cubes', w(91), -19, 'full bottle'); 
for i in range(4): one('whoosh/soft', w(93) + .13 * i, -15, 'a hand goes up', seed=i % 3 + 1); one('note/felt_piano', w(93) + .13 * i, -13, 'a hand goes up', seed=i % 3 + 1)
m.bed(es('drink/pour', seed=2), w(100), w(105) + .4, db=-14, fade=.15, kind='they give you the water')
one('impact/deep', w(111), -8, 'thieves', seed=2); one('sigh/person', w(111) + .45, -14, 'shame', seed=2)
one('drip/drop', HIT1, -2, 'a drop'); one('drip/plink', HIT2, -2, 'another drop'); one('thunder/distant', w(116) - .3, -13, 'thunder')
one('impact/deep', w(119), -3, 'rain'); one('crowd/cheer', w(119) + .1, -12, 'rain'); one('laugh/crowd', w(119) + .3, -15, 'rain'); one('shine/air', w(119) + .1, -15, 'rain')
m.bed(es('drink/pour', seed=3), w(120), w(123), db=-16, fade=.1, kind='the bottle fills'); one('note/glockenspiel', w(124), -13, 'for the boy'); one('note/glockenspiel', w(125) + .15, -13, 'end', seed=2)
# ---- score: suspicious plucks; held low notes; a warm piano-like line for what they did; the rain opens up ----
score = np.zeros((n, 2)); T = np.arange(n) / SR
def note(t0, d, f, a):
    i = int(t0 * SR); t = np.arange(min(n - i, int(d * SR))) / SR; e = np.minimum(1, t / .06) * np.minimum(1, np.maximum(0, d - t) / .12); x = sum(np.sin(2 * np.pi * f * k * t * (1 + .0015 * s)) / k ** 1.5 for k in (1, 2, 3, 4) for s in (-1, 1)); score[i:i + len(t)] += (x * e * a)[:, None]
def pluck(t0, f, a, q=8):
    t = tt(.5); y = np.sin(2 * np.pi * f * t) * np.exp(-t * q) * np.minimum(1, t / .004) * .14 + np.sin(4 * np.pi * f * t) * np.exp(-t * q * 1.8) * .05; j = int(t0 * SR); y = y[:max(0, n - j)] * a; score[j:j + len(y)] += y[:, None]
D2 = 73.42; semi = lambda k: D2 * 2 ** (k / 12); MAJ, MIN = [0, 4, 7, 12, 7, 4], [0, 7, 12, 3, 15, 7]
# from word, to word, root, kind
SEC = ((0, 14, 0, 'sneak'), (14, 18, -2, 'low'), (18, 28, 0, 'sneak'), (28, 42, 1, 'sneak'), (42, 49, -4, 'low'), (49, 57, 3, 'angry'), (57, 66, -2, 'low'), (66, 74, -4, 'low'), (78, 88, 5, 'warm'), (88, 97, 8, 'warm'), (97, 106, 0, 'warm'), (106, 112, -4, 'low'), (112, 119, -2, 'low'), (119, None, 5, 'open'))
for a, b, k, kind in SEC:
    t0, t1 = (0 if a == 0 else w(a)), (DUR if b is None else w(b)); d = t1 - t0
    if kind in ('low', 'warm', 'angry', 'open'): note(t0, d, semi(k), .13); note(t0, d, semi(k + 7), .05)
    if kind in ('warm', 'open'): note(t0, d, semi(k + 16), .035)
    s_ = {'low': .42, 'sneak': .27, 'angry': .17, 'warm': .33, 'open': .165}[kind]; P_ = MAJ if kind in ('warm', 'open') else MIN
    for i in range(max(1, int((d - .05) / s_))):
        if kind == 'sneak' and i % 4 == 3: continue
        pluck(t0 + i * s_, semi(k + (24 if kind != 'angry' else 12) + P_[i % 6]), 1.0, 16 if kind == 'sneak' else 5 if kind == 'warm' else 8)
note(w(74), w(78) - w(74), semi(-12), .10)
hush = np.ones(n)
for a, b in ((w(61) + .35, w(62) - .02), (w(75) + .3, w(77) - .03)): hush *= np.interp(T, [a - .05, a, b, b + .03], [1, .1, .1, 1])
# ---- mix ----
tmp = out + '.fx.wav'; m.write(tmp); fx, _ = sf.read(tmp, always_2d=True); os.remove(tmp); fx = np.pad(fx, ((0, max(0, n - len(fx))), (0, 0)))[:n] * np.interp(hush, [0, 1], [.12, 1])[:, None]
lufs = lambda x: pyln.Meter(SR).integrated_loudness(x)
def mov(x, k): c = np.cumsum(np.concatenate([[0], x])); i = np.clip(np.arange(len(x)) + k // 2, 0, len(x)); j = np.clip(np.arange(len(x)) - k // 2, 0, len(x)); return (c[i] - c[j]) / np.maximum(1, i - j)
v *= 10 ** ((-16 - lufs(v)) / 20); score = score * hush[:, None]; score *= 10 ** ((-16 - 12 - lufs(score)) / 20); fx *= 10 ** ((-16 - 6 - lufs(fx)) / 20)
bs = butter(4, [300, 5000], 'bp', fs=SR, output='sos'); db = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9); vb = sosfilt(bs, v.mean(1))
def under(x, want, cap):   # every word stays `want` dB over x in the speech band
    b = sosfilt(bs, x.mean(1)); d = np.zeros(n)
    for q in WD: a, e = int(q['s'] * SR), int(q['e'] * SR); d[max(0, a - SR // 40):e] = np.maximum(d[max(0, a - SR // 40):e], np.clip(want - (db(vb[a:e]) - db(b[a:e])), 0, cap))
    return x * (10 ** (-mov(d, SR // 18) / 20))[:, None]
fx = under(fx, 13, 22); score = under(score, 16, 14);
rest = fx + score; mix = v + rest
gain = 10 ** ((-14 - lufs(mix)) / 20)
for _ in range(5):
    sf.write(out + '.pre.wav', mix * gain, SR, subtype='FLOAT'); subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', out + '.pre.wav', '-af', 'aresample=192000,alimiter=limit=0.78:attack=2:release=60:level=false,aresample=48000', '-c:a', 'pcm_s16le', out], check=True)
    d = -14 - lufs(sf.read(out, always_2d=True)[0])
    if abs(d) < .15: break
    gain *= 10 ** (d / 20)
os.remove(out + '.pre.wav'); rb = sosfilt(bs, rest.mean(1)); c = [(db(vb[int(q['s'] * SR):int(q['e'] * SR)]) - db(rb[int(q['s'] * SR):int(q['e'] * SR)]), q['w'], q['s']) for q in WD]; c.sort()
print(f'length {n / SR:.3f} s  master {lufs(sf.read(out, always_2d=True)[0]):.1f} LUFS  voice over the rest, per word: median {np.median([x[0] for x in c]):.1f} dB, lowest', [(round(a, 1), b, t) for a, b, t in c[:6]])
