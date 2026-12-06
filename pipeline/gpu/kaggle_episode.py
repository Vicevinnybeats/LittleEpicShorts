# One whole episode on Kaggle's free 2x T4, in ONE private notebook run (pushed by kaggle_episode_run.py):
#   stage 1  keyframes: Qwen-Image-Edit-2511 Q3_K_M GGUF, bf16 compute (recipe proven in kaggle_keyframe_test.py, test 8),
#            Lightning 4 steps, 640x1136. First one reference sheet per character, then every shot is drawn FROM those
#            sheets (multi-image edit) so faces and clothes stay the same. Reference images enter at 512x512.
#   stage 2  clips: Wan 2.2 I2V-A14B (Apache-2.0) as Q4_K_M GGUF, high-noise expert on GPU 0, low-noise on GPU 1,
#            lightx2v Lightning 4-step LoRA, 576x1024, 49 frames (3 s at 16 fps). (TI2V-5B was dropped: soft, warped.)
#   Both stages upscale with Real-ESRGAN animevideov3 (pipeline/gpu/upscale.py, copied in by the runner).
# Each stage runs in its own process (memory is fully released between them). Everything is timed into timing.json.
# Writes /kaggle/working/stills/<id>.png, /kaggle/working/clips/<id>.mp4, timing.json.
import json
import os
import subprocess
import sys
import time

EP = None  # filled in by kaggle_episode_run.py
UPSCALE = None  # filled in by kaggle_episode_run.py (source of upscale.py)
OUT = "/kaggle/working"
T0 = time.time()
subprocess.run([sys.executable, "-m", "pip", "install", "-q", "git+https://github.com/huggingface/diffusers",
                "transformers>=4.51", "accelerate", "gguf>=0.10", "bitsandbytes", "peft", "sentencepiece",
                "protobuf", "ftfy", "imageio[ffmpeg]"], check=True)
# Kaggle ships torchao 0.10; peft refuses to load LoRAs next to a torchao older than 0.16
subprocess.run([sys.executable, "-m", "pip", "uninstall", "-y", "torchao"], check=False)
os.makedirs(f"{OUT}/stills", exist_ok=True)
for d in ("clips", "sheets", "raw"):
    os.makedirs(f"{OUT}/{d}", exist_ok=True)
subprocess.run(["wget", "-q", "-O", "/tmp/av3.pth", "https://github.com/xinntao/Real-ESRGAN/releases/download/v0.2.5.0/realesr-animevideov3.pth"], check=False)
open("/tmp/upscale.py", "w").write(UPSCALE)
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
import sys; sys.path.insert(0, "/tmp")
def upscaler(dev):
    import upscale as U
    if not os.path.exists("/tmp/av3.pth"):
        return None
    net = U.load("/tmp/av3.pth", dev, half=True)
    return lambda rgb, size: U.upscale(net, rgb, size)
'''

KEYFRAMES = COMMON + r'''
import copy
import diffusers.pipelines.qwenimage.pipeline_qwenimage_edit_plus as QE
from diffusers import GGUFQuantizationConfig, QwenImageEditPlusPipeline, QwenImageTransformer2DModel
from transformers import BitsAndBytesConfig, Qwen2_5_VLForConditionalGeneration
QE.VAE_IMAGE_SIZE = 512 * 512  # reference images enter at 512x512 (default 1024x1024 = 4x the tokens)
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
                       weight_name="Qwen-Image-Edit-2511-Lightning-4steps-V1.0-bf16.safetensors")
up = upscaler("cuda:1")
T["keyframes_load_min"] = round((time.time() - t) / 60, 2); done("keyframes")
canvas = Image.new("RGB", (512, 512), (236, 226, 204))
def decode(lat, W, H):
    v = vae32
    lat = pipe._unpack_latents(lat, H, W, pipe.vae_scale_factor).to("cuda:1", torch.float32)
    mean = torch.tensor(v.config.latents_mean).view(1, v.config.z_dim, 1, 1, 1).to(lat)
    std = 1.0 / torch.tensor(v.config.latents_std).view(1, v.config.z_dim, 1, 1, 1).to(lat)
    with torch.no_grad():
        im = v.decode(lat / std + mean, return_dict=False)[0][:, :, 0]
    return pipe.image_processor.postprocess(im, output_type="pil")[0]
