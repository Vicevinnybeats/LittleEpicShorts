// Day 5 - Michael Packard in the humpback's mouth (true story, Cape Cod 2021), ~54 s. Zelva-kit look on the Ricks Clips engine. 30 fps.
// Every shot keys on the start of a phrase in the voice (times.js). Hard cuts, camera = HOLD -> ONE FAST MOVE -> HOLD, a person centred in every shot.
import { M, idle, blinkAt, q, clamp, lerp, lerp3, ramp } from './motion.js';
import { TM, EV, VDUR } from './times.js';
import { CHX } from './chx.js';
import { DU, dims, armMix } from './rig.js';
export const FPS = 30, TOTAL = Math.round(VDUR * 30);
export const MO = [0, 0, 0], UW = [3000, 0, 0], DP = [-3000, 0, 0], SU = [0, 0, 3000], ME = [3000, 0, 3000], HO = [-3000, 0, 3000], JU = [0, 0, -3000], SURF = 10.5;
const off = (O) => (x, y, z) => [O[0] + x, O[1] + y, O[2] + z];
const mo = off(MO), uw = off(UW), dp = off(DP), su = off(SU), me = off(ME), ho = off(HO), ju = off(JU);
const F = (t) => Math.round(t * 30), T = (k) => F(EV[k]), addv = (a, b) => a.map((v, i) => v + b[i]), RD = Math.PI / 180;

// shot list: id, light, size, camera cell, main person(s)
const PLAN = [
  ['hook', 'mouth', 'CU', 'frame 0: his face in the pink mouth, dive light, bubbles, walls pressing in; hold -> fast push-in on "inside" 0.4 s', 'mike'],
  ['still', 'deep', 'WS', 'cut-away: tiny man in the mouth; hold -> fast pull-out to the giant head on "still" 0.45 s', 'mike'],
  ['lobster', 'sea', 'MS', 'sea floor, sunny green-blue, a lobster in his hand; hold -> fast push-in on "lobsters" 0.4 s', 'mike'],
  ['deep', 'sea', 'MS-WS', 'hold on him -> fast crane-out on "feet down" 0.55 s: the boat tiny at the surface', 'mike'],
  ['calm', 'surf', 'MS', 'the crewmate on deck, coffee, thumbs up; hold -> push-in on "Normal" 0.4 s', 'crew'],
  ['boom', 'sea2', 'MS', 'a huge open mouth rises behind him; hold -> jolt pull-back on "boom" 0.35 s', 'mike'],
  ['black', 'sea2', 'WS', 'side view: the jaws close around him, then true black; fast push-in 0.45 s', 'mike'],
  ['shark', 'dark', 'MS', 'the shark in his head: cartoon shark in a thought bubble; hold -> push-in on "has to be" 0.4 s', 'mike'],
  ['wait', 'dark', 'CU', 'hold, eyes narrow; the bubble pops on "no teeth" -> fast push-in 0.35 s', 'mike'],
  ['feel', 'mouth', 'MS', 'his hand on the soft wall; fast arc on "walls" 0.4 s', 'mike'],
  ['moving', 'mouth', 'MS', 'the walls squeeze and roll; hold -> pull-back on "are moving" 0.4 s', 'mike'],
  ['notshark', 'mouth', 'CU', 'he gets it; hold -> fast push to the eyes 0.35 s', 'mike'],
  ['reveal', 'deep', 'WS', 'biggest wide: the whole humpback, upright, the man lit in its mouth; fast pull-out on "humpback" 0.5 s -> hold', 'mike'],
  ['inmouth', 'deep', 'MS', 'cut-away; hold -> fast push-in on "mouth" 0.45 s', 'mike'],
  ['fish', 'sea2', 'WS', 'the whale lunges through a ball of fish, he is in the middle; hold -> fast arc on "fish" 0.5 s', 'mike'],
  ['way', 'sea2', 'MCU', 'he shrugs, fish all around, a big curious face behind him; hold -> push-in 0.35 s', 'mike'],
  ['air', 'mouth', 'CU', 'the regulator: hold -> fast push-in on "air" 0.4 s', 'mike'],
  ['breathe', 'mouth', 'MCU', 'bubbles left and right; hold', 'mike'],
  ['dark', 'dark', 'CU', 'only his torch; slow hold', 'mike'],
  ['inside', 'deepd', 'WS', 'cut-away from the other side; fast pull-out on "whale" 0.45 s', 'mike'],
  ['count', 'mouth', 'MCU', 'his dive watch beside his face: 10, 20, 30; hold -> fast push-in on "Thirty" 0.35 s', 'mike'],
  ['family', 'gold', 'MS', 'the framed memory: him, his wife, two sons; hold -> push-in on "sons" 0.4 s', 'mikes'],
  ['thisis', 'dark', 'CU', 'hold -> slow settle', 'mike'],
  ['how', 'dark', 'ECU', 'he shuts his eyes; hold -> push-in on "die" 0.45 s', 'mike'],
  ['light', 'open', 'MS', 'the mouth opens behind him, blinding sun; fast pull-back on "light!" 0.4 s', 'mike'],
  ['shake', 'surf', 'WS', 'at the surface: the whale shakes its head, he hangs in its mouth; hold -> pull-out 0.4 s', 'mike'],
  ['spit', 'surf', 'MS-WS', 'launched: the camera flies along his arc, spray, splash', 'mike'],
  ['pull', 'surf', 'MS', 'the crewmate hauls him up the side of the boat; hold -> push-in on "water" 0.4 s', ['mike', 'crew']],
  ['bones', 'room', 'MS', 'hospital bed; hold -> fast push-in on "Zero", thumb up 0.4 s', 'mikeh'],
  ['bruises', 'room', 'MCU', 'he shows his arm, light purple patches; hold -> push-in 0.35 s', 'mikeh'],
  ['crazier', 'room', 'CU', 'he leans in; hold -> fast push-in on "crazier" 0.4 s', 'mikeh'],
  ['before', 'jungle', 'MCU', 'a bush shakes, he peeks out, leaf on his head; hold', 'mikey'],
  ['crash', 'jungle', 'MS', 'hold -> fast pull-out on "plane" 0.5 s: the bent little plane', 'mikey'],
  ['jungle', 'jungle', 'CU', 'he waves; push-in 0.35 s', 'mikey'],
  ['lucky', 'surf', 'MCU', 'on deck in the sun; hold -> fast push-in on "luckiest" 0.4 s', 'mikeb'],
  ['unlucky', 'surf', 'MS', 'the whale peeks over the rail behind him; fast pull-back on "unluckiest" 0.45 s', 'mikeb'],
  ['end', 'mouth', 'CU', 'fast move onto the hook\'s first framing, hold: loop', 'mike'],
];
export const SHOTS = PLAN.map(([id, light, size, move], i, A) => ({ id, light, size, move, a: i ? F(TM[id]) : 0, b: i + 1 < A.length ? F(TM[A[i + 1][0]]) - 1 : TOTAL - 1 }));
export const shotAt = (f) => SHOTS.find((S) => f >= S.a && f <= S.b) || SHOTS[SHOTS.length - 1];
const SA = Object.fromEntries(SHOTS.map((S) => [S.id, S])), U = (S, f) => clamp((f - S.a) / Math.max(1, S.b - S.a));
const MOUTH = new Set(['hook', 'shark', 'wait', 'feel', 'moving', 'notshark', 'air', 'breathe', 'dark', 'count', 'thisis', 'how', 'light', 'end']);

