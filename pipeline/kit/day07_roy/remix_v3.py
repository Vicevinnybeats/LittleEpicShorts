"""Day 7 (Roy) sound: same voice + effects stems, music bed re-levelled for the Zelva grammar:
- the bed is never silent (dips lifted to <= 8 dB under its median): a low-passed blend of the bed itself (offsets 0 / 4.1 / 8.3 s) runs under it at -9 dB;
- swells: the hook, the quiet years, the chase, the seven strikes; a dip after the boom;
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
env = bump(-1, 0, TM['name'] - 0.2, TM['name'] + 0.3, 2)
env *= bump(TM['years'] - 0.2, TM['years'] + 0.2, EV['nothing'] - .1, EV['nothing'] + 0.2, 3)
env *= bump(TM['away'] - 0.2, TM['away'] + 0.2, EV['boom'] - 0.1, EV['boom'], 3)
env *= bump(TM['seven'] - 0.1, TM['seven'] + 0.3, TM['walk'] - 0.2, TM['walk'] + 0.4, 4)
env *= bump(EV['boom'], EV['boom'] + .2, TM['s6'] - .2, TM['s6'], -2.5)
m = m * env[:, None]
m *= 10 ** ((lufs(v) - 11 - lufs(m)) / 20)
# every word stays >= 7 dB over the effects in the speech band (300-5000 Hz): the effects dip under just the words that need it (max 11 dB)
from scipy.signal import butter, sosfilt
bs = butter(4, [300, 5000], 'bp', fs=SR, output='sos'); vb, fb = (sosfilt(bs, x.mean(1)) for x in (v, fx)); dip = np.zeros(n); r_ = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)
for w in json.load(open(os.path.join(st, '..', 'words.final.json')))['words']:
    a, e = int(w['s'] * SR), int(w['e'] * SR); need = np.clip(7 - (r_(vb[a:e]) - r_(fb[a:e])), 0, 11); a = max(0, a - SR // 50); dip[a:e] = np.maximum(dip[a:e], need)
dip = mov(dip, SR // 16); fx = fx * (10 ** (-dip / 20))[:, None]; sf.write(os.path.join(st, 'fx_v3.wav'), fx, SR, subtype='PCM_16')
mb = sosfilt(bs, m.mean(1)); dm = np.zeros(n)   # the same for the music: small quiet words ("He", "it.") stay >= 5 dB over it (max 8 dB dip, soft edges)
for w in json.load(open(os.path.join(st, '..', 'words.final.json')))['words']:
    a, e = int(w['s'] * SR), int(w['e'] * SR); need = np.clip(5 - (r_(vb[a:e]) - r_(mb[a:e])), 0, 8); a = max(0, a - SR // 12); dm[a:e + SR // 12] = np.maximum(dm[a:e + SR // 12], need)
m = m * (10 ** (-mov(dm, SR // 6) / 20))[:, None]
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