def make(prompt, refs, W, H, seed):
    imgs = [Image.open(f"{OUT}/{r}.png").convert("RGB") for r in refs if os.path.exists(f"{OUT}/{r}.png")]
    if len(imgs) < len(refs):
        log("  missing reference:", refs)
    torch.cuda.empty_cache()
    lat = pipe(image=imgs or [canvas], prompt=prompt, negative_prompt=None, true_cfg_scale=1.0,
               num_inference_steps=EP["steps"], height=H, width=W, output_type="latent",
               generator=torch.Generator("cpu").manual_seed(seed)).images
    if not torch.isfinite(lat).all():
        return None
    return decode(lat, W, H)
T["sheet_min"], T["keyframe_min"] = {}, {}
for i, s in enumerate(EP["sheets"]):
    if os.path.exists(f"{OUT}/sheets/{s['id']}.png"):
        continue
    t = time.time()
    im = make(s["prompt"], s["refs"], *EP["sheet_size"], 500 + i)
    if im is None:
        log("sheet", s["id"], "NaN - skipped"); continue
    im.save(f"{OUT}/sheets/{s['id']}.png")
    T["sheet_min"][s["id"]] = round((time.time() - t) / 60, 2); done("keyframes")
    log("sheet", s["id"], T["sheet_min"][s["id"]], "min")
W, H = EP["size"]
for i, s in enumerate(EP["keyframes"]):
    if os.path.exists(f"{OUT}/raw/{s['id']}.png"):
        continue
    t = time.time()
    im = make(s["prompt"], s["refs"], W, H, 100 + i)
    if im is None:
        log("still", s["id"], "NaN - skipped"); continue
    im.save(f"{OUT}/raw/{s['id']}.png")
    big = up(np.asarray(im), tuple(EP["still_out"])) if up else np.asarray(im.resize(tuple(EP["still_out"]), Image.LANCZOS))
    Image.fromarray(big).save(f"{OUT}/stills/{s['id']}.png")
    T["keyframe_min"][s["id"]] = round((time.time() - t) / 60, 2); done("keyframes")
    log("still", s["id"], T["keyframe_min"][s["id"]], "min")
T["keyframes_peak_vram_gb"] = [round(torch.cuda.max_memory_allocated(d) / 1e9, 2) for d in range(2)]
done("keyframes")
'''

CLIPS = COMMON + r'''
from diffusers import GGUFQuantizationConfig, WanImageToVideoPipeline, WanTransformer3DModel
from diffusers.utils import export_to_video
REPO = "Wan-AI/Wan2.2-I2V-A14B-Diffusers"
GG = "https://huggingface.co/QuantStack/Wan2.2-I2V-A14B-GGUF/blob/main/{0}/Wan2.2-I2V-A14B-{0}-Q4_K_M.gguf"
LORA = "lightx2v/Wan2.2-Lightning"
LDIR = "Wan2.2-I2V-A14B-4steps-lora-rank64-Seko-V1/"
todo = [c for c in EP["clips"] if os.path.exists(f"{OUT}/raw/{c['id']}.png") and not os.path.exists(f"{OUT}/clips/{c['id']}.mp4")]
t = time.time()
# 1) text embeddings first (UMT5-XXL, bf16: fp16 overflows), then free that GPU memory
tp = WanImageToVideoPipeline.from_pretrained(REPO, transformer=None, transformer_2=None, vae=None, torch_dtype=torch.bfloat16)
tp.text_encoder.to("cuda:0")
EMB = {}
with torch.no_grad():
    for c in todo:
        pe, _ = tp.encode_prompt(prompt=c["prompt"], do_classifier_free_guidance=False, max_sequence_length=512,
                                  device=torch.device("cuda:0"))
        EMB[c["id"]] = pe.to("cpu", torch.float16)
