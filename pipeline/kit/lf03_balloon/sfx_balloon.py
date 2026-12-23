"""Balloon long video: effects + score stems. Every cue keys on the shot starts / word times of story.js (tools/export.mjs).
Motifs: the burner roar follows the flame of the picture; when the flame dies there is nothing but the voice and a thin wind. The sewing machine is the pulse of the race.
Free tools only: earshot designs (offline renders); the score is composed here from earshot pads, felt piano, pizzicato and drum notes.
usage: python3 sfx_balloon.py <voice.wav> <out dir>   -> fx.wav (float), music.wav (float), shots.json, cues.json"""
import json, os, subprocess, sys
import numpy as np, soundfile as sf
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(D, '..', '..', 'audio'))
from earshot.synth import patches  # noqa: E402
from realsfx import Mix, es, SR, loop_fill, movavg, Clip  # noqa: E402
voice, out = sys.argv[1:3]; os.makedirs(out, exist_ok=True)
Q = [['out1', 7, 'goes out'], ['dies1', 9, 'and dies'], ['dies2', 10, 'dies again'], ['touch', 18, 'if you touch'], ['tear', 0, 0], ['out8', 119, 'goes out'], ['dies8', 121, 'and it dies'], ['empty', 122, 'empty'], ['turns', 93, 'turns'], ['tonight', 95, 'tonight'],
     ['one', 102, 'one'], ['two', 102, 'two'], ['hits', 104, 'hits'], ['firegone', 106, 'goes out'], ['rips', 107, 'rips'], ['head', 107, 'it hits'], ['torn', 110, 'torn'], ['trees', 128, 'the tops'], ['crash', 129, 'a crash'], ['quiet', 129, "and then it's quiet"], ['west', 145, 'west'], ['course', 146, 'of course'], ['up', 149, 'it goes up'], ['knock', 161, 'the knock'], ['end', 161, 0, 1], ['shoots', 49, 'shoots'], ['grey', 55, 'grey'], ['bag', 60, 'he finds'], ['pocket', 77, 0], ['beam', 114, 'comes on'], ['another', 114, 'another']]
Q = [q for q in Q if q[1]]
json.dump(Q, open(out + '/q.json', 'w')); subprocess.run(['node', D + '/tools/export.mjs', out + '/q.json', out + '/shots.json'], check=True)
J = json.load(open(out + '/shots.json')); SH, E, DUR, FL = J['shots'], J['ev'], J['total'], J['fl']
def sh(line, k=0):
    q = [s for s in SH if s['line'] == line]
    if k >= len(q): print('no shot', line, k); k = len(q) - 1
    return q[k]
A = lambda line, k=0: sh(line, k)['a']  # noqa: E731
B = lambda line, k=-1: [s for s in SH if s['line'] == line][k]['b']  # noqa: E731
CH = {c: (min(s['a'] for s in SH if s['ch'] == c), max(s['b'] for s in SH if s['ch'] == c)) for c in range(1, 11)}
m = Mix(DUR, seed=17); W = lambda n, seed: es('wind/' + n, seed=seed)  # noqa: E731
# ---------- beds: runs of shots in the same air ----------
def air(s):
    st, l, c = s['set'], s['light'], s['ch']
    if st == 'sky': return 'cloud' if l == 'cloud' else 'sky' if l in ('burn', 'climb', 'julyHigh') else 'fall' if s['line'] in (58, 126, 127, 128) else 'crash' if s['line'] == 129 else 'dark'
    if st == 'border': return 'border'
    if st in ('clear', 'wood'): return 'day' if l == 'august' else 'forest'
    if st == 'town': return 'grey' if l == 'sepia' else 'dawn' if l == 'dawn' else 'town'
    if st == 'land': return 'road' if l == 'launch' else 'day' if l == 'busy' else 'field'
    if st == 'rooms': return 'office' if l == 'office' else 'shop' if l == 'shop' else 'museum' if l == 'museum' else 'room'
    return 'room'
BEDS = {'sky': [(W('open', 5).lp(2600), -17)], 'dark': [(W('open', 6).lp(1500), -25)], 'cloud': [(W('mountain', 7).lp(1800), -17), (es('rain/leaves', seed=3).lp(3500), -24)], 'fall': [(W('mountain', 5).lp(2500), -13)], 'crash': [(W('mountain', 5).lp(900), -20)],
        'border': [(W('open', 3), -17)], 'day': [(es('forest/morning', seed=3), -18), (es('wind/trees', seed=2), -22)], 'forest': [(es('night/crickets', seed=4).lp(5000), -25), (es('wind/trees', seed=3).lp(1800), -20)], 'town': [(es('city/distant', seed=3), -20), (es('forest/morning', seed=4), -25)], 'dawn': [(es('forest/morning', seed=5), -20)],
        'grey': [(W('window', 4).lp(900), -19)], 'road': [(es('night/crickets', seed=4).lp(5000), -25)], 'field': [(es('night/crickets', seed=6).lp(4500), -23), (es('wind/trees', seed=4).lp(1400), -23)], 'office': [(es('room_tone/quiet', seed=5), -13), (es('fridge/hum', seed=3).lp(600), -24)], 'shop': [(es('cafe/busy', seed=5).lp(1200), -25)], 'museum': [(es('room_tone/quiet', seed=6), -13)], 'room': [(es('room_tone/quiet', seed=5), -13), (es('clock/ticktock', seed=3).lp(3000), -23)]}
i = 0
while i < len(SH):
    j = i
    while j + 1 < len(SH) and air(SH[j + 1]) == air(SH[i]): j += 1
    for c_, db in BEDS[air(SH[i])]: m.bed(c_, SH[i]['a'], SH[j]['b'] + 0.06, db=db, fade=0.1, kind=air(SH[i]))
    i = j + 1
