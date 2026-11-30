"""Original music bed + transition SFX + voice, ducked and loudness-normalised. No samples, no licences needed.

usage: python pipeline/audio/mix.py --episode episodes/01-ronald-wayne --build build
reads  build/voice/voice.wav, build/words.json
writes build/audio/mix.wav (48 kHz stereo, about -15 LUFS, true peak -1 dBTP, like the reference videos)
Music follows the shots' light: warm/day/epic/sunset -> major chords, cool/dusk -> minor chords (as in the reference,
where colour temperature carries the mood). A whoosh on every whip/crash transition, an impact on flashes.
"""
import argparse
import json
import pathlib
import subprocess
import sys

import numpy as np
import soundfile as sf
from scipy import signal

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1] / "edit"))
from render import line_words, shot_times  # noqa: E402

SR = 48000
MAJOR = [[0, 4, 7, 11], [-3, 0, 4, 7], [5, 9, 12, 16], [7, 11, 14, 17]]      # I maj7, vi, IV, V
MINOR = [[0, 3, 7, 10], [-4, 0, 3, 7], [-7, -3, 0, 3], [-5, -1, 2, 7]]       # i, VI, iv, v
COOL = {"cool", "dusk", "neutral"}


def midi(n):
    return 440.0 * 2 ** ((n - 69) / 12)


def pad(freqs, dur, rng):
    t = np.arange(int(dur * SR)) / SR
    x = np.zeros_like(t)
    for f in freqs:
        for det in (-0.12, 0.0, 0.11):
            ff = f * 2 ** (det / 12)
            ph = rng.uniform(0, 2 * np.pi)
            x += np.sin(2 * np.pi * ff * t + ph) + 0.3 * np.sin(4 * np.pi * ff * t + ph)
    env = np.minimum(1, t / 1.2) * np.minimum(1, (dur - t) / 1.0).clip(0)
    return x * env / (len(freqs) * 3)


def bed(total, moods, key=57, bar=4.0, seed=3):
    rng = np.random.default_rng(seed)
    out = np.zeros((2, int((total + 3) * SR)))
    t, i = 0.0, 0
    while t < total + 1:
        prog = MINOR if moods(t + bar / 2) else MAJOR
        ch = prog[i % 4]
        notes = [midi(key + n) for n in ch] + [midi(key - 12 + ch[0])]
        p = pad(notes, bar + 1.2, rng)
        bass = 0.5 * np.sin(2 * np.pi * midi(key - 24 + ch[0]) * np.arange(len(p)) / SR) * np.minimum(1, np.arange(len(p)) / SR / 0.3)
        a = int(t * SR)
        seg = p + bass * np.exp(-np.arange(len(p)) / SR / 3.0)
        n = min(len(seg), out.shape[1] - a)
        out[0, a:a + n] += seg[:n] * 0.95
        out[1, a:a + n] += np.roll(seg, 120)[:n]
        # soft pulse on each beat (keeps the pace up, like the reference's driving bed)
        for beat in range(4):
            bt = a + int(beat * bar / 4 * SR)
            k = np.arange(int(0.25 * SR)) / SR
            thump = 0.35 * np.sin(2 * np.pi * 55 * k) * np.exp(-k * 18)
            m = min(len(thump), out.shape[1] - bt)
            if m > 0:
                out[:, bt:bt + m] += thump[:m]
        t += bar
        i += 1
    b, a_ = signal.butter(2, 2500 / (SR / 2))
    return signal.lfilter(b, a_, out, axis=1)


def whoosh(dur=0.55, seed=0):
    rng = np.random.default_rng(seed)
    n = int(dur * SR)
    x = rng.normal(0, 1, n)
    k = np.linspace(0, 1, n)
    out = np.zeros(n)
    for lo in np.linspace(300, 3500, 12):  # rising band-pass sweep
        b, a = signal.butter(2, [lo / (SR / 2), min(0.99, lo * 1.6 / (SR / 2))], "band")
        seg = signal.lfilter(b, a, x)
        w = np.exp(-((k - lo / 4000) ** 2) / 0.02)
        out += seg * w
    return out * np.sin(np.pi * k) ** 2 / (np.abs(out).max() + 1e-9)


def impact(dur=1.2):
    k = np.arange(int(dur * SR)) / SR
    f = 80 * np.exp(-k * 3) + 35
    boom = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-k * 3.5)
    hit = np.random.default_rng(1).normal(0, 1, len(k)) * np.exp(-k * 25) * 0.4
    return boom + hit


def place(buf, x, t, gain, pan=0.0):
    a = int(t * SR)
    n = min(len(x), buf.shape[1] - a)
    if n <= 0 or a < 0:
        return
    buf[0, a:a + n] += x[:n] * gain * (1 - max(0, pan))
    buf[1, a:a + n] += x[:n] * gain * (1 + min(0, pan))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--episode", required=True)
    ap.add_argument("--build", default="build")
    a = ap.parse_args()
    b = pathlib.Path(a.build)
    ep = json.loads(pathlib.Path(a.episode, "shots.json").read_text())
    words = json.loads((b / "words.json").read_text())
    v, vsr = sf.read(b / "voice" / "voice.wav", dtype="float64", always_2d=True)
    v = v.mean(1)
    if vsr != SR:
        v = signal.resample_poly(v, SR, vsr)
    lead, tailpad = 0.0, 1.2
    total = len(v) / SR + tailpad
    times = shot_times(ep, line_words(pathlib.Path(a.episode, "script.txt")), words, total)

    def moods(t):
        for s, (t0, t1) in zip(ep["shots"], times):
            if t0 <= t < t1:
                return s.get("light") in COOL
        return False

    music = bed(total, moods)[:, : int(total * SR)]
    # duck under speech
    env = np.full(music.shape[1], 1.0)
    for w in words:
        s0, s1 = int(max(0, w["s"] - 0.05) * SR), int((w["e"] + 0.12) * SR)
        env[s0:s1] = 0.45
    env = signal.lfilter([0.002], [1, -0.998], env)
    music *= env
    sfx = np.zeros_like(music)
    for s, (t0, _) in zip(ep["shots"], times):
        kind = s.get("in", "cut")
        if kind in ("whip", "crash"):
            place(sfx, whoosh(seed=int(t0 * 10)), t0 - 0.3, 0.5, pan=0.3 if kind == "whip" else 0)
        if kind in ("flash", "crash"):
            place(sfx, impact(), t0, 0.6)
    voice = np.zeros_like(music)
    place(voice, v, lead, 1.0)
    # levels: voice on top, music ~14 dB under, sfx in between
    rms = lambda x: np.sqrt(np.mean(x ** 2) + 1e-12)
    vm = rms(voice[0][np.abs(voice[0]) > 1e-4]) if np.any(np.abs(voice[0]) > 1e-4) else 0.1
    music *= (vm * 10 ** (-14 / 20)) / (rms(music) + 1e-9)
    sfx *= (vm * 10 ** (-6 / 20)) / (np.abs(sfx).max() + 1e-9) * 3
    mix = voice + music + sfx
    out = b / "audio"
    out.mkdir(parents=True, exist_ok=True)
    raw = out / "mix_raw.wav"
    sf.write(raw, (mix / (np.abs(mix).max() + 1e-9) * 0.9).T, SR, subtype="PCM_24")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(raw), "-af", "loudnorm=I=-15:TP=-1:LRA=7", "-ar", str(SR),
                    str(out / "mix.wav")], check=True)
    print("wrote", out / "mix.wav", f"{total:.1f}s")


if __name__ == "__main__":
    main()
