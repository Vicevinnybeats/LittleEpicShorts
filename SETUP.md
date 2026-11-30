# Setup: free daily Zelva-style shorts

Everything lives in this repo (**Vicevinnybeats/LittleEpicShorts**). Nothing is needed in Vicevinnybeats/Shorts.
Never paste a key into a chat; only into the GitHub secrets page (step 5).

## How the free GPUs are used
The pipeline tries three free GPU services **in order** and moves on automatically when one is used up:

| # | Engine | Free amount | Models | Quality |
|---|---|---|---|---|
| 1 | **Hugging Face** (ZeroGPU Spaces) | ~5 GPU-minutes a day | Qwen-Image, Qwen-Image-Edit, Wan 2.2 14B | top |
| 2 | **Modal** | $1/month without a card; $30/month with a card on file | same as Hugging Face | top (identical) |
| 3 | **Kaggle** | ~30 GPU hours a week | FLUX.1-schnell, Wan 2.2 5B (what fits its 16 GB card) | a step lower |

Hugging Face and Modal run the **same models**, so switching between them keeps the same quality. Kaggle's card is
too small for the big models, so it uses smaller ones: still good, but a visible step down. That's why it's last.
Each preview includes `engines.json`, showing which engine made which shot.

## Step 1: Gemini voice key (free)
1. **https://aistudio.google.com/apikey** → **Create API key** (or reuse the key from the Shorts repo).

## Step 2: Hugging Face token (free)
1. **https://huggingface.co/settings/tokens** → **Create new token** → type **Read** → name it `littleepic` → **Create**.
2. Copy the token (starts with `hf_`). It makes the daily free GPU minutes count for your account.
3. For using Hugging Face from the chat too: **https://huggingface.co/settings/mcp** → turn on Spaces / Gradio tools
   for your MCP connection, then in Claude **Settings → Connectors → Hugging Face → Disconnect and connect again**
   (the connector still has `gradio=none` until it reconnects).

## Step 3: Modal
1. You're signed up (workspace **vicevinnybeats**, Starter).
2. **https://modal.com/settings/tokens** → **New Token** → copy the **Token ID** (`ak-…`) and **Token Secret** (`as-…`).
3. Without a card Modal caps you at **$1 a month** (your "Usage limit: $1, set by Modal"). That's only about
   15 minutes of GPU time: 1–2 test runs.
   To get the **$30 monthly free credit**: Usage & billing → **Add payment method**, then on **Usage limit** set the
   limit to **$30**. The credit covers everything up to $30, so nothing is charged.
   (Optional: if you'd rather not add a card, skip this; the pipeline then uses Hugging Face + Kaggle.)

## Step 4: Kaggle
1. **https://www.kaggle.com/settings** → **Phone Verification** → verify (no GPU for notebooks without it).
2. Same page → **API** → **Create New Token**. Kaggle now shows a single **API token** (starts with `KGAT_`)
   instead of downloading `kaggle.json`; that's fine. Copy it.
3. Your Kaggle **username** is in the address of your profile: `kaggle.com/<username>`.

## Step 5: GitHub secrets
Open **https://github.com/Vicevinnybeats/LittleEpicShorts/settings/secrets/actions/new** and add one at a time:

| Name | Value |
|---|---|
| `GEMINI_API_KEY` | key from step 1 |
| `HF_TOKEN` | `hf_…` from step 2 |
| `MODAL_TOKEN_ID` | `ak-…` from step 3 |
| `MODAL_TOKEN_SECRET` | `as-…` from step 3 |
| `KAGGLE_API_TOKEN` | `KGAT_…` from step 4 |
| `KAGGLE_USERNAME` | your Kaggle username |

Check them at **https://github.com/Vicevinnybeats/LittleEpicShorts/settings/secrets/actions**.

## Step 6: Run it
1. **https://github.com/Vicevinnybeats/LittleEpicShorts/actions/workflows/make-video.yml** → **Run workflow**.
2. **mode: test** first: 3 shots (s03 garage, s11 night math, s12 dolly zoom), 4 s each, no voice.
3. **mode: full** for the whole video. `engines` sets the order (default `hf,modal,kaggle`).
4. Results: a private **draft release** at https://github.com/Vicevinnybeats/LittleEpicShorts/releases (drafts are visible only to you); Claude copies the preview to your Google Drive.

## Free limits to keep an eye on
- **GitHub Actions**: this repo is public, so Actions minutes are free and unlimited. Secrets stay hidden.
- **Hugging Face**: ~5 GPU-minutes a day, resets 24 h after first use.
- **Modal**: $1/month without card, $30/month with card + limit at $30.
- **Kaggle**: ~30 GPU hours a week.

## What's in the repo
```
episodes/<id>/script.txt, shots.json      script + shot list (stills, characters, camera move, hero clips)
pipeline/gpu/run.py                        engine chain: hf_run.py -> modal_app.py -> kaggle_run.py/kaggle_job.py
pipeline/gpu/pipeline_style.py             the look (one prompt style for every engine)
pipeline/gpu/depth.py                      depth maps on CPU for the 2.5D parallax camera
pipeline/voice/gemini_tts.py, align.py     Gemini voice; own word-timing aligner (faster-whisper + script matching)
pipeline/audio/mix.py                      original music bed + whooshes/impacts + ducking, -15 LUFS
pipeline/edit/render.py                    parallax camera moves, hero clips, transitions, grade, yellow captions
docs/zelva-style-breakdown.md              the measured reference style
```
All models are open-weight and allow commercial use (Qwen-Image / Qwen-Image-Edit / Wan 2.2 / FLUX.1-schnell /
Depth-Anything-V2-Small: Apache-2.0). Caption font: Poppins (SIL OFL).
