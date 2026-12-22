// Day 3 cast: the two Laura Buxtons (10; invented faces, not likenesses), a farmer in his 60s, two mums, a roofer, a hill walker.
// Plain clothes, no logos / flags / lettering. Animals: black Labrador, grey rabbit, guinea pig (own cards, or held / on a head).

// summer dress: round collar, two buttons, sash (the skirt is drawn by the rig: o.skirt)
OUTFIT.sundress = (g, b, o) => { const c = o.top; g.fillStyle = c; g.fillRect(b.x0 - 30, b.y0 - 30, b.w + 60, b.h + 60);
  if (o.print) for (let i = 0; i < 20; i++) { const x = b.x0 + ((i * 41) % b.w), y = b.y0 + 24 + ((i * 59) % (b.h - 20)); ell(g, x, y, 5, 5, o.print, 0); ell(g, x, y, 2, 2, "#e8902a", 0); }
  for (const s of [-1, 1]) { P(g, [...qc([b.cx, b.y0 + 2], [b.cx + s * 10, b.y0 + 34], [b.cx + s * 40, b.y0 + 20]), ...qc([b.cx + s * 40, b.y0 + 20], [b.cx + s * 44, b.y0 - 4], [b.cx + s * 24, b.y0 - 14])]); fillLine(g, o.collar ?? "#fffaf0", 3.2); }
  g.fillStyle = o.belt; g.fillRect(b.x0 - 20, b.y1 - 30, b.w + 40, 20); line(g, [[b.x0 - 20, b.y1 - 30], [b.x1 + 20, b.y1 - 30]], 2.6); line(g, [[b.x0 - 20, b.y1 - 10], [b.x1 + 20, b.y1 - 10]], 2.6); };
// blue dungarees over a striped long-sleeved top
OUTFIT.dungarees = (g, b, o) => { g.fillStyle = o.top; g.fillRect(b.x0 - 30, b.y0 - 30, b.w + 60, b.h + 60); g.fillStyle = o.stripe; for (let y = b.y0 - 10; y < b.y1; y += 22) g.fillRect(b.x0 - 30, y, b.w + 60, 9);
  const d = o.pants, w = b.w / 2 - 14; P(g, [[-w * 0.72, b.y0 + 40], [w * 0.72, b.y0 + 40], [w * 0.8, b.y0 + 92], [b.x1 + 20, b.y0 + 104], [b.x1 + 20, b.y1 + 30], [b.x0 - 20, b.y1 + 30], [b.x0 - 20, b.y0 + 104], [-w * 0.8, b.y0 + 92]]); fillLine(g, d, 4);
  for (const s of [-1, 1]) { line(g, [[s * w * 0.62, b.y0 + 46], [s * (w + 2), b.y0 - 16]], 17); line(g, [[s * w * 0.62, b.y0 + 46], [s * (w + 2), b.y0 - 16]], 11, d); ell(g, s * w * 0.6, b.y0 + 52, 7, 7, "#f0c84a", 2.6); }
  P(g, [[-19, b.y0 + 58], [19, b.y0 + 58], [19, b.y0 + 84], [0, b.y0 + 92], [-19, b.y0 + 84]]); fillLine(g, mulc(d, 1.14), 2.8); };
// farmer: checked shirt, waxed waistcoat
OUTFIT.farm = (g, b, o) => { g.fillStyle = o.top; g.fillRect(b.x0 - 30, b.y0 - 30, b.w + 60, b.h + 60); g.fillStyle = "rgba(255,255,255,0.35)"; for (let x = b.x0 - 20; x < b.x1 + 20; x += 22) g.fillRect(x, b.y0 - 20, 6, b.h + 40); g.fillStyle = "rgba(90,20,20,0.3)"; for (let y = b.y0 - 10; y < b.y1 + 20; y += 22) g.fillRect(b.x0 - 20, y, b.w + 40, 6);
  for (const s of [-1, 1]) { P(g, [[s * 16, b.y0 + 20], [s * 44, b.y0 - 24], [s * 110, b.y0 - 24], [s * 110, b.y1 + 30], [s * 10, b.y1 + 30]]); fillLine(g, o.vest, 4.5); P(g, [[s * 28, b.y1 - 66], [s * 62, b.y1 - 68], [s * 62, b.y1 - 26], [s * 28, b.y1 - 24]]); fillLine(g, mulc(o.vest, 0.88), 3); line(g, [[s * 26, b.y1 - 54], [s * 64, b.y1 - 56]], 2.6);
    P(g, [[0, b.y0 + 10], [s * 34, b.y0 - 14], [s * 30, b.y0 + 24]]); fillLine(g, mulc(o.top, 1.1), 3); } };
// knitted jumper / cardigan
OUTFIT.jumper = (g, b, o) => { const c = o.top; g.fillStyle = c; g.fillRect(b.x0 - 30, b.y0 - 30, b.w + 60, b.h + 60); for (let y = b.y0 + 34; y < b.y1; y += 26) line(g, Array.from({ length: 13 }, (_, i) => [b.x0 - 6 + i * (b.w + 12) / 12, y + (i % 2 ? 7 : 0)]), 3, o.knit ?? mulc(c, 1.25));
  P(g, sup(b.cx, b.y0 - 2, 40, 17, 2, 2)); fillLine(g, mulc(c, 0.85), 3.4); g.fillStyle = mulc(c, 0.82); g.fillRect(b.x0 - 20, b.y1 - 16, b.w + 40, 40); line(g, [[b.x0 - 20, b.y1 - 16], [b.x1 + 20, b.y1 - 16]], 3); };
// open rain jacket over a tee (walker), hi-vis free work jacket (roofer)
OUTFIT.jacket = (g, b, o) => { const c = o.top; g.fillStyle = o.shirt; g.fillRect(b.x0 - 30, b.y0 - 30, b.w + 60, b.h + 60); for (const s of [-1, 1]) { P(g, [[s * 12, b.y0 + 30], [s * 40, b.y0 - 26], [s * 120, b.y0 - 26], [s * 120, b.y1 + 30], [s * 14, b.y1 + 30]]); fillLine(g, c, 4.5); line(g, [[s * 34, b.y1 - 70], [s * 66, b.y1 - 60]], 4, mulc(c, 0.6)); } };

// a telephone handset with a curly cord
PROPS.handset = (g, x, y) => { const c = "#e8dcc0"; g.save(); g.translate(x, y); g.rotate(-0.12); P(g, [...qc([-13, -52], [26, -6], [-13, 40]), [-32, 40], [-30, 20], ...qc([-22, 16], [2, -6], [-22, -28]), [-30, -32], [-32, -52]]); fillLine(g, c, 4, "#141012"); g.restore();
  const pts = []; for (let i = 0; i <= 44; i++) pts.push([x - 14 + 7 * Math.cos(i * 1.4) + i * 0.7, y + 44 + i * 4.2 + 5 * Math.sin(i * 1.4)]); line(g, pts, 3.4, "#141012"); };
PROPS.hammer = (g, x, y) => { line(g, [[x, y + 22], [x + 10, y - 60]], 13, "#141012"); line(g, [[x, y + 22], [x + 10, y - 60]], 8, "#b07a45"); P(g, [[x - 18, y - 74], [x + 36, y - 68], [x + 34, y - 48], [x - 18, y - 54]]); fillLine(g, "#9aa2aa", 4, "#141012"); };
PROPS.stick = (g, x, y) => { line(g, [[x - 4, y - 90], [x + 8, y + 170]], 12, "#141012"); line(g, [[x - 4, y - 90], [x + 8, y + 170]], 7, "#9a6a3a"); };

export const CAST = {};
