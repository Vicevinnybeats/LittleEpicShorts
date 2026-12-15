"""Day 22 (Shackleton and the Endurance, 1914-16; the wreck found in 2022) with REAL sounds: Openverse (CC0) + earshot.
Beds follow the place of each shot (the pack ice: a cold wind, the ice creaking; the open polar sea: surf and wind; the
storm on the James Caird: the rough sea, a gale and rain; Elephant Island: surf on rocks, wind, gulls far off; South
Georgia: wind over the snow; the whaling station: the harbour, gulls, wind; the deep: a low underwater hum). One-shots sit
on the picture events of ep22.js (the hull groaning in the ice, the men lined up, the ship sailing south, the ice closing,
the wood cracking, the ship going under, the tents, the crack in the night, rowing, the first land, the tiny boat, the
storm, the days, the wrong side, the walk, the whistle, the rescue, the twist down in the deep, the name on the stern, the
loop). Music: the Zelva bed (brain/zelva-music.md): a dark low drone from the hook to the rescue, an uplifting orchestral
piece from the rescue on, one +6 dB swell at ~75-85 % of the runtime.
usage: python3 pipeline/three/sfx_real_ep22.py <voice.wav (placed)> <out fx wav> [music stem wav]"""
import os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'audio'))
from realsfx import Mix, es, ovx, shots_from, cuts_and_cards  # noqa: E402
import music_plan  # noqa: E402
from music_plan import Q, IN, OUT, score  # noqa: E402

DUR, O = 81.5, 0.3
V = lambda x: x + O
SETS, CARDS = shots_from(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'src', 'ep22.js'), DUR, O)

m = Mix(DUR, seed=22)
# ---- real recordings (Openverse CC0), each with an earshot fallback ----
stormsea = ovx('storm sea waves', id='8f5c94d4-9e81-4277-b1b5-5c218bc440f8', fallback=es('waves/rocks', seed=22))
gullsR = ovx('seagulls', id='6d2d138c-3c0d-4acf-9b6e-2dafead5d988', fallback=es('wings/flap', seed=22)).lp(6000)
under = ovx('underwater', id='00f4549f-7eff-4ff5-9975-516491615a34', fallback=es('bubble/rise', seed=22).lp(800))
# ---- earshot ----
surf = es('waves/sand', seed=22).lp(3000)
rocks = es('waves/rocks', seed=22).lp(2500)
wind = es('wind/open', seed=22)
gale = es('wind/gale', seed=22)
rain = es('rain/water', seed=22).lp(5000)
creak = es('rumble/quake', seed=22).lp(300)
hum = es('space_hum/ship', seed=22).lp(300)


def beds(st, light):
    if st == 'deep': return [(under, -16), (hum, -20)]
    if st == 'ice':
        if light == 'night': return [(wind, -20), (creak, -24)]
        return [(wind, -18), (gale, -28), (creak, -26)]
    if st == 'georgia':
        if light == 'moon': return [(gale, -20), (wind, -24)]
        return [(wind, -18), (gale, -28)]
    if st == 'station': return [(surf, -24), (wind, -26), (gullsR, -28)]
    if st == 'island': return [(rocks, -18), (wind, -22), (gullsR, -30)]
    if light == 'storm': return [(stormsea, -10), (gale, -14), (rain, -18)]
    if light == 'grey': return [(stormsea, -20), (wind, -22)]
    return [(surf, -20), (wind, -24), (gullsR, -32)]


for s, e, st, light in SETS:
    for clip, db in beds(st, light):
        m.bed(clip, V(max(s, -O)), V(e), db=db, fade=0.05, kind=f'bed:{st}/{light}')

cuts_and_cards(m, sorted([s for s, e, st, l in SETS[1:] if s < 78.0]), CARDS, V, seed=220)

