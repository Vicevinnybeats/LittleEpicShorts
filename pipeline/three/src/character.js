// 2.5D cut-out character: separate drawn layers (legs, torso, arms, head, ears, hair, features, eyes) at small
// depth offsets, so the camera sees real parallax between them. Front and back layers, walk cycle,
// head turn / look-up, expressions. Tsutomu: 29, clean-shaven (no stubble lines anywhere near mouth or chin).
import * as THREE from 'three';
import { PAL, rng, fillInk, line, hatch, blob, ellipsePts } from './draw.js';
import { part } from './layer.js';

const LW = 0.0055; // ink line width in metres (body)

function group(x = 0, y = 0, z = 0) { const g = new THREE.Group(); g.position.set(x, y, z); return g; }

function drawLeg(side) {
  return (g) => {
    const r = rng(side > 0 ? 11 : 12);
    fillInk(g, [[-0.075, 0.02], [0.075, 0.02], [0.068, -0.35], [0.058, -0.72], [-0.058, -0.72], [-0.066, -0.35]], PAL.trousers, LW, { r, jitter: 0.003 });
    g.save(); shapeClip(g, [[-0.075, 0.02], [0.075, 0.02], [0.058, -0.72], [-0.058, -0.72]]);
    hatch(g, 0.0, -0.7, 0.08, 0.0, { angle: -1.2, gap: 0.012, lw: 0.002, alpha: 0.35, r });
    g.restore();
    line(g, [[side * 0.01, -0.05], [side * 0.012, -0.4], [side * 0.008, -0.7]], 0.0025, PAL.trousersShade, r);
    // shoe, seen from the front: a rounded toe block
    fillInk(g, [[-0.07, -0.70], [0.07, -0.70], [0.08, -0.76], [0.06, -0.80], [-0.06, -0.80], [-0.08, -0.76]], PAL.leatherShade, LW, { r });
    blob(g, -0.02, -0.735, 0.03, 0.012, '#c98a62', 0.7);
  };
}

function shapeClip(g, pts) {
  g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
  for (const p of pts.slice(1)) g.lineTo(p[0], p[1]);
  g.closePath(); g.clip();
}

function drawTorsoFront(g) {
  const r = rng(21);
  const shirt = [[-0.19, 0.0], [0.19, 0.0], [0.205, 0.30], [0.25, 0.44], [0.27, 0.36], [0.30, 0.42], [0.25, 0.56], [0.12, 0.60],
    [0.05, 0.57], [-0.05, 0.57], [-0.12, 0.60], [-0.25, 0.56], [-0.30, 0.42], [-0.27, 0.36], [-0.25, 0.44], [-0.205, 0.30]];
  fillInk(g, shirt, PAL.shirt, LW, { r, jitter: 0.002 });
  g.save(); shapeClip(g, shirt);
  // shade on the right side (key light from screen-left), cool shirt shadow + hatching
  g.fillStyle = PAL.shirtShade; g.globalAlpha = 0.7;
  g.beginPath(); g.moveTo(0.09, 0.0); g.quadraticCurveTo(0.14, 0.3, 0.12, 0.62); g.lineTo(0.4, 0.62); g.lineTo(0.4, 0); g.fill();
  g.globalAlpha = 1;
  hatch(g, 0.1, 0.02, 0.3, 0.55, { angle: -0.8, gap: 0.011, lw: 0.0018, alpha: 0.3, r });
  g.restore();
  // fold lines, button placket, pocket, collar
  line(g, [[0, 0.52], [0.003, 0.3], [0, 0.04]], 0.003, PAL.ink, r);
  for (const y of [0.44, 0.33, 0.22, 0.11]) { g.fillStyle = PAL.ink; g.beginPath(); g.arc(0.012, y, 0.006, 0, 7); g.fill(); }
  fillInk(g, [[-0.15, 0.40], [-0.06, 0.40], [-0.06, 0.30], [-0.15, 0.30]], null, 0.003, { r });
  line(g, [[-0.15, 0.4], [-0.06, 0.4]], 0.004, PAL.ink, r);
  line(g, [[-0.16, 0.12], [-0.12, 0.2], [-0.13, 0.3]], 0.0022, PAL.ink, r);
  line(g, [[0.15, 0.1], [0.12, 0.22]], 0.0022, PAL.ink, r);
  // open collar: two flaps + V of skin
  fillInk(g, [[-0.06, 0.575], [0.06, 0.575], [0.0, 0.47]], PAL.skin, 0.004, { r });
  fillInk(g, [[-0.11, 0.60], [-0.05, 0.575], [0.0, 0.47], [-0.07, 0.5]], PAL.shirt, 0.004, { r });
  fillInk(g, [[0.11, 0.60], [0.05, 0.575], [0.0, 0.47], [0.07, 0.5]], PAL.shirt, 0.004, { r });
  // belt + trouser top
  fillInk(g, [[-0.2, 0.035], [0.2, 0.035], [0.2, -0.005], [-0.2, -0.005]], PAL.leatherShade, 0.004, { r });
  fillInk(g, [[-0.025, 0.04], [0.025, 0.04], [0.025, -0.01], [-0.025, -0.01]], PAL.butter, 0.003, { r });
  fillInk(g, [[-0.2, -0.005], [0.2, -0.005], [0.19, -0.07], [-0.19, -0.07]], PAL.trousers, LW, { r });
}

