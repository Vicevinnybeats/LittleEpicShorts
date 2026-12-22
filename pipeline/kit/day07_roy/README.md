# Day 7: Roy and the seven strikes (toon 3D kit)

Vertical Short, 1080x1920, 30 fps, 1619 frames. Built from `day05_whale`. Free local tools only.

    bash day07_render.sh build    # assemble the kit project day07r, timing, captions, checks
    bash day07_render.sh frames   # full-res frames: 90-frame parts, 2 at a time, resumable
    bash day07_render.sh post     # effects, music, mix, captions, mp4, flow check, sheet

- `story.js`: shots, cameras, light per place, cloud and strikes. Everything keys on `times.js` (word timing).
- `world.part.js` / `tail.part.js`: sets, weather, effects / per-frame state.
- `zel.js`, `rig.js`, `roy_cast.js`, `chx.js`: Roy at five ages, hat with seven marks, poses, props.
- `sfx_roy.py`: seven strike sounds and after-sounds, thunder motif, music. `remix_v3.py`: levels; dips effects and music under quiet words.
- `centercheck.mjs`: whole head in frame, x 35-65 %, every frame. `camproxy.mjs`, `flowcheck.py`: camera movement.

Changed a shot? Delete its frames in `build/day07/frames` and run `frames` again (existing frames are skipped).
Renders and audio stay in `build/` (not committed).
