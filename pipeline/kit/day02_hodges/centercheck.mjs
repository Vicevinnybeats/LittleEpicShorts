// centercheck (channel rule 22 Dec: the person is always on camera, in the centre). Run in the web dir.
// For EVERY frame: project the main person's face centre + head box (hair/hat top, chin, sides) with the real camera
// (pos, look, fov, roll; 1080x1920). A person shot fails if the face centre leaves x 35-65 % or y 25-60 %, or the head box
// leaves the frame, or the face is behind the camera. A pair shot (MAIN = [a, b]) fails if the midpoint of the two faces leaves
// x 35-65 % / y 25-60 % or either head box leaves the frame. A place shot (MAIN = null) fails if any person's head is in frame.
const S = await import(process.cwd() + '/story.js');
const ASP = 1080 / 1920, R = Math.PI / 180;
const sub = (a, b) => a.map((x, i) => x - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const nrm = (a) => { const n = Math.hypot(...a); return a.map((x) => x / n); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const proj = (c, P) => {
  const fw = nrm(sub(c.look, c.pos)); let rt = nrm(cross(fw, [0, 1, 0])), up = cross(rt, fw);
  const r = (c.roll || 0) * R, cs = Math.cos(r), sn = Math.sin(r);
  [rt, up] = [rt.map((x, i) => x * cs + up[i] * sn), up.map((x, i) => x * cs - rt[i] * sn)];
  const v = sub(P, c.pos), z = dot(v, fw), th = Math.tan(c.fov / 2 * R);
  return { x: 0.5 + dot(v, rt) / (z * th * ASP) / 2, y: 0.5 - dot(v, up) / (z * th) / 2, z };
};
const HALFW = 112 * 0.002588;   // head half width incl. hair
const box = (c, a) => { const s = a.s || 1, F = S.faceOf(a), f0 = proj(c, F);
  const top = proj(c, [F[0], F[1] + S.HEAD_TOP * s, F[2]]), chin = proj(c, [F[0], F[1] - S.CHIN * s, F[2]]);
  const hw = HALFW * s / (f0.z * Math.tan(c.fov / 2 * R) * ASP) / 2;
  return { ...f0, top: top.y, chin: chin.y, l: f0.x - hw, r: f0.x + hw }; };
const only = process.argv[2] ? process.argv[2].split(',') : null;
let failShots = 0;
for (const sh of S.SHOTS) {
  if (only && !only.includes(sh.id)) continue;
  let n = 0, bad = 0, xs = [], ys = [], first = null, vis = 0;
  for (let f = sh.a; f <= sh.b; f++) {
    const c = S.camAt(f), A = S.actorsAt(f, null).filter((a) => a.who), who = S.mainOf(f);
    if (who) {
      const ms = [].concat(who).map((w) => A.find((a) => a.who === w)); n++;
      if (ms.some((m) => !m)) { bad++; first = first ?? `${f}: ${who} missing`; continue; }
      const bs = ms.map((m) => box(c, m)), b = { ...bs[0], x: bs.reduce((s, q) => s + q.x, 0) / bs.length, y: bs.reduce((s, q) => s + q.y, 0) / bs.length };
      xs.push(b.x); ys.push(b.y);
      const inF = (q) => q.z > 0 && q.top >= 0 && q.chin <= 1 && q.l >= 0 && q.r <= 1;
      const ok = bs.every(inF) && b.x >= 0.35 && b.x <= 0.65 && b.y >= 0.25 && b.y <= 0.60;
      if (!ok) { bad++; first = first ?? `${f}: x ${(b.x * 100).toFixed(0)} y ${(b.y * 100).toFixed(0)} top ${(b.top * 100).toFixed(0)} z ${b.z.toFixed(2)}`; }
    } else {
      for (const a of A) { const b = box(c, a); if (b.z > 0 && b.r > 0 && b.l < 1 && b.chin > 0 && b.top < 1) { vis++; first = first ?? `${f}: ${a.who} in frame (x ${(b.x * 100).toFixed(0)} y ${(b.y * 100).toFixed(0)})`; break; } }
    }
  }
  const pct = (a, fn) => a.length ? (fn(...a) * 100).toFixed(0) : '-';
  const fail = bad + vis > 0; if (fail) failShots++;
  console.log(`${sh.id.padEnd(10)} ${String(sh.b - sh.a + 1).padStart(3)}f  ${S.MAIN[sh.id] ? ('main ' + S.MAIN[sh.id]).padEnd(13) : 'place shot   '}` +
    (S.MAIN[sh.id] ? ` x ${pct(xs, Math.min).padStart(3)}-${pct(xs, Math.max).padStart(3)} %  y ${pct(ys, Math.min).padStart(3)}-${pct(ys, Math.max).padStart(3)} %` : '                           ') +
    `  ${fail ? 'FAIL ' + (bad + vis) + ' frames, first ' + first : 'pass'}`);
}
console.log(failShots ? `centercheck: ${failShots} shot(s) FAIL` : 'centercheck: all shots pass');
