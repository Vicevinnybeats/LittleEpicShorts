"""GPU work on Modal (free $30/month credit): character sheets, stills, depth maps, hero clips.

Run (needs MODAL_TOKEN_ID / MODAL_TOKEN_SECRET in the environment):
  modal run pipeline/gpu/modal_app.py --episode episodes/01-ronald-wayne --out build/gpu [--only s03,s12] [--skip-clips]

Models (all open weights, commercial use allowed):
  stills  : Qwen/Qwen-Image (text-to-image) + Qwen/Qwen-Image-Edit-2509 (same characters from reference sheets)
  depth   : depth-anything/Depth-Anything-V2-Small-hf (for 2.5D parallax camera moves, rendered later on CPU)
  clips   : Wan-AI/Wan2.2-I2V-A14B-Diffusers + Lightx2v step-distill LoRA (fast, few steps)
Weights are cached in the Modal volume "littleepic-hf-cache" so later runs don't download them again.
"""
import io
import json
import os
import pathlib

import modal

STYLE = (
    "Vertical 2D animated film still. Ink-and-paint illustration with thin black outlines and sketchy hatching on "
    "hair and beards, slightly caricatured faces with round rosy blush cheeks, flat cel shading on characters, "
    "painterly 3D-feeling background with real depth and atmosphere, strong single key light, long shadows, colored "
    "shadows in navy and plum, muted retro palette of dusty blue, terracotta, salmon, peach, mustard and teal, subtle "
    "paper grain. Cinematic composition, high detail. No text, no letters, no watermark."
)
LIGHT = {
    "warm": "warm golden-hour light, orange and peach highlights",
    "day": "bright clear daylight with soft blue sky light",
    "cool": "cool blue night light, teal and navy tones, one warm lamp as the only key light",
    "neutral": "soft neutral interior light",
    "epic": "epic golden sunset light with god rays and haze",
    "dusk": "dusk light, purple and orange sky",
    "sunset": "golden sunset light streaming through a window",
}
NEG = "photorealistic, photo, 3d render, plastic, text, letters, watermark, logo, blurry, low resolution, extra fingers, deformed hands, duplicate person"
W, H = 928, 1664          # Qwen-Image native 9:16
CLIP_W, CLIP_H = 544, 960  # Wan clip size (upscaled to 1080x1920 in the edit)

app = modal.App("littleepic-gpu")
vol = modal.Volume.from_name("littleepic-hf-cache", create_if_missing=True)
image = (
    modal.Image.debian_slim(python_version="3.11")
    .apt_install("git", "ffmpeg")
    .pip_install(
        "torch>=2.5", "torchvision", "git+https://github.com/huggingface/diffusers",
        "transformers>=4.51", "accelerate", "peft", "sentencepiece", "ftfy", "imageio[ffmpeg]", "Pillow", "numpy",
        "huggingface_hub[hf_transfer]",
    )
    .env({"HF_HOME": "/cache", "HF_HUB_ENABLE_HF_TRANSFER": "1"})
)


REPOS = ["Qwen/Qwen-Image", "Qwen/Qwen-Image-Edit-2509", "depth-anything/Depth-Anything-V2-Small-hf",
         "Wan-AI/Wan2.2-I2V-A14B-Diffusers"]
LORA_FILES = [("lightx2v/Qwen-Image-Lightning", "Qwen-Image-Lightning-8steps-V1.1.safetensors"),
              ("lightx2v/Qwen-Image-Lightning", "Qwen-Image-Edit-2509/Qwen-Image-Edit-2509-Lightning-8steps-V1.0-bf16.safetensors"),
              ("Kijai/WanVideo_comfy", "Lightx2v/lightx2v_I2V_14B_480p_cfg_step_distill_rank128_bf16.safetensors")]


@app.function(image=image, volumes={"/cache": vol}, timeout=2 * 60 * 60, cpu=4)
def download():
    """Fetch all weights into the cache volume on a cheap CPU machine (no GPU billed while downloading)."""
    from huggingface_hub import hf_hub_download, snapshot_download
    for r in REPOS:
        snapshot_download(r)
        print("cached", r, flush=True)
    for r, f in LORA_FILES:
        try:
            hf_hub_download(r, f)
            print("cached", r, f, flush=True)
        except Exception as e:  # noqa: BLE001  (optional speed-up LoRAs; the pipeline works without them)
            print("optional LoRA not found:", r, f, e, flush=True)
    vol.commit()


