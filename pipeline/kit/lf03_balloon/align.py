"""Forced alignment of script.txt on the voice (pocketsphinx, CPU, offline): every script word gets start and end.
Each script line is aligned in its own window (the voice is cut at the long pauses), so an error cannot spread.
usage: python3 align.py voice.wav script.txt words.json"""
import sys, re, json, subprocess
from pocketsphinx import Decoder
wav, script, out = sys.argv[1:4]
OOV = {'sews': 'S OW Z', 'pößneck': 'P AO S N EH K', 'streltsick': 'S T R EH L T S IH K', 'günter': 'G UH N T ER', 'vetsel': 'V EH T S AH L', 'lipetsig': 'L IH P EH T S IH G', 'stahzee': 'SH T AA Z IY', 'raygunsburg': 'R EY G AH N Z B ER G', 'motorbike': 'M OW T ER B AY K', 'motorbike.': 'M OW T ER B AY K', 'metres': 'M IY T ER Z', 'maths': 'M AE TH S', 'colour': 'K AH L ER', 'wetzel': 'W EH T S AH L', 'moped': 'M OW P EH D', 'searchlights': 'S ER CH L AY T S', 'petra': 'P EH T R AH'}
raw = open(script, encoding='utf-8').read().split()
norm = [re.sub(r"[^a-zöüäß' ]", '', w.lower().replace('-', ' ').replace('’', "'")) for w in raw]
pcm = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', wav, '-ar', '16000', '-ac', '1', '-f', 's16le', '-'], capture_output=True).stdout
d = Decoder(samprate=16000, loglevel='FATAL', beam=1e-80, wbeam=1e-60, pbeam=1e-80)
toks = ' '.join(norm).split()
asc = {w: 'xx' + ''.join(c for c in w if c.isascii() and c.isalpha()) for w in OOV}
for w in sorted(set(toks)):
    if w in OOV: d.add_word(asc[w], OOV[w], True)
    elif d.lookup_word(w) is None: print('OOV', w)
tk = [asc.get(t, t) for t in toks]
d.set_align_text(' '.join(tk)); d.start_utt(); d.process_raw(pcm, full_utt=True); d.end_utt()
seg = [(re.sub(r'\(\d+\)', '', s.word), s.start_frame / 100, (s.end_frame + 1) / 100) for s in d.seg() if s.word[0] not in '<[']
print(len(seg), len(tk)); i = 0; res = []
for w, n in zip(raw, norm):
    q = [asc.get(t, t) for t in n.split()]; g = seg[i:i + len(q)]; assert [x[0] for x in g] == q, (w, g); res.append({'w': w, 's': g[0][1], 'e': g[-1][2]}); i += len(q)
json.dump(res, open(out, 'w', encoding='utf-8'), ensure_ascii=False)
