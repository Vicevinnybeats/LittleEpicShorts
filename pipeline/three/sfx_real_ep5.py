"""Day 5 (Harrison Okene, 3 days in an air pocket on the sea bed) with REAL sounds: Openverse (CC0/PD) + earshot.
Same event timing as sfx_ep5.py (shots, cards, the capsize, the flooding, the divers, the hand grab), replacing its code-made sounds.
usage: python3 pipeline/three/sfx_real_ep5.py <voice.wav (placed)> <out fx wav> [music stem wav]"""
import os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'audio'))
from realsfx import Mix, es, ovx, shots_from, cuts_and_cards, SILENT  # noqa: E402
from music_plan import score  # noqa: E402

DUR, O = 95.7, 0.3
V = lambda x: x + O
SETS, CARDS = shots_from(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'src', 'ep5.js'), DUR, O)

m = Mix(DUR, seed=5)
room = es('room_tone/quiet', seed=5)
engine = es('space_hum/ship', seed=5).lp(350)
sea = ovx('storm sea waves', id='8f5c94d4-9e81-4277-b1b5-5c218bc440f8', fallback=es('waves/rocks', seed=5).lp(2500))
calm = es('waves/rocks', seed=6).lp(2000)
under = ovx('underwater bubbles', id='00f4549f-7eff-4ff5-9975-516491615a34', fallback=es('underwater/deep', seed=5))
deep = es('underwater/deep', seed=5)
lap = es('waves/pebbles', seed=5).lp(1200)
creak = ovx('ship creaking', fallback=es('floor/creak', seed=5).tail(2.0))
gulls = ovx('seagulls harbour', fallback=es('forest/morning', seed=5).lp(4000))


def beds(st, light):
    if st == 'sea':
        b = [(sea, -4), (es('wind/gale', seed=5), -12)]
        if light == 'night': b += [(es('rain/water', seed=5), -8)]
        return b
    if st == 'bath': return [(room, -5), (engine, -8), (creak, -14)] if light == 'bath' else [(deep, -6), (lap, -8)]
    if st == 'pocket': return [(room.lp(900), -4), (lap, -8 if light != 'pocketDark' else -11)]
    if st == 'bed': return [(deep, -3 if light != 'deepNight' else -1), (under, -12)]
    if st == 'deck': return [(engine, -6), (calm, -9), (gulls, -14)]
    if st == 'chin': return [(room, -6), (room.hp(2500), -16)]
    return [(room, -6)]


for s, e, st, light in SETS:
    for clip, db in beds(st, light):
        m.bed(clip, V(s), V(e), db=db, fade=0.05, kind=f'bed:{st}/{light}')

cuts_and_cards(m, [s for s, e, st, l in SETS[1:] if s < 92], CARDS, V, seed=50)

# ---- air pocket: slow drips on metal (the pocket shots) ----
for s, e, st, light in SETS:
    if st == 'pocket':
        m.seq(lambda i: es('drip/plink', seed=i % 6 + 1).room(0.35, 0.5), list(np.arange(V(s) + 0.3, V(e), 1.1)), db=-14, kind='drip')
    if st == 'bed':
        m.seq(lambda i: es('bubble/rise', seed=i % 6 + 1).lp(2500), list(np.arange(V(s) + 0.2, V(e), 0.8)), db=-16, kind='bubbles')

# ---- diver regulator breathing: in (hiss), out (bubble burst) ----
breath = ovx('diver breathing', id='d06c7134-d659-4543-b0a9-7dec7e00d197', fallback=SILENT)
for a, b in [(56.4, 57.75), (60.0, 68.2), (68.2, 72.7), (74.7, 77.9), (86.0, 88.2)]:
    if breath is not SILENT:
        m.bed(breath, V(a), V(b), db=-8, fade=0.2, kind='regulator')
    else:
        m.seq(lambda i: es('breath/pant', seed=i % 4 + 1).lp(2500).pitch(-3), list(np.arange(V(a), V(b), 2.6)), db=-12, kind='regulator')
        m.seq(lambda i: es('bubble/rise', seed=i % 6 + 3), list(np.arange(V(a) + 1.2, V(b), 2.6)), db=-10, kind='exhale')

# ---- the storm: thunder in the night sea shots ----
m.at(es('thunder/roll', seed=5), V(12.4), db=-6, kind='thunder')
m.at(es('thunder/distant', seed=6), V(14.6), db=-5, kind='thunder')

# ---- the capsize: hull groans, crash, the room rolls, a second crash; water rushes in; the hull settles ----
groan = lambda k, st: ovx('metal creak groan', pick=k, fallback=es('gate/metal', seed=k + 1).pitch(st)).pitch(st)
m.at(groan(0, -5), V(17.3), db=-4, kind='groan')
m.swell(es('rise/reverse', seed=51), V(18.15), db=-6, kind='suck', layer='hit')
m.at(es('impact/metal', seed=5), V(18.15), db=4, kind='crash', layer='hit')
m.at(es('explosion/big', seed=5).lp(800), V(18.2), db=-2, kind='crash-body', layer='hit')
m.at(groan(1, -7), V(18.3), db=-3, kind='groan', layer='hit')
m.at(es('whoosh/heavy', seed=5), V(18.9), db=-6, align='peak', kind='roll')
m.at(es('impact/deep', seed=5), V(19.7), db=3, kind='crash', layer='hit')
m.at(es('break/glass', seed=5), V(19.75), db=-8, kind='crash-glass', layer='hit')
m.at(groan(2, -9), V(21.0), db=-4, kind='groan')
m.at(es('land/heavy', seed=5).lp(500), V(23.2), db=2, kind='settle', layer='hit')
m.bed(es('water/pour', seed=5).lp(3000), V(24.4), V(29.9), db=-2, fade=0.3, kind='flood')
m.bed(es('stream/river', seed=5).lp(1500), V(24.4), V(29.9), db=-6, fade=0.3, kind='flood')
m.automate('bed', V(26.0), V(29.9), -5, fade=2.0)

# ---- the light in the water: a soft shimmer ----
m.at(es('sparkle/magic', seed=5).lp(5000), V(54.2), db=-14, kind='light')

# ---- the diver steps off the deck: splash ----
m.at(es('splash/plunge', seed=1), V(59.4), db=-2, kind='splash', layer='hit')

# ---- THE HAND GRAB: a hit + bubbles burst ----
m.swell(es('rise/reverse', seed=52).lp(3000), V(66.4), db=-8, kind='suck', layer='hit')
m.at(es('impact/deep', seed=6), V(66.4), db=2, kind='grab', layer='hit')
m.seq(lambda i: es('bubble/rise', seed=i % 6 + 1), list(np.arange(V(66.45), V(67.4), 0.09)), db=-8, kind='burst', layer='hit')

# ---- surfacing; the decompression chamber: door clunk + pressure hiss ----
m.swell(es('rise/air', seed=51).lp(2500), V(76.4) + 1.6, db=-8, kind='surface')
m.at(es('splash/small', seed=2), V(78.0), db=-8, kind='surface')
m.at(es('door/shut', seed=2).lp(2500), V(80.1), db=-3, kind='hatch')
m.at(es('gate/metal', seed=7).pitch(-4).trim(0, 0.6).fade(0.003, 0.2), V(80.12), db=-8, kind='hatch')

# ---- the end: back in the pocket for the loop ----
m.swell(es('rise/air', seed=52), DUR - 0.02, db=-8, kind='loop-rise')

m.duck(sys.argv[1], bed_db=-8, shot_db=-3)
score(m, 5)
m.write(sys.argv[2], music_path=sys.argv[3] if len(sys.argv) > 3 else None)
