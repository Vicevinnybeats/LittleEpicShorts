# Day 5 (Okene) in the Ricks Clips / Bruce stick-style kit

Source kit: https://bruce-stickstyle.pages.dev/ (MIT, @caesarscales). The kit itself is not stored here.

How to rebuild:
1. Unzip the kit, run `python3 tools/new_project.py okene`.
2. Copy `okene_cast.js` into `projects/okene/`, `story.js` into `projects/okene/web/`.
3. Put `world.part.js`, `tail.part.js` next to `assemble.py` and run it to write `web/main.js`.
4. `python3 tools/build_toon.py projects/okene` (adds the cast to toon.js).
5. `kit_render.sh` renders 2832 frames (about 1.7-2.1 s each), burns captions and muxes the Day 5 emotional audio.

Kit patches used:
- `tools/render.mjs` and `shot.mjs`: load playwright with `createRequire(...)('/opt/node-tools/node_modules/playwright/index.js')`.
- `web/main_template.js` ink `edgeAt`: skip water (normal-depth colour .5,1,.5) so the sea has no net-like ink lines:
  `if (abs(c.r-.5)+abs(c.g-1.)+abs(c.b-.5) < .01) return 0.;`