function drawTorsoBack(g) {
  const r = rng(22);
  const shirt = [[-0.19, 0.0], [0.19, 0.0], [0.205, 0.30], [0.25, 0.44], [0.27, 0.36], [0.30, 0.42], [0.25, 0.56], [0.12, 0.60],
    [-0.12, 0.60], [-0.25, 0.56], [-0.30, 0.42], [-0.27, 0.36], [-0.25, 0.44], [-0.205, 0.30]];
  fillInk(g, shirt, PAL.shirt, LW, { r });
  g.save(); shapeClip(g, shirt);
  g.fillStyle = PAL.shirtShade; g.globalAlpha = 0.6;
  g.fillRect(0.06, 0, 0.4, 0.62); g.globalAlpha = 1;
  hatch(g, 0.08, 0.02, 0.3, 0.55, { angle: -0.8, gap: 0.011, lw: 0.0018, alpha: 0.28, r });
  g.restore();
  line(g, [[-0.12, 0.5], [0, 0.46], [0.12, 0.5]], 0.0028, PAL.ink, r);
  line(g, [[-0.05, 0.1], [-0.02, 0.35]], 0.0022, PAL.ink, r);
  line(g, [[0.07, 0.12], [0.05, 0.3]], 0.0022, PAL.ink, r);
  fillInk(g, [[-0.2, 0.035], [0.2, 0.035], [0.2, -0.005], [-0.2, -0.005]], PAL.leatherShade, 0.004, { r });
  fillInk(g, [[-0.2, -0.005], [0.2, -0.005], [0.19, -0.07], [-0.19, -0.07]], PAL.trousers, LW, { r });
}

function drawArm(side, watch) {
  return (g) => {
    const r = rng(side > 0 ? 31 : 32);
    // upper arm hidden in the sleeve (torso layer); forearm + hand
    fillInk(g, [[-0.045, 0.0], [0.045, 0.0], [0.042, -0.3], [0.04, -0.52], [-0.04, -0.52], [-0.044, -0.3]], PAL.skin, LW, { r });
    g.save(); shapeClip(g, [[-0.045, 0.0], [0.045, 0.0], [0.04, -0.52], [-0.04, -0.52]]);
    g.fillStyle = PAL.skinShade; g.globalAlpha = 0.8; g.fillRect(0.012 * side + 0.005, -0.6, 0.06, 0.62); g.globalAlpha = 1;
    g.restore();
    // mitten hand with thumb
    fillInk(g, [[-0.05, -0.50], [0.05, -0.50], [0.058, -0.58], [0.04, -0.635], [-0.035, -0.635], [-0.055, -0.58]], PAL.skin, LW, { r });
    fillInk(g, [[-side * 0.045, -0.52], [-side * 0.075, -0.55], [-side * 0.07, -0.585], [-side * 0.045, -0.575]], PAL.skin, 0.004, { r });
    line(g, [[-0.02, -0.6], [-0.018, -0.628]], 0.0025, PAL.ink, r);
    line(g, [[0.01, -0.6], [0.012, -0.63]], 0.0025, PAL.ink, r);
    if (watch) {
      fillInk(g, [[-0.047, -0.44], [0.047, -0.44], [0.047, -0.475], [-0.047, -0.475]], PAL.leatherShade, 0.003, { r });
    }
  };
}

