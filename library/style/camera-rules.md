# Camera rules: constant motion (measured from the 3 Zelva reference shorts)

Measured (docs/zelva-style-breakdown.md): static only 1-10% of the time, slow drift ~35%, fast moves 25-38%;
push-ins ~55-60% of moving time, pull-outs ~37%; a new view every ~2 s, a hard cut only every ~7-8 s.

1. The camera is always moving: pushes, drifts, parallax orbits, reveal punch-ins (>= 95% of frames move).
2. Change the picture about every 2.3 s; a fresh action or visual beat roughly every second.
3. No plain hard cuts between locations: bridge with a 4-6 frame zoom-whip or blur-whip.
4. Cycle close-up / wide / prop insert / reaction; never the same framing twice in a row.
   A visible second-character reaction in at least 1 of 4 shots.
5. Clamp the camera inside the set; widen when a gesture needs room.
6. Something always moves behind the action (smoke, water, flags, birds, crowd).
7. Generated clips (Wan 2.2) get the camera move in their prompt; stills get it from the 2.5D parallax
   renderer (pipeline/edit/render.py). Signature moves to reuse: FPV dive through a space, crash zoom on a
   key line, push into a face -> flashback, round-shape match cut, rise into light at the payoff.
