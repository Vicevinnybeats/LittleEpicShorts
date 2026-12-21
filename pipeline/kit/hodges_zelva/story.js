// Day 3 (new count) - Ann Hodges, the Sylacauga meteorite (true story, 30 Nov 1954). Zelva-kit look on the Ricks Clips engine.
// Every shot keys on the exact start of a sentence/phrase in the voice (times.js, from the word timings). 30 fps.
// Camera: every shot has a NAMED, big move (crash push-in / pull-back reveal / orbit / crane / track / slide / dolly-zoom / whip-in).
import { M, camFromKeys, idle, blinkAt, walk, q, clamp, lerp, lerp3, ramp } from './motion.js';
import { TM, VDUR } from './times.js';
import { CHX } from './chx.js';
export const FPS = 30, TOTAL = Math.round(VDUR * 30);
export const TOWN = [0, 0, 0], LR = [0, 0, 3000], DR = [3000, 0, 0], CT = [-3000, 0, 0], MU = [0, 0, -3000], CR = [3000, 0, 3000];
const off = (O) => (x, y, z) => [O[0] + x, O[1] + y, O[2] + z];
const tw = off(TOWN), lr = off(LR), dr = off(DR), ct = off(CT), mu = off(MU), cr = off(CR);
const F = (t) => Math.round(t * 30);
const addv = (a, b) => a.map((v, i) => v + b[i]);

// shot list: id, light, named camera move
const PLAN = [
  ['hook', 'day', 'crane down from the sky following the fireball onto the roof + impact shake'],
  ['hither', 'room', 'crash push-in + impact shake (the rock hits her)'],
  ['lived', 'roomDust', 'low hero push-in'],
  ['name', 'day', 'low orbit around her on the porch'],
  ['town', 'day', 'crane up / pull-back reveal of the small town'],
  ['nov', 'day', 'tracking along the street (leaves)'],
  ['aft', 'room', 'ECU pull-back from the wall clock to the room'],
  ['nap', 'room', 'slide along the living room to her on the couch'],
  ['blanket', 'room', 'top-down crane down + spin over the sleeper'],
  ['across', 'day', 'whip-in + crane down onto the townspeople'],
  ['people', 'day', 'low-angle push-in, faces turned up'],
  ['streak', 'day', 'low-angle tracking pan following the fireball'],
  ['then', 'room', 'slow push-in to the sleeping face'],
  ['bang', 'day', 'crash push-in on the roof + flash + impact shake'],
  ['smash', 'roomDust', 'crane down following the rock from the ceiling'],
  ['radio', 'roomDust', 'crash push-in to the radio, then follow the bounce'],
  ['hip', 'roomDust', 'whip-in + crash push-in + impact shake'],
  ['wakes', 'roomDust', 'dolly-zoom (vertigo) on her waking up'],
  ['hole', 'roof', 'top-down crane down through the roof hole'],
  ['floor', 'roomDust', 'floor-level push-in to the rock'],
  ['pounds', 'roomDust', 'ECU bridge pull-back (rock in her arms)'],
  ['side', 'office', 'push-in (doctor points at her hip)'],
  ['bruise', 'office', 'crash push-in to the bruise'],
  ['broken', 'office', 'pull-back from the x-ray to the thumbs up'],
  ['crowd', 'gold', 'crane up / pull-back reveal of the crowd'],
  ['police', 'gold', 'low-angle push-in on the policeman'],
  ['reporters', 'gold', 'slide along the reporters (flashes)'],
  ['airforce', 'gold', 'whip-in + low-angle push-in on the officer'],
  ['take', 'gold', 'tracking alongside the officer carrying the rock'],
  ['real', 'office', 'crash push-in on the rock under the magnifier, then arc'],
  ['first', 'gold', 'orbit around her (flashes)'],
  ['butthen', 'day', 'push-in to ECU on the landlady'],
  ['landlady', 'day', 'slide from the landlady to Ann'],
  ['fell', 'day', 'crane up following her finger to the roof hole'],
  ['sues', 'court', 'whip-in + crash push-in on the gavel + impact shake'],
  ['pays', 'court', 'top-down push onto the bills, then crane down to her face'],
  ['keep', 'gold', 'low-angle push-in (hugging the rock)'],
  ['twist', 'gold', 'crash push-in to her face'],
  ['nobody', 'day', 'pull-back reveal of the empty street'],
  ['museum', 'museum', 'crane down onto the display case'],
  ['farmer', 'country', 'crane down to the farmer, then push-in on the find'],
  ['sold', 'country', 'slide from the rock to the cash'],
  ['car', 'country', 'tracking alongside the new car, swinging to the front'],
  ['ask', 'day', 'push-in (Ann + question board)'],
  ['end', 'day', 'crane up into the sky to the hook framing (loop)'],
];
export const SHOTS = PLAN.map(([id, light, move], i, A) => ({ id, light, move, a: F(TM[id]), b: i + 1 < A.length ? F(TM[A[i + 1][0]]) - 1 : TOTAL - 1 }));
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
  museum: { ...base, sky: '#f4f0ea', ground: '#9a9080', hemi: 1.1, sunI: 0.3, fog: '#2a2622', fogNear: 30, fogFar: 100, tint: '#fff8f0', vig: 0.34, shadowExt: 10 },
};
export const lightFor = (S, f) => {
  const L = { ...LIGHTS[S.light] };
  if (S.id === 'hook' || S.id === 'bang') { const d = f - FB_HIT(S.id); if (d >= 0 && d < 10) L.gain = lerpHex('#ffffff', '#ffd8a8', 1 - d / 10); }
  return L;
};
const lerpHex = (a, b, t) => { const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16); return '#' + [16, 8, 0].map((s) => Math.round(((A >> s) & 255) * (1 - t) + ((B >> s) & 255) * t).toString(16).padStart(2, '0')).join(''); };

// ---------- story positions ----------
const HOLE_EXT = tw(-1.4, 4.55, 1.41);                    // the hole in the front roof slope of her house
const HOLE_IN = lr(-1.15, 2.85, -1.75);                     // the hole in her living-room ceiling
const RADIO_TOP = lr(-1.42, 1.22, -1.95), HIP = lr(0.49, 0.74, -1.64), RUG = lr(-0.55, 0.09, -1.0);
const FACE_LY = lr(1.13, 0.76, -1.64);                       // her face while she lies on the couch
// fireball flights
const FB0 = tw(-70, 95, -150);                              // hook: starts far up in the sky...
const FB_HIT = (id) => id === 'hook' ? atT(2.0) : at('bang', 0.12);
const SKY0 = tw(-150, 110, -260), SKY1 = tw(30, 40, -120);   // across town: the streak over the roofs
const fbAt = (f) => { const S = shotAt(f);
  if (S.id === 'hook' || S.id === 'end') { const k = S.id === 'end' ? 0 : M.easeIn(ramp(f, 0, FB_HIT('hook'))); if (S.id === 'hook' && f > FB_HIT('hook')) return null;
    const p = lerp3(FB0, HOLE_EXT, k), v = [HOLE_EXT[0] - FB0[0], HOLE_EXT[1] - FB0[1], HOLE_EXT[2] - FB0[2]]; return { p, v, s: lerp(5, 0.6, k), len: lerp(70, 14, k) }; }
  if (['across', 'people', 'streak'].includes(S.id)) { const k = ramp(f, SA.across.a, SA.streak.b); const p = lerp3(SKY0, SKY1, k); return { p, v: [SKY1[0] - SKY0[0], SKY1[1] - SKY0[1], SKY1[2] - SKY0[2]], s: 3.5, len: 90 }; }
  if (S.id === 'bang') { const k = M.easeIn(ramp(f, S.a - 6, FB_HIT('bang'))); if (f > FB_HIT('bang')) return null; const P0 = tw(-12, 30, -40);
    return { p: lerp3(P0, HOLE_EXT, k), v: [HOLE_EXT[0] - P0[0], HOLE_EXT[1] - P0[1], HOLE_EXT[2] - P0[2]], s: 0.6, len: 12 }; }
  return null; };
