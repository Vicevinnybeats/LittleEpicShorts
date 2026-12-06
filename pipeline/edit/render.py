"""Edit + render on CPU: 2.5D parallax camera moves on stills, hero clips, transitions, grade, Zelva-style captions.

usage:
  python pipeline/edit/render.py --episode episodes/01-ronald-wayne --build build --out build/preview.mp4
  python pipeline/edit/render.py --episode ... --build build --out build/test.mp4 --test [--only s03,s12]
Inputs in --build: voice/voice.wav, words.json, audio/mix.wav (full mode), gpu/stills/*.png, gpu/depth/*.png,
gpu/clips/*.mp4 (optional). --test renders each available shot for 4 s with no voice and no captions.
Caption spec (measured from the reference, docs/zelva-style-breakdown.md): #DFAB11 fill, thick black outline + hard
shadow, heavy geometric sans, 1-3 words, top of text at ~77% of the frame height.
"""
import argparse
import json
import math
import pathlib
import re
import subprocess

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

OW, OH, FPS = 1080, 1920, 24
OVERSCAN = 1.22
ROOT = pathlib.Path(__file__).resolve().parents[2]
FONT = ROOT / "assets" / "fonts" / "Poppins-Black.ttf"
CAP_FILL, CAP_TOP, CAP_SIZE = (255, 226, 26), 1300, 78  # #ffe21a, top edge at ~68% (style bible: above 72%)
TAIL = 4  # frames held back so a transition can also touch the end of the previous shot


# ---------------------------------------------------------------- timing
def line_words(script_path):
    return [l.split() for l in pathlib.Path(script_path).read_text(encoding="utf-8").splitlines() if l.strip()]


