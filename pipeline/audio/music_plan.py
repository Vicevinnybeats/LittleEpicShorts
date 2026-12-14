"""Soundtrack per day (owner: music like Zelva: quiet, almost absent under the voice, swells at the twist and the end).
Each day: 1-2 pieces from Openverse (CC0/PD; CC-BY only with the credit in the post txt; never NC/ND/SA), placed on the
music stem at realsfx.MUSIC_BASE (about -30 LUFS, ducked a further 4 dB under speech) and lifted about +8 dB (-22 LUFS)
at the twist and the outro, with long fades and crossfades (no hard ends).
PLAN[day] = {'pieces': [(query, openverse id, opts, scene start a, scene end b, seconds into the piece)], 'lifts': [(a, b, db)]}
Times here are SCENE times (voice + O)."""
from realsfx import ovx

PLAN = {}


def score(m, day):
    p = PLAN.get(day)
    if not p: return False
    for q, oid, opts, a, b, start in p['pieces']:
        c = ovx(q, id=oid, **opts)
        m.music(c, a, b, start=start)
    for a, b, db in p['lifts']:
        m.music_level(a, b, db)
    return True
