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
  think:     { e: ["open", "open"],   b: [[-2, 2], [-10, -7]],   m: "side", up: true },
  laugh:     { e: ["happy", "happy"], b: [[-8, -5], [-8, -5]],   m: "laugh" },
  cold:      { e: ["open", "open"],   b: [[-9, 4], [-9, 4]],   m: "grit" },
  tired:     { e: ["lid", "lid"],     b: [[-9, 5], [-9, 5]],   m: "wobble", bags: true },
  hope:      { e: ["ring", "ring"],   b: [[-11, -3], [-11, -3]], m: "small" },
  strain:    { e: ["closed", "closed"], b: [[11, -4], [11, -4]], m: "grit" },
  wink:      { e: ["open", "closed"], b: [[-3, -1], [2, 3]],     m: "smile" },
};

const zeye = (g, kind, x, y, s, look, up, o) => {
  const px = x + look * 6, py = y + (up ? (kind === 'ring' ? -8 : -4) : 0);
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
    case "grit": { const p = sup(mx, my + 1, 25, 11, 3, 3, 30); zfill(g, p, "#f5efe2", 4); zline(g, [[mx - 24, my + 1], [mx + 24, my + 1]], 2.6); for (let i = -2; i <= 2; i++) zline(g, [[mx + i * 9, my - 8], [mx + i * 9, my + 10]], 2.2); break; }
    case "talkA": openM(13, 9, false, true); break;
    case "talkB": openM(16, 15, true, true); break;
  }
};

