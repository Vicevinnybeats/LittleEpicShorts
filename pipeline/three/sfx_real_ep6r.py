"""Day 6 RE-HOOK REMAKE sound (ep6r): sfx_real_ep6.py with every event mapped through episodes/luck-06-full/edl.json
(cut lines dropped, beds + whooshes for the insert shots). Was: Day 6 (Nicholas Alkemade, fell 18,000 ft without a parachute, 1944) with REAL sounds: Openverse (CC0/PD) + earshot.
Same event timing as sfx_ep6.py (shots, cards, fighter pass, fire, the jump, the pines, the whistle, the stamp),
replacing its code-made sounds.
usage: python3 pipeline/three/sfx_real_ep6.py <voice.wav (placed)> <out fx wav> [music stem wav]"""
import os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'audio'))
from realsfx import Mix, es, ovx, shots_from, cuts_and_cards  # noqa: E402
from music_plan import score  # noqa: E402
import music_plan  # noqa: E402
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import edl as EDLm  # noqa: E402
E = EDLm.load(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'episodes/luck-06-full/edl.json'))

OLD_DUR, O = 87.7, 0.3
DUR = E['new_dur']
V = lambda x: EDLm.o2n(E, x + O)
Ve = lambda x: EDLm.o2n(E, x + O, 'end')
CUT = [(e['a'], e['b']) for e in E['edits'] if e['type'] == 'cut']
INS = [e for e in E['edits'] if e['type'] == 'ins']
incut = lambda x: any(a <= x + O < b for a, b in CUT)
ISET = {'A': ('fall', 'fall'), 'B': ('office', 'office')}
SETS, CARDS = shots_from(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'src', 'ep6.js'), OLD_DUR, O)
SETS = [r for r in SETS if not incut(r[0])]
CARDS = [c for c in CARDS if not incut(c)]

m = Mix(DUR, seed=6)
room = es('room_tone/quiet', seed=6)
drone = ovx('propeller airplane', id='8f943436-526c-4bd0-96f0-9bf3ae79d81f', fallback=es('space_hum/ship', seed=6).lp(500))
fire = es('fire/large', seed=6)
wind = es('wind/gale', seed=6)
pines = es('wind/trees', seed=6)
birds = es('forest/morning', seed=6)
clock = es('clock/tick', seed=6)


def beds(st, light):
    if st == 'sky': return [(drone, -3), (wind, -12)] + ([(fire, -10)] if light == 'nightFire' else [])
    if st == 'turret': return [(drone.lp(900), -2), (es('chain/rattle', seed=6).lp(2500), -20)] + ([(fire, -6)] if light == 'turretFire' else [])
    if st == 'fall': return [(wind, -2), (es('wind/mountain', seed=6), -8)] + ([(drone, -12), (fire, -14)] if light == 'nightFire' else [])
    if st == 'forest': return [(pines, -6)] + ([(birds, -8)] if light == 'dawn' else [(es('night/crickets', seed=6).lp(3000), -22)])
    if st == 'office': return [(room, -4), (clock, -14)]
    if st == 'wreck': return [(es('wind/open', seed=6), -7), (es('wind/mountain', seed=7), -12)]
    return [(room, -6)]


for s, e, st, light in SETS:
    for clip, db in beds(st, light):
        m.bed(clip, V(s), Ve(e), db=db, fade=0.05, kind=f'bed:{st}/{light}')
for e in INS:
    st, light = ISET[e['shot']]; a = EDLm.o2n(E, e['at'], 'end')
    for clip, db in beds(st, light):
        m.bed(clip, a, a + e['d'], db=db, fade=0.05, kind=f'bed:{st}/{light}')

cuts_and_cards(m, [s for s, e, st, l in SETS[1:] if s < 84], CARDS, V, seed=60)
from realsfx import WHOOSHES  # noqa: E402
for j, e in enumerate(INS):  # cut into each re-hook shot
    m.at(es(WHOOSHES[(j + 2) % len(WHOOSHES)], seed=j + 61), EDLm.o2n(E, e['at'], 'end') - 0.03, db=-15, align='peak', kind='cut')

