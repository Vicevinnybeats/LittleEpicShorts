"""Day 2 (Ann Hodges, ~50 s landlady cut) effects + music stems, modelled on alkemade_zelva/sfx_alkemade.py.
Every cue keys on the shot starts in times.js (the same clock as the picture). Free tools only: earshot designs
(pip, offline renders); the music is composed here from earshot pads / felt-piano / pizzicato notes (no samples, no licences).
Music: drone + strings under the cold open, a warm felt-piano figure while she naps, tension from the bang through the crash,
then a light pizzicato + piano figure from the doctor to the end;
written at about -26 LUFS (+7.5 dB over realsfx.MUSIC_BASE, as in Day 2).
usage: python3 sfx_hodges.py <voice.wav> <times.js> <out fx.wav> <out music.wav>"""
import json, os, re, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'audio'))
from realsfx import Mix, Clip, es, SR, loop_fill  # noqa: E402

voice, times_js, out_fx, out_music = sys.argv[1:5]
src = open(times_js).read()
TM = json.loads(re.search(r'TM = (\{.*?\});', src).group(1)); EV = json.loads(re.search(r'EV = (\{.*?\});', src).group(1)); VDUR = float(re.search(r'VDUR = ([\d.]+)', src).group(1))
DUR = VDUR
keys = list(TM); END = {k: (TM[keys[i + 1]] if i + 1 < len(keys) else DUR) for i, k in enumerate(keys)}
S = lambda k, u=0.0: TM[k] + u * (END[k] - TM[k])  # noqa: E731  time at fraction u of shot k
span = lambda a, b=None: (TM[a], END[b or a])  # noqa: E731
FPS = 30

m = Mix(DUR, seed=73)

# ---------- sounds ----------
room = es('room_tone/quiet', seed=5)
tick = es('clock/ticktock', seed=3)
town = es('city/distant', seed=3).lp(2500)
street = es('city/street', seed=3).lp(3000)
trees = es('wind/trees', seed=5)
open_w = es('wind/open', seed=5)
window = es('wind/window', seed=5)
drone = es('drone/dark', seed=4)
engine = es('tractor/idle', seed=2).lp(700)

# ---------- beds, per shot ----------
ROOM = ['hook', 'dive', 'hit', 'asleep', 'bang', 'smash', 'hip', 'pounds', 'end']
for k in ROOM:
    a, b = span(k)
    m.bed(room, a, b, db=-6, fade=.05, kind='living room')
    if k in ('asleep', 'end'):
        m.bed(tick, a, b, db=-7, fade=.05, kind='wall clock')
for k in ('hit', 'smash', 'hip', 'pounds'):
    a, b = span(k); m.bed(window.lp(1500), a, b, db=-16, fade=.05, kind='draught from the hole')
for k in ('landlady', 'house', 'tug', 'letgo', 'hitme', 'sale', 'whose', 'woman'):
    a, b = span(k)
    m.bed(town, a, b, db=-10, fade=.05, kind='small town afternoon')
    m.bed(trees, a, b, db=-12, fade=.05, kind='wind in the trees')
for k in ('crowd', 'reporters', 'airforce', 'first'):
    a, b = span(k)
    m.bed(street, a, b, db=-7, fade=.05, kind='people in the street')
    m.bed(trees, a, b, db=-15, fade=.05, kind='wind in the trees')
for k in ('crowd', 'reporters', 'first'):
    a, b = span(k); m.bed(es('laugh/crowd', seed=3).lp(1100), a, b, db=-20, fade=.3, kind='crowd murmur')
for k in ('side', 'real'):
    a, b = span(k); m.bed(room, a, b, db=-5, fade=.05, kind="doctor's office / lab"); m.bed(tick.lp(3000), a, b, db=-16, fade=.05, kind='office clock')
for k in ('pays',):
    a, b = span(k); m.bed(room, a, b, db=-4, fade=.05, kind='courtroom'); m.bed(es('laugh/crowd', seed=5).lp(900), a, b, db=-24, fade=.2, kind='courtroom murmur')

# ---------- cold open: the rock is already through the ceiling; it hits her on "hit her" ----------
m.at(es('crash/bright', seed=2).lp(4500), 0.0, db=-5, kind='ceiling bursts (frame 0)')
m.seq(lambda i: es('land/wood', seed=i % 4 + 1), [0.25 + 0.3 * k for k in range(5)], db=-15, kind='plaster bits')
m.at(es('whoosh_big/deep', seed=2).pitch(-7), S('dive', 0), db=-6, kind='slow-motion fall (dive)')
m.at(es('rumble/quake', seed=3).lp(400), S('dive', 0), db=-12, kind='slow-motion rumble')
m.at(es('whoosh/pass', seed=3), EV['hitw'] - .25, db=-7, kind='rock snaps down')
m.swell(es('riser/rush', seed=4), EV['hitw'], db=-8, kind='rock falls')
m.at(es('impact/punch', seed=2), EV['hitw'], db=-2, kind='rock hits her', layer='hit')
m.at(es('hurt/thud', seed=3), EV['hitw'], db=-4, kind='thud')
m.at(es('gasp/breath', seed=3), EV['hitw'] + .1, db=-8, kind='she gasps')
m.at(es('stab/chord', seed=4).lp(3000), S('landlady', 0), db=-9, kind='hard cut: the landlady')
m.seq(lambda i: es('step/heels', seed=i % 4 + 1), list(np.arange(S('landlady', .05), S('landlady', .5), .25)), db=-13, kind='landlady stomps')
m.at(es('gavel/strike', seed=3), EV['suingw'] + .2, db=-4, kind='gavel (suing)', layer='hit')

