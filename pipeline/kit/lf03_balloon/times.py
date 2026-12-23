"""words.json + script.txt -> times.js (per script line: start, end, words) + srt + chapter times. usage: times.py <voice dir> <episode dir> <out dir>"""
import json, re, sys, difflib, os
V, EP, OUT = sys.argv[1:4]; D = os.path.dirname(os.path.realpath(__file__))
W = json.load(open(f'{V}/words.json')); L = [l.strip() for l in open(f'{EP}/script.txt') if l.strip()]
R_ = [l.strip() for l in open(f'{EP}/script-chapters.md') if l.strip() and l[0] not in '#@']   # the right spellings, same words
assert [len(x.split()) for x in L] == [len(x.split()) for x in R_]
nz = lambda s: re.sub(r"[^a-z0-9']", '', s.lower().replace('’', "'"))
tok = [(i, w) for i, l in enumerate(L) for w in l.split() if nz(w)]
a = [nz(w) for _, w in tok]; b = [nz(x['w']) for x in W]; T = [None] * len(tok)
for o, i0, i1, j0, j1 in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
    if o == 'equal':
        for k in range(i1 - i0): T[i0 + k] = (W[j0 + k]['s'], W[j0 + k]['e'])
    elif i1 > i0:
        s = W[j0]['s'] if j1 > j0 else W[max(0, j0 - 1)]['e']; e = W[j1 - 1]['e'] if j1 > j0 else (W[j0]['s'] if j0 < len(W) else s + .3)
        for k in range(i1 - i0): T[i0 + k] = (s + (e - s) * k / (i1 - i0), s + (e - s) * (k + 1) / (i1 - i0))
bad = sum(x != y for x, y in zip(a, b)) if len(a) == len(b) else -1
R = [[] for _ in L]
for (i, w), t in zip(tok, T): R[i].append([R_[i].split()[len(R[i])], round(t[0], 3), round(t[1], 3)])
CH = json.load(open(f'{EP}/chapters.json')) if os.path.exists(f'{EP}/chapters.json') else None
open(f'{D}/times.js', 'w').write('// made by times.py from words.json; line numbers are 1-based script lines\nexport const LINE = [null,\n' + ',\n'.join(json.dumps(r, ensure_ascii=False, separators=(',', ':')) for r in R) + '\n];\n')
f = lambda t: '%02d:%02d:%02d,%03d' % (t // 3600, t // 60 % 60, t % 60, round(t * 1000) % 1000)
cues = []
for r in R:
    cur = []
    for w in r:
        cur.append(w); n = len(' '.join(x[0] for x in cur))
        if (re.search(r'[.?!:]$|\.\.\.$', w[0]) and n > 14) or (w[0].endswith(',') and n > 26) or n > 44: cues.append(cur); cur = []
    if cur:
        if cues and len(cur) < 3 and cues[-1][-1] in r and len(' '.join(x[0] for x in cues[-1] + cur)) < 60: cues[-1] += cur
        else: cues.append(cur)
with open(f'{OUT}/lf03-balloon-v1.srt', 'w') as o:
    for i, c in enumerate(cues):
        e = c[-1][2] + .25; e = min(e, cues[i + 1][0][1]) if i + 1 < len(cues) else e
        t = ' '.join(x[0] for x in c)
        if len(t) > 42: k = min((m.start() for m in re.finditer(' ', t)), key=lambda p: abs(p - len(t) / 2)); t = t[:k] + '\n' + t[k + 1:]
        o.write(f'{i + 1}\n{f(c[0][1])} --> {f(e)}\n{t}\n\n')
print('tokens', len(a), 'heard', len(b), 'mismatch', bad, 'cues', len(cues), 'end', R[-1][-1][2])
for c in CH: n = c['line']; print(n, c['title'], R[n - 1][0][1], 'prev end', R[n - 2][-1][2] if n > 1 else '')
