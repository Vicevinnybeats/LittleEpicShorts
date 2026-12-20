// Day 5 cast (Harrison Okene story) — new outfits/hats in the locked Ricks look (thick FC ink, soft shade, painted detail).
// Harrison: ship's cook (apron over an orange tee), later the same tee in the flooded cabin, then a diving helmet, then his own dive suit.
// Divers: dark dry suits with yellow / orange side stripes and a harness, yellow commercial dive helmet with a round face window.
// Crew on the support ship: hi-vis vest + hard hat, green overalls + red beanie.

OUTFIT.drysuit = (g, b, o) => {
  const c = o.top ?? "#262b35", st = o.stripe ?? "#f2c230";
  g.fillStyle = c; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40);
  // side stripes
  for (const s of [-1, 1]) { P(g, [[b.cx + s * 44, b.y0 - 20], [b.cx + s * 60, b.y0 - 20], [b.cx + s * 64, b.y1 + 20], [b.cx + s * 48, b.y1 + 20]]); fillLine(g, st, 2.5); }
  // neck seal
  P(g, sup(b.cx, b.y0 + 2, 46, 16, 2, 2)); fillLine(g, mulc(c, 1.5), 3);
  // harness straps + chest ring
  for (const s of [-1, 1]) line(g, [[b.cx + s * 34, b.y0 - 6], [b.cx + s * 10, b.y0 + 120]], 11, "#8a8f99");
  for (const s of [-1, 1]) line(g, [[b.cx + s * 34, b.y0 - 6], [b.cx + s * 10, b.y0 + 120]], 2.2, FC);
  ell(g, b.cx, b.y0 + 116, 13, 13, null, 5); ell(g, b.cx, b.y0 + 116, 13, 13, null, 2.5);
  g.strokeStyle = "#c9ced6"; g.lineWidth = 3; g.beginPath(); g.ellipse(b.cx, b.y0 + 116, 12, 12, 0, 0, 7); g.stroke();
  // weight belt with lead blocks
  g.fillStyle = "#1a1a1e"; g.fillRect(b.x0 - 20, b.y1 - 64, b.w + 40, 22); line(g, [[b.x0 - 20, b.y1 - 64], [b.x1 + 20, b.y1 - 64]], 2.5); line(g, [[b.x0 - 20, b.y1 - 42], [b.x1 + 20, b.y1 - 42]], 2.5);
  for (const dx of [-40, 0, 40]) { P(g, [[b.cx + dx - 11, b.y1 - 68], [b.cx + dx + 11, b.y1 - 68], [b.cx + dx + 11, b.y1 - 38], [b.cx + dx - 11, b.y1 - 38]]); fillLine(g, "#7d8590", 2.5); }
  P(g, [[b.cx - 12, b.y1 - 62], [b.cx + 12, b.y1 - 62], [b.cx + 12, b.y1 - 44], [b.cx - 12, b.y1 - 44]]); fillLine(g, "#c9ced6", 2.5);
  // gauge clipped to the harness
  ell(g, b.cx - 30, b.y0 + 160, 13, 13, "#f4f6f8", 3); line(g, [[b.cx - 30, b.y0 + 160], [b.cx - 22, b.y0 + 153]], 2.5, "#c0392b");
};
OUTFIT.blanket = (g, b, o) => {
  const c = o.top ?? "#c0573a"; g.fillStyle = c; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40);
  for (let i = -3; i <= 3; i++) line(g, [[b.cx + i * 26, b.y0 - 20], [b.cx + i * 30, b.y1 + 20]], 2.2, mulc(c, 0.75));
  for (const y of [b.y0 + 40, b.y0 + 150]) { g.fillStyle = "#f0d8a8"; g.fillRect(b.x0 - 20, y, b.w + 40, 10); }
  P(g, [[b.cx - 10, b.y0 - 20], [b.cx + 40, b.y0 + 60], [b.cx + 20, b.y1 + 20]]); fillLine(g, mulc(c, 0.85), 3);
};
// yellow commercial dive helmet: dome over the head, round face window so the white face and expression stay readable
HATS.divehelm = (g, cx, cy, o) => {
  const c = o.hatCol ?? "#f2c230", R = 132;
  g.save(); g.translate(cx, cy + 6);
  // outer shell with a face hole (even-odd), drawn over the head
  const ring = new Path2D(); ring.ellipse(0, 0, R, R * 0.96, 0, 0, Math.PI * 2); ring.ellipse(0, 4, 104, 100, 0, 0, Math.PI * 2);
  const gr = g.createRadialGradient(-50, -60, 10, 0, 0, R * 1.1); gr.addColorStop(0, mulc(c, 1.1)); gr.addColorStop(0.6, c); gr.addColorStop(1, mulc(c, [0.72, 0.6, 0.4]));
  g.fillStyle = gr; g.fill(ring, "evenodd");
  g.lineWidth = 11; g.strokeStyle = FC; g.beginPath(); g.ellipse(0, 0, R, R * 0.96, 0, 0, Math.PI * 2); g.stroke();
  // window frame (chrome) + glass glint
  g.lineWidth = 16; g.strokeStyle = "#c9ced6"; g.beginPath(); g.ellipse(0, 4, 106, 102, 0, 0, Math.PI * 2); g.stroke();
  g.lineWidth = 5; g.strokeStyle = FC; for (const r of [96, 116]) { g.beginPath(); g.ellipse(0, 4, r, r * 0.97, 0, 0, Math.PI * 2); g.stroke(); }
  g.lineWidth = 7; g.strokeStyle = "rgba(255,255,255,0.55)"; g.beginPath(); g.ellipse(0, 4, 84, 80, 0, 3.6, 4.4); g.stroke();
  // bolts on the frame
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + 0.2; ell(g, Math.cos(a) * 106, 4 + Math.sin(a) * 102, 6, 6, "#8a8f99", 2.5); }
  // top light + side valve + hose stub
  P(g, [[-26, -R + 4], [26, -R + 4], [20, -R - 26], [-20, -R - 26]]); fillLine(g, "#3a3f4a", 4);
  ell(g, 0, -R - 26, 20, 8, "#fff6c8", 4);
  P(g, [[R - 10, -20], [R + 26, -28], [R + 30, 6], [R - 6, 10]]); fillLine(g, "#8a8f99", 4);
  line(g, qc([R + 28, -10], [R + 60, 40], [R + 40, 120]), 16, FC); line(g, qc([R + 28, -10], [R + 60, 40], [R + 40, 120]), 9, "#2f3a4a");
  // neck dam
  P(g, sup(0, R * 0.93, 78, 13, 2, 2)); fillLine(g, "#2a2a30", 4);
  g.restore();
};
// thin mask + hood (diver close-ups, swimming)
PROPS.torch = (g, x, y) => { P(g, [[x - 10, y - 46], [x + 10, y - 46], [x + 12, y + 8], [x - 12, y + 8]]); fillLine(g, "#3a3f4a", 3.5); ell(g, x, y - 48, 15, 7, "#fff6c8", 3.5); };
PROPS.spoon = (g, x, y) => { line(g, [[x, y + 6], [x + 4, y - 70]], 10); line(g, [[x, y + 6], [x + 4, y - 70]], 5, "#a8743f"); ell(g, x + 4, y - 84, 14, 18, "#a8743f", 4); };
PROPS.pan = (g, x, y) => { line(g, [[x, y], [x + 30, y - 6]], 12); line(g, [[x, y], [x + 30, y - 6]], 6, "#3a2a22"); ell(g, x + 78, y - 12, 52, 16, "#4a4f5a", 4.5); ell(g, x + 78, y - 16, 40, 9, "#2b2f36", 0); };
PROPS.towel = (g, x, y) => { P(g, [[x - 18, y - 10], [x + 18, y - 10], [x + 24, y + 80], [x - 14, y + 84]]); fillLine(g, "#f4f1ea", 3.5); line(g, [[x - 14, y + 64], [x + 22, y + 62]], 5, "#5aa0d8"); };

