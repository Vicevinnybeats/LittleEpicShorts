# Runs INSIDE a private Kaggle GPU notebook (pushed by kaggle_run.py). Reads /kaggle/input/littleepic-inputs/,
# writes <shot>.mp4 clips to /kaggle/working/. Model: Wan 2.2 TI2V-5B (fits a 16 GB T4/P100 with CPU offload).
import glob
import json
import os
import subprocess
import sys

subprocess.run([sys.executable, "-m", "pip", "install", "-q", "git+https://github.com/huggingface/diffusers",
                "transformers>=4.51", "accelerate", "ftfy", "imageio[ffmpeg]"], check=True)

import torch  # noqa: E402
from diffusers.utils import export_to_video  # noqa: E402
from PIL import Image  # noqa: E402

STYLE = ("2D animated film, ink-and-paint illustration with thin black outlines, painterly background with depth, "
         "cinematic camera, smooth natural motion.")
NEG = "photorealistic, text, watermark, blurry, static, frozen, deformed hands, extra fingers"
inp = glob.glob("/kaggle/input/*/jobs.json")[0]
root = os.path.dirname(inp)
jobs = json.load(open(inp))

dtype = torch.float16  # T4/P100 have no fast bfloat16
try:
    from diffusers import WanImageToVideoPipeline
    pipe = WanImageToVideoPipeline.from_pretrained("Wan-AI/Wan2.2-TI2V-5B-Diffusers", torch_dtype=dtype)
    mode = "i2v"
except Exception as e:  # noqa: BLE001
    print("I2V pipeline failed, using WanPipeline with image:", e)
    from diffusers import WanPipeline
    pipe = WanPipeline.from_pretrained("Wan-AI/Wan2.2-TI2V-5B-Diffusers", torch_dtype=dtype)
    mode = "ti2v"
pipe.enable_model_cpu_offload()
if hasattr(pipe, "vae") and hasattr(pipe.vae, "enable_tiling"):
    pipe.vae.enable_tiling()

W, H = 480, 864
for i, j in enumerate(jobs):
    img = Image.open(os.path.join(root, f"{j['id']}.png")).convert("RGB").resize((W, H))
    frames = pipe(image=img, prompt=STYLE + " " + j["prompt"], negative_prompt=NEG, height=H, width=W,
                  num_frames=73, num_inference_steps=30, guidance_scale=5.0,
                  generator=torch.Generator("cpu").manual_seed(3000 + i)).frames[0]
    export_to_video(frames, f"/kaggle/working/{j['id']}.mp4", fps=24)
    print("clip", j["id"], mode, flush=True)