def _fast(pipe, repo, fname):
    """Try an 8-step Lightning LoRA; returns (steps, cfg) to use."""
    try:
        pipe.load_lora_weights(repo, weight_name=fname)
        pipe.fuse_lora()
        print("lightning LoRA on:", fname, flush=True)
        return 8, 1.0
    except Exception as e:  # noqa: BLE001
        print("lightning LoRA off (full steps):", e, flush=True)
        return 40, 4.0


def _prompt(text, light):
    return f"{STYLE} Lighting: {LIGHT.get(light, LIGHT['warm'])}. Scene: {text}"


@app.function(image=image, gpu="H100", volumes={"/cache": vol}, timeout=60 * 60)
def make_stills(ep: dict, only: list | None = None) -> dict:
    """Returns {"sheets": {char: png}, "stills": {shot_id: png}, "depth": {shot_id: png16}}"""
    import torch
    from diffusers import DiffusionPipeline
    from PIL import Image

    out = {"sheets": {}, "stills": {}, "depth": {}}
    shots = [s for s in ep["shots"] if not only or s["id"] in only]
    used = sorted({c for s in shots for c in s.get("chars", [])})
    g = lambda seed: torch.Generator("cuda").manual_seed(seed)

    # 1) text-to-image: character sheets + shots without characters
    t2i = DiffusionPipeline.from_pretrained("Qwen/Qwen-Image", torch_dtype=torch.bfloat16).to("cuda")
    steps, cfg = _fast(t2i, *LORA_FILES[0])
    for i, c in enumerate(used):
        p = (f"{STYLE} Character reference sheet on a plain warm paper background: the same person shown full body "
             f"front view and a large head-and-shoulders portrait. {ep['characters'][c]}")
        img = t2i(prompt=p, negative_prompt=NEG, width=1328, height=1328, num_inference_steps=steps,
                  true_cfg_scale=cfg, generator=g(100 + i)).images[0]
        out["sheets"][c] = _png(img)
        print("sheet", c, flush=True)
    for i, s in enumerate(shots):
        if s.get("chars"):
            continue
        img = t2i(prompt=_prompt(s["still"], s.get("light")), negative_prompt=NEG, width=W, height=H,
                  num_inference_steps=steps, true_cfg_scale=cfg, generator=g(1000 + i)).images[0]
        out["stills"][s["id"]] = _png(img)
        print("still", s["id"], flush=True)
    del t2i
    torch.cuda.empty_cache()

    # 2) shots with characters: edit model fed the character sheets so faces stay consistent
    char_shots = [s for s in shots if s.get("chars")]
    if char_shots:
        from diffusers import QwenImageEditPlusPipeline
        edit = QwenImageEditPlusPipeline.from_pretrained("Qwen/Qwen-Image-Edit-2509", torch_dtype=torch.bfloat16).to("cuda")
        steps, cfg = _fast(edit, *LORA_FILES[1])
        for i, s in enumerate(char_shots):
            refs = [Image.open(io.BytesIO(out["sheets"][c])).convert("RGB") for c in s["chars"][:3]]
            who = "; ".join(f"person {k + 1} is {ep['characters'][c]}" for k, c in enumerate(s["chars"][:3]))
            p = (_prompt(s["still"], s.get("light")) + f" Use the people from the reference images exactly ({who}). "
                 "Vertical 9:16 frame.")
            img = edit(image=refs, prompt=p, negative_prompt=NEG, width=W, height=H, num_inference_steps=steps,
                       true_cfg_scale=cfg, generator=g(2000 + i)).images[0]
            out["stills"][s["id"]] = _png(img)
            print("still", s["id"], s["chars"], flush=True)
        del edit
        torch.cuda.empty_cache()

    # 3) depth maps for the parallax camera
    from transformers import pipeline
    depth = pipeline("depth-estimation", model="depth-anything/Depth-Anything-V2-Small-hf", device=0)
    import numpy as np
    for sid, png in out["stills"].items():
        d = depth(Image.open(io.BytesIO(png)).convert("RGB"))["predicted_depth"].squeeze().float().cpu().numpy()
        d = (d - d.min()) / (d.max() - d.min() + 1e-6)          # 1 = near
        buf = io.BytesIO()
        Image.fromarray((d * 65535).astype(np.uint16)).save(buf, format="PNG")
        out["depth"][sid] = buf.getvalue()
    vol.commit()
    return out


