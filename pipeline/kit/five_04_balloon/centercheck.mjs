// centercheck: the person is always on camera, in the centre. Run in the web dir. For EVERY frame: project the main person's face centre + head box with the real camera.
// Fails if the face centre (pairs and the row of five: the midpoint) leaves x 36-64 % / y 25-62 % (wide shots: S.ymax), if a head box leaves the frame or comes under 72 % (caption),
// or if the camera goes into the sea. Also: on the ropes BOTH hands of everybody are on a white rope (one hand for the boy while he cuts) in every frame.
const S = await import(process.cwd() + '/story.js'), G = await import(process.cwd() + '/geo.js'), RG = await import(process.cwd() + '/rig.js'), CH = await import(process.cwd() + '/chx.js'); const R = Math.PI / 180;
const sub = (a, b) => a.map((x, i) => x - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], nrm = (a) => { const n = Math.hypot(...a); return a.map((x) => x / n); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const proj = (c, P, asp) => { const fw = nrm(sub(c.look, c.pos)); let rt = nrm(cross(fw, [0, 1, 0])), up = cross(rt, fw); const r = (c.roll || 0) * R, cs = Math.cos(r), sn = Math.sin(r);
  [rt, up] = [rt.map((x, i) => x * cs + up[i] * sn), up.map((x, i) => x * cs - rt[i] * sn)]; const v = sub(P, c.pos), z = dot(v, fw), th = Math.tan(c.fov / 2 * R); return { x: 0.5 + dot(v, rt) / (z * th * asp) / 2, y: 0.5 - dot(v, up) / (z * th) / 2, z }; };
const HALFW = 104 * 0.002588;
const box = (c, a, asp) => { const s = a.s || 1, F = S.faceOf(a), f0 = proj(c, F, asp), hw = HALFW * s / (f0.z * Math.tan(c.fov / 2 * R) * asp) / 2; return { ...f0, top: proj(c, [F[0], F[1] + S.HEAD_TOP * s, F[2]], asp).y, chin: proj(c, [F[0], F[1] - S.CHIN * s, F[2]], asp).y, l: f0.x - hw, r: f0.x + hw }; };
let failShots = 0, hands = 0, worst = 0, worstAt = '';
for (const sh of S.SHOTS) { let bad = 0, xs = [], ys = [], hs = [], first = null, no = (m) => { bad++; first ??= m; }; const ymax = sh.ymax || 0.62, cmax = 0.725;
  for (let f = sh.a; f <= sh.b; f++) { const c = S.camAt(f), p = c.pos, A = S.actorsAt(f, null), who = [].concat(S.mainOf(f)), ms = who.map((x) => A.find((a) => a.who === x)), T = S.rigAt(f);
    if (p[1] < 0.4) no(`${f} camera ${p[1].toFixed(2)} m over the sea`);
    for (const a of A) if (a.hang) for (const s of a.oneHand ? [-1] : [-1, 1]) { const h = RG.armMix(CH.CHX[a.who], 'stand', s, s < 0 ? a.opts.L : a.opts.R)[2], y = -h[1] * RG.DU * a.s, x = h[0] * RG.DU * a.s, r = a.roll || 0, P = [a.x + x * Math.cos(r) - y * Math.sin(r), a.y + x * Math.sin(r) + y * Math.cos(r)], e = Math.min(...G.ROPES.map((X) => { const q0 = G.rigPt(T, [X, 0, 0]), dx = P[0] - q0[0], dy = P[1] - q0[1]; return Math.abs(dx * Math.cos(T.rz) + dy * Math.sin(T.rz)); })); hands++; if (e > worst) { worst = e; worstAt = `${sh.id} ${a.who}`; } if (e > 0.02) no(`${f} hand of ${a.who} ${e.toFixed(3)} m off the rope`); }
    if (ms.some((m) => !m)) { no(f + ' missing'); continue; }
    const asp = 1080 / 1920, bs = ms.map((m) => box(c, m, asp)), inF = (q) => q.z > 0 && q.top >= -0.005 && q.chin <= cmax && q.l >= -0.01 && q.r <= 1.01, m = { x: bs.reduce((s, q) => s + q.x, 0) / bs.length, y: bs.reduce((s, q) => s + q.y, 0) / bs.length };
    xs.push(m.x); ys.push(m.y); hs.push(bs[0].chin - bs[0].top);
    if (!(bs.every(inF) && m.x >= 0.36 && m.x <= 0.64 && m.y >= 0.25 && m.y <= ymax)) no(`${f}: x ${(m.x * 100).toFixed(0)} y ${(m.y * 100).toFixed(0)} top ${(bs[0].top * 100).toFixed(0)} chin ${(bs[0].chin * 100).toFixed(0)} l ${(bs[0].l * 100).toFixed(0)} r ${(bs[bs.length - 1].r * 100).toFixed(0)}`); }
  const p = (a, fn) => (fn(...a) * 100).toFixed(0).padStart(3); if (bad) failShots++;
  console.log(`${sh.id.padEnd(9)} ${String(sh.b - sh.a + 1).padStart(3)}f ${[].concat(sh.main)}`.padEnd(32) + ` x ${p(xs, Math.min)}-${p(xs, Math.max)}  y ${p(ys, Math.min)}-${p(ys, Math.max)}  head ${p(hs, Math.min)}-${p(hs, Math.max)} % of H  ${bad ? 'FAIL ' + bad + ' first ' + first : 'pass'}`); }
console.log(`hands on ropes: ${hands} checked, worst ${(worst * 100).toFixed(1)} cm from the rope (${worstAt})`);
console.log(failShots ? `centercheck: ${failShots} shot(s) FAIL` : `centercheck: all shots pass (${S.SHOTS.length} shots, every frame)`);
