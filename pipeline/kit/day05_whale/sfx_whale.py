"""Day 5 (Packard and the whale) effects + music stems. Every cue keys on times.js (the same clock as the picture). Free tools only: earshot
designs (offline renders) + a regulator, a mouth rumble, a whale call and gulls synthesised here; music composed here from earshot notes.
Sound story: regulator + bubbles in a muffled rumble -> sunny water -> calm deck, gulls -> THUMP -> near silence -> the soft wall -> a whale call on the
reveal -> a slow heartbeat with the watch -> warm piano (family) -> everything muffled ... "light!" = open air -> launch, splash -> release -> loop.
usage: python3 sfx_whale.py <voice.wav> <times.js> <out fx.wav> <out music.wav>"""
import json, os, re, sys
import numpy as np
from scipy.signal import butter, sosfilt
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'audio'))
from realsfx import Mix, Clip, es, SR  # noqa: E402
voice, times_js, out_fx, out_music = sys.argv[1:5]
src = open(times_js).read(); js = lambda k: json.loads(re.search(k + r' = (\{.*?\});', src).group(1))
TM, EV = js('TM'), js('EV'); DUR = float(re.search(r'VDUR = ([\d.]+)', src).group(1))
keys = list(TM); END = {k: (TM[keys[i + 1]] if i + 1 < len(keys) else DUR) for i, k in enumerate(keys)}
m = Mix(DUR, seed=31)
def one(name, t, db, kind, layer=None, seed=2, f=lambda c: c, **kw):
    a = dict(db=db, kind=kind); a.update({'layer': layer} if layer else {}); m.at(f(es(name, seed=seed, **kw)), max(0, t), **a)

# ---------- synthesised here ----------
R = np.random.default_rng(9)
bp = lambda x, lo, hi: sosfilt(butter(2, [lo, hi], 'bp', fs=SR, output='sos'), x)
def inhale(d=.85):   # regulator: a valve click and a tight hiss that opens and closes
    n = int(d * SR); t = np.arange(n) / n; w = R.standard_normal((2, n)); e = np.sin(np.pi * np.clip(t, 0, 1) ** .7) ** 1.2
    x = (bp(w, 700, 2600) + .5 * bp(w, 260, 700)) * e * (1 + .18 * np.sin(2 * np.pi * 38 * t * d)); x[:, :240] += np.linspace(1, 0, 240) * .5; return Clip((x / np.abs(x).max() * .5).astype(np.float32), 'synth:regulator in')
def exhale(d=1.25):  # a train of rising bubble blips
    n = int((d + .3) * SR); x = np.zeros((2, n)); 
    for _ in range(46):
        t0 = R.random() ** 1.3 * d; L = int(R.uniform(.025, .085) * SR); i = int(t0 * SR); f = R.uniform(190, 620); tt = np.arange(L) / SR
        b = np.sin(2 * np.pi * (f * tt + f * R.uniform(1.5, 5) * tt ** 2)) * np.exp(-tt * R.uniform(35, 70)) * np.minimum(1, tt * 900); p = R.uniform(.25, .75); g = R.uniform(.35, 1) * (1 - .5 * t0 / d)
        x[0, i:i + L] += b[:n - i] * g * (1 - p); x[1, i:i + L] += b[:n - i] * g * p
    x += bp(R.standard_normal((2, n)), 150, 500) * .1 * np.interp(np.arange(n) / SR, [0, .1, d, d + .3], [0, 1, .3, 0]); return Clip((x / np.abs(x).max() * .5).astype(np.float32), 'synth:bubbles')
def rumble(d):       # inside the animal: brown noise under 130 Hz, slow swell, a soft wet throb
    n = int(d * SR); t = np.arange(n) / SR; x = np.stack([sosfilt(butter(3, [32, 130], 'bp', fs=SR, output='sos'), R.standard_normal(n)) for _ in range(2)])
    x = x / np.abs(x).max() * (.75 + .25 * np.sin(2 * np.pi * .42 * t)); x += .12 * np.sin(2 * np.pi * 55 * t) * np.maximum(0, np.sin(2 * np.pi * .9 * t)) ** 6; return Clip((x * .5).astype(np.float32), 'synth:mouth rumble')
