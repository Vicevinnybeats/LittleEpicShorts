// The Five, number 3 - "Whose footprints are these?": an invented short mystery, 41 s. Every shot keys on a word number of the voice (times.js: WD).
// Clues, never pointed at before the end: six cups on the table in every shot of the room (one in the colour of each person, and a black one that steams),
// the toes point away from the cabin, the eyes blink once in the dark attic window behind the hero (shot stopf).
import { M, idle, blinkAt, q, clamp, lerp, ramp } from './motion.js';
import { WD, WHO, VDUR } from './times.js';
import { CHX, SIZE } from './chx.js';
import { DU, dims } from './rig.js';
export const FPS = 30, TOTAL = Math.round(VDUR * 30);
const RAD = Math.PI / 180, w = (i) => WD[i][0], F = (t) => Math.round(t * 30);
// ---------- things both files need ----------
export const STEPS = Array.from({ length: 15 }, (_, i) => [(i % 2 ? 1 : -1) * 0.2, 1.96 + i * 0.595, i % 2 ? 1 : -1]);    // x, z, left/right boot
export const CUPS = [[-0.43, 0.15, '#4cc25a'], [-0.31, -0.18, '#8a6a4a'], [-0.07, 0.2, '#ffc02e'], [0.02, -0.2, '#a05ad8'], [0.43, 0.13, '#e02638'], [0.32, -0.2, '#23222e']];   // boy, old man, hero, lady, woman in red - and one more
const TB = [0, -3.0], TY = 0.9, HZ = -2.4, HY = 2.75;
// id, start (s), mode (out / in = camera at the door wall / back = camera at the back wall / hatch = camera in the attic), size, what we see
const PLAN = [
  ['hook', 0, 'out', 'WS', 'five in the doorway, one line of big prints from the door to us; push-in'],
  ['morn', w(6) - 0.05, 'out', 'MCU', 'the hero looks down, eyes wide'],
  ['feet', w(10) - 0.05, 'out', 'CU', '[prints] heel and toe, along the line'],
  ['walk', w(16) - 0.06, 'out', 'MS', 'their backs: the line goes to the dark trees'],
  ['nomiss', w(19) - 0.05, 'back', 'WS', 'inside, all five behind the table; he counts'],
  ['boy', w(25) - 0.1, 'in', 'CU', 'one'],
  ['lady', w(27) - 0.05, 'in', 'CU', 'two'],
  ['old', w(29) - 0.05, 'in', 'CU', 'three'],
  ['red', w(32) - 0.05, 'in', 'CU', 'four'],
  ['me', w(36) - 0.05, 'in', 'MCU', 'five: he points at himself'],
  ['who', w(39) - 0.06, 'out', 'MS', 'he steps off the porch, looks at the line'],
  ['follow', w(42) - 0.05, 'out', 'MCU', 'he walks along the prints; tracking back'],
  ['trees', w(46) - 0.05, 'out', 'MS', 'from behind: towards the dark trees'],
  ['stop', w(51) - 0.2, 'out', 'CU', '[prints] the last print; then bare ground'],
  ['stopf', w(55) - 0.05, 'out', 'MCU', 'he looks left and right: nobody'],
  ['oldlook', w(56) - 0.05, 'out', 'MS', 'the old man bends over the prints'],
  ['white', w(63) - 0.05, 'out', 'CU', 'the colour leaves his face; push-in'],
  ['nobody', w(68) - 0.05, 'out', 'MCU', 'he shakes his head'],
  ['walkin', w(71) - 0.05, 'out', 'MS', 'the night before: a dark man at the trees, walking backwards'],
  ['backw', w(74) - 0.1, 'out', 'WS', 'he backs in at the door; the prints lie in front of him'],
  ['still', w(75) - 0.06, 'out', 'MCU', 'the hero understands, and turns round to the cabin'],
  ['beds', w(81) - 0.05, 'in', 'CU', 'his face under the bed'],
  ['door', w(86) - 0.05, 'back', 'MS', 'he looks behind the door'],
  ['nob', w(91) - 0.05, 'in', 'MCU', 'nobody; he breathes out'],
  ['table', w(92) - 0.05, 'back', 'MS', 'he sees the table'],
  ['five', w(97) - 0.05, 'back', 'WS', 'five people'],
  ['six', w(99) - 0.05, 'back', 'CU', '[cups] along the six cups'],
  ['one', w(102) - 0.05, 'back', 'CU', '[cups] the black one; steam'],
  ['hot', w(106) - 0.05, 'back', 'MCU', 'he feels the heat'],
  ['moves', w(109) - 0.05, 'back', 'MS', 'dust falls; all eyes go up'],
  ['above', w(113) - 0.05, 'hatch', 'WS', 'seen from the hatch: five faces look up at us'],
  ['up', w(116) - 0.08, 'in', 'CU', '[hatch] open and dark; two eyes blink; push-in to the first picture'],
];
export const SHOTS = PLAN.map(([id, t, mode, size, move], i, A) => ({ id, mode, size, move, a: F(t), b: i + 1 < A.length ? F(A[i + 1][1]) - 1 : TOTAL - 1 }));
export const shotAt = (f) => SHOTS.find((S) => f >= S.a && f <= S.b) || SHOTS[SHOTS.length - 1];
const SA = Object.fromEntries(SHOTS.map((S) => [S.id, S]));
export const CUTS = SHOTS.map((S) => ({ id: S.id, a: S.a, b: S.b, size: S.size, cell: S.move }));
export const EV = { lid: w(112) - 0.05, open: w(118) + 0.05, blinks: [w(118) + 0.75, w(118) + 1.3] };

