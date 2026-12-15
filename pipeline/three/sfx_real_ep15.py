"""Day 15 (Charles Joughin, chief baker of the Titanic, April 1912) with REAL sounds: Openverse (CC0) + earshot.
Beds follow the place of each shot (the stern high over the sea: wind and the groaning hull; the open sea at night:
swell and cold wind; the bakery galley: the ovens and the room; the crew cabin: a quiet room over the low engine hum;
the boat deck: far voices, wind and the creak of the davits; dawn on the water: a soft swell). One-shots sit on the
picture events of ep15.js (the step off and the plunge, the iceberg scrape, the bunk, the basket, the bread, the glass,
the deck chair over the rail, the climb, the stern rising, the hands on the rail, the slide, the breaths and strokes in
the water, the hand held from the upturned boat, the oars, the rescue ship's horn, the twist, the boat lowered away).
Music: the Zelva bed (brain/zelva-music.md): a low tension bed through the night, the piano from first light on, one
+6 dB swell at ~78-86 % of the runtime. No victims: no cries, no crowd panic, only far, calm voices on deck.
usage: python3 pipeline/three/sfx_real_ep15.py <voice.wav (placed)> <out fx wav> [music stem wav]"""
import os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'audio'))
from realsfx import Mix, es, ovx, shots_from, cuts_and_cards  # noqa: E402
import music_plan  # noqa: E402
from music_plan import score, Q, IN, OUT  # noqa: E402

DUR, O = 80.8, 0.3
V = lambda x: x + O
SETS, CARDS = shots_from(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'src', 'ep15.js'), DUR, O)

m = Mix(DUR, seed=15)
# ---- real recordings (Openverse CC0), each with an earshot fallback ----
sea = ovx('storm sea waves', id='8f5c94d4-9e81-4277-b1b5-5c218bc440f8', fallback=es('waves/rocks', seed=15)).lp(1600)  # soft, far
creak = ovx('ship creaking', fallback=es('floor/creak', seed=15).tail(2.0)).lp(2500)  # the hull working
crowd = ovx('crowd murmur', id='9783c4b5-b89a-4cc8-ab1f-b8dc4f6259d3', fallback=es('cafe/busy', seed=15).lp(2500)).lp(1800)  # far, calm voices
# ---- earshot ----
gale = es('wind/gale', seed=15).lp(2500)
wind = es('wind/open', seed=15)
wmount = es('wind/mountain', seed=15).lp(3000)
waves = es('waves/sand', seed=15).lp(2500)
room = es('room_tone/quiet', seed=15)
oven = es('fire/small', seed=15).lp(2500)
hum = es('drone/dark', seed=15).lp(220)
heart = es('heart/beat', seed=15)


def beds(s, st, light):
    if st == 'stern': return [(gale, -15), (sea, -20), (creak, -22), (hum, -26)]
    if st == 'sea':
        if light == 'nightWater': return [(waves, -14), (wmount, -20), (sea, -26)]
        if light in ('predawn', 'dawn', 'dawnNear'): return [(waves, -15), (wind, -24)]
        return [(sea, -15), (wind, -21)]
    if st == 'galley': return [(room, -12), (oven, -18), (hum, -28)]
    if st == 'cabin':
        if light == 'cabinDark': return [(room, -13), (hum, -18)]
        return [(room, -12), (hum, -22)]
    if st == 'deck':
        if light == 'dawnNear': return [(wind, -18), (waves, -24)]
        return [(wind, -18), (crowd, -28), (creak, -26), (sea, -28)]
    return [(room, -12)]


for s, e, st, light in SETS:
    for clip, db in beds(s, st, light):
        m.bed(clip, V(max(s, -O)), V(e), db=db, fade=0.05, kind=f'bed:{st}/{light}')

cuts_and_cards(m, [s for s, e, st, l in SETS[1:] if s < 79], CARDS, V, seed=150)

