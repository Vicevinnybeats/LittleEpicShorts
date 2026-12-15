"""Day 29 (Alcides Moreno, New York City, 7 December 2007: a window washer whose platform fell 47 floors, almost 500 feet,
from a tower on the Upper East Side; rescuers found him alive in the wreck; broken bones, nine operations in one month;
he spoke on Christmas Day; his doctors called it a miracle; the twist: window washers are taught to lie flat and hold on)
with REAL sounds: Openverse (CC0) + earshot. Beds follow the place of each shot (high on the tower: a strong wind and the
city far below; the street: traffic and the town; the rescue: the street, a soft crowd and radio static; the hospital:
a room tone, the hum and a slow monitor; the operating room: the same, faster; the dream: wind and a dark drone; the
training roof: wind and the city). One-shots sit on the picture events of ep29.js (the squeegee, the ropes, the bucket,
the jolt, the drop, the rescuers, the van, the calendar, Christmas, his first words, the twist, the loop).
No sound of the platform hitting the ground: the fall is cut long before it, the next sound is the rescue.
Music: the Zelva bed (brain/zelva-music.md): a wide tension piece up to the hospital, an uplifting piece from
Christmas on, one +6 dB swell at ~80 % of the runtime (the twist).
usage: python3 pipeline/three/sfx_real_ep29.py <voice.wav (placed)> <out fx wav> [music stem wav]"""
import os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'audio'))
from realsfx import Mix, es, ovx, shots_from, cuts_and_cards  # noqa: E402
import music_plan  # noqa: E402
from music_plan import score, Q, IN, OUT  # noqa: E402

DUR, O = 68.7, 0.3
V = lambda x: x + O
SETS, CARDS = shots_from(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'src', 'ep29.js'), DUR, O)
SETS.sort()

m = Mix(DUR, seed=29)
# ---- real recordings (Openverse CC0), each with an earshot fallback ----
crowd = ovx('crowd murmur', id='9783c4b5-b89a-4cc8-ab1f-b8dc4f6259d3', fallback=es('crowd/cheer', seed=29).lp(1500)).lp(5000)
static = ovx('radio static', id='9882c390-e68f-4f43-b9fc-31c39b1ea292', fallback=es('rain/leaves', seed=29).hp(2000)).lp(6000)
# ---- earshot ----
wind = es('wind/open', seed=29)
gust = es('wind/mountain', seed=29)
far = es('city/distant', seed=29)
street = es('city/street', seed=29)
room = es('room_tone/quiet', seed=29)
hum = es('fridge/hum', seed=29).lp(500)
drone = es('drone/dark', seed=29).lp(2500)


def beds(s, st, light):
    if st == 'tower':
        if light == 'high': return [(wind, -21), (gust, -30), (far, -31)]
        if light == 'street': return [(street, -22), (far, -30), (wind, -36)]
        if light == 'rescue': return [(street, -26), (crowd, -31), (static, -34), (wind, -38)]
        if light == 'dream': return [(wind, -27), (drone, -27)]
    if st == 'hosp':
        if light == 'hospX': return [(room, -14), (hum, -31), (far, -40)]
        return [(room, -14), (hum, -29)]
    if st == 'or': return [(room, -13), (hum, -27)]
    if st == 'roof': return [(wind, -24), (far, -30)]
    return [(room, -14)]


for s, e, st, light in SETS:
    for clip, db in beds(s, st, light):
        m.bed(clip, V(max(s, -O)), V(e), db=db, fade=0.05, kind=f'bed:{st}/{light}')

cuts_and_cards(m, [s for s, e, st, l in SETS[1:] if s < 67], CARDS, V, seed=290)

beep = lambda i: es('ui_pop/soft', seed=29).hp(800)  # the heart monitor
for s, e, st, light in SETS:
    if st in ('hosp', 'or'):
        gap = 0.62 if st == 'or' else 1.05
        m.seq(beep, list(np.arange(V(s + 0.25), V(e - 0.1), gap)), db=-27 if st == 'hosp' else -25, jitter_st=0, kind='monitor')
