// recurring people + the rig of the story, in local set coordinates
import { tw, A, G, sh, sm, bu, ei, jerk, nz, clamp, lerp, CHX } from './engine.js'; import { POSE, mixPose, joints } from './rig.js';
export { POSE, mixPose, tw, sh, A, G };
const S = Math.sin;
// index of each person in a crew shot
export const P_ = 0, D_ = 1, G_ = 2, PE = 3, F_ = 4, AN = 5, B5 = 6;
export const baby = (t, o = {}) => { const p = { hip: [0, -210], tor: 3 * S(t * 1.7), FL: [-46, -96], FR: [46, -90], kL: [-70, -150], kR: [70, -150], L: [-66, -330], R: [66, -330], legsFront: 1, expr: 'cry2', look: 0, hs: 1.45, ...o.p, ho: [0, -31] }; return { o: CHX.boy2, p, J: joints(p), x: o.x ?? 60, y: o.y ?? -152, s: o.s ?? 0.45, r: o.r ?? 4 }; };
// ---- the flying rig ----
export const swayT = (t, k = 1, o = {}) => ({ p: [0.10 * k * S(t * 0.53), 0.07 * k * S(t * 0.9), 0], rz: 1.5 * k * S(t * 0.71) + 0.5 * k * S(t * 1.9), ...o });
export const flick = (t) => 0.88 + 0.12 * S(t * 23) * S(t * 13.7) + 0.05 * S(t * 41);
// slots on the plate, seen from the camera: [x, z]; z = towards the camera
export const SLOT = { peter: [-0.24, -0.12], doris: [-0.65, -0.3], gunter: [0.205, -0.34], petra: [0.55, -0.06], frank: [-0.56, 0.4], andi: [-0.15, 0.6], boy5: [0.27, 0.5] };
const NAMES = ['peter', 'doris', 'gunter', 'petra', 'frank', 'andi', 'boy5'];
const DEF = { peter: (t) => POSE.tap(t), doris: (t) => POSE.line(t), gunter: (t) => POSE.line(t + 2), petra: (t) => POSE.carry(t), frank: (t) => POSE.crouch(t), andi: (t) => { const h = POSE.huddle(t + 1, 1), c = POSE.crouch(t + 1), k = c.hip[1] - h.hip[1], d = (q) => q && [q[0], q[1] + k]; return { ...h, hip: c.hip, FL: c.FL, FR: c.FR, kL: c.kL, kR: c.kR, legsFront: 1, L: d(h.L), R: d(h.R), eL: d(h.eL), eR: d(h.eR), ...(h.eL ? {} : { eL: undefined }), ...(h.eR ? {} : { eR: undefined }) }; }, boy5: (t) => POSE.huddle(t + 2, 1) };
/** crew(t, T, az, o): the eight on the plate. o.who = names, o.ex = expression for all, o.x = { name: { P, ...pose fields } }, o.look / o.up for all, o.slot = { name: [x, z] } */
export const crew = (t, T, az, o = {}) => (o.who || NAMES).map((w, i) => { const q = o.x?.[w] || {}, { P, slot, off, ...r } = q, s = slot || o.slot?.[w] || SLOT[w], a = az * Math.PI / 180, x = s[0], z = s[1], tz = (T.rz || 0) * Math.cos((az - (T.yaw || 0)) * Math.PI / 180);
  const loc = [x * Math.cos(a) + z * Math.sin(a), 0.03, -x * Math.sin(a) + z * Math.cos(a)], y0 = (T.yaw || 0) * Math.PI / 180, l2 = [loc[0] * Math.cos(y0) - loc[2] * Math.sin(y0), loc[1], loc[0] * Math.sin(y0) + loc[2] * Math.cos(y0)], at = G.rigPt(T, l2);
  const pose = typeof P === 'function' ? P(t) : P || (w === 'andi' && o.who && !o.who.includes('boy5') ? POSE.huddle(t + 1, 1) : DEF[w](t)), base = { expr: o.ex, look: o.look, up: o.up }; if (o.up && pose.ht === undefined) base.ht = -7;
  if (w === 'petra' && !q.nobaby) pose.held = [baby(t, { p: { expr: o.bex || (o.ex && ['smile', 'joy', 'grin', 'beam', 'relief'].includes(o.ex) ? 'smile' : 'sleepy'), up: o.up, ...(q.b || {}) } })]; const b_ = r.b; delete r.b; delete r.nobaby;
  return A(w, pose, at, { ...base, seed: i, roll: -tz, pull: o.high && z > .3 ? .34 : 0, shadow: false, ...r }); });
