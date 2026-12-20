"""Day 5 in the animation-engine look (Harrison Okene): effects + music stem.
Times are scene times = Qwen voice times (build/three/ep5a/qwen2), the same clock as pipeline/ae/stories/okene_full.
Music: low tension until the hand grab, then the emotional piano with one swell; about -26 LUFS.
usage: python3 pipeline/three/sfx_real_ep5ae.py <voice.wav> <out fx.wav> <out music.wav> [--warp warp.json]
--warp: [old, new] time pairs when a new voice take replaces the first one (all times below stay in old time)."""
import os, sys
import numpy as np
import soundfile as sf
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'audio'))
from realsfx import Mix, es, ovx, SILENT  # noqa: E402
from music_plan import Q, OPTS, IN, OUT  # noqa: E402

voice, out_fx, out_music = sys.argv[1:4]
info = sf.info(voice); NEWDUR = round(info.frames / info.samplerate + 0.1, 2)
if '--warp' in sys.argv:
    import json
    P = np.array(json.load(open(sys.argv[sys.argv.index('--warp') + 1])))
    W = lambda t: float(np.interp(t, P[:, 0], P[:, 1], right=t - P[-1, 0] + P[-1, 1]))
    Winv = lambda t: float(np.interp(t, P[:, 1], P[:, 0], right=t - P[-1, 1] + P[-1, 0]))
else:
    W = Winv = lambda t: t
DUR = round(Winv(NEWDUR), 2)   # script end in old time


class WarpMix(Mix):   # every time argument is given in old time and placed in new time
    def at(self, clip, t, *a, **k): return super().at(clip, W(t), *a, **k)
    def seq(self, make, times, *a, **k): return super().seq(make, [W(t) for t in times], *a, **k)
    def bed(self, clip, a, b, *r, **k): return super().bed(clip, W(a), W(b), *r, **k)
    def music(self, clip, a, b, *r, **k): return super().music(clip, W(a), W(b), *r, **k)
    def music_level(self, a, b, *r, **k): return super().music_level(W(a), W(b), *r, **k)
    def swell(self, clip, t_end, *r, **k): return super().swell(clip, W(t_end), *r, **k)
    def automate(self, layer, a, b, *r, **k): return super().automate(layer, W(a), W(b), *r, **k)


m = WarpMix(NEWDUR, seed=55)

room = es('room_tone/quiet', seed=5)
engine = es('space_hum/ship', seed=5).lp(350)
sea = ovx('storm sea waves', id='8f5c94d4-9e81-4277-b1b5-5c218bc440f8', fallback=es('waves/rocks', seed=5).lp(2500))
calm = es('waves/rocks', seed=6).lp(2000)
deep = es('underwater/deep', seed=5)
lap = es('waves/pebbles', seed=5).lp(1200)
gulls = ovx('seagulls harbour', fallback=es('forest/morning', seed=5).lp(4000))
creak = ovx('ship creaking', fallback=es('floor/creak', seed=5).tail(2.0))

# ---------- beds, per shot ----------
POCKET = [(0, 2.05), (30.45, 44.35), (49.5, 51.45), (54.75, 57.5), (65.5, 75.5), (78.45, 80.7), (98.45, DUR)]
UNDER = [(2.05, 3.95), (18.4, 24.3), (44.35, 46.9), (57.5, 65.5), (75.5, 78.45), (80.7, 82.05), (94.6, 98.45)]
DECK = [(3.95, 7.35), (8.95, 10.75), (82.05, 85.95), (89.6, 94.6)]
for a, b in POCKET:
    m.bed(room.lp(900), a, b, db=-4, fade=.05, kind='pocket air')
    m.bed(lap, a, b, db=-9, fade=.05, kind='lapping water')
    m.seq(lambda i: es('drip/plink', seed=i % 6 + 1).room(.35, .5), list(np.arange(a + .3, b, 1.1)), db=-14, kind='drip')
for a, b in UNDER:
    m.bed(deep, a, b, db=-3, fade=.05, kind='deep water')
    m.seq(lambda i: es('bubble/rise', seed=i % 6 + 1).lp(2500), list(np.arange(a + .2, b, .8)), db=-16, kind='bubbles')
for a, b in DECK:
    m.bed(engine, a, b, db=-7, fade=.05, kind='engine')
    m.bed(calm, a, b, db=-9, fade=.05, kind='calm sea')
    m.bed(gulls, a, b, db=-15, fade=.05, kind='gulls')
