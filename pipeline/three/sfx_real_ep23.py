"""Day 23 (Jessica McClure, Midland, Texas, October 1987: 58 hours in an old well; the second shaft, the tunnel through
hard rock, the microphone, the paramedic who brings her up live on TV; the twist: she remembers none of it) with REAL
sounds: Openverse (CC0) + earshot. Beds follow the place of each shot (the sunny yard: birds, a breeze, far cicadas; the
rescue: generators, the drill, the crowd; the cut through the earth: a low hollow drone; the 1987 living room: a room
tone and the TV; the garden years later: birds). One-shots sit on the picture events of ep23.js (the ball, the kids, the
hole, her mother, the torch, the plan, the drill and the jackhammer, the mic cable, her song as soft chimes, the days,
the tunnel, up into the lights, the cheer, the twist, the loop). Gentle: no crying sound, no pain, no impact on the fall
(it is never shown): a soft suck of air and a quiet beat.
Music: the Zelva bed (brain/zelva-music.md): a wide low tension piece up to the third night, an emotional uplifting piece
from "brings her up into the lights" on, one +6 dB swell at ~80 % of the runtime.
usage: python3 pipeline/three/sfx_real_ep23.py <voice.wav (placed)> <out fx wav> [music stem wav]"""
import os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'audio'))
from realsfx import Mix, es, ovx, shots_from, cuts_and_cards  # noqa: E402
import music_plan  # noqa: E402
from music_plan import score, Q, IN, OUT  # noqa: E402

DUR, O = 77.5, 0.3
V = lambda x: x + O
SETS, CARDS = shots_from(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'src', 'ep23.js'), DUR, O)
SETS.sort()

m = Mix(DUR, seed=23)
# ---- real recordings (Openverse CC0), each with an earshot fallback ----
crowd = ovx('crowd murmur', id='9783c4b5-b89a-4cc8-ab1f-b8dc4f6259d3', fallback=es('crowd/cheer', seed=23).lp(1500)).lp(6000)
cicadas = ovx('cicadas', id='635ca943-32b1-4067-844d-06690d2d24f5', fallback=es('forest/morning', seed=23)).lp(7000)
static = ovx('radio static', id='9882c390-e68f-4f43-b9fc-31c39b1ea292', fallback=es('rain/leaves', seed=23).hp(2000)).lp(6000)
# the drill and the jackhammer: earshot rotor textures (an Openverse search for them was throttled for hours)
drill = es('helicopter/rotor', seed=23).lp(700)
jack = es('helicopter/rotor', seed=24).hp(300).lp(5000)
# ---- earshot ----
birds = es('forest/morning', seed=23).lp(6000)
wind = es('wind/open', seed=23)
room = es('room_tone/quiet', seed=23)
hum = es('fridge/hum', seed=23).lp(400)
gen = es('fridge/hum', seed=24).lp(900)
earth = es('drone/dark', seed=23).lp(1200)
cityfar = es('city/distant', seed=23)


def beds(s, st, light):
    if st == 'yard':
        if light == 'yardNight': return [(crowd, -22), (gen, -24), (drill, -29), (cicadas, -36)]
        if s >= 32.0: return [(gen, -25), (drill, -24), (crowd, -28), (birds, -30)]  # the rescue by day / evening
        return [(birds, -21), (wind, -28), (cicadas, -31), (cityfar, -36)]
    if st == 'cut':
        if light == 'cutNight': return [(earth, -22), (drill, -36), (room, -24)]
        return [(earth, -23), (wind, -36), (room, -24)]
    if st == 'tvroom': return [(room, -14), (static, -31), (crowd, -30), (hum, -30)]
    if st == 'garden': return [(birds, -19), (wind, -30)]
    return [(room, -14)]


for s, e, st, light in SETS:
    for clip, db in beds(s, st, light):
        m.bed(clip, V(max(s, -O)), V(e), db=db, fade=0.05, kind=f'bed:{st}/{light}')

