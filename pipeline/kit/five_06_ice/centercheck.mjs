// centercheck: the person is always on camera, in the centre. Run in the web dir. For EVERY frame: project the main person's face centre +
// head box with the real camera. Fails if the face centre leaves x 36-64 % / y 25-62 % (the look back over their shoulders: y to 70 %), if a head box
// leaves the frame or comes under 72 % (caption), or if the camera goes into the ground or a house. Pair shots: the midpoint is checked, both heads must be in frame.
// Also: no pine between the camera and the main person or nearer than 1 m to the camera; and behind the train the ice breaks up only after the last pair of feet
// (every plate that tilts or sinks is behind them).
const S = await import(process.cwd() + '/story.js'), G = await import(process.cwd() + '/geo.js'); const R = Math.PI / 180;
const sub = (a, b) => a.map((x, i) => x - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], nrm = (a) => { const n = Math.hypot(...a); return a.map((x) => x / n); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const proj = (c, P, asp) => { const fw = nrm(sub(c.look, c.pos)); let rt = nrm(cross(fw, [0, 1, 0])), up = cross(rt, fw); const r = (c.roll || 0) * R, cs = Math.cos(r), sn = Math.sin(r);
  [rt, up] = [rt.map((x, i) => x * cs + up[i] * sn), up.map((x, i) => x * cs - rt[i] * sn)]; const v = sub(P, c.pos), z = dot(v, fw), th = Math.tan(c.fov / 2 * R); return { x: 0.5 + dot(v, rt) / (z * th * asp) / 2, y: 0.5 - dot(v, up) / (z * th) / 2, z }; };
const HALFW = 104 * 0.002588;
const box = (c, a, asp) => { const s = a.s || 1, F = S.faceOf(a), f0 = proj(c, F, asp), hw = HALFW * s / (f0.z * Math.tan(c.fov / 2 * R) * asp) / 2; return { ...f0, top: proj(c, [F[0], F[1] + S.HEAD_TOP * s, F[2]], asp).y, chin: proj(c, [F[0], F[1] - S.CHIN * s, F[2]], asp).y, l: f0.x - hw, r: f0.x + hw }; };
let failShots = 0, dry = 1e9, dryAt = '';
for (const sh of S.SHOTS) { let bad = 0, xs = [], ys = [], hs = [], first = null, no = (m) => { bad++; first ??= m; }; const ymax = sh.wide ? 0.7 : 0.62;
  for (let f = sh.a; f <= sh.b; f++) { const c = S.camAt(f), p = c.pos, A = S.actorsAt(f, null), who = [].concat(S.mainOf(f)), ms = who.map((x) => A.find((a) => a.who === x)), W = S.worldAt(f);
    if (p[1] < G.floorY(p[0], p[2]) + 0.2) no(`${f} GROUND cam ${p.map((v) => v.toFixed(2))} ground ${G.floorY(p[0], p[2]).toFixed(2)}`);
    for (const [x, y, z, h] of G.TREES) { const wd = h * 0.22, m0 = A.find((a) => a.who === who[0]); if (!m0) continue; if (Math.hypot(x - p[0], z - p[2]) < wd * 0.8 + 0.3 && p[1] < y + h) no(`${f} TREE at camera ${x.toFixed(1)} ${z.toFixed(1)}`); const dx = m0.x - p[0], dz = m0.z - p[2], L = Math.hypot(dx, dz), k = ((x - p[0]) * dx + (z - p[2]) * dz) / (L * L); if (k > 0 && k < 0.95 && Math.abs((x - p[0]) * dz - (z - p[2]) * dx) / L < wd * 0.7 + 0.2) no(`${f} TREE before ${who[0]}`); }
    if (W.brk != null) for (const a of A) if (a.who) { const feet = a.z + (sh.brk === 1 ? 1.2 : 0); for (const P of G.PLATES) { const edge = P.c[1] - P.s * 0.9; if (edge > W.brk) dry = Math.min(dry, edge - feet); } if (dry < 0.5 && !dryAt) dryAt = sh.id + ' ' + a.who; }
    if (ms.some((m) => !m)) { no(f + ' missing'); continue; }
    const asp = 1080 / 1920, bs = ms.map((m) => box(c, m, asp)), inF = (q) => q.z > 0 && q.top >= -0.005 && q.chin <= 0.72 && q.l >= -0.01 && q.r <= 1.01, m = { x: bs.reduce((s, q) => s + q.x, 0) / bs.length, y: bs.reduce((s, q) => s + q.y, 0) / bs.length };
    xs.push(m.x); ys.push(m.y); hs.push(bs[0].chin - bs[0].top);
    if (!(bs.every(inF) && m.x >= 0.36 && m.x <= 0.64 && m.y >= 0.25 && m.y <= ymax)) no(`${f}: x ${(m.x * 100).toFixed(0)} y ${(m.y * 100).toFixed(0)} top ${(bs[0].top * 100).toFixed(0)} chin ${(bs[0].chin * 100).toFixed(0)} l ${(bs[0].l * 100).toFixed(0)} r ${(bs[bs.length - 1].r * 100).toFixed(0)}`); }
  const p = (a, fn) => (fn(...a) * 100).toFixed(0).padStart(3); if (bad) failShots++;
  console.log(`${sh.id.padEnd(9)} ${String(sh.b - sh.a + 1).padStart(3)}f ${[].concat(sh.main)}`.padEnd(32) + ` x ${p(xs, Math.min)}-${p(xs, Math.max)}  y ${p(ys, Math.min)}-${p(ys, Math.max)}  head ${p(hs, Math.min)}-${p(hs, Math.max)} % of H  ${bad ? 'FAIL ' + bad + ' first ' + first : 'pass'}`); }
console.log(`breaking ice stays at least ${dry.toFixed(1)} m behind the last feet ${dryAt}`); if (dry < 0.5) failShots++;
console.log(failShots ? `centercheck: ${failShots} shot(s) FAIL` : `centercheck: all shots pass (${S.SHOTS.length} shots, every frame)`);
