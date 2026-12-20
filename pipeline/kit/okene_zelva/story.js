// Day 5 — Harrison Okene (true story). Timed to the emotional voice (94.4 s, 30 fps, 2832 frames). Times from words.json.
import { M, camFromKeys, idle, blinkAt, walk, q, clamp, lerp, lerp3, ramp } from './motion.js';
export const FPS = 30, TOTAL = 2832;
export const SB = [-400, -35, 0], SH = [300, 0, 0], GA = [1000, 200, 0], BA = [1030, 200, 0], FL = [1060, 200, 0];
const off = (O) => (x, y, z) => [O[0] + x, O[1] + y, O[2] + z];
const s = off(SB), h = off(SH), g = off(GA), b = off(BA), l = off(FL);
const F = (t) => Math.round(t * 30);

export const SHOTS = [
  ['hook', 0, 'abyss'], ['days', 2.1, 'deep'], ['alive', 3.7, 'rise'], ['name', 5.6, 'galley'], ['cook', 6.9, 'dawn'], ['coast', 8.3, 'dawn'],
  ['date', 10.4, 'galley'], ['storm', 12.0, 'night'], ['bath', 14.4, 'bath'], ['flip', 16.0, 'night'], ['sink', 17.5, 'deepDark'], ['rush', 21.6, 'abyss'],
  ['dark', 22.9, 'abyss'], ['cabin', 26.8, 'abyss'], ['pocket', 28.5, 'abyss'], ['high', 32.6, 'abyss'], ['head', 35.6, 'abyss'], ['cold', 39.0, 'abyss'],
  ['alone', 40.95, 'deepDark'], ['hours', 42.2, 'abyss'], ['nobody', 44.0, 'grey'], ['listen', 46.2, 'abyss'], ['dayone', 49.15, 'deep'], ['light', 51.8, 'abyss'],
  ['divers', 53.8, 'deep'], ['expect', 56.7, 'deepDark'], ['reach', 59.3, 'abyss'], ['alivecry', 63.6, 'abyss'], ['sixty', 64.9, 'abyss'], ['only', 67.4, 'deepDark'],
  ['kill', 69.0, 'abyss'], ['helmet', 72.0, 'abyss'], ['up', 74.0, 'rise'], ['chamber', 76.4, 'day'], ['twist', 82.6, 'day'], ['later', 83.8, 'day'],
  ['diver', 85.6, 'day'], ['ask', 87.9, 'shallow'], ['end', 91.3, 'golden'],
].map(([id, t, light], i, A) => ({ id, a: F(t), b: i + 1 < A.length ? F(A[i + 1][1]) - 1 : TOTAL - 1, light }));
export const shotAt = (f) => SHOTS.find((S) => f >= S.a && f <= S.b) || SHOTS[SHOTS.length - 1];
const SA = Object.fromEntries(SHOTS.map((S) => [S.id, S]));

// ---------- lights ----------
const base = { az: 140, el: 46, sky: '#c4d6f2', ground: '#8a8262', hemi: 1.15, sun: '#fff1dc', sunI: 2.5, fog: '#cadcf0', fogNear: 70, fogFar: 900,
  skyTop: '#3f80d4', skyHor: '#c3daf2', sat: 1.1, waterDeep: '#2c6c8c', waterShal: '#5aaec4', glint: '#effaff', vig: 0.2, shadowExt: 18, tint: '#ffffff' };
