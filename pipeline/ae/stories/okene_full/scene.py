"""Day 5 (full): Harrison Okene, about 60 hours in an air pocket on the sea bed (animation-engine look).
Scene time = voice time (Qwen take, build/three/ep5a/qwen2). Facts: brain/ep05-harrison-facts.md.
Every set is drawn per shot (dispatch on m.shot)."""
from math import sin, cos, pi
import numpy as np
from engine.scene import Scene
from engine.camera import Shot
from engine.characters import CharacterSpec, pose
from engine.animation import gesture, walk
from engine.core import V, rot, roll, tilt, ease, sat, lerp, lathe

harrison = CharacterSpec("Harrison", "plain", skin="#9a6440", body="#f2efe6", clothes="#f2efe6",
                         hair="#1d1512", cheek="#b8624a", ratio=1.05, band=(1.01, 1.09), expression="neutral")
okdiver = CharacterSpec("HarrisonDiver", "plain", skin="#9a6440", body="#22303f", clothes="#e2a23a",
                        hair="#1d1512", cheek="#b8624a", ratio=1.05, band=(1.01, 1.09), expression="smile")
diver = CharacterSpec("Diver", "plain", skin="#f0c9a6", body="#26303d", clothes="#e7a03a",
                      hair="#2a2018", ratio=1.05, band=(1.01, 1.09), expression="determined")

_A = np.linspace(-45, 45, 61)
_BX, _BZ = np.meshgrid(_A, _A)
_BED = np.stack((_BX, .25 * np.sin(.21 * _BX) * np.cos(.17 * _BZ) + .12 * np.sin(.6 * _BZ + 1), _BZ), 2)
_th = np.linspace(0, 2 * pi, 12)
_RING = lathe(.43 + .06 * np.cos(_th), .06 * np.sin(_th), 40)
_C = np.linspace(-90, 90, 50)
_CX, _CZ = np.meshgrid(_C, np.linspace(-120, -70, 14))
_COAST = np.stack((_CX, -1 + 4 * np.exp(-((_CZ + 95) / 14) ** 2) * (1 + .3 * np.sin(.08 * _CX)), _CZ), 2)


# ---------------------------------------------------------------- sets
def sea(m, t, y0=0.0, span=40, n=70, amp=0.35, cx=0.0, cz=0.0):
    a = np.linspace(-span, span, n)
    x, z = np.meshgrid(a + cx, a + cz)
    y = y0 + amp * (np.sin(.35 * x + 1.3 * t) + .6 * np.sin(.52 * z - 1.1 * t + 1.7 * np.sin(.11 * x)))
    m.add(np.stack((x, y, z), 2), 49)


def tug(m, o, R):
    P = lambda v: o + R @ v  # noqa: E731
    m.box(P(V(0, 0, 0)), (9, 1.6, 3.4), 32, R=R)          # red hull
    m.box(P(V(0, 1.0, 0)), (9.2, .4, 3.6), 35, R=R)       # navy rail band
    m.box(P(V(-1, 2.3, 0)), (4.2, 2.2, 3.0), 31, R=R)     # cream cabin
    m.box(P(V(-1, 3.5, 0)), (4.6, .25, 3.4), 35, R=R)     # roof
    for k in (-1.0, 0.4):
        m.box(P(V(k - 1, 2.6, 1.52)), (.8, .6, .05), 34, R=R)   # lit windows
    m.rod(P(V(-.6, 3.6, 0)), P(V(-.6, 6.2, 0)), .07, 35, n=10)  # mast


def seabed(m, t):
    m.add(_BED, 24, c=.25)
    m.air.snow(m.eye, t * .35, count=380, span=14)        # marine snow, slow


SUNK = V(0, 4.0, 0)        # the upside-down tug resting on the sea floor
def sunk_tug(m):
    tug(m, SUNK, roll(pi))


def hair(m, h, H):
    m.ball(h + H @ V(0, .3, -.06), (.49, .26, .49), 8, R=H)     # short dark hair
    for s in (-1, 1):
        m.ball(h + H @ V(.43 * s, .12, -.1), (.1, .2, .2), 8, R=H)


def helmet(m, h, H):
    """A diving helmet that leaves the face free: the shell sits behind the face, a brass ring frames it."""
    m.ball(h + H @ V(0, .06, -.17), (.6, .62, .58), 48, R=H)
    m.add(_RING @ (H @ tilt(pi / 2)).T + h + H @ V(0, .02, .36), 48)
    m.ball(h + H @ V(0, .66, -.2), (.12, .07, .12), 35, R=H)


def interior(m, level, t, depth=7.0, width=7.0, back=True):
    """An upside-down room: the old floor is now the ceiling. Water up to `level`."""
    m.box(V(0, 4.1, 0), (width, .3, depth), 35)
    for s in (-1, 1):
        m.box(V(width / 2 * s, 2.3, 0), (.3, 4, depth), 35)
    if back:
        m.box(V(0, 2.3, -depth / 2), (width, 4, .3), 25)
    for k in range(3):                                         # pipes on the old floor (now up)
        m.rod(V(-width / 2, 3.8, -2 + 1.6 * k), V(width / 2, 3.8, -2 + 1.6 * k), .06, 48, n=8)
    sea(m, t * .3, y0=level, span=max(depth, width), n=40, amp=.03)


def galley(m):
    m.box(V(0, 0, 0), (8, .2, 6), 44)                          # floor
    m.box(V(0, 2.2, -2.6), (8, 4.4, .2), 31)                   # back wall
    m.box(V(.2, .55, -1.7), (3.4, 1.1, 1.4), 35)               # stove
    m.box(V(.2, 1.12, -1.7), (3.5, .06, 1.5), 25)
    m.box(V(-1.6, 2.6, -2.45), (1.0, .7, .05), 34)             # porthole light
    m.box(V(-3.3, .55, -1.7), (2.4, 1.1, 1.4), 44)             # counter


def bathroom(m):
    m.box(V(0, 0, 0), (4.4, .2, 4.4), 25)
    m.box(V(0, 2.3, -2.1), (4.4, 4.6, .2), 31)
    m.box(V(-2.1, 2.3, 0), (.2, 4.6, 4.4), 31)
    m.box(V(.3, 1.35, -1.75), (1.2, .25, .7), 31)              # sink
    m.box(V(.3, .7, -1.85), (.3, 1.1, .3), 31)
    m.box(V(.3, 2.6, -1.98), (1.1, 1.0, .04), 34)              # lit mirror


def chamber_out(m, t):
    m.box(V(0, -.1, 0), (16, .2, 10), 44)                      # support ship deck
    m.box(V(0, .3, -4.8), (16, .8, .3), 32)                    # rail
    q = lathe([.01, 1.35, 1.45, 1.45, 1.35, .01], [0, 0, .15, 4.85, 5, 5], 32)
    R = roll(pi / 2)
    q = q @ R.T + V(2.5, 1.65, 0)
    m.add(q, 31)
    m.ball(V(.1, 1.9, 1.38), (.32, .32, .1), 8)                # round window
    m.ball(V(.1, 1.9, 1.33), (.42, .42, .1), 48)
    for x in (.6, 1.7, 2.8, 3.9):
        m.box(V(-x + 2.5 + .6, .3, 0), (.2, .7, 2.2), 35)       # cradle
    m.ball(V(2.6, 1.9, 1.39), (.18, .18, .05), 46)            # gauge


def chamber_in(m):
    m.box(V(0, 0, 0), (5, .2, 4), 31)
    m.box(V(0, 3.2, 0), (5, .2, 4), 31)
    m.box(V(0, 1.6, -1.9), (5, 3.2, .2), 31)
    m.box(V(-2.4, 1.6, 0), (.2, 3.2, 4), 31)
    m.ball(V(-2.28, 2.0, .2), (.1, .42, .42), 34)              # porthole light
    m.ball(V(-2.32, 2.0, .2), (.1, .5, .5), 48)
    m.box(V(.2, .45, -1.3), (3.2, .9, .9), 44)                 # bench


def deck_world(m, t, light_sea=.4):
    sea(m, t, amp=light_sea)
    m.add(_COAST, 20)


