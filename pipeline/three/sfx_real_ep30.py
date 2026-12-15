"""Day 30 (Tham Luang, Thailand, June-July 2018: twelve boys and their coach trapped in a flooded cave for 18 days; found
by two British divers on day ten, carried out asleep by divers; Saman Kunan died bringing air in) with REAL sounds:
earshot (Openverse search is throttled today; the music pieces are the cached CC0 ones). Beds follow the place of each
shot (the cave: drips, a low room tone, the water; the flooded sump: under water, bubbles; the hill: the jungle in the
day, the rain, the camp with the pumps and the crowd, the night with crickets; the temple: birds, a soft bell).
One-shots sit on the picture events of ep30.js (the ball, the bikes, the steps, the torches, the thunder, the water rising,
the climb, the breath, the divers surfacing, "Brilliant", the dive, the tanks, the sleep, the carry, the stretcher, the
cheer, the twist, the novices). Saman Kunan is marked with one soft bell and a hush, nothing else.
Music: the Zelva bed (brain/zelva-music.md): tension until the boys are carried out, uplift from "day eighteen" on, one
+6 dB swell around "Alive".
usage: python3 pipeline/three/sfx_real_ep30.py <voice.wav (placed)> <out fx wav> [music stem wav]"""
import os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'audio'))
from realsfx import Mix, es, shots_from, cuts_and_cards  # noqa: E402
import music_plan  # noqa: E402
from music_plan import score, Q, IN, OUT  # noqa: E402

DUR, O = 76.6, 0.3
V = lambda x: x + O
SETS, CARDS = shots_from(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'src', 'ep30.js'), DUR, O)
SETS.sort()

m = Mix(DUR, seed=30)
# ---- earshot beds ----
drips = es('drip/plink', seed=30)
drop = es('drip/drop', seed=30)
room = es('room_tone/quiet', seed=30).lp(1500)
river = es('stream/river', seed=30).lp(3000)
trickle = es('stream/trickle', seed=30)
under = es('underwater/deep', seed=30)
bubbles = es('bubble/rise', seed=30)
forest = es('forest/morning', seed=30)
rainLeaves = es('rain/leaves', seed=30)
rainWater = es('rain/water', seed=30)
rainTent = es('rain/tent', seed=30).lp(4000)
pump = es('motorboat/run', seed=30).lp(900)
night = es('night/crickets', seed=30)
jungle = es('jungle/night', seed=30)
frogs = es('frog/croak', seed=30).lp(3000)


def beds(s, st, light):
    if st == 'cave':
        if s >= 50.0 and s < 55.1: return [(river, -24), (drop, -22), (room, -20)]  # the tanks: quiet, the water low
        if light == 'calm': return [(room, -18), (drips, -26)]
        return [(room, -17), (drips, -22), (trickle, -26)]
    if st == 'sump': return [(under, -13), (bubbles, -24)]
    if st == 'temple': return [(forest, -18)]
    if light == 'rain': return [(rainLeaves, -12), (rainWater, -16), (forest, -30)]
    if light == 'camp': return [(rainLeaves, -16), (rainTent, -20), (pump, -22)]
    if light == 'night': return [(night, -16), (jungle, -22), (pump, -27), (frogs, -30)]
    return [(forest, -15)]


for s, e, st, light in SETS:
    for clip, db in beds(s, st, light):
        m.bed(clip, V(max(s, -O)), V(e), db=db, fade=0.05, kind=f'bed:{st}/{light}')

cuts_and_cards(m, [s for s, e, st, l in SETS[1:] if s < 74], CARDS, V, seed=300)