// ---------- light ----------
const DAY = { az: 48, el: 40, sky: '#e4eefc', ground: '#a4b4d0', hemi: 1.45, sun: '#fff0d4', sunI: 1.55, fog: '#a9c0dc', fogNear: 13, fogFar: 62, skyTop: '#6d9bcc', skyHor: '#c6daee', sat: 1.12, vig: 0.26, shadowExt: 9, tint: '#ffffff', waterDeep: '#000000', waterShal: '#000000', glint: '#000000' };
const LT = { day: DAY, wood: { ...DAY, sky: '#cddcf2', hemi: 1.32, sunI: 1.15, fog: '#7f9abb', vig: 0.32, tint: '#f0f4ff' },
  night: { ...DAY, az: 60, el: 46, sky: '#7c96dc', ground: '#38488a', hemi: 1.05, sun: '#b4ccff', sunI: 1.0, fog: '#1c2c5c', fogNear: 8, fogFar: 46, skyTop: '#0a1434', skyHor: '#263e7c', vig: 0.4, tint: '#ffffff' },
  room: { ...DAY, az: 70, el: 60, sky: '#fff0dc', ground: '#a88478', hemi: 1.4, sun: '#ffe6c0', sunI: 0.8, vig: 0.28, shadowExt: 5 },
  dim: { ...DAY, az: 70, el: 60, sky: '#c4cef0', ground: '#6e6488', hemi: 1.2, sun: '#cad8ff', sunI: 0.6, vig: 0.42, shadowExt: 5, tint: '#dfe6fb' },
  dark: { ...DAY, az: 70, el: 60, sky: '#9cacdf', ground: '#4c4a76', hemi: 1.05, sun: '#b4c4f6', sunI: 0.5, vig: 0.5, shadowExt: 5, tint: '#c8d2f2' } };
const LK = { trees: 'wood', stopf: 'wood', oldlook: 'wood', white: 'wood', nobody: 'wood', still: 'wood', stop: 'wood', walkin: 'night', backw: 'night', beds: 'dim', door: 'dim', nob: 'dim', table: 'dim', five: 'dim', six: 'dim', one: 'dim', hot: 'dim', moves: 'dark', above: 'dark', up: 'dark' };
export const lightFor = (S) => { const L = LT[LK[S.id] || (S.mode === 'out' ? 'day' : 'room')]; return S.mode === 'back' ? { ...L, az: -60 } : L; };

