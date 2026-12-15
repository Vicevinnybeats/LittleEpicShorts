// 3D toon sets for Day 12 (the 33 miners of the San Jose mine, Atacama Desert, Chile: the collapse of 5 Aug 2010, 17 days
// without contact in the emergency shelter ~700 m down, the drill that broke through on day 17 with the note "we are well
// in the shelter, the 33", the rescue in a narrow steel capsule in October, 69 days; the last man out was the shift boss).
// Owner rules: dense sets, no flags (the real capsule was painted in flag colours: here it is plain grey), no company
// logos, no insignia, no faces in the sky, no injuries. Sets: the mine tunnel (rough rock, a duct, pipes, lamps, a pickup,
// the collapse wall, the drill breakthrough, the rescue shaft opening), the emergency shelter (benches, the nearly empty
// food cabinet, water drums, cardboard on the floor, the ration table), a cutaway of the mountain (strata, the ramp, the
// shelter, drill holes, the rescue shaft), the desert surface (the mine portal, drill rigs, the camp of tents, the
// headframe with the capsule, floodlights, a fence with the families).
import * as THREE from 'three';
import { rng } from './draw.js';
import { part } from './layer.js';
import { tmesh, tinst, G, rbox } from './toon.js';
import { put, txt } from './sets_ep3.js';
import { makeExtra } from './sets_ep2.js';
import { makeTruck } from './sets_ep4.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const glow = (c, op = 1, add = false) => new THREE.MeshBasicMaterial({ color: c, transparent: op < 1 || add, opacity: op, depthWrite: !(op < 1 || add), blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, fog: false });
const M4 = (x, y, z, sx, sy, sz, ry = 0, rx = 0, rz = 0) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(sx, sy, sz));
const col = (h) => new THREE.Color(h);
const ROCK = '#7a6a5a', ROCK2 = '#6a5a4c', DIRT = '#5e5244';