// ---------- lights ----------
const base = { az: 60, el: 48, sky: '#e8f8ff', ground: '#a8c8c0', hemi: 1.8, sun: '#fff2d0', sunI: 1.7, fog: '#d4f0fa', fogNear: 90, fogFar: 900, skyTop: '#3aa4ee', skyHor: '#dcf6fd', sat: 1.12, vig: 0.14, shadowExt: 9, tint: '#ffffff', lamp: 0, clouds: 1, waterDeep: '#1f9cc0', waterShal: '#58d0dc', glint: '#f2fdff' };
const wet = { ...base, clouds: 0, az: 75, el: 62, shadowExt: 8 };
export const LIGHTS = {
  mouth: { ...wet, az: 80, el: 35, sky: '#ffa8bc', ground: '#7a2a50', hemi: 0.8, sun: '#ffd0c8', sunI: 0.35, fog: '#4a0f2a', fogNear: 2.2, fogFar: 6.4, skyTop: '#3a0a20', skyHor: '#3a0a20', sat: 1.14, vig: 0.46, lamp: 5, tint: '#fff4ec' },
  dark: { ...wet, az: 80, el: 35, sky: '#8a5a90', ground: '#2a1030', hemi: 0.42, sun: '#a080c0', sunI: 0.12, fog: '#14061a', fogNear: 1.4, fogFar: 4.6, skyTop: '#0e0414', skyHor: '#0e0414', sat: 1.1, vig: 0.6, lamp: 2.6, tint: '#fff0e0' },
  open: { ...wet, az: 100, el: 40, sky: '#ffe8d8', ground: '#e08098', hemi: 1.75, sun: '#fff4c8', sunI: 1.1, fog: '#ffd8c8', fogNear: 6, fogFar: 26, skyTop: '#ffffff', skyHor: '#ffffff', sat: 1.12, vig: 0.12, lamp: 5, tint: '#ffffff' },
  sea: { ...wet, sky: '#d8fff4', ground: '#7ac8b0', hemi: 1.75, sun: '#fdfbd0', sunI: 1.35, fog: '#46c4c0', fogNear: 7, fogFar: 40, skyTop: '#b8fbf0', skyHor: '#46c4c0', sat: 1.12 },
  sea2: { ...wet, sky: '#c8f4f8', ground: '#5aa8b0', hemi: 1.6, sun: '#eaffe8', sunI: 1.2, fog: '#2aa0b0', fogNear: 7, fogFar: 34, skyTop: '#9af0ea', skyHor: '#2aa0b0', sat: 1.12, vig: 0.22 },
  deep: { ...wet, sky: '#cfeaff', ground: '#4a78b0', hemi: 1.75, sun: '#e8fbff', sunI: 1.5, fog: '#1660a8', fogNear: 16, fogFar: 90, skyTop: '#58c0ee', skyHor: '#1660a8', sat: 1.12, vig: 0.28, az: 70, el: 58, shadowExt: 14 },
  surf: { ...base, az: 62, el: 44, shadowExt: 9 },
  gold: { ...base, az: 100, el: 24, sun: '#ffb868', sunI: 1.9, sky: '#ffe0c0', ground: '#d88a60', hemi: 1.75, skyTop: '#f07a6a', skyHor: '#ffd890', fog: '#ffc890', fogNear: 60, fogFar: 420, tint: '#fff0dc', sat: 1.14, clouds: 0 },
  room: { ...base, sky: '#ffffff', ground: '#c8e4e4', hemi: 2.15, sunI: 0.9, az: 70, el: 46, shadowExt: 5, clouds: 0 },
  jungle: { ...base, sky: '#f4ffd8', ground: '#7ab848', hemi: 1.6, sun: '#fff4b0', sunI: 1.75, fog: '#c4ec9a', fogNear: 9, fogFar: 60, skyTop: '#b8ec9a', skyHor: '#dcf8b8', sat: 1.14, shadowExt: 7, clouds: 0 } };
LIGHTS.deepd = { ...LIGHTS.deep, hemi: 1.35, sunI: 1.1, fog: '#103a7c', skyTop: '#2f84c8', skyHor: '#103a7c', fogNear: 14, fogFar: 70 };
export const lightFor = (S) => ({ ...LIGHTS[S.light] });

// ---------- geometry of people and whale ----------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const orb = (P, az, el, d) => [P[0] + d * Math.cos(el * RD) * Math.sin(az * RD), P[1] + d * Math.sin(el * RD), P[2] + d * Math.cos(el * RD) * Math.cos(az * RD)];
export const burst = (f, t0, df, tEnd, cr = 0.2) => { const x = f / 30 - t0; if (x <= 0) return 0; if (x < df) return (1 - cr) * M.smooth(x / df); return 1 - cr + cr * clamp((x - df) / Math.max(0.1, tEnd - t0 - df)); };
export const MAIN = Object.fromEntries(PLAN.map((p) => [p[0], p[4]])), SIZE_OF = Object.fromEntries(PLAN.map((p) => [p[0], p[2]])), MOVE_OF = Object.fromEntries(PLAN.map((p) => [p[0], p[3]]));
export const mainOf = (f) => MAIN[shotAt(f).id];
export const HEAD_TOP = 160 * DU, CHIN = 70 * DU;
const FH = (who, pose) => -(dims(CHX[who], pose).hcy + 30) * DU;                                  // feet -> face height
export const faceOf = (a) => a.face;
// whale-local point -> world (same order as the mesh: yaw, pitch, roll)
const wpt = (W, p) => { const s = W.s || 1, [x, y, z] = p.map((v) => v * s), cr = Math.cos(W.roll || 0), sr = Math.sin(W.roll || 0), y1 = y * cr - z * sr, z1 = y * sr + z * cr, cp = Math.cos(W.pitch || 0), sp = Math.sin(W.pitch || 0), x2 = x * cp - y1 * sp, y2 = x * sp + y1 * cp, cy = Math.cos(W.yaw || 0), sy = Math.sin(W.yaw || 0); return [W.p[0] + x2 * cy + z1 * sy, W.p[1] + y2, W.p[2] - x2 * sy + z1 * cy]; };
const D2 = RD;
const DP0 = dp(0, 0, 0), UWC = uw(0, 5.2, 0), SW = su(-7.5, 0, 6.5);
export const whaleAt = (f) => { const S = shotAt(f), t = f / 30, u = U(S, f), lt = (f - S.a) / 30, br = 0.012 * Math.sin(t * 1.7);
  switch (S.id) {
    case 'still': return { p: addv(DP0, [0, br, 0]), yaw: 0.12, pitch: 0.5 + 0.003 * Math.sin(t * 1.3), s: 1, cut: 1, bulge: 0.45 + 0.05 * Math.sin(t * 2.4), look: [0.35, 0.0], lid: 0.3, t };
    case 'inmouth': return { p: addv(DP0, [0, br, 0]), yaw: -0.2, pitch: 0.34, s: 1, cut: 1, bulge: 0.45 + 0.05 * Math.sin(t * 2.4), look: [0.5, -0.6], lid: 0.25, t };
    case 'inside': return { p: addv(DP0, [0, br, 0]), yaw: Math.PI + 0.24, pitch: 0.16, roll: 0, s: 1, cut: 1, side: -1, bulge: 0.45 + 0.05 * Math.sin(t * 2.4), look: [0.2, 0.2], lid: 0.3, t };
    case 'reveal': return { p: addv(DP0, [0, br, 0]), yaw: 0.3, pitch: 1.22 + 0.003 * Math.sin(t * 1.4), roll: 0.12, s: 1, cut: 1, bulge: 0.5, look: [0.4, -0.3], lid: 0.2, flipZ: 0.1, flipY: 1.9, t };
    case 'boom': { const k = M.smooth(ramp(f, S.a, T('boomw') + 6)), k2 = ramp(f, T('boomw'), S.b); return { p: addv(UWC, [0.2, lerp(-8.4, -2.4, k) + 0.3 * k2, lerp(-17, -12.6, k) + 0.9 * k2]), yaw: -Math.PI / 2, pitch: 0.24, s: 1.6, jaw: lerp(18, 66, k), bulge: 0.25, lid: 0, t }; }
    case 'black': { const k = M.smooth(ramp(f, S.a - 3, T('goes') + 6)), c = M.easeIn(ramp(f, T('goes') - 1, T('blackw') + 14)); return { p: addv(UWC, [lerp(-8.4, -3.5, k), 0.62 - 0.1 * c, -0.1]), yaw: 0, pitch: 0.06, s: 1.12, jaw: lerp(68, 6, c), bulge: lerp(0.2, 0.5, c), lid: 0.1, look: [0.5, 0], hideBal: 1, t }; }
    case 'fish': return { p: addv(UWC, [lerp(-6.8, -5.6, u), lerp(-3.4, -2.4, u), lerp(-5.6, -4.9, u)]), yaw: -0.5, pitch: 0.36, s: 1.15, jaw: 58 + 3 * Math.sin(t * 3), bulge: 0.3, lid: 0.1, t };
    case 'way': return { p: addv(UWC, [-2.5 + 0.2 * u, 0.1 + br, -5.2]), yaw: -0.4, pitch: 0.1, roll: 0, s: 1, jaw: 0, bulge: 0.1, look: [0.9, -0.1], lid: 0.45 - 0.5 * ramp(f, S.a + 8, S.a + 14), t };
    case 'shake': { const a = M.smooth(ramp(f, T('shakes') - 4, T('shakes') + 5)), w = a * Math.sin((f - T('shakes')) * 0.62); return { p: addv(SW, [0, 0.1, 0]), yaw: -1.3 + 0.13 * w, pitch: 0.8, roll: 0.16 * w, s: 1.05, jaw: 62 + 5 * w, bulge: 0.2, lid: 0.7, t, shake: w, wet: a }; }
    case 'spit': { const f0 = T('spits') - 3, k = f < f0 ? ramp(f, S.a, f0) : 1; return { p: addv(SW, [0, lerp(-0.1, 0.2, k) - 2.6 * M.smooth(ramp(f, f0 + 8, S.b)), 0]), yaw: -1.3, pitch: 0.8 + 0.14 * M.back(clamp((f - f0) / 6), 2), s: 1.05, jaw: f < f0 ? lerp(62, 40, k) : 40 + 30 * M.back(clamp((f - f0) / 5), 1.6), bulge: 0.2, lid: 0.5, t }; }
    case 'unlucky': { const k = M.back(ramp(f, S.a + 2, S.a + 17), 1.3); return { p: su(-1.05, lerp(-6.5, 1.55, k) + br, -4.6), yaw: -0.25, pitch: 1.3, roll: 0, s: 1, jaw: 0, look: [-0.7, 0.4], lid: 0.55 - 0.55 * ramp(f, S.a + 14, S.a + 22), flipY: 2.4, t }; }
  } return null; };
