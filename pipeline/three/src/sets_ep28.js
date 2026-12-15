// 3D toon sets for Day 28 (Steven Callahan, sailing alone from the Canary Islands toward the Caribbean in a small sloop he
// built himself; night of 4-5 February 1982 a collision, probably a whale, holes the boat; he escapes in a six-person
// inflatable life raft about 1.8 m across and goes back into the sinking boat for his emergency bag; solar stills for
// water; dorados living under the raft, speared; the raft holed, pumped and patched again and again; ships pass without
// seeing him; day 76 fishermen off Marie-Galante find him, drawn by the birds circling over the fish under his raft.
// Twist: years later the director Ang Lee asked him to help make the film Life of Pi).
// Owner rules: no flags, no logos, no boat names, no film titles or posters shown, no fish gore (a speared fish is a
// silver-gold flash, never blood), stylised people, dense sets.
// Props here: the sloop, the round life raft with its canopy, a solar still, the hand pump, the emergency bag, the spear
// gun, dorados, the film studio with the wave tank. The open sea / fishing boat / gulls / whale come from earlier sets.
import * as THREE from 'three';
import { rng } from './draw.js';
import { tmesh, tinst, G, rbox } from './toon.js';
import { put, makeOcean } from './sets_ep3.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const glow = (c, op = 1, add = false) => new THREE.MeshBasicMaterial({ color: c, transparent: op < 1 || add, opacity: op, depthWrite: !(op < 1 || add), blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, fog: false });
const M4 = (x, y, z, sx, sy, sz, ry = 0, rx = 0, rz = 0) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(sx, sy, sz));