const zface = (g, cx, cy, expr, look, o, opts) => {
  const young = !!(o.kid || o.teen), F = ZF[expr] ?? ZF.neutral, ey = cy - (young ? 2 : 8), ex = young ? 34 : 32;
  if (o.jaw) clip(g, sup(cx, cy, 80, 94, 2.1, 3.1, 60), () => { P(g, [...qc([cx - 90, cy + 26], [cx - 40, cy + 50], [cx - 26, cy + 44]), ...qc([cx - 26, cy + 44], [cx, cy + 56], [cx + 26, cy + 44]), ...qc([cx + 26, cy + 44], [cx + 40, cy + 50], [cx + 90, cy + 26]), [cx + 90, cy + 110], [cx - 90, cy + 110]]); g.fillStyle = o.jaw; g.fill(); });
  if (opts.mask) ZGEAR.lens(g, cx, cy, o);
  // blush + freckles under everything
  for (const s of [-1, 1]) { g.globalAlpha = 0.5; ell(g, cx + s * 45, cy + 26, 15, 12, o.blush, 0); g.globalAlpha = 1; }
  for (let i = 0; i < (young ? 8 : 14); i++) { const s = i % 2 ? 1 : -1, r = zrand(i + (o.seed || 0)); ell(g, cx + s * (30 + 26 * zrand(i * 3 + 1)), cy + 14 + 20 * r, 1.9, 1.9, o.freck, 0); }
  [-1, 1].forEach((s, i) => {
    let k = F.e[s < 0 ? 0 : 1]; if (opts.blink && !["happy", "closed"].includes(k)) k = "closed";
    if (young) { g.save(); g.translate(cx + s * ex, ey); g.scale(1.2, 1.3); zeye(g, k === 'open' || k === 'lid' ? 'kid' : k, 0, 0, s, look, F.up || opts.up, o); if (o.lash && !['closed', 'happy'].includes(k)) { zline(g, [[s * 19, -4], [s * 28, -9]], 3.2); } g.restore(); }
    else if (o.eyeS) { g.save(); g.translate(cx + s * (ex + 1), ey); g.scale(o.eyeS, o.eyeS); zeye(g, k, 0, 0, s, look, F.up || opts.up, o); g.restore(); } else zeye(g, k, cx + s * ex, ey, s, look, F.up || opts.up, o);
    const [di, dout] = F.b[s < 0 ? 0 : 1], by = ey - (young ? 33 : o.eyeS ? 31 : 27);
    const a = [cx + s * 11, by + di], b = [cx + s * 47, by + dout + 2];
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
  if (opts.mask) ZGEAR.rim(g, cx, cy, o, opts);
  if (opts.reg) { ZGEAR.reg(g, cx, cy, o, opts, F); } else zmouth(g, opts.talk ? (opts.talk > 0.5 ? "talkB" : "talkA") : F.m, mx, my + (o.moustache ? 3 : 0), o);
  if (F.bags || opts.bags) for (const s of [-1, 1]) for (const d of [0, 7]) zline(g, qc([cx + s * 16, ey + 24 + d], [cx + s * 33, ey + 33 + d], [cx + s * 52, ey + 23 + d]), 2.6, 'rgba(70,40,80,0.6)');
  if (F.sweat && !opts.dry) { P(g, [[cx + 74, cy - 58], [cx + 64, cy - 38], [cx + 74, cy - 28], [cx + 84, cy - 38]]); fillLine(g, "#dff3fb", 3, ZI); }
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
    brow: o.brow ?? o.hair ?? "#1b1416", stubble: o.stubble, moustache: o.moustache, seed: o.seed || 0, kid: o.kid, teen: o.teen, lash: o.lash, acc: o.acc, eyeS: o.eyeS, wide: o.wide, jaw: o.jaw, wrinkles: o.wrinkles, stubbleC: o.stubbleC };
  const top = o.top ?? "#d9d4c7", pants = o.pants ?? "#34466b", shoes = o.shoes ?? "#2a1d18";
  const suit = o.outfit === "drysuit", Dm = zdims(o, pose), { BW, LLg, BH, bodyBot, bodyTop, hcy } = Dm, hcx = 0, kk = Dm.k;
  if (o.behind && ZBACK[o.behind]) { g.save(); if (headTilt) { g.translate(hcx, hcy + 90); g.rotate(headTilt * D2R); g.translate(-hcx, -(hcy + 90)); } ZBACK[o.behind](g, hcx, hcy, o, opts); g.restore(); }
  const b = { cx: 0, x0: -BW, x1: BW, y0: bodyTop, y1: bodyBot, w: 2 * BW, h: BH };
  const legC = suit ? top : pants;
  // legs: trouser tubes, hard shadow on the right one
  for (const s of [-1, 1]) {
    const ph = opts.walk == null ? 0 : Math.sin(2 * Math.PI * (opts.walk + (s > 0 ? 0.5 : 0))), up = Math.max(0, ph) * 30, sw = ph * 12 + (opts.kick ? opts.kick * s * 34 : 0), tk = opts.tuck || 0;
    const hx = s * (o.kid ? 23 : 30), fx = hx + s * (4 + tk * 34) + sw, fy = -12 - up - tk * LLg * 0.42;
    const path = qc([hx, bodyBot - 14], [hx + s * (6 + tk * 96) + sw * 0.5, bodyBot + LLg * (0.5 - tk * 0.16) - up * 0.3], [fx, fy], 10);
    const lw = o.kid ? 0.82 : 1; zline(g, path, 46 * lw, ZI); zline(g, path, 46 * lw - 11, s > 0 ? zshade(legC) : legC);
    if (o.socks) { const n = path.length, sp = path.slice(Math.floor(n * 0.62)); zline(g, sp, 46 * lw - 11, s > 0 ? zshade(o.socks) : o.socks); }
    ztick(g, hx + s * 4, bodyBot + LLg * 0.5, Math.PI * 0.62, 10, 2.4);
    if (o.fins && opts.fins !== false) { const a = s * 0.16 + sw * 0.012; g.save(); g.translate(fx, fy - 6); g.rotate(-a); zfill(g, [[-15, -12], [15, -12], [30, 96], [10, 88], [0, 98], [-10, 88], [-30, 96]], o.acc, 4.5); for (const k of [-1, 0, 1]) zline(g, [[k * 6, 10], [k * 14, 78]], 3, mulc(o.acc, 0.6)); zfill(g, sup(0, -2, 20, 17, 2.4, 2.4), '#3a4050', 4.5); g.restore(); } else zfill(g, sup(fx + s * 14, fy + 4, 27, 12, 2.4, 3), suit ? "#1b1d22" : shoes, 4.5);
  }
  // skirt (dresses): flares from the waist to below the knee, over the legs
  if (o.skirt) { const sc = o.skirt, sw = opts.walk == null ? 0 : 6 * Math.sin(2 * Math.PI * opts.walk);
    const sk = [[-BW + 6, bodyBot - 30], [BW - 6, bodyBot - 30], [BW + 26 + sw, bodyBot + 150 * (o.kid ? 0.6 : 1)], ...qc([BW + 26 + sw, bodyBot + 150 * (o.kid ? 0.6 : 1)], [0, bodyBot + 168 * (o.kid ? 0.6 : 1)], [-BW - 26 + sw, bodyBot + 150 * (o.kid ? 0.6 : 1)], 10)];
    zfill(g, sk, sc, ZINKW); clip(g, sk, () => { g.fillStyle = zshade(sc); P(g, [[BW * 0.3, bodyBot - 40], [BW + 60, bodyBot - 40], [BW + 60, bodyBot + 180], [BW * 0.5, bodyBot + 180]]); g.fill();
      if (o.print) for (let i = 0; i < 16; i++) ell(g, -BW - 10 + 180 * zrand(i * 3.1), bodyBot - 20 + 160 * zrand(i * 5.7), 6, 6, o.print, 0); });
    for (const k of [-0.5, 0, 0.5]) zline(g, [[k * BW * 0.8, bodyBot - 10], [k * (BW + 30), bodyBot + 150 * (o.kid ? 0.6 : 1)]], 2.4, mulc(sc, 0.62)); }
  // arms
  const front = new Set(["hold", "chin", "ear", "cheeks", "cross", "hug", "thumbUp", "torch"]);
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
    if (o.armBand) { const seg = path.slice(3, 6); zline(g, seg, aw - 1, ZI); zline(g, seg, aw - 9, o.armBand); }
    if (prop && PROPS[prop] && prop !== "pipe") PROPS[prop](g, h[0], h[1]);
    if (opts.armBruise) for (const [i, rr] of [[4, 11], [7, 13], [9, 9]]) { const q_ = path[i], q2 = path[i + 1]; g.save(); g.translate(q_[0], q_[1]); g.rotate(Math.atan2(q2[1] - q_[1], q2[0] - q_[0])); ell(g, 0, 0, rr * 1.15, Math.min(rr, 11), 'rgba(150,110,205,0.75)', 0); ell(g, 0, 0, rr * 0.55, 5, 'rgba(118,78,180,0.6)', 0); g.restore(); }
    const hR = opts.handR || 15; ell(g, h[0], h[1], hR, hR * 0.93, glove, 4);
    zline(g, qc([h[0] - s * 4, h[1] - 6], [h[0] + s * 12, h[1] - 12], [h[0] + s * 14, h[1] - 2], 6), 3);
    if (p === "wall") for (const dy of [-13, -4.5, 4, 12]) { zline(g, [[h[0], h[1] + dy * 0.5], [h[0] + s * 17, h[1] + dy * 1.5 - 4]], 11, ZI); zline(g, [[h[0], h[1] + dy * 0.5], [h[0] + s * 16, h[1] + dy * 1.5 - 4]], 6, glove); }
    if (p === "point" || p === "pointUp") { zline(g, [[h[0], h[1]], [h[0] + s * 26, h[1] - 3]], 11, ZI); zline(g, [[h[0], h[1]], [h[0] + s * 25, h[1] - 3]], 6, glove); }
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
  [[-1, L, propL], [1, R, propR]].forEach(([s, p, pr]) => { if ((front.has(pname(p)) || pr) && pname(p) !== "ear") drawArm(s, p, pr); });
  if (opts.front && ZFRONT[opts.front]) { ZFRONT[opts.front](g, 0, bodyTop + 104 * kk, o, opts, bodyTop); if (opts.frontHands !== false) for (const s of [-1, 1]) { const y = bodyTop + (opts.frontHandY ?? 128) * kk, x = s * (opts.frontHandX ?? 40); ell(g, x, y, 16, 15, skin, 4); zline(g, qc([x - s * 6, y - 5], [x - s * 1, y - 10], [x + s * 6, y - 7], 6), 2.6); } }
  // head
  g.save(); if (headTilt) { g.translate(hcx, hcy + 90); g.rotate(headTilt * D2R); g.translate(-hcx, -(hcy + 90)); }
  { const [hw, hh] = o.headS || [1, 1], sq = opts.squish || 0; g.translate(hcx, hcy + 90); g.scale(hw * (1 - sq), hh * (1 + sq * 0.6)); g.translate(-hcx, -(hcy + 90)); }
  const helm = o.hat === "divehelm";
  for (const s of [-1, 1]) { ell(g, hcx + s * 80, hcy + 8, 14, 20, skin, 4.2); zline(g, qc([hcx + s * 76, hcy - 2], [hcx + s * 86, hcy + 8], [hcx + s * 78, hcy + 18]), 2.4); }
  const hp = sup(hcx, hcy, 80, 94, 2.1, 3.1, 80);
  zfill(g, hp, skin, 0);
  clip(g, hp, () => { ell(g, hcx + 92, hcy + 16, 52, 120, skinSh, 0); ell(g, hcx, hcy + 104, 70, 14, skinSh, 0); });
  zfill(g, hp, null, ZINKW + 0.5);
  if (!helm && o.hairStyle && ZHAIR[o.hairStyle]) ZHAIR[o.hairStyle](g, hcx, hcy, o);
  if (!opts.back) zface(g, hcx, hcy, expr, look, fo, opts); else if (ZHAIR[o.hairStyle]) { const c = o.hair ?? '#888'; P(g, sup(hcx, hcy - 4, 84, 84, 2.1, 2.6, 60)); fillLine(g, c, ZINKW, ZI); for (let i = -4; i <= 4; i++) zline(g, qc([i * 16, hcy - 60], [i * 18, hcy], [i * 15, hcy + 60]), 2.4, mulc(c, 0.8)); }
  if (o.glasses) { const gc = o.glasses, R = o.glassR || [36, 31]; for (const sx of [-1, 1]) { P(g, sup(hcx + sx * 40, hcy - 6, R[0], R[1], 2.8, 2.8, 40)); g.fillStyle = 'rgba(225,240,250,0.16)'; g.fill(); g.lineWidth = 11; g.strokeStyle = ZI; g.stroke(); g.lineWidth = 4.6; g.strokeStyle = gc; g.stroke(); zline(g, [[hcx + sx * 40 - 20, hcy - 18], [hcx + sx * 40 - 10, hcy - 27]], 4, 'rgba(255,255,255,0.8)'); zline(g, [[hcx + sx * 76, hcy - 14], [hcx + sx * 84, hcy - 16]], 8, ZI); } zline(g, qc([hcx - 6, hcy - 10], [hcx, hcy - 16], [hcx + 6, hcy - 10]), 8, ZI); }
  if (o.hat && HATS[o.hat]) { const FIT = { hardhat: [30, 0.86], beanie: [6, 0.98], cap: [18, 1], divehelm: [-2, 1], fedora: [26, 0.92], straw: [30, 0.95], flatcap: [-14, 1.14], policecap: [4, 1], garrison: [6, 1], ladyhat: [6, 1], judgecap: [6, 1] }, [dy, sx] = FIT[o.hat] ?? [0, 1];
    g.save(); g.translate(hcx, hcy - dy); g.scale(sx * 0.86, 0.92); HATS[o.hat](g, 0, 0, o); g.restore(); }
  if (opts.headset) ZWEAR.headset(g, hcx, hcy, opts.headset);
  if (opts.frost) ZWEAR.frost(g, hcx, hcy, opts.frost);
  if (opts.onHead && ZFRONT[opts.onHead]) ZFRONT[opts.onHead](g, hcx, hcy - 118, o, opts);
  if (o.beard) { const bc = o.beard, t0 = hcy + 50; zfill(g, [...qc([hcx - 72, t0], [hcx - 80, t0 + 70], [hcx, t0 + 82]), ...qc([hcx, t0 + 82], [hcx + 80, t0 + 70], [hcx + 72, t0]), ...qc([hcx + 72, t0], [hcx + 30, t0 + 30], [hcx, t0 + 22]), ...qc([hcx, t0 + 22], [hcx - 30, t0 + 30], [hcx - 72, t0])], bc, 4.5);
    for (let i = 0; i < 22; i++) ztick(g, hcx - 60 + 120 * zrand(i * 2.7), t0 + 20 + 52 * zrand(i * 4.1), Math.PI * 0.5, 9, 2.2, mixc(bc, "#000000", 0.45)); zmouth(g, "flat", hcx, hcy + 58, fo); }
  g.restore();
  [[-1, L, propL], [1, R, propR]].forEach(([s, p, pr]) => { if (pname(p) === "ear") drawArm(s, p, pr); });
};
export const zrick = (g, o, opts = {}) => { const q = opts.squash || 0; if (!q) return zBody(g, o, opts); g.save(); g.scale(1 + q, 1 - q); zBody(g, o, opts); g.restore(); };
// ===================== Day 3 additions: girls' hair, farmer, held things, animals =====================
const zstrands = (g, list, col) => { for (const l of list) zline(g, qc(l[0], l[1], l[2], 8), 2.4, col); };
// Laura 1: honey-blonde, centre parting, two bunches with red ribbons (the bunches sit behind the head)
const ZWEAR = {
  headset: (g, cx, cy, k) => { const c = "#30343e"; zline(g, qc([cx - 92, cy - 6], [cx - 96, cy - 128], [cx, cy - 126], 14).concat(qc([cx, cy - 126], [cx + 96, cy - 128], [cx + 92, cy - 6], 14)), 17, ZI); zline(g, qc([cx - 92, cy - 6], [cx - 96, cy - 128], [cx, cy - 126], 14).concat(qc([cx, cy - 126], [cx + 96, cy - 128], [cx + 92, cy - 6], 14)), 9, "#5a606e");
    for (const s of [-1, 1]) { zfill(g, sup(cx + s * 92, cy + 6, 19, 32, 2.6, 2.6), c); zline(g, [[cx + s * 88, cy - 12], [cx + s * 88, cy + 20]], 4, "#6a7080"); }
    zline(g, qc([cx - 92, cy + 32], [cx - 84, cy + 84], [cx - 44, cy + 86]), 9, ZI); zline(g, qc([cx - 92, cy + 32], [cx - 84, cy + 84], [cx - 44, cy + 86]), 4.4, "#6a7080"); zfill(g, sup(cx - 42, cy + 85, 13, 9, 2.4, 2.4), c, 3.4); },
  lifevest: (g, b, o) => { const k = b.h / 212, c = "#ffc81e"; for (const s of [-1, 1]) { zfill(g, [...qc([s * 12, b.y0 + 6], [s * 26, b.y0 - 26], [s * 50, b.y0 - 6]), ...qc([s * 50, b.y0 - 6], [s * 60, b.y0 + 70 * k], [s * 56, b.y0 + 140 * k]), ...qc([s * 56, b.y0 + 140 * k], [s * 30, b.y0 + 154 * k], [s * 6, b.y0 + 142 * k]), ...qc([s * 6, b.y0 + 142 * k], [s * 14, b.y0 + 60 * k], [s * 12, b.y0 + 6])], c, 4.6); zline(g, qc([s * 42, b.y0 + 14], [s * 50, b.y0 + 70 * k], [s * 47, b.y0 + 124 * k]), 4, "rgba(255,255,255,0.7)"); }
    zline(g, [[b.x0 + 2, b.y0 + 116 * k], [b.x1 - 2, b.y0 + 116 * k]], 15, ZI); zline(g, [[b.x0 + 2, b.y0 + 116 * k], [b.x1 - 2, b.y0 + 116 * k]], 8, "#3a3e48"); zfill(g, sup(0, b.y0 + 116 * k, 13, 11, 3, 3), "#e8ecef", 3.4); },
  wrap: (g, b, o, c) => { zfill(g, [...qc([-30, b.y0 - 10], [-92, b.y0 - 8], [b.x0 - 34, b.y0 + 90]), ...qc([b.x0 - 34, b.y0 + 90], [b.x0 - 36, b.y1 - 30], [b.x0 - 20, b.y1 + 34]), ...qc([b.x0 - 20, b.y1 + 34], [0, b.y1 + 58], [b.x1 + 20, b.y1 + 34]), ...qc([b.x1 + 20, b.y1 + 34], [b.x1 + 36, b.y1 - 30], [b.x1 + 34, b.y0 + 90]), ...qc([b.x1 + 34, b.y0 + 90], [92, b.y0 - 8], [30, b.y0 - 10]), ...qc([30, b.y0 - 10], [0, b.y0 + 34], [-30, b.y0 - 10])], c); const d = mulc(c, 0.68);
    zfill(g, [...qc([-34, b.y0 - 10], [-14, b.y0 + 90], [-4, b.y1 + 44]), ...qc([-4, b.y1 + 44], [24, b.y0 + 90], [34, b.y0 - 10]), ...qc([34, b.y0 - 10], [0, b.y0 + 28], [-34, b.y0 - 10])], mulc(c, 0.86), 4); for (const s of [-1, 1]) { zline(g, qc([s * 66, b.y0 + 24], [s * 78, b.y0 + 110], [s * 62, b.y1 + 20]), 3, d); zline(g, qc([s * 90, b.y0 + 60], [s * 98, b.y0 + 130], [s * 88, b.y1]), 3, d); }
    for (const s of [-1, 1]) { ell(g, s * 17, b.y0 + 78, 14, 13, o.skin, 4); zline(g, qc([s * 11, b.y0 + 73], [s * 16, b.y0 + 68], [s * 23, b.y0 + 71]), 2.6); } },
  frost: (g, cx, cy, k) => { g.globalAlpha = 0.5 * k; ell(g, cx, cy + 34, 26, 15, "#7fb4ee", 0); for (const s of [-1, 1]) ell(g, cx + s * 80, cy + 8, 12, 17, "#7fb4ee", 0); g.globalAlpha = 1; for (const [x, l] of [[-54, 15], [-38, 22], [-20, 13], [24, 18], [42, 24], [58, 14]]) { P(g, [[cx + x - 5, cy - 43], [cx + x + 5, cy - 43], [cx + x, cy - 43 + l * k]]); fillLine(g, "#e6f6ff", 2.4, ZI); } },
};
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

// ===================== Day 5 additions: dive gear, salt-and-pepper hair, toon shark, leaf =====================
const maskPts = (cx, cy) => [...qc([cx - 74, cy - 34], [cx - 74, cy - 57], [cx - 44, cy - 58], 6), ...qc([cx - 44, cy - 58], [cx, cy - 63], [cx + 44, cy - 58], 8), ...qc([cx + 44, cy - 58], [cx + 74, cy - 57], [cx + 74, cy - 34], 6), ...qc([cx + 74, cy - 34], [cx + 75, cy + 20], [cx + 46, cy + 24], 8), ...qc([cx + 46, cy + 24], [cx + 32, cy + 25], [cx + 30, cy + 40], 6), ...qc([cx + 30, cy + 40], [cx + 2, cy + 54], [cx - 28, cy + 40], 8), ...qc([cx - 28, cy + 40], [cx - 32, cy + 25], [cx - 46, cy + 24], 6), ...qc([cx - 46, cy + 24], [cx - 75, cy + 20], [cx - 74, cy - 34], 8)];
const ZGEAR = {
  lens: (g, cx, cy) => { P(g, maskPts(cx, cy)); g.fillStyle = 'rgba(205,240,250,0.34)'; g.fill(); },
  rim: (g, cx, cy, o) => { for (const s of [-1, 1]) { P(g, [[cx + s * 70, cy - 32], [cx + s * 88, cy - 28], [cx + s * 88, cy - 4], [cx + s * 72, cy - 2]]); fillLine(g, '#3a4050', 4, ZI); }
    const p = maskPts(cx, cy), cl = [...p, p[0], p[1]]; zline(g, cl, 17, ZI); zline(g, cl, 9.5, o.acc); zline(g, p.slice(2, 14), 3, 'rgba(255,255,255,0.7)');
    zline(g, [[cx - 62, cy - 12], [cx - 46, cy - 46]], 5, 'rgba(255,255,255,0.75)'); zline(g, [[cx + 56, cy + 8], [cx + 63, cy - 8]], 4.5, 'rgba(255,255,255,0.7)'); },
  maskUp: (g, cx, cy, o) => { g.save(); g.translate(cx, cy - 76); g.scale(0.92, 0.62); const p = maskPts(0, 0); P(g, p); g.fillStyle = 'rgba(190,232,245,0.92)'; g.fill(); const cl = [...p, p[0], p[1]]; zline(g, cl, 17, ZI); zline(g, cl, 9.5, o.acc); zline(g, [[-54, -10], [-40, -42]], 6, '#fff'); g.restore(); },
  reg: (g, cx, cy, o, opts, F) => { const mx = cx + 1, my = cy + 69, m = F.m;
    const up = ['smile', 'grin', 'laugh', 'smirk'].includes(m) ? -1 : ['frown', 'wobble', 'shout', 'o'].includes(m) ? 1 : 0; for (const s of [-1, 1]) zline(g, qc([mx + s * 24, my - 6], [mx + s * 34, my - 5 + up * 1], [mx + s * 40, my - 5 + up * 9]), 4);
    const h = qc([mx + 22, my + 6], [cx + 108, cy + 74], [cx + 92, cy + 168], 16); zline(g, h, 17, ZI); zline(g, h, 9, '#5a6272');
    zfill(g, [[mx - 32, my + 6], [mx - 20, my - 2], [mx + 20, my - 2], [mx + 32, my + 6], [mx + 28, my + 17], [mx - 28, my + 17]], '#2a2e38', 4);
    zfill(g, sup(mx, my + 2, 22, 18, 2.3, 2.3, 30), '#4a5160', 4.4); ell(g, mx, my + 1, 12.5, 10.5, o.acc, 3.4); ell(g, mx - 4, my - 3, 3, 2.2, 'rgba(255,255,255,0.85)', 0); },
};
ZBACK.tank = (g, cx, cy, o) => { const y0 = cy + 40, x = cx + 34; zfill(g, sup(x, y0 + 116, 44, 140, 3.2, 3.2, 40), '#f2c81e'); zline(g, [[x - 26, y0 + 20], [x - 26, y0 + 200]], 6, 'rgba(255,255,255,0.65)'); zfill(g, [[x - 12, y0 - 42], [x + 12, y0 - 42], [x + 12, y0 - 18], [x - 12, y0 - 18]], '#8a94a2', 4.4); zfill(g, sup(x + 20, y0 - 34, 12, 9, 2.4, 2.4), '#3a4050', 4); };
ZHAIR.salt = (g, cx, cy, o) => { const c = o.hair;
  for (const s of [-1, 1]) zfill(g, [[cx + s * 70, cy - 52], [cx + s * 86, cy - 44], [cx + s * 88, cy + 2], [cx + s * 78, cy + 16], [cx + s * 74, cy - 14]], mulc(c, 0.84), 4.2);
  const top = [[cx - 84, cy - 34], [cx - 92, cy - 72], [cx - 76, cy - 84], [cx - 74, cy - 108], [cx - 48, cy - 104], [cx - 34, cy - 126], [cx - 10, cy - 112], [cx + 14, cy - 128], [cx + 30, cy - 110], [cx + 58, cy - 112], [cx + 66, cy - 88], [cx + 90, cy - 76], [cx + 84, cy - 34], ...qc([cx + 78, cy - 52], [cx + 58, cy - 74], [cx + 30, cy - 66], 6), ...qc([cx + 30, cy - 66], [cx, cy - 74], [cx - 24, cy - 65], 6), ...qc([cx - 24, cy - 65], [cx - 60, cy - 74], [cx - 78, cy - 52], 6)];
  zfill(g, top, c); zstrands(g, [[[cx - 62, cy - 74], [cx - 62, cy - 90], [cx - 52, cy - 98]], [[cx - 30, cy - 76], [cx - 28, cy - 98], [cx - 14, cy - 106]], [[cx + 8, cy - 78], [cx + 14, cy - 100], [cx + 26, cy - 104]], [[cx + 44, cy - 78], [cx + 50, cy - 92], [cx + 60, cy - 96]]], mulc(c, 0.66)); zstrands(g, [[[cx - 48, cy - 82], [cx - 42, cy - 98], [cx - 32, cy - 108]], [[cx - 8, cy - 84], [cx - 2, cy - 102], [cx + 10, cy - 112]]], 'rgba(255,255,255,0.75)'); };
ZFRONT.leaf = (g, x, y) => { y -= 4; for (const [r, l, c] of [[-0.75, 92, '#4aa83a'], [0.55, 104, '#6cc848']]) { g.save(); g.translate(x + 4, y + 8); g.rotate(r); zfill(g, [...qc([0, 6], [-34, -l * 0.5], [0, -l]), ...qc([0, -l], [34, -l * 0.5], [0, 6])], c, 4.4); zline(g, [[0, 2], [0, -l + 12]], 3, mulc(c, 0.6)); for (let i = 1; i < 5; i++) for (const s of [-1, 1]) zline(g, [[0, -i * l / 6], [s * 13, -i * l / 6 - 12]], 2.4, mulc(c, 0.6)); g.restore(); } };
// the shark in his head: a silly cartoon great white, seen from the front. Origin = bottom centre, about 440 x 420 units
export const zshark = (g, o = {}) => { const c = '#6c86a4', w = '#eef4f8', j = o.open ?? 1, l = (o.look || 0) * 6;
  g.save(); g.translate(0, -230); zfill(g, [...qc([-14, -150], [4, -246], [52, -270]), ...qc([52, -270], [38, -200], [58, -140])], c);
  for (const s of [-1, 1]) zfill(g, [...qc([s * 130, 40], [s * 230, 60], [s * 262, 150]), ...qc([s * 262, 150], [s * 190, 120], [s * 110, 120])], mulc(c, 0.88));
  const bd = sup(0, 0, 168, 176, 2.1, 2.3, 80); zfill(g, bd, c); clip(g, bd, () => { ell(g, 0, 130, 176, 138, w, 0); ell(g, 150, 20, 60, 200, 'rgba(28,44,120,0.25)', 0); }); zfill(g, bd, null);
  const mt = [...qc([-126, 22], [0, -26], [126, 22]), ...qc([126, 22], [96, 60 + 86 * j], [0, 66 + 92 * j]), ...qc([0, 66 + 92 * j], [-96, 60 + 86 * j], [-126, 22])]; zfill(g, mt, '#7a1c30');
  clip(g, mt, () => { ell(g, 0, 90 + 80 * j, 70, 44, '#e0687a', 0); for (let i = -5; i <= 5; i++) { const x = i * 23, y = -6 + Math.abs(i) * 4.4; P(g, [[x - 13, y - 14], [x + 13, y - 14], [x, y + 30]]); fillLine(g, '#fff', 3.6, ZI); const y2 = 66 + 92 * j - Math.abs(i) * (5 + 8 * j) * Math.abs(i) / 4; P(g, [[x - 11, y2 + 12], [x + 11, y2 + 12], [x, y2 - 26]]); fillLine(g, '#fff', 3.6, ZI); } }); zfill(g, mt, null);
  for (const s of [-1, 1]) { ell(g, s * 74, -64, 27, 27, '#fff', 4.6); ell(g, s * 74 + l - s * 7, -60, 9, 9, ZI, 0); zline(g, [[s * 34, -84], [s * 108, -112]], 13, ZI); ell(g, s * 20, -32, 5, 4, ZI, 0); for (const k of [0, 1, 2]) zline(g, qc([s * (138 + k * 3), 40 + k * 20], [s * (130 + k * 2), 52 + k * 20], [s * (136 + k * 2), 66 + k * 20]), 3.4); } g.restore(); };
// thought bubble cloud (white), origin = centre
export const zcloud = (g, rx_, ry) => { const n = 13, pts = []; for (let i = 0; i < n; i++) { const a0 = i / n * 6.283, a1 = (i + 1) / n * 6.283, p = (a, k) => [Math.cos(a) * rx_ * k, Math.sin(a) * ry * k]; pts.push(...qc(p(a0, 1), p((a0 + a1) / 2, 1.32), p(a1, 1), 7)); } zfill(g, pts, '#fdfbff', 6); };

// ===================== Day 6 additions: hair, held things, ship windows =====================
ZHAIR.captain = (g, cx, cy, o) => { const c = o.hair;
  for (const s of [-1, 1]) zfill(g, [[cx + s * 74, cy - 44], [cx + s * 88, cy - 30], [cx + s * 86, cy + 16], [cx + s * 74, cy + 12], [cx + s * 70, cy - 20]], mulc(c, 0.86), 4);
  zfill(g, [...qc([cx - 84, cy - 22], [cx - 96, cy - 104], [cx - 24, cy - 112], 12), ...qc([cx - 24, cy - 112], [cx + 92, cy - 122], [cx + 84, cy - 22], 14), ...qc([cx + 84, cy - 22], [cx + 72, cy - 56], [cx + 46, cy - 72], 8), ...qc([cx + 46, cy - 72], [cx + 6, cy - 88], [cx - 36, cy - 64], 10), ...qc([cx - 36, cy - 64], [cx - 64, cy - 62], [cx - 84, cy - 22], 8)], c);
  zstrands(g, [[[cx - 38, cy - 74], [cx - 14, cy - 104], [cx + 40, cy - 100]], [[cx - 22, cy - 80], [cx + 12, cy - 100], [cx + 62, cy - 78]], [[cx - 46, cy - 72], [cx - 66, cy - 80], [cx - 76, cy - 44]], [[cx - 30, cy - 90], [cx + 10, cy - 114], [cx + 66, cy - 94]]], mulc(c, 0.68)); zline(g, qc([cx - 10, cy - 100], [cx + 30, cy - 110], [cx + 56, cy - 94]), 4, "rgba(255,255,255,0.8)"); };
ZHAIR.sides = (g, cx, cy, o) => { const c = o.hair; for (const s of [-1, 1]) zfill(g, [...qc([cx + s * 66, cy - 60], [cx + s * 100, cy - 60], [cx + s * 94, cy + 14]), [cx + s * 78, cy + 16], [cx + s * 74, cy - 24]], c, 4.4); zline(g, qc([cx - 34, cy - 80], [cx - 10, cy - 88], [cx + 14, cy - 84]), 4, "rgba(255,255,255,0.6)"); };

// flat-top (Jack), short round curls are ZHAIR.curly
ZHAIR.flat = (g, cx, cy, o) => { const c = o.hair; for (const s of [-1, 1]) zfill(g, [[cx + s * 68, cy - 56], [cx + s * 87, cy - 52], [cx + s * 86, cy + 12], [cx + s * 75, cy + 8], [cx + s * 72, cy - 24]], mulc(c, 0.8), 4.2);
  const p = [[cx - 86, cy - 40], [cx - 92, cy - 88], [cx - 82, cy - 108]]; for (let i = 0; i <= 10; i++) p.push([cx - 76 + i * 15.2, cy - (i % 2 ? 119 : 110)]); p.push([cx + 84, cy - 106], [cx + 92, cy - 88], [cx + 86, cy - 40], ...qc([cx + 76, cy - 58], [cx, cy - 78], [cx - 76, cy - 58], 12)); zfill(g, p, c); for (let i = -4; i <= 4; i++) zline(g, [[cx + i * 17, cy - 104], [cx + i * 16, cy - 86]], 3, mulc(c, 2.0)); zline(g, [[cx - 70, cy - 96], [cx + 30, cy - 100]], 4, 'rgba(255,255,255,0.5)'); };
ZHAIR.afro = (g, cx, cy, o) => { const c = o.hair; for (let i = 0; i <= 17; i++) { const a = Math.PI * (0.9 + 1.2 * i / 17), r = 106 + 6 * zrand(i); ell(g, cx + Math.cos(a) * r, cy - 22 + Math.sin(a) * r, 24, 23, c, 4); } zfill(g, [...qc([cx - 92, cy - 10], [cx - 116, cy - 138], [cx, cy - 136], 14), ...qc([cx, cy - 136], [cx + 116, cy - 138], [cx + 92, cy - 10], 14), ...qc([cx + 92, cy - 10], [cx + 66, cy - 58], [cx, cy - 62], 10), ...qc([cx, cy - 62], [cx - 66, cy - 58], [cx - 92, cy - 10], 10)], c, 0); zline(g, qc([cx - 78, cy - 26], [cx - 58, cy - 60], [cx, cy - 62], 10).concat(qc([cx, cy - 62], [cx + 58, cy - 60], [cx + 78, cy - 26], 10)), 4.4);
  for (let i = 0; i < 16; i++) { const a = Math.PI * (1.08 + 0.84 * zrand(i * 2.1)), r = 74 + 36 * zrand(i * 5.3); ztick(g, cx + Math.cos(a) * r, cy - 22 + Math.sin(a) * r, a + 1.2, 8, 2.8, 'rgba(255,255,255,0.4)'); } };
ZHAIR.sidep = (g, cx, cy, o) => { ZHAIR.captain(g, cx, cy, o); for (const s of [-1, 1]) zfill(g, [[cx + s * 74, cy - 6], [cx + s * 88, cy - 6], [cx + s * 86, cy + 40], [cx + s * 66, cy + 46]], mulc(o.hair, 0.9), 4); };

// ---------- held things. x = 0, y = bodyTop + 104 k, T = bodyTop ----------
// the square filter: a chunky metal box with a grille, seen slightly from above. origin = centre of the front face
export const zfilter = (g, x, y, w = 78, h = 62, rot = 0) => { g.save(); g.translate(x, y); g.rotate(rot); const d = 34, c = '#e9e4d4';
  zfill(g, [[-w, -h], [w, -h], [w - 16, -h - d], [-w + 16, -h - d]], '#fffaf0'); for (let i = -2; i <= 2; i++) zline(g, [[i * 25, -h - 5], [i * 21, -h - d + 5]], 7, '#6e7684');
  zfill(g, [[-w, -h], [w, -h], [w, h], [-w, h]], c); g.fillStyle = 'rgba(28,44,120,0.22)'; g.fillRect(w * 0.5, -h, w * 0.5, h * 2);
  zfill(g, [[-w + 16, -h + 15], [w - 16, -h + 15], [w - 16, h - 15], [-w + 16, h - 15]], '#4b5262', 4.4); for (let i = 1; i < 6; i++) zline(g, [[-w + 16 + i * (w - 16) / 3, -h + 17], [-w + 16 + i * (w - 16) / 3, h - 17]], 5, '#c9ced6'); for (let i = 1; i < 4; i++) zline(g, [[-w + 18, -h + 15 + i * (h - 15) / 2], [w - 18, -h + 15 + i * (h - 15) / 2]], 5, '#c9ced6');
  for (const s of [-1, 1]) for (const t of [-1, 1]) ell(g, s * (w - 8), t * (h - 7), 4.4, 4.4, '#ff8a2a', 2.4); zline(g, [[-w + 6, h - 24], [-w + 6, -h + 18]], 4, 'rgba(255,255,255,0.8)'); g.restore(); };
// the round socket: a drum with a big round hole
export const zsocket = (g, x, y, lit = 0) => { zfill(g, [[x - 104, y], [x + 104, y], [x + 96, y + 190], [x - 96, y + 190]], '#8fa0b4'); g.fillStyle = 'rgba(20,30,80,0.25)'; P(g, [[x + 40, y], [x + 103, y], [x + 95, y + 188], [x + 36, y + 188]]); g.fill(); for (const k of [70, 120]) zline(g, qc([x - 101, y + k], [x, y + k + 26], [x + 101, y + k]), 5);
  zfill(g, sup(x, y, 106, 56, 2, 2, 60), '#d9e2ea', 6); zfill(g, sup(x, y + 2, 82, 41, 2, 2, 60), '#131722', 5); P(g, sup(x, y + 12, 66, 26, 2, 2, 50)); g.fillStyle = '#28304a'; g.fill(); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283 + 0.3; ell(g, x + Math.cos(a) * 94, y + Math.sin(a) * 48.5, 4.6, 3.6, '#6e7a8c', 2.4); } zline(g, qc([x - 92, y - 16], [x - 64, y - 42], [x - 22, y - 50]), 5, '#fff'); };
