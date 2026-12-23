// Number 2 of The Five - "The sea": an invented short story, 43 s. Every shot keys on a word number of the voice (times.js: WD).
// One table (PLAN) holds everything about a shot: when, who is the main person, the camera, the sea level and who stands or runs where.
// The sea only ever comes in: LVL rises from shot to shot; nobody is ever near it when it does.
import { M, idle, blinkAt, q, clamp, lerp, ramp } from './motion.js';
import { WD, WHO, VDUR } from './times.js';
import { CHX, SIZE } from './chx.js';
import { DU, dims } from './rig.js';
import { prof, slope, front, BOAT, STEP } from './geo.js';
export const FPS = 30, TOTAL = Math.round(VDUR * 30);
const RAD = Math.PI / 180, w = (i) => WD[i][0], F = (t) => Math.round(t * 30), R0 = Math.round;
const smo = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, step = (t, t0, d) => M.smooth((t - t0) / d);

// ---------- poses ----------
const BAGA = { k: [108, 100], h: [122, 158] };
const BASE = {   // standing about, happy
  hero: () => ({ expr: 'smile' }), boy: () => ({ expr: 'smile' }), red: () => ({ expr: 'neutral' }),
  lady: () => ({ expr: 'smile', L: BAGA, R: BAGA, propL: 'bagA', propR: 'bagB' }),
  old: () => ({ expr: 'stern', R: { k: [104, 108], h: [100, 168] }, propR: 'cane' }), kid: () => ({ expr: 'shock' }) };
const CANE = { R: { k: [104, 108], h: [100, 168] }, propR: 'cane' };
const NOBAG = { propL: null, propR: null };
const cyc = (f, k, off) => ((f * k + off) % 1 + 1) % 1;
// running at the camera: knees up, a hop per step, arms: pump | up (fists in the air) | bags (they swing) | grab (hands reach forward)
const run = (f, off = 0, arms = 'pump', k = 0.095) => { const p = q(cyc(f, k, off), 1), s = Math.sin(2 * Math.PI * p), a = (x) => R0(x / 6) * 6; const kid = arms === 'kid';
  const A = { pump: { L: { k: [112, 104], h: [84, a(74 - 46 * s)] }, R: { k: [112, 104], h: [84, a(74 + 46 * s)] } }, kid: { L: { k: [92, 70], h: [70, a(44 - 34 * s)] }, R: { k: [92, 70], h: [70, a(44 + 34 * s)] } },
    up: { L: { k: [122, 26], h: [a(136 + 8 * s), a(-58 - 14 * s)] }, R: { k: [122, 26], h: [a(136 - 8 * s), a(-58 + 14 * s)] } }, grab: { L: { k: [126, 60], h: [a(150 + 8 * s), a(6 - 18 * s)] }, R: { k: [126, 60], h: [a(150 - 8 * s), a(6 + 18 * s)] } },
    bags: { L: { k: [112, 92], h: [a(128 + 10 * s), a(142 - 26 * s)] }, R: { k: [112, 92], h: [a(128 - 10 * s), a(142 + 26 * s)] }, propL: 'bagA', propR: 'bagB' } }[arms]; void kid;
  return { ...A, walk: p, run: 1, lift: 0.085 * Math.abs(Math.sin(2 * Math.PI * cyc(f, k, off))), roll: 0.045 * Math.sin(2 * Math.PI * cyc(f, k, off)), headTilt: R0(3 * s), blink: 0 }; };
const hop = (f, off = 0, k = 0.05, h = 0.12) => ({ lift: h * Math.abs(Math.sin(Math.PI * (f * k * 2 + off))) });
const CHEER = (f, o = 0) => { const s = R0(Math.sin(f * 0.6 + o) * 2) * 5; return { expr: 'cheer', L: { k: [122, 26], h: [136 + s, -64] }, R: { k: [122, 26], h: [136 - s, -64] } }; };
const LAUGH = (f, o = 0) => ({ expr: 'laugh', headTilt: R0(5 * Math.sin(f * 0.45 + o)), lift: 0.03 * Math.abs(Math.sin(f * 0.5 + o)) });
const at = (x, z, o = {}) => ({ x, z, ...o });
const back = { back: 1 };
// a crowd: [who, x, z offset, phase, arms, expr]
const MOB = [['e1', -1.05, -5.6, 0.1, 'up', 'angry'], ['e2', 0.75, -5.9, 0.45, 'grab', 'angry'], ['e6', -0.1, -5.2, 0.7, 'up', 'cheer'], ['e3', 1.75, -7.0, 0.3, 'up', 'angry'], ['e4', -2.0, -7.2, 0.6, 'pump', 'angry'], ['e5', 0.0, -7.6, 0.2, 'up', 'angry'], ['e7', -0.95, -8.6, 0.85, 'pump', 'shock'], ['e8', 1.1, -8.8, 0.5, 'up', 'angry']];
const mob = (f, z, n = 8, kx = 1) => Object.fromEntries(MOB.slice(0, n).map(([k, x, dz, p, a, e]) => [k, at(x * kx, z + dz, { ...run(f, p, k === 'e6' && a === 'pump' ? 'kid' : a), expr: e, look: 0 })]));
const five = (f, z) => ({ old: at(0, z, { ...run(f, 0, 'bags', 0.1), expr: 'gulp', look: 0 }), lady: at(0.82, z - 1.7, { ...run(f, 0.3, 'grab'), ...NOBAG, expr: 'angry', look: -0.6 }), hero: at(-0.86, z - 2.5, { ...run(f, 0.6, 'up'), expr: 'angry', look: 0.6 }), boy: at(0.35, z - 3.6, { ...run(f, 0.15, 'kid', 0.11), expr: 'cheer' }), red: at(-1.75, z - 4.2, { ...run(f, 0.8), expr: 'neutral' }) });