const LOC = { still: [3.45, -0.5, 0.55], inmouth: [3.5, -0.55, 0.55], inside: [3.45, -0.5, -0.55], reveal: [3.95, -0.75, 0.55], shake: [4.0, 0.35, 0.1] };
// the arc of the launch: seconds after the spit -> face position
const SPIT0 = () => wpt(whaleAt(T('spits') - 4), [4.1, 0.4, 0.1]);
const arc = (t) => { const a = SPIT0(), v = [3.6, 6.2, 3.2], g = 26, w = TW(), k = Math.min(t, w); return [a[0] + v[0] * k, a[1] + v[1] * k - g * k * k / 2 - (t > w ? 0.12 * Math.sin((t - w) * 9) : 0), a[2] + v[2] * k]; };
const TW = () => { const a = SPIT0(), v = 6.2, g = 26, h = a[1] - SU[1] - 0.42; return (v + Math.sqrt(v * v + 2 * g * h)) / g; };   // time of the splash
const sm = (f, k, n = 6) => M.smooth(ramp(f, T(k) - 2, T(k) - 2 + n));
const loopT = (f) => (shotAt(f).id === 'end' ? (f - TOTAL) / 30 : f / 30);

// face position of every person in a shot (independent of the camera)
export const MOF = mo(0, 1.22, 0);
const facesAt = (f) => { const S = shotAt(f), t = f / 30, lt = loopT(f), u = U(S, f), fl = [0.004 * Math.sin(lt * 1.9), 0.007 * Math.sin(lt * 2.4), 0], W = whaleAt(f);
  if (MOUTH.has(S.id)) { const jol = S.id === 'light' ? [0, 0.05 * M.smooth(ramp(f, T('lightw'), T('lightw') + 6)), 0] : [0, 0, 0]; return { mike: addv(addv(MOF, fl), jol) }; }
  switch (S.id) {
    case 'still': case 'inmouth': case 'inside': case 'reveal': case 'shake': return { mike: addv(wpt(W, LOC[S.id]), S.id === 'shake' ? [0, 0, 0] : fl) };
    case 'lobster': return { mike: uw(0 + fl[0] * 2, 1.75 + fl[1] * 1.6, 0) };
    case 'deep': return { mike: uw(0 + fl[0] * 2, 1.9 + fl[1] * 1.6, 0) };
    case 'calm': return { crew: su(-1.0, 0.62 + FH('crew') + 0.02 * Math.sin(t * 1.6), 0.55) };
    case 'boom': { const k = ramp(f, T('boomw'), T('boomw') + 5); return { mike: addv(UWC, [fl[0], fl[1] + 0.12 * k, 0.1 * k]) }; }
    case 'black': { const k = M.easeIn(ramp(f, T('goes'), S.b)); return { mike: addv(UWC, [fl[0] - 0.25 * k, fl[1] + 0.05 * k, 0]) }; }
    case 'fish': return { mike: addv(UWC, [fl[0] * 2, fl[1] * 2, 0]) };
    case 'way': return { mike: addv(UWC, fl) };
    case 'family': { const y = 1.325; return { mikes: me(-0.1, y, 0), wife: me(0.4, y - 0.03, -0.12), son1: me(-0.4, 0.83, 0.22), son2: me(0.25, 0.79, 0.34) }; }
    case 'spit': { const f0 = T('spits') - 3; return { mike: f < f0 ? wpt(W, [lerp(3.9, 4.1, ramp(f, S.a, f0)), 0.4, 0.1]) : arc((f - f0) / 30) }; }
    case 'pull': { const k = M.smooth(ramp(f, T('pulls'), T('pulls') + 12)) * 0.6 + 0.4 * M.smooth(ramp(f, T('water') - 8, T('water') + 5)), h = 0.045 * Math.sin(k * 9) * (1 - k); return { mike: su(-1.55, lerp(0.7, 1.12, k) + h, 2.0), crew: su(-1.55 + 0.03, lerp(1.76, 1.92, k) + h * 0.5, 1.2) }; }
    case 'bones': case 'bruises': case 'crazier': { const z = S.id === 'crazier' ? 0.14 * sm(f, 'crazierw', 10) : 0; return { mikeh: ho(0, 0.78 + FH('mikeh', 'sit') + 0.004 * Math.sin(t * 2.2), -0.86 + z) }; }
    case 'before': { const k = M.back(ramp(f, S.a + 7, S.a + 17), 1.4); return { mikey: ju(0, lerp(0.86, 1.14, k), 0) }; }
    case 'crash': { const k = M.smooth(ramp(f, S.a, S.a + 8)); return { mikey: ju(0, lerp(1.12, 1.3, k), 0) }; }
    case 'jungle': return { mikey: ju(0, 1.3, 0) };
    case 'lucky': case 'unlucky': return { mikeb: su(-2.4, 0.62 + FH('mikeb') + 0.02 * Math.sin(t * 1.6), 0.75) };
  } return {}; };