// ---------- who stands where ----------
export const HEAD_TOP = 172 * DU, CHIN = 70 * DU;
const FHU = Object.fromEntries(Object.keys(CHX).map((k) => [k, -(dims(CHX[k], 'stand').hcy + 30) * DU]));
const PORCH = { hero: [0.02, 0.8], boy: [-0.66, 1.2], lady: [0.74, 1.12], old: [-0.52, 0.34], red: [0.5, 0.3] };
const ROUND = { hero: [0, -1.7], boy: [-0.5, -2.2], lady: [0.66, -1.85], old: [-0.6, -1.3], red: [0.4, -1.15] };        // behind the table, seen from the back wall
const FAR = { hero: [0, -3.95], boy: [-0.6, -3.8], lady: [0.68, -3.85], old: [-0.5, -4.35], red: [0.46, -4.4] };             // at the other side of the table, seen from the hatch
const ONE = [0, -1.45];
const steps = (f, k = 0.42, a = 0.03) => a * Math.abs(Math.sin(f * k)), ph = (f, k = 0.042) => q((f * k) % 1, 1);
const smo = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
// people(f): who is there now -> { x, z, y, back, sx, walk, lean, roll }
const people = (f) => { const S = shotAt(f), id = S.id, u = (f - S.a) / Math.max(1, S.b - S.a), t = f / 30, R = {}, y0 = (p) => (S.mode !== 'out' ? 0.12 : p[1] < 1.62 && Math.abs(p[0]) < 1.7 ? 0.12 : 0), put = (k, p, o = {}) => (R[k] = { x: p[0], z: p[1], sx: 1, ...o, y: y0(p) + (o.y || 0) }), all = (P, o = {}) => Object.keys(P).forEach((k) => put(k, P[k], o));
  const turn = (t0, n = 10) => { const k = M.smooth(ramp(f, F(t0), F(t0) + n)), c = Math.cos(Math.PI * k); return { back: c > 0 ? 0 : 1, sx: Math.max(0.06, Math.abs(c)) }; };
  switch (id) {
    case 'hook': case 'morn': all(PORCH); break;
    case 'walk': put('hero', [-0.42, 1.15], { back: 1 }); put('boy', [-1.02, 1.3], { back: 1 }); put('lady', [0.62, 1.4], { back: 1 }); break;
    case 'nomiss': case 'five': case 'six': case 'moves': all(ROUND); if (id === 'five') put('hero', [0, -1.8]); break;
    case 'boy': case 'lady': case 'old': case 'red': put(id, ONE); break;
    case 'me': put('hero', ONE); put('old', [-0.72, -2.05]); put('red', [0.68, -2.1]); break;
    case 'who': { const k = smo(u * 1.5); all({ boy: PORCH.boy, old: PORCH.old, red: PORCH.red, lady: [0.98, 0.9] }); put('hero', [lerp(0.2, 0.62, k), lerp(1.75, 2.6, k)], { y: k < 1 ? steps(f) : 0, walk: k < 1 ? ph(f) : undefined }); break; }
    case 'follow': put('hero', [0.7, lerp(3.2, 5.0, u)], { y: steps(f), walk: ph(f) }); put('boy', [-0.75, lerp(2.0, 3.6, u)], { y: steps(f + 4, 0.5), walk: ph(f + 9, 0.05) }); put('lady', [0.9, 1.3]); put('red', [-0.35, 0.7]); break;
    case 'trees': put('hero', [0.62, lerp(6.3, 7.9, u)], { back: 1, y: steps(f), walk: ph(f) }); break;
    case 'stopf': put('hero', [0.62, 10.0]); break;
    case 'oldlook': { const k = smo(u * 2); put('old', [-0.52, lerp(9.0, 9.7, k)], { y: k < 1 ? steps(f, 0.34, 0.02) : 0, walk: k < 1 ? ph(f, 0.036) : undefined }); put('hero', [0.5, 9.1]); break; }
    case 'white': case 'nobody': put('old', [-0.52, 9.7]); if (id === 'nobody') put('hero', [0.34, 9.2]); if (id === 'white') R.old.x += 0.006 * Math.sin(f * 2.1); break;
    case 'walkin': put('man', [0, lerp(9.9, 8.4, u)], { y: steps(f, 0.3, 0.025), walk: ph(f, 0.034) }); break;
    case 'backw': put('man', [0, lerp(4.0, -0.5, u ** 0.9)], { y: steps(f, 0.36, 0.025), walk: ph(f, 0.04) }); break;
    case 'still': put('hero', [0.3, 4.6], turn(w(78))); put('old', [-0.62, 4.0], turn(w(78) + 0.12)); break;
    case 'beds': put('hero', [-1.0, -2.95], {}); break;
    case 'door': put('hero', [0.95, lerp(-1.9, -1.72, smo(u * 2))]); break;
    case 'nob': put('hero', ONE); put('boy', [-0.72, -1.9]); put('red', [0.7, -2.0]); break;
    case 'table': put('hero', [0, -1.85]); break;
    case 'hot': put('hero', [0.03, -2.12]); put('lady', [0.75, -1.4]); put('old', [-0.62, -1.35]); break;
    case 'above': all(FAR, { lean: -20 }); break; }
  Object.keys(R).forEach((k) => { R[k].y += 0.006 * Math.sin(2 * Math.PI * (f / 78 + { hero: 0, boy: 0.3, lady: 0.55, old: 0.8, red: 0.15, man: 0.4 }[k])); }); void t; return R; };
export const faceOf = (a) => a.face;
const BEDH = 0.36;                                                                      // his head hangs in sideways under the bed
const faceP = (k, r, f) => { const h = FHU[k] * SIZE[k], l = (r.lean || 0) * RAD; if (shotAt(f).id === 'beds') return [-1.0, BEDH, -2.95]; return [r.x, r.y + h * Math.cos(l), r.z + h * Math.sin(l)]; };
const facesAt = (f) => { const R = people(f), o = {}; for (const k in R) o[k] = faceP(k, R[k], f); return o; };
export const MAIN = { feet: null, stop: null, six: null, one: null, up: null, boy: 'boy', lady: 'lady', old: 'old', red: 'red', oldlook: 'old', white: 'old', nobody: 'old', walkin: 'man', backw: 'man' };
export const mainOf = (f) => { const S = shotAt(f); return S.id in MAIN ? MAIN[S.id] : 'hero'; };

