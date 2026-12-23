// Day 3 - "The call": an invented time loop, 49 s. One man, one flat, one evening. Every shot keys on a word number of the voice (times.js: WD).
// The flat and the hallway are ONE place (front door at z = 3.4), so the man inside and the man outside really stand on both sides of one door.
import { M, idle, blinkAt, q, clamp, lerp, ramp } from './motion.js';
import { WD, WHO, VDUR } from './times.js';
import { CHX } from './chx.js';
import { DU, dims } from './rig.js';
export const FPS = 30, TOTAL = Math.round(VDUR * 30);
const RAD = Math.PI / 180, w = (i) => WD[i][0], we = (i) => WD[i][1], F = (t) => Math.round(t * 30), addv = (a, b) => a.map((v, i) => v + b[i]);
const PLAN = [   // id, start (s), light, size, what we see
  ['hook', 0, 'home', 'CU', 'the phone buzzes in his hand: his own face, "ME", 8:59; push-in'],
  ['flat', w(5), 'home', 'WS', 'the whole kitchen: pan on the stove, first thin smoke; pull back'],
  ['twin', w(8) - 0.07, 'home', 'CU', 'the face on the phone next to the same face; push-in'],
  ['pick', w(11) - 0.1, 'home', 'MCU', 'he picks up; push on "own voice"'],
  ['line', w(18) - 0.03, 'home', 'MCU', 'he stares at the phone, the wave breaks up; orbit'],
  ['dont', w(24) - 0.15, 'home', 'CU', 'bad line: three pieces of voice, the middle one is only static; he looks to the door'],
  ['then', w(28) - 0.1, 'homeD', 'MS', 'the front door behind him; freeze'],
  ['knocks', w(31) - 0.03, 'homeD', 'MCU', 'the door jumps, so does he; whip push'],
  ['look', w(32) - 0.1, 'homeD', 'MS', 'from behind: he leans to the peephole; push-in'],
  ['eye', w(36) + 0.12, 'home', 'CU', 'his eye at the hole, more smoke far behind him'],
  ['sees', w(39) - 0.06, 'hall', 'MS', 'peephole: a still figure in a long hallway; on "himself" the sooty face jumps up'],
  ['face', w(42) - 0.06, 'split', 'CU', 'split screen, mirrored: same face; pull back to the same star patch'],
  ['cover', w(46) - 0.03, 'hall', 'WS', 'hallway: sooty, smoking, phone in his hand; pull back'],
  ['scream', w(50) - 0.02, 'hall', 'MCU', 'peephole: he screams and hammers'],
  ['out', w(53) - 0.1, 'hall', 'CU', 'low angle: get out! now!'],
  ['stay', w(56) - 0.1, 'home', 'MCU', 'one says stay: the phone'],
  ['run', w(60) - 0.08, 'homeD', 'MCU', 'one says run: the door'],
  ['both', w(63) - 0.03, 'home', 'MCU', 'him between the two hims'],
  ['who', w(69) - 0.08, 'home', 'CU', 'he looks at us; push-in'],
  ['smell', w(73) - 0.08, 'home', 'CU', 'he sniffs, smoke drifts by; push on "smoke"'],
  ['behind', w(78), 'fire', 'MCU', 'he turns pale; crane back'],
  ['kitchen', w(81) - 0.05, 'fire', 'WS', 'the kitchen burns; fast pull-back'],
  ['opens', w(85) - 0.08, 'fireH', 'MS', 'from the hallway: the door flies open, smoke and fire light'],
  ['runs', w(89) - 0.02, 'fireH', 'MS', 'he runs at us, the camera runs away'],
  ['hall', w(91) - 0.02, 'hallT', 'WS', 'the light turns cold, the door is shut, nobody; long pull-back'],
  ['hands', w(96) - 0.08, 'hall', 'MCU', 'he lifts his hands'],
  ['black', w(101) - 0.04, 'hall', 'CU', 'black; the star patch'],
  ['smoke2', w(104) - 0.02, 'hall', 'WS', 'the very same picture as "covered in smoke"'],
  ['steps', w(106) - 0.08, 'hall', 'CU', 'ear at the door; push-in'],
  ['inside', w(111) - 0.08, 'cut', 'MS', 'cut through the wall: him outside, him inside'],
  ['ago', w(114) - 0.12, 'split', 'CU', 'split: him now / him one minute ago, 8:59'],
  ['grabs', w(117) - 0.08, 'hall', 'MCU', 'the phone comes up: 8:59; push-in'],
  ['calls', w(122) - 0.03, 'split', 'CU', 'split: he calls / the first picture again'],
  ['wait', w(126) - 0.1, 'split', 'CU', 'split: the full voice leaves, the middle dies on the way'],
  ['line2', w(131) - 0.1, 'hall', 'MCU', 'he sees the broken wave and understands'],
  ['knock2', w(137) - 0.08, 'hall', 'MCU', 'the peephole picture again, now we know who knocks'],
  ['end', w(142) - 0.1, 'hall', 'MS', 'behind him, through the peephole, into the first picture'],
];
export const SHOTS = PLAN.map(([id, t, light, size, move], i, A) => ({ id, light, size, move, split: light === 'split', a: F(t), b: i + 1 < A.length ? F(A[i + 1][1]) - 1 : TOTAL - 1 }));
export const shotAt = (f) => SHOTS.find((S) => f >= S.a && f <= S.b) || SHOTS[SHOTS.length - 1];
const SA = Object.fromEntries(SHOTS.map((S) => [S.id, S]));
export const CUTS = SHOTS.map((S) => ({ id: S.id, a: S.a, b: S.b, size: S.size, cell: S.move }));
const THRU = TOTAL - 13;                                   // from here the last shot looks through the hole at the first picture
const loopF = (f) => (f >= SA.end.a ? f - TOTAL : f);      // the end runs into frame 0
const kf = (f, t, n) => M.smooth(ramp(f, F(t), F(t) + n));

