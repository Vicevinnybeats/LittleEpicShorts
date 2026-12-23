// Number 5 of The Five - "The raft": an invented short story, 39 s. Every shot keys on a word number of the voice (times.js: WD).
// One table (PLAN) holds everything about a shot: when, who is the main person, the camera, the light and who sits where doing what.
// Clues from frame 1, never pointed at: the wet cloth on YOUR forehead, the empty bottle next to YOU, four pairs of dry lips and your pink ones.
import { M, idle, blinkAt, q, clamp, lerp } from './motion.js';
import { WD, WHO, VDUR } from './times.js';
import { CHX, SIZE } from './chx.js';
import { DU, dims } from './rig.js';
import { onRaft, L as swell } from './geo.js';
export const FPS = 30, TOTAL = Math.round(VDUR * 30);
const RAD = Math.PI / 180, w = (i) => WD[i][0], F = (t) => Math.round(t * 30), R0 = Math.round;
const smo = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, st = (t, t0, d) => M.smooth((t - t0) / d), wob = (f, k, a, o = 0) => R0(a * Math.sin(f * k + o));

// ---------- poses (h, k = hand and elbow in card units, measured from the top of the shoulders; the body sits) ----------
const KNEE = { k: [106, 112], h: [88, 168], front: 1 }, KNEEK = { k: [82, 74], h: [70, 112], front: 1 }, ARMUP = (f, o = 0) => ({ k: [122, 26], h: [126 + wob(f, 0.5, 5, o), -66] });
const HUGB = { k: [116, 92], h: [90, 126], front: 1 }, BEHIND = { k: [112, 84], h: [100, 150] }, FACE = { k: [104, 70], h: [70, -40], late: 1 }, OPEN = { k: [116, 96], h: [132, 62], front: 1 }, CLOTH = { k: [124, 0], h: [60, -146], late: 1 };
const HOLD = { k: [124, 40], h: [134, -44] }, LEND = { k: [104, 108], h: [150, 72], front: 1 };
const BASE = {
  hero: () => ({ expr: 'neutral', L: KNEE, R: KNEE, onHead: 'cloth', lip: 'wet' }),
  boy: () => ({ expr: 'sad', L: KNEEK, R: KNEEK, lip: 'dry' }),
  lady: () => ({ expr: 'sad', L: HUGB, R: HUGB, propL: 'bagA', propR: 'bagB', lip: 'dry' }),
  old: () => ({ expr: 'stern', L: KNEE, R: KNEE, lip: 'dry' }), red: () => ({ expr: 'sad', L: KNEE, R: KNEE, lip: 'dry' }) };
const at = (x, z, o = {}) => ({ x, z, ...o });
const FL = 0.13, UP = 0.40;   // sitting on the floor / on the tube at the back
const SEAT = { hero: [0, 0.52, FL], boy: [-0.76, 0.2, FL + 0.05], lady: [0.78, 0.14, FL], old: [-0.47, -0.62, UP], red: [0.47, -0.62, UP] };
const sit = (k, o = {}) => ({ x: SEAT[k][0], z: SEAT[k][1], b: SEAT[k][2], ...o });
const all = (o = {}, no = []) => Object.fromEntries(Object.keys(SEAT).filter((k) => !no.includes(k)).map((k) => [k, sit(k, o[k] || {})]));
const LIE = { lie: 1 };   // the empty bottle lies next to you
const HAPPY = (f, o = 0) => ({ expr: 'ahh', up: 1, headTilt: wob(f, 0.33, 4, o), L: ARMUP(f, o), R: ARMUP(f, o + 2), blink: 0 });
const SLEEP = { expr: 'sick', headTilt: 11, L: { k: [100, 110], h: [52, 166], front: 1 }, R: { k: [100, 110], h: [52, 166], front: 1 }, sweat: 1, roll: -0.05 };

