"""Day 24 (Michael Holmes: both parachutes failed over Lake Taupo, a blackberry bush broke his fall) with REAL sounds:
Openverse (CC0) + earshot. Beds follow the place of each shot (the drop zone: birds, a propeller ticking over; the plane:
the engine, the open door; freefall: the roar of the wind; under the tangled canopy: the flapping cloth and a softer wind;
the lakeside bay: birds, cicadas, small waves; the hospital: a quiet room, the monitor).
One-shots sit on the picture events of ep24.js (the chest strap, the helmet camera, the exit, the pull, the bad opening,
the spin, the cutaway tug, the reserve, the "bye", the crash into the bush, the leaves, the bed, the grin, the new jump).
Music: the Zelva bed (brain/zelva-music.md): tension through the fall, uplift from the hospital on, one +6 dB swell at
~78-86 % of the runtime. No impact gore sound: the hit is a thump and a crash of branches.
usage: python3 pipeline/three/sfx_real_ep24.py <voice.wav (placed)> <out fx wav> [music stem wav]"""
import os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'audio'))
from realsfx import Mix, es, ovx, shots_from, cuts_and_cards  # noqa: E402
import music_plan  # noqa: E402
from music_plan import score, Q, IN, OUT  # noqa: E402

DUR, O = 75.6, 0.3
V = lambda x: x + O
SETS, CARDS = shots_from(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'src', 'ep24.js'), DUR, O)
SETS.sort()

m = Mix(DUR, seed=24)
# ---- real recordings (Openverse CC0), each with an earshot fallback ----
prop = ovx('propeller airplane', id='f6a39df1-3de9-4510-9bda-fe5f425ef6b8', fallback=es('helicopter/rotor', seed=24).lp(900)).lp(5000)
cicadas = ovx('cicadas', id='635ca943-32b1-4067-844d-06690d2d24f5', fallback=es('forest/morning', seed=25)).lp(7000)
# ---- earshot ----
wind = es('wind/open', seed=24)
windHi = es('wind/open', seed=25).hp(250)
flap = es('cloth/flag', seed=24).lp(3000)
birds = es('forest/morning', seed=24).lp(6000)
waves = es('waves/pebbles', seed=24).lp(3000)
room = es('room_tone/quiet', seed=24)
hum = es('fridge/hum', seed=24).lp(400)


def beds(s, st, light):
    if st == 'sky':
        if (11.6 <= s < 17.0) or (68.0 <= s < 69.9): return [(prop, -11), (wind, -16)]   # the plane, the door
        if s >= 69.9 or s < -0.5: return [(wind, -17), (birds, -36)]                    # under the good canopy
        if 17.0 <= s < 26.8: return [(wind, -9), (windHi, -16)]                          # freefall: the roar
        return [(wind, -12), (flap, -17)]                                                # under the tangled canopies
    if st == 'bay': return [(birds, -18), (cicadas, -24), (waves, -24), (wind, -30)]
    if st == 'dz': return [(birds, -19), (prop, -27), (wind, -28)]
    if st == 'hosp': return [(room, -14), (hum, -27), (birds, -34)]
    return [(room, -14)]


for s, e, st, light in SETS:
    for clip, db in beds(s, st, light):
        m.bed(clip, V(max(s, -O)), V(e), db=db, fade=0.05, kind=f'bed:{st}/{light}')
# the hook spins under the tangled canopies (its bed is the canopy flap, not the calm one)
m.bed(flap, V(-0.3), V(2.3), db=-15, fade=0.05, kind='hook-flap')

cuts_and_cards(m, [s for s, e, st, l in SETS[1:] if s < 72], CARDS, V, seed=240)

