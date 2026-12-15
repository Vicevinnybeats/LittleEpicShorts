"""Day 19 (Poon Lim, 133 days alone on a raft in the Atlantic, 1942-43) with REAL sounds: Openverse (CC0) + earshot.
Beds follow the place of each shot (the open sea: the swell slapping the raft, a light wind, gulls far off; the noon heat:
almost nothing, a low wind; rain on the sea; the storm: the rough sea, a gale, rain and thunder; the freighter deck: the
engine hum, the sea far below, wind; dawn and dusk: soft surf). One-shots sit on the picture events of ep19.js (the ship
going down, the torpedo hit far away, the deck leaning, the jump and the splash, the swim, grabbing the raft, the tins and
the jug, the knots, the empty tin, the rain in the canvas, the wire, the fish, the seabird, the shark, the passing ship's
horn, the patrol plane, the storm, the days, the sail, the fishermen, the lift, the twist, the loop). Music: the Zelva bed
(brain/zelva-music.md): a low tension ambience from the hook to the rescue, an uplifting orchestral piece from the sail
on, one +6 dB swell at ~75-85 % of the runtime.
usage: python3 pipeline/three/sfx_real_ep19.py <voice.wav (placed)> <out fx wav> [music stem wav]"""
import os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'audio'))
from realsfx import Mix, es, ovx, shots_from, cuts_and_cards  # noqa: E402
import music_plan  # noqa: E402
from music_plan import Q, IN, OUT, score  # noqa: E402

DUR, O = 82.5, 0.3
V = lambda x: x + O
SETS, CARDS = shots_from(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'src', 'ep19.js'), DUR, O)

m = Mix(DUR, seed=19)
# ---- real recordings (Openverse CC0), each with an earshot fallback ----
stormsea = ovx('storm sea waves', id='8f5c94d4-9e81-4277-b1b5-5c218bc440f8', fallback=es('waves/rocks', seed=19))
gullsR = ovx('seagulls', id='6d2d138c-3c0d-4acf-9b6e-2dafead5d988', fallback=es('wings/flap', seed=19)).lp(6000)
under = ovx('underwater', id='00f4549f-7eff-4ff5-9975-516491615a34', fallback=es('bubble/rise', seed=19).lp(800))
props = ovx('propeller airplane', id='2e81cb4f-87c0-4444-a7eb-51d668afabce', fallback=es('helicopter/rotor', seed=19).lp(900))
# ---- earshot ----
surf = es('waves/sand', seed=19).lp(3000)
slap = es('waves/pebbles', seed=19).lp(2200)
wind = es('wind/open', seed=19)
gale = es('wind/gale', seed=19)
rain = es('rain/water', seed=19).lp(5000)
thunder = es('thunder/roll', seed=19)
hum = es('space_hum/ship', seed=19).lp(400)


def beds(st, light):
    if st == 'deck':
        if light == 'golden': return [(hum, -24), (surf, -24), (wind, -28)]
        return [(hum, -18), (surf, -22), (wind, -24)]
    if light == 'storm': return [(stormsea, -12), (gale, -16), (rain, -16), (thunder, -22)]
    if light == 'rain': return [(rain, -14), (slap, -20), (wind, -26)]
    if light == 'grey': return [(stormsea, -20), (wind, -22), (slap, -24)]
    if light == 'noon': return [(slap, -20), (wind, -30)]
    if light in ('dusk', 'golden', 'morning'): return [(surf, -20), (slap, -22), (gullsR, -30)]
    return [(slap, -18), (surf, -24), (wind, -26), (gullsR, -32)]


for s, e, st, light in SETS:
    for clip, db in beds(st, light):
        m.bed(clip, V(max(s, -O)), V(e), db=db, fade=0.05, kind=f'bed:{st}/{light}')

cuts_and_cards(m, sorted([s for s, e, st, l in SETS[1:] if s < 79.5]), CARDS, V, seed=190)

