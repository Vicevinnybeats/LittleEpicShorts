// Day 3 (new count) - Ann Hodges, the Sylacauga meteorite (true story, 30 Nov 1954). Zelva-kit look on the Ricks Clips engine.
// Every shot keys on the exact start of a sentence/phrase in the voice (times.js, from the word timings). 30 fps.
// v3 grammar (beomap-lab zelva-animated + channel rules 22 Dec): a new composition every 2-3 s, hard cuts on the first word of a
// caption phrase; camera = HOLD -> ONE FAST MOVE -> HOLD (about half the shots pure holds); the main person always centred.
import { M, camFromKeys, idle, blinkAt, walk, q, clamp, lerp, lerp3, ramp } from './motion.js';
import { TM, EV, VDUR } from './times.js';
import { CHX } from './chx.js';
export const FPS = 30, TOTAL = Math.round(VDUR * 30);
export const TOWN = [0, 0, 0], LR = [0, 0, 3000], DR = [3000, 0, 0], CT = [-3000, 0, 0], MU = [0, 0, -3000], CR = [3000, 0, 3000];
const off = (O) => (x, y, z) => [O[0] + x, O[1] + y, O[2] + z];
const tw = off(TOWN), lr = off(LR), dr = off(DR), ct = off(CT), mu = off(MU), cr = off(CR);
const F = (t) => Math.round(t * 30);
const addv = (a, b) => a.map((v, i) => v + b[i]);

// shot list: id, light, size, camera cell (hold, or hold -> one named fast move -> hold)
const PLAN = [
  ['hook', 'room', 'CU', 'hold (rock smashes down onto sleeping Ann) -> fast push-in to her face 0.5 s -> hold'],
  ['lived', 'roomDust', 'MS', 'hold -> fast push-in on "Ann Hodges" 0.55 s -> hold'],
  ['town', 'day', 'WS', 'hold (the small town, Ann on her porch)'],
  ['nov', 'day', 'MS', 'hold (Ann on the porch, leaves)'],
  ['aft', 'room', 'WS', 'hold (living room, Ann asleep, wall clock) -> fast push-in to CU on "taking a nap" 0.6 s -> hold'],
  ['across', 'day', 'MS', 'hold (low, townspeople) -> fast push-in on "people see" 0.5 s -> hold'],
  ['streak', 'day', 'WS', 'hold 0.3 s -> pan with the fireball (truck with a mover)'],
  ['bang', 'day', 'WS', 'hold on the roof (fireball hits, impact shake)'],
  ['smash', 'room', 'CU', 'hold on the ceiling -> fast tilt/pedestal down with the falling rock 0.5 s -> hold'],
  ['radio', 'roomDust', 'CU', 'hold on the radio (rock hits it, impact shake)'],
  ['hip', 'roomDust', 'MCU', 'hold (rock slams into her hip, shake) -> fast push-in 0.45 s -> hold'],
  ['wakes', 'roomDust', 'MS', 'hold -> fast pull-out into the dust 0.6 s -> hold'],
  ['hole', 'roomDust', 'CU', 'hold on the ceiling hole -> fast tilt down to the rock on the floor 0.55 s -> hold'],
  ['pounds', 'roomDust', 'CU', 'hold (rock on the kitchen scale, "8.5 lb")'],
  ['side', 'office', 'MS', 'hold (MCU, Ann worried) -> fast pull-out on "black and blue" 0.55 s, the bruise spreads, doctor points'],
  ['broken', 'office', 'MS', 'hold (doctor with the x-ray, thumbs up)'],
  ['crowd', 'gold', 'WS', 'hold -> fast pedestal up over the crowd 0.6 s -> hold'],
  ['police', 'gold', 'MS', 'hold (low, policeman)'],
  ['reporters', 'gold', 'MS', 'hold (reporters, flashes)'],
  ['airforce', 'gold', 'MS', 'hold (low) -> fast push-in on "Force" 0.5 s -> hold'],
  ['take', 'gold', 'MS', 'hold 0.25 s -> truck with the officer carrying the rock'],
  ['real', 'office', 'MS', 'hold -> fast push-in on "A meteorite" 0.5 s -> hold'],
  ['first', 'gold', 'MS', 'hold (flashes) -> fast push-in on "person ever confirmed" 0.55 s -> hold'],
  ['landlady', 'day', 'MS', 'long hold (the twist: the landlady points)'],
  ['fell', 'day', 'ECU', 'hold (reaction ECU: Ann, angry)'],
  ['sues', 'court', 'MS', 'hold (gavel, impact shake)'],
  ['pays', 'court', 'MS', 'hold -> fast push-in on "Ann pays" 0.5 s -> hold ("$500" band on the bills)'],
  ['keep', 'hero', 'WS', 'hold (low, backlit hero) -> short pull-out 0.6 s -> hold'],
  ['twist', 'day', 'WS', 'hold (Ann alone at the sale table)'],
  ['nobody', 'day', 'CU', 'hold (Ann, bored)'],
  ['museum', 'museum', 'MS', 'hold -> fast push-in on Ann at the display case 0.5 s'],
  ['farmer', 'country', 'MS', 'hold -> fast push-in on "found a smaller piece" 0.5 s -> hold'],
  ['car', 'country', 'MS', 'hold 0.3 s -> truck with the new car (farmer driving)'],
  ['ask', 'day', 'MS', 'hold -> fast push-in on "kept the rock?" 0.5 s -> hold'],
  ['end', 'room', 'CU', 'hold: the hook\'s first framing (sleeping Ann), so the loop closes'],
];
export const SHOTS = PLAN.map(([id, light, size, move], i, A) => ({ id, light, size, move, a: F(TM[id]), b: i + 1 < A.length ? F(TM[A[i + 1][0]]) - 1 : TOTAL - 1 }));
export const shotAt = (f) => SHOTS.find((S) => f >= S.a && f <= S.b) || SHOTS[SHOTS.length - 1];
const SA = Object.fromEntries(SHOTS.map((S) => [S.id, S]));
const IDX = Object.fromEntries(SHOTS.map((S, i) => [S.id, i]));
const U = (S, f) => clamp((f - S.a) / Math.max(1, S.b - S.a));
const at = (id, u) => Math.round(SA[id].a + u * (SA[id].b - SA[id].a));
const atT = (t) => F(t);   // frame of a voice time

// ---------- lights ----------
const base = { az: 120, el: 32, sky: '#c4d8f2', ground: '#8a7a5a', hemi: 0.95, sun: '#ffe6c4', sunI: 1.45, fog: '#d4dee8', fogNear: 70, fogFar: 650,
  skyTop: '#5f8fd0', skyHor: '#eef0ea', sat: 1.08, vig: 0.26, shadowExt: 22, tint: '#fff6ec' };