@app.function(image=image, gpu="H100", volumes={"/cache": vol}, timeout=60 * 60)
def make_clips(jobs: list) -> dict:
    """jobs: [{"id", "png" (bytes), "prompt", "last_png" (optional bytes)}] -> {id: mp4 bytes}"""
    import tempfile

    import torch
    from diffusers import WanImageToVideoPipeline
    from diffusers.utils import export_to_video
    from PIL import Image

    pipe = WanImageToVideoPipeline.from_pretrained("Wan-AI/Wan2.2-I2V-A14B-Diffusers", torch_dtype=torch.bfloat16).to("cuda")
    fast = True
    try:  # few-step distill LoRA on both experts (same recipe as the public Wan 2.2 fast Spaces)
        repo, wn = LORA_FILES[2]
        pipe.load_lora_weights(repo, weight_name=wn, adapter_name="lx")
        pipe.load_lora_weights(repo, weight_name=wn, adapter_name="lx2", load_into_transformer_2=True)
        pipe.set_adapters(["lx", "lx2"], adapter_weights=[1.0, 1.0])
        pipe.fuse_lora(adapter_names=["lx"], lora_scale=3.0, components=["transformer"])
        pipe.fuse_lora(adapter_names=["lx2"], lora_scale=1.0, components=["transformer_2"])
        pipe.unload_lora_weights()
    except Exception as e:  # noqa: BLE001
        fast = False
        print("fast LoRA not loaded, using full steps:", e, flush=True)
    vol.commit()

    out = {}
    for i, j in enumerate(jobs):
        first = Image.open(io.BytesIO(j["png"])).convert("RGB").resize((CLIP_W, CLIP_H))
        kw = dict(image=first, prompt=STYLE + " Motion: " + j["prompt"], negative_prompt=NEG + ", static, frozen",
                  height=CLIP_H, width=CLIP_W, num_frames=81,
                  generator=torch.Generator("cuda").manual_seed(3000 + i))
        if j.get("last_png"):
            kw["last_image"] = Image.open(io.BytesIO(j["last_png"])).convert("RGB").resize((CLIP_W, CLIP_H))
        if fast:
            kw.update(num_inference_steps=6, guidance_scale=1.0, guidance_scale_2=1.0)
        else:
            kw.update(num_inference_steps=40, guidance_scale=3.5, guidance_scale_2=3.5)
        frames = pipe(**kw).frames[0]
        with tempfile.NamedTemporaryFile(suffix=".mp4") as f:
            export_to_video(frames, f.name, fps=16)
            out[j["id"]] = pathlib.Path(f.name).read_bytes()
        print("clip", j["id"], flush=True)
    return out


def _png(img):
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    return buf.getvalue()


@app.local_entrypoint()
def main(episode: str, out: str = "build/gpu", only: str = "", skip_clips: bool = False):
    ep = json.loads(pathlib.Path(episode, "shots.json").read_text())
    only_l = [x for x in only.split(",") if x] or None
    o = pathlib.Path(out)
    for sub in ("sheets", "stills", "depth", "clips"):
        (o / sub).mkdir(parents=True, exist_ok=True)
    download.remote()
    res = make_stills.remote(ep, only_l)
    for kind, ext in (("sheets", "png"), ("stills", "png"), ("depth", "png")):
        for k, b in res[kind].items():
            (o / kind / f"{k}.{ext}").write_bytes(b)
    if skip_clips:
        return
    jobs = [{"id": s["id"], "png": res["stills"][s["id"]], "prompt": s["hero"]}
            for s in ep["shots"] if s.get("hero") and s["id"] in res["stills"]]
    if jobs:
        for k, b in make_clips.remote(jobs).items():
            (o / "clips" / f"{k}.mp4").write_bytes(b)
    print(json.dumps({k: len(list((o / k).iterdir())) for k in ("sheets", "stills", "depth", "clips")}))
