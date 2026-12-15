"""Day 14 (Michael Packard, the lobster diver caught in a humpback whale's mouth, Cape Cod, June 2021) with REAL sounds:
Openverse (CC0) + earshot. Beds follow the place of each shot (under water: the rush of the sea and the scuba bubbles;
inside the mouth: a low, closed rumble and his breathing; the bay and the harbour: waves, gulls, the outboard; the
hospital ward; the Costa Rica jungle); one-shots sit on the picture events of ep14.js (the jaws shutting, the spit and
the spray, the plunge, the lobster, the bump, "black", the squeeze, the lunge, the breaths, the daylight, the head shake,
the pull up the ladder, the boat racing, the twist, the plane in the trees). Music: the Zelva bed (brain/zelva-music.md):
a dark low drone from the hook to the surface, an emotional orchestral piece from the rescue on, one +6 dB swell at
~70-80 % of the runtime.
usage: python3 pipeline/three/sfx_real_ep14.py <voice.wav (placed)> <out fx wav> [music stem wav]"""
import os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'audio'))
from realsfx import Mix, es, ovx, shots_from, cuts_and_cards  # noqa: E402
import music_plan  # noqa: E402
from music_plan import score, Q, IN, OUT  # noqa: E402

DUR, O = 78.8, 0.3
V = lambda x: x + O
SETS, CARDS = shots_from(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'src', 'ep14.js'), DUR, O)

m = Mix(DUR, seed=14)
# ---- real recordings (Openverse CC0), each with an earshot fallback ----
scuba = ovx('diver breathing', id='d06c7134-d659-4543-b0a9-7dec7e00d197', fallback=es('underwater/deep', seed=14))  # scuba divers under water
under = ovx('underwater bubbles', id='00f4549f-7eff-4ff5-9975-516491615a34', fallback=es('underwater/deep', seed=14))
gulls = ovx('seagulls harbour', id='6d2d138c-3c0d-4acf-9b6e-2dafead5d988', fallback=es('wind/open', seed=14)).lp(6000)  # gulls at the port
creak = es('swing/creak', seed=14).lp(1500)  # moored boats creaking at the pier
sea = ovx('storm sea waves', id='8f5c94d4-9e81-4277-b1b5-5c218bc440f8', fallback=es('waves/rocks', seed=14)).lp(1800)  # soft, far
cicadas = ovx('cicadas', id='635ca943-32b1-4067-844d-06690d2d24f5', fallback=es('night/crickets', seed=14)).lp(5000)
beeps = ovx('warning alarm beep', id='a8d6c208-769b-4c2b-aab3-6f72aa63678a', fallback=es('countdown/beep', seed=14)).lp(4000)
# ---- earshot ----
deep = es('underwater/deep', seed=14)
inside = es('underwater/deep', seed=15).lp(320)
heart = es('heart/beat', seed=14)
waves = es('waves/sand', seed=14)
motor = es('motorboat/run', seed=14)
room = es('room_tone/quiet', seed=14)
jungle = es('forest/morning', seed=14)
jnight = es('jungle/night', seed=14).lp(5000)
wind = es('wind/open', seed=14)


def beds(s, st, light):
    if st == 'sea':
        if light == 'seaDim': return [(deep, -12), (under, -22), (heart, -24)]
        return [(deep, -13), (under, -20)]
    if st == 'mouth':
        if light == 'mouthLight': return [(inside, -12), (deep, -20)]
        return [(inside, -10), (scuba, -22)]
    if st == 'bay':
        if light == 'day': return [(waves, -13), (sea, -24), (motor, -30)]
        return [(waves, -14), (gulls, -24)]
    if st == 'harbour':
        if light == 'memory': return [(wind, -22), (gulls, -28)]
        return [(waves, -16), (gulls, -20), (creak, -28)]
    if st == 'ward': return [(room, -12), (beeps, -30)]
    if st == 'jungle': return [(jungle, -14), (cicadas, -24), (jnight, -30)]
    return [(room, -12)]


for s, e, st, light in SETS:
    for clip, db in beds(s, st, light):
        m.bed(clip, V(max(s, -O)), V(e), db=db, fade=0.05, kind=f'bed:{st}/{light}')

