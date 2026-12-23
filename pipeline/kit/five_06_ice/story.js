// Number 6 of The Five - "The ice": an invented short story, 40 s. Every shot keys on a word number of the voice (times.js: WD).
// One table (PLAN) holds everything about a shot: when, who is the main person, the camera, how far the ice has cracked, who stands / lies / runs where, the ropes, the tractor.
// Nobody is ever in the water: behind the train the ice breaks up at least 0.9 m after the last pair of feet (centercheck proves it on every frame).
import { M, idle, blinkAt, q, clamp, lerp } from './motion.js';
import { WD, WHO, VDUR } from './times.js';
import { CHX, SIZE } from './chx.js';
import { DU, dims, armMix } from './rig.js';
import { floorY, slope, TRAC } from './geo.js';
export const FPS = 30, TOTAL = Math.round(VDUR * 30);
const RAD = Math.PI / 180, w = (i) => WD[i][0], F = (t) => Math.round(t * 30), R0 = Math.round;
const smo = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const PRONE = 128;   // as in zadd.js

// ---------- poses ----------
const BAGA = { k: [112, 100], h: [122, 172] }, BAGS = { L: BAGA, R: BAGA, propL: 'bagA', propR: 'bagB' };
const CANE = { R: { k: [104, 108], h: [100, 168] }, propR: 'cane' };
const BASE = { hero: () => ({}), boy: () => ({}), red: () => ({}), lady: () => ({ ...BAGS }), old: () => ({ ...CANE }) };
const cyc = (f, k, off) => ((f * k + off) % 1 + 1) % 1;
const run = (f, off = 0, k = 0.11) => { const p = q(cyc(f, k, off), 1), s = Math.sin(2 * Math.PI * p), a = (x) => R0(x / 6) * 6;
  return { L: { k: [92, 70], h: [70, a(44 - 34 * s)] }, R: { k: [92, 70], h: [70, a(44 + 34 * s)] }, walk: p, run: 1, lift: 0.085 * Math.abs(Math.sin(2 * Math.PI * cyc(f, k, off))), roll: 0.045 * Math.sin(2 * Math.PI * cyc(f, k, off)), headTilt: R0(3 * s), blink: 0 }; };
const hop = (f, off = 0, k = 0.05, h = 0.12) => ({ lift: h * Math.abs(Math.sin(Math.PI * (f * k * 2 + off))) });
const CHEER = (f, o = 0) => { const s = R0(Math.sin(f * 0.6 + o) * 2) * 5; return { expr: 'cheer', L: { k: [122, 26], h: [136 + s, -64] }, R: { k: [122, 26], h: [136 - s, -64] } }; };
const WIDE = { L: { k: [112, 70], h: [138, 96] }, R: { k: [112, 70], h: [138, 96] } };   // arms out for balance
const at = (x, z, o = {}) => ({ x, z, ...o });
const back = { back: 1 }, shiver = (f, o = 0) => ({ roll: 0.012 * Math.sin(f * 1.9 + o) });
const lie = (f, o = {}) => ({ prone: 1, blink: undefined, ...o });
const crawl = (f, k = 0.05) => { const s = Math.sin(2 * Math.PI * cyc(f, k, 0)), a = (v) => R0(v / 4) * 4; return { prone: 1, hd: 0.42 + 0.05 * s, hL: [a(-88 - 6 * s), a(-16 - 22 * Math.max(0, s))], hR: [a(88 - 6 * s), a(-16 - 22 * Math.max(0, -s))], roll: 0.035 * s, x_: 0.05 * s, blink: 0 }; };
const GRIP = { hL: [-46, -15], hR: [46, -15], grip: 1 };
// the train of four behind the tractor: hero in front, then the lady, the woman in red, the old man
const T1 = w(99) + 0.05, T2 = w(109) - 0.1, LEAD0 = 11.2, LEAD1 = -1.6;
const lead = (t) => { const x = clamp((t - T1) / (T2 - T1)); return lerp(LEAD0, LEAD1, 0.75 * x + 0.25 * x * x * (3 - 2 * x)); };
const TRAIN = [['hero', -0.02, 0], ['lady', 0.62, 1.75], ['red', -0.64, 2.05], ['old', 0.05, 3.5]];
const train = (f, t, ex) => Object.fromEntries(TRAIN.map(([k, x, dz], i) => { const z = lead(t) + dz; return [k, at(x + 0.05 * Math.sin(t * 5 + i * 1.7), z, { prone: 1, hd: [0.42, 0.5, -0.5, -0.3][i] + 0.16 * Math.sin(t * 3.2 + i * 1.3), ...(k === 'lady' ? { hL: [-46, -15], hR: [46, -15], grip: 1, bags: 1 } : GRIP), slide: 1, roll: 0.03 * Math.sin(t * 9 + i * 2), blink: 0, look: 0, expr: ex[i] })]; }));
const FLAT = (f, ex = {}, bk = 0) => { const o = (k, hd) => ({ prone: 1, hd, back: bk || undefined, hL: [-92, -14], hR: [92, -14], ...(ex[k] ? { expr: ex[k] } : {}) }); return { hero: at(bk ? -0.05 : 0, 12.95, o('hero', bk ? -0.25 : 0.4)), old: at(-1.1, 13.55, o('old', -0.6)), lady: at(bk ? 1.5 : 1.02, bk ? 13.4 : 13.75, { ...o('lady', 0.55), hL: [-46, -15], hR: [46, -15], bags: 1 }), red: bk ? at(0.62, 14.35, o('red', 0.3)) : at(-0.12, 14.75, o('red', -0.35)) }; };

