// 3D toon sets for Day 16 (Juliane Koepcke, 17: on Christmas Eve 1971 her flight over the Peruvian rainforest flew into
// a thunderstorm, lightning struck it and it broke up in the air; she fell about 3 km still strapped into her row of
// seats, woke alone on the forest floor, followed a stream down to a river, and after about ten days found a boat and a
// shelter where forest workers found her the next day; she was the only one of 92 people to survive; Werner Herzog had
// planned to be on that flight; today she is a biologist who runs her parents' research station, Panguana).
// Owner rules: no gore, no bodies, no wreckage with people, no logos or registration on the plane, no flags, no faces in
// the sky or the clouds, stylised people, dense sets.
// Sets: the airport (Lima, the plane at the stairs), the cabin (turboprop, storm at the windows), the storm sky (the plane
// in black clouds, lightning), the fall (cloud layers above the green canopy), the forest floor (buttress trees, ferns,
// the seat row in the leaves, a stream), the river (wide brown water, forest walls, the shelter and the boat), the
// station (a stilt house in a clearing, dusk, bats). Props: the airliner (4 propellers, split into two), the seat row.
import * as THREE from 'three';
import { rng } from './draw.js';
import { tmesh, tinst, G, rbox } from './toon.js';
import { put, makeOcean } from './sets_ep3.js';
import { terrain } from './sets_ep4.js';
import { cloud3d } from './sets3d.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const glow = (c, op = 1, add = false) => new THREE.MeshBasicMaterial({ color: c, transparent: op < 1 || add, opacity: op, depthWrite: !(op < 1 || add), blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, fog: false });
const M4 = (x, y, z, sx, sy, sz, ry = 0, rx = 0, rz = 0) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(sx, sy, sz));
const col = (h) => new THREE.Color(h);
function strut(parent, a, b, r, c, ol = 0.4) {
  const d = b.clone().sub(a), L = d.length(); const m = tmesh(G.cyl(r, r, L, 8), c, { outline: ol });
  m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); parent.add(m); return m;
}
function gableGeo(w, h, roofH, d) {
  const sh = new THREE.Shape(); sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(w / 2, h); sh.lineTo(0, h + roofH); sh.lineTo(-w / 2, h); sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return g;
}
// jungle dressing on a height field: buttress trees with layered crowns, palms, ferns, vines, leaf litter
function jungleDress(g, H, R, { n = 70, area = [-40, 40, -40, 40], avoid = () => false, ol = 0.9 } = {}) {
  const [x0, x1, z0, z1] = area;
  const tr = [], bt = [], cn = [], cc = [], palm = [], fern = [], fc = [], vines = [], litter = [], lc = [];
  let tries = 0;
  while (tr.length < n && tries++ < n * 30) {
    const x = x0 + R() * (x1 - x0), z = z0 + R() * (z1 - z0); if (avoid(x, z)) continue;
    const h = 10 + R() * 12, y = H(x, z), r = 0.35 + R() * 0.35;
    tr.push(M4(x, y + h / 2, z, r, h, r, R() * 6));
    for (let k = 0; k < 4; k++) bt.push(M4(x, y + 0.6, z, 0.08, 1.3, 0.9 + R() * 0.4, k * 1.57 + R() * 0.4)); // buttress fins
    for (let k = 0; k < 4; k++) { cn.push(M4(x + (R() - 0.5) * 5, y + h - 1 + R() * 3, z + (R() - 0.5) * 5, 3 + R() * 2.5, 1.5 + R(), 3 + R() * 2.5)); cc.push(col(['#2e5a2a', '#3a6a2e', '#4a7a34', '#25502a'][k])); }
  }
  g.add(tinst(G.cyl(0.8, 1.1, 1, 8), '#6a5a44', tr, null, { outline: ol }));
  g.add(tinst(G.box(1, 1, 1), '#6a5a44', bt, null, { outline: ol * 0.5 }));
  g.add(tinst(G.sphere(1, 12, 9), '#3a6a2e', cn, cc, { outline: ol }));
  tries = 0; let np = 0;
  while (np < 45 && tries++ < 900) { const x = x0 + R() * (x1 - x0), z = z0 + R() * (z1 - z0); if (avoid(x, z)) continue; np++; const y = H(x, z), hh = 4 + R() * 5;
    palm.push(M4(x, y + hh / 2, z, 0.12, hh, 0.12)); for (let k = 0; k < 7; k++) palm.push(M4(x + Math.cos(k * 0.9) * 1.1, y + hh, z + Math.sin(k * 0.9) * 1.1, 0.22, 0.05, 1.5, k * 0.9 + Math.PI / 2, 0.35, 0)); }
  g.add(tinst(G.box(1, 1, 1), '#4a7a34', palm, null, { outline: 0.4 }));
  tries = 0;
  while (fern.length < 420 && tries++ < 8000) { const x = x0 + R() * (x1 - x0), z = z0 + R() * (z1 - z0); if (avoid(x, z)) continue; const s = 0.4 + R() * 0.8;
    fern.push(M4(x, H(x, z) + s * 0.35, z, s, s * 0.55, s, R() * 6)); fc.push(col(['#5a9a3a', '#4a8a34', '#6aa040', '#3a7a30'][fern.length % 4])); }
  g.add(tinst(G.sphere(1, 9, 6), '#5a9a3a', fern, fc, { outline: 0.5 }));
  for (let i = 0; i < 70; i++) { const x = x0 + R() * (x1 - x0), z = z0 + R() * (z1 - z0); if (avoid(x, z)) continue; const h = 4 + R() * 8; vines.push(M4(x, H(x, z) + 9 - h / 2 + R() * 4, z, 0.03, h, 0.03)); }
  g.add(tinst(G.cyl(1, 1, 1, 5), '#3a5a2a', vines, null, { outline: 0.2 }));
  for (let i = 0; i < 900; i++) { const x = x0 + R() * (x1 - x0), z = z0 + R() * (z1 - z0); if (avoid(x, z)) continue; litter.push(M4(x, H(x, z) + 0.02, z, 0.1 + R() * 0.12, 0.01, 0.06 + R() * 0.06, R() * 6)); lc.push(col(['#8a6a3a', '#a07a44', '#6a5a30', '#b08a4a'][i % 4])); }
  g.add(tinst(G.sphere(1, 6, 4), '#8a6a3a', litter, lc, { outline: 0 }));
}

