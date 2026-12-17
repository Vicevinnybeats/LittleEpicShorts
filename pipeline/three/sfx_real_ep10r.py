"""Day 10 RE-HOOK REMAKE sound (ep10r): sfx_real_ep10.py with every event mapped through episodes/luck-10-full/edl.json
(cut lines dropped, beds + whooshes for the insert shots). Was: Day 10 (Apollo 13, April 1970) with REAL sounds: Openverse (CC0) + earshot.
Beds follow the place of each shot (outside in space, the command module, the cold lunar module, Mission Control,
the engineers' room, the launch pad, re-entry, the Pacific); one-shots sit on the picture events of ep10.js
(the oxygen vent, the bang at 15.23, the warning tones, the radio, the power going off, the climb into the lander,
the switches going off, the cold, the CO2 alarm, the bag, the cardboard and the tape, re-entry, the silent radio,
the voice, the parachutes, the splashdown at 67.1, the deck, the twist, the loop back to the vent).
In space there is no sound: the outside shots get the vent/hiss of the story and a low hum, nothing more.
Music: the Zelva bed (brain/zelva-music.md): a dark drone under the danger, the uplifting piece at the payoff
("All three alive"), one +6 dB swell at ~80 % of the runtime. The day's plan is added to music_plan.PLAN here.
usage: python3 pipeline/three/sfx_real_ep10.py <voice.wav (placed)> <out fx wav> [music stem wav]"""
import os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'audio'))
from realsfx import Mix, es, ovx, shots_from, cuts_and_cards  # noqa: E402
import music_plan  # noqa: E402
from music_plan import score, Q, IN, OUT  # noqa: E402
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import edl as EDLm  # noqa: E402
E = EDLm.load(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'episodes/luck-10-full/edl.json'))

OLD_DUR, O = 84.6, 0.3
DUR = E['new_dur']
V = lambda x: EDLm.o2n(E, x + O)
Ve = lambda x: EDLm.o2n(E, x + O, 'end')
CUT = [(e['a'], e['b']) for e in E['edits'] if e['type'] == 'cut']
INS = [e for e in E['edits'] if e['type'] == 'ins']
incut = lambda x: any(a <= x + O < b for a, b in CUT)
ISET = {'A': ('space', 'space')}
SETS, CARDS = shots_from(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'src', 'ep10.js'), OLD_DUR, O)
SETS = [r for r in SETS if not incut(r[0])]
CARDS = [c for c in CARDS if not incut(c)]
FS = {'source': None}  # the cached Openverse searches (all picks below are CC0, freesound)

m = Mix(DUR, seed=10)
# ---- real recordings (Openverse CC0), each with an earshot fallback ----
cabin = ovx('spaceship interior', id='3336bf9d-b50b-4c76-b9ce-8f750ab9a8b9', fallback=es('room_tone/quiet', seed=10).lp(600))   # flying spaceship interior (room tone)
lmhum = ovx('spaceship interior', id='a4ba07bc-5f77-4655-9c36-8de3b7b8a2ef', fallback=es('room_tone/quiet', seed=11).lp(500))   # spaceship interior background noise
hiss = ovx('gas leak hiss', id='e0ca5e41-b34b-4eb6-8252-56f04a85fae9', fallback=es('swell/air', seed=10))                        # gas leak, steady
hiss2 = ovx('gas leak hiss', id='675399b3-53f7-499e-bb57-7e9e010bbfc4', fallback=es('swell/air', seed=11))                       # air hiss
rumble = ovx('rocket launch', id='ea5c6774-ef0b-4c03-82f7-b7ec569aa5a9', fallback=es('rocket/launch', seed=10))                   # launch rumble at Canaveral
beep = ovx('warning alarm beep', id='e107a062-0c27-477e-bfec-b4149ddb32e6', fallback=es('timer/done', seed=10))                   # a warning beep
comp = ovx('warning alarm beep', id='a8d6c208-769b-4c2b-aab3-6f72aa63678a', fallback=es('click/mouse', seed=10)).lp(5000)        # computer beeps and signals
roger = ovx('radio beep', id='982ea2d5-2410-4d61-b373-f32b149cf87c', fallback=es('click/mouse', seed=12))                         # walkie-talkie roger beep
bag = ovx('plastic bag', id='45575d25-ceb1-49ac-a89a-362e6ee0333b', fallback=es('paper/ball', seed=10))                          # plastic bags rustling
radio = ovx('radio static', fallback=es('wind/window', seed=19).bp(900, 3200)).bp(500, 3500)                                      # radio hiss (as Days 4 and 9)
# ---- earshot ----
room = es('room_tone/quiet', seed=10)
wind = es('wind/open', seed=10)
gust = es('wind/mountain', seed=10)
waves = es('waves/rocks', seed=10)
sea = es('waves/sand', seed=10)
heli = es('helicopter/rotor', seed=10)
fire = es('fire/whoosh', seed=10)
tick = es('clock/ticktock', seed=10)


