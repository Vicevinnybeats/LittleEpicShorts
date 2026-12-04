"""Lighthouse hook test (first line, ~8.4 s) drawn fully in code.

usage: python pipeline/celink/hook.py OUTDIR [--half]
writes OUTDIR/frames/%04d.png
"""
import sys
import pathlib
import numpy as np
import cv2
import skia
import kit
from kit import shape, line, blob, ellipse, radial, vgrad, clipped, hatch, ease, ease_io, W, H, FPS
import tomas

NIGHT_TOP, NIGHT_BOT = (28, 30, 74), (88, 62, 120)
STONE, STONE_SH, STONE_LN = (96, 92, 140), (64, 60, 104), (50, 44, 84)
WARM = (255, 196, 110)
T1, T2, T3, END = 2.7, 5.4, 5.4, 8.6   # beat boundaries (s)


# ---------------------------------------------------------------- beat 1: close-up climbing
def wall(c, x0, y0, x1, y1, seed=0, bw=150, bh=70):
    c.drawRect(skia.Rect(x0, y0, x1, y1), kit.paint(STONE))
    rng = np.random.default_rng(seed)
    for r, y in enumerate(np.arange(y0, y1, bh)):
        off = (r % 2) * bw / 2
        line(c, [(x0, y), ((x0 + x1) / 2, y + rng.uniform(-2, 2)), (x1, y)], 2.2, seed + r, taper=False, a=200, color=STONE_LN)
        for x in np.arange(x0 - off, x1, bw):
            line(c, [(x, y + 4), (x + rng.uniform(-2, 2), y + bh - 4)], 2, seed + r * 31 + int(x), a=190, color=STONE_LN)
            if rng.random() < .3:
                blob(c, [(x + 10, y + 10), (x + bw - 14, y + 12), (x + bw - 20, y + bh - 14), (x + 14, y + bh - 10)], STONE_SH, 140)


def beat1(f, t):
    c = f.c
    u = t / T1
    step = np.sin(2 * np.pi * t * 1.4)
    f.screen()
    vgrad(c, (0, 0, W, H), (70, 66, 120), (40, 36, 80))
    # parallax wall (slow) moving down as he climbs
    f.cam(540, 960 - 220 * u, 1.0)
    wall(c, -200, -400, 1300, 2400, 3)
    # rail in the foreground moving faster (diagonal)
    f.cam(540, 960 - 520 * u, 1.0)
    for k in range(0, 3):
        y = 900 + k * 900
        kit.ink(c, kit.cr([(-100, y + 420), (540, y + 120), (1200, y - 200)], False), 22, seed=k, taper=False, color=(34, 26, 44))
        for bx in (120, 520, 920):
            by = y + 420 - (bx + 100) * 620 / 1300
            line(c, [(bx, by), (bx, by + 700)], 10, k * 7 + bx, taper=False, color=(34, 26, 44))
    # Tomas bust, slow push in, step bob
    f.cam(0, 0, 1.0)
    f.c.resetMatrix()
    c.translate(W / 2 - 60, 1420 + 14 * step - 60 * u)
    z = 2.05 + 0.35 * ease_io(u)
    c.scale(z, z)
    blink = max(0, 1 - abs(t - 1.6) / 0.08)
    tomas.bust(c, t, blink=blink, look=(4, -2))
    # light: dim the scene, warm lantern glow from lower right
    f.screen()
    c.drawRect(skia.Rect(0, 0, W, H), skia.Paint(Color=kit.col((176, 164, 228)), BlendMode=skia.BlendMode.kMultiply))
    radial(c, W * 0.95, H * 0.82 + 20 * step, 1200, WARM, 170)
    radial(c, W * 0.95, H * 0.82, 380, (255, 230, 170), 150)


