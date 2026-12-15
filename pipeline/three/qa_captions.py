#!/usr/bin/env python3
"""Caption sync check: every caption chunk start (3 words or punctuation, as luck_base.js) vs the voice stem
audio_real/v_n.wav (video time = words + 0.3). Flags chunks shown more than LIM s before the voice speaks.
usage: [LIM=0.4] [TH=-30] python3 pipeline/three/qa_captions.py N [N ...]   (run from the repo root)
Confirm each flag on voice.wav before retiming: soft onsets show up at -30 dB and vanish at -36 dB."""
import json,sys,os,re,numpy as np,soundfile as sf
# caption chunk starts (3 words or punctuation) vs voice onset: flags captions shown > LIM s before the voice
LIM=float(os.environ.get('LIM','0.4'))
for n in [int(x) for x in sys.argv[1:]]:
  d=f'build/three/ep{n}/'
  v,sr=sf.read(d+'audio_real/v_n.wav'); off=0.3; src='v_n'
  if v.ndim>1: v=v.mean(1)
  W=json.load(open('build/three/full/words.json' if n==1 else d+'words.json')); W=W.get('words',W) if isinstance(W,dict) else W
  h=int(0.02*sr); k=len(v)//h; e=20*np.log10(np.sqrt(np.mean(v[:k*h].reshape(k,h)**2,1))+1e-9)
  starts=[];cur=[]
  for i,w in enumerate(W):
    if not cur: starts.append(i)
    cur.append(w)
    if len(cur)==3 or re.search(r'[.,!?:]$',w['w']): cur=[]
  fl=[]
  for i in starts[1:]:
    s=W[i]['s']+off; a=int(s/0.02); b=min(k,a+60)
    on=next((j for j in range(a,b) if e[j]>float(os.environ.get('TH','-30'))),None)
    lag=(on-a)*0.02 if on is not None else 9
    if lag>LIM: fl.append((i,W[i]['w'],round(W[i]['s'],2),round(lag,2)))
  print(f'day {n} ({src}) {len(starts)} chunks, caption early >{LIM}s:',fl)