def beds(s, st, light):
    if st == 'space':
        if 15.2 <= s < 28.5 or s < 2: return [(hiss, -16), (cabin.lp(300), -18)]   # the venting tank (the hook, the bang, after)
        return [(cabin.lp(300), -18)]                                                 # outside: almost nothing
    if st == 'cm':
        if light == 'cmDark': return [(cabin.lp(700), -14)]                           # the powered-down capsule
        return [(cabin, -10)]
    if st == 'lm':
        if light == 'lmCold': return [(lmhum.lp(500), -14), (room, -16)]               # most systems off: a thin hum, the cold
        return [(lmhum, -11)]
    if st == 'mc': return [(room, -8), (comp, -26), (radio, -30)]
    if st == 'eng': return [(room, -7), (tick, -24)]
    if st == 'pad': return [(rumble, -5), (wind, -14)]
    if st == 'fire': return [(rumble.lp(1500), -6), (gust, -10)]
    # the sea: chutes in the wind above, waves on the water, the deck
    if s < 6 or 64.9 <= s < 66.7: return [(gust, -12), (sea, -18)]
    return [(waves, -10), (wind, -16)]


for s, e, st, light in SETS:
    for clip, db in beds(s, st, light):
        m.bed(clip, V(max(s, -O)), Ve(e), db=db, fade=0.05, kind=f'bed:{st}/{light}')
for e in INS:
    st, light = ISET[e['shot']]; a = EDLm.o2n(E, e['at'], 'end')
    for clip, db in beds(e['at'] - O, st, light):
        m.bed(clip, a, a + e['d'], db=db, fade=0.05, kind=f'bed:{st}/{light}')

cuts_and_cards(m, [s for s, e, st, l in SETS[1:] if s < 82], CARDS, V, seed=100)
from realsfx import WHOOSHES  # noqa: E402
for j, e in enumerate(INS):  # cut into each re-hook shot
    m.at(es(WHOOSHES[(j + 2) % len(WHOOSHES)], seed=j + 61), EDLm.o2n(E, e['at'], 'end') - 0.03, db=-15, align='peak', kind='cut')

