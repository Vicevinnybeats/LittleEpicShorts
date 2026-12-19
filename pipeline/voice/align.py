"""Word timings for captions: faster-whisper word timestamps on the voice, mapped onto the script's own words.

usage: python pipeline/voice/align.py <voice.wav> <script.txt> <words.json> [--model small.en]
writes [{"w": word as written in the script, "s": start_s, "e": end_s}, ...] - one entry per script word, in order.
Words whisper missed get times interpolated between their neighbours; every word stays >= 0.15 s on screen.
"""
import argparse
import difflib
import json
import re


def norm(w):
    return re.sub(r"[^a-z0-9]", "", w.lower().replace("’", "'"))


def main():
    def load16k(path):
        # read the wav ourselves (soundfile + scipy): newer PyAV dropped an argument faster-whisper still passes
        import numpy as np, soundfile as sf
        from scipy.signal import resample_poly
        x, sr = sf.read(path, dtype="float32", always_2d=True); x = x.mean(axis=1)
        if sr != 16000:
            from math import gcd; g = gcd(sr, 16000); x = resample_poly(x, 16000 // g, sr // g).astype("float32")
        return x
    ap = argparse.ArgumentParser()
    ap.add_argument("wav"); ap.add_argument("script"); ap.add_argument("out")
    ap.add_argument("--model", default="small.en")
    a = ap.parse_args()
    from faster_whisper import WhisperModel
    m = WhisperModel(a.model, device="cpu", compute_type="int8")
    script = open(a.script, encoding="utf-8").read().split()
    segs, _ = m.transcribe(load16k(a.wav), word_timestamps=True, beam_size=5, language="en",
                           initial_prompt=" ".join(script)[:800])  # bias spelling towards the script
    heard = [(w.word.strip(), w.start, w.end) for s in segs for w in s.words]
    out = align(script, heard)
    json.dump([{"w": h[0], "s": round(h[1], 3), "e": round(h[2], 3)} for h in heard], open(a.out[:-5] + ".heard.json", "w"))
    json.dump(out, open(a.out, "w"), indent=0)
    print(json.dumps({"script_words": len(script), "heard_words": len(heard)}))


def align(script, heard):
    # align script words to heard words (sequence match on normalised text)
    A, B = [norm(w) for w in script], [norm(h[0]) for h in heard]
    times = [None] * len(script)
    for blk in difflib.SequenceMatcher(None, A, B, autojunk=False).get_opcodes():
        tag, i1, i2, j1, j2 = blk
        if tag == "equal":
            for k in range(i2 - i1):
                times[i1 + k] = (heard[j1 + k][1], heard[j1 + k][2])
        elif tag == "replace" and j2 > j1:  # e.g. "forty-one" heard as "41": spread the heard span over the words
            s, e = heard[j1][1], heard[j2 - 1][2]
            n = i2 - i1
            for k in range(n):
                times[i1 + k] = (s + (e - s) * k / n, s + (e - s) * (k + 1) / n)

    # fill gaps by interpolation
    known = [i for i, t in enumerate(times) if t]
    if not known:
        raise SystemExit("aligner heard nothing")
    for i, t in enumerate(times):
        if t:
            continue
        prev = max([k for k in known if k < i], default=None)
        nxt = min([k for k in known if k > i], default=None)
        s = times[prev][1] if prev is not None else 0.0
        e = times[nxt][0] if nxt is not None else s + 0.3 * (i - (prev or 0))
        gap = (nxt - prev) if (prev is not None and nxt is not None) else 1
        off = i - (prev if prev is not None else i - 1)
        times[i] = (s + (e - s) * (off - 1) / gap, s + (e - s) * off / gap)

    out, last = [], -1.0
    for w, (s, e) in zip(script, times):
        s = max(s, last + 0.15)
        e = max(e, s + 0.15)
        out.append({"w": w, "s": round(s, 3), "e": round(e, 3)})
        last = s
    return out


if __name__ == "__main__":
    main()