export const ztape = (g, x, y, s = 1, rot = 0) => { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); zfill(g, sup(9, 5, 60, 60, 2, 2, 60), '#5d646f', 5.5); zfill(g, sup(0, 0, 60, 60, 2, 2, 60), '#aab2bd', 5.5); for (const r of [52, 45, 38]) { g.beginPath(); g.arc(0, 0, r, 0, 7); g.lineWidth = 2; g.strokeStyle = 'rgba(60,66,80,0.65)'; g.stroke(); } zfill(g, sup(0, 0, 33, 33, 2, 2, 50), '#c69a62', 5); zfill(g, sup(0, 0, 25, 25, 2, 2, 50), '#2a2430', 4); g.beginPath(); g.arc(0, 0, 48, 3.5, 4.5); g.lineWidth = 6; g.strokeStyle = 'rgba(255,255,255,0.9)'; g.stroke(); zfill(g, [[52, 20], [60, -4], [96, 4], [90, 12], [97, 20], [89, 28]], '#bcc4ce', 4.4); g.restore(); };
const strip = (g, a, b, w = 21) => { zline(g, [a, b], w + 7, ZI); zline(g, [a, b], w, '#b4bcc7'); zline(g, [[a[0], a[1] - 4], [b[0], b[1] - 4]], 3, 'rgba(255,255,255,0.7)'); };
const zhose = (g, p, w = 26) => { zline(g, p, w, ZI); zline(g, p, w - 9, '#7d8ba0'); for (let i = 1; i < p.length - 1; i++) { const dx = p[i + 1][0] - p[i - 1][0], dy = p[i + 1][1] - p[i - 1][1], n = Math.hypot(dx, dy) || 1, u = [-dy / n * (w / 2 - 4), dx / n * (w / 2 - 4)]; zline(g, [[p[i][0] - u[0], p[i][1] - u[1]], [p[i][0] + u[0], p[i][1] + u[1]]], 3.4, '#3c4658'); } };
// the finished adapter: square box + bag + cardboard + tape + hose. k 0..1 = tape going on
export const zadapter = (g, x, y, k = 1, s = 1) => { g.save(); g.translate(x, y); g.scale(s, s); zhose(g, [...qc([60, -40], [140, -96], [158, -10], 12), ...qc([158, -10], [170, 70], [112, 92], 12)], 30); zfilter(g, 0, 0, 78, 58);
  P(g, [...qc([-90, -58], [-60, -108], [0, -98]), ...qc([0, -98], [66, -110], [92, -58]), [96, 20], ...qc([96, 20], [40, 44], [0, 30]), ...qc([0, 30], [-50, 46], [-96, 18])]); g.fillStyle = 'rgba(205,236,248,0.62)'; g.fill(); g.lineWidth = 4.5; g.strokeStyle = ZI; g.stroke(); zline(g, qc([-70, -52], [-56, -84], [-22, -88]), 6, '#fff'); zline(g, qc([-60, 10], [-40, -20], [-52, -44]), 3.4, 'rgba(255,255,255,0.9)');
  zfill(g, [[-60, -34], [52, -40], [56, 4], [-58, 10]], '#c99a62', 4.6); for (let i = 0; i < 6; i++) zline(g, [[-50 + i * 19, -31 - i], [-49 + i * 19, 5 - i]], 2.4, '#9c7040');
  const st = [[[-92, -62], [88, 34]], [[90, -62], [-88, 38]], [[-94, 44], [94, 40]]]; st.forEach(([a, b], i) => { const u = Math.min(1, Math.max(0, k * 3 - i)); if (u > 0.03) strip(g, a, [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]); }); g.restore(); };
