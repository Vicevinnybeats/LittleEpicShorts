// 3D toon sets for the full Day-1 episode: puff clouds, mushroom cloud, office, paper map, desk props
// (hanko, calendar, certificate), night shelter, train carriage, home room. Everything is drawn in code.
import * as THREE from 'three';
import { PAL, rng, canvas, fillInk, line, hatch, grain, ellipsePts } from './draw.js';
import { part } from './layer.js';
import { tmesh, G, rbox, toon } from './toon.js';
import { drawClock } from './clock.js';

function put(parent, obj, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
  obj.position.set(x, y, z); obj.rotation.set(rx, ry, rz); obj.scale.set(sx, sy, sz); parent.add(obj); return obj;
}
const glow = (col, op = 1) => new THREE.MeshBasicMaterial({ color: col, transparent: op < 1, opacity: op, depthWrite: op >= 1 });
// text in metre space (y up): drawn at 100px and scaled, so tiny sizes stay sharp
function txt(c, s, x, y, size, color = '#1a1720', font = '900 100px Poppins', align = 'center') {
  c.save(); c.translate(x, y); c.scale(size / 100, -size / 100);
  c.font = font; c.fillStyle = color; c.textAlign = align; c.textBaseline = 'middle'; c.fillText(s, 0, 0); c.restore();
}
const JP = '100px IPAGothic';

// ---------- clouds: clusters of toon-shaded spheres with a flattened base (never flat planes) ----------
export function cloud3d(seed, { outline = 10, fog = 0.25, color = '#f7efe1', puffs = 7 } = {}) {
  const g = new THREE.Group(), r = rng(seed);
  const n = puffs;
  for (let i = 0; i < n; i++) {
    const x = (i / (n - 1) - 0.5) * 1.6 + (r() - 0.5) * 0.12;
    const mid = 1 - Math.abs(i / (n - 1) - 0.5) * 2;
    const rad = 0.22 + mid * 0.2 + r() * 0.08;
    put(g, tmesh(G.sphere(rad, 24, 16), color, { outline, fog }), x, rad * 0.55 + mid * 0.12, (r() - 0.5) * 0.25, 0, 0, 0, 1, 0.9, 1);
  }
  for (let i = 0; i < 3; i++) {
    const rad = 0.24 + r() * 0.12;
    put(g, tmesh(G.sphere(rad, 24, 16), color, { outline, fog }), (r() - 0.5) * 0.7, 0.55 + r() * 0.2, (r() - 0.5) * 0.2);
  }
  // flat-ish base so the bottom reads as a cumulus, not a ball
  put(g, tmesh(G.sphere(0.5, 28, 12), color, { outline, fog }), 0, 0.12, 0, 0, 0, 0, 1.75, 0.28, 0.6);
  return g;
}

// ---------- mushroom cloud: stem + rolling cap + skirt ring, grows with g.userData.grow(k) ----------
export function mushroom(seed, ol = 8) {
  const g = new THREE.Group(), r = rng(seed);
  const stem = new THREE.Group(), cap = new THREE.Group(), base = new THREE.Group();
  g.add(stem, cap, base);
  const c1 = '#ecd2ae', c2 = '#ddb48c', c3 = '#c98d62';
  for (let i = 0; i < 9; i++) {
    const y = i / 8, rad = 0.13 + Math.sin(y * 3) * 0.02 + r() * 0.02;
    put(stem, tmesh(G.sphere(rad, 20, 14), i < 3 ? c3 : c2, { outline: ol, fog: 0.2 }), (r() - 0.5) * 0.05, y * 1.6, (r() - 0.5) * 0.05);
  }
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    put(cap, tmesh(G.sphere(0.26 + r() * 0.06, 22, 16), c1, { outline: ol, fog: 0.2 }), Math.cos(a) * 0.42, (r() - 0.5) * 0.1, Math.sin(a) * 0.42);
  }
  for (let i = 0; i < 6; i++) put(cap, tmesh(G.sphere(0.3 + r() * 0.06, 22, 16), c1, { outline: ol, fog: 0.2 }), (r() - 0.5) * 0.4, 0.2 + r() * 0.15, (r() - 0.5) * 0.4);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    put(base, tmesh(G.sphere(0.16 + r() * 0.05, 18, 12), c2, { outline: ol, fog: 0.2 }), Math.cos(a) * 0.45, 0.05, Math.sin(a) * 0.45);
  }
  g.userData.grow = (k, t = 0) => {
    stem.scale.set(1, Math.max(0.01, k), 1);
    cap.position.y = 1.6 * k + 0.1; cap.scale.setScalar(0.3 + 0.7 * k);
    cap.rotation.y = t * 0.15;
    base.scale.setScalar(0.4 + 0.8 * k); base.rotation.y = -t * 0.1;
  };
  g.userData.grow(1);
  return g;
}

