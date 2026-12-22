// Shapes shared by the world builder and the shot plan: sets, ground heights, the flying rig (plate + ropes + balloon) and the cloth.
export const O = { sky: [0, 0, 0], clear: [4000, 0, 0], wood: [-4000, 0, 0], border: [0, 0, 4000], town: [4000, 0, 4000], rooms: [-4000, 0, 4000], land: [0, 0, -4000] };
const S = Math.sin, C = Math.cos, D = Math.PI / 180, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), sm = (x) => { x = clamp(x); return x * x * (3 - 2 * x); }, lerp = (a, b, t) => a + (b - a) * t;
export const wob = (x, z, k = 1) => 0.5 * S(x * 0.31 * k + 1.3) * C(z * 0.27 * k) + 0.27 * S(x * 0.73 * k + z * 0.51 * k) + 0.12 * S(x * 1.7 * k - z * 1.3 * k + 2);
export const clearY = (x, z) => 0.22 * wob(x * 0.5, z * 0.5) * sm((Math.hypot(x, z) - 3) / 6) + 0.02 * Math.max(0, Math.hypot(x, z) - 16);
export const woodY = (x, z) => 0.35 * wob(x * 0.5, z * 0.5) + (z < -10 ? (-10 - z) * 0.05 : 0);
export const borderY = (x, z) => 0.16 * wob(x * 0.5, z * 0.5) * sm((Math.abs(z + 6) - 5) / 4) + (z < -22 ? (-22 - z) * 0.06 : 0);
export const landY = (x, z) => 0.25 * wob(x * 0.35, z * 0.35) * sm((Math.abs(z - 0.5) - 3) / 5) + (z < -30 ? (-30 - z) * 0.05 : 0);
// ---- the rig: T = { p: [x,y,z], rz, yaw } (degrees); local point -> set point ----
export const PLATE = 0.76, POST = 0.95, BURN = 2.12, MOUTH = 4.1, RM = 1.15;
export const rigPt = (T, q) => { const a = (T.yaw || 0) * D, c = C(a), s = S(a), z = (T.rz || 0) * D, cz = C(z), sz = S(z), x1 = q[0] * cz - q[1] * sz, y1 = q[0] * sz + q[1] * cz; return [T.p[0] + x1 * c + q[2] * s, T.p[1] + y1, T.p[2] - x1 * s + q[2] * c]; };
// ---- the cloth: B = { n: 1|2|3, f: filled 0..1, wet, soft, open (torn cap), hang } ; u = around, v = mouth .. top ----
export const SIZE = { 1: [13, 4.6], 2: [17, 6.4], 3: [23.5, 8.6] };
const PR = [[0, 0.135], [0.05, 0.2], [0.12, 0.33], [0.22, 0.52], [0.34, 0.72], [0.46, 0.88], [0.57, 0.975], [0.67, 1], [0.76, 0.96], [0.84, 0.84], [0.91, 0.64], [0.96, 0.42], [0.99, 0.2], [1, 0.085]];
const cr = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - 3 * c + d - a) * t * t * t);
// profile sampled along the cloth: s 0..1 -> [height, radius]
export const prof = (s) => { const q = s * (PR.length - 1), i = Math.min(PR.length - 2, Math.floor(q)), t = q - i, g = (k) => PR[clamp(k, 0, PR.length - 1)]; return [cr(g(i - 1)[0], g(i)[0], g(i + 1)[0], g(i + 2)[0], t), cr(g(i - 1)[1], g(i)[1], g(i + 1)[1], g(i + 2)[1], t)]; };
export const envP = (B, u, s, t, P0) => { const [H, R] = SIZE[B.n], f = B.f ?? 1, [hh, rr] = P0 || prof(s), th = u * 6.28319, up = sm((f - 0.45) / 0.5), full = sm(f / 0.75), a = (1 - up) * 86 * D;
  const gore = 0.965 + 0.05 * Math.abs(S(th * 12)), soft = B.soft || 0, wet = B.wet || 0;
  let r = rr * R * gore * lerp(0.62, 1, full); r *= 1 + 0.018 * S(th * 2 + t * 1.3 + hh * 5) + 0.012 * S(th * 5 - t * 2.1 + hh * 11);
  r *= 1 - (0.3 * soft * (1 - hh) + 0.14 * wet) * (0.5 + 0.5 * S(th * 6 + 1.3 * S(hh * 7 + t * 1.7)));
  let h = hh * H * (1 - 0.05 * wet - 0.03 * soft); if (B.dome) h += 0;
  const flat = full * 0.97 + 0.03, wav = (1 - f) * (0.5 * S(th * 2 + hh * 9 - t * 4.2) + 0.3 * S(th * 5 - hh * 14 + t * 5.5)) * (0.3 + hh) * (B.air ?? 1);
  const rx = r * C(th), rz = r * S(th) * lerp(1.25, 1, up), my = lerp(0.35 + 0.75 * full, MOUTH, up), mx = lerp(1.5, 0, up);
  const px = rx * lerp(flat, 1, up) + wav * 0.7;          // the "vertical" radius while it lies on the ground
  let x = mx + S(a) * h + C(a) * px, y = my + C(a) * h - S(a) * -px, z = rz + wav * 0.4;
  if (up < 1) { const gr = 0.06 + 0.1 * (1 + S(th * 9 + hh * 23)) * (1 - full) + 0.16 * (1 + S(hh * 31 + th * 3)) * (1 - full) - (B.gy || 0); if (y < gr) y = gr; }
  if (up >= 1 && soft) x += soft * 0.4 * hh * S(t * 1.1 + hh * 3);
  return [x, y, z]; };
// ---- home side of the rooms: x offsets of the interiors ----
export const RX = { attic: 0, cellar: 40, shop: 80, kitchen: 120, office: 160, museum: 200, old: 240, cell: 280 };
export const LX = { bush: 0, field: 0, pole: 70, barn: 140, road: 210 };
export const TX = { home: 0, shop: 60, dept: 120, stop: 180 };