ZFRONT.filter = (g, x, y, o, opts) => zfilter(g, x + (opts.fx || 0), y + (opts.fy || 0), 78, 62, opts.fr || 0);
ZFRONT.fit = (g, x, y, o, opts, T) => { zsocket(g, x, T + 236); zfilter(g, x + (opts.fx || 0), T + 92 + (opts.fy || 0), 88, 62, opts.fr || 0); if (opts.bonk) for (const [s, a] of [[-1, 0.5], [-1, 0], [-1, -0.5], [1, 0.5], [1, 0], [1, -0.5]]) { const X = x + s * 124, Y = T + 190; zline(g, [[X + s * 8, Y - a * 30], [X + s * (34 + 16 * opts.bonk), Y - a * 90]], 13, ZI); zline(g, [[X + s * 8, Y - a * 30], [X + s * (34 + 16 * opts.bonk), Y - a * 90]], 6, '#ffd23a'); } };
ZFRONT.adapter = (g, x, y, o, opts) => { zadapter(g, x, y + (opts.fy || 0), opts.tk ?? 1, 1); };
ZFRONT.tape = (g, x, y, o, opts) => ztape(g, x + (opts.fx || 0), y + (opts.fy || 0), opts.ts || 1.5, opts.fr || 0);
ZFRONT.bag = (g, x, y, o, opts) => { const w = opts.sw || 0; P(g, [...qc([-70, y - 74], [0, y - 62], [70, y - 74]), ...qc([70, y - 74], [104 + w * 8, y + 20], [84 + w * 10, y + 96]), ...qc([84 + w * 10, y + 96], [0 + w * 12, y + 118], [-84 + w * 10, y + 96]), ...qc([-84 + w * 10, y + 96], [-104 + w * 8, y + 20], [-70, y - 74])]); g.fillStyle = 'rgba(196,234,250,0.72)'; g.fill(); g.lineWidth = 6; g.strokeStyle = ZI; g.stroke(); zline(g, qc([-60, y - 50], [-78, y + 20], [-62, y + 74]), 9, '#fff'); zline(g, qc([40, y - 50], [30, y - 10], [48, y + 30]), 5, 'rgba(255,255,255,0.9)'); zline(g, qc([-10, y + 90], [0, y + 40], [-16, y - 10]), 4, 'rgba(80,130,170,0.5)'); zline(g, qc([20, y + 96], [40, y + 60], [26, y + 20]), 4, 'rgba(80,130,170,0.5)'); };
ZFRONT.board = (g, x, y, o, opts) => { g.save(); g.translate(0, y + 10); g.rotate(opts.fr || 0); zfill(g, [[-118, -66], [116, -72], [120, 92], [-116, 96]], '#cf9f66'); for (let i = 0; i < 9; i++) zline(g, [[-104 + i * 26, -58], [-104 + i * 26, 86]], 3, '#a87a44'); zfill(g, [[70, -71], [116, -72], [117, -30]], '#e8c08a', 4.4); zline(g, [[-108, -56], [-20, -59]], 5, 'rgba(255,240,210,0.8)'); g.restore(); };
ZFRONT.hose = (g, x, y, o, opts) => { const w = (opts.sw || 0) * 10; zhose(g, [...qc([-100 + w, y + 110], [-150 + w, y - 20], [-60, y - 26], 12), ...qc([-60, y - 26], [40, y - 30], [40, y + 50], 12), ...qc([40, y + 50], [30, y + 110], [-20, y + 70], 10), ...qc([-20, y + 70], [-60, y + 10], [60, y - 20], 12), ...qc([60, y - 20], [150, y - 30], [128 + w, y + 100], 12)], 34); for (const X of [-100 + w, 128 + w]) zfill(g, sup(X, y + 112, 22, 15, 2.6, 2.6), '#e2453a', 4.6); };
ZFRONT.crate = (g, x, y, o, opts) => { g.save(); g.translate(0, y + 20 + (opts.fy || 0)); g.rotate(opts.fr || 0); const c = '#d8a868'; if (!opts.empty) { zhose(g, qc([-60, -50], [-20, -130], [30, -50], 10), 24); ztape(g, 54, -62, 0.7); P(g, [...qc([-96, -48], [-80, -104], [-34, -48])]); fillLine(g, 'rgba(200,236,250,0.9)', 4.6, ZI); }
  zfill(g, [[-108, -52], [108, -52], [98, 80], [-98, 80]], c); zfill(g, [[-108, -52], [108, -52], [104, -30], [-104, -30]], mulc(c, 0.82), 4); zfill(g, [[-40, 0], [40, 0], [40, 22], [-40, 22]], '#4a3020', 4.4); for (const s of [-1, 1]) zfill(g, [[s * 108, -52], [s * 134, -84], [s * 128, -30], [s * 105, -28]], mulc(c, 1.1), 4.6); g.restore(); };