def shot_times(ep, lines, words, total):
    first, idx = [], 0
    for lw in lines:
        first.append(idx)
        idx += len(lw)
    starts = []
    for s in ep["shots"]:
        a, n = first[s["line"]], len(lines[s["line"]])
        k = a + (min(int(s["at"]), n - 1) if "at" in s else (n // 2 if s.get("split") == 1 else 0))  # "at": word offset
        starts.append(0.0 if not starts else words[min(k, len(words) - 1)]["s"] - 0.08)
    ends = starts[1:] + [total]
    return [(s, max(e, s + 0.5)) for s, e in zip(starts, ends)]


# ---------------------------------------------------------------- camera
def ease(p, kind="inout"):
    if kind == "in3":
        return p ** 3
    return 0.5 - 0.5 * math.cos(math.pi * p)


def camera(move, p):
    """-> (zoom_near, zoom_far, dx, dy) in output pixels at progress p in [0,1]."""
    t, a = move.get("type", "push_in"), move.get("amount", 1.0)
    e = ease(p)
    z = dx = dy = 0.0
    zf = None
    if t == "push_in":
        z = 0.12 * a * e
    elif t == "pull_out":
        z = 0.15 * a * (1 - e)
    elif t in ("truck_left", "pan_left"):
        dx = 70 * a * (2 * e - 1)
    elif t in ("truck_right", "pan_right"):
        dx = -70 * a * (2 * e - 1)
    elif t == "tilt_up":
        dy = 90 * a * (2 * e - 1)
    elif t == "tilt_down":
        dy = -90 * a * (2 * e - 1)
    elif t == "crane_down":
        dy, z = 150 * a * (1 - e) - 30, 0.08 * a * e
    elif t == "crane_up":
        dy, z = -120 * a * e + 40, 0.08 * a * (1 - e)
    elif t == "crash_zoom":
        z = 0.03 * a * p + 0.45 * a * ease(max(0.0, (p - 0.55) / 0.45), "in3")
    elif t == "dolly_zoom":
        z, zf = 0.0, 0.32 * a * e  # near stays, far grows -> vertigo
    elif t == "orbit":
        dx, z = 80 * a * math.sin(math.pi * (2 * p - 1) / 2), 0.05 * a
    elif t == "whip_pan":
        dx = 120 * a * (2 * e - 1)
    elif t == "macro_track":
        dx, z = -60 * a * (2 * e - 1), 0.10
    elif t == "track_forward":
        z = 0.18 * a * e
    return 1 + z, (1 + zf if zf is not None else 1 + z), dx, dy


PARALLAX = {"truck_left": 1.2, "truck_right": 1.2, "orbit": 1.4, "crane_down": 0.9, "crane_up": 0.9,
            "track_forward": 1.1, "macro_track": 0.6, "whip_pan": 0.5}


class Parallax:
    def __init__(self, img, depth, move):
        bw, bh = int(OW * OVERSCAN), int(OH * OVERSCAN)
        self.base = cover(img, bw, bh)
        self.depth = cv2.GaussianBlur(cover(depth, bw, bh).astype(np.float32), (0, 0), 6)
        self.bw, self.bh, self.move = bw, bh, move
        self.par = PARALLAX.get(move.get("type"), 0.6)
        yy, xx = np.mgrid[0:OH, 0:OW].astype(np.float32)
        self.u, self.v = xx - OW / 2, yy - OH / 2

    def frame(self, p):
        zn, zf, dx, dy = camera(self.move, p)
        cx, cy = self.bw / 2, self.bh / 2
        # pass 1: global camera to find which depth each output pixel sees
        mx = (self.u - dx) / zn + cx
        my = (self.v - dy) / zn + cy
        d = cv2.remap(self.depth, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
        # pass 2: near things move/scale more than far things
        k = (1 - self.par * 0.5) + self.par * d          # 0.5..1.5 for par 1
        z = zf + (zn - zf) * d
        z = 1 + (z - 1) * k
        mx = (self.u - dx * k) / z + cx
        my = (self.v - dy * k) / z + cy
        return cv2.remap(self.base, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)


def cover(img, w, h):
    ih, iw = img.shape[:2]
    s = max(w / iw, h / ih)
    r = cv2.resize(img, (math.ceil(iw * s), math.ceil(ih * s)), interpolation=cv2.INTER_CUBIC)
    y0, x0 = (r.shape[0] - h) // 2, (r.shape[1] - w) // 2
    return r[y0:y0 + h, x0:x0 + w]


def read_depth(path, shape):
    if path.exists():
        d = cv2.imread(str(path), cv2.IMREAD_UNCHANGED).astype(np.float32)
        return d / (d.max() + 1e-6)
    h, w = shape[:2]  # no depth map: assume the bottom of the frame is nearer
    return np.tile(np.linspace(0.2, 0.9, h, dtype=np.float32)[:, None], (1, w))


def clip_frames(path, n):
    """Decode a hero clip to n frames at 1080x1920 (slowed down up to 1.6x, then the last frame is held)."""
    probe = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)],
                           capture_output=True, text=True).stdout.strip()
    dur = float(probe or 5)
    want = n / FPS
    slow = min(1.6, max(1.0, want / dur))
    cmd = ["ffmpeg", "-v", "error", "-i", str(path), "-vf",
           f"setpts={slow}*PTS,fps={FPS},scale={OW}:{OH}:force_original_aspect_ratio=increase,crop={OW}:{OH}",
           "-f", "rawvideo", "-pix_fmt", "bgr24", "-"]
    raw = subprocess.run(cmd, capture_output=True).stdout
    fr = np.frombuffer(raw, np.uint8).reshape(-1, OH, OW, 3)
    out = list(fr[:n])
    while len(out) < n:
        out.append(out[-1])
    return out


# ---------------------------------------------------------------- transitions + grade
def hblur(img, k):
    if k < 3:
        return img
    ker = np.zeros((1, k), np.float32)
    ker[0, :] = 1.0 / k
    return cv2.filter2D(img, -1, ker)


def zoom_img(img, s):
    M = cv2.getRotationMatrix2D((OW / 2, OH / 2), 0, s)
    return cv2.warpAffine(img, M, (OW, OH), borderMode=cv2.BORDER_REFLECT)