// ---------- shots ----------
// cam: orbit round the face(s) of main: A/B = [az, el, dist, fov, face x, face y]; m = close-up of a mouth. t = when the fast part of the move starts, df = how long, dr = share of the slow drift
const T0 = (i, d = 0.06) => w(i) - d;
const DROP = w(13) + 0.1, HIT1 = w(115) + 0.12, HIT2 = w(118) + 0.02;
const mouthShot = (id, t, k, note, az, o = {}) => ({ id, t, size: 'ECU', note, main: k, macro: 1, ink: 60, cam: { A: [az, 2, 1.08, 30, 0, 0.46], B: [-az * 0.3, 1, 0.88, 30, 0, 0.45], t: t + 0.12, df: 0.4, dr: 0.4 }, sc: () => ({ [k]: at(0, 0, { b: FL, expr: 'stare', macro: 1, headTilt: 0, flat: 1, L: 'none', R: 'none', propL: null, propR: null, look: 0, blink: 0, ...o.p }) }) });
const PLAN = [
  { id: 'hook', t: 0, size: 'WS', note: 'five on a small raft, wide sea, the empty bottle upside down', main: 'hero', ink: 45, wide: 1,
    cam: { A: [-6, 15, 5.7, 46, 0, 0.47], B: [2, 13, 5.3, 46, 0, 0.47], t: w(3), df: 0.7, dr: 0.4 },
    sc: (f, u) => all({ hero: { expr: 'shock', R: { k: [176, -44], h: [152, -178], late: 1 }, propR: 'bottle', bot: { rot: 180, dy: -34, dx: -36, sc: 1.3, ds: 1.7, drop: q(0.7 + 0.3 * u, 1) }, look: 1.2, up: 1, blink: 0 }, boy: { look: 1.1, up: 0.5 }, lady: { look: -1.2, up: 0.3 }, old: { x: -0.66, look: 1.2, up: 0.3, expr: 'sad' }, red: { x: -0.05, b: UP + 0.2, look: 1.2, up: 0.2 } }) },
  { id: 'bottle', t: T0(5), size: 'MCU', note: 'you look at the bottle', main: 'hero', ink: 60, soft: 1,
    cam: { A: [10, 8, 2.9, 46, -0.1, 0.42], B: [-2, 6, 2.35, 46, -0.12, 0.42], t: w(6) - 0.1, df: 0.45, dr: 0.4 },
    sc: (f) => all({ hero: { expr: 'squint', R: { k: [126, 40], h: [122, -34] }, propR: 'bottle', bot: { rot: wob(f, 0.5, 9), dy: -8 }, look: 1.3, blink: 0 }, boy: { look: 1 }, lady: { look: -1 } }, ['lady']) },
  { id: 'empty', t: T0(9), size: 'MCU', note: 'the last drop falls', main: 'hero', ink: 60, soft: 1,
    cam: { A: [-10, 6, 2.6, 46, -0.1, 0.42], B: [3, 4, 2.1, 46, -0.13, 0.42], t: w(12) - 0.1, df: 0.45, dr: 0.4 },
    sc: (f, u, t) => { const d = t > DROP ? 1 + 1100 * (t - DROP) ** 2 : 0.4 + 0.6 * clamp((t - w(9)) / (DROP - w(9))); return all({ hero: { expr: t > DROP ? 'shock' : 'gulp', R: { k: [126, 34], h: [120, -52] }, propR: 'bottle', bot: { rot: 180 + (t < w(12) ? wob(f, 0.9, 6) : 0), dy: -14, drop: d > 420 ? 0 : d > 1 ? R0(d) : q(d, 1) }, look: 1.3, up: t > DROP + 0.12 ? -0.6 : 0.4, blink: 0, squash: sq(f, DROP + 0.2) } }, ['lady']); } },
  { id: 'drank', t: T0(14), size: 'WS', note: 'everybody looks at everybody', main: 'hero', ink: 60, wide: 1,
    cam: { A: [22, 27, 4.7, 48, 0, 0.45], B: [12, 24, 4.1, 48, 0, 0.45], t: w(17) - 0.1, df: 0.45, dr: 0.45 },
    sc: (f, u) => { const a = u < 0.5 ? 1 : -1; return all({ hero: { ...LIE, expr: 'squint', look: -1.2 * a, blink: 0 }, boy: { expr: 'nervous', look: 1.2 * (u < 0.3 ? 1 : 0.2), blink: 0 }, lady: { expr: 'gulp', look: -1.2 * (u < 0.6 ? 1 : -0.8), blink: 0 }, old: { look: a, blink: 0 }, red: { look: -a * 0.8, blink: 0 } }); } },
  { id: 'boy', t: T0(18), size: 'MCU', note: 'not me!', main: 'boy', ink: 80, soft: 1,
    cam: { A: [12, 6, 2.5, 48, 0, 0.42], B: [-3, 4, 1.8, 48, 0, 0.42], t: w(21) - 0.08, df: 0.35, dr: 0.35 },
    sc: (f, u, t) => { const n = t > w(21) - 0.05; return { boy: sit('boy', { expr: n ? 'sorry' : 'gulp', L: n ? { k: [96, 60], h: [104, 4] } : KNEEK, R: n ? { k: [96, 60], h: [104, 4] } : KNEEK, handR: n ? 18 : 15, look: n ? q(0.8 * Math.sin((t - w(21)) * 16), 1) : 0, headTilt: n ? wob(f, 0.55, 8) : 0, blink: 0, squash: sq(f, w(21)) }), old: sit('old', { look: -0.8 }), red: sit('red', { look: -1 }) }; } },
  { id: 'lady', t: T0(23), size: 'MS', note: 'she hides her bags', main: 'lady', ink: 80,
    cam: { A: [-14, 9, 3.0, 48, 0, 0.36], B: [2, 7, 2.45, 48, 0, 0.36], t: w(25) - 0.1, df: 0.4, dr: 0.4 },
    sc: (f, u, t) => { const h = t > w(25) + 0.12; return { lady: sit('lady', h ? { expr: t > w(27) ? 'gulp' : 'nervous', propL: null, propR: null, bagsBack: [0, 1], L: BEHIND, R: BEHIND, look: t > w(27) ? 1.2 : -1, headTilt: 5, blink: 0, squash: sq(f, w(25) + 0.12) } : { expr: 'nervous', look: 0, blink: 0 }), old: sit('old', { look: 1 }), red: sit('red', { look: 1.2 }) }; } },
  { id: 'old', t: T0(28), size: 'CU', note: 'he looks away', main: 'old', ink: 80, soft: 1,
    cam: { A: [10, 4, 2.3, 48, 0, 0.42], B: [-4, 2, 1.75, 48, 0, 0.42], t: w(31) - 0.08, df: 0.4, dr: 0.35 },
    sc: (f, u, t) => { const a = t > w(31); return { old: sit('old', { expr: a ? 'sad' : 'stern', L: 'cross', R: 'cross', look: a ? -1.5 : 0, headTilt: a ? -9 : 0, up: a ? -0.4 : 0, blink: 0 }), red: sit('red', { look: -0.6 }), boy: sit('boy', { z: 0.0, x: -1.0, look: 1 }) }; } },
  { id: 'red', t: T0(35), size: 'CU', note: 'she is crying', main: 'red', ink: 80, soft: 1,
    cam: { A: [-12, 5, 2.4, 48, 0, 0.42], B: [3, 3, 1.7, 48, 0, 0.42], t: w(39), df: 0.45, dr: 0.4 },
    sc: (f) => ({ red: sit('red', { expr: 'cry', tears: q((f / 26) % 1, 1), headTilt: 5 + wob(f, 0.5, 2), L: KNEE, R: KNEE, lift: 0.006 * Math.abs(Math.sin(f * 0.45)) }), old: sit('old', { look: 1, expr: 'sad' }), lady: sit('lady', { x: 1.0, z: -0.1, look: -1 }) }) },
  { id: 'who', t: T0(42), size: 'CU', note: 'you think', main: 'hero', ink: 80, soft: 1,
    cam: { A: [14, 3, 2.1, 48, 0, 0.42], B: [2, 2, 1.8, 48, 0, 0.42], t: w(44), df: 0.35, dr: 0.45 },
    sc: (f, u) => ({ hero: sit('hero', { ...LIE, expr: 'squint', look: u < 0.5 ? -1.4 : 1.4, headTilt: -4, L: KNEE, R: KNEE, blink: 0 }), old: sit('old'), red: sit('red', { expr: 'cry' }) }) },
  { id: 'pick', t: T0(46), size: 'MS', note: 'four suspects; time to pick one', main: ['boy', 'lady', 'old', 'red'], ink: 60, wide: 1,
    cam: { A: [0, 9, 4.0, 48, 0, 0.42], B: [0, 7, 3.3, 48, 0, 0.42], t: w(48) - 0.05, df: 0.4, dr: 0.25, cr: 0.35 },
    sc: (f, u, t) => { const n = t > w(48), s = n ? sq(f, w(48)) : 0; return { boy: sit('boy', { x: -0.45, z: 0.2, b: FL + 0.05, expr: n ? 'nervous' : 'gulp', look: 0, squash: s, blink: 0 }), lady: sit('lady', { x: 0.45, z: 0.2, expr: n ? 'nervous' : 'gulp', look: n ? 0.9 : 0, squash: s, blink: 0 }), old: sit('old', { x: -0.36, z: -0.6, b: UP + 0.16, expr: 'stern', look: n ? -1.1 : 0, L: 'cross', R: 'cross', squash: s }), red: sit('red', { x: 0.36, z: -0.6, b: UP + 0.16, expr: 'sad', tears: q((f / 26) % 1, 1), look: 0, squash: s }) }; } },
  { id: 'angry', t: T0(49), size: 'CU', note: 'you get angry', main: 'hero', ink: 80, soft: 1,
    cam: { A: [-10, 2, 2.1, 48, 0, 0.42], B: [2, 0, 1.6, 48, 0, 0.42], t: w(51) - 0.1, df: 0.3, dr: 0.3 },
    sc: (f, u, t) => ({ hero: sit('hero', { ...LIE, expr: t > w(51) - 0.05 ? 'angry' : 'stern', look: 0, blink: 0, headTilt: wob(f, 0.9, 2), squash: sq(f, w(51)) }), old: sit('old', { look: 0.8 }), red: sit('red') }) },
  { id: 'needed', t: T0(52), size: 'MS', note: 'you shake the empty bottle at them', main: 'hero', ink: 60,
    cam: { A: [10, 8, 3.7, 48, 0, 0.42], B: [-3, 6, 3.0, 48, 0, 0.42], t: w(54) - 0.1, df: 0.4, dr: 0.4 },
    sc: (f) => all({ hero: { expr: 'angry', R: { k: [126, 34], h: [122, R0((-44 + 16 * Math.sin(f * 0.75)) / 4) * 4] }, propR: 'bottle', bot: { rot: wob(f, 0.75, 14) }, L: { k: [118, 60], h: [136, 24] }, look: 0, blink: 0, headTilt: wob(f, 0.4, 4) }, boy: { expr: 'nervous', look: 1, blink: 0 }, lady: { expr: 'nervous', look: -1, blink: 0 }, old: { look: 0.8 }, red: { look: -0.8 } }) },
  { id: 'nobody', t: T0(57), size: 'MS', note: 'four people look down and say nothing', main: ['boy', 'lady', 'old', 'red'], ink: 60, wide: 1,
    cam: { A: [-16, 13, 3.9, 48, 0, 0.42], B: [-6, 11, 3.45, 48, 0, 0.42], t: w(59), df: 0.7, dr: 0.45 },
    sc: () => ({ boy: sit('boy', { x: -0.45, z: 0.2, expr: 'sad', look: 0.3, up: -0.9, headTilt: 5 }), lady: sit('lady', { x: 0.45, z: 0.2, expr: 'sad', look: -0.3, up: -0.9, headTilt: -5 }), old: sit('old', { x: -0.36, b: UP + 0.14, expr: 'sad', look: -0.5, up: -0.9, headTilt: -4 }), red: sit('red', { x: 0.36, b: UP + 0.14, expr: 'sad', look: 0.2, up: -0.9, headTilt: 5 }) }) },
  { id: 'see', t: T0(62), size: 'CU', note: 'you see something', main: 'hero', ink: 80, soft: 1,
    cam: { A: [8, 3, 2.3, 48, 0, 0.42], B: [0, 1, 1.45, 48, 0, 0.42], t: w(64) - 0.1, df: 0.4, dr: 0.25 },
    sc: (f, u, t) => ({ hero: sit('hero', { ...LIE, expr: t > w(64) ? 'shock' : 'squint', look: t > w(64) ? 0 : -0.8, blink: 0, squash: sq(f, w(64)) }), old: sit('old'), red: sit('red') }) },
  mouthShot('lips1', T0(66), 'boy', 'dry lips: the boy', 14),
  mouthShot('lips2', T0(68, 0.02), 'lady', 'dry lips: the lady', -12),
  mouthShot('lips3', T0(70), 'old', 'dry lips: the old man', 12),
  mouthShot('lips4', T0(72, 0.02), 'red', 'dry lips: the woman in red', -12),
  mouthShot('yours', T0(74), 'hero', 'your lips: pink and wet', 14),
  { id: 'arenot', t: T0(76), size: 'CU', note: 'you touch your own lips', main: 'hero', ink: 80, soft: 1,
    cam: { A: [-8, 2, 1.75, 48, 0, 0.42], B: [2, 1, 1.4, 48, 0, 0.42], t: w(77), df: 0.35, dr: 0.35 },
    sc: (f, u, t) => { const k = st(t, w(76), 0.25); return { hero: sit('hero', { ...LIE, expr: 'gulp', R: { k: [R0(lerp(112, 100, k)), R0(lerp(110, 84, k))], h: [R0(lerp(90, 34, k)), R0(lerp(110, 2, k))], late: 1 }, look: 0, up: k > 0.8 ? -0.5 : 0, blink: 0 }), old: sit('old', { expr: 'kind' }), red: sit('red', { expr: 'kind' }) }; } },
  { id: 'sick1', t: T0(78), size: 'MCU', note: 'three days back: you sleep, she cools your head', main: 'hero', ink: 80, lt: 'eve', soft: 1,
    cam: { A: [-10, 9, 2.6, 48, 0, 0.42], B: [-6, 8, 2.35, 48, 0, 0.42], t: w(79), df: 0.4, dr: 0.6 },
    sc: () => ({ hero: sit('hero', SLEEP), lady: sit('lady', { x: 0.58, z: 0.62, expr: 'kind', look: -1.2, up: -0.3, L: { k: [128, -20], h: [150, -138], late: 1 }, R: KNEE, propL: null, propR: null }), old: sit('old', { look: 0.8, expr: 'sad' }) }) },
  { id: 'sick2', t: T0(81), size: 'MCU', note: 'night: the woman in red', main: 'hero', ink: 80, lt: 'night', soft: 1,
    cam: { A: [-6, 8, 2.35, 48, 0, 0.42], B: [0, 7, 2.15, 48, 0, 0.42], t: w(82), df: 0.4, dr: 0.6 },
    sc: () => ({ hero: sit('hero', { ...SLEEP, headTilt: -9, roll: 0.05 }), red: sit('red', { x: -0.58, z: 0.62, b: FL, expr: 'kind', look: 1.2, up: -0.3, R: { k: [128, -20], h: [150, -138], late: 1 } }), boy: sit('boy', { x: 0.62, z: -0.3, expr: 'sick' }) }) },
  { id: 'sick3', t: T0(83), size: 'MCU', note: 'next day: the old man', main: 'hero', ink: 80, lt: 'dawn', soft: 1,
    cam: { A: [0, 7, 2.2, 48, 0, 0.42], B: [5, 6, 1.9, 48, 0, 0.42], t: w(83) + 0.1, df: 0.4, dr: 0.6 },
    sc: () => ({ hero: sit('hero', SLEEP), old: sit('old', { x: 0.58, z: 0.62, b: FL, expr: 'kind', look: -1.2, up: -0.3, L: { k: [128, -20], h: [150, -138], late: 1 } }), boy: sit('boy', { x: -0.6, z: 0.1, look: 1.2 }) }) },
  { id: 'remember', t: T0(84), size: 'CU', note: 'you feel the wet cloth', main: 'hero', ink: 80, soft: 1,
    cam: { A: [10, 3, 2.1, 48, 0, 0.42], B: [-2, 2, 1.6, 48, 0, 0.42], t: w(86), df: 0.4, dr: 0.4 },
    sc: (f, u, t) => ({ hero: sit('hero', { ...LIE, expr: t > w(87) ? 'sorry' : 'oops', L: CLOTH, look: t > w(87) ? 0 : -0.7, up: t > w(87) ? 0 : 0.9, headTilt: -5, blink: 0 }), old: sit('old', { expr: 'kind' }), red: sit('red', { expr: 'kind' }) }) },
  { id: 'one', t: T0(88), size: 'MS', note: 'one full bottle, four thirsty people', main: ['old', 'red'], ink: 60, lt: 'eve', wide: 1,
    cam: { A: [-10, 15, 4.9, 48, 0, 0.36], B: [0, 14, 4.3, 48, 0, 0.36], t: w(90) - 0.1, df: 0.45, dr: 0.45 },
    sc: (f) => all({ hero: { ...SLEEP, x: 0.02, z: 0.68 }, old: { x: -0.4, b: UP + 0.12, expr: 'sad', look: 1.2, R: { k: [118, 40], h: [150, -30] }, propR: 'bottle', bot: { lvl: 0 + wob(f, 0.2, 3), cap: 1 } }, red: { x: 0.46, b: UP + 0.12, expr: 'sad', look: -1.2 }, boy: { expr: 'gulp', look: 1.1, up: 0.8 }, lady: { expr: 'gulp', look: -1.1, up: 0.7 } }) },
  { id: 'vote', t: T0(92), size: 'MS', note: 'they vote: four hands', main: ['old', 'red'], ink: 60, lt: 'eve', wide: 1,
    cam: { A: [6, 15, 4.8, 48, 0, 0.36], B: [-2, 14, 4.35, 48, 0, 0.36], t: w(96) - 0.1, df: 0.4, dr: 0.45 },
    sc: (f, u, t) => { const h = (i) => { const k = M.back(clamp((t - w(93) - 0.13 * i) / 0.25)); return { k: [R0(lerp(106, 120, k)), R0(lerp(100, 6, k))], h: [R0(lerp(88, 116, k)), R0(lerp(150, -112, k))], front: k < 0.5 ? 1 : 0 }; };
      return all({ hero: { ...SLEEP, z: 0.68 }, boy: { expr: 'kind', R: h(0), look: 0.8 }, red: { x: 0.46, b: UP + 0.12, expr: 'kind', R: h(1), look: -0.8 }, old: { x: -0.4, b: UP + 0.12, expr: 'kind', L: h(2), look: 0.8 }, lady: { expr: 'kind', L: h(3), propL: null, look: -0.8 } }); } },
  { id: 'gave', t: T0(97), size: 'MS', note: 'all four hold the bottle to your mouth while you sleep', main: 'hero', ink: 60, lt: 'eve', feed: 1, faceMax: 0.66,
    cam: { A: [-6, 8, 3.6, 48, -0.05, 0.54], B: [0, 7, 2.7, 48, -0.06, 0.53], t: w(101), df: 0.6, dr: 0.45 },
    sc: () => ({ hero: sit('hero', { ...SLEEP, x: -0.1, z: 0.4, expr: 'sip', headTilt: 6, roll: 0 }), boy: sit('boy', { x: -0.62, z: 0.5, b: FL + 0.2, expr: 'kind', look: 1.2, R: 'none' }), old: sit('old', { x: -0.06, z: -0.55, b: UP + 0.42, expr: 'kind', look: 0.8, up: -0.9, R: 'none' }), red: sit('red', { x: 0.5, z: -0.5, b: UP + 0.24, expr: 'kind', look: -0.8, up: -0.9, L: 'none' }), lady: sit('lady', { x: 0.74, z: 0.1, b: FL + 0.08, expr: 'kind', look: -1.2, L: 'none', propL: null, propR: null, R: KNEE }) }) },
  { id: 'shame', t: T0(106), size: 'CU', note: 'shame', main: 'hero', ink: 80, soft: 1,
    cam: { A: [8, 3, 2.2, 48, 0, 0.42], B: [0, 2, 1.6, 48, 0, 0.42], t: w(108), df: 0.5, dr: 0.35 },
    sc: (f, u) => ({ hero: sit('hero', { ...LIE, expr: 'shame', look: u < 0.35 ? -0.4 : 0, up: -1, headTilt: 7, blink: 0 }), old: sit('old', { expr: 'sad' }), red: sit('red', { expr: 'sad' }) }) },
  { id: 'thieves', t: T0(111), size: 'MS', note: 'they are not angry; you hold your head', main: 'hero', ink: 60, wide: 1,
    cam: { A: [-14, 15, 4.3, 48, 0, 0.46], B: [-5, 13, 3.6, 48, 0, 0.46], t: w(111) + 0.3, df: 0.6, dr: 0.4 },
    sc: () => all({ hero: { ...LIE, expr: 'shame', L: FACE, R: FACE, up: -1, headTilt: 5, blink: 0 }, boy: { expr: 'kind', look: 1.1 }, lady: { expr: 'kind', look: -1.1 }, old: { expr: 'kind', look: 0.7, up: -0.6 }, red: { expr: 'kind', look: -0.7, up: -0.6 } }) },
  { id: 'drop1', t: T0(112), size: 'CU', note: 'a drop falls on your nose', main: 'hero', ink: 80, soft: 1, lt: 'grey',
    cam: { A: [-8, 1, 2.0, 48, 0, 0.44], B: [2, 0, 1.65, 48, 0, 0.44], t: HIT1, df: 0.4, dr: 0.45 },
    sc: (f, u, t) => { const h = t > HIT1; return { hero: sit('hero', { ...LIE, expr: h ? 'shock' : 'shame', look: 0, up: h ? (t > HIT1 + 0.2 ? 1 : 0) : -1, headTilt: h ? 0 : 6, blink: 0, squash: sq(f, HIT1) }), old: sit('old', { expr: 'sad' }), red: sit('red', { expr: 'sad' }) }; } },
  { id: 'drop2', t: T0(116), size: 'CU', note: 'and one on his nose', main: 'old', ink: 80, soft: 1, lt: 'grey',
    cam: { A: [8, 1, 2.2, 48, 0, 0.44], B: [-1, 0, 1.8, 48, 0, 0.44], t: HIT2, df: 0.35, dr: 0.4 },
    sc: (f, u, t) => { const h = t > HIT2; return { old: sit('old', { expr: h ? 'shock' : 'sad', look: 0, up: h ? 1 : 0, blink: 0, squash: sq(f, HIT2) }), red: sit('red', { expr: h ? 'shock' : 'sad', look: h ? 0 : -1, up: h ? 1 : 0 }) }; } },
  { id: 'rain', t: T0(119), size: 'WS', note: 'rain! everybody looks up with an open mouth', main: 'hero', ink: 45, rain: 1, wide: 1, lt: 'rain',
    cam: { A: [8, 5, 4.4, 50, 0, 0.46], B: [-3, 7, 5.3, 50, 0, 0.46], t: w(119) + 0.02, df: 0.6, dr: 0.2 },
    sc: (f) => all({ hero: HAPPY(f), boy: { ...HAPPY(f, 1), lift: 0.05 * Math.abs(Math.sin(f * 0.35)) }, lady: { expr: 'ahh', up: 1, headTilt: wob(f, 0.33, 4, 3), blink: 0 }, old: { ...HAPPY(f, 2) }, red: { ...HAPPY(f, 3) } }) },
  { id: 'would', t: T0(120), size: 'MS', note: 'the bottle fills; you give it to the boy first', main: ['hero', 'boy'], ink: 60, rain: 0.8, lt: 'rain', pair: 1,
    cam: { A: [-10, 8, 3.7, 48, 0, 0.42], B: [2, 6, 2.75, 48, 0, 0.42], t: w(123), df: 0.6, dr: 0.35 },
    sc: (f, u, t) => { const g = smo((t - w(122)) / 0.45), dn = t > w(124); return all({ hero: { x: 0.36, z: 0.45, expr: 'smile', look: dn ? 0 : -1.2, L: { k: [R0(lerp(118, 112, g)), 62], h: [R0(lerp(118, 146, g)), R0(lerp(-20, 30, g))], front: 1 }, propL: 'bottle', bot: { lvl: R0(lerp(46, 4, u)) }, headTilt: dn ? 4 : 0, blink: 0 }, boy: { x: -0.44, z: 0.42, expr: g > 0.6 ? 'ahh' : 'kind', look: 1.2, R: { k: [98, 66], h: [R0(lerp(84, 128, g)), R0(lerp(90, -8, g))], front: 1 }, blink: 0 }, lady: { x: 0.98, z: -0.2, ...{ expr: 'ahh', up: 1 } }, old: { x: -0.36, b: UP + 0.12, expr: 'kind', look: 0.4 }, red: { x: 0.3, b: UP + 0.12, expr: 'kind', look: -0.6 } }); } },
];
function sq(f, t0, a = 0.05) { const e = f - F(t0); return e >= 0 && e < 6 ? q(a * (1 - e / 6) * (e % 2 ? -1 : 1), 3) : 0; }
export const SHOTS = PLAN.map((S, i, A) => ({ ...S, a: F(S.t), b: i + 1 < A.length ? F(A[i + 1].t) - 1 : TOTAL - 1 }));
export const shotAt = (f) => SHOTS.find((S) => f >= S.a && f <= S.b) || SHOTS[SHOTS.length - 1];
export const CUTS = SHOTS.map((S) => ({ id: S.id, a: S.a, b: S.b, size: S.size, cell: S.note }));

