// Day 4 - "The elevator": an invented short mystery, 48 s, that loops. Every shot keys on a word number of the voice (times.js: WD).
// The hero is the ghost. Clues, never pointed at: no reflection, no shadow, no rider looks at him, his button stays dark, the screen never counts him.
import { M, idle, blinkAt, q, clamp, lerp, ramp } from './motion.js';
import { WD, WHO, VDUR } from './times.js';
import { CHX, SIZE } from './chx.js';
import { DU, dims } from './rig.js';
export const FPS = 30, TOTAL = Math.round(VDUR * 30);
const RAD = Math.PI / 180, w = (i) => WD[i][0], we = (i) => WD[i][1], F = (t) => Math.round(t * 30), MZ = -2.3;
// id, start (s), mode (where the camera stands: hall = in front of the car, in = in the doorway looking at the mirror wall, back = at the mirror looking at the door, side = through the right wall), size, what we see
const PLAN = [
  ['hook', 0, 'hall', 'WS', 'all five in the car, the big 4 above them; push-in'],
  ['scr4', w(7) - 0.06, 'hall', 'CU', 'the number 4, the hero right under it; the doors start to close'],
  ['oneof', w(12) - 0.08, 'in', 'MCU', 'the hero looks from one to the other; orbit'],
  ['stand', w(19) - 0.08, 'in', 'MS', 'he is in the middle of them; pull-back'],
  ['boy', w(27) - 0.05, 'in', 'CU', 'suspect 1'],
  ['lady', w(29) - 0.05, 'in', 'CU', 'suspect 2'],
  ['old', w(34) - 0.05, 'in', 'CU', 'suspect 3'],
  ['red', w(37) - 0.05, 'in', 'CU', 'suspect 4, only her back'],
  ['pick', w(42) - 0.05, 'in', 'GRID', 'four pictures, 1 2 3 4; one tick on each'],
  ['ding1', w(45) - 0.12, 'hall', 'WS', 'doors open, the boy walks out'],
  ['scr3', w(50) - 0.05, 'hall', 'CU', '4 rolls to 3 above the hero'],
  ['real1', w(54) - 0.05, 'hall', 'MCU', 'the boy in the hallway'],
  ['press', w(58) - 0.06, 'side', 'MCU', 'he presses his button; two others are lit'],
  ['dark', w(62) - 0.05, 'side', 'CU', 'he presses again and again: it stays dark'],
  ['weird', w(67) - 0.05, 'in', 'CU', 'he shrugs'],
  ['ding2', w(68) - 0.12, 'hall', 'WS', 'doors open, the lady walks out'],
  ['scr2', w(76) - 0.1, 'hall', 'CU', '3 rolls to 2'],
  ['real2', w(77) - 0.05, 'hall', 'MCU', 'the lady in the hallway'],
  ['hi', w(81) - 0.06, 'in', 'MS', 'he waves at the old man'],
  ['nolook', w(88) - 0.05, 'in', 'CU', 'the old man looks straight past him'],
  ['ding3', w(94) - 0.12, 'hall', 'WS', 'doors open, the old man walks out'],
  ['scr1', w(98) - 0.05, 'hall', 'CU', '2 ... rolls to 1'],
  ['two', w(103) - 0.05, 'in', 'MS', 'only he and the woman in red are left; pull-back'],
  ['her', w(110) - 0.05, 'in', 'CU', 'it has to be her: push past him to her back'],
  ['turn', w(116) - 0.05, 'in', 'MCU', 'she turns around'],
  ['at', w(119) - 0.05, 'in', 'CU', 'she walks at us'],
  ['then', w(124) - 0.05, 'back', 'CU', 'his face; freeze'],
  ['thru', w(126) - 0.05, 'side', 'MS', 'from the side: she walks right through him, he ripples and turns see-through'],
  ['close', w(131) - 0.06, 'hall', 'WS', 'she is gone, the doors close on him'],
  ['zero', w(134) - 0.05, 'back', 'MS', 'from behind: he looks up at the number, it rolls to 0'],
  ['mirror', w(139) - 0.05, 'in', 'MS', 'he stands in front of the mirror: an empty car'],
  ['nobody', w(144) - 0.05, 'in', 'MCU', 'he waves into it: nobody waves back'],
  ['never', w(149) - 0.05, 'hall', 'MCU', 'the woman in red, just somebody going home'],
  ['you', w(153) - 0.05, 'in', 'CU', 'his face, see-through; push-in'],
  ['again', w(156) - 0.08, 'hall', 'WS', 'doors open, four people step in around him, the number runs to 4 = first picture'],
];
export const SHOTS = PLAN.map(([id, t, mode, size, move], i, A) => ({ id, mode, size, move, a: F(t), b: i + 1 < A.length ? F(A[i + 1][1]) - 1 : TOTAL - 1 }));
export const shotAt = (f) => SHOTS.find((S) => f >= S.a && f <= S.b) || SHOTS[SHOTS.length - 1];
const SA = Object.fromEntries(SHOTS.map((S) => [S.id, S]));
export const CUTS = SHOTS.map((S) => ({ id: S.id, a: S.a, b: S.b, size: S.size, cell: S.move }));
const loopF = (f) => (f >= SA.again.a ? f - TOTAL : f);
const kf = (f, t, n) => M.smooth(ramp(f, F(t), F(t) + n));
const HIT = SA.thru.a / 30 + 1.0;                          // the moment she is inside him
export const EV = { hit: HIT, beats: [0, 1, 2, 3].map((i) => w(44) + 0.02 + i * 0.33), nums: [w(53), w(76) + 0.04, w(102), w(138)], ins: [0, 1, 2, 3].map((i) => w(160) + 0.12 + 0.17 * i) };

