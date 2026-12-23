// The Five, number 7 - "The button": an invented short story, 44.5 s. Every shot keys on a word number of the voice (times.js: WD).
// Clues, never pointed at: the middle door (five small lamps) never has a green lamp until the end; the old man is the only one who looks at the button in the first picture.
import { M, idle, blinkAt, q, clamp, lerp, ramp } from './motion.js';
import { WD, WHO, VDUR } from './times.js';
import { CHX, SIZE } from './chx.js';
import { DU, dims } from './rig.js';
export const FPS = 30, TOTAL = Math.round(VDUR * 30);
const RAD = Math.PI / 180, w = (i) => WD[i][0], F = (t) => Math.round(t * 30);
const PRESS = w(85) + 0.02, BT = 0.64 + 0.03 + 0.168;                    // the moment he presses; height of the top of the button
// id, start (s), mode (front = camera in front, looks at the doors / rev = camera at the doors), size, what we see
const PLAN = [
  ['hook', 0, 'front', 'WS', 'five people round one red button, five shut doors, the clock; push-in'],
  ['press', w(4) - 0.05, 'front', 'MCU', 'his hand hangs over the button'],
  ['four', w(6) - 0.05, 'front', 'MS', 'from behind: four doors get a green lamp, one by one'],
  ['one', w(10) - 0.05, 'front', 'MS', 'the lady in front of the fifth door: red lamps'],
  ['ever', w(13) - 0.05, 'front', 'CU', 'the boy gulps'],
  ['clock', w(14) - 0.05, 'front', 'MS', 'the hero looks up at the clock; it starts'],
  ['boyp', w(19) - 0.05, 'front', 'MCU', 'the boy points'],
  ['oldr', w(23) - 0.05, 'front', 'MCU', 'the old man: me?'],
  ['oldp', w(26) - 0.12, 'front', 'MCU', 'the old man points'],
  ['ladyr', w(30) - 0.02, 'front', 'MCU', 'the lady: me?'],
  ['ladyp', w(33) - 0.1, 'front', 'MCU', 'the lady points, with a bag in her hand'],
  ['you', w(37) - 0.03, 'front', 'CU', 'the hero: me?!'],
  ['thirty', w(39) - 0.05, 'front', 'WS', 'the clock over five people in panic'],
  ['scream', w(41) - 0.05, 'front', 'MS', 'everybody shouts at everybody'],
  ['only', w(44) - 0.08, 'front', 'MCU', 'the woman in red, very calm'],
  ['reads', w(49) - 0.08, 'front', 'MS', 'she goes down to the stand and reads the plate'],
  ['lett', w(51) - 0.05, 'front', 'CU', 'plate and face, close'],
  ['who', w(53) - 0.05, 'front', 'CU', 'she turns to the others'],
  ['stays', w(58) - 0.08, 'front', 'MS', 'four people understand'],
  ['oldk', w(62) + 0.12, 'front', 'CU', 'the old man looks at them, one by one'],
  ['quiet', w(63) - 0.05, 'front', 'WS', 'from high up: nobody looks at anybody; the old man sits on the floor'],
  ['ten', w(68) - 0.12, 'front', 'MS', 'the hero looks at his feet, under the clock'],
  ['nine', w(69) - 0.12, 'front', 'CU', 'the boy'],
  ['eight', w(70) - 0.12, 'front', 'MS', 'the old man from behind, on the floor: he looks up at the clock'],
  ['stand', w(71) - 0.05, 'front', 'MS', 'he stands up, slowly'],
  ['life', w(77) - 0.08, 'front', 'CU', 'he walks to the button, a calm smile'],
  ['hand', w(82) - 0.1, 'front', 'MS', 'his hand comes down on the button'],
  ['peak', w(85) + 0.34, 'front', 'CU', 'eyes shut; silence'],
  ['doors', w(86) - 0.05, 'front', 'WS', 'four doors go up, warm light'],
  ['free', w(89) - 0.05, 'rev', 'MS', 'the light on four faces'],
  ['nobody', w(93) - 0.05, 'front', 'MS', 'he sits by the stand and waves them out; nobody looks at the doors'],
  ['sit', w(97) - 0.05, 'front', 'WS', 'one by one they sit down beside him'],
  ['bags', w(101) - 0.05, 'front', 'MS', 'the lady puts her bags next to him and sits down'],
  ['then', w(104) - 0.05, 'front', 'CU', 'the old man, wet eyes'],
  ['fifth', w(106) - 0.05, 'front', 'WS', 'behind them the fifth door goes up'],
  ['glow', w(109) + 0.5, 'front', 'MCU', 'warm light on them'],
  ['would', w(110) - 0.05, 'front', 'WS', 'five people, five open doors; they look at us'],
];
export const SHOTS = PLAN.map(([id, t, mode, size, move], i, A) => ({ id, mode, size, move, a: F(t), b: i + 1 < A.length ? F(A[i + 1][1]) - 1 : TOTAL - 1 }));
export const shotAt = (f) => SHOTS.find((S) => f >= S.a && f <= S.b) || SHOTS[SHOTS.length - 1];
const SA = Object.fromEntries(SHOTS.map((S) => [S.id, S]));
export const CUTS = SHOTS.map((S) => ({ id: S.id, a: S.a, b: S.b, size: S.size, cell: S.move }));
export const EV = { press: PRESS, open: [0, 1, 3, 4].map((d, i) => [d, w(86) + 0.12 + 0.17 * i]), fifth: w(108) + 0.1, bags: w(102), start: w(17), count: [68, 69, 70].map(w) };

