// Day 7 - Roy Sullivan, the ranger hit by lightning seven times (1942-1977), ~54 s. Zelva-kit look on the Ricks Clips engine. 30 fps.
// Every shot keys on the start of a phrase in the voice (times.js). Hard cuts, camera = HOLD -> ONE FAST MOVE -> HOLD, Roy centred in every shot.
import { M, idle, blinkAt, q, clamp, lerp, lerp3, ramp } from './motion.js';
import { TM, EV, VDUR } from './times.js';
import { CHX } from './chx.js';
import { DU, dims, armMix } from './rig.js';
export const FPS = 30, TOTAL = Math.round(VDUR * 30);
export const MD = [0, 0, 0], TW = [3000, 0, 0], SE = [-3000, 0, 0], RD = [0, 0, 3000], YD = [3000, 0, 3000], ST = [-3000, 0, 3000], TR = [0, 0, -3000], LK = [3000, 0, -3000], PD = [-3000, 0, -3000];
export const ORG = { MD, TW, SE, RD, YD, ST, TR, LK, PD };
const off = (O) => (x, y, z) => [O[0] + x, O[1] + y, O[2] + z];
const md = off(MD), tw = off(TW), se = off(SE), rd = off(RD), yd = off(YD), st = off(ST), tr = off(TR), lk = off(LK), pd = off(PD);
const F = (t) => Math.round(t * 30), T = (k) => F(EV[k]), addv = (a, b) => a.map((v, i) => v + b[i]), RAD = Math.PI / 180;

// shot list: id, light, size, camera cell, main person
const PLAN = [
  ['hook', 'storm', 'CU', 'frame 0: Roy close, hair rising, eyes up, blue flicker; hold -> fast push-in on "lightning" 0.4 s'],
  ['again', 'storm', 'CU', 'the flash, tired face, smoke; hold'],
  ['name', 'sunny', 'MCU', 'young Roy tips his hat; hold -> fast pull-out on "park ranger" 0.45 s: meadow and blue ridges'],
  ['sky', 'sunny', 'MS', 'low angle, the little cloud slides in over his hat; hold -> push-in on "hates" 0.4 s'],
  ['s1', 'tower', 'MS-WS', 'low angle on the lookout balcony, bolt; fast pull-out on "1942" 0.55 s: the whole tower'],
  ['shoe', 'tower', 'MCU', 'he looks at the smoking hole in his boot; hold -> push-in on "hole" 0.4 s'],
  ['okay', 'towerday', 'WS', 'full figure at the foot of the tower, toe through the boot; hold -> push-in on "happens" 0.4 s'],
  ['years', 'season', 'MS', 'one tree, seasons flip, hair turns grey; hold -> fast push-in on "nothing" 0.4 s'],
  ['s2', 'dusk', 'WS', 'the pickup on the mountain road; fast push to the windscreen on "driving" 0.5 s, bolt on "truck"'],
  ['brows', 'dusk', 'CU', 'through the windscreen; hold -> push-in on "eyebrows" 0.35 s, two puffs'],
  ['s3', 'garden', 'WS', 'watering, the cloud peeks over the roof; fast crane up to a high angle on "own" 0.55 s, bolt on "yard"'],
  ['shoulder', 'garden', 'MCU', 'he waters his smoking shoulder; hold -> push-in on "shoulder" 0.35 s'],
  ['safe', 'cabin', 'MS', 'back against the shut door, the cloud at the window; hold -> push-in on "right" 0.4 s'],
  ['s4', 'cabin', 'WS', 'the bolt comes through the window; hold -> jolt pull-back on "Inside" 0.4 s'],
  ['fire4', 'cabin', 'CU', 'deadpan, hair on fire, coffee; hold -> push-in on "fire" 0.4 s'],
  ['sees', 'grey', 'MS', 'beside the truck, the cloud far away behind him; hold -> fast push-in on "sees" 0.4 s'],
  ['away', 'grey', 'WS', 'the truck races towards us; fast pull-out on "drives" 0.45 s, the cloud behind'],
  ['follow', 'grey', 'MCU', 'side window and door mirror; hold -> push-in on "followed" 0.4 s, the cloud grows in the mirror'],
  ['out', 'grey', 'MS', 'he steps out, wipes his brow; the cloud creeps in from above; hold -> push-in on "car" 0.35 s'],
  ['boom5', 'grey', 'MS-WS', 'X-ray flash, the hat flies; fast pull-back on "boom" 0.4 s'],
  ['again5', 'grey', 'CU', 'tight deadpan, hair on fire; hold'],
  ['s6', 'autumn', 'WS', 'he strolls towards us with a stick, the cloud tiptoes behind; hold -> push-in on "walk" 0.45 s'],
  ['ankle', 'autumn', 'WS', 'low angle: bolt at his foot, he hops; hold -> fast arc on "ankle" 0.4 s'],
  ['s7', 'lake', 'WS', 'a small red boat on a turquoise lake; hold -> push-in on "seven" 0.45 s'],
  ['fishing', 'lake', 'MS', 'the bolt; a grilled fish on the line; fast pull-back 0.35 s'],
  ['seven', 'sunny', 'MCU', 'proud, the hat band; hold -> fast push-in on "strikes" 0.4 s'],
  ['age', 'gold2', 'MCU', 'same framing, he ages 30 -> 65 in four flips; hold -> settle'],
  ['hero', 'gold2', 'WS', 'low hero angle; hold -> fast pull-out on "every" 0.5 s'],
  ['record', 'gold', 'MS', 'golden podium, the cup; hold -> push-in on "record" 0.45 s, confetti'],
  ['nobody', 'gold', 'WS', 'the others back off their steps; fast pull-out on "nobody" 0.4 s'],
  ['walk', 'trstorm', 'MS', 'he offers us his hand, people behind him step back, the cloud rolls in; push-in on "Roy" 0.45 s'],
  ['end', 'storm', 'CU', 'fast move onto the hook\'s first framing, hold: loop'],
];
export const SHOTS = PLAN.map(([id, light, size, move], i, A) => ({ id, light, size, move, a: i ? F(TM[id]) : 0, b: i + 1 < A.length ? F(TM[A[i + 1][0]]) - 1 : TOTAL - 1 }));
export const shotAt = (f) => SHOTS.find((S) => f >= S.a && f <= S.b) || SHOTS[SHOTS.length - 1];
const SA = Object.fromEntries(SHOTS.map((S) => [S.id, S])), U = (S, f) => clamp((f - S.a) / Math.max(1, S.b - S.a));
export const MAIN = Object.fromEntries(PLAN.map((p) => [p[0], 'roy'])), SIZE_OF = Object.fromEntries(PLAN.map((p) => [p[0], p[2]])), MOVE_OF = Object.fromEntries(PLAN.map((p) => [p[0], p[3]]));
export const mainOf = () => 'roy';
// the frame each strike lands (one flash per strike, never two within a second)
const HIT = { again: SA.again.a, s1: T('one') + 5, s2: T('truck') + 1, s3: T('yard') + 2, s4: T('inside') + 1, boom5: T('boom') + 1, ankle: T('time') - 1, fishing: T('fishw') + 1 };
export const HITS = HIT;
const hitOf = (f) => { const S = shotAt(f), h = HIT[S.id]; return h == null ? -1e3 : f - h; };
const loopT = (f) => (shotAt(f).id === 'end' ? (f - TOTAL) / 30 : f / 30);

