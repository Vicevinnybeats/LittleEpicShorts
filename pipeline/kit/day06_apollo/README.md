# Day 6: Apollo 13 (toon 3D kit)

`day06_render.sh [build|checks|frames|post|all]` (paths at the top; `SLOT=` render slot wrapper, `J=` workers, `PART=` frames per part).

- `story.js`: shots, cameras, lights, actors (pure module, also used by the checks). `times.py` + `words.json` (own forced alignment, `align.py`) set every cut and event.
- `world.part.js`: sets (cabin, lander, tunnel, space, re-entry, sea, engineers' room, control room). `tail.part.js`: world state per frame + render loop. `assemble.py` joins them.
- `zel.js`, `chx.js`, `rig.js`: character drawer, props (filter, socket, adapter, tape ...), painted ship windows, cast.
- `sfx_apollo.py`, `remix_v3.py`: sound. `centercheck.mjs`, `camproxy.mjs`, `flowcheck.py`, `sheet_v3.py`: checks.

Renders, audio and frames stay in `build/` (ignored). Craft are generic: no agency marks, flags, names or numbers.
