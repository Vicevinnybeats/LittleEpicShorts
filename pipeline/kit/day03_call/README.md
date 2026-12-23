# Day 3: "The call" (invented time loop, 49 s)

One man, one flat, one evening. The first call is the last call; the man who knocks is the man who called.
Built on the Day 7 kit (`day07_roy`: `zel.js`, `rig.js`, `camproxy.mjs`, `flowcheck.py`, `sheet_v3.py` are used from there).

- `story.js`: every shot, camera, pose and light, keyed on word numbers of the voice (`words.json`). `KNOCKS` drives picture and sound.
- `world.part.js` / `tail.part.js`: flat, front door and hallway as ONE place; smoke, fire, split screen, 2D layer (the voice wave).
- `zadd.js` / `chx.js`: the man (clean and sooty), his phone and its screens.
- `assemble.py`: joins the parts; adds the round peephole lens to the last shader pass.
- `caps.py`: one-line captions; the man's own lines are light blue.
- `sound.py`: whole mix (own ringtone, buzz, line static, knocks, fire, score) and the loudness master.
- `centercheck.mjs`: his head is in frame and centred on every frame (split screens: in each half).

`./day03_render.sh build`, then `frames` (resumable), then `post`.

Loop: the last 13 frames look through the peephole at the first picture, with the clock running into frame 0; the ringtone runs on in phase.