# ---------------------------------------------------------------- people
def swim_diver(m, t, spec, o, yaw, torch=True, kick=1.0, reach=None, nod=.5, expr=None, lean=1.25, idn="diver",
               helm=True):
    A = rot(yaw)
    B = A @ tilt(lean)
    hip = o + V(0, 1.36, 0)
    fl = .18 * sin(t * 6.5) * kick
    feet = [(hip + B @ V(.17 * d, -1.25, -.05 + d * fl), None) for d in (-1, 1)]
    tp = hip + B @ V(.42, 1.35, .55)
    hands = (hip + B @ V(-.45, 1.1, .45 + .1 * sin(t * 3)), tp if reach is None else reach)
    h, H = pose(m, t, spec, o, yaw=yaw, lean=lean, nod=nod, feet=feet, hands=hands, id=idn, expression=expr)
    if helm:
        helmet(m, h, H)
    m.box(hip + B @ V(0, .7, -.42), (.38, .9, .28), 35, R=B)   # air tank
    if torch:
        m.ball(tp, (.12, .12, .12), 46)
        d = B @ V(0, .55, .85)
        d = d / np.linalg.norm(d)
        p = tp + np.outer(np.linspace(.3, 4.5, 14), d)
        m.air.emit(p, np.linspace(.08, .55, 14), .12, 2, 11)    # torch beam haze
    for i in range(5):
        m.air.emit(h + V(.1 * sin(i + t), .5 + ((t * .9 + i / 5) % 1) * 2.2, 0), .05, .5, 2, i)  # exhale
    return h, H, tp


def pocket_face(m, t, o=V(0, -.08, 0), yaw=.35, face="sad", nod=-.15, shiver=0.0, look=0.0):
    bob = .03 * sin(1.7 * t)
    h, H = pose(m, t, harrison, o + V(0, bob, 0), yaw=yaw, nod=nod + .05 * sin(.9 * t),
                turn=.25 * sin(.6 * t) * (1 - shiver) + shiver * .06 * sin(t * 31) + look, id="harrison",
                expression="blink" if (t % 4.3) < .12 else face)
    hair(m, h, H)
    return h, H


WATER = 2.33   # water level in the air pocket (head just above it)


# ---------------------------------------------------------------- shots
SHOTS = []
def S(name, start, keys, light, shadow=((0, 2, 0), 6), sd=.35, **kw):
    SHOTS.append(Shot(name, start, keys, light=light, shadow=shadow, sd=sd, **kw))


S("hook", 0.0, [(0, (1.6, 2.95, 2.7), (0, 2.6, 0), 38), (2.05, (1.4, 2.9, 2.4), (0, 2.6, 0), 36)], "alpine")
S("seabed", 2.05, [(2.05, (13, 8, 15), (0, 1.6, 0), 46), (3.95, (11.5, 7, 13), (0, 1.6, 0), 44)], "night",
  shadow=((0, 0, 0), 16))
S("alive", 3.95, [(3.95, (6.2, 3.3, 6.4), (2.6, 2.6, .5), 38), (5.9, (6.8, 3.5, 7.2), (2.6, 2.6, .5), 42)], "dawn",
  shadow=((0, 0, 0), 12))
S("name", 5.9, [(5.9, (5.0, 3.6, 3.9), (2.6, 3.2, .5), 36), (7.35, (4.8, 3.6, 3.6), (2.6, 3.2, .5), 34)], "dawn",
  shadow=((2, 0, 0), 8))
S("galley", 7.35, [(7.35, (4.4, 3.3, -.6), (.4, 2.4, -.5), 46), (8.95, (4.1, 3.2, -.7), (.4, 2.4, -.5), 44)], "noon",
  shadow=((0, 0, 0), 6))
S("coast", 8.95, [(8.95, (18, 4.5, 18), (0, 1.5, -6), 44), (10.75, (15, 4.0, 16.5), (-1, 1.3, -6), 42)], "dawn",
  shadow=((0, 0, 0), 16))
S("storm", 10.75, [(10.75, (16, 6, 16), (0, 1.2, 0), 46, -4), (13, (13, 4.5, 14), (0, 1.0, 0), 44, 3),
                   (15.1, (11, 3.8, 12.5), (0, 1.0, 0), 42, -3)], "night", shadow=((0, 0, 0), 16), sd=.6)
S("bathroom", 15.1, [(15.1, (2.0, 3.2, 1.6), (-.2, 2.6, -.8), 42, -3), (16.85, (1.8, 3.1, 1.4), (-.2, 2.6, -.8), 40, 4)],
  "noon", shadow=((0, 0, 0), 5), sd=.4)
S("roll", 16.85, [(16.85, (1.8, 3.1, 1.4), (-.2, 2.5, -.8), 42, 6), (17.7, (1.8, 3.1, 1.4), (-.4, 2.3, -.8), 46, 70)],
  "noon", shadow=((0, 0, 0), 5), sd=.18, rush=((16.85, 17.7),))
S("flip", 17.7, [(17.7, (14, 4, 15), (0, 1, 0), 44), (18.4, (13, 3.6, 14), (0, .4, 0), 44)], "night",
  shadow=((0, 0, 0), 16), sd=.2, rush=((17.7, 18.4),))
S("sinking", 18.4, [(18.4, (11, 22, 13), (0, 20, 0), 46), (21.65, (10, 13, 12), (0, 11, 0), 46)], "night",
  shadow=((0, 10, 0), 20))
S("floor", 21.65, [(21.65, (12, 7, 13), (0, 4, 0), 44), (24.3, (13, 3.5, 15), (0, 2.6, 0), 44)], "night",
  shadow=((0, 0, 0), 16))
S("flood", 24.3, [(24.3, (2.6, 3.0, 3.2), (0, 2.2, -1), 46), (26.2, (2.4, 3.1, 2.9), (0, 2.4, -1), 44)], "night")
S("walls", 26.2, [(26.2, (-.7, 3.0, -4.4), (.6, 2.5, .6), 44), (30.45, (-.5, 3.0, -4.4), (.8, 2.5, -1.4), 42)], "night",
  shadow=((0, 2, -1), 8))
S("cabin", 30.45, [(30.45, (.4, 3.0, -3.7), (0, 2.6, -1.0), 46), (32.55, (.4, 2.95, -3.7), (0, 2.7, -1.8), 44)], "night")
S("ceiling", 32.55, [(32.55, (1.3, 2.4, 2.6), (0, 2.2, 0), 44), (34.6, (1.3, 2.5, 2.6), (0, 3.6, -.4), 48),
                     (37.1, (1.5, 2.75, 2.5), (0, 2.75, 0), 38)], "alpine", sd=.5)
S("fourfeet", 37.1, [(37.1, (2.9, 2.5, .9), (-.2, 3.0, -.3), 46), (42.4, (2.7, 2.45, 1.0), (-.2, 2.95, -.3), 44)], "alpine")
S("cold", 42.4, [(42.4, (1.5, 2.95, 2.5), (0, 2.7, 0), 36), (44.35, (1.4, 2.9, 2.3), (0, 2.7, 0), 33)], "night")
S("alone", 44.35, [(44.35, (10, 7, 11), (0, 1.8, 0), 42), (46.9, (15, 9.5, 18), (0, 1.6, 0), 46)], "night",
  shadow=((0, 0, 0), 16))
S("surface", 46.9, [(46.9, (0, 7, 14), (0, 0, -6), 50), (49.5, (0, 6.4, 12), (0, 0, -8), 50)], "dusk",
  shadow=((0, 0, 0), 16))
S("listen", 49.5, [(49.5, (1.4, 2.9, 2.1), (0, 2.75, 0), 34), (51.45, (1.3, 2.85, 1.9), (0, 2.75, 0), 31)], "alpine")
S("day1", 51.45, [(51.45, (0, 4, 16), (0, 3, 0), 60), (53.2, (0, 4.2, 15), (0, 3.2, 0), 60)], "noon",
  shadow=((0, 0, 0), 16))
S("day2", 53.2, [(53.2, (0, 4, 16), (0, 3, 0), 60), (54.75, (0, 4.2, 15), (0, 3.2, 0), 60)], "night",
  shadow=((0, 0, 0), 16))
S("light", 54.75, [(54.75, (2.3, 3.1, 2.9), (.5, 2.45, .2), 44), (57.5, (2.1, 3.1, 2.7), (.6, 2.4, .2), 44)], "alpine")
S("divers", 57.5, [(57.5, (1, 7.5, 8.5), (0, 7.2, 0), 44), (58.7, (1.5, 7.4, 8.0), (.6, 7.2, 0), 42)], "night",
  shadow=((0, 6, 0), 10))
S("corridor", 58.7, [(58.7, (1.2, 2.9, -4.8), (0, 2.2, 1.5), 46), (61.4, (1.1, 2.9, -4.8), (0, 2.2, -.2), 44)], "night")
S("search", 61.4, [(61.4, (2.2, 3.0, 4.6), (.3, 2.1, -.8), 44), (65.5, (1.9, 3.0, 4.0), (.3, 2.1, -.8), 42)], "night")
S("reach", 65.5, [(65.5, (1.9, 3.3, 3.8), (.4, 2.5, .2), 42), (67.6, (1.7, 3.2, 3.5), (.4, 2.5, .2), 40)], "night")
S("grab", 67.6, [(67.6, (.7, 3.3, 3.4), (.4, 2.55, .2), 40), (69.5, (.7, 3.2, 3.1), (.45, 2.5, .2), 36)], "alpine",
  shadow=((0, 2, 0), 4))