// ---------- lights ----------
const base = { az: 62, el: 46, sky: '#eaf6ff', ground: '#a8c8a0', hemi: 1.8, sun: '#fff2d0', sunI: 1.7, fog: '#cfe8fa', fogNear: 60, fogFar: 620, skyTop: '#3a9cee', skyHor: '#d8f2fd', sat: 1.12, vig: 0.14, shadowExt: 9, tint: '#ffffff', clouds: 1, lamp: 0, waterDeep: '#0f9ca8', waterShal: '#5ce4d6', glint: '#f2fdff' };
export const LIGHTS = {
  storm: { ...base, clouds: 0, az: 110, el: 50, sky: '#b8b0f0', ground: '#4a4478', hemi: 1.15, sun: '#c0c8ff', sunI: 0.75, fog: '#6a5a9c', fogNear: 14, fogFar: 190, skyTop: '#241c4c', skyHor: '#8a74b8', sat: 1.12, vig: 0.4, tint: '#d8d4ff' },
  sunny: { ...base },
  tower: { ...base, clouds: 0, sky: '#d0dcff', ground: '#6a8a8a', hemi: 1.5, sun: '#fff0d0', sunI: 1.1, fog: '#8ea6c8', fogNear: 40, fogFar: 420, skyTop: '#3a4a86', skyHor: '#b8c8e0', vig: 0.26, tint: '#f0f0ff' },
  towerday: { ...base, skyTop: '#58b0ea', skyHor: '#eef4d8', fog: '#dceee0', sun: '#fff0c0' },
  dusk: { ...base, clouds: 0, az: 120, el: 26, sky: '#ffd0c8', ground: '#7a5a8a', hemi: 1.5, sun: '#ffa868', sunI: 1.4, fog: '#e0889a', fogNear: 30, fogFar: 380, skyTop: '#5a3a8c', skyHor: '#ff9a6a', vig: 0.24, tint: '#ffe8dc' },
  garden: { ...base, az: 118, el: 38, sky: '#fff0d0', ground: '#c8b060', hemi: 1.8, sun: '#ffd890', sunI: 1.8, fog: '#ffe6b0', fogNear: 50, fogFar: 460, skyTop: '#58b8d8', skyHor: '#ffeec0', sat: 1.14, tint: '#fff6e6' },
  cabin: { ...base, clouds: 0, az: 70, el: 50, sky: '#fff0dc', ground: '#b87a50', hemi: 1.9, sun: '#ffe0b0', sunI: 0.8, fog: '#d89a68', fogNear: 20, fogFar: 90, skyTop: '#4a4478', skyHor: '#8a86b8', shadowExt: 5, vig: 0.24, tint: '#fff4e6', lamp: 4 },
  grey: { ...base, clouds: 0, sky: '#e0ecff', ground: '#8090a8', hemi: 1.75, sun: '#f4f6ff', sunI: 1.0, fog: '#b0c4dc', fogNear: 34, fogFar: 380, skyTop: '#6a8cc0', skyHor: '#dce8f4', sat: 1.08, vig: 0.2, tint: '#f6f8ff' },
  autumn: { ...base, az: 64, el: 40, sky: '#fff0d8', ground: '#d08848', hemi: 1.75, sun: '#ffe0a0', sunI: 1.7, fog: '#ffe0b8', fogNear: 26, fogFar: 260, skyTop: '#4aa8e0', skyHor: '#fff0cc', sat: 1.14, tint: '#fff8ea' },
  lake: { ...base, sky: '#e4fcff', ground: '#80d8cc', hemi: 1.85, fog: '#d4f8f4', fogNear: 40, fogFar: 420, skyTop: '#28a8e0', skyHor: '#d8fbf4', shadowExt: 6 },
  gold2: { ...base, az: 116, el: 24, sky: '#ffeccc', ground: '#d8a060', hemi: 1.75, sun: '#ffcc80', sunI: 1.7, fog: '#ffdca0', fogNear: 40, fogFar: 420, skyTop: '#f0905a', skyHor: '#ffeaa8', sat: 1.14, tint: '#fff2dc' },
  gold: { ...base, clouds: 0, az: 110, el: 34, sky: '#fff4d8', ground: '#d8b060', hemi: 1.85, sun: '#ffd880', sunI: 1.7, fog: '#ffe4a8', fogNear: 40, fogFar: 380, skyTop: '#ffb03a', skyHor: '#fff2b8', sat: 1.14, tint: '#fff6e2' },
};
LIGHTS.trstorm = { ...LIGHTS.autumn, clouds: 0, sky: '#e0d0e8', ground: '#a06a58', hemi: 1.45, sun: '#ffd0a8', sunI: 1.0, fog: '#b890a8', fogNear: 16, fogFar: 170, skyTop: '#4a3a78', skyHor: '#f0a888', vig: 0.28, tint: '#f8ecf4' };
const SEASON = [
  { ground: '#8ed84a', crown: '#ff9ac4', far: '#8ccc58', skyTop: '#58b8f0', skyHor: '#ffe8f4', fog: '#f0e8f8', snow: 0, p: 'petal' },
  { ground: '#5cb832', crown: '#3f9c30', far: '#58a83a', skyTop: '#1a90f0', skyHor: '#c8f0ff', fog: '#c8ecfa', snow: 0, p: null },
  { ground: '#e0a040', crown: '#f0702a', far: '#e08a34', skyTop: '#5a9ad0', skyHor: '#ffe4b8', fog: '#ffe0b8', snow: 0, p: 'leaf' },
  { ground: '#f0f6ff', crown: null, far: '#c8d8ea', skyTop: '#88b0dc', skyHor: '#f0f8ff', fog: '#e8f2fc', snow: 1, p: 'snow' }];
const seasonIdx = (f) => { const S = SA.years, e = T('nothing') - 3, n = 6; return f >= e ? n - 1 : clamp(n - 1, Math.floor((f - S.a - 5) / ((e - S.a - 5) / (n - 0.6))), 0, n - 1); };
const seasonOf = (f) => SEASON[((seasonIdx(f) % 4) + 4) % 4];
export const lightFor = (S, f = S.a) => { if (S.light !== 'season') return { ...LIGHTS[S.light] }; const s = seasonOf(f); return { ...base, skyTop: s.skyTop, skyHor: s.skyHor, fog: s.fog, ground: s.snow ? '#c8d8f0' : '#a8c8a0', sat: 1.14 }; };

// ---------- geometry ----------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const orb = (P, az, el, d) => [P[0] + d * Math.cos(el * RAD) * Math.sin(az * RAD), P[1] + d * Math.sin(el * RAD), P[2] + d * Math.cos(el * RAD) * Math.cos(az * RAD)];
export const burst = (f, t0, df, tEnd, cr = 0.2) => { const x = f / 30 - t0; if (x <= 0) return 0; if (x < df) return (1 - cr) * M.smooth(x / df); return 1 - cr + cr * clamp((x - df) / Math.max(0.1, tEnd - t0 - df)); };
export const HEAD_TOP = 205 * DU, CHIN = 70 * DU, HALF = 142 * DU;
const royAt = (f) => { const id = shotAt(f).id; if (['name', 'sky', 's1', 'shoe', 'okay'].includes(id)) return 'roy42'; if (id === 'years') { const i = seasonIdx(f); return i < 2 ? 'roy42' : i < 4 ? 'roy55' : 'roy69'; } if (id === 'age') return ['roy42', 'roy55', 'roy72', 'roy77'][ageIdx(f)]; if (['s2', 'brows', 's3', 'shoulder'].includes(id)) return 'roy69'; if (['safe', 's4', 'fire4', 'sees', 'away', 'follow', 'out', 'boom5', 'again5'].includes(id)) return 'roy72'; return 'roy77'; };
const ageIdx = (f) => { const S = SA.age, L = T('years35') + 4 - S.a; return clamp(Math.floor((f - S.a) / (L / 3)), 0, 3); };
const FH = (who, pose) => -(dims(CHX[who], pose).hcy + 30) * DU;                                  // feet (or seat) -> face height
const H0 = FH('roy77'), HS = FH('roy77', 'sit');
export const faceOf = (a) => a.face;
const SEAT = [0.34, 1.0, 0.12], BOAT = [0, 0.33, 0];
const sm = (f, k, n = 6) => M.smooth(ramp(f, T(k) - 2, T(k) - 2 + n));
export const MOF = md(0, H0, 0);
// jump when the bolt lands: up, squash, down
const jump = (d, h = 0.22, n = 12) => (d < 0 || d > n ? 0 : h * 4 * (d / n) * (1 - d / n));
const bobT = (f) => 0.018 * Math.sin(f * 0.9) + 0.01 * Math.sin(f * 2.1);
const facesAt = (f) => { const S = shotAt(f), t = f / 30, lt = loopT(f), u = U(S, f), d = hitOf(f), br = 0.005 * Math.sin(lt * 2.4);
  switch (S.id) {
    case 'hook': case 'end': return { roy: addv(MOF, [0, br, 0]) };
    case 'again': return { roy: addv(MOF, [0, jump(d, 0.05, 6), 0]) };
    case 'name': case 'sky': case 'seven': case 'age': case 'hero': { const sq = S.id === 'age' ? 0 : 0; return { roy: addv(MOF, [0, br + sq, 0]) }; }
    case 's1': return { roy: tw(0.05 * Math.sin(Math.max(0, d) * 0.5) * Math.exp(-Math.max(0, d) / 30), 7.4 + H0 + jump(d, 0.25, 11), 0.55) };
    case 'shoe': return { roy: tw(0, 7.4 + H0 + br, 0.55) };
    case 'okay': return { roy: tw(0, H0 + br, 3.6) };
    case 'years': { const i = seasonIdx(f), w = T('nothing') - SA.years.a; void w; void i; return { roy: se(0, H0 + br, 0) }; }
    case 's2': case 'brows': case 'away': case 'follow': return { roy: rd(SEAT[0], SEAT[1] + HS + (S.id === 'brows' && f > SA.brows.a + 6 ? 0.3 : 1) * bobT(f) + (S.id === 's2' ? jump(d, 0.04, 7) : 0), SEAT[2]) };
    case 's3': return { roy: yd(0, H0 + br + jump(d, 0.22, 11), 0) };
    case 'shoulder': return { roy: yd(0, H0 + br, 0) };
    case 'safe': return { roy: st(0, H0 + 0.012 * Math.sin(t * 5), -1.36) };
    case 's4': return { roy: st(0.1, H0 + br + jump(d, 0.24, 11), 0.1) };
    case 'fire4': return { roy: st(0.1, H0 + br, 0.1) };
    case 'sees': return { roy: rd(-2.0, H0 + br, 1.4) };
    case 'out': return { roy: rd(lerp(-1.75, -2.0, M.smooth(ramp(f, S.a, S.a + 9))), H0 + br, 1.4) };
    case 'boom5': return { roy: rd(-2.0, H0 + jump(d, 0.3, 12), 1.4) };
    case 'again5': return { roy: rd(-2.0, H0 + br, 1.4) };
    case 's6': return { roy: tr(0.05 * Math.sin(t * 5.6), H0 + 0.035 * Math.abs(Math.sin(t * 5.6)), 0) };
    case 'ankle': { const h = d < 0 ? 0 : d < 11 ? jump(d, 0.24, 11) : 0.11 * Math.abs(Math.sin((d - 11) * 0.33)); return { roy: tr(d < 11 ? 0 : 0.1 * Math.sin((d - 11) * 0.165), H0 + h, 0) }; }
    case 's7': case 'fishing': return { roy: lk(0, BOAT[1] + HS + 0.03 * Math.sin(t * 1.9) + (S.id === 'fishing' ? jump(d, 0.2, 10) : 0), 0) };
    case 'record': return { roy: pd(0, 1.0 + H0 + 0.05 * Math.abs(Math.sin((f - S.a) * 0.3)) * ramp(f, T('recordw') - 2, T('recordw') + 3), 0) };
    case 'nobody': { const k = M.smooth(ramp(f, T('nobodyw') + 13, S.b - 8)), hp = (a, o) => 0.04 * Math.abs(Math.sin(f * 0.5 + o)) * (k > 0.02 && k < 0.98 ? 1 : 0); const step = (h) => lerp(h, 0, M.smooth(clamp((k - 0.22) / 0.2))); return { roy: pd(0, 1.0 + H0 + br, 0), w1: pd(-1.15 - 0.5 * k, step(0.62) + FH('w1') + hp(0, 0), -2.2 * k), w2: pd(1.15 + 0.5 * k, step(0.42) + FH('w2') + hp(0, 1), -2.2 * k) }; }
    case 'walk': { const k = M.smooth(ramp(f, T('go') - 2, T('royq') + 6)), hp = (o) => 0.05 * Math.abs(Math.sin(f * 0.42 + o)) * (k > 0.02 && k < 0.98 ? 1 : 0); return { roy: tr(0, H0 + br, 0), w1: tr(-0.92 - 0.35 * k, FH('w1') + hp(0), -1.5 - 3.4 * k), w2: tr(1.05 + 0.4 * k, FH('w2') + hp(1), -1.6 - 3.6 * k), w3: tr(-0.38 - 0.2 * k, FH('w3') + hp(2), -2.2 - 3.6 * k), w4: tr(0.5 + 0.25 * k, FH('w4') + hp(3), -2.6 - 3.6 * k) }; }
  } return {}; };