// ---------- light ----------
const COOL = { az: 62, el: 58, sky: '#e6eeff', ground: '#7880a8', hemi: 1.75, sun: '#fff4e0', sunI: 1.25, fog: '#7088b0', fogNear: 20, fogFar: 90, skyTop: '#26304e', skyHor: '#40507a', sat: 1.12, vig: 0.28, shadowExt: 5, tint: '#ffffff', gain: '#ffffff', lift: '#000000', waterDeep: '#000000', waterShal: '#000000', glint: '#000000' };
const LT = { cool: COOL, panic: { ...COOL, sky: '#ffdcd4', ground: '#94607e', hemi: 1.5, sun: '#ffd0b8', vig: 0.36, tint: '#ffeae4' },
  dim: { ...COOL, sky: '#b4c4ee', ground: '#545c8c', hemi: 1.25, sun: '#dce6ff', sunI: 0.72, vig: 0.44, tint: '#d4def6' },
  warm: { ...COOL, gain: '#fff0d8', sky: '#ffecd2', ground: '#e0ac8c', hemi: 1.85, sun: '#ffdca8', sunI: 1.5, vig: 0.22, tint: '#fff6e2' } };
const LK = { thirty: 'panic', scream: 'panic', only: 'panic', reads: 'cool', lett: 'cool', who: 'cool', stays: 'dim', oldk: 'dim', quiet: 'dim', ten: 'dim', nine: 'dim', eight: 'dim', stand: 'dim', life: 'dim', hand: 'dim', peak: 'dim', free: 'warm', nobody: 'warm', sit: 'warm', bags: 'warm', then: 'warm', fifth: 'warm', glow: 'warm', would: 'warm' };
const hx = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), mixC = (a, b, k) => '#' + hx(a).map((v, i) => Math.round(lerp(v, hx(b)[i], k)).toString(16).padStart(2, '0')).join('');
const mixL = (A, B, k) => Object.fromEntries(Object.keys(A).map((n) => [n, typeof A[n] === 'string' ? mixC(A[n], B[n], k) : lerp(A[n], B[n], k)]));
export const lightFor = (S, f) => { if (S.id === 'doors' && f != null) return mixL(LT.dim, LT.warm, q(M.smooth(ramp(f, F(EV.open[0][1]), F(EV.open[3][1]) + 8)), 2)); return LT[LK[S.id] || 'cool']; };

// ---------- who stands where ----------
export const HEAD_TOP = 172 * DU, CHIN = 70 * DU;
const LEG = Object.fromEntries(Object.keys(CHX).map((k) => [k, dims(CHX[k], 'stand').LLg * DU])), FHU = Object.fromEntries(Object.keys(CHX).map((k) => [k, -(dims(CHX[k], 'stand').hcy + 30) * DU]));
const RING = { hero: [0, -0.62], boy: [-0.68, -0.05], lady: [0.76, -0.12], old: [-0.52, -1.1], red: [0.52, -1.15] };
const FLOOR = { old: [0, 0.98], boy: [-0.54, 1.06], hero: [-0.72, 0.3], red: [0.5, 0.12], lady: [0.86, 0.72] }, BAGP = [0.5, 1.18];
const steps = (f, k = 0.42, a = 0.03) => a * Math.abs(Math.sin(f * k)), ph = (f, k = 0.042) => q((f * k) % 1, 1);
const smo = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
// people(f): who is there now -> { x, z, y, back, sx, walk, sit, lean }
const people = (f) => { const S = shotAt(f), id = S.id, u = (f - S.a) / Math.max(1, S.b - S.a), t = f / 30, R = {}, put = (k, p, o = {}) => (R[k] = { x: p[0], z: p[1], y: 0, sx: 1, ...o }), all = (P, o = {}) => Object.keys(P).forEach((k) => put(k, P[k], o)), down = (t0, d = 0.45) => q(smo((t - t0) / d), 2);
  const turn = (t0, n = 10, from = 0) => { const k = M.smooth(ramp(f, F(t0), F(t0) + n)), c = Math.cos(Math.PI * k) * (from ? -1 : 1); return { back: c > 0 ? 0 : 1, sx: Math.max(0.06, Math.abs(c)) }; };
  switch (id) {
    case 'hook': all(RING); break;
    case 'press': put('hero', [0, -0.06]); put('old', [-0.62, -1.1]); put('red', [0.62, -1.15]); break;
    case 'four': put('hero', [0, 0.62], { back: 1 }); put('boy', [-0.6, 0.5], { back: 1 }); put('red', [0.6, 0.3], { back: 1 }); break;
    case 'one': put('lady', [0, -1.75]); break;
    case 'ever': put('boy', [-0.45, -0.4]); break;
    case 'clock': put('hero', [0, -0.75], { back: 1 }); break;
    case 'boyp': put('boy', [-0.1, 0.35]); put('hero', [-0.85, -0.7]); break;
    case 'oldr': case 'oldp': put('old', [0, -0.35]); put('red', [-0.8, -1.3]); break;
    case 'ladyr': case 'ladyp': put('lady', [0, -0.3]); if (id === 'ladyr') put('old', [-0.95, -1.0]); break;
    case 'you': put('hero', [0, -0.62]); break;
    case 'thirty': all({ hero: [0, -0.5], boy: [-0.62, 0.0], lady: [0.7, -0.1], old: [-0.55, -1.05], red: [0.56, -1.2] }, {}); ['hero', 'boy'].forEach((k, i) => (R[k].y = steps(f + i * 5, 0.55, 0.05))); break;
    case 'scream': put('hero', [0, -0.5], { y: steps(f, 0.6, 0.04) }); put('boy', [-0.6, 0.05], { y: steps(f + 3, 0.7, 0.05) }); put('lady', [0.68, -0.25]); put('old', [-0.62, -0.95]); break;
    case 'only': put('red', [0, -0.55]); put('boy', [-0.72, -1.3], { y: steps(f, 0.7, 0.05) }); put('lady', [0.78, -1.25], { y: steps(f + 4, 0.6, 0.03) }); break;
    case 'reads': put('red', [0.4, 0.5], { sit: Math.max(0.02, 0.98 * down(w(49) - 0.05, 0.55)) }); put('hero', [-0.75, -1.1], { y: steps(f, 0.6, 0.04) }); break;
    case 'lett': case 'who': put('red', [0.4, 0.5], { sit: 0.98 }); if (id === 'who') { put('hero', [-0.2, -1.2]); } break;
    case 'stays': put('hero', [0.24, -0.6]); put('boy', [-0.42, -0.2]); put('lady', [0.98, -0.75]); put('old', [-0.62, -1.15]); break;
    case 'oldk': put('old', [0, -0.6]); break;
    case 'quiet': put('old', [0.0, 1.15], { sit: 1 }); put('hero', [0.78, 0.2]); put('boy', [-0.8, 0.35]); put('lady', [0.66, -1.35]); put('red', [-0.66, -1.35]); break;
    case 'ten': put('hero', [0, -1.2]); break;
    case 'nine': put('boy', [-0.4, -0.2]); put('red', [0.45, -1.7]); break;
    case 'eight': put('old', [0, 0.95], { sit: 1, back: 1 }); break;
    case 'stand': put('old', [0, 0.95], { sit: Math.max(0.02, 1 - q(smo((t - w(73)) / 1.45), 2)) }); put('lady', [0.85, -0.9]); put('boy', [-0.8, -0.7]); break;
    case 'life': put('old', [0, lerp(-1.5, -0.55, u)], { y: steps(f, 0.17, 0.012), walk: ph(f, 0.021) }); put('red', [0.72, -1.9]); put('hero', [-0.75, -2.0]); break;
    case 'hand': case 'peak': put('old', [0, 0.04]); if (id === 'hand') { put('boy', [-0.78, -0.75]); put('hero', [0.72, -0.95]); } break;
    case 'doors': put('hero', [0.12, 0.35], { back: 1 }); put('boy', [-0.62, 0.55], { back: 1 }); put('lady', [0.88, 0.2], { back: 1 }); put('old', [-0.3, -0.35], { back: 1 }); break;
    case 'free': put('hero', [0.02, -0.65]); put('boy', [0.5, -0.8]); put('lady', [-0.62, -0.5]); put('red', [0.42, 0.0]); break;
    case 'nobody': put('old', FLOOR.old, { sit: 1 }); put('hero', [-0.52, 0.0]); put('boy', [-0.85, 0.5]); put('lady', [0.82, 0.2]); put('red', [0.42, -0.35]); break;
    case 'sit': all(FLOOR); R.old.sit = 1; R.boy.sit = down(w(97) + 0.05); R.hero.sit = down(w(98) + 0.12); R.red.sit = down(w(99) + 0.2); R.lady.x = lerp(0.95, FLOOR.lady[0], smo(u)); break;
    case 'bags': all(FLOOR); ['old', 'boy', 'hero', 'red'].forEach((k) => (R[k].sit = 1)); R.lady.sit = down(EV.bags + 0.2, 0.5); if (t >= EV.bags) { const e = f - F(EV.bags); R.bags = { x: BAGP[0], z: BAGP[1], y: 0, bag: 1, sq: e < 6 ? q(0.12 * (1 - e / 6) * Math.cos(e * 1.2), 3) : 0 }; } break;
    case 'then': case 'fifth': case 'glow': case 'would': all(FLOOR, { sit: 1 }); R.bags = { x: BAGP[0], z: BAGP[1], y: 0, bag: 1, sq: 0 }; if (id === 'fifth') for (const [k, d] of [['hero', 0.1], ['red', 0.18], ['boy', 0.28], ['old', 0.42], ['lady', 0.3]]) Object.assign(R[k], turn(EV.fifth + d, 9)); break; }
  Object.keys(R).forEach((k) => { if (!R[k].bag) R[k].y += 0.005 * Math.sin(2 * Math.PI * (f / 84 + { hero: 0, boy: 0.3, lady: 0.55, old: 0.8, red: 0.15 }[k])) * (R[k].sit ? 0 : 1); }); return R; };
