"""Cel-ink 2.5D kit: tapered ink strokes, smooth filled shapes, shade bands, hatching, light and film finish.

Everything is vector (skia) drawn per frame under a camera matrix, then a light boil, grain and vignette.
No image or video generators. Output frames are 1080x1920 BGR uint8.
"""
import numpy as np
import skia
import cv2

W, H, FPS = 1080, 1920, 30
INK = (40, 28, 30)


def col(rgb, a=255):
    return skia.Color(int(rgb[0]), int(rgb[1]), int(rgb[2]), int(a))


def cr(pts, closed=True, n=10):
    """Catmull-Rom samples through the control points."""
    P = np.asarray(pts, float)
    if len(P) < 3:
        return P
    P = np.vstack([P[-1], P, P[0], P[1]]) if closed else np.vstack([P[0], P, P[-1]])
    out = []
    for i in range(1, len(P) - 2):
        p0, p1, p2, p3 = P[i - 1], P[i], P[i + 1], P[i + 2]
        for t in np.linspace(0, 1, n, endpoint=False):
            t2, t3 = t * t, t * t * t
            out.append(0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2
                              + (-p0 + 3 * p1 - 3 * p2 + p3) * t3))
    if not closed:
        out.append(P[-2])
    return np.array(out)


def path(S, closed=True):
    p = skia.Path()
    p.moveTo(*S[0])
    for x, y in S[1:]:
        p.lineTo(float(x), float(y))
    if closed:
        p.close()
    return p


def paint(rgb, a=255):
    return skia.Paint(AntiAlias=True, Color=col(rgb, a))


def ink(c, S, w, closed=False, taper=True, seed=0, color=INK, wob=0.35, a=255):
    """Variable-width pressure stroke as a filled polygon (never a plain SVG stroke)."""
    S = np.asarray(S, float)
    if len(S) < 2:
        return
    if closed:
        S = np.vstack([S, S[:1]])
    d = np.gradient(S, axis=0)
    n = np.stack([-d[:, 1], d[:, 0]], 1)
    n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-9
    L = len(S)
    t = np.linspace(0, 1, L)
    rng = np.random.default_rng(abs(int(seed)))
    prof = np.ones(L) if (closed or not taper) else np.clip(np.sin(np.pi * t) ** 0.55, 0.12, 1)
    noise = 1 + wob * np.interp(t, np.linspace(0, 1, 7), rng.uniform(-1, 1, 7))
    hw = (w * prof * noise / 2)[:, None]
    poly = np.vstack([S + n * hw, (S - n * hw)[::-1]])
    p = path(poly)
    p.setFillType(skia.PathFillType.kWinding)
    c.drawPath(p, paint(color, a))
    if taper and not closed:  # round soft caps
        pass


def line(c, pts, w=3, seed=0, n=8, **k):
    ink(c, cr(pts, closed=False, n=n), w, seed=seed, **k)


def shape(c, pts, fill, w=3.2, seed=0, outline=True, n=10, a=255):
    S = cr(pts, True, n)
    c.drawPath(path(S), paint(fill, a))
    if outline and w > 0:
        ink(c, S, w, closed=True, seed=seed)
    return S


def clipped(c, S):
    c.save()
    c.clipPath(path(S), skia.ClipOp.kIntersect, True)


def blob(c, pts, fill, a=255, n=10):
    c.drawPath(path(cr(pts, True, n)), paint(fill, a))


def hatch(c, S, box, ang=0.9, gap=9, ln=22, w=1.6, color=INK, a=200, seed=0):
    """Short tapered hatching strokes clipped to S, inside box (x0, y0, x1, y1)."""
    rng = np.random.default_rng(seed)
    clipped(c, S)
    x0, y0, x1, y1 = box
    dx, dy = np.cos(ang), np.sin(ang)
    for y in np.arange(y0, y1, gap):
        for x in np.arange(x0, x1, ln * 1.3):
            jx, jy = rng.uniform(-4, 4), rng.uniform(-2, 2)
            p0 = np.array([x + jx, y + jy])
            l = ln * rng.uniform(0.6, 1.1)
            ink(c, [p0, p0 + [dx * l * .5, dy * l * .5], p0 + [dx * l, dy * l]], w, seed=int(x * 7 + y), color=color, a=a)
    c.restore()