export const LIGHTS = {
  day: { ...base, az: 120, el: 30, hemi: 1.1, sky: '#8fa6d8', ground: '#7a5a50', sun: '#ffc896', sunI: 2.5, shadowExt: 22, fog: '#e6bfa8', skyTop: '#3d5fae', skyHor: '#f0c6a6', waterDeep: '#284f86', waterShal: '#4f8fb8', sat: 1.14, tint: '#fff4ea' },
  grey: { ...base, sky: '#b8c4d2', ground: '#606a70', hemi: 1.25, sun: '#e8eef4', sunI: 1.2, fog: '#aab6c4', fogNear: 40, fogFar: 520, skyTop: '#8a98ac', skyHor: '#c6d0da', waterDeep: '#3a5a6e', waterShal: '#6d8fa0', sat: 1.0, tint: '#eef2f6' },
  dawn: { ...base, az: 95, el: 4, sky: '#8f9cc8', ground: '#3a3650', hemi: 1.05, sun: '#ffb487', sunI: 1.5, fog: '#8f8fb0', fogNear: 60, fogFar: 700, skyTop: '#2a3466', skyHor: '#e59c8a', sunDisc: '#ffd6a8', sunSize: 0.002,
    waterDeep: '#22405e', waterShal: '#5a6f96', glint: '#ffd2b8', sat: 1.08, vig: 0.28, tint: '#e6e2f2' },
  night: { ...base, az: 200, el: 38, sky: '#7f90c0', ground: '#1e2436', hemi: 1.0, sun: '#a8bcff', sunI: 0.9, fog: '#3d4a6a', fogNear: 25, fogFar: 300, skyTop: '#121a34', skyHor: '#46557a',
    waterDeep: '#122438', waterShal: '#2f4d6a', glint: '#b8cce0', sat: 1.05, vig: 0.34, shadowExt: 26, tint: '#b8c6e6' },
  galley: { ...base, sky: '#fff0d8', ground: '#8a7a6a', hemi: 1.25, sunI: 0, fog: '#2a2a30', fogNear: 30, fogFar: 200, sat: 1.12, vig: 0.26, tint: '#fff4e4' },
  bath: { ...base, sky: '#f4f0e2', ground: '#7a8a8a', hemi: 1.2, sunI: 0, fog: '#2a2a30', fogNear: 30, fogFar: 200, sat: 1.08, vig: 0.3, tint: '#fbf6ea' },
  deep: { ...base, az: 120, el: 75, sky: '#9fe8f0', ground: '#2a4a50', hemi: 1.05, sun: '#d8fbff', sunI: 1.4, fog: '#1f7480', fogNear: 4, fogFar: 60, skyTop: '#1d6f7c', skyHor: '#1f7480',
    under: '#8fdbe4', sat: 1.05, vig: 0.32, tint: '#cfeef2' },
  deepDark: { ...base, az: 120, el: 75, sky: '#6fa8c0', ground: '#14262e', hemi: 0.95, sun: '#a8d8ff', sunI: 0.9, fog: '#0e3442', fogNear: 3, fogFar: 62, skyTop: '#0b2a36', skyHor: '#0e3442',
    under: '#3f8fa0', sat: 1.0, vig: 0.42, tint: '#9fbfd0' },
  rise: { ...base, az: 120, el: 80, sky: '#b8f4f8', ground: '#2a5a60', hemi: 1.15, sun: '#effeff', sunI: 1.6, fog: '#2f97a2', fogNear: 4, fogFar: 70, skyTop: '#3fb0bc', skyHor: '#2f97a2',
    under: '#c8f6fa', sat: 1.06, vig: 0.26, tint: '#e2f6f8' },
  shallow: { ...base, az: 120, el: 80, sky: '#c8fbff', ground: '#4f8a80', hemi: 1.3, sun: '#ffffff', sunI: 2.0, fog: '#38b4c0', fogNear: 6, fogFar: 80, skyTop: '#4fc4cf', skyHor: '#38b4c0',
    under: '#d8fbff', sat: 1.12, vig: 0.22, tint: '#f2feff' },
  abyss: { ...base, sky: '#6f8fb8', ground: '#0c1a24', hemi: 0.74, sunI: 0, fog: '#08141c', fogNear: 5, fogFar: 22, skyTop: '#05090f', skyHor: '#0a1420', sat: 1.0, vig: 0.46, tint: '#9fb4d6' },
  golden: { ...base, az: 20, el: 7, sky: '#9a90c8', ground: '#6a4c40', hemi: 1.05, sun: '#ffb46c', sunI: 2.6, fog: '#f0b88c', fogNear: 60, fogFar: 760, skyTop: '#6f6eb0', skyHor: '#ffc27e', sunDisc: '#fff0c8', sunSize: 0.0035,
    sat: 1.12, gain: '#fff2e2', waterDeep: '#3d5a86', waterShal: '#d99a6e', glint: '#ffe2a8', vig: 0.26, tint: '#ffe8d4' },
};
export const lightFor = (S, f) => {
  let L = { ...LIGHTS[S.light] };
  if (S.id === 'dayone') { const k = 0.5 + 0.5 * Math.cos((f - S.a) / 26 * Math.PI); L = { ...L, hemi: lerp(0.45, 1.1, k), sunI: lerp(0.1, 1.5, k), fog: k > 0.5 ? L.fog : '#0e3442', tint: k > 0.5 ? L.tint : '#8fb0c4' }; }
  if (S.id === 'end' && camAt(f).pos[1] < 0) L = { ...LIGHTS.deep, fog: '#1a5f74', fogFar: 40 };
  if (S.id === 'cold' && f > F(40.0)) L.hemi = 0.45;
  return L;
};