// ---------- cameras: [az, el, d, fov, fx, face y (0..1 of the height)] around the face ----------
const HOOK_A = [-7, -3, 1.72, 56, 0, 0.48];
const CAM = {
  hook: { A: HOOK_A, B: [3, 1, 1.34, 54, 0, 0.5], t: EV.lightning - 0.1, df: 0.45, dr: 0.1 },
  again: { A: [3, 1, 1.42, 54, 0, 0.5], B: [2.5, 1, 1.38, 54, 0, 0.5], t: TM.again, df: 0.6, cr: 0 },
  name: { A: [12, 0, 1.75, 48, 0, 0.45], B: [-6, 2, 4.4, 48, 0, 0.42], t: EV.park - 0.12, df: 0.5, dr: 0.06, cr: 0.16 },
  sky: { A: [-14, -14, 3.0, 52, 0, 0.55], B: [6, -16, 1.9, 54, 0, 0.55], t: EV.hates - 0.08, df: 0.45, dr: 0.08 },
  s1: { A: [10, -12, 2.6, 50, 0, 0.5], B: [-14, -15, 11.5, 50, 0, 0.4], t: EV.y42 - 0.14, df: 0.6, dr: 0.04, cr: 0.1 },
  shoe: { A: [-10, 2, 2.6, 46, -0.12, 0.44], B: [2, 0, 2.0, 46, -0.12, 0.44], t: EV.hole - 0.02, df: 0.42, dr: 0.1 },
  okay: { A: [10, 0, 4.7, 46, 0, 0.36], B: [-4, 0, 2.5, 46, 0, 0.42], t: EV.happens - 0.1, df: 0.45, dr: 0.08 },
  years: { A: [-3, 1, 4.6, 46, -0.03, 0.44], B: [0, -3, 1.75, 46, 0, 0.5], t: EV.nothing - 0.08, df: 0.45, dr: 0.08 },
  s2: { A: [22, 3, 9.5, 46, 0, 0.47], B: [-4, 2, 3.0, 46, 0, 0.46], t: EV.driving - 0.16, df: 0.55, dr: 0.05, cr: 0.1 },
  brows: { A: [-8, 1, 2.0, 46, 0, 0.45], B: [3, 0, 1.6, 46, 0, 0.45], t: EV.browsw - 0.06, df: 0.38, dr: 0.12 },
  s3: { A: [-10, -2, 4.9, 48, 0, 0.55], B: [16, 38, 4.4, 48, 0, 0.42], t: EV.own - 0.1, df: 0.55, dr: 0.05, cr: 0.1 },
  shoulder: { A: [-12, 1, 2.5, 46, -0.04, 0.46], B: [-2, 0, 1.75, 46, -0.05, 0.46], t: EV.shoulderw - 0.06, df: 0.4, dr: 0.1 },
  safe: { A: [-24, 1, 3.3, 48, -0.12, 0.44], B: [-14, 0, 2.3, 48, -0.12, 0.45], t: EV.right - 0.12, df: 0.42, dr: 0.12 },
  s4: { A: [-12, 1, 1.95, 50, -0.02, 0.46], B: [-20, 4, 3.5, 54, -0.05, 0.45], t: EV.inside - 0.04, df: 0.4, dr: 0.12 },
  fire4: { A: [8, 0, 2.2, 46, -0.02, 0.5], B: [0, -1, 1.6, 46, -0.02, 0.52], t: EV.firew - 0.08, df: 0.42, dr: 0.12 },
  sees: { A: [16, 1, 4.0, 48, -0.04, 0.46], B: [6, 0, 1.9, 48, -0.05, 0.47], t: EV.seesw - 0.06, df: 0.45, dr: 0.12 },
  away: { A: [-14, -4, 3.4, 50, 0, 0.5], B: [14, 2, 8.4, 50, 0, 0.5], t: EV.drives - 0.02, df: 0.5, dr: 0.05, cr: 0.12 },
  follow: { A: [70, 2, 3.4, 48, 0.12, 0.45], B: [66, 1, 2.55, 48, 0.13, 0.45], t: EV.followed - 0.06, df: 0.42, dr: 0.12 },
  out: { A: [-18, 2, 3.4, 48, 0, 0.5], B: [-6, -4, 2.3, 48, 0, 0.53], t: EV.car - 0.1, df: 0.42, dr: 0.12 },
  boom5: { A: [0, -2, 2.0, 52, 0, 0.55], B: [-10, -4, 4.6, 54, 0, 0.5], t: EV.boom + 0.12, df: 0.42, dr: 0.06 },
  again5: { A: [5, 0, 1.62, 46, 0, 0.55], B: [5, 0, 1.58, 46, 0, 0.55], t: TM.again5, df: 0.6, cr: 0 },
  s6: { A: [-16, 3, 5.6, 46, 0, 0.42], B: [4, 0, 2.7, 46, 0, 0.45], t: EV.walkw - 0.14, df: 0.5, dr: 0.12 },
  ankle: { A: [-10, -13, 4.3, 52, 0, 0.38], B: [22, -10, 3.6, 52, 0, 0.36], t: EV.anklew - 0.12, df: 0.45, dr: 0.1 },
  s7: { A: [-20, 4, 6.4, 44, -0.04, 0.47], B: [-6, 3, 3.6, 44, -0.06, 0.45], t: EV.sevenw - 0.08, df: 0.45, dr: 0.06 },
  fishing: { A: [6, 1, 2.6, 48, -0.06, 0.5], B: [14, 3, 3.9, 48, -0.06, 0.48], t: EV.fishw + 0.1, df: 0.4, dr: 0.06 },
  seven: { A: [-12, 2, 2.6, 46, 0, 0.46], B: [0, 4, 1.5, 46, 0, 0.54], t: EV.strikes - 0.1, df: 0.42, dr: 0.12 },
  age: { A: [0, 0, 1.95, 46, 0, 0.48], B: [0, 0, 1.8, 46, 0, 0.48], t: EV.years35 + 0.12, df: 0.4, dr: 0.3 },
  hero: { A: [8, -8, 2.5, 50, 0, 0.47], B: [-8, -11, 5.6, 50, 0, 0.42], t: EV.every - 0.12, df: 0.5, dr: 0.06 },
  record: { A: [-10, 0, 4.4, 46, -0.03, 0.45], B: [2, -4, 2.4, 46, -0.04, 0.47], t: EV.recordw - 0.14, df: 0.45, dr: 0.1 },
  nobody: { A: [4, -1, 3.0, 50, 0, 0.46], B: [-3, 1, 7.4, 50, 0, 0.44], t: EV.nobodyw + 0.02, df: 0.45, dr: 0.06, cr: 0.12 },
  walk: { A: [-8, 1, 3.7, 48, 0, 0.45], B: [2, -2, 2.15, 48, 0, 0.47], t: EV.royq - 0.12, df: 0.45, dr: 0.14 },
  end: { A: [10, 3, 3.2, 54, 0.02, 0.46], B: HOOK_A, t: TM.end + 0.12, df: 0.5, cr: 0 },
};
const aim = (c, P, fx, fy, asp) => {
  const th = Math.tan(c.fov / 2 * RAD); let v = addv(c.pos, P.map((x) => -x)), d = Math.hypot(...v);
  const dmin = Math.max(HEAD_TOP / ((fy - 0.025) * 2 * th), HALF / (0.93 * (1 - 2 * Math.abs(fx)) * th * asp));
  if (d < dmin) { v = v.map((x) => x * dmin / d); d = dmin; }
  const pos = addv(P, v), rn = Math.hypot(v[0], v[2]) || 1, sx = -fx * 2 * d * th * asp, up = Math.cos(Math.asin(clamp(v[1] / d, -1, 1)));
  return { ...c, pos, look: [P[0] + v[2] / rn * sx, P[1] - d * (1 - 2 * fy) * th / up, P[2] - v[0] / rn * sx] }; };
