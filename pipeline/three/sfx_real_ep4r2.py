"""Day 4 v3 sound: sfx_real_ep4r.py with every event time also warped onto the one-take v3 voice (warp json from
warp_map.py). usage: python3 pipeline/three/sfx_real_ep4r2.py <warp.json> <voice.wav> <out fx wav> [music stem wav]"""
import bisect, json, os, runpy, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import edl as EDLm  # noqa: E402
M = json.load(open(sys.argv[1]))
A, B = M['old'], M['new']


def warp(x):
    if x <= A[0]: return B[0] + (x - A[0])
    if x >= A[-1]: return B[-1] + (x - A[-1])
    i = bisect.bisect_right(A, x) - 1
    return B[i] + (x - A[i]) * (B[i + 1] - B[i]) / (A[i + 1] - A[i])


_o2n, _load = EDLm.o2n, EDLm.load
EDLm.o2n = lambda E, x, side='start': warp(_o2n(E, x, side))


def load(p):
    E = _load(p); E['new_dur'] = M['new_dur']; return E


EDLm.load = load
sys.argv = [os.path.join(HERE, 'sfx_real_ep4r.py')] + sys.argv[2:]
runpy.run_path(sys.argv[0], run_name='__main__')