// ---------- lights ----------
const base = { az: 58, el: 42, sky: '#fff0dc', ground: '#c08058', hemi: 1.75, sun: '#ffe4b8', sunI: 1.0, fog: '#d89a68', fogNear: 14, fogFar: 60, skyTop: '#2a2450', skyHor: '#4a4478', sat: 1.12, vig: 0.24, shadowExt: 4, tint: '#ffffff', lamp: 3, waterDeep: '#000000', waterShal: '#000000', glint: '#000000' };
const LIGHTS = {
  home: base,
  homeD: { ...base, az: -58, ground: '#b87850', hemi: 1.5, lamp: 2, vig: 0.32 },
  fire: { ...base, az: 70, sky: '#ffd0a0', ground: '#a04030', hemi: 1.3, sun: '#ffb070', sunI: 0.75, lamp: 1, fog: '#7a3a30', fogNear: 5, fogFar: 26, vig: 0.4, tint: '#ffd2a8' },
  hall: { ...base, az: -60, el: 50, sky: '#b8c8f0', ground: '#3c3a68', hemi: 1.12, sun: '#b8ccff', sunI: 0.62, lamp: 1, fog: '#181636', fogNear: 4, fogFar: 25, sat: 1.1, vig: 0.42, tint: '#b8ccf4' },
};
LIGHTS.hallF = { ...LIGHTS.hall, az: 60 };                // the same cold hallway, seen towards the door
LIGHTS.fireH = { ...LIGHTS.fire, fog: '#3a2440', fogNear: 5, fogFar: 24, sky: '#ffd8b0', ground: '#5a3458', hemi: 1.35 };
LIGHTS.cut = { ...LIGHTS.home, az: 20, hemi: 1.6, vig: 0.3, fogNear: 30 };
const mixHex = (a, b, k) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], k)).toString(16).padStart(2, '0')).join(''); };
const mixL = (A, B, k) => Object.fromEntries(Object.keys(A).map((x) => [x, typeof A[x] === 'number' ? lerp(A[x], B[x], k) : mixHex(A[x], B[x], q(k, 2))]));
const TOWARDS = new Set(['opens', 'runs', 'steps']);       // hallway shots that look at the door
export const lightFor = (S, f = S.a, sd = 0) => { let L; if (S.light === 'split') L = sd === SPLIT[S.id].hall ? LIGHTS.hall : LIGHTS.home; else if (S.light === 'hallT') L = mixL({ ...LIGHTS.fireH, az: -60 }, LIGHTS.hall, kf(f, w(93) + 0.1, 9)); else if (S.id === 'end') L = f >= THRU ? LIGHTS.home : LIGHTS.hallF; else L = LIGHTS[TOWARDS.has(S.id) && S.light === 'hall' ? 'hallF' : S.light]; return { ...L }; };

// ---------- places: the face of every man, per shot ----------
const orb = (P, az, el, d) => [P[0] + d * Math.cos(el * RAD) * Math.sin(az * RAD), P[1] + d * Math.sin(el * RAD), P[2] + d * Math.cos(el * RAD) * Math.cos(az * RAD)];
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const HEAD_TOP = 172 * DU, CHIN = 70 * DU, HALF = 142 * DU, HALFS = 104 * DU;
const H0 = -(dims(CHX.me, 'stand').hcy + 30) * DU;
export const faceOf = (a) => a.face;
export const burst = (f, t0, df, tEnd, cr = 0.2) => { const x = f / 30 - t0; if (x <= 0) return 0; if (x < df) return (1 - cr) * M.smooth(x / df); return 1 - cr + cr * clamp((x - df) / Math.max(0.1, tEnd - t0 - df)); };
// knocks on the door (seconds): one list for picture, door and sound
export const KNOCKS = [10.47, 10.65, 10.83, 17.5, 17.68, 17.86, 20.72, 20.88, 21.04, 23.0, 23.16, 46.32, 46.5, 46.68, 46.86, 47.08, 47.26, 47.72, 47.88, 48.04];
const kn = (f) => { let e = 0; for (const t of KNOCKS) { const d = f - F(t); if (d >= 0 && d < 7) e = Math.max(e, (1 - d / 7) * (d % 2 ? -0.7 : 1)); } return e; };
const IN = [0, H0, -0.2];                                  // his place in the flat at the start (and at the end)
const HAL = [0, H0, 4.75];                                 // in front of the door, outside
const facesAt = (f) => { const S = shotAt(f), t = f / 30, lt = loopF(f) / 30, br = 0.006 * Math.sin(lt * 2.5), P = (x, y, z) => [x, H0 + y, z], hop = (t0, h, n = 9) => { const d = f - F(t0); return d < 0 || d > n ? 0 : h * 4 * (d / n) * (1 - d / n); }, u = clamp((f - S.a) / (S.b - S.a));
  switch (S.id) {
    case 'hook': case 'flat': case 'twin': case 'line': return { me: P(0, br, IN[2]) };
    case 'pick': case 'dont': return { me: P(0, br + hop(w(16), 0.03), 0.1) };
    case 'then': return { me: P(0, br, 1.2) };
    case 'knocks': return { me: P(0, br + hop(10.47, 0.16), 1.5 - 0.15 * kf(f, 10.47, 8)) };
    case 'look': return { me: P(0, br - 0.05 * kf(f, w(33), 10), lerp(2.3, 2.75, M.smooth(u * 1.6))) };
    case 'eye': return { me: P(0, br - 0.02, 1.95 + 0.1 * u) };
    case 'sees': { const k = M.back(ramp(f, F(w(41)) - 1, F(w(41)) + 4), 1.2); return { out: P(0, br - 0.02 * k, lerp(6.4, 4.42, k)) }; }
    case 'face': return { me: P(0, br, 0.1), out: P(0, br, 5.75) };
    case 'cover': case 'smoke2': return { out: P(0, br, 5.3) };
    case 'scream': return { out: P(0, br + 0.012 * Math.sin(f * 1.6), 4.5) };
    case 'knock2': return { out: P(0, br + 0.012 * Math.sin(f * 1.6), 4.5) };
    case 'out': return { out: P(0, br + hop(w(55), 0.05, 7), 4.85) };
    case 'stay': case 'both': case 'who': return { me: P(0, br + (S.id === 'who' ? hop(w(72), 0.02) : 0), 0.4) };
    case 'run': return { me: P(0, br + hop(20.72, 0.08), 1.5) };
    case 'smell': return { me: P(0, br + 0.02 * Math.abs(Math.sin((f - S.a) * 0.42)) * (f < F(w(77)) ? 1 : 0), 0.4) };
    case 'behind': return { me: P(0, br + hop(w(80), 0.05), 0.5) };
    case 'kitchen': return { me: P(0, br + hop(w(82), 0.12) + 0.02 * Math.abs(Math.sin(f * 0.5)), 0.7) };
    case 'opens': return { me: P(0, br + 0.03 * Math.abs(Math.sin(f * 0.5)) * (u > 0.5 ? 1 : 0), lerp(2.7, 3.5, M.smooth(clamp((u - 0.35) / 0.65)))) };
    case 'runs': return { out: P(0, 0.07 * Math.abs(Math.sin((f - S.a) * 0.55)), lerp(3.8, 7.0, u)) };
    case 'hall': return { out: P(0, br + 0.05 * Math.abs(Math.sin((f - S.a) * 0.55)) * (1 - kf(f, w(93), 6)), 7.0) };
    case 'hands': case 'black': return { out: P(0, br, 6.4) };
    case 'steps': return { out: P(0, br, 3.98) };
    case 'inside': { const v = M.smooth(clamp(u * 1.5)); return { out: P(0, br, 4.02), me: P(0, 0.03 * Math.abs(Math.sin(f * 0.32)) * (v < 0.98 ? 1 : 0), lerp(2.45, 2.76, v)) }; }
    case 'ago': case 'calls': return { me: P(0, br, IN[2]), out: P(0, br, 5.75) };
    case 'wait': return { me: P(0, br, 0.1), out: P(0, br + 0.012 * Math.sin(f * 0.9), 5.75) };
    case 'grabs': return { out: P(0, br, 5.6) };
    case 'line2': return { out: P(0, br - 0.02 * kf(f, w(136), 10), 5.6) };
    case 'end': return { out: P(0, br + 0.01 * Math.sin(f * 1.6) - 0.75 * kf(f, we(143), 8), 4.2), me: P(0, br, IN[2]) };
  } return {}; };
