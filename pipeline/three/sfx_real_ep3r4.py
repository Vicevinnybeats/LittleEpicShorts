"""Day 3 v4 sound (ep3r4): hook pauses ramped (edl3.json) + EMOTIONAL music bed, louder (owner 17 Dec:
"use emotional tracks in the background not too loud"): spirit -> uplift, bed -28 LUFS (13 dB under the voice). Was: sfx_real_ep3.py with every event time mapped through episodes/luck-03-full/edl3.json
(cut line dropped, beds for the three insert shots added). Day 3 (Violet Jessop: Olympic 1911, Titanic 1912, Britannic 1916) with REAL sounds: Openverse (CC0/PD) + earshot.
Same event timing as sfx_ep3.py (sets, cuts, cards, story moments), replacing its code-made sounds.
usage: python3 pipeline/three/sfx_real_ep3.py <voice.wav (placed)> <out fx wav> [music stem wav]"""
import os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'audio'))
from realsfx import Mix, es, ovx, shots_from, cuts_and_cards, SILENT  # noqa: E402
from music_plan import score  # noqa: E402
import music_plan  # noqa: E402
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import edl as EDLm  # noqa: E402
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
E = EDLm.load(os.path.join(ROOT, 'episodes/luck-03-full/edl3.json'))

O = 0.3
DUR = E['new_dur']
V = lambda x: EDLm.o2n(E, x + O)
Ve = lambda x: EDLm.o2n(E, x + O, 'end')
CUT = [(e['a'], e['b']) for e in E['edits'] if e['type'] == 'cut']
INS = [e for e in E['edits'] if e['type'] == 'ins']
ISET = {'A': 'day', 'B': 'dawn', 'D': 'aegean'}
incut = lambda x: any(a <= x + O < b for a, b in CUT)
HAWKE, BERG, MINE, KNOCK = 20.85, 35.3, 58.0, 67.3
SH, CARDS = shots_from(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'src', 'ep3.js'), 84.6, O)
SH = [r for r in SH if not incut(r[0])]  # the cut line's shot is gone
CARDS = [c for c in CARDS if not incut(c)]
SETS = [(a, b, (l if s == 'sea' else s)) for a, b, s, l in SH]

m = Mix(DUR, seed=3)
room = es('room_tone/quiet', seed=3)
sea = es('waves/rocks', seed=1).lp(2500)
gulls = ovx('seagulls harbour', fallback=SILENT)
creak = ovx('ship creaking', fallback=es('floor/creak', seed=1).tail(2.0))
crowd = ovx('crowd murmur', fallback=es('cafe/busy', seed=1).lp(2500))
engine = es('space_hum/ship', seed=2).lp(400)
beds = {
    'day': [(sea, -5), (es('wind/open', seed=5), -14), (gulls, -12)],
    'aegean': [(sea, -5), (es('wind/open', seed=6), -14), (gulls, -15)],
    'quay': [(crowd, -6), (gulls, -12), (sea, -14)], 'dock': [(crowd, -6), (gulls, -12), (room, -10)],
    'night': [(sea.lp(1400), -6), (es('wind/open', seed=7), -14)],
    'nightBoat': [(sea.lp(1400), -6), (creak, -10), (es('wind/open', seed=8), -15)],
    'dawn': [(sea, -7), (gulls, -15)],
    'deck': [(es('wind/gale', seed=5), -8), (sea, -12), (creak, -12)],
    'corr': [(room, -4), (engine, -6), (creak, -14)], 'inside': [(room, -4), (engine, -6)],
    'ward': [(room, -4), (engine, -10)],
    'pampas': [(es('wind/open', seed=9), -6), (es('forest/morning', seed=2), -16)],
    'desk': [(room, -5)], 'under': [(es('underwater/deep', seed=1), -3)],
}
for s, e, name in SETS:
    for clip, db in beds.get(name, [(room, -5)]):
        m.bed(clip, V(s), Ve(e), db=db, fade=0.06, kind='bed:' + name)
for e in INS:  # the re-hook shots get their own set's bed
    a = EDLm.o2n(E, e['at'], 'end')
    for clip, db in beds[ISET[e['shot']]]:
        m.bed(clip, a, a + e['d'], db=db, fade=0.06, kind='bed:' + ISET[e['shot']])

cuts_and_cards(m, [s for s, e, n in SETS[1:]], CARDS, V, seed=30)
for j, e in enumerate(INS):  # cut into each re-hook shot
    m.at(es(['whoosh/airy', 'swoosh/out', 'pass/air'][j % 3], seed=j + 61), EDLm.o2n(E, e['at'], 'end') - 0.03, db=-15, align='peak', kind='cut')

# ---- footsteps on decks and corridors (wood), the quay (stone); tray clinks ----
for a, b, db, mat in [(10.4, 14.0, -12, 'step/wood'), (28.9, 32.0, -12, 'step/stone'), (36.5, 38.4, -13, 'step/wood'), (45.5, 49.2, -11, 'step/wood'),
                      (50.9, 53.7, -12, 'step/wood'), (53.9, 55.4, -13, 'step/wood'), (74.5, 76.2, -12, 'step/wood')]:
    m.seq(lambda i, mat=mat: es(mat, seed=i % 8 + 1), list(np.arange(V(a), V(b), 0.48)), db=db, kind='step')
