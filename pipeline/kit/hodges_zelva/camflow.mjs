// camflow: a quick estimate of the camera's global motion per frame from the camera path alone (no render), to tune the
// hold -> fast move -> hold timing before the render; flowcheck.py measures the real pixels afterwards. Run in the web dir.
// Rays through a 9x16 grid of the previous frame hit a shell at the look distance (subject) and at 3x it (set behind);
// they are re-projected with this frame's camera; the median screen shift (in % of the width) is the frame's motion.
const S = await import(process.cwd() + '/story.js');
const ASP = 1080 / 1920, R = Math.PI / 180, MOVING = 0.05, FAST = 0.5;
const sub = (a, b) => a.map((x, i) => x - b[i]), add = (a, b) => a.map((x, i) => x + b[i]), mul = (a, k) => a.map((x) => x * k);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], nrm = (a) => mul(a, 1 / Math.hypot(...a));
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const basis = (c) => { const fw = nrm(sub(c.look, c.pos)); let rt = nrm(cross(fw, [0, 1, 0])), up = cross(rt, fw); const r = (c.roll || 0) * R, cs = Math.cos(r), sn = Math.sin(r);
  return { fw, rt: rt.map((x, i) => x * cs + up[i] * sn), up: up.map((x, i) => x * cs - rt[i] * sn), th: Math.tan(c.fov / 2 * R) }; };
const proj = (c, B, P) => { const v = sub(P, c.pos), z = dot(v, B.fw); return [0.5 + dot(v, B.rt) / (z * B.th * ASP) / 2, 0.5 - dot(v, B.up) / (z * B.th) / 2]; };
const ray = (c, B, x, y) => nrm(add(add(B.fw, mul(B.rt, (x - 0.5) * 2 * B.th * ASP)), mul(B.up, (0.5 - y) * 2 * B.th)));
const rows = []; let mv = 0, fa = 0, n = 0; const per = {};
for (let f = 1; f < S.TOTAL; f++) {
  const sh = S.shotAt(f); if (S.shotAt(f - 1) !== sh) continue;
  const c0 = S.camAt(f - 1), c1 = S.camAt(f), B0 = basis(c0), B1 = basis(c1), D = Math.hypot(...sub(c0.look, c0.pos)), m = [];
  for (let i = 0; i < 9; i++) for (let j = 0; j < 16; j++) { const x = (i + 0.5) / 9, y = (j + 0.5) / 16, d = ray(c0, B0, x, y);
    for (const k of [1, 3]) { const P = add(c0.pos, mul(d, Math.min(D * k, 80))), q = proj(c1, B1, P); m.push(Math.hypot((q[0] - x), (q[1] - y) / ASP) * 100); } }
  m.sort((a, b) => a - b); const g = (m[m.length / 2 - 1] + m[m.length / 2]) / 2;
  n++; if (g >= MOVING) mv++; if (g >= FAST) fa++; (per[sh.id] ||= []).push(g);
}
for (const sh of S.SHOTS) { const v = per[sh.id] || []; const p = (t) => (100 * v.filter((x) => x >= t).length / Math.max(1, v.length)).toFixed(0).padStart(3);
  console.log(`${sh.id.padEnd(10)} ${String(sh.b - sh.a + 1).padStart(3)}f  moving ${p(MOVING)} %  fast ${p(FAST)} %  max ${Math.max(0, ...v).toFixed(2)}  ${S.MOVE_OF[sh.id]}`); }
console.log(`camflow estimate: moving ${(100 * mv / n).toFixed(1)} %  fast ${(100 * fa / n).toFixed(1)} %  (target 45-51 / 15-26)`);