// ===================== THE AIRLINER (four-engine turboprop, about 32 m; nose toward +z; no name, no logo) =====================
// userData.spin(t) turns the propellers; userData.split(k) breaks it into two pieces (front / tail) for the storm shot.
export function makeAirliner({ ol = 1.6 } = {}) {
  const g = new THREE.Group(); const front = new THREE.Group(), tail = new THREE.Group(); g.add(front); g.add(tail);
  const WHITE = '#f2efe8', SILVER = '#b8bec4', STRIPE = '#3a6a8a', DARK = '#2a3038';
  // fuselage: front from the nose to z -2, tail from -2 back
  put(front, tmesh(G.cyl(1.7, 1.7, 15, 28), WHITE, { outline: ol }), 0, 0, 5.5, Math.PI / 2, 0, 0);
  put(front, tmesh(G.sphere(1.7, 28, 18), WHITE, { outline: ol }), 0, 0, 13, 0, 0, 0, 1, 0.95, 1.6);
  put(front, tmesh(G.box(2.2, 0.6, 15), SILVER, { outline: 0 }), 0, -1.35, 5.5);
  put(tail, tmesh(G.cyl(1.7, 0.5, 13, 28), WHITE, { outline: ol }), 0, 0.3, -8.5, Math.PI / 2, 0, 0);
  for (const sd of [-1, 1]) { put(front, tmesh(G.box(0.04, 0.2, 15.5), STRIPE, { outline: 0 }), sd * 1.69, 0.05, 5.5); put(tail, tmesh(G.box(0.04, 0.2, 9), STRIPE, { outline: 0 }), sd * 1.55, 0.2, -6.2, 0, sd * 0.06, 0); }
  // cockpit windows + a row of cabin windows
  for (const sd of [-1, 1]) { put(front, tmesh(G.box(0.05, 0.35, 0.9), DARK, { outline: 0 }), sd * 0.9, 0.75, 14.1, 0, sd * 0.6, 0);
    for (let z = 11; z > -2; z -= 0.85) put(front, tmesh(G.box(0.05, 0.3, 0.24), DARK, { outline: 0 }), sd * 1.7, 0.45, z);
    for (let z = -2.6; z > -7; z -= 0.85) put(tail, tmesh(G.box(0.05, 0.3, 0.24), DARK, { outline: 0 }), sd * (1.66 + (z + 2) * 0.09), 0.48, z); }
  // wings (low) with four engine nacelles + propellers
  const wing = new THREE.Group(); wing.position.set(0, -0.9, 2.5); front.add(wing);
  for (const sd of [-1, 1]) { put(wing, tmesh(G.box(14.5, 0.32, 3.2), WHITE, { outline: ol * 0.8 }), sd * 7.8, 0, 0, 0, sd * -0.08, sd * 0.05); }
  const props = [];
  for (const x of [-9.5, -4.6, 4.6, 9.5]) { const n = new THREE.Group(); n.position.set(x, 0.05 + Math.abs(x) * 0.05, 1.2); wing.add(n);
    put(n, tmesh(G.capsule(0.55, 3.0), SILVER, { outline: ol * 0.7 }), 0, 0, 0, Math.PI / 2, 0, 0);
    put(n, tmesh(G.cyl(0.2, 0.05, 0.6, 12), DARK, { outline: 0.4 }), 0, 0, 2.3, Math.PI / 2, 0, 0);
    const p = new THREE.Group(); p.position.set(0, 0, 2.25); n.add(p); for (let k = 0; k < 4; k++) put(p, tmesh(G.box(0.22, 2.0, 0.05), DARK, { outline: 0.3 }), 0, 0, 0, 0, 0, k * Math.PI / 2);
    props.push(p); }
  // tail fin + tailplane
  put(tail, tmesh(G.box(0.25, 4.2, 3.6), WHITE, { outline: ol * 0.8 }), 0, 2.5, -13.2, -0.35, 0, 0);
  put(tail, tmesh(G.box(0.27, 0.5, 3.2), STRIPE, { outline: 0 }), 0, 3.4, -13.6, -0.35, 0, 0);
  for (const sd of [-1, 1]) put(tail, tmesh(G.box(4.8, 0.18, 2.0), WHITE, { outline: ol * 0.7 }), sd * 2.6, 0.7, -14, 0, sd * -0.12, 0);
  g.userData = {
    front, tail, props,
    spin(t) { props.forEach((p, i) => { p.rotation.z = t * 40 + i; }); },
    split(k) { front.position.set(0, -k * 2, k * 4); front.rotation.set(k * 0.35, k * 0.12, k * 0.5); tail.position.set(k * 1.5, k * 3, -k * 9); tail.rotation.set(-k * 0.5, -k * 0.2, -k * 0.7); },
  };
  return g;
}

