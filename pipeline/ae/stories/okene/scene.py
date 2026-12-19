"""Day 5 style test: Harrison Okene (tug capsize, air pocket, the diver's hand)."""
from math import sin, cos, pi
import numpy as np
from engine.scene import Scene
from engine.camera import Shot
from engine.characters import CharacterSpec, pose
from engine.animation import gesture, turn
from engine.core import V, rot, roll, tilt, ease, sat

harrison = CharacterSpec("Harrison", "plain", skin="#9a6440", body="#f2efe6", clothes="#f2efe6",
                         hair="#1d1512", cheek="#b8624a", ratio=1.05, band=(1.01, 1.09), expression="neutral")
diver = CharacterSpec("Diver", "plain", skin="#f0c9a6", body="#26303d", clothes="#e7a03a",
                      hair="#2a2018", ratio=1.05, band=(1.01, 1.09), expression="determined")

def sea(m, t, y0=0.0, span=40, n=70, amp=0.35, cx=0.0, cz=0.0):
    a = np.linspace(-span, span, n)
    x, z = np.meshgrid(a + cx, a + cz)
    y = y0 + amp * (np.sin(.35 * x + 1.3 * t) + .6 * np.sin(.52 * z - 1.1 * t + 1.7 * np.sin(.11 * x)))
    m.add(np.stack((x, y, z), 2), 49)

def tug(m, o, R):
    P = lambda v: o + R @ v
    m.box(P(V(0, 0, 0)), (9, 1.6, 3.4), 32, R=R)          # red hull
    m.box(P(V(0, 1.0, 0)), (9.2, .4, 3.6), 35, R=R)       # navy rail band
    m.box(P(V(-1, 2.3, 0)), (4.2, 2.2, 3.0), 31, R=R)     # cream cabin
    m.box(P(V(-1, 3.5, 0)), (4.6, .25, 3.4), 35, R=R)     # roof
    for k in (-1.0, 0.4):
        m.box(P(V(k - 1, 2.6, 1.52)), (.8, .6, .05), 34, R=R)   # lit windows
    m.rod(P(V(-.6, 3.6, 0)), P(V(-.6, 6.2, 0)), .07, 35, n=10)  # mast

def hair(m, h, H):
    m.ball(h + H @ V(0, .3, -.06), (.49, .26, .49), 8, R=H)     # short dark hair
    for s in (-1, 1):
        m.ball(h + H @ V(.43 * s, .12, -.1), (.1, .2, .2), 8, R=H)

def world(m):
    pass

def cabin(m):
    m.box(V(0, 4.1, 0), (7, .3, 7), 35)                      # ceiling (the upside-down floor)
    for s in (-1, 1):
        m.box(V(3.4 * s, 2.3, 0), (.3, 4, 7), 35)
    m.box(V(0, 2.3, -3.4), (7, 4, .3), 25)

def pocket(m, t, face="sad"):
    bob = .03 * sin(1.7 * t)
    h, H = pose(m, t, harrison, V(0, -.08 + bob, 0), yaw=.35, nod=-.18 + .05 * sin(.9 * t),
                turn=.25 * sin(.6 * t), id="harrison", expression="blink" if 1.2 < t < 1.32 else face)
    hair(m, h, H)
    sea(m, t * .3, y0=2.33, span=4, n=40, amp=.025)
    m.air.emit(V(.8, 2.4, .6), .05, .4, 2, 3)

def animate(m, t):
    if t < 2.1:                                             # "trapped at the bottom of the sea": the air pocket
        cabin(m); pocket(m, t)
    elif t < 4.0:                                           # "for almost three days": the tug rolls and sinks
        u = t - 2.1
        ang = 1.2 + ease(0, 1, sat(u / 1.2)) * 1.6
        o = V(0, -.6 - 2.2 * ease(0, 1, sat((u - .5) / 1.4)), 0)
        tug(m, o, roll(ang))
        sea(m, t, amp=.45)
        for i in range(10):
            m.air.emit(V(-3 + .7 * i, .2, 1.5 * sin(i)), .25, .5, 2, i)
    elif t < 6.0:                                           # "and he came back up alive": the hand grab
        cabin(m)
        g = ease(0, 1, sat((t - 4.1) / 1.2))
        hand = V(.75, 2.4, .55)
        h, H = pose(m, t, harrison, V(-.3, -.08, 0), yaw=.9, nod=-.1, id="harrison",
                    hands=(None, hand + V(-.1 * (1 - g), -.4 * (1 - g), 0)),
                    expression="surprised" if t > 5.0 else "sad")
        hair(m, h, H)
        d0 = V(1.75, -.5 - .5 * (1 - g), .55) + V(.6, 0, 0) * (1 - g)
        dh, DH = pose(m, t, diver, d0, yaw=-2.1, lean=.3, id="diver", hands=(hand + V(.08, 0, 0), None))
        m.ball(dh, (.58, .58, .58), 48)                       # brass helmet
        m.ball(dh + DH @ V(0, 0, .45), (.32, .32, .12), 34)  # helmet window glow
        m.ball(dh + DH @ V(.4, -.5, .4), (.16, .16, .16), 46)  # torch
        m.air.emit(dh + DH @ V(.4, -.5, .7), .35, .35, 2, 9)
        sea(m, t * .3, y0=2.33, span=4, n=40, amp=.025)
        for i in range(6):
            m.air.emit(dh + V(.1 * sin(i), .3 + ((t * .8 + i / 6) % 1) * 1.6, 0), .04, .5, 2, i)
    else:                                                   # "Harrison Okene, a cook on a tugboat": on deck at dawn
        heave = .18 * sin(1.3 * t)
        R = roll(.05 * sin(1.1 * t))
        o = V(0, -.2 + heave, 0)
        tug(m, o, R)
        sea(m, t, amp=.4)
        h, H = pose(m, t, harrison, o + R @ V(2.6, .8, .5), yaw=.5, turn=.2 * sin(.8 * t), nod=.05 * sin(2 * t),
                    id="harrison_deck", expression="smile")
        hair(m, h, H)

P = Shot("pocket", 0, [(0, (1.7, 3.0, 2.9), (0, 2.45, 0), 40), (2.1, (1.4, 2.9, 2.5), (0, 2.45, 0), 36)],
         light="night", shadow=((0, 2, 0), 6), sd=.4)
S = Shot("sink", 2.1, [(2.1, (13, 4.5, 15), (0, .6, 0), 44), (4.0, (11, 3.4, 13), (0, -.4, 0), 46)],
         light="dusk", shadow=((0, 0, 0), 16), sd=.3)
C = Shot("hand", 4.0, [(4.0, (2.9, 3.1, 2.1), (-.1, 2.3, .05), 46), (6.0, (2.6, 2.95, 1.8), (0, 2.3, .1), 42)],
         light="night", shadow=((0, 2, 0), 6), sd=.4)
D = Shot("deck", 6.0, [(6.0, (6.6, 3.4, 6.2), (2.6, 2.4, .5), 40), (8.3, (7.4, 3.6, 7.4), (2.4, 2.3, .4), 44)],
         light="dawn", shadow=((0, 0, 0), 12), sd=.35)
W = Shot("tug", 8.3, [(8.3, (14, 5, 16), (0, 1.2, 0), 44), (10.7, (12, 4.2, 15.5), (-1, 1.0, 0), 42)],
         light="dawn", shadow=((0, 0, 0), 16), sd=.35)

scene = Scene(length=10.7, fps=30, shots=[P, S, C, D, W], world=world, animate=animate, cast=(harrison, diver),
              cues=[(2.3, "rumble"), (2.9, "crack"), (4.6, "chime")], music=0)