// ---------- shots ----------
// cam: around a face A/B = [az, el, dist, fov, face x, face y]. az 0 = seen from the lake (shore and trees behind), 180 = from the shore (the lake behind).
// t = when the fast part of the move starts, df = how long, dr = share of the slow drift. rev = metres the white cracks have run, gap = open water, brk = line behind which the ice breaks up
const T0 = (i, d = 0.06) => w(i) - d;
const PLAN = [
  { id: 'hook', t: 0, size: 'WS', note: 'five people close together, white cracks run out from under their feet', main: 'hero', ink: 90, rev: (u, t) => 3.6 + 5.4 * smo(t / 0.9), gap: 0.03,
    cam: { A: [3, 13, 5.7, 54, 0, 0.42], B: [-3, 11, 5.2, 54, 0, 0.42], t: w(3), df: 0.6, dr: 0.45 },
    sc: (f) => ({ hero: at(0, 14.3, { ...WIDE, expr: 'shock', up: -0.6, blink: 0, ...shiver(f) }), boy: at(-0.78, 14.55, { expr: 'nervous', ...shiver(f, 1), look: 0.6 }), lady: at(0.98, 13.9, { expr: 'shock', blink: 0, ...shiver(f, 2) }), old: at(-0.62, 13.25, { expr: 'gulp', ...shiver(f, 3) }), red: at(0.34, 13.0, { expr: 'gulp', ...shiver(f, 4) }) }) },
  { id: 'thin', t: T0(5), size: 'MS', note: 'you look down at the cracks', main: 'hero', ink: 70, rev: () => 9, gap: 0.03,
    cam: { A: [-14, 34, 4.2, 50, 0, 0.34], B: [6, 38, 3.5, 50, 0, 0.33], t: w(6), df: 0.45, dr: 0.45 },
    sc: (f) => ({ hero: at(0, 14.1, { ...WIDE, expr: 'nervous', up: -1.6, look: 0, blink: 0, ...shiver(f) }), boy: at(-0.95, 13.1, { expr: 'gulp' }), old: at(-0.3, 12.2, { expr: 'gulp' }), lady: at(1.1, 12.7, { expr: 'nervous' }) }) },
  { id: 'step', t: T0(7), size: 'MS', note: 'the lady lifts one foot', main: 'lady', ink: 70, rev: () => 9, gap: 0.03,
    cam: { A: [10, 20, 4.3, 50, 0, 0.34], B: [0, 16, 3.6, 50, 0, 0.34], t: w(9) - 0.1, df: 0.4, dr: 0.4 },
    sc: (f, u, t) => ({ lady: at(0.5, 13.8, { expr: t > w(9) ? 'gulp' : 'oops', walk: t > w(8) && t < w(9) + 0.35 ? 0.25 : undefined, up: -1.2, look: 0, blink: 0, roll: 0.03 * Math.sin(t * 7) }), old: at(-0.62, 12.6, { expr: 'shock', look: 1, blink: 0 }), hero: at(1.6, 12.2, { ...WIDE, expr: 'shock', look: -1, blink: 0 }) }) },
  { id: 'breaks', t: T0(10), size: 'WS', note: 'crack: gaps open, dark water between the plates', main: 'hero', ink: 90, rev: () => 16, gap: (u, t) => 0.03 + 0.16 * smo((t - w(12)) / 0.18), gr: 9, bob: 1,
    cam: { A: [8, 32, 6.6, 52, 0, 0.36], B: [-4, 38, 5.7, 52, 0, 0.36], t: w(12) - 0.05, df: 0.35, dr: 0.3 },
    sc: (f, u, t) => { const b = t > w(12), j = b ? { lift: 0.18 * Math.max(0, Math.sin((t - w(12)) * 11)) * (t < w(12) + 0.29 ? 1 : 0) } : {}; return { hero: at(0, 14.3, { ...WIDE, expr: b ? 'shock' : 'nervous', blink: 0, ...j }), boy: at(-0.8, 14.5, { ...(b ? { L: 'up', R: 'up' } : {}), expr: b ? 'shock' : 'nervous', blink: 0, ...j }), lady: at(1.0, 13.85, { expr: b ? 'shock' : 'gulp', blink: 0, ...j }), old: at(-0.66, 13.2, { expr: b ? 'shock' : 'gulp', blink: 0, ...j }), red: at(0.34, 12.95, { expr: b ? 'shock' : 'gulp', blink: 0, ...j }) }; } },
  { id: 'light', t: T0(13), size: 'MS', note: 'everybody looks down at the boy', main: 'boy', ink: 60, rev: () => 16, gap: 0.07,
    cam: { A: [-12, 10, 4.0, 50, 0, 0.47], B: [3, 7, 3.1, 50, 0, 0.47], t: w(17) - 0.1, df: 0.45, dr: 0.4 },
    sc: (f, u, t) => ({ boy: at(0, 14.4, { expr: t > w(17) ? 'nervous' : 'oops', R: t > w(17) ? { k: [84, 60], h: [20, 40], front: 1 } : 'hang', up: t > w(17) ? 0.8 : 0 }), hero: at(-0.78, 13.4, { expr: 'think', look: 1.2, up: -1 }), lady: at(0.95, 13.2, { expr: 'smile', look: -1.2, up: -1 }), old: at(0.1, 12.5, { expr: 'stern', look: 0, up: -1 }) }) },
  { id: 'rope', t: T0(18), size: 'MS', note: 'he gets the rope: round his waist', main: 'boy', ink: 60, rev: () => 16, gap: 0.07,
    cam: { A: [12, 8, 4.1, 50, -0.03, 0.42], B: [-2, 6, 3.5, 50, -0.03, 0.42], t: w(20), df: 0.45, dr: 0.4 },
    sc: (f, u, t) => ({ boy: at(-0.3, 14.4, { expr: t > w(22) - 0.1 ? 'proud' : 'neutral', rope: 1, L: 'hip', look: t > w(22) - 0.1 ? 0 : 1 }), hero: at(0.55, 14.0, { expr: 'smile', L: { k: [104, 110], h: [112, 176] }, R: { k: [104, 100], h: [92, 168] }, propR: 'coil', look: -1.2, up: -1 }), old: at(-1.25, 12.6, { expr: 'stern', look: 1 }) }),
    ropes: (h) => [h.sag(h.waist('boy', 1), h.hand('hero', -1), 0.12), h.sag(h.hand('hero', -1), h.hand('hero', 1), 0.16)] },
  { id: 'crawl', t: T0(23), size: 'MS', note: 'flat on the ice, towards us; the four behind him hold the rope', main: 'boy', ink: 90, rev: () => 16, gap: 0.05, land: 1,
    cam: { A: [172, 23, 4.8, 50, 0, 0.55], B: [184, 21, 3.9, 50, 0, 0.55], t: w(25), df: 0.6, dr: 0.45, track: 1 },
    sc: (f, u) => ({ boy: at(0, lerp(8.6, 6.4, u), { ...crawl(f), rope: 1, expr: 'nervous', look: 0 }), hero: at(0, 14.2, { expr: 'nervous', L: 'hold', R: 'hold' }), lady: at(1.1, 14.5, { expr: 'nervous' }), old: at(-1.1, 14.6, { expr: 'stern' }), red: at(-0.5, 15.4, { expr: 'nervous' }) }),
    ropes: (h) => [h.ground([h.R.boy.x, 0.2, h.R.boy.z + 0.3], h.hand('hero', 1), 0.3)] },
  { id: 'crack1', t: T0(28, 0.04), size: 'CU', note: 'a crack runs past him', main: 'boy', ink: 60, rev: () => 16, gap: (u, t) => 0.04 + 0.15 * smo((t - w(28)) / 0.12), gr: 14, land: 1,
    cam: { A: [196, 40, 2.9, 50, 0, 0.42], B: [186, 42, 2.5, 50, 0, 0.42], t: w(28), df: 0.2, dr: 0.4 },
    sc: () => ({ boy: at(0.8, 5.8, { prone: 1, hd: 0.5, hL: [-104, -16], hR: [96, -40], rope: 1, expr: 'shock', look: -1, blink: 0 }) }), ropes: (h) => [h.ground([0.8, 0.2, h.R.boy.z + 0.3], [0, 0.4, 14], 0.3)] },
  { id: 'crack2', t: T0(29, 0.04), size: 'MS', note: 'four frightened faces', main: 'hero', ink: 60, rev: () => 16, gap: 0.14, land: 1,
    cam: { A: [170, 6, 3.5, 50, 0, 0.42], B: [176, 5, 3.0, 50, 0, 0.42], t: w(29), df: 0.25, dr: 0.4 },
    sc: (f) => ({ hero: at(0, 13.8, { expr: 'shock', L: 'hold', R: 'hold', blink: 0, ...shiver(f), look: 0 }), lady: at(0.8, 14.6, { expr: 'shock', blink: 0 }), old: at(-0.75, 14.7, { expr: 'shock', blink: 0 }), red: at(0.1, 15.6, { expr: 'shock', blink: 0 }) }) },
  { id: 'makes', t: T0(30), size: 'MS', note: 'on the snow! he jumps for joy', main: 'boy', ink: 70, rev: () => 16, gap: 0.05,
    cam: { A: [-14, 7, 3.9, 50, 0, 0.42], B: [2, 4, 3.0, 50, 0, 0.42], t: w(31) - 0.05, df: 0.35, dr: 0.35 },
    sc: (f) => ({ boy: at(0, -1.7, { ...CHEER(f), ...hop(f, 0, 0.055, 0.16), rope: 1, look: 0, blink: 0 }) }), ropes: (h) => [h.ground(h.waist('boy', 1), [0.5, 0, 6], 0.25)] },
  { id: 'pull', t: T0(33), size: 'MS', note: 'you shout and wave with the rope in your hand', main: 'hero', ink: 70, rev: () => 16, gap: 0.09, land: 1, puffs: 0,
    cam: { A: [188, 8, 4.0, 50, 0, 0.4], B: [178, 5, 3.0, 50, 0, 0.41], t: w(34), df: 0.4, dr: 0.35 },
    sc: (f) => ({ hero: at(0, 13.6, { expr: 'cheer', L: { k: [122, 26], h: [R0((130 + 22 * Math.sin(f * 0.5)) / 4) * 4, -66] }, R: { k: [96, 104], h: [70, 128], front: 1 }, look: 0, blink: 0 }), lady: at(0.95, 14.7, { expr: 'smile' }), old: at(-0.9, 14.9, { expr: 'stern' }), red: at(-0.42, 15.8, { expr: 'neutral' }) }),
    ropes: (h) => [h.ground(h.hand('hero', 1), [0.4, 0, 6], 0.15)] },
  { id: 'looks', t: T0(37), size: 'CU', note: 'he looks at you. No smile', main: 'boy', ink: 50, soft: 1, rev: () => 16, gap: 0.05,
    cam: { A: [9, 3, 2.5, 48, 0, 0.42], B: [0, 1, 1.5, 48, 0, 0.42], t: w(42) - 0.1, df: 0.55, dr: 0.45 },
    sc: (f, u, t) => ({ boy: at(0, -1.7, { expr: 'cold', rope: 1, look: 0, headTilt: 0, blink: 0 }) }) },
  { id: 'runs', t: T0(43), size: 'MS', note: 'he turns round and runs', main: 'boy', ink: 80, rev: () => 16, gap: 0.05,
    cam: { A: [-4, 9, 3.6, 50, 0, 0.42], B: [4, 8, 3.4, 50, 0, 0.42], t: w(45), df: 0.3, dr: 0.5 },
    sc: (f, u) => ({ boy: at(lerp(0, 0.15, u), lerp(-2.0, -4.6, u), { ...run(f), ...back, rope: 1 }) }), ropes: (h) => [h.ground([h.R.boy.x, h.R.boy.y + 0.62, h.R.boy.z + 0.12], [-0.4, 0, 5], 0.35)] },
  { id: 'away', t: T0(46), size: 'WS', note: 'seen over your shoulder: he runs into the trees', main: 'hero', wide: 1, ink: 120, rev: () => 16, gap: 0.08,
    cam: { A: [10, 13, 3.6, 52, 0.02, 0.58], B: [2, 15, 3.2, 52, 0.02, 0.6], t: w(46) + 0.25, df: 0.5, dr: 0.45 },
    sc: (f, u) => ({ hero: at(0, 13.8, { ...back, R: { k: [118, 40], h: [150, -10] } }), boy: at(lerp(0.2, 0.7, u), lerp(-6, -11.5, u), { ...run(f, 0.2), ...back, rope: 1 }) }), ropes: (h, u) => [h.ground([h.R.boy.x, h.R.boy.y + 0.6, h.R.boy.z + 0.1], [0.55, 0, lerp(11.5, 6.5, u)], 0.4)] },
  { id: 'with', t: T0(47), size: 'MS', note: 'the end of the rope slides away over the ice', main: 'hero', ink: 60, rev: () => 16, gap: 0.09, land: 1,
    cam: { A: [172, 27, 3.9, 50, 0, 0.36], B: [182, 25, 3.3, 50, 0, 0.36], t: w(49) - 0.08, df: 0.35, dr: 0.4 },
    sc: (f, u, t) => ({ hero: at(0, 13.4, { expr: t > w(49) - 0.08 ? 'angry' : 'shock', L: { k: [116, 60], h: [120, 24] }, R: { k: [116, 60], h: [120, 24] }, up: t > w(49) ? 0 : -1.2, look: 0, blink: 0, squash: sq(f, w(49)) }), lady: at(1.0, 14.7, { expr: 'shock', blink: 0 }), old: at(-0.95, 14.8, { expr: 'stern' }) }),
    ropes: (h, u) => [h.ground([0.15, 0, lerp(12.75, 11.2, u)], [-0.3, 0, 2], 0.22)] },
  { id: 'scream', t: T0(50), size: 'CU', note: 'she screams', main: 'lady', ink: 50, soft: 1, rev: () => 16, gap: 0.09, land: 1,
    cam: { A: [190, 3, 2.3, 50, 0, 0.42], B: [180, 1, 1.5, 50, 0, 0.42], t: w(52) - 0.08, df: 0.3, dr: 0.35 },
    sc: (f, u, t) => { const s = t > w(52) - 0.06; return { lady: at(0, 13.6, { expr: s ? 'angry' : 'shock', look: 0, blink: 0, headTilt: s ? R0(4 * Math.sin(f * 1.4)) : 0, squash: sq(f, w(52), 0.06) }), hero: at(-1.3, 15.3, { expr: 'shock', look: 1 }) }; } },
  { id: 'says', t: T0(53), size: 'MS', note: 'the old man shakes his head', main: 'old', ink: 60, rev: () => 16, gap: 0.09, land: 1,
    cam: { A: [168, 5, 3.4, 50, 0, 0.42], B: [176, 4, 2.7, 50, 0, 0.42], t: w(55), df: 0.4, dr: 0.45 },
    sc: (f) => ({ old: at(0, 13.6, { expr: 'stern', look: 0, headTilt: R0(4 * Math.sin(f * 0.35)) }), red: at(-0.95, 14.8, { expr: 'nervous', look: 1 }), hero: at(0.95, 14.9, { expr: 'nervous', look: -1 }) }) },
  { id: 'knew', t: T0(57), size: 'CU', note: 'I knew it', main: 'old', ink: 50, soft: 1, rev: () => 16, gap: 0.09, land: 1,
    cam: { A: [186, 2, 2.0, 48, 0, 0.43], B: [180, 1, 1.5, 48, 0, 0.43], t: w(58), df: 0.35, dr: 0.35 },
    sc: (f, u, t) => ({ old: at(0, 13.6, { expr: t > w(58) ? 'angry' : 'stern', look: 0, blink: 0, squash: sq(f, w(58), 0.03) }), red: at(-1.25, 15.4, { expr: 'nervous' }) }) },
  { id: 'breaking', t: T0(60), size: 'WS', note: 'seen from above: open water between the plates', main: 'hero', ink: 90, rev: () => 16, gap: (u) => 0.12 + 0.18 * u, gr: 15, bob: 1,
    cam: { A: [-8, 44, 7.4, 52, 0, 0.38], B: [6, 40, 6.2, 52, 0, 0.37], t: w(62), df: 0.6, dr: 0.45 },
    sc: (f) => ({ hero: at(0, 14.25, { ...WIDE, expr: 'shock', up: -1, blink: 0, ...shiver(f) }), lady: at(1.02, 13.7, { expr: 'shock', blink: 0, ...shiver(f, 1) }), old: at(-1.02, 13.7, { expr: 'shock', blink: 0, ...shiver(f, 2) }), red: at(0.04, 12.75, { expr: 'shock', blink: 0, ...shiver(f, 3) }) }) },
  { id: 'min1', t: w(64) + 0.62, size: 'WS', note: 'they lie flat on the ice to spread their weight', main: 'hero', ink: 80, lt: 'eve', rev: () => 16, gap: 0.24, gr: 15, bob: 1, land: 1,
    cam: { A: [188, 40, 6.2, 52, 0.0, 0.5], B: [180, 36, 5.5, 52, 0.0, 0.48], t: w(66), df: 0.5, dr: 0.6 },
    sc: (f) => FLAT(f, { hero: 'nervous', old: 'stern', lady: 'nervous', red: 'gulp' }) },
  { id: 'min2', t: T0(67), size: 'CU', note: 'the woman in red shivers', main: 'red', ink: 60, lt: 'eve', rev: () => 16, gap: 0.27, gr: 15, bob: 1, land: 1, soft: 1,
    cam: { A: [172, 27, 3.2, 50, 0, 0.44], B: [178, 24, 2.7, 50, 0, 0.44], t: w(68), df: 0.4, dr: 0.55 },
    sc: (f) => ({ red: at(0.0, 12.95, { prone: 1, hd: 0.6, hL: [-92, -14], hR: [92, -14], expr: 'tired', ...shiver(f), look: 0 }), old: at(-1.25, 14.0, { prone: 1, hd: -0.5, hL: [-90, -14], hR: [90, -14], expr: 'sleepy', ...shiver(f, 2) }) }) },
  { id: 'nobody', t: T0(69), size: 'WS', note: 'over their backs: an empty shore, silent trees', main: 'hero', wide: 1, ink: 120, lt: 'eve', rev: () => 16, gap: 0.27, gr: 15, bob: 1,
    cam: { A: [5, 20, 5.6, 52, 0, 0.58], B: [0, 18, 5.0, 52, 0, 0.58], t: w(71), df: 0.8, dr: 0.6 },
    sc: (f) => FLAT(f, {}, 1) },
  { id: 'sad', t: w(71) + 0.42, size: 'CU', note: 'your face on the ice', main: 'hero', ink: 50, soft: 1, lt: 'eve', rev: () => 16, gap: 0.27, gr: 15, bob: 1, land: 1,
    cam: { A: [186, 25, 2.8, 48, 0, 0.44], B: [180, 21, 2.2, 48, 0, 0.44], t: w(72) - 0.2, df: 0.8, dr: 0.6 },
    sc: (f, u, t) => ({ hero: at(0, 12.95, { prone: 1, hd: 0.55, hL: [-92, -14], hR: [92, -14], expr: t > w(75) - 0.05 ? 'shock' : t > w(74) - 0.1 ? 'think' : 'tired', look: t > w(75) - 0.05 ? 0 : t > w(74) - 0.1 ? 1.4 : 0, headTilt: t > w(74) - 0.1 ? 0 : 5, squash: sq(f, w(75), 0.03), ...(t > w(72) ? { blink: 0 } : {}) }) }) },
  { id: 'engine', t: T0(76), size: 'WS', note: 'two lights between the trees', main: 'hero', wide: 1, ink: 120, lt: 'eve', rev: () => 16, gap: 0.27, gr: 15, bob: 1, lamps: 1,
    cam: { A: [-4, 18, 5.0, 52, 0, 0.6], B: [0, 16, 4.6, 48, 0, 0.62], t: w(77), df: 0.4, dr: 0.4 },
    sc: (f) => FLAT(f, {}, 1) },
  { id: 'small', t: T0(78), size: 'MS', note: 'a moment ago: he pulls and pulls, and slips on the snow', main: 'boy', ink: 60, mem: 1, rev: () => 16, gap: 0.05,
    cam: { A: [12, 8, 3.9, 50, 0, 0.42], B: [-2, 6, 3.1, 50, 0, 0.42], t: w(81), df: 0.45, dr: 0.45 },
    sc: (f, u, t) => ({ boy: at(0.06 * Math.sin(t * 8), -1.7, { expr: 'angry', rope: 1, L: { k: [70, 96], h: [34, 104], front: 1 }, R: { k: [70, 90], h: [14, 90], front: 1 }, roll: 0.13 * Math.sin(t * 7.5), walk: q(cyc(f, 0.09, 0), 1), blink: 0, look: 0, puff: 1 }) }), ropes: (h) => [h.line(h.hand('boy', 1), [0.1, 0.5, 9])] },
  { id: 'five', t: T0(83), size: 'WS', note: 'over his shoulder: too many people', main: 'boy', wide: 1, ink: 90, mem: 1, rev: () => 16, gap: 0.05, land: 1,
    cam: { A: [186, 16, 3.3, 52, 0, 0.62], B: [180, 15, 2.9, 46, 0, 0.62], t: w(85) - 0.1, df: 0.5, dr: 0.4 },
    sc: (f) => ({ boy: at(0, 4.6, { ...back, rope: 1, L: 'hold', R: 'hold' }), hero: at(0.2, 11.2, { ...CHEER(f), look: 0 }), lady: at(1.25, 11.6, { expr: 'angry' }), old: at(-1.15, 11.7, { expr: 'stern' }), red: at(-0.5, 12.4, {}) }) },
  { id: 'heknew', t: T0(87), size: 'CU', note: 'the same look again: now we understand it', main: 'boy', ink: 50, soft: 1, mem: 1, rev: () => 16, gap: 0.05,
    cam: { A: [-6, 2, 1.9, 48, 0, 0.42], B: [0, 1, 1.5, 48, 0, 0.42], t: w(89) - 0.05, df: 0.35, dr: 0.45 },
    sc: (f, u, t) => ({ boy: at(0, -1.7, { expr: t > w(89) ? 'sure' : 'cold', rope: 1, look: 0, blink: 0, headTilt: t > w(89) ? 4 : 0, squash: sq(f, w(89), 0.025) }) }) },
  { id: 'tied', t: T0(91), size: 'MS', note: 'he pulls a knot tight on an iron hook', main: 'boy', ink: 60, mem: 1, rev: () => 16, gap: 0.05, trac: () => -9.6,
    cam: { A: [20, 12, 3.9, 50, -0.12, 0.4], B: [8, 10, 3.4, 50, -0.12, 0.4], t: w(94), df: 0.4, dr: 0.45 },
    sc: (f, u, t) => ({ boy: at(-0.62, -7.35, { expr: 'sure', look: 1.2, up: -0.6, L: 'hang', R: { k: [92, 96], h: [R0((112 + 8 * Math.sin(t * 9)) / 4) * 4, 84] }, blink: 0 }) }), ropes: (h) => [h.sag(h.hand('boy', 1), h.hook(), 0.03), h.ground(h.hook(), [0.8, 0, -3.5], 0.2)] },
  { id: 'tractor', t: T0(96), size: 'MS', note: 'he drives a tractor out of the trees', main: 'boy', ink: 100, lt: 'gold', rev: () => 16, gap: 0.05, trac: (u) => lerp(-13.5, -7.2, u), puffs: 1,
    cam: { A: [0, 6, 6.6, 50, 0, 0.36], B: [-11, 7, 5.4, 50, 0, 0.36], t: w(98) - 0.1, df: 0.45, dr: 0.45, track: 1 },
    sc: (f, u, t) => ({ boy: seat(f, lerp(-13.5, -7.2, u), { expr: t > w(98) + 0.2 ? 'cheer' : 'sure' }) }), ropes: (h) => [h.ground(h.hook(), [0.9, 0, h.tz + 5.6], 0.5)] },
  { id: 'pulls', t: T0(99), size: 'WS', note: 'the rope is tight; the train of four starts to slide', main: 'hero', ink: 110, lt: 'gold', rev: () => 16, gap: 0.1, gr: 15, brk: 1, bob: 1, trac: (u, t) => lead(t) - 16.2, puffs: 1,
    cam: { A: [186, 36, 5.6, 52, 0, 0.5], B: [178, 33, 5.1, 52, 0, 0.5], t: w(101), df: 0.4, dr: 0.5, track: 1 }, land: 1,
    sc: (f, u, t) => train(f, t, ['shock', 'shock', 'shock', 'shock']), ropes: trainRope },
  { id: 'all', t: T0(103), size: 'WS', note: 'like a train over the ice; behind them it breaks up', main: 'hero', ink: 110, lt: 'gold', rev: () => 16, gap: 0.1, gr: 15, brk: 1, bob: 1, trac: (u, t) => lead(t) - 16.2, puffs: 1, land: 1,
    cam: { A: [172, 41, 6.6, 52, 0.0, 0.55], B: [186, 37, 5.8, 52, 0.0, 0.55], t: w(105), df: 0.45, dr: 0.5, track: 1 },
    sc: (f, u, t) => train(f, t, ['cheer', 'shock', 'smile', 'shock']), ropes: trainRope },
  { id: 'bags', t: T0(106), size: 'MS', note: 'the lady and her two bags', main: 'lady', ink: 70, lt: 'gold', rev: () => 16, gap: 0.1, gr: 15, brk: 1, bob: 1, trac: (u, t) => lead(t) - 16.2, puffs: 1, land: 1,
    cam: { A: [188, 30, 3.7, 50, 0, 0.46], B: [180, 27, 3.1, 50, 0, 0.46], t: w(108) - 0.05, df: 0.35, dr: 0.45, track: 1 },
    sc: (f, u, t) => { const R = train(f, t, ['cheer', t > w(108) - 0.05 ? 'beam' : 'oops', 'smile', 'shock']); delete R.hero; return R; }, ropes: trainRope },
  { id: 'drive', t: w(108) + 0.42, size: 'MS', note: 'he drives backwards, small and proud', main: 'boy', ink: 90, lt: 'gold', rev: () => 16, gap: 0.05, trac: (u, t) => lead(t) - 16.2, puffs: 1,
    cam: { A: [-14, 10, 4.4, 50, 0, 0.36], B: [-4, 9, 3.8, 50, 0, 0.36], t: w(108) + 0.55, df: 0.35, dr: 0.5, track: 1 },
    sc: (f, u, t) => ({ boy: seat(f, lead(t) - 16.2, { expr: 'proudk' }) }), ropes: (h) => [h.line(h.hook(), [0, 0.1, h.tz + 15])] },
  { id: 'safe', t: w(108) + 1.02, size: 'WS', note: 'on the snow! all the ice behind them is broken', main: 'hero', ink: 110, lt: 'gold', rev: () => 16, gap: 0.3, gr: 16, brk: 2, bob: 1, land: 1,
    cam: { A: [178, 14, 4.9, 52, 0, 0.42], B: [184, 18, 5.3, 52, 0, 0.42], t: w(108) + 1.2, df: 0.4, dr: 0.4 },
    sc: (f) => ({ hero: at(0, -2.6, { ...CHEER(f), ...hop(f, 0, 0.055, 0.14), blink: 0, look: 0 }), lady: at(1.0, -2.1, { expr: 'laugh', ...hop(f, 0.4, 0.05, 0.07) }), old: at(-0.95, -2.0, { expr: 'tired' }), red: at(0.42, -1.1, { ...CHEER(f, 2), ...hop(f, 0.7, 0.05, 0.1) }) }) },
  { id: 'oldman', t: T0(109), size: 'MS', note: 'the old man stands in front of the boy', main: ['old', 'boy'], ink: 70, lt: 'gold', rev: () => 16, gap: 0.1, trac: () => -9.6, parked: 1,
    cam: { A: [-10, 6, 3.9, 50, 0, 0.42], B: [2, 5, 3.4, 50, 0, 0.42], t: w(112), df: 0.45, dr: 0.45 },
    sc: () => ({ old: at(-0.5, -4.4, { expr: 'stern', look: 1.1, up: -1, cane0: 1 }), boy: at(0.52, -4.3, { expr: 'nervous', look: -1.1, up: 1 }) }) },
  { id: 'wrong', t: T0(114), size: 'MS', note: 'he takes off his hat', main: ['old', 'boy'], ink: 70, lt: 'gold', rev: () => 16, gap: 0.1, trac: () => -9.6, parked: 1,
    cam: { A: [8, 5, 3.5, 50, 0, 0.42], B: [-2, 4, 3.0, 50, 0, 0.42], t: w(116) - 0.05, df: 0.4, dr: 0.4 },
    sc: (f, u, t) => { const g = t > w(115) - 0.02, k = smo((t - w(115) + 0.02) / 0.25), hx = R0(lerp(80, 26, k) / 6) * 6, hy = R0(lerp(-150, 96, k) / 10) * 10; return { old: at(-0.5, -4.4, { expr: t > w(116) ? 'sorry' : 'oops', look: 0.9, up: -1, cane0: 1, nohat: g ? 1 : 0, headTilt: g ? 7 : 0, L: 'hang', R: g ? { k: [118, 60], h: [hx, hy], front: 1 } : { k: [118, 0], h: [78, -160] }, propR: g ? 'hat' : null, blink: 0 }), boy: at(0.52, -4.3, { expr: t > w(116) ? 'smile' : 'oops', look: -0.9, up: 1, blink: 0 }) }; } },
  { id: 'proud', t: T0(118), size: 'CU', note: 'the boy beams', main: 'boy', ink: 50, soft: 1, lt: 'gold', rev: () => 16, gap: 0.1, trac: () => -9.6, parked: 1,
    cam: { A: [-8, 3, 2.1, 48, 0, 0.42], B: [2, 2, 1.7, 48, 0, 0.42], t: w(118) - 0.05, df: 0.35, dr: 0.4 },
    sc: (f, u, t) => ({ boy: at(0, -4.3, { expr: t > w(118) ? 'beam' : 'smile', look: 0, headTilt: 4, blink: t > w(118) ? 0 : undefined, squash: sq(f, w(118), 0.03) }), old: at(-1.25, -5.4, { expr: 'smile', nohat: 1, cane0: 1, look: 1 }) }) },
  { id: 'would', t: T0(119), size: 'MS', note: 'all five, straight to us', main: 'hero', ink: 80, lt: 'gold', rev: () => 16, gap: 0.1, trac: () => -9.6, parked: 1,
    cam: { A: [-6, 7, 4.5, 52, 0, 0.42], B: [3, 6, 3.9, 50, 0, 0.42], t: w(122) - 0.1, df: 0.5, dr: 0.4 },
    sc: () => ({ hero: at(0, -3.6, { expr: 'neutral', look: 0, headTilt: 4, L: 'shrug', R: 'shrug' }), boy: at(-0.76, -3.95, { expr: 'smile', L: 'hip', R: 'hip', look: 0 }), lady: at(0.9, -4.8, { expr: 'smile', look: 0 }), old: at(-0.72, -5.6, { expr: 'smile', cane0: 1, look: 0 }), red: at(0.34, -6.0, { expr: 'smile', look: 0 }) }) },
];
function seat(f, z, o) { return at(0, z + TRAC.seat[2], { base: floorY(0, z) + 0.98 + 0.012 * Math.sin(f * 1.3), noblob: 1, wheel: q(0.12 * Math.sin(f * 0.25), 1), L: 'wheel', R: 'wheel', look: 0, blink: 0, ...o }); }
function trainRope(h) { const P = [h.hook()]; for (const [k, x] of TRAIN) if (h.R[k]) { const r = h.R[k]; void x; P.push([r.x, 0.05, r.z - 0.18]); P.push([r.x, 0.05, r.z + 0.02]); } return [P]; }
function sq(f, t0, a = 0.05) { const e = f - F(t0); return e >= 0 && e < 6 ? q(a * (1 - e / 6) * (e % 2 ? -1 : 1), 3) : 0; }
export const SHOTS = PLAN.map((S, i, A) => ({ ...S, a: F(S.t), b: i + 1 < A.length ? F(A[i + 1].t) - 1 : TOTAL - 1 }));
export const shotAt = (f) => SHOTS.find((S) => f >= S.a && f <= S.b) || SHOTS[SHOTS.length - 1];
export const CUTS = SHOTS.map((S) => ({ id: S.id, a: S.a, b: S.b, size: S.size, cell: S.note }));

