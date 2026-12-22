// Shot engine: every shot starts on a script phrase (times.js); people, ropes, cameras are functions of the time in the shot.
import { LINE } from './times.js'; import * as G from './geo.js'; import { DU, joints } from './rig.js'; import { CHX, SCALE_OF, WIDE } from './chx.js'; import { LIGHT } from './light.js';
export { G, DU, joints, CHX, LINE };
export const FPS = 24;
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t, l3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
export const sm = (u, a = 0, b = 1) => { const t = clamp((u - a) / (b - a)); return t * t * t * (t * (t * 6 - 15) + 10); };       // glide
export const bu = (u, a = 0, d = 0.4) => 1 - Math.pow(1 - clamp((u - a) / d), 3);                                                  // burst
export const ei = (u, a = 0, d = 0.5) => clamp((u - a) / d) ** 2;                                                                 // falls, gets faster
export const jerk = (u, a = 0, d = 0.6, n = 2.5) => { const k = (u - a) / d; return k < 0 || k > 1 ? 0 : Math.exp(-3.2 * k) * Math.cos(k * n * 6.283 * 0.5) * (1 - k); }; // tug that dies out
export const nz = (t, s = 0) => (Math.sin(t * 11.3 + s) + Math.sin(t * 17.9 + s * 2.1) * 0.6 + Math.sin(t * 29.7 + s * 3.3) * 0.35) / 1.95; // shiver, strain
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9' ]/g, '').trim();
export const tw = (line, phrase, end = false, nth = 0) => { const L = LINE[line]; if (!phrase) return end ? L[L.length - 1][2] : L[0][1]; const q = norm(phrase).split(/\s+/), W = L.map((w) => norm(w[0]));
  for (let i = 0; i + q.length <= W.length; i++) if (q.every((x, k) => W[i + k] === x) && nth-- <= 0) return end ? L[i + q.length - 1][2] : L[i][1]; throw new Error(`phrase not in line ${line}: ${phrase}`); };