def call(d, pts, br=.05):   # whale song: a gliding moan with harmonics and long echoes
    n = int((d + 1.6) * SR); t = np.arange(n) / SR; f = np.interp(t / d, [p[0] for p in pts], [p[1] for p in pts]) * (1 + .012 * np.sin(2 * np.pi * 5.2 * t)); ph = 2 * np.pi * np.cumsum(f) / SR
    e = np.interp(t, [0, .18 * d, .75 * d, d], [0, 1, .8, 0]); x = sum(a * np.sin(ph * k) for k, a in ((1, 1), (2, .55), (3, .32), (4, .16), (5, .08))) * e; x += bp(R.standard_normal(n), 200, 900) * br * e
    y = np.stack([x, x]).astype(np.float64)
    for dl, g, ch in ((.21, .42, 0), (.29, .4, 1), (.47, .28, 1), (.61, .24, 0), (.86, .15, 0), (.98, .13, 1)): k = int(dl * SR); y[ch, k:] += x[:-k] * g
    return Clip((y / np.abs(y).max() * .5).astype(np.float32), 'synth:whale call')
def gull(d=.95, f0=1050):
    out = np.zeros((2, int((d + .4) * SR))); t0 = 0
    for j in range(3):
        L = int((.26 - .03 * j) * SR); tt = np.arange(L) / L; f = f0 * (1 + .55 * np.sin(np.pi * tt ** .6)) * (1 - .04 * j); ph = 2 * np.pi * np.cumsum(f) / SR; x = (np.sin(ph) + .6 * np.sin(2 * ph) + .35 * np.sin(3 * ph)) * np.sin(np.pi * tt) ** .7 * (1 + .3 * np.sin(2 * np.pi * 70 * tt)); i = int(t0 * SR); out[0, i:i + L] += x * .8; out[1, i:i + L] += x; t0 += .3
    return Clip((out / np.abs(out).max() * .4).astype(np.float32), 'synth:gulls')

# ---------- beds ----------
under, waves = es('underwater/deep', seed=5), es('waves/rocks', seed=5)
IN = ['hook', 'still', 'shark', 'wait', 'feel', 'moving', 'notshark', 'reveal', 'inmouth', 'air', 'breathe', 'dark', 'inside', 'count', 'thisis', 'how', 'end']
def runs(ks):
    r = []
    for k in keys:
        if k not in ks: continue
        if r and abs(r[-1][1] - TM[k]) < .02: r[-1][1] = END[k]
        else: r.append([TM[k], END[k]])
    return r
for a, b in runs(IN): m.bed(rumble(b - a + 1), a, b, db=-3, fade=.06, kind='mouth rumble'); m.bed(under.lp(700), a, b, db=-12, fade=.06, kind='muffled water')
for a, b in runs(['lobster', 'deep', 'boom', 'black', 'fish', 'way']): m.bed(under.lp(2500), a, b, db=-7, fade=.06, kind='open water')
m.bed(rumble(1.2), TM['light'], EV['lightw'], db=-1, fade=.04, kind='mouth rumble')
OPEN = runs(['calm', 'shake', 'spit', 'pull', 'lucky', 'unlucky']) + [[EV['lightw'], END['light']]]
for a, b in OPEN: m.bed(waves.hp(180), a, b, db=-7 if a != EV['lightw'] else -3, fade=.05, kind='open sea')
for k in ('bones', 'bruises', 'crazier'): m.bed(es('room_tone/quiet', seed=5), TM[k], END[k], db=-6, fade=.05, kind='hospital room')
for k in ('before', 'crash', 'jungle'): m.bed(es('forest/morning', seed=3), TM[k], END[k], db=-7, fade=.05, kind='jungle')
# ---------- the motif: regulator in, bubbles out ----------
def breath(t, db=-4, fast=1.0, muf=None):
    a, b = inhale(.8 / fast), exhale(1.1 / fast)
    if muf: a, b = a.lp(muf), b.lp(muf)
    m.at(a, max(0, t), db=db - 3, align='start', kind='regulator'); m.at(b, t + .85 / fast, db=db, align='start', kind='bubbles')