// ===================== THE SLOOP (about 6.5 m, white hull, a small cabin, one mast, main and jib; no name) =====================
// Bow toward -z, waterline y = 0. SL.DECK = deck top (local y), SL.HATCH = the companionway hatch (local), SL.TILLER = tiller
// grip, SL.COCKPIT = the cockpit seat (top y). userData.water(k) raises the water inside the cabin (0 dry .. 1 full).
export const SL = { DECK: 0.62, HATCH: V(0, 0.62, 0.55), TILLER: V(0.12, 0.72, 2.25), COCKPIT: V(-0.45, 0.5, 1.7), BAG: V(0.25, 0.25, -0.2) };
export function makeSloop({ ol = 0.9 } = {}) {
  const g = new THREE.Group(); const len = 6.6, beam = 2.3;
  const hullGeo = new THREE.SphereGeometry(1, 30, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2);
  put(g, tmesh(hullGeo, '#f2efe6', { outline: ol, side: THREE.DoubleSide }), 0, SL.DECK, 0, 0, 0, 0, beam / 2, 1.1, len / 2);
  put(g, tmesh(G.torus(1, 0.04), '#2a4a6a', { outline: 0 }), 0, SL.DECK - 0.22, 0, Math.PI / 2, 0, 0, beam / 2 * 0.98, len / 2 * 0.98, 1);
  put(g, tmesh(G.torus(1, 0.035), '#c8c4b8', { outline: ol * 0.4 }), 0, SL.DECK + 0.02, 0, Math.PI / 2, 0, 0, beam / 2, len / 2, 1);
  // deck: fore deck and side decks as a flat ellipse with the cockpit cut-out (a dark well behind the cabin)
  const ds = new THREE.Shape(); ds.absellipse(0, 0, beam / 2 * 0.97, len / 2 * 0.97, 0, Math.PI * 2);
  const hole = new THREE.Path(); hole.moveTo(-0.6, 1.2); hole.lineTo(0.6, 1.2); hole.lineTo(0.55, 2.7); hole.lineTo(-0.55, 2.7); hole.closePath(); ds.holes.push(hole);
  const deck = new THREE.Mesh(new THREE.ShapeGeometry(ds, 40), glow('#d8d2c2')); deck.rotation.x = Math.PI / 2; deck.position.y = SL.DECK; g.add(deck);
  put(g, tmesh(G.box(1.2, 0.04, 1.5), '#8a6a44', { outline: 0 }), 0, 0.2, 1.95);
  for (const sd of [-1, 1]) put(g, tmesh(G.box(0.3, 0.06, 1.4), '#9a7a50', { outline: 0.3 }), sd * 0.45, SL.COCKPIT.y - 0.03, 1.95);
  // the cabin top with portlights and the hatch
  put(g, tmesh(rbox(1.5, 0.42, 2.2, 0.08), '#f2efe6', { outline: ol * 0.8 }), 0, SL.DECK + 0.2, -0.3);
  for (const sd of [-1, 1]) for (const z of [-0.9, -0.3, 0.3]) put(g, tmesh(rbox(0.02, 0.12, 0.3, 0.01), '#2a3a4a', { outline: 0 }), sd * 0.76, SL.DECK + 0.22, z);
  put(g, tmesh(G.box(0.6, 0.05, 0.6), '#8a6a44', { outline: 0.3 }), SL.HATCH.x, SL.DECK + 0.44, 0.3);
  const cabinWater = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 3.9), glow('#3a7aa0', 0.85)); cabinWater.rotation.x = -Math.PI / 2; cabinWater.position.set(0, 0.0, 0.7); g.add(cabinWater);
  // the mast, boom, mainsail and jib (plain cream canvas), stays, the tiller and the rudder
  put(g, tmesh(G.cyl(0.05, 0.06, 8.0, 10), '#c8ccd0', { outline: 0.6 }), 0, SL.DECK + 4.0, -0.9);
  put(g, tmesh(G.cyl(0.045, 0.045, 3.0, 8), '#c8ccd0', { outline: 0.5 }), 0, SL.DECK + 0.95, 0.6, Math.PI / 2, 0, 0);
  const sail = (pts, c = '#f2ead6') => { const sh = new THREE.Shape(); sh.moveTo(pts[0][0], pts[0][1]); pts.slice(1).forEach(([a, b]) => sh.lineTo(a, b)); sh.closePath(); const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide })); m.rotation.y = -Math.PI / 2; g.add(m); return m; };
  const main = sail([[-0.85, SL.DECK + 1.0], [-0.85, SL.DECK + 7.8], [2.05, SL.DECK + 1.0]]); main.position.x = 0.02;
  const jib = sail([[-3.2, SL.DECK + 0.3], [-0.95, SL.DECK + 7.0], [-1.0, SL.DECK + 0.8]], '#e8e0cc'); jib.position.x = -0.02;
  const wire = (a, b) => { const geo = new THREE.BufferGeometry().setFromPoints([a, b]); const l = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: '#4a4e54' })); g.add(l); };
  wire(V(0, SL.DECK + 7.9, -0.9), V(0, SL.DECK + 0.1, -3.25)); wire(V(0, SL.DECK + 7.9, -0.9), V(0, SL.DECK + 0.2, 3.1));
  for (const sd of [-1, 1]) wire(V(0, SL.DECK + 7.0, -0.9), V(sd * 1.1, SL.DECK + 0.05, -0.7));
  put(g, tmesh(G.cyl(0.03, 0.03, 1.2, 8), '#8a6a44', { outline: 0.3 }), SL.TILLER.x * 0.5, SL.TILLER.y, 2.8, Math.PI / 2 - 0.15, 0, 0);
  put(g, tmesh(G.box(0.05, 0.9, 0.5), '#e8e4dc', { outline: 0.4 }), 0, -0.1, 3.3);
  // life ring on the stern rail (plain), the rail posts
  for (const z of [1.5, 2.4]) for (const sd of [-1, 1]) put(g, tmesh(G.cyl(0.015, 0.015, 0.5, 6), '#c8ccd0', { outline: 0.2 }), sd * 0.95, SL.DECK + 0.25, z);
  g.userData = { beam, len, main, jib, water(k) { cabinWater.position.y = -0.1 + 0.6 * k; cabinWater.visible = k > 0.02; } };
  g.userData.water(0);
  return g;
}