# ---------- the burner: follows the flame of the picture ----------
k = 0
while k < len(FL):
    if FL[k] > .12:
        j = k
        while j + 1 < len(FL) and (FL[j + 1] > .12 or any(q > .12 for q in FL[j + 1:j + 3])): j += 1
        a, b = k / 12, (j + 1) / 12; lv = float(np.median(FL[k:j + 1])); dim = -4 if SH[-1]['a'] and next(s for s in SH if s['b'] > a)['set'] == 'clear' else 0
        m.bed(es('fire/large', seed=4).lp(1500), a, b, db=-14 + dim + 5 * min(lv, 1.4), fade=.05, kind='burner'); m.bed(es('rocket/launch', seed=2).lp(500), a, b, db=-22 + dim + 5 * min(lv, 1.4), fade=.05, kind='burner low')
        if a > .3: m.at(es('fire/whoosh', seed=int(a) % 3 + 1), a, db=-9, kind='flame catches', align='start')
        k = j + 1
    else: k += 1
P = lambda name, *t, db=-10, n=4, layer='shot', **q: m.seq(lambda z: es(name, seed=z % n + 1), list(t), db=db, kind=name, layer=layer)  # noqa: E731
def steps(line, k=0, per=0.5, name='step/grass', db=-14, ph=0.1, upto=None):
    s = sh(line, k); P(name, *np.arange(s['a'] + ph, upto or s['b'] - 0.05, per), db=db)
def creak(a, b, per=1.5, db=-15):
    for q, t in enumerate(np.arange(a + 0.2, b - 0.3, per)): m.at(es('swing/creak', seed=q % 3 + 1).trim(0.4 + 0.7 * (q % 4), 1.5 + 0.7 * (q % 4)).pitch(-3).fade(0.05, 0.25), t, db=db, align='start', kind='lines creak')
def flap(*t, db=-14): P('cloth/flag', *t, db=db, n=3)
def match(t, db=-7): m.at(es('match/light', seed=2), t, db=db, kind='match')
def dies(t, db=-7): m.at(es('blow/puff', seed=2), t, db=db, kind='flame dies'); m.at(es('fall/sub', seed=2), t + .02, db=db - 4, kind='flame dies')
# sewing machine: needle strokes, from our own click + tock, r strokes a second, with small runs and stops
_sm = {}
def sewing(a, b, r=9.0, db=-15, run=1.5, stop=.22, motor=False):
    n = int((b - a) * SR); x = np.zeros((2, n), np.float32); c1, c2 = es('clock/tick', seed=2).x, es('tock/wood', seed=2).lp(2400).x; t, z = 0.0, 0
    while t < b - a - .08:
        q = c1 if z % 2 else c2; i_ = int(t * SR); y = q[:, :min(q.shape[1], int(.07 * SR), n - i_)]; x[:, i_:i_ + y.shape[1]] += y * (.8 if z % 2 else 1) * np.linspace(1, 0, y.shape[1]); z += 1; t += .5 / r
        if (t % (run + stop)) > run: t += stop
    m.at(Clip(x, 'sewing machine'), a, db=db, kind='sewing machine', align='start')
    if motor: m.bed(es('drill/electric', seed=3).lp(900), a, b, db=db - 13, fade=.08, kind='motor')
