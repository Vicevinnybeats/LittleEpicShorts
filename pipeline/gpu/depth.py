"""Depth maps for the 2.5D parallax camera, on CPU (GitHub Actions), for every still that has none.

usage: python pipeline/gpu/depth.py build/gpu
Model: depth-anything/Depth-Anything-V2-Small-hf (Apache-2.0), a few seconds per image on CPU.
Writes <gpu>/depth/<shot>.png (16-bit, white = near).
"""
import pathlib
import sys

import numpy as np
from PIL import Image


def main():
    gpu = pathlib.Path(sys.argv[1])
    (gpu / "depth").mkdir(exist_ok=True)
    todo = [p for p in sorted((gpu / "stills").glob("*.png")) if not (gpu / "depth" / p.name).exists()]
    if not todo:
        return
    from transformers import pipeline
    est = pipeline("depth-estimation", model="depth-anything/Depth-Anything-V2-Small-hf", device="cpu")
    for p in todo:
        img = Image.open(p).convert("RGB")
        d = est(img)["predicted_depth"].squeeze().float().numpy()
        d = (d - d.min()) / (d.max() - d.min() + 1e-6)
        import cv2
        d = cv2.resize(d, img.size, interpolation=cv2.INTER_LINEAR)
        cv2.imwrite(str(gpu / "depth" / p.name), (d * 65535).astype(np.uint16))
        print("depth", p.stem, flush=True)


if __name__ == "__main__":
    main()
