// Day 6 cast clothes: three astronauts in plain white suits (one accent colour each), engineers in 1970 shirts and ties.
// Invented faces, not likenesses. NO agency marks, flags, patches or names anywhere.
OUTFIT.suitw = (g, b, o) => { const c = o.top, a = o.acc, I = "#141012", k = b.h / 212; g.fillStyle = c; g.fillRect(b.x0 - 30, b.y0 - 30, b.w + 60, b.h + 60);
  for (const s of [-1, 1]) { P(g, [[s * 40, b.y0 - 24], [s * 66, b.y0 - 24], [s * 74, b.y1 + 30], [s * 52, b.y1 + 30]]); fillLine(g, a, 4.2); }
  line(g, [[0, b.y0 + 26], [0, b.y1 + 10]], 6, I); line(g, [[0, b.y0 + 26], [0, b.y1 + 10]], 2.4, "#c6ced8");
  P(g, sup(0, b.y0 - 2, 56, 25, 2.2, 2.2)); fillLine(g, "#aab4c2", 5, I); P(g, sup(0, b.y0 - 8, 44, 18, 2.2, 2.2)); fillLine(g, "#56606f", 4, I); line(g, qc([-46, b.y0 + 6], [-10, b.y0 + 22], [30, b.y0 + 17]), 3.4, "#fff");
  for (const s of [-1, 1]) for (const [y, cc] of [[64, "#3f8fe0"], [100, "#e2453a"]]) { ell(g, s * 25, b.y0 + y * k, 12, 12, "#c6ced8", 4.4); ell(g, s * 25, b.y0 + y * k, 6, 6, cc, 2.6); }
  g.fillStyle = I; g.fillRect(b.x0 - 20, b.y1 - 48, b.w + 40, 22); g.fillStyle = "#8b97a8"; g.fillRect(b.x0 - 20, b.y1 - 45, b.w + 40, 16); };
OUTFIT.pshirt = (g, b, o) => { const c = o.top; g.fillStyle = c; g.fillRect(b.x0 - 30, b.y0 - 30, b.w + 60, b.h + 60);
  if (o.stripeC) for (let x = b.x0 - 10; x < b.x1 + 16; x += 19) line(g, [[x, b.y0 - 20], [x, b.y1 + 20]], 3, o.stripeC);
  P(g, [[-12, b.y0 + 8], [12, b.y0 + 8], [24, b.y0 + 118], [0, b.y0 + 140], [-24, b.y0 + 118]]); fillLine(g, o.tie, 4); for (let i = 0; i < 4; i++) line(g, [[-14 - i * 2, b.y0 + 48 + i * 20], [15 + i * 2, b.y0 + 36 + i * 20]], 6, mulc(o.tie, 1.5)); P(g, [[-14, b.y0 + 2], [14, b.y0 + 2], [9, b.y0 + 26], [-9, b.y0 + 26]]); fillLine(g, mulc(o.tie, 1.25), 3.6);
  for (const s of [-1, 1]) { P(g, [[0, b.y0 + 12], [s * 15, b.y0 - 16], [s * 48, b.y0 - 4], [s * 36, b.y0 + 42]]); fillLine(g, mulc(c, 1.06), 4); } P(g, [[32, b.y0 + 62], [62, b.y0 + 62], [62, b.y0 + 98], [32, b.y0 + 98]]); fillLine(g, mulc(c, 0.95), 3); for (const [x, cc] of [[40, "#e2453a"], [49, "#2f6fc8"]]) { line(g, [[x, b.y0 + 50], [x, b.y0 + 74]], 7); line(g, [[x, b.y0 + 51], [x, b.y0 + 73]], 3.4, cc); }
  g.fillStyle = "#3a2a22"; g.fillRect(b.x0 - 20, b.y1 - 22, b.w + 40, 24); P(g, [[-16, b.y1 - 24], [16, b.y1 - 24], [16, b.y1 + 2], [-16, b.y1 + 2]]); fillLine(g, "#e0b850", 3); };

export const CAST = {};
