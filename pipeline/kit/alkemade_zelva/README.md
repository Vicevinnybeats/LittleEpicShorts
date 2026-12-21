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
- `story.js` 46 shots keyed on the sentence starts (`times.js`), named camera move per shot, lights, actors; last shot loops to frame 0
- camera v2 (owner: bolder than Day 1): every shot has a big named move (`MOVE_OF` in story.js); `camcheck.mjs` measures
  start vs end framing per shot; `whipblur.py` blurs the whip-pan transition frames
- `times.py` shot times from the aligned words; `capwords.py` caption words (numbers as digits)
- `sfx_alkemade.py` effects (earshot) + music composed from earshot pads / felt-piano notes (Openverse is blocked here)
- `alkemade_render.sh` the whole build: words -> project -> frames -> sound -> captions -> build/share/luck-06-alkemade-zelva.mp4

Content rules kept: no insignia, roundels, crosses or flags anywhere; officers in plain grey; no deaths, gore or blood;
faces never blocked; captions are the only text.
