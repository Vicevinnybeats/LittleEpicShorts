"""Day 4 (Flight 1549) effects + music stems. Every cue keys on times.js (the same clock as the picture). Free tools only: earshot designs
(offline renders) + an engine hum synthesised here; the music is composed here from earshot pads / felt piano / pizzicato / timpani notes.
Sound story: warning chime and wind -> warm engine hum (a normal flight) -> two thumps -> the hum winds down and dies on "dead" -> only wind ->
a pulse that tightens with the countdown -> brace, splash -> quiet water on "it floats" -> ferry horn -> tender piano in the cabin -> release -> loop.
usage: python3 sfx_hudson.py <voice.wav> <times.js> <out fx.wav> <out music.wav>"""
import json, os, re, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'audio'))
from realsfx import Mix, Clip, es, SR  # noqa: E402
voice, times_js, out_fx, out_music = sys.argv[1:5]
src = open(times_js).read(); js = lambda k: json.loads(re.search(k + r' = (\{.*?\});', src).group(1))
TM, EV = js('TM'), js('EV'); DUR = float(re.search(r'VDUR = ([\d.]+)', src).group(1))
keys = list(TM); END = {k: (TM[keys[i + 1]] if i + 1 < len(keys) else DUR) for i, k in enumerate(keys)}
m = Mix(DUR, seed=31)
def one(name, t, db, kind, layer=None, seed=2, f=lambda c: c, **kw):
    a = dict(db=db, kind=kind); a.update({'layer': layer} if layer else {}); m.at(f(es(name, seed=seed, **kw)), max(0, t), **a)


# ---------- engine hum (synthesised): fan tone + harmonics + air, with a pitch / level curve ----------
def hum(dur, f0=lambda t: 1 + 0 * t, lev=lambda t: 1 + 0 * t):
    n = int(dur * SR); t = np.arange(n) / SR; ph = 2 * np.pi * np.cumsum(f0(t)) / SR; r = np.random.default_rng(4)
    x = sum(a * np.sin(ph * k * h + k) for k, a, h in ((1, 1, 62), (2, .6, 62.3), (3, .35, 62), (5, .2, 61.8), (8, .16, 62), (13, .1, 62.1)))
    air = np.cumsum(r.standard_normal((2, n)), axis=1); air -= np.apply_along_axis(lambda v: np.convolve(v, np.ones(400) / 400, 'same'), 1, air); air /= np.abs(air).max()
    y = (np.stack([x, np.roll(x, 180)]) * .12 * (1 + .12 * np.sin(2 * np.pi * 1.7 * t)) + air * .5) * lev(t); return Clip((y * .5).astype(np.float32), 'synth:engine hum')