// ---------- cameras ----------
const orb = (P, az, el, d) => [P[0] + d * Math.cos(el * RAD) * Math.sin(az * RAD), P[1] + d * Math.sin(el * RAD), P[2] + d * Math.cos(el * RAD) * Math.cos(az * RAD)];
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const burst = (f, t0, df, tEnd, cr = 0.2) => { const x = f / 30 - t0; if (x <= 0) return 0; if (x < df) return (1 - cr) * M.smooth(x / df); return 1 - cr + cr * clamp((x - df) / Math.max(0.1, tEnd - t0 - df)); };
// around a face: A/B = [az, el, d, fov, fx, face y]; fixed: a/b = [pos, look, fov]. t = when the fast part starts, df = how long, dr = share of the slow drift
const cup = (i, dx = 0, dy = 0.08, dz = 0) => [TB[0] + CUPS[i][0] + dx, TY + dy, TB[1] + CUPS[i][1] + dz];
const CAM = {
  hook: { a: [[0.3, 3.0, 6.9], [0, 0.62, 1.6], 47], b: [[-0.08, 2.75, 6.15], [0, 0.66, 1.4], 47], t: w(3), df: 0.7, dr: 0.5 },
  morn: { A: [14, 2, 1.9, 48, 0, 0.42], B: [2, -2, 1.45, 48, 0, 0.42], t: w(8), df: 0.35, dr: 0.45 },
  feet: { a: [[0.62, 1.55, 6.15], [0.02, 0, 4.7], 46], b: [[0.4, 1.35, 4.35], [0.0, 0, 3.0], 46], t: w(12) - 0.1, df: 0.7, dr: 0.6 },
  walk: { a: [[-0.2, 2.3, -1.2], [-0.4, 1.3, 1.15], 50], b: [[-0.1, 2.45, -1.0], [-0.36, 1.3, 1.15], 50], t: w(17), df: 0.5, dr: 0.5 },
  nomiss: { a: [[0.3, 1.72, -6.5], [0, 1.25, -2], 48], b: [[-0.08, 1.66, -5.95], [0, 1.25, -2], 48], t: w(20), df: 0.5, dr: 0.5 },
  boy: { A: [14, 13, 1.9, 48, 0, 0.42], B: [6, 12, 1.65, 48, 0, 0.42], t: w(26), df: 0.25, dr: 0.5 },
  lady: { A: [-16, 12, 1.95, 48, 0, 0.4], B: [-8, 11, 1.7, 48, 0, 0.4], t: w(28), df: 0.3, dr: 0.5 },
  old: { A: [16, 12, 1.95, 48, 0, 0.42], B: [8, 11, 1.7, 48, 0, 0.42], t: w(30), df: 0.3, dr: 0.5 },
  red: { A: [-14, 12, 1.95, 48, 0, 0.4], B: [-6, 11, 1.65, 48, 0, 0.4], t: w(34) - 0.1, df: 0.4, dr: 0.5 },
  me: { A: [10, 11, 1.85, 48, 0, 0.42], B: [-6, 10, 2.15, 50, 0, 0.42], t: w(38) - 0.12, df: 0.4, dr: 0.4 },
  who: { A: [-16, 12, 3.1, 48, 0, 0.36], B: [-6, 14, 2.6, 48, 0, 0.36], t: w(40), df: 0.5, dr: 0.5, track: 1 },
  follow: { A: [-14, 13, 2.4, 48, 0.04, 0.38], B: [-4, 12, 2.1, 48, 0.04, 0.38], t: w(44), df: 0.5, dr: 0.6, track: 1 },
  trees: { A: [176, 16, 2.5, 52, 0.06, 0.42], B: [184, 14, 2.3, 52, 0.06, 0.42], t: w(48), df: 0.5, dr: 0.5, track: 1 },
  stop: { a: [[0.5, 1.75, 6.9], [0, 0, 8.4], 48], b: [[0.35, 1.7, 8.55], [0, 0, 10.2], 48], t: w(52) - 0.1, df: 0.6, dr: 0.4 },
  stopf: { A: [16, 6, 2.1, 50, 0, 0.42], B: [4, 8, 1.8, 50, 0, 0.42], t: w(54), df: 0.4, dr: 0.5 },
  oldlook: { A: [18, 14, 2.6, 50, 0, 0.38], B: [6, 16, 2.1, 50, 0, 0.38], t: w(60), df: 0.5, dr: 0.5, track: 1 },
  white: { A: [6, 4, 1.8, 48, 0, 0.42], B: [0, 0, 1.1, 48, 0, 0.44], t: w(66) - 0.1, df: 0.8, dr: 0.45 },
  nobody: { A: [-12, 4, 1.9, 48, 0, 0.42], B: [-4, 3, 1.6, 48, 0, 0.42], t: w(69), df: 0.4, dr: 0.5 },
  walkin: { A: [10, 6, 2.7, 48, 0, 0.4], B: [2, 8, 3.0, 48, 0, 0.4], t: w(72), df: 0.5, dr: 0.6, track: 1 },
  backw: { a: [[0.35, 1.9, 7.6], [0, 1.1, 2.4], 47], b: [[0.05, 2.0, 6.2], [0, 1.05, 1.0], 47], t: w(74), df: 0.8, dr: 0.5 },
  still: { A: [10, 6, 2.0, 50, 0.02, 0.42], B: [-4, 7, 2.4, 50, 0.02, 0.42], t: w(78) - 0.05, df: 0.5, dr: 0.4 },
  beds: { a: [[-2.45, 0.2, -3.2], [-1.0, 0.36, -2.95], 56], b: [[-2.25, 0.2, -3.1], [-1.0, 0.36, -2.95], 56], t: w(84), df: 0.4, dr: 0.5 },
  door: { a: [[-0.75, 1.62, -5.5], [0.8, 1.3, -1.6], 46], b: [[-0.5, 1.55, -5.1], [0.92, 1.3, -1.6], 46], t: w(88), df: 0.5, dr: 0.5 },
  nob: { A: [-10, 11, 1.8, 48, 0, 0.42], B: [4, 10, 1.6, 48, 0, 0.42], t: w(91) + 0.1, df: 0.4, dr: 0.5 },
  table: { a: [[0.45, 1.75, -5.1], [0, 1.28, -2.2], 48], b: [[0.05, 1.62, -4.75], [0, 1.26, -2.2], 48], t: w(94), df: 0.5, dr: 0.45 },
  five: { a: [[-0.25, 1.72, -6.2], [0, 1.25, -2], 48], b: [[0.1, 1.66, -5.95], [0, 1.25, -2], 48], t: w(98), df: 0.4, dr: 0.6 },
  six: { a: [[0.12, 2.2, -5.5], [0, 1.3, -2.95], 50], b: [[-0.1, 2.25, -5.05], [0, 1.2, -3.0], 52], t: w(100) - 0.1, df: 0.6, dr: 0.2 },
  one: { a: [[0.75, 1.42, -3.95], cup(5, 0, 0.08), 42], b: [[0.55, 1.25, -3.75], cup(5, 0, 0.08), 42], t: w(104), df: 0.5, dr: 0.5 },
  hot: { a: [[0.25, 1.66, -4.85], [0.1, 1.28, -2.2], 46], b: [[0.15, 1.56, -4.5], [0.08, 1.3, -2.2], 46], t: w(108) - 0.05, df: 0.35, dr: 0.45 },
  moves: { a: [[-0.3, 1.5, -6.3], [0, 1.4, -2], 52], b: [[0.05, 1.42, -5.75], [0, 1.5, -2], 52], t: w(112), df: 0.4, dr: 0.45 },
  above: { a: [[0.12, 3.25, -1.45], [0, 1.08, -3.55], 56], b: [[0, 3.0, -1.75], [0, 1.1, -3.6], 56], t: w(114), df: 0.6, dr: 0.5 },
  up: { a: [[0.14, 0.85, -1.5], [0.04, HY, HZ + 0.02], 64], b: [[0, 0.95, -1.75], [0, HY, HZ - 0.02], 50], t: w(118), df: 1.2, dr: 0.45, cr: 0.35 },
};
const HALF = 128 * DU;
const aim = (c, P, fx, fy, asp, half) => { const th = Math.tan(c.fov / 2 * RAD); let v = c.pos.map((x, i) => x - P[i]), d = Math.hypot(...v); const dmin = Math.max(HEAD_TOP / ((fy - 0.02) * 2 * th), half / (0.95 * (1 - 2 * Math.abs(fx)) * th * asp)); if (d < dmin) { v = v.map((x) => x * dmin / d); d = dmin; }
  const pos = P.map((x, i) => x + v[i]), rn = Math.hypot(v[0], v[2]) || 1, sx = -fx * 2 * d * th * asp, up = Math.cos(Math.asin(clamp(v[1] / d, -1, 1))); return { ...c, pos, look: [P[0] + v[2] / rn * sx, P[1] - d * (1 - 2 * fy) * th / up, P[2] - v[0] / rn * sx] }; };
