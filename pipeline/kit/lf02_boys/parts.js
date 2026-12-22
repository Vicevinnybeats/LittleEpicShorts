// shared by the chapters: the crew in the boat, swimmers, pose mixing
import { POSE, ik, mixPose as mx } from './rig.js'; import { A, onB, onR, onS, wy, G, clamp, sm, nz } from './engine.js';
export { POSE, ik }; export const mixPose = mx || ((a, b, k) => k < 0.5 ? a : b);
export const SIX = ['stephen', 'david', 'sione', 'kolo', 'luke', 'mano'], F = G.FLOOR;
// seats: boat-local x, z and the pose
export const SEATS = { stephen: [-2.35, 0.1, 'grip'], david: [-1.12, -0.42, 'sit'], sione: [-0.78, 0.42, 'sit'], kolo: [0.62, -0.42, 'sit'], luke: [0.95, 0.42, 'sit'], mano: [2.2, 0.0, 'sit'] };
/** six(t, u, amp, B, {who: {P, x, z, y, ...person opts}}, common opts, list) */
export const six = (t, u, amp, B, per = {}, all = {}, list = SIX) => list.map((w, i) => { const s = SEATS[w], q = per[w] || {}, { P, x = s[0], z = s[1], y = F, ...o } = q, pos = onB(t, amp, B, [x, y, z]); return A(w, typeof P === 'function' ? P(u + i * 0.37) : P || POSE[s[2]](u + i * 0.37), pos.at, { upv: pos.upv, pull: 0.02, ...all, ...o }); });
export const one = (w, P, t, amp, B, p, o = {}) => { const q = onB(t, amp, B, p); return A(w, P, q.at, { upv: q.upv, pull: 0.02, ...o }); };
export const onraft = (w, P, t, amp, B, p, o = {}) => { const q = onR(t, amp, B, [p[0], 0.17 + p[1], p[2]]); return A(w, P, q.at, { upv: q.upv, pull: 0.02, ...o }); };
export const onship = (w, P, t, amp, B, p, o = {}) => { const q = onS(t, amp, B, [p[0], 1.5 + p[1], p[2]]); return A(w, P, q.at, { upv: q.upv, pull: 0.02, ...o }); };
/** swimmer on the water at x, z; the water line runs through the chest */
export const sw = (w, u, t, amp, x, z, o = {}) => A(w, (o.front ? POSE.swimF : o.tread ? POSE.tread : POSE.swim)(u, 1, o.sp ?? 1), [x, wy(t, x, z, amp) + (o.dy ?? (o.front || o.tread ? -0.06 : 0.02)), z], { wet: 1, rg: o.front || o.tread ? 0.55 : 0.75, shadow: false, ...o });
export const spl = (p, u, at, o = {}) => ({ p, k: (u - at) / (o.dur ?? 0.7), ...o });
export const g = (set, x, z) => [x, { shore: G.shoreY, top: G.topY, crater: G.craterY, harb: G.harbY }[set](x, z), z];
export const FIRE = [0, G.craterY(0, 1.4) + 0.06, 1.4];
/** boys around the fire, camera from the front (z+): far side sits left to right behind it */
export const RING = { stephen: [-2.15, 1.0], david: [-1.35, 0.1], sione: [-0.45, -0.35], kolo: [0.5, -0.35], luke: [1.42, 0.12], mano: [2.2, 1.0] };
export const circle = (u, per = {}, all = {}, list = SIX) => list.map((w, i) => { const s = RING[w], q = per[w] || {}, { P, x = s[0], z = s[1], y = 0, ...o } = q; const at = g('crater', x, z); at[1] += y; return A(w, typeof P === 'function' ? P(u + i * 0.41) : P || POSE.sitX(u + i * 0.41), at, { gr: at[1], flip: 0, ...all, ...o }); });
export const sc = (x, z) => [-48 + x, G.harbY(-48, -6) + 0.03, z];   // school yard
export const jet = (x, z) => [16 + x, G.JET, z];                      // on the jetty
export const COL = { mano: '#d83a2c', sione: '#e0a010', stephen: '#7c8698', david: '#2f8a3e', kolo: '#2568b8', luke: '#e8691c' };
/** boys standing in a line (or small arc) on the ground of a set */
export const line = (set, u, x0, z, dx, per = {}, all = {}, list = SIX) => list.map((w, i) => { const { P, ...o } = per[w] || {}, x = o.x ?? x0 + i * dx, zz = o.z ?? z + (i % 2 ? 0.22 : 0), at = g(set, x, zz); return A(w, typeof P === 'function' ? P(u + i * 0.37) : P || POSE.stand(u + i * 0.37), at, { gr: at[1], ...all, ...o }); });
/** climber on the cliff wall at x, height h */
export const cl = (w, P, x, h, o = {}) => A(w, P, [x, h, G.wallZ(x, h) + (o.out ?? 1.35)], { shadow: false, ...o });