del tp; torch.cuda.empty_cache()
T["clips_text_min"] = round((time.time() - t) / 60, 2); done("clips")
# 2) the two 14B experts as Q4_K_M GGUF, one per GPU
q = GGUFQuantizationConfig(compute_dtype=torch.float16)
t1 = WanTransformer3DModel.from_single_file(GG.format("HighNoise"), quantization_config=q, config=REPO,
                                            subfolder="transformer", torch_dtype=torch.float16).to("cuda:0")
t2 = WanTransformer3DModel.from_single_file(GG.format("LowNoise"), quantization_config=q, config=REPO,
                                            subfolder="transformer_2", torch_dtype=torch.float16).to("cuda:1")
def mv(x, d):
    if torch.is_tensor(x):
        return x.to(d)
    if isinstance(x, (list, tuple)):
        return type(x)(mv(v, d) for v in x)
    if isinstance(x, dict):
        return {k: mv(v, d) for k, v in x.items()}
    return x
t2.register_forward_pre_hook(lambda m, a, k: (mv(a, "cuda:1"), mv(k, "cuda:1")), with_kwargs=True)
t2.register_forward_hook(lambda m, a, k, o: mv(o, "cuda:0"), with_kwargs=True)
pipe = WanImageToVideoPipeline.from_pretrained(REPO, transformer=t1, transformer_2=t2, text_encoder=None,
                                               tokenizer=None, torch_dtype=torch.float16)
pipe.vae.to("cuda:0", torch.float32)
pipe.vae.enable_tiling()
type(pipe)._execution_device = property(lambda self: torch.device("cuda:0"))
pipe.load_lora_weights(LORA, weight_name=LDIR + "high_noise_model.safetensors", adapter_name="light")
pipe.load_lora_weights(LORA, weight_name=LDIR + "low_noise_model.safetensors", adapter_name="light2",
                       load_into_transformer_2=True)
pipe.set_adapters(["light", "light2"], adapter_weights=[1.0, 1.0])
up = upscaler("cuda:1")
T["clips_load_min"] = round((time.time() - t) / 60, 2); done("clips")
W, H, NF = EP["clip_size"][0], EP["clip_size"][1], EP["frames"]
T["clip_min"] = {}
for i, c in enumerate(todo):
    t = time.time()
    torch.cuda.empty_cache()
    img = Image.open(f"{OUT}/raw/{c['id']}.png").convert("RGB").resize((W, H), Image.LANCZOS)
    pe = EMB[c["id"]].to("cuda:0")
    frames = pipe(image=img, prompt_embeds=pe, height=H, width=W, num_frames=NF, num_inference_steps=4,
                  guidance_scale=1.0, guidance_scale_2=1.0, output_type="np",
                  generator=torch.Generator("cpu").manual_seed(3000 + i)).frames[0]
    a = np.asarray(frames, dtype=np.float32)
    if not np.isfinite(a).all() or a.std() < 0.01:
        log("clip", c["id"], "NaN/blank - skipped (2.5D camera instead)"); T["clip_min"][c["id"]] = "nan"; done("clips")
        continue
    u8 = (np.clip(a, 0, 1) * 255 + 0.5).astype(np.uint8)
    if up:
        u8 = [up(f, tuple(EP["clip_out"])) for f in u8]
    export_to_video([f.astype(np.float32) / 255.0 for f in u8], f"{OUT}/clips/{c['id']}.mp4", fps=16)
    T["clip_min"][c["id"]] = round((time.time() - t) / 60, 2); done("clips")
    log("clip", c["id"], T["clip_min"][c["id"]], "min")
T["clips_peak_vram_gb"] = [round(torch.cuda.max_memory_allocated(d) / 1e9, 2) for d in range(2)]
done("clips")
'''

import shutil  # noqa: E402

for name, code in (("keyframes", KEYFRAMES), ("clips", CLIPS)):
    if name == "clips" and not EP["clips"]:  # stills-only run (style test)
        continue
    if name == "clips":  # the Qwen files (~27 GB) are not needed any more: make room for Wan (~34 GB)
        hub = os.path.expanduser("~/.cache/huggingface/hub")
        for d in os.listdir(hub) if os.path.isdir(hub) else []:
            if "qwen" in d.lower():
                shutil.rmtree(os.path.join(hub, d), ignore_errors=True)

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
