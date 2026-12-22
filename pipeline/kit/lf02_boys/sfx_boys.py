"""'Ata boys long video: effects + score stems. Every cue keys on the shot starts / word times of story.js (tools/export.mjs).
Free tools only: earshot designs (pip, offline renders); the score and Kolo's guitar tune are composed here from earshot notes.
usage: python3 sfx_boys.py <voice.wav> <out dir>   -> fx.wav, music.wav (float), shots.json, cues.json"""
import json, os, subprocess, sys
import numpy as np, soundfile as sf
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(D, '..', '..', 'audio'))
from earshot.synth import patches  # noqa: E402
from realsfx import Mix, es, SR, loop_fill, movavg, Clip  # noqa: E402
voice, out = sys.argv[1:3]; os.makedirs(out, exist_ok=True)
Q = [['jumps', 9, 'he jumps'], ['touch', 11, 'touch'], ['fall16', 16, 'fall'], ['raft16', 16, 'break'], ['rips', 38, 'rips'], ['breaks39', 39, 'breaks'], ['jump55', 55, 'jumps'], ['smash', 56, 'smash'], ['trap', 65, 'trap'],
     ['breaks70', 70, 'breaks'], ['licks', 70, 'he licks'], ['gone79', 79, 'gone'], ['green', 81, "it's green"], ['chick', 84, 0], ['having', 88, 'kept having'], ['slips', 104, 'slips'], ['broken', 106, 'broken'], ['holds', 114, 'holds'],
     ['pull', 123, 'pull it'], ['loose', 124, 'loose'], ['another', 125, 'another'], ['br126', 126, 'breaks'], ['raise', 149, 'singing'], ['isnt', 156, "it isn't"], ['black', 160, 'black'], ['stephen', 164, 'Stephen'], ['yes', 172, 'Yes'],
     ['alive', 174, 'Alive'], ['arr', 178, 'arrested'], ['jail', 181, 'jail'], ['pays', 183, 'pays'], ['free', 184, 'free'], ['fair', 190, 'not fair'], ['did', 191, 0, 1], ['end', 197, 0, 1], ['w95', 95, 0], ['w93', 93, 0]]
json.dump(Q, open(out + '/q.json', 'w')); subprocess.run(['node', D + '/tools/export.mjs', out + '/q.json', out + '/shots.json'], check=True)
J = json.load(open(out + '/shots.json')); SH, E, DUR = J['shots'], J['ev'], J['total']
sh = lambda line, k=0: [s for s in SH if s['line'] == line][k]  # noqa: E731
A = lambda line, k=0: sh(line, k)['a']  # noqa: E731
CH = {c: (min(s['a'] for s in SH if s['ch'] == c), max(s['b'] for s in SH if s['ch'] == c)) for c in range(1, 11)}
m = Mix(DUR, seed=12)
# ---------- beds: runs of shots in the same air ----------
def air(s):
    st, l, n = s['set'], s['light'], s['line']
    if s['map']: return 'map'
    if st == 'under': return 'under'
    if l == 'storm': return 'storm'
    if l == 'old' and st != 'shore': return 'old'
    if st == 'rooms': return 'jail' if l == 'cell' else 'cabin' if n in (170, 171, 172) else 'room'
    if st == 'sea':
        if l in ('black', 'blackCU'): return 'dark'
        if l in ('glare', 'burn'): return 'calm'
        if l in ('drizzle', 'grey'): return 'rainsea'
        if l in ('calmN', 'dusk', 'dawn', 'red'): return 'lap'
        if l == 'gather': return 'gather'
        if l in ('turqDark', 'greyEve'): return 'rough'
        return 'boat' if n >= 157 else 'sea'
    if st == 'shore': return 'surfN' if l == 'shoreN' else 'surfSoft' if l in ('dawn', 'gold', 'old') else 'surf'
    if st in ('cliff', 'top', 'isle'): return 'height'
    if st == 'crater': return 'nightfire' if l in ('fireN', 'redCamp') else 'evening' if l in ('greenEve', 'dawn') else 'leafrain' if l == 'greenRain' else 'green'
    return 'harbour' if l != 'dusk' else 'harbdusk'
W = lambda n, seed=2: es(n, seed=seed)  # noqa: E731
BEDS = {'dark': [(W('waves/rocks', 3), -6), (W('wind/open', 5), -12), (W('rain/water', 3).lp(900), -18)], 'storm': [(W('wind/gale', 3), -4), (W('waves/rocks', 5), -5), (W('rain/wood', 2), -12), (es('rumble/quake', seed=3).lp(140), -17)],
        'under': [(es('underwater/deep', seed=2), -5)], 'calm': [(W('waves/sand', 4).lp(1800), -17), (W('wind/open', 7).lp(900), -20)], 'rainsea': [(W('rain/water', 2), -9), (W('waves/sand', 4), -15)], 'lap': [(W('waves/sand', 5).lp(2600), -13)], 'gather': [(W('wind/mountain', 5).lp(900), -9), (W('waves/rocks', 3).lp(1400), -10)],
        'rough': [(W('waves/rocks', 5), -6), (W('wind/open', 5), -13)], 'sea': [(W('waves/rocks', 4).lp(3800), -11), (W('wind/open', 7), -19)], 'boat': [(W('waves/sand', 6), -14), (es('motorboat/run', seed=2).lp(420), -17)],
        'surfN': [(W('waves/rocks', 3), -7), (W('wind/open', 5).lp(1200), -17)], 'surf': [(W('waves/rocks', 4), -9), (W('wind/open', 5), -17)], 'surfSoft': [(W('waves/pebbles', 3), -13)], 'height': [(W('wind/mountain', 4), -12), (W('waves/rocks', 4).lp(900), -18)],
        'green': [(W('forest/morning', 3), -14), (W('wind/trees', 2), -18)], 'evening': [(W('forest/morning', 4).lp(3000), -19), (W('wind/trees', 3), -18), (W('night/crickets', 3), -22)], 'nightfire': [(W('fire/camp', 2), -11), (W('jungle/night', 2), -21)], 'leafrain': [(W('rain/leaves', 2), -9)],
        'old': [(W('wind/open', 4).lp(700), -17)], 'jail': [(es('room_tone/quiet', seed=5), -13), (es('waves/pebbles', seed=3).lp(500), -23)], 'cabin': [(es('motorboat/run', seed=2).lp(260), -15), (W('waves/sand', 6).lp(800), -19)], 'room': [(es('room_tone/quiet', seed=5), -14)],
        'map': [(W('waves/sand', 5).lp(1200), -18)], 'harbour': [(W('waves/sand', 3), -16), (W('forest/morning', 5).lp(4500), -20)], 'harbdusk': [(W('waves/sand', 3), -15), (W('night/crickets', 4), -23)]}
