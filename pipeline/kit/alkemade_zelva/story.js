// Day 2 (new count) - Nicholas Alkemade (true story, March 1944). Zelva-kit look on the Ricks Clips engine.
// Every shot keys on the exact start of a sentence in the voice (times.js, from the word timings). 30 fps.
// Camera: every shot has a NAMED move (push / crash / pull / orbit / crane / track / whip-in / hold+jitter / roll).
import { M, camFromKeys, idle, blinkAt, walk, q, clamp, lerp, lerp3, ramp } from './motion.js';
import { TM, VDUR } from './times.js';
import { CHX } from './chx.js';
export const FPS = 30, TOTAL = Math.round(VDUR * 30);
export const FU = [-3000, 0, 0], FO = [3000, 0, 0], IR = [0, 0, 3000], AF = [0, 0, -3000];
export const WRL = [70, 0, -45];
export const terrainH = (x, z) => { const d = Math.hypot(x, z), dw = Math.hypot(x - WRL[0], z - WRL[2]);
  let h = 1.2 * Math.sin(x * 0.045) * Math.cos(z * 0.05) + 0.6 * Math.sin(x * 0.13 + z * 0.09) + 0.004 * Math.max(0, d - 60) * Math.max(0, d - 60) * 0.06;
  h *= Math.min(1, d / 10); h *= Math.min(1, dw / 18); return h - (d < 2.2 ? 0.55 * (1 - d / 2.2) ** 0.5 : 0); };
const off = (O) => (x, y, z) => [O[0] + x, O[1] + y, O[2] + z];
const fu = off(FU), ir = off(IR), af = off(AF);
const fo = (x, y, z) => [FO[0] + x, FO[1] + terrainH(x, z) + y, FO[2] + z];   // y above the snow
const wr = (x, y, z) => fo(WRL[0] + x, y, WRL[2] + z);
const F = (t) => Math.round(t * 30);

// shot list: id, light, move (the named camera move, for the shot sheet)
const PLAN = [
  ['hook', 'fall', 'push-in, slow tumble roll'], ['miles', 'night', 'pull-out (wide, loneliness)'], ['nochute', 'fall', 'crash push-in'], ['lived', 'dawnsnow', 'crane down'],
  ['name', 'dusk', 'orbit (hero)'], ['gunner', 'night', 'push-in to the turret'], ['age', 'night', 'hold + handheld jitter'], ['march', 'night', 'orbit wide'],
  ['night', 'night', 'tracking along the wing'], ['home', 'night', 'crane down'], ['fighter', 'night', 'whip-in + tracking'], ['fire', 'night', 'push-in + impact shakes'],
  ['reach', 'fuselage', 'tracking'], ['flames', 'fuselage', 'crash push-in'], ['burn', 'turretFire', 'hold + jitter'], ['orjump', 'night', 'push-in (POV)'],
  ['chooses', 'turretFire', 'push-in'], ['falls', 'night', 'crane down + roll'], ['dark', 'night', 'pull-out'], ['feet', 'fall', 'tracking fall + roll'],
  ['mph', 'fall', 'wide tracking'], ['cold', 'fall', 'push-in + jitter'], ['stars', 'fall', 'roll spin (POV up)'], ['blackout', 'fall', 'slow push, fade'],
  ['forest', 'snow', 'crane down (top)'], ['pines', 'snow', 'orbit low angle'], ['branches', 'snow', 'tracking down + shakes'], ['snow', 'snow', 'impact shake + push'],
  ['eyes', 'snow', 'push-in'], ['alive', 'snow', 'crane up'], ['bones', 'snow', 'hold + jitter'], ['knee', 'snow', 'push-in'],
  ['walk', 'snow', 'pull-out'], ['whistle', 'snow', 'push-in'], ['village', 'lantern', 'tracking'], ['officers', 'room', 'push-in'],
  ['impossible', 'room', 'slide'], ['wreck', 'morning', 'crane down'], ['there', 'morning', 'push-in'], ['burned', 'morning', 'crash push-in'],
  ['true', 'room', 'push-in'], ['twist', 'room', 'whip-in + slide'], ['cert', 'room', 'push-in (top)'], ['happened', 'room', 'pull-out'],
  ['ask', 'dawnsnow', 'push-in'], ['end', 'fall', 'pull to the hook framing (loop)'],
];
export const SHOTS = PLAN.map(([id, light, move], i, A) => ({ id, light, move, a: F(TM[id]), b: i + 1 < A.length ? F(TM[A[i + 1][0]]) - 1 : TOTAL - 1 }));
export const shotAt = (f) => SHOTS.find((S) => f >= S.a && f <= S.b) || SHOTS[SHOTS.length - 1];
const SA = Object.fromEntries(SHOTS.map((S) => [S.id, S]));
const U = (S, f) => clamp((f - S.a) / Math.max(1, S.b - S.a));
const at = (id, u) => Math.round(SA[id].a + u * (SA[id].b - SA[id].a));

// ---------- lights ----------
const base = { az: 200, el: 30, sky: '#5a6aa0', ground: '#0a0e1c', hemi: 0.75, sun: '#a8bcff', sunI: 1.1, fog: '#141c38', fogNear: 60, fogFar: 900,
  skyTop: '#04060f', skyHor: '#1e2a52', sat: 1.06, vig: 0.36, shadowExt: 18, tint: '#aebde0', stars: 1, moon: 70, moonAz: 160, moonEl: 22 };
