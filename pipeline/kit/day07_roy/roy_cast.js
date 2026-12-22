// Day 7 cast: Roy (a park ranger from 30 to 65; an invented face, not a likeness) and four walkers. Plain clothes: no badges, logos, flags or lettering.
// ranger shirt: collar, two flap pockets, dark tie, belt with a plain buckle
OUTFIT.ranger = (g, b, o) => { const c = o.top, I = "#141012"; g.fillStyle = c; g.fillRect(b.x0 - 30, b.y0 - 30, b.w + 60, b.h + 60);
  P(g, [[-9, b.y0 + 14], [9, b.y0 + 14], [13, b.y0 + 104], [0, b.y0 + 120], [-13, b.y0 + 104]]); fillLine(g, o.tie, 3.6, I);
  for (const s of [-1, 1]) { P(g, [[0, b.y0 + 24], [s * 12, b.y0 - 20], [s * 48, b.y0 - 16], [s * 38, b.y0 + 30]]); fillLine(g, mulc(c, 1.14), 3.8, I);
    P(g, [[s * 24, b.y0 + 62], [s * 60, b.y0 + 60], [s * 60, b.y0 + 102], [s * 24, b.y0 + 104]]); fillLine(g, mulc(c, 0.9), 3.2, I); P(g, [[s * 22, b.y0 + 58], [s * 62, b.y0 + 56], [s * 60, b.y0 + 72], [s * 42, b.y0 + 78], [s * 24, b.y0 + 74]]); fillLine(g, mulc(c, 1.06), 3.2, I); ell(g, s * 42, b.y0 + 70, 3.6, 3.6, "#f0d890", 2); }
  line(g, [[0, b.y0 + 116], [0, b.y1]], 3, I); g.fillStyle = "#5a3a22"; g.fillRect(b.x0 - 20, b.y1 - 24, b.w + 40, 26); line(g, [[b.x0 - 20, b.y1 - 24], [b.x1 + 20, b.y1 - 24]], 3.4, I); P(g, sup(0, b.y1 - 11, 17, 12, 3, 3)); fillLine(g, "#e8b83a", 3.6, I); };
OUTFIT.jumper = (g, b, o) => { const c = o.top; g.fillStyle = c; g.fillRect(b.x0 - 30, b.y0 - 30, b.w + 60, b.h + 60); for (let y = b.y0 + 34; y < b.y1; y += 26) line(g, Array.from({ length: 13 }, (_, i) => [b.x0 - 6 + i * (b.w + 12) / 12, y + (i % 2 ? 7 : 0)]), 3, o.knit ?? mulc(c, 1.25));
  P(g, sup(b.cx, b.y0 - 2, 40, 17, 2, 2)); fillLine(g, mulc(c, 0.85), 3.4); g.fillStyle = mulc(c, 0.82); g.fillRect(b.x0 - 20, b.y1 - 16, b.w + 40, 40); line(g, [[b.x0 - 20, b.y1 - 16], [b.x1 + 20, b.y1 - 16]], 3); };
OUTFIT.jacket = (g, b, o) => { const c = o.top; g.fillStyle = o.shirt; g.fillRect(b.x0 - 30, b.y0 - 30, b.w + 60, b.h + 60); for (const s of [-1, 1]) { P(g, [[s * 12, b.y0 + 30], [s * 40, b.y0 - 26], [s * 120, b.y0 - 26], [s * 120, b.y1 + 30], [s * 14, b.y1 + 30]]); fillLine(g, c, 4.5); line(g, [[s * 34, b.y1 - 70], [s * 66, b.y1 - 60]], 4, mulc(c, 0.6)); } };
{ const tee0 = OUTFIT.tee; OUTFIT.tee = (g, b, o) => { tee0(g, b, o); if (o.stripe) { g.fillStyle = o.stripe; for (let y = b.y0 + 24; y < b.y1; y += 34) g.fillRect(b.x0 - 30, y, b.w + 60, 12); } }; }

