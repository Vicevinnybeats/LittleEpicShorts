"""Day 3 (Laura Buxton) effects + music stems. Every cue keys on times.js (the same clock as the picture). Free tools only: earshot designs
(offline renders); the music is composed here from earshot pads / felt-piano / pizzicato / glockenspiel notes (no samples, no licences).
Music: a bright, playful pizzicato + piano waltz-like figure; tender piano for the farmer; a warm swell on the reveal; full tune for the pets and the end.
usage: python3 sfx_buxton.py <voice.wav> <times.js> <out fx.wav> <out music.wav>"""
import json, os, re, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'audio'))
from realsfx import Mix, Clip, es, SR  # noqa: E402
voice, times_js, out_fx, out_music = sys.argv[1:5]
src = open(times_js).read(); js = lambda k: json.loads(re.search(k + r' = (\{.*?\});', src).group(1))
TM, EV = js('TM'), js('EV'); DUR = float(re.search(r'VDUR = ([\d.]+)', src).group(1))
keys = list(TM); END = {k: (TM[keys[i + 1]] if i + 1 < len(keys) else DUR) for i, k in enumerate(keys)}
m = Mix(DUR, seed=31)
def one(name, t, db, kind, layer=None, seed=2, f=lambda c: c, **kw):
    a = dict(db=db, kind=kind); a.update({'layer': layer} if layer else {}); m.at(f(es(name, seed=seed, **kw)), max(0, t), **a)

# ---------- beds ----------
trees, room = es('wind/trees', seed=5), es('room_tone/quiet', seed=5)
for k in keys:
    if k == 'phone': m.bed(room, TM[k], END[k], db=-5, fade=.05, kind='hallways'); continue
    m.bed(trees, TM[k], END[k], db=-13 if k not in ('roofs', 'south', 'whoosh') else -7, fade=.05, kind='breeze')
for a, b in ((0, TM['whoosh']), (TM['picks'], TM['phone']), (TM['meet'], DUR)):
    m.seq(lambda i: es('chirp/robin', seed=i % 4 + 1), list(np.arange(a + .4, b - 1.5, 3.1)), db=-20, kind='garden robin')

