# lf03_balloon: long video 03, the East German balloon escape (1978-79)
16:9, 1920x1080, 24 fps, 668.8 s, 294 shots, 10 chapters. Free local tools only. Builds go to `build/lf03` (not in git).

- `ch01.js` .. `ch10.js`: the shots, keyed on words of the voice (`times.js`, made by `align.py` + `times.py`). `engine.js`: shot language. `world.part.js`, `tail.part.js`, `geo.js`, `light.js`: sets, balloons, burner, light per chapter. `overlay.js`: chapter cards, key words, maps. `bcast.js`, `chx.js`, `rig.js`, `parts.js`: the cast, poses and the crew on the plate (`SLOT`, `crew`).
- `build.py` puts the web build in the kit project `lf03balloon`. Do not run it while a full render is running.
- `tools/check.sh` solves every shot, `tools/center.mjs` checks framing (deliberate wides are listed in it), `tools/audit.mjs` finds small or turned-away faces, `tools/sheet.mjs` makes stills.
- Render: `tools/worker.sh <id> <frames dir>` (1 or 2 at a time; 480-frame parts, resumable, through the machine-wide render slots).
- Sound: `sfx_balloon.py <voice.wav> <dir>` makes effects and score (the burner follows the flame of the picture), `mix_balloon.py <voice.wav> <dir> <out.wav>` makes the -14 LUFS master and prints the voice distance per chapter.
- `finish.sh <mix.wav> <share dir>`: encode, review copy, captions, chapter times, sheets.

## Thumbnails
`node thumbs/render.mjs <tmp dir>` draws the three posed thumbnails at 2560x1440, `python3 thumbs/finish.py <tmp dir> <out dir>` writes the 1280x720 jpgs and the 168x94 sheet.