export const LIGHTS = {
  day: { ...base },
  roof: { ...base, el: 68, az: 120, shadowExt: 10 },
  gold: { ...base, az: 110, el: 16, sun: '#ffc890', sunI: 1.75, sky: '#c8c8e0', hemi: 0.9, skyTop: '#6a84c0', skyHor: '#f8d0a0', fog: '#e8d0b8', tint: '#fff0e0', sat: 1.12 },
  country: { ...base, az: 140, el: 38, sunI: 1.55, tint: '#fff8ec', fogFar: 520, skyHor: '#f0f0e4' },
  room: { ...base, sky: '#fff2dc', ground: '#6a5040', hemi: 1.05, sunI: 0.35, fog: '#3a2c22', fogNear: 25, fogFar: 90, tint: '#fff2e2', vig: 0.32, shadowExt: 8 },
  roomDust: { ...base, sky: '#fff0dc', ground: '#6a5444', hemi: 1.0, sunI: 0.35, fog: '#cfc4b0', fogNear: 6, fogFar: 40, tint: '#fff2e4', vig: 0.34, shadowExt: 8, sat: 1.04 },
  office: { ...base, sky: '#f2fbf6', ground: '#8a9a90', hemi: 1.15, sunI: 0.3, fog: '#2a3430', fogNear: 25, fogFar: 90, tint: '#f6fff8', vig: 0.28, shadowExt: 8 },
  court: { ...base, sky: '#fff4e0', ground: '#6a4a34', hemi: 1.1, sunI: 0.3, fog: '#2a2018', fogNear: 25, fogFar: 90, tint: '#fff2e0', vig: 0.32, shadowExt: 10 },
  hero: { ...base, az: 90, el: 9, sun: '#ffc070', sunI: 2.1, sky: '#d8c0b0', hemi: 0.8, skyTop: '#7088c8', skyHor: '#ffc890', fog: '#f0c8a0', tint: '#fff0dc', sat: 1.14, vig: 0.34 },
  museum: { ...base, sky: '#f4f0ea', ground: '#9a9080', hemi: 1.1, sunI: 0.3, fog: '#2a2622', fogNear: 30, fogFar: 100, tint: '#fff8f0', vig: 0.34, shadowExt: 10 },
};
export const lightFor = (S, f) => {
  const L = { ...LIGHTS[S.light] };
  if (S.id === 'bang') { const d = f - FB_HIT; if (d >= 0 && d < 10) L.gain = lerpHex('#ffffff', '#ffd8a8', 1 - d / 10); }
  return L;
};
const lerpHex = (a, b, t) => { const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16); return '#' + [16, 8, 0].map((s) => Math.round(((A >> s) & 255) * (1 - t) + ((B >> s) & 255) * t).toString(16).padStart(2, '0')).join(''); };

// ---------- story positions ----------
const HOLE_EXT = tw(-1.4, 4.55, 1.41);                    // the hole in the front roof slope of her house
const HOLE_IN = lr(-1.15, 2.85, -1.75);                     // the hole in her living-room ceiling
const RADIO_TOP = lr(-1.42, 1.22, -1.95), HIP = lr(0.52, 0.6, -1.48), RUG = lr(-0.55, 0.09, -1.0);
const SCALE = lr(-0.55, 0, -1.0);
const ANN_YARD = tw(0.6, 0, 6.0);                           // kitchen scale on the rug (pounds)
const T = (k) => F(EV[k]);                                  // frame of a word event
const FB_HIT = T('bangw');                                  // the fireball hits the roof on "bang"
const HIT = T('hitw');                                      // hook: the rock hits her on "and hit her"
const SKY0 = tw(-150, 190, -260), SKY1 = tw(30, 85, -120);   // across town: the streak over the roofs
const fbAt = (f) => { const S = shotAt(f);
  if (['across', 'streak'].includes(S.id)) { const k = ramp(f, SA.across.a, SA.streak.b); const p = lerp3(SKY0, SKY1, k); return { p, v: [SKY1[0] - SKY0[0], SKY1[1] - SKY0[1], SKY1[2] - SKY0[2]], s: 3.5, len: 90 }; }
  if (S.id === 'bang') { const k = M.easeIn(ramp(f, S.a - 6, FB_HIT)); if (f > FB_HIT) return null; const P0 = tw(-12, 30, -40);
    return { p: lerp3(P0, HOLE_EXT, k), v: [HOLE_EXT[0] - P0[0], HOLE_EXT[1] - P0[1], HOLE_EXT[2] - P0[2]], s: 0.6, len: 12 }; }
  return null; };
// the meteorite inside
const arc = (A, B, h, k) => { const p = lerp3(A, B, k); p[1] += h * 4 * k * (1 - k); return p; };
const rockIn = (f) => { const S = shotAt(f);
  switch (S.id) {
    case 'hook': { const f0 = HIT - 9; if (f < f0) return null; if (f < HIT) return lerp3(addv(HIP, [-0.25, 1.9, 0.1]), HIP, M.easeIn(ramp(f, f0, HIT)));
      return arc(HIP, addv(HIP, [0.25, -0.45, 0.5]), 0.25, M.easeOut(ramp(f, HIT, HIT + 14))); }
    case 'smash': { const f0 = T('smashes'); if (f < f0) return null; return lerp3(addv(HOLE_IN, [0, 0.05, 0]), addv(RADIO_TOP, [0, 0.12, 0]), M.easeIn(ramp(f, f0, S.b + 4))); }
    case 'radio': { const f1 = T('bounces'); if (f < f1) return lerp3(addv(RADIO_TOP, [0, 0.12, 0]), RADIO_TOP, ramp(f, S.a - 4, f1));
      return arc(RADIO_TOP, addv(HIP, [-0.35, 0.25, 0.05]), 0.45, M.smooth(ramp(f, f1, S.b)) * 0.9); }
    case 'hip': { const f1 = T('slams'); const A = arc(RADIO_TOP, addv(HIP, [-0.35, 0.25, 0.05]), 0.45, 0.9);
      if (f < f1) return lerp3(A, HIP, ramp(f, S.a, f1)); return arc(HIP, RUG, 0.35, M.smooth(ramp(f, f1, f1 + 16))); }
  } return RUG; };

