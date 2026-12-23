# lf02_boys: long video 02, the six Tongan castaways on 'Ata (1965-66)
16:9, 1920x1080, 24 fps, 671.8 s, 314 shots, 10 chapters. Free local tools only. Builds go to `build/lf02` (not in git), the kit project is `lf02boys`.

- `ch01.js` .. `ch10.js`: the shots, keyed on words of the voice (`times.js`, made by `times.py`, which also writes the .srt). `engine.js`: shot language. `geo.js`, `world.part.js`, `light.js`, `overlay.js`, `parts.js`: island, sea, boats, light per chapter, titles, tally and sea map. `bcast.js` + `chx.js`: the six boys (hair, clothes and skin follow the months) and everybody else.
- `tools/check.sh` solves every shot, `tools/center.mjs` checks framing (list of deliberate exceptions inside), `tools/audit.mjs` lists small / back-turned people, `tools/st.sh <chapter|from-to|list> <name>` makes stills.
- Render: `build.py`, copy the web folder, then `tools/worker.sh <id> <web dir> <frames dir>` (free 160-frame chunks, resumable, every chunk through the machine-wide render slot).
- Sound: `sfx_boys.py <voice.wav> <dir>` makes effects, score and Kolo's guitar tune; `mix_boys.py <voice.wav> <dir> <out.wav>` makes the -14 LUFS master and holds the beds under the voice, full band, also in the storm.
- `finish.sh <mix.wav> <share dir>`: encode, review copy, captions, chapter times, sheets.
- `thumbs/go.sh <tmp dir>`: the three posed thumbnails (1280x720) and the 168x94 sheet.