// ---------- light: a cold bright day, a blue late afternoon while they wait, gold when the tractor comes ----------
const LIGHT = { az: 58, el: 42, sky: '#f4f8ff', ground: '#b8c4d8', hemi: 2.05, sun: '#fff4e2', sunI: 1.9, fog: '#cfdeee', fogNear: 60, fogFar: 420, skyTop: '#6fa3d8', skyHor: '#dcebf8', sat: 1.16, vig: 0.24, shadowExt: 12, tint: '#ffffff', waterDeep: '#0f3350', waterShal: '#3f86ac', glint: '#ffffff' };
const LT = { eve: { sky: '#b4c6f4', ground: '#5f74a8', hemi: 1.5, sun: '#b8ccff', sunI: 0.95, el: 26, fog: '#7f98c6', fogNear: 30, fogFar: 260, skyTop: '#3f5a9c', skyHor: '#a4b6dc', tint: '#c6d2f4', waterDeep: '#0a1f3c', waterShal: '#2c5a88', vig: 0.4, sat: 1.12 },
  gold: { sky: '#fbf2f6', ground: '#c0b0bc', sun: '#ffd8a4', sunI: 2.1, el: 36, fog: '#f2dcc8', fogNear: 60, fogFar: 380, skyTop: '#6f98d0', skyHor: '#ffdcae', tint: '#fff2e2', waterDeep: '#123a58', waterShal: '#5a98b4' } };
