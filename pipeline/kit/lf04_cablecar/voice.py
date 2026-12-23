"""Local Kokoro voices, line by line -> voice.wav + words.json (forced alignment per line, so no error can spread).
usage: voice.py <cfg.json> <out dir>     cfg = {narrator, speed, gap, otto, otto_speed, lines: [[who, text, {gap, speed, say}]]}
who: n = narrator ("you"), o = Otto on the intercom, O = Otto in the same cabin, r = recording on the speaker"""
import sys, json, re, os, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, resample_poly
from kokoro_onnx import Kokoro
from pocketsphinx import Decoder
cfg, out = sys.argv[1:3]; C = json.load(open(cfg)); md = '/home/user/ext/kokoro'; k = Kokoro(md + '/kokoro-v1.0.onnx', md + '/voices-v1.0.bin'); SR = 24000; rng = np.random.default_rng(7); os.makedirs(out + '/cache', exist_ok=True)
OOV = {'metres': 'M IY T ER Z', 'metre': 'M IY T ER', 'grey': 'G R EY', 'snowshoes': 'S N OW SH UW Z', "restaurant": 'R EH S T ER AA N T', 'colour': 'K AH L ER', "otto's": 'AA T OW Z', 'otto': 'AA T OW'}
norm = lambda w: re.sub(r"[^a-z' ]", '', w.lower().replace('-', ' ').replace('’', "'")).strip()
def say(t, v, s):
    key = re.sub(r'\W+', '_', f'{v}_{s}_{t}')[:180]; p = f'{out}/cache/{key}.wav'
    if os.path.exists(p): return sf.read(p)[0]
    w, sr = k.create(t, voice=v, speed=s, lang='en-gb' if v[0] == 'b' else 'en-us'); on = np.where(np.abs(w) > .01)[0]; w = w[max(0, on[0] - 720):on[-1] + 1920]; w = w * (.09 / np.sqrt(np.mean(w ** 2))); sf.write(p, w, SR, subtype='FLOAT'); return w
def align(w, t):
    for pad in (2400, 4800, 7200, 1200):
        try: return align1(w, t, pad)
        except (AssertionError, RuntimeError) as e: err = e
    # last way: spread the words by their length over the sounding part
    print('PROPORTIONAL', t); raw = [x for x in t.split() if norm(x)]; k = np.cumsum([0] + [len(x) + 1.5 for x in raw]); k = k / k[-1] * (len(w) / SR - .08) + .02; return [[x, float(k[i]), float(k[i + 1])] for i, x in enumerate(raw)]
def align1(w, t, pad):
    d = Decoder(samprate=16000, loglevel='FATAL', beam=1e-80, wbeam=1e-60, pbeam=1e-80); raw = [x for x in t.split() if norm(x)]; toks = ' '.join(norm(x) for x in raw).split()
    for x in set(toks):
        if x in OOV and d.lookup_word(x) is None: d.add_word(x, OOV[x], True)
        elif d.lookup_word(x) is None: print('OOV', x)
    pcm = (np.clip(resample_poly(np.concatenate([np.zeros(pad), w, rng.normal(0, .0004, pad)]), 2, 3) * 2.5, -1, 1) * 32767).astype('<i2').tobytes()
    d.set_align_text(' '.join(toks)); d.start_utt(); d.process_raw(pcm, full_utt=True); d.end_utt()
    g = [s for s in d.seg() if not s.word.startswith(('<', '['))]; assert len(g) == len(toks), (t, [s.word for s in g]); r = []; i = 0
    for x in raw: n = len(norm(x).split()); r.append([x, max(0, g[i].start_frame / 100 - pad / SR), (g[i + n - 1].end_frame + 1) / 100 - pad / SR]); i += n
    return r
bp = lambda w, a, b: sosfilt(butter(3, [a, b], 'band', fs=SR, output='sos'), w)
def speaker(w, noise=.0035):   # small intercom loudspeaker: band, a little drive, soft hiss, click on and off
    x = np.tanh(bp(w, 330, 3600) * 6) * .13 + .25 * w; x = x + bp(rng.normal(0, noise, len(w)), 700, 4200); f = np.minimum(1, np.minimum(np.arange(len(x)), np.arange(len(x))[::-1]) / 240); return x * f * (.09 / np.sqrt(np.mean(x ** 2)))
res, words, t, starts = [], [], C.get('lead', 0.0), []
if t: res.append(np.zeros(int(t * SR)))
for i, l in enumerate(C['lines']):
    who, txt = l[:2]; o = l[2] if len(l) > 2 else {}
    v = C['narrator'] if who == 'n' else C.get('rec', 'af_sarah') if who == 'r' else C['otto']; s = o.get('speed', C['speed'] if who in 'nr' else C['otto_speed'])
    w = say(o.get('say', txt), v, s); ws = align(w, txt)
    if who in 'or': w = speaker(w)
    if who == 'O': w = w * 1.02
    pre = o.get('pre', 0); res.append(np.zeros(int(pre * SR))); t += int(pre * SR) / SR
    starts.append(round(t, 3)); words += [{'w': a, 's': round(t + b, 3), 'e': round(t + c, 3), 'who': who, 'l': i + 1} for a, b, c in ws]; g = o.get('gap', C['gap']); res += [w, np.zeros(int(g * SR))]; t += len(w) / SR + int(g * SR) / SR
w = np.concatenate(res[:-1]); w *= .89 / np.abs(w).max(); sf.write(out + '/voice.wav', w, SR); json.dump({'words': words}, open(out + '/words.json', 'w'), indent=0)
print(f'{len(w)/SR:.2f}s', len(words), 'words', len(C['lines']), 'lines')