// Wrist watch face: its own high-res layer for the macro shot. Reads 8:15, second hand moves.
function drawWatch(sec) {
  return (g) => {
    const r = rng(41);
    fillInk(g, ellipsePts(0, 0, 0.026, 0.026, 28), '#c9b07a', 0.0022, { r });
    fillInk(g, ellipsePts(0, 0, 0.021, 0.021, 28), PAL.cream, 0.0015, { r });
    blob(g, -0.008, 0.008, 0.016, 0.016, '#ffffff', 0.5);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2, r0 = i % 3 ? 0.0175 : 0.015;
      line(g, [[Math.sin(a) * r0, Math.cos(a) * r0], [Math.sin(a) * 0.0195, Math.cos(a) * 0.0195]], i % 3 ? 0.0008 : 0.0016, PAL.ink, r);
    }
    const hand = (ang, len, w, c) => line(g, [[0, 0], [Math.sin(ang) * len, Math.cos(ang) * len]], w, c, r);
    hand(((8 + 15 / 60) / 12) * Math.PI * 2, 0.0105, 0.0022, PAL.ink);
    hand((15 / 60) * Math.PI * 2, 0.016, 0.0016, PAL.ink);
    hand((sec / 60) * Math.PI * 2, 0.0175, 0.0007, PAL.tangerine);
    g.fillStyle = PAL.ink; g.beginPath(); g.arc(0, 0, 0.0016, 0, 7); g.fill();
  };
}

function drawBriefcase(g) {
  const r = rng(51);
  fillInk(g, [[0.04, 0.03], [0.04, 0.065], [-0.04, 0.065], [-0.04, 0.03]], null, 0.008, { r, closed: false });
  fillInk(g, [[-0.19, 0.03], [0.19, 0.03], [0.2, -0.22], [-0.2, -0.22]], PAL.leather, LW, { r });
  g.save(); shapeClip(g, [[-0.19, 0.03], [0.19, 0.03], [0.2, -0.22], [-0.2, -0.22]]);
  g.fillStyle = PAL.leatherShade; g.globalAlpha = 0.7; g.fillRect(0.06, -0.3, 0.2, 0.4); g.globalAlpha = 1;
  hatch(g, 0.06, -0.22, 0.2, 0.03, { angle: -0.8, gap: 0.01, lw: 0.0018, alpha: 0.35, r });
  g.restore();
  line(g, [[-0.19, -0.03], [0.19, -0.03]], 0.003, PAL.ink, r);
  for (const x of [-0.11, 0.11]) fillInk(g, [[x - 0.018, -0.015], [x + 0.018, -0.015], [x + 0.018, -0.05], [x - 0.018, -0.05]], PAL.butter, 0.0025, { r });
}

// ---------------------------------------------------------------- head
const FACE = [[0, 0.385], [0.1, 0.375], [0.148, 0.31], [0.152, 0.22], [0.142, 0.15], [0.115, 0.085], [0.07, 0.045], [0, 0.03],
  [-0.07, 0.045], [-0.115, 0.085], [-0.142, 0.15], [-0.152, 0.22], [-0.148, 0.31], [-0.1, 0.375]];

function drawHeadBase(g) {
  const r = rng(61);
  // neck
  fillInk(g, [[-0.05, 0.08], [0.05, 0.08], [0.055, -0.06], [-0.055, -0.06]], PAL.skinShade, LW, { r });
  fillInk(g, FACE, PAL.skin, LW, { r, jitter: 0.002 });
  g.save(); shapeClip(g, FACE);
  // soft light from screen-left, shade on the right (no lines near mouth or chin: clean-shaven)
  const gr = g.createLinearGradient(-0.15, 0, 0.16, 0);
  gr.addColorStop(0, PAL.skinLight); gr.addColorStop(0.55, PAL.skin); gr.addColorStop(1, PAL.skinShade);
  g.fillStyle = gr; g.fillRect(-0.2, 0, 0.4, 0.45);
  blob(g, -0.06, 0.3, 0.07, 0.05, '#ffe0c8', 0.5);
  hatch(g, 0.105, 0.2, 0.15, 0.3, { angle: -1.0, gap: 0.009, lw: 0.0014, alpha: 0.22, r });
  g.restore();
}