def transition(kind, tail, head):
    """Modify the previous shot's held-back tail and the next shot's first frames in place."""
    n = len(head)
    if kind == "dissolve":
        last = tail[-1]
        for i in range(min(8, n)):
            a = (i + 1) / 9
            head[i] = cv2.addWeighted(last, 1 - a, head[i], a, 0)
    elif kind == "flash":
        for i in range(len(tail)):
            a = (i + 1) / (len(tail) + 1) * 0.8
            tail[i] = cv2.addWeighted(tail[i], 1 - a, np.full_like(tail[i], 255), a, 0)
        for i in range(min(6, n)):
            a = 1 - (i + 1) / 7
            head[i] = cv2.addWeighted(head[i], 1 - a, np.full_like(head[i], 255), a, 0)
    elif kind == "whip":
        for i in range(len(tail)):
            a = (i + 1) / len(tail)
            tail[i] = hblur(np.roll(tail[i], -int(a * a * OW * 0.5), axis=1), int(9 + 80 * a) | 1)
        for i in range(min(4, n)):
            a = 1 - i / 4
            head[i] = hblur(np.roll(head[i], int(a * a * OW * 0.5), axis=1), int(9 + 80 * a) | 1)
    elif kind == "crash":
        for i in range(len(tail)):
            a = (i + 1) / len(tail)
            z = zoom_img(tail[i], 1 + 0.6 * a * a)
            tail[i] = cv2.addWeighted(z, 0.6, zoom_img(tail[i], 1 + 0.75 * a * a), 0.4, 0)
        for i in range(min(4, n)):
            a = 1 - i / 4
            head[i] = cv2.addWeighted(zoom_img(head[i], 1 + 0.25 * a), 0.7, zoom_img(head[i], 1 + 0.35 * a), 0.3, 0)


