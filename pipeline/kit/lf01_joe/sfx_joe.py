"""Joe Simpson long video: effects + score stems. Every cue keys on the shot starts / word times of story.js (tools/export.mjs).
Free tools only: earshot designs (pip, offline renders); the score is composed here from earshot pads, strings, felt-piano and drum notes.
usage: python3 sfx_joe.py <voice.wav> <out dir>   -> fx.wav (float), music.wav (float), shots.json"""
import json, os, subprocess, sys
import numpy as np, soundfile as sf
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(D, '..', '..', 'audio'))
from earshot.synth import patches  # noqa: E402
from realsfx import Mix, es, SR, loop_fill, movavg, Clip  # noqa: E402
voice, out = sys.argv[1:3]; os.makedirs(out, exist_ok=True)
Q = [['cut1', 11, 'he cuts'], ['rope1', 11, 'the rope', 1], ['dead1', 12, 'dead'], ['isnt', 14, "isn't"], ['breaks', 36, 0], ['fall', 37, 0], ['legs', 37, 'legs first'], ['leg2', 40, 0],
     ['tight', 66, 'tight'], ['went', 70, 'just went'], ['gone', 75, "and it's gone"], ['slip83', 83, 0], ['cut2', 88, 'he puts'], ['falls', 89, 'falls'], ['hits', 90, 'he hits the snow'], ['goes', 90, 'and he goes'], ['stops', 92, 'he stops'],
     ['down98', 98, 'it comes down'], ['cut100', 100, 0], ['leg102', 102, 'with one leg'], ['lets', 107, 'and he lets'], ['head', 113, 'his head'], ['burn', 124, 'and they burned'], ['tw1', 131, 'twenty minutes'], ['scream1', 154, 0], ['nothing', 155, 0, 1], ['scream2', 156, 0], ['dog2', 159, 'and that'], ['alive', 162, 'alive'],
     ['again165', 165, 0], ['joe', 170, 0], ['yes', 173, 'yes'], ['cutit', 177, 'cut it'], ['holdon', 176, 'hold on'], ['end', 177, 0, 1]]
json.dump(Q, open(out + '/q.json', 'w')); subprocess.run(['node', D + '/tools/export.mjs', out + '/q.json', out + '/shots.json'], check=True)
J = json.load(open(out + '/shots.json')); SH, E, DUR = J['shots'], J['ev'], J['total']
sh = lambda line, k=0: [s for s in SH if s['line'] == line][k]  # noqa: E731
A = lambda line, k=0: sh(line, k)['a']  # noqa: E731
CH = {c: (min(s['a'] for s in SH if s['ch'] == c), max(s['b'] for s in SH if s['ch'] == c)) for c in range(1, 11)}
m = Mix(DUR, seed=11)
# ---------- beds: runs of shots in the same air ----------
def air(s):
    st, l = s['set'], s['light']
    if s['map']: return 'map'
    if st == 'slope': return 'storm' if l in ('storm', 'stormDeep') else 'hang' if l == 'stormWide' else 'open'
    if st == 'ridge': return 'grey' if l.startswith('grey') else 'summit'
    if st == 'wall': return 'storm' if l == 'dusk' else 'summit'
    if st == 'crev': return 'crevsun' if l == 'crevSun' else 'crev'
    if st == 'glac': return 'cave' if l == 'storm' else 'snowfall' if l == 'snowfall' else 'night' if l == 'glacNight' else 'open'
    if st == 'mor': return 'night' if l == 'rustNight' else 'open'
    if st == 'camp': return 'campfire' if l in ('campEve', 'campNight', 'dawnCamp') else 'camp'
    return 'hall' if l == 'hall' else 'room'
W = lambda n, seed: es('wind/' + n, seed=seed)  # noqa: E731
BEDS = {'storm': [(W('gale', 3), -3), (W('mountain', 5), -6), (es('rumble/quake', seed=3).lp(140), -16)], 'hang': [(W('mountain', 5), -4), (W('window', 4), -10)],
        'open': [(W('open', 5), -12)], 'grey': [(W('mountain', 7).lp(2200), -10), (W('open', 3), -14)], 'summit': [(W('open', 6), -14)], 'crev': [(W('window', 6).lp(420), -13), (es('underwater/deep', seed=2).lp(180), -20)],
        'crevsun': [(W('window', 6).lp(700), -16)], 'cave': [(W('gale', 4).lp(700), -7)], 'snowfall': [(W('mountain', 7), -7)], 'night': [(W('mountain', 9).lp(900), -15)],
        'camp': [(W('open', 8), -17), (es('stream/trickle', seed=2).lp(4000), -21)], 'campfire': [(es('fire/camp', seed=2), -10), (W('open', 8).lp(1500), -20)], 'hall': [(es('laugh/crowd', seed=5).lp(700), -26), (es('room_tone/quiet', seed=5), -14)],
        'room': [(es('room_tone/quiet', seed=5), -12), (es('clock/ticktock', seed=3).lp(3000), -20)], 'map': [(W('mountain', 5).lp(800), -14)]}