// ---------- cameras: hold -> one fast move -> hold ----------
const RD = Math.PI / 180;
// camera on a sphere around a face: az (deg, 0 = on the +z side), el (deg, + = above), d (m)
const orb = (P, az, el, d) => [P[0] + d * Math.cos(el * RD) * Math.sin(az * RD), P[1] + d * Math.sin(el * RD), P[2] + d * Math.cos(el * RD) * Math.cos(az * RD)];
// the move profile: 0 until t0 (voice seconds), a fast burst that covers (1 - cr) of the move in df seconds, then the last cr of
// it settles slowly up to the cut (the ease-out of the same move, never a second move)
export const burst = (f, t0, df, tEnd, cr = 0.3) => { const x = f / 30 - t0; if (x <= 0) return 0; if (x < df) return (1 - cr) * M.smooth(x / df);
  return 1 - cr + cr * clamp((x - df) / Math.max(0.1, tEnd - t0 - df)); };
// person shots: A/B = [az, el, d, fov] around the main person's face (B + t/df/tail = the one move); follow = the camera trucks with a mover
// place shots: A/B = { pos, look, fov }
const CAM = {
  hook: { A: [12, 6, 2.7, 40], B: [6, 3, 2.0, 40], t: EV.hitw + 0.14, df: 0.5, tail: 0.6 },
  lived: { A: [8, 4, 3.3, 40], B: [5, 2, 2.3, 40], t: EV.annh + 0.05, df: 0.55, tail: 0.6 },
  town: { A: [16, 7, 11, 44] },
  nov: { A: [-18, 2, 3.4, 40] },
  aft: { A: [22, 12, 5.0, 46], B: [8, 4, 2.0, 42], t: EV.napw + 0.1, df: 0.6, tail: 0.6 },
  across: { A: [168, -8, 3.4, 42], B: [168, -8, 2.3, 42], t: TM.across + 1.3, df: 0.5, tail: 0.5 },
  streak: (f) => { const S = SA.streak, fb = fbAt(f), f0 = S.a + 9; const L = fbAt(Math.max(f0, f)).p, L0 = fbAt(f0).p, k = M.smooth(ramp(f, f0, f0 + 8));
    const look = lerp3(L0, L, k); return { pos: tw(-30, 1.0, 13), look: lerp3(look, addv(look, [0, -20, 20]), 0.05), fov: 54 }; },
  bang: { A: { pos: tw(-4.2, 6.0, 9.5), look: HOLE_EXT, fov: 42 } },
  smash: { A: { pos: lr(0.0, 1.75, 0.5), look: HOLE_IN, fov: 46 }, B: { pos: lr(-0.5, 1.45, 0.1), look: addv(RADIO_TOP, [0, 0.45, 0]), fov: 44 }, t: EV.smashes + 0.35, df: 0.5, tail: 0.5 },
  radio: { A: { pos: lr(-1.0, 1.45, -1.0), look: RADIO_TOP, fov: 40 } },
  hip: { A: [-20, 5, 2.4, 40], B: [-12, 3, 1.9, 40], t: EV.slams + 0.3, df: 0.45, tail: 0.5 },
  wakes: { A: [10, 3, 2.5, 40], B: [14, 6, 3.6, 42], t: EV.cloud + 0.1, df: 0.6, tail: 0.6 },
  hole: { A: { pos: lr(-1.1, 1.25, 0.5), look: HOLE_IN, fov: 46 }, B: { pos: lr(-1.1, 1.05, 0.45), look: RUG, fov: 42 }, t: EV.onfloor + 0.05, df: 0.55, tail: 0.5 },
  pounds: { A: { pos: lr(-0.55, 0.8, 0.15), look: lr(-0.55, 0.12, -1.0), fov: 40 } },
  side: { A: [12, 2, 2.1, 40], B: [14, -2, 3.1, 40], t: TM.side + 0.75, df: 0.55 },
  broken: { A: [-12, 2, 3.0, 40] },
  crowd: { A: [0, 8, 7.5, 46], B: [0, 24, 8.5, 46], t: EV.whole + 0.05, df: 0.6, tail: 0.7 },
  police: { A: [12, -8, 3.0, 40] },
  reporters: { A: [0, 0, 3.2, 42] },
  airforce: { A: [-12, -8, 3.6, 40], B: [-8, -5, 2.4, 40], t: EV.force + 0.05, df: 0.5, tail: 0.4 },
  take: { A: [14, 3, 3.4, 42], follow: true },
  real: { A: [-25, 0, 3.0, 40], B: [-15, 0, 2.1, 40], t: EV.meteor + 0.05, df: 0.5, tail: 0.55 },
  first: { A: [0, 2, 3.3, 42], B: [0, 1, 2.3, 42], t: TM.first + 0.8, df: 0.55, tail: 0.5 },
  landlady: { A: [0, 0, 3.4, 42] },
  fell: { A: [-8, 0, 0.5, 34] },
  sues: { A: [0, 0, 3.2, 40] },
  pays: { A: [10, 6, 3.2, 40], B: [6, 4, 2.3, 40], t: TM.pays + 1.4, df: 0.5, tail: 0.55 },
  keep: { A: [180, -7, 3.6, 46], B: [180, -6, 4.8, 48], t: EV.space + 0.4, df: 0.6, tail: 0.5 },
  twist: { A: [12, 6, 7.0, 44] },
  nobody: { A: [0, 0, 2.0, 38] },
  museum: { A: [-12, 2, 3.4, 40], B: [-8, 1, 2.4, 40], t: TM.museum + 0.5, df: 0.5 },
  farmer: { A: [15, 4, 3.4, 40], B: [10, 3, 2.4, 40], t: TM.farmer + 0.8, df: 0.5, tail: 0.5 },
  car: { A: [50, 4, 4.4, 42], follow: true },
  ask: { A: [0, 0, 4.0, 42], B: [0, 0, 3.0, 42], t: TM.ask + 0.5, df: 0.5, tail: 0.5 },
  end: { A: [12, 6, 2.7, 40] },   // = the hook's first framing: the loop closes
};
const DR_TRAY = () => dr(1.75, 0.84, -1.55);
const CARP = (f) => { const S = SA.car, k = ramp(f, S.a + 9, S.b + 1), g = (k < 0.4 ? k * k / 0.8 : k - 0.2) / 0.8; return cr(lerp(-7, 4, g), 0, -0.8); };
// ---------- the person the line is about: always on camera, centred (channel rule 22 Dec) ----------
// null = a place / object shot (sky, roof, radio, rock on the floor): nobody may be in frame there.
export const MAIN = { hook: 'ann', lived: 'ann', town: 'ann', nov: 'ann', aft: 'ann', across: 'town2', streak: null, bang: null, smash: null,
  radio: null, hip: 'ann', wakes: 'ann', hole: null, pounds: null, side: 'ann', broken: 'doc', crowd: 'ann', police: 'cop1', reporters: 'rep2',
  airforce: 'off', take: 'off', real: 'sci', first: 'ann', landlady: 'land', fell: 'ann', sues: 'judge', pays: 'ann', keep: 'ann', twist: 'ann',
  nobody: 'ann', museum: 'ann', farmer: 'farmer', car: 'farmer', ask: 'ann', end: 'ann' };