# ---- the night fighter: an engine pass + two gun bursts ----
m.at(ovx('propeller airplane', id='eccc84ee-bb11-44b7-a773-cfd0997d0051', fallback=es('pass/air', seed=6)).trim(2.0, 9.0).fade(0.6, 1.0),
     V(16.2), db=-3, align='peak', kind='fighter-pass')
for at, k in [(17.35, 5), (17.85, 7)]:
    m.seq(lambda i: es('gunshot/rifle', seed=i % 6 + 1).lp(3500), [V(at) + i * 0.07 for i in range(k)], db=-6, jitter_db=2.5,
          kind='gun-burst', layer='hit')

# ---- fire catches: whoomph on the flash (shot 18.15 + flash bump at u 0.05) ----
m.swell(es('rise/reverse', seed=61), V(18.25), db=-8, kind='suck', layer='hit')
m.at(es('fire/whoosh', seed=2), V(18.25), db=0, kind='whoomph', layer='hit')
m.at(es('impact/deep', seed=6).lp(600), V(18.25), db=-6, kind='whoomph-body', layer='hit')

# ---- the turret doors slide open (metal scrape) ----
m.at(es('door/slide', seed=6).lp(3000), V(20.7), db=-6, kind='turret-doors')
m.at(es('gate/metal', seed=6).pitch(-3), V(20.75), db=-10, kind='turret-doors')

# ---- the jump: a lurch + the wind grabs him ----
m.at(es('cloth/flag', seed=6), V(29.3), db=-8, kind='jump')
m.at(es('whoosh/heavy', seed=6), V(29.4), db=-2, align='peak', kind='jump-wind', layer='hit')

# ---- blackout: everything sinks away (picture fades 40.4 -> 41.8) ----
for layer in ('bed', 'shot'):
    m.automate(layer, V(40.4), Ve(41.9), -18, fade=1.2)

# ---- the pines: a crack at each tier of branches, then the snow thump ----
for i, s in enumerate(np.linspace(45.1, 46.8, 6)):
    m.at(es('twigs/snap', seed=i + 1), V(s), db=-2 if i % 2 else -4, kind='branch', layer='hit')
    m.at(es('cloth/rustle', seed=i + 1).lp(4000), V(s) + 0.02, db=-12, kind='needles')
m.at(es('land/heavy', seed=6), V(47.55), db=4, kind='snow-thump', layer='hit')
m.at(es('step/snow', seed=6).gain(4), V(47.58), db=-2, kind='snow-thump', layer='hit')

# ---- the whistle: two shrill blasts ----
m.at(es('whistle/referee', seed=1).trim(0, 0.5).fade(0.005, 0.06), V(58.9), db=-6, kind='whistle')
m.at(es('whistle/referee', seed=2).trim(0, 0.35).fade(0.005, 0.05), V(59.55), db=-7, kind='whistle')

# ---- villagers' steps crunching in the snow; officers walking to the wreck ----
m.seq(lambda i: es('step/snow', seed=i % 8 + 1), [V(s) for s in np.arange(60.3, 62.5, 0.21)], db=-11, kind='steps-group')
m.seq(lambda i: es('step/snow', seed=i % 8 + 9), [V(s) for s in np.arange(67.8, 69.3, 0.45)], db=-12, kind='steps')

# ---- "there it is": a soft reveal sting; the stamp on the certificate ----
m.at(es('note/wind_chime', seed=6), V(69.6), db=-14, kind='reveal')
m.at(es('stamp/press', seed=6), V(78.55), db=-2, kind='stamp')
m.at(es('thump/book', seed=6), V(78.56), db=-8, kind='stamp')

# ---- the end: wind rises into the loop ----
m.swell(es('rise/air', seed=61), DUR - 0.02, db=-8, kind='loop-rise')

m.duck(sys.argv[1], bed_db=-8, shot_db=-3)
P = music_plan.PLAN[6]
music_plan.PLAN['6r'] = {'pieces': [(q, oid, EDLm.o2n(E, a), DUR if b >= OLD_DUR - 1e-6 else EDLm.o2n(E, b, 'end'), st, kw) for q, oid, a, b, st, kw in P['pieces']],
                         'swell': (EDLm.o2n(E, P['swell'][0]), EDLm.o2n(E, P['swell'][1], 'end'), P['swell'][2])}
score(m, '6r')
m.write(sys.argv[2], music_path=sys.argv[3] if len(sys.argv) > 3 else None)
