"""Day 27 (Beck Weathers: left for dead in a storm high on Mount Everest, May 1996; he got up and walked back into camp)
with REAL sounds: Openverse (CC0/PD) + earshot. Beds follow the place of each shot (the ridge: thin high wind; the storm:
a howling gale and blowing snow; the night: the gale, lower; the col in the morning and afternoon: a steady wind, the
tents flapping; the glacier valley: a calm wind, then the helicopter; the house in Dallas: a quiet room, a clock; the
hospital: the room, the monitor).
One-shots sit on the picture events of ep27.js (steps in the snow, the mitt to his eyes, sitting on the rock, the storm
arriving, the fall, the frost, the climbers' steps, the phone ringing and the handset, the eyes opening, getting up, the
camp, the helicopter, the bandages, the twist, the laugh).
Music: the Zelva bed (brain/zelva-music.md): tension from the storm to the wake-up, uplift from "he gets up" on, one +6 dB
swell around 78-86 % of the runtime. Nothing marks a death: the phone call is a ring, a click and a hush.
usage: python3 pipeline/three/sfx_real_ep27.py <voice.wav (placed)> <out fx wav> [music stem wav]"""
import os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'audio'))
from realsfx import Mix, es, ovx, shots_from, cuts_and_cards  # noqa: E402
import music_plan  # noqa: E402
from music_plan import score, Q, IN, OUT  # noqa: E402

DUR, O = 84.6, 0.3
V = lambda x: x + O
SETS, CARDS = shots_from(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'src', 'ep27.js'), DUR, O)
SETS.sort()

m = Mix(DUR, seed=27)
# ---- real recordings (Openverse CC0/PD), each with an earshot fallback ----
gale = ovx('blizzard wind', id='915dead1-c329-4f8d-8cfa-c696b8422db3', fallback=es('wind/gale', seed=27)).lp(6000)
heliRec = ovx('helicopter', id='e4c52a93-1d40-44e5-acab-c8cf722987e6', fallback=es('helicopter/rotor', seed=27)).lp(6000)
clockRec = ovx('clock ticking', id='e145fc8d-5502-48c2-9046-4cc8431d5e12', fallback=es('clock/ticktock', seed=27)).lp(6000)
# ---- earshot ----
mount = es('wind/mountain', seed=27)
windHi = es('wind/open', seed=28).hp(300)
galeEs = es('wind/gale', seed=28)
flap = es('cloth/flag', seed=27).lp(3000)
room = es('room_tone/quiet', seed=27)
hum = es('fridge/hum', seed=27).lp(400)


def beds(s, st, light):
    if st == 'ridge':
        if light in ('gather',): return [(mount, -14), (galeEs, -18), (windHi, -24)]
        return [(mount, -17), (windHi, -28)]
    if st == 'col':
        if light in ('storm', 'night'): return [(gale, -10), (galeEs, -14), (flap, -22)]
        return [(mount, -16), (flap, -23), (windHi, -27)]
    if st == 'cwm':
        if s >= 64.5: return [(heliRec, -12), (mount, -22)]
        return [(mount, -18), (windHi, -28)]
    if st == 'home': return [(room, -14), (clockRec, -28), (hum, -32)]
    if st == 'hosp': return [(room, -14), (hum, -27)]
    return [(room, -14)]


for s, e, st, light in SETS:
    for clip, db in beds(s, st, light):
        m.bed(clip, V(max(s, -O)), V(e), db=db, fade=0.05, kind=f'bed:{st}/{light}')

cuts_and_cards(m, [s for s, e, st, l in SETS[1:] if s < 81], CARDS, V, seed=270)