# ---- hook ----
m.at(es('impact/deep', seed=24).lp(700), V(-0.2), db=-13, kind='hook-thud')
m.at(es('whoosh/spin', seed=24), V(0.6), db=-15, kind='spin')
m.at(es('twigs/snap', seed=24), V(2.4), db=-14, kind='twigs')
m.at(es('rain/leaves', seed=24).trim(0, 1.2).lp(5000), V(2.5), db=-20, kind='leaves')
# ---- the drop zone: the chest strap, the camera ----
m.at(es('belt/buckle', seed=24), V(4.9), db=-14, kind='strap')
m.at(es('click/snap', seed=24), V(6.9), db=-15, kind='helmet-cam-click')
m.at(es('notify/single', seed=24).lp(5000), V(7.1), db=-24, kind='cam-beep')
m.seq(lambda i: es('step/leaves', seed=i % 6 + 1).lp(3500), list(np.arange(V(8.8), V(11.4), 0.42)), db=-22, kind='walk')
# ---- the plane over the lake; the exit ----
m.at(es('pass/air', seed=24), V(11.7), db=-16, kind='plane-pass')
m.at(es('whoosh/heavy', seed=24).lp(3000), V(15.9), db=-12, kind='exit')
m.at(es('whoosh/long', seed=24), V(16.3), db=-16, kind='exit-wind')
m.at(es('sting/soft', seed=24), V(19.8), db=-17, kind='free-fall')
m.at(es('shine/sweep', seed=24), V(21.0), db=-19, kind='water-shine')
# ---- the pull; it opens wrong; the lines; the spin ----
m.at(es('velcro/rip', seed=24), V(25.0), db=-13, kind='pull')
m.at(es('cloth/tear', seed=24).lp(4000), V(26.9), db=-12, kind='bad-opening')
m.at(es('whoosh_big/swell', seed=24).lp(2500), V(26.85), db=-15, kind='snap-open')
m.at(es('swing/creak', seed=24).lp(3000), V(28.5), db=-19, kind='lines')
m.swell(es('riser/tension', seed=241), V(29.8), db=-13, kind='spin-rise')
m.seq(lambda i: es('whoosh/spin', seed=i + 3), list(np.arange(V(29.9), V(31.6), 0.45)), db=-17, kind='spin-whooshes')
# ---- the cutaway won't let go; the reserve ----
m.seq(lambda i: es('ratchet/wrench', seed=i + 1).lp(3000), [V(31.9), V(32.4), V(32.9)], db=-17, kind='tug')
m.at(es('breath/pant', seed=24).lp(4000), V(33.3), db=-20, kind='strain')
m.at(es('velcro/rip', seed=25), V(35.1), db=-13, kind='reserve-pull')
m.at(es('cloth/flag', seed=25).lp(3000), V(36.3), db=-13, kind='reserve-out')
m.at(es('whoosh/heavy', seed=25).lp(2000), V(36.4), db=-15, kind='reserve-tangle')
# ---- spinning toward the ground; fast ----
m.swell(es('rise/tension', seed=242), V(38.0), db=-12, kind='toward-ground')
m.at(es('whoosh/heavy', seed=26).lp(2500), V(40.1), db=-11, kind='fast')
# ---- the helmet camera; the hand; the wave; "bye" ----
m.at(es('tick/switch', seed=24), V(41.2), db=-18, kind='cam-red-light')
m.at(es('heart/beat', seed=24), V(41.5), db=-18, kind='heart')
m.at(es('heart/beat', seed=25), V(42.4), db=-19, kind='heart-2')
m.at(es('cloth/rustle', seed=24).lp(3000), V(44.3), db=-18, kind='hand-up')
m.at(es('note/felt_piano', seed=24), V(46.2), db=-17, kind='wave')
m.at(es('pad/air', seed=24), V(48.0), db=-15, kind='bye-hush')
# ---- the bay; the walkers look up; the crash into the bush ----
m.at(es('whoosh/airy', seed=24), V(49.5), db=-17, kind='to-bay')
m.at(es('gasp/breath', seed=24).lp(5000), V(52.0), db=-21, kind='walker-gasp')
m.swell(es('riser/rush', seed=243), V(54.5), db=-11, kind='drop-rise', layer='hit')
m.at(es('impact/deep', seed=25).lp(900), V(54.58), db=-8, kind='crash-thump', layer='hit')
m.at(es('break/crate', seed=24).lp(3500), V(54.6), db=-12, kind='branches')
m.at(es('twigs/snap', seed=25), V(54.65), db=-11, kind='twigs-snap')
m.at(es('rain/leaves', seed=25).trim(0, 1.8).lp(5000), V(54.7), db=-15, kind='leaves-fall')
m.seq(lambda i: es('twigs/snap', seed=i + 6).lp(4000), [V(55.9), V(56.8), V(57.6)], db=-21, kind='canes-settle')
# ---- hospital; alive; the video; the twist ----
m.at(es('whoosh/soft', seed=24), V(58.9), db=-17, kind='to-hosp')
m.at(es('paper/page', seed=24), V(59.6), db=-20, kind='chart')
m.at(es('sigh/person', seed=24).lp(4000), V(61.9), db=-19, kind='alive-breath')
m.at(es('sting/soft', seed=25), V(62.0), db=-15, kind='alive')
m.at(es('click/soft', seed=24), V(63.1), db=-17, kind='play-clip')
m.at(es('whoosh/sweep', seed=24), V(64.3), db=-19, kind='around-the-world')
m.swell(es('rise/reverse', seed=244), V(65.25), db=-12, kind='twist-suck', layer='hit')
m.at(es('impact/deep', seed=26), V(65.27), db=-8, kind='twist', layer='hit')
# ---- back to the drop zone; the jump; under a good canopy ----
m.seq(lambda i: es('step/leaves', seed=i % 6 + 2).lp(3500), list(np.arange(V(66.4), V(67.9), 0.42)), db=-22, kind='walk-back')
m.at(es('whoosh/heavy', seed=27).lp(3000), V(68.7), db=-12, kind='jump-again')
m.at(es('whoosh_big/swell', seed=25).lp(2500), V(69.9), db=-15, kind='canopy-open')
m.at(es('laugh/person', seed=24).lp(5000), V(70.3), db=-21, kind='laugh')
m.swell(es('rise/air', seed=245), DUR - 0.02, db=-9, kind='loop-rise')

m.duck(sys.argv[1], bed_db=-8, shot_db=-3)


def _p(key, a, b, start, kw):
    q, oid = Q[key]
    return (q, oid, a, b, start, kw)


# tension 70-140 s and uplift 45-110 s were used and checked on Day 20; same ranges here
music_plan.PLAN.setdefault(24, {'pieces': [_p('tension', 0, 61.0, 70, IN), _p('uplift', 58.5, DUR, 45, OUT)],
                                'swell': (59.0, 65.0, 6)})
score(m, 24)
m.write(sys.argv[2], music_path=sys.argv[3] if len(sys.argv) > 3 else None)
