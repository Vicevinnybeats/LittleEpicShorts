"""Day 25 (Jose Salvador Alvarenga, 438 days adrift across the Pacific, 2012-14) with REAL sounds: Openverse (CC0) + earshot.
Beds follow the place of each shot (the fishing beach at dawn: small surf, gulls, a far outboard; the open sea: the swell
slapping the hull, wind, gulls far off; noon: almost nothing; rain on the sea; the storm: the rough sea, a gale, rain and
thunder; night: soft water and wind; the memory: a warm hush; the islet: surf on the reef, birds, wind in the trees; the
scientists' room: a quiet room tone). One-shots sit on the picture events of ep25.js (the boat leaving, the motor, the
line, the storm, the motor dying, the fish, the turtle, the bird, the rain, the days, the trees, the jump and the swim,
the islanders, the drawing, the press camera, the map and the path, the loop). Music: the Zelva bed (brain/zelva-music.md):
a low tension ambience from the hook to the twist, an emotional piano from the twist on, one +6 dB swell at ~75-85 %.
usage: python3 pipeline/three/sfx_real_ep25.py <voice.wav (placed)> <out fx wav> [music stem wav]"""
import os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'audio'))
from realsfx import Mix, es, ovx, shots_from, cuts_and_cards  # noqa: E402
import music_plan  # noqa: E402
from music_plan import Q, IN, OUT, score  # noqa: E402

DUR, O = 82.5, 0.3
V = lambda x: x + O
SETS, CARDS = shots_from(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'src', 'ep25.js'), DUR, O)

m = Mix(DUR, seed=25)
# ---- real recordings (Openverse CC0), each with an earshot fallback ----
stormsea = ovx('storm sea waves', id='8f5c94d4-9e81-4277-b1b5-5c218bc440f8', fallback=es('waves/rocks', seed=25))
gullsR = ovx('seagulls', id='6d2d138c-3c0d-4acf-9b6e-2dafead5d988', fallback=es('wings/flap', seed=25)).lp(6000)
under = ovx('underwater', id='00f4549f-7eff-4ff5-9975-516491615a34', fallback=es('bubble/rise', seed=25).lp(800))
# ---- earshot ----
surf = es('waves/sand', seed=25).lp(3000)
slap = es('waves/pebbles', seed=25).lp(2200)
wind = es('wind/open', seed=25)
gale = es('wind/gale', seed=25)
rain = es('rain/water', seed=25).lp(5000)
thunder = es('thunder/roll', seed=25)
room = es('space_hum/ship', seed=25).lp(300)


def beds(st, light):
    if st == 'lab': return [(room, -30)]
    if st == 'coast':
        if light == 'memory': return [(surf, -30), (wind, -34)]
        return [(surf, -18), (gullsR, -26), (wind, -30)]
    if st == 'island': return [(surf, -18), (wind, -26), (gullsR, -30)]
    if light == 'storm': return [(stormsea, -12), (gale, -16), (rain, -16), (thunder, -22)]
    if light == 'rain': return [(rain, -14), (slap, -20), (wind, -26)]
    if light == 'grey': return [(stormsea, -20), (wind, -20), (slap, -24)]
    if light == 'noon': return [(slap, -22), (wind, -32)]
    if light == 'night': return [(slap, -22), (wind, -28)]
    return [(slap, -18), (surf, -24), (wind, -26), (gullsR, -32)]


for s, e, st, light in SETS:
    for clip, db in beds(st, light):
        m.bed(clip, V(max(s, -O)), V(e), db=db, fade=0.05, kind=f'bed:{st}/{light}')

cuts_and_cards(m, sorted([s for s, e, st, l in SETS[1:] if s < 79.5]), CARDS, V, seed=250)