export const SIZE_OF = Object.fromEntries(PLAN.map(([id, , sz]) => [id, sz]));
export const mainOf = (f) => MAIN[shotAt(f).id];
const DU = 0.002588;                                   // one Zelva design unit in metres at s = 1
export const FACE_UP = { stand: (542 - 30) * DU, sit: (296 - 30) * DU };   // face centre above the card origin
export const HEAD_TOP = 160 * DU, CHIN = 70 * DU;      // hair/hat top above, chin below the face centre
export const faceOf = (a) => { const s = a.s || 1; return [a.x, a.y + (a.sit ? FACE_UP.sit : FACE_UP.stand) * s, a.z]; };
export const mainFace = (f) => { const who = mainOf(f); if (!who) return null; const m = actorsRaw(f, null).find((a) => a.who === who); return m ? { p: faceOf(m), s: m.s || 1 } : null; };
const FACE_Y = 0.16;   // face centre 8 % above the frame centre (42 % from the top)
// aim: look at the face (face centre lands on x 50 %, y 42 %); never so close that the head leaves the frame
const aim = (c, F_) => {
  const P = F_.p, th = Math.tan(c.fov / 2 * Math.PI / 180);
  let v = [c.pos[0] - P[0], c.pos[1] - P[1], c.pos[2] - P[2]], d = Math.hypot(...v);
  const dmin = Math.max((HEAD_TOP * F_.s) / ((0.42 - 0.04) * 2 * th), (112 * DU * F_.s) / (0.8 * th * 1080 / 1920));   // hair/hat top 4 % under the top edge; head width <= 80 % of the frame
  if (d < dmin) { v = v.map((x) => x * dmin / d); d = dmin; }
  const pos = [P[0] + v[0], P[1] + v[1], P[2] + v[2]];
  return { ...c, pos, look: [P[0], P[1] - d * FACE_Y * th, P[2]] };
};
export const MOVE_OF = Object.fromEntries(PLAN.map(([id, , , mv]) => [id, mv]));
// impact shakes (frames): small angular kicks, the face stays in the centre box
const KICKS = () => [
  { f: HIT, a: 0.07 }, { f: FB_HIT, a: 0.08 }, { f: T('smashes') + 2, a: 0.05 }, { f: T('bounces'), a: 0.05 }, { f: T('slams'), a: 0.07 }, { f: F(TM.sues + 0.62), a: 0.05 },
];
export const GAVEL = F(TM.sues + 0.62);
export const whipFrames = () => [];   // v3: hard cuts only
let KK = null;
const camRaw = (f) => {
  const S = shotAt(f), c = CAM[S.id];
  if (typeof c === 'function') return c(f);
  const k = c.B ? burst(f, c.t, c.df, (S.b + 1) / 30, c.cr ?? 0.35) : 0, B = c.B || c.A;
  if (Array.isArray(c.A)) { const F0 = c.follow ? null : mainFace(S.a), p = c.A.map((v, i) => lerp(v, B[i], k)); return F0 ? { pos: orb(F0.p, p[0], p[1], p[2]), look: F0.p, fov: p[3] } : { orb: p }; }
  return { pos: lerp3(c.A.pos, B.pos, k), look: lerp3(c.A.look, B.look, k), fov: lerp(c.A.fov, B.fov, k) };
};
export const camAt = (f) => {
  const S = shotAt(f), cs = CAM[S.id]; let c = camRaw(f);
  // aim at the person's rest face: the shot's first frame for a hold (the camera does not bob with the idle breathing),
  // a 9-frame average for a mover the camera trucks with (no walk bounce in the camera)
  let F_ = null;
  if (MAIN[S.id]) { if (cs && cs.follow) { const P = [0, 0, 0]; let n = 0, s0 = 1; for (let d = -4; d <= 4; d++) { const g = Math.min(S.b, Math.max(S.a, f + d)), m = mainFace(g); P[0] += m.p[0]; P[1] += m.p[1]; P[2] += m.p[2]; s0 = m.s; n++; } F_ = { p: P.map((x) => x / n), s: s0 }; }
    else F_ = mainFace(S.a); }
  if (c.orb) c = { pos: orb(F_.p, c.orb[0], c.orb[1], c.orb[2]), look: F_.p, fov: c.orb[3] };
  if (F_) c = aim(c, F_);
  c.roll = c.roll || 0;
  for (const k of (KK || (KK = KICKS()))) { const d = f - k.f; if (d >= 0 && d < 7 && shotAt(k.f) === S) { const s = (d % 2 ? -1 : 1) * k.a * (1 - d / 7), D = dist(c.pos, c.look); c.look = [c.look[0] + s * D * 0.25, c.look[1] + s * D * 0.35, c.look[2]]; c.roll += s * 25; } }
  c.flash = 0;
  for (const [id, F0, a] of [['bang', FB_HIT, 0.6], ['hook', HIT, 0.25], ['sues', GAVEL, 0.12]]) { if (S.id !== id) continue; const d = f - F0; if (d >= 0 && d < 6) c.flash = a * (1 - d / 6); }
  const fl = flashesAt(f); if (fl.length) c.flash = Math.max(c.flash, 0.12 * Math.max(...fl.map((x) => x[3])));
  return c;
};

// ---------- lens ----------
const dist = (a, b2) => Math.hypot(a[0] - b2[0], a[1] - b2[1], a[2] - b2[2]);
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f), d = dist(C.pos, C.look);
  const strong = { hook: 5, end: 5, nobody: 10, fell: 10, pounds: 8, real: 8, lived: 6, police: 6, airforce: 6, wakes: 6, nov: 5, side: 5, broken: 6, ask: 5, across: 5, farmer: 5, hip: 4, first: 5, pays: 5, museum: 5 };
  return { focus: d, cinf: strong[S.id] ?? 2.5, near: 1 };
};

