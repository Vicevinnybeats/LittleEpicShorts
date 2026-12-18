"""Voice QA after align: words Gemini dropped or changed, speaking pace and long silences.
usage: python qa_voice.py <voice.wav> <script.txt> <heard.json> <report.txt>
Report only (never fails the run): read it before rendering. Pace guide: 140-165 wpm right, 175+ rushed, <125 dragging."""
import difflib, json, re, sys
import numpy as np, soundfile as sf

wav, script, heard, out = sys.argv[1:5]
N = {"0": "zero", "1": "one", "2": "two", "3": "three", "4": "four", "5": "five", "6": "six", "7": "seven", "8": "eight", "9": "nine"}
norm = lambda t: [x for x in re.findall(r"[a-z0-9']+", t.lower().replace("-", " ").replace("’", "'"))]
A = norm(open(script, encoding="utf-8").read()); H = json.load(open(heard)); B = norm(" ".join(h["w"] for h in H))
lines = []
sm = difflib.SequenceMatcher(None, A, B, autojunk=False)
lines.append(f"script words {len(A)}, heard {len(B)}, match {sm.ratio():.3f}")
for op, a1, a2, b1, b2 in sm.get_opcodes():
    if op == "equal": continue
    sa, sb = " ".join(A[a1:a2]), " ".join(B[b1:b2])
    if any(c.isdigit() for c in sb) and not any(c.isdigit() for c in sa) and a2 - a1 <= 6: continue  # "fifty" heard as "50"
    if a2 - a1 >= 2 or b2 - b1 >= 2 or op != "replace":
        lines.append(f"  {op.upper()}: script [{sa[:160]}] heard [{sb[:160]}]")
w, sr = sf.read(wav); w = w if w.ndim == 1 else w.mean(1); dur = len(w) / sr
hop = int(sr * 0.05); e = np.array([np.sqrt(np.mean(w[i:i + hop] ** 2)) for i in range(0, len(w) - hop, hop)])
runs, c = [], 0
for q in e < 0.01:
    if q: c += 1
    elif c: runs.append(c * 0.05); c = 0
runs = np.array(runs or [0])
lines.append(f"length {dur:.1f}s, {len(A) / dur * 60:.0f} wpm overall, silence {runs.sum():.1f}s, pauses >1.2s: {(runs > 1.2).sum()}, longest {runs.max():.2f}s")
# pace per 20 s window from the heard words
for t0 in range(0, int(dur) - 19, 20):
    n = sum(1 for h in H if t0 <= h["s"] < t0 + 20)
    if n and (n * 3 > 175 or n * 3 < 110): lines.append(f"  pace {t0}-{t0 + 20}s: {n * 3} wpm {'RUSHED' if n * 3 > 175 else 'SLOW'}")
open(out, "w").write("\n".join(lines) + "\n"); print("\n".join(lines))