// ---------- cameras ----------
const K = (f, pos, look, fov, extra = {}) => ({ f, pos, look, fov, ...extra });
const CAMS = {
  hook: [K(0, l(2.3, 1.5, 1.2), l(2.2, 1.42, 0.2), 34), K(62, l(0.7, 2.05, 3.1), l(2.4, 1.5, 0), 46)],
  days: [K(63, s(-15, 3, 16), s(1, 3, 0), 42), K(110, s(-7, 5.5, 18), s(1, 3.5, 0), 39)],
  alive: [K(111, s(8.8, 21, 9), s(6, 24.5, 4), 44), K(167, s(8.5, 27, 8.6), s(6, 31.5, 4), 42)],
  name: [K(168, g(-0.2, 1.6, 1.7), g(-1.3, 1.25, -1.5), 42), K(206, g(-0.3, 1.5, 0.7), g(-1.3, 1.35, -1.5), 35)],
  cook: [K(207, [15, 3.5, 15], [1, 3, 0], 40), K(248, [21, 6, 10], [0, 3, 0], 45)],
  coast: [K(249, [28, 12, 38], [0, 2, -60], 44), K(311, [8, 21, 46], [0, 0, -140], 48)],
  date: [K(312, g(2.95, 1.42, -1.55), g(3.2, 1.36, -2.43), 32), K(334, g(2.8, 1.46, -1.35), g(3.15, 1.37, -2.43), 33), K(359, g(1.6, 1.6, -0.3), g(0.3, 1.7, -2.43), 42)],
  storm: [K(360, [-16, 2.4, 14], [0, 2.5, 0], 42), K(396, [-7, 3.4, 17], [1, 3, 0], 40), K(431, [7, 3.0, 18], [1, 3.2, 0], 41)],
  bath: [K(432, b(-0.7, 1.55, 1.25), b(0.3, 1.35, -0.8), 48), K(479, b(0.15, 1.45, 0.7), b(0.3, 1.4, -0.8), 40)],
  flip: [K(480, [6, 4.5, 30], [0, 2, 0], 38), K(524, [-6, 3.2, 27], [0, 0.4, 0], 44)],
  sink: [K(525, s(-12, 30, 19), s(1, 31, 0), 46), K(590, s(-10, 16, 19), s(1, 15, 0), 44), K(647, s(-15, 3.5, 17), s(1, 4, 0), 43)],
  rush: [K(648, l(-1.2, 1.6, 0.4), l(-4.5, 1.15, 0), 52), K(686, l(-1.9, 1.4, 0.3), l(-4.6, 1.1, 0), 45)],
  dark: [K(687, l(-7.4, 1.75, 0.5), l(-4.6, 1.4, 0), 50), K(745, l(-0.6, 1.7, 0.5), l(-3, 1.3, -0.2), 44), K(803, l(1.6, 1.75, 0.6), l(-1, 1.35, -0.2), 46)],
  cabin: [K(804, l(2.7, 1.75, 1.5), l(0, 1.4, 0), 47), K(854, l(2.4, 1.8, 1.6), l(1.2, 1.5, 0), 42)],
  pocket: [K(855, l(1.8, 1.48, 1.4), l(2.2, 1.3, -0.5), 44), K(915, l(1.6, 1.6, 1.6), l(2.5, 2.5, -0.7), 52), K(977, l(1.2, 1.95, 1.9), l(2.4, 1.65, -0.2), 46)],
  high: [K(978, l(3.95, 1.95, 1.95), l(1.8, 1.9, -0.6), 50), K(1022, l(3.6, 1.42, 2.05), l(1.9, 1.85, -0.4), 48), K(1067, l(0.9, 1.5, 2.0), l(2.6, 1.8, -0.4), 48)],
  head: [K(1068, l(2.05, 1.5, 1.6), l(2.2, 1.45, -0.2), 44), K(1120, l(2.6, 1.52, 1.45), l(2.2, 1.45, -0.2), 40), K(1169, l(2.5, 1.75, 1.8), l(2.2, 1.45, -0.2), 46)],
  cold: [K(1170, l(2.45, 1.6, 1.8), l(2.2, 1.5, -0.2), 42), K(1199, l(2.35, 1.6, 1.65), l(2.2, 1.5, -0.2), 38), K(1228, l(1.0, 2.05, 2.4), l(2.4, 1.6, -0.6), 50)],
  alone: [K(1229, s(-30, 14, 40), s(1, 3, 0), 34), K(1265, s(-36, 19, 47), s(1, 3, 0), 32)],
  hours: [K(1266, l(3.2, 1.7, 1.6), l(2.2, 1.45, -0.2), 40), K(1325, l(1.3, 1.65, 1.5), l(2.2, 1.45, -0.2), 38)],
  nobody: [K(1326, [-30, 2.2, 24], [0, 0.6, 0], 44), K(1385, [-22, 4.5, 30], [4, 0.2, -10], 48)],
  listen: [K(1386, l(2.95, 1.6, 1.1), l(2.2, 1.5, -0.2), 34), K(1430, l(1.4, 1.65, 1.3), l(2.3, 1.5, -0.2), 36), K(1474, l(2.0, 2.1, 2.2), l(2.3, 1.5, -0.3), 44)],
  dayone: [K(1475, s(-12, 4, 14), s(1, 3, 0), 40), K(1553, s(-8, 5.5, 11), s(1, 3, 0), 37)],
  light: [K(1554, l(3.3, 1.7, 1.9), l(2.2, 1.5, -0.2), 44), K(1613, l(2.9, 1.6, 1.6), l(1.9, 1.45, -0.3), 40)],
  divers: [K(1614, s(9.5, 22, 9.5), s(6, 25, 4), 44), K(1700, s(9, 15, 8.5), s(6, 18, 4), 42)],
  expect: [K(1701, s(9, 3.2, 10), s(3, 3.5, 2.5), 42), K(1778, s(2, 4.2, 10), s(-2, 3.4, 2.6), 40)],
  reach: [K(1779, l(2.1, 1.62, 2.5), l(2.1, 1.5, -0.15), 46), K(1850, l(2.1, 1.58, 2.1), l(2.1, 1.48, -0.1), 42), K(1907, l(2.1, 1.55, 1.8), l(2.1, 1.45, -0.1), 38)],
  alivecry: [K(1908, l(1.6, 1.6, 1.6), l(1.75, 1.48, 0.1), 36), K(1946, l(1.9, 1.65, 2.2), l(2.1, 1.45, 0.0), 42)],
  sixty: [K(1947, l(3.95, 2.1, 2.1), l(1.9, 1.4, -0.2), 50), K(2021, l(3.0, 2.2, 2.3), l(1.9, 1.45, -0.2), 46)],
  only: [K(2022, s(-16, 6, 10), s(1, 3, 0), 38), K(2069, s(-18, 7.5, 5), s(1, 3, 0), 36)],
  kill: [K(2070, l(2.1, 1.6, 2.4), l(2.1, 1.5, -0.1), 42), K(2115, l(2.7, 1.5, 1.7), l(2.3, 1.45, -0.1), 40), K(2159, l(1.5, 1.7, 2.2), l(2.1, 1.5, -0.1), 42)],
  helmet: [K(2160, l(2.3, 1.55, 1.25), l(2.25, 1.5, -0.2), 38), K(2219, l(2.9, 1.7, 1.7), l(2.1, 1.55, -0.2), 44)],
  up: [K(2220, s(9, 14, 9), s(6, 17.5, 4), 44), K(2291, s(8.6, 28, 8.6), s(6, 32.5, 4), 42)],
  chamber: [K(2292, h(4, 6.6, 9), h(-2, 5.6, 1.8), 44), K(2360, h(0.4, 6.0, 6.9), h(-1.8, 5.75, 2.8), 34), K(2420, h(2.8, 5.8, 6.6), h(-0.6, 5.6, 2.6), 40), K(2477, h(8, 8.2, 11), h(-2, 5.5, 1), 46)],
  twist: [K(2478, h(8.0, 5.9, 4.2), h(7, 5.5, 0), 44), K(2513, h(7.25, 5.65, 1.8), h(7, 5.55, 0), 30, { ease: 'easeOut' })],
  later: [K(2514, h(-12.4, 6.4, 7.5), h(-18.5, 5.6, 0.6), 44), K(2567, h(-13.4, 6.1, 5.6), h(-19, 5.5, 0.4), 40)],
  diver: [K(2568, h(-15.8, 6.1, 9.2), h(-18, 5.6, 5.4), 36), K(2605, h(-14, 6.4, 10.8), h(-18, 5.4, 5.6), 42), K(2636, h(-12, 7, 15.5), h(-17.5, 2.6, 8.5), 50)],
  ask: [K(2637, s(-5, 6.6, 10.5), s(-3, 6.3, 6), 44), K(2690, s(1.5, 7, 10.5), s(3, 6.7, 6), 40), K(2738, s(7.5, 7.8, 10.8), s(7.5, 6.9, 6), 44)],
  end: [K(2739, [-36, 9, 34], [0, 1, -40], 46), K(2790, [-26, 3, 24], [0, -2, -10], 50), K(2831, [-20, -6, 18], [0, -14, 0], 54)],
};
const KICKS = [{ f: 470, a: 0.05 }, { f: 492, a: 0.07 }, { f: 506, a: 0.05 }, { f: 630, a: 0.06 }, { f: 652, a: 0.05 }, { f: 1852, a: 0.04 }, { f: 1910, a: 0.05 }];
export const camAt = (f) => {
  const S = shotAt(f), Kk = CAMS[S.id];
  const c = camFromKeys(Kk, f, { kicks: KICKS });
  // ship roll on the tug interiors + storm handheld
  if (S.light === 'galley') c.roll = (c.roll || 0) + 1.6 * Math.sin(f * 0.055);
  if (S.id === 'bath') c.roll = (c.roll || 0) + 2.6 * Math.sin(f * 0.07) + (f > 466 ? (f - 466) * 0.5 : 0);
  if (S.id === 'storm' || S.id === 'flip') { c.roll = (c.roll || 0) + 2.2 * Math.sin(f * 0.09); c.pos = [c.pos[0], c.pos[1] + 0.35 * Math.sin(f * 0.07), c.pos[2]]; }
  if (S.light === 'deep' || S.light === 'deepDark' || S.light === 'rise' || S.light === 'shallow') c.roll = (c.roll || 0) + 1.2 * Math.sin(f * 0.04);
  c.flash = f >= 2514 && f < 2522 ? (1 - (f - 2514) / 8) * 0.9 : f >= 1908 && f < 1912 ? 0.25 * (1 - (f - 1908) / 4) : 0;
  return c;
};