# ---------------------------------------------------------------- beat 2: the spiral stairs, tilt up
def beat2(f, t):
    c = f.c
    u = (t - T1) / (T2 - T1)
    f.screen()
    vgrad(c, (0, 0, W, H), (30, 28, 64), (60, 50, 100))
    pos = 0.3 + 3.2 * u
    camy = 3900 - pos * 190 - 330
    f.cam(540, camy, 0.95 - 0.12 * ease_io(u))
    # tower cutaway: two walls, zig-zag stairs
    wall(c, -300, -1200, 160, 4200, 9, 120, 60)
    wall(c, 920, -1200, 1380, 4200, 10, 120, 60)
    c.drawRect(skia.Rect(160, -1200, 920, 4200), kit.paint((46, 42, 86)))
    n = 22
    for i in range(n):
        y = 3900 - i * 190
        left = i % 2 == 0
        x0, x1 = (160, 700) if left else (380, 920)
        for j in range(5):
            sx = x0 + j * (x1 - x0) / 5 if left else x1 - (j + 1) * (x1 - x0) / 5
            sy = y - j * 36
            shape(c, [(sx, sy), (sx + (x1 - x0) / 5, sy), (sx + (x1 - x0) / 5, sy + 22), (sx, sy + 34)], (120, 108, 160), 2.6, i * 10 + j, n=1)
        line(c, [(x0, y - 70), (x1, y - 70 - 180)] if left else [(x1, y - 70), (x0, y - 70 - 180)], 6, i, taper=False, color=(26, 22, 40))
    # Tomas climbing: position along the stairs
    i = int(pos)
    fr = pos - i
    y = 3900 - i * 190
    left = i % 2 == 0
    x = 160 + fr * 540 if left else 920 - fr * 540
    yy = y - fr * 180
    c.save()
    c.translate(x, yy)
    c.scale(0.8 if left else -0.8, 0.8)
    lx, ly = tomas.full(c, (t * 1.6) % 1)
    c.restore()
    lamp = (x + (lx if left else -lx) * .8, yy + ly * .8)
    # step counter, small title card like a chapter mark
    f.screen()
    c.drawRect(skia.Rect(0, 0, W, H), skia.Paint(Color=kit.col((160, 150, 220)), BlendMode=skia.BlendMode.kMultiply))
    f.cam(540, camy, 0.95 - 0.12 * ease_io(u))
    radial(c, lamp[0], lamp[1], 900, WARM, 210)
    radial(c, lamp[0], lamp[1], 160, (255, 236, 190), 230)
    ellipse(c, lamp[0], lamp[1], 16, 22, (255, 240, 200))
    return int(min(112, 4 + u * 108))


# ---------------------------------------------------------------- beat 3: the light comes on, pull back to the empty jetty
def lighthouse(c, on, ang, t):
    # rock
    shape(c, [(160, 1250), (300, 1120), (480, 1090), (700, 1110), (880, 1180), (1000, 1290), (60, 1300)], (34, 30, 50), 3.4, 70)
    blob(c, [(300, 1140), (480, 1110), (560, 1180), (380, 1200)], (60, 54, 84), 200)
    # keeper's cottage
    shape(c, [(610, 1110), (790, 1110), (790, 990), (610, 990)], (232, 226, 214), 3, 71, n=1)
    shape(c, [(590, 1000), (700, 920), (812, 1000)], (176, 52, 56), 3, 72, n=1)
    for wx in (640, 730):
        shape(c, [(wx, 1030), (wx + 34, 1030), (wx + 34, 1070), (wx, 1070)], (255, 214, 120) if on > .5 else (60, 60, 90), 2, wx, n=1)
    # tower (tapered, white with red band)
    T = shape(c, [(400, 1120), (590, 1120), (566, 540), (424, 540)], (238, 234, 226), 3.6, 73, n=1)
    clipped(c, T)
    c.drawRect(skia.Rect(380, 700, 610, 820), kit.paint((190, 52, 58)))
    c.drawRect(skia.Rect(380, 540, 450, 1130), kit.paint((200, 196, 210)))
    c.restore()
    line(c, [(410, 700), (582, 700)], 2.4, 74, taper=False)
    line(c, [(404, 820), (586, 820)], 2.4, 75, taper=False)
    shape(c, [(474, 960), (514, 960), (514, 1010), (474, 1010)], (60, 60, 90), 2, 76, n=1)
    # gallery + lamp room
    shape(c, [(392, 548), (598, 548), (598, 520), (392, 520)], (40, 36, 56), 2.6, 77, n=1)
    glass = (255, 234, 160) if on > .5 else (70, 76, 110)
    shape(c, [(430, 520), (560, 520), (560, 440), (430, 440)], glass, 3, 78, n=1)
    for x in (465, 495, 525):
        line(c, [(x, 520), (x, 440)], 2.4, x, taper=False)
    shape(c, [(418, 446), (495, 380), (572, 446)], (40, 36, 56), 3, 79, n=1)
    return (495, 480)