// ---------- cameras: [az, el, d, fov, fx, face y (0..1 of the height)] around the face (or the pair's midpoint) ----------
const HOOK_A = [-9, -5, 1.28, 58, -0.02, 0.43];
const CAM = {
  hook: { A: HOOK_A, B: [3, -2, 0.86, 58, 0, 0.44], t: EV.insidew - 0.08, df: 0.45, dr: 0.12 },
  still: { A: [4, 1, 3.3, 44, 0, 0.44], B: [-6, 3, 14.5, 44, 0.02, 0.4], t: EV.stillw - 0.08, df: 0.5, dr: 0.05, cr: 0.14 },
  lobster: { A: [16, 3, 3.0, 46, 0.03, 0.4], B: [2, 1, 1.95, 46, -0.1, 0.4], t: EV.lobsters - 0.22, df: 0.45 },
  deep: { A: [-10, 0, 2.6, 50, 0, 0.46], B: [6, -6, 17, 56, 0, 0.595], t: EV.down - 0.42, df: 0.6, dr: 0.04, cr: 0.1 },
  calm: { A: [-20, 1, 3.6, 46, 0, 0.42], B: [-6, 0, 1.95, 46, 0, 0.42], t: EV.normal - 0.08, df: 0.45 },
  boom: { A: [6, 2, 1.8, 52, 0, 0.43], B: [-2, -3, 3.7, 56, 0, 0.45], t: EV.boomw - 0.18, df: 0.36, dr: 0.06 },
  black: { A: [-3, 1, 8.6, 46, 0.03, 0.46], B: [3, 0, 3.6, 46, 0.0, 0.46], t: EV.goes - 0.05, df: 0.5, dr: 0.1 },
  shark: { A: [8, 3, 2.7, 50, 0, 0.56], B: [-2, 1, 2.05, 50, 0, 0.575], t: EV.has - 0.1, df: 0.45, dr: 0.12 },
  wait: { A: [-6, 1, 2.0, 50, 0, 0.55], B: [2, -2, 1.0, 50, 0, 0.45], t: EV.no + 0.04, df: 0.4, dr: 0.05 },
  feel: { A: [-24, 2, 2.0, 54, -0.09, 0.42], B: [-8, 1, 1.5, 54, -0.1, 0.42], t: EV.walls - 0.35, df: 0.45, dr: 0.06 },
  moving: { A: [-4, 4, 1.35, 56, 0, 0.42], B: [3, 2, 2.2, 58, 0, 0.42], t: EV.are - 0.12, df: 0.42, dr: 0.16 },
  notshark: { A: [14, -4, 1.7, 48, 0, 0.43], B: [2, -1, 1.0, 48, 0, 0.44], t: EV.notw - 0.02, df: 0.4 },
  reveal: { A: [6, 0, 4.2, 46, 0, 0.42], B: [-4, -3, 14.5, 46, 0, 0.29], t: EV.humpback - 0.24, df: 0.5, dr: 0.02, cr: 0.08 },
  inmouth: { A: [-12, 4, 7.4, 44, 0.03, 0.45], B: [2, 1, 2.35, 44, 0, 0.44], t: EV.mouth - 0.45, df: 0.5, dr: 0.06, cr: 0.12 },
  fish: { A: [-12, 6, 4.2, 56, 0.02, 0.46], B: [12, 2, 6.4, 56, 0.04, 0.46], t: EV.fishw - 0.45, df: 0.5, dr: 0.12 },
  way: { A: [10, 2, 2.5, 46, 0.05, 0.46], B: [-2, 0, 1.6, 46, 0.05, 0.46], t: EV.wayw - 0.35, df: 0.42, dr: 0.08 },
  air: { A: [-14, 2, 1.6, 50, 0, 0.42], B: [-3, -5, 0.92, 50, 0, 0.4], t: EV.airw - 0.12, df: 0.42 },
  breathe: { A: [9, -3, 1.65, 52, 0, 0.44], B: [8.6, -3, 1.64, 52, 0, 0.44], t: TM.breathe, df: 1.4, cr: 0 },
  dark: { A: [-4, 0, 1.27, 50, 0, 0.44], B: [-3.6, 0, 1.26, 50, 0, 0.44], t: TM.dark, df: 1.4, cr: 0 },
  inside: { A: [6, 2, 3.6, 44, 0, 0.44], B: [-7, 6, 11.4, 46, -0.03, 0.45], t: EV.whale2 - 0.5, df: 0.5, dr: 0.04, cr: 0.14 },
  count: { A: [-4, 1, 2.35, 48, -0.135, 0.44], B: [1, 0, 1.78, 48, -0.135, 0.44], t: EV.thirty - 0.08, df: 0.4, dr: 0.1 },
  family: { A: [-8, 3, 4.6, 44, -0.06, 0.38], B: [2, 1, 3.4, 44, -0.06, 0.36], t: EV.sons - 0.1, df: 0.45, dr: 0.14 },
  thisis: { A: [10, 6, 1.65, 50, 0, 0.42], B: [9, 6, 1.6, 50, 0, 0.42], t: TM.thisis, df: 1.6, cr: 0 },
  how: { A: [-4, 2, 1.35, 48, 0, 0.43], B: [0, 0, 0.8, 48, 0, 0.45], t: EV.die - 0.12, df: 0.5, dr: 0.12 },
  light: { A: [3, 1, 1.15, 56, 0, 0.45], B: [-4, -3, 2.55, 58, 0, 0.46], t: EV.lightw - 0.02, df: 0.42, dr: 0.06, cr: 0.16 },
  shake: { A: [-4, 3, 4.6, 50, 0, 0.42], B: [4, 2, 8.6, 50, 0, 0.42], t: EV.head - 0.1, df: 0.45, dr: 0.06 },
  spit: { A: [-20, -5, 3.9, 54, 0, 0.45], B: [-8, -9, 5.6, 56, 0, 0.44], t: EV.spits, df: 0.6, track: 1 },
  pull: { A: [10, 6, 4.0, 46, 0, 0.44], B: [-2, 3, 2.9, 46, 0, 0.45], t: EV.water - 0.3, df: 0.45, dr: 0.12 },
  bones: { A: [-16, 6, 3.6, 44, 0, 0.42], B: [0, 2, 1.8, 44, -0.02, 0.41], t: EV.zero - 0.1, df: 0.45, dr: 0.08 },
  bruises: { A: [16, 4, 2.3, 44, -0.04, 0.42], B: [4, 2, 1.65, 44, -0.05, 0.42], t: EV.bruisesw - 0.05, df: 0.4 },
  crazier: { A: [-10, 0, 1.95, 44, 0, 0.42], B: [0, -1, 1.3, 44, 0, 0.43], t: EV.crazierw - 0.1, df: 0.45 },
  before: { A: [6, 2, 2.2, 46, 0, 0.44], B: [5.6, 2, 2.19, 46, 0, 0.44], t: TM.before, df: 1.8, cr: 0, at: 1 },
  crash: { A: [-6, 2, 2.2, 46, 0, 0.44], B: [-14, 7, 7.2, 48, 0.07, 0.42], t: EV.planew - 0.1, df: 0.5, dr: 0.04, cr: 0.14 },
  jungle: { A: [14, 0, 2.6, 46, 0, 0.44], B: [4, 0, 1.45, 46, 0, 0.44], t: EV.junglew - 0.12, df: 0.42, dr: 0.06 },
  lucky: { A: [18, 0, 3.0, 46, 0, 0.42], B: [4, -2, 1.5, 46, 0, 0.43], t: EV.luckiest - 0.1, df: 0.45, dr: 0.12 },
  unlucky: { A: [-2, -1, 1.7, 48, -0.02, 0.47], B: [3, 1, 4.6, 48, 0.03, 0.54], t: TM.unlucky + 0.16, df: 0.5, dr: 0.03 },
  end: { A: [16, 4, 1.9, 56, 0.01, 0.43], B: HOOK_A, t: TM.end + 0.14, df: 0.5, cr: 0 },
};
export const mainFaces = (f) => { const A = facesAt(f), S = shotAt(f); return [].concat(MAIN[S.id]).map((w) => A[w]); };
const manS = (S) => (['still', 'inmouth', 'inside', 'reveal'].includes(S.id) ? (S.id === 'reveal' ? 0.92 : 0.74) : S.id === 'shake' ? 1.0 : 1);
const aim = (c, P, s, half, fx, fy, asp) => {
  const th = Math.tan(c.fov / 2 * RD); let v = addv(c.pos, P.map((x) => -x)), d = Math.hypot(...v);
  const dmin = Math.max((HEAD_TOP * s) / ((fy - 0.02) * 2 * th), (112 * DU * s) / (0.86 * th * asp), half ? (half + 118 * DU * s) / (0.96 * th * asp) : 0);
  if (d < dmin) { v = v.map((x) => x * dmin / d); d = dmin; }
  const pos = addv(P, v), rn = Math.hypot(v[0], v[2]) || 1, sx = -fx * 2 * d * th * asp, up = Math.cos(Math.asin(clamp(v[1] / d, -1, 1)));
  return { ...c, pos, look: [P[0] + v[2] / rn * sx, P[1] - d * (1 - 2 * fy) * th / up, P[2] - v[0] / rn * sx] }; };
