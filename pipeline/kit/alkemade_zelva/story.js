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
  ['hook', 'fall', 'push-in, slow tumble roll'], ['miles', 'fall', 'pull-out (wide, loneliness)'], ['nochute', 'fall', 'crash push-in'], ['lived', 'dawnsnow', 'crane down'],
  ['name', 'dusk', 'orbit (hero)'], ['gunner', 'night', 'push-in to the turret'], ['age', 'night', 'hold + handheld jitter'], ['march', 'night', 'orbit wide'],
  ['night', 'night', 'tracking along the wing'], ['home', 'night', 'crane down'], ['fighter', 'night', 'whip-in + tracking'], ['fire', 'night', 'push-in + impact shakes'],
  ['reach', 'fuselage', 'tracking'], ['flames', 'fuselage', 'crash push-in'], ['burn', 'turretFire', 'hold + jitter'], ['orjump', 'turretFire', 'push-in (POV)'],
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
  if (S.id === 'march') L.fogFar = 1100;
  if (S.id === 'ask') { L.az = 275; L.el = 9; }   // payoff: low sun behind him (backlit hero)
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
    case 'miles': return [-8.6 + 0.2 * u, -15.2 - 0.9 * u, 2];   // continues the hook (same cut)
    case 'dark': return [-11.4 - 1.5 * u, -1.6 - 22 * M.easeIn(u), 0.9 + u];
    case 'feet': return [-14, -40 - 30 * u, 2];
    case 'mph': return [-14, -95 - 60 * u, 2];
    case 'cold': return [-14, -170 - 15 * u, 2];
    case 'stars': return [-14, -185 - 12 * u, 2];   // continues 'cold' (same cut)
    case 'blackout': return [-14, -210 - 15 * u, 2];
  } return [-9, -14, 2]; };
const tumble = (f) => { const S = shotAt(f), t = f / 30;
  if (S.id === 'end') { const tt = (f - TOTAL) / 30; return 2.4 + 0.35 * Math.sin(tt * 1.3) + 0.25 * tt; }   // reaches the frame-0 pose
  if (S.id === 'hook' || S.id === 'miles' || S.id === 'nochute') return 2.4 + 0.35 * Math.sin(t * 1.3) + 0.25 * t;
  if (S.id === 'blackout') return 2.8 + 0.15 * Math.sin(t);
  return 2.2 + 1.1 * t; };
const addv = (a, b) => a.map((v, i) => v + b[i]);
const brC = (f) => { const S = shotAt(f), k = S.id === 'branches' ? U(S, f) : 0; return fo(lerp(-0.8, -0.2, k), lerp(11.5, 2.2, M.easeIn(k)), lerp(0.7, 0.1, k)); }; // falling through the hero pine

// ---------- cameras v3: the Zelva grammar (beomap-lab zelva-animated) + the centering rule ----------
// CUTS: 34 compositions, hard cuts on sentence starts (a new composition every ~2.7 s). Content (actors, world, light,
// sound cues) still runs on the 46 sentence beats above (PLAN), so every hit stays where the sound mix has it.
// Camera = HOLD, or HOLD -> ONE FAST MOVE (0.45-0.8 s, eased) -> HOLD. Every person shot looks AT the main person's head
// (camAt), placed at head height hy, and the lens never cuts the head. Sizes are frame heights in units of his scale:
// ECU 1.2 / CU 1.5 / MCU 1.9 / MS 2.6 / WS >= 5 (big caricature heads: the whole head always fits the 9:16 width).
const ECU = 1.2, CU = 1.5, MCU = 1.9, MS = 2.6;
const CUTLIST = ['hook', 'nochute', 'lived', 'name', 'gunner', 'march', 'night', 'fighter', 'reach', 'flames', 'burn', 'falls', 'dark', 'feet',
  'mph', 'cold', 'blackout', 'forest', 'pines', 'snow', 'eyes', 'bones', 'knee', 'walk', 'village', 'officers', 'impossible', 'wreck', 'there',
  'true', 'cert', 'happened', 'ask', 'end'];
