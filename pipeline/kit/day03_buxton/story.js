// Day 3 - Laura Buxton and the balloon (true story, England 2001), ~53 s. Zelva-kit look on the Ricks Clips engine. 30 fps.
// Every shot keys on the exact start of a phrase in the voice (times.js). Grammar: hard cuts on the phrase, camera = HOLD -> ONE FAST MOVE
// -> HOLD, a person on screen and centred in every shot; "same name / same age / the families" = true split screen (two cameras, two sets).
import { M, idle, blinkAt, walk, q, clamp, lerp, lerp3, ramp } from './motion.js';
import { TM, EV, VDUR } from './times.js';
import { CHX } from './chx.js';
import { DU, dims, armMix } from './rig.js';
export const FPS = 30, TOTAL = Math.round(VDUR * 30);
export const GA = [0, 0, 0], FM = [0, 0, 3000], HL = [3000, 0, 0], MA = [-3000, 0, 0], HM = [3000, 0, 3000];
export const BIN = [-4.35, 0, -3.3], GATE = [24, 0, -2], ML1 = [-2.2, 0, -10.5];
const off = (O) => (x, y, z) => [O[0] + x, O[1] + y, O[2] + z];
const ga = off(GA), fm = off(FM), hl = off(HL), ma = off(MA), hm = off(HM);
const F = (t) => Math.round(t * 30), T = (k) => F(EV[k]);
const addv = (a, b) => a.map((v, i) => v + b[i]);

// shot list: id, light, size, camera cell, main person(s)
const PLAN = [
  ['hook', 'day', 'CU', 'frame 0: the string slips out of her hand, the balloon lifts off; hold -> fast push-in on "balloon" 0.4 s', 'l1'],
  ['again', 'day', 'MS', 'high angle, the balloon\'s view: its card swings in front, she reaches up; hold -> fast pull-away 0.45 s', 'l1'],
  ['miles', 'map', 'MS-WS', 'giant map: hold on Laura 2 -> fast crane-out on "forty miles" 0.6 s: Laura 1 tiny at the other end of the dotted line', 'l2'],
  ['ties', 'day', 'MS', 'hold (ties the card on) -> fast push-in on "It says" 0.4 s', 'l1'],
  ['says', 'day', 'CU', 'the card big under her face; hold -> short fast push-in on "Laura Buxton" 0.35 s', 'l1'],
  ['whoosh', 'day', 'MS', 'low; the balloon is ripped out of her hand -> fast pull-out on "whoosh" 0.35 s', 'l1'],
  ['roofs', 'day', 'MS', 'rooftops: the balloon tears past a roofer and on to the hills; hold -> fast arc 0.45 s', 'roofer'],
  ['south', 'day', 'MS', 'hilltop, sheep, fields far below: a walker points after it; fast arc 0.5 s with the balloon -> hold', 'walker'],
  ['hedge', 'day', 'MS', 'farmer behind the hedge: the balloon drops in from above, leaves burst; hold -> push-in on "hedge" 0.35 s', 'farmer'],
  ['picks', 'day', 'MCU', 'hold (the limp balloon in his hand) -> fast push-in on "trash" 0.4 s', 'farmer'],
  ['throws', 'day', 'MS', 'at the dustbin, the balloon swings over it; hold -> fast push-in on "away" 0.35 s', 'farmer'],
  ['reads', 'day', 'CU', 'hold: frozen, eyes on the card', 'farmer'],
  ['wait', 'day', 'CU', 'hold -> fast push-in to his eyes on "knows" 0.35 s', 'farmer'],
  ['turn', 'day', 'MCU', 'hold: his head turns slowly to the cottage next door', 'farmer'],
  ['nextdoor', 'day', 'MS-CU', 'over his shoulder: Laura 2 in the next garden; hold -> fast push past him to her face on "door" 0.35 s', 'l2'],
  ['same', 'day', 'CU', 'split screen, mirrored: hold -> fast push-in on "Same last" 0.35 s', ['l1', 'l2']],
  ['age', 'day', 'MS', 'split screen, mirrored birthday cakes: hold -> fast push-in on "same age" 0.4 s', ['l1', 'l2']],
  ['never', 'day', 'MS', 'hold (Laura 2 shrugs, shakes her head) -> push-in on "never" 0.35 s', 'l2'],
  ['who', 'day', 'CU', 'hold (she eyes the balloon) -> fast push-in on "who" 0.35 s', 'l2'],
  ['phone', 'room', 'CU', 'split screen: the two mums on the phone; hold -> fast push-in on "touch" 0.35 s', ['mum1', 'mum2']],
  ['meet', 'day', 'MS', 'two-shot: both run in and stop face to face -> fast push-in on "meet" 0.35 s', ['l1', 'l2']],
  ['weird', 'day', 'CU', 'hold: they slowly look at each other', ['l1', 'l2']],
  ['labs', 'day', 'MS', 'pop: a black Labrador in front of each; hold -> fast push-in 0.4 s', ['l1', 'l2']],
  ['rabbits', 'day', 'MCU', 'pop: a grey rabbit in each girl\'s arms; hold', ['l1', 'l2']],
  ['pigs', 'day', 'MCU', 'plop: a guinea pig lands on each head; fast push-in 0.35 s', ['l1', 'l2']],
  ['one', 'day', 'MS', 'both hold the one balloon; hold -> fast push-in on "Two Lauras" 0.4 s', ['l1', 'l2']],
  ['later', 'gold', 'MS', 'years later, 18, at the gate; hold -> fast push-in on "still friends" 0.45 s', ['l1t', 'l2t']],
  ['luck', 'day', 'CU', 'hold (she shrugs); the balloon rises behind her shoulder and peeks -> fast push-in on "looking" 0.4 s', 'l1'],
  ['end', 'day', 'CU', 'fast move onto the hook\'s first framing, hold: the string starts to slip, the loop closes', 'l1'],
];
const SPLIT = new Set(['same', 'age', 'phone']);
export const SHOTS = PLAN.map(([id, light, size, move], i, A) => ({ id, light, size, move, split: SPLIT.has(id), a: i ? F(TM[id]) : 0, b: i + 1 < A.length ? F(TM[A[i + 1][0]]) - 1 : TOTAL - 1 }));
export const shotAt = (f) => SHOTS.find((S) => f >= S.a && f <= S.b) || SHOTS[SHOTS.length - 1];
const SA = Object.fromEntries(SHOTS.map((S) => [S.id, S]));
const U = (S, f) => clamp((f - S.a) / Math.max(1, S.b - S.a));