// ---------- light ----------
const LIGHT = { az: 58, el: 62, sky: '#f4fbff', ground: '#c8a890', hemi: 1.72, sun: '#fff0d0', sunI: 1.0, fog: '#e8d8c8', fogNear: 14, fogFar: 60, skyTop: '#1c2038', skyHor: '#1c2038', sat: 1.12, vig: 0.24, shadowExt: 4, tint: '#ffffff', waterDeep: '#000000', waterShal: '#000000', glint: '#000000' };
const MOOD = { pale: { sky: '#dcecff', ground: '#8a90b8', hemi: 1.55, sun: '#dce8ff', sunI: 0.8, vig: 0.34, tint: '#e2ecff' } };
export const lightFor = (S) => ({ ...LIGHT, ...(['close', 'zero', 'mirror', 'nobody', 'you'].includes(S.id) ? MOOD.pale : {}), ...(S.mode === 'back' ? { az: -50 } : {}) });

// ---------- who stands where ----------
export const HEAD_TOP = 172 * DU, CHIN = 70 * DU;
const FHU = Object.fromEntries(Object.keys(CHX).map((k) => [k, -(dims(CHX[k], 'stand').hcy + 30) * DU]));
const HOME = { hero: [0, -0.9], boy: [-0.72, -0.4], lady: [0.79, -0.5], old: [-0.6, -1.62], red: [0.5, -1.8] };
const steps = (f, k = 0.42, a = 0.03) => a * Math.abs(Math.sin(f * k)), ph = (f, k = 0.042) => q((f * k) % 1, 1);
const path = (P, u) => { const n = P.length - 1, x = clamp(u) * n, i = Math.min(n - 1, Math.floor(x)); return [0, 1].map((k) => lerp(P[i][k], P[i + 1][k], x - i)); };
const smo = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
// people(f): who is there now -> { x, z, y, back, sx, walk }
const people = (f) => { const S = shotAt(f), id = S.id, u = (f - S.a) / Math.max(1, S.b - S.a), n = SHOTS.indexOf(S), after = (x) => S.a > SA[x].a, R = {}, put = (k, p, o = {}) => (R[k] = { x: p[0], z: p[1], y: 0, sx: 1, ...o });
  if (id === 'pick') return R; const again = id === 'again';
  put('hero', HOME.hero); if (!after('ding1')) put('boy', HOME.boy); if (!after('ding2')) put('lady', HOME.lady); if (!after('ding3')) put('old', HOME.old); if (!after('thru')) put('red', HOME.red, { back: 1 });
  if (id === 'scr3') delete R.boy; if (id === 'real1') { for (const k of ['lady', 'old', 'red']) if (R[k]) R[k].hid = 0; const g = smo(u); put('boy', [lerp(-0.12, 0.1, g), lerp(1.9, 2.5, u)], { y: steps(f), walk: ph(f) }); }
  if (id === 'ding1') { const g = clamp((u - 0.22) / 0.7); put('boy', path([HOME.boy, [-0.66, 0.35], [-0.72, 0.95], [-1.7, 1.25]], g), { y: g > 0 && g < 1 ? steps(f) : 0, walk: g > 0 ? ph(f) : undefined }); }
  if (id === 'ding2') { const g = clamp((u - 0.2) / 0.74); put('lady', path([HOME.lady, [0.68, 0.35], [0.74, 0.9], [1.9, 1.2]], g), { y: g > 0 ? steps(f) : 0, walk: g > 0 ? ph(f) : undefined }); }
  if (id === 'real2') put('lady', [lerp(0.12, -0.06, u), lerp(1.9, 2.4, u)], { y: steps(f), walk: ph(f) });
  if (id === 'ding3') { const g = clamp((u - 0.12) / 0.86); put('old', path([HOME.old, [-0.62, -0.6], [-0.64, 0.5], [-0.95, 1.0], [-1.6, 1.15]], g), { y: g > 0 ? steps(f, 0.34, 0.02) : 0, walk: ph(f, 0.036) }); }
  if (['press', 'dark'].includes(id)) { put('hero', [-0.5, -1.08]); }
  if (id === 'hi' || id === 'nolook') { const k = id === 'nolook' ? 1 : smo(u * 2.2); put('hero', [id === 'nolook' ? 0.17 : lerp(0, 0.02, k), lerp(-0.9, -1.3, k)]); }
  if (id === 'turn') { const k = M.smooth(ramp(f, F(w(117)) - 2, F(w(117)) + 10)), c = Math.cos(Math.PI * k); put('red', HOME.red, { back: c > 0 ? 1 : 0, sx: Math.max(0.06, Math.abs(c)) }); }
  if (id === 'red' || id === 'old') delete R.hero;   // the camera stands where he stands
  if (id === 'at') { delete R.hero; put('red', [lerp(0.5, 0.2, u), lerp(-1.8, -1.05, u)], { y: steps(f, 0.36), walk: ph(f, 0.04) }); }   // seen with his eyes
  if (id === 'then') { put('hero', [0, -0.75]); delete R.red; }
  if (id === 'thru') { put('hero', [0, -0.9]); const t = f / 30, x = t < HIT - 0.3 ? lerp(-1.95, -1.12, (t - S.a / 30) / (HIT - 0.3 - S.a / 30)) : t < HIT + 0.35 ? lerp(-1.12, -0.58, (t - HIT + 0.3) / 0.65) : lerp(-0.58, 0.3, (t - HIT - 0.35) / ((S.b + 1) / 30 - HIT - 0.35)); put('red', [-0.04, x], { y: steps(f, 0.36), walk: ph(f, 0.04) }); }
  if (id === 'close') put('red', path([[0.45, 0.45], [0.8, 0.9], [1.9, 1.2]], u * 1.4), { y: steps(f), walk: ph(f) });
  if (id === 'never') put('red', [0, lerp(0.8, 1.3, u)], { y: steps(f, 0.36), walk: ph(f, 0.04) });
  if (id === 'zero') { const k = M.smooth(ramp(f, F(w(138) + 0.42), F(w(138) + 0.42) + 8)), c = Math.cos(Math.PI * k); put('hero', [0, -0.42], { back: c > 0 ? 1 : 0, sx: Math.max(0.06, Math.abs(c)) }); }
  if (id === 'mirror' || id === 'nobody') put('hero', [0, id === 'mirror' ? lerp(-1.0, -1.35, smo(u * 1.4)) : -1.35], { back: 1, y: id === 'mirror' && u < 0.7 ? steps(f, 0.36, 0.02) : 0, walk: id === 'mirror' && u < 0.7 ? ph(f) : undefined });
  if (again) { const t = f / 30, T1 = w(161) + 0.1, go = (k, P, t0, t1) => { const g = clamp((t - t0) / (t1 - t0)), tk = k === 'red' ? 0 : M.smooth(ramp(f, F(t1) - 1, F(t1) + 7)), c = Math.cos(Math.PI * tk); put(k, path([...P, HOME[k]], g), { back: k === 'red' || c > 0 ? 1 : 0, sx: k === 'red' ? 1 : Math.max(0.06, Math.abs(c)), y: g < 1 ? steps(f) : 0, walk: g < 1 ? ph(f) : undefined }); };
    go('old', [[-1.15, 2.9], [-0.66, 1.2], [-0.62, 0]], S.a / 30, T1 - 0.12); go('red', [[1.1, 3.0], [0.62, 1.3], [0.55, 0]], S.a / 30 + 0.05, T1 - 0.05); go('boy', [[-1.3, 3.4], [-0.75, 1.6]], S.a / 30 + 0.3, T1); go('lady', [[1.4, 3.4], [0.8, 1.6]], S.a / 30 + 0.35, T1 + 0.05); }
  // everyone breathes a little
  const ff = loopF(f); Object.keys(R).forEach((k, i) => { R[k].y += 0.006 * Math.sin(2 * Math.PI * (ff / 78 + { hero: 0, boy: 0.3, lady: 0.55, old: 0.8, red: 0.15 }[k])); }); void n; return R; };
