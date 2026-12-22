"""Day 6 (Apollo 13) effects + music stems. Every cue keys on times.js (the same clock as the picture). Free tools only: earshot designs
(offline renders) + alarm, breath, hull groans, gas and re-entry roar synthesised here; music composed here from earshot notes.
Sound story: alarm + breath -> bright calm cabin -> BANG -> alarm, gas -> lamps die -> cold and thin -> bonk, bonk -> warm room, tape -> it works ->
wide (the Moon) -> fire roar -> the radio goes silent: almost nothing -> the parachutes SNAP open, everything returns -> sea -> alone again -> loop.
usage: python3 sfx_apollo.py <voice.wav> <times.js> <out fx.wav> <out music.wav>"""
import json, os, re, sys
import numpy as np
from scipy.signal import butter, sosfilt
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'audio'))
from realsfx import Mix, Clip, es, SR  # noqa: E402
voice, times_js, out_fx, out_music = sys.argv[1:5]
src = open(times_js).read(); js = lambda k: json.loads(re.search(k + r' = (\{.*?\});', src).group(1))
TM, EV = js('TM'), js('EV'); DUR = float(re.search(r'VDUR = ([\d.]+)', src).group(1))
keys = list(TM); END = {k: (TM[keys[i + 1]] if i + 1 < len(keys) else DUR) for i, k in enumerate(keys)}
m = Mix(DUR, seed=43)
def one(name, t, db, kind, layer=None, seed=2, f=lambda c: c, **kw):
    a = dict(db=db, kind=kind); a.update({'layer': layer} if layer else {}); m.at(f(es(name, seed=seed, **kw)), max(0, t), **a)

# ---------- synthesised here ----------
R = np.random.default_rng(13)
bp = lambda x, lo, hi, o=2: sosfilt(butter(o, [lo, hi], 'bp', fs=SR, output='sos'), x)
C = lambda x, name, g=.5: Clip((x / max(1e-9, np.abs(x).max()) * g).astype(np.float32), 'synth:' + name)
def beep(d=.3):   # one master-alarm note: two close tones, soft edges
    n = int(d * SR); t = np.arange(n) / SR; e = np.minimum(1, np.minimum(t * 120, (d - t) * 60)); x = (np.sin(2 * np.pi * 740 * t) + .5 * np.sin(2 * np.pi * 746 * t) + .3 * np.sin(2 * np.pi * 1480 * t)) * e; return C(np.stack([x, x * .9]), 'alarm', .4)
def breath_(d=.9, out=False, shiver=0):   # a person breathing: noise through two mouth formants
    n = int(d * SR); t = np.arange(n) / n; w = R.standard_normal((2, n)); e = np.sin(np.pi * t ** (.55 if out else .85)) ** 1.4; x = (bp(w, 500, 1100) + .7 * bp(w, 1500, 2600) * (.6 if out else 1)) * e
    if shiver: x *= .55 + .45 * np.sin(2 * np.pi * shiver * t * d)
    return C(x, 'breath')
def groan(d=1.6, f0=70):   # hull creak: stick-slip pulses through metal resonances
    n = int(d * SR); t = np.arange(n) / SR; x = np.zeros(n); p = 0.0
    while p < d - .1: x[int(p * SR)] = R.uniform(.4, 1); p += 1 / (f0 * (1 + .6 * np.sin(np.pi * p / d)) * R.uniform(.85, 1.15))
    y = sum(g * bp(x, f * .97, f * 1.03) for f, g in ((210, 1), (430, .9), (760, .6), (1240, .35))) * np.sin(np.pi * t / d) ** .8; return C(np.stack([y, np.roll(y, 240)]), 'hull creak')
def noise(d, lo, hi, wob=0, f=1.0):
    n = int(d * SR); t = np.arange(n) / SR; x = bp(R.standard_normal((2, n)), lo, hi); return C(x * (1 - wob + wob * np.sin(2 * np.pi * f * t) ** 2), 'noise bed')

# ---------- beds ----------
def bedk(ks, clipf, db, name):
    for k in ks: m.bed(clipf(END[k] - TM[k] + 1), TM[k], END[k], db=db, fade=.05, kind=name)