// ---------- office (drafting room): back wall with a big window, wall clock, drafting board, desks ----------
export function makeOffice() {
  const g = new THREE.Group();
  const WALL = '#e6d7bb', WOOD = '#8a5a3c', DARK = '#4a3328';
  put(g, tmesh(G.box(9, 0.1, 9), '#9c6a47', { outline: 0 }), 0, -0.05, 0.5);
  // floor boards
  for (let x = -4.2; x <= 4.2; x += 0.45) put(g, tmesh(G.box(0.012, 0.004, 9), '#7a5036', { outline: 0 }), x, 0.002, 0.5);
  // back wall around the window (x -1.7..1.7, y 0.95..2.75)
  put(g, tmesh(G.box(9, 0.95, 0.2), WALL, { outline: 0.6 }), 0, 0.475, -3);
  put(g, tmesh(G.box(9, 0.6, 0.2), WALL, { outline: 0.6 }), 0, 3.05, -3);
  for (const s of [-1, 1]) put(g, tmesh(G.box(2.8, 1.8, 0.2), WALL, { outline: 0.6 }), s * 3.1, 1.85, -3);
  put(g, tmesh(G.box(9, 0.14, 0.24), DARK, { outline: 0.6 }), 0, 0.1, -2.9); // skirting
  // window frame + mullions
  put(g, tmesh(G.box(3.5, 0.08, 0.3), DARK, { outline: 0.6 }), 0, 0.95, -2.92);
  put(g, tmesh(G.box(3.5, 0.08, 0.26), DARK, { outline: 0.6 }), 0, 2.75, -2.95);
  for (let i = 0; i <= 4; i++) put(g, tmesh(G.box(0.06, 1.8, 0.22), DARK, { outline: 0.5 }), -1.7 + i * 0.85, 1.85, -2.95);
  put(g, tmesh(G.box(3.4, 0.04, 0.2), DARK, { outline: 0.5 }), 0, 1.95, -2.95);
  // the view: harbour, hills, cranes, a ship (drawn), and a white sheet for the flash
  const view = part(-5, -1.5, 5, 3, 120, (c) => {
    const r = rng(71);
    const gr = c.createLinearGradient(0, 3, 0, -1.5); gr.addColorStop(0, '#5f9fb0'); gr.addColorStop(0.6, '#a9d0cc'); gr.addColorStop(1, '#f2dcae');
    c.fillStyle = gr; c.fillRect(-5, -1.5, 10, 4.5);
    const hill = (y0, amp, col, s) => { const pts = [[-5, -1.5]]; const rr = rng(s); for (let x = -5; x <= 5; x += 0.5) pts.push([x, y0 + rr() * amp + Math.sin(x + s) * amp * 0.5]); pts.push([5, -1.5]); fillInk(c, pts, col, 0.025, { r }); };
    hill(0.4, 0.5, '#7fb1b0', 3); hill(0.0, 0.4, '#5d8f93', 5);
    c.fillStyle = '#2f6267'; c.fillRect(-5, -1.5, 10, 1.1);
    // cranes + ship hull
    for (const x of [-2.6, -0.4, 2.1]) { line(c, [[x, -0.4], [x, 1.5]], 0.06, '#2a2226', r); line(c, [[x - 0.2, 1.45], [x + 1.0, 1.45]], 0.05, '#2a2226', r); line(c, [[x + 0.9, 1.45], [x + 0.9, 0.6]], 0.015, '#2a2226', r); }
    fillInk(c, [[-1.8, -0.75], [1.4, -0.75], [1.8, -0.2], [-2.0, -0.2]], '#3c4a55', 0.03, { r });
    for (let x = -1.6; x < 1.4; x += 0.3) { c.fillStyle = '#f5cf5a'; c.fillRect(x, -0.5, 0.08, 0.08); }
  }, { fog: 0, flash: 0.3 });
  view.position.set(0, 1.4, -4.0); g.add(view);
  const white = new THREE.Mesh(new THREE.PlaneGeometry(3.5, 1.9), glow('#fffdf6', 0)); white.material.transparent = true;
  white.position.set(0, 1.85, -2.88); g.add(white);
  // light beam from the window (soft, additive-looking plane)
  // side walls + ceiling
  for (const s of [-1, 1]) put(g, tmesh(G.box(0.2, 3.4, 9), WALL, { outline: 0.6 }), s * 4.1, 1.7, 0.5);
  put(g, tmesh(G.box(9, 0.1, 9), '#d9c9ad', { outline: 0 }), 0, 3.4, 0.5);
  // wall clock (left wall, facing +x)
  const clock = part(-0.36, -0.36, 0.36, 0.36, 900, drawClock(0, 11, 2), { side: THREE.DoubleSide, fog: 0 });
  clock.position.set(-3.93, 2.45, -1.2); clock.rotation.y = Math.PI / 2; g.add(clock);
  put(g, tmesh(G.cyl(0.37, 0.37, 0.05, 32), DARK, { outline: 0.6 }), -3.98, 2.45, -1.2, 0, 0, Math.PI / 2);
  // drafting board (left) with a ship drawing
  const board = new THREE.Group(); board.position.set(-2.2, 0, -1.4); board.rotation.y = 0.5; g.add(board);
  for (const x of [-0.5, 0.5]) put(board, tmesh(G.box(0.05, 0.95, 0.05), DARK, { outline: 0.5 }), x, 0.47, 0);
  const tilt = new THREE.Group(); tilt.position.set(0, 0.98, 0); tilt.rotation.x = -0.95; board.add(tilt);
  put(tilt, tmesh(rbox(1.3, 0.9, 0.04, 0.01), WOOD, { outline: 0.6 }), 0, 0, 0);
  const draw = part(-0.6, -0.4, 0.6, 0.4, 900, drawShip, { fog: 0 });
  draw.position.set(0, 0, 0.022); tilt.add(draw);
  // his desk (right-front), lamp, papers, ink, hanko
  const desk = new THREE.Group(); desk.position.set(1.4, 0, 0.6); g.add(desk);
  deskBody(desk, 1.5, 0.75);
  put(desk, tmesh(G.cyl(0.09, 0.11, 0.03), DARK, { outline: 0.5 }), -0.5, 0.775, -0.18);
  put(desk, tmesh(G.cyl(0.012, 0.012, 0.35), DARK, { outline: 0.4 }), -0.5, 0.94, -0.18);
  put(desk, tmesh(G.cyl(0.04, 0.16, 0.12, 24), '#3f6f5a', { outline: 0.6, spec: 0.3 }), -0.45, 1.1, -0.15, 0, 0, -0.4);
  for (let i = 0; i < 4; i++) put(desk, tmesh(G.box(0.3, 0.004, 0.4), '#f6efe2', { outline: 0.4 }), 0.1 + i * 0.02, 0.765 + i * 0.004, 0.02 * i, 0, 0.1 * i - 0.1, 0);
  const hanko = makeHanko(); hanko.position.set(0.48, 0.765, 0.12); hanko.rotation.set(Math.PI / 2, 0, 0.7); desk.add(hanko);
  // boss desk (back right, in front of the window) + chair
  const bdesk = new THREE.Group(); bdesk.position.set(0.9, 0, -1.6); g.add(bdesk);
  deskBody(bdesk, 1.6, 0.8);
  for (let i = 0; i < 3; i++) put(bdesk, tmesh(G.box(0.25, 0.08, 0.33), ['#c9b58f', '#b8533a', '#e6d7bb'][i], { outline: 0.5 }), 0.5, 0.79 + i * 0.08, -0.1);
  put(bdesk, tmesh(G.cyl(0.04, 0.035, 0.09), '#f3e8d4', { outline: 0.5 }), -0.5, 0.81, 0.1);
  const chair = new THREE.Group(); chair.position.set(0.9, 0, -2.25); g.add(chair);
  put(chair, tmesh(rbox(0.5, 0.06, 0.45, 0.02), WOOD, { outline: 0.6 }), 0, 0.46, 0);
  put(chair, tmesh(rbox(0.5, 0.5, 0.05, 0.02), WOOD, { outline: 0.6 }), 0, 0.75, -0.22);
  for (const [x, z] of [[-0.22, -0.2], [0.22, -0.2], [-0.22, 0.2], [0.22, 0.2]]) put(chair, tmesh(G.box(0.04, 0.46, 0.04), DARK, { outline: 0.4 }), x, 0.23, z);
  // cabinet + coat rack + a plant
  put(g, tmesh(rbox(0.8, 1.6, 0.5, 0.03), '#5f6e69', { outline: 0.7 }), 3.5, 0.8, -2.5);
  for (let i = 0; i < 4; i++) put(g, tmesh(G.box(0.12, 0.03, 0.02), '#f5cf5a', { outline: 0.3 }), 3.5, 0.3 + i * 0.38, -2.24);
  put(g, tmesh(G.cyl(0.02, 0.02, 1.8), DARK, { outline: 0.5 }), -3.4, 0.9, 1.8);
  put(g, tmesh(G.sphere(0.12, 12, 8), '#3a4752', { outline: 0.6 }), -3.4, 1.75, 1.8, 0, 0, 0, 1, 1.4, 1);
  put(g, tmesh(G.cyl(0.18, 0.14, 0.35), '#b8533a', { outline: 0.6 }), 3.6, 0.175, 1.6);
  for (let i = 0; i < 6; i++) put(g, tmesh(G.sphere(0.13, 12, 10), '#4f7d5f', { outline: 0.6 }), 3.6 + Math.cos(i) * 0.12, 0.5 + (i % 3) * 0.12, 1.6 + Math.sin(i) * 0.12);
  // debris for the aftermath (hidden until the second bomb)
  const debris = new THREE.Group(); debris.visible = false; g.add(debris);
  const dr = rng(91);
  for (let i = 0; i < 26; i++) put(debris, tmesh(G.box(0.3 + dr() * 0.3, 0.004, 0.4), '#f6efe2', { outline: 0.4 }), -2 + dr() * 5, 0.01 + dr() * 0.02, -2 + dr() * 4, 0, dr() * 3, 0);
  for (let i = 0; i < 10; i++) put(debris, tmesh(G.box(0.15 + dr() * 0.25, 0.05, 0.08), DARK, { outline: 0.5 }), -1.5 + dr() * 3.5, 0.03, -2.4 + dr() * 2, 0, dr() * 3, 0);
  return { group: g, clock, white, hanko, debris, deskPos: desk.position, bossChair: chair.position, view };
}
function deskBody(d, w, dd) {
  put(d, tmesh(rbox(w, 0.06, dd, 0.015), '#8a5a3c', { outline: 0.7 }), 0, 0.73, 0);
  for (const x of [-1, 1]) put(d, tmesh(rbox(0.06, 0.7, dd - 0.06, 0.01), '#6e4630', { outline: 0.6 }), x * (w / 2 - 0.05), 0.35, 0);
  put(d, tmesh(rbox(w - 0.1, 0.4, 0.03, 0.01), '#6e4630', { outline: 0.6 }), 0, 0.5, -dd / 2 + 0.03);
}
function drawShip(c) {
  const r = rng(12);
  c.fillStyle = '#dfe9ec'; c.fillRect(-0.6, -0.4, 1.2, 0.8);
  c.globalAlpha = 0.25; for (let x = -0.6; x < 0.6; x += 0.05) line(c, [[x, -0.4], [x, 0.4]], 0.002, '#3f6f8a', r); for (let y = -0.4; y < 0.4; y += 0.05) line(c, [[-0.6, y], [0.6, y]], 0.002, '#3f6f8a', r); c.globalAlpha = 1;
  const B = '#1f4f7a';
  fillInk(c, [[-0.48, -0.05], [0.42, -0.05], [0.5, 0.06], [-0.5, 0.06]], null, 0.006, { r });
  line(c, [[-0.42, -0.05], [-0.3, -0.16], [0.3, -0.16], [0.42, -0.05]], 0.006, B, r);
  for (const [x, w, h] of [[-0.18, 0.22, 0.1], [0.05, 0.16, 0.16], [-0.32, 0.08, 0.06]]) fillInk(c, [[x, 0.06], [x + w, 0.06], [x + w, 0.06 + h], [x, 0.06 + h]], null, 0.005, { r });
  line(c, [[0.13, 0.22], [0.13, 0.32]], 0.008, B, r);
  for (let x = -0.4; x < 0.4; x += 0.06) { c.strokeStyle = B; c.lineWidth = 0.003; c.beginPath(); c.arc(x, -0.1, 0.008, 0, 7); c.stroke(); }
  c.strokeStyle = '#b8533a'; c.lineWidth = 0.004; c.strokeRect(0.3, -0.36, 0.26, 0.12);
  txt(c, 'NO. 1945', 0.43, -0.3, 0.035, B);
}

