"""lf01 (Joe Simpson, 10:52): music stem + a quiet mountain-wind bed, scene time = voice time.
Music sits at -26 LUFS (owner rule 18 Dec: emotional music low under the voice; realsfx MUSIC_BASE -33 +7 dB).
Chapters (scene s): 0 cold open, 44.9 face, 126.8 fall, 171.9 lowering, 235.4 knife, 298 crevasse, 375.5 crawl,
505.7 last night, 558 after. usage: python3 pipeline/three/music_lf01.py <voice.wav> <out fx.wav> <out music.wav>"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'audio'))
from realsfx import Mix, es, ovx  # noqa: E402
from music_plan import Q, OPTS  # noqa: E402

DUR = 652.57
DB = 9.0  # -33 + 9, minus the voice ducking = about -26 LUFS
m = Mix(DUR)
# fx: only a low wind bed (the voice carries the story)
m.bed(es('wind/mountain', seed=7), 0, DUR, db=-6, kind='wind')
IN = {'fade_in': 2.5, 'fade_out': 3.0, 'lp': 3500}
X = {'fade_in': 3.0, 'fade_out': 3.0, 'lp': 3800}
OUT = {'fade_in': 3.0, 'fade_out': 2.5, 'lp': 4500}
plan = [('thriller', 0, 47.0, 405, IN),     # cold open: storm, rope, knife
        ('wide', 44.0, 129.0, 25, X),        # the face nobody had climbed
        ('tension', 126.0, 238.0, 52, X),    # the fall + the lowering
        ('thriller', 235.0, 301.0, 200, X),  # the knife
        ('tension', 298.0, 378.0, 60, X),    # the crevasse
        ('wide', 375.0, 442.0, 0, X),        # the crawl (the piece is ~2 min: split)
        ('spirit', 439.0, 508.0, 0, X),       # the crawl, second half
        ('thriller', 505.0, 561.0, 300, X),  # the last night
        ('uplift', 558.0, DUR, 40, OUT)]     # after: he lives
for key, a, b, start, kw in plan:
    q, oid = Q[key]
    m.music(ovx(q, id=oid, **OPTS), a, b, start=start, db=DB, **kw)
m.music_level(560.0, 567.0, 4)  # one swell when Simon hears him
m.duck(sys.argv[1], bed_db=-8, shot_db=-3)
m.write(sys.argv[2], music_path=sys.argv[3])