i = 0
while i < len(SH):
    j = i
    while j + 1 < len(SH) and air(SH[j + 1]) == air(SH[i]): j += 1
    for c_, db in BEDS[air(SH[i])]: m.bed(c_, SH[i]['a'], SH[j]['b'] + 0.08, db=db, fade=0.08, kind=air(SH[i]))
    i = j + 1
P = lambda name, *t, db=-10, n=4, layer='shot', **k: m.seq(lambda q: es(name, seed=q % n + 1), list(t), db=db, kind=name, layer=layer)  # noqa: E731
def one(name, t, db, seed=2, kind=None, layer='shot', f=None, **k): c = es(name, seed=seed); m.at(f(c) if f else c, t, db=db, kind=kind or name, layer=layer, **k)
def gulls(a, b, per=2.6, db=-23):   # seabirds, far off
    for q, t in enumerate(np.arange(a + .3, b - .3, per)): m.at(es('parrot/squawk', seed=q % 4 + 1).trim(0, .7 + .3 * (q % 2)).fade(.05, .3).hp(900).pitch(3 + q % 3), t, db=db - 2 * (q % 2), align='start', pan=(-.6, .5, .1)[q % 3], kind='seabirds')
def creak(a, b, per=1.6, db=-15):
    for q, t in enumerate(np.arange(a + .2, b - .3, per)): m.at(es('swing/creak', seed=q % 3 + 1).trim(.4 + .7 * (q % 4), 1.4 + .7 * (q % 4)).pitch(-5).fade(.05, .25), t, db=db, align='start', kind='the boat creaks')
def wave(t, db=-5, seed=None): m.at(es('splash/big', seed=seed or int(t * 3) % 4 + 1).pitch(-3), t, db=db, kind='a wave hits'); m.at(es('impact/punch', seed=int(t) % 4 + 1).lp(420), t, db=db - 3, kind='a wave hits', layer='hit')
def steps(s, per=.45, name='step/pebbles', db=-15, ph=.15): P(name, *np.arange(s['a'] + ph, s['b'] - .08, per), db=db)
heart = lambda t, db=-8: m.at(es('heart/beat', seed=2).lp(300), t, db=db, kind='heart', align='start')  # noqa: E731
# ---------- 1 the black island ----------
one('impact/deep', 0.0, -5, 4, 'frame 0', 'hit'); wave(.15, -4)
for s in SH:
    if s['ch'] == 1 and air(s) == 'dark': creak(s['a'], s['b'])