export const faceOf = (a) => a.face;
const facesAt = (f) => { const R = people(f), o = {}; for (const k in R) o[k] = [R[k].x, FHU[k] * SIZE[k] + R[k].y, R[k].z]; return o; };
export const MAIN = { boy: 'boy', lady: 'lady', old: 'old', red: 'red', real1: 'boy', real2: 'lady', hi: ['old', 'hero'], nolook: 'old', two: ['hero', 'red'], turn: 'red', at: 'red', never: 'red', pick: null };
export const mainOf = (f) => { const S = shotAt(f); return S.id in MAIN ? MAIN[S.id] : 'hero'; };

// ---------- cameras ----------
const orb = (P, az, el, d) => [P[0] + d * Math.cos(el * RAD) * Math.sin(az * RAD), P[1] + d * Math.sin(el * RAD), P[2] + d * Math.cos(el * RAD) * Math.cos(az * RAD)];
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const burst = (f, t0, df, tEnd, cr = 0.2) => { const x = f / 30 - t0; if (x <= 0) return 0; if (x < df) return (1 - cr) * M.smooth(x / df); return 1 - cr + cr * clamp((x - df) / Math.max(0.1, tEnd - t0 - df)); };
// around a face: A/B = [az, el, d, fov, fx, face y]; fixed: a/b = [pos, look, fov]. t = when the fast part starts, df = how long, dr = share of the slow drift
const W0 = [[0.3, 2.2, 4.62], [0.05, 1.5, 0], 47], NUM = [[0.0, 2.3, 3.2], [0, 1.72, 0.1], 47];
const CAM = {
  hook: { a: W0, b: [[-0.12, 2.2, 3.95], [0, 1.6, 0], 47], t: w(3) - 0.1, df: 0.5, dr: 0.35 },
  scr4: { a: [[0.35, 2.25, 3.7], [0, 1.68, 0.1], 47], b: NUM, t: w(9) - 0.1, df: 0.5, dr: 0.2 },
  oneof: { A: [22, 4, 1.7, 50, 0, 0.42], B: [-20, 2, 1.45, 50, 0, 0.42], t: w(16) - 0.15, df: 0.6, dr: 0.45 },
  stand: { A: [-10, 2, 1.5, 52, 0, 0.42], B: [6, 7, 2.75, 52, 0, 0.42], t: w(23) - 0.15, df: 0.5, dr: 0.2 },
  boy: { A: [16, 6, 1.55, 48, 0, 0.42], B: [7, 4, 1.3, 48, 0, 0.42], t: w(28), df: 0.3, dr: 0.4 },
  lady: { A: [-22, 2, 1.9, 48, 0, 0.36], B: [-10, 1, 1.6, 48, 0, 0.36], t: w(31), df: 0.4, dr: 0.5 },
  old: { A: [24, 3, 1.75, 48, 0, 0.42], B: [12, 1, 1.45, 48, 0, 0.42], t: w(35), df: 0.4, dr: 0.4 },
  red: { A: [-12, 6, 1.6, 66, 0, 0.38], B: [-3, 2, 1.42, 58, 0, 0.38], t: w(41) - 0.1, df: 0.4, dr: 0.4 },
  pick: { A: [0, 0, 2, 50, 0, 0.42], B: [0, 0, 2, 50, 0, 0.42], t: 0, df: 1 },
  ding1: { a: [[0.3, 2.15, 4.3], [0, 1.55, 0], 47], b: [[-0.1, 2.15, 3.9], [0, 1.55, 0], 47], t: w(47), df: 0.5, dr: 0.6 },
  scr3: { a: [[-0.4, 2.3, 3.7], [0, 1.68, 0.1], 47], b: NUM, t: w(53) - 0.35, df: 0.4, dr: 0.25 },
  real1: { A: [14, 8, 2.1, 50, 0, 0.42], B: [-6, 5, 1.75, 50, 0, 0.42], t: w(56), df: 0.4, dr: 0.5, track: 1 },
  press: { A: [84, 3, 1.75, 52, 0.09, 0.42], B: [96, 2, 1.5, 52, 0.1, 0.42], t: w(61) - 0.1, df: 0.35, dr: 0.4 },
  dark: { A: [100, 2, 1.45, 54, 0.1, 0.4], B: [88, 0, 1.32, 56, 0.11, 0.4], t: w(65) - 0.1, df: 0.35, dr: 0.4 },
  weird: { A: [-10, 0, 1.5, 48, 0, 0.42], B: [4, 0, 1.2, 48, 0, 0.43], t: w(67), df: 0.3, dr: 0.4 },
  ding2: { a: [[-0.35, 2.15, 4.3], [0, 1.55, 0], 47], b: [[0.1, 2.15, 3.9], [0, 1.55, 0], 47], t: w(71), df: 0.5, dr: 0.6 },
  scr2: { a: [[0.3, 2.3, 3.6], [0, 1.7, 0.1], 47], b: NUM, t: w(76) - 0.05, df: 0.3, dr: 0.25 },
  real2: { A: [-14, 13, 2.3, 50, 0, 0.36], B: [6, 12, 1.95, 50, 0, 0.36], t: w(79), df: 0.4, dr: 0.5, track: 1 },
  hi: { A: [16, 4, 2.5, 50, 0, 0.42], B: [-6, 3, 1.95, 52, 0, 0.42], t: w(83) - 0.1, df: 0.5, dr: 0.4 },
  nolook: { A: [6, 3, 1.75, 50, -0.1, 0.42], B: [-4, 1, 1.5, 50, -0.12, 0.42], t: w(91) - 0.1, df: 0.4, dr: 0.4 },
  ding3: { a: [[0.3, 2.15, 4.2], [0, 1.55, 0], 47], b: [[0, 2.15, 3.8], [0, 1.55, 0], 47], t: w(96), df: 0.4, dr: 0.6 },
  scr1: { a: [[-0.3, 2.3, 3.75], [0, 1.68, 0.1], 47], b: [[0, 2.3, 3.1], [0, 1.74, 0.1], 47], t: w(101) - 0.1, df: 0.8, dr: 0.25 },
  two: { A: [-2, 2, 2.35, 52, 0, 0.42], B: [4, 6, 2.9, 52, 0, 0.42], t: w(107) - 0.1, df: 0.5, dr: 0.25 },
  her: { A: [2, 2, 2.0, 50, -0.08, 0.42], B: [13, 2, 2.15, 48, -0.13, 0.42], t: w(114) - 0.15, df: 0.4, dr: 0.3 },
  turn: { A: [-8, 2, 1.8, 48, 0, 0.42], B: [2, 0, 1.45, 48, 0, 0.42], t: w(117), df: 0.4, dr: 0.4 },
  at: { A: [-8, -2, 1.75, 52, 0, 0.42], B: [-4, -5, 1.0, 58, 0, 0.44], t: w(121), df: 0.4, dr: 0.75, track: 1 },
  then: { A: [186, 2, 1.35, 50, 0, 0.42], B: [180, 0, 1.12, 50, 0, 0.43], t: w(125), df: 0.3, dr: 0.5 },
  thru: { A: [84, 4, 2.6, 46, 0, 0.42], B: [96, 3, 2.25, 46, 0, 0.42], t: HIT - 0.45, df: 0.5, dr: 0.5 },
  close: { a: [[0.2, 2.15, 4.4], [0, 1.52, 0], 47], b: [[0, 2.2, 3.7], [0, 1.6, 0], 47], t: w(133) - 0.1, df: 0.4, dr: 0.5 },
  zero: { a: [[0.35, 1.45, -3.5], [0, 1.68, -0.1], 50], b: [[-0.05, 1.45, -3.2], [0, 1.7, -0.1], 50], t: w(138) - 0.15, df: 0.5, dr: 0.45 },
  mirror: { A: [24, 4, 2.3, 50, 0, 0.42], B: [14, 3, 1.95, 50, 0, 0.42], t: w(143) - 0.1, df: 0.5, dr: 0.4, track: 1 },
  nobody: { A: [-20, 3, 1.95, 50, 0, 0.42], B: [-12, 2, 1.55, 50, 0, 0.42], t: w(147) - 0.1, df: 0.5, dr: 0.4 },
  never: { A: [-12, 13, 2.1, 50, 0, 0.42], B: [8, 11, 1.65, 50, 0, 0.42], t: w(151) - 0.1, df: 0.4, dr: 0.5, track: 1 },
  you: { A: [10, 0, 1.6, 48, 0, 0.42], B: [0, 0, 1.05, 48, 0, 0.44], t: w(155) - 0.12, df: 0.45, dr: 0.3 },
  again: { a: [[-0.25, 2.2, 4.2], [0, 1.56, 0], 47], b: W0, t: w(159), df: 1.3, dr: 0.3, cr: 0 },
};
const HALF = 128 * DU;
const aim = (c, P, fx, fy, asp, half) => { const th = Math.tan(c.fov / 2 * RAD); let v = c.pos.map((x, i) => x - P[i]), d = Math.hypot(...v); const dmin = Math.max(HEAD_TOP / ((fy - 0.02) * 2 * th), half / (0.95 * (1 - 2 * Math.abs(fx)) * th * asp)); if (d < dmin) { v = v.map((x) => x * dmin / d); d = dmin; }
  const pos = P.map((x, i) => x + v[i]), rn = Math.hypot(v[0], v[2]) || 1, sx = -fx * 2 * d * th * asp, up = Math.cos(Math.asin(clamp(v[1] / d, -1, 1))); return { ...c, pos, look: [P[0] + v[2] / rn * sx, P[1] - d * (1 - 2 * fy) * th / up, P[2] - v[0] / rn * sx] }; };
