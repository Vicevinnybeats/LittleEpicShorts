// Day 4 - US Airways Flight 1549, 15 January 2009 (true story), ~53 s. Zelva-kit look on the Ricks Clips engine. 30 fps.
// Every shot keys on the exact start of a phrase in the voice (times.js). Grammar: hard cuts on the phrase, camera = HOLD -> ONE FAST MOVE
// -> HOLD, a person on screen and centred in every shot (behind the glass in the exterior shots). A countdown clock runs from 208 to 000.
import { M, idle, blinkAt, walk, q, clamp, lerp, lerp3, ramp } from './motion.js';
import { TM, EV, VDUR } from './times.js';
import { CHX } from './chx.js';
import { DU, dims, armMix } from './rig.js';
export const FPS = 30, TOTAL = Math.round(VDUR * 30);
export const PLOT = [155, 0], ROWD = 0.95;   // the free roof plot in the city (x, z), cabin seat pitch
const F = (t) => Math.round(t * 30), T = (k) => F(EV[k]);
const addv = (a, b) => a.map((v, i) => v + b[i]);

// shot list: id, light, set, size, camera cell, main person(s)
const PLAN = [
  ['hook', 'crisis', 'ck', 'CU', 'frame 0: held on Sully in the cockpit, warning light, clock 208, towers rising in the window; hold -> fast push-in on "engines" 0.4 s', 'sully'],
  ['above', 'air', 'ex', 'CU-MS', 'passenger in the window -> fast pull-out on "above New York" 0.5 s: the plane over the towers', 'red'],
  ['people', 'cabin', 'cb', 'MS', 'the cabin, row behind row of faces; hold -> fast push-in on "fifty-five" 0.45 s', ['biz', 'girl']],
  ['secs', 'crisis', 'ck', 'CU', 'the clock big over Sully; hold -> short fast push-in on "eight" 0.4 s', 'sully'],
  ['normal', 'cockpit', 'ck', 'MS', 'two-shot, relaxed, coffee; hold', ['fo', 'sully']],
  ['birds', 'air', 'ex', 'MS', 'nose: geese come in; hold -> fast push-in on "birds" 0.35 s', 'sully'],
  ['thump', 'air', 'ex', 'MS', 'window over the engine: thump, thump, feathers; two kicks', 'gran'],
  ['dead', 'air', 'ex', 'MS', 'the fan winds down, goes dark, smoke; hold -> fast push-in on "dead" 0.4 s', 'biz'],
  ['grabs', 'crisis', 'ck', 'MS', 'hands slam on the wheel; hold -> fast push-in on "controls" 0.4 s', 'sully'],
  ['tower', 'tower', 'tw', 'MS', 'controller in the tower; hold -> fast push-in on "come back" 0.4 s', 'tower'],
  ['unable', 'crisis', 'ck', 'CU', 'the airport tiny in his side window; hold -> fast push-in on "unable" 0.35 s', 'sully'],
  ['another', 'crisis', 'ck', 'MCU', 'the first officer points at another tiny runway; hold', 'fo'],
  ['canhe', 'air', 'ex', 'MS', 'gliding nose-on, the runway far off behind; hold -> fast arc 0.45 s', 'sully'],
  ['cantdo', 'crisis', 'ck', 'ECU', 'hold -> fast push-in to his eyes on "can\'t" 0.35 s', 'sully'],
  ['where', 'air', 'ex', 'MS-WS', 'high: hold on the windscreen -> fast crane-out on "plane" 0.6 s: towers everywhere', 'sully'],
  ['middle', 'street', 'rf', 'MS', 'roof terrace: the airliner roars over a woman with a broom; low, hold', 'sweep'],
  ['hudson', 'crisis', 'ck', 'MCU', 'calm; the river in his window; hold -> push-in on "Hudson" 0.35 s', 'sully'],
  ['notair', 'tower', 'tw', 'CU', 'hold: dead-pan controller', 'tower'],
  ['river', 'street', 'pr', 'MS-CU', 'hard cut: a New Yorker on an icy pier; hold -> fast push-in on "January" 0.35 s', 'nyer'],
  ['brace', 'cabin', 'cb', 'MS', 'everybody bends down; hold with shake', ['biz', 'girl']],
  ['land', 'street', 'pr', 'MS', 'from the pier: the whole airliner comes down over the bridge and hits the river behind him, two walls of spray; hold with a hard shake', 'nyer'],
  ['splash', 'water', 'ex', 'MS', 'belly on the river, walls of spray; fast pull-back 0.4 s with shake', 'sully'],
  ['floats', 'water', 'ex', 'CU-MS', 'quiet: the clock runs out beside his face; hold -> long crane-out on "floats" 0.7 s: the whole airliner afloat', 'sully'],
  ['climb', 'water', 'ex', 'MS', 'the wing full of people; hold -> fast truck-in on "wings" 0.45 s', 'girl'],
  ['freezing', 'water', 'ex', 'CU', 'hold: shivering, icicles -> push-in on "freezing" 0.35 s', 'big'],
  ['ferries', 'water', 'fe', 'MS', 'three ferries race at the camera, the skipper in the bow; fast arc 0.5 s', 'skipper'],
  ['stays', 'flood', 'cb', 'MCU', 'hold: he does not move -> push-in on "doesn\'t" 0.35 s', 'sully'],
  ['filling', 'flood', 'cb', 'WS', 'low over the rising water; hold', 'sully'],
  ['walks', 'flood', 'cb', 'MS', 'truck back with him as he wades', 'sully'],
  ['twice', 'flood', 'cb', 'CU', 'from the seats, he wades past again; fast push 0.3 s', 'sully'],
  ['checks', 'flood', 'cb', 'MS', 'torch over the empty seats; hold -> fast arc on "nobody" 0.45 s', 'sully'],
  ['nobody', 'water', 'ex', 'MS', 'the last one out of the exit, onto the wing; hold', 'sully'],
  ['all', 'gold', 'fe', 'MS', 'everybody on the ferry deck; hold -> fast push-in on "all alive" 0.5 s', 'sully'],
  ['trusted', 'gold', 'fe', 'CU', 'Sully in a blanket asks us; hold -> short push-in on "river" 0.35 s', 'sully'],
  ['end', 'crisis', 'ck', 'CU', 'lands on frame 0 and holds: the loop closes', 'sully'],
];
export const SHOTS = PLAN.map(([id, light, set, size, move], i, A) => ({ id, light, set, size, move, split: false, a: i ? F(TM[id]) : 0, b: i + 1 < A.length ? F(TM[A[i + 1][0]]) - 1 : TOTAL - 1 }));
export const shotAt = (f) => SHOTS.find((S) => f >= S.a && f <= S.b) || SHOTS[SHOTS.length - 1];
const U = (S, f) => clamp((f - S.a) / Math.max(1, S.b - S.a));

// ---------- lights: a cold, bright January afternoon ----------
const base = { az: 48, el: 34, sky: '#e6f2ff', ground: '#b4c4d8', hemi: 1.75, sun: '#fff0d4', sunI: 1.75, fog: '#d4e8f6', fogNear: 160, fogFar: 1150, skyTop: '#4f9fe0', skyHor: '#dceefa', sat: 1.12, vig: 0.15, shadowExt: 14, tint: '#fffaf4' };
const inn = { ...base, hemi: 2.0, sunI: 0.9, ground: '#c8c0c0', shadowExt: 4, tint: '#fffaf2' };
export const LIGHTS = { air: { ...base }, water: { ...base, az: 60, el: 38, shadowExt: 18 }, street: { ...base, az: 56, el: 44, shadowExt: 12 }, tower: { ...inn, az: 70 }, cockpit: { ...inn }, cabin: { ...inn, hemi: 2.25 },
  crisis: { ...inn, sky: '#dfe6f8', skyTop: '#6a90b8', skyHor: '#d2dfe8', fog: '#cddbe6', hemi: 1.8 },
  flood: { ...inn, sky: '#a8c8e4', ground: '#6a8aa4', hemi: 1.6, sunI: 0.5, tint: '#d4e6f6', vig: 0.26, sat: 1.05 },
  gold: { ...base, az: 40, el: 22, sun: '#ffc27a', sunI: 2.1, sky: '#ffe6d0', skyTop: '#ff9f7a', skyHor: '#ffe4a8', fog: '#ffdcae', tint: '#ffedd8', sat: 1.14 } };