S("found", 69.5, [(69.5, (-2.4, 3.2, 3.4), (1.1, 2.5, .4), 36), (70.7, (-2.3, 3.2, 3.3), (1.1, 2.5, .4), 34)], "alpine")
S("sixty", 70.7, [(70.7, (1.7, 2.9, 2.3), (0, 2.7, 0), 36), (73.65, (1.5, 2.85, 2.0), (0, 2.7, 0), 32)], "alpine")
S("onlyone", 73.65, [(73.65, (3.0, 3.2, 4.4), (.6, 2.4, 0), 46), (75.5, (3.2, 3.3, 4.8), (.6, 2.4, 0), 48)], "alpine")
S("kill", 75.5, [(75.5, (17, 14, 25), (0, 14.5, 0), 62), (78.45, (16, 15.5, 24), (0, 15.5, 0), 62)], "night",
  shadow=((0, 0, 0), 16))
S("helmet", 78.45, [(78.45, (1.6, 3.1, 3.9), (.4, 2.6, 0), 42), (80.7, (1.5, 3.1, 3.7), (.3, 2.65, 0), 40)], "alpine")
S("ascend", 80.7, [(80.7, (6, 9, 9), (0, 9, 0), 46), (82.05, (6, 12, 9), (0, 12.5, 0), 46)], "night",
  shadow=((0, 10, 0), 10))
S("chamber", 82.05, [(82.05, (9, 4.2, 9), (2.5, 1.6, 0), 40), (85.95, (7.2, 3.6, 7.6), (2.2, 1.8, 0), 38)], "noon",
  shadow=((2, 0, 0), 9))
S("inside", 85.95, [(85.95, (1.6, 2.2, 1.9), (.2, 1.8, -1.0), 48), (89.6, (1.4, 2.1, 1.6), (.2, 1.8, -1.0), 44)], "noon",
  shadow=((0, 0, 0), 5))
S("twist", 89.6, [(89.6, (8.5, 3.4, 5.5), (2.6, 2.4, .9), 40), (92.25, (8.0, 3.4, 5.0), (3.6, 2.5, .9), 40)], "dawn",
  shadow=((2, 0, 2), 10))
S("becamediver", 92.25, [(92.25, (5.6, 3.5, 4.6), (2.6, 2.8, .8), 36), (94.6, (5.2, 3.4, 4.0), (2.6, 2.8, .8), 33)],
  "dawn", shadow=((2, 0, 0), 8))
S("question", 94.6, [(94.6, (1, 3.4, 7.5), (0, 3.4, 0), 44), (98.45, (1.8, 3.4, 6.5), (.8, 3.4, 0), 40)], "night",
  shadow=((0, 2, 0), 10))
S("loop", 98.45, [(98.45, (1.9, 3.05, 3.1), (0, 2.6, 0), 40), (100.9, (1.6, 2.95, 2.7), (0, 2.6, 0), 38)], "alpine")



# ---------------------------------------------------------------- Zelva-style camera layer
# Owner 20 Dec: "Day 5 looks good but I want more camera movements like zelva studio".
# Measured vocabulary (brain/zelva-camera-v2.md): push into faces (ease IN, crash on shock words), pull-outs for
# loneliness/place, orbits on hero moments, crane up/down, slides along rows, whip pans only as transitions,
# roll ~1 deg, light handheld jitter, impact shakes. Each move pivots on the shot's own aim, so framing stays.
def _ez(x, k):
    x = min(1.0, max(0.0, x))
    if k == "snap":
        return 1 - (1 - x) ** 4          # arrive fast, then creep (zelva-camera-v3 #1)
    return x ** 2.2 if k == "in" else 1 - (1 - x) ** 2 if k == "out" else x * x * (3 - 2 * x) if k == "inout" else x


def _jit(t, s):
    return np.array([sin(1.31 * t + s) + .6 * sin(2.17 * t + 2 * s) + .35 * sin(3.73 * t + 3 * s),
                     sin(1.07 * t + 5 + s) + .6 * sin(2.53 * t + 1 + s) + .35 * sin(4.11 * t + s)]) / 1.95


WHIP = .12  # seconds of a smear/whip (2-3 frames, zelva-camera-v3) (motion-blurred with the engine's rush samples)


def zelva(old, end, seed, push=0.0, dolly=0.0, orbit=0.0, crane=0.0, slide=0.0, roll_=.4, ease="inout", span=(0, 1),
          shake=.35, hits=(), whip_in=False, whip_out=False, anchor="start"):
    L = end - old.start
    ta, tb = old.start + span[0] * L, old.start + span[1] * L
    keys = []
    for t in np.arange(old.start, end + 1e-6, 1 / 30):
        a = old.spline(t)
        eye, d, dist, fov, bank = np.array(a[:3]), np.array(a[3:6]), a[6], a[7], a[8]
        d = d / np.linalg.norm(d)
        aim = eye + d * dist
        x = _ez((t - ta) / max(1e-6, tb - ta), ease)
        v = rot(np.deg2rad(orbit) * (x - .5)) @ (eye - aim) * (1 - dolly * x)
        eye = aim + v + V(0, crane * dist * x, 0)
        lens = np.tan(np.deg2rad(fov) / 2) * np.exp(-push * (x - (1 if anchor == "end" else 0)))
        dd = aim - eye; dd = dd / np.linalg.norm(dd)
        right = np.cross(dd, V(0, 1, 0)); right = right / np.linalg.norm(right); upv = np.cross(right, dd)
        sh = right * slide * dist * (x - .5); eye = eye + sh; aim = aim + sh
        dist2 = np.linalg.norm(aim - eye); half = dist2 * lens
        j = _jit(t, seed) * shake * .006 * half
        for th, k in hits:
            u = t - th
            if 0 <= u < .7:
                e = k * .035 * half * np.exp(-7 * u)
                j = j + e * np.array([sin(2 * pi * 9 * u + 1), sin(2 * pi * 11 * u)])
        aim = aim + right * j[0] + upv * j[1]
        w = half * 9 / 16 * 1.8   # ~0.9 frame width smear
        if whip_out and t > end - WHIP:
            aim = aim + right * w * ((t - end + WHIP) / WHIP) ** 2
        if whip_in and t < old.start + WHIP:
            aim = aim - right * w * (1 - (t - old.start) / WHIP) ** 2
        keys.append((float(t), tuple(eye), tuple(aim), float(np.rad2deg(2 * np.arctan(lens))),
                     float(bank + roll_ * (2 * x - 1) + .25 * roll_ * sin(.7 * t + seed))))
    rush = tuple(old.rush)
    if whip_out: rush += ((end - WHIP, end),)
    if whip_in: rush += ((old.start, old.start + WHIP),)
    return Shot(old.name, old.start, keys, light=old.light, shadow=old.shadow, sd=.03, fast=old.fast, rush=rush,
                rim=old.rim)