// ---------- light ----------
const LIGHT = { az: 52, el: 52, sky: '#eaf5ff', ground: '#ffd9a8', hemi: 1.7, sun: '#fff0cc', sunI: 1.7, fog: '#cdeefa', fogNear: 60, fogFar: 700, skyTop: '#2f8fe4', skyHor: '#d0f1ff', sat: 1.12, vig: 0.22, shadowExt: 5, tint: '#ffffff', tintMix: 0.4, waterDeep: '#1478b0', waterShal: '#35b8d0', glint: '#ffffff' };
const LT = {
  eve: { az: -70, el: 9, sky: '#ffdcc0', ground: '#ff9a6a', hemi: 1.55, sun: '#ffb070', sunI: 1.3, fog: '#ffd0a8', skyTop: '#8a7ad0', skyHor: '#ffc890', sunDisc: '#ffe9b0', sunSize: 0.0035, sat: 1.0, vig: 0.34, tint: '#ffbe90', tintMix: 0.25, waterDeep: '#6a62a8', waterShal: '#f09a80', cloud: '#ffd8c0' },
  night: { az: 60, el: 50, sky: '#8ea6f0', ground: '#4a5490', hemi: 1.15, sun: '#c4d0ff', sunI: 0.9, fog: '#3a4a8c', skyTop: '#141c4e', skyHor: '#4a5aa4', sat: 0.95, vig: 0.4, tint: '#7e92e0', tintMix: 0.18, waterDeep: '#1c2c6c', waterShal: '#3c58a4', stars: 1 },
  dawn: { az: -40, el: 20, sky: '#fff0dc', ground: '#ffc8a0', hemi: 1.6, sun: '#ffe0b0', sunI: 1.4, fog: '#ffe6c8', skyTop: '#7ab8e8', skyHor: '#ffe2ba', sat: 1.02, vig: 0.3, tint: '#ffdcb8', tintMix: 0.3, waterDeep: '#4a8ab4', waterShal: '#a8d0c8', cloud: '#fff0e0' },
  grey: { sky: '#dfe8f4', hemi: 1.6, sunI: 1.0, fog: '#bfd4e2', skyTop: '#5f86ae', skyHor: '#cfe0ea', sat: 1.02, tint: '#dfe9f6', waterDeep: '#1f6c94', waterShal: '#4aa4b8', cloud: '#c4d0de' },
  rain: { sky: '#e4f0fa', hemi: 1.7, sunI: 1.1, fog: '#a9c8dc', fogNear: 25, fogFar: 320, skyTop: '#4a7aa8', skyHor: '#c2dcea', sat: 1.1, tint: '#e6f0fb', waterDeep: '#166a94', waterShal: '#3fa8bc', cloud: '#a8bace' } };
