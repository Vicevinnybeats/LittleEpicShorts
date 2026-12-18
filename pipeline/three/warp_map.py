"""Word-anchored time warp between two voice takes of the same script (same picture, new voice).
usage: python3 pipeline/three/warp_map.py <old words.json> <new words.json> <out.json> [old video length]
Matches the words in order (difflib on lower-case letters), keeps one anchor per matched word start and one per
matched sentence end, drops anchors that would run backwards, and writes {"old": [...], "new": [...], "old_dur", "new_dur"}.
Between anchors the map is linear, so a shot keeps its words but plays a little faster or slower."""
import difflib
import json
import re
import sys


def load(p):
    w = json.load(open(p))
    return w['words'] if isinstance(w, dict) else w


def key(t):
    return re.sub(r'[^a-z0-9]', '', t.lower())


def build(old, new):
    a, b = [key(x['w']) for x in old], [key(x['w']) for x in new]
    sm = difflib.SequenceMatcher(None, a, b, autojunk=False)
    pts = [(0.0, 0.0)]
    for blk in sm.get_matching_blocks():
        for k in range(blk.size):
            o, n = old[blk.a + k], new[blk.b + k]
            pts.append((o['s'], n['s']))
            if re.search(r'[.!?]["\']?$', o['w']):
                pts.append((o['e'], n['e']))
    pts.sort()
    keep = [pts[0]]
    for o, n in pts[1:]:
        if o > keep[-1][0] + 1e-3 and n > keep[-1][1] + 1e-3:
            keep.append((o, n))
    return keep, sm.ratio()


if __name__ == '__main__':
    old, new = load(sys.argv[1]), load(sys.argv[2])
    keep, r = build(old, new)
    od = float(sys.argv[4]) if len(sys.argv) > 4 else old[-1]['e'] + 0.75
    nd = new[-1]['e'] + (od - old[-1]['e'])
    keep.append((od, nd))
    json.dump({'old': [round(o, 3) for o, _ in keep], 'new': [round(n, 3) for _, n in keep], 'old_dur': round(od, 3),
               'new_dur': round(nd, 3), 'match': round(r, 3)}, open(sys.argv[3], 'w'))
    print(f'{len(keep)} anchors, word match {r:.3f}, old {od:.2f} s -> new {nd:.2f} s')
