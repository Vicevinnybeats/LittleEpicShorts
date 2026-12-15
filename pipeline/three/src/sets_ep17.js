// 3D toon sets for Day 17 (Jimmie Smith, a retired security guard from New Jersey: in May 2016 he bought a lottery
// ticket in New York, slipped it into the pocket of a shirt and forgot it in his closet; almost a year later a TV news
// report said the $24 million winning ticket was still unclaimed and time was running out; he found it in the old shirt
// and claimed the jackpot two days before it expired). Owner rules: dense sets, NO lottery brand or any logo (the
// terminal, the slips, the office and the shop are plain and made up), no flags, no faces in the sky, stylised people.
// Sets: his living room + bedroom closet (one room), the old shirt on its hanger with the stack of tickets, a plain
// ticket, a corner shop in New York (inside + the street outside), his house on a New Jersey street in four seasons, the
// prize-claims office. drawNews(c, k) paints the TV news screen.
import * as THREE from 'three';
import { rng } from './draw.js';
import { part } from './layer.js';
import { tmesh, tinst, G, rbox } from './toon.js';
import { put, txt } from './sets_ep3.js';
import { makeExtra } from './sets_ep2.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const glow = (c, op = 1, add = false) => new THREE.MeshBasicMaterial({ color: c, transparent: op < 1 || add, opacity: op, depthWrite: !(op < 1 || add), blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, fog: false });
const M4 = (x, y, z, sx, sy, sz, ry = 0, rx = 0, rz = 0) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(sx, sy, sz));
const col = (h) => new THREE.Color(h);
const O = { outline: 0.6, fog: 0.4 };
// a canvas plane centred on (x, y, z), facing +z before rotation
const plane = (g, w, h, ppm, draw, x, y, z, ry = 0, opts = { fog: 0.3 }) => { const p = part(-w / 2, -h / 2, w / 2, h / 2, ppm, draw, opts); p.position.set(x, y, z); p.rotation.y = ry; g.add(p); return p; };
export const OLD_SHIRT = '#c8963a', NUMS = ['05', '12', '13', '22', '25', '35'];

// ---------- the ticket: a small paper slip, six numbers, no brand ----------
export function drawTicket(c, lit = 0) {
  c.fillStyle = '#f6f2e6'; c.fillRect(-0.05, -0.075, 0.1, 0.15);
  c.fillStyle = '#d8c060'; c.fillRect(-0.05, 0.05, 0.1, 0.025);
  txt(c, 'LOTTERY', 0, 0.062, 0.016, '#3a2e22');
  txt(c, 'DRAW  MAY 2016', 0, 0.035, 0.0085, '#5a5044', '800 100px Poppins');
  for (let i = 0; i < 6; i++) {
    const x = -0.034 + (i % 3) * 0.034, y = 0.008 - Math.floor(i / 3) * 0.03;
    if (lit > i) { c.fillStyle = '#e8b830'; c.beginPath(); c.arc(x, y, 0.013, 0, 7); c.fill(); }
    txt(c, NUMS[i], x, y, 0.016, '#1a1720');
  }
  c.fillStyle = '#3a3430'; for (let i = 0; i < 26; i++) c.fillRect(-0.042 + i * 0.0033, -0.068, 0.0014 + (i % 3) * 0.0008, 0.012);
}
export function makeTicket(ppm = 5200) {
  const g = new THREE.Group();
  const p = part(-0.05, -0.075, 0.05, 0.075, ppm, (c) => drawTicket(c, 0), { fog: 0.2 });
  g.add(p); const back = put(g, tmesh(G.box(0.1, 0.15, 0.0015), '#ece6d6', { outline: 0.15 }), 0, 0, -0.001);
  g.userData = { face: p, back, lit: (k) => p.userData.redraw((c) => drawTicket(c, k)) };
  return g;
}

// ---------- the old shirt on a hanger (origin = the hanger hook, shirt faces +z), a pocket with a stack of tickets ----------
export function makeShirt(colr = OLD_SHIRT, { tickets = true } = {}) {
  const g = new THREE.Group();
  put(g, tmesh(G.torus(0.035, 0.006, Math.PI * 1.3), '#8a8e94', { outline: 0.2 }), 0, 0.02, 0, 0, 0, -0.6);
  put(g, tmesh(G.cyl(0.006, 0.006, 0.44, 6), '#8a5a34', { outline: 0.3 }), 0, -0.07, 0, 0, 0, Math.PI / 2);
  const body = new THREE.Group(); body.position.set(0, -0.08, 0); g.add(body);
  put(body, tmesh(rbox(0.46, 0.7, 0.08, 0.035), colr, { outline: 0.7, fog: 0.4 }), 0, -0.35, 0);
  for (const s of [-1, 1]) put(body, tmesh(rbox(0.14, 0.42, 0.07, 0.03), colr, { outline: 0.6, fog: 0.4 }), s * 0.25, -0.24, 0, 0, 0, s * 0.18);
  // checks (an old flannel pattern), collar, buttons, the left-chest pocket
  const pat = part(-0.23, -0.7, 0.23, 0, 300, (c) => { c.strokeStyle = 'rgba(90,50,20,0.45)'; c.lineWidth = 0.012; for (let x = -0.22; x < 0.23; x += 0.07) { c.beginPath(); c.moveTo(x, -0.7); c.lineTo(x, 0); c.stroke(); } for (let y = -0.68; y < 0; y += 0.07) { c.beginPath(); c.moveTo(-0.23, y); c.lineTo(0.23, y); c.stroke(); } }, { fog: 0.4 });
  pat.position.set(0, -0.35, 0.042); body.add(pat);
  for (const s of [-1, 1]) put(body, tmesh(G.box(0.1, 0.06, 0.02), colr, { outline: 0.4 }), s * 0.06, -0.02, 0.05, 0.3, 0, s * 0.5);
  for (let i = 0; i < 5; i++) put(body, tmesh(G.cyl(0.008, 0.008, 0.006, 8), '#f2eee4', { outline: 0.2 }), 0, -0.12 - i * 0.12, 0.045, Math.PI / 2);
  const pocket = new THREE.Group(); pocket.position.set(0.11, -0.2, 0.045); body.add(pocket); // wearer's left = +x when it faces +z
  put(pocket, tmesh(G.box(0.11, 0.12, 0.012), colr, { outline: 0.4 }), 0, 0, 0.004);
  put(pocket, tmesh(G.box(0.11, 0.01, 0.014), '#9a6a2a', { outline: 0.2 }), 0, 0.058, 0.006);
  const stack = new THREE.Group(); stack.position.set(0, 0.05, 0.0); pocket.add(stack);
  for (let i = 0; i < 5; i++) put(stack, tmesh(G.box(0.07, 0.1, 0.002), ['#f6f2e6', '#ece6d6', '#f2ecd8'][i % 3], { outline: 0.15 }), (i - 2) * 0.006, 0.0 + i * 0.004, -0.004 + i * 0.0015, 0, 0, (i - 2) * 0.06);
  stack.visible = tickets;
  g.userData = { pocket, stack, body };
  return g;
}

