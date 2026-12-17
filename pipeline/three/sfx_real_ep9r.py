"""Day 9 RE-HOOK REMAKE sound (ep9r): sfx_real_ep9.py with every event mapped through episodes/luck-09-full/edl.json
(cut lines dropped, beds + whooshes for the insert shots). Was: Day 9 (the Hudson landing, 15 January 2009) with REAL sounds: Openverse (CC0) + earshot.
Beds follow the place of each shot (river, cabin, cockpit, apron, tower, sinking cabin); one-shots sit on the picture
events of ep9.js (the take-off roll, the geese, the two engine hits, the spool-down, the cockpit alarm, the bridge,
the touchdown at 52.9, the door and the raft, the ferry horn, the ladder, the twist, the walk through the cabin).
Music: the Zelva bed (brain/zelva-music.md): a dark drone under the danger, the uplifting piece at the payoff,
one +6 dB swell at ~81 % of the runtime. The day's plan is added to music_plan.PLAN here (that file is not edited).
usage: python3 pipeline/three/sfx_real_ep9.py <voice.wav (placed)> <out fx wav> [music stem wav]"""
import os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'audio'))
from realsfx import Mix, es, ovx, shots_from, cuts_and_cards  # noqa: E402
import music_plan  # noqa: E402
from music_plan import score, Q, IN, OUT  # noqa: E402
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import edl as EDLm  # noqa: E402
E = EDLm.load(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'episodes/luck-09-full/edl.json'))

OLD_DUR, O = 86.1, 0.3
DUR = E['new_dur']
V = lambda x: EDLm.o2n(E, x + O)
Ve = lambda x: EDLm.o2n(E, x + O, 'end')
CUT = [(e['a'], e['b']) for e in E['edits'] if e['type'] == 'cut']
INS = [e for e in E['edits'] if e['type'] == 'ins']
incut = lambda x: any(a <= x + O < b for a, b in CUT)
ISET = {'A': ('ny', 'winter')}
SETS, CARDS = shots_from(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'src', 'ep9.js'), OLD_DUR, O)
SETS = [r for r in SETS if not incut(r[0])]
CARDS = [c for c in CARDS if not incut(c)]
FS = {'source': 'freesound'}  # the cached Openverse searches (all picks below are CC0)

m = Mix(DUR, seed=9)
# ---- real recordings (Openverse CC0), each with an earshot fallback ----
cabin = ovx('airplane cabin interior', id='4f938c61-e898-49a6-b55f-c0864228b5bc', fallback=es('wind/window', seed=9).lp(900), **FS)  # airliner interior, in flight
jet = ovx('jet engine', id='09af137c-c003-4c6d-8a89-97b8c818d161', fallback=es('pass/jet', seed=9), **FS)                            # jet engine running
spool = ovx('jet engine', id='be15070b-132f-4061-b479-69e68911cc32', fallback=es('fall/sub', seed=9), **FS)                          # jet engine powering down
geese = ovx('canada geese', id='ac2e9c97-86e0-4fbe-98d7-bcfd47a94ae4', fallback=es('duck/quack', seed=9).pitch(-5), **FS)            # Canada geese honks
lap = ovx('river water lapping', id='47f4ec5a-c682-49cc-af6d-ad980719d972', fallback=es('waves/pebbles', seed=9), **FS)              # river water lapping
horn = ovx('ferry horn', id='963bc0b5-e223-4f48-adc9-6d06fe0a89ec', fallback=es('ship_horn/blast', seed=9), **FS)                     # a ferry horn, close
alarm = ovx('cockpit alarm', id='920a9f87-cb74-4279-a26a-438325415d72', fallback=es('warning/pulse', seed=9), **FS)                  # a cockpit warning tone
# ---- earshot ----
room = es('room_tone/quiet', seed=9)
wind = es('wind/open', seed=9)
high = es('wind/mountain', seed=9)
city = es('city/distant', seed=9)
waves = es('waves/pebbles', seed=9)
boats = es('motorboat/run', seed=9).lp(1800)
radio = ovx('radio static', fallback=es('wind/window', seed=19).bp(900, 3200)).bp(500, 3500)  # radio hiss under the tower lines (Openverse CC0, as Day 4)
crowd = ovx('crowd murmur', fallback=es('cafe/busy', seed=9).lp(2500)).lp(2500)  # people on the wings and in the rafts
pour = es('water/pour', seed=9).lp(2500)

