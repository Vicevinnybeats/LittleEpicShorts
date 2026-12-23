"""Forced alignment of the script to the voice (pocketsphinx, CPU): every script word gets a start and an end.
usage: python3 align_ps.py voice.wav script.txt words.json"""
import sys, re, json, subprocess
from pocketsphinx import Decoder
wav, script, out = sys.argv[1:4]
raw = open(script).read().split()
norm = [re.sub(r"[^a-z' ]", "", w.lower().replace('-', ' ')) for w in raw]
pcm = subprocess.run(['ffmpeg','-loglevel','error','-i',wav,'-ar','16000','-ac','1','-f','s16le','-'],capture_output=True).stdout
d = Decoder(samprate=16000, loglevel='FATAL', beam=1e-80, wbeam=1e-60, pbeam=1e-80)
toks = ' '.join(norm).split()
PR = {'kolo': 'K OW L OW', "nuku'alofa": 'N UW K UW AH L OW F AH', 'seabirds': 'S IY B ER D Z', 'seeohneh': 'S IY OW N EH', 'tevita': 'T EH V IY T AH', 'tongan': 'T AA NG G AH N', 'tongans': 'T AA NG G AH N Z', 'kolomaile': 'K OW L OW M AY L EH'}
for w, p in PR.items():
    if d.lookup_word(w) is None: d.add_word(w, p, True)
for w in sorted(set(toks)):
    if d.lookup_word(w) is None: print('OOV', w)
d.set_align_text(' '.join(toks)); d.start_utt(); d.process_raw(pcm, full_utt=True); d.end_utt()
seg = [(re.sub(r'\(\d+\)', '', s.word), s.start_frame/100, (s.end_frame+1)/100) for s in d.seg() if not s.word.startswith('<') and not s.word.startswith('[')]
print(len(seg), len(toks)); i = 0; res = []
for w, n in zip(raw, norm):
    k = len(n.split()); g = seg[i:i+k]; assert [x[0] for x in g] == n.split(), (w, g); res.append({'w': w, 's': g[0][1], 'e': g[-1][2]}); i += k
json.dump({'words': res}, open(out, 'w'), indent=0)
print(' '.join(f"{x['w']}@{x['s']:.2f}-{x['e']:.2f}" for x in res))
