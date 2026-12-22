// Day 2 (new episode count, ~50 s cut, landlady angle) - Ann Hodges, the Sylacauga meteorite (true story, 30 Nov 1954). Zelva-kit look on the Ricks Clips engine.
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

// shot list: id, light, size, camera cell (hold, or hold -> one named fast move -> settle)
const PLAN = [
  ['hook', 'roomDust', 'MS', 'frame 0: the rock punches through the ceiling right above sleeping Ann (debris, dust, light, a glowing streak, shake) -> fast push-in'],
  ['dive', 'roomDust', 'CU', 'hard cut, low + close, slow motion: the rock big in the foreground, turning, tearing down at her sleeping face'],
  ['hit', 'roomDust', 'CU', 'hold (slow motion: the rock above her, beside her head) -> it snaps down into her hip on "hit" (shake) -> fast push-in 0.4 s -> settle'],
  ['landlady', 'day', 'MCU', 'hard cut: the angry landlady points/reaches for the rock; hold -> fast push-in on "suing" 0.45 s -> settle'],
  ['asleep', 'room', 'WS', 'hold (Ann asleep on the couch, wall clock) -> fast push-in 0.55 s -> settle'],
  ['bang', 'room', 'MS', 'hold on Ann asleep; on "bang" the ceiling above her shakes, plaster dust rains down (shake) -> fast push-in'],
  ['smash', 'room', 'MS', 'Ann on the couch, the radio beside her: the rock rips through the ceiling, falls, bounces off the radio towards her (shake) -> fast push-in 0.45 s'],
  ['hip', 'roomDust', 'MCU', 'hold (the rock slams into her hip, shake) -> fast push-in 0.45 s -> settle'],
  ['pounds', 'roomDust', 'MS', 'hold (Ann holds up the kitchen scale with the rock: "8.5 lb" beside her face) -> fast push-in 0.45 s'],
  ['side', 'office', 'MS', 'hold (MCU, worried) -> fast pull-out 0.5 s: the bruise, the doctor with the x-ray, thumbs up -> settle'],
  ['crowd', 'gold', 'WS', 'hold -> fast pedestal up over the crowd 0.6 s -> settle'],
  ['reporters', 'gold', 'MS', 'policeman in focus on "Police.", rack focus to the reporter behind him on "Reporters." (flashes) + push-in'],
  ['airforce', 'gold', 'MS', 'hold (low) -> fast push-in on "Force" 0.5 s -> settle'],
  ['real', 'office', 'MS', 'hold (the scientist checks the rock with a magnifier) -> fast push-in on "A meteorite" 0.45 s -> settle'],
  ['first', 'gold', 'MS', 'hold (flashes) -> fast push-in 0.55 s -> settle'],
  ['house', 'day', 'MS', 'hold (low: the landlady points at her house) -> fast push-in 0.5 s -> settle'],
  ['tug', 'day', 'MS', 'hold ("my rock"): tug-of-war over the rock (landlady + Ann, a pair) -> fast push-in on "And she sues" 0.45 s -> settle'],
  ['letgo', 'day', 'MCU', 'hold (Ann clutches the rock) -> fast push-in 0.45 s -> settle'],
  ['hitme', 'hero', 'MS', 'hold (low, Ann: rock up, hand on hip, proud) -> fast push-in on "it hit me!" 0.5 s -> settle'],
  ['pays', 'court', 'MS', 'hold ($500 brick handed from Ann to the landlady, pair) -> fast push-in on "five hundred" 0.5 s -> settle'],
  ['sale', 'day', 'WS', 'hold (Ann alone at her sale table, a buyer walks past) -> fast push-in to her bored face on "to buy it" 0.5 s -> settle'],
  ['whose', 'day', 'WS', 'hold (landlady + house | Ann with the rock, a pair) -> fast push-in on "The house..." 0.5 s -> settle'],
  ['woman', 'day', 'MCU', 'hold (Ann with the rock)'],
  ['end', 'room', 'MS', 'hold: the hook\'s first framing (sleeping Ann, the ceiling starts to crack), so the loop closes'],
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
const ANN_X = -0.4;                                          // she naps on the left cushion, next to the radio
const RADIO_TOP = lr(-1.42, 1.22, -1.95), HIP = lr(ANN_X + 0.17, 0.6, -1.48), RUG = lr(-0.55, 0.09, -1.0);
const FACE0 = lr(ANN_X, 0.52 + 0.688 * 0.92, -1.55);         // her face on the couch (sit pose, s 0.92)
const BURST = HOLE_IN;
const ANN_YARD = tw(0.6, 0, 6.0);
const T = (k) => F(EV[k]);                                  // frame of a word event
const FB_HIT = T('bangw');                                  // the fireball hits the roof on "bang"
const HIT = T('hitw');                                      // the rock hits her on "hit her"
// the meteorite inside
const arc = (A, B, h, k) => { const p = lerp3(A, B, k); p[1] += h * 4 * k * (1 - k); return p; };
// the rock falls beside her head (never across her face), then into her hip
const HOOK_P = (f) => lerp3(addv(HOLE_IN, [0, 0.1, 0]), addv(HOLE_IN, [0.3, -1.05, 0.2]), clamp((f + 3) / (SA.hook.b + 3)));
const DIVE_P = (f) => addv(FACE0, lerp3([0.337, 0.107, 0.469], [0.291, 0.114, 0.413], U(SA.dive, f)));   // slow motion, big in front of the lens (solved: screen x 74->72 %, y 9->11 %, 0.95 m away)
const HIT_A = addv(FACE0, [0.43, 0.42, 0.3]), HIT_B = addv(FACE0, [0.43, -0.36, 0.3]);   // beside her head, never across it
const rockIn = (f) => { const S = shotAt(f);
  switch (S.id) {
    case 'hook': return HOOK_P(f);          // already through the ceiling at frame 0, streaking down
    case 'dive': return DIVE_P(f);
    case 'hit': { const f0 = HIT - 6; if (f < f0) return lerp3(addv(HIT_A, [0, 0.4, 0]), HIT_A, ramp(f, S.a, f0)); if (f < HIT) { const k = (f - f0) / 6; return k < 0.6 ? lerp3(HIT_A, HIT_B, k / 0.6) : lerp3(HIT_B, HIP, (k - 0.6) / 0.4); } return arc(HIP, addv(HIP, [0.3, -0.45, 0.5]), 0.25, M.easeOut(ramp(f, HIT, HIT + 14))); }
    case 'smash': { const f0 = S.a + 4, f1 = T('bounces'); if (f < f0) return null;
      if (f < f1) return lerp3(addv(HOLE_IN, [0, 0.05, 0]), RADIO_TOP, M.easeIn(ramp(f, f0, f1)));
      return arc(RADIO_TOP, addv(HIP, [-0.35, 0.25, 0.05]), 0.45, M.smooth(ramp(f, f1, S.b)) * 0.9); }
    case 'hip': { const f1 = T('slams'); const A = arc(RADIO_TOP, addv(HIP, [-0.35, 0.25, 0.05]), 0.45, 0.9);
      if (f < f1) return lerp3(A, HIP, ramp(f, S.a, f1)); return arc(HIP, RUG, 0.35, M.smooth(ramp(f, f1, f1 + 16))); }
  } return RUG; };

// ---------- cameras: hold -> one fast move -> settle ----------
const RD = Math.PI / 180;
// camera on a sphere around a face: az (deg, 0 = on the +z side), el (deg, + = above), d (m)
const orb = (P, az, el, d) => [P[0] + d * Math.cos(el * RD) * Math.sin(az * RD), P[1] + d * Math.sin(el * RD), P[2] + d * Math.cos(el * RD) * Math.cos(az * RD)];
// the move profile: 0 until t0 (voice seconds), a fast burst that covers (1 - cr) of the move in df seconds, then the last cr of
// it settles slowly up to the cut (the ease-out of the same move, never a second move)
export const burst = (f, t0, df, tEnd, cr = 0.3) => { const x = f / 30 - t0; if (x <= 0) return 0; if (x < df) return (1 - cr) * M.smooth(x / df);
  return 1 - cr + cr * clamp((x - df) / Math.max(0.1, tEnd - t0 - df)); };
// person shots: A/B = [az, el, d, fov] around the main person's face (or a pair's midpoint); B + t/df = the one move
// place shots: A/B = { pos, look, fov }
const CAM = {
  hook: { A: [16, -14, 2.3, 74], B: [14, -11, 1.95, 70], t: 0.3, df: 0.3, cr: 0.15 },
  dive: { A: [22, -22, 1.45, 56], B: [20, -20, 1.3, 54], t: 1.0, df: 2, cr: 0 },
  hit: { A: [6, 4, 2.5, 46], B: [4, 2, 2.0, 44], t: EV.hitw + 0.2, df: 0.4 },
  landlady: { A: [-12, 2, 2.6, 42], B: [-8, 1, 1.85, 42], t: EV.suingw, df: 0.45 },
  asleep: { A: [22, 12, 5.0, 46], B: [8, 4, 2.3, 42], t: TM.asleep + 0.6, df: 0.55, cr: 0.15 },
  bang: { A: [-14, 6, 2.6, 48], B: [-10, 3, 2.0, 46], t: EV.bangw + 0.1, df: 0.4, cr: 0.15 },
  smash: { A: [52, 8, 3.4, 56], B: [46, 4, 2.8, 52], t: EV.bounces + 0.1, df: 0.45, cr: 0.12 },
  hip: { A: [-20, 5, 2.4, 40], B: [-12, 3, 1.9, 40], t: EV.slams + 0.25, df: 0.45, cr: 0.1 },
  pounds: { A: [0, 3, 2.7, 46, 0.13], B: [0, 2, 2.25, 46, 0.13], t: TM.pounds + 0.35, df: 0.45, cr: 0.1 },
  side: { A: [12, 2, 2.1, 40], B: [-4, 0, 3.6, 42], t: EV.brokenw - 0.1, df: 0.5, cr: 0.1 },
  crowd: { A: [0, 4, 2.4, 44], B: [0, 8, 4.2, 46], t: EV.whole + 0.05, df: 0.6, cr: 0.2 },
  reporters: { A: [-8, 0, 3.4, 42], B: [-4, 0, 2.9, 42], t: EV.repw + 0.02, df: 0.4, cr: 0.1 },
  airforce: { A: [-12, -8, 3.6, 40], B: [-8, -5, 2.4, 40], t: EV.force + 0.05, df: 0.5 },
  real: { A: [-28, 4, 3.4, 40], B: [-12, 0, 2.0, 40], t: EV.meteor + 0.05, df: 0.45 },
  first: { A: [0, 2, 3.3, 42], B: [0, 1, 2.3, 42], t: TM.first + 0.7, df: 0.55 },
  house: { A: [0, -12, 3.8, 48], B: [0, -9, 2.7, 46], t: TM.house + 0.4, df: 0.5, cr: 0.12 },
  tug: { A: [0, 4, 3.6, 42], B: [0, 3, 3.05, 42], t: EV.suesw + 0.05, df: 0.45, cr: 0.15 },
  letgo: { A: [10, 0, 2.4, 40], B: [6, 0, 1.85, 40], t: TM.letgo + 0.55, df: 0.45 },
  hitme: { A: [0, -14, 3.6, 44], B: [0, -10, 2.6, 44], t: EV.hitme + 0.05, df: 0.5 },
  pays: { A: [0, 8, 3.4, 42], B: [0, 6, 2.85, 42], t: EV.dollars + 0.05, df: 0.5, cr: 0.15 },
  sale: { A: [12, 2, 3.8, 44], B: [0, 0, 2.2, 38], t: EV.buy - 0.2, df: 0.5, cr: 0.12 },
  whose: { A: [0, -2, 3.6, 46], B: [0, -1, 2.95, 46], t: EV.housew + 0.05, df: 0.5, cr: 0.15 },
  woman: { A: [-6, 0, 3.0, 40], B: [-4, 0, 2.1, 40], t: TM.woman + 0.35, df: 0.45 },
  end: { A: [26, -6, 3.4, 70], B: [16, -14, 2.3, 74], t: TM.end + 0.3, df: 0.55, cr: 0 },   // lands on the hook's first framing and holds: the loop closes
};
const DR_TRAY = () => dr(1.75, 0.84, -1.55);
// ---------- the person the line is about: always on camera, centred (channel rule 22 Dec) ----------
// null = a place / object shot (roof, ceiling, radio, the rock on the scale): nobody may be in frame there.
// [a, b] = a pair, centred as a pair (their midpoint in the centre, both heads fully in frame)
export const MAIN = { hook: 'ann', dive: 'ann', hit: 'ann', landlady: 'land', asleep: 'ann', bang: 'ann', smash: 'ann', hip: 'ann',
  pounds: 'ann', side: 'ann', crowd: 'ann', reporters: ['cop1', 'rep2'], airforce: 'off', real: 'sci', first: 'ann',
  house: 'land', tug: ['land', 'ann'], letgo: 'ann', hitme: 'ann', pays: ['ann', 'land'], sale: 'ann',
  whose: ['land', 'ann'], woman: 'ann', end: 'ann' };
export const SIZE_OF = Object.fromEntries(PLAN.map(([id, , sz]) => [id, sz]));
export const mainOf = (f) => MAIN[shotAt(f).id];
const DU = 0.002588;                                   // one Zelva design unit in metres at s = 1
export const FACE_UP = { stand: (542 - 30) * DU, sit: (296 - 30) * DU };   // face centre above the card origin
export const HEAD_TOP = 160 * DU, CHIN = 70 * DU;      // hair/hat top above, chin below the face centre
export const faceOf = (a) => { const s = a.s || 1; return [a.x, a.y + (a.sit ? FACE_UP.sit : FACE_UP.stand) * s, a.z]; };
export const mainFace = (f) => { const who = mainOf(f); if (!who) return null; const A = actorsRaw(f, null);
  if (Array.isArray(who)) { const m = who.map((w) => A.find((a) => a.who === w)); if (!m[0] || !m[1]) return null; const p0 = faceOf(m[0]), p1 = faceOf(m[1]);
    return { p: lerp3(p0, p1, 0.5), s: Math.max(m[0].s || 1, m[1].s || 1), half: Math.hypot(p0[0] - p1[0], p0[2] - p1[2]) / 2 }; }
  const m = A.find((a) => a.who === who); return m ? { p: faceOf(m), s: m.s || 1 } : null; };
const FACE_Y = 0.16;   // face centre 8 % above the frame centre (42 % from the top)
// aim: look at the face (face centre lands on x 50 %, y 42 %); never so close that the head (or the pair) leaves the frame
const aim = (c, F_, fx = 0) => {
  const P = F_.p, th = Math.tan(c.fov / 2 * Math.PI / 180), A_ = 1080 / 1920;
  let v = [c.pos[0] - P[0], c.pos[1] - P[1], c.pos[2] - P[2]], d = Math.hypot(...v);
  const dmin = Math.max((HEAD_TOP * F_.s) / ((0.42 - 0.04) * 2 * th), (112 * DU * F_.s) / (0.8 * th * A_), F_.half ? (F_.half + 120 * DU * F_.s) / (0.92 * th * A_) : 0);
  if (d < dmin) { v = v.map((x) => x * dmin / d); d = dmin; }
  const pos = [P[0] + v[0], P[1] + v[1], P[2] + v[2]];
  const rt = [v[2], 0, -v[0]], rn = Math.hypot(rt[0], rt[2]) || 1, sx = fx * 2 * d * th * A_;   // camera right (horizontal)
  return { ...c, pos, look: [P[0] + rt[0] / rn * sx, P[1] - d * FACE_Y * th, P[2] + rt[2] / rn * sx] };
};
export const MOVE_OF = Object.fromEntries(PLAN.map(([id, , , mv]) => [id, mv]));
// impact shakes (frames): small angular kicks, the face stays in the centre box
const KICKS = () => [
  { f: 0, a: 0.06 }, { f: 8, a: 0.04 }, { f: 16, a: 0.03 }, { f: HIT, a: 0.07 }, { f: FB_HIT, a: 0.08 }, { f: SA.smash.a + 4, a: 0.05 }, { f: T('bounces'), a: 0.05 }, { f: T('slams'), a: 0.07 }, { f: T('suesw') + 2, a: 0.04 },
];
export const whipFrames = () => [];   // hard cuts only
export const CUTS = SHOTS.map((S) => ({ id: S.id, a: S.a, b: S.b }));
let KK = null;
const camRaw = (f) => {
  const S = shotAt(f), c = CAM[S.id];
  if (typeof c === 'function') return c(f);
  const k = c.B ? burst(f, c.t, c.df, (S.b + 1) / 30, c.cr ?? 0.35) : 0, B = c.B || c.A;
  if (Array.isArray(c.A)) { const F0 = c.follow ? null : mainFace(S.a), p = c.A.slice(0, 4).map((v, i) => lerp(v, B[i], k)); return F0 ? { pos: orb(F0.p, p[0], p[1], p[2]), look: F0.p, fov: p[3] } : { orb: p }; }
  return { pos: lerp3(c.A.pos, B.pos, k), look: lerp3(c.A.look, B.look, k), fov: lerp(c.A.fov, B.fov, k) };
};
export const camAt = (f) => {
  const S = shotAt(f), cs = CAM[S.id]; let c = camRaw(f);
  // aim at the person's rest face: the shot's first frame (the camera does not bob with the idle breathing)
  let F_ = null;
  if (MAIN[S.id]) { if (cs && cs.follow) { const P = [0, 0, 0]; let n = 0, s0 = 1; for (let d = -4; d <= 4; d++) { const g = Math.min(S.b, Math.max(S.a, f + d)), m = mainFace(g); P[0] += m.p[0]; P[1] += m.p[1]; P[2] += m.p[2]; s0 = m.s; n++; } F_ = { p: P.map((x) => x / n), s: s0 }; }
    else F_ = mainFace(S.a); }
  if (c.orb) c = { pos: orb(F_.p, c.orb[0], c.orb[1], c.orb[2]), look: F_.p, fov: c.orb[3] };
  if (F_) c = aim(c, F_, cs && Array.isArray(cs.A) ? (cs.A[4] || 0) : 0);
  c.roll = c.roll || 0;
  for (const k of (KK || (KK = KICKS()))) { const d = f - k.f; if (d >= 0 && d < 7 && shotAt(k.f) === S) { const s = (d % 2 ? -1 : 1) * k.a * (1 - d / 7), D = dist(c.pos, c.look); c.look = [c.look[0] + s * D * 0.25, c.look[1] + s * D * 0.35, c.look[2]]; c.roll += s * 25; } }
  c.flash = 0;
  for (const [id, F0, a] of [['bang', FB_HIT, 0.22], ['hook', 0, 0.1], ['hit', HIT, 0.15]]) { if (S.id !== id) continue; const d = f - F0; if (d >= 0 && d < 6) c.flash = a * (1 - d / 6); }
  const fl = flashesAt(f); if (fl.length) c.flash = Math.max(c.flash, 0.12 * Math.max(...fl.map((x) => x[3])));
  return c;
};

// ---------- lens ----------
const dist = (a, b2) => Math.hypot(a[0] - b2[0], a[1] - b2[1], a[2] - b2[2]);
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f), d = dist(C.pos, C.look);
  const strong = { dive: 3, pounds: 3, hit: 5, landlady: 8, woman: 8, letgo: 8, real: 7, reporters: 5, airforce: 6, side: 5, first: 5, hitme: 4, house: 4 };
  if (S.id === 'reporters') { const A = actorsRaw(f, null), fc = (w) => faceOf(A.find((a) => a.who === w)), k = M.smooth(ramp(f, T('repw') - 2, T('repw') + 5));
    return { focus: lerp(dist(C.pos, fc('cop1')), dist(C.pos, fc('rep2')), k), cinf: 18, near: 1 }; }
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
const IN_ROOM = (id) => ['hook', 'dive', 'hit', 'asleep', 'bang', 'smash', 'hip', 'pounds', 'end'].includes(id);
// the $500 brick handed over: from Ann's hand to the landlady's (pays)
const PAY_A = ct(-0.12, 1.02, 0.78), PAY_B = ct(0.12, 1.02, 0.78);
export const worldAt = (f) => {
  const S = shotAt(f), t = f / 30, u = U(S, f), i = IDX[S.id], W = { dust: [], chips: [], smoke: [] };
  W.roofHole = S.id === 'bang' ? f >= FB_HIT : (i > IDX.bang && S.id !== 'end');
  // bang (inside, Ann asleep): the roof is hit above her: the ceiling shakes, plaster dust rains down on her
  if (S.id === 'bang' && f >= FB_HIT) { const k = clamp((f - FB_HIT) / 30); W.dust.push({ p: lr(ANN_X - 0.2, 2.7, -1.6), k, n: 40, r: 1.1, up: -1.4, s: 0.05 }); W.chips.push({ p: lr(ANN_X - 0.3, 2.78, -1.6), k: Math.min(1, k * 1.4), n: 25, spread: 0.8, fall: 2.4 }); W.dustO = 0.3; }
  // living room crash state: the flash-forward (hook, hit), and from the smash on
  const crashed = ['hook', 'dive', 'hit', 'hip', 'pounds'].includes(S.id) || (S.id === 'smash' && f >= S.a + 4);
  W.crashLR = crashed; W.debris = crashed && S.id !== 'smash' || (S.id === 'smash' && u > 0.6);
  W.dent = ['hook', 'dive', 'hit', 'hip', 'pounds'].includes(S.id) || (S.id === 'smash' && f >= T('bounces'));
  if (IN_ROOM(S.id)) { W.lamp = { pos: lr(1.95, 1.08, -1.9), i: 1.8 }; W.win = { pos: lr(-2.9, 2.2, 0.3), look: lr(0.4, 0.4, -1.6), i: crashed ? 1.4 : 2.4 };
    W.motes = ['dive', 'hit', 'hip', 'pounds'].includes(S.id) ? 0 : crashed || S.id === 'hook' ? 140 : 40; W.moteC = crashed ? lr(-0.4, 1.4, -1.2) : lr(-1.6, 1.4, -0.4); W.moteCol = crashed ? '#e8dcc4' : '#fff0c8'; }
  if (crashed && IN_ROOM(S.id)) { W.shaft = { p: addv(HOLE_IN, [0, 0.75, 0]), h: 3.6, o: 0.4 * (S.id === 'smash' ? clamp((f - S.a - 4) / 20) : 1) }; W.dustO = 0.25; }
  // hook: it is already bursting through the ceiling above her at frame 0 (slow motion); the light pours in after it
  // hook: frame 0 the rock is punching through the ceiling: plaster explodes outwards, dust, the light pours in, a hot streak behind it
  if (S.id === 'hook') { const k = 0.35 + 0.65 * u; W.shaft = { p: addv(HOLE_IN, [0, 0.75, 0]), h: 3.4, o: 0.5 }; W.dustO = 0.32;
    W.chips.push({ p: HOLE_IN, k: 0.3 + 0.6 * u, n: 80, spread: 1.2, fall: 2.2 }); W.dust.push({ p: HOLE_IN, k, n: 55, r: 1.2, up: -1.3, s: 0.07 });
    const p = HOOK_P(f); W.fb = { p, v: [0.25, -1, 0.15], s: 0.03, len: 1.1 }; W.fire = { pos: addv(p, [0, 0.2, 0.3]), i: 1.2, d: 5 }; }
  if (S.id === 'dive') { W.shaft = { p: addv(HOLE_IN, [0, 0.75, 0]), h: 3.4, o: 0.45 }; W.dustO = 0.25;
    W.chips.push({ p: addv(FACE0, [0.1, 1.5, 0.3]), k: 0.35 + 0.12 * u, n: 40, spread: 1.0, fall: 1.4 }); W.dust.push({ p: addv(FACE0, [0.2, 1.3, 0.4]), k: 0.5 + 0.1 * u, n: 30, r: 0.9, up: -0.6, s: 0.04 });
    W.rockGlow = { p: DIVE_P(f), s: 0.5 }; W.fire = { pos: addv(DIVE_P(f), [0, 0.1, 0.2]), i: 0.9, d: 3 }; }
  if (S.id === 'hit' && f < HIT) { const p = rockIn(f), fast = f >= HIT - 6; W.fb = { p, v: [-0.1, -1, 0], s: fast ? 0.025 : 0.014, len: fast ? 0.9 : 0.45 }; }
  if (S.id === 'end') { const k = ramp(f, S.b - 14, S.b); if (k > 0) { W.chips.push({ p: HOLE_IN, k: 0.05 + 0.2 * k, n: 30, spread: 0.6, fall: 1.4 }); W.dust.push({ p: HOLE_IN, k: 0.25 * k, n: 20, r: 0.6, up: -0.6, s: 0.05 }); } }
  // the meteorite
  if (['hook', 'dive', 'hit', 'smash', 'hip'].includes(S.id)) { const p = rockIn(f); if (p) W.rock = { p, s: S.id === 'dive' ? 0.11 : S.id === 'hook' ? 0.1 : 0.075, r: S.id === 'dive' ? 0.8 + t * 0.6 : t * 3 }; }
  if (S.id === 'pounds') { const P = lr(ANN_X + 0.42, 0.9, -1.3); W.scaleP = P; W.rock = { p: addv(P, [0, 0.245, 0]), s: 0.075, r: 0.6 }; }
  // dust + plaster in the room
  if (S.id === 'hit') { W.dust.push({ p: addv(FACE0, [0.3, 1.4, 0.2]), k: 0.9, n: 30, r: 1.0, up: -0.8, s: 0.05 }); W.chips.push({ p: addv(FACE0, [0.2, 1.6, 0.2]), k: 0.45 + 0.4 * u, n: 30, spread: 1.0, fall: 1.8 }); if (f >= HIT) { const k = clamp((f - HIT) / 30); W.dust.push({ p: addv(HIP, [0.1, -0.3, 0]), k, n: 10, r: 0.2, up: 0, s: 0.03, seed: 2 }); } }
  if (S.id === 'smash' && f >= S.a + 4) { const k = clamp((f - S.a - 4) / 40); W.dust.push({ p: HOLE_IN, k, n: 45, r: 1.2, up: -1.6, s: 0.08 }); W.chips.push({ p: HOLE_IN, k, n: 30, spread: 0.6, fall: 2.6 }); W.dustO = 0.25; }
  if (S.id === 'smash' && f >= T('bounces')) { const k = clamp((f - T('bounces')) / 30); W.dust.push({ p: addv(RADIO_TOP, [0, 0.05, 0]), k, n: 30, r: 0.6, up: 0.6, s: 0.05 }); }
  if (S.id === 'hip' && f >= T('slams')) { const k = clamp((f - T('slams')) / 36); W.dust.push({ p: addv(HIP, [0.1, -0.3, 0]), k, n: 10, r: 0.2, up: 0, s: 0.03 }); }
  if (IN_ROOM(S.id) && !W.dustO) W.dustO = 0.22;
  W.dialOff = ['hip', 'pounds'].includes(S.id) || (S.id === 'smash' && f >= T('bounces'));
  // quilt over her lap (she naps sitting up on the couch)
  if (['hook', 'dive', 'hit', 'asleep', 'bang', 'smash', 'hip', 'end'].includes(S.id)) W.quilt = { p: lr(ANN_X, 0.47, -1.33), len: 0.62, h: 0.2, w: 0.3 };
  // town life
  const outdoor = ['day', 'gold', 'hero'].includes(S.light) && !IN_ROOM(S.id);
  if (outdoor) { W.leaves = ['sale', 'hitme', 'whose', 'woman'].includes(S.id) ? 40 : 18; W.birds = ['sale', 'whose'].includes(S.id) ? { p: tw(-20 + 40 * Math.sin(t * 0.03), 26, -30) } : null; }
  W.passCar = [-40, 0, 13.8, Math.PI, 0];
  const crowdTime = i >= IDX.crowd && i <= IDX.airforce || S.id === 'first';
  W.police = crowdTime ? [-6, 0, 9.6, 0.05, 0] : null; W.offCar = crowdTime ? [10.5, 0, 9.8, -0.04, 0] : null;
  W.flashes = flashesAt(f);
  if (S.id === 'sale') { W.saleT = tw(3.3, 0, 7.75); W.rock = { p: tw(3.3, 0.83, 7.75), s: 0.075, r: 0.6 }; }
  // tug-of-war: the rock between their hands, yanked left and right
  if (S.id === 'tug') { const j = 0.09 * Math.sin(f * 0.55) + 0.05 * Math.sin(f * 1.3); W.rock = { p: tw(0.0 + j, 1.08, 7.12), s: 0.08, r: 0.4 + 0.15 * Math.sin(f * 0.5) }; }
  // lab: the rock on the tray
  if (S.id === 'real') { W.rock = { p: DR_TRAY(), s: 0.075, r: 0.5 }; W.lamp = { pos: dr(1.95, 1.4, -1.4), i: 1.5 }; }
  if (S.id === 'side') W.lamp = { pos: dr(1.0, 2.4, 0.5), i: 0.8 };
  // courtroom: the banded $500 brick handed over
  if (S.id === 'pays') { const k = M.smooth(ramp(f, T('dollars') - 6, T('dollars') + 18)); W.cashB = lerp3(PAY_A, PAY_B, k); }
  if (S.id === 'pays') W.lamp = { pos: ct(0, 3.2, -1), i: 1.0 };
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
  for (const w of [].concat(who || [])) { const m = out.find((a) => a.who === w); if (m) m.main = true; }
  return out;
};
const actorsRaw = (f, T_) => {
  const S = shotAt(f), out = [], L = lightFor(S, f), tint = L.tint, t = f / 30, u = U(S, f);
  const add = (who, o, pos, extra = {}) => out.push(card(T_, who, o, pos, { tint, ...extra }));
  const stand = (who, seed, o, pos, extra = {}) => add(who, opt(f, seed, o), [pos[0], pos[1] + bob(f, seed), pos[2]], { ground: pos[1], ...extra });
  // Ann lying on the couch, head to the right (on the pillow), quilt over her legs
  const sitting = (o, x = ANN_X, s = 0.92) => add('ann', opt(f, 1, { pose: 'sit', ...o }), lr(x, 0.52 + bob(f, 1), -1.55), { s });
  // she naps sitting up on the couch, head tilted, the quilt over her lap (face always upright and readable)
  const lying = (o) => sitting({ headTilt: o.blink ? 9 : 0, ...o });
  const breath = q(0.012 * Math.sin(t * 1.6), 3);
  switch (S.id) {
    // ---- living room ----
    case 'hook': case 'dive': case 'end': lying({ expr: 'sleepy', blink: 1, L: 'hang', R: 'hang', squash: breath }); break;
    case 'hit': { const k = f >= HIT; lying({ expr: k ? 'shock' : 'sleepy', blink: k ? 0 : 1, L: k ? 'up' : 'hang', R: k ? 'up' : 'hang', squash: k && f - HIT < 5 ? 0.07 : breath }); break; }
    case 'asleep': lying({ expr: 'sleepy', blink: 1, L: 'hang', R: 'hang', squash: breath }); break;
    case 'bang': { const k = f >= FB_HIT + 2; lying({ expr: k ? 'nervous' : 'sleepy', blink: k ? 0 : 1, L: 'hang', R: 'hang', squash: k && f - FB_HIT < 6 ? 0.05 : breath }); break; }
    case 'smash': { const k = f >= SA.smash.a + 4; lying({ expr: k ? 'shock' : 'nervous', blink: 0, L: k ? 'up' : 'hang', R: k ? 'up' : 'hang', look: -0.6, squash: breath }); break; }
    case 'pounds': lying({ expr: 'nervous', blink: 0, L: 'hip', R: 'holdUp', look: 0.5, squash: breath }); break;
    case 'hip': { const k = f >= T('slams'); lying({ expr: k ? 'shock' : 'sleepy', blink: k ? 0 : 1, L: k ? 'up' : 'hang', R: k ? 'up' : 'hang', squash: k && f - T('slams') < 6 ? 0.08 : breath }); break; }
    // ---- the landlady, the court ----
    case 'landlady': stand('land', 4, { expr: 'angry', L: 'hip', R: 'point', look: 0.6, headTilt: -4, squash: q(0.012 * Math.sin(f * 0.8), 3) }, tw(-0.4, 0, 6.0));
      stand('ann', 1, { expr: 'shock', L: 'hold', R: 'holdUp', propR: 'rock', look: -0.6 }, tw(0.95, 0, 6.2), { s: 0.95, flip: true }); break;
    case 'pays': { const k = f >= T('dollars') + 8;
      stand('ann', 1, { expr: k ? 'smile' : 'nervous', L: 'hold', R: k ? 'holdUp' : 'point', propR: k ? 'rock' : null, look: 0.5 }, ct(-0.28, 0, 0.6), { s: 0.95 });
      stand('land', 4, { expr: k ? 'beam' : 'smugsmile', L: 'hip', R: 'point', look: -0.5 }, ct(0.28, 0, 0.6), { s: 0.95, flip: true }); break; }
    // ---- doctor / lab ----
    case 'side': { const k = M.easeOut(ramp(f, T('blue') - 4, T('blue') + 14)), ok = f >= T('brokenw') + 4;
      stand('ann', 1, { expr: ok ? 'beam' : k > 0.6 ? 'shock' : 'nervous', L: 'hip', R: ok ? 'wave' : 'hang', bruise: q(0.25 + 0.75 * k, 2), look: 0.5 }, dr(-0.75, 0, -0.5), { s: 0.95 });
      stand('doc', 2, { expr: ok ? 'beam' : k > 0.5 ? 'shock' : 'think', L: ok ? 'holdUp' : 'chin', propL: ok ? 'xray' : null, R: ok ? 'wave' : { a: 'hang', b: 'point', t: q(ramp(f, S.a + 6, S.a + 18), 2) }, look: -0.6 }, dr(0.45, 0, -0.4), { flip: true }); break; }
    case 'real': { const k = f >= T('meteor'); stand('sci', 3, { expr: k ? 'shock' : 'think', L: 'holdUp', propL: 'magnifier', R: k ? 'up' : 'hang', look: -0.5, squash: k && f - T('meteor') < 5 ? 0.05 : 0 }, dr(2.45, 0, -2.35), { s: 0.95 }); break; }
    // ---- the crowd ----
    case 'crowd': {
      const k = M.easeOut(ramp(f, S.a, S.a + 40));
      stand('ann', 1, { expr: u < 0.3 ? 'shock' : 'nervous', L: 'hip', R: 'wave', look: 0.2 }, addv(ANN_YARD, [0, 0.3, -0.9]), { s: 0.95 });
      const P_ = [['town1', 5, -0.4, 7.3], ['town2', 6, -1.4, 7.6], ['town3', 8, 1.65, 7.35], ['town4', 7, 2.6, 7.6], ['town5', 9, -2.4, 7.9], ['rep1', 10, -0.9, 7.0], ['rep2', 11, 2.1, 7.0], ['cop1', 12, 0.15, 6.7], ['cop2', 13, 1.1, 6.75]];
      for (const [who, seed, x, z] of P_) { const zz = lerp(z + 3, z, k); const w = walk(f, S.a + seed, 0.9, 0.5);
        stand(who, seed, { expr: who.startsWith('rep') ? 'beam' : who.startsWith('cop') ? 'stern' : 'shock', L: who.startsWith('rep') ? 'holdUp' : 'hang', propL: who.startsWith('rep') ? 'presscam' : null, R: who.startsWith('town') ? 'point' : 'hang', walk: k < 0.98 ? q(w.phase, 2) : null }, tw(x, 0, zz), { flip: x > 0 }); }
      break; }
    case 'reporters': {
      const R_ = [['rep1', 10, -1.5, 6.6], ['rep2', 11, 0.32, 6.65], ['rep3', 14, 1.9, 6.5]];
      stand('cop1', 12, { expr: 'stern', L: 'hip', R: f < T('repw') ? 'wave' : 'hang', look: 0.5 }, tw(-0.28, 0, 7.9));
      for (const [who, seed, x, z] of R_) stand(who, seed, { expr: 'beam', L: who === 'rep2' ? 'holdUp' : 'hold', propL: 'presscam', R: who === 'rep2' ? 'holdUp' : 'hang', propR: who === 'rep2' ? 'notepad' : null, squash: (f + seed * 7) % 19 < 3 ? 0.03 : 0 }, tw(x, 0, z)); break; }
    case 'airforce': stand('off', 15, { expr: 'stern', L: 'hang', R: f >= T('force') ? 'wave' : 'hang', look: -0.3 }, tw(6.4, 0, 7.3), { flip: true }); break;
    case 'first': { stand('ann', 1, { expr: 'beam', L: 'hip', R: u > 0.5 ? 'wave' : 'hip', headTilt: 5 }, ANN_YARD, { s: 0.95 });
      stand('rep1', 10, { expr: 'beam', L: 'holdUp', propL: 'presscam', R: 'hang' }, tw(-1.8, 0, 8.3)); stand('rep3', 14, { expr: 'smile', L: 'holdUp', propL: 'presscam', R: 'holdUp', propR: 'notepad' }, tw(2.9, 0, 8.1)); stand('rep2', 11, { expr: 'beam', L: 'holdUp', propL: 'presscam', R: 'hang' }, tw(3.3, 0, 4.4)); break; }
    // ---- my house... my rock ----
    case 'house': { const k = f >= T('myhouse'); stand('land', 4, { expr: k ? 'smugsmile' : 'stern', L: 'hip', R: k ? 'up' : 'cross', look: -0.3, headTilt: k ? -6 : 0 }, tw(-0.4, 0, 6.0)); break; }
    case 'tug': { const j = Math.sin(f * 0.55), sq = q(0.02 * j, 3);
      stand('land', 4, { expr: 'angry', L: 'point', R: 'point', look: 0.7, headTilt: q(-6 * j, 1), squash: sq }, tw(-0.32, 0, 7.05));
      stand('ann', 1, { expr: 'angry', L: 'point', R: 'point', look: -0.7, headTilt: q(6 * j, 1), squash: -sq }, tw(0.32, 0, 7.05), { s: 0.95, flip: true }); break; }
    case 'letgo': stand('ann', 1, { expr: 'angry', L: 'hold', R: 'holdUp', propR: 'rock', headTilt: q(4 * Math.sin(f * 0.3), 1), look: 0.2, squash: q(0.012 * Math.sin(f * 0.9), 3) }, tw(0.6, 0, 6.6), { s: 0.95 }); break;
    case 'hitme': { const k = f >= T('hitme'); stand('ann', 1, { expr: k ? 'beam' : 'grin', L: k ? 'cross' : 'hip', R: 'holdUp', propR: 'rock', headTilt: k ? q(6 + 3 * Math.sin(f * 0.4), 1) : 3, squash: k && f - T('hitme') < 5 ? -0.04 : 0 }, ANN_YARD, { s: 0.95 }); break; }
    // ---- nobody wants it ----
    case 'sale': { const nb = f >= T('nobodyw'); stand('ann', 1, { expr: nb ? 'bored' : 'smile', L: 'hip', R: nb ? 'chin' : 'point', look: nb ? 0.3 : 0.6 }, tw(2.5, 0, 7.85), { s: 0.95 });
      const w = walk(f, S.a, 1.0, 0.5); stand('buyer', 16, { expr: 'bored', L: 'hang', R: 'hang', walk: q(w.phase, 2), headTilt: q(8 * Math.sin(f * 0.4), 1) }, tw(lerp(4.4, 7.4, u), 0, 8.4), { flip: false }); break; }
    // ---- whose rock? ----
    case 'whose': { const k = f >= T('housew'); stand('land', 4, { expr: k ? 'smugsmile' : 'stern', L: 'hip', R: k ? 'up' : 'cross', look: 0.5 }, tw(-0.34, 0, 6.6));
      stand('ann', 1, { expr: 'smile', L: 'hold', R: 'holdUp', propR: 'rock', look: -0.4 }, tw(0.34, 0, 6.6), { s: 0.95, flip: true }); break; }
    case 'woman': stand('ann', 1, { expr: 'smile', L: 'hold', R: 'holdUp', propR: 'rock', look: 0.1, headTilt: 4 }, ANN_YARD, { s: 0.95 }); break;
  }
  return out;
};
export const fxAt = () => [];
