"""Day 16 (Juliane Koepcke, the fall from the storm into the Peruvian rainforest, Christmas Eve 1971) with REAL sounds:
Openverse (CC0) + earshot. Beds follow the place of each shot (the airport in Lima: propeller engines idling, a light
wind; the cabin: the engine drone; the storm outside: rain, thunder, gale; the fall: a roaring wind; the forest floor:
morning birds, cicadas, the stream; the river: the brown water lapping, the jungle; the station today at dusk: crickets
and the night jungle; the memories: soft wind in the trees). One-shots sit on the picture events of ep16.js (the bolt,
the split, the tumble, the landing in the canopy, waking, the cloth, the steps, the wading, the boat, the workers, the
outboard, the film camera, the binoculars, the loop). Music: the Zelva bed (brain/zelva-music.md): a wide dark ambience
from the hook to the river, an emotional orchestral piece from the rescue on, one +6 dB swell at ~75-85 % of the runtime.
usage: python3 pipeline/three/sfx_real_ep16.py <voice.wav (placed)> <out fx wav> [music stem wav]"""
import os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'audio'))
from realsfx import Mix, es, ovx, shots_from, cuts_and_cards  # noqa: E402
import music_plan  # noqa: E402
from music_plan import Q, IN, OUT, score  # noqa: E402

DUR, O = 82.0, 0.3
V = lambda x: x + O
SETS, CARDS = shots_from(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'src', 'ep16.js'), DUR, O)

m = Mix(DUR, seed=16)
# ---- real recordings (Openverse CC0), each with an earshot fallback ----
cabin = ovx('airplane cabin interior', id='4f938c61-e898-49a6-b55f-c0864228b5bc', fallback=es('space_hum/ship', seed=16).lp(500))
props = ovx('propeller airplane', id='2e81cb4f-87c0-4444-a7eb-51d668afabce', fallback=es('helicopter/rotor', seed=16).lp(900))
lap = ovx('river water lapping', id='47f4ec5a-c682-49cc-af6d-ad980719d972', fallback=es('stream/river', seed=16))
cicadas = ovx('cicadas', id='635ca943-32b1-4067-844d-06690d2d24f5', fallback=es('night/crickets', seed=16)).lp(5000)
# ---- earshot ----
wind = es('wind/open', seed=16)
gale = es('wind/gale', seed=16)
mount = es('wind/mountain', seed=16)
rain = es('rain/roof', seed=16).lp(4000)
thunder = es('thunder/roll', seed=16)
birds = es('forest/morning', seed=16)
trickle = es('stream/trickle', seed=16)
river = es('stream/river', seed=16).lp(2500)
jnight = es('jungle/night', seed=16).lp(5000)
crickets = es('night/crickets', seed=16).lp(6000)
trees = es('wind/trees', seed=16).lp(3000)


def beds(st, light):
    if st == 'airport': return [(props, -26), (wind, -26)]
    if st == 'cabin': return [(cabin, -14), (rain, -30)] if light == 'cabin' else [(cabin, -13), (rain, -22), (thunder, -26)]
    if st == 'storm': return [(rain, -14), (gale, -18), (thunder, -20), (props, -24)]
    if st == 'fall': return [(gale, -12), (mount, -18)] if light == 'fall' else [(mount, -22), (birds, -32)]
    if st == 'forest': return [(birds, -15), (cicadas, -24), (trickle, -22)]
    if st == 'river': return [(lap, -16), (river, -24), (birds, -24)] if light != 'memory' else [(trees, -20), (river, -28)]
    if st == 'station':
        if light == 'dusk': return [(jnight, -16), (crickets, -22)]
        return [(trees, -20), (birds, -24)]
    return [(wind, -24)]


for s, e, st, light in SETS:
    for clip, db in beds(st, light):
        m.bed(clip, V(max(s, -O)), V(e), db=db, fade=0.05, kind=f'bed:{st}/{light}')
# "Day after day after day." (its light is a function, so shots_from skips it): the river drifting, dusk insects
for clip, db in [(lap, -16), (river, -22), (jnight, -26)]:
    m.bed(clip, V(51.73), V(53.65), db=db, fade=0.05, kind='bed:river/days')

cuts_and_cards(m, sorted([s for s, e, st, l in SETS[1:] if s < 79.5] + [51.73]), CARDS, V, seed=160)

