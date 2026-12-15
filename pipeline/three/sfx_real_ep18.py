"""Day 18 (British Airways Flight 5390, 10 June 1990) with REAL sounds: Openverse (CC0) + earshot.
Beds follow the place of each shot (the calm cockpit in the climb: the airliner hum; the cockpit after the window goes:
a roaring gale over the engines and the warning tones; outside on the nose: wind and jet; the cabin: the airliner
interior; the apron and the runway: open wind and the engines; the hospital: a quiet room and a soft monitor beep; the
hangar the night before: a big empty room and the far hum of the lamps; the bolts macro: a dead quiet room).
One-shots sit on the picture events of ep18.js (the walk out, the take-off roll, the bang and the pane, the papers and
the door, the wind, Ogden's grip, the dive, the hands, the landing, the bed, the twist, the ratchet, the bolts).
Music: the Zelva bed (brain/zelva-music.md): a dark low tension bed through the flight, the uplifting piece from the
landing on, one +6 dB swell at ~78-86 % of the runtime. No gore, no screams: only wind, engines and alarms.
usage: python3 pipeline/three/sfx_real_ep18.py <voice.wav (placed)> <out fx wav> [music stem wav]"""
import os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'audio'))
from realsfx import Mix, es, ovx, shots_from, cuts_and_cards  # noqa: E402
import music_plan  # noqa: E402
from music_plan import score, Q, IN, OUT  # noqa: E402

DUR, O = 76.4, 0.3
V = lambda x: x + O
SETS, CARDS = shots_from(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'src', 'ep18.js'), DUR, O)
FS = {'source': 'freesound'}  # the cached Openverse searches (all picks below are CC0)
BANG = 21.5

m = Mix(DUR, seed=18)
# ---- real recordings (Openverse CC0), each with an earshot fallback ----
cabin = ovx('airplane cabin interior', id='4f938c61-e898-49a6-b55f-c0864228b5bc', fallback=es('wind/window', seed=18).lp(900), **FS)  # airliner interior, in flight
jet = ovx('jet engine', id='09af137c-c003-4c6d-8a89-97b8c818d161', fallback=es('pass/jet', seed=18), **FS)                            # jet engine running
spool = ovx('jet engine', id='be15070b-132f-4061-b479-69e68911cc32', fallback=es('fall/air', seed=18), **FS)                          # jet engine powering down
alarm = ovx('cockpit alarm', id='920a9f87-cb74-4279-a26a-438325415d72', fallback=es('warning/pulse', seed=18), **FS)                 # a cockpit warning tone
# ---- earshot ----
gale = es('wind/gale', seed=18)
wind = es('wind/open', seed=18)
wwin = es('wind/window', seed=18).lp(2500)
room = es('room_tone/quiet', seed=18)
hum = es('space_hum/ship', seed=18).lp(300)
fridge = es('fridge/hum', seed=18).lp(1500)
city = es('city/distant', seed=18).lp(1500)
heart = es('heart/beat', seed=18)


def beds(s, st, light):
    calm = s < BANG or s >= 58.8
    if st == 'air':
        if light == 'cock': return [(cabin, -13), (room, -24)]
        if light == 'cockWind': return [(gale, -11), (jet, -19), (alarm, -27)]
        if light == 'skyLow': return [(gale, -12), (jet, -13)]
        if calm: return [(jet, -17), (wind, -21)]
        return [(gale, -12), (jet, -16)]
    if st == 'cabin': return [(cabin, -11), (room, -22)]
    if st == 'field': return [(wind, -19), (city, -29), (jet, -26)]
    if st == 'hosp': return [(room, -12), (fridge, -27)]
    if st == 'hangar': return [(room, -12), (hum, -22), (wind, -32)]
    if st == 'macro': return [(room, -14), (hum, -28)]
    return [(room, -12)]


for s, e, st, light in SETS:
    for clip, db in beds(s, st, light):
        m.bed(clip, V(max(s, -O)), V(e), db=db, fade=0.05, kind=f'bed:{st}/{light}')