i = 0
while i < len(SH):
    j = i
    while j + 1 < len(SH) and air(SH[j + 1]) == air(SH[i]): j += 1
    for c, db in BEDS[air(SH[i])]: m.bed(c, SH[i]['a'], SH[j]['b'] + 0.06, db=db, fade=0.07, kind=air(SH[i]))
    i = j + 1
P = lambda name, *t, db=-10, n=4, layer='shot', **k: m.seq(lambda q: es(name, seed=q % n + 1), list(t), db=db, kind=name, layer=layer)  # noqa: E731
def steps(line, k=0, per=0.5, name='step/snow', db=-14, ph=0.1, upto=None):
    s = sh(line, k); P(name, *np.arange(s['a'] + ph, upto or s['b'] - 0.05, per), db=db)
def creak(a, b, per=1.3, db=-13):
    for q, t in enumerate(np.arange(a + 0.15, b - 0.3, per)): m.at(es('swing/creak', seed=q % 3 + 1).trim(0.4 + 0.7 * (q % 4), 1.5 + 0.7 * (q % 4)).pitch(-4).fade(0.05, 0.25), t, db=db, align='start', kind='rope creaks')
def jolt(t, db=-3, ice=True):
    m.at(es('impact/punch', seed=int(t) % 4 + 1).lp(700), t, db=db - 3, kind='the rope jerks', layer='hit'); m.at(es('whoosh/rope', seed=2), t - 0.05, db=db - 7, kind='rope whips'); m.at(es('land/snow' if False else 'broom/sweep', seed=int(t) % 3 + 1).hp(300), t + 0.03, db=db - 7, kind='snow slides')
    if ice: m.at(es('ice/crack', seed=int(t) % 3 + 1), t + 0.05, db=db - 11, kind='ice')
# ---------- 1 the hook ----------
jolt(0.03, 0); m.at(es('impact/deep', seed=4), 0.0, db=-4, kind='frame 0', layer='hit'); creak(0.2, A(2, 2) + 2, 1.1, -9)
for t in (A(1, 1) + 0.1, A(2) + 0.35, A(2, 2) + 0.15, A(4, 2) + 0.7, A(5, 2) + 0.25, A(5, 2) + 1.3): jolt(t, -5)
for l, k in ((3, 0), (4, 1), (6, 0), (9, 0)): creak(sh(l, k)['a'], sh(l, k)['b'], 0.95, -8)
m.at(es('heart/beat', seed=2).lp(300), A(10) - 0.1, db=-5, kind='heart', align='start'); m.at(es('heart/beat', seed=2).lp(300), A(7), db=-9, kind='heart', align='start')
m.at(es('knife/swish', seed=2), A(7, 1) + 0.05, db=-7, kind='the knife'); m.swell(es('rise/breath', seed=2), E['cut1'] + 0.05, db=-6, kind='before the cut')
C1 = E['cut1'] + 0.36
def cut(t):
    m.at(es('knife/slice', seed=2), t - 0.1, db=-2, kind='the cut', layer='hit'); m.at(es('whip/crack', seed=3).lp(5000), t, db=-1, kind='the rope snaps', layer='hit'); m.at(es('string/snap' if False else 'cloth/tear', seed=2).trim(0, .3).fade(.005, .1), t - 0.02, db=-6, kind='fibres', layer='hit')
