// Number 5 "The raft": the swell and the raft, shared by the world (main.js, shader) and the shot plan (story.js, runs in node).
// The long swell L(x, z, t) carries raft and people: the raft is the plane that touches the swell in the middle (gentle: at most about 3 degrees).
export const WAV = [[0.11, 0.42, 0.25, 0.9, 0], [0.08, -0.2, 0.5, -1.15, 1]];   // height, kx, kz, speed, phase
export const L = (x, z, t) => WAV.reduce((s, [a, kx, kz, v, p]) => s + a * Math.sin(kx * x + kz * z + v * t + p), 0);
export const GLL = WAV.map(([a, kx, kz, v, p]) => `${a.toFixed(3)}*sin(${kx.toFixed(3)}*p.x + ${kz.toFixed(3)}*p.y + ${v.toFixed(3)}*t + ${p.toFixed(3)})`).join(' + ');
export const raftAt = (t) => { const e = 0.3; return { y: L(0, 0, t), sx: 0.85 * (L(e, 0, t) - L(-e, 0, t)) / (2 * e), sz: 0.85 * (L(0, e, t) - L(0, -e, t)) / (2 * e) }; };
export const onRaft = (x, y, z, t) => { const R = raftAt(t); return R.y + y + x * R.sx + z * R.sz; };
export const RAFT = { x: 1.12, z: 1.02, r: 0.17, cy: 0.13, floor: 0.09 };   // half axes of the middle of the tube, tube radius
