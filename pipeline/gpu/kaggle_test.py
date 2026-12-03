"""Push a standalone test script as a private Kaggle GPU notebook (2x T4), wait, download its outputs.

usage: python pipeline/gpu/kaggle_test.py pipeline/gpu/kaggle_keyframe_test.py build/test
Needs KAGGLE_API_TOKEN + KAGGLE_USERNAME. Prints the notebook's METRICS line and error section into the job log.
"""
import json
import os
import pathlib
import shutil
import sys
import time

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from kaggle_run import sh, show_log  # noqa: E402


def main():
    script, out = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])
    user = os.environ["KAGGLE_USERNAME"]
    slug = "littleepic-" + script.stem.replace("_", "-")[:40]
    kd = pathlib.Path("build/kaggle-test")
    shutil.rmtree(kd, ignore_errors=True)
    kd.mkdir(parents=True)
    out.mkdir(parents=True, exist_ok=True)
    shutil.copy(script, kd / script.name)
    (kd / "kernel-metadata.json").write_text(json.dumps({
        "id": f"{user}/{slug}", "title": slug, "code_file": script.name, "language": "python",
        "kernel_type": "script", "is_private": True, "enable_gpu": True, "enable_internet": True,
        "machine_shape": "NvidiaTeslaT4", "dataset_sources": [], "competition_sources": [], "kernel_sources": []}))
    sh("kaggle", "kernels", "push", "-p", str(kd))
    deadline = time.time() + 300 * 60
    while time.time() < deadline:
        time.sleep(60)
        st = sh("kaggle", "kernels", "status", f"{user}/{slug}", check=False).lower()
        if "complete" in st or "error" in st or "cancel" in st:
            break
    sh("kaggle", "kernels", "output", f"{user}/{slug}", "-p", str(out), check=False)
    show_log(out, out)
    for l in (out / "kaggle.log").read_text().splitlines() if (out / "kaggle.log").exists() else []:
        if l.startswith(("METRICS", "machine:", "lora:")):
            print(l)
    if "complete" not in st:
        sys.exit(f"Kaggle test did not complete: {st.strip()[-200:]}")


if __name__ == "__main__":
    main()