// hanko: small ivory cylinder, red seal face at -y
export function makeHanko() {
  const g = new THREE.Group();
  put(g, tmesh(G.cyl(0.011, 0.012, 0.06, 20), '#f1e6cf', { outline: 0.25, spec: 0.5 }), 0, 0.03, 0);
  put(g, tmesh(G.cyl(0.0122, 0.0122, 0.004, 20), '#c0392b', { outline: 0.2 }), 0, 0.002, 0);
  put(g, tmesh(G.sphere(0.0035, 8, 6), '#c0392b', { outline: 0 }), 0, 0.045, 0.0115);
  return g;
}

// seal print: red square with 山口 (Yamaguchi)
function drawSeal(alpha) {
  return (c) => {
    if (alpha <= 0) return;
    c.globalAlpha = alpha;
    c.strokeStyle = '#c4362a'; c.lineWidth = 0.0025; c.beginPath(); c.arc(0, 0, 0.0105, 0, 7); c.stroke();
    txt(c, '山', 0, 0.0042, 0.0085, '#c4362a', JP); txt(c, '口', 0, -0.0045, 0.0085, '#c4362a', JP);
    c.globalAlpha = 1;
  };
}

// ---------- desk macro set: wood top, paper, ink pad, hanko, calendar, certificate ----------
export function makeDesk() {
  const g = new THREE.Group();
  const top = part(-0.8, -0.5, 0.8, 0.5, 900, (c) => {
    const r = rng(33); c.fillStyle = '#9a6544'; c.fillRect(-0.8, -0.5, 1.6, 1);
    for (let y = -0.5; y < 0.5; y += 0.012) { c.globalAlpha = 0.25 + r() * 0.2; line(c, [[-0.8, y], [0.8, y + (r() - 0.5) * 0.01]], 0.001 + r() * 0.002, '#6e4630', r); }
    c.globalAlpha = 1;
  }, { fog: 0 });
  top.rotation.x = -Math.PI / 2; g.add(top);
  // paper with lines (a form) where the seal goes
  const paper = part(-0.105, -0.148, 0.105, 0.148, 3000, (c) => {
    const r = rng(8); c.fillStyle = '#f7f0e2'; c.fillRect(-0.105, -0.148, 0.21, 0.296);
    for (let y = 0.11; y > -0.1; y -= 0.016) line(c, [[-0.085, y], [0.02 + r() * 0.06, y]], 0.0012, '#59606b', r);
    c.strokeStyle = '#59606b'; c.lineWidth = 0.001; c.strokeRect(0.045, -0.13, 0.045, 0.045);
  }, { fog: 0 });
  paper.rotation.x = -Math.PI / 2; paper.rotation.z = 0.12; paper.position.set(0.0, 0.0012, 0.0); g.add(paper);
  const seal = part(-0.014, -0.014, 0.014, 0.014, 9000, drawSeal(0), { fog: 0 });
  seal.rotation.x = -Math.PI / 2; seal.rotation.z = 0.12; g.add(seal);
  // seal spot on the paper (paper-local 0.0675,-0.1075) in world
  const sealSpot = new THREE.Vector3(0.0675, -0.1075, 0).applyAxisAngle(new THREE.Vector3(0, 0, 1), 0.12);
  seal.position.set(sealSpot.x, 0.0018, -sealSpot.y);
  const hanko = makeHanko(); g.add(hanko);
  put(g, tmesh(G.cyl(0.04, 0.04, 0.014, 32), '#4a3c38', { outline: 0.25, spec: 0.4 }), -0.14, 0.007, 0.06);
  put(g, tmesh(G.cyl(0.033, 0.033, 0.003, 32), '#b02e25', { outline: 0 }), -0.14, 0.0145, 0.06);
  // pencil + cup
  put(g, tmesh(G.cyl(0.0035, 0.0035, 0.17, 6), '#f5cf5a', { outline: 0.2 }), 0.17, 0.004, -0.06, 0, 0.4, Math.PI / 2);
  put(g, tmesh(G.cyl(0.035, 0.03, 0.08, 24), '#e8e1d2', { outline: 0.3, spec: 0.3 }), -0.25, 0.04, -0.15);
  // calendar block (standing, behind the paper)
  const cal = new THREE.Group(); cal.position.set(0.08, 0, -0.2); cal.rotation.y = -0.25; g.add(cal);
  put(cal, tmesh(rbox(0.16, 0.2, 0.05, 0.008), '#3a4752', { outline: 0.3 }), 0, 0.1, -0.03);
  const pageBack = part(-0.07, -0.085, 0.07, 0.085, 3000, calPage(6), { fog: 0 }); pageBack.position.set(0, 0.1, 0.0); cal.add(pageBack);
  const flipPiv = new THREE.Group(); flipPiv.position.set(0, 0.185, 0.003); cal.add(flipPiv);
  const pageFront = part(-0.07, -0.17, 0.07, 0, 3000, calPage(6, true), { fog: 0 }); flipPiv.add(pageFront);
  put(flipPiv, tmesh(new THREE.PlaneGeometry(0.14, 0.17), '#e9dfca', { outline: 0, flat: 1 }), 0, -0.085, -0.0005, 0, Math.PI, 0);
  put(cal, tmesh(G.box(0.15, 0.012, 0.03), '#2a2226', { outline: 0.3 }), 0, 0.19, -0.005);
  // certificate (2009)
  const cert = part(-0.15, -0.2, 0.15, 0.2, 2500, (c) => {
    const r = rng(9); c.fillStyle = '#f8f1df'; c.fillRect(-0.15, -0.2, 0.3, 0.4);
    c.strokeStyle = '#b08a3e'; c.lineWidth = 0.006; c.strokeRect(-0.135, -0.185, 0.27, 0.37); c.lineWidth = 0.0015; c.strokeRect(-0.125, -0.175, 0.25, 0.35);
    txt(c, 'CERTIFICATE', 0, 0.13, 0.026); txt(c, '二重被爆者', 0, 0.095, 0.022, '#1a1720', JP);
    txt(c, '2009', 0, 0.0, 0.04, '#b8533a');
    for (let y = -0.02; y > -0.12; y -= 0.016) line(c, [[-0.1, y], [0.05 + r() * 0.04, y]], 0.0015, '#59606b', r);
  }, { fog: 0 });
  cert.rotation.x = -Math.PI / 2; cert.rotation.z = -0.05; cert.position.set(0.5, 0.0012, 0.1); g.add(cert);
  const certSeal = part(-0.03, -0.03, 0.03, 0.03, 5000, drawSeal(0), { fog: 0 });
  certSeal.rotation.x = -Math.PI / 2; certSeal.position.set(0.58, 0.002, 0.22); g.add(certSeal);
  let calKey = '';
  return {
    group: g, hanko, seal, sealPos: seal.position.clone(), cal, certSeal, certPos: certSeal.position.clone(), paper,
    setSeal(a) { seal.userData.redraw(drawSeal(a)); },
    setCertSeal(a) { certSeal.userData.redraw((c) => { c.save(); c.scale(2.4, 2.4); drawSeal(a)(c); c.restore(); }); },
    // flip: shows day d, page turning to d+1 by k in 0..1
    setCal(d, k) {
      const key = d + '_' + (k > 0 ? 1 : 0);
      if (key !== calKey) { calKey = key; pageFront.userData.redraw(calPage(d, true)); pageBack.userData.redraw(calPage(k > 0 ? d + 1 : d)); }
      flipPiv.rotation.x = -k * Math.PI * 0.95;
    },
  };
}
function calPage(d, front = false) {
  return (c) => {
    const y0 = front ? -0.085 : 0; // front page is drawn hanging from its top edge
    c.save(); c.translate(0, front ? -0.085 : 0);
    c.fillStyle = '#f8f1df'; c.fillRect(-0.07, -0.085, 0.14, 0.17);
    c.fillStyle = '#b8533a'; c.fillRect(-0.07, 0.045, 0.14, 0.04);
    txt(c, 'AUG 1945', 0, 0.065, 0.026, '#f8f1df');
    txt(c, String(d), 0, -0.012, 0.1, d === 6 || d === 9 ? '#b8533a' : '#1a1720');
    c.restore();
    void y0;
  };
}