// ===================== THE SEAT ROW (three seats on one frame, belts; origin on the floor under the middle seat) =====================
// SEATS = local positions of the three seat cushions (top surface y). The window seat is +x.
export const SR = { SEAT_Y: 0.46, SEATS: [V(-0.52, 0.46, 0), V(0, 0.46, 0), V(0.52, 0.46, 0)] };
export function makeSeatRow({ c = '#6a7a9a' } = {}) {
  const g = new THREE.Group();
  for (const s of SR.SEATS) {
    put(g, tmesh(rbox(0.48, 0.12, 0.48, 0.04), c, { outline: 0.6 }), s.x, 0.4, 0);
    put(g, tmesh(rbox(0.48, 0.72, 0.12, 0.05), c, { outline: 0.6 }), s.x, 0.8, -0.22, -0.12, 0, 0);
    put(g, tmesh(rbox(0.36, 0.14, 0.07, 0.03), '#f2ece0', { outline: 0.4 }), s.x, 1.13, -0.25, -0.12, 0, 0);
    for (const sd of [-1, 1]) put(g, tmesh(G.box(0.05, 0.02, 0.3), '#8a8a7a', { outline: 0.2 }), s.x + sd * 0.12, 0.47, 0.05); // belt halves
  }
  for (const x of [-0.78, -0.26, 0.26, 0.78]) put(g, tmesh(G.box(0.06, 0.05, 0.42), '#3a4048', { outline: 0.4 }), x, 0.6, 0.02); // armrests
  for (const x of [-0.6, 0.6]) { put(g, tmesh(G.box(0.05, 0.34, 0.05), '#3a4048', { outline: 0.4 }), x, 0.17, 0.12); put(g, tmesh(G.box(0.05, 0.34, 0.05), '#3a4048', { outline: 0.4 }), x, 0.17, -0.16); }
  put(g, tmesh(G.box(1.6, 0.05, 0.05), '#3a4048', { outline: 0.4 }), 0, 0.3, 0.12); put(g, tmesh(G.box(1.6, 0.05, 0.05), '#3a4048', { outline: 0.4 }), 0, 0.3, -0.16);
  return g;
}

