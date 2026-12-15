#!/usr/bin/env python3
"""QA remix of a finished ink video from its kept stems (build/three/epN/audio_real/{v_n,fx_n,music}.wav):
optional fx ducking under the voice, -14 LUFS, true peak <= -1.0 dBTP after AAC (the old sample-peak limiter at
-1.5 dBFS let AAC overshoot to -0.3 dBTP). The picture stream is copied unchanged.
usage: python3 pipeline/audio/qa_remix.py N [--duck 6] [--mp4 path]
--duck D: wherever the voice speaks (> -35 dB in 50 ms), keep the effects at least D dB under it (smooth gain,
20 ms attack, 200 ms release). Writes the new stems mix_qa.wav + fx_qa.wav next to the old ones."""
import os, re, subprocess, sys, tempfile, shutil
import numpy as np, soundfile as sf, pyloudnorm as pyln
N = int(sys.argv[1]); a = sys.argv
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
MP4 = a[a.index('--mp4') + 1] if '--mp4' in a else f'build/share/luck-{N:02d}-day{N}-ink.mp4'
A = f'build/three/ep{N}/audio_real'; SR = 48000
rd = lambda p: sf.read(p, always_2d=True, dtype='float32')[0][:, :2]
v, f, m = rd(f'{A}/v_n.wav'), rd(f'{A}/fx_n.wav'), rd(f'{A}/music.wav')
n = max(len(v), len(f), len(m)); pad = lambda x: np.pad(x, ((0, n - len(x)), (0, 0)))
v, f, m = pad(v), pad(f), pad(m)
if '--duck' in a:
    D = float(a[a.index('--duck') + 1]); w = int(0.05 * SR); k = n // w
    rms = lambda x: 20 * np.log10(np.sqrt(np.mean(x[:k * w].reshape(k, w, 2) ** 2, axis=(1, 2))) + 1e-9)
    ev, ef = rms(v), rms(f)
    g = np.where(ev > -35, np.minimum(0, (ev - D) - ef), 0.0)  # dB, per 50 ms block
    sm = np.zeros_like(g); cur = 0.0
    for i in range(k):  # attack 1 block (fast down), release ~4 blocks (slow up)
        cur = g[i] if g[i] < cur else cur + (g[i] - cur) * 0.25; sm[i] = cur
    gl = np.repeat(10 ** (sm / 20), w); gl = np.concatenate([gl, np.full(n - len(gl), gl[-1] if len(gl) else 1)])
    gl = np.convolve(gl, np.ones(480) / 480, mode='same')  # 10 ms smoothing, no clicks
    f = f * gl[:, None]
    print(f'duck: {np.sum(sm < -0.5) * 0.05:.1f} s of effects pulled down, deepest {sm.min():.1f} dB')
    sf.write(f'{A}/fx_qa.wav', f, SR, subtype='PCM_16')
mix = v + f + m
meter = pyln.Meter(SR)
mix *= 10 ** ((-14 - meter.integrated_loudness(mix)) / 20)
tmp = tempfile.mkdtemp(); pre = f'{tmp}/pre.wav'; lim = f'{tmp}/lim.wav'; out = f'{tmp}/out.mp4'
sf.write(pre, mix, SR, subtype='FLOAT')
limit = 0.79
for it in range(6):
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', pre, '-af', f'aresample=192000,alimiter=limit={limit}:attack=2:release=60:level=false,aresample=48000',
                    '-c:a', 'pcm_s16le', lim], check=True)
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', MP4, '-i', lim, '-map', '0:v', '-map', '1:a', '-c:v', 'copy',
                    '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out], check=True)
    r = subprocess.run(f'ffmpeg -hide_banner -i {out} -af ebur128=peak=true -f null -', shell=True, capture_output=True, text=True).stderr
    I = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', r)[-1]); TP = float(re.findall(r'Peak:\s+(-?[\d.]+) dBFS', r)[-1])
    print(f'limit {limit:.3f}: I {I} LUFS, true peak {TP} dBTP')
    if TP <= -1.0 and abs(I + 14) <= 0.3: break
    if TP > -1.0: limit *= 10 ** ((-1.2 - TP) / 20)
    if abs(I + 14) > 0.3: sf.write(pre, sf.read(pre)[0] * 10 ** ((-14 - I) / 20), SR, subtype='FLOAT')
os.makedirs(f'build/three/ep{N}qa', exist_ok=True)
bak = f'build/three/ep{N}qa/before_remix.mp4'
if not os.path.exists(bak): shutil.copy(MP4, bak)
shutil.copy(lim, f'{A}/mix_qa.wav'); shutil.move(out, MP4); print('remixed ->', MP4)
