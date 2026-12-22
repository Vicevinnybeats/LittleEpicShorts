// Ground shapes, waves and boat motion shared by the world builder (browser) and the shot plan (node): feet, seats, swimmers and cameras sit on the same surface.
export const O = { sea: [0, 0, 0], shore: [6000, 0, 0], cliff: [-6000, 0, 0], top: [0, 0, 6000], crater: [6000, 0, 6000], isle: [-6000, 0, 6000], harb: [0, 0, -6000], rooms: [6000, 0, -6000], under: [-6000, 0, -6000] };
const S = Math.sin, C = Math.cos, cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), sm = (x) => { x = cl(x); return x * x * (3 - 2 * x); };
export const wob = (x, z, k = 1) => 0.5 * S(x * 0.31 * k + 1.3) * C(z * 0.27 * k) + 0.27 * S(x * 0.73 * k + z * 0.51 * k) + 0.12 * S(x * 1.7 * k - z * 1.3 * k + 2);
// ---- waves: [dirx, dirz, wavelength, height share, speed]; crests sharper than troughs. Same numbers go into the shader (world.part.js) ----
export const WV = [[0.94, 0.34, 27, 0.5, 1.0], [0.8, -0.6, 15.5, 0.27, 1.05], [0.5, 0.86, 9.3, 0.15, 1.1], [-0.3, 0.95, 5.1, 0.08, 1.2]];
export const waveY = (x, z, t, amp) => { let h = 0; for (const [dx, dz, l, a, v] of WV) { const k = 6.2832 / l, p = (x * dx + z * dz) * k - t * v * Math.sqrt(9.8 * k) * 0.8; h += a * (2 * Math.pow(0.5 + 0.5 * S(p), 1.6) - 0.8); } return h * amp; };
/** boat frame on the waves: origin, axes (x forward, y up, z starboard), from four samples of the sea */
export const boatF = (t, amp, b = {}) => { const { x = 0, z = 0, ry = 0, L = 2.6, hw = 0.9, k = 0.8, s = 1, dy = 0, tilt = 0, heel = 0 } = b, c = C(ry), q = S(ry), f = [c, 0, -q], r = [q, 0, c], w = (a, d) => waveY(x + f[0] * a * s + r[0] * d * s, z + f[2] * a * s + r[2] * d * s, t, amp);
  const yb = w(L, 0), ys = w(-L, 0), yp = w(0, -hw), yr = w(0, hw), pit = Math.atan2(yb - ys, 2 * L * s) * k + tilt, rol = Math.atan2(yr - yp, 2 * hw * s) * k * 0.7 + heel, y = (yb + ys + yp + yr) / 4 + dy;
  const X = [f[0] * C(pit), S(pit), f[2] * C(pit)], Z0 = [r[0] * C(rol), S(rol), r[2] * C(rol)]; let Y = [Z0[1] * X[2] - Z0[2] * X[1], Z0[2] * X[0] - Z0[0] * X[2], Z0[0] * X[1] - Z0[1] * X[0]]; const n = Math.hypot(...Y); Y = Y.map((v) => v / n); const Z = [X[1] * Y[2] - X[2] * Y[1], X[2] * Y[0] - X[0] * Y[2], X[0] * Y[1] - X[1] * Y[0]];
  return { o: [x, y, z], X, Y, Z, s, pt: (p) => [0, 1, 2].map((i) => [x, y, z][i] + (X[i] * p[0] + Y[i] * p[1] + Z[i] * p[2]) * s) }; };
