// CHANNEL RULE check (22 Dec): in every shot with a person, the main person's head must stay inside the centre box on
// EVERY frame: head centre at 35-65 % of the width, 25-60 % of the height, the whole head (r ~0.3 m x scale) inside the frame.
// Projects the head with the same camera as the render (lookAt + roll, 9:16). Run in the web dir. Exit code 1 on a fail.
const S = await import(process.cwd() + '/story.js');
const sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], nrm = (a) => { const n = Math.hypot(...a); return a.map((v) => v / n); };
const project = (c, p) => {
  const fw = nrm(sub(c.look, c.pos)), rt = nrm(cross(fw, [0, 1, 0])), up = cross(rt, fw), v = sub(p, c.pos);
  let x = dot(v, rt), y = dot(v, up); const z = dot(v, fw), th = (c.roll || 0) * Math.PI / 180;
  [x, y] = [x * Math.cos(th) + y * Math.sin(th), -x * Math.sin(th) + y * Math.cos(th)];
  const tv = Math.tan(c.fov / 2 * Math.PI / 180), th_ = tv * 1080 / 1920;
  return { x: 0.5 + 0.5 * x / (z * th_), y: 0.5 - 0.5 * y / (z * tv), z, rx: 0.5 * 0.3 / (z * th_), ry: 0.5 * 0.3 / (z * tv) };
};
let fails = 0; const rows = [];
for (const s of S.CUTS) {
  let xs = [], ys = [], bad = 0, person = 0;
  for (let f = s.a; f <= s.b; f++) {
    const H = S.headAt(f); if (!H) continue; person++;
    const p = project(S.camAt(f), H.head), rx = p.rx * H.s, ry = p.ry * H.s;
    xs.push(p.x); ys.push(p.y);
    if (p.z <= 0 || p.x < 0.35 || p.x > 0.65 || p.y < 0.25 || p.y > 0.6 || p.x - rx < 0 || p.x + rx > 1 || p.y - ry < 0 || p.y + ry > 1) bad++;
  }
  const pc = (v) => (100 * v).toFixed(0).padStart(3);
  if (!person) { rows.push(`${s.id.padEnd(11)} no person (place shot)`); continue; }
  if (bad) fails++;
  rows.push(`${s.id.padEnd(11)} ${(S.RIG[s.id].size || '').padEnd(4)} ${person}/${s.b - s.a + 1}f  x ${pc(Math.min(...xs))}-${pc(Math.max(...xs))} %  y ${pc(Math.min(...ys))}-${pc(Math.max(...ys))} %  ${bad ? 'FAIL ' + bad + ' frames' : 'ok'}`);
}
console.log(rows.join('\n')); console.log('failed shots:', fails); process.exit(fails ? 1 : 0);
