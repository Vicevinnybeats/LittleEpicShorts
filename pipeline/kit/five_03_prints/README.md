# The Five, number 3: "Whose footprints are these?" (invented mystery, 41 s)

Five people sleep in a cabin. One line of footprints leads away, but nobody is missing. Same five people, look, captions and voice as `day04_elevator`; here the hero is a normal person (shadow, people look at him).
Uses the shared parts of `day07_roy` (`zel.js`, `rig.js`, `camproxy.mjs`, `flowcheck.py`, `sheet_v3.py`).

- `voice.py`: one free local Kokoro voice -> `voice.wav` + `words.json`; `GAP` = extra silence after a line.
- `story.js`: every shot, camera and pose, keyed on word numbers. `people(f)` = who stands where, `hero()` / `other()` = how they act, `STEPS` = the prints, `CUPS` = the six cups, `LT` = light (day, wood, night, room, dim, dark).
- `world.part.js`: log cabin (outside + room with beds, stove, table, door, ceiling hatch), porch, snow, pine forest with bare ground (snow stops at z 10.75), boot prints, steam, dust, snowfall, eyes. Walls are one-sided; `mode` (out / in / back / hatch) hides what is in the way.
- `tail.part.js`: per-frame state. `zadd.js`: the five from the front and from behind, plus `zeyes`. The lady's bags (`zbag`) are CLOSED: folded over and tied, nothing sticks out (series mystery). `chx.js`: the cast, plus `man`, the dark stranger.
- `sound.py`: wind, snow steps, board creaks, sliding lid (synthesised here), effects, score, loudness master.
- `draft.sh <name> [shots] ["0.2 0.85"] [columns]`: quick 0.4-size stills in one contact sheet.
- `centercheck.mjs`: face in frame and centred on every frame; prints, cups and hatch close-ups are skipped (look at them).

`./five03_render.sh build`, then `frames` (resumable), then `post`.

Clues, never pointed at before the end: six cups (five in the colours of the five, one black that steams), toes point away from the cabin, the hatch is over the table, two eyes in the attic window behind the hero (shot `stopf`).