export const faceOf = (a) => a.face;
const faceP = (k, r) => { const h = (FHU[k] - LEG[k] * (r.sit || 0)) * SIZE[k], l = (r.lean || 0) * RAD; return [r.x, r.y + h * Math.cos(l), r.z + h * Math.sin(l)]; };
const facesAt = (f) => { const R = people(f), o = {}; for (const k in R) if (!R[k].bag) o[k] = faceP(k, R[k]); return o; };
const OLD = ['oldr', 'oldp', 'oldk', 'quiet', 'eight', 'stand', 'life', 'hand', 'peak', 'nobody', 'sit', 'bags', 'then', 'fifth', 'glow', 'would'];
export const MAIN = { ...Object.fromEntries(OLD.map((k) => [k, 'old'])), one: 'lady', ladyr: 'lady', ladyp: 'lady', ever: 'boy', boyp: 'boy', nine: 'boy', only: 'red', reads: 'red', lett: 'red', who: 'red' };
export const mainOf = (f) => MAIN[shotAt(f).id] || 'hero';

// ---------- cameras ----------
const orb = (P, az, el, d) => [P[0] + d * Math.cos(el * RAD) * Math.sin(az * RAD), P[1] + d * Math.sin(el * RAD), P[2] + d * Math.cos(el * RAD) * Math.cos(az * RAD)];
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const burst = (f, t0, df, tEnd, cr = 0.2) => { const x = f / 30 - t0; if (x <= 0) return 0; if (x < df) return (1 - cr) * M.smooth(x / df); return 1 - cr + cr * clamp((x - df) / Math.max(0.1, tEnd - t0 - df)); };
// around a face: A/B = [az, el, d, fov, fx, face y]; fixed: a/b = [pos, look, fov]. t = when the fast part starts, df = how long, dr = share of the slow drift
const CAM = {
  hook: { a: [[0.12, 2.05, 4.15], [0, 1.22, -0.9], 59], b: [[0, 1.85, 3.5], [0, 1.18, -0.9], 57], t: w(2), df: 0.6, dr: 0.5 },
  press: { a: [[0.3, 1.75, 2.3], [0, 1.02, -0.05], 48], b: [[0.1, 1.6, 1.9], [0, 1.02, -0.05], 48], t: w(5), df: 0.35, dr: 0.5 },
  four: { a: [[0.12, 2.2, 3.7], [0, 1.25, -1], 54], b: [[-0.1, 2.1, 3.35], [0, 1.25, -1], 54], t: w(8), df: 0.5, dr: 0.6 },
  one: { A: [6, 2, 2.6, 52, 0, 0.44], B: [0, 0, 2.2, 52, 0, 0.46], t: w(12) - 0.1, df: 0.35, dr: 0.5 },
  ever: { A: [12, 8, 1.75, 48, 0, 0.44], B: [4, 6, 1.35, 48, 0, 0.44], t: w(13), df: 0.4, dr: 0.4 },
  clock: { a: [[0.12, 1.7, 1.9], [0, 1.58, -2], 60], b: [[0.04, 1.6, 1.55], [0, 1.64, -2], 60], t: w(17), df: 0.5, dr: 0.45 },
  boyp: { A: [-12, 6, 2.2, 48, -0.1, 0.42], B: [-4, 5, 1.95, 48, -0.1, 0.42], t: w(21), df: 0.3, dr: 0.4 },
  oldr: { A: [14, 3, 1.75, 48, 0, 0.42], B: [6, 2, 1.45, 48, 0, 0.42], t: w(25), df: 0.3, dr: 0.4 },
  oldp: { A: [-12, 4, 2.2, 48, -0.1, 0.42], B: [-4, 4, 1.95, 48, -0.1, 0.42], t: w(29), df: 0.3, dr: 0.4 },
  ladyr: { A: [14, 3, 1.8, 48, 0, 0.42], B: [6, 2, 1.5, 48, 0, 0.42], t: w(32), df: 0.3, dr: 0.4 },
  ladyp: { A: [-10, 4, 2.4, 48, -0.1, 0.4], B: [-3, 4, 2.15, 48, -0.1, 0.4], t: w(36) - 0.1, df: 0.25, dr: 0.4 },
  you: { A: [8, 3, 1.75, 48, 0, 0.42], B: [0, 2, 1.25, 48, 0, 0.43], t: w(38) - 0.05, df: 0.25, dr: 0.3 },
  thirty: { a: [[-0.25, 1.5, 3.4], [0, 1.6, -1.2], 57], b: [[0.1, 1.45, 3.0], [0, 1.65, -1.2], 57], t: w(40), df: 0.35, dr: 0.5 },
  scream: { a: [[0.3, 1.55, 2.6], [0, 1.18, -0.5], 50], b: [[-0.2, 1.5, 2.15], [0, 1.2, -0.5], 50], t: w(43) - 0.1, df: 0.4, dr: 0.5 },
  only: { A: [-12, 3, 2.1, 48, 0, 0.42], B: [-3, 3, 1.55, 48, 0, 0.42], t: w(46), df: 0.6, dr: 0.4 },
  reads: { a: [[0.15, 1.35, 3.4], [0.24, 0.85, 0.4], 48], b: [[0.18, 0.95, 2.9], [0.22, 0.66, 0.4], 48], t: w(49) + 0.1, df: 0.5, dr: 0.4 },
  lett: { a: [[0.14, 0.8, 2.95], [0.27, 0.58, 0.45], 44], b: [[0.16, 0.72, 2.65], [0.28, 0.57, 0.45], 44], t: w(52) - 0.1, df: 0.5, dr: 0.5 },
  who: { A: [-10, 5, 1.7, 48, 0, 0.42], B: [-3, 3, 1.3, 48, 0, 0.42], t: w(56), df: 0.5, dr: 0.5 },
  stays: { a: [[0.25, 1.6, 2.7], [0.1, 1.15, -0.6], 50], b: [[0.05, 1.5, 2.25], [0.1, 1.17, -0.6], 50], t: w(60), df: 0.6, dr: 0.5 },
  oldk: { A: [6, 3, 1.7, 48, 0, 0.42], B: [0, 2, 1.4, 48, 0, 0.42], t: w(62) + 0.3, df: 0.6, dr: 0.6 },
  quiet: { a: [[0.15, 3.2, 3.75], [0, 0.28, 0.1], 56], b: [[0, 3.0, 3.45], [0, 0.26, 0.15], 55], t: w(66), df: 1.0, dr: 0.7 },
  ten: { a: [[0.2, 1.3, 1.6], [0, 1.6, -1.8], 56], b: [[0.06, 1.25, 1.35], [0, 1.62, -1.8], 56], t: w(68), df: 0.6, dr: 0.7 },
  nine: { A: [10, 4, 1.65, 48, 0, 0.43], B: [3, 2, 1.4, 48, 0, 0.43], t: w(69), df: 0.6, dr: 0.7 },
  eight: { a: [[0.12, 1.7, 3.9], [0, 0.5, -1.2], 60], b: [[0.03, 1.6, 3.4], [0, 0.44, -1.2], 60], t: w(70), df: 0.6, dr: 0.7 },
  stand: { A: [10, 6, 2.35, 48, 0, 0.42], B: [2, 2, 2.05, 48, 0, 0.42], t: w(75), df: 0.8, dr: 0.6, track: 1 },
  life: { A: [6, 3, 1.75, 48, 0, 0.42], B: [0, 2, 1.45, 48, 0, 0.42], t: w(79), df: 0.8, dr: 0.7, track: 1 },
  hand: { a: [[0.3, 1.7, 2.35], [0, 1.0, -0.05], 47], b: [[0.08, 1.55, 1.95], [0, 1.0, -0.05], 47], t: w(84) - 0.1, df: 0.6, dr: 0.5 },
  peak: { A: [4, 3, 1.5, 48, 0, 0.43], B: [0, 1, 1.12, 48, 0, 0.45], t: w(85) + 0.5, df: 0.8, dr: 0.6 },
  doors: { a: [[0.25, 2.35, 4.0], [0, 1.35, -1.2], 56], b: [[0, 2.2, 3.6], [0, 1.35, -1.2], 56], t: w(88), df: 0.6, dr: 0.6 },
  free: { a: [[-0.2, 1.5, -2.9], [0, 1.15, -0.6], 62], b: [[0.05, 1.45, -2.72], [0, 1.15, -0.6], 60], t: w(90), df: 0.6, dr: 0.6 },
  nobody: { a: [[0.3, 2.0, 4.3], [0, 0.72, 0], 52], b: [[0, 1.85, 3.9], [0, 0.72, 0], 52], t: w(95), df: 0.6, dr: 0.6 },
  sit: { a: [[-0.2, 1.9, 4.8], [0.04, 0.72, 0.3], 53], b: [[0, 1.75, 4.5], [0.04, 0.66, 0.3], 53], t: w(99), df: 0.5, dr: 0.6 },
  bags: { a: [[0.25, 1.45, 4.15], [0.12, 0.64, 0.8], 50], b: [[0.12, 1.35, 3.85], [0.12, 0.6, 0.8], 50], t: EV.bags, df: 0.5, dr: 0.5 },
  then: { A: [8, 4, 1.6, 48, 0, 0.43], B: [2, 3, 1.35, 48, 0, 0.43], t: w(105), df: 0.4, dr: 0.6 },
  fifth: { a: [[0.2, 2.0, 4.5], [0, 0.72, -0.4], 53], b: [[0, 1.9, 4.15], [0, 0.72, -0.4], 53], t: EV.fifth, df: 0.7, dr: 0.5 },
  glow: { a: [[0.2, 1.5, 4.0], [0, 0.66, 0.6], 50], b: [[0.05, 1.4, 3.7], [0, 0.64, 0.6], 50], t: w(109) + 0.7, df: 0.6, dr: 0.6 },
  would: { a: [[0, 1.6, 3.9], [0, 0.6, 0.2], 51], b: [[0, 1.95, 4.4], [0, 0.72, -0.4], 53], t: w(112), df: 1.1, dr: 0.45 },
};
const HALF = 128 * DU;
const aim = (c, P, fx, fy, asp, half) => { const th = Math.tan(c.fov / 2 * RAD); let v = c.pos.map((x, i) => x - P[i]), d = Math.hypot(...v); const dmin = Math.max(HEAD_TOP / ((fy - 0.02) * 2 * th), half / (0.95 * (1 - 2 * Math.abs(fx)) * th * asp)); if (d < dmin) { v = v.map((x) => x * dmin / d); d = dmin; }
  const pos = P.map((x, i) => x + v[i]), rn = Math.hypot(v[0], v[2]) || 1, sx = -fx * 2 * d * th * asp, up = Math.cos(Math.asin(clamp(v[1] / d, -1, 1))); return { ...c, pos, look: [P[0] + v[2] / rn * sx, P[1] - d * (1 - 2 * fy) * th / up, P[2] - v[0] / rn * sx] }; };