export const LIGHTS = {
  night: { ...base },
  fall: { ...base, fog: '#1a2448', fogNear: 40, fogFar: 700, skyHor: '#26335e', tint: '#bccaea', hemi: 0.85 },
  turretFire: { ...base, hemi: 0.7, tint: '#e8c4b0' },
  fuselage: { ...base, sky: '#ffb070', ground: '#1a0e0a', hemi: 0.42, sunI: 0, fog: '#120a08', fogNear: 4, fogFar: 30, stars: 0, moon: 0, tint: '#ffd0b0', vig: 0.44 },
  snow: { ...base, az: 210, el: 32, sky: '#90a4e0', ground: '#c0cbe6', hemi: 0.95, sun: '#c8d6ff', sunI: 1.3, fog: '#1f2b52', fogNear: 25, fogFar: 220,
    skyTop: '#070b1e', skyHor: '#2c3a6a', stars: 0.8, moon: 90, moonAz: 210, moonEl: 26, tint: '#d2dbf2', vig: 0.34 },
  lantern: { ...base, az: 210, el: 20, sky: '#9aa4d0', ground: '#c8cfe6', hemi: 1.0, sun: '#c8d6ff', sunI: 1.0, fog: '#3a4576', fogNear: 25, fogFar: 230,
    skyTop: '#141c44', skyHor: '#6a6a9a', stars: 0.35, moon: 80, moonAz: 210, moonEl: 20, tint: '#e6e2f0', vig: 0.3 },
  dawnsnow: { ...base, az: 100, el: 7, sky: '#b0b8e0', ground: '#d8d8e8', hemi: 1.05, sun: '#ffc090', sunI: 1.7, fog: '#c8a0a8', fogNear: 30, fogFar: 260,
    skyTop: '#3a4a8a', skyHor: '#f0b090', sunDisc: '#fff0c8', sunSize: 0.003, stars: 0, moon: 0, tint: '#fff0e4', vig: 0.26, sat: 1.1 },
  morning: { ...base, az: 140, el: 18, sky: '#c8d2e6', ground: '#a8b0c0', hemi: 1.15, sun: '#ffe0c0', sunI: 1.2, fog: '#b8c2d8', fogNear: 30, fogFar: 260,
    skyTop: '#7f90b8', skyHor: '#e0d8d8', stars: 0, moon: 0, tint: '#f6f2f2', vig: 0.24 },
  room: { ...base, sky: '#fff0d8', ground: '#5a4a3a', hemi: 0.85, sunI: 0, fog: '#1a1410', fogNear: 20, fogFar: 60, stars: 0, moon: 0, tint: '#fff0e0', vig: 0.34, sat: 1.08 },
  dusk: { ...base, az: 250, el: 5, sky: '#9a90c8', ground: '#4a3a40', hemi: 1.0, sun: '#ffae70', sunI: 2.0, fog: '#d09080', fogNear: 60, fogFar: 700,
    skyTop: '#2c2f66', skyHor: '#ff9e6a', sunDisc: '#fff0c8', sunSize: 0.003, stars: 0.2, moon: 0, tint: '#ffe2cc', vig: 0.28, sat: 1.1 },
};
export const lightFor = (S, f) => {
  const L = { ...LIGHTS[S.light] };
  if (S.id === 'blackout') { const k = M.easeIn(ramp(f, at('blackout', 0.35), S.b)); L.gain = lerpHex('#ffffff', '#151820', k); L.vig = lerp(L.vig, 0.9, k); }
  if (S.id === 'forest') { const k = 1 - ramp(f, S.a, S.a + 10); L.gain = lerpHex('#ffffff', '#151820', k); }
  if (S.id === 'home') { L.fogFar = 1500; L.fog = '#1a2448'; }
  if (S.id === 'miles' || S.id === 'march') L.fogFar = 1100;
  return L;
};
const lerpHex = (a, b, t) => { const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16); return '#' + [16, 8, 0].map((s) => Math.round(((A >> s) & 255) * (1 - t) + ((B >> s) & 255) * t).toString(16).padStart(2, '0')).join(''); };

// ---------- story positions ----------
const TUR = [-10.9, 0.12, 0];                                  // rear turret (bomber at the origin)
const BOMBX = (f) => { const S = shotAt(f);                    // the bomber flies on while he falls
  if (S.id === 'dark') return 10 * U(S, f); if (['feet', 'mph', 'cold', 'stars', 'blackout'].includes(S.id)) return 60; return 0; };
// the falling man: centre of his body
const fallC = (f) => { const S = shotAt(f), u = U(S, f);
  switch (S.id) {
    case 'hook': return [-9 + 0.4 * u, -14 - 1.2 * u, 2];
    case 'end': return [-9, -14, 2];   // ends exactly where the hook starts (loop)
    case 'nochute': return [-9, -16 - 1.5 * u, 2];
    case 'miles': return [-9, -14 - 0.8 * u, 2];
    case 'dark': return [-11.4 - 1.5 * u, -1.6 - 22 * M.easeIn(u), 0.9 + u];
    case 'feet': return [-14, -40 - 30 * u, 2];
    case 'mph': return [-14, -95 - 60 * u, 2];
    case 'cold': return [-14, -170 - 15 * u, 2];
    case 'stars': return [-14, -190 - 12 * u, 2];
    case 'blackout': return [-14, -210 - 15 * u, 2];
  } return [-9, -14, 2]; };
const tumble = (f) => { const S = shotAt(f), t = f / 30;
  if (S.id === 'end') { const tt = (f - TOTAL) / 30; return 2.4 + 0.35 * Math.sin(tt * 1.3) + 0.25 * tt; }   // reaches the frame-0 pose
  if (S.id === 'hook' || S.id === 'nochute') return 2.4 + 0.35 * Math.sin(t * 1.3) + 0.25 * t;
  if (S.id === 'stars' || S.id === 'blackout') return 2.8 + 0.15 * Math.sin(t);
  return 2.2 + 1.1 * t; };
const addv = (a, b) => a.map((v, i) => v + b[i]);
const brC = (f) => { const S = shotAt(f), k = S.id === 'branches' ? U(S, f) : 0; return fo(lerp(-0.8, -0.2, k), lerp(11.5, 2.2, M.easeIn(k)), lerp(0.7, 0.1, k)); }; // falling through the hero pine