# beds by what each shot shows (voice-time ranges of the shots in ep9.js)
COCKPIT = [(9.16, 12.5), (20.88, 22.77), (26.54, 28.56), (36.42, 38.36), (39.84, 42.78), (67.6, 69.74)]
TOWER = [(16.22, 17.86), (38.36, 39.84), (42.78, 44.9), (65.68, 67.6)]
APRON = (12.5, 20.88)
GLIDE = (22.77, 52.26)
RIVER = (52.26, 72.56)


def inside(s, rs): return any(a - 0.01 <= s < b - 0.01 for a, b in rs)


def beds(s, st, light):
    if st == 'cabin':
        if s >= 72.5: return [(pour, -12), (room, -8)]            # the empty cabin, water coming in
        if s >= 47.5: return [(cabin.lp(900), -10)]               # brace: the engines are dead, only the airflow
        return [(cabin, -9)]
    if inside(s, COCKPIT): return [(cabin.lp(1400), -10), (room, -12)] if s < 25 else [(high.lp(1400), -12), (room, -12)]
    if inside(s, TOWER): return [(room, -6), (radio, -24)]
    if APRON[0] <= s < APRON[1]: return [(wind, -10), (city, -14)]
    if GLIDE[0] <= s < GLIDE[1]: return [(high, -8)]
    return [(lap, -9), (waves, -13), (wind, -15)]                 # the hook, the river, the end


for s, e, st, light in SETS:
    for clip, db in beds(s, st, light):
        m.bed(clip, V(max(s, -O)), Ve(e), db=db, fade=0.05, kind=f'bed:{st}/{light}')
for e in INS:
    st, light = ISET[e['shot']]; a = EDLm.o2n(E, e['at'], 'end')
    for clip, db in beds(e['at'] - O, st, light):
        m.bed(clip, a, a + e['d'], db=db, fade=0.05, kind=f'bed:{st}/{light}')

cuts_and_cards(m, [s for s, e, st, l in SETS[1:] if s < 83], CARDS, V, seed=90)
from realsfx import WHOOSHES  # noqa: E402
for j, e in enumerate(INS):  # cut into each re-hook shot
    m.at(es(WHOOSHES[(j + 2) % len(WHOOSHES)], seed=j + 61), EDLm.o2n(E, e['at'], 'end') - 0.03, db=-15, align='peak', kind='cut')

# ---- hook: the glide over the river, the dead engines only windmilling ----
m.at(es('whoosh/low', seed=9), V(0.4), db=-10, align='peak', kind='glide')

