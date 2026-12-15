"""Day 28 (Steven Callahan, 76 days on a life raft in the Atlantic, 1982) with REAL sounds: Openverse (CC0) + earshot.
Beds follow the place of each shot (the open sea by day: the swell slapping the raft, wind; noon: almost nothing; grey:
a rougher sea; night: soft water and wind; morning: calm water, later the birds; the film studio: a quiet stage hum and
the small waves in the tank). One-shots sit on the picture events of ep28.js (the bang, the whale, the water pouring in,
the jump, the dive for the bag, the still, the dorados, the spear, the leak, the pump, the patch, the ship's far horn,
the days, the island, the fishing boat, the birds, the hands, the studio, the loop).
Music: the Zelva bed (brain/zelva-music.md): a low thriller ambience from the hook to the twist, an uplifting piece
from the twist on, one +6 dB swell at ~80 %.
usage: python3 pipeline/three/sfx_real_ep28.py <voice.wav (placed)> <out fx wav> [music stem wav]"""
import os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'audio'))
from realsfx import Mix, es, ovx, shots_from, cuts_and_cards  # noqa: E402
import music_plan  # noqa: E402
from music_plan import Q, IN, OUT, score  # noqa: E402

DUR, O = 89.5, 0.3
V = lambda x: x + O
SETS, CARDS = shots_from(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'src', 'ep28.js'), DUR, O)

m = Mix(DUR, seed=28)
# ---- real recordings (Openverse CC0, the same ones as Day 25), each with an earshot fallback ----
stormsea = ovx('storm sea waves', id='8f5c94d4-9e81-4277-b1b5-5c218bc440f8', fallback=es('waves/rocks', seed=28))
gullsR = ovx('seagulls', id='6d2d138c-3c0d-4acf-9b6e-2dafead5d988', fallback=es('wings/flap', seed=28)).lp(6000)
under = ovx('underwater', id='00f4549f-7eff-4ff5-9975-516491615a34', fallback=es('bubble/rise', seed=28).lp(800))
# ---- earshot ----
slap = es('waves/pebbles', seed=28).lp(2200)
surf = es('waves/sand', seed=28).lp(2600)
wind = es('wind/open', seed=28)
room = es('space_hum/ship', seed=28).lp(300)
motor = es('motorboat/run', seed=28).lp(2500)


def beds(st, light):
    if st == 'studio': return [(room, -28), (slap, -32)]
    if light == 'grey': return [(stormsea, -22), (wind, -22), (slap, -24)]
    if light == 'noon': return [(slap, -24), (wind, -34)]
    if light == 'night': return [(slap, -20), (wind, -28)]
    if light == 'morning': return [(slap, -22), (surf, -32), (wind, -32)]
    return [(slap, -18), (wind, -26)]


for s, e, st, light in SETS:
    for clip, db in beds(st, light):
        m.bed(clip, V(max(s, -O)), V(e), db=db, fade=0.05, kind=f'bed:{st}/{light}')

cuts_and_cards(m, sorted([s for s, e, st, l in SETS[1:] if s < 85.5]), CARDS, V, seed=280)

