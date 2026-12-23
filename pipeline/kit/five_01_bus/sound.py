"""The Five no. 1 "The bus": the whole sound track, keyed on words.json and on the tilt / climb times of story.js. Free tools only: earshot designs (offline)
+ our own metal groan, bells and thuds, synthesised here. The voice is untouched; effects and score dip under every word.
usage: python3 sound.py voice.wav words.json out.wav"""
import json, os, subprocess, sys
import numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import butter, sosfilt, resample_poly
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'audio'))
from realsfx import Mix, Clip, es, SR  # noqa: E402
voice, words, out = sys.argv[1:4]
WD = json.load(open(words))['words']; w = lambda i: WD[i]['s']; we = lambda i: WD[i]['e']
v, vsr = sf.read(voice, always_2d=True); v = resample_poly(v, SR, vsr, axis=0); v = np.repeat(v[:, :1], 2, 1); n = round(round(len(v) / SR * 30) / 30 * SR); v = np.pad(v, ((0, max(0, n - len(v))), (0, 0)))[:n]; DUR = n / SR
R = np.random.default_rng(4); m = Mix(DUR, seed=51)
filt = lambda x, lo, hi: sosfilt(butter(2, [lo, hi], 'bp', fs=SR, output='sos'), x)
clip = lambda x, name, pk=.5: Clip((x / (np.abs(x).max() + 1e-9) * pk).astype(np.float32), 'synth:' + name)
def one(name, t, db, kind, f=lambda c: c, seed=2, **kw): m.at(f(es(name, seed=seed, **kw)), max(0, t), db=db, kind=kind)
tt = lambda d: np.arange(int(d * SR)) / SR
st = lambda x: np.stack([x, x])
# ---- synth ----
def groan(d=1.2, f=62, up=1.5):   # big tin body under load: a slow stick-slip creak
    t = tt(d); ff = f * np.linspace(1, up, len(t)) * (1 + .05 * np.sin(2 * np.pi * 3.1 * t)); ph = np.cumsum(ff) / SR; saw = 2 * (ph % 1) - 1; x = sum(a * filt(saw, lo, hi) for a, lo, hi in ((1, 170, 260), (.9, 420, 560), (.5, 980, 1300))) * np.interp(t, [0, .12, d * .6, d], [0, 1, .8, 0]); return clip(st(x), 'metal groan').room(.15, .4)
