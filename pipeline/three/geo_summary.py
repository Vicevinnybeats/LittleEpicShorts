"""Group a geo_check report into one line per (shot, flag, who): time span, count and the worst value.
usage: python3 geo_summary.py report.txt"""
import re, sys
from collections import OrderedDict
G = OrderedDict()
for ln in open(sys.argv[1]).read().splitlines()[1:]:
    t, sh, k, m = ln.split('\t')
    who = re.sub(r'\s-?\d+\.\d+m(/s)?$', '', m)
    who = re.sub(r' \d+/6 rays.*', '', who); who = re.sub(r'^\d\.\d+m \d+deg$', 'cam', who)
    v = re.findall(r'-?\d+\.\d+', m); v = float(v[-1]) if v else 0
    key = (int(sh.split()[1]), k, who)
    g = G.setdefault(key, [float(t), float(t), 0, v]); g[1] = float(t); g[2] += 1
    g[3] = min(g[3], v) if v < 0 else max(g[3], v)
print(open(sys.argv[1]).readline().strip())
for (sh, k, who), (a, b, n, v) in G.items():
    print(f"shot {sh:3d}  {a:6.2f}-{b:6.2f}  {k:13s} {who:32s} x{n:<4d} worst {v}")
