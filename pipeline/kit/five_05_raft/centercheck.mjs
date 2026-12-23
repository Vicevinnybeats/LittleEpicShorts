// centercheck: the person is always on camera, in the centre. Run in the web dir. For EVERY frame: project the main person's face centre +
// head box with the real camera. Fails if the face centre leaves x 36-64 % / y 25-62 % (feeding shot: y to 66 %), if a head box leaves the frame or comes under 72 % (caption),
// if somebody else's head is cut at the top or covers the main face, or if the camera touches the water. Groups: the midpoint is checked, every head must be in frame.
// Mouth close-ups: the mouth stays in the middle. The feeding arms card is not a person.
const S = await import(process.cwd() + '/story.js'), G = await import(process.cwd() + '/geo.js'); const R = Math.PI / 180;
const sub = (a, b) => a.map((x, i) => x - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], nrm = (a) => { const n = Math.hypot(...a); return a.map((x) => x / n); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const proj = (c, P, asp) => { const fw = nrm(sub(c.look, c.pos)); let rt = nrm(cross(fw, [0, 1, 0])), up = cross(rt, fw); const r = (c.roll || 0) * R, cs = Math.cos(r), sn = Math.sin(r);
  [rt, up] = [rt.map((x, i) => x * cs + up[i] * sn), up.map((x, i) => x * cs - rt[i] * sn)]; const v = sub(P, c.pos), z = dot(v, fw), th = Math.tan(c.fov / 2 * R); return { x: 0.5 + dot(v, rt) / (z * th * asp) / 2, y: 0.5 - dot(v, up) / (z * th) / 2, z }; };
const HALFW = 104 * 0.002588;
const box = (c, a, asp) => { const s = a.s || 1, F = S.faceOf(a), f0 = proj(c, F, asp), hw = HALFW * s / (f0.z * Math.tan(c.fov / 2 * R) * asp) / 2; return { ...f0, top: proj(c, [F[0], F[1] + S.HEAD_TOP * s, F[2]], asp).y, chin: proj(c, [F[0], F[1] - S.CHIN * s, F[2]], asp).y, l: f0.x - hw, r: f0.x + hw }; };
let failShots = 0;
for (const sh of S.SHOTS) { let bad = 0, xs = [], ys = [], hs = [], first = null, no = (m) => { bad++; first ??= m; }; const ymax = sh.faceMax || 0.62, cmax = 0.72;
  for (let f = sh.a; f <= sh.b; f++) { const c = S.camAt(f), p = c.pos, A = S.actorsAt(f, null), who = [].concat(S.mainOf(f)), ms = who.map((x) => A.find((a) => a.who === x));
    if (p[1] < G.L(p[0], p[2], f / 30) + 0.2) no(`${f} WATER cam ${p.map((v) => v.toFixed(2))}`);
    if (ms.some((m) => !m)) { no(f + ' missing'); continue; }
    const asp = 1080 / 1920;
    if (sh.macro) { const m = proj(c, ms[0].mouth, asp); xs.push(m.x); ys.push(m.y); hs.push(0); if (!(m.x > 0.38 && m.x < 0.62 && m.y > 0.3 && m.y < 0.58)) no(`${f}: mouth x ${m.x.toFixed(2)} y ${m.y.toFixed(2)}`); continue; }
    const bs = ms.map((m) => box(c, m, asp)), inF = (q) => q.z > 0 && q.top >= -0.005 && q.chin <= cmax && q.l >= -0.01 && q.r <= 1.01, m = { x: bs.reduce((s, q) => s + q.x, 0) / bs.length, y: bs.reduce((s, q) => s + q.y, 0) / bs.length };
    xs.push(m.x); ys.push(m.y); hs.push(bs[0].chin - bs[0].top);
    // nobody else's head may be cut by the frame edge or stand in front of the main person's face
    for (const a of A) if (!who.includes(a.who) && a.who !== 'feed') { const q = box(c, a, asp); if (q.z > 0 && q.top < -0.005 && q.r > 0 && q.l < 1) no(`${f}: head of ${a.who} cut at the top`); if (q.z < bs[0].z - 0.05 && q.l < bs[0].r - 0.02 && q.r > bs[0].l + 0.02 && q.top < bs[0].chin && q.chin > bs[0].top) no(`${f}: ${a.who} in front of ${who[0]}`); }
    if (!(bs.every(inF) && m.x >= 0.36 && m.x <= 0.64 && m.y >= 0.25 && m.y <= ymax)) no(`${f}: x ${(m.x * 100).toFixed(0)} y ${(m.y * 100).toFixed(0)} top ${bs.map((b) => (b.top * 100).toFixed(0))} chin ${bs.map((b) => (b.chin * 100).toFixed(0))} l ${bs.map((b) => (b.l * 100).toFixed(0))} r ${bs.map((b) => (b.r * 100).toFixed(0))}`); }
  const p = (a, fn) => (fn(...a) * 100).toFixed(0).padStart(3); if (bad) failShots++;
  console.log(`${sh.id.padEnd(9)} ${String(sh.b - sh.a + 1).padStart(3)}f ${[].concat(sh.main)}`.padEnd(32) + ` x ${p(xs, Math.min)}-${p(xs, Math.max)}  y ${p(ys, Math.min)}-${p(ys, Math.max)}  head ${p(hs, Math.min)}-${p(hs, Math.max)} % of H  ${bad ? 'FAIL ' + bad + ' first ' + first : 'pass'}`); }
console.log(failShots ? `centercheck: ${failShots} shot(s) FAIL` : `centercheck: all shots pass (${S.SHOTS.length} shots, every frame)`);