// ===================== THE CABIN (turboprop, 1971: rows of three + two, small windows, the storm outside) =====================
// userData.storm(k) sets the window light (0 = grey day, 1 = lightning white); SEAT = the window seat Juliane sits in.
export const CB = { SEAT: V(1.15, 0, -3.12), MUM: V(0.62, 0, -3.12) }; // row 6 (z = 2.4 - 6 * 0.92)
export function makeCabin16() {
  const g = new THREE.Group(), R = rng(161);
  const RA = 1.75;
  const shell = new THREE.CylinderGeometry(RA, RA, 22, 32, 1, true); shell.rotateX(Math.PI / 2);
  put(g, tmesh(shell, '#e8e0cc', { outline: 0, side: THREE.BackSide }), 0, 1.2, -6);
  put(g, tmesh(G.box(3.3, 0.1, 22), '#6a5a4a', { outline: 0 }), 0, -0.05, -6);
  put(g, tmesh(G.box(0.6, 0.012, 22), '#8a3a3a', { outline: 0 }), 0.15, 0.005, -6); // aisle runner
  const winMat = glow('#5a6470'); const wins = [];
  for (let z = 3; z > -16; z -= 0.9) for (const s of [-1, 1]) {
    const w = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.36), winMat); w.position.set(s * (RA - 0.08), 1.3, z); w.rotation.y = -s * Math.PI / 2; g.add(w); wins.push(w);
    put(g, tmesh(G.torus(0.16, 0.03), '#d8d0bc', { outline: 0.3 }), s * (RA - 0.09), 1.3, z, 0, s * Math.PI / 2, 0, 0.9, 1.2, 1);
  }
  for (const s of [-1, 1]) { put(g, tmesh(rbox(0.8, 0.42, 19, 0.08), '#f2ece0', { outline: 0.6 }), s * 1.1, 2.0, -6.5, 0, 0, s * -0.25); put(g, tmesh(G.box(0.05, 0.05, 19), '#3a6a8a', { outline: 0 }), s * 0.72, 1.78, -6.5); }
  put(g, tmesh(G.box(1.4, 0.04, 19), '#f3e8d4', { outline: 0 }), 0, 2.5, -6.5);
  // seats: left pair (x -1.2, -0.7), right triple (x 0.1 .. 1.15)
  const seatCol = ['#6a7a9a', '#8a5a4a']; const rows = [];
  for (let row = 0; row < 14; row++) { const z = 2.4 - row * 0.92;
    for (const x of [-1.2, -0.7, 0.1, 0.62, 1.15]) { const s = new THREE.Group(); s.position.set(x, 0, z); g.add(s);
      put(s, tmesh(rbox(0.48, 0.12, 0.48, 0.04), seatCol[row % 2], { outline: 0.5 }), 0, 0.4, 0);
      put(s, tmesh(rbox(0.48, 0.72, 0.12, 0.05), seatCol[row % 2], { outline: 0.5 }), 0, 0.8, -0.22, -0.12, 0, 0);
      put(s, tmesh(rbox(0.36, 0.14, 0.07, 0.03), '#f2ece0', { outline: 0.4 }), 0, 1.13, -0.25, -0.12, 0, 0);
      put(s, tmesh(G.box(0.05, 0.36, 0.38), '#3a4048', { outline: 0.4 }), 0, 0.18, 0); }
    rows.push(z); }
  // Christmas: wrapped gifts in the bins and on the floor, a small paper star garland at the front bulkhead
  const gifts = [], gc = []; for (let i = 0; i < 14; i++) { const z = 2 - R() * 14; gifts.push(M4((R() < 0.5 ? -1 : 1) * 1.05, 2.0, z, 0.25 + R() * 0.2, 0.18, 0.25)); gc.push(col(['#c83a3a', '#3a8a5a', '#e8c84a', '#3a6aa8'][i % 4])); }
  g.add(tinst(G.box(1, 1, 1), '#c83a3a', gifts, gc, { outline: 0.4 }));
  put(g, tmesh(G.box(3.4, 2.6, 0.1), '#d8d0bc', { outline: 0.6 }), 0, 1.2, 4.2);
  for (let i = 0; i < 9; i++) put(g, tmesh(G.cyl(0.07, 0.07, 0.02, 5), ['#e8c84a', '#c83a3a', '#3a8a5a'][i % 3], { outline: 0.2 }), -1.2 + i * 0.3, 2.1 - Math.sin(i / 8 * Math.PI) * 0.15, 4.14, Math.PI / 2, 0, 0);
  g.userData = {
    wins, rows,
    storm(k) { winMat.color.setRGB(0.3 + 0.7 * k, 0.33 + 0.67 * k, 0.38 + 0.62 * k); },
  };
  return g;
}

// ===================== THE STORM SKY (the plane in black clouds; the big clouds stay below / around, never faces) =====================
export function makeStormSky() {
  const g = new THREE.Group(), R = rng(163);
  for (let i = 0; i < 34; i++) { const a = R() * 6.28, r = 60 + R() * 260; const c = cloud3d(16300 + i, { outline: 0, fog: 0.5, color: ['#4a505c', '#3e4450', '#565c68'][i % 3], puffs: 7 });
    c.scale.set(40 + R() * 50, 22 + R() * 20, 40 + R() * 50); c.position.set(Math.cos(a) * r, -40 + R() * 70, Math.sin(a) * r); g.add(c); }
  const near = []; for (let i = 0; i < 16; i++) { const c = cloud3d(16400 + i, { outline: 0, fog: 0.4, color: '#5a606c', puffs: 6 }); c.scale.setScalar(8 + R() * 8); c.position.set((R() - 0.5) * 80, -6 + R() * 12, (R() - 0.5) * 120); g.add(c); near.push(c); }
  g.userData = { near };
  return g;
}

// ===================== THE FALL (cloud layers, the green canopy far below with a brown river; seat falls through) =====================
export const FL = { CANOPY_Y: -300 };
export function makeFallSky() {
  const g = new THREE.Group(), R = rng(167);
  for (let i = 0; i < 60; i++) { const c = cloud3d(16700 + i, { outline: 0, fog: 0.35, color: i % 3 ? '#8a909a' : '#a8acb4', puffs: 6 }); const s = 14 + R() * 26; c.scale.set(s * 1.6, s * 0.6, s * 1.6); c.position.set((R() - 0.5) * 360, -60 - R() * 200, (R() - 0.5) * 360); g.add(c); }
  // canopy: a green floor of crowns, and a brown river winding through
  put(g, tmesh(G.box(2400, 2, 2400), '#2e5a2a', { outline: 0, fog: 0.6 }), 0, FL.CANOPY_Y - 4, 0);
  const cr = [], cc = []; for (let i = 0; i < 1600; i++) { const x = (R() - 0.5) * 700, z = (R() - 0.5) * 700; const s = 6 + R() * 9; cr.push(M4(x, FL.CANOPY_Y + R() * 4, z, s, s * 0.5, s)); cc.push(col(['#2e5a2a', '#3a6a2e', '#4a7a34', '#25502a', '#5a8a3a'][i % 5])); }
  g.add(tinst(G.sphere(1, 10, 7), '#3a6a2e', cr, cc, { outline: 0.6 }));
  const rv = []; for (let i = 0; i < 80; i++) { const z = -400 + i * 10; rv.push(M4(60 * Math.sin(z * 0.012) + 30, FL.CANOPY_Y + 1, z, 14, 1, 11, Math.cos(z * 0.012) * 0.6)); }
  g.add(tinst(G.box(1, 1, 1), '#8a6a44', rv, null, { outline: 0 }));
  return g;
}