export const camAt = (f) => { const S = shotAt(f), c = CAM[S.id], k0 = c.dr * M.smooth(clamp((f - S.a) / Math.max(1, F(c.t) - S.a))) + (1 - c.dr) * burst(f, c.t, c.df, (S.b + 1) / 30, c.cr ?? 0.14), k = c.dr === undefined ? 0 : k0; let o;
  if (c.a) o = { pos: c.a[0].map((v, i) => lerp(v, c.b[0][i], k)), look: c.a[1].map((v, i) => lerp(v, c.b[1][i], k)), fov: lerp(c.a[2], c.b[2], k) };
  else { const A0 = facesAt(c.track ? f : S.a), A1 = facesAt(f), wh = [].concat(mainOf(f) || []); const pts = wh.map((n) => A0[n]), mid = pts.length ? [0, 1, 2].map((i) => pts.reduce((s, p) => s + p[i], 0) / pts.length) : [0, 1.3, -0.9]; if (pts.length && c.track) mid[1] = FHU[wh[0]] * SIZE[wh[0]]; void A1;
    if (S.id === 'hi') { mid[0] = -0.29; mid[2] = -1.45; } const p = c.A.map((v, i) => (i === 2 ? v * (c.B[i] / v) ** k : lerp(v, c.B[i], k))); o = aim({ pos: orb(mid, p[0], p[1], p[2]), fov: p[3] }, mid, p[4], p[5], 0.5625, pts.length > 1 ? HALF + Math.abs(pts[0][0] - pts[1][0]) / 2 : HALF * (S.id === 'thru' ? 1.7 : 1)); }
  const shake = (t, a, n = 9) => { const d = f - F(t); return d >= 0 && d < n ? a * (1 - d / n) * (d % 2 ? -1 : 1) : 0; };
  o.roll = ({ oneof: 2, weird: -3, you: 2, her: -2, at: 2, dark: 2 }[S.id] || 0) * k + shake(HIT, 0.9, 12) + shake(w(138) + 0.02, 0.8) + shake(w(115), 0.7) + shake(w(155), 0.6); o.flash = 0; if (o.pos[1] < 0.2) o.pos[1] = 0.2; return o; };
