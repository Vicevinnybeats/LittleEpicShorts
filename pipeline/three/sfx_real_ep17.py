"""Day 17 (Jimmie Smith, the $24 million ticket forgotten in an old shirt, New York / New Jersey, 2016-2017) with REAL
sounds: Openverse (CC0) + earshot. Beds follow the place of each shot (his living room: a quiet room tone and the lamp;
the TV nights: the set's hum and soft static; the dark closet: a closed, low room; the corner shop: the fridge hum and the
street through the door; New York: the city street; his New Jersey street: birds, wind, the seasons; the claims office:
a hushed room with keyboards). One-shots sit on the picture events of ep17.js (the stack pulled from the pocket, the
closet door, the porch door and the steps, the pencil marks, the shop bell, the ticket over the counter, the pocket,
the hanger on the rail, the newspaper, the clock, the remote, the walk to the closet, the stack in the palm, the numbers
matching one by one, the claim, the twist). Music: the Zelva bed (brain/zelva-music.md): a curious low ambient piece
up to the find, an emotional piano from the match on, one +6 dB swell at ~70-80 % of the runtime.
usage: python3 pipeline/three/sfx_real_ep17.py <voice.wav (placed)> <out fx wav> [music stem wav]"""
import os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'audio'))
from realsfx import Mix, es, ovx, shots_from, cuts_and_cards  # noqa: E402
import music_plan  # noqa: E402
from music_plan import score, Q, IN, OUT  # noqa: E402

DUR, O = 71.4, 0.3
V = lambda x: x + O
SETS, CARDS = shots_from(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'src', 'ep17.js'), DUR, O)
SETS.append((29.6, 31.5, 'nj', 'winter'))  # the winter -> spring shot (its light is a function, not a name)
SETS.sort()

m = Mix(DUR, seed=17)
# ---- real recordings (Openverse CC0), each with an earshot fallback ----
static = ovx('radio static', id='9882c390-e68f-4f43-b9fc-31c39b1ea292', fallback=es('fridge/hum', seed=18)).bp(300, 2500)  # the TV set
murmur = ovx('crowd murmur', id='9783c4b5-b89a-4cc8-ab1f-b8dc4f6259d3', fallback=es('city/distant', seed=18)).lp(2500)  # people far off
beeps = ovx('warning alarm beep', id='a8d6c208-769b-4c2b-aab3-6f72aa63678a', fallback=es('countdown/beep', seed=17)).lp(3000)
# ---- earshot ----
room = es('room_tone/quiet', seed=17)
fridge = es('fridge/hum', seed=17)
city = es('city/street', seed=17)
cityfar = es('city/distant', seed=17)
birds = es('forest/morning', seed=17).lp(6000)
wind = es('wind/open', seed=17)
office = es('keyboard/desktop', seed=17).lp(4000)
hum = es('fridge/hum', seed=17).lp(400)


def beds(s, st, light):
    if st == 'home':
        if light == 'tv': return [(room, -14), (static, -32), (hum, -30)]
        if light == 'memory': return [(room, -16), (static, -34)]
        if light == 'closetDim': return [(room, -15), (hum, -28)]
        if light == 'closet': return [(room, -13), (hum, -32)]
        return [(room, -13), (cityfar, -32)]
    if st == 'shop': return [(fridge, -18), (room, -16), (cityfar, -28)]
    if st == 'street': return [(city, -13), (murmur, -26)]
    if st == 'nj':
        if light == 'autumn': return [(wind, -16), (birds, -28)]
        if light == 'winter': return [(wind, -13)]
        return [(birds, -18), (wind, -24), (cityfar, -34)]
    if st == 'claims':
        if light == 'officeNight': return [(hum, -18), (room, -18)]
        return [(office, -18), (room, -16), (murmur, -32)]
    return [(room, -14)]


for s, e, st, light in SETS:
    for clip, db in beds(s, st, light):
        m.bed(clip, V(max(s, -O)), V(e), db=db, fade=0.05, kind=f'bed:{st}/{light}')

