"""Day 5 "The snow never stops": the whole sound track, keyed on words.json. Free tools only: earshot designs (offline renders) + wind, cable groan and low score made here.
Sound story: the car jerks to a stop, the wind is never away; the lamp dies; the rope runs out; silence before the big number; the snow hiss rises until it swallows everything, then the first jerk again.
usage: python3 sound.py voice.wav words.json frames out.wav"""
import json, os, subprocess, sys
import numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import butter, sosfilt, resample_poly
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'audio'))
from realsfx import Mix, Clip, es, SR  # noqa: E402
voice, words, nf, out = sys.argv[1:5]
WD = json.load(open(words))['words']; w = lambda i: WD[i]['s']; we = lambda i: WD[i]['e']
v, vsr = sf.read(voice, always_2d=True); v = resample_poly(v, SR, vsr, axis=0); v = np.repeat(v[:, :1], 2, 1); n = round(int(nf) / 30 * SR); v = np.pad(v, ((0, max(0, n - len(v))), (0, 0)))[:n]; DUR = n / SR
m = Mix(DUR, seed=33)
filt = lambda x, lo, hi: sosfilt(butter(2, [lo, hi], 'bp', fs=SR, output='sos'), x)
clip = lambda x, name, pk=.5: Clip((x / (np.abs(x).max() + 1e-9) * pk).astype(np.float32), 'synth:' + name)
def one(name, t, db, kind, f=lambda c: c, seed=2, **kw): m.at(f(es(name, seed=seed, **kw)), max(0, t), db=db, kind=kind)
def wind(d, seed=1, lo=120, hi=900):   # gusts: noise with a slow moving band and level
    r = np.random.default_rng(seed); k = int(d * SR); t = np.arange(k) / SR; a = filt(r.standard_normal((2, k)), lo, hi); b = filt(r.standard_normal((2, k)), 500, 1100); g = .55 + .3 * np.sin(2 * np.pi * .23 * t + seed) + .15 * np.sin(2 * np.pi * .61 * t); return clip(a * g + .5 * b * g ** 3, 'wind')
def hiss(d, seed=1): r = np.random.default_rng(seed); k = int(d * SR); return clip(filt(r.standard_normal((2, k)), 1800, 6500), 'snow hiss')
def groan(d=.9, f=92, seed=1):   # a steel cable under load
    r = np.random.default_rng(seed); t = np.arange(int(d * SR)) / SR; ph = 2 * np.pi * np.cumsum(f * (1 + .12 * np.sin(2 * np.pi * 1.3 * t + seed) - .1 * t)) / SR; x = sum(np.sin(ph * k) / k ** .8 for k in (1, 2.02, 3.1, 4.9, 7.3)); x *= (.6 + .4 * np.sin(2 * np.pi * 31 * t)) * np.minimum(1, t / .04) * np.minimum(1, (d - t) / .4); return clip(np.stack([x, x]), 'cable groan', .7).room(.3, .5)
# ---- beds: outside / inside ----
INS = [(w(14) - .06, w(32) - .07), (w(58) - .06, w(62) - .07)]; t = 0; k = 0
for a, b in INS + [(DUR, DUR)]:
    if a > t: m.bed(wind(a - t + 1.5, 3 + k), t, a, db=-13, fade=.08, kind='wind'); m.bed(hiss(a - t + 1.5, 7 + k), t, a, db=-30, fade=.1, kind='snow')
    if b > a: m.bed(wind(b - a + 1.5, 13 + k).lp(420), a, b, db=-15, fade=.08, kind='wind outside the wall'); m.bed(es('room_tone/quiet', seed=2), a, b, db=-22, fade=.05, kind='cabin')
    t = b; k += 1
