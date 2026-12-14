"""Day 4 (Roy Sullivan, struck by lightning 7 times) with REAL sounds: Openverse (CC0/PD) + earshot.
Same event timing as sfx_ep4.py (shots, cards, every bolt, truck, fire, tally marks), replacing its code-made sounds.
usage: python3 pipeline/three/sfx_real_ep4.py <voice.wav (placed)> <out fx wav> [music stem wav]"""
import os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'audio'))
from realsfx import Mix, es, ovx, shots_from, cuts_and_cards  # noqa: E402
from music_plan import score  # noqa: E402

DUR, O = 85.7, 0.3
V = lambda x: x + O
SETS, CARDS = shots_from(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'src', 'ep4.js'), DUR, O)
BOLTS = [(1.0, 'near'), (2.2, 'far'), (2.75, 'far'), (13.55, 'near'), (17.1, 'near'), (24.6, 'near'), (30.9, 'near'),
         (49.0, 'near'), (55.6, 'near'), (61.35, 'near')] + [(64.15 + k * 0.2, 'far') for k in range(7)]

m = Mix(DUR, seed=4)
room = es('room_tone/quiet', seed=4)
wind = es('wind/trees', seed=4)
rain = es('rain/leaves', seed=1)
birds = es('forest/morning', seed=4)
lap = es('waves/pebbles', seed=4).lp(1800)
crowd = ovx('crowd murmur', fallback=es('cafe/busy', seed=4).lp(2000))


def beds(st, light):
    if st == 'station': return [(room, -4), (es('rain/roof', seed=2), -12)]
    if st == 'museum': return [(room, -4), (crowd.lp(1500), -16)]
    b = [(wind, -7)]
    if light == 'storm': b += [(rain, -6)]
    if light in ('day', 'golden'): b = [(wind, -12), (birds, -9)]
    if light in ('gather', 'stormDry', 'lake'): b += [(es('wind/open', seed=5), -11)]
    if st == 'lake': b += [(lap, -7)]
    return b


for s, e, st, light in SETS:
    for clip, db in beds(st, light):
        m.bed(clip, V(s), V(e), db=db, fade=0.05, kind=f'bed:{st}/{light}')

cuts_and_cards(m, [s for s, e, st, l in SETS[1:]], CARDS, V, seed=40)

# ---- the truck (1969, 1973): engine bed, revs up when he speeds away ----
truck = ovx('old truck engine', id='e69af2c0-e2f5-4399-a963-1212556b599f', fallback=es('space_hum/ship', seed=3).lp(260))
for a, b in [(21.2, 25.4), (39.95, 47.5)]:
    m.bed(truck, V(a), V(b), db=-5, fade=0.3, kind='truck', start=15)
m.bed(truck.pitch(3), V(43.1), V(47.5), db=-7, fade=0.6, kind='truck-rev', start=25)

# ---- footsteps (running 1942, walking yard/camp/summit), the door, the hat flies off ----
for a, b, db, dt, mat in [(14.8, 17.2, -9, 0.19, 'step/gravel'), (28.3, 30.9, -12, 0.42, 'step/gravel'), (52.65, 55.6, -12, 0.42, 'step/gravel'),
                          (65.75, 68.3, -12, 0.45, 'step/gravel'), (47.5, 48.6, -12, 0.42, 'step/concrete')]:
    m.seq(lambda i, mat=mat: es(mat, seed=i % 8 + 1), list(np.arange(V(a), V(b), dt)), db=db, kind='step')
m.at(es('car_door/slam', seed=1), V(47.6), db=-6, kind='door')
m.at(es('whoosh/airy', seed=41), V(49.1), db=-10, align='peak', kind='hat')

# ---- hair on fire: crackle (1972, 1973) ----
for a, b in [(37.0, 39.6), (49.05, 51.6)]:
    m.bed(es('fire/small', seed=2), V(a), V(b), db=-4, fade=0.15, kind='hair-fire')
    m.at(es('fire/whoosh', seed=1), V(a), db=-8, kind='ignite')

# ---- radio chatter in the ranger station ----
radio = ovx('radio static', fallback=es('rain/window', seed=3).bp(900, 3200))
m.bed(radio.bp(500, 3500), V(35.1), V(36.9), db=-10, fade=0.08, kind='radio')

# ---- tally marks: chalk scratch as each mark is drawn (at every strike) ----
for i, s in enumerate([17.1, 24.6, 30.9, 36.95, 49.0, 55.6, 61.35]):
    m.at(es('pencil/write', seed=i + 1).hp(1500).trim(0, 0.3).fade(0.003, 0.08), V(s) + 0.02, db=-12, kind='tally')

# ---- lightning: near = crack + thunder (un-ducked hit layer), far = a distant roll ----
for k, (ts, kind) in enumerate(BOLTS):
    if kind == 'near':
        m.at(es('thunder/crack', seed=k % 6 + 1), V(ts), db=4, kind='crack', layer='hit')
        m.at(es('thunder/clap', seed=k % 5 + 1), V(ts) + 0.05, db=0, kind='thunder', layer='hit')
        m.at(es('thunder/roll', seed=k % 4 + 1), V(ts) + 0.35, db=-6, kind='roll')
    else:
        m.at(es('thunder/distant', seed=k % 4 + 1), V(ts) + 0.4, db=-8 if ts < 60 else -11, kind='far-thunder')
# distant thunder now and then in the storm shots
for s, e, st, light in SETS:
    if light in ('storm', 'stormDry', 'gather') and e - s > 1.2 and not any(s - 1 < b < e for b, _ in BOLTS):
        m.at(es('thunder/distant', seed=int(abs(s) * 10) % 6 + 1), V(s) + 0.3, db=-14, kind='far-thunder')

# ---- the end: rain rises into the loop ----
m.swell(es('rise/air', seed=41), DUR - 0.02, db=-8, kind='loop-rise')

m.duck(sys.argv[1], bed_db=-8, shot_db=-3)
score(m, 4)
m.write(sys.argv[2], music_path=sys.argv[3] if len(sys.argv) > 3 else None)