// the meteorite inside: ceiling -> radio -> her hip -> the rug (slow motion across smash / radio / hip)
const arc = (A, B, h, k) => { const p = lerp3(A, B, k); p[1] += h * 4 * k * (1 - k); return p; };
const rockIn = (f) => { const S = shotAt(f), u = U(S, f);
  switch (S.id) {
    case 'hither': { const k = M.easeIn(ramp(f, S.a, at('hither', 0.35))); return f < at('hither', 0.35) ? lerp3(addv(HIP, [-0.3, 1.6, 0]), HIP, k) : arc(HIP, RUG, 0.3, ramp(f, at('hither', 0.35), S.b)); }
    case 'smash': return lerp3(addv(HOLE_IN, [0, 0.25, 0]), addv(RADIO_TOP, [0, 0.55, 0]), M.smooth(u) * 0.9 + 0.1 * u);
    case 'radio': { const k1 = ramp(f, S.a, at('radio', 0.12)); if (k1 < 1) return lerp3(addv(RADIO_TOP, [0, 0.55, 0]), RADIO_TOP, k1);
      return arc(RADIO_TOP, addv(HIP, [-0.35, 0.25, 0.05]), 0.45, M.smooth(ramp(f, at('radio', 0.12), S.b)) * 0.85); }
    case 'hip': { const k1 = ramp(f, S.a, at('hip', 0.1)); const A = arc(RADIO_TOP, addv(HIP, [-0.35, 0.25, 0.05]), 0.45, 0.85);
      if (k1 < 1) return lerp3(A, HIP, k1); return arc(HIP, RUG, 0.35, M.smooth(ramp(f, at('hip', 0.1), at('hip', 0.6)))); }
  } return RUG; };

