"""Day 3 "The call": the whole sound track, keyed on words.json. Free tools only: earshot designs (offline renders) + ringtone, buzz, line static,
fire bed and low drone synthesised here. The voice is untouched; effects and score dip under every word.
Sound story: phone rings; the bad line eats one word; heavy knocks; silence before "himself!"; the fire is audible from the start and grows;
in the end the first ring is heard behind the door, and it runs on into frame 0.
usage: python3 sound.py voice.wav words.json out.wav"""
import json, os, subprocess, sys
import numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import butter, sosfilt, resample_poly
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'audio'))
from realsfx import Mix, Clip, es, SR  # noqa: E402
voice, words, out = sys.argv[1:4]
WD = json.load(open(words)); WD = WD['words'] if isinstance(WD, dict) else WD
w = lambda i: WD[i]['s']; we = lambda i: WD[i]['e']
v, vsr = sf.read(voice, always_2d=True); v = resample_poly(v, SR, vsr, axis=0); v = np.repeat(v[:, :1], 2, 1); n = round(round(len(v) / SR * 30) / 30 * SR); v = np.pad(v, ((0, max(0, n - len(v))), (0, 0)))[:n]; DUR = n / SR
R = np.random.default_rng(3); m = Mix(DUR, seed=33)
filt = lambda x, lo, hi: sosfilt(butter(2, [lo, hi], 'bp', fs=SR, output='sos'), x)
clip = lambda x, name, pk=.5: Clip((x / (np.abs(x).max() + 1e-9) * pk).astype(np.float32), 'synth:' + name)
def one(name, t, db, kind, f=lambda c: c, seed=2, **kw): m.at(f(es(name, seed=seed, **kw)), max(0, t), db=db, kind=kind)
# ---- synth ----
BZ = 22 / 30   # the picture buzzes 13 of every 22 frames
def ring(d, phase=0.0):   # our own ringtone: four soft bell notes per buzz, frame 0 = start of a buzz
    k = int(d * SR); x = np.zeros(k + SR)
    for c in range(-1, int(d / BZ) + 2):
        for j, f in enumerate((1318.5, 1568, 1975.5, 1568)):
            t0 = c * BZ + j * .108 - phase; i = int(t0 * SR)
            if i < 0 or i >= k: continue
            t = np.arange(int(.34 * SR)) / SR; y = (np.sin(2 * np.pi * f * t) + .35 * np.sin(4 * np.pi * f * t) + .15 * np.sin(6.02 * np.pi * f * t)) * np.exp(-t * 11) * np.minimum(1, t / .004); x[i:i + len(y)] += y[:len(x) - i]
    return clip(np.stack([x[:k]] * 2), 'ringtone')
def buzz(d, phase=0.0):
    t = np.arange(int(d * SR)) / SR; g = ((t + phase) % BZ < 13 / 30).astype(float); g = np.convolve(g, np.ones(900) / 900, 'same'); x = (np.sign(np.sin(2 * np.pi * 88 * t)) * .5 + np.sin(2 * np.pi * 176 * t)) * g * (.8 + .2 * np.sin(2 * np.pi * 23 * t)); return clip(filt(np.stack([x, x]), 70, 900), 'buzz')
