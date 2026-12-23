// recurring pieces of the shots: places in the cabins, the state of the cabin on a day, lamps
import { tw, A, G, sh, sm, bu, ei, jerk, nz, clamp, lerp, CHX, SIZE } from './engine.js'; import { POSE, mixPose, joints } from './rig.js';
export { POSE, mixPose, joints, tw, sh, A, G, sm, bu, ei, jerk, nz, clamp, lerp, CHX, SIZE }; const S = Math.sin; export { S };
export const cA = (x, z = 0, y = 0) => [x, G.CF + 0.03 + y, z], cB = (x, z = 0, y = 0) => [G.BX + x, G.BF + 0.03 + y, z];                    // a point in the food cabin / in Otto's cabin
export const M = (w, P, at, o = {}) => A(w, P, at, { gr: at[1], ...o });          // a person with a soft shadow under the feet
export const L_ = (p, c, i = 6, d = 9, k = 1, r) => ({ p, c, i, d, k, r });
export const talk = (t, on = true, s = 0) => on && (S(t * 13 + s) + S(t * 7.3 + s)) > -0.3 ? (S(t * 17 + s) > 0.2 ? 1 : 0.4) : 0;
export const said = (t, line, from = 0, to = 0) => t >= tw(line, from || 0) - 0.03 && t <= tw(line, to || 0, true) + 0.05;
export const item = (p, o = {}) => ({ k: 'item', p, y: -330, ...o }), front = (...l) => ({ front: l });
/** how the food cabin looks on a day */
export const stage = (day, x = {}) => { const b = day >= 4; return { cush: day < 4 ? 1 : day < 88 ? 2 : 0, bench: day < 88 ? 1 : 0, kitOpen: 0, cans: Math.max(6, Math.round(40 - Math.max(0, day - 4) * 0.42)), sacksF: day < 4 ? 3 : day < 25 ? 2 : day < 60 ? 1 : 0, crates: day < 4 ? 6 : Math.max(0, 5 - Math.floor(day / 9)), choc: day < 30 ? 1 : 0, cheese: day < 20 ? 1 : 0, shelf: day < 88 ? 1 : 0, shoes: day >= 88 && day < 95 ? 1 : 0,
  foam: b ? 1 : 0, sackW: b ? 5 : 0, stove: day >= 130 ? 0 : day >= 60 ? 2 : b ? 1 : 0, pot: b ? 1 : 0, fire: b ? 0.9 : 0, smoke: b ? 1 : 0, tally: b ? { n: Math.floor(day), txt: String(Math.max(0, Math.round(G.LV(day)))) } : null, cap: b ? 0.55 : 1, wire: day >= 16 ? 1 : 0, kit: day < 60 ? 1 : 0, lamp: 0, btn: day < 1.2 ? 1 : 0, ...x }; };