cut(C1); m.at(es('whoosh_big/deep', seed=2).lp(700), C1 + 0.55, db=-16, kind='he falls (far away)', layer='hit')
steps(12, 0, 0.42, 'step/gravel', -15); m.at(es('boom/wide', seed=2), A(13), db=-9, kind='the hole', layer='hit'); m.at(es('gasp/breath', seed=2), E['isnt'], db=-7, kind='his eyes open'); P('drip/drop', A(15) + 0.5, A(15) + 1.9, A(15, 1) + 1.5, A(15, 3) + 0.4, db=-13)
# ---------- 2 the wall ----------
P('note/glockenspiel' if False else 'tick/metal', A(16, 1) + 0.4, A(18, 1) + 0.2, db=-19); m.at(es('camera/shutter', seed=2), A(17) + 0.1, db=-14, kind='date'); m.at(es('impact/swell', seed=3), A(19) + 0.05, db=-9, kind='the mountain')
P('ice/crack', A(20) + 0.6, A(25, 1) + 0.3, A(25, 1) + 1.0, A(26) + 0.35, A(26) + 1.1, A(27) + 0.3, A(27) + 1.0, A(27) + 1.7, db=-13); P('tick/metal', A(20) + 0.62, A(26) + 0.36, A(26) + 1.12, A(27) + 0.32, A(27) + 1.02, db=-15)
steps(28, 0, 0.5); steps(29, 0, 0.6, db=-19); m.at(es('impact/classic', seed=2), A(30), db=-8, kind='the top', layer='hit'); m.at(es('fall/sub', seed=2), A(32), db=-8, kind='halfway')
# ---------- 3 the fall ----------
steps(33, 0, 0.55); steps(34, 0, 0.6); steps(34, 1, 0.55); steps(35, 0, 0.5); P('ice/crack', A(35, 1) + 1.9, A(35, 1) + 2.8, db=-9)
m.at(es('ice/crack', seed=3).pitch(-5), E['breaks'] + 0.6, db=-2, kind='the hold breaks', layer='hit'); m.at(es('break/rock', seed=2), E['breaks'] + 0.65, db=-6, kind='ice falls'); m.at(es('whoosh_big/deep', seed=3), E['fall'] - 0.1, db=-7, kind='he falls')
F = E['fall'] + 0.5; m.at(es('land/heavy', seed=2), F, db=0, kind='he lands', layer='hit'); m.at(es('twigs/snap', seed=2).pitch(-3).lp(3500), F + 0.03, db=-7, kind='the leg', layer='hit'); m.at(es('gasp/breath', seed=4), F + 0.5, db=-9, kind='gasp')
m.at(es('breath/pant', seed=2), A(38), db=-15, align='start', kind='he pants'); m.at(es('land/heavy', seed=3), A(40) + 1.35, db=-7, kind='he tries to stand'); m.at(es('fall/sub', seed=3), A(43), db=-9, kind='he knows'); P('ice/crack', A(45) + 0.3, A(45) + 0.9, db=-12); m.at(es('whoosh/rope', seed=3), A(48, 1) + 0.1, db=-12, kind='the rope')
# ---------- 4 three hundred feet ----------
m.at(es('cloth/rustle', seed=2), A(50) + 0.6, db=-12, kind='the knot'); P('step/powder', A(51) + .2, A(51) + .7, A(51) + 1.2, db=-10)
def slide(line, k=0, db=-9, a=0, b=None):
    s = sh(line, k); m.bed(es('broom/sweep', seed=3).lp(3500), s['a'] + a, b or s['b'], db=db + 2, fade=0.12, xfade=0.4, kind='he slides'); creak(s['a'], s['b'], 1.4, db - 4)
for l, k in ((52, 0), (53, 0), (55, 0), (57, 0), (58, 0), (58, 1), (60, 0), (65, 0)): slide(l, k)
P('step/powder', A(54) + .3, A(54) + 1.0, db=-10); steps(54, 1, 0.4); P('land/soft', A(58) + 1.0, A(58) + 2.4, A(58, 1) + 1.2, db=-8); m.at(es('gasp/breath', seed=4), A(58, 1) + 1.25, db=-12, kind='pain')
jolt(E['tight'], -3); m.at(es('fall/sub', seed=2), A(67) + 0.1, db=-6, kind='something is wrong')
# ---------- 5 one hour ----------
m.swell(es('riser/rush', seed=4), E['went'], db=-9, kind='over the edge'); m.at(es('whoosh_big/deep', seed=4), E['went'], db=-6, kind='over the edge'); jolt(E['went'] + 0.42, 0)
for s in SH:
    if s['ch'] == 5 and air(s) == 'hang' and s['line'] not in (89,): creak(s['a'], s['b'], 1.05, -9)
