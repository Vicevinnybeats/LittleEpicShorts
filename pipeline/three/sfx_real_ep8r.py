"""Day 8 RE-HOOK REMAKE sound (ep8r): sfx_real_ep8.py with every event mapped through episodes/luck-08-full/edl.json
(cut lines dropped, beds + whooshes for the insert shots). Was: Day 8 (Laura Buxton's balloon, 2001) with REAL sounds: Openverse (CC0/PD) + earshot.
Same event timing as sfx_ep8.py (shots, cards, the card writing, the release, the map, the hedge, the bin, the door, the pets),
replacing its code-made sounds. Writes fx_real.wav (fx.wav, the code-made stem, stays as it is).
usage: python3 pipeline/three/sfx_real_ep8.py <voice.wav (placed)> <out fx wav> [music stem wav]"""
import os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'audio'))
from realsfx import Mix, es, ovx, shots_from, cuts_and_cards  # noqa: E402
from music_plan import score  # noqa: E402
import music_plan  # noqa: E402
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import edl as EDLm  # noqa: E402
E = EDLm.load(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'episodes/luck-08-full/edl.json'))

OLD_DUR, O = 82.1, 0.3
DUR = E['new_dur']
V = lambda x: EDLm.o2n(E, x + O)
Ve = lambda x: EDLm.o2n(E, x + O, 'end')
CUT = [(e['a'], e['b']) for e in E['edits'] if e['type'] == 'cut']
INS = [e for e in E['edits'] if e['type'] == 'ins']
incut = lambda x: any(a <= x + O < b for a, b in CUT)
ISET = {'A': ('garden', 'day')}
SETS, CARDS = shots_from(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'src', 'ep8.js'), OLD_DUR, O)
SETS = [r for r in SETS if not incut(r[0])]
CARDS = [c for c in CARDS if not incut(c)]

m = Mix(DUR, seed=8)
room = es('room_tone/quiet', seed=8)
birds = es('forest/morning', seed=8)
breeze = es('wind/open', seed=8)
air = es('wind/mountain', seed=8)
sheep = es('sheep/bleat', seed=1).lp(3000)


def beds(st, light):
    if st == 'garden': return [(breeze, -12), (birds, -8)]
    if st == 'country': return [(air, -5), (es('wind/gale', seed=8), -15)]
    if st == 'wilts': return [(breeze, -10), (birds, -11), (es('night/crickets', seed=8), -20)]
    if st == 'map': return [(room, -4), (es('clock/tick', seed=8), -15)]
    return [(room, -6)]


for s, e, st, light in SETS:
    for clip, db in beds(st, light):
        m.bed(clip, V(s), Ve(e), db=db, fade=0.05, kind=f'bed:{st}/{light}')
for e in INS:
    st, light = ISET[e['shot']]; a = EDLm.o2n(E, e['at'], 'end')
    for clip, db in beds(st, light):
        m.bed(clip, a, a + e['d'], db=db, fade=0.05, kind=f'bed:{st}/{light}')
    if st == 'wilts' and e - s > 2.5:  # a distant bleat now and then
        m.at(sheep, V(s) + 0.8, db=-22, kind='sheep')

cuts_and_cards(m, [s for s, e, st, l in SETS[1:] if s < 79], CARDS, V, seed=80)
from realsfx import WHOOSHES  # noqa: E402
for j, e in enumerate(INS):  # cut into each re-hook shot
    m.at(es(WHOOSHES[(j + 2) % len(WHOOSHES)], seed=j + 61), EDLm.o2n(E, e['at'], 'end') - 0.03, db=-15, align='peak', kind='cut')

# ---- hook: the balloon drifts up in the wind ----
m.at(es('whoosh/long', seed=8), V(-0.3) + 1.3, db=-10, align='peak', kind='drift')

# ---- the pen writing the card ----
m.bed(es('pen/ballpoint', seed=8), V(15.6), V(20.6), db=-8, fade=0.1, kind='pen')
# ---- tying the string: rubber squeaks ----
m.seq(lambda i: es('mouse/squeak', seed=i + 1).pitch(-7).lp(3000), [V(21.0), V(21.35), V(21.8)], db=-14, kind='knot')
# ---- the release: a soft whoosh up, then the high wind while it flies ----
m.at(es('whoosh/soft', seed=8), V(23.18), db=-8, align='peak', kind='release')
m.bed(air, V(24.14), V(33.42), db=-10, fade=0.3, kind='flight-wind')