// ---------- 1. the home: living room (TV, armchair, sofa, lamp, window) + the bedroom closet on the left wall ----------
export const HM = { TV: V(1.7, 0.78, -2.7), CHAIR: V(1.55, 0, 0.75), SEAT_Y: 0.46, SHIRT: V(-3.25, 1.86, 0), STAND: V(-2.55, 0, -0.05), DOOR_OPEN: -1.2, DOOR_SHUT: 0, CLOCK: V(3.48, 1.95, -0.8), CAL: V(-0.6, 1.6, -2.96) };
export function makeHome17() {
  const g = new THREE.Group(), R = rng(171);
  const floor = part(-4, -3.2, 4, 3.2, 80, (c) => { c.fillStyle = '#a87a52'; c.fillRect(-4, -3.2, 8, 6.4); for (let x = -4; x < 4; x += 0.16) { c.fillStyle = ['#9a6c46', '#b08458', '#a47650'][Math.floor((x + 9) * 9) % 3]; c.fillRect(x + 0.006, -3.2, 0.15, 6.4); } }, { fog: 0.4 });
  floor.rotation.x = -Math.PI / 2; g.add(floor);
  const rug = part(-1.2, -0.9, 1.2, 0.9, 120, (c) => { c.fillStyle = '#8a3a34'; c.fillRect(-1.2, -0.9, 2.4, 1.8); c.strokeStyle = '#e0c088'; c.lineWidth = 0.04; c.strokeRect(-1.05, -0.75, 2.1, 1.5); c.fillStyle = '#2f4a5a'; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(-0.8 + (i % 3) * 0.8, -0.45 + Math.floor(i / 3) * 0.45, 0.12, 0, 7); c.fill(); } }, { fog: 0.4 });
  rug.rotation.x = -Math.PI / 2; rug.position.set(1.4, 0.006, -0.9); g.add(rug);
  const paper = (W) => (c) => { c.fillStyle = '#e6d6b4'; c.fillRect(-W / 2, -1.3, W, 2.6); c.fillStyle = '#d8c69e'; for (let x = -W / 2; x < W / 2; x += 0.22) c.fillRect(x, -1.3, 0.06, 2.6); c.fillStyle = '#7a5a3a'; c.fillRect(-W / 2, -1.3, W, 0.12); c.fillStyle = '#f2ead8'; c.fillRect(-W / 2, 1.22, W, 0.08); };
  plane(g, 8, 2.6, 60, paper(8), 0, 1.3, -3.0);
  plane(g, 6.4, 2.6, 60, paper(6.4), -3.6, 1.3, 0, Math.PI / 2);
  plane(g, 6.4, 2.6, 60, paper(6.4), 3.6, 1.3, 0, -Math.PI / 2);
  plane(g, 8, 2.6, 60, paper(8), 0, 1.3, 3.2, Math.PI);
  const ceil = part(-4, -3.2, 4, 3.2, 30, (c) => { c.fillStyle = '#efe4cc'; c.fillRect(-4, -3.2, 8, 6.4); c.fillStyle = '#e4d8bc'; for (let x = -4; x < 4; x += 0.8) c.fillRect(x, -3.2, 0.03, 6.4); }, { fog: 0.4 }); ceil.rotation.x = Math.PI / 2; ceil.position.y = 2.6; g.add(ceil);
  // the window (evening street outside), curtains
  const win = plane(g, 1.3, 1.1, 160, (c) => { c.fillStyle = '#4a5a8a'; c.fillRect(-0.65, -0.55, 1.3, 1.1); c.fillStyle = '#d88a5a'; c.fillRect(-0.65, -0.55, 1.3, 0.35); c.fillStyle = '#2a2a3a'; for (let i = 0; i < 6; i++) c.fillRect(-0.62 + i * 0.22, -0.55, 0.16, 0.3 + (i % 3) * 0.12); c.fillStyle = '#f8d888'; for (let i = 0; i < 9; i++) c.fillRect(-0.58 + (i % 6) * 0.22, -0.4 + Math.floor(i / 6) * 0.14, 0.03, 0.04); }, -1.6, 1.5, -2.98, 0, { fog: 0 });
  for (const [x, y, w, h] of [[0, -0.57, 1.4, 0.06], [0, 0.57, 1.4, 0.06], [-0.67, 0, 0.06, 1.2], [0.67, 0, 0.06, 1.2], [0, 0, 0.04, 1.1]]) put(g, tmesh(G.box(w, h, 0.08), '#f2eee4', O), -1.6 + x, 1.5 + y, -2.95);
  for (const s of [-1, 1]) put(g, tmesh(rbox(0.34, 1.6, 0.08, 0.03), '#6a7a4a', O), -1.6 + s * 0.85, 1.45, -2.88);
  put(g, tmesh(G.cyl(0.015, 0.015, 2.3, 6), '#8a6a3a', { outline: 0.3 }), -1.6, 2.3, -2.86, 0, 0, Math.PI / 2);
  // TV on a low cabinet, VCR box, plants, framed family pictures (plain shapes, no real faces)
  const tvc = new THREE.Group(); tvc.position.set(HM.TV.x, 0, HM.TV.z); g.add(tvc);
  put(tvc, tmesh(rbox(1.5, 0.5, 0.5, 0.03), '#5a3a26', O), 0, 0.25, 0);
  for (const x of [-0.38, 0.38]) put(tvc, tmesh(G.box(0.66, 0.36, 0.02), '#6a4630', { outline: 0.3 }), x, 0.25, 0.255);
  put(tvc, tmesh(rbox(1.2, 0.72, 0.1, 0.02), '#1d1d22', O), 0, 0.88, 0.02);
  put(tvc, tmesh(G.box(0.3, 0.04, 0.2), '#2a2a30', O), 0, 0.53, 0.0);
  const screen = part(-0.55, -0.31, 0.55, 0.31, 700, (c) => drawNews(c, 0), { fog: 0, flash: 0 }); screen.position.set(0, 0.88, 0.075); tvc.add(screen);
  const tvGlow = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.6), glow('#7ab0e8', 0.0, true)); tvGlow.position.set(0, 0.9, 0.2); tvc.add(tvGlow);
  for (const x of [-1.15, 1.15]) { put(g, tmesh(G.cyl(0.14, 0.11, 0.28, 12), '#c87a4a', O), HM.TV.x + x, 0.14, HM.TV.z + 0.05); for (let i = 0; i < 7; i++) put(g, tmesh(G.sphere(0.12, 10, 8), '#4a7a44', { outline: 0.4, fog: 0.4 }), HM.TV.x + x + Math.cos(i * 2) * 0.1, 0.4 + (i % 3) * 0.1, HM.TV.z + 0.05 + Math.sin(i * 2) * 0.1); }
  const frames = []; for (let i = 0; i < 7; i++) { const x = 0.6 + (i % 4) * 0.42, y = 1.75 + Math.floor(i / 4) * 0.44; frames.push([x, y]); }
  frames.forEach(([x, y], i) => { put(g, tmesh(G.box(0.32, 0.36, 0.03), '#3a2a1e', { outline: 0.4 }), x, y, -2.97); plane(g, 0.26, 0.3, 300, (c) => { c.fillStyle = ['#d8c8a0', '#a8c0d0', '#e0b8a0', '#c8d8a8'][i % 4]; c.fillRect(-0.13, -0.15, 0.26, 0.3); c.fillStyle = '#5a3a2a'; for (let k = 0; k < 1 + (i % 3); k++) { const px = -0.06 + k * 0.06; c.beginPath(); c.arc(px, 0.03, 0.025, 0, 7); c.fill(); c.fillRect(px - 0.03, -0.15, 0.06, 0.14); } }, x, y, -2.95); });
  // the armchair (facing the TV), the sofa, side table, lamp, remote, mug, newspaper
  const chair = new THREE.Group(); chair.position.copy(HM.CHAIR); chair.rotation.y = Math.PI; g.add(chair);
  put(chair, tmesh(rbox(0.8, 0.22, 0.75, 0.06), '#5a6a4a', O), 0, 0.33, 0);
  put(chair, tmesh(rbox(0.8, 0.75, 0.18, 0.07), '#5a6a4a', O), 0, 0.72, -0.32);
  for (const s of [-1, 1]) put(chair, tmesh(rbox(0.16, 0.42, 0.72, 0.06), '#4e5e40', O), s * 0.42, 0.5, 0);
  for (const [x, z] of [[-0.32, 0.3], [0.32, 0.3], [-0.32, -0.3], [0.32, -0.3]]) put(chair, tmesh(G.cyl(0.03, 0.025, 0.22, 8), '#3a2a1e', { outline: 0.3 }), x, 0.11, z);
  const sofa = new THREE.Group(); sofa.position.set(-0.6, 0, 0.9); sofa.rotation.y = Math.PI - 0.35; g.add(sofa);
  put(sofa, tmesh(rbox(1.9, 0.22, 0.8, 0.06), '#8a6a4a', O), 0, 0.33, 0); put(sofa, tmesh(rbox(1.9, 0.6, 0.2, 0.07), '#8a6a4a', O), 0, 0.68, -0.32);
  for (const s of [-1, 1]) put(sofa, tmesh(rbox(0.18, 0.4, 0.8, 0.06), '#7a5a3a', O), s * 1.0, 0.48, 0);
  for (const x of [-0.5, 0.5]) put(sofa, tmesh(rbox(0.4, 0.36, 0.14, 0.06), ['#c8a050', '#5a7a8a'][x > 0 ? 1 : 0], O), x, 0.62, -0.18, -0.2);
  put(g, tmesh(rbox(0.5, 0.05, 0.5, 0.02), '#6a4630', O), 2.45, 0.55, 0.75); put(g, tmesh(G.cyl(0.04, 0.04, 0.55, 8), '#5a3a26', { outline: 0.3 }), 2.45, 0.27, 0.75);
  put(g, tmesh(G.cyl(0.08, 0.1, 0.5, 12), '#d8c8a0', O), 2.45, 0.85, 0.65); const lampShade = put(g, tmesh(G.cyl(0.14, 0.22, 0.24, 16), '#f2dca8', { outline: 0.5, fog: 0.3 }), 2.45, 1.18, 0.65);
  const lampGlow = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.4), glow('#ffd890', 0.18, true)); lampGlow.position.set(2.45, 1.15, 0.7); g.add(lampGlow);
  put(g, tmesh(G.cyl(0.04, 0.035, 0.09, 12), '#d8452f', { outline: 0.3 }), 2.55, 0.62, 0.85);
  put(g, tmesh(G.box(0.3, 0.012, 0.4), '#ece6d6', { outline: 0.3 }), 2.35, 0.585, 0.7, 0, 0.3, 0);
  const remote = put(g, tmesh(rbox(0.05, 0.02, 0.17, 0.008), '#2a2a30', { outline: 0.3 }), 2.32, 0.59, 0.88);
  // bookcase, wall clock, calendar, a coat stand by the door
  put(g, tmesh(G.box(1.0, 1.9, 0.34), '#6a4630', O), 3.35, 0.95, -2.2, 0, -Math.PI / 2);
  const books = [], bc = []; for (let i = 0; i < 40; i++) { const sh = Math.floor(i / 10); books.push(M4(3.25, 0.3 + sh * 0.44 + 0.13, -2.6 + (i % 10) * 0.08, 0.26, 0.24 + R() * 0.06, 0.06)); bc.push(col(['#8a3a34', '#2f4a5a', '#c8a050', '#4a6a4a', '#e8dcc0'][i % 5])); }
  g.add(tinst(G.box(1, 1, 1), '#ffffff', books, bc, { outline: 0.3, fog: 0.4 }));
  const clock = plane(g, 0.36, 0.36, 400, (c) => drawClock(c, 0.3), HM.CLOCK.x, HM.CLOCK.y, HM.CLOCK.z, -Math.PI / 2);
  const cal = plane(g, 0.42, 0.56, 400, (c) => drawCal(c, 'MAY', 2016), HM.CAL.x, HM.CAL.y, HM.CAL.z, 0);
  put(g, tmesh(G.cyl(0.02, 0.02, 1.7, 8), '#3a2a1e', { outline: 0.3 }), -1.9, 0.85, 2.85); put(g, tmesh(rbox(0.36, 0.7, 0.16, 0.06), '#3a4a5a', O), -1.9, 1.2, 2.97);
  // the closet against the left wall (it stands out into the room: front at x -2.9): back, sides, top, frame, a sliding
  // door (open = z -1.2, closed = z 0), the rail with hanging shirts, a shelf with boxes, shoes; the old shirt hangs at z 0
  const cl = new THREE.Group(); g.add(cl);
  put(cl, tmesh(G.box(0.03, 2.3, 2.5), '#3a3028', { outline: 0, fog: 0.4 }), -3.58, 1.15, -0.6);
  for (const z of [-1.85, 0.65]) put(cl, tmesh(G.box(0.7, 2.3, 0.06), '#e8dcc4', { outline: 0.6, fog: 0.4 }), -3.25, 1.15, z);
  put(cl, tmesh(G.box(0.72, 0.08, 2.56), '#e8dcc4', { outline: 0.6, fog: 0.4 }), -3.25, 2.32, -0.6);
  for (const z of [-1.85, 0.65]) put(cl, tmesh(G.box(0.1, 2.32, 0.1), '#f2eee4', O), -2.92, 1.16, z);
  put(cl, tmesh(G.box(0.1, 0.1, 2.6), '#f2eee4', O), -2.92, 2.27, -0.6);
  const door = put(cl, tmesh(G.box(0.05, 2.15, 1.25), '#d8c8a8', O), -2.86, 1.1, -1.2);
  for (let i = 0; i < 3; i++) put(door, tmesh(G.box(0.012, 0.5, 1.05), '#c8b898', { outline: 0.3 }), 0.03, -0.7 + i * 0.7, 0);
  put(cl, tmesh(G.cyl(0.012, 0.012, 2.4, 6), '#a8acb0', { outline: 0.2 }), -3.25, HM.SHIRT.y + 0.04, -0.6, Math.PI / 2);
  put(cl, tmesh(G.box(0.6, 0.03, 2.4), '#c8b898', O), -3.27, 2.08, -0.6);
  const boxes = []; for (let i = 0; i < 5; i++) boxes.push(M4(-3.3, 2.2, -1.5 + i * 0.42, 0.34, 0.2, 0.32, R() * 0.2)); cl.add(tinst(G.box(1, 1, 1), '#c8a070', boxes, null, { outline: 0.4, fog: 0.4 }));
  const others = [];
  [-1.55, -1.3, -1.05, -0.8, -0.5, 0.28, 0.48].forEach((z, i) => { const s = makeShirt(['#5a7a9a', '#e8e2d2', '#3a4a5a', '#8a3a34', '#6a7a4a', '#e8dcc0', '#4a4a52'][i], { tickets: false }); s.position.set(-3.25, HM.SHIRT.y + 0.04, z); s.rotation.y = Math.PI / 2 + (R() - 0.5) * 0.3; cl.add(s); others.push(s); });
  for (let i = 0; i < 4; i++) put(cl, tmesh(G.sphere(0.06, 12, 8), '#3a2a22', { outline: 0.4 }), -3.3, 0.05, -1.5 + i * 0.3, 0, 0, 0, 1.2, 0.6, 2.2);
  const shirt = makeShirt(); shirt.position.set(-3.25, HM.SHIRT.y + 0.04, HM.SHIRT.z); shirt.rotation.y = Math.PI / 2; g.add(shirt);
  const dust = new THREE.Group(); for (let i = 0; i < 30; i++) { const d = new THREE.Mesh(G.sphere(0.006, 6, 4), glow('#fff2c8', 0.7)); d.position.set(-2.9 + R() * 0.6, 1.0 + R() * 1.2, -0.6 + R() * 1.2); dust.add(d); } g.add(dust);
  const closetLight = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 2.2), glow('#ffe0a0', 0.0, true)); closetLight.position.set(-2.98, 1.2, 0); closetLight.rotation.y = Math.PI / 2; g.add(closetLight);
  g.userData = { screen, tvGlow, lampGlow, lampShade, remote, clock, cal, door, shirt, others, dust, closetLight, win };
  return g;
}
export function drawClock(c, k) {
  c.fillStyle = '#f6f0e0'; c.beginPath(); c.arc(0, 0, 0.17, 0, 7); c.fill(); c.strokeStyle = '#3a2a22'; c.lineWidth = 0.014; c.stroke();
  c.lineWidth = 0.006; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; c.beginPath(); c.moveTo(Math.sin(a) * 0.13, Math.cos(a) * 0.13); c.lineTo(Math.sin(a) * 0.155, Math.cos(a) * 0.155); c.stroke(); }
  const a1 = k * 6.283, a2 = k * 6.283 * 12; c.lineWidth = 0.012; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.sin(a1) * 0.08, Math.cos(a1) * 0.08); c.stroke(); c.lineWidth = 0.007; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.sin(a2) * 0.13, Math.cos(a2) * 0.13); c.stroke();
  c.strokeStyle = '#c8322c'; c.lineWidth = 0.003; const a3 = k * 6.283 * 720; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.sin(a3) * 0.14, Math.cos(a3) * 0.14); c.stroke();
}
export function drawCal(c, month, year) {
  c.fillStyle = '#f6f2e6'; c.fillRect(-0.21, -0.28, 0.42, 0.56); c.fillStyle = '#c8322c'; c.fillRect(-0.21, 0.16, 0.42, 0.12);
  txt(c, `${month} ${year}`, 0, 0.22, 0.05, '#ffffff');
  c.fillStyle = '#b8a888'; for (let i = 0; i < 35; i++) c.fillRect(-0.19 + (i % 7) * 0.055, 0.09 - Math.floor(i / 7) * 0.07, 0.045, 0.055);
  c.fillStyle = '#6a8a9a'; c.fillRect(-0.19, -0.27, 0.38, 0.04);
}
// the TV news screen: k = 0 studio, 1 the winning numbers with the date, 2 the clock running out
export function drawNews(c, mode = 0, lit = 0) {
  c.fillStyle = '#1e3a64'; c.fillRect(-0.55, -0.31, 1.1, 0.62);
  c.fillStyle = '#2c5288'; for (let i = 0; i < 8; i++) c.fillRect(-0.55 + i * 0.14, -0.31, 0.07, 0.62);
  if (mode === 0) {
    // a stylised anchor at a desk (no real person)
    c.fillStyle = '#3a2a26'; c.beginPath(); c.arc(-0.2, 0.06, 0.07, 0, 7); c.fill();
    c.fillStyle = '#d89a78'; c.beginPath(); c.arc(-0.2, 0.05, 0.055, 0, 7); c.fill();
    c.fillStyle = '#26364f'; c.beginPath(); c.moveTo(-0.33, -0.18); c.quadraticCurveTo(-0.2, 0.02, -0.07, -0.18); c.fill();
    c.fillStyle = '#e8e2d2'; c.fillRect(-0.45, -0.24, 0.5, 0.07);
    c.fillStyle = '#e8b830'; c.fillRect(0.06, -0.06, 0.42, 0.26); txt(c, '$24,000,000', 0.27, 0.11, 0.06, '#1a1720'); txt(c, 'UNCLAIMED', 0.27, 0.0, 0.055, '#c8322c');
  } else {
    txt(c, 'WINNING NUMBERS', 0, 0.2, 0.06, '#f2eee4');
    for (let i = 0; i < 6; i++) { const x = -0.4 + i * 0.16; c.fillStyle = lit > i ? '#e8b830' : '#f2eee4'; c.beginPath(); c.arc(x, 0.0, 0.065, 0, 7); c.fill(); txt(c, NUMS[i], x, 0.0, 0.06, '#1a1720'); }
    if (mode === 2) { c.fillStyle = '#c8322c'; c.fillRect(-0.3, -0.24, 0.6, 0.09); txt(c, 'EXPIRES MAY 25', 0, -0.195, 0.05, '#ffffff'); }
    else txt(c, 'DRAW: MAY 25, 2016', 0, -0.2, 0.05, '#c8d8e8');
  }
  c.fillStyle = '#c8322c'; c.fillRect(-0.55, -0.31, 1.1, 0.045); txt(c, 'NEWS', -0.48, -0.288, 0.03, '#ffffff');
}

