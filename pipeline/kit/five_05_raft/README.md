# The Five, number 5: "The raft" (invented story, 39 s)

Five people on a raft, one empty bottle, and you accuse the other four. Then you see their dry lips, and that yours are not.
Built on `five_02_sea` (same five people, captions, voice, sound master).

- `voice.py`: one free local Kokoro voice -> `voice.wav` + `words.json`; about 1 s of time after "Now!".
- `geo.js`: the long swell and the plane of the raft, one formula for the sea shader, the raft and the people.
- `story.js`: ONE table, `PLAN`: per shot the time (word number), main person, camera, light (`lt`: day, eve, night, dawn, grey, rain) and who sits where. `SEAT` = the usual places; `mouthShot` = a close-up of a mouth drawn 3x larger; `feed` = one card in front with three arms, one bottle and three hands.
- `zadd.js` / `patchzel.py`: sitting legs, lips (`lip: 'dry' | 'wet'`), bottle (`zbottle`: turn, water line, drop), wet cloth, tears, the bags of the series (`zsack`, red and blue string). `patchzel.py` puts the hooks into a copy of `day07_roy/zel.js`.
- `world.part.js`: raft, open sea (foam ring, rings of rain), rain, drops, splashes, stars.
- `sound.py`: sea, creaking rubber, bottle, heartbeats while you pick, near silence before "are not", rain.
- `centercheck.mjs`: main person in frame and centred on every frame, no other head cut at the top or in front of the main face, camera above the water.

Clues from frame 1: cloth on your forehead, the empty bottle next to you, four pairs of dry lips, yours pink.

`./five05_render.sh build`, `draft.sh <name> all` (stills to look at), then `frames` (resumable), then `post`.
