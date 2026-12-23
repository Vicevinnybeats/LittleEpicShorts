// Number 4 of The Five - "The balloon": an invented short story, 40 s. Every shot keys on a word number of the voice (times.js: WD).
// One table (PLAN) holds everything about a shot: when, who is the main person, the camera, how high the balloon is and where the five are.
// People live in RIG space (geo.js) and move with the balloon. in_() = standing in the basket, hang() = between two ropes, both hands exactly on them.
import { M, idle, blinkAt, q, clamp, lerp } from './motion.js';
import { WD, WHO, VDUR } from './times.js';
import { CHX, SIZE } from './chx.js';
import { DU, dims } from './rig.js';
import * as G from './geo.js';
export const FPS = 30, TOTAL = Math.round(VDUR * 30);
const RAD = Math.PI / 180, w = (i) => WD[i][0], F = (t) => Math.round(t * 30), R0 = Math.round, S_ = Math.sin;
const smo = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };

// ---------- poses ----------
export const HEAD_TOP = 172 * DU, CHIN = 70 * DU;
const FHU = Object.fromEntries(Object.keys(CHX).map((k) => [k, -(dims(CHX[k], 'stand').hcy + 30) * DU])), TOP = Object.fromEntries(Object.keys(CHX).map((k) => [k, -dims(CHX[k], 'stand').bodyTop]));
const BAGA = { k: [112, 100], h: [122, 172] }, BAGUP = { k: [126, 78], h: [116, 14] }, BAGS = { L: BAGUP, R: BAGUP, propL: 'bagA', propR: 'bagB' }; void BAGA;   // the bags and their hands: five_01_bus (held higher here, over the edge of the basket)
const SLOT = { lady: [-0.76, 0.5, 0.16], boy: [0.02, 0.56, 0.34], hero: [0.78, 0.5, 0.03], old: [-0.36, -0.3, 0.56], red: [0.42, -0.34, 0.4] };   // x, z, height of the box they stand on
// hand on the edge of the basket for somebody whose feet are `lift` above the floor
const rim = (k, lift, x = 84) => ({ k: [x + 34, 92], h: [x, R0(TOP[k] - (G.RIM + 0.13 - lift) / (DU * SIZE[k]))] });
const GRIP = (k, lift) => ({ L: rim(k, lift, k === 'boy' ? 62 : 84), R: rim(k, lift, k === 'boy' ? 62 : 84) });
const in_ = (k, o = {}) => { const [x, z, l] = SLOT[k], lift = o.lift ?? l; return { x, z, ...(k === 'lady' ? BAGS : k === 'hero' || k === 'boy' ? GRIP(k, lift) : { L: 'cheeks', R: 'cheeks' }), ...o, lift }; };
const sh = (f, i, k = 3) => R0(k * S_(f * 0.5 + i * 1.7));      // a shaking head
const FEAR = { lady: 'nervous', boy: 'shock', hero: 'shock', old: 'nervous', red: 'gulp' };
const five = (f, o = {}, all = {}) => Object.fromEntries(['lady', 'boy', 'hero', 'old', 'red'].map((k, i) => [k, in_(k, { expr: FEAR[k], look: 0, headTilt: sh(f, i), ...all, ...(o[k] || {}) })]));
// ---- on the ropes ----
export const ROW = ['red', 'old', 'lady', 'hero', 'boy'], FACE_Y = 2.44;
const LIFT = Object.fromEntries(ROW.map((k) => [k, FACE_Y - FHU[k] * SIZE[k]])), HX = Object.fromEntries(ROW.map((k) => [k, G.SP / 2 / (DU * SIZE[k])]));
// both hands on the two ropes left and right; dl/dr = how much higher (+) a hand is; the elbows bend outwards
const armsAt = (k, dl = 0, dr = 0) => { const kid = k === 'boy', h = (d) => ({ k: [R0(kid ? 112 : 122), R0(-6 - d * 0.5)], h: [q(HX[k], 1), R0((kid ? -92 : -72) - d)] }); return { L: h(dl), R: h(dr) }; };
const hang = (k, f, o = {}) => { const i = ROW.indexOf(k), p = f * 0.13 + i * 1.3, { up = 1, ...r } = o; return { x: (i - 2) * G.SP, z: 0.09, hang: 1, ...armsAt(k, i % 2 ? 16 : 0, i % 2 ? 0 : 16), kick: q(0.55 * S_(p), 1), tuck: q(0.05 + 0.05 * S_(p * 0.7), 2), ...(k === 'lady' ? { armBags: 1, bagSw: R0(4 * S_(f * 0.16)) } : {}), headTilt: R0(3 * S_(p * 0.6)), ...r, lift: LIFT[k] * up }; };
const row = (f, o = {}, all = {}) => Object.fromEntries(ROW.map((k) => [k, hang(k, f, { expr: 'smile', look: 0, ...all, ...(o[k] || {}) })]));
const grav = (a, v, t) => a + v * t - 4.2 * t * t;