# ---------- 1 the flame ----------
m.at(es('impact/deep', seed=4), 0.0, db=-6, kind='frame 0', layer='hit'); creak(.3, E['out1'], 1.7); flap(A(1, 2) + .2, A(5, 1) + .2); m.at(es('whoosh_big/deep', seed=2), A(1, 2), db=-13, kind='up in the sky'); m.at(es('boom/wide', seed=2), A(2) + .05, db=-12, kind='straight down')
dies(E['out1'] + .35, -5); match(A(9) + .35); dies(E['dies1'] + .1); match(A(10) + .12, -8); dies(E['dies2'] + .1)
P('teeth/chatter', A(8) + 1.5, db=-19); m.at(es('fall/sub', seed=3), A(11) + .1, db=-7, kind='down'); creak(A(12), B(15), 1.9, -18); m.at(es('heart/beat', seed=2).lp(300), A(13, 1), db=-9, kind='heart', align='start')
# ---------- 2 the border ----------
m.at(es('reverse_swell/short', seed=2), A(16) + .1, db=-14, kind='back in time'); m.at(es('hit/wood', seed=2), A(17, 1) + .75, db=-9, kind='the fence comes down', layer='hit'); m.at(es('chain/rattle', seed=2), A(18) + .1, db=-15, kind='fence'); m.at(es('impact/swell', seed=2), A(18, 1), db=-13, kind='mines'); m.at(es('gate/metal', seed=2), A(18, 2) + .3, db=-14, kind='wire'); P('tick/metal', E['touch'] + .5, db=-9); m.at(es('fall/sub', seed=3), A(19), db=-9, kind='quiet')
steps(16, 0, .5, 'step/stone', -17, ph=1.6); P('scissors/snip', A(21) + .6, A(21) + 1.1, db=-14); m.at(es('door/slam', seed=2).lp(2500), A(23, 1) + .05, db=-8, kind='cell door', layer='hit'); m.at(es('car_door/slam', seed=2), A(25, 2) + .1, db=-14, kind='car'); m.at(es('tyres/screech', seed=2).trim(0, .5).fade(.02, .2), A(25, 2) + .35, db=-22, kind='car stops'); P('page/turn', A(26) + .3, A(26) + 1.5, db=-13)
m.at(es('fire/whoosh', seed=2), A(26, 1) + .2, db=-14, kind='balloon in America'); m.at(es('clap/hands', seed=2), A(27, 1) + .75, db=-12, kind='hands'); m.at(es('whoosh/airy', seed=2), A(28, 1) + .35, db=-11, kind='over it'); m.at(es('bell/shop', seed=2), A(30) + .1, db=-15, kind='shop')
# ---------- 3 too many holes ----------
P('drop/sack', A(31) + .5, A(32) + .25, A(32) + .8, A(32) + 1.3, db=-10); P('cloth/rustle', A(31) + 1.2, A(32, 1) + .5, db=-13); sewing(A(33), B(33), 7, -15); m.at(es('yawn/person', seed=2), A(33, 2) + .6, db=-22, kind='tired'); P('ratchet/wrench', A(34) + .1, db=-13); match(A(34, 1) + .1, -12)
steps(35, 0, .55, 'step/twigs', -16); m.at(es('blow/puff', seed=3), A(36) + .3, db=-13, kind='nothing'); P('ratchet/wrench', A(37) + .1, db=-13); m.bed(es('lawn_mower/run', seed=2).pitch(-3), A(37, 1) + .5, B(38), db=-17, fade=.25, kind='fan engine'); m.bed(W('gale', 3).lp(1200), A(37, 1) + .6, B(38), db=-17, fade=.3, kind='fan air'); m.at(es('downlifter/air_fall', seed=2), A(39), db=-13, kind='it sinks')
m.at(es('door/creak', seed=2).trim(0, .7).fade(.05, .2), A(40, 1) + .1, db=-17, kind='furnace door'); m.bed(es('fire/camp', seed=2), A(40, 1), B(40), db=-12, fade=.2, kind='furnace'); match(A(41, 1) + .2, -12); m.at(es('car_engine/start', seed=2).trim(1, 3).fade(.1, .5), A(42) + .1, db=-21, kind='the drive'); P('thump/soft', *[A(42, 1) + .15 + .5 * q for q in range(3)], db=-9); P('drop/sack', A(43, 1) + .4, A(43, 1) + 1.2, db=-13)
m.at(es('whoosh_big/swell', seed=2), A(44) + .3, db=-13, kind='it fills'); m.at(es('stop/tape', seed=2), A(45) + 1.5, db=-18, kind='nothing'); P('pencil/write', A(46) + .2, db=-14); m.at(es('fall/sub', seed=2), A(46, 1), db=-10, kind='too small'); steps(47, 0, .6, 'step/grass', -16)
P('ratchet/wrench', A(48) + .2, db=-13); m.at(es('metal/drop', seed=2), A(48, 2) + 1.35, db=-14, kind='upside down'); m.at(es('fire/whoosh', seed=3), E['shoots'] - .05, db=-3, kind='the flame', layer='hit')
# ---------- 4 the cloud ----------
creak(A(51), B(54), 2.4, -19); m.at(es('whoosh_big/deep', seed=3), A(52, 1), db=-9, kind='lift off'); P('tick/metal', A(53) + .8, A(54) + .3, A(54) + 1.0, A(54, 1), db=-17); m.swell(es('swell/air', seed=2), E['grey'], db=-10, kind='grey'); P('drip/drop', A(56) + .8, A(56, 1) + .3, A(56, 1) + .9, A(56, 1) + 1.4, A(57) + .5, A(57, 1) + .4, A(57, 1) + 1.2, db=-13)
m.at(es('fall/sub', seed=3), A(57, 1), db=-8, kind='heavier'); m.at(es('downlifter/air_fall', seed=3), A(58), db=-9, kind='they sink'); P('tree/fall', A(58, 1) + 2.35, db=-9, n=2); m.at(es('drop/sack', seed=2), A(59) - .05, db=-3, kind='down', layer='hit'); steps(60, 0, .62, 'step/twigs', -15); P('paper/crumple', E['bag'] + .3, A(61) + .2, db=-14); m.at(es('impact/swell', seed=3), A(61, 1) + 1.0, db=-10, kind='the east')
P('tock/wood', A(63) + 1.7, A(63) + 4.0, db=-10); m.at(es('chain/rattle', seed=3), A(64) + .3, db=-19, kind='fence'); steps(65, 0, .33, 'step/grass', -17); m.at(es('door/opening', seed=2), A(65, 1) + .7, db=-17, kind='home'); m.at(es('owl/hoot', seed=2), A(60) + 1.9, db=-21, kind='owl'); m.at(es('impact/deep', seed=2), A(66, 1) + .1, db=-10, kind='the barometer', layer='hit')
# ---------- 5 the newspaper ----------
P('tap/fingertip', *np.arange(A(67) + 1.0, B(67), .36), db=-15); steps(68, 0, .55, 'step/leaves', -15); m.at(es('gasp/breath', seed=2), A(68, 1) + .35, db=-15, kind='the find'); m.at(es('impact/deep', seed=3), A(69), db=-9, kind='grey men', layer='hit'); m.bed(es('fire/camp', seed=2), A(70), B(70, 0), db=-13, fade=.1, kind='furnace'); P('paper/crumple', A(70) + .5, db=-13); P('keys/jingle', A(70, 1) + .5, db=-13); m.at(es('door/creak', seed=2).trim(0, .8).fade(.05, .2), A(71), db=-19, kind='door')
m.at(es('heart/beat', seed=2).lp(300), A(73, 1), db=-9, kind='heart', align='start'); m.at(es('thump/soft', seed=2), A(75) + .5, db=-9, kind='yes'); P('paper/page', A(76) + .4, A(76, 1) + .3, db=-13); P('camera/shutter', A(77), A(77, 1), A(77, 2), db=-6, layer='hit'); m.at(es('impact/swell', seed=4), A(78) + .05, db=-6, kind='his barometer', layer='hit'); m.at(es('phone/ring', seed=2).trim(0, .8).fade(.01, .1), A(79, 1) + .15, db=-19, kind='phone'); P('paper/page', *[A(80) + .3 + .45 * q for q in range(5)], db=-16); steps(80, 0, .45, 'step/stone', -17)
sewing(A(81, 1), B(81), 11, -11, 9, .1, True)
# ---------- 6 the race: the sewing machine runs under everything ----------
for q in range(5): m.at(es('thump/soft', seed=2), A(82, 2) + .1 + .32 * q, db=-8, kind='court')
P('step/heels', *np.arange(A(84, 1) + .1, B(84), .36), db=-16); P('pop/pluck', *[A(84) + .3 + .3 * q for q in range(8)], db=-16); P('swish/soft', A(85), A(85, 1), A(85, 2), db=-11); P('drop/sack', A(85, 3) + .15, db=-9); sewing(A(86), A(86, 2), 12, -12, 9, .1, True); P('scissors/cut', *np.arange(A(86, 2) + .1, B(86, 2), .42), db=-10)
for l in (82, 83, 84, 85, 87, 88, 89, 90): sewing(A(l), B(l), 10, -23, 2.2, .15)
m.at(es('impact/deep', seed=3), A(87), db=-11, kind='grey', layer='hit'); m.at(es('bell/shop', seed=2), A(87) + .15, db=-18, kind='shop'); P('tick/soft', *np.arange(A(89) + .1, B(89), .5), db=-9); m.at(es('stop/tape', seed=2), A(90, 1), db=-16, kind='almost'); P('cloth/rustle', A(91) + .5, A(91, 1) + .4, A(91, 1) + 1.3, db=-12); P('swish/soft', A(91, 1) + .9, A(91, 1) + 1.8, db=-15)
m.bed(W('open', 6), A(93), B(94), db=-14, fade=.5, kind='the wind'); m.at(es('whoosh_big/gust', seed=2), E['turns'] - .1, db=-9, kind='the wind turns'); flap(E['turns'] + .3, A(94) + .4, A(94) + 1.5, db=-13); m.at(es('impact/deep', seed=2), E['tonight'] + .05, db=-5, kind='tonight', layer='hit')
# ---------- 7 the last rope ----------
m.bed(es('tractor/idle', seed=2).pitch(3).lp(2200), A(96), A(96, 2), db=-17, fade=.2, kind='car'); m.bed(es('lawn_mower/run', seed=3).pitch(4), A(96, 2), B(96), db=-18, fade=.12, kind='moped'); m.at(es('shutdown/fall', seed=2), A(97) + .05, db=-19, kind='breaks down'); m.bed(es('water/sizzle', seed=2).lp(4000), A(97) + .2, B(97, 0), db=-20, fade=.2, kind='steam'); m.at(es('heart/beat', seed=2).lp(300), A(97, 1) + .3, db=-8, kind='heart', align='start')
m.bed(es('lawn_mower/run', seed=2).pitch(-3), A(98, 1), B(99, 0) - .5, db=-14, fade=.25, kind='fan engine'); m.bed(W('gale', 3).lp(1600), A(98, 1), B(99, 0), db=-16, fade=.3, kind='fan air'); flap(A(98) + .6, A(99) + .3, A(99) + 1.4, A(99) + 2.4, db=-12); m.at(es('whoosh_big/swell', seed=3), A(99) + .6, db=-8, kind='it rises'); P('step/metal', A(100) + .15, A(100) + .55, A(100) + .9, A(100) + 1.4, db=-14)
creak(A(101), E['one'], .8, -12); m.at(es('whip/crack', seed=3).lp(5000), E['one'] + .12, db=-8, kind='rope one', layer='hit'); m.at(es('whip/crack', seed=2).lp(5000), E['two'] + .12, db=-7, kind='rope two', layer='hit'); m.at(es('impact/deep', seed=4), A(103) + .45, db=-6, kind='the last rope holds', layer='hit'); creak(A(103), A(106), .75, -10); m.at(es('metal/drop', seed=3), A(104) + .3, db=-13, kind='the plate tips')
m.at(es('scream/person', seed=2).lp(3500).trim(0, 1).fade(.02, .3), A(104, 2) + .5, db=-22, kind='fright'); m.at(es('fire/whoosh', seed=2), E['hits'] + .2, db=-4, kind='the cloth burns', layer='hit'); m.bed(es('fire/large', seed=2), E['hits'] + .2, E['firegone'], db=-11, fade=.2, kind='the cloth burns'); m.bed(es('hose/spray', seed=2), A(106) + .3, E['firegone'] + .2, db=-10, fade=.08, kind='extinguisher')
m.at(es('break/rock', seed=2), E['rips'], db=-3, kind='the anchor', layer='hit'); m.at(es('whoosh/rope', seed=2), E['rips'] + .35, db=-8, kind='it flies up'); m.at(es('hit/wood', seed=3), A(107, 1) + .74, db=-3, kind='it hits', layer='hit'); m.at(es('gasp/breath', seed=4), A(107, 1) + 1.1, db=-13, kind='pain'); m.at(es('whoosh_big/deep', seed=3), A(108), db=-9, kind='flying'); m.at(es('fall/sub', seed=2), A(109) + .45, db=-8, kind='they look up'); m.at(es('cloth/tear', seed=2), E['torn'] - .1, db=-5, kind='the cap'); m.bed(es('faucet/run', seed=2).lp(2500), A(110), B(110), db=-24, fade=.2, kind='air pours out'); flap(A(110) + .3, A(110) + 1.0, db=-10)
# ---------- 8 the searchlight ----------
creak(A(111), A(119), 1.8, -17); m.at(es('tick/metal', seed=2), A(112) + .6, db=-13, kind='the bottles'); P('teeth/chatter', A(113, 1) + .1, A(113, 2) + .9, db=-19); P('switch/industrial', E['beam'], E['another'] + .1, db=-6, layer='hit'); m.at(es('impact/swell', seed=2), A(115) + .02, db=-9, kind='searchlights'); m.swell(es('swell/air', seed=2), A(116) + 1.6, db=-13, kind='the beams'); m.at(es('heart/beat', seed=2).lp(300), A(117), db=-7, kind='heart', align='start'); m.at(es('heart/beat', seed=3).lp(300), A(117, 1), db=-9, kind='heart', align='start'); m.at(es('downlifter/air_fall', seed=2), A(118) + 1.1, db=-14, kind='the light fades')
dies(A(119) + 1.35, -4); match(A(121) + .15); match(A(121, 1) + .1, -9); dies(A(121, 2) + 1.15, -6); m.at(es('bottle/clink', seed=2), E['empty'] - .1, db=-13, kind='empty'); m.at(es('fall/sub', seed=3), A(123) + .05, db=-8, kind='two thousand metres'); flap(A(123, 1) + .3, db=-13); m.at(es('whoosh_big/deep', seed=2), A(124, 1) + .5, db=-10, kind='like a stone')
creak(A(125), B(127), 1.6, -16); m.bed(W('mountain', 3), A(126) + .8, E['crash'] - .1, db=-11, fade=1.6, kind='faster'); flap(A(126) + .9, A(127) + .5, A(127) + 1.8, A(128) + .5, db=-11); m.swell(es('riser/rush', seed=4), A(129) + .02, db=-8, kind='the ground')
# ---------- 9 which side? ----------
P('twigs/snap', A(129) + .02, A(129) + .16, A(129) + .33, A(129) + .5, db=-3, layer='hit'); m.at(es('tree/fall', seed=2), A(129) + .05, db=-6, kind='branches'); m.at(es('land/heavy', seed=2), E['crash'] + .15, db=1, kind='the crash', layer='hit'); m.at(es('metal/drop', seed=2), E['crash'] + .25, db=-8, kind='the plate')
m.at(es('sigh/person', seed=2), A(131, 1) + .3, db=-17, kind='alive'); steps(134, 1, .6, 'step/grass', -13); steps(135, 0, .66, 'step/grass', -15); m.at(es('impact/swell', seed=3), A(135, 1), db=-13, kind='the bread bag'); steps(136, 0, .7, 'step/grass', -15, upto=A(136) + 1.5); m.at(es('fridge/hum', seed=3).lp(900).trim(0, 3).fade(.3, .5), A(136), db=-24, kind='power line'); m.at(es('shine/air', seed=2), A(137) + .2, db=-13, kind='good sign'); m.at(es('door/creak', seed=3), A(138) + .2, db=-17, kind='barn'); m.at(es('shine/air', seed=3), A(139) + .2, db=-11, kind='very good sign')
m.bed(es('tractor/idle', seed=2).pitch(4).lp(1100), A(140) + .1, A(142) + .8, db=-17, fade=1.4, kind='a car, slowly'); m.at(es('heart/beat', seed=2).lp(300), A(141), db=-6, kind='heart', align='start'); P('step/stone', A(141, 1) + .2, A(141, 1) + .9, A(141, 1) + 1.6, db=-12); m.at(es('tyres/screech', seed=2).trim(0, .3).fade(.02, .15).lp(2500), A(142) + .3, db=-22, kind='it stops'); P('car_door/slam', A(142) + 1.2, A(142) + 1.55, db=-9); P('step/stone', A(143) + .1, A(143) + .7, db=-14)
m.at(es('laugh/person', seed=2).trim(0, 1.2).fade(.03, .3), A(146, 1) + .5, db=-19, kind='relief'); match(A(148) + .35, -12); m.at(es('whoosh_fast/whistle', seed=2), A(149) + .05, db=-6, kind='the rocket'); m.at(es('explosion/distant', seed=2), A(149) + .7, db=-1, kind='firework', layer='hit'); P('explosion/distant', A(149) + 1.2, A(149) + 1.6, A(150) + .5, db=-6, layer='hit'); m.at(es('sparkle/burst', seed=2), A(149) + .8, db=-11, kind='sparks'); m.at(es('crowd/cheer', seed=3).lp(3500).trim(0, 1.6).fade(.1, .6), A(150), db=-20, kind='free'); m.at(es('fall/sub', seed=3), A(151) + .3, db=-9, kind='but')
# ---------- 10 the price ----------
steps(152, 0, .5, 'step/stone', -13); P('knock/door', A(152, 1) + .25, A(152, 1) + .6, A(152, 1) + .95, db=-8, layer='hit'); m.at(es('door/creak', seed=2).trim(0, .8).fade(.05, .2), A(152, 2), db=-17, kind='door'); m.at(es('gate/metal', seed=3), A(153) + .1, db=-10, kind='cell', layer='hit'); m.at(es('door/slam', seed=2).lp(2500), A(153) + .35, db=-9, kind='cell', layer='hit'); m.at(es('chirp/robin', seed=2), A(153, 2) + .3, db=-20, kind='out')
steps(155, 0, .6, 'step/wood', -18); P('thump/soft', A(156) + .2, db=-14); m.at(es('impact/deep', seed=2), A(158) + .05, db=-9, kind='you', layer='hit'); flap(A(159) + .4, A(159, 1) + .3, db=-14); creak(A(159), B(160), 1.6, -16); m.at(es('heart/beat', seed=2).lp(300), A(159, 2), db=-6, kind='heart', align='start'); m.at(es('heart/beat', seed=3).lp(300), A(160), db=-5, kind='heart', align='start')
P('knock/door', E['end'] + .22, E['end'] + .52, E['end'] + .82, db=0, layer='hit')
for c_ in range(2, 11): m.at(es('impact/deep', seed=c_ % 4 + 1), CH[c_][0] + 0.12, db=-10, kind='chapter card', layer='hit')

