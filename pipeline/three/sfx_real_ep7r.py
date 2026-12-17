"""Day 7 RE-HOOK REMAKE sound (ep7r): sfx_real_ep7.py with every event mapped through episodes/luck-07-full/edl.json
(cut lines dropped, beds + whooshes for the insert shots). Was: Day 7 (Ann Hodges, hit by a meteorite on her couch, 1954) with REAL sounds: Openverse (CC0/PD) + earshot.
Same event timing as sfx_ep7.py (shots, cards, the meteor, the crash, the radio, the hip, reporters, the lawsuit, the car),
replacing its code-made sounds. Writes fx_real.wav (fx.wav, the code-made stem, stays as it is).
usage: python3 pipeline/three/sfx_real_ep7.py <voice.wav (placed)> <out fx wav> [music stem wav]"""
import os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'audio'))
from realsfx import Mix, es, ovx, ring, shots_from, cuts_and_cards  # noqa: E402
from music_plan import score  # noqa: E402
import music_plan  # noqa: E402
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import edl as EDLm  # noqa: E402
E = EDLm.load(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'episodes/luck-07-full/edl.json'))

OLD_DUR, O = 77.6, 0.3
DUR = E['new_dur']
V = lambda x: EDLm.o2n(E, x + O)
Ve = lambda x: EDLm.o2n(E, x + O, 'end')
CUT = [(e['a'], e['b']) for e in E['edits'] if e['type'] == 'cut']
INS = [e for e in E['edits'] if e['type'] == 'ins']
incut = lambda x: any(a <= x + O < b for a, b in CUT)
ISET = {'A': ('room', 'room'), 'B': ('law', 'office')}
SETS, CARDS = shots_from(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'src', 'ep7.js'), OLD_DUR, O)
SETS = [r for r in SETS if not incut(r[0])]
CARDS = [c for c in CARDS if not incut(c)]

m = Mix(DUR, seed=7)
room = es('room_tone/quiet', seed=7)
town = [(es('wind/open', seed=7), -12), (es('forest/morning', seed=7), -10)]
clock = es('clock/tick', seed=7)
crowd = ovx('crowd murmur', fallback=es('cafe/busy', seed=7).lp(2500))


def beds(st, light):
    if st == 'town': return [(es('wind/mountain', seed=7), -6), (es('wind/gale', seed=7), -14)] if light == 'high' else town
    if st == 'room': return [(room, -4), (clock, -16)]
    if st == 'law': return [(room, -4), (clock, -14)]
    if st == 'museum': return [(room, -3), (crowd.lp(1200), -20)]
    if st == 'farm': return [(es('wind/open', seed=8), -10), (es('forest/morning', seed=8), -12), (es('night/crickets', seed=7), -18)]
    return [(room, -6)]


for s, e, st, light in SETS:
    for clip, db in beds(st, light):
        m.bed(clip, V(s), Ve(e), db=db, fade=0.05, kind=f'bed:{st}/{light}')
for e in INS:
    st, light = ISET[e['shot']]; a = EDLm.o2n(E, e['at'], 'end')
    for clip, db in beds(st, light):
        m.bed(clip, a, a + e['d'], db=db, fade=0.05, kind=f'bed:{st}/{light}')
    if light == 'roomHit':
        m.at(ring(3100, min(e - s, 3.0)), V(s) + 0.1, db=-24, kind='ears-ring', norm=False)
m.bed(crowd, V(39.08), Ve(56.44), db=-6, fade=0.4, kind='crowd')

cuts_and_cards(m, [s for s, e, st, l in SETS[1:] if s < 74], CARDS, V, seed=70)
from realsfx import WHOOSHES  # noqa: E402
for j, e in enumerate(INS):  # cut into each re-hook shot
    m.at(es(WHOOSHES[(j + 2) % len(WHOOSHES)], seed=j + 61), EDLm.o2n(E, e['at'], 'end') - 0.03, db=-15, align='peak', kind='cut')

