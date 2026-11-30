"""GPU stage orchestrator: makes character sheets, stills and hero clips, trying engines in order until all exist.

usage: python pipeline/gpu/run.py --episode episodes/01-ronald-wayne --out build/gpu [--only s03,s12] [--skip-clips]
env:   ENGINES="hf,modal,kaggle" (order), HF_TOKEN, MODAL_TOKEN_ID/SECRET, KAGGLE_API_TOKEN + KAGGLE_USERNAME
Same models on Hugging Face and Modal (Qwen-Image / Qwen-Image-Edit / Wan 2.2 14B) -> same quality.
Kaggle's 16 GB GPU runs smaller models (FLUX.1-schnell stills, Wan 2.2 5B clips) -> a step lower; used last.
Writes <out>/engines.json saying which engine made what. Stills are required; missing clips fall back to parallax.
"""
import argparse
import json
import os
import pathlib
import subprocess
import sys

HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from pipeline_style import edit_prompt, sheet_prompt, shot_prompt  # noqa: E402


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--episode", required=True)
    ap.add_argument("--out", default="build/gpu")
    ap.add_argument("--only", default="")
    ap.add_argument("--skip-clips", action="store_true")
    a = ap.parse_args()
    ep = json.loads(pathlib.Path(a.episode, "shots.json").read_text())
    only = [x for x in a.only.split(",") if x]
    shots = [s for s in ep["shots"] if not only or s["id"] in only]
    out = pathlib.Path(a.out)
    for d in ("sheets", "stills", "clips"):
        (out / d).mkdir(parents=True, exist_ok=True)
    rep_path = out / "engines.json"
    report = json.loads(rep_path.read_text()) if rep_path.exists() else {}
    chars = sorted({c for s in shots for c in s.get("chars", [])})
    heroes = [] if a.skip_clips else [s for s in shots if s.get("hero")]

    f_sheet = lambda c: out / "sheets" / f"{c}.png"
    f_still = lambda s: out / "stills" / f"{s['id']}.png"
    f_clip = lambda s: out / "clips" / f"{s['id']}.mp4"

    def missing():
        return ([c for c in chars if not f_sheet(c).exists()], [s for s in shots if not f_still(s).exists()],
                [s for s in heroes if not f_clip(s).exists()])

    for eng in [e.strip() for e in os.environ.get("ENGINES", "hf,modal,kaggle").split(",") if e.strip()]:
        ms, mt, mc = missing()
        if not (ms or mt or mc):
            break
        print(f"== engine {eng}: {len(ms)} sheets, {len(mt)} stills, {len(mc)} clips to make", flush=True)
        try:
            if eng == "hf":
                run_hf(ep, ms, mt, mc, f_sheet, f_still, f_clip, report)
            elif eng == "modal" and os.environ.get("MODAL_TOKEN_ID"):
                cmd = ["modal", "run", str(HERE / "modal_app.py"), "--episode", a.episode, "--out", str(out),
                       "--stills", ",".join(s["id"] for s in mt), "--clips", ",".join(s["id"] for s in mc)]
                subprocess.run(cmd, check=True)
                mark(report, "modal", ms, mt, mc, f_sheet, f_still, f_clip)
            elif eng == "kaggle" and (os.environ.get("KAGGLE_API_TOKEN") or os.environ.get("KAGGLE_KEY")):
                cmd = [sys.executable, str(HERE / "kaggle_run.py"), "--episode", a.episode, "--gpu", str(out),
                       "--stills", ",".join(s["id"] for s in mt), "--clips", ",".join(s["id"] for s in mc)]
                subprocess.run(cmd, check=True)
                mark(report, "kaggle", ms, mt, mc, f_sheet, f_still, f_clip)
            else:
                print(f"   skipped ({eng}: no credentials)", flush=True)
        except Exception as e:  # noqa: BLE001
            print(f"   {eng} stopped: {str(e)[:300]}", flush=True)
        rep_path.write_text(json.dumps(report, indent=1))

    ms, mt, mc = missing()
    rep_path.write_text(json.dumps(report, indent=1))
    print("engines used:", json.dumps({e: sum(1 for v in report.values() if v == e) for e in set(report.values())}))
    if mc:
        print(f"::warning::{len(mc)} hero clips not made ({', '.join(s['id'] for s in mc)}) - those shots use parallax")
    if mt:
        sys.exit(f"::error::{len(mt)} stills could not be made on any engine: {', '.join(s['id'] for s in mt)}")


def mark(report, eng, ms, mt, mc, f_sheet, f_still, f_clip):
    for c in ms:
        if f_sheet(c).exists():
            report.setdefault(f"sheet:{c}", eng)
    for s in mt:
        if f_still(s).exists():
            report.setdefault(f"still:{s['id']}", eng)
    for s in mc:
        if f_clip(s).exists():
            report.setdefault(f"clip:{s['id']}", eng)


def run_hf(ep, ms, mt, mc, f_sheet, f_still, f_clip, report):
    import hf_run
    try:
        for i, c in enumerate(ms):
            f_sheet(c).write_bytes(hf_run.t2i(sheet_prompt(ep["characters"][c]), aspect="1:1", seed=100 + i))
            report[f"sheet:{c}"] = "hf"
            print("   sheet", c, flush=True)
        for i, s in enumerate(mt):
            chars = [c for c in s.get("chars", []) if f_sheet(c).exists()][:3]
            img = None
            if chars:
                try:
                    img = hf_run.edit(edit_prompt(s, chars, ep), [f_sheet(c).read_bytes() for c in chars], seed=2000 + i)
                except hf_run.Quota:
                    raise
                except Exception as e:  # noqa: BLE001
                    print(f"   edit failed for {s['id']}, using text-only: {str(e)[:200]}", flush=True)
            if img is None:
                img = hf_run.t2i(shot_prompt(s), seed=1000 + i)
            f_still(s).write_bytes(img)
            report[f"still:{s['id']}"] = "hf"
            print("   still", s["id"], flush=True)
        for i, s in enumerate(mc):
            if f_still(s).exists():
                f_clip(s).write_bytes(hf_run.i2v(f_still(s), s["hero"], seed=3000 + i))
                report[f"clip:{s['id']}"] = "hf"
                print("   clip", s["id"], flush=True)
    except hf_run.Quota as q:
        print(f"   Hugging Face daily GPU quota used up -> next engine ({q})", flush=True)


if __name__ == "__main__":
    main()
