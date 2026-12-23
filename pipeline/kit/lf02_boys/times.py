"""words.json (align.py) + script-chapters.md (correct spellings) -> times.js + srt. usage: times.py <voice dir> <episode dir> <out dir>"""
import json, re, sys, os
import numpy as np, soundfile as sf
V, EP, OUT = sys.argv[1:4]; D = os.path.dirname(os.path.realpath(__file__))
W = json.load(open(f'{V}/words.json'))['words']; L = [l.strip() for l in open(f'{EP}/script-chapters.md') if l.strip() and l[0] not in '#@']; S = [l.strip() for l in open(f'{EP}/script.txt') if l.strip()]
assert len(L) == len(S) == 197 and [len(a.split()) for a in L] == [len(a.split()) for a in S]
# a word that runs into a pause ends / starts at the edge of the pause
x, sr = sf.read(f'{EP}/voice.wav'); h = int(sr * .02); q = 20 * np.log10(np.sqrt((x[:len(x) // h * h].reshape(-1, h) ** 2).mean(1)) + 1e-9) < -45; i = 0; n = 0
while i < len(q):
    if not q[i]: i += 1; continue
    j = i
    while j < len(q) and q[j]: j += 1
    a, b = i * .02, j * .02; i = j
    if b - a < .2: continue
    for w in W:
        if w['s'] < a - .08 and a < w['e'] <= b + .12: w['e'] = a; n += 1
        elif a - .08 <= w['s'] < b < w['e'] - .03: w['s'] = b; n += 1
R = []; k = 0
for l in L:
    r = []
    for w in l.split(): r.append([w, round(W[k]['s'], 3), round(W[k]['e'], 3)]); k += 1
    R.append(r)
assert k == len(W)
open(f'{D}/times.js', 'w').write('// made by times.py; line numbers are 1-based script lines\nexport const LINE = [null,\n' + ',\n'.join(json.dumps(r, ensure_ascii=False, separators=(',', ':')) for r in R) + '\n];\n')
f = lambda t: '%02d:%02d:%02d,%03d' % (t // 3600, t // 60 % 60, t % 60, round(t * 1000) % 1000)
cues = []
for r in R:
    cur = []
    for w in r:
        cur.append(w); m = len(' '.join(y[0] for y in cur))
        if (re.search(r'[.?!:]$', w[0]) and m > 14) or (w[0].endswith(',') and m > 26) or m > 44: cues.append(cur); cur = []
    if cur:
        if cues and len(cur) < 3 and cues[-1][-1] in r and len(' '.join(y[0] for y in cues[-1] + cur)) < 60: cues[-1] += cur
        else: cues.append(cur)
with open(f'{OUT}/lf02-boys-v1.srt', 'w') as o:
    for i, c in enumerate(cues):
        e = c[-1][2] + .25; e = min(e, cues[i + 1][0][1]) if i + 1 < len(cues) else e; t = ' '.join(y[0] for y in c)
        if len(t) > 42: p = min((m.start() for m in re.finditer(' ', t)), key=lambda p: abs(p - len(t) / 2)); t = t[:p] + '\n' + t[p + 1:]
        o.write(f'{i + 1}\n{f(c[0][1])} --> {f(e)}\n{t}\n\n')
print('words', k, 'edge fixes', n, 'cues', len(cues), 'end', R[-1][-1][2])
for i, r in enumerate(R): print(i + 1, r[0][1], round(r[-1][2] - r[0][1], 1), ' '.join(y[0] for y in r)[:60])