// ---------- shots ----------
// cam: around a face A/B = [az, el, dist, fov, face x, face y]; fixed a/b = [pos, look, fov]. az 0 = seen from the land with the sea behind, 180 = from the sea.
// t = when the fast part of the move starts, df = how long, dr = share of the slow drift. lvl = sea level, bore = height of the white head of the water
const T0 = (i, d = 0.06) => w(i) - d, LOW = -3.3;
const GRAB = w(54) + 0.12, GIVE = w(95) + 0.1, POINT = w(106) - 0.02;
const PLAN = [
  { id: 'hook', t: 0, size: 'WS', note: 'wet sand where the sea was, dry pier, stranded boat, everybody running in', main: 'hero', lvl: LOW, ink: 160,
    cam: { a: [[0.3, 2.35, -1.5], [0.05, -0.35, -12], 52], b: [[0.0, 2.1, -2.35], [-0.05, -0.3, -12], 52], t: w(2), df: 0.6, dr: 0.4 },
    sc: (f, u, t) => ({ hero: at(0.05, -5.7 - 0.4 * t, { ...CHEER(f), ...hop(f, 0, 0.055, 0.14), walk: q(cyc(f, 0.09, 0), 1) }), boy: at(-0.92, -6.7 - 3.0 * t, { ...run(f, 0.2, 'kid', 0.11), ...back }), red: at(1.25, -8.0 - 2.4 * t, { ...run(f, 0.7), ...back }), lady: at(1.0, -11.4 - 2 * t, { ...run(f, 0.4, 'bags'), ...back }), e1: at(0.0, -14 - 3 * t, { ...run(f, 0.1, 'up'), ...back }), e2: at(2.3, -14.5 - 3 * t, { ...run(f, 0.5, 'up'), ...back }), e3: at(3.2, -19 - 2.5 * t, { ...run(f, 0.3), ...back }), e6: at(1.4, -18 - 3 * t, { ...run(f, 0.8, 'up'), ...back }), e8: at(-0.4, -23 - 3 * t, { ...run(f, 0.6), ...back }) }) },
  { id: 'runin', t: T0(4), size: 'WS', note: 'seen from the sea bed: they run at us, beach, town and hill behind', main: 'hero', lvl: LOW, ink: 120,
    cam: { A: [170, 9, 5.0, 52, 0, 0.36], B: [184, 7, 4.2, 52, 0, 0.36], t: w(6), df: 0.5, dr: 0.45, track: 1 },
    sc: (f, u) => { const z = lerp(-3.5, -8.5, u); return { hero: at(0, z, { ...run(f, 0, 'up'), expr: 'cheer' }), boy: at(0.95, z + 0.9, { ...run(f, 0.3, 'kid', 0.11), expr: 'cheer' }), red: at(-1.15, z + 1.5, { ...run(f, 0.6), expr: 'smile' }), lady: at(-0.35, z + 3.2, { ...run(f, 0.2, 'bags'), expr: 'cheer' }), e1: at(1.5, z + 3.4, { ...run(f, 0.8, 'up'), expr: 'cheer' }), e2: at(0.75, z + 4.6, { ...run(f, 0.1, 'up'), expr: 'cheer' }), e4: at(-1.9, z + 4.2, { ...run(f, 0.5), expr: 'cheer' }), e6: at(-1.1, z + 5.4, { ...run(f, 0.4, 'up'), expr: 'cheer' }) }; } },
  { id: 'fish', t: T0(8), size: 'MS', note: 'fish flop on the sand at his feet', main: 'hero', lvl: LOW, ink: 60,
    cam: { A: [-10, 8, 4.3, 50, 0, 0.32], B: [4, 13, 3.6, 50, 0, 0.32], t: w(10) - 0.1, df: 0.45, dr: 0.4 },
    sc: (f) => ({ hero: at(0, -8.7, { expr: 'cheer', L: { k: [110, 104], h: [104, 176] }, R: { k: [110, 104], h: [104, 176] }, up: -0.8, headTilt: R0(4 * Math.sin(f * 0.3)), ...hop(f, 0, 0.04, 0.05) }), boy: at(0.88, -9.8, { expr: 'laugh', L: { k: [84, 70], h: [96, 110] }, R: 'up', up: -0.7, look: -0.8, ...hop(f, 0.4, 0.05, 0.08) }), e2: at(-1.08, -10.3, { ...LAUGH(f), R: 'point' }), e7: at(-0.1, -14, CHEER(f, 2)) }) },
  { id: 'shells', t: T0(14), size: 'MCU', note: 'the woman in red holds up a shell and smiles', main: 'red', lvl: LOW, ink: 60, soft: 1,
    cam: { A: [14, 5, 2.5, 48, 0, 0.42], B: [-4, 3, 2.0, 48, 0, 0.42], t: w(16) - 0.1, df: 0.35, dr: 0.4 },
    sc: (f, u, t) => ({ red: at(0, -11, { expr: 'smile', R: t > w(16) - 0.1 ? { k: [136, 84], h: [158, 6] } : { k: [128, 96], h: [138, 74] }, propR: 'shell', look: t > w(16) - 0.1 ? 0 : 1, headTilt: t > w(16) ? 5 : 0 }), e4: at(-1.3, -14.5, { ...back, L: 'point' }), e6: at(1.2, -15.5, CHEER(f, 1)) }) },
  { id: 'boat', t: T0(17), size: 'MS', note: 'the boy on the bow of a stranded boat', main: 'boy', lvl: LOW, ink: 90,
    cam: { A: [-26, 4, 5.4, 50, 0, 0.36], B: [-6, 1, 4.1, 50, 0, 0.36], t: w(21) - 0.12, df: 0.45, dr: 0.4 },
    sc: (f, u, t) => { const s = BOAT.stand, x = BOAT.x + Math.cos(BOAT.ry) * 1.35, z = BOAT.z - Math.sin(BOAT.ry) * 1.35; void s; return { boy: at(x, z, { ...(t > w(21) - 0.1 ? { ...CHEER(f), ...hop(f, 0, 0.05, 0.12) } : { expr: 'cheer', L: { k: [82, 60], h: [120, 30] }, R: { k: [82, 60], h: [120, 30] } }), base: prof(BOAT.z) + 0.97, noblob: 1 }), e1: at(x + 1.9, z - 2.4, { ...LAUGH(f), L: 'point' }), e3: at(x - 2.3, z - 4, CHEER(f, 1)) }; } },
  { id: 'laugh', t: T0(23), size: 'MS', note: 'everybody laughs, he is in the middle', main: 'old', lvl: LOW, ink: 70,
    cam: { A: [-8, 7, 3.7, 52, 0, 0.42], B: [3, 5, 3.1, 52, 0, 0.42], t: w(24), df: 0.5, dr: 0.5 },
    sc: (f) => ({ old: at(0, 3.2, { expr: 'stern', ...CANE }), hero: at(-0.72, 1.3, { ...LAUGH(f), L: 'up', look: 1 }), lady: at(0.86, 2.1, { ...LAUGH(f, 1), look: -1 }), boy: at(-0.74, 3.0, { ...LAUGH(f, 2), look: 1 }), e5: at(0.35, 0.8, CHEER(f)), e2: at(-0.5, 0.2, LAUGH(f, 3)) }) },
  { id: 'notl', t: T0(26), size: 'CU', note: 'push in on the old man', main: 'old', lvl: LOW, ink: 60, soft: 1,
    cam: { A: [6, 4, 2.3, 50, 0, 0.42], B: [0, 1, 1.5, 50, 0, 0.43], t: w(28) - 0.12, df: 0.4, dr: 0.3 },
    sc: (f) => ({ old: at(0, 3.2, { expr: 'stern', ...CANE, blink: 0 }), hero: at(-1.15, 1.6, LAUGH(f)), lady: at(1.2, 1.5, LAUGH(f, 1)), e5: at(0.45, -0.6, CHEER(f)), e2: at(-0.45, -1.0, LAUGH(f, 3)) }) },
  { id: 'old', t: T0(29), size: 'MS', note: 'he stands alone on the dry sand with his cane; the others are out there', main: 'old', lvl: LOW, ink: 80,
    cam: { A: [28, 6, 4.4, 48, 0, 0.36], B: [14, 5, 3.7, 48, 0, 0.36], t: w(31) - 0.1, df: 0.35, dr: 0.45 },
    sc: (f) => ({ old: at(0, 6, { expr: 'neutral', ...CANE, look: -1.2, headTilt: -3 }), e1: at(-2.5, -5, CHEER(f)), e6: at(-1.6, -8, CHEER(f, 2)), hero: at(-3.4, -9, LAUGH(f)), red: at(0.6, -10, {}) }) },
  { id: 'before', t: T0(32), size: 'MS', note: 'brown memory: the same man as a boy, a big wave far behind him', main: 'kid', lvl: -0.55, bore: 3.0, ink: 90, old: 1,
    cam: { A: [-10, 5, 3.4, 50, 0, 0.5], B: [6, 3, 2.7, 50, 0, 0.48], t: w(34) - 0.1, df: 0.45, dr: 0.4 },
    sc: (f, u, t) => ({ kid: at(0, 9, { expr: t > w(36) - 0.1 ? 'shock' : 'nervous', L: t > w(36) - 0.1 ? 'cheeks' : 'hang', R: t > w(36) - 0.1 ? 'cheeks' : 'hang', look: 0, blink: 0 }) }) },
  { id: 'notgone', t: T0(37), size: 'MS', note: 'he looks out: a thin white line, very far away', main: 'old', lvl: -3.1, bore: 1.3, ink: 160,
    cam: { A: [10, 9, 4.3, 48, -0.02, 0.5], B: [2, 7, 3.0, 48, -0.02, 0.5], t: w(40) - 0.1, df: 0.5, dr: 0.35 },
    sc: (f) => ({ old: at(0, 6, { ...back, ...CANE, headTilt: 2 }), hero: at(-2.0, -8, { ...CHEER(f) }), e1: at(1.9, -10, CHEER(f)), e6: at(1.0, -15, CHEER(f, 2)), lady: at(-1.4, -13, {}) }) },
  { id: 'coming', t: T0(42), size: 'CU', note: 'his face; the white line is nearer', main: 'old', lvl: -2.75, bore: 2.4, ink: 160,
    cam: { A: [-12, 5, 2.3, 50, 0, 0.45], B: [0, 3, 1.55, 50, 0, 0.45], t: w(44) - 0.15, df: 0.4, dr: 0.35 },
    sc: (f, u, t) => ({ old: at(0, 6, { expr: t > w(44) - 0.06 ? 'shock' : 'gulp', ...CANE, look: t > w(44) - 0.06 ? 0 : -1, blink: 0, squash: sq(f, w(44)) }) }) },
  { id: 'run', t: T0(45), size: 'MS', note: 'he shouts and jumps', main: 'old', lvl: -2.7, bore: 2.4, ink: 120,
    cam: { A: [10, 4, 3.5, 50, 0, 0.42], B: [-2, 3, 2.7, 50, 0, 0.42], t: w(45), df: 0.35, dr: 0.3 },
    sc: (f) => ({ old: at(0, 6, { expr: 'angry', L: { k: [126, 20], h: [R0(136 + 10 * Math.sin(f)), -66] }, R: { k: [126, 20], h: [R0(136 + 10 * Math.cos(f)), -66] }, ...hop(f, 0, 0.07, 0.16), blink: 0 }), e1: at(-1.8, -4, LAUGH(f)), e6: at(1.7, -6, CHEER(f, 2)) }) },
  { id: 'nobody', t: T0(47), size: 'MS', note: 'you and the lady wave him away', main: ['hero', 'lady'], lvl: -2.7, bore: 0.8, ink: 70,
    cam: { A: [8, 5, 4.3, 50, 0, 0.38], B: [-4, 4, 3.8, 50, 0, 0.38], t: w(47) + 0.2, df: 0.4, dr: 0.5 },
    sc: (f) => ({ hero: at(-0.52, -2, { expr: 'laugh', L: { k: [118, 50], h: [R0((132 + 26 * Math.sin(f * 0.5)) / 4) * 4, -20] }, look: 0.4, headTilt: -5 }), lady: at(0.56, -2.1, { expr: 'beam', headTilt: 5 }), e2: at(-1.4, -6, CHEER(f)), boy: at(1.5, -5, CHEER(f, 1)), e5: at(0, -9, CHEER(f, 2)) }) },
  { id: 'idea', t: T0(48), size: 'CU', note: 'an idea: his eyes go to the side', main: 'old', lvl: -2.6, bore: 1.6, ink: 60, soft: 1,
    cam: { A: [-14, 3, 1.9, 48, 0, 0.43], B: [2, 1, 1.45, 48, 0, 0.43], t: w(50) - 0.05, df: 0.35, dr: 0.4 },
    sc: (f, u, t) => ({ old: at(0, 5, { expr: t > w(50) ? 'sly' : 'think', L: t > w(50) ? 'hang' : 'chin', R: 'hang', look: t > w(50) ? 1.4 : -0.6, blink: 0, headTilt: t > w(50) ? 5 : -4, squash: sq(f, w(50)) }) }) },
  { id: 'bags', t: w(51) + 0.18, size: 'MS', note: 'the lady and her two huge bags', main: 'lady', lvl: -2.6, bore: 1.6, ink: 70,
    cam: { A: [12, 8, 3.7, 50, 0, 0.32], B: [0, 8, 2.8, 50, 0, 0.3], t: w(52) - 0.05, df: 0.35, dr: 0.35 },
    sc: (f) => ({ lady: at(0.3, 2.5, { expr: 'beam', headTilt: R0(4 * Math.sin(f * 0.25)) }), e4: at(-1.5, -4, CHEER(f)), e3: at(1.9, -6, LAUGH(f)) }) },
  { id: 'grab', t: T0(53), size: 'MS', note: 'he takes the bags', main: ['old', 'lady'], lvl: -2.5, bore: 1.6, ink: 70,
    cam: { A: [-10, 6, 3.9, 50, 0, 0.35], B: [4, 5, 3.3, 50, 0, 0.35], t: GRAB - 0.12, df: 0.35, dr: 0.35 },
    sc: (f, u, t) => { const g = t > GRAB, k = smo((t - w(53)) / (GRAB - w(53))); return { old: at(lerp(-0.78, -0.5, k), 2.7, g ? { expr: 'smirk', L: BAGA, R: BAGA, propL: 'bagA', propR: 'bagB', look: 1, roll: 0.05 * Math.sin((t - GRAB) * 30) * Math.exp(-(t - GRAB) * 5), blink: 0, squash: sq(f, GRAB) } : { expr: 'sly', L: 'hang', R: { k: [120, 90], h: [150, 120] }, look: 1.3, blink: 0 }), lady: at(0.62, 2.5, g ? { ...NOBAG, expr: 'shock', L: { k: [116, 96], h: [96, 40] }, R: { k: [116, 96], h: [96, 40] }, look: -1.2, blink: 0, squash: sq(f, GRAB + 0.05) } : { expr: 'smile', look: 0.6 }), e2: at(-1.6, -5, CHEER(f)), boy: at(1.6, -6, CHEER(f)) }; } },
  { id: 'runs', t: T0(58), size: 'MS', note: 'the old man runs at us with both bags', main: 'old', lvl: -2.4, bore: 1.6, ink: 90,
    cam: { A: [-6, 9, 4.9, 50, 0, 0.34], B: [5, 8, 4.1, 50, 0, 0.34], t: w(60) - 0.05, df: 0.4, dr: 0.4, track: 1 },
    sc: (f, u) => ({ old: at(0, lerp(3.4, 8.2, u), { ...run(f, 0, 'bags', 0.105), expr: 'gulp', look: 0 }), lady: at(0.9, 2.4, { ...NOBAG, expr: 'shock', L: 'up', R: 'up', look: -0.6, blink: 0 }), hero: at(-1.3, 0.6, { expr: 'shock', look: 0.6, blink: 0 }), e2: at(0.2, -3.5, { expr: 'shock' }) }) },
  { id: 'hey', t: T0(61, 0.03), size: 'CU', note: 'Thief!', main: 'lady', lvl: -2.4, bore: 1.6, ink: 60, soft: 1,
    cam: { A: [10, 2, 2.0, 50, 0, 0.42], B: [0, 0, 1.5, 50, 0, 0.42], t: w(62) - 0.1, df: 0.25, dr: 0.3 },
    sc: (f, u, t) => ({ lady: at(0, 2.5, { ...NOBAG, expr: 'angry', L: { k: [126, 50], h: [128, -20] }, R: { k: [126, 50], h: [128, -20] }, look: 0, blink: 0, squash: sq(f, w(62), 0.04) }), e4: at(-1.3, -2, { expr: 'shock' }) }) },
  { id: 'stop', t: T0(63, 0.03), size: 'CU', note: 'you point after him', main: 'hero', lvl: -2.4, bore: 1.6, ink: 60, soft: 1,
    cam: { A: [-14, 2, 2.3, 50, 0, 0.42], B: [2, 1, 1.8, 50, 0, 0.42], t: w(64) - 0.1, df: 0.3, dr: 0.4 },
    sc: (f, u, t) => ({ hero: at(0, 1.5, { expr: 'angry', R: { k: [120, 60], h: [t > w(64) - 0.1 ? 158 : 140, 20] }, finger: 1, L: { k: [120, 40], h: [124, -40] }, look: 0.5, blink: 0, squash: sq(f, w(64), 0.04) }), e8: at(1.5, -3, { expr: 'angry' }), e1: at(-1.4, -3.4, { expr: 'shock' }) }) },
  { id: 'she', t: T0(65), size: 'MS', note: 'she runs after him', main: 'lady', lvl: -2.2, bore: 1.6, ink: 90,
    cam: { A: [8, 10, 4.7, 50, 0, 0.34], B: [-4, 8, 4.0, 50, 0, 0.34], t: w(67), df: 0.4, dr: 0.4, track: 1 },
    sc: (f, u) => { const z = lerp(4, 9.5, u); return { lady: at(0, z, { ...run(f, 0.3, 'grab', 0.1), ...NOBAG, expr: 'angry', look: 0 }), hero: at(-1.05, z - 3.4, { ...run(f, 0.6), expr: 'shock', look: 0.4 }), boy: at(1.1, z - 4.5, { ...run(f, 0.1, 'kid', 0.11), expr: 'shock' }) }; } },
  { id: 'you', t: T0(69), size: 'MS', note: 'you run after her', main: 'hero', lvl: -2.0, bore: 1.6, ink: 90,
    cam: { A: [-8, 8, 4.7, 50, 0, 0.34], B: [6, 7, 3.9, 50, 0, 0.34], t: w(71), df: 0.4, dr: 0.4, track: 1 },
    sc: (f, u) => { const z = lerp(5, 10.5, u); return { hero: at(0, z, { ...run(f, 0.6, 'up'), expr: 'angry', look: 0 }), boy: at(0.95, z - 2.1, { ...run(f, 0.1, 'kid', 0.11), expr: 'cheer' }), red: at(-1.15, z - 2.6, { ...run(f, 0.8), expr: 'neutral' }), e1: at(1.6, z - 5.4, { ...run(f, 0.3, 'up'), expr: 'angry' }), e2: at(-0.4, z - 5.9, { ...run(f, 0.5, 'up'), expr: 'angry' }) }; } },
  { id: 'whole', t: T0(73), size: 'WS', note: 'all of them, and far behind them the white line', main: 'old', lvl: -1.3, bore: 1.7, ink: 150,
    cam: { A: [6, 20, 6.2, 54, 0, 0.42], B: [-5, 19, 5.2, 54, 0, 0.42], t: w(76), df: 0.5, dr: 0.45, track: 1 }, sc: (f, u) => { const z = lerp(7.5, 15.5, u); return { ...five(f, z), ...mob(f, z) }; } },
  { id: 'road', t: T0(79), size: 'MS', note: 'up the road', main: 'old', lvl: -0.3, bore: 1.4, ink: 120,
    cam: { A: [-10, 21, 5.4, 52, 0, 0.36], B: [-2, 20, 4.9, 52, 0, 0.36], t: w(81), df: 0.3, dr: 0.6, track: 1 }, sc: (f, u) => { const z = lerp(19.5, 23, u); return { ...five(f, z), ...mob(f, z, 6, 0.95) }; } },
  { id: 'stairs', t: T0(82), size: 'MS', note: 'up the stairs', main: 'old', lvl: 0.5, bore: 1.2, ink: 120,
    cam: { A: [30, 36, 5.0, 52, 0, 0.36], B: [20, 37, 4.6, 52, 0, 0.36], t: w(84), df: 0.3, dr: 0.6, track: 1 }, sc: (f, u) => { const z = lerp(33.6, 36.6, u); const p = five(f, z); p.lady.x = 0.75; p.hero.x = -0.75; p.red.x = -1.0; return { ...p, ...mob(f, z, 6, 0.6) }; } },
  { id: 'hill', t: T0(85), size: 'MS', note: 'up the hill, the bags fly', main: 'old', lvl: 1.1, bore: 1.0, ink: 120,
    cam: { A: [-32, 35, 5.2, 52, 0, 0.36], B: [-22, 36, 4.7, 52, 0, 0.36], t: w(87), df: 0.35, dr: 0.55, track: 1 }, sc: (f, u) => { const z = lerp(44.5, 48.6, u); return { ...five(f, z), ...mob(f, z, 6, 0.8) }; } },
  { id: 'top', t: T0(88), size: 'MS', note: 'he stops and gasps', main: 'old', lvl: 1.7, bore: 0, ink: 90,
    cam: { A: [48, 5, 4.6, 50, 0, 0.36], B: [36, 4, 3.4, 50, 0, 0.36], t: w(92) - 0.05, df: 0.4, dr: 0.4, track: 1 },
    sc: (f, u, t) => { const k = clamp((t - (w(88) - 0.1)) / (w(92) + 0.1 - w(88) + 0.1)), s = t > w(92) + 0.1; return { old: at(0, lerp(51.6, 55.4, k), s ? { expr: 'tired', L: BAGA, R: BAGA, propL: 'bagA', propR: 'bagB', look: 0, headTilt: R0(5 * Math.sin(f * 0.35)), squash: q(0.022 * Math.sin(f * 0.6), 3) } : { ...run(f, 0, 'bags', 0.09), expr: 'gulp', look: 0 }) }; } },
  { id: 'gives', t: T0(93), size: 'MS', note: 'he gives her the bags', main: ['old', 'lady'], lvl: 1.7, ink: 90, land: 1,
    cam: { A: [172, 5, 3.9, 50, 0, 0.36], B: [185, 5, 3.2, 50, 0, 0.35], t: GIVE - 0.15, df: 0.4, dr: 0.4 },
    sc: (f, u, t) => { const g = t > GIVE; return { old: at(0.52, 55, g ? { expr: t > w(98) ? 'smile' : 'proud', L: 'hang', R: 'hang', look: 1, squash: sq(f, GIVE) } : { expr: 'tired', L: BAGA, R: { k: [118, 84], h: [148, 96] }, propL: 'bagA', propR: 'bagB', look: 1 }), lady: at(-0.6, 55.1, g ? { expr: t > w(98) ? 'oops' : 'shock', look: -1, blink: 0, squash: sq(f, GIVE) } : { ...NOBAG, expr: 'angry', L: 'hip', R: 'hip', look: -1.2 }), hero: at(1.75, 57.2, { expr: 'tired', look: -1 }), boy: at(-1.55, 57.0, { expr: 'nervous', look: 1 }) }; } },
  { id: 'crazy', t: T0(100), size: 'CU', note: 'Are you crazy?', main: 'hero', lvl: 1.7, ink: 70, land: 1, soft: 1,
    cam: { A: [194, 2, 2.2, 50, 0, 0.42], B: [180, 0, 1.65, 50, 0, 0.42], t: w(102) - 0.12, df: 0.3, dr: 0.35 },
    sc: (f, u, t) => ({ hero: at(0, 55, { expr: 'angry', L: t > w(102) - 0.1 ? 'shrug' : 'hang', R: { k: [126, 40], h: [112, -88] }, finger: 0, look: 0, blink: 0, headTilt: 6, squash: sq(f, w(102)) }), lady: at(-1.4, 57, { expr: 'angry', look: -0.6 }), e1: at(1.5, 58, { expr: 'angry' }) }) },
  { id: 'just', t: T0(103), size: 'CU', note: 'he says nothing', main: 'old', lvl: 1.7, ink: 70, land: 1, soft: 1,
    cam: { A: [168, 3, 1.9, 48, 0, 0.43], B: [176, 1, 1.6, 48, 0, 0.43], t: w(105), df: 0.4, dr: 0.5 },
    sc: (f, u) => ({ old: at(0, 55, { expr: 'stern', look: u > 0.6 ? 0.6 : 0, headTilt: -2 }), e3: at(1.4, 58, { expr: 'angry' }), e2: at(-1.3, 58.2, { expr: 'angry' }) }) },
  { id: 'points', t: POINT - 0.08, size: 'MS', note: 'he points past us; all heads turn', main: 'old', lvl: 1.7, ink: 80, land: 1,
    cam: { A: [186, 4, 2.9, 50, 0, 0.42], B: [178, 4, 3.4, 50, 0, 0.42], t: w(106) + 0.35, df: 0.5, dr: 0.3 },
    sc: (f, u, t) => { const s = t > w(106) + 0.35; return { old: at(0, 55, { expr: 'stern', L: { k: [122, 40], h: [172, 20] }, finger: -1, look: 0, squash: sq(f, POINT, 0.04), blink: 0 }), hero: at(-0.88, 56.7, { expr: s ? 'shock' : 'angry', look: s ? 0 : -1, blink: 0 }), lady: at(-1.75, 57.6, { expr: s ? 'shock' : 'angry', look: s ? 0 : -1, blink: 0 }), boy: at(1.35, 58.2, { expr: s ? 'shock' : 'smile' }), red: at(-0.35, 58.0, { expr: s ? 'shock' : 'neutral', blink: 0 }) }; } },
  { id: 'gone', t: T0(107), size: 'WS', note: 'the beach is under water, and there is nobody on it', main: 'hero', lvl: 1.75, ink: 260, wide: 1,
    cam: { a: [[0.45, 21.9, 58.2], [0.08, 4.2, 14], 54], b: [[0.0, 22.6, 58.6], [0.0, 3.4, 14], 50], t: w(110) - 0.2, df: 0.8, dr: 0.3 },
    sc: () => ({ hero: at(0, 53.6, { ...back }), lady: at(-1.0, 53.4, { ...back }), old: at(1.05, 53.5, { ...back, ...CANE, propR: null, R: 'hang' }), boy: at(-0.5, 52.6, { ...back }), red: at(0.55, 52.0, { ...back }) }) },
  { id: 'faces', t: w(110) + 0.8, size: 'MS', note: 'four open mouths', main: 'hero', lvl: 1.75, ink: 80, land: 1,
    cam: { A: [184, 3, 3.6, 52, 0, 0.42], B: [180, 2, 3.0, 52, 0, 0.42], t: w(110) + 1.0, df: 0.4, dr: 0.3 },
    sc: (f) => ({ hero: at(0, 53.8, { expr: 'shock', L: 'cheeks', R: 'cheeks', look: 0, blink: 0 }), lady: at(0.74, 55.0, { expr: 'shock', look: 0, blink: 0 }), boy: at(-0.62, 54.0, { expr: 'shock', look: 0 }), red: at(-0.95, 56.0, { expr: 'shock', blink: 0 }), e1: at(0.5, 56, { expr: 'shock' }), e5: at(-0.1, 57, { expr: 'shock' }) }) },
  { id: 'thief', t: T0(111), size: 'MCU', note: 'not a thief', main: ['old', 'lady'], lvl: 1.75, ink: 70, land: 1,
    cam: { A: [172, 4, 3.3, 50, 0, 0.42], B: [184, 3, 2.7, 50, 0, 0.42], t: w(115) - 0.15, df: 0.4, dr: 0.45 },
    sc: (f, u, t) => ({ old: at(0.5, 55, { expr: 'smugsmile', look: 0, headTilt: 3 }), lady: at(-0.58, 55.1, { expr: t > w(115) ? 'smile' : 'oops', look: -1.1, headTilt: t > w(115) ? -6 : 0 }), e2: at(1.5, 58, { expr: 'oops' }), e7: at(-1.6, 58, { expr: 'oops' }) }) },
  { id: 'saved', t: T0(116), size: 'WS', note: 'everybody around him, cheering', main: 'old', lvl: 1.75, ink: 90, land: 1,
    cam: { A: [186, 7, 3.6, 52, 0, 0.42], B: [177, 9, 4.7, 52, 0, 0.42], t: w(118) - 0.15, df: 0.6, dr: 0.25 },
    sc: (f) => ({ old: at(0, 55, { expr: 'beam', L: 'hang', R: 'hang', ...hop(f, 0, 0.03, 0.03), blink: 0 }), hero: at(0.98, 55.4, { ...CHEER(f), look: 0 }), lady: at(-1.2, 56.4, { expr: 'laugh', ...hop(f, 0.3, 0.05, 0.08) }), boy: at(-0.72, 54.5, { ...CHEER(f, 1), ...hop(f, 0.5, 0.055, 0.14) }), red: at(0.45, 56.8, { expr: 'smile' }), e1: at(-1.7, 57.4, CHEER(f, 2)), e2: at(1.75, 57.2, CHEER(f, 3)), e3: at(-0.6, 58.2, CHEER(f, 1)), e4: at(1.1, 58.6, CHEER(f, 4)), e6: at(-1.6, 55.2, CHEER(f, 5)) }) },
  { id: 'ifsea', t: T0(121), size: 'CU', note: 'you, straight to us', main: 'hero', lvl: 1.75, ink: 70, land: 1, soft: 1,
    cam: { A: [190, 3, 2.2, 48, 0, 0.42], B: [180, 1, 1.75, 48, 0, 0.42], t: w(124) - 0.1, df: 0.4, dr: 0.45 },
    sc: (f) => ({ hero: at(0, 55, { expr: 'neutral', R: { k: [124, 60], h: [104, -22] }, finger: 0, up1: 1, look: 0, headTilt: -3 }), red: at(-1.4, 57.6, { expr: 'smile' }), e5: at(1.4, 58, { expr: 'smile' }) }) },
  { id: 'dis', t: T0(126), size: 'MS', note: 'the empty sea bed again: the boy has a shell', main: 'boy', lvl: LOW, ink: 120,
    cam: { A: [-10, 9, 3.9, 50, 0, 0.42], B: [4, 7, 3.1, 50, 0, 0.42], t: w(126) + 0.25, df: 0.5, dr: 0.4 },
    sc: (f) => ({ boy: at(0, -8.7, { expr: 'cheer', R: { k: [98, 66], h: [128, 14] }, propR: 'shell', L: 'hip', look: 0.5, headTilt: R0(4 * Math.sin(f * 0.3)) }), e2: at(-1.5, -12, { ...back }), e8: at(1.6, -14, { ...back }) }) },
  { id: 'dont', t: T0(127), size: 'MCU', note: 'you throw your shell away', main: 'hero', lvl: -3.0, bore: 1.4, ink: 120,
    cam: { A: [12, 4, 2.6, 50, 0, 0.42], B: [-2, 3, 2.1, 50, 0, 0.42], t: w(130) - 0.05, df: 0.35, dr: 0.4 },
    sc: (f, u, t) => { const s = t > w(130) + 0.12; return { hero: at(0, -5, { expr: s ? 'shock' : 'oops', R: s ? { k: [128, 40], h: [150, -30] } : { k: [120, 80], h: [92, 40] }, propR: s ? null : 'shell', L: s ? { k: [120, 80], h: [120, 20] } : 'hang', look: s ? 0 : 1, blink: 0, headTilt: s ? 0 : 5, squash: sq(f, w(130) + 0.12, 0.04) }), boy: at(1.25, -8, { expr: s ? 'shock' : 'smile' }), lady: at(-1.4, -8.5, { expr: s ? 'shock' : 'smile' }) }; } },
  { id: 'run2', t: T0(131), size: 'WS', note: 'all five run at us; the white line behind them', main: 'hero', lvl: -2.5, bore: 2.2, ink: 150,
    cam: { A: [4, 10, 5.0, 52, 0, 0.36], B: [-2, 9, 4.2, 52, 0, 0.36], t: w(131), df: 0.4, dr: 0.4, track: 1 },
    sc: (f, u) => { const z = lerp(-3.4, 0, u); return { hero: at(0, z, { ...run(f, 0, 'pump', 0.105), expr: 'shock', look: 0 }), old: at(-1.0, z - 1.5, { ...run(f, 0.4), propR: null, expr: 'angry' }), lady: at(1.1, z - 1.6, { ...run(f, 0.2, 'bags'), expr: 'shock' }), boy: at(0.42, z - 2.7, { ...run(f, 0.7, 'kid', 0.11), expr: 'shock' }), red: at(-0.5, z - 3.4, { ...run(f, 0.5), expr: 'shock' }), e1: at(1.7, z - 5, { ...run(f, 0.1, 'up'), expr: 'shock' }), e4: at(-1.9, z - 5, { ...run(f, 0.3, 'up'), expr: 'shock' }) }; } },
];
function sq(f, t0, a = 0.05) { const e = f - F(t0); return e >= 0 && e < 6 ? q(a * (1 - e / 6) * (e % 2 ? -1 : 1), 3) : 0; }
export const SHOTS = PLAN.map((S, i, A) => ({ ...S, a: F(S.t), b: i + 1 < A.length ? F(A[i + 1].t) - 1 : TOTAL - 1 }));
export const shotAt = (f) => SHOTS.find((S) => f >= S.a && f <= S.b) || SHOTS[SHOTS.length - 1];
export const CUTS = SHOTS.map((S) => ({ id: S.id, a: S.a, b: S.b, size: S.size, cell: S.note }));