// ---------- paper map of western Japan (Kyushu, Shikoku, west Honshu) with pins ----------
const KYUSHU = [[130.9, 33.95], [131.2, 33.6], [131.7, 33.3], [131.9, 32.9], [131.7, 32.5], [131.45, 31.9], [131.3, 31.4], [130.95, 31.05], [130.7, 31.0], [130.55, 31.3], [130.2, 31.25], [130.15, 31.6], [130.3, 32.1], [130.55, 32.45], [130.35, 32.65], [130.2, 32.85], [130.1, 32.6], [129.95, 32.6], [129.75, 32.75], [129.7, 33.1], [129.85, 33.35], [130.2, 33.55], [130.4, 33.6], [130.65, 33.9]];
const SHIKOKU = [[132.4, 33.9], [133.0, 34.0], [133.6, 34.3], [134.2, 34.25], [134.65, 34.15], [134.7, 33.8], [134.3, 33.6], [134.15, 33.25], [133.6, 33.5], [133.25, 33.4], [132.95, 32.75], [132.6, 32.9], [132.45, 33.3], [132.0, 33.4]];
const HONSHU = [[130.93, 33.97], [130.9, 34.3], [131.4, 34.45], [131.8, 34.65], [132.3, 35.0], [132.8, 35.45], [133.3, 35.55], [134.0, 35.55], [134.6, 35.65], [135.3, 35.7], [136.2, 35.7], [136.2, 34.4], [135.5, 34.6], [135.2, 34.65], [134.7, 34.75], [134.0, 34.6], [133.5, 34.45], [132.9, 34.35], [132.46, 34.32], [132.2, 34.2], [131.8, 34.0], [131.4, 34.0], [131.0, 33.95]];
export const NAGASAKI = [129.87, 32.75], HIROSHIMA = [132.46, 34.39];
export const mapXZ = ([lon, lat]) => new THREE.Vector3((lon - 132.3) * 1.25, 0, -(lat - 33.4) * 1.5);

