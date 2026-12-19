# New look (Day 5 on): animation-engine scenes

Engine: github.com/nocodehack/animation-engine (Apache-2.0), Python + ModernGL. Not vendored here: clone it next to this
folder and install its requirements in a venv. No ElevenLabs: the voice and words.json come from our Qwen workflow
(.github/workflows/qwen_voice.yml); words.json already has the engine's format [{"w","s","e"}].

Headless here: OpenGL 4.5 via Mesa llvmpipe works under `xvfb-run -a -s "-screen 0 1280x1024x24"`.

    PYTHONPATH=<engine checkout> xvfb-run -a ... python -m engine still pipeline/ae/stories/okene --at 1 3 5
    PYTHONPATH=<engine checkout> xvfb-run -a ... python -m engine render pipeline/ae/stories/okene --quality preview

A story folder needs scene.py, voice.mp3 and words.json (the last two are build files, not committed).