// ---------- cameras ----------
const K = (u, pos, look, fov, extra = {}) => ({ u, pos, look, fov, ...extra });
const orbit = (C, a0, a1, r0, r1, y0, y1, u, ease = M.smooth) => { const k = ease(u), a = lerp(a0, a1, k), r = lerp(r0, r1, k); return [C[0] + r * Math.sin(a), C[1] + lerp(y0, y1, k), C[2] + r * Math.cos(a)]; };
const dz = (fov0, d0, d) => 2 * Math.atan(Math.tan(fov0 / 2 * Math.PI / 180) * d0 / d) * 180 / Math.PI;
const ANN_YARD = tw(0.6, 0, 6.0);
const CAMS = {
  hook: (f) => { const S = SA.hook, k = M.smooth(ramp(f, S.a, FB_HIT('hook') + 4)), u = U(S, f); const fb = fbAt(f);
    const pos = lerp3(tw(16, 38, 44), tw(3.6, 7.6, 13.8), k), look = fb ? fb.p : lerp3(HOLE_EXT, addv(HOLE_EXT, [0, -0.6, 0]), ramp(f, FB_HIT('hook'), S.b));
    const push = M.easeOut(ramp(f, FB_HIT('hook'), S.b)); return { pos: lerp3(pos, addv(HOLE_EXT, [3.0, 2.0, 7.0]), push * 0.45), look, fov: lerp(52, 40, k) + 4 * push, roll: lerp(-6, 2, k) }; },
  hither: [K(0, lr(0.9, 1.7, 1.9), lr(0.2, 0.8, -1.7), 50), K(0.35, lr(0.45, 1.15, -0.25), HIP, 38, { ease: 'easeIn' }), K(1, lr(0.55, 1.05, -0.4), lr(0.15, 0.75, -1.5), 40)],
  lived: [K(0, lr(0.6, 0.35, 2.4), lr(-0.55, 1.2, -1.0), 50), K(1, lr(-0.1, 0.6, 0.6), lr(-0.55, 1.3, -1.0), 38, { ease: 'easeOut' })],
  name: (f) => { const u = U(SA.name, f); return { pos: orbit(addv(ANN_YARD, [0, 0.3, -0.8]), -0.85, 0.55, 4.0, 2.7, 0.55, 0.85, u), look: addv(ANN_YARD, [0, 1.5, -0.8]), fov: lerp(46, 40, u), roll: lerp(-3, 2, u) }; },
  town: [K(0, tw(1.6, 1.6, 8.3), tw(0.6, 1.6, 5.2), 40), K(1, tw(-10, 24, 40), tw(-2, 1, 2), 50, { ease: 'smooth', path: [tw(0.5, 6, 18)] })],
  nov: [K(0, tw(-20, 1.5, 12.6), tw(-15, 1.6, 4), 42), K(1, tw(-7, 2.1, 12.2), tw(-1.0, 2.0, 3.5), 46, { ease: 'smooth' })],
  aft: [K(0, lr(2.05, 2.2, -1.85), lr(2.05, 2.25, -2.6), 36), K(1, lr(1.3, 1.6, 1.4), lr(0.6, 0.9, -1.8), 50, { ease: 'easeOut' })],
  nap: [K(0, lr(-2.5, 1.2, 0.9), lr(-1.2, 0.9, -1.8), 46), K(1, lr(1.4, 1.0, -0.55), FACE_LY, 38, { ease: 'smooth', path: [lr(-0.4, 1.6, 0.6)] })],
  blanket: (f) => { const u = M.smooth(U(SA.blanket, f)); const y = lerp(2.65, 1.6, u); const bx = lerp(0.62, 0.88, u); return { pos: [LR[0] + bx, y, LR[2] - 1.6], look: [LR[0] + bx, 0.6, LR[2] - 1.64], fov: lerp(60, 52, u), roll: lerp(-110, -88, u) }; },
  across: [K(0, tw(-31, 9, 8), tw(-35.5, 1.4, 17), 50), K(1, tw(-34.6, 1.3, 12.6), tw(-35.6, 1.6, 17), 40, { ease: 'easeOut' })],
  people: [K(0, tw(-34.2, 0.45, 13.6), tw(-35.5, 1.9, 17.2), 48), K(1, tw(-35.2, 0.75, 15.4), tw(-35.6, 1.85, 17.2), 38, { ease: 'smooth' })],
  streak: (f) => { const u = U(SA.streak, f), fb = fbAt(f); const pos = lerp3(tw(-30, 1.0, 13), tw(-21, 1.3, 12.4), M.smooth(u));
    return { pos, look: lerp3(fb.p, addv(fb.p, [0, -20, 20]), 0.15), fov: lerp(56, 48, u), roll: lerp(-4, 3, u) }; },
  then: [K(0, lr(1.5, 1.3, 0.0), FACE_LY, 44), K(1, lr(1.2, 1.05, -0.72), FACE_LY, 40, { ease: 'smooth' })],
  bang: [K(0, tw(-7, 6.8, 16), HOLE_EXT, 46), K(0.12, tw(-4.2, 6.0, 9.5), HOLE_EXT, 40, { ease: 'easeIn' }), K(1, tw(-3.0, 5.6, 6.2), addv(HOLE_EXT, [0, -0.2, 0]), 36, { ease: 'easeOut' })],
  smash: (f) => { const u = U(SA.smash, f), r = rockIn(f); const pos = lerp3(lr(0.6, 2.6, 1.2), lr(-0.7, 1.6, -0.85), M.smooth(u));
    return { pos, look: lerp3(HOLE_IN, r, M.smooth(ramp(f, SA.smash.a, at('smash', 0.3)))), fov: lerp(54, 38, u), roll: lerp(-5, 2, u) }; },
  radio: [K(0, lr(0.6, 1.55, 0.7), lr(-1.2, 1.3, -1.9), 48), K(0.14, lr(-0.75, 1.45, -1.05), RADIO_TOP, 36, { ease: 'easeIn' }), K(1, lr(0.1, 1.45, -0.2), lr(-0.55, 1.1, -1.8), 44, { ease: 'smooth' })],
  hip: [K(0, lr(1.9, 1.45, 0.7), lr(0.3, 0.9, -1.7), 48), K(0.1, lr(0.55, 1.05, -0.75), HIP, 36, { ease: 'easeIn' }), K(1, lr(0.85, 1.0, 0.3), lr(0.85, 0.78, -1.6), 46, { ease: 'easeOut' })],
  wakes: (f) => { const k = M.smooth(U(SA.wakes, f)), d0 = 1.5, d = lerp(d0, 3.4, k), tgt = lr(0.35, 1.1, -1.6);
    return { pos: [tgt[0] + 0.1 * d, tgt[1] + 0.05, tgt[2] + d], look: tgt, fov: dz(48, d0, d), roll: 2 * k }; },
  hole: (f) => { const u = U(SA.hole, f), k = M.smooth(u); const x = lerp(-1.1, -0.95, k), y = lerp(9.5, 2.5, k), z = lerp(-1.62, -1.64, k);
    return { pos: [LR[0] + x, y, LR[2] + z], look: [LR[0] + lerp(-0.6, 0.1, k), 0, LR[2] - 1.6], fov: lerp(50, 66, k), roll: lerp(80, 100, k) }; },
  floor: [K(0, lr(-1.9, 0.2, 0.7), RUG, 50), K(1, lr(-0.95, 0.16, -0.4), addv(RUG, [0, 0.06, 0]), 34, { ease: 'smooth' })],
  pounds: [K(0, lr(-0.45, 1.15, -0.2), lr(-0.55, 1.15, -1.0), 36), K(1, lr(0.3, 1.25, 2.1), lr(-0.55, 1.0, -1.0), 46, { ease: 'easeOut' })],
  side: [K(0, dr(0.9, 1.55, 3.6), dr(-0.35, 1.15, -0.5), 48), K(1, dr(-0.1, 1.3, 1.4), dr(-0.45, 1.1, -0.5), 40, { ease: 'smooth' })],
  bruise: [K(0, dr(0.4, 1.35, 2.6), dr(-0.6, 1.05, -0.5), 46), K(1, dr(-0.45, 1.05, 0.95), dr(-0.75, 1.1, -0.5), 46, { ease: 'easeIn' })],
  broken: [K(0, dr(0.6, 1.55, 0.6), dr(0.6, 1.5, -0.5), 34), K(1, dr(0.9, 1.6, 3.9), dr(-0.15, 1.2, -0.5), 48, { ease: 'easeOut' })],
  crowd: [K(0, tw(0.9, 1.5, 7.4), tw(0.6, 1.6, 4.6), 42), K(1, tw(-5, 13, 27), tw(0, 0.6, 7.5), 50, { ease: 'smooth', path: [tw(0.4, 4, 15)] })],
  police: [K(0, tw(-1.6, 0.4, 11.2), tw(-3.0, 1.7, 8.0), 48), K(1, tw(-2.65, 0.7, 9.5), tw(-3.0, 1.75, 8.0), 36, { ease: 'smooth' })],
  reporters: [K(0, tw(-3.4, 1.6, 4.7), tw(-1.6, 1.5, 7.3), 44), K(1, tw(3.2, 1.5, 5.3), tw(1.9, 1.5, 7.3), 40, { ease: 'smooth' })],
  airforce: [K(0, tw(1.0, 0.35, 8.4), tw(6.4, 1.8, 7.3), 50), K(1, tw(4.0, 0.6, 8.3), tw(6.4, 1.6, 7.3), 40, { ease: 'easeOut' })],
  take: (f) => { const u = U(SA.take, f), x = lerp(2.4, 6.4, u); return { pos: [x + lerp(-2.6, 1.2, u), 1.3, 11.6], look: [x, 1.35, 7.9], fov: 40 }; },
  real: (f) => { const S = SA.real, u = U(S, f), R = addv(DR_TRAY(), [0, 0.06, 0]);
    if (f < at('real', 0.17)) { const k = M.easeIn(ramp(f, S.a, at('real', 0.17))); return { pos: lerp3(dr(-0.6, 1.7, 2.2), addv(R, [-0.35, 0.3, 0.85]), k), look: lerp3(dr(0.8, 1.2, -1.2), addv(R, [0.15, 0.2, -0.2]), k), fov: lerp(48, 40, k) }; }
    const k = M.smooth(ramp(f, at('real', 0.17), S.b)); return { pos: orbit(R, -0.38, 0.6, 0.92, 1.7, 0.3, 0.55, k), look: lerp3(addv(R, [0.15, 0.2, -0.2]), addv(R, [0.35, 0.4, -0.45]), k), fov: lerp(40, 44, k) }; },
  first: (f) => { const u = U(SA.first, f); return { pos: orbit(addv(ANN_YARD, [0, 0, 0]), -1.0, 0.55, 3.4, 2.6, 1.2, 1.0, u), look: addv(ANN_YARD, [0, 1.35, 0]), fov: 44, roll: lerp(-2, 2, u) }; },
  butthen: [K(0, tw(0.0, 1.55, 8.2), tw(-0.4, 1.55, 6.0), 40), K(1, tw(-0.3, 1.55, 6.95), tw(-0.4, 1.55, 6.0), 32, { ease: 'easeIn' })],
  landlady: [K(0, tw(-2.4, 1.5, 9.6), tw(0.25, 1.4, 6.1), 46), K(1, tw(1.6, 1.45, 7.7), tw(0.85, 1.35, 6.2), 40, { ease: 'smooth' })],
  fell: [K(0, tw(-1.1, 1.1, 8.4), tw(-0.4, 1.8, 6.0), 46), K(1, tw(-2.6, 7.2, 10.0), HOLE_EXT, 44, { ease: 'smooth', path: [tw(-1.8, 3.4, 9.6)] })],
  sues: [K(0, ct(0.2, 1.7, 3.6), ct(0.2, 1.9, -2.8), 46), K(0.3, ct(0.55, 2.0, -1.1), ct(0.45, 2.0, -2.8), 36, { ease: 'easeIn' }), K(1, ct(0.55, 2.0, -0.8), ct(0.4, 2.1, -2.8), 40)],
  pays: (f) => { const S = SA.pays, u = U(S, f), T0 = ct(-1.9, 0.8, -0.05);
    if (u < 0.45) { const k = M.smooth(u / 0.45); return { pos: [T0[0], lerp(3.6, 1.95, k), T0[2] + 0.3], look: T0, fov: 48, roll: lerp(-10, 10, k) }; }
    const k = M.smooth((u - 0.45) / 0.55); return { pos: lerp3([T0[0], 1.95, T0[2] + 0.3], ct(-1.75, 1.35, 1.5), k), look: lerp3(T0, ct(-1.9, 1.35, -0.95), k), fov: lerp(48, 42, k), roll: lerp(10, 0, k) }; },
  keep: [K(0, tw(1.5, 0.3, 9.4), tw(0.6, 1.4, 6.0), 48), K(1, tw(0.9, 0.7, 7.55), tw(0.6, 1.45, 6.0), 36, { ease: 'smooth' })],
  twist: [K(0, tw(-1.2, 1.5, 8.6), tw(0.6, 1.45, 6.0), 46), K(1, tw(0.3, 1.5, 7.0), tw(0.6, 1.48, 6.0), 34, { ease: 'easeIn' })],
  nobody: [K(0, tw(3.1, 1.45, 9.5), tw(2.4, 1.35, 7.9), 40), K(1, tw(13, 7.5, 23), tw(1.5, 0.8, 8.5), 48, { ease: 'easeOut' })],
  museum: [K(0, mu(0.4, 5.0, 3.6), mu(0, 1.2, -0.5), 46), K(1, mu(0.5, 1.55, 2.6), mu(0.35, 1.25, -0.2), 44, { ease: 'smooth', path: [mu(0.6, 3.0, 3.0)] })],
  farmer: (f) => { const u = U(SA.farmer, f), H = cr(0.75, 1.1, -1.75);
    if (u < 0.55) { const k = M.smooth(u / 0.55); return { pos: lerp3(cr(5, 9, 10), cr(2.6, 1.6, 2.6), k), look: lerp3(cr(-0.5, 0.6, -2.2), cr(0.2, 1.1, -1.9), k), fov: lerp(48, 44, k) }; }
    const k = M.easeOut((u - 0.55) / 0.45); return { pos: lerp3(cr(2.6, 1.6, 2.6), cr(1.25, 1.3, -0.35), k), look: lerp3(cr(0.2, 1.1, -1.9), H, k), fov: lerp(44, 38, k) }; },
  sold: [K(0, cr(-1.6, 1.45, 2.2), cr(0.3, 1.3, -1.2), 40), K(1, cr(1.8, 1.45, 2.0), cr(-0.3, 1.3, -1.2), 42, { ease: 'smooth' })],
  car: (f) => { const u = U(SA.car, f), C = CARP(f); return { pos: addv(C, [lerp(-2.0, 4.2, M.smooth(u)), lerp(1.55, 1.35, u), lerp(5.2, 4.4, M.smooth(u))]), look: addv(C, [lerp(-0.4, 0.4, u), 1.05, 0.3]), fov: lerp(42, 46, u) }; },
  ask: [K(0, tw(-1.3, 1.45, 13.2), tw(-2.05, 1.4, 5.7), 46), K(1, tw(-1.9, 1.5, 10.6), tw(-2.1, 1.45, 5.7), 40, { ease: 'smooth' })],
  end: (f) => { const u = M.smooth(U(SA.end, f)), a = camRaw(SA.ask.b), h = CAMS.hook(0);
    return { pos: lerp3(a.pos, h.pos, u), look: lerp3(a.look, h.look, u), fov: lerp(a.fov, h.fov, u), roll: lerp(a.roll || 0, h.roll, u), raw: true }; },
};
const DR_TRAY = () => dr(1.75, 0.84, -1.55);
const CARP = (f) => { const S = SA.car, u = U(S, f); return cr(lerp(-7, 5, u), 0, -0.8); };
export const MOVE_OF = Object.fromEntries(PLAN.map(([id, , mv]) => [id, mv]));
// impact shakes (frames)
const KICKS = () => [
  { f: FB_HIT('hook'), a: 0.07 }, { f: FB_HIT('hook') + 6, a: 0.03 }, { f: at('hither', 0.35), a: 0.07 }, { f: FB_HIT('bang'), a: 0.08 },
  { f: at('smash', 0.02), a: 0.05 }, { f: at('radio', 0.12), a: 0.05 }, { f: at('hip', 0.1), a: 0.07 }, { f: at('hip', 0.58), a: 0.03 },
  { f: at('sues', 0.28), a: 0.05 }, { f: at('car', 0.5), a: 0.015 },
];
// whip transitions (3 frames whip-in at these shots, 2 frames whip-out at the end of the shot before); blurred in post (whipblur.py)
export const WHIP_IN = ['across', 'hip', 'airforce', 'sues'];
export const whipFrames = () => { const out = []; for (const id of WHIP_IN) { const S = SA[id]; for (let d = -2; d < 3; d++) out.push({ f: S.a + d, k: d < 0 ? (3 + d) / 3 : (3 - d) / 3 }); } return out; };
let KK = null;
const camRaw = (f) => {
  const S = shotAt(f), Kk = CAMS[S.id];
  if (typeof Kk === 'function') { const c = { ...Kk(f) }; for (const k of (KK || (KK = KICKS()))) { const d = f - k.f; if (d >= 0 && d < 7) { const s = (d % 2 ? -1 : 1) * k.a * (1 - d / 7); c.look = [c.look[0], c.look[1] + s * 3, c.look[2] + s * 2]; c.roll = (c.roll || 0) + s * 20; } } return c; }
  return camFromKeys(Kk.map((k) => ({ ...k, f: Math.round(S.a + k.u * (S.b - S.a)) })), f, { kicks: KK || (KK = KICKS()) });
};
export const camAt = (f) => {
  const S = shotAt(f), c = camRaw(f);
  // light handheld jitter everywhere (~5 Hz), more in the crash
  const jit = ['hither', 'smash', 'radio', 'hip', 'wakes', 'bang', 'hook'].includes(S.id) ? 0.01 : 0.004;
  const sc = S.light.startsWith('room') || ['office', 'court', 'museum'].includes(S.light) ? 0.5 : 1;
  c.pos = [c.pos[0] + sc * jit * Math.sin(f * 1.05) * Math.sin(f * 0.31), c.pos[1] + sc * jit * Math.sin(f * 0.93 + 1), c.pos[2] + sc * jit * 0.6 * Math.sin(f * 1.21 + 2)];
  c.roll = (c.roll || 0) + 0.8 * Math.sin(f * 0.045);   // ~1 degree of slow roll
  for (const id of WHIP_IN) { const W0 = SA[id].a, d = f - W0;
    if (d >= 0 && d < 3 && S.id === id) { c.look = swing(c.pos, c.look, (3 - d) / 3 * -0.5); c.roll += (3 - d) * 2; }
    if (d >= -2 && d < 0) { c.look = swing(c.pos, c.look, (3 + d) / 3 * 0.5); c.roll -= (3 + d) * 2; } }
  c.flash = 0;
  for (const [id, F0, a] of [['hook', FB_HIT('hook'), 0.55], ['bang', FB_HIT('bang'), 0.6], ['hither', at('hither', 0.35), 0.25], ['sues', at('sues', 0.28), 0.12]]) { if (S.id !== id) continue; const d = f - F0; if (d >= 0 && d < 6) c.flash = a * (1 - d / 6); }
  const fl = flashesAt(f); if (fl.length) c.flash = Math.max(c.flash, 0.12 * Math.max(...fl.map((x) => x[3])));
  return c;
};
const swing = (p, l, a) => { const dx = l[0] - p[0], dz = l[2] - p[2], c = Math.cos(a), s = Math.sin(a); return [p[0] + dx * c - dz * s, l[1], p[2] + dx * s + dz * c]; };