export const camAt = (f) => { const S = shotAt(f), c = CAM[S.id], k = c.dr * M.smooth(clamp((f - S.a) / Math.max(1, F(c.t) - S.a))) + (1 - c.dr) * burst(f, c.t, c.df, (S.b + 1) / 30, c.cr ?? 0.14); let o;
  if (c.a) o = { pos: c.a[0].map((v, i) => lerp(v, c.b[0][i], k)), look: c.a[1].map((v, i) => lerp(v, c.b[1][i], k)), fov: lerp(c.a[2], c.b[2], k) };
  else { const wh = mainOf(f), mid = [...facesAt(c.track ? f : S.a)[wh]];
    const p = c.A.map((v, i) => (i === 2 ? v * (c.B[i] / v) ** k : lerp(v, c.B[i], k))); o = aim({ pos: orb(mid, p[0], p[1], p[2]), fov: p[3] }, mid, p[4], p[5], 0.5625, HALF); }
  const shake = (t, a, n = 9) => { const d = f - F(t); return d >= 0 && d < n ? a * (1 - d / n) * (d % 2 ? -1 : 1) : 0; };
  o.roll = ({ ever: 2, boyp: -2, oldp: 2, ladyp: -2, you: 3, scream: 3 }[S.id] || 0) * k + shake(w(13), 0.5) + shake(w(21), 0.6) + shake(w(29), 0.6) + shake(w(36), 0.6) + shake(w(38), 0.9) + shake(w(39), 0.8) + (S.id === 'scream' ? 0.35 * Math.sin(f * 1.9) : 0) + shake(PRESS + 0.05, 0.7) + shake(EV.open[0][1], 0.4); o.flash = 0; if (o.pos[1] < 0.2) o.pos[1] = 0.2; return o; };
