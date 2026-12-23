// The Five no. 1 - "The bus": an invented story, 45 s. Every shot keys on a word number of the voice (times.js: WD).
// The bus is a see-saw on its rear wheels: tilt(f) = degrees, front down. toW() puts bus places into the world; the bus mesh uses the same numbers.
import { M, idle, blinkAt, q, clamp, lerp, ramp } from './motion.js';
import { WD, WHO, VDUR } from './times.js';
import { CHX, SIZE } from './chx.js';
import { DU, dims } from './rig.js';
export const FPS = 30, TOTAL = Math.round(VDUR * 30);
const RAD = Math.PI / 180, w = (i) => WD[i][0], F = (t) => Math.round(t * 30);
// id, start (s), mode (ext = whole bus, cut = the wall on the camera side is away), size, what we see
const PLAN = [
  ['hook', 0, 'ext', 'WS', 'the whole problem: back wheels on the edge, front over the drop, rocking'],
  ['five', w(7) - 0.05, 'ext', 'MS', 'the five people in the windows; travel along'],
  ['front', w(14) - 0.05, 'ext', 'MS', 'front wheel in the air, the cliff wall below'],
  ['back', w(20) - 0.05, 'ext', 'MS', 'back wheel on the road, stones fall off the edge'],
  ['run', w(26) - 0.05, 'cut', 'MS', 'everybody runs to the back; the bus comes level'],
  ['stops', w(32) - 0.05, 'ext', 'MCU', 'faces against the back window; it stands still'],
  ['lady', w(36) - 0.05, 'cut', 'MS', 'the lady and her two huge bags'],
  ['drop', w(43) - 0.06, 'cut', 'MCU', 'they all shout'],
  ['no', w(48) - 0.05, 'cut', 'CU', 'she shakes her head'],
  ['break', w(51) - 0.05, 'ext', 'MCU', 'he breaks the back window with the hammer'],
  ['boyout', w(56) - 0.05, 'ext', 'MS', 'the boy climbs out'],
  ['tips1', w(60) - 0.05, 'ext', 'WS', 'the bus tips'],
  ['redout', w(63) - 0.05, 'ext', 'MS', 'the woman in red climbs out'],
  ['tips2', w(69) - 0.05, 'ext', 'MS', 'from the front: it comes down at us'],
  ['oldout', w(72) - 0.05, 'ext', 'MS', 'the old man climbs out'],
  ['down', w(76) - 0.05, 'ext', 'WS', 'the front goes down'],
  ['slide', w(80) - 0.03, 'cut', 'MS', 'inside: both slide'],
  ['because', w(82) - 0.05, 'ext', 'MS', 'three on the road: oh no'],
  ['holding', w(86) - 0.05, 'cut', 'WS', 'three see-through people at the back hold it up; they go, it drops'],
  ['two', w(92) - 0.05, 'cut', 'MS', 'only he and the lady'],
  ['ifone', w(97) - 0.05, 'ext', 'MCU', 'he leans out: the bus goes down'],
  ['falls', w(101) - 0.05, 'ext', 'MS', 'she slides to the front window'],
  ['puts', w(105) - 0.05, 'cut', 'CU', 'she looks at her bags'],
  ['bags', w(110) - 0.12, 'cut', 'MS', 'she carries them to the back'],
  ['right', w(111) - 0.05, 'cut', 'MS', 'the bags stand at the back'],
  ['level', w(115) - 0.05, 'ext', 'WS', 'the bus comes level'],
  ['still', w(118) + 0.12, 'cut', 'MCU', 'both hold their breath'],
  ['heout', w(119) - 0.08, 'ext', 'MS', 'he climbs out'],
  ['sheout', w(122) - 0.05, 'ext', 'MS', 'she climbs out, without the bags'],
  ['safe', w(125) - 0.05, 'ext', 'MS', 'five people on the road'],
  ['gone', w(128) - 0.05, 'ext', 'WS', 'the bus slides over the edge; only four people watch'],
  ['with', w(134) - 0.05, 'ext', 'CU', 'his face'],
  ['no2', w(137) - 0.08, 'ext', 'CU', 'the lady'],
  ['went', w(138) - 0.05, 'ext', 'MS', 'she runs with both bags, the bus tips away behind her'],
  ['what', w(143) - 0.05, 'ext', 'MS', 'everybody stares at the bags; push-in'],
];
export const SHOTS = PLAN.map(([id, t, mode, size, move], i, A) => ({ id, mode, size, move, a: F(t), b: i + 1 < A.length ? F(A[i + 1][1]) - 1 : TOTAL - 1 }));
export const shotAt = (f) => SHOTS.find((S) => f >= S.a && f <= S.b) || SHOTS[SHOTS.length - 1];
const SA = Object.fromEntries(SHOTS.map((S) => [S.id, S]));
export const CUTS = SHOTS.map((S) => ({ id: S.id, a: S.a, b: S.b, size: S.size, cell: S.move }));
const smo = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };

// ---------- the see-saw ----------
const PX = -0.75, PY = 0.38, FL = 0.78;   // rear axle, floor height
export const EV = { hits: [w(52), w(53) + 0.03, w(55)], fall1: w(128) + 0.12, fall2: w(138) + 0.28, stop: w(118) + 0.03, put: w(111) + 0.14 };
const TK = [[0, 9], [w(28), 9.5], [w(31) + 0.2, 0], [w(60), 1], [w(62) + 0.15, 7], [w(69), 7], [w(71) + 0.12, 13], [w(76), 13], [w(81) + 0.05, 23], [w(82), 19], [w(97), 18], [w(100) + 0.1, 24], [w(104), 22], [w(105), 18], [w(107), 18], [w(110) + 0.4, 11], [w(112), 10], [w(114) + 0.1, 5], [w(117), 4.5], [EV.stop, 0], [w(120), 0], [w(121) + 0.1, 2], [w(123), 2], [w(124) + 0.1, 4], [99, 4]];
const WB = [[0, 2.4], [w(28), 2.4], [w(31) + 0.3, 0.9], [w(34), 0.15], [w(60), 0.3], [w(76), 0.9], [w(82), 1.5], [w(110), 1.3], [w(117), 0.5], [EV.stop, 0], [w(120), 0], [w(125), 0.5], [99, 0.5]];
const key = (K, t, e = smo) => { let i = 0; while (i < K.length - 2 && t >= K[i + 1][0]) i++; return lerp(K[i][1], K[i + 1][1], e((t - K[i][0]) / (K[i + 1][0] - K[i][0]))); };
const fallAt = (k) => { k = Math.max(0, k); const s = clamp(k / 1.0), z = Math.max(0, k - 0.42), y = Math.max(0, k - 0.62); return { th: 4 + 72 * s * s, dx: 5.2 * z * z + 0.6 * z, dy: -13 * y * y }; };
export const busAt = (f) => { const S = shotAt(f), t = f / 30, id = S.id, B = { px: PX, py: PY, dx: 0, dy: 0, th: key(TK, t) + key(WB, t) * Math.sin(t * 5.2), on: true };
  if (id === 'gone') Object.assign(B, fallAt(t - EV.fall1)); if (id === 'went') Object.assign(B, fallAt(t - EV.fall2)); if (['with', 'no2', 'what', 'because'].includes(id)) B.on = false;
  if (id === 'holding') { const k = t - w(88); B.th = lerp(0.6, 21, M.easeIn(clamp(k / 0.75) ** 0.8)) + (k < 0 ? 0.5 * Math.sin(t * 6) : 0); }
  return B; };