const SPLIT = { face: { hall: 1 }, ago: { hall: 0 }, calls: { hall: 0 }, wait: { hall: 0 } };   // which half is the hallway

// ---------- cameras: [az, el, d, fov, fx, face y] around the face; az 0 looks to the kitchen (or the front door from outside), 180 to the front door (or down the hallway) ----------
const HOOK_A = [-6, -5, 1.62, 54, 0, 0.315];
const CAM = {
  hook: { A: HOOK_A, B: [5, -2, 1.42, 54, 0, 0.33], t: w(3), df: 0.45, dr: 0.3, sh: 0.4 },
  flat: { A: [-16, 4, 2.0, 58, 0, 0.36], B: [8, 7, 3.3, 60, 0, 0.36], t: w(6), df: 0.5, dr: 0.06 },
  twin: { A: [12, -2, 1.75, 50, -0.12, 0.4], B: [-5, 0, 1.5, 48, -0.12, 0.42], t: w(9), df: 0.45, dr: 0.12 },
  pick: { A: [-20, -3, 2.3, 50, 0, 0.4], B: [6, 0, 1.45, 50, 0, 0.42], t: w(15), df: 0.45, dr: 0.12 },
  line: { A: [-24, 6, 2.1, 50, 0, 0.32], B: [20, 1, 1.6, 52, 0, 0.32], t: w(22) - 0.1, df: 0.6, dr: 0.14 },
  dont: { A: [14, 0, 2.0, 48, 0, 0.38], B: [-28, -3, 1.42, 50, 0, 0.38], t: w(25) - 0.12, df: 0.7, dr: 0.5 },
  then: { A: [172, -4, 2.7, 52, 0, 0.42], B: [186, -6, 1.8, 52, 0, 0.42], t: w(30) - 0.1, df: 0.45, dr: 0.14 },
  knocks: { A: [186, -7, 1.6, 56, 0, 0.42], B: [170, -3, 2.5, 60, 0, 0.42], t: 10.5, df: 0.35, dr: 0.05, sh: 1 },
  look: { A: [197, 5, 2.7, 50, 0, 0.42], B: [184, 2, 1.55, 48, 0, 0.42], t: w(34) - 0.05, df: 0.45, dr: 0.12 },
  eye: { A: [0, -2, 0.98, 58, 0, 0.45], B: [0, 0, 0.9, 58, 0, 0.45], t: w(37), df: 0.4, dr: 0.4 },
  sees: { fixed: 1, z: 3.56, fov: 78 }, scream: { fixed: 1, z: 3.52, fov: 78 }, knock2: { fixed: 1, z: 3.52, fov: 78 },
  face: { A: [6, 0, 1.75, 56, 0, 0.42], B: [-4, 0, 2.05, 66, 0, 0.36], t: w(44) - 0.12, df: 0.4, dr: 0.12 },
  cover: { A: [188, -6, 1.45, 56, 0, 0.42], B: [172, -9, 1.72, 74, 0, 0.36], t: w(47) - 0.06, df: 0.5, dr: 0.12 },
  out: { A: [170, -14, 1.12, 62, 0, 0.44], B: [186, -16, 0.98, 60, 0, 0.45], t: w(55) - 0.06, df: 0.25, dr: 0.3, sh: 1 },
  stay: { A: [-34, 0, 1.9, 50, -0.1, 0.4], B: [-4, 0, 1.5, 48, -0.12, 0.4], t: w(59) - 0.1, df: 0.6, dr: 0.5 },
  run: { A: [150, -2, 2.2, 52, 0, 0.42], B: [180, -5, 1.6, 54, 0, 0.42], t: w(60), df: 0.35, dr: 0.06, sh: 0.7 },
  both: { A: [-14, 0, 2.15, 50, 0, 0.39], B: [12, 0, 2.65, 50, 0, 0.39], t: w(66) - 0.1, df: 0.7, dr: 0.6 },
  who: { A: [10, 0, 1.9, 46, 0, 0.42], B: [0, 0, 1.15, 48, 0, 0.46], t: w(72) - 0.12, df: 0.45, dr: 0.12 },
  smell: { A: [-14, -6, 1.7, 48, 0, 0.42], B: [6, -8, 1.2, 50, 0, 0.45], t: w(77) - 0.08, df: 0.35, dr: 0.12 },
  behind: { A: [16, -2, 1.3, 52, 0, 0.44], B: [-16, 2, 2.1, 54, 0, 0.44], t: w(79) - 0.1, df: 0.4, dr: 0.5 },
  kitchen: { A: [-10, 4, 1.5, 56, 0, 0.44], B: [8, 7, 2.5, 66, 0, 0.44], t: w(83) - 0.1, df: 0.5, dr: 0.1 },
  opens: { A: [-8, -4, 3.4, 48, 0, 0.42], B: [5, -8, 2.2, 52, 0, 0.42], t: w(88) - 0.1, df: 0.4, dr: 0.14 },
  runs: { A: [-6, -12, 2.6, 56, 0, 0.42], B: [6, -13, 1.7, 60, 0, 0.42], t: w(90) - 0.1, df: 0.3, dr: 0.3, follow: 1 },
  hall: { A: [168, -3, 1.3, 54, 0, 0.42], B: [180, 4, 3.25, 60, 0, 0.42], t: w(93) + 0.05, df: 0.65, dr: 0.08 },
  hands: { A: [190, 6, 2.1, 50, 0, 0.36], B: [174, 10, 1.6, 50, 0, 0.36], t: w(100) - 0.1, df: 0.4, dr: 0.14 },
  black: { A: [176, 4, 1.35, 52, 0, 0.36], B: [190, 0, 1.85, 50, 0, 0.36], t: w(103) - 0.1, df: 0.4, dr: 0.5 },
  smoke2: { A: [188, -6, 1.45, 56, 0, 0.42], B: [172, -9, 1.72, 74, 0, 0.36], t: w(105) - 0.12, df: 0.4, dr: 0.12 },
  steps: { A: [-12, 0, 2.6, 46, 0, 0.42], B: [6, -2, 1.45, 48, 0, 0.42], t: w(110) - 0.08, df: 0.45, dr: 0.14 },
  inside: { mid: 1, A: [78, 7, 3.9, 62, 0, 0.42], B: [96, 2, 3.75, 54, 0, 0.42], t: w(111), df: 0.7, dr: 0.6 },
  ago: { A: [12, 0, 2.1, 60, 0, 0.36], B: [-8, 0, 1.75, 58, 0, 0.36], t: w(115) - 0.05, df: 0.6, dr: 0.5 },
  grabs: { A: [192, -2, 1.95, 54, 0, 0.32], B: [178, -5, 1.55, 54, 0, 0.315], t: w(119) + 0.15, df: 0.45, dr: 0.12 },
  calls: { A: [-14, -2, 1.75, 58, 0, 0.33], B: [10, -4, 2.1, 60, 0, 0.33], t: w(124) - 0.1, df: 0.6, dr: 0.6 },
  wait: { A: [14, 0, 2.05, 56, 0, 0.36], B: [-10, 0, 1.72, 56, 0, 0.38], t: w(128) - 0.1, df: 0.7, dr: 0.6 },
  line2: { A: [160, 4, 2.0, 52, 0, 0.33], B: [184, -3, 1.45, 54, 0, 0.33], t: w(135) - 0.1, df: 0.5, dr: 0.14 },
  end: { A: [-14, 6, 2.6, 50, 0, 0.42], B: [0, 2, 1.7, 48, 0, 0.42], t: w(143), df: 0.45, dr: 0.16 },
};
const aim = (c, P, fx, fy, asp, half) => { const th = Math.tan(c.fov / 2 * RAD); let v = addv(c.pos, P.map((x) => -x)), d = Math.hypot(...v); const dmin = Math.max(HEAD_TOP / ((fy - 0.02) * 2 * th), half / (0.95 * (1 - 2 * Math.abs(fx)) * th * asp)); if (d < dmin) { v = v.map((x) => x * dmin / d); d = dmin; }
  const pos = addv(P, v), rn = Math.hypot(v[0], v[2]) || 1, sx = -fx * 2 * d * th * asp, up = Math.cos(Math.asin(clamp(v[1] / d, -1, 1))); return { ...c, pos, look: [P[0] + v[2] / rn * sx, P[1] - d * (1 - 2 * fy) * th / up, P[2] - v[0] / rn * sx] }; };