export const holeAt = () => null;
export const dofAt = (f) => { const S = shotAt(f), C = camAt(f), P = facesAt(f)[[].concat(mainOf(f) || [])[0]] || [0, 1.3, -0.9], soft = ['boy', 'old', 'red', 'lady', 'weird', 'you', 'real1', 'real2', 'never', 'then'].includes(S.id); return { focus: dist(C.pos, P), cinf: soft ? 3 : 0, near: 0.2 }; };

// ---------- the ghost ----------
const thruK = (f) => { const t = f / 30; return Math.exp(-(((t - HIT) / 0.26) ** 2)); };
export const ghost = (f) => { const S = shotAt(f), t = f / 30; if (S.a < SA.thru.a) return { a: 1, r: 0 }; if (S.id === 'again') { const k = kf(f, w(160) + 0.15, 14); return { a: q(lerp(0.78, 1, k), 3), r: 0 }; }
  if (S.id === 'thru') { const k = M.smooth((t - HIT + 0.3) / 0.35); return { a: q(lerp(1, 0.78, k) - 0.46 * thruK(f), 3), r: q(0.75 * Math.exp(-(((t - HIT - 0.05) / 0.34) ** 2)), 3) }; }
  const pul = { nobody: w(147), you: w(155) }[S.id]; return { a: 0.78, r: q(pul ? 0.22 * Math.exp(-(((t - pul - 0.12) / 0.2) ** 2)) : 0.0, 3) }; };