# ---- hook: the open bay, the oxygen hissing out ----
m.at(hiss2, V(0.0), db=-12, kind='vent')
# ---- the launch: the roar building, the tower falling away ----
m.at(es('rocket/launch', seed=10), V(10.54), db=-6, kind='launch')
m.swell(es('rise/air', seed=10), V(12.21), db=-14, kind='into-cabin')
# ---- "Then... bang.": a beat of silence, the blast, the panel flying off, the vent ----
m.swell(es('rise/reverse', seed=10), V(15.23), db=-10, kind='suck', layer='hit')
m.at(es('impact/deep', seed=10), V(15.23), db=-2, kind='bang', layer='hit')
m.at(es('explosion/near', seed=10).lp(2500), V(15.25), db=-6, kind='bang-near', layer='hit')
m.at(es('hit/metal', seed=10).lp(2800), V(15.4), db=-12, kind='panel')
m.at(hiss2, V(15.86), db=-10, kind='vent')
# ---- warning tones in the capsule, the radio call ----
m.seq(lambda i: beep, list(np.arange(V(18.1), V(21.2), 0.75)), db=-17, jitter_st=0, kind='warning')
m.at(roger, V(19.3), db=-14, kind='radio-key')
m.bed(radio, V(19.39), V(21.3), db=-26, fade=0.2, kind='radio-hiss')
m.seq(lambda i: beep, [V(22.6), V(23.2)], db=-19, jitter_st=0, kind='o2-warning')
# ---- "And power.": the capsule powers down ----
m.at(es('switch/industrial', seed=10).lp(3000), V(23.6), db=-10, kind='power-off')
# ---- the climb into the lander: the hatch, hands on the rim ----
m.at(es('lock/latch', seed=10), V(24.6), db=-12, kind='hatch')
m.at(es('velcro/rip', seed=10).lp(4000), V(25.6), db=-18, kind='suit')
# ---- "They switch almost everything off.": switches one by one ----
m.seq(lambda i: es('toggle/down', seed=i + 1), list(np.arange(V(34.3), V(36.0), 0.38)), db=-12, kind='switches')
# ---- the cold: teeth chattering, a long breath ----
m.at(es('teeth/chatter', seed=10), V(36.3), db=-15, kind='chatter')
m.at(es('sigh/person', seed=10), V(37.6), db=-16, kind='breath')
# ---- CO2: the needle creeps, the warning ----
m.seq(lambda i: es('clock/tick', seed=i + 1), list(np.arange(V(38.7), V(39.7), 0.33)), db=-16, kind='needle')
m.seq(lambda i: beep, [V(42.5), V(43.0)], db=-15, jitter_st=0, kind='co2-warning')
# ---- the square canister: a hollow knock, the clunk against the round socket ----
m.at(es('bin/lid', seed=10).lp(2500), V(44.9), db=-16, kind='canister')
m.seq(lambda i: es('metal/drop', seed=i + 1).lp(2200), [V(46.2), V(46.75)], db=-17, kind='no-fit')
# ---- the engineers: the bag, the cardboard, the tape ----
m.at(bag, V(49.9), db=-10, kind='bag')
m.at(es('paper/rip', seed=10).lp(5000), V(50.95), db=-12, kind='cardboard')
m.at(es('tape/roll', seed=10), V(51.9), db=-9, kind='tape')
# ---- the crew copies it: tape and bag in the cold cabin ----
m.at(es('tape/roll', seed=11), V(52.9), db=-12, kind='tape-cabin')
m.at(bag, V(53.4), db=-16, kind='bag-cabin')
# ---- "And it works.": the hiss of the fresh air ----
m.at(es('swell/air', seed=10), V(54.2), db=-15, kind='air')
# ---- around the Moon, the Earth rises ----
m.at(es('whoosh/low', seed=10), V(55.2), db=-12, align='peak', kind='swing')
m.swell(es('rise/air', seed=11), V(57.0), db=-16, kind='earthrise')
# ---- re-entry: the fire, the shaking ----
m.at(fire, V(58.25), db=-6, kind='fire')
m.at(es('impact/deep', seed=11).lp(1200), V(58.25), db=-8, kind='entry-thud', layer='hit')
# ---- "The radio goes silent.": the hiss, then just the room ----
m.bed(radio, V(59.02), V(60.6), db=-22, fade=0.3, kind='radio-silent')
m.seq(lambda i: es('clock/tick', seed=i + 3), list(np.arange(V(61.0), V(63.0), 1.0)), db=-20, kind='waiting')
# ---- "a voice.": the radio key and the crackle ----
m.at(roger, V(64.1), db=-11, kind='voice-key')
m.bed(radio, V(64.14), V(64.96), db=-20, fade=0.1, kind='voice-crackle')
# ---- three parachutes: the canopies snapping open ----
m.at(es('swell/air', seed=12), V(65.1), db=-10, kind='chutes-open')
m.at(es('velcro/rip', seed=11).lp(1500), V(65.2), db=-14, kind='chutes-snap')
# ---- splashdown at 67.1 ----
m.swell(es('rise/air', seed=12), V(67.1), db=-14, kind='pre-splash')
m.at(es('splash/big', seed=10), V(67.1), db=-2, kind='splash', layer='hit')
m.at(es('impact/deep', seed=12).lp(900), V(67.12), db=-8, kind='splash-thud', layer='hit')
# ---- the deck: the helicopter, the sailors cheering ----
m.bed(heli, V(68.11), V(69.92), db=-16, fade=0.3, kind='helicopter')
m.at(es('crowd/cheer', seed=10), V(68.3), db=-17, kind='cheer')
m.bed(heli, V(78.83), V(81.48), db=-22, fade=0.3, kind='helicopter-far')
# ---- the twist ----
m.swell(es('rise/reverse', seed=101), V(69.92), db=-10, kind='suck', layer='hit')
m.at(es('impact/deep', seed=13), V(69.92), db=-4, kind='twist', layer='hit')
m.at(es('sting/reveal', seed=10), V(76.16), db=-12, kind='record')
# ---- the end: back to the hissing bay (loop) ----
m.at(hiss2, V(81.6), db=-13, kind='vent-end')
m.swell(es('rise/air', seed=102), DUR - 0.02, db=-10, kind='loop-rise')

m.duck(sys.argv[1], bed_db=-8, shot_db=-3)


def _p(key, a, b, start, kw):
    q, oid = Q[key]
    return (q, oid, a, b, start, kw)


# thriller 405-474 s and uplift 40-58.6 s lie inside the ranges already checked for dropouts (Days 1, 4 and 9)
music_plan.PLAN.setdefault(10, {'pieces': [_p('thriller', 0, 69.0, 405, IN), _p('uplift', 66.0, DUR, 40, OUT)],
                                'swell': (67.2, 73.6, 6)})
P = music_plan.PLAN[10]
music_plan.PLAN['10r'] = {'pieces': [(q, oid, EDLm.o2n(E, a), DUR if b >= OLD_DUR - 1e-6 else EDLm.o2n(E, b, 'end'), st, kw) for q, oid, a, b, st, kw in P['pieces']],
                         'swell': (EDLm.o2n(E, P['swell'][0]), EDLm.o2n(E, P['swell'][1], 'end'), P['swell'][2])}
score(m, '10r')
m.write(sys.argv[2], music_path=sys.argv[3] if len(sys.argv) > 3 else None)
