
// ===================== Zelva-kit look (appended after the cast) =====================
// Ink caricatures: near-natural body, big honest face, flat matte fills with ONE hard-edged shadow tone,
// dot pupils in white almonds, big separate nose shape, round blush, freckle dots, short ink tick marks.
// Same call signature as rick() so the shot plan needs no change.
const ZI = "#141012";                                   // ink
const ZINKW = 5.5;
const mixc = (a, b, t) => { const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16);
  const c = [16, 8, 0].map((s) => Math.round(((A >> s) & 255) * (1 - t) + ((B >> s) & 255) * t));
  return "#" + c.map((v) => v.toString(16).padStart(2, "0")).join(""); };
const zshade = (c) => mixc(mixc(c, "#2c4d87", 0.3), "#000000", 0.08);         // blue shadow tone
const zline = (g, pts, w = ZINKW, col = ZI) => line(g, pts, w, col);
const zfill = (g, pts, fill, w = ZINKW) => { P(g, pts); fillLine(g, fill, w, ZI); };
const ztick = (g, x, y, a, len, w = 2.6, col = ZI) => zline(g, [[x, y], [x + Math.cos(a) * len, y + Math.sin(a) * len]], w, col);
const zrand = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

const ZF = {
  neutral:   { e: ["open", "open"],   b: [[0, 0], [0, 0]],       m: "flat" },
  grin:      { e: ["open", "open"],   b: [[-5, -2], [-5, -2]],   m: "grin" },
  beam:      { e: ["happy", "happy"], b: [[-7, -4], [-7, -4]],   m: "grin" },
  smile:     { e: ["open", "open"],   b: [[-3, -1], [-3, -1]],   m: "smile" },
  smugsmile: { e: ["lid", "lid"],     b: [[-2, -2], [-2, -2]],   m: "smile" },
  smirk:     { e: ["lid", "lid"],     b: [[4, -1], [-6, -9]],    m: "smirk" },
  sly:       { e: ["lid", "open"],    b: [[6, 0], [-8, -11]],    m: "smirk" },
  bored:     { e: ["lid", "lid"],     b: [[-1, 1], [-1, 1]],     m: "flat" },
  sleepy:    { e: ["closed", "closed"], b: [[3, 5], [3, 5]],     m: "small" },
  stern:     { e: ["lid", "lid"],     b: [[10, -4], [10, -4]],   m: "frown" },
  angry:     { e: ["open", "open"],   b: [[13, -6], [13, -6]],   m: "shout" },
  shock:     { e: ["ring", "ring"],   b: [[-13, -9], [-13, -9]], m: "o" },
  nervous:   { e: ["ring", "ring"],   b: [[-10, 3], [-10, 3]],   m: "wobble", sweat: true },
  think:     { e: ["open", "open"],   b: [[-2, 2], [-10, -7]],   m: "side", up: true },
  laugh:     { e: ["happy", "happy"], b: [[-8, -5], [-8, -5]],   m: "laugh" },
  wink:      { e: ["open", "closed"], b: [[-3, -1], [2, 3]],     m: "smile" },
};

const zeye = (g, kind, x, y, s, look, up, o) => {
  const px = x + look * 6, py = y + (up ? -4 : 0);
  const almond = () => [...qc([x - 22, y + 1], [x + 2, y - 17], [x + 22, y + 1], 10), ...qc([x + 22, y + 1], [x, y + 13], [x - 22, y + 1], 10)];
  if (kind === "closed") { zline(g, qc([x - 17, y], [x, y + 7], [x + 17, y]), 4.5); return; }
  if (kind === "happy") { zline(g, qc([x - 17, y + 4], [x, y - 9], [x + 17, y + 4]), 4.5); return; }
  if (kind === "ring") { ell(g, x, y, 17, 17, "#f7f2ea", 3.6); ell(g, px, py, 3.4, 3.4, ZI, 0); ell(g, x, y, 17, 17, null, 0); return; }
  zfill(g, almond(), "#f7f2ea", 3.4);
  ell(g, px, py + 1, 4.6, 4.6, ZI, 0);
  if (kind === "lid") { clip(g, almond(), () => { g.fillStyle = o.skinSh; g.fillRect(x - 22, y - 18, 44, 17); }); zline(g, [[x - 20, y - 1], [x + 20, y - 1]], 4.8); }
  else zline(g, qc([x - 22, y + 1], [x + 2, y - 17], [x + 22, y + 1], 10), 4.6);   // heavier upper lid line
};