// ---------- lens ----------
const dist = (a, b2) => Math.hypot(a[0] - b2[0], a[1] - b2[1], a[2] - b2[2]);
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f), d = dist(C.pos, C.look);
  const strong = { then: 10, butthen: 10, twist: 10, pounds: 8, floor: 9, real: 8, bruise: 6, keep: 6, lived: 6, police: 6, airforce: 6, aft: 8, wakes: 6, name: 5, side: 5, broken: 6, ask: 5, people: 5, sold: 6, farmer: 5, hither: 4 };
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
const IN_ROOM = (id) => ['hither', 'lived', 'aft', 'nap', 'blanket', 'then', 'smash', 'radio', 'hip', 'wakes', 'hole', 'floor', 'pounds'].includes(id);
export const worldAt = (f) => {
  const S = shotAt(f), t = f / 30, u = U(S, f), i = IDX[S.id], W = { dust: [], chips: [], smoke: [] };
  const fb = fbAt(f); if (fb) { W.fb = fb; W.fire = { pos: fb.p, i: S.id === 'hook' || S.id === 'bang' ? 1.0 : 0, d: 60 }; }
  // the house has a hole in its roof from the hit on (and in the flash-forward at the start)
  const hookHit = S.id === 'hook' && f >= FB_HIT('hook'), bangHit = S.id === 'bang' ? f >= FB_HIT('bang') : i > IDX.bang && i < IDX.end;
  W.roofHole = hookHit || bangHit;
  if (S.id === 'hook' && hookHit) { const k = clamp((f - FB_HIT('hook')) / 30); W.dust.push({ p: HOLE_EXT, k, n: 45, r: 2.2, up: 2.5, s: 0.28 }); W.chips.push({ p: addv(HOLE_EXT, [0, 0.2, 0]), k: Math.min(1, k * 1.4), n: 40, spread: 2.2, fall: 3.5 }); W.dustO = 0.55 * (1 - 0.6 * k); W.fire = { pos: addv(HOLE_EXT, [0, 1, 1]), i: 1.5 * (1 - k), d: 30 }; }
  if (S.id === 'bang' && bangHit) { const k = clamp((f - FB_HIT('bang')) / 24); W.dust.push({ p: HOLE_EXT, k, n: 45, r: 2.0, up: 2.6, s: 0.22 }); W.chips.push({ p: addv(HOLE_EXT, [0, 0.2, 0]), k: Math.min(1, k * 1.3), n: 50, spread: 2.0, fall: 3.5 }); W.dustO = 0.55 * (1 - 0.5 * k); W.fire = { pos: addv(HOLE_EXT, [0, 1, 1]), i: 1.5 * (1 - k), d: 30 }; }
  // living room: crash state from the hit on, and in the flash-forward
  const crashed = ['hither', 'lived'].includes(S.id) || (i >= IDX.smash && i <= IDX.pounds);
  W.crashLR = crashed; W.debris = crashed && S.id !== 'smash' || (S.id === 'smash' && u > 0.4); W.dent = ['hither', 'lived'].includes(S.id) || (i > IDX.radio && i <= IDX.pounds) || (S.id === 'radio' && f >= at('radio', 0.12));
  if (IN_ROOM(S.id)) { W.lamp = { pos: lr(1.95, 1.08, -1.9), i: 1.6 }; W.win = { pos: lr(-2.9, 2.2, 0.3), look: lr(0.4, 0.4, -1.6), i: crashed ? 1.2 : 2.2 };
    W.motes = crashed ? 140 : 40; W.moteC = crashed ? lr(-0.4, 1.4, -1.2) : lr(-1.6, 1.4, -0.4); W.moteCol = crashed ? '#e8dcc4' : '#fff0c8'; }
  if (crashed && IN_ROOM(S.id)) { W.shaft = { p: addv(HOLE_IN, [0, 0.75, 0]), h: 3.6, o: 0.4 * (S.id === 'smash' ? clamp(u * 3) : 1) }; W.dustO = 0.25; }
  // the meteorite
  if (['hither', 'smash', 'radio', 'hip'].includes(S.id)) { W.rock = { p: rockIn(f), s: 0.075, r: t * 3 }; }
  if (['wakes', 'hole', 'floor'].includes(S.id)) W.rock = { p: addv(RUG, [0, -0.015, 0]), s: 0.075, r: 0.6 };
  // dust + plaster in the room
  if (S.id === 'smash') { const k = clamp(u * 1.2); W.dust.push({ p: HOLE_IN, k, n: 45, r: 1.2, up: -1.6, s: 0.08 }); W.chips.push({ p: HOLE_IN, k: clamp(u * 1.1), n: 60, spread: 0.9, fall: 2.6 }); W.dustO = 0.25; }
  if (S.id === 'radio' && f >= at('radio', 0.12)) { const k = clamp((f - at('radio', 0.12)) / 30); W.dust.push({ p: addv(RADIO_TOP, [0, 0.05, 0]), k, n: 30, r: 0.6, up: 0.6, s: 0.05 }); }
  if (S.id === 'hip' && f >= at('hip', 0.1)) { const k = clamp((f - at('hip', 0.1)) / 36); W.dust.push({ p: HIP, k, n: 30, r: 0.7, up: 0.8, s: 0.05 }); }
  if (S.id === 'hither') { const k = clamp(u * 1.3); W.dust.push({ p: lr(-0.6, 2.0, -1.6), k, n: 50, r: 1.4, up: -0.8, s: 0.08 }); W.chips.push({ p: HOLE_IN, k, n: 40, spread: 1.0, fall: 2.6 }); }
  if (S.id === 'wakes') W.dust.push({ p: lr(-0.4, 1.1, -1.9), k: 0.5 + 0.5 * u, n: 60, r: 1.8, up: 0.4, s: 0.08, seed: 3 });
  if (S.id === 'lived') W.dust.push({ p: lr(-1.0, 1.4, -1.9), k: 0.8 + 0.2 * u, n: 40, r: 1.6, up: 0.3, s: 0.07, seed: 5 });
  if (S.id === 'hole' || S.id === 'floor' || S.id === 'pounds') W.dust.push({ p: lr(-0.9, 0.9, -1.9), k: 1, n: 25, r: 1.4, up: 0.3, s: 0.06, seed: 7 });
  if (IN_ROOM(S.id) && !W.dustO) W.dustO = 0.22;
  W.dialOff = crashed && i >= IDX.radio && f >= at('radio', 0.12);
  // quilt over her legs (lying on the couch, before she gets up)
  if (['nap', 'then', 'smash', 'radio', 'hip', 'hither'].includes(S.id)) W.quilt = { p: lr(0.1, 0.52, -1.64), len: 0.6, h: 0.22, w: 0.34 };
  if (S.id === 'blanket') W.quilt = { p: lr(0.1, 0.52, -1.7), len: 0.6, h: 0.22, w: 0.34 };
  if (S.id === 'hole') W.quilt = { p: lr(0.1, 0.5, -1.7), len: 0.6, h: 0.22, w: 0.34 };
  // town life
  const outdoor = ['day', 'gold'].includes(S.light) && !IN_ROOM(S.id);
  if (outdoor) { W.leaves = ['nov', 'nobody', 'name', 'town', 'keep'].includes(S.id) ? 40 : 18; W.birds = ['town', 'nov', 'nobody', 'end', 'hook'].includes(S.id) ? { p: tw(-20 + 40 * Math.sin(t * 0.03), 26, -30) } : null; }
  W.passCar = S.id === 'nobody' ? [lerp(-30, -55, u), 0, 13.6, Math.PI, 0] : [-40, 0, 13.8, Math.PI, 0];
  const crowdTime = i >= IDX.crowd && i <= IDX.take || S.id === 'first';
  W.police = crowdTime ? [-6, 0, 9.6, 0.05, 0] : null; W.offCar = crowdTime ? [10.5, 0, 9.8, -0.04, 0] : null;
  if (S.id === 'crowd') W.offCar = [lerp(22, 10.5, M.easeOut(ramp(f, SA.crowd.a, at('crowd', 0.6)))), 0, 9.8, -0.04, lerp(22, 10.5, M.easeOut(ramp(f, SA.crowd.a, at('crowd', 0.6))))];
  W.flashes = flashesAt(f);
  if (S.id === 'nobody') W.saleT = tw(3.3, 0, 7.75);
  if (S.id === 'nobody') W.rock = { p: tw(3.3, 0.83, 7.75), s: 0.075, r: 0.6 };
  // lab: rock on the tray
  if (S.id === 'real') { W.rock = { p: DR_TRAY(), s: 0.075, r: 0.5 }; W.lamp = { pos: dr(1.95, 1.4, -1.4), i: 1.5 }; }
  if (['side', 'bruise', 'broken'].includes(S.id)) W.lamp = { pos: dr(1.0, 2.4, 0.5), i: 0.8 };
  // courtroom: the bills counted onto the table
  if (S.id === 'pays') W.bills = { p: ct(-1.9, 0.805, -0.05), n: Math.min(5, 1 + Math.floor(ramp(f, at('pays', 0.12), at('pays', 0.5)) * 4.99)) };
  if (S.id === 'sues' || S.id === 'pays') W.lamp = { pos: ct(0, 3.2, -1), i: 1.0 };
  // museum: the rock on its velvet pad, a spotlight
  if (S.id === 'museum') { W.rock = { p: mu(0, 1.18, -0.5), s: 0.075, r: 0.6 }; W.lamp = { pos: mu(0, 2.6, -0.2), i: 2.2 }; }
  // country road: crater, the small piece, the new car
  if (S.id === 'farmer' && u < 0.5) W.rocklet = { p: cr(1.2, 0.05, -2.2), s: 0.035 };
  W.farmCar = S.id === 'car' ? [...CARP(f), 0, CARP(f)[0] * 1.2] : null;
  if (S.id === 'car') W.dust.push({ p: addv(CARP(f), [-2.8, 0.15, 0]), k: 0.6, n: 30, r: 0.9, up: 0.5, s: 0.16, seed: Math.floor(f / 3) });
  if (S.id === 'car') W.dustO = 0.35;
  // question board
  if (S.id === 'ask' || S.id === 'end') W.qcard = { p: tw(-2.8, 1.28, 5.6), s: 0.72 };
  return W;
};