// ===================== THE FOREST FLOOR + STREAM (she wakes under the seat row; a small stream runs south to the river) =====================
// The stream channel runs along x = sx(z) toward -z, getting wider; the water surface is at y = FF.WATER.
export const FF = { WATER: -0.42, sx: (z) => 2.6 * Math.sin(z * 0.07) + 3, SEAT: V(-1.2, 0, 1.4) };
const ffH = (x, z) => { const w = 0.9 + Math.max(0, -z) * 0.03; const d = Math.abs(x - FF.sx(z)); const bank = d < w ? -0.75 * Math.cos((d / w) * Math.PI / 2) : 0; return bank + 0.25 * Math.sin(x * 0.3) * Math.cos(z * 0.23) * Math.min(1, d / 3) + Math.max(0, Math.hypot(x, z) - 45) * 0.15; };
FF.h = ffH;
export function makeForestFloor() {
  const g = new THREE.Group(), R = rng(171);
  g.add(terrain(ffH, 160, 240, '#5a4a2e'));
  const water = makeOcean(400, 40); water.position.set(0, FF.WATER, 0); g.add(water);
  const wu = water.userData.u; wu.uAmp.value = 0.02; wu.uDeep.value.set('#4a3a22'); wu.uShallow.value.set('#6a5a3a'); wu.uHi.value.set('#a8a080'); wu.uFoam.value.set('#d8d4c0');
  const avoid = (x, z) => Math.abs(x - FF.sx(z)) < 2.2 || Math.hypot(x - FF.SEAT.x, z - FF.SEAT.z) < 2.4 || Math.hypot(x, z) < 1.5;
  jungleDress(g, ffH, R, { n: 80, area: [-45, 45, -60, 40], avoid });
  // a mossy fallen log across the stream, stones in the water
  put(g, tmesh(G.cyl(0.28, 0.32, 6, 12), '#5a4a34', { outline: 0.8 }), FF.sx(-9), 0.05, -9, 0, 0, Math.PI / 2 + 0.1);
  const st = []; for (let i = 0; i < 40; i++) { const z = -R() * 40 + 8; st.push(M4(FF.sx(z) + (R() - 0.5) * 1.4, FF.WATER - 0.05, z, 0.2 + R() * 0.25, 0.12, 0.2 + R() * 0.2, R() * 6)); }
  g.add(tinst(G.sphere(1, 8, 6), '#7a7468', st, null, { outline: 0.5 }));
  // the seat row lying in the ferns, tipped on its back a little (she wakes still under it)
  const row = makeSeatRow(); row.position.set(FF.SEAT.x, ffH(FF.SEAT.x, FF.SEAT.z) + 0.02, FF.SEAT.z); row.rotation.set(-0.25, 0.4, 0.06); g.add(row);
  // butterflies (bright, slow), sunbeams through the canopy
  const flies = []; for (let i = 0; i < 18; i++) { const b = new THREE.Group(); for (const sd of [-1, 1]) put(b, new THREE.Mesh(new THREE.CircleGeometry(0.05, 10), glow(['#3aa0e8', '#f2c84a', '#e8762c'][i % 3])), sd * 0.04, 0, 0, -Math.PI / 2, 0, sd * 0.4); b.userData.ph = R() * 6; b.userData.c = V((R() - 0.5) * 14, 0.8 + R() * 1.6, (R() - 0.5) * 14); g.add(b); flies.push(b); }
  for (let i = 0; i < 10; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 1.4, 22, 10, 1, true), new THREE.MeshBasicMaterial({ color: '#f8f0c8', transparent: true, opacity: 0.07, depthWrite: false, side: THREE.DoubleSide, fog: false })); m.position.set((R() - 0.5) * 30, 9, (R() - 0.5) * 30); m.rotation.set(0.2, 0, 0.15); g.add(m); }
  g.userData = { water, row, flies,
    update(t) { wu.uTime.value = t; flies.forEach((b) => { const p = b.userData.ph; b.position.copy(b.userData.c).add(V(Math.sin(t * 0.7 + p) * 1.2, Math.sin(t * 1.9 + p) * 0.3, Math.cos(t * 0.6 + p) * 1.2)); b.children.forEach((w, i) => { w.rotation.z = (i ? -1 : 1) * (0.3 + Math.abs(Math.sin(t * 14 + p)) * 0.9); }); }); } };
  return g;
}