# ---- hook: on the rock in the dark; the black water; the camp at night ----
m.at(es('drip/drop', seed=31), V(-0.1), db=-15, kind='hook-drip')
m.at(es('heart/beat', seed=30), V(0.5), db=-19, kind='hook-heart')
m.at(es('drone/dark', seed=30).lp(1500), V(1.4), db=-20, kind='flooded')
m.at(es('water/plop', seed=30), V(2.3), db=-20, kind='water-lap')
m.at(es('whoosh/soft', seed=30), V(3.05), db=-17, kind='to-camp')
m.at(es('siren/pass', seed=30).lp(2500), V(3.6), db=-27, kind='far-siren')
# ---- the Wild Boars on the path, the ball, the coach ----
m.at(es('sting/soft', seed=30), V(5.75), db=-18, kind='name')
m.seq(lambda i: es('ball/kick', seed=i % 4 + 1), [V(5.9), V(6.9), V(8.0), V(9.6)], db=-17, kind='ball')
m.seq(lambda i: es('ball/bounce', seed=i % 4 + 1), [V(6.25), V(7.3), V(8.4)], db=-21, kind='bounce')
m.at(es('laugh/crowd', seed=30).lp(5000), V(7.2), db=-24, kind='boys-laugh')
m.seq(lambda i: es('step/gravel', seed=i % 6 + 1), list(np.arange(V(9.2), V(11.0), 0.5)), db=-22, kind='coach-steps')
# ---- June 2018: the bikes, the mouth ----
m.at(es('shine/sweep', seed=30), V(11.2), db=-20, kind='june')
m.at(es('bicycle/freewheel', seed=30), V(12.9), db=-17, kind='bikes')
m.at(es('bell/bike', seed=30), V(13.6), db=-21, kind='bike-bell')
m.seq(lambda i: es('step/gravel', seed=i % 6 + 2), list(np.arange(V(14.7), V(16.5), 0.45)), db=-19, kind='to-mouth')
m.at(es('whoosh/airy', seed=30), V(16.1), db=-19, kind='tham-luang')
# ---- inside: torches on, a quick look ----
m.at(es('click/snap', seed=30), V(16.75), db=-15, kind='torch-click')
m.at(es('click/snap', seed=31), V(17.05), db=-17, kind='torch-click-2')
m.seq(lambda i: es('step/stone', seed=i % 6 + 1), list(np.arange(V(16.8), V(18.1), 0.4)), db=-19, kind='cave-steps')
m.at(es('laugh/crowd', seed=31).lp(4000), V(17.3), db=-26, kind='grins')
# ---- the rain; hard; the water rises and blocks the way out ----
m.at(es('thunder/roll', seed=30).lp(3000), V(18.25), db=-12, kind='rain-thunder')
m.at(es('thunder/distant', seed=31).lp(2500), V(19.85), db=-11, kind='HARD', layer='hit')
m.at(es('stream/river', seed=31).lp(4000), V(19.9), db=-18, kind='run-off')
m.swell(es('riser/dark', seed=301), V(20.8), db=-13, kind='water-rises')
m.at(es('stream/river', seed=32).lp(3000), V(20.8), db=-16, kind='water-rush')
m.at(es('whoosh/heavy', seed=30).lp(2500), V(22.3), db=-15, kind='blocks')
m.at(es('impact/deep', seed=30).lp(1500), V(23.4), db=-16, kind='sealed')
# ---- the climb onto the rock; no food; the flashlights ----
m.seq(lambda i: es('step/mud', seed=i % 6 + 1), list(np.arange(V(24.0), V(26.2), 0.42)), db=-17, kind='climb-mud')
m.at(es('splash/small', seed=30), V(24.1), db=-19, kind='wade')
m.at(es('breath/pant', seed=30).lp(4000), V(25.0), db=-22, kind='climb-breath')
m.at(es('cloth/rustle', seed=30).lp(4000), V(26.4), db=-21, kind='sit-down')
m.at(es('sigh/person', seed=30).lp(4000), V(26.8), db=-21, kind='no-food')
m.at(es('click/snap', seed=32), V(27.65), db=-16, kind='flashlight')
m.at(es('drip/plink', seed=31), V(28.5), db=-20, kind='drip-in-beam')
# ---- the coach; sit still, breathe slowly ----
m.at(es('pad/warm', seed=30), V(29.15), db=-17, kind='coach-monk')
m.at(es('note/hand_bell', seed=30), V(31.1), db=-21, kind='meditate-bell')
m.at(es('sigh/person', seed=31).lp(3000), V(32.4), db=-23, kind='breath-in')
m.at(es('sigh/person', seed=32).lp(3000), V(33.5), db=-24, kind='breath-out')
# ---- outside: the camp, pumps, soldiers, divers ----
m.at(es('whoosh/soft', seed=31), V(34.15), db=-17, kind='to-outside')
m.at(es('laugh/crowd', seed=32).lp(2500), V(34.6), db=-28, kind='crowd-murmur')
m.at(es('truck/reverse', seed=30).lp(3000), V(35.4), db=-27, kind='truck')
m.at(es('engine/chip', seed=30).lp(2000), V(36.9), db=-13, kind='PUMPS', layer='hit')
m.at(es('motorboat/run', seed=31).lp(1200), V(36.9), db=-16, kind='pump-run')
m.seq(lambda i: es('step/gravel', seed=i % 6 + 3), list(np.arange(V(37.6), V(38.5), 0.3)), db=-17, kind='soldiers-march')
m.seq(lambda i: es('step/puddle', seed=i % 6 + 1), list(np.arange(V(38.55), V(40.2), 0.48)), db=-18, kind='divers-steps')
m.at(es('cloth/rustle', seed=31).lp(3500), V(39.2), db=-22, kind='gear')
# ---- day ten: two lights rise out of the water; how many; thirteen; brilliant ----
m.at(es('bubble/rise', seed=31), V(40.6), db=-16, kind='bubbles-up')
m.at(es('splash/small', seed=31), V(41.5), db=-15, kind='surface-1')
m.at(es('splash/small', seed=32), V(41.9), db=-17, kind='surface-2')
m.at(es('sting/reveal', seed=30), V(42.0), db=-16, kind='found', layer='hit')
m.at(es('gasp/breath', seed=30).lp(5000), V(42.4), db=-21, kind='boys-gasp')
m.at(es('pad/warm', seed=31), V(44.5), db=-18, kind='thirteen')
m.at(es('sting/soft', seed=31), V(45.35), db=-15, kind='BRILLIANT', layer='hit')
m.at(es('laugh/person', seed=30).lp(5000), V(45.6), db=-22, kind='grin')
# ---- the way out: under water, four kilometres ----
m.at(es('splash/small', seed=33).lp(3000), V(46.25), db=-16, kind='dive-in')
m.at(es('drone/dark', seed=31).lp(1200), V(46.4), db=-19, kind='dark-tunnels')
m.seq(lambda i: es('bubble/rise', seed=i % 4 + 2), [V(47.4), V(48.6), V(49.6)], db=-20, kind='regulator')
# ---- Saman Kunan: the empty passage, the tanks; one soft bell and a hush ----
m.at(es('whoosh/soft', seed=32), V(50.15), db=-19, kind='to-tanks')
m.at(es('note/tubular_bell', seed=30), V(51.6), db=-19, kind='saman')
m.at(es('pad/air', seed=30), V(52.6), db=-17, kind='hush')
m.at(es('reverse_swell/breath', seed=30), V(54.4), db=-20, kind='air-into-cave')
# ---- the memorial; the sleep; the carry ----
m.at(es('note/hand_bell', seed=31), V(55.6), db=-21, kind='memorial-bell')
m.at(es('pad/air', seed=31), V(57.7), db=-19, kind='asleep')
m.at(es('sigh/person', seed=33).lp(3000), V(58.6), db=-24, kind='sleep-breath')
m.seq(lambda i: es('bubble/rise', seed=i % 4 + 1), [V(59.6), V(60.5), V(61.3)], db=-19, kind='carry-bubbles')
# ---- day eighteen: the stretcher at night; alive ----
m.at(es('whoosh/airy', seed=31), V(61.9), db=-17, kind='to-night')
m.seq(lambda i: es('step/mud', seed=i % 6 + 2), list(np.arange(V(62.0), V(64.5), 0.5)), db=-19, kind='stretcher-steps')
m.at(es('siren/pass', seed=31).lp(3000), V(63.0), db=-24, kind='ambulance')
m.swell(es('rise/air', seed=302), V(64.88), db=-12, kind='alive-rise')
m.at(es('crowd/cheer', seed=30), V(64.95), db=-12, kind='ALIVE', layer='hit')
# ---- the twist: the novices, to honour Saman ----
m.swell(es('rise/reverse', seed=303), V(65.92), db=-12, kind='twist-suck', layer='hit')
m.at(es('impact/deep', seed=31), V(65.94), db=-9, kind='twist', layer='hit')
m.at(es('gong/hit', seed=30).lp(3000), V(67.1), db=-20, kind='temple-gong')
m.at(es('note/hand_bell', seed=32), V(69.0), db=-21, kind='temple-bell')
m.at(es('note/tubular_bell', seed=31), V(70.15), db=-20, kind='honour-saman')
# ---- would you go inside; tell me; back to the rock (loop) ----
m.at(es('whoosh/soft', seed=33), V(71.0), db=-18, kind='to-mouth-end')
m.at(es('heartbeat/pulse', seed=30), V(71.6), db=-16, kind='would-you')
m.at(es('whoosh/airy', seed=32), V(72.75), db=-18, kind='tell-me')
m.at(es('drip/drop', seed=32), V(74.0), db=-15, kind='loop-drip')
m.swell(es('rise/air', seed=304), DUR - 0.02, db=-9, kind='loop-rise')

m.duck(sys.argv[1], bed_db=-8, shot_db=-3)


def _p(key, a, b, start, kw):
    q, oid = Q[key]
    return (q, oid, a, b, start, kw)


# tension 70-140 s and uplift 45-110 s were used and checked on Days 20, 24 and 27; same ranges here
music_plan.PLAN.setdefault(30, {'pieces': [_p('tension', 0, 63.0, 70, IN), _p('uplift', 61.6, DUR, 45, OUT)],
                                'swell': (63.0, 68.0, 6)})
score(m, 30)
m.write(sys.argv[2], music_path=sys.argv[3] if len(sys.argv) > 3 else None)
