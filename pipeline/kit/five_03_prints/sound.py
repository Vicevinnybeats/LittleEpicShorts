"""The Five, number 3 (footprints): the whole sound track, keyed on words.json and on the picture (moments below match story.js). Free tools only:
earshot designs (offline renders) + our own wind, snow steps, boards, wood creaks and score, synthesised here.
Sound story: soft wind and crunching snow outside, a warm quiet room; after "he is still in here" the room gets a low drone; a creak above; near silence for the eyes.
usage: python3 sound.py voice.wav words.json out.wav"""
import json, os, subprocess, sys
import numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import butter, sosfilt, resample_poly
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'audio'))
from realsfx import Mix, Clip, es, SR  # noqa: E402
voice, words, out = sys.argv[1:4]
WD = json.load(open(words))['words']; w = lambda i: WD[i]['s']; we = lambda i: WD[i]['e']
v, vsr = sf.read(voice, always_2d=True); v = resample_poly(v, SR, vsr, axis=0); v = np.repeat(v[:, :1], 2, 1); n = round(round(len(v) / SR * 30) / 30 * SR); v = np.pad(v, ((0, max(0, n - len(v))), (0, 0)))[:n]; DUR = n / SR
R = np.random.default_rng(5); m = Mix(DUR, seed=53)
filt = lambda x, lo, hi: sosfilt(butter(2, [lo, hi], 'bp', fs=SR, output='sos'), x)
clip = lambda x, name, pk=.5: Clip((x / (np.abs(x).max() + 1e-9) * pk).astype(np.float32), 'synth:' + name)
def one(name, t, db, kind, f=lambda c: c, seed=2, **kw): m.at(f(es(name, seed=seed, **kw)), max(0, t), db=db, kind=kind)
tt = lambda d: np.arange(int(d * SR)) / SR
st = lambda x: np.stack([x, x])
# ---- synth ----
def wind(d, seed=1, lo=120, hi=900): r = np.random.default_rng(seed); k = int(d * SR); t = np.arange(k) / SR; a = filt(r.standard_normal((2, k)), lo, hi); b = filt(r.standard_normal((2, k)), 500, 1100); g = .55 + .3 * np.sin(2 * np.pi * .23 * t + seed) + .15 * np.sin(2 * np.pi * .61 * t); return clip(a * g + .5 * b * g ** 3, 'wind')
def crunch(seed=1, d=.24, dark=0):   # a boot pressing into dry snow: many small grains, two waves (heel, sole)
    r = np.random.default_rng(seed); t = tt(d); e = np.exp(-((t - .035) / .025) ** 2) + .8 * np.exp(-((t - .13) / .045) ** 2); g = (r.random((2, len(t))) < .06) * r.standard_normal((2, len(t))); x = filt(g, 700, 5200 if not dark else 2400) * e; x[0] += .25 * np.sin(2 * np.pi * 90 * t) * np.exp(-t * 30) * np.abs(x[1]).max(); x[1] += .25 * np.sin(2 * np.pi * 90 * t) * np.exp(-t * 30) * np.abs(x[1]).max(); return clip(x, 'snow step')
def creak(d=.8, f=210, seed=1):   # old boards: a slipping, stuttering tone
    r = np.random.default_rng(seed); t = tt(d); rate = 26 + 16 * np.sin(np.pi * t / d) + 4 * np.interp(t, np.linspace(0, d, 9), r.standard_normal(9)); p = np.cumsum(rate) / SR; saw = (p % 1); x = np.exp(-saw * 9) * np.sin(2 * np.pi * f * (1 + .1 * t / d) * saw / rate * 1.0 * (1 + 0)) ; x += .6 * np.exp(-saw * 12) * np.sin(2 * np.pi * f * 2.7 * saw / rate); x *= np.minimum(1, t / .05) * np.minimum(1, (d - t) / .15); return clip(st(x), 'boards creak').room(.25, .5)
def slide(d=.9): t = tt(d); x = filt(R.standard_normal((2, len(t))), 160, 900) * (.6 + .4 * np.sin(2 * np.pi * 13 * t + 2 * np.sin(5 * t))) * np.minimum(1, t / .08) * np.minimum(1, (d - t) / .2); return clip(x, 'the lid slides').room(.3, .6)
def put(c, t, db, kind): m.at(c, max(0, t), db=db, align='start', kind=kind)
def snow(a, k, step, db, sd=0, dark=0): [put(crunch(sd + i, dark=dark), a + i * step, db, 'snow step') for i in range(k)]
# ---- places: (first word, inside?) ----
CH = [(0, 0), (19, 1), (39, 0), (81, 1), (None, 1)]
for k_ in range(4):
    a = 0 if k_ == 0 else w(CH[k_][0]) - .05; b = DUR if k_ == 3 else w(CH[k_ + 1][0]) - .05; ins = CH[k_][1]
    if ins: m.bed(wind(b - a + 1, 13 + k_).lp(380), a, b, db=-22, fade=.05, kind='wind outside'); m.bed(es('room_tone/quiet', seed=2), a, b, db=-24, fade=.05, kind='room')
    else: m.bed(wind(b - a + 1, 3 + k_), a, b, db=-15, fade=.05, kind='wind')