// ---------- 2. the corner shop in New York: counter, plain lottery terminal, shelves, fridge, the window to the street ----------
export const SHOP = { CLERK: V(0.2, 0, -1.75), BUYER: V(-0.1, 0, -0.35), COUNTER_Y: 1.0, COUNTER_Z: -1.05, TERM: V(-0.75, 1.0, -1.25), SLIP: V(-0.25, 1.005, -0.9), DOOR: V(1.6, 0, 2.4) };
export function makeShop17() {
  const g = new THREE.Group(), R = rng(172);
  const floor = part(-4, -3, 4, 3, 60, (c) => { c.fillStyle = '#c8c0b0'; c.fillRect(-4, -3, 8, 6); c.fillStyle = '#a8a090'; for (let x = -4; x < 4; x += 0.3) for (let y = -3; y < 3; y += 0.3) if ((Math.round(x / 0.3) + Math.round(y / 0.3)) % 2) c.fillRect(x, y, 0.3, 0.3); }, { fog: 0.4 });
  floor.rotation.x = -Math.PI / 2; g.add(floor);
  const wallC = (W) => (c) => { c.fillStyle = '#e8dcc0'; c.fillRect(-W / 2, -1.4, W, 2.8); c.fillStyle = '#5a8a7a'; c.fillRect(-W / 2, -1.4, W, 0.9); };
  plane(g, 8, 2.8, 50, wallC(8), 0, 1.4, -3.0); plane(g, 6, 2.8, 50, wallC(6), -3.8, 1.4, 0, Math.PI / 2); plane(g, 6, 2.8, 50, wallC(6), 3.8, 1.4, 0, -Math.PI / 2);
  put(g, tmesh(G.box(8, 0.05, 6), '#efe6d0', { outline: 0, fog: 0.4 }), 0, 2.82, 0);
  for (let i = 0; i < 3; i++) { put(g, tmesh(G.box(1.4, 0.04, 0.3), '#f8f4e8', { outline: 0.3 }), -2 + i * 2, 2.75, 0); put(g, new THREE.Mesh(G.box(1.3, 0.02, 0.22), glow('#fff8e0')), -2 + i * 2, 2.72, 0); }
  // back shelves full of goods (plain packs and jars), a drinks fridge with glowing doors
  const goods = [], gc = []; for (let sh = 0; sh < 5; sh++) for (let i = 0; i < 26; i++) { const w = 0.1 + R() * 0.08, h = 0.14 + R() * 0.12; goods.push(M4(-2.6 + i * 0.2, 0.32 + sh * 0.44 + h / 2, -2.78, w, h, 0.14)); gc.push(col(['#d8452f', '#e8b830', '#3a6a8a', '#f2eee4', '#4a8a5a', '#c87a4a', '#8a3a6a'][(i * 3 + sh) % 7])); }
  g.add(tinst(G.box(1, 1, 1), '#ffffff', goods, gc, { outline: 0.3, fog: 0.4 }));
  for (let sh = 0; sh < 6; sh++) put(g, tmesh(G.box(5.4, 0.03, 0.34), '#8a6a4a', { outline: 0.3 }), 0, 0.3 + sh * 0.44, -2.78);
  const fr = new THREE.Group(); fr.position.set(-3.5, 0, -0.6); fr.rotation.y = Math.PI / 2; g.add(fr);
  put(fr, tmesh(G.box(2.0, 2.2, 0.7), '#d8dce0', O), 0, 1.1, 0);
  for (const x of [-0.5, 0.5]) { put(fr, new THREE.Mesh(G.box(0.9, 1.9, 0.02), glow('#bfe8f0', 0.55)), x, 1.15, 0.36); }
  const cans = [], cc = []; for (let i = 0; i < 60; i++) { cans.push(M4(-0.85 + (i % 12) * 0.15, 0.4 + Math.floor(i / 12) * 0.36, 0.2, 0.05, 0.12, 0.05)); cc.push(col(['#d8452f', '#3a6a8a', '#e8b830', '#4a8a5a'][i % 4])); }
  fr.add(tinst(G.cyl(1, 1, 1, 10), '#ffffff', cans, cc, { outline: 0.2, fog: 0.4 }));
  // the counter: wood top, front panel with plain stripes, register, a plain lottery terminal + slip rack, candy, a stool
  const ctr = new THREE.Group(); g.add(ctr);
  put(ctr, tmesh(G.box(3.4, 0.96, 0.7), '#b8885a', O), 0, 0.48, SHOP.COUNTER_Z - 0.05);
  put(ctr, tmesh(G.box(3.5, 0.05, 0.8), '#e8dcc0', O), 0, SHOP.COUNTER_Y - 0.025, SHOP.COUNTER_Z - 0.05);
  put(ctr, tmesh(G.box(3.4, 0.1, 0.02), '#5a8a7a', { outline: 0.2 }), 0, 0.7, SHOP.COUNTER_Z + 0.31);
  put(ctr, tmesh(rbox(0.42, 0.24, 0.36, 0.03), '#3a3e44', O), 0.9, 1.12, -1.2); put(ctr, tmesh(G.box(0.3, 0.16, 0.02), '#7ab088', { outline: 0.2 }), 0.9, 1.33, -1.3, -0.4);
  const term = new THREE.Group(); term.position.copy(SHOP.TERM); ctr.add(term);
  put(term, tmesh(rbox(0.46, 0.2, 0.4, 0.04), '#dfe2e6', O), 0, 0.1, 0);
  put(term, tmesh(rbox(0.36, 0.26, 0.05, 0.02), '#dfe2e6', O), 0, 0.33, -0.1, -0.3);
  const tscreen = part(-0.15, -0.1, 0.15, 0.1, 900, (c) => { c.fillStyle = '#2a4a6a'; c.fillRect(-0.15, -0.1, 0.3, 0.2); c.fillStyle = '#e8b830'; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(-0.1 + i * 0.04, 0.0, 0.015, 0, 7); c.fill(); } }, { fog: 0, flash: 0 });
  tscreen.position.set(0, 0.34, -0.07); tscreen.rotation.x = -0.3; term.add(tscreen);
  put(term, tmesh(G.box(0.16, 0.006, 0.02), '#2a2a30', { outline: 0 }), 0, 0.2, 0.2);
  put(ctr, tmesh(G.box(0.3, 0.36, 0.12), '#c8a070', O), -1.3, 1.18, -0.85, -0.2); for (let i = 0; i < 4; i++) put(ctr, tmesh(G.box(0.08, 0.12, 0.005), '#f2eee4', { outline: 0.1 }), -1.4 + i * 0.065, 1.3, -0.79, -0.2);
  const jars = []; for (let i = 0; i < 5; i++) jars.push(M4(1.35 - i * 0.22, 1.12, -0.8, 0.08, 0.12, 0.08)); ctr.add(tinst(G.cyl(1, 1, 1, 12), '#e8d8f0', jars, null, { outline: 0.3, fog: 0.4 }));
  // the play slip on the counter and a pencil (the episode moves them)
  const slip = new THREE.Group(); slip.position.copy(SHOP.SLIP); g.add(slip);
  const slipP = part(-0.06, -0.09, 0.06, 0.09, 3000, (c) => drawSlip(c, 0), { fog: 0.2 }); slipP.rotation.x = -Math.PI / 2; slip.add(slipP);
  const pencil = put(g, tmesh(G.cyl(0.005, 0.005, 0.17, 6), '#e8b830', { outline: 0.2 }), SHOP.SLIP.x + 0.08, SHOP.SLIP.y + 0.006, SHOP.SLIP.z, 0, 0, Math.PI / 2);
  // the front: big window to the street (painted view), the door with a bell, an OPEN sign, newspapers rack
  const view = plane(g, 5.2, 2.2, 90, (c) => { c.fillStyle = '#a8c8e0'; c.fillRect(-2.6, -1.1, 5.2, 2.2); c.fillStyle = '#8a5a44'; for (let i = 0; i < 6; i++) { const x = -2.6 + i * 0.9, h = 1.4 + (i % 3) * 0.3; c.fillRect(x, -0.6, 0.84, h); c.fillStyle = '#f2e8c8'; for (let k = 0; k < 8; k++) c.fillRect(x + 0.08 + (k % 4) * 0.19, -0.3 + Math.floor(k / 4) * 0.4, 0.12, 0.22); c.fillStyle = ['#8a5a44', '#a86a4a', '#7a4a3a'][(i + 1) % 3]; } c.fillStyle = '#6a6a70'; c.fillRect(-2.6, -1.1, 5.2, 0.5); c.fillStyle = '#e8c83a'; c.fillRect(-1.2, -0.95, 1.4, 0.3); }, 0, 1.25, 2.9, Math.PI, { fog: 0.1 });
  for (const x of [-2.6, -0.9, 0.9, 2.6]) put(g, tmesh(G.box(0.1, 2.4, 0.12), '#3a4a3a', O), x, 1.2, 2.95);
  put(g, tmesh(G.box(5.4, 0.12, 0.14), '#3a4a3a', O), 0, 2.4, 2.95); put(g, tmesh(G.box(5.4, 0.7, 0.14), '#5a8a7a', O), 0, 0.35, 2.95);
  plane(g, 0.6, 0.24, 400, (c) => { c.fillStyle = '#1a1720'; c.fillRect(-0.3, -0.12, 0.6, 0.24); txt(c, 'OPEN', 0, 0, 0.14, '#ff5a6a'); }, -1.6, 1.9, 2.86, Math.PI, { fog: 0, flash: 0 });
  put(g, tmesh(G.box(0.6, 0.9, 0.3), '#6a4630', O), 2.6, 0.45, 2.2); for (let i = 0; i < 3; i++) put(g, tmesh(G.box(0.55, 0.02, 0.28), '#ece6d6', { outline: 0.2 }), 2.6, 0.92 + i * 0.02, 2.2);
  const clerk = makeExtra(1701, { coat: '#3a6a5a', trousers: '#2a2e34', hair: '#1a1416' }); clerk.visible = false; g.add(clerk);
  g.userData = { slip, slipP, pencil, tscreen, term, clerkExtra: clerk };
  return g;
}
export function drawSlip(c, marks = 0) {
  c.fillStyle = '#fbf6ea'; c.fillRect(-0.06, -0.09, 0.12, 0.18); c.fillStyle = '#e8a0a8'; c.fillRect(-0.06, 0.07, 0.12, 0.02);
  for (let i = 0; i < 48; i++) { const x = -0.05 + (i % 8) * 0.0143, y = 0.055 - Math.floor(i / 8) * 0.02; c.strokeStyle = '#e8a0a8'; c.lineWidth = 0.0012; c.strokeRect(x - 0.0045, y - 0.006, 0.009, 0.012); }
  const pick = [4, 11, 12, 21, 24, 34]; for (let k = 0; k < Math.min(marks, 6); k++) { const i = pick[k]; c.fillStyle = '#1a1720'; c.fillRect(-0.05 + (i % 8) * 0.0143 - 0.004, 0.055 - Math.floor(i / 8) * 0.02 - 0.005, 0.008, 0.01); }
}