def sea(c, t, y0=1180, seed=0):
    vgrad(c, (-2000, y0, 3200, 3600), (34, 40, 86), (18, 20, 48))
    rng = np.random.default_rng(seed)
    for k in range(70):
        x = rng.uniform(-1500, 2600)
        y = y0 + 20 + (k % 14) * 70 + rng.uniform(0, 40)
        dx = 30 * np.sin(t * 1.3 + k)
        L = rng.uniform(60, 160) * (1 + (y - y0) / 600)
        line(c, [(x + dx, y), (x + dx + L / 2, y - 8), (x + dx + L, y)], 2.6 + (y - y0) / 300, k, color=(120, 140, 200), a=170)
    # foam on the rock
    for k in range(12):
        a = t * 2 + k
        x = 80 + k * 80
        y = 1270 + 12 * np.sin(a)
        blob(c, [(x - 40, y), (x, y - 26 - 8 * np.sin(a * 1.7)), (x + 40, y), (x, y + 10)], (220, 226, 240), 220)


def jetty(c, t):
    # foreground planks and a post with a coiled rope; no boat tied to it
    shape(c, [(-200, 2400), (1300, 2400), (1300, 1620), (-200, 1700)], (98, 70, 66), 3.6, 90, n=1)
    for i in range(9):
        y = 1700 + i * 90
        line(c, [(-200, y), (1300, y - 80 + i * 4)], 3, 91 + i, taper=False, color=(44, 30, 36))
    blob(c, [(-200, 1700), (1300, 1620), (1300, 1700), (-200, 1800)], (140, 104, 92), 160)
    P = shape(c, [(760, 1300), (880, 1300), (890, 1880), (750, 1890)], (90, 62, 58), 3.6, 95, n=1)
    clipped(c, P)
    blob(c, [(740, 1280), (790, 1280), (800, 1900), (740, 1900)], (64, 44, 46))
    c.restore()
    shape(c, [(750, 1310), (890, 1310), (880, 1280), (760, 1280)], (120, 86, 78), 3, 96, n=1)
    for k in range(4):  # rope coil
        kit.ink(c, kit.cr([(740, 1430 + k * 22), (820, 1460 + k * 22), (900, 1430 + k * 22)], False), 14, seed=97 + k, taper=False, color=(206, 170, 112))
        kit.ink(c, kit.cr([(740, 1430 + k * 22), (820, 1460 + k * 22), (900, 1430 + k * 22)], False), 3, seed=99 + k, taper=False, color=(60, 40, 30))
    # loose rope end hanging into the water, swaying
    sw = 14 * np.sin(t * 1.6)
    kit.ink(c, kit.cr([(890, 1480), (960 + sw, 1600), (930 + sw * 1.6, 1760), (980 + sw * 2, 1900)], False), 12, seed=103, color=(206, 170, 112), taper=False)


def stars(c, seed=4):
    rng = np.random.default_rng(seed)
    for k in range(120):
        x, y = rng.uniform(-1200, 2300), rng.uniform(-900, 1000)
        r = rng.uniform(1.5, 4)
        ellipse(c, x, y, r, r, (255, 244, 220), int(rng.uniform(120, 240)))