HOLD = dict(push=.02, shake=.35, roll_=.2)        # ~30 % of views: near-still, the acting moves (v3 #4)
MOVES = {   # zelva-camera-v3: snap/S-curve pushes 8-15 %, holds, 2 ECU bridges, rare smears, tiny pans
    "hook": dict(push=.18, ease="inout", shake=.4, roll_=0),
    "seabed": dict(push=.1, crane=-.2, ease="snap", whip_in=True),
    "alive": dict(push=.12, ease="snap"),
    "name": dict(push=.1, orbit=8, ease="inout"),
    "galley": HOLD,
    "coast": dict(push=-.15, crane=.15, ease="inout", whip_out=True),
    "storm": dict(push=.1, orbit=20, ease="inout", shake=1.0, roll_=2.0, whip_in=True),
    "bathroom": HOLD,
    "roll": dict(shake=1.0, hits=((17.4, 1.0),), roll_=0),
    "flip": dict(shake=.8, hits=((17.75, 1.2),), roll_=0),
    "sinking": dict(push=.1, orbit=12, roll_=1.2, ease="inout", shake=.4),
    "floor": dict(push=.08, hits=((23.3, 1.5),)),
    "flood": dict(push=.12, ease="snap", shake=.5),
    "walls": HOLD,
    "cabin": dict(push=.1, ease="inout", whip_in=True),
    "ceiling": dict(push=.3, span=(.6, 1), ease="in", shake=.35),            # ECU bridge: crash into his eyes...
    "fourfeet": dict(push=-.25, anchor="end", ease="out", roll_=.5),         # ...open tight, fast pull that slows
    "cold": dict(push=.15, ease="inout", shake=.5),
    "alone": dict(push=-.12, crane=.12, ease="out"),
    "surface": HOLD,
    "listen": HOLD,
    "day1": HOLD,
    "day2": HOLD,
    "light": dict(push=.12, ease="snap"),
    "divers": dict(slide=.15, push=.04, ease="inout", whip_in=True),
    "corridor": HOLD,                                                         # the divers swim towards the lens
    "search": dict(push=.1, ease="inout", shake=.4),
    "reach": dict(push=.12, ease="inout", shake=.35),
    "grab": dict(push=.3, span=(0, .37), ease="in", hits=((68.3, 1.3),), shake=.4),  # ECU bridge: crash on the hand...
    "found": dict(push=-.35, anchor="end", ease="out"),                       # ...open tight on "He's alive!", pull out
    "sixty": dict(push=.1, ease="inout", shake=.35),
    "onlyone": HOLD,
    "kill": dict(push=-.1, crane=.1, orbit=10, ease="inout"),
    "helmet": dict(push=.12, ease="snap"),
    "ascend": dict(push=.08, roll_=1.0, ease="inout"),
    "chamber": dict(push=.06, orbit=16, ease="inout", whip_in=True),
    "inside": HOLD,
    "twist": dict(push=.02, shake=.35, roll_=.2, whip_in=True),             # hold; he walks in
    "becamediver": dict(push=.12, crane=-.05, ease="inout"),
    "question": dict(push=.08, orbit=10, ease="inout"),
    "loop": dict(push=.15, ease="out", anchor="end", shake=.4, roll_=0),     # lands on the hook's first frame
}
_LEN = 100.9
SHOTS[:] = [zelva(s, SHOTS[i + 1].start if i + 1 < len(SHOTS) else _LEN, i, **MOVES.get(s.name, {}))
            for i, s in enumerate(SHOTS)]

