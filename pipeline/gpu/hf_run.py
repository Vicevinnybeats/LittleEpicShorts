"""Engine 1: free Hugging Face ZeroGPU Spaces (same top models as Modal: Qwen-Image, Qwen-Image-Edit, Wan 2.2 14B).

Free account quota is about 5 GPU-minutes a day (PRO: 40), so this engine does as many items as the quota allows
and then raises Quota; run.py hands the rest to the next engine. Needs HF_TOKEN (so the quota counts for your account).
"""
import base64
import io
import json
import os
import pathlib
import time

from PIL import Image

T2I = os.environ.get("HF_T2I_SPACE", "mcp-tools/Qwen-Image")
EDIT = os.environ.get("HF_EDIT_SPACE", "akhaliq/Qwen-Image-Edit-2511-LoRAs-Fast")
I2V = os.environ.get("HF_I2V_SPACE", "zerogpu-aoti/wan2-2-fp8da-aoti-faster")
FLF = os.environ.get("HF_FLF_SPACE", "mcp-tools/wan-2-2-first-last-frame")


class Quota(Exception):
    pass


_clients = {}


def client(space):
    from gradio_client import Client
    if space not in _clients:
        _clients[space] = Client(space, token=os.environ.get("HF_TOKEN") or None, verbose=False)
    return _clients[space]


_apis = {}


def resolve(space, want):
    """Use the Space's real endpoint name (listings and the live app don't always agree)."""
    if space not in _apis:
        info = client(space).view_api(return_format="dict", print_info=False) or {}
        _apis[space] = list((info.get("named_endpoints") or {}).keys())
        print(f"HF {space} endpoints: {_apis[space]}", flush=True)
    names = _apis[space]
    if want in names or not names:
        return want
    key = want.strip("/").split("_")[-1]
    for n in names:
        if key in n:
            return n
    return names[0]


def call(space, api, **kw):
    for attempt in range(3):
        try:
            return client(space).predict(api_name=resolve(space, api), **kw)
        except Exception as e:  # noqa: BLE001
            msg = str(e)
            if any(k in msg.lower() for k in ("quota", "zerogpu", "exceeded your", "gpu task aborted")):
                raise Quota(msg[:300]) from e
            print(f"HF {space} attempt {attempt + 1} failed: {msg[:300]}", flush=True)
            time.sleep(15 * (attempt + 1))
    raise RuntimeError(f"HF {space} failed 3 times")


def _first_file(res):
    """Find an image/video in whatever the Space returned (path, dict with path/url, data URL, nested tuples)."""
    if isinstance(res, (list, tuple)):
        for r in res:
            f = _first_file(r)
            if f is not None:
                return f
        return None
    if isinstance(res, dict):
        for k in ("video", "image", "path", "url", "value"):
            if k in res:
                f = _first_file(res[k])
                if f is not None:
                    return f
        return None
    if isinstance(res, str):
        if res.startswith("data:"):
            return base64.b64decode(res.split(",", 1)[1])
        if res.strip().startswith("{"):
            try:
                return _first_file(json.loads(res))
            except json.JSONDecodeError:
                return None
        if os.path.exists(res):
            return pathlib.Path(res).read_bytes()
    return None


def t2i(prompt, aspect="9:16", seed=0):
    from pipeline_style import NEG
    res = call(T2I, "/generate_image", prompt=prompt, aspect_ratio=aspect, negative_prompt=NEG,
               randomize_seed=False, seed=seed)
    b = _first_file(res)
    if b is None:
        raise RuntimeError(f"no image in HF result: {str(res)[:200]}")
    return b


def edit(prompt, refs_png, seed=0):
    canvas = Image.new("RGB", (928, 1664), (205, 190, 170))  # 9:16 canvas first, so the output keeps 9:16
    buf = io.BytesIO()
    canvas.save(buf, format="PNG")
    imgs = [base64.b64encode(buf.getvalue()).decode()] + [base64.b64encode(r).decode() for r in refs_png]
    res = call(EDIT, "/infer", images_b64_json=json.dumps(imgs), prompt=prompt, randomize_seed=False, seed=seed)
    b = _first_file(res)
    if b is None:
        raise RuntimeError(f"no image in HF edit result: {str(res)[:200]}")
    return b


def i2v(still_path, prompt, seconds=5.0, seed=0):
    from gradio_client import handle_file
    from pipeline_style import STYLE
    res = call(I2V, "/generate_video", input_image=handle_file(str(still_path)), prompt=STYLE + " Motion: " + prompt,
               duration_seconds=seconds, steps=6, randomize_seed=False, seed=seed)
    b = _first_file(res)
    if b is None:
        raise RuntimeError(f"no video in HF result: {str(res)[:200]}")
    return b


def flf(start_path, end_path, prompt, seconds=3.0, seed=0):
    from gradio_client import handle_file
    res = call(FLF, "/generate_video", start_image_pil=handle_file(str(start_path)),
               end_image_pil=handle_file(str(end_path)), prompt=prompt, duration_seconds=seconds, steps=8,
               randomize_seed=False, seed=seed)
    b = _first_file(res)
    if b is None:
        raise RuntimeError(f"no video in HF result: {str(res)[:200]}")
    return b
