"""Cable car film: effects + score stems. Every cue keys on shot starts / word times (tools/export.mjs). Free tools only: earshot designs (offline) + cable groan, snow hiss and the score made here.
Sound idea: the wind is never away outside; inside it is a wall away; the ground coming closer = the snow hiss gets nearer; under the snow there is nothing at all, until the pipe breaks through and the wind is back, small.
usage: python3 sfx_cable.py <out dir>   -> fx.wav, music.wav (float), shots.json, cues.json"""
import json, os, subprocess, sys
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(D, '..', '..', 'audio'))
from earshot.synth import patches  # noqa: E402
from realsfx import Mix, es, SR, loop_fill, movavg, Clip  # noqa: E402
out = sys.argv[1]; os.makedirs(out, exist_ok=True)
subprocess.run(['node', D + '/tools/export.mjs', out + '/shots.json'], check=True)
J = json.load(open(out + '/shots.json')); SH, DUR, LN = J['shots'], J['total'], J['lines']
norm = lambda s: ''.join(c for c in s.lower() if c.isalnum())  # noqa: E731
def T(line, ph=None, k=0, end=False):
    L = LN[line]
    if not ph: return L[-1][2] if end else L[0][1]
    q = [norm(x) for x in ph.split()]; h = [i for i in range(len(L)) if [norm(x[0]) for x in L[i:i + len(q)]] == q]
    if len(h) <= k: raise SystemExit(f'no phrase {line} {ph}: {[x[0] for x in L]}')
    return L[h[k] + len(q) - 1][2] if end else L[h[k]][1]
def sh(line, k=0):
    q = [s for s in SH if s['line'] == line]; return q[min(k, len(q) - 1)]
A = lambda line, k=0: sh(line, k)['a']  # noqa: E731
B = lambda line, k=-1: [s for s in SH if s['line'] == line][k]['b']  # noqa: E731
CH = {c: (min(s['a'] for s in SH if s['ch'] == c), max(s['b'] for s in SH if s['ch'] == c)) for c in range(1, 11)}
m = Mix(DUR, seed=21); W = lambda n, seed: es('wind/' + n, seed=seed)  # noqa: E731
filt = lambda x, lo, hi: sosfilt(butter(2, [lo, hi], 'bp', fs=SR, output='sos'), x)  # noqa: E731
def syn(x, name, pk=.6): return Clip((x / (np.abs(x).max() + 1e-9) * pk).astype(np.float32), 'synth:' + name)
def hiss(d, seed=1): r = np.random.default_rng(seed); return syn(filt(r.standard_normal((2, int(d * SR))), 1800, 6500), 'snow hiss', .5)
def groan(d=.9, f=92, seed=1):
    r = np.random.default_rng(seed); t = np.arange(int(d * SR)) / SR; ph = 2 * np.pi * np.cumsum(f * (1 + .12 * np.sin(2 * np.pi * 1.3 * t + seed) - .1 * t)) / SR; x = sum(np.sin(ph * k) / k ** .8 for k in (1, 2.02, 3.1, 4.9, 7.3)); x *= (.6 + .4 * np.sin(2 * np.pi * 31 * t)) * np.minimum(1, t / .04) * np.minimum(1, (d - t) / .4); return syn(np.stack([x, x]), 'cable groan').room(.3, .5)
def scream(d, f=900, seed=1):   # steel hook on a steel cable
    r = np.random.default_rng(seed); t = np.arange(int(d * SR)) / SR; f_ = f * (1 + .05 * np.sin(2 * np.pi * 5.3 * t) + .10 * np.sin(2 * np.pi * .7 * t)); ph = 2 * np.pi * np.cumsum(f_) / SR; x = sum(np.sin(ph * k + r.random()) / k for k in (1, 2.76, 4.1, 5.4)) + 1.6 * filt(r.standard_normal(len(t)), 900, 3200); return syn(np.stack([x, np.roll(x, 40)]) * (.8 + .2 * np.sin(2 * np.pi * 23 * t)), 'hook on cable', .5).lp(4200)
# ---------- beds ----------
def air(s):
    st, l, ln = s['set'], s['light'], s['line']
    if l in ('cut', 'cutD', 'inBlack') or (st == 'in' and s['ch'] == 9 and ln >= 156): return 'buried' if ln >= 156 else 'in'
    if l == 'under': return 'under'
    if l.startswith('in'): return 'inN' if l == 'inNight' else 'in'
    if l.startswith('night'): return 'night'
    return 'white' if s['ch'] == 10 and l != 'storm' and l != 'tele' else 'out'