export const CHAP = [[1, 'THE BLACK ISLAND'], [19, 'THE PLAN'], [37, 'EIGHT DAYS'], [60, 'THE EMPTY ISLAND'], [78, 'THE GARDEN'], [103, 'THE LEG'], [118, 'THE RAFT'], [137, 'THE RULES'], [157, 'THE BOAT'], [177, 'GOING HOME']];
const isCh = (n) => CHAP.find((c) => c[0] === n);
export const SHOTS = [];
/** sh(line, phrase|0, set, light, cam, acts(u, d, t), opts) */
export const sh = (line, phrase, set, light, cam, acts, o = {}) => { const first = !phrase && isCh(line), t0 = line === 1 && !phrase ? 0 : (first ? tw(line - 1, 0, true) + 0.22 : tw(line, phrase || 0, false, o.second || 0) - 0.05) + (o.dt || 0); SHOTS.push({ half: o.half ? { ...o.half, o: { ...o, half: null, ov: [], ...(o.half.o || {}) }, title: null } : null, age: o.age ? { grow: o.age, torn: o.age, fade: o.age } : AGE, line, phrase, set, light, cam, acts, o, t0, ch: CHAP.findIndex((c, i) => line >= c[0] && (i === CHAP.length - 1 || line < CHAP[i + 1][0])) + 1, title: first && line > 1 ? isCh(line)[1] : null }); };
export const TOTAL = () => tw(LINE.length - 1, 0, true) + 2.2;
export const finish = () => { SHOTS.forEach((s, i) => { s.i = i; s.t1 = i + 1 < SHOTS.length ? SHOTS[i + 1].t0 : TOTAL(); if (s.t1 <= s.t0) throw new Error(`shot ${i} line ${s.line} ${s.phrase} order`); }); };
export const SIZE = { ECU: 0.7, CU: 0.52, MCU: 0.37, MS: 0.26, MLS: 0.18, WS: 0.115, XWS: 0.055, XXWS: 0.028 };
const HEADM = 188 * DU, D2R = Math.PI / 180;
const ground = { sea: (p, t, a) => G.waveY(p[0], p[2], t, a) + 0.1, shore: (p, t, a) => Math.max(G.shoreY(p[0], p[2]), p[2] > 2 ? G.waveY(p[0], p[2], t, a) : -9), cliff: (p, t, a) => G.waveY(p[0], p[2], t, a), top: (p) => G.topY(p[0], p[2]), crater: (p) => G.craterY(p[0], p[2]), isle: (p) => Math.max(0.4, G.isleY(p[0], p[2])), harb: (p, t, a) => p[0] > 14.7 && p[0] < 17.3 && p[2] > 1.6 && p[1] > 0.6 ? G.JET : Math.max(G.harbY(p[0], p[2]), 0), rooms: () => 0, under: () => -99 };
export const gy = (set, x, z) => ground[set]([x, 99, z], 0, 0);
const META = new Set(['w', 'P', 'at', 's', 'flip', 'roll', 'tint', 'alpha', 'br', 'shadow', 'pull', 'gr', 'brs', 'order', 'bw', 'bx', 'fogOff', 'upv', 'rg', 'big']);
export const A = (w, P, at, o = {}) => ({ w, P, at, s: (SCALE_OF[w] ?? 1.1) * (o.big || 1), wide: WIDE[w], ...(CHX[w].boy ? G_ : {}), ...o });
// how far the months have gone (set per chapter with age()): hair, clothes, skin
export const G_ = { grow: 0, torn: 0, fade: 0 }; let AGE = { grow: 0, torn: 0, fade: 0 }; export const age = (grow, torn = grow, fade = torn) => { AGE = { grow, torn, fade }; };
const isPt = (q) => Array.isArray(q) && q.length === 3 && !(q[0] === 0 && q[1] === 1 && q[2] === 2);   // a point in the set, not three actors
const basis = (az, el) => { const a = az * D2R, e = el * D2R, dir = [Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)], r = [Math.cos(a), 0, -Math.sin(a)], u = [-Math.sin(a) * Math.sin(e), Math.cos(e), -Math.cos(a) * Math.sin(e)]; return { dir, r, u }; };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], nrm = (a) => { const l = Math.hypot(...a); return a.map((v) => v / l); }, addk = (a, b, k) => a.map((v, i) => v + b[i] * k);
export function solveShot(s, t) { Object.assign(G_, s.age); const O = G.O[s.set], d = s.t1 - s.t0, u = t - s.t0, uq = Math.floor(u * 12 + 1e-6) / 12, L = { ...LIGHT[s.light], ...(s.o.L || {}) };
  // ---- camera parameters for this moment ----
  const c0 = typeof s.cam === 'function' ? s.cam(u, d, t) : s.cam, keys = [{ s: 'MCU', az: 0, el: 2, fov: 34, fx: 0.5, fy: 0.42, on: 0, roll: 0, ...c0 }]; for (const k of c0.to ? (Array.isArray(c0.to) ? c0.to : [c0.to]) : []) keys.push({ ...keys[keys.length - 1], ...k });
  const acts = (x) => s.acts(x, d, s.t0 + x), LA = acts(uq), LB = acts(u);
  const card = (a, b, az, el) => { const B = basis(az, el), sc = b.s ?? 1.1, sg = b.flip ? -1 : 1, up0 = nrm(l3(b.upv || [0, 1, 0], B.u, Math.abs(el) > 35 ? 0.92 : 0.6)), r = (b.roll || 0) * D2R, rt = addk(B.r.map((v) => v * Math.cos(r)), up0, -Math.sin(r)), up = addk(up0.map((v) => v * Math.cos(r)), B.r, Math.sin(r)), p = { ...a.P }; for (const k in a) if (!META.has(k)) p[k] = a[k];
    if (p.look === undefined) p.look = 0; const sd = a.w.length * 1.7 + (a.seed || 0); if (p.blink === undefined && ((s.t0 + uq) * 1 + sd) % 3.3 < 0.13) p.blink = 1; const J = joints(p), at = b.at; const org = addk(at, nrm(cross(rt, up)), b.pull ?? 0.05);
    const pt = (q) => org.map((v, i) => v + rt[i] * q[0] * DU * sc * sg + up[i] * -q[1] * DU * sc); return { w: a.w, o: { ...CHX[a.w], ...(a.o || {}) }, p, J, org, rt, up, fw: nrm(cross(rt, up)), s: sc, flip: b.flip, pt, tint: a.tint, alpha: b.alpha, shadow: a.shadow, order: a.order, a: b }; };
  const headAt = (i, k, x) => { const m = s.acts(x, d, s.t0 + x)[i]; if (!m) return null; const n = 5, acc = [0, 0, 0]; for (let j = 0; j < n; j++) { const y = k.follow ? x : j * 0.23, q = s.acts(y, d, s.t0 + y)[i] || m, c = card(q, { ...q, at: m.at }, k.az, k.el), h = c.pt(k.part ? c.J[k.part] : c.J.head); h.forEach((v, z) => (acc[z] += v / n)); } return { p: acc, s: m.s ?? 1.1 }; };
  // at sea the camera rides on the same swell as the boat (85 %), so the crew stays in frame
  const amp0 = (() => { if (s.set !== 'sea') return 0; const w = typeof s.o.W === 'function' ? s.o.W(u, null, d, t) : s.o.W || {}; return w.amp ?? L.amp ?? 0; })(), swell = (x) => G.boatF(s.t0 + x, amp0, { L: 2.6, hw: 0.9, k: 0.8 }).o[1];
  const res = (k) => { let p, sc = 1.1; const x = k.follow ? u : (k.tu ?? Math.min(0.9, d * 0.4)); if (isPt(k.on)) p = k.on; else { const L_ = (Array.isArray(k.on) ? k.on : [k.on]).map((i) => headAt(i, k, x)).filter(Boolean); if (!L_.length) throw new Error(`no actor ${k.on} in line ${s.line}`); p = [0, 1, 2].map((i) => L_.reduce((q, h) => q + h.p[i], 0) / L_.length); sc = L_[0].s; }
    if (amp0 && !k.follow && k.ride !== 0) { const dy = 0.85 * (swell(u) - swell(isPt(k.on) ? 0 : x)); p = [p[0], p[1] + dy, p[2]]; }
    if (k.off) p = addk(p, k.off, 1); return { p, h: Math.log(HEADM * sc / (SIZE[k.s] ?? k.s)), az: k.az, el: k.el, fov: k.fov, fx: k.fx, fy: k.fy, roll: k.roll }; };
  let S = res(keys[0]); for (let i = 1; i < keys.length; i++) { const k = keys[i], at = k.w ? tw(...k.w) - s.t0 : (k.t ?? 0.8), e = (k.ease === 'glide' ? sm(u, at, at + (k.dur ?? 1.2)) : bu(u, at, k.dur ?? 0.45)); if (e > 0) { const N = res(k); S = { p: l3(S.p, N.p, e), ...Object.fromEntries(['h', 'az', 'el', 'fov', 'fx', 'fy', 'roll'].map((q) => [q, lerp(S[q], N[q], e)])) }; } }
  const dr = c0.drift ?? 0.012; const fh = Math.exp(S.h) * Math.exp(-dr * u), fwd = fh * 16 / 9, B = basis(S.az + (c0.spin || 0) * u + 0.25 * Math.sin(t * 0.7), S.el), dist = fh / 2 / Math.tan(S.fov * D2R / 2);
  let look = addk(addk(S.p, B.r, (0.5 - S.fx) * fwd), B.u, -(0.5 - S.fy) * fh), pos = addk(look, B.dir, dist); const shk = (c0.shake ? (typeof c0.shake === 'function' ? c0.shake(u, t) : c0.shake) : 0) + (L.handheld && s.set === 'sea' ? L.handheld : 0.0012);
  const w1 = Math.sin(t * 1.9) * 0.5 + Math.sin(t * 3.1) * 0.3 + nz(t * 1.6, 1) * (c0.shake ? 1 : 0), w2 = Math.sin(t * 2.3 + 1) * 0.5 + nz(t * 1.7, 5) * (c0.shake ? 1 : 0); look = addk(addk(look, B.r, w1 * shk * fwd), B.u, w2 * shk * fh);
  const W = { ...(typeof s.o.W === 'function' ? s.o.W(u, null, d, t) : s.o.W || {}) }, amp = W.amp ?? (s.set === 'shore' || s.set === 'harb' ? Math.min(0.38, L.amp ?? 0) : L.amp ?? 0); W.amp = amp; const g = ground[s.set](pos, t, amp) + (c0.clear ?? 0.3); if (s.set === 'sea' && amp > 0.5) { let up = 0; for (let i = 0; i < 9; i++) { const f = i * 0.085, x = lerp(pos[0], look[0], f), y = lerp(pos[1], look[1], f), z = lerp(pos[2], look[2], f); up = Math.max(up, (G.waveY(x, z, t, amp) + 0.22 - y) / (1 - f)); } if (up > 0) pos = [pos[0], pos[1] + up, pos[2]]; }
  if (pos[1] < g) { const dy = g - pos[1]; pos = [pos[0], g, pos[2]]; look = [look[0], look[1] + dy * 0.12, look[2]]; }
  const C = { pos: addk(pos, O, 1), look: addk(look, O, 1), fov: S.fov, roll: S.roll + w1 * shk * 40, d: dist, focus: dist, cinf: s.o.blur ?? (fh < 1.2 ? 7 : fh < 2.2 ? 4.5 : fh < 3.4 ? 2 : 0), flash: s.o.flash ? s.o.flash(u) : 0, fwv: B.dir.map((v) => -v) };
  // ---- people ----
  const P = LA.map((a, i) => card(a, LB[i] || a, S.az + (c0.spin || 0) * u, S.el)); const H = (i, j = 'R') => P[i].pt(typeof j === 'string' ? P[i].J[j] : j);
  const sh1 = (e) => ({ ...e, p: addk(e.p, O, 1) }), arr = (v) => (Array.isArray(v) ? v : [v]).filter(Boolean); W.O = O; for (const k of ['lamp', 'lamp2', 'fire']) if (W[k]) W[k] = sh1(W[k]); for (const k of ['puff', 'chunk', 'splash', 'smoke', 'birds']) if (W[k]) W[k] = arr(W[k]).map(sh1);
  W.rings = [...(W.rings || []), ...P.map((c, i) => c.a.rg ? [c.a.at[0], c.a.at[2], c.a.rg === true ? 0.62 : c.a.rg, 1] : null).filter(Boolean)].map((r) => [r[0] + O[0], r[1] + O[2], r[2], r[3]]); for (const [k, q] of [['boat', { L: 2.6, hw: 0.9, k: 0.8 }], ['raft', { L: 1.6, hw: 1.0, k: 0.95 }], ['ship', { L: 6, hw: 2.0, k: 0.55 }], ['ship63', { L: 9, hw: 2.6, k: 0.5 }]]) if (W[k]) W[k] = { ...W[k], F: G.boatF(t, W[k].still ? 0 : amp, { ...q, ...W[k] }) };
  const hx = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), fireT = (at) => { if (!W.fire || !L.night) return undefined; const dd = Math.hypot(at[0] + O[0] - W.fire.p[0], at[2] + O[2] - W.fire.p[2]), k = clamp(1.25 - dd / 6) * (W.fire.w ?? 1), a = hx(L.tint), b = hx('#ffc48c'); return '#' + a.map((v, i) => Math.round(lerp(v, b[i], k)).toString(16).padStart(2, '0')).join(''); };
  const actors = P.map((c, i) => { const { r: _, ...k } = c.p; return { o: c.o, p: c.p, J: c.J, key: c.w + JSON.stringify(k, (q, v) => typeof v === 'number' ? Math.round(v * 100) / 100 : v), org: addk(c.org, O, 1), rt: c.rt, up: c.up, fw: c.fw, s: c.s, flip: c.flip, tint: c.tint ?? fireT(LA[i].at), alpha: c.alpha, shadow: c.shadow ?? (c.p.prone ? false : undefined), order: c.order, ground: c.a.gr == null ? (c.p.prone && c.a.gr !== null && !(c.a.shadow === false) ? c.a.at[1] - 0.02 + O[1] : null) : c.a.gr + O[1], bw: c.a.bw ?? (c.p.prone ? 1.7 : 1), bx: c.a.bx, head: addk(c.pt(c.J.head), O, 1), w: c.w }; });
  const ropes = (s.o.ropes ? s.o.ropes(u, H, d, t) : []).filter(Boolean).map((r) => ({ ...r, pts: r.pts.map((p) => addk(p, O, 1)) }));
  const ov = (s.o.ov || []).map((e) => { const a = e.w ? tw(...e.w) : s.t0 + (e.t || 0); return { ...e, u: t - a, d: e.dur ?? (s.t1 - a) }; }).filter((e) => e.u >= 0 && e.u <= e.d); if (s.title) ov.push({ k: 'title', text: s.title, u: u - 0.06, d: Math.min(1.5, tw(s.line) - s.t0 + 0.12) });
  return { S: s, L, cam: C, actors, ropes, W, ov, u, d, t, half: s.half ? solveShot({ ...s, half: null, ...s.half }, t) : null }; }
export const solve = (t) => { let a = 0, b = SHOTS.length - 1; while (a < b) { const m = (a + b + 1) >> 1; if (SHOTS[m].t0 <= t) a = m; else b = m - 1; } return solveShot(SHOTS[a], t); };

// ---- helpers for the chapters: a point on the boat / raft / ship (local metres) that rides the waves ----
const onF = (q) => (t, amp, b, p) => { const F = G.boatF(t, amp, { ...q, ...b }); return { at: F.pt(p), upv: F.Y }; };
export const onB = onF({ L: 2.6, hw: 0.9, k: 0.8 }), onR = onF({ L: 1.6, hw: 1.0, k: 0.95 }), onS = onF({ L: 6, hw: 2.0, k: 0.55 });
export const wy = (t, x, z, amp) => G.waveY(x, z, t, amp);
