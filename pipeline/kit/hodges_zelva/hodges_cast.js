// Day 3 (new count) cast: Ann Hodges (stylised caricature, not a likeness), her landlady, a doctor, a scientist, police,
// reporters, a plain uniformed officer, a judge, a farmer, a buyer, townsfolk. Plain clothes and uniforms only:
// NO insignia, badges, patches, wings, flags, logos or rank marks anywhere. Props carry no readable text.

// 1950s house dress: shirt collar, buttons, belt (the skirt itself is drawn by the Zelva rig: o.skirt)
OUTFIT.housedress = (g, b, o) => {
  const c = o.top ?? "#6f9ec0";
  g.fillStyle = c; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40);
  if (o.print) for (let i = 0; i < 22; i++) { const x = b.x0 - 10 + ((i * 47) % (b.w + 20)), y = b.y0 + 10 + ((i * 71) % (b.h - 10)); ell(g, x, y, 6, 6, o.print, 0); ell(g, x + 7, y + 5, 3, 3, mulc(o.print, 0.7), 0); }
  for (const s of [-1, 1]) { P(g, [[b.cx, b.y0 + 4], [b.cx + s * 44, b.y0 - 10], [b.cx + s * 36, b.y0 + 30]]); fillLine(g, o.collar ?? "#f6f1e6", 3.5); }
  line(g, [[b.cx, b.y0 + 4], [b.cx, b.y1 - 30]], 2.4, mulc(c, 0.6));
  for (const k of [40, 80, 120]) ell(g, b.cx + 6, b.y0 + k, 5, 5, "#f6f1e6", 2.2);
  g.fillStyle = o.belt ?? mulc(c, 0.6); g.fillRect(b.x0 - 20, b.y1 - 34, b.w + 40, 18); line(g, [[b.x0 - 20, b.y1 - 34], [b.x1 + 20, b.y1 - 34]], 2.5); line(g, [[b.x0 - 20, b.y1 - 16], [b.x1 + 20, b.y1 - 16]], 2.5);
  if (o.apron) { P(g, [[b.cx - 50, b.y0 + 70], [b.cx + 50, b.y0 + 70], [b.cx + 56, b.y1 + 20], [b.cx - 56, b.y1 + 20]]); fillLine(g, o.apron, 3); }
};
// plain dark police shirt + tie + belt (no badge, no patch)
OUTFIT.police = (g, b, o) => {
  const c = o.top ?? "#2c3a5a";
  g.fillStyle = c; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40);
  for (const s of [-1, 1]) { P(g, [[b.cx, b.y0 + 2], [b.cx + s * 40, b.y0 - 10], [b.cx + s * 30, b.y0 + 24]]); fillLine(g, mulc(c, 1.25), 3); }
  P(g, [[b.cx - 7, b.y0 + 6], [b.cx + 7, b.y0 + 6], [b.cx + 11, b.y0 + 80], [b.cx, b.y0 + 92], [b.cx - 11, b.y0 + 80]]); fillLine(g, "#141822", 3);
  for (const s of [-1, 1]) { P(g, [[b.cx + s * 20, b.y0 + 40], [b.cx + s * 58, b.y0 + 38], [b.cx + s * 58, b.y0 + 76], [b.cx + s * 20, b.y0 + 78]]); fillLine(g, mulc(c, 0.9), 2.6); }
  g.fillStyle = "#1a1612"; g.fillRect(b.x0 - 20, b.y1 - 40, b.w + 40, 22); line(g, [[b.x0 - 20, b.y1 - 40], [b.x1 + 20, b.y1 - 40]], 2.5);
  P(g, [[b.cx - 14, b.y1 - 44], [b.cx + 14, b.y1 - 44], [b.cx + 14, b.y1 - 16], [b.cx - 14, b.y1 - 16]]); fillLine(g, "#8a8c90", 2.5);
};
// plain blue-grey service jacket: four pockets, plain buttons, belt. No wings, no badges, no rank.
OUTFIT.service = (g, b, o) => {
  const c = o.top ?? "#5d6f86";
  g.fillStyle = c; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40);
  P(g, [[b.cx - 36, b.y0 - 10], [b.cx, b.y0 + 52], [b.cx + 36, b.y0 - 10]]); fillLine(g, "#dfe3e6", 3);
  P(g, [[b.cx - 7, b.y0 + 4], [b.cx + 7, b.y0 + 4], [b.cx + 8, b.y0 + 46], [b.cx, b.y0 + 54], [b.cx - 8, b.y0 + 46]]); fillLine(g, "#252a33", 2.6);
  for (const s of [-1, 1]) { P(g, [[b.cx + s * 36, b.y0 - 10], [b.cx + s * 62, b.y0 + 4], [b.cx + s * 40, b.y0 + 60], [b.cx + s * 4, b.y0 + 64]]); fillLine(g, mulc(c, 1.12), 3); }
  for (const k of [80, 120, 160]) ell(g, b.cx + 4, b.y0 + k, 5, 5, "#3a3f46", 2);
  for (const s of [-1, 1]) { P(g, [[b.cx + s * 14, b.y1 - 70], [b.cx + s * 58, b.y1 - 74], [b.cx + s * 60, b.y1 - 32], [b.cx + s * 16, b.y1 - 30]]); fillLine(g, mulc(c, 0.92), 2.6); }
  g.fillStyle = mulc(c, 0.75); g.fillRect(b.x0 - 20, b.y1 - 96, b.w + 40, 16); line(g, [[b.x0 - 20, b.y1 - 96], [b.x1 + 20, b.y1 - 96]], 2.5);
};
// judge robe (plain black, white collar)
OUTFIT.robe = (g, b, o) => {
  g.fillStyle = "#1c1a20"; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40);
  for (const s of [-1, 1]) { P(g, [[b.cx, b.y0 + 2], [b.cx + s * 34, b.y0 - 10], [b.cx + s * 24, b.y0 + 22]]); fillLine(g, "#f4f1ea", 3); }
  for (let i = -3; i <= 3; i++) line(g, [[b.cx + i * 20, b.y0 + 40], [b.cx + i * 26, b.y1 + 10]], 2.2, "#3a3640");
};
// lady's wool coat with big buttons
OUTFIT.ladycoat = (g, b, o) => {
  const c = o.top ?? "#7a4a52";
  g.fillStyle = c; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40);
  for (const s of [-1, 1]) { P(g, [[b.cx, b.y0 + 30], [b.cx + s * 66, b.y0 - 14], [b.cx + s * 78, b.y0 + 8], [b.cx + s * 24, b.y0 + 56]]); fillLine(g, mulc(c, 1.2), 3.5); }
  for (const k of [80, 130, 180]) ell(g, b.cx - 6, b.y0 + k, 8, 8, "#2e211d", 2.4);
  line(g, [[b.cx + 6, b.y0 + 50], [b.cx + 2, b.y1 + 10]], 2.4, mulc(c, 0.6));
};
// plain round police cap (no badge)
HATS.policecap = (g, cx, cy, o) => { const c = o.hatCol ?? "#232f4a";
  P(g, [[cx - 92, cy - 66], ...qc([cx - 92, cy - 66], [cx - 104, cy - 146], [cx, cy - 150]), ...qc([cx, cy - 150], [cx + 108, cy - 150], [cx + 100, cy - 76]), ...qc([cx + 100, cy - 76], [cx, cy - 90], [cx - 92, cy - 66])]); fillLine(g, c, 5.5, "#141012");
  P(g, [[cx - 90, cy - 70], [cx + 98, cy - 80], [cx + 98, cy - 62], [cx - 90, cy - 52]]); fillLine(g, "#141822", 4, "#141012");
  P(g, [...qc([cx - 84, cy - 54], [cx, cy - 66], [cx + 96, cy - 60]), ...qc([cx + 96, cy - 60], [cx + 30, cy - 22], [cx - 84, cy - 54])]); fillLine(g, "#101014", 4.5, "#141012"); };