BEDS = {'out': [(W('mountain', 5).lp(2600), -14), (hiss(11, 3), -31)], 'night': [(W('mountain', 7).lp(1500), -18), (hiss(11, 4), -34)], 'white': [(W('open', 5).lp(2200), -19), (hiss(11, 5), -32)], 'in': [(W('window', 4).lp(700), -21), (es('room_tone/quiet', seed=5), -16)], 'inN': [(W('window', 5).lp(500), -23), (es('room_tone/quiet', seed=6), -17)],
        'buried': [(es('room_tone/quiet', seed=5).lp(300), -14)], 'under': [(es('cafe/busy', seed=5).lp(1500), -21), (es('fire/camp', seed=3), -25)]}
i = 0
while i < len(SH):
    j = i
    while j + 1 < len(SH) and air(SH[j + 1]) == air(SH[i]): j += 1
    for c_, db in BEDS[air(SH[i])]: m.bed(c_, SH[i]['a'], SH[j]['b'] + .06, db=db, fade=.1, kind=air(SH[i]))
    i = j + 1
one = lambda name, t, db=-10, kind=None, seed=2, f=lambda c: c, align='onset', layer='shot': m.at(f(es(name, seed=seed)), max(0, t), db=db, kind=kind or name, align=align, layer=layer)  # noqa: E731
P = lambda name, *t, db=-10, n=4: m.seq(lambda z: es(name, seed=z % n + 1), list(t), db=db, kind=name)  # noqa: E731
G = lambda t, db=-12, f=92, d=1.0, s=1: m.at(groan(d, f, s), t, db=db, kind='cable groan', align='start')  # noqa: E731
def fire(a, b, db=-17): m.bed(es('fire/camp', seed=2), a, b, db=db, fade=.25, kind='stove')
def steps(a, b, per=.6, db=-13, name='step/snow'): P(name, *np.arange(a + .15, b - .1, per), db=db)
low = lambda t, db=-8, s=2: one('impact/deep', t, db, 'low hit', s, layer='hit')  # noqa: E731
def dig(a, b, per=.55, db=-14): P('step/powder', *np.arange(a + .1, b - .1, per), db=db)
# 1
one('gate/metal', .10, -4, 'car stops', f=lambda c: c.lp(2600), layer='hit'); low(.12, -2); G(.3, -9, 88, 1.2, 2); one('chain/rattle', .4, -15); low(T(1, 'forty'), -10, 3); one('swing/creak', T(2) + .4, -16); low(T(4, 'never'), -9, 4)
for l, p in ((5, 'it covers'), (6, 'it covers'), (7, 'it reaches')): one('whoosh_big/swell', T(l, p) - .1, -12, 'snow rises'); one('land/soft', T(l, p) + .7, -13)
P('clock/tick', *np.arange(A(8), T(8, 'great'), .5), db=-16); one('sigh/person', T(8, None, end=True) + .1, -19); P('drop/sack', T(11), T(11, 'cheese'), db=-13); P('metal/drop', T(11, 'forty') + .1, db=-18); one('shine/air', T(11, 'chocolate'), -14)
G(T(12, 'eleven'), -16, 110, .8, 3); one('shutdown/fall', T(13, 'the lights go out') + .35, -8, 'lights out'); P('toggle/rocker_off', T(13, 'out') + .1, db=-9); one('downlifter/air_fall', T(13, 'the wind'), -16)
P('switch/push', T(14, 'button'), db=-8); one('radio/static', T(14, 'a little'), -20) if 0 else P('tick/metal', T(14, 'a noise'), db=-16); one('doorbell/ring', T(15) - .5, -26, 'speaker', f=lambda c: c.bp(500, 2500)) if 0 else None; one('shutdown/fall', T(16, 'dies'), -11, 'speaker dies', 3)
# 2
P('teeth/chatter', T(17, 'and the cold') + .4, T(18, 'minus') + .3, db=-19); G(A(18), -17, 80, 1.1, 6); P('knock/hollow', T(18, 'thin'), db=-15); one('door/creak', T(19, 'box') - .1, -17); P('toggle/latch', T(19, 'rescue'), db=-13); P('cloth/rustle', T(20, 'blanket'), db=-12); P('switch/small', T(20, 'flashlight'), db=-9); P('chain/rattle', T(20, 'hook'), db=-17); one('shine/sweep', T(20, 'rope'), -11)
one('door/slide', T(21, 'you throw') - .3, -14); one('whoosh/rope', T(21, 'out of'), -8); G(T(22, 'stops'), -10, 72, .6, 4); one('stop/tape', T(22, 'in the air'), -16); one('timpani/hit', T(22, 'thirty'), -10); one('timpani/hit', T(23, 'forty'), -6, seed=3, layer='hit')
one('whoosh_big/swell', T(24, 'jump'), -13); P('teeth/chatter', T(25, 'freeze'), db=-18); one('riser/dark', T(26) - .2, -20) if 0 else low(T(26, 'what'), -10); one('cloth/rustle', T(27, 'leg'), -12); G(T(27, 'over'), -12, 96, 1, 8); one('whoosh_big/deep', T(27, 'you look') + .3, -11); low(T(28, 'pole'), -7, 2)
P('tick/metal', T(29, 'red'), T(29, 'white'), db=-14); one('shine/air', T(30), -17); low(T(30, 'thirtynine'), -5, 4); one('stab/chord', T(30, 'thirtynine') + .02, -14, f=lambda c: c.lp(2200)); one('whoosh_big/swell', T(31, 'coming') - .1, -7, 'ground rises', 3); m.at(syn(hiss(6, 5).x * np.linspace(.1, 1, 6 * SR)[None], 'rise', .5).fade(.3, .5), T(31), db=-15, align='start', kind='snow rising'); one('cloth/rustle', T(33, 'pull'), -12); one('door/slide', T(33, 'back'), -14, seed=3)
# 3
one('impact/swell', A(34), -14); one('whoosh_big/gust', T(35), -13); P('cloth/tear', T(37, 'cut'), T(37, 'pull'), db=-13); P('cloth/rustle', T(38) + .3, T(38, 'hole'), T(38, 'then') + .5, db=-13); P('hammer/nail', T(38, 'sacks'), T(38, 'on the'), T(38, 'walls'), db=-17); one('metal/drop', T(40, 'metal') - .1, -14); P('hit/metal', T(40, 'hole') - .25, T(40, 'hole') + .1, T(40, 'hole') + .45, db=-13)
one('match/strike', T(41, 'burn') - .3, -12); fire(T(41, 'burn'), B(42), -14); P('break/crate', T(41, 'boxes'), db=-17); P('spoon/stir', A(42) + .2, T(42, 'best'), db=-17); one('sigh/person', T(42, None, end=True) + .1, -18); one('door/creak', T(43, 'open'), -15, seed=3); one('whoosh_big/gust', T(43, 'and there'), -12); P('step/powder', T(43, 'more'), db=-12)
one('whoosh/pass', T(44, 'long way'), -15); one('downlifter/air_fall', T(44, 'way down') if 1 else 0, -19); P('can/drop', *[T(45, 'food') + .3 + .35 * q for q in range(3)], db=-18); one('saw/wood', T(46, 'cut') - .05, -20, f=lambda c: c.trim(0, .9).fade(.03, .2)); one('shine/air', T(46, 'eighty'), -16); P('pencil/write', T(47, 'line'), T(47, 'number'), db=-12)
for l, p in ((48, 'thirtyeight'), (49, 'thirtysix'), (50, 'thirtythree')): P('pencil/write', A(l) + .1, db=-13); low(T(l, p), -10, l % 4 + 1)
one('whoosh_big/swell', T(51, 'how far'), -14)
# 4
low(A(52), -11, 2); m.at(es('heart/beat', seed=2).lp(300), T(53, 'because'), db=-13, kind='heart', align='start'); one('note/glockenspiel', T(54, 'blinks'), -10, 'blink'); one('shine/sweep', T(55, 'yellow'), -15)
for l, nm in ((56, 'switch/electronic'), (57, 'switch/small')):
    P(nm, *[T(l, p, k) for p, k in (('on', 0), ('off', 0), ('on', 1), ('off', 1))], db=-10)