// ---- the open boat (7.3 m, two pointed ends): half width, rim and keel along its length ----
export const BL = 3.65, bhw = (x) => 1.06 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(x) / BL, 2.7)), 0.8), brim = (x) => 0.56 + 0.42 * Math.pow(Math.abs(x) / BL, 2.3), bkeel = (x) => -0.46 + 0.4 * Math.pow(Math.abs(x) / BL, 4), FLOOR = 0.02, SEAT = 0.38;
// ---- shore: black rocks under the cliff; the sea begins near z = 3.4, the cliff foot at z = -9 ----
export const shoreLine = (x) => 3.4 + 0.7 * S(x * 0.33) + 0.35 * S(x * 0.9 + 1);
export const shoreY = (x, z) => { const d = z - shoreLine(x); return (d > 0 ? -0.24 * d - 0.02 * d * d : 0.16 * Math.min(-d, 4) + 0.02 * Math.max(0, -d - 4)) + 0.1 * wob(x * 1.7, z * 1.7) + (z < -7 ? (-7 - z) * 0.5 : 0) + 0.02; };
export const SHW = (x, h) => -9.6 - h * 0.16 + 1.1 * S(x * 0.21 + h * 0.07) + 0.6 * S(h * 0.35 + x * 0.12) + 0.5 * Math.abs(S(x * 0.8 + h * 0.05));
// ---- climbing wall over the sea: point for (x, height h); the grass starts at TOPH ----
export const TOPH = 60, wallZ = (x, h) => -h * 0.2 + 0.8 * S(x * 0.24 + h * 0.13) + 0.45 * S(h * 0.33 + x * 0.1) + 0.28 * Math.abs(S(x * 0.9 + h * 0.21));
export const LEDGE = [[0, 40], [5.5, 43.5], [-6, 37], [11, 38.5]];   // ledges with nests (x, h)
// ---- headland: grass on top (y about 0), the edge at z = topE(x), the sea 58 below; inland rises to the ridge ----
export const SEAT_ROCK = [0, 0.62, -1.7], topE = (x) => -3.9 + 0.5 * S(x * 0.4) + 0.25 * S(x * 1.1 + 2), topY = (x, z) => { const e = topE(x); if (z < e) return -58; return 0.14 * wob(x * 1.1, z * 1.1) + (z > 7 ? Math.pow(z - 7, 1.25) * 0.24 : 0) - 0.25 * sm((e + 1.1 - z) / 1.1); };
// ---- crater: flat green floor (r < 32), walls up to the rim ----
const craterY0 = (x, z) => { const r = Math.hypot(x, z), a = Math.atan2(z, x), R0 = 34 + 3 * S(a * 3 + 1) + 2 * S(a * 7), k = Math.max(0, r - R0), H = 31 + 5 * S(a * 2 + 0.6) + 2.4 * S(a * 5 + 2) + 1.2 * S(a * 11); const up = H * sm(k / 30); return 0.12 * wob(x, z) * sm((r - 3) / 5) + up + (k > 0 ? 0.8 * S(k * 0.55 + a * 3) * sm(k / 6) * sm((36 - k) / 8) : 0) - (k > 30 ? (k - 30) * 0.5 : 0); };
// a flat shelf on the rim where the boys come over the edge and see the garden; the slope below it is clear
export const craterY = (x, z) => { const y = craterY0(x, z), ax = Math.abs(x), k = z > 50 ? sm((13 - ax) / 6) : 0; if (!k) return y; const shelf = z > 56 ? 26 + 0.1 * S(x * 2 + z) - Math.max(0, z - 63) * 0.9 : 26 - (56 - z) * 1.55; return y + (shelf - y) * k * sm((z - 50) / 3); };
export const RIM = (() => { let b = [0, -9]; for (let r = 50; r < 80; r += 0.5) { const y = craterY(0, r); if (y > b[1]) b = [r, y]; } return b; })();   // [z, y] of the rim straight behind the camera side
// ---- the whole island as a model: radius about 100 ----
export const isleR = (a) => 96 + 13 * S(a * 2 + 0.4) + 7 * S(a * 3 + 2) + 4 * S(a * 7) + 2 * S(a * 13 + 1);
export const isleY = (x, z) => { const r = Math.hypot(x, z), a = Math.atan2(z, x), R = isleR(a), d = R - r; if (d < -2) return -6; const c = 33 * sm((d + 1) / 9), t = c + 0.24 * Math.max(0, Math.min(d - 9, 34)) + 1.8 * wob(x * 0.4, z * 0.4) * sm(d / 14), cr = Math.hypot(x - 10, z + 6), bowl = sm((40 - cr) / 20); return t + 15 * sm((d - 6) / 26) * sm(0.5 + (x * 0.7 - z * 0.7) / 90) + 5 * sm(d / 16) * S(a * 3 + 1.2) - 30 * bowl + (cr > 34 && cr < 60 ? 6 * sm(1 - Math.abs(cr - 46) / 13) : 0) - (d < 0 ? 2 : 0); };
// ---- harbour town / home beach: sand, water from z = 5; the jetty along x = 16 ----
export const harbY = (x, z) => { const d = z - 5.2 - 0.5 * S(x * 0.3); return d > 0 ? -0.16 * d : 0.05 * Math.min(-d, 9) + 0.05 * wob(x, z); };
export const JET = 0.82;