fan = lambda d: noise(d, 90, 420, .15, .3)
bedk(['hook', 'end'], lambda d: noise(d, 34, 160, .4, 3.1), -3, 'shaking hull'); bedk(['ago', 'tape'], fan, -11, 'cabin fan'); m.bed(fan(2), TM['bang'], EV['bangw'], db=-11, fade=.02, kind='cabin fan'); m.bed(noise(2, 34, 160, .4, 3.1), EV['bangw'], END['bang'], db=-2, fade=.02, kind='shaking hull')
bedk(['blown'], lambda d: noise(d, 700, 5200, .2, 2), -9, 'gas'); bedk(['oxy'], lambda d: noise(d, 900, 6000, .25, 1.6), -5, 'gas leaks')
m.bed(fan(3), TM['power'], EV['dying'] + .15, db=-9, fade=.3, kind='fan runs down')
bedk(['away', 'way', 'lander', 'nobody'], lambda d: noise(d, 40, 120, .3, .2), -9, 'space'); bedk(['climb', 'problem', 'two', 'three'], fan, -13, 'lander fan'); m.bed(fan(3), TM['switch'], EV['offw'], db=-12, fade=.1, kind='lander fan')
bedk(['cold', 'worse', 'poison', 'filt', 'square', 'round', 'copy'], lambda d: noise(d, 1800, 6500, .3, .35), -17, 'cold air'); bedk(['cold', 'worse', 'poison', 'copy'], lambda d: noise(d, 38, 110, .3, .25), -9, 'dead ship')
for k in ('earth', 'only', 'bag', 'card', 'hose', 'build'): m.bed(es('room_tone/quiet', seed=5), TM[k], END[k], db=-5, fade=.05, kind='warm room')
m.bed(noise(3, 45, 900, .3, 5), TM['fall'], END['fall'], db=2, fade=.1, kind='fire'); m.bed(noise(3, 45, 700, .3, 5), TM['radio'], EV['silent'] - .05, db=1, fade=.06, kind='fire outside')
m.bed(noise(3, 200, 1500, .3, .5), EV['chutew'] + .2, END['chutes'], db=-8, fade=.1, kind='wind'); m.bed(es('waves/rocks', seed=5).hp(180), TM['all'], END['all'], db=-5, fade=.05, kind='open sea'); one('helicopter/rotor', TM['all'], -14, 'helicopter', f=lambda c: c.trim(0, END['all'] - TM['all']).fade(.2, .3).lp(1500))
# ---------- the alarm + the breath ----------
def alarm(a, b, db):
    k0 = int(np.ceil((a - .1) * 1.55))
    for k in range(k0, int(b * 1.55) + 2):
        t = k / 1.55 + .05
        if a <= t < b - .12: m.at(beep(), t, db=db, align='start', kind='alarm')
