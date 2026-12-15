// 3D toon sets for Day 23 (Jessica McClure, Midland, Texas, 14-16 October 1987: an 18-month-old girl falls into an old
// well with an opening about 8 inches wide in her aunt's backyard and is stuck about 22 feet down; rescuers drill a second
// shaft next to the well and tunnel across through hard rock; a microphone lets them hear her singing; after 58 hours a
// paramedic brings her up, live on TV). Owner rules: she is a child, keep it gentle (no pain, no fall shown, no injuries);
// dense sets; no logos (plain TV vans, a plain red fire engine, a plain white ambulance with an orange stripe and NO red
// cross), no flags, no faces in the sky, no big centre counters.
// Sets: the backyard (house, chain-link fence, swing set, sandbox, toys, clothesline, mesquite tree, the neighbours, flat
// West Texas with pump jacks; rescue mode: the drill rig over the second shaft, dirt piles, floodlights, generators, plain
// tape, rescuers, the crowd, TV vans, fire engine, ambulance), the cutaway (earth layers cut open: the narrow well, the
// second shaft, the tunnel, the yard on top), a 1987 living room with a TV, a sunny garden (the twist, years later).
import * as THREE from 'three';
import { rng } from './draw.js';
import { part } from './layer.js';
import { tmesh, tinst, G, rbox } from './toon.js';
import { put } from './sets_ep3.js';
import { makeExtra } from './sets_ep2.js';
import { makeMiner } from './sets_ep12.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const glow = (c, op = 1, add = false) => new THREE.MeshBasicMaterial({ color: c, transparent: op < 1 || add, opacity: op, depthWrite: !(op < 1 || add), blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, fog: false });
const M4 = (x, y, z, sx, sy, sz, ry = 0, rx = 0, rz = 0) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(sx, sy, sz));
const col = (h) => new THREE.Color(h);
const plane = (g, w, h, ppm, draw, x, y, z, ry = 0, opts = { fog: 0.3 }) => { const p = part(-w / 2, -h / 2, w / 2, h / 2, ppm, draw, opts); p.position.set(x, y, z); p.rotation.y = ry; g.add(p); return p; };
const UP = V(0, 1, 0);
export function rod23(parent, r, c, ol = 0.25) {
  const m = tmesh(G.cyl(r, r, 1, 6), c, { outline: ol }); parent.add(m);
  m.userData.move = (a, b) => { const d = b.clone().sub(a), L = Math.max(1e-4, d.length()); m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(UP, d.multiplyScalar(1 / L)); m.scale.set(1, L, 1); };
  return m;
}

// ===================== small builders =====================
function house(g, x, z, w, d, wall, roof, ry = 0, R = Math.random) {
  const h = new THREE.Group(); h.position.set(x, 0, z); h.rotation.y = ry; g.add(h);
  put(h, tmesh(G.box(w, 2.7, d), wall, { outline: 1, fog: 0.6 }), 0, 1.35, 0);
  const s = new THREE.Shape(); s.moveTo(-w / 2 - 0.4, 0); s.lineTo(w / 2 + 0.4, 0); s.lineTo(0, 1.3); s.closePath();
  const rg = new THREE.ExtrudeGeometry(s, { depth: d + 0.8, bevelEnabled: false }); rg.translate(0, 0, -(d + 0.8) / 2);
  put(h, tmesh(rg, roof, { outline: 1, fog: 0.6 }), 0, 2.7, 0, 0, Math.PI / 2, 0, d / w * 0.9 + 0.2, 1, w / (d + 0.8));
  for (const sx of [-1, 1]) put(h, tmesh(G.box(1.0, 0.9, 0.06), '#6a8aa0', { outline: 0.5, fog: 0.6 }), sx * w * 0.28, 1.5, d / 2 + 0.02);
  put(h, tmesh(G.box(0.9, 2.0, 0.06), ['#8a5a3a', '#4a6a5a', '#7a3a3a'][Math.floor(R() * 3)], { outline: 0.5, fog: 0.6 }), 0, 1.0, d / 2 + 0.02);
  return h;
}
export function swingSet(g, x, z, ry = 0, c = '#4a7ab0') {
  const s = new THREE.Group(); s.position.set(x, 0, z); s.rotation.y = ry; g.add(s);
  const o = { outline: 0.6, fog: 0.4 };
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) put(s, tmesh(G.cyl(0.04, 0.04, 2.3, 10), c, o), sx * 1.5, 1.1, sz * 0.5, sz * 0.22, 0, 0);
  put(s, tmesh(G.cyl(0.05, 0.05, 3.2, 12), c, o), 0, 2.2, 0, 0, 0, Math.PI / 2);
  const seats = [];
  for (const sx of [-0.7, 0.5]) {
    const sw = new THREE.Group(); sw.position.set(sx, 2.18, 0); s.add(sw); seats.push(sw);
    for (const d of [-0.2, 0.2]) put(sw, tmesh(G.cyl(0.006, 0.006, 1.75, 5), '#8a8e94', { outline: 0.2, fog: 0.4 }), d, -0.88, 0);
    put(sw, tmesh(rbox(0.46, 0.04, 0.18, 0.015), '#d8452f', { outline: 0.5, fog: 0.4 }), 0, -1.76, 0);
  }
  // a little slide on the end
  put(s, tmesh(G.box(0.5, 0.04, 2.2), '#e8c040', o), 2.3, 0.7, 0.9, 0.6, 0, 0);
  put(s, tmesh(G.box(0.06, 1.5, 0.06), c, o), 2.05, 0.75, 0); put(s, tmesh(G.box(0.06, 1.5, 0.06), c, o), 2.55, 0.75, 0);
  s.userData = { seats, sway(tv) { seats.forEach((w, i) => { w.rotation.x = 0.12 * Math.sin(tv * 1.3 + i * 2); }); } };
  return s;
}
function tree(g, x, z, s = 1, seed = 1, c = ['#6a8a4a', '#7a9a50', '#5a7a40']) {
  const R = rng(seed), t = new THREE.Group(); t.position.set(x, 0, z); t.scale.setScalar(s); g.add(t);
  put(t, tmesh(G.cyl(0.14, 0.22, 2.2, 8), '#5a4232', { outline: 1, fog: 0.5 }), 0, 1.1, 0, 0.1, 0, 0.12);
  for (let i = 0; i < 3; i++) put(t, tmesh(G.cyl(0.06, 0.09, 1.3, 6), '#5a4232', { outline: 0.7, fog: 0.5 }), Math.cos(i * 2.1) * 0.4, 2.2, Math.sin(i * 2.1) * 0.4, Math.sin(i * 2.1) * 0.6, 0, -Math.cos(i * 2.1) * 0.6);
  for (let i = 0; i < 7; i++) { const a = i * 0.9 + R(), r = 0.4 + R() * 1.0; put(t, tmesh(G.sphere(0.9 + R() * 0.5, 14, 10), c[i % 3], { outline: 1, fog: 0.5 }), Math.cos(a) * r, 2.8 + R() * 0.7, Math.sin(a) * r, 0, 0, 0, 1.3, 0.6, 1.2); }
  return t;
}
function pumpJack(g, x, z, ry, s = 1) {
  const p = new THREE.Group(); p.position.set(x, 0, z); p.rotation.y = ry; p.scale.setScalar(s); g.add(p);
  const o = { outline: 1, fog: 0.8 };
  put(p, tmesh(G.box(5, 0.4, 1.4), '#6a6460', o), 0, 0.2, 0);
  for (const sz of [-1, 1]) put(p, tmesh(G.box(0.25, 3.2, 0.25), '#7a7a72', o), 0, 1.9, sz * 0.4, sz * 0.15, 0, 0);
  const beam = new THREE.Group(); beam.position.set(0, 3.4, 0); p.add(beam);
  put(beam, tmesh(G.box(5.5, 0.4, 0.35), '#c8a83a', o), 0, 0, 0);
  put(beam, tmesh(G.box(0.4, 1.6, 0.5), '#c8a83a', o), 2.9, -0.4, 0, 0, 0, 0.2);
  put(p, tmesh(G.cyl(0.6, 0.6, 0.4, 16), '#5a5450', o), -2.0, 1.0, 0, Math.PI / 2, 0, 0);
  g.userData.jacks = g.userData.jacks || []; g.userData.jacks.push(beam);
  return p;
}
export function pumpAll(g, tv) { (g.userData.jacks || []).forEach((b, i) => { b.rotation.z = 0.22 * Math.sin(tv * 1.1 + i * 1.7); }); }

// chain-link fence: posts, a top rail and a see-through mesh panel, from A to B
function chainLink(g, A, B, h = 1.25) {
  const d = B.clone().sub(A), L = d.length(), a = Math.atan2(d.x, d.z);
  const n = Math.max(1, Math.round(L / 2.5)), posts = [];
  for (let i = 0; i <= n; i++) { const p = A.clone().addScaledVector(d, i / n); posts.push(M4(p.x, h / 2, p.z, 0.05, h, 0.05)); }
  g.add(tinst(G.cyl(1, 1, 1, 8), '#9a9ea4', posts, null, { outline: 0.4, fog: 0.5 }));
  const m = A.clone().lerp(B, 0.5);
  put(g, tmesh(G.cyl(0.025, 0.025, L, 6), '#9a9ea4', { outline: 0.3, fog: 0.5 }), m.x, h, m.z, Math.PI / 2, a, 0);
  const mesh = part(-L / 2, 0, L / 2, h, 60, (c) => { c.strokeStyle = 'rgba(150,156,164,0.75)'; c.lineWidth = 0.012; for (let x = -L / 2 - h; x < L / 2 + h; x += 0.06) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x + h, h); c.stroke(); c.beginPath(); c.moveTo(x, h); c.lineTo(x + h, 0); c.stroke(); } }, { fog: 0.4 });
  mesh.position.set(m.x, 0, m.z); mesh.rotation.y = a - Math.PI / 2; mesh.material.side = THREE.DoubleSide; mesh.material.transparent = true; g.add(mesh);
}