export const camAt = (f) => { const S = shotAt(f), c = CAM[S.id], k = c.dr * M.smooth(clamp((f - S.a) / Math.max(1, F(c.t) - S.a))) + (1 - c.dr) * burst(f, c.t, c.df, (S.b + 1) / 30, c.cr ?? 0.14); let o;
  if (c.a) o = { pos: c.a[0].map((v, i) => lerp(v, c.b[0][i], k)), look: c.a[1].map((v, i) => lerp(v, c.b[1][i], k)), fov: lerp(c.a[2], c.b[2], k) };
  else { const wh = mainOf(f), mid = [...facesAt(c.track ? f : S.a)[wh]]; if (c.track) mid[1] = FHU[wh] * SIZE[wh] + (S.id === 'who' ? 0.06 : 0);
    const p = c.A.map((v, i) => (i === 2 ? v * (c.B[i] / v) ** k : lerp(v, c.B[i], k))); o = aim({ pos: orb(mid, p[0], p[1], p[2]), fov: p[3] }, mid, p[4], p[5], 0.5625, HALF); }
  const shake = (t, a, n = 9) => { const d = f - F(t); return d >= 0 && d < n ? a * (1 - d / n) * (d % 2 ? -1 : 1) : 0; };
  o.roll = ({ morn: 2, stopf: -2, white: 2, still: 2, beds: -5, hot: -2, moves: 2 }[S.id] || 0) * k + shake(w(38), 0.5) + shake(w(74), 0.6) + shake(w(80), 0.7) + shake(w(101), 0.6) + shake(EV.lid + 0.05, 0.9, 12) + shake(w(18), 0.4); o.flash = 0; if (o.pos[1] < 0.2) o.pos[1] = 0.2; return o; };
