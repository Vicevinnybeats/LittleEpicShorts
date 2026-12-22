# lf01_joe: long video 01, Joe Simpson and Simon Yates on Siula Grande (1985)
16:9, 1920x1080, 24 fps, 566.6 s, 252 shots, 10 chapters. Free local tools only. Builds go to `build/lf01` (not in git).

- `ch01.js` .. `ch10.js`: the shots, keyed on words of the voice (`times.js`). `engine.js`: shot language. `world.part.js`, `light.js`, `overlay.js`, `parts.js`: sets, light per chapter, clock / day counter / cutaway map, cast.
- `tools/check.sh` solves every shot, `tools/center.mjs` checks framing, `tools/sheet.mjs` makes stills.
- Render: `tools/worker.sh <id> <web dir> <frames dir>` (start up to 3; it takes free 120-frame chunks and skips finished frames).
- Sound: `sfx_joe.py <voice.wav> <dir>` makes effects and score, `mix_joe.py <voice.wav> <dir> <out.wav>` makes the -14 LUFS master.
- `finish.sh <mix.wav> <share dir>`: encode, captions, chapter times, sheets.

## Thumbnails
`node thumbs/render.mjs <tmp dir>` draws the four posed thumbnails at 2560x1440, `python3 thumbs/finish.py <tmp dir> <out dir>` writes the 1280x720 jpgs and the 168x94 sheet.