m.at(clip(hiss(w(114) - w(108) + .4, 5).x * np.linspace(.2, 1, int((w(114) - w(108) + .4) * SR))[None], 'snow rising').fade(.2, .2), w(108) - .1, db=-13, align='start', kind='snow rising')
L = DUR - w(130); m.at(clip(hiss(L, 6).x * np.linspace(.1, 1, int(L * SR))[None] ** 1.6, 'snow rising').fade(.1, .08), w(130), db=-11, align='start', kind='snow rising')
# ---- moments ----
def jolt(t, db=-2): one('gate/metal', t, db - 3, 'car stops', f=lambda c: c.lp(2600)); one('impact/deep', t, db, 'car stops'); m.at(groan(1.1, 88, 2), t + .1, db=db - 8, align='start', kind='cable')
jolt(.12, 0); one('chain/rattle', .3, -13, 'hanger'); one('gasp/breath', .62, -12, 'gasp'); one('whoosh_big/swell', w(5) - .15, -9, 'fall back'); one('impact/deep', w(7), -8, 'so high', seed=3); one('whoosh/airy', w(8) - .1, -14, 'look up'); m.at(groan(.9, 110, 5), w(12), db=-14, align='start', kind='cable')
m.seq(lambda i: es('tick/metal', seed=i % 3 + 1), [w(16) + .05, w(16) + .16, w(17) + .1], db=-10, kind='lamp'); one('shutdown/fall', w(17) + .1, -9, 'lights die'); m.seq(lambda i: es('toggle/rocker_off', seed=i + 1), [w(20) + .1, w(20) + .32, w(20) + .54], db=-10, kind='dead button'); one('gasp/breath', w(25) - .05, -13, 'shiver', seed=4)
one('door/creak', w(27) + .05, -14, 'box'); one('shine/air', w(31) - .02, -10, 'rope!'); one('whoosh/cloth', w(33), -6, 'throw'); one('whoosh_big/deep', w(36), -9, 'falls'); m.at(groan(.6, 70, 4), w(38) + .3, db=-10, align='start', kind='rope runs out')
one('whoosh_big/swell', w(39) - .1, -10, 'pull out'); one('timpani/hit', w(43), -7, 'thirty'); one('timpani/hit', w(49), -3, 'forty', seed=3); one('stab/chord', w(49) + .02, -11, 'too short', f=lambda c: c.lp(2200))
one('whoosh/airy', w(50) - .1, -13, 'over the edge'); one('door/creak', w(52), -16, 'sill', seed=3); one('whoosh/pass', w(54) - .05, -10, 'jump?'); one('gasp/breath', w(59), -12, 'cold', seed=5); one('impact/deep', w(62), -8, 'pick'); m.swell(es('riser/dark', seed=4), w(64) - .04, db=-9, kind='now'); one('impact/swell', w(64), -5, 'NOW')
one('cloth/rustle', w(66), -9, 'leg'); m.at(groan(.9, 96, 8), w(69), db=-11, align='start', kind='car tips'); one('whoosh/pass', w(75) - .05, -9, 'turn'); one('impact/deep', w(77), -7, 'pole', seed=2)
one('tick/metal', w(78) + .02, -8, 'stripe'); one('shine/sweep', w(81), -12, 'one metre'); one('shine/air', w(83) - .05, -14, 'this morning'); m.seq(lambda i: es('tick/metal', seed=i % 3 + 1).pitch(-i * .3), [w(85) + .1 * i for i in range(5)], db=-14, kind='count')
one('whoosh/airy', w(89) - .1, -12, 'now'); one('impact/swell', w(92), -5, 'THIRTY-NINE'); one('stab/chord', w(92) + .02, -8, 'thirty-nine', f=lambda c: c.lp(2400), seed=3); one('gasp/breath', we(92) + .1, -11, 'gasp', seed=3); one('impact/deep', w(96), -5, 'coming up', seed=4)
one('whoosh_big/swell', w(108) - .1, -7, 'rises', seed=3); one('impact/deep', w(114), -6, 'to you', seed=2); one('cloth/rustle', w(116), -9, 'back in'); one('step/heels', w(120) + .05, -8, 'floor', f=lambda c: c.lp(1200)); m.at(groan(1, 84, 9), w(123), db=-12, align='start', kind='cable')
one('whoosh_big/deep', w(124) - .05, -9, 'down', seed=4); one('whoosh_big/swell', w(134) - .1, -5, 'swallowed', seed=4)
# ---- score ----
score = np.zeros((n, 2)); T = np.arange(n) / SR; D2 = 73.42; semi = lambda k: D2 * 2 ** (k / 12)
def note(t0, d, f, a, o=0):
    i = int(t0 * SR); t = np.arange(max(0, min(n - i, int(d * SR)))) / SR; e = np.minimum(1, t / .05) * np.minimum(1, (d - t) / .12); x = sum(np.sin(2 * np.pi * f * k * t * (1 + .0015 * s)) / k ** 1.5 for k in (1, 2, 3, 4) for s in (-1, 1)); score[i:i + len(t)] += (x * e * a)[:, None]
