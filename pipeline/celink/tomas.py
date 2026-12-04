"""Tomas, the old lighthouse keeper. Own design: navy knit cap, white beard, long nose, yellow oilskin, cream sweater."""
import numpy as np
from kit import shape, line, ink, blob, hatch, clipped, ellipse, cr, path, paint

SKIN, SKIN_SH, BLUSH = (238, 152, 128), (206, 112, 100), (222, 92, 90)
BEARD, BEARD_SH = (242, 236, 224), (190, 184, 184)
CAP, CAP_SH = (48, 58, 100), (30, 36, 70)
COAT, COAT_SH, COAT_HI = (234, 186, 62), (184, 124, 44), (250, 214, 110)
SWEAT, SWEAT_SH = (236, 226, 202), (196, 182, 160)
TROUS, BOOT = (54, 60, 86), (40, 32, 38)


def head(c, blink=0.0, look=(0, 0), mouth=0.0, seed=0, light=1.0):
    """3/4 view facing right, head centre at (0, 0), about 240 units wide. light: 1 = lit from the right."""
    s = seed
    # ear (behind face)
    shape(c, [(-92, 0), (-104, -18), (-112, 6), (-104, 30), (-88, 30)], SKIN, 3, s + 1)
    line(c, [(-100, -6), (-106, 8), (-98, 20)], 1.8, s + 2)
    # face
    F = shape(c, [(-90, -60), (-40, -95), (40, -92), (92, -58), (104, -5), (98, 40), (74, 86), (30, 112),
                  (-25, 104), (-70, 74), (-94, 22)], SKIN, 3.4, s + 3)
    clipped(c, F)  # shade band on the side away from the lamp
    blob(c, [(-100, -80), (-40, -70), (-62, 0), (-50, 70), (-20, 120), (-110, 120)], SKIN_SH)
    # cheek blush with red hatching
    blob(c, [(22, 10), (52, 0), (70, 22), (55, 46), (26, 42)], BLUSH, 120)
    hatch(c, F, (20, 6, 72, 46), ang=1.1, gap=7, ln=10, w=1.4, color=(170, 50, 54), a=170, seed=s + 4)
    blob(c, [(-62, 12), (-44, 4), (-36, 24), (-52, 38)], BLUSH, 90)
    c.restore()
    # wrinkles
    line(c, [(70, -38), (84, -30), (94, -34)], 1.6, s + 5)
    line(c, [(72, -26), (86, -18), (96, -20)], 1.4, s + 6)
    line(c, [(-8, -42), (6, -50), (18, -48)], 1.5, s + 7)
    # eyes: small dark dots under heavy lids
    ex, ey = look
    for (x, y, r, k) in ((10, -20, 7.5, 0), (64, -22, 6.5, 1)):
        if blink < 0.7:
            ellipse(c, x + ex, y + ey + blink * 4, r * 0.85, r * (1 - blink), (30, 22, 26))
            ellipse(c, x + ex + 2.2, y + ey - 2.2, 1.8, 1.8, (255, 250, 240))
        line(c, [(x - 13, y - 6 + blink * 8), (x, y - 11 + blink * 9), (x + 12, y - 7 + blink * 8)], 2.6, s + 10 + k)
    # bushy white brows
    shape(c, [(-12, -42), (8, -56), (32, -50), (30, -38), (6, -40)], BEARD, 2.2, s + 12)
    shape(c, [(48, -44), (70, -56), (90, -46), (86, -36), (64, -38)], BEARD, 2.2, s + 13)
    # moustache + beard
    B = shape(c, [(-62, 30), (-40, 44), (-14, 34), (20, 50), (54, 46), (88, 40), (100, 30), (98, 70), (84, 120),
                  (50, 162), (10, 176), (-30, 160), (-58, 118), (-70, 70)], BEARD, 3.2, s + 14)
    clipped(c, B)
    blob(c, [(-80, 40), (-40, 60), (-30, 120), (0, 190), (-90, 190)], BEARD_SH, 200)
    for i in range(9):  # beard texture strokes
        x = -46 + i * 15
        line(c, [(x, 80 + (i % 3) * 8), (x + 4, 110 + (i % 2) * 12), (x + 2, 140)], 1.4, s + 20 + i, a=150)
    c.restore()
    # mouth (opens for speech)
    m = mouth
    if m > 0.05:
        shape(c, [(24, 76), (44, 72 - m * 3), (60, 76), (46, 76 + m * 16), (32, 76 + m * 14)], (120, 40, 46), 2, s + 30)
    else:
        line(c, [(26, 78), (42, 82), (58, 78)], 2.4, s + 30)
    shape(c, [(-4, 58), (22, 50), (48, 58), (70, 52), (98, 58), (106, 74), (80, 80), (54, 74), (30, 80), (2, 78)],
          BEARD, 2.6, s + 31)
    # long nose: filled, outlined only on the outer contour (no line down the cheek side)
    NP = [(36, -22), (54, -6), (78, 14), (100, 30), (106, 46), (94, 60), (70, 60), (50, 50), (36, 30)]
    N = shape(c, NP, SKIN, 0, s + 32, outline=False)
    clipped(c, N)
    blob(c, [(30, 24), (60, 50), (96, 66), (60, 76), (24, 56)], SKIN_SH, 230)
    ellipse(c, 92, 32, 9, 5, (255, 222, 204), 170)
    c.restore()
    line(c, [(36, -22), (54, -6), (78, 14), (100, 30), (106, 46), (94, 60), (70, 60), (54, 52)], 3.2, s + 33)
    line(c, [(62, 50), (72, 46), (80, 52)], 2, s + 34)
    # knit cap
    K = shape(c, [(-104, -36), (-98, -110), (-50, -158), (20, -168), (82, -142), (112, -90), (112, -40),
                  (60, -52), (0, -58), (-60, -50)], CAP, 3.4, s + 40)
    clipped(c, K)
    blob(c, [(-120, -120), (-60, -150), (-70, -60), (-120, -30)], CAP_SH)
    for i in range(10):
        x = -88 + i * 20
        line(c, [(x, -60), (x + 2, -100), (x + 6, -150)], 1.5, s + 41 + i, a=170)
    c.restore()
    # fold band
    shape(c, [(-108, -40), (-100, -80), (0, -92), (110, -84), (116, -40), (60, -50), (0, -56), (-60, -48)],
          CAP, 3.2, s + 55)
    for i in range(11):
        x = -96 + i * 20
        line(c, [(x, -48), (x + 2, -84)], 1.4, s + 56 + i, a=150)