# ---------- beds ----------
wind, wtr, room = es('wind/trees', seed=5), es('wind/trees', seed=2).hp(900), es('room_tone/quiet', seed=5)
AIR = {'hook': -9, 'above': -3, 'people': -14, 'secs': -10, 'birds': -8, 'thump': -6, 'dead': -4, 'grabs': -8, 'unable': -9, 'another': -9, 'canhe': -3, 'cantdo': -10, 'where': -2, 'middle': -7, 'hudson': -9, 'river': -7, 'brace': -7, 'land': -5, 'splash': -5, 'climb': -10, 'freezing': -5, 'ferries': -7, 'nobody': -10, 'all': -13, 'trusted': -13, 'end': -9}
for k, db in AIR.items(): m.bed(wind if db < -6 else wind.hp(250), TM[k], END[k], db=db, fade=.05, kind='air')
for k in ('tower', 'notair'): m.bed(room, TM[k], END[k], db=-6, fade=.05, kind='tower room')
lap = lambda a, b, db, st=.55: m.seq(lambda i: es('step/puddle', seed=i % 4 + 1).lp(1800), list(np.arange(a, b, st)), db=db, kind='water laps')
lap(TM['floats'] + .75, TM['climb'], -19, .7); lap(TM['climb'], TM['ferries'], -21, .9); lap(TM['stays'], TM['walks'], -17, .62)
# engines: alive from "normal", sputter at the thumps, wind down, dead
a, d = TM['normal'], EV['deadw']; L = d + .45 - a; tt1, tt2 = EV['th1'] - a, EV['th2'] - a; td = TM['dead'] - a
f0 = lambda t: np.interp(t, [0, tt2, td, d - a, L], [1, 1, .92, .5, .16]) * (1 + .05 * np.sin(2 * np.pi * 9 * t) * (t > tt1))
lev = lambda t: np.interp(t, [0, .04, tt1, tt1 + .05, tt2, tt2 + .06, td, d - a, d - a + .22, L], [0, .8, .8, 1, .8, 1, .8, .5, .0, 0]) * np.where(t > tt2, .75 + .25 * np.sign(np.sin(2 * np.pi * 11 * t)), 1)
m.at(hum(L, f0, lev), a, db=-3, align='start', kind='engines', norm=True)
# ---------- warning chime: two-tone, in every crisis cockpit ----------
def chime(a, b, db=-13):
    for t in np.arange(a + .03, b - .2, .5): one('note/glockenspiel', t, db, 'warning chime', pitch='E5', f=lambda c: c.trim(0, .3).fade(.002, .1)); one('note/glockenspiel', t + .13, db, 'warning chime', pitch='C5', f=lambda c: c.trim(0, .3).fade(.002, .12))