// ---------- 3. the New York street outside the shop (brick walk-ups, fire escapes, awning, cars, trees, hydrant) ----------
export const ST = { SHOP_DOOR: V(1.6, 0, -0.2), WALK_Z: 1.6 };
export function makeStreet17() {
  const g = new THREE.Group(), R = rng(173);
  put(g, tmesh(G.box(80, 0.18, 4), '#c8c0b4', { outline: 0.4, fog: 0.5 }), 0, 0.09, 1.8);
  put(g, tmesh(G.box(80, 0.02, 12), '#4a4a50', { outline: 0, fog: 0.6 }), 0, 0.0, 9.8);
  for (let x = -40; x < 40; x += 3) put(g, tmesh(G.box(1.6, 0.025, 0.14), '#e8e2d2', { outline: 0 }), x, 0.012, 9.8);
  put(g, tmesh(G.box(80, 0.18, 4), '#c8c0b4', { outline: 0.4, fog: 0.5 }), 0, 0.09, 17.8);
  const bricks = (W, Hh, base) => (c) => { c.fillStyle = base; c.fillRect(-W / 2, -Hh / 2, W, Hh); c.fillStyle = 'rgba(0,0,0,0.12)'; for (let y = -Hh / 2; y < Hh / 2; y += 0.12) c.fillRect(-W / 2, y, W, 0.012); c.fillStyle = '#f2e8c8'; for (let x = -W / 2 + 0.4; x < W / 2 - 0.3; x += 1.1) for (let y = -Hh / 2 + 4.2; y < Hh / 2 - 0.8; y += 3) { c.fillRect(x, y, 0.62, 1.3); c.fillStyle = '#5a6a8a'; c.fillRect(x + 0.06, y + 0.06, 0.5, 1.18); c.fillStyle = '#f2e8c8'; } };
  const row = (z, ry, seed) => { let x = -36; let i = 0; while (x < 36) { const w = 6 + R() * 3, h = 12 + R() * 9; const b = ['#9a5a44', '#a86a4a', '#7a4a3a', '#b8805a', '#8a6a5a'][(i + seed) % 5]; plane(g, w, h, 18, bricks(w, h, b), x + w / 2, h / 2, z, ry, { fog: 0.6 }); put(g, tmesh(G.box(w, 0.5, 0.6), '#5a4a40', { outline: 0.6, fog: 0.6 }), x + w / 2, h, z + (ry ? -0.3 : 0.3));
      for (let fl = 0; fl < 3; fl++) { const fy = 4.6 + fl * 3; put(g, tmesh(G.box(2.4, 0.06, 0.9), '#2a2a30', { outline: 0.5, fog: 0.6 }), x + w / 2, fy, z + (ry ? -0.5 : 0.5)); put(g, tmesh(G.box(2.4, 0.9, 0.04), '#2a2a30', { outline: 0.4, fog: 0.6 }), x + w / 2, fy + 0.45, z + (ry ? -0.95 : 0.95)); }
      x += w + 0.05; i++; } };
  row(-0.15, 0, 0); row(19.8, Math.PI, 2);
  // the shop front at x 0: awning, sign, windows, door
  put(g, tmesh(G.box(5.4, 3.0, 0.2), '#3a4a3a', O), 0, 1.5, -0.05);
  plane(g, 5.0, 2.0, 70, (c) => { c.fillStyle = '#c8e0e8'; c.fillRect(-2.5, -1, 5, 2); c.fillStyle = '#e8b830'; for (let i = 0; i < 8; i++) c.fillRect(-2.2 + i * 0.55, -0.9, 0.4, 0.5 + (i % 3) * 0.2); c.fillStyle = '#d8452f'; c.fillRect(-2.2, 0.3, 1.3, 0.5); }, -0.5, 1.4, 0.07, 0, { fog: 0.3 });
  const aw = new THREE.Group(); aw.position.set(0, 2.9, 0.6); g.add(aw);
  const awT = part(-2.8, -0.5, 2.8, 0.5, 120, (c) => { for (let i = 0; i < 14; i++) { c.fillStyle = i % 2 ? '#2f7a5a' : '#f2eee4'; c.fillRect(-2.8 + i * 0.4, -0.5, 0.4, 1); } }, { fog: 0.4 }); awT.rotation.x = -0.6; aw.add(awT);
  plane(g, 5.2, 0.6, 140, (c) => { c.fillStyle = '#1e3a2e'; c.fillRect(-2.6, -0.3, 5.2, 0.6); txt(c, 'DELI  &  GROCERY', 0, 0, 0.34, '#f2e8c8'); }, 0, 3.55, 0.1, 0, { fog: 0.3 });
  put(g, tmesh(G.box(0.95, 2.2, 0.06), '#2f4a3a', O), ST.SHOP_DOOR.x, 1.1, 0.06); put(g, new THREE.Mesh(G.box(0.7, 1.4, 0.02), glow('#d8ecf0', 0.7)), ST.SHOP_DOOR.x, 1.35, 0.1);
  // trees, lamp posts, hydrant, a bin, parked cars (plain), a yellow taxi without any marks
  for (let x = -30; x < 32; x += 9) { put(g, tmesh(G.cyl(0.12, 0.15, 3.2, 8), '#5a4030', { outline: 0.5, fog: 0.5 }), x + 4, 1.6, 3.4); for (let k = 0; k < 6; k++) put(g, tmesh(G.sphere(0.9, 10, 8), '#5a8a44', { outline: 0.8, fog: 0.5 }), x + 4 + Math.cos(k) * 0.7, 3.6 + (k % 2) * 0.5, 3.4 + Math.sin(k) * 0.7); }
  for (let x = -26; x < 30; x += 13) { put(g, tmesh(G.cyl(0.07, 0.09, 4.6, 8), '#2a2e34', { outline: 0.4 }), x, 2.3, 3.7); put(g, tmesh(G.box(0.7, 0.14, 0.3), '#2a2e34', { outline: 0.4 }), x, 4.6, 3.45); }
  put(g, tmesh(G.cyl(0.16, 0.18, 0.6, 10), '#c8322c', O), 3.6, 0.48, 3.3); put(g, tmesh(G.sphere(0.16, 10, 8), '#c8322c', O), 3.6, 0.8, 3.3);
  put(g, tmesh(G.cyl(0.3, 0.26, 0.85, 12), '#3a5a4a', O), -2.8, 0.6, 3.4);
  const cars = [];
  const car = (x, z, ry, body) => { const c = new THREE.Group(); c.position.set(x, 0, z); c.rotation.y = ry; g.add(c); put(c, tmesh(rbox(4.4, 0.7, 1.85, 0.28), body, { outline: 0.8, fog: 0.5 }), 0, 0.68, 0); put(c, tmesh(rbox(2.4, 0.6, 1.7, 0.24), body, { outline: 0.8, fog: 0.5 }), -0.2, 1.25, 0); put(c, tmesh(G.box(2.3, 0.44, 1.72), '#3a4a58', { outline: 0 }), -0.2, 1.27, 0); for (const [wx, wz] of [[-1.4, 0.85], [1.4, 0.85], [-1.4, -0.85], [1.4, -0.85]]) put(c, tmesh(G.cyl(0.36, 0.36, 0.24, 14), '#1d1d20', { outline: 0.4 }), wx, 0.36, wz, Math.PI / 2); cars.push(c); return c; };
  car(-9, 5.0, 0, '#3a5a8a'); car(-3.6, 5.0, 0, '#c8c4bc'); car(8, 5.0, 0, '#7a2a2a'); car(16, 5.0, 0, '#2a2a30');
  const taxi = car(-14, 8.6, 0, '#f2c030'); car(12, 13.0, Math.PI, '#5a6a5a'); car(-20, 15.0, Math.PI, '#e8e2d2');
  const crowd = []; for (let i = 0; i < 8; i++) { const e = makeExtra(1710 + i, { coat: ['#5a6a7a', '#8a3a34', '#3a4a3a', '#c8a050', '#2a2e34', '#6a5a7a', '#e8e2d2', '#4a6a8a'][i], trousers: ['#2a2e34', '#4a4a52', '#3a3a40'][i % 3], hair: ['#1a1416', '#4a3020', '#8a6a4a', '#2a2426'][i % 4] }); e.position.set(-14 + i * 4 + R() * 2, 0.18, 1.0 + R() * 1.6); e.rotation.y = R() < 0.5 ? Math.PI / 2 : -Math.PI / 2; g.add(e); crowd.push(e); }
  g.userData = { taxi, cars, crowd };
  return g;
}