alarm(0, EV['expl'] - .1, -8); alarm(EV['bangw'] + .1, END['bang'], -5); alarm(TM['oxy'], END['power'] - .7, -17); alarm(TM['end'], DUR - .05, -9)
def br(t, db=-8, d=.8, sh=0): m.at(breath_(d, False, sh), max(0, t), db=db - 2, align='start', kind='breath in'); m.at(breath_(d * 1.2, True, sh), t + d * 1.02, db=db, align='start', kind='breath out')
br(.02, -4, .55); br(1.25, -4, .5); br(TM['oxy'] + .2, -8, .5); br(TM['away'] + .4, -9, 1.0); br(TM['problem'] + .3, -13, .6); br(TM['end'] + .1, -4, .5)
for t in (TM['cold'] + .05, EV['freezing'] + .2, TM['worse'] + .05): br(t, -4, .6, 9)
br(TM['poison'] + .1, -3, .9); br(EV['poisonw'] + .1, -5, .6); br(TM['round'] + .9, -8, .5); br(EV['homew'] + .5, -11, .8)
# ---------- bang ----------
one('whoosh_big/deep', EV['ship'] - .1, -7, 'push-in', f=lambda c: c.lp(1800)); one('boom/heavy', EV['expl'], 1, 'blown open', 'hit', seed=5, f=lambda c: c.lp(900)); one('impact/deep', EV['expl'] + .02, -1, 'blown open', 'hit', seed=2); one('metal/drop', EV['expl'] + .3, -10, 'pieces', f=lambda c: c.lp(2500))
one('cloth/rustle', TM['ago'] + .3, -15, 'floating'); one('whoosh/airy', EV['fine'] - .12, -12, 'push-in'); one('note/glockenspiel', EV['fine'] + .1, -12, 'fine', pitch='D6')
one('whoosh_big/deep', EV['landw'] - .15, -7, 'fly to the window', seed=4, f=lambda c: c.lp(1800)); one('note/glockenspiel', EV['moonw'] + .1, -14, 'the Moon', pitch='A5')
one('switch/panel', EV['bangw'] - .1, -2, 'one switch', 'hit'); one('boom/heavy', EV['bangw'] + .02, 3, 'BANG (dull)', 'hit', seed=3, f=lambda c: c.lp(420)); one('hit/metal', EV['bangw'] + .03, -9, 'hull rings', 'hit', f=lambda c: c.pitch(-9).lp(1600)); one('gasp/breath', EV['bangw'] + .15, -11, 'gasp'); m.at(groan(1.0, 60), EV['bangw'] + .25, db=-7, align='start', kind='hull creak')
one('whoosh/airy', EV['leaking'] - .08, -11, 'push-in'); m.at(groan(1.4, 52), TM['oxy'] + .5, db=-10, align='start', kind='hull creak')
m.seq(lambda i: es('toggle/rocker_off', seed=i % 3 + 1), list(np.linspace(TM['power'] + .15, EV['dying'] + .3, 9)), db=-7, kind='lamps die'); one('delete/drop', EV['dying'], -11, 'power down', f=lambda c: c.pitch(-12))
one('whoosh_big/deep', EV['two00'] - .1, -7, 'pull-back', seed=5, f=lambda c: c.lp(1500)); one('note/felt_piano', EV['awayw'], -10, 'tiny Earth', pitch='E5')
# ---------- the lander ----------
m.seq(lambda i: es('step/metal', seed=i % 4 + 1), list(np.arange(TM['climb'] + .15, EV['works0'] - .4, .37)), db=-10, kind='climbing'); m.at(groan(1.3, 80), TM['climb'] + 1.0, db=-13, align='start', kind='hull creak'); one('whoosh/airy', EV['works0'] - .5, -11, 'push-in', seed=3)
one('whoosh_big/deep', EV['landerw'] - .25, -7, 'fly in', seed=2, f=lambda c: c.lp(1800)); one('note/pizzicato', EV['landerw'] + .2, -8, 'spidery', pitch='G4'); one('note/pizzicato', EV['probw'], -7, 'problem', pitch='C4')
one('cloth/rustle', TM['two'] + .2, -11, 'comfy'); one('success/click', EV['twom'], -11, 'two'); one('success/click', EV['twod'], -11, 'thumbs up', seed=2)
one('cork/pop', EV['threem'] - .06, 0, 'the third pops in', 'hit'); one('cloth/rustle', EV['threem'] + .05, -6, 'squeeze', seed=3); one('balloon/squeak' if False else 'floor/creak', EV['threem'] + .2, -12, 'squeezed', f=lambda c: c.pitch(5)); one('note/pizzicato', EV['four'] + .1, -8, 'four', pitch='E3')
m.seq(lambda i: es('toggle/rocker_off', seed=i % 4 + 1), list(np.linspace(EV['switchw'], EV['offw'] - .1, 12)), db=-5, kind='switches off'); one('switch/industrial', EV['offw'], -4, 'dark', 'hit', f=lambda c: c.trim(0, 1.2).fade(.002, .7).lp(2500))
one('ice/crack', EV['freezing'] - .02, -7, 'frost grows', f=lambda c: c.trim(0, .9).fade(.01, .4)); one('teeth/chatter', EV['freezing'] + .1, -9, 'shivering'); m.at(groan(1.5, 45), EV['coldw'], db=-11, align='start', kind='hull creak'); one('whoosh/airy', EV['freezing'] - .1, -11, 'push-in')
one('whoosh/deep', EV['worsew'] - .15, -7, 'push-in'); one('stab/chord', EV['worsew'], -11, 'worse', seed=3, f=lambda c: c.lp(1500))
m.seq(lambda i: es('clock/tick', seed=i % 3 + 1), list(TM['poison'] + np.cumsum(np.linspace(.26, .1, 9))), db=-9, kind='the needle climbs'); m.seq(lambda i: beep(.12), [EV['poisonw'], EV['poisonw'] + .25], db=-13, kind='gauge alarm')
one('shine/sweep', TM['filt'] + .1, -12, 'filter'); one('success/fifth', EV['fix'], -10, 'fix')
for t, d in ((EV['squarew'] + 1 / 30, 1), (EV['roundw'] - 5 / 30, 0)): one('hit/wood', t, d, 'BONK', 'hit', seed=2); one('knock/hollow', t + .01, d - 2, 'bonk', 'hit'); one('hit/metal', t + .01, d - 14, 'ring', f=lambda c: c.pitch(-4).lp(2500))
one('swipe/hand', EV['holes'] + .02, -9, 'turns it'); one('note/pizzicato', EV['roundw'] + .28, -7, 'no.', pitch='D#3')
# ---------- Earth ----------
one('whoosh/airy', TM['earth'], -10, 'cut'); m.seq(lambda i: es('step/wood' if False else 'step/stone', seed=i % 4 + 1).lp(2500), [TM['earth'] + .08, TM['earth'] + .3, TM['earth'] + .5], db=-9, kind='hurries in'); one('whoosh/airy', EV['engs'], -11, 'push-in', seed=3)
for i, (s_, d) in enumerate((('paper/ball', -8), ('bag/drop', -4), ('chain/rattle', -14), ('knock/table', -3))): one(s_, EV['grab'] + .32 + .2 * i, d, 'falls on the table', f=lambda c: c.trim(0, min(.8, c.x.shape[1] / SR)).fade(.002, .2))
one('paper/ball', TM['bag'] + .1, -5, 'plastic bag', seed=2, f=lambda c: c.hp(900)); one('whoosh/plank', TM['card'], -7, 'cardboard'); one('knock/hollow', TM['card'] + .18, -8, 'cardboard'); one('floor/creak', TM['hose'], -9, 'hose', f=lambda c: c.pitch(7).trim(0, .6).fade(.01, .2))
one('tape/roll', TM['build'], 0, 'tape', 'hit', f=lambda c: c.trim(0, .55).fade(.005, .05)); one('tape/roll', EV['buildw'] - .1, -2, 'tape', seed=2, f=lambda c: c.trim(0, .4).fade(.005, .05)); one('tape/roll', TM['copy'] + .15, -2, 'tape', seed=3, f=lambda c: c.trim(0, .5).fade(.005, .05)); one('lock/latch', END['copy'] - .2, -5, 'plugged in')
m.at(noise(.9, 400, 2500, .1, 1).fade(.1, .5), EV['itw'], db=-9, align='start', kind='air flows'); one('success/triad', EV['worksw'], -4, 'IT WORKS', 'hit'); one('laugh/crowd', EV['worksw'] + .2, -14, 'relief', f=lambda c: c.trim(0, .8).fade(.05, .3))
one('whoosh_big/deep', EV['around'] - .1, -5, 'around the Moon', seed=5, f=lambda c: c.lp(1500)); m.swell(es('riser/dark', seed=4), EV['back'], db=-7, kind='falling')
one('fire/whoosh', EV['back'] - .1, -1, 'fire', 'hit'); one('boom/deep', EV['back'], -5, 'hits the air', seed=2); m.at(groan(1.3, 90), TM['radio'], db=-5, align='start', kind='hull creak')
# ---------- the radio goes silent ----------
m.at(noise(max(.3, EV['silent'] - TM['radio']), 900, 3800, .5, 17), TM['radio'], db=-9, align='start', kind='radio static'); one('toggle/rocker_off', EV['silent'], -3, 'click: nothing', 'hit'); m.at(breath_(.8), EV['every'] + .1, db=-17, align='start', kind='one breath'); m.seq(lambda i: es('clock/tick', seed=1), [TM['waits'] + .3, TM['waits'] + .9, TM['waits'] + 1.5], db=-17, kind='a clock')
# ---------- parachutes ----------
t = EV['chutew']; one('whip/crack', t - .02, 0, 'SNAP', 'hit', f=lambda c: c.trim(0, .8).fade(.001, .4)); one('cloth/flag', t, 2, 'canopies open', 'hit'); one('whoosh_big/deep', t - .12, 0, 'pull-out', 'hit', seed=4); one('boom/deep', t + .02, -4, 'open', 'hit', seed=2); one('crowd/cheer', t + .15, -10, 'the room cheers', f=lambda c: c.trim(0, 2.0).fade(.1, .9))
one('splash/plunge', TM['all'] - .06, -2, 'splashdown', 'hit'); one('splash/big', TM['all'], -6, 'sea', seed=3)
for i, tt in enumerate((TM['all'] - .1, EV['threew'], EV['themw'] - .12)): one('cork/pop', tt, -5, 'a head pops out', seed=i + 1, f=lambda c, i=i: c.pitch(2 * i))
one('success/rise', EV['alive'], -9, 'alive'); one('laugh/crowd', EV['alive'] + .1, -13, 'laughing', seed=2, f=lambda c: c.trim(0, .8).fade(.05, .3))
one('whoosh/low', TM['nobody'], -12, 'far away', f=lambda c: c.lp(700)); one('whoosh_big/deep', EV['farther'] + .1, -3, 'all the way in', seed=5); one('note/glockenspiel', EV['years'], -13, 'years', pitch='E5')
one('tape/roll', TM['tape'] + .25, -8, 'the roll', f=lambda c: c.trim(0, .35).fade(.005, .08)); one('whoosh/airy', EV['roll'] - .1, -9, 'push-in', seed=4); one('note/pizzicato', EV['tapew2'] + .2, -8, 'well?', pitch='A4')
one('switch/panel', TM['end'], -3, 'red light', 'hit'); one('whoosh/deep', TM['end'] + .12, -6, 'back in', seed=6); m.swell(es('riser/dark', seed=5), DUR - .03, db=-9, kind='loop rise')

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
WARM = [('C3', ['E4', 'G4', 'C5', 'G4']), ('D3', ['F#4', 'A4', 'D5', 'A4']), ('E3', ['G4', 'B4', 'E5', 'B4'])]
def mus(a, b, buf, name, fi=.4, fo=.8):
    a = max(0, a)
    if b - a < 3.3:   # the level rider needs 3 s: render longer, then close it at b
        keep = m.music_x.copy(); m.music_x[:] = 0; m.music(Clip(buf, 'earshot:' + name), min(a, DUR - 3.4), min(DUR, max(b, a + 3.4)), fade_in=.01, fade_out=.01, lp=6000, db=7.5)
        t = np.arange(m.music_x.shape[1]) / SR; m.music_x *= (np.interp(t, [a - 1e-3, a + fi, b - fo, b], [0, 1, 1, 0]) ** .5 if b - fo > a + fi else np.interp(t, [a, (a + b) / 2, b], [0, 1, 0]) ** .5).astype(np.float32); m.music_x += keep; return
    m.music(Clip(buf, 'earshot:' + name), a, b, fade_in=fi, fade_out=fo, lp=6000, db=7.5)