const HOLE = [0.5, 0.42, 0.47];                            // peephole on screen: centre x, y (from the top), radius in widths
const thruCam = (f) => { const k = M.smooth(ramp(f, THRU, TOTAL + 3)), p = HOOK_A.slice(); p[0] = -9; p[2] = 3.0; p[5] = 0.4; const a = HOOK_A.map((v, i) => (i === 2 ? p[2] * (v / p[2]) ** k : lerp(p[i], v, k))); return aim({ pos: orb([0, H0, IN[2]], a[0], a[1], a[2]), fov: a[3] }, [0, H0, IN[2]], a[4], a[5], 0.5625, HALF * 0.7); };
export const mainOf = (f) => { const S = shotAt(f); if (S.split) return SPLIT[S.id].hall ? ['me', 'out'] : ['out', 'me']; if (S.id === 'inside') return ['out', 'me']; if (S.id === 'end') return f >= THRU ? 'me' : 'out'; return facesAt(f).me ? 'me' : 'out'; };
export const camAt = (f, side = 0) => { const S = shotAt(f), c = CAM[S.id], A0 = facesAt(S.a), A1 = facesAt(f), wh = [].concat(mainOf(f))[side] || mainOf(f);
  if (S.id === 'end' && f >= THRU) return { ...thruCam(f), roll: 0, flash: 0 };
  const kick = c.sh ? c.sh * kn(f) + (S.id === 'hook' ? 0.1 * Math.sin(f * 2.9) * buzzAt(loopF(f)) : 0) + (S.id === 'out' ? 0.35 * Math.sin(f * 2.2) * (f < F(we(55)) ? 1 : 0.2) : 0) : 0;
  if (c.fixed) { const P = A1.out, y = 1.4 + 0.01 * Math.sin(f * 0.1), th = Math.tan(c.fov / 2 * RAD), d = P[2] - c.z, pt = [0, P[1], P[2]], fy = 0.43; const pos = [0.02 * Math.sin(f * 0.07), y, c.z]; return { pos, look: [pt[0], pt[1] - d * (1 - 2 * fy) * th, pt[2]], fov: c.fov, roll: 2 * Math.sin(f * 0.05) + 1.6 * kn(f), flash: 0 }; }
  const dr = 0.55 * (c.dr ?? 0.16), k = dr * M.smooth(clamp((f - S.a) / Math.max(1, F(c.t) - S.a))) + (1 - dr) * burst(f, c.t, c.df, (S.b + 1) / 30, 0.55 * (c.cr ?? 0.25)), p = c.A.map((v, i) => (i === 2 ? v * (c.B[i] / v) ** k : lerp(v, c.B[i], k)));
  let P = c.follow ? [0, H0, A1[wh][2]] : c.mid ? [0, H0, 3.4] : [A0[wh][0], H0, S.id === 'opens' || S.id === 'look' ? A1[wh][2] : A0[wh][2]]; if (S.id === 'end') P = [0, H0, 4.2];
  if (S.split) { if (side === (SPLIT[S.id].hall)) p[0] = 180 - p[0]; }                 // mirrored: the hallway half looks away from the door
  let o = aim({ pos: orb(P, p[0], p[1], p[2]), fov: p[3] }, P, p[4], p[5], (S.split ? 0.5 : 1) * 0.5625, S.split ? HALFS : c.mid ? 0.95 : HALF);
  if (S.id === 'end') { const g = M.easeIn(ramp(f, F(we(143)) + 1, THRU)), hp = [0, 1.4, 3.49]; o.pos = addv(o.pos.map((v, i) => lerp(v, [0, 1.4, 3.66][i], g)), [0, 0, 0]); o.look = o.look.map((v, i) => lerp(v, hp[i] - (i === 1 ? 0 : 0), M.smooth(g * 1.6))); o.fov = lerp(o.fov, 42, g); if (g > 0) { const d = o.pos[2] - 3.49; o.look = [o.look[0], o.look[1] - g * d * 0.16 * Math.tan(o.fov / 2 * RAD), o.look[2]]; } }
  o.roll = 1.5 * kick + ({ who: 2.5, both: 0, smell: -3, dont: 3, hands: -2 }[S.id] || 0) * k; o.flash = 0; o.look = addv(o.look, [0.012 * kick, 0.03 * kick, 0]);
  if (o.pos[1] < 0.2) o.pos[1] = 0.2; return o; };
export const holeAt = (f) => { const S = shotAt(f); if (CAM[S.id]?.fixed) return [HOLE[0], 1 - HOLE[1], HOLE[2] * (S.id === 'sees' ? 0.9 + 0.1 * M.back(ramp(f, S.a, S.a + 6)) : 1), 0.3];
  if (S.id === 'eye') { const k = M.smooth(ramp(f, S.a, S.a + 8)); return [0.5, 0.545, lerp(0.95, 0.46, k), 0.24]; }
  if (S.id === 'end' && f >= THRU) { const k = M.easeIn(ramp(f, THRU, TOTAL - 1)); return [0.5, lerp(0.585, 0.55, k), 0.2 * (1.75 / 0.2) ** k, 0.3 * (1 - k)]; } return null; };
export const dofAt = (f) => { const S = shotAt(f), C = camAt(f), P = facesAt(f)[[].concat(mainOf(f))[0]], sharp = holeAt(f) || S.split || !['who', 'steps', 'out', 'hands', 'black'].includes(S.id); return { focus: dist(C.pos, P), cinf: sharp ? 0 : 3, near: 0.2 }; };