export const CAST = {
  harrison: { o: { outfit: "apron", top: "#e0892e", pants: "#34466b", hairStyle: "curly", hair: "#1e1714" }, opts: { expr: "smile", R: "holdUp", propR: "spoon" }, name: "Harrison (cook)" },
  harrisonTee: { o: { outfit: "tee", top: "#e0892e", pants: "#34466b", hairStyle: "curly", hair: "#1e1714" }, opts: { expr: "nervous", L: "up", R: "up" }, name: "Harrison (cabin)" },
  harrisonHelm: { o: { outfit: "tee", top: "#e0892e", pants: "#34466b", hat: "divehelm" }, opts: { expr: "think", L: "hold" }, name: "Harrison (helmet)" },
  harrisonDiver: { o: { outfit: "drysuit", stripe: "#e0892e", hat: "divehelm", hatCol: "#e0892e", shoes: "#1b1b1b" }, opts: { expr: "grin", R: "thumb" }, name: "Harrison (diver, 2 yrs later)" },
  diverA: { o: { outfit: "drysuit", stripe: "#f2c230", hat: "divehelm", shoes: "#1b1b1b", moustache: "#3a2a22" }, opts: { expr: "shock", R: "holdUp", propR: "torch" }, name: "Diver 1" },
  diverB: { o: { outfit: "drysuit", stripe: "#ff8a1f", hat: "divehelm", hatCol: "#e8e2d4", shoes: "#1b1b1b" }, opts: { expr: "stern", L: "point" }, name: "Diver 2" },
  crewA: { o: { outfit: "vest", top: "#4a5f78", hat: "hardhat", hatCol: "#f5c02e", pants: "#2f3b52" }, opts: { expr: "smile", R: "wave" }, name: "Crew (deck)" },
  crewB: { o: { outfit: "overalls", top: "#3f8f6f", pants: "#2f4f7a", hat: "beanie", hatCol: "#c0392b", beard: "#6b4a32" }, opts: { expr: "think", L: "chin" }, name: "Crew (chamber)" },
};