const IK = "#141012";
// brown boot, held upside up beside the face, with a smoking hole right through the sole (hole = see-through ring with a glowing rim)
PROPS.boot = (g, x, y) => { g.save(); g.translate(x, y - 6); g.rotate(-0.1); P(g, [[-34, -92], [22, -92], [24, -34], ...qc([24, -34], [78, -26], [78, 8], 8), [78, 20], [-36, 20]]); fillLine(g, "#8a5228", 5.5, IK); P(g, [[-40, 18], [82, 18], [80, 34], [-38, 34]]); fillLine(g, "#4a3020", 5, IK); P(g, [[-38, -100], [26, -100], [25, -82], [-37, -82]]); fillLine(g, "#6a3c1c", 4.6, IK);
  for (const k of [0, 1, 2]) line(g, [[2, -70 + k * 17], [24, -66 + k * 17]], 4.4, "#f0d8a8"); P(g, sup(36, -2, 21, 17, 2, 2)); fillLine(g, "#ff8a2a", 5, IK); P(g, sup(36, -2, 14, 11, 2, 2)); fillLine(g, "#ffe9a8", 3, "#7a2a10"); g.restore(); };
PROPS.can = (g, x, y) => { const c = "#3aa0a8"; g.save(); g.translate(x, y); g.scale(-1, 1); line(g, qc([-30, 22], [0, -22], [34, 20]), 12, IK); line(g, qc([-30, 22], [0, -22], [34, 20]), 6, c); P(g, [[-38, 20], [38, 20], [44, 92], [-44, 92]]); fillLine(g, c, 5, IK); line(g, [[-36, 40], [40, 40]], 4, mulc(c, 0.7)); P(g, [[40, 62], [88, 14], [100, 22], [44, 84]]); fillLine(g, mulc(c, 0.9), 4.6, IK); P(g, [[80, 2], [108, 26], [100, 36], [72, 12]]); fillLine(g, "#ffd23a", 4.4, IK); g.restore(); };
// the can tipped over the smoking shoulder (spout down and in)
PROPS.canTip = (g, x, y) => { g.save(); g.translate(x, y); g.rotate(-0.95); g.translate(-x, -y); PROPS.can(g, x, y); g.restore(); };
PROPS.mug = (g, x, y) => { P(g, [[x - 20, y - 34], [x + 20, y - 34], [x + 17, y + 12], [x - 17, y + 12]]); fillLine(g, "#f4f0e6", 4, IK); line(g, qc([x + 20, y - 22], [x + 40, y - 12], [x + 18, y + 4]), 9, IK); line(g, qc([x + 20, y - 22], [x + 40, y - 12], [x + 18, y + 4]), 4, "#f4f0e6"); ell(g, x, y - 34, 20, 6, "#6a4028", 3.4); };
PROPS.stick = (g, x, y) => { line(g, [[x - 6, y - 96], [x + 6, y + 176]], 14, IK); line(g, [[x - 6, y - 96], [x + 6, y + 176]], 8, "#a8713c"); };
// trophy: a plain golden cup, no name
PROPS.cup = (g, x, y) => { const c = "#ffc928", d = "#d8920e"; y -= 8; for (const s of [-1, 1]) { line(g, qc([x + s * 38, y - 112], [x + s * 82, y - 104], [x + s * 26, y - 58]), 15, IK); line(g, qc([x + s * 38, y - 112], [x + s * 82, y - 104], [x + s * 26, y - 58]), 8, c); }
  P(g, [[x - 46, y - 128], [x + 46, y - 128], ...qc([x + 46, y - 128], [x + 42, y - 52], [x + 9, y - 36], 8), [x + 9, y - 14], [x - 9, y - 14], ...qc([x - 9, y - 36], [x - 42, y - 52], [x - 46, y - 128], 8)]); fillLine(g, c, 5.5, IK); P(g, [[x + 14, y - 124], [x + 42, y - 124], ...qc([x + 42, y - 124], [x + 38, y - 60], [x + 12, y - 42], 8)]); g.fillStyle = d; g.fill(); line(g, [[x - 28, y - 112], [x - 24, y - 72]], 8, "#fff6c0");
  P(g, [[x - 34, y - 16], [x + 34, y - 16], [x + 40, y + 10], [x - 40, y + 10]]); fillLine(g, "#7a4a28", 5, IK); ell(g, x, y - 128, 46, 9, "#ffe58a", 4.4); };
PROPS.canOut = (g, x, y) => { g.save(); g.translate(x, y); g.scale(-1, 1); g.translate(-x, -y); PROPS.can(g, x, y); g.restore(); };
export const CAST = {};