def ellipse(c, cx, cy, rx, ry, fill, a=255, outline=0, seed=0):
    t = np.linspace(0, 2 * np.pi, 40, endpoint=False)
    S = np.stack([cx + rx * np.cos(t), cy + ry * np.sin(t)], 1)
    c.drawPath(path(S), paint(fill, a))
    if outline:
        ink(c, S, outline, closed=True, seed=seed)
    return S


def radial(c, cx, cy, r, rgb, a=255, mode=skia.BlendMode.kScreen):
    sh = skia.GradientShader.MakeRadial((cx, cy), r, [col(rgb, a), col(rgb, 0)])
    p = skia.Paint(AntiAlias=True, Shader=sh, BlendMode=mode)
    c.drawRect(skia.Rect(-4000, -4000, 8000, 8000), p)


def vgrad(c, rect, top, bot, a=255):
    x0, y0, x1, y1 = rect
    sh = skia.GradientShader.MakeLinear([(0, y0), (0, y1)], [col(top, a), col(bot, a)])
    c.drawRect(skia.Rect(x0, y0, x1, y1), skia.Paint(Shader=sh))


def ease(t):
    t = min(1, max(0, t))
    return t * t * (3 - 2 * t)


def ease_io(t, p=3):
    t = min(1, max(0, t))
    return 4 * t ** 3 if t < .5 else 1 - (-2 * t + 2) ** 3 / 2


class Frame:
    def __init__(self):
        self.surf = skia.Surface(W, H)
        self.c = self.surf.getCanvas()

    def cam(self, cx, cy, zoom=1.0, rot=0.0):
        c = self.c
        c.resetMatrix()
        c.translate(W / 2, H / 2)
        c.rotate(rot)
        c.scale(zoom, zoom)
        c.translate(-cx, -cy)

    def screen(self):
        self.c.resetMatrix()

    def array(self):
        img = self.surf.makeImageSnapshot().toarray()  # BGRA (skia N32 on little endian)
        return np.ascontiguousarray(img[..., :3])


_gx = _gy = None


def boil(img, t, amp=1.6, rate=8, cell=60):
    global _gx, _gy
    h, w = img.shape[:2]
    if _gx is None or _gx.shape != (h, w):
        _gx, _gy = np.meshgrid(np.arange(w, dtype=np.float32), np.arange(h, dtype=np.float32))
    rng = np.random.default_rng(int(t * rate) + 11)
    g = rng.standard_normal((2, h // cell + 2, w // cell + 2)).astype(np.float32) * amp
    dx = cv2.resize(g[0], (w, h), interpolation=cv2.INTER_CUBIC)
    dy = cv2.resize(g[1], (w, h), interpolation=cv2.INTER_CUBIC)
    return cv2.remap(img, _gx + dx, _gy + dy, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)


_paper = None


def finish(img, t, grain=7, vign=0.35, blur_bg=None):
    """Boil, paper grain and vignette (before captions)."""
    global _paper
    h, w = img.shape[:2]
    out = boil(img, t).astype(np.float32)
    if _paper is None:
        r = np.random.default_rng(5)
        p = cv2.GaussianBlur(r.standard_normal((h // 3, w // 3)).astype(np.float32), (0, 0), 1.2)
        _paper = cv2.resize(p, (w, h))[..., None] * 5
    n = np.random.default_rng(int(t * 12)).standard_normal((h // 2, w // 2)).astype(np.float32)
    n = cv2.resize(n, (w, h), interpolation=cv2.INTER_NEAREST)[..., None] * grain
    out += n + _paper
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    r2 = ((xx - w / 2) / (w * .75)) ** 2 + ((yy - h / 2) / (h * .7)) ** 2
    out *= (1 - vign * np.clip(r2, 0, 1.4))[..., None]
    return np.clip(out, 0, 255).astype(np.uint8)


def zoom_blur(img, amount, center=None):
    """Radial zoom blur for push/pull joins."""
    if amount <= 0.002:
        return img
    h, w = img.shape[:2]
    cx, cy = center or (w / 2, h / 2)
    acc = np.zeros_like(img, np.float32)
    k = 8
    for i in range(k):
        s = 1 + amount * i / (k - 1)
        M = np.array([[s, 0, cx * (1 - s)], [0, s, cy * (1 - s)]], np.float32)
        acc += cv2.warpAffine(img, M, (w, h), borderMode=cv2.BORDER_REFLECT)
    return (acc / k).astype(np.uint8)
