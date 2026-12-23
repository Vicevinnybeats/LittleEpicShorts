"""One free local voice (Kokoro) -> voice.wav + words.json (start/end of every word, sentence number).
usage: python voice.py <episode dir> <words.json> <models dir>"""
import sys, json, re, numpy as np, soundfile as sf
from scipy.signal import resample_poly
from kokoro_onnx import Kokoro
from pocketsphinx import Decoder
ep, outw, md = sys.argv[1:4]; C = json.load(open(ep + '/lines.json')); k = Kokoro(md + '/kokoro-v1.0.onnx', md + '/voices-v1.0.bin'); SR = 24000
norm = lambda w: re.sub(r"[^a-z']", '', w.lower())
GAP = {4: .55, 5: .3, 7: .3, 8: .15, 10: .15, 11: .35, 12: .35}   # extra silence after a line (s): 4 = time to pick one; nobody says a word; yours are not; shame; rain
def say(t):
    w, sr = k.create(t, voice=C['narrator'], speed=C['speed'], lang='en-us'); on = np.where(np.abs(w) > .01)[0]; w = w[max(0, on[0] - 720):on[-1] + 1920]; return w * (.09 / np.sqrt(np.mean(w ** 2)))
def align(w, t):
    raw = t.split(); toks = [norm(x) for x in raw]; rng = np.random.default_rng(1)
    for tail, dith in ((2400, 0), (7200, 0), (7200, .001), (12000, .002), (4800, .004), (9600, .0005), (3600, .002)):   # the aligner sometimes drops the last short word: another tail or a little dither helps
        d = Decoder(samprate=16000, loglevel='FATAL', beam=1e-80, wbeam=1e-60, pbeam=1e-80)
        x = np.concatenate([np.zeros(2400), w, np.zeros(tail)]); x = x + rng.normal(0, 1, len(x)) * dith
        pcm = (np.clip(resample_poly(x, 2, 3), -1, 1) * 32767).astype('<i2').tobytes()
        d.set_align_text(' '.join(toks)); d.start_utt(); d.process_raw(pcm, full_utt=True); d.end_utt()
        g = [s for s in d.seg() if not s.word.startswith(('<', '['))]
        if len(g) == len(toks): return [[r, max(0, s.start_frame / 100 - .1), (s.end_frame + 1) / 100 - .1] for r, s in zip(raw, g)]
    raise SystemExit(f'cannot align: {t} {[s.word for s in g]}')
out, words, t = [], [], 0.
for i, (who, txt) in enumerate(C['lines']):
    w = say(txt)
    for x in align(w, txt): words.append({'w': x[0], 's': round(t + x[1], 3), 'e': round(t + x[2], 3), 'who': who, 'l': i})
    g = C['gap'] + GAP.get(i, 0) if i < len(C['lines']) - 1 else .12; z = int(g * SR); out += [w, np.zeros(z)]; t += (len(w) + z) / SR
w = np.concatenate(out); w *= .89 / np.abs(w).max(); sf.write(ep + '/voice.wav', w, SR); json.dump({'words': words}, open(outw, 'w'), indent=0)
open(ep + '/script.txt', 'w').write('\n'.join(x[1] for x in C['lines']) + '\n')
print(f"{len(w)/SR:.1f}s", len(words), 'words'); print(' '.join(f"{i}:{x['w']}@{x['s']:.2f}" for i, x in enumerate(words)))
