"""Day 11 (Stanislav Petrov, the false alarm of 26 September 1983) with REAL sounds: Openverse (CC0) + earshot.
Beds follow the place of each shot (the quiet bunker, the bunker in alarm, the night outside, orbit, the cloud sea,
the flat, the award hall); one-shots sit on the picture events of ep11.js (the phone, the clock, the alarm at 21.5,
"Launch" at 24.72, one-two-five missiles, the operators turning, the radar, the phone call, the wait, the clouds,
the twist, the closed file, the award). Music: the Zelva bed (brain/zelva-music.md): the dark drone under the danger,
the emotional piano at the payoff, one +6 dB swell at ~86 % of the runtime. The plan is added to music_plan.PLAN here.
usage: python3 pipeline/three/sfx_real_ep11.py <voice.wav (placed)> <out fx wav> [music stem wav]"""
import os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'audio'))
from realsfx import Mix, es, ovx, shots_from, cuts_and_cards  # noqa: E402
import music_plan  # noqa: E402
from music_plan import score, Q, IN, OUT  # noqa: E402

DUR, O = 80.4, 0.3
V = lambda x: x + O
SETS, CARDS = shots_from(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'src', 'ep11.js'), DUR, O)
# the 20.66 shot has a light function (bunker -> alarm at 21.5) that the regex skips
SETS = sorted(SETS + [(20.66, 21.5, 'bunker', 'bunker'), (21.5, 22.8, 'bunker', 'alarm')])
ALARM_T = 21.5
FS = {'source': 'freesound'}

m = Mix(DUR, seed=11)
# ---- real recordings (Openverse CC0), each with an earshot fallback ----
klax = ovx('alarm siren', id='fd0e0225-3928-4965-8da6-6655f5b6503e', fallback=es('warning/pulse', seed=11), **FS)  # "Alarm 0"
beeps = ovx('warning alarm beep', id='a8d6c208-769b-4c2b-aab3-6f72aa63678a', fallback=es('notify/pair', seed=11))  # computer beeps
warn = ovx('warning alarm beep', id='e107a062-0c27-477e-bfec-b4149ddb32e6', fallback=es('warning/pulse', seed=12))  # one warning beep
hum = ovx('spaceship interior', id='a4ba07bc-5f77-4655-9c36-8de3b7b8a2ef', fallback=es('drone/dark', seed=11)).lp(700)  # machine-room hum
static = ovx('radio static', id='9882c390-e68f-4f43-b9fc-31c39b1ea292', fallback=es('wind/window', seed=19).bp(900, 3200)).bp(500, 3500)
crowd = ovx('crowd murmur', id='9783c4b5-b89a-4cc8-ab1f-b8dc4f6259d3', fallback=es('cafe/busy', seed=11).lp(2500)).lp(3000)
# ---- earshot ----
room = es('room_tone/quiet', seed=11)
night = es('night/crickets', seed=11)
trees = es('wind/trees', seed=11)
dawn = es('forest/morning', seed=11)
space = es('wind/open', seed=11).lp(250)
high = es('wind/mountain', seed=11)
city = es('city/distant', seed=11)
tick = es('clock/ticktock', seed=11)
heart = es('heart/beat', seed=11)
clap = es('applause/audience', seed=11)


def beds(s, st, light):
    if st == 'bunker':
        if light == 'alarm':
            k = -15 if s < 28.9 or s >= 75 else -21     # loud when it starts, then it sits under the voice
            return [(hum, -12), (klax, k), (beeps, -22)]
        return [(hum, -11), (room, -12), (beeps, -26)]
    if st == 'out':
        return [(dawn, -10), (trees, -16)] if light == 'dawn' else [(night, -11), (trees, -14)]
    if st == 'orbit': return [(space, -12)]
    if st == 'clouds': return [(high, -10), (space, -16)]
    if st == 'flat': return [(room, -8), (tick, -18), (city, -18)]
    if st == 'hall': return [(crowd, -14), (room, -12)]
    return [(room, -10)]


for s, e, st, light in SETS:
    for clip, db in beds(s, st, light):
        m.bed(clip, V(max(s, -O)), V(e), db=db, fade=0.05, kind=f'bed:{st}/{light}')

cuts_and_cards(m, [s for s, e, st, l in SETS[1:] if s < 78 and s not in (21.5,)], CARDS, V, seed=110)