# ---- hook: the sloop going down at night, 76 days, the raft, the fish ----
m.at(es('crash/dark', seed=28).lp(1800), V(0.05), db=-16, kind='sinking')
m.bed(under, V(0.0), V(1.45), db=-24, fade=0.2, kind='bubbles')
m.at(es('whoosh/heavy', seed=28), V(1.4), db=-14, kind='to-wide')
m.at(es('note/felt_piano', seed=28), V(3.9), db=-20, kind='76-days')
m.at(es('cloth/rustle', seed=28), V(5.8), db=-22, kind='canopy')
m.at(es('splash/small', seed=28), V(7.6), db=-16, kind='fish')
m.at(es('wings/flap', seed=28), V(9.2), db=-20, kind='birds')
m.swell(es('rise/reverse', seed=281), V(10.4), db=-12, kind='hook-suck', layer='hit')
m.at(es('impact/suck', seed=28), V(10.42), db=-12, kind='hook-end')
# ---- February 1982, the little sloop, the name ----
m.at(es('sting/soft', seed=28), V(12.5), db=-14, kind='name')
m.at(es('hit/wood', seed=28).lp(2500), V(17.2), db=-22, kind='pats-the-cabin')
# ---- one night: the bang, the whale, the water, the sinking ----
m.at(es('pad/air', seed=28), V(18.5), db=-20, kind='night-hush')
m.at(es('crash/dark', seed=29), V(19.45), db=-6, kind='bang', layer='hit')
m.at(es('impact/deep', seed=28), V(19.45), db=-8, kind='bang-low', layer='hit')
m.at(es('splash/big', seed=28).lp(1600), V(21.3), db=-14, kind='fluke')
m.at(es('bubble/rise', seed=28).lp(1200), V(21.0), db=-20, kind='whale-under')
m.bed(es('water/pour', seed=28).lp(3000), V(22.08), V(25.6), db=-12, fade=0.15, kind='water-pours-in')
m.at(es('floor/creak', seed=28), V(23.7), db=-16, kind='hull-groans')
m.at(es('door/creak', seed=28).lp(2000), V(24.8), db=-20, kind='boat-tilts')
m.at(es('whoosh/deep', seed=28), V(25.75), db=-14, kind='jump')
m.at(es('thump/soft', seed=28), V(26.55), db=-12, kind='lands-in-raft')
m.at(es('splash/small', seed=29), V(26.6), db=-16, kind='raft-splash')
m.at(es('swell/air', seed=28), V(27.2), db=-20, kind='two-metres')
m.bed(es('water/pour', seed=29).lp(2400), V(28.59), V(32.63), db=-16, fade=0.2, kind='half-sunk')
m.at(es('splash/plunge', seed=28), V(29.0), db=-14, kind='dives-back', layer='hit')
m.at(es('cloth/rustle', seed=29), V(31.4), db=-16, kind='grabs-the-bag')
m.at(es('splash/small', seed=30), V(32.1), db=-16, kind='bag-out')
# ---- alone: the still, the fish, the spear ----
m.at(es('pad/air', seed=29), V(32.8), db=-18, kind='alone')
m.at(es('note/wind_chime', seed=28), V(35.6), db=-22, kind='far-from-land')
m.seq(lambda i: es('drip/drop', seed=i + 28), [V(37.6), V(38.5), V(39.5), V(40.3)], db=-18, kind='still-drips')
m.seq(lambda i: es('splash/small', seed=i % 4 + 1).lp(2000), [V(41.2), V(42.1)], db=-20, kind='fish-under')
m.at(es('splash/small', seed=31), V(43.2), db=-12, kind='dorado-leaps')
m.at(es('shine/sweep', seed=28), V(43.0), db=-20, kind='dorados')
m.at(es('whoosh/rope', seed=28).lp(3000), V(44.8), db=-14, kind='spear')
m.at(es('splash/small', seed=32), V(44.95), db=-14, kind='spear-in-water')
# ---- the hole: the leak, the pump, the patch ----
m.at(es('spray_can/spray', seed=28).lp(2200), V(45.6), db=-16, kind='leak-hiss')
m.at(es('bubble/rise', seed=29), V(45.8), db=-18, kind='leak-bubbles')
m.at(es('riser/dark', seed=28), V(45.5), db=-16, kind='dread')
m.seq(lambda i: es('whoosh/airy', seed=i % 4 + 1).lp(2500), list(np.arange(V(47.4), V(49.9), 1.05)), db=-18, kind='pump')
m.at(es('cloth/rustle', seed=30), V(50.3), db=-18, kind='patch')
m.at(es('thump/soft', seed=29), V(50.9), db=-18, kind='patch-press')
# ---- ships pass, weeks, months ----
m.at(es('ship_horn/blast', seed=28).lp(700), V(51.9), db=-26, kind='far-ship')
m.at(es('gasp/breath', seed=28), V(53.1), db=-16, kind='waves-and-shouts')
m.at(es('breath/pant', seed=28), V(53.7), db=-22, kind='tired')
m.seq(lambda i: es('note/felt_piano', seed=i + 28), [V(54.3), V(55.45)], db=-21, jitter_st=0, kind='weeks-months')
# ---- day 76: the island, the fishing boat, the birds, found ----
m.at(es('sting/soft', seed=29), V(56.5), db=-14, kind='day-76')
m.at(es('sting/reveal', seed=28), V(58.2), db=-12, kind='island', layer='hit')
m.bed(motor, V(59.45), V(62.87), db=-20, fade=0.4, kind='boat-coming')
m.at(es('whoosh/heavy', seed=29), V(59.5), db=-16, kind='boat-at-lens')
m.at(es('note/kalimba', seed=28), V(61.9), db=-18, kind='why')
m.bed(gullsR, V(62.6), V(71.95), db=-16, fade=0.3, kind='birds')
m.at(es('wings/flap', seed=29), V(63.0), db=-14, kind='birds-hit')
m.at(es('splash/small', seed=33), V(66.9), db=-14, kind='bird-dives')
m.bed(motor, V(67.78), V(69.6), db=-24, fade=0.3, kind='boat-idles')
m.at(es('gasp/breath', seed=29), V(69.8), db=-16, kind='found')
m.at(es('shine/sweep', seed=29), V(70.0), db=-18, kind='saved')
# ---- the twist: the film studio ----
m.swell(es('rise/reverse', seed=283), V(71.9), db=-11, kind='twist-suck', layer='hit')
m.at(es('impact/deep', seed=29), V(71.95), db=-8, kind='twist', layer='hit')
m.at(es('whoosh_big/reverse', seed=28), V(72.05), db=-15, kind='to-studio')
m.at(es('clapperboard/clap', seed=28), V(73.4), db=-16, kind='slate')
m.at(es('sting/reveal', seed=29), V(78.8), db=-14, kind='boy-on-a-raft', layer='hit')
# ---- would you have kept fighting? the loop back to the night ----
m.at(es('whoosh/heavy', seed=30), V(85.75), db=-12, kind='back-to-night')
m.at(es('crash/dark', seed=30).lp(1800), V(86.0), db=-16, kind='loop-sinking')
m.swell(es('rise/air', seed=284), DUR - 0.02, db=-9, kind='loop-rise')

m.duck(sys.argv[1], bed_db=-8, shot_db=-3)


def _p(key, a, b, start, kw):
    q, oid = Q[key]
    return (q, oid, a, b, start, kw)


# 'thriller' from 405 s (Day 1: 405-479) and 'uplift' from 45 s (Days 4/12) lie inside ranges already used and checked
music_plan.PLAN.setdefault(28, {'pieces': [_p('thriller', 0, 73.5, 405, IN), _p('uplift', 71.0, DUR, 45, OUT)],
                                'swell': (70.5, 77.0, 6)})
score(m, 28)
m.write(sys.argv[2], music_path=sys.argv[3] if len(sys.argv) > 3 else None)
