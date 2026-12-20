"""Time map between two voice takes of the same script: [old, new] pairs from the word timings.
usage: python3 pipeline/ae/make_warp.py old_words.json new_words.json old_len new_len out_warp.json
Both word lists must be the same script (same word count). Pairs: every word start and end, plus 0 and the ends,
kept strictly increasing so the map can be inverted."""
import json, sys
o, n = json.load(open(sys.argv[1])), json.load(open(sys.argv[2]))
ol, nl = float(sys.argv[3]), float(sys.argv[4])
if len(o) != len(n):
    sys.exit(f"word counts differ: {len(o)} vs {len(n)}")
P = [(0.0, 0.0)]
for a, b in zip(o, n):
    if a['w'].lower().strip('.,!?') != b['w'].lower().strip('.,!?'):
        sys.exit(f"word mismatch {a['w']} / {b['w']}")
    P += [(a['s'], b['s']), (a['e'], b['e'])]
P.append((ol, nl))
Q = []
for p in P:
    if not Q or (p[0] > Q[-1][0] + 1e-3 and p[1] > Q[-1][1] + 1e-3):
        Q.append(p)
json.dump([[round(a, 3), round(b, 3)] for a, b in Q], open(sys.argv[5], 'w'))
r = [(b2 - b1) / (a2 - a1) for (a1, b1), (a2, b2) in zip(Q, Q[1:])]
print(f"{len(Q)} pairs, new/old length {nl / ol:.3f}, local stretch min {min(r):.2f} max {max(r):.2f}")