const MEM = { gain: '#fff0d8', sat: 0.86, vig: 0.42 };   // "a moment ago"
export const lightFor = (S) => ({ ...LIGHT, ...(LT[S.lt] || {}), ...(S.mem ? MEM : {}), ...(S.id === 'safe' ? { az: 100, el: 44 } : S.land ? { az: -58 } : {}), ...(S.brk || ['hook', 'nobody', 'engine', 'away'].includes(S.id) ? { shadowExt: 18 } : {}) });

// ---------- who stands where ----------
export const HEAD_TOP = 172 * DU, CHIN = 70 * DU;
const FHU = Object.fromEntries(Object.keys(CHX).map((k) => [k, -(dims(CHX[k], 'stand').hcy + 30) * DU])), PFH = (PRONE - 30) * DU;
const people = (f) => { const S = shotAt(f), R = S.sc(f, (f - S.a) / Math.max(1, S.b - S.a), f / 30); for (const k in R) { const r = R[k]; r.x += r.x_ || 0; r.gy = r.base ?? floorY(r.x, r.z) + (r.z < 0.6 ? -0.015 : 0.004); r.sy = r.gy; r.y = r.gy + (r.lift || 0); } return R; };
export const faceOf = (a) => a.face;
const fh = (k, r) => (r.prone ? PFH : FHU[k]) * SIZE[k];
const facesAt = (f, smooth) => { const R = people(f), o = {}; for (const k in R) o[k] = [R[k].x - (smooth ? R[k].x_ || 0 : 0), fh(k, R[k]) + (smooth ? R[k].sy : R[k].y), R[k].z]; return o; };
export const mainOf = (f) => shotAt(f).main;

