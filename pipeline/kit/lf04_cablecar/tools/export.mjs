// shots.json for the sound: every shot's start/end/set/light, the word times the cues key on, and the burner flame of the picture (12 samples a second)
import { SHOTS, TOTAL, solve } from '../story.js'; import { tw } from '../engine.js'; import fs from 'fs'; const Q = JSON.parse(fs.readFileSync(process.argv[2])), ev = {};
for (const [k, l, p, end, nth] of Q) ev[k] = tw(l, p || 0, !!end, nth || 0);
const fl = []; for (let t = 0; t < TOTAL / 24; t += 1 / 12) { const R = solve(t); fl.push(R.ov.some((o) => ['side', 'gap', 'towns', 'courts'].includes(o.k)) || !R.rig ? 0 : +(R.rig.fl || 0).toFixed(2)); }
fs.writeFileSync(process.argv[3], JSON.stringify({ total: TOTAL / 24, shots: SHOTS.map((s) => ({ i: s.i, ch: s.ch, line: s.line, a: s.t0, b: s.t1, set: s.set, light: s.light })), ev, fl }));
