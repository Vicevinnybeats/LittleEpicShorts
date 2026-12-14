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
  // camera grammar v2 (5 Zelva study shorts, shot by shot: brain/zelva-camera-v2.md; presets in zcam.js PRESETS)
  'CAMERA_GRAMMAR: pick a zcam preset per shot by story beat (zm: { preset }) and pass the cam result to zelvaMove(..., c). ' +
    'HOOK (first 3-5 s): start inside the peak action, 2-4 shots of 1-1.5 s: rushAtLens / crashFace / pushFace, at most one whipTo. ' +
    'CONTEXT (time, place): pullReveal or craneDown on the establishing shot, slideFaces for groups, drift under word cards. ' +
    'BUILD: alternate in and out; a pushFace reaction after every story beat; groundLookUp for heroes and towers; ' +
    'followFall for falls and dives; orbitHero for a decision. TWIST (70-90 %): fastest cutting (1-1.5 s), crashFace on the ' +
    'shock word, topDownSpin or rushAtLens for chaos, whipTo for a jump in time. END (last 10 %): pullReveal / craneUp to the ' +
    'wide (alone or the crowd), or a low groundLookUp hero push; the last shot holds 1.5-3 s and ends on the last word.',
  'SHOT_LENGTH: a new view every 1.3-2.5 s (Zelva median ~2 s, hook ~1 s); a cut lands on the first word of a phrase.',
  'EASE: pushes into a face accelerate (ease in); reveals and pull-outs settle (ease out); holds are linear.',
  'MIX_OF_MOVES: per video about 35 % push-in, 20 % pull-out (or crane up), 35 % drift/hold, 10 % slide/orbit/whip; ' +
    'whip pans on at most 1 cut in 8; never the same preset 3 times in a row.',
  'SUBJECT_PIVOT: dolly/orbit/crane/slide pivot around c.look, so aim c.look at the subject (face or chest), not at the floor ' +
    'or the sky; slideFaces may move the subject up to a third of the frame; whipTo leaves the frame only in its last 0.2 s.',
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
// more than 3 push-ins in a row (owner: "dont always zoom in but also zoom out"). Counts explicit push values and presets.
const PULLS = ['pullReveal', 'craneUp'];
const PUSHES = ['pushFace', 'crashFace', 'rushAtLens', 'groundLookUp', 'craneDown', 'whipTo', 'topDownSpin', 'orbitHero', 'followFall'];
export function zoomMix(src) {
  const seq = [];
  for (const m of src.matchAll(/zm:\s*\{([^}]*)\}/g)) {
    const body = m[1], pre = body.match(/preset:\s*'(\w+)'/), pu = body.match(/push:\s*(-?[\d.]+)/);
    if (pu) seq.push(+pu[1]);
    else if (pre && PULLS.includes(pre[1])) seq.push(-1);
    else if (pre && PUSHES.includes(pre[1])) seq.push(1);
  }
  const outs = seq.filter((v) => v < 0).length, ins = seq.filter((v) => v > 0).length;
  let run = 0, maxRun = 0;
  for (const v of seq) { run = v > 0 ? run + 1 : 0; maxRun = Math.max(maxRun, run); }
  const ok = outs >= 0.3 * (ins + outs) && maxRun <= 3;
  return { ins, outs, maxRun, ok };
}

// presets used in a row: warns when the same preset appears 3 times in a row (camera grammar: vary the moves)
export function presetRuns(src) {
  const pres = [...src.matchAll(/preset:\s*'(\w+)'/g)].map((m) => m[1]);
  const bad = [];
  for (let i = 2; i < pres.length; i++) if (pres[i] === pres[i - 1] && pres[i] === pres[i - 2]) bad.push(i);
  return { count: pres.length, repeats: bad, ok: bad.length === 0 };
}