// a shot on the plate in the sky. o.fl(u, d, t) = flame 0..1, o.n = balloon, o.B = cloth state, o.T = extra rig transform
export const air = (line, ph, light, cam, o = {}) => { const set = o.set || 'sky', az = (typeof cam === 'function' ? cam(0, 1, 0) : cam).az || 0, yaw = az + (o.yaw || 0), base = o.base || [0, 0, 0], TT = (u, d, t) => { const e = typeof o.T === 'function' ? o.T(u, d, t) : o.T || {}, s = swayT(t, o.sway ?? 1); return { p: s.p.map((v, i) => v + base[i] + (e.p ? e.p[i] : 0)), rz: s.rz + (e.rz || 0), yaw: e.yaw ?? yaw }; }, ob = (u, d, t) => ({ high: ((typeof cam === 'function' ? cam(0, 1, 0) : cam).el || 0) > 30, ...(typeof o.crew === 'function' ? o.crew(u, d, t) : o.crew) });
  return sh(line, ph, set, light, cam, (u, d, t) => [...crew(t, TT(u, d, t), az, ob(u, d, t)), ...(o.more ? o.more(u, d, t, TT(u, d, t)) : [])], { ...o, rig: (u, d, t) => { const fl = typeof o.fl === 'function' ? o.fl(u, d, t) : o.fl ?? 1; return { T: TT(u, d, t), n: o.n || 3, fl: fl * flick(t), f: 1, ...(typeof o.B === 'function' ? o.B(u, d, t) : o.B || {}) }; } }); };
// the plate standing on the ground of the clearing
export const gnd = (line, ph, light, cam, o = {}) => air(line, ph, light, cam, { set: 'clear', base: [0, 0.07, 0], sway: 0, fl: 0, ...o });
export const FOUR = ['peter', 'doris', 'frank', 'andi'];
// four on the plate have more room
export const S4 = { peter: [-0.2, -0.2], doris: [0.4, -0.28], frank: [-0.52, 0.34], andi: [0.18, 0.42] };
export const SKY = (h = 700, o = {}) => ({ far: { h, ...o.far }, wisp: { n: 24, ...o.wisp }, ...o.w });
// ---- ground helpers ----
export const cp = (x, z = 0) => [x, G.clearY(x, z) + 0.02, z], wp = (x, z = 0) => [x, G.woodY(x, z) + 0.02, z], bp = (x, z = 0) => [x, G.borderY(x, z) + 0.02, z], lp = (s, x, z = 0) => [G.LX[s] + x, G.landY(G.LX[s] + x, z) + 0.02, z], tp = (s, x, z = 0) => [G.TX[s] + x, 0.02, z], rp = (s, x, z = 0) => [G.RX[s] + x, 0.0, z];
export const L_ = (p, c, i = 6, d = 9, k = 1) => ({ p, c, i, d, k });          // a lamp: colour, strength on the set, reach, strength on the people
export const RIG0 = (o = {}) => ({ T: { p: [0, 0.07, 0], rz: 0, yaw: 0, ...(o.T || {}) }, n: 2, f: 1, fl: 0, ...o, ...(o.T ? { T: { p: [0, 0.07, 0], rz: 0, yaw: 0, ...o.T } } : {}) });
export const talk = (t, on = true, s = 0) => on && (S(t * 13 + s) + S(t * 7.3 + s)) > -0.3 ? (S(t * 17 + s) > 0.2 ? 1 : 0.4) : 0;
export { S, sm, bu, ei, jerk, nz, clamp, lerp };

// a person in a place: at(w, pose, [x, y, z], o) with a soft shadow under the feet
export const M = (w, P, at, o = {}) => A(w, P, at, { gr: at[1], ...o });
export const item = (p, o = {}) => ({ k: 'item', p, y: -335, ...o });
export const sewF = (t, o = {}) => ({ k: 'sew', x: 126, y: -285, t, ...o });
export const rigOf = (o = {}) => (u, d, t) => { const e = { n: 2, f: 1, fl: 0, ...(typeof o === 'function' ? o(u, d, t) : o) }; return { ...e, fl: e.fl * flick(t), T: { rz: 0, yaw: 0, ...e.T, p: e.p || [0, 0.07, 0] } }; };
export const full = (k, o = {}) => ({ ov: [{ k, ...o }] });