function drawEar(side) {
  return (g) => {
    const r = rng(side > 0 ? 71 : 72);
    fillInk(g, ellipsePts(0, 0, 0.026, 0.042, 14), side > 0 ? PAL.skinShade : PAL.skin, LW, { r });
    line(g, [[side * 0.006, 0.02], [side * -0.008, 0.0], [side * 0.004, -0.02]], 0.003, PAL.ink, r);
  };
}

function drawHairBack(g) {
  const r = rng(81);
  fillInk(g, [[0, 0.445], [0.12, 0.43], [0.172, 0.35], [0.168, 0.25], [0.15, 0.22], [0.14, 0.3], [-0.14, 0.3], [-0.15, 0.22],
    [-0.168, 0.25], [-0.172, 0.35], [-0.12, 0.43]], PAL.hair, LW, { r });
}

function drawHairFront(g) {
  const r = rng(82);
  // side-parted short hair: cap over the top of the face, parting on his right (screen-left)
  const cap = [[-0.165, 0.33], [-0.15, 0.40], [-0.08, 0.445], [0.02, 0.452], [0.12, 0.425], [0.168, 0.35], [0.155, 0.28],
    [0.14, 0.325], [0.06, 0.35], [-0.02, 0.355], [-0.06, 0.34], [-0.09, 0.36], [-0.13, 0.31], [-0.15, 0.265]];
  fillInk(g, cap, PAL.hair, LW, { r });
  g.save(); shapeClip(g, cap);
  for (let i = 0; i < 9; i++) {
    const x = -0.1 + i * 0.028;
    line(g, [[x - 0.02, 0.43], [x + 0.01, 0.4], [x + 0.03, 0.36]], 0.0025, PAL.petrolMid, r);
  }
  g.restore();
  line(g, [[-0.08, 0.44], [-0.09, 0.39], [-0.085, 0.36]], 0.004, PAL.petrolMid, r);
}

function drawHeadBack(g) {
  const r = rng(83);
  fillInk(g, [[-0.05, 0.08], [0.05, 0.08], [0.055, -0.06], [-0.055, -0.06]], PAL.skinShade, LW, { r });
  for (const s of [-1, 1]) fillInk(g, ellipsePts(s * 0.15, 0.2, 0.026, 0.042, 14), PAL.skinShade, LW, { r });
  const back = [[0, 0.452], [0.12, 0.43], [0.165, 0.34], [0.158, 0.22], [0.13, 0.13], [0.07, 0.07], [0, 0.06], [-0.07, 0.07],
    [-0.13, 0.13], [-0.158, 0.22], [-0.165, 0.34], [-0.12, 0.43]];
  fillInk(g, back, PAL.hair, LW, { r });
  g.save(); shapeClip(g, back);
  for (let i = 0; i < 6; i++) { const x = -0.11 + i * 0.045; line(g, [[x, 0.41], [x + 0.012, 0.3], [x + 0.004, 0.18]], 0.0018, '#2f3f48', r); }
  // short clean neckline (skin) under the hair
  g.restore();
  fillInk(g, [[-0.05, 0.095], [0.05, 0.095], [0.045, 0.06], [-0.045, 0.06]], PAL.skinShade, 0.003, { r });
}