// ---------- cameras (keys at a fraction u of the shot) ----------
const K = (u, pos, look, fov, extra = {}) => ({ u, pos, look, fov, ...extra });
const fallCam = (f, d, look = [0, 0, 0]) => { const c = fallC(f); return [addv(c, d), addv(c, look)]; };
// Camera v2 for Day 2 (owner: bolder than Day 1). Every shot changes its framing a lot (2-12x) with a NAMED move;
// shock words get crash push-ins (ease-in); loneliness gets pull-back reveals; orbits / cranes only in big 3D places
// (sky, forest, airfield, wreck), never in the turret or the interrogation room; whips only as transitions (+ blur in post).
const orbit = (C, a0, a1, r0, r1, y0, y1, u, ease = M.smooth) => { const k = ease(u), a = lerp(a0, a1, k), r = lerp(r0, r1, k); return [C[0] + r * Math.sin(a), C[1] + lerp(y0, y1, k), C[2] + r * Math.cos(a)]; };
const MOVES = {};   // shot id -> named move (for the shot sheet and the report)
const CAMS = {
  hook: (f) => { const u = U(SA.hook, f), c = fallC(f); return { pos: orbit(c, -0.55, 0.9, 4.2, 2.8, -2.6, -1.6, u), look: addv(c, [0, 0.6, 0]), fov: lerp(52, 46, M.smooth(u)), roll: -4 + 5 * u }; },
  miles: [K(0, [-6.4, -15.2, 4.6], [-9, -14, 2], 44), K(1, [-46, -44, 78], [-6, -8, 0], 46, { ease: 'easeOut' })],
  nochute: (f) => { const c = fallC(f), u = M.easeIn(U(SA.nochute, f)); return { pos: lerp3(addv(c, [4.8, 0.4, 5.2]), addv(c, [1.5, 0.15, 1.7]), u), look: addv(c, [0, 0.15, 0]), fov: lerp(50, 36, u), roll: 6 * Math.sin(f * 0.05) }; },
  lived: [K(0, fo(3.0, 14, 6.5), fo(0, 0, 0), 50), K(1, fo(1.1, 0.2, 2.3), fo(0, 0.75, 0), 44, { ease: 'easeOut', path: [fo(2.6, 4, 5)] })],
  name: [K(0, af(-13.4, 0.7, 6.0), af(-8.6, 1.5, 3.2), 44), K(1, af(-5.6, 0.8, 5.4), af(-8.8, 1.6, 3.2), 38, { path: [af(-9.2, 0.75, 8.2)] })],
  gunner: [K(0, [-2, 2.5, 16], [-6, 0, 0], 46), K(1, [-13.7, 0.6, 2.4], [-10.9, 0.25, 0], 36, { path: [[-15, 1.8, 9]] })],
  age: [K(0, [-12.1, 0.42, 0.2], [-10.85, 0.36, 0], 26), K(1, [-13.2, 0.46, 0.34], [-10.85, 0.3, 0], 36, { ease: 'easeOut' })],
  march: (f) => { const u = U(SA.march, f); return { pos: orbit([0, 0, 0], 0.55, -0.7, 40, 30, 7, 11, u), look: [0, 0, 0], fov: 44 }; },
  night: [K(0, [10, 1.4, 17], [3, 0.2, 0], 40), K(1, [-9, 1.4, 17], [-7, 0.2, 0], 40, { ease: 'smooth' })],
  home: [K(0, [30, 120, 60], [0, -40, 0], 50), K(1, [-28, 4, 20], [0, 0, 0], 42, { ease: 'easeOut' })],
  fighter: (f) => { const u = U(SA.fighter, f), k = M.smooth(u), p = [lerp(-70, -24, k), lerp(26, 7, k), lerp(26, 9, k)];
    return { pos: addv(p, [lerp(9, 4, k), lerp(2.5, 1.0, k), lerp(9, 5, k)]), look: lerp3(p, [-3, 0, 2], 0.15 + 0.55 * u), fov: lerp(46, 40, u) }; },
  fire: [K(0, [-7, 6.5, 23], [3, 0, 4], 50), K(1, [0.6, 1.5, 9.5], [4.2, 0, 4.6], 36, { ease: 'easeIn' })],
  reach: [K(0, fu(1.5, 1.55, 1.0), fu(-1.2, 1.3, -0.4), 50), K(1, fu(-1.9, 1.45, 1.0), fu(-3.2, 1.2, -0.7), 44)],
  flames: [K(0, fu(-0.4, 1.5, 1.15), fu(-2.8, 1.4, -0.3), 52), K(1, fu(-3.25, 1.3, 0.45), fu(-3.6, 1.15, -0.95), 38, { ease: 'easeIn' })],
  burn: (f) => { const k = M.smooth(U(SA.burn, f)), d0 = 1.4, d1 = 2.8, fov0 = 52; const d = lerp(d0, d1, k);
    const fov = 2 * Math.atan(Math.tan(fov0 / 2 * Math.PI / 180) * d0 / d) * 180 / Math.PI;   // dolly-zoom: subject size kept
    return { pos: [-10.85 - d, 0.5, 0.2], look: [-10.85, 0.32, 0], fov, roll: 1.5 * k }; },
  orjump: [K(0, [-11.9, 0.1, 0.1], [-15, -7, -0.6], 62), K(1, [-12.0, 0.0, 0.1], [-15, -8, -0.6], 30, { ease: 'easeIn', roll: 9 })],
  chooses: [K(0, [-13.7, 0.5, 0.4], [-10.85, 0.3, 0], 38), K(1, [-12.4, 0.42, 0.24], [-10.85, 0.34, 0], 27, { ease: 'easeIn' })],
  falls: [K(0, [-12.4, 0.8, 3.0], [-11, 0.0, 0.3], 44), K(1, [-13.2, -4.6, 5.6], [-11.6, -3.2, 2.2], 48, { ease: 'easeIn', roll: 8 })],
  dark: (f) => { const u = U(SA.dark, f), c = fallC(f), k = M.easeOut(u); return { pos: lerp3(addv(c, [1.6, 0.4, 2.6]), [-34, 6, 44], k), look: lerp3(c, addv(c, [3, 6, 0]), 0.6 * k), fov: lerp(44, 50, k), roll: lerp(6, 0, k) }; },
  feet: (f) => { const u = U(SA.feet, f), c = fallC(f), k = M.smooth(u); return { pos: addv(c, [0.02, lerp(2.4, 8, k), 0.3]), look: addv(c, [0, -10, 0]), fov: 56, roll: lerp(0, 110, k) }; },
  mph: (f) => { const u = M.smooth(U(SA.mph, f)); const [p, l] = fallCam(f, [lerp(14, 3, u), lerp(2, 0.5, u), lerp(16, 4, u)]); return { pos: p, look: l, fov: 44 }; },
  cold: (f) => { const u = U(SA.cold, f), c = fallC(f); return { pos: orbit(c, 0.6, 2.2, 2.3, 1.6, 0.35, 0.3, u), look: addv(c, [0, 0.35, 0]), fov: 40, roll: 3 * Math.sin(f * 0.21) }; },
  stars: (f) => { const u = U(SA.stars, f), c = fallC(f); return { pos: addv(c, [0.3, 0.6, 0.4]), look: addv(c, [2, 14, 1]), fov: lerp(64, 44, M.smooth(u)), roll: 150 * M.smooth(u) }; },
  blackout: (f) => { const u = M.easeIn(U(SA.blackout, f)); const [p, l] = fallCam(f, [lerp(2.3, 0.95, u), 0.4, lerp(3.1, 1.3, u)], [0, 0.4, 0]); return { pos: p, look: l, fov: lerp(44, 32, u), roll: 4 * Math.sin(f * 0.07) }; },
  forest: [K(0, fo(2, 150, 24), fo(0, 0, -6), 50), K(1, fo(1.5, 26, 8), fo(0, 0, -2), 50, { roll: 40 })],
  pines: (f) => { const u = U(SA.pines, f), C = fo(-2.6, 0, -1.8); return { pos: orbit(C, 0.35, 1.9, 6.2, 5.2, 0.7, 1.2, u), look: fo(-2.6, 11, -1.8), fov: 58, roll: -3 + 6 * u }; },
  branches: (f) => { const u = U(SA.branches, f), c = brC(f); return { pos: addv(c, lerp3([2.4, 3.6, 3.4], [3.1, -0.2, 4.1], M.smooth(u))), look: addv(c, [0, -0.2, 0]), fov: 50 }; },
  snow: [K(0, fo(2.6, 1.4, 4.2), fo(0, 0.6, 0), 46), K(0.34, fo(2.5, 1.35, 4.0), fo(0, 0.4, 0), 45), K(1, fo(9, 6.5, 15.5), fo(0, 0, 0), 44, { ease: 'easeOut' })],
  eyes: [K(0, fo(1.7, 0.2, 2.2), fo(0, 0.38, 0), 40), K(1, fo(0.8, 0.26, 1.05), fo(0, 0.36, 0), 32)],
  alive: [K(0, fo(2.6, 3.0, 4.2), fo(0, 0.3, 0), 46), K(1, fo(0.75, 0.75, 1.0), fo(0, 0.35, 0), 34, { ease: 'easeIn' })],
  bones: (f) => { const u = U(SA.bones, f), C = fo(0, 0, 0); return { pos: orbit(C, 0.15, 1.35, 2.7, 2.3, 1.0, 0.9, u), look: fo(0, 0.62, 0), fov: 40 }; },
  knee: [K(0, fo(-3.6, 1.5, 4.6), fo(0, 0.5, 0), 44), K(1, fo(-1.2, 0.8, 1.6), fo(0, 0.55, 0), 38)],
  walk: [K(0, fo(1.2, 1.0, 1.9), fo(0, 0.8, 0), 40), K(1, fo(6, 4, 11), fo(0, 0.3, 0), 46, { ease: 'easeOut' })],
  whistle: [K(0, fo(2.3, 0.85, 3.4), fo(0, 0.45, 0), 42), K(1, fo(0.9, 0.55, 1.3), fo(0, 0.42, 0), 32, { ease: 'easeIn' })],
  village: [K(0, fo(4.2, 2.8, 15), fo(1, 1.0, 9), 46), K(1, fo(0.9, 0.75, -2.6), fo(0.1, 0.75, 8), 42, { path: [fo(4.4, 1.6, 5)] })],
  officers: [K(0, ir(0.3, 1.55, 1.9), ir(0.3, 1.5, 0.7), 36), K(1, ir(-0.1, 1.8, 5.4), ir(-0.3, 1.3, -1.2), 48, { ease: 'easeOut' })],
  impossible: [K(0, ir(-0.9, 1.55, 2.8), ir(-1.3, 1.5, -1.6), 46), K(1, ir(-1.3, 1.62, -0.5), ir(-1.4, 1.62, -1.9), 34, { ease: 'easeIn' })],
  wreck: [K(0, wr(14, 18, 22), wr(0, 0, 0), 48), K(1, wr(6, 1.8, 10), wr(1.2, 0.9, 3.0), 44, { ease: 'easeOut' })],
  there: [K(0, wr(6.2, 1.8, 11), wr(1.6, 1.2, 3.6), 44), K(1, wr(3.6, 1.6, 6.8), wr(2.6, 1.35, 4.4), 38)],
  burned: [K(0, wr(5.5, 5.0, 12), wr(1.6, 0.25, 4.2), 48), K(1, wr(2.7, 2.5, 7.2), wr(1.6, 0.25, 4.2), 40, { ease: 'easeIn' })],
  true: [K(0, ir(1.3, 1.6, 4.4), ir(0.3, 1.5, 0.6), 44), K(1, ir(0.5, 1.62, 2.5), ir(0.3, 1.6, 0.7), 32, { ease: 'easeIn' })],
  twist: [K(0, ir(-2.6, 1.6, 2.2), ir(-0.8, 1.5, -0.4), 44), K(0.08, ir(-2.5, 1.6, 2.4), ir(0.3, 1.5, 0), 44, { ease: 'easeOut' }), K(1, ir(0.3, 1.6, 3.2), ir(0.2, 1.5, 0), 48)],
  cert: [K(0, ir(0.35, 2.4, -0.5), ir(0.35, 0.85, -0.65), 46), K(1, ir(0.35, 1.5, -0.56), ir(0.35, 0.85, -0.65), 38)],
  happened: [K(0, ir(0.95, 1.6, 2.4), ir(0.9, 1.6, 1.0), 34), K(1, ir(1.6, 1.9, 5.2), ir(0.7, 1.4, 0.6), 48, { ease: 'easeOut' })],
  ask: [K(0, fo(0.6, 1.3, 13.8), fo(-1.7, 1.4, 6.3), 46), K(1, fo(-1.9, 1.5, 10.4), fo(-2.05, 1.55, 6.3), 38, { path: [fo(0.2, 1.1, 12.2)] })],
  end: (f) => { const u = M.smooth(U(SA.end, f)); const hk = CAMS.hook(SA.hook.a); const [p, l] = fallCam(f, [9, -8, 14], [2, 4, 0]);
    return { pos: lerp3(p, hk.pos, u), look: lerp3(l, hk.look, u), fov: lerp(52, hk.fov, u), roll: lerp(0, hk.roll, u) }; },
};
Object.assign(MOVES, {
  hook: 'orbit around the falling body + push', miles: 'pull-back reveal (body tiny under the burning bomber)', nochute: 'crash push-in',
  lived: 'crane down to a low hero angle', name: 'low orbit around the hero (airfield)', gunner: 'tracking along the bomber into the turret',
  age: 'ECU bridge pull-out', march: 'wide orbit around the bomber', night: 'tracking alongside the bomber, moon behind', home: 'crane down from above the clouds',
  fighter: 'whip-in + tracking with the night fighter', fire: 'crash push-in + impact shakes', reach: 'tracking along the fuselage',
  flames: 'crash push-in on the burning parachute', burn: 'dolly-zoom (vertigo)', orjump: 'POV crash push down + roll', chooses: 'push-in to ECU',
  falls: 'crane down following the fall + roll + impact shake', dark: 'pull-back reveal (bomber flies on)', feet: 'top-down spin of the fall, pulling up',
  mph: 'tracking alongside through the clouds, closing in', cold: 'orbit around the falling body', stars: 'POV roll spin up at the stars + push',
  blackout: 'crash push-in to ECU, fade', forest: 'top-down crane down + spin', pines: 'low-angle orbit looking up the pine',
  branches: 'crane down through the branches + shakes', snow: 'impact shake, then pull-back reveal (alone in the snow)', eyes: 'low-angle push-in',
  alive: 'crash push-in', bones: 'orbit around the hero in the snow', knee: 'push-in', walk: 'pull-back reveal', whistle: 'crash push-in',
  village: 'crane/track in behind the villagers to him', officers: 'pull-back reveal from his face to the room', impossible: 'crash push-in',
  wreck: 'crane down to the wreck', there: 'push-in', burned: 'crash push-in', true: 'push-in to ECU', twist: 'whip-in + slide',
  cert: 'top-down push-in', happened: 'ECU bridge pull-back', ask: 'arc + push-in (outdoors)', end: 'pull-out, then back to the hook framing (loop)',
});
export const MOVE_OF = MOVES;
// impact shakes (frames)
const KICKS = () => [
  { f: at('fire', 0.08), a: 0.06 }, { f: at('fire', 0.45), a: 0.05 }, { f: at('fighter', 0.5), a: 0.03 }, { f: at('fighter', 0.7), a: 0.03 },
  { f: at('falls', 0.35), a: 0.05 }, { f: at('orjump', 0.9), a: 0.03 },
  { f: at('branches', 0.3), a: 0.04 }, { f: at('branches', 0.6), a: 0.05 }, { f: at('snow', 0.32), a: 0.08 }, { f: at('flames', 0.85), a: 0.03 },
];
// whip transitions (3 frames whip-in at these shots, 2 frames whip-out at the end of the shot before); blurred in post (whipblur.py)
export const WHIP_IN = ['fighter', 'twist', 'officers', 'forest'];
export const whipFrames = () => { const out = []; for (const id of WHIP_IN) { const S = SA[id]; for (let d = -2; d < 3; d++) out.push({ f: S.a + d, k: d < 0 ? (3 + d) / 3 : (3 - d) / 3 }); } return out; };
let KK = null;
export const camAt = (f) => {
  const S = shotAt(f), Kk = CAMS[S.id];
  let c;
  if (typeof Kk === 'function') c = { ...Kk(f) };
  else c = camFromKeys(Kk.map((k) => ({ ...k, f: Math.round(S.a + k.u * (S.b - S.a)) })), f, { kicks: KK || (KK = KICKS()) });
  if (typeof Kk === 'function') for (const k of (KK || (KK = KICKS()))) { const d = f - k.f; if (d >= 0 && d < 7) { const s = (d % 2 ? -1 : 1) * k.a * (1 - d / 7); c.look = [c.look[0], c.look[1] + s * 3, c.look[2] + s * 2]; c.roll = (c.roll || 0) + s * 20; } }
  // handheld jitter everywhere (~5 Hz), more in the air and the fire
  const jit = ['fire', 'flames', 'reach', 'burn', 'feet', 'cold', 'falls', 'fighter'].includes(S.id) ? 0.012 : 0.005;
  c.pos = [c.pos[0] + jit * Math.sin(f * 1.05) * Math.sin(f * 0.31), c.pos[1] + jit * Math.sin(f * 0.93 + 1), c.pos[2] + jit * 0.6 * Math.sin(f * 1.21 + 2)];
  c.roll = (c.roll || 0) + 0.8 * Math.sin(f * 0.045);   // ~1 degree of slow roll
  // whips: the view swings sideways out of the old shot and into the new one (blurred in post)
  for (const id of WHIP_IN) { const W0 = SA[id].a, d = f - W0;
    if (d >= 0 && d < 3 && S.id === id) { c.look = swing(c.pos, c.look, (3 - d) / 3 * -0.5); c.roll += (3 - d) * 2; }
    if (d >= -2 && d < 0) { c.look = swing(c.pos, c.look, (3 + d) / 3 * 0.5); c.roll -= (3 + d) * 2; } }
  c.flash = 0;
  if (S.id === 'fire') { const d = f - at('fire', 0.08); if (d >= 0 && d < 6) c.flash = 0.5 * (1 - d / 6); }
  if (S.id === 'snow') { const d = f - at('snow', 0.32); if (d >= 0 && d < 5) c.flash = 0.3 * (1 - d / 5); }
  return c;
};
const swing = (p, l, a) => { const dx = l[0] - p[0], dz = l[2] - p[2], c = Math.cos(a), s = Math.sin(a); return [p[0] + dx * c - dz * s, l[1], p[2] + dx * s + dz * c]; };

