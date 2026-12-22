// usage (in the project web dir): node camproxy.mjs [cut,cut]   V=1 prints per-frame px
// camera-motion proxy: mean screen displacement (px at 270 wide) of a grid of points at the look depth, f -> f+1
const S = await import(process.cwd() + '/story.js');
const sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], nrm = (a) => { const n = Math.hypot(...a); return a.map((v) => v / n); };
const basis = (c) => { const fw = nrm(sub(c.look, c.pos)), rt0 = nrm(cross(fw, [0, 1, 0])), up0 = cross(rt0, fw), th = (c.roll || 0) * Math.PI / 180;
  const rt = rt0.map((v, i) => v * Math.cos(th) - up0[i] * Math.sin(th)), up = rt0.map((v, i) => v * Math.sin(th) + up0[i] * Math.cos(th));
  const tv = Math.tan(c.fov / 2 * Math.PI / 180); return { fw, rt, up, tv, th: tv * 1080 / 1920 }; };
const unproj = (c, B, x, y, z) => c.pos.map((p, i) => p + B.fw[i] * z + B.rt[i] * x * B.th * z + B.up[i] * y * B.tv * z);
const proj = (c, B, p) => { const v = sub(p, c.pos), z = dot(v, B.fw); return [dot(v, B.rt) / (z * B.th), dot(v, B.up) / (z * B.tv)]; };
export const mag = (f) => {
  const a = S.camAt(f), b = S.camAt(f + 1), A = basis(a), Bb = basis(b), z = Math.hypot(...sub(a.look, a.pos));
  let s = 0, n = 0;
  for (let i = -2; i <= 2; i++) for (let j = -4; j <= 4; j++) { const x = i * 0.4, y = j * 0.2, q = proj(b, Bb, unproj(a, A, x, y, z)); s += Math.hypot((q[0] - x) * 135, (q[1] - y) * 240); n++; }
  return s / n;
};
const want = process.argv[2] ? process.argv[2].split(',') : null, TH = +(process.env.TH || 0.4), FT = 2.0;
let mv = 0, fa = 0, tot = 0;
for (const c of S.CUTS) {
  const m = []; for (let f = c.a; f < c.b; f++) m.push(mag(f));
  const nm = m.filter((v) => v >= TH).length, nf = m.filter((v) => v >= FT).length; mv += nm; fa += nf; tot += m.length;
  if (!want || want.includes(c.id)) console.log(c.id.padEnd(11), String(m.length).padStart(4), 'mv', nm, 'fast', nf, process.env.V ? m.map((v) => v.toFixed(1)).join(' ') : '');
}
console.log('TOTAL proxy moving', (100 * mv / tot).toFixed(1), 'fast', (100 * fa / tot).toFixed(1));
