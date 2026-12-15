"""Day 21 (Saroo Brierley: lost on a train at five, home 25 years later through a satellite map) with REAL sounds:
Openverse (CC0) + earshot. Beds follow the place of each shot (the carriage: the train running, wheels on the joints;
the small station at dusk: crickets, a far crowd, a train idling; the big city: traffic, horns, voices; at night the
street quieter; the Tasmanian garden: birds and wind; his room at night: a quiet room, the laptop hum, a clock; the
map: a soft air pad; the plane over the clouds: the cabin; the home town lane: birds, voices, a far train).
One-shots sit on the picture events of ep21.js (the window bars, the brothers' laugh, the train horn, the wake, the
door step, the city horns, the woman's question, the ball, the lid, the keys and clicks, the circle, the pin, the
photo, the steps to the door, the hug).
Music: the Zelva bed (brain/zelva-music.md): a wide low bed through the search, the piano from the reunion on, one
+6 dB swell at ~78-86 % of the runtime. The brother's death is not voiced, shown or scored.
usage: python3 pipeline/three/sfx_real_ep21.py <voice.wav (placed)> <out fx wav> [music stem wav]"""
import os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'audio'))
from realsfx import Mix, es, ovx, shots_from, cuts_and_cards  # noqa: E402
import music_plan  # noqa: E402
from music_plan import score, Q, IN, OUT  # noqa: E402

DUR, O = 84.5, 0.3
V = lambda x: x + O
SETS, CARDS = shots_from(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'src', 'ep21.js'), DUR, O)
FS = {'source': 'freesound'}

m = Mix(DUR, seed=21)
# ---- real recordings (Openverse CC0), each with an earshot fallback ----
trainIn = ovx('train interior', id='4e757493-bb38-4af4-8b76-cfd8660bc8c1', fallback=es('train/pass', seed=21).lp(1400)).lp(2500)  # inside a running train
cabin = ovx('airplane cabin interior', id='4f938c61-e898-49a6-b55f-c0864228b5bc', fallback=es('space_hum/ship', seed=21).lp(500), **FS)
crowd = ovx('crowd murmur', id='9783c4b5-b89a-4cc8-ab1f-b8dc4f6259d3', fallback=es('cafe/busy', seed=21).lp(2500)).lp(3000)
# ---- earshot ----
city = es('city/distant', seed=21)
crick = es('night/crickets', seed=21).lp(5000)
birds = es('forest/morning', seed=21).lp(6000)
wind = es('wind/open', seed=21).lp(3000)
room = es('room_tone/quiet', seed=21)
fridge = es('fridge/hum', seed=21).lp(1200)
pad = es('pad/air', seed=21)
clock = es('clock/tick', seed=21).lp(5000)


def beds(s, st, light):
    if st == 'car': return [(trainIn, -11), (wind, -24)]
    if st == 'station':
        if 25 <= s < 27.5: return [(es('train/pass', seed=22).lp(2000), -12), (wind, -20)]
        return [(crick, -18), (crowd, -30), (city, -30), (room, -22)]
    if st == 'city':
        if light == 'cityNight': return [(city, -18), (crowd, -30), (crick, -28)]
        return [(city, -12), (crowd, -17)]
    if st == 'tas': return [(birds, -15), (wind, -24)]
    if st == 'room': return [(room, -11), (fridge, -26), (clock, -28)]
    if st == 'map': return [(pad, -20), (room, -18)]
    if st == 'air': return [(cabin, -12), (wind, -22)]
    if st == 'town':
        if light == 'townEve': return [(crick, -20), (birds, -28), (room, -20)]
        return [(birds, -16), (crowd, -24), (wind, -28)]
    return [(room, -12)]


for s, e, st, light in SETS:
    for clip, db in beds(s, st, light):
        m.bed(clip, V(max(s, -O)), V(e), db=db, fade=0.05, kind=f'bed:{st}/{light}')

cuts_and_cards(m, [s for s, e, st, l in SETS[1:] if s < 83], CARDS, V, seed=210)