// ---------- shots ----------
// cam: around the main faces A/B = [az, el, dist, fov, face x, face y]; fixed a/b = [pos, look, fov], both relative to the balloon at the start of the shot.
// t = when the fast part of the move starts, df = how long, dr = share of the slow drift. alt = height of the basket floor over the sea [start, end]; fol = how much the camera follows it.
const T0 = (i, d = 0.06) => w(i) - d;
export const LCUT = w(98) - 0.25, CUT = w(100) + 0.24;      // the left red rope is already gone; the right one goes
const CHAIR = w(26) + 0.1, RED = w(72), GO = w(88) - 0.1;
const GROUP = ['lady', 'hero'], ALLROW = ['red', 'boy'];
const toss = (k, t0, p0, v, spin, s = 1.25) => ({ k, t0, p0, v, spin, s });
const PLAN = [
  { id: 'hook', t: 0, size: 'WS', note: 'the balloon sags and drops towards the sea; five scared faces over the edge', main: GROUP, alt: [4.2, 2.5], fol: 0.76, sag: 1, ink: 200, fl: 0.6, ymax: 0.66, lines: 1,
    cam: { a: [[0.5, 0.75, 4.9], [0.05, 2.12, 0], 70], b: [[0.0, 0.7, 4.4], [0.0, 1.85, 0], 68], t: w(2), df: 0.6, dr: 0.45 }, sc: (f) => five(f) },
  { id: 'five', t: T0(4), size: 'MS', note: 'five people in one basket', main: GROUP, alt: [4.4, 3.7], sag: 0.8, ink: 120,
    cam: { A: [-16, 7, 3.9, 50, 0, 0.42], B: [7, 5, 3.4, 50, 0, 0.42], t: w(7), df: 0.6, dr: 0.4 }, sc: (f) => five(f, { boy: { L: 'cheeks', R: 'cheeks' }, old: { expr: 'stern', look: -0.8, headTilt: 0 }, hero: { look: -0.8, expr: 'gulp' }, red: { expr: 'neutral' } }) },
  { id: 'under', t: T0(11), size: 'WS', note: 'far and wide: only water', main: GROUP, alt: [6.6, 5.6], sag: 0.85, ink: 260, ymax: 0.7, small: 1,
    cam: { a: [[5.0, 2.8, 12.2], [0, 3.5, 0], 62], b: [[3.8, 3.4, 10.4], [0, 3.1, 0], 62], t: w(12), df: 0.5, dr: 0.5 }, sc: (f) => five(f) },
  { id: 'water', t: T0(14), size: 'MS', note: 'from above: they look down, nothing but sea', main: 'hero', alt: [4.6, 4.2], sag: 0.8, ink: 160,
    cam: { A: [18, 38, 4.0, 52, 0, 0.4], B: [6, 36, 3.3, 52, 0, 0.4], t: w(15), df: 0.45, dr: 0.45 }, sc: (f) => five(f, { hero: { z: 0.62, x: 0.7, up: -1, expr: 'shock', headTilt: 5 }, boy: { up: -1, expr: 'nervous', z: 0.6 }, lady: { up: -0.8 }, old: { up: -0.6 }, red: { up: -0.6 } }) },
  { id: 'throw', t: T0(17), size: 'MS', note: 'everything flies out', main: GROUP, alt: [4.4, 4.0], sag: 0.7, ink: 140,
    cam: { A: [10, 6, 4.6, 54, 0, 0.42], B: [-6, 5, 4.0, 54, 0, 0.42], t: w(20) - 0.1, df: 0.4, dr: 0.4 },
    toss: [toss('pot', w(17) + 0.05, [1.15, 1.75, 0.7], [1.0, 2.0, 0.9], [3, 1, 5], 1), toss('pillow', w(18) - 0.05, [-0.22, 1.35, 0.85], [-0.5, 1.0, 0.9], [1, 2, 2], 0.9), toss('crate', w(19) - 0.05, [-0.75, 2.2, 0.2], [-1.25, 1.6, 0.9], [2, 2, 2], 0.95), toss('bucket', w(20) - 0.05, [1.15, 1.75, 0.7], [0.75, 1.9, 1.0], [4, 1, 3], 1), toss('melon', w(20) + 0.18, [0.28, 1.4, 0.85], [0.45, 1.2, 0.9], [3, 0, 2], 0.9)],
    sc: (f) => { const p = (i) => R0(26 * S_(f * 0.42 + i)); const up = (i) => ({ L: { k: [122, 26], h: [136, -64 + p(i)] }, R: { k: [122, 26], h: [136, -64 + p(i + 0.6)] }, expr: 'angry' }); return five(f, { hero: up(0), boy: up(2), old: { ...up(4), expr: 'stern' }, lady: { expr: 'nervous', look: 1 }, red: { expr: 'stern', L: 'up', R: 'hang' } }); } },
  { id: 'sand', t: T0(21), size: 'MS', note: 'the sand', main: 'hero', alt: [4.0, 3.7], sag: 0.7, ink: 120, hold: 1,
    cam: { A: [22, 5, 3.7, 52, -0.02, 0.4], B: [14, 3, 3.2, 52, 0, 0.4], t: w(22) - 0.05, df: 0.3, dr: 0.4 },
    toss: [toss('sand1', w(22) - 0.02, [0.40, 1.24, 0.86], [-0.15, 0.9, 0.7], [1, 1, 1], 0.72), toss('sand2', w(22) + 0.1, [1.14, 1.26, 0.84], [0.3, 0.9, 0.7], [1, 1, -1], 0.72)],
    sc: (f, u, t) => { const g = t > w(22); return five(f, { hero: { ...(g ? { L: { k: [124, 40], h: [120, 8] }, R: { k: [124, 40], h: [138, 0] } } : { L: { k: [124, 80], h: [128, 34] }, R: { k: [124, 80], h: [128, 34] } }), expr: g ? 'angry' : 'squint' } }); } },
  { id: 'food', t: T0(23), size: 'MS', note: 'the food', main: 'boy', alt: [3.8, 3.5], sag: 0.7, ink: 120, hold: 1,
    cam: { A: [-14, 5, 3.5, 52, 0, 0.42], B: [-4, 4, 3.0, 52, 0, 0.42], t: w(24) - 0.05, df: 0.3, dr: 0.4 },
    toss: [toss('bread', w(24) - 0.02, [-0.36, 1.26, 0.9], [-0.3, 0.9, 0.55], [0.5, 1, 2], 0.75), toss('cheese', w(24) + 0.03, [0.36, 1.26, 0.9], [0.3, 0.9, 0.55], [2, 2, 1], 0.8), toss('apple', w(24) + 0.14, [-0.36, 1.26, 0.92], [-0.1, 0.9, 0.6], [3, 1, 1], 0.9), toss('apple2', w(24) + 0.2, [0.36, 1.26, 0.92], [0.1, 0.8, 0.6], [3, 1, 1], 0.9)],
    sc: (f, u, t) => { const g = t > w(24); return five(f, { boy: { lift: 0.4, expr: g ? 'oops' : 'nervous', L: g ? { k: [92, 30], h: [118, -34] } : { k: [92, 50], h: [112, 14] }, R: g ? { k: [92, 30], h: [118, -34] } : { k: [92, 50], h: [112, 14] } } }); } },
  { id: 'chair', t: T0(25), size: 'MS', note: 'his chair flies past us; he reaches for it', main: 'old', alt: [3.6, 3.2], sag: 0.7, ink: 120,
    cam: { A: [-8, 4, 4.0, 52, -0.06, 0.42], B: [2, 3, 3.5, 52, -0.06, 0.42], t: w(27), df: 0.35, dr: 0.4 },
    toss: [toss('chair', CHAIR, [0.66, 2.12, 0.62], [-0.2, 0.9, 0.5], [0.5, 1.0, 1.5], 0.95)],
    sc: (f, u, t) => { const g = t > CHAIR; return five(f, { old: { x: -0.2, z: 0.45, lift: 0.3, expr: g ? 'shock' : 'angry', look: g ? 0 : 1, up: g ? 0.6 : 0, L: g ? 'up' : 'hip', R: g ? 'up' : 'hip', headTilt: 0 }, hero: { x: 0.8, L: { k: [124, 20], h: [122, g ? -46 : -86] }, R: { k: [124, 20], h: [122, g ? -46 : -86] }, expr: 'angry', look: -0.6 }, boy: { x: 0.36, z: -0.3, lift: 0.8, expr: 'oops', L: 'cheeks', R: 'cheeks' }, lady: { x: -0.98, z: 0.1, expr: 'gulp', look: 1 }, red: { x: -0.62, z: -0.4, lift: 0.4 } }); } },
  { id: 'splash', t: w(28) + 0.12, size: 'WS', note: 'the chair hits the sea', main: GROUP, alt: [3.0, 2.8], sag: 0.8, ink: 200, small: 1, wet: { x: 0.1, z: 3.0, t: w(28) + 0.24, s: 1.15 },
    cam: { a: [[0.4, -1.9, 7.9], [0, 0.95, 0], 58], b: [[0.2, -1.8, 7.2], [0, 1.0, 0], 58], t: w(28) + 0.2, df: 0.4, dr: 0.3 },
    toss: [toss('chair', w(28) - 0.89, [0.2, 1.1, 3.0], [-0.1, 1.3, 0], [0.9, 1.0, 1.4], 1.2)],
    sc: (f) => five(f, { old: { expr: 'shock', up: -1, L: 'up', R: 'up' } }, { up: -0.8 }) },
  { id: 'notbags', t: T0(29), size: 'MCU', note: 'the lady and her two shut bags; hands reach for them', main: 'lady', alt: [3.2, 3.0], sag: 0.7, ink: 90, soft: 1,
    cam: { A: [-12, 9, 3.2, 50, 0, 0.36], B: [0, 8, 2.6, 50, 0, 0.35], t: w(32) - 0.1, df: 0.35, dr: 0.4 },
    sc: (f) => five(f, { lady: { x: 0, z: 0.5, lift: 0.26, expr: 'smugsmile', headTilt: 0 }, hero: { x: 0.95, z: 0.2, expr: 'angry', look: -1.2, L: { k: [122, 70], h: [150, 40] } }, boy: { x: -0.88, z: 0.22, lift: 0.5, expr: 'neutral', look: 1.2, R: { k: [90, 70], h: [116, 40] } }, old: { x: -0.5, z: -0.45, lift: 0.5, expr: 'stern', look: 1 }, red: { x: 0.5, z: -0.45, lift: 0.4, expr: 'neutral', look: -1 } }) },
  { id: 'no', t: T0(33), size: 'CU', note: 'No.', main: 'lady', alt: [3.0, 2.8], sag: 0.7, ink: 60, soft: 1,
    cam: { A: [10, 6, 2.5, 48, 0, 0.38], B: [0, 5, 1.95, 48, 0, 0.37], t: w(35) - 0.08, df: 0.3, dr: 0.35 },
    sc: (f, u, t) => { const n = t > w(35), e = t - w(35); return five(f, { lady: { x: 0, z: 0.5, lift: 0.26, expr: n ? 'stern' : 'squint', look: n ? q(-1.1 * S_(e * 13), 1) : -0.8, headTilt: n ? R0(9 * S_(e * 13) * Math.exp(-e * 1.4)) : 0, blink: 0 }, hero: { x: 0.95, z: -0.1, expr: 'tired', look: -1 }, boy: { x: -0.9, z: -0.1, lift: 0.5, expr: 'gulp', look: 1, L: 'hang', R: 'hang' }, old: { x: -0.5, z: -0.45, lift: 0.5, expr: 'tired' }, red: { x: 0.5, z: -0.45, lift: 0.4, expr: 'neutral' } }); } },
  { id: 'still', t: T0(36), size: 'WS', note: 'the sea is very near now', main: GROUP, alt: [2.5, 1.5], fol: 0.55, sag: 1, ink: 200, small: 1, fl: 0.6, lines: 1,
    cam: { a: [[-1.6, 0.35, 8.0], [0, 1.7, 0], 58], b: [[-0.6, 0.6, 6.6], [0, 1.6, 0], 58], t: w(38), df: 0.5, dr: 0.45 }, sc: (f) => five(f, {}, { up: -0.7 }) },
  { id: 'jump', t: T0(40), size: 'MS', note: 'one of them has to jump; they look at each other', main: GROUP, alt: [2.4, 2.1], sag: 0.8, ink: 120,
    cam: { A: [14, 8, 4.0, 50, 0, 0.42], B: [-4, 6, 3.4, 50, 0, 0.42], t: w(44), df: 0.5, dr: 0.45 },
    sc: (f, u, t) => { const s = t > w(43) ? 1 : -1; return five(f, { lady: { look: s }, hero: { look: -s, expr: 'gulp' }, boy: { look: s, expr: 'nervous' }, old: { look: -s * 0.8, expr: 'nervous' }, red: { look: 0, expr: 'neutral', headTilt: 0 } }); } },
  { id: 'boyold', t: T0(47), size: 'MCU', note: 'the boy looks up at the old man', main: 'boy', alt: [2.4, 2.2], sag: 0.8, ink: 80, soft: 1,
    cam: { A: [-14, 3, 2.6, 50, 0.0, 0.46], B: [-6, 4, 2.2, 50, 0, 0.47], t: w(49) - 0.05, df: 0.35, dr: 0.4 },
    sc: (f, u, t) => five(f, { boy: { look: t > w(49) ? -1.2 : 0, up: t > w(49) ? 0.7 : 0, expr: 'nervous', headTilt: t > w(49) ? -6 : 0 }, old: { x: -0.5, z: 0.1, lift: 0.36, expr: 'stern', look: 0.5, L: 'hang', R: 'hang' }, lady: { x: -1.0, z: -0.3 }, hero: { expr: 'gulp' } }) },
  { id: 'oldl', t: T0(52), size: 'CU', note: 'Me?! He looks at the lady', main: 'old', alt: [2.3, 2.1], sag: 0.8, ink: 60, soft: 1,
    cam: { A: [10, 3, 2.3, 48, 0, 0.43], B: [0, 2, 1.8, 48, 0, 0.43], t: w(53) + 0.05, df: 0.3, dr: 0.35 },
    sc: (f, u, t) => { const l = t > w(57) - 0.05, m = t > w(53); return five(f, { old: { x: 0, z: 0.4, lift: 0.2, expr: l ? 'sly' : m ? 'shock' : 'stern', look: l ? 1.4 : m ? 0 : -0.8, L: 'hang', R: 'hang', headTilt: l ? 5 : 0, blink: 0, squash: sq(f, w(53)) }, boy: { x: -0.85, z: 0.2, expr: 'nervous', look: 1.2, up: 0.4 }, lady: { x: 0.86, z: -0.15, expr: 'smile', look: 0 }, hero: { x: 0.45, z: -0.5, lift: 0.4, expr: 'gulp' }, red: { x: -0.4, z: -0.5, lift: 0.4 } }); } },
  { id: 'ladyl', t: w(58) - 0.02, size: 'CU', note: 'she hugs her bags', main: 'lady', alt: [2.2, 2.1], sag: 0.8, ink: 60, soft: 1,
    cam: { A: [-10, 5, 2.5, 48, 0, 0.38], B: [0, 5, 2.1, 48, 0, 0.38], t: w(60) - 0.08, df: 0.3, dr: 0.35 },
    sc: (f, u, t) => five(f, { lady: { x: 0, z: 0.5, lift: 0.26, expr: t > w(60) ? 'shock' : 'smile', look: t > w(60) ? 0 : -0.8, blink: 0, squash: sq(f, w(60)) }, old: { x: -0.86, z: 0, lift: 0.3, expr: 'sly', look: 1.3, L: 'hang', R: 'hang' }, hero: { x: 0.9, z: -0.1, expr: 'gulp', look: -0.8 }, boy: { x: -0.35, z: -0.5, lift: 0.85 }, red: { x: 0.45, z: -0.5, lift: 0.4 } }) },
  { id: 'atyou', t: T0(61), size: 'MS', note: 'four faces turn to us', main: ['lady', 'boy'], alt: [2.3, 2.1], sag: 0.8, ink: 90,
    cam: { A: [8, 5, 3.6, 50, 0, 0.42], B: [0, 3, 2.7, 50, 0, 0.42], t: w(64) - 0.1, df: 0.4, dr: 0.3 },
    sc: (f, u, t) => { const g = t > w(64) - 0.05, lk = (a) => (g ? 0 : a); return { lady: in_('lady', { x: -0.44, z: 0.5, lift: 0.2, expr: g ? 'squint' : 'smile', look: lk(1) }), boy: in_('boy', { x: 0.44, z: 0.52, lift: 0.5, expr: g ? 'oops' : 'nervous', look: lk(-1) }), old: in_('old', { x: -0.12, z: -0.2, lift: 0.62, expr: 'stern', look: lk(-1), L: 'hang', R: 'hang' }), red: in_('red', { x: 0.62, z: -0.4, lift: 0.5, expr: 'neutral', look: lk(-1), L: 'hang', R: 'hang' }) }; } },
  { id: 'you', t: T0(66, 0.03), size: 'CU', note: 'you', main: 'hero', alt: [2.2, 2.1], sag: 0.8, ink: 60, soft: 1,
    cam: { A: [-10, 2, 2.3, 50, 0, 0.42], B: [0, 1, 1.75, 50, 0, 0.42], t: w(66), df: 0.3, dr: 0.2 },
    sc: (f) => ({ hero: in_('hero', { x: 0, expr: 'shock', look: 0, blink: 0, headTilt: sh(f, 0, 2), squash: sq(f, w(66)) }) }) },
  { id: 'climbs', t: T0(67), size: 'MS', note: 'the woman in red climbs up', main: 'red', alt: [2.3, 2.1], sag: 0.8, ink: 120, redup: 1,
    cam: { A: [-22, 6, 4.5, 54, 0, 0.36], B: [-8, 5, 4.2, 54, 0, 0.34], t: RED, df: 0.5, dr: 0.4, track: 1 },
    sc: (f, u, t) => { const k = smo((t - w(70)) / 1.0); return five(f, { red: redEdge(f, k), lady: { look: 1, expr: 'shock' }, boy: { x: -0.18, z: 0.1, lift: 0.4, look: 1, expr: 'shock', up: 0.6 }, hero: { x: 0.92, z: 0.1, look: -1, expr: 'shock', up: 0.4 }, old: { x: -0.4, z: -0.4, look: 1 } }); } },
  { id: 'edge', t: T0(74), size: 'WS', note: 'on the edge, over the water', main: 'red', alt: [2.3, 2.2], sag: 0.8, ink: 200, redup: 1, small: 1,
    cam: { A: [36, -6, 5.6, 56, 0, 0.36], B: [26, -9, 4.9, 56, 0, 0.36], t: w(76) - 0.05, df: 0.45, dr: 0.45 },
    sc: (f) => five(f, { red: { ...redEdge(f, 1), up: -0.6 }, lady: { look: 1, expr: 'shock' }, boy: { x: -0.18, z: 0.1, lift: 0.4, look: 1, up: 0.6 }, hero: { x: 0.92, z: 0.0, look: -1, up: 0.4 }, old: { x: -0.4, z: -0.4, look: 1 } }) },
  { id: 'illdo', t: T0(77), size: 'CU', note: "I'll do it: calm", main: 'red', alt: [2.3, 2.2], sag: 0.8, ink: 60, soft: 1, redup: 1,
    cam: { A: [10, 1, 2.3, 48, 0, 0.42], B: [0, 0, 1.7, 48, 0, 0.42], t: w(79) - 0.12, df: 0.4, dr: 0.35 },
    sc: (f, u, t) => five(f, { red: { ...redEdge(f, 1), expr: t > w(79) + 0.1 ? 'proud' : 'neutral', look: 0, headTilt: -2 }, boy: { x: -0.18, z: 0.1, lift: 0.4 } }) },
  { id: 'wait', t: T0(80, 0.03), size: 'MCU', note: 'Wait! The boy holds her back', main: ['boy', 'red'], alt: [2.3, 2.2], sag: 0.8, ink: 80, redup: 1,
    cam: { A: [-10, 3, 3.9, 50, 0, 0.42], B: [2, 2, 3.3, 50, 0, 0.42], t: w(81), df: 0.35, dr: 0.3 },
    sc: (f) => five(f, { boy: { x: -0.3, z: 0.6, lift: 0.5, expr: 'angry', look: 0.4, L: { k: [104, 20], h: [118, R0(-70 + 14 * S_(f * 0.6))] }, R: { k: [92, 44], h: [138, 26] }, squash: sq(f, w(80)), blink: 0 }, red: { ...redEdge(f, 1), look: -1, expr: 'oops' }, lady: { x: -1.0, z: 0.1, look: 1 }, hero: { x: 1.0, z: 0, look: -1 }, old: { x: -0.62, z: -0.45, lift: 0.7, look: 1 } }) },
  { id: 'idea', t: T0(83), size: 'CU', note: 'an idea: he looks up at the ropes', main: 'boy', alt: [2.3, 2.2], sag: 0.8, ink: 70,
    cam: { A: [12, 0, 2.3, 50, 0, 0.5], B: [0, -8, 2.5, 54, 0, 0.54], t: w(87) - 0.15, df: 0.4, dr: 0.35 },
    sc: (f, u, t) => { const g = t > w(87) - 0.1; return five(f, { boy: { x: 0, z: 0.5, lift: 0.5, expr: g ? 'cheer' : 'think', look: g ? 0 : 0.8, up: g ? 0.9 : 0.5, L: g ? 'hang' : 'chin', R: g ? { k: [92, 6], h: [104, -96] } : 'hang', finger: 0, squash: sq(f, w(87)), headTilt: g ? 4 : -4 }, lady: { x: -0.95, z: 0.0, expr: 'oops', look: 1 }, hero: { x: 0.95, z: 0.0, expr: 'oops', look: -1 }, old: { x: -0.6, z: -0.45, lift: 0.5, look: 1, expr: 'squint', L: 'hang', R: 'hang' }, red: { x: 0.55, z: -0.4, lift: 0.4, expr: 'smile', look: -1, L: 'hang', R: 'hang' } }); } },
  { id: 'climb', t: T0(88), size: 'MS', note: 'all of them climb up the white ropes', main: ALLROW, alt: [2.4, 2.3], sag: 0.7, ink: 140, rl: 1.95,
    cam: { A: [-14, 4, 5.8, 54, 0, 0.42], B: [-2, 2, 6.0, 54, 0, 0.4], t: w(89), df: 0.5, dr: 0.45, track: 1 },
    sc: (f, u, t) => row(f, Object.fromEntries(ROW.map((k, i) => { const p = clamp((t - GO - i * 0.07) / 1.05), s = Math.floor(p * 4) / 4 + smo((p * 4) % 1) / 4, a = p < 1 ? R0(34 * S_(p * 12.6 + i)) : 0; return [k, { up: lerp(0.35, 1, Math.min(1, s)), ...armsAt(k, a, -a), expr: k === 'red' ? 'neutral' : k === 'boy' ? 'cheer' : 'squint', tuck: p < 1 ? q(0.25 + 0.2 * S_(p * 12 + i), 1) : 0.05, look: 0, up_: 1 }]; }))) },
  { id: 'hold', t: T0(93), size: 'MCU', note: 'even the lady, with a bag on each arm', main: 'lady', alt: [2.4, 2.4], sag: 0.7, ink: 90, rl: 1.95,
    cam: { A: [12, 3, 3.6, 50, 0, 0.34], B: [0, 2, 3.0, 50, 0, 0.32], t: w(94), df: 0.4, dr: 0.4 },
    sc: (f) => row(f, { lady: { expr: 'gulp', bagSw: R0(7 * S_(f * 0.25)) }, hero: { expr: 'nervous', up: 1 }, old: { expr: 'stern' }, red: { expr: 'neutral' }, boy: { expr: 'cheer' } }) },
  { id: 'cuts', t: T0(96), size: 'MCU', note: 'the last red rope: he cuts it', main: 'boy', alt: [4.4, 4.5], sag: 0.65, ink: 90, rl: 1.95, basket: 'tilt',
    cam: { A: [-14, 9, 4.4, 52, 0.0, 0.32], B: [-4, 5, 2.7, 52, -0.10, 0.38], t: w(99) - 0.12, df: 0.4, dr: 0.4 },
    sc: (f, u, t) => row(f, { boy: { ...boyCut(f, t), expr: t > CUT ? 'cheer' : 'squint' }, hero: { expr: 'shock', look: 1.2 }, lady: { expr: 'shock', look: 1.2 }, old: { expr: 'nervous', look: 1 }, red: { expr: 'smile', look: 1 } }) },
  { id: 'basket', t: w(101) - 0.04, size: 'WS', note: 'the empty basket drops away under their feet', main: ALLROW, alt: [4.6, 5.5], sag: 0.6, ink: 200, rl: 1.95, basket: 'drop', ymax: 0.6, small: 1,
    cam: { A: [10, 10, 7.2, 56, 0, 0.32], B: [3, 14, 7.6, 56, 0, 0.3], t: w(102), df: 0.5, dr: 0.4 }, sc: (f) => row(f, { boy: { expr: 'cheer' } }, { expr: 'shock', up: 1 }) },
  { id: 'falls', t: T0(103), size: 'WS', note: 'from above: it falls into the sea, empty', main: ['old', 'hero'], alt: [6.0, 7.2], sag: 0.5, ink: 200, rl: 1.95, basket: 'sea', small: 1,
    cam: { A: [22, 36, 5.6, 58, 0, 0.3], B: [14, 38, 5.9, 58, 0, 0.3], t: w(105) - 0.1, df: 0.4, dr: 0.5, fol: 1 }, sc: (f) => row(f, {}, { expr: 'shock', look: 0 }) },
  { id: 'up', t: T0(106), size: 'WS', note: 'the balloon shoots up', main: ALLROW, alt: [7, 15], ease: 1, fol: 0.86, sag: 0.35, ink: 260, rl: 1.95, basket: 'none', ymax: 0.72, small: 1, fl: 1.2, rush: 1, lines: -1,
    cam: { a: [[0.8, -1.6, 8.6], [0, 4.0, 0], 66], b: [[-0.5, -2.4, 8.4], [0, 4.2, 0], 66], t: w(109), df: 0.5, dr: 0.4 }, sc: (f) => row(f, {}, { expr: 'cheer' }) },
  { id: 'hangs', t: T0(111), size: 'MS', note: 'five people in a row', main: ALLROW, alt: [15, 15.2], sag: 0.25, ink: 160, rl: 1.95, basket: 'none', cl: 1, small: 1,
    cam: { A: [-20, 3, 6.6, 50, 0, 0.42], B: [12, 2, 6.0, 50, 0, 0.42], t: w(113), df: 0.7, dr: 0.45 }, sc: (f) => row(f, { old: { expr: 'stern' }, lady: { expr: 'proud' }, hero: { expr: 'gulp', look: 0.5 }, red: { expr: 'smile' }, boy: { expr: 'laugh' } }) },
  { id: 'see', t: T0(117), size: 'CU', note: 'you see something', main: 'hero', alt: [14.5, 14.4], sag: 0.25, ink: 80, rl: 1.95, basket: 'none', cl: 1, soft: 1,
    cam: { A: [10, 2, 2.6, 48, 0, 0.42], B: [0, 0, 2.0, 48, 0, 0.42], t: w(119) - 0.1, df: 0.3, dr: 0.35 }, sc: (f, u, t) => row(f, { hero: { expr: t > w(119) ? 'shock' : 'squint', look: 0, blink: 0, squash: sq(f, w(119)) }, lady: { expr: 'smile' }, boy: { expr: 'cheer' } }) },
  { id: 'land', t: w(120) + 0.05, size: 'WS', note: 'from behind: the clouds open, green land ahead', main: ALLROW, alt: [14, 13.4], sag: 0.25, ink: 330, rl: 1.95, basket: 'none', land: [2, -46], open: w(121) + 0.12, ymax: 0.66, small: 1,
    cam: { A: [6, 6, 6.8, 58, 0, 0.36], B: [-3, 13, 6.4, 58, 0, 0.33], t: w(122) - 0.1, df: 0.7, dr: 0.35 }, sc: (f) => row(f, {}, { back: 1 }) },
  { id: 'yes', t: T0(123), size: 'MS', note: 'the lady, a bag on each arm', main: 'lady', alt: [10.5, 10.2], sag: 0.25, ink: 150, rl: 1.95, basket: 'none', land: [0, -9],
    cam: { A: [-12, 13, 3.8, 50, 0, 0.36], B: [0, 12, 3.1, 50, 0, 0.34], t: w(125), df: 0.45, dr: 0.4 }, sc: (f, u, t) => row(f, { lady: { expr: t > w(125) ? 'smugsmile' : 'smile', bagSw: R0(8 * S_(f * 0.2)) }, hero: { expr: 'tired', look: -1.2 }, old: { expr: 'stern', look: 1.2 }, boy: { expr: 'smile', look: -1 }, red: { expr: 'smile', look: 1 } }) },
  { id: 'bags', t: w(128) - 0.02, size: 'WS', note: 'all of them look at the bags', main: ALLROW, alt: [10.0, 9.4], sag: 0.25, ink: 260, rl: 1.95, basket: 'none', land: [0, -8], small: 1,
    cam: { A: [6, 14, 5.6, 54, 0, 0.36], B: [-4, 15, 6.6, 54, 0, 0.33], t: w(129) - 0.05, df: 0.6, dr: 0.3 }, sc: (f, u, t) => row(f, { lady: { expr: 'beam', bagSw: R0(8 * S_(f * 0.2)) }, hero: { expr: 'squint', look: -1.3 }, old: { expr: 'stern', look: 1.3 }, boy: { expr: 'laugh', look: -1 }, red: { expr: 'smirk', look: 1 } }) },
  { id: 'would', t: T0(130), size: 'CU', note: 'the woman in red, straight to us', main: 'red', alt: [9.4, 9.2], sag: 0.25, ink: 120, rl: 1.95, basket: 'none', land: [3, -8],
    cam: { A: [12, 9, 2.7, 48, 0, 0.42], B: [2, 7, 2.1, 48, 0, 0.42], t: w(132), df: 0.4, dr: 0.4 }, sc: (f, u, t) => row(f, { red: { expr: t > w(133) ? 'smirk' : 'smile', look: 0, headTilt: t > w(133) ? 6 : 0, blink: 0 }, old: { expr: 'nervous', look: -1 }, lady: { expr: 'smile' } }) },
];
function sq(f, t0, a = 0.05) { const e = f - F(t0); return e >= 0 && e < 6 ? q(a * (1 - e / 6) * (e % 2 ? -1 : 1), 3) : 0; }
// the woman in red steps from the box onto the front edge, one hand on a white rope (the rope bends to her hand: PULL)
const RX = 0.44, RZ = 0.74; export const PULLI = 3;
function redEdge(f, k) { const lift = lerp(0.3, G.RIM + 0.06, k), arm = k > 0.25; return { x: RX, z: lerp(-0.1, RZ, k), lift, expr: 'neutral', look: 0, R: 'hang', L: arm ? { k: [116, 6], h: [104, -84] } : 'hang', tuck: k > 0.05 && k < 0.95 ? q(0.35 * S_(k * 3.14), 1) : 0, headTilt: R0(2 * S_(f * 0.1)), blink: 0, edge: arm ? 1 : 0 }; }
// the boy lets go with his right hand, leans over and cuts: his hand is on the red rope at CUTY
function boyCut(f, t) { const x = 1.4, s = DU, kx = G.KNOT[0] + (G.KTOP - G.KNOT[0]) * (G.CUTY - G.KNOT[1]) / (G.BAR - G.KNOT[1]), lift = LIFT.boy, y = (yy) => R0(TOP.boy - (yy - lift) / s), saw = t < CUT ? 0.016 * S_(f * 1.5) : 0.03;
  return { x, L: { k: [118, 6], h: [q((x - G.ROPES[4]) / s, 1), y(2.72)] }, R: { k: [96, 74], h: [R0((kx - 0.15 + saw - x) / s), y(G.CUTY)] }, propR: 'tool', look: t > CUT ? 0 : 1.2, headTilt: t > CUT ? 0 : 6, blink: 0, oneHand: 1 }; }