// ---------- what the world does ----------
const FLOORS = { hook: ['#ffd9a0', '#c87850'], 1: ['#a8dcb0', '#4f9a78'], 2: ['#ffb8a8', '#c8606a'], 3: ['#c8bcf0', '#7a68b0'] };
const roll = (f, t, n, prev) => { const k = ramp(f, F(t), F(t) + 6); return k <= 0 ? { n: prev, prev, k: 1, glow: 0 } : { n, prev, k: q(M.easeOut(k), 2), glow: q(Math.max(0, 1 - (f - F(t)) / 22), 2) }; };
export const worldAt = (f) => { const S = shotAt(f), id = S.id, t = f / 30, u = (f - S.a) / Math.max(1, S.b - S.a), at = (x) => S.a >= SA[x].a, A = facesAt(f);
  const W = { mode: S.mode, door: 0, lamp: ['close', 'zero', 'mirror', 'nobody'].includes(id) ? 0.7 : 1, hallC: at('again') ? FLOORS.hook : at('ding3') ? FLOORS[3] : at('ding2') ? FLOORS[2] : at('ding1') ? FLOORS[1] : FLOORS.hook, lit: at('ding3') ? [] : at('ding2') ? [2] : [2, 5], dark: null, sparks: [], rings: [], hud: null };
  // the number: it changes on the word
  let s = { n: 4, prev: 4, k: 1, glow: 0 }; if (at('scr3')) s = roll(f, EV.nums[0], 3, 4); if (at('scr2')) s = roll(f, EV.nums[1], 2, 3); if (at('scr1')) s = roll(f, EV.nums[2], 1, 2); if (at('zero')) s = roll(f, EV.nums[3], 0, 1);
  if (id === 'again') { let i = -1; EV.ins.forEach((x, j) => { if (f >= F(x)) i = j; }); s = i < 0 ? { n: 0, prev: 0, k: 1, glow: 0 } : roll(f, EV.ins[i], i + 1, i); if (f > TOTAL - 3) s = { n: 4, prev: 4, k: 1, glow: 0 }; }
  if (id === 'scr4') s.glow = q(Math.max(0, 1 - Math.abs(f - F(w(11)) - 3) / 14), 2); s.col = s.n === 0 ? '#ff6a5a' : '#ffb83a'; W.scr = s;
  // the doors: 1 = open
  const E = M.smooth; W.door = { hook: 1, scr4: 1 - 0.5 * E(clamp(u * 1.1)), ding1: 0.38 + 0.62 * E(clamp(u * 3.2)), scr3: 1 - 0.42 * E(clamp(u * 1.1)), real1: 0.58 - 0.5 * E(u), ding2: 0.38 + 0.62 * E(clamp(u * 3.6)), scr2: 1 - 0.3 * E(u), real2: 0.6 - 0.5 * E(u), ding3: 0.38 + 0.62 * E(clamp(u * 3)), scr1: 1, two: 1, her: 1, turn: 1, at: 1, then: 1, thru: 1, close: 1 - 0.64 * E(clamp(u * 1.05)), zero: 0.3 * (1 - E(clamp(u * 3))), again: 0.36 + 0.64 * E(clamp(u * 3)) }[id] ?? 0;
  if (id === 'press' || id === 'dark') W.dark = 4;
  if (id === 'thru' || id === 'you') { const h = id === 'thru' ? HIT : w(155) - 0.05, k = t - h, P = A.hero, p = [P[0] + 0.12, P[1] - 0.35, P[2]]; if (id === 'you') p[0] = P[0]; for (let i = 0; i < 3; i++) W.rings.push({ p, k: (k - i * 0.16 + 0.05) / 0.7, r: id === 'you' ? 0.7 : 0.95 }); if (id === 'thru') W.sparks.push({ p, k: (k + 0.05) / 0.85, n: 26, r: 0.75, seed: 2 }); }
  if (id === 'pick') { let hot = -1; EV.beats.forEach((x, i) => { if (t >= x) hot = i; }); const t0 = hot < 0 ? S.a / 30 : EV.beats[hot], pop = clamp(1 - (t - t0) / 0.3), n = Math.floor(f / 2) * 2, wob = (i) => q(3 * Math.sin(n * 0.16 + i * 1.7), 1), z = 1.55 + 0.1 * u;
    W.hud = (g, T) => T.zgrid(g, [[CHX.boy, { ...BASE.boy(n), headTilt: wob(0) }, '#3aa8e0', '#5cc8ff', 500, z], [CHX.lady, { ...BASE.lady(n), headTilt: wob(1) }, '#3cb878', '#5ce09a', 500, z * 0.94], [CHX.old, { ...BASE.old(n), headTilt: wob(2) }, '#f0983a', '#ffb85a', 312, z * 0.94], [CHX.red, { ...BASE.red(n), back: 1, blink: 0, headTilt: wob(3) }, '#8a6ad8', '#aa8cff', 312, z * 0.94]], hot, q(pop, 2)); }
  return W; };