cuts_and_cards(m, [s for s, e, st, l in SETS[1:] if s < 76], CARDS, V, seed=230)

kid = lambda i: es('laugh/person', seed=i % 5 + 1).hp(400)
# ---- hook: the little hole in the grass; down into the earth; the night, the whole world waiting ----
m.at(es('sting/reveal', seed=23), V(0.1), db=-13, kind='hook-sting', layer='hit')
m.swell(es('whoosh_big/swell', seed=23), V(1.95), db=-14, kind='into-the-earth', layer='hit')
m.at(es('downlifter/air_fall', seed=23), V(2.0), db=-16, kind='deep')
m.at(es('siren/pass', seed=23).lp(3000), V(4.0), db=-24, kind='siren-far')
m.at(es('rise/tension', seed=23), V(4.3), db=-16, kind='held-breath')
# ---- Jessica, 18 months, Midland: her name, the ball, the kids playing ----
m.at(es('sting/soft', seed=231), V(6.9), db=-16, kind='name')
m.seq(kid, [V(8.2), V(13.6), V(14.9)], db=-27, jitter_st=1.0, kind='kids')
m.seq(lambda i: es('step/wood', seed=i % 4 + 1).lp(2500), list(np.arange(V(7.9), V(9.3), 0.32)), db=-30, kind='toddle')
m.seq(lambda i: es('tick/metal', seed=i % 3 + 1).lp(2500), list(np.arange(V(11.4), V(13.1), 0.9)), db=-30, kind='swing-creak')
m.at(es('cloth/flag', seed=23).lp(3500), V(11.8), db=-28, kind='washing')
# ---- the old well, the tiny opening; she slips in (never shown): a soft suck of air, then a quiet beat ----
m.at(es('rise/tension', seed=231), V(16.1), db=-18, kind='the-well')
m.at(es('pop/soft', seed=23), V(18.1), db=-22, kind='tiny')
m.at(es('impact/suck', seed=23), V(21.55), db=-16, kind='slips-in', layer='hit')
m.at(es('gasp/breath', seed=23).lp(4000), V(21.8), db=-26, kind='kids-gasp')
m.at(es('downlifter/air_fall', seed=231), V(23.1), db=-15, kind='slides-down')
m.at(es('thump/door', seed=23).lp(600), V(25.8), db=-20, kind='stuck')
# ---- her mother runs; nobody can reach her; the torch ----
m.seq(lambda i: es('land/grass', seed=i % 4 + 1), list(np.arange(V(26.7), V(27.6), 0.24)), db=-21, kind='running')
m.at(es('cloth/rustle', seed=23), V(27.7), db=-22, kind='kneels')
m.at(es('heartbeat/pulse', seed=23), V(28.6), db=-22, kind='worry')
m.at(es('click/soft', seed=23), V(30.25), db=-18, kind='torch')
m.at(es('siren/pass', seed=231).lp(3500), V(30.4), db=-24, kind='fire-engine')
# ---- the plan: paper and pencil; the second shaft; the tunnel; hard rock ----
m.at(es('paper/page', seed=23), V(32.4), db=-20, kind='paper')
m.seq(lambda i: es('pencil/write', seed=i + 1), [V(32.9), V(33.5)], db=-22, kind='pencil')
m.at(es('rise/tension', seed=232), V(34.2), db=-18, kind='dig')
m.seq(lambda i: es('pop/soft', seed=i % 5 + 1).hp(1200), list(np.arange(V(34.4), V(38.0), 0.16)), db=-32, jitter_st=1.0, kind='plan-dots')
m.bed(drill, V(38.2), V(40.4), db=-13, fade=0.15, kind='drill-close')
m.seq(lambda i: es('metal/drop', seed=i % 4 + 1).hp(1500), list(np.arange(V(38.4), V(40.3), 0.27)), db=-27, jitter_st=2, kind='rock-grind')
m.at(es('impact/deep', seed=23).lp(700), V(38.3), db=-16, kind='hard-rock', layer='hit')
# ---- day and night: firefighters, drillers, miners and neighbours ----
m.at(es('swell/air', seed=23), V(40.5), db=-19, kind='day-and-night')
m.at(es('click/snap', seed=23), V(42.9), db=-18, kind='lever')
m.bed(jack, V(43.35), V(45.3), db=-15, fade=0.15, kind='jackhammer')
m.at(es('metal/drop', seed=23).lp(3000), V(44.6), db=-23, kind='bucket')
# ---- the microphone goes down; they hear her singing (soft chimes, no voice) ----
m.seq(lambda i: es('cloth/rustle', seed=i % 3 + 1).hp(800), list(np.arange(V(45.4), V(47.7), 0.45)), db=-25, kind='cable')
m.at(es('sparkle/magic', seed=23), V(48.0), db=-20, kind='hear-her')
m.seq(lambda i: es('note/wind_chime', seed=i % 4 + 1), [V(49.0), V(49.5), V(50.0)], db=-21, jitter_st=0, kind='her-song')
# ---- one day, two days, 58 hours ----
m.at(es('clock/tick', seed=23), V(50.5), db=-20, kind='one-day')
m.at(es('clock/tick', seed=231), V(51.3), db=-20, kind='two-days')
m.seq(lambda i: es('heart/beat', seed=23), [V(52.7 + 0.9 * k) for k in range(4)], db=-20, jitter_st=0, kind='waiting')
m.at(es('rise/tension', seed=233), V(54.8), db=-16, kind='third-night')
# ---- the paramedic squeezes through; slowly up into the lights; millions watching; the cheer ----
m.seq(lambda i: es('cloth/rustle', seed=i % 4 + 1).lp(3000), list(np.arange(V(56.4), V(58.6), 0.4)), db=-22, kind='crawl')
m.at(es('breath/pant', seed=23).lp(3000), V(56.6), db=-30, kind='breath')
m.at(es('shine/sweep', seed=23), V(58.8), db=-17, kind='into-the-lights')
m.at(es('sting/reveal', seed=231), V(59.6), db=-16, kind='she-is-up')
m.at(es('click/soft', seed=231), V(61.7), db=-22, kind='tv-on')
m.swell(es('riser/rush', seed=23), V(64.25), db=-15, kind='to-the-cheer', layer='hit')
m.at(es('crowd/cheer', seed=23), V(64.3), db=-11, kind='cheer')
m.at(es('applause/audience', seed=23), V(64.5), db=-16, kind='applause')
# ---- the twist: years later, the garden, the kids; she remembers none of it ----
m.swell(es('rise/reverse', seed=23), V(65.75), db=-12, kind='suck', layer='hit')
m.at(es('impact/deep', seed=231), V(65.75), db=-9, kind='twist', layer='hit')
m.seq(kid, [V(67.6), V(68.9), V(70.4)], db=-25, jitter_st=1.0, kind='her-kids')
m.at(es('note/wind_chime', seed=233), V(70.2), db=-23, kind='no-memory')
m.at(es('click/soft', seed=232), V(71.9), db=-21, kind='tv-again')
m.swell(es('rise/air', seed=234), DUR - 0.02, db=-10, kind='loop-rise')

m.duck(sys.argv[1], bed_db=-8, shot_db=-3)


def _p(key, a, b, start, kw):
    q, oid = Q[key]
    return (q, oid, a, b, start, kw)


# wide 25-83.4 s (Day 7 used 25-88 s) and uplift 45-66 s (Day 4 used 45-69.7 s) lie inside ranges already used and checked
music_plan.PLAN.setdefault(23, {'pieces': [_p('wide', 0, 59.4, 25, IN), _p('uplift', 56.5, DUR, 45, OUT)],
                                'swell': (59.5, 65.5, 6)})
score(m, 23)
m.write(sys.argv[2], music_path=sys.argv[3] if len(sys.argv) > 3 else None)