for t in (A(2) + .9, A(3) + .2, A(3, 2) + .15, A(5) + .7, A(6, 1) + .5, A(8) + .5): wave(t, -8)
P('drink/pour', A(3, 2) + .1, db=-12); one('splash/big', E['jumps'] + .32, -1, 2, 'he jumps', 'hit'); one('gasp/breath', E['jumps'] - .5, -12, 2)
one('straw/bubbles', A(10) + .1, -9, 2, 'under water', f=lambda c: c.lp(1600)); heart(A(10), -7); P('splash/small', A(10, 1) + .2, A(10, 1) + .8, A(10, 1) + 1.4, db=-8); one('gasp/breath', A(10, 1) + .05, -8, 4, 'air')
one('land/soft', E['touch'], -5, 2, 'hands on land'); one('breath/pant', A(12), -14, 3, 'he pants', align='start'); one('impact/swell', A(12, 1), -10, 3, 'the world spins'); one('boom/wide', A(14), -9, 2, 'nobody here', 'hit')
one('impact/deep', A(15) + .1, -8, 2, 'fifteen months', 'hit'); gulls(A(15), A(16)); one('break/rock', E['fall16'] + .05, -7, 2, 'the cliff'); one('whoosh_big/deep', E['fall16'] + .2, -9, 3, 'he falls'); one('break/crate', E['raft16'], -5, 2, 'the raft breaks', 'hit'); wave(A(16, 1) + .2, -6)
one('gate/metal', A(17, 1) + .15, -9, 2, 'the police', f=lambda c: c.trim(0, 1.4).fade(.005, .5))
# ---------- 2 the plan ----------
gulls(A(19), A(21)); one('note/hand_bell', A(21, 1) + .1, -13, 2, 'the school bell'); P('camera/shutter', A(22), A(22, 1), A(22, 2), A(22, 3), db=-13); one('yawn/person', A(24) + .1, -17, 2, 'bored', f=lambda c: c.trim(0, 1.6).fade(.05, .3)); one('laugh/crowd', A(25) + .2, -18, 3, 'they plan', f=lambda c: c.trim(0, 1.4).fade(.05, .4))
one('snore/person', A(29) + .1, -14, 2, 'the fisherman', f=lambda c: c.trim(0, 1.9).fade(.1, .3)); P('step/floorboard', *np.arange(A(29) + .3, A(30), .42), db=-16); creak(A(30), A(31), 1.5, -14); one('knock/wood', A(30) + 1.6, -13); one('cloth/flag', A(34) + .15, -10, 2, 'the sail'); creak(A(31), A(35), 2.4, -18)
one('snore/person', A(36) - .7, -16, 3, 'asleep', f=lambda c: c.trim(0, 2.2).fade(.1, .5)); one('thunder/distant', A(36) - .2, -9, 2, 'far thunder')
# ---------- 3 eight days ----------
one('thunder/crack', A(37) + .05, -3, 2, 'the storm', 'hit')
for t in (A(37) + .5, A(37) + 2.0, A(38) + .3, A(38) + 1.4, A(40) + .4, A(41) + .8, A(42) + .6, A(42) + 2.0, A(42, 1) + .35): wave(t, -5)
one('thunder/roll', A(40, 1), -9, 3, 'thunder'); one('cloth/tear', E['rips'], -2, 2, 'the sail rips', 'hit'); one('cloth/flag', E['rips'] + .3, -8, 3); one('twigs/snap', E['breaks39'], -2, 3, 'the rudder', 'hit', f=lambda c: c.pitch(-6)); one('break/crate', E['breaks39'] + .03, -7, 3)
P('splash/small', *np.arange(A(42) + .3, A(42, 1), .62), db=-8); creak(A(43), A(48), 2.2, -15); P('tick/wood', A(45) + .15, A(46) + .15, A(50) + .15, A(51) + .15, db=-9); P('pencil/write', A(45) + .2, A(46) + .2, A(50) + .2, A(51) + .2, db=-14, n=2)
P('drip/drop', A(48, 1) + .4, A(48, 1) + 1.1, A(49) + .3, A(49) + .9, A(49) + 1.6, db=-9); one('sigh/person', A(49) + 1.2, -15); creak(A(51, 1), A(52), .9, -8); one('impact/swell', A(52, 1), -9, 3, 'an island'); gulls(A(52), A(54), 2.0, -24); one('laugh/person', A(53) + .2, -19, 2, 'joy', f=lambda c: c.trim(0, 1.1).fade(.03, .3))
heart(A(54, 1), -7); one('splash/big', E['jump55'] + .5, -1, 2, 'he jumps', 'hit'); P('splash/big', A(56) + .4, A(56) + 1.4, A(56) + 2.3, db=-8); one('break/crate', E['smash'], 0, 2, 'the rocks', 'hit'); one('tree/fall', E['smash'] - .1, -7, 2, 'the boat breaks', f=lambda c: c.trim(.5, 2.6).fade(.02, .8)); wave(E['smash'] + .1, -3)
one('breath/pant', A(57), -15, 2, 'they breathe', align='start'); one('sigh/person', A(58) + .1, -12); gulls(A(59), A(60), 1.5, -20)
# ---------- 4 the empty island ----------
gulls(A(60), A(62), 2.4, -22); one('wind/window', A(61, 1) + 1.3, -17, 4, 'no voice', align='start', f=lambda c: c.trim(0, 2.0).fade(.3, .8)); P('chicken/cluck', A(63) + .5, A(63, 1) + .7, db=-20); one('laugh/crowd', A(63) + .2, -23, 5, 'a village', f=lambda c: c.lp(1500))
one('ship_horn/blast', A(64) + .1, -24, 2, 'the ship', f=lambda c: c.lp(500).trim(0, 2.6).fade(.3, .8)); one('gate/metal', E['trap'] - .02, -2, 3, 'the trap', 'hit'); one('boom/wide', E['trap'] + .05, -6, 3, 'the trap', 'hit'); creak(A(66), A(68), 2.0, -13); one('wind/window', A(68), -16, 5, 'empty', align='start', f=lambda c: c.trim(0, 2.3).fade(.3, .8))
one('teeth/chatter', A(69, 1) + .4, -18, 2, f=lambda c: c.trim(0, 1.6).fade(.05, .3)); one('twigs/snap', E['breaks70'], -6, 2, 'the wood'); one('cloth/rustle', A(70, 1) + .3, -13, 3); P('drip/drop', A(70, 1) + .8, A(70, 1) + 1.5, E['licks'] + .4, db=-6)
gulls(A(72), A(73), 1.1, -14); P('wings/flap', A(72) + 1.4, db=-9); P('egg/crack', A(73) + .4, db=-8); one('apple/bite', A(73, 1) + .5, -13, 2, f=lambda c: c.lp(2500)); one('boom/wide', A(74, 1), -12, 2, 'a cup', 'hit'); one('drink/pour', A(74, 1) + .5, -18, 3, f=lambda c: c.trim(0, .6).fade(.03, .2)); P('tick/wood', *np.arange(A(76) + .2, A(77) - .2, .3), db=-15); one('impact/swell', A(77, 1), -12, 2, 'above them')
# ---------- 5 the garden ----------
P('step/pebbles', *np.arange(A(78) + .5, A(79, 1), .8), *np.arange(A(80) + .2, A(80, 1), .7), db=-12); one('break/rock', E['gone79'] - .25, -5, 3, 'a stone breaks off', 'hit'); one('gasp/breath', E['gone79'], -9, 4); one('land/grass', A(80, 1) + .5, -9)
one('swell/cymbal', E['green'] - 3.3, -17, 2, 'the crater', align='start', f=lambda c: c.trim(0, 4.4).fade(.6, 1.0)); gulls(A(81), A(82), 1.0, -18); one('laugh/crowd', A(81, 1) + .4, -14, 3, 'joy')
P('step/leaves', A(82) + .3, A(82, 1) + .5, db=-13); P('chicken/cluck', A(83) + .15, A(83) + .8, A(85) + .5, A(85) + 2.2, A(88, 1) + .4, A(88, 1) + 1.6, A(88, 1) + 2.6, db=-7); one('rooster/crow', E['chick'] + .05, -4, 2, 'chickens!'); one('wings/flap', A(84) + .5, -10, 3)
P('chirp/robin', E['having'] + .3, db=-16); P('step/leaves', *np.arange(A(89) + .3, A(90), .62), db=-15); one('sigh/person', A(91) + .1, -14)
rub = lambda a, b, db=-7: [m.at(es('hands/rub', seed=q % 3 + 1).hp(250).pitch(-4).trim(0, .32).fade(.02, .08), t, db=db, align='start', kind='rubbing sticks') for q, t in enumerate(np.arange(a, b, .3))]  # noqa: E731
rub(A(92) + .4, E['w93'] - .1); rub(A(94) + .1, E['w95'] - .15, -6); one('thunder/distant', A(94), -14, 3); one('sigh/person', E['w95'] + .1, -10, 3); P('tick/wood', A(96) + .5, A(96) + 1.2, A(96) + 1.9, db=-9); rub(A(97) + .1, A(97, 1) - .1, -6)
P('blow/puff', A(97, 1) + .35, db=-9); one('fire/whoosh', A(97, 1) + .95, -5, 2, 'fire!', 'hit'); one('pan/sizzle', A(98) + .2, -13, 2, f=lambda c: c.trim(0, 1.8).fade(.1, .4)); one('laugh/crowd', A(98) + .3, -16, 4); one('impact/swell', A(99, 1), -12, 3, 'the promise'); P('twigs/snap', A(100) + .6, A(100, 1) + .3, db=-15); gulls(A(102), A(103), 1.4, -16)
# ---------- 6 the leg ----------
gulls(A(103), A(104), 1.2, -16); P('step/pebbles', A(103) + 1.0, A(103) + 2.1, db=-12); one('break/rock', E['slips'] - .15, -1, 2, 'he slips', 'hit'); one('whoosh_big/deep', E['slips'], -5, 3, 'he falls'); one('break/rock', E['slips'] + .5, -8, 3, 'stones'); one('land/heavy', A(105) - .02, -3, 2, 'he lands', 'hit')
for k in (0, 1): steps(sh(105, k), .27, 'step/lawn', -11)
one('breath/pant', A(105, 1), -14, 3, align='start'); one('gasp/breath', A(106) + .2, -9, 2); one('impact/deep', E['broken'], -6, 2, 'the leg', 'hit'); one('twigs/snap', A(109) + .3, -11, 2); P('cloth/rustle', A(109, 1) + .3, A(109, 1) + 1.1, A(109, 1) + 1.9, db=-9); one('leather/grab', A(109, 1) + 2.4, -9)
steps(sh(111), .6, 'step/leaves', -16); P('tick/wood', *np.arange(A(112) + .15, A(113) - .1, .22), db=-12); P('step/leaves', A(113) + 1.2, A(113) + 2.5, db=-11); one('land/soft', E['holds'] - .1, -7); one('crowd/cheer', A(115) + .3, -21, 2, 'joy', f=lambda c: c.trim(0, 1.8).fade(.2, .5)); one('boom/wide', A(116, 0) + .1, -12, 3, 'the next fall', 'hit')
# ---------- 7 the raft ----------
P('hit/wood', A(119) + .4, A(119) + 1.2, A(119) + 1.9, db=-10); P('cloth/rustle', A(119) + .8, A(119) + 1.6, db=-12); wave(A(120) + .6, -8); P('splash/small', A(120, 1) + .4, *np.arange(A(121) + .3, A(123), .8), db=-10); creak(A(120, 1), A(123), 1.8, -15)
wave(A(123) + .5, -5); creak(A(123), A(126), .8, -8); one('twigs/snap', E['loose'], -3, 3, 'a piece comes loose', 'hit', f=lambda c: c.pitch(-5)); one('twigs/snap', E['another'], -2, 4, 'another', 'hit', f=lambda c: c.pitch(-6)); one('break/crate', E['br126'], 0, 3, 'the raft breaks', 'hit'); wave(E['br126'] + .15, -2)
P('splash/small', A(127) + .2, A(127) + .7, db=-8); one('breath/pant', A(127, 1), -13, 2, align='start', f=lambda c: c.trim(0, 2.4).fade(.05, .5)); one('fall/sub', A(130, 2), -9, 2, 'open ocean'); one('sigh/person', A(134) + .6, -13, 3); one('boom/wide', A(136) + .05, -9, 2, 'each other', 'hit')
# ---------- 8 the rules ----------
P('punch/body', A(138) + .5, db=-15); one('cloth/rustle', A(138) + .3, -10, 3); one('hit/wood', A(139) + .3, -9); steps(sh(140), .5, 'step/lawn', -12); steps(sh(140, 1), .5, 'step/pebbles', -16); one('wings/flap', A(142, 1) + .3, -12); P('twigs/snap', A(143) + .4, db=-15)
P('step/leaves', A(144) + .4, db=-13); one('pan/sizzle', A(144, 2), -14, 3, f=lambda c: c.trim(0, .9).fade(.05, .2)); P('knife/chop', A(147) + .5, A(147) + 1.3, db=-12); P('knock/hollow', A(147) + 2.0, A(148) + .5, db=-10); one('page/turn', A(150) + .4, -10); one('page/turn', A(151) + .5, -12, 3); one('laugh/crowd', A(152, 1) + .3, -17, 4)
P('whoosh/airy', A(153), A(153, 1), A(153, 2), db=-15); one('impact/swell', A(156, 1) + .02, -7, 2, "it isn't")
# ---------- 9 the boat ----------
one('ship_horn/blast', A(157) + .2, -19, 2, 'the boat', f=lambda c: c.lp(1400).trim(0, 2.4).fade(.1, .8)); gulls(A(157), A(161), 2.6, -21); one('cloth/flag', A(158, 1) + .3, -16); P('splash/small', *np.arange(A(162) + .1, A(165), .55), db=-10); one('splash/small', A(163, 1) + .2, -8); one('impact/deep', E['stephen'], -7, 3, "it's Stephen", 'hit')
one('straw/bubbles', A(165) + .1, -11, 3, 'kicking', f=lambda c: c.lp(1800)); P('water/plop', A(165) + .5, A(165) + 1.2, A(165) + 1.9, A(165) + 2.6, db=-12); P('splash/big', *[A(166) + .83 + .32 * q for q in range(5)], db=-5); one('laugh/crowd', A(166) + .4, -17, 3); P('drip/drop', A(168) + .3, A(168) + .8, A(168, 1) + .5, db=-12); one('breath/pant', A(168), -15, 3, align='start', f=lambda c: c.trim(0, 1.8).fade(.05, .4)); P('step/wood', A(169) + .3, A(169) + .8, db=-13)
rad = lambda t, d_, db=-13: m.at(es('rain/tin_roof', seed=3).trim(0, d_).bp(900, 3200).fade(.02, .06), t, db=db, align='start', kind='radio static')  # noqa: E731
P('switch/panel', A(170) + .5, A(171) - .15, A(172) + .3, db=-9); rad(A(170) + .55, .5); rad(A(170, 1) + 1.8, .3); rad(A(171), 1.7, -20); rad(A(172) - .05, .45, -11); P('clock/mechanical', A(171) + .3, A(171) + .8, A(171) + 1.3, db=-11, n=2); one('note/church_bell', A(173, 1) + .1, -14, 2, 'the funerals'); one('crowd/cheer', E['alive'] + .3, -17, 3, 'alive', f=lambda c: c.trim(0, 2.4).fade(.15, .7))
# ---------- 10 going home ----------
one('gate/metal', A(177) + .1, -12, 2, 'the police', f=lambda c: c.trim(0, 1.2).fade(.005, .4)); steps(sh(178), .42, 'step/wood', -11); one('chain/rattle', E['arr'], -7, 2, 'arrested'); one('thunder/crack', A(181), -8, 3, f=lambda c: c.trim(0, 1.8).fade(.005, .5)); wave(A(181, 1), -8); one('gate/metal', E['jail'], -2, 3, 'jail', 'hit'); one('fingers/drumming', A(182) + .4, -13)
one('camera/shutter', A(183, 1) + .6, -11); one('cash_register/open', E['pays'], -12, 2, 'he pays', f=lambda c: c.trim(0, 1.3).fade(.005, .3)); one('lock/key', E['free'] - .5, -8); one('gate/metal', E['free'], -9, 4, 'free'); one('crowd/cheer', E['free'] + .1, -17, 4, f=lambda c: c.trim(0, 1.8).fade(.1, .4))
steps(sh(185), .22, 'step/pebbles', -13); m.bed(es('crowd/cheer', seed=2), A(186), A(188) - .1, db=-17, fade=.5, kind='the island celebrates'); P('applause/audience', A(186, 1), db=-19); one('note/church_bell', A(186, 1) + .05, -15, 3, 'the church'); P('hammer/nail', A(188) + .5, db=-15); one('camera/shutter', A(189, 1) + .5, -13); one('boom/wide', E['fair'], -12, 2, layer='hit')
P('step/pebbles', *np.arange(A(194) + .4, A(194, 1), .8), db=-14); gulls(A(194), A(195), 2.8, -23); one('impact/deep', E['end'] + .2, -8, 4, 'the end', 'hit')
for c in range(2, 11): m.at(es('impact/deep', seed=c % 4 + 1), CH[c][0] + .12, db=-10, kind='chapter card', layer='hit')