def bust(c, t, blink=0.0, look=(0, 0), mouth=0.0, seed=0):
    """Head + shoulders in an oilskin coat, bust centre at (0, 0) = chin level."""
    s = seed
    # coat body
    Cb = shape(c, [(-250, 120), (-210, 40), (-120, 0), (-40, 10), (40, 10), (130, 0), (220, 40), (260, 140),
                   (290, 420), (-280, 420)], COAT, 3.6, s + 100)
    clipped(c, Cb)
    blob(c, [(-300, 60), (-180, 40), (-120, 200), (-150, 430), (-310, 430)], COAT_SH)
    blob(c, [(150, 40), (230, 60), (262, 200), (230, 220)], COAT_HI, 160)
    c.restore()
    # sweater roll neck
    shape(c, [(-90, 10), (-60, -10), (60, -10), (100, 10), (92, 70), (0, 84), (-84, 70)], SWEAT, 3, s + 101)
    for i in range(7):
        line(c, [(-70 + i * 24, 0), (-68 + i * 24, 70)], 1.3, s + 102 + i, a=140)
    # lapels
    shape(c, [(-120, 6), (-90, 10), (-60, 120), (-80, 260), (-140, 120)], COAT, 3, s + 110)
    shape(c, [(118, 6), (96, 10), (64, 120), (80, 260), (142, 120)], COAT, 3, s + 111)
    line(c, [(-170, 160), (-200, 300)], 2, s + 112, a=160)
    line(c, [(180, 170), (210, 300)], 2, s + 113, a=160)
    c.save()
    c.translate(0, -150)
    head(c, blink, look, mouth, s)
    c.restore()