export const SHOTS = PLAN.map((S, i, A) => ({ ...S, a: F(S.t), b: i + 1 < A.length ? F(A[i + 1].t) - 1 : TOTAL - 1 }));
export const shotAt = (f) => SHOTS.find((S) => f >= S.a && f <= S.b) || SHOTS[SHOTS.length - 1];
export const CUTS = SHOTS.map((S) => ({ id: S.id, a: S.a, b: S.b, size: S.size, cell: S.note }));

// ---------- light: one sunny day over the sea ----------
const LIGHT = { az: 52, el: 46, sky: '#eaf5ff', ground: '#a8c8d8', hemi: 1.6, sun: '#fff0cc', sunI: 1.75, fog: '#cfeefa', fogNear: 90, fogFar: 1000, skyTop: '#2f8fe4', skyHor: '#d0f1ff', sat: 1.14, vig: 0.22, shadowExt: 13, tint: '#ffffff', waterDeep: '#1478b0', waterShal: '#2fb4d0', glint: '#ffffff' };
export const lightFor = (S) => ({ ...LIGHT, ...(S.land ? { shadowExt: 30 } : {}) });

// ---------- where everything is ----------
export const rigAt = (f, S = shotAt(f)) => { const u = (f - S.a) / Math.max(1, S.b - S.a), t = f / 30; return { p: [0, lerp(S.alt[0], S.alt[1], S.ease ? u * u * (2 - u) : u) + 0.05 * S_(t * 1.7), 0], rz: 0.028 * S_(t * 1.15) + 0.008 * S_(t * 2.9), yaw: 0 }; };
const people = (f) => { const S = shotAt(f), T = rigAt(f, S), R = S.sc(f, (f - S.a) / Math.max(1, S.b - S.a), f / 30); for (const k in R) { const r = R[k]; r.loc = [r.x, r.lift || 0, r.z]; r.w = G.rigPt(T, r.loc); } return R; };
export const faceOf = (a) => a.face;
const faceW = (T, r, k, lift = r.lift || 0) => G.rigPt(T, [r.x, lift + FHU[k] * SIZE[k], r.z]);
const facesAt = (f) => { const R = people(f), T = rigAt(f), o = {}; for (const k in R) o[k] = faceW(T, R[k], k); return o; };
export const mainOf = (f) => shotAt(f).main;