m.at(exhale(1.0), .02, db=-3, align='start', kind='bubbles'); breath(EV['breathing'] - .75, -3); breath(TM['lobster'] + .1, -8); breath(TM['deep'], -9)
for t, d in ((TM['shark'] + .02, -5), (TM['wait'], -8), (TM['feel'], -7), (TM['notshark'], -7), (TM['way'] + .1, -9)): breath(t, d, 1.35 if d > -7 else 1.1)
breath(EV['airw'] - .55, -1); breath(EV['breathing2'] - .7, -1); breath(TM['dark'] + .05, -4, muf=2500); breath(TM['inside'] + .55, -9, muf=1200)
for k in ('ten', 'twenty', 'thirty'): breath(EV[k] + .02, -7, 1.6)
breath(TM['thisis'] + .1, -6, .9, 2200); breath(TM['how'] + .3, -7, .85, 1800); breath(TM['end'] + .1, -3, 1.4)
# ---------- hook ----------
one('impact/deep', 0, -7, 'inside', seed=4, f=lambda c: c.lp(300)); one('whoosh/deep', EV['insidew'] - .1, -7, 'push-in')
m.at(call(1.5, [(0, 170), (.4, 260), (1, 150)]).lp(1500), EV['stillw'] - .1, db=-9, align='start', kind='far whale call'); one('whoosh_big/deep', EV['stillw'] - .15, -5, 'pull-out', seed=4)
# ---------- moments ago ----------
one('whoosh/airy', EV['lobsters'] - .2, -11, 'push-in', f=lambda c: c.lp(2500)); m.seq(lambda i: es('click/snap', seed=i % 3 + 1).lp(3500), [EV['lobsters'] + .05, EV['lobsters'] + .2], db=-9, kind='claws')
one('whoosh_big/deep', EV['down'] - .4, -7, 'crane-out', seed=2, f=lambda c: c.lp(1800)); m.at(gull(), TM['calm'] + .25, db=-9, align='start', kind='gulls'); m.at(gull(.9, 1220), TM['calm'] + 1.15, db=-13, align='start', kind='gulls'); one('whoosh/airy', EV['normal'] - .1, -12, 'push-in', seed=3)
one('note/glockenspiel', EV['normal'] + .3, -14, 'nice morning', pitch='D6')
# ---------- boom, black ----------
m.swell(es('riser/dark', seed=4), EV['boomw'], db=-6, kind='something rises')
one('boom/heavy', EV['boomw'], 2, 'BOOM', 'hit', seed=5); one('impact/deep', EV['boomw'] + .02, -1, 'boom', 'hit', seed=2); m.at(exhale(.7), EV['boomw'] + .08, db=-2, align='start', kind='bubbles'); one('gasp/breath', EV['boomw'] + .12, -11, 'gasp', f=lambda c: c.lp(2200))
one('whoosh_big/deep', EV['goes'] - .15, -3, 'the mouth closes', seed=5, f=lambda c: c.lp(1500)); one('thump/soft', EV['blackw'] + .24, 1, 'shut', 'hit', seed=3, f=lambda c: c.pitch(-5)); one('boom/heavy', EV['blackw'] + .24, -3, 'shut', 'hit', seed=4, f=lambda c: c.lp(220))
# ---------- shark? ----------
one('stab/chord', EV['sharkw'] - .02, -7, 'SHARK', 'hit', seed=5, f=lambda c: c.lp(3000)); one('pop/soft', EV['sharkw'] - .1, -7, 'bubble'); one('teeth/chatter', EV['sharkw'] + .3, -13, 'cartoon teeth'); one('whoosh/airy', EV['has'], -11, 'push-in', f=lambda c: c.lp(2500))
one('balloon/burst', EV['no'] + .03, -7, 'the shark pops', 'hit', f=lambda c: c.lp(4500)); one('note/pizzicato', EV['no'] + .3, -8, 'no teeth', pitch='C4')
m.seq(lambda i: es('step/mud', seed=i % 4 + 1).lp(1300), [TM['feel'] + .35, EV['walls'], EV['walls'] + .35], db=-6, kind='soft wall')
one('rumble/quake', EV['are'] - .1, -2, 'the walls move', f=lambda c: c.lp(260).trim(0, 1.7).fade(.1, .6)); m.seq(lambda i: es('step/mud', seed=i % 4 + 1).pitch(-7).lp(700), list(np.arange(EV['are'], END['moving'] - .15, .3)), db=-4, kind='squeeze')
one('stab/chord', EV['notw'], -13, 'not a shark', seed=3, f=lambda c: c.lp(1800))
# ---------- the whale ----------
one('whoosh_big/deep', EV['humpback'] - .3, 0, 'reveal pull-out', 'hit', seed=4); one('boom/heavy', EV['humpback'] + .05, -3, 'reveal', 'hit', seed=5, f=lambda c: c.lp(350))
m.at(call(2.0, [(0, 120), (.25, 330), (.55, 240), (.8, 420), (1, 200)]), EV['humpback'] + .1, db=1, align='start', kind='WHALE CALL'); one('whoosh/deep', EV['mouth'] - .5, -6, 'push-in', seed=3)
one('whoosh_big/deep', TM['fish'] + .2, -6, 'lunge', seed=2, f=lambda c: c.lp(1500)); m.seq(lambda i: es('bubble/rise', seed=i % 3 + 2), [TM['fish'] + .3, EV['fishw'] - .2], db=-7, kind='bubble net'); m.at(call(.8, [(0, 210), (.5, 300), (1, 390)]), TM['way'] + .3, db=-7, align='start', kind='curious whale'); one('note/pizzicato', EV['wayw'] + .2, -8, 'oops', pitch='F#3')
one('whoosh/airy', EV['airw'] - .15, -11, 'push-in', f=lambda c: c.lp(2500)); one('whoosh_big/deep', EV['whale2'] - .5, -6, 'pull-out', seed=5, f=lambda c: c.lp(1600)); m.at(call(1.3, [(0, 260), (.5, 170), (1, 130)]).lp(1200), EV['whale2'] - .1, db=-6, align='start', kind='whale call')
for k in ('ten', 'twenty', 'thirty'): one('tick/metal', EV[k], -4, 'watch', 'hit'); one('timpani/hit', EV[k], -7, 'seconds', f=lambda c: c.lp(300))
m.seq(lambda i: es('clock/tick', seed=i % 3 + 1), list(np.arange(TM['count'] + .25, END['count'] - .1, .25)), db=-13, kind='ticking'); m.seq(lambda i: es('heart/beat', seed=2).lp(300), list(np.arange(TM['count'] + .1, END['count'] - .2, .62)), db=-5, kind='heart')
one('whoosh/soft', TM['family'], -9, 'memory'); m.at(gull(.9, 900).lp(2500), EV['sons'] + .25, db=-18, align='start', kind='far gull')
m.seq(lambda i: es('heart/beat', seed=2).lp(260), [TM['thisis'] + .2, TM['thisis'] + 1.0, TM['how'] + .35, TM['how'] + 1.3], db=-3, kind='slow heart')
# ---------- light ----------
m.swell(es('riser/rush', seed=4), EV['lightw'], db=-5, kind='light comes'); one('boom/deep', EV['lightw'], -2, 'LIGHT', 'hit', seed=2); one('shine/sweep', EV['lightw'], -6, 'sun'); one('splash/big', EV['lightw'] + .1, -8, 'surfaces', seed=3)
m.at(gull(), EV['lightw'] + .35, db=-8, align='start', kind='gulls'); m.at(gull(.9, 1250), TM['pull'] + .7, db=-11, align='start', kind='gulls'); m.at(gull(.9, 980), TM['lucky'] + .6, db=-12, align='start', kind='gulls')
for i in range(4): one('splash/small' if i % 2 else 'whoosh/heavy', EV['shakes'] + .28 * i, -7, 'shakes its head', seed=i + 1)
m.at(call(.9, [(0, 190), (.4, 330), (1, 220)]), EV['shakes'] + .1, db=-6, align='start', kind='whale grumbles')
sp = EV['spits'] - .1; one('cork/pop', sp, 1, 'SPIT', 'hit', f=lambda c: c.pitch(-7)); one('splash/big', sp, -2, 'spray', 'hit', seed=2); one('whistle/slide', sp + .05, -12, 'flying', f=lambda c: c) if False else one('whoosh/long', sp + .05, -3, 'flying', seed=3)
one('splash/plunge', sp + .78, 0, 'SPLASH', 'hit'); one('splash/big', sp + .8, -3, 'splash', seed=4)
one('splash/small', TM['pull'] + .2, -8, 'water'); m.seq(lambda i: es('cloth/rustle', seed=i % 3 + 1), [EV['pulls'], EV['pulls'] + .4], db=-9, kind='hauls'); one('stream/trickle', EV['pulls'], -12, 'dripping', f=lambda c: c.trim(0, 1.4).fade(.1, .5)); one('land/wood', EV['water'] + .1, -9, 'over the rail', f=lambda c: c.lp(1200)); one('whoosh/airy', EV['water'] - .3, -12, 'push-in')
# ---------- hospital, jungle ----------
for t in np.arange(TM['bones'] + .1, TM['crazier'] + 1, .85): one('note/glockenspiel', t, -21, 'monitor', pitch='A5', f=lambda c: c.trim(0, .12).fade(.002, .06))
one('note/glockenspiel', EV['zero'], -7, 'ZERO', pitch='G5'); one('note/glockenspiel', EV['zero'] + .1, -7, 'ZERO', pitch='D6'); one('whoosh/airy', EV['zero'] - .12, -9, 'push-in'); one('cloth/rustle', TM['bruises'], -10, 'arm'); one('whoosh/airy', EV['crazierw'] - .1, -8, 'push-in', seed=3); one('stab/chord', EV['crazierw'] + .05, -12, 'crazier', seed=4, f=lambda c: c.lp(2200))
one('step/leaves', TM['before'] + .12, -2, 'bush'); one('step/leaves', TM['before'] + .32, -3, 'he pops out', seed=3); one('note/pizzicato', TM['before'] + .5, -8, 'pop', pitch='A4')
one('whoosh_big/deep', EV['planew'] - .1, -4, 'the plane', 'hit', seed=2); one('metal/drop', EV['planew'] + .25, -9, 'a bent bit drops', f=lambda c: c.lp(4000)); one('gate/metal', EV['planew'] + .5, -15, 'creak', f=lambda c: c.trim(0, .9).fade(.05, .3)); one('whoosh/airy', EV['junglew'] - .1, -10, 'push-in', seed=4)
# ---------- the end ----------
one('whoosh/airy', EV['luckiest'] - .1, -9, 'push-in', seed=5); one('note/glockenspiel', EV['alive'] + .1, -12, 'alive', pitch='B5')
one('splash/big', TM['unlucky'] + .25, -5, 'the whale is back', seed=2); one('whoosh_big/deep', TM['unlucky'] + .12, -6, 'pull-back', seed=5); m.at(call(.95, [(0, 180), (.6, 260), (1, 380)]), EV['unluckiest'] + .05, db=-3, align='start', kind='whale: hello')
one('whoosh/deep', TM['end'] + .1, -5, 'back inside', seed=6); m.swell(es('riser/dark', seed=5), DUR - .03, db=-9, kind='loop rise')