// ===================== the backyard =====================
export const YD = { WELL: V(0, 0, 0), SHAFT: V(1.6, 0, 0), HOUSE_Z: -10, FENCE: 10, PORCH: V(-1.5, 0, -9.2) };
export function makeRig23() {
  // a truck-mounted drill (no logos): the truck lies along +x, the mast stands over the shaft, the rod goes down the hole
  const g = new THREE.Group(), o = { outline: 0.8, fog: 0.5 };
  put(g, tmesh(rbox(5.6, 1.0, 2.4, 0.1), '#d8b43a', o), 4.4, 1.0, 0);
  put(g, tmesh(rbox(1.9, 1.5, 2.3, 0.15), '#d8b43a', o), 8.0, 1.75, 0); put(g, tmesh(G.box(0.05, 0.7, 2.0), '#2a3a4a', { outline: 0.3, fog: 0.5 }), 7.04, 2.05, 0);
  for (const x of [2.9, 4.4, 7.6]) for (const s of [-1, 1]) put(g, tmesh(G.cyl(0.5, 0.5, 0.4, 16), '#2a2a2a', o), x, 0.5, s * 1.15, Math.PI / 2, 0, 0);
  const H = 9, lat = [];
  for (const [dx, dz] of [[-0.35, -0.35], [0.35, -0.35], [0.35, 0.35], [-0.35, 0.35]]) lat.push(M4(0.75 + dx, H / 2 + 0.4, dz, 0.12, H, 0.12));
  for (let k = 0; k < H / 1.2; k++) { const y = 1.0 + k * 1.2; lat.push(M4(0.75, y, 0.35, 0.75, 0.06, 0.06, 0, 0, k % 2 ? 0.9 : -0.9)); lat.push(M4(0.75, y, -0.35, 0.75, 0.06, 0.06, 0, 0, k % 2 ? -0.9 : 0.9)); lat.push(M4(0.4, y, 0, 0.06, 0.06, 0.75, 0, k % 2 ? 0.9 : -0.9)); lat.push(M4(1.1, y, 0, 0.06, 0.06, 0.75, 0, k % 2 ? -0.9 : 0.9)); }
  g.add(tinst(G.box(1, 1, 1), '#d8b43a', lat, null, { outline: 0.5, fog: 0.5 }));
  put(g, tmesh(G.box(0.9, 0.25, 0.9), '#d8b43a', o), 0.4, H + 0.5, 0); // crown block
  const head = put(g, tmesh(rbox(0.7, 0.6, 0.7, 0.08), '#8a8e94', o), 0, 3.6, 0);
  const rodM = put(g, tmesh(G.cyl(0.08, 0.08, 4.5, 12), '#6a6e74', { outline: 0.5, fog: 0.5 }), 0, 1.2, 0);
  put(g, tmesh(G.cyl(0.04, 0.04, H - 3, 6), '#2a2a2e', { outline: 0.2, fog: 0.5 }), 0, 3.9 + (H - 3.9) / 2, 0);
  put(g, tmesh(G.box(0.9, 0.12, 0.9), '#5a5450', o), 0.75, 0.25, 0); // rotary table / platform
  const rack = []; for (let i = 0; i < 9; i++) rack.push(M4(3.2 + (i % 3) * 0.22, 1.65 + Math.floor(i / 3) * 0.2, -0.6, 0.1, 4, 0.1, 0, 0, Math.PI / 2)); g.add(tinst(G.cyl(1, 1, 1, 8), '#7a7e84', rack, null, { outline: 0.4, fog: 0.5 }));
  // the control post at the back of the truck
  put(g, tmesh(G.box(0.6, 0.9, 0.4), '#5a5e64', o), 2.0, 1.95, -0.95); put(g, tmesh(G.box(0.5, 0.3, 0.05), '#2a3036', { outline: 0.3, fog: 0.5 }), 2.0, 2.2, -0.74);
  g.userData = { head, rod: rodM, CTRL: V(2.0, 2.0, -0.74), set(k, tv = 0) { head.position.y = 3.6 - 1.6 * k; rodM.position.y = 1.2 - 1.6 * k; rodM.rotation.y = tv * 6; } };
  return g;
}
function vanTV(c, seed) {
  const g = new THREE.Group(), o = { outline: 0.8, fog: 0.5 };
  put(g, tmesh(rbox(2.0, 2.1, 4.8, 0.2), c, o), 0, 1.35, 0);
  put(g, tmesh(G.box(1.8, 0.6, 0.05), '#2a3a4a', { outline: 0.3, fog: 0.5 }), 0, 1.85, 2.41);
  for (const z of [-1.6, 1.5]) for (const s of [-1, 1]) put(g, tmesh(G.cyl(0.36, 0.36, 0.3, 14), '#2a2a2a', o), s * 0.95, 0.36, z, 0, 0, Math.PI / 2);
  put(g, tmesh(G.box(2.02, 0.16, 4.82), seed % 2 ? '#3a6ab8' : '#d8682a', { outline: 0.3, fog: 0.5 }), 0, 1.0, 0); // a plain stripe
  const mh = 3 + (seed % 3); put(g, tmesh(G.cyl(0.06, 0.08, mh, 8), '#c8ccd0', o), 0, 2.4 + mh / 2, -1.6);
  put(g, tmesh(G.sphere(0.5, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2.4), '#e8e8e4', o), 0, 2.4 + mh, -1.6, -1.1, seed, 0);
  return g;
}
function fireEngine() {
  const g = new THREE.Group(), o = { outline: 0.9, fog: 0.5 };
  put(g, tmesh(rbox(2.4, 2.2, 7.5, 0.15), '#c8322a', o), 0, 1.5, -0.8); put(g, tmesh(rbox(2.4, 2.0, 2.2, 0.2), '#c8322a', o), 0, 1.6, 3.9);
  put(g, tmesh(G.box(2.2, 0.7, 0.05), '#2a3a4a', { outline: 0.3, fog: 0.5 }), 0, 2.1, 5.01);
  put(g, tmesh(G.box(0.8, 0.2, 7), '#e8e4dc', o), 0, 2.85, -0.8); for (let i = 0; i < 14; i++) put(g, tmesh(G.box(0.8, 0.06, 0.06), '#e8e4dc', { outline: 0.2, fog: 0.5 }), 0, 2.95, -4 + i * 0.5);
  put(g, tmesh(G.box(2.42, 0.12, 9.6), '#e8e4dc', { outline: 0.3, fog: 0.5 }), 0, 1.0, 0.2);
  for (const z of [-3.4, -2.2, 3.6]) for (const s of [-1, 1]) put(g, tmesh(G.cyl(0.5, 0.5, 0.35, 16), '#2a2a2a', o), s * 1.15, 0.5, z, 0, 0, Math.PI / 2);
  const bar = [put(g, new THREE.Mesh(G.box(0.5, 0.18, 0.3), glow('#ff4030')), -0.5, 2.72, 4.4), put(g, new THREE.Mesh(G.box(0.5, 0.18, 0.3), glow('#ff4030')), 0.5, 2.72, 4.4)];
  g.userData.bar = bar; return g;
}
function ambulance() {
  const g = new THREE.Group(), o = { outline: 0.9, fog: 0.5 };
  put(g, tmesh(rbox(2.2, 2.3, 4.2, 0.15), '#f2f0ea', o), 0, 1.55, -0.9); put(g, tmesh(rbox(2.1, 1.6, 1.8, 0.2), '#f2f0ea', o), 0, 1.2, 2.1);
  put(g, tmesh(G.box(2.24, 0.25, 6.0), '#e8743b', { outline: 0.3, fog: 0.5 }), 0, 1.25, 0);
  put(g, tmesh(G.box(1.9, 0.6, 0.05), '#2a3a4a', { outline: 0.3, fog: 0.5 }), 0, 1.6, 3.01);
  for (const z of [-2.2, 2.0]) for (const s of [-1, 1]) put(g, tmesh(G.cyl(0.42, 0.42, 0.32, 14), '#2a2a2a', o), s * 1.05, 0.42, z, 0, 0, Math.PI / 2);
  const bar = [put(g, new THREE.Mesh(G.box(0.4, 0.16, 0.25), glow('#ff4030')), -0.5, 2.78, 0.9), put(g, new THREE.Mesh(G.box(0.4, 0.16, 0.25), glow('#f4f4f0')), 0.5, 2.78, 0.9)];
  g.userData.bar = bar; return g;
}
function pickup(c) {
  const g = new THREE.Group(), o = { outline: 0.8, fog: 0.5 };
  put(g, tmesh(rbox(1.9, 0.75, 5.0, 0.12), c, o), 0, 0.85, 0); put(g, tmesh(rbox(1.8, 0.75, 1.6, 0.15), c, o), 0, 1.55, 0.5);
  put(g, tmesh(G.box(1.6, 0.5, 0.05), '#2a3a4a', { outline: 0.3, fog: 0.5 }), 0, 1.6, 1.31);
  for (const z of [-1.6, 1.6]) for (const s of [-1, 1]) put(g, tmesh(G.cyl(0.38, 0.38, 0.28, 14), '#2a2a2a', o), s * 0.92, 0.38, z, 0, 0, Math.PI / 2);
  return g;
}