let KK = null; const KICKS = () => [{ f: T('boomw'), a: 0.07 }, { f: T('blackw') + 6, a: 0.08 }, { f: T('no') + 1, a: 0.03 }, { f: T('are'), a: 0.03 }, { f: T('lightw'), a: 0.04 }, { f: T('spits') - 2, a: 0.05 }, { f: T('planew') + 12, a: 0.02 }];
export const camAt = (f) => {
  const S = shotAt(f), c = CAM[S.id], dr = 0.55 * (c.dr ?? 0.16), k = dr * M.smooth(clamp((f - S.a) / Math.max(1, F(c.t) - S.a))) + (1 - dr) * burst(f, c.t, c.df, (S.b + 1) / 30, 0.55 * (c.cr ?? 0.2)), p = c.A.map((v, i) => (i === 2 ? v * (c.B[i] / v) ** k : lerp(v, c.B[i], k)));   // distance eases in log space: an even zoom
  const m0 = mainFaces(c.at ? S.b : S.a); let P = m0.length > 1 ? lerp3(m0[0], m0[1], 0.5) : m0[0]; if (S.id === 'end') P = MOF; if (S.id === 'hook') P = MOF;
  if (c.track) { const n = 3; let q_ = [0, 0, 0], w = 0; for (let i = -n; i <= n; i++) { const g = clamp(f + i, S.a, S.b); q_ = addv(q_, mainFaces(g)[0]); w++; } P = q_.map((v) => v / w); }
  if (S.id === 'pull') { const n = mainFaces(f); P = lerp3(P, lerp3(n[0], n[1], 0.5), 0.6); }
  const o = aim({ pos: orb(P, p[0], p[1], p[2]), fov: p[3] }, P, manS(S), 0, p[4], p[5], 1080 / 1920); o.roll = 0; o.flash = 0;
  if (S.id === 'light') { const d = f - T('lightw'); if (d >= 0 && d < 12) o.flash = 0.85 * (1 - d / 12) ** 1.6; }
  if (MOUTH.has(S.id) && S.id !== 'light') { const z = o.pos[2] - MO[2]; if (z > 3.1) o.pos[2] = MO[2] + 3.1; }
  if (S.light === 'surf' && o.pos[1] < SU[1] + 0.42) o.pos[1] = SU[1] + 0.42;
  for (const kk of (KK || (KK = KICKS()))) { const d = f - kk.f; if (d >= 0 && d < 7 && shotAt(kk.f) === S) { const s = (d % 2 ? -1 : 1) * kk.a * (1 - d / 7), D = dist(o.pos, o.look); o.look = addv(o.look, [s * D * 0.2, s * D * 0.3, 0]); o.roll += s * 20; } }
  return o; };
export const whipFrames = () => [];
export const CUTS = SHOTS.map((S) => ({ id: S.id, a: S.a, b: S.b }));
export const dofAt = (f) => { const S = shotAt(f), C = camAt(f), d = dist(C.pos, mainFaces(f)[0]); const k = { still: 0, inmouth: 1, inside: 0, reveal: 0, deep: 0, black: 0, fish: 0, family: 0, count: 1, shark: 0, wait: 1, spit: 1, shake: 0, crash: 1, unlucky: 1, boom: 1, pull: 1, way: 0.6, feel: 1.5, moving: 1 }; return { focus: d, cinf: k[S.id] ?? 3, near: 0.2 }; };

