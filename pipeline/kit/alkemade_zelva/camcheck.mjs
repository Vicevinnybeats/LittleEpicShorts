// Camera-motion check: for every shot, start vs end framing. zoom = change of the framed width at the look point
// (distance x tan(fov/2)), turn = change of view direction (deg), roll change, travel (m). Run in the web dir.
const S = await import(process.cwd() + '/story.js');
const d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const w = (c) => d(c.pos, c.look) * Math.tan(c.fov / 2 * Math.PI / 180);
const dir = (c) => { const v = c.look.map((x, i) => x - c.pos[i]), n = Math.hypot(...v); return v.map((x) => x / n); };
let weak = 0;
for (const s of S.SHOTS) {
  const A = S.camAt(s.a + 3), B = S.camAt(s.b - 1), z = Math.max(w(A), w(B)) / Math.min(w(A), w(B));
  const turn = Math.acos(Math.min(1, dir(A).reduce((t, x, i) => t + x * dir(B)[i], 0))) * 180 / Math.PI, tr = d(A.pos, B.pos), roll = Math.abs((B.roll || 0) - (A.roll || 0));
  const big = z >= 1.6 || turn >= 25 || roll >= 30 || (tr / d(A.pos, A.look) >= 0.6);
  if (!big) weak++;
  console.log(`${s.id.padEnd(11)} ${(s.b - s.a + 1).toString().padStart(3)}f  zoom x${z.toFixed(2).padStart(5)} ${w(B) < w(A) ? 'in ' : 'out'}  turn ${turn.toFixed(0).padStart(3)}deg  roll ${roll.toFixed(0).padStart(3)}  travel ${tr.toFixed(1).padStart(5)}m  ${big ? 'BIG' : 'small'}  ${S.MOVE_OF[s.id]}`);
}
console.log('shots with a small framing change:', weak);