export function makeMap() {
  const g = new THREE.Group();
  const P = (p) => { const v = mapXZ(p); return [v.x, -v.z]; };
  const paper = part(-6, -4.6, 6, 4.6, 260, (c) => {
    const r = rng(21);
    c.fillStyle = '#7fb1b0'; c.fillRect(-6, -4.6, 12, 9.2);
    c.globalAlpha = 0.18; for (let i = -6; i < 6; i += 0.6) line(c, [[i, -4.6], [i, 4.6]], 0.01, '#1d4249', r); for (let i = -4.6; i < 4.6; i += 0.6) line(c, [[-6, i], [6, i]], 0.01, '#1d4249', r); c.globalAlpha = 1;
    for (let k = 0; k < 3; k++) { c.globalAlpha = 0.25 - k * 0.07; for (const L of [KYUSHU, SHIKOKU, HONSHU]) { c.strokeStyle = '#f3e8d4'; c.lineWidth = 0.06 + k * 0.12; c.beginPath(); L.forEach((p, i) => { const [x, y] = P(p); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.closePath(); c.stroke(); } }
    c.globalAlpha = 1;
    for (const L of [KYUSHU, SHIKOKU, HONSHU]) fillInk(c, L.map(P), '#efe2c6', 0.035, { r });
    c.save(); c.beginPath(); for (const L of [KYUSHU, SHIKOKU, HONSHU]) L.forEach((p, i) => { const [x, y] = P(p); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.clip();
    hatch(c, -6, -4.6, 6, 4.6, { angle: -0.8, gap: 0.12, lw: 0.008, alpha: 0.12, r }); c.restore();
    const lab = (p, t, dx, dy) => { const [x, y] = P(p); txt(c, t, x + dx, y + dy, 0.3); };
    lab(NAGASAKI, 'NAGASAKI', -0.15, -0.75); lab(HIROSHIMA, 'HIROSHIMA', 0.1, 0.5);
    txt(c, 'JAPAN 1945', 3.6, -3.9, 0.22, '#1d4249');
  }, { fog: 0 });
  paper.rotation.x = -Math.PI / 2; g.add(paper);
  // table edge
  put(g, tmesh(rbox(12.6, 0.3, 9.8, 0.08), '#6e4630', { outline: 0.6 }), 0, -0.16, 0);
  // little 3D mountains on the land
  const mr = rng(5);
  for (const [lon, lat, s] of [[131.1, 32.8, 1], [130.8, 32.2, 0.8], [131.3, 32.0, 0.9], [133.3, 33.75, 0.9], [134.0, 33.8, 0.8], [132.9, 34.9, 1], [133.8, 35.1, 0.8], [131.7, 34.3, 0.7], [134.7, 35.2, 0.8]]) {
    const v = mapXZ([lon, lat]);
    put(g, tmesh(G.cyl(0.0, 0.32 * s, 0.34 * s, 6), mr() < 0.5 ? '#8fb08a' : '#a7bf95', { outline: 2 }), v.x, 0.17 * s, v.z, 0, mr() * 3, 0);
  }
  const pin = (col) => { const p = new THREE.Group(); put(p, tmesh(G.cyl(0.02, 0.005, 0.5), '#2a2226', { outline: 1 }), 0, 0.25, 0); put(p, tmesh(G.sphere(0.11, 20, 14), col, { outline: 1.5, spec: 0.5 }), 0, 0.55, 0); return p; };
  const pinN = pin('#e8743b'), pinH = pin('#b8533a');
  pinN.position.copy(mapXZ(NAGASAKI)); pinH.position.copy(mapXZ(HIROSHIMA)); g.add(pinN, pinH);
  // travel arc (grows) + travelling dot
  const a = mapXZ(NAGASAKI), b = mapXZ(HIROSHIMA), m = a.clone().lerp(b, 0.5).add(new THREE.Vector3(0, 1.6, 0));
  const curve = new THREE.QuadraticBezierCurve3(a.clone().setY(0.05), m, b.clone().setY(0.05));
  const arcGeo = new THREE.TubeGeometry(curve, 80, 0.035, 6);
  const arc = new THREE.Mesh(arcGeo, toon('#f5cf5a', { fog: 0 })); g.add(arc);
  const dot = tmesh(G.sphere(0.12, 18, 12), '#f5cf5a', { outline: 1.5 }); g.add(dot);
  // rings (pulse) at each city
  const ring = (col) => { const r = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.0, 64), glow(col, 0.9)); r.rotation.x = -Math.PI / 2; r.material.transparent = true; g.add(r); return r; };
  const ringN = ring('#e8743b'), ringH = ring('#e8743b');
  ringN.position.copy(a).setY(0.02); ringH.position.copy(b).setY(0.02);
  const ring3 = ring('#f5cf5a'); ring3.position.copy(a).setY(0.025);
  return {
    group: g, pinN, pinH, a, b,
    // k: 0..1 travel; dir +1 N->H, -1 H->N
    travel(k, dir) {
      const total = arcGeo.index.count;
      const kk = Math.max(0, Math.min(1, k));
      if (dir > 0) arcGeo.setDrawRange(0, Math.floor(total * kk / 6) * 6);
      else { const n = Math.floor(total * kk / 6) * 6; arcGeo.setDrawRange(total - n, n); }
      arc.visible = kk > 0.001;
      dot.visible = kk > 0.001 && kk < 0.999;
      dot.position.copy(curve.getPoint(dir > 0 ? kk : 1 - kk));
    },
    pulse(r, k, maxS = 1) { r.visible = k > 0 && k < 1; r.scale.setScalar(0.05 + k * maxS); r.material.opacity = 0.9 * (1 - k); },
    ringN, ringH, ring3,
  };
}

// ---------- night shelter: earth vault, sandbags, paper lantern ----------
export function makeShelter() {
  const g = new THREE.Group();
  const vault = new THREE.CylinderGeometry(2.0, 2.0, 7, 28, 1, true, -Math.PI / 2, Math.PI);
  put(g, tmesh(vault, '#6a5240', { outline: 0, side: THREE.BackSide }), 0, 0.2, 0, Math.PI / 2, 0, 0);
  put(g, tmesh(G.box(4.2, 0.1, 7), '#4f3e31', { outline: 0 }), 0, -0.05, 0);
  // planks on the vault
  for (let z = -3; z <= 3; z += 0.7) put(g, tmesh(new THREE.TorusGeometry(1.95, 0.05, 6, 24, Math.PI), '#3e2a22', { outline: 0.5 }), 0, 0.2, z, 0, 0, 0);
  put(g, tmesh(G.box(4.2, 3, 0.2), '#3e2a22', { outline: 0.5 }), 0, 1.0, -3.4);
  const r = rng(44);
  for (let i = 0; i < 14; i++) put(g, tmesh(rbox(0.5, 0.22, 0.3, 0.09), '#8f7a5a', { outline: 0.6 }), -1.6 + (i % 7) * 0.5 + (r() - 0.5) * 0.05, 0.11 + Math.floor(i / 7) * 0.22, -3.1 + r() * 0.08, 0, (r() - 0.5) * 0.2, 0);
  // lantern
  const lantern = new THREE.Group(); lantern.position.set(0.7, 1.45, 0.7); g.add(lantern);
  put(lantern, new THREE.Mesh(new THREE.SphereGeometry(0.13, 20, 14), glow('#ffd58a')), 0, 0, 0, 0, 0, 0, 1, 1.25, 1);
  put(lantern, tmesh(G.cyl(0.07, 0.07, 0.03), '#2a2226', { outline: 0.4 }), 0, 0.17, 0);
  put(lantern, tmesh(G.cyl(0.005, 0.005, 0.5), '#2a2226', { outline: 0.3 }), 0, 0.42, 0);
  const halo = new THREE.Mesh(new THREE.SphereGeometry(0.5, 20, 14), glow('#ffb35a', 0.12)); lantern.add(halo);
  // blanket where he sits
  put(g, tmesh(rbox(0.5, 0.2, 0.45, 0.05), '#8f7a5a', { outline: 0.6 }), -0.4, 0.1, -0.15);
  return { group: g, lantern };
}

// ---------- train carriage: benches, window posts, landscape sliding past (+x side) ----------
export function makeTrain() {
  const g = new THREE.Group();
  const WOOD = '#6b4a36', WALL = '#4f6b5f';
  put(g, tmesh(G.box(2.8, 0.1, 14), '#3e2a22', { outline: 0 }), 0, -0.05, 0);
  put(g, tmesh(G.box(2.8, 0.1, 14), '#d8c9a8', { outline: 0 }), 0, 2.35, 0);
  for (const s of [-1, 1]) {
    put(g, tmesh(G.box(0.1, 0.95, 14), WALL, { outline: 0.5 }), s * 1.4, 0.475, 0);
    put(g, tmesh(G.box(0.1, 0.5, 14), WALL, { outline: 0.5 }), s * 1.4, 2.1, 0);
    put(g, tmesh(G.box(0.16, 0.05, 14), WOOD, { outline: 0.5 }), s * 1.37, 0.97, 0);
    for (let z = -7; z <= 7; z += 1.4) put(g, tmesh(G.box(0.12, 0.95, 0.22), WOOD, { outline: 0.5 }), s * 1.4, 1.4, z);
    // benches facing each other
    for (let z = -6.3; z <= 6.3; z += 1.4) {
      put(g, tmesh(rbox(0.75, 0.1, 0.5, 0.03), '#9b4d36', { outline: 0.6 }), s * 0.95, 0.45, z);
      put(g, tmesh(rbox(0.75, 0.6, 0.08, 0.03), '#9b4d36', { outline: 0.6 }), s * 0.95, 0.78, z - 0.27);
      put(g, tmesh(G.box(0.7, 0.4, 0.4), WOOD, { outline: 0.5 }), s * 0.95, 0.2, z);
    }
  }
  // luggage racks + hanging straps
  for (const s of [-1, 1]) put(g, tmesh(G.box(0.4, 0.03, 14), '#2a2226', { outline: 0.4 }), s * 1.15, 2.0, 0);
  for (let z = -6; z <= 6; z += 1.0) put(g, tmesh(G.torus(0.05, 0.008), '#e6d7bb', { outline: 0.4 }), 0, 1.9, z);
  // outside: hills + poles that slide
  const outside = new THREE.Group(); g.add(outside);
  const r = rng(61);
  for (let i = 0; i < 24; i++) {
    const s = 3 + r() * 6;
    put(outside, tmesh(G.sphere(1, 20, 10), ['#7fae8a', '#97bd8f', '#6b9c80'][i % 3], { outline: 3, fog: 0.5 }), 14 + r() * 30, -s * 0.35, -60 + i * 5 + r() * 2, 0, 0, 0, s * 1.6, s * 0.7, s);
  }
  for (let i = 0; i < 8; i++) put(outside, tmesh(G.cyl(0.08, 0.08, 6), '#2a2226', { outline: 1 }), 5, 3, -60 + i * 15);
  put(g, tmesh(G.box(60, 0.1, 200), '#b6a77a', { outline: 0, fog: 0.5 }), 32, -0.6, 0);
  return { group: g, outside };
}

// ---------- home room (old Tsutomu): shoji wall glowing, tatami, chair, low table, tea ----------
export function makeHome() {
  const g = new THREE.Group();
  const floor = part(-3, -3, 3, 3, 120, (c) => {
    const r = rng(2); c.fillStyle = '#cdb98a'; c.fillRect(-3, -3, 6, 6);
    for (let x = -3; x < 3; x += 0.9) line(c, [[x, -3], [x, 3]], 0.03, '#3a4752', r);
    for (let y = -3; y < 3; y += 1.8) line(c, [[-3, y], [3, y]], 0.03, '#3a4752', r);
    c.globalAlpha = 0.2; for (let y = -3; y < 3; y += 0.03) line(c, [[-3, y], [3, y]], 0.005, '#8f7a5a', r); c.globalAlpha = 1;
  }, { fog: 0 });
  floor.rotation.x = -Math.PI / 2; g.add(floor);
  const shoji = part(-3, 0, 3, 2.8, 140, (c) => {
    const r = rng(3);
    const gr = c.createLinearGradient(0, 0, 0, 2.8); gr.addColorStop(0, '#f3dcb0'); gr.addColorStop(1, '#fbeed4'); c.fillStyle = gr; c.fillRect(-3, 0, 6, 2.8);
    for (let x = -3; x <= 3; x += 0.3) line(c, [[x, 0], [x, 2.8]], x % 0.9 === 0 ? 0.05 : 0.02, '#6e4630', r);
    for (let y = 0; y <= 2.8; y += 0.35) line(c, [[-3, y], [3, y]], 0.02, '#6e4630', r);
    c.globalAlpha = 0.3; c.fillStyle = '#4f7d5f'; for (let i = 0; i < 5; i++) { c.beginPath(); c.ellipse(1.2 + i * 0.15, 1.6 + Math.sin(i) * 0.4, 0.3, 0.12, i, 0, 7); c.fill(); } c.globalAlpha = 1;
  }, { fog: 0, flash: 0 });
  shoji.position.set(0, 0, -2); g.add(shoji);
  put(g, tmesh(G.box(0.2, 2.8, 5), '#e6d7bb', { outline: 0.5 }), -3, 1.4, 0.5);
  put(g, tmesh(G.box(6, 0.12, 0.12), '#6e4630', { outline: 0.5 }), 0, 2.8, -1.95);
  // chair
  const chair = new THREE.Group(); chair.position.set(0, 0, 0); g.add(chair);
  put(chair, tmesh(rbox(0.55, 0.07, 0.5, 0.02), '#8a5a3c', { outline: 0.6 }), 0, 0.46, 0);
  put(chair, tmesh(rbox(0.55, 0.55, 0.06, 0.02), '#8a5a3c', { outline: 0.6 }), 0, 0.78, -0.25, -0.1);
  for (const [x, z] of [[-0.24, -0.22], [0.24, -0.22], [-0.24, 0.22], [0.24, 0.22]]) put(chair, tmesh(G.box(0.04, 0.46, 0.04), '#4a3328', { outline: 0.4 }), x, 0.23, z);
  // side table with tea + photo frame
  put(g, tmesh(rbox(0.5, 0.05, 0.5, 0.02), '#6e4630', { outline: 0.6 }), 0.75, 0.55, 0.1);
  put(g, tmesh(G.cyl(0.03, 0.03, 0.55), '#4a3328', { outline: 0.4 }), 0.75, 0.275, 0.1);
  put(g, tmesh(G.cyl(0.04, 0.03, 0.07, 20), '#5f6e69', { outline: 0.4 }), 0.68, 0.61, 0.2);
  put(g, tmesh(rbox(0.16, 0.2, 0.02, 0.005), '#3e2a22', { outline: 0.4 }), 0.85, 0.68, 0.0, -0.15, -0.3);
  // a plant
  put(g, tmesh(G.cyl(0.14, 0.11, 0.28), '#b8533a', { outline: 0.6 }), -1.4, 0.14, -1.4);
  for (let i = 0; i < 7; i++) put(g, tmesh(G.sphere(0.12, 12, 10), '#4f7d5f', { outline: 0.6 }), -1.4 + Math.cos(i * 1.3) * 0.12, 0.42 + (i % 3) * 0.12, -1.4 + Math.sin(i * 1.3) * 0.12);
  return { group: g };
}