// ---------- what the world does ----------
export const worldAt = (f) => { const S = shotAt(f), t = f / 30, lt = loopT(f), u = U(S, f), C = camAt(f), yawC = Math.atan2(C.pos[0] - C.look[0], C.pos[2] - C.look[2]), right = [Math.cos(yawC), 0, -Math.sin(yawC)], fwd = [-Math.sin(yawC), 0, -Math.cos(yawC)];
  const rel = (P, r, y, z) => [P[0] + right[0] * r + fwd[0] * z, P[1] + y, P[2] + right[2] * r + fwd[2] * z], FC = mainFaces(f)[0], ms = manS(S);
  const W = { set: S.light, whale: whaleAt(f), breath: null, motes: 0, spray: [], puffs: [], wind: [], black: 0, right, fwd, sq: 1, amp: 0.35, t: lt, face: FC };
  const wetShot = MOUTH.has(S.id) || ['still', 'inmouth', 'inside', 'reveal', 'lobster', 'deep', 'boom', 'black', 'fish', 'way'].includes(S.id);
  if (wetShot && S.id !== 'light') W.breath = { p: FC, s: ms, rate: S.id === 'air' || S.id === 'breathe' ? 1.7 : S.id === 'boom' ? 1.8 : 1 };
  if (MOUTH.has(S.id)) { W.mouth = true; W.motes = 26;
    W.sq = S.id === 'hook' || S.id === 'end' ? 0.86 + 0.018 * Math.sin(lt * 4.2) : S.id === 'moving' ? 1.02 - 0.17 * M.smooth(ramp(f, T('are') - 3, T('are') + 9)) + 0.05 * Math.sin((f - T('are')) * 0.35) * ramp(f, T('are'), T('are') + 8) : S.id === 'feel' ? 0.98 : 0.97 + 0.008 * Math.sin(t * 2.1);
    W.amp = S.id === 'moving' ? 0.4 + 0.9 * ramp(f, T('are') - 4, T('are') + 6) : S.id === 'hook' || S.id === 'end' ? 0.25 : 0.12;
    if (['hook', 'end', 'notshark', 'air', 'breathe', 'dark', 'thisis', 'moving', 'wait', 'shark'].includes(S.id)) W.torch = { who: 'mike', side: 1, len: S.id === 'dark' || S.id === 'thisis' ? 1.7 : 1.5, o: S.light === 'dark' ? 0.62 : 0.5 };
    if (S.id === 'how') W.lampK = 0.75;
    if (S.id === 'light') { W.open = 1.55 * M.back(clamp((f - T('lightw')) / 9), 1.25); W.openGlow = clamp((f - T('lightw')) / 4); } }
  if (['still', 'inmouth', 'inside', 'reveal'].includes(S.id)) { W.motes = 60; }
  if (['lobster', 'deep', 'boom', 'black', 'fish', 'way'].includes(S.id)) W.motes = 40;
  if (S.id === 'deep' || S.id === 'lobster') { W.school = { c: uw(1.2, 4.6, -6), R: 3.2, n: 40, sp: 0.35, k: 0.22 }; }
  if (S.id === 'boom') W.school = { c: addv(UWC, [0.2, 0.4, -3.2]), R: 2.4, n: 60, sp: 1.6, k: 0.17, flee: M.smooth(ramp(f, T('boomw') - 4, S.b)) };
  if (S.id === 'fish') W.school = { c: addv(UWC, [-0.6, 0, -1.4]), R: 1.9, n: 170, sp: 1.1, k: 0.2, hole: 0.75 };
  if (S.id === 'way') W.school = { c: addv(UWC, [0, 0, -0.4]), R: 1.25, n: 70, sp: 0.9, k: 0.16, hole: 0.62 };
  if (S.id === 'black') { W.black = M.smooth(ramp(f, T('blackw') + 11, T('blackw') + 15)); W.school = { c: addv(UWC, [-1.6, 0.1, -0.6]), R: 1.6, n: 60, sp: 1.4, k: 0.18 }; }
  if (S.id === 'shark' || S.id === 'wait') W.tall = 1.45; if (['still', 'inmouth', 'inside', 'reveal'].includes(S.id)) W.halo = S.id === 'reveal' ? 2.6 : 2.0;
  if (S.id === 'shark') W.black = 1 - M.smooth(ramp(f, S.a - 1, S.a + 3));
  if (S.id === 'wait') { const d = f - T('no') - 1; if (d >= 0 && d < 16) W.pop = { p: rel(FC, 0, 0.62, 0.35), k: d / 16 }; }
  if (S.id === 'count') { const s = lerp(lerp(lerp(3, 10, sm(f, 'ten', 7)), 20, sm(f, 'twenty', 7)), 30, sm(f, 'thirty', 7)); W.watch = { p: rel(FC, 0.33, -0.07 + 0.006 * Math.sin(t * 4), -0.2), s: 0.15, sec: s, rz: -0.12 }; }
  if (S.id === 'family') W.frame = true;
  if (['calm', 'shake', 'spit', 'pull', 'lucky', 'unlucky'].includes(S.id)) W.gulls = { c: S.id === 'calm' || S.id === 'lucky' ? addv(FC, [0.9, 2.0, -7]) : addv(FC, [0, 3.2, -9]) };
  if (S.id === 'shake') { const d = f - S.a, w = W.whale; for (let i = 0; i < 5; i++) { const f0 = S.a + 2 + i * 8; if (f >= f0) W.spray.push({ p: wpt(whaleAt(f0), [5.4, -0.5, i % 2 ? 1 : -1]), k: (f - f0) / 26, n: 26, v: [(i % 2 ? 1 : -1) * 2.6, 3.2, 1.2], sp: 1.6, s: 0.14, seed: i * 40 }); } W.foam = { p: addv(SW, [1.0, 0.05, 1.2]), r: 2.4 }; void d; void w; }
  if (S.id === 'spit') { const f0 = T('spits') - 3, tw = f0 + Math.round(TW() * 30), a = SPIT0(); if (f >= f0) { W.spray.push({ p: addv(a, [-0.5, -0.5, -0.9]), k: (f - f0) / 34, n: 110, v: [3.2, 6.2, 2.4], sp: 2.2, s: 0.2, seed: 7, r0: 0.5 }); if (f < tw) W.wind.push({ p: FC, v: [3.6, 6.2 - 26 * (f - f0) / 30, 3.2], n: 7, len: 1.3, w: 0.42, off: 0.7 }); } if (f >= tw) W.spray.push({ p: [arc(TW())[0], 0.05 + SU[1], arc(TW())[2]], k: (f - tw) / 24, n: 130, v: [0, 5.4, 0.4], sp: 2.4, s: 0.2, seed: 60, r0: 0.75 }); W.foam = { p: addv(SW, [1.0, 0.05, 1.2]), r: 2.6 }; }
  if (S.id === 'pull') { W.spray.push({ p: su(-1.55, 0.05, 2.2), k: ((f - S.a) % 22) / 22, n: 16, v: [0, 1.7, 0.4], sp: 0.9, s: 0.07, seed: Math.floor((f - S.a) / 22) * 20 }); W.foam = { p: su(-1.55, 0.05, 2.25), r: 0.75 }; W.drip = FC; }
  if (S.id === 'unlucky') { const d = f - S.a - 4; if (d > 0) W.spray.push({ p: su(-1.6, 0.05, -4.2), k: d / 30, n: 70, v: [0, 4.4, 0], sp: 2.4, s: 0.17, seed: 5 }); W.foam = { p: su(-1.0, 0.05, -3.6), r: 2.0 }; }
  if (['before', 'crash', 'jungle'].includes(S.id)) { W.bush = S.id === 'before' ? 0.13 * Math.sin(f * 1.5) * (1 - ramp(f, S.a + 14, S.a + 26)) : 0; if (S.id === 'before' && f > S.a + 7) W.leaves = { p: ju(0, 0.7, 0.4), k: (f - S.a - 7) / 26 }; }
  return W; };

