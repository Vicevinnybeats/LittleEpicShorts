"""Engine 2: Modal (Starter plan: $1/month without a card; $30/month free credit once a payment method is added).

Called by run.py with only the items the previous engine couldn't make:
  modal run pipeline/gpu/modal_app.py --episode episodes/01-ronald-wayne --out build/gpu --stills s01,s02 --clips s03
Same models as the Hugging Face engine (Qwen-Image, Qwen-Image-Edit-2509, Wan 2.2 I2V 14B) -> same quality.
Character sheets already in <out>/sheets (from another engine) are reused so faces stay the same.
Weights are cached in the Modal volume "littleepic-hf-cache" (downloaded once, on a cheap CPU machine).
"""
import io
import json
import pathlib

import modal

from pipeline_style import NEG, STYLE, edit_prompt, sheet_prompt, shot_prompt

W, H = 928, 1664           # Qwen-Image native 9:16
CLIP_W, CLIP_H = 544, 960  # Wan clip size (upscaled to 1080x1920 in the edit)
REPOS = ["Qwen/Qwen-Image", "Qwen/Qwen-Image-Edit-2509", "Wan-AI/Wan2.2-I2V-A14B-Diffusers"]
LORA_FILES = [("lightx2v/Qwen-Image-Lightning", "Qwen-Image-Lightning-8steps-V1.1.safetensors"),
              ("lightx2v/Qwen-Image-Lightning", "Qwen-Image-Edit-2509/Qwen-Image-Edit-2509-Lightning-8steps-V1.0-bf16.safetensors"),
              ("Kijai/WanVideo_comfy", "Lightx2v/lightx2v_I2V_14B_480p_cfg_step_distill_rank128_bf16.safetensors")]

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
    .add_local_python_source("pipeline_style")
)


@app.function(image=image, volumes={"/cache": vol}, timeout=2 * 60 * 60, cpu=4)
def download(need_stills: bool, need_clips: bool):
    """Fetch weights into the cache volume on a cheap CPU machine (no GPU billed while downloading)."""
    from huggingface_hub import hf_hub_download, snapshot_download
    want = (REPOS[:2] if need_stills else []) + (REPOS[2:] if need_clips else [])
    loras = (LORA_FILES[:2] if need_stills else []) + (LORA_FILES[2:] if need_clips else [])
    for r in want:
        snapshot_download(r)
        print("cached", r, flush=True)
    for r, f in loras:
        try:
            hf_hub_download(r, f)
        except Exception as e:  # noqa: BLE001  (optional speed-up LoRAs)
            print("optional LoRA not found:", r, f, e, flush=True)
    vol.commit()


def _fast(pipe, repo, fname):
    try:
        pipe.load_lora_weights(repo, weight_name=fname)
        pipe.fuse_lora()
        print("lightning LoRA on:", fname, flush=True)
        return 8, 1.0
    except Exception as e:  # noqa: BLE001
        print("lightning LoRA off (full steps):", e, flush=True)
        return 40, 4.0


def _png(img):
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    return buf.getvalue()


