"""Day 7 (Roy and the lightning) effects + music stems. Every cue keys on times.js (the same clock as the picture). Free tools only: earshot
designs (offline renders) + an electric zap and a sizzle tail synthesised here; music composed here from earshot notes.
Sound story: a storm hums, "Again." = crack; calm birds between strikes; distant thunder comes a little closer before every strike; each strike has
its own hit and its own small comic after-sound; pizzicato music that gets busier with every strike; storm hum again at the end = loop.
usage: python3 sfx_roy.py <voice.wav> <times.js> <out fx.wav> <out music.wav>"""
import json, os, re, sys
import numpy as np
from scipy.signal import butter, sosfilt
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'audio'))
from realsfx import Mix, Clip, es, SR  # noqa: E402
voice, times_js, out_fx, out_music = sys.argv[1:5]
src = open(times_js).read(); js = lambda k: json.loads(re.search(k + r' = (\{.*?\});', src).group(1))
TM, EV = js('TM'), js('EV'); DUR = float(re.search(r'VDUR = ([\d.]+)', src).group(1))
keys = list(TM); END = {k: (TM[keys[i + 1]] if i + 1 < len(keys) else DUR) for i, k in enumerate(keys)}
m = Mix(DUR, seed=77)
def one(name, t, db, kind, layer=None, seed=2, f=lambda c: c, **kw):
    a = dict(db=db, kind=kind); a.update({'layer': layer} if layer else {}); m.at(f(es(name, seed=seed, **kw)), max(0, t), **a)


