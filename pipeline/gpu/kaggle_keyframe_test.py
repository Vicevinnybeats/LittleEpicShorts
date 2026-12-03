# Step 1 of docs/PLAN.md: prove ONE keyframe with Qwen-Image-Edit-2511 at Q3_K_M GGUF on Kaggle's 2x T4.
# Runs INSIDE a private Kaggle GPU notebook (pushed by kaggle_test.py). Writes keyframe.png + metrics.json.
# GPU 0: transformer, Q3_K_M GGUF (unsloth/Qwen-Image-Edit-2511-GGUF, 9.92 GB), fp16 compute (T4: no fp8, no fast bf16)
# GPU 1: Qwen2.5-VL text encoder from Qwen/Qwen-Image-Edit-2511, 4-bit NF4 (bitsandbytes), vision tower fp16
# Speed-up: lightx2v/Qwen-Image-Edit-2511-Lightning 8-step LoRA (falls back to 40 steps if it won't load).
import json
import os
import subprocess
import sys
import time

subprocess.run([sys.executable, "-m", "pip", "install", "-q", "git+https://github.com/huggingface/diffusers",
                "transformers>=4.51", "accelerate", "gguf>=0.10", "bitsandbytes", "peft"], check=True)
# Kaggle ships torchao 0.10; peft refuses to load LoRAs next to a torchao older than 0.16 -> remove it (unused here)
subprocess.run([sys.executable, "-m", "pip", "uninstall", "-y", "torchao"], check=False)

os.environ["PYTORCH_CUDA_ALLOC_CONF"] = "expandable_segments:True"  # reuse reserved-but-free blocks
import torch  # noqa: E402
from PIL import Image  # noqa: E402