const zmouth = (g, kind, mx, my, o) => {
  const dark = "#3a1418", tongue = "#c9575c";
  const openM = (rx, ry, teeth, tng) => { const pts = sup(mx, my + ry * 0.35, rx, ry, 2.4, 2.1, 40); zfill(g, pts, dark, 4);
    clip(g, pts, () => { if (teeth) { g.fillStyle = "#f5efe2"; g.fillRect(mx - rx, my + ry * 0.35 - ry - 1, rx * 2, ry * 0.45); for (let i = -2; i <= 2; i++) zline(g, [[mx + i * rx * 0.36, my - ry * 0.65], [mx + i * rx * 0.36, my - ry * 0.25]], 1.6); }
      if (tng) ell(g, mx, my + ry * 1.05, rx * 0.6, ry * 0.5, tongue, 0); }); zfill(g, pts, null, 4); };
  switch (kind) {
    case "flat": zline(g, qc([mx - 17, my], [mx, my + 2], [mx + 17, my - 1]), 4.4); break;
    case "small": zline(g, [[mx - 8, my], [mx + 8, my]], 4.4); break;
    case "smile": zline(g, qc([mx - 22, my - 5], [mx, my + 11], [mx + 22, my - 5]), 4.4); zline(g, [[mx - 24, my - 8], [mx - 20, my - 2]], 3); zline(g, [[mx + 24, my - 8], [mx + 20, my - 2]], 3); break;
    case "frown": zline(g, qc([mx - 19, my + 7], [mx, my - 5], [mx + 19, my + 7]), 4.4); break;
    case "smirk": zline(g, qc([mx - 15, my + 2], [mx + 6, my + 4], [mx + 21, my - 7]), 4.4); break;
    case "side": zline(g, qc([mx - 4, my + 1], [mx + 8, my + 3], [mx + 16, my - 2]), 4.4); break;
    case "wobble": zline(g, [[mx - 18, my + 2], [mx - 10, my - 3], [mx - 2, my + 3], [mx + 6, my - 3], [mx + 14, my + 3], [mx + 19, my]], 4); break;
    case "grin": openM(24, 13, true, false); break;
    case "laugh": openM(26, 18, true, true); break;
    case "o": openM(11, 14, false, true); break;
    case "shout": openM(25, 21, true, true); break;
    case "talkA": openM(13, 9, false, true); break;
    case "talkB": openM(16, 15, true, true); break;
  }
};