// ---------- lens ----------
const dist = (a, b2) => Math.hypot(a[0] - b2[0], a[1] - b2[1], a[2] - b2[2]);
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f), d = dist(C.pos, C.look);
  const strong = { age: 10, burn: 10, chooses: 9, nochute: 9, cold: 10, blackout: 12, eyes: 12, whistle: 11, bones: 8, knee: 8, true: 9, happened: 8, impossible: 8, flames: 9, reach: 6, there: 7, burned: 9, ask: 7, cert: 8, name: 6, lived: 6, walk: 6 };
  let focus = d;
  if (S.id === 'age' || S.id === 'burn' || S.id === 'chooses') focus = dist(C.pos, [-10.85, 0.32, 0]);
  return { focus, cinf: strong[S.id] ?? 3, near: 1 };
};

// ---------- world state ----------
const BFIRE = (bx, k = 1) => [ // bomber fire: inner port engine + fuselage, streaming back
  { p: [bx + 4.0, -0.1, 4.6], s: 1.4 * k, n: 10, spread: 0.7, h: 1.2, wind: -3.5, rate: 2.2 },
  { p: [bx + 3.0, 0.1, 4.6], s: 1.0 * k, n: 8, spread: 0.8, h: 1.0, wind: -4.5, rate: 2.4 },
  { p: [bx - 4.5, 0.5, 0.7], s: 1.2 * k, n: 10, spread: 0.8, h: 1.0, wind: -4, rate: 2.0 },
  { p: [bx - 7, 0.4, 0.5], s: 0.9 * k, n: 8, spread: 0.6, h: 0.9, wind: -4, rate: 2.0 },
];
export const worldAt = (f) => {
  const S = shotAt(f), t = f / 30, u = U(S, f), W = { flames: [], smoke: [], puffs: [], breath: [], lanterns: [] };
  const sky = ['hook', 'miles', 'nochute', 'gunner', 'age', 'march', 'night', 'home', 'fighter', 'fire', 'burn', 'orjump', 'chooses', 'falls', 'dark', 'feet', 'mph', 'cold', 'stars', 'blackout', 'end'].includes(S.id);
  W.fallClouds = sky; W.land = sky; W.cloudDrift = sky && !['feet', 'mph', 'cold', 'stars', 'blackout'].includes(S.id);
  const bx = BOMBX(f); W.bomber = { x: bx, y: 0, roll: 0.02 * Math.sin(t * 0.7), pitch: 0.01 * Math.sin(t * 0.5) };
  const burning = ['hook', 'miles', 'nochute', 'fire', 'burn', 'orjump', 'chooses', 'falls', 'dark', 'end'].includes(S.id) || (['feet', 'stars'].includes(S.id));
  if (burning) { const k = S.id === 'fire' ? M.easeOut(ramp(f, at('fire', 0.06), at('fire', 0.5))) : 1; if (k > 0) W.flames.push(...BFIRE(bx, k)); W.fire = { pos: [bx - 2, 0.5, 3], i: 6 * k, d: 30 }; W.smokeCol = '#26202a'; }
  if (['burn', 'chooses', 'orjump', 'age'].includes(S.id)) { W.fire2 = { pos: [-9.4, 0.5, 0.6], i: S.id === 'age' ? 0 : 3 }; if (S.id !== 'age') W.flames.push({ p: [-9.3, -0.2, 0.0], s: 0.5, n: 6, spread: 0.4, h: 0.6, smoke: false }); }
  if (S.id === 'falls' || S.id === 'chooses') W.bomber.turret = S.id === 'falls' ? -Math.PI / 2 * M.smooth(ramp(f, S.a, at('falls', 0.3))) : -0.25 * M.smooth(ramp(f, at('chooses', 0.6), S.b));
  if (S.id === 'dark') W.bomber.turret = -Math.PI / 2;
  // night fighter pass with muzzle flashes + tracers
  if (S.id === 'fighter') { const k = M.smooth(u); const p = [lerp(-70, -24, k), lerp(26, 7, k), lerp(26, 9, k)];
    W.fighter = { pos: p, yaw: -0.35, pitch: -0.28, roll: 0.2, flash: u > 0.35 && (f % 4 < 2) };
    if (u > 0.35) W.tracers = [{ a: [p[0] + 6, p[1] - 1.4, p[2] - 0.6], b: [-3, 0.2, 2.5], n: 6, k: (t * 2.2) % 1 }]; }
  if (S.id === 'fire') { W.fighter = { pos: [lerp(-14, 30, u), lerp(4, -6, u), lerp(10, 26, u)], yaw: -0.5, pitch: 0.2, roll: -0.4 }; }
  // fuselage interior fire + the burning parachute pack
  if (S.id === 'reach' || S.id === 'flames') {
    const pk = S.id === 'flames' ? M.easeOut(ramp(f, S.a, at('flames', 0.4))) : 0.25 + 0.2 * u;
    W.flames.push({ p: fu(-3.6, 0.85, -0.8), s: 0.35 + 0.45 * pk, n: 9, spread: 0.45, h: 0.8, rate: 2.0 });
    W.flames.push({ p: fu(-5.0, 0.05, 0.2), s: 0.6, n: 8, spread: 0.9, h: 0.7 }, { p: fu(-2.2, 0.05, -0.6), s: 0.45, n: 6, spread: 0.6, h: 0.6 });
    W.fire = { pos: fu(-3.6, 1.2, -0.3), i: 4.5, d: 9 }; W.fire2 = { pos: fu(-5, 0.6, 0.3), i: 2.5 }; W.packBurn = S.id === 'flames' ? pk : 0; W.smokeCol = '#2a2426'; W.smokeO = 0.35; }
  // falling: wind streaks, clouds rushing up
  if (['feet', 'mph', 'cold', 'stars', 'blackout', 'hook', 'nochute', 'end'].includes(S.id)) W.streaks = { c: fallC(f), v: ['feet', 'cold'].includes(S.id) ? 60 : 40, n: S.id === 'mph' ? 160 : 110 };
  if (S.id === 'stars') W.starSpin = (f - S.a) * 0.01;
  // forest
  if (['forest', 'pines', 'branches', 'snow', 'eyes', 'alive', 'bones', 'knee', 'walk', 'whistle', 'village', 'lived', 'ask'].includes(S.id)) W.snowfall = S.light === 'dawnsnow' ? 0.25 : 0.55;
  W.twigs = !['forest', 'pines', 'branches'].includes(S.id) || (S.id === 'branches' && u > 0.6); W.rim = !['forest', 'pines', 'branches'].includes(S.id) || (S.id === 'branches' && u > 0.8);
  if (S.id === 'branches') { W.branchShake = 1.2; W.branchF0 = at('branches', 0.3); for (const [kk, y] of [[0.3, 9], [0.6, 5.5]]) { const k = clamp((f - at('branches', kk)) / 24); if (k > 0) W.puffs.push({ p: fo(-0.6, y, 0.3), k, n: 50, r: 2.2, up: 1.5, s: 0.13, T: 0.8 }); } }
  if (S.id === 'snow') { const k = clamp((f - at('snow', 0.32)) / 26); if (k > 0) W.puffs.push({ p: fo(0, 0.1, 0), k, n: 90, r: 2.8, up: 3.2, s: 0.22, T: 1.0 }); }
  if (S.id === 'whistle') { const k = (t * 1.6) % 1; W.breath.push({ p: fo(0.38, 0.5, 0.25), k, dx: 0.4, dz: 0.3 }); }
  if (['bones', 'knee'].includes(S.id)) W.breath.push({ p: fo(0.12, 0.5, 0.2), k: (t * 0.5) % 1 });
  if (S.id === 'village') { const k = u; W.lanterns = [{ p: fo(lerp(1.2, 0.9, k), 1.2, lerp(12, 5.2, k)), i: 4 }, { p: fo(lerp(-1.4, -1.0, k), 1.1, lerp(14, 6.6, k)), i: 3 }]; }
  if (S.id === 'lived') W.lanterns = [];
  // wreck: thin smoke still rising
  if (['wreck', 'there', 'burned'].includes(S.id)) { W.smoke = [{ p: wr(-2, 0.6, 0), n: 14, h: 9, s: 0.9, wind: 0.8, rate: 0.12 }, { p: wr(-5, 0.5, -8.5), n: 8, h: 6, s: 0.6, wind: 0.8, rate: 0.15 }]; W.smokeCol = '#8a8680'; W.smokeO = 0.35; W.snowfall = 0.1; }
  // room
  if (S.light === 'room') { W.desk = { pos: ir(-0.75, 1.5, -1.1), look: ir(0.1, 0.84, -0.7), i: 6 }; W.certOnDesk = !['happened'].includes(S.id); }
  if (S.id === 'name') W.afProps = 0;
  W.qcard = S.id === 'ask';
  return W;
};