export function makeYard23() {
  const g = new THREE.Group(), R = rng(2301), o = { outline: 1, fog: 0.5 };
  // the wide flat land + a dusty yard with patchy dry grass
  put(g, tmesh(G.cyl(700, 700, 0.2, 48), '#c8b088', { outline: 0, fog: 0.9 }), 0, -0.11, 0);
  const yard = part(-11, -11, 11, 11, 40, (c) => {
    c.fillStyle = '#c8b48c'; c.fillRect(-11, -11, 22, 22);
    const r = rng(77); for (let i = 0; i < 600; i++) { c.fillStyle = ['rgba(150,160,90,0.35)', 'rgba(170,170,100,0.3)', 'rgba(130,110,80,0.18)', 'rgba(200,180,140,0.3)'][i % 4]; c.beginPath(); c.ellipse(-11 + r() * 22, -11 + r() * 22, 0.2 + r() * 0.9, 0.1 + r() * 0.5, r() * 3, 0, 7); c.fill(); }
  }, { fog: 0.2 });
  yard.rotation.x = -Math.PI / 2; yard.position.y = 0.002; g.add(yard);
  const tufts = [], tc = []; for (let i = 0; i < 2600; i++) { const rr = Math.sqrt(R()) * 10.5, a = R() * 7, x = Math.cos(a) * rr, z = Math.sin(a) * rr; if (Math.hypot(x, z) < 0.18 || Math.hypot(x - 1.6, z) < 0.6) continue; const s = 0.04 + R() * 0.09; tufts.push(M4(x, s * 0.5, z, s * 0.6, s * (1.2 + R()), s * 0.6, R() * 6)); tc.push(col(['#9aa058', '#b0a860', '#8a9050', '#c0b070'][i % 4])); }
  for (let i = 0; i < 500; i++) { const rr = 0.18 + R() * 1.2, a = R() * 7; const s = 0.03 + R() * 0.05; tufts.push(M4(Math.cos(a) * rr, s * 0.5, Math.sin(a) * rr, s * 0.5, s * (1.4 + R()), s * 0.5, R() * 6)); tc.push(col(['#9aa058', '#b0a860', '#8a9050'][i % 3])); }
  g.add(tinst(G.cyl(0, 1, 1, 4), '#ffffff', tufts, tc, { outline: 0.3, fog: 0.4 }));
  const peb = []; for (let i = 0; i < 260; i++) { const rr = Math.sqrt(R()) * 9, a = R() * 7, s = 0.02 + R() * 0.05; peb.push(M4(Math.cos(a) * rr, s * 0.3, Math.sin(a) * rr, s * 1.3, s * 0.7, s, R() * 6)); } g.add(tinst(G.sphere(1, 7, 5), '#a8987c', peb, null, { outline: 0.4, fog: 0.4 }));
  // the old well: an 8-inch pipe opening nearly flush with the ground
  put(g, tmesh(G.cyl(0.125, 0.13, 0.08, 24), '#7a6a5a', { outline: 0.7, fog: 0.3 }), 0, 0.02, 0);
  put(g, new THREE.Mesh(G.cyl(0.1, 0.1, 0.085, 24), glow('#0c0806')), 0, 0.025, 0);
  put(g, tmesh(G.sphere(0.12, 10, 8), '#9a8a74', { outline: 0.5, fog: 0.3 }), -0.32, 0.03, 0.18, 0, 0, 0, 1.3, 0.5, 1);
  // the house (back wall, porch, steps, windows, back door, AC unit, hose reel)
  const H = new THREE.Group(); H.position.set(-1.5, 0, YD.HOUSE_Z - 4); g.add(H);
  put(H, tmesh(G.box(15, 2.8, 8), '#e8dcc4', o), 0, 1.4, 0);
  for (let i = 0; i < 24; i++) put(H, tmesh(G.box(15.02, 0.02, 8.02), '#d8ccb0', { outline: 0, fog: 0.5 }), 0, 0.12 * i + 0.1, 0);
  const rs = new THREE.Shape(); rs.moveTo(-5, 0); rs.lineTo(5, 0); rs.lineTo(0, 1.6); rs.closePath();
  const rgeo = new THREE.ExtrudeGeometry(rs, { depth: 16, bevelEnabled: false }); rgeo.translate(0, 0, -8);
  put(H, tmesh(rgeo, '#6a5a52', o), 0, 2.8, 0, 0, Math.PI / 2, 0);
  for (const x of [-5.5, -2.5, 3.5]) { put(H, tmesh(G.box(1.3, 1.1, 0.08), '#e8e4dc', { outline: 0.5, fog: 0.5 }), x, 1.6, 4.02); put(H, tmesh(G.box(1.1, 0.9, 0.08), '#6a8aa0', { outline: 0.3, fog: 0.5 }), x, 1.6, 4.05); put(H, tmesh(G.box(0.04, 0.9, 0.1), '#e8e4dc', { outline: 0, fog: 0.5 }), x, 1.6, 4.07); }
  put(H, tmesh(G.box(0.95, 2.05, 0.08), '#7a4a32', { outline: 0.5, fog: 0.5 }), 0.4, 1.03, 4.03); put(H, tmesh(G.sphere(0.04, 8, 6), '#d8c070', { outline: 0.2 }), 0.75, 1.0, 4.1);
  put(H, tmesh(G.box(6, 0.18, 2.4), '#a8a094', o), 0.4, 0.09, 5.2);
  for (const x of [-2.4, 3.2]) put(H, tmesh(G.box(0.12, 2.5, 0.12), '#e8e4dc', { outline: 0.5, fog: 0.5 }), x, 1.3, 6.3);
  put(H, tmesh(G.box(6.4, 0.12, 2.8), '#6a5a52', o), 0.4, 2.6, 5.3, -0.08, 0, 0);
  put(H, tmesh(rbox(0.9, 0.8, 0.7, 0.05), '#b8bcc0', o), 5.5, 0.4, 4.5); put(H, tmesh(G.cyl(0.3, 0.3, 0.05, 18), '#5a5e62', { outline: 0.3 }), 5.5, 0.82, 4.5);
  put(H, tmesh(G.torus(0.22, 0.06), '#3a8a4a', { outline: 0.5 }), -6.5, 0.5, 4.15);
  // porch chairs + a cooler
  for (const x of [-1.8, -0.9]) { put(H, tmesh(rbox(0.6, 0.08, 0.55, 0.02), '#e8e0d0', { outline: 0.5 }), x, 0.6, 5.4); put(H, tmesh(rbox(0.6, 0.6, 0.06, 0.02), '#e8e0d0', { outline: 0.5 }), x, 0.9, 5.1, -0.15, 0, 0); }
  put(H, tmesh(rbox(0.6, 0.4, 0.4, 0.05), '#3a6ab8', { outline: 0.5 }), 2.4, 0.4, 5.6);
  // chain-link fence round the yard (the house closes the back), a gate
  const F = YD.FENCE;
  chainLink(g, V(-F, 0, YD.HOUSE_Z), V(-F, 0, F)); chainLink(g, V(F, 0, YD.HOUSE_Z), V(F, 0, F)); chainLink(g, V(-F, 0, F), V(-1, 0, F)); chainLink(g, V(1.2, 0, F), V(F, 0, F));
  // swing set, sandbox, tricycle, wagon, toys, clothesline, picnic table, a mesquite tree, a kiddie pool
  const swings = swingSet(g, -5, -4.5, 0.25);
  put(g, tmesh(G.box(2.2, 0.25, 2.2), '#a87a4a', o), 4.2, 0.12, -5.2); put(g, tmesh(G.box(2.0, 0.05, 2.0), '#e8d8a8', { outline: 0, fog: 0.4 }), 4.2, 0.23, -5.2);
  put(g, tmesh(G.cyl(0.12, 0.09, 0.16, 12), '#d8452f', { outline: 0.5 }), 3.8, 0.33, -5.0); put(g, tmesh(G.cyl(0.12, 0.09, 0.16, 12), '#3a8ad8', { outline: 0.5 }), 4.6, 0.33, -5.5, 0.3, 0, 1.2);
  const tri = new THREE.Group(); tri.position.set(2.4, 0, 3.2); tri.rotation.y = -0.6; g.add(tri);
  put(tri, tmesh(G.torus(0.2, 0.03), '#2a2a2a', { outline: 0.4 }), 0, 0.2, 0.35, 0, Math.PI / 2, 0); for (const s of [-1, 1]) put(tri, tmesh(G.torus(0.13, 0.025), '#2a2a2a', { outline: 0.4 }), s * 0.25, 0.13, -0.25, 0, Math.PI / 2, 0);
  put(tri, tmesh(G.cyl(0.03, 0.03, 0.75, 8), '#d8322a', { outline: 0.4 }), 0, 0.35, 0.05, 1.2, 0, 0); put(tri, tmesh(rbox(0.25, 0.06, 0.22, 0.02), '#2a2a2a', { outline: 0.3 }), 0, 0.45, -0.1); put(tri, tmesh(G.cyl(0.02, 0.02, 0.5, 6), '#c8ccd0', { outline: 0.3 }), 0, 0.62, 0.35, 0, 0, Math.PI / 2);
  const wag = new THREE.Group(); wag.position.set(-2.8, 0, 3.4); wag.rotation.y = 0.5; g.add(wag);
  put(wag, tmesh(rbox(0.5, 0.18, 0.85, 0.03), '#c8322a', { outline: 0.5 }), 0, 0.28, 0); for (const sx of [-1, 1]) for (const sz of [-1, 1]) put(wag, tmesh(G.cyl(0.09, 0.09, 0.05, 12), '#2a2a2a', { outline: 0.3 }), sx * 0.27, 0.09, sz * 0.3, 0, 0, Math.PI / 2);
  put(wag, tmesh(G.cyl(0.015, 0.015, 0.7, 6), '#2a2a2a', { outline: 0.2 }), 0, 0.2, 0.75, 1.2, 0, 0);
  for (const [x, z, c] of [[-2.0, -2.2, '#e8c040'], [3.0, -1.6, '#3a8ad8'], [-3.6, 1.6, '#7ac04a']]) put(g, tmesh(G.sphere(0.13, 16, 12), c, { outline: 0.5 }), x, 0.13, z);
  put(g, tmesh(G.cyl(1.0, 1.0, 0.3, 28), '#4ab0d8', o), -6.2, 0.15, 1.2); put(g, tmesh(G.cyl(0.92, 0.92, 0.02, 28), '#a8d8e8', { outline: 0 }), -6.2, 0.26, 1.2);
  for (const x of [4.5, 8.5]) { put(g, tmesh(G.cyl(0.04, 0.04, 2.1, 8), '#8a8e94', { outline: 0.4 }), x, 1.05, 5.5); put(g, tmesh(G.cyl(0.02, 0.02, 1.2, 6), '#8a8e94', { outline: 0.3 }), x, 2.05, 5.5, 0, 0, Math.PI / 2); }
  for (const dz of [-0.4, 0.4]) put(g, tmesh(G.cyl(0.004, 0.004, 4, 4), '#e8e4dc', { outline: 0.1 }), 6.5, 2.05, 5.5 + dz, 0, 0, Math.PI / 2);
  for (let i = 0; i < 5; i++) put(g, tmesh(G.box(0.45, 0.6, 0.02), ['#f2f0ea', '#e8a8a8', '#a8c8e8', '#f2e8a8', '#c8e8c8'][i], { outline: 0.4 }), 5.0 + i * 0.75, 1.75, 5.5 + (i % 2 ? 0.4 : -0.4));
  const pt = new THREE.Group(); pt.position.set(6.5, 0, -3.5); pt.rotation.y = 0.3; g.add(pt);
  put(pt, tmesh(G.box(1.8, 0.06, 0.8), '#9a7050', o), 0, 0.72, 0); for (const s of [-1, 1]) { put(pt, tmesh(G.box(1.8, 0.05, 0.28), '#9a7050', o), 0, 0.42, s * 0.6); put(pt, tmesh(G.box(0.06, 0.75, 1.4), '#8a6040', o), s * 0.7, 0.37, 0, 0, 0, 0); }
  tree(g, -7.2, 5.5, 1.1, 5, ['#8a9a50', '#9aa858', '#7a8a48']);
  tree(g, 8.0, -7.5, 0.9, 6, ['#8a9a50', '#9aa858', '#7a8a48']);
  // the street beyond the front fence, the neighbours' houses, utility poles + wires, parked cars
  put(g, tmesh(G.box(120, 0.04, 6), '#6a6662', { outline: 0, fog: 0.7 }), 0, 0.02, 14);
  const hc = ['#e8dcc4', '#d8c8b0', '#c8d0d8', '#e8d0c0', '#d0d8c0'], rc = ['#6a5a52', '#5a4a44', '#7a6a5a'];
  for (let i = 0; i < 9; i++) house(g, -48 + i * 12 + R() * 2, 24, 9, 7, hc[i % 5], rc[i % 3], Math.PI, R);
  for (let i = 0; i < 4; i++) { house(g, -22, -18 + i * 12, 8, 7, hc[(i + 2) % 5], rc[i % 3], Math.PI / 2, R); house(g, 20, -18 + i * 12, 8, 7, hc[(i + 1) % 5], rc[(i + 1) % 3], -Math.PI / 2, R); }
  for (let i = 0; i < 4; i++) house(g, -36 + i * 18, -30, 10, 7, hc[(i + 3) % 5], rc[i % 3], 0, R);
  for (const [x, z] of [[-14, -14], [14, -16], [-18, 30], [26, 30], [-30, 6], [30, 2]]) tree(g, x, z, 1 + R() * 0.4, Math.floor(R() * 99), ['#8a9a50', '#9aa858', '#7a8a48']);
  const poles = []; for (let x = -50; x <= 50; x += 14) { poles.push(M4(x, 4, 11.4, 0.14, 8, 0.14)); poles.push(M4(x, 7.6, 11.4, 1.8, 0.1, 0.1)); } g.add(tinst(G.box(1, 1, 1), '#6a5a4a', poles, null, { outline: 0.5, fog: 0.6 }));
  for (const dx of [-0.8, 0, 0.8]) put(g, tmesh(G.cyl(0.012, 0.012, 100, 4), '#2a2a2e', { outline: 0.1, fog: 0.6 }), 0, 7.68 - Math.abs(dx) * 0.1, 11.4 + dx * 0.0, 0, 0, Math.PI / 2);
  const parked = [pickup('#8a3a2a'), pickup('#3a5a7a'), pickup('#d8d0c0')];
  parked.forEach((p, i) => { p.position.set(-20 + i * 17, 0, 14.6 + (i % 2) * 0.4); p.rotation.y = Math.PI / 2 + (i % 2 ? Math.PI : 0); g.add(p); });
  // flat West Texas: pump jacks, a water tower, a windmill, low scrub, far mesquite
  for (const [x, z, ry, s] of [[60, -70, 0.4, 1.2], [-70, -50, -0.6, 1.2], [95, 40, 1.2, 1.3], [-110, 60, 0.2, 1.4], [30, -140, 2.0, 1.5], [-40, -160, 0.8, 1.5]]) pumpJack(g, x, z, ry, s);
  const wt = new THREE.Group(); wt.position.set(-90, 0, -120); g.add(wt);
  for (let i = 0; i < 4; i++) put(wt, tmesh(G.cyl(0.4, 0.5, 20, 8), '#c8c4b8', { outline: 1, fog: 0.85 }), Math.cos(i * 1.57) * 4, 10, Math.sin(i * 1.57) * 4);
  put(wt, tmesh(G.sphere(7, 20, 14), '#d8d4c8', { outline: 1.4, fog: 0.85 }), 0, 24, 0, 0, 0, 0, 1, 0.7, 1);
  const scrub = [], sc = []; for (let i = 0; i < 260; i++) { const a = R() * 7, rr = 40 + R() * 260, s = 0.8 + R() * 2.4; scrub.push(M4(Math.cos(a) * rr, s * 0.35, Math.sin(a) * rr, s * 1.3, s * 0.7, s, R() * 6)); sc.push(col(['#8a9050', '#9a9a60', '#7a7a48', '#a8a070'][i % 4])); }
  g.add(tinst(G.sphere(1, 9, 6), '#ffffff', scrub, sc, { outline: 0.8, fog: 0.85 }));

  // ---------- rescue mode ----------
  const res = new THREE.Group(); g.add(res);
  const rig = makeRig23(); rig.position.copy(YD.SHAFT); res.add(rig);
  // the second shaft: a dark hole with a plank collar and sandbags
  put(res, new THREE.Mesh(G.cyl(0.42, 0.42, 0.06, 24), glow('#0c0806')), YD.SHAFT.x, 0.03, 0);
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; put(res, tmesh(G.box(0.7, 0.08, 0.22), '#a8885a', { outline: 0.4 }), YD.SHAFT.x + Math.cos(a) * 0.6, 0.05, Math.sin(a) * 0.6, 0, -a, 0); }
  const bags = []; for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2 + 0.2; bags.push(M4(YD.SHAFT.x + Math.cos(a) * 0.95, 0.1, Math.sin(a) * 0.95, 0.4, 0.2, 0.25, -a)); } res.add(tinst(G.sphere(0.5, 10, 7), '#c8b890', bags, null, { outline: 0.5, fog: 0.4 }));
  // dirt piles with rock chunks, buckets, a wheelbarrow, shovels, planks, ropes
  for (const [x, z, s] of [[-2.4, 2.6, 1.2], [3.4, 2.8, 1.5], [-1.6, -3.2, 1.0], [1.2, -3.4, 0.9]]) put(res, tmesh(G.sphere(1, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), '#a08a6a', { outline: 0.8, fog: 0.4 }), x, 0, z, 0, 0, 0, s, s * 0.55, s * 1.1);
  const chunks = []; for (let i = 0; i < 90; i++) { const a = R() * 7, rr = 0.8 + R() * 3.4, s = 0.05 + R() * 0.14; chunks.push(M4(Math.cos(a) * rr + 0.4, s * 0.4, Math.sin(a) * rr, s * 1.3, s, s * 1.1, R() * 6)); } res.add(tinst(G.sphere(1, 7, 5), '#8a7e70', chunks, null, { outline: 0.5, fog: 0.4 }));
  for (const [x, z] of [[-0.9, 1.1], [-1.2, 0.8], [2.6, 1.2]]) { put(res, tmesh(G.cyl(0.16, 0.13, 0.32, 14), '#5a5e64', { outline: 0.5 }), x, 0.16, z); put(res, tmesh(G.torus(0.14, 0.01, Math.PI), '#3a3a3e', { outline: 0.2 }), x, 0.32, z); }
  const wb = new THREE.Group(); wb.position.set(-2.4, 0, -1.2); wb.rotation.y = 0.8; res.add(wb);
  put(wb, tmesh(rbox(0.7, 0.3, 0.9, 0.08), '#3a7a5a', { outline: 0.6 }), 0, 0.45, 0); put(wb, tmesh(G.torus(0.16, 0.04), '#2a2a2a', { outline: 0.4 }), 0, 0.18, 0.55, 0, Math.PI / 2, 0); for (const s of [-1, 1]) put(wb, tmesh(G.cyl(0.02, 0.02, 1.2, 6), '#7a5a3a', { outline: 0.3 }), s * 0.25, 0.42, -0.4, 1.35, 0, 0);
  for (let i = 0; i < 6; i++) put(res, tmesh(G.box(0.25, 0.05, 2.4), '#b8986a', { outline: 0.4 }), -3.8 + i * 0.27, 0.025 + (i % 2) * 0.05, -2.4, 0, 0.1, 0);
  for (const [x, z, ry] of [[-1.4, -1.6, 0.4], [2.8, -1.2, 2.2]]) { put(res, tmesh(G.cyl(0.018, 0.018, 1.2, 6), '#7a5a3a', { outline: 0.3 }), x, 0.04, z, Math.PI / 2, ry, 0); put(res, tmesh(G.box(0.22, 0.02, 0.28), '#5a5e64', { outline: 0.3 }), x + Math.sin(ry) * 0.7, 0.03, z + Math.cos(ry) * 0.7, 0, ry, 0); }
  // a plank shade over the well + a coil of cable at its mouth (the microphone line)
  for (const s of [-1, 1]) put(res, tmesh(G.box(0.08, 0.9, 0.08), '#9a7a50', { outline: 0.4 }), -0.6, 0.45, s * 0.55);
  put(res, tmesh(G.torus(0.18, 0.02), '#2a2a2e', { outline: 0.3 }), -0.45, 0.02, 0.45, Math.PI / 2, 0, 0);
  // floodlight masts (white heads, haloes, light pools on the ground at night)
  const flood = [], pools = [];
  for (const [x, z] of [[-4.5, -3.5], [5.5, -3.0], [-4.0, 4.8], [5.0, 5.2]]) {
    put(res, tmesh(G.cyl(0.06, 0.1, 6, 8), '#5a5e62', { outline: 0.5 }), x, 3, z);
    for (const k of [-1, 1]) { const m = new THREE.Mesh(G.box(0.5, 0.4, 0.12), glow('#fff4d8')); m.position.set(x + k * 0.3, 6.05, z); m.lookAt(0.8, 0.5, 0); res.add(m); flood.push(m); }
    const hh = new THREE.Mesh(G.sphere(1.4, 12, 8), glow('#fff0c8', 0, true)); hh.position.set(x, 6.05, z); res.add(hh); flood.push(hh);
  }
  for (const [x, z, r] of [[0.6, 0, 6], [-2, 2, 4], [2.5, -2, 4]]) { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 32), glow('#ffe8b8', 0, true)); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.03, z); res.add(m); pools.push(m); }
  // generators + cables
  for (const [x, z, ry] of [[-5.2, -1.0, 0.3], [6.4, 2.6, -0.4]]) { const gn = new THREE.Group(); gn.position.set(x, 0, z); gn.rotation.y = ry; res.add(gn); put(gn, tmesh(rbox(1.6, 0.9, 0.9, 0.06), '#e8c040', { outline: 0.6 }), 0, 0.6, 0); put(gn, tmesh(G.box(1.4, 0.3, 0.92), '#3a3e42', { outline: 0.4 }), 0, 0.3, 0); for (const s of [-1, 1]) put(gn, tmesh(G.cyl(0.15, 0.15, 0.1, 12), '#2a2a2a', { outline: 0.3 }), s * 0.6, 0.15, 0.48, Math.PI / 2, 0, 0); }
  const cab = []; for (let i = 0; i < 4; i++) { const a = V([-5.2, 6.4, -5.2, 6.4][i], 0.02, [-1, 2.6, -1, 2.6][i]), b = V([-4.5, 5.5, -4, 5][i], 0.02, [-3.5, -3, 4.8, 5.2][i]); const m = rod23(res, 0.02, '#1a1a1e', 0.1); m.userData.move(a, b); cab.push(m); }
  // plain tape on stakes round the work area (no words)
  const st = [], tape = []; const TR = 4.2;
  for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; st.push(M4(0.6 + Math.cos(a) * TR * 1.25, 0.45, Math.sin(a) * TR, 0.04, 0.9, 0.04)); }
  res.add(tinst(G.box(1, 1, 1), '#c8a878', st, null, { outline: 0.3 }));
  for (let i = 0; i < 18; i++) { const a0 = i / 18 * Math.PI * 2, a1 = (i + 1) / 18 * Math.PI * 2; if (i === 4 || i === 13) continue; const m = rod23(res, 0.012, '#f0d030', 0.1); m.userData.move(V(0.6 + Math.cos(a0) * TR * 1.25, 0.82, Math.sin(a0) * TR), V(0.6 + Math.cos(a1) * TR * 1.25, 0.82, Math.sin(a1) * TR)); tape.push(m); }
  // rescuers in hard hats round the holes, the crowd at the fence and along the street, families on the porch
  const workers = [];
  for (const [x, z, ry] of [[-1.0, -1.4, 0.6], [2.8, -1.8, -0.8], [-1.9, 0.6, 1.4], [3.6, 0.9, -1.8], [0.9, 2.1, 3.0], [-3.3, -2.6, 0.9], [5.6, -1.2, -1.0], [-0.2, 3.6, 3.3]]) { const m = makeMiner(2300 + workers.length, { coat: ['#d9682a', '#3a4a6a', '#c8a83a', '#6a7a5a'][workers.length % 4], hat: ['#f2f0ea', '#e8c040', '#d8322a'][workers.length % 3], lamp: false }); m.position.set(x, 0, z); m.rotation.y = ry; res.add(m); workers.push(m); }
  const crowd = [];
  for (let i = 0; i < 46; i++) { const e = makeExtra(2400 + i, {}); const row = Math.floor(i / 23), x = -10 + (i % 23) * 0.9 + (R() - 0.5) * 0.4, z = F + 0.7 + row * 0.9 + R() * 0.4; e.position.set(x, 0, z); e.rotation.y = Math.PI + (R() - 0.5) * 0.6; res.add(e); crowd.push(e); }
  for (let i = 0; i < 18; i++) { const e = makeExtra(2500 + i, {}); const x = -F - 0.8 - (i % 2) * 0.9, z = -6 + i * 0.85; e.position.set(x, 0, z); e.rotation.y = Math.PI / 2 + (R() - 0.5) * 0.5; res.add(e); crowd.push(e); }
  for (let i = 0; i < 6; i++) { const e = makeExtra(2550 + i, {}); e.position.set(-4 + i * 0.9, 0.18, YD.HOUSE_Z + 0.8 + (i % 2) * 0.5); e.rotation.y = 0.1; res.add(e); crowd.push(e); }
  // the vehicles: TV vans with masts (no logos), the fire engine, the ambulance, pickups
  const vans = [[-6, 16.2, 0.1, '#f2f0ea'], [2.5, 16.8, -0.15, '#d8dce4'], [11, 16.2, 0.2, '#ece4d0'], [-15, 15.6, 0, '#c8d8e8']].map(([x, z, ry, c], i) => { const v = vanTV(c, i); v.position.set(x, 0, z); v.rotation.y = Math.PI / 2 + ry; res.add(v); return v; });
  const fe = fireEngine(); fe.position.set(-24, 0, 13.6); fe.rotation.y = Math.PI / 2; res.add(fe);
  const amb = ambulance(); amb.position.set(18, 0, 13.4); amb.rotation.y = -Math.PI / 2; res.add(amb);
  for (const [x, z, ry, c] of [[-14, 9, 0.3, '#5a6a4a'], [13.5, 6, -0.2, '#9a3a2a']]) { const p = pickup(c); p.position.set(x, 0, z); p.rotation.y = ry; res.add(p); }
  res.visible = false;

  g.userData = {
    swings, rig, res, flood, pools, crowd, workers, fe, amb,
    rescue(on) { res.visible = on; },
    night(on) { flood.forEach((m) => { if (m.material.blending === THREE.AdditiveBlending) m.material.opacity = on ? 0.32 : 0; else m.material.color.set(on ? '#fff4d8' : '#9a9a94'); }); pools.forEach((m) => { m.material.opacity = on ? 0.14 : 0; }); },
    flash(tv) { [fe, amb].forEach((v, j) => v.userData.bar.forEach((m, i) => { m.material.color.set(Math.sin(tv * 9 + i * Math.PI + j) > 0 ? (j === 1 && i === 1 ? '#f4f4f0' : '#ff4030') : '#4a1a16'); })); },
    cheer(tv, k) { crowd.forEach((e, i) => { const a = e.userData.arms; if (!a) return; const up = k * (0.75 + 0.25 * Math.sin(tv * 6 + i)); a[0].rotation.z = -0.1 - up * 2.6; a[1].rotation.z = 0.1 + up * 2.6; }); },
  };
  return g;
}

