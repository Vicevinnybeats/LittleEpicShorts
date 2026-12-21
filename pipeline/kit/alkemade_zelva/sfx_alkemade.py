"""Day 2 (Nicholas Alkemade) effects + music stems, modelled on pipeline/three/sfx_real_ep5ae.py.
Every cue keys on the shot starts in times.js (the same clock as the picture). Free tools only:
earshot designs (pip, offline renders); Openverse is unreachable from this session, so the music is
composed here from earshot pads / felt piano notes (no samples, no licences).
Music: low tension (dark drone + minor string pads) until he lands in the snow, then a soft felt-piano
figure over a warm pad with one swell on "every word was true"; written at about -26 LUFS (+7.5 dB over realsfx.MUSIC_BASE, as the task asks: 10-12 dB under the voice).
usage: python3 sfx_alkemade.py <voice.wav> <times.js> <out fx.wav> <out music.wav>"""
import json, os, re, sys
import numpy as np
import soundfile as sf
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'audio'))
from realsfx import Mix, Clip, es, SR, loop_fill  # noqa: E402

voice, times_js, out_fx, out_music = sys.argv[1:5]
src = open(times_js).read()
TM = json.loads(re.search(r'TM = (\{.*?\});', src).group(1)); VDUR = float(re.search(r'VDUR = ([\d.]+)', src).group(1))
DUR = VDUR
keys = list(TM); END = {k: (TM[keys[i + 1]] if i + 1 < len(keys) else DUR) for i, k in enumerate(keys)}
S = lambda k, u=0.0: TM[k] + u * (END[k] - TM[k])  # noqa: E731  time at fraction u of shot k
span = lambda a, b=None: (TM[a], END[b or a])  # noqa: E731

m = Mix(DUR, seed=62)

# ---------- sounds ----------
engine = es('space_hum/ship', seed=3).lp(260)
drone = es('drone/dark', seed=3)
fire_big = es('fire/large', seed=4)
fire_small = es('fire/small', seed=4)
wind_fall = es('wind/mountain', seed=4)
gale = es('wind/gale', seed=4).hp(300)
trees = es('wind/trees', seed=4)
open_w = es('wind/open', seed=4)
room = es('room_tone/quiet', seed=4)
tick = es('clock/ticktock', seed=2)

# ---------- beds, per shot ----------
SKY = ['hook', 'miles', 'nochute', 'gunner', 'age', 'march', 'night', 'home', 'fighter', 'fire', 'burn', 'orjump', 'chooses', 'falls']
for k in SKY:
    a, b = span(k)
    inside = k in ('gunner', 'age', 'burn', 'chooses')
    m.bed(engine, a, b, db=-3 if inside else -6, fade=.05, kind='four engines')
    m.bed(drone.lp(400), a, b, db=-12, fade=.05, kind='engine body')
    if k in ('hook', 'nochute', 'miles'):
        m.bed(wind_fall, a, b, db=-6, fade=.05, kind='rushing wind')
for k in ('reach', 'flames'):
    a, b = span(k); m.bed(engine.lp(180), a, b, db=-4, fade=.05, kind='engines through the fuselage')
    m.bed(fire_big, a, b, db=-4, fade=.05, kind='fuselage fire')
for k in ('fire', 'burn', 'orjump', 'chooses', 'falls', 'dark', 'hook', 'nochute', 'miles'):
    a, b = span(k); m.bed(fire_big if k in ('fire', 'falls', 'dark') else fire_small, a, b, db=-8 if k in ('hook', 'miles') else -5, fade=.05, kind='fire crackle')
for k in ('dark', 'feet', 'mph', 'cold', 'stars', 'blackout', 'end'):
    a, b = span(k)
    m.bed(wind_fall, a, b, db=-2, fade=.05, kind='rushing wind')
    m.bed(gale, a, b, db=-8, fade=.05, kind='wind roar')
m.bed(engine, *span('dark'), db=-8, fade=.3, kind='bomber flies on')
m.automate('bed', S('blackout', .3), S('blackout', 1.0), -16, fade=1.2)   # he blacks out: the world goes quiet
FOREST = ['forest', 'pines', 'branches', 'snow', 'eyes', 'alive', 'bones', 'knee', 'walk', 'whistle', 'village', 'lived', 'ask']
for k in FOREST:
    a, b = span(k); m.bed(trees, a, b, db=-8 if k != 'forest' else -14, fade=.05, kind='quiet forest wind')
m.bed(wind_fall.lp(900), *span('forest'), db=-8, fade=.05, kind='last of the fall')
for k in ('officers', 'impossible', 'true', 'twist', 'cert', 'happened'):
    a, b = span(k); m.bed(room, a, b, db=-6, fade=.05, kind='interrogation room')
    m.bed(tick, a, b, db=-10, fade=.05, kind='ticking clock')