// ---------- lights: bright, warm summer ----------
const base = { az: 58, el: 42, sky: '#e4f2ff', ground: '#b8c890', hemi: 1.75, sun: '#fff0cc', sunI: 1.75, fog: '#d8eefa', fogNear: 60, fogFar: 620,
  skyTop: '#4aa8ec', skyHor: '#e0f4fc', sat: 1.1, vig: 0.14, shadowExt: 12, tint: '#fffaf0' };
export const LIGHTS = { day: { ...base }, map: { ...base, az: 50, el: 55, fogNear: 200, fogFar: 1100, shadowExt: 20 },
  gold: { ...base, az: 40, el: 20, sun: '#ffc070', sunI: 2.2, sky: '#ffe4cc', hemi: 1.75, skyTop: '#ffb288', skyHor: '#ffe8b0', fog: '#ffe6b8', tint: '#ffeeda', sat: 1.14 },
  room: { ...base, sky: '#fff6e4', ground: '#d8b890', hemi: 2.1, sunI: 0.9, az: 75, el: 40, shadowExt: 6 } };
export const lightFor = (S) => ({ ...LIGHTS[S.light] });

// ---------- people ----------
const RD = Math.PI / 180, dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const orb = (P, az, el, d) => [P[0] + d * Math.cos(el * RD) * Math.sin(az * RD), P[1] + d * Math.sin(el * RD), P[2] + d * Math.cos(el * RD) * Math.cos(az * RD)];
export const burst = (f, t0, df, tEnd, cr = 0.2) => { const x = f / 30 - t0; if (x <= 0) return 0; if (x < df) return (1 - cr) * M.smooth(x / df); return 1 - cr + cr * clamp((x - df) / Math.max(0.1, tEnd - t0 - df)); };
export const MAIN = Object.fromEntries(PLAN.map((p) => [p[0], p[4]])), SIZE_OF = Object.fromEntries(PLAN.map((p) => [p[0], p[2]])), MOVE_OF = Object.fromEntries(PLAN.map((p) => [p[0], p[3]]));
export const mainOf = (f) => MAIN[shotAt(f).id];
export const HEAD_TOP = 160 * DU, CHIN = 70 * DU;
export const faceOf = (a) => { const s = a.s || 1; return [a.x, (a.y0 ?? a.y) - (dims(CHX[a.who], a.opts.pose).hcy + 30) * DU * s, a.z]; };

// spots
const L1P = ga(0, 0, 0), L2G = fm(9.5, 0, -1.9), FH = fm(-3, 0, -0.75), FB = fm(-3.75, 0, -3.5), FT = fm(3.3, 0, -2.4), RF = ga(2.3, 6.55, -15.45), PAIR = fm(9.4, 0, -1.8), GT = fm(...GATE);