export const toW = (B, p) => { const c = Math.cos(B.th * RAD), s = Math.sin(B.th * RAD), x = p[0] - B.px, y = p[1] - B.py; return [B.px + B.dx + x * c + y * s, B.py + B.dy - x * s + y * c, p[2]]; };

// ---------- light ----------
const LIGHT = { az: 52, el: 50, sky: '#fff6ea', ground: '#d8a888', hemi: 1.75, sun: '#fff0c8', sunI: 1.25, fog: '#cfe6f4', fogNear: 26, fogFar: 330, skyTop: '#3aa0ec', skyHor: '#d9f2ff', sat: 1.12, vig: 0.2, shadowExt: 9, tint: '#ffffff', waterDeep: '#000000', waterShal: '#000000', glint: '#000000' };
export const lightFor = (S) => ({ ...LIGHT, ...(['stops', 'break', 'boyout', 'redout', 'oldout', 'ifone', 'heout', 'sheout', 'went'].includes(S.id) ? { az: 118, el: 44 } : {}), ...(S.id === 'back' ? { az: 100, el: 42 } : {}) });

// ---------- who stands where ----------
export const HEAD_TOP = 172 * DU, CHIN = 70 * DU;
const D_ = Object.fromEntries(Object.keys(CHX).map((k) => [k, dims(CHX[k], 'stand')])), FHU = Object.fromEntries(Object.keys(CHX).map((k) => [k, -(D_[k].hcy + 30) * DU])), LEG = (k) => D_[k].LLg * DU * SIZE[k] * 1.15 / 1.15;
const steps = (f, k = 0.5, a = 0.05) => a * Math.abs(Math.sin(f * k)), ph = (f, k = 0.05) => q((f * k) % 1, 1);
const START = { hero: [2.3, -0.1], boy: [1.62, 0.62], lady: [0.86, -0.05], red: [0.0, 0.4], old: [-0.68, 0.0] };
const BACK = { boy: [-1.9, 0.62], red: [-1.62, -0.62], old: [-1.9, 0.0], hero: [-1.05, 0.5], lady: [0.35, 0.05] };
const ROAD = { boy: [-4.0, 1.15], red: [-4.1, -0.75], old: [-4.5, 0.2] };
// climbing out of the back window: inside -> sitting on the sill -> hop -> on the road. k 0..1
const climb = (k, who, z, B) => { const L = LEG(who), sill = toW(B, [-2.46, 1.5, z]), S0 = [sill[0] - 0.68 * Math.sin(B.th * RAD), sill[1] - L + 0.03], inn = toW(B, [-1.95, FL, z]);
  if (k < 0.16) return { p: [-1.95, z], in: 1 }; if (k < 0.3) { const u = smo((k - 0.16) / 0.14); return { w: [lerp(inn[0], S0[0], u), lerp(inn[1], S0[1], u) + 0.12 * Math.sin(Math.PI * u), z], tuck: q(1 - Math.abs(2 * u - 1) * 0.4, 1), st: 1 }; }
  if (k < 0.55) return { w: [S0[0], S0[1], z], st: 2, tuck: 0.2 }; if (k < 0.78) { const u = (k - 0.55) / 0.23; return { w: [lerp(S0[0], -3.15, u), lerp(S0[1], 0, u * u) + 0.34 * Math.sin(Math.PI * u), z], st: 3, tuck: 0.5 }; }
  return { w: [lerp(-3.15, -3.45, smo((k - 0.78) / 0.22)), 0, z], st: 4 }; };