// ---------- actors ----------
const SC = 1.15;
const card = (T_, who, opts, a) => ({ who, opts, key: who + JSON.stringify(opts), draw: (p) => { const g = p.g; g.save(); g.translate(300, 975); g.scale(SC, SC); T_.zrick(g, CHX[who], opts); g.restore(); }, ...a });
const opt = (f, seed, o = {}) => { const I = idle(f, seed); return { ...o, blink: o.blink ?? blinkAt(f, seed), headTilt: q(I.headTilt * 0.6 + (o.headTilt || 0), 1) }; };
// a rolled card turns around the face, so the head never leaves its place
const place = (C, who, opts, face, { s = 1, roll = 0, flip = false } = {}) => { const h = FH(who, opts.pose) * s, yaw = Math.atan2(C.pos[0] - face[0], C.pos[2] - face[2]), r = [Math.cos(yaw), 0, -Math.sin(yaw)], sx = -h * Math.sin(roll), cy = h * Math.cos(roll); return { face, x: face[0] - r[0] * sx, y: face[1] - cy, z: face[2] - r[2] * sx, yawAbs: yaw, roll, s, flip }; };
const handOf = (a, side) => { const o = CHX[a.who], h = armMix(o, a.opts.pose, side, a.opts[side < 0 ? 'L' : 'R'], dims(o, a.opts.pose))[2], s = a.s || 1, X = h[0] * DU * s, Y = -h[1] * DU * s, c = Math.cos(a.roll), n = Math.sin(a.roll), x = X * c - Y * n, y = X * n + Y * c; return [a.x + x * Math.cos(a.yawAbs), a.y + y, a.z - x * Math.sin(a.yawAbs)]; };
export const handAt = (f, who, side) => { const a = actorsAt(f, null).find((x) => x.who === who); return a ? handOf(a, side) : null; };
const G = { mask: 1, reg: 1 };
export const actorsAt = (f, T_) => { const S = shotAt(f), C = camAt(f), A = facesAt(f), out = [], tint = lightFor(S).tint, t = f / 30, lt = loopT(f), u = U(S, f), ms = manS(S);
  const st = (who, seed, o, x = {}, e = {}) => { const op = opt(f, seed, o); const a = card(T_, who, op, { ...place(C, who, op, A[who], x), tint, tintMix: 0.2, ground: null, ...e }); out.push(a); return a; };
  const hit = (k, a = 0.05) => { const d = f - T(k); return d >= 0 && d < 6 ? q(a * (1 - d / 6) * (d % 2 ? -1 : 1), 3) : 0; };
  const kick = q(0.55 * Math.sin(lt * 4.6), 1), sway = 0.035 * Math.sin(lt * 1.6), fl = (k = 0.5) => ({ a: 'float', b: 'hang', t: q(k + 0.18 * Math.sin(lt * 2.3), 1) });
  switch (S.id) {
    case 'hook': case 'end': { const z = S.id === 'hook' && f >= T('insidew'); st('mike', 1, { ...G, expr: z ? 'nervous' : 'shock', L: fl(0.6), R: 'torch', propR: 'torch', tuck: 0.4, look: q(z ? 0.5 * Math.sin(f * 0.16) : 0, 1), headTilt: 3, blink: S.id === 'end' || f < 8 ? 0 : undefined, squash: q(0.012 * Math.sin(lt * 4.2), 3) }, { roll: sway * 0.6 }); break; }
    case 'still': case 'inmouth': case 'inside': case 'reveal': { const sd = S.id === 'inmouth' && f >= T('mouth') - 4; st('mike', 1, { ...G, expr: S.id === 'still' ? 'nervous' : S.id === 'reveal' ? 'shock' : sd ? 'nervous' : 'think', L: S.id === 'reveal' ? 'up' : fl(0.3), R: S.id === 'reveal' ? 'up' : 'torch', propR: S.id === 'reveal' ? null : 'torch', tuck: S.id === 'reveal' ? 0.15 : 0.75, kick: S.id === 'reveal' ? kick : 0, look: 0, blink: S.id === 'reveal' ? 0 : undefined }, { s: ms, roll: S.id === 'reveal' ? 0.1 : sway }, { order: 3 }); break; }
    case 'lobster': st('mike', 1, { ...G, expr: f >= T('lobsters') - 6 ? 'grin' : 'smile', L: fl(0.4), R: { a: 'hold', b: 'holdUp', t: q(M.smooth(ramp(f, S.a - 4, S.a + 12)), 1) }, propR: 'lobster', look: f < T('lobsters') - 4 ? 1 : 0.4, tuck: 0.35, kick, headTilt: 5 }, { roll: sway }); break;
    case 'deep': st('mike', 1, { ...G, expr: 'smile', L: fl(0.5), R: f < T('down') - 8 ? 'wave' : 'wave', kick, look: 0, up: f < T('down') - 10, headTilt: -4 }, { roll: sway }); break;
    case 'calm': { const z = f >= T('normal') - 2; st('crew', 14, { expr: z ? 'wink' : 'smile', L: 'holdUp', propL: 'mug', R: z ? 'thumbUp' : 'hip', look: z ? 0 : -0.8, headTilt: z ? 4 : -3, squash: hit('normal', 0.03) }, { roll: 0.02 * Math.sin(t * 1.6) }); break; }
    case 'boom': { const z = f >= T('boomw') - 1; st('mike', 1, { ...G, expr: z ? 'shock' : 'think', L: z ? 'up' : fl(0.4), R: z ? 'up' : fl(0.5), tuck: z ? 0.5 : 0.2, kick, look: z ? 0 : 1.2, blink: z ? 0 : undefined, squash: hit('boomw', 0.08) }, { roll: z ? 0.08 * Math.sin((f - T('boomw')) * 0.9) : sway }); break; }
    case 'black': { const k = M.smooth(ramp(f, T('goes') - 4, T('blackw'))); st('mike', 1, { ...G, expr: 'shock', L: 'up', R: 'up', kick, tuck: q(0.6 * k, 1), look: -0.8, blink: 0 }, { roll: lerp(0.05, -0.3, k) }); break; }
    case 'shark': { const o = q(0.5 + 0.5 * Math.sin((f - S.a) * 0.55), 1), g = M.back(clamp((f - T('sharkw') + 4) / 6), 1.6); st('mike', 1, { ...G, expr: f >= T('has') ? 'nervous' : 'shock', L: 'cheeks', R: 'torch', propR: 'torch', up: true, look: 0, tuck: 0.4, blink: 0, squash: q(0.012 * Math.sin(f * 1.7), 3) }, { roll: 0.015 * Math.sin(f * 1.9) }); bubble(T_, out, C, A.mike, o, f, g, 1); break; }
    case 'wait': { const z = f >= T('no'); st('mike', 1, { ...G, expr: z ? 'think' : 'nervous', L: z ? fl(0.4) : 'cheeks', R: 'torch', propR: 'torch', look: z ? 0 : 0.3, up: !z, tuck: 0.4, headTilt: z ? 7 : -3 }, {}); if (f < T('no') + 1) bubble(T_, out, C, A.mike, 0.35, f, 1 + 0.12 * ramp(f, T('no') - 3, T('no') + 1), 1); break; }
    case 'feel': case 'moving': { const mv = S.id === 'moving', z = mv && f >= T('are') - 2, r = z ? 0 : 0.5; st('mike', 1, { ...G, expr: z ? 'shock' : mv ? 'nervous' : 'think', L: z ? 'wall' : fl(0.5), R: mv && !z ? 'torch' : 'wall', propR: mv && !z ? 'torch' : null, tuck: 0.4, look: z ? 0 : 1.3, headTilt: z ? 0 : 6, blink: z ? 0 : undefined, squash: z ? q(-0.025 + 0.02 * Math.sin(f * 0.7), 3) : 0 }, { roll: 0 }); void r; break; }
    case 'notshark': { const z = f >= T('notw') + 6; st('mike', 1, { ...G, expr: z ? 'shock' : 'think', L: fl(0.4), R: 'torch', propR: 'torch', tuck: 0.4, look: 0, blink: z ? 0 : undefined, headTilt: z ? 0 : 6 }, { roll: sway * 0.5 }); break; }
    case 'fish': st('mike', 1, { ...G, expr: f >= T('catching') ? 'shock' : 'think', L: fl(0.4), R: f >= T('catching') ? 'up' : 'wave', kick, tuck: 0.3, look: -1.2, blink: f >= T('catching') ? 0 : undefined }, { roll: sway }); break;
    case 'way': { const z = f >= T('wayw') - 6; st('mike', 1, { ...G, expr: 'nervous', L: z ? 'shrug' : fl(0.4), R: z ? 'shrug' : fl(0.4), tuck: 0.3, kick, look: z ? 0 : -1.4, headTilt: z ? 7 : -4 }, { roll: sway * 0.6 }); break; }
    case 'air': case 'breathe': st('mike', 1, { ...G, expr: S.id === 'air' ? (f >= T('airw') - 3 ? 'smile' : 'neutral') : f % 60 < 60 ? 'neutral' : 'smile', L: fl(0.5), R: S.id === 'air' ? { k: [104, 100], h: [44, -6], front: 1 } : 'torch', propR: S.id === 'air' ? null : 'torch', tuck: 0.4, look: 0, squash: q(0.018 * Math.sin(t * 4.2), 3) }, { roll: sway * 0.6 }); break;
    case 'dark': case 'thisis': st('mike', 1, { ...G, expr: S.id === 'dark' ? 'nervous' : 'neutral', L: fl(0.5), R: 'torch', propR: 'torch', tuck: 0.4, look: q(S.id === 'dark' ? 0.9 * Math.sin(t * 2.4) : -0.6 + 0.6 * u, 1), up: S.id === 'thisis' && f < T('it'), headTilt: S.id === 'dark' ? 0 : -5 }, { roll: sway * 0.5 }); break;
    case 'how': { const z = f >= T('die') - 4; st('mike', 1, { ...G, expr: z ? 'sleepy' : 'nervous', L: 'hug', R: 'hug', tuck: 0.4, look: 0, headTilt: z ? 7 : 3, blink: z ? undefined : 0 }, { roll: sway * 0.4 }); break; }
    case 'count': st('mike', 1, { ...G, expr: f >= T('thirty') ? 'nervous' : 'think', L: fl(0.5), R: { k: [112, 104], h: [104, 38], front: 1 }, tuck: 0.4, look: 1.3, headTilt: 4 }, { roll: 0 }); break;
    case 'light': { const z = f >= T('lightw'); st('mike', 1, { ...G, expr: z ? 'shock' : 'sleepy', L: z ? 'up' : 'hug', R: z ? 'up' : 'hug', tuck: 0.3, look: 0, up: z, blink: z ? 0 : undefined, squash: hit('lightw', 0.06) }, { roll: z ? 0.03 * Math.sin(f * 0.9) : 0 }); break; }
    case 'shake': { const w = whaleAt(f).shake; st('mike', 1, { ...G, expr: 'shock', L: 'up', R: 'up', look: q(-w, 1), tuck: 0.5, blink: 0 }, { roll: 0.42 * w }, { order: 3 }); break; }
    case 'spit': { const f0 = T('spits') - 3, k = (f - f0) / 30, tw = TW(); if (k > tw + 0.12) { st('mike', 1, { ...G, reg: 0, expr: 'cheer', L: 'up', R: 'up', tuck: 0.5, blink: 0 }, { roll: 0.1 }); break; } st('mike', 1, { mask: 1, reg: k < 0.05 ? 1 : 0, expr: k > 0 ? 'cheer' : 'shock', L: 'up', R: 'up', tuck: 0.35, kick: q(0.8 * Math.sin(f * 0.8), 1), blink: 0 }, { roll: k < 0 ? 0 : lerp(0.35, -0.5, M.smooth(k / tw)) }); break; }
    case 'pull': { const mk = st('mike', 1, { mask: 1, expr: f >= T('water') - 4 ? 'laugh' : 'nervous', L: 'up', R: 'up', look: 0, up: 1, blink: 0, fins: false }, { roll: 0.03 * Math.sin(f * 0.5) }); const cw = A.crew, op = { expr: f >= T('water') - 4 ? 'laugh' : 'nervous', look: 0, headTilt: q(4 * Math.sin(f * 0.35), 1) }, pl = place(C, 'crew', op, cw, {}), hd = (s) => { const h0 = handOf(mk, s), n = [Math.sin(pl.yawAbs), 0, Math.cos(pl.yawAbs)], dp_ = (P) => (P[0] - C.pos[0]) * n[0] + (P[2] - C.pos[2]) * n[2], kz = dp_([pl.x, 0, pl.z]) / dp_(h0), h = [0, 1, 2].map((i) => C.pos[i] + (h0[i] - (i === 1 ? 0.05 : 0) - C.pos[i]) * kz), dx = (h[0] - pl.x) * Math.cos(pl.yawAbs) - (h[2] - pl.z) * Math.sin(pl.yawAbs), dy = h[1] - pl.y, D = dims(CHX.crew), x = Math.abs(dx) / DU, y = -(dy + 0.02) / DU - D.bodyTop; return { k: [q(Math.max(x + 26, 100), 0), q(y * 0.45 + 10, 0)], h: [q(x, 0), q(y, 0)], front: 1 }; };
      st('crew', 14, { ...op, L: hd(-1), R: hd(1), handR: 21, blink: 0 }, {}); break; }
    case 'family': st('mikes', 5, { expr: 'beam', L: 'hang', R: 'hang', headTilt: 3 }); st('wife', 9, { expr: f >= T('wife') ? 'laugh' : 'smile', L: 'hang', R: 'hang', headTilt: -6, look: -0.6 }); st('son1', 3, { expr: f >= T('sons') - 3 ? 'laugh' : 'smile', L: 'hang', R: f >= T('sons') - 3 ? 'up' : 'hip', squash: hit('sons', 0.05) }, { s: 0.82 }); st('son2', 8, { expr: f >= T('sons') - 3 ? 'laugh' : 'beam', L: f >= T('sons') ? 'up' : 'hang', R: 'hip', squash: hit('sons', 0.05) }, { s: 0.82 }); break;
    case 'bones': { const z = f >= T('zero') - 2; st('mikeh', 5, { pose: 'sit', expr: z ? 'laugh' : 'think', L: 'hold', R: z ? 'thumbUp' : 'hold', armBruise: 1, look: 0, headTilt: z ? 4 : -4, squash: hit('zero', 0.04) }); break; }
    case 'bruises': { const k = q(M.smooth(ramp(f, S.a, S.a + 9)), 1); st('mikeh', 5, { pose: 'sit', expr: f >= T('bruisesw') ? 'smirk' : 'think', L: { k: [58, 104], h: [lerp(-20, -44, k), 78], front: 1 }, R: { k: [130, lerp(110, 96, k)], h: [lerp(60, 128, k), lerp(110, -34, k)], front: 1 }, armBruise: 1, look: 1.1, headTilt: 5 }); break; }
    case 'crazier': st('mikeh', 5, { pose: 'sit', expr: f >= T('crazierw') - 2 ? 'sly' : 'smugsmile', L: 'hold', R: f >= T('crazierw') - 4 ? 'pointUp' : 'hold', armBruise: 1, look: 0, headTilt: 6, squash: hit('crazierw', 0.03) }); break;
    case 'before': { const z = f >= T('years') + 4; st('mikey', 6, { expr: z ? 'nervous' : 'shock', L: 'hang', R: 'hang', onHead: 'leaf', look: q(1.4 * Math.sin((f - S.a) * 0.19), 1), headTilt: 4, blink: 0 }); break; }
    case 'crash': st('mikey', 6, { expr: f >= T('planew') ? 'nervous' : 'think', blink: 0, L: 'hip', R: f >= T('planew') - 3 ? { a: 'point', b: 'pointUp', t: 0.2 } : 'chin', onHead: 'leaf', look: f >= T('planew') ? 0 : 1, headTilt: 4 }); break;
    case 'jungle': st('mikey', 6, { expr: 'laugh', L: 'hip', R: { a: 'wave', b: 'reach', t: q(0.5 + 0.5 * Math.sin(f * 0.55), 1) }, onHead: 'leaf', headTilt: 6 }); break;
    case 'lucky': { const z = f >= T('luckiest') - 2; st('mikeb', 5, { expr: 'smile', maskUp: 1, L: z ? 'shrug' : 'hip', R: z ? 'shrug' : 'hang', look: 0, headTilt: z ? 6 : -3, squash: hit('luckiest', 0.03) }); break; }
    case 'unlucky': { const z = f >= T('unluckiest') - 2; st('mikeb', 5, { expr: z ? 'nervous' : 'smile', maskUp: 1, L: z ? 'cheeks' : 'shrug', R: z ? 'cheeks' : 'shrug', look: z ? q(-1.3, 1) : 0, headTilt: z ? 0 : 5, blink: z ? 0 : undefined }); break; }
  }
  return out; };
