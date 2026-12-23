# The Five no. 1: "The bus" (invented story, 44.6 s)

A bus hangs off a cliff. Every person who climbs out makes it tip more; the lady's two bags, put down at the back, make it level.
Built on `day04_elevator` (same five people) and the shared parts of `day07_roy` (`zel.js`, `rig.js`, `camproxy.mjs`, `flowcheck.py`, `sheet_v3.py`).

- `voice.py`: free local Kokoro voice -> `voice.wav` + `words.json`.
- `story.js`: shots, cameras, poses, keyed on word numbers. `TK` = tilt in degrees over time, `busAt(f)` = the bus, `toW()` = a place in the bus -> the world, `climb()` = out of the back window (sill, hop, road).
- `world.part.js`: cliff with road, river valley, pines, mountains; the bus is one group (`mode` 'cut' takes the camera-side wall away). Thin colour bands are flat planes: 1 cm steps make dotted ink lines.
- `tail.part.js`: bus matrix, straps that hang straight down, glass, dust, stones, arrows; cards and their shadows tip with the bus.
- `zadd.js` / `chx.js`: the five people. THE BAGS (`zsack`, `zbags2`) are huge and always shut: what is in them is never shown. Hands: `BAGA` (down), `BAGUP` (held up).
- `sound.py`: metal groans that follow the tilt, glass, steps, thuds, score, loudness master.
- `centercheck.mjs`: the main person or pair is in frame and centred on every frame.

`./five01_render.sh build`, `FRAMES=0,30 OUTD=dir ./five01_render.sh still` (drafts), `frames` (resumable), `post`.