const CLIMB = { boyout: ['boy', w(57) - 0.12, w(59) + 0.42, 0.1], redout: ['red', w(66) - 0.12, w(68) + 0.4, -0.05], oldout: ['old', w(74) - 0.2, w(75) + 0.5, 0.05], heout: ['hero', w(119) - 0.12, w(121) + 0.45, 0], sheout: ['lady', w(122) - 0.05, w(124) + 0.35, 0] };
// people(f): who is there now -> { x, y, z (world), in (stands in the bus), walk, tuck, alpha }
const people = (f) => { const S = shotAt(f), id = S.id, u = (f - S.a) / Math.max(1, S.b - S.a), t = f / 30, B = busAt(f), R = {}, at = (x) => S.a >= SA[x].a;
  const inn = (k, p, o = {}) => { const c = toW(B, [p[0], FL + (o.up || 0), p[1]]); R[k] = { x: c[0], y: c[1], z: c[2], in: 1, ...o }; }, road = (k, p, o = {}) => { R[k] = { x: p[0], y: o.up || 0, z: p[1], ...o }; }, cl = (k, kk, z) => { const c = climb(clamp(kk), k, z, B); if (c.in) inn(k, c.p); else R[k] = { x: c.w[0], y: c.w[1], z: c.w[2], tuck: c.tuck, st: c.st }; };
  if (!at('run')) { for (const k in START) inn(k, START[k]); return R; }
  if (id === 'run') { for (const k in START) { const lag = { old: 0, red: 0.05, boy: 0.1, hero: 0.12, lady: 0.3 }[k], g = smo(clamp((t - w(27) - lag) / (k === 'lady' ? 1.0 : 0.95))), run = g > 0.02 && g < 0.98; inn(k, [lerp(START[k][0], BACK[k][0], g), lerp(START[k][1], BACK[k][1], g)], { up: run ? steps(f, 0.6, 0.07) : 0, walk: run ? ph(f, 0.07) : undefined }); } return R; }
  if (['stops', 'lady', 'drop', 'no'].includes(id)) { for (const k in BACK) inn(k, BACK[k]); if (id === 'stops') { inn('hero', [-1.5, 0.36]); inn('red', [-1.78, -0.5]); inn('boy', [-2.0, 0.5]); inn('old', [-1.62, -0.05]); } if (id === 'drop') { inn('hero', [-1.0, 0.0]); inn('boy', [-1.3, 0.66]); inn('old', [-1.7, -0.5]); } if (id === 'lady' || id === 'no') { delete R.hero; } return R; }
  if (id === 'break') { inn('hero', [-1.8, 0.02]); inn('boy', [-1.3, 0.62]); inn('red', [-1.25, -0.62]); return R; }
  if (id === 'boyout') { cl('boy', (t - CLIMB[id][1]) / (CLIMB[id][2] - CLIMB[id][1]), CLIMB[id][3]); inn('hero', [-1.5, 0.62]); inn('red', [-1.45, -0.6]); return R; }
  if (id === 'tips1') { road('boy', [-3.3, 0.95]); inn('red', [-1.9, -0.5]); inn('old', [-1.35, -0.1]); inn('hero', [-1.75, 0.5]); inn('lady', [0.1, 0.1]); return R; }
  if (id === 'redout') { cl('red', (t - CLIMB[id][1]) / (CLIMB[id][2] - CLIMB[id][1]), CLIMB[id][3]); inn('hero', [-1.45, 0.62]); inn('old', [-1.4, -0.62]); return R; }
  if (id === 'tips2') { inn('hero', [-1.6, 0.45]); inn('old', [-1.7, -0.35]); inn('lady', [0.35, 0.1]); road('boy', [-3.4, 2.0]); road('red', [-3.6, -2.0]); return R; }
  if (id === 'oldout') { cl('old', (t - CLIMB[id][1]) / (CLIMB[id][2] - CLIMB[id][1]), CLIMB[id][3]); inn('hero', [-1.4, 0.62]); return R; }
  if (id === 'down') { inn('hero', [-1.7, 0.3]); inn('lady', [0.3, 0.1]); road('boy', [-3.35, 0.95]); road('red', [-3.75, -0.7]); return R; }
  if (id === 'slide') { const g = Math.sin(Math.PI * clamp(u * 1.15) * 0.62); inn('hero', [lerp(-1.6, -0.7, g), 0.35]); inn('lady', [lerp(0.2, 0.95, g), 0.0]); return R; }
  if (id === 'because') { road('boy', [-3.9, 0.62]); road('red', [-4.35, -0.58]); road('old', [-4.2, 0]); return R; }
  if (id === 'holding') { const k = t - w(88); inn('hero', [-0.95, 0.5]); inn('lady', [0.35, 0]); [['boy', -2.0, 0.62], ['red', -1.75, -0.4], ['old', -1.45, 0.1]].forEach(([n, x, z], i) => { const a = q(0.8 * (1 - clamp((k - 0.02 - i * 0.1) / 0.18)), 2); if (a > 0.02) inn(n, [x, z], { alpha: a }); }); return R; }
  if (id === 'two') { inn('hero', [-1.5, 0.35]); inn('lady', [lerp(-0.12, -0.2, u), 0.2]); return R; }
  if (id === 'ifone') { const k = clamp((t - S.a / 30) / 0.35); const L = LEG('hero'); if (k < 0.5) inn('hero', [-1.95, 0], { tuck: q(k, 1) }); else { const c = toW(B, [-2.46, 1.5, 0]); R.hero = { x: c[0] - 0.68 * Math.sin(B.th * RAD), y: c[1] - L + 0.03, z: 0, tuck: 0.2, st: 2 }; } inn('lady', [-0.9, -0.62]); return R; }
  if (id === 'falls') { const g = smo(clamp(u * 1.6)); inn('lady', [lerp(1.0, 2.25, g), 0.1]); return R; }
  if (id === 'puts') { inn('lady', [-0.1, 0.2]); return R; }
  if (id === 'bags') { const g = smo(clamp(u * 1.05)); inn('hero', [-1.0, -0.62]); inn('lady', [lerp(-0.1, -1.2, g), 0.35], { up: steps(f, 0.45, 0.03), walk: ph(f) }); return R; }
  if (id === 'right') { inn('hero', [-0.45, -0.3]); inn('lady', [-1.25, 0.0]); R.bags = bagsAt(f, B); return R; }
  if (id === 'level') { inn('hero', [-0.75, -0.2]); inn('lady', [-1.45, 0.1]); R.bags = bagsAt(f, B); return R; }
  if (id === 'still') { inn('hero', [-0.62, 0.2]); inn('lady', [-1.32, 0.2]); return R; }
  if (id === 'heout') { cl('hero', (t - CLIMB[id][1]) / (CLIMB[id][2] - CLIMB[id][1]), CLIMB[id][3]); inn('lady', [-1.4, 0.62]); return R; }
  if (id === 'sheout') { cl('lady', (t - CLIMB[id][1]) / (CLIMB[id][2] - CLIMB[id][1]), CLIMB[id][3]); return R; }
  if (id === 'safe') { const j = (k, a) => ({ up: a * Math.abs(Math.sin(f * 0.24 + k)) }); road('hero', [-4.6, 0]); road('boy', [-5.0, 0.72], j(0, 0.16)); road('red', [-4.4, -0.72], j(1, 0.03)); road('old', [-4.0, 0.62], j(2, 0.05)); road('lady', [-4.0, -1.3], {}); return R; }
  if (id === 'gone') { road('hero', [-3.35, 0.5]); road('boy', [-4.0, 1.35]); road('red', [-4.0, -1.0]); road('old', [-4.75, 0.45]); return R; }
  if (id === 'with') { road('hero', [-3.2, 0]); road('old', [-4.1, -0.85]); return R; }
  if (id === 'no2') { road('lady', [-5.0, 0]); return R; }
  if (id === 'went') { road('lady', [lerp(-3.6, -5.2, u), lerp(-0.1, 0.05, u)], { up: steps(f, 0.62, 0.07), walk: ph(f, 0.07) }); return R; }
  if (id === 'what') { const g = smo(u * 1.5); road('lady', [-5.0, 0]); road('hero', [-4.75 - 0.1 * g, 0.78 - 0.06 * g]); road('red', [-4.4 - 0.1 * g, -0.6 + 0.06 * g]); road('boy', [-5.42, 0.98]); road('old', [-4.3, 0.36]); if (R.boy) { R.boy.x = -5.3; R.boy.z = -0.93; } return R; }
  return R; };