// ---------- cameras ----------
const orb = (P, az, el, d) => [P[0] + d * Math.cos(el * RAD) * Math.sin(az * RAD), P[1] + d * Math.sin(el * RAD), P[2] + d * Math.cos(el * RAD) * Math.cos(az * RAD)];
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const burst = (f, t0, df, tEnd, cr = 0.2) => { const x = f / 30 - t0; if (x <= 0) return 0; if (x < df) return (1 - cr) * M.smooth(x / df); return 1 - cr + cr * clamp((x - df) / Math.max(0.1, tEnd - t0 - df)); };
const HALF = 128 * DU;
const aim = (c, P, fx, fy, asp, half) => { const th = Math.tan(c.fov / 2 * RAD); let v = c.pos.map((x, i) => x - P[i]), d = Math.hypot(...v); const dmin = Math.max(HEAD_TOP / ((fy - 0.02) * 2 * th), half / (0.95 * (1 - 2 * Math.abs(fx)) * th * asp)); if (d < dmin) { v = v.map((x) => x * dmin / d); d = dmin; }
  const pos = P.map((x, i) => x + v[i]), rn = Math.hypot(v[0], v[2]) || 1, sx = -fx * 2 * d * th * asp, up = Math.cos(Math.asin(clamp(v[1] / d, -1, 1))); return { ...c, pos, look: [P[0] + v[2] / rn * sx, P[1] - d * (1 - 2 * fy) * th / up, P[2] - v[0] / rn * sx] }; };