# ---------- music ----------
def place(buf, clip, t, g=1.0):
    i = int(t * SR); x = clip.x[:, :max(0, buf.shape[1] - i)]; buf[:, i:i + x.shape[1]] += x * g
up = lambda r: r[:-1] + str(int(r[-1]) + 1)
def tune(dur, prog, bar, pad=0.3, pz=0.0, pn=0.3, tim=0.0, gl=0.0, st=0.0):
    buf = np.zeros((2, int((dur + 3) * SR)), np.float32)
    for b in range(int(dur / bar) + 1):
        root, arp = prog[b % len(prog)]; t0 = b * bar; k = len(arp)
        place(buf, es('pad/warm', seed=4, dur=bar + 1.2, pitch=root).lp(2200), t0, pad)
        if st: place(buf, es('pad/strings', seed=3, dur=bar + 1, pitch=arp[0]).lp(3500), t0, st)
        if tim: place(buf, es('timpani/hit').lp(500), t0, tim); place(buf, es('timpani/hit').lp(400), t0 + bar / 2, tim * .6)
        if pz: place(buf, es('note/pizzicato', seed=2, pitch=up(root)), t0, pz + .15); place(buf, es('note/pizzicato', seed=3, pitch=up(root)), t0 + bar / 2, pz * .8)
        for i, n in enumerate(arp):
            if pz: place(buf, es('note/pizzicato', seed=2, pitch=n), t0 + (i + .5) * bar / k, pz * .8)
            if pn: place(buf, es('note/felt_piano', seed=2, pitch=n), t0 + i * bar / k, pn)
        if gl: place(buf, es('note/glockenspiel', seed=2, pitch=arp[b % k].replace('4', '5')), t0 + bar * .75, gl)
    return buf