// ===================== the cutaway: the yard cut open =====================
// x across (the well at 0, the second shaft at SH_X), y up (the ground at 0), the cut face at z = 0, the earth behind it
export const UG = { WW: 0.26, SH_X: 1.6, SW: 0.9, WELL_D: 9.0, SH_D: 7.75, STUCK_Y: -6.95, TUN_Y0: -7.7, TUN_Y1: -6.95, NOTCH: 0.34, X0: -9, X1: 10, D: -13 };
const STRATA = [[0, -0.35, '#8a6a4a'], [-0.35, -1.6, '#c8a070'], [-1.6, -3.2, '#b88a5a'], [-3.2, -4.6, '#d0b088'], [-4.6, -13, '#9a8a7a']];
export function makeCut23() {
  const g = new THREE.Group(), R = rng(2331), o = { outline: 0.9, fog: 0.4 };
  const { WW, SH_X, SW, NOTCH, X0, X1, D } = UG;
  // the earth body behind the notches
  for (const [y0, y1, c] of STRATA) put(g, tmesh(G.box(X1 - X0, y0 - y1, 8 - NOTCH), c, { outline: 0.6, fog: 0.4 }), (X0 + X1) / 2, (y0 + y1) / 2, -NOTCH - (8 - NOTCH) / 2);
  // the front slab (z -NOTCH..0) built as cells round the holes: well column, shaft column, tunnel row
  const holes = [[-WW / 2, WW / 2, -UG.WELL_D, 0.01], [SH_X - SW / 2, SH_X + SW / 2, -UG.SH_D, 0.01], [WW / 2 - 0.01, SH_X - SW / 2 + 0.01, UG.TUN_Y0, UG.TUN_Y1]];
  const xs = [...new Set([X0, X1, ...holes.flatMap((h) => [h[0], h[1]])])].sort((a, b) => a - b);
  const ys = [...new Set([D, 0, ...STRATA.flatMap((s) => [s[0], s[1]]), ...holes.flatMap((h) => [Math.min(0, h[2]), Math.min(0, h[3])])])].filter((y) => y <= 0 && y >= D).sort((a, b) => a - b);
  const inHole = (x, y) => holes.some((h) => x > h[0] && x < h[1] && y > h[2] && y < h[3]);
  const cells = [], cc = [];
  for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < ys.length - 1; j++) {
    const cx = (xs[i] + xs[i + 1]) / 2, cy = (ys[j] + ys[j + 1]) / 2; if (inHole(cx, cy)) continue;
    const s = STRATA.find((q) => cy <= q[0] && cy >= q[1]) || STRATA[4];
    cells.push(M4(cx, cy, -NOTCH / 2, xs[i + 1] - xs[i], ys[j + 1] - ys[j], NOTCH)); cc.push(col(s[2]));
  }
  g.add(tinst(G.box(1, 1, 1), '#ffffff', cells, cc, { outline: 0.3, fog: 0.4 }));
  // stones and roots on the cut face, darker lines between the layers
  const st = [], sc = []; for (let i = 0; i < 520; i++) { const x = X0 + R() * (X1 - X0), y = -0.1 - R() * 12.5; if (inHole(x, y) || holes.some((h) => x > h[0] - 0.12 && x < h[1] + 0.12 && y > h[2] - 0.12 && y < h[3] + 0.12)) continue; const s = 0.03 + Math.pow(R(), 2) * (y < -4.6 ? 0.35 : 0.15); st.push(M4(x, y, 0.005, s * 1.4, s, s * 0.5, 0, 0, R() * 3)); sc.push(col(y < -4.6 ? ['#7a6e62', '#8a7e70', '#6a6258'][i % 3] : ['#a07850', '#8a6a4a', '#d8c098'][i % 3])); }
  g.add(tinst(G.sphere(1, 8, 6), '#ffffff', st, sc, { outline: 0.4, fog: 0.4 }));
  for (const [y0] of STRATA.slice(1)) { const segs = []; for (const [a, b] of [[X0, -WW / 2], [WW / 2, SH_X - SW / 2], [SH_X + SW / 2, X1]]) segs.push(M4((a + b) / 2, y0, 0.004, b - a, 0.025, 0.01)); g.add(tinst(G.box(1, 1, 1), '#5a4632', segs, null, { outline: 0, fog: 0.4 })); }
  const roots = []; for (let i = 0; i < 40; i++) { const x = X0 + R() * (X1 - X0); if (Math.abs(x) < 0.3 || Math.abs(x - SH_X) < 0.7) continue; roots.push(M4(x, -0.2 - R() * 0.5, 0.004, 0.012, 0.3 + R() * 0.5, 0.01, 0, 0, (R() - 0.5) * 0.8)); } g.add(tinst(G.box(1, 1, 1), '#5a4232', roots, null, { outline: 0, fog: 0.4 }));
  // the well's back wall is pipe-dark at the top, then rock; the shaft has a steel casing on top
  put(g, tmesh(G.box(WW + 0.02, 1.2, 0.03), '#5a524a', { outline: 0.3 }), 0, -0.6, -NOTCH + 0.02);
  put(g, tmesh(G.box(SW + 0.04, 1.6, 0.03), '#6a6e74', { outline: 0.3 }), SH_X, -0.8, -NOTCH + 0.02);
  // the tunnel progress: a rock plug that shrinks from the shaft side towards the well; the shaft progress: a floor that sinks
  const plug = put(g, tmesh(G.box(1, UG.TUN_Y1 - UG.TUN_Y0, NOTCH), '#9a8a7a', { outline: 0.5, fog: 0.4 }), 0, (UG.TUN_Y0 + UG.TUN_Y1) / 2, -NOTCH / 2);
  const shPlug = put(g, tmesh(G.box(SW, 1, NOTCH), '#b88a5a', { outline: 0.5, fog: 0.4 }), SH_X, 0, -NOTCH / 2);
  const tunX0 = WW / 2, tunX1 = SH_X - SW / 2;
  // shoring planks in the tunnel and a ladder in the shaft
  const ladder = new THREE.Group(); ladder.position.set(SH_X + SW / 2 - 0.12, 0, -NOTCH + 0.1); g.add(ladder);
  for (const s of [-1, 1]) put(ladder, tmesh(G.box(0.04, UG.SH_D, 0.04), '#9a7a50', { outline: 0.3 }), 0, -UG.SH_D / 2, s * 0.06 + 0.06);
  for (let i = 0; i < 24; i++) put(ladder, tmesh(G.box(0.03, 0.03, 0.16), '#9a7a50', { outline: 0.2 }), 0, -0.3 - i * 0.31, 0.06);
  const rope = put(g, tmesh(G.cyl(0.012, 0.012, 1, 6), '#d8c890', { outline: 0.2 }), SH_X - 0.15, 0, -0.17);
  // the surface on top: the yard ground behind the cut, the rig over the shaft, hard hats, floodlights, the house far back
  put(g, tmesh(G.box(80, 0.06, 60), '#c8b48c', { outline: 0, fog: 0.6 }), 0, -0.03, -30);
  const tufts = [], tc = []; for (let i = 0; i < 900; i++) { const x = -14 + R() * 28, z = -R() * 14; if (Math.abs(x) < 0.25 && z > -0.4 || Math.abs(x - SH_X) < 0.6 && z > -1) continue; const s = 0.04 + R() * 0.08; tufts.push(M4(x, s * 0.5, z - 0.02, s * 0.6, s * (1.2 + R()), s * 0.6, R() * 6)); tc.push(col(['#9aa058', '#b0a860', '#8a9050'][i % 3])); } g.add(tinst(G.cyl(0, 1, 1, 4), '#ffffff', tufts, tc, { outline: 0.3, fog: 0.4 }));
  const rig = makeRig23(); rig.position.set(SH_X, 0, -0.15); rig.rotation.y = 0; g.add(rig);
  put(g, tmesh(G.cyl(0.125, 0.13, 0.08, 24, 1), '#7a6a5a', { outline: 0.6 }), 0, 0.02, -NOTCH / 2);
  const surf = [];
  for (const [x, z, ry, c, h] of [[-1.0, -0.9, 0.3, '#d9682a', '#f2f0ea'], [-2.3, -2.2, 0.8, '#3a4a6a', '#e8c040'], [3.4, -3.0, -0.5, '#c8a83a', '#f2f0ea'], [-3.6, -0.8, 1.2, '#6a7a5a', '#d8322a'], [6.2, -2.4, -1.0, '#3a4a6a', '#f2f0ea']]) { const m = makeMiner(2360 + surf.length, { coat: c, hat: h, lamp: false }); m.position.set(x, 0, z); m.rotation.y = ry; g.add(m); surf.push(m); }
  for (let i = 0; i < 16; i++) { const e = makeExtra(2600 + i, {}); e.position.set(-9 + i * 1.1, 0, -9 - (i % 2) * 0.8); e.rotation.y = (R() - 0.5) * 0.5; g.add(e); }
  const flood = [];
  for (const [x, z] of [[-3.5, -2.5], [5.5, -4.0]]) { put(g, tmesh(G.cyl(0.06, 0.1, 6, 8), '#5a5e62', { outline: 0.5 }), x, 3, z); const m = new THREE.Mesh(G.box(0.6, 0.45, 0.12), glow('#fff4d8')); m.position.set(x, 6.05, z); m.lookAt(0.8, 0, 0); g.add(m); flood.push(m); const hh = new THREE.Mesh(G.sphere(1.3, 12, 8), glow('#fff0c8', 0, true)); hh.position.set(x, 6.05, z); g.add(hh); flood.push(hh); }
  const hs = new THREE.Group(); hs.position.set(-3, 0, -16); g.add(hs); put(hs, tmesh(G.box(15, 2.8, 8), '#e8dcc4', o), 0, 1.4, 0); put(hs, tmesh(G.box(15.6, 0.4, 8.6), '#6a5a52', o), 0, 3.0, 0);
  for (const x of [-12, 13]) tree(g, x, -12, 1.1, 7 + x, ['#8a9a50', '#9aa858', '#7a8a48']);
  // the mic on its cable, music notes (her song), a soft glow at her
  const mic = new THREE.Group(); g.add(mic); put(mic, tmesh(G.cyl(0.022, 0.018, 0.09, 12), '#2a2a2e', { outline: 0.4 }), 0, 0, 0); put(mic, tmesh(G.sphere(0.026, 12, 8), '#6a6e74', { outline: 0.3 }), 0, -0.055, 0);
  const micLine = put(g, tmesh(G.cyl(0.004, 0.004, 1, 5), '#1a1a1e', { outline: 0.1 }), 0, 0, 0);
  const notes = []; for (let i = 0; i < 5; i++) { const n = new THREE.Group(); put(n, new THREE.Mesh(G.sphere(0.03, 10, 8), glow('#ffe890')), 0, 0, 0, 0, 0, 0.4, 1.3, 1, 0.6); put(n, new THREE.Mesh(G.box(0.008, 0.09, 0.008), glow('#ffe890')), 0.025, 0.045, 0); put(n, new THREE.Mesh(G.box(0.04, 0.01, 0.008), glow('#ffe890')), 0.04, 0.09, 0, 0, 0, -0.4); g.add(n); notes.push(n); }
  const halo = put(g, new THREE.Mesh(G.sphere(0.35, 14, 10), glow('#fff0c8', 0, true)), 0, UG.STUCK_Y + 0.4, -0.15);
  g.userData = {
    rig, mic, notes, flood, halo,
    dig(kShaft, kTunnel) {
      const floor = -1.2 - (UG.SH_D - 1.2) * kShaft; shPlug.visible = kShaft < 1; shPlug.scale.y = Math.max(0.01, floor - -UG.SH_D); shPlug.position.y = (-UG.SH_D + floor) / 2;
      const L = (tunX1 - tunX0) * (1 - kTunnel); plug.visible = L > 0.005; plug.scale.x = Math.max(0.001, L); plug.position.x = tunX0 + L / 2;
      rig.userData.set(Math.min(1, kShaft * 1.2));
      ladder.visible = kShaft > 0.95; rope.visible = kShaft > 0.95;
      rope.position.y = -UG.SH_D / 2; rope.scale.y = UG.SH_D;
      return floor;
    },
    lower(y, tv = 0) { mic.visible = y < 0.2; micLine.visible = mic.visible; const x = 0.02 * Math.sin(tv * 2); mic.position.set(x, y, -0.15); micLine.position.set(x / 2, (y + 0.06 + 0.4) / 2, -0.15); micLine.scale.y = Math.max(0.01, 0.4 - (y + 0.06)); },
    sing(tv, k, at) { notes.forEach((n, i) => { const ph = ((tv * 0.5 + i / notes.length) % 1); n.visible = k > 0; n.position.set(at.x + 0.05 * Math.sin(tv * 3 + i), at.y + ph * 1.6, -0.1); n.scale.setScalar(k * (1 - ph * 0.6)); }); },
    night(on) { flood.forEach((m) => { if (m.material.blending === THREE.AdditiveBlending) m.material.opacity = on ? 0.3 : 0; else m.material.color.set(on ? '#fff4d8' : '#9a9a94'); }); halo.material.opacity = on ? 0.18 : 0.08; },
  };
  g.userData.dig(1, 0);
  return g;
}