# ---- hook: the ship in the ice, 28 men, every one came home ----
m.at(es('rumble/quake', seed=22).lp(500), V(-0.2), db=-12, kind='ice-grinds')
m.at(es('metal/drop', seed=22).lp(900), V(0.5), db=-16, kind='hull-groans')
m.at(es('whoosh/heavy', seed=22), V(1.3), db=-14, kind='to-wide')
m.at(es('note/felt_piano', seed=22), V(2.35), db=-20, kind='28-men')
m.swell(es('rise/reverse', seed=221), V(5.3), db=-12, kind='came-home-suck', layer='hit')
m.at(es('impact/suck', seed=22), V(5.32), db=-12, kind='came-home')
# ---- 1915, Antarctica, the Endurance sails south ----
m.at(es('ship_horn/blast', seed=22).lp(800), V(7.9), db=-20, kind='far-horn')
m.at(es('whoosh/deep', seed=22), V(9.1), db=-15, kind='to-sea-wide')
m.at(es('cloth/rustle', seed=22).lp(3000), V(10.2), db=-20, kind='sails')
m.at(es('sting/soft', seed=22), V(11.4), db=-14, kind='name')
m.at(es('shine/sweep', seed=22), V(14.0), db=-18, kind='first-across')
# ---- the sea freezes, the ice squeezes, the wood cracks, the ship sinks ----
m.at(es('pad/air', seed=22), V(17.1), db=-18, kind='sea-freezes')
m.at(es('note/wind_chime', seed=22), V(19.5), db=-22, kind='months')
m.swell(es('riser/dark', seed=22), V(20.4), db=-14, kind='dread')
m.at(es('rumble/quake', seed=23).lp(600), V(21.45), db=-10, kind='ice-squeezes')
m.seq(lambda i: (es('break/crate', seed=i + 22) if i != 1 else es('ice/crack', seed=22)), [V(23.55), V(23.95), V(24.4)], db=-10, kind='wood-cracks')
m.at(es('impact/deep', seed=22), V(23.6), db=-12, kind='crack-hit', layer='hit')
m.at(es('rumble/quake', seed=24).lp(400), V(24.95), db=-9, kind='ship-sinks')
m.at(es('splash/big', seed=22).lp(1500), V(25.6), db=-14, kind='slips-under')
# ---- the camp on the ice, the crack in the night ----
m.at(es('cloth/rustle', seed=23).lp(3500), V(28.7), db=-18, kind='tent-flap')
m.at(es('fire/small', seed=22).lp(3000), V(26.4), db=-26, kind='stove')
m.swell(es('riser/tension', seed=22), V(29.4), db=-16, kind='crack-tension')
m.at(es('thunder/crack', seed=22).lp(1800), V(29.65), db=-10, kind='ice-cracks', layer='hit')
m.at(es('splash/small', seed=22).lp(1500), V(31.0), db=-16, kind='water-in-crack')
# ---- months later: the boats, rowing, the first land ----
m.seq(lambda i: es('splash/small', seed=i % 4 + 1).lp(2500), list(np.arange(V(35.5), V(37.0), 0.75)), db=-19, kind='oars')
m.at(es('land/wood', seed=22).lp(2200), V(37.2), db=-14, kind='bow-on-beach')
m.at(es('sting/reveal', seed=22), V(37.1), db=-14, kind='first-land', layer='hit')
m.at(es('gasp/breath', seed=22), V(37.9), db=-18, kind='kneels')
m.at(es('pad/air', seed=23), V(39.95), db=-17, kind='nobody-looks')
# ---- the tiny boat, 1,300 km, the storm, 16 days ----
m.at(es('shine/sweep', seed=23), V(42.15), db=-18, kind='decision')
m.at(es('whoosh/rope', seed=22).lp(3000), V(44.0), db=-18, kind='push-off')
m.at(es('thunder/crack', seed=23), V(45.55), db=-8, kind='storm', layer='hit')
m.seq(lambda i: es('splash/big', seed=i + 22).lp(2000), [V(46.4), V(47.6), V(48.6)], db=-14, kind='waves-over')
m.seq(lambda i: es('note/felt_piano', seed=i + 22), [V(49.4), V(49.85), V(50.3)], db=-21, jitter_st=0, kind='days')
# ---- the wrong side, the mountains, 36 hours, the whistle ----
m.at(es('land/wood', seed=23).lp(2200), V(50.9), db=-15, kind='caird-lands')
m.at(es('sting/soft', seed=23), V(52.4), db=-16, kind='wrong-side')
m.seq(lambda i: es('step/snow', seed=i % 5 + 1), list(np.arange(V(54.1), V(58.8), 0.55)), db=-20, kind='walk-in-snow')
m.at(es('breath/pant', seed=22), V(57.2), db=-20, kind='36-hours')
m.at(es('ship_horn/blast', seed=23).lp(1800), V(59.0), db=-12, kind='the-whistle', layer='hit')
m.at(es('gasp/breath', seed=23), V(59.6), db=-18, kind='they-hear')
m.at(es('ship_horn/blast', seed=24).lp(1500), V(60.5), db=-14, kind='whistle-again')
# ---- the rescue: all 22 alive, not one man lost ----
m.at(es('sting/reveal', seed=23), V(61.8), db=-12, kind='rescue', layer='hit')
m.at(es('crowd/cheer', seed=22).lp(3000), V(64.3), db=-20, kind='men-cheer')
m.seq(lambda i: es('splash/small', seed=i % 4 + 2).lp(2500), list(np.arange(V(62.2), V(64.0), 0.8)), db=-21, kind='rowboat-oars')
m.at(es('pad/warm', seed=22), V(66.55), db=-16, kind='not-one-lost')
# ---- the twist: 2022, 3 km down, her name ----
m.swell(es('rise/reverse', seed=223), V(68.2), db=-11, kind='twist-suck', layer='hit')
m.at(es('impact/deep', seed=23), V(68.27), db=-8, kind='twist', layer='hit')
m.at(es('whoosh_big/reverse', seed=22), V(68.35), db=-15, kind='dive')
m.at(es('bubble/rise', seed=22), V(69.4), db=-18, kind='sub-descends')
m.at(es('blip/soft', seed=22).lp(1500), V(70.9), db=-16, kind='sonar')
m.at(es('blip/soft', seed=23).lp(1500), V(72.5), db=-18, kind='sonar-2')
m.at(es('shine/sweep', seed=24), V(73.85), db=-16, kind='almost-perfect')
m.at(es('note/wind_chime', seed=23), V(74.95), db=-18, kind='her-name')
# ---- would you have followed him? the loop back to the ice ----
m.at(es('whoosh/heavy', seed=23), V(76.5), db=-12, kind='back-to-ice')
m.at(es('rumble/quake', seed=25).lp(500), V(78.3), db=-14, kind='loop-ice')
m.swell(es('rise/air', seed=224), DUR - 0.02, db=-9, kind='loop-rise')

m.duck(sys.argv[1], bed_db=-8, shot_db=-3)


def _p(key, a, b, start, kw):
    q, oid = Q[key]
    return (q, oid, a, b, start, kw)


# 'thriller' from 405 s (Day 1: 405-479) and 'spirit' from 40 s (Day 8: 40-95) lie inside ranges already used and checked
music_plan.PLAN.setdefault(22, {'pieces': [_p('thriller', 0, 64.0, 405, IN), _p('spirit', 61.0, DUR, 40, OUT)],
                                'swell': (63.0, 69.5, 6)})
score(m, 22)
m.write(sys.argv[2], music_path=sys.argv[3] if len(sys.argv) > 3 else None)