// ---------- what the world does ----------
const buzzAt = (ff) => (((ff % 22) + 22) % 22 < 13 ? 1 : 0);
const ribbonP = (f, i0) => { const T0 = i0 === 24 ? [w(24), w(24) + 0.24, w(24) + 0.92, we(27)] : [w(126), w(127), w(128), we(130)], t = f / 30; return clamp((t - T0[0]) / (T0[1] - T0[0])) + clamp((t - T0[1]) / (T0[2] - T0[1] - 0.06)) + clamp((t - T0[2]) / (T0[3] - T0[2])); };
export const worldAt = (f) => { const S = shotAt(f), id = S.id, A = facesAt(f), ff = loopF(f), t = f / 30;
  const W = { ff, split: S.split, clock: 539, smoke: [], sparks: [], fire: 0, door: 0, jolt: kn(f), hallI: 2, hallZ: 5.6, flick: 1, lampC: S.light === 'fireH' ? '#ffe0a8' : '#dfe8ff', hud: null };
  // the pan: a thin wisp from the first frame, more of it later, then fire
  const wisp = (r, rate, o = {}) => W.smoke.push({ p: [0.86, 1.14, -2.98], t0: -400, rate, r, up: 0.75, side: 0.22, life: 1.7, dark: 1, ...o });
  const lvl = { hook: 1, flat: 1.15, twin: 1.2, pick: 1.3, line: 1.4, dont: 1.5, look: 0, eye: 2.4, stay: 2.6, both: 2.8, who: 3, smell: 3.4 }[id]; if (lvl) wisp(0.034 * lvl, 5 + 2 * lvl, lvl > 2 ? { up: 1.0, side: 0.5 } : {}); if (['ago', 'calls', 'wait', 'face', 'inside', 'end'].includes(id)) wisp(0.036, 6);
  if (id === 'behind') { W.fire = 0.55; W.clock = 540; } if (id === 'kitchen') { W.fire = 0.85 + 0.25 * kf(f, w(83), 8); W.fireUp = 0.35 * kf(f, w(84) - 0.05, 5) * (1 - kf(f, w(84) + 0.2, 8)); W.clock = 540; } if (id === 'opens') { W.fire = 1; W.door = 0.45 + 1.2 * M.back(ramp(f, S.a + 2, S.a + 9), 1.2); } if (id === 'runs') { W.fire = 1; W.door = 1.68 * (1 - M.easeIn(ramp(f, S.b - 7, S.b))); }
  if (id === 'opens') { for (const s of [-1, 1]) W.smoke.push({ p: [0.34 * s, 1.95, 3.5], t0: S.a - 12, rate: 12, r: 0.12, up: 0.5, side: 0.7, w: 0.5, dark: 1, fwd: 0.7, seed: s }); W.hallZ = 4.4; }
  if (id === 'runs') W.smoke.push({ p: [0, 1.5, A.out[2] - 0.5], t0: S.a - 20, rate: 16, r: 0.12, up: 0.6, side: 0.8, w: 0.7, dark: 1 });
  if (id === 'hall') { const d = f - F(w(93) + 0.1); W.flick = d < 0 ? 1 : d < 12 ? [0.1, 0.9, 0.2, 0.1, 1, 0.3][Math.floor(d / 2)] : 0.85; W.lampC = d < 0 ? '#ffe0a8' : '#dfe8ff'; W.hallZ = 6.5; }
  if (['sees', 'scream', 'knock2', 'cover', 'smoke2', 'out', 'grabs', 'line2', 'end', 'steps', 'inside', 'ago'].includes(id)) W.flick = Math.sin(f * 0.31) > 0.93 ? 0.45 : 0.9;
  if (id === 'sees') W.flick = f < F(w(41)) ? 0.35 : 1;
  // he smokes: hair and shoulders
  const O = A.out; if (O && id !== 'runs' && !(id === 'end' && f >= THRU)) { const n = ['cover', 'smoke2'].includes(id) ? 1.5 : 1; const back = ['steps', 'end'].includes(id) ? -0.12 : 0.12, sx = S.split || id === 'inside' ? 0.7 : 1; for (const [x, y, r, sd] of [[-0.2, 0.36, 0.04, 1], [0.17, 0.4, 0.046, 2], [-0.33, -0.2, 0.034, 3], [0.33, -0.22, 0.036, 4]]) W.smoke.push({ p: [O[0] + x * (id === 'inside' ? 0 : 1), O[1] + y, O[2] + back + (id === 'inside' ? x : 0)], t0: S.a - 60, rate: 5 * n * sx, r: r * n, up: 0.5, side: 0.16, dark: sd % 2, seed: sd * 5 }); }
  if (id === 'kitchen' || id === 'behind') W.smoke.push({ p: [A.me[0] - 0.9, 0.4, A.me[2] - 1.2], t0: S.a - 40, rate: 6, r: 0.12, up: 1.3, side: 0.5, life: 2, dark: 1 }, { p: [A.me[0] + 1.0, 0.3, A.me[2] - 1.0], t0: S.a - 40, rate: 6, r: 0.12, up: 1.4, side: 0.5, life: 2, dark: 1, seed: 4 });
  if (id === 'smell') { const k = kf(f, w(73), 20); W.smoke.push({ p: [A.me[0] - 0.62, A.me[1] - 0.3, A.me[2] + 0.12], t0: S.a - 10, rate: 7, r: 0.045 + 0.03 * k, up: 0.35, side: 0.26, bias: 0.1, life: 1.9, dark: 0 }, { p: [A.me[0] + 0.75, A.me[1] - 0.5, A.me[2] - 0.4], t0: S.a - 30, rate: 7, r: 0.07, up: 0.8, side: 0.4, bias: -0.3, life: 1.8, dark: 1 }); }
  if (id === 'who') W.smoke.push({ p: [A.me[0] + 0.7, A.me[1] - 0.3, A.me[2] - 0.8], t0: S.a - 30, rate: 5, r: 0.06, up: 0.6, side: 0.3, life: 1.8, dark: 1 });
  // knocks: stars around the door
  if (['knocks', 'run'].includes(id)) for (const kt of KNOCKS) { const d = f - F(kt); if (d >= 0 && d < 9) W.sparks.push({ p: [0.34 * (F(kt) % 2 ? 1 : -1), 1.75, 3.28], k: d / 9, n: 9, r: 0.42 }); }
  if (id === 'inside') W.cut = 1;
  // 2D layer
  const n = Math.floor(f / 2);
  if (id === 'dont') W.hud = (g, T) => { T.zband(g, 70, 1190, 940, 270); T.zribbon(g, 104, 1190, 872, 220, ribbonP(f, 24), 1, n, 1.3); };
  if (id === 'wait') { const p = ribbonP(f, 126); W.hud = (g, T) => { T.zband(g, 16, 1200, 494, 230); T.zband(g, 570, 1200, 494, 230); T.zribbon(g, 38, 1200, 450, 190, p, 0, n, 1); T.zribbon(g, 592, 1200, 450, 190, Math.max(0, p - 0.12), 1, n, 1); }; }
  if (id === 'both') { const k = M.back(ramp(f, S.a + 3, S.a + 11), 1.5), k2 = kf(f, w(67), 6), e = kn(f); W.hud = (g, T) => { const R = 178 * k * (1 + 0.05 * k2), x = 862, y = 960; if (R < 3) return; const c = (r, s, lw) => { g.beginPath(); g.arc(x, y, r, 0, 7); if (s) { g.strokeStyle = s; g.lineWidth = lw; g.stroke(); } }; c(R); g.fillStyle = '#2a2c58'; g.fill(); g.save(); c(R - 4); g.clip(); g.fillStyle = '#3e4a7c'; g.fillRect(x - 60, y - 200, 120, 400); g.translate(x, y + 24 + e * 8); g.scale(1.16 * k, 1.16 * k); g.translate(0, 542); T.zme(g, CHX.meS, { expr: 'angry', talk: Math.sin(f * 0.8) > 0 ? 0.9 : 0.3, soot: 1, stand: 0.5, L: { k: [120, 40], h: [92, -40 - 14 * e] }, R: { k: [120, 40], h: [92, -40 + 14 * e] } }); g.restore(); c(R, '#141012', 30); c(R, '#f0b83a', 18); }; }
  return W; };