cuts_and_cards(m, [s for s, e, st, l in SETS[1:] if s < 75], CARDS, V, seed=180)

# ---- hook: the open window, the roar, the crew holding on; "and he lived." ----
m.at(es('impact/deep', seed=18).lp(700), V(-0.2), db=-12, kind='hook-thud')
m.at(es('cloth/flag', seed=18), V(0.4), db=-15, kind='sleeves-flap')
m.at(es('whoosh_big/swell', seed=18).lp(1500), V(2.2), db=-14, kind='out-to-nose')
# ---- Tim Lancaster, captain; the apron, the walk out, the stand ----
m.at(es('sting/soft', seed=18), V(7.5), db=-14, kind='name')
m.seq(lambda i: es('step/concrete', seed=i % 6 + 1).lp(3500), list(np.arange(V(7.6), V(10.8), 0.48)), db=-20, kind='walk')
m.at(es('whoosh/soft', seed=18), V(11.0), db=-18, kind='card')
# ---- take-off roll and the climb ----
m.bed(jet, V(12.6), V(14.95), db=-9, fade=0.4, kind='take-off')
m.at(es('pass/jet', seed=18).lp(2500), V(13.4), db=-13, kind='rotate')
m.at(es('whoosh/soft', seed=19), V(15.2), db=-19, kind='card-pax')
m.at(es('belt/buckle', seed=18), V(15.6), db=-18, kind='seatbelt')
m.at(es('countdown/beep', seed=18).lp(4000), V(16.4), db=-22, kind='cabin-chime')
# ---- a normal Sunday in the cockpit ----
m.at(es('tick/switch', seed=18), V(19.3), db=-20, kind='switch')
m.at(es('cloth/rustle', seed=18).lp(2500), V(20.1), db=-21, kind='belt-loose')
# ---- the bang: the window blows out ----
m.swell(es('rise/reverse', seed=181), V(BANG), db=-13, kind='suck-in', layer='hit')
m.at(es('impact/blast', seed=18).lp(2500), V(BANG), db=-6, kind='bang', layer='hit')
m.at(es('break/glass', seed=18).lp(3500), V(BANG + 0.05), db=-13, kind='pane')
m.at(es('impact/suck', seed=18), V(BANG + 0.1), db=-10, kind='decompression')
m.bed(gale, V(BANG + 0.1), V(22.0), db=-8, fade=0.05, kind='roar-in')
m.seq(lambda i: es('paper/page', seed=i + 1).lp(4000), list(np.arange(V(22.2), V(24.8), 0.45)), db=-17, kind='papers')
m.at(es('door/slide', seed=18).lp(3000), V(23.0), db=-15, kind='door-blows-in')
# ---- pulled out of his seat, through the window ----
m.at(es('whoosh/heavy', seed=18).lp(2500), V(25.6), db=-12, kind='pulled')
m.at(es('cloth/rustle', seed=19).lp(2000), V(26.6), db=-16, kind='clothes')
m.at(es('whoosh_big/swell', seed=19).lp(1800), V(27.9), db=-12, kind='out', layer='hit')
m.at(es('thump/door', seed=18).lp(900), V(28.5), db=-16, kind='onto-the-nose')
# ---- his legs caught inside; Ogden grabs him ----
m.bed(heart, V(30.3), V(32.4), db=-16, fade=0.3, kind='heart')
m.at(es('sting/soft', seed=19), V(32.6), db=-14, kind='ogden-name')
m.at(es('cloth/rustle', seed=20).lp(2000), V(33.0), db=-14, kind='grip')
m.at(es('breath/pant', seed=18).lp(3000), V(34.0), db=-17, kind='effort')
# ---- outside it's freezing; the roar ----
m.at(es('wind/gale', seed=19).lp(4000), V(36.3), db=-13, kind='freezing-gust')
m.at(es('whoosh/soft', seed=20), V(36.4), db=-19, kind='card-feet')
m.at(es('whoosh/heavy', seed=19).lp(3000), V(37.8), db=-13, kind='whip')
# ---- Atchison takes over, the dive ----
m.at(es('sting/soft', seed=20), V(39.7), db=-14, kind='atchison-name')
m.at(es('tick/switch', seed=19), V(41.2), db=-17, kind='radio')
m.at(es('riser/dark', seed=18).lp(1500), V(42.55), db=-14, kind='dive')
m.at(spool.lp(2500), V(43.2), db=-14, kind='throttle-back')
# ---- the crew take turns; they think he's gone; they don't let go ----
m.at(es('cloth/rustle', seed=21).lp(2000), V(45.6), db=-15, kind='handover')
m.at(es('pad/air', seed=18), V(47.3), db=-16, kind='gone')
m.at(es('cloth/rustle', seed=22).lp(1800), V(48.8), db=-15, kind='hands')
# ---- about 20 minutes; the landing at Southampton ----
m.at(es('whoosh/soft', seed=21), V(50.3), db=-18, kind='card-20min')
m.at(es('tyres/screech', seed=18).lp(2500), V(52.0), db=-14, kind='touchdown', layer='hit')
m.at(spool.lp(3000), V(52.3), db=-13, kind='reverse-thrust')
m.seq(lambda i: es('siren/pass', seed=i + 18).lp(2500), [V(52.6)], db=-27, kind='far-trucks')
# ---- the hospital: alive ----
m.seq(lambda i: es('countdown/beep', seed=i + 3).lp(3000), list(np.arange(V(53.6), V(58.8), 1.0)), db=-25, kind='monitor')
m.at(es('shine/sweep', seed=18), V(54.0), db=-15, kind='alive')
m.at(es('cloth/rustle', seed=23).lp(2500), V(56.2), db=-19, kind='blanket')
m.at(es('sting/soft', seed=21), V(57.8), db=-15, kind='ogden-visits')
# ---- five months later he flies again ----
m.at(es('whoosh/soft', seed=22), V(59.0), db=-18, kind='card-5months')
m.at(es('pass/jet', seed=19).lp(3000), V(59.6), db=-15, kind='flies-again')
# ---- the twist: the night before, the new window, the wrong bolts ----
m.swell(es('rise/reverse', seed=182), V(62.2), db=-11, kind='suck', layer='hit')
m.at(es('impact/deep', seed=19), V(62.2), db=-6, kind='twist', layer='hit')
m.at(es('whoosh_big/reverse', seed=18), V(62.6), db=-15, kind='back-in-time')
m.seq(lambda i: es('ratchet/wrench', seed=i + 1).lp(4000), [V(63.8), V(65.0)], db=-16, kind='ratchet')
m.at(es('metal/drop', seed=18).lp(4000), V(66.2), db=-17, kind='bolt-in-tray')
m.at(es('tick/metal', seed=18), V(67.5), db=-16, kind='bolts')
m.at(es('tick/metal', seed=19), V(68.9), db=-18, kind='thin-bolt')
# ---- would you fly again? the loop back to the window ----
m.at(es('pass/jet', seed=20).lp(2500), V(72.2), db=-16, kind='plane-away')
m.at(es('wind/gale', seed=20).lp(2000), V(73.8), db=-17, kind='back-to-window')
m.swell(es('rise/air', seed=183), DUR - 0.02, db=-9, kind='loop-rise')

m.duck(sys.argv[1], bed_db=-8, shot_db=-3)


def _p(key, a, b, start, kw):
    q, oid = Q[key]
    return (q, oid, a, b, start, kw)


# thriller 300-354 s (Days 4, 12, 14) and uplift 45-70 s (Days 4, 12) lie inside ranges already used and checked
music_plan.PLAN.setdefault(18, {'pieces': [_p('thriller', 0, 54.5, 300, IN), _p('uplift', 51.5, DUR, 45, OUT)],
                                'swell': (60.0, 66.0, 6)})
score(m, 18)
m.write(sys.argv[2], music_path=sys.argv[3] if len(sys.argv) > 3 else None)