# ---- outside ----
one('impact/deep', w(4), -7, 'five of them'); one('gasp/breath', w(9), -11, 'he sees them'); one('whoosh/airy', w(12) - .2, -13, 'along the prints'); snow(w(12), 3, .27, -9, 1)
one('whoosh/pass', w(17) - .1, -13, 'they walk out'); one('downlifter/air_fall', w(21), -14, 'nobody')
for i, a in enumerate((25, 27, 29, 32)): one('pop/soft', w(a) - .05, -7, 'count', seed=i + 1); one('whoosh/pass', w(a) - .14, -15, 'count', seed=i + 1)
one('pop/soft', w(36), -7, 'count'); one('stab/chord', w(38), -9, 'five', f=lambda c: c.lp(2400))
one('timpani/hit', w(40), -10, 'who left'); snow(w(39) + .15, 3, .25, -8, 11); snow(w(42), 5, .25, -8, 21); snow(w(46), 5, .25, -9, 31)
one('impact/deep', w(55) - .02, -4, 'they stop', seed=3); one('downlifter/air_fall', w(55), -13, 'they stop')
snow(w(56) - .02, 3, .3, -9, 41, 1); one('cloth/rustle', w(60), -12, 'he bends'); m.swell(es('riser/dark', seed=2), w(67), db=-9, kind='his face'); one('impact/swell', w(67) - .05, -8, 'white')
one('timpani/hit', w(70), -10, 'nobody walked out')
# ---- the night before ----
one('whoosh_big/deep', w(71) - .2, -9, 'the night'); snow(w(71) + .05, 4, .33, -5, 51, 1); one('impact/deep', w(74) - .02, 0, 'backwards', seed=2); snow(w(74) + .1, 3, .3, -7, 61, 1); put(creak(.6, 240, 3), w(74) + 1.0, -9, 'the door')
one('gasp/breath', w(77), -9, 'in here', seed=3); one('impact/deep', w(80), -3, 'here', seed=3)
# ---- the search ----
one('cloth/rustle', w(81), -10, 'under the bed'); one('whoosh/airy', w(81) - .1, -13, 'down'); put(creak(.7, 300, 5), w(86), -8, 'behind the door'); one('sigh/person', w(91) + .3, -10, 'nobody')
one('whoosh/airy', w(94) - .1, -13, 'table'); one('timpani/hit', w(96), -9, 'the table')
for i in range(2): one('pop/soft', w(97 + i), -8, 'five people')
one('impact/swell', w(101) - .1, -7, 'six'); one('impact/deep', w(101), -2, 'six cups', seed=2)
m.at(clip(filt(R.standard_normal((2, int(2.2 * SR))), 2500, 7000), 'steam').fade(.3, .6), w(102), db=-24, align='start', kind='steam'); one('gasp/breath', w(108), -8, 'hot', seed=3); one('stab/chord', w(108), -8, 'hot', f=lambda c: c.lp(1800))
# ---- above ----
put(creak(1.0, 170, 7), w(110) - .1, -4, 'boards above'); put(slide(.7), w(112) - .05, -3, 'the lid'); one('impact/deep', w(112), -4, 'it moves', seed=3)
put(creak(.8, 140, 9), w(113) + .35, -7, 'boards above'); put(slide(.9), w(114), -8, 'the lid')
m.seq(lambda i: es('heart/beat', seed=1), [w(113) + .62 * i for i in range(6)], db=-6, kind='heart')
one('impact/deep', w(118) + .1, 1, 'eyes', seed=3); one('whoosh_big/swell', DUR - .75, -9, 'into the dark and back out into the snow', seed=4)
# ---- score: a slow clock of low plucks over one held note; silence before the big moments ----
score = np.zeros((n, 2)); T = np.arange(n) / SR
def note(t0, d, f, a):
    i = int(t0 * SR); t = np.arange(min(n - i, int(d * SR))) / SR; e = np.minimum(1, t / .06) * np.minimum(1, (d - t) / .12); x = sum(np.sin(2 * np.pi * f * k * t * (1 + .0015 * s)) / k ** 1.5 for k in (1, 2, 3, 4) for s in (-1, 1)); score[i:i + len(t)] += (x * e * a)[:, None]
D2 = 73.42; semi = lambda k: D2 * 2 ** (k / 12)
SEC = ((0, 16, 0), (16, 23, -2), (23, 39, 3), (39, 51, 0), (51, 56, -4), (56, 68, 1), (68, 71, 0), (71, 75, -5), (75, 81, -4), (81, 92, 0), (92, 97, -2), (97, 102, 1), (102, 109, -4), (109, 116, -5), (116, None, -7))
for a, b, k in SEC:
    t0, t1 = (0 if a == 0 else w(a)), (DUR if b is None else w(b)); d = t1 - t0; note(t0, d, semi(k), .15); note(t0, d, semi(k + 7), .06); s_ = .25 if a in (23, 81) else .375
    for i in range(int((d - .1) / s_)):
        f = semi(k + 24 + [0, 7, 12, 3, 15, 7][i % 6]); t = tt(.5); y = np.sin(2 * np.pi * f * t) * np.exp(-t * 8) * np.minimum(1, t / .004) * .14 + np.sin(4 * np.pi * f * t) * np.exp(-t * 14) * .04; j = int((t0 + i * s_) * SR); y = y[:max(0, n - j)]; score[j:j + len(y)] += y[:, None]
hush = np.ones(n)
for a, b in ((w(55) - .2, w(55)), (w(74) - .25, w(74) - .02), (w(101) - .25, w(101)), (w(115) + .3, w(118) + .08)): hush *= np.interp(T, [a - .05, a, b, b + .03], [1, .08, .08, 1])
# ---- mix ----
tmp = out + '.fx.wav'; m.write(tmp); fx, _ = sf.read(tmp, always_2d=True); os.remove(tmp); fx = np.pad(fx, ((0, max(0, n - len(fx))), (0, 0)))[:n] * np.interp(hush, [0, 1], [.2, 1])[:, None]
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
