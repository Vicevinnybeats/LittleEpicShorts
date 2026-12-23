# lf04_cablecar: "You're stuck in a cable car for 100 days" (film, 1920x1080, 24 fps, 11:37)
Engine, world and cast here are shared with the Short in `../day05_snow`.
- `voice.py`, `mktimes.py`: Kokoro voices (narrator am_michael, Otto the second voice, cfg in `build/lf04/cfg.json`) -> `times.js`
- `ch01.js`..`ch10.js`: the shots, all keyed on spoken words; `parts.js` recurring pieces (`stage(day)` = how the cabin looks on a day), `geo.js` snow height `LV(day)`, `light.js`, `overlay.js` (cards, counter)
- `world.part.js`, `tail.part.js`: three.js set and per-frame state. All trees stand on the valley floor and sink into the rising snow.
- `python3 build.py [day05]` -> kit project web dir; do not rebuild while frames of that project render
- `tools/center.mjs film|day05` person-in-frame check; `tools/sheet.mjs film 3 out.jpg` contact sheet of stills
- `render_film.sh` frames; `sfx_cable.py` effects + score; `../lf03_balloon/mix_balloon.py` mix; `finish_cable.sh <share dir>` captions, encode, srt, chapters, sheets
- `thumbs/thumbs.sh <new dir>` thumbnails