// a rough rock shell: a cross-section profile (x, y) swept along z, pushed in/out by smooth noise (inside of a tunnel)
function profile(hw, wallH, rise, n = 8, m = 18) {
  const P = [];
  for (let i = 0; i <= n; i++) P.push([-hw, wallH * i / n]);
  for (let i = 1; i < m; i++) { const a = Math.PI - Math.PI * i / m; P.push([hw * Math.cos(a), wallH + rise * Math.sin(a)]); }
  for (let i = n; i >= 0; i--) P.push([hw, wallH * i / n]);
  return P;
}
function shell(prof, z0, z1, nz, amp, seed, cy) {
  const pos = [], idx = [], np = prof.length;
  const nse = (x, y, z) => Math.sin(x * 1.7 + seed) * Math.cos(z * 1.3 + y) * 0.5 + Math.sin(y * 2.3 + z * 0.7 + seed) * 0.3 + Math.sin(z * 3.1 + x * 2.2) * 0.2;
  for (let j = 0; j <= nz; j++) {
    const z = z0 + (z1 - z0) * j / nz;
    for (let i = 0; i < np; i++) { const [x, y] = prof[i]; const dx = x, dy = y - cy, L = Math.hypot(dx, dy) || 1; const d = amp * nse(x, y, z) * Math.min(1, y / 0.4); pos.push(x + dx / L * d, y + dy / L * d, z); }
  }
  for (let j = 0; j < nz; j++) for (let i = 0; i < np - 1; i++) { const a = j * np + i, b = a + 1, c = a + np, d = c + 1; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}
// a lumpy boulder
function boulderGeo(seed, r = 0.5) {
  const geo = new THREE.IcosahedronGeometry(r, 1), p = geo.attributes.position, R = rng(seed);
  const k = [R() * 6, R() * 6, R() * 6];
  for (let i = 0; i < p.count; i++) { const v = V(p.getX(i), p.getY(i), p.getZ(i)); v.multiplyScalar(1 + 0.22 * Math.sin(v.x * 7 + k[0]) * Math.cos(v.y * 6 + k[1]) + 0.12 * Math.sin(v.z * 9 + k[2])); v.y *= 0.8; p.setXYZ(i, v.x, v.y, v.z); }
  geo.computeVertexNormals(); return geo;
}
const BOULDERS = [0, 1, 2, 3, 4, 5].map((i) => boulderGeo(40 + i));

// a hard hat on a background extra (plain, with a small lit lamp)
export function makeMiner(seed, { coat, trousers = '#3e4048', hat = '#ece6d6', lamp = true } = {}) {
  const coats = ['#7a8a96', '#6a6e5a', '#8a7a64', '#5a6a7a', '#9a8a70', '#4e5a5e'];
  const R = rng(seed + 900);
  const e = makeExtra(seed, { coat: coat || coats[Math.floor(R() * coats.length)], trousers, hair: ['#2a2426', '#3a2a22', '#1d1a24', '#5a4a3a'][Math.floor(R() * 4)] });
  const h = e.userData.head;
  put(h, tmesh(new THREE.SphereGeometry(0.175, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), hat, { outline: 0.8 }), 0, 0.04, 0, -0.1, 0, 0, 1, 1, 1.08);
  put(h, tmesh(G.torus(0.175, 0.014), hat, { outline: 0.5 }), 0, 0.04, 0, Math.PI / 2 - 0.1, 0, 0, 1, 1.08, 1);
  if (lamp) put(h, new THREE.Mesh(G.cyl(0.03, 0.03, 0.03, 12), glow('#fff2c0')), 0, 0.12, 0.17, Math.PI / 2 - 0.35, 0, 0);
  return e;
}

// ===================== THE MINE TUNNEL =====================
// Runs along z (floor y 0, walls x +-2.6, arch top y 4.0). The men are at the deep end (+z); the exit ramp is toward -z,
// where the collapse wall closes it (TN.WALL_Z). The drill breaks through the right wall high up at TN.DRILL (axis TN.DAX).
// The rescue shaft opens in the ceiling at TN.SHAFT.
export const TN = { HW: 2.6, WALL_Z: -12, DRILL: V(2.45, 2.5, 5.0), DAX: V(-0.55, -0.75, 0.1).normalize(), SHAFT: V(-0.6, 4.05, 10.5), Z0: 18, Z1: -40, LAMP_Y: 2.6, CRATE: V(1.9, 0.44, 7.6) };
export function makeTunnel() {
  const g = new THREE.Group(), R = rng(1212), o = { outline: 0.6, fog: 0.4 };
  g.add(tmesh(shell(profile(TN.HW, 2.4, 1.6), TN.Z0, TN.Z1, 90, 0.28, 3, 1.4), ROCK, { outline: 0, side: THREE.DoubleSide, fog: 0.4 }));
  put(g, tmesh(G.box(5.4, 0.1, TN.Z0 - TN.Z1), DIRT, { outline: 0, fog: 0.4 }), 0, -0.05, (TN.Z0 + TN.Z1) / 2);
  put(g, tmesh(G.box(6, 5, 0.3), ROCK2, { outline: 0, fog: 0.4 }), 0, 2.2, TN.Z1 + 0.1); put(g, tmesh(G.box(6, 5, 0.3), ROCK2, { outline: 0, fog: 0.4 }), 0, 2.2, TN.Z0 - 0.1);
  // wheel ruts, puddles, loose rocks on the floor
  const ruts = []; for (const x of [-0.9, 0.9]) ruts.push(M4(x, 0.005, (TN.Z0 + TN.Z1) / 2, 0.35, 0.01, TN.Z0 - TN.Z1 - 0.4)); g.add(tinst(G.box(1, 1, 1), '#4a4036', ruts, null, { outline: 0, fog: 0.4 }));
  const pud = []; for (let i = 0; i < 9; i++) pud.push(M4((R() - 0.5) * 3, 0.012, TN.Z1 + 4 + R() * (TN.Z0 - TN.Z1 - 8), 0.6 + R(), 0.01, 0.4 + R() * 0.6, R() * 3)); g.add(tinst(G.cyl(1, 1, 1, 14), '#3a3a3e', pud, null, { outline: 0, fog: 0.4 }));
  const rk = [], rc = []; for (let i = 0; i < 160; i++) { const s = 0.06 + R() * 0.22, side = R() < 0.5 ? -1 : 1; rk.push(M4(side * (1.6 + R() * 0.9), s * 0.4, TN.Z1 + 2 + R() * (TN.Z0 - TN.Z1 - 4), s * 1.3, s, s * 1.1, R() * 6)); rc.push(col(['#8a7a68', '#6a5e50', '#9a8a74', '#5a4e44'][Math.floor(R() * 4)])); }
  g.add(tinst(BOULDERS[0], '#ffffff', rk, rc, { outline: 0.5, fog: 0.4 }));
  // lumps on the walls + copper ore veins (green) + rock bolt plates
  const lumps = [], lc = []; for (let i = 0; i < 220; i++) { const z = TN.Z1 + 1 + R() * (TN.Z0 - TN.Z1 - 2), a = R() * Math.PI, side = R() < 0.5; const x = a < 0.4 || a > 2.74 ? (side ? -1 : 1) * 2.55 : TN.HW * Math.cos(a) * 0.98, y = a < 0.4 || a > 2.74 ? 0.3 + R() * 2.0 : 2.4 + 1.55 * Math.sin(a); const s = 0.15 + R() * 0.35; lumps.push(M4(x, y, z, s * 1.4, s, s * 1.2, R() * 6, R(), R())); lc.push(col(['#7a6a5a', '#86765f', '#6e5e50', '#8e7a66'][Math.floor(R() * 4)])); }
  g.add(tinst(BOULDERS[1], '#ffffff', lumps, lc, { outline: 0.4, fog: 0.4 }));
  const veins = [], vc = []; for (let i = 0; i < 70; i++) { const side = R() < 0.5 ? -1 : 1, z = TN.Z1 + 2 + R() * (TN.Z0 - TN.Z1 - 4), y = 0.6 + R() * 1.8; veins.push(M4(side * 2.42, y, z, 0.04, 0.05 + R() * 0.06, 0.6 + R() * 1.6, 0, R() - 0.5, 0)); vc.push(col(['#3a9a7a', '#4ab08a', '#2a7a6a', '#c8a050'][Math.floor(R() * 4)])); }
  g.add(tinst(G.box(1, 1, 1), '#ffffff', veins, vc, { outline: 0, fog: 0.4 }));
  const bolts = []; for (let z = TN.Z1 + 2; z < TN.Z0 - 1; z += 1.5) for (const a of [0.5, 1.1, 1.57, 2.05, 2.65]) bolts.push(M4(TN.HW * Math.cos(a) * 0.92, 2.4 + 1.6 * Math.sin(a) * 0.9, z + (a * 0.3) % 0.6, 0.16, 0.16, 0.02, 0, Math.PI / 2 - a * 0, 0));
  g.add(tinst(G.box(1, 1, 1), '#8a8a84', bolts, null, { outline: 0.3, fog: 0.4 }));
  // the ventilation duct (yellow), water/air pipes on the right wall, the power cable and lamps on the left wall
  put(g, tmesh(G.cyl(0.36, 0.36, TN.Z0 - TN.Z1 - 1, 18), '#d8b84a', { outline: 0.6, fog: 0.4 }), -1.25, 3.55, (TN.Z0 + TN.Z1) / 2, Math.PI / 2, 0, 0);
  const rings = []; for (let z = TN.Z1 + 1; z < TN.Z0 - 1; z += 1.2) rings.push(M4(-1.25, 3.55, z, 0.38, 0.38, 0.06, 0, Math.PI / 2)); g.add(tinst(G.cyl(1, 1, 1, 18), '#b89a3a', rings, null, { outline: 0.3, fog: 0.4 }));
  for (const [y, c] of [[0.7, '#4a6a8a'], [0.95, '#8a5a3a']]) put(g, tmesh(G.cyl(0.07, 0.07, TN.Z0 - TN.Z1 - 1, 10), c, { outline: 0.4, fog: 0.4 }), 2.35, y, (TN.Z0 + TN.Z1) / 2, Math.PI / 2, 0, 0);
  put(g, tmesh(G.cyl(0.03, 0.03, TN.Z0 - TN.Z1 - 1, 6), '#1a1a1a', { outline: 0.2, fog: 0.4 }), -2.3, TN.LAMP_Y + 0.25, (TN.Z0 + TN.Z1) / 2, Math.PI / 2, 0, 0);
  const lamps = []; for (let z = TN.Z1 + 3; z < TN.Z0 - 1; z += 6) { put(g, tmesh(rbox(0.16, 0.12, 0.5, 0.03), '#3a3a3a', { outline: 0.3, fog: 0.4 }), -2.3, TN.LAMP_Y, z); const m = new THREE.Mesh(G.box(0.1, 0.06, 0.42), glow('#fff0c8')); m.position.set(-2.22, TN.LAMP_Y - 0.03, z); g.add(m); const h = new THREE.Mesh(G.sphere(0.9, 12, 8), glow('#ffd890', 0.12, true)); h.position.copy(m.position); g.add(h); lamps.push([m, h]); }
  // a pickup parked by the wall (generic, white), a loader bucket, tool boxes, a wooden spool
  const truck = makeTruck('#d8d4c8', 0.8); truck.position.set(1.15, 0, -5.5); truck.rotation.y = Math.PI; truck.scale.setScalar(0.92); g.add(truck);
  put(g, tmesh(rbox(0.7, 0.5, 0.5, 0.04), '#c84a2a', o), -1.9, 0.25, 6.5); put(g, tmesh(rbox(0.5, 0.4, 0.4, 0.04), '#3a5a7a', o), -1.85, 0.2, 7.3, 0, 0.4, 0);
  put(g, tmesh(G.cyl(0.55, 0.55, 0.6, 18), '#8a6a44', o), 1.85, 0.55, 12, 0, 0, Math.PI / 2); put(g, tmesh(G.cyl(0.3, 0.3, 0.62, 14), '#2a2a2a', o), 1.85, 0.55, 12, 0, 0, Math.PI / 2);
  put(g, tmesh(rbox(0.55, 0.44, 0.5, 0.03), '#9a7a4e', o), TN.CRATE.x, 0.22, TN.CRATE.z);
  // ---- the collapse: boulders fall from the roof and pile into a solid wall (userData.collapse(k) k 0..1) ----
  const wall = new THREE.Group(); g.add(wall); const stones = [];
  for (let i = 0; i < 70; i++) {
    const row = Math.floor(i / 10), x = -2.4 + (i % 10) * 0.53 + (R() - 0.5) * 0.25, y = 0.4 + row * 0.62 + (R() - 0.5) * 0.15;
    if (Math.abs(x) > TN.HW * 0.95 && y > 2.2) continue;
    const s = 0.55 + R() * 0.45; const m = tmesh(BOULDERS[i % 6], ['#8a7a66', '#7a6a58', '#9a8670', '#6e5e4e'][i % 4], { outline: 0.7, fog: 0.4 }); m.scale.setScalar(s * 1.25); wall.add(m);
    stones.push({ m, end: V(x, Math.min(y, 2.4 + 1.5 * Math.sqrt(Math.max(0, 1 - (x / TN.HW) ** 2)) - 0.3), TN.WALL_Z + (R() - 0.5) * 1.2), start: V(x * 0.8, 3.6 + R() * 0.4, TN.WALL_Z + (R() - 0.5) * 1.5), off: (6 - row) / 7 * 0.55 + R() * 0.15, r: V(R() * 3, R() * 3, R() * 3) });
  }
  const dust = new THREE.Group(); g.add(dust); const puffs = [];
  for (let i = 0; i < 46; i++) { const m = new THREE.Mesh(G.sphere(1, 12, 8), new THREE.MeshBasicMaterial({ color: '#b8a68a', transparent: true, opacity: 0.5, depthWrite: false })); m.userData.d = V((R() - 0.5) * 4.6, R() * 3.6, R() * 1.2); m.userData.s = 0.5 + R() * 0.7; dust.add(m); puffs.push(m); }
  const collapse = (k, dk = -1) => {
    stones.forEach((s) => { const u = Math.max(0, Math.min(1, (k * 1.5 - s.off) / 0.55)); const p = s.start.clone().lerp(s.end, u * u); s.m.position.copy(p); s.m.rotation.set(s.r.x * (1 - u), s.r.y * (1 - u), s.r.z * (1 - u)); s.m.visible = k > 0.001 && k * 1.5 > s.off - 0.05; });
    const d = dk < 0 ? k : dk; dust.visible = d > 0.02 && d < 1.6;
    puffs.forEach((m) => { const a = Math.min(1, d); m.position.set(m.userData.d.x * (0.6 + a), 0.3 + m.userData.d.y * (0.4 + 0.6 * a), TN.WALL_Z + 1.2 + m.userData.d.z * (1 + 6 * a)); m.scale.setScalar(m.userData.s * (0.6 + 1.6 * a)); m.material.opacity = 0.5 * Math.min(1, d * 6) * Math.max(0, 1 - Math.max(0, d - 0.6)); });
  };
  collapse(1, 2);
  // ---- the drill breakthrough: a tricone bit on a rod pushes out of the right wall (userData.drill(k), note(on)) ----
  const drill = new THREE.Group(); g.add(drill); drill.position.copy(TN.DRILL);
  drill.quaternion.setFromUnitVectors(V(0, -1, 0), TN.DAX);
  const bit = new THREE.Group(); drill.add(bit);
  put(bit, tmesh(G.cyl(0.075, 0.075, 3.2, 14), '#6a6e74', { outline: 0.5, fog: 0.4 }), 0, 1.6, 0);
  put(bit, tmesh(G.cyl(0.13, 0.11, 0.3, 16), '#8a8e94', { outline: 0.5, fog: 0.4 }), 0, 0.15, 0);
  for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2; put(bit, tmesh(G.cyl(0.0, 0.075, 0.14, 12), '#c8a040', { outline: 0.4, fog: 0.4 }), Math.cos(a) * 0.055, -0.03, Math.sin(a) * 0.055, Math.cos(a) * 0.5, 0, Math.sin(a) * 0.5 + Math.PI); }
  const note = new THREE.Group(); bit.add(note); note.visible = false;
  put(note, tmesh(G.cyl(0.079, 0.079, 0.22, 16, 1, true), '#f2eee0', { outline: 0.3, fog: 0.4, side: THREE.DoubleSide }), 0, 0.35, 0);
  for (const y of [0.25, 0.45]) put(note, tmesh(G.cyl(0.082, 0.082, 0.03, 16, 1, true), '#c8c4b8', { outline: 0, fog: 0.4, side: THREE.DoubleSide }), 0, y, 0);
  const hole = new THREE.Mesh(G.cyl(0.16, 0.16, 0.02, 16), glow('#140e0a')); hole.position.copy(TN.DRILL).addScaledVector(TN.DAX, -0.02); hole.quaternion.copy(drill.quaternion); g.add(hole);
  const chips = []; for (let i = 0; i < 24; i++) { const m = tmesh(BOULDERS[i % 6], '#8a7a66', { outline: 0.4, fog: 0.4 }); m.scale.setScalar(0.08 + R() * 0.08); m.userData.v = V((R() - 0.5) * 1.6, R() * 0.6, (R() - 0.5) * 1.6); g.add(m); chips.push(m); }
  const drillSet = (k, t = 0, chipT = -1) => {
    drill.visible = k > 0.001; hole.visible = k > 0.001; bit.position.y = -1.45 * k; bit.rotation.y = t * 9;
    chips.forEach((m) => { const tt = chipT; m.visible = tt > 0 && tt < 3; if (!m.visible) return; const p = TN.DRILL.clone().add(m.userData.v.clone().multiplyScalar(tt)); p.y = Math.max(0.05, TN.DRILL.y + m.userData.v.y * tt - 4.9 * tt * tt); m.position.copy(p); });
  };
  drillSet(0);
  // ---- the rescue shaft opening in the roof (a steel collar; the capsule comes down through it) ----
  put(g, new THREE.Mesh(G.cyl(0.5, 0.5, 0.05, 24), glow('#0a0806')), TN.SHAFT.x, TN.SHAFT.y - 0.1, TN.SHAFT.z);
  put(g, tmesh(G.torus(0.5, 0.06), '#6a6e74', { outline: 0.4, fog: 0.4 }), TN.SHAFT.x, TN.SHAFT.y - 0.15, TN.SHAFT.z, Math.PI / 2, 0, 0);
  const shaftOpen = put(g, new THREE.Group(), 0, 0, 0); shaftOpen.visible = false;
  g.userData = { collapse, drill: drillSet, note: (on) => { note.visible = on; }, lamps, truck };
  return g;
}

