"""Day 20 (Joan Murray, 1999: the main parachute fails at 14,500 feet, the reserve collapses, she lands on a fire ant
mound; two weeks in a coma; in 2001 she jumps again) with REAL sounds: Openverse (CC0) + earshot. Beds follow the place
of each shot (freefall: a roaring wind; the plane: the propeller; the pasture: cicadas and birds; the drop zone: birds
and an idling plane; her bank office: a quiet room, keyboards, the city far off; the hospital: a room tone, the window,
the monitor). One-shots sit on the picture events of ep20.js (the streaming bag flapping, the strap buckles, the leap,
the handle, "Nothing", the spin, the reserve snapping open and folding, the landing thud and the dust, the ants and the
stings, the heartbeat, the van and its siren, the doors, the walking frame, the twist, the second jump, the loop).
No impact close-up: the landing is a heavy thud under a wide shot, then a beat of quiet.
Music: the Zelva bed (brain/zelva-music.md): a low tension piece up to the coma, an emotional uplifting piece from
"she opens her eyes" on, one +6 dB swell at ~80 % of the runtime.
usage: python3 pipeline/three/sfx_real_ep20.py <voice.wav (placed)> <out fx wav> [music stem wav]"""
import os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'audio'))
from realsfx import Mix, es, ovx, shots_from, cuts_and_cards  # noqa: E402
import music_plan  # noqa: E402
from music_plan import score, Q, IN, OUT  # noqa: E402

DUR, O = 84.9, 0.3
V = lambda x: x + O
SETS, CARDS = shots_from(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'src', 'ep20.js'), DUR, O)
SETS.sort()

m = Mix(DUR, seed=20)
# ---- real recordings (Openverse CC0), each with an earshot fallback ----
prop = ovx('propeller airplane', id='f6a39df1-3de9-4510-9bda-fe5f425ef6b8', fallback=es('helicopter/rotor', seed=20).lp(900)).lp(5000)
cicadas = ovx('cicadas', id='635ca943-32b1-4067-844d-06690d2d24f5', fallback=es('forest/morning', seed=21)).lp(7000)
# ---- earshot ----
wind = es('wind/open', seed=20)
windHi = es('wind/open', seed=21).hp(250)
birds = es('forest/morning', seed=20).lp(6000)
room = es('room_tone/quiet', seed=20)
keys = es('keyboard/desktop', seed=20).lp(4000)
cityfar = es('city/distant', seed=20)
hum = es('fridge/hum', seed=20).lp(400)
crawl = es('rain/leaves', seed=20).hp(2500).lp(9000)  # a dry, itchy crawl texture under the ants


def beds(s, st, light):
    if st == 'sky':
        if (14.3 <= s < 17.3) or (74.7 <= s < 79.2): return [(prop, -11), (wind, -16)]  # the plane, the door
        if s >= 79.2: return [(wind, -17), (birds, -36)]                                     # under a good canopy
        if s >= 35.0 and s < 37.1: return [(wind, -14)]                                      # the reserve opens
        return [(wind, -9), (windHi, -16)]                                                   # freefall: the roar
    if st == 'field': return [(cicadas, -21), (birds, -26), (wind, -30)]
    if st == 'dz': return [(birds, -19), (prop, -27), (wind, -28)]
    if st == 'office': return [(room, -14), (keys, -24), (cityfar, -30)]
    if st == 'hosp':
        if light == 'hospNight': return [(room, -16), (hum, -26)]
        if light == 'hospMorning': return [(room, -15), (birds, -27)]
        return [(room, -14), (birds, -33)]
    return [(room, -14)]


for s, e, st, light in SETS:
    for clip, db in beds(s, st, light):
        m.bed(clip, V(max(s, -O)), V(e), db=db, fade=0.05, kind=f'bed:{st}/{light}')

cuts_and_cards(m, [s for s, e, st, l in SETS[1:] if s < 83], CARDS, V, seed=200)

