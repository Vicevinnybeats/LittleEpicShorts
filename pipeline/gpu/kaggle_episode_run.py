"""Make all keyframes + hero clips of one episode in ONE private Kaggle notebook run (free 2x T4), then download them.

usage: python pipeline/gpu/kaggle_episode_run.py --episode episodes/02-last-rocket --out build/gpu [--collect-only]
Needs KAGGLE_API_TOKEN + KAGGLE_USERNAME. --collect-only skips the push and just waits for / downloads the last run
(use it when the GitHub job hit its 6 h limit while Kaggle kept going).
Writes <out>/stills/<id>.png, <out>/clips/<id>.mp4, <out>/timing.json, <out>/engines.json.
"""
import argparse
import json
import os
import pathlib
import shutil
import sys
import time

HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from kaggle_run import sh, show_log  # noqa: E402
from pipeline_style import NEG  # noqa: E402

# keyframe style (library/style/ink-cel.md, condensed; the prompt that made the test-8 image)
STYLE = ("Old hand-inked cartoon cel, like a 1930s animation background painting. Thin dip-pen ink lines in warm "
         "sepia-black with pressure swell and tapered ends, slight wobble; finest marks in translucent dark red. "
         "Flat fills, two flat tones per surface split by hard diagonal edges. Large lumpy caricature heads with small "
         "features crowded to the centre, small hooded eyes. Texture made of ticks, dots and short dash rows, no long "
         "hatching. Subtle paper grain. No text, no letters, no captions.")
LIGHT = {"day": "Bright daylight, pale blue sky, warm sun.", "cool": "Cool cobalt night light with one warm accent.",
         "epic": "Dramatic low sun, bright flame light, long shadows.", "warm": "Warm golden lamp light."}


def episode_jobs(ep):
    pal = ", ".join(f"{k.replace('_', ' ')} {v}" for k, v in ep["palette"].items())
    kfs, clips = [], []
    for s in ep["shots"]:
        chars = " ".join(ep["characters"][c] for c in s.get("chars", []))
        scene = f"{ep['sets'][s['set']]}. {s['still']}. {chars} {LIGHT.get(s.get('light'), '')}"
        kfs.append({"id": s["id"], "prompt": (f"Replace the blank image with this scene. {scene} Vertical "
                                              f"composition. Palette: {pal}. Style: {STYLE}")[:1800]})
        if s.get("gen"):
            clips.append({"id": s["id"], "prompt": "2D hand-inked cartoon animation, flat colours, ink lines. "
                          + s["motion"]})
    return {"size": [768, 1344], "frames": 121, "neg": NEG + ", static, frozen", "keyframes": kfs, "clips": clips}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--episode", required=True)
    ap.add_argument("--out", default="build/gpu")
    ap.add_argument("--collect-only", action="store_true")
    ap.add_argument("--wait-min", type=int, default=335)
    a = ap.parse_args()
    user = os.environ["KAGGLE_USERNAME"]
    slug = "littleepic-episode"
    out = pathlib.Path(a.out)
    work = pathlib.Path("build/kaggle-episode")
    shutil.rmtree(work, ignore_errors=True)
    (work / "kernel").mkdir(parents=True)
    if not a.collect_only:
        ep = json.loads(pathlib.Path(a.episode, "shots.json").read_text())
        jobs = episode_jobs(ep)
        code = (HERE / "kaggle_episode.py").read_text().replace("EP = None  # filled in by kaggle_episode_run.py",
                                                                 "EP = " + json.dumps(jobs), 1)
        (work / "kernel" / "kaggle_episode.py").write_text(code)
        (work / "kernel" / "kernel-metadata.json").write_text(json.dumps({
            "id": f"{user}/{slug}", "title": slug, "code_file": "kaggle_episode.py", "language": "python",
            "kernel_type": "script", "is_private": True, "enable_gpu": True, "enable_internet": True,
            "machine_shape": "NvidiaTeslaT4", "dataset_sources": [], "competition_sources": [], "kernel_sources": []}))
        sh("kaggle", "kernels", "push", "-p", str(work / "kernel"))
        print(f"pushed {len(jobs['keyframes'])} keyframes + {len(jobs['clips'])} clips", flush=True)
    t0, st = time.time(), ""
    while time.time() - t0 < a.wait_min * 60:
        time.sleep(60)
        st = sh("kaggle", "kernels", "status", f"{user}/{slug}", check=False).lower()
        if "complete" in st or "error" in st or "cancel" in st:
            break
    dl = work / "out"
    sh("kaggle", "kernels", "output", f"{user}/{slug}", "-p", str(dl), check=False)
    show_log(dl, dl)
    for sub, ext in (("stills", "png"), ("clips", "mp4")):
        (out / sub).mkdir(parents=True, exist_ok=True)
        files = sorted(dl.rglob(f"*.{ext}"))
        for f in files:
            shutil.copy(f, out / sub / f.name)
        print(f"{len(files)} {sub} from Kaggle", flush=True)
    timing = {}
    for f in dl.rglob("timing.json"):
        timing = json.loads(f.read_text())
    if not timing:  # job still running or crashed early: take what the stages wrote
        for f in dl.rglob("stage_*.json"):
            timing[f.stem] = json.loads(f.read_text())
    (out / "timing.json").write_text(json.dumps(timing, indent=1))
    (out / "engines.json").write_text(json.dumps({"engine": "kaggle-qwen-edit-2511-q3+wan2.2-5b", "status": st.strip()}))
    print("TIMING", json.dumps(timing), flush=True)
    if not list((out / "stills").glob("*.png")):
        sys.exit(f"no keyframes came back from Kaggle (status: {st.strip()[-200:]})")
    if "complete" not in st:
        print(f"::warning::Kaggle run not complete ({st.strip()[-120:]}); rendering with what came back", flush=True)


if __name__ == "__main__":
    main()