# ---------- synthesised here ----------
R = np.random.default_rng(7)
bp = lambda x, lo, hi: sosfilt(butter(2, [lo, hi], 'bp', fs=SR, output='sos'), x)
def zap(d=.35, f0=90, seed=1, br=1.0):   # electric snap: gated crackle over a falling buzz
    r = np.random.default_rng(seed); n = int(d * SR); t = np.arange(n) / SR; e = np.exp(-t * 5 / d); g = (r.random(n // 160 + 1) > .42).repeat(160)[:n]
    w = bp(r.standard_normal((2, n)), 1400, 9000) * g * e * br; ph = 2 * np.pi * np.cumsum(f0 * (1 + 3 * np.exp(-t * 18))) / SR; b = np.sign(np.sin(ph)) * .35 * e; x = w / np.abs(w).max() + b; x[:, :60] *= np.linspace(0, 1, 60); return Clip((x / np.abs(x).max() * .5).astype(np.float32), 'synth:zap')
def slide(d, a, b):   # slide whistle
    n = int(d * SR); t = np.arange(n) / n; f = a * (b / a) ** t; ph = 2 * np.pi * np.cumsum(f * (1 + .012 * np.sin(2 * np.pi * 7 * t * d))) / SR; x = (np.sin(ph) + .12 * np.sin(3 * ph)) * np.sin(np.pi * t) ** .5; x = np.stack([x, x]) + bp(R.standard_normal((2, n)), 1500, 5000) * .06; return Clip((x / np.abs(x).max() * .4).astype(np.float32), 'synth:slide whistle')
def hum(d):   # charged air before a strike
    n = int(d * SR); t = np.arange(n) / SR; x = (np.sin(2 * np.pi * 100 * t) + .5 * np.sin(2 * np.pi * 200 * t) + .3 * np.sin(2 * np.pi * 300 * t)) * (.7 + .3 * np.sin(2 * np.pi * 7 * t)); x = np.stack([x, x]) + bp(R.standard_normal((2, n)), 2500, 7000) * 1.5 * (R.random(n // 400 + 1) > .8).repeat(400)[:n]; return Clip((x / np.abs(x).max() * .4).astype(np.float32), 'synth:charged air')
def thunder(t, db, seed=1, pitch=0, d=1.3, lp=None):
    def f(c):
        c = c.pitch(pitch) if pitch else c; c = c.lp(lp) if lp else c; return c.trim(0, d).fade(.002, d * .75)
    one('thunder/crack', t, db, 'thunder', 'hit', seed=seed, f=f)
def roll(t, db, d=1.6, lp=500): m.at(es('thunder/roll', seed=int(t) % 4 + 1).lp(lp).trim(.6, .6 + d).fade(.35, .7), max(0, t), db=db, align='start', kind='far thunder')
birds = es('forest/morning', seed=3)
HIT = {'again': TM['again'], 's1': EV['one'] + .16, 's2': EV['truck'] + .03, 's3': EV['yard'] + .06, 's4': EV['inside'] + .03, 's5': EV['boom'] + .03, 's6': EV['time'] - .03, 's7': EV['fishw'] + .03}

# ---------- beds ----------
wind = es('wind/open', seed=4)
def bed(c, ks, db, kind):
    for k in ks: m.bed(c, TM[k], END[k], db=db, fade=.05, kind=kind)
noise = lambda d: Clip((bp(R.standard_normal((2, int(d * SR))), 900, 6500) * .12).astype(np.float32), 'synth:rain')
for k in ('hook', 'again', 'end'): m.bed(noise(END[k] - TM[k] + 1), TM[k], END[k], db=-10, fade=.03, kind='rain'); m.bed(hum(END[k] - TM[k] + 1), TM[k], END[k], db=-14, fade=.03, kind='charged air')
bed(birds, ['name', 'okay', 'years', 's3', 'shoulder', 's6', 's7', 'seven', 'age', 'hero', 'record', 'nobody'], -9, 'birds')
bed(wind, ['sky', 's1', 'shoe', 'sees', 'out', 'boom5', 'again5', 'walk'], -12, 'wind')
eng = es('tractor/idle', seed=2).pitch(5).lp(900)
bed(eng, ['s2', 'brows'], -10, 'truck'); m.bed(es('tractor/idle', seed=2).pitch(9).lp(1200), TM['away'], END['follow'], db=-7, fade=.05, kind='truck, fast')
for k in ('safe', 's4', 'fire4'): m.bed(noise(END[k] - TM[k] + 1).lp(1800), TM[k], END[k], db=-16, fade=.05, kind='rain outside')
for a, b in ((HIT['s4'] + .25, END['fire4']), (HIT['s5'] + .3, END['again5'])): m.bed(es('fire/small', seed=2), a, b, db=-7, fade=.08, kind='hair on fire')
# ---------- hook ----------
one('whoosh/deep', EV['lightning'] - .1, -8, 'push-in'); m.swell(es('riser/dark', seed=4), HIT['again'], db=-7, kind='it is coming')
m.at(zap(.5, 80, 2), HIT['again'], db=0, kind='ZAP'); thunder(HIT['again'], 1, 1, 0, 1.2); one('boom/heavy', HIT['again'], -2, 'strike', 'hit', seed=5); one('sigh/person', HIT['again'] + .35, -14, 'not again'); one('water/sizzle', HIT['again'] + .1, -12, 'smoke')
# ---------- name, sky ----------
m.at(es('chirp/robin', seed=2), TM['name'] + .15, db=-10, align='start', kind='robin'); one('cloth/rustle', TM['name'] + .25, -14, 'tips his hat'); one('whoosh_big/swell', EV['park'] - .15, -9, 'pull-out', seed=3); one('note/glockenspiel', EV['ranger'] + .1, -13, 'ranger', pitch='G5')
m.at(slide(.6, 1100, 620), TM['sky'] + .1, db=-14, align='start', kind='the cloud slides in'); roll(EV['hates'] - .1, -9, 1.0); one('whoosh/airy', EV['hates'] - .1, -12, 'push-in')
# ---------- strike 1: tower ----------
m.at(zap(.35, 110, 3), HIT['s1'], db=-3, kind='zap 1'); thunder(HIT['s1'], -4, 2, 0, 1.0); one('hit/wood', HIT['s1'] + .02, -3, 'tower', 'hit', seed=2); one('door/creak', EV['y42'] + .35, -15, 'the tower sways', f=lambda c: c.trim(0, 1.0).fade(.05, .3)); one('whoosh_big/deep', EV['y42'] - .15, -8, 'pull-out', seed=4)
one('water/sizzle', TM['shoe'] + .05, -8, 'smoking boot'); one('pop/soft', EV['hole'], -8, 'the hole'); one('whoosh/airy', EV['hole'] - .05, -14, 'push-in')
m.seq(lambda i: es('note/pizzicato', seed=2, pitch=['D4', 'C4', 'A3'][i]), [EV['bad'], EV['bad'] + .18, EV['bad'] + .36], db=-9, kind='oh well'); one('whoosh/airy', EV['happens'] - .1, -13, 'push-in', seed=3); m.seq(lambda i: es('pop/soft', seed=i % 3 + 1).pitch(5), [EV['happens'] + .25, EV['happens'] + .45], db=-13, kind='toe')
# ---------- 27 quiet years ----------
e0, e1 = TM['years'] + .17, EV['nothing'] - .1; fl = [e0 + (e1 - e0) * i / 5.4 for i in range(1, 6)]
m.seq(lambda i: es('paper/page', seed=i % 3 + 1), fl, db=-7, kind='seasons flip'); m.seq(lambda i: es('note/glockenspiel', seed=2, pitch=['C5', 'E5', 'G5', 'A5', 'C6'][i]), fl, db=-12, kind='years go by'); one('whoosh/airy', EV['nothing'] - .08, -11, 'push-in', seed=5); one('crow/caw', EV['nothing'] + .32, -17, 'nothing', f=lambda c: c.trim(0, .5).fade(.01, .1))
# ---------- strike 2: truck ----------
one('car_horn/honk', TM['s2'] + .5, -17, 'toot'); one('whoosh_big/swell', EV['driving'] - .15, -8, 'push to the windscreen', seed=2); m.at(zap(.3, 140, 5), HIT['s2'], db=-2, kind='zap 2'); thunder(HIT['s2'], -5, 3, 3, .9); one('brake_drum/hit', HIT['s2'] + .02, -4, 'on the roof', 'hit')
m.seq(lambda i: es('pop/soft', seed=i + 1).pitch(3 + 3 * i), [EV['browsw'] + .06, EV['browsw'] + .2], db=-4, kind='pop pop: eyebrows'); one('whoosh/airy', EV['browsw'] - .1, -14, 'push-in')
# ---------- strike 3: front yard ----------
m.bed(es('stream/trickle', seed=2).hp(500), TM['s3'], HIT['s3'], db=-13, fade=.05, kind='watering can'); roll(TM['s3'] + .1, -12, 1.2); one('whoosh_big/deep', EV['own'] - .1, -8, 'crane up', seed=5); m.at(zap(.4, 100, 7), HIT['s3'], db=-2, kind='zap 3'); thunder(HIT['s3'], -4, 4, -2, .9); one('jump/spring', HIT['s3'] + .08, -9, 'boing')
m.bed(es('stream/trickle', seed=3).hp(500), TM['shoulder'], END['shoulder'], db=-9, fade=.05, kind='he waters himself'); one('water/sizzle', TM['shoulder'] + .15, -7, 'tssss'); one('water/sizzle', EV['shoulderw'] + .1, -10, 'tssss', seed=3)
# ---------- strike 4: inside ----------
one('door/close', TM['safe'] - .02, -4, 'door shut', 'hit'); one('sigh/person', TM['safe'] + .5, -13, 'phew'); m.seq(lambda i: es('hit/wood', seed=i + 3).pitch(4).lp(2500), [EV['right'] + .28, EV['right'] + .42], db=-15, kind='knock knock')
m.at(zap(.45, 120, 9), HIT['s4'], db=-1, kind='zap 4'); thunder(HIT['s4'], -5, 1, 4, .8, 3000); one('glass/set', HIT['s4'] + .03, -6, 'window', 'hit'); one('fire/whoosh', HIT['s4'] + .2, -5, 'hair catches fire'); one('whoosh/airy', EV['firew'] - .1, -13, 'push-in', seed=2)
# ---------- strike 5: the chase ----------
one('car_door/slam', TM['sees'] + .1, -11, 'truck door'); roll(TM['sees'] + .45, -8, 1.5); one('whoosh/airy', EV['seesw'] - .1, -11, 'push-in', seed=4); one('gasp/breath', EV['seesw'] + .1, -16, 'gasp')
one('tyres/screech', TM['away'], -14, 'off he goes', f=lambda c: c.trim(0, .8).fade(.01, .3)); one('whoosh_big/swell', EV['drives'] - .05, -8, 'pull-out', seed=5); one('car_horn/honk', EV['drives'] + .45, -18, 'toot'); one('shine/sweep', TM['follow'] + .1, -15, 'mirror'); roll(EV['followed'] - .1, -6, 1.3, 700); one('stab/chord', EV['followed'], -15, 'it follows', seed=4, f=lambda c: c.lp(2200))
one('car_door/slam', TM['out'] + .05, -7, 'gets out'); one('sigh/person', TM['out'] + .3, -15, 'phew', seed=2); m.swell(es('riser/dark', seed=5), HIT['s5'], db=-9, kind='above him')
m.at(zap(.6, 70, 11), HIT['s5'], db=1, kind='ZAP 5'); one('explosion/near', HIT['s5'], -4, 'BOOM', 'hit', f=lambda c: c.trim(0, 1.1).fade(.001, .9)); thunder(HIT['s5'], -3, 2, -3, 1.1); m.at(slide(.7, 600, 1500), HIT['s5'] + .3, db=-13, align='start', kind='the hat flies'); one('fire/whoosh', HIT['s5'] + .3, -8, 'hair on fire'); one('note/pizzicato', EV['again5w'] + .28, -7, 'again', pitch='C3'); one('note/pizzicato', EV['again5w'] + .45, -8, 'again', pitch='G2')
# ---------- strike 6: ankle ----------
m.seq(lambda i: es('step/leaves', seed=i % 4 + 1), list(np.arange(TM['s6'] + .15, END['s6'] - .1, .56)), db=-8, kind='steps'); m.seq(lambda i: es('note/pizzicato', seed=2, pitch=['E4', 'F4'][i % 2]), list(np.arange(TM['s6'] + .3, END['s6'] - .2, .3)), db=-17, kind='the cloud tiptoes'); one('whoosh/airy', EV['walkw'] - .15, -12, 'push-in')
m.at(zap(.18, 260, 13, .8).pitch(4), HIT['s6'], db=-3, kind='small mean zap'); one('whip/crack', HIT['s6'], -5, 'ankle', 'hit'); thunder(HIT['s6'], -9, 3, 6, .6); hp = HIT['s6'] + .4; m.seq(lambda i: es('jump/spring', seed=i % 3 + 1).pitch(2 * (i % 2)).trim(0, .28).fade(.002, .1), [hp + .318 * i for i in range(4) if hp + .318 * i < END['ankle'] - .1], db=-12, kind='hop hop'); one('whoosh/airy', EV['anklew'] - .12, -14, 'arc')
# ---------- strike 7: fishing ----------
m.bed(es('waves/rocks', seed=5).hp(250), TM['s7'], END['fishing'], db=-13, fade=.04, kind='lake'); one('water/plop', TM['s7'] + .15, -9, 'float'); one('whoosh/airy', EV['sevenw'] - .1, -12, 'push-in', seed=3)
m.at(zap(.5, 90, 15), HIT['s7'], db=-1, kind='zap 7'); thunder(HIT['s7'], -4, 1, 1, .9); one('splash/big', HIT['s7'] + .05, -5, 'splash'); one('pan/sizzle', HIT['s7'] + .28, -9, 'grilled fish', f=lambda c: c.trim(0, .8).fade(.03, .4))
# ---------- the total ----------
m.seq(lambda i: es('tick/metal', seed=i % 3 + 1).pitch(i), [TM['seven'] + .1 + .085 * i for i in range(7)], db=-13, kind='seven marks'); one('shine/sweep', EV['strikes'] + .15, -11, 'hat band'); L0 = (EV['years35'] + .13 - TM['age']) / 3
m.seq(lambda i: es('whoosh/cloth', seed=i % 3 + 1), [TM['age'] + L0 * i for i in (1, 2, 3)], db=-8, kind='he ages'); one('whoosh_big/swell', EV['every'] - .12, -7, 'pull-out', seed=4); one('timpani/hit', EV['every'] + .1, -7, 'hero', 'hit')
one('party_popper/pop', EV['world'] + .05, -6, 'confetti', 'hit'); one('party_popper/pop', EV['world'] + .2, -8, 'confetti', seed=3); m.at(es('crowd/cheer', seed=2).lp(5000).trim(0, 1.5).fade(.05, .7), EV['world'], db=-14, align='start', kind='cheer'); one('whoosh/airy', EV['recordw'] - .12, -12, 'push-in'); one('note/glockenspiel', EV['recordw'] + .1, -9, 'gold', pitch='C6')
one('whoosh_big/deep', EV['nobodyw'], -9, 'pull-out', seed=3); m.seq(lambda i: es('step/leaves', seed=i % 4 + 1), list(np.arange(EV['nobodyw'] + .55, END['nobody'] - .1, .16)), db=-14, kind='they back off'); m.seq(lambda i: es('note/pizzicato', seed=2, pitch=['G4', 'F4', 'D4', 'C4'][i]), [EV['nobodyw'] + .6 + .2 * i for i in range(4)], db=-11, kind='no thanks')
roll(EV['go'] - .2, -6, 1.7, 600); m.seq(lambda i: es('step/leaves', seed=i % 4 + 1), list(np.arange(EV['go'] + .05, EV['royq'], .17)), db=-13, kind='everyone steps back'); one('whoosh/airy', EV['royq'] - .1, -11, 'push-in', seed=5)
one('whoosh/deep', TM['end'] + .1, -7, 'back to the storm', seed=6); roll(TM['end'], -7, 1.1, 400)

# ---------- music ----------
def place(buf, clip, t, g=1.0):
    i = int(t * SR); x = clip.x[:, :max(0, buf.shape[1] - i)]; buf[:, i:i + x.shape[1]] += x * g
up = lambda r: r[:-1] + str(int(r[-1]) + 1)
def tune(dur, prog, bar, pad=0.3, pz=0.0, pn=0.3, tim=0.0, gl=0.0, st=0.0):
    buf = np.zeros((2, int((dur + 3) * SR)), np.float32)
    for b in range(int(dur / bar) + 1):
        root, arp = prog[b % len(prog)]; t0 = b * bar; k = len(arp)
        place(buf, es('pad/warm', seed=4, dur=bar + 1.2, pitch=root).lp(2200), t0, pad)
        if st: place(buf, es('pad/strings', seed=3, dur=bar + 1, pitch=arp[0]).lp(3500), t0, st)
        if tim: place(buf, es('timpani/hit').lp(500), t0, tim); place(buf, es('timpani/hit').lp(400), t0 + bar / 2, tim * .6)
        if pz: place(buf, es('note/pizzicato', seed=2, pitch=up(root)), t0, pz + .15); place(buf, es('note/pizzicato', seed=3, pitch=up(root)), t0 + bar / 2, pz * .8)
        for i, n in enumerate(arp):
            if pz: place(buf, es('note/pizzicato', seed=2, pitch=n), t0 + (i + .5) * bar / k, pz * .8)
            if pn: place(buf, es('note/felt_piano', seed=2, pitch=n), t0 + i * bar / k, pn)
        if gl: place(buf, es('note/glockenspiel', seed=2, pitch=arp[b % k].replace('4', '5')), t0 + bar * .75, gl)
    return buf
HUM = [('E3', ['E4', 'B4', 'G4', 'B4']), ('C3', ['E4', 'C5', 'G4', 'C5'])]
STROLL = [('C3', ['E4', 'G4', 'C5', 'G4']), ('G2', ['D4', 'G4', 'B4', 'G4']), ('F2', ['C4', 'F4', 'A4', 'F4']), ('G2', ['D4', 'F4', 'B4', 'F4'])]
SNEAK = [('A2', ['A3', 'C4', 'E4', 'C4']), ('E3', ['G#3', 'B3', 'E4', 'B3'])]
CHASE = [('D3', ['D4', 'F4', 'A4', 'F4']), ('A2', ['C#4', 'E4', 'A4', 'E4'])]
HERO = [('C3', ['G4', 'C5', 'E5', 'C5']), ('F2', ['A4', 'C5', 'F5', 'C5']), ('G2', ['G4', 'B4', 'D5', 'B4'])]
def mus(a, b, buf, name, fi=.4, fo=.8):
    a = max(0, a)
    if b - a < 3.3:   # the level rider needs 3 s: render longer, then close it at b
        keep = m.music_x.copy(); m.music_x[:] = 0; m.music(Clip(buf, 'earshot:' + name), min(a, DUR - 3.4), min(DUR, max(b, a + 3.4)), fade_in=.01, fade_out=.01, lp=6000, db=7.5)
        t = np.arange(m.music_x.shape[1]) / SR; m.music_x *= (np.interp(t, [a - 1e-3, a + fi, b - fo, b], [0, 1, 1, 0]) ** .5 if b - fo > a + fi else np.interp(t, [a, (a + b) / 2, b], [0, 1, 0]) ** .5).astype(np.float32); m.music_x += keep; return
    m.music(Clip(buf, 'earshot:' + name), a, b, fade_in=fi, fade_out=fo, lp=6000, db=7.5)
P = [0, TM['name'], TM['s1'], TM['okay'], TM['s2'], TM['s3'], TM['safe'], TM['s4'], TM['sees'], EV['boom'], TM['s6'], TM['s7'], TM['seven'], EV['survived'], TM['walk'], TM['end'], DUR]
mus(0, P[1] + .1, tune(P[1] + 6, HUM, 1.6, pn=.3, tim=.5), 'storm (pulse)', fi=.03, fo=.1)
mus(P[1] - .05, P[2] + .1, tune(P[2] - P[1] + 6, STROLL, 1.7, pz=.5, pn=.2, gl=.08), 'Roy strolls', fi=.05, fo=.2)
mus(P[2] - .1, P[3] + .1, tune(P[3] - P[2] + 6, SNEAK, 1.5, pz=.5, tim=.4), 'strike 1', fi=.1, fo=.2)
mus(P[3] - .1, P[4] + .1, tune(P[4] - P[3] + 6, STROLL, 1.45, pz=.55, pn=.25, gl=.14), 'quiet years', fi=.1, fo=.2)
mus(P[4] - .1, P[5] + .1, tune(P[5] - P[4] + 6, STROLL[::-1], 1.35, pz=.55, pn=.25, tim=.35), 'on the road', fi=.1, fo=.2)
mus(P[5] - .1, P[6] + .1, tune(P[6] - P[5] + 6, STROLL, 1.35, pz=.6, pn=.28, gl=.12), 'front yard', fi=.1, fo=.2)
mus(P[6] - .1, P[8] + .1, tune(P[8] - P[6] + 6, SNEAK, 1.25, pz=.55, pn=.2, tim=.35), 'safe inside?', fi=.1, fo=.2)
mus(P[8] - .1, P[9] + .02, tune(P[9] - P[8] + 6, CHASE, 1.0, pad=.35, pz=.6, pn=.28, tim=.5), 'the chase', fi=.1, fo=.05)
mus(P[9] + .9, P[10] + .1, tune(P[10] - P[9] + 6, SNEAK, 1.8, pn=.3), 'again', fi=.3, fo=.2)
mus(P[10] - .1, P[11] + .1, tune(P[11] - P[10] + 6, STROLL, 1.2, pz=.6, pn=.28, gl=.1), 'just a walk', fi=.1, fo=.2)
mus(P[11] - .1, P[12] + .1, tune(P[12] - P[11] + 6, STROLL[2:] + STROLL[:2], 1.1, pz=.6, pn=.28, gl=.14, tim=.3), 'just fishing', fi=.1, fo=.2)
mus(P[12] - .05, P[14] + .2, tune(P[14] - P[12] + 6, HERO, 1.3, pad=.42, pz=.6, pn=.4, tim=.55, st=.35, gl=.14), 'seven strikes (hero)', fi=.05, fo=.3)
mus(P[14] - .05, P[15] + .1, tune(P[15] - P[14] + 6, STROLL, 1.5, pz=.5, pn=.24), 'a walk with Roy?', fi=.1, fo=.2)
mus(P[15] - .05, DUR, tune(P[16] - P[15] + 6, HUM, 1.6, pn=.3, tim=.5), 'storm again', fi=.05, fo=.05)
m.duck(voice, bed_db=-8, shot_db=-4)
m.write(out_fx, music_path=out_music)