# ---------------------------------------------------------------- animation
def animate(m, t):
    s = m.shot
    if s in ("hook", "loop"):
        interior(m, WATER, t); pocket_face(m, t)
    elif s == "seabed":
        seabed(m, t); sunk_tug(m)
        m.air.emit(V(-1, 1.2, 1.4), .12, .5, 2, 3)
    elif s in ("alive", "name"):
        heave = .18 * sin(1.3 * t); R = roll(.04 * sin(1.1 * t)); o = V(0, -.2 + heave, 0)
        tug(m, o, R); deck_world(m, t)
        wave = gesture(t, 4.3, 5.7) if s == "alive" else 0
        hands = None
        if wave:
            hands = (o + V(2.6 - .95, 4.0 + .45 * wave + .1 * sin(t * 14), .8), o + V(2.6 + .95, 4.0 + .45 * wave, .8))
        h, H = pose(m, t, harrison, o + R @ V(2.6, .8, .5), yaw=.5, turn=.2 * sin(.8 * t), nod=.05 * sin(2 * t),
                    id="harrison_deck", expression="smile", hands=hands)
        hair(m, h, H)
    elif s == "galley":
        galley(m)
        stir = V(.3 + .12 * cos(t * 5), 1.45, -1.55 + .1 * sin(t * 5))
        pot = V(.3, 1.35, -1.6)
        m.ball(pot, (.38, .26, .38), 48)
        m.rod(stir, stir + V(.1, .7, .15), .03, 44, n=6)
        m.air.emit(np.array([pot + V(.15 * sin(i), .35 + ((t * .6 + i / 7) % 1) * 1.6, .1 * cos(i)) for i in range(7)]),
                   .18, .35, 2, 4)
        h, H = pose(m, t, harrison, V(.4, .1, -.2), yaw=pi - .5, nod=.25, turn=.1 * sin(t), id="cook",
                    hands=(V(-.4, 1.35, -1.35), stir + V(.05, .6, .1)), expression="smile")
        hair(m, h, H)
    elif s == "coast":
        heave = .15 * sin(1.3 * t); R = roll(.05 * sin(1.1 * t)); o = V(0, -.2 + heave, 0)
        tug(m, o, R); deck_world(m, t)
    elif s == "storm":
        heave = .7 * sin(1.6 * t); R = roll(.22 * sin(1.3 * t)) @ tilt(.08 * sin(.9 * t)); o = V(0, -.3 + heave, 0)
        tug(m, o, R); sea(m, t * 1.4, amp=.95)
        for i in range(12):
            m.air.emit(V(-8 + 1.5 * i, .8 + (t * 2 + i * .37) % 2, 4 * sin(i * 3)), .5, .35, 1, i)  # spray
    elif s in ("bathroom", "roll"):
        bathroom(m)
        k = ease(16.9, 17.6, t)
        h, H = pose(m, t, harrison, V(-.3 - .6 * k, .1, -.9), yaw=.9 - .5 * k, nod=.15 - .3 * k, bank=.25 * k,
                    lean=-.25 * k, id="bath",
                    expression="surprised" if t > 16.95 else "neutral")
        hair(m, h, H)
    elif s == "flip":
        u = ease(17.7, 18.35, t)
        o = V(0, -.2 - .8 * u, 0)
        tug(m, o, roll(.3 + u * (pi - .3))); sea(m, t * 1.4, amp=.9)
        for i in range(10):
            m.air.emit(V(-4 + i, .6, 2 * sin(i)), .6, .5, 1, i)
    elif s == "sinking":
        u = ease(18.4, 21.65, t)
        o = V(0, 22 - 10 * u, 0)
        tug(m, o, roll(pi + .08 * sin(t * .8)))
        for i in range(14):
            m.air.emit(o + V(-4 + .6 * i, 1.8 + ((t * 1.2 + i / 14) % 1) * 6, 1.4 * sin(i * 2)), .14, .55, 2, i)
        m.air.snow(m.eye, t * .35, count=380, span=14)
    elif s == "floor":
        u = ease(21.65, 23.3, t)
        tug(m, SUNK + V(0, 8 * (1 - u), 0), roll(pi))
        seabed(m, t)
        m.air.powder(V(0, .2, 0), (t - 23.25) / 1.6, size=3.5)
    elif s == "flood":
        lv = lerp(.6, 2.1, ease(24.3, 26.2, t))
        interior(m, lv, t * 3)
        for i in range(10):
            m.air.emit(V(-3.3, 3.4 - .25 * i, -2 + .2 * i), .25, .55, 2, i)       # water jet from the wall
        h, H = pose(m, t, harrison, V(.4, -.05, -.4), yaw=-.5 + .4 * sin(t), nod=.1, id="flood",
                    expression="surprised", hands=(V(-.3, 2.2 + .3 * sin(t * 3), 0), V(1.1, 2.2, -.3)))
        hair(m, h, H)
    elif s == "walls":
        interior(m, 2.05, t, depth=10, width=4.2)
        u = (t - 26.2) / 4.25
        o = V(.6 + .2 * u, -.1, 1.2 - 3.2 * u)
        wall = V(2.0, 2.7, o[2] - .55 + .25 * sin(t * 2.2))
        h, H = pose(m, t, harrison, o, yaw=pi - .25, nod=-.05, turn=.35, id="walls", hands=(None, wall),
                    bob=.04 * sin(t * 3.3), expression="squint")
        hair(m, h, H)
    elif s == "cabin":
        interior(m, 2.05, t, depth=8, width=4.2)
        m.box(V(-1.3, 2.3, -2.8), (1.6, 4, .3), 35); m.box(V(1.3, 2.3, -2.8), (1.6, 4, .3), 35)   # doorway
        u = (t - 30.45) / 2.1
        h, H = pose(m, t, harrison, V(0, -.1, -.4 - .9 * u), yaw=pi, id="cabin_in", bob=.04 * sin(t * 3.3),
                    hands=(V(-.55, 2.6, -2.55), V(.55, 2.6, -2.55)), expression="neutral")
        hair(m, h, H)
    elif s == "ceiling":
        interior(m, WATER, t)
        rise = ease(34.3, 35.3, t)
        h, H = pocket_face(m, t, o=V(0, -1.0 + .92 * rise, 0), face="surprised" if rise > .5 else "sad",
                           nod=.35 - .5 * rise)
        if rise > .3:
            m.air.breath(h, H, t)
        for i in range(6):
            m.air.emit(V(.3 * sin(i), WATER - .1, .3 * cos(i)), .08 * rise, .5, 2, i)
    elif s == "fourfeet":
        interior(m, WATER, t)
        pocket_face(m, t, yaw=1.2, face="neutral")
        m.rod(V(1.0, WATER, -1.2), V(1.0, 3.95, -1.2), .02, 46, n=6)            # a faint gap marker on the far wall
        for y in (WATER, 3.95):
            m.rod(V(.85, y, -1.2), V(1.15, y, -1.2), .02, 46, n=6)
    elif s == "cold":
        interior(m, WATER, t)
        h, H = pocket_face(m, t, face="sad", shiver=1.0)
        m.air.breath(h, H, t)
    elif s == "alone":
        seabed(m, t); sunk_tug(m)
        m.ball(V(-1.0, 1.4, 1.75), (.1, .1, .1), 46)        # a dim gap of air light? (no: just a porthole glint)
    elif s == "surface":
        sea(m, t, amp=.3)
    elif s == "listen":
        interior(m, WATER, t)
        pocket_face(m, t, face="neutral", look=.6 * ease(49.6, 50.3, t), nod=-.25)
    elif s in ("day1", "day2"):
        sea(m, t, amp=.25)
    elif s == "light":
        interior(m, WATER, t)
        g = ease(55.5, 57.3, t)
        m.ball(V(1.1, WATER - .02, .3), (.25 + .35 * g, .03, .25 + .35 * g), 46)       # torch glow under the surface
        pocket_face(m, t, face="surprised" if g > .2 else "sad", look=-.6 * ease(55.5, 56.3, t), nod=-.35 * g)
    elif s == "divers":
        u = t - 57.5
        swim_diver(m, t, diver, V(-2.0 + 1.1 * u, 4.6, 0), pi / 2 - .2, lean=1.3, nod=-.15, idn="d1")
        swim_diver(m, t + .7, diver, V(-3.6 + 1.1 * u, 5.6, -2.2), pi / 2 - .1, lean=1.3, nod=-.15, idn="d2")
        m.air.snow(m.eye, t * .35, count=380, span=14)
    elif s == "corridor":
        interior(m, 6.0, t, depth=12, width=4.6)
        u = (t - 58.7) / 2.7
        swim_diver(m, t, diver, V(0, .3, 2.5 - 3.0 * u), pi, lean=1.3, nod=-.15, idn="corr")
    elif s == "search":
        interior(m, 6.0, t, depth=10, width=5.0)
        swim_diver(m, t, diver, V(-.2, .4, -2.0), .4 + .5 * sin((t - 61.4) * .6), lean=1.25, nod=-.15,
                   kick=.5, idn="srch")
    elif s in ("reach", "grab", "found", "onlyone"):
        interior(m, WATER, t)
        g = ease(67.65, 68.5, t) if s != "reach" else 0
        hand_meet = V(.65, 2.42, .35)
        if s == "reach":
            ra = ease(65.6, 67.4, t)
            reach_pt = lerp(V(1.6, 1.6, .5), V(1.0, 2.55, .4), ra)
        else:
            reach_pt = lerp(V(1.0, 2.55, .4), hand_meet + V(.12, 0, 0), max(g, 1.0 if s != "grab" else g))
        dexp = "surprised" if s == "found" else "determined"
        swim_diver(m, t, diver, V(1.75, -.35 if s in ("found", "onlyone") else -1.2, .45), -1.6, lean=.45, nod=-.15, reach=reach_pt, kick=.3, torch=True,
                   expr=dexp, idn="dv")
        hp = lerp(V(.25, 2.1, .3), hand_meet, g) if s != "reach" else V(.2, 2.0, .3)
        if s in ("found", "onlyone"):
            hp = hand_meet
        face = "surprised" if s == "grab" and g > .3 else ("smile" if s in ("found", "onlyone") else "sad")
        h, H = pose(m, t, harrison, V(-.25, -.08, 0), yaw=.9, nod=-.1, id="harrison", hands=(None, hp), expression=face)
        hair(m, h, H)
    elif s == "sixty":
        interior(m, WATER, t)
        m.ball(V(1.2, WATER - .02, .4), (.6, .03, .6), 46)
        pocket_face(m, t, face="smile", nod=-.1)
    elif s == "kill":
        seabed(m, t); sunk_tug(m)
        sea(m, t, y0=30, span=45, amp=.4)
        tug(m, V(2, 30.3, -3), rot(.4))                     # the support vessel far above
        swim_diver(m, t, diver, V(3.5, 1.0, 1.5), -.6, lean=.3, nod=-.6, kick=.3, idn="kd")
    elif s == "helmet":
        interior(m, WATER, t)
        h, H = pocket_face(m, t, face="determined", nod=-.05)
        k = ease(78.6, 79.9, t)
        hm = lerp(h + V(.9, .6, .4), h, k)
        if k < 1:
            m.ball(hm + V(0, .06, -.17), (.6, .62, .58), 48)
        else:
            helmet(m, h, H)
        swim_diver(m, t, diver, V(1.75, -.75, .45), -1.6, lean=.45, nod=-.15, reach=hm + V(.55, 0, .2), kick=.3,
                   idn="hm")
    elif s == "ascend":
        u = t - 80.7
        swim_diver(m, t, diver, V(.6, 7 + 1.6 * u, .3), -.5, lean=.15, nod=-.4, kick=1.2, torch=False, idn="as1")
        h, H = pose(m, t, okdiver, V(-.6, 6.8 + 1.6 * u, .2), yaw=.4, nod=-.3, id="as2", expression="neutral",
                    hands=(None, V(.1, 6.8 + 1.6 * u + 2.0, .4)))
        helmet(m, h, H)
        m.air.snow(m.eye, t * .35, count=380, span=14)
    elif s == "chamber":
        chamber_out(m, t)
        sea(m, t, y0=-3, amp=.3)
        m.add(_COAST, 20)
        h, H = pose(m, t, diver, V(-1.0, 0, 2.0), yaw=.6 + .2 * sin(t * .5), id="crew", nod=.1,
                    hands=(None, V(-.2, 1.9, 1.5)), expression="neutral")
    elif s == "inside":
        chamber_in(m)
        br = .03 * sin(t * 1.4)
        feet = [(V(.2 + .22 * d, 0, -.2), "seat%d" % d) for d in (-1, 1)]
        h, H = pose(m, t, harrison, V(.2, -.45 + br, -1.2), yaw=0, nod=.08 + br, lean=-.1, feet=feet, id="rest",
                    hands=(V(-.15, 1.15, -.55), V(.55, 1.15, -.55)), expression="blink" if (t % 3.7) < .12 else "smile")
        hair(m, h, H)
    elif s == "twist":
        heave = .1 * sin(1.3 * t); o = V(0, -.2 + heave, 0)
        tug(m, o, roll(0)); deck_world(m, t, .3)
        h, H = walk(m, t - 89.6, okdiver, o + V(1.4, .8, .9), yaw=pi / 2, stride=.6, cadence=2.0, id="walker",
                    expression="smile")
        hair(m, h, H)
    elif s == "becamediver":
        heave = .1 * sin(1.3 * t); o = V(0, -.2 + heave, 0)
        tug(m, o, roll(0)); deck_world(m, t, .3)
        base = o + V(2.6, .8, .8)
        hm = base + V(-.62, 1.45, .25)
        h, H = pose(m, t, okdiver, base, yaw=.75, turn=.15 * sin(.8 * t), id="proud", expression="smile",
                    hands=(hm + V(.1, .1, 0), None))
        hair(m, h, H)
        m.ball(hm + V(0, .45, 0), (.5, .52, .48), 48)
        m.ball(hm + V(0, .45, .42), (.32, .32, .08), 8)
    elif s == "question":
        seabed(m, t); sea(m, t, y0=9, span=40, amp=.3)
        u = t - 94.6
        h, H, tp = swim_diver(m, t, okdiver, V(-1.2 + .35 * u, 2.2 + .15 * sin(t), 0), .9, lean=1.25, nod=-.2,
                              expr="smile", idn="qd",
                              reach=None if u < 1.2 else V(-1.2 + .35 * u + .5, 5.1 + .25 * sin(t * 9), .9))
    else:
        interior(m, WATER, t); pocket_face(m, t)


# ---------------------------------------------------------------- Environment v2 (owner 20 Dec: "make the environment
# better in the background", study of 5 Zelva shorts in brain/zelva-backgrounds.md). Every place reads as a real place:
# surface texture (plates, rivets, planks, tiles, sand ripples, ink hatching in the shadows), set dressing, depth layers
# (props near the lens, haze far away), light you can see (caustics, light shafts, warm practicals, a big moon).
from engine.core import unit as _unit