// plain side cap (garrison cap), no badge
HATS.garrison = (g, cx, cy, o) => { const c = o.hatCol ?? "#5d6f86";
  P(g, [[cx - 90, cy - 62], ...qc([cx - 90, cy - 62], [cx - 40, cy - 132], [cx + 20, cy - 124]), ...qc([cx + 20, cy - 124], [cx + 80, cy - 118], [cx + 92, cy - 64]), ...qc([cx + 92, cy - 64], [cx, cy - 78], [cx - 90, cy - 62])]); fillLine(g, c, 5.5, "#141012");
  line(g, qc([cx - 70, cy - 76], [cx, cy - 92], [cx + 76, cy - 78]), 2.6, mulc(c, 0.7)); };
// small lady's hat with a feather
HATS.ladyhat = (g, cx, cy, o) => { const c = o.hatCol ?? "#4a2e3a";
  P(g, sup(cx + 10, cy - 98, 74, 34, 2.4, 2.4)); fillLine(g, c, 5, "#141012"); P(g, sup(cx + 10, cy - 78, 104, 16, 2, 2)); fillLine(g, mulc(c, 0.85), 4.5, "#141012");
  line(g, qc([cx + 50, cy - 110], [cx + 100, cy - 170], [cx + 150, cy - 160]), 7, "#141012"); line(g, qc([cx + 50, cy - 110], [cx + 100, cy - 170], [cx + 150, cy - 160]), 4, o.feather ?? "#c9a43a"); };

