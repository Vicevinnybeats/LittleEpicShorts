# Setup: free daily Zelva-style shorts

Everything lives in this repo (**Vicevinnybeats/LittleEpicShorts**). Nothing is needed in Vicevinnybeats/Shorts.
You need 3 free accounts and 4–6 GitHub secrets. Never paste a key into a chat; only into the GitHub secrets page.

## Step 1: Gemini voice key (free)
1. Open **https://aistudio.google.com/apikey** and sign in with Google.
2. Click **Create API key** (or copy the key you already made for the Shorts repo; the same key works).
3. Keep the tab open for step 4.

## Step 2: Modal (main GPU, $30 free credit every month)
1. Sign up at **https://modal.com/signup** ("Continue with GitHub" is easiest).
2. Open **https://modal.com/settings/tokens** and click **New Token**.
   You get a **Token ID** (starts with `ak-`) and a **Token Secret** (starts with `as-`). Copy both.
3. Recommended: in Modal **Settings → Usage & Billing**, set a spending limit so nothing is charged beyond the free
   credit. If Modal asks for a card to unlock the full $30/month, the limit keeps it at €0.

## Step 3: Kaggle (backup GPU, ~30 free hours a week)
1. Sign up at **https://www.kaggle.com/account/login?phase=startRegisterTab**.
2. Open **https://www.kaggle.com/settings** → **Phone Verification** → verify your phone
   (without this Kaggle gives notebooks no GPU and no internet, and the automation can't run).
3. On the same page, under **API**, click **Create New Token**. A file `kaggle.json` downloads:
   `{"username": "...", "key": "..."}`.

## Step 4: Put the keys into GitHub secrets
Open **https://github.com/Vicevinnybeats/LittleEpicShorts/settings/secrets/actions/new** and add one secret at a time
(Name + Secret, then **Add secret**):

| Name | Value | Needed? |
|---|---|---|
| `GEMINI_API_KEY` | the key from step 1 | yes |
| `MODAL_TOKEN_ID` | `ak-…` from step 2 | yes |
| `MODAL_TOKEN_SECRET` | `as-…` from step 2 | yes |
| `KAGGLE_USERNAME` | `username` from kaggle.json | backup |
| `KAGGLE_KEY` | `key` from kaggle.json | backup |

Check the list at **https://github.com/Vicevinnybeats/LittleEpicShorts/settings/secrets/actions**.

## Step 5: Run it
1. Open **https://github.com/Vicevinnybeats/LittleEpicShorts/actions/workflows/make-video.yml**
2. Click **Run workflow** →
   - **test** first: 3 shots (s03 garage, s11 night math, s12 dolly zoom), 4 s each, no voice. Cheap quality check.
   - **full** when the test looks good: the whole video with voice, music, captions.
3. The first run downloads the models once (~150 GB into Modal's cache, on a cheap CPU machine), so it takes longer.
4. When it's done, the run summary shows a link. All previews: **https://github.com/Vicevinnybeats/LittleEpicShorts/tree/previews**
   (private; nothing is published or uploaded anywhere).

## Optional: Hugging Face quick tests from chat
**https://huggingface.co/settings/mcp** → allow Spaces (Gradio) for your MCP connection, so Claude can try single
shots on free Hugging Face GPUs directly from the chat.

## Free limits to keep an eye on
- **GitHub Actions** (this repo is private): 2,000 free minutes a month. A full video ≈ 30–60 min (mostly waiting
  for the GPU), so ~1 video a day fits. Usage: **https://github.com/settings/billing**
- **Modal**: $30/month. Rough estimate ≈ $1 per video with the 8-step speed-ups → roughly one a day.
  Usage: Modal dashboard → Usage.
- **Kaggle**: ~30 GPU hours a week, used only when Modal fails or runs out.
- **Gemini voice**: free tier with rate limits.

## How it works
```
script.txt + shots.json (approved by you)
  ├─ Modal GPU: character sheets → stills (Qwen-Image / Qwen-Image-Edit, same faces) → depth maps → hero clips (Wan 2.2)
  │    └─ Kaggle GPU: hero clips with Wan 2.2 5B if Modal is out
  ├─ Gemini TTS voice → word timings (faster-whisper)
  ├─ mix.py: original music bed (major/minor by shot light) + whooshes/impacts + ducking, -15 LUFS
  └─ render.py: 2.5D parallax camera moves, hero clips, whip/crash/flash/dissolve, grain+vignette, yellow captions
       → preview.mp4 on branch "previews"
```
Style reference: `docs/zelva-style-breakdown.md`. All models are open-weight with commercial use allowed
(Qwen-Image Apache-2.0, Wan 2.2 Apache-2.0, Depth-Anything-V2-Small Apache-2.0); caption font Poppins (SIL OFL).