def bell(f, d=.5): t = tt(d); return clip(st(sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t * q) for k, a, q in ((1, 1, 9), (2, .4, 14), (3.01, .2, 20))) * np.minimum(1, t / .002)), 'bell')
def thud(d=.5, f=70): t = tt(d); return clip(st(np.sin(2 * np.pi * (f * t + 14 * (1 - np.exp(-t * 18)))) * np.exp(-t * 9) + .2 * filt(R.standard_normal(len(t)), 300, 1500) * np.exp(-t * 40)), 'thud')
def put(c, t, db, kind): m.at(c, max(0, t), db=db, align='start', kind=kind)
# ---- place: wind over the drop ----
m.bed(es('wind/mountain', seed=2), 0, DUR, db=-17, fade=.05, kind='wind')
# ---- the see-saw: groans follow tilt(f) in story.js ----
for a, d, up, db in ((.05, 1.9, .8, -7), (w(28), 1.0, .6, -9), (w(61), .9, 1.6, -5), (w(70), .9, 1.7, -4), (w(78), 1.5, 1.9, -1), (w(88), .9, 1.8, -3), (w(98), 1.1, 1.8, -3), (w(107), 1.6, .6, -8), (w(120), .6, 1.2, -13), (w(128) + .1, 1.1, 1.8, -1), (w(138) + .28, 1.1, 1.8, -3)): put(groan(d, 60, up), a, db, 'groan')
for a in (.2, w(21), w(23) + .1, w(61) + .1, w(70) + .2, w(80), w(99) + .1): one('step/pebbles', a, -11, 'stones', seed=int(a) % 3 + 1)
# ---- feet ----
def feet(a, k, s, db, lp=2200): m.seq(lambda i: es('step/heels', seed=i % 3 + 1).lp(lp), [a + s * i for i in range(k)], db=db, kind='steps')
for q_ in (0, .07, .16): feet(w(27) + .05 + q_, 5, .19, -9, 1500 + 3000 * q_)
feet(w(107) + .1, 4, .26, -10, 1500); feet(w(138), 5, .2, -8, 2400)
# ---- moments ----
one('whoosh/airy', w(3) - .1, -13, 'push'); one('whoosh/airy', w(9), -14, 'along', seed=3); one('gasp/breath', w(17), -12, 'front in the air'); one('impact/deep', w(20), -8, 'wheel')
put(thud(), w(31) + .15, -3, 'level'); one('impact/deep', w(35), -9, 'it stops', seed=2)
one('timpani/hit', w(40), -10, 'two huge bags'); one('stab/chord', w(43), -9, 'drop them', f=lambda c: c.lp(2600)); put(bell(311, .6), w(50), -4, 'no'); one('cloth/rustle', w(50), -10, 'no')
for i, t in enumerate((w(52), w(53) + .03)): one('tick/glass', t, -2, 'hammer', seed=i + 1); put(thud(.25, 120), t, -5, 'hammer')
one('break/glass', w(55), 0, 'window'); one('impact/punch', w(55), -7, 'window')
# out of the window: cloth, a hop, a landing (same times as CLIMB in story.js)
for n_, (a, b, s) in enumerate(((w(57) - .12, w(59) + .42, 1), (w(66) - .12, w(68) + .4, 2), (w(74) - .2, w(75) + .5, 3), (w(119) - .12, w(121) + .45, 1), (w(122) - .05, w(124) + .35, 2))): one('cloth/rustle', a + .16 * (b - a), -9, 'climb', seed=s); one('whoosh/pass', a + .55 * (b - a) - .05, -13, 'hop', seed=s); one('land/soft', a + .78 * (b - a), -4, 'landing', seed=s)
one('impact/deep', w(62) + .1, -5, 'tip'); one('impact/deep', w(71) + .05, -3, 'tip more', seed=3); m.swell(es('riser/dark', seed=2), w(80), db=-8, kind='front goes down'); one('impact/deep', w(81), 1, 'down!', seed=2); one('gasp/breath', w(81) + .3, -9, 'gasp')
one('timpani/hit', w(84), -9, 'they understand')
for i in range(3): put(bell(523 - 90 * i, .3), w(88) + .05 + .1 * i, -7, 'one, two, three gone')
one('timpani/hit', w(93), -8, 'two left'); one('whoosh_big/deep', w(99), -9, 'lean out'); one('downlifter/air_fall', w(104) - .1, -11, 'falls')
one('cloth/rustle', w(108), -9, 'bags'); one('drop/sack', w(111) + .12, -1, 'bags down'); put(thud(.4, 60), w(111) + .12, -3, 'bags down'); one('drop/sack', w(114), -8, 'bags settle', seed=2)
put(thud(.6, 58), w(118) + .03, 0, 'level'); one('sigh/person', w(118) + .62, -8, 'breath out')
one('crowd/cheer', w(125) + .1, -15, 'safe', f=lambda c: c.trim(0, 1.3).fade(.1, .4)); one('note/glockenspiel', w(127), -10, 'safe')
one('whoosh_big/swell', w(128) + .55, -5, 'over the edge', seed=4); one('break/rock', w(128) + .75, -8, 'edge crumbles'); one('downlifter/air_fall', w(133), -8, 'gone')
one('impact/deep', w(136), -6, 'the bags!', seed=3); put(bell(415, .5), w(137), -6, 'no'); one('whoosh_big/swell', w(138) + .7, -8, 'again', seed=2); one('break/rock', w(138) + .95, -11, 'edge')
one('whoosh/airy', w(146) - .2, -12, 'push in'); one('cloth/rustle', w(147), -10, 'bags'); put(bell(659, .8), w(148) + .1, -5, 'wink')
# ---- score: a slow clock of low plucks over one held note; silence before the big moments ----
score = np.zeros((n, 2)); T = np.arange(n) / SR
def note(t0, d, f, a):
    i = int(t0 * SR); t = np.arange(min(n - i, int(d * SR))) / SR; e = np.minimum(1, t / .06) * np.minimum(1, (d - t) / .12); x = sum(np.sin(2 * np.pi * f * k * t * (1 + .0015 * s)) / k ** 1.5 for k in (1, 2, 3, 4) for s in (-1, 1)); score[i:i + len(t)] += (x * e * a)[:, None]
D2 = 73.42; semi = lambda k: D2 * 2 ** (k / 12)
SEC = ((0, 14, 0), (14, 26, 1), (26, 36, 3), (36, 51, -2), (51, 63, 0), (63, 76, 1), (76, 92, 3), (92, 105, -4), (105, 115, 1), (119, 128, 5), (128, 137, -4), (137, 143, 0), (143, None, 5))
for a, b, k in SEC:
    t0, t1 = (0 if a == 0 else w(a)), (DUR if b is None else w(b)); d = t1 - t0; note(t0, d, semi(k), .15); note(t0, d, semi(k + 7), .06); s_ = .25 if a in (26, 76, 128) else .375
    for i in range(int((d - .1) / s_)):
        f = semi(k + 24 + [0, 7, 12, 3, 15, 7][i % 6]); t = tt(.5); y = np.sin(2 * np.pi * f * t) * np.exp(-t * 8) * np.minimum(1, t / .004) * .14 + np.sin(4 * np.pi * f * t) * np.exp(-t * 14) * .04; j = int((t0 + i * s_) * SR); y = y[:max(0, n - j)]; score[j:j + len(y)] += y[:, None]
hush = np.ones(n)
for a, b in ((w(35) + .1, w(36) - .1), (w(50) - .2, w(50)), (w(117) + .3, w(118)), (w(118) + .15, w(119) - .1), (w(136) + .2, w(137))): hush *= np.interp(T, [a - .05, a, b, b + .03], [1, .08, .08, 1])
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