// ---------- cameras ----------
const orb = (P, az, el, d) => [P[0] + d * Math.cos(el * RAD) * Math.sin(az * RAD), P[1] + d * Math.sin(el * RAD), P[2] + d * Math.cos(el * RAD) * Math.cos(az * RAD)];
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const burst = (f, t0, df, tEnd, cr = 0.2) => { const x = f / 30 - t0; if (x <= 0) return 0; if (x < df) return (1 - cr) * M.smooth(x / df); return 1 - cr + cr * clamp((x - df) / Math.max(0.1, tEnd - t0 - df)); };
const HALF = 128 * DU;
const aim = (c, P, fx, fy, asp, half) => { const th = Math.tan(c.fov / 2 * RAD); let v = c.pos.map((x, i) => x - P[i]), d = Math.hypot(...v); const dmin = Math.max(HEAD_TOP / ((fy - 0.02) * 2 * th), half / (0.95 * (1 - 2 * Math.abs(fx)) * th * asp)); if (d < dmin) { v = v.map((x) => x * dmin / d); d = dmin; }
  const pos = P.map((x, i) => x + v[i]), rn = Math.hypot(v[0], v[2]) || 1, sx = -fx * 2 * d * th * asp, up = Math.cos(Math.asin(clamp(v[1] / d, -1, 1))); return { ...c, pos, look: [P[0] + v[2] / rn * sx, P[1] - d * (1 - 2 * fy) * th / up, P[2] - v[0] / rn * sx] }; };
