"""Kokoro voice (Apache-2.0, free, local CPU, no network after the model download): script.txt -> voice.wav, one call per line.
usage: python kokoro_voice.py <episode dir> <out.wav> --models <dir with kokoro-v1.0.onnx + voices-v1.0.bin>
(models: github.com/thewh1teagle/kokoro-onnx release model-files-v1.0). kokoro.json: {"voice","speed","gap","lines":{"3":{"speed":1.0}}}"""
import argparse, json
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
a = argparse.ArgumentParser(); a.add_argument("ep"); a.add_argument("out"); a.add_argument("--models", required=True); a = a.parse_args()
c = json.load(open(f"{a.ep}/kokoro.json")); L = [l.strip() for l in open(f"{a.ep}/script.txt") if l.strip()]
k = Kokoro(f"{a.models}/kokoro-v1.0.onnx", f"{a.models}/voices-v1.0.bin"); out = []
for i, l in enumerate(L, 1):
    o = c.get("lines", {}).get(str(i), {})
    w, sr = k.create(l, voice=c["voice"], speed=o.get("speed", c.get("speed", 1.0)), lang=c.get("lang", "en-us"))
    on = np.where(np.abs(w) > .01)[0]; w = w[max(0, on[0] - int(.03 * sr)):on[-1] + int(.08 * sr)]
    out += [w * (.09 / np.sqrt(np.mean(w ** 2))), np.zeros(int(o.get("gap", c.get("gap", .22)) * sr), "float32")]
w = np.concatenate(out[:-1]); w *= .89 / np.abs(w).max(); sf.write(a.out, w, sr)
print(f"{len(w)/sr:.1f}s, {len(' '.join(L).split())/(len(w)/sr)*60:.0f} wpm")
