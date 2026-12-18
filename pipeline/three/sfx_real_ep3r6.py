"""Day 3 v6 sound: the v5 sound plan (sfx_real_ep3r4.py) with every event time moved onto the re-voiced timeline
(owner 18 Dec: "remake day 3 with a voice that has more life and more emotion"). The v5 -> v6 map comes from the two
word lists (pipeline/three/revoice.py), so effects and music stay on the same words.
usage: python3 pipeline/three/sfx_real_ep3r6.py <v6 voice.wav> <out fx wav> <out music wav>"""
import json, os, runpy, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, HERE)
import edl, revoice  # noqa: E402
OW = json.load(open(os.path.join(ROOT, 'build/three/ep3r4/words.json')))
NW = json.load(open(os.path.join(ROOT, 'build/three/ep3r6/words.json')))
pts, *_ = revoice.anchors(OW, NW)
M, _inv = revoice.map_fn(pts)
_o2n, _load = edl.o2n, edl.load
edl.o2n = lambda E, x, side='start': M(_o2n(E, x, side))
def load(p):
    E = _load(p); E['new_dur'] = round(NW[-1]['e'] + 1.2, 2); return E
edl.load = load
sys.argv = [os.path.join(HERE, 'sfx_real_ep3r4.py')] + sys.argv[1:]
runpy.run_path(sys.argv[0], run_name='__main__')