cuts_and_cards(m, [s for s, e, st, l in SETS[1:] if s < 77], CARDS, V, seed=140)

# ---- hook: on the bottom, the mouth beside him; the jaws shut; spat out in the spray; "And he lived." ----
m.at(es('impact/deep', seed=14).lp(700), V(-0.2), db=-12, kind='hook-thud')
m.seq(lambda i: es('bubble/rise', seed=i + 1), [V(0.2), V(0.9)], db=-18, kind='bubbles')
m.at(es('thump/door', seed=14).lp(500), V(1.62), db=-8, kind='jaws-shut', layer='hit')
m.at(es('splash/big', seed=14), V(2.75), db=-9, kind='spat-out')
m.at(es('whoosh/heavy', seed=14), V(2.6), db=-15, kind='head-up')
m.at(es('splash/small', seed=14), V(4.0), db=-15, kind='lands')
m.at(es('gasp/breath', seed=14), V(4.6), db=-14, kind='first-breath')
# ---- Michael Packard on the pier, Cape Cod, the boat out on a calm morning ----
m.at(es('sting/soft', seed=14), V(5.96), db=-14, kind='name')
m.seq(lambda i: es('step/wood', seed=i % 6 + 1).lp(3000), list(np.arange(V(7.0), V(8.7), 0.45)), db=-19, kind='pier-steps')
m.at(es('whoosh/soft', seed=14), V(8.95), db=-18, kind='harbour-crane')
m.bed(motor, V(10.25), V(11.84), db=-16, fade=0.3, kind='boat-out')
m.at(es('velcro/rip', seed=14).lp(3500), V(12.6), db=-20, kind='mask-strap')
m.at(es('blow/puff', seed=14), V(13.6), db=-18, kind='regulator-test')
# ---- he dives down, forty-five feet, the lobster ----
m.at(es('splash/plunge', seed=14), V(14.8), db=-11, kind='dive-in')
m.bed(es('bubble/rise', seed=14), V(14.9), V(16.2), db=-17, fade=0.2, kind='dive-bubbles')
m.at(es('whoosh/low', seed=14), V(15.0), db=-18, kind='sink')
m.at(es('cloth/rustle', seed=14).lp(1500), V(16.6), db=-18, kind='kneel')
m.at(es('tap/table', seed=14).lp(1200), V(17.2), db=-17, kind='lobster')
# ---- "Then..." the shape above him; the bump; black ----
m.swell(es('rise/reverse', seed=141), V(18.0), db=-13, kind='shape', layer='hit')
m.at(es('drone/dark', seed=14).lp(600), V(18.0), db=-16, kind='shadow')
m.swell(es('rise/reverse', seed=142), V(19.4), db=-11, kind='suck', layer='hit')
m.at(es('impact/deep', seed=15), V(19.4), db=-5, kind='bump', layer='hit')
m.at(es('thump/door', seed=15).lp(400), V(20.26), db=-8, kind='black', layer='hit')
m.bed(heart, V(20.4), V(24.0), db=-17, fade=0.4, kind='heart')
# ---- inside: the shark thought, no teeth, the walls moving, squeezing, he understands ----
m.at(es('cloth/rustle', seed=15).lp(1200), V(24.5), db=-17, kind='hand-on-baleen')
m.bed(es('rumble/quake', seed=14).lp(300), V(25.6), V(29.15), db=-17, fade=0.6, kind='walls-move')
m.at(es('swell/air', seed=14).lp(900), V(28.28), db=-13, kind='squeeze')
m.at(es('sting/reveal', seed=14), V(29.6), db=-9, kind='understands', layer='hit')
# ---- outside: the whale gliding, the lunge through the bait, scooped by accident ----
m.at(es('whoosh_big/swell', seed=14).lp(1200), V(31.0), db=-15, kind='glide')
m.at(es('whoosh/long', seed=14).lp(1500), V(33.3), db=-13, kind='lunge')
m.at(es('splash/big', seed=15).lp(1200), V(34.3), db=-16, kind='gulp')
m.at(es('whoosh/heavy', seed=15).lp(1200), V(35.4), db=-12, kind='scoop')
# ---- his air, breathing, the dark, his family, the end ----
m.seq(lambda i: es('bubble/rise', seed=i + 4), [V(37.2), V(38.6), V(39.6)], db=-15, kind='exhale-bubbles')
m.seq(lambda i: es('blow/puff', seed=i + 3).lp(1500), [V(38.45), V(39.45)], db=-17, kind='breaths')
m.at(es('pad/air', seed=14), V(41.0), db=-18, kind='memory')
m.at(es('note/wind_chime', seed=14), V(41.2), db=-22, kind='memory-chime')
m.at(es('impact/deep', seed=16).lp(500), V(42.65), db=-13, kind='the-end')
# ---- thirty seconds, maybe forty; then light ----
m.seq(lambda i: es('clock/tick', seed=14), [V(44.55), V(45.0), V(45.45), V(45.85), V(46.25), V(46.65)], db=-21, jitter_st=0, kind='seconds')
m.swell(es('reverse_swell/breath', seed=14), V(47.6), db=-11, kind='lips-open', layer='hit')
m.at(es('shine/sweep', seed=14), V(47.7), db=-12, kind='light')
# ---- the whale rises, shakes its head, spits him out ----
m.at(es('riser/air', seed=14).lp(2500), V(48.5), db=-15, kind='rise')
m.at(es('splash/big', seed=16), V(50.65), db=-9, kind='breach')
m.seq(lambda i: es('splash/small', seed=i + 5), [V(51.0), V(51.35)], db=-15, kind='head-shake')
m.at(es('splash/plunge', seed=15), V(52.2), db=-11, kind='spat-out')
m.at(es('gasp/breath', seed=15), V(52.7), db=-12, kind='gasp')
# ---- the boat, the mate, up the ladder, to shore ----
m.at(es('gasp/breath', seed=16), V(54.2), db=-14, kind='mate-gasp')
m.at(es('cloth/rustle', seed=16), V(56.3), db=-15, kind='grab')
m.at(es('splash/small', seed=17), V(56.9), db=-14, kind='out-of-water')
m.at(es('step/metal', seed=14), V(57.4), db=-17, kind='ladder')
m.bed(motor, V(57.99), V(59.32), db=-10, fade=0.2, kind='races')
m.at(es('car_engine/start', seed=14).lp(900), V(57.9), db=-20, kind='throttle')
# ---- the hospital: bruises, no broken bones ----
m.at(es('bed/creak', seed=14), V(60.8), db=-20, kind='bed')
m.at(es('cloth/rustle', seed=17), V(63.2), db=-17, kind='stands')
# ---- the twist: the pier at golden hour, 2001, the plane in the Costa Rica jungle ----
m.swell(es('rise/reverse', seed=143), V(64.91), db=-11, kind='suck', layer='hit')
m.at(es('impact/deep', seed=17), V(64.91), db=-6, kind='twist', layer='hit')
m.at(es('whoosh_big/reverse', seed=14), V(68.3), db=-14, kind='back-in-time')
m.at(es('wings/flap', seed=14), V(68.8), db=-20, kind='birds-up')
m.at(es('door/creak', seed=14).lp(2500), V(70.0), db=-15, kind='plane-door')
m.at(es('metal/drop', seed=14).lp(2000), V(70.6), db=-20, kind='wreck-settles')
# ---- would you go back in the water? the loop back to the bottom ----
m.at(es('splash/small', seed=18).lp(2500), V(73.3), db=-20, kind='wave-at-hull')
m.at(es('bubble/rise', seed=19), V(76.0), db=-17, kind='back-under')
m.swell(es('rise/air', seed=144), DUR - 0.02, db=-9, kind='loop-rise')

m.duck(sys.argv[1], bed_db=-8, shot_db=-3)


def _p(key, a, b, start, kw):
    q, oid = Q[key]
    return (q, oid, a, b, start, kw)


# thriller 300-355 s (Days 4 and 12) and spirit 40-70 s (Day 8) lie inside ranges already used and checked
music_plan.PLAN.setdefault(14, {'pieces': [_p('thriller', 0, 54.0, 300, IN), _p('spirit', 51.0, DUR, 40, OUT)],
                                'swell': (55.5, 62.0, 6)})
score(m, 14)
m.write(sys.argv[2], music_path=sys.argv[3] if len(sys.argv) > 3 else None)