DARK = [('E3', ['E4', 'B4', 'G4', 'B4']), ('C3', ['E4', 'C5', 'G4', 'C5'])]
SUN = [('G2', ['B4', 'D5', 'G4', 'D5']), ('C3', ['E4', 'G4', 'C5', 'G4']), ('D3', ['F#4', 'A4', 'D5', 'A4'])]
LOW = [('E3', ['E4', 'F#4']), ('C3', ['E4', 'G4'])]
AWE = [('E3', ['B4', 'E5', 'G5', 'E5']), ('C3', ['G4', 'C5', 'E5', 'C5']), ('G2', ['G4', 'B4', 'D5', 'B4']), ('D3', ['A4', 'D5', 'F#5', 'D5'])]
WARM = [('C3', ['E4', 'G4', 'C5']), ('G2', ['D4', 'G4', 'B4']), ('E3', ['E4', 'G4', 'B4'])]
def mus(a, b, buf, name, fi=.4, fo=.8):
    a = max(0, a)
    if b - a < 3.3:   # the level rider needs 3 s: render longer, then close it at b
        keep = m.music_x.copy(); m.music_x[:] = 0; m.music(Clip(buf, 'earshot:' + name), min(a, DUR - 3.4), min(DUR, max(b, a + 3.4)), fade_in=.01, fade_out=.01, lp=6000, db=7.5)
        t = np.arange(m.music_x.shape[1]) / SR; m.music_x *= (np.interp(t, [a - 1e-3, a + fi, b - fo, b], [0, 1, 1, 0]) ** .5 if b - fo > a + fi else np.interp(t, [a, (a + b) / 2, b], [0, 1, 0]) ** .5).astype(np.float32); m.music_x += keep; return
    m.music(Clip(buf, 'earshot:' + name), a, b, fade_in=fi, fade_out=fo, lp=6000, db=7.5)
