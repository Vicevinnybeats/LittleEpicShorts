// three thumbnail stills in the film's world; the big words are added by thumbs/finish.py
import { SHOTS, TOTAL as TT, solve, finish, FPS } from './engine.js'; import { S, A, G, POSE, sh, out, cA, rope, vl, sn, D0, stage } from './parts.js';
const D = { ...D0, door: 1 }, door = (x = 0) => cA(x, 1.3);
// 1 the rope that ends in the air
out(1, 0, 1, 'white', { s: 0.33, fx: 0.72, fy: 0.36, az: 62, el: 24, free: 1, drift: 0 }, (u, d, t) => [A('you', { ...POSE.lean(t, 1), L: [-262, -430], eL: [-150, -380], ht: -8 }, door(0), { expr: 'shock', look: -0.7, br: false })], { cab: { ...D, lamp: 1 }, sw: 0, blur: 0, w: { snow: 0.5, wind: 0.05 }, ropes: (u, H, d, t) => { const a = H(0, 'L'); return [rope(a, [a[0] - 0.1, a[1] - 0.55, a[2] + 0.2], 0, { sw: 0.05, r: 0.045, n: 30 })]; } });
// 2 day 100
sh(2, 0, 'vil', 'white', { s: 0.52, on: 0, fx: 0.72, fy: 0.42, az: 4, el: 7, drift: 0 }, (u, d, t) => [A('you', { ...POSE.stand(t), ht: 5 }, vl(0, 0.6), { expr: 'shock', look: -0.8, br: false })], { blur: 0, W: { chims: 24, snow: 0.8 } });
// 3 the cabin nearly swallowed
out(3, 0, 60, 'white', { s: 0.27, fx: 0.50, fy: 0.44, az: -8, el: 8, free: 1, drift: 0 }, (u, d, t) => [A('you', { ...POSE.shout(t) }, door(0), { expr: 'scream', br: false })], { lvl: -0.95, sw: 0, blur: 0, cab: D, w: { snow: 0.8, wind: 0.1 } });
finish(); const TOTAL = Math.round(TT() * FPS); export { SHOTS, TOTAL, solve, FPS };