// ---------- 4. his house on a New Jersey street (two-storey wooden houses, porches, trees) in four seasons ----------
export const NJ = { PORCH: V(0, 0.62, 1.2), STEP: V(0, 0, 2.6), DOOR: V(0, 0.62, 0.25), WIN: V(1.6, 1.9, 0.02) };
export function makeNJ() {
  const g = new THREE.Group(), R = rng(174);
  const grass = part(-60, -40, 60, 40, 6, (c) => { c.fillStyle = '#6a9a4a'; c.fillRect(-60, -40, 120, 80); }, { fog: 0.6 }); grass.rotation.x = -Math.PI / 2; g.add(grass);
  const snow = part(-60, -40, 60, 40, 6, (c) => { c.fillStyle = '#eef2f6'; c.fillRect(-60, -40, 120, 80); }, { fog: 0.6 }); snow.rotation.x = -Math.PI / 2; snow.position.y = 0.01; g.add(snow);
  put(g, tmesh(G.box(120, 0.02, 7), '#4a4a50', { outline: 0, fog: 0.6 }), 0, 0.02, 9.5);
  put(g, tmesh(G.box(120, 0.12, 1.8), '#c8c0b4', { outline: 0.3, fog: 0.6 }), 0, 0.06, 5.0);
  put(g, tmesh(G.box(1.4, 0.04, 2.6), '#b8b0a0', { outline: 0.3 }), 0, 0.02, 3.6);
  const roofs = [];
  const house = (x, body, trim, roof, main = false) => {
    const h = new THREE.Group(); h.position.set(x, 0, -2.2); g.add(h);
    put(h, tmesh(G.box(5.6, 5.0, 5.0), body, { outline: 1.0, fog: 0.5 }), 0, 2.5, 0);
    const sid = part(-2.8, 0, 2.8, 5, 50, (c) => { c.fillStyle = body; c.fillRect(-2.8, 0, 5.6, 5); c.fillStyle = 'rgba(0,0,0,0.08)'; for (let y = 0; y < 5; y += 0.18) c.fillRect(-2.8, y, 5.6, 0.02); c.fillStyle = trim; for (const [wx, wy] of [[-1.6, 1.4], [1.6, 1.4], [-1.6, 3.4], [1.6, 3.4], [0, 3.4]]) { c.fillRect(wx - 0.45, wy - 0.55, 0.9, 1.1); c.fillStyle = '#5a6a8a'; c.fillRect(wx - 0.36, wy - 0.46, 0.72, 0.92); c.fillStyle = trim; } }, { fog: 0.5 });
    sid.position.set(0, 2.5, 2.51); h.add(sid);
    const rf = put(h, tmesh(new THREE.ConeGeometry(4.4, 2.6, 4, 1), roof, { outline: 1.0, fog: 0.5 }), 0, 6.3, 0, 0, Math.PI / 4, 0, 1, 1, 0.82); roofs.push(rf);
    put(h, tmesh(G.box(5.8, 0.16, 2.2), '#8a7a6a', { outline: 0.6 }), 0, NJ.PORCH.y - 0.08, 3.5);
    put(h, tmesh(G.box(5.8, 0.14, 2.3), trim, { outline: 0.6 }), 0, 2.9, 3.5);
    for (const px of [-2.7, -0.9, 0.9, 2.7]) put(h, tmesh(G.cyl(0.08, 0.08, 2.3, 8), trim, { outline: 0.5 }), px, 1.75, 4.5);
    put(h, tmesh(G.box(5.6, 0.08, 0.06), trim, { outline: 0.4 }), 0, 1.4, 4.55);
    for (let i = 0; i < 3; i++) put(h, tmesh(G.box(1.4, 0.2, 0.36), '#9a8a7a', { outline: 0.4 }), 0, 0.1 + i * 0.2, 5.0 - i * 0.3);
    put(h, tmesh(G.box(1.0, 2.1, 0.08), main ? '#7a2a2a' : '#3a4a5a', { outline: 0.5 }), 0, NJ.PORCH.y + 1.05, 2.52);
    if (main) { put(h, tmesh(G.box(1.3, 0.12, 0.6), '#5a4030', { outline: 0.3 }), 1.8, NJ.PORCH.y + 0.45, 4.0); put(h, tmesh(G.box(1.3, 0.08, 0.5), '#5a4030', { outline: 0.3 }), 1.8, NJ.PORCH.y + 0.22, 4.0); }
    return h;
  };
  const main = house(0, '#e8dcc0', '#f6f2e8', '#5a4a4a', true);
  [[-7, '#9ab0c8', '#f2eee4', '#3a3a40'], [7, '#d8b890', '#f2eee4', '#4a3a3a'], [-14, '#b8c8a8', '#f2eee4', '#3a3a40'], [14, '#c8a8a0', '#f2eee4', '#4a4a50'], [-21, '#e8e2d2', '#5a6a7a', '#3a3a40'], [21, '#a8b8c8', '#f2eee4', '#3a3a40']].forEach(([x, b, t, r]) => house(x, b, t, r));
  for (let i = 0; i < 6; i++) { const z = 17 + R() * 4, x = -24 + i * 9.5; put(g, tmesh(G.box(6, 5, 4), ['#c8b8a0', '#a8b8c8', '#d8c8b0'][i % 3], { outline: 1.0, fog: 0.6 }), x, 2.5, z); put(g, tmesh(new THREE.ConeGeometry(4.2, 2.4, 4, 1), '#4a4a50', { outline: 1.0, fog: 0.6 }), x, 6.2, z, 0, Math.PI / 4); }
  // trees with leaves that change colour (season), a mailbox, a parked car, a fence
  const leaves = [], leafM = [];
  for (let i = 0; i < 9; i++) { const x = -26 + i * 6.5 + (i === 4 ? 2.5 : 0), z = 6.2; put(g, tmesh(G.cyl(0.18, 0.24, 3.4, 8), '#5a4030', { outline: 0.6, fog: 0.5 }), x, 1.7, z); for (let k = 0; k < 7; k++) leafM.push(M4(x + Math.cos(k * 1.7) * 0.9, 3.8 + (k % 3) * 0.5, z + Math.sin(k * 1.7) * 0.9, 1.1, 0.9, 1.1)); }
  const crowns = { summer: '#5a8a44', autumn: '#d8782a', spring: '#9ac860' }; const crown = {};
  for (const k in crowns) { crown[k] = tinst(G.sphere(1, 10, 8), crowns[k], leafM, null, { outline: 0.8, fog: 0.5 }); g.add(crown[k]); leaves.push(crown[k]); }
  put(g, tmesh(G.cyl(0.05, 0.05, 1.1, 6), '#2a2a30', { outline: 0.3 }), 1.6, 0.55, 4.6); put(g, tmesh(rbox(0.25, 0.25, 0.45, 0.08), '#2a2a30', { outline: 0.4 }), 1.6, 1.2, 4.6);
  for (let x = -3; x < 3.1; x += 0.3) if (Math.abs(x) > 0.8) put(g, tmesh(G.box(0.08, 0.8, 0.05), '#f2eee4', { outline: 0.3 }), x, 0.4, 4.3);
  put(g, tmesh(G.box(6, 0.06, 0.05), '#f2eee4', { outline: 0.3 }), 0, 0.65, 4.3);
  const winGlow = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 1.0), glow('#ffd890', 0.0, true)); winGlow.position.set(1.6, 1.4, 0.32); main.add(winGlow);
  const winGlow2 = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 1.0), glow('#ffd890', 0.0, true)); winGlow2.position.set(-1.6, 1.4, 0.32); main.add(winGlow2);
  const flakes = new THREE.Group(); for (let i = 0; i < 160; i++) { const f = new THREE.Mesh(G.sphere(0.03, 6, 4), glow('#ffffff', 0.9)); f.userData.p = V(-10 + R() * 20, R() * 9, -2 + R() * 12); flakes.add(f); } g.add(flakes);
  const season = (s) => {
    for (const k in crown) crown[k].visible = k === s;
    snow.visible = s === 'winter'; grass.visible = s !== 'winter'; flakes.visible = s === 'winter';
  };
  g.userData = { season, crown, winGlow, winGlow2, flakes, main };
  return g;
}

