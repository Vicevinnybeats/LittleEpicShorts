// shots.json for sound, captions and sheets: export.mjs <out.json>
import { SHOTS, TOTAL } from '../story.js'; import { LINE } from '../times.js'; import fs from 'fs';
fs.writeFileSync(process.argv[2], JSON.stringify({ total: TOTAL / 24, frames: TOTAL, shots: SHOTS.map((s) => ({ i: s.i, ch: s.ch, line: s.line, a: s.t0, b: s.t1, set: s.set, light: s.light })), lines: LINE }));