# ---------- the night it happened ----------
m.at(es('whoosh/cloth', seed=2), S('asleep', .1), db=-13, kind='quilt')
m.swell(es('rise/tension', seed=3), EV['bangw'], db=-9, kind='then...')
m.at(es('whoosh_big/deep', seed=4).lp(1500), EV['bangw'] - .5, db=-9, kind='falls on the roof (heard inside)')
m.at(es('boom/heavy', seed=5), EV['bangw'], db=0, kind='BANG', layer='hit')
m.at(es('break/rock', seed=3), EV['bangw'] + .02, db=-3, kind='roof breaks', layer='hit')
m.at(es('crash/dark', seed=4), EV['bangw'] + .04, db=-4, kind='shingles')
m.at(es('crash/bright', seed=3).lp(5000), S('smash', 0) + 4 / FPS, db=-3, kind='ceiling smashes', layer='hit')
m.seq(lambda i: es('land/wood', seed=i % 4 + 1), [S('smash', 0) + .3 + .23 * k for k in range(5)], db=-12, kind='plaster and laths fall')
m.at(es('impact/metal', seed=4).lp(2500), EV['bounces'], db=-3, kind='rock hits the radio', layer='hit')
m.at(es('hit/wood', seed=4), EV['bounces'] + .02, db=-6, kind='radio cabinet')
m.at(es('crackle/vinyl', seed=2).trim(0, .9).fade(.01, .3).hp(800), EV['bounces'] + .05, db=-14, kind='radio static')
m.at(es('impact/punch', seed=4), EV['slams'], db=-1, kind='hits her hip', layer='hit')
m.at(es('hurt/thud', seed=4), EV['slams'], db=-3, kind='thud')
m.at(es('gasp/breath', seed=2), EV['slams'] + .12, db=-6, kind='she gasps')
m.at(es('hit/wood', seed=5).lp(1200), S('pounds', .05), db=-9, kind='rock on the scale')
m.at(es('tick/glass', seed=3), S('pounds', .1), db=-12, kind='scale needle')

# ---------- doctor ----------
m.at(es('stab/chord', seed=5).lp(2500), EV['blue'], db=-12, kind='the bruise')
m.at(es('paper/page', seed=2), EV['brokenw'] + .1, db=-8, kind='x-ray')

# ---------- crowd, police, reporters, Air Force, lab ----------
m.seq(lambda i: es('step/concrete', seed=i % 4 + 1), list(np.arange(S('crowd', .05), S('crowd', .5), .3)), db=-14, kind='people arrive')
m.at(es('car_door/slam', seed=2), S('reporters', .02), db=-8, kind='police car door')
def pops(id_, pers):
    a, b = round(TM[id_] * FPS), round(END[id_] * FPS); out = []
    for per, ph in pers:
        out += [f / FPS for f in range(a, b) if (f + ph) % per == 0]
    return sorted(out)
SHUT = ['shutter/film', 'camera/shutter', 'shutter/mirror']
for id_, pers in (('reporters', [(19, 0), (23, 9), (17, 5)]), ('first', [(21, 0), (25, 11), (18, 6)]), ('crowd', [(27, 3), (31, 15)])):
    m.seq(lambda i: es(SHUT[i % 3], seed=i % 3 + 1), pops(id_, pers), db=-9, kind='press cameras')
m.at(es('car_door/slam', seed=3), S('airforce', .05), db=-8, kind='officer gets out')
m.at(es('tick/glass', seed=2), S('real', .1), db=-12, kind='magnifier')
m.at(es('stab/chord', seed=3).lp(3000), EV['meteor'], db=-9, kind='it is real')
m.at(es('note/glockenspiel', seed=2, pitch='A5'), EV['tobehit'], db=-15, kind='the first ever')

# ---------- the landlady's claim ----------
m.at(es('rise/tension', seed=5), S('house', 0), db=-12, kind='but then')
m.at(es('stab/chord', seed=7).lp(2000), EV['myhouse'], db=-11, kind='my house')
m.seq(lambda i: es('whoosh/cloth', seed=i % 3 + 1), list(np.arange(S('tug', .05), EV['suesw'], .3)), db=-12, kind='tug-of-war')
m.at(es('gavel/strike', seed=2), EV['suesw'] + .3, db=-3, kind='gavel (she sues)', layer='hit')
m.at(es('stab/chord', seed=8).lp(3000), EV['hitme'], db=-10, kind='it hit me!')
m.seq(lambda i: es('paper/page', seed=i % 3 + 1), [EV['dollars'] + .15 * k for k in range(4)], db=-13, kind='bills handed over')
m.at(es('note/glockenspiel', seed=2, pitch='E6'), EV['keepit'], db=-14, kind='she keeps it')
m.at(es('whoosh/airy', seed=4), S('sale', 0), db=-8, kind='and then?')
m.at(es('crow/caw', seed=6), EV['buy'] + .3, db=-15, kind='crow')
m.at(es('stab/chord', seed=6).lp(2500), EV['housew'], db=-12, kind='the house...')

