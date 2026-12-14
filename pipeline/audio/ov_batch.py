"""Run every Openverse search in ov_queries.txt once (throttle-aware, cached) and print a short table.
usage: python3 pipeline/audio/ov_batch.py [queries.txt]"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import openverse
f = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), 'ov_queries.txt')
for line in [l.strip() for l in open(f) if l.strip() and not l.startswith('#')]:
    q, _, opts = line.partition('|'); q = q.strip(); kw = {}
    for o in opts.split():
        k, _, v = o.partition('='); kw[k] = (v == '1') if k == 'by' else v
    try:
        rs = openverse.search(q, n=20, **kw)
    except Exception as e:
        print('##', q, 'ERROR', e, flush=True); continue
    print('##', line, len(rs), flush=True)
    for r in rs:
        print(f"   {r['id']} {r['license']:4} {r['duration']:6.1f}s {r['source']:10} {(r['title'] or '')[:60]} | {(r['creator'] or '')[:24]}", flush=True)