# ---- hook: the alarm already ringing, the screen flashing ----
m.at(warn, V(-0.2), db=-12, kind='hook-beep')
# ---- he lifts the phone (4.27), the owl outside (8.18), the typewriter log (11.23), the clock (14.87) ----
m.at(es('switch/small', seed=11).lp(3500), V(4.45), db=-12, kind='phone-lift')
m.at(es('owl/hoot', seed=11), V(8.9), db=-16, kind='owl')
m.seq(lambda i: es('typewriter/key', seed=i % 6 + 1), list(np.arange(V(11.5), V(13.2), 0.23)), db=-16, kind='log-keys')
m.seq(lambda i: es('clock/tick', seed=i % 4 + 1), list(np.arange(V(14.95), V(16.2), 0.5)), db=-14, kind='clock')
# ---- the alarm goes off: a reverse rise into the first klaxon, the screen flash ----
m.swell(es('rise/reverse', seed=111), V(ALARM_T), db=-9, kind='suck', layer='hit')
m.at(es('impact/deep', seed=11), V(ALARM_T), db=-5, kind='alarm-hit', layer='hit')
m.at(warn, V(22.9), db=-10, kind='flash')
# ---- "Launch." ----
m.at(es('impact/deep', seed=12), V(24.72), db=-3, kind='launch', layer='hit')
m.at(es('sting/reveal', seed=11), V(24.75), db=-11, kind='launch-sting')
# ---- one, another, five: a beep with each new track on the map ----
m.seq(lambda i: warn, [V(25.65), V(26.65), V(27.72)], db=-9, jitter_st=0, kind='missile-beeps')
# ---- the chain of command, the room looks at him: chairs turn, the heart under the decision ----
m.at(es('rise/air', seed=11), V(36.6), db=-12, kind='rise')
m.seq(lambda i: es('office_chair/roll', seed=i + 1), [V(38.5), V(38.9), V(39.3)], db=-14, kind='chairs')
m.bed(heart, V(38.4), V(50.0), db=-15, fade=0.6, kind='heart')
m.seq(lambda i: es('clock/tick', seed=i % 4 + 5), list(np.arange(V(32.25), V(33.15), 0.25)), db=-15, kind='clock-fast')
# ---- the ground radar shows nothing: one empty sweep ----
m.at(es('notify/single', seed=11).lp(2500), V(49.2), db=-14, kind='radar-sweep')
m.bed(static, V(47.14), V(48.94), db=-24, fade=0.2, kind='radar-hiss')
# ---- he picks up the phone (50.09) and says it: false alarm ----
m.at(es('switch/small', seed=12).lp(3500), V(50.3), db=-11, kind='phone-pickup')
m.bed(static, V(50.4), V(52.8), db=-28, fade=0.2, kind='line-hiss')
# ---- the wait: the clock alone (the klaxon is already lower) ----
m.seq(lambda i: es('clock/tick', seed=i % 4 + 1), list(np.arange(V(55.0), V(58.5), 0.5)), db=-14, kind='wait-clock')
# ---- he was right: a soft sting, the sunlight on the clouds ----
m.at(es('sting/soft', seed=11), V(58.65), db=-11, kind='right')
m.at(es('shine/sweep', seed=11), V(59.95), db=-12, kind='glint')
m.at(es('shine/sweep', seed=12), V(61.35), db=-14, kind='glint')
# ---- the twist: no medal, the file closes, the door, years pass ----
m.swell(es('rise/reverse', seed=112), V(63.33), db=-10, kind='suck', layer='hit')
m.at(es('impact/deep', seed=13), V(63.33), db=-4, kind='twist', layer='hit')
m.at(es('book/close', seed=11), V(64.6), db=-9, kind='file-shut')
m.at(es('door/shut', seed=11), V(65.95), db=-12, kind='door')
# ---- honoured: the applause in the hall ----
m.bed(clap, V(69.3), V(71.34), db=-14, fade=0.4, kind='applause')
# ---- the end: back in the bunker, the rise into the loop ----
m.swell(es('rise/air', seed=113), DUR - 0.02, db=-9, kind='loop-rise')

m.duck(sys.argv[1], bed_db=-8, shot_db=-3)


def _p(key, a, b, start, kw):
    q, oid = Q[key]
    return (q, oid, a, b, start, kw)


# thriller 405-465.5 s lies inside the range checked for dropouts (Days 1 and 9); the piano from 10 s (Day 3 used 0)
music_plan.PLAN.setdefault(11, {'pieces': [_p('thriller', 0, 60.5, 405, IN), _p('piano', 57.5, DUR, 10, OUT)],
                                'swell': (69.4, 75.5, 6)})
score(m, 11)
m.write(sys.argv[2], music_path=sys.argv[3] if len(sys.argv) > 3 else None)
