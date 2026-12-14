"""Day 1 (Tsutomu Yamaguchi, Hiroshima + Nagasaki 1945) with REAL sounds: Openverse recordings (CC0/PD) + earshot renders.
Same event timing as sfx_ep1.py (cuts, cards, story moments), replacing its code-made sounds.
usage: python3 pipeline/three/sfx_real_ep1.py <voice.wav (placed)> <out fx wav>"""
import os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'audio'))
from realsfx import Mix, es, ovx, ring  # noqa: E402
from music_plan import score  # noqa: E402

DUR, O = 93.2, 0.3
V = lambda x: x + O
CUTS = [1.28, 2.76, 4.3, 6.4, 8.0, 10.0, 12.28, 14.72, 16.62, 18.3, 19.32, 20.58, 22.44, 24.54, 25.94, 28.62, 30.32, 31.58,
        32.66, 33.74, 34.72, 36.06, 38.02, 38.9, 40.92, 42.76, 45.14, 46.88, 48.04, 49.36, 51.46, 53.98, 55.02, 57.24, 58.24,
        59.66, 61.14, 62.04, 64.22, 66.28, 67.44, 69.18, 70.6, 72.78, 75.48, 77.1, 79.32, 81.92, 84.96, 87.16, 89.18, 90.54]
CARDS = [0.15, 8.0, 16.62, 18.3, 32.66, 40.95, 55.84, 57.24, 61.14, 66.28, 70.6, 75.6, 77.82, 79.32, 81.92, 84.96, 87.16]
SETS = [(-1, 1.28, 'street'), (1.28, 2.76, 'map'), (2.76, 4.3, 'desk'), (4.3, 6.4, 'street'), (6.4, 8.0, 'desk'), (8.0, 10.0, 'street'),
        (10.0, 14.72, 'office'), (14.72, 16.62, 'map'), (16.62, 18.3, 'office'), (18.3, 19.32, 'desk'), (19.32, 20.58, 'office'),
        (20.58, 25.94, 'street'), (25.94, 28.62, 'desk'), (28.62, 30.32, 'office'), (30.32, 38.34, 'street'), (38.34, 42.76, 'flash'),
        (42.76, 49.36, 'dust'), (49.36, 51.46, 'shelter'), (51.46, 55.02, 'train'), (55.02, 57.24, 'map'), (57.24, 58.24, 'desk'),
        (58.24, 62.04, 'office'), (62.04, 64.22, 'memory'), (64.22, 68.55, 'office'), (68.55, 70.6, 'after'), (70.6, 72.78, 'map'),
        (72.78, 75.48, 'after'), (75.48, 79.32, 'home'), (79.32, 81.92, 'desk'), (81.92, 84.96, 'home'), (84.96, 87.16, 'street'),
        (87.16, 89.18, 'dust'), (89.18, 90.54, 'home'), (90.54, 99, 'street')]

m = Mix(DUR, seed=1)

# ---- beds: real ambiences per set (a summer street in 1945 = cicadas, no traffic) ----
room = es('room_tone/quiet', seed=1)
cicadas = ovx('cicadas', id='635ca943-32b1-4067-844d-06690d2d24f5', fallback=es('night/crickets', seed=2))  # Japanese cicada (CC0)
beds = {
    'street': [(cicadas, -4), (es('wind/open', seed=1), -16)],
    'office': [(room, -2), (es('city/distant', seed=1).lp(1800), -12)],
    'desk': [(room, -4)], 'map': [(room, -7)],
    'home': [(room, -3)],
    'shelter': [(es('night/crickets', seed=1), -6), (room, -8)],
    'train': [(ovx('train interior', id='4e757493-bb38-4af4-8b76-cfd8660bc8c1', fallback=es('steam_engine/chuff', seed=1).lp(1400)), -2)],
    'flash': [(es('wind/gale', seed=1).lp(900), -10)],
    'dust': [(es('wind/gale', seed=2).lp(1200), -5), (es('fire/large', seed=1).lp(3000), -9), (es('rumble/quake', seed=1), -12)],
    'after': [(es('wind/open', seed=3).lp(1500), -6), (es('fire/small', seed=2), -9)],
    'memory': [(room.lp(700), -5), (es('wind/window', seed=1).lp(900), -14)],
}
for s, e, name in SETS:
    for clip, db in beds[name]:
        m.bed(clip, V(s), V(e), db=db, fade=0.06, kind='bed:' + name)

# home: a glass wind chime (furin) now and then
m.seq(lambda i: es('note/wind_chime', seed=i + 1), [V(75.9), V(78.2), V(82.6), V(89.4)], db=-17, kind='chime')

# ---- cut whooshes (soft) + card pops ----
whooshes = ['whoosh/airy', 'swoosh/out', 'pass/air', 'whoosh/sweep', 'whoosh_fast/whistle']
for i, c in enumerate(CUTS):
    w = es(whooshes[i % len(whooshes)], seed=i + 1)
    m.at(w, V(c) - 0.03, db=-15, align='peak', kind='cut')
