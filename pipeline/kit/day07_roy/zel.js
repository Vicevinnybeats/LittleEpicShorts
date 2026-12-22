import { dims as zdims, armMix } from './rig.js';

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
  cheer:     { e: ["open", "open"],   b: [[-8, -5], [-8, -5]],   m: "laugh" },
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
  tired:     { e: ["lid", "lid"],     b: [[-5, 4], [-5, 4]],     m: "flat" },
  squint:    { e: ["lid", "lid"],     b: [[7, -1], [7, -1]],     m: "side" },
  gulp:      { e: ["ring", "ring"],   b: [[-10, 2], [-10, 2]],   m: "small" },
  sigh:      { e: ["closed", "closed"], b: [[-6, 2], [-6, 2]],   m: "smile" },
  oops:      { e: ["open", "open"],   b: [[-9, 1], [-9, 1]],     m: "side" },
  proud:     { e: ["open", "open"],   b: [[-3, -5], [-3, -5]],   m: "smile" },
  think:     { e: ["open", "open"],   b: [[-2, 2], [-10, -7]],   m: "side", up: true },
  laugh:     { e: ["happy", "happy"], b: [[-8, -5], [-8, -5]],   m: "laugh" },
  wink:      { e: ["open", "closed"], b: [[-3, -1], [2, 3]],     m: "smile" },
};