P = [0, TM['lobster'], EV['boomw'], TM['reveal'], TM['air'], TM['count'], TM['family'], TM['thisis'], EV['lightw'], TM['bones'], TM['before'], TM['lucky'], TM['end'], DUR]
mus(0, P[1] + .3, tune(P[1] + 6, DARK, 1.6, pn=.3, tim=.5), 'inside (pulse)', fi=.03)
mus(P[1] - .2, P[2] + .1, tune(P[2] - P[1] + 6, SUN, 1.8, pz=.5, pn=.28, gl=.1), 'sunny morning', fi=.25, fo=.1)
mus(P[2] + .5, P[3] + .3, tune(P[3] - P[2] + 6, LOW, 2.2, pad=.42, pn=.26), 'in the dark', fi=.6)
mus(EV['humpback'] - .1, P[4] + .5, tune(P[4] - P[3] + 6, AWE, 1.8, pad=.42, pn=.34, tim=.5, st=.3), 'awe (the whale)', fi=.1)
mus(P[4] - .2, P[5] + .3, tune(P[5] - P[4] + 6, LOW, 2.0, pad=.42, pn=.3), 'breathing')
mus(P[5] - .1, P[6] + .4, tune(P[6] - P[5] + 6, DARK, .7, pad=.3, pn=.24, pz=.35, tim=.45), 'the seconds', fi=.1)
mus(P[6] - .1, P[7] + .6, tune(P[7] - P[6] + 6, WARM, 1.8, pad=.42, pn=.5, st=.2), 'family', fi=.2)
mus(P[7] - .1, P[8] + .05, tune(P[8] - P[7] + 6, LOW, 2.4, pad=.42, pn=.3), 'this is it', fo=.05)
mus(P[8] - .02, P[9] + .4, tune(P[9] - P[8] + 6, [AWE[2], AWE[1], AWE[3]], 1.4, pad=.42, pn=.38, pz=.5, tim=.5, st=.35, gl=.14), 'LIGHT (release)', fi=.02)
mus(P[9] - .1, P[10] + .3, tune(P[10] - P[9] + 6, SUN, 1.8, pz=.5, pn=.25, gl=.1), 'zero broken bones')
mus(P[10] - .1, P[11] + .3, tune(P[11] - P[10] + 6, DARK, 1.4, pz=.6, pn=.2), 'jungle')
mus(P[11] - .1, P[12] + .2, tune(P[12] - P[11] + 6, SUN, 1.8, pad=.35, pz=.55, pn=.34, st=.2, gl=.14), 'lucky or not')
mus(P[12] - .1, DUR, tune(P[13] - P[12] + 6, DARK, 1.6, pn=.3, tim=.5), 'inside again', fi=.1, fo=.05)
m.duck(voice, bed_db=-8, shot_db=-3)
m.write(out_fx, music_path=out_music)