// ---------- actors ----------
const SC = 1.15;
const card = (T_, key, opts, a) => ({ opts, key: key + JSON.stringify(opts), draw: (p) => { const g = p.g; g.save(); g.translate(300, 975); g.scale(SC, SC); T_.zme(g, CHX[key], opts); g.restore(); }, ...a });
// the riders: always the same hands, always the same things in them; their eyes never go to the hero
const STRAP = { k: [82, 74], h: [40, 48], front: 1 }, BAGA = { k: [108, 100], h: [118, 176] };
const BASE = {
  boy: (n) => ({ expr: 'smile', L: STRAP, R: STRAP, look: q(-0.6 + 0.5 * Math.sin(n * 0.045), 1), up: 0.3, blink: blinkAt(n, 3) }),
  lady: (n) => ({ expr: 'smile', L: BAGA, R: BAGA, propL: 'bagA', propR: 'bagB', look: q(0.8 + 0.4 * Math.sin(n * 0.05), 1), up: 0.2, blink: blinkAt(n, 6) }),
  old: (n) => ({ expr: 'neutral', L: 'hang', R: { k: [104, 108], h: [100, 168] }, propR: 'cane', look: q(-0.7 + 0.3 * Math.sin(n * 0.04), 1), up: 0.1, blink: blinkAt(n, 9) }),
  red: (n) => ({ expr: 'neutral', L: 'hang', R: 'hang', look: 0, up: 0.25, blink: blinkAt(n, 4) }),
};
export const actorsAt = (f, T_) => { const S = shotAt(f), id = S.id, C = camAt(f), R = people(f), L = lightFor(S), out = [], ff = loopF(f) + 3600, n2 = Math.floor(ff / 2) * 2, u = clamp((f - S.a) / (S.b - S.a)), t = f / 30, G = ghost(f);
  const sq = (t0, a = 0.05) => { const e = f - F(t0); return e >= 0 && e < 6 ? q(a * (1 - e / 6) * (e % 2 ? -1 : 1), 3) : 0; };
  // ---- the hero, shot by shot ----
  const hero = () => { const z = (i, d = 0.06) => t >= w(i) - d, wave = (k = 0.9) => ({ k: [128, 60], h: [q(142 + 22 * Math.sin(f * k), 0), -52] }); switch (id) {
    case 'hook': case 'again': return { expr: 'smile', L: 'hang', R: 'hang', look: q(0.9 * Math.sin(2 * Math.PI * ff / 90), 1), blink: blinkAt(ff, 5) };
    case 'scr4': return { expr: z(11) ? 'oops' : 'neutral', L: 'hang', R: z(11) ? 'chin' : 'hang', up: z(9) ? 0.9 : 0, look: 0, headTilt: z(11) ? 5 : 0, squash: sq(w(11), 0.04) };
    case 'oneof': return { expr: z(16) ? 'nervous' : 'think', L: z(16) ? 'cheeks' : 'chin', R: z(16) ? 'cheeks' : 'hang', look: z(16) ? (z(18) ? 0 : 1.5) : -1.5, blink: 0, headTilt: z(16) ? 0 : -5, squash: sq(w(18), 0.04) };
    case 'stand': return { expr: z(23) ? 'shock' : 'nervous', L: z(23) ? { k: [104, 96], h: [58, 96] } : 'hang', R: z(23) ? { k: [104, 96], h: [58, 96] } : 'hang', look: q(1.5 * Math.sin((f - S.a) * 0.24), 1), blink: 0, squash: sq(w(23), 0.04) };
    case 'ding1': case 'ding2': case 'ding3': { const s = id === 'ding2' ? 1 : -1; return { expr: u < 0.3 ? 'nervous' : 'oops', L: 'hang', R: 'hang', look: q(s * lerp(0.5, 1.5, u), 1), headTilt: s * 4 }; }
    case 'scr3': return { expr: z(53) ? 'smile' : 'think', L: 'hang', R: z(53) ? 'hang' : 'chin', up: 0.9, look: 0, headTilt: z(53) ? 0 : 5, squash: sq(w(53), 0.04) };
    case 'press': { const k = Math.max(0, Math.sin((f - S.a) * 0.34)); return { expr: 'smile', L: { k: [116, 62], h: [q(164 + 8 * k, 0), -30] }, finger: -1, R: 'hang', look: -1.5, headTilt: -4 }; }
    case 'dark': { const k = Math.max(0, Math.sin((f - S.a) * 0.95)); return { expr: z(66) ? 'oops' : 'squint', L: { k: [116, 62], h: [q(160 + 14 * k, 0), -30] }, finger: -1, R: 'hang', look: -1.5, blink: 0, headTilt: q(-4 - 3 * k, 0) }; }
    case 'weird': return { expr: 'oops', L: 'shrug', R: 'shrug', look: 0, blink: 0, headTilt: 7, squash: sq(w(67), 0.05) };
    case 'scr2': return { expr: 'nervous', L: 'chin', R: 'hang', up: 0.9, look: 0, squash: sq(w(76), 0.04) };
    case 'hi': return { expr: 'smile', L: z(82) ? { k: [104, 70], h: [q(92 + 16 * Math.sin(f * 0.8), 0), 14] } : 'hang', R: 'hang', look: -1.5, blink: 0, headTilt: -6 };
    case 'nolook': { const s = z(91); return { expr: z(93) ? 'oops' : s ? 'nervous' : 'smile', L: { k: [120, 80], h: [q(168 + 20 * Math.sin(f * 1.0), 0), z(93) ? 40 : -24] }, R: 'hang', look: -1.5, blink: 0, headTilt: s ? -9 : -6 }; }
    case 'scr1': return { expr: z(102) ? 'shock' : 'nervous', L: z(102) ? 'cheeks' : 'hang', R: z(102) ? 'cheeks' : 'hang', up: 0.9, look: 0, blink: 0, squash: sq(w(102), 0.05) };
    case 'two': return { expr: 'nervous', L: 'hang', R: z(107) ? { k: [104, 96], h: [58, 96] } : 'hang', look: z(105) ? 1.5 : 0, blink: 0, headTilt: z(105) ? 5 : 0 };
    case 'her': return { expr: 'shock', L: 'cheeks', R: z(114) ? { k: [124, 60], h: [150, 10] } : 'cheeks', look: 1.5, blink: 0, headTilt: 6, squash: sq(w(115), 0.05) };
    case 'then': return { expr: z(125) ? 'shock' : 'nervous', L: { k: [128, 90], h: [104, 0] }, R: { k: [128, 90], h: [104, 0] }, look: 0, blink: 0, squash: q(0.012 * Math.sin(f * 1.7), 3) };
    case 'thru': return t < HIT - 0.15 ? { expr: 'shock', R: { k: [112, 70], h: [132, 40] }, L: { k: [90, 80], h: [60, 60] }, look: 1.5, blink: 0, headTilt: 4 } : t < HIT + 0.4 ? { expr: 'shock', L: 'up', R: 'up', look: 0, blink: 0, headTilt: q(6 * Math.sin(f * 0.8), 0) } : { expr: 'shock', L: 'cheeks', R: 'cheeks', look: t < HIT + 0.75 ? -1.5 : 0, blink: 0, headTilt: -5 };
    case 'close': return { expr: 'shock', L: { k: [104, 130], h: [84, 112] }, R: { k: [104, 130], h: [84, 112] }, up: -0.8, look: q(Math.sin(f * 0.25), 1), blink: 0 };
    case 'zero': return R.hero.back ? { L: 'hang', R: z(138) ? { k: [124, 60], h: [70, -96] } : 'hang', headTilt: q(z(138) ? 6 : 3 * Math.sin(f * 0.1), 0) } : { expr: 'shock', L: 'cheeks', R: 'cheeks', blink: 0, look: 0 };
    case 'mirror': return { L: 'hang', R: u > 0.7 ? { k: [112, 70], h: [96, 30] } : 'hang' };
    case 'nobody': return { L: z(147) ? { k: [124, 60], h: [128, -30] } : wave(0.75), R: z(147) ? { k: [124, 60], h: [128, -30] } : { k: [112, 70], h: [96, 30] }, squash: sq(w(147), 0.03) };
    case 'you': return { expr: z(155, 0.03) ? 'shock' : 'gulp', L: 'hang', R: z(155, 0.03) ? 'cheeks' : 'hang', look: 0, blink: 0, squash: sq(w(155), 0.03) };
    default: return { expr: 'neutral', L: 'hang', R: 'hang', look: -0.8 }; } };
  const rider = (k) => { const o = BASE[k](n2); if (id === 'real1' || id === 'real2') return { ...o, expr: 'smile', look: 0 }; if (id === 'never') return { ...o, expr: 'smile', L: 'hang' }; if (id === 'nolook') return { ...o, look: -1, up: 0.2, expr: f < F(w(91)) ? 'neutral' : 'bored' }; if (id === 'at' || id === 'turn') return { ...o, look: 0, up: 0.1, blink: 0 }; if (id === 'thru') return { ...o, look: -1.2, blink: 0 }; return o; };
  const WHOS = ['hero', 'boy', 'lady', 'old', 'red'].filter((k) => R[k]);
  const yawTo = (p) => Math.atan2(C.pos[0] - p[0], C.pos[2] - p[2]);
  const put = (k, mir) => { const r = R[k], I = idle(ff, { hero: 3, boy: 5, lady: 7, old: 9, red: 2 }[k]), h = k === 'hero', o = h ? hero() : rider(k), z = mir ? 2 * MZ - r.z : r.z, s = SIZE[k]; const op = { ...o, walk: r.walk, headTilt: q(I.headTilt * 0.5 + (o.headTilt || 0), 1) }; if (op.blink === undefined) op.blink = blinkAt(ff, 5);
    const back = mir ? !(r.back && k !== 'red') : r.back; if (back) { op.back = 1; op.expr = 'neutral'; op.look = 0; op.blink = 0; delete op.up; } else op.back = 0; if (op.walk === undefined) delete op.walk;
    const face = [r.x, FHU[k] * s + r.y, z];
    out.push(card(T_, k, op, { who: mir ? k + '*' : k, face, x: r.x, y: r.y, z, s, sx: r.sx, yawAbs: yawTo([r.x, 0, z]), tint: L.tint, tintMix: 0.4, ground: h ? null : 0, shadow: !h && !mir, ...(h ? { alpha: G.a, rip: G.r, glow: G.a < 1 ? 0.2 : 0 } : {}) })); };
  if (id === 'pick') return out;
  for (const k of WHOS) put(k, false);
  if (S.mode === 'in' || S.mode === 'hall') for (const k of WHOS) if (k !== 'hero' && R[k].z < 0.1) put(k, true);   // the mirror: everybody but him
  return out; };
export { WHO };