def limb(c, pts, w0, w1, fill, seed, outline=3):
    """Tapered tube along a bent path (sleeve, leg)."""
    S = cr(pts, closed=False, n=10)
    d = np.gradient(S, axis=0)
    n = np.stack([-d[:, 1], d[:, 0]], 1)
    n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-9
    w = np.linspace(w0, w1, len(S))[:, None] / 2
    poly = np.vstack([S + n * w, (S - n * w)[::-1]])
    c.drawPath(path(poly), paint(fill))
    ink(c, poly, outline, closed=True, seed=seed)
    return poly


def hand(c, x, y, ang, sc=1.0, seed=0, grip=True):
    """Small mitten-free hand: palm + 4 bent fingers + thumb, gripping a rail at (x, y)."""
    c.save()
    c.translate(x, y)
    c.rotate(ang)
    c.scale(sc, sc)
    shape(c, [(-10, -14), (12, -16), (20, 0), (12, 14), (-10, 12)], SKIN, 2.2, seed)
    for i in range(4):
        yy = -11 + i * 7.5
        shape(c, [(14, yy - 3), (26, yy - 4), (30, yy + 1), (26, yy + 5), (14, yy + 3)], SKIN, 1.8, seed + i + 1)
    shape(c, [(-4, -14), (6, -24), (14, -24), (12, -16)], SKIN, 1.8, seed + 9)
    c.restore()


def full(c, phase, seed=0, lit=True):
    """Full body climbing stairs, facing right, feet at (0, 0), height about 520 units. phase: step cycle 0..1."""
    s = seed
    a = 2 * np.pi * phase
    lift = 0.5 + 0.5 * np.sin(a)
    # back leg / front leg (stair climbing: knees lift alternately)
    for k, ph in ((0, a + np.pi), (1, a)):
        up = 0.5 + 0.5 * np.sin(ph)
        hip = (8 + k * 6, -250)
        knee = (40 + 40 * up, -150 - 40 * up)
        foot = (30 + 50 * up, -10 - 50 * up)
        col = (44, 50, 74) if k == 0 else TROUS
        limb(c, [hip, knee, foot], 54, 40, col, s + 200 + k)
        shape(c, [(foot[0] - 22, foot[1] - 20), (foot[0] + 34, foot[1] - 18), (foot[0] + 40, foot[1] + 6),
                  (foot[0] - 24, foot[1] + 8)], BOOT, 2.6, s + 205 + k)
    bob = -6 * lift
    c.save()
    c.translate(0, bob)
    # back arm on the rail
    limb(c, [(-10, -400), (-40, -320), (20, -280)], 46, 34, COAT_SH, s + 210)
    # torso (coat)
    T = shape(c, [(-62, -430), (40, -440), (78, -380), (88, -250), (96, -170), (-70, -170), (-74, -300)],
              COAT, 3.2, s + 211)
    clipped(c, T)
    blob(c, [(-90, -450), (-20, -440), (-40, -160), (-100, -160)], COAT_SH)
    c.restore()
    line(c, [(10, -420), (20, -180)], 2, s + 212, a=180)
    # front arm holding a lantern
    limb(c, [(30, -410), (80, -330), (120, -300)], 44, 34, COAT, s + 213)
    c.save()
    c.translate(0, -460)
    c.scale(0.62, 0.62)
    head(c, 0, (0, 0), 0, s)
    c.restore()
    c.restore()
    return (130, -290 + bob)  # where the lantern hangs