const FACE0 = { s2: () => rd(SEAT[0], SEAT[1] + HS, SEAT[2]), s6: () => tr(0, H0 + 0.02, 0), ankle: () => tr(0, H0 + 0.05, 0), out: () => rd(-2.0, H0, 1.4) };
FACE0.brows = FACE0.away = FACE0.follow = FACE0.s2;
export const mainFaces = (f) => [facesAt(f).roy];
export const camAt = (f) => {
  const S = shotAt(f), c = CAM[S.id], dr = 0.55 * (c.dr ?? 0.16), k = dr * M.smooth(clamp((f - S.a) / Math.max(1, F(c.t) - S.a))) + (1 - dr) * burst(f, c.t, c.df, (S.b + 1) / 30, 0.55 * (c.cr ?? 0.2)), p = c.A.map((v, i) => (i === 2 ? v * (c.B[i] / v) ** k : lerp(v, c.B[i], k)));   // distance eases in log space: an even zoom
  let P = FACE0[S.id] ? FACE0[S.id]() : mainFaces(S.a)[0]; if (S.id === 'end' || S.id === 'hook' || S.id === 'again') P = MOF; if (S.id === 'follow' || S.id === 'away' || S.id === 's2' || S.id === 'brows') P = addv(P, [0, 0.4 * (mainFaces(f)[0][1] - P[1]), 0]);
  const o = aim({ pos: orb(P, p[0], p[1], p[2]), fov: p[3] }, P, p[4], p[5], 1080 / 1920); o.roll = 0; o.flash = 0;
  const gy = { TW: 0.3 }; void gy; if (S.id !== 's1' && S.id !== 'shoe' && o.pos[1] < 0.28) o.pos[1] = 0.28;
  const d = hitOf(f); if (d >= 0 && d < 9) { o.flash = d === 0 ? 0.45 : 0.8 * (1 - (d - 1) / 8) ** 1.7; if (S.id === 'again') o.flash = 0.9 * (1 - d / 9) ** 1.6; if (xrayAt(f)) o.flash = 0; else if (S.id === 'boom5' && d > 0) o.flash = 0.6 * (1 - (d - 1) / 8); }
  if (d >= 0 && d < 9) { const s = (d % 2 ? -1 : 1) * 0.032 * (1 - d / 9), D = dist(o.pos, o.look); o.look = addv(o.look, [s * D * 0.25, s * D * 0.4, 0]); o.roll += s * 26; }
  return o; };
export const whipFrames = () => [];
export const CUTS = SHOTS.map((S) => ({ id: S.id, a: S.a, b: S.b }));
export const dofAt = (f) => { const S = shotAt(f), C = camAt(f), d = dist(C.pos, mainFaces(f)[0]); const k = { s1: 0, okay: 0, s2: 0, away: 0, nobody: 0, s7: 0, hero: 0, s3: 0, follow: 0, safe: 0, s4: 0, sees: 0, s6: 0, ankle: 0, walk: 0, out: 0, boom5: 0, fishing: 0, sky: 1, record: 1 }; return { focus: d, cinf: k[S.id] ?? 3, near: 0.2 }; };

// ---------- the cloud: p = centre, s = size, lean/sq = body language ----------
const cloudAt = (f) => { const S = shotAt(f), t = f / 30, lt = loopT(f), u = U(S, f), d = hitOf(f), FC = facesAt(f).roy, h = (x, y, z, s, e = {}) => ({ p: addv(FC, [x, y, z]), s, lean: 0.06 * Math.sin(lt * 2.1), sq: 0.04 * Math.sin(lt * 3.3), ...e }), wind = d < 0 && d > -9 ? 0.22 * M.smooth((d + 9) / 9) : 0, spit = d >= 0 && d < 10 ? -0.3 * (1 - d / 10) : 0, sq = wind + spit;
  switch (S.id) {
    case 'hook': case 'end': return h(0.03 * Math.sin(lt * 1.3), 1.05, -0.35, 0.62);
    case 'again': return h(0, 1.05, -0.35, 0.62, { sq: spit });
    case 'sky': { const k = M.back(ramp(f, S.a + 4, S.a + 18), 1.3), g = sm(f, 'hates', 8); return h(lerp(-1.9, 0.02, k), 0.92 + 0.06 * Math.sin(t * 3), -0.2, 0.5 + 0.06 * g, { lean: lerp(-0.35, 0, k) + 0.09 * g * Math.sin(f * 0.9), sq: 0.1 * g * Math.sin(f * 0.45) }); }
    case 's1': return h(0.12, 1.75 + 0.05 * Math.sin(t * 3) + (0.25 - jump(d, 0.25, 11)), 0.55, 0.62, { sq });
    case 'shoe': return h(0.75, 1.0 + 0.03 * Math.sin(t * 3), -0.2, 0.3, { lean: 0.12 * Math.sin(f * 0.7) });      // it giggles
    case 'okay': return h(lerp(0.9, 3.4, M.smooth(ramp(f, S.a, S.a + 50))), 1.5 + 0.08 * Math.sin(t * 5), -1.6, 0.42, { lean: -0.2 });
    case 's2': return h(-0.1, 1.6 + 0.06 * Math.sin(t * 5), -0.6, 0.7, { sq, lean: 0.12 });
    case 's3': { const k = M.smooth(ramp(f, S.a + 2, T('own') - 5)); return f < T('own') - 1 ? { p: yd(-1.1 + 0.4 * k, lerp(4.4, 6.9, k), -9.6), s: 1.35, lean: 0.1 * Math.sin(t * 3), sq: 0.05 * Math.sin(t * 4) } : h(-0.1, 1.5 - jump(d, 0.22, 11), -0.5, 0.55, { sq }); }
    case 'safe': return { p: st(1.42 + 0.06 * Math.sin(t * 2.2), 1.68 + 0.04 * Math.sin(t * 3.1), -2.75), s: 0.72, lean: 0.12 * Math.sin(t * 2.2), sq: 0.04 * Math.sin(t * 4) };
    case 's4': return { p: st(1.45, 1.75, -2.6), s: 0.78, lean: 0.1, sq };
    case 'fire4': return { p: st(1.4, 1.75, -2.75), s: 0.7, lean: 0.14 * Math.sin(f * 0.7), sq: 0.05 * Math.sin(f * 0.5) };
    case 'sees': { const k = u; return { p: rd(lerp(-7.4, -5.0, k), lerp(6.9, 6.0, k) + 0.1 * Math.sin(t * 3), -18 + 4 * k), s: 1.9, lean: 0.15, sq: 0.05 * Math.sin(t * 3) }; }
    case 'away': return { p: rd(0.2 + 0.7 * Math.sin(t * 2.4), 3.9 + 0.2 * Math.sin(t * 5.1), lerp(-7.5, -2.8, M.smooth(u))), s: 1.05, lean: 0.3 * Math.cos(t * 2.4), sq: 0.08 * Math.sin(t * 9) };
    case 'out': { const k = M.smooth(ramp(f, S.a + 12, S.b)); return h(-0.06, lerp(2.5, 1.12, k), -0.25, 0.55, { sq: 0.05 * Math.sin(t * 6) }); }
    case 'boom5': return h(-0.06, 1.4 - jump(d, 0.3, 12), -0.35, 0.6, { sq });
    case 's6': { const p = Math.floor(f / 9) + M.smooth((f % 9) / 5); return h(0.5 + 0.05 * Math.sin(p * 3.14), 0.95 + 0.05 * Math.abs(Math.sin(p * 3.14)), -1.7, 0.42, { lean: 0.12 * Math.sin(p * 3.14) }); }   // tiptoes behind him
    case 'ankle': return { p: tr(0.95, 2.5 + 0.05 * Math.sin(t * 3), -0.35), s: 0.5, lean: d < 0 ? 0.2 : 0.14 * Math.sin(f * 0.7), sq };
    case 's7': { const k = M.smooth(ramp(f, S.a, S.b)); return h(lerp(-2.6, -0.9, k), 1.5 + 0.05 * Math.sin(t * 3), -1.6, 0.6, { lean: -0.12 }); }
    case 'fishing': return h(-0.05, 1.42 - jump(d, 0.2, 10), -0.35, 0.56, { sq });
    case 'nobody': { const k = M.smooth(ramp(f, T('breakw') - 4, S.b)); return h(lerp(2.8, 1.25, k), 1.75, -1.2, 0.6, { lean: 0.15 }); }
    case 'walk': { const k = M.back(ramp(f, T('walk2') - 6, T('royq') + 4), 1.15); return h(lerp(2.6, 0.1, k), lerp(1.5, 1.0, k), -0.5, 0.55, { lean: 0.2 * (1 - k) }); }
  } return null; };