for k in ('hook', 'secs', 'grabs', 'unable', 'another', 'cantdo', 'hudson'): chime(TM[k], END[k], -12 if k in ('hook', 'grabs') else -17)
crackle = lambda t, db=-9: (one('tape/roll', t, db, 'radio', seed=3, f=lambda c: c.trim(.1, .24).bp(900, 3200)), one('switch/electronic', t + .02, db + 1, 'radio click', seed=2))
# ---------- hook ----------
one('boom/heavy', 0.0, -8, 'shudder', seed=5, f=lambda c: c.lp(260)); one('whoosh/airy', EV['enginesw'] - .1, -7, 'push-in')
one('whoosh_big/deep', EV['york'] - .5, -3, 'pull-out over the city', seed=4); one('gasp/breath', TM['people'] + .15, -13, 'passengers', seed=2); one('whoosh/airy', EV['fifty'] - .1, -9, 'push-in', seed=3)
one('toggle/key_down', TM['secs'] + .02, -5, 'clock'); one('stab/chord', EV['eight'], -9, '208', 'hit', seed=5, f=lambda c: c.lp(1800))
# ---------- birds ----------
one('whoosh/airy', EV['birdsw'] - .15, -8, 'push-in', seed=5); m.seq(lambda i: es('wings/flap', seed=i % 3 + 1), [TM['birds'] + .05, TM['birds'] + .3, TM['birds'] + .6], db=-7, kind='wings')
for k, s_ in (('th1', 5), ('th2', 4)): one('boom/heavy', EV[k], 0, 'THUMP', 'hit', seed=s_, f=lambda c: c.lp(900)); one('land/wood', EV[k], -3, 'thump', 'hit', seed=2, f=lambda c: c.lp(900)); one('impact/metal', EV[k] + .02, -9, 'blades', seed=s_, f=lambda c: c.lp(4000)); one('whoosh/cloth', EV[k] + .05, -9, 'feathers', seed=s_)
one('switch/industrial', EV['deadw'] + .02, -7, 'dead', 'hit', seed=2, f=lambda c: c.lp(1400).trim(0, .5).fade(.002, .3))
# ---------- no engines ----------
one('dumbbell/grab', EV['grabsw'], -3, 'hands on the wheel', 'hit'); one('whoosh/cloth', EV['grabsw'] - .08, -8, 'grab', seed=3); one('whoosh/airy', EV['controls'] - .15, -8, 'push-in', seed=2)
crackle(TM['tower']); crackle(EV['turn'] - .06); crackle(EV['come'] + .55, -11); one('whoosh/airy', EV['come'] - .1, -9, 'push-in', seed=4)
crackle(EV['were'] - .12, -11); one('whoosh/airy', EV['were'], -8, 'push-in', seed=3); one('boom/heavy', EV['unablew'], -9, 'unable', seed=5, f=lambda c: c.lp(300))
one('whoosh/stick', TM['another'] + .2, -9, 'he points', seed=2); one('whoosh_big/deep', EV['make'] - .1, -4, 'glide', seed=2)
one('whoosh/airy', EV['cant'] - .1, -7, 'push-in', seed=5); one('boom/heavy', EV['cant'] + .02, -7, "can't", seed=4, f=lambda c: c.lp(300))
one('whoosh_big/deep', EV['land'] - .1, -2, 'crane out', seed=5); one('pass/jet', TM['middle'] + .45, -2, 'low over the roof', f=lambda c: c.lp(2500).trim(1.2, 3.6).fade(.3, .8)); one('gasp/breath', TM['middle'] + .35, -12, 'gasp', seed=4)
one('whoosh/airy', EV['hudsonw'] - .15, -8, 'push-in', seed=2); one('timpani/hit', EV['hudsonw'], -7, 'Hudson', 'hit')
crackle(TM['notair'], -12); one('note/pizzicato', EV['airport2'] + .22, -7, 'dead-pan', pitch='C3')
one('whoosh/pass', TM['river'], -8, 'hard cut', seed=3); one('ice/crack', EV['january'] + .05, -3, 'ice', 'hit'); one('whoosh/airy', EV['january'] - .1, -8, 'push-in', seed=4); one('note/pizzicato', EV['january'] + .42, -7, 'brr', pitch='F#3')
# ---------- brace, splash, quiet ----------
m.swell(es('riser/rush', seed=4), EV['impact'], db=-4, kind='brace'); m.seq(lambda i: es('whoosh/cloth', seed=i % 4 + 1), [TM['brace'] + .25, TM['brace'] + .32, TM['brace'] + .4], db=-9, kind='they duck')
one('pass/jet', TM['land'] + .02, -3, 'comes down', f=lambda c: c.lp(2500).trim(1.6, 3.0).fade(.15, .7)); one('whoosh_big/deep', EV['it'] - .1, -7, 'crane out over the river', seed=3, f=lambda c: c.lp(2500))
one('boom/heavy', EV['impact'], 2, 'IMPACT', 'hit', seed=5); one('thunder/crack', EV['impact'] + .02, -4, 'wall of water', seed=2, f=lambda c: c.lp(3500).trim(0, 1.3).fade(.01, .6)); one('splash/plunge', EV['impact'] + .02, 0, 'splash', 'hit', f=lambda c: c.pitch(-7)); one('splash/plunge', EV['impact'] + .2, -2, 'splash', seed=3, f=lambda c: c.pitch(-10)); one('splash/plunge', EV['impact'] + .42, -5, 'splash', seed=4, f=lambda c: c.pitch(-5))
one('water/plop', EV['it'] + .1, -9, 'it floats', seed=2); one('note/glockenspiel', EV['it'] + .3, -13, 'it floats', pitch='G5'); one('note/glockenspiel', EV['it'] + .44, -13, 'it floats', pitch='D6')
# ---------- rescue ----------
one('whoosh/airy', EV['wings'] - .35, -9, 'truck-in', seed=3); m.seq(lambda i: es('step/concrete', seed=i % 4 + 1).lp(900), list(np.arange(TM['climb'] + .2, EV['wings'], .24)), db=-15, kind='steps on the wing')
one('ice/crack', EV['freezingw'] - .02, -5, 'freezing', 'hit', seed=2); one('whoosh/airy', EV['freezingw'] - .15, -9, 'push-in', seed=5)
one('ship_horn/blast', TM['ferries'] + .03, -4, 'ferry horn', f=lambda c: c.trim(0, 1.7).fade(.02, .6)); m.bed(es('motorboat/run', seed=2).lp(900), TM['ferries'], END['ferries'], db=-9, fade=.08, kind='ferry'); one('whoosh_big/deep', EV['racing'] - .2, -6, 'ferries', seed=4)
# ---------- the cabin ----------
one('note/pizzicato', EV['doesnt'], -7, "doesn't", pitch='D3'); one('whoosh/airy', EV['doesnt'] - .1, -10, 'push', seed=2)
one('drink/pour', TM['filling'] + .1, -7, 'water comes in', f=lambda c: c.pitch(-6).trim(.4, 2.4).fade(.2, .5)); one('whoosh/pass', TM['twice'] - .02, -9, 'again', seed=5)
m.seq(lambda i: es('step/puddle', seed=i % 4 + 1).pitch(-3), list(np.arange(TM['walks'] + .05, TM['checks'] + .1, .37)), db=-6, kind='wading')
one('toggle/up', TM['walks'] + .02, -7, 'torch'); one('whoosh/airy', EV['sure'] + .05, -11, 'arc', seed=4); m.seq(lambda i: es('step/puddle', seed=i % 4 + 1).pitch(-2), [EV['sure'] + .3, EV['left'] - .1], db=-9, kind='wading')
one('note/glockenspiel', EV['is'] + .25, -11, 'nobody', pitch='D6')
one('whoosh/airy', EV['allw'] - .15, -7, 'push-in', seed=3); one('crowd/cheer', EV['alive'] - .1, -9, 'cheer', seed=2, f=lambda c: c.trim(0, 1.5).fade(.1, .8)); one('ship_horn/blast', EV['alive'] + .2, -14, 'far horn', seed=2, f=lambda c: c.trim(0, 1.1).fade(.05, .5))
one('whoosh/airy', EV['trust'], -11, 'push', seed=2); one('note/pizzicato', EV['riverq'] + .15, -9, 'would you?', pitch='A3')
one('whoosh/pass', TM['end'], -8, 'back to the start', seed=6); chime(TM['end'], DUR + .2, -12)