m.seq(lambda i: es('glass/clink', seed=i + 1), [V(11.2), V(12.6)], db=-12, kind='tray')

# ---- ship horns (deep, far) ----
for i, (s, db) in enumerate([(14.3, -6), (32.3, -7), (43.8, -10)]):
    m.at(es('ship_horn/blast', seed=i + 1).lp(1500), V(s), db=db, kind='horn')

# ---- collision with HMS Hawke: crunch, metal groan, splash ----
m.swell(es('rise/reverse', seed=31), V(HAWKE), db=-6, kind='suck', layer='hit')
m.at(es('impact/metal', seed=1), V(HAWKE), db=4, kind='crash', layer='hit')
m.at(es('gate/metal', seed=2).pitch(-7), V(HAWKE) + 0.2, db=-4, kind='groan', layer='hit')
m.at(es('splash/big', seed=1), V(HAWKE) + 0.05, db=-6, kind='splash', layer='hit')

# ---- iceberg scrape: long grinding + ice chunks ----
m.at(ovx('metal creak groan', fallback=es('gate/metal', seed=3).pitch(-5)), V(BERG), db=-2, kind='scrape', layer='hit')
m.seq(lambda i: es('ice/cubes', seed=i + 1).pitch(-9), [V(BERG) + 0.3 + k * 0.22 for k in range(6)], db=-8, kind='ice')

# ---- the woman runs off with the baby: quick steps ----
m.seq(lambda i: es('step/wood', seed=i % 8 + 11), list(np.arange(V(46.3), V(49.0), 0.22)), db=-11, kind='run')

# ---- the mine: rise -> blast + water column; the ship groans ----
m.swell(es('rise/reverse', seed=32), V(MINE), db=-4, kind='suck', layer='hit')
m.at(es('impact/blast', seed=4), V(MINE), db=6, kind='mine', layer='hit')
m.at(es('explosion/big', seed=4), V(MINE) + 0.05, db=1, kind='mine', layer='hit')
m.at(es('splash/big', seed=2), V(MINE) + 0.3, db=-4, kind='water-column', layer='hit')
m.at(ovx('metal creak groan', pick=1, fallback=es('gate/metal', seed=4).pitch(-9)), V(59.2), db=-4, kind='groan')

# ---- sinking: the propeller churns (blades swishing) ----
ID = [e for e in INS if e['shot'] == 'D'][0]; dA = EDLm.o2n(E, ID['at'], 'end')
for a, b in [(dA, dA + ID['d']), (V(61.4), Ve(65.75)), (V(79.7), Ve(80.85))]:
    m.bed(es('stream/river', seed=1).lp(900), a, b, db=-4, fade=0.3, kind='churn')
    m.seq(lambda i: es('whoosh/heavy', seed=i % 5 + 1).lp(1200), list(np.arange(a, b, 0.45)), db=-9, align='peak', kind='blades')

# ---- jump + splash, under water: bubbles, the keel knock, back up ----
m.at(es('splash/big', seed=3), V(65.2), db=-3, kind='splash', layer='hit')
m.seq(lambda i: es('bubble/rise', seed=i % 6 + 1), list(np.arange(V(65.8), V(68.6), 0.45)), db=-10, kind='bubbles')
m.at(es('land/heavy', seed=2).lp(700), V(KNOCK), db=2, kind='keel', layer='hit')
m.at(es('splash/small', seed=1), V(68.6), db=-6, kind='surface')

# ---- desk page flips; end: the night sea rises into the loop ----
m.seq(lambda i: es('paper/page', seed=i + 31), [V(4.3), V(49.4), V(72.0)], db=-8, align='peak', kind='page')
m.swell(es('rise/air', seed=31), DUR - 0.02, db=-8, kind='loop-rise')

m.duck(sys.argv[1], bed_db=-8, shot_db=-3)
P = dict(music_plan.PLAN[3])
EMO_IN = dict(music_plan.IN, db=8.0); EMO_OUT = dict(music_plan.OUT, db=8.0)  # v5: owner 18 Dec "music can be a bit louder"
P['pieces'] = [music_plan._p('spirit', 0, 72.5, 0, EMO_IN), music_plan._p('uplift', 69.5, 84.6, 45, EMO_OUT)]
music_plan.PLAN['3r2'] = {k: v for k, v in P.items() if k not in ('pieces', 'swell')}
music_plan.PLAN['3r2']['pieces'] = [(q, oid, EDLm.o2n(E, a), DUR if b >= 84.6 - 1e-6 else EDLm.o2n(E, b, 'end'), st, kw) for q, oid, a, b, st, kw in P['pieces']]
if 'swell' in P: music_plan.PLAN['3r2']['swell'] = (EDLm.o2n(E, P['swell'][0]), EDLm.o2n(E, P['swell'][1], 'end'), P['swell'][2])
score(m, '3r2')
m.write(sys.argv[2], music_path=sys.argv[3] if len(sys.argv) > 3 else None)