// ---------- actors (Zelva caricature cards) ----------
const SC = 1.15;
const card = (T, who, opts, pos, extra = {}) => ({ key: who + JSON.stringify(opts), draw: (p) => { const gg = p.g; gg.save(); gg.translate(300, 975); gg.scale(SC, SC); T.zrick(gg, CHX[who], opts); gg.restore(); }, x: pos[0], y: pos[1], z: pos[2], ...extra });
const mule = (T, opts, pos, extra = {}) => ({ key: 'mule' + JSON.stringify(opts), draw: (p) => { const gg = p.g; gg.save(); gg.translate(300, 975); gg.scale(SC * 0.95, SC * 0.95); T.zmule(gg, opts); gg.restore(); }, x: pos[0], y: pos[1], z: pos[2], ...extra });
const opt = (f, seed, o = {}) => { const I = idle(f, seed); return { blink: blinkAt(f, seed), headTilt: q(I.headTilt + (o.headTilt || 0), 1), ...o }; };
const bob = (f, seed, k = 1) => idle(f, seed).bob * k * 6;
// feet position for a card whose body centre is c, rotated by roll, seen from the camera
const spun = (f, c, roll, s = 1, h = 1.0) => { const C = camAt(f).pos, yaw = Math.atan2(C[0] - c[0], C[2] - c[2]); const up = [-Math.sin(roll) * Math.cos(yaw), Math.cos(roll), Math.sin(roll) * Math.sin(yaw)]; return [c[0] - up[0] * h * s, c[1] - up[1] * h * s, c[2] - up[2] * h * s]; };
const sway = (f, seed, a = 1) => q(a * Math.sin(f * 0.09 + seed), 2);

