"""Day 26 (Joan Ginther, Bishop, Texas: a $5.4 million lotto win in 1993, then scratch cards worth $2 million (2006),
$3 million (2008) and $10 million (2010), more than $20 million in all; reporters came, she gave no interviews; the
twist: two of the winning tickets came from the same little shop in her old hometown; nobody knows how, she never explained)
with REAL sounds: Openverse (CC0) + earshot. Beds follow the place of each shot (the little shop: a room tone, the
fridge hum, the ceiling fan; the main street: wind, cicadas, a far town; the 1993 living room: a room tone, the TV
draw and a soft crowd; her house: birds and a breeze). One-shots sit on the picture events of ep26.js (the door bell,
the coin on the cards, each win, the register, the paper, the reporters' cameras, the porch, the twist, the loop).
Facts only: no sound suggests a trick or a cheat; the ending stays open and quiet.
Music: the Zelva bed (brain/zelva-music.md): an emotional piano piece up to "Four wins", an uplifting piece from the
reporters on, one +6 dB swell at ~80 % of the runtime (the twist).
usage: python3 pipeline/three/sfx_real_ep26.py <voice.wav (placed)> <out fx wav> [music stem wav]"""
import os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'audio'))
from realsfx import Mix, es, ovx, shots_from, cuts_and_cards  # noqa: E402
import music_plan  # noqa: E402
from music_plan import score, Q, IN, OUT  # noqa: E402

DUR, O = 72.8, 0.3
V = lambda x: x + O
SETS, CARDS = shots_from(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'src', 'ep26.js'), DUR, O)
SETS.sort()

m = Mix(DUR, seed=26)
# ---- real recordings (Openverse CC0), each with an earshot fallback ----
crowd = ovx('crowd murmur', id='9783c4b5-b89a-4cc8-ab1f-b8dc4f6259d3', fallback=es('crowd/cheer', seed=26).lp(1500)).lp(6000)
cicadas = ovx('cicadas', id='635ca943-32b1-4067-844d-06690d2d24f5', fallback=es('forest/morning', seed=26)).lp(7000)
static = ovx('radio static', id='9882c390-e68f-4f43-b9fc-31c39b1ea292', fallback=es('rain/leaves', seed=26).hp(2000)).lp(6000)
# ---- earshot ----
birds = es('forest/morning', seed=26).lp(6000)
wind = es('wind/open', seed=26)
room = es('room_tone/quiet', seed=26)
hum = es('fridge/hum', seed=26).lp(500)
fan = es('helicopter/rotor', seed=26).lp(260)  # the slow ceiling fan: a rotor far down in pitch-colour
town = es('city/distant', seed=26)


def beds(s, st, light):
    if st == 'store': return [(room, -14), (hum, -27), (fan, -34), (town, -38)]
    if st == 'town':
        if light == 'townEve': return [(wind, -25), (cicadas, -27), (town, -32)]
        return [(wind, -26), (cicadas, -31), (town, -30), (birds, -36)]
    if st == 'tvroom': return [(room, -14), (static, -33), (crowd, -33), (hum, -31)]
    if st == 'house':
        if light == 'houseEve': return [(cicadas, -26), (wind, -30), (birds, -40)]
        return [(birds, -21), (wind, -29)]
    return [(room, -14)]


for s, e, st, light in SETS:
    for clip, db in beds(s, st, light):
        m.bed(clip, V(max(s, -O)), V(e), db=db, fade=0.05, kind=f'bed:{st}/{light}')

cuts_and_cards(m, [s for s, e, st, l in SETS[1:] if s < 71], CARDS, V, seed=260)

scr = lambda i: es('pencil/write', seed=i % 4 + 1).hp(900)  # the coin on the silver
win = lambda t, seed, db=-16: (m.at(es('sparkle/magic', seed=seed), V(t), db=db, kind='win'),
                               m.at(es('coin/bright', seed=seed), V(t + 0.05), db=db - 4, kind='win-coin'))