const blinkOn = (f) => (((f % 15) + 15) % 15) < 8;   // warning lamp: on at frame 0 (and at the loop point: TOTAL is folded onto 0)
const loopF = (f) => (shotAt(f).id === 'end' ? f - TOTAL : f);
export const lightFor = (S, f = 0) => { const L = { ...LIGHTS[S.light] }; if (S.light === 'crisis' && blinkOn(loopF(f))) L.gain = '#ffe2da'; return L; };

// ---------- the clock: 208 until the engines die, 000 on "it floats" ----------
const count = (f) => { const S = shotAt(f).id; if (['hook', 'secs', 'end'].includes(S)) return 208; return Math.max(0, Math.min(208, Math.ceil(208 * (EV.it - f / 30) / (EV.it - EV.deadw)))); };

// ---------- people ----------
const RD = Math.PI / 180, dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const orb = (P, az, el, d) => [P[0] + d * Math.cos(el * RD) * Math.sin(az * RD), P[1] + d * Math.sin(el * RD), P[2] + d * Math.cos(el * RD) * Math.cos(az * RD)];
export const burst = (f, t0, df, tEnd, cr = 0.2) => { const x = f / 30 - t0; if (x <= 0) return 0; if (x < df) return (1 - cr) * M.smooth(x / df); return 1 - cr + cr * clamp((x - df) / Math.max(0.1, tEnd - t0 - df)); };
export const MAIN = Object.fromEntries(PLAN.map((p) => [p[0], p[5]])), SIZE_OF = Object.fromEntries(PLAN.map((p) => [p[0], p[3]])), MOVE_OF = Object.fromEntries(PLAN.map((p) => [p[0], p[4]]));
export const mainOf = (f) => MAIN[shotAt(f).id];
export const HEAD_TOP = 160 * DU, CHIN = 70 * DU;
export const faceOf = (a) => { const s = a.s || 1; return [a.x, (a.y0 ?? a.y) - (dims(CHX[a.who], a.opts.pose).hcy + 30 + 150 * (a.opts.brace || 0)) * DU * s, a.z]; };

// ---------- cameras: [az, el, d, fov, fx, face y (0..1 of the height)] around the face (or the pair's midpoint) ----------
const HOOK_A = [-60, -3, 1.8, 56, -0.1, 0.53];
const CAM = {
  hook: { A: HOOK_A, B: [-54, -2, 1.36, 56, -0.08, 0.55], t: EV.enginesw - 0.1, df: 0.5, dr: 0.12 },
  above: { A: [90, 8, 2.0, 50, 0, 0.44], B: [56, 20, 6.4, 58, 0, 0.36], t: TM.above + 0.45, df: 0.6, cr: 0.14, dr: 0.08 },
  people: { A: [0, 14, 4.4, 46, 0, 0.42], B: [0, 12, 2.9, 46, 0, 0.44], t: EV.fifty - 0.1, df: 0.5, dr: 0.8 },
  secs: { A: [-22, 0, 2.5, 48, 0, 0.55], B: [-12, 0, 1.85, 48, 0, 0.58], t: EV.eight - 0.1, df: 0.45 },
  normal: { A: [-12, 7, 3.4, 48, 0, 0.5], B: [-21, 6, 3.0, 48, 0, 0.5], t: TM.normal, df: 1.4, cr: 0, dr: 0 },
  birds: { A: [10, 12, 5.4, 52, 0, 0.45], B: [6, 11, 4.4, 52, 0, 0.46], t: EV.birdsw - 0.12, df: 0.36 },
  thump: { A: [-60, -2, 5.8, 56, 0.08, 0.33], B: [-60, -3, 5.4, 56, 0.08, 0.33], t: TM.thump + 0.1, df: 0.6 },
  dead: { A: [58, -2, 6.0, 56, -0.1, 0.33], B: [52, -4, 4.6, 56, -0.12, 0.33], t: EV.deadw - 0.1, df: 0.45 },
  grabs: { A: [-24, 6, 3.0, 48, 0, 0.44], B: [-8, 2, 1.85, 48, 0, 0.52], t: EV.controls - 0.15, df: 0.5 },
  tower: { A: [-22, 4, 3.6, 44, 0, 0.42], B: [-6, 2, 1.9, 44, 0, 0.44], t: EV.come - 0.1, df: 0.5, dr: 0.9 },
  unable: { A: [-58, 2, 2.4, 52, -0.12, 0.52], B: [-54, 1, 1.66, 52, -0.11, 0.54], t: EV.were - 0.05, df: 0.45 },
  another: { A: [54, 2, 1.95, 54, 0.12, 0.53], B: [56, 2, 1.85, 54, 0.12, 0.53], t: TM.another + 0.2, df: 1, cr: 0.1 },
  canhe: { A: [-24, 20, 6.6, 54, 0, 0.5], B: [12, 19, 5.2, 54, 0, 0.52], t: EV.make - 0.1, df: 0.55 },
  cantdo: { A: [-30, -2, 1.9, 46, 0, 0.47], B: [-24, -2, 1.02, 46, 0, 0.47], t: EV.cant - 0.1, df: 0.42 },
  where: { A: [10, 18, 4.0, 52, 0, 0.46], B: [22, 38, 9.0, 60, 0, 0.42], t: EV.land - 0.05, df: 0.7, cr: 0.12, dr: 0.06 },
  middle: { A: [10, -14, 3.6, 66, 0, 0.6], B: [6, -16, 3.2, 66, 0, 0.6], t: TM.middle + 0.1, df: 1.0, cr: 0.1 },
  hudson: { A: [-60, 5, 2.2, 52, -0.1, 0.52], B: [-55, 4, 1.6, 52, -0.09, 0.54], t: EV.hudsonw - 0.15, df: 0.42 },
  notair: { A: [8, 0, 1.9, 42, 0, 0.45], B: [6, 0, 1.75, 42, 0, 0.45], t: TM.notair + 0.1, df: 0.9, cr: 0.1 },
  river: { A: [-14, 7, 4.3, 48, 0, 0.42], B: [-4, 2, 1.7, 48, 0, 0.46], t: EV.january - 0.1, df: 0.45, dr: 0.06 },
  brace: { A: [0, 15, 3.5, 48, 0, 0.42], B: [0, 17, 3.0, 48, 0, 0.47], t: TM.brace + 0.1, df: 0.8, cr: 0.1 },
  land: { A: [0, 17, 2.9, 58, 0, 0.545], B: [0, 17, 2.65, 58, 0, 0.545], t: EV.impact, df: 0.4, cr: 0.1, dr: 0 },
  splash: { A: [12, 12, 4.6, 56, 0.12, 0.44], B: [4, 13, 7.0, 60, 0.08, 0.4], t: TM.splash, df: 0.4, cr: 0.16, dr: 0 },
  floats: { A: [-4, 13, 2.6, 48, 0.1, 0.42], B: [40, 21, 45, 52, -0.15, 0.45], t: EV.it - 0.08, df: 0.7, cr: 0.1, dr: 0 },
  climb: { A: [-66, 13, 7.4, 50, 0, 0.42], B: [-58, 10, 5.2, 50, 0, 0.42], t: EV.wings - 0.35, df: 0.5, dr: 0.8, cr: 0.6 },
  freezing: { A: [-150, 6, 2.6, 46, 0, 0.44], B: [-146, 3, 1.6, 46, 0, 0.46], t: EV.freezingw - 0.1, df: 0.42 },
  ferries: { A: [-26, 7, 9.5, 54, 0, 0.42], B: [12, 4, 5.6, 54, 0, 0.42], t: EV.racing - 0.25, df: 0.6 },
  stays: { A: [-10, -2, 3.0, 46, 0, 0.42], B: [0, 0, 1.7, 46, 0, 0.44], t: EV.doesnt - 0.05, df: 0.42 },
  filling: { A: [0, -4, 4.9, 48, 0, 0.42], B: [0, -4, 4.3, 48, 0, 0.42], t: TM.filling + 0.2, df: 1.5, cr: 0.1 },
  walks: { A: [-4, 2, 3.0, 48, 0, 0.42], B: [4, 0, 2.6, 48, 0, 0.42], t: TM.walks + 0.2, df: 1.0, follow: true },
  twice: { A: [-7, 15, 3.2, 48, 0, 0.42], B: [-3, 7, 1.8, 48, 0, 0.44], t: TM.twice + 0.02, df: 0.35, follow: true },
  checks: { A: [-5, 13, 3.6, 48, 0, 0.42], B: [14, 9, 2.6, 48, 0, 0.42], t: EV.sure + 0.1, df: 0.6, dr: 0.9 },
  nobody: { A: [-88, 5, 4.6, 48, 0, 0.42], B: [-82, 4, 4.0, 48, 0, 0.42], t: TM.nobody + 0.1, df: 0.8, cr: 0.1 },
  all: { A: [22, 9, 6.0, 48, 0, 0.42], B: [34, 6, 3.7, 48, 0, 0.42], t: EV.allw - 0.12, df: 0.55, dr: 0.95 },
  trusted: { A: [58, 3, 2.3, 46, 0, 0.45], B: [50, 2, 1.55, 46, 0, 0.45], t: EV.trust, df: 0.45, dr: 1.0 },
  end: { A: [-54, -2, 1.42, 56, -0.08, 0.55], B: HOOK_A, t: TM.end + 0.02, df: 0.36, cr: 0, dr: 0 },
};
export const mainFaces = (f) => { const A = actorsRaw(f, null); return [].concat(mainOf(f)).map((w) => A.find((a) => a.who === w)); };
const aim = (c, P, s, half, fx, fy, asp) => {
  const th = Math.tan(c.fov / 2 * RD); let v = addv(c.pos, P.map((x) => -x)), d = Math.hypot(...v);
  const dmin = Math.max((HEAD_TOP * s) / ((fy - 0.02) * 2 * th), (112 * DU * s) / (0.86 * th * asp), half ? (half + 118 * DU * s) / (0.96 * th * asp) : 0);
  if (d < dmin) { v = v.map((x) => x * dmin / d); d = dmin; }
  const pos = addv(P, v), rn = Math.hypot(v[0], v[2]) || 1, sx = -fx * 2 * d * th * asp, up = Math.cos(Math.asin(clamp(v[1] / d, -1, 1)));
  return { ...c, pos, look: [P[0] + v[2] / rn * sx, P[1] - d * (1 - 2 * fy) * th / up, P[2] - v[0] / rn * sx] }; };
