# The Five, number 2: "The sea" (invented story, 43 s, loops)

The sea disappears, everybody runs in, one old man steals two bags and runs uphill, everybody chases him, and that saves them.
Built on `day04_elevator` (same five people, captions, voice, sound master) and the island helpers of `lf02_boys`.

- `voice.py`: one free local Kokoro voice -> `voice.wav` + `words.json`.
- `geo.js`: the lie of the land in one line (sea bed, beach, road, stairs, hill, hilltop), used by the world and by the shots.
- `story.js`: ONE table, `PLAN`: per shot the time (word number), main person, camera, sea level (`lvl`), white head of the water (`bore`) and who stands or runs where. `run()` = running at the camera (arms: pump / up / grab / bags / kid), `CHEER`, `LAUGH`, `MOB` = eight beach people.
- `world.part.js`: ground, pier with dry posts, boats that float when the level reaches them, fish that flop, umbrellas, lifeguard tower, road, houses, stairs, trees, and the sea shader. `tail.part.js`: per-frame state, foot dust, shadows that lie on slopes.
- `zadd.js` / `chx.js`: the five from the front and from behind, HUGE bags, shell, laughing mouth, the old man as a boy (`kid`), beach people `e1`..`e8`.
- `sound.py`: surf that comes nearer, gulls, feet, paper bags, running drums, near silence for the look back, loudness master.
- `centercheck.mjs`: main person in frame and centred on every frame, camera never in the ground or a house, nobody nearer than 4 m to the water.

`./five02_render.sh build`, then `frames` (resumable), then `post`.