// ===================== a living room, 1987, at night: the family watches the rescue on TV =====================
export const TVR = { TV: V(0, 0, -2.4), SCREEN: V(0, 0.78, -2.07), SOFA_Z: 1.4, SEAT_Y: 0.46 };
export function drawTV(c, tv, mode = 0) {
  // a night scene under floodlights: the rig, the crowd, the white lights (no channel logo, no words)
  const W = 0.62, H = 0.46; c.fillStyle = '#0a1220'; c.fillRect(-W / 2, -H / 2, W, H);
  const gr = c.createLinearGradient(0, -H / 2, 0, H / 2); gr.addColorStop(0, '#5a4a3a'); gr.addColorStop(0.45, '#1a2232'); gr.addColorStop(1, '#0a1220'); c.fillStyle = gr; c.fillRect(-W / 2, -H / 2, W, H);
  c.fillStyle = '#2a2620'; c.fillRect(-W / 2, -H / 2, W, 0.14);
  for (const [x, y] of [[-0.22, 0.14], [0.2, 0.16], [-0.05, 0.19]]) { const rg = c.createRadialGradient(x, y, 0, x, y, 0.08); rg.addColorStop(0, 'rgba(255,250,230,1)'); rg.addColorStop(1, 'rgba(255,240,200,0)'); c.fillStyle = rg; c.fillRect(x - 0.08, y - 0.08, 0.16, 0.16); }
  c.strokeStyle = '#c8a83a'; c.lineWidth = 0.008; for (const dx of [0.07, 0.11]) { c.beginPath(); c.moveTo(dx, -0.09); c.lineTo(dx, 0.2); c.stroke(); } for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(0.07, -0.08 + i * 0.035); c.lineTo(0.11, -0.06 + i * 0.035); c.stroke(); }
  for (let i = 0; i < 26; i++) { const x = -0.3 + i * 0.024, y = -0.15 + 0.012 * Math.sin(i * 2.7); c.fillStyle = ['#3a3430', '#2a2a30', '#4a3a34'][i % 3]; c.beginPath(); c.arc(x, y + 0.045, 0.012, 0, 7); c.fill(); c.fillRect(x - 0.012, y - 0.02, 0.024, 0.06); }
  if (mode === 1) { c.fillStyle = '#f2f0ea'; c.fillRect(0.0, -0.1, 0.03, 0.05); c.fillStyle = '#d9682a'; c.fillRect(-0.02, -0.1, 0.02, 0.07); }
  c.fillStyle = `rgba(255,255,255,${0.04 + 0.03 * Math.sin(tv * 30)})`; for (let y = -H / 2; y < H / 2; y += 0.012) c.fillRect(-W / 2, y, W, 0.004);
}
export function makeTVRoom() {
  const g = new THREE.Group(), R = rng(2341), o = { outline: 0.8, fog: 0.15 };
  const floor = part(-4, -4, 4, 4, 40, (c) => { c.fillStyle = '#8a6a4a'; c.fillRect(-4, -4, 8, 8); c.fillStyle = 'rgba(50,30,20,0.15)'; for (let i = 0; i < 40; i++) c.fillRect(-4, -4 + i * 0.2, 8, 0.01); }, { fog: 0.1 });
  floor.rotation.x = -Math.PI / 2; g.add(floor);
  const rug = part(-1.6, -1.2, 1.6, 1.2, 60, (c) => { c.fillStyle = '#8a3a2a'; c.fillRect(-1.6, -1.2, 3.2, 2.4); c.strokeStyle = '#d8b070'; c.lineWidth = 0.05; c.strokeRect(-1.45, -1.05, 2.9, 2.1); c.strokeStyle = '#2a3a5a'; c.lineWidth = 0.03; c.strokeRect(-1.25, -0.85, 2.5, 1.7); for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(0, 0, 0.12 + i * 0.1, 0, 7); c.stroke(); } }, { fog: 0.1 });
  rug.rotation.x = -Math.PI / 2; rug.position.set(0, 0.005, -0.3); g.add(rug);
  // walls: wood panelling below, patterned paper above (the 80s), a window with night outside
  const wall = (w, x, z, ry) => { const p = part(-w / 2, 0, w / 2, 2.8, 40, (c) => { c.fillStyle = '#d8c8a0'; c.fillRect(-w / 2, 0, w, 2.8); c.fillStyle = 'rgba(150,110,70,0.35)'; for (let xx = -w / 2; xx < w / 2; xx += 0.3) for (let yy = 1.2; yy < 2.8; yy += 0.3) { c.beginPath(); c.arc(xx + 0.15, yy + 0.15, 0.05, 0, 7); c.fill(); } c.fillStyle = '#7a5232'; c.fillRect(-w / 2, 0, w, 1.1); c.fillStyle = 'rgba(40,20,10,0.25)'; for (let xx = -w / 2; xx < w / 2; xx += 0.2) c.fillRect(xx, 0, 0.012, 1.1); c.fillStyle = '#5a3a22'; c.fillRect(-w / 2, 1.08, w, 0.05); }, { fog: 0.1 }); p.position.set(x, 0, z); p.rotation.y = ry; g.add(p); return p; };
  wall(7, 0, -3, 0); wall(7, -3.4, 0, Math.PI / 2); wall(7, 3.4, 0, -Math.PI / 2); wall(7, 0, 3.4, Math.PI);
  put(g, tmesh(G.box(1.6, 1.2, 0.06), '#1a2a4a', { outline: 0.5, fog: 0 }), -3.37, 1.6, -0.6, 0, Math.PI / 2, 0);
  put(g, tmesh(G.box(1.7, 0.08, 0.1), '#e8e4dc', { outline: 0.4 }), -3.35, 2.24, -0.6, 0, Math.PI / 2, 0);
  for (const dz of [-1.0, -0.2]) put(g, tmesh(G.box(0.08, 1.7, 0.6), '#a84a3a', { outline: 0.5 }), -3.3, 1.5, -0.6 + dz + 0.1);
  // the TV: a wooden CRT console with rabbit ears, a VCR, a lamp, shelves with books and ornaments
  const tvg = new THREE.Group(); tvg.position.copy(TVR.TV); g.add(tvg);
  put(tvg, tmesh(rbox(1.1, 0.95, 0.6, 0.04), '#6a4428', o), 0, 0.475 + 0.1, 0); put(tvg, tmesh(G.box(1.0, 0.1, 0.5), '#4a3020', o), 0, 0.05, 0);
  put(tvg, tmesh(rbox(0.74, 0.58, 0.05, 0.05), '#2a2a2e', o), -0.08, 0.68 + 0.1, 0.29);
  for (let i = 0; i < 4; i++) put(tvg, tmesh(G.cyl(0.025, 0.025, 0.03, 12), '#c8ccd0', { outline: 0.2 }), 0.42, 0.85 - i * 0.12, 0.31, Math.PI / 2, 0, 0);
  for (let i = 0; i < 5; i++) put(tvg, tmesh(G.box(0.08, 0.32, 0.01), '#4a3020', { outline: 0.2 }), 0.33 + (i % 2) * 0.1, 0.32, 0.305);
  put(tvg, tmesh(G.sphere(0.06, 12, 8), '#2a2a2e', { outline: 0.3 }), 0, 1.06, 0); for (const s of [-1, 1]) put(tvg, tmesh(G.cyl(0.006, 0.006, 0.6, 6), '#c8ccd0', { outline: 0.2 }), s * 0.18, 1.3, 0, 0, 0, -s * 0.6);
  const screen = part(-0.31, -0.23, 0.31, 0.23, 1400, (c) => drawTV(c, 0, 0), { fog: 0 }); screen.position.set(-0.08, 0.78, 0.317); tvg.add(screen);
  const tvGlow = put(g, new THREE.Mesh(G.sphere(1.4, 14, 10), glow('#8ab0ff', 0.08, true)), -0.08, 0.8, -1.5);
  for (const x of [-2.4, 2.4]) { const sh = new THREE.Group(); sh.position.set(x, 0, -2.75); g.add(sh); put(sh, tmesh(G.box(1.1, 2.0, 0.4), '#6a4428', o), 0, 1.0, 0); for (let k = 0; k < 4; k++) { put(sh, tmesh(G.box(1.0, 0.03, 0.36), '#5a3a22', { outline: 0.2 }), 0, 0.3 + k * 0.48, 0.03); for (let b = 0; b < 7; b++) put(sh, tmesh(G.box(0.06 + R() * 0.04, 0.24 + R() * 0.1, 0.24), ['#8a2a2a', '#2a4a6a', '#d8c070', '#3a6a4a', '#e8e4dc'][(b + k) % 5], { outline: 0.2 }), -0.4 + b * 0.12, 0.45 + k * 0.48, 0.05, 0, 0, (R() - 0.5) * 0.1); } }
  // the sofa (seat top at TVR.SEAT_Y), cushions, a crocheted throw, the coffee table with mugs, a lamp, an armchair
  const sofa = new THREE.Group(); sofa.position.set(0, 0, TVR.SOFA_Z); g.add(sofa);
  put(sofa, tmesh(rbox(2.3, 0.3, 0.9, 0.08), '#7a5a3a', o), 0, 0.31, 0.05); put(sofa, tmesh(rbox(2.3, 0.6, 0.25, 0.1), '#7a5a3a', o), 0, 0.75, 0.42);
  for (const s of [-1, 1]) put(sofa, tmesh(rbox(0.22, 0.45, 0.9, 0.08), '#7a5a3a', o), s * 1.2, 0.58, 0.05);
  for (let i = 0; i < 3; i++) put(sofa, tmesh(rbox(0.7, 0.12, 0.75, 0.05), '#8a6a48', { outline: 0.5 }), -0.73 + i * 0.73, TVR.SEAT_Y - 0.06, 0.0);
  put(sofa, tmesh(rbox(0.6, 0.5, 0.06, 0.04), '#d8a830', { outline: 0.4 }), 0.9, 0.95, 0.4, -0.3, 0, 0.1);
  put(g, tmesh(rbox(1.1, 0.06, 0.6, 0.02), '#5a3a22', o), 0, 0.42, 0.25); for (const sx of [-1, 1]) for (const sz of [-1, 1]) put(g, tmesh(G.box(0.05, 0.4, 0.05), '#5a3a22', { outline: 0.3 }), sx * 0.5, 0.2, 0.25 + sz * 0.25);
  for (const [x, c] of [[-0.3, '#e8e4dc'], [0.15, '#d8452f']]) put(g, tmesh(G.cyl(0.04, 0.035, 0.09, 12), c, { outline: 0.3 }), x, 0.495, 0.3);
  put(g, tmesh(G.cyl(0.12, 0.15, 0.04, 16), '#5a3a22', { outline: 0.3 }), 1.65, 0.6, 1.5); put(g, tmesh(G.cyl(0.02, 0.02, 0.6, 8), '#c8a060', { outline: 0.2 }), 1.65, 0.9, 1.5); put(g, tmesh(G.cyl(0.13, 0.22, 0.28, 16), '#f2e8c8', { outline: 0.4 }), 1.65, 1.3, 1.5);
  put(g, tmesh(G.box(0.5, 0.6, 0.5), '#5a3a22', o), 1.65, 0.3, 1.5);
  put(g, new THREE.Mesh(G.sphere(0.9, 12, 8), glow('#ffd898', 0.12, true)), 1.65, 1.3, 1.5);
  const ach = new THREE.Group(); ach.position.set(-2.1, 0, 0.6); ach.rotation.y = 0.9; g.add(ach); put(ach, tmesh(rbox(0.9, 0.42, 0.85, 0.08), '#4a6a5a', o), 0, 0.26, 0); put(ach, tmesh(rbox(0.9, 0.6, 0.2, 0.08), '#4a6a5a', o), 0, 0.75, -0.35); for (const s of [-1, 1]) put(ach, tmesh(rbox(0.16, 0.35, 0.85, 0.06), '#4a6a5a', o), s * 0.5, 0.55, 0);
  // pictures, a clock, a plant
  for (const [x, w, h, c] of [[-1.6, 0.6, 0.45, '#7a9ab0'], [1.4, 0.5, 0.6, '#c8a060']]) { put(g, tmesh(G.box(w + 0.06, h + 0.06, 0.03), '#4a3020', { outline: 0.3 }), x, 1.9, -2.97); put(g, tmesh(G.box(w, h, 0.02), c, { outline: 0 }), x, 1.9, -2.95); put(g, tmesh(G.box(w * 0.9, h * 0.25, 0.01), '#6a8a5a', { outline: 0 }), x, 1.9 - h * 0.3, -2.935); }
  put(g, tmesh(G.cyl(0.16, 0.16, 0.04, 20), '#e8e4dc', { outline: 0.4 }), 0.0, 2.25, -2.97, Math.PI / 2, 0, 0);
  put(g, tmesh(G.cyl(0.18, 0.14, 0.35, 14), '#b85a3a', { outline: 0.4 }), 2.9, 0.18, 2.6); for (let i = 0; i < 6; i++) put(g, tmesh(G.sphere(0.2, 10, 8), '#4a7a4a', { outline: 0.4 }), 2.9 + Math.cos(i) * 0.15, 0.55 + (i % 3) * 0.12, 2.6 + Math.sin(i) * 0.15, 0, 0, 0, 1, 1.4, 1);
  // a ceiling + light fitting
  put(g, tmesh(G.box(7, 0.05, 7), '#e8e0cc', { outline: 0, fog: 0.1 }), 0, 2.8, 0);
  g.userData = { screen, tvGlow };
  return g;
}