# ---------- score ----------
def place(buf, clip, t, g=1.0):
    i = int(t * SR); x = clip.x[:, :max(0, buf.shape[1] - i)]; buf[:, i:i + x.shape[1]] += x * g
def note(n, p, seed=2):
    try: return es('note/' + n, seed=seed, pitch=p)
    except RuntimeError: return es('note/' + n, seed=seed, pitch=p[:-1] + str(int(p[-1]) + 1))   # below the instrument: an octave up
PATCH = {'strings': 'string_pad', 'warm': 'warm_pad', 'glass': 'glass_pad'}; _ch = {}
def chord(name, notes, dur, seed):
    k = (name, tuple(notes), dur, seed)
    if k not in _ch:
        f = [patches.knobs.hz(n) for n in notes]
        if len(f) == 1: f = [f[0], f[0] * 2 ** (7 / 12), f[0] * 2]
        _ch[k] = Clip(patches.play(PATCH[name], [float(q) for q in f], vel=.6, dur=dur, r=seed).T, 'pad ' + name)
    return _ch[k]
def pads(d, prog, bar, name='strings', g=0.45, lp=2200, drone=None, seed=3):
    b = np.zeros((2, int((d + 3) * SR)), np.float32)
    if drone: b += loop_fill(es('drone/dark', seed=5, dur=12, pitch=drone).lp(420).x, b.shape[1], 2 * SR, 0) * 0.45
    for k in range(int(d / bar) + 1): place(b, chord(name, prog[k % len(prog)], bar + 1.4, seed).lp(lp), k * bar, g * 1.6)
    return b