// features: brows, nose, mouth, blush. e = expression.
function drawFeatures(e) {
  return (g) => {
    const r = rng(91);
    const by = 0.272 + e.brow * 0.018;
    for (const s of [-1, 1]) {
      const inner = s * 0.03, outer = s * 0.095;
      const lift = s < 0 ? e.brow * 0.004 : 0;
      g.fillStyle = PAL.hair;
      g.beginPath();
      g.moveTo(inner, by - 0.004 - e.worry * 0.012 * 0 + e.worry * 0.008);
      g.quadraticCurveTo(s * 0.065, by + 0.016 + lift, outer, by + 0.002 - e.worry * 0.01);
      g.quadraticCurveTo(s * 0.065, by + 0.004, inner, by - 0.012 + e.worry * 0.008);
      g.fill();
    }
    // nose: one ink curve + shadow (same colour family as the face: no red nose)
    line(g, [[0.008, 0.215], [0.016, 0.168], [0.004, 0.152], [-0.012, 0.158]], 0.0035, PAL.ink, r);
    blob(g, 0.016, 0.163, 0.014, 0.009, PAL.skinShade, 0.8);
    // blush: soft, with three tiny strokes
    for (const s of [-1, 1]) {
      blob(g, s * 0.092, 0.142, 0.03, 0.017, PAL.blush, 0.55);
      for (let i = 0; i < 3; i++) line(g, [[s * 0.08 + i * 0.01 - 0.01, 0.135], [s * 0.084 + i * 0.01 - 0.01, 0.15]], 0.0016, PAL.skinShade, r);
    }
    // mouth
    const my = 0.098;
    if (e.mouth === 'o') {
      const ry = 0.012 + e.mouthOpen * 0.02, rx = 0.012 + e.mouthOpen * 0.006;
      fillInk(g, ellipsePts(0, my - ry * 0.3, rx, ry, 16), '#4a1f25', 0.004, { r });
      blob(g, 0, my - ry * 0.9, rx * 0.8, ry * 0.4, '#c8605e', 0.8);
    } else if (e.mouth === 'open') {
      const h = 0.02 + e.mouthOpen * 0.03;
      const pts = [[-0.04, my], [0, my + 0.006], [0.04, my], [0.03, my - h * 0.7], [0, my - h], [-0.03, my - h * 0.7]];
      fillInk(g, pts, '#4a1f25', 0.004, { r });
      g.save(); shapeClip(g, pts);
      g.fillStyle = '#fbf4ea'; g.fillRect(-0.05, my - 0.008, 0.1, 0.02);
      blob(g, 0, my - h, 0.028, 0.014, '#c8605e', 0.9);
      g.restore();
    } else {
      line(g, [[-0.03, my + 0.004], [0, my - 0.002 + e.smile * -0.006], [0.03, my + 0.004 + e.smile * 0.004]], 0.0038, PAL.ink, r);
    }
  };
}