def beat3(f, t):
    c = f.c
    u = (t - T3) / (END - T3)
    on = ease((t - T3 - 0.25) / 0.12)
    ang = 0.25 + (t - T3) * 0.9
    zoom = 2.2 - 1.45 * ease_io(min(1, u * 1.25))
    cy = 520 + 820 * ease_io(min(1, u * 1.1))
    f.screen()
    f.cam(540, cy, zoom)
    vgrad(c, (-2000, -1400, 3200, 1200), NIGHT_TOP, NIGHT_BOT)
    stars(c)
    ellipse(c, 860, 140, 46, 46, (250, 240, 214))
    sea(c, t)
    lamp = lighthouse(c, on, ang, t)
    # beam (screen blend wedge)
    if on > 0:
        L = 2600
        d = np.array([np.cos(ang), np.sin(ang) * 0.18])
        nrm = np.array([-d[1], d[0]])
        p0 = np.array(lamp)
        tip = p0 + d * L
        poly = [p0 + nrm * 10, tip + nrm * 330, tip - nrm * 330, p0 - nrm * 10]
        sh = skia.GradientShader.MakeLinear([tuple(p0), tuple(tip)], [kit.col((255, 230, 160), int(210 * on)), kit.col((255, 230, 160), 0)])
        c.drawPath(kit.path(np.array(poly)), skia.Paint(AntiAlias=True, Shader=sh, BlendMode=skia.BlendMode.kScreen))
        radial(c, lamp[0], lamp[1], 260, (255, 226, 150), int(230 * on))
    jetty(c, t)
    f.screen()
    if t - T3 < 0.25:  # white flash when the switch is thrown
        a = int(255 * (1 - (t - T3) / 0.25))
        c.drawRect(skia.Rect(0, 0, W, H), skia.Paint(Color=kit.col((255, 240, 210), a)))


# ---------------------------------------------------------------- captions (Zelva-like: short chunks, lower third)
from PIL import Image, ImageDraw, ImageFont
FONT = pathlib.Path(__file__).resolve().parents[2] / "assets" / "fonts" / "Poppins-Black.ttf"
CHUNKS = [(0.15, 1.5, "For twenty years,"), (1.5, 2.7, "he climbed"), (2.7, 4.2, "a hundred and twelve steps"),
          (4.2, 5.2, "every night,"), (5.2, 5.8, "to switch on"), (5.8, 6.45, "a light for"),
          (6.45, 7.2, "a son who"), (7.2, 8.6, "never came home.")]
_font = ImageFont.truetype(str(FONT), 64)


def caption(img, t):
    txt = next((s for a, b, s in CHUNKS if a <= t < b), None)
    if not txt:
        return img
    pil = Image.fromarray(img[..., ::-1])
    d = ImageDraw.Draw(pil)
    w = d.textbbox((0, 0), txt, font=_font, stroke_width=6)[2]
    x, y = (W - w) / 2, H * 0.68
    d.text((x + 5, y + 7), txt, font=_font, fill=(0, 0, 0), stroke_width=6, stroke_fill=(0, 0, 0))
    d.text((x, y), txt, font=_font, fill=(255, 214, 40), stroke_width=6, stroke_fill=(20, 10, 12))
    return np.array(pil)[..., ::-1].copy()


def counter(img, n):
    pil = Image.fromarray(img[..., ::-1])
    d = ImageDraw.Draw(pil)
    f2 = ImageFont.truetype(str(FONT), 46)
    f1 = ImageFont.truetype(str(FONT), 120)
    d.text((80, 150), "STEP", font=f2, fill=(255, 236, 200))
    d.text((74, 196), f"{n}", font=f1, fill=(255, 214, 40), stroke_width=4, stroke_fill=(20, 10, 12))
    d.text((80, 340), "OF 112", font=f2, fill=(255, 236, 200))
    return np.array(pil)[..., ::-1].copy()


def frame(t):
    f = kit.Frame()
    n = None
    if t < T1:
        beat1(f, t)
    elif t < T2:
        n = beat2(f, t)
    else:
        beat3(f, t)
    img = kit.finish(f.array(), t)
    # joins: zoom-out blur around T1, push + flash around T2
    if abs(t - T1) < 0.2:
        img = kit.zoom_blur(img, 0.18 * (1 - abs(t - T1) / 0.2))
    if T2 - 0.25 < t < T2:
        img = kit.zoom_blur(img, 0.3 * (t - (T2 - 0.25)) / 0.25)
    if n is not None:
        img = counter(img, n)
    return caption(img, t)


if __name__ == "__main__":
    out = pathlib.Path(sys.argv[1])
    (out / "frames").mkdir(parents=True, exist_ok=True)
    only = [float(x) for x in sys.argv[2].split(",")] if len(sys.argv) > 2 else None
    ts = only if only else [i / FPS for i in range(int(END * FPS))]
    for i, t in enumerate(ts):
        cv2.imwrite(str(out / "frames" / f"{i:04d}.png"), frame(t))