// ===================== THE EMERGENCY SHELTER =====================
// A small rock room (x -4.5..4.5, z -3..2.6, roof ~2.6-3.0) open to the tunnel at the front (+z) between steel posts.
// The back bench (seat top SH.BENCH_Y) runs along z SH.BACK_Z, the side bench along x SH.SIDE_X; the food cabinet stands
// in the back right corner; the ration table is in front of the back bench.
export const SH = { BENCH_Y: 0.46, BACK_Z: -2.45, SIDE_X: -3.95, TABLE: V(0.9, 0.62, -1.55), CAB: V(3.75, 0, -2.55), FRONT_Z: 2.6, CAN: V(0.75, 0.62, -1.5) };
export function makeShelter() {
  const g = new THREE.Group(), R = rng(1213), o = { outline: 0.6, fog: 0.4 };
  // rock shell: walls + vaulted roof (x across), the back wall and the side parts of the front wall
  g.add(tmesh(shell(profile(4.6, 2.3, 0.6), -3.1, 4.5, 40, 0.22, 7, 1.2), ROCK, { outline: 0, side: THREE.DoubleSide, fog: 0.4 }));
  const bw = new THREE.PlaneGeometry(9.6, 3.2, 40, 14); const bp = bw.attributes.position; for (let i = 0; i < bp.count; i++) { const x = bp.getX(i), y = bp.getY(i); bp.setZ(i, 0.18 * Math.sin(x * 1.9) * Math.cos(y * 2.3) + 0.1 * Math.sin(x * 4.1 + y * 3)); } bw.computeVertexNormals();
  put(g, tmesh(bw, ROCK2, { outline: 0, fog: 0.4, side: THREE.DoubleSide }), 0, 1.5, -3.05);
  for (const s of [-1, 1]) put(g, tmesh(G.box(1.7, 3.2, 0.5), ROCK2, { outline: 0.5, fog: 0.4 }), s * 3.85, 1.5, SH.FRONT_Z + 0.25);
  put(g, tmesh(G.box(9.4, 0.1, 7.8), DIRT, { outline: 0, fog: 0.4 }), 0, -0.05, 0.7);
  // steel posts + lintel at the opening, the steel mesh and bolts on the roof
  for (const s of [-1, 1]) put(g, tmesh(G.box(0.18, 2.5, 0.18), '#5a5e62', o), s * 3.0, 1.25, SH.FRONT_Z);
  put(g, tmesh(G.box(6.4, 0.22, 0.2), '#5a5e62', o), 0, 2.5, SH.FRONT_Z);
  const mesh = []; for (let x = -4.2; x <= 4.2; x += 0.5) mesh.push(M4(x, 2.62, 0, 0.02, 0.02, 5.8)); for (let z = -2.9; z <= 2.5; z += 0.5) mesh.push(M4(0, 2.62 + 0.0, z, 8.6, 0.02, 0.02));
  g.add(tinst(G.box(1, 1, 1), '#5a5a58', mesh, null, { outline: 0, fog: 0.4 }));
  const lumps = [], lc = []; for (let i = 0; i < 90; i++) { const side = R() < 0.5 ? -1 : 1, s = 0.15 + R() * 0.3; if (R() < 0.6) lumps.push(M4(side * 4.5, 0.4 + R() * 1.8, -2.8 + R() * 5.2, s, s * 1.2, s * 1.4, R() * 6)); else lumps.push(M4(-4.3 + R() * 8.6, 0.3 + R() * 2.3, -3.0, s * 1.4, s * 1.2, s, R() * 6)); lc.push(col(['#7a6a5a', '#86765f', '#6e5e50'][Math.floor(R() * 3)])); }
  g.add(tinst(BOULDERS[2], '#ffffff', lumps, lc, { outline: 0.4, fog: 0.4 }));
  const veins = [], vc = []; for (let i = 0; i < 26; i++) { veins.push(M4(-4.2 + R() * 8.4, 0.9 + R() * 1.6, -2.98, 0.3 + R() * 0.6, 0.025 + R() * 0.03, 0.03, 0, 0, R() - 0.5)); vc.push(col(['#4a8a72', '#5a9a80', '#b89a5a'][Math.floor(R() * 3)])); }
  g.add(tinst(G.box(1, 1, 1), '#ffffff', veins, vc, { outline: 0, fog: 0.4 }));
  // the benches (plank seats on steel legs)
  const by = SH.BENCH_Y;
  put(g, tmesh(rbox(7.6, 0.07, 0.48, 0.02), '#8a6a4a', o), -0.4, by - 0.035, SH.BACK_Z);
  put(g, tmesh(rbox(0.48, 0.07, 4.2, 0.02), '#8a6a4a', o), SH.SIDE_X, by - 0.035, 0.0);
  const legs = []; for (let x = -4.0; x <= 3.2; x += 1.2) for (const dz of [-0.18, 0.18]) legs.push(M4(x, (by - 0.07) / 2, SH.BACK_Z + dz, 0.05, by - 0.07, 0.05));
  for (let z = -1.9; z <= 2.0; z += 1.3) for (const dx of [-0.18, 0.18]) legs.push(M4(SH.SIDE_X + dx, (by - 0.07) / 2, z, 0.05, by - 0.07, 0.05));
  g.add(tinst(G.box(1, 1, 1), '#4a4e52', legs, null, { outline: 0.3, fog: 0.4 }));
  // the ration table: a folding table with a tuna can, two spoons, three small cups, a biscuit packet
  const T = SH.TABLE;
  put(g, tmesh(rbox(1.3, 0.05, 0.6, 0.02), '#a89a84', o), T.x, T.y - 0.025, T.z);
  for (const [dx, dz] of [[-0.58, -0.25], [0.58, -0.25], [-0.58, 0.25], [0.58, 0.25]]) put(g, tmesh(G.cyl(0.02, 0.02, T.y - 0.05, 6), '#5a5e62', { outline: 0.3, fog: 0.4 }), T.x + dx, (T.y - 0.05) / 2, T.z + dz);
  const can = new THREE.Group(); put(can, tmesh(G.cyl(0.045, 0.045, 0.04, 18), '#c8ccd0', { outline: 0.3, fog: 0.4 }), 0, 0.02, 0); put(can, tmesh(G.cyl(0.046, 0.046, 0.025, 18), '#3a6a9a', { outline: 0, fog: 0.4 }), 0, 0.02, 0); put(can, new THREE.Mesh(G.cyl(0.04, 0.04, 0.004, 18), glow('#d8b898')), 0, 0.041, 0); can.position.copy(SH.CAN); g.add(can);
  const spoons = []; for (const dx of [-0.2, -0.32]) { const sp = new THREE.Group(); put(sp, tmesh(G.box(0.012, 0.006, 0.13), '#c8ccd0', { outline: 0.2, fog: 0.4 }), 0, 0, 0.0); put(sp, tmesh(G.sphere(0.022, 10, 8), '#c8ccd0', { outline: 0.2, fog: 0.4 }), 0, 0.004, 0.075, 0, 0, 0, 1, 0.35, 1.3); sp.position.set(T.x + dx, T.y + 0.005, T.z + 0.08); sp.rotation.y = 0.4; g.add(sp); spoons.push(sp); }
  const cups = []; for (let i = 0; i < 3; i++) { const c = new THREE.Group(); put(c, tmesh(G.cyl(0.035, 0.03, 0.07, 14), '#f2eee2', { outline: 0.3, fog: 0.4 }), 0, 0.035, 0); put(c, new THREE.Mesh(G.cyl(0.03, 0.03, 0.004, 14), glow('#f8f4ea')), 0, 0.06, 0); c.position.set(T.x + 0.15 + i * 0.12, T.y, T.z - 0.15); g.add(c); cups.push(c); }
  const bisc = new THREE.Group(); put(bisc, tmesh(rbox(0.16, 0.04, 0.07, 0.01), '#c8964a', { outline: 0.3, fog: 0.4 }), 0, 0.02, 0); bisc.position.set(T.x + 0.45, T.y, T.z + 0.12); g.add(bisc);
  // the food cabinet (open steel locker, almost empty: a few cans, two milk cartons, one biscuit packet)
  const C = SH.CAB;
  put(g, tmesh(G.box(1.1, 1.9, 0.05), '#6a7a84', o), C.x, 0.95, C.z - 0.25); for (const s of [-1, 1]) put(g, tmesh(G.box(0.05, 1.9, 0.5), '#6a7a84', o), C.x + s * 0.55, 0.95, C.z);
  for (const y of [0.05, 0.6, 1.15, 1.7, 1.9]) put(g, tmesh(G.box(1.1, 0.04, 0.5), '#5a6a74', { outline: 0.3, fog: 0.4 }), C.x, y, C.z);
  for (const s of [-1, 1]) put(g, tmesh(G.box(0.55, 1.85, 0.03), '#6a7a84', o), C.x + s * 0.8, 0.95, C.z + 0.42, 0, s * 0.9, 0);
  const cans = []; for (let i = 0; i < 5; i++) cans.push(M4(C.x - 0.35 + i * 0.12, 0.64, C.z + (i % 2) * 0.06, 0.045, 0.04, 0.045)); g.add(tinst(G.cyl(1, 1, 1, 14), '#c8ccd0', cans, null, { outline: 0.2, fog: 0.4 }));
  for (let i = 0; i < 2; i++) put(g, tmesh(rbox(0.08, 0.16, 0.06, 0.01), '#f2f0ea', { outline: 0.3, fog: 0.4 }), C.x + 0.2 + i * 0.12, 1.25, C.z);
  put(g, tmesh(rbox(0.16, 0.04, 0.07, 0.01), '#c8964a', { outline: 0.3, fog: 0.4 }), C.x - 0.2, 1.19, C.z);
  // water drums, oxygen bottles, a first-aid box (plain white), cardboard sheets and a few jackets on the floor
  for (let i = 0; i < 3; i++) put(g, tmesh(G.cyl(0.28, 0.28, 0.85, 18), '#3a6aa8', o), 4.0 - (i % 2) * 0.1, 0.43, -1.2 + i * 0.62);
  for (let i = 0; i < 4; i++) put(g, tmesh(G.cyl(0.11, 0.11, 1.3, 12), '#7a8a84', { outline: 0.4, fog: 0.4 }), -4.2 + i * 0.25, 0.65, 2.25, 0.08, 0, 0.06);
  put(g, tmesh(rbox(0.4, 0.28, 0.2, 0.03), '#ece8e0', o), 3.95, 1.95, -2.55);
  const card = [], cc = []; for (let i = 0; i < 9; i++) { card.push(M4(-2.6 + (i % 5) * 1.2 + (R() - 0.5) * 0.3, 0.012, -0.9 + Math.floor(i / 5) * 1.5 + (R() - 0.5) * 0.3, 1.0, 0.015, 0.75, (R() - 0.5) * 0.4)); cc.push(col(['#b8946a', '#a8845a', '#c8a47a'][i % 3])); }
  g.add(tinst(G.box(1, 1, 1), '#ffffff', card, cc, { outline: 0.2, fog: 0.4 }));
  const rags = []; for (let i = 0; i < 6; i++) rags.push(M4(-3 + R() * 6, 0.04, -0.6 + R() * 2.4, 0.5, 0.06, 0.35, R() * 3)); g.add(tinst(rbox(1, 1, 1, 0.3), '#5a6a7a', rags, null, { outline: 0.3, fog: 0.4 }));
  // one fluorescent tube (dim), hanging cables
  const tube = new THREE.Mesh(G.box(1.4, 0.05, 0.08), glow('#f0f4e8')); tube.position.set(0.4, 2.55, -0.6); g.add(tube);
  const tubeH = new THREE.Mesh(G.sphere(1.6, 14, 10), glow('#f0f4e8', 0.08, true)); tubeH.position.copy(tube.position); g.add(tubeH);
  put(g, tmesh(G.cyl(0.015, 0.015, 3.2, 6), '#1a1a1a', { outline: 0 }), -1.2, 2.5, -0.4, 0, 0, Math.PI / 2 + 0.05);
  g.userData = { can, spoons, cups, bisc, tube, tubeH };
  return g;
}