def static(d, seed=1, dens=.55):
    r = np.random.default_rng(seed); k = int(d * SR); g = (r.random(k // 700 + 1) < dens).repeat(700)[:k] * r.uniform(.4, 1, k // 700 + 1).repeat(700)[:k]; x = filt(r.standard_normal((2, k)), 900, 5200) * (.18 + g); e = np.minimum(1, np.arange(k) / 200) * np.minimum(1, np.arange(k)[::-1] / 200); return clip(x * e, 'line static')
def fire(d, seed=5):   # crackle: a soft roar + random snaps
    r = np.random.default_rng(seed); k = int(d * SR); x = filt(r.standard_normal((2, k)), 90, 700) * .1
    for _ in range(int(d * 22)):
        i = int(r.integers(0, k - 1300)); L = int(r.integers(120, 1200)); y = r.standard_normal(L) * np.exp(-np.arange(L) / L * 6) * r.random() ** 2.2; x[:, i:i + L] += np.stack([y * r.uniform(.4, 1), y * r.uniform(.4, 1)])
    return clip(filt(x, 80, 8000), 'fire')
def knock(p=1.0, seed=1):   # a fist on a heavy door
    r = np.random.default_rng(seed); t = np.arange(int(.42 * SR)) / SR; x = np.sin(2 * np.pi * (72 * p * t + 5 * (1 - np.exp(-t * 30)))) * np.exp(-t * 17) + .5 * np.sin(2 * np.pi * 181 * p * t) * np.exp(-t * 30) + .28 * np.sin(2 * np.pi * 410 * p * t) * np.exp(-t * 55) + filt(r.standard_normal(len(t)), 400, 3000) * np.exp(-t * 110) * .5
    return clip(np.stack([x, x]), 'knock', .8).room(.25, .4)
# ---- phone ----
def phone(a, b, db, phase=0.0, f=lambda c: c): d = b - a; m.at(f(ring(d, phase).fade(.002, .05)), a, db=db, align='start', kind='ring'); m.at(f(buzz(d, phase).fade(.002, .05)), a, db=db - 2, align='start', kind='buzz')
phone(0, w(11) - .1 + .35, -7); one('pop/soft', w(12) - .02, -9, 'picks up')
muff = lambda c: c.lp(850); L0 = DUR - 1.15; phone(L0, DUR - .43, -9, (L0 - DUR) % BZ, muff); phone(DUR - .43, DUR, -8, (-.43) % BZ)   # behind the door, then we are inside: the loop
phone(w(122), w(126) - .15, -11, 0)
for i in range(2): m.at(clip(np.stack([np.sin(2 * np.pi * 425 * np.arange(int(.3 * SR)) / SR)] * 2), 'dial tone', .3).fade(.02, .05), w(119) + .28 + .4 * i, db=-14, align='start', kind='dial')
# ---- the line ----
for a, b, db, s in ((w(18), w(24) - .1, -15, 1), (w(20), w(20) + .25, -8, 2), (w(22), w(22) + .4, -8, 3), (w(24) - .1, w(24), -10, 4), (w(24) + .2, w(24) + .72, -4, 5), (we(27), we(27) + .3, -9, 6), (w(131), w(136) + .4, -13, 7), (w(134), w(134) + .5, -8, 8), (w(127) + .02, w(127) + .5, -17, 5)): m.at(static(b - a, s, .75 if db > -10 else .4), a, db=db, align='start', kind='line static')
# ---- knocks (same list as story.js) ----
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'story.js')).read(); KN = json.loads(src.split('KNOCKS = ')[1].split(';')[0])
for i, t in enumerate(KN): m.at(knock([1, .94, 1.05][i % 3], i + 1), t, db=(3 if t < 11 else -1), align='start', kind='knock')
# ---- fire: from the very first shot ----
for a, b, db in ((0, w(69), -24), (w(69), w(77), -17), (w(77), w(81), -10), (w(81), w(91), -4), (w(142), DUR, -24)): m.bed(fire(b - a + 1.5, int(a) + 5), a, b, db=db, fade=.06, kind='fire')
one('fire/whoosh', w(84), -3, 'flames up'); one('fire/whoosh', w(86) + .05, -5, 'backdraft', seed=3); one('water/sizzle', w(46), -11, 'smoking'); one('water/sizzle', w(104), -12, 'smoking', seed=3)
# ---- places ----
m.bed(es('room_tone/quiet', seed=2), 0, w(39), db=-22, fade=.05, kind='room')
hall = es('drone/dark', seed=3).lp(420)
for a, b, db in ((w(39) - .05, w(41) - .3, -13), (w(46), w(56) - .1, -12), (w(93), w(111) - .1, -9), (w(117), w(122), -12), (w(131), w(142), -10)): m.bed(hall, a, b, db=db, fade=.08, kind='hallway')
# ---- moments ----
one('whoosh/airy', w(6) - .05, -11, 'pull back'); one('stab/chord', w(10), -7, 'his own face', f=lambda c: c.lp(2500)); one('gasp/breath', w(15) + .02, -12, 'his own voice'); one('whoosh/airy', w(25) - .2, -14, 'to the door', seed=3)
one('door/creak', w(33) + .1, -17, 'floor', f=lambda c: c.trim(0, .7).fade(.05, .3)); m.swell(es('riser/dark', seed=4), w(41) - .32, db=-9, kind='what is out there')   # then nothing for 0.3 s
one('impact/deep', w(41) + .02, 0, 'himself!'); one('gasp/breath', w(41) + .5, -12, 'gasp', seed=3)
for i in (42, 44, 102, 104): one('timpani/hit', w(i), -11, 'same', seed=2)
one('shine/sweep', w(45) + .02, -15, 'star'); one('shine/sweep', w(103) + .02, -15, 'star'); one('whoosh_big/swell', w(53) - .22, -10, 'to the scream'); one('impact/swell', w(55), -7, 'now!')
one('whoosh/pass', w(56) - .1, -10, 'cut'); one('whoosh/pass', w(60) - .08, -8, 'whip', seed=3); one('pop/soft', w(65) + .1, -12, 'bubble'); one('whoosh/airy', w(72) - .1, -14, 'push')
m.seq(lambda i: es('gasp/breath', seed=2).pitch(4).trim(0, .22).fade(.01, .06), [w(74), w(75) + .2], db=-15, kind='sniff'); one('impact/deep', w(77), -5, 'smoke', seed=3); one('whoosh_big/deep', w(82) - .1, -6, 'reveal')
one('door/slam', w(86) + .02, -3, 'door flies open', seed=3); m.seq(lambda i: es('step/heels', seed=i % 3 + 1).lp(2500), [w(89) + .02 + .17 * i for i in range(6)], db=-6, kind='runs'); one('door/slam', w(91) - .02, 1, 'slam', f=lambda c: c.room(.45, .8)); one('shutdown/fall', w(93), -9, 'light goes cold')
m.seq(lambda i: es('tick/metal', seed=i % 3 + 1), [w(93) + .1 + .07 * i for i in (0, 2, 5)], db=-12, kind='lamp'); one('whoosh_big/deep', w(95) - .2, -9, 'empty', seed=4); one('impact/deep', w(101), -4, 'black', seed=2)
m.seq(lambda i: es('step/heels', seed=i % 3 + 1).lp(750), [w(110) - .15 + .36 * i for i in range(6)], db=-3, kind='footsteps behind the door'); one('impact/swell', w(112), -9, 'it is him'); m.swell(es('riser/dark', seed=2), w(114) - .08, db=-9, kind='one minute')
one('impact/deep', w(116) + .28, -4, 'ago'); one('cloth/rustle', w(118), -10, 'grabs'); one('whoosh/airy', w(120) - .1, -12, 'phone up'); one('whoosh/pass', w(126) - .12, -13, 'split'); one('downlifter/air_fall', w(134) - .1, -9, 'oh no')
one('whoosh_big/swell', we(143) - .1, -5, 'into the hole', seed=4)
# ---- score: heart + low notes; silent before the reveals ----
score = np.zeros((n, 2)); T = np.arange(n) / SR
def note(t0, d, f, a):
    i = int(t0 * SR); t = np.arange(min(n - i, int(d * SR))) / SR; e = np.minimum(1, t / .05) * np.minimum(1, (d - t) / .12); x = sum(np.sin(2 * np.pi * f * k * t * (1 + .0015 * s)) / k ** 1.5 for k in (1, 2, 3, 4) for s in (-1, 1)); score[i:i + len(t)] += (x * e * a)[:, None]