// ===================== a sunny garden, years later =====================
export function makeGarden23() {
  const g = new THREE.Group(), R = rng(2351), o = { outline: 1, fog: 0.4 };
  const lawn = part(-14, -14, 14, 14, 30, (c) => { c.fillStyle = '#8ab050'; c.fillRect(-14, -14, 28, 28); const r = rng(3); for (let i = 0; i < 500; i++) { c.fillStyle = ['rgba(110,160,60,0.4)', 'rgba(150,190,80,0.35)', 'rgba(90,140,50,0.3)'][i % 3]; c.beginPath(); c.ellipse(-14 + r() * 28, -14 + r() * 28, 0.3 + r() * 0.8, 0.15 + r() * 0.4, r() * 3, 0, 7); c.fill(); } }, { fog: 0.2 });
  lawn.rotation.x = -Math.PI / 2; g.add(lawn);
  put(g, tmesh(G.cyl(500, 500, 0.2, 40), '#9ab860', { outline: 0, fog: 0.9 }), 0, -0.11, 0);
  const bl = [], bc = []; for (let i = 0; i < 1800; i++) { const x = -12 + R() * 24, z = -12 + R() * 24; const s = 0.04 + R() * 0.06; bl.push(M4(x, s * 0.5, z, s * 0.5, s * (1.3 + R()), s * 0.5, R() * 6)); bc.push(col(['#7aa848', '#8ab850', '#6a9840'][i % 3])); } g.add(tinst(G.cyl(0, 1, 1, 4), '#ffffff', bl, bc, { outline: 0.25, fog: 0.4 }));
  // the house: a patio door, windows, a patio with a table + umbrella
  const H = new THREE.Group(); H.position.set(0, 0, -9); g.add(H);
  put(H, tmesh(G.box(16, 5.6, 6), '#e8e0d0', o), 0, 2.8, -3); put(H, tmesh(G.box(16.6, 0.3, 6.6), '#7a6a62', o), 0, 5.7, -3);
  put(H, tmesh(G.box(2.6, 2.2, 0.08), '#8aaac0', { outline: 0.5 }), 1.5, 1.1, 0.02); put(H, tmesh(G.box(0.06, 2.2, 0.1), '#f2f0ea', { outline: 0.2 }), 1.5, 1.1, 0.05);
  for (const x of [-4.5, -2.0, 5.0]) { put(H, tmesh(G.box(1.3, 1.2, 0.08), '#8aaac0', { outline: 0.5 }), x, 1.5, 0.02); put(H, tmesh(G.box(1.3, 1.2, 0.08), '#8aaac0', { outline: 0.5 }), x, 4.2, 0.02); }
  put(g, tmesh(G.box(8, 0.12, 3.2), '#c8c0b0', o), 0.5, 0.06, -7.4);
  put(g, tmesh(G.cyl(0.55, 0.55, 0.05, 20), '#f2f0ea', { outline: 0.5 }), -2, 0.75, -7.2); put(g, tmesh(G.cyl(0.04, 0.04, 0.75, 8), '#f2f0ea', { outline: 0.3 }), -2, 0.38, -7.2);
  put(g, tmesh(G.cyl(0.02, 0.02, 2.2, 8), '#e8e4dc', { outline: 0.2 }), -2, 1.5, -7.2); put(g, tmesh(G.cyl(0.02, 1.2, 0.4, 16), '#d8682a', { outline: 0.6 }), -2, 2.5, -7.2);
  // a wooden fence round the garden, flowerbeds, trees, a swing set, toys
  const fen = []; for (let i = 0; i <= 56; i++) { const x = -14 + i * 0.5; fen.push(M4(x, 0.8, 11, 0.4, 1.6, 0.05)); } for (let i = 0; i <= 40; i++) { const z = -7 + i * 0.45; fen.push(M4(-14, 0.8, z, 0.05, 1.6, 0.4)); fen.push(M4(14, 0.8, z, 0.05, 1.6, 0.4)); }
  g.add(tinst(G.box(1, 1, 1), '#b08a5a', fen, null, { outline: 0.4, fog: 0.4 }));
  const fl = [], fc = []; for (let i = 0; i < 420; i++) { const side = i % 3, x = side === 0 ? -13 + R() * 26 : side === 1 ? -13.3 + R() * 1.4 : 11.9 + R() * 1.4, z = side === 0 ? 10 + R() * 0.8 : -6 + R() * 16; const s = 0.07 + R() * 0.06; fl.push(M4(x, 0.25 + R() * 0.35, z, s, s, s)); fc.push(col(['#e84a5a', '#f2c84a', '#f2f0ea', '#a84ab8', '#f28a3a'][i % 5])); }
  g.add(tinst(G.sphere(1, 8, 6), '#ffffff', fl, fc, { outline: 0.3, fog: 0.4 }));
  const bush = []; for (let i = 0; i < 60; i++) { const side = i % 3, x = side === 0 ? -13 + R() * 26 : side === 1 ? -13 + R() * 0.8 : 12.2 + R() * 0.8, z = side === 0 ? 10.2 + R() * 0.5 : -6 + R() * 16; const s = 0.3 + R() * 0.3; bush.push(M4(x, s * 0.6, z, s, s * 0.8, s)); } g.add(tinst(G.sphere(1, 10, 8), '#5a8a40', bush, null, { outline: 0.6, fog: 0.4 }));
  tree(g, -9, 6, 1.4, 11, ['#5a9a40', '#6aa848', '#4a8a38']); tree(g, 9.5, 5, 1.3, 12, ['#5a9a40', '#6aa848', '#4a8a38']); tree(g, -16, -2, 1.6, 13, ['#5a9a40', '#6aa848', '#4a8a38']); tree(g, 18, 14, 1.8, 14, ['#5a9a40', '#6aa848', '#4a8a38']);
  const swings = swingSet(g, 5.5, -2.5, -0.3, '#3a8a6a');
  for (const [x, z, c] of [[-3.2, 2.5, '#3a8ad8'], [2.6, 3.5, '#e8c040']]) put(g, tmesh(G.sphere(0.12, 14, 10), c, { outline: 0.5 }), x, 0.12, z);
  const blanket = part(-1, -0.8, 1, 0.8, 60, (c) => { c.fillStyle = '#f2f0ea'; c.fillRect(-1, -0.8, 2, 1.6); c.fillStyle = '#d8452f'; for (let i = -5; i < 5; i++) for (let j = -4; j < 4; j++) if ((i + j) % 2 === 0) c.fillRect(i * 0.2, j * 0.2, 0.2, 0.2); }, { fog: 0.2 });
  blanket.rotation.x = -Math.PI / 2; blanket.rotation.z = 0.3; blanket.position.set(-2.4, 0.01, 1.2); g.add(blanket);
  put(g, tmesh(rbox(0.45, 0.25, 0.3, 0.05), '#a8783a', { outline: 0.5 }), -2.0, 0.13, 1.0); // a picnic basket
  // neighbours' roofs over the fence
  for (let i = 0; i < 5; i++) put(g, tmesh(G.box(8, 4, 6), ['#e8dcc4', '#d8c8b0', '#c8d0d8'][i % 3], { outline: 1, fog: 0.7 }), -24 + i * 12, 2, 22);
  g.userData = { swings };
  return g;
}