// ---------- cameras: [az, el, d, fov, fx, face y (0..1 of the height)] around the face (or the pair's midpoint) ----------
const HOOK_A = [-10, -7, 1.62, 56, -0.05, 0.45];
const CAM = {
  hook: { A: HOOK_A, B: [-2, -5, 1.05, 54, -0.04, 0.44], t: EV.balloonw - 0.1, df: 0.5, dr: 0.1 },
  again: { A: [18, 28, 1.6, 52, 0.05, 0.48], B: [8, 34, 2.7, 52, 0, 0.5], t: EV.find - 0.25, df: 0.55 },
  miles: { A: [-6, 6, 1.75, 44, 0, 0.42], B: [6, 22, 5.6, 46, 0, 0.55], t: EV.forty - 0.1, df: 0.75, cr: 0.1 },
  ties: { A: [26, 4, 2.35, 44, -0.02, 0.4], B: [10, 2, 1.7, 44, -0.02, 0.38], t: EV.says - 0.1, df: 0.5 },
  says: { A: [-12, 4, 2.5, 42, 0, 0.32], B: [2, 3, 1.62, 42, 0, 0.31], t: EV.laura1 - 0.1, df: 0.45, cr: 0.2, dr: 0.34 },
  whoosh: { A: [-18, -8, 1.6, 54, -0.04, 0.46], B: [-6, -9, 2.9, 60, 0, 0.56], t: EV.whooshw - 0.03, df: 0.45 },
  roofs: { A: [-24, 3, 2.9, 46, 0, 0.42], B: [24, 11, 2.2, 46, 0, 0.42], t: EV.houses - 0.1, df: 0.55, cr: 0.24 },
  south: { A: [-32, 7, 3.5, 46, 0, 0.42], B: [22, 14, 2.35, 46, 0, 0.42], t: TM.south + 0.2, df: 0.6, cr: 0.24 },
  hedge: { A: [14, 4, 3.6, 44, 0, 0.42], B: [4, 2, 2.3, 44, 0, 0.42], t: EV.hedgew - 0.05, df: 0.45 },
  picks: { A: [-32, 0, 2.6, 44, -0.08, 0.4], B: [-8, 0, 1.6, 44, -0.08, 0.4], t: EV.trash - 0.15, df: 0.5, dr: 0.36, cr: 0.26 },
  throws: { A: [12, 8, 3.2, 44, 0, 0.36], B: [0, 3, 2.1, 44, 0, 0.36], t: EV.throwsw - 0.05, df: 0.5 },
  reads: { A: [-20, 3, 2.3, 42, -0.02, 0.36], B: [-8, 2, 1.7, 42, -0.02, 0.36], t: TM.reads + 0.3, df: 0.45 },
  wait: { A: [16, -4, 2.3, 42, 0, 0.42], B: [4, -2, 1.3, 42, 0, 0.44], t: EV.knows - 0.05, df: 0.5 },
  turn: { A: [-40, 3, 1.7, 48, -0.04, 0.42], B: [-26, 4, 2.2, 48, -0.08, 0.42], t: TM.turn + 0.4, df: 0.6 },
  nextdoor: { A: [-20, 6, 4.4, 44, 0, 0.45], B: [-5, 2, 1.45, 42, 0, 0.42], t: EV.door - 0.15, df: 0.48, cr: 0.1, dr: 0.03 },
  same: { A: [15, 3, 3.6, 34, -0.07, 0.38], B: [3, 0, 2.05, 34, 0.06, 0.45], t: EV.last - 0.1, df: 0.5, dr: 0.34, cr: 0.32 },
  age: { A: [-13, 6, 3.9, 36, 0.07, 0.33], B: [-2, 2, 2.35, 36, -0.06, 0.41], t: EV.samea - 0.25, df: 0.5, dr: 0.36, cr: 0.3 },
  never: { A: [24, 2, 3.0, 42, 0, 0.42], B: [10, 1, 1.9, 42, 0, 0.42], t: EV.neverw - 0.05, df: 0.45 },
  who: { A: [-20, -2, 2.2, 42, -0.05, 0.44], B: [-8, -1, 1.5, 42, -0.05, 0.44], t: EV.whow - 0.15, df: 0.45 },
  phone: { A: [-12, 3, 3.9, 34, -0.07, 0.38], B: [-2, 0, 2.15, 34, 0.06, 0.46], t: EV.touch - 0.15, df: 0.45, dr: 0.34, cr: 0.32 },
  meet: { A: [-6, 4, 3.9, 46, 0, 0.44], B: [2, 2, 2.4, 44, 0, 0.43], t: EV.meetw - 0.25, df: 0.5 },
  weird: { A: [22, -3, 3.3, 42, 0, 0.43], B: [2, -4, 2.1, 42, 0, 0.45], t: EV.weirder - 0.1, df: 0.45, dr: 0.24 },
  labs: { A: [-12, 5, 3.7, 44, 0, 0.36], B: [-2, 3, 2.4, 44, 0, 0.36], t: EV.lab + 0.02, df: 0.5 },
  rabbits: { A: [18, 4, 3.6, 42, 0, 0.35], B: [0, 1, 2.2, 42, 0, 0.37], t: EV.rabbit - 0.04, df: 0.45, dr: 0.26 },
  pigs: { A: [-17, 1, 3.6, 42, 0, 0.46], B: [2, 0, 2.2, 42, 0, 0.49], t: EV.pig + 0.06, df: 0.45, dr: 0.24 },
  one: { A: [18, -3, 3.8, 46, 0, 0.54], B: [-2, -2, 2.2, 46, 0, 0.56], t: EV.two - 0.1, df: 0.5, dr: 0.26, cr: 0.26 },
  later: { A: [-18, 4, 3.9, 42, 0, 0.5], B: [-4, 1, 2.3, 44, 0, 0.52], t: EV.still - 0.15, df: 0.55 },
  luck: { A: [26, 1, 2.4, 46, -0.05, 0.44], B: [2, 0, 1.3, 48, -0.07, 0.44], t: EV.looking - 0.1, df: 0.5, dr: 0.42, cr: 0.24 },
  end: { A: [26, 5, 2.0, 50, -0.02, 0.41], B: HOOK_A, t: TM.end + 0.15, df: 0.6, cr: 0 },
};
export const mainFaces = (f) => { const A = actorsRaw(f, null); return [].concat(mainOf(f)).map((w) => A.find((a) => a.who === w)); };
const aim = (c, P, s, half, fx, fy, asp) => {
  const th = Math.tan(c.fov / 2 * RD); let v = addv(c.pos, P.map((x) => -x)), d = Math.hypot(...v);
  const dmin = Math.max((HEAD_TOP * s) / ((fy - 0.02) * 2 * th), (112 * DU * s) / (0.86 * th * asp), half ? (half + 118 * DU * s) / (0.96 * th * asp) : 0);
  if (d < dmin) { v = v.map((x) => x * dmin / d); d = dmin; }
  const pos = addv(P, v), rn = Math.hypot(v[0], v[2]) || 1, sx = -fx * 2 * d * th * asp, up = Math.cos(Math.asin(clamp(v[1] / d, -1, 1)));
  return { ...c, pos, look: [P[0] + v[2] / rn * sx, P[1] - d * (1 - 2 * fy) * th / up, P[2] - v[0] / rn * sx] }; };
// impact kicks (frames): small, the face stays in its box
let KK = null; const KICKS = () => [{ f: T('whooshw') + 2, a: 0.05 }, { f: T('hedgew'), a: 0.05 }, { f: T('lab'), a: 0.035 }, { f: T('rabbit'), a: 0.03 }, { f: T('pig') + 3, a: 0.035 }, { f: T('waitw') + 2, a: 0.03 }];
export const camAt = (f, side = 0) => {
  const S = shotAt(f), c = CAM[S.id], dr = c.dr ?? 0.16, k = !c.B ? 0 : dr * M.smooth(clamp((f - S.a) / Math.max(1, F(c.t) - S.a))) + (1 - dr) * burst(f, c.t, c.df, (S.b + 1) / 30, c.cr ?? 0.2), B = c.B || c.A, p = c.A.map((v, i) => lerp(v, B[i], k));
  const m = mainFaces(S.a); let P, half = 0, sc = 1; const asp = (S.split ? 0.5 : 1) * 1080 / 1920;
  if (S.split) { P = faceOf(m[side]); if (side) p[0] = -p[0]; } else if (m.length > 1) { const a = faceOf(m[0]), b = faceOf(m[1]); P = lerp3(a, b, 0.5); half = S.id === 'meet' ? 0.36 : Math.hypot(a[0] - b[0], a[2] - b[2]) / 2; } else P = faceOf(m[0]);
  sc = m[0].s || 1;
  const o = aim({ pos: orb(P, p[0], p[1], p[2]), fov: p[3] }, P, sc, half, p[4], p[5], asp); o.roll = 0; o.flash = 0;
  for (const kk of (KK || (KK = KICKS()))) { const d = f - kk.f; if (d >= 0 && d < 7 && shotAt(kk.f) === S) { const s = (d % 2 ? -1 : 1) * kk.a * (1 - d / 7), D = dist(o.pos, o.look); o.look = addv(o.look, [s * D * 0.2, s * D * 0.3, 0]); o.roll += s * 20; } }
  return o; };
export const whipFrames = () => [];
export const CUTS = SHOTS.map((S) => ({ id: S.id, a: S.a, b: S.b }));
export const dofAt = (f) => { const S = shotAt(f), C = camAt(f), d = dist(C.pos, faceOf(mainFaces(f)[0]));
  const k = { miles: 0, again: 1.5, south: 2, roofs: 2, same: 3, age: 3, phone: 2, nextdoor: 5, says: 4, hook: 3, wait: 6, reads: 5 };
  return { focus: d, cinf: k[S.id] ?? 3.5, near: S.id === 'nextdoor' ? 1.4 : 0.25 }; };