# ---- hook: the storm, then the late light and his steps into camp ----
m.at(es('wind/gale', seed=29).lp(3000), V(-0.2), db=-12, kind='hook-gust')
m.at(es('heart/beat', seed=27), V(1.0), db=-19, kind='hook-heart')
m.seq(lambda i: es('step/snow', seed=i % 6 + 1), list(np.arange(V(2.95), V(5.5), 0.55)), db=-17, kind='hook-steps')
# ---- the ridge: Beck, the view, the rope ----
m.at(es('sting/soft', seed=27), V(5.7), db=-18, kind='name')
m.at(es('cloth/rustle', seed=27).lp(4000), V(7.0), db=-20, kind='strap')
m.at(es('whoosh/airy', seed=27), V(9.0), db=-17, kind='the-view')
m.seq(lambda i: es('step/snow', seed=i % 6 + 2), list(np.arange(V(9.2), V(11.8), 0.6)), db=-21, kind='ridge-steps')
m.seq(lambda i: es('step/snow', seed=i % 6 + 3), list(np.arange(V(12.1), V(14.1), 0.7)), db=-19, kind='rope-steps')
m.at(es('whoosh/rope', seed=27), V(12.4), db=-20, kind='rope-slide')
# ---- the eyes; the blur; he stops and sits ----
m.at(es('cloth/rustle', seed=28).lp(4000), V(14.5), db=-19, kind='mitt-to-eyes')
m.at(es('pad/air', seed=27), V(17.4), db=-18, kind='surgery-hush')
m.at(es('drone/dark', seed=27).lp(1500), V(19.7), db=-20, kind='blur')
m.at(es('land/dirt', seed=27).lp(3000), V(23.75), db=-17, kind='sit-rock')
m.at(es('note/felt_piano', seed=27), V(24.6), db=-19, kind='waits')
# ---- the storm ----
m.swell(es('riser/dark', seed=271), V(26.7), db=-12, kind='storm-rise')
m.at(es('thunder/distant', seed=27).lp(2500), V(26.9), db=-15, kind='storm-rumble')
m.at(es('whoosh/heavy', seed=27).lp(2500), V(28.35), db=-12, kind='huge-one')
m.at(es('wind/gale', seed=30).lp(4000), V(29.9), db=-9, kind='WIND', layer='hit')
m.at(es('whoosh/long', seed=27).hp(400), V(30.65), db=-12, kind='SNOW')
m.at(es('power_down/fall', seed=27).lp(1500), V(31.4), db=-13, kind='DARKNESS')
m.seq(lambda i: es('step/snow', seed=i % 6 + 4), list(np.arange(V(32.7), V(35.9), 0.62)), db=-16, kind='storm-steps')
m.at(es('breath/pant', seed=27).lp(4000), V(33.6), db=-21, kind='breath')
m.at(es('land/heavy', seed=27).lp(2000), V(36.55), db=-11, kind='falls-knees')
m.at(es('step/powder', seed=27), V(37.2), db=-14, kind='falls-snow')
m.at(es('ice/crack', seed=27).lp(5000), V(38.2), db=-17, kind='freeze')
m.at(es('teeth/chatter', seed=27).lp(4000), V(38.8), db=-24, kind='cold')
# ---- the morning: the climbers find him ----
m.at(es('whoosh/soft', seed=27), V(39.8), db=-18, kind='to-morning')
m.seq(lambda i: es('step/snow', seed=i % 6 + 1), list(np.arange(V(39.9), V(41.8), 0.5)), db=-19, kind='climbers-steps')
m.at(es('step/powder', seed=28), V(42.0), db=-17, kind='kneel')
m.at(es('sigh/person', seed=27).lp(4000), V(43.0), db=-22, kind='sigh')
m.seq(lambda i: es('step/snow', seed=i % 6 + 2), list(np.arange(V(43.3), V(44.6), 0.5)), db=-21, kind='walk-away')
# ---- home: the phone; "her husband is dead" (a hush, nothing more) ----
m.seq(lambda i: es('phone/ring', seed=27), [V(44.7), V(45.75)], db=-15, kind='phone-ring')
m.at(es('click/snap', seed=27), V(46.5), db=-15, kind='handset-up')
m.at(es('reverse_swell/breath', seed=27), V(47.2), db=-15, kind='the-news')
m.at(es('gasp/breath', seed=27).lp(5000), V(47.5), db=-19, kind='gasp')
# ---- on the mountain: he opens his eyes; the family; he gets up; into camp ----
m.at(es('whoosh/airy', seed=28), V(49.3), db=-17, kind='to-mountain')
m.at(es('heart/beat', seed=28), V(50.0), db=-15, kind='heart-1')
m.at(es('heart/beat', seed=29), V(50.9), db=-14, kind='heart-2')
m.at(es('sting/reveal', seed=27), V(51.0), db=-15, kind='eyes-open', layer='hit')
m.at(es('pad/warm', seed=27), V(52.7), db=-15, kind='family')
m.at(es('laugh/person', seed=27).lp(5000), V(53.3), db=-23, kind='family-laugh')
m.swell(es('rise/air', seed=272), V(55.15), db=-12, kind='gets-up')
m.at(es('step/powder', seed=29), V(55.4), db=-15, kind='push-up')
m.seq(lambda i: es('step/snow', seed=i % 6 + 3), list(np.arange(V(56.9), V(60.4), 0.6)), db=-17, kind='into-camp')
m.at(es('gasp/breath', seed=28).lp(5000), V(59.0), db=-18, kind='camp-gasp')
m.at(es('cloth/flag', seed=28).lp(3000), V(58.6), db=-20, kind='tent-flap')
# ---- the rescue ----
m.seq(lambda i: es('step/snow', seed=i % 6 + 1), list(np.arange(V(60.7), V(62.2), 0.45)), db=-18, kind='helped-steps')
m.at(es('phone/ring', seed=28).lp(4000), V(62.35), db=-24, kind='calls')
m.at(es('pass/air', seed=27), V(64.6), db=-15, kind='heli-pass')
m.at(es('helicopter/rotor', seed=28).lp(3000), V(66.1), db=-14, kind='cockpit-rotor')
m.at(es('door/slide', seed=27), V(67.6), db=-15, kind='heli-door')
m.swell(es('riser/rush', seed=273), V(68.7), db=-12, kind='lift-off', layer='hit')
m.at(es('whoosh_big/swell', seed=27).lp(2500), V(68.9), db=-15, kind='lift-wash')
# ---- hospital; alive ----
m.at(es('whoosh/soft', seed=28), V(69.85), db=-17, kind='to-hosp')
m.at(es('cloth/rustle', seed=29).lp(3500), V(70.3), db=-21, kind='bandage')
m.at(es('sigh/person', seed=28).lp(4000), V(72.2), db=-19, kind='alive-breath')
m.at(es('sting/soft', seed=28), V(72.05), db=-15, kind='alive')
# ---- the twist; the family; would you climb ----
m.swell(es('rise/reverse', seed=274), V(73.62), db=-12, kind='twist-suck', layer='hit')
m.at(es('impact/deep', seed=27), V(73.64), db=-8, kind='twist', layer='hit')
m.at(es('laugh/person', seed=28).lp(5000), V(75.2), db=-19, kind='laugh')
m.at(es('heartbeat/pulse', seed=27), V(77.2), db=-15, kind='heartbeat')
m.at(es('whoosh/airy', seed=29), V(78.9), db=-17, kind='to-ridge')
m.at(es('shine/sweep', seed=27), V(79.2), db=-19, kind='sunrise')
m.at(es('wind/gale', seed=31).lp(3000), V(81.8), db=-14, kind='loop-gust')
m.swell(es('rise/air', seed=275), DUR - 0.02, db=-9, kind='loop-rise')

m.duck(sys.argv[1], bed_db=-8, shot_db=-3)


def _p(key, a, b, start, kw):
    q, oid = Q[key]
    return (q, oid, a, b, start, kw)


# tension 70-140 s and uplift 45-110 s were used and checked on Days 20 and 24; same ranges here
music_plan.PLAN.setdefault(27, {'pieces': [_p('tension', 0, 56.0, 70, IN), _p('uplift', 54.5, DUR, 45, OUT)],
                                'swell': (66.0, 72.0, 6)})
score(m, 27)
m.write(sys.argv[2], music_path=sys.argv[3] if len(sys.argv) > 3 else None)
