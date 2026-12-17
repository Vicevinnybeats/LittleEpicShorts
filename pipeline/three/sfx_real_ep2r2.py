"""Day 2 RE-HOOK v2 sound (edl2.json: two cuts, head-fake insert C). Was ep2r: sfx_real_ep2.py with every event time mapped through episodes/luck-02-full/edl.json
(cut line dropped, beds for the three insert shots added). Day 2 (Vesna Vulovic, JAT 367, 1972) with REAL sounds: Openverse recordings (CC0/PD) + earshot renders.
Same event timing as sfx_ep2.py (sets, cuts, cards, story moments), replacing its code-made sounds.
usage: python3 pipeline/three/sfx_real_ep2.py <voice.wav (placed)> <out fx wav>"""
import os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'audio'))
from realsfx import Mix, es, ovx  # noqa: E402
import music_plan  # noqa: E402
from music_plan import score  # noqa: E402
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import edl as EDLm  # noqa: E402
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
E = EDLm.load(os.path.join(ROOT, 'episodes/luck-02-full/edl2.json'))

O = 0.3
DUR = E['new_dur']
V = lambda x: EDLm.o2n(E, x + O)
Ve = lambda x: EDLm.o2n(E, x + O, 'end')
CUT = [(e['a'], e['b']) for e in E['edits'] if e['type'] == 'cut']
INS = [e for e in E['edits'] if e['type'] == 'ins']
ISET = {'A': 'apron', 'B': 'cabin', 'C': 'cabin', 'D': 'hosp'}
BOOM, SPLIT, HIT = 41.1, 42.6, 54.0
SETS = [(-1, 1.9, 'sky'), (1.9, 3.9, 'sky'), (3.9, 5.6, 'hosp'), (5.6, 7.7, 'crew'), (7.7, 9.5, 'apron'), (9.5, 11.8, 'room'),
        (11.8, 14.1, 'room'), (14.1, 16.3, 'apron'), (16.3, 18.8, 'room'), (18.8, 20.6, 'crew'), (20.6, 22.4, 'crew'),
        (22.4, 25.0, 'crew'), (25.0, 27.2, 'desk'), (27.2, 28.3, 'harbour'), (28.3, 30.0, 'harbour'), (30.0, 32.35, 'apron'),
        (32.35, 33.6, 'apron'), (33.6, 35.6, 'cabin'), (35.6, 37.6, 'sky'), (37.6, 39.76, 'sky'), (39.76, BOOM, 'hold'),
        (BOOM, SPLIT, 'sky'), (SPLIT, 45.6, 'sky'), (45.6, 47.6, 'cabin'), (47.6, 50.0, 'cabin'), (50.0, 53.1, 'sky'),
        (53.1, 56.0, 'hill'), (56.0, 59.1, 'hill'), (59.1, 62.3, 'hill'), (62.3, 63.95, 'hill'), (63.95, 66.6, 'hill'),
        (66.6, 71.2, 'hill'), (71.2, 73.5, 'hosp'), (73.5, 76.1, 'hosp'), (76.1, 78.5, 'hosp'), (78.5, 79.9, 'hosp'),
        (79.9, 81.7, 'hosp'), (81.7, 84.9, 'crew'), (84.9, 88.9, 'desk'), (88.9, 90.8, 'desk'), (90.8, 93.9, 'desk'),
        (93.9, 96.3, 'harbour'), (96.3, 98.0, 'hill'), (98.0, 99.5, 'crew'), (99.5, 120, 'sky')]
CARDS = [0.1, 2.4, 9.6, 21.3, 23.1, 26.2, 28.9, 30.2, 33.8, 36.4, 37.9, 60.6, 67.1, 76.6, 80.1, 83.6, 85.2, 91.0, 95.2, 96.5]