const zface = (g, cx, cy, expr, look, o, opts) => {
  const F = ZF[expr] ?? ZF.neutral, ey = cy - 8, ex = 32;
  // blush + freckles under everything
  for (const s of [-1, 1]) { g.globalAlpha = 0.5; ell(g, cx + s * 45, cy + 26, 15, 12, o.blush, 0); g.globalAlpha = 1; }
  for (let i = 0; i < 14; i++) { const s = i % 2 ? 1 : -1, r = zrand(i + (o.seed || 0)); ell(g, cx + s * (30 + 26 * zrand(i * 3 + 1)), cy + 14 + 20 * r, 1.9, 1.9, o.freck, 0); }
  [-1, 1].forEach((s, i) => {
    let k = F.e[s < 0 ? 0 : 1]; if (opts.blink && !["happy", "closed"].includes(k)) k = "closed";
    zeye(g, k, cx + s * ex, ey, s, look, F.up, o);
    const [di, dout] = F.b[s < 0 ? 0 : 1], by = ey - 27;
    const a = [cx + s * 11, by + di], b = [cx + s * 47, by + dout + 2];
    P(g, [...qc(a, [(a[0] + b[0]) / 2, Math.min(a[1], b[1]) - 8], b, 8), ...qc(b, [(a[0] + b[0]) / 2, Math.min(a[1], b[1]) + 1], [a[0], a[1] + 10], 8)]);
    fillLine(g, o.brow, 2, ZI);
  });
  // big nose: bridge stroke + separate bulb
  zfill(g, [[cx - 4, ey - 4], ...qc([cx - 4, ey - 4], [cx - 14, cy + 14], [cx - 20, cy + 30], 8), ...qc([cx - 20, cy + 30], [cx + 2, cy + 46], [cx + 22, cy + 32], 8), ...qc([cx + 22, cy + 32], [cx + 12, cy + 12], [cx + 6, ey - 4], 8)], o.nose, 3.8);
  zline(g, qc([cx - 10, cy + 34], [cx - 3, cy + 39], [cx + 4, cy + 36]), 2.6);
  for (const s of [-1, 1]) zline(g, qc([cx + s * 28, cy + 30], [cx + s * 34, cy + 46], [cx + s * 30, cy + 58]), 2.6);
  if (o.stubble) for (let i = 0; i < 46; i++) { const a = Math.PI * (0.12 + 0.76 * zrand(i * 7.3)), r = 52 + 26 * zrand(i * 1.7); ztick(g, cx + Math.cos(a) * r * 0.95, cy + 28 + Math.sin(a) * r * 0.62, Math.PI * 0.5 + 0.3 * (zrand(i) - 0.5), 4, 2, "rgba(20,16,18,0.55)"); }
  const mx = cx + look * 4, my = cy + 62;
  if (o.moustache) { for (const s of [-1, 1]) zfill(g, [...qc([mx + s * 2, my - 14], [mx + s * 22, my - 20], [mx + s * 34, my - 4]), ...qc([mx + s * 34, my - 4], [mx + s * 20, my - 6], [mx + s * 2, my - 6])], o.moustache, 2.8); }
  zmouth(g, opts.talk ? (opts.talk > 0.5 ? "talkB" : "talkA") : F.m, mx, my + (o.moustache ? 3 : 0), o);
  if (F.sweat) { P(g, [[cx + 74, cy - 58], [cx + 64, cy - 38], [cx + 74, cy - 28], [cx + 84, cy - 38]]); fillLine(g, "#dff3fb", 3, ZI); }
};

const ZHAIR = {
  curly: (g, cx, cy, o, front) => { const c = o.hair ?? "#1b1416";
    const cap = [...qc([cx - 84, cy - 6], [cx - 92, cy - 108], [cx, cy - 104], 14), ...qc([cx, cy - 104], [cx + 92, cy - 108], [cx + 84, cy - 6], 14), ...qc([cx + 84, cy - 6], [cx + 66, cy - 54], [cx, cy - 62], 10), ...qc([cx, cy - 62], [cx - 66, cy - 54], [cx - 84, cy - 6], 10)];
    zfill(g, cap, c, 0);
    for (let i = 0; i <= 15; i++) { const a = Math.PI * (1.04 + 0.92 * i / 15), r = 86 + 5 * zrand(i); ell(g, cx + Math.cos(a) * r, cy - 12 + Math.sin(a) * r * 1.0, 14, 13, c, 3.4); }
    zfill(g, cap, null, ZINKW);
    for (let i = 0; i < 16; i++) { const a = Math.PI * (1.12 + 0.76 * zrand(i * 2.1)), r = 66 + 22 * zrand(i * 5.3); ztick(g, cx + Math.cos(a) * r, cy - 14 + Math.sin(a) * r, a + 1.2, 7, 2.6, "rgba(255,255,255,0.75)"); } },
  short: (g, cx, cy, o) => { const c = o.hair ?? "#3a2a22";
    zfill(g, [...qc([cx - 80, cy - 4], [cx - 90, cy - 104], [cx, cy - 98], 14), ...qc([cx, cy - 98], [cx + 90, cy - 104], [cx + 80, cy - 4], 14), ...qc([cx + 80, cy - 4], [cx + 60, cy - 60], [cx, cy - 66], 10), ...qc([cx, cy - 66], [cx - 60, cy - 60], [cx - 80, cy - 4], 10)], c);
    for (let i = 0; i < 10; i++) { const x = cx - 50 + i * 11; ztick(g, x, cy - 74 - 8 * zrand(i), -1.3, 9, 2.2, "rgba(255,255,255,0.6)"); } },
};

