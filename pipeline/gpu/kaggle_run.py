"""Engine 3 (last) for stills and hero clips: Kaggle notebooks with a free GPU.

Needs KAGGLE_API_TOKEN (the new "KGAT_..." token from kaggle.com/settings -> API) + KAGGLE_USERNAME, and kaggle>=1.8.
Old-style KAGGLE_USERNAME + KAGGLE_KEY (kaggle.json) also works.
usage: python pipeline/gpu/kaggle_run.py --episode episodes/01-ronald-wayne --gpu build/gpu --stills s01,s02 --clips s03

Uploads the inputs as a private Kaggle dataset, pushes a private GPU notebook (kaggle_job.py) that makes the missing
stills (Z-Image-Turbo) and hero clips (Wan 2.2 TI2V-5B), waits for it, and downloads the results into <gpu>/.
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


def show_log(out, gpu):
    """Print the notebook's own log (stdout/stderr) so it shows in the GitHub job log, and keep a copy."""
    for f in pathlib.Path(out).glob("*.log"):
        txt = f.read_text(errors="replace")
        try:
            lines = [e.get("data", "") for e in json.loads(txt)]
        except json.JSONDecodeError:
            lines = txt.splitlines(True)
        body = "".join(lines)
        (pathlib.Path(gpu) / "kaggle.log").write_text(body)
        lines = body.splitlines()
        hits = [i for i, l in enumerate(lines) if "Traceback" in l or "Error" in l or "error:" in l]
        print("----- Kaggle notebook log: progress -----")
        for l in lines:
            if l.startswith(("machine:", "attempt ", "still ", "clip ", "stills still missing", "only 1 GPU")):
                print(l)
        print("----- Kaggle notebook log: errors -----")
        shown = set()
        for i in hits[:3]:
            for k in range(max(0, i - 5), min(len(lines), i + 40)):
                if k not in shown:
                    print(lines[k])
                    shown.add(k)
        print("----- Kaggle notebook log: last 25 lines -----")
        print("\n".join(lines[-25:]), flush=True)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--episode", required=True)
    ap.add_argument("--gpu", default="build/gpu")
    ap.add_argument("--stills", default="")
    ap.add_argument("--clips", default="")
    ap.add_argument("--wait-min", type=int, default=300)
    a = ap.parse_args()
    user = os.environ["KAGGLE_USERNAME"]
    ep = json.loads(pathlib.Path(a.episode, "shots.json").read_text())
    sys.path.insert(0, str(HERE))
    from pipeline_style import NEG, shot_prompt
    gpu = pathlib.Path(a.gpu)
    want_st = [x for x in a.stills.split(",") if x]
    want_cl = [x for x in a.clips.split(",") if x]
    by = {s["id"]: s for s in ep["shots"]}
    char = lambda s: " ".join(ep["characters"][c] for c in s.get("chars", []))
    jobs = {"neg": NEG,
            "stills": [{"id": i, "prompt": (shot_prompt(by[i]) + " " + char(by[i]))[:1500],
                        "scene": (by[i]["still"] + ". " + char(by[i]))[:600]} for i in want_st],
            "clips": [{"id": i, "prompt": by[i]["hero"]} for i in want_cl]}
    if not (jobs["stills"] or jobs["clips"]):
        print("nothing to do")
        return

    work = pathlib.Path("build/kaggle")
    shutil.rmtree(work, ignore_errors=True)
    ds, kd = work / "dataset", work / "kernel"
    ds.mkdir(parents=True)
    kd.mkdir(parents=True)
    slug_ds, slug_k = "littleepic-inputs", "littleepic-wan-clips"
    for j in jobs["clips"]:
        if (gpu / "stills" / f"{j['id']}.png").exists():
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

    code = (HERE / "kaggle_job.py").read_text().replace("JOBS = None  # filled in by kaggle_run.py",
                                                        "JOBS = " + json.dumps(jobs), 1)
    (kd / "kaggle_job.py").write_text(code)
    (kd / "kernel-metadata.json").write_text(json.dumps({
        "id": f"{user}/{slug_k}", "title": slug_k, "code_file": "kaggle_job.py", "language": "python",
        "kernel_type": "script", "is_private": True, "enable_gpu": True, "enable_internet": True,
        "machine_shape": os.environ.get("KAGGLE_MACHINE", "NvidiaTeslaT4"),  # T4 x2: more RAM than the P100 default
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
            show_log(work / "out", gpu)
            sys.exit("Kaggle run failed - see the notebook log above")
    else:
        sys.exit("Kaggle run timed out")
    sh("kaggle", "kernels", "output", f"{user}/{slug_k}", "-p", str(work / "out"))
    show_log(work / "out", gpu)
    for sub, ext in (("stills", "png"), ("clips", "mp4")):
        (gpu / sub).mkdir(parents=True, exist_ok=True)
        n = 0
        for f in (work / "out").rglob(f"*.{ext}"):
            if f.stem in (want_st if sub == "stills" else want_cl):
                shutil.copy(f, gpu / sub / f.name)
                n += 1
        print(f"{n} {sub} from Kaggle")


if __name__ == "__main__":
    main()
