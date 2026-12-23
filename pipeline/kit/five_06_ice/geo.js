// Number 6 "The ice": the lie of the land, shared by the world (main.js) and the shot plan (story.js, runs in node).
// The lake is an ellipse; the shore of the story is at x = 0, z = 0; the ice (y = 0) is at z > 0, the snow, the trees and the tractor at z < 0.
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const H = (i) => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };
export const LAKE = { x: 0, z: 38, rx: 46, rz: 38 };
// metres from the shore line (> 0 = on land)
export const inland = (x, z) => { const a = (x - LAKE.x) / LAKE.rx, b = (z - LAKE.z) / LAKE.rz, r = Math.hypot(a, b); return (r - 1) * 40 + 0.22 * Math.sin(x * 1.3) + 0.12 * Math.sin(x * 3.1 + 1); };
export const groundY = (x, z) => { const d = inland(x, z); if (d < -1.2) return -0.5; const lane = sm(2, 5, Math.abs(x)); return -0.28 + 0.62 * sm(-1.1, 1.3, d) + 0.04 * Math.max(0, d) + 0.16 * lane * sm(1.5, 6, d) * (Math.sin(x * 0.6 + z * 0.35) + Math.cos(z * 0.5 - x * 0.2)) + 13 * sm(45, 170, d) * (0.6 + 0.4 * Math.sin(x * 0.02 + 1)); };
export const floorY = (x, z) => Math.max(0, groundY(x, z));
export const slope = (z, x = 0) => Math.atan((floorY(x, z - 0.3) - floorY(x, z + 0.3)) / 0.6);
// ---- the web of cracks round the place where they stand ----
export const C = [0, 14];
export const RINGS = [0, 1.0, 2.2, 3.7, 5.4, 7.4, 9.7, 12.6, 16];
const nSp = (j) => (j < 1 ? 1 : j < 4 ? 11 : 22), jit = (a, k) => (H(a * 7.7 + k * 3.1) - 0.5);
const vert = (j, i) => { if (!j) return [C[0], C[1]]; const n = 22, k = ((i % n) + n) % n, a = (k + 0.62 * jit(j, k)) / n * 6.2832 + 0.12, r = RINGS[j] + (j < RINGS.length - 1 ? 0.55 * jit(j + 20, k) * (RINGS[j] - RINGS[j - 1]) : 0); return [C[0] + r * Math.cos(a), C[1] + r * Math.sin(a)]; };
// plates: { p: polygon [x, z], c: centre, r: mean distance from C, s: size }
export const PLATES = (() => { const L = []; for (let j = 1; j < RINGS.length; j++) { const n = nSp(j), st = 22 / n; for (let q = 0; q < n; q++) { const i0 = q * st, i1 = i0 + st, p = [];
  if (j === 1) p.push(vert(0, 0)); else for (let i = i0; i <= i1; i++) p.push(vert(j - 1, i)); for (let i = i1; i >= i0; i--) p.push(vert(j, i));
  const c = [0, 1].map((k) => p.reduce((s, v) => s + v[k], 0) / p.length); L.push({ p, c, r: Math.hypot(c[0] - C[0], c[1] - C[1]), s: p.reduce((s, v) => s + Math.hypot(v[0] - c[0], v[1] - c[1]), 0) / p.length, j, q }); } } return L; })();
export const RIM = Array.from({ length: 22 }, (_, i) => vert(RINGS.length - 1, i));
// ---- trees: x, y, z, height, seed. A lane 2.6 m wide on both sides of x = 0 stays free for the tractor ----
export const TREES = (() => { const L = []; for (let i = 0; i < 520; i++) { const a = H(i + 5) * 6.2832, d = 3.2 + 46 * H(i + 55) ** 1.5, r = 1 + d / 40, x = LAKE.rx * r * Math.cos(a), z = LAKE.z + LAKE.rz * r * Math.sin(a); if (Math.abs(x) < 3.6 && z < 0) continue; const h = 6 + 7 * H(i + 15) + d * 0.08; if (L.some((t) => Math.hypot(t[0] - x, t[2] - z) < 1.7)) continue; L.push([x, groundY(x, z) - 0.15, z, h, i]); }
  for (const [x, z, h] of [[-4.6, -4.6, 7.5], [4.9, -5.4, 8.5], [-7.4, -6.4, 9.5], [7.9, -4.2, 7.8], [-4.2, -10.5, 9.4], [4.3, -11.6, 9.8], [-10.5, -4, 8.2], [11.4, -6.5, 9.6], [-4.4, -16, 10.5], [4.5, -17, 11], [-4.1, -22.5, 11], [4.2, -23, 11.5], [-1.9, -37, 13], [1.6, -39, 13.5], [0.1, -42, 15], [-4.3, -30, 12], [4.4, -30, 12.5], [3.0, -35.5, 12], [-3.6, -35, 12.4]]) { for (let k = L.length - 1; k >= 0; k--) if (Math.hypot(L[k][0] - x, L[k][2] - z) < 1.9) L.splice(k, 1); L.push([x, groundY(x, z) - 0.15, z, h, L.length + 900]); } return L; })();
// ---- the tractor: its nose looks at the lake (+z); the rope hangs on the hook in front; the boy sits behind the wheel ----
export const TRAC = { hook: [0, 0.62, 1.86], seat: [0, 0.86, -0.42] };
