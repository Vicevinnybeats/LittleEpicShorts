# Day 4: "The elevator" (invented mystery, 48 s, loops)

Five people in an elevator, the screen says four. "You" are the hero, and the one it never counted.
Built on `day03_call` and the shared parts of `day07_roy` (`zel.js`, `rig.js`, `camproxy.mjs`, `flowcheck.py`, `sheet_v3.py`).

- `voice.py`: one free local Kokoro voice -> `voice.wav` + `words.json` (retries the word alignment when it drops a short last word).
- `story.js`: every shot, camera, pose, door and number, keyed on word numbers. `people(f)` says who stands where; `EV` holds the number and beat times.
- `world.part.js` / `tail.part.js`: one car and one hallway, built twice: the second copy is mirrored and seen through the hole in the back wall, so the mirror is a real one. Walls are one-sided; `mode` (hall / in / back / side) hides what is in the way of the camera.
- `zadd.js` / `chx.js`: the five people from the front and from behind, bags, cane, the lit screen, the four-suspects picture.
- `assemble.py`: joins the parts; adds the ripple to the card shader (`rip`).
- `sound.py`: ding, doors, hum, number blips, dead button, shimmer, score and the loudness master.
- `centercheck.mjs`: the main person is in frame and centred on every frame, the head is above the caption, the number screen is whole.

`./day04_render.sh build`, then `frames` (resumable), then `post`.

Clues, never pointed at: the hero is left out of the mirror, has no shadow, no rider's eyes go to him, his button stays dark while two others are lit, and he makes no footstep sounds.
Loop: the last shot ends in the camera, doors, poses and number of frame 0.