export const lightFor = (S) => ({ ...LIGHT, sunDisc: '#000000', sunSize: 0, ...(LT[S.lt] || {}) });

// ---------- who sits where ----------
export const HEAD_TOP = 172 * DU, CHIN = 70 * DU;
const DM = Object.fromEntries(Object.keys(CHX).map((k) => [k, dims(CHX[k], 'sit')])), FHU = Object.fromEntries(Object.keys(CHX).map((k) => [k, -(DM[k].hcy + 30) * DU])), MOUTH = (k) => (CHX[k].kid ? 29 : 32) * DU * SIZE[k];
const people = (f, still) => { const S = shotAt(f), t = f / 30, R = S.sc(f, (f - S.a) / Math.max(1, S.b - S.a), t); for (const k in R) { const r = R[k], b = r.b + (still ? 0 : r.lift || 0); r.y = still ? b : onRaft(r.x, b, r.z, t); } return R; };
export const faceOf = (a) => a.face;
// the camera goes along with a part of the swell: wide shots hardly, close-ups more (the horizon moves instead)
const FOL = (S) => (S.macro ? 1 : S.soft ? 0.75 : S.wide ? 0.3 : 0.5);
const facesAt = (f, still) => { const S = shotAt(f), R = people(f, still), o = {}; for (const k in R) o[k] = [R[k].x, FHU[k] * SIZE[k] + R[k].y + (still ? FOL(S) * onRaft(R[k].x, 0, R[k].z, f / 30) : 0) - (S.macro ? MOUTH(k) : 0), R[k].z]; return o; };
export const mainOf = (f) => shotAt(f).main;