// the meteorite: black lumpy stone with pits and a dull sheen (held in both hands: "rock"; the small fragment: "rocklet")
const rockShape = (g, x, y, r) => { const pts = []; for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283, k = 1 + 0.16 * Math.sin(i * 2.7) + 0.1 * Math.cos(i * 5.1); pts.push([x + Math.cos(a) * r * 1.15 * k, y + Math.sin(a) * r * 0.9 * k]); }
  P(g, pts); fillLine(g, "#2a2628", 4.5, "#0e0c0e"); g.save(); P(g, pts); g.clip(); g.fillStyle = "#3e3a3c"; g.beginPath(); g.ellipse(x - r * 0.35, y - r * 0.35, r * 0.6, r * 0.4, -0.4, 0, 7); g.fill();
  g.fillStyle = "#151214"; for (const [dx, dy, rr] of [[0.3, 0.2, 0.16], [-0.2, 0.35, 0.12], [0.5, -0.3, 0.1], [-0.5, 0, 0.09]]) { g.beginPath(); g.ellipse(x + dx * r, y + dy * r, rr * r, rr * r * 0.8, 0, 0, 7); g.fill(); } g.restore();
  line(g, qc([x - r * 0.7, y - r * 0.5], [x - r * 0.3, y - r * 0.8], [x + r * 0.2, y - r * 0.75]), 3, "rgba(255,255,255,0.45)"); };
PROPS.rock = (g, x, y) => rockShape(g, x + 30, y - 30, 46);
PROPS.rocklet = (g, x, y) => rockShape(g, x + 14, y - 14, 20);
// press camera with a flash reflector dish (no brand)
PROPS.presscam = (g, x, y) => { P(g, [[x - 34, y - 34], [x + 34, y - 34], [x + 34, y + 20], [x - 34, y + 20]]); fillLine(g, "#2a2a2e", 4, "#0e0c0e");
  ell(g, x, y - 6, 16, 16, "#6a7a8a", 4); ell(g, x, y - 6, 8, 8, "#1a2028", 0);
  line(g, [[x + 34, y - 20], [x + 54, y - 56]], 5, "#8a8c90"); ell(g, x + 60, y - 66, 24, 24, "#d8dde2", 4); ell(g, x + 60, y - 66, 9, 9, "#fffbe8", 0); };
PROPS.notepad = (g, x, y) => { P(g, [[x - 24, y - 34], [x + 24, y - 34], [x + 24, y + 28], [x - 24, y + 28]]); fillLine(g, "#f4efe0", 3.5); for (let i = 0; i < 5; i++) line(g, [[x - 16, y - 20 + i * 10], [x + 16, y - 20 + i * 10]], 1.6, "#8a8a9a"); line(g, [[x + 28, y - 30], [x + 40, y + 10]], 4, "#c9a43a"); };
PROPS.gavel = (g, x, y) => { line(g, [[x, y + 10], [x + 26, y - 60]], 10, "#141012"); line(g, [[x, y + 10], [x + 26, y - 60]], 6, "#7a4a24"); P(g, sup(x + 28, y - 70, 34, 16, 2.6, 2.6)); fillLine(g, "#6a3e20", 4, "#141012"); };
PROPS.cash = (g, x, y) => { for (let i = 0; i < 4; i++) { P(g, [[x - 36 + i * 4, y - 16 - i * 7], [x + 36 + i * 4, y - 20 - i * 7], [x + 38 + i * 4, y + 12 - i * 7], [x - 34 + i * 4, y + 16 - i * 7]]); fillLine(g, "#9fc08a", 3, "#141012"); ell(g, x + i * 4, y - 2 - i * 7, 9, 9, "#7aa06a", 2); } };
PROPS.xray = (g, x, y) => { P(g, [[x - 40, y - 56], [x + 40, y - 56], [x + 40, y + 40], [x - 40, y + 40]]); fillLine(g, "#1a2430", 4, "#0e0c0e");
  g.strokeStyle = "#cfe0ea"; g.lineWidth = 6; g.beginPath(); g.ellipse(x - 6, y - 14, 22, 16, 0.3, 0, 7); g.stroke(); line(g, [[x + 8, y - 6], [x + 22, y + 32]], 7, "#cfe0ea"); line(g, [[x - 26, y - 30], [x - 30, y - 50]], 6, "#cfe0ea"); };