// ---------- light: one sunny day; the memory is brown ----------
const LIGHT = { az: 52, el: 46, sky: '#eaf5ff', ground: '#c8b088', hemi: 1.6, sun: '#fff0cc', sunI: 1.75, fog: '#cfeefa', fogNear: 90, fogFar: 900, skyTop: '#2f8fe4', skyHor: '#d0f1ff', sat: 1.14, vig: 0.22, shadowExt: 13, tint: '#ffffff', waterDeep: '#1680b4', waterShal: '#2fb4cc', glint: '#ffffff' };
const OLD = { sat: 0.12, gain: '#ffe2b4', sky: '#f4e4c8', skyTop: '#b89a70', skyHor: '#f4e2bc', fog: '#ecd8b0', waterDeep: '#54452f', waterShal: '#77634a', vig: 0.55 };
export const lightFor = (S) => ({ ...LIGHT, ...(S.old ? OLD : {}), ...(S.land || S.id === 'runin' ? { az: -52 } : {}), ...(['whole', 'gone', 'hook', 'runin'].includes(S.id) ? { shadowExt: 26 } : {}) });

// ---------- who stands where ----------
export const HEAD_TOP = 172 * DU, CHIN = 70 * DU;
const FHU = Object.fromEntries(Object.keys(CHX).map((k) => [k, -(dims(CHX[k], 'stand').hcy + 30) * DU]));
const floorY = (x, z) => { if (z >= STEP.z0 && z < STEP.z0 + STEP.n * STEP.d && Math.abs(x) < 1.7) return 4.1 + (Math.floor((z - STEP.z0) / STEP.d) + 1) * STEP.r; return prof(z) + (Math.abs(x) < 2 && z > 14 && z < 30 ? 0.09 : Math.abs(x) < 1 && z > 38.8 ? 0.05 : 0.01); };
const people = (f) => { const S = shotAt(f), R = S.sc(f, (f - S.a) / Math.max(1, S.b - S.a), f / 30); for (const k in R) { const r = R[k]; r.gy = r.base ?? floorY(r.x, r.z); r.sy = r.base ?? prof(r.z) + 0.05; r.y = r.gy + (r.lift || 0); } return R; };
export const faceOf = (a) => a.face;
const facesAt = (f, smooth) => { const R = people(f), o = {}; for (const k in R) o[k] = [R[k].x, FHU[k] * SIZE[k] + (smooth ? R[k].sy : R[k].y), R[k].z]; return o; };
export const mainOf = (f) => shotAt(f).main;