const nl = (o, k, a) => (typeof o[k] === 'function' ? o[k](...a) : o[k]);
/** inside the food cabin on a day: camera from the front, the front wall is taken away. o.cab = changes of the cabin, o.w = more world state */
export const ins = (line, ph, day, light, cam, acts, o = {}) => sh(line, ph, 'mt', light, { el: 3, ...cam }, acts, { lvl: o.lvl ?? G.LV(day), B: o.inB, ...o, W: (u, H, d, t) => { const st = { ...stage(day), front: false, ...nl(o, 'cab', [u, d, t]) }; return { in: o.inB ? 'B' : 'A', [o.inB ? 'Bc' : 'A']: st, ...nl(o, 'w', [u, H, d, t]) }; } });
/** Otto's cabin inside */
export const otc = (o = {}) => ({ front: false, cush: 1, kit: 0, bench: 1, stove: 0, can: 0, pot: 0, fire: 0, smoke: 0, sackW: 0, tools: 0, cap: 1, foam: 0, ...o });
/** outside: the cabins hang on the cable; day sets the snow */
export const out = (line, ph, day, light, cam, acts, o = {}) => sh(line, ph, 'mt', light, cam, acts, { lvl: o.lvl ?? G.LV(day), ...o, W: (u, H, d, t) => ({ A: { ...stage(day), ...nl(o, 'cab', [u, d, t]) }, Bc: { cap: day > 40 ? 1.4 : 0.6, smoke: 0, ...nl(o, 'cabB', [u, d, t]) }, ...nl(o, 'w', [u, H, d, t]) }) });
export const cnt = (day, m, w, o = {}) => ({ k: 'count', day, m, w, dur: 2.6, ...o });            // the counter "DAY n / n m"
export const full = (k, o = {}) => ({ ov: [{ k, ...o }] });
/** a rope from a to b with some sag / sway */
export const rope = (a, b, t, o = {}) => { const n = o.n || 14, P_ = []; for (let i = 0; i <= n; i++) { const k = i / n; P_.push([a[0] + (b[0] - a[0]) * k + (o.sw ?? 0.12) * k * S(t * 1.6 - k * 4), a[1] + (b[1] - a[1]) * k - (o.sag || 0) * 4 * k * (1 - k), a[2] + (b[2] - a[2]) * k + (o.sw ?? 0.12) * 0.5 * k * S(t * 1.2 + k * 3)]); } return { pts: P_, r: o.r || 0.022, i: o.i || 0 }; };
export const EDGE = 180 * 0.002588, dn = (P_) => { const q = { ...P_ }; for (const k of ['hip', 'L', 'R', 'FL', 'FR', 'kL', 'kR', 'eL', 'eR']) if (Array.isArray(q[k])) q[k] = [q[k][0], q[k][1] - 180]; return q; };   // EDGE: how far the origin of the edge pose is under the floor; dn: any pose moved to that origin
export const headTop = 1.7;
// ---- pieces used by the film chapters ----
export const PRESS = (t, k = 1) => ({ ...POSE.stand(t), R: [150, -492 + 5 * k * S(t * 16)], eR: [150, -390] });      // on the red button, he stands at cA(0.2, -0.7)
export const LOOKW = (t) => ({ ...POSE.stand(t), L: [-34, -372], eL: [-120, -320], ht: 7 });          // looks at his watch
export const WALLH = (t) => ({ ...POSE.stand(t), R: [128, -560 + 6 * S(t * 4)], eR: [150, -450] });   // hand up on the wall panel
export const seated = cA(-0.85, -0.55), mid = cA(0, -0.1), WINL = cA(-1.0, -0.35);
export const you = (P, at, o = {}) => M('you', P, at, o), otto = (P, at, o = {}) => M('otto', P, at, o);
export const D0 = { front: true, door: 0 }, DO = { door: 1 };                                           // the front wall is there: door closed / open
export const near = (k, a, b) => a + (b - a) * k;
export const two = (t, a = {}, b = {}, xa = -0.42, xb = 0.46, Pa = 'stand', Pb = 'stand') => [M('you', typeof Pa === 'string' ? POSE[Pa](t) : Pa, cA(xa, -0.1), a), M('otto', typeof Pb === 'string' ? POSE[Pb](t + 2) : Pb, cA(xb, -0.12), b)];
/** Otto's cabin inside */
export const inB = (line, ph, light, cam, acts, o = {}) => ins(line, ph, 41, light, cam, acts, { ...o, inB: 1, cab: typeof o.cab === 'function' ? (...a) => otc(o.cab(...a)) : otc(o.cab || {}) });
/** the light down the line (or up the line), a square on/off signal */
export const blk = (t, on = 0.45, per = 0.9, a = 0) => (((t - a) % per) + per) % per < on ? 1 : 0;
// on the cable: x = where the hook is; the body hangs 2.35 m under it
export const HK = (x) => [x, G.cableY(x) + 0.1, 0], onLine = (x, z = 0.12) => [x, G.cableY(x) - 2.42, z];
export const strap = (H, x, i = 0) => ({ pts: [HK(x).map((v, k) => (k === 1 ? v - 0.2 : v)), H(i, 'harness')], r: 0.022, i: 2 });
// on the snow over the cabin (day 94 and later)
export const TOPL = -4.25, sn = (x, z = 0.9, y = 0) => [x, G.snowY(x, z, TOPL) + y, z], vl = (x, z = 1, y = 0) => [x, G.vilY(x, z) + y, z];