SHADER = """
uniform float uw;   // 0 above water, 1 under water outside, 2 inside the flooded hull (air pocket)
uniform float wl;   // water level inside the hull
uniform float tl;   // 1 = tiled walls (galley, bathroom)
void deform(inout vec3 p,inout vec3 n){}
vec2 pl(vec3 p,vec3 n){vec3 a=abs(n);return a.y>a.x&&a.y>a.z?p.xz:(a.x>a.z?p.zy:p.xy);}
float seam(float x,float per,float w){float d=abs(fract(x/per+.5)-.5)*per;return 1.-smoothstep(w*.5,w,d);}
float dots(vec2 q,float per,float r){vec2 d=(fract(q/per+.5)-.5)*per;return 1.-smoothstep(r*.6,r,length(d));}
float caus(vec2 q,float t){
    float c=sin(q.x*2.3+sin(q.y*1.9+t*.9)*1.3+t*.6)*sin(q.y*2.1+sin(q.x*1.6-t*.7)*1.3-t*.5);
    return pow(1.-abs(c),7.);
}
void paint(inout vec3 col,int k,vec3 p,vec3 n,float nl,float a,float grit){
    float dist=length(eye-p);
    float near=1.-smoothstep(8.,30.,dist);
    vec2 q=pl(p,n);
    if(k==79){col=vec3(3.9,4.2,4.6);return;}                       // moon
    if(k==78){                                                       // underwater backdrop: light from above
        vec3 d=normalize(p-eye);
        col=mix(vec3(.08,.2,.4),vec3(1.,1.9,2.1),smoothstep(-.35,.95,d.y));
        return;
    }
    if(k==35){                                                       // steel: plates, rivets, rust under rivets
        float s=max(seam(q.x,1.2,.035),seam(q.y,.9,.035));
        float r=dots(q,.15,.03)*max(seam(q.y,.9,.09),seam(q.x,1.2,.09));
        col*=1.-.38*s*near;
        col+=vec3(.09,.1,.12)*r*near;
        float st=smoothstep(.55,.9,noise(vec2(q.x*1.7,q.y*.08)))*(1.-smoothstep(0.,.6,fract(q.y/.9)));
        col=mix(col,col*vec3(1.35,.95,.7),.35*st*near);
    }
    if(k==32){                                                       // red hull plates
        float s=max(seam(q.y,.55,.03),seam(q.x,1.6,.03));
        col*=1.-.3*s*near;
        col+=vec3(.08,.05,.05)*dots(q,.14,.025)*seam(q.y,.55,.08)*near;
    }
    if(k==31){                                                       // cream: tiles / panels
        float s=tl>.5?max(seam(q.x,.42,.022),seam(q.y,.42,.022)):seam(q.x,1.1,.025)*.8;
        col*=1.-.22*s*near;
    }
    if(k==44){                                                       // wood planks with staggered joints and grain
        vec2 w=abs(n.y)>.5?(abs(p.x)>abs(p.z)?p.zx:p.xz):q;
        float row=floor(w.x/.22);
        float joint=seam(w.y+1.3*fract(row*.618),1.9,.03);
        float s=max(seam(w.x,.22,.025),joint);
        col*=1.-.33*s*near;
        col*=.93+.12*noise(vec2(w.x*3.,w.y*.25+row));
    }
    if(k==24||k==25){                                                // sand ripples on the sea bed, darker rocks
        float r=sin(p.x*2.6+p.z*.9+2.*noise(p.xz*.05))*.5+.5;
        if(k==24)col*=.84+.2*r;
    }
    if(k==35||k==32||k==31||k==44||k==24||k==25||k==22){             // ink hatching in the shadows (Zelva)
        float sh0=sat(-.05-nl)*1.4;
        float f=abs(fract((q.x-q.y)*13.)-.5);
        float hm=smoothstep(.5-.2*sh0,.5-.2*sh0+.03,f)*(1.-smoothstep(2.5,9.,dist));
        col*=1.-.17*hm*step(.02,sh0);
    }
    if(uw>.5&&uw<1.5&&n.y>.2){                                       // sun caustics under water
        float c=caus(p.xz*.55,tm*1.4);
        col+=vec3(.22,.5,.55)*c*mix(.5,1.6,storm)*n.y*(1.-smoothstep(10.,40.,dist));
    }
    if(uw>1.5&&p.y>wl-.05){                                          // water light dancing on walls above the pocket
        float c=caus(q*1.6,tm*1.1);
        float band=exp(-(p.y-wl)*1.4);
        col+=vec3(.2,.48,.55)*c*band*mix(.45,1.4,storm);
        col+=vec3(.03,.09,.11)*band*mix(1.,2.5,storm);
    }
}
"""

_R = np.random.default_rng(2013)
_ROCKS = []
for _i in range(44):
    _a, _d = _R.uniform(0, 2 * pi), _R.uniform(6, 34)
    _x, _z = _d * cos(_a), _d * sin(_a)
    _s = _R.uniform(.3, 1.6) * (1 + _d / 30)
    _ROCKS.append((V(_x, .15 * _s, _z), (_s * _R.uniform(1, 1.4), _s * .72, _s), rot(_a)))
_WEED = [(V(_R.uniform(-14, 14), 0, _R.uniform(-14, 14)), _R.uniform(1.2, 3.2), _R.uniform(0, 6)) for _ in range(30)]
_WEED = [w for w in _WEED if not (abs(w[0][0]) < 5.6 and abs(w[0][2]) < 2.6)]
_DEBRIS = [(V(-6.2, .25, 2.8), .55, .3), (V(5.8, .3, -2.9), .7, -.5), (V(7.4, .2, 3.6), .45, .9)]
_SHAFTS = [(V(_R.uniform(-14, 14), 28, _R.uniform(-14, 10)), _R.uniform(.8, 1.5), _R.uniform(0, 6)) for _ in range(7)]
_PALMS = []
for _x in np.arange(-84, 86, 4.6):
    _z = -95 + _R.uniform(-3, 3)
    _y = -1 + 4 * np.exp(-((_z + 95) / 14) ** 2) * (1 + .3 * np.sin(.08 * _x))
    _PALMS.append((V(_x + _R.uniform(-1.5, 1.5), _y - .3, _z), _R.uniform(5, 8.5), _R.uniform(-1.6, 1.6), _R.uniform(0, 6)))
_RAIN = _R.random((170, 4))
_FISH = _R.random((26, 3))


def torus(m, c, r, tube, k, R=np.eye(3), n=30):
    th = np.linspace(0, 2 * pi, 10)
    m.add(lathe(r + tube * np.cos(th), tube * np.sin(th), n) @ R.T + c, k)


def lifering(m, c, R):
    torus(m, c, .36, .085, 32, R)
    for j in range(4):
        a = j * pi / 2 + pi / 4
        m.box(c + R @ V(.36 * sin(a), 0, .36 * cos(a)), (.2, .2, .2), 31, R=R @ rot(a))


def palm(m, base, h, lean, ph):
    mid, top = base + V(lean * .3, h * .55, 0), base + V(lean, h, 0)
    m.rod(base, mid, .2, 22, n=6)
    m.rod(mid, top, .16, 22, n=6)
    for i in range(7):
        a = ph + i * 2 * pi / 7
        m.ball(top + V(1.4 * cos(a), -.45, 1.4 * sin(a)), (1.6, .1, .42), 23, R=rot(-a) @ roll(-.4), n=8, m=5)


def birds(m, t, c0, n=6):
    for i in range(n):
        c = c0 + V(((t * 1.6 + i * 7.3) % 60) - 30, 3 * sin(i * 2.1) + .4 * sin(t + i), 4 * cos(i * 1.7))
        f = .55 * sin(t * 7 + i * 1.9)
        for s in (-1, 1):
            m.box(c + V(.42 * s, .18 * sin(f) * s * s, 0), (.85, .04, .25), 35, R=roll(-s * f))


def far_ship(m, o, s=1.0):
    m.box(o, (9 * s, 1.6 * s, 2.4 * s), 35)
    m.box(o + V(-2.2 * s, 1.6 * s, 0), (2.6 * s, 1.8 * s, 2 * s), 31)
    m.rod(o + V(2 * s, .8 * s, 0), o + V(2 * s, 4.2 * s, 0), .12 * s, 35, n=6)


def rain(m, t, c, span=26, height=18):
    for i, (a, b, d, e) in enumerate(_RAIN):
        p = c + V((a - .5) * span, height * .5 - ((t * 15 + b * height) % height), (d - .5) * span)
        m.rod(p, p + V(.2, -1.1 - .6 * e, .05), .014, 42, n=4)


def moon(m, p, r):
    m.ball(p, (r, r, r), 79, n=20, m=14)


def light_shafts(m, t):
    d = _unit(V(.22, -1, .12))
    s = np.linspace(0, 1, 16)
    for base, w, ph in _SHAFTS:
        b = base + V(.8 * sin(t * .25 + ph), 0, 0)
        m.air.emit(b + np.outer(s * 27, d), w * (1 + .6 * s), .05 * (1 - .4 * s), 2, ph)


