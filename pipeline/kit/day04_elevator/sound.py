"""Day 4 "The elevator": the whole sound track, keyed on words.json and on the picture (door/number times below match story.js). Free tools only:
earshot designs (offline renders) + our own ding, sliding doors, motor hum, number blip, dead button and shimmer, synthesised here.
The voice is untouched; effects and score dip under every word. The hum and the score run on into frame 0, so the loop has no gap.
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
# ---- synth ----
def bell(f, d=1.4): t = tt(d); return sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t * q) for k, a, q in ((1, 1, 3.2), (2.0, .45, 5), (3.01, .22, 8), (5.4, .1, 16))) * np.minimum(1, t / .002)
def ding(): x = np.zeros(int(1.9 * SR)); a, b = bell(1174.7), bell(880.0); x[:len(a)] += a; i = int(.17 * SR); x[i:i + len(b)] += .9 * b; return clip(st(x), 'elevator ding').room(.2, .5)
def doors(d, close=0):   # two metal panels: a soft rolling rumble, then a felt stop
    t = tt(d + .25); e = np.interp(t, [0, .08, d * .75, d, d + .25], [0, 1, .8, .25, 0]); x = filt(R.standard_normal((2, len(t))), 180, 1500) * e * (.75 + .25 * np.sin(2 * np.pi * 17 * t)); x += .25 * filt(R.standard_normal((2, len(t))), 2500, 6000) * e
    i = int((d - .02) * SR); q = tt(.2); j = min(len(q), len(t) - i); x[:, i:i + j] += (np.sin(2 * np.pi * 78 * q) * np.exp(-q * 30) * (.9 if close else .45))[:j]; return clip(x, 'sliding doors')
def blip(f0, f1, d=.42): t = tt(d); a = np.sin(2 * np.pi * f0 * t) * np.exp(-t * 16); b = np.sin(2 * np.pi * f1 * t) * np.exp(-t * 9); i = int(.1 * SR); x = a.copy(); x[i:] += b[:len(b) - i]; return clip(st(x * np.minimum(1, t / .003)), 'number blip')
def dead(s=1): t = tt(.12); return clip(st(np.sin(2 * np.pi * 150 * s * t) * np.exp(-t * 60) + filt(R.standard_normal(len(t)), 900, 2600) * np.exp(-t * 130) * .7), 'dead button')
def hum(d):   # motor and fan: whole cycles, steady
    t = tt(d); x = sum(a * np.sin(2 * np.pi * f * t + p) for f, a, p in ((60, 1, 0), (120, .5, 1), (180, .22, 2), (240, .12, .5))); return clip(st(x * (1 + .08 * np.sin(2 * np.pi * .5 * t))) + filt(R.standard_normal((2, len(t))), 150, 600) * .5, 'motor hum')
def shimmer(d=1.7):   # glass wind for the walk-through
    t = tt(d); x = np.zeros(len(t)); fs = [1046.5, 1244.5, 1568, 1864.7, 2093, 2489, 3136]
    for i in range(34): a = R.uniform(0, d * .75); f = fs[int(R.integers(0, 7))]; e = np.clip(t - a, 0, None); x += np.sin(2 * np.pi * f * (t + .002 * np.sin(2 * np.pi * 5 * t))) * np.exp(-e * 7) * (t >= a) * np.minimum(1, e / .01) * R.uniform(.3, 1)
    return clip(st(x), 'shimmer').room(.5, .9)
def put(c, t, db, kind): m.at(c, max(0, t), db=db, align='start', kind=kind)
# ---- places: hum in the car, stops at each floor ----
m.bed(hum(8), 0, DUR, db=-20, fade=.01, kind='motor hum'); m.bed(es('room_tone/quiet', seed=2), 0, DUR, db=-24, fade=.01, kind='room')
# ---- doors, dings, numbers (the same moments as story.js) ----
put(doors(1.5, 0), w(8), -15, 'doors start to close')
for a, b in ((45, 47), (68, 71), (94, 96)): put(ding(), w(a) - .02, -3, 'ding'); put(doors(.55), w(a) + .12, -8, 'doors open')
for a in (54, 77): put(doors(.95, 1), w(a), -14, 'doors close')
put(blip(740, 554), w(53), -4, '4 to 3'); put(blip(740, 494), w(76) + .04, -4, '3 to 2'); put(blip(698, 440), w(102), -2, '2 to 1'); put(blip(466, 233, .8), w(138), 1, '1 to 0')
put(blip(880, 880, .3), w(11), -9, 'four')
# ---- feet: every rider has steps, he never has ----
heel = lambda a, k, s, db, lp=2600, sd=0: m.seq(lambda i: es('step/heels', seed=(i + sd) % 3 + 1).lp(lp), [a + s * i for i in range(k)], db=db, kind='steps')
heel(w(46), 4, .24, -11, 1500); heel(w(69), 6, .25, -9, 3000); heel(w(95), 4, .27, -12, 1200); heel(w(120), 4, .26, -5, 3500); heel(w(126) + .1, 3, .28, -9, 3500); heel(w(127) + 1.0, 3, .26, -11, 3500); heel(w(149), 3, .27, -11, 3000)
for a, s in ((w(157), 1), (w(157) + .12, 2)): heel(a, 6, .22, -12, 2200, s)
m.seq(lambda i: es('step/heels', seed=2).lp(500).trim(0, .12), [w(96) + .27 * i for i in range(3)], db=-9, kind='cane')
# ---- moments ----
one('whoosh/airy', w(3) - .1, -13, 'push'); one('whoosh/airy', w(16) - .2, -14, 'orbit', seed=3); one('impact/deep', w(18), -6, 'not real'); one('whoosh/airy', w(23) - .2, -13, 'pull back')
for a, s in ((27, 1), (29, 2), (34, 3), (37, 4)): one('whoosh/pass', w(a) - .12, -13, 'suspect', seed=s)
one('impact/swell', w(41), -9, 'red')
for i in range(4): put(clip(st(bell(1318.5 if i < 3 else 1760, .35)) * np.exp(-tt(.35) * 14), 'tick'), w(44) + .02 + .33 * i, -3, 'pick: tick'); one('pop/soft', w(44) + .02 + .33 * i, -8, 'pick')
for i, x in enumerate((w(59) + .1, w(61) + .05, w(63), w(64), w(64) + .22, w(65) + .1, w(66), w(66) + .22)): put(dead(1 + .04 * (i % 3)), x, -3, 'his button: only a dull click')
one('pop/soft', w(67), -10, 'weird'); one('whoosh/airy', w(83) - .15, -15, 'hi'); one('downlifter/air_fall', w(93) - .1, -13, 'ignored')
m.swell(es('riser/dark', seed=4), w(102) - .06, db=-9, kind='and the screen says'); one('impact/deep', w(102) + .02, -3, 'one', seed=3)
one('timpani/hit', w(107), -11, 'two of you'); one('stab/chord', w(115), -7, 'her!', f=lambda c: c.lp(2600)); one('cloth/rustle', w(117), -10, 'she turns'); one('whoosh_big/deep', w(121) - .15, -9, 'she comes')
m.swell(es('riser/dark', seed=2), w(126) + .55, db=-6, kind='then')
HIT = round((w(126) - .05) * 30) / 30 + 1.0
one('whoosh_big/swell', HIT - .3, -8, 'through him', seed=4); put(shimmer(), HIT - .12, -7, 'ripple'); one('gasp/breath', HIT + .75, -10, 'gasp')
put(doors(.75, 1), w(131) + .1, -5, 'doors close'); one('impact/deep', w(133) + .35, -9, 'shut', seed=2); one('impact/deep', w(138) + .02, 1, 'zero', seed=3); one('shutdown/fall', w(138) + .2, -11, 'zero')
one('gasp/breath', w(138) + .5, -13, 'he turns', seed=3); one('shine/sweep', w(141), -17, 'mirror'); one('impact/deep', w(147), -5, 'nobody', seed=2); one('downlifter/air_fall', w(148) - .1, -12, 'nobody')
one('timpani/hit', w(152), -10, 'never her'); put(shimmer(1.2), w(155) - .02, -9, 'ripple'); one('impact/deep', w(155) + .02, 1, 'it was you')
put(ding(), w(156) - .02, -5, 'ding'); put(doors(.7), w(156) + .1, -9, 'doors open')
for i in range(4): put(blip(554 + 80 * i, 659 + 90 * i, .22), w(160) + .12 + .17 * i, -6, 'counting up')
# ---- score: a slow clock of low plucks over one held note; silence before the big moments ----
score = np.zeros((n, 2)); T = np.arange(n) / SR
def note(t0, d, f, a):
    i = int(t0 * SR); t = np.arange(min(n - i, int(d * SR))) / SR; e = np.minimum(1, t / .06) * np.minimum(1, (d - t) / .12); x = sum(np.sin(2 * np.pi * f * k * t * (1 + .0015 * s)) / k ** 1.5 for k in (1, 2, 3, 4) for s in (-1, 1)); score[i:i + len(t)] += (x * e * a)[:, None]
D2 = 73.42; semi = lambda k: D2 * 2 ** (k / 12)
SEC = ((0, 12, 0), (12, 27, -2), (27, 42, 1), (42, 45, 3), (45, 58, 0), (58, 68, -4), (68, 81, 0), (81, 94, -2), (94, 103, -4), (103, 116, 1), (116, 126, 3), (131, 139, -4), (139, 149, -5), (149, 156, 1), (156, None, 0))
for a, b, k in SEC:
    t0, t1 = (0 if a == 0 else w(a)), (DUR if b is None else w(b)); d = t1 - t0; note(t0, d, semi(k), .15); note(t0, d, semi(k + 7), .06); s_ = .25 if a in (42, 103, 116) else .375
    for i in range(int((d - .1) / s_)):
        f = semi(k + 24 + [0, 7, 12, 3, 15, 7][i % 6]); t = tt(.5); y = np.sin(2 * np.pi * f * t) * np.exp(-t * 8) * np.minimum(1, t / .004) * .14 + np.sin(4 * np.pi * f * t) * np.exp(-t * 14) * .04; j = int((t0 + i * s_) * SR); y = y[:max(0, n - j)]; score[j:j + len(y)] += y[:, None]
hush = np.ones(n)
for a, b in ((w(102) - .3, w(102)), (w(125) + .3, HIT - .3), (w(138) - .35, w(138)), (w(155) - .25, w(155))): hush *= np.interp(T, [a - .05, a, b, b + .03], [1, .08, .08, 1])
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
