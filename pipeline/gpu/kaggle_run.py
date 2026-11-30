"""Fallback for hero clips on Kaggle's free GPU (~30 h/week) when Modal is unavailable or out of credit.

Needs KAGGLE_USERNAME / KAGGLE_KEY in the environment (GitHub secrets) and `pip install kaggle`.
usage: python pipeline/gpu/kaggle_run.py --episode episodes/01-ronald-wayne --gpu build/gpu [--only s03,s12]

Uploads the hero stills as a private Kaggle dataset, pushes a private GPU notebook (kaggle_job.py) that animates them
with Wan 2.2 TI2V-5B (fits a 16 GB card), waits for it, and downloads the clips into <gpu>/clips/.
"""
import argparse
import json
import os
import pathlib
import shutil
import subprocess
import sys
import time

HERE = pathlib.Path(__file__).resolve().parent


def sh(*args, check=True):
    print("$", " ".join(args), flush=True)
    r = subprocess.run(args, capture_output=True, text=True)
    print(r.stdout[-2000:], r.stderr[-2000:], flush=True)
    if check and r.returncode:
        sys.exit(f"command failed: {args[:3]}")
    return r.stdout


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--episode", required=True)
    ap.add_argument("--gpu", default="build/gpu")
    ap.add_argument("--only", default="")
    ap.add_argument("--wait-min", type=int, default=300)
    a = ap.parse_args()
    user = os.environ["KAGGLE_USERNAME"]
    ep = json.loads(pathlib.Path(a.episode, "shots.json").read_text())
    only = [x for x in a.only.split(",") if x]
    gpu = pathlib.Path(a.gpu)
    jobs = [{"id": s["id"], "prompt": s["hero"]} for s in ep["shots"]
            if s.get("hero") and (not only or s["id"] in only) and (gpu / "stills" / f"{s['id']}.png").exists()]
    if not jobs:
        print("no hero shots with stills - nothing to do")
        return

    work = pathlib.Path("build/kaggle")
    shutil.rmtree(work, ignore_errors=True)
    ds, kd = work / "dataset", work / "kernel"
    ds.mkdir(parents=True)
    kd.mkdir(parents=True)
    slug_ds, slug_k = "littleepic-inputs", "littleepic-wan-clips"
    for j in jobs:
        shutil.copy(gpu / "stills" / f"{j['id']}.png", ds / f"{j['id']}.png")
    (ds / "jobs.json").write_text(json.dumps(jobs))
    (ds / "dataset-metadata.json").write_text(json.dumps(
        {"title": "littleepic-inputs", "id": f"{user}/{slug_ds}", "licenses": [{"name": "CC0-1.0"}]}))
    exists = subprocess.run(["kaggle", "datasets", "status", f"{user}/{slug_ds}"], capture_output=True).returncode == 0
    if exists:
        sh("kaggle", "datasets", "version", "-p", str(ds), "-m", f"run {int(time.time())}", "-r", "zip")
    else:
        sh("kaggle", "datasets", "create", "-p", str(ds), "-r", "zip")  # private by default
    time.sleep(60)  # let Kaggle finish processing the new dataset version

    shutil.copy(HERE / "kaggle_job.py", kd / "kaggle_job.py")
    (kd / "kernel-metadata.json").write_text(json.dumps({
        "id": f"{user}/{slug_k}", "title": slug_k, "code_file": "kaggle_job.py", "language": "python",
        "kernel_type": "script", "is_private": True, "enable_gpu": True, "enable_internet": True,
        "dataset_sources": [f"{user}/{slug_ds}"], "competition_sources": [], "kernel_sources": []}))
    sh("kaggle", "kernels", "push", "-p", str(kd))

    deadline = time.time() + a.wait_min * 60
    while time.time() < deadline:
        time.sleep(60)
        st = sh("kaggle", "kernels", "status", f"{user}/{slug_k}", check=False).lower()
        if "complete" in st:
            break
        if "error" in st or "cancel" in st:
            sh("kaggle", "kernels", "output", f"{user}/{slug_k}", "-p", str(work / "out"), check=False)
            sys.exit("Kaggle run failed - see the log above / build/kaggle/out")
    else:
        sys.exit("Kaggle run timed out")
    sh("kaggle", "kernels", "output", f"{user}/{slug_k}", "-p", str(work / "out"))
    (gpu / "clips").mkdir(parents=True, exist_ok=True)
    n = 0
    for f in (work / "out").glob("*.mp4"):
        shutil.copy(f, gpu / "clips" / f.name)
        n += 1
    print(f"{n} clips from Kaggle")


if __name__ == "__main__":
    main()