// ---------- lens ----------
const dist = (a, b2) => Math.hypot(a[0] - b2[0], a[1] - b2[1], a[2] - b2[2]);
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f), d = dist(C.pos, C.look);
  const strong = { hook: 12, name: 10, date: 11, bath: 9, head: 13, cold: 12, listen: 12, reach: 12, alivecry: 11, helmet: 10, twist: 12, chamber: 8, diver: 8, later: 7, pocket: 8, kill: 9, light: 7, cabin: 6, high: 6 };
  return { focus: d, cinf: strong[S.id] ?? 4, near: 1 };
};

// ---------- world state ----------
const WL = 1.35; // air pocket water level in the cabin (old ceiling 0, upside-down floor 2.6 → ~1.25 m of air)
export const worldAt = (f) => {
  const S = shotAt(f), t = f / 30, W = { amp: 0.35, wl: WL, clouds: true, bubbles: [], puffs: [], spray: [], swing: 0 };
  switch (S.light) { case 'night': W.amp = 1.5; W.rain = 1; W.clouds = false; break; case 'dawn': W.amp = 0.8; W.rain = 0.25; break; case 'grey': W.amp = 0.45; break; }
  W.tug = { roll: 0.06 * Math.sin(t * 1.1), pitch: 0.04 * Math.sin(t * 0.8), y: 0.15 * Math.sin(t * 1.3) };
  if (S.light === 'night') W.tug = { roll: 0.16 * Math.sin(t * 1.3), pitch: 0.09 * Math.sin(t * 0.9 + 1), y: 0.5 * Math.sin(t * 1.2) };
  if (S.light === 'galley' || S.light === 'bath') W.swing = 0.6;
  if (S.id === 'bath' && f > 466) W.bulbSwing = 2.2;
  if (S.id === 'flip') { const k = M.easeIn(ramp(f, 484, 518)); W.tug = { roll: lerp(0.15, Math.PI - 0.1, k), pitch: 0.05 * Math.sin(t), y: lerp(0, -1.6, k) + 0.3 * Math.sin(t * 1.2), lit: f < 500 };
    if (f >= 498) W.spray.push({ p: [0, 0, 2.5], k: clamp((f - 498) / 26), n: 90, r: 7, up: 9, s: 0.35, T: 1.3 }); }
  if (['nobody', 'end'].includes(S.id)) W.tug.vis = false;
  if (S.light === 'dawn' && f < 330) W.portLit = false;
  // sinking
  if (S.id === 'sink') { const k = M.smooth(ramp(f, 528, 630)); W.sinker = { y: lerp(SB[1] + 31, SB[1] + 4.6, k), roll: Math.PI - 0.1 + 0.25 * (1 - k) * Math.sin(t * 2), pitch: 0.06 * Math.sin(t * 1.5) * (1 - k), k };
    W.bubbles.push({ p: [SB[0] + 1, W.sinker.y + 1.5, SB[2]], n: 120, r: 0.12, rise: 4, spread: 7, h: 14, seed: 1 });
    if (f >= 628) W.spray.push({ p: s(1, 0.2, 3.5), k: clamp((f - 628) / 20), n: 70, r: 6, up: 2.5, s: 0.4, T: 0.6 }); }
  // seabed bubbles leaking from the wreck
  if (['days', 'alone', 'dayone', 'only', 'expect'].includes(S.id)) W.bubbles.push({ p: s(2, 6.4, 0.5), n: 24, r: 0.07, rise: 1.6, spread: 1.2, h: 10, seed: 2 });
  if (['divers', 'expect', 'up', 'alive'].includes(S.id)) W.downline = true;
  // flooded interior
  if (S.id === 'rush') { W.wl = lerp(0.3, 1.0, M.easeOut(ramp(f, 648, 686))); W.poolAmp = 0.12; W.spray.push({ p: l(-7.6, 1.6, 0), k: ((f - 648) % 14) / 14, n: 50, r: 1.2, up: 2, s: 0.12, T: 0.5 }); W.spray.push({ p: l(-7.6, 2.0, 0.3), k: ((f - 641) % 14) / 14, n: 50, r: 1.4, up: 1.5, s: 0.1, T: 0.5 }); }
  if (S.id === 'dark') { W.wl = 1.1; W.poolAmp = 0.06; }
  // faint cold light so the scene reads (story says total darkness: it stays very dim)
  const pocketShots = ['hook', 'rush', 'dark', 'cabin', 'pocket', 'high', 'head', 'cold', 'hours', 'listen', 'light', 'reach', 'alivecry', 'sixty', 'kill', 'helmet'];
  if (pocketShots.includes(S.id)) W.lamp = { pos: l(2.9, 2.4, 1.6), col: '#7fa6d8', i: S.id === 'dark' || S.id === 'rush' ? 0.7 : 1.4, d: 8 };
  if (S.id === 'dark') W.lamp.pos = l(-3 + (f - 687) / 116 * 3, 2.3, 0.6);
  if (S.id === 'rush') W.lamp.pos = l(-3, 2.3, 0.6);
  if (S.id === 'cold' && f > F(40.0)) W.lamp.i = 0.35;
  if (['hook', 'pocket', 'head', 'cold', 'hours'].includes(S.id)) W.puffs.push({ p: l(2.28, 1.5, 0.05), k: (t * 0.5) % 1 });
  // torches
  const flick = 0.85 + 0.15 * Math.sin(f * 1.7) * Math.sin(f * 0.37);
  if (S.id === 'light') { const k = ramp(f, 1566, 1600); W.torch = { pos: l(0.1, 1.25, 0.2), look: l(3.5, 1.9, -0.4), i: 9 * k * flick, beam: k > 0.05, beamO: 0.12 * k, beamS: 0.7 }; }
  if (['reach', 'alivecry', 'sixty', 'kill', 'helmet'].includes(S.id)) W.torch = { pos: l(1.0, 1.95, 0.6), look: l(2.6, 1.3, -0.4), i: 7 * flick, beam: S.id !== 'reach' || f < 1830, beamO: 0.08, beamS: 0.55 };
  if (['divers', 'expect'].includes(S.id)) W.torch = { pos: s(6, S.id === 'divers' ? 17 : 4, 4), look: s(1, 3, 0), i: 14 * flick, beam: true, beamO: 0.1, beamS: 1.6 };
  if (['reach', 'alivecry', 'kill'].includes(S.id)) W.bubbles.push({ p: l(1.75, WL - 0.35, 0.3), n: 10, r: 0.03, rise: 0.8, spread: 0.4, h: 0.34, seed: 4 });
  if (S.id === 'alivecry') W.spray.push({ p: l(1.75, WL, 0.3), k: clamp((f - 1908) / 16), n: 16, r: 0.8, up: 1.4, s: 0.02, T: 0.4 });
  // diver bubbles while ascending / descending
  if (S.id === 'alive' || S.id === 'up') { const y = ascY(f); W.bubbles.push({ p: [SB[0] + 6, y + 1.9, SB[2] + 4], n: 40, r: 0.09, rise: 2.2, spread: 0.6, h: 7, seed: 3 }); }
  if (S.id === 'divers') W.bubbles.push({ p: [SB[0] + 6, divY(f) + 1.9, SB[2] + 4], n: 40, r: 0.09, rise: 2.2, spread: 0.6, h: 7, seed: 5 });
  if (S.id === 'ask') { const x = lerp(-4, 8, ramp(f, 2637, 2738)); W.bubbles.push({ p: s(x, 7.9, 6), n: 30, r: 0.08, rise: 2.4, spread: 0.4, h: 8, seed: 6 }); }
  // ship
  if (S.id === 'chamber') W.gauge = 0.6 * ramp(f, 2292, 2477);
  if (S.id === 'diver' && f >= 2626) W.spray.push({ p: h(-17.5, 0, 9), k: clamp((f - 2626) / 12), n: 60, r: 3, up: 5, s: 0.25, T: 0.8 });
  if (S.id === 'end') W.amp = 0.5;
  if (S.id === 'ask') W.wreck = false;
  return W;
};
const ascY = (f) => f <= 167 ? lerp(SB[1] + 23, SB[1] + 31, M.smooth(ramp(f, 111, 167))) : lerp(SB[1] + 16, SB[1] + 32, M.smooth(ramp(f, 2220, 2291)));
const divY = (f) => lerp(SB[1] + 27, SB[1] + 16, M.smooth(ramp(f, 1614, 1700)));