# --- upgraded sets (the old versions stay as _xxx0 and are called first) ---------------------------------------
_tug0, _seabed0, _interior0, _galley0, _bathroom0 = tug, seabed, interior, galley, bathroom
_chamber_out0, _chamber_in0, _deck_world0 = chamber_out, chamber_in, deck_world


def tug(m, o, R):
    _tug0(m, o, R)
    P = lambda v: o + R @ v  # noqa: E731
    lit = 34 if R[1, 1] > 0 else 35                                        # a capsized tug has no lights
    if lit == 35:
        for k in (-1.0, 0.4):
            m.box(P(V(k - 1, 2.6, 1.54)), (.84, .64, .05), 35, R=R)
    m.box(P(V(-1.3, 4.25, 0)), (2.4, 1.3, 2.7), 31, R=R)                  # wheelhouse
    m.box(P(V(-1.3, 4.95, 0)), (2.8, .18, 3.0), 35, R=R)
    for z in (-.75, 0, .75):
        m.box(P(V(-.08, 4.35, z)), (.05, .5, .5), lit, R=R)                 # wheelhouse windows (warm)
    for x in (-2.0, -1.3, -.6):
        m.box(P(V(x, 4.35, 1.36)), (.45, .45, .05), lit, R=R)
    m.rod(P(V(-3.0, 3.4, 0)), P(V(-3.25, 5.6, 0)), .38, 32, n=14)        # funnel
    m.rod(P(V(-3.22, 5.3, 0)), P(V(-3.27, 5.75, 0)), .4, 35, n=14)
    for z in (-1.3, 1.3):                                                  # towing A-frame at the stern
        m.rod(P(V(3.9, .8, z)), P(V(3.5, 3.4, z * .4)), .09, 32, n=8)
    m.rod(P(V(3.5, 3.4, -.55)), P(V(3.5, 3.4, .55)), .09, 32, n=8)
    m.rod(P(V(2.6, 1.2, -.8)), P(V(2.6, 1.2, .8)), .34, 35, n=14)        # winch drum
    for x in np.arange(-4.0, 4.3, .9):                                     # railing
        for z in (-1.68, 1.68):
            m.rod(P(V(x, 1.2, z)), P(V(x, 1.85, z)), .025, 31, n=5)
    for z in (-1.68, 1.68):
        m.rod(P(V(-4.0, 1.85, z)), P(V(4.1, 1.85, z)), .03, 31, n=5)
    for x in (-3.3, -1.6, .2, 2.0, 3.6):                                   # tyre fenders
        torus(m, P(V(x, .15, 1.78)), .26, .1, 35, R @ tilt(pi / 2), n=16)
    for x in (-3.8, 3.2):
        m.rod(P(V(x, .8, 1.1)), P(V(x, 1.35, 1.1)), .12, 35, n=8)          # bollards
    lifering(m, P(V(.3, 2.3, 1.56)), R @ tilt(pi / 2))
    m.ball(P(V(-.6, 6.3, 0)), (.1, .1, .1), 46 if lit == 34 else 35)      # masthead light
    m.box(P(V(-.6, 5.7, 0)), (.12, .1, 1.2), 35, R=R)                       # radar bar
    m.ball(P(V(-.4, 5.15, .9)), (.18, .15, .18), 48, R=R)                   # searchlight


def seabed(m, t):
    _seabed0(m, t)
    m.uniforms.update(uw=1.0)
    for p, s, R in _ROCKS:
        if p[0] > -3 and p[2] > -3 and np.hypot(p[0], p[2]) < 22:
            continue                                                        # keep the camera side clear
        m.ball(p, s, 22, R=R, n=16, m=10)
    for b, h, ph in _WEED:                                                  # sea grass swaying in the current
        for j in range(3):
            pts = [b + V(.18 * j, 0, .1 * j)]
            for u in range(1, 6):
                y = h * u / 5
                pts.append(b + V(.18 * j + .35 * (u / 5) ** 1.5 * sin(t * .9 + ph + j), y,
                                                .1 * j + .2 * (u / 5) ** 2 * cos(t * .7 + ph)))
            for a_, b_ in zip(pts, pts[1:]):
                m.rod(a_, b_, .028, 23, n=5)
    for p, s, a in _DEBRIS:                                                 # crates and a rope coil by the wreck
        m.box(p, (s, s, s), 44, R=rot(a) @ roll(.2))
    torus(m, V(-4.8, .12, -3.4), .5, .1, 31, n=20)
    for i, (a, b, c) in enumerate(_FISH):                                   # a small school circling the wreck
        ang = t * .35 + a * .9
        p = V(9.5 * cos(ang) + 1.5 * b, 7.5 + 1.5 * c + .3 * sin(t * 2 + i), 9.5 * sin(ang) + 1.5 * c)
        m.ball(p, (.22, .1, .06), 42, R=rot(-ang), n=8, m=5)
    light_shafts(m, t)


def interior(m, level, t, depth=7.0, width=7.0, back=True):
    _interior0(m, level, t, depth, width, back)
    m.uniforms.update(uw=2.0 if level < 4 else 1.0, wl=float(level))
    hw, hd = width / 2, depth / 2
    m.box(V(0, 3.92, 0), (width - .32, .06, depth - (.32 if back else 0)), 44)   # the old floor, now the ceiling
    for z in np.arange(-hd + .9, hd, 1.4):                                  # steel ribs on walls and ceiling
        for s in (-1, 1):
            m.box(V(s * (hw - .19), 2.3, z), (.1, 4, .16), 35)
        m.box(V(0, 3.86, z), (width - .3, .1, .16), 35)
    for i, (x, z) in enumerate(((-.62, -.55), (.55, -.85), (-.85, .2))):   # loose cables hanging into the water
        a = V(x * hw, 3.88, z * hd)
        sw = V(.06 * sin(t * .8 + i), 0, .05 * cos(t * .6 + i))
        m.rod(a, a + V(0, -.9, 0) + sw * .5, .022, 35, n=5)
        m.rod(a + V(0, -.9, 0) + sw * .5, V(a[0], min(level, 3.0) - .3, a[2]) + sw, .022, 35, n=5)
    if level < 4:
        bob = lambda i: .02 * sin(1.3 * t + i)  # noqa: E731
        m.box(V(-.42 * hw, level - .1 + bob(1), -.38 * hd), (.5, .42, .5), 44, R=rot(.5 + .05 * sin(t * .4)))  # crate
        m.rod(V(.5 * hw, level + bob(2), -.5 * hd), V(.5 * hw + .45, level + bob(2) + .02, -.5 * hd + .12), .06, 31, n=8)
        m.ball(V(-.66 * hw, level + bob(3), .2 * hd), (.38, .1, .26), 31, R=rot(.7))    # a floating pillow
        for i, (x, z, a) in enumerate(((.3, -.75, .3), (-.2, .45, 1.2), (.62, .2, 2.0))):   # papers
            m.box(V(x * hw, level + .012 + bob(i + 4) * .3, z * hd), (.3, .01, .4), 31, R=rot(a + .1 * sin(t * .3 + i)))
        for i in range(4):                                                  # drips from the ceiling
            u = (t * .55 + i * .27) % 1
            m.air.emit(V((-.5 + .33 * i) * hw, 3.85 - u * (3.85 - level), (.4 - .25 * i) * hd), .022, .7 * (1 - u * .5), 2, i)
    if width == 7.0 and depth == 7.0:                                       # the air-pocket cabin: furniture upside down
        tx, tz = -.52 * hw, -.72 * hd
        m.box(V(tx, 3.1, tz), (1.4, .08, .85), 44)                          # table hanging from the old floor
        for dx in (-.6, .6):
            for dz in (-.35, .35):
                m.rod(V(tx + dx, 3.1, tz + dz), V(tx + dx, 3.9, tz + dz), .04, 44, n=6)
        cx, cz = tx + 1.15, tz + .3
        m.box(V(cx, 3.45, cz), (.5, .06, .5), 44)                            # chair, upside down
        for dx in (-.22, .22):
            for dz in (-.22, .22):
                m.rod(V(cx + dx, 3.45, cz + dz), V(cx + dx, 3.9, cz + dz), .03, 44, n=5)
        m.box(V(cx, 3.05, cz - .24), (.5, .8, .05), 44)
        m.box(V(.45 * hw, 3.2, -hd + .35), (1.4, 1.4, .45), 35)              # locker
        m.ball(V(.45 * hw + .45, 2.9, -hd + .6), (.04, .04, .04), 48)
        m.ball(V(-hw + .17, 3.05, .3), (.04, .42, .42), 49)                  # porthole: sea behind the glass
        torus(m, V(-hw + .2, 3.05, .3), .44, .07, 48, roll(pi / 2), n=24)
        m.box(V(hw - .2, 3.2, -.5 * hd), (.08, 1.5, 1.1), 31)                # door with a brass handle
        m.ball(V(hw - .26, 2.85, -.5 * hd + .4), (.05, .05, .05), 48)
        m.air.snow(m.eye, t * .1, count=80, span=5)                         # dust in the air