# ---------- music ----------
def place(buf, clip, t, g=1.0):
    i = int(t * SR); x = clip.x[:, :max(0, buf.shape[1] - i)]; buf[:, i:i + x.shape[1]] += x * g
up = lambda r: r[:-1] + str(int(r[-1]) + 1)
def tune(dur, prog, bar, pad=0.3, pz=0.0, pn=0.3, tim=0.0, gl=0.0):
    buf = np.zeros((2, int((dur + 3) * SR)), np.float32)
    for b in range(int(dur / bar) + 1):
        root, arp = prog[b % len(prog)]; t0 = b * bar; k = len(arp)
        place(buf, es('pad/warm', seed=4, dur=bar + 1.2, pitch=root).lp(2200), t0, pad)
        if tim: place(buf, es('timpani/hit').lp(500), t0, tim)
        if pz: place(buf, es('note/pizzicato', seed=2, pitch=up(root)), t0, pz + .15); place(buf, es('note/pizzicato', seed=3, pitch=up(root)), t0 + bar / 2, pz * .8)
        for i, n in enumerate(arp):
            if pz: place(buf, es('note/pizzicato', seed=2, pitch=n), t0 + (i + .5) * bar / k, pz * .8)
            if pn: place(buf, es('note/felt_piano', seed=2, pitch=n), t0 + i * bar / k, pn)
        if gl: place(buf, es('note/glockenspiel', seed=2, pitch=arp[b % k].replace('4', '5')), t0 + bar * .75, gl)
    return buf
