// shots.json for the sound: every shot's start/end/set/light plus the word times the cues key on
import { SHOTS, TOTAL } from '../story.js'; import { tw } from '../engine.js'; import fs from 'fs'; const Q = JSON.parse(fs.readFileSync(process.argv[2])), ev = {};
for (const [k, l, p, end, nth] of Q) ev[k] = tw(l, p || 0, !!end, nth || 0);
fs.writeFileSync(process.argv[3], JSON.stringify({ total: TOTAL / 24, shots: SHOTS.map((s) => ({ i: s.i, ch: s.ch, line: s.line, a: s.t0, b: s.t1, set: s.set, light: s.light, map: !!(s.ov || []).some?.((o) => o.k === 'map') })), ev }));