def galley(m):
    _galley0(m)
    m.uniforms.update(tl=1.0)
    m.box(V(-4.0, 2.2, 0), (.2, 4.4, 6), 31)                                  # end wall
    m.box(V(0, 4.45, 0), (8, .15, 6), 44)                                     # ceiling
    m.ball(V(-3.88, 2.9, -.6), (.05, .42, .42), 34)                          # porthole: sunrise outside
    torus(m, V(-3.86, 2.9, -.6), .45, .07, 48, roll(pi / 2), n=24)
    for x in (-2.6, -1.0, .6, 2.2):                                           # shelf with pots, plates and cups
        m.box(V(x, 3.25, -2.38), (1.4, .06, .38), 44)
        m.ball(V(x - .35, 3.45, -2.36), (.2, .17, .2), 48)
        m.rod(V(x + .2, 3.29, -2.4), V(x + .2, 3.42, -2.4), .1, 31, n=10)
        m.rod(V(x + .45, 3.29, -2.4), V(x + .45, 3.42, -2.4), .1, 31, n=10)
    for i, x in enumerate((-.8, -.3, .2)):                                    # pans hanging on a rail
        m.rod(V(x, 4.35, -1.95), V(x, 3.75, -1.95), .015, 35, n=4)
        m.ball(V(x, 3.6, -1.95), (.2, .2, .05), 35)
    m.rod(V(-1.2, 4.35, -1.95), V(.6, 4.35, -1.95), .025, 48, n=5)
    m.rod(V(1.8, 4.4, .4), V(1.8, 3.7, .4), .015, 35, n=4)                    # warm lamp
    m.ball(V(1.8, 3.62, .4), (.13, .13, .13), 46)
    m.box(V(-3.2, 1.0, 1.6), (1.1, 2.0, 1.0), 31)                             # fridge
    m.box(V(-1.2, .75, 1.6), (1.6, .08, .9), 44)                              # table
    for dx in (-.65, .65):
        m.rod(V(-1.2 + dx, 0, 1.6), V(-1.2 + dx, .72, 1.6), .04, 44, n=5)


def bathroom(m):
    _bathroom0(m)
    m.uniforms.update(tl=1.0)
    m.box(V(0, 4.65, 0), (4.4, .15, 4.4), 31)
    m.rod(V(.8, 4.6, .4), V(.8, 4.0, .4), .015, 35, n=4)                      # bare bulb
    m.ball(V(.8, 3.92, .4), (.11, .13, .11), 46)
    m.ball(V(-1.1, 3.4, -1.98), (.36, .36, .04), 35)                          # porthole, dark night outside
    torus(m, V(-1.1, 3.4, -1.96), .38, .06, 48, tilt(pi / 2), n=24)
    m.rod(V(-1.98, 2.3, -1.2), V(-1.98, 2.3, .4), .03, 48, n=6)               # towel rail + towel
    m.box(V(-1.95, 1.95, -.4), (.06, .7, .7), 30)
    for z in (-1.6, -1.45):                                                    # pipes
        m.rod(V(-1.96, 0, z), V(-1.96, 4.6, z), .04, 48, n=6)


def chamber_out(m, t):
    _chamber_out0(m, t)
    m.box(V(-5.2, 1.35, -3.2), (5.5, 2.7, 2.4), 32)                            # container on the deck
    m.rod(V(-6.2, 0, -1.4), V(-2.5, 7.5, -.5), .16, 32, n=10)                 # deck crane
    m.rod(V(-2.5, 7.5, -.5), V(-2.5, 2.8, -.5), .02, 35, n=4)
    for i in range(5):                                                         # gas bottles
        m.rod(V(5.4 + .38 * i, 0, -3.8), V(5.4 + .38 * i, 1.5, -3.8), .16, 31 if i % 2 else 35, n=10)
    torus(m, V(-1.6, .12, 3.2), .55, .12, 35, n=20)                           # hose coil
    for x in np.arange(-7.5, 8, 1.2):
        m.rod(V(x, .7, -4.7), V(x, 1.3, -4.7), .03, 31, n=5)
    m.rod(V(-7.5, 1.3, -4.7), V(7.5, 1.3, -4.7), .035, 31, n=5)
    lifering(m, V(1.0, 1.0, -4.55), tilt(pi / 2))
    birds(m, t, V(0, 15, -22))


def chamber_in(m):
    _chamber_in0(m)
    for z in (-1.4, -1.1):
        m.rod(V(-2.4, 3.0, z), V(2.4, 3.0, z), .045, 48, n=6)
    for x in (.9, 1.4):
        m.ball(V(x, 2.4, -1.78), (.16, .16, .05), 48)
        m.ball(V(x, 2.4, -1.75), (.12, .12, .03), 31)
    m.rod(V(-.6, 3.1, -.2), V(-.6, 2.75, -.2), .015, 35, n=4)
    m.ball(V(-.6, 2.68, -.2), (.1, .12, .1), 46)
    m.box(V(-.9, .96, -1.3), (1.2, .1, .85), 30)                               # blanket


def deck_world(m, t, light_sea=.4):
    _deck_world0(m, t, light_sea)
    for p in _PALMS:
        palm(m, *p)
    far_ship(m, V(-38, -.2, -58), 1.4)
    far_ship(m, V(52, -.2, -74), 1.8)
    birds(m, t, V(-4, 13, -18))


# shots that are under water but draw no sea bed
_UW = {"sinking": 1.0, "divers": 1.0, "ascend": 1.0}
_animate_v1 = animate
_FAR = dict(alive=-1.0, name=-1.0, coast=-1.0, storm=-1.8, flip=-1.8, surface=-1.0, day1=-1.0, day2=-1.0, twist=-1.0,
            becamediver=-1.0, chamber=-3.95)


def animate(m, t):
    s = m.shot
    m.uniforms.update(uw=_UW.get(s, 0.0), wl=0.0, tl=0.0)
    _animate_v1(m, t)
    if m.uniforms["uw"] == 1.0:
        m.ball(m.eye, (70, 70, 70), 78, n=28, m=18)                          # underwater backdrop, no sky streaks
    if s in _FAR:
        m.box(V(0, _FAR[s], 0), (900, .1, 900), 49)                           # open sea to the horizon
    if s in ("sinking", "divers", "ascend"):
        light_shafts(m, t)
    if s in ("storm", "flip"):
        rain(m, t, V(4, 6, 4))
        moon(m, V(-30, 13, -40), 3.2)
    elif s == "day2":
        moon(m, V(-14, 20, -48), 3.4)
        far_ship(m, V(30, -.2, -60), 1.6)
    elif s in ("day1", "surface"):
        birds(m, t, V(0, 9, -14), n=5)
        far_ship(m, V(-26, -.2, -60), 1.5)


def world(m):
    pass


# ---------------------------------------------------------------- time warp to a new voice take
# Everything above is written in the time of the first Qwen take (100.9 s). warp.json holds [old, new] pairs from the
# word timings of both takes; shots, camera keys, cues and the animation clock follow the new voice.
import json as _json, os as _os
_WF = _os.path.join(_os.path.dirname(_os.path.abspath(__file__)), "warp.json")
CUES = [(17.4, "rumble"), (17.75, "crack"), (23.3, "thump"), (55.7, "chime"), (68.3, "chime"), (69.6, "chime")]
LENGTH = _LEN
_animate = animate
if _os.path.exists(_WF):
    _P = np.array(_json.load(open(_WF)))
    W = lambda t: float(np.interp(t, _P[:, 0], _P[:, 1]))
    Winv = lambda t: float(np.interp(t, _P[:, 1], _P[:, 0]))
    def _wshot(o):
        k = [(W(r[0]),) + tuple(r[1:]) for r in o.keys]
        return Shot(o.name, W(o.start), k, light=o.light, shadow=o.shadow, sd=o.sd, rim=o.rim,
                    fast=tuple((W(a), W(b)) for a, b in o.fast), rush=tuple((W(a), W(b)) for a, b in o.rush))
    SHOTS[:] = [_wshot(o) for o in SHOTS]
    CUES = [(W(t), n) for t, n in CUES]
    LENGTH = round(float(_P[-1, 1]), 2)
    def animate(m, t):
        return _animate(m, Winv(t))

scene = Scene(length=LENGTH, fps=30, shots=SHOTS, world=world, animate=animate, cast=(harrison, okdiver, diver),
              cues=CUES, music=0, shader=SHADER)
