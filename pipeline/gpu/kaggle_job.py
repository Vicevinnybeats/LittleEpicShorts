# Runs INSIDE a private Kaggle GPU notebook (pushed by kaggle_run.py). Writes <shot>.png stills and <shot>.mp4 clips
# to /kaggle/working/. Kaggle GPU machines have lots of GPU memory but little RAM, so models are loaded straight onto
# the GPUs (device_map), never fully into RAM. Every model attempt runs in its own process: if one is killed for
# memory, the next attempt still runs.
#   stills  1) Tongyi-MAI/Z-Image-Turbo (Apache-2.0) spread over 2 GPUs     2) SDXL base (OpenRAIL++, fits anywhere)
#   clips   Wan-AI/Wan2.2-TI2V-5B-Diffusers (Apache-2.0) spread over 2 GPUs (skipped on 1 GPU -> parallax instead)
import glob
import json
import os
import subprocess
import sys

subprocess.run([sys.executable, "-m", "pip", "install", "-q", "git+https://github.com/huggingface/diffusers",
                "transformers>=4.51", "accelerate", "sentencepiece", "protobuf", "ftfy", "imageio[ffmpeg]"], check=True)

JOBS = None  # filled in by kaggle_run.py
jobs = JOBS
if jobs is None:
    jobs = json.load(open(glob.glob("/kaggle/input/**/jobs.json", recursive=True)[0]))
OUT = "/kaggle/working"
pngs = {os.path.splitext(os.path.basename(p))[0]: p for p in glob.glob("/kaggle/input/**/*.png", recursive=True)}
json.dump({"jobs": jobs, "pngs": pngs}, open("/tmp/jobs.json", "w"))

import torch  # noqa: E402

mem = int(open("/proc/meminfo").read().split()[1]) // 1024 // 1024
NGPU = torch.cuda.device_count()
print(f"machine: RAM {mem} GB, GPUs: {[torch.cuda.get_device_name(i) for i in range(NGPU)]}", flush=True)

COMMON = r'''
import json, gc, os, sys, torch, numpy as np
from PIL import Image
d = json.load(open("/tmp/jobs.json")); jobs, pngs = d["jobs"], d["pngs"]; OUT = "/kaggle/working"
def ok(img):
    a = np.asarray(img, dtype=np.float32); return np.isfinite(a).all() and a.std() > 3
todo = [j for j in jobs["stills"] if not os.path.exists(f"{OUT}/{j['id']}.png")]
'''

ZIMAGE = COMMON + r'''
from diffusers import ZImagePipeline
pipe = ZImagePipeline.from_pretrained("Tongyi-MAI/Z-Image-Turbo", torch_dtype=torch.float16, device_map="balanced")
for i, j in enumerate(todo):
    kw = dict(prompt=j["prompt"], width=576, height=1024, num_inference_steps=9, guidance_scale=0.0,
              generator=torch.Generator("cpu").manual_seed(1000 + i))
    img = pipe(**kw).images[0]
    if not ok(img):
        sys.exit("fp16 produced a blank image")
    img.resize((928, 1664), Image.LANCZOS).save(f"{OUT}/{j['id']}.png"); print("still", j["id"], "zimage", flush=True)
'''

SDXL = COMMON + r'''
from diffusers import StableDiffusionXLPipeline
pipe = StableDiffusionXLPipeline.from_pretrained("stabilityai/stable-diffusion-xl-base-1.0", torch_dtype=torch.float16,
                                                 variant="fp16", use_safetensors=True)
pipe.enable_model_cpu_offload(); pipe.vae.enable_tiling()
STYLE = ("2D animated film still, ink and paint illustration, thin black ink outlines, hatching, rosy cheeks, "
         "flat cel shading, painterly background, golden hour light, muted retro palette")
for i, j in enumerate(todo):
    scene = j.get("scene", j["prompt"])[:300]
    img = pipe(prompt=STYLE, prompt_2=scene, negative_prompt=jobs["neg"], width=768, height=1344,
               num_inference_steps=28, guidance_scale=6.0, generator=torch.Generator("cpu").manual_seed(1000 + i)).images[0]
    img.resize((928, 1664), Image.LANCZOS).save(f"{OUT}/{j['id']}.png"); print("still", j["id"], "sdxl", flush=True)
'''

WAN = COMMON + r'''
from diffusers import WanImageToVideoPipeline
from diffusers.utils import export_to_video
pipe = WanImageToVideoPipeline.from_pretrained("Wan-AI/Wan2.2-TI2V-5B-Diffusers", torch_dtype=torch.float16,
                                               device_map="balanced")
# the last run ran out of memory in the final VAE decode: decode in tiles, free cached blocks first
pipe.vae.enable_tiling()
W, H = 480, 864
NF = int(jobs.get("frames", 121))  # 121 frames = 5 s at 24 fps
for i, j in enumerate(jobs["clips"]):
    src = pngs.get(j["id"]) or f"{OUT}/{j['id']}.png"
    if not os.path.exists(src) or os.path.exists(f"{OUT}/{j['id']}.mp4"):
        continue
    img = Image.open(src).convert("RGB").resize((W, H))
    torch.cuda.empty_cache()
    frames = pipe(image=img, prompt="2D animated film, ink-and-paint illustration, cinematic camera. " + j["prompt"],
                  negative_prompt=jobs["neg"] + ", static, frozen", height=H, width=W, num_frames=NF,
                  num_inference_steps=30, guidance_scale=5.0, generator=torch.Generator("cpu").manual_seed(3000 + i)).frames[0]
    export_to_video(frames, f"{OUT}/{j['id']}.mp4", fps=24); print("clip", j["id"], flush=True)
'''


def attempt(name, code):
    path = f"/tmp/{name}.py"
    open(path, "w").write(code)
    r = subprocess.run([sys.executable, path])
    print(f"attempt {name}: exit {r.returncode}{' (killed: out of memory?)' if r.returncode < 0 else ''}", flush=True)
    return r.returncode == 0


def missing_stills():
    return [j["id"] for j in jobs["stills"] if not os.path.exists(f"{OUT}/{j['id']}.png")]


if jobs["stills"]:
    if NGPU >= 2:
        attempt("zimage", ZIMAGE)
    if missing_stills():
        attempt("sdxl", SDXL)
    print("stills still missing:", missing_stills(), flush=True)
if jobs["clips"]:
    if NGPU >= 2:
        attempt("wan", WAN)
    else:
        print("only 1 GPU: skipping AI clips (those shots use the 2.5D camera)", flush=True)
