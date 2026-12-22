"""Day 6 (Apollo 13) sound: same voice + effects stems, music bed re-levelled for the Zelva grammar:
- the bed is never silent (dips lifted to <= 8 dB under its median): a low-passed blend of the bed itself (offsets 0 / 4.1 / 8.3 s) runs under it at -9 dB;
- the bed builds from the table to the Moon, drops hard when the radio goes silent, and comes back in full on the parachutes;
- bed at ~11 LU under the voice (-15 -> ~-26), master -14 LUFS through a transparent limiter (as mix_real.py).
usage: python3 remix_v3.py <stems dir: v_n.wav fx_n.wav music.wav> <times.js> <out mix.wav>"""
import sys, os, re, json, subprocess, numpy as np, soundfile as sf, pyloudnorm as pyln
st, tjs, out = sys.argv[1:4]
TM, EV = (json.loads(re.search(k + r' = (\{.*?\});', open(tjs).read()).group(1)) for k in ('TM', 'EV'))
rd = lambda n: sf.read(os.path.join(st, n), always_2d=True)
v, SR = rd('v_n.wav'); fx, _ = rd('fx_n.wav'); mu, _ = rd('music.wav')
n = len(v); mu = np.pad(mu, ((0, max(0, n - len(mu))), (0, 0)))[:n]; fx = np.pad(fx, ((0, max(0, n - len(fx))), (0, 0)))[:n]
lufs = lambda x: pyln.Meter(SR).integrated_loudness(x)
def lp(x, hz=900):
    a = np.exp(-2 * np.pi * hz / SR); y = np.zeros_like(x); acc = np.zeros(x.shape[1])
    for i in range(0, len(x), 4800):   # block-wise one-pole (vectorised inside the block via lfilter-like cumsum is overkill here)
        blk = x[i:i + 4800]; o = np.empty_like(blk)
        for j in range(len(blk)): acc = a * acc + (1 - a) * blk[j]; o[j] = acc
        y[i:i + 4800] = o
    return y
try:
    from scipy.signal import lfilter
    def lp(x, hz=900):
        a = np.exp(-2 * np.pi * hz / SR); return lfilter([1 - a], [1, -a], x, axis=0)
except ImportError: pass
bed = sum(np.roll(mu, int(o * SR), axis=0) for o in (0, 4.1, 8.3)) / 3
bed = lp(bed); bed *= 10 ** ((lufs(mu) - 9 - lufs(bed)) / 20)
m = mu + bed
# floor: where the bed dips more than 8 dB under its median (the snow landing, the first beat), lift it (a drop, never dead air)
def mov(x, w): c = np.cumsum(np.concatenate([[0], x])); i = np.clip(np.arange(len(x)) + w // 2, 0, len(x)); j = np.clip(np.arange(len(x)) - w // 2, 0, len(x)); return (c[i] - c[j]) / np.maximum(1, i - j)
mm = m.mean(1); rms = np.sqrt(mov(mm ** 2, SR // 4)) + 1e-9
med = np.median(rms); g = mov(np.clip(med * 10 ** (-8 / 20) / rms, 1, 4), SR // 2)
m = m * g[:, None]
t = np.arange(n) / SR
def bump(t0, t1, t2, t3, db):   # ramp up t0->t1, hold, ramp down t2->t3
    g = np.interp(t, [0, t0, t1, t2, t3, t[-1] + 1], [0, 0, 1, 1, 0, 0]); return 10 ** (db * g / 20)
D = n / SR
env = bump(-1, 0, TM['ago'] - 0.2, TM['ago'] + 0.3, 3)
env *= bump(EV['bangw'] - 0.05, EV['bangw'], TM['away'] - 0.2, TM['away'] + 0.4, 2)
env *= bump(TM['earth'], TM['build'], EV['silent'] - 0.05, EV['silent'], 3.5)
env *= bump(EV['itw'], EV['worksw'], TM['fall'], TM['fall'] + 0.5, 2)
env *= bump(EV['silent'] - 0.05, EV['silent'], EV['chutew'] - 0.04, EV['chutew'], -11)
env *= bump(EV['chutew'] - 0.04, EV['chutew'], TM['nobody'] - 0.2, TM['nobody'] + 0.5, 6)
env *= bump(TM['tape'], TM['tape'] + 0.4, D + 1, D + 2, 2)
m = m * env[:, None]
m *= 10 ** ((lufs(v) - 11 - lufs(m)) / 20)
mix = v + fx + m
mix *= 10 ** ((-14 - lufs(mix)) / 20)
pre = out + '.pre.wav'; sf.write(pre, mix, SR, subtype='FLOAT'); sf.write(os.path.join(st, 'music_v3.wav'), m, SR, subtype='PCM_16')
for _ in range(4):
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', pre, '-af', 'aresample=192000,alimiter=limit=0.74:attack=2:release=60:level=false,aresample=48000', '-c:a', 'pcm_s16le', out], check=True)
    d = -14 - lufs(sf.read(out, always_2d=True)[0])
    if abs(d) <= 0.2: break
    mix *= 10 ** (d / 20); sf.write(pre, mix, SR, subtype='FLOAT')
os.remove(pre)
w = SR // 2; mm = m.mean(1); r = [20 * np.log10(np.sqrt((mm[i:i + w] ** 2).mean()) + 1e-9) for i in range(0, n - w, w)]
print(f"voice {lufs(v):.1f}  music {lufs(m):.1f} LUFS ({lufs(v) - lufs(m):.1f} dB under the voice)  music min 0.5 s RMS {min(r):.1f} dB (median {np.median(r):.1f})  master {lufs(sf.read(out, always_2d=True)[0]):.1f}")
