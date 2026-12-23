"""Number 4 "The balloon": the whole sound track, keyed on words.json and on the picture (times below match story.js). Free tools only:
earshot designs (offline renders) + our own wind, sea, splashes, creaking ropes, a sputtering burner and paper bags, synthesised here.
The voice is untouched; effects and score dip under every word. The wind rises while it falls; a held breath before the last rope; warm and wide at the end.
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
CHAIR, CUT = w(26) + .1, w(100) + .24   # as in story.js
SPL, SEA = w(28) + .24, w(103) - .06 - .12 + .64
# ---- synth ----
def noise(d, lo, hi, env): t = tt(d); return filt(R.standard_normal((2, len(t))), lo, hi) * env(t)
def sea(d): return clip(noise(d, 160, 2200, lambda t: .6 + .4 * np.sin(2 * np.pi * t / 3.7) ** 2), 'sea')
def splash(d=1.1, k=1.): t = tt(d); return clip(noise(d, 350 / k, 7000, lambda t: np.minimum(1, t / .012) * np.exp(-t * 5.5)) + .8 * noise(d, 70, 420, lambda t: np.exp(-t * 9)) * 2 + .25 * noise(d, 1500, 6000, lambda t: np.exp(-((t - .38) / .16) ** 2)), 'splash')
def creak(d=.34, f0=210): t = tt(d); f = f0 * (1 + .25 * t / d + .04 * np.sin(2 * np.pi * 9 * t)); p = 2 * np.pi * np.cumsum(f) / SR; g = (np.sin(2 * np.pi * np.cumsum(38 + 20 * t / d) / SR) > .2) * 1.; return clip(st(filt((np.sign(np.sin(p)) * .4 + np.sin(2.7 * p) * .4) * (.35 + .65 * g) * np.sin(np.pi * t / d) ** .6, 160, 2600)), 'rope creaks')
def burner(d): t = tt(d); return clip(noise(d, 90, 900, lambda t: np.clip(.35 + .65 * np.sin(2 * np.pi * 5.3 * t) * np.sin(2 * np.pi * 3.1 * t + 1), .05, 1)), 'weak burner')
def saw(d=.13): t = tt(d); return clip(noise(d, 1800, 6500, lambda t: np.sin(np.pi * t / d) * (.4 + .6 * (np.sin(2 * np.pi * 120 * t) > 0))), 'cutting')
def snapr(): t = tt(.35); return clip(noise(.35, 700, 7000, lambda t: np.exp(-t * 55)) + st(np.sin(2 * np.pi * (190 * t - 160 * t * t)) * np.exp(-t * 12)) * .7, 'rope snaps')
def kick(f=62, d=.3): t = tt(d); return clip(st(np.sin(2 * np.pi * (f * t + 26 * (1 - np.exp(-t * 34)) / 34 * 3)) * np.exp(-t * 13)), 'drum')
def snap(d=.12): t = tt(d); return clip(st(filt(R.standard_normal(len(t)), 700, 4200) * np.exp(-t * 42)), 'drum, light')
def bagr(d=.16): t = tt(d); return clip(filt(R.standard_normal((2, len(t))), 1800, 7000) * np.exp(-t * 20) * (np.abs(np.sin(2 * np.pi * 37 * t)) ** .5), 'paper bags')
def bird(d=.16, f0=2600): t = tt(d); p = 2 * np.pi * np.cumsum(f0 * (1 + .25 * np.sin(2 * np.pi * 11 * t))) / SR; return clip(st(np.sin(p) * np.sin(np.pi * t / d)), 'bird').room(.4, .7)
def put(c, t, db, kind): m.at(c, max(0, t), db=db, align='start', kind=kind)
# ---- places ----
m.bed(es('wind/open', seed=5), 0, w(29), db=-19, fade=.05, kind='wind, falling'); m.bed(es('wind/open', seed=3), w(29), w(96), db=-25, fade=.4, kind='wind'); m.bed(es('wind/open', seed=5), w(106), w(117), db=-18, fade=.3, kind='wind, rising'); m.bed(es('wind/open', seed=2), w(117), DUR, db=-28, fade=.4, kind='wind, soft')
m.bed(sea(8), 0, w(106), db=-25, fade=.3, kind='sea'); m.bed(sea(8), w(36), w(40), db=-19, fade=.3, kind='sea, very near'); m.bed(sea(8), w(123), DUR, db=-28, fade=.4, kind='beach'); m.bed(burner(6), 0, w(17), db=-24, fade=.1, kind='weak burner'); m.bed(burner(6), w(36), w(47), db=-25, fade=.2, kind='weak burner')
for t, f in ((.3, 190), (w(5), 230), (w(12), 200), (w(37), 180), (w(46), 220), (w(73), 240), (w(76), 200), (w(92), 260), (w(95), 220), (w(113), 230), (w(116), 200)): put(creak(f0=f), t, -14, 'rope creaks')
# ---- moments ----
one('impact/deep', .02, -5, 'it falls'); one('downlifter/air_fall', .05, -9, 'it falls'); one('whoosh_big/gust', w(3) - .1, -11, 'it falls'); one('gasp/breath', w(10), -14, 'five people')
one('whoosh/airy', w(11) - .1, -14, 'only water'); one('timpani/hit', w(16), -10, 'only water')
for i, t in enumerate((w(17) + .05, w(18) - .05, w(19) - .05, w(20) - .05, w(20) + .18)): one('whoosh/cloth', t - .04, -9, 'thrown out', seed=i % 3 + 1); put(splash(.8, .8), t + .85, -15, 'thrown out: splash')
one('drop/sack', w(22), -8, 'sand'); put(splash(1., 1.1), w(22) + .75, -13, 'sand: splash')
for i in range(3): one('pop/soft', w(24) + .08 * i, -11, 'food', seed=i + 1)
put(splash(.7, .7), w(24) + .7, -16, 'food: splash'); one('whoosh/cloth', CHAIR - .05, -7, 'the chair', seed=2); one('whoosh/pass', CHAIR + .1, -10, 'the chair'); put(splash(1.3, 1.3), SPL, -4, 'the chair: splash'); one('impact/deep', SPL, -8, 'the chair: splash', seed=2)
put(bagr(.3), w(32), -8, 'bags'); one('note/pizzicato', w(32), -11, 'bags'); one('stab/chord', w(35), -9, 'no', f=lambda c: c.lp(2400)); put(bagr(.25), w(35) + .05, -9, 'bags')
one('downlifter/air_fall', w(37), -11, 'still falling'); one('impact/deep', w(39), -6, 'still falling', seed=3); one('timpani/hit', w(46), -7, 'jump')
for i, s_ in ((49, 1), (57, 2), (64, 3)): one('note/pizzicato', w(i), -9, 'a look', seed=s_)
one('timpani/hit', w(53) + .05, -10, 'the old man'); put(bagr(.25), w(60), -8, 'bags'); one('impact/deep', w(66), -3, 'you', seed=3)
one('hit/wood', w(72) + .35, -10, 'she steps up'); one('whoosh/airy', w(76) - .1, -13, 'on the edge'); one('impact/deep', w(79) + .28, -11, "I'll do it", seed=2)
one('stab/chord', w(80), -8, 'wait', f=lambda c: c.lp(2800), seed=2); one('note/glockenspiel', w(87), -10, 'an idea'); one('note/glockenspiel', w(87) + .12, -11, 'an idea', seed=2)
m.seq(lambda i: es('whoosh/cloth', seed=i % 3 + 1), list(np.arange(w(88), w(92), .2)), db=-13, kind='climbing'); put(bagr(.3), w(93), -7, 'bags on her arms'); put(bagr(.2), w(94), -9, 'bags on her arms')
m.seq(lambda i: saw(), list(np.arange(w(98) - .3, CUT - .05, .14)), db=-9, kind='cutting'); put(snapr(), w(98) - .25, -8, 'first rope'); put(snapr(), CUT, 0, 'last rope'); one('impact/deep', CUT + .03, -5, 'last rope')
one('downlifter/air_fall', w(101), -7, 'the basket falls'); one('whoosh_big/swell', w(102) - .1, -9, 'the basket falls'); put(splash(1.6, 1.8), SEA, 0, 'the basket: splash'); one('impact/deep', SEA, -3, 'the basket: splash', seed=3)
m.swell(es('riser/air', seed=2), w(109), db=-9, kind='up'); one('whoosh_big/gust', w(108), -7, 'up'); one('whoosh_fast/whistle', w(110) - .1, -13, 'up'); one('crowd/cheer', w(110), -15, 'up')
one('note/pizzicato', w(113), -11, 'hanging'); one('note/pizzicato', w(116), -11, 'hanging', seed=2); one('gasp/breath', w(119), -11, 'he sees it'); one('whoosh/airy', w(121) + .1, -10, 'the clouds open'); one('shine/air', w(122), -11, 'land'); one('impact/deep', w(122), -8, 'land')
for t in (w(123) + .1, w(127), w(129) + .6, w(131)): put(bird(f0=2500 + 300 * R.random()), t, -20, 'birds'); put(bird(f0=2900), t + .2, -21, 'birds')
put(bagr(.3), w(129), -5, 'bags'); one('note/pizzicato', w(129) + .02, -8, 'bags'); one('note/glockenspiel', w(133), -11, 'would you')
# ---- score: tight strings while it falls, plucks for the looks, drums for the climb, wide and warm once it rises ----
score = np.zeros((n, 2)); T = np.arange(n) / SR
def note(t0, d, f, a):
    i = int(t0 * SR); t = np.arange(min(n - i, int(d * SR))) / SR; e = np.minimum(1, t / .06) * np.minimum(1, np.maximum(0, d - t) / .12); x = sum(np.sin(2 * np.pi * f * k * t * (1 + .0015 * s)) / k ** 1.5 for k in (1, 2, 3, 4) for s in (-1, 1)); score[i:i + len(t)] += (x * e * a)[:, None]
def pluck(t0, f, a, q=8):
    t = tt(.5); y = np.sin(2 * np.pi * f * t) * np.exp(-t * q) * np.minimum(1, t / .004) * .14 + np.sin(4 * np.pi * f * t) * np.exp(-t * q * 1.8) * .05; j = int(t0 * SR); y = y[:max(0, n - j)] * a; score[j:j + len(y)] += y[:, None]
def drum(c, t0, a): x = c.x; j = int(t0 * SR); y = x.T if x.shape[0] == 2 else x; y = y[:max(0, n - j)] * a; score[j:j + len(y)] += y
D2 = 73.42; semi = lambda k: D2 * 2 ** (k / 12); MAJ, MIN = [0, 4, 7, 12, 7, 4], [0, 7, 12, 3, 15, 7]
SEC = ((0, 11, 0, 'chase'), (11, 17, -2, 'low'), (17, 29, 3, 'chase'), (29, 36, 0, 'sneak'), (36, 40, -4, 'chase'), (40, 47, -4, 'low'), (47, 66, 0, 'sneak'), (66, 67, -4, 'low'), (67, 80, -2, 'low'), (80, 83, 1, 'chase'), (83, 88, 3, 'sneak'), (88, 96, 5, 'chase'), (96, 100, 0, 'low'), (103, 106, -4, 'low'), (106, 117, 5, 'fly'), (117, 122, 7, 'sneak'), (122, 130, 5, 'warm'), (130, None, 0, 'warm'))
K, S_ = kick(), snap()
for a, b, k, kind in SEC:
    t0, t1 = (0 if a == 0 else w(a)), (DUR if b is None else w(b)); d = t1 - t0
    if kind != 'sneak': note(t0, d, semi(k), .15 if kind not in ('chase', 'fly') else .11); note(t0, d, semi(k + 7), .05)
    s_ = {'low': .42, 'sneak': .27, 'chase': .165, 'fly': .15, 'warm': .29}[kind]; P_ = MAJ if kind in ('fly', 'warm') else MIN
    for i in range(max(1, int((d - .05) / s_))):
        if kind == 'sneak' and i % 4 == 3: continue
        pluck(t0 + i * s_, semi(k + (24 if kind not in ('chase', 'fly') else 12) + P_[i % 6]), 1.0, 8 if kind != 'sneak' else 16)
        if kind in ('chase', 'fly'): drum(K if i % 2 == 0 else S_, t0 + i * s_, .45 if i % 2 == 0 else .24)
hush = np.ones(n)
for a, b in ((w(35) - .2, w(35)), (CUT - .12, CUT)): hush *= np.interp(T, [a - .05, a, b, b + .03], [1, .1, .1, 1])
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
fx = under(fx, 13, 22); score = under(score, 16, 14)
rest = fx + score; mix = v + rest
gain = 10 ** ((-14 - lufs(mix)) / 20)
for _ in range(5):
    sf.write(out + '.pre.wav', mix * gain, SR, subtype='FLOAT'); subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', out + '.pre.wav', '-af', 'aresample=192000,alimiter=limit=0.78:attack=2:release=60:level=false,aresample=48000', '-c:a', 'pcm_s16le', out], check=True)
    d = -14 - lufs(sf.read(out, always_2d=True)[0])
    if abs(d) < .15: break
    gain *= 10 ** (d / 20)
os.remove(out + '.pre.wav'); rb = sosfilt(bs, rest.mean(1)); c = [(db(vb[int(q['s'] * SR):int(q['e'] * SR)]) - db(rb[int(q['s'] * SR):int(q['e'] * SR)]), q['w'], q['s']) for q in WD]; c.sort()
print(f'length {n / SR:.3f} s  master {lufs(sf.read(out, always_2d=True)[0]):.1f} LUFS  voice over the rest, per word: median {np.median([x[0] for x in c]):.1f} dB, lowest', [(round(a, 1), b, t) for a, b, t in c[:6]])
