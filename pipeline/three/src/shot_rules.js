// Shot rules: every new episode (epN.js) must pass these before its full render.
// Source: owner feedback in brain/feedback.md and brain/mistakes.md. Kept as code so the mybrain code map indexes them.

export const SHOT_RULES = [
  // contact: hands and bodies really touch what they touch (owner, Day 5)
  'HANDS_TOUCH: when a hand holds or touches something (sink, wall, rope, panel, card, balloon string, another person, ' +
    'own hands when praying) solve the arm with person.reach(side, worldTarget); never eyeball armR/elbowR/crossR. ' +
    'If reach() warns "misses by", move the person closer, do not accept the gap.',
  'SIT_ON_SEATS: seated people sit ON the seat: set({ sit: 1 }) then person.sitOn(seatTopY). Nobody passes through ' +
    'benches, chairs, tables, beds or walls.',
  // framing: the subject stays in frame for the whole move (owner, Day 6)
  'IN_FRAME_ALL_SHOT: check the first, middle and last frame of every moving shot (zm push/pan/roll applied). The subject ' +
    'must stay in frame the whole shot; track it with the look-at, use a smaller move or a wider lens.',
  'ZOOM_MIX: do not always zoom in (owner, Day 7+). About 1 in 3 moving shots zooms OUT (zm push negative, -0.08 to ' +
    '-0.25, or the camera dollies back): reveals of a place or a crowd, the big-picture moment, the end of a beat, the last ' +
    'shot. Never more than 3 push-ins in a row. Check with zoomMix(src) before the full render.',
  'NO_EMPTY_FRAMES: no frame may be only sky, clouds, a wall or darkness at the start or end of a move.',
  // story/style rules (brain/channel-rules.md)
  'NO_BADGES: no big centre number badges or counters; short word cards only.',
  'TRUE_STORY: facts in 2+ sources, the survivor is the hero, no gore, no faces in clouds or sky, no logos, no flags.',
  'DENSE_SETS: dense background environment in every shot.',
];

// the still times to check for one shot: start, middle and end (scene time)
export function checkTimes(s, e, O = 0.3) {
  const a = s + O + 0.05, b = e + O - 0.05;
  return [a, (a + b) / 2, b].map((t) => +t.toFixed(2));
}

// counts zoom-ins and zoom-outs in an episode source (epN.js text); warns when pull-outs are under 30 % or when there are
// more than 3 push-ins in a row (owner: "dont always zoom in but also zoom out")
export function zoomMix(src) {
  const pushes = [...src.matchAll(/push:\s*(-?[\d.]+)/g)].map((m) => +m[1]);
  const outs = pushes.filter((v) => v < 0).length, ins = pushes.filter((v) => v > 0).length;
  let run = 0, maxRun = 0;
  for (const v of pushes) { run = v > 0 ? run + 1 : 0; maxRun = Math.max(maxRun, run); }
  const ok = outs >= 0.3 * (ins + outs) && maxRun <= 3;
  return { ins, outs, maxRun, ok };
}