// ===================== THE RIVER (wide brown water between forest walls; the shelter and the boat on the bank) =====================
// Water along z, x in [-RV.W, RV.W]; the east bank (+x) has the shelter at RV.HUT and the boat at RV.BOAT.
export const RV = { W: 9, WATER: -0.3, HUT: V(12.8, 0, -18), BOAT: V(9.2, 0, -14.5) };
const rvH = (x, z) => { const d = Math.abs(x) - RV.W; return d < 0 ? -1.4 : Math.min(0.15 + d * 0.25, 0.9 + d * 0.06) + 0.2 * Math.sin(z * 0.2) * Math.cos(x * 0.3) * Math.min(1, d / 2); };
RV.h = rvH;
export function makeRiver() {
  const g = new THREE.Group(), R = rng(173);
  g.add(terrain(rvH, 260, 260, '#6a5a3a'));
  const water = makeOcean(600, 60); water.position.set(0, RV.WATER, 0); g.add(water);
  const wu = water.userData.u; wu.uAmp.value = 0.05; wu.uDeep.value.set('#6a4e30'); wu.uShallow.value.set('#8a6a44'); wu.uHi.value.set('#c8a878'); wu.uFoam.value.set('#e8dcc0');
  const avoid = (x, z) => Math.abs(x) < RV.W + 1.5 || Math.hypot(x - RV.HUT.x, z - RV.HUT.z) < 4.5 || Math.hypot(x - RV.BOAT.x, z - RV.BOAT.z) < 2.5;
  jungleDress(g, rvH, R, { n: 110, area: [-70, 70, -110, 60], avoid });
  // muddy beaches and driftwood on the banks
  const dw = []; for (let i = 0; i < 30; i++) { const sd = R() < 0.5 ? -1 : 1, z = -80 + R() * 130; dw.push(M4(sd * (RV.W + 0.6 + R() * 1.5), 0.1, z, 0.12, 0.12, 1.5 + R() * 2.5, R() * 6, Math.PI / 2, 0)); }
  g.add(tinst(G.cyl(1, 1, 1, 6), '#8a7a5a', dw, null, { outline: 0.5 }));
  // the shelter: a palm-thatched roof on four posts, a platform, a few tins and a jerrycan under it
  const hut = new THREE.Group(); hut.position.set(RV.HUT.x, rvH(RV.HUT.x, RV.HUT.z), RV.HUT.z); hut.rotation.y = -Math.PI / 2; g.add(hut);
  for (const [x, z] of [[-1.6, -1.2], [1.6, -1.2], [-1.6, 1.2], [1.6, 1.2]]) put(hut, tmesh(G.cyl(0.08, 0.09, 2.6, 8), '#6a5034', { outline: 0.5 }), x, 1.3, z);
  put(hut, tmesh(gableGeo(4.2, 0.01, 1.3, 3.4), '#b89a5a', { outline: 0.9 }), 0, 2.5, 0);
  put(hut, tmesh(G.box(3.4, 0.12, 2.6), '#8a6a44', { outline: 0.5 }), 0, 0.5, 0);
  put(hut, tmesh(rbox(0.3, 0.45, 0.2, 0.03), '#3a6a3a', { outline: 0.4 }), 1.0, 0.8, -0.6); put(hut, tmesh(G.cyl(0.08, 0.08, 0.14, 10), '#a8a8a0', { outline: 0.3 }), 0.6, 0.63, -0.8);
  RV.FLOOR_Y = hut.position.y + 0.56;
  // the boat: a long wooden dugout with a small outboard motor, tied to a stake
  const boat = new THREE.Group(); boat.position.set(RV.BOAT.x, RV.WATER + 0.05, RV.BOAT.z); boat.rotation.y = 0.12; g.add(boat);
  const hull = new THREE.Shape(); hull.moveTo(-0.45, -3); hull.lineTo(0.45, -3); hull.quadraticCurveTo(0.5, 2.5, 0, 3.3); hull.quadraticCurveTo(-0.5, 2.5, -0.45, -3);
  const hg = new THREE.ExtrudeGeometry(hull, { depth: 0.45, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06 }); hg.rotateX(-Math.PI / 2); hg.rotateY(Math.PI);
  put(boat, tmesh(hg, '#6a4a2e', { outline: 0.8 }), 0, -0.2, 0); put(boat, tmesh(G.box(0.7, 0.04, 5.6), '#4a3420', { outline: 0 }), 0, 0.2, 0.1);
  put(boat, tmesh(G.box(0.18, 0.5, 0.22), '#3a3e46', { outline: 0.4 }), 0, 0.45, -3.15); put(boat, tmesh(G.cyl(0.03, 0.03, 0.7, 6), '#3a3e46', { outline: 0.3 }), 0, 0.0, -3.25);
  put(boat, tmesh(G.box(0.7, 0.05, 0.25), '#8a6a44', { outline: 0.3 }), 0, 0.42, 0.8); put(boat, tmesh(G.box(0.7, 0.05, 0.25), '#8a6a44', { outline: 0.3 }), 0, 0.42, -1.6);
  boat.userData.BENCH = [V(0, 0.45, 0.8), V(0, 0.45, -1.6)];
  put(g, tmesh(G.cyl(0.05, 0.05, 1.4, 6), '#6a5034', { outline: 0.3 }), RV.BOAT.x + 1.1, 0.3, RV.BOAT.z + 3.2, 0.2, 0, -0.3);
  g.userData = { water, hut, boat, update(t) { wu.uTime.value = t; } };
  return g;
}