export const holeAt = () => null;
export const dofAt = (f) => { const S = shotAt(f), C = camAt(f), P = facesAt(f)[mainOf(f)], soft = ['ever', 'boyp', 'oldr', 'oldp', 'ladyr', 'ladyp', 'you', 'only', 'who', 'oldk', 'nine', 'life', 'peak', 'then', 'press'].includes(S.id); return { focus: dist(C.pos, P), cinf: soft ? 2.4 : 0, near: 0.2 }; };

// ---------- what the world does ----------
// the clock: 60 until "sixty"; then one per second inside a shot, and time jumps at the cuts; 30 on "Thirty"; 10, 9, 8 on the words; stops for good when he presses
const CK = { clock: 60, thirty: 30, scream: 27, only: 23, reads: 21, lett: 20, who: 19, stays: 17, oldk: 15, quiet: 13 };
export const clockN = (f) => { const S = shotAt(f), t = f / 30; if (t >= w(70)) return Math.max(3, 8 - Math.floor(Math.min(t, PRESS) - w(70))); if (t >= w(69)) return 9; if (t >= w(68)) return 10; if (S.id === 'ten') return 11;
  if (f < SA.clock.a) return 60; if (S.id === 'clock') return 60 - Math.max(0, Math.floor(t - EV.start + 0.25)); if (CK[S.id]) return CK[S.id] - Math.floor((f - S.a) / 30); return Math.round(lerp(56, 34, (f - SA.boyp.a) / (SA.thirty.a - SA.boyp.a))); };