// the thought bubble with the shark, above and behind his head
const bubble = (T_, out, C, FC, open, f, g) => { if (g <= 0.02) return; const yaw = Math.atan2(C.pos[0] - FC[0], C.pos[2] - FC[2]), fw = [-Math.sin(yaw), 0, -Math.cos(yaw)], s = 0.6 * g, p = [FC[0] + fw[0] * 0.3, FC[1] + 0.76, FC[2] + fw[2] * 0.3], o = { open: q(open, 1), k: 1 };
  out.push({ key: 'shk' + JSON.stringify(o), face: p, draw: (pn) => { const c = pn.g; c.save(); c.translate(300, 540); T_.zcloud(c, 222, 232); c.save(); c.translate(6, 218); c.scale(0.93, 0.93); T_.zshark(c, o); c.restore(); c.restore(); for (const [x, y, r] of [[300, 850, 26], [292, 915, 16]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = '#fdfbff'; c.fill(); c.lineWidth = 6; c.strokeStyle = '#141012'; c.stroke(); } }, x: p[0], y: p[1] - 0.4 * 2.25 * s - 0.02, z: p[2], yawAbs: yaw, roll: 0.03 * Math.sin(f * 0.5), s, tint: '#ffffff', tintMix: 0.2, ground: null, order: 1 }); };
export const fxAt = () => [];