// ---------- cameras: they do not follow the swell, so the raft moves in the picture ----------
const orb = (P, az, el, d) => [P[0] + d * Math.cos(el * RAD) * Math.sin(az * RAD), P[1] + d * Math.sin(el * RAD), P[2] + d * Math.cos(el * RAD) * Math.cos(az * RAD)];
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const burst = (f, t0, df, tEnd, cr = 0.2) => { const x = f / 30 - t0; if (x <= 0) return 0; if (x < df) return (1 - cr) * M.smooth(x / df); return 1 - cr + cr * clamp((x - df) / Math.max(0.1, tEnd - t0 - df)); };
const HALF = 118 * DU;
const aim = (c, P, fx, fy, asp, half, free) => { const th = Math.tan(c.fov / 2 * RAD); let v = c.pos.map((x, i) => x - P[i]), d = Math.hypot(...v); const dmin = free ? 0 : Math.max(HEAD_TOP / ((fy - 0.02) * 2 * th), half / (0.97 * (1 - 2 * Math.abs(fx)) * th * asp)); if (d < dmin) { v = v.map((x) => x * dmin / d); d = dmin; }
  const pos = P.map((x, i) => x + v[i]), rn = Math.hypot(v[0], v[2]) || 1, sx = -fx * 2 * d * th * asp, up = Math.cos(Math.asin(clamp(v[1] / d, -1, 1))); return { ...c, pos, look: [P[0] + v[2] / rn * sx, P[1] - d * (1 - 2 * fy) * th / up, P[2] - v[0] / rn * sx] }; };