export const camAt = (f) => { const S = shotAt(f), c = S.cam, k = c.dr * M.smooth(clamp((f - S.a) / Math.max(1, F(c.t) - S.a))) + (1 - c.dr) * burst(f, c.t, c.df, (S.b + 1) / 30, c.cr ?? 0.14); let o;
  const fol = S.fol ?? 0.8, dy = (rigAt(f, S).p[1] - rigAt(S.a, S).p[1]) * fol, y0 = rigAt(S.a, S).p[1];
  if (c.a) { o = { pos: c.a[0].map((v, i) => lerp(v, c.b[0][i], k)), look: c.a[1].map((v, i) => lerp(v, c.b[1][i], k)), fov: lerp(c.a[2], c.b[2], k) }; o.pos[1] += y0 + dy; o.look[1] += y0 + dy; }
  else { const A0 = facesAt(S.a), A1 = c.track ? facesAt(f) : A0, pts = [].concat(S.main).map((n) => (c.track ? A1[n].map((v, i) => (i === 1 ? v - rigAt(f, S).p[1] + y0 : v)) : A0[n])), mid = [0, 1, 2].map((i) => pts.reduce((s, p) => s + p[i], 0) / pts.length); mid[1] += dy;
    const p = c.A.map((v, i) => (i === 2 ? v * (c.B[i] / v) ** k : lerp(v, c.B[i], k))); o = aim({ pos: orb(mid, p[0], p[1], p[2]), fov: p[3] }, mid, p[4], p[5], 0.5625, pts.length > 1 ? HALF + Math.abs(pts[0][0] - pts[1][0]) / 2 : HALF); }
  const shake = (t, a, n = 9) => { const d = f - F(t); return d >= 0 && d < n ? a * (1 - d / n) * (d % 2 ? -1 : 1) : 0; };
  o.roll = ({ hook: 2, still: -2.5, oldl: 2, you: -3, wait: 3, basket: 1.5, up: -2, no: -1.5 }[S.id] || 0) * k + (S.id === 'hook' || S.id === 'still' || S.id === 'up' ? 0.35 * S_(f * 0.5) : 0) + shake(CHAIR, 0.5) + shake(w(28) + 0.24, 0.8) + shake(w(35), 0.6) + shake(w(66), 0.8) + shake(w(80), 0.9) + shake(CUT, 0.9) + shake(w(110), 0.6); o.flash = 0; return o; };