export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [], L = lightFor(S, f), tint = L.tint, t = f / 30, u = U(S, f);
  const add = (who, o, pos, extra = {}) => out.push(card(T, who, o, pos, { tint, ...extra }));
  const stand = (who, seed, o, pos, extra = {}) => add(who, opt(f, seed, o), [pos[0], pos[1] + bob(f, seed), pos[2]], { ground: pos[1], ...extra });
  // Ann lying on the couch, head to the right (on the pillow), quilt over her legs
  const lying = (o, s = 0.85) => { const c = lr(0.75, 0.74, -1.64), r = -Math.PI / 2 + 0.03 * Math.sin(t * 0.6); add('ann', opt(f, 1, o), [c[0] - 0.95 * s * Math.cos(r + Math.PI / 2), c[1] - 0.95 * s * Math.sin(r + Math.PI / 2), c[2]], { roll: r, s, yawAbs: 0, shadow: false }); };
  // ...and seen from straight above (flat card, face up)
  const lyingTop = (o, s = 0.85) => { const C = lr(0.75, 0.68, -1.72); add('ann', opt(f, 1, o), [C[0] - 0.95 * s, C[1], C[2]], { s, yawAbs: 0, pitch: -Math.PI / 2, roll: -Math.PI / 2, shadow: false }); };
  const sitting = (o, x = 0.35, s = 0.92) => add('ann', opt(f, 1, { pose: 'sit', ...o }), lr(x, 0.52 + bob(f, 1), -1.55), { s });
  const breath = q(0.012 * Math.sin(t * 1.6), 3);
  switch (S.id) {
    // ---- flash-forward + living room ----
    case 'hook': break;
    case 'hither': { const k = f >= at('hither', 0.35); lying({ expr: k ? 'shock' : 'sleepy', blink: k ? 0 : 1, L: k ? 'up' : 'hang', R: k ? 'up' : 'hang', squash: k && f - at('hither', 0.35) < 5 ? 0.07 : breath }); break; }
    case 'lived': stand('ann', 1, { expr: 'beam', L: 'holdUp', R: 'holdUp', propR: 'rock', headTilt: 5, squash: q(0.015 * Math.sin(f * 0.35), 3) }, lr(-0.55, 0, -1.0), { s: 0.95 }); break;
    case 'aft': case 'nap': case 'then': lying({ expr: 'sleepy', blink: 1, L: 'hang', R: 'hang', squash: breath, headTilt: S.id === 'then' ? 4 : 0 }); break;
    case 'blanket': lyingTop({ expr: 'sleepy', blink: 1, L: 'hang', R: 'hang', squash: breath }); break;
    case 'smash': lying({ expr: 'sleepy', blink: 1, L: 'hang', R: 'hang', squash: breath, look: q(0.2 * Math.sin(f * 0.1), 1) }); break;
    case 'radio': lying({ expr: f > at('radio', 0.5) ? 'nervous' : 'sleepy', blink: f > at('radio', 0.5) ? 0 : 1, L: 'hang', R: 'hang', squash: breath }); break;
    case 'hip': { const k = f >= at('hip', 0.1); lying({ expr: k ? 'shock' : 'sleepy', blink: k ? 0 : 1, L: k ? 'up' : 'hang', R: k ? 'up' : 'hang', squash: k && f - at('hip', 0.1) < 6 ? 0.08 : breath }); break; }
    case 'wakes': { const k = ramp(f, S.a, at('wakes', 0.35)); sitting({ expr: k < 1 ? 'sleepy' : 'shock', blink: k < 0.5 ? 1 : blinkAt(f, 1), L: k < 1 ? 'hang' : 'hip', R: k < 1 ? 'chin' : 'up', look: q(-0.5 + 0.5 * Math.sin(f * 0.12), 1), squash: q(0.03 * (1 - k), 2) }); break; }
    case 'hole': lyingTop({ expr: 'shock', L: 'up', R: 'point', look: 0 }); break;
    case 'floor': { const w = walk(f, S.a, 0.5, 0.4); stand('ann', 1, { expr: 'shock', L: 'hip', R: 'point', walk: u < 0.6 ? q(w.phase, 2) : null, look: -0.4 }, lr(lerp(0.9, 0.3, M.smooth(Math.min(1, u / 0.6))), 0, -1.25), { s: 0.95, flip: true }); break; }
    case 'pounds': { const strain = q(0.02 * Math.sin(f * 0.5), 3); stand('ann', 1, { expr: u < 0.4 ? 'nervous' : 'grin', L: 'holdUp', R: 'holdUp', propR: 'rock', squash: strain + (u < 0.25 ? 0.03 : 0) }, lr(-0.55, 0, -1.0), { s: 0.95 }); break; }
    // ---- doctor ----
    case 'side': stand('ann', 1, { expr: 'nervous', L: 'hip', R: 'hang', look: 0.5 }, dr(-0.75, 0, -0.5), { s: 0.95 });
      stand('doc', 2, { expr: 'think', L: 'chin', R: { a: 'hang', b: 'point', t: q(ramp(f, S.a, at('side', 0.4)), 2) }, propL: null, look: -0.6 }, dr(0.25, 0, -0.35), { flip: true }); break;
    case 'bruise': { const k = M.easeOut(ramp(f, S.a, at('bruise', 0.45))); stand('ann', 1, { expr: k > 0.6 ? 'shock' : 'nervous', L: 'hip', R: 'hang', bruise: q(k, 2), look: 0.5 }, dr(-0.75, 0, -0.5), { s: 0.95 });
      stand('doc', 2, { expr: 'shock', L: 'hang', R: 'point', look: -0.6 }, dr(0.25, 0, -0.35), { flip: true }); break; }
    case 'broken': stand('doc', 2, { expr: u < 0.35 ? 'think' : 'beam', L: 'holdUp', propL: 'xray', R: u > 0.35 ? 'wave' : 'hang' }, dr(0.55, 0, -0.45));
      stand('ann', 1, { expr: u < 0.4 ? 'nervous' : 'beam', L: 'hip', R: u > 0.45 ? 'wave' : 'hang', bruise: 1 }, dr(-0.75, 0, -0.5), { s: 0.95 }); break;
    case 'real': { const k = f >= at('real', 0.25); stand('sci', 3, { expr: k ? 'shock' : 'think', L: 'holdUp', propL: 'magnifier', R: k ? 'up' : 'hang', look: -0.5, squash: k && f - at('real', 0.25) < 5 ? 0.05 : 0 }, dr(2.45, 0, -2.35), { s: 0.95 }); break; }
    // ---- town ----
    case 'name': stand('ann', 1, { expr: u < 0.4 ? 'smile' : 'beam', L: 'hip', R: u > 0.3 ? 'wave' : 'hang', headTilt: 4 }, addv(ANN_YARD, [0, 0.3, -0.8]), { s: 0.95 }); break;
    case 'town': stand('ann', 1, { expr: 'beam', L: 'hip', R: 'wave' }, addv(ANN_YARD, [0, 0.3, -0.8]), { s: 0.95 });
      { const w = walk(f, S.a, 1.0, 0.5); stand('town4', 7, { expr: 'smile', L: 'wave', R: 'hang', walk: q(w.phase, 2) }, tw(lerp(-6, -3, u), 0, 7.6), { flip: false }); } break;
    case 'nov': { const w = walk(f, S.a, 1.0, 0.5), w2 = walk(f, S.a + 9, 0.9, 0.5);
      stand('town1', 5, { expr: 'smile', L: 'hang', R: 'hold', walk: q(w.phase, 2), look: 0.6 }, tw(lerp(-17, -13.5, u), 0, 7.4));
      stand('town2', 6, { expr: 'smile', L: 'wave', R: 'hang', walk: q(w2.phase, 2), look: -0.6 }, tw(lerp(-6, -9, u), 0, 16.5), { flip: true });
      stand('ann', 1, { expr: 'smile', L: 'hip', R: 'wave', look: 0.3 }, tw(0.6, 0.3, 5.0), { s: 0.95 }); break; }
    case 'across': case 'people': { const up = S.id === 'people';
      stand('town1', 5, { expr: up ? 'shock' : 'neutral', L: 'hang', R: up ? 'point' : 'hold', headTilt: up ? -8 : 0, look: up ? 0.4 : 0.6 }, tw(-37.0, 0, 17.3));
      stand('town2', 6, { expr: 'shock', L: up ? 'mouth' : 'hang', R: up ? 'up' : 'point', headTilt: up ? -6 : 0 }, tw(-35.6, 0, 17.0));
      stand('town3', 8, { expr: up ? 'beam' : 'shock', L: 'up', R: up ? 'point' : 'hang', headTilt: -5 }, tw(-34.1, 0, 17.5));
      if (!up) stand('town5', 9, { expr: 'think', L: 'chin', R: 'hang' }, tw(-32.6, 0, 17.2)); break; }
    case 'streak': stand('town3', 8, { expr: 'shock', L: 'up', R: 'point' }, tw(-26, 0, 16.9), { s: 1 }); stand('town2', 6, { expr: 'shock', L: 'mouth', R: 'point' }, tw(-24.6, 0, 17.1)); break;
    case 'crowd': {
      const k = M.easeOut(ramp(f, S.a, at('crowd', 0.7)));
      stand('ann', 1, { expr: u < 0.3 ? 'shock' : 'nervous', L: 'hip', R: 'wave', look: 0.2 }, addv(ANN_YARD, [0, 0.3, -0.9]), { s: 0.95 });
      const P_ = [['town1', 5, -3.4, 8.0], ['town2', 6, -2.2, 8.6], ['town3', 8, 2.6, 8.3], ['town4', 7, 3.8, 7.8], ['town5', 9, -4.6, 8.9], ['rep1', 10, -1.3, 7.8], ['rep2', 11, 2.2, 8.0], ['cop1', 12, -0.4, 7.5], ['cop2', 13, 1.4, 7.4]];
      for (const [who, seed, x, z] of P_) { const zz = lerp(z + 4, z, k); const w = walk(f, S.a + seed, 0.9, 0.5);
        stand(who, seed, { expr: who.startsWith('rep') ? 'beam' : who.startsWith('cop') ? 'stern' : 'shock', L: who.startsWith('rep') ? 'holdUp' : 'hang', propL: who.startsWith('rep') ? 'presscam' : null, R: who.startsWith('town') ? 'point' : 'hang', walk: k < 0.98 ? q(w.phase, 2) : null }, tw(x, 0, zz), { flip: x > 0 }); }
      break; }
    case 'police': stand('cop1', 12, { expr: 'stern', L: 'hip', R: { a: 'hang', b: 'wave', t: q(ramp(f, S.a, at('police', 0.4)), 2) }, look: 0.3 }, tw(-3.0, 0, 8.0));
      stand('town5', 9, { expr: 'shock', L: 'hang', R: 'point' }, tw(-5.2, 0, 7.2), { flip: true }); break;
    case 'reporters': {
      const R_ = [['rep1', 10, -1.6, 7.3], ['rep2', 11, 0.2, 7.45], ['rep3', 14, 1.95, 7.25]];
      for (const [who, seed, x, z] of R_) stand(who, seed, { expr: 'beam', L: who === 'rep2' ? 'holdUp' : 'hold', propL: 'presscam', R: who === 'rep2' ? 'holdUp' : 'hang', propR: who === 'rep2' ? 'notepad' : null, squash: (f + seed * 7) % 19 < 3 ? 0.03 : 0 }, tw(x, 0, z));
      stand('town2', 6, { expr: 'shock', L: 'mouth', R: 'hang' }, tw(4.2, 0, 9.5)); break; }
    case 'airforce': { const w = walk(f, S.a, 0.8, 0.45); stand('off', 15, { expr: 'stern', L: 'hang', R: 'hang', walk: u < 0.5 ? q(w.phase, 2) : null, look: -0.3 }, tw(lerp(7.4, 6.4, M.smooth(Math.min(1, u * 2))), 0, 7.3), { flip: true }); break; }
    case 'take': { const w = walk(f, S.a, 0.9, 0.45), x = lerp(2.4, 6.4, u);
      stand('off', 15, { expr: 'stern', L: 'holdUp', R: 'holdUp', propR: 'rock', walk: q(w.phase, 2), look: 0.6 }, tw(x, 0, 7.9));
      stand('ann', 1, { expr: 'nervous', L: 'hip', R: 'point', look: 0.7 }, tw(lerp(-0.2, 1.6, u), 0, 7.2), { s: 0.95 });
      stand('cop2', 13, { expr: 'stern', L: 'cross', R: 'cross' }, tw(x + 2.2, 0, 8.4)); break; }
    case 'first': { stand('annCoat', 1, { expr: 'beam', L: 'hip', R: u > 0.5 ? 'wave' : 'hip', headTilt: 5 }, ANN_YARD, { s: 0.95 });
      stand('rep1', 10, { expr: 'beam', L: 'holdUp', propL: 'presscam', R: 'hang' }, tw(-1.8, 0, 8.3)); stand('rep3', 14, { expr: 'smile', L: 'holdUp', propL: 'presscam', R: 'holdUp', propR: 'notepad' }, tw(2.9, 0, 8.1)); stand('rep2', 11, { expr: 'beam', L: 'holdUp', propL: 'presscam', R: 'hang' }, tw(3.3, 0, 4.4)); break; }
    case 'butthen': stand('land', 4, { expr: 'stern', L: 'cross', R: 'cross', headTilt: -4, look: 0.4 }, tw(-0.4, 0, 6.0)); break;
    case 'landlady': stand('land', 4, { expr: 'smirk', L: 'hip', R: 'point', look: 0.6 }, tw(-0.4, 0, 6.0));
      stand('annCoat', 1, { expr: u < 0.5 ? 'shock' : 'angry', L: 'hold', R: 'holdUp', propR: 'rock', look: -0.6 }, tw(0.9, 0, 6.2), { s: 0.95, flip: true }); break;
    case 'fell': stand('land', 4, { expr: 'smugsmile', L: 'hip', R: 'up', look: -0.3, headTilt: -6 }, tw(-0.4, 0, 6.0)); break;
    case 'keep': stand('annCoat', 1, { expr: 'beam', L: 'hold', R: 'holdUp', propR: 'rock', headTilt: q(6 * Math.sin(t * 2), 1), squash: q(0.015 * Math.sin(f * 0.3), 3) }, ANN_YARD, { s: 0.95 }); break;
    case 'twist': stand('annCoat', 1, { expr: u < 0.5 ? 'think' : 'sly', L: 'chin', R: 'holdUp', propR: 'rock', look: 0.4 }, ANN_YARD, { s: 0.95 }); break;
    case 'nobody': { stand('annCoat', 1, { expr: u < 0.4 ? 'smile' : 'bored', L: 'hip', R: u < 0.4 ? 'point' : 'chin', look: 0.6 }, tw(2.5, 0, 7.85), { s: 0.95 });
      const w = walk(f, S.a, 1.0, 0.5); stand('buyer', 16, { expr: 'bored', L: 'hang', R: 'hang', walk: q(w.phase, 2), headTilt: q(8 * Math.sin(f * 0.4), 1) }, tw(lerp(4.6, 8.5, u), 0, 8.0), { flip: false }); break; }
    case 'ask': { const turn = u > 0.35; stand('annCoat', 1, { expr: turn ? 'grin' : 'smile', L: turn ? 'point' : 'hip', R: 'holdUp', propR: 'rock', look: turn ? -0.6 : 0.2 }, tw(-1.55, 0, 5.95), { s: 0.95, flip: true }); break; }
    case 'end': stand('annCoat', 1, { expr: 'beam', L: 'wave', R: 'holdUp', propR: 'rock' }, tw(-1.55, 0, 5.95), { s: 0.95, flip: true }); break;
    // ---- court ----
    case 'sues': { const k = f >= at('sues', 0.28); add('judge', opt(f, 17, { expr: 'stern', L: 'hang', R: k ? 'hold' : 'up', propR: 'gavel', squash: k && f - at('sues', 0.28) < 5 ? 0.05 : 0 }), ct(0.4, 0.65 + bob(f, 17), -3.05), { s: 1.0 });
      stand('land', 4, { expr: 'smugsmile', L: 'cross', R: 'cross' }, ct(1.9, 0, -0.75), { s: 0.95 }); stand('ann', 1, { expr: 'nervous', L: 'hang', R: 'hang' }, ct(-1.9, 0, -0.7), { s: 0.95 }); break; }
    case 'pays': { const k = ramp(f, at('pays', 0.1), at('pays', 0.5));
      stand('ann', 1, { expr: u < 0.5 ? 'nervous' : 'smile', L: 'hold', R: u < 0.5 ? 'hold' : 'holdUp', propR: u < 0.5 ? 'cash' : 'rock', look: 0.4 }, ct(-1.9, 0, -0.95), { s: 0.95 });
      stand('land', 4, { expr: 'smugsmile', L: 'hip', R: 'holdUp', propR: 'cash' }, ct(-0.55, 0, -0.75), { s: 0.95 });
      add('judge', opt(f, 17, { expr: 'bored', L: 'hang', R: 'hang' }), ct(0.4, 0.65 + bob(f, 17), -3.05)); break; }
    // ---- museum ----
    case 'museum': stand('annCoat', 1, { expr: 'beam', L: 'hip', R: 'point', look: -0.5 }, mu(0.7, 0, 0.25), { s: 0.95, flip: true });
      stand('town3', 8, { expr: 'shock', L: 'hang', R: 'point' }, mu(-1.3, 0, -0.9)); stand('town4', 7, { expr: 'smile', L: 'chin', R: 'hang' }, mu(-2.4, 0, -1.6)); break;
    // ---- country road ----
    case 'farmer': { const k = u > 0.5; stand('farmer', 18, { expr: k ? 'beam' : 'think', L: k ? 'hip' : 'chin', R: k ? 'holdUp' : 'point', propR: k ? 'rocklet' : null, look: k ? 0.3 : 0.5 }, cr(0.7, 0, -2.0));
      out.push(mule(T, { head: q(0.1 * Math.sin(t), 2), ear: q(Math.sin(t * 3), 1), tail: q(Math.sin(t * 2), 1) }, cr(-1.6, 0, -2.6), { tint, ground: CR[1], blobW: 1.6 })); break; }
    case 'sold': stand('farmer', 18, { expr: 'beam', L: 'holdUp', propL: 'rocklet', R: 'holdUp', propR: 'cash', look: -0.6 }, cr(0.45, 0, -1.25));
      stand('buyer', 16, { expr: 'smile', L: 'hang', R: 'holdUp', propR: 'rocklet', look: 0.6 }, cr(-0.45, 0, -1.2), { flip: true });
      out.push(mule(T, { head: 0, ear: q(Math.sin(t * 3), 1), tail: q(Math.sin(t * 2), 1) }, cr(-2.8, 0, -2.6), { tint, ground: CR[1], blobW: 1.6 })); break;
    case 'car': { const C = CARP(f); add('farmer', opt(f, 18, { expr: 'beam', L: 'hold', R: u > 0.45 ? 'wave' : 'hold', look: 0.6 }), addv(C, [-0.35, 0.12, 0.42]), { s: 0.82, order: 3 });
      out.push(mule(T, { head: q(0.2 * Math.sin(t * 2), 2), ear: 1, tail: q(Math.sin(t * 2), 1) }, cr(lerp(-2, 3, u) - 4, 0, -4.4), { tint, ground: CR[1], blobW: 1.6 })); break; }
  }
  return out;
};
export const fxAt = () => [];
