# One whole episode on Kaggle's free 2x T4, in ONE private notebook run (pushed by kaggle_episode_run.py):
#   stage 1  keyframes: Qwen-Image-Edit-2511 Q3_K_M GGUF, bf16 compute, Lightning 8 steps (settings proven in
#            kaggle_keyframe_test.py, test 8: 14.1 min/image at 768x1344)
#   stage 2  clips: Wan 2.2 TI2V-5B, 480x864, 121 frames (5 s), from the keyframes of the shots marked "gen"
# Each stage runs in its own process (memory is fully released between them). Everything is timed into timing.json.
# Writes /kaggle/working/stills/<id>.png, /kaggle/working/clips/<id>.mp4, timing.json.
import json
import os
import subprocess
import sys
import time

EP = None  # filled in by kaggle_episode_run.py
OUT = "/kaggle/working"
T0 = time.time()
subprocess.run([sys.executable, "-m", "pip", "install", "-q", "git+https://github.com/huggingface/diffusers",
                "transformers>=4.51", "accelerate", "gguf>=0.10", "bitsandbytes", "peft", "sentencepiece",
                "protobuf", "ftfy", "imageio[ffmpeg]"], check=True)
# Kaggle ships torchao 0.10; peft refuses to load LoRAs next to a torchao older than 0.16
subprocess.run([sys.executable, "-m", "pip", "uninstall", "-y", "torchao"], check=False)
os.makedirs(f"{OUT}/stills", exist_ok=True)
os.makedirs(f"{OUT}/clips", exist_ok=True)
json.dump(EP, open("/tmp/ep.json", "w"))
TIMING = {"install_min": round((time.time() - T0) / 60, 2)}


def save_timing():
    TIMING["total_min"] = round((time.time() - T0) / 60, 2)
    json.dump(TIMING, open(f"{OUT}/timing.json", "w"), indent=1)


COMMON = r'''
import json, os, time, torch, numpy as np
os.environ.setdefault("PYTORCH_CUDA_ALLOC_CONF", "expandable_segments:True")
from PIL import Image
EP = json.load(open("/tmp/ep.json")); OUT = "/kaggle/working"
T = {}
def log(*a):
    print(*a, flush=True)
def done(name):
    old = json.load(open(f"{OUT}/stage_{name}.json")) if os.path.exists(f"{OUT}/stage_{name}.json") else {}
    old.update(T); json.dump(old, open(f"{OUT}/stage_{name}.json", "w"), indent=1)
# T4 has no fused bf16 attention kernel: PyTorch falls back to one huge attention matrix (OOM). Chunk the queries.
_sdpa = torch.nn.functional.scaled_dot_product_attention
def sdpa_chunked(*args, **kw):
    for n, a in zip(["query", "key", "value", "attn_mask"], args):
        kw[n] = a
    extra = args[4:]
    q, mask = kw["query"], kw.get("attn_mask")
    n = q.shape[-2]
    if n <= 1024 or q.dtype != torch.bfloat16:
        return _sdpa(kw.pop("query"), kw.pop("key"), kw.pop("value"), kw.pop("attn_mask", None), *extra, **kw)
    out = []
    for i in range(0, n, 1024):
        p = dict(kw)
        p["query"] = q[..., i:i + 1024, :]
        if mask is not None and mask.dim() >= 2 and mask.shape[-2] == n:
            p["attn_mask"] = mask[..., i:i + 1024, :]
        out.append(_sdpa(p.pop("query"), p.pop("key"), p.pop("value"), p.pop("attn_mask", None), *extra, **p))
    return torch.cat(out, dim=-2)
torch.nn.functional.scaled_dot_product_attention = sdpa_chunked
'''

