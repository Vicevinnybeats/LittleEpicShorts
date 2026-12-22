# Day 2 (new episode count): Ann Hodges, ~45 s landlady cut, Zelva-kit look

New cut of the Hodges story for the restarted count (the 87 s `hodges_zelva` version stays as it was). Script:
`episodes/day02-hodges/script.txt` (14 lines). Voice: Kokoro am_michael x1.12 (release qwen-day02-hodges-15); every shot
and effect keys on a phrase in its words.json (`times.py`), so a new voice only needs `day02h_render.sh build` again.
Built for the first 15 s: frame 0 = the rock already through the ceiling above sleeping Ann, impact on "hit her", hard cut to
the landlady on line 2; ~24 compositions, hold -> one fast move -> settle; pairs (tug-of-war, $500, house vs. woman) centred
as a pair; the last shot lands on the first shot's framing so the video loops. Captions: `caps.py` (Poppins ExtraBold 104 px,
#F2D600, outline 6, soft shadow, one line inside 60 px margins, centre at 76 %). `words.fix.json` moves a few word starts
to the waveform (silencedetect). Run: `day02h_render.sh [build|checks|frames|post|all]`.

(Notes below are from the 87 s version this cut is built on.)

Sylacauga, Alabama, 30 November 1954: a meteorite came through the roof of Ann Hodges' house, bounced off the radio
and hit her on the hip while she napped on the couch. She is the only person known to have been hit by a meteorite and lived.
Same look as the approved Day 1 (okene_zelva) and Day 2 (alkemade_zelva): Ricks Clips engine (three.js world + 2D caricature
cards, ink pass), the Zelva rig `T.zrick` (copy of okene_zelva/zel.js, with prop arms drawn in front of the body and a fixed
sit pose) and the Zelva grade. Free tools only: no Higgsfield / ElevenLabs.

- `hodges_cast.js` outfits (housedress, plain police and service uniforms with no badges, robe, coats), hats, props
  (rock, press camera, notepad, gavel, cash, x-ray, magnifier), the mule
- `chx.js` the cast colour sets; `zsheet.html` cast sheet
- `world.part.js` the sets: 1950s small town with her white wooden house (roof hole), living room (couch, quilt, radio,
  ceiling hole, attic laths), fireball, doctor's office, courtroom, museum (case with no lettering), country road + farm,
  hollow-cabin 1950s cars, the question board ("?" only)
- `tail.part.js` world state, effect pools (dust, chips, smoke, flashes, leaves), card drawing, frame render
- `story.js` 45 shots keyed on the sentence starts (`times.js`), a named camera move per shot (`MOVE_OF`), lights, actors;
  the last shot cranes back up to the hook framing (loop)
- `camcheck.mjs` start vs end framing per shot; `whipblur.py` blurs whip-pan transition frames
- `times.py` shot times from the aligned words; `capwords.py` caption words (8.5, $500 as digits)
- `sfx_hodges.py` effects (earshot) + music composed from earshot pads / felt piano / pizzicato notes
- `hodges_render.sh` the whole build: words -> project -> frames -> sound -> captions -> build/share/luck-07-hodges-zelva.mp4

Content rules kept: no insignia, flags, logos or brand names; the bruise is shown over her clothes; faces never blocked;
captions are the only text.
