"""Day 12 (the 33 miners of the San Jose mine, Chile 2010) with REAL sounds: Openverse (CC0) + earshot.
Beds follow the place of each shot (the tunnel, the collapse dust, the shelter, the cutaway, the desert camp by day
and the floodlit shaft at night); one-shots sit on the picture events of ep12.js (the collapse at 16.7, the men
running, the cabinet, the ration: spoon, sip, biscuit, the rescue rigs, the drills heard through the rock, the
breakthrough at 58.6, the hammers on the bit, the tape, the rod coming up, the note, the cheer, the supply tube,
the capsule and the winch, the twist, the boss coming out). Music: the Zelva bed (brain/zelva-music.md): the dark
drone under the danger, the uplifting score from the note on, one +6 dB swell at ~75-82 % of the runtime.
usage: python3 pipeline/three/sfx_real_ep12.py <voice.wav (placed)> <out fx wav> [music stem wav]"""
import os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'audio'))
from realsfx import Mix, es, ovx, shots_from, cuts_and_cards  # noqa: E402
import music_plan  # noqa: E402
from music_plan import score, Q, IN, OUT  # noqa: E402

DUR, O = 88.8, 0.3
V = lambda x: x + O
SETS, CARDS = shots_from(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'src', 'ep12.js'), DUR, O)
COL_T, DRILL_T = 16.7, 58.6
FS = {'source': 'freesound'}

m = Mix(DUR, seed=12)
# ---- real recordings (Openverse CC0), each with an earshot fallback ----
collapse = ovx('mine tunnel', id='dd51b475-74b5-4cfd-a80e-107ef50ad7dd', fallback=es('rumble/quake', seed=12), **FS)  # "Mine tunnel collapsing"
collapse = collapse.trim(3.5, 15.5).fade(0.05, 2.0) if collapse.dur > 16 else collapse
quarry = ovx('mine tunnel', id='a2173e6b-157f-4903-a5cc-a5406e62186f', fallback=es('wind/window', seed=12).lp(400), **FS).lp(2500)  # quarry tunnel air
cavern = ovx('cave ambience', id='d48b31a8-2a38-4190-87a8-a5819716e319', fallback=es('drone/dark', seed=12), **FS).lp(1200)  # cavern tone
drips = ovx('cave ambience', id='4499a09b-0787-4869-8b0a-c5cbed5a12e3', fallback=es('drip/plink', seed=12), **FS)  # dripping water
rig = ovx('drilling rig', id='b0ec5ca9-a6d3-4759-8388-0b11e18a1848', fallback=es('jackhammer/burst', seed=12), **FS)  # drill rig whine
crowd = ovx('crowd murmur', id='9783c4b5-b89a-4cc8-ab1f-b8dc4f6259d3', fallback=es('cafe/busy', seed=12).lp(2500)).lp(3000)
# ---- earshot ----
room = es('room_tone/quiet', seed=12)
quake = es('rumble/quake', seed=12)
wind = es('wind/open', seed=12)
deep = es('wind/open', seed=13).lp(250)
heart = es('heart/beat', seed=12)
cheer = es('crowd/cheer', seed=12)
clap = es('applause/audience', seed=12)


def beds(s, st, light):
    if st == 'tunnel':
        if light == 'dust': return [(quake, -12), (quarry, -14), (drips, -22)]
        if light == 'dark': return [(cavern, -18), (drips, -16)]
        return [(quarry, -12), (cavern, -20), (drips, -20)]
    if st == 'shelter':
        if light == 'dark': return [(cavern, -16), (drips, -17), (room, -16)]
        return [(cavern, -17), (room, -12), (drips, -22)]
    if st == 'section': return [(deep, -12), (cavern, -24)]
    if st == 'desert':
        if light == 'night': return [(wind, -15), (crowd, -20)]
        return [(wind, -11), (rig, -24)]
    return [(room, -10)]


for s, e, st, light in SETS:
    for clip, db in beds(s, st, light):
        m.bed(clip, V(max(s, -O)), V(e), db=db, fade=0.05, kind=f'bed:{st}/{light}')