KEYFRAMES = COMMON + r'''
import copy
from diffusers import GGUFQuantizationConfig, QwenImageEditPlusPipeline, QwenImageTransformer2DModel
from transformers import BitsAndBytesConfig, Qwen2_5_VLForConditionalGeneration
REPO = "Qwen/Qwen-Image-Edit-2511"
GGUF = "https://huggingface.co/unsloth/Qwen-Image-Edit-2511-GGUF/blob/main/qwen-image-edit-2511-Q3_K_M.gguf"
t = time.time()
tr = QwenImageTransformer2DModel.from_single_file(  # fp16 -> NaN (tests 4-6), bf16 works (test 8)
    GGUF, quantization_config=GGUFQuantizationConfig(compute_dtype=torch.bfloat16),
    config=REPO, subfolder="transformer", torch_dtype=torch.bfloat16).to("cuda:0")
te = Qwen2_5_VLForConditionalGeneration.from_pretrained(  # int8 fails on T4 -> NF4, vision tower unquantized
    REPO, subfolder="text_encoder", quantization_config=BitsAndBytesConfig(
        load_in_4bit=True, bnb_4bit_quant_type="nf4", bnb_4bit_compute_dtype=torch.float16,
        llm_int8_skip_modules=["visual", "lm_head"]),
    torch_dtype=torch.float16, device_map={"": 1})
pipe = QwenImageEditPlusPipeline.from_pretrained(REPO, transformer=tr, text_encoder=te, torch_dtype=torch.float16)
pipe.vae.to("cuda:0")
vae32 = copy.deepcopy(pipe.vae).to("cuda:1", torch.float32)
vae32.enable_tiling()
type(pipe)._execution_device = property(lambda self: torch.device("cuda:0"))
_encode = pipe.encode_prompt
def encode_on_gpu1(*a, **k):
    k["device"] = torch.device("cuda:1")
    emb, mask = _encode(*a, **k)
    return emb.to("cuda:0", pipe.transformer.dtype), (None if mask is None else mask.to("cuda:0"))
pipe.encode_prompt = encode_on_gpu1
def encode_image_fp32(image, generator):
    v = vae32
    with torch.no_grad():
        lat = v.encode(image.to("cuda:1", torch.float32)).latent_dist.mode()
    mean = torch.tensor(v.config.latents_mean).view(1, v.config.z_dim, 1, 1, 1).to(lat)
    std = torch.tensor(v.config.latents_std).view(1, v.config.z_dim, 1, 1, 1).to(lat)
    return ((lat - mean) / std).to("cuda:0", pipe.transformer.dtype)
pipe._encode_vae_image = encode_image_fp32
pipe.load_lora_weights("lightx2v/Qwen-Image-Edit-2511-Lightning",
                       weight_name="Qwen-Image-Edit-2511-Lightning-8steps-V1.0-bf16.safetensors")
T["keyframes_load_min"] = round((time.time() - t) / 60, 2); done("keyframes")
W, H = EP["size"]
canvas = Image.new("RGB", (W, H), (236, 226, 204))
def decode(lat):
    v = vae32
    lat = pipe._unpack_latents(lat, H, W, pipe.vae_scale_factor).to("cuda:1", torch.float32)
    mean = torch.tensor(v.config.latents_mean).view(1, v.config.z_dim, 1, 1, 1).to(lat)
    std = 1.0 / torch.tensor(v.config.latents_std).view(1, v.config.z_dim, 1, 1, 1).to(lat)
    with torch.no_grad():
        im = v.decode(lat / std + mean, return_dict=False)[0][:, :, 0]
    return pipe.image_processor.postprocess(im, output_type="pil")[0]
T["keyframe_min"] = {}
for i, s in enumerate(EP["keyframes"]):
    path = f"{OUT}/stills/{s['id']}.png"
    if os.path.exists(path):
        continue
    t = time.time()
    torch.cuda.empty_cache()
    lat = pipe(image=[canvas], prompt=s["prompt"], negative_prompt=None, true_cfg_scale=1.0, num_inference_steps=8,
               height=H, width=W, output_type="latent", generator=torch.Generator("cpu").manual_seed(100 + i)).images
    if not torch.isfinite(lat).all():
        log("still", s["id"], "NaN - skipped"); continue
    decode(lat).save(path)
    T["keyframe_min"][s["id"]] = round((time.time() - t) / 60, 2); done("keyframes")
    log("still", s["id"], T["keyframe_min"][s["id"]], "min")
T["keyframes_peak_vram_gb"] = [round(torch.cuda.max_memory_allocated(d) / 1e9, 2) for d in range(2)]
done("keyframes")
'''

CLIPS = COMMON + r'''
from diffusers import WanImageToVideoPipeline
from diffusers.utils import export_to_video
t = time.time()
pipe = WanImageToVideoPipeline.from_pretrained("Wan-AI/Wan2.2-TI2V-5B-Diffusers", torch_dtype=torch.float16,
                                               device_map="balanced")
pipe.vae.enable_tiling()  # the earlier Kaggle run ran out of memory in the full-size video decode
T["clips_load_min"] = round((time.time() - t) / 60, 2); done("clips")
W, H, NF = 480, 864, EP["frames"]
T["clip_min"] = {}
for i, c in enumerate(EP["clips"]):
    src, dst = f"{OUT}/stills/{c['id']}.png", f"{OUT}/clips/{c['id']}.mp4"
    if not os.path.exists(src) or os.path.exists(dst):
        continue
    t = time.time()
    torch.cuda.empty_cache()
    img = Image.open(src).convert("RGB").resize((W, H), Image.LANCZOS)
    frames = pipe(image=img, prompt=c["prompt"], negative_prompt=EP["neg"], height=H, width=W, num_frames=NF,
                  num_inference_steps=30, guidance_scale=5.0,
                  generator=torch.Generator("cpu").manual_seed(3000 + i)).frames[0]
    a = np.asarray(frames, dtype=np.float32)
    if not np.isfinite(a).all() or a.std() < 0.01:
        log("clip", c["id"], "NaN/blank - skipped (parallax fallback)"); T["clip_min"][c["id"]] = "nan"; done("clips")
        continue
    export_to_video(frames, dst, fps=24)
    T["clip_min"][c["id"]] = round((time.time() - t) / 60, 2); done("clips")
    log("clip", c["id"], T["clip_min"][c["id"]], "min")
T["clips_peak_vram_gb"] = [round(torch.cuda.max_memory_allocated(d) / 1e9, 2) for d in range(2)]
done("clips")
'''

for name, code in (("keyframes", KEYFRAMES), ("clips", CLIPS)):
    open(f"/tmp/{name}.py", "w").write(code)
    t = time.time()
    r = subprocess.run([sys.executable, f"/tmp/{name}.py"])
    TIMING[f"{name}_stage_min"] = round((time.time() - t) / 60, 2)
    TIMING[f"{name}_exit"] = r.returncode
    if os.path.exists(f"{OUT}/stage_{name}.json"):
        TIMING[name] = json.load(open(f"{OUT}/stage_{name}.json"))
    print(f"stage {name}: exit {r.returncode}, {TIMING[f'{name}_stage_min']} min", flush=True)
    save_timing()
print("TIMING", json.dumps(TIMING), flush=True)