// ---------- cameras ----------
const orb = (P, az, el, d) => [P[0] + d * Math.cos(el * RAD) * Math.sin(az * RAD), P[1] + d * Math.sin(el * RAD), P[2] + d * Math.cos(el * RAD) * Math.cos(az * RAD)];
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const burst = (f, t0, df, tEnd, cr = 0.2) => { const x = f / 30 - t0; if (x <= 0) return 0; if (x < df) return (1 - cr) * M.smooth(x / df); return 1 - cr + cr * clamp((x - df) / Math.max(0.1, tEnd - t0 - df)); };
const HALF = 128 * DU;
const aim = (c, P, fx, fy, asp, half) => { const th = Math.tan(c.fov / 2 * RAD); let v = c.pos.map((x, i) => x - P[i]), d = Math.hypot(...v); const dmin = Math.max(HEAD_TOP / ((fy - 0.02) * 2 * th), half / (0.95 * (1 - 2 * Math.abs(fx)) * th * asp)); if (d < dmin) { v = v.map((x) => x * dmin / d); d = dmin; }
  const pos = P.map((x, i) => x + v[i]), rn = Math.hypot(v[0], v[2]) || 1, sx = -fx * 2 * d * th * asp, up = Math.cos(Math.asin(clamp(v[1] / d, -1, 1))); return { ...c, pos, look: [P[0] + v[2] / rn * sx, P[1] - d * (1 - 2 * fy) * th / up, P[2] - v[0] / rn * sx] }; };