m.at(es('whoosh/rope', seed=1), A(73) + 0.5, db=-13, kind='the loop'); m.at(es('whoosh/airy', seed=3), E['gone'], db=-8, kind='the loop drops'); m.at(es('fall/sub', seed=3), E['gone'] + 0.1, db=-7, kind='gone')
for l in (80, 81, 84): P('clock/tick', *np.arange(A(l) + 0.1, sh(l)['b'] - 0.05, 0.16), db=-13)
for t in (A(82) + 0.35, A(82) + 1.4, E['slip83'] + 0.1, A(85) + 0.8, A(86) + 0.6): jolt(t, -4)
for l in (78, 85, 86): m.at(es('heart/beat', seed=2).lp(300), A(l), db=-7, kind='heart', align='start')
m.at(es('sigh/person', seed=2), A(87) + 0.1, db=-13, kind='breath'); m.at(es('knife/swish', seed=3), A(88) + 0.1, db=-7, kind='the knife'); m.at(es('heart/beat', seed=2).lp(300), A(88, 1), db=-4, kind='heart', align='start'); m.swell(es('rise/breath', seed=3), E['falls'] - 0.02, db=-6, kind='before'); cut(E['falls'])
# ---------- 6 the hole ----------
m.at(es('whoosh_big/deep', seed=2), A(90) + 0.4, db=-8, kind='falling'); m.bed(W('window', 4).pitch(5), A(90), E['hits'] + 0.3, db=-6, fade=0.5, kind='air rush')
H = sh(90, 1)['a'] + 0.3; m.at(es('land/heavy', seed=4), H, db=0, kind='hits the snow', layer='hit'); m.at(es('break/rock', seed=3).lp(3000), H + 0.05, db=-4, kind='the roof breaks'); m.at(es('whoosh_big/deep', seed=5).pitch(-4), E['goes'] + 0.3, db=-6, kind='through it'); m.at(es('impact/deep', seed=2), A(91) + 0.75, db=-8, kind='diagram', layer='hit')
m.at(es('land/heavy', seed=1), E['stops'], db=0, kind='he stops', layer='hit'); m.at(es('gasp/breath', seed=2), A(93) + 0.45, db=-8, kind='alive')
for s in SH:
    if s['set'] == 'crev': P('drip/drop', *[t + 0.6 * (int(t * 7) % 5) / 5 for t in np.arange(s['a'] + 0.3, s['b'] - 0.5, 1.7)], db=-16)
