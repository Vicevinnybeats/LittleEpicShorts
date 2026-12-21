// Day 2 (new count) cast: Nicholas Alkemade (stylised caricature, not a likeness), villagers, officers.
// Plain clothes and uniforms only: NO insignia, badges, roundels, crosses, flags or rank marks anywhere.

// leather flying jacket with a sheepskin collar, webbing harness (the unused parachute harness), flying-suit trousers
OUTFIT.flight = (g, b, o) => {
  const c = o.top ?? "#6e4428", sc = o.soot;
  g.fillStyle = c; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40);
  // panel seams
  for (const s of [-1, 1]) line(g, qc([b.cx + s * 50, b.y0 + 30], [b.cx + s * 46, b.y0 + 110], [b.cx + s * 52, b.y1 - 10]), 2.4, mulc(c, 0.7));
  // zip
  line(g, [[b.cx + 4, b.y0 + 20], [b.cx + 2, b.y1 + 10]], 3, "#2a1d14");
  for (let y = b.y0 + 30; y < b.y1; y += 12) line(g, [[b.cx - 1, y], [b.cx + 7, y]], 1.6, "#b8a27a");
  // pockets
  for (const s of [-1, 1]) { P(g, [[b.cx + s * 18, b.y1 - 80], [b.cx + s * 58, b.y1 - 84], [b.cx + s * 60, b.y1 - 34], [b.cx + s * 20, b.y1 - 30]]); fillLine(g, mulc(c, 0.86), 3); }
  // waist band
  g.fillStyle = mulc(c, 0.72); g.fillRect(b.x0 - 20, b.y1 - 26, b.w + 40, 26); line(g, [[b.x0 - 20, b.y1 - 26], [b.x1 + 20, b.y1 - 26]], 2.5);
  // harness webbing (shoulder straps + chest buckle)
  for (const s of [-1, 1]) { line(g, [[b.cx + s * 40, b.y0 - 10], [b.cx + s * 22, b.y0 + 128]], 15, "#2a1d14"); line(g, [[b.cx + s * 40, b.y0 - 10], [b.cx + s * 22, b.y0 + 128]], 10, "#c9b27a"); }
  P(g, [[b.cx - 18, b.y0 + 118], [b.cx + 18, b.y0 + 118], [b.cx + 18, b.y0 + 140], [b.cx - 18, b.y0 + 140]]); fillLine(g, "#9aa0a6", 3);
  // sheepskin collar
  for (const s of [-1, 1]) { P(g, [[b.cx, b.y0 + 30], [b.cx + s * 70, b.y0 - 14], [b.cx + s * 84, b.y0 + 10], [b.cx + s * 30, b.y0 + 52]]); fillLine(g, "#efe3c8", 3.5);
    for (let i = 0; i < 5; i++) line(g, [[b.cx + s * (20 + i * 12), b.y0 + 30 - i * 6], [b.cx + s * (24 + i * 12), b.y0 + 22 - i * 6]], 1.6, "#c9b48c"); }
  if (sc) { g.fillStyle = "rgba(20,16,18,0.5)"; for (let i = 0; i < 9; i++) { const x = b.cx - 60 + ((i * 37) % 120), y = b.y0 + 40 + ((i * 53) % 150); g.beginPath(); g.ellipse(x, y, 12 + (i % 3) * 5, 7 + (i % 2) * 4, i, 0, 7); g.fill(); } }
};
// plain grey uniform tunic: four pockets, plain dark buttons, belt. No badges, no collar marks.
OUTFIT.greyuni = (g, b, o) => {
  const c = o.top ?? "#6d7370";
  g.fillStyle = c; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40);
  P(g, [[b.cx - 34, b.y0 - 10], [b.cx, b.y0 + 34], [b.cx + 34, b.y0 - 10], [b.cx + 20, b.y0 - 20], [b.cx - 20, b.y0 - 20]]); fillLine(g, mulc(c, 0.8), 3);
  line(g, [[b.cx, b.y0 + 34], [b.cx, b.y1 + 10]], 2.6, mulc(c, 0.6));
  for (const k of [60, 100, 140]) ell(g, b.cx + 8, b.y0 + k, 5, 5, "#3a3d3c", 2);
  for (const s of [-1, 1]) { P(g, [[b.cx + s * 16, b.y0 + 56], [b.cx + s * 54, b.y0 + 54], [b.cx + s * 54, b.y0 + 92], [b.cx + s * 16, b.y0 + 94]]); fillLine(g, mulc(c, 0.92), 2.6);
    P(g, [[b.cx + s * 14, b.y1 - 72], [b.cx + s * 60, b.y1 - 76], [b.cx + s * 62, b.y1 - 30], [b.cx + s * 16, b.y1 - 28]]); fillLine(g, mulc(c, 0.92), 2.6); }
  g.fillStyle = "#2a2624"; g.fillRect(b.x0 - 20, b.y1 - 104, b.w + 40, 18); P(g, [[b.cx - 14, b.y1 - 108], [b.cx + 14, b.y1 - 108], [b.cx + 14, b.y1 - 82], [b.cx - 14, b.y1 - 82]]); fillLine(g, "#7b7f80", 2.5);
};
// villager wool coat with a knitted scarf
OUTFIT.coat = (g, b, o) => {
  const c = o.top ?? "#7a5a3a", sc = o.scarf ?? "#b8402e";
  g.fillStyle = c; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40);
  line(g, [[b.cx + 10, b.y0 + 20], [b.cx + 6, b.y1 + 10]], 3, mulc(c, 0.6));
  for (const k of [70, 120, 170]) ell(g, b.cx - 4, b.y0 + k, 6, 6, "#2e211d", 2);
  for (let i = 0; i < 8; i++) line(g, [[b.x0 - 10 + i * 22, b.y0 + 30], [b.x0 - 6 + i * 22, b.y1]], 1.4, mulc(c, 0.85));
  P(g, [[b.cx - 70, b.y0 - 14], [b.cx + 70, b.y0 - 14], [b.cx + 62, b.y0 + 26], [b.cx - 62, b.y0 + 26]]); fillLine(g, sc, 3.5);
  P(g, [[b.cx + 20, b.y0 + 16], [b.cx + 46, b.y0 + 16], [b.cx + 42, b.y0 + 110], [b.cx + 18, b.y0 + 104]]); fillLine(g, sc, 3.5);
  for (let i = 0; i < 4; i++) line(g, [[b.cx + 20, b.y0 + 40 + i * 18], [b.cx + 44, b.y0 + 40 + i * 18]], 1.8, mulc(sc, 0.7));
};
// leather flying helmet with ear flaps and goggles pushed up on the forehead (no badge)
HATS.flyhelm = (g, cx, cy, o) => {
  const c = o.hatCol ?? "#5a3a24";
  const cap = [...qc([cx - 92, cy + 10], [cx - 100, cy - 118], [cx, cy - 116], 14), ...qc([cx, cy - 116], [cx + 100, cy - 118], [cx + 92, cy + 10], 14), ...qc([cx + 92, cy + 10], [cx + 70, cy - 52], [cx, cy - 58], 10), ...qc([cx, cy - 58], [cx - 70, cy - 52], [cx - 92, cy + 10], 10)];
  P(g, cap); fillLine(g, c, 5.5, "#141012");
  for (const s of [-1, 1]) { P(g, sup(cx + s * 90, cy + 26, 22, 44, 2.2, 2.2)); fillLine(g, mulc(c, 0.85), 4.5, "#141012"); line(g, [[cx + s * 90, cy + 66], [cx + s * 70, cy + 120]], 4, "#2a1d14"); }
  line(g, qc([cx - 60, cy - 100], [cx, cy - 126], [cx + 60, cy - 100]), 2.4, mulc(c, 1.3));
  // goggles on the forehead
  line(g, qc([cx - 96, cy - 62], [cx, cy - 92], [cx + 96, cy - 62]), 9, "#141012");
  for (const s of [-1, 1]) { ell(g, cx + s * 34, cy - 80, 28, 22, "#9fb9c8", 5); ell(g, cx + s * 34, cy - 80, 28, 22, null, 5); line(g, [[cx + s * 26, cy - 92], [cx + s * 40, cy - 84]], 4, "rgba(255,255,255,0.8)"); }
  line(g, [[cx - 6, cy - 80], [cx + 6, cy - 80]], 6, "#141012");
};
// plain peaked cap, no badge
HATS.greycap = (g, cx, cy, o) => {
  const c = o.hatCol ?? "#6d7370";
  P(g, [[cx - 96, cy - 64], ...qc([cx - 96, cy - 64], [cx - 110, cy - 150], [cx, cy - 152]), ...qc([cx, cy - 152], [cx + 116, cy - 156], [cx + 104, cy - 76]), ...qc([cx + 104, cy - 76], [cx, cy - 92], [cx - 96, cy - 64])]); fillLine(g, c, 5.5, "#141012");
  g.fillStyle = "#2a2624"; P(g, [[cx - 92, cy - 66], [cx + 100, cy - 78], [cx + 100, cy - 62], [cx - 92, cy - 50]]); fillLine(g, "#2a2624", 4, "#141012");
  P(g, [...qc([cx - 84, cy - 52], [cx, cy - 66], [cx + 96, cy - 60]), ...qc([cx + 96, cy - 60], [cx + 30, cy - 20], [cx - 84, cy - 52])]); fillLine(g, "#1b1a1c", 4.5, "#141012");
};
HATS.furhat = (g, cx, cy, o) => { const c = o.hatCol ?? "#5a4430";
  const d = [[cx - 100, cy - 40], ...qc([cx - 100, cy - 40], [cx - 104, cy - 150], [cx, cy - 148]), ...qc([cx, cy - 148], [cx + 104, cy - 150], [cx + 100, cy - 40])]; P(g, d); fillLine(g, c, 5.5, "#141012");
  P(g, sup(cx, cy - 46, 108, 26, 2, 2)); fillLine(g, mulc(c, 1.25), 5, "#141012");
  for (let i = 0; i < 14; i++) line(g, [[cx - 96 + i * 14, cy - 60], [cx - 92 + i * 14, cy - 34]], 2, mulc(c, 0.8)); };