// ---------- hands: world position of a card's hand (the string ends exactly there) ----------
const handAt = (f, who, side, dz = -0.012) => { const S = shotAt(f), a = actorsRaw(f, null).find((x) => x.who === who), C = camAt(f), o = CHX[who], s = a.s || 1;
  const h = armMix(o, a.opts.pose, side, a.opts[side < 0 ? 'L' : 'R'], dims(o, a.opts.pose))[2], x = h[0] * DU * s * (a.flip ? -1 : 1), yaw = Math.atan2(C.pos[0] - a.x, C.pos[2] - a.z);
  void S; return [a.x + x * Math.cos(yaw) + dz * Math.sin(yaw), a.y - h[1] * DU * s, a.z - x * Math.sin(yaw) + dz * Math.cos(yaw)]; };
const R0 = 0.2;
const knot = (p, r = R0) => [p[0], p[1] - r * 1.3, p[2]];

// ---------- the hook's balloon as a function of time after frame 0 (negative = the end shot, before the loop) ----------
const lift = (t) => (t > 0 ? 0.25 * t + 0.41 * t * t : t > -0.4 ? 0.25 * (t + (t * t) / 0.8) : -0.05);
const hookState = (f, t) => { const H = handAt(f, 'l1', 1), A = actorsRaw(f, null)[0]; H[1] -= A.y - A.y0 - idle(f, 1).bob; const L = lift(t), B = [H[0] + 0.02 + 0.06 * Math.sin(t * 2.2), H[1] + 0.52 + L, H[2] - 0.05];
  const tail = H[1] - 0.42 + L; const W = { balloon: { p: B, r: R0, rz: 0.06 * Math.sin(t * 2.6) } }, kn = knot(B);
  W.string = tail < H[1] ? [kn, lerp3(kn, H, 0.5), H, [H[0] + 0.02, (H[1] + tail) / 2, H[2]], [H[0] + 0.05 * Math.sin(t * 5), tail, H[2]]] : [kn, [H[0] + 0.03, lerp(kn[1], tail, 0.5), H[2]], [H[0] + 0.03 + 0.05 * Math.sin(t * 7), tail, H[2]]];
  W.card = { p: [H[0] + 0.03, kn[1] - 0.17, H[2] + 0.03], s: 0.2, rz: 0.1 * Math.sin(t * 3.4), ry: 0.35 * Math.sin(t * 2.7), face: true }; return W; };