export const CUTS = CUTLIST.map((id, i) => ({ id, a: F(TM[id]), b: i + 1 < CUTLIST.length ? F(TM[CUTLIST[i + 1]]) - 1 : TOTAL - 1 }));
export const cutAt = (f) => CUTS.find((S) => f >= S.a && f <= S.b) || CUTS[CUTS.length - 1];
const CA = Object.fromEntries(CUTS.map((S) => [S.id, S]));
const nrm = (a) => { const n = Math.hypot(...a) || 1; return a.map((v) => v / n); };
const TURH = [-10.78, 0.15, 0];                                   // his head in the turret
const fallsC = (f) => { const k = M.easeIn(ramp(f, at('falls', 0.35), SA.falls.b)); return [TUR[0] - 0.1 - 0.6 * k, TUR[1] - 0.15 - 3.2 * k * k, TUR[2] + 0.25 + 2.0 * k]; };
const forestC = (f) => { const k = U(SA.forest, f); return fo(0, lerp(26, 8, k), -2 + 0.5 * k); };
const pinesC = (f) => fo(-0.8, lerp(19, 11.5, U(SA.pines, f)), 0.7);
const snowC = (f) => { const k = ramp(f, SA.snow.a, at('snow', 0.32)); return fo(lerp(-0.4, 0, k), lerp(3.4, 0.32, M.easeIn(k)), 0); };
const headAt0 = (f) => (shotAt(f).id === 'pines' ? pinesC(f) : brC(f));
const sunkH = () => fo(0, 0.61, 0), roomH = () => ir(0.3, 1.46, 0.7);
// rawHead: head of the main person for shots whose cards do not depend on the camera (standing / walking people)
const NOT = { zrick() {} };
const rawHead = (f) => { const m = actorsAt(f, NOT).find((a) => a.main); return m ? [m.x, m.y + 1.46 * (m.s || 1), m.z] : [0, 0, 0]; };
const smoothA = (fn, f, S) => { let s = [0, 0, 0]; for (let i = -6; i <= 6; i += 2) { const g = clamp(f + i, S.a, S.b); s = addv(s, fn(g)); } return s.map((v) => v / 7); };
// one rig per cut: A = anchor (point or fn(f)), dir = camera direction from the anchor, H = frame height (x scale s),
// fov, hy = head height on screen, mv = { t (s, absolute), d (s), H/dir/fov/roll targets }. pos = fixed camera (look still AT him).
const R = {
  hook: { size: 'CU', ang: 'low', A: (f) => fallC(f), fol: 1, dir: [-2.2, -2.6, 3.6], H: CU, fov: 46, hy: 0.45, roll: -4, mv: { t: 1.32, d: 0.7, H: ECU, cell: 'hold 1.3 s -> fast push-in 0.7 s -> settle' } },
  nochute: { size: 'MS', ang: 'eye', A: (f) => fallC(f), fol: 1, dir: [4.8, 0.4, 5.2], H: MS, fov: 44, hy: 0.42 },
  lived: { size: 'MS', ang: 'low', A: sunkH, dir: [1.0, 0.05, 2.0], H: MS, fov: 44, hy: 0.42, mv: { tl: 0.5, t: 6.3, d: 0.45, H: MCU, cell: 'hold 0.4 s -> fast push-in 0.45 s ("lived") -> settle' } },
  name: { size: 'WS', ang: 'low', A: rawHead, fol: 1, dir: [-4.8, -0.6, 2.8], H: 6.0, fov: 40, hy: 0.42, mv: { tl: 0.35, t: 7.75, d: 0.5, H: 3.8, cell: 'truck with him -> fast push-in 0.5 s ("Alkemade") -> settle' } },
  gunner: { size: 'MS', ang: 'eye', s: 0.72, A: () => TURH, dir: [-1, 0.08, 0.12], H: MS, fov: 40, hy: 0.42, mv: { tl: 0.65, t: 11.3, d: 0.6, H: CU, cell: 'hold 2.3 s -> fast push-in 0.6 s ("21") -> settle' } },
  march: { size: 'WS', ang: 'eye', place: { pos: [14, 9, 26], look: [-2, -0.5, 0], fov: 44 }, mv: { tl: 0.7, t: 13.5, d: 0.8, pos: [7, 5, 15], cell: 'hold 0.7 s -> push-in 0.8 s to the bomber -> settle' } },
  night: { size: 'MCU', ang: 'eye', s: 0.72, A: () => TURH, dir: [-0.35, 0.12, 1], H: MCU, fov: 40, hy: 0.42, mv: { tl: 0.7, t: 16.1, d: 0.5, H: 1.35, cell: 'hold 0.9 s -> fast push-in 0.5 s ("Flying home") -> settle' } },
  fighter: { size: 'WS', ang: 'eye', place: { pos: [-36, 10, 15], look: [-8, 0, 4], fov: 44 } },
  reach: { size: 'MS', ang: 'eye', A: rawHead, fol: 1, dir: [1, 0.03, 0.4], H: MS, fov: 44, hy: 0.42, mv: { tl: 0.4, t: 22.5, d: 0.5, H: CU, cell: 'truck with him -> fast push-in 0.5 s ("parachute") -> settle' } },
  flames: { size: 'MS', ang: 'eye', A: rawHead, dir: [1, 0.05, 0.35], H: MS, fov: 44, hy: 0.42, mv: { t: 24.5, d: 0.55, H: CU, cell: 'hold 0.8 s -> fast push-in 0.55 s ("flames") -> settle' } },
  burn: { size: 'MCU', ang: 'eye', s: 0.72, A: () => TURH, dir: [-1, 0.05, -0.15], H: MCU, fov: 40, hy: 0.42, mv: { tl: 0.65, t: 26.95, d: 0.6, H: ECU, cell: 'hold 1.1 s -> fast push-in 0.6 s ("jump") -> settle' } },
  falls: { size: 'MS', ang: 'eye', s: 0.72, pos: [-13.6, -0.6, 5.6], fov: 36, hy: 0.45, mv: { t: 30.6, d: 0.8, pos: [-13.4, -2.8, 5.2], cell: 'hold 1.3 s -> fast pedestal down with his fall 0.8 s -> settle' } },
  dark: { size: 'WS', ang: 'low', s: 0.72, A: (f) => fallC(f), fol: 1, dir: [1.0, -0.6, 2.5], H: 9, fov: 44, hy: 0.45 },
  feet: { size: 'MS', ang: 'high', A: (f) => fallC(f), fol: 1, dir: [0.4, 1, 0.6], H: MS, fov: 48, hy: 0.45 },
  mph: { size: 'MS', ang: 'eye', A: (f) => fallC(f), fol: 1, dir: [3, 0.5, 4], H: MS, fov: 44, hy: 0.45 },
  cold: { aimN: 0, size: 'CU', ang: 'low', A: (f) => fallC(f), fol: 1, dir: [0.6, -1.5, 1.0], H: CU, fov: 44, hy: 0.5, mv: { t: 40.44, d: 0.8, roll: 140, cell: 'hold 1.5 s -> fast roll spin 0.8 s ("stars spinning") -> settle' } },
  blackout: { size: 'CU', ang: 'eye', A: (f) => fallC(f), fol: 1, dir: [2.3, 0.4, 3.1], H: CU, fov: 40, hy: 0.45, mv: { t: 42.3, d: 0.6, H: ECU, cell: 'hold 0.4 s -> push-in 0.6 s -> settle (fade)' } },
  forest: { size: 'WS', ang: 'top-down', s: 0.9, A: forestC, fol: 1, dir: [0.25, 1, 0.35], H: 7, fov: 50, hy: 0.45, cell: 'drop with him (truck down) to the forest' },
  pines: { size: 'MS', ang: 'low', pos: (f) => { const h = headAt0(f); return [h[0] + 2.4, Math.max(FO[1] + terrainH(2.6, 4.6) + 0.9, h[1] - 4.5), h[2] + 4.0]; }, fov: 40, hy: 0.45, cell: 'drop with him (pedestal down) through the branches' },
  snow: { size: 'WS', ang: 'eye', pos: addv(fo(0, 0.32, 0), [3.2, 2.2, 5.4]), fov: 44, hy: 0.45, mv: { tl: 0.55, t: 52.15, d: 0.6, pos: addv(fo(0, 0.32, 0), [1.5, 1.1, 2.6]), cell: 'hold through the landing -> fast push-in 0.6 s ("soft snow") -> settle' } },
  eyes: { size: 'CU', ang: 'high', A: () => fo(-0.45, 0.4, 0), dir: [0.8, 2.2, 1.4], H: CU, fov: 40, hy: 0.45, mv: { tl: 0.6, t: 54.45, d: 0.6, H: ECU, cell: 'hold 0.7 s -> fast push-in 0.6 s ("opens his eyes") -> settle' } },
  bones: { size: 'MS', ang: 'eye', A: sunkH, dir: [0.8, 0.15, 2], H: MS, fov: 44, hy: 0.42, mv: { tl: 0.4, t: 57.3, d: 0.4, H: MCU, cell: 'hold 0.6 s -> fast push-in 0.4 s ("broken bone") -> settle' } },
  knee: { size: 'MS', ang: 'eye', A: sunkH, dir: [-1.6, 0.2, 2], H: MS, fov: 44, hy: 0.42, mv: { tl: 0.65, t: 59.1, d: 0.7, H: CU, cell: 'hold 1.0 s -> push-in 0.7 s ("twisted knee") -> settle' } },
  walk: { size: 'WS', ang: 'eye', A: sunkH, dir: [1.0, 0.75, 2.0], H: 4.3, fov: 44, hy: 0.42, aimFix: 1, cell: 'locked-off hold: he tries to stand and falls back' },
  village: { size: 'WS', ang: 'eye', pos: fo(1.0, 1.35, 1.6), fov: 46, hy: 0.42, mv: { tl: 0.7, t: 65.5, d: 0.8, pos: fo(1.1, 1.35, 3.8), cell: 'hold 0.8 s (his POV) -> push-in 0.8 s toward them -> settle' } },
  officers: { size: 'MS', ang: 'eye', A: roomH, dir: [0.05, 0.05, 1], H: 1.7, fov: 40, hy: 0.42, mv: { tl: 0.4, t: 68.7, d: 0.6, H: 3.2, cell: 'hold 0.5 s -> fast pull-out 0.6 s to the officers -> settle' } },
  impossible: { size: 'CU', ang: 'low', A: () => ir(-1.4, 1.46, -1.9), dir: [0.15, -0.12, 1], H: 2.1, fov: 40, hy: 0.42, mv: { tl: 0.4, t: 72.1, d: 0.55, H: 1.3, cell: 'hold 1.2 s -> fast push-in 0.55 s ("Impossible") -> settle' } },
  wreck: { size: 'WS', ang: 'high', A: rawHead, fol: 1, dir: [1, 0.7, 1.4], H: 6, fov: 44, hy: 0.42, cell: 'truck with the officer walking to the wreck' },
  there: { size: 'MS', ang: 'eye', A: () => wr(2.6, 1.26, 4.4), dir: [0.6, 0.1, 1], H: MS, fov: 44, hy: 0.42, mv: { tl: 0.6, t: 78.05, d: 0.6, H: 1.25, cell: 'hold 1.5 s -> fast push-in 0.6 s ("what is left of his parachute") -> settle' } },
  true: { size: 'MS', ang: 'eye', A: roomH, dir: [0.3, 0.05, 1], H: MS, fov: 40, hy: 0.42, mv: { tl: 0.6, t: 81.45, d: 0.6, H: 1.6, cell: 'hold 0.8 s -> fast push-in 0.6 s ("true") -> settle' } },
  cert: { size: 'CU', ang: 'high', place: { pos: ir(0.35, 1.55, -0.5), look: ir(0.35, 0.85, -0.66), fov: 40 }, cell: 'one long hold on the certificate' },
  happened: { size: 'ECU', ang: 'eye', A: () => ir(-0.6, 1.46, -0.6), dir: [0.25, 0.05, 1], H: 2.0, fov: 40, hy: 0.45, mv: { tl: 0.4, t: 86.55, d: 0.45, H: 1.3, cell: 'hold 0.6 s -> fast push-in 0.45 s to the reaction ECU ("really happened") -> settle' } },
  ask: { size: 'WS', ang: 'low', A: () => fo(-1.25, 1.46, 6.6), dir: [-0.45, 0.0, 1], H: 5.5, fov: 40, hy: 0.42, mv: { tl: 0.7, t: 89.4, d: 0.7, H: 7.5, cell: 'hold 1.8 s -> short pull-out 0.7 s -> settle' } },
  end: { size: 'CU', ang: 'low', A: (f) => fallC(f), fol: 1, dir: [-2.2, -2.6, 3.6], H: CU, fov: 46, hy: 0.45, roll: -4, cell: 'hold on the hook framing (loop)' },
};
export const RIG = R;
export const cellOf = (id) => R[id].mv ? R[id].mv.cell : (R[id].cell || 'hold');
// impact shakes (frames)
const KICKS = () => [
  { f: at('fire', 0.08), a: 0.06 }, { f: at('fire', 0.45), a: 0.05 }, { f: at('fighter', 0.5), a: 0.03 },
  { f: at('falls', 0.35), a: 0.05 }, { f: at('branches', 0.3), a: 0.04 }, { f: at('branches', 0.6), a: 0.05 }, { f: at('snow', 0.32), a: 0.08 },
];
export const WHIP_IN = [];   // hard cuts only (no pair of shots moves the same way at a join)
export const whipFrames = () => [];
let KK = null;
const sm = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const camBase = (f) => {
  const S = cutAt(f), r = R[S.id], ts = f / 30;
  // the move: (1 - tl) of it in the fast eased burst (d s), then the rest as a slow, even settle-creep (tl, about 0.7 px/frame at
  // 270 px wide, up to T = 2.5 s, eased out at the very end) and a hold to the cut. Hold -> ONE fast move -> settle -> hold, never a drift.
  const mv = r.mv || {}, avail = r.mv ? (S.b + 1) / 30 - (mv.t + 0.6 * mv.d) - 0.15 : 0, T = Math.min(mv.T ?? 2.5, avail), tl = T > 0.3 ? (mv.tl ?? 0.3) : 0;
  const u = clamp((ts - mv.t - 0.6 * mv.d) / Math.max(T, 0.01)), creep = u < 0.8 ? u : 0.8 + 0.2 * (1 - (1 - (u - 0.8) / 0.2) ** 2);
  const k = !r.mv ? 0 : (1 - tl) * sm((ts - mv.t) / mv.d) + tl * creep;
  let c;
  if (r.place) c = { pos: mv.pos ? lerp3(r.place.pos, mv.pos, k) : r.place.pos, look: r.place.look, fov: r.place.fov };
  else if (r.pos) { let P = typeof r.pos === 'function' ? r.pos(f) : r.pos; if (mv.pos) P = lerp3(P, mv.pos, k); c = { pos: P, look: P, fov: r.fov }; }
  else {
    const A = typeof r.A === 'function' ? (r.fol ? smoothA(r.A, f, S) : r.A(S.a)) : r.A;
    const s = r.s || 1, H = Math.exp(lerp(Math.log(r.H), Math.log(mv.H ?? r.H), k)) * s, fov = lerp(r.fov, mv.fov ?? r.fov, k);
    const d = H / (2 * Math.tan(fov / 2 * Math.PI / 180)), dir = nrm(lerp3(nrm(r.dir), nrm(mv.dir ?? r.dir), k));
    c = { pos: addv(A, dir.map((v) => v * d)), look: A, fov };
  }
  c.roll = (r.roll || 0) + lerp(0, mv.roll || 0, k);
  if (Math.abs(c.pos[0] - FO[0]) < 400) { const g = FO[1] + terrainH(c.pos[0] - FO[0], c.pos[2] - FO[2]) + 0.35; if (c.pos[1] < g) c.pos = [c.pos[0], g, c.pos[2]]; }
  const jit = 0.0003 * Math.max(0.5, dist(c.pos, c.look === c.pos ? c.pos.map((v, i) => v + 1) : c.look));   // tiny handheld life, scaled to the framing (flowcheck must still read holds as "not moving")
  c.pos = [c.pos[0] + jit * Math.sin(f * 1.05) * Math.sin(f * 0.31), c.pos[1] + jit * Math.sin(f * 0.93 + 1), c.pos[2] + jit * 0.6 * Math.sin(f * 1.21 + 2)];
  c.roll += 0.5 * Math.sin(f * 0.045);
  return c;
};
// the main person's head in world space (card feet + the card's up axis x 1.46 m x scale), as drawActors places it
export const headAt = (f) => {
  const m = actorsAt(f, NOT).find((a) => a.main); if (!m) return null;
  const C = camBase(f).pos, yaw = Math.atan2(C[0] - m.x, C[2] - m.z) + (m.yaw || 0), r = m.roll || 0, p = m.pitch || 0, s = m.s || 1;
  const ux = -Math.sin(r), uy = Math.cos(r) * Math.cos(p), uz = Math.cos(r) * Math.sin(p);
  const up = [ux * Math.cos(yaw) + uz * Math.sin(yaw), uy, -ux * Math.sin(yaw) + uz * Math.cos(yaw)];
  return { head: [m.x + up[0] * 1.46 * s, m.y + up[1] * 1.46 * s, m.z + up[2] * 1.46 * s], s, who: m.who };
};
// the aim: the head averaged over a symmetric window (<= +-6 frames, inside the cut, same person), so a quick pose change
// (sitting up, lying back) is followed smoothly instead of snapping the camera; even motion (a fall) is followed exactly
// aimFix: a locked-off hold aimed at his mean head over the whole cut (he moves inside the frame; centercheck still applies)
const aimHead = (f, S) => {
  const h0 = headAt(f); if (!h0) return null;
  const n = R[S.id].aimFix ? Math.max(f - S.a, S.b - f) : Math.min(R[S.id].aimN ?? 6, f - S.a, S.b - f), acc = [0, 0, 0]; let k = 0;
  for (let g = Math.max(S.a, f - n); g <= Math.min(S.b, f + n); g++) { const h = g === f ? h0 : headAt(g); if (!h || h.who !== h0.who) continue; acc[0] += h.head[0]; acc[1] += h.head[1]; acc[2] += h.head[2]; k++; }
  return { head: acc.map((v) => v / k), s: h0.s, who: h0.who };
};
export const camAt = (f) => {
  const S = cutAt(f), r = R[S.id], c = camBase(f), H = r.place ? null : aimHead(f, S);
  if (H) {   // CHANNEL RULE: the person is always in the centre: aim at the head, head at height hy, whole head in the lens
    const v = [H.head[0] - c.pos[0], H.head[1] - c.pos[1], H.head[2] - c.pos[2]], d = Math.hypot(...v), fw = v.map((x) => x / d);
    const rt = nrm([-fw[2], 0, fw[0]]), up = [rt[1] * fw[2] - rt[2] * fw[1], rt[2] * fw[0] - rt[0] * fw[2], rt[0] * fw[1] - rt[1] * fw[0]];
    c.fov = Math.max(c.fov, 2 * Math.atan(0.34 * H.s / (d * 0.5625 * 0.92)) * 180 / Math.PI);
    const o = (0.5 - (r.hy ?? 0.45)) * 2 * d * Math.tan(c.fov / 2 * Math.PI / 180);
    c.look = H.head.map((x, i) => x - up[i] * o);
  }
  const d0 = dist(c.pos, c.look);
  for (const k of (KK || (KK = KICKS()))) { const d = f - k.f; if (d >= 0 && d < 7) { const s = (d % 2 ? -1 : 1) * k.a * (1 - d / 7); c.look = [c.look[0], c.look[1] + s * 0.15 * d0, c.look[2] + s * 0.1 * d0]; c.roll += s * 40; } }
  c.flash = 0;
  if (oldAt(f) === 'fire') { const d = f - at('fire', 0.08); if (d >= 0 && d < 6) c.flash = 0.5 * (1 - d / 6); }
  if (S.id === 'snow') { const d = f - at('snow', 0.32); if (d >= 0 && d < 5) c.flash = 0.3 * (1 - d / 5); }
  return c;
};
const oldAt = (f) => shotAt(f).id;