HATS.kerchief = (g, cx, cy, o) => { const c = o.hatCol ?? "#3f6f8f";
  P(g, [[cx - 104, cy + 30], ...qc([cx - 104, cy + 30], [cx - 112, cy - 140], [cx, cy - 136]), ...qc([cx, cy - 136], [cx + 112, cy - 140], [cx + 104, cy + 30]), ...qc([cx + 104, cy + 30], [cx + 76, cy - 50], [cx, cy - 64]), ...qc([cx, cy - 64], [cx - 76, cy - 50], [cx - 104, cy + 30])]); fillLine(g, c, 5.5, "#141012");
  for (let i = 0; i < 6; i++) ell(g, cx - 60 + i * 24, cy - 100 + (i % 2) * 14, 5, 5, "#f2e6c8", 0); };

PROPS.lantern = (g, x, y) => { line(g, [[x, y], [x, y + 20]], 4, "#141012");
  P(g, [[x - 22, y + 20], [x + 22, y + 20], [x + 26, y + 78], [x - 26, y + 78]]); fillLine(g, "#ffd76a", 4, "#141012");
  g.fillStyle = "rgba(255,240,170,0.9)"; g.beginPath(); g.ellipse(x, y + 50, 12, 18, 0, 0, 7); g.fill();
  for (const dx of [-24, 0, 24]) line(g, [[x + dx * 0.9, y + 20], [x + dx, y + 78]], 3, "#141012");
  P(g, [[x - 28, y + 12], [x + 28, y + 12], [x + 20, y + 22], [x - 20, y + 22]]); fillLine(g, "#3a3330", 3, "#141012");
  P(g, [[x - 30, y + 78], [x + 30, y + 78], [x + 30, y + 88], [x - 30, y + 88]]); fillLine(g, "#3a3330", 3, "#141012"); };