// ===================== THE CUTAWAY OF THE MOUNTAIN (metres, the cut face at z 0) =====================
// The surface line SC.Hs(x); the ramp from the portal down to the shelter (SC.SHELTER, ~700 m below the top); drill holes
// (SC.HOLES: x, end x, end y), the hole that hits (SC.HIT_X), the rescue shaft (SC.SHAFT_X).
export const SC = {
  Hs: (x) => 20 + 120 * Math.exp(-(((x + 40) / 320) ** 2)) + 12 * Math.sin(x * 0.013),
  SHELTER: V(120, -560, 0), TUN_Y: -566, HIT_X: 200, SHAFT_X: 40, PORTAL_X: -520,
  HOLES: [[-120, -40, -640], [300, 230, -650], [-20, 70, -520], [260, 160, -610]],
};
SC.TOP = SC.Hs(-40);
const SECT = { x0: -700, x1: 700, y0: -1300, y1: 170 };
function rampPts() {
  const P = [[SC.PORTAL_X, SC.Hs(SC.PORTAL_X) - 4]]; let y = P[0][1], dir = 1, x = P[0][0];
  while (y > SC.TUN_Y + 30) { const nx = dir > 0 ? 260 : -380; const ny = Math.max(SC.TUN_Y + 30, y - Math.abs(nx - x) * 0.17); P.push([nx, ny]); x = nx; y = ny; dir = -dir; }
  P.push([x + (dir > 0 ? 40 : -40), SC.TUN_Y + 4]); P.push([SC.SHELTER.x - 40, SC.TUN_Y]); return P;
}
const RAMP = rampPts();
export function drawSection(c, st = {}) {
  const s = { holes: 0, hit: 0, tube: -1, shaft: 0, cap: -1, collapse: 1, men: 1, glow: 1, ...st };
  c.save();
  c.beginPath(); c.moveTo(SECT.x0, SECT.y0); for (let x = SECT.x0; x <= SECT.x1; x += 10) c.lineTo(x, SC.Hs(x)); c.lineTo(SECT.x1, SECT.y0); c.closePath(); c.clip();
  const bands = ['#c89a6a', '#b8875a', '#a8784e', '#9a6e4a', '#8a6446', '#7e5c44', '#6e5240', '#62483a', '#584036', '#4e3a32', '#46342e', '#3e2e2a', '#382a26'];
  for (let k = 0; k < bands.length; k++) { c.fillStyle = bands[k]; c.beginPath(); const yA = 170 - k * 110 - 40, yB = yA - 140; c.moveTo(SECT.x0, yA + 20 * Math.sin(k)); for (let x = SECT.x0; x <= SECT.x1; x += 20) c.lineTo(x, yA + 18 * Math.sin(x * 0.006 + k * 1.7) + 10 * Math.sin(x * 0.021 + k)); c.lineTo(SECT.x1, SECT.y0); c.lineTo(SECT.x0, SECT.y0); c.closePath(); c.fill(); }
  const R = rng(77); for (let i = 0; i < 360; i++) { const x = SECT.x0 + R() * 1400, y = -1280 + R() * 1380; c.fillStyle = R() < 0.6 ? 'rgba(60,150,120,0.55)' : 'rgba(200,160,80,0.5)'; c.fillRect(x, y, 3 + R() * 10, 1.5 + R() * 2.5); }
  for (let i = 0; i < 200; i++) { const x = SECT.x0 + R() * 1400, y = -1280 + R() * 1380, r = 2 + R() * 6; c.fillStyle = 'rgba(40,28,20,0.18)'; c.beginPath(); c.arc(x, y, r, 0, 6.3); c.fill(); }
  // the ramp (dark tunnel), the collapse plug (light rubble) on the way out
  c.strokeStyle = '#2a1e16'; c.lineWidth = 9; c.lineJoin = 'round'; c.beginPath(); RAMP.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke();
  c.strokeStyle = '#3a2a1e'; c.lineWidth = 9; c.beginPath(); c.moveTo(SC.SHELTER.x - 60, SC.TUN_Y); c.lineTo(SC.HIT_X + 70, SC.TUN_Y); c.stroke();
  if (s.collapse > 0) { const [ax, ay] = RAMP[3], [bx, by] = RAMP[4]; const cx = ax + (bx - ax) * 0.5, cy = ay + (by - ay) * 0.5; c.fillStyle = '#d8c8a8'; c.globalAlpha = Math.min(1, s.collapse); c.beginPath(); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, r = 26 + 8 * Math.sin(i * 2.7); c.lineTo(cx + Math.cos(a) * r * 1.6, cy + Math.sin(a) * r); } c.closePath(); c.fill(); c.globalAlpha = 1; }
  // the shelter: a warm lit room with the men as dots
  const S = SC.SHELTER; c.fillStyle = 'rgba(255,214,140,0.28)'; c.beginPath(); c.arc(S.x, S.y, 70 * s.glow, 0, 6.3); c.fill();
  c.fillStyle = '#ffd88a'; c.beginPath(); c.moveTo(S.x - 48, S.y - 16); c.lineTo(S.x + 48, S.y - 16); c.lineTo(S.x + 48, S.y + 14); c.quadraticCurveTo(S.x, S.y + 30, S.x - 48, S.y + 14); c.closePath(); c.fill();
  c.strokeStyle = '#2a1e16'; c.lineWidth = 3; c.stroke();
  if (s.men) { for (let i = 0; i < 9; i++) { const x = S.x - 38 + i * 9.5, y = S.y - 16; c.fillStyle = ['#5a6a7a', '#8a7a64', '#6a6e5a', '#4e5a5e'][i % 4]; c.beginPath(); c.moveTo(x - 3.6, y); c.lineTo(x + 3.6, y); c.lineTo(x + 3, y + 11); c.lineTo(x - 3, y + 11); c.closePath(); c.fill(); c.fillStyle = '#c8906a'; c.beginPath(); c.arc(x, y + 14, 2.6, 0, 6.3); c.fill(); c.fillStyle = ['#f2f0ea', '#e8c84a', '#d8682a'][i % 3]; c.beginPath(); c.arc(x, y + 15.2, 2.9, 0, Math.PI); c.fill(); } }
  // drill holes (thin lines) that miss; s.holes = how many are drilled (fractions grow the last one)
  c.lineWidth = 3; c.strokeStyle = '#1e1410';
  SC.HOLES.forEach(([x, ex, ey], i) => { const k = Math.max(0, Math.min(1, s.holes - i)); if (k <= 0) return; const y0 = SC.Hs(x); c.beginPath(); c.moveTo(x, y0); c.lineTo(x + (ex - x) * k, y0 + (ey - y0) * k); c.stroke(); });
  if (s.hit > 0) { const y0 = SC.Hs(SC.HIT_X), k = Math.min(1, s.hit); c.strokeStyle = '#1e1410'; c.lineWidth = 3.5; c.beginPath(); c.moveTo(SC.HIT_X, y0); c.lineTo(SC.HIT_X, y0 + (SC.TUN_Y - y0) * k); c.stroke(); if (k >= 1) { c.fillStyle = 'rgba(255,230,150,0.8)'; c.beginPath(); c.arc(SC.HIT_X, SC.TUN_Y, 7, 0, 6.3); c.fill(); } }
  if (s.tube >= 0) { const y0 = SC.Hs(SC.HIT_X), y = y0 + (SC.TUN_Y - y0) * s.tube; c.fillStyle = '#f2c24a'; c.fillRect(SC.HIT_X - 3, y - 6, 6, 12); }
  if (s.shaft > 0) { const y0 = SC.Hs(SC.SHAFT_X), k = Math.min(1, s.shaft); c.fillStyle = '#1a120e'; c.fillRect(SC.SHAFT_X - 5, y0 + (SC.TUN_Y + 4 - y0) * k, 10, -(SC.TUN_Y + 4 - y0) * k); }
  if (s.cap >= 0) { const y0 = SC.Hs(SC.SHAFT_X), y = SC.TUN_Y + 8 + (y0 - SC.TUN_Y) * s.cap; c.fillStyle = '#e8e8e0'; c.fillRect(SC.SHAFT_X - 4, y - 2, 8, 22); c.fillStyle = '#ffd88a'; c.fillRect(SC.SHAFT_X - 2.5, y + 6, 5, 6); }
  c.restore();
  c.strokeStyle = '#4a3226'; c.lineWidth = 4; c.beginPath(); for (let x = SECT.x0; x <= SECT.x1; x += 10) (x === SECT.x0 ? c.moveTo(x, SC.Hs(x)) : c.lineTo(x, SC.Hs(x))); c.stroke();
}
export function makeSection() {
  const g = new THREE.Group(), R = rng(1214), o = { outline: 1.2, fog: 0.6 };
  const big = part(SECT.x0, SECT.y0, SECT.x1, SECT.y1, 1.39, (c) => drawSection(c, {}), { fog: 0, flash: 0 }); g.add(big);
  const fine = part(-200, -760, 380, -380, 3.5, (c) => drawSection(c, {}), { fog: 0, flash: 0 }); fine.position.z = 2.5; g.add(fine);
  // the mountain body behind the cut (its top is the desert surface), far ridges, rocks
  const sh = new THREE.Shape(); sh.moveTo(SECT.x0, SECT.y0); for (let x = SECT.x0; x <= SECT.x1; x += 10) sh.lineTo(x, SC.Hs(x)); sh.lineTo(SECT.x1, SECT.y0); sh.closePath();
  const eg = new THREE.ExtrudeGeometry(sh, { depth: 1400, bevelEnabled: false, curveSegments: 4 }); eg.translate(0, 0, -1425);
  g.add(tmesh(eg, '#c0905e', { outline: 0, fog: 0.5 }));
  put(g, tmesh(G.box(6000, 10, 4000), '#c8a070', { outline: 0, fog: 0.8 }), 0, 15, -3400);
  const ridge = [], rcl = []; for (let i = 0; i < 40; i++) { const x = -3000 + i * 160 + R() * 80, h = 300 + R() * 500; ridge.push(M4(x, h * 0.35, -2200 - R() * 1200, 400 + R() * 300, h, 400 + R() * 200, R() * 3)); rcl.push(col(['#a8785a', '#9a6e56', '#b8886a', '#8a6252'][i % 4])); }
  g.add(tinst(G.cyl(0, 1, 1, 7), '#ffffff', ridge, rcl, { outline: 1.5, fog: 0.9 }));
  const stones = []; for (let i = 0; i < 260; i++) { const x = SECT.x0 + R() * 1400, z = -20 - R() * 900, s = 2 + R() * 6; stones.push(M4(x, SC.Hs(x) + s * 0.3, z, s * 1.3, s, s, R() * 6)); } g.add(tinst(BOULDERS[3], '#9a7456', stones, null, { outline: 0.8, fog: 0.6 }));
  // small rigs, the headframe and the camp on top (diagram scale x4 so they read from far away)
  const rigs = []; for (const [x] of [...SC.HOLES, [SC.HIT_X]]) { const r = makeRig(0.9); r.position.set(x, SC.Hs(x), -14); r.scale.setScalar(4); g.add(r); rigs.push(r); }
  const hf = makeHeadframe(); hf.position.set(SC.SHAFT_X, SC.Hs(SC.SHAFT_X), -10); hf.scale.setScalar(4); g.add(hf);
  const tents = [], tc = []; for (let i = 0; i < 30; i++) { const x = -360 + R() * 260; tents.push(M4(x, SC.Hs(x), -30 - R() * 200, 12, 9, 12)); tc.push(col(['#3a6ab8', '#d8682a', '#4a9a5a', '#c83a3a', '#e8c84a'][i % 5])); }
  g.add(tinst(new THREE.SphereGeometry(1, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), '#ffffff', tents, tc, { outline: 0.8, fog: 0.6 }));
  let key = '';
  g.userData = {
    rigs, hf,
    draw(st) { const k = JSON.stringify(st); if (k === key) return; key = k; big.userData.redraw((c) => drawSection(c, st)); fine.userData.redraw((c) => drawSection(c, st)); },
  };
  return g;
}