one('gasp/breath', T(58) - .1, -14); one('note/glockenspiel', T(58, 'answers'), -8, 'answer', 3); one('whoosh_big/gust', T(60, 'but'), -8); P('tick/metal', T(61, 'wire'), T(61, 'that wire'), db=-14); m.at(es('whoosh/long', seed=2), T(61, 'runs'), db=-12, kind='along the cable'); P('toggle/latch', T(62, 'open'), T(62, 'one battery'), db=-11); one('switch/electronic', T(63) - .15, -9)
P('tick/metal', T(63) - .08, T(64) - .15, T(66) - .12, T(68) - .12, db=-13); fire(A(65), B(65), -23); low(T(68, 'everywhere'), -7, 3); one('shutdown/fall', T(69, 'one minute'), -17)
# 5
P('clock/tick', *np.arange(A(70), B(70), .5), db=-16); P('ice/crack', T(72, 'hit') + .1, T(72, 'every') + .1, T(72, 'morning'), db=-10); P('hit/wood', T(72, 'hit'), T(72, 'every'), db=-13); G(T(72, 'cable'), -9, 84, 1.1, 5); P('ice/crack', T(73, 'freeze'), db=-14); P('spoon/stir', A(74) + .2, db=-16)
for l in (75, 76, 77, 78, 79): P('tick/metal', T(l) - .12, db=-17)
fire(A(74), B(79), -21); one('laugh/person', T(79, None, end=True) + .05, -21, f=lambda c: c.trim(0, 1).fade(.03, .3)); low(T(80, 'thirty'), -9, 2); one('shine/sweep', T(82, 'today'), -13); one('drop/sack', T(83, 'sack'), -10); one('swing/creak', T(83, 'let'), -13); one('step/powder', T(84, 'touches'), -9)
for k in range(3): one('whoosh/deep', T(85, 'down', k), -11, seed=k + 1)
low(T(85, 'gone'), -6, 4); one('fall/sub', T(85, 'gone') + .1, -9); G(T(86, 'nobody'), -14, 66, 1.2, 3); one('whoosh/rope', T(87, 'pull'), -13); one('sigh/person', T(87, None, end=True) + .05, -17)
# 6
P('tick/metal', T(89) - .12, T(90) - .1, T(91) - .12, db=-14); fire(A(88), B(91), -21); low(T(92, 'twentythree'), -9); P('clock/tick', T(93), T(93) + .5, db=-14); one('switch/electronic', T(93, 'battery'), -9)
for l in (94, 96): P('tick/metal', T(l) - .1, db=-12)
for l in (95, 97): one('fall/sub', T(l) + .1, -11, 'nothing')
m.bed(es('crackle/vinyl', seed=2).lp(3000), A(94), B(97), db=-25, fade=.1, kind='line noise'); low(T(98, 'off'), -7, 3); G(A(100), -15, 74, 1.2, 7); P('teeth/chatter', T(100, 'cold'), db=-20); m.at(es('heart/beat', seed=2).lp(300), T(102, 'and you'), db=-11, kind='heart', align='start'); low(T(104), -5, 4)
P('chain/rattle', T(105, 'hook'), db=-13); P('metal/drop', T(105, 'cans') - .1, db=-18); one('zipper/jacket', T(105, 'fill') + .2, -13); one('door/creak', T(106, 'hatch') - .2, -14); one('whoosh_big/gust', T(106, 'the wind') - .05, -3, 'wind hits', layer='hit'); m.at(es('heart/beat', seed=2).lp(300), T(107), db=-9, kind='heart', align='start'); one('tick/metal', T(108, 'hang') + .3, -8, 'hook on'); G(T(108, 'cable'), -11, 104, .8, 6); one('whoosh/rope', T(109, 'go') - .1, -6)
# 7
z = T(112, 'stops'); m.at(scream(z - T(109, 'go') + .02, 820, 3).fade(.4, .04), T(109, 'go'), db=-17, align='start', kind='hook screams'); m.bed(W('mountain', 9), T(109, 'go'), z, db=-10, fade=.2, kind='rushing air')
one('hit/metal', z, -4, 'stops', layer='hit'); low(z, -3, 2); G(z + .1, -9, 100, 1.2, 9); P('ice/crack', T(113), db=-9); one('swing/creak', T(113, 'hanging'), -11); one('whoosh_big/deep', T(113, 'nothing') - .3, -12)
for t in (T(115, 'hit'), T(116, 'once'), T(116, 'twice'), T(118, 'you hit') + .15, T(118, 'and again'), T(118, 'again', 1)): P('hit/metal', t, db=-7); P('ice/crack', t + .03, db=-13)
P('teeth/chatter', T(116, 'fingers'), db=-18); one('hit/metal', T(117, 'breaks') - .02, -5); one('water/plop', T(117, 'breaks') + .06, -8); one('ice/crack', T(119), -1, 'CRACK', 3, layer='hit'); one('break/rock', T(119), -5, layer='hit'); one('whoosh/deep', T(120), -10); P('clock/tick', T(120, 'one'), T(120, 'two'), T(120, 'three'), db=-9)
hB = T(122, 'hit') + .05; hB = max(hB, A(122) + .45); m.at(scream(hB - A(121), 940, 5).fade(.15, .04), A(121), db=-16, align='start', kind='hook screams'); m.bed(W('mountain', 9), A(121), hB, db=-9, fade=.12, kind='rushing air'); one('impact/slam', hB, 0, 'both feet', layer='hit'); one('gate/metal', hB, -5, layer='hit'); G(hB + .15, -9, 70, 1.4, 2)
one('door/creak', T(123, 'open'), -11); P('switch/small', T(123, 'dark') - .1, db=-13); low(T(124, 'moving'), -9, 3); P('cloth/rustle', T(125, 'rub'), T(125, 'rub') + .4, db=-13); P('break/crate', T(125, 'burn'), db=-14); one('match/strike', T(125, 'chair') - .1, -13); fire(T(125, 'chair'), B(133), -16); P('spoon/stir', T(125, 'make'), db=-15); P('clock/tick', *np.arange(A(126), B(126), .5), db=-13); one('shine/air', T(127, 'opens'), -12)
# 8
P('paper/crumple', T(129, 'peanuts'), db=-15); one('laugh/person', T(133, 'laugh') - .1, -15, f=lambda c: c.trim(0, 1.6).fade(.03, .4)); one('laugh/person', T(133, 'start'), -17, seed=3, f=lambda c: c.pitch(-3).trim(0, 1.6).fade(.03, .4)); P('metal/drop', T(136, 'tools') - .1, db=-13); P('hammer/nail', T(137, 'build'), T(137, 'build') + .35, T(137, 'little') + .1, db=-12); one('saw/wood', T(137, 'chair'), -18, f=lambda c: c.trim(0, 1).fade(.03, .2))
for k, t in enumerate(np.arange(T(137, 'you pull'), B(137), 1.0)): m.at(es('swing/creak', seed=k % 3 + 1).trim(.4, 1.3).fade(.05, .25), t, db=-14, align='start', kind='pull')
fire(A(138), B(140), -19); one('door/shut', T(138, 'home'), -13); P('ratchet/wrench', T(139, 'door') - .3, db=-13); P('scissors/cut', T(139, 'card'), T(139, 'card') + .4, db=-13); P('cards/shuffle', A(140) + .1, db=-11); P('paper/card', T(140, 'every'), T(140, 'cards'), db=-11)
for l, p in ((141, 'fifteen'), (143, 'eleven'), (144, 'seven')): low(T(l, p), -7, l % 4 + 1); one('whoosh_big/swell', A(l), -12)
one('whoosh_big/deep', T(142, 'gone') - .2, -13); one('fall/sub', T(142, 'not even'), -9); P('paper/card', A(145) + .3, db=-12); fire(A(145), B(146), -22); low(T(146, 'zero'), -8, 3)
# 9
one('shine/air', T(147, 'good'), -15); steps(T(147, 'walk'), B(147), .55); low(T(148, 'zero'), -5, 4)
for p, s in (('floor', 1), ('windows', 2), ('roof', 3)): one('land/soft', T(149, p), -7, seed=s); one('whoosh_big/swell', T(149, p) - .3, -12, seed=s)
one('step/powder', T(150, 'soft'), -11); one('land/soft', T(150, 'sink') - .05, -6); one('gasp/breath', T(150, 'sink') + .1, -15); one('gate/metal', T(151, 'buried'), -11, f=lambda c: c.lp(900)); P('clock/tick', *np.arange(A(152), B(152), .5), db=-12); P('hammer/nail', T(154, 'turn'), T(154, 'benches'), T(154, 'snowshoes'), db=-14); one('saw/wood', T(154, 'shelf'), -19, f=lambda c: c.trim(0, .9).fade(.03, .2)); low(T(155, 'ninety'), -9)
for k, t in enumerate(np.arange(T(155, 'you can hear'), B(155) - .3, .7)): m.at(es('chalk/board', seed=k % 3 + 1) if 0 else syn(filt(np.random.default_rng(k).standard_normal((2, int(.5 * SR))), 1200, 5200) * np.abs(np.sin(np.linspace(0, 9, int(.5 * SR))))[None] ** 3, 'scratching', .5).fade(.03, .1), t, db=-13, align='start', kind='scratching')
fire(A(152), B(154), -21); one('downlifter/air_fall', T(156, 'blue'), -14); low(T(156, 'black'), -5, 3); m.bed(es('heart/beat', seed=2).lp(260), A(157), T(162), db=-15, fade=.3, kind='heart'); P('breath/pant', T(157, 'head'), T(159) - .5, db=-19, n=2); P('knock/hollow', T(159, 'push') + .1, T(159, 'move') - .1, db=-9); G(T(159, 'two'), -12, 60, 1.2, 4)
P('step/powder', T(160, 'goes up'), T(160, 'and up'), db=-9); one('hit/metal', T(160, 'takes') + .2, -14); one('knock/hollow', T(160, 'stuck'), -6); low(T(161, 'together'), -5, 2); one('break/rock', T(161, 'together') + .75, -13); one('shine/sweep', T(162, 'light') - .1, -8); m.bed(W('open', 6).bp(500, 1800), T(162, 'light'), B(163), db=-22, fade=.5, kind='air in the pipe'); one('gasp/breath', T(163, 'you breathe') - .1, -8, 'breathes', 3); one('sigh/person', T(163, 'good'), -16)
dig(T(164), B(165, 0), .42, -11); P('hit/metal', T(164, 'soup can'), T(164, 'frying'), db=-13); one('land/soft', T(165, 'and your hand') + .3, -5, 'hand out', layer='hit'); one('whoosh_big/gust', T(165, 'wind') - .1, -8)
# 10
steps(A(166), A(166) + 1, .5); one('step/snow', T(166, 'holds'), -7); one('laugh/person', B(166) - .5, -20, f=lambda c: c.trim(0, 1).fade(.03, .3)); G(T(168, 'cable'), -14, 120, .8, 5); one('whoosh_big/gust', A(169), -13)
for l in (171, 172): steps(A(l), B(l), .5, -14); m.bed(es('ice_skate/glide', seed=2).lp(1800), A(l), B(l), db=-24, fade=.2, kind='sled')
P('teeth/chatter', T(173, 'sleep'), db=-21); one('whoosh_big/gust', A(173) + .3, -13); steps(T(174, 'so he'), B(178), .72, -14); m.bed(es('ice_skate/glide', seed=3).lp(1800), T(174, 'so he'), B(178), db=-25, fade=.2, kind='sled'); one('laugh/person', T(178, None, end=True) + .02, -18, f=lambda c: c.pitch(-3).trim(0, 1).fade(.03, .3)); steps(A(179), T(179, 'into'), .6, -14); low(T(179, 'come out'), -8, 3); one('whoosh_big/gust', T(181, 'nothing'), -10)
low(T(182, 'one hundred'), -8, 2); one('can/open', T(182, 'open') + .2, -10); P('drip/drop', T(183, 'melting'), T(183, 'melting') + .5, T(184, 'hole'), db=-9); m.bed(es('water/sizzle', seed=2).lp(2500), T(184, 'warm'), B(186), db=-23, fade=.4, kind='warm air'); one('shine/air', T(185, 'bread') - .1, -11); one('impact/swell', T(186, 'chimney'), -8, layer='hit')
for k, p in enumerate(("theres another", "and another", "everywhere")): one('whoosh/airy', T(187, p), -13, seed=k + 1)
one('shine/sweep', T(188, 'under'), -10); t3 = T(189, 'three times')
for k in range(3): one('hit/metal', t3 + .16 + .32 * k, -4, 'knock', k + 1, layer='hit'); one('hit/metal', T(190, 'three times') + .1 + .36 * k, -9, 'answer', k + 1, f=lambda c: c.lp(900).room(.5, .8), layer='hit')
one('gasp/breath', T(190, 'somebody') + .2, -15); one('door/creak', T(191, 'opens') - .1, -8); one('step/powder', T(191, 'opens') + .4, -10); one('shine/sweep', T(191, 'light'), -9); steps(A(193) + .1, B(193), .55, -19, 'step/wood'); one('crowd/cheer', T(196, 'four hundred'), -22, f=lambda c: c.lp(2500).trim(0, 3).fade(.4, 1)); one('bowl/set', T(197, 'bowl'), -8) if 0 else one('plate/set', T(197, 'bowl') + .15, -7); one('laugh/person', T(199, None, end=True) + .05, -15, f=lambda c: c.trim(0, .9).fade(.02, .3))
low(A(200), -8, 2); G(T(200, 'the rope'), -10, 88, 1.1, 2); one('timpani/hit', T(200, 'short'), -7, seed=3); one('whoosh_big/gust', T(200, 'climb'), -10); m.at(es('heart/beat', seed=2).lp(300), T(200, 'or do'), db=-6, kind='heart', align='start'); low(T(200, 'stay'), -4, 4)
for c_ in range(2, 11): one('impact/deep', CH[c_][0] + .12, -11, 'chapter card', c_ % 4 + 1, layer='hit')
# ---------- score ----------
exec(open(os.path.join(D, '..', 'lf03_balloon', 'sfx_balloon.py')).read().split('# ---------- score ----------')[1].split('_ = None')[0], globals())   # same instruments: place, note, chord, pads, arp, pulse, cue
_ = None
import realsfx as RS
cue_long = cue
def cue(a, b, x, db=0.0, fi=.6, fo=1.0):   # the level rider in realsfx.music needs > 3 s: shorter pieces go straight on the music stem, same loudness
    a, b = max(a, 0.0), min(b, m.dur)
    if b - a > 3.3: return cue_long(a, b, x, db, fi, fo)
    n = int((b - a) * SR); y = x[:, :n] * 10 ** ((RS.MUSIC_BASE - RS.lufs_of(x[:, :n]) + 7.5 + db) / 20); n = y.shape[1]
    p, q = min(int(fi * SR), n // 2), min(int(fo * SR), n // 2)
    if p: y[:, :p] *= np.sin(np.linspace(0, np.pi / 2, p))
    if q: y[:, n - q:] *= np.cos(np.linspace(0, np.pi / 2, q))
    i0 = int(a * SR); m.music_x[:, i0:i0 + n] += y; m.music_used.append({'t': round(a, 3), 'end': round(b, 3), 'src': 'composed', 'start': 0, 'db': db})
DM = [['D3', 'A3'], ['Bb2', 'F3'], ['G2', 'D3'], ['A2', 'E3']]; DA = [['D4', _, 'A4', _, 'F4', _], ['D4', _, 'Bb4', _, 'F4', _], ['D4', _, 'G4', _, 'Bb4', _], ['C#4', _, 'E4', _, 'A4', _]]
UP = [['C3', 'G3', 'E4'], ['G2', 'D3', 'B3'], ['A2', 'E3', 'C4'], ['F2', 'C3', 'A3']]; UA = [['C4', 'E4', 'G4', 'C5', 'G4', 'E4'], ['B3', 'D4', 'G4', 'B4', 'G4', 'D4'], ['A3', 'C4', 'E4', 'A4', 'E4', 'C4'], ['F4', 'A4', 'C5', 'F5', 'C5', 'A4']]
SO = [[q[0], _, q[2], _, q[3], _] for q in UA]
def dark(a, b, bar=4.4, g=.38, pl=None, db=1, lp=2000, ar=True, fi=.4, fo=.4, dr='D2', q=DM, name='strings'):
    x = pads(b - a + 1, q, bar, name, g, lp, drone=dr)
    if ar: arp(x, b - a, DA, bar, g=.42)
    if pl: pulse(x, b - a, pl, .4)
    cue(a, b, x, db, fi, fo)
def warm(a, b, bar=4.4, g=.38, busy=False, db=0, fi=.5, fo=.6, pl=None):
    x = arp(pads(b - a + 1, UP, bar, 'warm', g, 2400, seed=4), b - a, UA if busy else SO, bar, g=.42)
    if pl: pulse(x, b - a, pl, .3)
    cue(a, b, x, db, fi, fo)
def pizz(a, b, prog, bar=2.4, g=.5, db=1):
    d = b - a; bf = np.zeros((2, int((d + 3) * SR)), np.float32)
    for k in range(int(d / bar) + 1):
        ch = prog[k % len(prog)]
        for j, q in enumerate((0, 1, 2, 1, 2, 1)):
            t = k * bar + j * bar / 6
            if t < d: place(bf, note('pizzicato', ch[1 + q]), t, g * (1 if j % 2 == 0 else .7))
        if k * bar < d: place(bf, note('upright_bass', ch[0]), k * bar, g * 1.1)
    cue(a, b + .1, bf, db, .1, .25)
G1 = [['C2', 'E4', 'G4', 'C5'], ['A1', 'E4', 'A4', 'C5'], ['F2', 'F4', 'A4', 'C5'], ['G1', 'D4', 'G4', 'B4']]
dark(0, A(8), 3.8, .4, 1.1, 2, fi=.05); pizz(A(9), T(13), G1); dark(T(13, 'the wind'), CH[1][1], 5, .3, None, -1, 1300, name='glass')
dark(CH[2][0], T(20), 5, .32, None, 0, 1500); warm(T(20), T(22, 'stops'), 3.0, .36, True, 0, .3, .05); dark(T(22, 'the rope'), T(28), 3.6, .38, 1.0, 1); dark(T(29), T(30, 'now') - .1, 4, .3, None, 0, ar=True); dark(T(30, 'thirtynine'), CH[2][1], 3.4, .44, .9, 2, 2400, fi=.05)
dark(CH[3][0], T(36), 4.4, .32, None, 0, 1500); pizz(T(36), T(42), G1); warm(T(42), T(44), 4); pizz(T(44), T(47), G1); dark(T(47), CH[3][1], 4, .36, 1.0, 1, fo=.8)
dark(CH[4][0], T(54), 5, .3, None, -1, 1200, name='glass'); warm(T(54, 'something'), T(60), 3.6, .38, True, 1, .6, .4, 1.8); dark(T(60), T(63) - .3, 4, .34, 1.0, 0); warm(T(65), T(66), 4, .3); dark(T(67), CH[4][1], 5, .34, None, 0, 1500, name='glass')
warm(CH[5][0], T(74), 4.4, .3); pizz(T(74), T(80), G1, 2.6, .42); dark(T(80), T(82) - .05, 3.6, .34, 1.0, 0); warm(T(82), T(83), 2.4, .36, True, 1, .1, .2); dark(T(83), T(85, 'gone'), 3.6, .4, .9, 1, fo=.06); dark(T(86), CH[5][1], 5, .3, None, 0, 1400)
warm(CH[6][0], T(92), 4.8, .3); dark(T(92), T(94), 4, .32, 1.0, 0); dark(T(98), T(104), 4.6, .36, 1.5, 0, 1500); dark(T(104, 'cable') + .5, T(109, 'go'), 3.2, .42, .8, 2, fo=.1)
dark(T(109, 'go') + .3, T(112, 'stops'), 2.6, .46, .5, 2, 2800, fi=.1, fo=.04); dark(T(113), T(119), 3.2, .38, .8, 1, fo=.05); dark(T(121), hB, 2.4, .46, .45, 2, 2800, fi=.05, fo=.04); dark(T(123), T(125), 5, .3, None, 0, 1200, name='glass'); warm(T(125), CH[7][1], 4, .32, False, 0, .5, .8)
dark(CH[8][0], T(133), 5, .26, None, 0, 1400, name='warm', dr=None); warm(T(133), T(136), 3.6, .36, True); pizz(T(136), T(141), G1); dark(T(141), CH[8][1], 4.4, .34, 1.1, 0, 1700)
warm(T(147), T(148), 3.2, .36, True, 0, .3, .2); dark(T(148), T(153), 3.8, .42, 1.0, 1); pizz(T(153), T(155), G1, 2.4, .42); dark(T(155), T(158), 5, .3, None, 0, 1000, ar=False); dark(T(158), T(162) - .1, 3, .4, .75, 1, 1500, ar=False, fi=.05, fo=.1); warm(T(162, 'a little'), T(164), 4.4, .38, False, 1, .6, .4); warm(T(164), CH[9][1], 3.2, .42, True, 2, .3, .2, 1.6)
warm(CH[10][0], T(173), 4.4, .42, True, 1, .1, .8); dark(T(173), T(178), 5, .32, None, 0, 1500); warm(T(178), T(179), 3.6, .32); dark(T(179), T(183), 5, .32, None, 0, 1500, name='glass'); warm(T(184), T(189), 3.4, .42, True, 1, .8, .1); warm(T(191), T(200) - .4, 4.2, .4, True, 1, .3, 1.0); dark(T(200), DUR, 3.6, .42, .9, 1, fi=.05, fo=.4)
sil = [(T(22, 'air', end=True) + .02, T(22, 'the rope') - .02, -16), (T(120, 'three', end=True), T(121) - .05, -18), (T(189, None, end=True) + .5, T(190, 'somebody') - .05, -24), (T(153) - .25, T(153), -12)]
exec(open(os.path.join(D, '..', 'lf03_balloon', 'sfx_balloon.py')).read().split('for a, b, db in sil:')[1].join(['for a, b, db in sil:', '']), globals())
