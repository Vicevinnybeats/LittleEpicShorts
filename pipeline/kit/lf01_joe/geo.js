// Ground shapes shared by the world builder and the shot plan: feet, seats and ropes sit on the same surface the camera sees.
export const O = { slope: [0, 0, 0], ridge: [4000, 0, 0], wall: [-4000, 0, 0], crev: [0, 0, 4000], glac: [4000, 0, 4000], mor: [-4000, 0, 4000], camp: [0, 0, -4000], home: [4000, 0, -4000] };
const S = Math.sin, C = Math.cos, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), sm = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
export const wob = (x, z, k = 1) => 0.5 * S(x * 0.31 * k + 1.3) * C(z * 0.27 * k) + 0.27 * S(x * 0.73 * k + z * 0.51 * k) + 0.12 * S(x * 1.7 * k - z * 1.3 * k + 2);
// ---- storm slope: downhill = +z, 33 deg, ends in an ice cliff at z = EDGE; the glacier with the crevasse lies 27 m below ----
export const EDGE = 17, TAN = 0.66, LOW = -38.5;
export const edgeZ = (x) => EDGE + 0.55 * S(x * 0.35) + 0.3 * S(x * 0.9 + 1);
export const slopeY = (x, z) => { const z1 = Math.min(z, EDGE); return -TAN * z1 + 0.34 * wob(x, z1) * sm((Math.abs(x) + Math.abs(z1 - 9) - 1.5) / 6) + 0.002 * x * x; };
export const EDGE_Y = -TAN * EDGE;
// ---- ridge: runs along x, drops on both sides; summit at x = -26; the ice step at x = STEP, ledge below ----
export const STEP = 12, STEP_H = 6.2;
export const crest = (x) => { const top = x < 0 ? 7.6 * sm(-x / 22) + 0.25 * S(x * 0.9) * sm(-x / 6) : 0.1 * S(x * 0.8); return x < STEP ? top - (x < -27 ? (-27 - x) * 0.55 : 0) : -STEP_H - 0.1 * (x - STEP); };
export const ridgeY = (x, z) => { const w = x < STEP ? 1.3 : 3.4, a = Math.max(0, Math.abs(z) - w); return crest(x) - 0.05 * z * z * (x < STEP ? 1 : 0.2) - a * 1.15 - 0.012 * a * a + 0.12 * wob(x, z) * clamp(a); };
// ---- west face: a wall that leans back; point on the wall for (x, height h) ----
export const WALLK = 0.34;
export const wallZ = (x, h) => -h * WALLK + 0.9 * S(x * 0.22 + h * 0.13) + 0.5 * S(h * 0.31 + x * 0.1) + 0.25 * S(x * 0.9 + h * 0.7);
// ---- crevasse: along x; back wall near z = -3; snow bridge at x 0, y 0; floor (x < 12), then a slope up to the sun hole ----
export const HOLE_Y = 15, FLOOR = -19, SUN = [46, 9, 0];
export const crevFloor = (x) => x < 12 ? FLOOR + 0.12 * S(x) : FLOOR + (x - 12) * (SUN[1] - 1.6 - FLOOR) / (SUN[0] - 12) + 0.12 * S(x * 0.8);
export const bridgeY = (x) => 0.08 * S(x * 1.3) - 0.03 * Math.max(x, -4) ** 2 + 5 * sm((-4 - x) / 9) + 1.1 * Math.max(0, -9.5 - x);   // left: a snow bank that fills the crevasse; right: the broken edge
export const bridgeE = (z) => 5.15 + 0.4 * S(z * 1.7) + 0.22 * S(z * 4.1);
export const HC = [0, 500, 0];   // the hole in the snow seen from above has its own patch of glacier, high over the slope set
// ---- glacier: snow plain, crawl direction +x; moraine: rocks; camp: valley floor ----
export const glacY = (x, z) => 0.3 * wob(x * 0.6, z * 0.6) + (z < -14 ? (-14 - z) * 0.05 : 0);
export const morY = (x, z) => 0.38 * wob(x * 0.8, z * 0.8) + (z < -9 ? (-9 - z) * 0.32 : 0);
export const campY = (x, z) => 0.1 * wob(x * 0.5, z * 0.5) + (z < -16 ? (-16 - z) * 0.12 : 0);