function drawEye(e, side) {
  return (g) => {
    const r = rng(side > 0 ? 101 : 102);
    const open = Math.max(0, e.eyeOpen * (1 - e.blink));
    const h = 0.0165 * open, w = 0.03;
    if (open < 0.08) { line(g, [[-w, 0.002], [0, -0.006], [w, 0.002]], 0.0035, PAL.ink, r); return; }
    const top = (x) => h * (1 - (x / w) ** 2) * 1.05 + 0.002;
    const bot = (x) => -h * 0.75 * (1 - (x / w) ** 2);
    const pts = [];
    for (let i = 0; i <= 12; i++) { const x = -w + (2 * w * i) / 12; pts.push([x, top(x)]); }
    for (let i = 12; i >= 0; i--) { const x = -w + (2 * w * i) / 12; pts.push([x, bot(x)]); }
    g.save();
    g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (const p of pts) g.lineTo(p[0], p[1]); g.closePath();
    g.fillStyle = '#fbf6ee'; g.fill(); g.clip();
    const ir = (e.shock ? 0.0105 : 0.0135), ix = e.lookX * 0.012, iy = e.lookY * 0.008 + 0.001;
    g.fillStyle = '#4a2d22'; g.beginPath(); g.arc(ix, iy, ir, 0, 7); g.fill();
    g.fillStyle = '#7a4a30'; g.beginPath(); g.arc(ix - 0.002, iy - 0.003, ir * 0.7, 0, 7); g.fill();
    g.fillStyle = '#120e12'; g.beginPath(); g.arc(ix, iy, ir * 0.5, 0, 7); g.fill();
    g.fillStyle = '#ffffff'; g.beginPath(); g.arc(ix - ir * 0.4, iy + ir * 0.4, ir * 0.28, 0, 7); g.fill();
    g.beginPath(); g.arc(ix + ir * 0.35, iy - ir * 0.35, ir * 0.12, 0, 7); g.fill();
    if (e.reflect) { // tiny parachutes reflected in the iris
      g.fillStyle = '#f3e8d4';
      for (const [dx, dy] of [[0.003, 0.004], [-0.002, -0.002]]) {
        g.beginPath(); g.arc(ix + dx, iy + dy, 0.0016, Math.PI, 0); g.fill();
      }
    }
    if (e.glow > 0) { g.globalAlpha = e.glow; g.fillStyle = '#ffffff'; g.fillRect(-w, -0.03, 2 * w, 0.06); g.globalAlpha = 1; }
    // lid shadow
    g.fillStyle = 'rgba(80,40,50,0.25)'; g.fillRect(-w, top(0) - 0.006, 2 * w, 0.01);
    g.restore();
    // upper lid: thick ink with a lash flick at the outer corner
    g.beginPath(); g.moveTo(-w - 0.002, 0.001);
    for (let i = 0; i <= 12; i++) { const x = -w + (2 * w * i) / 12; g.lineTo(x, top(x)); }
    g.strokeStyle = PAL.ink; g.lineWidth = 0.0042; g.stroke();
    line(g, [[side * w, 0.002], [side * (w + 0.008), 0.008]], 0.003, PAL.ink, r);
    g.beginPath(); for (let i = 2; i <= 10; i++) { const x = -w + (2 * w * i) / 12; (i === 2 ? g.moveTo : g.lineTo).call(g, x, bot(x)); }
    g.strokeStyle = PAL.ink; g.lineWidth = 0.0018; g.stroke();
  };
}

export const NEUTRAL = { yaw: 0, pitch: 0, lookX: 0, lookY: 0, eyeOpen: 1, blink: 0, brow: 0, worry: 0, mouth: 'line', mouthOpen: 0, smile: 0, shock: false, reflect: false, glow: 0 };