// ---------- lens ----------
const dist = (a, b2) => Math.hypot(a[0] - b2[0], a[1] - b2[1], a[2] - b2[2]);
export const dofAt = (f) => {
  const S = cutAt(f), C = camAt(f), d = dist(C.pos, C.look);
  const strong = { hook: 8, nochute: 6, gunner: 8, night: 8, reach: 6, flames: 9, burn: 10, cold: 9, blackout: 12, eyes: 12, bones: 8, knee: 8, walk: 6,
    officers: 6, impossible: 9, there: 7, true: 8, cert: 8, happened: 10, lived: 6, ask: 6 };
  return { focus: d, cinf: strong[S.id] ?? 3, near: 1 };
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
  const bx = BOMBX(f); W.bomber = { x: bx, y: 0, roll: 0.02 * Math.sin(t * 0.7), pitch: 0.01 * Math.sin(t * 0.5), bars: !['gunner', 'age', 'night', 'home', 'burn', 'orjump', 'chooses', 'falls'].includes(S.id) };
  const burning = ['hook', 'miles', 'nochute', 'fire', 'burn', 'orjump', 'chooses', 'falls', 'dark', 'end'].includes(S.id) || (['feet', 'stars'].includes(S.id));
  if (burning) { const k = S.id === 'fire' ? M.easeOut(ramp(f, at('fire', 0.06), at('fire', 0.5))) : 1; if (k > 0) W.flames.push(...BFIRE(bx, k)); W.fire = { pos: [bx - 2, 0.5, 3], i: 6 * k, d: 30 }; W.smokeCol = '#26202a'; }
  if (['burn', 'chooses', 'orjump', 'age'].includes(S.id)) { W.fire2 = { pos: [-9.4, 0.5, 0.6], i: S.id === 'age' ? 0 : 3 }; if (S.id !== 'age') W.flames.push({ p: [-9.3, -0.2, 0.0], s: 0.5, n: 6, spread: 0.4, h: 0.6, smoke: false }); }
  if (S.id === 'falls' || S.id === 'chooses') W.bomber.turret = S.id === 'falls' ? -Math.PI / 2 * M.smooth(ramp(f, S.a, at('falls', 0.3))) : -0.25 * M.smooth(ramp(f, at('chooses', 0.6), S.b));
  if (S.id === 'dark') W.bomber.turret = -Math.PI / 2;
  // night fighter pass with muzzle flashes + tracers
  if (S.id === 'fighter') { const k = M.smooth(u); const p = [lerp(-70, -24, k), lerp(26, 7, k), lerp(26, 9, k)];
    W.fighter = { pos: p, yaw: -0.35, pitch: -0.28, roll: 0.2, flash: u > 0.35 && (f % 4 < 2) };
    if (u > 0.35) W.tracers = [{ a: [p[0] + 6, p[1] - 1.4, p[2] - 0.6], b: [-3, 0.2, 2.5], n: 6, k: (t * 2.2) % 1 }]; }
  if (S.id === 'fire') { const k = M.smooth(u); W.fighter = { pos: [lerp(-24, 30, u), lerp(7, -6, u), lerp(9, 26, u)], yaw: lerp(-0.35, -0.5, k), pitch: lerp(-0.28, 0.2, k), roll: lerp(0.2, -0.4, k) }; }   // continues the pass (same cut)
  // fuselage interior fire + the burning parachute pack
  if (S.id === 'reach' || S.id === 'flames') {
    const pk = S.id === 'flames' ? M.easeOut(ramp(f, S.a, at('flames', 0.4))) : 0.25 + 0.2 * u;
    W.flames.push({ p: fu(-3.6, 0.85, -0.8), s: 0.35 + 0.45 * pk, n: 9, spread: 0.45, h: 0.8, rate: 2.0 });
    W.flames.push({ p: fu(-5.0, 0.05, 0.2), s: 0.6, n: 8, spread: 0.9, h: 0.7 }, { p: fu(-2.2, 0.05, -0.6), s: 0.45, n: 6, spread: 0.6, h: 0.6 });
    W.fire = { pos: fu(-3.6, 1.2, -0.3), i: 4.5, d: 9 }; W.fire2 = { pos: fu(-5, 0.6, 0.3), i: 2.5 }; W.packBurn = S.id === 'flames' ? pk : 0; W.smokeCol = '#2a2426'; W.smokeO = 0.35; }
  // falling: wind streaks, clouds rushing up
  if (['feet', 'mph', 'cold', 'stars', 'blackout', 'hook', 'miles', 'nochute', 'end'].includes(S.id)) W.streaks = { c: fallC(f), v: ['feet', 'cold', 'stars'].includes(S.id) ? 60 : 40, n: S.id === 'mph' ? 160 : 110 };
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
const card = (T, who, opts, pos, extra = {}) => ({ who, key: who + JSON.stringify(opts), draw: (p) => { const gg = p.g; gg.save(); gg.translate(300, 975); gg.scale(SC, SC); T.zrick(gg, CH[who], opts); gg.restore(); }, x: pos[0], y: pos[1], z: pos[2], ...extra });
const opt = (f, seed, o = {}) => { const I = idle(f, seed); return { blink: blinkAt(f, seed), headTilt: q(I.headTilt + (o.headTilt || 0), 1), ...o }; };
const bob = (f, seed, k = 1) => idle(f, seed).bob * k * 6;
// feet position for a card whose body centre is c, rotated by roll, seen from the camera (rotation about the body, not the feet)
const spun = (f, c, roll, s = 1, h = 1.0) => { const C = camBase(f).pos, yaw = Math.atan2(C[0] - c[0], C[2] - c[2]); const up = [-Math.sin(roll) * Math.cos(yaw), Math.cos(roll), Math.sin(roll) * Math.sin(yaw)]; return [c[0] - up[0] * h * s, c[1] - up[1] * h * s, c[2] - up[2] * h * s]; };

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
    case 'burn': case 'orjump': inTurret({ expr: 'nervous', L: 'hold', R: 'hold', look: q(-0.8 + 0.4 * Math.sin(f * 0.12), 1) }); break;
    case 'chooses': inTurret({ expr: u < 0.45 ? 'stern' : 'think', L: 'hold', R: 'hold', look: u < 0.45 ? 0 : 0.6, headTilt: u > 0.45 ? q(-6 * Math.sin((u - 0.45) * 14), 1) : 0 }); break;
    case 'night': case 'home': inTurret({ expr: S.id === 'home' ? 'smile' : 'neutral', L: 'hold', R: 'hold', look: S.id === 'home' ? 0.4 : 0 }, { tint: '#9aa8d0' }); break;
    case 'falls': { const k = M.easeIn(ramp(f, at('falls', 0.35), S.b)); const c = fallsC(f); const r = lerp(0, 1.9, k);
      add('alk', opt(f, 1, { expr: k > 0.05 ? 'shock' : 'stern', L: k > 0.1 ? 'up' : 'hold', R: k > 0.1 ? 'up' : 'hold' }), spun(f, c, r, 0.72), { s: 0.72, roll: r, shadow: false }); break; }
    case 'dark': { const c = fallC(f), r = 1.9 + 2.0 * u; add('alk', opt(f, 1, { expr: 'shock', L: 'up', R: 'up' }), spun(f, c, r, 0.72), { s: 0.72, roll: r, shadow: false }); break; }
    case 'reach': { const x = lerp(-1.6, -2.85, M.smooth(ramp(f, S.a, at('reach', 0.75)))); const w = walk(f, S.a, 0.7, 0.45);
      add('alk', opt(f, 1, { expr: 'nervous', L: 'hang', R: { a: 'hang', b: 'point', t: q(ramp(f, at('reach', 0.4), at('reach', 0.85)), 2) }, walk: u < 0.75 ? q(w.phase, 2) : null, look: -0.8 }), fu(x, 0.0, -0.25), { flip: true, ground: FU[1] }); break; }
    case 'flames': { const k = ramp(f, S.a, at('flames', 0.3));
      add('alk', opt(f, 1, { expr: k < 0.5 ? 'nervous' : 'shock', L: 'up', R: k < 0.5 ? 'point' : 'up', squash: f - at('flames', 0.3) < 6 && f > at('flames', 0.3) ? 0.05 : 0, look: -0.8 }), fu(-2.9 + 0.25 * k, 0, -0.25), { flip: true, ground: FU[1] }); break; }
    // ---- snow ----
    case 'forest': { const k = u; const c = forestC(f); add('alk', opt(f, 1, { expr: 'sleepy', L: 'up', R: 'up' }), c, { pitch: -Math.PI / 2 + 0.2, roll: 0.6 + k, s: 0.9, shadow: false }); break; }
    case 'pines': { const c = pinesC(f), r = lerp(1.6, 2.4, u); add('alk', opt(f, 1, { expr: 'sleepy', L: 'up', R: 'up' }), spun(f, c, r), { roll: r, shadow: false }); break; }
    case 'branches': { const k = u, c = brC(f), r = 2.4 + 1.6 * k;
      add('alk', opt(f, 1, { expr: 'sleepy', L: 'up', R: 'hang' }), spun(f, c, r), { roll: r, shadow: false }); break; }
    case 'snow': { const k = ramp(f, S.a, at('snow', 0.32)); const y = lerp(3.4, 0.32, M.easeIn(k)); const r = lerp(3.6, Math.PI / 2 + 0.05, k);
      const c = fo(lerp(-0.4, 0, k), y, 0); add('alk', opt(f, 1, { expr: 'sleepy', L: 'up', R: 'hang', squash: k >= 1 && f - at('snow', 0.32) < 5 ? 0.06 : 0 }), spun(f, c, r), { roll: r, shadow: false }); break; }
    case 'eyes': { const c = fo(0, 0.32, 0), r = Math.PI / 2 + 0.08; add('alkS', opt(f, 1, { expr: u < 0.35 ? 'sleepy' : u < 0.6 ? 'neutral' : 'shock', L: 'hang', R: u > 0.6 ? 'up' : 'hang', look: q(u > 0.35 ? 0.5 * Math.sin(f * 0.15) : 0, 1) }), spun(f, c, r), { roll: r, shadow: false }); break; }
    case 'alive': { const c = fo(0, 0.32, 0), r = Math.PI / 2 + 0.08; add('alkS', opt(f, 1, { expr: 'beam', L: 'up', R: 'up' }), spun(f, c, r), { roll: r, shadow: false }); break; }
    case 'lived': add('alkS', opt(f, 1, { expr: 'beam', L: 'up', R: 'wave', headTilt: 5 }), fo(0, -0.85 + bob(f, 1), 0), { roll: 0.05 * Math.sin(t * 2) }); break;
    case 'bones': add('alkS', opt(f, 1, { expr: 'think', L: { a: 'hold', b: 'holdUp', t: q(0.5 + 0.5 * Math.sin(f * 0.12), 1) }, R: 'holdUp', look: q(0.4 * Math.sin(f * 0.08), 1), headTilt: 8 }), fo(0, -0.85 + bob(f, 1), 0)); break;
    case 'knee': add('alkS', opt(f, 1, { expr: f % 50 < 25 ? 'nervous' : 'stern', L: 'hold', R: 'hold', headTilt: -10, squash: q(0.02 * Math.sin(f * 0.4), 2) }), fo(0, -0.85 + bob(f, 1), 0), { roll: -0.08 }); break;
    case 'walk': { const k1 = M.back(ramp(f, S.a, at('walk', 0.4))), k2 = M.easeIn(ramp(f, at('walk', 0.55), at('walk', 0.72)));
      const y = -0.85 + 0.55 * k1 - 0.6 * k2; add('alkS', opt(f, 1, { expr: k2 > 0.2 ? 'nervous' : 'stern', L: k2 > 0.2 ? 'up' : 'hip', R: 'hold', squash: k2 >= 1 && f - at('walk', 0.72) < 6 ? 0.06 : 0 }), fo(0, y, 0), { roll: -0.25 * k2 + 0.1 * k1 * (1 - k2) }); break; }
    case 'whistle': { const k = M.smooth(ramp(f, S.a, S.a + 10));   // eases out of the end of 'walk' (same cut)
      add('alkS', opt(f, 1, { expr: 'nervous', L: 'hang', R: 'mouth', propR: 'whistle', squash: q(0.03 * Math.max(0, Math.sin(f * 0.6)), 2) }), fo(0, lerp(-0.9, -0.85 + bob(f, 1), k), 0), { roll: lerp(-0.25, 0, k) }); break; }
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
      add('off1', opt(f, 2, { expr: 'smile', L: 'hang', R: k < 0.6 ? 'holdUp' : 'point', propR: k < 0.6 ? 'cert' : null, walk: k < 1 && k > 0 ? q(walk(f, S.a, 0.6, 0.4).phase, 2) : null }), ir(lerp(-1.4, -0.2, k), 0, lerp(-1.9, -0.1, k)));
      add('off2', opt(f, 3, { expr: 'shock', L: 'holdUp', propL: 'scrap', R: 'hang' }), ir(0.9, 0, -2.0));
      add('alkS', opt(f, 1, { expr: k > 0.6 ? 'shock' : 'think', L: 'hang', R: k > 0.6 ? 'holdUp' : 'hang', propR: k > 0.6 ? 'cert' : null, look: -0.6 }), ir(0.3, 0, 0.7)); break; }
    case 'cert': break;
    case 'happened': add('alkS', opt(f, 1, { expr: u < 0.3 ? 'shock' : 'beam', L: 'up', R: 'holdUp', propR: 'cert', squash: q(0.02 * Math.sin(f * 0.5), 2) }), ir(0.9, 0, 1.0));
      add('off1', opt(f, 2, { expr: u < 0.35 ? 'shock' : 'smile', L: 'hip', R: 'hang', look: 0.4 }), ir(-0.6, 0, -0.6)); break;
    // ---- wreck ----
    case 'wreck': { const w = walk(f, S.a, 0.8, 0.5);
      add('off2', opt(f, 3, { expr: 'stern', L: 'hang', R: 'point', walk: q(w.phase, 2) }), wr(lerp(4.5, 2.8, u), -0.2, lerp(6.5, 4.6, u)), { ground: null });
      add('off3', opt(f, 4, { expr: 'think', L: 'chin', R: 'hang', walk: q(walk(f, S.a + 5, 0.8, 0.5).phase, 2) }), wr(lerp(-1, 0.2, u), -0.2, lerp(5.6, 4.0, u)), { ground: null }); break; }
    case 'there': { const k = M.back(ramp(f, at('there', 0.15), at('there', 0.45)));
      add('off2', opt(f, 3, { expr: k > 0.5 ? 'shock' : 'think', L: 'hang', R: k > 0.3 ? 'holdUp' : 'hold', propR: k > 0.3 ? 'scrap' : null, squash: k > 0 && k < 1 ? 0.03 : 0 }), wr(2.6, -0.2, 4.4));
      add('off3', opt(f, 4, { expr: 'shock', L: 'up', R: 'hang' }), wr(0.4, -0.2, 3.2)); break; }
    case 'burned': add('off2', opt(f, 3, { expr: 'shock', L: 'hang', R: 'holdUp', propR: 'scrap' }), wr(2.6, -0.2, 4.4));
      add('off3', opt(f, 4, { expr: 'shock', L: 'up', R: 'hang' }), wr(0.4, -0.2, 3.2)); break;
  }
  const mw = MAINWHO[S.id], m = (mw && out.find((a) => a.who === mw)) || out[0]; if (m) m.main = true;
  return out;
};
const MAINWHO = { officers: 'alkS', true: 'alkS', twist: 'alkS', impossible: 'off1', there: 'off2', burned: 'off2', wreck: 'off2', village: 'vil1', happened: 'off1' };
export const fxAt = () => [];