export const holeAt = () => null;
export const dofAt = (f) => { const S = shotAt(f), C = camAt(f), P = facesAt(f)[[].concat(S.main)[0]]; return { focus: dist(C.pos, P), cinf: S.soft ? 2.5 : 0, near: 0.2 }; };

// ---------- what the world does ----------
const DROP = (t) => { const e = Math.max(0, t - CUT); return 1.5 * e * e + 0.3 * e; };      // a little slower than real, so that everybody sees it
const TILT = 0.30;                                                                       // the left side is already loose
export const worldAt = (f) => { const S = shotAt(f), t = f / 30, u = (f - S.a) / Math.max(1, S.b - S.a), T = rigAt(f, S), W = { T, sag: S.sag, rl: S.rl || 2.5, ink: S.ink, fl: S.fl ?? 0.85, basket: { tilt: 0 }, items: [], splash: [], clouds: [], lines: S.lines || 0, land: S.land || null };
  for (const o of S.toss || []) { const e = t - o.t0; if (e < 0 && !S.hold) continue; const b = G.rigPt(e < 0 ? T : rigAt(F(o.t0), S), o.p0), v = Math.max(0, e), p = [b[0] + o.v[0] * v, grav(b[1], o.v[1], v), b[2] + o.v[2] * v]; if (p[1] > -0.4) W.items.push({ k: o.k, p, r: o.spin.map((s) => s * v), s: o.s }); }
  if (S.wet && t >= S.wet.t) W.splash.push({ x: S.wet.x, z: S.wet.z, s: S.wet.s, age: t - S.wet.t });
  if (S.basket === 'tilt') { const e = Math.max(0, t - LCUT); W.basket = { tilt: t < LCUT ? 0 : TILT * (1 - Math.exp(-6 * e) * Math.cos(e * 11)) }; if (t > CUT) W.basket = free(T, DROP(t), t, 0); }
  if (S.basket === 'drop') W.basket = free(T, DROP(t) + T.p[1] - S.alt[0], t, 0);
  if (S.basket === 'sea') { const e = t - S.t + 0.12, y = 3.9 - 3.2 * e - 3.0 * e * e, ts = S.t - 0.12 + 0.64, wet = t >= ts; W.basket = { free: 1, p: [-0.2, wet ? 0.92 + 0.06 * S_(t * 3) - 0.12 * Math.exp(-(t - ts) * 3) : y + 0.2, 0.7], r: wet ? [0.12 * S_(t * 2.3), 0.4, 0.06 + 0.05 * S_(t * 2.9)] : [0.3 * e, 0.4, 0.3 - 0.32 * e] }; if (wet) W.splash.push({ x: -0.2, z: 0.7, s: 1.9, age: t - ts }); }
  if (S.basket === 'none') W.basket = { free: 1, p: [0, -50, 0], r: [0, 0, 0] };
  if (S.redup) { const r = S.sc(f, u, t).red; if (r.edge) W.pull = { i: PULLI, p: [r.x - 104 * DU * SIZE.red, r.lift + (TOP.red + 84) * DU * SIZE.red, r.z - 0.03] }; }
  if (S.rush) for (let i = 0; i < 6; i++) { const y = T.p[1] + 9 - ((t * 11 + i * 3.1) % 18); W.clouds.push([(i % 2 ? 1 : -1) * (2.7 + 0.9 * (i % 3)), y, -2.5 + (i % 3) * 0.8, 2.6 + 0.6 * (i % 3), 0.92]); }
  if (S.cl) W.clouds.push([-9 + 0.5 * t % 3, T.p[1] + 5.5, -22, 9], [8.5, T.p[1] + 1.0, -26, 10], [-7, T.p[1] - 3.5, -24, 9]);
  if (S.open) { const o = smo((t - S.open) / 0.75); W.clouds.push([-3.4 - 12 * o, T.p[1] + 1.8, -9, 15], [3.8 + 12 * o, T.p[1] + 0.6, -9.4, 16], [-1.2 - 14 * o, T.p[1] - 2.2, -8.4, 14], [1.2 + 14 * o, T.p[1] + 4.2, -10, 17]); }
  return W; };