def pulse(dur, roots, beat, g0=.4, g1=1.0):   # the countdown: a low string-like ostinato that climbs and gets louder
    buf = np.zeros((2, int((dur + 3) * SR)), np.float32); n = int(dur / beat) + 1
    for i in range(n):
        g = g0 + (g1 - g0) * i / n; r = roots[min(len(roots) - 1, int(i * beat / dur * len(roots)))]
        place(buf, es('note/pizzicato', seed=i % 3 + 1, pitch=r + '3'), i * beat, g); place(buf, es('note/felt_piano', seed=2, pitch=r + '3'), i * beat, g * (.8 if i % 4 == 0 else .3))
        if i % 4 == 0: place(buf, es('timpani/hit').lp(400), i * beat, .55 * g)
        if i % 8 == 0: place(buf, es('pad/warm', seed=4, dur=8 * beat + 1, pitch=r + '2').lp(1800), i * beat, .4 * g + .1)
    return buf
SCORE = np.zeros((2, int((DUR + 1) * SR)), np.float32)   # one score buffer: sections shorter than 3 s are fine
def mus(a, b, buf, name, fi=.4, fo=.8, db=7.5):
    i, n = int(max(0, a) * SR), int((b - max(0, a)) * SR); x = buf[:, :n].copy(); n = x.shape[1]; t = np.arange(n) / SR
    x *= np.minimum(1, t / max(fi, .005)) * np.minimum(1, (n / SR - t) / max(fo, .005)); x *= 10 ** ((db - 7.5) / 20) * .1 / (np.sqrt((x ** 2).mean()) + 1e-6)
    x = x[:, :SCORE.shape[1] - i]; SCORE[:, i:i + x.shape[1]] += x
WARM = [('G2', ['B4', 'D5', 'G4', 'D5']), ('C3', ['E4', 'G4', 'C5', 'G4'])]
TENDER = [('E3', ['E4', 'G4', 'B4']), ('C3', ['E4', 'G4', 'C5']), ('G2', ['D4', 'G4', 'B4']), ('D3', ['D4', 'F#4', 'A4'])]
FULL = [('G2', ['G4', 'B4', 'D5', 'G5', 'D5', 'B4']), ('C3', ['G4', 'C5', 'E5', 'G5', 'E5', 'C5']), ('D3', ['A4', 'D5', 'F#5', 'A5', 'F#5', 'D5'])]
mus(0, TM['normal'], pulse(TM['normal'] + .5, ['D', 'D', 'F', 'E'], .25, .7, .85), 'pulse (hook)', fi=.02, fo=.08)
mus(TM['normal'], EV['th1'], tune(EV['th1'] - TM['normal'] + 1, WARM, 1.6, pz=.6, pn=.35, gl=.12), 'a normal flight', fi=.05, fo=.06)
mus(EV['grabsw'], EV['impact'], pulse(EV['impact'] - EV['grabsw'] + .2, ['D', 'D', 'F', 'E', 'G', 'F', 'A', 'G#', 'A#', 'A'], .25, .45, 1.15), 'pulse (208 seconds)', fi=.1, fo=.05)
mus(EV['it'], TM['stays'] + .3, tune(TM['stays'] - EV['it'] + 1, WARM, 2.2, pad=.45, pz=.0, pn=.35, gl=.12), 'it floats', fi=.5)
mus(TM['stays'], EV['fifty2'] + .2, tune(EV['fifty2'] - TM['stays'] + 1, TENDER, 2.4, pad=.42, pn=.45), 'the cabin', fi=.4)
mus(EV['fifty2'] - .1, TM['end'] + .1, tune(TM['end'] - EV['fifty2'] + 1, FULL, 1.6, pad=.45, pz=.5, pn=.42, tim=.35, gl=.18), 'all alive', fi=.15, fo=.3, db=9)
mus(TM['end'], DUR, pulse(DUR - TM['end'] + .5, ['D'], .25, .6, .7), 'pulse (loop)', fi=.05, fo=.02)
m.music(Clip(SCORE, 'earshot:score'), 0, DUR, fade_in=.02, fade_out=.02, lp=6000, db=7.5)
m.duck(voice, bed_db=-8, shot_db=-3)
m.write(out_fx, music_path=out_music)