export const worldAt = (f) => { const S = shotAt(f), id = S.id, t = f / 30, n = clockN(f), done = t >= PRESS, up = (x, d = 0.55) => M.easeOut(clamp((t - x) / d)), pulse = 0.5 + 0.5 * Math.cos(2 * Math.PI * (t % 1));
  const open = [0, 0, 0, 0, 0]; if (f >= SA.doors.a) for (const [d, x] of EV.open) open[d] = q(up(x), 3); if (f >= SA.fifth.a) open[2] = q(up(EV.fifth, 1.0), 3);
  const lamp = ['a', 'a', 'a', 'a', 'a']; if (id === 'four') [0, 1, 3, 4].forEach((d, i) => { if (t > w(7) + 0.02 + i * 0.13) lamp[d] = 'g'; }); if (id === 'one') { lamp.fill('g'); lamp[2] = 'r'; } if (done) { [0, 1, 3, 4].forEach((d) => (lamp[d] = 'g')); lamp[2] = t >= EV.fifth - 0.25 ? 'g' : 'r'; }
  const warm = open.reduce((a, b) => a + b, 0) / 5, pr = clamp((t - PRESS + 0.06) / 0.1), btn = done || pr > 0 ? 1 - 0.62 * Math.min(1, pr) : 1, quietT = ['quiet', 'ten', 'nine', 'eight', 'stand', 'life', 'hand'].includes(id);
  return { open, lamp, btn: q(btn, 3), glow: q(done ? Math.max(0, 0.5 - (t - PRESS) * 1.2) : (quietT ? 0.42 : 0.5) + 0.32 * pulse, 2), stand: !['one', 'boyp', 'oldr', 'oldp', 'ladyr', 'ladyp', 'ever', 'you', 'only', 'nine', 'free', 'ten', 'clock', 'oldk', 'life'].includes(id), n, ccol: done ? '#ffd27a' : n <= 10 ? '#ff3b2e' : n <= 30 ? '#ff6a2a' : '#ffb02e', cg: q(done ? 0.3 : 0.4 + 0.6 * pulse, 1), bars: Math.ceil(n / 5),
    lp: warm > 0 ? [0, 1.9, -1.6] : [0, 1.3, 0.35], lc: warm > 0 ? '#ffc676' : '#ff5a3c', li: q(warm > 0 ? 2.2 * warm : done ? 0 : 0.35 + 0.3 * pulse, 2), lglow: id === 'four' || id === 'one' ? 0.42 : 0.16, motes: warm > 0.2 ? 1 : 0 }; };

