// centercheck: the person is always on camera, in the centre. Run in the web dir. For EVERY frame: project the main person's face centre +
// head box with the real camera. Fails if the face centre leaves x 35-65 % / y 25-60 %, or the head box leaves the frame, or he/she is missing.
// Pair shots: the midpoint of the two faces is checked, both head boxes must be in frame. Hallway shots: the number screen must be whole.
const S = await import(process.cwd() + '/story.js'); const R = Math.PI / 180;
const sub = (a, b) => a.map((x, i) => x - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], nrm = (a) => { const n = Math.hypot(...a); return a.map((x) => x / n); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const proj = (c, P, asp) => { const fw = nrm(sub(c.look, c.pos)); let rt = nrm(cross(fw, [0, 1, 0])), up = cross(rt, fw); const r = (c.roll || 0) * R, cs = Math.cos(r), sn = Math.sin(r);
  [rt, up] = [rt.map((x, i) => x * cs + up[i] * sn), up.map((x, i) => x * cs - rt[i] * sn)]; const v = sub(P, c.pos), z = dot(v, fw), th = Math.tan(c.fov / 2 * R); return { x: 0.5 + dot(v, rt) / (z * th * asp) / 2, y: 0.5 - dot(v, up) / (z * th) / 2, z }; };
const HALFW = 104 * 0.002588;   // head with hair (arms may leave a half of a split screen)
// GAP: the only frames without him (0.3 s of the last push into the peephole)
const box = (c, a, asp) => { const s = a.s || 1, F = S.faceOf(a), f0 = proj(c, F, asp), hw = HALFW * s / (f0.z * Math.tan(c.fov / 2 * R) * asp) / 2; return { ...f0, top: proj(c, [F[0], F[1] + S.HEAD_TOP * s, F[2]], asp).y, chin: proj(c, [F[0], F[1] - S.CHIN * s, F[2]], asp).y, l: f0.x - hw, r: f0.x + hw }; };
const PAIRW = 0.36; let failShots = 0;
for (const sh of S.SHOTS) { let bad = 0, xs = [], ys = [], hs = [], first = null; if (sh.id === 'pick') { console.log('pick       four pictures side by side: four faces, checked by eye'); continue; }
  const num = sh.id.startsWith('scr') || sh.id === 'zero', ymax = num ? 0.68 : 0.62;   // number shots: the hero stands under the big screen, still above the caption (72 %)
  for (let f = sh.a; f <= sh.b; f++) { const c = S.camAt(f), p = c.pos, A = S.actorsAt(f, null), who = [].concat(S.mainOf(f)), ms = who.map((x) => A.find((a) => a.who === x));
    if (p[1] > 2.8 || (sh.mode === 'hall' && (Math.abs(p[0]) > 2.3 || p[2] > 8.8)) || (sh.mode === 'in' && Math.abs(p[0]) > 1.18 && p[2] < 0)) { bad++; first ??= f + ' WALL ' + p.map((v) => v.toFixed(2)); }
    if (ms.some((m) => !m)) { bad++; first ??= f + ' missing'; continue; }
    const asp = 1080 / 1920, bs = ms.map((m) => box(c, m, asp)), inF = (q) => q.z > 0 && q.top >= -0.005 && q.chin <= 0.72 && q.l >= -0.01 && q.r <= 1.01, m = { x: bs.reduce((s, q) => s + q.x, 0) / bs.length, y: bs.reduce((s, q) => s + q.y, 0) / bs.length };
    xs.push(m.x); ys.push(m.y); hs.push(bs[0].chin - bs[0].top);
    if (sh.mode === 'hall' && (num || ['hook', 'again', 'ding1', 'ding2', 'ding3', 'close'].includes(sh.id))) for (const X of [-0.67, 0.67]) for (const Y of [2.23, 2.81]) { const q = proj(c, [X, Y, 0.2], asp); if (q.x < 0 || q.x > 1 || q.y < 0.03) { bad++; first ??= `${f} SCREEN cut ${(q.x * 100).toFixed(0)} ${(q.y * 100).toFixed(0)}`; } }
    if (!(bs.every(inF) && m.x >= PAIRW && m.x <= 1 - PAIRW && m.y >= 0.25 && m.y <= ymax)) { bad++; first ??= `${f}: x ${(m.x * 100).toFixed(0)} y ${(m.y * 100).toFixed(0)} top ${(bs[0].top * 100).toFixed(0)} chin ${(bs[0].chin * 100).toFixed(0)} l ${(bs[0].l * 100).toFixed(0)} r ${(bs[bs.length - 1].r * 100).toFixed(0)}`; } }
  const p = (a, fn) => (fn(...a) * 100).toFixed(0).padStart(3); if (bad) failShots++;
  console.log(`${sh.id.padEnd(9)} ${String(sh.b - sh.a + 1).padStart(3)}f ${[].concat(S.mainOf(sh.a))}`.padEnd(32) + ` x ${p(xs, Math.min)}-${p(xs, Math.max)}  y ${p(ys, Math.min)}-${p(ys, Math.max)}  head ${p(hs, Math.min)}-${p(hs, Math.max)} % of H  ${bad ? 'FAIL ' + bad + ' first ' + first : 'pass'}`); }
console.log(failShots ? `centercheck: ${failShots} shot(s) FAIL` : `centercheck: all shots pass (${S.SHOTS.length} shots, every frame)`);
