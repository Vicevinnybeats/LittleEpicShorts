"""Day 31 (the recap: all 30 heroes of Unbelievable Luck in a hall of numbered plinths) with REAL sounds: earshot designs.
Bed: a warm quiet hall (room tone, a far soft murmur). One small cue on each hero, from that hero's story (a bolt crack
for the ranger, a splash for the sea stories, a page for the lottery, a whoosh for the falls...), the cuts and cards from
the shot list, then "who was the luckiest?", a whip to the far end, the "?" plinths, the season-two sting.
Music: the Zelva bed (brain/zelva-music.md): a wide, warm piece under the roll call, an uplifting piece from the question
on, one +6 dB swell at ~80 %.
usage: python3 pipeline/three/sfx_real_ep31.py <voice.wav (placed)> <out fx wav> [music stem wav]"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'audio'))
from realsfx import Mix, es, shots_from, cuts_and_cards  # noqa: E402
import music_plan  # noqa: E402
from music_plan import Q, IN, OUT, score  # noqa: E402

DUR, O = 82.8, 0.3
V = lambda x: x + O
SETS, CARDS = shots_from(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'src', 'ep31.js'), DUR, O)

m = Mix(DUR, seed=31)
room = es('space_hum/ship', seed=31).lp(300)
for s, e, st, light in SETS:
    m.bed(room, V(max(s, -O)), V(e), db=-28, fade=0.05, kind=f'bed:{st}/{light}')
cuts_and_cards(m, sorted([s for s, e, st, l in SETS[1:] if s < 81.0]), CARDS, V, seed=310)

# ---- hook ----
m.at(es('whoosh/heavy', seed=31), V(0.0), db=-14, kind='into-the-hall')
m.at(es('swell/air', seed=31), V(1.4), db=-18, kind='30-stories')
m.at(es('note/felt_piano', seed=31), V(3.1), db=-20, kind='question')
# ---- one small cue per hero (voice start of each line + 0.25 s) ----
SEG = [5.56, 8.36, 10.92, 14.76, 17.42, 19.76, 22.20, 25.10, 27.24, 29.96, 32.54, 35.06, 37.12, 38.72, 40.50, 42.44,
       44.54, 46.66, 48.86, 51.28, 54.22, 57.00, 58.54, 59.76, 61.24, 63.54, 65.08, 67.46, 69.46, 71.40]
CUE = [('pad/air', -20), ('whoosh/deep', -16), ('splash/small', -16), ('thunder/clap', -18), ('bubble/rise', -16),
       ('whoosh/deep', -16), ('impact/deep', -14), ('wings/flap', -18), ('splash/big', -18), ('riser/dark', -18),
       ('note/metal_ping', -18), ('step/powder', -18), ('note/glass_clink', -16), ('splash/big', -16), ('ice/crack', -16),
       ('chirp/robin', -20), ('paper/page', -14), ('wind/gale', -18), ('splash/small', -16), ('cloth/rustle', -16),
       ('note/kalimba', -18), ('ice/crack', -16), ('drip/drop', -16), ('cloth/rustle', -16), ('waves/pebbles', -16),
       ('coin/drop', -14), ('step/snow', -16), ('splash/small', -16), ('whoosh/deep', -16), ('drip/drop', -16)]
for k, (t, (name, db)) in enumerate(zip(SEG, CUE)):
    m.at(es(name, seed=31 + k), V(t + 0.25), db=db, kind=f'day{k + 1}')
# ---- who was the luckiest? the far end, season two ----
m.swell(es('rise/reverse', seed=311), V(73.7), db=-12, kind='question-suck', layer='hit')
m.at(es('impact/suck', seed=31), V(73.74), db=-12, kind='question')
m.at(es('note/kalimba', seed=32), V(75.4), db=-18, kind='pick-a-number')
m.at(es('whoosh_big/reverse', seed=31), V(77.0), db=-14, kind='twist-whip', layer='hit')
m.at(es('sting/reveal', seed=31), V(78.7), db=-14, kind='question-marks')
m.at(es('crowd/cheer', seed=31).lp(4000), V(81.2), db=-22, kind='season-two')
m.at(es('sting/soft', seed=32), V(81.15), db=-12, kind='season-two-sting', layer='hit')
m.swell(es('rise/air', seed=312), DUR - 0.02, db=-10, kind='end-rise')

m.duck(sys.argv[1], bed_db=-8, shot_db=-3)


def _p(key, a, b, start, kw):
    q, oid = Q[key]
    return (q, oid, a, b, start, kw)


# 'wide' from 25 s (Day 7: 25-88) and 'uplift' from 45 s (Days 4/12) lie inside ranges already used and checked
music_plan.PLAN.setdefault(31, {'pieces': [_p('wide', 0, 62.0, 25, IN), _p('uplift', 60.0, DUR, 45, OUT)],
                                'swell': (66.0, 72.5, 6)})
score(m, 31)
m.write(sys.argv[2], music_path=sys.argv[3] if len(sys.argv) > 3 else None)
