"""Day 13 (the ring on the carrot, Lena Pahlsson, Mora, Sweden 1995/2011) with REAL sounds: Openverse (CC0) + earshot.
Beds follow the place of each shot (the farmhouse kitchen with the wood stove and the clock, the rebuild, the farm in
autumn with geese and wind in the birches, the winter dusk and night, the spring garden, the soil cutaway, the
goldsmith); one-shots sit on the picture events of ep13.js (the ring on the saucer, the carrot coming up, the rolling
pin, the ring slid off and put down, "gone", the search: drawers, plates, a torch, the rebuild: hammer and boards,
"nothing", the glint in the soil, the seasons, the harvest, the throw, the shine, the reveal, the flashback: the ring
into the peels, steps in the snow, the bowl tipped on the compost, the wheelbarrow in spring, the twist, the knuckle,
the goldsmith's mandrel). Music: the Zelva bed (brain/zelva-music.md): a wide, quiet mystery under the loss and the
search, an emotional piano from the shine on, one +6 dB swell at ~70-80 % of the runtime.
usage: python3 pipeline/three/sfx_real_ep13.py <voice.wav (placed)> <out fx wav> [music stem wav]"""
import os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'audio'))
from realsfx import Mix, es, ovx, shots_from, cuts_and_cards  # noqa: E402
import music_plan  # noqa: E402
from music_plan import score, Q, IN, OUT  # noqa: E402

DUR, O = 78.8, 0.3
V = lambda x: x + O
SETS, CARDS = shots_from(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'src', 'ep13.js'), DUR, O)
FS = {'source': 'freesound'}

m = Mix(DUR, seed=13)
# ---- real recordings (Openverse CC0), each with an earshot fallback ----
geese = ovx('canada geese', id='ac2e9c97-86e0-4fbe-98d7-bcfd47a94ae4', fallback=es('duck/quack', seed=13).pitch(-5), **FS).lp(5000)  # geese over the farm (October)
lake = ovx('river water lapping', id='47f4ec5a-c682-49cc-af6d-ad980719d972', fallback=es('waves/pebbles', seed=13), **FS).lp(2500)  # the lake shore
# ---- earshot ----
room = es('room_tone/quiet', seed=13)
stove = es('fire/small', seed=13).lp(3000)
clock = es('clock/tick', seed=13)
wind_w = es('wind/window', seed=13)
wind_t = es('wind/trees', seed=13)
wind_o = es('wind/open', seed=13)
deep = es('wind/open', seed=14).lp(260)
birds = es('forest/morning', seed=13)
heart = es('heart/beat', seed=13)


def beds(s, st, light):
    if st == 'kitchen':
        if light == 'reno': return [(room, -12), (wind_w, -24)]
        if light == 'kitchen11': return [(room, -12), (clock, -24), (wind_t, -30)]
        return [(room, -12), (stove, -20), (clock, -25)]
    if st == 'farm':
        if light == 'autumn': return [(wind_t, -15), (geese, -25), (lake, -30)]
        if light == 'dusk': return [(wind_o, -14), (wind_w, -24)]
        if light == 'night': return [(wind_o, -15), (deep, -20)]
        if light == 'spring': return [(birds, -14), (wind_t, -24)]
        return [(wind_t, -15)]
    if st == 'soil': return [(deep, -14), (room, -26)]
    if st == 'smith': return [(room, -12), (clock, -20)]
    return [(room, -10)]


for s, e, st, light in SETS:
    for clip, db in beds(s, st, light):
        m.bed(clip, V(max(s, -O)), V(e), db=db, fade=0.05, kind=f'bed:{st}/{light}')
# the seasons time-lapse (its light is a function, so shots_from skips it): wind, birds, geese go round
m.bed(wind_o, V(36.31), V(37.3), db=-16, fade=0.05, kind='bed:farm/seasons')
m.bed(birds, V(36.5), V(37.3), db=-20, fade=0.1, kind='bed:seasons-birds')

cuts_and_cards(m, [s for s, e, st, l in SETS[1:] if s < 77], CARDS, V, seed=130)