export const holeAt = () => null;
export const dofAt = (f) => { const S = shotAt(f), C = camAt(f), m = mainOf(f), P = m ? facesAt(f)[m] : C.look, soft = ['morn', 'boy', 'old', 'red', 'lady', 'me', 'white', 'nobody', 'stopf', 'one'].includes(S.id); return { focus: dist(C.pos, P), cinf: soft ? 2.6 : 0, near: 0.2 }; };

// ---------- what the world does ----------
export const worldAt = (f) => { const S = shotAt(f), id = S.id, u = (f - S.a) / Math.max(1, S.b - S.a), t = f / 30, at = (x) => S.a >= SA[x].a, night = id === 'walkin' || id === 'backw';
  const W = { mode: S.mode, door: -98, set: id !== 'walk', win: !night, steps: 0, own: 0, lamp: S.mode === 'out' ? (night ? 0 : 1.2) : at('moves') ? 0.8 : at('beds') ? 1.4 : 2.0, snow: S.mode === 'out', steam: id === 'hot' ? 0.75 : at('one') ? 1 : 0.45, lid: 0, lidR: 0, dust: null, eyes: null };
  if (night) W.steps = people(f).man.z + 0.12;
  if (['who', 'follow'].includes(id)) W.own = people(f).hero.z - 0.35; if (['stopf', 'oldlook', 'white', 'nobody', 'stop'].includes(id)) W.own = 9.6; if (id === 'still') W.own = 9.6;
  if (id === 'door') W.door = lerp(-104, -82, smo(u * 2));
  const L = M.easeOut(ramp(f, F(EV.lid), F(EV.lid) + 9)); if (id === 'moves') { W.lid = 0.14 * L; W.dust = F(EV.lid) - 2; } if (id === 'above') W.lid = 1; if (id === 'up') { W.lid = 0.8; W.dust = S.a - 20; W.fine = 1; }
  const shut = (x, n = 4) => clamp(Math.abs(f - F(x)) / n - 0.15);
  if (id === 'up') { const o = M.smooth(ramp(f, F(EV.open), F(EV.open) + 9)); W.eyes = { p: [0, HY + 0.42, HZ - 0.12], s: 0.52, open: q(Math.min(o, ...EV.blinks.map((x) => shut(x))), 2), look: 0, up: 0 }; }
  if (id === 'stopf') { const b = S.a + 15; W.eyes = { p: [0.02, 3.6, 0.23], s: 0.42, open: q(0.8 * Math.min(1, clamp(Math.abs(f - b) / 4)), 2), look: 0, up: 0.6, dim: 0.42 }; }
  return W; };