flap = lambda i: es('cloth/flag', seed=i % 5 + 1).lp(5000)
# ---- hook: falling, the closed bag flapping on its line ----
m.at(es('fall/air', seed=20), V(-0.25), db=-12, kind='hook-fall')
m.at(es('sting/reveal', seed=20), V(0.2), db=-12, kind='hook-sting', layer='hit')
m.seq(flap, list(np.arange(V(0.1), V(2.9), 0.55)), db=-19, kind='bag-flap')
# ---- the ant hill ----
m.bed(crawl, V(2.95), V(6.0), db=-30, fade=0.2, kind='ants-crawl')
m.at(es('sting/soft', seed=20), V(3.5), db=-15, kind='ant-hill')
# ---- the bank: her name, the pen, a phone far off ----
m.at(es('sting/soft', seed=201), V(6.2), db=-16, kind='name')
m.seq(lambda i: es('pen/ballpoint', seed=i + 1), [V(6.4), V(7.6), V(8.7)], db=-19, kind='pen')
m.at(es('phone/ring', seed=20).lp(3000), V(8.4), db=-32, kind='phone-far')
# ---- 1999, the drop zone: the windsock, the straps ----
m.at(es('cloth/flag', seed=20).lp(4000), V(10.0), db=-24, kind='windsock')
m.seq(lambda i: es('belt/buckle', seed=i + 1), [V(12.4), V(13.3), V(14.0)], db=-15, kind='straps')
# ---- the climb, the door, the leap ----
m.at(es('whoosh/airy', seed=20), V(16.45), db=-13, kind='leap', layer='hit')
m.at(es('fall/air', seed=201), V(17.3), db=-14, kind='freefall')
m.at(es('swell/air', seed=20), V(19.4), db=-20, kind='patchwork')
# ---- the pull: the handle, nothing, it doesn't open ----
m.at(es('click/snap', seed=20), V(22.6), db=-13, kind='handle')
m.seq(flap, list(np.arange(V(23.4), V(28.4), 0.42)), db=-16, kind='bag-flap-2')
m.at(es('impact/suck', seed=20), V(25.45), db=-12, kind='nothing', layer='hit')
m.at(es('rise/tension', seed=20), V(26.3), db=-14, kind='doesnt-open')
# ---- the spin, faster and faster ----
m.seq(lambda i: es('whoosh/blade', seed=i % 6 + 1), [V(28.6 + 4.0 * (1 - (1 - k / 11) ** 1.6)) for k in range(12)], db=-17, jitter_st=0.2, kind='spin')
m.seq(lambda i: es('heart/beat', seed=20), [V(30.6 + 0.48 * k) for k in range(4)], db=-18, jitter_st=0, kind='heart-fast')
# ---- 700 feet: the reserve snaps open, then folds ----
m.at(es('riser/rush', seed=20), V(32.8), db=-16, kind='low')
m.at(es('cut_hit/air', seed=20), V(35.5), db=-10, kind='reserve-snap', layer='hit')
m.at(es('cloth/flag', seed=21), V(35.6), db=-14, kind='canopy-fills')
m.at(es('sting/reveal', seed=201), V(35.9), db=-15, kind='hope')
m.at(es('downlifter/air_fall', seed=20), V(37.2), db=-12, kind='collapses', layer='hit')
m.seq(flap, list(np.arange(V(37.3), V(42.8), 0.3)), db=-16, kind='canopy-flap')
m.at(es('fall/air', seed=202), V(38.9), db=-12, kind='last-stretch')
m.swell(es('riser/snatch', seed=20), V(44.3), db=-12, kind='to-ground', layer='hit')
m.seq(lambda i: es('heart/beat', seed=21), [V(39.2 + 0.4 * k) for k in range(8)], db=-17, jitter_st=0, kind='heart-faster')
# ---- the landing: a heavy thud under the wide shot, dust, a beat of quiet; the mound ----
m.at(es('land/heavy', seed=20).lp(1200), V(44.35), db=-9, kind='landing', layer='hit')
m.at(es('impact/deep', seed=20).lp(500), V(44.35), db=-11, kind='landing-low', layer='hit')
m.at(es('land/dirt', seed=20), V(44.45), db=-16, kind='dust')
m.at(es('sting/reveal', seed=202), V(45.6), db=-15, kind='fire-ants')
# ---- the ants attack: the crawl, little stings; the 200+ ----
m.bed(crawl, V(45.3), V(55.0), db=-24, fade=0.3, kind='ants-crawl-2')
m.bed(crawl, V(58.6), V(65.35), db=-29, fade=0.3, kind='ants-crawl-3')
m.seq(lambda i: es('pop/soft', seed=i % 7 + 1).hp(1500), list(np.arange(V(49.8), V(54.8), 0.31)), db=-27, jitter_st=1.5, kind='stings')
m.at(es('rise/tension', seed=201), V(52.3), db=-17, kind='200-stings')
# ---- the doctors; the stings kept her heart beating; the van ----
m.seq(lambda i: es('ui_pop/soft', seed=20).hp(800), [V(55.2 + 1.05 * k) for k in range(3)], db=-26, jitter_st=0, kind='monitor')
m.at(es('sting/soft', seed=202), V(56.6), db=-17, kind='doctors-believe')
m.seq(lambda i: es('heart/beat', seed=22), [V(59.8 + 1.0 * k) for k in range(5)], db=-14, jitter_st=0, kind='heart-kept')
m.at(es('siren/pass', seed=20).lp(3500), V(61.9), db=-17, kind='siren')
m.at(es('car_door/slam', seed=20).lp(4000), V(63.2), db=-19, kind='van-door')
m.seq(lambda i: es('land/grass', seed=i + 1), [V(63.5), V(63.8)], db=-20, kind='medics-kneel')
m.at(es('cloth/rustle', seed=20), V(64.0), db=-19, kind='kit')
# ---- coma; she opens her eyes; operations; month after month ----
m.seq(lambda i: es('ui_pop/soft', seed=20).hp(800), [V(65.5 + 1.1 * k) for k in range(5)], db=-24, jitter_st=0, kind='monitor-night')
m.at(es('clock/tick', seed=20), V(66.5), db=-26, kind='night')
m.at(es('sting/soft', seed=203), V(68.6), db=-15, kind='eyes-open')
m.at(es('note/wind_chime', seed=20), V(68.8), db=-21, kind='morning')
m.at(es('door/open', seed=20).lp(4000), V(70.0), db=-19, kind='ward-door')
m.at(es('pen/ballpoint', seed=24), V(70.7), db=-19, kind='chart')
m.seq(lambda i: es('tick/metal', seed=i % 4 + 1).lp(4000), list(np.arange(V(71.9), V(73.5), 0.55)), db=-21, kind='walking-frame')
m.seq(lambda i: es('step/tile', seed=i % 6 + 1).lp(3000), list(np.arange(V(72.1), V(73.5), 0.55)), db=-23, kind='slow-steps')
# ---- the twist: 2001, the plane, the second jump, the good canopy ----
m.swell(es('rise/reverse', seed=20), V(73.6), db=-11, kind='suck', layer='hit')
m.at(es('impact/deep', seed=201), V(73.6), db=-8, kind='twist', layer='hit')
m.at(es('whoosh/airy', seed=201), V(77.65), db=-12, kind='leap-again', layer='hit')
m.at(es('cut_hit/air', seed=201), V(79.1), db=-15, kind='good-canopy')
m.at(es('sparkle/magic', seed=20), V(79.4), db=-22, kind='joy')
m.at(es('swell/air', seed=201), V(82.0), db=-17, kind='back-to-the-fall')
m.seq(flap, list(np.arange(V(82.3), V(84.5), 0.55)), db=-20, kind='bag-flap-loop')
m.swell(es('rise/air', seed=204), DUR - 0.02, db=-9, kind='loop-rise')

m.duck(sys.argv[1], bed_db=-8, shot_db=-3)


def _p(key, a, b, start, kw):
    q, oid = Q[key]
    return (q, oid, a, b, start, kw)


# tension 70-136 s (Day 3 used 70-142.5 s) and uplift 45-67 s (Day 4 used 45-69.7 s) lie inside ranges already used and checked
music_plan.PLAN.setdefault(20, {'pieces': [_p('tension', 0, 69.5, 70, IN), _p('uplift', 66.5, DUR, 45, OUT)],
                                'swell': (67.5, 73.5, 6)})
score(m, 20)
m.write(sys.argv[2], music_path=sys.argv[3] if len(sys.argv) > 3 else None)