// impact kicks (frames): the face stays in its box
let KK = null; const KICKS = () => [{ f: T('th1'), a: 0.09 }, { f: T('th2'), a: 0.09 }, { f: T('deadw'), a: 0.04 }, { f: T('controls') - 6, a: 0.05 }, { f: T('impact'), a: 0.15 }, { f: T('impact') + 6, a: 0.13 }, { f: T('impact') + 12, a: 0.1 }, { f: F(TM.splash) + 1, a: 0.13 }, { f: F(TM.splash) + 8, a: 0.08 }];
const RUMBLE = { hook: 0.12, secs: 0.05, grabs: 0.12, unable: 0.05, another: 0.08, canhe: 0.15, cantdo: 0.05, brace: 0.7, land: 1.3, splash: 1.1 };
export const camAt = (f) => {
  const S = shotAt(f), c = CAM[S.id], dr = (c.dr ?? 0.14) * 0.35, k = dr * M.smooth(clamp((f - S.a) / Math.max(1, F(c.t) - S.a))) + (1 - dr) * burst(f, c.t, c.df, (S.b + 1) / 30, (c.cr ?? 0.2) * 0.4), B = c.B || c.A, p = c.A.map((v, i) => lerp(v, B[i], k));
  const m = mainFaces(c.follow ? f : S.a); let P, half = 0; const asp = 1080 / 1920;
  if (m.length > 1) { const a = faceOf(m[0]), b = faceOf(m[1]); P = lerp3(a, b, 0.5); half = Math.hypot(a[0] - b[0], a[2] - b[2]) / 2; } else P = faceOf(m[0]);
  if (S.id === 'brace') P[1] = lerp(P[1], 0.95, M.smooth(ramp(f, S.a + 4, S.a + 11)));
  const o = aim({ pos: orb(P, p[0], p[1], p[2]), fov: p[3] }, P, m[0].s || 1, half, p[4], p[5], asp); o.roll = 0; o.flash = 0;
  const D = dist(o.pos, o.look), g = loopF(f), R_ = (RUMBLE[S.id] || 0) * (S.id === 'splash' ? 1 - 0.7 * U(S, f) : S.id === 'land' && f < T('impact') ? 0.2 : 1);
  if (R_) { o.look = addv(o.look, [D * 0.0035 * R_ * Math.sin(g * 1.9), D * 0.004 * R_ * Math.sin(g * 2.5 + 1), 0]); }
  for (const kk of (KK || (KK = KICKS()))) { const d = f - kk.f; if (d >= 0 && d < 7 && shotAt(kk.f) === S) { const s = (d % 2 ? -1 : 1) * kk.a * (1 - d / 7); o.look = addv(o.look, [s * D * 0.15, s * D * 0.3, 0]); o.roll += s * 20; } }
  if (S.id === 'canhe') o.roll += 5; if (S.id === 'where') o.roll -= 6 * k;
  return o; };
export const whipFrames = () => [];
export const CUTS = SHOTS.map((S) => ({ id: S.id, a: S.a, b: S.b }));
export const dofAt = (f) => { const S = shotAt(f), C = camAt(f), d = dist(C.pos, faceOf(mainFaces(f)[0]));
  const k = { hook: 2, above: 0, people: 1.5, where: 0, splash: 0, land: 0.12, floats: 0, climb: 1.5, all: 1.5, canhe: 1, birds: 0.8, middle: 0.8, thump: 0.6, dead: 0.6, ferries: 1, filling: 2, checks: 1.5 };
  return { focus: d, cinf: k[S.id] ?? 2.6, near: 0.25 }; };

// ---------- hands: world position of a card's hand (torch beam) ----------
const handAt = (f, who, side, dz = 0.03) => { const a = actorsRaw(f, null).find((x) => x.who === who), C = camAt(f), o = CHX[who], s = a.s || 1;
  const h = armMix(o, a.opts.pose, side, a.opts[side < 0 ? 'L' : 'R'], dims(o, a.opts.pose))[2], x = h[0] * DU * s * (a.flip ? -1 : 1), yaw = Math.atan2(C.pos[0] - a.x, C.pos[2] - a.z);
  return [a.x + x * Math.cos(yaw) + dz * Math.sin(yaw), a.y - h[1] * DU * s, a.z - x * Math.sin(yaw) + dz * Math.cos(yaw)]; };

// ---------- the airliner's fixed points ----------
const PX = 0.5, PY = 0.06, PZ = 3.85, WINZ = { red: 0.95, gran: 0.95, biz: 0.95 };
const ENG = (s) => [s * 3.05, -1.42, 0.7], WL = -0.95, WTOP = -0.57;   // engines, water line, wing top (local y)
const FLOATZ = 220;   // city z shift: the clear lane in the ice
const flying = ['above', 'birds', 'thump', 'dead', 'canhe', 'where', 'splash'];
const trail = (o = {}) => [-1, 1].map((s) => ({ p: addv(ENG(s), [0, 0.1, -1.6]), v: [0, 0.5, -9], n: 34, life: 1.1, r0: 0.28, r1: 1.15, spread: [0.5, 0.5, 1], jit: [0.2, 0.2, 0.3], pool: s > 0 ? 'smoke' : 'light', seed: s * 5, ...o }));