const TILT = { laugh: 0, angry: -3, needed: 2, boy: -2, lady: 2, pick: 0, see: -2, shame: 2, rain: -2, remember: -2, old: -1.5, red: 1.5 };
export const camAt = (f) => { const S = shotAt(f), c = S.cam, k = c.dr * M.smooth(clamp((f - S.a) / Math.max(1, F(c.t) - S.a))) + (1 - c.dr) * burst(f, c.t, c.df, (S.b + 1) / 30, c.cr ?? 0.16);
  const A0 = facesAt(f, true), pts = [].concat(S.main).map((n) => A0[n]), xs = pts.map((p) => p[0]), mid = [0, 1, 2].map((i) => pts.reduce((s, p) => s + p[i], 0) / pts.length), p = c.A.map((v, i) => (i === 2 ? v * (c.B[i] / v) ** k : lerp(v, c.B[i], k)));
  const o = aim({ pos: orb(mid, p[0], p[1], p[2]), fov: p[3] }, mid, p[4], p[5], 0.5625, HALF + (Math.max(...xs) - Math.min(...xs)) / 2, S.macro);
  const shake = (t, a, n = 9) => { const d = f - F(t); return d >= 0 && d < n ? a * (1 - d / n) * (d % 2 ? -1 : 1) : 0; };
  o.roll = (TILT[S.id] || 0) * k + 0.5 * Math.sin(f / 30 * 1.1) + shake(w(48), 0.9) + shake(w(51), 0.8) + shake(w(64), 0.7) + shake(w(119), 0.7); o.flash = 0; return o; };
