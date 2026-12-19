# Procedural stand-ins for the kit's Poly Haven assets (blocked host): 3 gradient HDR skies + a linen weave.
import numpy as np, sys, os
from PIL import Image
pub = sys.argv[1]
os.makedirs(f"{pub}/sky", exist_ok=True); os.makedirs(f"{pub}/tex", exist_ok=True)
def write_hdr(path, img):
    h, w, _ = img.shape
    m = img.max(axis=2); e = np.zeros_like(m, dtype=np.int32); mant = np.zeros_like(m)
    nz = m > 1e-32
    mant[nz], e[nz] = np.frexp(m[nz])
    scale = np.where(nz, mant * 256.0 / np.where(nz, m, 1), 0)
    rgbe = np.zeros((h, w, 4), np.uint8)
    rgbe[..., :3] = np.clip(img * scale[..., None], 0, 255).astype(np.uint8)
    rgbe[..., 3] = np.where(nz, e + 128, 0).astype(np.uint8)
    with open(path, "wb") as f:
        f.write(b"#?RADIANCE\nFORMAT=32-bit_rle_rgbe\n\n" + f"-Y {h} +X {w}\n".encode())
        f.write(rgbe.tobytes())
def sky(name, zen, hor, gnd, sun_dir, sun_col, sun_pow, glow):
    W, H = 2048, 1024
    v = (np.arange(H) + .5) / H; u = (np.arange(W) + .5) / W
    lat = (0.5 - v)[:, None] * np.pi; lon = (u[None, :] - .5) * 2 * np.pi
    d = np.stack([np.cos(lat) * np.sin(lon) * np.ones_like(lon), np.sin(lat) * np.ones_like(lon), -np.cos(lat) * np.cos(lon)], -1)
    y = d[..., 1:2]
    up = np.clip(y, 0, 1) ** .45
    col = np.where(y >= 0, hor * (1 - up) + zen * up, hor * .55 + gnd * .45)
    s = np.array(sun_dir, float); s /= np.linalg.norm(s)
    c = np.clip((d * s).sum(-1, keepdims=True), 0, 1)
    col = col + np.array(sun_col) * (glow * c ** 8 + sun_pow * (c > .9995))
    write_hdr(f"{pub}/sky/{name}_2k.hdr", col.astype(np.float32))
A = np.array
sky("kloppenheim_06_puresky", A([.25, .45, .95]), A([.85, .9, 1.0]), A([.35, .33, .3]), [0.646, 0.62, -0.747], [1, .95, .85], 400, 2.0)
sky("rogland_moonlit_night", A([.02, .04, .12]), A([.10, .14, .28]), A([.03, .03, .05]), [-0.918, 0.42, -0.313], [.6, .7, 1], 60, .4)
sky("spruit_sunrise", A([.30, .40, .80]), A([1.0, .70, .45]), A([.3, .25, .22]), [-0.188, 0.36, 0.976], [1, .75, .5], 300, 3.0)
rng = np.random.default_rng(7); N = 1024
x = np.arange(N); wx = (np.sin(x * 2 * np.pi / 8)[None, :] + np.sin(x * 2 * np.pi / 8)[:, None]) * .5
hgt = wx + rng.normal(0, .25, (N, N))
Image.fromarray(np.clip(200 + hgt[..., None] * 18 + np.zeros(3), 0, 255).astype(np.uint8)).save(f"{pub}/tex/rough_linen_col_1k.jpg", quality=90)
gy, gx = np.gradient(hgt); n = np.stack([-gx * .6, gy * .6, np.ones_like(gx)], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True)
Image.fromarray(((n * .5 + .5) * 255).astype(np.uint8)).save(f"{pub}/tex/rough_linen_nor_1k.jpg", quality=90)
Image.fromarray(np.clip(190 + hgt * 20, 0, 255).astype(np.uint8)).save(f"{pub}/tex/rough_linen_rough_1k.jpg", quality=90)
print("ok")