m.at(es('whoosh/rope', seed=2), A(98, 1) + 0.2, db=-10, kind='he pulls the rope'); m.at(es('drop/sack', seed=2).lp(2500), A(98, 1) + 1.5, db=-9, kind='it falls'); m.at(es('stab/chord', seed=4).lp(1800), E['cut100'] + 0.1, db=-10, kind='cut', layer='hit')
P('ice/crack', A(102) + .3, A(102) + 1.0, A(102, 1) + .5, A(102, 1) + 1.3, db=-9); m.at(es('land/heavy', seed=3), A(102, 2) + 0.75, db=-3, kind='he falls back', layer='hit'); m.at(es('breath/pant', seed=3), A(103), db=-16, align='start', kind='cold'); m.at(es('boom/wide', seed=3), A(106), db=-10, kind='down there')
m.at(es('cloth/rustle', seed=3), A(107) + .3, db=-11, kind='ties on'); creak(E['lets'], A(110) + 1.2, 1.0, -9); m.at(es('shine/air', seed=2), A(111), db=-9, kind='light'); P('step/powder', *np.arange(A(112) + 0.2, sh(112, 1)['b'], 0.62), db=-8)
m.at(es('break/rock', seed=4).lp(4000), E['head'] - 0.02, db=-6, kind='through the snow', layer='hit'); m.at(es('gasp/breath', seed=4), E['head'] + 0.45, db=-9, kind='air'); m.at(es('fall/sub', seed=2), A(116) + 0.05, db=-8, kind='miles')
# ---------- 7 joe is dead ----------
steps(120, 0, 0.6); m.at(es('impact/swell', seed=2), A(120, 1), db=-10, kind='the cliff'); m.at(es('fall/sub', seed=3), A(120, 2), db=-8, kind='the crevasse'); steps(123, 0, 0.62); m.at(es('fire/whoosh', seed=3), E['burn'], db=-8, kind='the clothes')
crawl = lambda a, b, name='step/powder', db=-11: [P(name, *np.arange(a + 0.15, b - 0.1, 0.85), db=db), P('broom/sweep', *np.arange(a + 0.45, b - 0.2, 0.85), db=db - 5)]  # noqa: E731
for l, k in ((126, 0), (127, 0), (128, 0), (128, 1), (129, 0), (132, 0), (135, 0), (135, 1), (135, 2), (137, 0), (137, 2)): crawl(sh(l, k)['a'], sh(l, k)['b'])
# ---------- 8 twenty minutes ----------
m.at(es('drink/pour', seed=2).trim(0, .5).fade(.05, .2), A(127, 1) + .5, db=-15, kind='last drops'); m.at(es('whoosh/airy', seed=2), A(129), db=-9, kind='snow comes')
P('clock/tick', *np.arange(A(131), sh(131, 2)['b'], 0.5), db=-10); P('clock/tick', *np.arange(A(135), sh(135, 2)['b'], 0.18), db=-11); m.at(es('land/soft', seed=2), A(134) + .3, db=-10, kind='he hits the snow'); P('impact/punch', A(137), A(137, 2), db=-9, layer='hit')
m.at(es('boom/wide', seed=2), A(138), db=-11, kind='the rocks'); crawl(A(138), sh(138)['b'], 'step/pebbles', -16)
def hopfall(s0, a): P('step/gravel', *[s0 + 0.42 + 0.7 * q for q in range(int(a / 0.7) + 1)], db=-8); m.at(es('land/heavy', seed=int(s0) % 4 + 1), s0 + a + 0.18, db=-4, kind='he falls', layer='hit'); m.at(es('break/rock', seed=int(s0) % 3 + 1), s0 + a + 0.22, db=-13, kind='stones')
hopfall(A(139, 1), 1.15); hopfall(A(140) + 0.5, 1.15); P('step/gravel', A(141) + .4, db=-9); P('bass_drum/orchestral', A(141), A(142), A(143), db=-9, layer='hit')
for l in (142, 146): crawl(A(l), sh(l)['b'], 'step/gravel', -11)
m.at(es('cloth/rustle', seed=2), A(147) + .4, db=-12, kind='packing'); m.at(es('drop/sack', seed=2), A(147) + 1.4, db=-14, kind='packing')
# ---------- 9 the last night ----------
m.at(es('breath/pant', seed=3), A(149, 0) + 2.8, db=-15, align='start', kind='he breathes'); m.at(es('drop/sack', seed=3), A(150, 1) + 1.0, db=-9, kind='he collapses'); m.at(es('heart/beat', seed=2).lp(300), A(152) - .1, db=-6, align='start', kind='heart'); m.at(es('gasp/breath', seed=2), A(153) + 1.0, db=-6, kind='one breath')
steps(160, 0, 0.3, 'step/gravel', -9); P('step/gravel', A(161) + .2, db=-10); m.at(es('sigh/person', seed=3), E['alive'] + .5, db=-14, kind='relief')
# ---------- 10 the rope ----------
P('ice/crack', A(165) + .35, A(165) + 1.1, db=-10); P('tick/metal', A(165) + .36, db=-12); m.bed(es('crowd/boo', seed=2).lp(900), A(167), sh(168, 1)['b'] - .4, db=-17, fade=.3, kind='angry people'); m.at(es('hit/wood', seed=3), A(168) + .1, db=-9, kind='table'); steps(169, 0, 0.5, 'step/wood', -12, ph=1.5, upto=A(169) + 3)
jolt(A(175) + 0.1, -4); creak(A(175, 1), sh(175, 1)['b'], .95, -8); jolt(A(175, 2) + 0.12, -2); m.at(es('heart/beat', seed=2).lp(300), A(176), db=-4, align='start', kind='heart'); m.at(es('knife/swish', seed=2), A(177) + .05, db=-7, kind='the knife'); m.at(es('boom/wide', seed=4), E['end'] + 0.12, db=-5, kind='the end', layer='hit')
# chapter cards: a deep hit as the title lands
for c in range(2, 11): m.at(es('impact/deep', seed=c % 4 + 1), CH[c][0] + 0.12, db=-9, kind='chapter card', layer='hit')