T0 = time.time()
M = {"gpus": [torch.cuda.get_device_name(i) for i in range(torch.cuda.device_count())],
     "ram_gb": int(open("/proc/meminfo").read().split()[1]) // 1024 // 1024}
print("machine:", M, flush=True)
REPO = "Qwen/Qwen-Image-Edit-2511"
GGUF = "https://huggingface.co/unsloth/Qwen-Image-Edit-2511-GGUF/blob/main/qwen-image-edit-2511-Q3_K_M.gguf"

from diffusers import GGUFQuantizationConfig, QwenImageEditPlusPipeline, QwenImageTransformer2DModel  # noqa: E402
from transformers import BitsAndBytesConfig, Qwen2_5_VLForConditionalGeneration  # noqa: E402

# fp16 overflowed inside the transformer (NaN latents in tests 4-6) -> bf16 compute (same range as fp32)
tr = QwenImageTransformer2DModel.from_single_file(
    GGUF, quantization_config=GGUFQuantizationConfig(compute_dtype=torch.bfloat16),
    config=REPO, subfolder="transformer", torch_dtype=torch.bfloat16).to("cuda:0")

# T4 has no fused bf16 attention kernel, so PyTorch falls back to one 6.5 GB attention matrix (OOM in test 6).
# Split the queries into chunks: same result, ~0.4 GB per chunk.
_sdpa = torch.nn.functional.scaled_dot_product_attention


def sdpa_chunked(*args, **kw):
    """Accepts positional or keyword (query=, key=, value=, attn_mask=) calls like the real SDPA."""
    names = ["query", "key", "value", "attn_mask"]
    for n, a in zip(names, args):
        kw[n] = a
    extra = args[4:]
    q, mask = kw["query"], kw.get("attn_mask")
    n = q.shape[-2]
    if n <= 1024 or q.dtype != torch.bfloat16:
        return _sdpa(*extra, **kw) if not extra else _sdpa(kw.pop("query"), kw.pop("key"), kw.pop("value"),
                                                           kw.pop("attn_mask", None), *extra, **kw)
    out = []
    for i in range(0, n, 1024):
        part = dict(kw)
        part["query"] = q[..., i:i + 1024, :]
        if mask is not None and mask.dim() >= 2 and mask.shape[-2] == n:
            part["attn_mask"] = mask[..., i:i + 1024, :]
        out.append(_sdpa(part.pop("query"), part.pop("key"), part.pop("value"), part.pop("attn_mask", None),
                         *extra, **part))
    return torch.cat(out, dim=-2)


torch.nn.functional.scaled_dot_product_attention = sdpa_chunked
te = Qwen2_5_VLForConditionalGeneration.from_pretrained(
    REPO, subfolder="text_encoder", quantization_config=BitsAndBytesConfig(
        # int8 matmul (cublasLt) failed on T4 in the vision tower -> 4-bit NF4 with fp16 compute, vision tower unquantized
        load_in_4bit=True, bnb_4bit_quant_type="nf4", bnb_4bit_compute_dtype=torch.float16,
        llm_int8_skip_modules=["visual", "lm_head"]),
    torch_dtype=torch.float16, device_map={"": 1})
pipe = QwenImageEditPlusPipeline.from_pretrained(REPO, transformer=tr, text_encoder=te, torch_dtype=torch.float16)
pipe.vae.to("cuda:0")
# run 4 made NaNs (empty image) in fp16: decode with an fp32 copy of the VAE on cuda:1 (it has ~8 GB free),
# tiled because the full-size decode ran out of memory in run 3
import copy  # noqa: E402
vae32 = copy.deepcopy(pipe.vae).to("cuda:1", torch.float32)
vae32.enable_tiling()
type(pipe)._execution_device = property(lambda self: torch.device("cuda:0"))
_encode = pipe.encode_prompt


def encode_on_gpu1(*a, **k):
    """Text encoder lives on cuda:1: tokenize/encode there, hand the embeddings to the transformer on cuda:0."""
    k["device"] = torch.device("cuda:1")
    emb, mask = _encode(*a, **k)
    M.setdefault("emb_finite", []).append(bool(torch.isfinite(emb).all()))
    return emb.to("cuda:0", pipe.transformer.dtype), (None if mask is None else mask.to("cuda:0"))


pipe.encode_prompt = encode_on_gpu1


def encode_image_fp32(image, generator):
    """Encode the input image with the fp32 VAE copy on cuda:1 (fp16 VAE maths may overflow)."""
    v = vae32
    with torch.no_grad():
        lat = v.encode(image.to("cuda:1", torch.float32)).latent_dist.mode()
    mean = torch.tensor(v.config.latents_mean).view(1, v.config.z_dim, 1, 1, 1).to(lat)
    std = torch.tensor(v.config.latents_std).view(1, v.config.z_dim, 1, 1, 1).to(lat)
    lat = (lat - mean) / std
    M.setdefault("image_latents_finite", []).append(bool(torch.isfinite(lat).all()))
    return lat.to("cuda:0", pipe.transformer.dtype)


pipe._encode_vae_image = encode_image_fp32
M["load_min"] = round((time.time() - T0) / 60, 2)


def load_lora():
    try:
        pipe.load_lora_weights("lightx2v/Qwen-Image-Edit-2511-Lightning",
                               weight_name="Qwen-Image-Edit-2511-Lightning-8steps-V1.0-bf16.safetensors")
        return 8, 1.0, "lightning-8step"
    except Exception as e:  # noqa: BLE001
        return 40, 4.0, f"off ({str(e)[:160]})"


steps, cfg, M["lora"] = load_lora()
print("lora:", M["lora"], flush=True)

STYLE = ("Old hand-inked cartoon cel, like a 1930s animation background painting. Thin dip-pen ink lines in warm "
         "sepia-black with pressure swell and tapered ends, slight wobble; finest marks in translucent dark red. "
         "Flat character fills: cobalt blue, salmon skin, pale cream, one mustard accent. Skin has exactly one darker "
         "shadow tone and one lighter highlight tone. Large lumpy caricature head with small features crowded to the "
         "centre, small hooded eyes with lilac whites and a heavy upper lash line. Texture made of ticks, dots and short "
         "dash rows, no long hatching. Light and shadow split into two flat tones with hard diagonal edges. "
         "Subtle paper grain. No text, no letters.")
SCENE = ("Night, 2008, inside a cavernous rocket factory: a caricature of Elon Musk at age 37 (short dark hair, broad "
         "jaw, worried frown), standing alone beside a half-built silver rocket, holding a sheet of bills. One warm "
         "salmon light shaft from a high window across a cool cobalt room, a single sparkle glint on the rocket. "
         "Vertical composition, medium-wide shot, defocused background.")
canvas = Image.new("RGB", (768, 1344), (236, 226, 204))
neg = "photo, photorealistic, 3d render, thick uniform outlines, text, watermark, blurry, extra fingers"
for d in range(torch.cuda.device_count()):
    torch.cuda.reset_peak_memory_stats(d)
PROMPT = "Replace the blank image with this scene. " + SCENE + " Style: " + STYLE


def decode(lat):
    """Same maths as the pipeline's own decode, but on cuda:1 in fp32."""
    v = vae32
    lat = pipe._unpack_latents(lat, 1344, 768, pipe.vae_scale_factor).to("cuda:1", torch.float32)
    mean = torch.tensor(v.config.latents_mean).view(1, v.config.z_dim, 1, 1, 1).to(lat)
    std = 1.0 / torch.tensor(v.config.latents_std).view(1, v.config.z_dim, 1, 1, 1).to(lat)
    with torch.no_grad():
        im = v.decode(lat / std + mean, return_dict=False)[0][:, :, 0]
    M["decoded_finite"] = bool(torch.isfinite(im).all())
    return pipe.image_processor.postprocess(im, output_type="pil")[0]


def run(seed, tag):
    torch.cuda.empty_cache()
    t = time.time()
    lat = pipe(image=[canvas], prompt=PROMPT, negative_prompt=neg if cfg > 1 else None, true_cfg_scale=cfg,
               num_inference_steps=steps, height=1344, width=768, output_type="latent",
               generator=torch.Generator("cpu").manual_seed(seed)).images
    M[f"latents_finite_{tag}"] = ok = bool(torch.isfinite(lat).all())
    print("latents", tag, "finite" if ok else "NaN/inf", flush=True)
    img = decode(lat) if ok else None
    return img, round((time.time() - t) / 60, 2)


img, mins = run(7, "bf16")
if False:  # fp16 retry path no longer used
    # the transformer overflowed in fp16 -> same GGUF weights with bf16 compute (slower on T4, but range-safe)
    try:
        import gc  # noqa: E402
        pipe.unload_lora_weights()
        pipe.transformer = None
        del tr
        gc.collect()
        torch.cuda.empty_cache()
        M["vram_after_free_gb"] = round(torch.cuda.memory_allocated(0) / 1e9, 2)
        pipe.transformer = QwenImageTransformer2DModel.from_single_file(
            GGUF, quantization_config=GGUFQuantizationConfig(compute_dtype=torch.bfloat16),
            config=REPO, subfolder="transformer", torch_dtype=torch.bfloat16).to("cuda:0")
        steps, cfg, M["lora_bf16"] = load_lora()
        img, mins = run(7, "bf16")
    except Exception as e:  # noqa: BLE001
        M["bf16_error"] = str(e)[:300]
        print("bf16 retry failed:", e, flush=True)
import numpy as np  # noqa: E402
if img is not None:
    a = np.asarray(img, dtype=np.float32)
    M["blank_or_nan"] = bool((not np.isfinite(a).all()) or a.std() < 3)
    img.save("/kaggle/working/keyframe.png")
M["minutes_per_image"] = mins
M["steps"] = steps
M["peak_vram_gb"] = {f"cuda:{d}": round(torch.cuda.max_memory_allocated(d) / 1e9, 2)
                     for d in range(torch.cuda.device_count())}
M["total_min"] = round((time.time() - T0) / 60, 2)
json.dump(M, open("/kaggle/working/metrics.json", "w"), indent=1)
print("METRICS", json.dumps(M), flush=True)