// ---------- actors ----------
const SC = 1.15, FH = H0;
const card = (T_, key, opts, a) => ({ opts, ch: key, key: key + JSON.stringify(opts), draw: (p) => { const g = p.g; g.save(); g.translate(300, 975); g.scale(SC, SC); T_.zme(g, CHX[key], opts); g.restore(); }, ...a });
const place = (C, face, roll = 0) => { const yaw = Math.atan2(C.pos[0] - face[0], C.pos[2] - face[2]), r = [Math.cos(yaw), 0, -Math.sin(yaw)], sx = -FH * Math.sin(roll), cy = FH * Math.cos(roll); return { face, x: face[0] - r[0] * sx, y: face[1] - cy, z: face[2] - r[2] * sx, yawAbs: yaw, roll, s: 1 }; };
const say = (f, i0, i1) => { const t = f / 30; for (let i = i0; i <= i1; i++) if (t >= w(i) - 0.03 && t < we(i)) return Math.floor((t - w(i)) * 11) % 2 ? 0.3 : 0.9; return 0; };
// arms
const HOLD2 = [{ k: [100, 150], h: [14, 188], front: 1 }, { k: [100, 160], h: [46, 188], front: 1 }];   // both hands around the phone, screen to us
const SIDE = { k: [120, 120], h: [166, 74] };              // phone up beside the face
const FIST = (e, up = 1) => ({ k: [128, 56], h: [lerp(110, 100, e), lerp(40, -44 * up, 0.5 + 0.5 * e)] });
const LOWP = { k: [94, 112], h: [96, 176] };               // phone low in his hand (the clue)
export const actorsAt = (f, T_, sd = 0) => { const S = shotAt(f), id = S.id, C = camAt(f, sd), A = facesAt(f), L = lightFor(S, f, sd), out = [], ff = loopF(f), n2 = Math.floor(f / 2), t = f / 30, u = clamp((f - S.a) / (S.b - S.a)), hd = (t0, n = 7) => q(M.smooth(ramp(f, F(t0), F(t0) + n)), 1), sq = (t0, a = 0.05) => { const e = f - F(t0); return e >= 0 && e < 6 ? q(a * (1 - e / 6) * (e % 2 ? -1 : 1), 3) : 0; };
  const put = (who, key, o, e = {}) => { const face = A[who]; if (!face) return; const I = idle(ff, 3), op = { ...o, blink: o.blink ?? blinkAt(f, who === 'me' ? 5 : 8), headTilt: q(I.headTilt * 0.5 + (o.headTilt || 0), 1) }; if (key === 'meS') { op.soot = op.soot ?? 1; op.stand = op.stand ?? 0.35; op.fseed = Math.floor(f / 3) % 20; } out.push(card(T_, key, op, { who, ...place(C, face, e.roll || 0), tint: e.tint || L.tint, tintMix: e.mix ?? 0.25, ground: 0, ...e })); };
  const me = (o, e) => put('me', 'me', o, e), so = (o, e) => put('out', 'meS', o, e);
  const bz = buzzAt(ff), nn = Math.floor(ff / 2) + 400, ring = { m: 'ring', c: '8:59', n: nn, buzz: bz, r: q(-0.05 + (bz ? 0.07 * Math.sin(ff * 2.6) : 0), 2), s: 0.98 };
  const hookPose = (x = {}) => me({ expr: 'shock', L: HOLD2[0], R: HOLD2[1], propR: 'phoneF', ph: ring, look: 0, up: q(-0.9 + 0.9 * Math.max(0, Math.sin(ff * 0.11)) ** 6, 1), blink: 0, stand: q(0.25 + 0.2 * bz * Math.sin(ff * 2.1), 1), fseed: nn % 20, ...x });
  const bang = (o) => { const e = kn(f), s = KNOCKS.filter((x) => F(x) <= f).length % 2; so({ expr: 'angry', L: FIST(s ? Math.abs(e) : 0), R: FIST(s ? 0 : Math.abs(e)), propR: 'phoneB', ph: { m: 'live', c: '8:59', n: 3, s: 0.62, r: 0.12 }, stand: 0.6, blink: 0, squash: q(0.03 * e, 2), ...o }); };
  const smokeMan = () => so({ expr: 'nervous', L: 'hang', R: LOWP, propR: 'phoneD', ph: { m: 'live', c: '8:59', n: 3, s: 0.78, r: 0.14 }, stand: 0.6, up: 0, blink: u > 0.5 && u < 0.6 ? 1 : 0, headTilt: 3 });
  switch (id) {
    case 'hook': hookPose({ expr: f < F(w(3)) ? 'shock' : 'nervous' }); break;
    case 'flat': hookPose({ expr: 'nervous' }); break;
    case 'twin': { const z = f >= F(w(10)) - 3; me({ expr: z ? 'shock' : 'think', L: z ? 'cheeks' : 'hang', R: SIDE, propR: 'phoneB', ph: { ...ring, buzz: 0, s: 1.02, r: 0.06 }, look: z ? 0 : 1.4, blink: z ? 0 : undefined, headTilt: z ? 0 : 5, squash: sq(w(10)) }); break; }
    case 'pick': { const z = f >= F(w(15)) - 2, k = hd(w(12), 6); me({ expr: z ? 'shock' : 'oops', L: z ? 'cheeks' : 'hang', R: k < 0.5 ? { k: [110, 120], h: [100, 60] } : 'ear', propR: k < 0.5 ? 'phoneB' : 'phoneE', ph: { m: 'live', c: '8:59', n: n2 % 12, s: 0.8, r: 0.1 }, look: z ? 0 : 1, blink: z ? 0 : undefined, headTilt: z ? 0 : 5, squash: sq(w(16)) }); break; }
    case 'line': { const z = f >= F(w(22)) - 2; me({ expr: z ? 'shock' : 'oops', L: HOLD2[0], R: HOLD2[1], propR: 'phoneF', ph: { m: 'bad', c: '8:59', n: n2 % 30, s: 0.98, r: q(-0.04 + (z ? 0.05 * Math.sin(f * 1.7) : 0), 2), k: z ? 1 : 0 }, up: -0.7, look: 0, headTilt: q(z ? 6 * Math.sin(f * 0.25) : -4, 0) }); break; }
    case 'dont': { const z = f >= F(w(25)) - 2; me({ expr: z ? 'nervous' : f > F(w(24)) + 7 ? 'oops' : 'think', L: z ? 'cheeks' : 'chin', R: 'ear', propR: 'phoneE', look: z ? -1.5 : 0.8, blink: z ? 0 : undefined, headTilt: z ? -4 : 7, squash: sq(w(25), 0.03) }); break; }
    case 'then': me({ expr: u > 0.5 ? 'nervous' : 'oops', L: 'hang', R: { k: [104, 130], h: [84, 104] }, propR: 'phoneB', ph: { m: 'wave', c: '8:59', n: n2 % 20, s: 0.7, r: 0.1 }, look: q(u > 0.5 ? -1.3 : 0.8, 1), blink: u > 0.3 && u < 0.38 ? 1 : 0, headTilt: -3 }); break;
    case 'knocks': me({ expr: 'shock', L: 'up', R: { k: [132, 0], h: [140, -90] }, propR: 'phoneD', ph: { m: 'wave', c: '8:59', n: 4, s: 0.6, r: 0.3 }, stand: 1, fseed: n2 % 20, blink: 0, squash: q(0.05 * kn(f), 2), look: q(u > 0.4 ? -1.2 : 0, 1) }); break;
    case 'look': me({ back: 1, expr: 'neutral', L: { k: [112, 40], h: [96, -20] }, R: { k: [104, 130], h: [98, 150] }, propR: 'phoneD', ph: { m: 'wave', c: '8:59', n: 4, s: 0.55, r: 0.2 }, walk: u < 0.55 ? q((f * 0.05) % 1, 1) : undefined }, { roll: 0.03 * Math.sin(f * 0.3) }); break;
    case 'eye': me({ expr: u > 0.6 ? 'shock' : 'nervous', L: 'hang', R: 'hang', look: q(0.7 * Math.sin(f * 0.35), 1), blink: 0, headTilt: 4 }); break;
    case 'sees': { const z = f >= F(w(41)) - 1; if (!z) so({ expr: 'neutral', L: 'hang', R: LOWP, propR: 'phoneD', ph: { m: 'live', c: '8:59', n: 3, s: 0.78, r: 0.14 }, up: -0.8, headTilt: 9, blink: 0 }); else so({ expr: 'shock', L: 'wall', R: { k: [120, 60], h: [104, 10] }, propR: 'phoneB', ph: { m: 'live', c: '8:59', n: 3, s: 0.62, r: 0.12 }, blink: 0, stand: 0.9, squash: sq(w(41) + 0.1) }); break; }
    case 'face': { const z = f >= F(w(44)) - 2, pp = z ? q(M.back(ramp(f, F(w(45)) - 2, F(w(45)) + 5), 2) * (1 - 0.6 * kf(f, w(45) + 0.3, 6)), 1) : 0, o = { expr: 'shock', L: 'hang', R: 'hang', blink: 0, patch: pp, look: 0, headTilt: 0 }; me({ ...o, headTilt: 4 }); so({ ...o, headTilt: -4 }); break; }
    case 'cover': case 'smoke2': smokeMan(); break;
    case 'scream': bang({ talk: q(0.3 + 0.6 * Math.abs(Math.sin(f * 0.5)), 1) }); break;
    case 'out': { const k = say(f, 53, 55), z = f >= F(w(55)) - 2; so({ expr: 'angry', talk: k || (f < F(we(55)) ? 0.3 : 0), L: z ? 'up' : 'cheeks', R: z ? { k: [128, 20], h: [132, -80] } : { k: [120, 60], h: [130, 0] }, propR: 'phoneD', ph: { m: 'live', c: '8:59', n: 3, s: 0.55, r: 0.2 }, blink: 0, stand: 0.8, squash: sq(w(55), 0.06) }); break; }
    case 'stay': { const z = f >= F(w(59)) - 2; me({ expr: z ? 'nervous' : 'think', L: z ? { a: 'chin', b: 'chin', t: 0 } : 'hang', R: SIDE, propR: 'phoneB', ph: { m: 'ring', c: '8:59', n: 2, s: 1.02, r: q(0.06 + (z ? 0.03 * Math.sin(f * 1.4) : 0), 2) }, look: 1.5, blink: z ? 0 : undefined, headTilt: 6 }); break; }
    case 'run': { const z = f >= F(w(62)) - 2; me({ expr: 'shock', L: z ? 'cheeks' : 'wall', R: { k: [110, 120], h: [100, 70] }, propR: 'phoneB', ph: { m: 'wave', c: '8:59', n: 5, s: 0.7, r: 0.1 }, look: -1.4, blink: 0, headTilt: -6, stand: 0.7, fseed: n2 % 20, squash: q(0.04 * kn(f), 2) }); break; }
    case 'both': { const z = f >= F(w(67)) - 2; me({ expr: z ? 'shock' : 'nervous', L: { k: [122, 124], h: [168, 172] }, propL: 'phoneB', ph: { m: 'ring', c: '8:59', n: 2, s: 1.12, r: -0.06 }, R: { k: [90, 120], h: [80, 190] }, look: q(z ? 0 : f < F(w(65)) ? -1.5 : 1.5, 1), blink: 0, headTilt: z ? 0 : f < F(w(65)) ? -5 : 5, stand: 0.4, squash: sq(w(68)) }); break; }
    case 'who': { const a = f < F(w(70)) ? -1.5 : f < F(w(71)) + 2 ? 1.5 : 0; me({ expr: a ? 'nervous' : 'gulp', L: 'hang', R: 'hang', look: a, blink: !a && f > F(w(72)) + 14 && f < F(w(72)) + 18 ? 1 : 0, headTilt: a * 3, squash: a ? 0 : sq(w(72), 0.02) }); break; }
    case 'smell': { const z = f >= F(w(77)) - 2; me({ expr: z ? 'shock' : 'think', up: z ? 0 : 0.7, L: z ? 'cheeks' : 'hang', R: z ? 'cheeks' : 'hang', look: z ? 0 : q(1.2 * Math.sin((f - S.a) * 0.3), 1), blink: z ? 0 : u < 0.3 ? 1 : 0, headTilt: z ? 0 : q(6 * Math.sin((f - S.a) * 0.3), 0), squash: z ? sq(w(77)) : q(0.02 * Math.sin((f - S.a) * 0.8), 2) }); break; }
    case 'behind': { const z = f >= F(w(79)); me({ expr: z ? 'shock' : 'nervous', L: 'cheeks', R: 'cheeks', look: z ? 1.6 : 0.8, blink: 0, stand: 0.8, fseed: n2 % 20, soot: 0.2, headTilt: z ? 6 : 0 }, { mix: 0.05 }); break; }
    case 'kitchen': { const z = f >= F(w(82)); me({ expr: z ? 'shock' : 'nervous', talk: z ? 0.9 : 0, L: 'up', R: 'up', blink: 0, stand: 1, fseed: n2 % 20, soot: 0.4, look: q(1.2 * Math.sin(f * 0.4), 1), headTilt: q(5 * Math.sin(f * 0.5), 0) }, { mix: 0.05 }); break; }
    case 'opens': me({ expr: u > 0.45 ? 'shock' : 'nervous', L: u < 0.4 ? { k: [104, 90], h: [70, 60] } : 'wall', R: 'wall', soot: 0.7, blink: 0, stand: 0.8, fseed: n2 % 20, walk: u > 0.35 ? q((f * 0.07) % 1, 1) : undefined }, { mix: 0.05 }); break;
    case 'runs': { const k = Math.sin((f - S.a) * 0.55); so({ expr: 'angry', talk: 0.9, walk: q((f * 0.09) % 1, 1), L: { a: 'holdUp', b: 'hip', t: q(0.5 + 0.5 * k, 1) }, R: { a: 'holdUp', b: 'hip', t: q(0.5 - 0.5 * k, 1) }, blink: 0, stand: 1 }, { roll: 0.05 * k, mix: 0.05 }); break; }
    case 'hall': { const a = f < F(w(93)) ? 0 : f < F(w(93)) + 13 ? -1.5 : f < F(w(95)) - 3 ? 1.5 : 0; so({ expr: a === 0 && f > F(w(94)) ? 'gulp' : 'nervous', L: 'shrug', R: 'shrug', look: a, headTilt: a * 5, blink: 0, stand: 0.6 }); break; }
    case 'hands': { const k = hd(w(97) - 0.05, 9); so({ expr: k > 0.6 ? 'shock' : 'nervous', L: { k: [100, lerp(130, 120, k)], h: [q(lerp(94, 78, k), 0), q(lerp(188, 124, k), 0)] }, R: { k: [100, lerp(130, 120, k)], h: [q(lerp(94, 78, k), 0), q(lerp(188, 124, k), 0)] }, palms: k > 0.3 ? 1 : 0, up: -0.9, look: q(0.8 * Math.sin((f - S.a) * 0.22), 1), blink: 0 }); break; }
    case 'black': { const z = f >= F(w(102)) - 1, pp = z ? q(M.back(ramp(f, F(w(103)) - 3, F(w(103)) + 4), 2) * (1 - 0.6 * kf(f, w(103) + 0.25, 6)), 1) : 0; so({ expr: z ? 'nervous' : 'shock', L: { k: [z ? 120 : 104, 118], h: [z ? 128 : 84, z ? 96 : 112] }, R: { k: [z ? 120 : 104, 118], h: [z ? 128 : 84, z ? 96 : 112] }, palms: 1, up: -0.8, look: z ? -0.4 : 0, blink: 0, patch: pp }); break; }
    case 'steps': { const z = f >= F(w(110)) - 2; so({ expr: z ? 'shock' : 'nervous', L: 'ear', R: 'wall', look: z ? 0 : -1.5, headTilt: z ? -7 : -9, blink: 0 }); break; }
    case 'inside': { const z = f >= F(w(113)) - 2; so({ expr: z ? 'shock' : 'nervous', L: 'wall', R: { k: [96, 60], h: [60, 10] }, look: 1.6, blink: 0, headTilt: 5 }); me({ expr: 'think', look: -1, L: 'hang', R: { k: [104, 130], h: [70, 120] }, propR: 'phoneB', ph: { m: 'idle', c: '8:59', n: 0, s: 0.66, r: 0.06 }, walk: u < 0.62 ? q((f * 0.045) % 1, 1) : undefined }, { tint: '#fff4e4' }); break; }
    case 'ago': so({ expr: 'shock', L: 'cheeks', R: 'cheeks', blink: 0, stand: 0.8 }); me({ expr: 'smile', L: HOLD2[0], R: HOLD2[1], propR: 'phoneF', ph: { m: 'idle', c: '8:59', n: 0, s: 0.98, r: -0.04 }, up: -0.7, look: 0 }); break;
    case 'grabs': { const k = hd(w(119), 8), z = f >= F(w(121)); so({ expr: z ? 'shock' : 'nervous', L: k > 0.6 ? HOLD2[0] : 'hang', R: { k: [100, 150], h: [q(lerp(100, 46, k), 0), q(lerp(194, 188, k), 0)], front: 1 }, propR: k > 0.2 ? 'phoneF' : null, ph: { m: 'idle', c: '8:59', n: 0, s: q(lerp(0.7, 0.98, k), 2), r: q(0.4 * (1 - k) - 0.04, 2) }, up: -0.8, look: 0, blink: 0, squash: z ? sq(w(121), 0.03) : 0 }); break; }
    case 'calls': so({ expr: 'nervous', L: HOLD2[0], R: HOLD2[1], propR: 'phoneF', ph: { m: 'dial', c: '8:59', n: n2 % 40, s: 0.98, r: 0.04 }, up: -0.6, look: 0, blink: 0 }); hookPose({}); break;
    case 'wait': { const k = say(f, 126, 130); so({ expr: 'angry', talk: k || (f < F(we(130)) ? 0.3 : 0), L: 'ear', propL: 'phoneE', R: f >= F(w(128)) ? { k: [120, 40], h: [112, -30] } : 'wall', blink: 0, stand: 0.6, headTilt: -5, squash: sq(w(128), 0.03) }); me({ expr: f >= F(w(128)) ? 'nervous' : 'oops', L: f >= F(w(128)) ? 'cheeks' : 'chin', R: 'ear', propR: 'phoneE', look: 0.6, blink: 0, headTilt: 6 }); break; }
    case 'line2': { const z = f >= F(w(135)) - 2; so({ expr: z ? 'shock' : 'nervous', L: HOLD2[0], R: HOLD2[1], propR: 'phoneF', ph: { m: 'bad', c: '8:59', n: n2 % 30, s: 0.98, r: -0.04, k: z ? 1 : 0 }, up: z && f > F(we(136)) - 4 ? 0 : -0.8, look: 0, blink: 0, stand: z ? 0.9 : 0.35 }); break; }
    case 'knock2': bang({ talk: q(0.3 + 0.6 * Math.abs(Math.sin(f * 0.5)), 1) }); break;
    case 'end': if (f < THRU) { const e = Math.abs(kn(f)), s = KNOCKS.filter((x) => F(x) <= f).length % 2; so({ back: 1, L: FIST(s ? e : 0), R: FIST(s ? 0 : e), propR: 'phoneB', ph: { m: 'live', c: '8:59', n: 3, s: 0.55, r: 0.12 }, stand: 0.6 }); } else hookPose({}); break;
  }
  return S.split ? out.filter((a) => a.who === mainOf(f)[sd]) : out; };
export { WHO };
