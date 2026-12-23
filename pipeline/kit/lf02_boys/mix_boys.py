"""Long form 02 ('Ata boys) master: voice -15 LUFS, fx 11 LU and music 11 LU under it, -14 LUFS through a transparent limiter.
Speech band AND full band of the beds dip until the voice is clearly on top, also in the storm. Prints loudness, voice/background distance per line and the level of each silence.
usage: python3 mix_boys.py <voice.wav> <snd dir with fx.wav music.wav> <out mix.wav> [fx offset LU] [music offset LU]"""
import sys, os, json, subprocess, numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import resample_poly, butter, sosfiltfilt
vf, d, out = sys.argv[1:4]
FX = float(sys.argv[4]) if len(sys.argv) > 4 else 13
MU = float(sys.argv[5]) if len(sys.argv) > 5 else 12.5
SR = 48000; lufs = lambda x: pyln.Meter(SR).integrated_loudness(x)
fx, a = sf.read(d + '/fx.wav', always_2d=True, dtype='float32'); mu, b = sf.read(d + '/music.wav', always_2d=True, dtype='float32')
assert a == b == SR
v, r = sf.read(vf, always_2d=True, dtype='float32'); v = resample_poly(v.mean(1), SR, r).astype('float32'); v = np.stack([v, v], 1)
n = max(len(fx), len(mu), len(v)); pad = lambda x: np.pad(x, ((0, n - len(x)), (0, 0)))
v, fx, mu = pad(v), pad(fx), pad(mu)
v *= 10 ** ((-15 - lufs(v)) / 20)
for x, o in ((fx, FX), (mu, MU)): x *= 10 ** ((-15 - o - lufs(x)) / 20)
# speech band (600-5000 Hz) of effects + score: dips under speech until the voice is CLEAR dB over it there (at most 16 dB), so the storm keeps its weight
CLEAR = 15; sos = butter(2, [600, 5000], 'bp', fs=SR, output='sos'); bp = lambda x: sosfiltfilt(sos, x, axis=0).astype('float32')
def env(x, s):
    k = int(s * SR); c = np.cumsum(np.concatenate([np.zeros(k // 2), (x.mean(1).astype('f8')) ** 2, np.zeros(k - k // 2)])); return 10 * np.log10((c[k:] - c[:-k])[:len(x)] / k + 1e-10)
bf, bm = bp(fx), bp(mu); ev, eb = env(bp(v), .35), env(bf + bm, .25)
cut = np.clip(ev - CLEAR - eb, -16, 0) * (ev > -42); k = int(.12 * SR); cut = np.convolve(cut[::48], np.hanning(k // 48 * 2 + 1) / np.hanning(k // 48 * 2 + 1).sum(), 'same')
cut = (10 ** (np.interp(np.arange(n), np.arange(len(cut)) * 48, cut) / 20) - 1).astype('float32')[:, None]
fx += bf * cut; mu += bm * cut
# second pass, full band: at least WIDE dB between the voice and everything else while somebody is speaking (at most 16 dB more)
WIDE = 12.5; ev, eb = env(v, .4), env(fx + mu, .3); cut = np.clip(ev - WIDE - eb, -16, 0) * (ev > -40); cut = np.convolve(cut[::48], np.hanning(k // 48 * 2 + 1) / np.hanning(k // 48 * 2 + 1).sum(), 'same')
g_ = (10 ** (np.interp(np.arange(n), np.arange(len(cut)) * 48, cut) / 20)).astype('float32')[:, None]; fx *= g_; mu *= g_
sf.write(d + '/bg.wav', fx + mu, SR, subtype='FLOAT'); sf.write(d + '/v48.wav', v, SR, subtype='FLOAT')
mix = v + fx + mu; g = 10 ** ((-14 - lufs(mix)) / 20); pre = out + '.pre.wav'
for _ in range(5):
    sf.write(pre, mix * g, SR, subtype='FLOAT')
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', pre, '-af', 'aresample=192000,alimiter=limit=0.74:attack=2:release=60:level=false,aresample=48000', '-c:a', 'pcm_s24le', out], check=True)
    e = -14 - lufs(sf.read(out, always_2d=True)[0])
    if abs(e) <= 0.15: break
    g *= 10 ** (e / 20)
os.remove(pre)
m = sf.read(out, always_2d=True)[0]; w = SR // 2
db = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)
print(f'length {n / SR:.2f}s  voice {lufs(v):.1f} fx {lufs(fx):.1f} music {lufs(mu):.1f} master {lufs(m):.2f} LUFS')
s4 = butter(4, [700, 4500], 'bp', fs=SR, output='sos'); V, G = sosfiltfilt(s4, v.mean(1)), sosfiltfilt(s4, (fx + mu).mean(1)); sh = json.load(open(d + '/shots.json'))['shots']; C = {}
for i in range(0, n - w, w):
    if db(V[i:i + w]) > -38: C.setdefault([s['ch'] for s in sh if s['a'] <= i / SR + .01][-1], []).append(db(V[i:i + w]) - db(G[i:i + w]))
print('voice over background in the speech band, dB (median, lowest 10 %):', {c: (round(float(np.median(q)), 1), round(float(np.percentile(q, 10)), 1)) for c, q in C.items()})
F = {}
for i in range(0, n - w, w):
    if db(v[i:i + w]) > -34: F.setdefault([s_['ch'] for s_ in sh if s_['a'] <= i / SR + .01][-1], []).append(db(v[i:i + w]) - db((fx + mu)[i:i + w]))
print('voice over background, full band, dB (median, lowest 10 %):', {c: (round(float(np.median(q)), 1), round(float(np.percentile(q, 10)), 1)) for c, q in F.items()})