# ---- the captain on the apron: shoes on concrete, the jets idling ----
m.bed(jet.lp(2500), V(14.35), Ve(16.22), db=-16, fade=0.3, kind='jet-idle')
m.bed(jet, V(17.86), Ve(20.88), db=-7, fade=0.3, kind='jet-roll')            # the take-off roll
m.at(es('pass/jet', seed=9), V(19.2), db=-6, align='peak', kind='lift-off')
# (cut line) m.at(es('tick/switch', seed=9), V(10.9), db=-14, kind='switch')           # the cockpit: a switch, then the climb
# ---- the geese: honks, wings, the flock closing in ----
m.bed(geese, V(22.22), Ve(25.2), db=-8, fade=0.2, kind='geese')
m.seq(lambda i: es('wings/flap', seed=i + 1), [V(23.0), V(23.9), V(24.6)], db=-12, kind='wings')
# ---- "Thump.": both engines hit, then the spool-down and the silence ----
m.at(es('impact/deep', seed=9), V(25.2), db=-2, kind='hit-L', layer='hit')
m.at(es('hit/metal', seed=9).lp(3000), V(25.22), db=-8, kind='hit-L-metal', layer='hit')
m.at(es('impact/deep', seed=10), V(25.98), db=-3, kind='hit-R', layer='hit')
m.at(es('hit/metal', seed=10).lp(3000), V(26.0), db=-9, kind='hit-R-metal', layer='hit')
m.at(spool, V(26.1), db=-8, kind='spool-down')
m.seq(lambda i: alarm, [V(26.7), V(27.75)], db=-12, jitter_st=0, kind='alarm')
# ---- the tower: radio clicks at the start of each tower shot ----
m.seq(lambda i: es('click/mouse', seed=i + 1).lp(2500), [V(a) + 0.05 for a, b in TOWER], db=-14, kind='radio-key')
# ---- the bridge: the plane passes low over it ----
m.at(es('whoosh/heavy', seed=9), V(51.7), db=-6, align='peak', kind='bridge')
# ---- touchdown at 52.9: the hit and the spray ----
m.swell(es('rise/air', seed=9), V(52.9), db=-12, kind='pre-touch')
m.at(es('splash/big', seed=9), V(52.9), db=-1, kind='splash', layer='hit')
m.at(es('impact/deep', seed=11), V(52.92), db=-5, kind='touch-thud', layer='hit')
m.at(es('splash/small', seed=9), V(53.5), db=-12, kind='spray')
# ---- the door, the raft inflating, the boats ----
m.at(es('door/opening', seed=9).lp(4000), V(55.4), db=-9, kind='door')
m.at(es('swell/air', seed=9), V(55.6), db=-10, kind='raft')
m.bed(boats, V(60.78), Ve(72.56), db=-20, fade=0.5, kind='boats')
for a, b in [(7.08, 9.16), (56.52, 65.68), (69.74, 72.56), (80.48, 83.07)]:  # the wing and raft crowd, far and low
    m.bed(crowd, V(a), Ve(b), db=-24, fade=0.3, kind='crowd')
m.at(horn, V(60.9), db=-8, kind='ferry-horn')
# ---- the rescue: boots on the ferry deck, the ladder rungs ----
m.seq(lambda i: es('step/metal', seed=i + 1), [V(63.4), V(63.9), V(64.5), V(65.1)], db=-12, kind='ladder')
# ---- "208 seconds": the watch ticking ----
m.seq(lambda i: es('tick/metal', seed=i % 4 + 1), list(np.arange(V(67.7), V(69.6), 0.5)), db=-15, kind='watch')
# ---- the twist: the sinking cabin, his steps in the water, "Twice." ----
m.swell(es('rise/reverse', seed=91), V(72.56), db=-10, kind='suck', layer='hit')
m.at(es('impact/deep', seed=12), V(72.56), db=-4, kind='twist', layer='hit')
m.seq(lambda i: es('step/puddle', seed=i % 6 + 1), list(np.arange(V(75.3), V(77.0), 0.55)), db=-12, kind='steps-water')
m.at(es('sting/reveal', seed=9), V(77.12), db=-12, kind='sting')
m.seq(lambda i: es('step/puddle', seed=i % 6 + 7), list(np.arange(V(78.0), V(80.4), 0.55)), db=-12, kind='steps-water')
# ---- the end: the glide again (loop) ----
m.swell(es('rise/air', seed=92), DUR - 0.02, db=-9, kind='loop-rise')

m.duck(sys.argv[1], bed_db=-8, shot_db=-3)


def _p(key, a, b, start, kw):
    q, oid = Q[key]
    return (q, oid, a, b, start, kw)


# thriller 405-475.5 s and uplift 40-58.6 s lie inside the ranges already checked for dropouts (Days 1 and 4)
music_plan.PLAN.setdefault(9, {'pieces': [_p('thriller', 0, 70.5, 405, IN), _p('uplift', 67.5, DUR, 40, OUT)],
                               'swell': (70.0, 76.5, 6)})
P = music_plan.PLAN[9]
music_plan.PLAN['9r'] = {'pieces': [(q, oid, EDLm.o2n(E, a), DUR if b >= OLD_DUR - 1e-6 else EDLm.o2n(E, b, 'end'), st, kw) for q, oid, a, b, st, kw in P['pieces']],
                         'swell': (EDLm.o2n(E, P['swell'][0]), EDLm.o2n(E, P['swell'][1], 'end'), P['swell'][2])}
score(m, '9r')
m.write(sys.argv[2], music_path=sys.argv[3] if len(sys.argv) > 3 else None)