P = [0, TM['ago'], EV['bangw'], TM['away'], TM['climb'], TM['switch'], TM['poison'], TM['filt'], TM['earth'], TM['copy'], EV['itw'], TM['moon'], TM['fall'], EV['silent'], EV['chutew'], TM['nobody'], TM['tape'], TM['end'], DUR]
def sec(i, prog, bar, name, fi=.1, fo=.3, a=-.1, b=.25, **kw): mus(P[i] + a, P[i + 1] + b, tune(P[i + 1] - P[i] + 6, prog, bar, **kw), name, fi, fo)
sec(0, DARK, 1.6, 'alarm pulse', fi=.03, a=0, pn=.3, tim=.5); sec(1, SUN, 1.8, 'two minutes ago', fo=.04, b=0, pz=.5, pn=.28, gl=.1); sec(2, DARK, 1.2, 'leaking', a=.05, pn=.28, tim=.5, pz=.25)
sec(3, LOW, 1.9, 'far from home', pad=.42, pn=.34); sec(4, DARK, 1.4, 'the lander', pz=.5, pn=.25, tim=.3); sec(5, LOW, 2.2, 'cold', fi=.4, pad=.42, pn=.28); sec(6, LOW, 1.1, 'the needle', pad=.4, pn=.25, tim=.45)
sec(7, SUN, 1.8, 'square and round', pz=.6, pn=.1); sec(8, WARM, 1.2, 'the table (builds)', pad=.32, pz=.55, pn=.3, tim=.3); sec(9, WARM, .9, 'the copy (builds)', pad=.36, pz=.5, pn=.34, tim=.4)
sec(10, AWE[2:], 1.2, 'it works', fi=.03, pad=.4, pz=.4, pn=.4, gl=.16, st=.25); sec(11, AWE, 1.5, 'the Moon', pad=.42, pn=.34, st=.35, tim=.35); sec(12, DARK, .8, 'fire', fo=.04, b=0, pad=.42, pn=.25, tim=.7, st=.3)
mus(P[13] + .3, P[14] - .05, tune(P[14] - P[13] + 6, [('E3', ['E4'])], 2.6, pad=.3, pn=.12), 'waiting (almost nothing)', .5, .1)
sec(14, [AWE[2], AWE[1], AWE[3]], 1.2, 'PARACHUTES (release)', fi=.02, a=-.02, pad=.42, pn=.4, pz=.5, tim=.55, st=.4, gl=.16); sec(15, LOW, 1.9, 'farther than anyone', fi=.3, pad=.42, pn=.36, st=.15); sec(16, SUN, 1.6, 'a roll of tape', pz=.55, pn=.3, gl=.1)
mus(P[17] - .05, DUR, tune(P[18] - P[17] + 6, DARK, 1.6, pn=.3, tim=.5), 'alarm again', .05, .05)
m.duck(voice, bed_db=-8, shot_db=-3)
m.write(out_fx, music_path=out_music)
