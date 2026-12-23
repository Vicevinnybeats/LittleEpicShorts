# The Five, number 4: "The balloon" (invented story, 40 s)

A balloon falls towards the sea, everything flies out, somebody has to jump, and the boy has a better idea: hold the ropes and cut off the basket.
Built on `five_02_sea` (same five people, captions, voice, sound master); the two shut bags come from `five_01_bus`.

- `voice.py`: one free local Kokoro voice -> `voice.wav` + `words.json`.
- `geo.js`: the flying rig in one place (basket, bar, six white climbing ropes, the red rope at each end that carries the basket, cloth with `sag`), and the island. Used by the world and by the shots.
- `story.js`: ONE table, `PLAN`: per shot the time (word number), main person, camera, height over the sea (`alt`), `sag`, things thrown out (`toss`), what the basket does (`tilt` / `drop` / `sea` / `none`) and who stands or hangs where. `in_()` = in the basket, `hang()` = between two ropes with both hands on them.
- `world.part.js`: sea, balloon, basket, thrown things, island, splashes, speed lines. `tail.part.js`: per-frame state.
- `zadd.js` / `chx.js`: the five, the bags in the hands and on the arms (`armBags`), the small cutting tool.
- `sound.py`: wind, sea, creaking ropes, splashes, drums, loudness master.
- `centercheck.mjs`: main person in frame and centred on every frame, camera over the water, both hands on a rope on every frame. `draft.sh`: small stills of every shot.

`./five04_render.sh build`, then `frames` (resumable), then `post`.