cuts_and_cards(m, [s for s, e, st, l in SETS[1:] if s < 87], CARDS, V, seed=120)

# ---- hook: the shelter, a low rumble through the rock; "alive" lands on a soft chord ----
m.at(es('impact/deep', seed=12).lp(900), V(-0.2), db=-12, kind='hook-thud')
m.at(es('sting/soft', seed=12), V(6.94), db=-12, kind='alive')
m.at(es('chain/rattle', seed=12), V(4.4), db=-16, kind='hook-winch')
# ---- walking in the tunnel (7.9), hand on the rock (9.6) ----
m.seq(lambda i: es('step/gravel', seed=i % 6 + 1), list(np.arange(V(8.3), V(9.3), 0.32)), db=-15, kind='steps')
m.at(es('break/rock', seed=12).lp(1800), V(9.8), db=-20, kind='rock-touch')
# ---- the mountain gives way ----
m.swell(es('rise/reverse', seed=121), V(COL_T), db=-10, kind='suck', layer='hit')
m.at(es('impact/blast', seed=12), V(COL_T), db=-4, kind='collapse-hit', layer='hit')
m.at(collapse, V(COL_T - 0.1), db=-7, kind='collapse')
m.seq(lambda i: es('break/rock', seed=i + 3), [V(17.2), V(17.9), V(18.5), V(19.2)], db=-11, kind='rocks')
m.at(es('explosion/far', seed=12).lp(600), V(18.4), db=-12, kind='rumble-tail')
# ---- the men run to the shelter ----
m.seq(lambda i: es('step/gravel', seed=i % 6 + 7), list(np.arange(V(21.85), V(23.2), 0.17)), db=-13, kind='run')
# ---- the cabinet, the can ----
m.at(es('gate/metal', seed=12).lp(2500), V(26.95), db=-18, kind='cabinet')
m.at(es('tick/metal', seed=12), V(28.6), db=-14, kind='can')
# ---- Urzua stands; the rule; the ration: spoon, sip, biscuit ----
m.at(es('cloth/rustle', seed=12), V(31.6), db=-16, kind='stand-up')
m.seq(lambda i: es('cutlery/plate', seed=i + 1), [V(36.55), V(37.4), V(38.1)], db=-15, kind='spoons')
m.at(es('drink/pour', seed=12).trim(0, 0.8).fade(0.02, 0.3), V(38.5), db=-18, kind='sip')
m.at(es('paper/card', seed=12).lp(3000), V(39.55), db=-12, kind='biscuit-snap')
m.bed(heart, V(40.2), V(42.0), db=-18, fade=0.5, kind='heart')
# ---- on the surface the rigs start; hole after hole; heard below through the rock ----
m.bed(rig, V(42.04), V(44.74), db=-15, fade=0.4, kind='rig')
m.at(es('car_engine/start', seed=12).lp(1500), V(42.2), db=-18, kind='rig-start')
m.seq(lambda i: es('impact/punch', seed=i + 1).lp(500), [V(44.85), V(45.25), V(45.65)], db=-16, kind='holes')
m.bed(rig.lp(260), V(47.36), V(52.6), db=-17, fade=1.6, kind='drill-through-rock')
m.bed(quake, V(49.6), V(51.4), db=-19, fade=0.8, kind='closer')
# ---- day ten, day fifteen, nothing: only drips and a heartbeat ----
m.bed(heart, V(52.7), V(56.2), db=-17, fade=0.6, kind='wait-heart')
m.seq(lambda i: es('drip/plink', seed=i + 1), [V(55.4), V(55.95)], db=-15, kind='drips')
# ---- day seventeen: the rumble grows, the bit breaks through ----
m.bed(quake, V(56.3), V(58.6), db=-13, fade=0.6, kind='rumble')
m.bed(rig.lp(700), V(56.6), V(59.6), db=-15, fade=0.5, kind='drill-near')
m.swell(es('riser/build', seed=12), V(DRILL_T), db=-12, kind='riser', layer='hit')
m.at(es('impact/metal', seed=12), V(DRILL_T), db=-4, kind='breakthrough', layer='hit')
m.at(es('break/rock', seed=21), V(DRILL_T + 0.05), db=-8, kind='chips')
m.at(es('gasp/breath', seed=12), V(58.9), db=-16, kind='gasp')
m.seq(lambda i: es('step/gravel', seed=i % 6 + 13), list(np.arange(V(59.9), V(60.8), 0.22)), db=-15, kind='rush')
# ---- hammers on the bit (the swing hits in ep12.js: 60.92 + (n + 0.25) / 3.2) ----
m.seq(lambda i: es('anvil/strike', seed=i % 3 + 1).hp(300), [V(60.92 + (n + 0.25) / 3.2) for n in range(6)], db=-9, jitter_st=0.6, kind='hammers')
# ---- the tape, the rod going up, the note ----
m.at(es('tape/peel', seed=12), V(63.3), db=-12, kind='tape')
m.at(es('chain/rattle', seed=13), V(64.8), db=-14, kind='rod-up')
m.bed(rig.lp(1800), V(64.74), V(66.0), db=-19, fade=0.3, kind='rig-up')
m.at(es('paper/page', seed=12), V(66.2), db=-12, kind='note-open')
m.at(es('sting/soft', seed=13), V(67.0), db=-11, kind='we-are-well')
# ---- the thirty-three: the camp cheers ----
m.bed(cheer, V(68.42), V(69.95), db=-11, fade=0.3, kind='cheer')
m.bed(clap, V(68.6), V(69.95), db=-16, fade=0.3, kind='applause')
# ---- food and water go down the tube; the long rescue shaft ----
m.at(es('whoosh/pipe', seed=12).lp(2500), V(70.1), db=-14, kind='tube')
m.at(es('metal/drop', seed=12).lp(2000), V(71.3), db=-17, kind='tube-land')
m.at(es('riser/air', seed=12).lp(1200), V(73.9), db=-16, kind='shaft')
# ---- October: the capsule, the winch, one by one ----
m.bed(es('chain/rattle', seed=14), V(74.3), V(76.0), db=-17, fade=0.3, kind='cable')
m.at(es('gate/metal', seed=13), V(75.2), db=-16, kind='capsule-door')
m.bed(quake, V(76.2), V(77.2), db=-20, fade=0.4, kind='capsule-rising')
m.bed(cheer, V(77.3), V(78.74), db=-13, fade=0.3, kind='one-by-one')
# ---- the twist: the last man ----
m.swell(es('rise/reverse', seed=122), V(78.74), db=-10, kind='suck', layer='hit')
m.at(es('impact/deep', seed=13), V(78.74), db=-4, kind='twist', layer='hit')
m.at(es('gate/metal', seed=14).lp(3000), V(79.75), db=-16, kind='capsule-shut')
m.bed(cheer, V(80.6), V(82.9), db=-10, fade=0.4, kind='boss-out')
m.bed(clap, V(80.8), V(82.9), db=-15, fade=0.4, kind='boss-applause')
# ---- the end: back in the shelter, the rise into the loop ----
m.swell(es('rise/air', seed=123), DUR - 0.02, db=-9, kind='loop-rise')

m.duck(sys.argv[1], bed_db=-8, shot_db=-3)


def _p(key, a, b, start, kw):
    q, oid = Q[key]
    return (q, oid, a, b, start, kw)


# thriller 300-364 s and uplift 45-85 s lie inside ranges already used and checked (Days 2 and 4)
music_plan.PLAN.setdefault(12, {'pieces': [_p('thriller', 0, 64.0, 300, IN), _p('uplift', 61.5, DUR, 45, OUT)],
                                'swell': (66.5, 73.0, 6)})
score(m, 12)
m.write(sys.argv[2], music_path=sys.argv[3] if len(sys.argv) > 3 else None)