export const worldAt = (f) => {
  const S = shotAt(f), t = f / 30, g = loopF(f) / 30, u = U(S, f), lt = (f - S.a) / 30, W = { set: S.set, puffs: [], wind: [], alarm: S.light === 'crisis' && blinkOn(loopF(f)) ? 1 : S.light === 'crisis' ? 0.1 : 0 };
  const C = camAt(f), yawC = Math.atan2(C.pos[0] - C.look[0], C.pos[2] - C.look[2]), right = [Math.cos(yawC), 0, -Math.sin(yawC)], fwd = [-Math.sin(yawC), 0, -Math.cos(yawC)];
  const rel = (P, r, y, z) => [P[0] + right[0] * r + fwd[0] * z, P[1] + y, P[2] + right[2] * r + fwd[2] * z];   // camera-relative offset (right, up, away)
  const FC = faceOf(mainFaces(f)[0]);
  if (S.set === 'ex') { W.plane = { p: [0, 0, 0] }; W.fan = t * 40; W.live = 1; if (flying.includes(S.id)) W.wind.push({ p: [0, 0, 3], v: [0, 0, -1], n: 20, len: 2.4, w: [2.6, 6], run: 30, sp: 1.6, th: 0.018 }); }
  const clockAt = (r, y, z, s, o = {}) => { W.clock = { p: rel(FC, r, y, z), s, n: count(f), face: true, rods: true, ...o }; };
  const dash = () => { W.clock = { p: [0, 0.68, 4.62], s: 0.42, n: count(f) }; };
  const outside = (x, y, z, v, o = {}) => { W.city = { p: [x, y, z - v * lt], ...o }; };
  const cockSmoke = (E = [3.7, 0.78, -0.75]) => { W.eng = { p: E, s: 0.52, ry: -0.35 }; W.puffs.push({ p: addv(E, [0.1, 0.36, 0.1]), v: [0.25, 1.05, -0.9], n: 80, life: 1.6, r0: 0.14, r1: 0.6, spread: [0.25, 0.25, 0.25], jit: [0.18, 0.05, 0.16], seed: 3, pool: 'soft', al: 1.9, spin: 0.6 }); };
  switch (S.id) {
    case 'hook': case 'end': W.city = { p: [4, -60 + 9 * g, 60 - 38 * g], rz: 0.07 }; clockAt(-0.1, 0.665, 0.2, 0.42, { tilt: -0.04 }); cockSmoke(); break;
    case 'above': outside(-205, -152, 60, 30); W.puffs.push(...trail()); W.live = 0; W.fan = 0.4; break;
    case 'people': outside(-150, -190, 60, 30); W.bulk = true; break;
    case 'secs': outside(4, -50, 60, 30, { rz: 0.07 }); clockAt(0, 0.675, -0.05, 0.86 * (1 + 0.07 * Math.exp(-Math.max(0, f - T('eight')) * 0.25) * (f >= T('eight') ? 1 : 0))); cockSmoke(); break;
    case 'normal': outside(-60, -190, 60, 30); W.puffs.push({ p: [9, 0.6, 5], v: [0, 0, -7.5], n: 16, life: 2.2, r0: 1.0, r1: 1.9, spread: [0.6, 0.15, 0.6], jit: [2, 0.9, 1.5], seed: 8, pool: 'softW', al: 1.3 }); break;
    case 'birds': { outside(-150, -170, 60, 26); const k = lt / (EV.th1 - TM.birds);   // a skein comes at the windscreen: over it, under it and past both sides, never across the faces; the last ones reach the engines on the first thump
      const G = [[-0.33, 0.34, 0], [0.06, 0.40, 0.25], [0.34, 0.30, 0.1], [-0.12, 0.29, 0.5], [0.24, 0.40, 0.6], [-0.34, -0.17, 0.05], [0.3, -0.2, 0.15], [0.0, -0.24, 0.4], [0.40, 0.06, 0.35], [-0.16, -0.33, 0.7], [0.16, -0.34, 0.55]];   // screen place, delay
      const D = dist(camAt(f).pos, FC), hh = 2 * Math.tan(26 * Math.PI / 180);
      W.geese = G.map(([x, y, d], i) => { const m = clamp((k - d * 0.35) / (1 - d * 0.35)), z = lerp(1.7 + d * 0.8, D - (y > 0.2 ? 1.15 : 2.55), m), c = 1.12 - 0.3 * m; return { p: rel(FC, x * c * hh * 0.5625 * z, (y * c + 0.012 * Math.sin(t * 17 + i)) * hh * z + (D - z) * 0.21, z - D), ry: yawC + Math.PI + (x > 0.1 ? 0.45 : -0.45), rz: x > 0 ? -0.2 : 0.2, rx: 0.12, s: 0.24, fl: t * 17 + i * 1.7 }; }); break; }
    case 'thump': { outside(-150, -170, 40, 26); W.fan = t * 34; W.live = f < T('th2') ? 1 : 0.4 + 0.5 * (f % 3 === 0); const E = addv(ENG(-1), [0, 0, 1.4]); for (const [k, sd] of [['th1', 1], ['th2', 2]]) { const e = { p: addv(E, [0.1 * sd - 0.2, 0.2, 0.2]), t0: EV[k], once: true, stag: 0.05 }; W.puffs.push({ ...e, v: [0.3, 1.0, 0.8], n: 44, life: 0.95, r0: 0.1, r1: 0.15, spread: [2.6, 2.4, 2.2], g: 1.6, spin: 6, pool: 'feather', seed: sd }, { ...e, v: [0.3, 1.0, 0.8], n: 24, life: 0.9, r0: 0.1, r1: 0.14, spread: [2.6, 2.4, 2.2], g: 1.6, spin: 6, pool: 'featherD', seed: sd + 9 }, { ...e, v: [0, 0.4, 0.8], n: 10, life: 0.3, r0: 0.1, r1: 0.34, spread: [2.4, 2.2, 1.4], pool: 'foam', seed: sd }); }
      W.geese = [0, 1, 2].map((i) => ({ p: [-4.6 - i * 1.2 - lt * 2, 1.2 + i * 0.7 + lt * 1.5, 1 - i * 2 - lt * 8], ry: Math.PI + 0.4, rz: 0.4, s: 0.6, fl: t * 18 + i })); break; }
    case 'dead': { outside(-150, -165, 20, 22); const k = clamp((t - TM.dead) / (EV.deadw - TM.dead)), w = f < T('deadw') ? 1 - 0.75 * k : Math.max(0, 0.25 - (t - EV.deadw) * 0.5); W.live = f < T('deadw') ? (f % 4 < 2 ? 0.9 : 0.2) * (1 - 0.4 * k) : 0; const T1 = t - TM.dead, Td = EV.deadw - TM.dead; W.fan = T1 < Td ? 14 * T1 - 5 * T1 * T1 : 14 * Td - 5 * Td * Td + 1.6 * (1 - Math.exp(-3 * (T1 - Td))); void w;
      W.puffs.push(...trail({ n: 40 }), { p: addv(ENG(1), [0.3, 0.7, 0.9]), v: [1.0, 0.9, -3.4], n: 24, life: 1.0, r0: 0.12, r1: 0.55, spread: [0.4, 0.3, 0.5], jit: [0.3, 0.05, 0.1] }); break; }
    case 'grabs': outside(-22, -44, 80, 30, { rz: 0.1 }); clockAt(0.02, 0.64, 0.12, 0.44); cockSmoke(); break;
    case 'tower': case 'notair': W.city = { p: [0, -13, -150], ry: Math.PI / 2 }; W.noLeft = true; break;
    case 'unable': W.field = { p: rel(FC, 80, -34, 420 + 14 * lt), s: 0.72, ry: yawC - 0.19 }; W.noSill = true; clockAt(-0.06, 0.65, 0.15, 0.4); break;
    case 'another': W.field = { p: rel(FC, -80, -36, 420 + 14 * lt), s: 0.72, ry: yawC + 0.19 }; W.noSill = true; clockAt(0.04, 0.66, 0.15, 0.4); break;
    case 'canhe': W.field = { p: [-222, -76, -560 - 14 * lt], ry: 0.38, s: 0.95 }; W.puffs.push(...trail()); W.live = 0; W.fan = 0.4 + 0.3 * t; dash(); break;
    case 'cantdo': outside(-40, -50, 120, 26, { rz: 0.05 });  break;
    case 'where': outside(-203, -168 + 6 * lt, 30, 24); W.puffs.push(...trail()); W.live = 0; W.fan = 0.4 + 0.3 * t; dash(); break;
    case 'middle': { W.city = { p: [-PLOT[0], -44, -PLOT[1]] }; const k = lt / 1.24; W.plane = { p: [-0.9 + 1.2 * k, 7.6 - 0.9 * k, -9 + 9 * k], ry: 0.03, rz: 0.07, s: 0.62 }; W.fan = 0.4; W.puffs.push(...trail().map((e) => ({ ...e, p: addv(e.p, W.plane.p), v: [0, 0.4, -5], n: 24 }))); W.wind.push({ p: [0, 3.5, -2], v: [0, 0, 1], n: 16, len: 2, w: [1.2, 4], run: 18, sp: 1.8 }); W.snow = 90; break; }
    case 'hudson': outside(52, -21 + 1.5 * lt, 150, 26, { rz: 0.04 }); clockAt(-0.04, 0.65, 0.15, 0.4); break;
    case 'river': { W.city = { p: [-46, -1.5, 0] }; W.snow = 60; const k = lt; W.plane = { p: [-1 + 1.0 * k, 24 - 2.6 * k, -110 + 16 * k], ry: 0.08, rx: 0.03, s: 1.1 }; W.fan = 0.4; W.puffs.push(...trail().map((e) => ({ ...e, p: addv(e.p, W.plane.p), v: [0, 1.2, -10], n: 24, r1: 1.8, life: 1.6 }))); const L = f % 60; void L; W.puffs.push({ p: rel(FC, -0.02, -0.16, -0.1), v: [0.12, 0.22, 0.25], n: 5, life: 0.9, r0: 0.01, r1: 0.032, spread: [0.06, 0.05, 0.06], pool: 'breath' }); break; }
    case 'brace': W.bulk = true; outside(-6, -7 + 3 * lt, 200, 30); clockAt(0, 0.62 - 0.0, 0.3, 0.56); W.clock.p = [0, 1.86, -0.55]; W.clock.face = false; break;
    case 'land': { const x = clamp((t - TM.land) / (EV.impact - TM.land)), h = t - EV.impact, hit = h >= 0, z = hit ? -50 + 9 * (1 - Math.exp(-2.6 * h)) : lerp(-128, -50, x), y = hit ? 0.55 - 0.45 * Math.exp(-3 * h) * Math.cos(h * 9) : lerp(19, 0.1, Math.pow(x, 0.85)), P = [1.2 - 3 * (1 - x), -1.5 - WL + y, z];
      W.city = { p: [-24, -1.5, 118] }; W.snow = 40; W.plane = { p: P, ry: 0.16, rx: hit ? -0.03 * Math.exp(-3 * h) : -0.07, rz: hit ? 0 : 0.05 * (1 - x) }; W.fan = 0.7; W.live = 0; W.puffs.push(...trail({ n: 24, v: [0, 2.2, -16], r1: 2.2, life: 1.2, pool: 'soft', al: 1.4 }).map((e) => ({ ...e, p: addv(e.p, P), t1: EV.impact })));
      if (hit) for (const s of [-1, 1]) { const b = { once: true, t0: EV.impact, floor: -2.6 }, Q = [P[0], -1.6, -50];
        W.puffs.push({ ...b, p: addv(Q, [s * 7.5, 0, -7]), v: [s * 5, 23, 0], g: 22, n: 130, life: 1.3, stag: 0.34, r0: 0.5, r1: 1.9, spread: [4, 7, 3], jit: [4.2, 0, 2.2], pool: 'foam', seed: s * 3 }, { ...b, p: addv(Q, [s * 3, 0, 3]), v: [s * 4, 6, 7], g: 18, n: 36, life: 0.8, stag: 0.4, r0: 0.25, r1: 0.75, spread: [3, 3, 3], jit: [1, 0, 1.6], pool: 'foam', seed: s * 7 }, { ...b, p: addv(Q, [s * 7.5, 0, -6]), v: [s * 6, 27, 0], g: 24, n: 110, life: 1.4, stag: 0.3, r0: 0.12, r1: 0.3, spread: [7, 7, 5], jit: [5, 0, 2], pool: 'drop', seed: s * 9 }, { ...b, p: addv(Q, [s * 7.5, 1, -6]), v: [s * 5, 18, 0], g: 14, n: 60, life: 1.6, stag: 0.4, r0: 1.2, r1: 4.6, spread: [5, 6, 3], jit: [4.5, 0, 2], pool: 'softW', al: 1.0, seed: s * 11 }); } break; }
    case 'splash': { const k = lt + 0.35; W.city = { p: [0, WL - 0.5 + 0.55 * Math.exp(-k * 3) - 0.35 * Math.sin(Math.min(1, k) * Math.PI), FLOATZ + 14 - 26 * k + 9 * k * k], rx: -0.03 * (1 - clamp(k)) }; W.flow = 0; W.fan = 0.7; W.live = 0; dash(); W.puffs.push({ p: [ENG(1)[0], -0.6, -1.5], v: [0, 1, -5], n: 10, life: 0.7, r0: 0.3, r1: 0.8, spread: [0.5, 0.5, 1] });
      W.puffs.push({ p: [0, WL - 0.05, 6.5], v: [0, 2.2, 1.6], g: 8, n: 44, life: 0.8, r0: 0.07, r1: 0.2, spread: [3.4, 0.8, 0.9], jit: [1.0, 0, 0.3], pool: 'foam', seed: 21, floor: WL - 0.4, t0: EV.impact }); for (const s of [-1, 1]) { W.puffs.push({ p: [s * 2.3, WL, 3.4], v: [s * 3.0, 6.8, -3.2], g: 9.5, n: 95, life: 1.25, r0: 0.2, r1: 0.62, spread: [1.6, 1.9, 2.6], jit: [0.4, 0.1, 2.6], pool: 'foam', seed: s * 3, floor: WL - 0.8, t0: EV.impact }, { p: [s * 2.0, WL - 0.1, 5.2], v: [s * 3.0, 3.6, 1.4], g: 9.5, n: 50, life: 1.1, r0: 0.14, r1: 0.44, spread: [1.8, 1.8, 1.8], jit: [0.7, 0.1, 0.6], pool: 'foam', seed: s * 7, floor: WL - 0.8, t0: EV.impact }, { p: [s * 2.4, WL, 2.2], v: [s * 3.6, 7.4, 0.6], g: 10, n: 60, life: 1.3, r0: 0.05, r1: 0.1, spread: [2.6, 2.4, 3], jit: [0.6, 0.1, 1.6], pool: 'drop', seed: s * 9, floor: WL - 0.6, t0: EV.impact }); } break; }
    case 'floats': { const b = Math.exp(-lt * 1.2); W.city = { p: [0, WL + 0.07 * Math.sin(lt * 3.2) * (0.5 + b), FLOATZ], rz: 0.012 * Math.sin(lt * 2.3) }; W.fan = 0.7; W.live = 0; dash(); W.clock.p = [0.2, 0.6, 4.5]; W.clock.s = 0.27; W.flow = 0.004; for (const s of [-1, 1]) { W.puffs.push({ p: [s * 2.2, WL, 1.5], v: [s * 1.2, 4.6, 0], g: 9.5, n: 26, life: 1.1, r0: 0.05, r1: 0.09, spread: [2.4, 1.4, 4], jit: [1, 0, 3], pool: 'drop', once: true, stag: 0.3, t0: TM.floats - 0.5, seed: s, floor: WL }, { p: [s * 2.0, WL - 0.12, 0.4], v: [s * 0.25, 0, 0], n: 34, life: 2.6, r0: 0.16, r1: 0.34, spread: [0.3, 0, 0.3], jit: [0.25, 0.02, 4.2], pool: 'foam', shrink: true, seed: s * 4 }); } break; }
    case 'climb': case 'freezing': case 'nobody': { W.city = { p: [0, WL + 0.05 * Math.sin(t * 2.1), FLOATZ], rz: 0.01 * Math.sin(t * 1.7) }; W.door = true; W.fan = 0.7; W.live = 0; W.flow = 0.004; W.snow = 30; W.puffs.push({ p: [-6, WL - 0.12, 0.6], v: [0, 0, 0.1], n: 30, life: 3, r0: 0.1, r1: 0.26, spread: [0.2, 0, 0.2], jit: [4, 0.02, 0.5], pool: 'foam', shrink: true, seed: 4 }); if (S.id === 'freezing') { W.puffs.push({ p: rel(FC, 0.1, -0.17, -0.12), v: [right[0] * 0.35, 0.16, right[2] * 0.35], n: 8, life: 0.8, r0: 0.012, r1: 0.05, spread: [0.12, 0.08, 0.1], pool: 'breath' }); W.snow = 90; } break; }
    case 'ferries': { const k = lt, z = 10 * k; W.city = { p: [14, -1.3 + 0.08 * Math.sin(t * 4), 200 - z] }; W.ferries = [{ p: [0, 0.05 * Math.sin(t * 5), 0], rx: 0 }, { p: [-8.5, 0.05 * Math.sin(t * 5 + 1), -7 + 3.4 * k], ry: 0.06, rx: -0.03 + 0.015 * Math.sin(t * 5 + 1) }, { p: [9.5, 0.05 * Math.sin(t * 5 + 2), -11 + 4.4 * k], ry: -0.07, rx: -0.03 }];
      for (const [i, q_] of W.ferries.entries()) for (const s of [-1, 1]) W.puffs.push({ p: [q_.p[0] + s * 1.2, -1.2, q_.p[2] + 6.6], v: [s * 2.8, 3.0, -1.5], g: 8.5, n: 28, life: 0.75, r0: 0.12, r1: 0.4, spread: [1.0, 0.8, 1.4], jit: [0.3, 0, 0.9], pool: 'foam', seed: i * 7 + s, floor: -1.6 }); W.wind.push({ p: [0, 1.5, 4], v: [0, 0, -1], n: 12, len: 1.6, w: [2.4, 5], run: 22, sp: 1.2 }); break; }
    case 'stays': case 'filling': case 'walks': case 'twice': case 'checks': { W.city = { p: [-10, WL, FLOATZ] }; W.flood = { stays: 0.22 + 0.04 * u, filling: 0.3 + 0.24 * M.smooth(u), walks: 0.56, twice: 0.6, checks: 0.62 }[S.id]; const A = actorsRaw(f, null)[0]; W.ripple = [A.x, W.flood, A.z]; W.junk = { stays: [0.1, -2.6], filling: [-0.12 + 0.05 * Math.sin(t), -2.2 + 0.3 * lt], walks: [-0.12, -6], twice: null, checks: [0.05, -0.9] }[S.id];
      const mv = S.id === 'walks' || S.id === 'twice'; if (mv) W.puffs.push({ p: [A.x, W.flood, A.z + 0.16], v: [0, 1.0, 0.5], g: 6, n: 16, life: 0.45, r0: 0.01, r1: 0.022, spread: [1.0, 0.5, 0.5], jit: [0.2, 0, 0.05], pool: 'drop', floor: W.flood - 0.05 });
      if (S.id === 'filling') W.puffs.push({ p: [1.5, 1.15, -1.8], v: [-0.7, 0.2, 0.2], g: 5, n: 18, life: 0.6, r0: 0.03, r1: 0.07, spread: [0.3, 0.3, 0.3], pool: 'drop', floor: 0.3 });
      if (['walks', 'twice', 'checks', 'filling'].includes(S.id)) { const H = addv(handAt(f, 'sully', 1), [0, 0.1, 0]); const B = S.id === 'checks' ? lerp3([0.9, 0.75, A.z + 1.0], [-0.95, 0.75, A.z + 1.1], M.smooth(ramp(f, S.a + 8, S.b - 14))) : [0.9 * Math.sin(t * 2.6 + (S.id === 'twice' ? 2 : 0)), 0.7, A.z + 1.25]; W.beam = { a: H, b: B, r: 0.19 }; } break; }
    case 'all': case 'trusted': { const al = S.id === 'all'; W.city = { p: [al ? 15 : 9, -1.3 + 0.04 * Math.sin(t * 2), al ? 184 : 186] }; W.plane = { p: addv(W.city.p, [0, -WL, -FLOATZ]), ry: 0 }; W.ferries = [{ p: [0, 0, 0] }]; if (al) W.ferries.push({ p: [-11, 0, -26], ry: 0.9 }); W.fan = 0.7; W.door = true; W.flow = 0.004; break; }
  }
  return W;
};