export const holeAt = () => null;
export const dofAt = (f) => { const S = shotAt(f), C = camAt(f), P = facesAt(f)[[].concat(S.main)[0]]; return { focus: dist(C.pos, P), cinf: S.soft ? 3 : 0, near: 0.2 }; };

// ---------- drops, splashes, rain ----------
export const worldAt = (f) => { const S = shotAt(f), t = f / 30, P = facesAt(f), splash = [], drops = [], C = camAt(f), near = (p, d) => p.map((v, i) => v + (C.pos[i] - v) * d);
  const fall = (k, T) => { const n = near([P[k][0], P[k][1] - 0.005, P[k][2]], 0.12), d = T - t; if (d > 0 && d < 0.45) drops.push([n[0], n[1] + 5.5 * d * (0.35 + d), n[2], 0.021]); if (d <= 0 && d > -0.42) splash.push([...n, -d / 0.42, 0.62, 11, 0.017]); };
  if (S.id === 'drop1') fall('hero', HIT1); if (S.id === 'drop2') fall('old', HIT2);
  if (S.rain) for (const k in P) for (let j = 0; j < 3; j++) { const n = Math.floor(t * 3.4 + j / 3), a = (t * 3.4 + j / 3) % 1, h = (i) => { const x = Math.sin(i * 91.7 + n * 37.1 + j * 11) * 43758.5; return x - Math.floor(x); }; splash.push([P[k][0] + (h(1) - 0.5) * 0.34, P[k][1] + 0.31 - 0.05 * h(2), P[k][2] + 0.05, a, 0.2, 5]); }
  return { rain: S.rain || 0, ink: S.ink, splash, drops }; };