// the two bags on the floor at the back: they drop the last bit and squash
const bagsAt = (f, B) => { const t = f / 30, k = clamp((t - (EV.put - 0.12)) / 0.16), y = 0.16 * (1 - k * k), c = toW(B, [-1.95, FL + y, 0.12]); return { x: c[0], y: c[1], z: c[2], in: 1, bag: 1, sq: k >= 1 ? q(0.09 * Math.exp(-(t - EV.put - 0.04) * 9) * Math.cos((t - EV.put) * 26), 3) : 0 }; };
export const faceOf = (a) => a.face;
const faceP = (R, B, k) => { const r = R[k], h = FHU[k] * SIZE[k]; if (!r) return null; if (!r.in) return [r.x, r.y + h, r.z]; const s = Math.sin(B.th * RAD * 0.55), c = Math.cos(B.th * RAD * 0.55); void s; return [r.x, r.y + h * c, r.z]; };
const facesAt = (f) => { const R = people(f), B = busAt(f), o = {}; for (const k in R) if (!R[k].bag) o[k] = faceP(R, B, k); return o; };
export const MAIN = { hook: ['lady', 'red'], five: ['lady', 'boy'], back: 'old', stops: ['red', 'boy'], lady: 'lady', no: 'lady', drop: 'hero', boyout: 'boy', tips1: ['hero', 'lady'], redout: 'red', tips2: ['hero', 'lady'], oldout: 'old', down: ['hero', 'lady'], slide: ['hero', 'lady'], because: 'old', holding: ['hero', 'lady'], two: ['hero', 'lady'], falls: 'lady', puts: 'lady', bags: 'lady', right: 'lady', level: ['hero', 'lady'], still: ['hero', 'lady'], sheout: 'lady', gone: ['hero', 'boy'], no2: 'lady', went: 'lady', what: 'lady' };
export const mainOf = (f) => { const S = shotAt(f); return S.id in MAIN ? MAIN[S.id] : 'hero'; };