ZHAIR.curls50 = (g, cx, cy, o) => { const c = o.hair ?? "#3a2418";
  const cap = [...qc([cx - 92, cy + 10], [cx - 100, cy - 112], [cx, cy - 110], 14), ...qc([cx, cy - 110], [cx + 100, cy - 112], [cx + 92, cy + 10], 14), ...qc([cx + 92, cy + 10], [cx + 70, cy - 48], [cx + 10, cy - 58], 10), ...qc([cx + 10, cy - 58], [cx - 30, cy - 70], [cx - 92, cy + 10], 10)];
  zfill(g, cap, c, 0);
  for (let i = 0; i <= 11; i++) { const a = Math.PI * (0.92 + 1.16 * i / 11), r = 96 + 6 * zrand(i); ell(g, cx + Math.cos(a) * r, cy - 10 + Math.sin(a) * r * 0.98, 19, 17, c, 3.4); }
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) ell(g, cx + s * (98 - k * 4), cy + 18 + k * 26, 17, 15, c, 3.4);
  zfill(g, cap, null, ZINKW);
  zline(g, qc([cx - 70, cy - 60], [cx - 30, cy - 96], [cx + 20, cy - 66]), 3, "rgba(255,255,255,0.45)");
  for (let i = 0; i < 8; i++) { const a = Math.PI * (1.15 + 0.7 * zrand(i * 2.3)), r = 70 + 20 * zrand(i * 4.1); ztick(g, cx + Math.cos(a) * r, cy - 14 + Math.sin(a) * r, a + 1.3, 8, 2.4, "rgba(255,255,255,0.6)"); } };
ZHAIR.bun = (g, cx, cy, o) => { const c = o.hair ?? "#b8b4ae"; ell(g, cx + 6, cy - 118, 42, 34, c, ZINKW);
  zfill(g, [...qc([cx - 84, cy - 2], [cx - 92, cy - 106], [cx, cy - 100], 14), ...qc([cx, cy - 100], [cx + 92, cy - 106], [cx + 84, cy - 2], 14), ...qc([cx + 84, cy - 2], [cx + 64, cy - 62], [cx, cy - 70], 10), ...qc([cx, cy - 70], [cx - 64, cy - 62], [cx - 84, cy - 2], 10)], c);
  for (let i = 0; i < 6; i++) zline(g, qc([cx - 60 + i * 22, cy - 62], [cx - 50 + i * 20, cy - 96], [cx - 10 + i * 6, cy - 102]), 2, mulc(c, 0.7)); };
ZHAIR.combed = (g, cx, cy, o) => { const c = o.hair ?? "#2a1e18";
  zfill(g, [...qc([cx - 82, cy - 4], [cx - 94, cy - 112], [cx + 10, cy - 104], 14), ...qc([cx + 10, cy - 104], [cx + 92, cy - 100], [cx + 82, cy - 4], 14), ...qc([cx + 82, cy - 4], [cx + 66, cy - 66], [cx - 20, cy - 70], 10), ...qc([cx - 20, cy - 70], [cx - 60, cy - 58], [cx - 82, cy - 4], 10)], c);
  for (let i = 0; i < 7; i++) zline(g, qc([cx - 50 + i * 16, cy - 70], [cx - 30 + i * 16, cy - 100], [cx + 20 + i * 10, cy - 98]), 2, "rgba(255,255,255,0.5)"); };