// ---------- actors ----------
const SC = 1.15;
const card = (T_, key, opts, a) => ({ opts, key: key + JSON.stringify(opts), draw: (p) => { const g = p.g; g.save(); g.translate(300, 975); g.scale(SC, SC); if (key === 'bags') { const s = opts.sq || 0; g.scale(1 + s, 1 - s); T_.zbags2(g); } else T_.zme(g, CHX[key], opts); g.restore(); }, ...a });
const STRAP = { k: [82, 74], h: [40, 48], front: 1 }, BAGA = { k: [112, 100], h: [122, 172] }, BAGUP = { k: [118, 86], h: [112, 118] }, BAGPT = { k: [116, 34], h: [158, 26] }, CANE = { k: [104, 108], h: [100, 168] }, KNEE = { k: [98, 84], h: [60, 104], front: 1 };
const FISTS = { k: [104, 96], h: [58, 96], front: 1 }, PT = { k: [124, 46], h: [176, 30] }, ME = { k: [104, 110], h: [34, 60], front: 1 };
const BASE = {
  hero: () => ({ expr: 'neutral', L: 'hang', R: 'hang' }),
  boy: () => ({ expr: 'neutral', L: STRAP, R: STRAP }),
  lady: () => ({ expr: 'neutral', L: BAGA, R: BAGA, propL: 'bagA', propR: 'bagB' }),
  old: () => ({ expr: 'neutral', L: 'hang', R: CANE, propR: 'cane' }),
  red: () => ({ expr: 'neutral', L: 'hang', R: 'hang' }),
};
export const actorsAt = (f, T_) => { const S = shotAt(f), id = S.id, C = camAt(f), R = people(f), L = lightFor(S, f), out = [], t = f / 30, u = clamp((f - S.a) / (S.b - S.a)), z = (i, d = 0.06) => t >= w(i) - d;
  const sq = (t0, a = 0.05) => { const e = f - F(t0); return e >= 0 && e < 6 ? q(a * (1 - e / 6) * (e % 2 ? -1 : 1), 3) : 0; }, osc = (sp, a, p = 0) => q(a * Math.sin(f * sp + p), a > 3 ? 0 : 1), osc1 = (sp, a, p = 0) => q(a * Math.sin(f * sp + p), 1);
  const act = (k) => { const r = R[k], b = BASE[k](), near = r.x < -0.1 ? 1 : r.x > 0.1 ? -1 : 0, low = { up: -0.9, look: 0 }, sits = r.sit > 0.5, S0 = { ...b, propL: undefined, propR: undefined, L: KNEE, R: KNEE };
    switch (id) {
      case 'hook': return { ...b, ...low, look: near * 0.7, blink: 0, ...{ hero: { expr: 'shock', L: 'cheeks', headTilt: osc(0.12, 3) }, boy: { expr: 'shock' }, lady: { expr: 'nervous' }, old: { expr: 'stern' }, red: { expr: 'nervous' } }[k] };
      case 'press': return k === 'hero' ? { ...b, ...low, expr: 'nervous', R: { k: [96, 110], h: [6, q(78 + 7 * Math.sin(f * 0.5), 0)], front: 1 }, handR: 18, L: 'cheeks', blink: 0 } : { ...b, ...low, expr: 'nervous', look: near };
      case 'one': return { ...b, expr: z(12) ? 'shock' : 'nervous', look: z(12) ? 0 : osc1(0.2, 1.2), blink: 0, L: BAGUP, R: BAGUP, squash: sq(w(12), 0.04) };
      case 'ever': return { ...b, expr: 'gulp', look: 0, blink: 0, squash: sq(w(13), 0.04) };
      case 'boyp': return k === 'boy' ? { ...b, expr: z(21) ? 'angry' : 'think', look: z(21) ? 1.3 : 0, R: z(21) ? PT : STRAP, finger: z(21) ? 1 : 0, blink: 0, squash: sq(w(21)) } : { ...b, expr: 'oops', look: 1 };
      case 'oldr': return k === 'old' ? { ...b, expr: z(24) ? 'shock' : 'bored', look: z(24) ? 0 : -1, blink: 0, squash: sq(w(24)), headTilt: z(24) ? -4 : 0 } : { ...b, look: 1 };
      case 'oldp': return k === 'old' ? { ...b, L: CANE, propL: 'cane', propR: undefined, expr: z(29) ? 'angry' : 'stern', look: z(29) ? 1.3 : 0, R: z(29) ? PT : 'hang', finger: z(29) ? 1 : 0, blink: 0, squash: sq(w(29)) } : { ...b, look: 1 };
      case 'ladyr': return k === 'lady' ? { ...b, expr: z(31) ? 'shock' : 'neutral', look: z(31) ? 0 : -1, blink: 0, L: z(31) ? BAGUP : BAGA, R: z(31) ? BAGUP : BAGA, squash: sq(w(31)) } : { ...b, expr: 'smugsmile', look: 1 };
      case 'ladyp': return { ...b, expr: z(36, 0.1) ? 'angry' : 'stern', look: z(36, 0.1) ? 1.3 : 0, R: z(36, 0.1) ? BAGPT : BAGA, finger: z(36, 0.1) ? 1 : 0, blink: 0, squash: sq(w(36) - 0.1), headTilt: z(36, 0.1) ? 4 : 0 };
      case 'you': return { ...b, expr: z(38) ? 'shock' : 'gulp', look: z(38) ? 0 : -1.2, R: z(38) ? ME : 'hang', blink: 0, squash: sq(w(38), 0.06) };
      case 'thirty': return { ...b, blink: 0, look: osc1(0.5, 1.4, k.length), headTilt: k === 'red' ? 0 : osc(0.45, 5, k.length), ...{ hero: { expr: 'shock', L: 'cheeks', R: 'cheeks' }, boy: { expr: 'angry', L: 'up', R: 'up' }, lady: { expr: 'angry', L: BAGUP, R: BAGUP }, old: { expr: 'angry' }, red: { expr: 'neutral', ...low } }[k] };
      case 'scream': return { ...b, blink: 0, expr: 'angry', look: near * 1.3, headTilt: osc(0.55, 6, k.length), ...{ hero: { look: osc1(0.35, 1.4), L: 'up', R: 'up' }, boy: { R: PT, finger: 1 }, lady: { L: BAGUP, R: BAGUP }, old: { L: { k: [110, 40], h: [120, -40] }, finger: -1 } }[k] };
      case 'only': return k === 'red' ? { ...b, expr: z(47) ? 'think' : 'neutral', up: z(47) ? -0.9 : 0, look: 0, blink: 0, headTilt: z(47) ? 5 : 0 } : { ...b, expr: 'angry', look: osc1(0.4, 1.3), headTilt: osc(0.6, 6), blink: 0, ...(k === 'boy' ? { L: 'up', R: 'up' } : { L: BAGUP, R: BAGUP }) };
      case 'reads': return k === 'red' ? { ...b, expr: 'squint', look: -1.3, up: -0.7, headTilt: -8, L: r.sit > 0.4 ? { k: [110, 90], h: [128, 128] } : 'hang', R: r.sit > 0.4 ? KNEE : 'hang', blink: 0 } : { ...b, expr: 'angry', L: 'up', R: 'up', blink: 0, look: osc1(0.4, 1) };
      case 'lett': return { ...b, expr: z(52) ? 'gulp' : 'squint', look: q(-1.35 + 0.35 * Math.sin((f - S.a) * 0.55), 1), up: -0.7, headTilt: -8, L: { k: [110, 90], h: [128, 128] }, R: KNEE, blink: 0 };
      case 'who': return k === 'red' ? { ...b, expr: z(56) ? 'shock' : 'gulp', look: 0, up: z(55) ? 0.25 : -0.4, L: KNEE, R: z(56) ? 'cheeks' : KNEE, blink: 0, squash: sq(w(56), 0.03) } : { ...b, expr: 'nervous', ...low };
      case 'stays': return { ...b, blink: 0, expr: z(61) ? 'gulp' : 'shock', look: z(61) ? 0 : near * 0.8, up: z(62) ? -0.8 : 0, ...(k === 'old' ? { expr: 'neutral', up: z(61) ? -0.9 : 0 } : k === 'lady' ? { L: BAGUP, R: BAGUP } : k === 'hero' && !z(61) ? { L: 'cheeks' } : {}) };
      case 'oldk': return { ...b, expr: 'neutral', look: q(u < 0.35 ? -1.2 : u < 0.7 ? 1.2 : 0, 1), up: u > 0.7 ? -0.9 : 0, headTilt: q(u < 0.35 ? -3 : u < 0.7 ? 3 : 0, 0) };
      case 'quiet': return k === 'old' ? { ...S0, expr: 'neutral', ...low, headTilt: 3 } : { ...b, expr: k === 'boy' ? 'gulp' : 'tired', ...low, look: near * -0.7, headTilt: q(near * -5, 0) };
      case 'ten': return { ...b, expr: 'tired', ...low, headTilt: q(4 + 2 * u, 0) };
      case 'nine': return k === 'boy' ? { ...b, expr: 'gulp', ...low, blink: 0, headTilt: 4 } : { ...b, expr: 'tired', ...low };
      case 'stand': return k === 'old' ? { ...S0, expr: z(75) ? 'neutral' : 'sigh', look: 0, up: r.sit > 0.6 ? -0.6 : 0, ...(r.sit > 0.7 ? {} : r.sit > 0.15 ? { L: { k: [96, 110], h: [70, 160], front: 1 }, R: 'hang' } : { L: 'hang', R: 'hang' }), headTilt: q(5 * r.sit, 0) } : { ...b, expr: z(75) ? 'oops' : 'tired', ...(z(75) ? { look: near } : low) };
      case 'life': return k === 'old' ? { ...b, propR: undefined, R: 'hang', expr: z(80) ? 'warm' : 'neutral', look: 0, up: z(80) ? 0 : -0.5 } : { ...b, expr: 'nervous', look: near };
      case 'hand': { const a = smo((t - w(82) + 0.05) / 0.62), p = clamp((t - PRESS + 0.06) / 0.1); return k === 'old' ? { ...b, propR: undefined, L: 'hang', R: { k: [q(lerp(98, 92, a), 0), q(lerp(108, 96, a), 0)], h: [q(lerp(80, 4, a), 0), q(lerp(60, 104, a) - 26 * Math.sin(Math.PI * a) + 46 * p, 0)], front: 1 }, handR: 19, expr: 'smile', ...low, up: -0.8 } : { ...b, expr: z(84) ? 'shock' : 'nervous', look: near, up: -0.5, blink: 0 }; }
      case 'peak': return { ...b, propR: undefined, expr: 'sigh', L: 'hang', R: { k: [92, 96], h: [4, 150], front: 1 }, handR: 19, headTilt: q(3 * smo(u), 1), blink: 0, tear: u > 0.4 ? q(clamp((u - 0.4) / 0.6), 2) : 0 };
      case 'free': return { ...b, expr: z(91, 0.1) ? { hero: 'cheer', boy: 'cheer', lady: 'smile', red: 'smile' }[k] : 'shock', look: 0, up: 0.2, blink: 0, ...(k === 'lady' ? { L: BAGUP, R: BAGUP } : {}), squash: sq(w(91), 0.03) };
      case 'nobody': return k === 'old' ? { ...S0, expr: 'proud', look: osc1(0.09, 1), R: { k: [112, 60], h: [q(132 + 16 * Math.sin(f * 0.42), 0), 0] }, blink: 0 } : { ...b, expr: k === 'boy' ? 'gulp' : 'oops', ...low, look: near };
      case 'sit': case 'bags': { const y = r.sit ?? 0; if (k === 'old') return { ...S0, expr: z(98) ? 'oops' : 'neutral', look: id === 'bags' ? (t > EV.bags - 0.3 ? 1.2 : -1) : q(t < w(98) + 0.1 ? -1 : t < w(100) ? -0.8 : 0.9, 1), blink: 0, ...(id === 'bags' && t > EV.bags + 0.25 ? { expr: 'warm' } : {}) };
        const held = k === 'lady' && !(id === 'bags' && t >= EV.bags); return held ? { ...b, expr: 'smile', look: -1, L: id === 'bags' ? BAGA : BAGUP, R: id === 'bags' ? BAGA : BAGUP } : { ...(y > 0.3 || k === 'lady' ? S0 : b), expr: 'smile', look: near * 0.9 }; }
      case 'then': return k === 'old' ? { ...S0, expr: 'proud', look: 0, up: z(105) ? 0.6 : -0.3, tear: q(0.4 + 0.6 * u, 2), blink: 0 } : { ...S0, expr: 'smile', look: near };
      case 'fifth': return { ...S0, expr: t > EV.fifth ? 'shock' : 'smile', look: near * 0.8, up: 0 };
      case 'glow': return { ...S0, expr: { hero: 'cheer', boy: 'laugh', lady: 'beam', old: 'warm', red: 'smile' }[k], look: k === 'old' ? osc1(0.12, 1) : near * 0.8, tear: k === 'old' ? 1 : 0 };
      case 'would': return { ...S0, expr: { hero: z(113) ? 'smile' : 'neutral', boy: 'grin', lady: 'smile', old: 'warm', red: 'smile' }[k], look: z(112) ? 0 : near * 0.6 };
      default: return { ...b, headTilt: osc(0.12, 2) }; } void sits; };
  for (const k of ['hero', 'boy', 'lady', 'old', 'red', 'bags']) { const r = R[k]; if (!r) continue; const yawAbs = Math.atan2(C.pos[0] - r.x, C.pos[2] - r.z), sh = { x: r.x, y: r.y, z: r.z, yawAbs, tint: L.tint, tintMix: 0.35, ground: 0, shadow: true };
    if (r.bag) { out.push(card(T_, 'bags', { sq: r.sq }, { who: 'bags', face: null, s: 0.78, blobW: 1.2, ...sh })); continue; }
    const I = idle(f, { hero: 3, boy: 5, lady: 7, old: 9, red: 2 }[k]), op = { ...act(k), walk: r.walk }; op.headTilt = q(I.headTilt * 0.5 + (op.headTilt || 0), 1); if (op.blink === undefined) op.blink = blinkAt(f, { hero: 5, boy: 3, lady: 6, old: 9, red: 4 }[k]); if (r.sit) op.sit = r.sit;
    for (const n of ['walk', 'propL', 'propR']) if (op[n] === undefined) delete op[n]; for (const n of ['finger', 'tear', 'squash']) if (!op[n]) delete op[n];
    if (r.back) { op.back = 1; op.expr = 'neutral'; op.look = 0; op.blink = 0; delete op.up; delete op.tear; if (r.sit) { op.L = op.R = 'hang'; delete op.propL; delete op.propR; } } else op.back = 0;
    out.push(card(T_, k, op, { who: k, face: faceP(k, r), s: SIZE[k], sx: r.sx, blobW: r.sit > 0.5 ? 1.25 : 1, ...sh })); }
  return out; };
export { WHO };
