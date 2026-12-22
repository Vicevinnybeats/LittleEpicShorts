// recurring people + ropes of the story, in local set coordinates
import { A, G, sm, bu, jerk, nz, clamp, lerp } from './engine.js'; import { POSE, mixPose } from './rig.js';
export { POSE, mixPose };
const { slopeY, EDGE_Y } = G;
// ---- Simon in the snow seat; sl = how far he has slid down (m), k = strain 0..1 ----
export const SZ = 11.6, seatP = (sl = 0) => [0, slopeY(0, SZ + sl) + 0.1, SZ + sl];
export const simS = (u, k = 0.4, sl = 0, o = {}) => A('simon', POSE.seat(u, k), seatP(sl), { roll: 17, expr: 'strain', frost: 0.7, pull: 0.25, ...o });
export const simF = (u, k = 0.4, sl = 0, o = {}) => A('simon', POSE.seatF(u, k), seatP(sl), { expr: 'strain', frost: 0.7, pull: 0.3, ...o });
export const seatW = (sl = 0, k = 0) => ({ p: [0, slopeY(0, SZ) + 0.12, SZ + 0.05 + sl * 0.25], k });
// ---- Joe on the rope below the edge; h = metres below the lip ----
export const HZ = 18.55, joeH = (u, h = 6, o = {}) => { const sw = 0.35 * Math.sin(u * 0.9 + 1); return A('joe', (o.P || POSE.hang)(u, o.k ?? 0.5), [sw * 0.4, EDGE_Y - h, HZ], { roll: sw * 9, expr: 'fear', frost: 0.65, pull: 0, shadow: false, ...o, P: (o.P || POSE.hang)(u, o.k ?? 0.5) }); };
const lip = [[0, slopeY(0, 14.2) + 0.12, 14.2], [0, slopeY(0, 16.5) + 0.08, 16.5], [0, EDGE_Y - 0.0, 17.55], [0, EDGE_Y - 0.5, 17.95]];
// rope from Simon's hand over the lip to Joe's upper hand (either end may be missing)
export const RL = (H, i, j, o = {}) => ({ i: 0, pts: [...(i == null ? [[0, slopeY(0, SZ) + 0.4, SZ + 0.3]] : [H(i, o.hand || 'R')]), ...lip.map((p, n) => n === 0 ? [p[0], p[1] + 0.16, p[2]] : p), ...(j == null ? [[0.05, EDGE_Y - (o.h ?? 12), HZ]] : [H(j, 'L')])] });
// the free rope after the cut: hangs from Joe / whips away
export const RC = (p, q) => ({ i: 0, pts: [p, ...q] });
export const down = (h) => [0.05, EDGE_Y - h, HZ];
// ---- crevasse ----
export const onB = (x = 0, z = 0) => [x, G.bridgeY(x) + 0.03, z];
export const joeB = (P, x = 0, o = {}) => A('joe', P, onB(x), { expr: 'pain', frost: 0.35, pull: 0.1, ...o });
export const fl = (x, z = 0) => [x, G.crevFloor(x) + 0.03, z];
export const SLOPEDEG = -Math.atan((G.SUN[1] - 1.6 - G.FLOOR) / (G.SUN[0] - 12)) * 180 / Math.PI;
// ---- glacier / moraine / camp ground ----
export const gl = (x, z = 0) => [x, G.glacY(x, z) + 0.03, z], mo = (x, z = 0) => [x, G.morY(x, z) + 0.03, z], ca = (x, z = 0) => [x, G.campY(x, z) + 0.02, z], hm = (x, z = 0) => [x, 0, z];
export const cl = (x, h) => [x, h, G.wallZ(x, h) + 0.5];
export const rg = (x, z = 0) => [x, G.ridgeY(x, z) + 0.02, z];
export const FIRE = { p: [0, 0.16, 1.4], s: 0.62 };
export const fireL = (i = 9) => ({ p: [0, 0.9, 1.7], i, c: '#ff9a4a', d: 10, fl: 1 });