wipe = lambda i: es('swipe/cloth', seed=i % 3 + 1).lp(5000)
# ---- hook: the platform falls along the glass; ...and lived ----
m.at(es('whoosh_big/gust', seed=29), V(0.0), db=-15, kind='hook-gust', layer='hit')
m.at(es('fall/air', seed=29), V(0.3), db=-15, kind='hook-fall')
m.at(es('wind/gale', seed=29), V(0.6), db=-24, kind='hook-wind')
m.at(es('sting/reveal', seed=29), V(2.7), db=-14, kind='and-lived', layer='hit')
m.at(es('heart/beat', seed=29), V(2.95), db=-21, kind='heart')
m.at(es('sting/soft', seed=29), V(3.8), db=-16, kind='name')
m.at(es('whoosh/cloth', seed=29), V(5.5), db=-26, kind='washer')
# ---- December 2007; a morning on the Upper East Side; he steps onto the platform ----
m.seq(lambda i: es('step/concrete', seed=i % 4 + 1), list(np.arange(V(7.6), V(9.1), 0.45)), db=-27, kind='walk')
m.at(es('car_horn/honk', seed=29).lp(2500), V(9.7), db=-31, kind='taxi-far')
m.seq(lambda i: es('step/metal', seed=i % 3 + 1), [V(11.6), V(12.0)], db=-23, jitter_st=0.5, kind='onto-platform')
m.at(es('gate/metal', seed=29).lp(3000), V(12.35), db=-27, kind='rail')
m.at(es('whoosh/deep', seed=29), V(12.95), db=-20, kind='forty-seven-up')
m.at(es('wind/gale', seed=291), V(15.0), db=-24, kind='five-hundred-feet')
# ---- the job: squeegee, ropes, bucket, sky ----
m.seq(wipe, list(np.arange(V(17.3), V(18.6), 0.45)), db=-24, kind='squeegee')
m.at(es('whoosh/rope', seed=29), V(18.8), db=-22, kind='ropes')
m.at(es('tick/metal', seed=29), V(19.0), db=-27, kind='rope-creak')
m.at(es('water/plop', seed=29), V(19.45), db=-22, kind='bucket')
m.at(es('shine/air', seed=29), V(20.15), db=-22, kind='sky')
# ---- then... a jolt; the platform comes loose; it drops ----
m.at(es('rise/tension', seed=29), V(20.9), db=-16, kind='then')
m.at(es('impact/metal', seed=29), V(21.65), db=-13, kind='jolt', layer='hit')
m.at(es('hit/metal', seed=29).lp(3000), V(21.7), db=-19, kind='jolt-ring')
m.at(es('metal/drop', seed=29).lp(2500), V(23.0), db=-21, kind='comes-loose')
m.at(es('whoosh_fast/whip', seed=29), V(23.4), db=-19, kind='loose')
m.at(es('fall/air', seed=291), V(24.6), db=-13, kind='drops', layer='hit')
m.at(es('whoosh_big/gust', seed=291), V(24.6), db=-17, kind='drops-gust')
m.at(es('downlifter/air_fall', seed=29), V(25.35), db=-15, kind='forty-seven-floors')
m.at(es('pro_whoosh_big/windy', seed=29), V(27.2), db=-18, kind='few-seconds')
m.swell(es('rise/reverse', seed=29), V(28.7), db=-15, kind='cut-before-ground')
m.at(es('impact/suck', seed=29), V(28.72), db=-17, kind='cut')
# ---- the rescuers reach the bottom; he's alive; the wreck ----
m.at(es('siren/pass', seed=29), V(28.8), db=-24, kind='siren')
m.seq(lambda i: es('step/concrete', seed=i % 4 + 1), list(np.arange(V(29.0), V(30.5), 0.28)), db=-25, kind='running')
m.at(es('heart/beat', seed=291), V(30.8), db=-18, kind='alive-heart')
m.at(es('sting/soft', seed=291), V(31.05), db=-16, kind='alive')
m.at(es('tick/metal', seed=291), V(32.5), db=-28, kind='wreck-settles')
# ---- rushed to the hospital; broken bones; critical condition ----
m.at(es('car_door/slam', seed=29).lp(3000), V(34.3), db=-22, kind='van-door')
m.at(es('car_engine/start', seed=29).lp(2500), V(34.5), db=-28, kind='van-engine')
m.at(es('siren/pass', seed=291), V(34.7), db=-20, kind='van-siren')
m.at(es('heartbeat/pulse', seed=29), V(35.8), db=-21, kind='bones')
m.at(es('rise/tension', seed=291), V(37.0), db=-18, kind='critical')
# ---- operation after operation; nine in one month ----
m.at(es('cloth/rustle', seed=29), V(38.9), db=-26, kind='drapes')
m.seq(lambda i: es('tap/glass', seed=i % 3 + 1).hp(1200), [V(39.3), V(39.8)], db=-28, kind='instruments')
m.seq(lambda i: es('pen/ballpoint', seed=i % 3 + 1), list(np.arange(V(40.45), V(41.6), 0.3)), db=-24, kind='calendar')
# ---- then, on Christmas Day, he speaks, for the first time since the fall ----
m.at(es('note/wind_chime', seed=29), V(42.1), db=-20, kind='then-christmas')
m.at(es('sparkle/magic', seed=29), V(42.6), db=-19, kind='christmas')
m.at(es('note/hand_bell', seed=29), V(42.75), db=-25, kind='christmas-bell')
m.at(es('sting/soft', seed=292), V(44.1), db=-15, kind='speaks')
m.at(es('heal/chime', seed=29), V(44.25), db=-21, kind='speaks-chime')
m.at(es('shine/air', seed=291), V(45.3), db=-23, kind='first-time')
m.at(es('shine/sweep', seed=29), V(48.0), db=-16, kind='miracle')
m.at(es('gem/sparkle', seed=29), V(48.1), db=-23, kind='miracle-sparkle')
# ---- so how did he survive? even he doesn't know; maybe he lay flat and rode it down ----
m.at(es('rise/tension', seed=292), V(48.85), db=-17, kind='how')
m.at(es('clock/tick', seed=29), V(50.9), db=-24, kind='doesnt-know')
m.at(es('swell/air', seed=29), V(51.75), db=-17, kind='dream')
m.at(es('whoosh/long', seed=29), V(53.6), db=-20, kind='rode-it-down')
m.at(es('wind/gale', seed=292), V(53.8), db=-27, kind='rode-wind')
# ---- the twist: window washers are taught exactly that ----
m.swell(es('rise/reverse', seed=291), V(55.5), db=-12, kind='suck', layer='hit')
m.at(es('impact/deep', seed=29), V(55.55), db=-9, kind='twist', layer='hit')
m.seq(lambda i: es('marker/whiteboard', seed=i % 3 + 1), [V(57.0), V(57.45), V(57.9)], db=-22, kind='board')
m.at(es('whoosh/deep', seed=291), V(59.8), db=-21, kind='if-it-falls')
m.at(es('cloth/rustle', seed=291), V(60.9), db=-22, kind='lie-down')
m.at(es('tick/metal', seed=292), V(61.6), db=-25, kind='hold-on')
# ---- would you work 47 floors up? tell me below; the loop ----
m.at(es('sting/soft', seed=293), V(62.5), db=-18, kind='would-you')
m.at(es('wind/gale', seed=293), V(63.2), db=-26, kind='would-you-wind')
m.at(es('ui_pop/soft', seed=291), V(64.85), db=-20, kind='tell-me')
m.at(es('whoosh/soft', seed=29), V(66.0), db=-22, kind='because')
m.swell(es('rise/air', seed=29), DUR - 0.02, db=-10, kind='loop-rise')

m.duck(sys.argv[1], bed_db=-8, shot_db=-3)


def _p(key, a, b, start, kw):
    q, oid = Q[key]
    return (q, oid, a, b, start, kw)


# wide 25-68 s (Days 7, 21 and 23 used 25-88, 25-95 and 25-84.4 s) and uplift 45-73 s (Day 26 used 45-80.2 s)
music_plan.PLAN.setdefault(29, {'pieces': [_p('wide', 0, 43.0, 25, IN), _p('uplift', 40.5, DUR, 45, OUT)],
                                'swell': (53.5, 59.5, 6)})
score(m, 29)
m.write(sys.argv[2], music_path=sys.argv[3] if len(sys.argv) > 3 else None)