// ===================== THE AIRPORT (Lima, Christmas Eve morning: the plane at the stairs, the terminal, palms, hills) =====================
export const AP = { STAIRS: V(-2.1, 0, 6.5), PLANE: V(-4.2, 2.6, 0) };
export function makeAirport16() {
  const g = new THREE.Group(), R = rng(179);
  put(g, tmesh(G.box(600, 0.2, 600), '#bab6aa', { outline: 0, fog: 0.4 }), 0, -0.1, 0);
  for (let z = -60; z < 60; z += 5) put(g, tmesh(G.box(0.25, 0.01, 2.6), '#e8c84a', { outline: 0 }), 4, 0.01, z);
  const plane = makeAirliner({ ol: 1.4 }); plane.position.copy(AP.PLANE); g.add(plane);
  // boarding stairs on wheels at the front door (left side, +x of the plane = toward the camera side)
  const st = new THREE.Group(); st.position.copy(AP.STAIRS); g.add(st);
  for (let i = 0; i < 9; i++) put(st, tmesh(G.box(1.1, 0.06, 0.32), '#d8d4ca', { outline: 0.3 }), 0, 0.25 + i * 0.27, 2.4 - i * 0.3);
  for (const sd of [-1, 1]) { strut(st, V(sd * 0.58, 0.3, 2.5), V(sd * 0.58, 2.6, -0.2), 0.04, '#e8e4da'); strut(st, V(sd * 0.58, 1.2, 2.5), V(sd * 0.58, 3.4, -0.2), 0.03, '#e8e4da'); }
  put(st, tmesh(G.box(1.3, 0.12, 3.0), '#5a6068', { outline: 0.4 }), 0, 0.15, 1.2);
  st.userData = { TOP: V(0, 2.7, -0.3) };
  // the terminal: long low building with glass, a control tower, palm trees, the brown coastal hills behind
  const tm = new THREE.Group(); tm.position.set(18, 0, -18); tm.rotation.y = -0.5; g.add(tm);
  put(tm, tmesh(rbox(40, 7, 12, 0.2), '#e8e2d2', { outline: 1 }), 0, 3.5, 0);
  for (let i = 0; i < 16; i++) put(tm, tmesh(G.box(1.8, 3.2, 0.05), '#3a5a6a', { outline: 0.2 }), -17 + i * 2.3, 3.0, 6.02);
  put(tm, tmesh(G.cyl(1.4, 1.6, 14, 12), '#e8e2d2', { outline: 0.8 }), 14, 7, -2); put(tm, tmesh(G.cyl(2.4, 2.2, 2.4, 12), '#3a5a6a', { outline: 0.6 }), 14, 15, -2);
  const palms = []; for (let i = 0; i < 14; i++) { const x = -10 + i * 4 + R() * 1.5, z = -6 - R() * 3; const h = 6 + R() * 3; palms.push(M4(x, h / 2, z, 0.2, h, 0.2)); for (let k = 0; k < 8; k++) palms.push(M4(x + Math.cos(k * 0.8) * 1.3, h, z + Math.sin(k * 0.8) * 1.3, 0.3, 0.06, 2.0, k * 0.8 + Math.PI / 2, 0.3, 0)); }
  tm.add(tinst(G.box(1, 1, 1), '#4a7a3a', palms, null, { outline: 0.5 }));
  const hills = []; for (let i = 0; i < 26; i++) hills.push(M4(-400 + i * 32 + R() * 20, 0, -260 - R() * 80, 60 + R() * 50, 25 + R() * 35, 40 + R() * 30));
  g.add(tinst(G.sphere(1, 12, 8), '#b89a78', hills, null, { outline: 0, fog: 1 }));
  const vans = []; for (let i = 0; i < 4; i++) vans.push(M4(8 + i * 4, 0.7, 10 + (i % 2) * 3, 1.8, 1.4, 3.5, 0.3 * i)); g.add(tinst(rbox(1, 1, 1, 0.08), '#e8e4da', vans, null, { outline: 0.6 }));
  g.userData = { plane, stairs: st, terminal: tm };
  return g;
}