# ---------- score ----------
def place(buf, clip, t, g=1.0):
    i = int(t * SR); x = clip.x[:, :max(0, buf.shape[1] - i)]; buf[:, i:i + x.shape[1]] += x * g
note = lambda n, p, seed=2: es('note/' + n, seed=seed, pitch=p)  # noqa: E731
PATCH = {'strings': 'string_pad', 'warm': 'warm_pad', 'glass': 'glass_pad'}; _ch = {}
def chord(name, notes, dur, seed):
    """the exact notes of a chord on an earshot patch (es('pad/..', pitch=n) would play a whole MAJOR chord on every n); one note = root + fifth + octave"""
    k = (name, tuple(notes), dur, seed)
    if k not in _ch:
        f = [patches.knobs.hz(n) for n in notes]
        if len(f) == 1: f = [f[0], f[0] * 2 ** (7 / 12), f[0] * 2]
        _ch[k] = Clip(patches.play(PATCH[name], [float(q) for q in f], vel=.6, dur=dur, r=seed).T, 'pad ' + name)   # earshot renders at 48 kHz
    return _ch[k]
def pads(d, prog, bar, name='strings', g=0.45, lp=2200, drone=None, seed=3):
    b = np.zeros((2, int((d + 3) * SR)), np.float32)
    if drone: b += loop_fill(es('drone/dark', seed=5, dur=12, pitch=drone).lp(420).x, b.shape[1], 2 * SR, 0) * 0.45
    for k in range(int(d / bar) + 1):
        place(b, chord(name, prog[k % len(prog)], bar + 1.4, seed).lp(lp), k * bar, g * 1.6)
    return b
def piano(b, d, arps, bar, steps=6, g=0.55, name='felt_piano'):
    for k in range(int(d / bar) + 1):
        for j, n in enumerate(arps[k % len(arps)][:steps]):
            if n: place(b, note(name, n), k * bar + j * bar / steps, g + (0.15 if j == 0 else 0))
    return b
def pulse(b, d, per, g=0.5, a=0.0, name='bass_drum/orchestral'):
    for t in np.arange(a, d, per): place(b, es(name, seed=2).lp(220), t, g)
    return b
def cue(a, b, buf, db=0.0, fi=0.6, fo=1.2):
    m.music(Clip(buf, 'composed'), a, b, fade_in=fi, fade_out=fo, db=7.5 + db)
