"""Mix the voice stem with the real-sound fx stem and put the audio on an EXISTING video without re-encoding the picture.
Targets as pipeline/three/mix.sh: voice -15 LUFS, effects --fx LUFS (default -26: 11 LU under the voice, never less
than 10 LU under), final mix -14 LUFS (linear gain) with a -1.5 dBFS peak limiter. All gains are linear (measured, not dynamic).
Music (optional, --music stem.wav) is added at the level it was written with (realsfx.MUSIC_BASE + its automation).
--keep DIR keeps the final stems: v_n.wav (voice), fx_n.wav (effects), music.wav, mix.wav.
usage: python3 pipeline/audio/mix_real.py <voice.wav> <fx.wav> <video_in.mp4> <video_out.mp4> [--fx -26] [--music m.wav] [--keep dir]"""
import os, subprocess, sys, tempfile
import numpy as np
import soundfile as sf
import pyloudnorm as pyln
from scipy.signal import resample_poly

SR = 48000


def read(p):
    d, sr = sf.read(p, always_2d=True, dtype='float32')
    if sr != SR:
        g = np.gcd(SR, sr); d = resample_poly(d, SR // g, sr // g, axis=0)
    if d.shape[1] == 1: d = np.hstack([d, d])
    return d[:, :2]


def lufs(x):
    return pyln.Meter(SR).integrated_loudness(x)


def main():
    a = sys.argv[1:]
    fx_t = float(a[a.index('--fx') + 1]) if '--fx' in a else -26.0
    keep = a[a.index('--keep') + 1] if '--keep' in a else None
    mus = read(a[a.index('--music') + 1]) if '--music' in a else None
    voice_p, fx_p, vin, vout = a[:4]
    assert fx_t <= -25.0, 'effects must sit at least 10 LU under the voice (-15)'
    v = read(voice_p); f = read(fx_p)
    n = max(len(v), len(f)); v = np.pad(v, ((0, n - len(v)), (0, 0))); f = np.pad(f, ((0, n - len(f)), (0, 0)))
    v *= 10 ** ((-15 - lufs(v)) / 20); f *= 10 ** ((fx_t - lufs(f)) / 20)
    m = v + f
    if mus is not None:
        mus = np.pad(mus, ((0, max(0, n - len(mus))), (0, 0)))[:n]; m = m + mus
    tmp = keep or tempfile.mkdtemp()
    os.makedirs(tmp, exist_ok=True)
    pre = os.path.join(tmp, 'mix_pre.wav'); mixp = os.path.join(tmp, 'mix.wav')
    sf.write(os.path.join(tmp, 'v_n.wav'), v, SR, subtype='PCM_16'); sf.write(os.path.join(tmp, 'fx_n.wav'), f, SR, subtype='PCM_16')
    if mus is not None: sf.write(os.path.join(tmp, 'music.wav'), mus, SR, subtype='PCM_16')
    m *= 10 ** ((-14 - lufs(m)) / 20)  # linear gain to -14 LUFS (keeps the music swells and the hits as mixed)
    sf.write(pre, m, SR, subtype='FLOAT')
    # peaks: a transparent limiter at -1.5 dBFS (only the loudest hits touch it)
    for _ in range(3):  # the limiter shaves the hits: re-aim the gain until the limited mix is at -14 (+-0.2)
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', pre, '-af', 'alimiter=limit=0.84:attack=2:release=60:level=false',
                        '-ar', '48000', '-c:a', 'pcm_s16le', mixp], check=True)
        d = -14 - lufs(read(mixp))
        if abs(d) <= 0.2: break
        m *= 10 ** (d / 20); sf.write(pre, m, SR, subtype='FLOAT')
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', vin, '-i', mixp, '-map', '0:v', '-map', '1:a', '-c:v', 'copy',
                    '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', vout], check=True)
    for name in ['v_n.wav', 'fx_n.wav'] + (['music.wav'] if mus is not None else []) + ['mix.wav']:
        r = subprocess.run(['ffmpeg', '-hide_banner', '-i', os.path.join(tmp, name), '-af', 'ebur128', '-f', 'null', '-'],
                           capture_output=True, text=True).stderr
        I = [l for l in r.splitlines() if l.strip().startswith('I:')]
        print(f'{name:10} {I[-1].strip() if I else "?"}')
    dv = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', vin], capture_output=True, text=True).stdout.strip()
    do = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', vout], capture_output=True, text=True).stdout.strip()
    print(f'duration in {dv} s, out {do} s')


if __name__ == '__main__':
    main()