m.bed(room, 7.35, 8.95, db=-6, fade=.05, kind='galley'); m.bed(es('pot/boil', seed=3).lp(2500), 7.35, 8.95, db=-11, kind='pot')
m.bed(engine, 7.35, 8.95, db=-9, fade=.05, kind='engine')
m.bed(sea, 10.75, 15.1, db=-4, fade=.05, kind='storm sea'); m.bed(es('wind/gale', seed=5), 10.75, 15.1, db=-12, kind='gale')
m.bed(es('rain/water', seed=5), 10.75, 15.1, db=-9, kind='rain')
m.at(es('thunder/roll', seed=5), 11.2, db=-6, kind='thunder'); m.at(es('thunder/distant', seed=6), 13.9, db=-5, kind='thunder')
m.bed(room, 15.1, 17.7, db=-5, fade=.05, kind='bathroom'); m.bed(engine, 15.1, 17.7, db=-8, kind='engine')
m.bed(creak, 15.1, 17.7, db=-13, kind='hull creak')
m.bed(sea, 17.7, 18.4, db=-3, fade=.05, kind='capsize sea')
m.bed(calm, 46.9, 49.5, db=-8, fade=.05, kind='empty sea'); m.bed(calm, 51.45, 54.75, db=-9, fade=.05, kind='days pass')
m.bed(es('wind/open', seed=3), 53.2, 54.75, db=-14, kind='night wind')
m.bed(room, 85.95, 89.6, db=-5, fade=.05, kind='chamber'); m.bed(engine, 85.95, 89.6, db=-12, kind='chamber hum')

# ---------- the capsize ----------
groan = lambda k, st: ovx('metal creak groan', pick=k, fallback=es('gate/metal', seed=k + 1).pitch(st)).pitch(st)  # noqa: E731
m.at(groan(0, -5), 16.6, db=-4, kind='groan')
m.swell(es('rise/reverse', seed=51), 17.4, db=-6, kind='suck', layer='hit')
m.at(es('impact/metal', seed=5), 17.42, db=3, kind='crash', layer='hit')
m.at(es('explosion/big', seed=5).lp(800), 17.45, db=-3, kind='crash body', layer='hit')
m.at(es('whoosh/heavy', seed=5), 17.95, db=-6, align='peak', kind='roll')
m.at(es('impact/deep', seed=5), 18.25, db=2, kind='crash', layer='hit')
m.at(es('break/glass', seed=5), 18.3, db=-9, kind='glass', layer='hit')
m.at(groan(1, -8), 20.2, db=-4, kind='groan sinking')
m.at(es('land/heavy', seed=5).lp(500), 23.25, db=2, kind='hits the sea floor', layer='hit')
m.bed(es('water/pour', seed=5).lp(3000), 24.3, 30.45, db=-2, fade=.3, kind='flood')
m.bed(es('stream/river', seed=5).lp(1500), 24.3, 30.45, db=-6, fade=.3, kind='flood')
m.automate('bed', 26.2, 30.45, -5, fade=2.0)

# ---------- the pocket ----------
m.at(es('gasp/breath', seed=1), 35.3, db=-10, kind='first breath in the air pocket')
m.at(es('teeth/chatter', seed=1).lp(3000), 42.6, db=-16, kind='cold')

# ---------- the divers ----------
m.at(es('sparkle/magic', seed=5).lp(5000), 55.6, db=-14, kind='a light in the water')
breath = ovx('diver breathing', id='d06c7134-d659-4543-b0a9-7dec7e00d197', fallback=SILENT)
for a, b in [(57.5, 65.5), (94.6, 98.45)]:
    if breath is not SILENT:
        m.bed(breath, a, b, db=-9, fade=.2, kind='regulator')
    else:
        m.seq(lambda i: es('bubble/rise', seed=i % 6 + 3), list(np.arange(a + 1.2, b, 2.6)), db=-10, kind='exhale')
m.swell(es('rise/reverse', seed=52).lp(3000), 68.3, db=-8, kind='suck', layer='hit')
m.at(es('impact/deep', seed=6), 68.3, db=1, kind='THE GRAB', layer='hit')
m.seq(lambda i: es('bubble/rise', seed=i % 6 + 1), list(np.arange(68.35, 69.2, .09)), db=-9, kind='burst', layer='hit')
m.at(es('gasp/breath', seed=3).pitch(-2), 69.6, db=-12, kind='the diver gasps')

# ---------- up and out ----------
m.at(es('lock/latch', seed=2).lp(3000), 79.9, db=-8, kind='helmet locks')
m.swell(es('rise/air', seed=51).lp(2500), 82.05, db=-8, kind='surfacing')
m.at(es('door/shut', seed=2).lp(2500), 86.0, db=-4, kind='chamber hatch')
m.at(es('gate/metal', seed=7).pitch(-4).trim(0, .6).fade(.003, .2), 86.02, db=-9, kind='hatch')
m.seq(lambda i: es('step/wood', seed=i), [89.7 + .5 * k for k in range(5)], db=-14, kind='footsteps on deck')
m.at(es('splash/small', seed=2), 94.7, db=-8, kind='into the sea')
m.swell(es('rise/air', seed=52), DUR - .05, db=-8, kind='loop rise')

# ---------- music (-26 LUFS, no drums) ----------
q, oid = Q['tension']; m.music(ovx(q, id=oid, **OPTS), 0, 69.0, start=52, db=8.0, **IN)
q, oid = Q['piano']; m.music(ovx(q, id=oid, **OPTS), 66.6, DUR, start=10, db=8.0, **OUT)
m.music_level(68.3, 74.5, 6)  # one swell: a hand grabs his
m.duck(voice, bed_db=-8, shot_db=-3)
m.write(out_fx, music_path=out_music)