export const camAt = (f) => { const S = shotAt(f), c = S.cam, k = c.dr * M.smooth(clamp((f - S.a) / Math.max(1, F(c.t) - S.a))) + (1 - c.dr) * burst(f, c.t, c.df, (S.b + 1) / 30, c.cr ?? 0.14);
  const A0 = facesAt(c.track ? f : S.a, true), pts = [].concat(S.main).map((n) => A0[n]), mid = [0, 1, 2].map((i) => pts.reduce((s, p) => s + p[i], 0) / pts.length); if (S.brk) mid[0] = S.main === 'hero' ? 0 : 0.62; if (S.id === 'small') mid[0] = 0;
  const p = c.A.map((v, i) => (i === 2 ? v * (c.B[i] / v) ** k : lerp(v, c.B[i], k))), o = aim({ pos: orb(mid, p[0], p[1], p[2]), fov: p[3] }, mid, p[4], p[5], 0.5625, pts.length > 1 ? HALF + Math.abs(pts[0][0] - pts[1][0]) / 2 : HALF);
  const shake = (t, a, n = 9) => { const d = f - F(t); return d >= 0 && d < n ? a * (1 - d / n) * (d % 2 ? -1 : 1) : 0; };
  const jog = S.brk === 1 ? 0.35 * Math.sin(f * 0.9) : ['tractor', 'drive'].includes(S.id) ? 0.25 * Math.sin(f * 1.6) : 0;
  o.roll = ({ thin: 3, scream: -3, with: 3, knew: 2, sad: -3, small: -2 }[S.id] || 0) * k + jog + shake(w(12), 1.1) + shake(w(28), 0.9) + shake(w(29), 0.9) + shake(w(49), 0.7) + shake(w(52), 0.8) + shake(w(64), 0.8) + shake(w(77), 0.5) + shake(T1 + 0.05, 0.9); o.flash = 0; return o; };