// ===================== THE LIFE RAFT (round, about 1.8 m across: two orange-black tubes, a floor, an orange canopy arch with
// a door opening toward +z; nothing written on it). LR.FLOOR = floor top (local y), LR.TUBE = top of the tube ring (y),
// LR.R = tube ring radius. userData.sag(k) lets one side of the tube sink (the hole); userData.patch(on) shows the patch. =====
export const LR = { FLOOR: 0.08, TUBE: 0.5, R: 0.82, DOOR: V(0, 0.5, 0.82) };
export function makeLifeRaft({ ol = 0.6 } = {}) {
  const g = new THREE.Group();
  const lo = put(g, tmesh(G.torus(LR.R, 0.15), '#2a2a2e', { outline: ol }), 0, 0.16, 0, Math.PI / 2, 0, 0);
  const hiG = new THREE.Group(); g.add(hiG);
  put(hiG, tmesh(G.torus(LR.R, 0.15), '#e8722a', { outline: ol }), 0, 0.42, 0, Math.PI / 2, 0, 0);
  put(g, tmesh(G.cyl(LR.R, LR.R, 0.04, 28), '#3a3a3e', { outline: 0 }), 0, LR.FLOOR - 0.02, 0);
  // canopy: an arch tube over the top and the orange tent half (open on the +z side)
  const canopy = new THREE.Group(); hiG.add(canopy);
  put(canopy, tmesh(G.torus(LR.R, 0.06, Math.PI), '#e8722a', { outline: ol * 0.6 }), 0, 0.42, -0.1, 0, 0, 0);
  const tent = new THREE.Mesh(new THREE.SphereGeometry(LR.R + 0.02, 24, 12, Math.PI * 0.08, Math.PI * 1.0, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#e0682a', side: THREE.DoubleSide }));
  tent.position.y = 0.42; tent.rotation.y = Math.PI * 0.44; canopy.add(tent);
  put(canopy, tmesh(G.sphere(0.06, 10, 8), '#f4f0e6', { outline: 0.3 }), 0, 0.42 + LR.R, -0.1);
  // a grab line around the outside, a drogue line
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; put(g, tmesh(G.box(0.12, 0.012, 0.012), '#d8d0b8', { outline: 0 }), Math.cos(a) * (LR.R + 0.16), 0.32, Math.sin(a) * (LR.R + 0.16), 0, -a, 0); }
  const patch = put(g, tmesh(G.box(0.2, 0.2, 0.03), '#c8c8c0', { outline: 0.2 }), 0.97, 0.42, 0.15, 0, Math.PI / 2 - 0.15, 0); patch.visible = false;
  g.userData = { beam: 2.0, len: 2.0, canopy, hi: hiG, sag(k) { hiG.rotation.z = -0.18 * k; hiG.position.y = -0.08 * k; }, patch(on) { patch.visible = on; } };
  return g;
}

// ===================== SMALL GEAR: a solar still (clear balloon on a cone, tethered), the hand pump, the emergency bag,
// the spear gun, a dorado (gold-green, blunt head) =====================
export function makeStill() {
  const g = new THREE.Group();
  put(g, tmesh(G.sphere(0.24, 18, 12), '#d8ecf0', { outline: 0.4 }), 0, 0.3, 0);
  put(g, tmesh(new THREE.ConeGeometry(0.24, 0.24, 18), '#2a2a2e', { outline: 0.3 }), 0, 0.08, 0, Math.PI, 0, 0);
  put(g, new THREE.Mesh(G.sphere(0.1, 10, 8), glow('#ffffff', 0.5, true)), -0.08, 0.4, 0.08);
  for (let i = 0; i < 6; i++) put(g, tmesh(G.sphere(0.012, 6, 4), '#a8d0e0', { outline: 0 }), Math.cos(i) * 0.2, 0.18 + (i % 3) * 0.06, Math.sin(i) * 0.2);
  return g;
}
export function makePump() {
  const g = new THREE.Group();
  put(g, tmesh(G.cyl(0.05, 0.05, 0.42, 12), '#3a5a8a', { outline: 0.3 }), 0, 0.21, 0);
  const rod = new THREE.Group(); g.add(rod); put(rod, tmesh(G.cyl(0.012, 0.012, 0.3, 6), '#c8ccd0', { outline: 0.15 }), 0, 0.5, 0); put(rod, tmesh(G.box(0.2, 0.03, 0.03), '#2a2a2e', { outline: 0.2 }), 0, 0.65, 0);
  put(g, tmesh(G.box(0.18, 0.02, 0.08), '#2a2a2e', { outline: 0.2 }), 0, 0.01, 0);
  g.userData = { rod, stroke(k) { rod.position.y = -0.22 * k; } };
  return g;
}
export function makeBag() {
  const g = new THREE.Group();
  put(g, tmesh(rbox(0.42, 0.3, 0.26, 0.06), '#e8c83a', { outline: 0.5 }), 0, 0, 0);
  put(g, tmesh(G.torus(0.08, 0.015, Math.PI), '#2a2a2e', { outline: 0.2 }), 0, 0.15, 0);
  put(g, tmesh(G.box(0.43, 0.04, 0.27), '#2a2a2e', { outline: 0 }), 0, 0.06, 0);
  return g;
}
export function makeSpearGun() {
  const g = new THREE.Group(); // along +z (tip), grip at the origin
  put(g, tmesh(G.box(0.04, 0.05, 0.9), '#5a4a3a', { outline: 0.3 }), 0, 0, 0.35);
  put(g, tmesh(G.box(0.03, 0.12, 0.05), '#2a2a2e', { outline: 0.2 }), 0, -0.07, 0.0);
  const spear = put(g, tmesh(G.cyl(0.006, 0.006, 1.1, 6), '#c8ccd0', { outline: 0.15 }), 0, 0.04, 0.45, Math.PI / 2, 0, 0);
  put(g, tmesh(new THREE.ConeGeometry(0.015, 0.06, 6), '#c8ccd0', { outline: 0.15 }), 0, 0.04, 1.02, Math.PI / 2, 0, 0);
  for (const sd of [-1, 1]) put(g, tmesh(G.cyl(0.008, 0.008, 0.35, 6), '#5a5a5a', { outline: 0.1 }), sd * 0.03, 0.03, 0.72, Math.PI / 2, 0, 0);
  g.userData = { spear };
  return g;
}
export function makeDorado(seed = 1) {
  const g = new THREE.Group(), R = rng(seed);
  const c = ['#c8b83a', '#8ab83a', '#a8c84a'][Math.floor(R() * 3)];
  put(g, tmesh(G.sphere(0.12, 14, 10), c, { outline: 0.35 }), 0, 0, 0, 0, 0, 0, 0.55, 1.05, 3.2);
  put(g, tmesh(G.sphere(0.08, 10, 8), '#5a9ac8', { outline: 0 }), 0, 0.05, 0.05, 0, 0, 0, 0.5, 0.9, 2.6);
  put(g, tmesh(G.box(0.012, 0.12, 0.55), '#3a7ab0', { outline: 0.2 }), 0, 0.12, 0.0);
  put(g, tmesh(G.box(0.012, 0.18, 0.14), c, { outline: 0.2 }), 0, 0, -0.42, 0.3, 0, 0);
  put(g, tmesh(G.sphere(0.018, 6, 4), '#1a1c20', { outline: 0 }), 0.05, 0.03, 0.3);
  return g;
}

// ===================== THE FILM STUDIO (years later): a big wave tank with a raft on the water, a blue backing wall,
// a camera on a crane, lights on stands, a monitor tent, a director's chair (blank), crew carts. ST.TANK = tank centre. =====
export const ST = { TANK: V(0, 0, -8), CHAIR: V(3.2, 0, 1.6), CAM: V(1.6, 0, -1.2), MON: V(4.2, 0, 0.2) };
export function makeStudio28() {
  const g = new THREE.Group(), R = rng(281);
  put(g, tmesh(G.box(60, 0.1, 40), '#6a6a68', { outline: 0 }), 0, -0.05, 0);
  // the tank: low concrete walls, water inside (its own ocean), the blue backing wall behind, the wave machine
  const T = ST.TANK; const W = 24, D = 14;
  for (const [x, z, w, d] of [[0, D / 2, W, 0.4], [-W / 2, 0, 0.4, D], [W / 2, 0, 0.4, D]]) put(g, tmesh(G.box(w, 1.0, d), '#9a9a94', { outline: 0.6 }), T.x + x, 0.5, T.z + z);
  const water = makeOcean(W, 60); water.position.set(T.x, 0.75, T.z); g.add(water);
  put(g, tmesh(G.box(W + 8, 14, 0.4), '#3a7ac8', { outline: 0.6 }), T.x, 7, T.z - D / 2 - 0.2);
  for (let i = 0; i < 4; i++) put(g, tmesh(G.box(2.0, 2.4, 1.2), '#4a4e54', { outline: 0.6 }), T.x - 9 + i * 6, 1.2, T.z - D / 2 + 0.8);
  // the camera crane: base, arm, the camera; light stands; a lighting truss overhead
  const crane = new THREE.Group(); crane.position.copy(ST.CAM); g.add(crane);
  put(crane, tmesh(G.box(0.8, 0.3, 1.2), '#2a2a2e', { outline: 0.5 }), 0, 0.15, 0);
  put(crane, tmesh(G.cyl(0.08, 0.1, 1.4, 10), '#3a3a3e', { outline: 0.4 }), 0, 1.0, 0);
  const arm = new THREE.Group(); arm.position.y = 1.7; crane.add(arm);
  put(arm, tmesh(G.box(0.12, 0.12, 4.0), '#3a3a3e', { outline: 0.4 }), 0, 0, -1.2);
  put(arm, tmesh(rbox(0.3, 0.3, 0.5, 0.04), '#1a1c20', { outline: 0.4 }), 0, -0.25, -3.1);
  put(arm, tmesh(G.cyl(0.09, 0.09, 0.2, 14), '#1a1c20', { outline: 0.3 }), 0, -0.25, -3.45, Math.PI / 2, 0, 0);
  put(arm, tmesh(G.box(0.3, 0.3, 0.6), '#5a5a5a', { outline: 0.3 }), 0, 0, 0.9);
  for (const [x, z] of [[-6, 0.5], [7, 0.8], [-10, -2], [11, -2.5]]) { put(g, tmesh(G.cyl(0.03, 0.03, 3.2, 6), '#2a2a2e', { outline: 0.2 }), x, 1.6, z); put(g, tmesh(rbox(0.7, 0.55, 0.3, 0.04), '#2a2a2e', { outline: 0.3 }), x, 3.3, z, -0.4, 0, 0); put(g, new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.45), glow('#fff6e0')), x, 3.26, z - 0.16, Math.PI - 0.4, 0, 0); }
  for (const x of [-12, -4, 4, 12]) put(g, tmesh(G.box(0.2, 0.2, 24), '#2a2a2e', { outline: 0.2 }), x, 12, -4);
  for (const z of [-14, -4, 6]) put(g, tmesh(G.box(26, 0.2, 0.2), '#2a2a2e', { outline: 0.2 }), 0, 12, z);
  // the monitor tent: a table with two screens (just blue water on them), folding chairs, the director's chair (blank)
  const M = ST.MON; put(g, tmesh(G.box(1.6, 0.05, 0.7), '#3a3a3e', { outline: 0.3 }), M.x, 0.75, M.z);
  for (const dx of [-0.4, 0.4]) { put(g, tmesh(G.box(0.55, 0.38, 0.05), '#1a1c20', { outline: 0.3 }), M.x + dx, 1.0, M.z - 0.2); put(g, new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.33), glow('#5a9ac8')), M.x + dx, 1.0, M.z - 0.17); }
  { const c = ST.CHAIR; put(g, tmesh(G.box(0.5, 0.04, 0.45), '#2a2a2e', { outline: 0.3 }), c.x, 0.62, c.z); put(g, tmesh(G.box(0.5, 0.32, 0.03), '#2a2a2e', { outline: 0.3 }), c.x, 0.95, c.z + 0.22); for (const sd of [-1, 1]) { put(g, tmesh(G.box(0.03, 0.66, 0.5), '#8a6a44', { outline: 0.2 }), c.x + sd * 0.25, 0.33, c.z, 0.0, 0, 0); put(g, tmesh(G.box(0.04, 0.04, 0.45), '#8a6a44', { outline: 0.2 }), c.x + sd * 0.26, 0.82, c.z); } }
  // carts, cable coils, sandbags, apple boxes for density
  const bx = []; for (let i = 0; i < 16; i++) bx.push(M4(-12 + R() * 24, 0.25, 3 + R() * 5, 0.5 + R() * 0.6, 0.5, 0.4 + R() * 0.4, R())); g.add(tinst(G.box(1, 1, 1), '#8a6a44', bx, null, { outline: 0.4 }));
  for (let i = 0; i < 6; i++) put(g, tmesh(G.torus(0.3, 0.05), '#1a1c20', { outline: 0.2 }), -8 + i * 3.2, 0.05, 4.5 + R() * 2, Math.PI / 2, 0, 0);
  g.userData = { water, crane, arm };
  return g;
}