// ---------- cameras ----------
const orb = (P, az, el, d) => [P[0] + d * Math.cos(el * RAD) * Math.sin(az * RAD), P[1] + d * Math.sin(el * RAD), P[2] + d * Math.cos(el * RAD) * Math.cos(az * RAD)];
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const burst = (f, t0, df, tEnd, cr = 0.2) => { const x = f / 30 - t0; if (x <= 0) return 0; if (x < df) return (1 - cr) * M.smooth(x / df); return 1 - cr + cr * clamp((x - df) / Math.max(0.1, tEnd - t0 - df)); };
// around a face: A/B = [az (0 = from +z, 90 = from the drop, -90 = from the road), el, d, fov, fx, face y]; fixed: a/b = [pos, look, fov]. t = when the fast part starts, df = how long, dr = share of the slow drift
const CAM = {
  hook: { a: [[-1.3, 3.5, 12.0], [0.45, 0.75, 0], 47], b: [[-0.3, 2.9, 10.4], [0.5, 0.8, 0], 47], t: w(3) - 0.1, df: 0.7, dr: 0.35 },
  five: { a: [[4.9, 2.5, 4.6], [1.42, 1.25, 0], 47], b: [[2.6, 2.5, 5.3], [0.85, 1.25, 0], 47], t: w(10) - 0.1, df: 0.6, dr: 0.35 },
  front: { a: [[7.4, 2.4, 3.3], [2.2, 0.75, 0], 47], b: [[6.6, 1.0, 2.5], [2.3, 0.85, 0], 47], t: w(17) - 0.1, df: 0.6, dr: 0.35 },
  back: { a: [[0.6, 1.5, 5.4], [-0.7, 1.05, 0], 50], b: [[0.9, 0.8, 4.6], [-0.65, 1.05, 0], 50], t: w(23) - 0.1, df: 0.5, dr: 0.4 },
  run: { A: [12, 5, 5.0, 47, 0, 0.36], B: [-10, 4, 4.4, 47, 0, 0.38], t: w(27) + 0.1, df: 0.9, dr: 0.2, track: 1 },
  stops: { A: [-82, 3, 3.7, 47, 0, 0.42], B: [-93, 2, 2.95, 47, 0, 0.42], t: w(34) - 0.1, df: 0.4, dr: 0.4 },
  lady: { A: [-46, 6, 4.1, 47, 0, 0.32], B: [-26, 4, 3.7, 47, 0, 0.32], t: w(40) - 0.1, df: 0.6, dr: 0.45 },
  drop: { A: [50, 4, 3.3, 50, 0, 0.42], B: [40, 2, 2.7, 50, 0, 0.42], t: w(45) - 0.1, df: 0.3, dr: 0.4 },
  no: { A: [-40, 3, 2.5, 48, 0, 0.42], B: [-28, 1, 1.7, 48, 0, 0.42], t: w(50) - 0.25, df: 0.4, dr: 0.35 },
  break: { A: [-98, 2, 3.1, 48, 0, 0.42], B: [-86, 1, 2.6, 48, 0, 0.42], t: w(53) - 0.05, df: 0.4, dr: 0.4 },
  boyout: { a: [[-6.6, 2.3, 1.1], [-2.3, 2.02, 0.05], 48], b: [[-7.0, 1.7, -0.3], [-2.6, 1.0, 0.08], 48], t: w(59) - 0.2, df: 0.45, dr: 0.25 },
  tips1: { a: [[-1.0, 3.0, 13.0], [0.0, 0.85, 0], 47], b: [[-0.4, 2.4, 12.4], [0.0, 0.8, 0], 47], t: w(62) - 0.15, df: 0.45, dr: 0.4 },
  redout: { a: [[-6.9, 2.1, -1.4], [-2.3, 1.9, -0.05], 48], b: [[-7.3, 1.9, 0.3], [-2.6, 1.6, -0.05], 48], t: w(67), df: 0.6, dr: 0.45 },
  tips2: { a: [[7.4, 1.8, 5.4], [-0.1, 1.1, 0], 45], b: [[6.6, 0.4, 4.4], [-0.1, 1.05, 0], 45], t: w(70), df: 0.5, dr: 0.35 },
  oldout: { a: [[-7.0, 2.2, 1.3], [-2.4, 2.1, 0.05], 48], b: [[-7.3, 1.8, 0], [-2.6, 1.55, 0.05], 48], t: w(75) - 0.05, df: 0.5, dr: 0.35 },
  down: { a: [[1.4, 2.9, 11.4], [-0.05, 0.75, 0], 47], b: [[3.0, 1.5, 9.9], [-0.15, 0.6, 0], 47], t: w(80) - 0.35, df: 0.45, dr: 0.5 },
  slide: { A: [-6, 4, 3.6, 50, 0, 0.42], B: [8, 3, 3.2, 50, 0, 0.42], t: w(81), df: 0.3, dr: 0.5, track: 1 },
  because: { A: [84, 6, 4.9, 48, 0, 0.4], B: [92, 4, 4.0, 48, 0, 0.42], t: w(84) - 0.1, df: 0.4, dr: 0.4 },
  holding: { a: [[-0.6, 2.4, 12.6], [0.2, 1.3, 0], 47], b: [[0.6, 2.0, 11.8], [0.15, 1.1, 0], 47], t: w(88), df: 0.5, dr: 0.35 },
  two: { A: [-14, 5, 3.8, 48, 0, 0.42], B: [8, 3, 3.1, 48, 0, 0.42], t: w(94) - 0.1, df: 0.5, dr: 0.4 },
  ifone: { A: [-80, 4, 3.4, 48, 0, 0.42], B: [-98, 2, 2.9, 48, 0, 0.42], t: w(99), df: 0.35, dr: 0.4, track: 1 },
  falls: { A: [96, -14, 3.9, 48, 0, 0.38], B: [80, -10, 3.0, 48, 0, 0.4], t: w(103), df: 0.4, dr: 0.5, track: 1 },
  puts: { A: [-24, 4, 2.6, 48, 0, 0.4], B: [-10, 3, 2.0, 48, 0, 0.42], t: w(107), df: 0.4, dr: 0.4 },
  bags: { A: [14, 6, 4.0, 48, 0, 0.32], B: [-4, 5, 3.8, 48, 0, 0.32], t: w(110), df: 0.5, dr: 0.4, track: 1 },
  right: { a: [[-1.0, 2.3, 4.4], [-1.25, 1.55, 0], 48], b: [[-1.6, 2.1, 4.0], [-1.35, 1.45, 0], 48], t: w(113) - 0.05, df: 0.4, dr: 0.4 },
  level: { a: [[-2.2, 3.2, 11.0], [-0.55, 0.95, 0], 47], b: [[-0.8, 2.4, 9.8], [-0.6, 1.0, 0], 47], t: w(117) - 0.1, df: 0.5, dr: 0.45 },
  still: { A: [8, 2, 2.9, 48, 0, 0.42], B: [-2, 1, 2.6, 48, 0, 0.42], t: w(118) + 0.5, df: 0.4, dr: 0.6 },
  heout: { a: [[-6.9, 2.0, -0.9], [-2.4, 1.85, 0], 48], b: [[-7.3, 1.8, 0.3], [-2.7, 1.45, 0], 48], t: w(120), df: 0.5, dr: 0.4 },
  sheout: { a: [[-6.9, 2.0, 1.0], [-2.4, 1.85, 0], 48], b: [[-7.3, 1.8, -0.2], [-2.7, 1.45, 0], 48], t: w(123), df: 0.5, dr: 0.4 },
  safe: { a: [[-10.0, 2.3, 1.2], [-4.4, 1.05, -0.15], 48], b: [[-9.6, 1.8, -0.6], [-4.4, 1.05, -0.12], 48], t: w(127) - 0.1, df: 0.5, dr: 0.45 },
  gone: { a: [[-9.0, 3.0, 5.9], [-2.9, 1.0, 0.1], 47], b: [[-9.3, 2.6, 5.0], [-3.3, 1.0, 0.1], 47], t: w(131), df: 0.6, dr: 0.3 },
  with: { A: [82, 2, 2.3, 48, 0, 0.42], B: [92, 0, 1.6, 48, 0, 0.42], t: w(136) - 0.1, df: 0.35, dr: 0.4 },
  no2: { A: [-96, 2, 2.2, 48, 0, 0.42], B: [-90, 0, 1.75, 48, 0, 0.42], t: w(137), df: 0.3, dr: 0.4 },
  went: { a: [[-9.4, 1.9, 0.9], [-4.0, 1.15, 0], 48], b: [[-9.9, 1.5, 0.3], [-4.4, 1.1, 0], 48], t: w(140), df: 0.6, dr: 0.4 },
  what: { a: [[-10.6, 1.9, 0.6], [-5.0, 0.95, -0.03], 48], b: [[-9.7, 1.45, 0], [-5.0, 0.98, -0.05], 48], t: w(146) - 0.15, df: 0.6, dr: 0.3 },
};
const HALF = 128 * DU;
const aim = (c, P, fx, fy, asp, half) => { const th = Math.tan(c.fov / 2 * RAD); let v = c.pos.map((x, i) => x - P[i]), d = Math.hypot(...v); const dmin = Math.max(HEAD_TOP / ((fy - 0.02) * 2 * th), half / (0.95 * (1 - 2 * Math.abs(fx)) * th * asp)); if (d < dmin) { v = v.map((x) => x * dmin / d); d = dmin; }
  const pos = P.map((x, i) => x + v[i]), rn = Math.hypot(v[0], v[2]) || 1, sx = -fx * 2 * d * th * asp, up = Math.cos(Math.asin(clamp(v[1] / d, -1, 1))); return { ...c, pos, look: [P[0] + v[2] / rn * sx, P[1] - d * (1 - 2 * fy) * th / up, P[2] - v[0] / rn * sx] }; };