for k in ('wreck', 'there', 'burned'):
    a, b = span(k); m.bed(open_w, a, b, db=-8, fade=.05, kind='morning wind'); m.bed(fire_small.lp(1500), a, b, db=-15, fade=.05, kind='smoulder')
m.bed(open_w, *span('name'), db=-9, fade=.05, kind='airfield wind'); m.bed(engine.lp(150), *span('name'), db=-16, fade=.05, kind='distant engine run-up')

# ---------- the attack ----------
m.at(es('whoosh/heavy', seed=3), S('fighter', 0.02), db=-4, align='peak', kind='whip in')
m.at(es('whoosh/pass', seed=4).pitch(-5), S('fighter', 0.3), db=-6, kind='fighter passes')
burst = lambda i: es('gunshot/rifle', seed=i % 4 + 1).trim(0, .18).fade(.002, .06).lp(3200)  # noqa: E731
m.seq(burst, list(np.arange(S('fighter', .36), S('fighter', .9), .085)), db=-7, kind='cannon burst')
m.seq(lambda i: es('hit/metal', seed=i % 5 + 1), list(np.arange(S('fighter', .5), S('fighter', .95), .17)), db=-9, kind='hits on the wing')
m.at(es('impact/metal', seed=3), S('fire', .08), db=0, kind='tank hit', layer='hit')
m.at(es('explosion/near', seed=3).lp(1500), S('fire', .08), db=-3, kind='fire bursts', layer='hit')
m.at(es('fire/whoosh', seed=3), S('fire', .12), db=-3, kind='flames whoosh up')
m.at(es('impact/deep', seed=4), S('fire', .45), db=-6, kind='second kick', layer='hit')
m.at(es('fire/whoosh', seed=5), S('flames', .05), db=-2, kind='the parachute catches')
m.at(es('gasp/breath', seed=2), S('flames', .32), db=-10, kind='he gasps')
m.at(es('hurt/thud', seed=2).lp(1200), S('flames', .85), db=-8, kind='fuel shift')

# ---------- the jump ----------
m.at(es('door/creak', seed=3).pitch(-3), S('chooses', .6), db=-9, kind='turret turns')
m.at(es('gate/metal', seed=4).pitch(-4).trim(0, .7).fade(.003, .2), S('falls', .05), db=-8, kind='turret doors open')
m.swell(es('rise/air', seed=6), S('falls', .35), db=-6, kind='tips backwards')
m.at(es('whoosh/low', seed=5), S('falls', .4), db=-2, kind='out into the air')
m.at(es('whoosh_big/swell', seed=5), S('feet', 0), db=-5, kind='dropping')
m.at(es('whoosh/heavy', seed=6).pitch(-3), S('mph', .3), db=-6, kind='through the cloud')
m.at(es('teeth/chatter', seed=2).lp(3000), S('cold', .2), db=-14, kind='cold')
m.at(es('pad/glass', seed=3, dur=3, pitch='E5').lp(5000), S('stars', 0), db=-16, kind='stars shimmer')
m.at(es('sub_drop/long', seed=3), S('blackout', .3), db=-8, kind='blackout')

# ---------- the forest ----------
m.at(es('owl/hoot', seed=2), S('pines', .4), db=-16, kind='owl')
m.swell(es('rise/reverse', seed=7).lp(4000), S('branches', .3), db=-8, kind='into the trees')
for k, (u, sd) in enumerate([(.3, 1), (.45, 2), (.6, 3), (.75, 4)]):
    m.at(es('twigs/snap', seed=sd), S('branches', u), db=-2, kind='branches snap', layer='hit')
    m.at(es('step/twigs', seed=sd).pitch(-4), S('branches', u + .03), db=-6, kind='branch crack')
m.at(es('ice/crack', seed=2).lp(4000), S('branches', .6), db=-6, kind='big branch')
m.seq(lambda i: es('step/powder', seed=i % 4 + 1), list(np.arange(S('branches', .32), S('branches', .95), .21)), db=-12, kind='snow falling off branches')
m.swell(es('whoosh/airy', seed=3), S('snow', .32), db=-6, kind='last drop')
m.at(es('land/soft', seed=3).lp(900), S('snow', .32), db=2, kind='soft snow thump', layer='hit')
m.at(es('thump/soft', seed=3), S('snow', .32), db=-2, kind='snow thump body', layer='hit')
m.at(es('step/powder', seed=5).pitch(-6), S('snow', .34), db=-4, kind='snow settles')
m.at(es('gasp/breath', seed=4), S('eyes', .45), db=-9, kind='he comes round')
m.at(es('breath/pant', seed=3).lp(3000), S('alive', 0.1), db=-15, kind='breathing')
m.at(es('hurt/thud', seed=3).lp(1500), S('knee', .2), db=-12, kind='knee')
m.at(es('step/snow', seed=3), S('walk', .2), db=-8, kind='tries to stand')
m.at(es('land/soft', seed=4), S('walk', .72), db=-5, kind='falls back')
for u in (.12, .45, .78):
    m.at(es('whistle/referee', seed=2), S('whistle', u), db=-4, kind='whistle')