# ---------- score ----------
def place(buf, clip, t, g=1.0):
    i = int(t * SR)
    if i >= buf.shape[1]: return
    x = clip.x[:, :max(0, buf.shape[1] - i)]; buf[:, i:i + x.shape[1]] += x * g
_up = {}
def note(n, p, seed=2):   # some earshot instruments stop at a lowest note: play it an octave higher then
    p = _up.get((n, p), p)
    try: return es('note/' + n, seed=seed, pitch=p)
    except RuntimeError: q = p[:-1] + str(int(p[-1]) + 1); _up[(n, p)] = q; return es('note/' + n, seed=seed, pitch=q)
PATCH = {'strings': 'string_pad', 'warm': 'warm_pad', 'glass': 'glass_pad'}; _ch = {}
def chord(name, notes, dur, seed):
    k = (name, tuple(notes), dur, seed)
    if k not in _ch:
        f = [patches.knobs.hz(n) for n in notes]
        if len(f) == 1: f = [f[0], f[0] * 2 ** (7 / 12), f[0] * 2]
        _ch[k] = Clip(patches.play(PATCH[name], [float(q) for q in f], vel=.6, dur=dur, r=seed).T, 'pad ' + name)
    return _ch[k]
def pads(d, prog, bar, name='strings', g=.45, lp=2200, drone=None, seed=3):
    b = np.zeros((2, int((d + 3) * SR)), np.float32)
    if drone: b += loop_fill(es('drone/dark', seed=5, dur=12, pitch=drone).lp(420).x, b.shape[1], 2 * SR, 0) * .45
    for k in range(int(d / bar) + 1): place(b, chord(name, prog[k % len(prog)], bar + 1.4, seed).lp(lp), k * bar, g * 1.6)
    return b