c = lambda n: CH[n]  # noqa: E731
d = A(12) - 0.0; cue(0, A(12) + .5, pulse(pads(d + 1, [['D3', 'A3'], ['D3', 'Bb3'], ['C3', 'G3'], ['D3', 'Eb4' if False else 'A3']], 4.6, drone='D2'), d, 1.15, 0.45), 1, .05, .3)
a, b = A(13), c(1)[1]; cue(a, b + .8, piano(pads(b - a + 1, [['D3', 'F3'], ['Bb2', 'D3']], 5, 'glass', .35, drone='D2'), b - a, [['D4', None, 'A4', None, 'F4', None], ['D4', None, 'Bb4', None, 'F4', None]], 5, g=.4), 0, .8, .8)
a, b = c(2)[0], A(31); cue(a - .5, b + .6, piano(pads(b - a + 1, [['D3'], ['B2'], ['G2'], ['A2']], 3.2, 'warm', .4, 1900, seed=4), b - a, [['D4', 'F#4', 'A4', 'D5', 'A4', 'F#4'], ['B3', 'D4', 'F#4', 'B4', 'F#4', 'D4'], ['G3', 'B3', 'D4', 'G4', 'D4', 'B3'], ['A3', 'C#4', 'E4', 'A4', 'E4', 'C#4']], 3.2), 0, .5, 1.0)
a, b = A(31), E['breaks'] + .5; cue(a, b, pads(b - a + 1, [['D3', 'A3'], ['D3', 'Bb3'], ['C3', 'Ab3'], ['Bb2', 'F3']], 5, drone='D2'), 0, 1.5, .1)
a, b = F + .8, c(3)[1]; cue(a, b + .6, piano(pads(b - a + 1, [['D3', 'F3'], ['Bb2', 'D3'], ['G2', 'D3'], ['A2', 'E3']], 5.2, 'warm', .4, 1500, seed=4), b - a, [['D4', None, 'F4', None, 'A4', None], ['Bb3', None, 'D4', None, 'F4', None], ['G3', None, 'Bb3', None, 'D4', None], ['A3', None, 'C#4', None, 'E4', None]], 5.2, g=.5), 0, 1.5, .8)
a, b = c(4)[0], E['tight']; cue(a - .4, b, pulse(piano(pads(b - a + 1, [['D3'], ['F3'], ['C3'], ['G2']], 3.6, 'strings', .4, 2000), b - a, [['D4', 'A4', 'D5', 'A4', 'F4', 'A4'], ['F4', 'A4', 'C5', 'A4', 'F4', 'A4'], ['C4', 'G4', 'C5', 'G4', 'E4', 'G4'], ['G3', 'D4', 'G4', 'D4', 'B3', 'D4']], 3.6, name='pizzicato'), b - a, 1.8, .3), 0, .5, .15)
a, b = E['tight'] + .3, A(88); cue(a, b + .4, pulse(pads(b - a + 1, [['D3', 'A3'], ['D3', 'Bb3'], ['C#3', 'A3'], ['D3', 'Ab3']], 5, drone='D2'), b - a, 1.25, .38), 0, 1.2, .5); cue(A(80), A(88) + .3, pads(A(88) - A(80) + 1, [['D4'], ['Eb4'], ['F4'], ['F#4']], 5.2, 'strings', .4, 2600), 1, 2, .3)
a, b = A(88), E['falls']; cue(a, b, pads(b - a + 1, [['D3', 'F3']], 7, 'glass', .4), -1, .4, .15)
a, b = A(93), A(104); cue(a, b + 1, pads(b - a + 1, [['C3', 'G3'], ['Ab2', 'Eb3'], ['C3', 'Gb3'], ['F2', 'C3']], 5.5, 'glass', .42, 1500, drone='C2'), 0, 1.5, 1.2)
a, b = A(104), A(111); cue(a, b + .5, pulse(pads(b - a + 1, [['C3', 'G3'], ['Db3', 'Ab3'], ['C3', 'Gb3']], 5, drone='C2'), b - a, 1.4, .35), 0, 1, .7)
a, b = A(111), A(116); cue(a - .3, b + .4, piano(pads(b - a + 1, [['C3', 'E3', 'G3'], ['F2', 'C3', 'A3'], ['G2', 'D3', 'B3']], 4, 'warm', .4, 3000, seed=4), b - a, [['C4', 'E4', 'G4', 'C5', 'G4', 'E4'], ['F4', 'A4', 'C5', 'F5', 'C5', 'A4'], ['G4', 'B4', 'D5', 'G5', 'D5', 'B4']], 4), 2, 1, .6)
a, b = A(116), A(126); cue(a, b + .6, piano(pads(b - a + 1, [['A2', 'E3'], ['F2', 'C3'], ['C3', 'G3'], ['E2', 'B2']], 5.4, 'warm', .4, 1700, seed=4), b - a, [['A3', None, 'C4', None, 'E4', None], ['F3', None, 'A3', None, 'C4', None], ['C4', None, 'E4', None, 'G4', None], ['E3', None, 'G#3', None, 'B3', None]], 5.4, g=.55), 0, 1, .8)
a, b = A(126), A(144); bar = 3.0; cue(a, b + .4, pulse(piano(pads(b - a + 1, [['A2', 'E3'], ['A2', 'F3'], ['G2', 'D3'], ['A2', 'E3']], bar, 'strings', .4, 1900), b - a, [['A3', 'E4', 'A4', 'E4', 'C4', 'E4'], ['A3', 'F4', 'A4', 'F4', 'C4', 'F4'], ['G3', 'D4', 'G4', 'D4', 'B3', 'D4'], ['A3', 'E4', 'A4', 'E4', 'C4', 'E4']], bar, g=.4), b - a, bar / 2, .3), 0, .8, .4)
# the song in his head: our own silly loop on a glockenspiel, slowly out of tune
a, b = A(144), A(146); buf = np.zeros((2, int((b - a + 3) * SR)), np.float32); mel = ['C5', 'E5', 'G5', 'E5', 'A5', 'G5', 'E5', 'C5', 'D5', 'F5', 'A5', 'F5', 'G5', 'D5', 'B4', None]
for k, t in enumerate(np.arange(0, b - a, 0.28)):
    n = mel[k % 16]
    if n: place(buf, es('note/glockenspiel', seed=2, pitch=n).pitch(-0.9 * max(0, t - 5) / 6), t, .5)
    if k % 4 == 0: place(buf, es('note/pizzicato', seed=2, pitch=['C3', 'A3', 'F3', 'G3'][(k // 4) % 4]), t, .6)
cue(a, b + .1, buf, 1, .2, .2)
a, b = A(146), A(153) + .9; cue(a, b, pads(b - a + 1, [['A2', 'E3'], ['F2', 'C3'], ['D3', 'A3'], ['E2', 'B2']], 5.5, 'warm', .42, 1300, seed=4, drone='A1' if False else 'A2'), 0, 1.5, 1.0)
a, b = A(157), A(161); cue(a + .6, b + .2, pulse(pads(b - a + 1, [['A2', 'E3'], ['A2', 'F3'], ['B2', 'F3']], 3.6, 'strings', .42, 2200), b - a, 1.0, .35, 4), 0, 1.4, .5)
a, b = A(161), c(9)[1]; cue(a, b + .6, piano(pads(b - a + 1, [['F2', 'C3', 'A3'], ['C3', 'G3', 'E3'], ['G2', 'D3', 'B3'], ['A2', 'E3', 'C4']], 3.4, 'warm', .4, 2600, seed=4), b - a, [['F4', 'A4', 'C5', 'F5', 'C5', 'A4'], ['E4', 'G4', 'C5', 'E5', 'C5', 'G4'], ['D4', 'G4', 'B4', 'D5', 'B4', 'G4'], ['C4', 'E4', 'A4', 'C5', 'A4', 'E4']], 3.4), 3, .4, .8)
a, b = c(10)[0], A(166); cue(a - .3, b + .4, piano(pads(b - a + 1, [['C3'], ['G2'], ['A2'], ['F2']], 3, 'warm', .4, 2000, seed=4), b - a, [['C4', 'E4', 'G4', 'C5', 'G4', 'E4'], ['B3', 'D4', 'G4', 'B4', 'G4', 'D4'], ['A3', 'C4', 'E4', 'A4', 'E4', 'C4'], ['A3', 'C4', 'F4', 'A4', 'F4', 'C4']], 3, g=.45), 0, .6, .6)
a, b = A(166), A(169); cue(a, b + .3, pads(b - a + 1, [['D3', 'A3'], ['D3', 'Bb3'], ['C#3', 'A3']], 3.6, drone='D2'), 0, .8, .5)
a, b = A(169), A(175); cue(a, b + .1, piano(pads(b - a + 1, [['F2', 'C3'], ['C3', 'G3'], ['D3', 'A3'], ['Bb2', 'F3']], 4, 'warm', .42, 2200, seed=4), b - a, [['F4', None, 'A4', None, 'C5', None], ['E4', None, 'G4', None, 'C5', None], ['D4', None, 'F4', None, 'A4', None], ['D4', None, 'F4', None, 'Bb4', None]], 4, g=.55), 1, .8, .2)
a, b = A(175), E['end']; cue(a, b + .1, pulse(pads(b - a + 1, [['D3', 'A3'], ['D3', 'Bb3'], ['D3', 'Eb4']], 3.4, drone='D2'), b - a, 1.15, .5), 2, .1, .05)
# ---------- levels: ducking, then the silences ----------
m.duck(voice, bed_db=-5, shot_db=-2.5, music_db=-1.5)
sil = [(C1 + 0.3, A(12) - 0.03, -34), (E['falls'] + 0.3, A(90) - 0.05, -26), (sh(155)['a'] + 0.15, A(156) - 0.02, -60), (A(153) + 2.0, A(154), -14)]
for a, b, db in sil:
    for l in ('bed', 'shot'): m.automate(l, a, b, db, fade=0.12)
    g = np.zeros(m.N, np.float32); g[int(a * SR):int(b * SR)] = db; m.music_db += movavg(g, int(.12 * SR)).astype(np.float32)
fx = m.layers['bed'] + m.layers['shot'] + m.layers['hit']; mu = m.music_x * 10 ** (m.music_db / 20)[None]
sf.write(out + '/fx.wav', fx.T, SR, subtype='FLOAT'); sf.write(out + '/music.wav', mu.T, SR, subtype='FLOAT'); json.dump({'cues': m.cues, 'music': m.music_used, 'silences': sil}, open(out + '/cues.json', 'w'), indent=1); print(len(m.cues), 'cues', len(m.music_used), 'music pieces', round(DUR, 2), 's')