def arp(b, d, arps, bar, steps=6, g=0.55, name='felt_piano'):
    for k in range(int(d / bar) + 1):
        for j, n in enumerate(arps[k % len(arps)][:steps]):
            if n and k * bar + j * bar / steps < d: place(b, note(name, n), k * bar + j * bar / steps, g + (0.15 if j == 0 else 0))
    return b
def pulse(b, d, per, g=0.5, a=0.0, name='bass_drum/orchestral'):
    for t in np.arange(a, d, per): place(b, es(name, seed=2).lp(220), t, g)
    return b
def cue(a, b, buf, db=0.0, fi=0.6, fo=1.0): m.music(Clip(buf, 'composed'), a, b, fade_in=fi, fade_out=fo, db=7.5 + db)
_ = None
# 1 hook: low pulse until the flame dies, then nothing, then a thin drone
a, b = 0, E['out1'] + .4; cue(a, b, pulse(pads(b + 1, [['D3', 'A3'], ['Bb2', 'F3'], ['G2', 'D3'], ['A2', 'E3']], 4.4, drone='D2'), b, 1.1, .4), 1, .05, .06)
a, b = A(11), CH[1][1]; cue(a, b + .3, arp(pads(b - a + 1, [['D3', 'A3'], ['Bb2', 'F3']], 5, 'glass', .32, drone='D2'), b - a, [['D4', _, 'A4', _, 'F4', _], ['D4', _, 'Bb4', _, 'F4', _]], 5, g=.4), -1, 1.0, .8)
# 2 the border: a small sad march
a, b = CH[2][0], A(26); cue(a, b + .3, arp(pads(b - a + 1, [['A2', 'E3'], ['F2', 'C3'], ['D3', 'A3'], ['E2', 'B2']], 4.8, 'strings', .36, 1700), b - a, [['A3', _, 'C4', _, 'E4', _], ['F3', _, 'A3', _, 'C4', _], ['D4', _, 'F4', _, 'A3', _], ['E3', _, 'G#3', _, 'B3', _]], 4.8, g=.45), 0, .6, .5)
a, b = A(26), CH[2][1]; cue(a, b + .2, arp(pads(b - a + 1, [['C3', 'G3'], ['F2', 'C3'], ['G2', 'D3'], ['C3', 'G3']], 3.6, 'warm', .34, 2400, seed=4), b - a, [['C4', 'E4', 'G4', 'E4', 'G4', 'C5'], ['F4', 'A4', 'C5', 'A4', 'F4', 'C4'], ['G4', 'B4', 'D5', 'B4', 'G4', 'D4'], ['C4', 'E4', 'G4', 'C5', 'G4', 'E4']], 3.6, g=.42, name='pizzicato'), 1, .3, .3)
# 3 workshop: pizzicato comedy, warmer when it works, a lift at the flame
def pizz(a, b, prog, bar=2.4, g=.5, db=1, bass=True):
    d = b - a; bf = np.zeros((2, int((d + 3) * SR)), np.float32)
    for k in range(int(d / bar) + 1):
        ch = prog[k % len(prog)]
        for j, q in enumerate((0, 1, 2, 1, 2, 1)):
            t = k * bar + j * bar / 6
            if t < d: place(bf, note('pizzicato', ch[1 + q]), t, g * (1 if j % 2 == 0 else .7))
        if bass: place(bf, note('upright_bass', ch[0]), k * bar, g * 1.1) if k * bar < d else None
    cue(a, b + .1, bf, db, .1, .25)