PROPS.food = (g, x, y) => { zfill(g, sup(x, y - 16, 27, 33, 3, 3), '#8fd3e8', 4.6); zfill(g, sup(x, y - 12, 17, 15, 2, 2), '#f0a848', 3); zfill(g, [[x - 5, y - 50], [x + 5, y - 50], [x + 5, y - 68], [x - 5, y - 68]], '#fff', 3.4); };
PROPS.clip = (g, x, y) => { zfill(g, [[x - 34, y - 60], [x + 34, y - 60], [x + 34, y + 30], [x - 34, y + 30]], '#a8743c', 4.6); zfill(g, [[x - 27, y - 50], [x + 27, y - 50], [x + 27, y + 22], [x - 27, y + 22]], '#fdf8ea', 3); for (let i = 0; i < 4; i++) zline(g, [[x - 18, y - 36 + i * 14], [x + 18, y - 36 + i * 14]], 3, '#8a94a4'); };

// ---------- ship windows: the people behind the glass are painted into the window itself. L = [[cast, opts, x, y], ...], canvas 600 x 1000, centre 300,500 ----------
export const zport = (g, kind, L, W = {}) => { const shapes = kind === 'three' ? [sup(300, 500, 276, 152, 3.2, 3.2, 70)] : kind === 'one' ? [sup(300, 500, 236, 236, 2.2, 2.2, 80)] : [-1, 1].map((s) => { const X = 300 + s * 150; return [[X - s * 122, 660], ...qc([X - s * 126, 390], [X - s * 126, 362], [X - s * 98, 360], 6), ...qc([X + s * 100, 356], [X + s * 134, 356], [X + s * 130, 392], 8), ...qc([X + s * 116, 520], [X + s * 104, 566], [X + s * 60, 594], 8), ...qc([X - s * 86, 672], [X - s * 120, 688], [X - s * 122, 660], 8)]; });
  shapes.forEach((sh, i) => { zfill(g, sh, W.rim || '#8b97a8', kind === 'lm' ? 46 : 58); g.lineWidth = kind === 'lm' ? 34 : 46; g.strokeStyle = W.rim || '#c3ccd8'; P(g, [...sh, sh[0], sh[1]]); g.stroke(); g.save(); P(g, sh); g.clip(); g.fillStyle = W.bg || '#2a3350'; g.fillRect(0, 0, 600, 1000); if (W.lamp) { const G = g.createRadialGradient(300, 420, 20, 300, 460, 330); G.addColorStop(0, W.lamp); G.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = G; g.fillRect(0, 0, 600, 1000); }
    for (const [o, op, x, y, s, ro] of L) { g.save(); g.translate(x, y); if (ro) g.rotate(ro); g.scale(s, s); g.translate(0, -(zdims(o, op.pose).hcy)); zrick(g, o, op); g.restore(); }
    if (W.wash) { g.fillStyle = W.wash; g.fillRect(0, 0, 600, 1000); } g.fillStyle = 'rgba(255,255,255,0.2)'; const X0 = kind === 'lm' ? 60 + i * 290 : 90; P(g, [[X0, 760], [X0 + 200, 240], [X0 + 236, 240], [X0 + 36, 760]]); g.fill(); P(g, [[X0 + 60, 760], [X0 + 260, 240], [X0 + 272, 240], [X0 + 72, 760]]); g.fill();
    if (W.ice) { g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = 26; P(g, [...sh, sh[0], sh[1]]); g.stroke(); } g.restore(); zfill(g, sh, null, 7);
    if (kind !== 'lm') { const n = kind === 'one' ? 12 : 16; for (let k = 0; k < n; k++) { const p = sh[Math.floor(k / n * sh.length)], dx = p[0] - 300, dy = p[1] - 500, m = Math.hypot(dx, dy); ell(g, p[0] + dx / m * 15, p[1] + dy / m * 15, 5.5, 5.5, '#6e7a8c', 2.6); } } }); };