// ---------- actors ----------
const SC = 1.15, hx = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), mixC = (a, b, k) => '#' + hx(a).map((v, i) => Math.round(lerp(v, hx(b)[i], k)).toString(16).padStart(2, '0')).join('');
const pale = (c, k) => (k ? { ...c, skin: mixC(c.skin, '#eef3f6', k), nose: mixC(c.nose, '#d4dde6', k), blush: mixC(c.blush, '#e4eaf0', k), freck: mixC(c.freck, '#c8d0dc', k) } : c);
const card = (T_, key, opts, a) => ({ opts, key: key + JSON.stringify(opts), draw: (p) => { const g = p.g; g.save(); g.translate(300, 975); g.scale(SC, SC); T_.zme(g, pale(CHX[key], opts.pale || 0), opts); g.restore(); }, ...a });
const STRAP = { k: [82, 74], h: [40, 48], front: 1 }, BAGA = { k: [108, 100], h: [118, 176] }, CANE = { k: [104, 108], h: [100, 168] };
const BASE = {
  boy: () => ({ expr: 'smile', L: STRAP, R: STRAP }),
  lady: () => ({ expr: 'smile', L: BAGA, R: BAGA, propL: 'bagA', propR: 'bagB' }),
  old: () => ({ expr: 'neutral', L: 'hang', R: CANE, propR: 'cane' }),
  red: () => ({ expr: 'neutral', L: 'hang', R: 'hang' }),
  man: () => ({ expr: 'neutral', L: 'hang', R: 'hang', look: 0, blink: 0 }),
};
export const actorsAt = (f, T_) => { const S = shotAt(f), id = S.id, C = camAt(f), R = people(f), L = lightFor(S), out = [], u = clamp((f - S.a) / (S.b - S.a)), z = (i, d = 0.06) => f / 30 >= w(i) - d;
  const sq = (t0, a = 0.05) => { const e = f - F(t0); return e >= 0 && e < 6 ? q(a * (1 - e / 6) * (e % 2 ? -1 : 1), 3) : 0; };
  const sway = q(1.4 * Math.sin((f - S.a) * 0.24), 1);
  // ---- the hero, shot by shot ----
  const hero = () => { switch (id) {
    case 'hook': return { expr: 'shock', up: -0.95, look: 0, L: z(4) ? 'cheeks' : 'hang', R: 'hang', headTilt: q(3 * Math.sin(f * 0.12), 0), blink: 0, squash: sq(w(4), 0.03) };
    case 'morn': return { expr: z(9) ? 'shock' : 'nervous', up: -0.95, look: 0, L: z(9) ? 'cheeks' : 'chin', R: z(9) ? 'cheeks' : 'hang', blink: 0, squash: sq(w(9), 0.04) };
    case 'walk': return { L: 'hang', R: z(17) ? { k: [112, 40], h: [178, q(-6 + 4 * Math.sin(f * 0.5), 0)] } : 'hang', finger: z(17) ? 1 : 0, headTilt: 3 };
    case 'nomiss': { const s = z(23) ? q(Math.sin((f - F(w(23))) * 0.45), 1) : 0; return { expr: z(23) ? 'think' : 'nervous', look: z(23) ? s * 1.5 : sway, up: 0, L: 'hang', R: z(22) ? { k: [116, 62], h: [q(120 + 30 * s, 0), -20] } : 'chin', finger: z(22) ? 1 : 0, blink: 0 }; }
    case 'me': return { expr: z(38) ? 'shock' : 'smile', look: 0, L: 'hang', R: z(38) ? { k: [120, 60], h: [130, -30] } : { k: [104, 110], h: [34, 60], front: 1 }, blink: 0, squash: sq(w(38), 0.05) };
    case 'who': return { expr: z(41) ? 'oops' : 'think', up: -0.9, look: -1, L: 'hang', R: z(41) ? 'shrug' : 'chin', headTilt: z(41) ? 6 : 0 };
    case 'follow': return { expr: 'think', up: -0.8, look: -1.2, L: { k: [104, 80], h: [120, 40] }, finger: -1, R: 'hang', headTilt: -4 };
    case 'trees': return { L: 'hang', R: 'hang', headTilt: q(3 * Math.sin(f * 0.15), 0) };
    case 'stopf': return { expr: z(55) ? 'gulp' : 'nervous', look: z(55, -0.35) ? sway : 0, up: 0, L: z(55) ? 'shrug' : 'hang', R: z(55) ? 'shrug' : 'hang', blink: 0, squash: sq(w(55), 0.04) };
    case 'oldlook': return { expr: 'think', look: -1.5, up: -0.3, L: 'hang', R: 'chin' };
    case 'nobody': return { expr: 'nervous', look: -1.5, L: 'hang', R: 'hang', blink: 0 };
    case 'still': return { expr: z(77) ? 'shock' : 'gulp', look: 0, L: z(77) ? 'cheeks' : 'hang', R: 'hang', blink: 0, squash: sq(w(77), 0.03) };
    case 'beds': return { expr: z(85) ? 'gulp' : 'nervous', look: sway, up: 0, L: 'hang', R: 'hang', blink: 0 };
    case 'door': return { expr: z(90) ? 'gulp' : 'nervous', look: z(88) ? -1.5 : 0, L: { k: [120, 70], h: [150, 60] }, R: 'hang', headTilt: -5, blink: 0 };
    case 'nob': return { expr: 'sigh', look: 0, L: 'hang', R: 'brow', headTilt: 5, squash: sq(w(91), 0.04) };
    case 'table': return { expr: z(96) ? 'shock' : 'nervous', up: z(94) ? -0.95 : 0, look: z(94) ? 0 : -1.4, L: 'hang', R: z(96) ? 'cheeks' : 'chin', blink: 0, squash: sq(w(96), 0.04) };
    case 'five': return { expr: 'nervous', look: sway, L: 'hang', R: { k: [116, 62], h: [q(110 + 40 * Math.sin(f * 0.5), 0), -20] }, finger: 1, blink: 0 };
    case 'six': return { expr: z(101) ? 'shock' : 'nervous', up: -0.95, look: 0, L: z(101) ? 'cheeks' : 'hang', R: z(101) ? 'cheeks' : 'hang', blink: 0 };
    case 'hot': return { expr: z(108) ? 'shock' : 'gulp', up: z(108) ? 0 : -0.95, look: z(108) ? 0 : -0.8, L: z(108) ? { k: [112, 60], h: [120, -30] } : { k: [96, 120], h: [70, 148], front: 1 }, R: z(108) ? 'cheeks' : 'hang', blink: 0, squash: sq(w(108), 0.05) };
    case 'moves': return { expr: z(112) ? 'shock' : 'nervous', up: z(111) ? 0.95 : -0.5, look: z(112) ? 0 : sway, L: z(112) ? 'cheeks' : 'hang', R: z(112) ? 'cheeks' : 'hang', blink: 0, squash: sq(w(112), 0.04) };
    case 'above': return { expr: 'shock', up: 0.95, look: 0, L: 'cheeks', R: 'cheeks', blink: 0, squash: q(0.01 * Math.sin(f * 1.6), 3) };
    default: return { expr: 'neutral', L: 'hang', R: 'hang' }; } };
  const other = (k) => { const o = BASE[k](), n2 = Math.floor(f / 2) * 2, near = { boy: 1, old: 1, lady: -1, red: -1 }[k]; switch (id) {
    case 'hook': return { ...o, expr: { boy: 'shock', lady: 'shock', old: 'stern', red: 'nervous' }[k], up: -0.95, look: near * 0.5, blink: 0 };
    case 'morn': case 'who': return { ...o, expr: 'nervous', up: -0.9, look: near };
    case 'nomiss': return { ...o, expr: k === 'old' ? 'stern' : 'neutral', look: q(near * 1.4 * Math.sin((f - S.a) * 0.13 + 1), 1) };
    case 'boy': return { ...o, blink: 0, expr: 'grin', look: 0, headTilt: 4 }; case 'lady': return { ...o, blink: 0, expr: 'smile', look: 0 }; case 'old': return { ...o, expr: 'bored', look: z(31) ? 0 : -0.8 }; case 'red': return { ...o, blink: 0, expr: 'neutral', look: z(34) ? 0 : 1.2 };
    case 'me': return { ...o, look: near }; case 'follow': return { ...o, expr: 'oops', up: -0.6 };
    case 'oldlook': return { ...o, expr: z(60) ? 'squint' : 'stern', up: -0.95, look: 0, headTilt: q(z(60) ? 5 : 0, 0), blink: 0 };
    case 'white': { const p = q(M.smooth(ramp(f, F(w(65)), F(w(67)) + 4)), 1); return { ...o, expr: p > 0.4 ? 'shock' : 'squint', up: p > 0.4 ? 0 : -0.9, look: 0, pale: q(p * 0.95, 1), blink: 0, L: p > 0.6 ? 'cheeks' : 'hang' }; }
    case 'nobody': return { ...o, expr: 'gulp', pale: 0.8, look: q(1.2 * Math.sin((f - S.a) * 0.42), 1), headTilt: q(6 * Math.sin((f - S.a) * 0.42), 0), L: { k: [112, 70], h: [q(124 + 14 * Math.sin((f - S.a) * 0.42), 0), 0] }, finger: -1, blink: 0 };
    case 'still': return { ...o, expr: 'nervous', pale: 0.8, look: 0, blink: 0 }; case 'nob': return { ...o, expr: k === 'boy' ? 'oops' : 'neutral', look: near * 0.8 };
    case 'five': case 'six': return { ...o, expr: k === 'old' ? 'stern' : 'nervous', up: -0.8, look: near }; case 'hot': return { ...o, expr: 'nervous', up: -0.7, look: near, blink: 0 };
    case 'moves': return { ...o, expr: z(112) ? 'shock' : k === 'old' ? 'stern' : 'nervous', up: z(112, -0.08) ? 0.95 : -0.4, look: z(112) ? 0 : near, blink: 0 };
    case 'above': return { ...o, expr: k === 'red' ? 'gulp' : 'shock', up: 0.95, look: near * 0.3, blink: 0 };
    default: void n2; return o; } };
  const yawTo = (p) => Math.atan2(C.pos[0] - p[0], C.pos[2] - p[2]);
  for (const k of ['hero', 'boy', 'lady', 'old', 'red', 'man']) { const r = R[k]; if (!r) continue; const I = idle(f, { hero: 3, boy: 5, lady: 7, old: 9, red: 2, man: 4 }[k]), h = k === 'hero', o = h ? hero() : other(k), s = SIZE[k], face = faceP(k, r, f);
    const op = { ...o, walk: r.walk, headTilt: q(I.headTilt * 0.5 + (o.headTilt || 0), 1) }; if (op.blink === undefined) op.blink = blinkAt(f, { hero: 5, boy: 3, lady: 6, old: 9, red: 4, man: 2 }[k]); if (op.walk === undefined) delete op.walk; if (!op.finger) delete op.finger;
    if (r.back) { op.back = 1; op.expr = 'neutral'; op.look = 0; op.blink = 0; delete op.up; } else op.back = 0;
    const a = { who: k, face, x: r.x, y: r.y, z: r.z, s, sx: r.sx, yawAbs: yawTo([r.x, 0, r.z]), tint: L.tint, tintMix: 0.35, ground: r.y > 0.05 ? 0.12 : 0, shadow: true };
    if (r.lean) a.pitch = r.lean * RAD;
    if (id === 'beds') { const h_ = FHU.hero, ro = 62 * RAD; a.roll = ro; a.yawAbs = yawTo(face); const yw = a.yawAbs, rgt = [Math.cos(yw), 0, -Math.sin(yw)]; const off = -Math.sin(ro) * h_; a.x = face[0] - rgt[0] * off; a.z = face[2] - rgt[2] * off; a.y = face[1] - Math.cos(ro) * h_; a.ground = null; }
    out.push(card(T_, k, op, a)); }
  return out; };
export { WHO };