def arp(b, d, arps, bar, steps=6, g=.55, name='felt_piano'):
    for k in range(int(d / bar) + 1):
        for j, n in enumerate(arps[k % len(arps)][:steps]):
            if n: place(b, note(name, n), k * bar + j * bar / steps, g + (.15 if j == 0 else 0))
    return b
def pulse(b, d, per, g=.5, a=0.0, name='bass_drum/orchestral'):
    for t in np.arange(a, d, per): place(b, es(name, seed=2).lp(220), t, g)
    return b
def cue(a, b, buf, db=0.0, fi=.6, fo=1.2):
    if b - a < 3.3: return m.at(Clip(buf, 'composed').trim(0, b - a).fade(min(fi, .3), min(fo, .4)), a, db=-13 + db, align='start', kind='short music cue')
    m.music(Clip(buf, 'composed'), a, b, fade_in=fi, fade_out=fo, db=7.5 + db)
# Kolo's tune: our own eight bars in G for one small home-made guitar, 6/8 at 2.0 s a bar: (beat 0-5, note, weight); bass on 1
TUNE = [[('G3', 0, .8), ('B4', 0, 1), ('D5', 2, .8), ('B4', 3, .9), ('A4', 5, .6)], [('E3', 0, .8), ('G4', 0, 1), ('B4', 3, .8), ('A4', 4, .6), ('G4', 5, .6)], [('C3', 0, .8), ('E4', 0, .9), ('G4', 2, .7), ('A4', 3, 1), ('G4', 5, .6)], [('D3', 0, .8), ('A4', 0, 1), ('F#4', 3, .7), ('D4', 5, .6)],
        [('G3', 0, .8), ('B4', 0, 1), ('D5', 2, .8), ('E5', 3, 1), ('D5', 5, .7)], [('E3', 0, .8), ('B4', 0, .9), ('G4', 3, .8), ('A4', 5, .6)], [('C3', 0, .8), ('E4', 0, .8), ('G4', 2, .8), ('A4', 3, .9), ('F#4', 5, .7)], [('G3', 0, .9), ('G4', 0, 1), ('D4', 3, .5)]]
def guitar(b, a, d, bar=2.0, g=.8, thin=True, name='nylon_guitar', strum=True, start=0):
    CH_ = [['G3', 'B3', 'D4'], ['E3', 'B3', 'G4'], ['C3', 'G3', 'E4'], ['D3', 'A3', 'F#4']] * 2; CH_[7] = ['G3', 'B3', 'D4']; r = np.random.default_rng(4)
    for k in range(int(np.ceil(d / bar))):
        i = (k + start) % 8
        for n, bt, w in TUNE[i]:
            t = a + k * bar + bt * bar / 6 + r.normal(0, .009)
            if t < a + d: c_ = note(name, n, 2 + (bt % 2)); place(b, c_.hp(170).lp(4200) if thin else c_, max(0, t), g * w)
        if strum:
            for bt in (1, 2, 4):
                for q, n in enumerate(CH_[i]):
                    t = a + k * bar + bt * bar / 6 + .012 * q + r.normal(0, .006)
                    if t < a + d: c_ = note(name, n, 3); place(b, c_.hp(170).lp(4200) if thin else c_, t, g * .22)
    return b