export const holeAt = () => null;
export const dofAt = (f) => { const S = shotAt(f), C = camAt(f), P = facesAt(f)[[].concat(S.main)[0]]; return { focus: dist(C.pos, P), cinf: S.soft ? 3 : 0, near: 0.2 }; };

// ---------- what the world does ----------
const val = (v, u, t) => (typeof v === 'function' ? v(u, t) : v);
const yawTo = (C, r) => Math.atan2(C.pos[0] - r.x, C.pos[2] - r.z);
export const worldAt = (f) => { const S = shotAt(f), u = (f - S.a) / Math.max(1, S.b - S.a), t = f / 30, R = people(f), C = camAt(f), puffs = []; let i = 0;
  for (const k in R) { i++; const r = R[k]; if ((r.run || r.puff) && r.z < 1) puffs.push([r.x, r.gy, r.z, i, 0.75]); if (r.slide) puffs.push([r.x - 0.75, 0, r.z + 0.5, i, 0.5], [r.x + 0.75, 0, r.z + 0.5, i + 7, 0.5]); }
  const tz = S.trac ? S.trac(u, t) : null; if (S.trac && !S.parked && S.id !== 'tied') for (const s of [-1, 1]) puffs.push([s * 0.86, floorY(0, tz), tz - 0.2, 20 + s, 2]);
  const G = (x, z, y = 0.03) => [x, floorY(x, z) + y, z];
  const place = (k, h) => { const r = R[k], y = yawTo(C, r), s = SIZE[k] * DU; return [r.x + Math.cos(y) * h[0] * s, r.y - h[1] * s, r.z - Math.sin(y) * h[0] * s]; };
  const h = { R, tz, G, hand: (k, s) => { const r = R[k]; return place(k, r.prone ? (s < 0 ? r.hL : r.hR) : armMix(CHX[k], 'stand', s, s < 0 ? r.L || 'hang' : r.R || 'hang')[2]); }, waist: (k, s) => { const D = dims(CHX[k], 'stand'); return place(k, [s * D.BW * 0.95, D.bodyTop + D.BH * 0.66]); },
    hook: () => [0, floorY(0, tz) + TRAC.hook[1] - 0.07, tz + TRAC.hook[2]], line: (a, b) => [a, b],
    sag: (a, b, d) => Array.from({ length: 21 }, (_, j) => { const k = j / 20; return a.map((v, q_) => lerp(v, b[q_], k) - (q_ === 1 ? d * 4 * k * (1 - k) : 0)); }),
    ground: (a, b, wob) => { const n = 60, L = Math.hypot(b[0] - a[0], b[2] - a[2]), P = []; for (let j = 0; j <= n; j++) { const k = j / n, x = lerp(a[0], b[0], k) + wob * Math.sin(k * L * 1.1 + 1) * Math.sin(Math.PI * k), z = lerp(a[2], b[2], k), fa = Math.max(0, a[1] - floorY(a[0], a[2])) * Math.exp(-k * L / 0.45), fb = Math.max(0, b[1] - floorY(b[0], b[2])) * Math.exp(-(1 - k) * L / 0.45); P.push(G(x, z, 0.03 + (a[1] ? fa : 0) + (b[1] ? fb : 0))); } return P; } };
  const last = R.old && R.old.slide ? R.old.z : null, L = fh('hero', { prone: 1 }); void L;
  return { ink: S.ink, puffs, rev: val(S.rev, u, t), gap: val(S.gap, u, t), gr: S.gr || 11, bob: S.bob, brk: S.brk === 1 ? last + 1.2 + 0.9 : S.brk === 2 ? 2.0 : null, trac: S.trac ? { z: tz } : null, ropes: S.ropes ? S.ropes(h, u, t) : [],
    lamps: S.lamps ? [-1, 1].map((s) => [s * 0.5, 2.6 + 0.04 * Math.sin(t * 40), lerp(-30, -27, u), (1.4 + 2.4 * smo((t - w(76)) / 0.5))]) : null,
    breath: Object.keys(R).filter((k) => !R[k].back && dist(C.pos, [R[k].x, 1, R[k].z]) < 8).map((k) => [R[k].x, R[k].y + fh(k, R[k]) - 0.08, R[k].z, SEED[k]]), parked: S.parked }; };