incut = lambda x: any(a <= x + O < b for a, b in CUT)
CARDS = [c for c in CARDS if not incut(c)]
m = Mix(DUR, seed=2)
room = es('room_tone/quiet', seed=2)
cabin = ovx('airplane cabin interior', id='4f938c61-e898-49a6-b55f-c0864228b5bc', fallback=es('space_hum/ship', seed=1).lp(900))
beds = {
    'room': [(room, -3), (es('city/distant', seed=2).lp(1500), -14)],
    'crew': [(room, -3), (es('fridge/hum', seed=1), -14)],
    'desk': [(room, -5)],
    'harbour': [(es('waves/pebbles', seed=1), -8), (ovx('seagulls harbour', fallback=es('forest/morning', seed=3)), -12)],
    'apron': [(es('wind/open', seed=2), -9), (ovx('jet engine', min_dur=6, fallback=es('rocket/launch', seed=2).lp(1200)), -9)],
    'cabin': [(cabin, -2)],
    'sky': [(es('wind/mountain', seed=1), -4), (es('wind/gale', seed=3), -12)],
    'hold': [(cabin.lp(500), -1), (es('rumble/quake', seed=2), -14)],
    'hill': [(es('wind/open', seed=4), -5), (es('wind/trees', seed=1), -10)],
    'hosp': [(room, -5)],
}
SETS = [r for r in SETS if not any(a <= r[0] + O < b for a, b in CUT)]  # the cut line's shot is gone
for s, e, name in SETS:
    for clip, db in beds[name]:
        m.bed(clip, V(s), Ve(e), db=db, fade=0.06, kind='bed:' + name)
for e in INS:  # the re-hook shots get their own set's bed
    a = EDLm.o2n(E, e['at'], 'end')
    for clip, db in beds[ISET[e['shot']]]:
        m.bed(clip, a, a + e['d'], db=db, fade=0.06, kind='bed:' + ISET[e['shot']])
# hospital monitor beeps (soft), every 1.2 s in the hospital sets
hb = [t for s, e, name in SETS if name == 'hosp' for t in np.arange(V(s) + 0.2, Ve(e) - 0.1, 1.2)]
hb += [t for e in INS if ISET[e['shot']] == 'hosp' for t in np.arange(EDLm.o2n(E, e['at'], 'end') + 0.2, EDLm.o2n(E, e['at'], 'end') + e['d'] - 0.1, 1.2)]
m.seq(lambda i: es('countdown/beep', seed=1), hb, db=-22, jitter_db=0.3, jitter_st=0, kind='monitor')

# ---- cut whooshes (soft) + card pops ----
whooshes = ['whoosh/airy', 'swoosh/out', 'pass/air', 'whoosh/sweep', 'whoosh_fast/whistle']
for i, (s, e, name) in enumerate(SETS[1:]):
    m.at(es(whooshes[i % len(whooshes)], seed=i + 11), V(s) - 0.03, db=-15, align='peak', kind='cut')
for j, e in enumerate(INS):  # cut into each re-hook shot
    m.at(es(whooshes[(j + 2) % len(whooshes)], seed=j + 61), EDLm.o2n(E, e['at'], 'end') - 0.03, db=-15, align='peak', kind='cut')
for i, c in enumerate(CARDS):
    m.at(es('paper/card', seed=i + 21), V(c), db=-15, kind='card')

# ---- typewriter in the crew office + the roster card swap ----
tt = [s + float(np.random.default_rng(int(s * 100)).uniform(0, 0.05)) for s in np.arange(V(5.8), V(7.5), 0.17)]
m.seq(lambda i: es('typewriter/key', seed=i % 8 + 1), tt, db=-10, kind='type')
m.at(es('paper/card', seed=40), V(23.4), db=-6, kind='roster')

# ---- footsteps: apron walk, stairs, Honke in the snow, the hospital corridor; the nurse claps ----
st = list(np.arange(V(14.3), V(16.1), 0.5)) + list(np.arange(V(30.2), V(32.2), 0.5))
m.seq(lambda i: es('step/concrete', seed=i % 10 + 1), st, db=-11, kind='step')
m.seq(lambda i: es('step/snow', seed=i % 8 + 1), list(np.arange(V(56.1), V(59.0), 0.6)), db=-9, kind='step-snow')
m.seq(lambda i: es('step/tile', seed=i % 6 + 1), list(np.arange(V(79.0), V(81.6), 0.7)), db=-12, kind='step')
m.seq(lambda i: ovx('hand clap', min_dur=0.2, max_dur=4, fallback=es('slapstick/crack', seed=1).lp(2500)).trim(0, 0.4),
      list(np.arange(V(80.3), V(81.5), 0.35)), db=-12, kind='clap')

