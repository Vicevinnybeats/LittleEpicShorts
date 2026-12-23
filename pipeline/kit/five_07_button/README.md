# The Five, number 7: "The button" (invented story, 44.5 s)

One button, five people, sixty seconds: press it and four go free, one stays. Same five people, look, captions and voice as `five_03_prints`; the lady's bags are the ones from `five_01_bus` (rolled top, one red and one blue string).
Uses the shared parts of `day07_roy` (`zel.js`, `rig.js`, `camproxy.mjs`, `flowcheck.py`, `sheet_v3.py`).

- `voice.py`: one free local Kokoro voice -> `voice.wav` + `words.json`; `GAP` = extra silence after a line. "Ten", "Nine", "Eight" are lines of their own, about one second apart.
- `story.js`: every shot, camera and pose, keyed on word numbers. `RING` / `FLOOR` = where they stand / sit, `people(f)`, `act(k)` = how they act, `EV` = press, doors, bags, `LT` = light (cool, panic, dim, warm), `clockN(f)` = the clock: 60 until "sixty", one per second inside a shot, time jumps at the cuts, 30 / 10 / 9 / 8 on the words, stops at 3 when he presses.
- `world.part.js`: round steel room (20 panels), five sliding doors with 1, 2, 5, 3, 4 small lamps over them (the middle one is the fifth), the clock, the button on its stand with a plate of tiny bars, daylight behind the doors, light on the floor.
- `tail.part.js`: per-frame state. `zadd.js`: the five from the front and from behind, sitting (`sit` 0..1, knees up), tear, the bags, the clock's digits (`zclock`).
- `sound.py`: hum, clock ticks, button, doors, birds, score (synthesised here), effects, loudness master.
- `draft.sh <name> [shots] ["0.2 0.85"] [columns]`: quick 0.4-size stills in one contact sheet.
- `centercheck.mjs`: the main person's face in frame and centred, on every frame.

`./five07_render.sh build`, then `frames` (resumable), then `post`.