# ---- hook: the boy at the barred window, the train running ----
m.at(es('impact/deep', seed=21).lp(700), V(-0.2), db=-13, kind='hook-thud')
m.at(es('train/horn', seed=21).lp(2500), V(0.4), db=-15, kind='horn-far')
m.at(es('tick/metal', seed=21), V(1.3), db=-20, kind='hand-on-bars')
# ---- the grown man, the laptop; his name ----
m.at(es('whoosh/soft', seed=21), V(3.0), db=-17, kind='to-room')
m.seq(lambda i: es('keyboard/laptop', seed=i + 1).lp(5000), list(np.arange(V(3.6), V(6.2), 0.33)), db=-22, kind='typing')
m.at(es('sting/soft', seed=21), V(7.75), db=-14, kind='name')
# ---- the town, 1986, the brothers ----
m.seq(lambda i: es('step/gravel', seed=i % 6 + 1).lp(4000), list(np.arange(V(9.2), V(11.4), 0.24)), db=-20, kind='running')
m.at(es('rooster/crow', seed=21).lp(4000), V(9.6), db=-26, kind='rooster')
m.at(es('bicycle_bell/ring', seed=21).trim(0, 1.0), V(10.6), db=-24, kind='bell')
m.at(es('whoosh/soft', seed=22), V(12.1), db=-18, kind='card-1986')
m.seq(lambda i: es('step/gravel', seed=i % 6 + 3).lp(3500), list(np.arange(V(11.7), V(13.4), 0.36)), db=-21, kind='walk')
m.at(es('laugh/crowd', seed=21).trim(0, 1.2).lp(4000), V(15.0), db=-24, kind='brothers-laugh')
# ---- asleep at the station; awake; alone ----
m.at(es('train/horn', seed=22).lp(1800), V(17.6), db=-22, kind='far-horn')
m.at(es('pad/air', seed=22), V(20.1), db=-16, kind='wake')
m.at(es('gasp/breath', seed=21).lp(5000), V(20.6), db=-20, kind='small-gasp')
m.swell(es('rise/air', seed=211), V(21.5), db=-14, kind='gone')
m.at(es('impact/deep', seed=22).lp(400), V(21.48), db=-14, kind='gone-hit')
# ---- into the train; across India ----
m.at(es('step/metal', seed=21), V(23.9), db=-16, kind='step-up')
m.at(es('tick/metal', seed=22), V(24.2), db=-18, kind='rail-grip')
m.at(es('train/horn', seed=23).lp(3000), V(25.3), db=-13, kind='departs')
# ---- Calcutta ----
m.at(es('whoosh/heavy', seed=21).lp(3000), V(27.4), db=-14, kind='whip-city')
m.seq(lambda i: es('car_horn/honk', seed=i + 1).lp(3500), [V(27.9), V(28.6), V(29.0)], db=-19, kind='horns')
m.at(es('whoosh/soft', seed=23), V(29.5), db=-17, kind='card-km')
m.at(es('whoosh_big/swell', seed=21).lp(2000), V(29.4), db=-16, kind='map-out')
m.at(es('car_horn/honk', seed=5).lp(3000), V(32.6), db=-24, kind='horn')
m.at(es('sting/soft', seed=22), V(35.7), db=-14, kind='ginestlay')
m.at(es('dog/small', seed=21).lp(3000), V(37.8), db=-27, kind='night-dog')
# ---- Australia; growing up; never forgets ----
m.at(es('shine/sweep', seed=21), V(38.8), db=-17, kind='new-family')
m.at(es('chirp/robin', seed=21), V(39.6), db=-22, kind='bird')
m.at(es('ball/kick', seed=21), V(41.5), db=-14, kind='kick')
m.at(es('ball/bounce', seed=21).lp(3000), V(42.9), db=-20, kind='ball')
m.at(es('note/felt_piano', seed=21), V(43.5), db=-20, kind='never-forgets')
# ---- the laptop, the guess, the circle ----
m.at(es('click/trackpad', seed=21), V(45.6), db=-14, kind='lid-open')
m.at(es('shine/sweep', seed=22).lp(5000), V(45.9), db=-19, kind='screen-light')
m.seq(lambda i: es('keyboard/laptop', seed=i + 9).lp(5000), list(np.arange(V(47.8), V(49.7), 0.29)), db=-21, kind='typing-2')
m.at(es('pencil/write', seed=21).lp(4000), V(50.3), db=-16, kind='circle-drawn')
m.at(es('sparkle/magic', seed=21).lp(5000), V(51.6), db=-22, kind='circle-closes')
# ---- night after night along the lines; 3 a.m. ----
m.seq(lambda i: es('click/trackpad', seed=i + 3), list(np.arange(V(52.6), V(55.0), 0.6)), db=-21, kind='clicks')
m.at(es('clock/ticktock', seed=21).lp(5000), V(55.3), db=-17, kind='3am')
m.at(es('sigh/person', seed=21).lp(4000), V(56.2), db=-22, kind='tired')
# ---- then one night: he sees it; the station, north, the town ----
m.at(es('click/mouse', seed=21), V(58.3), db=-15, kind='click')
m.swell(es('rise/reverse', seed=212), V(58.5), db=-12, kind='sees-it', layer='hit')
m.at(es('impact/deep', seed=23), V(58.55), db=-9, kind='sees-it-hit', layer='hit')
m.at(es('whoosh/soft', seed=24), V(59.5), db=-17, kind='to-station')
m.at(es('whoosh/airy', seed=21), V(61.4), db=-17, kind='north')
m.at(es('ui_pop/soft', seed=21), V(63.3), db=-12, kind='pin')
m.at(es('sting/reveal', seed=21), V(63.4), db=-15, kind='his-town')
# ---- February 2012, the flight, the street, the photo, his mother ----
m.at(es('pass/jet', seed=21).lp(2500), V(64.8), db=-16, kind='jet')
m.at(es('whoosh/soft', seed=25), V(65.0), db=-18, kind='card-2012')
m.at(es('cloth/rustle', seed=21).lp(3000), V(68.2), db=-18, kind='photo-out')
m.at(es('paper/card', seed=21), V(68.5), db=-17, kind='photo')
m.seq(lambda i: es('step/gravel', seed=i % 6 + 5).lp(3500), list(np.arange(V(70.2), V(72.1), 0.42)), db=-20, kind='walk-to-door')
m.at(es('door/creak', seed=21).lp(3000), V(71.3), db=-20, kind='door')
m.at(es('sting/soft', seed=23), V(72.3), db=-13, kind='mother')
m.at(es('cloth/rustle', seed=22).lp(2500), V(72.6), db=-16, kind='hug')
# ---- the twist: she never moved away ----
m.swell(es('rise/reverse', seed=213), V(74.6), db=-12, kind='suck', layer='hit')
m.at(es('impact/deep', seed=24), V(74.62), db=-7, kind='twist', layer='hit')
m.at(es('whoosh_big/reverse', seed=21), V(75.6), db=-16, kind='back-in-time')
m.at(es('train/horn', seed=24).lp(1200), V(76.6), db=-28, kind='far-train')
m.at(es('note/wind_chime', seed=21), V(78.6), db=-20, kind='so-he-could-find-her')
# ---- would you have kept looking? the loop back to the window ----
m.at(es('whoosh_big/swell', seed=22).lp(1500), V(81.0), db=-17, kind='map-wide')
m.at(es('train/pass', seed=25).lp(1800), V(82.2), db=-18, kind='back-to-train')
m.swell(es('rise/air', seed=214), DUR - 0.02, db=-9, kind='loop-rise')

m.duck(sys.argv[1], bed_db=-8, shot_db=-3)


def _p(key, a, b, start, kw):
    q, oid = Q[key]
    return (q, oid, a, b, start, kw)


# wide 25-88 s (Days 7, 13, 16, 17) and piano 10-40 s (Days 5, 11, 13, 15) lie inside ranges already used and checked
music_plan.PLAN.setdefault(21, {'pieces': [_p('wide', 0, 70.0, 25, IN), _p('piano', 67.0, DUR, 10, OUT)],
                                'swell': (66.0, 72.5, 6)})
score(m, 21)
m.write(sys.argv[2], music_path=sys.argv[3] if len(sys.argv) > 3 else None)
