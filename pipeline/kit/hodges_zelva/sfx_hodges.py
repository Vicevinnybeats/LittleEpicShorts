"""Day 3 (Ann Hodges, the Sylacauga meteorite) effects + music stems, modelled on alkemade_zelva/sfx_alkemade.py.
Every cue keys on the shot starts in times.js (the same clock as the picture). Free tools only: earshot designs
(pip, offline renders); the music is composed here from earshot pads / felt-piano / pizzicato notes (no samples, no licences).
Music: a low drone under the flash-forward, a warm small-town felt-piano figure while she naps, tension (drone + string pads)
from the streak in the sky until she wakes, then a light pizzicato + piano figure for the aftermath to the end;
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

# ---------- beds, per shot (v3 shot ids) ----------
ROOM = ['hook', 'lived', 'aft', 'smash', 'radio', 'hip', 'wakes', 'hole', 'pounds', 'end']
for k in ROOM:
    a, b = span(k)
    m.bed(room, a, b, db=-6, fade=.05, kind='living room')
    if k in ('hook', 'aft', 'end'):
        m.bed(tick, a, b, db=-9 if k != 'aft' else -5, fade=.05, kind='wall clock')
m.bed(window, *span('hole'), db=-8, fade=.05, kind='wind through the roof hole')
for k in ('smash', 'radio', 'hip', 'wakes', 'pounds'):
    a, b = span(k); m.bed(window.lp(1500), a, b, db=-16, fade=.05, kind='draught from the hole')
for k in ('town', 'nov', 'across', 'streak', 'bang', 'twist', 'nobody'):
    a, b = span(k)
    m.bed(town, a, b, db=-10, fade=.05, kind='small town afternoon')
    m.bed(trees, a, b, db=-12, fade=.05, kind='wind in the trees')
for k in ('crowd', 'police', 'reporters', 'airforce', 'take', 'first', 'landlady', 'fell', 'keep', 'ask'):
    a, b = span(k)
    m.bed(street, a, b, db=-7 if k not in ('keep', 'ask', 'fell', 'landlady') else -11, fade=.05, kind='people in the street')
    m.bed(trees, a, b, db=-15, fade=.05, kind='wind in the trees')
for k in ('crowd', 'reporters', 'first'):
    a, b = span(k); m.bed(es('laugh/crowd', seed=3).lp(1100), a, b, db=-20, fade=.3, kind='crowd murmur')
for k in ('side', 'broken', 'real'):
    a, b = span(k); m.bed(room, a, b, db=-5, fade=.05, kind="doctor's office"); m.bed(tick.lp(3000), a, b, db=-16, fade=.05, kind='office clock')
for k in ('sues', 'pays'):
    a, b = span(k); m.bed(room, a, b, db=-4, fade=.05, kind='courtroom'); m.bed(es('laugh/crowd', seed=5).lp(900), a, b, db=-24, fade=.2, kind='courtroom murmur')
m.bed(room, *span('museum'), db=-4, fade=.05, kind='museum hall')
for k in ('farmer', 'car'):
    a, b = span(k); m.bed(open_w, a, b, db=-8, fade=.05, kind='open field wind')
m.bed(engine, *span('car'), db=-5, fade=.1, kind='new car engine')

# ---------- hook: the rock comes through the ceiling onto her ----------
m.at(es('crash/bright', seed=2).lp(4500), EV['roof'] + .15, db=-6, kind='ceiling cracks')
m.seq(lambda i: es('land/wood', seed=i % 4 + 1), [EV['roof'] + .3 + .2 * k for k in range(4)], db=-15, kind='plaster bits')
m.swell(es('riser/rush', seed=4), EV['hitw'], db=-8, kind='rock falls')
m.at(es('impact/punch', seed=2), EV['hitw'], db=-2, kind='rock hits her', layer='hit')
m.at(es('hurt/thud', seed=3), EV['hitw'], db=-4, kind='thud')
m.at(es('gasp/breath', seed=3), EV['hitw'] + .1, db=-8, kind='she gasps')
m.at(es('stab/chord', seed=4).lp(3500), S('lived', .02), db=-12, kind='she lived')
m.at(es('crow/caw', seed=3), S('town', .5), db=-16, kind='crow')
m.at(es('crow/caw', seed=5), S('nov', .4), db=-17, kind='crow')
m.seq(lambda i: es('step/leaves', seed=i % 4 + 1), list(np.arange(S('nov', .2), S('nov', .9), .5)), db=-16, kind='leaves')
m.at(es('whoosh/cloth', seed=2), EV['blanketw'], db=-11, kind='quilt')

# ---------- across town: the streak, the bang ----------
m.at(es('gasp/breath', seed=5), EV['bright'], db=-11, kind='people gasp')
m.at(es('whoosh_big/jet', seed=5).pitch(-6), S('streak', .05), db=-3, kind='fireball overhead')
m.at(es('rumble/quake', seed=3).lp(500), S('streak', .1), db=-8, kind='sonic rumble')
m.swell(es('rise/tension', seed=3), EV['bangw'], db=-9, kind='then...')
m.at(es('whoosh_big/deep', seed=4), S('bang', 0), db=-6, kind='falls on the roof')
m.at(es('boom/heavy', seed=5), EV['bangw'], db=0, kind='BANG', layer='hit')
m.at(es('break/rock', seed=3), EV['bangw'] + .02, db=-3, kind='roof breaks', layer='hit')
m.at(es('crash/dark', seed=4), EV['bangw'] + .04, db=-4, kind='shingles')
m.at(es('crash/bright', seed=3).lp(5000), EV['smashes'], db=-3, kind='ceiling smashes', layer='hit')
m.seq(lambda i: es('land/wood', seed=i % 4 + 1), [EV['smashes'] + .15 + .23 * k for k in range(6)], db=-12, kind='plaster and laths fall')
m.at(es('impact/metal', seed=4).lp(2500), EV['bounces'], db=-3, kind='rock hits the radio', layer='hit')
m.at(es('hit/wood', seed=4), EV['bounces'] + .02, db=-6, kind='radio cabinet')
m.at(es('crackle/vinyl', seed=2).trim(0, .9).fade(.01, .3).hp(800), EV['bounces'] + .05, db=-14, kind='radio static')
m.at(es('impact/punch', seed=4), EV['slams'], db=-1, kind='hits her hip', layer='hit')
m.at(es('hurt/thud', seed=4), EV['slams'], db=-3, kind='thud')
m.at(es('gasp/breath', seed=2), EV['slams'] + .12, db=-6, kind='she gasps')
m.at(es('land/dirt', seed=3).lp(1500), EV['slams'] + .5, db=-8, kind='rock on the rug')
m.at(es('gasp/breath', seed=4), S('wakes', .15), db=-9, kind='she wakes')
m.at(es('whoosh/airy', seed=3), EV['cloud'] + .1, db=-12, kind='pull-out into the dust')
m.at(es('whoosh/airy', seed=5), EV['onfloor'] + .05, db=-12, kind='tilt down')
m.at(es('hit/wood', seed=5).lp(1200), S('pounds', .05), db=-9, kind='rock on the scale')
m.at(es('tick/glass', seed=3), S('pounds', .1), db=-12, kind='scale needle')

# ---------- doctor ----------
m.at(es('door/close', seed=3), S('side', .03), db=-10, kind='office door')
m.at(es('stab/chord', seed=5).lp(2500), EV['huge'], db=-12, kind='the bruise')
m.at(es('paper/page', seed=2), S('broken', .2), db=-8, kind='x-ray')

# ---------- crowd, police, reporters ----------
m.seq(lambda i: es('step/concrete', seed=i % 4 + 1), list(np.arange(S('crowd', .05), S('crowd', .5), .3)), db=-14, kind='people arrive')
m.at(es('car_door/slam', seed=2), S('police', .1), db=-8, kind='police car door')
def pops(id_, pers):
    a, b = round(TM[id_] * FPS), round(END[id_] * FPS); out = []
    for per, ph in pers:
        out += [f / FPS for f in range(a, b) if (f + ph) % per == 0]
    return sorted(out)
SHUT = ['shutter/film', 'camera/shutter', 'shutter/mirror']
for id_, pers in (('reporters', [(19, 0), (23, 9), (17, 5)]), ('first', [(21, 0), (25, 11), (18, 6)]), ('crowd', [(27, 3), (31, 15)])):
    m.seq(lambda i: es(SHUT[i % 3], seed=i % 3 + 1), pops(id_, pers), db=-9, kind='press cameras')
m.at(es('car_door/slam', seed=3), S('airforce', .05), db=-8, kind='officer gets out')
m.seq(lambda i: es('step/concrete', seed=i % 4 + 2), list(np.arange(S('take', .12), S('take', .95), .3)), db=-11, kind='officer walks off')
m.at(es('car_trunk/slam', seed=2), S('take', .9), db=-11, kind='rock goes in the car')
m.at(es('tick/glass', seed=2), S('real', .1), db=-12, kind='magnifier')
m.at(es('stab/chord', seed=3).lp(3000), EV['meteor'], db=-9, kind='it is real')
m.at(es('rise/tension', seed=5), S('landlady', 0), db=-12, kind='but then')
m.seq(lambda i: es('step/heels', seed=i % 4 + 1), list(np.arange(S('landlady', .05), S('landlady', .3), .28)), db=-12, kind='landlady walks up')
m.at(es('stab/chord', seed=7).lp(2000), S('fell', 0), db=-12, kind='reaction')

# ---------- court ----------
m.at(es('gavel/strike', seed=2), TM['sues'] + .62, db=-2, kind='gavel', layer='hit')
m.at(es('paper/card', seed=3), S('pays', .15), db=-9, kind='bills on the table')
m.seq(lambda i: es('paper/page', seed=i % 3 + 1), [EV['dollars'] + .15 * k for k in range(4)], db=-13, kind='counting bills')
m.at(es('note/glockenspiel', seed=2, pitch='E6'), S('keep', .1), db=-14, kind='she keeps it')
m.at(es('whoosh/airy', seed=4), S('twist', 0), db=-8, kind='twist')
m.at(es('stab/chord', seed=6).lp(2500), S('nobody', .05), db=-12, kind='nobody wanted it')
m.at(es('crow/caw', seed=6), S('nobody', .6), db=-15, kind='crow')
m.seq(lambda i: es('step/tile', seed=i % 4 + 1), list(np.arange(S('museum', .05), S('museum', .5), .4)), db=-13, kind='museum footsteps')
m.at(es('glass/set', seed=2), S('museum', .6), db=-12, kind='display case')

# ---------- the farmer ----------
m.at(es('donkey/bray', seed=2), S('farmer', .2), db=-10, kind='mule')
m.at(es('coins/handful', seed=2), S('car', .02), db=-9, kind='he sells it')
m.at(es('car_engine/start', seed=3), S('car', .05), db=-7, kind='new car')
m.at(es('car_horn/honk', seed=2), EV['bought'] + .1, db=-7, kind='honk')
m.seq(lambda i: es('step/gravel', seed=i % 4 + 1).pitch(-5), list(np.arange(S('car', .15), S('car', .95), .12)), db=-18, kind='tyres on the dirt road')

# ---------- end ----------
m.at(es('whoosh/pass', seed=6), S('ask', .2), db=-12, kind='push-in')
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

# the bed never stops: sections overlap by their fades. 1) the flash-forward: a low drone under the hook
A1 = TM['lived']
m.music(Clip(tension(A1 + 2, ['D2']), 'earshot:drone (flash-forward)'), 0, A1 + .8, fade_in=.3, fade_out=1.0, lp=3000, db=7.5)
# 2) small-town afternoon: warm felt piano, D major
A2, B2 = TM['lived'], TM['streak']
TOWN = [('D3', ['D4', 'F#4', 'A4', 'F#4', 'D5', 'A4']), ('A2', ['C#4', 'E4', 'A4', 'E4', 'C#5', 'A4']),
        ('B2', ['B3', 'D4', 'F#4', 'D4', 'B4', 'F#4']), ('G2', ['B3', 'D4', 'G4', 'D4', 'B4', 'G4'])]
m.music(Clip(piano_bed(B2 - A2 + 3, TOWN, 2.6), 'earshot:felt piano + warm pad (town)'), A2 - .4, B2 + .8, fade_in=.8, fade_out=1.2, lp=4500, db=7.5)
# 3) tension from the streak until she wakes and sees the hole
A3, B3 = TM['streak'], TM['hole']
m.music(Clip(tension(B3 - A3 + 3, ['D2', 'A#1', 'C2', 'A1']), 'earshot:drone + string pads (tension)'), A3 - .6, B3 + .8, fade_in=1.0, fade_out=1.2, lp=3500, db=7.5)
# 4) aftermath to the end: light pizzicato over felt piano, G major
A4 = TM['hole']
AFTER = [('G2', ['G4', 'B4', 'D5', 'B4']), ('D3', ['F#4', 'A4', 'D5', 'A4']), ('E3', ['E4', 'G4', 'B4', 'G4']), ('C3', ['E4', 'G4', 'C5', 'G4'])]
pz = piano_bed(DUR - A4 + 2, AFTER, 2.4, pad_g=0.3, note='note/pizzicato', ng=0.55, steps=4)
pz += piano_bed(DUR - A4 + 2, [(r, [a[0], a[2]]) for r, a in AFTER], 2.4, pad_g=0.0, note='note/felt_piano', ng=0.35, steps=2)
m.music(Clip(pz, 'earshot:pizzicato + felt piano (aftermath)'), A4 - .6, DUR, fade_in=1.2, fade_out=0.5, lp=4500, db=7.5)
# swells (channel rule): setup -> conflict (the bang), 3-5 s before the payoff, the final line
m.music_level(EV['bright'], EV['bangw'] + .4, 4, ramp=1.0)
m.swell(es('riser/air', seed=3), EV['bangw'], db=-12, kind='music swell into the bang')
m.music_level(S('sues', 0), S('pays', 0), -2)                      # court: a little lower
m.music_level(TM['keep'] - 4.0, TM['twist'], 5, ramp=1.5)          # swell from ~4 s before the payoff through it
m.swell(es('riser/air', seed=4), TM['keep'], db=-13, kind='music swell into the payoff')
m.music_level(TM['end'], DUR, 4, ramp=1.0)                          # the final line
m.duck(voice, bed_db=-8, shot_db=-3)
m.write(out_fx, music_path=out_music)
