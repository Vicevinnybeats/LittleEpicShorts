// Number 4 "The balloon": the flying rig, shared by the world (main.js) and the shot plan (story.js, runs in node).
// Rig space: x along the row of ropes, y up from the basket floor, z towards the front. The sea is y = 0 in the world.
export const BX = 1.3, BZ = 0.8, RIM = 0.82;                       // basket: half width, half depth, height of the edge
export const BAR = 3.45, BARX = 2.0, RINGZ = 0.62;                 // wooden bar and ring over the heads
export const SP = 0.68, ROPES = [-2.5, -1.5, -0.5, 0.5, 1.5, 2.5].map((k) => k * SP);   // the six white climbing ropes; a person hangs between two of them
export const KNOT = [1.78, 2.1], KTOP = 1.95, CUTY = 2.36;         // the basket hangs on ONE red rope at each end: corner lines meet in a knot, then one rope up to the bar
export const MOUTH = 4.25, RM = 1.0, H = 6.0, RAD = 2.9;           // balloon: height of the mouth, its radius, height and radius of the cloth
const S = Math.sin, C = Math.cos;
/** T = { p: [x, y, z], rz, yaw } in radians: rig point -> world */
export const rigPt = (T, q) => { const a = T.yaw || 0, z = T.rz || 0, x1 = q[0] * C(z) - q[1] * S(z), y1 = q[0] * S(z) + q[1] * C(z); return [T.p[0] + x1 * C(a) + q[2] * S(a), T.p[1] + y1, T.p[2] - x1 * S(a) + q[2] * C(a)]; };
/** basket on one rope: it turns around the right knot */
export const tiltPt = (tilt, x, y) => { const dx = x - KNOT[0], dy = y - KNOT[1]; return [KNOT[0] + dx * C(tilt) - dy * S(tilt), KNOT[1] + dx * S(tilt) + dy * C(tilt)]; };
// outline of the cloth, mouth .. top: [height, radius]
const PR = [[0, 0.345], [0.06, 0.45], [0.16, 0.62], [0.28, 0.79], [0.41, 0.92], [0.54, 0.99], [0.66, 0.99], [0.77, 0.91], [0.87, 0.73], [0.94, 0.5], [0.985, 0.24], [1, 0.01]];
export const prof = (v) => { const q = v * (PR.length - 1), i = Math.min(PR.length - 2, Math.floor(q)), t = q - i, g = (k) => PR[Math.max(0, Math.min(PR.length - 1, k))], cr = (a, b, c, d) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - 3 * c + d - a) * t * t * t); return [cr(g(i - 1)[0], g(i)[0], g(i + 1)[0], g(i + 2)[0]), Math.max(0.005, cr(g(i - 1)[1], g(i)[1], g(i + 1)[1], g(i + 2)[1]))]; };
/** a point of the cloth; sag 0 = full and round, 1 = soft: folds below, a dent in the top, leaning over */
export const env = (u, v, t, sag) => { const [h, r] = prof(v), a = u * Math.PI * 2, low = Math.max(0, 1 - h * 1.35), k = 1 + 0.02 * Math.abs(S(a * 8)) - sag * low * (0.16 + 0.2 * S(a * 5 + 1.4 * S(h * 6 + t * 1.6))) * Math.min(1, h * 6) + sag * 0.035 * S(a * 3 + h * 9 - t * 2.4), dent = sag * 0.17 * Math.exp(-(((C(a) * r - 0.34) ** 2) + (S(a) * r - 0.15) ** 2) / 0.13) * Math.max(0, h - 0.6) / 0.4;
  const y = h * H * (1 - 0.1 * sag) - dent * H, x = r * RAD * k * C(a) + sag * 0.75 * h * h, z = r * RAD * k * S(a); return [x + 0.06 * h * S(t * 1.1), MOUTH + y, z]; };
// ---- the land at the end ----
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** height of the island; its near coast is at z = 0, it goes to -z */
export const landY = (x, z) => { const c = 2.5 * S(x * 0.09) + 1.2 * S(x * 0.23 + 1), d = -z + c, side = 1 - sm(55, 100, Math.abs(x)), up = 1.05 * sm(-3, 2, d) + 2.6 * sm(8, 40, d) + (11 + 5 * S(x * 0.06 + 2)) * sm(35, 105, d) * (0.65 + 0.35 * S(x * 0.045 + 1)); return (up + 0.35 * S(x * 0.21) * S(z * 0.17) * sm(6, 20, d)) * side - 0.6 + (d > 150 ? -(d - 150) * 0.3 : 0); };