# ---- the meteor: a roaring rush (the hook, the streak across the sky, the loop) ----
for a, b, db in [(-0.3, 1.08, -2), (17.5, 20.28, -4), (74.6, 77.3, -3)]:
    m.bed(es('rocket/launch', seed=7).lp(2500), V(a), Ve(b), db=db - 4, fade=0.3, kind='meteor')
    m.swell(es('whoosh_big/swell', seed=7), V(b), db=db, kind='meteor-rush', layer='hit')

# ---- the roof crash (hook) ----
m.at(es('crash/dark', seed=1), V(2.12), db=2, kind='crash', layer='hit')
m.at(es('impact/deep', seed=7), V(2.12), db=0, kind='crash', layer='hit')

# ---- BANG through the ceiling, plaster patter, the radio cabinet, the hip, dust settling, the rock on the floor ----
m.at(es('impact/blast', seed=7).lp(4000), V(20.88), db=4, kind='bang', layer='hit')
m.at(es('break/rock', seed=7), V(20.9), db=-2, kind='ceiling', layer='hit')
m.seq(lambda i: es('step/gravel', seed=i % 8 + 1).hp(600), list(V(20.95) + np.sort(np.random.default_rng(7).uniform(0, 1.4, 14))),
      db=-14, kind='plaster')
m.at(es('knock/wood', seed=7).pitch(-4), V(24.62), db=-2, kind='radio-cabinet', layer='hit')
m.at(es('impact/deep', seed=8).lp(900), V(26.95), db=-4, kind='hip')
m.at(es('cloth/rustle', seed=7), V(26.97), db=-10, kind='quilt')
m.at(es('whoosh_big/reverse', seed=7).lp(3000), V(28.0) + 1.4, db=-14, align='peak', kind='dust')
m.at(es('ball/bounce', seed=7).pitch(-12).lp(1500), V(31.3), db=-6, kind='rock-floor')

# ---- reporters' camera flashes; the Air Force truck door + steps on the path ----
for s in (42.75, 43.05):
    m.at(es('shutter/film', seed=int(s * 10) % 5 + 1), V(s), db=-8, kind='flash')
m.at(es('car_door/slam', seed=7), V(43.6), db=-6, kind='truck-door')
m.seq(lambda i: es('step/gravel', seed=i % 8 + 9), list(np.arange(V(44.8), V(46.6), 0.42)), db=-12, kind='steps')

# ---- "It's real. A meteorite.": a small sting ----
m.at(es('sting/reveal', seed=7), V(47.7), db=-12, kind='sting')

# ---- the lawsuit: paper slap, counting the notes ----
m.at(es('paper/card', seed=7), V(56.85), db=-4, kind='paper-slap')
m.at(es('thump/book', seed=7), V(56.86), db=-10, kind='paper-slap')
m.seq(lambda i: es('paper/page', seed=i % 8 + 71).hp(1200).trim(0, 0.25).fade(0.003, 0.08), list(np.arange(V(58.4), V(60.5), 0.24)),
      db=-12, kind='notes')

# ---- museum footsteps (echoey) ----
m.seq(lambda i: es('step/concrete', seed=i % 8 + 1).room(0.45, 0.6), list(np.arange(V(65.9), V(67.6), 0.5)), db=-12, kind='steps-echo')

# ---- the new car: two horn toots ----
m.at(es('car_horn/honk', seed=1).trim(0, 0.35).fade(0.003, 0.06), V(71.3), db=-8, kind='horn')
m.at(es('car_horn/honk', seed=1).trim(0, 0.3).fade(0.003, 0.06), V(71.85), db=-9, kind='horn')

m.duck(sys.argv[1], bed_db=-8, shot_db=-3)
P = music_plan.PLAN[7]
music_plan.PLAN['7r'] = {'pieces': [(q, oid, EDLm.o2n(E, a), DUR if b >= OLD_DUR - 1e-6 else EDLm.o2n(E, b, 'end'), st, kw) for q, oid, a, b, st, kw in P['pieces']],
                         'swell': (EDLm.o2n(E, P['swell'][0]), EDLm.o2n(E, P['swell'][1], 'end'), P['swell'][2])}
score(m, '7r')
m.write(sys.argv[2], music_path=sys.argv[3] if len(sys.argv) > 3 else None)