def heart(a, b, bpm, g):
    t = a
    while t < b - .1:
        for o, k in ((0, 1), (.17, .7)):
            i = int((t + o) * SR); q = np.arange(int(.2 * SR)) / SR; y = np.sin(2 * np.pi * (52 * q + 1.6 * (1 - np.exp(-q * 40)))) * np.exp(-q * 18) * g * k; j = min(n, i + len(y)); score[i:j] += y[:j - i, None] if j > i else 0
        t += 60 / bpm
P = [(0, w(8), 0), (w(8), w(14) - .1, 1), (w(14), w(20), -4), (w(20), w(27) - .1, -5), (w(27), w(32), 3), (w(32), w(39) - .1, 0), (w(39), w(46), -2), (w(46), w(50) - .1, -4), (w(50), w(58), 1), (w(58), w(62), -5), (w(62), w(65) - .4, 1), (w(65), w(72), 0), (w(72), w(78) - .1, 3), (w(78), w(83), 5), (w(83), w(89) - .1, 7), (w(93), w(98) - .1, 1), (w(98), w(108), -4), (w(108), w(115), -2), (w(115), w(124) - .1, -5), (w(124), w(130), 0), (w(130), DUR, 1)]
for a, b, k in P:
    note(a, b - a, semi(k), .16); note(a, b - a, semi(k + 7), .07); arp = [0, 7, 12, 15, 12, 7]; st = .1875 if a >= w(93) or w(50) <= a < w(65) else .25
    for i in range(int((b - a - .1) / st)):
        f = semi(k + 24 + arp[i % 6]); t = np.arange(int(.3 * SR)) / SR; y = np.sin(2 * np.pi * f * t) * np.exp(-t * 12) * np.minimum(1, t / .004) * .13; j = int((a + i * st) * SR); y = y[:max(0, n - j)]; score[j:j + len(y)] += y[:, None]
for a, b, bpm, g in ((0, w(14) - .1, 118, .5), (w(20), w(39), 88, .5), (w(39), w(50), 104, .5), (w(50), w(64), 140, .6), (w(65), w(89) - .1, 100, .5), (w(93), w(115), 144, .6), (w(124), DUR, 118, .55)): heart(a, b, bpm, g)
hush = np.ones(n)
for a, b in ((w(64) - .1, w(64)), (w(92) - .13, w(92)), (we(64) + .1, w(65) - .05)): hush *= np.interp(T, [a - .04, a, b, b + .03], [1, .06, .06, 1])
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
fx = under(fx, 17, 24); score = under(score, 16, 14); rest = fx + score; mix = v + rest
gain = 10 ** ((-14 - lufs(mix)) / 20)
for _ in range(5):
    sf.write(out + '.pre.wav', mix * gain, SR, subtype='FLOAT'); subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', out + '.pre.wav', '-af', 'aresample=192000,alimiter=limit=0.78:attack=2:release=60:level=false,aresample=48000', '-c:a', 'pcm_s16le', out], check=True)
    d = -14 - lufs(sf.read(out, always_2d=True)[0])
    if abs(d) < .15: break
    gain *= 10 ** (d / 20)
os.remove(out + '.pre.wav'); rb = sosfilt(bs, rest.mean(1)); c = [(db(vb[int(q['s'] * SR):int(q['e'] * SR)]) - db(rb[int(q['s'] * SR):int(q['e'] * SR)]), q['w'], q['s']) for q in WD]; c.sort()
print(f'length {n / SR:.3f} s  master {lufs(sf.read(out, always_2d=True)[0]):.1f} LUFS  voice over the rest, per word: median {np.median([x[0] for x in c]):.1f} dB, lowest', [(round(a, 1), b, t) for a, b, t in c[:6]])