// ---------- actors ----------
const SC = 1.15, U = 0.00225;
const card = (T_, k, opts, a) => ({ opts, key: k + JSON.stringify(opts), draw: (p) => { const g = p.g; g.save(); g.translate(300, 975); g.scale(SC, SC); T_.zme(g, CHX[k], opts); g.restore(); }, ...a });
const SEED = { hero: 3, boy: 5, lady: 7, old: 9, red: 2 }, Z = 3;
const v3 = { sub: (a, b) => a.map((x, i) => x - b[i]), dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2] };
export const actorsAt = (f, T_) => { const S = shotAt(f), C = camAt(f), R = people(f), Lt = lightFor(S), out = [], n2 = Math.floor(f / 2) * 2 + 3600, tint = { tint: Lt.tint, tintMix: Lt.tintMix };
  for (const k in R) { const { x, z, y, b, lift, roll, flat, ...p } = R[k], I = idle(n2, SEED[k]); void b; void lift;
    const o = { pose: 'sit', sit: 1, look: q(0.5 * Math.sin(n2 * 0.04 + SEED[k]), 1), ...BASE[k](), ...p };
    o.headTilt = flat ? 0 : q(I.headTilt * 0.35 + (o.headTilt || 0), 0); if (o.blink === undefined) o.blink = blinkAt(f, SEED[k]); if (!o.propL) delete o.propL; if (!o.propR) delete o.propR; if (o.onHead === undefined) delete o.onHead;
    const s = SIZE[k], br = 0.004 * Math.sin(2 * Math.PI * (f / 78 + SEED[k] * 0.17)), yawAbs = Math.atan2(C.pos[0] - x, C.pos[2] - z), a = { who: k, face: [x, FHU[k] * s + y, z], x, y: y + br, z, s, roll: roll || 0, yawAbs, ...tint, ground: S.macro ? null : null, shadow: !S.macro, order: 2 };
    if (S.macro) { const my = FHU[k] * s + y - MOUTH(k), mu = -(DM[k].hcy + (CHX[k].kid ? 59 : 62)); out.push({ ...card(T_, k, o, a), y: my - 475 * U * s / Z, s: s / Z, mouth: [x, my, z], draw: (pn) => { const g = pn.g; g.save(); g.translate(300, 500); g.scale(SC * Z, SC * Z); g.translate(0, mu); T_.zme(g, CHX[k], o); g.restore(); } }); continue; }
    out.push(card(T_, k, o, a)); }
  if (S.feed) {   // one card in front: four arms, one bottle, four hands. Shoulders are projected from every person onto the plane of this card
    const K = 1.6, O = [0.1, R.hero.y, R.hero.z + 0.16], yw = Math.atan2(C.pos[0] - O[0], C.pos[2] - O[2]), r = [Math.cos(yw), 0, -Math.sin(yw)], n = [Math.sin(yw), 0, Math.cos(yw)];
    const loc = (P) => { const d = v3.sub(P, C.pos), kk = v3.dot(v3.sub(O, C.pos), n) / v3.dot(d, n), Q = v3.sub(C.pos.map((c, i) => c + d[i] * kk), O); return [R0(v3.dot(Q, r) / DU), R0(-Q[1] / DU)]; };
    const sh = (k, s) => { const D = DM[k], yk = Math.atan2(C.pos[0] - R[k].x, C.pos[2] - R[k].z), e = s * (D.BW - 6) * DU * SIZE[k]; return loc([R[k].x + e * Math.cos(yk), R[k].y - (D.bodyTop + 28 * D.k) * DU * SIZE[k], R[k].z - e * Math.sin(yk)]); };
    const M0 = loc([R.hero.x, FHU.hero + R.hero.y - MOUTH('hero') + 0.0, R.hero.z]), rot = -114, sc = 1.12, tip = [84 * Math.sin(rot * RAD) * sc, -84 * Math.cos(rot * RAD) * sc], B = [R0(M0[0] + 10 - tip[0]), R0(M0[1] - 1 - tip[1])], on = (u, v) => { const c = Math.cos(rot * RAD), s = Math.sin(rot * RAD); return [R0(B[0] + (u * c - v * s) * sc), R0(B[1] + (u * s + v * c) * sc)]; };
    const arm = (k, s, h, ex, ey, an, col) => { const a = sh(k, s); return [a, [R0((a[0] + h[0]) / 2 + ex), R0((a[1] + h[1]) / 2 + ey)], h, col, CHX[k].skin, an]; };
    const A = [arm('old', 1, on(24, -8), 26, -6, 0.2, CHX.old.top), arm('red', -1, on(22, 34), -8, 10, 0.1, CHX.red.top), arm('lady', -1, on(-16, 62), -10, 34, 0.4, CHX.lady.top), arm('boy', 1, on(-32, -20), -10, 44, -0.2, CHX.boy.top)], lvl = R0(lerp(-8, 12, (f - S.a) / (S.b - S.a)));
    out.push({ key: 'feed' + JSON.stringify([A, B, lvl]), draw: (p) => { const g = p.g; g.save(); g.translate(300, 975); g.scale(SC / K, SC / K); T_.zfeed(g, A, [B[0], B[1], { rot, lvl, sc }]); g.restore(); }, who: 'feed', face: O, x: O[0], y: O[1], z: O[2], s: K, roll: 0, yawAbs: yw, ...tint, ground: null, shadow: false, order: 3 }); }
  return out; };
export { WHO, swell };