export const camAt = (f) => { const S = shotAt(f), c = CAM[S.id], k = c.dr * M.smooth(clamp((f - S.a) / Math.max(1, F(c.t) - S.a))) + (1 - c.dr) * burst(f, c.t, c.df, (S.b + 1) / 30, c.cr ?? 0.14); let o;
  if (c.a) o = { pos: c.a[0].map((v, i) => lerp(v, c.b[0][i], k)), look: c.a[1].map((v, i) => lerp(v, c.b[1][i], k)), fov: lerp(c.a[2], c.b[2], k) };
  else { const A0 = facesAt(c.track ? f : S.a), wh = [].concat(mainOf(f)), pts = wh.map((n) => A0[n]), mid = [0, 1, 2].map((i) => pts.reduce((s, p) => s + p[i], 0) / pts.length); const p = c.A.map((v, i) => (i === 2 ? v * (c.B[i] / v) ** k : lerp(v, c.B[i], k))); const az = p[0] * RAD, sp = pts.length > 1 ? Math.abs((pts[0][0] - pts[1][0]) * Math.cos(az) - (pts[0][2] - pts[1][2]) * Math.sin(az)) / 2 : 0; o = aim({ pos: orb(mid, p[0], p[1], p[2]), fov: p[3] }, mid, p[4], p[5], 0.5625, HALF + sp); }
  const shake = (t, a, n = 9) => { const d = f - F(t); return d >= 0 && d < n ? a * (1 - d / n) * (d % 2 ? -1 : 1) : 0; };
  o.roll = ({ drop: -2, no: 2, slide: -4, falls: -4, ifone: 3, with: 2 }[S.id] || 0) * k + shake(EV.hits[0], 0.4, 6) + shake(EV.hits[1], 0.7) + shake(EV.hits[2], 1.1, 11) + shake(w(62) + 0.1, 0.5) + shake(w(71), 0.6) + shake(w(81), 1.0, 12) + shake(w(100) + 0.05, 0.9) + shake(EV.stop, 0.5); o.flash = 0; if (o.pos[0] < 0.3 && o.pos[1] < 0.3) o.pos[1] = 0.3; return o; };
export const holeAt = () => null;
export const dofAt = (f) => { const S = shotAt(f), C = camAt(f), P = facesAt(f)[[].concat(mainOf(f))[0]] || [0, 1.3, 0], soft = ['lady', 'no', 'puts', 'with', 'no2', 'because', 'still', 'drop'].includes(S.id); return { focus: dist(C.pos, P), cinf: soft ? 2.6 : 0, near: 0.2 }; };

// ---------- what the world does ----------
export const worldAt = (f) => { const S = shotAt(f), id = S.id, t = f / 30, B = busAt(f), W = { mode: S.mode, bus: B, glass: t < EV.hits[1] ? 0 : t < EV.hits[2] ? 1 : 2, spinF: t * 1.6, spinB: 0, shards: [], puffs: [], pebs: [], arrows: [] };
  if (id === 'gone') W.spinB = (t - EV.fall1) * 5; W.shards.push({ p: [-2.4, 2.0, 0], t: t - EV.hits[2], n: 34 });
  const edge = [-0.02, -0.15, 0.4]; for (const a of [0.15, w(21), w(23) + 0.1, w(61) + 0.1, w(70) + 0.2, w(80), w(99) + 0.1, EV.fall1 + 0.5]) W.pebs.push({ p: edge, t: t - a, n: 9 });
  for (const [a, r] of [[w(23), 0.7], [w(31) + 0.15, 0.7], [w(71), 0.8], [w(81), 0.9], [EV.stop, 0.8]]) W.puffs.push({ p: [-0.7, 0.05, 0.9], k: (t - a) / 0.8, r, n: 14, seed: 2, s: 0.4 });
  for (const e of [EV.fall1, EV.fall2]) W.puffs.push({ p: [-0.3, 0.0, 0], k: (t - e - 0.55) / 1.3, r: 2.0, n: 34, seed: 5, s: 0.9 });
  for (const [k, c] of Object.entries(CLIMB)) W.puffs.push({ p: [-3.15, 0.02, c[3]], k: (t - lerp(c[1], c[2], 0.78)) / 0.5, r: 0.55, n: 10, seed: 3, s: 0.25 });
  if (id === 'holding') { const k = t - w(88), a = toW(B, [-1.72, 3.75, 0]), b = toW(B, [2.0, 3.8, 0]), bob = 0.09 * Math.sin(t * 14); if (k < 0.1) W.arrows[0] = { p: [a[0], a[1] + bob, 0], s: 1.25 }; else W.arrows[1] = { p: [b[0], b[1] + bob, 0], s: 1.25 * M.back(clamp((k - 0.1) / 0.2)) }; }
  return W; };