const zBody = (g, o, opts = {}) => {
  const { pose = "stand", expr = "neutral", look = 0, L = "hang", R = "hang", propL = null, propR = null, headTilt = 0 } = opts;
  const skin = o.skin ?? "#EB949E", skinSh = zshade(skin);
  const fo = { skin, skinSh, nose: o.nose ?? mixc(skin, "#c0404a", 0.35), blush: o.blush ?? mixc(skin, "#e0504e", 0.55), freck: o.freck ?? mixc(skin, "#3a1a18", 0.5),
    brow: o.brow ?? o.hair ?? "#1b1416", stubble: o.stubble, moustache: o.moustache, seed: o.seed || 0 };
  const top = o.top ?? "#d9d4c7", pants = o.pants ?? "#34466b", shoes = o.shoes ?? "#2a1d18";
  const suit = o.outfit === "drysuit", BW = 74, LLg = 246, BH = 212;
  const bodyBot = pose === "sit" ? 0 : -LLg, bodyTop = bodyBot - BH, hcx = 0, hcy = pose === "sit" ? -542 + LLg : -542;
  const b = { cx: 0, x0: -BW, x1: BW, y0: bodyTop, y1: bodyBot, w: 2 * BW, h: BH };
  const legC = suit ? top : pants;
  // legs: trouser tubes, hard shadow on the right one
  for (const s of [-1, 1]) {
    const ph = opts.walk == null ? 0 : Math.sin(2 * Math.PI * (opts.walk + (s > 0 ? 0.5 : 0))), up = Math.max(0, ph) * 30, sw = ph * 12;
    const hx = s * 30, fx = hx + s * 4 + sw, fy = -12 - up;
    const path = qc([hx, bodyBot - 14], [hx + s * 6 + sw * 0.5, bodyBot + LLg * 0.5 - up * 0.3], [fx, fy], 10);
    zline(g, path, 46, ZI); zline(g, path, 35, s > 0 ? zshade(legC) : legC);
    ztick(g, hx + s * 4, bodyBot + LLg * 0.5, Math.PI * 0.62, 10, 2.4);
    zfill(g, sup(fx + s * 14, fy + 4, 27, 12, 2.4, 3), suit ? "#1b1d22" : shoes, 4.5);
  }
  // skirt (dresses): flares from the waist to below the knee, over the legs
  if (o.skirt) { const sc = o.skirt, sw = opts.walk == null ? 0 : 6 * Math.sin(2 * Math.PI * opts.walk);
    const sk = [[-BW + 6, bodyBot - 30], [BW - 6, bodyBot - 30], [BW + 26 + sw, bodyBot + 150], ...qc([BW + 26 + sw, bodyBot + 150], [0, bodyBot + 168], [-BW - 26 + sw, bodyBot + 150], 10)];
    zfill(g, sk, sc, ZINKW); clip(g, sk, () => { g.fillStyle = zshade(sc); P(g, [[BW * 0.3, bodyBot - 40], [BW + 60, bodyBot - 40], [BW + 60, bodyBot + 180], [BW * 0.5, bodyBot + 180]]); g.fill();
      if (o.print) for (let i = 0; i < 16; i++) ell(g, -BW - 10 + 180 * zrand(i * 3.1), bodyBot - 20 + 160 * zrand(i * 5.7), 6, 6, o.print, 0); });
    for (const k of [-0.5, 0, 0.5]) zline(g, [[k * BW * 0.8, bodyBot - 10], [k * (BW + 30), bodyBot + 150]], 2.4, mulc(sc, 0.62)); }
  // arms
  const sh = (s) => [s * (BW - 6), bodyTop + 30];
  const ARM = {
    hang: (s) => [sh(s), [s * (BW + 22), bodyTop + 110], [s * (BW + 20), bodyTop + 188]],
    hip: (s) => [sh(s), [s * (BW + 50), bodyTop + 100], [s * (BW - 4), bodyTop + 150]],
    wave: (s) => [sh(s), [s * (BW + 52), bodyTop + 10], [s * (BW + 58), bodyTop - 80]],
    up: (s) => [sh(s), [s * (BW + 40), bodyTop - 30], [s * (BW + 30), bodyTop - 118]],
    point: (s) => [sh(s), [s * (BW + 60), bodyTop + 40], [s * (BW + 120), bodyTop + 26]],
    hold: (s) => [sh(s), [s * (BW + 26), bodyTop + 120], [s * (BW - 30), bodyTop + 110]],
    holdUp: (s) => [sh(s), [s * (BW + 40), bodyTop + 110], [s * (BW + 34), bodyTop + 40]],
    staff: (s) => [sh(s), [s * (BW + 30), bodyTop + 110], [s * (BW + 34), bodyTop + 86]],
    chin: (s) => [sh(s), [s * (BW + 20), bodyTop + 100], [s * 22, hcy + 96]],
    mouth: (s) => [sh(s), [s * (BW + 34), bodyTop + 80], [s * 40, hcy + 62]],
    cross: (s) => [sh(s), [s * (BW + 10), bodyTop + 100], [-s * 28, bodyTop + 90]],
    thumb: (s) => [sh(s), [s * (BW + 44), bodyTop + 70], [s * (BW + 70), bodyTop + 24]],
  };
  const front = new Set(["hold", "chin", "mouth", "cross"]);
  const armPts = (s, p) => { if (p && typeof p === "object") { const A = (ARM[p.a] ?? ARM.hang)(s), B = (ARM[p.b] ?? ARM.hang)(s); return A.map((q, i) => [q[0] + (B[i][0] - q[0]) * p.t, q[1] + (B[i][1] - q[1]) * p.t]); } return (ARM[p] ?? ARM.hang)(s); };
  const pname = (p) => (p && typeof p === "object" ? (p.t < 0.5 ? p.a : p.b) : p);
  const shortSleeve = ["tee", "apron"].includes(o.outfit ?? "tee");
  const sleeve = o.outfit === "vest" || o.outfit === "overalls" ? (o.shirt ?? "#d8cfbd") : top;
  const glove = suit ? "#1d2027" : skin;
  const drawArm = (s, p0, prop) => {
    const [a, k, h] = armPts(s, p0), p = pname(p0), path = qc(a, k, h, 12);
    zline(g, path, 34, ZI);
    if (shortSleeve) { zline(g, path, 25, s > 0 ? skinSh : skin); zline(g, path.slice(0, 5), 31, top); zline(g, [path[4], path[5]], 31, ZI); zline(g, path.slice(0, 5), 25, s > 0 ? zshade(top) : top); }
    else zline(g, path, 25, s > 0 ? zshade(sleeve) : sleeve);
    if (prop && PROPS[prop] && prop !== "pipe") PROPS[prop](g, h[0], h[1]);
    ell(g, h[0], h[1], 15, 14, glove, 4);
    zline(g, qc([h[0] - s * 4, h[1] - 6], [h[0] + s * 12, h[1] - 12], [h[0] + s * 14, h[1] - 2], 6), 3);
    if (p === "point") { zline(g, [[h[0], h[1]], [h[0] + s * 26, h[1] - 3]], 11, ZI); zline(g, [[h[0], h[1]], [h[0] + s * 25, h[1] - 3]], 6, glove); }
    if (p === "thumb") { zline(g, [[h[0], h[1]], [h[0] + s * 4, h[1] - 26]], 11, ZI); zline(g, [[h[0], h[1]], [h[0] + s * 4, h[1] - 25]], 6, glove); }
  };
  [[-1, L, propL], [1, R, propR]].forEach(([s, p, pr]) => { if (!front.has(pname(p)) && !pr) drawArm(s, p, pr); });
  // neck
  zfill(g, [[-24, hcy + 50], [24, hcy + 50], [26, bodyTop + 16], [-26, bodyTop + 16]], skin, 4.5);
  P(g, [[-24, hcy + 70], [24, hcy + 70], [26, hcy + 96], [-26, hcy + 96]]); g.fillStyle = skinSh; g.fill();
  // torso: broad shoulders, tapering waist; outfit painted inside, one hard shadow tone on the right
  const torso = [...qc([-BW + 4, bodyTop + 6], [0, bodyTop - 14], [BW - 4, bodyTop + 6], 12), ...qc([BW - 4, bodyTop + 6], [BW + 12, bodyTop + 40], [BW - 8, bodyBot + 4], 10), ...qc([BW - 8, bodyBot + 4], [0, bodyBot + 16], [-BW + 8, bodyBot + 4], 10), ...qc([-BW + 8, bodyBot + 4], [-BW - 12, bodyTop + 40], [-BW + 4, bodyTop + 6], 10)];
  g.save(); P(g, torso); g.clip(); (OUTFIT[o.outfit ?? "tee"])(g, b, o);
  g.fillStyle = "rgba(28,44,120,0.30)"; P(g, [[BW * 0.28, bodyTop - 30], [BW + 30, bodyTop - 30], [BW + 30, bodyBot + 30], [BW * 0.42, bodyBot + 30], [BW * 0.18, bodyTop + BH * 0.5]]); g.fill();
  for (const s of [-1, 1]) { ztick(g, s * (BW - 18), bodyTop + 44, Math.PI * (s > 0 ? 0.78 : 0.22), 16, 2.6); ztick(g, s * (BW - 22), bodyTop + 62, Math.PI * (s > 0 ? 0.8 : 0.2), 11, 2.4); } ztick(g, -20, bodyBot - 24, Math.PI * 0.08, 14, 2.4); ztick(g, 14, bodyBot - 34, Math.PI * 0.95, 12, 2.4);
  g.restore(); zfill(g, torso, null, ZINKW + 0.5);
  if (opts.bruise) { const k = opts.bruise; g.globalAlpha = Math.min(1, k); P(g, sup(BW - 18, bodyBot - 6, 30 + 14 * k, 26 + 10 * k, 2.2, 2.2, 32)); g.fillStyle = "#3a2a5e"; g.fill();
    P(g, sup(BW - 22, bodyBot - 8, 16 + 8 * k, 13 + 6 * k, 2.2, 2.2, 24)); g.fillStyle = "#1e1838"; g.fill(); g.globalAlpha = 1; P(g, sup(BW - 18, bodyBot - 6, 30 + 14 * k, 26 + 10 * k, 2.2, 2.2, 32)); fillLine(g, null, 2.4, "rgba(20,16,18,0.6)"); }
  [[-1, L, propL], [1, R, propR]].forEach(([s, p, pr]) => { if (front.has(pname(p)) || pr) drawArm(s, p, pr); });
  // head
  g.save(); if (headTilt) { g.translate(hcx, hcy + 90); g.rotate(headTilt * D2R); g.translate(-hcx, -(hcy + 90)); }
  const helm = o.hat === "divehelm";
  for (const s of [-1, 1]) { ell(g, hcx + s * 80, hcy + 8, 14, 20, skin, 4.2); zline(g, qc([hcx + s * 76, hcy - 2], [hcx + s * 86, hcy + 8], [hcx + s * 78, hcy + 18]), 2.4); }
  const hp = sup(hcx, hcy, 80, 94, 2.1, 3.1, 80);
  zfill(g, hp, skin, 0);
  clip(g, hp, () => { ell(g, hcx + 92, hcy + 16, 52, 120, skinSh, 0); ell(g, hcx, hcy + 104, 70, 14, skinSh, 0); });
  zfill(g, hp, null, ZINKW + 0.5);
  if (!helm && o.hairStyle && ZHAIR[o.hairStyle]) ZHAIR[o.hairStyle](g, hcx, hcy, o);
  zface(g, hcx, hcy, expr, look, fo, opts);
  if (o.glasses) { for (const sx of [-1, 1]) { ell(g, hcx + sx * 32, hcy - 8, 27, 22, "rgba(220,235,245,0.18)", 4.2); } zline(g, qc([hcx - 6, hcy - 12], [hcx, hcy - 17], [hcx + 6, hcy - 12]), 4); for (const sx of [-1, 1]) zline(g, [[hcx + sx * 59, hcy - 12], [hcx + sx * 80, hcy - 18]], 4); }
  if (o.hat && HATS[o.hat]) { const FIT = { hardhat: [30, 0.86], beanie: [30, 0.86], cap: [18, 1], divehelm: [-2, 1], fedora: [26, 0.92], straw: [30, 0.95], flatcap: [22, 0.9], policecap: [4, 1], garrison: [6, 1], ladyhat: [6, 1], judgecap: [6, 1] }, [dy, sx] = FIT[o.hat] ?? [0, 1];
    g.save(); g.translate(hcx, hcy - dy); g.scale(sx * 0.86, 0.92); HATS[o.hat](g, 0, 0, o); g.restore(); }
  if (o.beard) { const bc = o.beard, t0 = hcy + 50; zfill(g, [...qc([hcx - 72, t0], [hcx - 80, t0 + 70], [hcx, t0 + 82]), ...qc([hcx, t0 + 82], [hcx + 80, t0 + 70], [hcx + 72, t0]), ...qc([hcx + 72, t0], [hcx + 30, t0 + 30], [hcx, t0 + 22]), ...qc([hcx, t0 + 22], [hcx - 30, t0 + 30], [hcx - 72, t0])], bc, 4.5);
    for (let i = 0; i < 22; i++) ztick(g, hcx - 60 + 120 * zrand(i * 2.7), t0 + 20 + 52 * zrand(i * 4.1), Math.PI * 0.5, 9, 2.2, mixc(bc, "#000000", 0.45)); zmouth(g, "flat", hcx, hcy + 58, fo); }
  g.restore();
};
export const zrick = (g, o, opts = {}) => { const q = opts.squash || 0; if (!q) return zBody(g, o, opts); g.save(); g.scale(1 + q, 1 - q); zBody(g, o, opts); g.restore(); };