// ===================== THE STATION (today: a wooden stilt house in a clearing by the river; dusk; bats) =====================
export const ST = { PORCH: V(0, 1.4, 2.2), CAM: V(5, 0, 4), h: (x, z) => 0.2 * Math.sin(x * 0.2) * Math.cos(z * 0.15) + Math.max(0, Math.hypot(x, z) - 16) * 0.12 };
export function makeStation() {
  const g = new THREE.Group(), R = rng(181);
  g.add(terrain(ST.h, 200, 140, '#5a7a3a'));
  jungleDress(g, ST.h, R, { n: 90, area: [-60, 60, -60, 50], avoid: (x, z) => Math.hypot(x, z) < 15 });
  // the house on stilts: platform, walls, a tin roof, a porch with a rail and steps, a table with notes and binoculars
  const h = new THREE.Group(); g.add(h);
  for (const x of [-3, 0, 3]) for (const z of [-2.5, 0, 2.5]) put(h, tmesh(G.cyl(0.1, 0.12, 1.4, 8), '#6a5034', { outline: 0.5 }), x, 0.7, z);
  put(h, tmesh(G.box(7, 0.15, 6), '#8a6a44', { outline: 0.6 }), 0, 1.4, 0);
  put(h, tmesh(G.box(6.6, 2.4, 3.6), '#a8865a', { outline: 0.8 }), 0, 2.65, -1.0);
  put(h, tmesh(gableGeo(7.6, 0.01, 1.6, 6.8), '#8a9098', { outline: 0.8 }), 0, 3.85, 0);
  for (let i = 0; i < 3; i++) put(h, tmesh(G.box(0.9, 0.8, 0.05), '#f2e2a8', { outline: 0.3 }), -2.2 + i * 2.2, 2.8, 0.82);
  for (let x = -3.4; x <= 3.4; x += 0.85) put(h, tmesh(G.cyl(0.035, 0.035, 0.9, 6), '#6a5034', { outline: 0.3 }), x, 1.9, 2.9);
  put(h, tmesh(G.box(7, 0.06, 0.08), '#6a5034', { outline: 0.3 }), 0, 2.35, 2.9);
  for (let i = 0; i < 5; i++) put(h, tmesh(G.box(1.2, 0.06, 0.3), '#8a6a44', { outline: 0.3 }), 4.0, 0.25 + i * 0.27, 1.6 - i * 0.0, 0, 0, 0);
  put(h, tmesh(G.box(1.4, 0.06, 0.8), '#6a5034', { outline: 0.4 }), 1.6, 2.25, 1.6); for (const [x, z] of [[1.0, 1.3], [2.2, 1.3], [1.0, 1.9], [2.2, 1.9]]) put(h, tmesh(G.box(0.05, 0.8, 0.05), '#6a5034', { outline: 0.2 }), x, 1.85, z);
  put(h, tmesh(G.box(0.3, 0.02, 0.22), '#f2ece0', { outline: 0.2 }), 1.3, 2.29, 1.6, 0, 0.2, 0); put(h, tmesh(G.box(0.24, 0.02, 0.18), '#e8dcc0', { outline: 0.2 }), 1.75, 2.29, 1.5, 0, -0.3, 0);
  const bino = new THREE.Group(); for (const sd of [-1, 1]) put(bino, tmesh(G.cyl(0.03, 0.035, 0.13, 10), '#2a2e34', { outline: 0.3 }), sd * 0.035, 0, 0, Math.PI / 2, 0, 0); bino.position.set(2.0, 2.32, 1.75); h.add(bino);
  // a mist net between two poles at the forest edge (for counting bats), a lantern on the porch
  for (const x of [-9, -5]) put(g, tmesh(G.cyl(0.04, 0.04, 3, 6), '#6a5034', { outline: 0.3 }), x, 1.5, 6);
  put(g, new THREE.Mesh(new THREE.PlaneGeometry(4, 2.4, 8, 5), new THREE.MeshBasicMaterial({ color: '#d8d8d0', wireframe: true, transparent: true, opacity: 0.35 })), -7, 1.6, 6);
  const lamp = put(h, new THREE.Mesh(G.sphere(0.09, 12, 8), glow('#ffd890')), -2.6, 2.9, 2.85);
  // bats (small dark flapping shapes over the clearing at dusk)
  const bats = []; for (let i = 0; i < 24; i++) { const b = new THREE.Group(); for (const sd of [-1, 1]) put(b, tmesh(G.box(0.22, 0.01, 0.1), '#1a1a20', { outline: 0 }), sd * 0.11, 0, 0); put(b, tmesh(G.sphere(0.05, 8, 6), '#1a1a20', { outline: 0 }), 0, 0, 0); b.userData.ph = R() * 6; b.userData.r = 6 + R() * 10; b.userData.y = 5 + R() * 6; g.add(b); bats.push(b); }
  // film camera on a tripod (the Herzog shot), placed by the episode
  const cam = new THREE.Group(); g.add(cam);
  for (let k = 0; k < 3; k++) strut(cam, V(0, 1.3, 0), V(Math.cos(k * 2.09) * 0.45, 0, Math.sin(k * 2.09) * 0.45), 0.02, '#2a2e34', 0.3);
  put(cam, tmesh(rbox(0.25, 0.3, 0.5, 0.03), '#2a2e34', { outline: 0.5 }), 0, 1.5, 0); put(cam, tmesh(G.cyl(0.07, 0.08, 0.25, 12), '#14161a', { outline: 0.4 }), 0, 1.5, 0.35, Math.PI / 2, 0, 0);
  for (const z of [-0.12, 0.12]) put(cam, tmesh(G.cyl(0.14, 0.14, 0.04, 16), '#2a2e34', { outline: 0.3 }), 0, 1.78, z, 0, 0, Math.PI / 2);
  cam.position.copy(ST.CAM); cam.visible = false;
  g.userData = { house: h, bats, lamp, filmCam: cam, FLOOR_Y: 1.48,
    update(t) { bats.forEach((b) => { const p = b.userData.ph, a = t * 0.9 + p; b.position.set(Math.cos(a) * b.userData.r, b.userData.y + Math.sin(t * 2 + p) * 0.6, Math.sin(a) * b.userData.r - 2); b.rotation.y = -a; b.children[0].rotation.z = Math.sin(t * 18 + p) * 0.7; b.children[1].rotation.z = -Math.sin(t * 18 + p) * 0.7; }); } };
  return g;
}
