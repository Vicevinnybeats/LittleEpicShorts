# Plan: free daily ink-cel shorts on Kaggle (owner decision 2026-12-03)

Owner's choice: **prompt 1 (Kaggle daily pipeline) + prompt 2 (Qwen-Image-Edit keyframes + Wan 2.2 motion)**,
with the **art style of prompt 3** (old hand-inked cartoon cel, `library/style/ink-cel.md`) and the
**constant camera movement of the 3 Zelva references** (`library/style/camera-rules.md`).
Characters are **reused across stories** (`library/characters/registry.json`); textures, sets and the style
anchor live in `library/` and are indexed by mybrain. **Status: planned, nothing rendered yet.**

## Hard constraints
- $0, no credit card anywhere, one Kaggle account, no parallel sessions.
- GPU: Kaggle 2x Tesla T4 16 GB (confirmed in our run: 31 GB RAM), ~30 GPU-h/week, 12 h max session,
  20 GB in /kaggle/working. No fp8 on T4: fp16 or GGUF only.
- Target 31 shorts/month (7-8/week).

## Models (verified on Hugging Face 2026-12-03, all Apache-2.0, not gated)
| Stage | Model | File | Size |
|---|---|---|---|
| Keyframes | Qwen-Image-Edit-2511 GGUF | `unsloth/Qwen-Image-Edit-2511-GGUF` / `qwen-image-edit-2511-Q3_K_M.gguf` | 9.92 GB |
| (not on 1 T4) | same, Q4_K_M | `qwen-image-edit-2511-Q4_K_M.gguf` | 12.84 GB, too big with encoder |
| Motion | Wan 2.2 TI2V-5B | `Wan-AI/Wan2.2-TI2V-5B-Diffusers` or `QuantStack/Wan2.2-TI2V-5B-GGUF` (Q8_0 5.40 GB) | |
Not allowed: Qwen-Image-2.1 / 2.1-Turbo (non-commercial licence); Wan 14B (too slow for the daily budget on T4).

## Short format
8 shots x 5 s = 40 s. `generated_shots: 5` (Wan clips), 3 stills with 2.5D camera moves; drops to 3
automatically when the weekly quota gets thin. Keyframes 768x1344, clips 480p, upscaled to 1080x1920 on CPU.

## Measured so far (from our Kaggle test runs)
- Wan 2.2 TI2V-5B, 73 frames 480x864, 30 steps, 2x T4 (`device_map="balanced"`): **7.3 min** denoising, then
  out of memory in the final VAE decode (fix: tiled/sliced decode). Estimate for 5 s (121 frames): ~12-14 min.
- **Qwen-Image-Edit-2511 Q3_K_M keyframe (Kaggle test 8, 2026-12-03): works.** 768x1344, Lightning 8 steps,
  **14.1 min/image**, load 4.1 min, peak VRAM 13.7 GB (GPU 0) + 7.2 GB (GPU 1). Needs: bf16 compute (fp16 -> NaN),
  query-chunked attention (bf16 SDPA on T4 = one 6.5 GB matrix -> OOM), text encoder NF4 on GPU 1 (int8 cublasLt fails
  on T4), fp32 VAE on GPU 1, torchao removed. fp16 was 1.9 min/image but produced NaN.
  Look: right palette and light, but a clean modern cartoon (not yet old ink-cel), face not clearly Musk.
- Estimated GPU per short: ~5 clips x 13 min + ~10 keyframes ~= 1.3 h -> ~9-10 h/week for 7 shorts (of 30).

## Order of work (stop for the owner after each)
1. ONE keyframe at Q3_K_M: minutes/image, peak VRAM, does a face hold up -> show image.
2. Style anchor + three-view character sheet -> **owner approval** (everything later depends on them).
3. ONE 5 s clip at 480p: minutes/clip, VRAM. If > ~20 min: stop and report.
4. ONE full 8-shot short with captions + audio -> file size, path.
5. Daily schedule (check Kaggle's notebook schedule option in the owner's account; not verified yet).

## Open points
- **Kaggle scheduling**: not confirmed in Kaggle docs; check in the notebook's settings at step 5.
- **Delivery without a card**: Cloudflare R2 may ask for a payment method -> use a private GitHub draft
  release (token stored as a Kaggle secret) or Google Drive instead.
- **Real people**: prompt 3 forbids living people (e.g. Ronald Wayne is alive). Owner decides per story;
  historical (deceased) figures as caricatures are fine.
- Existing editor = `pipeline/edit/render.py` + `pipeline/audio/mix.py` (the `build_short.py` /
  `shots.example.json` / `Anton.ttf` named in prompt 1 don't exist in this repo); captions to be moved to
  `#ffe21a` and above 72% of the height per the style bible.

## Topics (owner 2026-12-03)
- Episode 1 = "He Had Money For One Last Rocket" (Musk, 2008), caricature of a living public figure, facts only.
- **After episode 1: no more famous-people stories.** Next topics are original/non-celebrity stories (to be pitched).
- Delivery: finished videos go to the owner's Google Drive (tests uploaded via the Drive connector; daily runs
  need a one-time Drive permission for Kaggle at step 5).
