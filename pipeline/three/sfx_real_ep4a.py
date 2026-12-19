"""Day 4 (Anna Bagenholm, 80 minutes under the ice) sound: effects + music stem.
Event times are written in the voice times the picture was timed on (src/ep4a.js, the Gemini take); a warp json from
warp_map.py moves them onto the new voice (Qwen take), exactly like the picture. Scene time = voice time + 0.3.
Music: dark low tension until her heart beats again, then the uplifting piece with one swell; about -26 LUFS.
usage: python3 pipeline/three/sfx_real_ep4a.py <voice.wav> <out fx.wav> <out music.wav> [warp.json]"""
import bisect, json, os, sys
import soundfile as sf
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'audio'))
from realsfx import Mix, es, ovx, ring  # noqa: E402
from music_plan import Q, OPTS  # noqa: E402

voice, out_fx, out_music = sys.argv[1:4]
M = json.load(open(sys.argv[4])) if len(sys.argv) > 4 else {'old': [0, 1], 'new': [0, 1]}
A, B = M['old'], M['new']


def T(x):  # old voice time -> new scene time
    if x <= A[0]: y = B[0] + (x - A[0])
    elif x >= A[-1]: y = B[-1] + (x - A[-1])
    else:
        i = bisect.bisect_right(A, x) - 1; y = B[i] + (x - A[i]) * (B[i + 1] - B[i]) / (A[i + 1] - A[i])
    return y + 0.3


info = sf.info(voice); DUR = round(info.frames / info.samplerate + 0.6, 2)
m = Mix(DUR, seed=4)
span = lambda a, b: (T(a), T(b))  # noqa: E731

# ---------- beds ----------
WIND = es('wind/mountain', seed=7)
for a, b in [(5.94, 9.2), (14.04, 24.6), (26.64, 32.34), (37.88, 57.8), (90.48, 92.62)]:
    m.bed(WIND, *span(a, b), db=-8 if a < 37 else -5, kind='wind')                       # the gully (grey = harder wind)
for a, b in [(24.6, 26.64), (32.34, 37.88)]:
    m.bed(es('pot/boil', seed=3).lp(700), *span(a, b), db=-10, kind='under water')        # muffled water under the ice
m.bed(es('helicopter/rotor', seed=1), *span(55.12, 57.8), db=-2, kind='rotor')

# ---------- the hospital: the monitor ----------
flat = ring(freq=980, dur=2.6, fade=0.3)
m.at(flat, T(-0.3), db=-16, align='start', kind='flatline')                                # "Her heart has stopped."
beep = es('countdown/beep', seed=1)
m.seq(lambda i: beep, [T(x) for x in [9.6, 10.6, 11.6, 12.6, 13.6]], db=-14, kind='monitor (alive)')
m.seq(lambda i: beep, [T(67.05 + 0.85 * k) for k in range(3)], db=-10, kind='monitor: the heart is back')
m.at(es('heart/beat', seed=1), T(67.05), db=-6, kind='heartbeat')
m.seq(lambda i: beep, [T(69.3 + 1.1 * k) for k in range(6)], db=-17, kind='ICU monitor')
m.at(flat, T(93.9), db=-18, align='start', kind='flatline (loop to the hook)')

# ---------- the gully ----------
glide = es('ice_skate/glide', seed=2).hp(300)
m.bed(glide, *span(14.04, 21.6), db=-14, kind='skis on snow')
m.seq(lambda i: es('whoosh/airy', seed=i), [T(x) for x in [16.42, 18.2, 20.16]], db=-10, kind='pass-bys')
m.at(es('whoosh/heavy', seed=1), T(21.5), db=-6, kind='she pitches forward')
m.at(es('ice/crack', seed=1), T(21.9), db=-3, kind='through the ice')
m.at(es('splash/plunge', seed=1).pitch(-5), T(21.95), db=-2, kind='splash')
m.seq(lambda i: es('step/puddle', seed=i).pitch(-3), [T(22.98 + 0.43 * k) for k in range(4)], db=-12, kind='kicking water')
m.seq(lambda i: es('straw/bubbles', seed=i).lp(1500), [T(x) for x in [25.0, 33.0, 35.2]], db=-11, kind='bubbles')
m.at(es('gasp/breath', seed=1), T(34.9), db=-12, kind='a breath in the air pocket')
m.at(es('heartbeat/pulse', seed=1).lp(400), T(36.6), db=-12, kind='slowing heart')
m.seq(lambda i: es('step/snow', seed=i), [T(26.7 + 0.3 * k) for k in range(5)], db=-12, kind='friends scramble')
m.seq(lambda i: es('ice/crack', seed=10 + i).pitch(-4), [T(x) for x in [28.6, 29.4, 30.2]], db=-14, kind='the pull, ice creaks')
m.seq(lambda i: es('step/snow', seed=20 + i), [T(44.1 + 0.34 * k) for k in range(4)], db=-10, kind='rescue team arrives')
# the shovel strikes the ice and bounces (strike(): u * 2.2 cycles over 45.58..48.0, the hit at 45 % of a cycle)
hits = [45.58 + (k + 0.45) / 2.2 * (48.0 - 45.58) for k in range(3) if (k + 0.45) / 2.2 < 1]
m.seq(lambda i: es('brake_drum/hit', seed=i).lp(2500), [T(x) for x in hits], db=-8, kind='shovel bounces off the ice')
m.seq(lambda i: es('saw/wood', seed=i).hp(500), [T(48.1 + 0.95 * k) for k in range(2)], db=-9, kind='ice saw')
m.at(es('splash/plunge', seed=3).pitch(-7), T(50.3), db=-8, kind='pulled out of the water')
m.at(es('whoosh/low', seed=1), T(52.6), db=-12, kind='into "No pulse"')

# ---------- after ----------
m.seq(lambda i: es('step/tile', seed=i), [T(84.3 + 0.55 * k) for k in range(6)] + [T(86.2 + 0.55 * k) for k in range(3)], db=-15, kind='hospital corridor')
m.at(es('whoosh/low', seed=2), T(78.6), db=-10, kind='into the cold brain')
m.at(es('secret/reveal', seed=1), T(81.3), db=-16, kind='the cold protected her brain')

# ---------- music (-26 LUFS, no drums) ----------
DB = 9.0
q, oid = Q['thriller']; m.music(ovx(q, id=oid, **OPTS), 0, T(67.3), start=405, db=DB, fade_in=2.5, fade_out=2.5, lp=3500)
q, oid = Q['uplift']; m.music(ovx(q, id=oid, **OPTS), T(66.6), DUR, start=40, db=DB, fade_in=2.5, fade_out=0.5, lp=4500)
m.music_level(T(67.1), T(73.0), 5)  # one swell: her heart beats again
m.duck(voice, bed_db=-8, shot_db=-3)
m.write(out_fx, music_path=out_music)