# ---- hook: the card on the counter; not once... but four times ----
m.at(es('sting/reveal', seed=26), V(0.1), db=-13, kind='hook-sting', layer='hit')
m.seq(scr, list(np.arange(V(0.25), V(1.4), 0.2)), db=-24, jitter_st=1.0, kind='hook-scratch')
m.at(es('rise/tension', seed=26), V(1.6), db=-17, kind='not-once')
m.seq(lambda i: es('paper/card', seed=i % 3 + 1), [V(2.75), V(3.15), V(3.5), V(3.85)], db=-19, jitter_st=1.0, kind='four-cards')
m.at(es('sting/soft', seed=26), V(4.45), db=-16, kind='name')
# ---- Bishop, Texas: the main street, the girl at the fence; walking to the shop ----
m.at(es('car_horn/honk', seed=26).lp(2500), V(6.4), db=-31, kind='truck-far')
m.seq(lambda i: es('step/concrete', seed=i % 4 + 1), list(np.arange(V(7.4), V(9.0), 0.42)), db=-27, kind='walk')
# ---- 1993: the TV draw; five point four million; the yearly payments ----
m.at(es('click/soft', seed=26), V(9.2), db=-20, kind='tv-on')
m.seq(lambda i: es('pop/soft', seed=i % 5 + 1).hp(1500), list(np.arange(V(11.0), V(13.4), 0.45)), db=-24, jitter_st=1.0, kind='balls')
m.at(es('gasp/breath', seed=26).lp(4000), V(12.4), db=-24, kind='gasp')
win(13.65, 26)
m.at(es('crowd/cheer', seed=26).lp(3000), V(13.9), db=-27, kind='tv-crowd')
m.at(es('paper/page', seed=26), V(16.2), db=-21, kind='slip')
m.at(es('door/open', seed=26).lp(3500), V(16.3), db=-27, kind='mailbox-lid')
m.at(es('paper/card', seed=261), V(17.0), db=-23, kind='envelope')
m.at(es('note/wind_chime', seed=26), V(18.5), db=-24, kind='lifetime')
# ---- thirteen years later; 2006: a scratch card, two million ----
m.at(es('whoosh/soft', seed=26), V(21.45), db=-18, kind='years')
m.at(es('bell/shop', seed=26), V(23.6), db=-20, kind='door-bell')
m.seq(scr, list(np.arange(V(24.4), V(25.3), 0.18)), db=-21, jitter_st=1.0, kind='scratch-1')
win(25.42, 261)
m.at(es('cash_register/open', seed=26), V(26.3), db=-22, kind='register')
# ---- 2008: another scratch card, three million ----
m.at(es('bell/shop', seed=261), V(27.3), db=-21, kind='door-bell')
m.seq(scr, list(np.arange(V(28.1), V(29.2), 0.18)), db=-21, jitter_st=1.0, kind='scratch-2')
win(29.36, 262)
m.at(es('laugh/person', seed=3).hp(400), V(29.9), db=-27, kind='joy')
# ---- then... the big one: 2010, a fifty-dollar card, ten million ----
m.at(es('rise/tension', seed=261), V(30.6), db=-15, kind='the-big-one')
m.at(es('bell/shop', seed=262), V(32.5), db=-21, kind='door-bell')
m.at(es('heart/beat', seed=26), V(33.3), db=-21, kind='heart')
m.seq(scr, list(np.arange(V(33.4), V(35.1), 0.17)), db=-20, jitter_st=1.0, kind='scratch-3')
m.swell(es('riser/rush', seed=26), V(35.2), db=-15, kind='to-ten', layer='hit')
win(35.22, 263, db=-14)
m.at(es('impact/deep', seed=26).lp(900), V(35.25), db=-16, kind='ten-million', layer='hit')
# ---- four wins; more than twenty million ----
m.seq(lambda i: es('stamp/press', seed=i % 3 + 1).lp(3000), [V(37.0), V(37.25), V(37.5), V(37.75)], db=-21, jitter_st=0, kind='four')
m.at(es('shine/sweep', seed=26), V(37.6), db=-17, kind='twenty-million')
# ---- people could hardly believe it; four is unheard of ----
m.at(es('paper/page', seed=261), V(40.9), db=-22, kind='newspaper')
m.at(es('crowd/cheer', seed=261).lp(1200), V(41.0), db=-30, kind='murmur')
m.at(es('sting/soft', seed=261), V(44.3), db=-17, kind='unheard')
# ---- reporters came to Bishop; newspapers; she didn't give interviews ----
m.at(es('car_door/slam', seed=26).lp(3000), V(46.1), db=-23, kind='van')
m.seq(lambda i: es('shutter/dslr', seed=i % 3 + 1), [V(46.4), V(46.7), V(47.0)], db=-23, jitter_st=1.0, kind='cameras')
m.at(es('paper/page', seed=262), V(47.3), db=-21, kind='the-paper')
m.seq(lambda i: es('shutter/dslr', seed=i % 3 + 1), [V(50.5), V(50.9), V(51.6)], db=-25, jitter_st=1.0, kind='cameras-gate')
m.at(es('door/close', seed=26).lp(3000), V(52.6), db=-21, kind='door-closes')
m.at(es('drink/pour', seed=26).lp(2500), V(53.5), db=-27, kind='watering')
# ---- the twist: the same little shop ----
m.swell(es('rise/reverse', seed=26), V(55.8), db=-12, kind='suck', layer='hit')
m.at(es('impact/deep', seed=261), V(55.85), db=-9, kind='twist', layer='hit')
m.at(es('bell/shop', seed=263), V(57.3), db=-19, kind='same-shop')
m.at(es('paper/card', seed=262), V(58.0), db=-22, kind='two-cards')
m.at(es('note/wind_chime', seed=261), V(60.5), db=-23, kind='hometown')
# ---- so how did she do it? nobody knows; she never said ----
m.at(es('rise/tension', seed=262), V(62.5), db=-17, kind='how')
m.seq(lambda i: es('floor/creak', seed=i % 3 + 1).lp(2500), [V(63.2), V(64.4)], db=-27, kind='rocking-chair')
m.at(es('clock/tick', seed=26), V(64.3), db=-24, kind='nobody-knows')
m.at(es('sting/soft', seed=262), V(66.5), db=-18, kind='would-you')
m.seq(scr, list(np.arange(V(67.0), V(67.8), 0.2)), db=-25, jitter_st=1.0, kind='scratch-loop')
m.at(es('ui_pop/soft', seed=26), V(68.8), db=-20, kind='tell-me')
m.swell(es('rise/air', seed=26), DUR - 0.02, db=-10, kind='loop-rise')

m.duck(sys.argv[1], bed_db=-8, shot_db=-3)


def _p(key, a, b, start, kw):
    q, oid = Q[key]
    return (q, oid, a, b, start, kw)


# piano 0-40.2 s (Days 3, 5 and 7 used 0-15, 10-40.2 and 20-37.6 s) and uplift 45-80 s (Day 6 used 80-117.7, Day 4 45-69.7 s)
music_plan.PLAN.setdefault(26, {'pieces': [_p('piano', 0, 40.2, 0, IN), _p('uplift', 37.6, DUR, 45, OUT)],
                                'swell': (54.0, 60.0, 6)})
score(m, 26)
m.write(sys.argv[2], music_path=sys.argv[3] if len(sys.argv) > 3 else None)