# ---- hook: the kitchen, a low thud; the ring on the saucer; the carrot comes up; "On a carrot." ----
m.at(es('impact/deep', seed=13).lp(900), V(-0.2), db=-13, kind='hook-thud')
m.at(es('tick/metal', seed=13), V(1.55), db=-15, kind='ring-on-saucer')
m.at(es('cloth/rustle', seed=13), V(3.85), db=-17, kind='kneel-pull')
m.at(es('twigs/snap', seed=13).lp(1400), V(4.75), db=-15, kind='carrot-out')
m.at(es('shine/sweep', seed=13), V(5.0), db=-14, kind='ring-shine')
m.at(es('sting/soft', seed=13), V(6.26), db=-12, kind='on-a-carrot')
# ---- the farm near Mora, December dusk ----
m.at(es('whoosh/soft', seed=13), V(9.9), db=-18, kind='crane-up')
# ---- Christmas baking: the rolling pin, flour, dough ----
m.seq(lambda i: es('thump/book', seed=i + 1).lp(700), [V(13.5), V(14.5), V(15.5), V(16.5)], db=-19, kind='rolling-pin')
m.at(es('paper/ball', seed=13).lp(2500), V(15.8), db=-22, kind='flour')
m.at(es('cloth/rustle', seed=14), V(17.5), db=-17, kind='dough-hands')
# ---- the ring comes off, goes down on the saucer ----
m.at(es('shine/sweep', seed=14), V(19.1), db=-16, kind='ring-slide')
m.at(es('tick/metal', seed=14), V(20.95), db=-13, kind='ring-down')
# ---- later: the empty saucer, "gone" ----
m.bed(heart, V(21.9), V(24.0), db=-18, fade=0.4, kind='heart')
m.swell(es('rise/reverse', seed=131), V(23.19), db=-12, kind='suck', layer='hit')
m.at(es('impact/deep', seed=14), V(23.19), db=-6, kind='gone', layer='hit')
# ---- the search: a drawer, plates, the table, the torch under the stove ----
m.at(es('door/slide', seed=13).lp(2500), V(24.15), db=-16, kind='drawer')
m.at(es('cutlery/plate', seed=13), V(24.7), db=-18, kind='plates')
m.at(es('knock/wood', seed=13), V(25.2), db=-19, kind='under-table')
m.at(es('tick/switch', seed=13), V(25.7), db=-14, kind='torch-on')
m.at(es('floor/creak', seed=13), V(26.0), db=-18, kind='creak')
# ---- the rebuild: hammer, boards, the stove pulled out, under the floor ----
m.seq(lambda i: es('knock/wood', seed=i + 4).lp(2500), [V(26.85), V(27.15), V(27.45)], db=-15, kind='hammer')
m.at(es('thump/book', seed=13).lp(900), V(27.95), db=-15, kind='plank-down')
m.at(es('floor/creak', seed=14), V(28.4), db=-15, kind='boards-up')
m.at(es('tick/switch', seed=14), V(29.55), db=-15, kind='torch')
m.at(es('floor/creak', seed=15).lp(1200), V(31.1), db=-16, kind='under-floor')
m.at(es('sigh/person', seed=13), V(32.25), db=-14, kind='nothing-sigh')
m.at(es('impact/deep', seed=15).lp(500), V(32.14), db=-14, kind='nothing')
# ---- lost for good: the window, the compost under snow at night ----
m.at(es('owl/hoot', seed=13).lp(3000), V(34.5), db=-22, kind='owl')
# ---- "Or is it?": the glint down in the soil ----
m.swell(es('rise/reverse', seed=132), V(35.53), db=-12, kind='or-is-it', layer='hit')
m.at(es('sting/reveal', seed=13), V(35.53), db=-9, kind='glint-soil')
m.at(es('sparkle/magic', seed=13), V(35.7), db=-18, kind='glint')
# ---- sixteen years: the seasons whoosh round, the carrot grows down through the ring ----
m.seq(lambda i: es('whoosh/sweep', seed=i + 1), [V(36.45 + i * 0.14) for i in range(7)], db=-22, kind='seasons')
m.at(es('riser/air', seed=13).lp(2000), V(37.25), db=-18, kind='grow')
# ---- October: the walk with the basket, pulling, the basket ----
m.seq(lambda i: es('step/gravel', seed=i % 6 + 1).lp(2500), list(np.arange(V(40.15), V(41.85), 0.42)), db=-18, kind='steps')
m.at(es('cloth/rustle', seed=15), V(42.0), db=-17, kind='kneel')
m.at(es('twigs/snap', seed=14).lp(1400), V(42.85), db=-15, kind='carrot-pull')
m.at(es('thump/book', seed=14).lp(700), V(43.85), db=-18, kind='into-basket')
m.at(es('note/wind_chime', seed=13), V(44.9), db=-22, kind='strange')
# ---- she almost throws it; the shine; the ring ----
m.at(es('whoosh/soft', seed=14), V(48.5), db=-15, kind='arm-back')
m.at(es('shine/sweep', seed=15), V(49.75), db=-12, kind='shine')
m.at(es('sparkle/magic', seed=14), V(50.0), db=-15, kind='sparkle')
m.at(es('gasp/breath', seed=13), V(50.35), db=-13, kind='gasp')
m.swell(es('rise/reverse', seed=133), V(51.16), db=-11, kind='suck', layer='hit')
m.at(es('sting/reveal', seed=14), V(51.16), db=-7, kind='her-ring', layer='hit')
m.at(es('swell/air', seed=13).lp(2500), V(54.0), db=-19, kind='grown-through')
m.seq(lambda i: es('step/gravel', seed=i % 6 + 7).lp(2500), [V(56.2), V(56.6), V(57.0)], db=-18, kind='ola-steps')
# ---- the flashback: the ring into the peels, out to the compost in the snow, the bowl tipped ----
m.at(es('whoosh_big/reverse', seed=13), V(57.45), db=-14, kind='back-in-time')
m.at(es('paper/crumple', seed=13).lp(2200), V(58.2), db=-19, kind='peels')
m.at(es('tick/metal', seed=15), V(58.55), db=-14, kind='ring-into-bowl')
m.at(es('door/shut', seed=13).lp(2500), V(59.05), db=-18, kind='back-door')
m.seq(lambda i: es('step/snow', seed=i % 6 + 1), list(np.arange(V(59.15), V(60.4), 0.42)), db=-15, kind='snow-steps')
m.at(es('paper/ball', seed=14).lp(1800), V(60.95), db=-15, kind='peels-tipped')
m.at(es('tick/metal', seed=16).lp(4000), V(61.25), db=-20, kind='ring-in-compost')
# ---- spring: the wheelbarrow onto the beds ----
m.bed(es('office_chair/roll', seed=13).lp(900), V(61.85), V(63.06), db=-19, fade=0.2, kind='barrow-wheel')
m.at(es('paper/ball', seed=15).lp(1200), V(62.8), db=-19, kind='compost-spread')
# ---- the twist: the ring back, too small at the knuckle, the goldsmith ----
m.swell(es('rise/reverse', seed=134), V(64.06), db=-11, kind='suck', layer='hit')
m.at(es('impact/deep', seed=16), V(64.06), db=-6, kind='twist', layer='hit')
m.at(es('shine/sweep', seed=16), V(65.4), db=-17, kind='ring-up')
m.seq(lambda i: es('tick/metal', seed=i + 17).lp(4500), [V(68.95), V(69.35), V(69.7)], db=-17, kind='knuckle')
m.at(es('tick/metal', seed=20), V(71.2), db=-15, kind='mandrel')
m.seq(lambda i: es('anvil/strike', seed=i % 3 + 1).hp(600), [V(71.75), V(72.15)], db=-20, jitter_st=0.6, kind='tap')
# ---- the end: the ring on her finger, the rise into the loop ----
m.at(es('sparkle/magic', seed=15), V(75.0), db=-17, kind='ring-on')
m.swell(es('rise/air', seed=135), DUR - 0.02, db=-9, kind='loop-rise')

m.duck(sys.argv[1], bed_db=-8, shot_db=-3)


def _p(key, a, b, start, kw):
    q, oid = Q[key]
    return (q, oid, a, b, start, kw)


# wide 25-78 s and piano 10-39 s lie inside ranges already used and checked (Days 7 and 5)
music_plan.PLAN.setdefault(13, {'pieces': [_p('wide', 0, 53.0, 25, IN), _p('piano', 50.0, DUR, 10, OUT)],
                                'swell': (56.5, 62.5, 6)})
score(m, 13)
m.write(sys.argv[2], music_path=sys.argv[3] if len(sys.argv) > 3 else None)
