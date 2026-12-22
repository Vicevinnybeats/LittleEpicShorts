# Day 2 (new count): Nicholas Alkemade, Zelva-kit look

The RAF tail gunner who fell about 18,000 ft without a parachute in March 1944 and lived (pine trees, deep snow).
Same look as the approved Day 1 (okene_zelva): Ricks Clips engine (three.js world + 2D caricature cards, ink pass),
the Zelva rig `T.zrick` (pipeline/kit/okene_zelva/zel.js) and the Zelva grade (cobalt shadows, peach light, grain, riso).
Free tools only: no Higgsfield / ElevenLabs. The Zelva kit is used only for its look rules and `captions.py`.

- `alkemade_cast.js` outfits (flight jacket + harness, plain grey uniform with no badges, villager coats), hats, props
- `chx.js` the cast colour sets (alk / alkB / alkS, off1-3, vil1-3); `zsheet.html` cast sheet
- `world.part.js` the sets: bomber (rear turret), night fighter, fall clouds, fuselage interior, forest + hero pine + landing hollow,
  village, wreck, interrogation room (ticking clock, certificate), airfield at dusk, the question board
- `tail.part.js` world state, effect pools, card drawing (pitch/roll), frame render
- `story.js` v3 (owner 22 Dec): the beomap-lab "zelva-animated" grammar (MIT, https://github.com/hieudvu/beomap-lab) plus the
  centering rule. Content (actors, world, lights, sound cues) runs on the 46 sentence beats (`times.js`); the picture is cut
  into 34 compositions (`CUTS`, hard cuts on sentence starts, ~2.7 s each). Each cut has one rig (`RIG`): size
  (ECU/CU/MCU/MS/WS as frame heights in units of the character), angle, and a camera cell: a hold, or hold -> ONE fast
  move (push-in / pull-out / roll / pedestal, 0.4-0.8 s, eased) -> a slow even settle-creep (share `tl`, up to 2.5 s, so
  flowcheck counts it) -> hold. Every person shot aims AT the main person's head (`aimHead`: the head averaged over +-6
  frames so quick pose changes don't snap the camera; `aimFix` = locked-off on his mean head), head at 42-50 % height,
  lens never narrower than the whole head. Re-render a WHOLE cut after changing its base framing (not only from mv.t).
  The last cut holds the hook framing (loop).
- `centercheck.mjs` projects the head of the main person to the screen for every frame of every person shot and fails
  any shot where it leaves 35-65 % of the width / 25-60 % of the height or touches an edge (run in the web dir)
- `camproxy.mjs` no-render camera-motion proxy (screen px/frame at 270 wide of a grid at the look depth, from camAt): tunes each
  move's settle-creep share `tl` so the settle reads as moving (>= 0.4 px) and holds as not; follow shots read high, ignore them
- `flowcheck.py` OpenCV Farneback flow (270 px wide), RANSAC similarity per frame = camera motion; reports moving %
  (>= 0.4 px/frame) and fast % (>= 2.0 px/frame) per cut and in total (Zelva target 45-51 % / 15-26 %)
- `remix_v3.py` re-levels the music bed of the v2 stems (never silent, swells at the attack / before "Every word was
  true" / the last line, ~11 dB under the voice, master -14 LUFS); `caps_v3.py` captions (1-3 words, #F2D600, 78 %)
- `sheet_v3.py` contact sheet of the finished video (middle frame of every cut + size + camera cell)
- `times.py` shot times from the aligned words; `capwords.py` caption words (numbers as digits)
- `sfx_alkemade.py` effects (earshot) + music composed from earshot pads / felt-piano notes (Openverse is blocked here)
- `alkemade_render.sh` the whole build: words -> project -> centercheck (+ DRAFT=1: 270x480 draft + flowcheck) -> frames ->
  sound -> captions -> build/share/luck-06-alkemade-zelva-v3.mp4 (written to a temp name, then moved) -> flowcheck -> sheet

Content rules kept: no insignia, roundels, crosses or flags anywhere; officers in plain grey; no deaths, gore or blood;
faces never blocked; captions are the only text.