# ---- the map: pin taps + the marker squeaking along the route ----
m.at(es('tap/table', seed=1), V(28.6), db=-8, kind='pin')
m.at(es('marker/whiteboard', seed=8).trim(0, 1.2).fade(0.01, 0.15), V(29.0), db=-10, kind='marker')
m.at(es('tap/table', seed=2), V(31.0), db=-8, kind='pin')

# ---- coming down into the hedge: falling whistle, a leafy rustle + the pop ----
m.at(es('fall/air', seed=8), V(33.5), db=-10, kind='fall')
m.at(es('cloth/rustle', seed=8).lp(5000), V(35.05), db=-8, kind='hedge')
m.at(es('balloon/burst', seed=1).lp(5000), V(35.1), db=-10, kind='pop')

# ---- the farmer: boots on the lane, crumpling rubber ----
m.seq(lambda i: es('step/gravel', seed=i % 8 + 1), list(np.arange(V(37.4), V(38.6), 0.45)), db=-12, kind='boots')
m.seq(lambda i: es('mouse/squeak', seed=i + 5).pitch(-10).lp(2500), [V(38.9), V(39.2)], db=-16, kind='rubber')

# ---- the wheelie bin: lid creak open; unfolding the card ----
m.at(es('bin/lid', seed=1), V(41.0), db=-6, kind='bin-lid')
m.at(es('paper/crumple', seed=8).trim(0, 0.5).fade(0.005, 0.1), V(43.0), db=-10, kind='unfold')

# ---- walking to the cottage, the garden gate, knock knock, the door opens ----
m.seq(lambda i: es('step/gravel', seed=i % 8 + 9), list(np.arange(V(49.4), V(51.3), 0.42)), db=-12, kind='steps')
m.at(es('gate/metal', seed=8).lp(4000), V(49.6), db=-12, kind='gate')
m.seq(lambda i: es('knock/door', seed=i + 1), [V(51.5), V(51.75)], db=-6, jitter_st=0.2, kind='knock')
m.at(es('door/open', seed=8), V(51.9), db=-8, kind='door')

# ---- "And her name...": a small sting; the car door; the pets ----
m.at(es('sting/reveal', seed=8), V(53.9), db=-12, kind='sting')
m.at(es('car_door/slam', seed=8), V(57.0), db=-8, kind='car-door')
m.at(es('dog/small', seed=1), V(60.3), db=-9, kind='woof')
m.at(es('dog/small', seed=2), V(60.8), db=-10, kind='woof')
m.seq(lambda i: es('knock/soft', seed=i + 1).lp(1200), [V(62.3), V(62.9)], db=-8, kind='rabbit-thump')
m.seq(lambda i: es('mouse/squeak', seed=i + 9).pitch(-4).trim(0, 0.4).fade(0.005, 0.08),
      [V(63.9), V(64.15), V(64.4), V(65.0)], db=-14, kind='wheek')

# ---- the twist: the bin lid SLAM (what nearly happened) ----
m.swell(es('rise/reverse', seed=81), V(70.2), db=-10, kind='suck', layer='hit')
m.at(es('car_trunk/slam', seed=1), V(70.2), db=0, kind='bin-slam', layer='hit')

# ---- the end: the balloon goes up again (loop) ----
m.swell(es('rise/air', seed=81), DUR - 0.02, db=-9, kind='loop-rise')

m.duck(sys.argv[1], bed_db=-8, shot_db=-3)
P = music_plan.PLAN[8]
music_plan.PLAN['8r'] = {'pieces': [(q, oid, EDLm.o2n(E, a), DUR if b >= OLD_DUR - 1e-6 else EDLm.o2n(E, b, 'end'), st, kw) for q, oid, a, b, st, kw in P['pieces']],
                         'swell': (EDLm.o2n(E, P['swell'][0]), EDLm.o2n(E, P['swell'][1], 'end'), P['swell'][2])}
score(m, '8r')
m.write(sys.argv[2], music_path=sys.argv[3] if len(sys.argv) > 3 else None)
