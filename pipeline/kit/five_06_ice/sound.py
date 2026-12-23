"""Number 6 "The ice": the whole sound track, keyed on words.json and on the picture (times below match story.js). Free tools only:
earshot designs (offline renders) + our own ice groans, rope creaks, tractor engine and drums, synthesised here.
The voice is untouched; effects and score dip under every word. Near silence for the look back and for the empty shore; then, very far away, an engine.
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
T1, T2, HAT = w(99) + .05, w(109) - .1, w(115)   # the pull, as in story.js
# ---- synth ----
def groan(d=1.1, f0=90, k=1.): t = tt(d); f = f0 * (1 + .9 * np.exp(-t * 5) + .05 * np.sin(2 * np.pi * 3 * t)); p = 2 * np.pi * np.cumsum(f) / SR; return clip(st((np.sin(p) + .6 * np.sin(2.7 * p) * np.exp(-t * 6) + .35 * filt(R.standard_normal(len(t)), 60, 500)) * np.exp(-t * 2.6 / d) * np.minimum(1, t / .01) * k), 'ice groans')
def snapi(d=.5):   # a crack that runs away over the lake: a sharp click and a falling chirp
    t = tt(d); x = filt(R.standard_normal(len(t)), 900, 9000) * np.exp(-t * 60); f = 300 + 2600 * np.exp(-t * 16); return clip(st(x + .55 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 11)), 'ice cracks').room(.5, .8)
def engine(d, rpm0, rpm1, lo=60, hi=1500):   # one-cylinder putt-putt
    t = tt(d); f = np.linspace(rpm0, rpm1, len(t)); ph = np.cumsum(f) / SR; e = np.exp(-(ph % 1) * 6); x = e * (np.sin(2 * np.pi * ph * 5) + .5 * np.sin(2 * np.pi * ph * 9)) + .5 * e * filt(R.standard_normal(len(t)), 100, 1400); return clip(st(filt(x, lo, hi)), 'tractor')
def creak(d=.5): t = tt(d); return clip(st(filt(np.sign(np.sin(2 * np.pi * np.cumsum(38 + 26 * t / d + 6 * np.sin(17 * t)) / SR)) * np.exp(-((t - d / 2) / (d / 3)) ** 2), 500, 2600)), 'rope')
def slide(d): t = tt(d); return clip(filt(R.standard_normal((2, len(t))), 700, 5200) * (.7 + .3 * np.sin(2 * np.pi * 7 * t)), 'sliding on ice')
def kick(f=62, d=.3): t = tt(d); return clip(st(np.sin(2 * np.pi * (f * t + 26 * (1 - np.exp(-t * 34)) / 34 * 3)) * np.exp(-t * 13)), 'drum')
def snap(d=.12): t = tt(d); return clip(st(filt(R.standard_normal(len(t)), 700, 4200) * np.exp(-t * 42)), 'drum, light')
def put(c, t, db, kind): m.at(c, max(0, t), db=db, align='start', kind=kind)
# ---- places: winter wind; colder and lonelier while they wait ----
m.bed(es('wind/open', seed=5), 0, w(65), db=-27, fade=.05, kind='wind'); m.bed(es('wind/mountain', seed=2), w(64) + .4, w(78), db=-20, fade=.5, kind='wind, waiting'); m.bed(es('wind/open', seed=3), w(78), DUR, db=-29, fade=.4, kind='wind')
# ---- the ice ----
put(snapi(), .02, -4, 'cracks'); put(groan(1.4, 80), .05, -6, 'ice'); put(snapi(.4), .55, -12, 'cracks'); put(groan(1.0, 110), w(5) + .1, -10, 'ice'); put(creak(.45), w(8), -14, 'one more step')
m.swell(es('riser/dark', seed=2), w(12) - .02, db=-13, kind='it breaks'); put(snapi(.7), w(12), 0, 'it breaks'); one('ice/crack', w(12), -2, 'it breaks'); one('impact/deep', w(12) + .02, -4, 'it breaks')
for i, db in ((28, -1), (29, 0)): put(snapi(.6), w(i) - .02, db, 'crack'); one('ice/crack', w(i), -4, 'crack', seed=i % 3 + 1)
for t, db in ((w(33) + .5, -15), (w(49) + .6, -11), (w(60) + .1, -8), (w(62), -5), (w(64), -1), (w(64) + .55, -8), (w(67) - .1, -11), (w(70) + .3, -12), (w(71) + .9, -15)): put(snapi(.5), t, db, 'cracks'); put(groan(1.2, 75 + 8 * (int(t * 10) % 5)), t + .05, db - 1, 'ice')
one('ice/crack', w(64), -3, 'breaking', seed=2); one('impact/deep', w(64), -5, 'breaking', seed=2)
# ---- the boy ----
one('pop/soft', w(17), -11, 'the lightest'); one('whoosh/rope', w(20) - .1, -9, 'rope'); put(creak(.3), w(22) - .05, -9, 'knot'); one('note/pizzicato', w(22), -11, 'he gets the rope')
m.seq(lambda i: es('cloth/rustle', seed=i % 3 + 1), list(np.arange(w(23), w(28), .33)), db=-13, kind='he crawls')
one('land/soft', w(30) + .02, -8, 'snow'); one('crowd/cheer', w(31), -21, 'he makes it'); one('note/glockenspiel', w(32), -13, 'he makes it')
one('whoosh/airy', w(35) - .1, -14, 'you wave'); one('heart/beat', w(40), -8, 'the look'); one('heart/beat', w(42) - .02, -6, 'the look', seed=2)
m.seq(lambda i: es('step/snow', seed=i % 3 + 1), list(np.arange(w(43), w(46) + .7, .152)), db=-8, kind='he runs'); one('whoosh/pass', w(43) - .08, -10, 'he turns'); one('whoosh/rope', w(47), -7, 'the rope slides'); put(slide(.9), w(47) + .05, -15, 'the rope slides'); one('timpani/hit', w(49), -5, 'with the rope'); one('impact/deep', w(49) + .02, -3, 'with the rope', seed=2)
one('stab/chord', w(52), -7, 'she screams', f=lambda c: c.lp(2800), seed=2); one('timpani/hit', w(58), -8, 'I knew it')
# ---- waiting: teeth, a slow clock, nothing ----
one('teeth/chatter', w(68), -13, 'cold'); one('clock/tick', w(66), -12, 'time'); one('clock/tick', w(68) + .05, -10, 'time', seed=2); one('breath/pant', w(71) + .75, -13, 'breath')
one('crow/caw', w(71) + .1, -19, 'an empty shore')
# ---- the engine: first a hum in the wind, then real ----
D_ = w(76) - (w(74)); put(engine(D_, 11, 12, 60, 260), w(74), -17, 'far engine'); put(engine(w(78) - w(76) + .1, 12, 15, 60, 700), w(76), -8, 'engine'); one('impact/deep', w(77), -7, 'an engine'); m.swell(es('riser/air', seed=2), w(77), db=-15, kind='an engine')
put(engine(w(99) - w(96) + .05, 13, 17), w(96) - .02, -8, 'tractor'); one('whoosh_big/swell', w(96) - .2, -12, 'tractor'); one('impact/punch', w(98), -5, 'tractor'); one('shine/air', w(98) + .1, -15, 'tractor')
put(engine(T2 - T1, 17, 24), T1, -9, 'it pulls'); one('stab/chord', T1, -11, 'the rope is tight', f=lambda c: c.lp(2400)); put(creak(.5), T1 - .05, -5, 'the rope is tight')
put(engine(DUR - w(109), 9, 9, 60, 500), w(109), -24, 'tractor stands')
# ---- a moment ago ----
one('whoosh/deep', w(78) - .12, -12, 'a moment ago'); put(creak(.6), w(80), -8, 'he pulls'); put(creak(.6), w(82), -8, 'he pulls'); m.seq(lambda i: es('step/powder', seed=i % 3 + 1), list(np.arange(w(79), w(83), .24)), db=-12, kind='he slips'); one('timpani/hit', w(86), -10, 'five people'); one('note/pizzicato', w(89), -8, 'he knew'); one('note/pizzicato', w(89) + .16, -8, 'he knew', seed=3)
put(creak(.35), w(93), -6, 'knot'); one('hit/metal', w(95), -11, 'hook')
# ---- the train ----
put(slide(w(108) + .5 - T1), T1 + .1, -11, 'they slide')
for i, t in enumerate(np.arange(T1 + .35, w(108) + .5, .29)): put(snapi(.4), t, -8 - 3 * (i % 2), 'ice breaks behind them'); one('ice/crack', t + .08, -11, 'ice breaks behind them', seed=i % 4 + 1)
one('pop/soft', w(108), -8, 'the bags'); one('land/soft', w(108) + 1.02, -5, 'on the snow'); one('crowd/cheer', w(108) + 1.05, -10, 'safe'); put(snapi(.7), w(108) + 1.1, -6, 'the last ice'); put(groan(1.4, 70), w(108) + 1.1, -6, 'the last ice')
one('whoosh/cloth', HAT - .1, -9, 'he takes off his hat'); one('note/felt_piano', w(116), -11, 'wrong'); one('note/glockenspiel', w(118), -12, 'the boy beams'); one('shine/air', w(118), -17, 'the boy beams'); one('whoosh/airy', w(119) - .1, -15, 'to us')
# ---- score: a thin nervous line on the ice; almost nothing for the look; low and slow while they wait; drums for the pull; warm at the end ----
score = np.zeros((n, 2)); T = np.arange(n) / SR
def note(t0, d, f, a):
    i = int(t0 * SR); t = np.arange(min(n - i, int(d * SR))) / SR; e = np.minimum(1, t / .06) * np.minimum(1, np.maximum(0, d - t) / .12); x = sum(np.sin(2 * np.pi * f * k * t * (1 + .0015 * s)) / k ** 1.5 for k in (1, 2, 3, 4) for s in (-1, 1)); score[i:i + len(t)] += (x * e * a)[:, None]
def pluck(t0, f, a, q=8):
    t = tt(.5); y = np.sin(2 * np.pi * f * t) * np.exp(-t * q) * np.minimum(1, t / .004) * .14 + np.sin(4 * np.pi * f * t) * np.exp(-t * q * 1.8) * .05; j = int(t0 * SR); y = y[:max(0, n - j)] * a; score[j:j + len(y)] += y[:, None]
def drum(c, t0, a): x = c.x if hasattr(c, 'x') else None; j = int(t0 * SR); y = x.T if x.shape[0] == 2 else x; y = y[:max(0, n - j)] * a; score[j:j + len(y)] += y
D2 = 73.42; semi = lambda k: D2 * 2 ** (k / 12); MAJ, MIN = [0, 4, 7, 12, 7, 4], [0, 7, 12, 3, 15, 7]
# from word, to word, root, kind
SEC = ((0, 13, 0, 'sneak'), (13, 23, 3, 'sneak'), (23, 30, 1, 'low'), (30, 37, 5, 'fun'), (37, 43, -4, 'low'), (43, 50, 0, 'chase'), (50, 60, -2, 'sneak'), (60, 65, 1, 'chase'), (65, 72, -5, 'low'), (78, 87, -2, 'sneak'), (87, 91, 0, 'low'), (91, 96, 3, 'sneak'), (96, 99, 5, 'chase'), (99, 103, 5, 'chase'), (103, 106, 8, 'chase'), (106, 109, 10, 'chase'), (109, 119, 5, 'warm'), (119, None, 0, 'warm'))
K, S_ = kick(), snap()
for a, b, k, kind in SEC:
    t0, t1 = (0 if a == 0 else w(a)), (DUR if b is None else w(b)); d = t1 - t0
    if kind in ('low', 'chase', 'warm'): note(t0, d, semi(k), .15 if kind != 'chase' else .11); note(t0, d, semi(k + 7), .05)
    s_ = {'fun': .19, 'low': .42, 'sneak': .27, 'chase': .155, 'warm': .31}[kind]; P_ = MAJ if kind in ('fun', 'warm') else MIN
    for i in range(max(1, int((d - .05) / s_))):
        if kind == 'sneak' and i % 4 == 3: continue
        pluck(t0 + i * s_, semi(k + (24 if kind != 'chase' else 12) + P_[i % 6]), 1.0, 8 if kind != 'sneak' else 16)
        if kind == 'chase': drum(K if i % 2 == 0 else S_, t0 + i * s_, .5 if i % 2 == 0 else .28)
note(w(72), w(76) - w(72), semi(-12), .07)
hush = np.ones(n)
for a, b in ((w(42) + .15, w(43) - .05), (w(12) - .16, w(12) - .01), (w(98) + .75, T1 - .04)): hush *= np.interp(T, [a - .05, a, b, b + .03], [1, .1, .1, 1])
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
fx = under(fx, 13, 22); score = under(score, 16, 14); rest = fx + score; mix = v + rest
gain = 10 ** ((-14 - lufs(mix)) / 20)
for _ in range(5):
    sf.write(out + '.pre.wav', mix * gain, SR, subtype='FLOAT'); subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', out + '.pre.wav', '-af', 'aresample=192000,alimiter=limit=0.78:attack=2:release=60:level=false,aresample=48000', '-c:a', 'pcm_s16le', out], check=True)
    d = -14 - lufs(sf.read(out, always_2d=True)[0])
    if abs(d) < .15: break
    gain *= 10 ** (d / 20)
os.remove(out + '.pre.wav'); rb = sosfilt(bs, rest.mean(1)); c = [(db(vb[int(q['s'] * SR):int(q['e'] * SR)]) - db(rb[int(q['s'] * SR):int(q['e'] * SR)]), q['w'], q['s']) for q in WD]; c.sort()
print(f'length {n / SR:.3f} s  master {lufs(sf.read(out, always_2d=True)[0]):.1f} LUFS  voice over the rest, per word: median {np.median([x[0] for x in c]):.1f} dB, lowest', [(round(a, 1), b, t) for a, b, t in c[:6]])
