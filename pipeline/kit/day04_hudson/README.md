# Day 4 - "208 Seconds" (US Airways Flight 1549, 2009)
~53 s vertical Short on the Ricks Clips three.js kit, same pipeline as `day03_buxton`. Voice: draft release `qwen-day04-hudson-18` in `build/day04/voice`.

- `day04_render.sh [build|checks|frames|post|all]` - build the project, run the checks, render (resumable, `J=` processes), mix + captions + encode
- `story.js` shot plan, cameras, actors, world state; `world.part.js` sets (city, airliner, cockpit, cabin, tower, roof, pier, ferries, clock); `tail.part.js` renderer glue
- `hudson_cast.js`, `chx.js`, `rig.js`, `zel.js` cast and poses; `zsheet.html` cast sheet
- `sfx_hudson.py`, `remix_v3.py` sound; `capwords.py`, `caps.py` captions; `centercheck.mjs`, `camproxy.mjs`, `flowcheck.py`, `sheet_v3.py` checks
- Draft size: `HASH="#s0.3" node tools/render.mjs ...`

Plain paint only: no airline name, logo, registration, flags or real signs. The clock starts at 208 when the engines die and reaches 000 on "it floats".