// ---------- camera flashes (reporters) ----------
const flashesAt = (f) => { const S = shotAt(f), out = [];
  const pop = (x, y, z, per, ph, sz = 0.7) => { const d = (f + ph) % per; if (d < 3) out.push([x, y, z, sz * (1 - d / 3)]); };
  if (S.id === 'reporters') { pop(...tw(-1.35, 1.75, 7.0), 19, 0); pop(...tw(0.45, 1.75, 7.2), 23, 9); pop(...tw(2.15, 1.75, 6.9), 17, 5); }
  if (S.id === 'first') { pop(...tw(-1.8, 1.7, 8.2), 21, 0, 0.8); pop(...tw(2.9, 1.7, 8.0), 25, 11, 0.8); pop(...tw(3.2, 1.7, 4.4), 18, 6, 0.6); }
  if (S.id === 'crowd') { pop(...tw(-1.3, 1.75, 7.8), 27, 3); pop(...tw(2.2, 1.75, 8.0), 31, 15); }
  return out; };

// ---------- world state ----------
const IN_ROOM = (id) => ['hook', 'lived', 'aft', 'smash', 'radio', 'hip', 'wakes', 'hole', 'pounds', 'end'].includes(id);
export const worldAt = (f) => {
  const S = shotAt(f), t = f / 30, u = U(S, f), i = IDX[S.id], W = { dust: [], chips: [], smoke: [] };
  const fb = fbAt(f); if (fb) { W.fb = fb; W.fire = { pos: fb.p, i: S.id === 'bang' ? 1.0 : 0, d: 60 }; }
  const bangHit = S.id === 'bang' ? f >= FB_HIT : i > IDX.bang;
  W.roofHole = bangHit;
  if (S.id === 'bang' && bangHit) { const k = clamp((f - FB_HIT) / 24); W.dust.push({ p: HOLE_EXT, k, n: 45, r: 2.0, up: 2.6, s: 0.22 }); W.chips.push({ p: addv(HOLE_EXT, [0, 0.2, 0]), k: Math.min(1, k * 1.3), n: 50, spread: 2.0, fall: 3.5 }); W.dustO = 0.55 * (1 - 0.5 * k); W.fire = { pos: addv(HOLE_EXT, [0, 1, 1]), i: 1.5 * (1 - k), d: 30 }; }
  // living room: crash state (flash-forward in the hook from "her roof" on, then from the smash on)
  const roofF = T('roof') + 6;
  const crashed = (S.id === 'hook' && f >= roofF) || S.id === 'lived' || (i >= IDX.smash && i <= IDX.pounds);
  W.crashLR = crashed && !(S.id === 'smash' && f < T('smashes')); W.debris = crashed && S.id !== 'smash' && S.id !== 'hook' || (S.id === 'smash' && u > 0.6);
  W.dent = S.id === 'lived' || (i > IDX.radio && i <= IDX.pounds) || (S.id === 'radio' && f >= T('bounces'));
  if (IN_ROOM(S.id)) { W.lamp = { pos: lr(1.95, 1.08, -1.9), i: 1.6 }; W.win = { pos: lr(-2.9, 2.2, 0.3), look: lr(0.4, 0.4, -1.6), i: crashed ? 1.2 : 2.2 };
    W.motes = crashed ? 140 : 40; W.moteC = crashed ? lr(-0.4, 1.4, -1.2) : lr(-1.6, 1.4, -0.4); W.moteCol = crashed ? '#e8dcc4' : '#fff0c8'; }
  if (W.crashLR && IN_ROOM(S.id)) { W.shaft = { p: addv(HOLE_IN, [0, 0.75, 0]), h: 3.6, o: 0.4 * (S.id === 'smash' ? clamp((f - T('smashes')) / 20) : S.id === 'hook' ? clamp((f - roofF) / 20) : 1) }; W.dustO = 0.25; }
  // the meteorite
  if (['hook', 'smash', 'radio', 'hip'].includes(S.id)) { const p = rockIn(f); if (p) W.rock = { p, s: 0.075, r: t * 3 }; }
  if (S.id === 'wakes' || S.id === 'hole') W.rock = { p: addv(RUG, [0, -0.015, 0]), s: 0.075, r: 0.6 };
  if (S.id === 'pounds') { W.scaleP = SCALE; W.rock = { p: addv(SCALE, [0, 0.245, 0]), s: 0.075, r: 0.6 }; }
  // dust + plaster in the room
  if (S.id === 'hook' && f >= roofF - 6) { const k = clamp((f - roofF + 6) / 40); W.chips.push({ p: lr(0.1, 2.85, -1.45), k, n: 40, spread: 0.7, fall: 2.4 }); W.dust.push({ p: lr(0.1, 2.5, -1.45), k, n: 30, r: 1.0, up: -1.2, s: 0.07 }); }
  if (S.id === 'hook' && f >= HIT) { const k = clamp((f - HIT) / 30); W.dust.push({ p: HIP, k, n: 35, r: 0.8, up: 0.8, s: 0.06, seed: 2 }); }
  if (S.id === 'smash' && f >= T('smashes')) { const k = clamp((f - T('smashes')) / 40); W.dust.push({ p: HOLE_IN, k, n: 45, r: 1.2, up: -1.6, s: 0.08 }); W.chips.push({ p: HOLE_IN, k, n: 60, spread: 0.9, fall: 2.6 }); W.dustO = 0.25; }
  if (S.id === 'radio' && f >= T('bounces')) { const k = clamp((f - T('bounces')) / 30); W.dust.push({ p: addv(RADIO_TOP, [0, 0.05, 0]), k, n: 30, r: 0.6, up: 0.6, s: 0.05 }); }
  if (S.id === 'hip' && f >= T('slams')) { const k = clamp((f - T('slams')) / 36); W.dust.push({ p: HIP, k, n: 30, r: 0.7, up: 0.8, s: 0.05 }); }
  if (S.id === 'wakes') W.dust.push({ p: lr(-0.4, 1.1, -1.9), k: 0.5 + 0.5 * u, n: 60, r: 1.8, up: 0.4, s: 0.08, seed: 3 });
  if (S.id === 'lived') W.dust.push({ p: lr(-1.0, 1.4, -1.9), k: 0.9, n: 40, r: 1.6, up: 0.3, s: 0.07, seed: 5 });
  if (S.id === 'hole' || S.id === 'pounds') W.dust.push({ p: lr(-0.9, 0.9, -1.9), k: 1, n: 25, r: 1.4, up: 0.3, s: 0.06, seed: 7 });
  if (IN_ROOM(S.id) && !W.dustO) W.dustO = 0.22;
  W.dialOff = i >= IDX.radio && i <= IDX.pounds && !(S.id === 'radio' && f < T('bounces'));
  // quilt over her lap (she naps sitting up on the couch)
  if (['hook', 'aft', 'smash', 'radio', 'hip', 'end'].includes(S.id)) W.quilt = { p: lr(0.35, 0.47, -1.33), len: 0.62, h: 0.2, w: 0.3 };
  // town life
  const outdoor = ['day', 'gold', 'hero'].includes(S.light) && !IN_ROOM(S.id);
  if (outdoor) { W.leaves = ['nov', 'twist', 'nobody', 'town', 'keep'].includes(S.id) ? 40 : 18; W.birds = ['town', 'nov', 'twist'].includes(S.id) ? { p: tw(-20 + 40 * Math.sin(t * 0.03), 26, -30) } : null; }
  W.passCar = [-40, 0, 13.8, Math.PI, 0];
  const crowdTime = i >= IDX.crowd && i <= IDX.take || S.id === 'first';
  W.police = crowdTime ? [-6, 0, 9.6, 0.05, 0] : null; W.offCar = crowdTime ? [10.5, 0, 9.8, -0.04, 0] : null;
  W.flashes = flashesAt(f);
  if (S.id === 'twist' || S.id === 'nobody') { W.saleT = tw(3.3, 0, 7.75); W.rock = { p: tw(3.3, 0.83, 7.75), s: 0.075, r: 0.6 }; }
  // lab: rock on the tray
  if (S.id === 'real') { W.rock = { p: DR_TRAY(), s: 0.075, r: 0.5 }; W.lamp = { pos: dr(1.95, 1.4, -1.4), i: 1.5 }; }
  if (['side', 'broken'].includes(S.id)) W.lamp = { pos: dr(1.0, 2.4, 0.5), i: 0.8 };
  // courtroom: the banded $500 brick on the table
  if (S.id === 'pays') W.cashB = ct(-1.9, 0.805, -0.12);
  if (S.id === 'sues' || S.id === 'pays') W.lamp = { pos: ct(0, 3.2, -1), i: 1.0 };
  // museum: the rock on its velvet pad, a spotlight
  if (S.id === 'museum') { W.rock = { p: mu(0, 1.18, -0.5), s: 0.075, r: 0.6 }; W.lamp = { pos: mu(0, 2.6, -0.2), i: 2.2 }; }
  // country road: the small piece, the new car
  if (S.id === 'farmer' && f < T('piece')) W.rocklet = { p: cr(1.2, 0.05, -2.2), s: 0.035 };
  W.farmCar = S.id === 'car' ? [...CARP(f), 0, CARP(f)[0] * 1.2] : null;
  if (S.id === 'car') { W.dust.push({ p: addv(CARP(f), [-2.8, 0.15, 0]), k: 0.6, n: 30, r: 0.9, up: 0.5, s: 0.16, seed: Math.floor(f / 3) }); W.dustO = 0.35; }
  // question board
  if (S.id === 'ask') W.qcard = { p: tw(-2.1, 1.3, 5.5), s: 0.5 };
  return W;
};

