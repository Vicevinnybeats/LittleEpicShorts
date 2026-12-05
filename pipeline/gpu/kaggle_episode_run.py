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

SHORT = {"tomas": "Tomas, the lighthouse keeper (age 45)", "tomas_old": "Tomas, the old white-bearded lighthouse keeper (age 65)",
         "leo": "Leo, the keeper's son (age 19)", "leo2": "the young man (age 20)"}
SHEET = ("Character reference: ONE single character standing, full body, front view, arms relaxed, on a plain warm cream "
         "background, nothing else in the picture, no other people. ")


def episode_jobs(ep):
    """shots.json (episode 03 format: sheets + shots with chars/refs) -> the job list for kaggle_episode.py."""
    style = ep["style"]
    sheets = []
    for name, s in ep["sheets"].items():
        if s.get("from"):
            p = (f"Picture 1 is a character drawing. Draw a NEW character reference in exactly the same drawing style: "
                 f"{s['desc']}. {s.get('sheet', SHEET)}Style: {style}")
            refs = [f"sheets/{s['from']}"]
        else:
            p = f"Replace the blank image with this: {s.get('sheet', SHEET)}{s['desc']}. Style: {style}"
            refs = []
        sheets.append({"id": name, "prompt": p[:2400], "refs": refs})
    kfs, clips = [], []
    for s in ep["shots"]:
        refs, intro = [], []
        for c in s.get("chars", []):
            refs.append(f"sheets/{c}")
            name = SHORT.get(c) or ep["sheets"][c].get("short", c)
            intro.append(f"Picture {len(refs)} is the character reference of {name}.")
        for r in s.get("refs", []):
            refs.append(f"raw/{r}")
            intro.append(f"Picture {len(refs)} is the location reference: copy only the place and buildings, it adds no people.")
        if refs:
            p = (" ".join(intro) + f" Draw a NEW single scene, not a character sheet: {s['still']}. Every character must "
                 "look exactly like their reference picture: same face, hair, beard and clothes. Vertical 9:16 "
                 f"composition. Style: {style}")
        else:
            p = f"Replace the blank image with this scene: {s['still']}. Vertical 9:16 composition. Style: {style}"
            if s.get("empty"):  # v2: the blank-canvas edit painted two big faces at the bottom of empty scenes
                p = ("A landscape picture with no people: no faces, no heads, no bodies in the foreground or at the "
                     "edges of the frame. " + p)
        kfs.append({"id": s["id"], "prompt": p[:2400], "refs": refs})
        if s.get("gen"):
            clips.append({"id": s["id"], "prompt": ep.get("clip_style", "2D flat cartoon animation with clean black ink "
                          "outlines and flat colours, smooth natural motion, the drawing style never changes. ") + s["motion"]})
    return {"sheet_size": [768, 1024], "size": [640, 1136], "steps": 4, "still_out": [1440, 2556],
            "clip_size": ep.get("clip_size", [576, 1024]), "frames": ep.get("frames", 49), "clip_out": [1080, 1920],
            "sheets": sheets, "keyframes": kfs, "clips": clips}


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
        code = code.replace("UPSCALE = None  # filled in by kaggle_episode_run.py (source of upscale.py)",
                            "UPSCALE = " + repr((HERE / "upscale.py").read_text()), 1)
        (work / "kernel" / "kaggle_episode.py").write_text(code)
        (work / "kernel" / "kernel-metadata.json").write_text(json.dumps({
            "id": f"{user}/{slug}", "title": slug, "code_file": "kaggle_episode.py", "language": "python",
            "kernel_type": "script", "is_private": True, "enable_gpu": True, "enable_internet": True,
            "machine_shape": "NvidiaTeslaT4", "dataset_sources": [], "competition_sources": [], "kernel_sources": []}))
        sh("kaggle", "kernels", "push", "-p", str(work / "kernel"))
        print(f"pushed {len(jobs['sheets'])} sheets + {len(jobs['keyframes'])} keyframes + {len(jobs['clips'])} clips",
              flush=True)
    t0, st = time.time(), ""
    while time.time() - t0 < a.wait_min * 60:
        time.sleep(60)
        st = sh("kaggle", "kernels", "status", f"{user}/{slug}", check=False).lower()
        if "complete" in st or "error" in st or "cancel" in st:
            break
    dl = work / "out"
    sh("kaggle", "kernels", "output", f"{user}/{slug}", "-p", str(dl), check=False)
    show_log(dl, dl)
    for sub, ext in (("stills", "png"), ("sheets", "png"), ("clips", "mp4")):
        (out / sub).mkdir(parents=True, exist_ok=True)
        files = sorted(f for f in dl.rglob(f"*.{ext}") if f.parent.name == sub)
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
    (out / "engines.json").write_text(json.dumps({"engine": "kaggle-qwen-edit-2511-q3-4step-refs+wan2.2-i2v-a14b-q4-lightning+esrgan-av3", "status": st.strip()}))
    print("TIMING", json.dumps(timing), flush=True)
    if not list((out / "stills").glob("*.png")):
        sys.exit(f"no keyframes came back from Kaggle (status: {st.strip()[-200:]})")
    if "complete" not in st:
        print(f"::warning::Kaggle run not complete ({st.strip()[-120:]}); rendering with what came back", flush=True)


if __name__ == "__main__":
    main()
