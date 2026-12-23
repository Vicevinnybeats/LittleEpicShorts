"""Two free local voices (Kokoro) -> voice.wav + words.json. The bad-line call at the start IS the call from the end with 'wait!' lost in noise.
usage: python voice.py <episode dir> <words.json> <models dir>"""
import sys, json, re, numpy as np, soundfile as sf, subprocess, tempfile, os
from scipy.signal import butter, sosfilt, resample_poly
from kokoro_onnx import Kokoro
from pocketsphinx import Decoder
ep, outw, md = sys.argv[1:4]; C = json.load(open(ep + '/lines.json')); k = Kokoro(md + '/kokoro-v1.0.onnx', md + '/voices-v1.0.bin'); SR = 24000; rng = np.random.default_rng(7)
norm = lambda w: re.sub(r"[^a-z']", '', w.lower())
def say(t, v, s):
    w, sr = k.create(t, voice=v, speed=s, lang='en-us'); on = np.where(np.abs(w) > .01)[0]; w = w[max(0, on[0] - 720):on[-1] + 1920]; return w * (.09 / np.sqrt(np.mean(w ** 2)))
def align(w, t):
    d = Decoder(samprate=16000, loglevel='FATAL', beam=1e-80, wbeam=1e-60, pbeam=1e-80); raw = t.split(); toks = [norm(x) for x in raw]
    pcm = (np.clip(resample_poly(np.concatenate([np.zeros(2400), w, np.zeros(2400)]), 2, 3), -1, 1) * 32767).astype('<i2').tobytes()
    d.set_align_text(' '.join(toks)); d.start_utt(); d.process_raw(pcm, full_utt=True); d.end_utt()
    g = [s for s in d.seg() if not s.word.startswith(('<', '['))]; assert len(g) == len(toks), (t, [s.word for s in g])
    return [[r, max(0, s.start_frame / 100 - .1), (s.end_frame + 1) / 100 - .1] for r, s in zip(raw, g)]
bp = lambda w, a, b: sosfilt(butter(4, [a, b], 'band', fs=SR, output='sos'), w)
def phone(w, noise): x = np.tanh(bp(w, 380, 3000) * 5) * .16; return x + bp(rng.normal(0, noise, len(w)), 500, 3500)
A, B = say("Don't wait!", C['man'], .85), say('Open the door!', C['man'], .92); off = len(A) / SR + .12
call = np.concatenate([A, np.zeros(int(.12 * SR)), B]); cw = align(A, "Don't wait!") + [[x[0], x[1] + off, x[2] + off] for x in align(B, 'Open the door!')]
out, words, t = [], [], 0.
for i, (who, txt) in enumerate(C['lines']):
    if who == 'n': w = say(txt, C['narrator'], C['speed']); ws = align(w, txt)
    elif who == 'door': w = say(txt, C['man'], 1.05); ws = align(w, txt); w = sosfilt(butter(2, 1500, 'low', fs=SR, output='sos'), w) * 1.5   # through a door
    elif who == 'call': w = call.copy(); ws = [list(x) for x in cw]
    else:   # bad line: 'wait!' drowned in noise
        w = phone(call, .012); a, b = int(cw[1][1] * SR), int(cw[2][1] * SR) - 400; n = b - a
        env = np.repeat(rng.random(n // 300 + 1) > .45, 300)[:n]; w[a:b] = bp(rng.normal(0, .25, n), 700, 4500) * (.15 + .85 * env)
        ws = [["Don't...", *cw[0][1:]]] + [['open', *cw[2][1:]]] + [list(x) for x in cw[3:]]
    for x in ws: words.append({'w': x[0], 's': round(t + x[1], 3), 'e': round(t + x[2], 3), 'who': who})
    g = .3 if who != 'n' else C['gap']; out += [w, np.zeros(int(g * SR))]; t += len(w) / SR + int(g * SR) / SR
w = np.concatenate(out[:-1]); w *= .89 / np.abs(w).max(); sf.write(ep + '/voice.wav', w, SR); json.dump({'words': words}, open(outw, 'w'), indent=0)
open(ep + '/script.txt', 'w').write('\n'.join(x[1] for x in C['lines']) + '\n')
print(f"{len(w)/SR:.1f}s", len(words), 'words'); print(' '.join(f"{x['w']}@{x['s']:.2f}" for x in words)); print('call', cw)