// ===================== RESCUE MACHINES =====================
// a drill rig: a truck-mounted lattice mast over the hole, the rotary head, a rack of drill rods (no logos); origin = hole
export function makeRig(mast = 1) {
  const g = new THREE.Group(), o = { outline: 0.8, fog: 0.6 };
  put(g, tmesh(rbox(3.0, 1.2, 9.0, 0.1), '#d8b43a', o), 0, 1.0, -3.2);
  put(g, tmesh(rbox(2.8, 1.6, 2.2, 0.15), '#d8b43a', o), 0, 2.2, -7.0); put(g, tmesh(G.box(2.4, 0.8, 0.05), '#2a3a4a', { outline: 0.3, fog: 0.6 }), 0, 2.5, -5.88);
  for (const z of [-6.8, -4.2, -1.6]) for (const s of [-1, 1]) put(g, tmesh(G.cyl(0.55, 0.55, 0.45, 16), '#2a2a2a', o), s * 1.45, 0.55, z, 0, 0, Math.PI / 2);
  const H = 18 * mast, lat = [];
  for (const [dx, dz] of [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]]) lat.push(M4(dx, H / 2 + 1, dz - 0.2, 0.14, H, 0.14));
  for (let k = 0; k < H / 1.5; k++) { const y = 1.6 + k * 1.5; lat.push(M4(0, y, 0.3, 1.1, 0.07, 0.07, 0, 0, k % 2 ? 0.9 : -0.9)); lat.push(M4(0, y, -0.7, 1.1, 0.07, 0.07, 0, 0, k % 2 ? -0.9 : 0.9)); lat.push(M4(-0.5, y, -0.2, 0.07, 0.07, 1.1, 0, k % 2 ? 0.9 : -0.9)); lat.push(M4(0.5, y, -0.2, 0.07, 0.07, 1.1, 0, k % 2 ? -0.9 : 0.9)); }
  g.add(tinst(G.box(1, 1, 1), '#d8b43a', lat, null, { outline: 0.5, fog: 0.6 }));
  const head = put(g, tmesh(rbox(1.2, 1.0, 1.2, 0.1), '#8a8e94', o), 0, 4.5, 0.3);
  const rod = put(g, tmesh(G.cyl(0.11, 0.11, 6, 12), '#6a6e74', { outline: 0.5, fog: 0.6 }), 0, 1.2, 0.3);
  put(g, tmesh(G.cyl(0.6, 0.7, 0.3, 18), '#5a5450', o), 0, 0.15, 0.3);
  const rack = []; for (let i = 0; i < 12; i++) rack.push(M4(2.6 + (i % 4) * 0.26, 0.5 + Math.floor(i / 4) * 0.26, -3, 0.12, 6, 0.12, 0, Math.PI / 2)); g.add(tinst(G.cyl(1, 1, 1, 10), '#7a7e84', rack, null, { outline: 0.4, fog: 0.6 }));
  put(g, tmesh(G.box(3, 0.4, 2.4), '#5a4436', { outline: 0.4, fog: 0.6 }), -3.0, 0.1, 1.2); put(g, tmesh(G.box(2.7, 0.05, 2.1), '#6a5a48', { outline: 0, fog: 0.6 }), -3.0, 0.3, 1.2);
  g.userData = { head, rod, set(k) { head.position.y = 4.5 - 2.6 * k; rod.position.y = 4.0 - 2.6 * k; } };
  return g;
}
// the rescue headframe: an A-frame steel tower with a big sheave wheel, the cable, the collar over the shaft; origin = shaft
export function makeHeadframe() {
  const g = new THREE.Group(), o = { outline: 0.8, fog: 0.5 }, Hh = 14;
  const beams = [];
  for (const s of [-1, 1]) { beams.push(M4(s * 2.6, Hh / 2, 1.8, 0.32, Hh + 0.6, 0.32, 0, -0.13, s * 0.17)); beams.push(M4(s * 2.6, Hh / 2, -1.8, 0.32, Hh + 0.6, 0.32, 0, 0.13, s * 0.17)); }
  for (let k = 1; k < 5; k++) { const y = k * 2.8, w = 5.4 - k * 0.48; beams.push(M4(0, y, 1.8 - k * 0.3, w, 0.2, 0.2)); beams.push(M4(0, y, -1.8 + k * 0.3, w, 0.2, 0.2)); beams.push(M4(w / 2, y, 0, 0.2, 0.2, 3.6 - k * 0.6)); beams.push(M4(-w / 2, y, 0, 0.2, 0.2, 3.6 - k * 0.6)); }
  beams.push(M4(0, Hh, 0, 1.6, 0.4, 1.4)); beams.push(M4(0, Hh * 0.4, -6, 0.3, Hh * 0.9, 0.3, 0, 0.65, 0));
  g.add(tinst(G.box(1, 1, 1), '#c8c4b8', beams, null, o));
  const wheel = new THREE.Group(); wheel.position.set(0, Hh + 0.9, 0); g.add(wheel);
  put(wheel, tmesh(G.torus(1.2, 0.09), '#4a4e52', { outline: 0.5, fog: 0.5 }), 0, 0, 0, 0, Math.PI / 2, 0);
  for (let i = 0; i < 6; i++) put(wheel, tmesh(G.box(0.06, 2.3, 0.06), '#4a4e52', { outline: 0.3, fog: 0.5 }), 0, 0, 0, i / 6 * Math.PI, 0, 0);
  put(g, tmesh(G.cyl(0.03, 0.03, Hh + 0.9, 6), '#2a2a2a', { outline: 0.2, fog: 0.5 }), 0, (Hh + 0.9) / 2, 1.2);
  const cable = put(g, tmesh(G.cyl(0.025, 0.025, 1, 6), '#1a1a1a', { outline: 0.2, fog: 0.5 }), 0, 0, 0);
  put(g, tmesh(G.cyl(1.1, 1.2, 0.5, 24), '#6a6e74', o), 0, 0.25, 0); put(g, new THREE.Mesh(G.cyl(0.42, 0.42, 0.52, 20), glow('#0a0806')), 0, 0.26, 0);
  put(g, tmesh(G.box(5.5, 0.3, 5.5), '#8a8478', { outline: 0.4, fog: 0.5 }), 0, 0.05, 0);
  // the winch house behind
  put(g, tmesh(rbox(3.2, 2.6, 4.2, 0.1), '#e8e2d2', o), 0, 1.3, -11); put(g, tmesh(G.cyl(0.9, 0.9, 2.4, 18), '#4a4e52', o), 0, 1.2, -8.4, 0, 0, Math.PI / 2);
  g.userData = { wheel, cable, H: Hh, setCable(capTopY) { const top = Hh + 0.9, bot = Math.min(top - 0.1, capTopY); cable.scale.y = top - bot; cable.position.set(0, (top + bot) / 2, 0); } };
  return g;
}
// the rescue capsule: narrow steel cage (plain grey and white, no flag colours, no names); origin = bottom centre
export function makeCapsule() {
  const g = new THREE.Group(), o = { outline: 0.7, fog: 0.5 }, r = 0.34;
  put(g, tmesh(G.cyl(r, r, 0.8, 20), '#d8d8d0', o), 0, 0.4, 0); put(g, tmesh(G.cyl(r * 0.5, r, 0.3, 20), '#8a8e94', o), 0, -0.1, 0, Math.PI, 0, 0);
  put(g, tmesh(G.cyl(r, r, 0.9, 20), '#d8d8d0', o), 0, 3.0, 0); put(g, tmesh(G.cyl(0.08, r, 0.35, 20), '#8a8e94', o), 0, 3.62, 0); put(g, tmesh(G.torus(0.07, 0.02), '#4a4e52', { outline: 0.3, fog: 0.5 }), 0, 3.86, 0);
  const bars = []; for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; if (Math.abs(Math.sin(a / 2)) < 0.25) continue; bars.push(M4(Math.sin(a) * r, 1.68, Math.cos(a) * r, 0.03, 1.8, 0.03)); }
  for (const y of [1.2, 1.75, 2.3]) bars.push(M4(0, y, 0, 0.001, 0.001, 0.001));
  g.add(tinst(G.box(1, 1, 1), '#8a8e94', bars, null, { outline: 0.3, fog: 0.5 }));
  for (const y of [0.82, 1.25, 1.7, 2.15, 2.56]) put(g, tmesh(G.torus(r, 0.022, Math.PI * 1.6), '#8a8e94', { outline: 0.3, fog: 0.5 }), 0, y, 0, Math.PI / 2, 0, Math.PI * 0.7);
  for (const y of [0.3, 3.2]) for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2 + 0.5; put(g, tmesh(G.cyl(0.02, 0.02, 0.3, 6), '#4a4e52', { outline: 0.2, fog: 0.5 }), Math.sin(a) * (r + 0.12), y, Math.cos(a) * (r + 0.12), 0, a, Math.PI / 2); put(g, tmesh(G.cyl(0.07, 0.07, 0.05, 12), '#2a2a2a', { outline: 0.2, fog: 0.5 }), Math.sin(a) * (r + 0.26), y, Math.cos(a) * (r + 0.26), 0, a, Math.PI / 2); }
  put(g, tmesh(G.box(0.5, 0.12, 0.4), '#c84a2a', { outline: 0.3, fog: 0.5 }), 0, 0.82, 0);
  g.userData = { H: 3.9 };
  return g;
}
// the note that came up on the drill (English on screen, the Spanish line small under it)
export function drawNote(c) {
  c.fillStyle = '#f6f2e4'; c.fillRect(-0.16, -0.11, 0.32, 0.22);
  c.strokeStyle = 'rgba(120,150,200,0.35)'; c.lineWidth = 0.002; for (let y = -0.09; y < 0.1; y += 0.022) { c.beginPath(); c.moveTo(-0.15, y); c.lineTo(0.15, y); c.stroke(); }
  txt(c, 'WE ARE WELL', 0, 0.058, 0.034, '#c8282a', 'italic 800 100px Poppins');
  txt(c, 'IN THE SHELTER', 0, 0.016, 0.027, '#c8282a', 'italic 800 100px Poppins');
  txt(c, 'THE 33', 0, -0.03, 0.04, '#c8282a', 'italic 800 100px Poppins');
  txt(c, 'estamos bien en el refugio los 33', 0, -0.075, 0.012, '#8a3a3a', 'italic 600 100px Poppins');
}
export function makeNote() {
  const g = new THREE.Group();
  const p = part(-0.16, -0.11, 0.16, 0.11, 2400, drawNote, { fog: 0, flash: 0 }); g.add(p);
  const back = new THREE.Mesh(G.box(0.32, 0.22, 0.002), new THREE.MeshBasicMaterial({ color: '#e8e2d0' })); back.position.z = -0.006; g.add(back);
  return g;
}