blank = lambda d: np.zeros((2, int((d + 4) * SR)), np.float32)  # noqa: E731
c = lambda n: CH[n]  # noqa: E731
DARK = [['D3', 'A3'], ['D3', 'Bb3'], ['C3', 'G3'], ['D3', 'A3']]
# 1
a, b = 0, E['jumps'] + .3; cue(a, b, pulse(pads(b + 1, DARK, 4.6, drone='D2'), b, 1.15, .45), 1, .05, .25)
a, b = A(10), A(13); cue(a, b + .6, pads(b - a + 1, [['D3', 'F3'], ['Bb2', 'F3']], 3.8, 'glass', .42, 1800, drone='D2'), 0, .4, .8)
a, b = A(13), A(15); cue(a, b + .3, arp(pads(b - a + 1, [['Bb2', 'F3'], ['G2', 'D3']], 3.4, 'warm', .4, 1700, seed=4), b - a, [['D4', None, 'F4', None, 'Bb4', None], ['D4', None, 'G4', None, 'Bb3', None]], 3.4, g=.45), 0, .4, .5)
a, b = A(15), c(1)[1]; cue(a, b + .1, pulse(pads(b - a + 1, [['D3', 'A3'], ['Bb2', 'F3'], ['C3', 'G3'], ['D3', 'A3']], 4, drone='D2'), b - a, 1.0, .5), 1, .3, .5)
# 2 the plan: light, a little cheeky
LIGHT = [['G2', 'D3'], ['C3', 'G3'], ['E3', 'B3'], ['D3', 'A3']]; LA = [['G3', 'D4', 'B3', 'D4', 'G4', 'D4'], ['C4', 'G4', 'E4', 'G4', 'C5', 'G4'], ['E3', 'B3', 'G4', 'B3', 'E4', 'B3'], ['D4', 'A4', 'F#4', 'A4', 'D5', 'A4']]
a, b = c(2)[0], A(28); cue(a, b + .2, arp(arp(pads(b - a + 1, LIGHT, 2.8, 'warm', .3, 1800, seed=4), b - a, LA, 2.8, g=.6, name='pizzicato'), b - a, [['G4', None, None, 'B4', None, None], ['C5', None, None, 'G4', None, None], ['B4', None, None, 'G4', None, None], ['A4', None, None, 'F#4', None, None]], 2.8, g=.35, name='marimba'), 0, .2, .4)
a, b = A(28), A(31) + 1.4; cue(a, b, arp(blank(b - a), b - a, [['E3', None, 'G3', None, 'B3', None], ['E3', None, 'G3', 'A3', 'Bb3', None]], 2.0, g=.8, name='pizzicato'), 0, .05, .2)
a, b = A(32), A(35); cue(a, b + .6, arp(pads(b - a + 1, [['G2', 'D3', 'B3'], ['E3', 'B3'], ['C3', 'G3', 'E4'], ['D3', 'A3']], 3.0, 'warm', .42, 2400, seed=4), b - a, [['B3', None, 'D4', None, 'G4', None], ['B3', None, 'E4', None, 'G4', None]], 3.0, g=.4), 0, .5, 1.0)
a, b = A(35), c(2)[1]; cue(a, b, pads(b - a + 1, [['E3', 'B3'], ['D3', 'Bb3']], 3, 'glass', .4, 1500, drone='D2'), 0, .6, .1)
# 3 storm, then nothing but sea
a, b = c(3)[0], A(43); cue(a, b + .3, pulse(pulse(pads(b - a + 1, [['D3', 'A3'], ['D3', 'Bb3'], ['C#3', 'A3'], ['D3', 'Ab3']], 3.2, drone='D2'), b - a, .8, .55), b - a, .8, .35, .4), 1, .05, .8)
a, b = A(43) + .3, A(48); cue(a, b + .5, pads(b - a + 1, [['A3', 'E4'], ['A3', 'D4'], ['G3', 'E4']], 5, 'glass', .4, 2600), -1, 1.2, .8)
a, b = A(48), A(50); cue(a, b + .4, arp(blank(b - a), b - a, [['E4', None, 'A4', None, 'C5', None], ['D4', None, 'G4', None, 'B4', None]], 3.2, g=.45, name='kalimba'), 0, .3, .5)
a, b = A(50), A(52, 1); cue(a, b + .3, pulse(pads(b - a + 1, [['A2', 'E3'], ['G#2', 'E3']], 3, 'strings', .42, 1500), b - a, 1.5, .4), 0, .3, .4)
a, b = A(52, 1), A(54, 1); cue(a, b + .2, arp(pads(b - a + 1, [['F2', 'C3', 'A3'], ['G2', 'D3', 'B3']], 3.4, 'warm', .45, 2600, seed=4), b - a, [['F4', 'A4', 'C5', 'F5', 'C5', 'A4'], ['G4', 'B4', 'D5', 'G5', 'D5', 'B4']], 3.4, g=.4), 1, .8, .4)
a, b = A(54, 1), E['smash'] + .1; cue(a, b, pulse(pads(b - a + 1, DARK, 3, drone='D2'), b - a, .9, .5), 1, .3, .1)
a, b = A(57), c(3)[1]; cue(a, b + .6, arp(pads(b - a + 1, [['Bb2', 'F3', 'D4'], ['F2', 'C3', 'A3'], ['G2', 'D3', 'Bb3'], ['F2', 'C3', 'A3']], 2.9, 'warm', .45, 2200, seed=4), b - a, [['D4', None, 'F4', None, 'Bb4', None], ['C4', None, 'F4', None, 'A4', None]], 2.9, g=.45), 1, .8, .9)
# 4 empty island: few notes, much air
a, b = c(4)[0] + .4, A(62); cue(a, b + .4, pads(b - a + 1, [['C3', 'G3'], ['Ab2', 'Eb3']], 5, 'glass', .42, 1500, drone='C2'), 0, 1, .8)
a, b = A(62), E['trap'] - .05; cue(a, b, arp(pads(b - a + 1, [['Eb3', 'Bb3'], ['C3', 'G3'], ['Ab2', 'Eb3'], ['G2', 'D3']], 3.6, 'warm', .4, 1500, seed=4), b - a, [['Bb3', None, 'Eb4', None, 'G4', None], ['G3', None, 'C4', None, 'Eb4', None], ['Ab3', None, 'C4', None, 'Eb4', None], ['G3', None, 'B3', None, 'D4', None]], 3.6, g=.4), 0, .8, .04)
a, b = E['trap'] + .7, A(69); cue(a, b + .8, pads(b - a + 1, [['C3', 'G3'], ['C3', 'Ab3'], ['B2', 'G3'], ['C3', 'Eb3']], 4.6, 'strings', .42, 1300, drone='C2'), 0, 1.4, 1.2)
a, b = A(70) + .4, A(77, 1); cue(a, b + .2, arp(pads(b - a + 1, [['C3', 'G3'], ['Ab2', 'Eb3'], ['F2', 'C3'], ['G2', 'D3']], 5.0, 'warm', .36, 1400, seed=4), b - a, [['C4', None, None, 'Eb4', None, None], ['C4', None, None, 'Ab3', None, None], ['F3', None, None, 'Ab3', None, None], ['G3', None, None, 'D4', None, None]], 5.0, g=.55), 0, 1.2, .5)
# 5 the garden: the climb, then the most open music of the film
a, b = A(77, 1), A(81) - .05; cue(a, b, pulse(arp(pads(b - a + 1, [['C3', 'G3'], ['D3', 'A3'], ['Eb3', 'Bb3'], ['F3', 'C4']], 3.3, 'strings', .42, 2000), b - a, [['C4', 'G4', 'C4', 'G4', 'C4', 'G4'], ['D4', 'A4', 'D4', 'A4', 'D4', 'A4']], 3.3, g=.3, name='pizzicato'), b - a, 1.65, .4), 0, .8, .06)
OPEN = [['G2', 'D3', 'B3'], ['C3', 'G3', 'E4'], ['D3', 'A3', 'F#4'], ['G2', 'D3', 'B3']]; HA = [['G3', 'B3', 'D4', 'G4', 'B4', 'D5'], ['C4', 'E4', 'G4', 'C5', 'E5', 'G5'], ['D4', 'F#4', 'A4', 'D5', 'F#5', 'A5'], ['G4', 'B4', 'D5', 'G5', 'D5', 'B4']]
a, b = A(81) - .05, A(83); cue(a, b + .3, arp(pads(b - a + 1, OPEN, 2.5, 'strings', .5, 5000), b - a, HA, 2.5, g=.7, name='harp'), 3, .05, .3)
a, b = A(83), A(86); cue(a, b + .1, arp(arp(blank(b - a), b - a, LA, 2.2, g=.75, name='pizzicato'), b - a, [['D5', None, 'B4', 'D5', None, 'G4'], ['E5', None, 'C5', 'E5', None, 'G4']], 2.2, g=.3, name='xylophone'), 0, .05, .2)
a, b = A(86), A(90); cue(a, b + .4, arp(pads(b - a + 1, [['E3', 'B3'], ['C3', 'G3', 'E4'], ['G2', 'D3', 'B3'], ['D3', 'A3']], 3.2, 'warm', .42, 2400, seed=4), b - a, [['B3', 'E4', 'G4', 'B4', 'G4', 'E4'], ['C4', 'E4', 'G4', 'C5', 'G4', 'E4'], ['B3', 'D4', 'G4', 'B4', 'G4', 'D4'], ['A3', 'D4', 'F#4', 'A4', 'F#4', 'D4']], 3.2, g=.4), 1, .5, .6)
a, b = A(92), E['w93'] - .05; cue(a, b, arp(blank(b - a), b - a, [['E4', 'G4', 'A4', 'B4', 'A4', 'G4']], 1.2, g=.6, name='marimba'), 0, .05, .03); a, b = A(94), E['w95'] - .05; cue(a, b, arp(blank(b - a), b - a, [['F4', 'Ab4', 'Bb4', 'C5', 'Bb4', 'Ab4']], 1.0, g=.6, name='marimba'), 0, .05, .03)
a, b = A(97), A(102); cue(a, b + .4, arp(pads(b - a + 1, [['C3', 'G3', 'E4'], ['G2', 'D3', 'B3'], ['A2', 'E3', 'C4'], ['F2', 'C3', 'A3']], 3.3, 'warm', .45, 2600, seed=4), b - a, [['C4', 'E4', 'G4', 'C5', 'G4', 'E4'], ['B3', 'D4', 'G4', 'B4', 'G4', 'D4'], ['A3', 'C4', 'E4', 'A4', 'E4', 'C4'], ['A3', 'C4', 'F4', 'A4', 'F4', 'C4']], 3.3, g=.45), 1, 1, .6)
# 6 the leg
a, b = A(102), E['slips'] - .1; cue(a, b, pads(b - a + 1, [['D3', 'A3'], ['D3', 'Bb3']], 4, drone='D2'), 0, .8, .05)
a, b = A(105), A(109); cue(a, b + .5, pulse(pads(b - a + 1, [['D3', 'A3'], ['Bb2', 'F3'], ['G2', 'D3'], ['A2', 'E3']], 3.4, 'strings', .44, 1800), b - a, .85, .42), 0, .2, .6)
a, b = A(109), A(116); cue(a, b + .3, arp(pads(b - a + 1, [['F2', 'C3', 'A3'], ['C3', 'G3', 'E4'], ['D3', 'A3', 'F4'], ['Bb2', 'F3', 'D4']], 3.6, 'warm', .42, 2200, seed=4), b - a, [['F4', None, 'A4', None, 'C5', None], ['E4', None, 'G4', None, 'C5', None], ['D4', None, 'F4', None, 'A4', None], ['D4', None, 'F4', None, 'Bb4', None]], 3.6, g=.5), 1, .8, .5)
a, b = A(116), c(6)[1]; cue(a, b + .3, pads(b - a + 1, [['D3', 'A3'], ['Bb2', 'F3']], 3.4, drone='D2'), 0, .3, .5)
# 7 the raft
a, b = c(7)[0], A(123); RA = [['E3', 'B3'], ['G3', 'D4'], ['D3', 'A3'], ['A2', 'E3']]; cue(a, b + .2, pulse(arp(pads(b - a + 1, RA, 3.0, 'warm', .42, 2600, seed=4), b - a, [['E4', 'B3', 'G4', 'B3', 'E4', 'B3'], ['D4', 'B3', 'G4', 'B3', 'D4', 'B3'], ['D4', 'A3', 'F#4', 'A3', 'D4', 'A3'], ['C#4', 'A3', 'E4', 'A3', 'C#4', 'A3']], 3.0, g=.5, name='steel_guitar'), b - a, 1.5, .35), 0, .4, .3)
a, b = A(123), E['br126'] - .02; cue(a, b, pulse(pads(b - a + 1, [['E3', 'B3'], ['E3', 'C4'], ['D#3', 'B3']], 2.4, drone='E2'), b - a, .75, .5), 1, .1, .03)
a, b = A(127), A(137) - .2; cue(a, b, arp(pads(b - a + 1, [['E3', 'B3'], ['C3', 'G3'], ['A2', 'E3'], ['B2', 'F#3']], 5.2, 'warm', .42, 1500, seed=4), b - a, [['E4', None, None, 'G4', None, None], ['E4', None, None, 'C4', None, None], ['C4', None, None, 'A3', None, None], ['B3', None, None, 'D#4', None, None]], 5.2, g=.5), 0, 1, .8)
# 8 the rules
a, b = A(137) + .2, A(143); cue(a, b + .3, arp(pulse(blank(b - a), b - a, 1.3, .35), b - a, [['A2', None, 'A2', 'C3', None, 'E3'], ['A2', None, 'A2', 'D3', 'C3', None], ['F2', None, 'F2', 'A2', None, 'C3'], ['E2', None, 'E2', 'G#2', 'B2', None]], 2.6, g=.8, name='pizzicato'), 0, .2, .4)
a, b = A(143), A(146); cue(a, b + .2, arp(pads(b - a + 1, [['F2', 'C3', 'A3'], ['C3', 'G3', 'E4'], ['G2', 'D3', 'B3']], 3.0, 'warm', .42, 2200, seed=4), b - a, [['A3', None, 'C4', None, 'F4', None], ['G3', None, 'C4', None, 'E4', None], ['G3', None, 'B3', None, 'D4', None]], 3.0, g=.45), 0, .5, .4)
g0 = A(148) + .1; a, b = g0 - 1.2, A(150); buf = blank(b - a)   # Kolo tries single strings, then plays
for t, n in ((0, 'D4'), (.45, 'G4'), (.85, 'B4')): place(buf, note('nylon_guitar', n).hp(170).lp(4200), t, .6)
cue(a, b + .2, guitar(buf, 1.2, b - a - 1.2, 1.9, .85), 4, .02, .3)
a, b = A(150), A(152); cue(a, b + .2, pads(b - a + 1, [['E3', 'B3'], ['C3', 'G3'], ['D3', 'A3']], 3.4, 'glass', .42, 1800), 0, .6, .5)
a, b = A(152), A(156, 1) - .08; cue(a, b, guitar(np.pad(pads(b - a, [['G2', 'D3', 'B3'], ['E3', 'B3'], ['C3', 'G3', 'E4'], ['D3', 'A3']], 2.2, 'warm', .4, 2200, seed=4), ((0, 0), (0, SR))), 0, b - a - 3, 2.2, .5, False, strum=False), 0, .3, .05)
# 9 the boat
a, b = A(157) - .2, A(162); BO = [['D3', 'A3', 'F#4'], ['G2', 'D3', 'B3'], ['A2', 'E3', 'C#4'], ['B2', 'F#3', 'D4']]; cue(a, b + .2, arp(pads(b - a + 1, BO, 3.0, 'strings', .4, 3000), b - a, [['D4', 'A4', 'F#4', 'A4', 'D5', 'A4'], ['D4', 'G4', 'B4', 'G4', 'D5', 'G4'], ['C#4', 'E4', 'A4', 'E4', 'C#5', 'E4'], ['B3', 'F#4', 'D5', 'F#4', 'B4', 'F#4']], 3.0, g=.45, name='pizzicato'), 0, .5, .3)
a, b = A(162), A(167); cue(a, b + .3, pulse(arp(pads(b - a + 1, [['B2', 'F#3'], ['G2', 'D3', 'B3'], ['D3', 'A3', 'F#4'], ['A2', 'E3', 'C#4']], 2.4, 'strings', .5, 4000), b - a, [['B3', 'D4', 'F#4', 'B4', 'F#4', 'D4'], ['G3', 'B3', 'D4', 'G4', 'D4', 'B3'], ['A3', 'D4', 'F#4', 'A4', 'F#4', 'D4'], ['A3', 'C#4', 'E4', 'A4', 'E4', 'C#4']], 2.4, g=.5, name='harp'), b - a, 1.2, .5), 2, .1, .4)
a, b = A(167), A(168); cue(a, b + .3, pads(b - a + 1, [['B2', 'F#3'], ['Bb2', 'F3']], 3.6, drone='D2'), 0, .3, .4)
a, b = A(168) + .2, A(171) + .1; cue(a, b, arp(pads(b - a + 1, [['G2', 'D3'], ['A2', 'E3'], ['B2', 'F#3']], 4.2, 'warm', .4, 1900, seed=4), b - a, [['D4', None, 'G4', None, 'B4', None], ['C#4', None, 'E4', None, 'A4', None]], 4.2, g=.4), 0, .6, .2)
a, b = A(173) + .1, A(174); cue(a, b + .3, arp(pads(b - a + 1, [['B2', 'F#3', 'D4'], ['G2', 'D3', 'B3']], 2.7, 'warm', .42, 1500, seed=4), b - a, [['B3', None, 'D4', None, 'F#4', None], ['B3', None, 'D4', None, 'G4', None]], 2.7, g=.55), 0, .3, .5)
a, b = A(174), c(9)[1]; cue(a, b + .2, arp(pads(b - a + 1, [['D3', 'A3', 'F#4'], ['G2', 'D3', 'B3'], ['A2', 'E3', 'C#4'], ['D3', 'A3', 'F#4']], 2.6, 'strings', .5, 4500), b - a, [['D4', 'F#4', 'A4', 'D5', 'A4', 'F#4'], ['G4', 'B4', 'D5', 'G5', 'D5', 'B4'], ['A4', 'C#5', 'E5', 'A5', 'E5', 'C#5']], 2.6, g=.55, name='harp'), 2, .4, .4)
# 10 going home
a, b = c(10)[0] + .3, A(181); cue(a, b, arp(blank(b - a), b - a, [['E3', None, 'G3', None, 'B3', None], ['E3', None, 'G3', 'A3', 'Bb3', None], ['C3', None, 'E3', None, 'G3', None], ['B2', None, 'D#3', 'F#3', 'B2', None]], 2.2, g=.85, name='pizzicato'), 0, .05, .2)
a, b = A(181), E['jail'] - .02; cue(a, b, pulse(pads(b - a + 1, [['E3', 'B3'], ['C3', 'G3'], ['B2', 'F#3']], 1.7, drone='E2'), b - a, .85, .5), 0, .05, .03)
a, b = A(182) + .2, A(185); cue(a, b + .2, arp(arp(blank(b - a), b - a, LA, 2.4, g=.7, name='pizzicato'), b - a, [['G4', None, None, 'B4', None, None], ['C5', None, None, 'G4', None, None]], 2.4, g=.35, name='marimba'), 0, .2, .3)
a, b = A(185), A(189); cue(a, b + .4, arp(pads(b - a + 1, OPEN, 2.7, 'strings', .46, 4000), b - a, HA, 2.7, g=.5, name='harp'), 2, .2, .7)
a, b = A(189), E['did'] + .3; cue(a, b + .2, arp(pads(b - a + 1, [['E3', 'B3'], ['C3', 'G3'], ['A2', 'E3'], ['B2', 'F#3']], 3.4, 'warm', .4, 1600, seed=4), b - a, [['E4', None, 'G4', None, 'B4', None], ['E4', None, 'G4', None, 'C5', None]], 3.4, g=.42), 0, .5, .4)
g1 = A(192) + .1; d = DUR - g1; buf = guitar(blank(d), 0, d - 3.4, 2.1, .85, True); w = pads(d - 4.2, [['C3', 'G3', 'E4'], ['D3', 'A3', 'F#4'], ['G2', 'D3', 'B3'], ['E3', 'B3', 'G4']], 4.2, 'warm', .34, 2200, seed=4); q = int(4.2 * SR); w = w[:, :buf.shape[1] - q]; buf[:, q:q + w.shape[1]] += w * .8
e = E['end'] - g1
for k, n in enumerate(('G3', 'D4', 'G4', 'B4')): place(buf, note('nylon_guitar', n), e + .35 + .07 * k, .8)
cue(g1, DUR, buf, 4, .02, .9)
# ---------- levels: ducking, then the silences ----------
m.duck(voice, bed_db=-6, shot_db=-3, music_db=-2)
sil = [(E['w93'] - .02, A(94) - .02, -30), (E['w95'] - .02, A(96) - .02, -30), (A(156, 1) - .55, A(156, 1) - .02, -22), (A(171) + .1, A(172) - .1, -14)]
for a, b, db in sil:
    for l in ('bed',): m.automate(l, a, b, db, fade=.12)
    g = np.zeros(m.N, np.float32); g[int(a * SR):int(b * SR)] = db; m.music_db += movavg(g, int(.12 * SR)).astype(np.float32)
fx = m.layers['bed'] + m.layers['shot'] + m.layers['hit']; mu = m.music_x * 10 ** (m.music_db / 20)[None]
sf.write(out + '/fx.wav', fx.T, SR, subtype='FLOAT'); sf.write(out + '/music.wav', mu.T, SR, subtype='FLOAT'); json.dump({'cues': m.cues, 'music': m.music_used, 'silences': sil}, open(out + '/cues.json', 'w'), indent=1, default=str); print(len(m.cues), 'cues', len(m.music_used), 'music pieces', round(DUR, 2), 's')