PROPS.magnifier = (g, x, y) => { line(g, [[x, y], [x + 20, y - 24]], 10); line(g, [[x, y], [x + 20, y - 24]], 6, "#5a3524"); ell(g, x + 36, y - 46, 26, 26, "rgba(200,235,255,0.5)", 5); };
PROPS.steth = (g, x, y) => { line(g, qc([x, y], [x - 30, y - 40], [x - 6, y - 70]), 5, "#2a2a2e"); ell(g, x + 4, y + 6, 12, 12, "#b6bec7", 4); };
PROPS.hanky = (g, x, y) => { P(g, [[x - 22, y - 10], [x + 18, y - 24], [x + 26, y + 18], [x - 14, y + 26]]); fillLine(g, "#f4f1ea", 3.5); };
PROPS.reins = (g, x, y) => { line(g, qc([x, y], [x + 80, y + 40], [x + 170, y + 10]), 4, "#5a3a24"); };

// mule (side view, facing +x), drawn on its own card. opts: walk (0..1 phase), head (0 = up, 1 = down to graze), ear (wiggle), tail
export const zmule = (g, opts = {}) => {
  const I = "#141012", c = "#7a5e48", cd = "#5a4434", belly = "#b8a088", W = opts.walk;
  const leg = (x, ph, front) => { const a = W == null ? 0 : Math.sin(2 * Math.PI * (W + ph)) * 0.35; const kx = x + Math.sin(a) * 60, ky = -110, fx = x + Math.sin(a) * 120 * (front ? 1 : 0.8), fy = -8 - Math.max(0, Math.sin(2 * Math.PI * (W ?? 0) + ph * 6.28)) * (W == null ? 0 : 16);
    line(g, [[x, -230], [kx, ky], [fx, fy]], 30, I); line(g, [[x, -230], [kx, ky], [fx, fy]], 21, front ? c : cd); P(g, sup(fx + 6, fy, 18, 10, 2, 2)); fillLine(g, "#2a2020", 4, I); };
  leg(-150, 0.5, false); leg(120, 0, true);
  // tail
  line(g, qc([-210, -300], [-260 - 10 * (opts.tail || 0), -240], [-250, -170]), 12, I); line(g, qc([-210, -300], [-260 - 10 * (opts.tail || 0), -240], [-250, -170]), 7, cd);
  // body
  const body = sup(-30, -300, 205, 95, 2.4, 2.2, 60); P(g, body); fillLine(g, c, 5.5, I);
  g.save(); P(g, body); g.clip(); g.fillStyle = belly; g.beginPath(); g.ellipse(-30, -215, 170, 34, 0, 0, 7); g.fill(); g.fillStyle = "rgba(28,44,120,0.25)"; g.fillRect(-240, -260, 440, 80); g.restore(); P(g, body); fillLine(g, null, 5.5, I);
  // saddle blanket
  P(g, [[-80, -390], [40, -392], [50, -300], [-90, -298]]); fillLine(g, "#a8402e", 4, I); for (let i = 0; i < 4; i++) line(g, [[-84 + i * 4, -320 + i * 0], [46, -322]], 0, I);
  leg(-90, 0, false); leg(170, 0.5, true);
  // neck + head (head goes down to graze with opts.head)
  const hd = opts.head || 0, hx = 250 + 30 * hd, hy = -440 + 300 * hd;
  P(g, [[110, -360], [150, -400], [hx - 10, hy - 30], [hx + 20, hy + 40], [150, -270]]); fillLine(g, c, 5.5, I);
  g.save(); g.translate(hx + 40, hy + 20); g.rotate(0.6 + 0.9 * hd);
  P(g, sup(0, 0, 50, 92, 2.4, 2.6, 40)); fillLine(g, c, 5.5, I); P(g, sup(0, 66, 40, 34, 2.2, 2.2, 30)); fillLine(g, "#c8b4a0", 4.5, I);
  ell(g, -14, 76, 5, 7, I, 0); ell(g, 14, 76, 5, 7, I, 0);
  ell(g, -26, -20, 12, 10, "#f7f2ea", 3); ell(g, -26, -20, 4, 4, I, 0); ell(g, 26, -20, 12, 10, "#f7f2ea", 3); ell(g, 26, -20, 4, 4, I, 0);
  for (const s of [-1, 1]) { g.save(); g.translate(s * 26, -80); g.rotate(s * (0.25 + 0.15 * Math.sin((opts.ear || 0) * 6.28)) ); P(g, sup(0, -70, 18, 72, 2.2, 2.6, 30)); fillLine(g, c, 5, I); P(g, sup(0, -64, 8, 50, 2.2, 2.6, 24)); fillLine(g, "#e0a898", 0); g.restore(); }
  line(g, qc([-30, -70], [0, -96], [30, -70]), 10, "#2a2020"); g.restore();
};

export const CAST = {
  ann: { o: { outfit: "housedress", top: "#6f9ec0", skirt: "#6f9ec0", pants: "#e8b49a", hairStyle: "curls50" }, opts: { expr: "smile", R: "holdUp", propR: "rock" }, name: "Ann (house dress)" },
};