// ---------- actors (Zelva caricature cards) ----------
const CH = CHX;
const SC = 1.15;
const card = (T, who, opts, pos, extra = {}) => ({ key: who + JSON.stringify(opts), draw: (p) => { const gg = p.g; gg.save(); gg.translate(300, 975); gg.scale(SC, SC); T.zrick(gg, CH[who], opts); gg.restore(); }, x: pos[0], y: pos[1], z: pos[2], ...extra });
const opt = (f, seed, o = {}) => { const I = idle(f, seed); return { blink: blinkAt(f, seed), headTilt: q(I.headTilt + (o.headTilt || 0), 1), ...o }; };
const bob = (f, seed, k = 1) => idle(f, seed).bob * k * 6;
// feet position for a card whose body centre is c, rotated by roll, seen from the camera (rotation about the body, not the feet)
const spun = (f, c, roll, s = 1, h = 1.0) => { const C = camAt(f).pos, yaw = Math.atan2(C[0] - c[0], C[2] - c[2]); const up = [-Math.sin(roll) * Math.cos(yaw), Math.cos(roll), Math.sin(roll) * Math.sin(yaw)]; return [c[0] - up[0] * h * s, c[1] - up[1] * h * s, c[2] - up[2] * h * s]; };

export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [], L = lightFor(S, f), tint = L.tint, t = f / 30, u = U(S, f);
  const add = (who, o, pos, extra = {}) => out.push(card(T, who, o, pos, { tint, ...extra }));
  const inTurret = (o, extra = {}) => add('alk', opt(f, 1, o), [TUR[0] + 0.12, TUR[1] - 1.02 + bob(f, 1), TUR[2]], { s: 0.72, ...extra });
  const faller = (o, s = 1) => { const c = fallC(f), r = tumble(f); add('alk', opt(f, 1, o), spun(f, c, r, s), { roll: r, s, shadow: false }); };
  switch (S.id) {
    case 'hook': case 'end': case 'miles': faller({ expr: 'shock', L: 'up', R: 'up', look: 0.3 }); break;
    case 'nochute': faller({ expr: 'nervous', L: 'up', R: { a: 'up', b: 'hang', t: q(0.5 + 0.5 * Math.sin(f * 0.3), 1) } }); break;
    case 'feet': case 'mph': faller({ expr: 'shock', L: 'up', R: 'wave', look: -0.4 }); break;
    case 'cold': faller({ expr: 'nervous', L: 'cross', R: 'cross', squash: q(0.015 * Math.sin(f * 2.2), 3) }); break;
    case 'stars': faller({ expr: 'sleepy', L: 'up', R: 'up' }); break;
    case 'blackout': faller({ expr: u < 0.35 ? 'nervous' : 'sleepy', L: 'hang', R: 'up', headTilt: lerp(0, 14, u) }); break;
    case 'name': { const w = walk(f, S.a, 0.9, 0.55), x = lerp(-6.5, -9.2, u);
      add('alk', opt(f, 1, { expr: u < 0.55 ? 'smile' : 'grin', L: 'hang', R: u > 0.55 ? 'wave' : 'hang', walk: u < 0.55 ? q(w.phase, 2) : null, look: u < 0.55 ? -0.8 : 0 }), af(Math.min(x, -8.2), 0, 3.2), { ground: AF[1], flip: u < 0.55 }); break; }
    case 'gunner': inTurret({ expr: 'smile', L: 'hold', R: 'hold', look: 0.4 }); break;
    case 'age': inTurret({ expr: u < 0.4 ? 'smile' : 'grin', L: 'hold', R: u > 0.4 ? 'wave' : 'hold', headTilt: 6 }); break;
    case 'burn': inTurret({ expr: 'nervous', L: 'hold', R: 'hold', look: q(-0.8 + 0.4 * Math.sin(f * 0.12), 1) }); break;
    case 'chooses': inTurret({ expr: u < 0.45 ? 'stern' : 'think', L: 'hold', R: 'hold', look: u < 0.45 ? 0 : 0.6, headTilt: u > 0.45 ? q(-6 * Math.sin((u - 0.45) * 14), 1) : 0 }); break;
    case 'night': inTurret({ expr: 'neutral', L: 'hold', R: 'hold' }, { tint: '#8090b8' }); break;
    case 'falls': { const k = M.easeIn(ramp(f, at('falls', 0.35), S.b)); const c = [TUR[0] - 0.1 - 0.6 * k, TUR[1] - 0.15 - 3.2 * k * k, TUR[2] + 0.25 + 2.0 * k]; const r = lerp(0, 1.9, k);
      add('alk', opt(f, 1, { expr: k > 0.05 ? 'shock' : 'stern', L: k > 0.1 ? 'up' : 'hold', R: k > 0.1 ? 'up' : 'hold' }), spun(f, c, r, 0.72), { s: 0.72, roll: r, shadow: false }); break; }
    case 'dark': { const c = fallC(f), r = 1.9 + 2.0 * u; add('alk', opt(f, 1, { expr: 'shock', L: 'up', R: 'up' }), spun(f, c, r, 0.72), { s: 0.72, roll: r, shadow: false }); break; }
    case 'reach': { const x = lerp(-1.6, -2.85, M.smooth(ramp(f, S.a, at('reach', 0.75)))); const w = walk(f, S.a, 0.7, 0.45);
      add('alk', opt(f, 1, { expr: 'nervous', L: 'hang', R: { a: 'hang', b: 'point', t: q(ramp(f, at('reach', 0.4), at('reach', 0.85)), 2) }, walk: u < 0.75 ? q(w.phase, 2) : null, look: -0.8 }), fu(x, 0.0, -0.25), { flip: true, ground: FU[1] }); break; }
    case 'flames': { const k = ramp(f, S.a, at('flames', 0.3));
      add('alk', opt(f, 1, { expr: k < 0.5 ? 'nervous' : 'shock', L: 'up', R: k < 0.5 ? 'point' : 'up', squash: f - at('flames', 0.3) < 6 && f > at('flames', 0.3) ? 0.05 : 0, look: -0.8 }), fu(-2.9 + 0.25 * k, 0, -0.25), { flip: true, ground: FU[1] }); break; }
    // ---- snow ----
    case 'forest': { const k = u; const c = fo(0, lerp(26, 8, k), -2 + 0.5 * k); add('alk', opt(f, 1, { expr: 'sleepy', L: 'up', R: 'up' }), c, { pitch: -Math.PI / 2 + 0.2, roll: 0.6 + k, s: 0.9, shadow: false }); break; }
    case 'pines': break;
    case 'branches': { const k = u, c = brC(f), r = 2.4 + 1.6 * k;
      add('alk', opt(f, 1, { expr: 'sleepy', L: 'up', R: 'hang' }), spun(f, c, r), { roll: r, shadow: false }); break; }
    case 'snow': { const k = ramp(f, S.a, at('snow', 0.32)); const y = lerp(3.4, 0.32, M.easeIn(k)); const r = lerp(3.6, Math.PI / 2 + 0.05, k);
      const c = fo(lerp(-0.4, 0, k), y, 0); add('alk', opt(f, 1, { expr: 'sleepy', L: 'up', R: 'hang', squash: k >= 1 && f - at('snow', 0.32) < 5 ? 0.06 : 0 }), spun(f, c, r), { roll: r, shadow: false }); break; }
    case 'eyes': { const c = fo(0, 0.32, 0), r = Math.PI / 2 + 0.08; add('alkS', opt(f, 1, { expr: u < 0.35 ? 'sleepy' : u < 0.6 ? 'neutral' : 'shock', L: 'hang', R: u > 0.6 ? 'up' : 'hang', look: q(u > 0.35 ? 0.5 * Math.sin(f * 0.15) : 0, 1) }), spun(f, c, r), { roll: r, shadow: false }); break; }
    case 'alive': { const c = fo(0, 0.32, 0), r = Math.PI / 2 + 0.05; add('alkS', opt(f, 1, { expr: 'beam', L: 'up', R: 'up' }), spun(f, c, r), { roll: r, shadow: false }); break; }
    case 'lived': add('alkS', opt(f, 1, { expr: 'beam', L: 'up', R: 'wave', headTilt: 5 }), fo(0, -0.85 + bob(f, 1), 0), { roll: 0.05 * Math.sin(t * 2) }); break;
    case 'bones': add('alkS', opt(f, 1, { expr: 'think', L: { a: 'hold', b: 'holdUp', t: q(0.5 + 0.5 * Math.sin(f * 0.12), 1) }, R: 'holdUp', look: q(0.4 * Math.sin(f * 0.08), 1), headTilt: 8 }), fo(0, -0.85 + bob(f, 1), 0)); break;
    case 'knee': add('alkS', opt(f, 1, { expr: f % 50 < 25 ? 'nervous' : 'stern', L: 'hold', R: 'hold', headTilt: -10, squash: q(0.02 * Math.sin(f * 0.4), 2) }), fo(0, -0.85 + bob(f, 1), 0), { roll: -0.08 }); break;
    case 'walk': { const k1 = M.back(ramp(f, S.a, at('walk', 0.4))), k2 = M.easeIn(ramp(f, at('walk', 0.55), at('walk', 0.72)));
      const y = -0.85 + 0.55 * k1 - 0.6 * k2; add('alkS', opt(f, 1, { expr: k2 > 0.2 ? 'nervous' : 'stern', L: k2 > 0.2 ? 'up' : 'hip', R: 'hold', squash: k2 >= 1 && f - at('walk', 0.72) < 6 ? 0.06 : 0 }), fo(0, y, 0), { roll: -0.25 * k2 + 0.1 * k1 * (1 - k2) }); break; }
    case 'whistle': add('alkS', opt(f, 1, { expr: 'nervous', L: 'hang', R: 'mouth', propR: 'whistle', squash: q(0.03 * Math.max(0, Math.sin(f * 0.6)), 2) }), fo(0, -0.85 + bob(f, 1), 0)); break;
    case 'village': {
      add('alkS', opt(f, 1, { expr: u < 0.5 ? 'nervous' : 'smile', L: 'hang', R: u > 0.5 ? 'wave' : 'mouth', propR: u > 0.5 ? null : 'whistle', look: 0.7 }), fo(0.55, -0.85, 0));
      const w1 = walk(f, S.a, 1.0, 0.5), w2 = walk(f, S.a + 7, 1.0, 0.5), w3 = walk(f, S.a + 4, 1.0, 0.5);
      add('vil1', opt(f, 5, { expr: 'shock', L: 'hang', R: 'holdUp', propR: 'lantern', walk: q(w1.phase, 2), look: -0.6 }), fo(lerp(1.4, 1.1, u), 0, lerp(12.5, 5.8, u)), { flip: true });
      add('vil2', opt(f, 6, { expr: 'nervous', L: 'holdUp', propL: 'lantern', R: 'point', walk: q(w2.phase, 2), look: -0.6 }), fo(lerp(-1.2, -0.9, u), 0, lerp(14.5, 7.2, u)), { flip: true });
      add('vil3', opt(f, 7, { expr: 'smile', L: 'wave', R: 'hang', walk: q(w3.phase, 2) }), fo(lerp(3.2, 2.6, u), 0, lerp(16, 9.5, u)), { flip: true });
      break; }
    case 'ask': { const turn = u > 0.35; add('alkB', opt(f, 1, { expr: turn ? 'grin' : 'smile', L: turn ? 'point' : 'hang', R: 'hip', look: turn ? -0.5 : 0.3 }), fo(-1.25, 0, 6.6)); break; }
    // ---- room ----
    case 'officers': {
      add('off1', opt(f, 2, { expr: 'stern', L: 'hip', R: 'point', look: 0.3 }), ir(-1.4, 0, -1.9));
      add('off2', opt(f, 3, { expr: 'think', L: 'chin', R: 'hang', look: 0.4 }), ir(0.9, 0, -2.0));
      add('off3', opt(f, 4, { expr: 'stern', L: 'cross', R: 'cross' }), ir(2.3, 0, -1.4));
      add('alkS', opt(f, 1, { expr: 'nervous', L: 'hang', R: 'hang', look: -0.6 }), ir(0.3, 0, 0.7), { flip: true }); break; }
    case 'impossible': {
      const shake = q(10 * Math.sin(f * 0.5), 0);
      add('off1', opt(f, 2, { expr: u < 0.5 ? 'stern' : 'laugh', L: 'hip', R: u < 0.5 ? 'point' : 'wave', headTilt: shake }), ir(-1.4, 0, -1.9));
      add('off2', opt(f, 3, { expr: 'laugh', L: 'hold', R: 'hang' }), ir(0.9, 0, -2.0));
      add('alkS', opt(f, 1, { expr: 'stern', L: 'hip', R: 'point', look: -0.6 }), ir(0.3, 0, 0.7), { flip: true }); break; }
    case 'true': {
      add('off1', opt(f, 2, { expr: 'shock', L: 'hang', R: 'hang' }), ir(-1.4, 0, -1.9));
      add('off2', opt(f, 3, { expr: 'shock', L: 'holdUp', propL: 'scrap', R: 'hang' }), ir(0.9, 0, -2.0));
      add('alkS', opt(f, 1, { expr: u < 0.4 ? 'smile' : 'smugsmile', L: 'cross', R: 'cross', look: 0.2 }), ir(0.3, 0, 0.7)); break; }
    case 'twist': { const k = ramp(f, at('twist', 0.2), at('twist', 0.7));
      add('off1', opt(f, 2, { expr: 'smile', L: 'hang', R: k < 0.6 ? 'holdUp' : 'point', propR: k < 0.6 ? 'cert' : null, walk: k < 1 && k > 0 ? q(walk(f, S.a, 0.6, 0.4).phase, 2) : null }), ir(lerp(-0.8, -0.2, k), 0, lerp(-1.6, -0.1, k)));
      add('alkS', opt(f, 1, { expr: k > 0.6 ? 'shock' : 'think', L: 'hang', R: k > 0.6 ? 'holdUp' : 'hang', propR: k > 0.6 ? 'cert' : null, look: -0.6 }), ir(0.5, 0, 0.7), { flip: true }); break; }
    case 'cert': break;
    case 'happened': add('alkS', opt(f, 1, { expr: u < 0.3 ? 'shock' : 'beam', L: 'up', R: 'holdUp', propR: 'cert', squash: q(0.02 * Math.sin(f * 0.5), 2) }), ir(0.9, 0, 1.0));
      add('off1', opt(f, 2, { expr: 'smile', L: 'hip', R: 'hang' }), ir(-0.6, 0, -0.6)); break;
    // ---- wreck ----
    case 'wreck': { const w = walk(f, S.a, 0.8, 0.5);
      add('off2', opt(f, 3, { expr: 'stern', L: 'hang', R: 'point', walk: q(w.phase, 2) }), wr(lerp(4.5, 2.8, u), -0.2, lerp(6.5, 4.6, u)), { ground: null });
      add('off3', opt(f, 4, { expr: 'think', L: 'chin', R: 'hang', walk: q(walk(f, S.a + 5, 0.8, 0.5).phase, 2) }), wr(lerp(-1, 0.2, u), -0.2, lerp(5.6, 4.0, u)), { ground: null }); break; }
    case 'there': { const k = M.back(ramp(f, at('there', 0.15), at('there', 0.45)));
      add('off2', opt(f, 3, { expr: k > 0.5 ? 'shock' : 'think', L: 'hang', R: k > 0.3 ? 'holdUp' : 'hold', propR: k > 0.3 ? 'scrap' : null, squash: k > 0 && k < 1 ? 0.03 : 0 }), wr(2.6, -0.2, 4.4));
      add('off3', opt(f, 4, { expr: 'shock', L: 'up', R: 'hang' }), wr(0.4, -0.2, 3.2)); break; }
    case 'burned': break;
  }
  return out;
};
export const fxAt = () => [];