const SPD = { s2: 13, brows: 5, away: 17, follow: 15 };
export const xrayAt = (f) => { const d = hitOf(f); return shotAt(f).id === 'boom5' && d >= 1 && d <= 4; };

// ---------- what the world does ----------
export const worldAt = (f) => { const S = shotAt(f), t = f / 30, lt = loopT(f), u = U(S, f), C = camAt(f), yawC = Math.atan2(C.pos[0] - C.look[0], C.pos[2] - C.look[2]), right = [Math.cos(yawC), 0, -Math.sin(yawC)], fwd = [-Math.sin(yawC), 0, -Math.cos(yawC)], FC = mainFaces(f)[0], d = hitOf(f);
  const rel = (P, r, y, z) => [P[0] + right[0] * r + fwd[0] * z, P[1] + y, P[2] + right[2] * r + fwd[2] * z];
  const setOf = { storm: 'MD', sunny: 'MD', gold2: 'MD', tower: 'TW', towerday: 'TW', season: 'SE', dusk: 'RD', grey: 'RD', garden: 'YD', cabin: 'ST', autumn: 'TR', trstorm: 'TR', lake: 'LK', gold: 'PD' };
  const W = { set: setOf[S.light], clouds: lightFor(S, f).clouds, t: lt, right, fwd, face: FC, cloud: cloudAt(f), rain: 0, bolts: [], smoke: [], spray: [], sparks: [], sil: 0 };
  const smoke = (p, t0, o = {}) => W.smoke.push({ p, t0, rate: 7, r: 0.085, up: 0.5, dark: 0, ...o });
  if (S.light === 'storm') W.rain = 130;
  if (S.id === 'again') { smoke(rel(FC, -0.22, 0.46, 0.05), S.a - 12, { rate: 9, dark: 1 }); smoke(rel(FC, 0.24, 0.44, 0.05), S.a - 12, { rate: 8, dark: 1 }); W.sparks.push({ p: rel(FC, 0, 0.42, -0.1), k: d / 16, n: 14, r: 0.7 }); }
  const cl = W.cloud, bolt = (b, o = {}) => { if (d >= 0 && d < 6 && cl) W.bolts.push({ a: addv(cl.p, [0, -0.25 * cl.s, 0]), b, w: 0.5, seed: d >> 1, ...o }); if (d >= 0 && d < 18) { W.sparks.push({ p: b, k: d / 18, n: 16, r: o.sr || 0.8 }); W.boom = { p: b, i: (S.id === 's2' ? 5 : 15) * (1 - d / 18) }; } };
  const top = addv(FC, [0, 0.5, 0.06]);
  if (S.id === 's1') { bolt(top); if (d > 2) { smoke(rel(tw(0.12, 7.45, 0.7), 0, 0, -0.1), HIT.s1 + 2, { r: 0.13 }); smoke(addv(top, [0, 0, -0.1]), HIT.s1 + 2, {}); } W.sway = 0.028 * Math.exp(-Math.max(0, d) / 22) * Math.sin(Math.max(0, d) * 0.55); W.rain = 70; }
  if (S.id === 'shoe') { W.boot = 1; const h = handAt(f, 'roy', 1); smoke(rel(h, 0.12, 0.02, -0.04), S.a - 20, { rate: 6, r: 0.06 }); }
  if (S.id === 'okay') smoke(tw(0.13, 0.12, 3.68), S.a - 20, { rate: 5, r: 0.055, up: 0.4 });
  if (S.id === 'years') { const s = seasonOf(f); W.season = s; W.part = s.p; }
  if (S.id === 'name' || S.id === 'okay') W.birds = 5;
  if (S.id === 's2' || S.id === 'brows' || S.id === 'away' || S.id === 'follow') { W.drive = SPD[S.id] * t; W.bob = bobT(f); W.wind = S.id === 'away' ? 10 : S.id === 's2' ? 6 : 0; }
  if (S.id === 's2') { bolt(rd(SEAT[0], 2.64, 0.1), { w: 0.6 }); if (d > 3) smoke(rd(0.3, 2.68, 0.1), HIT.s2 + 3, { r: 0.16, back: 3 }); }
  if (S.id === 'brows') { const e = f - T('browsw') - 1; if (e >= 0 && e < 40) for (const s of [-1, 1]) W.spray.push({ kind: 'puff', p: rel(FC, s * 0.13, 0.14, -0.12), k: e / 24, n: 7, r: 0.2, s: 0.11, up: 0.1, seed: 5 + s }); }
  if (S.id === 's3') { bolt(addv(FC, [0.2, 0.1, 0.06])); W.pour = f < HIT.s3 ? 'canOut' : null; if (d > 2) smoke(addv(FC, [0.17, -0.12, -0.08]), HIT.s3 + 2, {}); }
  if (S.id === 'shoulder') { W.pour = 'canTip'; const z = f >= T('shoulderw'); smoke(rel(FC, 0.25, -0.14, 0.12), S.a - 14, { rate: z ? 10 : 7, r: 0.055, side: 0.3, bias: 0.25 }); }
  if (S.id === 's4') { if (d >= 0 && d < 6) { W.bolts.push({ a: st(1.4, 1.9, -1.9), b: addv(FC, [0.05, 0.42, 0.02]), w: 0.42, seed: d >> 1 }); } if (d >= 0 && d < 18) { W.sparks.push({ p: top, k: d / 18, n: 18, r: 0.8 }); W.boom = { p: top, i: 14 * (1 - d / 18) }; } if (d > 2) smoke(addv(top, [0, 0.2, -0.1]), HIT.s4 + 2, { dark: 1 }); }
  if (S.id === 'fire4') smoke(addv(FC, [0, 0.72, -0.1]), S.a - 30, { rate: 9, dark: 1, r: 0.1, up: 0.7 });
  if (S.id === 's4' || S.id === 'fire4' || S.id === 'safe') { W.rainOut = 1; W.lampFlick = S.id === 's4' && d >= 0 && d < 20 ? (d % 6 < 3 ? 0.5 : 1) : 1; }
  if (['sees', 'out', 'boom5', 'again5'].includes(S.id)) { W.drive = 7; W.parked = 1; }
  if (S.id === 'follow') W.mirror = { p: rel(FC, -0.36, -0.06, -1.12), s: 0.135, k: M.smooth(ramp(f, S.a, T('followed') + 12)) };
  if (S.id === 'boom5') { bolt(top, { w: 0.6 }); if (xrayAt(f)) W.sil = 1; if (d > 5) smoke(addv(FC, [0, 0.8, -0.1]), HIT.boom5 + 5, { dark: 1, rate: 10, r: 0.13, up: 0.8 }); }
  if (S.id === 'again5') { smoke(addv(FC, [0, 0.72, -0.1]), S.a - 30, { rate: 10, dark: 1, r: 0.1, up: 0.8 }); }
  if (S.set === 'TR' || S.light === 'autumn' || S.light === 'trstorm') { W.walkZ = S.id === 's6' ? 1.35 * t : S.id === 'ankle' ? 1.35 * (SA.s6.b / 30) : 3; W.part = 'leaf'; }
  if (S.id === 'ankle') { const an = tr(0.16, 0.16, 0.1); if (d >= 0 && d < 6) W.bolts.push({ a: addv(cl.p, [0, -0.2, 0]), b: an, w: 0.36, seed: d >> 1 }); if (d >= 0 && d < 18) { W.sparks.push({ p: an, k: d / 18, n: 16, r: 0.7 }); W.boom = { p: an, i: 6 * (1 - d / 18) }; } if (d > 3) smoke(rel(FC, 0.24, -0.86, 0.1), HIT.ankle + 3, { r: 0.045, side: 0.2, bias: 0.3 }); }
  if (S.set === 'LK' || S.light === 'lake') { W.boatY = 0.03 * Math.sin(t * 1.9); W.boatR = 0.03 * Math.sin(t * 1.6) + (d >= 0 ? 0.12 * Math.exp(-d / 14) * Math.sin(d * 0.5) : 0); W.fish = S.id === 'fishing' ? { d } : null; W.birds = S.id === 's7' ? 4 : 0; }
  if (S.id === 'fishing') { bolt(addv(top, [0.05, 0, 0])); if (d > 2) smoke(addv(top, [0, 0, -0.1]), HIT.fishing + 2, { dark: 1 }); if (d >= 0) W.spray.push({ kind: 'drop', p: lk(0, 0.1, 0.9), k: d / 26, n: 40, r: 1.7, s: 0.09, up: 1.9, seed: 3 }); }
  if (S.id === 'hero' || S.id === 'record' || S.id === 'nobody') W.rays = { p: rel(FC, 0, 0.1, 4.6), s: 9, o: 0.24 };
  if (S.id === 'hero' || S.id === 'seven' || (S.id === 'age' && ageIdx(f) > 1)) { smoke(addv(FC, [0.1, 0.52, -0.08]), S.a - 40, { rate: 4, r: 0.05, up: 0.35 }); W.birds = S.id === 'hero' ? 5 : 0; }
  if (S.id === 'record') W.conf = (f - T('world') + 4) / 30; if (S.id === 'nobody') W.conf = (f - T('world') + 4) / 30;
  if (S.id === 'walk') W.rain = 0;
  if (cl && ['sky', 's2', 'away', 's6', 'walk', 's7', 'okay', 'ankle', 'nobody', 'sees', 'out', 'safe', 'fire4'].includes(S.id)) W.drizzle = 1;
  return W; };