# ---------- the balloon goes ----------
one('whoosh/cloth', 0.02, -7, 'string slips', seed=3)
one('whoosh/airy', EV['balloonw'] - .1, -7, 'push-in')
one('gasp/breath', EV['balloonw'] + .3, -11, 'she gasps', seed=2)
one('whoosh_big/deep', EV['find'] - .3, -9, 'pull away', seed=4, f=lambda c: c.lp(2500))
one('note/glockenspiel', TM['miles'] + .05, -15, 'the map', pitch='G5'); one('note/glockenspiel', TM['miles'] + .2, -15, 'the map', pitch='D6')
one('whoosh_big/deep', EV['forty'] - .1, -5, '140 miles: crane out'); one('boom/heavy', EV['away'], -11, 'so far away', seed=5, f=lambda c: c.lp(300))
one('paper/page', TM['ties'] + .4, -8, 'the card'); one('whoosh/pass', EV['says'] - .1, -11, 'push-in'); one('paper/page', TM['says'], -10, 'card up', seed=3)
one('note/glockenspiel', EV['laura1'], -12, 'the name', pitch='B5'); one('note/glockenspiel', EV['laura1'] + .12, -12, 'the name', pitch='E6')
# ---------- the flight ----------
m.swell(es('riser/rush', seed=4), EV['whooshw'], db=-7, kind='then...')
one('whoosh_big/deep', EV['whooshw'] - .08, 0, 'WHOOSH', 'hit', seed=4); one('whoosh/pass', EV['whooshw'], -4, 'whoosh air', seed=6)
one('whoosh/pass', TM['roofs'] + .15, -4, 'past the roofer', seed=3); one('hit/wood', TM['roofs'] + .55, -12, 'hammer', seed=4)
one('whoosh_big/deep', EV['houses'] - .05, -9, 'to the hills', seed=2, f=lambda c: c.lp(3000))
one('whoosh/airy', TM['south'] + .05, -5, 'past the walker', seed=4); one('whoosh/pass', TM['south'] + .3, -10, 'arc', seed=5)
one('whoosh/pass', EV['hedgew'] - .35, -7, 'drops', seed=2); one('step/leaves', EV['hedgew'] - .03, 0, 'into the hedge', 'hit', seed=2); one('sheep/bleat', EV['england'] + .1, -9, 'sheep')
one('land/wood', EV['hedgew'] + .03, -9, 'thump', seed=2, f=lambda c: c.lp(700)); one('gasp/breath', EV['hedgew'] + .15, -12, 'farmer', seed=3, f=lambda c: c.pitch(-5))
# ---------- the farmer ----------
one('whoosh/cloth', TM['picks'] + .1, -11, 'picks it up', seed=3); one('note/pizzicato', EV['trash'], -7, 'trash (comic)', pitch='F#3'); one('note/pizzicato', EV['trash'] + .16, -8, 'trash (comic)', pitch='C3')
one('impact/metal', TM['throws'] + .1, -13, 'dustbin lid', seed=4, f=lambda c: c.lp(3500)); one('whoosh/pass', EV['throwsw'], -9, 'swing', seed=4)
one('paper/page', TM['reads'], -7, 'the card', seed=4); one('stab/chord', EV['waitw'], -9, 'WAIT', 'hit', seed=4, f=lambda c: c.lp(3000))
one('whoosh/airy', EV['knows'], -8, 'push-in', seed=5); m.swell(es('rise/tension', seed=3), EV['door'], db=-9, kind='because Laura Buxton...')
one('whoosh_big/deep', EV['door'] - .1, -2, 'NEXT DOOR', 'hit', seed=2); one('boom/heavy', EV['door'] + .12, -6, 'reveal', 'hit', seed=5, f=lambda c: c.lp(500))
for j, p in enumerate(('G5', 'B5', 'D6', 'G6')): one('note/glockenspiel', EV['door'] + .2 + .09 * j, -11, 'reveal sparkle', pitch=p)
# ---------- same / same ----------
one('whoosh/pass', TM['same'], -9, 'split in', seed=3); one('note/pizzicato', TM['same'] + .02, -9, 'left', pitch='D4'); one('note/pizzicato', EV['last'], -8, 'right', pitch='G4'); one('whoosh/airy', EV['last'], -11, 'push', seed=2)
one('whoosh/pass', TM['age'], -10, 'split', seed=5); one('note/glockenspiel', EV['samea'], -11, 'same age', pitch='D6'); one('note/pizzicato', EV['samea'], -8, 'same age', pitch='B4')
one('whoosh/cloth', EV['neverw'], -10, 'shrug', seed=2); one('note/pizzicato', EV['neverw'] + .1, -9, 'never', pitch='D#3'); one('whoosh/airy', EV['whow'] - .1, -9, 'push', seed=3); one('note/pizzicato', EV['whow'] + .15, -9, 'who?', pitch='G#3')
for t in (TM['phone'] - .12, TM['phone'] + .02):
    for j in range(5): one('note/glockenspiel', t + .035 * j, -17, 'old telephone bell', pitch='E6' if j % 2 else 'C#6')
one('whoosh/pass', EV['touch'], -11, 'push', seed=2)
m.seq(lambda i: es('step/concrete', seed=i % 4 + 1).lp(1500), list(np.arange(TM['meet'], EV['meetw'], .17)), db=-13, kind='they run')
one('whoosh/airy', EV['meetw'] - .2, -8, 'meet', seed=4)
one('stab/chord', EV['weirder'] - .05, -13, 'weirder', seed=5, f=lambda c: c.lp(2200))
# ---------- pets: one hit per noun ----------
for k, p in (('lab', 'D4'), ('rabbit', 'F#4'), ('pig', 'A4')):
    one('whoosh/pass', EV[k] - .12, -7, k + ' pops in', seed=3); one('note/pizzicato', EV[k], -3, k, 'hit', pitch=p); one('note/pizzicato', EV[k] + .1, -5, k, pitch=p.replace('4', '5')); one('cork/pop', EV[k] - .03, -5, 'pop')