// ---------- actors ----------
const SC = 1.15;
const card = (T_, k, opts, a) => ({ opts, key: k + JSON.stringify(opts), draw: (p) => { const g = p.g; g.save(); g.translate(300, 975); g.scale(SC, SC); if (k === 'bags') { const s = opts.sq || 0; g.scale(1 + s, 1 - s); T_.zbags2(g); } else T_.zme(g, CHX[k], opts); g.restore(); }, ...a });
const STRAP = { k: [82, 74], h: [40, 48], front: 1 }, BAGA = { k: [112, 100], h: [122, 172] }, BAGUP = { k: [118, 86], h: [112, 118] }, SILLH = { k: [104, 100], h: [92, 196] }, FISTS = { k: [104, 96], h: [58, 96] }, BAL = { k: [124, 50], h: [162, 26] };
const BAGS = { L: BAGA, R: BAGA, propL: 'bagA', propR: 'bagB' };
export const actorsAt = (f, T_) => { const S = shotAt(f), id = S.id, C = camAt(f), R = people(f), B = busAt(f), L = lightFor(S), out = [], ff = f + 3600, n2 = Math.floor(ff / 2) * 2, u = clamp((f - S.a) / (S.b - S.a)), t = f / 30, z = (i, d = 0.06) => t >= w(i) - d;
  const sq = (t0, a = 0.05) => { const e = f - F(t0); return e >= 0 && e < 6 ? q(a * (1 - e / 6) * (e % 2 ? -1 : 1), 3) : 0; }, shk = (a, s) => q(a * Math.sin(f * s), 0);
  const base = { boy: { L: STRAP, R: STRAP }, lady: BAGS, old: { L: 'hang', R: { k: [104, 108], h: [100, 168] }, propR: 'cane' }, red: { L: 'hang', R: 'hang' }, hero: { L: 'hang', R: 'hang' } };
  const act = (k) => { const b = { expr: 'nervous', blink: f < 40 ? 0 : blinkAt(n2, { hero: 5, boy: 3, lady: 6, old: 9, red: 4 }[k]), ...base[k] }, sway = q(1.2 * Math.sin(t * 5.2 + 0.6), 1);
    switch (id) {
      case 'hook': case 'five': return { ...b, look: sway, headTilt: q(sway * 3, 0), ...(k === 'hero' ? { expr: 'shock', L: BAL, R: BAL } : k === 'boy' ? { expr: 'shock' } : k === 'red' ? { L: 'cheeks', R: 'cheeks' } : {}) };
      case 'front': return k === 'hero' ? { ...b, expr: z(17) ? 'shock' : 'nervous', L: z(17) ? 'cheeks' : FISTS, R: z(17) ? 'cheeks' : FISTS, look: 0, up: -0.9, blink: 0, squash: sq(w(17), 0.04) } : { ...b, look: 0.6 };
      case 'back': return k === 'old' ? { ...b, expr: z(24) ? 'oops' : 'nervous', look: 0.4, up: -0.9 } : b;
      case 'run': { const go = z(27) && u < 0.86; return { ...b, expr: go ? (k === 'lady' ? 'gulp' : 'shock') : 'nervous', look: -1.3, blink: 0, ...(go && k !== 'lady' && k !== 'old' && k !== 'boy' ? { L: { k: [100, 60], h: [shk(24, 0.6) + 118, 20] }, R: { k: [100, 60], h: [118 - shk(24, 0.6), 20] } } : {}) }; }
      case 'stops': return { ...b, expr: z(34) ? { boy: 'smile', red: 'gulp', old: 'oops', hero: 'smile', lady: 'smile' }[k] : 'nervous', look: q(Math.sin(f * 0.16), 1), ...(k === 'boy' ? { L: 'up', R: 'up' } : {}) };
      case 'lady': return k === 'lady' ? { ...b, expr: z(40) ? 'smile' : 'neutral', look: -0.8, headTilt: 4 } : { ...b, expr: 'stern', look: 1 };
      case 'drop': return k === 'hero' ? { ...b, expr: 'angry', L: z(45) ? { k: [128, 40], h: [q(120 + shk(10, 0.9), 0), -40] } : 'hang', R: z(45) ? { k: [128, 40], h: [120, -40] } : { k: [112, 50], h: [q(168 + shk(8, 1), 0), 30] }, finger: z(45) ? 0 : 1, look: 1.3, blink: 0, squash: sq(w(45), 0.04) } : { ...b, expr: 'angry', look: 1.2, blink: 0, ...(k === 'boy' ? { L: 'hang', R: { k: [92, 30], h: [128, 10] } } : {}) };
      case 'no': return k === 'lady' ? { ...b, L: BAGUP, R: BAGUP, expr: z(50) ? 'stern' : 'squint', look: z(50) ? q(-1.2 * Math.sin((t - w(50)) * 13), 1) : -0.8, headTilt: z(50) ? q(9 * Math.sin((t - w(50)) * 13) * Math.exp(-(t - w(50)) * 1.4), 0) : 0, blink: 0 } : b;
      case 'break': { const i = EV.hits.findIndex((h) => t < h), nx = i < 0 ? 99 : EV.hits[i], pr = i > 0 ? EV.hits[i - 1] : i < 0 ? EV.hits[2] : -9, dn = clamp((nx - t) / 0.12), up_ = t - pr < 0.1 ? 1 - (t - pr) / 0.1 : 0, hit = Math.max(1 - dn, up_); return k === 'hero' ? { ...b, expr: i < 0 ? 'cheer' : 'angry', L: 'hang', R: i < 0 ? { k: [120, 40], h: [128, -30] } : { k: [lerp(132, 96, hit), lerp(-10, 40, hit)].map((v) => q(v, 0)), h: [q(lerp(132, 26, hit), 0), q(lerp(-110, 6, hit), 0)] }, propR: 'hammer', look: 0, blink: 0, squash: sq(EV.hits[2], 0.04) } : { ...b, expr: i < 0 ? 'shock' : 'nervous', L: 'cheeks', R: 'cheeks', look: k === 'boy' ? 0.8 : -0.8 }; }
      case 'boyout': case 'redout': case 'oldout': case 'heout': case 'sheout': { const who = CLIMB[id][0]; if (k !== who) return { ...b, expr: 'nervous', look: k === 'hero' || k === 'lady' ? (R[k].z > 0 ? -1 : 1) : 0.8, ...(k === 'lady' ? base.hero : {}) }; const s = R[k].st || 0, o = { ...b, look: s >= 3 ? 0 : 0, up: s < 3 ? -0.7 : 0.2, blink: 0, expr: s >= 4 ? (id === 'oldout' ? 'smile' : id === 'sheout' ? 'oops' : 'cheer') : s === 3 ? 'shock' : 'squint', propL: undefined, propR: s >= 4 && k === 'old' ? 'cane' : undefined };
        const arms = s === 0 ? [FISTS, FISTS] : s <= 2 ? [SILLH, SILLH] : s === 3 ? ['up', 'up'] : k === 'old' ? ['hang', base.old.R] : k === 'boy' ? ['up', 'up'] : k === 'lady' ? ['cheeks', 'hang'] : ['hang', 'hang']; if (k === 'boy' && s && s < 3) { arms[0] = arms[1] = { k: [84, 74], h: [74, 138] }; } if (k === 'lady' && s >= 4) o.look = q(Math.sin(f * 0.4), 1); return { ...o, L: arms[0], R: arms[1], squash: s === 4 ? sq(lerp(CLIMB[id][1], CLIMB[id][2], 0.78), 0.06) : 0 }; }
      case 'tips1': case 'tips2': case 'down': return R[k].in ? { ...b, expr: 'shock', blink: 0, look: 0.9, ...(k === 'hero' ? { L: BAL, R: BAL } : {}) } : { ...b, expr: 'shock', look: 1.3, blink: 0, ...(k === 'red' || k === 'boy' ? { L: 'cheeks', R: 'cheeks' } : {}) };
      case 'slide': return { ...b, expr: 'shock', blink: 0, look: k === 'hero' ? 1 : -1, headTilt: q(6 * Math.sin(f * 0.5), 0), ...(k === 'hero' ? { L: 'up', R: 'up' } : { L: BAGUP, R: BAGUP }) };
      case 'because': { const g = z(84); return { ...b, expr: g ? 'shock' : 'nervous', blink: 0, look: g ? { boy: 0, red: 0, old: 0 }[k] : { boy: 1, red: -1, old: 0.8 }[k], ...(k === 'old' ? (g ? { L: 'cheeks' } : {}) : g ? { L: 'cheeks', R: 'cheeks' } : {}), squash: g ? sq(w(84), 0.04) : 0 }; }
      case 'holding': return { ...b, expr: ['hero', 'lady'].includes(k) ? (z(88) ? 'shock' : 'nervous') : 'neutral', look: 0.6, blink: 0, ...(k === 'hero' && z(88) ? { L: BAL, R: BAL } : {}) };
      case 'two': return { ...b, expr: k === 'hero' ? (z(94) ? 'oops' : 'nervous') : z(96) ? 'gulp' : 'nervous', look: k === 'hero' ? (z(96) ? 1.4 : 0) : z(96) ? -1.4 : 0, headTilt: k === 'hero' && z(94) ? 5 : 0, ...(k === 'hero' && z(94) ? { R: { k: [104, 96], h: [58, 96] } } : {}) };
      case 'ifone': return k === 'hero' ? { ...b, L: SILLH, R: SILLH, expr: z(99) ? 'shock' : 'squint', look: z(99) ? 1 : 0, up: z(99) ? 0.2 : -0.7, blink: 0, squash: sq(w(100), 0.03) } : { ...b, expr: 'shock', look: 0, blink: 0 };
      case 'falls': return { ...b, L: BAGUP, R: BAGUP, expr: 'shock', look: u > 0.6 ? 1.2 : 0, up: u > 0.6 ? -0.5 : 0, blink: 0, headTilt: q(7 * Math.sin(f * 0.35), 0) };
      case 'puts': return { ...b, expr: z(108) ? 'sigh' : 'gulp', look: z(107) ? 0 : -1, up: -0.9, blink: 0, headTilt: z(107) ? 5 : 0 };
      case 'bags': return k === 'lady' ? { ...b, expr: 'gulp', look: -1.2, blink: 0 } : { ...b, expr: 'shock', look: 0, blink: 0, L: 'cheeks', R: 'cheeks' };
      case 'right': { const on = t >= EV.put - 0.12; return k === 'lady' ? { ...b, propL: undefined, propR: undefined, expr: on ? 'nervous' : 'gulp', L: on ? 'cheeks' : { k: [110, 100], h: [150, 150] }, R: on ? 'cheeks' : { k: [60, 100], h: [-20, 150] }, look: -1.3, up: -0.8, blink: 0 } : { ...b, expr: on ? 'shock' : 'nervous', look: -1.4, up: -0.6, blink: 0, squash: on ? sq(EV.put, 0.05) : 0 }; }
      case 'level': return { ...b, propL: undefined, propR: undefined, expr: 'shock', L: k === 'hero' ? BAL : 'cheeks', R: k === 'hero' ? BAL : 'cheeks', look: 0, blink: 0 };
      case 'still': { const g = t > w(118) + 0.62; return { ...b, propL: undefined, propR: undefined, expr: g ? (k === 'hero' ? 'grin' : 'smile') : 'gulp', L: g && k === 'lady' ? 'hang' : BAL.k ? { k: [112, 84], h: [104, 44] } : 'hang', R: g && k === 'lady' ? 'hang' : { k: [112, 84], h: [104, 44] }, look: g ? (k === 'hero' ? -1.3 : 1.3) : q(1.3 * Math.sign(Math.sin((t - w(118)) * 14)), 1), blink: 0 }; }
      case 'safe': return { ...b, expr: k === 'lady' ? 'oops' : k === 'red' ? 'beam' : 'laugh', ...(k === 'lady' ? { L: 'hang', R: 'chin', propL: undefined, propR: undefined, look: q(1.5 * Math.sin(f * 0.22), 1) } : k === 'old' ? { L: 'up' } : k === 'red' ? { L: 'thumbUp' } : { L: { k: [118, 10], h: [q(128 + shk(10, 0.5), 0), -84] }, R: { k: [118, 10], h: [q(128 - shk(10, 0.5), 0), -84] } }), blink: 0 };
      case 'gone': { const g = t > EV.fall1 + 0.25; return { ...b, expr: g ? 'shock' : k === 'boy' || k === 'hero' ? 'grin' : 'smile', look: g ? 1.5 : 0, blink: 0, ...(g && k !== 'old' ? { L: 'cheeks', R: 'cheeks' } : {}), squash: g ? sq(EV.fall1 + 0.27, 0.05) : 0 }; }
      case 'with': return k === 'hero' ? { ...b, expr: 'shock', L: 'cheeks', R: 'cheeks', look: z(136) ? 0 : -1, blink: 0, squash: sq(w(136), 0.03) } : { ...b, expr: 'oops', look: -1 };
      case 'no2': return { ...b, L: BAGUP, R: BAGUP, expr: 'smugsmile', look: 0, blink: 0, headTilt: q(5 * Math.sin((t - w(137)) * 12) * Math.exp(-(t - w(137)) * 2), 0) };
      case 'went': return { ...b, L: BAGUP, R: BAGUP, expr: u < 0.55 ? 'squint' : 'cheer', look: 0, blink: 0, headTilt: shk(4, 0.31) };
      case 'what': return k === 'lady' ? { ...b, expr: u > 0.55 ? 'wink' : 'smugsmile', look: u < 0.3 ? 0 : 0, blink: 0, squash: sq(w(148), 0.02) } : { ...b, expr: { hero: 'think', boy: 'shock', red: 'squint', old: 'stern' }[k], up: -0.85, look: { hero: 1.4, boy: 1.4, red: -1.4, old: 0.2 }[k] * (k === 'hero' || k === 'red' ? 1 : 1), headTilt: { hero: 8, boy: 6, red: -8, old: 0 }[k], blink: 0, ...(k === 'hero' ? { L: 'chin' } : {}) };
      default: return b; } };
  for (const k of ['old', 'red', 'boy', 'hero', 'lady', 'bags']) { const r = R[k]; if (!r) continue; const yaw = Math.atan2(C.pos[0] - r.x, C.pos[2] - r.z), roll = r.in ? -B.th * RAD * Math.cos(yaw) * (r.bag ? 1 : 0.6) : 0, sh = { x: r.x, y: r.y, z: r.z, yawAbs: yaw, roll, tint: L.tint, tintMix: 0.4, in: r.in };
    if (r.bag) { out.push(card(T_, 'bags', { sq: r.sq }, { who: 'bags', face: null, s: 0.9, ground: r.y, blobW: 1.3, ...sh })); continue; }
    const I = idle(ff, { hero: 3, boy: 5, lady: 7, old: 9, red: 2 }[k]), o = act(k), op = { ...o, headTilt: q(I.headTilt * 0.5 + (o.headTilt || 0), 1), look: q(o.look || 0, 1) }; if (r.walk !== undefined) op.walk = r.walk; if (r.tuck) op.tuck = r.tuck; for (const x in op) if (op[x] === undefined) delete op[x]; if (!op.squash) delete op.squash; op.back = 0;
    const fc = facesAt(f)[k], s = SIZE[k]; out.push(card(T_, k, op, { who: k, face: fc, s, sx: 1, ground: r.in ? r.y : r.st && r.st < 4 ? null : 0, alpha: r.alpha, glow: r.alpha ? 0.5 : 0, shadow: !r.alpha, ...sh })); }
  return out; };
export { WHO };