class Grade:
    def __init__(self):
        yy, xx = np.mgrid[0:OH, 0:OW].astype(np.float32)
        r = np.sqrt(((xx - OW / 2) / (OW / 2)) ** 2 + ((yy - OH / 2) / (OH / 2)) ** 2)
        self.vig = (1 - 0.28 * np.clip(r - 0.55, 0, 1) ** 1.5)[..., None].astype(np.float32)
        rng = np.random.default_rng(7)
        self.grain = [rng.normal(0, 5.5, (OH // 2, OW // 2, 1)).astype(np.float32) for _ in range(6)]

    def __call__(self, img, i):
        g = cv2.resize(self.grain[i % 6], (OW, OH))[..., None]
        return np.clip(img.astype(np.float32) * self.vig + g, 0, 255).astype(np.uint8)


# ---------------------------------------------------------------- captions
def chunks(words, total):
    out, cur = [], []
    for w in words:
        cur.append(w)
        if len(cur) >= 3 or re.search(r"[.,!?;:…\"]$", w["w"]):
            out.append(cur)
            cur = []
    if cur:
        out.append(cur)
    res = []
    for i, c in enumerate(out):
        end = out[i + 1][0]["s"] if i + 1 < len(out) else min(total, c[-1]["e"] + 0.6)
        res.append((c[0]["s"], end, " ".join(x["w"] for x in c)))
    return res


def caption_img(text):
    size = CAP_SIZE
    font = ImageFont.truetype(str(FONT), size) if FONT.exists() else ImageFont.load_default(size)
    while True:
        w = font.getbbox(text, stroke_width=7)[2]
        if w <= OW - 120 or size < 44:
            break
        size -= 4
        font = ImageFont.truetype(str(FONT), size) if FONT.exists() else ImageFont.load_default(size)
    l, t, r, b = font.getbbox(text, stroke_width=7)
    im = Image.new("RGBA", (r - l + 24, b - t + 24), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.text((-l + 8 + 6, -t + 8 + 7), text, font=font, fill=(0, 0, 0, 200), stroke_width=7, stroke_fill=(0, 0, 0, 200))
    d.text((-l + 8, -t + 8), text, font=font, fill=CAP_FILL + (255,), stroke_width=7, stroke_fill=(10, 3, 5, 255))
    a = np.asarray(im).astype(np.float32)
    return a[..., [2, 1, 0]], a[..., 3:4] / 255.0


def card_img(text):
    """Big two-line question card (end hook), white on a dark rounded box."""
    lines = text.split("|")
    size = 96
    font = ImageFont.truetype(str(FONT), size) if FONT.exists() else ImageFont.load_default(size)
    while max(font.getbbox(t, stroke_width=6)[2] for t in lines) > OW - 160 and size > 50:
        size -= 4
        font = ImageFont.truetype(str(FONT), size) if FONT.exists() else ImageFont.load_default(size)
    lh = size + 30
    bw = max(font.getbbox(t, stroke_width=6)[2] for t in lines) + 90
    im = Image.new("RGBA", (bw, lh * len(lines) + 70), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((0, 0, im.width - 1, im.height - 1), radius=40, fill=(15, 10, 25, 190))
    for i, t in enumerate(lines):
        w = font.getbbox(t, stroke_width=6)[2]
        d.text(((bw - w) // 2, 30 + i * lh), t, font=font, fill=(CAP_FILL if i else (255, 255, 255)) + (255,),
               stroke_width=6, stroke_fill=(10, 3, 5, 255))
    a = np.asarray(im).astype(np.float32)
    return a[..., [2, 1, 0]], a[..., 3:4] / 255.0


def credit_img(text):
    """Small credit line (Warden AI skill licence): white ~70 % opacity, thin dark outline, ~3.6 % of frame width."""
    size = 34
    font = ImageFont.truetype(str(FONT), size) if FONT.exists() else ImageFont.load_default(size)
    l, t, r, b = font.getbbox(text, stroke_width=3)
    im = Image.new("RGBA", (r - l + 12, b - t + 12), (0, 0, 0, 0))
    ImageDraw.Draw(im).text((-l + 6, -t + 6), text, font=font, fill=(255, 255, 255, 178), stroke_width=3,
                            stroke_fill=(10, 3, 5, 150))
    a = np.asarray(im).astype(np.float32)
    return a[..., [2, 1, 0]], a[..., 3:4] / 255.0


def punch(frames, s):
    """Zelva cut rhythm (a new shot every ~2 s) without more GPU: a long shot is split in two by a hard cut to a
    closer framing of the same clip. shots.json "punch": {"z": 1.4, "x": 0.5, "y": 0.38} or false; auto when > 2.6 s."""
    p = s.get("punch", {})
    if p is False or len(frames) < 2.6 * FPS:
        return frames
    z, cx, cy = p.get("z", 1.4), p.get("x", 0.5), p.get("y", 0.38)
    cw, ch = int(OW / z), int(OH / z)
    x0 = min(max(0, int(OW * cx - cw / 2)), OW - cw)
    y0 = min(max(0, int(OH * cy - ch / 2)), OH - ch)
    k = int(len(frames) * p.get("at", 0.5))
    return frames[:k] + [cv2.resize(f[y0:y0 + ch, x0:x0 + cw], (OW, OH), interpolation=cv2.INTER_LANCZOS4)
                         for f in frames[k:]]


def overlay(frame, cap, y=None):
    rgb, al = cap
    h, w = al.shape[:2]
    x0, y0 = (OW - w) // 2, (CAP_TOP - 8) if y is None else y
    roi = frame[y0:y0 + h, x0:x0 + w].astype(np.float32)
    frame[y0:y0 + h, x0:x0 + w] = (roi * (1 - al) + rgb * al).astype(np.uint8)


# ---------------------------------------------------------------- main
def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--episode", required=True)
    ap.add_argument("--build", default="build")
    ap.add_argument("--out", default="build/preview.mp4")
    ap.add_argument("--test", action="store_true")
    ap.add_argument("--only", default="")
    a = ap.parse_args()
    ep = json.loads(pathlib.Path(a.episode, "shots.json").read_text())
    b = pathlib.Path(a.build)
    gpu = b / "gpu"
    only = [x for x in a.only.split(",") if x]
    shots = [s for s in ep["shots"] if (gpu / "stills" / f"{s['id']}.png").exists() and (not only or s["id"] in only)]
    if not shots:
        raise SystemExit("no stills found in " + str(gpu / "stills"))

    if a.test:
        times, caps, audio = [], [], None
        t = 0.0
        for s in shots:
            times.append((t, t + 4.0))
            t += 4.0
        total = t
    else:
        words = json.loads((b / "words.json").read_text())
        audio = b / "audio" / "mix.wav"
        total = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0",
                                      str(audio)], capture_output=True, text=True).stdout.strip())
        times = shot_times(ep, line_words(pathlib.Path(a.episode, "script.txt")), words, total)
        caps = [(s, e, caption_img(txt)) for s, e, txt in chunks(words, total)]
    cards = []  # shots.json "cards": [{"text": "LUCKY|or UNLUCKY?", "line": 17, "to_line": 18, "y": 380}]
    if not a.test:
        first, idx = [], 0
        for lw in line_words(pathlib.Path(a.episode, "script.txt")):
            first.append(idx)
            idx += len(lw)
        first.append(len(words))
        for c in ep.get("cards", []):
            t0 = words[min(first[c["line"]], len(words) - 1)]["s"]
            end = c.get("to_line")
            t1 = total if end is None or end + 1 >= len(first) - 1 else words[first[end + 1]]["s"]
            cards.append((t0, t1, card_img(c["text"]), c.get("y", 380)))

    credit = credit_img(ep["credit"]) if ep.get("credit") else None  # e.g. "Skill provided by Warden AI"
    pathlib.Path(a.out).parent.mkdir(parents=True, exist_ok=True)
    cmd = ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{OW}x{OH}", "-r", str(FPS),
           "-i", "-"]
    if audio:
        cmd += ["-i", str(audio), "-c:a", "aac", "-b:a", "192k", "-shortest"]
    cmd += ["-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p", "-movflags", "+faststart", a.out]
    enc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    grade, fi, tail = Grade(), 0, []
    ci = 0

    def emit(frames):
        nonlocal fi, ci
        for f in frames:
            t = fi / FPS
            f = grade(f, fi)
            while ci < len(caps) and caps[ci][1] <= t:
                ci += 1
            if ci < len(caps) and caps[ci][0] <= t < caps[ci][1]:
                overlay(f, caps[ci][2])
            for c0, c1, im, y in cards:
                if c0 <= t < c1:
                    overlay(f, im, y)
            if credit:
                overlay(f, credit, int(OH * 0.06))
            enc.stdin.write(f.tobytes())
            fi += 1

    frame_pos = 0
    for k, (s, (t0, t1)) in enumerate(zip(shots, times)):
        n = max(1, round(t1 * FPS) - frame_pos)
        frame_pos += n
        clip = gpu / "clips" / f"{s['id']}.mp4"
        if clip.exists():
            frames = clip_frames(clip, n)
        else:
            img = cv2.imread(str(gpu / "stills" / f"{s['id']}.png"))
            px = Parallax(img, read_depth(gpu / "depth" / f"{s['id']}.png", img.shape), s.get("move", {}))
            frames = [px.frame(i / max(1, n - 1)) for i in range(n)]
        if s.get("crop"):  # {"h": 0.5, "x": 0.5}: keep the top h of the frame (same 9:16), e.g. to drop stray faces
            ch = int(OH * s["crop"]["h"])
            cw = int(OW * s["crop"]["h"])
            x0 = min(max(0, int(OW * s["crop"].get("x", 0.5) - cw / 2)), OW - cw)
            frames = [cv2.resize(f[:ch, x0:x0 + cw], (OW, OH), interpolation=cv2.INTER_LANCZOS4) for f in frames]
        if ep.get("punch"):
            frames = punch(frames, s)
        if k and tail and s.get("in", "cut") != "cut":
            transition(s["in"], tail, frames)
        emit(tail)
        tail = frames[-TAIL:] if len(frames) > TAIL else []
        emit(frames[:-TAIL] if len(frames) > TAIL else frames)
        print(f"{s['id']} {t0:6.2f}-{t1:6.2f}s {'clip' if clip.exists() else s.get('move', {}).get('type')}", flush=True)
    emit(tail)
    enc.stdin.close()
    enc.wait()
    print("wrote", a.out, f"{fi / FPS:.1f}s")


if __name__ == "__main__":
    main()