// ---------- actors ----------
const SC = 1.15, SEED = { hero: 3, boy: 5, lady: 7, old: 9, red: 2 };
const card = (T_, fn, k, opts, a) => ({ opts, key: fn + k + JSON.stringify(opts), draw: (p) => { const g = p.g; g.save(); g.translate(300, 975); g.scale(SC, SC); T_[fn](g, CHX[k], opts); g.restore(); }, ...a });
export const actorsAt = (f, T_) => { const S = shotAt(f), C = camAt(f), R = people(f), L = lightFor(S), out = [], n2 = Math.floor(f / 2) * 2 + 3600;
  for (const k in R) { const { x, z, y, gy, sy, lift, roll, base, noblob, prone, cane0, x_, slide, puff, hd, ...p } = R[k], I = idle(n2, SEED[k]); void sy; void lift; void x_; void slide; void puff; void hd;
    const o = { expr: 'neutral', L: 'hang', R: 'hang', look: q(0.6 * Math.sin(n2 * 0.04 + SEED[k]), 1), ...((p.back && k !== 'lady') || prone || cane0 ? {} : BASE[k]()), ...p };
    o.headTilt = q(I.headTilt * 0.4 + (o.headTilt || 0), 0); if (S.id === 'looks' || S.id === 'heknew') o.headTilt = p.headTilt || 0; if (o.blink === undefined) o.blink = blinkAt(f, SEED[k]); if (o.walk === undefined) delete o.walk; if (o.wheel === undefined) delete o.wheel; if (!o.propL) delete o.propL; if (!o.propR) delete o.propR; if (!o.back) delete o.back;
    if (o.back) { o.expr = 'neutral'; o.look = 0; o.blink = 0; delete o.up; }
    const s = SIZE[k], br = o.run || prone ? 0 : 0.005 * Math.sin(2 * Math.PI * (f / 78 + SEED[k] * 0.17)), yaw = yawTo(C, R[k]), cm = { who: k, face: [x, fh(k, R[k]) + y, z], tint: L.tint, tintMix: 0.4, shadow: true };
    if (prone) { const D = dims(CHX[k], 'stand'), Ln = (D.BH + D.LLg) * DU * s, th = (o.back ? 81 : 86) * RAD, sh_ = o.back ? 0.02 : 0.27; delete o.L; delete o.R; const { rope, grip, bags, ...rest } = o; void rope; void grip; void bags; void rest;
      out.push(card(T_, 'zflat', k, { walk: o.hL && R[k].x_ != null ? q(cyc(f, 0.05, 0), 1) : undefined }, { x: x + (Ln * Math.sin(th) + sh_) * Math.sin(R[k].hd || 0), y: y + 0.035, z: z + 0.04 + (Ln * Math.sin(th) + sh_) * Math.cos(R[k].hd || 0), s, yawAbs: Math.PI + (R[k].hd || 0), pitch: th, ground: null, tint: L.tint, tintMix: 0.4, shadow: true, order: 2 }));
      out.push(card(T_, 'zprone', k, o, { ...cm, x, y, z, s, roll, yawAbs: yaw, ground: gy, blobW: 1.5, blobD: 1.3, pitch: -Math.max(0, Math.asin(clamp((C.pos[1] - 0.3) / dist(C.pos, [x, 0.3, z]), 0, 1)) - 0.12) * 0.55 })); continue; }
    out.push(card(T_, 'zfull', k, o, { ...cm, x, y: y + br, z, s, roll, yawAbs: yaw, ground: noblob ? null : gy, slope: slope(z, x) })); void base; }
  return out; };
export { WHO };