export function makeCharacter() {
  const root = new THREE.Group();
  const body = group(0, 0, 0); root.add(body);
  const P = 1500; // px per metre for body layers

  const hips = group(0, 0.80, 0); body.add(hips);
  const legs = [];
  for (const s of [-1, 1]) {
    const piv = group(s * 0.085, 0, -0.03); hips.add(piv);
    piv.add(part(-0.1, -0.82, 0.1, 0.04, P, drawLeg(s), { side: THREE.DoubleSide }));
    legs.push(piv);
  }
  hips.add(part(-0.32, -0.1, 0.32, 0.63, P, drawTorsoFront, { z: 0.0 }));
  hips.add(part(-0.32, -0.1, 0.32, 0.63, P, drawTorsoBack, { z: -0.002, back: true }));

  const arms = [];
  for (const s of [-1, 1]) { // s=-1: his right (screen-left from the front), wears the watch
    const piv = group(s * 0.235, 0.43, -0.012); hips.add(piv);
    piv.add(part(-0.09, -0.66, 0.09, 0.02, P, drawArm(s, s < 0), { side: THREE.DoubleSide }));
    arms.push(piv);
  }
  const watch = part(-0.03, -0.03, 0.03, 0.03, 9000, drawWatch(0), { z: 0.008, side: THREE.DoubleSide });
  watch.position.set(0, -0.457, 0.008); arms[0].add(watch);
  const brief = part(-0.21, -0.23, 0.21, 0.075, P, drawBriefcase, { side: THREE.DoubleSide });
  brief.position.set(0.0, -0.66, 0.03); arms[1].add(brief);

  const neck = group(0, 0.56, 0.004); hips.add(neck);
  const head = group(0, 0, 0); neck.add(head);
  const HP = 3200;
  const hairBack = part(-0.18, 0.2, 0.18, 0.46, HP, drawHairBack, { z: -0.016 });
  const base = part(-0.16, -0.07, 0.16, 0.40, HP, drawHeadBase, { z: 0 });
  const ears = [-1, 1].map((s) => { const m = part(-0.03, -0.046, 0.03, 0.046, HP, drawEar(s), { z: -0.008 }); m.position.x = s * 0.15; m.position.y = 0.2; return m; });
  const feat = part(-0.13, 0.04, 0.13, 0.32, HP, drawFeatures(NEUTRAL), { z: 0.01 });
  const eyes = [-1, 1].map((s) => { const m = part(-0.04, -0.026, 0.04, 0.026, 9000, drawEye(NEUTRAL, s), { z: 0.014 }); m.userData.side = s; return m; });
  const hairFront = part(-0.18, 0.24, 0.18, 0.47, HP, drawHairFront, { z: 0.022 });
  const headBack = part(-0.18, -0.07, 0.18, 0.47, HP, drawHeadBack, { z: -0.03, back: true });
  head.add(hairBack, base, ...ears, feat, ...eyes, hairFront, headBack);

  let featKey = '', eyeKey = '', watchSec = -1;
  const state = { ...NEUTRAL, walk: 0, walkAmt: 0, armUp: 0 };

  function apply() {
    const e = state;
    // walk cycle: legs and arms swing in depth (rotation about x), body bobs
    const ph = e.walk * Math.PI * 2, a = e.walkAmt;
    legs[0].rotation.x = Math.sin(ph) * 0.42 * a; legs[1].rotation.x = -Math.sin(ph) * 0.42 * a;
    arms[0].rotation.x = -Math.sin(ph) * 0.32 * a - e.armUp; arms[1].rotation.x = Math.sin(ph) * 0.32 * a;
    body.position.y = Math.abs(Math.cos(ph)) * 0.025 * a;
    hips.rotation.z = Math.sin(ph) * 0.02 * a;
    // head turn (fake 3D: features slide, ears counter-slide) and look up (real tilt back + features rise)
    head.rotation.x = -e.pitch * 0.45; head.rotation.y = e.yaw * 0.35;
    const fx = e.yaw * 0.04, fy = e.pitch * 0.025;
    feat.position.x = fx; feat.position.y = 0.18 + fy;
    eyes.forEach((m) => { m.position.x = m.userData.side * 0.058 + fx * 1.1; m.position.y = 0.215 + fy * 1.05; });
    ears.forEach((m, i) => { const s = i ? 1 : -1; m.position.x = s * 0.15 - e.yaw * 0.025; });
    hairFront.position.x = fx * 0.3; hairFront.position.y = 0.355 + fy * 0.4;
    const fk = JSON.stringify([e.brow, e.worry, e.mouth, e.mouthOpen.toFixed(2), e.smile]);
    if (fk !== featKey) { featKey = fk; feat.userData.redraw(drawFeatures(e)); }
    const ek = JSON.stringify([e.lookX.toFixed(2), e.lookY.toFixed(2), e.eyeOpen.toFixed(2), e.blink.toFixed(2), e.shock, e.reflect, e.glow.toFixed(2)]);
    if (ek !== eyeKey) { eyeKey = ek; eyes.forEach((m) => m.userData.redraw(drawEye(e, m.userData.side))); }
  }

  return {
    root, state, head, eyes, watch, arms,
    set(o) { Object.assign(state, o); apply(); },
    setWatch(sec) { const s = Math.floor(sec); if (s !== watchSec) { watchSec = s; watch.userData.redraw(drawWatch(s)); } },
    // world position of a named point (for camera aim + focus)
    point(name) {
      root.updateMatrixWorld(true);
      const v = new THREE.Vector3();
      if (name === 'eye') eyes[0].getWorldPosition(v);
      else if (name === 'eyes') { const a = new THREE.Vector3(); eyes[0].getWorldPosition(a); eyes[1].getWorldPosition(v); v.add(a).multiplyScalar(0.5); }
      else if (name === 'face') { feat.getWorldPosition(v); }
      else if (name === 'watch') watch.getWorldPosition(v);
      else if (name === 'chest') { hips.getWorldPosition(v); v.y += 0.35; }
      else if (name === 'feet') root.getWorldPosition(v);
      return v;
    },
  };
}