one('dog/bark', EV['lab'] + .22, -8, 'Labradors'); one('dog/bark', EV['lab'] + .5, -11, 'Labradors', seed=3)
# ---------- the end ----------
one('whoosh/airy', EV['two'] - .1, -7, 'push', seed=5)
one('party_popper/pop', EV['two'], -9, 'confetti')
for j, p in enumerate(('D5', 'G5', 'B5', 'D6')): one('note/glockenspiel', EV['two'] + .08 * j, -12, 'two Lauras', pitch=p)
one('whoosh/airy', EV['still'] - .1, -10, 'push', seed=2)
one('note/pizzicato', EV['luckw'], -9, 'luck?', pitch='G3'); m.swell(es('riser/air', seed=5), EV['looking'], db=-11, kind='the balloon peeks in')
one('whoosh/airy', EV['looking'] - .1, -8, 'push', seed=3); one('note/glockenspiel', EV['her'], -13, 'her?', pitch='D#6')
one('whoosh/pass', TM['end'] + .2, -9, 'back to the start', seed=6); m.swell(es('riser/air', seed=4), DUR - .05, db=-9, kind='loop rise')

# ---------- music ----------
def place(buf, clip, t, g=1.0):
    i = int(t * SR); x = clip.x[:, :max(0, buf.shape[1] - i)]; buf[:, i:i + x.shape[1]] += x * g
up = lambda r: r[:-1] + str(int(r[-1]) + 1)  # pizzicato is thin below C3: basses play an octave up
def tune(dur, prog, bar, pad=0.3, pz=0.55, pn=0.3, gl=0.0):
    buf = np.zeros((2, int((dur + 3) * SR)), np.float32)
    for b in range(int(dur / bar) + 1):
        root, arp = prog[b % len(prog)]; t0 = b * bar; k = len(arp)
        place(buf, es('pad/warm', seed=4, dur=bar + 1.2, pitch=root).lp(2200), t0, pad)
        if pz: place(buf, es('note/pizzicato', seed=2, pitch=up(root)), t0, pz + .15); place(buf, es('note/pizzicato', seed=3, pitch=up(root)), t0 + bar / 2, pz * .8)
        for j, n in enumerate(arp):
            if pz: place(buf, es('note/pizzicato', seed=2, pitch=n), t0 + (j + .5) * bar / k, pz * .8)
            if pn: place(buf, es('note/felt_piano', seed=2, pitch=n), t0 + j * bar / k, pn)
        if gl: place(buf, es('note/glockenspiel', seed=2, pitch=arp[b % k].replace('4', '5')), t0 + bar * .75, gl)
    return buf
G = [('G2', ['B4', 'D5', 'G4', 'D5']), ('E3', ['G4', 'B4', 'E4', 'B4']), ('C3', ['E4', 'G4', 'C5', 'G4']), ('D3', ['F#4', 'A4', 'D5', 'A4'])]
SOFT = [('E3', ['E4', 'G4', 'B4']), ('C3', ['E4', 'G4', 'C5'])]
RUN = [('G2', ['G4', 'B4', 'D5', 'G5', 'D5', 'B4']), ('C3', ['G4', 'C5', 'E5', 'G5', 'E5', 'C5']), ('D3', ['A4', 'D5', 'F#5', 'A5', 'F#5', 'D5'])]
def mus(a, b, buf, name, fi=.4, fo=.8): m.music(Clip(buf, 'earshot:' + name), max(0, a), b, fade_in=fi, fade_out=fo, lp=6000, db=7.5)
A = [0, TM['whoosh'], TM['picks'], EV['door'], DUR]
mus(0, A[1] + .5, tune(A[1] + 1, G, 2.0, gl=.12), 'pizzicato + piano (garden)', fi=.03)
mus(A[1] - .3, A[2] + .6, tune(A[2] - A[1] + 2, RUN, 1.6, pad=.35, pz=.6, pn=.35, gl=.15), 'running figure (flight)', fi=.3)
mus(A[2] - .4, A[3] + .4, tune(A[3] - A[2] + 2, SOFT, 2.4, pad=.4, pz=.32, pn=.4), 'soft piano (farmer)')
mus(A[3] - .1, DUR, tune(A[4] - A[3] + 2, G, 2.0, pad=.35, pz=.6, pn=.38, gl=.18), 'full tune (reveal to end)', fi=.12, fo=.35)
m.duck(voice, bed_db=-8, shot_db=-3)
m.write(out_fx, music_path=out_music)