# ---- map route drawn; the plane takes off on the apron ----
if not incut(25.3): m.at(es('pencil/write', seed=3, dur=1.4), V(25.3), db=-12, align='start', kind='line')
m.bed(ovx('jet engine', min_dur=6, fallback=es('rocket/launch', seed=3)), V(32.35), V(33.6), db=-4, fade=0.4, kind='takeoff', start='peak')

# ---- the bomb: air sucked in, the blast, the plane breaks up: metal groans and debris ----
m.swell(es('rise/reverse', seed=3), V(BOOM), db=-4, kind='suck', layer='hit')
m.at(es('impact/blast', seed=3), V(BOOM), db=6, kind='blast', layer='hit')
m.at(es('explosion/big', seed=3), V(BOOM) + 0.05, db=1, kind='blast', layer='hit')
m.at(ovx('metal creak groan', fallback=es('gate/metal', seed=1)), V(SPLIT), db=-3, kind='groan', layer='hit')
m.bed(es('rumble/quake', seed=3), V(SPLIT), V(45.6), db=-4, fade=0.3, kind='break-up')
m.seq(lambda i: es(['metal/drop', 'chain/rattle', 'hit/metal'][i % 3], seed=i + 1),
      [V(SPLIT) + 0.2 + k * 0.3 + 0.05 * (k % 3) for k in range(9)], db=-12, kind='debris')

# ---- the tail falls: rumble in the cabin, then the wind roar outside, rising into the impact ----
m.bed(es('rumble/quake', seed=4), V(45.6), V(50.0), db=-7, fade=0.2, kind='fall-rumble')
for e in INS:  # the cart insert happens mid-fall: keep the rumble under it (and the red alarm room)
    if e['shot'] == 'C':
        a = EDLm.o2n(E, e['at'], 'end'); m.bed(es('rumble/quake', seed=5), a, a + e['d'], db=-9, fade=0.2, kind='fall-rumble')
m.bed(es('wind/gale', seed=4), V(50.0), V(HIT), db=-2, fade=0.3, kind='fall-wind')
m.swell(es('rise/air', seed=3), V(HIT), db=-3, kind='fall-rise', layer='hit')

# ---- impact in the snow, branches breaking ----
m.at(es('land/heavy', seed=1), V(HIT), db=4, kind='impact', layer='hit')
m.at(es('step/powder', seed=1), V(HIT) + 0.02, db=-2, kind='impact-snow', layer='hit')
m.seq(lambda i: es('twigs/snap', seed=i + 1), [V(HIT) + 0.1 + k * 0.17 for k in range(5)], db=-9, kind='branches')

# ---- ambulance siren, far and soft ----
m.bed(es('siren/pass', seed=1).lp(2200), V(62.3), V(71.2), db=-17, fade=1.0, kind='siren')

# ---- desk: newspaper, the record book opens, pages ----
m.seq(lambda i: es('paper/page', seed=i + 5), [V(85.0), V(85.3)], db=-8, align='peak', kind='paper')
m.at(es('book/close', seed=1).rev(), V(88.95), db=-7, align='peak', kind='book')
m.seq(lambda i: es('paper/page', seed=i + 9), [V(89.3), V(89.6)], db=-8, align='peak', kind='page')

# ---- the end: rising air into the fall (loops to frame 0) ----
m.swell(es('rise/air', seed=4), DUR - 0.02, db=-7, kind='loop-rise')

m.duck(sys.argv[1], bed_db=-8, shot_db=-3)
P = music_plan.PLAN[2]
music_plan.PLAN['2r2'] = {'pieces': [(q, oid, EDLm.o2n(E, a), DUR if b >= 102.4 - 1e-6 else EDLm.o2n(E, b, 'end'), st, kw) for q, oid, a, b, st, kw in P['pieces']],
                         'swell': (EDLm.o2n(E, P['swell'][0]), EDLm.o2n(E, P['swell'][1], 'end'), P['swell'][2])}
score(m, '2r2')
m.write(sys.argv[2], music_path=sys.argv[3] if len(sys.argv) > 3 else None)