// ---------- actors (2D cards, locked Ricks style) ----------
export const CHX = {
  cook: { outfit: 'apron', top: '#e0892e', pants: '#34466b', skin: '#a4613f', nose: '#8a4a33', blush: '#c46a55', freck: '#6e3a28', hairStyle: 'curly', hair: '#17110f', seed: 1 },
  tee: { outfit: 'tee', top: '#e0892e', pants: '#34466b', skin: '#a4613f', nose: '#8a4a33', blush: '#c46a55', freck: '#6e3a28', hairStyle: 'curly', hair: '#17110f', seed: 1 },
  helm: { outfit: 'tee', top: '#e0892e', pants: '#34466b', hat: 'divehelm', skin: '#a4613f', nose: '#8a4a33', blush: '#c46a55', freck: '#6e3a28', hairStyle: 'curly', hair: '#17110f', seed: 1 },
  hdiver: { outfit: 'drysuit', stripe: '#e0892e', hat: 'divehelm', hatCol: '#e0892e', shoes: '#1b1b1b', skin: '#a4613f', nose: '#8a4a33', blush: '#c46a55', freck: '#6e3a28', hairStyle: 'curly', hair: '#17110f', seed: 1 },
  blanket: { outfit: 'blanket', top: '#c0573a', pants: '#34466b', skin: '#a4613f', nose: '#8a4a33', blush: '#c46a55', freck: '#6e3a28', hairStyle: 'curly', hair: '#17110f', seed: 1 },
  diverA: { outfit: 'drysuit', stripe: '#f2c230', hat: 'divehelm', shoes: '#1b1b1b', moustache: '#2a1d18', stubble: true, seed: 2 },
  diverB: { outfit: 'drysuit', stripe: '#ff8a1f', hat: 'divehelm', hatCol: '#e8e2d4', shoes: '#1b1b1b', skin: '#e8a08a', seed: 3 },
  crewA: { outfit: 'vest', top: '#4a5f78', hat: 'hardhat', hatCol: '#f5c02e', pants: '#2f3b52', skin: '#8a4f35', nose: '#6e3a28', blush: '#a8584a', freck: '#4e2a1e', seed: 4 },
  crewB: { outfit: 'overalls', top: '#3f8f6f', pants: '#2f4f7a', hat: 'beanie', hatCol: '#c0392b', beard: '#6b4a32', seed: 5 },
  trainee: { outfit: 'drysuit', stripe: '#5aa0d8', hat: 'divehelm', hatCol: '#5aa0d8', shoes: '#1b1b1b', seed: 6 },
};
const CH = CHX;
const SC = 1.15;
const card = (T, who, opts, pos, extra = {}) => ({ key: who + JSON.stringify(opts), draw: (p) => { const gg = p.g; gg.save(); gg.translate(300, 975); gg.scale(SC, SC); T.zrick(gg, CH[who], opts); gg.restore(); }, x: pos[0], y: pos[1], z: pos[2], ...extra });
// face seen through the chamber porthole (2D character painted inside a round window)
const porthole = (T, opts, pos, extra) => ({ key: 'port' + JSON.stringify(opts), draw: (p) => { const gg = p.g; gg.save(); gg.beginPath(); gg.arc(300, 500, 250, 0, 7); gg.clip();
  gg.fillStyle = '#5b6f7f'; gg.fillRect(0, 200, 600, 600); gg.fillStyle = 'rgba(255,240,200,0.25)'; gg.fillRect(0, 200, 600, 600);
  gg.translate(300, 500 + 542 * 0.95); gg.scale(0.95, 0.95); T.zrick(gg, CH.blanket, opts); gg.restore();
  gg.strokeStyle = 'rgba(255,255,255,0.35)'; gg.lineWidth = 18; gg.beginPath(); gg.arc(300, 500, 200, 3.6, 4.3); gg.stroke(); }, x: pos[0], y: pos[1], z: pos[2], ...extra });