// ---------- actors (Zelva caricature cards) ----------
const SC = 1.15;
const card = (T, who, opts, pos, extra = {}) => ({ who, sit: opts.pose === 'sit', key: who + JSON.stringify(opts), draw: (p) => { const gg = p.g; gg.save(); gg.translate(300, 975); gg.scale(SC, SC); T.zrick(gg, CHX[who], opts); gg.restore(); }, x: pos[0], y: pos[1], z: pos[2], ...extra });
const mule = (T, opts, pos, extra = {}) => ({ key: 'mule' + JSON.stringify(opts), draw: (p) => { const gg = p.g; gg.save(); gg.translate(300, 975); gg.scale(SC * 0.95, SC * 0.95); T.zmule(gg, opts); gg.restore(); }, x: pos[0], y: pos[1], z: pos[2], ...extra });
const opt = (f, seed, o = {}) => { const I = idle(f, seed); return { blink: blinkAt(f, seed), headTilt: q(I.headTilt + (o.headTilt || 0), 1), ...o }; };
const bob = (f, seed, k = 1) => idle(f, seed).bob * k * 6;
// feet position for a card whose body centre is c, rotated by roll, seen from the camera
const spun = (f, c, roll, s = 1, h = 1.0) => { const C = camAt(f).pos, yaw = Math.atan2(C[0] - c[0], C[2] - c[2]); const up = [-Math.sin(roll) * Math.cos(yaw), Math.cos(roll), Math.sin(roll) * Math.sin(yaw)]; return [c[0] - up[0] * h * s, c[1] - up[1] * h * s, c[2] - up[2] * h * s]; };
const sway = (f, seed, a = 1) => q(a * Math.sin(f * 0.09 + seed), 2);

