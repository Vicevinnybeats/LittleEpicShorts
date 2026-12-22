"""Chatterbox voice (Resemble AI, MIT, free on CPU): script.txt -> voice.wav, one emotion setting per beat, best of N takes.
usage: python chatterbox_voice.py <episode dir> <out dir>      (qwen.json with "engine": "chatterbox")
beats: [{"lines": "1-2", "exaggeration": 0.7, "cfg_weight": 0.4}, ...]; "takes": seeds per beat; "prompt": optional reference .wav.
Every take is transcribed (faster-whisper) and scored on dropped/changed words, then on pace. Writes beat_XX.wav + takes.json."""
import difflib, json, os, re, sys, time
import numpy as np, soundfile as sf, torch, torchaudio
from faster_whisper import WhisperModel
from chatterbox.tts import ChatterboxTTS

ep, out = sys.argv[1:3]; os.makedirs(out, exist_ok=True)
cfg = json.load(open(f"{ep}/qwen.json")); lines = [l.strip() for l in open(f"{ep}/script.txt") if l.strip()]
torch.set_num_threads(os.cpu_count() or 4)
model = ChatterboxTTS.from_pretrained(device="cpu"); sr = model.sr
asr = WhisperModel("small.en", device="cpu", compute_type="int8")
NUM = {"500": "five hundred", "$500": "five hundred", "8.5": "eight and a half", "8": "eight"}
def norm(t):
    for k, v in sorted(NUM.items(), key=lambda x: -len(x[0])): t = t.replace(k, v)
    return re.findall(r"[a-z']+", t.lower().replace("’", "'"))
def trim(w):
    h = int(sr * .02); e = np.array([np.sqrt(np.mean(w[i:i + h] ** 2)) for i in range(0, len(w) - h, h)])
    on = np.where(e > .012)[0]
    return w if not len(on) else w[max(0, on[0] * h - int(.03 * sr)):min(len(w), (on[-1] + 1) * h + int(.08 * sr))]
used, parts, log = [], [], []
for i, b in enumerate(cfg["beats"], 1):
    a, _, z = b["lines"].partition("-"); a, z = int(a), int(z or a); used += range(a, z + 1)
    text = " ".join(lines[a - 1:z])
    for k, v in cfg.get("say", {}).items(): text = text.replace(k, v)
    best = None
    for t in range(int(cfg.get("takes", 3))):
        torch.manual_seed(int(cfg.get("seed", 7)) + 100 * t + i); t0 = time.time()
        w = model.generate(text, audio_prompt_path=cfg.get("prompt"), exaggeration=b.get("exaggeration", .5),
                           cfg_weight=b.get("cfg_weight", .5), temperature=cfg.get("temperature", .8)).squeeze(0).numpy()
        w = trim(w.astype(np.float32))
        x = torchaudio.functional.resample(torch.from_numpy(w), sr, 16000).numpy()
        heard = " ".join(s.text for s in asr.transcribe(x, language="en")[0])
        A, B = norm(text), norm(heard)
        match = difflib.SequenceMatcher(None, A, B, autojunk=False).ratio(); wps = len(A) / (len(w) / sr)
        score = match - .05 * max(0, abs(wps - 2.7) - .5)
        log.append(dict(beat=i, take=t, match=round(match, 3), wps=round(wps, 2), sec=round(len(w) / sr, 2), heard=heard.strip(), score=round(score, 3)))
        print(log[-1], f"{time.time() - t0:.0f}s", flush=True)
        if best is None or score > best[0]: best = (score, w, t)
    log.append(dict(beat=i, chosen=best[2])); w = best[1]
    w = w * (.09 / max(1e-6, np.sqrt(np.mean(w ** 2)))); w = w / max(1, np.abs(w).max() / .95)
    sf.write(f"{out}/beat_{i:02d}.wav", w, sr); parts.append(w)
if sorted(used) != list(range(1, len(lines) + 1)): sys.exit(f"beats cover {sorted(used)}, script has {len(lines)} lines")
gap = np.zeros(int(sr * float(cfg.get("gap", .25))), np.float32)
full = np.concatenate([x for p in parts for x in (p, gap)][:-1]); full *= .89 / np.abs(full).max()
sf.write(f"{out}/voice.wav", full, sr); json.dump(log, open(f"{out}/takes.json", "w"), indent=1)
print(f"voice.wav {len(full) / sr:.1f}s")