# ---- hook: the boat leaves at dawn, the ocean, 438 days, "And he lived." ----
motor = es('motorboat/run', seed=25).lp(2500)
m.bed(motor, V(-0.3), V(2.3), db=-20, fade=0.2, kind='outboard')
m.at(es('whoosh/heavy', seed=25), V(2.25), db=-14, kind='to-wide')
m.at(es('note/felt_piano', seed=25), V(4.0), db=-20, kind='438-days')
m.swell(es('rise/reverse', seed=251), V(6.75), db=-12, kind='lived-suck', layer='hit')
m.at(es('impact/suck', seed=25), V(6.75), db=-12, kind='lived')
# ---- November 2012, the beach, the fisherman, he heads out ----
m.at(es('sting/soft', seed=25), V(11.27), db=-14, kind='name')
m.seq(lambda i: es('step/powder', seed=i % 5 + 1), list(np.arange(V(13.0), V(15.0), 0.5)), db=-22, kind='steps-in-sand')
m.bed(motor, V(15.14), V(16.92), db=-18, fade=0.3, kind='outboard-away')
m.at(es('whoosh/rope', seed=25).lp(3000), V(17.2), db=-20, kind='line-out')
m.at(es('splash/small', seed=25), V(17.8), db=-20, kind='float-in')
m.at(es('swell/air', seed=25), V(18.9), db=-20, kind='30-hours')
# ---- the storm, the waves, the motor dies, pushed out ----
m.swell(es('riser/dark', seed=25), V(19.2), db=-14, kind='dread')
m.at(es('thunder/crack', seed=25), V(20.6), db=-8, kind='storm', layer='hit')
m.at(es('splash/big', seed=25).lp(2000), V(22.0), db=-12, kind='huge-wave')
m.at(es('splash/big', seed=26).lp(1800), V(22.6), db=-14, kind='wave-2')
m.at(es('power_down/fall', seed=25), V(23.4), db=-12, kind='motor-dies', layer='hit')
m.at(es('pad/air', seed=25), V(24.3), db=-18, kind='silence-of-the-motor')
m.at(es('whoosh/deep', seed=25), V(26.9), db=-15, kind='further')
m.at(es('note/wind_chime', seed=25), V(28.3), db=-22, kind='no-land')
m.at(es('note/wind_chime', seed=26), V(29.3), db=-22, kind='no-ships')
m.at(es('swell/air', seed=26), V(30.2), db=-18, kind='just-water')
# ---- bare hands: fish, turtle, birds, rain, nothing ----
m.at(es('shine/sweep', seed=25), V(31.3), db=-18, kind='survives')
m.at(es('splash/small', seed=26), V(33.7), db=-12, kind='fish-leaps')
m.at(es('splash/small', seed=27).lp(1500), V(35.0), db=-13, kind='turtle-splash')
m.at(es('wings/flap', seed=25), V(37.0), db=-14, kind='bird-lands')
m.at(es('cloth/rustle', seed=25), V(38.6), db=-18, kind='hands-close')
m.at(es('drip/drop', seed=25), V(40.0), db=-17, kind='rain-in-bucket')
m.at(es('pad/air', seed=26), V(41.9), db=-18, kind='nothing')
m.at(es('breath/pant', seed=25), V(42.7), db=-22, kind='dry')
# ---- he talks to himself, his family, he keeps going, the days ----
m.at(es('pad/warm', seed=25), V(45.3), db=-16, kind='memory')
m.at(es('chirp/robin', seed=25), V(45.6), db=-28, kind='home-birds')
m.at(es('shine/sweep', seed=26), V(47.0), db=-18, kind='keeps-going')
m.seq(lambda i: es('note/felt_piano', seed=i + 25), [V(48.1), V(49.35), V(50.3)], db=-21, jitter_st=0, kind='days')
# ---- one morning: trees, the island, the jump, the swim, the islanders, the drawing ----
m.at(es('sting/reveal', seed=25), V(53.1), db=-12, kind='trees', layer='hit')
m.at(es('chirp/robin', seed=26), V(53.9), db=-26, kind='island-birds')
m.at(es('whoosh/deep', seed=26), V(55.3), db=-14, kind='jump')
m.at(es('splash/plunge', seed=25), V(56.2), db=-9, kind='into-the-water', layer='hit')
m.seq(lambda i: es('splash/small', seed=i % 4 + 1), list(np.arange(V(56.5), V(57.8), 0.5)), db=-17, kind='swims')
m.seq(lambda i: es('step/powder', seed=i % 5 + 2), list(np.arange(V(57.9), V(59.3), 0.45)), db=-21, kind='islanders-walk')
m.at(es('gasp/breath', seed=25), V(58.0), db=-18, kind='found')
m.seq(lambda i: es('pencil/write', seed=i + 25).lp(2500), [V(60.9), V(61.5), V(62.1)], db=-18, kind='stick-in-sand')
m.at(es('whoosh/heavy', seed=26), V(62.8), db=-14, kind='up-and-away')
m.at(es('paper/page', seed=25), V(64.7), db=-22, kind='map')
m.seq(lambda i: es('camera/shutter', seed=i + 25), [V(67.6), V(68.3), V(68.95)], db=-17, kind='press-cameras')
# ---- the twist: the scientists, the drift path, right there ----
m.swell(es('rise/reverse', seed=253), V(69.5), db=-11, kind='twist-suck', layer='hit')
m.at(es('impact/deep', seed=25), V(69.55), db=-8, kind='twist', layer='hit')
m.at(es('whoosh_big/reverse', seed=25), V(69.65), db=-15, kind='to-lab')
m.at(es('pencil/write', seed=28), V(74.2), db=-20, kind='path-draws')
m.at(es('note/kalimba', seed=25), V(76.25), db=-18, kind='right-there')
m.at(es('sting/reveal', seed=26), V(76.3), db=-14, kind='right-there-hit', layer='hit')
# ---- would you have made it? the loop back to the beach ----
m.at(es('whoosh/heavy', seed=27), V(79.8), db=-12, kind='back-to-beach')
m.bed(motor, V(79.9), DUR, db=-20, fade=0.3, kind='loop-outboard')
m.swell(es('rise/air', seed=254), DUR - 0.02, db=-9, kind='loop-rise')

m.duck(sys.argv[1], bed_db=-8, shot_db=-3)


def _p(key, a, b, start, kw):
    q, oid = Q[key]
    return (q, oid, a, b, start, kw)


# 'tension' from 52 s (Day 5: 52-120) and 'piano' from 10 s (Day 5: 10-40) lie inside ranges already used and checked
music_plan.PLAN.setdefault(25, {'pieces': [_p('tension', 0, 67.0, 52, IN), _p('piano', 64.0, DUR, 10, OUT)],
                                'swell': (65.0, 71.0, 6)})
score(m, 25)
m.write(sys.argv[2], music_path=sys.argv[3] if len(sys.argv) > 3 else None)