export const camAt = (f) => { const S = shotAt(f), c = S.cam, k = c.dr * M.smooth(clamp((f - S.a) / Math.max(1, F(c.t) - S.a))) + (1 - c.dr) * burst(f, c.t, c.df, (S.b + 1) / 30, c.cr ?? 0.14); let o;
  if (c.a) o = { pos: c.a[0].map((v, i) => lerp(v, c.b[0][i], k)), look: c.a[1].map((v, i) => lerp(v, c.b[1][i], k)), fov: lerp(c.a[2], c.b[2], k) };
  else { const A0 = facesAt(c.track ? f : S.a, true), pts = [].concat(S.main).map((n) => A0[n]), mid = [0, 1, 2].map((i) => pts.reduce((s, p) => s + p[i], 0) / pts.length); if (S.id === 'grab') mid[0] = 0.02;
    const p = c.A.map((v, i) => (i === 2 ? v * (c.B[i] / v) ** k : lerp(v, c.B[i], k))); o = aim({ pos: orb(mid, p[0], p[1], p[2]), fov: p[3] }, mid, p[4], p[5], 0.5625, pts.length > 1 ? HALF + Math.abs(pts[0][0] - pts[1][0]) / 2 : HALF); }
  const shake = (t, a, n = 9) => { const d = f - F(t); return d >= 0 && d < n ? a * (1 - d / n) * (d % 2 ? -1 : 1) : 0; };
  const jog = ['runs', 'she', 'you', 'whole', 'road', 'stairs', 'hill', 'run2', 'runin'].includes(S.id) ? 0.55 * Math.sin(f * 0.6) : 0;
  o.roll = ({ laugh: 1.5, coming: -2, idea: 2, hey: -3, stop: 3, crazy: -3, road: -2, stairs: 2, hill: -2 }[S.id] || 0) * k + jog + shake(GRAB, 0.9) + shake(w(44), 0.7) + shake(w(45), 0.8) + shake(w(62), 0.8) + shake(w(110), 0.6) + shake(w(131), 0.8); o.flash = 0; return o; };