# ---- hook: the fall through the clouds, the storm, still in the seat, "And she lived." ----
m.at(es('whoosh/heavy', seed=16), V(-0.2), db=-11, kind='falling-past')
m.at(es('thunder/crack', seed=16), V(1.85), db=-10, kind='storm-bolt', layer='hit')
m.at(es('belt/buckle', seed=16), V(3.1), db=-15, kind='belt')
m.swell(es('rise/reverse', seed=161), V(4.3), db=-12, kind='lived-suck', layer='hit')
m.at(es('impact/suck', seed=16), V(4.3), db=-12, kind='lived')
# ---- Christmas Eve 1971, Lima: the airport, Juliane, the diploma, up the stairs ----
m.at(es('sting/soft', seed=16), V(9.12), db=-14, kind='name')
m.at(es('paper/page', seed=16), V(11.2), db=-18, kind='diploma')
m.seq(lambda i: es('step/metal', seed=i % 5 + 1).lp(3500), list(np.arange(V(13.0), V(15.0), 0.42)), db=-19, kind='stairs')
m.at(es('chirp/robin', seed=16), V(15.6), db=-22, kind='station-bird')
# ---- the cabin, the thunderstorm, lightning, the plane breaks apart ----
m.at(es('thunder/distant', seed=16), V(18.6), db=-16, kind='far-thunder')
m.at(es('thunder/crack', seed=17), V(21.15), db=-6, kind='lightning-hits', layer='hit')
m.at(es('boom/heavy', seed=16).lp(900), V(21.2), db=-10, kind='hit-boom')
m.at(es('metal/drop', seed=16).lp(1800), V(22.4), db=-12, kind='tearing')
m.at(es('explosion/far', seed=16).lp(700), V(22.7), db=-12, kind='breaks-apart')
m.at(es('whoosh/long', seed=16), V(23.4), db=-14, kind='tail-away')
# ---- outside, still in her seat, falling three thousand metres ----
m.swell(es('rise/reverse', seed=162), V(24.5), db=-11, kind='outside', layer='hit')
m.at(es('whoosh/spin', seed=16).lp(2500), V(24.8), db=-14, kind='tumble')
m.at(es('cloth/flag', seed=16), V(26.6), db=-16, kind='dress-flapping')
m.at(es('whoosh/deep', seed=16), V(28.2), db=-12, kind='falling')
m.at(es('fall/air', seed=16), V(29.6), db=-13, kind='down-to-canopy')
# ---- the jungle floor: wakes, alone, the injuries (no gore: sounds stay soft) ----
m.at(es('tree/fall', seed=16).lp(1200), V(30.3), db=-16, kind='crash-through-leaves')
m.at(es('gasp/breath', seed=16), V(31.6), db=-14, kind='wakes')
m.at(es('pad/air', seed=16), V(32.75), db=-18, kind='alone')
m.at(es('cloth/rustle', seed=16), V(33.4), db=-16, kind='holds-shoulder')
m.at(es('cloth/tear', seed=16), V(34.7), db=-16, kind='tears-strip')
m.at(es('cloth/rustle', seed=17), V(35.4), db=-17, kind='ties-strip')
m.at(es('breath/pant', seed=16), V(36.3), db=-19, kind='breathing')
# ---- the memory: her father, "find water" ----
m.at(es('note/wind_chime', seed=16), V(37.7), db=-21, kind='memory')
m.at(es('step/leaves', seed=16), V(38.2), db=-20, kind='leaf')
m.at(es('shine/sweep', seed=16), V(42.2), db=-16, kind='find-water')
# ---- she follows the water: walks, wades, floats, day after day ----
m.seq(lambda i: es('step/leaves', seed=i % 6 + 2), list(np.arange(V(46.9), V(49.2), 0.5)), db=-18, kind='walks')
m.seq(lambda i: es('step/puddle', seed=i % 4 + 1), list(np.arange(V(49.35), V(50.2), 0.42)), db=-15, kind='wades')
m.at(es('splash/small', seed=16), V(50.3), db=-16, kind='into-river')
m.at(es('water/pour', seed=16).lp(1500), V(50.8), db=-22, kind='floats')
m.seq(lambda i: es('note/felt_piano', seed=i + 16), [V(51.75), V(52.33), V(52.95)], db=-22, jitter_st=0, kind='day-after-day')
# ---- the boat, the hut, the workers, to safety ----
m.at(es('sting/reveal', seed=16), V(53.7), db=-12, kind='sees-boat', layer='hit')
m.at(es('step/wood', seed=16), V(56.0), db=-20, kind='hut-floor')
m.seq(lambda i: es('step/mud', seed=i % 5 + 1), list(np.arange(V(56.9), V(58.3), 0.45)), db=-18, kind='workers-steps')
m.bed(es('motorboat/run', seed=16).lp(1800), V(58.36), V(59.7), db=-16, fade=0.3, kind='outboard')
m.at(es('pad/warm', seed=16), V(61.5), db=-17, kind='survived')
# ---- the twist: Herzog, his plans changed, the film, today ----
m.swell(es('rise/reverse', seed=163), V(63.44), db=-11, kind='twist-suck', layer='hit')
m.at(es('impact/deep', seed=16), V(63.5), db=-7, kind='twist', layer='hit')
m.at(es('whoosh_big/reverse', seed=16), V(63.6), db=-15, kind='back-in-time')
m.at(es('paper/card', seed=17), V(65.2), db=-18, kind='ticket')
m.seq(lambda i: es('step/concrete', seed=i % 5 + 1), list(np.arange(V(68.6), V(70.4), 0.5)), db=-19, kind='walks-away')
m.bed(es('clock/mechanical', seed=16).lp(3000), V(70.6), V(72.6), db=-21, fade=0.2, kind='film-camera')
m.at(es('wings/flap', seed=16), V(72.9), db=-20, kind='bats')
m.at(es('swell/air', seed=16), V(74.3), db=-18, kind='station-wide')
# ---- would you go back? the loop back into the fall ----
m.at(es('whoosh/heavy', seed=17), V(79.45), db=-12, kind='back-to-fall')
m.swell(es('rise/air', seed=164), DUR - 0.02, db=-9, kind='loop-rise')

m.duck(sys.argv[1], bed_db=-8, shot_db=-3)


def _p(key, a, b, start, kw):
    q, oid = Q[key]
    return (q, oid, a, b, start, kw)


# 'wide' 25-80 s (Days 7 and 13) and 'spirit' 40-75 s (Days 8 and 14) lie inside ranges already used and checked
music_plan.PLAN.setdefault(16, {'pieces': [_p('wide', 0, 59.0, 25, IN), _p('spirit', 56.0, DUR, 40, OUT)],
                                'swell': (62.0, 68.5, 6)})
score(m, 16)
m.write(sys.argv[2], music_path=sys.argv[3] if len(sys.argv) > 3 else None)