const opt = (f, seed, o = {}) => { const I = idle(f, seed); return { blink: blinkAt(f, seed), headTilt: q(I.headTilt + (o.headTilt || 0), 1), ...o }; };
const bob = (f, seed, k = 1) => idle(f, seed).bob * k * 6;
const shiver = (f) => 0.012 * Math.sin(f * 2.7) * Math.sin(f * 0.9);

export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [], L = LIGHTS[S.light], tint = L.tint, t = f / 30;
  const add = (who, o, pos, extra = {}) => out.push(card(T, who, o, pos, { tint, ...extra }));
  const inWater = (x, z, extraY = 0) => l(x, WL - 1.15 + extraY, z); // head and shoulders above the pocket's water
  switch (S.id) {
    case 'hook': add('tee', opt(f, 3, { expr: 'nervous', L: 'up', R: 'hang', look: 0.2 }), inWater(2.2, 0.2, bob(f, 3))); break;
    case 'alive': case 'up': {
      const y = ascY(f);
      add('helm', opt(f, 3, { expr: S.id === 'up' ? 'nervous' : 'smile', L: 'up', R: 'hold' }), [SB[0] + 6, y, SB[2] + 4], { roll: 0.1 * Math.sin(t * 1.3) });
      add('diverA', opt(f, 7, { expr: 'stern', L: 'hold', R: 'up' }), [SB[0] + 5.1, y - 0.5, SB[2] + 4.4], { roll: -0.12 + 0.08 * Math.sin(t) });
      break; }
    case 'name': {
      const k = ramp(f, 182, 194);
      add('cook', opt(f, 3, { expr: k > 0.5 ? 'grin' : 'smile', R: k > 0.5 ? 'holdUp' : { a: 'hold', b: 'hold', t: 0 }, L: 'hang', propR: 'spoon', look: k > 0.5 ? 0 : -0.6, walk: null }), g(-1.25, bob(f, 3), -1.35), { ground: GA[1], flip: k < 0.5 });
      if (f < 190) add('cook', opt(f, 3, {}), g(-99, 0, 0)); // keeps card slots stable
      break; }
    case 'cook': add('crewB', opt(f, 9, { expr: 'bored', L: 'hold', R: 'hip' }), [-4.6, 1.45 + 0.15 * Math.sin(t * 1.3), 1.6], { ground: 1.45 + 0.15 * Math.sin(t * 1.3) }); break;
    case 'date': add('cook', opt(f, 3, { expr: 'smile', L: 'hold', R: 'hold', propL: 'coffee' }), g(0.9, bob(f, 3), -1.55), { ground: GA[1] }); break;
    case 'storm': add('crewB', opt(f, 9, { expr: 'nervous', L: 'up', R: 'hold' }), [-4.6, 1.45, 1.4], { roll: 0.16 * Math.sin(t * 1.3) }); break;
    case 'bath': {
      const sc = f > 466; const w = Math.sin(f * 0.35) > 0;
      add('tee', opt(f, 3, { expr: sc ? 'shock' : 'sleepy', L: sc ? 'up' : (w ? 'mouth' : 'hold'), R: sc ? 'up' : (w ? 'hold' : 'mouth'), squash: sc ? q(0.06 * Math.max(0, 1 - (f - 466) / 8), 2) : 0 }), b(0.3, 0, -0.55), { ground: BA[1], roll: sc ? 0.12 * Math.sin((f - 466) * 0.4) : 0 });
      add('tee', { expr: 'neutral' }, b(-99, 0, 0)); // mirror slot (hidden)
      break; }
    case 'rush': add('tee', opt(f, 3, { expr: 'shock', L: 'up', R: 'up', squash: q(0.05 * Math.sin(f * 0.6), 2) }), l(-4.5, 0, 0)); break;
    case 'dark': { const x = lerp(-5, -1.0, ramp(f, 687, 803)); const w = walk(f, 687, 0.8, 0.5);
      add('tee', opt(f, 3, { expr: 'nervous', L: 'point', R: { a: 'hold', b: 'point', t: q(0.5 + 0.5 * Math.sin(f * 0.15), 1) }, walk: q(w.phase, 2), look: 0.5 }), l(x, 0.02 * Math.sin(f * 0.6), -0.35)); break; }
    case 'cabin': { const x = lerp(-0.7, 1.1, M.smooth(ramp(f, 804, 850))); add('tee', opt(f, 3, { expr: 'nervous', L: 'point', R: 'hold', walk: q(walk(f, 804, 0.8, 0.5).phase, 2) }), l(x, 0, -0.1)); break; }
    case 'pocket': { const k = M.back(ramp(f, 900, 930)); add('tee', opt(f, 3, { expr: f < 905 ? 'stern' : f < 945 ? 'shock' : 'nervous', L: 'up', R: f < 905 ? 'hang' : 'up', squash: f > 905 && f < 915 ? 0.06 : 0 }), inWater(2.0, 0, -0.35 + 0.55 * k + bob(f, 3))); break; }
    case 'high': add('tee', opt(f, 3, { expr: 'think', L: 'up', R: 'hang', look: -0.3 }), inWater(2.4, -0.3, bob(f, 3))); break;
    case 'head': add('tee', opt(f, 3, { expr: f < 1120 ? 'nervous' : 'stern', L: 'hang', R: 'hang', look: q(0.4 * Math.sin(f * 0.03), 1) }), inWater(2.2, -0.2, bob(f, 3))); break;
    case 'cold': add('tee', opt(f, 3, { expr: f < 1200 ? 'nervous' : 'sleepy', L: 'cross', R: 'cross' }), (() => { const p = inWater(2.2, -0.2, bob(f, 3)); return [p[0] + shiver(f), p[1], p[2]]; })()); break;
    case 'hours': add('tee', opt(f, 3, { expr: 'sleepy', L: 'cross', R: 'cross', headTilt: 8 }), inWater(2.2, -0.2, bob(f, 3, 0.6))); break;
    case 'listen': add('tee', opt(f, 3, { expr: f < 1430 ? 'think' : 'stern', L: f < 1430 ? 'chin' : 'up', R: 'hang', look: f < 1430 ? 1 : 0, headTilt: f < 1430 ? -10 : 0 }), inWater(2.2, -0.2, bob(f, 3))); break;
    case 'light': add('tee', opt(f, 3, { expr: f < 1580 ? 'sleepy' : 'shock', L: 'up', R: f < 1580 ? 'hang' : 'point', look: f < 1580 ? 0 : -1, flip: true }), inWater(2.4, -0.2, bob(f, 3)), { flip: true }); break;
    case 'divers': {
      const y = divY(f);
      add('diverA', opt(f, 7, { expr: 'stern', L: 'up', R: 'holdUp', propR: 'torch' }), [SB[0] + 6, y, SB[2] + 4], { roll: 0.06 * Math.sin(t) });
      add('diverB', opt(f, 8, { expr: 'stern', L: 'up', R: 'hold' }), [SB[0] + 6.2, y + 2.6, SB[2] + 3.4], { roll: -0.08 * Math.sin(t * 0.9) });
      break; }
    case 'expect': {
      const x = lerp(7, -1, ramp(f, 1701, 1778));
      add('diverA', opt(f, 7, { expr: 'stern', L: 'point', R: 'holdUp', propR: 'torch' }), s(x, 3.3 + 0.1 * Math.sin(t * 2), 3.6), { roll: 1.25 + 0.05 * Math.sin(t * 2), flip: true });
      add('diverB', opt(f, 8, { expr: 'think', L: 'hold', R: 'up' }), s(x + 2.4, 4.4 + 0.1 * Math.sin(t * 2 + 1), 3.2), { roll: 1.2, flip: true });
      break; }
    case 'reach': {
      const grab = f >= 1852, k = M.back(ramp(f, 1846, 1856));
      add('diverA', opt(f, 7, { expr: grab ? 'shock' : 'stern', L: 'hang', R: grab ? 'point' : { a: 'hold', b: 'point', t: q(clamp((f - 1790) / 50), 2) } }), inWater(1.75, 0.25, 0.18 + bob(f, 7) + 0.05 * ramp(f, 1779, 1800)));
      add('tee', opt(f, 3, { expr: grab ? 'shock' : 'sleepy', L: 'hang', R: grab ? 'point' : { a: 'hang', b: 'point', t: q(k, 2) }, squash: grab && f < 1860 ? 0.05 : 0 }), inWater(2.45, 0.1, 0.16 + bob(f, 3)), { flip: true });
      break; }
    case 'alivecry': {
      add('diverA', opt(f, 7, { expr: f < 1922 ? 'shock' : 'beam', L: 'up', R: 'point', squash: q(0.08 * Math.max(0, 1 - (f - 1908) / 10), 2) }), inWater(1.75, 0.25, bob(f, 7)));
      add('tee', opt(f, 3, { expr: f < 1925 ? 'shock' : 'smile', L: 'hang', R: 'point' }), inWater(2.45, 0.1, bob(f, 3)), { flip: true });
      break; }
    case 'sixty': case 'kill': case 'helmet': {
      const pop = S.id === 'helmet' && f >= 2180;
      add('diverA', opt(f, 7, { expr: S.id === 'kill' ? 'stern' : 'smile', L: S.id === 'kill' ? 'up' : 'hang', R: S.id === 'kill' ? 'point' : 'hold' }), inWater(1.75, 0.25, bob(f, 7)));
      add(pop ? 'helm' : 'tee', opt(f, 3, { expr: S.id === 'kill' ? 'nervous' : S.id === 'sixty' ? 'sleepy' : pop ? 'smile' : 'think', L: 'hang', R: 'hang', squash: pop && f < 2190 ? q(0.08 * (1 - (f - 2180) / 10), 2) : 0 }), inWater(2.45, 0.1, bob(f, 3)), { flip: true });
      if (S.id !== 'helmet') add('diverB', opt(f, 8, { expr: 'stern', L: 'hold', R: 'hang' }), inWater(1.1, -0.7, bob(f, 8)));
      break; }
    case 'chamber': {
      out.push(porthole(T, opt(f, 3, { expr: f < 2380 ? 'sleepy' : 'smile', L: 'hang', R: f > 2380 ? 'wave' : 'hang' }), [SH[0] - 1.8, 5.8 - 0.66 + SH[1], SH[2] + 3.08], { s: 0.62, tint: '#ffffff', shadow: false }));
      add('crewB', opt(f, 9, { expr: 'think', L: 'point', R: 'chin', look: 0.6 }), h(1.7, 4.2 + bob(f, 9), 3.4), { ground: 4.2 });
      const w = walk(f, 2292, 0.6, 0.45);
      add('crewA', opt(f, 11, { expr: 'smile', L: 'hold', R: 'hang', propL: 'clipboard', walk: q(w.phase, 2) }), h(lerp(-5.4, -3.6, ramp(f, 2292, 2400)), 4.2, 4.6), { ground: 4.2 });
      break; }
    case 'twist': add('blanket', opt(f, 3, { expr: f < 2495 ? 'smile' : 'smirk', L: 'cross', R: 'cross' }), h(7, 4.2 + bob(f, 3), 0), { ground: 4.2 }); break;
    case 'later': {
      const w = walk(f, 2514, 1.0, 0.55), x = lerp(-15.5, -18.2, ramp(f, 2514, 2560));
      add('hdiver', opt(f, 3, { expr: 'grin', L: 'hang', R: 'wave', walk: f < 2560 ? q(w.phase, 2) : null }), h(x, 4.2, 1.2), { ground: 4.2 });
      add('trainee', opt(f, 13, { expr: 'smile', L: 'hold', R: 'thumb' }), h(-19.8, 4.2 + bob(f, 13), -1.6), { ground: 4.2 });
      add('crewA', opt(f, 11, { expr: 'grin', L: 'hip', R: 'wave' }), h(-17, 4.2, -3.2), { ground: 4.2 });
      break; }
    case 'diver': {
      const j = ramp(f, 2606, 2636), y = j > 0 ? 4.2 + 3.2 * j - 7.6 * j * j : 4.2 + bob(f, 3), z = lerp(5.4, 9, j);
      add('hdiver', opt(f, 3, { expr: j > 0 ? 'laugh' : 'grin', L: j > 0 ? 'up' : 'hip', R: j > 0 ? 'up' : 'thumb' }), h(-18, y, z), { ground: j > 0 ? null : 4.2, roll: -0.4 * j });
      add('trainee', opt(f, 13, { expr: 'laugh', L: 'wave', R: 'hip' }), h(-20, 4.2, 3.6), { ground: 4.2 });
      break; }
    case 'ask': { const x = lerp(-4, 8, ramp(f, 2637, 2738)), turn = f > 2700;
      add('hdiver', opt(f, 3, { expr: turn ? 'grin' : 'beam', L: turn ? 'hang' : 'up', R: turn ? 'point' : 'up', look: turn ? 0 : 0.6 }), s(x - 0.9 * (turn ? 1 - ramp(f, 2700, 2715) : 1), 5.6 + 0.25 * Math.sin(t * 1.6), 6), { roll: turn ? lerp(-1.3, -0.15, ramp(f, 2700, 2715)) : -1.3 + 0.06 * Math.sin(t * 2) });
      break; }
  }
  return out;
};
export const fxAt = () => [];