export const actorsAt = (f, T_) => {
  const out = actorsRaw(f, T_), who = mainOf(f);
  if (who) { const m = out.find((a) => a.who === who); if (m) m.main = true; }
  return out;
};
const actorsRaw = (f, T_) => {
  const S = shotAt(f), out = [], L = lightFor(S, f), tint = L.tint, t = f / 30, u = U(S, f);
  const add = (who, o, pos, extra = {}) => out.push(card(T_, who, o, pos, { tint, ...extra }));
  const stand = (who, seed, o, pos, extra = {}) => add(who, opt(f, seed, o), [pos[0], pos[1] + bob(f, seed), pos[2]], { ground: pos[1], ...extra });
  // Ann lying on the couch, head to the right (on the pillow), quilt over her legs
  const sitting = (o, x = 0.35, s = 0.92) => add('ann', opt(f, 1, { pose: 'sit', ...o }), lr(x, 0.52 + bob(f, 1), -1.55), { s });
  // she naps sitting up on the couch, head tilted, the quilt over her lap (face always upright and readable)
  const lying = (o) => sitting({ headTilt: o.blink ? 9 : 0, ...o });
  const breath = q(0.012 * Math.sin(t * 1.6), 3);
  switch (S.id) {
    // ---- living room ----
    case 'hook': { const k = f >= HIT; lying({ expr: k ? 'shock' : 'sleepy', blink: k ? 0 : 1, L: k ? 'up' : 'hang', R: k ? 'up' : 'hang', squash: k && f - HIT < 5 ? 0.07 : breath }); break; }
    case 'end': lying({ expr: 'sleepy', blink: 1, L: 'hang', R: 'hang', squash: breath }); break;
    case 'lived': stand('ann', 1, { expr: 'beam', L: 'holdUp', R: 'holdUp', propR: 'rock', headTilt: 5, squash: q(0.015 * Math.sin(f * 0.35), 3) }, lr(-0.55, 0, -1.0), { s: 0.95 }); break;
    case 'aft': lying({ expr: 'sleepy', blink: 1, L: 'hang', R: 'hang', squash: breath }); break;
    case 'smash': lying({ expr: 'sleepy', blink: 1, L: 'hang', R: 'hang', squash: breath }); break;
    case 'radio': lying({ expr: 'nervous', blink: 0, L: 'hang', R: 'hang', squash: breath }); break;
    case 'hip': { const k = f >= T('slams'); lying({ expr: k ? 'shock' : 'sleepy', blink: k ? 0 : 1, L: k ? 'up' : 'hang', R: k ? 'up' : 'hang', squash: k && f - T('slams') < 6 ? 0.08 : breath }); break; }
    case 'wakes': { const k = ramp(f, S.a, S.a + 12); sitting({ expr: k < 1 ? 'sleepy' : 'shock', blink: k < 0.5 ? 1 : blinkAt(f, 1), L: k < 1 ? 'hang' : 'hip', R: k < 1 ? 'chin' : 'up', look: q(-0.5 + 0.5 * Math.sin(f * 0.12), 1), squash: q(0.03 * (1 - k), 2) }); break; }
    // ---- town ----
    case 'town': stand('ann', 1, { expr: 'beam', L: 'hip', R: 'wave' }, addv(ANN_YARD, [0, 0.3, -0.8]), { s: 0.95 });
      { const w = walk(f, S.a, 1.0, 0.5); stand('town4', 7, { expr: 'smile', L: 'wave', R: 'hang', walk: q(w.phase, 2) }, tw(lerp(-6, -3.5, u), 0, 7.6)); } break;
    case 'nov': stand('ann', 1, { expr: 'smile', L: 'hip', R: 'wave', look: 0.3 }, addv(ANN_YARD, [0, 0.3, -0.8]), { s: 0.95 }); break;
    case 'across': { const up = f >= T('bright') - 4;
      stand('town1', 5, { expr: up ? 'shock' : 'neutral', L: 'hang', R: up ? 'point' : 'hold', headTilt: up ? -8 : 0, look: up ? 0.4 : 0.6 }, tw(-37.0, 0, 17.3));
      stand('town2', 6, { expr: 'shock', L: up ? 'mouth' : 'hang', R: up ? 'up' : 'point', headTilt: up ? -6 : 0 }, tw(-35.6, 0, 17.0));
      stand('town3', 8, { expr: up ? 'beam' : 'shock', L: 'up', R: up ? 'point' : 'hang', headTilt: -5 }, tw(-34.1, 0, 17.5)); break; }
    // ---- doctor / lab ----
    case 'side': { const k = M.easeOut(ramp(f, T('huge') - 6, T('huge') + 14)); stand('ann', 1, { expr: k > 0.6 ? 'shock' : 'nervous', L: 'hip', R: 'hang', bruise: q(0.25 + 0.75 * k, 2), look: 0.5 }, dr(-0.75, 0, -0.5), { s: 0.95 });
      stand('doc', 2, { expr: k > 0.5 ? 'shock' : 'think', L: 'chin', R: { a: 'hang', b: 'point', t: q(ramp(f, S.a + 10, S.a + 24), 2) }, look: -0.6 }, dr(0.25, 0, -0.35), { flip: true }); break; }
    case 'broken': stand('doc', 2, { expr: u < 0.3 ? 'think' : 'beam', L: 'holdUp', propL: 'xray', R: u > 0.3 ? 'wave' : 'hang' }, dr(0.55, 0, -0.45));
      stand('ann', 1, { expr: u < 0.4 ? 'nervous' : 'beam', L: 'hip', R: u > 0.45 ? 'wave' : 'hang', bruise: 1 }, dr(-0.75, 0, -0.5), { s: 0.95 }); break;
    case 'real': { const k = f >= T('meteor'); stand('sci', 3, { expr: k ? 'shock' : 'think', L: 'holdUp', propL: 'magnifier', R: k ? 'up' : 'hang', look: -0.5, squash: k && f - T('meteor') < 5 ? 0.05 : 0 }, dr(2.45, 0, -2.35), { s: 0.95 }); break; }
    // ---- the crowd ----
    case 'crowd': {
      const k = M.easeOut(ramp(f, S.a, S.a + 40));
      stand('ann', 1, { expr: u < 0.3 ? 'shock' : 'nervous', L: 'hip', R: 'wave', look: 0.2 }, addv(ANN_YARD, [0, 0.3, -0.9]), { s: 0.95 });
      const P_ = [['town1', 5, -3.4, 8.0], ['town2', 6, -2.2, 8.6], ['town3', 8, 2.6, 8.3], ['town4', 7, 3.8, 7.8], ['town5', 9, -4.6, 8.9], ['rep1', 10, -1.3, 7.8], ['rep2', 11, 2.2, 8.0], ['cop1', 12, -0.4, 7.5], ['cop2', 13, 1.4, 7.4]];
      for (const [who, seed, x, z] of P_) { const zz = lerp(z + 3, z, k); const w = walk(f, S.a + seed, 0.9, 0.5);
        stand(who, seed, { expr: who.startsWith('rep') ? 'beam' : who.startsWith('cop') ? 'stern' : 'shock', L: who.startsWith('rep') ? 'holdUp' : 'hang', propL: who.startsWith('rep') ? 'presscam' : null, R: who.startsWith('town') ? 'point' : 'hang', walk: k < 0.98 ? q(w.phase, 2) : null }, tw(x, 0, zz), { flip: x > 0 }); }
      break; }
    case 'police': stand('cop1', 12, { expr: 'stern', L: 'hip', R: { a: 'hang', b: 'wave', t: q(ramp(f, S.a + 4, S.a + 14), 2) }, look: 0.3 }, tw(-3.0, 0, 8.0));
      stand('town5', 9, { expr: 'shock', L: 'hang', R: 'point' }, tw(-5.2, 0, 7.2), { flip: true }); break;
    case 'reporters': {
      const R_ = [['rep1', 10, -1.6, 7.3], ['rep2', 11, 0.2, 7.45], ['rep3', 14, 1.95, 7.25]];
      for (const [who, seed, x, z] of R_) stand(who, seed, { expr: 'beam', L: who === 'rep2' ? 'holdUp' : 'hold', propL: 'presscam', R: who === 'rep2' ? 'holdUp' : 'hang', propR: who === 'rep2' ? 'notepad' : null, squash: (f + seed * 7) % 19 < 3 ? 0.03 : 0 }, tw(x, 0, z)); break; }
    case 'airforce': stand('off', 15, { expr: 'stern', L: 'hang', R: f >= T('force') ? 'wave' : 'hang', look: -0.3 }, tw(6.4, 0, 7.3), { flip: true }); break;
    case 'take': { const k = ramp(f, S.a + 8, S.b + 1), g = (k < 0.3 ? k * k / 0.6 : k - 0.15) / 0.85, x = lerp(2.4, 6.0, g), w = walk(f, S.a + 8, 0.9, 0.45);
      stand('off', 15, { expr: 'stern', L: 'holdUp', R: 'holdUp', propR: 'rock', walk: f > S.a + 8 ? q(w.phase, 2) : null, look: 0.6 }, tw(x, 0, 7.9));
      stand('ann', 1, { expr: 'nervous', L: 'hip', R: 'point', look: 0.7 }, tw(lerp(-0.6, 1.0, g), 0, 6.9), { s: 0.95 }); break; }
    case 'first': { stand('ann', 1, { expr: 'beam', L: 'hip', R: f >= T('tobehit') ? 'wave' : 'hip', headTilt: 5 }, ANN_YARD, { s: 0.95 });
      stand('rep1', 10, { expr: 'beam', L: 'holdUp', propL: 'presscam', R: 'hang' }, tw(-1.8, 0, 8.3)); stand('rep3', 14, { expr: 'smile', L: 'holdUp', propL: 'presscam', R: 'holdUp', propR: 'notepad' }, tw(2.9, 0, 8.1)); stand('rep2', 11, { expr: 'beam', L: 'holdUp', propL: 'presscam', R: 'hang' }, tw(3.3, 0, 4.4)); break; }
    // ---- the landlady ----
    case 'landlady': stand('land', 4, { expr: f < T('landw') + 10 ? 'stern' : 'smirk', L: 'hip', R: f < T('landw') ? 'cross' : 'point', look: 0.6 }, tw(-0.4, 0, 6.0));
      stand('ann', 1, { expr: f < T('landw') + 20 ? 'shock' : 'angry', L: 'hold', R: 'holdUp', propR: 'rock', look: -0.6 }, tw(0.95, 0, 6.2), { s: 0.95, flip: true }); break;
    case 'fell': stand('ann', 1, { expr: 'angry', L: 'hold', R: 'holdUp', propR: 'rock', look: -0.5, squash: q(0.01 * Math.sin(f * 0.9), 3) }, tw(0.95, 0, 6.2), { s: 0.95, flip: true }); break;
    case 'keep': stand('ann', 1, { expr: 'beam', L: 'hold', R: 'holdUp', propR: 'rock', headTilt: q(6 * Math.sin(t * 2), 1), squash: q(0.015 * Math.sin(f * 0.3), 3) }, tw(0.6, 0, 10.5), { s: 0.95 }); break;
    case 'twist': { stand('ann', 1, { expr: 'smile', L: 'hip', R: 'point', look: 0.6 }, tw(2.5, 0, 7.85), { s: 0.95 });
      const w = walk(f, S.a, 1.0, 0.5); stand('buyer', 16, { expr: 'bored', L: 'hang', R: 'hang', walk: q(w.phase, 2), headTilt: q(8 * Math.sin(f * 0.4), 1) }, tw(lerp(4.4, 7.5, u), 0, 8.4), { flip: false }); break; }
    case 'nobody': stand('ann', 1, { expr: 'bored', L: 'hip', R: 'chin', look: 0.3 }, tw(2.5, 0, 7.85), { s: 0.95 }); break;
    case 'ask': { const turn = f >= T('tell') - 6; stand('ann', 1, { expr: turn ? 'grin' : 'smile', L: turn ? 'point' : 'hip', R: 'holdUp', propR: 'rock', look: turn ? -0.6 : 0.2 }, tw(-1.55, 0, 5.95), { s: 0.95, flip: true }); break; }
    // ---- court ----
    case 'sues': { const k = f >= GAVEL; add('judge', opt(f, 17, { expr: 'stern', L: 'hang', R: k ? 'hold' : 'up', propR: 'gavel', squash: k && f - GAVEL < 5 ? 0.05 : 0 }), ct(0.4, 0.65 + bob(f, 17), -3.05), { s: 1.0 });
      stand('land', 4, { expr: 'smugsmile', L: 'cross', R: 'cross' }, ct(1.9, 0, -0.75), { s: 0.95 }); stand('ann', 1, { expr: 'nervous', L: 'hang', R: 'hang' }, ct(-1.9, 0, -0.7), { s: 0.95 }); break; }
    case 'pays': { const k = f >= T('dollars');
      stand('ann', 1, { expr: k ? 'smile' : 'nervous', L: 'hold', R: 'holdUp', propR: k ? 'rock' : 'cash', look: 0.4 }, ct(-1.9, 0, -0.95), { s: 0.95 });
      stand('land', 4, { expr: 'smugsmile', L: 'hip', R: 'holdUp', propR: 'cash' }, ct(-0.55, 0, -0.75), { s: 0.95 }); break; }
    // ---- museum ----
    case 'museum': stand('ann', 1, { expr: 'beam', L: 'hip', R: 'point', look: -0.5 }, mu(0.7, 0, 0.25), { s: 0.95, flip: true });
      stand('town3', 8, { expr: 'shock', L: 'hang', R: 'point' }, mu(-1.3, 0, -0.9)); stand('town4', 7, { expr: 'smile', L: 'chin', R: 'hang' }, mu(-2.4, 0, -1.6)); break;
    // ---- country road ----
    case 'farmer': { const k = f >= T('piece'); stand('farmer', 18, { expr: k ? 'beam' : 'think', L: k ? 'hip' : 'chin', R: k ? 'holdUp' : 'point', propR: k ? 'rocklet' : null, look: k ? 0.3 : 0.5 }, cr(0.7, 0, -2.0));
      out.push(mule(T_, { head: q(0.1 * Math.sin(t), 2), ear: q(Math.sin(t * 3), 1), tail: q(Math.sin(t * 2), 1) }, cr(-1.6, 0, -2.6), { tint, ground: CR[1], blobW: 1.6 })); break; }
    case 'car': { const C = CARP(f); add('farmer', opt(f, 18, { expr: 'beam', L: 'hold', R: f >= T('bought') ? 'wave' : 'hold', look: 0.6 }), addv(C, [-0.35, 0.3, 0.42]), { s: 0.82, order: 3 }); break; }
  }
  return out;
};
export const fxAt = () => [];