@app.function(image=image, gpu="L40S", memory=65536, volumes={"/cache": vol}, timeout=60 * 60)
def make_stills(ep: dict, ids: list, sheets_in: dict) -> dict:
    import torch
    from diffusers import DiffusionPipeline
    from PIL import Image

    out = {"sheets": {}, "stills": {}}
    shots = [s for s in ep["shots"] if s["id"] in ids]
    sheets = dict(sheets_in)
    need = sorted({c for s in shots for c in s.get("chars", [])} - set(sheets))
    g = lambda seed: torch.Generator("cuda").manual_seed(seed)

    t2i = DiffusionPipeline.from_pretrained("Qwen/Qwen-Image", torch_dtype=torch.bfloat16)
    steps, cfg = _fast(t2i, *LORA_FILES[0])
    t2i.enable_model_cpu_offload()  # L40S (48 GB) works without a card on file; H100 needs one
    for i, c in enumerate(need):
        img = t2i(prompt=sheet_prompt(ep["characters"][c]), negative_prompt=NEG, width=1328, height=1328,
                  num_inference_steps=steps, true_cfg_scale=cfg, generator=g(100 + i)).images[0]
        sheets[c] = out["sheets"][c] = _png(img)
    for i, s in enumerate(shots):
        if not s.get("chars"):
            img = t2i(prompt=shot_prompt(s), negative_prompt=NEG, width=W, height=H, num_inference_steps=steps,
                      true_cfg_scale=cfg, generator=g(1000 + i)).images[0]
            out["stills"][s["id"]] = _png(img)
    del t2i
    torch.cuda.empty_cache()

    char_shots = [s for s in shots if s.get("chars")]
    if char_shots:
        from diffusers import QwenImageEditPlusPipeline
        edit = QwenImageEditPlusPipeline.from_pretrained("Qwen/Qwen-Image-Edit-2509", torch_dtype=torch.bfloat16)
        steps, cfg = _fast(edit, *LORA_FILES[1])
        edit.enable_model_cpu_offload()
        for i, s in enumerate(char_shots):
            chars = s["chars"][:3]
            canvas = Image.new("RGB", (W, H), (205, 190, 170))
            refs = [canvas] + [Image.open(io.BytesIO(sheets[c])).convert("RGB") for c in chars]
            img = edit(image=refs, prompt=edit_prompt(s, chars, ep), negative_prompt=NEG, width=W, height=H,
                       num_inference_steps=steps, true_cfg_scale=cfg, generator=g(2000 + i)).images[0]
            out["stills"][s["id"]] = _png(img)
    return out


@app.function(image=image, gpu="L40S", memory=65536, volumes={"/cache": vol}, timeout=60 * 60)
def make_clips(jobs: list) -> dict:
    """jobs: [{"id", "png", "prompt"}] -> {id: mp4 bytes}"""
    import tempfile

    import torch
    from diffusers import WanImageToVideoPipeline
    from diffusers.utils import export_to_video
    from PIL import Image

    pipe = WanImageToVideoPipeline.from_pretrained("Wan-AI/Wan2.2-I2V-A14B-Diffusers", torch_dtype=torch.bfloat16)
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
    pipe.enable_model_cpu_offload()

    out = {}
    for i, j in enumerate(jobs):
        first = Image.open(io.BytesIO(j["png"])).convert("RGB").resize((CLIP_W, CLIP_H))
        kw = dict(image=first, prompt=STYLE + " Motion: " + j["prompt"], negative_prompt=NEG + ", static, frozen",
                  height=CLIP_H, width=CLIP_W, num_frames=81, generator=torch.Generator("cuda").manual_seed(3000 + i))
        kw.update(dict(num_inference_steps=6, guidance_scale=1.0, guidance_scale_2=1.0) if fast else
                  dict(num_inference_steps=40, guidance_scale=3.5, guidance_scale_2=3.5))
        frames = pipe(**kw).frames[0]
        with tempfile.NamedTemporaryFile(suffix=".mp4") as f:
            export_to_video(frames, f.name, fps=16)
            out[j["id"]] = pathlib.Path(f.name).read_bytes()
        print("clip", j["id"], flush=True)
    return out


@app.local_entrypoint()
def main(episode: str, out: str = "build/gpu", stills: str = "", clips: str = ""):
    ep = json.loads(pathlib.Path(episode, "shots.json").read_text())
    o = pathlib.Path(out)
    for sub in ("sheets", "stills", "clips"):
        (o / sub).mkdir(parents=True, exist_ok=True)
    st = [x for x in stills.split(",") if x]
    cl = [x for x in clips.split(",") if x]
    download.remote(bool(st), bool(cl))
    if st:
        sheets_in = {p.stem: p.read_bytes() for p in (o / "sheets").glob("*.png")}
        res = make_stills.remote(ep, st, sheets_in)
        for kind in ("sheets", "stills"):
            for k, b in res[kind].items():
                (o / kind / f"{k}.png").write_bytes(b)
    hero = {s["id"]: s for s in ep["shots"]}
    jobs = [{"id": i, "png": (o / "stills" / f"{i}.png").read_bytes(), "prompt": hero[i]["hero"]}
            for i in cl if (o / "stills" / f"{i}.png").exists()]
    if jobs:
        for k, b in make_clips.remote(jobs).items():
            (o / "clips" / f"{k}.mp4").write_bytes(b)
