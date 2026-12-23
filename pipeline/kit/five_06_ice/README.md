# The Five, number 6: "The ice" (invented story, 40 s)

Five people on thin ice and one rope. The lightest one, the boy, crawls to the shore, looks back and runs away with the rope. He comes back with a tractor.
Built on `five_02_sea` (same five people, captions, voice, sound master); snow, pines and ropes from `lf04_cablecar`.

- `voice.py`: one free local Kokoro voice -> `voice.wav` + `words.json`.
- `geo.js`: lake, shore, trees, and the web of ice plates (`PLATES`) round the place where they stand; used by the world and by the shots.
- `story.js`: ONE table, `PLAN`: per shot the time (word number), main person, camera, `rev` (how far the white cracks have run), `gap` (open water), `brk` (line behind which the ice breaks up), tractor, ropes, and who stands, lies or runs where. `prone` = lying on the ice (two cards: head and arms upright, back and legs flat; `hd` = where the legs point), `train()` = the four behind the rope.
- `world.part.js`: every ice plate is its own mesh (opens, tilts, bobs) over dark water; snow, pines, plain tractor, ropes. `tail.part.js`: per-frame state, snowfall, breath, smoke.
- `zadd.js` / `chx.js`: the five, the closed bags of the series, copied from `five_01_bus` (rolled top, one red and one blue string; what is inside is the mystery of the series), lying on the ice, rope round the waist, hat in the hand.
- `sound.py`: ice groans and cracks, rope, engine (first a far hum in the wind), drums for the pull, near silence for the look back, loudness master.
- `centercheck.mjs`: main person in frame and centred on every frame, no tree in the way, the ice breaks up only behind the last pair of feet.

`./five06_render.sh build`, then `frames` (resumable), then `post`.
