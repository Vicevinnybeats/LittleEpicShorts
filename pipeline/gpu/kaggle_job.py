# Runs INSIDE a private Kaggle GPU notebook (pushed by kaggle_run.py). Reads /kaggle/input/littleepic-inputs/,
# writes <shot>.png stills and <shot>.mp4 clips to /kaggle/working/.
# 16 GB card, no fast bfloat16 -> smaller models than Hugging Face / Modal:
#   stills: Tongyi-MAI/Z-Image-Turbo (Apache-2.0, 9 steps)   clips: Wan-AI/Wan2.2-TI2V-5B-Diffusers (Apache-2.0)
import gc
import glob
import json
import os
import subprocess
import sys

subprocess.run([sys.executable, "-m", "pip", "install", "-q", "git+https://github.com/huggingface/diffusers",
                "transformers>=4.51", "accelerate", "sentencepiece", "protobuf", "ftfy", "imageio[ffmpeg]"], check=True)

import torch  # noqa: E402

try:
    _mem = int(open("/proc/meminfo").read().split()[1]) // 1024 // 1024
except Exception:  # noqa: BLE001
    _mem = -1
print(f"machine: RAM {_mem} GB, GPUs:", [torch.cuda.get_device_name(i) for i in range(torch.cuda.device_count())], flush=True)
from diffusers.utils import export_to_video  # noqa: E402
from PIL import Image  # noqa: E402

JOBS = None  # filled in by kaggle_run.py
jobs = JOBS
if jobs is None:
    found = glob.glob("/kaggle/input/**/jobs.json", recursive=True)
    print("inputs:", glob.glob("/kaggle/input/**", recursive=True)[:30], flush=True)
    jobs = json.load(open(found[0]))
pngs = {os.path.splitext(os.path.basename(p))[0]: p for p in glob.glob("/kaggle/input/**/*.png", recursive=True)}
print("input stills:", sorted(pngs), flush=True)
OUT = "/kaggle/working"
dtype = torch.float16

if jobs["stills"]:
    # Tongyi-MAI/Z-Image-Turbo: Apache-2.0, not gated (FLUX.1-schnell now needs a Hugging Face login), 6B, 8-9 steps.
    from diffusers import ZImagePipeline
    import numpy as np

    def load(dt):
        p = ZImagePipeline.from_pretrained("Tongyi-MAI/Z-Image-Turbo", torch_dtype=dt)
        p.enable_model_cpu_offload()
        return p

    def ok(img):  # fp16 can overflow to a black/NaN picture on older cards
        a = np.asarray(img, dtype=np.float32)
        return np.isfinite(a).all() and a.std() > 3

    dt = dtype
    pipe = load(dt)
    for i, j in enumerate(jobs["stills"]):
        kw = dict(prompt=j["prompt"], width=576, height=1024, num_inference_steps=9, guidance_scale=0.0,
                  generator=torch.Generator("cpu").manual_seed(1000 + i))
        img = pipe(**kw).images[0]
        if not ok(img) and dt == torch.float16:
            print("fp16 gave a blank image -> switching to bfloat16", flush=True)
            del pipe
            gc.collect()
            torch.cuda.empty_cache()
            dt = torch.bfloat16
            pipe = load(dt)
            img = pipe(**kw).images[0]
        img.resize((928, 1664), Image.LANCZOS).save(f"{OUT}/{j['id']}.png")
        print("still", j["id"], flush=True)
    del pipe
    gc.collect()
    torch.cuda.empty_cache()

if jobs["clips"]:
    try:
        from diffusers import WanImageToVideoPipeline
        pipe = WanImageToVideoPipeline.from_pretrained("Wan-AI/Wan2.2-TI2V-5B-Diffusers", torch_dtype=dtype)
    except Exception as e:  # noqa: BLE001
        print("I2V pipeline failed, using WanPipeline with image:", e)
        from diffusers import WanPipeline
        pipe = WanPipeline.from_pretrained("Wan-AI/Wan2.2-TI2V-5B-Diffusers", torch_dtype=dtype)
    pipe.enable_model_cpu_offload()
    if hasattr(pipe, "vae") and hasattr(pipe.vae, "enable_tiling"):
        pipe.vae.enable_tiling()
    W, H = 480, 864
    for i, j in enumerate(jobs["clips"]):
        src = pngs.get(j["id"]) or f"{OUT}/{j['id']}.png"  # input still, or one made above in this run
        if not os.path.exists(src):
            continue
        img = Image.open(src).convert("RGB").resize((W, H))
        frames = pipe(image=img, prompt="2D animated film, ink-and-paint illustration, cinematic camera. " + j["prompt"],
                      negative_prompt=jobs["neg"] + ", static, frozen", height=H, width=W, num_frames=73,
                      num_inference_steps=30, guidance_scale=5.0,
                      generator=torch.Generator("cpu").manual_seed(3000 + i)).frames[0]
        export_to_video(frames, f"{OUT}/{j['id']}.mp4", fps=24)
        print("clip", j["id"], flush=True)