cuts_and_cards(m, [s for s, e, st, l in SETS[1:] if s < 70], CARDS, V, seed=170)

# ---- hook: the stack out of the old shirt pocket; his face; the closet door slides shut ----
m.at(es('impact/deep', seed=17).lp(700), V(-0.2), db=-13, kind='hook-thud')
m.at(es('paper/page', seed=17), V(0.15), db=-14, kind='stack-out', layer='hit')
m.at(es('cloth/rustle', seed=17), V(0.0), db=-18, kind='shirt')
m.at(es('sting/reveal', seed=17), V(1.2), db=-12, kind='shock', layer='hit')
m.at(es('door/slide', seed=17), V(2.6), db=-14, kind='closet-shut')
m.at(es('thump/door', seed=17).lp(900), V(3.7), db=-16, kind='door-home')
# ---- Jimmie Smith, the porch, the steps, the street; the corner shop, the pencil ----
m.at(es('sting/soft', seed=17), V(4.4), db=-15, kind='name')
m.at(es('door/close', seed=17).lp(3000), V(4.5), db=-18, kind='front-door')
m.seq(lambda i: es('step/wood', seed=i % 6 + 1).lp(3000), list(np.arange(V(4.8), V(6.0), 0.45)), db=-20, kind='porch-steps')
m.seq(lambda i: es('step/concrete', seed=i % 6 + 1).lp(3000), list(np.arange(V(6.3), V(8.4), 0.42)), db=-21, kind='path-steps')
m.at(es('bell/shop', seed=17), V(8.55), db=-17, kind='shop-bell')
m.seq(lambda i: es('pencil/write', seed=i + 1), [V(9.0), V(9.7), V(10.6), V(11.3), V(11.9), V(12.5)], db=-15, jitter_st=0.2, kind='marks')
# ---- May 2016, New York: buys the ticket, the pocket, out into the street ----
m.at(es('car_horn/honk', seed=17).lp(3000), V(13.4), db=-26, kind='city-horn')
m.seq(lambda i: es('step/concrete', seed=i % 6 + 3).lp(3000), list(np.arange(V(13.0), V(14.4), 0.4)), db=-21, kind='walk-to-shop')
m.at(es('cash_register/open', seed=17).lp(5000), V(14.7), db=-19, kind='register')
m.at(es('paper/card', seed=171), V(15.4), db=-15, kind='ticket-handover')
m.at(es('cloth/rustle', seed=171), V(16.6), db=-16, kind='pocket')
m.at(es('bell/shop', seed=171), V(17.75), db=-19, kind='shop-bell-out')
m.at(es('whoosh/soft', seed=17), V(18.0), db=-20, kind='forgets')
# ---- the shirt into the closet; life goes on; a jackpot waiting, nobody claims it ----
m.at(es('metal/drop', seed=17).hp(1500).lp(6000), V(19.9), db=-22, kind='hanger-on-rail')
m.at(es('cloth/rustle', seed=172), V(19.4), db=-18, kind='shirt-hung')
m.at(es('paper/page', seed=172), V(21.2), db=-17, kind='newspaper')
m.at(es('drone/dark', seed=17).lp(700), V(22.4), db=-20, kind='waiting')
m.at(es('shine/sweep', seed=17), V(24.7), db=-17, kind='the-ticket-in-the-dark')
m.seq(lambda i: es('clock/tick', seed=17), [V(26.4 + 0.5 * k) for k in range(4)], db=-22, jitter_st=0, kind='office-clock')
# ---- days, months; the leaves, the snow, spring ----
m.at(es('wind/open', seed=171), V(28.3), db=-18, kind='autumn-gust')
m.at(es('whoosh_big/swell', seed=17).lp(1500), V(29.5), db=-17, kind='months')
m.at(es('note/wind_chime', seed=17), V(30.6), db=-22, kind='spring')
# ---- May 2017: the news, the clock, Jimmie stops ----
m.at(es('click/soft', seed=17), V(31.6), db=-18, kind='remote')
m.at(es('sting/soft', seed=171), V(35.0), db=-18, kind='numbers-on-tv')
m.seq(lambda i: es('clock/tick', seed=18), [V(36.6 + 0.33 * k) for k in range(5)], db=-17, jitter_st=0, kind='time-almost-up')
m.at(es('rise/tension', seed=17), V(38.2), db=-15, kind='stops', layer='hit')
m.at(es('heart/beat', seed=17), V(38.5), db=-18, kind='heart')
m.swell(es('rise/reverse', seed=171), V(39.7), db=-14, kind='wait-last-may', layer='hit')
# ---- to the closet: the door, the old shirt, the pocket, the stack ----
m.seq(lambda i: es('step/floorboard', seed=i % 6 + 1).lp(3000), list(np.arange(V(41.2), V(42.4), 0.38)), db=-19, kind='to-closet')
m.at(es('door/slide', seed=171), V(42.45), db=-14, kind='closet-open')
m.at(es('cloth/rustle', seed=173), V(43.6), db=-14, kind='fingers-in-pocket')
m.at(es('paper/page', seed=173), V(44.6), db=-13, kind='the-stack', layer='hit')
m.at(es('sting/reveal', seed=171), V(44.7), db=-13, kind='never-checked')
m.at(es('paper/card', seed=172), V(46.7), db=-16, kind='one-ticket')
# ---- the numbers match, one by one ----
for k in range(6): m.at(es('coin/bright', seed=17 + k).pitch(k), V(50.12 + (k + 0.5) * 2.24 / 7.5), db=-17, kind='match')
m.at(es('rise/hit', seed=17), V(51.7), db=-11, kind='all-match', layer='hit')
# ---- the claims office: the walk in, the hand-over, WINNER, the twist ----
m.at(es('door/open', seed=17).lp(4000), V(52.4), db=-17, kind='office-door')
m.seq(lambda i: es('step/tile', seed=i % 6 + 1).lp(3000), list(np.arange(V(52.6), V(55.2), 0.42)), db=-20, kind='office-steps')
m.at(es('paper/card', seed=173), V(55.6), db=-14, kind='claim-ticket')
m.at(es('stamp/press', seed=17), V(56.6), db=-15, kind='stamp')
m.at(es('applause/audience', seed=17).lp(3500), V(56.9), db=-28, kind='office-claps')
m.swell(es('rise/reverse', seed=172), V(57.92), db=-11, kind='suck', layer='hit')
m.at(es('impact/deep', seed=171), V(57.92), db=-7, kind='twist', layer='hit')
m.at(es('laugh/person', seed=17), V(58.0), db=-20, kind='laugh')
# ---- the one news report; without it, the shirt in the dark; spring, the shirt held up; the loop ----
m.at(es('whoosh_big/reverse', seed=17), V(58.4), db=-15, kind='back-to-that-night')
m.at(es('drone/dark', seed=171).lp(600), V(62.4), db=-19, kind='what-if')
m.at(es('door/slide', seed=172), V(63.8), db=-15, kind='door-shuts')
m.at(es('thump/door', seed=171).lp(900), V(64.9), db=-15, kind='door-closed')
m.at(es('cloth/rustle', seed=174), V(65.5), db=-15, kind='shirt-up')
m.at(es('swell/air', seed=17), V(68.6), db=-17, kind='back-to-closet')
m.swell(es('rise/air', seed=174), DUR - 0.02, db=-9, kind='loop-rise')

m.duck(sys.argv[1], bed_db=-8, shot_db=-3)


def _p(key, a, b, start, kw):
    q, oid = Q[key]
    return (q, oid, a, b, start, kw)


# wide 25-77 s (Day 7 used 25-88 s) and piano 15-38 s (Day 5 used 10-40 s) lie inside ranges already used and checked
music_plan.PLAN.setdefault(17, {'pieces': [_p('wide', 0, 51.5, 25, IN), _p('piano', 48.5, DUR, 15, OUT)],
                                'swell': (51.5, 57.5, 6)})
score(m, 17)
m.write(sys.argv[2], music_path=sys.argv[3] if len(sys.argv) > 3 else None)