// ===================== THE DESERT SURFACE (Atacama) =====================
// Ground y from DS.h(x, z) (flat pad around the rescue site, hills beyond). The mine portal faces +z at DS.PORTAL; the
// main drill rig's hole at DS.RIG; the rescue shaft (headframe) at DS.SHAFT; the camp of tents to the west; the fence and
// families at DS.FENCE_Z in front of the shaft.
export const DS = { PORTAL: V(-34, 0, -70), RIG: V(16, 0, -8), SHAFT: V(-8, 0, 6), FENCE_Z: 19, h: (x, z) => { const r = Math.hypot(x, z); return Math.max(0, r - 90) * 0.12 * (1 + 0.6 * Math.sin(x * 0.02 + z * 0.013)) + 0.35 * Math.sin(x * 0.11) * Math.cos(z * 0.09) * Math.min(1, Math.max(0, (r - 90) / 30)); } };
export function makeDesert() {
  const g = new THREE.Group(), R = rng(1215), o = { outline: 1, fog: 0.7 };
  const geo = new THREE.PlaneGeometry(2400, 2400, 140, 140); geo.rotateX(-Math.PI / 2); const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, DS.h(p.getX(i), p.getZ(i))); geo.computeVertexNormals();
  g.add(tmesh(geo, '#c08c5a', { outline: 0, fog: 0.8 }));
  // the mountain the mine is in (behind the portal) + bare ridges all round
  put(g, tmesh(G.sphere(1, 36, 18), '#b07a4e', { outline: 1.4, fog: 0.8 }), -30, -30, -150, 0, 0, 0, 140, 90, 80);
  const rid = [], rc = []; for (let i = 0; i < 70; i++) { const a = R() * Math.PI * 2, r = 260 + R() * 700, h = 60 + R() * 220; rid.push(M4(Math.cos(a) * r, h * 0.3, Math.sin(a) * r, 120 + R() * 160, h, 120 + R() * 120, R() * 3)); rc.push(col(['#b8825a', '#a8724e', '#c8946a', '#9a6a4e', '#c09878'][i % 5])); }
  g.add(tinst(G.cyl(0, 1, 1, 7), '#ffffff', rid, rc, { outline: 1.4, fog: 0.9 }));
  const stones = [], sc = []; for (let i = 0; i < 900; i++) { const x = (R() - 0.5) * 340, z = (R() - 0.5) * 340; if (Math.abs(x - DS.SHAFT.x) < 14 && Math.abs(z - DS.SHAFT.z - 6) < 16) continue; const s = 0.15 + Math.pow(R(), 2) * 1.6; stones.push(M4(x, DS.h(x, z) + s * 0.25, z, s * 1.3, s * 0.8, s, R() * 6)); sc.push(col(['#9a7050', '#8a6448', '#b08862', '#7a5a44'][i % 4])); }
  g.add(tinst(BOULDERS[4], '#ffffff', stones, sc, { outline: 0.6, fog: 0.7 }));
  // dirt roads (portal -> pad -> camp), tyre tracks
  const road = []; for (let i = 0; i < 40; i++) { const u = i / 39, x = -34 + 30 * u, z = -62 + 70 * u; road.push(M4(x, DS.h(x, z) + 0.03, z, 7, 0.05, 3, Math.atan2(30, 70))); } g.add(tinst(G.box(1, 1, 1), '#a87c54', road, null, { outline: 0, fog: 0.8 }));
  // the mine portal: a cut in the hillside, a concrete frame, a dark mouth, a steel door frame, a lamp, a sign board (blank)
  const P = DS.PORTAL;
  put(g, tmesh(G.box(16, 9, 8), '#a8764c', { outline: 1, fog: 0.7 }), P.x, 4.5, P.z - 6);
  put(g, tmesh(G.box(7.2, 6.4, 1.2), '#a8a294', o), P.x, 3.2, P.z); put(g, new THREE.Mesh(G.box(5.0, 5.0, 0.4), glow('#0c0806')), P.x, 2.5, P.z + 0.45);
  for (const s of [-1, 1]) put(g, tmesh(G.box(1.2, 4.2, 5), '#a8a294', o), P.x + s * 5, 2.1, P.z + 2, 0, s * 0.25, 0);
  put(g, tmesh(G.box(3.2, 1.4, 0.15), '#e8e4d8', { outline: 0.6, fog: 0.7 }), P.x + 7, 3.2, P.z + 4); put(g, tmesh(G.box(0.15, 3.2, 0.15), '#5a5e62', { outline: 0.4, fog: 0.7 }), P.x + 7, 1.6, P.z + 4);
  // site buildings + containers + water tanks + trucks
  const boxes = [], bc = []; for (const [x, z, w, h, d, c] of [[34, -26, 12, 3, 2.5, '#e8e2d2'], [34, -21, 12, 3, 2.5, '#5a7a8a'], [-30, -24, 6, 2.6, 2.4, '#c84a2a'], [-30, -20, 6, 2.6, 2.4, '#e8e2d2'], [40, 10, 6, 2.6, 2.4, '#3a6a8a'], [48, 4, 8, 3, 4, '#e8e2d2'], [-46, -40, 10, 4, 6, '#d8d0bc']]) { boxes.push(M4(x, DS.h(x, z) + h / 2, z, w, h, d)); bc.push(col(c)); }
  g.add(tinst(G.box(1, 1, 1), '#ffffff', boxes, bc, o));
  for (const [x, z] of [[28, -36], [31, -36]]) put(g, tmesh(G.cyl(1.3, 1.3, 4, 18), '#d8d4c8', o), x, DS.h(x, z) + 2, z);
  for (const [x, z, ry, c] of [[24, 6, 0.5, '#e8e4d8'], [-22, -8, -0.4, '#c8c4b8'], [30, -10, 1.8, '#7a2a2a']]) { const t = makeTruck(c, 0.8); t.position.set(x, DS.h(x, z), z); t.rotation.y = ry; g.add(t); }
  // the drill rigs: the main one over DS.RIG and two more further out (hole after hole)
  const rig = makeRig(1); rig.position.copy(DS.RIG); rig.rotation.y = -0.4; g.add(rig);
  for (const [x, z, ry] of [[52, -48, 0.6], [-62, 8, -1.2]]) { const r2 = makeRig(0.85); r2.position.set(x, DS.h(x, z), z); r2.rotation.y = ry; g.add(r2); }
  // the headframe over the rescue shaft, floodlight masts, the fence + families behind it, the camp of tents (no flags)
  const hf = makeHeadframe(); hf.position.copy(DS.SHAFT); g.add(hf);
  const flood = []; for (const [x, z] of [[-18, 2], [6, 0], [-16, 18], [4, 16]]) { put(g, tmesh(G.cyl(0.1, 0.14, 9, 8), '#5a5e62', o), x, 4.5, z); for (let k = 0; k < 4; k++) { const m = new THREE.Mesh(G.box(0.5, 0.4, 0.15), glow('#fff4d8')); m.position.set(x - 0.75 + k * 0.5, 9.1, z); m.lookAt(DS.SHAFT.x, 1, DS.SHAFT.z); g.add(m); flood.push(m); } const hh = new THREE.Mesh(G.sphere(2.6, 12, 8), glow('#fff0c8', 0.0, true)); hh.position.set(x, 9.1, z); g.add(hh); flood.push(hh); }
  const pools = []; for (const [x, z] of [[-8, 8], [-4, 12], [-12, 4]]) { const m = new THREE.Mesh(new THREE.CircleGeometry(9, 32), glow('#ffe8b8', 0.0, true)); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.06, z); g.add(m); pools.push(m); }
  const fen = []; for (let x = -30; x <= 14; x += 2) { fen.push(M4(x, 0.6, DS.FENCE_Z, 0.06, 1.2, 0.06)); } fen.push(M4(-8, 1.15, DS.FENCE_Z, 44, 0.05, 0.05)); fen.push(M4(-8, 0.65, DS.FENCE_Z, 44, 0.04, 0.04));
  g.add(tinst(G.box(1, 1, 1), '#c8c4b8', fen, null, { outline: 0.4, fog: 0.7 }));
  const crowd = []; for (let i = 0; i < 44; i++) { const e = makeExtra(1500 + i, {}); const x = -28 + (i % 22) * 2 + (R() - 0.5) * 0.8, z = DS.FENCE_Z + 1.2 + Math.floor(i / 22) * 1.3 + R() * 0.5; e.position.set(x, DS.h(x, z), z); e.rotation.y = Math.PI + (R() - 0.5) * 0.4; g.add(e); crowd.push(e); }
  const tents = [], tc = []; for (let i = 0; i < 70; i++) { const x = -40 - R() * 60, z = 10 + R() * 60, s = 1.4 + R() * 0.9; tents.push(M4(x, DS.h(x, z), z, s * 1.3, s, s)); tc.push(col(['#3a6ab8', '#d8682a', '#4a9a5a', '#c83a3a', '#e8c84a', '#7a5ab0'][i % 6])); }
  g.add(tinst(new THREE.SphereGeometry(1, 14, 6, 0, Math.PI * 2, 0, Math.PI / 2), '#ffffff', tents, tc, { outline: 0.6, fog: 0.7 }));
  const awn = []; for (let i = 0; i < 8; i++) { const x = -46 - R() * 40, z = 14 + R() * 40; awn.push(M4(x, 2.4, z, 4, 0.08, 3)); for (const [dx, dz] of [[-1.9, -1.4], [1.9, -1.4], [-1.9, 1.4], [1.9, 1.4]]) awn.push(M4(x + dx, 1.2, z + dz, 0.06, 2.4, 0.06)); }
  g.add(tinst(G.box(1, 1, 1), '#e8e4d8', awn, null, { outline: 0.4, fog: 0.7 }));
  g.userData = { rig, hf, flood, pools, crowd, night(on) { flood.forEach((m) => { if (m.material.blending === THREE.AdditiveBlending) m.material.opacity = on ? 0.35 : 0; else m.material.color.set(on ? '#fff4d8' : '#8a8a84'); }); pools.forEach((m) => { m.material.opacity = on ? 0.16 : 0; }); } };
  return g;
}