# ---- hook: the ship going down, the ocean, the raft, "And he lived." ----
m.at(es('rumble/quake', seed=19).lp(600), V(-0.2), db=-12, kind='ship-going-down')
m.at(es('metal/drop', seed=19).lp(1500), V(0.6), db=-15, kind='hull-groans')
m.at(es('whoosh/heavy', seed=19), V(1.45), db=-14, kind='to-wide')
m.at(es('note/felt_piano', seed=19), V(4.3), db=-20, kind='133-days')
m.swell(es('rise/reverse', seed=191), V(8.0), db=-12, kind='lived-suck', layer='hit')
m.at(es('impact/suck', seed=19), V(8.0), db=-12, kind='lived')
# ---- November 1942, the Atlantic, the steward and his tray ----
m.at(es('ship_horn/blast', seed=19).lp(900), V(10.0), db=-18, kind='far-horn')
m.at(es('sting/soft', seed=19), V(12.98), db=-14, kind='name')
m.at(es('glass/clink', seed=19), V(13.4), db=-20, kind='cups-on-tray')
m.seq(lambda i: es('step/metal', seed=i % 5 + 1).lp(3500), list(np.arange(V(14.4), V(17.6), 0.5)), db=-21, kind='deck-steps')
# ---- the torpedo, the ship goes down in two minutes, he jumps ----
m.swell(es('riser/dark', seed=19), V(17.0), db=-14, kind='dread')
m.at(es('explosion/far', seed=19).lp(800), V(18.92), db=-6, kind='torpedo-hits', layer='hit')
m.at(es('boom/deep', seed=19), V(18.95), db=-9, kind='hit-boom')
m.at(es('splash/big', seed=19).lp(2500), V(19.1), db=-14, kind='spray-column')
m.at(es('metal/drop', seed=20).lp(1200), V(19.8), db=-12, kind='deck-leans')
m.at(es('ship_horn/blast', seed=20).lp(700), V(20.2), db=-16, kind='horn')
m.at(es('rumble/quake', seed=20).lp(500), V(21.1), db=-11, kind='goes-under')
m.at(es('whoosh/deep', seed=19), V(22.5), db=-13, kind='jump')
m.at(es('splash/plunge', seed=19), V(23.55), db=-8, kind='into-the-sea', layer='hit')
m.at(under, V(23.6), db=-18, kind='underwater')
m.seq(lambda i: es('splash/small', seed=i % 4 + 1), list(np.arange(V(23.8), V(26.3), 0.55)), db=-17, kind='swims')
m.at(es('land/wood', seed=19).lp(2500), V(25.2), db=-14, kind='grabs-raft')
m.at(es('sting/reveal', seed=19), V(25.0), db=-14, kind='empty-raft', layer='hit')
# ---- the raft: tins, jug, flares, torch, the knots ----
m.at(es('can/drop', seed=19), V(29.2), db=-18, kind='tins')
m.at(es('water/pour', seed=19).lp(3000), V(30.3), db=-20, kind='jug')
m.at(es('click/tink', seed=19), V(31.9), db=-18, kind='torch')
m.at(es('whoosh/rope', seed=19).lp(3000), V(32.6), db=-20, kind='rope')
m.seq(lambda i: es('cloth/rustle', seed=i % 4 + 1).lp(4000), list(np.arange(V(33.9), V(35.6), 0.4)), db=-22, kind='knots')
m.seq(lambda i: es('note/kalimba', seed=i + 19), list(np.arange(V(33.95), V(35.6), 0.4)), db=-26, jitter_st=0, kind='knot-ticks')
m.at(es('can/open', seed=19), V(35.9), db=-17, kind='empty-tin')
m.at(es('pad/air', seed=19), V(37.5), db=-18, kind='no-water')
# ---- he learns: rain, the hook, fish, birds, the shark ----
m.at(es('shine/sweep', seed=19), V(38.6), db=-17, kind='learns')
m.at(es('drip/drop', seed=19), V(40.2), db=-17, kind='rain-in-canvas')
m.at(es('click/tink', seed=20), V(43.3), db=-18, kind='spring')
m.at(es('tick/metal', seed=19), V(44.4), db=-18, kind='hook-bent')
m.at(es('splash/small', seed=20), V(45.3), db=-12, kind='fish-leaps')
m.at(es('wings/flap', seed=19), V(46.3), db=-14, kind='seabird')
m.at(es('splash/small', seed=21).lp(1500), V(47.6), db=-14, kind='shark-fin')
m.at(es('riser/tension', seed=19), V(47.6), db=-18, kind='shark-tension')
# ---- the ship passes, the planes, the storm ----
m.bed(es('space_hum/ship', seed=20).lp(300), V(49.1), V(52.2), db=-18, fade=0.6, kind='passing-ship')
m.at(es('gasp/breath', seed=19), V(49.4), db=-16, kind='waves-hope')
m.at(es('pad/air', seed=20), V(51.0), db=-17, kind='sails-on')
m.bed(props, V(52.2), V(53.6), db=-14, fade=0.3, kind='patrol-plane')
m.at(es('thunder/crack', seed=19), V(53.6), db=-8, kind='storm', layer='hit')
m.at(es('splash/big', seed=20).lp(2000), V(54.4), db=-14, kind='wave-over-raft')
# ---- the days, the sail, the fishermen, lifted, alive ----
m.seq(lambda i: es('note/felt_piano', seed=i + 19), [V(55.25), V(56.5), V(57.9)], db=-21, jitter_st=0, kind='days')
m.at(es('breath/pant', seed=19), V(56.0), db=-21, kind='weak-breath')
m.at(es('sting/reveal', seed=20), V(59.9), db=-12, kind='a-sail', layer='hit')
m.at(es('crowd/cheer', seed=19).lp(2500), V(61.0), db=-26, kind='fishermen-call')
m.at(es('chirp/robin', seed=19), V(62.0), db=-26, kind='coast-birds')
m.at(es('cloth/rustle', seed=19), V(63.5), db=-16, kind='lifted')
m.at(es('step/wood', seed=19), V(64.6), db=-18, kind='into-boat')
m.at(es('pad/warm', seed=19), V(66.3), db=-16, kind='alive')
# ---- the twist: the record, the quote ----
m.swell(es('rise/reverse', seed=193), V(67.4), db=-11, kind='twist-suck', layer='hit')
m.at(es('impact/deep', seed=19), V(67.45), db=-8, kind='twist', layer='hit')
m.at(es('whoosh_big/reverse', seed=19), V(67.55), db=-15, kind='to-later')
m.at(es('pencil/write', seed=19), V(68.6), db=-20, kind='notebook')
m.at(es('swell/air', seed=19), V(70.1), db=-18, kind='golden-wide')
m.at(es('note/wind_chime', seed=19), V(74.9), db=-21, kind='empty-raft-end')
# ---- would you have kept counting? the loop back to the ship ----
m.at(es('whoosh/heavy', seed=20), V(79.45), db=-12, kind='back-to-ship')
m.at(es('rumble/quake', seed=21).lp(600), V(79.6), db=-14, kind='loop-ship')
m.swell(es('rise/air', seed=194), DUR - 0.02, db=-9, kind='loop-rise')

m.duck(sys.argv[1], bed_db=-8, shot_db=-3)


def _p(key, a, b, start, kw):
    q, oid = Q[key]
    return (q, oid, a, b, start, kw)


# 'tension' from 52 s (Days 5 and 15) and 'uplift' from 45 s (Days 4 and 12) lie inside ranges already used and checked
music_plan.PLAN.setdefault(19, {'pieces': [_p('tension', 0, 62.0, 52, IN), _p('uplift', 59.0, DUR, 45, OUT)],
                                'swell': (63.5, 70.0, 6)})
score(m, 19)
m.write(sys.argv[2], music_path=sys.argv[3] if len(sys.argv) > 3 else None)