export const worldAt = (f) => {
  const S = shotAt(f), t = f / 30, u = U(S, f), W = { petals: ['day', 'gold'].includes(S.light) && S.id !== 'south' ? 16 : 0, birds: null, wind: [], burst: [] };
  const lt = (f - S.a) / 30, C = camAt(f), yawC = Math.atan2(C.pos[0] - C.look[0], C.pos[2] - C.look[2]), right = [Math.cos(yawC), 0, -Math.sin(yawC)], fwd = [-Math.sin(yawC), 0, -Math.cos(yawC)];
  const rel = (P, r, y, z) => [P[0] + right[0] * r + fwd[0] * z, P[1] + y, P[2] + right[2] * r + fwd[2] * z];   // camera-relative offset (right, up, away)
  const FC = faceOf(mainFaces(f)[0]);
  if (['hook', 'whoosh', 'again', 'end', 'luck'].includes(S.id)) W.birds = [-4, 16, -40];
  switch (S.id) {
    case 'hook': Object.assign(W, hookState(f, lt)); break;
    case 'end': Object.assign(W, hookState(f, (f - TOTAL) / 30)); break;
    case 'again': { const k = M.easeIn(ramp(f, S.a, S.b)), P = rel(FC, -0.36 - 0.1 * k, 1.02 + 0.5 * k, -0.66), cd = rel(FC, -0.27, 0.5 + 0.42 * k, -0.5 - 0.3 * k); W.balloon = { p: addv(cd, [0, 0.62, 0]), r: R0 };
      W.string = [knot(W.balloon.p), addv(cd, [0.02, 0.12, 0]), addv(cd, [0.05, -0.16, 0]), addv(cd, [0.05 + 0.06 * Math.sin(t * 5), -0.42, 0])]; W.card = { p: cd, s: 0.28, rz: 0.14 * Math.sin(t * 3.1), ry: 0.4 * Math.sin(t * 2.3), face: true }; void P; break; }
    case 'miles': { const k = M.smooth(ramp(f, T('forty'), S.b + 6)) * 0.8 + 0.06, p = ma(ML1[0] * (1 - k) + 0.35 * Math.sin(k * Math.PI), 1.35 + 0.35 * Math.sin(k * 3.1), ML1[2] * (1 - k)); W.balloon = { p, r: 0.3, rz: -0.15 }; W.string = [knot(p, 0.3), addv(p, [0.02, -0.7, -0.08]), addv(p, [0.06 * Math.sin(t * 4), -1.0, -0.12])]; W.strR = 0.012; W.card = { p: addv(p, [0, -0.62, 0]), s: 0.3, face: true }; break; }
    case 'ties': { const hl_ = handAt(f, 'l1', -1, 0.05), hr = handAt(f, 'l1', 1, 0.05), c = lerp3(hl_, hr, 0.5), wob = f < T('says') ? 0.02 * Math.sin(t * 16) : 0, cd = addv(c, [0, -0.03 + wob, 0]), B = rel(FC, 0.44, 0.42 + 0.02 * Math.sin(t * 2), 0.12);
      W.balloon = { p: B, r: R0, rz: -0.1 + 0.04 * Math.sin(t * 2.2) }; W.string = [knot(B), rel(FC, 0.34, -0.12, 0.04), addv(rel(cd, 0.12, 0.13, 0), [0, 0, 0]), addv(cd, [0, 0.075, 0.02])]; W.card = { p: cd, s: 0.27, rz: 0.05 * Math.sin(t * 8) * (f < T('says') ? 1 : 0), face: true, thumbs: CHX.l1.skin }; break; }
    case 'says': { const cd = rel(FC, 0, -0.325, -0.33); W.card = { p: cd, s: 0.42, rz: 0.025 * Math.sin(t * 2.4), face: true, thumbs: CHX.l1.skin }; const B = rel(FC, 0.4, 0.42, 0.5); W.balloon = { p: B, r: R0 }; W.string = [knot(B), rel(FC, 0.36, -0.1, 0.4), rel(FC, 0.3, -0.5, 0.3)]; break; }
    case 'whoosh': { const f0 = T('whooshw') - 3, H = handAt(f, 'l1', 1); if (f < f0) { const B = addv(H, [0.03, 0.68, -0.05]); W.balloon = { p: B, r: R0, rz: 0.05 * Math.sin(t * 9) }; W.string = [knot(B), lerp3(knot(B), H, 0.5), H, addv(H, [0.02, -0.25, 0])]; W.card = { p: addv(H, [0.03, 0.25, 0.03]), s: 0.2, face: true, rz: 0.12 * Math.sin(t * 8) }; }
      else { const k = (f - f0) / 30, y = 0.68 + 3.2 * k + 7 * k * k, B = addv(H, [0.03 - 1.0 * k, y, -0.05 - 6 * k * k]); W.balloon = { p: B, r: R0, rz: 0.2 }; W.string = [knot(B), addv(B, [0.06, -0.55, 0]), addv(B, [0.12 + 0.05 * Math.sin(t * 20), -0.95, 0])]; W.card = { p: addv(B, [0.05, -0.45, 0.02]), s: 0.2, face: true, rz: 0.5 * Math.sin(t * 13) }; W.wind.push({ p: B, v: [-0.2, 1, -0.2], n: 7, len: 0.9, w: 0.24, off: 0.4 }); W.gust = clamp(1 - (k - 0.5)); } break; }
    case 'roofs': { const f0 = S.a - 2, k = (f - f0) / 30; const p = k < 0.62 ? lerp3(rel(FC, -1.5, 0.5, 1.6), rel(FC, 0.62, 0.36, -0.35), k / 0.62) : addv(FC, lerp3([0.95, 0.5, -1.2], [5.5, 7.5, -46], M.smooth((k - 0.62) / 1.2) * 0.9)); const v = k < 0.62 ? [1, -0.05, 0.6] : [0.15, 0.2, -1]; W.balloon = { p, r: k < 0.62 ? R0 : lerp(R0, 0.7, clamp((k - 0.62) / 1.1)), rz: -0.5 }; const s = k < 0.62 ? 1 : 1 + 2.2 * clamp((k - 0.62) / 1.1); W.string = [knot(p, W.balloon.r), addv(p, [-0.2 * s, -0.5 * s, 0]), addv(p, [-0.45 * s, -0.62 * s + 0.04 * Math.sin(t * 20), 0])]; W.strR = 0.0055 * s; W.card = { p: addv(p, [-0.2 * s, -0.52 * s, 0.02]), s: 0.2 * s, face: true, rz: 0.4 + 0.3 * Math.sin(t * 15) }; if (k < 0.8) W.wind.push({ p, v, n: 6, len: 0.9, w: 0.2 }); W.gust = clamp(1 - k); break; }
    case 'south': { const k = lt / 1.45, p = addv(FC, lerp3([-0.75, 0.38, -1.7], [2.4, -3.4, -38], M.smooth(k))), s = lerp(1.1, 4.2, k); W.balloon = { p, r: R0 * s, rz: -0.35 }; W.string = [knot(p, R0 * s), addv(p, [-0.15 * s, -0.5 * s, 0]), addv(p, [-0.35 * s, -0.75 * s + 0.05 * Math.sin(t * 18), 0])]; W.strR = 0.0055 * s; W.card = { p: addv(p, [-0.14 * s, -0.5 * s, 0.03]), s: 0.2 * s, face: true, rz: 0.3 * Math.sin(t * 14) }; W.wind.push({ p, v: [0.3, -0.3, -1], n: 5, len: 1.4 * s, w: 0.2 * s, th: 0.012 * s }); break; }
    case 'hedge': { const f1 = T('hedgew'), G = fm(-2.58, 1.13, 0.12), k = clamp((f - S.a) / (f1 - S.a)), p = f < f1 ? lerp3(addv(G, [0.55, 1.75, 0]), G, k * k * 0.75 + k * 0.25) : addv(G, [0, 0.05 * Math.abs(Math.sin((f - f1) * 0.5)) * Math.exp(-(f - f1) * 0.12), 0]); W.balloon = { p, r: 0.17, rz: f < f1 ? 0.3 * Math.sin(t * 6) : 0.35, sq: f >= f1 ? 0.25 * Math.exp(-(f - f1) * 0.2) : 0, limp: true };
      W.string = f < f1 ? [knot(p, 0.17), addv(p, [0.06, -0.45, 0]), addv(p, [0.1 * Math.sin(t * 6), -0.62, 0])] : [knot(p, 0.17), addv(G, [0.12, -0.2, 0.34]), addv(G, [0.14, -0.42, 0.36])]; W.card = f < f1 ? { p: addv(p, [0.06, -0.42, 0.02]), s: 0.2, face: true, rz: 0.3 * Math.sin(t * 9) } : { p: addv(G, [0.14, -0.42, 0.39]), s: 0.22, face: true, rz: 0.12 }; if (f >= f1) W.burst.push({ p: G, k: (f - f1) / 26, n: 40 }); break; }
    case 'picks': case 'throws': { const H = handAt(f, 'farmer', 1, 0.05), sw = S.id === 'throws' ? 0.22 * Math.sin(lt * 7) * (1 - u) : 0.08 * Math.sin(t * 3), p = addv(rel(H, 0.24 * Math.sin(sw), -0.24, 0), [0, 0, 0]); W.balloon = { p, r: 0.165, rz: Math.PI + 0.25 + sw, sq: -0.12, limp: true }; const up = rel(H, 0, 0, 0); W.string = [rel(p, 0.05, 0.21, 0), up, rel(H, 0.05, -0.16, -0.03), rel(H, 0.1, -0.34, -0.03)]; W.card = { p: rel(H, 0.17, -0.42, -0.06), s: 0.2, rz: -0.2 + sw * 1.4, ry: 0.3 * Math.sin(t * 2.2), face: true }; break; }
    case 'reads': { W.card = { p: rel(FC, 0.0, -0.315, -0.3), s: 0.36, rz: -0.05 + 0.012 * Math.sin(t * 5), face: true, thumbs: CHX.farmer.skin }; break; }
    case 'wait': case 'turn': { if (S.id === 'turn') { const H = handAt(f, 'farmer', -1, 0.03); W.card = { p: addv(H, [0, 0.03, 0]), s: 0.2, rz: 0.08, face: true, thumbs: CHX.farmer.skin }; } break; }
    case 'who': { const H = handAt(f, 'l2', 1), B = addv(rel(H, 0.05, 0.42, 0), [0, 0.02 * Math.sin(t * 2.4), 0]); W.balloon = { p: B, r: 0.19, rz: 0.12, limp: true }; W.string = [knot(B, 0.19), lerp3(knot(B, 0.19), H, 0.5), H, addv(H, [0.02, -0.14, 0])]; W.card = { p: rel(H, 0.02, -0.2, -0.03), s: 0.2, rz: 0.08 * Math.sin(t * 3), face: true }; break; }
    case 'one': { const a = handAt(f, 'l1', 1), b = handAt(f, 'l2', 1), H = lerp3(a, b, 0.5), B = addv(H, [0, 0.98 + 0.015 * Math.sin(t * 2.4), 0]); W.balloon = { p: B, r: R0, rz: 0.05 * Math.sin(t * 2) }; W.string = [knot(B), lerp3(knot(B), H, 0.5), H, addv(H, [0, -0.1, 0])]; W.card = { p: addv(rel(H, 0, -0.2, -0.05), [0, 0, 0]), s: 0.26, rz: 0.05 * Math.sin(t * 3), face: true }; if (f >= T('two')) W.confetti = { p: addv(H, [0, 0.3, -0.1]), k: (f - T('two')) / 34 }; break; }
    case 'later': { const p = addv(GT, [0.03 * Math.sin(t), 2.12 + 0.03 * Math.sin(t * 2), -0.12]); W.balloon = { p, r: 0.2, rz: 0.12 * Math.sin(t * 1.7) }; W.string = [knot(p, 0.22), addv(GT, [0.02, 1.4, 0.1]), addv(GT, [0, 0.95, 0.38])]; break; }
    case 'luck': { const k = M.smooth(ramp(f, T('or') - 6, T('or') + 26)), k2 = M.smooth(ramp(f, T('looking') - 4, T('looking') + 14)), p = rel(FC, lerp(lerp(1.15, 0.5, k), 0.42, k2), lerp(-0.25, 0.14, k) + 0.02 * Math.sin(t * 3), 0.34); W.balloon = { p, r: R0, rz: lerp(0.0, 0.32, k2) }; W.string = [knot(p), addv(p, [0.02, -0.55, 0]), addv(p, [0.05, -1.0, 0])]; break; }
  }
  if (S.id === 'meet' && f >= T('meetw')) W.confetti = null;
  return W;
};