export const holeAt = () => null;
export const dofAt = (f) => { const S = shotAt(f), C = camAt(f), P = facesAt(f)[[].concat(S.main)[0]]; return { focus: dist(C.pos, P), cinf: S.soft ? 3 : 0, near: 0.2 }; };

// ---------- what the world does ----------
export const worldAt = (f) => { const S = shotAt(f), u = (f - S.a) / Math.max(1, S.b - S.a), R = people(f), puffs = []; let i = 0; for (const k in R) { i++; if (R[k].run && !R[k].back) puffs.push([R[k].x, R[k].gy, R[k].z, i]); }
  // the water creeps on inside a shot too
  const grow = { coming: 0.35, notgone: 0.15, runs: 0.1, whole: 0.35, before: 0.25, run2: 0.2 }[S.id] || 0;
  return { lvl: S.lvl + grow * u, bore: S.bore || 0, ink: S.ink, puffs, dust: S.id === 'hill' || S.id === 'top' ? '#f4e6bc' : '#fff3d6', boat: S.lvl > 0 ? [-3.2, 7.5, 0.9] : null }; };

// ---------- actors ----------
const SC = 1.15;
const card = (T_, k, opts, a) => ({ opts, key: k + JSON.stringify(opts), draw: (p) => { const g = p.g; g.save(); g.translate(300, 975); g.scale(SC, SC); T_.zme(g, CHX[k], opts); g.restore(); }, ...a });
const SEED = { hero: 3, boy: 5, lady: 7, old: 9, red: 2, kid: 4, e1: 11, e2: 12, e3: 13, e4: 14, e5: 15, e6: 16, e7: 17, e8: 18 };
export const actorsAt = (f, T_) => { const S = shotAt(f), C = camAt(f), R = people(f), L = lightFor(S), out = [], n2 = Math.floor(f / 2) * 2 + 3600;
  for (const k in R) { const { x, z, y, gy, sy, lift, roll, base, noblob, ...p } = R[k], I = idle(n2, SEED[k]); void sy; void lift;
    const o = { expr: 'neutral', L: 'hang', R: 'hang', look: q(0.6 * Math.sin(n2 * 0.04 + SEED[k]), 1), ...(p.back && k !== 'lady' ? {} : BASE[k] ? BASE[k]() : {}), ...(k === 'old' && f / 30 > GRAB ? { R: 'hang', propR: null } : {}), ...p };
    o.headTilt = q(I.headTilt * 0.4 + (o.headTilt || 0), 0); if (o.blink === undefined) o.blink = blinkAt(f, SEED[k]); if (o.walk === undefined) delete o.walk; if (!o.propL) delete o.propL; if (!o.propR) delete o.propR;
    if (o.back) { o.expr = 'neutral'; o.look = 0; o.blink = 0; delete o.up; }
    const s = SIZE[k], br = o.run ? 0 : 0.005 * Math.sin(2 * Math.PI * (f / 78 + SEED[k] * 0.17));
    out.push(card(T_, k, o, { who: k, face: [x, FHU[k] * s + y, z], x, y: y + br, z, s, roll, yawAbs: Math.atan2(C.pos[0] - x, C.pos[2] - z), tint: L.tint, tintMix: 0.4, ground: noblob ? null : gy, slope: slope(z), shadow: true })); void base; }
  return out; };
export { WHO, front };
