# Day 3: Laura Buxton and the balloon (~53 s, 9:16, 30 fps)

Toon 3D on the Ricks Clips engine (three.js, headless Chromium), free local tools only. Same structure as `day02_hodges`.

| file | what |
|---|---|
| `story.js` | shot list, cameras (hold, one fast move, hold), acting, balloon / string / card per frame |
| `world.part.js`, `tail.part.js` | sets (terrace garden + roofs, hilltop, map island, farm + cottage next door, two hallways), balloon, card, FX, `renderFrame` with a true split screen (two cameras) |
| `zel.js`, `rig.js`, `chx.js`, `buxton_cast.js` | the drawn cast; `rig.js` holds the arm poses for both the drawing and the string, so the string ends in the hand |
| `times.py`, `words.fix.json` | shot starts + events from the voice's word times (4 word starts corrected against the waveform) |
| `caps.py`, `capwords.py` | captions: Poppins ExtraBold, drawn at a 118 px em (ASS Fontsize 208), one line, <= 960 px |
| `sfx_buxton.py`, `remix_v3.py` | effects + composed music (earshot), mix at -14 LUFS |
| `centercheck.mjs`, `camproxy.mjs`, `flowcheck.py`, `sheet_v3.py` | checks |

Run: `day03b_render.sh build | frames | post | all`. Not in the repo: voice (release `qwen-day03-buxton-16`), the engine checkout,
fonts (Poppins, OFL; Patrick Hand for the card, OFL, `npm pack @fontsource/patrick-hand` into `build/day03b/font`), renders.
The only readable text in the picture is the card. The two Lauras are drawn characters, not likenesses.