// ---------- actors ----------
const SC = 1.15;
const card = (T_, who, opts, pos, extra = {}) => ({ who, opts, key: who + JSON.stringify(opts), draw: (p) => { const g = p.g; g.save(); g.translate(300, 975); g.scale(SC, SC); T_.zrick(g, CHX[who], opts); g.restore(); }, x: pos[0], y: pos[1], z: pos[2], ...extra });
const animal = (T_, key, fn, pos, extra = {}) => ({ key: key, draw: (p) => { const g = p.g; g.save(); g.translate(300, 975); g.scale(SC, SC); fn(g); g.restore(); }, x: pos[0], y: pos[1], z: pos[2], ...extra });
const opt = (f, seed, o = {}) => { const I = idle(f, seed); return { ...o, blink: o.blink ?? blinkAt(f, seed), headTilt: q(I.headTilt + (o.headTilt || 0), 1) }; };
export const actorsAt = (f, T_, side) => actorsRaw(f, T_, side);
const pop = (f, f0, n = 7) => (f < f0 ? 0 : M.back(clamp((f - f0) / n), 2.2));
const actorsRaw = (f, T_) => {
  const S = shotAt(f), out = [], tint = lightFor(S).tint, t = f / 30, u = U(S, f);
  const st = (who, seed, o, pos, extra = {}) => out.push(card(T_, who, opt(f, seed, o), [pos[0], pos[1] + idle(f, seed).bob, pos[2]], { y0: pos[1], ground: pos[1], tint, ...extra }));
  const hit = (k, a = 0.05) => { const d = f - T(k); return d >= 0 && d < 6 ? q(a * (1 - d / 6) * (d % 2 ? -1 : 1), 3) : 0; };
  const sway = q(0.5 * Math.sin(t * 3.1), 1);
  switch (S.id) {
    case 'hook': { const k = f - F(EV.letgo) - 1, hop = (n, w) => (k > n && k < n + w ? 0.13 * Math.sin((k - n) / w * Math.PI) : 0), jy = hop(3, 11) + hop(17, 12); st('l1', 1, { expr: k < 0 ? 'nervous' : 'shock', L: k < 2 ? 'hang' : { a: 'hang', b: 'up', t: q(M.smooth(ramp(k, 2, 9)), 1) }, R: 'up', up: k > 1, look: 0.7, headTilt: 3 + 3 * ramp(f, 0, 20), hairSway: jy ? q(-14 * jy, 1) : sway, blink: 0 }, addv(L1P, [0, jy, 0]), { y0: L1P[1] }); break; }
    case 'end': { const k = f > TOTAL - 9; st('l1', 1, { expr: k ? 'nervous' : 'smile', L: 'hang', R: 'up', look: k ? 0.7 : 0.1, headTilt: 3, hairSway: sway, blink: f > S.a + 12 && f < S.a + 16 ? 1 : 0 }, L1P); break; }
    case 'again': st('l1', 1, { expr: 'shock', L: 'up', R: 'up', look: -0.4, headTilt: -4, hairSway: sway, blink: 0, squash: q(0.03 * Math.sin(f * 0.6), 3) }, L1P); break;
    case 'miles': st('l2', 4, { expr: f < T('forty') + 12 ? 'smile' : 'grin', L: 'hip', R: f < T('forty') + 12 ? 'hang' : 'wave', look: 0, headTilt: 3 }, ma(0, 0.02, 0)); st('l1', 1, { expr: 'shock', L: 'up', R: 'up', headTilt: q(6 * Math.sin(t * 6), 0) }, ma(ML1[0], 0.02, ML1[2]), { s: 1.7 }); break;
    case 'ties': { const k = f < T('says'); st('l1', 1, { expr: k ? 'think' : 'grin', L: { a: 'hold', b: 'hug', t: k ? q(0.5 + 0.5 * Math.sin(t * 16), 1) : 0 }, R: 'hold', look: k ? 0.2 : 0, headTilt: k ? 7 : -3, hairSway: sway }, L1P); break; }
    case 'says': st('l1', 1, { expr: f >= T('laura1') ? 'beam' : 'smile', L: 'hug', R: 'hug', headTilt: f >= T('laura1') ? 6 : -2, hairSway: sway, squash: hit('laura1', 0.03) }, L1P); break;
    case 'whoosh': { const f0 = T('whooshw') - 3, k = f - f0; st('l1', 1, { expr: k < 0 ? 'beam' : 'shock', L: k < 0 ? 'hip' : { a: 'hang', b: 'up', t: q(ramp(k, 2, 9), 1) }, R: 'up', up: k >= 0, look: k < 0 ? 0 : 0.2, headTilt: k < 0 ? 3 : -5, hairSway: k < 0 ? sway : q(-2.4 * Math.exp(-k * 0.08) * Math.cos(k * 0.4), 1), squash: k >= 0 && k < 8 ? q(-0.09 * (1 - k / 8), 3) : 0, blink: 0 }, [L1P[0], L1P[1] + (k > 0 && k < 10 ? 0.12 * Math.sin(k / 10 * Math.PI) : 0), L1P[2]], { y0: L1P[1] }); break; }
    case 'roofs': { const k = f - S.a; st('roofer', 14, { expr: k < 9 ? 'smile' : k < 34 ? 'shock' : 'think', L: k < 9 ? 'hang' : 'wave', R: 'holdUp', propR: 'hammer', look: k < 9 ? -0.6 : k < 18 ? 0.8 : 0.9, headTilt: k < 9 ? 0 : k < 22 ? -11 : 5, squash: k >= 8 && k < 18 ? 0.05 : 0 }, RF, { ground: null }); break; }
    case 'south': st('walker', 17, { expr: f < T('england') ? 'shock' : 'grin', L: 'holdUp', propL: 'stick', R: 'pointUp', look: 0.7, headTilt: 4 }, hl(0, 0, 0)); break;
    case 'hedge': { const k = f >= T('hedgew'); st('farmer', 7, { expr: k ? 'shock' : 'think', L: k ? 'wave' : 'hip', R: k ? 'wave' : 'hang', look: 0.7, headTilt: k ? -7 : 5, squash: hit('hedgew', 0.06), blink: k ? 0 : undefined }, FH); break; }
    case 'picks': { const k = f >= T('trash') - 2; st('farmer', 7, { expr: k ? 'stern' : 'think', L: k ? 'hip' : 'chin', R: { a: 'holdUp', b: 'point', t: 0.35 }, look: 0.7, headTilt: k ? -6 : 7, squash: hit('trash', 0.03) }, fm(-5.6, 0, -3.8)); break; }
    case 'throws': { const k = M.smooth(ramp(f, S.a + 4, T('throwsw'))); st('farmer', 7, { expr: 'bored', L: 'hang', R: { a: 'holdUp', b: 'point', t: q(k, 2) }, look: 0.6, blink: 0, headTilt: q(-4 + 8 * k, 0) }, fm(-4.75, 0, -3.6)); break; }
    case 'reads': { const k = f >= T('card'); st('farmer', 7, { expr: k ? 'nervous' : 'think', L: 'hug', R: 'hug', look: k ? 0 : q(0.7 * Math.sin((f - S.a) * 0.25), 1), headTilt: k ? 0 : 5, blink: k ? 0 : undefined }, fm(-5.3, 0, -4.2)); break; }
    case 'wait': { const k = f >= T('knows'); st('farmer', 7, { expr: 'shock', L: k ? 'cheeks' : 'chin', R: k ? 'cheeks' : 'hang', look: 0, headTilt: k ? 0 : -5, blink: f > S.a + 14 && f < S.a + 18 ? 1 : 0, squash: hit('waitw', 0.04) }, fm(-5.3, 0, -4.2)); break; }
    case 'turn': { const k = M.smooth(ramp(f, S.a + 5, S.b - 4)); st('farmer', 7, { expr: k > 0.75 ? 'shock' : 'think', L: 'holdUp', R: { a: 'hang', b: 'point', t: q(M.smooth(ramp(f, S.a + 14, S.b - 6)), 1) }, look: q(-0.6 + 1.7 * k, 2), headTilt: q(-6 + 12 * k, 0), blink: 0 }, FT); break; }
    case 'nextdoor': { const k = f >= T('door') + 6; st('l2', 4, { expr: k ? 'grin' : 'smile', L: 'hip', R: 'wave', look: k ? 0 : -0.5, headTilt: q(4 + 5 * Math.sin(t * 9), 0) }, L2G);
      if (T_ && f < T('door') + 6) { const C = camAt(S.a).pos, P = lerp3(L2G, [C[0], 0, C[2]], 0.6), d = [L2G[2] - C[2], 0, -(L2G[0] - C[0])], n = Math.hypot(d[0], d[2]); st('farmer', 7, { expr: 'neutral', back: true, L: 'hang', R: 'hang' }, [P[0] + d[0] / n * 0.47, 0, P[2] + d[2] / n * 0.47], { s: 0.82 }); } break; }
    case 'same': { const k = f >= T('last'); const o = (e, sd) => ({ expr: e, L: sd ? 'hip' : k ? 'wave' : 'hang', R: sd ? (k ? 'wave' : 'hang') : 'hip', look: k ? (sd ? -0.6 : 0.6) : 0, headTilt: (sd ? -1 : 1) * (k ? 7 : 3), squash: hit('last', 0.04) });
      st('l1', 1, o(k ? 'grin' : 'smile', 0), ga(-1.2, 0, 0.6)); st('l2', 4, o(k ? 'grin' : 'smile', 1), L2G); break; }
    case 'age': { const k = f >= T('samea'); const o = (sd) => ({ expr: k ? 'laugh' : 'beam', front: 'cake', fl: f % 60, L: 'hug', R: 'hug', headTilt: (sd ? -1 : 1) * (k ? 6 : 2), frontHandY: 150, frontHandX: 56, squash: hit('samea', 0.04) });
      st('l1', 1, o(0), ga(1.6, 0, 0.4)); st('l2', 4, o(1), fm(7.4, 0, -1.6)); break; }
    case 'never': { const k = f >= T('neverw') - 3; st('l2', 4, { expr: k ? 'nervous' : 'neutral', L: k ? 'shrug' : 'hang', R: k ? 'shrug' : 'hang', look: 0, headTilt: q(k ? 7 * Math.sin((f - S.a) * 0.5) : 0, 0) }, fm(8.2, 0, -1.6)); break; }
    case 'who': st('l2', 4, { expr: f >= T('whow') ? 'think' : 'smirk', L: f >= T('whow') ? 'chin' : 'hip', R: 'reach', look: 0.8, headTilt: -5 }, fm(10.6, 0, -2.2)); break;
    case 'phone': { const k = f >= T('touch') - 2; st('mum1', 9, { expr: k ? 'shock' : 'smile', L: 'ear', propL: 'handset', R: k ? 'wave' : 'hip', look: 0.6, headTilt: -3, squash: hit('touch', 0.04) }, hm(-10, 0, -0.35)); st('mum2', 12, { expr: k ? 'shock' : 'smile', R: 'ear', propR: 'handset', L: k ? 'wave' : 'hip', look: -0.6, headTilt: 3, squash: hit('touch', 0.04) }, hm(10, 0, -0.35)); break; }
    case 'meet': { const k = M.easeOut(ramp(f, S.a - 4, T('meetw') - 2)), r = k < 0.97, w = walk(f, S.a, 2.6, 0.5), x = lerp(0.68, 0.33, k), b = r ? 0.05 * Math.abs(Math.sin(f * 0.55)) : 0, z = f >= T('meetw'); st('l1', 1, { expr: z ? 'laugh' : 'grin', L: r ? 'hang' : 'up', R: r ? 'wave' : 'holdUp', look: 0.7, walk: r ? q(w.phase, 1) : null, headTilt: 4, hairSway: r ? q(1.5 * Math.sin(f * 0.55), 1) : sway }, addv(PAIR, [-x, b, 0]), { y0: PAIR[1] }); st('l2', 4, { expr: z ? 'laugh' : 'grin', L: r ? 'wave' : 'holdUp', R: r ? 'hang' : 'up', look: -0.7, walk: r ? q(w.phase + 0.4, 1) : null, headTilt: -4 }, addv(PAIR, [x, b, 0]), { y0: PAIR[1] }); break; }
    case 'weird': { const k = M.smooth(ramp(f, S.a + 6, T('weirder') + 6)); for (const [w, s, sd] of [['l1', 1, 1], ['l2', 4, -1]]) st(w, s, { expr: k > 0.5 ? 'nervous' : 'smile', L: 'hang', R: 'hang', look: q(sd * 1.1 * k, 1), headTilt: q(sd * -5 * k, 0), blink: 0 }, addv(PAIR, [-sd * 0.31, 0, 0.3])); break; }
    case 'labs': { const k = pop(f, T('lab') - 2), z = f >= T('lab'); for (const [w, s, sd] of [['l1', 1, 1], ['l2', 4, -1]]) { st(w, s, { expr: z ? 'beam' : 'smirk', L: z ? 'up' : 'hip', R: z ? 'up' : 'hip', look: z ? 0 : sd * 0.5, headTilt: sd * 4, squash: hit('lab', 0.05) }, addv(PAIR, [-sd * 0.36, 0, -0.1])); }
      if (z || k > 0) for (const sd of [1, -1]) { const o = { open: 1, wag: q(Math.sin(f * 0.9), 1), tilt: sd * (4 + 4 * Math.round(Math.sin(f * 0.16))), look: sd, collar: sd > 0 ? '#e2332e' : '#3a9ae0' }; out.push(animal(T_, 'lab' + JSON.stringify(o), (g) => T_.zlab(g, o), addv(PAIR, [-sd * 0.37, -0.75 * (1 - k), 0.36]), { ground: k > 0.9 ? 0 : null, flip: sd < 0, s: 0.86, tint, order: 3 })); } break; }
    case 'rabbits': case 'pigs': { const rb = S.id === 'rabbits', T1 = T(rb ? 'rabbit' : 'pig') - (rb ? 2 : 0), z = f >= T1; for (const [w, s, sd] of [['l1', 1, 1], ['l2', 4, -1]]) st(w, s, rb ? { expr: z ? 'grin' : 'smirk', L: z ? 'hug' : 'hang', R: z ? 'hug' : 'hang', front: z ? 'rabbit' : null, frontHandY: 172, frontHandX: 44, ear: q(0.5 + 0.5 * Math.sin(f * 0.5 + sd), 1), look: z ? 0 : sd * 0.7, headTilt: sd * (z ? -4 : 3), squash: z ? hit('rabbit', 0.07) : 0 }
        : { expr: z ? 'shock' : 'smirk', L: z ? 'cheeks' : 'hang', R: z ? 'cheeks' : 'hang', onHead: z ? 'pig' : null, ear: q(0.5 + 0.5 * Math.sin(f * 0.6 + sd), 1), look: z ? 0 : -sd * 0.6, headTilt: 0, squash: z && f - T1 < 7 ? q(0.1 * (1 - (f - T1) / 7), 3) : 0, blink: z ? 0 : undefined }, addv(PAIR, [-sd * 0.34, 0, rb ? 0.2 : 0.1])); break; }
    case 'one': { const z = f >= T('two'); st('l1', 1, { expr: z ? 'laugh' : 'smile', L: 'hip', R: { a: 'holdUp', b: 'hug', t: 0 }, look: z ? 0 : 0.5, headTilt: 5, squash: hit('two', 0.04), hairSway: sway }, addv(PAIR, [-0.4, 0, 0.2])); st('l2', 4, { expr: z ? 'laugh' : 'smile', L: 'hip', R: 'holdUp', look: z ? 0 : 0.5, headTilt: 5, squash: hit('two', 0.04) }, addv(PAIR, [0.4, 0, 0.2]), { flip: true }); break; }
    case 'later': { const z = f >= T('still') - 3; st('l1t', 1, { expr: z ? 'laugh' : 'beam', L: 'hang', R: z ? 'hug' : 'hold', look: 0.6, headTilt: z ? 8 : 4 }, addv(GT, [-0.33, 0, 0])); st('l2t', 4, { expr: z ? 'laugh' : 'smile', L: 'hold', R: 'hang', look: -0.6, headTilt: z ? -8 : -3 }, addv(GT, [0.33, 0, 0.02])); break; }
    case 'luck': { const k2 = M.smooth(ramp(f, T('looking') - 2, T('looking') + 12)), a = f < T('or') - 2; st('l1', 1, { expr: a ? 'think' : k2 > 0.5 ? 'nervous' : 'neutral', L: a ? 'shrug' : 'hang', R: a ? 'shrug' : 'hang', look: q(1.2 * k2, 1), headTilt: q(a ? 6 : -5 * k2, 0), hairSway: sway, blink: a ? undefined : 0 }, ga(-0.8, 0, 0.3)); break; }
  }
  return out;
};
export const fxAt = () => [];