# ---------- end: back to the start (the loop) ----------
m.at(es('whoosh/pass', seed=6), S('end', .05), db=-12, kind='push back to frame 0')
m.swell(es('riser/air', seed=5), DUR - .05, db=-8, kind='loop rise')

# ---------- music (composed from earshot pads and notes) ----------
def place(buf, clip, t, g=1.0):
    i = int(t * SR); x = clip.x[:, :max(0, buf.shape[1] - i)]; buf[:, i:i + x.shape[1]] += x * g

def piano_bed(dur, prog, bar, pad_g=0.35, note='note/felt_piano', ng=0.6, steps=6):
    buf = np.zeros((2, int((dur + 3) * SR)), np.float32)
    for b in range(int(dur / bar) + 1):
        root, arp = prog[b % len(prog)]; t0 = b * bar
        place(buf, es('pad/warm', seed=4, dur=bar + 1.2, pitch=root).lp(1800), t0, pad_g)
        for j, n in enumerate(arp[:steps]):
            place(buf, es(note, seed=2, pitch=n), t0 + j * bar / steps, ng if j else ng + 0.2)
    return buf

def tension(dur, notes, step=5.0):
    buf = np.zeros((2, int((dur + 4) * SR)), np.float32)
    d = es('drone/dark', seed=5, dur=12, pitch='D2').lp(500)
    buf += loop_fill(d.x, buf.shape[1], int(2 * SR), 0) * 0.5
    for i, n in enumerate(notes * 4):
        if i * step > dur: break
        place(buf, es('pad/strings', seed=3, dur=step + 1.5, pitch=n).lp(2500), i * step, 0.5)
    return buf

# the bed never stops: sections overlap by their fades. 1) cold open: a low drone + string pads under the hook and the landlady
A1 = TM['asleep']
m.music(Clip(tension(A1 + 2, ['D2', 'A#1']), 'earshot:drone + strings (cold open)'), 0, A1 + .8, fade_in=.05, fade_out=1.0, lp=3500, db=7.5)
# 2) the night: warm felt piano while she naps, D major, until the bang
A2, B2 = TM['asleep'], TM['bang']
TOWN = [('D3', ['D4', 'F#4', 'A4', 'F#4', 'D5', 'A4']), ('A2', ['C#4', 'E4', 'A4', 'E4', 'C#5', 'A4'])]
m.music(Clip(piano_bed(B2 - A2 + 3, TOWN, 2.4), 'earshot:felt piano + warm pad (nap)'), A2 - .4, B2 + .8, fade_in=.6, fade_out=1.0, lp=4500, db=7.5)
# 3) tension from the bang through the crash
A3, B3 = TM['bang'], TM['side']
m.music(Clip(tension(B3 - A3 + 3, ['D2', 'A#1', 'C2', 'A1'], step=2.5), 'earshot:drone + string pads (crash)'), A3 - .6, B3 + .8, fade_in=.6, fade_out=1.2, lp=3500, db=7.5)
# 4) aftermath to the end: light pizzicato over felt piano, G major
A4 = TM['side']
AFTER = [('G2', ['G4', 'B4', 'D5', 'B4']), ('D3', ['F#4', 'A4', 'D5', 'A4']), ('E3', ['E4', 'G4', 'B4', 'G4']), ('C3', ['E4', 'G4', 'C5', 'G4'])]
pz = piano_bed(DUR - A4 + 2, AFTER, 2.2, pad_g=0.3, note='note/pizzicato', ng=0.55, steps=4)
pz += piano_bed(DUR - A4 + 2, [(r, [a[0], a[2]]) for r, a in AFTER], 2.2, pad_g=0.0, note='note/felt_piano', ng=0.35, steps=2)
m.music(Clip(pz, 'earshot:pizzicato + felt piano (aftermath)'), A4 - .6, DUR, fade_in=1.0, fade_out=0.5, lp=4500, db=7.5)
m.music_level(TM['bang'] - 1.0, EV['bangw'] + .4, 4, ramp=0.8)
m.swell(es('riser/air', seed=3), EV['bangw'], db=-12, kind='music swell into the bang')
m.music_level(TM['house'], TM['pays'], 3, ramp=1.0)                 # the claim -> it hit me!
m.swell(es('riser/air', seed=4), EV['hitme'], db=-13, kind='music swell into "it hit me!"')
m.music_level(TM['whose'], DUR, 4, ramp=1.0)                         # the question + the loop line
m.duck(voice, bed_db=-8, shot_db=-3)
m.write(out_fx, music_path=out_music)