// ---------- actors ----------
const SC = 1.15;
const card = (T_, key, opts, a) => ({ opts, ch: key, key: key + JSON.stringify(opts), draw: (p) => { const g = p.g; g.save(); g.translate(300, 975); g.scale(SC, SC); T_.zrick(g, CHX[key], opts); g.restore(); }, ...a });
const opt = (f, seed, o = {}) => { const I = idle(f, seed); return { ...o, blink: o.blink ?? blinkAt(f, seed), headTilt: q(I.headTilt * 0.6 + (o.headTilt || 0), 1) }; };
// a rolled card turns around the face, so the head never leaves its place
const place = (C, key, opts, face, { s = 1, roll = 0, flip = false } = {}) => { const h = FH(key, opts.pose) * s, yaw = Math.atan2(C.pos[0] - face[0], C.pos[2] - face[2]), r = [Math.cos(yaw), 0, -Math.sin(yaw)], sx = -h * Math.sin(roll), cy = h * Math.cos(roll); return { face, x: face[0] - r[0] * sx, y: face[1] - cy, z: face[2] - r[2] * sx, yawAbs: yaw, roll, s, flip }; };
const handOf = (a, side) => { const o = CHX[a.ch], h = armMix(o, a.opts.pose, side, a.opts[side < 0 ? 'L' : 'R'], dims(o, a.opts.pose))[2], s = a.s || 1, X = h[0] * DU * s, Y = -h[1] * DU * s, c = Math.cos(a.roll), n = Math.sin(a.roll), x = X * c - Y * n, y = X * n + Y * c; return [a.x + x * Math.cos(a.yawAbs), a.y + y, a.z - x * Math.sin(a.yawAbs)]; };
export const handAt = (f, who, side) => { const a = actorsAt(f, null).find((x) => x.who === who); return a ? handOf(a, side) : null; };
export const handOfs = (f, side, dx, dy) => { const h = handAt(f, 'roy', side), a = actorsAt(f, null).find((x) => x.who === 'roy'); return [h[0] + dx * DU * Math.cos(a.yawAbs), h[1] - dy * DU, h[2] - dx * DU * Math.sin(a.yawAbs)]; };
const blueK = (lt) => { const x = ((lt % 0.93) + 0.93) % 0.93; return Math.exp(-((x - 0.42) ** 2) / 0.006); };   // about one soft blue glow a second
export const actorsAt = (f, T_) => { const S = shotAt(f), C = camAt(f), A = facesAt(f), out = [], L = lightFor(S, f), t = f / 30, lt = loopT(f), u = U(S, f), d = hitOf(f), key = royAt(f), sd = Math.floor(f / 3) % 20;
  const GY = { hook: 0, end: 0, again: 0, name: 0, sky: 0, seven: 0, age: 0, hero: 0, s1: 7.4, shoe: 7.4, okay: 0, years: 0, s3: 0, shoulder: 0, safe: 0, s4: 0, fire4: 0, sees: 0, out: 0, boom5: 0, again5: 0, s6: 0, ankle: 0, record: 1, nobody: 1, walk: 0 };
  const roy = (o, x = {}, e = {}) => { const op = opt(f, 1, o); if (xrayAt(f)) op.xray = 1; const a = card(T_, key, op, { who: 'roy', ...place(C, key, op, A.roy, x), tint: L.tint, tintMix: 0.2, ground: GY[S.id] ?? null, ...e }); out.push(a); return a; };
  const other = (who, seed, o, e = {}) => { const op = opt(f, seed, o); out.push(card(T_, who, op, { who, ...place(C, who, op, A[who], {}), tint: L.tint, tintMix: 0.2, ground: 0, ...e })); };
  const sq = (k, a = 0.04) => { const e = f - T(k); return e >= 0 && e < 6 ? q(a * (1 - e / 6) * (e % 2 ? -1 : 1), 3) : 0; };
  const zap = d >= 0 && d < 10, zsq = zap ? q((d % 2 ? -0.05 : 0.05) * (1 - d / 10), 3) : 0, pop = d >= 0 && d < 22 ? q(M.back(clamp(d / 5), 2) * (1 - M.smooth(clamp((d - 9) / 12))), 1) : 0;
  const hd = (k, n = 8) => q(M.smooth(ramp(f, k, k + n)), 1);
  switch (S.id) {
    case 'hook': case 'end': { const k = S.id === 'end' ? 0.35 : lerp(0.35, 1, M.smooth(ramp(f, 6, T('lightning') + 4))), b = blueK(lt), z = S.id === 'hook' && f >= T('lightning') - 2; roy({ expr: z ? 'nervous' : 'nervous', up: S.id === 'end' ? 0.4 : q(lerp(0.4, 1, M.smooth(ramp(f, 4, 26))), 1), look: q(0.25 * Math.sin(lt * 1.7), 1), stand: q(k, 1), fseed: Math.floor((lt + 100) * 10) % 40, hatTilt: q(-3 + 2 * Math.sin(lt * 3), 0), L: 'hang', R: 'hang', n: 6, flick: q(0.5 + 0.5 * Math.sin(lt * 9), 1) || 0.1, burn: 3, blink: S.id === 'end' || f < 12 ? 0 : undefined }, {}, { tint: b > 0.02 ? mixHex('#d8d4ff', '#7ab4ff', b) : '#d8d4ff', tintMix: 0.2 * (1 - b) }); break; }
    case 'again': roy({ expr: d < 5 ? 'shock' : 'tired', soot: 1, singe: 1, stand: q(lerp(0.9, 0.3, M.smooth(ramp(d, 2, 10))), 1), fseed: sd, hatTilt: q(lerp(-4, 9, M.smooth(ramp(d, 2, 8))), 0), L: 'hang', R: 'hang', n: 7, pop, burn: 3, look: 0, blink: d < 6 ? 0 : d > 14 && d < 18 ? 1 : 0, squash: zsq, headTilt: 2 }); break;
    case 'name': { const z = f >= T('park') - 4, k = hd(S.a + 5, 7) * (1 - hd(T('park') - 6, 7)); roy({ expr: z ? 'beam' : 'smile', L: 'hip', R: { a: z ? 'wave' : 'hang', b: 'shadeH', t: 0 } && (k > 0.05 ? { k: [lerp(108, 132, k), lerp(90, 20, k)], h: [lerp(100, 128, k), lerp(150, -150, k)] } : z ? { a: 'hang', b: 'wave', t: hd(T('park'), 8) } : 'hang'), hatUp: q(9 * k, 0), hatTilt: q(-9 * k, 0), n: 0, headTilt: q(4 * k, 1), squash: sq('park', 0.03) }); break; }
    case 'sky': { const z = f >= T('hates') - 2; roy({ expr: z ? 'nervous' : 'think', up: 1, look: q(z ? 0 : lerp(-1.2, 0, u * 2), 1), L: z ? 'shrug' : 'hip', R: z ? 'shrug' : { a: 'hang', b: 'hip', t: 1 }, n: 0, blink: z ? 0 : undefined, headTilt: z ? 0 : -4 }); break; }
    case 's1': roy({ expr: d < 0 ? (d > -10 ? 'nervous' : 'smile') : 'shock', up: d < 0 && d > -10 ? 1 : 0, L: d < 0 ? 'hip' : 'up', R: d < 0 ? 'shade' : 'up', stand: d >= 0 ? q(1 - M.smooth(ramp(d, 14, 40)) * 0.7, 1) : 0, fseed: sd, n: d >= 0 ? 1 : 0, pop, blink: d >= -8 ? 0 : undefined, squash: zsq, soot: d >= 0 ? 0.4 : 0 }); break;
    case 'shoe': { const z = f >= T('hole'); roy({ expr: z ? 'shock' : 'think', L: z ? 'cheeks' : 'hang', R: 'holdUp', propR: 'boot', n: 1, look: z ? 0 : 1.4, soot: 0.4, blink: z ? 0 : undefined, headTilt: 5, squash: sq('hole', 0.03) }); break; }
    case 'okay': { const z = f >= T('bad') - 3, h = f >= T('happens') - 2; roy({ expr: h ? 'smile' : z ? 'oops' : 'think', L: z ? { a: 'hang', b: 'shrug', t: hd(T('bad') - 3, 6) } : 'hip', R: z ? { a: 'hang', b: 'shrug', t: hd(T('bad') - 3, 6) } : 'hang', toe: q(0.5 + 0.5 * Math.sin(f * 0.7), 1), n: 1, headTilt: z ? 7 : -3, look: z ? 0 : 1 }); break; }
    case 'years': { const i = seasonIdx(f), z = f >= T('nothing') - 3, S0 = SA.years.a + 5, stp = (T('nothing') - 3 - S0) / 5.4, e = clamp(((f - S0) % stp) / 5), flp = !z && f > S0 ? q(0.06 * (1 - e) * (i % 2 ? 1 : -1), 3) : 0; const P = [['smile', 'hip', 'hang'], ['smugsmile', 'cross', 'cross'], ['think', 'hip', 'shade'], ['nervous', 'hug', 'hug'], ['smile', 'hip', 'wave'], ['squint', 'hip', 'shade']][Math.max(0, i)]; roy({ expr: P[0], L: P[1], R: P[2], look: q(z ? 0.9 * Math.sin((f - T('nothing')) * 0.16) : i % 2 ? 1 : -1, 1), up: z ? 0.9 : i > 1 ? 0.7 : 0, n: 1, squash: flp, blink: z ? 0 : undefined }); break; }
    case 's2': roy({ pose: 'sit', expr: d < 0 ? 'smile' : 'shock', L: 'wheel', R: 'wheel', wheel: q(0.12 * Math.sin(t * 5), 2), n: d >= 0 ? 2 : 1, pop, stand: d >= 0 ? 0.4 : 0, fseed: sd, burn: d >= 0 ? 1 : 0, soot: d >= 1 ? 0.5 : 0, squash: zsq, blink: d >= 0 ? 0 : undefined, look: d < 0 ? q(0.6 * Math.sin(t * 2), 1) : 0 }); break;
    case 'brows': { const e = f - T('browsw') - 1, gone = e >= 1; roy({ pose: 'sit', expr: gone ? 'tired' : 'oops', brow: gone ? 0 : 1, brSm: 1, soot: 0.5, L: 'wheel', R: gone ? 'wheel' : 'wheel', wheel: q(0.08 * Math.sin(t * 5), 2), n: 2, burn: 1, up: gone && e < 14 ? 1 : 0, look: 0, blink: gone ? (e > 18 && e < 22 ? 1 : 0) : undefined, stand: 0.2, fseed: sd }); break; }
    case 's3': roy({ expr: d < 0 ? 'beam' : 'shock', brow: 0.5, L: d < 0 ? 'hip' : 'up', R: d < 0 ? { a: 'holdUp', b: 'reach', t: q(0.12 + 0.05 * Math.sin(t * 5), 2) } : 'up', propR: d < 0 ? 'canOut' : null, n: d >= 0 ? 3 : 2, pop, burn: 1, stand: d >= 0 ? 0.8 : 0, fseed: sd, burnS: d >= 1 ? 1 : 0, soot: d >= 1 ? 0.3 : 0, squash: zsq, blink: d >= 0 ? 0 : undefined, headTilt: d < 0 ? 4 : 0 }); break;
    case 'shoulder': { const z = f >= T('shoulderw') - 2; roy({ expr: z ? 'sigh' : 'tired', brow: 0.5, L: 'hang', R: { k: [116, -10], h: [118, q(-86 + 3 * Math.sin(f * 0.6), 0)] }, propR: 'canTip', burnS: 1, n: 3, burn: 1, soot: 0.3, look: 0.9, headTilt: -5 }); break; }
    case 'safe': { const z = f >= T('right') - 3; roy({ expr: z ? 'smile' : 'sigh', L: 'door', R: 'door', n: 3, burn: 1, look: z ? q(1.2 * M.smooth(ramp(f, T('right'), T('right') + 7)), 1) : 0, squash: q(0.014 * Math.sin(t * 5), 3), headTilt: z ? 5 : -4 }); break; }
    case 's4': roy({ expr: d < 0 ? (d > -10 ? 'nervous' : 'think') : 'shock', L: d < 0 ? 'hang' : 'up', R: d < 0 ? (d > -10 ? 'cheeks' : 'hang') : 'up', look: d < 0 ? 1.4 : 0, stand: d >= 0 ? 1 : 0, noHat: d >= 1 ? 1 : 0, n: 3, burn: 1, fseed: sd, fire: d >= 5 ? q(M.back(clamp((d - 5) / 7), 1.5), 1) : 0, singe: 1, soot: d >= 1 ? 0.6 : 0, squash: zsq, blink: d >= -8 ? 0 : undefined }); if (d >= 1) hatCard(T_, out, C, addv(A.roy, [-0.2 - 0.02 * d, 0.62 + 1.5 * (d / 20) - 1.6 * (d / 20) ** 2, 0.06]), -0.09 * d, { n: 4, burn: 2, pop: 0 }, L); break;
    case 'fire4': { const z = f >= T('firew') - 2, sp = hd(T('firew') + 6, 7); roy({ expr: 'tired', noHat: 1, fire: 1, singe: 1, fseed: sd, soot: 0.6, L: 'hang', R: { k: [lerp(118, 112, sp), lerp(108, 100, sp)], h: [lerp(120, 84, sp), lerp(34, -10, sp)] }, propR: 'mug', up: z && sp < 0.3 ? 1 : 0, look: 0, blink: f % 40 > 35 ? 1 : 0 }); break; }
    case 'sees': { const z = f >= T('seesw') - 3; roy({ expr: z ? 'nervous' : 'smile', L: z ? 'cheeks' : 'hip', R: z ? { a: 'hang', b: 'pointUp', t: 0 } : 'hang', n: 4, burn: 2, look: z ? -1.5 : 0.6, up: z ? 0.5 : 0, blink: z ? 0 : undefined, headTilt: z ? -7 : 3, squash: sq('seesw', 0.03) }); break; }
    case 'away': roy({ pose: 'sit', expr: 'nervous', L: 'wheel', R: 'wheel', wheel: q(0.4 * Math.sin(t * 9), 2), n: 4, burn: 2, look: q(0.5 * Math.sin(t * 6), 1), blink: 0 }); break;
    case 'follow': { const z = f >= T('followed') - 3; roy({ pose: 'sit', expr: z ? 'shock' : 'nervous', L: 'wheel', R: 'wheel', wheel: q(0.12 * Math.sin(t * 6), 2), n: 4, burn: 2, look: -1.5, blink: 0, headTilt: z ? -6 : -3, squash: sq('followed', 0.03) }); break; }
    case 'out': { const z = f >= T('car') - 2; roy({ expr: z ? 'nervous' : 'sigh', L: 'hip', R: z ? { a: 'brow', b: 'hang', t: hd(T('car') - 2, 7) } : 'brow', n: 4, burn: 2, look: 0, up: z ? q(M.smooth(ramp(f, T('car') + 2, T('car') + 10)), 1) : 0, blink: z ? 0 : undefined }); break; }
    case 'boom5': { const fl = clamp((d - 4) / 8); roy({ expr: d < 0 ? 'nervous' : 'shock', up: d < 0 ? 1 : 0, L: d < 0 ? 'hang' : 'up', R: d < 0 ? 'hang' : 'up', stand: d >= 0 ? 1 : 0, noHat: d >= 5 ? 1 : 0, n: 5, burn: 2, fseed: sd, fire: d >= 5 ? q(M.back(fl, 1.6), 1) : 0, singe: 1, soot: d >= 5 ? 0.8 : 0, squash: zsq, blink: 0 }); if (d >= 5) { const k = (d - 4) / 30; hatCard(T_, out, C, addv(MOB(), [0.95 * k, 0.72 + 3.6 * k - 3.4 * k * k, 0.05]), 7 * k, { n: 5, burn: 2 }, L); } break; }
    case 'again5': roy({ expr: 'tired', noHat: 1, fire: 1, singe: 1, fseed: sd, soot: 1, brow: 0.5, L: 'hang', R: 'hang', look: 0, blink: u > 0.55 && u < 0.78 ? 1 : 0 }); break;
    case 's6': { const w = q((t * 0.89) % 1, 2); roy({ expr: f >= T('walkw') ? 'beam' : 'smile', walk: w, L: { a: 'hang', b: 'hip', t: q(0.3 + 0.3 * Math.sin(t * 5.6), 1) }, R: { a: 'holdUp', b: 'torch', t: q(0.5 + 0.5 * Math.sin(t * 5.6), 1) }, propR: 'stick', n: 5, burn: 2, headTilt: q(4 * Math.sin(t * 5.6), 1) }, { roll: 0.025 * Math.sin(t * 5.6) }); break; }
    case 'ankle': roy({ expr: d < 0 ? 'smile' : d < 12 ? 'shock' : f >= T('anklew') - 2 ? 'gulp' : 'nervous', L: d < 0 ? 'hang' : d < 10 ? 'up' : { k: [86, 170], h: [-34, 286], front: 1 }, R: d < 0 ? 'hang' : d < 10 ? 'up' : { k: [112, 160], h: [78, 292], front: 1 }, hop: d >= 1 ? 1 : 0, n: d >= 0 ? 6 : 5, pop, burn: 3, stand: d >= 0 && d < 24 ? 0.6 : 0, fseed: sd, squash: zsq, blink: d >= 0 ? 0 : undefined }, { roll: d > 11 ? 0.06 * Math.sin((d - 11) * 0.33) : 0 }); break;
    case 's7': roy({ pose: 'sit', expr: f >= T('sevenw') ? 'beam' : 'smile', L: 'hold', R: 'hold', propR: 'rod', n: 6, burn: 3, look: q(-0.8 + 1.6 * u, 1) }, { roll: 0.02 * Math.sin(t * 1.6) }); break;
    case 'fishing': { const z = d > 14; roy({ pose: 'sit', expr: d < 0 ? 'beam' : z ? 'tired' : 'shock', L: 'hold', R: 'hold', propR: 'rod', n: d >= 0 ? 7 : 6, pop, burn: 3, burnC: d >= 1 ? 1 : 0, soot: d >= 1 ? 1 : 0, stand: d >= 0 ? q(lerp(1, 0.4, M.smooth(ramp(d, 8, 20))), 1) : 0, singe: 1, fseed: sd, squash: zsq, blink: 0 }, { roll: 0.02 * Math.sin(t * 1.6) }); break; }
    case 'seven': { const k = hd(S.a + 2, 7); roy({ expr: 'proud', L: 'hip', R: { k: [lerp(100, 134, k), lerp(110, 24, k)], h: [lerp(92, 128, k), lerp(160, -150, k)] }, n: 7, pop: q(clamp(1 - Math.abs(f - T('strikes') - 6) / 9) * 0.7, 1), burn: 3, headTilt: 3, up: k > 0.6 && f < T('strikes') ? 0.6 : 0 }); break; }
    case 'age': { const i = ageIdx(f), L0 = (T('years35') + 4 - S.a) / 3, e = clamp(((f - S.a) % L0) / 5), P = [['smile', 0, 0], ['oops', 2, 0], ['tired', 4, 1], ['smile', 7, 3]][i]; roy({ expr: P[0], L: 'hip', R: 'hang', n: P[1], burn: P[2], squash: f < T('years35') + 9 ? q(0.05 * (1 - e) * (i % 2 ? 1 : -1), 3) : 0, soot: i === 2 ? 0.5 : i === 3 ? 0.3 : 0, look: 0, blink: 0 }); break; }
    case 'hero': { const z = f >= T('every') - 3; roy({ expr: z ? 'proud' : 'beam', L: 'hip', R: 'hip', n: 7, burn: 3, soot: 0.3, headTilt: z ? -3 : 3, squash: sq('survived', 0.03) }); break; }
    case 'record': { const z = f >= T('recordw') - 3; roy({ expr: z ? 'cheer' : 'proud', L: z ? 'up' : 'hip', R: { k: [lerp(118, 132, z ? 1 : 0.5), 30], h: [q(lerp(124, 150, z ? 1 : 0.3), 0), q((z ? -56 : 30) + 5 * Math.sin(f * 0.6), 0)] }, propR: 'cup', n: 7, burn: 3, blink: z ? 0 : undefined }); break; }
    case 'nobody': { const z = f >= T('nobodyw'), sh = q(9 * Math.sin(f * 0.75), 0); other('w1', 14, { expr: z ? 'nervous' : 'smile', L: z ? 'shrug' : 'hang', R: z ? 'shrug' : 'hang', walk: z ? q((f * 0.05) % 1, 1) : undefined, headTilt: z ? sh : 0, look: z ? 1 : 0.6 }, { ground: null }); other('w2', 9, { expr: z ? 'shock' : 'smile', L: z ? 'wall' : 'hang', R: z ? 'wall' : 'hang', walk: z ? q((f * 0.05) % 1, 1) : undefined, headTilt: z ? -sh : 0, look: z ? -1 : -0.6 }, { ground: null }); roy({ expr: z ? (f >= T('breakw') ? 'oops' : 'smile') : 'beam', L: 'hip', R: { k: [124, 60], h: [136, 6] }, propR: 'cup', n: 7, burn: 3, look: z ? q(-1.4 + 2.8 * M.smooth(ramp(f, T('nobodyw') + 8, T('breakw') + 4)), 1) : 0 }, {}, { order: 3 }); break; }
    case 'walk': { const z = f >= T('go') - 2, bk = { w1: ['nervous', 'wall', 'wall'], w2: ['shock', 'cheeks', 'cheeks'], w3: ['gulp', 'hang', 'hang'], w4: ['nervous', 'wall', 'wall'] }; for (const w of ['w4', 'w3', 'w2', 'w1']) other(w, 9 + w.charCodeAt(1), { expr: z ? bk[w][0] : 'smile', L: z ? bk[w][1] : 'hang', R: z ? bk[w][2] : 'hang', walk: z && f < T('royq') + 6 ? q((f * 0.055 + w.charCodeAt(1) * 0.3) % 1, 1) : undefined, blink: z ? 0 : undefined }); const k = hd(T('would') - 2, 8); roy({ expr: f >= T('walk2') ? 'beam' : 'smile', L: 'hip', R: { k: [lerp(100, 112, k), lerp(110, 116, k)], h: [lerp(94, 96, k), lerp(180, 96, k)], front: k > 0.4 ? 1 : 0 }, offer: k > 0.4 ? 1 : 0, n: 7, burn: 3, soot: 0.3, headTilt: 5, up: 0 }, {}, { order: 4 }); break; }
  }
  return out; };
const MOB = () => rd(-2.0, H0, 1.4);
const mixHex = (a, b, k) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], q(k, 1))).toString(16).padStart(2, '0')).join(''); };
// the hat on its own (blown off): p = middle of the brim
const hatCard = (T_, out, C, p, roll, o, L) => { const yaw = Math.atan2(C.pos[0] - p[0], C.pos[2] - p[2]), h = 1.1, r = [Math.cos(yaw), 0, -Math.sin(yaw)], sx = -h * Math.sin(roll), cy = h * Math.cos(roll), op = { ...o };
  out.push({ key: 'hat' + JSON.stringify(op), opts: op, draw: (pn) => { const g = pn.g; g.save(); g.translate(300, 975 - h / 2.25 * 1000); g.scale(SC, SC); T_.zhat(g, 0, 0, CHX.roy77, op, 0); g.restore(); }, x: p[0] - r[0] * sx, y: p[1] - cy, z: p[2] - r[2] * sx, yawAbs: yaw, roll, s: 1, tint: L.tint, tintMix: 0.2, ground: null, order: 3 }); };
export const fxAt = () => [];