def heart(a, b, bpm, g):
    t = a
    while t < b - .1:
        for o, k in ((0, 1), (.17, .7)):
            i = int((t + o) * SR); q = np.arange(int(.2 * SR)) / SR; y = np.sin(2 * np.pi * (52 * q + 1.6 * (1 - np.exp(-q * 40)))) * np.exp(-q * 18) * g * k; j = min(n, i + len(y)); score[i:j] += y[:j - i, None] if j > i else 0
        t += 60 / bpm
D2 = 73.42; semi = lambda k: D2 * 2 ** (k / 12)
for a, b, k in ((0, w(11), 0), (w(11), w(18), -2), (w(18), w(24) - .1, -4), (w(28), w(31), 1), (we(31), w(39), 0), (w(42), w(46), -2), (w(46), w(53), 1), (w(56), w(63), 0), (w(63), w(69), -4), (w(69), w(77), 1), (w(77), w(85), 0), (w(85), w(91), 3), (w(91), w(101), -5), (w(101), w(106), -4), (w(106), w(114) - .1, 1), (w(117), w(126), 0), (w(131), w(142), -4), (w(142), DUR, 0)):
    note(a, b - a, semi(k), .16); note(a, b - a, semi(k + 7), .07)
    arp = [0, 7, 12, 15, 12, 7]; st = .1875 if w(77) <= a < w(91) or a >= w(117) else .25
    for i in range(int((b - a - .1) / st)):
        f = semi(k + 24 + arp[i % 6]); t = np.arange(int(.3 * SR)) / SR; y = np.sin(2 * np.pi * f * t) * np.exp(-t * 12) * np.minimum(1, t / .004) * .13; j = int((a + i * st) * SR); y = y[:max(0, n - j)]; score[j:j + len(y)] += y[:, None]
for a, b, bpm, g in ((0, w(31), 96, .5), (w(32), w(40), 110, .6), (w(42), w(77), 116, .5), (w(77), w(91), 150, .55), (w(96), w(114) - .1, 100, .6), (w(117), DUR, 128, .55)): heart(a, b, bpm, g)
hush = np.ones(n)
for a, b in ((w(41) - .32, w(41)), (w(114) - .06, w(116) + .28), (w(24) - .1, w(24) + .15)): hush *= np.interp(T, [a - .04, a, b, b + .03], [1, .06, .06, 1])
# ---- mix ----
tmp = out + '.fx.wav'; m.write(tmp); fx, _ = sf.read(tmp, always_2d=True); os.remove(tmp); fx = np.pad(fx, ((0, max(0, n - len(fx))), (0, 0)))[:n] * np.interp(hush, [0, 1], [.12, 1])[:, None]
lufs = lambda x: pyln.Meter(SR).integrated_loudness(x)
def mov(x, k): c = np.cumsum(np.concatenate([[0], x])); i = np.clip(np.arange(len(x)) + k // 2, 0, len(x)); j = np.clip(np.arange(len(x)) - k // 2, 0, len(x)); return (c[i] - c[j]) / np.maximum(1, i - j)
v *= 10 ** ((-16 - lufs(v)) / 20); score = score * hush[:, None]; score *= 10 ** ((-16 - 12 - lufs(score)) / 20); fx *= 10 ** ((-16 - 5 - lufs(fx)) / 20)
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
