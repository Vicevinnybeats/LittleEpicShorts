"""The Five, number 7 (the button): the whole sound track, keyed on words.json and on the picture (moments below match story.js). Free tools only:
earshot designs (offline renders) + our own hum, clock, button, doors, birds and score, synthesised here.
Sound story: a humming room and a clock that gets quicker; at "very quiet" all of it falls away to a heart and one tick a second; the button; nothing; then doors, birds, a warm chord.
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
def hum(d):   # power in the walls: whole cycles, steady
    t = tt(d); x = sum(a * np.sin(2 * np.pi * f * t + p) for f, a, p in ((60, 1, 0), (120, .5, 1), (180, .22, 2), (240, .12, .5))); return clip(st(x * (1 + .08 * np.sin(2 * np.pi * .5 * t))) + filt(R.standard_normal((2, len(t))), 150, 600) * .5, 'power hum')
def tick(f=1500): t = tt(.09); return clip(st((np.sin(2 * np.pi * f * t) + .5 * np.sin(2 * np.pi * f * 2.4 * t)) * np.exp(-t * 70)) + filt(R.standard_normal((2, len(t))), 1800, 6000) * np.exp(-t * 160) * .4, 'clock tick').room(.15, .35)
def beep(f=988, d=.16): t = tt(d); return clip(st(np.sin(2 * np.pi * f * t) + .3 * np.sin(4 * np.pi * f * t)) * np.minimum(1, t / .004) * np.minimum(1, (d - t) / .03), 'clock beep').room(.12, .3)
def ok(f=784): t = tt(.35); x = np.sin(2 * np.pi * f * t) * np.exp(-t * 12); return clip(st(x * np.minimum(1, t / .003)), 'green lamp').room(.2, .4)
def press():   # a big soft button: spring, clunk, low body
    t = tt(.6); x = np.sin(2 * np.pi * 62 * t) * np.exp(-t * 9) + .7 * np.sin(2 * np.pi * 140 * t) * np.exp(-t * 24) + .5 * filt(R.standard_normal(len(t)), 500, 2600) * np.exp(-t * 60); return clip(st(x), 'the button').room(.3, .7)
def door(d=.8, low=1.):   # a steel door rolls up and stops
    t = tt(d + .3); e = np.interp(t, [0, .06, d * .7, d, d + .3], [0, 1, .8, .25, 0]); x = filt(R.standard_normal((2, len(t))), 140 * low, 1300 * low) * e * (.72 + .28 * np.sin(2 * np.pi * 21 * t)); i = int((d - .03) * SR); q_ = tt(.25); j = min(len(q_), len(t) - i); x[:, i:i + j] += (np.sin(2 * np.pi * 70 * q_) * np.exp(-q_ * 22) * .8)[:j]; return clip(x, 'steel door').room(.25, .6)
def birds(d, seed=3):   # far away, outside: short chirps
    r = np.random.default_rng(seed); t = tt(d); x = np.zeros(len(t))
    for _ in range(int(d * 2.2)):
        a_ = r.uniform(0, d - .4); f0 = r.uniform(2600, 4200)
        for k in range(int(r.integers(2, 5))): i = int((a_ + .09 * k) * SR); q_ = tt(.06); x[i:i + len(q_)] += np.sin(2 * np.pi * (f0 * q_ + 5000 * q_ ** 2 * (1 if k % 2 else -1))) * np.sin(np.pi * q_ / .06) * r.uniform(.3, 1)
    return clip(st(x), 'birds outside').room(.5, .8)
def put(c, t, db, kind): m.at(c, max(0, t), db=db, align='start', kind=kind)
# ---- places: the hum of the room until he presses; then nothing; then the morning outside ----
PRESS = w(85) + .02; OPEN = [w(86) + .12 + .17 * i for i in range(4)]; FIFTH = w(108) + .1
m.bed(hum(8), 0, w(63), db=-20, fade=.05, kind='power hum'); m.bed(hum(8), w(63), PRESS, db=-31, fade=.2, kind='power hum'); m.bed(es('room_tone/quiet', seed=2), 0, DUR, db=-25, fade=.05, kind='room')
put(birds(DUR - OPEN[0], 3).fade(.8, .5), OPEN[0] + .3, -20, 'birds outside')
# ---- the clock ----
for i in range(5): put(tick(), .15 + 1.0 * i, -13, 'clock')
put(beep(), w(17), -8, 'sixty'); 
for i in range(int((w(39) - w(18)) / .5)): put(tick(1500 + 14 * i), w(18) + .3 + .5 * i, -13, 'clock')
put(beep(880, .3), w(39), -4, 'thirty')
for i in range(int((w(49) - w(41)) / .25)): put(tick(1750), w(41) + .25 * i, -12, 'clock')
for i in range(4): put(tick(1400), w(53) + .9 * i, -18, 'clock')
for i, a in enumerate((68, 69, 70)): put(beep(740, .2), w(a) - .02, -5, 'ten nine eight')
for i in range(1, 6): put(tick(1200), w(70) + i, -9, 'the last seconds')
# ---- one button, five people ----
one('impact/deep', .02, -4, 'one button'); one('whoosh/airy', w(2) - .1, -13, 'push'); one('whoosh/airy', w(4) - .1, -13, 'his hand'); one('gasp/breath', w(5), -13, 'his hand')
for i in range(4): put(ok(659 * 2 ** (i * 2 / 12)), w(7) + .02 + .13 * i, -7, 'green lamp')
one('stab/chord', w(11), -9, 'one stays', f=lambda c: c.lp(2200)); one('impact/deep', w(13), -2, 'forever', seed=3); one('whoosh/airy', w(14) - .1, -13, 'clock')
# ---- the pointing chain: quick and funny ----
for i, a in enumerate((21, 29, 36)): one('whoosh/pass', w(a) - .14, -7, 'points', seed=i + 1); one('pop/soft', w(a) + .02, -5, 'points', seed=i + 1)
for i, a in enumerate((24, 31)): one('gasp/breath', w(a), -10, 'me?', seed=i + 2)
one('cloth/rustle', w(36) - .1, -9, 'her bag'); one('stab/chord', w(38), -6, 'you!', f=lambda c: c.lp(2600))
one('impact/swell', w(39) - .1, -8, 'thirty'); m.swell(es('riser/dark', seed=2), w(44) - .1, db=-6, kind='panic')
for i in range(6): one('whoosh/pass', w(41) + .24 * i, -13, 'arms in the air', seed=i % 3 + 1)
one('whoosh_big/deep', w(44) - .25, -11, 'calm'); one('cloth/rustle', w(49), -8, 'she goes down'); one('whoosh/airy', w(51) - .1, -13, 'closer'); one('gasp/breath', w(56), -11, 'she understands', seed=3)
one('impact/deep', w(57), -5, 'presses it', seed=2); one('impact/deep', w(62), -1, 'stays', seed=3); one('downlifter/air_fall', w(62) + .1, -13, 'nobody shouts now')
# ---- silence: only a heart and the clock ----
m.seq(lambda i: es('heart/beat', seed=1), [w(64) + .95 * i for i in range(10)], db=-11, kind='heart')
one('cloth/rustle', w(75), -9, 'he stands up'); m.seq(lambda i: es('step/heels', seed=i % 3 + 1).lp(900), [w(77) + .1 + .55 * i for i in range(4)], db=-10, kind='slow steps')
one('cloth/rustle', w(83), -13, 'his hand'); put(press(), PRESS - .02, 2, 'he presses')
# ---- four doors, then the fifth ----
for i, a in enumerate(OPEN): put(door(.55), a, -7, 'door'); put(ok(784 * 2 ** (i * 2 / 12)), a, -12, 'green lamp')
one('shine/sweep', OPEN[0] + .3, -14, 'daylight'); one('gasp/breath', w(89) - .1, -12, 'free', seed=2)
for i, a in enumerate((w(97) + .3, w(98) + .4, w(99) + .5, w(102) + .45)): one('cloth/rustle', a, -10, 'they sit down', seed=i + 1); one('impact/deep', a + .1, -16, 'they sit down', seed=2, f=lambda c: c.lp(300))
for i in range(2): one('cloth/rustle', w(102) + .05 * i, -11, 'her bags', seed=i + 3); 
one('impact/deep', w(102) + .03, -13, 'her bags', seed=2, f=lambda c: c.lp(500))
put(ok(1046), FIFTH - .25, -8, 'the fifth lamp'); put(door(1.0, .8), FIFTH, -4, 'the fifth door'); one('shine/sweep', FIFTH + .5, -11, 'light on all five')
# ---- score: a slow clock of low plucks over one held note; silence before the big moments ----
score = np.zeros((n, 2)); T = np.arange(n) / SR
def note(t0, d, f, a):
    i = int(t0 * SR); t = np.arange(min(n - i, int(d * SR))) / SR; e = np.minimum(1, t / .06) * np.minimum(1, (d - t) / .12); x = sum(np.sin(2 * np.pi * f * k * t * (1 + .0015 * s)) / k ** 1.5 for k in (1, 2, 3, 4) for s in (-1, 1)); score[i:i + len(t)] += (x * e * a)[:, None]
D2 = 73.42; semi = lambda k: D2 * 2 ** (k / 12)
SEC = ((0, 13, 0, 0), (13, 19, -4, 0), (19, 26, 0, 1), (26, 33, 2, 1), (33, 39, 3, 1), (39, 44, 1, 1), (44, 53, -2, 0), (53, 58, -4, 0), (58, 63, -5, 0), (86, 97, 7, 2), (97, 104, 3, 2), (104, 107, 5, 2), (107, None, 0, 2))
for a, b, k, md in SEC:   # md 0 = slow clock, 1 = quick, 2 = warm major, after the doors open
    t0, t1 = (0 if a == 0 else w(a)), (DUR if b is None else w(b)); d = t1 - t0; note(t0, d, semi(k), .15); note(t0, d, semi(k + 7), .06); s_ = (.375, .25, .5)[md]
    if md == 2: note(t0, d, semi(k + 12 + (4 if k in (0, 5, 7) else 3)), .09); note(t0, d, semi(k + 19), .07)
    for i in range(int((d - .1) / s_)):
        f = semi(k + 24 + ([0, 7, 12, 3, 15, 7] if md < 2 else [0, 7, 12, 16, 12, 7] if k in (0, 5, 7) else [0, 7, 12, 15, 12, 7])[i % 6]); t = tt(.9 if md == 2 else .5); y = np.sin(2 * np.pi * f * t) * np.exp(-t * (4 if md == 2 else 8)) * np.minimum(1, t / .004) * .14 + np.sin(4 * np.pi * f * t) * np.exp(-t * 14) * .04; j = int((t0 + i * s_) * SR); y = y[:max(0, n - j)]; score[j:j + len(y)] += y[:, None]
# one held low note, almost nothing, under "I had a good life"
note(w(77), w(82) - w(77), semi(12), .05); note(w(77), w(82) - w(77), semi(19), .04)
hush = np.ones(n)
for a, b in ((w(13) - .2, w(13)), (w(44) - .15, w(44)), (w(82) + .1, w(85) - .06), (w(85) + .55, w(86) + .1)): hush *= np.interp(T, [a - .05, a, b, b + .03], [1, .08, .08, 1])
# ---- mix ----
tmp = out + '.fx.wav'; m.write(tmp); fx, _ = sf.read(tmp, always_2d=True); os.remove(tmp); fx = np.pad(fx, ((0, max(0, n - len(fx))), (0, 0)))[:n] * np.interp(hush, [0, 1], [.2, 1])[:, None]
lufs = lambda x: pyln.Meter(SR).integrated_loudness(x)
def mov(x, k): c = np.cumsum(np.concatenate([[0], x])); i = np.clip(np.arange(len(x)) + k // 2, 0, len(x)); j = np.clip(np.arange(len(x)) - k // 2, 0, len(x)); return (c[i] - c[j]) / np.maximum(1, i - j)
v *= 10 ** ((-16 - lufs(v)) / 20); score = score * hush[:, None]; score *= 10 ** ((-16 - 12 - lufs(score)) / 20); fx *= 10 ** ((-16 - 6 - lufs(fx)) / 20)
bs = butter(4, [300, 5000], 'bp', fs=SR, output='sos'); db = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9); vb = sosfilt(bs, v.mean(1))
def under(x, want, cap):   # every word stays `want` dB over x in the speech band
    b = sosfilt(bs, x.mean(1)); d = np.zeros(n)
    for q in WD: a, e = int(q['s'] * SR), int(q['e'] * SR); d[max(0, a - SR // 40):e] = np.maximum(d[max(0, a - SR // 40):e], np.clip(want - (db(vb[a:e]) - db(b[a:e])), 0, 5 if q is WD[85] else cap))   # the button may be heard under the last word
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
