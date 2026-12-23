"""Number 2 "The sea": the whole sound track, keyed on words.json and on the picture (times below match story.js). Free tools only:
earshot designs (offline renders) + our own surf, gulls, wave roar, running drums and paper-bag rustle, synthesised here.
The voice is untouched; effects and score dip under every word. The sea starts far away and quiet and comes nearer under the chase; near silence for the look back.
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
GRAB, GIVE = w(54) + .12, w(95) + .1   # as in story.js
# ---- synth ----
def gull(d=.55, f0=1150): t = tt(d); f = f0 * (1 + .35 * np.sin(np.pi * t / d)); p = 2 * np.pi * np.cumsum(f) / SR; return clip(st((np.sin(p) + .5 * np.sin(2 * p) + .3 * np.sin(3 * p)) * np.sin(np.pi * t / d) ** .7), 'gull').room(.4, .8)
def surf(d, lo, hi, per=5.):   # slow breathing noise
    t = tt(d); return clip(filt(R.standard_normal((2, len(t))), lo, hi) * (.6 + .4 * np.sin(2 * np.pi * t / per) ** 2), 'surf')
def roar(d): t = tt(d); return clip(filt(R.standard_normal((2, len(t))), 45, 420) * np.linspace(.15, 1, len(t)) ** 1.6, 'the water, far off')
def kick(f=62, d=.3): t = tt(d); return clip(st(np.sin(2 * np.pi * (f * t + 26 * (1 - np.exp(-t * 34)) / 34 * 3)) * np.exp(-t * 13)), 'drum')
def snap(d=.12): t = tt(d); return clip(st(filt(R.standard_normal(len(t)), 700, 4200) * np.exp(-t * 42)), 'drum, light')
def bagr(d=.16): t = tt(d); return clip(filt(R.standard_normal((2, len(t))), 1800, 7000) * np.exp(-t * 20) * (np.abs(np.sin(2 * np.pi * 37 * t)) ** .5), 'paper bags')
def put(c, t, db, kind): m.at(c, max(0, t), db=db, align='start', kind=kind)
# ---- places: quiet sand, far sea; the sea comes nearer; wind on the hill ----
m.bed(surf(8, 300, 2600), 0, w(37), db=-27, fade=.3, kind='sea far away'); m.bed(es('wind/open', seed=5), 0, DUR, db=-30, fade=.05, kind='wind')
m.bed(surf(8, 160, 2400, 3.4), w(37), w(73), db=-24, fade=.6, kind='sea nearer'); m.bed(surf(8, 90, 1800, 2.6), w(73), w(88), db=-15, fade=.7, kind='the sea comes'); m.bed(surf(8, 200, 2000, 4), w(107), w(126), db=-22, fade=.5, kind='sea over the beach')
m.bed(es('laugh/crowd', seed=3), w(4), w(29), db=-22, fade=.4, kind='happy people'); m.bed(es('laugh/crowd', seed=4), w(46), w(53), db=-21, fade=.25, kind='nobody listens')
for t, k in ((.25, 1), (.72, 1.12), (w(17) + .2, .95), (w(37) + .3, 1.05), (w(121) + .8, 1), (w(126) + .5, 1.1)): put(gull(f0=1150 * k), t, -21, 'gull')
# ---- feet ----
run = lambda a, b, s, db, kind, name, sd=0: m.seq(lambda i: es(name, seed=(i + sd) % 3 + 1), list(np.arange(a, b, s)), db=db, kind=kind)
run(0, w(8), .16, -17, 'feet on wet sand', 'step/mud'); run(w(4), w(8), .19, -18, 'feet on wet sand', 'step/puddle', 1)
run(w(58), w(61), .158, -11, 'he runs', 'step/mud'); run(w(65), w(73), .165, -12, 'she runs', 'step/mud', 1); run(w(73), w(79), .075, -13, 'everybody runs', 'step/mud'); run(w(79), w(82), .07, -11, 'the road', 'step/concrete'); run(w(82), w(85), .07, -11, 'the stairs', 'step/concrete', 1); run(w(85), w(92), .085, -12, 'the hill', 'step/leaves'); run(w(131), DUR - .1, .08, -11, 'run', 'step/mud')
for a, b in ((w(58), w(61)), (w(73), w(92))): m.seq(lambda i: bagr(), list(np.arange(a, b, .17)), db=-13, kind='paper bags')
# ---- moments ----
m.swell(es('riser/air', seed=2), .5, db=-14, kind='the sea is gone')
one('impact/deep', w(3), -6, 'disappeared'); one('whoosh/airy', w(6) - .1, -14, 'they run in')
for i, t in enumerate((w(8), w(10), w(11), w(13), w(14))): one('pop/soft', t + .06, -11, 'fish', seed=i % 3 + 1); one('step/puddle', t + .1, -10, 'fish flop', seed=i % 3 + 1)
one('note/glockenspiel', w(16), -13, 'shell'); one('hit/wood', w(22), -9, 'boat'); one('crowd/cheer', w(22) + .05, -18, 'boat')
one('timpani/hit', w(26), -9, 'not laughing'); one('downlifter/air_fall', w(27), -15, 'not laughing'); one('impact/deep', w(31), -8, 'the old man', seed=2)
one('whoosh_big/swell', w(32) - .2, -13, 'memory'); put(roar(1.5), w(32), -8, 'memory: the wave'); one('impact/deep', w(36), -7, 'before', seed=3)
one('timpani/hit', w(41), -10, 'not gone'); put(roar(1.6), w(41) + .1, -9, 'the white line'); one('impact/deep', w(44), -2, 'back', seed=3)
one('stab/chord', w(45), -9, 'run', f=lambda c: c.lp(2800)); one('timpani/hit', w(52), -12, 'crazy')
one('note/pizzicato', w(50), -9, 'an idea'); one('note/pizzicato', w(50) + .16, -9, 'an idea', seed=3)
one('whoosh/cloth', GRAB - .1, -6, 'he grabs'); put(bagr(.3), GRAB, -3, 'bags'); one('impact/punch', GRAB + .02, -7, 'he grabs'); one('whoosh_fast/whistle', w(60) - .1, -14, 'and he runs')
one('stab/chord', w(62), -8, 'thief', f=lambda c: c.lp(2600), seed=2); one('whoosh/pass', w(63) - .1, -11, 'stop him')
one('crowd/cheer', w(74), -13, 'the whole beach', seed=3); one('whoosh_big/gust', w(73) - .1, -11, 'the whole beach')
for i in (79, 82, 85): one('whoosh/pass', w(i) - .12, -9, 'up', seed=i % 4 + 1); one('impact/punch', w(i) + .02, -10, 'up')
one('drop/sack', w(92) + .1, -8, 'he stops'); one('breath/pant', w(92) + .3, -10, 'out of breath'); put(bagr(.3), GIVE, -5, 'bags back'); one('pop/soft', GIVE, -9, 'bags back')
one('stab/chord', w(102), -12, 'crazy?', f=lambda c: c.lp(2000)); one('whoosh/airy', w(106) - .1, -12, 'he points'); one('timpani/hit', w(106) + .02, -10, 'he points')
m.swell(es('riser/dark', seed=4), w(107) - .02, db=-10, kind='they look'); one('impact/deep', w(107), 0, 'the beach is gone', seed=3); put(roar(2.0), w(107), -7, 'water'); one('gasp/breath', w(110) + .82, -8, 'gasp')
one('note/glockenspiel', w(115), -13, 'not a thief'); one('crowd/cheer', w(118), -11, 'saved'); one('shine/air', w(117), -16, 'saved')
one('whoosh_big/swell', w(126) - .1, -13, 'disappears'); one('note/glockenspiel', w(126) + .3, -14, 'shell', seed=2); one('whoosh/pass', w(130) + .1, -8, 'he throws it away'); one('impact/deep', w(131), 0, 'run!', seed=2); put(roar(.7), w(131) - .05, -5, 'water')
# ---- score: happy plucks on the sand; one held low note for the old man; running drums for the chase; almost nothing for the look back ----
score = np.zeros((n, 2)); T = np.arange(n) / SR
def note(t0, d, f, a):
    i = int(t0 * SR); t = np.arange(min(n - i, int(d * SR))) / SR; e = np.minimum(1, t / .06) * np.minimum(1, np.maximum(0, d - t) / .12); x = sum(np.sin(2 * np.pi * f * k * t * (1 + .0015 * s)) / k ** 1.5 for k in (1, 2, 3, 4) for s in (-1, 1)); score[i:i + len(t)] += (x * e * a)[:, None]
def pluck(t0, f, a, q=8):
    t = tt(.5); y = np.sin(2 * np.pi * f * t) * np.exp(-t * q) * np.minimum(1, t / .004) * .14 + np.sin(4 * np.pi * f * t) * np.exp(-t * q * 1.8) * .05; j = int(t0 * SR); y = y[:max(0, n - j)] * a; score[j:j + len(y)] += y[:, None]
def drum(c, t0, a): x = c.x if hasattr(c, 'x') else None; j = int(t0 * SR); y = x.T if x.shape[0] == 2 else x; y = y[:max(0, n - j)] * a; score[j:j + len(y)] += y
D2 = 73.42; semi = lambda k: D2 * 2 ** (k / 12); MAJ, MIN = [0, 4, 7, 12, 7, 4], [0, 7, 12, 3, 15, 7]
# from word, to word, root, kind
SEC = ((0, 14, 0, 'fun'), (14, 23, 5, 'fun'), (23, 29, 0, 'low'), (29, 37, -2, 'low'), (37, 45, -4, 'low'), (45, 48, 1, 'fun'), (48, 58, -2, 'sneak'), (58, 65, 0, 'chase'), (65, 73, 3, 'chase'), (73, 79, 5, 'chase'), (79, 82, 7, 'chase'), (82, 85, 8, 'chase'), (85, 92, 10, 'chase'), (92, 103, -2, 'sneak'), (103, 107, -4, 'low'), (111, 121, 5, 'warm'), (121, 126, 0, 'warm'), (126, 131, -4, 'low'), (131, None, 0, 'chase'))
K, S_ = kick(), snap()
for a, b, k, kind in SEC:
    t0, t1 = (0 if a == 0 else w(a)), (DUR if b is None else w(b)); d = t1 - t0
    if kind in ('low', 'chase', 'warm'): note(t0, d, semi(k), .15 if kind != 'chase' else .11); note(t0, d, semi(k + 7), .05)
    s_ = {'fun': .19, 'low': .42, 'sneak': .27, 'chase': .155, 'warm': .31}[kind]; P_ = MAJ if kind in ('fun', 'warm') else MIN
    for i in range(max(1, int((d - .05) / s_))):
        if kind == 'sneak' and i % 4 == 3: continue
        pluck(t0 + i * s_, semi(k + (24 if kind != 'chase' else 12) + P_[i % 6]), 1.0, 8 if kind != 'sneak' else 16)
        if kind == 'chase': drum(K if i % 2 == 0 else S_, t0 + i * s_, .5 if i % 2 == 0 else .28)
note(w(107), 1.9, semi(-12), .12)
hush = np.ones(n)
for a, b in ((w(44) - .2, w(44)), (w(106) + .5, w(107) - .05)): hush *= np.interp(T, [a - .05, a, b, b + .03], [1, .1, .1, 1])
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
fx = under(fx, 13, 22); score = under(score, 16, 14); dip = 10 ** (np.interp(T, [w(79) - 1.3, w(79) - 1.0, w(85) - .05, w(85) + .2], [0, -4.5, -4.5, 0]) / 20)[:, None]; fx, score = fx * dip, score * dip   # 25-27 s: the chase steps back under the voice
rest = fx + score; mix = v + rest
gain = 10 ** ((-14 - lufs(mix)) / 20)
for _ in range(5):
    sf.write(out + '.pre.wav', mix * gain, SR, subtype='FLOAT'); subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', out + '.pre.wav', '-af', 'aresample=192000,alimiter=limit=0.78:attack=2:release=60:level=false,aresample=48000', '-c:a', 'pcm_s16le', out], check=True)
    d = -14 - lufs(sf.read(out, always_2d=True)[0])
    if abs(d) < .15: break
    gain *= 10 ** (d / 20)
os.remove(out + '.pre.wav'); rb = sosfilt(bs, rest.mean(1)); c = [(db(vb[int(q['s'] * SR):int(q['e'] * SR)]) - db(rb[int(q['s'] * SR):int(q['e'] * SR)]), q['w'], q['s']) for q in WD]; c.sort()
print(f'length {n / SR:.3f} s  master {lufs(sf.read(out, always_2d=True)[0]):.1f} LUFS  voice over the rest, per word: median {np.median([x[0] for x in c]):.1f} dB, lowest', [(round(a, 1), b, t) for a, b, t in c[:6]])