// free fall: centre of the basket (floor + 0.6) from where it hung, turning slowly back to level
function free(T, d, t) { const e = Math.max(0, t - CUT), a = TILT * Math.exp(-2.2 * e) - 0.10 * (1 - Math.exp(-2 * e)), c = G.tiltPt(TILT * Math.exp(-2.2 * e), 0, 0.6); return { free: 1, p: [T.p[0] + c[0], T.p[1] + c[1] - d, 0.1 * e], r: [0.16 * e, 0.12 * e, a] }; }

// ---------- actors ----------
const SC = 1.15;
const card = (T_, k, opts, a) => ({ opts, key: k + JSON.stringify(opts), draw: (p) => { const g = p.g; g.save(); g.translate(300, 975); g.scale(SC, SC); T_.zme(g, CHX[k], opts); g.restore(); }, ...a });
const SEED = { hero: 3, boy: 5, lady: 7, old: 9, red: 2 };
export const actorsAt = (f, T_) => { const S = shotAt(f), C = camAt(f), R = people(f), T = rigAt(f, S), L = lightFor(S), out = [], n2 = Math.floor(f / 2) * 2 + 3600;
  for (const k in R) { const { x, z, lift, loc, w: W, hang: H, edge, oneHand, roll, up_, ...p } = R[k], I = idle(n2, SEED[k]); void x; void z; void edge; void oneHand; void up_; void loc;
    const o = { expr: 'neutral', L: 'hang', R: 'hang', look: 0, ...p }; o.headTilt = q(I.headTilt * 0.4 + (o.headTilt || 0), 0); if (o.blink === undefined) o.blink = blinkAt(f, SEED[k]); if (!o.propL) delete o.propL; if (!o.propR) delete o.propR;
    if (o.back) { o.expr = 'neutral'; o.look = 0; o.blink = 0; delete o.up; }
    const s = SIZE[k]; out.push(card(T_, k, o, { who: k, face: faceW(T, R[k], k, lift), x: W[0], y: W[1], z: W[2], s, roll: (T.rz || 0) + (roll || 0), yawAbs: H ? T.yaw || 0 : Math.atan2(C.pos[0] - W[0], C.pos[2] - W[2]), tint: L.tint, tintMix: 0.4, ground: null, shadow: true, hang: H, oneHand })); }
  return out; };
export { WHO, armsAt };
