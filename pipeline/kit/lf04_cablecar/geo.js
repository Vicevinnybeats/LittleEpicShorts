// Shapes shared by the world builder and the shot plan. One set "mt" = mountain with the cable line (x axis, uphill = +x); "vil" = the white plain over the village; "und" = the village under the snow.
export const O = { mt: [0, 0, 0], vil: [6000, 0, 0], und: [0, 0, 6000] };
const S = Math.sin, C = Math.cos, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), sm = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
export const wob = (x, z, k = 1) => 0.5 * S(x * 0.31 * k + 1.3) * C(z * 0.27 * k) + 0.27 * S(x * 0.73 * k + z * 0.51 * k) + 0.12 * S(x * 1.7 * k - z * 1.3 * k + 2);
export const SL = 0.18, CF = 40, BX = -90, BF = CF + SL * BX, CAB = 4.6;          // slope of the line, floor of the food cabin over the ground, Otto's cabin, cable over the floor
export const cableY = (x) => CF + CAB + SL * x;
export const HW = 1.8, HD = 1.25, HH = 2.4;                                          // half width, half depth, height of a cabin
export const groundY = (x, z) => SL * x + 1.6 * wob(x * 0.22, z * 0.22) * sm((Math.abs(z) - 5) / 14) + (z < -34 ? (-34 - z) * 0.42 : 0) + (z > 40 ? (z - 40) * -0.05 : 0);
export const snowY = (x, z, lvl) => groundY(x, z) + CF - lvl;                       // lvl = metres from the cabin floor down to the snow
export const POLES = [9, 78, 150, 224, -128, -200, -272, -344];
export const vilY = (x, z) => 0.22 * wob(x * 0.35, z * 0.35) + (Math.hypot(x, z) > 70 ? (Math.hypot(x, z) - 70) * 0.02 : 0);
// chimneys of the village over the snow: x, z, size (first = the one next to his boot)
export const CHIM = [[0.75, 0.35, 0.55], [-5.5, -9, 1], [4.5, -13, 1.1], [-13, -17, 1], [12, -21, 1.1], [-2, -25, 1], [-22, -28, 1.2], [21, -33, 1], [7, -37, 1.1], [-12, -40, 1], [-34, -44, 1.2], [33, -47, 1.1], [-4, -52, 1], [17, -58, 1.2], [-25, -60, 1.1], [44, -64, 1], [-46, -66, 1.2], [3, -72, 1.1], [28, -78, 1], [-15, -82, 1.2], [56, -84, 1.1], [-60, -88, 1], [14, -92, 1.2], [-36, -96, 1]];
export const DOOR = [2.6, 1.0];                                                       // the trap door in the snow
// metres left on a day (script): 1 = 40 ... 90 = 0
const T = [[1, 40], [1.5, 39], [4, 38], [9, 36], [15, 33], [16, 32.7], [25, 30], [41, 23], [60, 15], [70, 11], [80, 7], [90, 0], [92, -1.9], [94, -4.25], [100, -4.25]];
export const LV = (d) => { for (let i = 1; i < T.length; i++) if (d <= T[i][0]) { const [a, p] = T[i - 1], [b, q] = T[i]; return p + (q - p) * clamp((d - a) / (b - a)); } return -4.25; };