const zeye = (g, kind, x, y, s, look, up, o) => {
  const px = x + look * 6, py = y + (typeof up === 'number' ? -up * (kind === 'ring' ? 8.5 : 8) : up ? (kind === 'ring' ? -8 : -4) : 0);
  const hi = o.wide ? 27 : 17, lo = o.wide ? 20 : 13, almond = () => [...qc([x - 22, y + 1], [x + 2, y - hi], [x + 22, y + 1], 10), ...qc([x + 22, y + 1], [x, y + lo], [x - 22, y + 1], 10)];
  if (kind === "closed") { zline(g, qc([x - 17, y], [x, y + 7], [x + 17, y]), 4.5); return; }
  if (kind === "happy") { zline(g, qc([x - 17, y + 4], [x, y - 9], [x + 17, y + 4]), 4.5); return; }
  if (kind === "ring") { ell(g, x, y, 17, 17, "#f7f2ea", 3.6); ell(g, px, py, 5, 5, ZI, 0); return; }
  if (kind === "kid") { const w = () => ell(g, x, y, 16.5, 15, "#fffdf8", 3.6); w(); clip(g, sup(x, y, 14.5, 13, 2, 2), () => { ell(g, px, py + 1, 8.4, 8.4, o.iris || "#4a2c1c", 0); ell(g, px, py + 1, 5.2, 5.2, ZI, 0); ell(g, px - 3, py - 2.4, 2.6, 2.6, "#fff", 0); }); zline(g, qc([x - 16, y - 5], [x, y - 22], [x + 16, y - 5]), 5); return; }
  zfill(g, almond(), "#f7f2ea", 3.4);
  ell(g, px, py, 5.6, 5.6, ZI, 0); ell(g, px - 1.8, py - 2, 1.7, 1.7, "#fff", 0);
  if (kind === "lid") { clip(g, almond(), () => { g.fillStyle = o.skinSh; g.fillRect(x - 22, y - 18, 44, 17); }); zline(g, [[x - 20, y - 1], [x + 20, y - 1]], 4.8); }
  else zline(g, qc([x - 22, y + 1], [x + 2, y - hi], [x + 22, y + 1], 10), 4.6);   // heavier upper lid line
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
  const young = !!(o.kid || o.teen), F = ZF[expr] ?? ZF.neutral, ey = cy - (young ? 2 : 8), ex = young ? 34 : 32;
  if (o.jaw) clip(g, sup(cx, cy, 80, 94, 2.1, 3.1, 60), () => { P(g, [...qc([cx - 90, cy + 26], [cx - 40, cy + 50], [cx - 26, cy + 44]), ...qc([cx - 26, cy + 44], [cx, cy + 56], [cx + 26, cy + 44]), ...qc([cx + 26, cy + 44], [cx + 40, cy + 50], [cx + 90, cy + 26]), [cx + 90, cy + 110], [cx - 90, cy + 110]]); g.fillStyle = o.jaw; g.fill(); });
  
  // blush + freckles under everything
  for (const s of [-1, 1]) { g.globalAlpha = 0.5; ell(g, cx + s * 45, cy + 26, 15, 12, o.blush, 0); g.globalAlpha = 1; }
  for (let i = 0; i < (young ? 8 : 14); i++) { const s = i % 2 ? 1 : -1, r = zrand(i + (o.seed || 0)); ell(g, cx + s * (30 + 26 * zrand(i * 3 + 1)), cy + 14 + 20 * r, 1.9, 1.9, o.freck, 0); }
  [-1, 1].forEach((s, i) => {
    let k = F.e[s < 0 ? 0 : 1]; if (opts.blink && !["happy", "closed"].includes(k)) k = "closed";
    if (young) { g.save(); g.translate(cx + s * ex, ey); g.scale(1.2, 1.3); zeye(g, k === 'open' || k === 'lid' ? 'kid' : k, 0, 0, s, look, (typeof opts.up === 'number' ? opts.up : F.up || opts.up), o); if (o.lash && !['closed', 'happy'].includes(k)) { zline(g, [[s * 19, -4], [s * 28, -9]], 3.2); } g.restore(); }
    else if (o.eyeS) { g.save(); g.translate(cx + s * (ex + 1), ey); g.scale(o.eyeS, o.eyeS); zeye(g, k, 0, 0, s, look, (typeof opts.up === 'number' ? opts.up : F.up || opts.up), o); g.restore(); } else zeye(g, k, cx + s * ex, ey, s, look, (typeof opts.up === 'number' ? opts.up : F.up || opts.up), o);
    const [di, dout] = F.b[s < 0 ? 0 : 1], by = ey - (young ? 33 : o.eyeS ? 31 : 27);
    const a = [cx + s * 11, by + di], b = [cx + s * 47, by + dout + 2];
    if (opts.brow === 0) { zline(g, qc([a[0] + s * 3, a[1] + 3], [(a[0] + b[0]) / 2, Math.min(a[1], b[1]) - 3], [b[0] - s * 3, b[1] + 1]), 7, 'rgba(90,50,36,0.32)'); return; }
    if (opts.brow === 0.5) { for (let k = 0; k < 6; k++) { const u = (k + 0.5) / 6, x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u - 4 * Math.sin(u * 3.14); zline(g, [[x, y + 3], [x + s * 3 * (zrand(k) - 0.3), y - 5 - 4 * zrand(k + 4)]], 4.6, k % 3 ? o.brow : ZI); } return; }
    P(g, [...qc(a, [(a[0] + b[0]) / 2, Math.min(a[1], b[1]) - 8], b, 8), ...qc(b, [(a[0] + b[0]) / 2, Math.min(a[1], b[1]) + (young ? -2 : 1)], [a[0], a[1] + (young ? 6 : 10)], 8)]);
    fillLine(g, o.brow, 2, ZI);
  });
  if (young) { zfill(g, sup(cx + look * 3, cy + 30, 12, 9.5, 2.1, 2.1, 24), o.nose, 3.4); zline(g, qc([cx - 5 + look * 3, cy + 27], [cx + look * 3, cy + 24], [cx + 5 + look * 3, cy + 27]), 2, 'rgba(255,255,255,0.55)'); }
  else {
  // big nose: bridge stroke + separate bulb
  zfill(g, [[cx - 4, ey - 4], ...qc([cx - 4, ey - 4], [cx - 14, cy + 14], [cx - 20, cy + 30], 8), ...qc([cx - 20, cy + 30], [cx + 2, cy + 46], [cx + 22, cy + 32], 8), ...qc([cx + 22, cy + 32], [cx + 12, cy + 12], [cx + 6, ey - 4], 8)], o.nose, 3.8);
  zline(g, qc([cx - 10, cy + 34], [cx - 3, cy + 39], [cx + 4, cy + 36]), 2.6);
  for (const s of [-1, 1]) zline(g, qc([cx + s * 28, cy + 30], [cx + s * 34, cy + 46], [cx + s * 30, cy + 58]), 2.6);
  }
  if (o.stubble) for (let i = 0; i < 46; i++) { const a = Math.PI * (0.12 + 0.76 * zrand(i * 7.3)), r = 52 + 26 * zrand(i * 1.7); ztick(g, cx + Math.cos(a) * r * 0.95, cy + 28 + Math.sin(a) * r * 0.62, Math.PI * 0.5 + 0.3 * (zrand(i) - 0.5), 4, 2.2, o.stubbleC || "rgba(20,16,18,0.55)"); }
  if (o.wrinkles) for (const s of [-1, 1]) { for (const d of [0, 7]) zline(g, qc([cx + s * 60, ey + 2 + d * 1.3], [cx + s * 66, ey + 3 + d * 1.6], [cx + s * 71, ey + d * 2.2 - 3]), 2.2); zline(g, qc([cx - 22, cy - 56 - s * 4], [cx, cy - 59 - s * 4], [cx + 22, cy - 56 - s * 4]), 2.2, 'rgba(20,16,18,0.5)'); }
  const mx = cx + look * 4, my = cy + (young ? 59 : 62);
  if (o.moustache) { for (const s of [-1, 1]) zfill(g, [...qc([mx + s * 2, my - 14], [mx + s * 22, my - 20], [mx + s * 34, my - 4]), ...qc([mx + s * 34, my - 4], [mx + s * 20, my - 6], [mx + s * 2, my - 6])], o.moustache, 2.8); }
  
  zmouth(g, opts.talk ? (opts.talk > 0.5 ? "talkB" : "talkA") : F.m, mx, my + (o.moustache ? 3 : 0), o);
  if (opts.soot) { const k = opts.soot; g.save(); g.globalAlpha = 0.62; const S = [[-52, 34, 24, 15, .4], [50, 40, 22, 14, -.3], [-30, -50, 26, 10, .1], [38, -46, 20, 9, -.2], [6, 78, 22, 9, 0], [-66, -8, 10, 18, .1]]; for (let i = 0; i < Math.round(S.length * k); i++) { const [x, y, a_, b_, r] = S[i]; g.save(); g.translate(cx + x, cy + y); g.rotate(r); P(g, Array.from({ length: 14 }, (_, j) => { const a = j / 14 * 6.283, q = 0.82 + 0.32 * zrand(j + i * 9); return [Math.cos(a) * a_ * q, Math.sin(a) * b_ * q]; })); g.fillStyle = '#4a3a3a'; g.fill(); g.restore(); } g.restore(); }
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
const LATE = new Set(["ear", "brow", "pat", "shade", "cheeks"]);
const zBody = (g, o, opts = {}) => {
  const { pose = "stand", expr = "neutral", look = 0, L = "hang", R = "hang", propL = null, propR = null, headTilt = 0 } = opts;
  const skin = o.skin ?? "#EB949E", skinSh = zshade(skin);
  const fo = { skin, skinSh, nose: o.nose ?? mixc(skin, "#c0404a", 0.35), blush: o.blush ?? mixc(skin, "#e0504e", 0.55), freck: o.freck ?? mixc(skin, "#3a1a18", 0.5),
    brow: o.brow ?? o.hair ?? "#1b1416", stubble: o.stubble, moustache: o.moustache, seed: o.seed || 0, kid: o.kid, teen: o.teen, lash: o.lash, acc: o.acc, eyeS: o.eyeS, wide: o.wide, jaw: o.jaw, wrinkles: o.wrinkles, stubbleC: o.stubbleC };
  const top = o.top ?? "#d9d4c7", pants = o.pants ?? "#34466b", shoes = o.shoes ?? "#2a1d18";
  const suit = o.outfit === "drysuit", Dm = zdims(o, pose), { BW, LLg, BH, bodyBot, bodyTop, hcy } = Dm, hcx = 0, kk = Dm.k;
  if (o.behind && ZBACK[o.behind]) { g.save(); if (headTilt) { g.translate(hcx, hcy + 90); g.rotate(headTilt * D2R); g.translate(-hcx, -(hcy + 90)); } ZBACK[o.behind](g, hcx, hcy, o, opts); g.restore(); }
  const b = { cx: 0, x0: -BW, x1: BW, y0: bodyTop, y1: bodyBot, w: 2 * BW, h: BH };
  const legC = suit ? top : pants;
  // legs: trouser tubes, hard shadow on the right one
  for (const s of [-1, 1]) {
    const ph = opts.walk == null ? 0 : Math.sin(2 * Math.PI * (opts.walk + (s > 0 ? 0.5 : 0))), up = Math.max(0, ph) * 30, sw = ph * 12 + (opts.kick ? opts.kick * s * 34 : 0), tk = opts.tuck || 0;
    const hop = opts.hop && s > 0, hx = s * (o.kid ? 23 : 30), fx = hop ? 34 : hx + s * (4 + tk * 34) + sw, fy = hop ? bodyBot + 112 : -12 - up - tk * LLg * 0.42;
    const path = hop ? [...qc([hx, bodyBot - 14], [hx + 58, bodyBot + 10], [hx + 74, bodyBot + 46], 8), ...qc([hx + 74, bodyBot + 46], [hx + 60, bodyBot + 92], [fx + 6, fy], 10)] : qc([hx, bodyBot - 14], [hx + s * (6 + tk * 96) + sw * 0.5, bodyBot + LLg * (0.5 - tk * 0.16) - up * 0.3], [fx, fy], 10);
    const lw = o.kid ? 0.82 : 1; zline(g, path, 46 * lw, ZI); zline(g, path, 46 * lw - 11, s > 0 ? zshade(legC) : legC);
    if (o.socks) { const n = path.length, sp = path.slice(Math.floor(n * 0.62)); zline(g, sp, 46 * lw - 11, s > 0 ? zshade(o.socks) : o.socks); }
    ztick(g, hx + s * 4, bodyBot + LLg * 0.5, Math.PI * 0.62, 10, 2.4);
    if (o.fins && opts.fins !== false) { const a = s * 0.16 + sw * 0.012; g.save(); g.translate(fx, fy - 6); g.rotate(-a); zfill(g, [[-15, -12], [15, -12], [30, 96], [10, 88], [0, 98], [-10, 88], [-30, 96]], o.acc, 4.5); for (const k of [-1, 0, 1]) zline(g, [[k * 6, 10], [k * 14, 78]], 3, mulc(o.acc, 0.6)); zfill(g, sup(0, -2, 20, 17, 2.4, 2.4), '#3a4050', 4.5); g.restore(); } else if (opts.bare === s) { zfill(g, sup(fx + s * 14, fy + 4, 26, 11, 2.4, 3), o.sockC ?? '#d85a4a', 4.5); ell(g, fx + s * 34, fy + 3, 8, 7, skin, 3.6); }
    else { if (o.boots) { const n = path.length, bp = path.slice(Math.floor(n * 0.72)); zline(g, bp, 54, ZI); zline(g, bp, 43, s > 0 ? zshade(shoes) : shoes); } zfill(g, sup(fx + s * 14, fy + 4, o.boots ? 31 : 27, 13, 2.4, 3), suit ? "#1b1d22" : shoes, 4.5);
      if (hop) { const x = fx + 26, y = fy - 16; zfill(g, Array.from({ length: 16 }, (_, j) => { const a = j / 16 * 6.283, q = j % 2 ? 1 : 0.74; return [x + Math.cos(a) * 25 * q, y + Math.sin(a) * 21 * q]; }), '#2a1812', 3.4); ell(g, x, y, 12, 11, '#f0705a', 3); }
      if (opts.toe && s > 0) { const x = fx + 27, y = fy; zfill(g, Array.from({ length: 16 }, (_, j) => { const a = j / 16 * 6.283, q = j % 2 ? 1 : 0.76; return [x + Math.cos(a) * 21 * q, y + Math.sin(a) * 17 * q]; }), '#2a1812', 3.4); const w = opts.toe === true ? 0 : opts.toe; ell(g, x + 2, y - 5 - w * 7, 11, 12, skin, 3.8); zline(g, qc([x - 3, y - 11 - w * 7], [x + 2, y - 14 - w * 7], [x + 7, y - 11 - w * 7]), 3, '#fff0e0'); } }
  }
  // skirt (dresses): flares from the waist to below the knee, over the legs
  if (o.skirt) { const sc = o.skirt, sw = opts.walk == null ? 0 : 6 * Math.sin(2 * Math.PI * opts.walk);
    const sk = [[-BW + 6, bodyBot - 30], [BW - 6, bodyBot - 30], [BW + 26 + sw, bodyBot + 150 * (o.kid ? 0.6 : 1)], ...qc([BW + 26 + sw, bodyBot + 150 * (o.kid ? 0.6 : 1)], [0, bodyBot + 168 * (o.kid ? 0.6 : 1)], [-BW - 26 + sw, bodyBot + 150 * (o.kid ? 0.6 : 1)], 10)];
    zfill(g, sk, sc, ZINKW); clip(g, sk, () => { g.fillStyle = zshade(sc); P(g, [[BW * 0.3, bodyBot - 40], [BW + 60, bodyBot - 40], [BW + 60, bodyBot + 180], [BW * 0.5, bodyBot + 180]]); g.fill();
      if (o.print) for (let i = 0; i < 16; i++) ell(g, -BW - 10 + 180 * zrand(i * 3.1), bodyBot - 20 + 160 * zrand(i * 5.7), 6, 6, o.print, 0); });
    for (const k of [-0.5, 0, 0.5]) zline(g, [[k * BW * 0.8, bodyBot - 10], [k * (BW + 30), bodyBot + 150 * (o.kid ? 0.6 : 1)]], 2.4, mulc(sc, 0.62)); }
  // arms
  const front = new Set(["hold", "chin", "ear", "cheeks", "cross", "hug", "thumbUp", "torch", "wheel", "shade", "brow", "pat", "offer"]);
  const armPts = (s, p) => armMix(o, pose, s, p, Dm);
  const pname = (p) => (p && typeof p === "object" ? (p.h ? (p.front ? "hug" : "free") : p.t < 0.5 ? p.a : p.b) : p);
  const shortSleeve = o.short ?? ["tee", "apron"].includes(o.outfit ?? "tee");
  const sleeve = o.outfit === "vest" || o.outfit === "overalls" ? (o.shirt ?? "#d8cfbd") : top;
  const glove = suit ? "#1d2027" : (o.gloves ?? skin);
  const drawArm = (s, p0, prop) => {
    const [a, k, h] = armPts(s, p0), p = pname(p0), path = qc(a, k, h, 12), aw = o.kid ? 29 : 34;
    zline(g, path, aw, ZI);
    if (shortSleeve) { zline(g, path, aw - 9, s > 0 ? skinSh : skin); zline(g, path.slice(0, 6), aw + 5, ZI); zline(g, path.slice(0, 6), aw - 5, s > 0 ? zshade(top) : top); }
    else zline(g, path, aw - 9, s > 0 ? zshade(sleeve) : sleeve);
    if (prop && PROPS[prop] && prop !== "pipe") PROPS[prop](g, h[0], h[1]);
    if (opts.armBruise) for (const [i, rr] of [[4, 11], [7, 13], [9, 9]]) { const q_ = path[i], q2 = path[i + 1]; g.save(); g.translate(q_[0], q_[1]); g.rotate(Math.atan2(q2[1] - q_[1], q2[0] - q_[0])); ell(g, 0, 0, rr * 1.15, Math.min(rr, 11), 'rgba(150,110,205,0.75)', 0); ell(g, 0, 0, rr * 0.55, 5, 'rgba(118,78,180,0.6)', 0); g.restore(); }
    const hR = opts.handR || 15; ell(g, h[0], h[1], hR, hR * 0.93, glove, 4);
    zline(g, qc([h[0] - s * 4, h[1] - 6], [h[0] + s * 12, h[1] - 12], [h[0] + s * 14, h[1] - 2], 6), 3);
    if (p === "wall") for (const dy of [-13, -4.5, 4, 12]) { zline(g, [[h[0], h[1] + dy * 0.5], [h[0] + s * 17, h[1] + dy * 1.5 - 4]], 11, ZI); zline(g, [[h[0], h[1] + dy * 0.5], [h[0] + s * 16, h[1] + dy * 1.5 - 4]], 6, glove); }
    if (p === "point" || p === "pointUp") { zline(g, [[h[0], h[1]], [h[0] + s * 26, h[1] - 3]], 11, ZI); zline(g, [[h[0], h[1]], [h[0] + s * 25, h[1] - 3]], 6, glove); }
    if (opts.offer && s === opts.offer) { g.save(); g.translate(h[0], h[1]); g.rotate(s * 1.05); g.scale(1.5, 1.5); const X = 0, Y = 0, F_ = (x0, y0, x1, y1, w) => { zline(g, [[x0, y0], [x1, y1]], w + 8, ZI); zline(g, [[x0, y0], [x1, y1]], w, glove); };
      for (const [dx, dy] of [[-30, -46], [-10, -58], [12, -56], [32, -44]]) F_(X + dx * 0.6, Y - 6, X + dx, Y + dy, 15); F_(X - s * 26, Y + 6, X - s * 54, Y - 14, 16); zfill(g, sup(X, Y + 2, 33, 29, 2.4, 2.4), glove, 5.5); for (const [dx, dy] of [[-30, -46], [-10, -58], [12, -56], [32, -44]]) zline(g, [[X + dx * 0.6, Y - 6], [X + dx * 0.9, Y + dy * 0.8]], 15, glove); zline(g, [[X - s * 22, Y + 5], [X - s * 48, Y - 10]], 15, glove); zline(g, qc([X - 18, Y + 2], [X, Y - 6], [X + 20, Y]), 3); zline(g, qc([X - 16, Y + 14], [X, Y + 8], [X + 16, Y + 14]), 2.6); g.restore(); }
    if (p === "thumb" || p === "thumbUp") { const X = h[0], Y = h[1]; zline(g, [[X - s * 7, Y - 2], [X - s * 10, Y - 27]], 19, ZI); g.save(); g.lineJoin = 'round'; g.beginPath(); if (g.roundRect) g.roundRect(X - 17, Y - 14, 34, 32, 9); else g.rect(X - 17, Y - 14, 34, 32); g.fillStyle = glove; g.fill(); g.lineWidth = 5; g.strokeStyle = ZI; g.stroke(); g.restore(); zline(g, [[X - s * 7, Y - 2], [X - s * 10, Y - 27]], 11.5, glove); for (const k of [-3, 5]) zline(g, [[X + s * 1, Y + k], [X + s * 13, Y + k]], 3, ZI); }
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
  if (opts.wheel != null) { g.save(); g.translate(0, bodyTop + 112); g.scale(1, 0.62); const wh = Array.from({ length: 41 }, (_, i) => [Math.cos(i / 40 * 6.283) * 92, Math.sin(i / 40 * 6.283) * 92]); g.rotate(opts.wheel); zline(g, [[-84, 0], [84, 0]], 22, ZI); zline(g, [[-84, 0], [84, 0]], 12, '#e8dcc0'); zline(g, wh, 25, ZI); zline(g, wh, 14, '#f4ead0'); ell(g, 0, 0, 20, 22, '#8a5a34', 5); g.restore(); }
  if (opts.burnS) { const s = opts.burnS, x = s * (BW - 14), y = bodyTop + 22; zfill(g, Array.from({ length: 18 }, (_, j) => { const a = j / 18 * 6.283, q = j % 2 ? 1 : 0.7; return [x + Math.cos(a) * 34 * q, y + Math.sin(a) * 27 * q]; }), '#3a2420', 4); ell(g, x, y, 17, 13, '#e88068', 3); }
  if (opts.burnC) { zfill(g, Array.from({ length: 18 }, (_, j) => { const a = j / 18 * 6.283, q = j % 2 ? 1 : 0.7; return [-26 + Math.cos(a) * 30 * q, bodyTop + 130 + Math.sin(a) * 24 * q]; }), '#3a2420', 4); }
  [[-1, L, propL], [1, R, propR]].forEach(([s, p, pr]) => { if ((front.has(pname(p)) || pr) && !LATE.has(pname(p))) drawArm(s, p, pr); });
  if (opts.front && ZFRONT[opts.front]) { ZFRONT[opts.front](g, 0, bodyTop + 104 * kk, o, opts); if (opts.frontHands !== false) for (const s of [-1, 1]) { const y = bodyTop + (opts.frontHandY ?? 128) * kk, x = s * (opts.frontHandX ?? 40); ell(g, x, y, 14, 13, skin, 4); zline(g, qc([x - s * 6, y - 5], [x - s * 1, y - 10], [x + s * 6, y - 7], 6), 2.6); } }
  // head
  g.save(); if (headTilt) { g.translate(hcx, hcy + 90); g.rotate(headTilt * D2R); g.translate(-hcx, -(hcy + 90)); }
  const helm = o.hat === "divehelm"; if (opts.fire) zfire(g, hcx, hcy, opts.fire, opts.fseed || 0, 0);
  for (const s of [-1, 1]) { ell(g, hcx + s * 80, hcy + 8, 14, 20, skin, 4.2); zline(g, qc([hcx + s * 76, hcy - 2], [hcx + s * 86, hcy + 8], [hcx + s * 78, hcy + 18]), 2.4); }
  const hp = sup(hcx, hcy, 80, 94, 2.1, 3.1, 80);
  zfill(g, hp, skin, 0);
  clip(g, hp, () => { ell(g, hcx + 92, hcy + 16, 52, 120, skinSh, 0); ell(g, hcx, hcy + 104, 70, 14, skinSh, 0); });
  zfill(g, hp, null, ZINKW + 0.5);
  if (!helm && o.hairStyle && ZHAIR[o.hairStyle]) ZHAIR[o.hairStyle](g, hcx, hcy, o, opts); if (opts.fire) zfire(g, hcx, hcy, opts.fire, (opts.fseed || 0) + 5, 1);
  if (!opts.back) zface(g, hcx, hcy, expr, look, fo, opts); else if (ZHAIR[o.hairStyle]) { const c = o.hair ?? '#888'; P(g, sup(hcx, hcy - 4, 84, 84, 2.1, 2.6, 60)); fillLine(g, c, ZINKW, ZI); for (let i = -4; i <= 4; i++) zline(g, qc([i * 16, hcy - 60], [i * 18, hcy], [i * 15, hcy + 60]), 2.4, mulc(c, 0.8)); }
  if (o.glasses) { for (const sx of [-1, 1]) { ell(g, hcx + sx * 32, hcy - 8, 27, 22, "rgba(220,235,245,0.18)", 4.2); } zline(g, qc([hcx - 6, hcy - 12], [hcx, hcy - 17], [hcx + 6, hcy - 12]), 4); for (const sx of [-1, 1]) zline(g, [[hcx + sx * 59, hcy - 12], [hcx + sx * 80, hcy - 18]], 4); }
  if (o.hat === 'ranger' && !opts.noHat) zhat(g, hcx, hcy - 73 - (opts.stand || 0) * 34 - (opts.hatUp || 0), o, opts, opts.hatTilt || 0);
  if (o.hat && o.hat !== 'ranger' && HATS[o.hat]) { const FIT = { hardhat: [30, 0.86], beanie: [6, 0.98], cap: [18, 1], divehelm: [-2, 1], fedora: [26, 0.92], straw: [30, 0.95], flatcap: [-14, 1.14], policecap: [4, 1], garrison: [6, 1], ladyhat: [6, 1], judgecap: [6, 1] }, [dy, sx] = FIT[o.hat] ?? [0, 1];
    g.save(); g.translate(hcx, hcy - dy); g.scale(sx * 0.86, 0.92); HATS[o.hat](g, 0, 0, o); g.restore(); }
  
  if (opts.onHead && ZFRONT[opts.onHead]) ZFRONT[opts.onHead](g, hcx, hcy - 118, o, opts);
  if (o.beard) { const bc = o.beard, t0 = hcy + 50; zfill(g, [...qc([hcx - 72, t0], [hcx - 80, t0 + 70], [hcx, t0 + 82]), ...qc([hcx, t0 + 82], [hcx + 80, t0 + 70], [hcx + 72, t0]), ...qc([hcx + 72, t0], [hcx + 30, t0 + 30], [hcx, t0 + 22]), ...qc([hcx, t0 + 22], [hcx - 30, t0 + 30], [hcx - 72, t0])], bc, 4.5);
    for (let i = 0; i < 22; i++) ztick(g, hcx - 60 + 120 * zrand(i * 2.7), t0 + 20 + 52 * zrand(i * 4.1), Math.PI * 0.5, 9, 2.2, mixc(bc, "#000000", 0.45)); zmouth(g, "flat", hcx, hcy + 58, fo); }
  g.restore();
  [[-1, L, propL], [1, R, propR]].forEach(([s, p, pr]) => { if (LATE.has(pname(p))) drawArm(s, p, pr); });
};
export const zrick = (g, o, opts = {}) => { if (opts.xray) return zxray(g, o, opts); const q = opts.squash || 0; if (!q) return zBody(g, o, opts); g.save(); g.scale(1 + q, 1 - q); zBody(g, o, opts); g.restore(); };
// ===================== Day 3 additions: girls' hair, farmer, held things, animals =====================
const zstrands = (g, list, col) => { for (const l of list) zline(g, qc(l[0], l[1], l[2], 8), 2.4, col); };
// Laura 1: honey-blonde, centre parting, two bunches with red ribbons (the bunches sit behind the head)
const ZBACK = {
  bunches: (g, cx, cy, o, opts) => { const c = o.hair, sw = (opts.hairSway || 0) * 10; for (const s of [-1, 1]) { const x = cx + s * 98, y = cy + 6;
      const pts = [...qc([x - s * 10, y - 26], [x + s * 58 + sw, y - 20], [x + s * 42 + sw, y + 44]), ...qc([x + s * 42 + sw, y + 44], [x + s * 30 + sw, y + 92], [x + s * 6 + sw * 1.6, y + 104]), ...qc([x + s * 6 + sw * 1.6, y + 104], [x + s * 2, y + 50], [x - s * 16, y + 16])];
      zfill(g, pts, c); zstrands(g, [[[x + s * 8, y - 10], [x + s * 34 + sw, y + 10], [x + s * 22 + sw, y + 70]], [[x, y + 4], [x + s * 16, y + 30], [x + s * 12 + sw, y + 78]]], mulc(c, 0.72)); } },
  long: (g, cx, cy, o, opts) => { const c = o.hair, sw = (opts.hairSway || 0) * 8; zfill(g, [...qc([cx - 90, cy - 30], [cx - 116, cy + 80], [cx - 96 + sw, cy + 176]), ...qc([cx - 96 + sw, cy + 176], [cx, cy + 196], [cx + 96 + sw, cy + 176]), ...qc([cx + 96 + sw, cy + 176], [cx + 116, cy + 80], [cx + 90, cy - 30])], mulc(c, 0.86)); },
  bobback: (g, cx, cy, o, opts) => { const c = o.hair, sw = (opts.hairSway || 0) * 6; zfill(g, [...qc([cx - 88, cy - 40], [cx - 122, cy + 30], [cx - 98 + sw, cy + 92]), ...qc([cx - 98 + sw, cy + 92], [cx, cy + 108], [cx + 98 + sw, cy + 92]), ...qc([cx + 98 + sw, cy + 92], [cx + 122, cy + 30], [cx + 88, cy - 40])], mulc(c, 0.8)); },
};
ZHAIR.bunches = (g, cx, cy, o) => { const c = o.hair;
  for (const s of [-1, 1]) { zfill(g, [...qc([cx - s * 2, cy - 100], [cx + s * 88, cy - 112], [cx + s * 88, cy + 2], 14), ...qc([cx + s * 88, cy + 2], [cx + s * 74, cy - 34], [cx + s * 56, cy - 46], 8), ...qc([cx + s * 56, cy - 46], [cx + s * 20, cy - 60], [cx - s * 2, cy - 82], 10)], c);
    zstrands(g, [[[cx + s * 6, cy - 92], [cx + s * 56, cy - 92], [cx + s * 78, cy - 34]], [[cx + s * 10, cy - 84], [cx + s * 44, cy - 76], [cx + s * 66, cy - 44]]], mulc(c, 0.74)); zline(g, qc([cx + s * 24, cy - 94], [cx + s * 56, cy - 88], [cx + s * 70, cy - 60]), 4, "rgba(255,255,255,0.5)"); 
    const x = cx + s * 92, y = cy - 14; for (const d of [-1, 1]) { P(g, [[x, y], [x + s * 26, y + d * 22 - 6], [x + s * 30, y + d * 4 - 6]]); fillLine(g, o.ribbon ?? "#e2332e", 3.4, ZI); } ell(g, x, y, 8, 8, o.ribbon ?? "#e2332e", 3.4); } };
// Laura 2: dark chestnut bob, straight fringe, blue hairband
ZHAIR.bob = (g, cx, cy, o) => { const c = o.hair;
  for (const s of [-1, 1]) zfill(g, [...qc([cx + s * 62, cy - 58], [cx + s * 104, cy - 30], [cx + s * 104, cy + 58]), ...qc([cx + s * 104, cy + 58], [cx + s * 94, cy + 90], [cx + s * 70, cy + 86]), ...qc([cx + s * 70, cy + 86], [cx + s * 80, cy + 20], [cx + s * 66, cy - 34])], c);
  zfill(g, [...qc([cx - 88, cy - 8], [cx - 100, cy - 114], [cx, cy - 112], 14), ...qc([cx, cy - 112], [cx + 100, cy - 114], [cx + 88, cy - 8], 14), ...qc([cx + 88, cy - 8], [cx + 78, cy - 34], [cx + 66, cy - 40], 6), ...qc([cx + 66, cy - 40], [cx, cy - 46], [cx - 66, cy - 40], 12), ...qc([cx - 66, cy - 40], [cx - 78, cy - 34], [cx - 88, cy - 8], 6)], c);
  for (let i = -4; i <= 4; i++) zline(g, qc([cx + i * 13, cy - 82], [cx + i * 14.5, cy - 60], [cx + i * 14, cy - 48]), 2.4, mulc(c, 1.5));
  if (o.band2) { zline(g, qc([cx - 88, cy - 50], [cx, cy - 122], [cx + 88, cy - 50], 14), 19, ZI); zline(g, qc([cx - 88, cy - 50], [cx, cy - 122], [cx + 88, cy - 50], 14), 11, o.band2); } };
// 18: Laura 1 long and loose, Laura 2 long and dark with the fringe
ZHAIR.loose = (g, cx, cy, o) => { const c = o.hair; for (const s of [-1, 1]) { zfill(g, [...qc([cx + s * 4, cy - 102], [cx + s * 102, cy - 104], [cx + s * 98, cy + 40], 14), ...qc([cx + s * 98, cy + 40], [cx + s * 110, cy + 110], [cx + s * 92, cy + 170]), ...qc([cx + s * 92, cy + 170], [cx + s * 66, cy + 120], [cx + s * 78, cy + 20]), ...qc([cx + s * 78, cy + 20], [cx + s * 66, cy - 40], [cx + s * 4, cy - 82])], c);
    zstrands(g, [[[cx + s * 14, cy - 92], [cx + s * 82, cy - 80], [cx + s * 90, cy + 60]], [[cx + s * 90, cy + 60], [cx + s * 98, cy + 110], [cx + s * 88, cy + 150]]], mulc(c, 0.74)); } };
ZHAIR.fringe = (g, cx, cy, o) => { for (const s of [-1, 1]) zfill(g, [...qc([cx + s * 70, cy - 60], [cx + s * 108, cy + 40], [cx + s * 96, cy + 166]), ...qc([cx + s * 96, cy + 166], [cx + s * 70, cy + 120], [cx + s * 78, cy + 10])], o.hair); ZHAIR.bob(g, cx, cy, { ...o, band2: null }); };
// farmer: grey tufts beside the cap
ZHAIR.tufts = (g, cx, cy, o) => { const c = o.hair; for (const s of [-1, 1]) for (const [dx, dy, r] of [[84, -14, 17], [88, 8, 15], [84, 28, 12]]) ell(g, cx + s * dx, cy + dy, r, r, c, 3.6); };

// ---------- animals. zlab = sitting black Labrador (front, head turned by look), origin = ground centre ----------
export const zlab = (g, o = {}) => { const c = "#3b3842", hi = "#5c5868", I = "#0e0b0d", t = o.tilt || 0, w = o.wag || 0;
  zline(g, qc([52, -34], [100, -30 - 30 * w], [112, -78 - 24 * w]), 24, I); zline(g, qc([52, -34], [100, -30 - 30 * w], [112, -78 - 24 * w]), 14, c);
  for (const s of [-1, 1]) { zfill(g, sup(s * 44, -34, 36, 36, 2.3, 2.3), c); zfill(g, sup(s * 52, -10, 28, 12, 2.4, 2.8), c, 4.5); }
  zfill(g, [...qc([-46, -30], [-62, -110], [-34, -168]), ...qc([-34, -168], [0, -184], [34, -168]), ...qc([34, -168], [62, -110], [46, -30])], c);
  for (const s of [-1, 1]) { zfill(g, [...qc([s * 8, -120], [s * 12, -60], [s * 12, -16]), [s * 42, -16], ...qc([s * 42, -16], [s * 42, -80], [s * 40, -118])], c, 4.5); zfill(g, sup(s * 27, -9, 21, 11, 2.4, 2.8), c, 4.5); }
  zline(g, qc([-14, -140], [-20, -110], [-12, -84]), 5, hi);
  g.save(); g.translate(0, -176); g.rotate(t * D2R);
  zline(g, qc([-42, 4], [0, 26], [42, 4]), 22, I); zline(g, qc([-42, 4], [0, 26], [42, 4]), 13, o.collar ?? "#e2332e"); ell(g, 0, 22, 9, 9, "#f0c84a", 3.4);
  zfill(g, sup(0, -44, 62, 56, 2.3, 2.3), c); for (const s of [-1, 1]) zfill(g, [...qc([s * 38, -92], [s * 92, -88], [s * 82, -14]), ...qc([s * 82, -14], [s * 66, 4], [s * 54, -28]), ...qc([s * 54, -28], [s * 54, -60], [s * 38, -92])], mulc(c, 0.8));
  zline(g, qc([-26, -84], [0, -94], [22, -86]), 5, hi);
  const lk = (o.look || 0) * 4; for (const s of [-1, 1]) { ell(g, s * 24, -58, 12, 13, "#f7f2ea", 3.4); ell(g, s * 24 + lk, -56, 6.5, 7, "#5a3010", 0); ell(g, s * 24 + lk, -56, 3.6, 4, I, 0); zline(g, qc([s * 14, -78], [s * 24, -84], [s * 34, -76]), 4.4, hi); }
  if (o.open) { zfill(g, [...qc([-22, -10], [0, 0], [22, -10]), ...qc([22, -10], [18, 22], [0, 22]), ...qc([0, 22], [-18, 22], [-22, -10])], "#5a1a20", 4); zfill(g, [...qc([-11, 2], [0, -4], [11, 2]), ...qc([11, 2], [14, 36], [0, 38]), ...qc([0, 38], [-14, 36], [-11, 2])], "#e8707a", 3.6); zline(g, [[0, 6], [0, 26]], 2.6, "#b04a55"); }
  zfill(g, sup(0, -24, 34, 22, 2.2, 2.2), mulc(c, 1.16), 4.6); zfill(g, sup(0, -36, 15, 10, 2.2, 2.6), "#141014", 3); ell(g, -5, -39, 4, 2.4, "#b8b4c0", 0); zline(g, [[0, -26], [0, -14]], 3.4, I); zline(g, qc([-18, -14], [-8, -6], [0, -14]), 3.6, I); zline(g, qc([18, -14], [8, -6], [0, -14]), 3.6, I);
  g.restore(); };
const ZFRONT = {
  // grey rabbit held in both arms (hands come on top)
  rabbit: (g, x, y, o, opts) => { y += 26; const c = "#a4a6ae", cl = "#d6d8de", e = opts.ear || 0; zfill(g, sup(x, y + 22, 50, 52, 2.3, 2.3), c); zfill(g, sup(x, y + 34, 28, 34, 2.2, 2.2), cl, 0); for (const s of [-1, 1]) zfill(g, sup(x + s * 26, y + 72, 20, 12, 2.3, 2.5), cl, 4);
    for (const s of [-1, 1]) { g.save(); g.translate(x + s * 17, y - 54); g.rotate(s * (1.05 + 0.3 * e)); zfill(g, sup(0, -34, 14, 46, 2.1, 2.4), c, 4.4); zfill(g, sup(0, -30, 6, 32, 2.1, 2.4), "#e8a8b0", 0); g.restore(); }
    zfill(g, sup(x, y - 30, 42, 36, 2.2, 2.2), c); for (const s of [-1, 1]) { ell(g, x + s * 22, y - 36, 8.5, 10, "#181216", 0); ell(g, x + s * 22 - 3, y - 40, 3, 3, "#fff", 0); zfill(g, sup(x + s * 10, y - 14, 13, 10, 2, 2), cl, 2.6); for (const k of [-1, 1]) zline(g, [[x + s * 18, y - 14 + k * 2], [x + s * 46, y - 16 + k * 7]], 2, "rgba(20,16,18,0.7)"); }
    zfill(g, [[x - 7, y - 25], [x + 7, y - 25], [x, y - 17]], "#e07a88", 2.8); zfill(g, [[x - 6, y - 7], [x + 6, y - 7], [x + 6, y + 5], [x - 6, y + 5]], "#fffaf0", 2.6); zline(g, [[x, y - 7], [x, y + 5]], 2); },
  // guinea pig (patches of ginger, white, brown) sitting on a head
  pig: (g, x, y, o, opts) => { const e = opts.ear || 0; for (const s of [-1, 1]) zfill(g, sup(x + s * 30, y + 26, 14, 8, 2.2, 2.4), "#e8a890", 3.4);
    const bd = sup(x, y - 6, 62, 38, 2.4, 2.3); zfill(g, bd, "#fbf3e4"); clip(g, bd, () => { g.fillStyle = "#c8742e"; g.beginPath(); g.ellipse(x - 52, y - 10, 42, 60, 0, 0, 7); g.fill(); g.fillStyle = "#5a3826"; g.beginPath(); g.ellipse(x + 54, y - 10, 38, 60, 0, 0, 7); g.fill(); }); zfill(g, bd, null);
    for (const s of [-1, 1]) { zfill(g, sup(x + s * 44, y - 36 - e * 3, 15, 11, 2, 2), s < 0 ? "#a85a20" : "#432818", 4); ell(g, x + s * 27, y - 14, 8.5, 9.5, "#181216", 0); ell(g, x + s * 27 - 3, y - 17, 3, 3, "#fff", 0); }
    for (let i = 0; i < 5; i++) zline(g, qc([x - 14 + i * 7, y - 40], [x - 18 + i * 9, y - 54], [x - 22 + i * 11, y - 52]), 4, i % 2 ? "#c8742e" : "#8a4a20");
    zfill(g, sup(x, y + 6, 15, 10, 2, 2), "#fffaf0", 0); zfill(g, [[x - 6, y - 4], [x + 6, y - 4], [x, y + 3]], "#e07a88", 2.4); zline(g, qc([x - 9, y + 11], [x - 3, y + 14], [x, y + 3]), 2.6); zline(g, qc([x + 9, y + 11], [x + 3, y + 14], [x, y + 3]), 2.6); zfill(g, [[x - 5, y + 13], [x + 5, y + 13], [x + 5, y + 22], [x - 5, y + 22]], "#fffaf0", 2.4); zline(g, [[x, y + 13], [x, y + 22]], 1.8); },
  // birthday cake with ten candles
  cake: (g, x, y, o, opts) => { const c = o.cake ?? "#f6b8c8"; y += 34; for (let i = 0; i < 10; i++) { const cx = x - 63 + i * 14, h = 34; P(g, [[cx - 4, y - 48 - h], [cx + 4, y - 48 - h], [cx + 4, y - 44], [cx - 4, y - 44]]); fillLine(g, ["#e2332e", "#3a7ad8", "#f2c230", "#4aa858", "#8a5ac8"][i % 5], 2.6, ZI); const fl = 1 + 0.25 * Math.sin((opts.fl || 0) * 2.1 + i * 1.9); P(g, sup(cx, y - 60 - h, 4.6, 9.5 * fl, 1.7, 1.7)); fillLine(g, "#ffd23a", 2.2, "#e87a1a"); }
    zfill(g, [...qc([x - 82, y - 40], [x, y - 58], [x + 82, y - 40]), [x + 82, y + 14], ...qc([x + 82, y + 14], [x, y + 30], [x - 82, y + 14])], "#f8e4bc"); zfill(g, [...qc([x - 84, y - 42], [x, y - 62], [x + 84, y - 42]), [x + 84, y - 22], ...Array.from({ length: 13 }, (_, i) => [x + 84 - i * 14, y - 16 + (i % 2 ? 12 : -4)])], c, 4.4);
    for (let i = 0; i < 7; i++) ell(g, x - 66 + i * 22, y - 38, 5, 5, i % 2 ? "#fff" : "#e2332e", 2.2); zfill(g, sup(x, y + 26, 100, 11, 2.2, 2.4), "#f4f6f8", 4.4); },
};


// ===================== Day 7 additions: Roy's hair (stands up, burns), flat hat with seven marks, flames, cartoon X-ray =====================
ZHAIR.roy = (g, cx, cy, o, opts = {}) => { const c = o.hair, st = opts.stand || 0, fl = opts.fseed || 0, bare = opts.noHat || (opts.hatUp || 0) > 20 || st > 0.05;
  // sideburn tufts, always visible under the hat
  for (const s of [-1, 1]) { zfill(g, [[cx + s * 66, cy - 58], [cx + s * 86, cy - 56], [cx + s * 90, cy - 6], [cx + s * 80, cy + 14], [cx + s * 74, cy - 14]], c, 4.2);
    if (st > 0.05) for (let k = 0; k < 4; k++) { const a = -0.15 - k * 0.24, r = 84, l = (22 + 24 * zrand(k + 3) + 5 * Math.sin(fl * 1.7 + k * 2)) * st, dx = Math.cos(a) * s, dy = Math.sin(a), X = cx + s * 74 + dx * 8, Y = cy - 14 - k * 13; void r; zfill(g, [[X - dy * 7 * s, Y - 8], [X + dx * l, Y + dy * l - 4], [X + dy * 7 * s, Y + 8]], c, 4); } }
  if (!bare) return;
  const n = 11, pts = [], cr = opts.singe; for (let i = 0; i <= n; i++) { const a = Math.PI * (1.07 + 0.86 * i / n), b = Math.PI * (1.07 + 0.86 * (i + 0.5) / n), r0 = 88, j = 0.7 + 0.6 * zrand(i * 2.3), w = 0.05 * Math.sin(fl * 1.9 + i * 1.3) * st, L = 100 + (cr ? 8 : 6) * j + st * 46 * j;
    pts.push([cx + Math.cos(a) * r0, cy + Math.sin(a) * (r0 + 6)]); if (i < n) pts.push([cx + Math.cos(b + w) * L * 0.94, cy + Math.sin(b + w) * (L + 6)]); }
  const lo = [...qc([cx + 82, cy - 26], [cx + 62, cy - 60], [cx + 28, cy - 58], 6), ...qc([cx + 28, cy - 58], [cx, cy - 66], [cx - 30, cy - 57], 6), ...qc([cx - 30, cy - 57], [cx - 62, cy - 60], [cx - 82, cy - 26], 6)];
  zfill(g, [...pts, ...lo], c); for (let i = 0; i < 7; i++) { const a = Math.PI * (1.18 + 0.64 * i / 6); zline(g, [[cx + Math.cos(a) * 74, cy + Math.sin(a) * 78], [cx + Math.cos(a) * (88 + st * 16), cy + Math.sin(a) * (92 + st * 16)]], 2.6, mulc(c, 0.68)); }
  if (cr) for (let i = 0; i < n; i++) { const p = pts[i * 2 + 1]; if (i % 2) ell(g, p[0], p[1] + 4, 6, 6, '#2a2022', 0); } };
// flames rooted in the hair: layer 0 = the big fire behind the head, layer 1 = small tongues in front of the hairline
const ztongue = (g, x, y, w, h, sw, fill, ink) => { P(g, [...qc([x - w, y], [x - w * 1.35, y - h * 0.45], [x + sw, y - h], 9), ...qc([x + sw, y - h], [x + w * 0.2 + sw * 0.4, y - h * 0.62], [x + w * 0.75, y - h * 0.56], 6), ...qc([x + w * 0.75, y - h * 0.56], [x + w * 1.25, y - h * 0.2], [x + w, y], 7), ...qc([x + w, y], [x, y + w * 0.5], [x - w, y], 6)]); fillLine(g, fill, ink, ZI); };
export const zfire = (g, cx, cy, k, sd, front) => { const N = front ? 5 : 7, base = (i, u) => [cx + u * (front ? 62 : 80), cy - (front ? 78 : 62) + u * u * (front ? 16 : 26)];
  const T_ = Array.from({ length: N }, (_, i) => { const u = (i / (N - 1) - 0.5) * 2, [x, y] = base(i, u), r = 0.5 + 0.5 * Math.sin(sd * 1.35 + i * 2.3), h = k * (front ? 24 + 40 * r * (0.5 + zrand(i + 2)) : (92 + 44 * r) * (1 - 0.34 * Math.abs(u))), w = k * (front ? 13 : 25); return [x, y, w, h, Math.sin(sd * 0.9 + i * 1.1) * (front ? 6 : 13) + u * 14]; });
  for (const [x, y, w, h, s] of T_) ztongue(g, x, y, w, h, s, '#ff6a1a', 5); if (!front) { P(g, sup(cx, cy - 66, 88, 40, 2, 2)); g.fillStyle = '#ff6a1a'; g.fill(); } for (const [x, y, w, h, s] of T_) ztongue(g, x, y + 2, w * 0.66, h * 0.66, s * 0.6, '#ffc21e', 0); if (!front) for (const [x, y, w, h, s] of T_) ztongue(g, x, y + 2, w * 0.36, h * 0.36, s * 0.4, '#fff3b0', 0); };
const zbolt = (g, x, y, s, fill, w = 2.6, ink = ZI) => { P(g, [[1, -11], [-7, 2], [-1, 2], [-3, 11], [7, -3], [1, -3], [5, -11]].map(([a, b]) => [x + a * s, y + b * s])); fillLine(g, fill, w, ink); };
// the ranger hat: wide flat brim, pinched crown, dark band with seven little lightning marks (opts.n lit, opts.pop = the newest one jumps, opts.flick = the last one flickers). (x, y) = middle of the brim
export const zhat = (g, x, y, o, opts, tilt = 0) => { const c = o.hatCol, b = opts.burn || 0; g.save(); g.translate(x, y); g.rotate(tilt * D2R); const lc = b >= 2 ? mulc(c, 0.82) : c;
  const brim = Array.from({ length: 72 }, (_, i) => { const a = i / 72 * 6.283; let q = 1; if (b >= 1) { const d = Math.abs(((a - 0.36 + 9.42) % 6.283) - 3.1416); if (d < 0.17) q = 0.86 + 0.05 * (i % 2); } if (b >= 2) { const d = Math.abs(((a - 2.75 + 9.42) % 6.283) - 3.1416); if (d < 0.2) q = 0.84 + 0.06 * (i % 2); } if (b >= 3) { const d = Math.abs(((a - 1.25 + 9.42) % 6.283) - 3.1416); if (d < 0.2) q = 0.8 + 0.12 * (i % 2); } return [Math.cos(a) * 140 * q, Math.sin(a) * 19 * q + 0.0006 * (Math.cos(a) * 140) ** 2 * -0.4]; });
  zfill(g, brim, lc, 6); clip(g, brim, () => { g.fillStyle = zshade(lc); P(g, [[-150, 5], [150, 1], [150, 40], [-150, 40]]); g.fill(); if (b) { ell(g, 128, 6, 26, 16, 'rgba(30,20,20,0.75)', 0); if (b >= 2) ell(g, -124, 6, 26, 16, 'rgba(30,20,20,0.75)', 0); if (b >= 3) ell(g, 44, 18, 28, 12, 'rgba(30,20,20,0.75)', 0); } }); zfill(g, brim, null, 6);
  const cr = [[-70, 2], ...qc([-70, 2], [-70, -64], [-56, -86], 8), ...qc([-56, -86], [-34, -108], [-14, -92], 8), ...qc([-14, -92], [0, -84], [14, -92], 5), ...qc([14, -92], [34, -108], [56, -86], 8), ...qc([56, -86], [70, -64], [70, 2], 8), ...qc([70, 2], [0, 14], [-70, 2], 8)];
  zfill(g, cr, lc, 6); clip(g, cr, () => { g.fillStyle = 'rgba(28,44,120,0.26)'; P(g, [[26, -120], [90, -120], [90, 20], [44, 20]]); g.fill(); if (b >= 2) { ell(g, 38, -84, 30, 22, 'rgba(30,20,20,0.7)', 0); } if (b >= 3) ell(g, -52, -70, 18, 26, 'rgba(30,20,20,0.55)', 0);
    const bd = [...qc([-80, -30], [0, -18], [80, -30], 10), ...qc([80, 1], [0, 14], [-80, 1], 10)]; P(g, bd); fillLine(g, o.bandCol, 4.4, ZI); }); zfill(g, cr, null, 6);
  zline(g, qc([-14, -90], [-8, -66], [-22, -52]), 3.4); zline(g, qc([14, -90], [10, -68], [22, -52]), 3.4); if (b >= 2) { zfill(g, Array.from({ length: 12 }, (_, j) => { const a = j / 12 * 6.283, q = j % 2 ? 1 : 0.7; return [38 + Math.cos(a) * 15 * q, -82 + Math.sin(a) * 12 * q]; }), '#1a1012', 3); }
  const n = opts.n || 0; for (let i = 0; i < 7; i++) { const u = (i - 3) / 3, X = u * 55, Y = -10 - 5 * u * u + 0.5, lit = i < n, fk = opts.flick && i === n; if (!lit && !fk) { zbolt(g, X, Y, 1.0, 'rgba(0,0,0,0.42)', 1.6, 'rgba(255,220,160,0.34)'); continue; } const p = i === n - 1 ? (opts.pop || 0) : 0; if (p > 0.01) { ell(g, X, Y, 30 * p + 12, 30 * p + 12, 'rgba(255,240,150,0.55)', 0); } zbolt(g, X, Y - p * 12, 1.12 + 1.9 * p, fk ? (opts.flick > 0.5 ? '#d8f2ff' : '#7aa0d8') : '#ffe02e', 2.4); }
  g.restore(); };
// two or three frames of cartoon X-ray: dark body, friendly white bones, the same pose
export const zxray = (g, o, opts) => { const D = zdims(o, opts.pose), { BW, LLg, bodyBot, bodyTop, hcy } = D, DK = '#20243e', W = '#fdfdf2', both = (p, a, b) => { zline(g, p, a + 12, DK); }, bone = (p, w = 11) => { zline(g, p, w + 7, ZI); zline(g, p, w, W); for (const q of [p[0], p[p.length - 1]]) { ell(g, q[0] - 5, q[1], 7.5, 7.5, W, 0); ell(g, q[0] + 5, q[1], 7.5, 7.5, W, 0); } };
  const legs = [-1, 1].map((s) => { const tk = opts.tuck || 0, hx = s * 30, k = [hx + s * (6 + tk * 96), bodyBot + LLg * (0.5 - tk * 0.16)], f = [hx + s * (4 + tk * 34), -12 - tk * LLg * 0.42]; return [[hx, bodyBot - 10], k, f, s]; }), arms = [[-1, opts.L], [1, opts.R]].map(([s, p]) => armMix(o, opts.pose, s, p || 'hang', D));
  for (const l of legs) { zline(g, l.slice(0, 3), 50, DK); zfill(g, sup(l[2][0] + l[3] * 14, l[2][1] + 4, 32, 14, 2.4, 3), DK, 0); } for (const a of arms) { zline(g, a, 40, DK); ell(g, a[2][0], a[2][1], 20, 20, DK, 0); }
  zfill(g, sup(0, (bodyTop + bodyBot) / 2, BW + 8, D.BH / 2 + 12, 3, 3), DK, 0); ell(g, 0, hcy, 88, 100, DK, 0); zfill(g, [[-26, hcy + 60], [26, hcy + 60], [30, bodyTop + 20], [-30, bodyTop + 20]], DK, 0);
  for (const l of legs) { bone([l[0], l[1]]); bone([l[1], l[2]]); } bone([[0, bodyTop + 4], [0, bodyBot - 14]], 13); for (let i = 0; i < 5; i++) { const y = bodyTop + 26 + i * 24, w = 52 - i * 4; for (const s of [-1, 1]) { const r = qc([0, y], [s * w, y - 8], [s * w * 0.9, y + 18]); zline(g, r, 14, ZI); zline(g, r, 8, W); } } zfill(g, [...qc([-44, bodyBot - 34], [0, bodyBot - 14], [44, bodyBot - 34]), ...qc([44, bodyBot - 34], [40, bodyBot + 8], [0, bodyBot + 6]), ...qc([0, bodyBot + 6], [-40, bodyBot + 8], [-44, bodyBot - 34])], W, 4);
  for (const a of arms) { bone([a[0], a[1]], 9); bone([a[1], a[2]], 9); for (const k of [-1, 0, 1]) zline(g, [[a[2][0], a[2][1]], [a[2][0] + k * 9, a[2][1] - 18]], 5, W); }
  zfill(g, [...sup(0, hcy - 12, 70, 70, 2.1, 2.3, 50)], W, 5); zfill(g, sup(0, hcy + 58, 42, 26, 3, 3), W, 5); for (const s of [-1, 1]) { ell(g, s * 30, hcy - 8, 21, 23, ZI, 0); ell(g, s * 30, hcy - 8, 6, 6, W, 0); } zfill(g, [[0, hcy + 16], [-9, hcy + 32], [9, hcy + 32]], ZI, 0); zline(g, [[-34, hcy + 56], [34, hcy + 56]], 4); for (let i = -2; i <= 2; i++) zline(g, [[i * 13, hcy + 44], [i * 13, hcy + 70]], 4);
  if (!opts.noHat) zhat(g, 0, hcy - 74 - (opts.hatUp || 0), { hatCol: '#3a4068', bandCol: DK }, { ...opts, pop: 0 }, opts.hatTilt || 0); };
export { zbolt };
// fishing rod (one long prop in the right hand) and a fish on its line: k = 0 alive, 1 = grilled
export const ROD = [196, -238];
PROPS.rod = (g, x, y) => { line(g, qc([x - 26, y + 44], [x + 70, y - 120], [x + ROD[0], y + ROD[1]], 12), 13, ZI); line(g, qc([x - 26, y + 44], [x + 70, y - 120], [x + ROD[0], y + ROD[1]], 12), 6.5, '#c8853e'); ell(g, x - 2, y + 16, 13, 13, '#8c98a4', 4.4); };
export const zfish = (g, k = 0) => { const c = k ? '#6a3a24' : '#5ab8c8'; g.save(); zline(g, [[0, -120], [0, -40]], 3); g.rotate(1.35); zfill(g, [...qc([-52, 0], [-10, -44], [44, -6]), [74, -28], [70, 26], ...qc([44, 6], [-10, 42], [-52, 0])], c, 5); if (k) for (const i of [-1, 0, 1]) zline(g, [[i * 20 - 6, -16], [i * 20 + 4, 14]], 5, '#2a1410'); else zline(g, qc([-22, 10], [6, 20], [34, 6]), 5, '#c8f0ee'); if (k) { zline(g, [[-38, -8], [-28, 2]], 3.6, '#fff'); zline(g, [[-28, -8], [-38, 2]], 3.6, '#fff'); } else { ell(g, -32, -4, 7, 7, '#fff', 2.6); ell(g, -33, -4, 2.6, 2.6, ZI, 0); } g.restore(); };