for i, c in enumerate(CARDS):
    m.at(es('paper/card', seed=i + 1), V(c), db=-15, kind='card')

# ---- footsteps on the dirt street while he walks ----
steps = []
for a, b in [(4.3, 6.1), (8.0, 9.9), (20.58, 24.0), (30.7, 34.2), (58.24, 59.66), (90.54, 92.6)]:
    steps += list(np.arange(V(a), V(b), 0.55))
m.seq(lambda i: es('step/gravel', seed=i % 12 + 1), steps, db=-11, kind='step')

# ---- calendar page flips ----
m.seq(lambda i: es('paper/page', seed=i + 1), [V(2.95), V(3.35), V(3.75), V(57.3)], db=-8, align='peak', kind='page')

# ---- hanko: ink pad dab + the stamp (twice) ----
m.at(es('stamp/press', seed=1), V(25.94 + 0.26 * 2.68), db=-10, kind='stamp-dab')
m.at(es('stamp/press', seed=2), V(25.94 + 0.62 * 2.68), db=-3, kind='stamp')
m.at(es('thump/book', seed=1), V(25.94 + 0.62 * 2.68), db=-12, kind='stamp')
m.at(es('stamp/press', seed=3), V(79.32 + 0.47 * 2.6), db=-3, kind='stamp')
m.at(es('thump/book', seed=2), V(79.32 + 0.47 * 2.6), db=-12, kind='stamp')

# ---- the clocks: ticks ----
m.seq(lambda i: es('clock/tick', seed=i % 4 + 1), list(np.arange(V(32.66), V(33.74), 0.5)) + list(np.arange(V(66.28), V(67.44), 0.5)),
      db=-8, jitter_st=0.1, kind='tick')

# ---- map: two far booms for "two bombs", the line drawn, pins ----
m.at(es('explosion/distant', seed=1), V(1.45), db=-9, kind='map-boom')
m.at(es('explosion/distant', seed=2), V(1.9), db=-10, kind='map-boom')
m.at(es('pencil/write', seed=1, dur=1.4), V(14.9), db=-12, align='start', kind='line')
m.at(es('tap/table', seed=1), V(16.4), db=-8, kind='pin')
m.at(es('pencil/write', seed=2, dur=0.8), V(55.1), db=-12, align='start', kind='line')
m.at(es('tap/table', seed=2), V(55.95), db=-7, kind='pin')
m.at(es('explosion/distant', seed=3), V(70.6), db=-9, kind='map-boom')

# ---- the plane: a propeller drone high above from "he hears a plane" ----
plane = ovx('propeller airplane', id='2e81cb4f-87c0-4444-a7eb-51d668afabce', fallback=es('rocket/launch', seed=1).lp(500))  # prop plane overhead
m.bed(plane.lp(1600), V(33.9), V(38.3), db=-8, fade=1.0, kind='plane', start='peak')

# ---- Hiroshima: air sucked in -> flash -> blast, then the shock wave; ears ring ----
m.swell(es('rise/reverse', seed=1), V(38.34), db=-2, kind='suck', layer='hit')
m.at(es('impact/blast', seed=1), V(38.34), db=6, kind='blast', layer='hit')
m.at(es('explosion/big', seed=1), V(38.4), db=2, kind='blast', layer='hit')
m.at(ring(3150, 2.2), V(39.5), db=-26, align='start', norm=False, kind='ring')
m.swell(es('rise/air', seed=1), V(43.4), db=-6, kind='wave')
m.at(es('impact/deep', seed=1), V(43.4), db=4, kind='shock', layer='hit')
m.at(es('break/rock', seed=1), V(43.6), db=-10, kind='debris')
m.at(ring(3400, 1.4), V(46.88), db=-26, align='start', norm=False, kind='ring')

# ---- Nagasaki: the window goes white, the hit, glass, boom ----
m.swell(es('rise/reverse', seed=2), V(68.55), db=-2, kind='suck', layer='hit')
m.at(es('impact/blast', seed=2), V(68.55), db=6, kind='blast', layer='hit')
m.at(es('break/glass', seed=1), V(68.65), db=-3, kind='window', layer='hit')
m.at(es('explosion/big', seed=2), V(68.6), db=1, kind='blast', layer='hit')
m.at(ring(3150, 1.6), V(69.2), db=-27, align='start', norm=False, kind='ring')

# ---- the end: rising air into his eye (the loop back to frame 0) ----
m.swell(es('rise/air', seed=2), DUR - 0.02, db=-7, kind='loop-rise')

m.duck(sys.argv[1], bed_db=-8, shot_db=-3)
score(m, 1)
m.write(sys.argv[2], music_path=sys.argv[3] if len(sys.argv) > 3 else None)