# ---- hook: the stern high in the air, the hull groaning; he steps off into the sea; "and he lived." ----
m.at(es('impact/deep', seed=15).lp(600), V(-0.2), db=-12, kind='hook-thud')
m.at(es('rumble/quake', seed=15).lp(300), V(0.2), db=-14, kind='hull-groan')
m.at(es('whoosh_big/swell', seed=15).lp(1500), V(1.4), db=-15, kind='stern-wide')
m.at(es('cloth/rustle', seed=15).lp(2000), V(3.7), db=-17, kind='over-the-rail')
m.at(es('splash/plunge', seed=15), V(4.3), db=-10, kind='steps-off', layer='hit')
m.at(es('gasp/breath', seed=15), V(5.5), db=-13, kind='first-breath')
# ---- Charles Joughin, chief baker: the galley ----
m.at(es('sting/soft', seed=15), V(7.34), db=-14, kind='name')
m.at(es('metal/drop', seed=15).lp(2500), V(7.6), db=-22, kind='tray')
m.seq(lambda i: es('tap/table', seed=i + 1).lp(1500), list(np.arange(V(8.6), V(10.8), 0.55)), db=-21, kind='dough')
# ---- April 1912, just before midnight, the iceberg ----
m.at(es('whoosh/soft', seed=15), V(11.08), db=-18, kind='card')
m.at(es('drone/dark', seed=16).lp(400), V(12.4), db=-15, kind='ahead')
m.swell(es('rise/reverse', seed=151), V(13.5), db=-12, kind='iceberg-in', layer='hit')
m.at(es('impact/deep', seed=16).lp(500), V(13.8), db=-7, kind='iceberg-hit', layer='hit')
m.bed(es('rumble/quake', seed=16).lp(400), V(13.8), V(15.5), db=-14, fade=0.3, kind='scrape')
m.at(es('splash/big', seed=15).lp(1500), V(14.3), db=-16, kind='ice-spray')
# ---- off duty in his bunk; he gets up and goes to work ----
m.at(es('bed/creak', seed=15), V(17.75), db=-15, kind='gets-up')
m.at(es('door/creak', seed=15).lp(2500), V(18.6), db=-17, kind='galley-door')
m.seq(lambda i: es('step/wood', seed=i % 6 + 1).lp(3000), list(np.arange(V(18.7), V(20.0), 0.38)), db=-18, kind='steps')
m.at(es('cloth/rustle', seed=16).lp(2000), V(20.3), db=-16, kind='basket')
# ---- bread for the lifeboats; women and children into the boats ----
m.at(es('cloth/rustle', seed=17).lp(2500), V(22.2), db=-17, kind='bread-in-boat')
m.at(es('swing/creak', seed=15).lp(1800), V(22.8), db=-21, kind='davit')
m.at(es('cloth/rustle', seed=18).lp(2000), V(23.6), db=-17, kind='hand')
m.at(es('swing/creak', seed=16).lp(1800), V(25.4), db=-21, kind='boat-shifts')
# ---- back to his cabin, a drink ----
m.at(es('door/creak', seed=16).lp(2000), V(26.4), db=-17, kind='cabin-door')
m.at(es('glass/clink', seed=15), V(28.1), db=-15, kind='glass')
# ---- the ship going down; the deck chairs into the sea ----
m.bed(es('rumble/quake', seed=17).lp(300), V(29.02), V(31.1), db=-15, fade=0.5, kind='going-down')
m.at(es('whoosh/heavy', seed=15).lp(2000), V(32.2), db=-14, kind='chair-thrown')
m.at(es('splash/small', seed=15).lp(2500), V(33.9), db=-17, kind='chair-lands')
m.at(es('splash/small', seed=16).lp(2000), V(34.6), db=-22, kind='chair-far')
# ---- the very back of the ship; the stern rises; he holds the rail ----
m.seq(lambda i: es('step/wood', seed=i % 6 + 3).lp(2500), list(np.arange(V(35.3), V(37.4), 0.45)), db=-17, kind='climb')
m.swell(es('rise/reverse', seed=152), V(37.8), db=-12, kind='stern-rises', layer='hit')
m.bed(es('rumble/quake', seed=18).lp(250), V(37.8), V(40.0), db=-12, fade=0.4, kind='hull-strain')
m.bed(heart, V(40.0), V(42.0), db=-16, fade=0.3, kind='heart')
m.at(es('cloth/rustle', seed=19).lp(1500), V(40.3), db=-17, kind='grip')
# ---- the ship slides under; he steps off; his head barely wet ----
m.at(es('whoosh_big/swell', seed=16).lp(900), V(42.02), db=-11, kind='slides-under', layer='hit')
m.at(es('impact/deep', seed=17).lp(400), V(42.5), db=-13, kind='under')
m.at(es('splash/plunge', seed=16), V(44.1), db=-10, kind='steps-off-2', layer='hit')
m.at(es('gasp/breath', seed=16), V(45.0), db=-15, kind='breath')
# ---- below freezing; he swims and treads water for about two hours ----
m.at(es('wind/gale', seed=16).lp(2000), V(47.4), db=-20, kind='cold-gust')
m.seq(lambda i: es('splash/small', seed=i + 7).lp(2500), list(np.arange(V(49.8), V(51.5), 0.6)), db=-20, kind='strokes')
m.seq(lambda i: es('blow/puff', seed=i + 4).lp(1500), [V(50.4), V(51.7), V(52.8)], db=-19, kind='breaths')
m.at(es('pad/air', seed=15), V(51.6), db=-18, kind='time-passes')
# ---- first light, the upside-down boat, the cook holds his hand ----
m.at(es('note/wind_chime', seed=15), V(53.3), db=-21, kind='first-light')
m.seq(lambda i: es('splash/small', seed=i + 11).lp(3000), [V(55.0), V(55.6), V(56.2)], db=-19, kind='swims-to-boat')
m.at(es('sting/soft', seed=16), V(57.0), db=-15, kind='hand-held')
m.at(es('cloth/rustle', seed=20).lp(2000), V(57.3), db=-17, kind='grip-hand')
# ---- another boat takes him in; dawn, the rescue ship ----
m.seq(lambda i: es('swing/creak', seed=i + 20).lp(1500), [V(59.0), V(59.9), V(60.8)], db=-20, kind='oars')
m.at(es('ship_horn/blast', seed=15).lp(900), V(61.8), db=-16, kind='rescue-horn')
m.at(es('shine/sweep', seed=15), V(61.4), db=-17, kind='dawn')
# ---- swollen feet; alive ----
m.at(es('cloth/rustle', seed=21).lp(2500), V(64.0), db=-17, kind='towel')
m.at(es('shine/sweep', seed=16), V(65.6), db=-15, kind='alive')
# ---- the twist: lifeboat No. 10; he stayed ----
m.swell(es('rise/reverse', seed=153), V(67.42), db=-11, kind='suck', layer='hit')
m.at(es('impact/deep', seed=18), V(67.42), db=-6, kind='twist', layer='hit')
m.at(es('whoosh_big/reverse', seed=15), V(68.7), db=-15, kind='back-in-time')
m.at(es('tap/table', seed=9).lp(2000), V(70.7), db=-18, kind='number')
m.bed(es('swing/creak', seed=25).lp(1500), V(72.0), V(73.9), db=-17, fade=0.3, kind='lowered-away')
# ---- would you have stayed? the loop back to the stern ----
m.at(es('wind/gale', seed=17).lp(1800), V(76.2), db=-21, kind='night-wind')
m.at(es('rumble/quake', seed=19).lp(300), V(78.3), db=-17, kind='back-to-stern')
m.swell(es('rise/air', seed=154), DUR - 0.02, db=-9, kind='loop-rise')

m.duck(sys.argv[1], bed_db=-8, shot_db=-3)


def _p(key, a, b, start, kw):
    q, oid = Q[key]
    return (q, oid, a, b, start, kw)


# tension 52-108 s (Day 5) and piano 10-40 s (Days 5, 11, 13) lie inside ranges already used and checked
music_plan.PLAN.setdefault(15, {'pieces': [_p('tension', 0, 56.0, 52, IN), _p('piano', 53.0, DUR, 10, OUT)],
                                'swell': (63.5, 70.0, 6)})
score(m, 15)
m.write(sys.argv[2], music_path=sys.argv[3] if len(sys.argv) > 3 else None)