PROPS.whistle = (g, x, y) => { P(g, [[x - 6, y - 10], [x + 30, y - 16], [x + 32, y - 2], [x - 4, y + 4]]); fillLine(g, "#c9ced6", 3.5, "#141012"); ell(g, x + 36, y - 6, 12, 12, "#c9ced6", 3.5); };
// certificate: paper with unreadable scribble lines, no symbols, no seals
PROPS.cert = (g, x, y) => { P(g, [[x - 50, y - 70], [x + 50, y - 74], [x + 54, y + 60], [x - 46, y + 64]]); fillLine(g, "#f6efda", 4, "#141012");
  line(g, [[x - 30, y - 52], [x + 30, y - 54]], 5, "#6a5a4a");
  for (let i = 0; i < 6; i++) { const yy = y - 34 + i * 14; const pts = []; for (let k = 0; k <= 10; k++) pts.push([x - 36 + k * 7.2, yy + Math.sin(k * 2.1 + i) * 2.2]); line(g, pts, 2, "#7a6a5a"); }
  line(g, qc([x + 4, y + 46], [x + 20, y + 36], [x + 38, y + 48]), 2.4, "#3a3060"); };
PROPS.scrap = (g, x, y) => { P(g, [[x - 40, y - 20], [x - 10, y - 34], [x + 34, y - 26], [x + 44, y + 10], [x + 18, y + 34], [x - 22, y + 28], [x - 46, y + 6]]); fillLine(g, "#b9b2a4", 4, "#141012");
  for (const [dx, dy, r] of [[-14, -4, 10], [16, 8, 8], [24, -14, 5]]) ell(g, x + dx, y + dy, r, r * 0.8, "#2a2220", 2.5, "#141012");
  line(g, [[x + 44, y + 10], [x + 60, y + 56]], 6, "#c9b27a"); };

export const CAST = {
  alk: { o: { outfit: "flight", top: "#6e4428", pants: "#3a4458", hat: "flyhelm", shoes: "#1e1714" }, opts: { expr: "smile", R: "thumb" }, name: "Nicholas (flight gear)" },
};
