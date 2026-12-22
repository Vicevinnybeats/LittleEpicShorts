# Day 5: the man in the whale's mouth (54 s Short)

Toon 3D kit film (Ricks Clips engine + Zelva drawer), built like `day03_buxton`. Free local tools only.

- `story.js` 37 shots keyed on the voice (`times.py`), cameras hold -> one fast move -> hold; faces are placed first, the camera follows them.
- `world.part.js` the whale (one loft with a bending jaw, throat bulge, baleen, cut-away window `uCut`), the mouth set, sea floor, surface + boat, pier memory, hospital, jungle.
- `tail.part.js` per-frame world state: bubbles beside the face, fish, spray (never over the face), dive watch, light.
- `whale_cast.js`, `chx.js`, `zel.js`, `rig.js` the cast: dive mask, regulator, tank, fins, bruise patches, thumbs up.
- `sfx_whale.py`, `remix_v3.py` regulator + bubbles, mouth rumble, whale call and gulls are synthesised; the rest is earshot. -14 LUFS.
- `words.json` own forced alignment of the voice; the release's word list is unusable (its aligner heard 19 of 170 words).

Run: `day05_render.sh build | checks | frames | post | all` (voice in `build/day05/voice`). Draft: `HASH="#s0.3"` with `tools/render.mjs`.