m.seq(lambda i: es('step/snow', seed=i % 5 + 1), list(np.arange(S('village', 0), S('village', .98), .29)), db=-10, kind='villagers in the snow')
m.at(es('swing/creak', seed=2).lp(2500), S('village', .2), db=-15, kind='lantern creak')

# ---------- the room ----------
m.at(es('door/close', seed=3), S('officers', 0.03), db=-6, kind='door shuts')
m.seq(lambda i: es('typewriter/key', seed=i % 4 + 1), [S('officers', .55) + .17 * k for k in range(5)], db=-12, kind='typewriter')
m.at(es('hit/wood', seed=3).lp(2000), S('impossible', .3), db=-10, kind='hand on desk')
m.at(es('paper/card', seed=2), S('true', .1), db=-8, kind='scrap dropped on the desk')
m.at(es('whoosh/airy', seed=4), S('twist', 0.02), db=-6, align='peak', kind='whip')
m.at(es('paper/page', seed=2), S('twist', .55), db=-5, kind='the certificate')
m.at(es('paper/page', seed=3), S('cert', .05), db=-6, kind='certificate on the desk')
m.at(es('thump/book', seed=2), S('cert', .5), db=-8, kind='stamp')
m.at(es('paper/page', seed=4), S('happened', .1), db=-7, kind='he lifts it')

# ---------- the wreck ----------
m.seq(lambda i: es('step/snow', seed=i % 5 + 1), list(np.arange(S('wreck', .1), S('wreck', .95), .45)), db=-11, kind='officers walk')
m.at(es('paper/crumple', seed=2).lp(2500), S('there', .2), db=-9, kind='lifts the burned cloth')
m.at(es('stab/chord', seed=3).lp(3000), S('burned', .05), db=-10, kind='reveal')

# ---------- end ----------
m.at(es('whoosh/pass', seed=6), S('ask', .35), db=-10, kind='turns to point')
m.swell(es('riser/air', seed=5), DUR - .05, db=-8, kind='loop rise')

# ---------- music (composed from earshot pads and felt-piano notes) ----------
def place(buf, clip, t, g=1.0):
    i = int(t * SR); x = clip.x[:, :max(0, buf.shape[1] - i)]; buf[:, i:i + x.shape[1]] += x * g

A_END = S('snow', .32)
ten = np.zeros((2, int((A_END + 4) * SR)), np.float32)
d = es('drone/dark', seed=5, dur=12, pitch='A1').lp(500)
ten += loop_fill(d.x, ten.shape[1], int(2 * SR), 0) * 0.5
for i, (t, n) in enumerate([(0, 'A2'), (6, 'F2'), (12, 'E2'), (18, 'A2'), (24, 'D2'), (30, 'E2'), (36, 'F2'), (42, 'E2'), (48, 'A2')]):
    place(ten, es('pad/strings', seed=3, dur=7, pitch=n).lp(2500), t, 0.5)
uplift_start = S('eyes', 0)
piano = np.zeros((2, int((DUR - uplift_start + 2) * SR)), np.float32)
PROG = [('C3', ['C4', 'E4', 'G4', 'E4', 'C5', 'G4']), ('G2', ['B3', 'D4', 'G4', 'D4', 'B4', 'G4']),
        ('A2', ['A3', 'C4', 'E4', 'C4', 'A4', 'E4']), ('F2', ['A3', 'C4', 'F4', 'C4', 'A4', 'F4'])]
bar = 2.7
for b in range(int((DUR - uplift_start) / bar) + 1):
    root, arp = PROG[b % 4]; t0 = b * bar
    place(piano, es('pad/warm', seed=4, dur=bar + 1.2, pitch=root).lp(1800), t0, 0.35)
    for j, n in enumerate(arp):
        place(piano, es('note/felt_piano', seed=2, pitch=n), t0 + j * bar / 6, 0.6 if j else 0.8)
m.music(Clip(ten, 'earshot:drone+string pads (tension)'), 0, A_END + 1.0, fade_in=2.0, fade_out=2.5, lp=3500, db=7.5)
m.music(Clip(piano, 'earshot:felt piano + warm pad'), uplift_start - 1.0, DUR, fade_in=2.5, fade_out=0.5, lp=4500, db=7.5)
m.music_level(S('true', 0), S('happened', .6), 5)   # one swell: "every word was true" / the certificate
m.duck(voice, bed_db=-8, shot_db=-3)
m.write(out_fx, music_path=out_music)