G1 = [['C2', 'E4', 'G4', 'C5'], ['A1', 'E4', 'A4', 'C5'], ['F2', 'F4', 'A4', 'C5'], ['G1', 'D4', 'G4', 'B4']]
pizz(CH[3][0], A(37, 2), G1); a, b = A(37, 2), A(41); cue(a, b, arp(pads(b - a + 1, [['A2', 'E3'], ['F2', 'C3'], ['D3', 'A3'], ['E2', 'B2']], 3.6, 'warm', .36, 1500, seed=4), b - a, [['A3', _, 'E4', _, 'C4', _], ['F3', _, 'C4', _, 'A3', _], ['D3', _, 'A3', _, 'F3', _], ['E3', _, 'B3', _, 'G#3', _]], 3.6, g=.4, name='pizzicato'), 0, .3, .3)
pizz(A(41), A(44), [G1[0], G1[3], G1[2], G1[3]]); a, b = A(44), A(46); cue(a, b, pads(b - a + 1, [['F2', 'C3', 'A3'], ['C3', 'G3', 'E3'], ['D3', 'A3', 'F3']], 3.0, 'strings', .4, 2400), 1, .4, .8)
a, b = A(46), CH[3][1]; cue(a, b + .3, pulse(arp(pads(b - a + 1, [['D3', 'A3'], ['Bb2', 'F3'], ['F2', 'C3'], ['C3', 'G3']], 3.8, 'strings', .36, 2100), b - a, [['D4', _, 'A4', _, 'F4', _], ['D4', _, 'Bb4', _, 'F4', _], ['C4', _, 'A4', _, 'F4', _], ['C4', _, 'G4', _, 'E4', _]], 3.8, g=.42), b - a, 1.9, .3, 9), 1, .5, .5)
# 4 first flight: hope, then the grey, then the wood
a, b = CH[4][0], A(55); cue(a, b, arp(pads(b - a + 1, [['D3', 'A3', 'F#3'], ['G2', 'D3', 'B3'], ['A2', 'E3', 'C#4'], ['D3', 'A3', 'F#3']], 4.2, 'warm', .38, 2800, seed=4), b - a, [['D4', 'A4', 'D5', 'F#5', 'D5', 'A4'], ['G4', 'B4', 'D5', 'G5', 'D5', 'B4'], ['A4', 'C#5', 'E5', 'A5', 'E5', 'C#5'], ['D4', 'F#4', 'A4', 'D5', 'A4', 'F#4']], 4.2, g=.38), 1, .8, .3)
a, b = A(55), A(59); cue(a, b, pads(b - a + 1, [['E3', 'Bb3'], ['Eb3', 'A3'], ['D3', 'Ab3']], 4.2, 'glass', .42, drone='D2'), 0, .4, .1)
a, b = A(60), CH[4][1]; cue(a, b + .3, arp(pads(b - a + 1, [['D3', 'A3'], ['Bb2', 'F3'], ['G2', 'D3'], ['A2', 'E3']], 5.2, 'strings', .32, 1500, drone='D2'), b - a, [['D4', _, _, 'F4', _, _], ['D4', _, _, 'Bb3', _, _], ['G3', _, _, 'Bb3', _, _], ['A3', _, _, 'C#4', _, _]], 5.2, g=.42), 0, 1.0, .6)
# 5 the hunt: a ticking bass
a, b = CH[5][0], A(77); cue(a, b, pulse(arp(pads(b - a + 1, [['E3', 'B3'], ['C3', 'G3'], ['A2', 'E3'], ['B2', 'F#3']], 4.4, 'strings', .32, 1500), b - a, [['E3', 'E3', 'G3', 'E3', 'B3', 'G3'], ['C3', 'C3', 'E3', 'C3', 'G3', 'E3'], ['A2', 'A2', 'C3', 'A2', 'E3', 'C3'], ['B2', 'B2', 'D#3', 'B2', 'F#3', 'D#3']], 4.4, g=.4, name='pizzicato'), b - a, 2.2, .28, 7.6), 0, .8, .1)
a, b = A(78), CH[5][1]; cue(a, b, pulse(pads(b - a + 1, [['E3', 'B3'], ['F3', 'B3']], 3.6, 'strings', .4, 1900, drone='E2'), b - a, .9, .4, 2.1), 1, .2, .1)
# 6 the race: strings and pizzicato on the needle's tempo
R1 = [['E2', 'E4', 'G4', 'B4'], ['C2', 'E4', 'G4', 'C5'], ['A1', 'E4', 'A4', 'C5'], ['B1', 'D#4', 'F#4', 'B4']]
pizz(CH[6][0], A(87), R1, 1.8, .5, 2); a, b = CH[6][0], A(87); cue(a, b, pads(b - a + 1, [['E3', 'B3'], ['C3', 'G3'], ['A2', 'E3'], ['B2', 'F#3']], 3.6, 'strings', .28, 1900), 0, .4, .2)
a, b = A(87), A(90); cue(a, b, pulse(pads(b - a + 1, [['E3', 'B3'], ['F3', 'B3']], 3.6, 'strings', .36, 1500, drone='E2'), b - a, 1.8, .4), 0, .1, .2)
pizz(A(90), A(91), R1, 1.8, .5, 2); a, b = A(91), B(95); cue(a, E['tonight'], pulse(arp(pads(b - a + 1, [['E3', 'B3'], ['C3', 'G3'], ['G2', 'D3'], ['D3', 'A3']], 3.8, 'strings', .36, 2300), b - a, [['E4', _, 'B4', _, 'G4', _], ['E4', _, 'C5', _, 'G4', _], ['D4', _, 'B4', _, 'G4', _], ['D4', _, 'A4', _, 'F#4', _]], 3.8, g=.42), b - a, 1.9, .32, 7.6), 1, .4, .05)
# 7 the last rope: drive, then the giant, then the alarm
a, b = CH[7][0], A(99); cue(a, b, pulse(pads(b - a + 1, [['D3', 'A3'], ['F3', 'C4'], ['Bb2', 'F3'], ['A2', 'E3']], 3.6, 'strings', .36, 1900, drone='D2'), b - a, .9, .34), 1, .4, .3)
a, b = A(99), A(103); cue(a, b, arp(pulse(pads(b - a + 1, [['D3', 'A3', 'F4'], ['Bb2', 'F3', 'D4'], ['F2', 'C3', 'A3'], ['C3', 'G3', 'E4']], 3.4, 'strings', .44, 2800), b - a, 1.7, .4), b - a, [['D4', 'A4', 'D5', 'A4', 'F4', 'A4'], ['D4', 'F4', 'Bb4', 'F4', 'D4', 'F4'], ['C4', 'F4', 'A4', 'F4', 'C4', 'F4'], ['C4', 'E4', 'G4', 'E4', 'C4', 'E4']], 3.4, g=.35), 2, .4, .05)
a, b = A(103), A(108); cue(a, b, pulse(pads(b - a + 1, [['D3', 'Ab3'], ['Eb3', 'A3'], ['D3', 'Bb3'], ['C#3', 'G3']], 2.8, 'strings', .46, 2600, drone='D2'), b - a, .7, .5), 2, .05, .2)
a, b = A(108), CH[7][1]; cue(a, b + .2, pulse(pads(b - a + 1, [['Bb2', 'F3'], ['D3', 'A3'], ['D3', 'Ab3']], 3.2, drone='D2'), b - a, 1.6, .35), 1, .5, .3)
# 8 up and down
a, b = CH[8][0], A(114); cue(a, b, arp(pads(b - a + 1, [['D3', 'A3'], ['Bb2', 'F3'], ['G2', 'D3'], ['A2', 'E3']], 4.4, 'strings', .38, 2200, drone='D2'), b - a, [['D4', _, 'A4', _, 'F4', _], ['D4', _, 'Bb4', _, 'F4', _], ['D4', _, 'G4', _, 'Bb4', _], ['C#4', _, 'E4', _, 'A4', _]], 4.4, g=.4), 1, .5, .3)
a, b = A(114), A(118); cue(a, b, pulse(pads(b - a + 1, [['D3', 'Eb4'], ['D3', 'D4'], ['D3', 'C#4']], 4.0, 'strings', .42, 2400, drone='D2'), b - a, 1.0, .42), 2, .3, .5)
a, b = A(118), A(119) + 1.35; cue(a, b, pads(b - a + 1, [['Bb2', 'F3', 'D4'], ['F2', 'C3', 'A3']], 2.8, 'warm', .42, 2600, seed=4), 1, .4, .06)
a, b = A(125), A(129); cue(a, b, pulse(pads(b - a + 1, [['D3', 'A3'], ['C#3', 'A3'], ['C3', 'A3'], ['B2', 'G#3']], 3.2, 'strings', .4, 2300, drone='D2'), b - a, .8, .4, 3.6), 1, 1.6, .04)
# 9 the field: almost nothing, single piano notes; then the answer
a, b = A(130), A(136); cue(a, b, arp(pads(b - a + 1, [['D3', 'A3'], ['G2', 'D3'], ['Bb2', 'F3'], ['A2', 'E3']], 6, 'glass', .26, 1500), b - a, [['D4', _, _, 'F4', _, _], ['G4', _, _, 'D4', _, _], ['F4', _, _, 'D4', _, _], ['E4', _, _, 'C#4', _, _]], 6, g=.5), 0, 1.4, .6)
a, b = A(136), A(140); cue(a, b, arp(pads(b - a + 1, [['F2', 'C3', 'A3'], ['C3', 'G3', 'E3'], ['G2', 'D3', 'B3']], 4.4, 'warm', .32, 2000, seed=4), b - a, [['A3', _, 'C4', _, 'F4', _], ['G3', _, 'C4', _, 'E4', _], ['G3', _, 'B3', _, 'D4', _]], 4.4, g=.46), 1, .5, .4)
a, b = A(140), E['west'] + .3; cue(a, b, pulse(pads(b - a + 1, [['D3', 'A3'], ['D3', 'Bb3'], ['D3', 'A3'], ['C#3', 'A3']], 4.0, 'strings', .34, 1500, drone='D2'), b - a, 1.35, .35), 0, 1.0, .1)
UP = [['C3', 'G3', 'E4'], ['G2', 'D3', 'B3'], ['A2', 'E3', 'C4'], ['F2', 'C3', 'A3']]; UA = [['C4', 'E4', 'G4', 'C5', 'G4', 'E4'], ['B3', 'D4', 'G4', 'B4', 'G4', 'D4'], ['A3', 'C4', 'E4', 'A4', 'E4', 'C4'], ['F4', 'A4', 'C5', 'F5', 'C5', 'A4']]
a, b = E['course'], A(151); cue(a, b + .4, pulse(arp(pads(b - a + 1, UP, 3.2, 'warm', .44, 3000, seed=4), b - a, UA, 3.2), b - a, 1.6, .28, 9.6), 2, .3, .8)
# 10 the price
a, b = A(151), A(154); cue(a, b, arp(pads(b - a + 1, [['A2', 'E3'], ['F2', 'C3'], ['D3', 'A3'], ['E2', 'B2']], 4.6, 'strings', .36, 1500), b - a, [['A3', _, 'C4', _, 'E4', _], ['F3', _, 'A3', _, 'C4', _], ['D3', _, 'F3', _, 'A3', _], ['E3', _, 'G#3', _, 'B3', _]], 4.6, g=.45), 0, .6, .6)
a, b = A(154), A(158); cue(a, b, arp(pads(b - a + 1, UP, 4.4, 'warm', .36, 2200, seed=4), b - a, [[q[0], _, q[2], _, q[3], _] for q in UA], 4.4, g=.46), 0, .8, .3)
a, b = A(158), E['end']; cue(a, b, pulse(pads(b - a + 1, [['D3', 'A3'], ['Bb2', 'F3'], ['D3', 'Eb4']], 3.6, drone='D2'), b - a, 1.2, .45), 1, .1, .05)
# ---------- levels: ducking, then the written silences ----------
m.duck(voice, bed_db=-5, shot_db=-2.5, music_db=-1.5)
sil = [(E['out1'] + .75, A(9) + .1, -30), (E['dies1'] + .5, A(10) + .02, -30), (E['dies2'] + .55, A(11), -30), (A(119) + 1.75, A(121) + .05, -40), (A(121, 2) + 1.6, A(123), -30), (E['quiet'] - .1, A(130), -30), (E['west'] + .35, E['course'] - .1, -40), (E['end'] + .02, E['end'] + .15, -60)]
for a, b, db in sil:
    for l in ('bed',) if db > -39 else ('bed', 'shot'): m.automate(l, a, b, db, fade=0.12)
    g = np.zeros(m.N, np.float32); g[int(a * SR):int(b * SR)] = db; m.music_db += movavg(g, int(.12 * SR)).astype(np.float32)
fx = m.layers['bed'] + m.layers['shot'] + m.layers['hit']; mu = m.music_x * 10 ** (m.music_db / 20)[None]
sf.write(out + '/fx.wav', fx.T, SR, subtype='FLOAT'); sf.write(out + '/music.wav', mu.T, SR, subtype='FLOAT'); json.dump({'cues': m.cues, 'music': m.music_used, 'silences': sil}, open(out + '/cues.json', 'w'), indent=1); print(len(m.cues), 'cues', len(m.music_used), 'music pieces', round(DUR, 2), 's')
