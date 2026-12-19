"""Qwen3-TTS voice (Apache-2.0, runs free on CPU): script.txt -> voice.wav, one emotion per beat.
usage: python qwen_voice.py <episode dir> <out dir>
The episode's qwen.json says which speaker, model and how each beat (a range of script lines) should feel:
  {"model": "Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice", "speaker": "Ryan", "gap": 0.45,
   "say": {"1999": "nineteen ninety-nine"},             # spoken form for the voice only (captions keep script.txt)
   "style": "said before every instruct", "pause_cap": 0.42,   # pause_cap: longest silence kept (workflow)
   "beats": [{"lines": "1-2", "instruct": "..."}, ...]}
Every script line must be in exactly one beat. Each beat is one call, so the same speaker keeps one timbre while the
emotion changes from beat to beat. Beats are joined with `gap` seconds of silence. Writes beat_XX.wav too."""
import json, os, sys, time
import numpy as np, soundfile as sf, torch
from qwen_tts import Qwen3TTSModel

ep, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
cfg = json.load(open(os.path.join(ep, "qwen.json")))
lines = [l.strip() for l in open(os.path.join(ep, "script.txt")) if l.strip()]
used = []
beats = []
for b in cfg["beats"]:
    a, _, z = b["lines"].partition("-")
    a, z = int(a), int(z or a)
    used += list(range(a, z + 1))
    text = " ".join(lines[a - 1:z])
    for k, v in cfg.get("say", {}).items():
        text = text.replace(k, v)
    beats.append((text, cfg.get("style", "") + b["instruct"]))
if sorted(used) != list(range(1, len(lines) + 1)):
    sys.exit(f"beats cover lines {sorted(used)}, script has {len(lines)} lines")

torch.set_num_threads(os.cpu_count() or 4)
dev = "cuda:0" if torch.cuda.is_available() else "cpu"
t0 = time.time()
model = Qwen3TTSModel.from_pretrained(cfg.get("model", "Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice"), device_map=dev,
                                      dtype=torch.bfloat16 if dev != "cpu" else torch.float32)
print(f"model loaded on {dev} in {time.time() - t0:.0f}s", flush=True)
seed = int(cfg.get("seed", 7))
parts, sr = [], None
for i, (text, instruct) in enumerate(beats, 1):
    torch.manual_seed(seed + i)
    t = time.time()
    wavs, sr = model.generate_custom_voice(text=text, language="English", speaker=cfg.get("speaker", "Ryan"),
                                           instruct=instruct, max_new_tokens=int(cfg.get("max_new_tokens", 1500)))
    w = np.asarray(wavs[0], dtype=np.float32)
    sf.write(os.path.join(out, f"beat_{i:02d}.wav"), w, sr)
    print(f"beat {i}/{len(beats)}: {len(w) / sr:.1f}s audio in {time.time() - t:.0f}s | {text[:60]}", flush=True)
    parts.append(w)
gap = np.zeros(int(sr * float(cfg.get("gap", 0.45))), np.float32)
full = np.concatenate([x for p in parts for x in (p, gap)][:-1])
full = full / max(1e-6, np.abs(full).max()) * 0.89
sf.write(os.path.join(out, "voice.wav"), full, sr)
print(f"voice.wav {len(full) / sr:.1f}s, total {time.time() - t0:.0f}s")
