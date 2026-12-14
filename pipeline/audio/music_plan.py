"""Soundtrack per day, matched to the Zelva measurements (brain/zelva-music.md):
- a bed that never stops, about -33 LUFS (voice at -15), never under -40; fades in over the first ~2.5 s;
- non-rhythmic, warm and low (ambient pads/drones, piano), no drums, no vocals;
- tense under the danger, opening up (a brighter piece crossfaded in) at the payoff;
- ONE swell of about +6 dB (to -27) for 4-8 s at 70-90 % of the runtime, back to the bed for the last line;
- no outro: the music runs to the last frame (short fade with the picture).
Pieces are Openverse CC0 from freesound (all CC0: no credit needed; the cue JSON still lists them).
PLAN[day] = {'pieces': [(query, openverse id, scene start a, scene end b, seconds into the piece, music kwargs)],
             'swell': (a, b, db)}  -- times are SCENE times (voice + 0.3)."""
from realsfx import ovx

Q = {'tension': ('ambient tension', 'fb89c7f5-444a-44f0-8a64-2af5d4ce6986'),   # "Tension Ambience" (neilraouf), no pulse, low
     'thriller': ('ambient tension', 'ef6aadad-d455-4102-ba48-99703d736ddb'),  # "Thriller Ambient" (unfa), dark low drone
     'wide': ('ambient tension', '0f849cb9-ac6b-48d8-a202-5721bcf6e5a9'),      # "Wide Cinematic Ambient for Tension"
     'uplift': ('uplifting orchestral', '4051c373-fc5a-4139-b90e-637c2d22d482'),  # "Emotional Uplifting Soundtrack - For Her"
     'spirit': ('uplifting orchestral', 'e405fcf5-9e5a-43a2-a285-e6ddbe3ea6b8'),  # "Emotional Spiritual Soundtrack - Respect"
     'piano': ('emotional piano', 'f4035f1b-cb53-4881-8843-5ebc825bf34f')}    # "Free Cinematic Emotional Piano" (deadrobotmusic)
OPTS = {'by': True, 'source': 'freesound'}  # the cached search (results include CC-BY; these picks are all CC0)
IN = {'fade_in': 2.5, 'fade_out': 3.0, 'lp': 3500}      # first piece: fade in, long crossfade out
OUT = {'fade_in': 3.0, 'fade_out': 0.4, 'lp': 4500}     # payoff piece: crossfade in, ends with the picture


def _p(key, a, b, start, kw):
    q, oid = Q[key]
    return (q, oid, a, b, start, kw)


# start offsets avoid the dropouts measured in the pieces (fb89c7f5 at 48 s, ef6aadad 159-165 s)
PLAN = {
    1: {'pieces': [_p('thriller', 0, 74.0, 405, IN), _p('uplift', 71.0, 93.2, 40, OUT)], 'swell': (72.5, 79.0, 6)},
    2: {'pieces': [_p('thriller', 0, 80.0, 30, IN), _p('uplift', 77.5, 102.4, 60, OUT)], 'swell': (78.3, 84.8, 6)},
    3: {'pieces': [_p('tension', 0, 72.5, 70, IN), _p('piano', 69.5, 84.6, 0, OUT)], 'swell': (71.3, 77.3, 6)},
    4: {'pieces': [_p('thriller', 0, 64.0, 300, IN), _p('uplift', 61.0, 85.7, 45, OUT)], 'swell': (62.5, 69.0, 6)},
    5: {'pieces': [_p('tension', 0, 68.5, 52, IN), _p('piano', 65.5, 95.7, 10, OUT)], 'swell': (67.0, 73.0, 6)},
    6: {'pieces': [_p('thriller', 0, 53.0, 200, IN), _p('uplift', 50.0, 87.7, 80, OUT)], 'swell': (69.5, 76.0, 6)},
    7: {'pieces': [_p('wide', 0, 63.0, 25, IN), _p('piano', 60.0, 77.6, 20, OUT)], 'swell': (62.8, 69.5, 6)},
    8: {'pieces': [_p('spirit', 0, 55.0, 40, IN), _p('uplift', 52.0, 82.1, 40, OUT)], 'swell': (70.3, 76.8, 6)},
}


def score(m, day):
    p = PLAN.get(day)
    if not p: return False
    for q, oid, a, b, start, kw in p['pieces']:
        m.music(ovx(q, id=oid, **OPTS), a, b, start=start, **kw)
    a, b, db = p['swell']
    m.music_level(a, b, db)
    return True
