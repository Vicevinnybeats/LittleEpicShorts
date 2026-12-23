"""words.json (from voice.py) -> times.js (LINE[n] = [[word, start, end], ...], WHO[n]) + optional srt. usage: mktimes.py <words.json> <times.js> [out.srt]"""
import json, sys
W = json.load(open(sys.argv[1]))['words']; n = max(w['l'] for w in W); L = [[] for _ in range(n + 1)]; who = [''] * (n + 1)
for w in W: L[w['l']].append([w['w'], w['s'], w['e']]); who[w['l']] = w['who']
open(sys.argv[2], 'w').write('// made by mktimes.py from the voice track: words with start and end in seconds, per script line (1-based)\nexport const LINE = [\n' + ',\n'.join(json.dumps(l, ensure_ascii=False) for l in L) + '];\nexport const WHO = ' + json.dumps(who) + ';\n')
if len(sys.argv) > 3:
    ts = lambda t: f'{int(t // 3600):02d}:{int(t // 60 % 60):02d}:{int(t % 60):02d},{int(t * 1000 % 1000):03d}'; C = []
    for l in L[1:]:
        cur = []
        for w in l:
            cur.append(w); tx = ' '.join(x[0] for x in cur)
            if w[0].rstrip('"')[-1] in '.?!' and len(tx) > 26 or len(tx) > 62: C.append(cur); cur = []
        if cur: C.append(cur)
    with open(sys.argv[3], 'w') as o:
        for i, c in enumerate(C): e = min(c[-1][2] + .35, C[i + 1][0][1] if i + 1 < len(C) else 1e9); o.write(f"{i + 1}\n{ts(c[0][1])} --> {ts(e)}\n{' '.join(x[0] for x in c)}\n\n")