// ---------- actors ----------
const SC = 1.15;
const card = (T_, who, opts, pos, extra = {}) => ({ who, opts, key: who + JSON.stringify(opts), draw: (p) => { const g = p.g; g.save(); g.translate(300, 975); g.scale(SC, SC); T_.zrick(g, CHX[who], opts); g.restore(); }, x: pos[0], y: pos[1], z: pos[2], ...extra });
const opt = (f, seed, o = {}) => { const I = idle(f, seed); return { ...o, blink: o.blink ?? blinkAt(f, seed), headTilt: q(I.headTilt + (o.headTilt || 0), 1) }; };
export const actorsAt = (f, T_, side) => actorsRaw(f, T_, side);
const actorsRaw = (f, T_) => {
  const S = shotAt(f), out = [], tint = LIGHTS[S.light].tint, t = f / 30, u = U(S, f), g = loopF(f), k0 = f - S.a, SEED = (w) => CHX[w].seed;
  const st = (who, o, pos, extra = {}) => { const s = SEED(who); out.push(card(T_, who, opt(g, s, o), [pos[0], pos[1] + idle(g, s).bob, pos[2]], { y0: pos[1], ground: pos[1], tint, tintMix: S.light === 'flood' ? 0.1 : 0.45, ...extra })); };
  const hit = (k, a = 0.05) => { const d = f - T(k); return d >= 0 && d < 6 ? q(a * (1 - d / 6) * (d % 2 ? -1 : 1), 3) : 0; };
  // the two pilots in the cockpit set / behind the airliner's windscreen
  const cap = (o, p = [PX, 0.5, 0]) => st('sully', { pose: 'sit', headset: 1, ...o }, p, { ground: null });
  const fo = (o, p = [-PX, 0.5, 0]) => st('fo', { pose: 'sit', headset: 1, ...o }, p, { ground: null });
  const wheel = { front: 'yoke', frontHands: false, L: 'yoke', R: 'yoke' }, nose = (o, o2) => { cap({ L: 'yoke', R: 'yoke', ...o }, [0.55, PY, PZ]); fo({ L: 'yoke', R: 'yoke', ...o2 }, [-0.55, PY, PZ]); };
  const win = (who, o, z, sd = 1) => (z -= S.id === 'thump' || S.id === 'dead' ? 0.12 : 0) && st(who, { pose: 'sit', L: 'hang', R: 'hang', ...o }, [sd * 1.5, 0.35 + (dims(CHX[who], 'sit').hcy + 30) * DU, z], { ground: null });
  // cabin seating plan [who, row, seat]
  const SXX = [-1.12, -0.56, 0.56, 1.12], PLACES = [['biz', 0, 1], ['girl', 0, 2], ['big', 0, 0], ['gran', 0, 3], ['red', 1, 1], ['x1', 1, 2], ['x3', 1, 0], ['kid', 1, 3], ['x5', 2, 1], ['x4', 2, 2], ['x2', 2, 0], ['big', 2, 3], ['x1', 3, 1], ['x2', 3, 2], ['gran', 3, 0], ['x5', 3, 3]];
  const cabin = (fn, rows = 4) => PLACES.filter((p) => p[1] < rows).forEach(([w, r, s], i) => { const o = fn(w, r, i, s); st(w, { pose: 'seat', L: 'hang', R: 'hang', ...o }, [SXX[s], (CHX[w].kid ? 0.3 : 0.02) + (o.dy || 0), -r * ROWD + 0.08], { ground: null }); });
  switch (S.id) {
    case 'hook': case 'end': { const w = g / 30, k = q(Math.sin(w * 9), 1); cap({ ...wheel, expr: S.id === 'hook' && f >= T('enginesw') ? 'shock' : 'nervous', yokeDy: q(3 * k, 0), look: q(0.6 + 0.4 * Math.sin(w * 3.1), 1), headTilt: q(-3 + 2 * Math.sin(w * 5), 0), blink: 0 }); break; }
    case 'above': { const o = f >= S.a + 12; win('red', { expr: 'shock', L: o ? 'cheeks' : 'hang', R: o ? 'cheeks' : 'hang', look: q(-0.4 + 0.8 * u, 1), up: false, blink: 0 }, 2.35); win('kid', { expr: 'shock', blink: 0 }, 0.95); win('x3', { expr: 'nervous' }, -0.45); win('gran', { expr: 'shock' }, -3.25); win('x4', { expr: 'nervous' }, -4.65); win('girl', { expr: 'shock' }, -6.05); nose({ expr: 'nervous' }, { expr: 'shock' }); break; }
    case 'people': { const z = f >= T('fifty'); cabin((w, r, i) => ({ expr: r > 1 ? ['nervous', 'shock', 'nervous'][i % 3] : z ? 'shock' : 'nervous', look: q(Math.sin(i * 2.1 + Math.floor(k0 / 9)), 0) * 0.6, L: z && r === 0 && i % 2 ? 'cheeks' : 'hang', R: z && r === 0 && i % 2 ? 'cheeks' : 'hang', headTilt: r < 2 ? q(4 * Math.sin(t * 6 + i), 0) : 0, blink: 0 })); st('x3', { expr: z ? 'nervous' : 'smile', L: 'side', R: 'side' }, [0, 0.02, -2.7], { ground: null }); break; }
    case 'secs': cap({ ...wheel, expr: f >= T('eight') ? 'shock' : 'nervous', up: true, look: 0, blink: 0, headTilt: 0, squash: hit('eight', 0.03) }); break;
    case 'normal': { fo({ expr: f > S.a + 26 ? 'laugh' : 'grin', L: 'hip', R: { a: 'holdUp', b: 'chin', t: q(0.8 * M.smooth(ramp(f, S.a + 3, S.a + 11)) * (1 - M.smooth(ramp(f, S.a + 18, S.a + 25))), 1) }, propR: 'cup', look: f > S.a + 22 ? 0.8 : 0, headTilt: q(f > S.a + 22 ? 4 : -5 * M.smooth(ramp(f, S.a + 6, S.a + 12)), 0), blink: f > S.a + 11 && f < S.a + 18 ? 1 : 0 }); cap({ ...wheel, expr: k0 > 26 ? 'grin' : 'smile', look: k0 < 9 ? 0.6 : -0.8, headTilt: q(lerp(3, -6, M.smooth(ramp(f, S.a + 8, S.a + 15))), 0), blink: k0 > 7 && k0 < 11 ? 1 : 0 }); break; }
    case 'birds': { const z = k0 >= 6; nose({ expr: z ? 'shock' : 'smile', look: 0, squash: k0 >= 6 && k0 < 12 ? q(0.05 * (1 - (k0 - 6) / 6), 3) : 0, headTilt: z ? -5 : 2, blink: 0 }, { expr: z ? 'shock' : 'grin', blink: 0 }); break; }
    case 'thump': { const z = f >= T('th2'); win('gran', { expr: 'shock', look: q(0.8 * (z ? 1 : 0.4), 1), headTilt: z ? 8 : -6, L: 'cheeks', R: 'cheeks', squash: hit('th1', 0.07) + hit('th2', 0.07), blink: 0 }, 0.95, -1); win('red', { expr: 'shock', blink: 0 }, 2.35, -1); win('x2', { expr: 'shock' }, -0.45, -1); nose({ expr: 'shock' }, { expr: 'shock' }); break; }
    case 'dead': { const z = f >= T('deadw'); win('biz', { expr: z ? 'nervous' : 'shock', look: 0.8, headTilt: z ? 6 : 0, blink: z && f > T('deadw') + 14 && f < T('deadw') + 18 ? 1 : 0 }, 0.95); win('x5', { expr: 'shock' }, 2.35); win('x4', { expr: 'shock' }, -0.45); nose({ expr: 'nervous' }, { expr: 'shock' }); break; }
    case 'grabs': { const c = T('grabsw'), k = M.easeIn(ramp(f, c - 5, c + 3)); cap({ front: 'yoke', frontHands: false, L: { a: 'up', b: 'yoke', t: q(k, 1) }, R: { a: 'up', b: 'yoke', t: q(k, 1) }, expr: k < 1 ? 'shock' : 'stern', yokeDy: q(k < 1 ? 0 : 6 * Math.exp(-(f - c - 3) * 0.2) * Math.cos((f - c) * 0.9), 0), squash: hit('controls', 0.02), blink: 0 }); fo({ front: 'yoke', frontHands: false, L: 'yoke', R: 'up', expr: 'shock', look: 0.8, blink: 0 }); break; }
    case 'tower': { const a = f >= T('turn') - 2, b = f >= T('come') - 2; st('tower', { headset: 1, expr: b ? 'angry' : a ? 'shock' : 'nervous', L: b ? 'wave' : 'hang', R: a && !b ? 'pointUp' : b ? { a: 'reach', b: 'chin', t: q(0.5 + 0.5 * Math.sin((f - S.a) * 0.5), 1) } : 'ear', look: b ? 0 : 0.5, talk: b && f % 8 < 4 ? 0.8 : 0, headTilt: b ? 4 : -4, blink: 0 }, [0, 0.02, -0.1]); break; }
    case 'unable': { const z = f >= T('unablew'); cap({ ...wheel, expr: z ? 'stern' : 'nervous', look: z ? 0 : 0.9, headTilt: z ? 0 : 5, talk: f >= T('were') && f % 7 < 3 ? 0.4 : 0, blink: 0 }); break; }
    case 'another': { fo({ expr: 'shock', L: { a: 'hang', b: 'pointUp', t: q(M.smooth(ramp(f, S.a + 1, S.a + 8)), 1) }, R: 'yoke', look: f > S.a + 22 ? 0.4 : -0.9, headTilt: -5, talk: f % 8 < 4 ? 0.8 : 0, blink: 0 }); break; }
    case 'canhe': nose({ expr: 'nervous', look: q(-0.9 + 1.6 * u, 1), headTilt: 5, blink: 0 }, { expr: 'shock', look: -0.8, blink: 0 }); break;
    case 'cantdo': { const z = f >= T('cant'); cap({ ...wheel, expr: z ? 'stern' : 'nervous', look: 0, headTilt: q(z ? 5 * Math.sin((f - T('cant')) * 0.55) * Math.exp(-(f - T('cant')) * 0.06) : 0, 0), talk: z && f < T('do') + 8 && f % 7 < 3 ? 0.4 : 0, blink: 0 }); break; }
    case 'where': nose({ expr: 'nervous', look: q(0.9 * Math.sin(k0 * 0.22), 1), blink: 0 }, { expr: 'shock', look: q(-0.9 * Math.sin(k0 * 0.2), 1), blink: 0 }); for (const [w, z] of [['kid', 2.35], ['red', 0.95], ['x3', -0.45], ['gran', -3.25]]) win(w, { expr: 'shock' }, z); break;
    case 'middle': { const z = k0 > 8; st('sweep', { expr: z ? 'shock' : 'smile', up: z, L: z ? 'up' : 'hip', R: 'holdUp', propR: 'broom', look: z ? 0 : -0.5, headTilt: z ? -7 : 5, hairSway: q(2 * Math.sin(k0 * 0.8), 1), squash: q(z ? 0.04 * Math.exp(-(k0 - 8) * 0.2) : 0, 3), blink: 0 }, [0, 0.14, 0.2]); break; }
    case 'hudson': { const z = f >= T('hudsonw') - 2; cap({ ...wheel, expr: z ? 'stern' : 'neutral', look: z ? 0 : 0.7, headTilt: z ? -2 : 3, talk: f % 8 < 3 && f < T('hudsonw') + 8 ? 0.4 : 0, blink: f > S.b - 9 && f < S.b - 5 ? 1 : 0 }); break; }
    case 'notair': st('tower', { headset: 1, expr: 'bored', L: 'hang', R: k0 > 14 ? 'chin' : 'hang', look: k0 < 14 ? 0.8 : 0, headTilt: k0 > 14 ? 5 : 0, blink: k0 > 9 && k0 < 14 ? 1 : 0 }, [0, 0.02, -0.1]); break;
    case 'river': { const z = f >= T('january') - 2; st('nyer', { expr: z ? 'nervous' : k0 < 6 ? 'neutral' : 'shock', L: z ? 'shiver' : 'hang', R: 'holdUp', propR: 'cup', look: z ? 0 : -0.6, headTilt: z ? q(4 * Math.sin(f * 1.7), 0) : -5, frost: z ? q(ramp(f, T('january') - 2, T('january') + 7), 1) : 0, blink: 0 }, [z ? 0.012 * Math.sin(f * 2.3) : 0, 0.0, 0.1]); break; }
    case 'brace': cabin((w, r, i) => { const k = q(M.back(ramp(f, S.a + 4 + (i % 3), S.a + 11 + (i % 3)), 1.4), 1), kk = Math.max(0, Math.min(1.1, k)); return { expr: k0 < 5 ? 'shock' : 'nervous', brace: kk, L: { a: 'up', b: 'cover', t: Math.min(1, kk) }, R: { a: 'up', b: 'cover', t: Math.min(1, kk) }, headTilt: q(3 * Math.sin(f * 1.3 + i), 0), blink: r ? 0 : (f % 5 < 3 ? 1 : 0) }; }, 3); break;
    case 'land': { const h = f - T('impact'), z = h >= 0, y = z && h < 12 ? 0.1 * Math.sin(Math.PI * h / 12) : 0; st('nyer', { expr: 'shock', L: z ? 'up' : 'cheeks', R: z ? 'up' : 'cheeks', look: 0, headTilt: q(z ? 7 * Math.sin(h * 0.9) * Math.exp(-h * 0.1) : -4, 0), squash: q(z ? 0.08 * Math.exp(-h * 0.25) * Math.cos(h) : 0, 3), frost: 1, blink: 0 }, [0, y, 0.1], { y0: 0 }); break; }
    case 'splash': nose({ expr: 'shock', headTilt: q(5 * Math.sin(k0 * 1.1), 0), blink: 0 }, { expr: 'shock', L: 'up', R: 'up', headTilt: q(-5 * Math.sin(k0 * 0.9), 0), blink: 0 }); for (const [w, z] of [['kid', 2.35], ['x1', 0.95]]) win(w, { expr: 'shock' }, z); break;
    case 'floats': { const o = f >= T('then') - 1, z = f >= T('it') + 8; nose({ expr: o ? (z ? 'beam' : 'nervous') : 'nervous', blink: o ? 0 : 1, look: o && !z ? q(k0 % 20 < 10 ? 0.9 : -0.9, 1) : 0, headTilt: z ? 5 : 0, L: z ? 'lift' : 'yoke', R: z ? 'lift' : 'yoke' }, { expr: z ? 'laugh' : 'sleepy', L: z ? 'up' : 'cheeks', R: z ? 'up' : 'cheeks' }); for (const [w, zz] of [['kid', 2.35], ['x1', 0.95]]) win(w, { expr: z ? 'beam' : 'nervous' }, zz); break; }
    case 'climb': { const o = (e, x) => ({ expr: e, lifevest: 1, ...x }), y = WTOP; st('girl', o(f >= T('wings') - 6 ? 'grin' : 'nervous', { L: 'wave', R: { a: 'hang', b: 'pointUp', t: q(M.smooth(ramp(f, T('wings') - 10, T('wings') - 2)), 1) }, look: 0.3 }), [-4.5, y, -2.0]); st('gran', o('nervous', { L: 'hold', R: 'hold' }), [-3.4, y, -1.35]); st('biz', o('shock', { L: 'side', R: 'side', headTilt: q(6 * Math.sin(t * 5), 0) }), [-5.15, y, -2.7]); st('red', o('nervous', { L: 'hug', R: 'hug' }), [-4.0, y, -3.1]); st('kid', o('beam', { L: 'up', R: 'up' }), [-3.75, y, -1.75]); st('x1', o('smile', { R: 'wave' }), [-6.9, y, -3.6]);
      { const k = M.smooth(ramp(f, S.a + 6, S.a + 40)); st('x4', o('grin', { L: 'side', R: 'side', walk: q((f * 0.05) % 1, 1) }), [lerp(-1.5, -2.5, k), y, -1.9 - 0.4 * k]); } break; }
    case 'freezing': { const j = 0.014 * Math.sin(f * 2.4), y = WTOP; st('big', { expr: 'nervous', L: 'shiver', R: 'shiver', frost: q(ramp(f, S.a + 4, T('freezingw')), 1), lifevest: 1, headTilt: q(4 * Math.sin(f * 1.6), 0), look: 0, blink: 0 }, [-5.4 + j, y, -2.9]); st('girl', { expr: 'nervous', lifevest: 1, L: 'hug', R: 'hug' }, [-4.5, y, -2.2]); st('x1', { expr: 'nervous', lifevest: 1, L: 'hug', R: 'hug' }, [-6.5, y, -3.3]); break; }
    case 'ferries': st('skipper', { expr: f >= T('racing') - 4 ? 'laugh' : 'grin', L: 'hip', R: f % 16 < 8 ? 'wave' : 'reach', headTilt: q(4 * Math.sin(t * 7), 0) }, [0, 0.02 + 0.05 * Math.sin(t * 5), 6.0]); st('x4', { expr: 'shock', L: 'pointUp', R: 'hang' }, [-1.1, 0.02 + 0.05 * Math.sin(t * 5), 4.2]); break;
    case 'stays': { const z = f >= T('doesnt'); st('sully', { expr: z ? 'stern' : 'neutral', L: z ? 'cross' : 'hang', R: z ? 'cross' : 'hang', look: z ? 0 : 0.7, headTilt: q(z ? 6 * Math.sin((f - T('doesnt')) * 0.5) * Math.exp(-(f - T('doesnt')) * 0.05) : 0, 0), blink: 0 }, [0, 0, -1.0], { ground: null }); break; }
    case 'filling': st('sully', { expr: 'nervous', L: 'side', R: 'torch', propR: 'torch', look: q(0.8 * Math.sin(k0 * 0.12), 1), walk: q((f * 0.03) % 1, 1), blink: 0 }, [0.02 * Math.sin(k0 * 0.3), 0, -3.9 + 0.5 * u], { ground: null }); break;
    case 'walks': case 'twice': { const w2 = S.id === 'twice'; st('sully', { expr: w2 ? 'stern' : 'think', L: w2 ? 'side' : { a: 'side', b: 'hip', t: q(0.5 + 0.5 * Math.sin(k0 * 0.3), 1) }, R: 'torch', propR: 'torch', look: q(0.9 * Math.sin(k0 * 0.2 + (w2 ? 2 : 0)), 1), headTilt: q(4 * Math.sin(k0 * 0.32), 0), blink: 0 }, [0.05 * Math.sin(k0 * 0.32), -0.03 * Math.abs(Math.sin(k0 * 0.32)), w2 ? -2.4 + 1.0 * u : -4.4 + 1.5 * u], { ground: null, flip: w2 }); break; }
    case 'checks': { const k = M.smooth(ramp(f, S.a + 8, S.b - 14)); st('sully', { expr: u > 0.85 ? 'smile' : 'think', L: 'side', R: 'torch', propR: 'torch', look: q(lerp(0.9, -0.9, k), 1), headTilt: q(lerp(8, -8, k), 0), blink: f > S.b - 12 && f < S.b - 8 ? 1 : 0 }, [0, 0, -2.6], { ground: null }); break; }
    case 'nobody': { const k = M.smooth(ramp(f, S.a - 2, S.a + 12)); st('sully', { expr: k0 > 13 ? 'smile' : 'think', L: 'side', R: 'torch', propR: 'torch', look: k0 > 13 ? 0 : 0.8, walk: k < 0.95 ? q((f * 0.05) % 1, 1) : null, headTilt: k0 > 13 ? 4 : 0, blink: 0 }, [-1.95, WTOP, -1.9], {}); void k; break; }
    case 'all': { const z = f >= T('allw') - 2, up = f >= T('alive') - 3, o = (e, x = {}) => ({ expr: z ? (up ? 'laugh' : 'beam') : e, ...x }), h = (i) => (up ? 0.09 * Math.abs(Math.sin((f - T('alive')) * 0.32 + i)) : 0), Y = 0.02; st('sully', { expr: z ? 'smile' : 'neutral', wrap: '#c8443a', headTilt: z ? 4 : 0, blink: f > S.a + 20 && f < S.a + 24 ? 1 : 0 }, [0, Y, 3.6]);
      st('fo', o('smile', { L: 'hip', R: up ? 'up' : 'hang' }), [0.38, Y + h(1), 2.7], { y0: Y }); st('girl', o('smile', { lifevest: 1, L: up ? 'up' : 'hang', R: up ? 'up' : 'hold' }), [1.08, Y + h(2), 3.1], { y0: Y }); st('kid', o('beam', { L: up ? 'up' : 'hang', R: up ? 'up' : 'hang', lifevest: 1 }), [0.75, Y + h(3), 3.75], { y0: Y }); st('gran', o('smile', { wrap: '#3f78c8' }), [-0.5, Y, 4.05]);
      st('big', o('smile', { L: up ? 'up' : 'hang', R: up ? 'up' : 'hang', lifevest: 1 }), [-1.35, Y + h(4), 2.7], { y0: Y }); st('red', o('smile', { L: up ? 'up' : 'hug', R: up ? 'up' : 'hug', lifevest: 1 }), [1.35, Y + h(5), 2.7], { y0: Y }); st('biz', o('smile', { wrap: '#58a860' }), [-0.42, Y + 0.12, 2.3], { y0: Y }); st('x1', o('smile', { lifevest: 1, R: up ? 'up' : 'hang' }), [0.42, Y + 0.12 + h(6), 2.3], { y0: Y }); st('skipper', o('grin', { R: up ? 'up' : 'hang' }), [-1.95, Y, 1.9]); break; }
    case 'trusted': { const z = f >= T('riverq') - 4; st('sully', { expr: z ? 'smirk' : 'neutral', wrap: '#c8443a', look: 0, headTilt: q(z ? 7 : 1, 0), talk: 0, blink: k0 > 14 && k0 < 18 ? 1 : 0 }, [0.2, 0.02, 4.4]); break; }
  }
  return out;
};
export const fxAt = () => [];