// ---------- 5. the prize-claims office: plain counter windows, a clerk, a screen, chairs, plants (no brand, no logo) ----------
export const OF = { CLERK: V(0, 0, -1.9), WIN_Z: -1.2, CLAIM: V(0, 0, -0.45), DESK_Y: 1.02, SCREEN: V(-0.45, 1.3, -1.55), DOOR: V(3.0, 0, 3.0) };
export function makeClaims() {
  const g = new THREE.Group(), R = rng(175);
  const floor = part(-5, -4, 5, 4, 50, (c) => { c.fillStyle = '#b8b4ac'; c.fillRect(-5, -4, 10, 8); c.fillStyle = '#a8a49c'; for (let x = -5; x < 5; x += 0.5) c.fillRect(x, -4, 0.02, 8); }, { fog: 0.4 });
  floor.rotation.x = -Math.PI / 2; g.add(floor);
  const wallC = (W) => (c) => { c.fillStyle = '#dfe6e8'; c.fillRect(-W / 2, -1.5, W, 3); c.fillStyle = '#3a6a8a'; c.fillRect(-W / 2, -1.5, W, 0.12); };
  plane(g, 10, 3, 40, wallC(10), 0, 1.5, -3.2); plane(g, 8, 3, 40, wallC(8), -5, 1.5, 0, Math.PI / 2); plane(g, 8, 3, 40, wallC(8), 5, 1.5, 0, -Math.PI / 2);
  put(g, tmesh(G.box(10, 0.05, 8), '#f2f2ee', { outline: 0, fog: 0.4 }), 0, 3.02, 0);
  for (let i = 0; i < 4; i++) put(g, new THREE.Mesh(G.box(1.5, 0.02, 0.3), glow('#fbfaf2')), -3 + i * 2, 2.98, 0);
  // the counter with three windows (glass partitions), the clerk's desk, computer screen, stamp, papers
  put(g, tmesh(G.box(7, 1.0, 0.7), '#c8ccd0', O), 0, 0.5, OF.WIN_Z);
  put(g, tmesh(G.box(7.1, 0.05, 0.8), '#e8e4dc', O), 0, OF.DESK_Y, OF.WIN_Z);
  for (const x of [-3.5, -1.2, 1.2, 3.5]) put(g, tmesh(G.box(0.08, 1.4, 0.08), '#8a9098', { outline: 0.3 }), x, 1.75, OF.WIN_Z);
  put(g, tmesh(G.box(7, 0.08, 0.1), '#8a9098', { outline: 0.3 }), 0, 2.45, OF.WIN_Z);
  for (const x of [-2.35, 0, 2.35]) { put(g, new THREE.Mesh(G.box(2.2, 1.3, 0.02), glow('#d8eef4', 0.18)), x, 1.72, OF.WIN_Z); plane(g, 0.9, 0.22, 300, (c) => { c.fillStyle = '#3a6a8a'; c.fillRect(-0.45, -0.11, 0.9, 0.22); txt(c, 'CLAIMS', 0, 0, 0.13, '#ffffff'); }, x, 2.6, OF.WIN_Z + 0.02); }
  const scr = new THREE.Group(); scr.position.copy(OF.SCREEN); g.add(scr);
  put(scr, tmesh(rbox(0.5, 0.34, 0.05, 0.02), '#2a2e34', O), 0, 0, 0); put(scr, tmesh(G.box(0.06, 0.25, 0.06), '#2a2e34', { outline: 0.3 }), 0, -0.25, -0.02);
  const screen = part(-0.22, -0.15, 0.22, 0.15, 1200, (c) => drawCheck(c, 0), { fog: 0, flash: 0 }); screen.position.set(0, 0, 0.028); scr.add(screen);
  put(g, tmesh(G.box(1.2, 0.04, 0.5), '#9a8a6a', O), 0.4, 0.76, OF.CLERK.z + 0.25); // the clerk's desk behind the window
  for (let i = 0; i < 4; i++) put(g, tmesh(G.box(0.22, 0.004, 0.3), '#f6f2e6', { outline: 0.15 }), 0.6 + i * 0.03, OF.DESK_Y + 0.006 + i * 0.002, OF.WIN_Z + 0.05, 0, 0.1 * i, 0);
  put(g, tmesh(G.cyl(0.03, 0.04, 0.09, 10), '#3a3a40', { outline: 0.3 }), -0.9, OF.DESK_Y + 0.05, OF.WIN_Z - 0.1);
  // waiting chairs, plants, plain posters (shapes only), a water cooler, the entrance door
  for (let i = 0; i < 5; i++) { const x = -3 + i * 0.6; put(g, tmesh(rbox(0.5, 0.06, 0.45, 0.02), '#3a6a8a', O), x, 0.46, 2.4); put(g, tmesh(rbox(0.5, 0.45, 0.05, 0.02), '#3a6a8a', O), x, 0.72, 2.62); put(g, tmesh(G.cyl(0.02, 0.02, 0.44, 6), '#8a9098', { outline: 0.2 }), x, 0.22, 2.4); }
  for (const [x, z] of [[-4.5, -2.6], [4.5, -2.6], [-4.4, 2.8]]) { put(g, tmesh(G.cyl(0.25, 0.2, 0.5, 12), '#c87a4a', O), x, 0.25, z); for (let k = 0; k < 9; k++) put(g, tmesh(G.sphere(0.2, 10, 8), '#4a7a44', { outline: 0.4 }), x + Math.cos(k) * 0.2, 0.6 + (k % 3) * 0.25, z + Math.sin(k) * 0.2); }
  for (let i = 0; i < 3; i++) plane(g, 0.9, 1.2, 150, (c) => { c.fillStyle = ['#e8b830', '#5a9a8a', '#d8452f'][i]; c.fillRect(-0.45, -0.6, 0.9, 1.2); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(0, 0.15, 0.25, 0, 7); c.fill(); c.fillRect(-0.3, -0.4, 0.6, 0.12); }, -2.5 + i * 2.5, 1.8, -3.17);
  put(g, tmesh(G.cyl(0.18, 0.18, 1.0, 12), '#e8eef2', O), 4.5, 0.5, 1.2); put(g, tmesh(G.cyl(0.16, 0.16, 0.4, 12), '#a8d0e8', { outline: 0.3, fog: 0.4 }), 4.5, 1.2, 1.2);
  put(g, tmesh(G.box(1.2, 2.3, 0.08), '#8a9098', O), OF.DOOR.x, 1.15, 3.96); put(g, new THREE.Mesh(G.box(0.9, 1.9, 0.02), glow('#e8f4f8', 0.8)), OF.DOOR.x, 1.2, 3.92);
  const clerk2 = makeExtra(1720, { coat: '#5a7a9a', trousers: '#2a2e34', hair: '#4a3020' }); clerk2.position.set(-2.35, 0, OF.CLERK.z); g.add(clerk2);
  g.userData = { screen };
  return g;
}
export function drawCheck(c, k) {
  c.fillStyle = '#1e3a64'; c.fillRect(-0.22, -0.15, 0.44, 0.3);
  for (let i = 0; i < 6; i++) { const x = -0.15 + i * 0.06; c.fillStyle = k > i / 6 ? '#e8b830' : '#f2eee4'; c.beginPath(); c.arc(x, 0.05, 0.022, 0, 7); c.fill(); txt(c, NUMS[i], x, 0.05, 0.02, '#1a1720'); }
  if (k >= 1) { c.fillStyle = '#3a9a5a'; c.fillRect(-0.16, -0.11, 0.32, 0.08); txt(c, 'WINNER', 0, -0.07, 0.05, '#ffffff'); }
}
