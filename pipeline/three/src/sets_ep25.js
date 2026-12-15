// 3D toon sets for Day 25 (Jose Salvador Alvarenga, a fisherman from El Salvador working on the Pacific coast of Mexico:
// November 2012 a ~30-hour shark-fishing trip in a small open fibreglass boat; a storm, the motor dies, the wind pushes
// the boat out to sea; raw fish, turtles, seabirds, rain; 438 days; one morning trees, a tiny island in the Marshall
// Islands; he swims ashore, two islanders find him, he draws pictures to explain; about 10,000 km; doubted at first;
// scientists' drift model: a boat drifting from Mexico ends up right there).
// Owner rules: no flags, no logos or names on the boats, no gore (the turtle is held and let go, birds only land),
// nobody else shown adrift, stylised people, dense sets.
// Sets: the fishing beach in Mexico (dawn), the open sea (sets_ep19 makeOpenSea), the islet in the Marshall Islands,
// the scientists' room with the drift map. Props: the small open boat (panga), a turtle, the far islet, an outrigger canoe.
import * as THREE from 'three';
import { rng } from './draw.js';
import { tmesh, tinst, G, rbox } from './toon.js';
import { put, makeOcean } from './sets_ep3.js';
import { terrain } from './sets_ep4.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const glow = (c, op = 1, add = false) => new THREE.MeshBasicMaterial({ color: c, transparent: op < 1 || add, opacity: op, depthWrite: !(op < 1 || add), blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, fog: false });
const M4 = (x, y, z, sx, sy, sz, ry = 0, rx = 0, rz = 0) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(sx, sy, sz));
const col = (h) => new THREE.Color(h);

// ===================== THE BOAT (about 7.6 m open fibreglass boat, an outboard motor, a fish box; no name, no logo) =====================
// Bow toward -z, waterline about y = 0.3. BENCH = thwart tops (local), STERN = the seat by the motor, FLOOR = floor top,
// BOX = the white fish box (top at BOX.y), TILLER = the motor's tiller grip (local), GUN = gunwale height.
export const PG = { BENCH: [V(0, 0.52, -1.5), V(0, 0.52, 0.9)], STERN: V(0, 0.56, 2.55), FLOOR: 0.12, BOX: V(0, 0.66, -0.3), TILLER: V(0.34, 0.86, 3.1), GUN: 0.8 };
export function makePanga({ ol = 0.8, hull = '#f2efe6', band = '#2a6a9a', seed = 251 } = {}) {
  const g = new THREE.Group(), R = rng(seed); const len = 7.6, beam = 2.0;
  const hullGeo = new THREE.SphereGeometry(1, 30, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2);
  put(g, tmesh(hullGeo, hull, { outline: ol, side: THREE.DoubleSide }), 0, PG.GUN, 0, 0, 0, 0, beam / 2, 0.85, len / 2);
  put(g, tmesh(G.torus(1, 0.05), band, { outline: ol * 0.5 }), 0, PG.GUN + 0.01, 0, Math.PI / 2, 0, 0, beam / 2, len / 2, 1);
  put(g, tmesh(G.torus(1, 0.035), band, { outline: 0 }), 0, PG.GUN - 0.16, 0, Math.PI / 2, 0, 0, beam / 2 * 0.985, len / 2 * 0.985, 1);
  // floorboards (tapered so nothing pokes through the hull), the thwarts, the stern seat
  put(g, tmesh(G.box(1.1, 0.04, 2.6), '#d8d2c2', { outline: 0 }), 0, PG.FLOOR - 0.02, 0);
  for (const z of [-1.75, 1.75]) put(g, tmesh(G.box(0.7, 0.04, 0.9), '#d8d2c2', { outline: 0 }), 0, PG.FLOOR + 0.0, z);
  for (const b of PG.BENCH) put(g, tmesh(G.box(beam * 0.86, 0.06, 0.28), '#e4dfd2', { outline: ol * 0.4 }), b.x, b.y - 0.03, b.z);
  put(g, tmesh(G.box(beam * 0.58, 0.06, 0.4), '#e4dfd2', { outline: ol * 0.4 }), PG.STERN.x, PG.STERN.y - 0.03, PG.STERN.z);
  // the transom and the outboard motor: cowl, shaft, propeller (userData.prop spins), the tiller arm forward on the right
  put(g, tmesh(G.box(0.9, 0.5, 0.08), hull, { outline: ol * 0.5 }), 0, PG.GUN - 0.2, len / 2 - 0.08);
  const motor = new THREE.Group(); motor.position.set(0, PG.GUN + 0.1, len / 2 + 0.12); g.add(motor);
  put(motor, tmesh(rbox(0.36, 0.5, 0.46, 0.08), '#2a2e34', { outline: 0.5 }), 0, 0.2, 0.08);
  put(motor, tmesh(rbox(0.3, 0.12, 0.4, 0.04), '#c8ccd0', { outline: 0.3 }), 0, -0.08, 0.08);
  put(motor, tmesh(G.cyl(0.05, 0.05, 1.0, 10), '#3a3e44', { outline: 0.4 }), 0, -0.6, 0.12);
  put(motor, tmesh(G.box(0.08, 0.14, 0.3), '#3a3e44', { outline: 0.3 }), 0, -1.1, 0.1);
  const prop = new THREE.Group(); prop.position.set(0, -1.1, 0.3); motor.add(prop);
  for (let k = 0; k < 3; k++) put(prop, tmesh(G.box(0.05, 0.22, 0.02), '#5a5e64', { outline: 0.2 }), 0, 0, 0, 0, 0, k * 2.09);
  put(g, tmesh(G.cyl(0.025, 0.025, 0.62, 8), '#2a2e34', { outline: 0.3 }), PG.TILLER.x * 0.5, PG.TILLER.y, PG.TILLER.z + 0.3, Math.PI / 2 - 0.05, 0, 0.4);
  put(g, tmesh(G.cyl(0.035, 0.035, 0.14, 10), '#1a1c20', { outline: 0.3 }), PG.TILLER.x, PG.TILLER.y, PG.TILLER.z, Math.PI / 2, 0, 0.4);
  // the white fish box with a lid, a fuel tank, orange floats, a coil of long line, buckets, a plastic jug, a gaff
  put(g, tmesh(rbox(1.0, 0.54, 0.7, 0.05), '#f4f4f0', { outline: 0.6 }), PG.BOX.x, PG.BOX.y - 0.27, PG.BOX.z);
  put(g, tmesh(G.box(1.02, 0.03, 0.72), '#e4e4e0', { outline: 0.3 }), PG.BOX.x, PG.BOX.y + 0.01, PG.BOX.z);
  put(g, tmesh(rbox(0.36, 0.26, 0.5, 0.05), '#c83a2a', { outline: 0.4 }), -0.42, PG.FLOOR + 0.13, 2.0);
  const floats = []; for (let i = 0; i < 7; i++) floats.push(M4(0.45 + (i % 2) * 0.16, PG.FLOOR + 0.1 + Math.floor(i / 2) * 0.13, 1.6 + (i % 3) * 0.12, 0.12, 0.12, 0.12, R()));
  g.add(tinst(G.sphere(1, 12, 8), '#e87a2a', floats, null, { outline: 0.3 }));
  for (let k = 0; k < 5; k++) put(g, tmesh(G.torus(0.28 - k * 0.03, 0.022), '#3a6a8a', { outline: 0.2 }), -0.25, PG.FLOOR + 0.03 + k * 0.04, -2.2, Math.PI / 2, 0, 0);
  const bucket = new THREE.Group(); bucket.position.set(0.4, PG.FLOOR, -2.1); g.add(bucket);
  put(bucket, tmesh(G.cyl(0.15, 0.12, 0.3, 14), '#4a8ac8', { outline: 0.4 }), 0, 0.15, 0);
  const water = put(bucket, new THREE.Mesh(new THREE.CircleGeometry(0.14, 16), new THREE.MeshBasicMaterial({ color: '#7ab0c8' })), 0, 0.12, 0, -Math.PI / 2, 0, 0); water.visible = false;
  put(g, tmesh(G.cyl(0.11, 0.11, 0.3, 12), '#f2f0e6', { outline: 0.3 }), 0.5, PG.FLOOR + 0.15, 0.55);
  put(g, tmesh(G.cyl(0.015, 0.015, 1.8, 6), '#8a6a44', { outline: 0.2 }), 0.62, PG.GUN - 0.05, -0.6, Math.PI / 2, 0, 0.05);
  g.userData = { beam, len, prop, motor, bucket, water,
    spin(t, on = true) { prop.rotation.z = on ? t * 30 : 0.7; } };
  return g;
}

// ===================== A SEA TURTLE (green-brown shell, flippers; held, then let go: nothing hurt on screen) =====================
export function makeTurtle() {
  const g = new THREE.Group();
  put(g, tmesh(G.sphere(0.32, 18, 10), '#6a6a3a', { outline: 0.6 }), 0, 0.02, 0, 0, 0, 0, 1, 0.42, 1.25);
  for (let i = 0; i < 6; i++) put(g, tmesh(G.sphere(0.09, 8, 6), '#8a7a44', { outline: 0 }), Math.sin(i) * 0.14, 0.13, -0.22 + i * 0.09, 0, 0, 0, 1, 0.3, 1);
  put(g, tmesh(G.sphere(0.3, 14, 8), '#d8c890', { outline: 0.3 }), 0, -0.04, 0, 0, 0, 0, 0.92, 0.2, 1.15);
  put(g, tmesh(G.sphere(0.09, 12, 8), '#8a8a5a', { outline: 0.4 }), 0, 0.02, 0.44, 0, 0, 0, 1, 0.85, 1.3);
  const fl = []; g.userData.fl = fl;
  for (const [x, z, s] of [[0.32, 0.2, 1], [-0.32, 0.2, 1], [0.24, -0.3, 0.6], [-0.24, -0.3, 0.6]]) { const f = new THREE.Group(); f.position.set(x, -0.02, z); g.add(f); put(f, tmesh(G.box(0.36 * s, 0.03, 0.13 * s), '#7a7a4a', { outline: 0.3 }), Math.sign(x) * 0.16 * s, 0, 0, 0, Math.sign(x) * 0.5, 0); fl.push(f); }
  g.userData.paddle = (t) => fl.forEach((f, i) => { f.rotation.z = 0.35 * Math.sin(t * 5 + i * 1.3) * (i < 2 ? 1 : 0.5); });
  return g;
}

// ===================== TREES (generic round-crowned shore trees, no palms named), used by the beach and the islet =====================
function trees(g, R, n, x0, x1, z0, z1, yAt, { h = [5, 9], c = ['#3a6a2e', '#4a7a34', '#2e5a2a', '#5a8a3a'], fog = 0.8 } = {}) {
  const tr = [], cr = [], cc = [];
  for (let i = 0; i < n; i++) {
    const x = x0 + R() * (x1 - x0), z = z0 + R() * (z1 - z0), y = yAt(x, z), H = h[0] + R() * (h[1] - h[0]), lean = (R() - 0.5) * 0.3;
    tr.push(M4(x, y + H / 2, z, 0.22 + R() * 0.1, H, 0.22 + R() * 0.1, 0, 0, lean));
    const k = 2 + Math.floor(R() * 3); for (let j = 0; j < k; j++) { const r = 1.6 + R() * 1.6; cr.push(M4(x + lean * -H * 0.5 + (R() - 0.5) * 2.4, y + H + (R() - 0.2) * 1.4, z + (R() - 0.5) * 2.4, r * 1.2, r * 0.8, r * 1.2, R() * 3)); cc.push(col(c[Math.floor(R() * c.length)])); }
  }
  g.add(tinst(G.cyl(0.5, 0.7, 1, 8), '#6a5a44', tr, null, { outline: 0.4, fog }));
  g.add(tinst(G.sphere(1, 12, 8), c[0], cr, cc, { outline: 0.6, fog }));
}

// ===================== THE FISHING BEACH (the Pacific coast of Mexico at dawn): sand, pulled-up boats, thatched shelters,
// nets and floats, fishermen's huts, trees and green hills; the sea toward -z (CS.h = ground height; shore at z = 0) =====================
export const CS = { h: (x, z) => z < 0 ? -0.6 + z * 0.02 : Math.min(2.6, z * 0.07 + 0.08 * Math.sin(x * 0.2) * Math.min(1, z / 10)) + Math.max(0, z - 40) * 0.35, HOME: V(34, 0, 22) };
export function makeFishingBeach() {
  const g = new THREE.Group(), R = rng(253);
  g.add(terrain(CS.h, 400, 160, '#e2d2a8', 0, 60, { outline: 0 }));
  const ocean = makeOcean(3000, 120); ocean.position.set(0, 0, -1500 - 2); g.add(ocean);
  // the foam line along the shore
  for (let i = 0; i < 40; i++) put(g, tmesh(G.box(6 + R() * 6, 0.04, 0.5), '#f4f4ee', { outline: 0 }), -120 + i * 6 + R() * 2, 0.02, -0.6 - R() * 1.2);
  // boats pulled up on the sand, in a row (bright hulls, no names)
  const B = ['#f2efe6', '#e8d84a', '#7ab0d8', '#f2efe6', '#d86a4a', '#9ac88a'];
  for (let i = 0; i < 6; i++) { const b = makePanga({ hull: B[i], band: ['#2a6a9a', '#c83a2a', '#2a5a3a'][i % 3], seed: 260 + i, ol: 0.7 }); const x = -26 + i * 6.5 + R() * 1.5, z = 6 + R() * 3; b.position.set(x, CS.h(x, z) - 0.05, z); b.rotation.set(0.04, Math.PI + (R() - 0.5) * 0.3, 0.12 * (R() - 0.5)); b.userData.prop.rotation.z = 0.6; g.add(b); }
  // thatched shelters (palapas) on poles with benches, hanging nets, piles of floats and crates
  for (const [x, z] of [[-18, 16], [-4, 18], [10, 16], [22, 19]]) {
    const y = CS.h(x, z);
    for (const [dx, dz] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) put(g, tmesh(G.cyl(0.08, 0.1, 2.8, 8), '#7a5a3a', { outline: 0.4 }), x + dx, y + 1.4, z + dz);
    put(g, tmesh(new THREE.ConeGeometry(3.6, 1.8, 10), '#c8a86a', { outline: 0.9 }), x, y + 3.6, z, 0, 0.2, 0);
    put(g, tmesh(G.box(2.8, 0.08, 0.5), '#8a6a44', { outline: 0.3 }), x, y + 0.45, z + 1.2);
    for (let k = 0; k < 9; k++) put(g, tmesh(G.box(0.015, 1.4, 0.015), '#4a6a7a', { outline: 0 }), x - 1.6 + k * 0.4, y + 1.6, z - 2.05);
    for (let k = 0; k < 5; k++) put(g, tmesh(G.box(3.2, 0.015, 0.015), '#4a6a7a', { outline: 0 }), x, y + 0.95 + k * 0.33, z - 2.05);
  }
  const fl = []; for (let i = 0; i < 60; i++) { const x = -30 + R() * 60, z = 10 + R() * 8; fl.push(M4(x, CS.h(x, z) + 0.12, z, 0.14, 0.14, 0.14)); } g.add(tinst(G.sphere(1, 10, 8), '#e87a2a', fl, null, { outline: 0.3 }));
  const crt = []; for (let i = 0; i < 14; i++) { const x = -26 + R() * 50, z = 11 + R() * 9; crt.push(M4(x, CS.h(x, z) + 0.16, z, 0.5, 0.32, 0.36, R())); } g.add(tinst(G.box(1, 1, 1), '#3a6ab0', crt, null, { outline: 0.4 }));
  // the fishermen's huts behind: block walls in faded colours, tin and thatch roofs, doors, windows
  const HC = ['#e8c87a', '#8ab8c8', '#e8a888', '#c8d8a0', '#f2efe6'];
  for (let i = 0; i < 9; i++) { const x = -40 + i * 10 + R() * 3, z = 26 + R() * 6, y = CS.h(x, z), w = 4 + R() * 2;
    put(g, tmesh(rbox(w, 2.6, 3.6, 0.06), HC[i % 5], { outline: 0.9 }), x, y + 1.3, z);
    put(g, tmesh(G.box(w + 0.6, 0.12, 4.2), i % 2 ? '#8a8a84' : '#b8985a', { outline: 0.5 }), x, y + 2.75, z, 0, 0, 0.06);
    put(g, tmesh(G.box(0.8, 1.7, 0.04), '#5a4a3a', { outline: 0.3 }), x - w * 0.2, y + 0.85, z - 1.81);
    put(g, tmesh(G.box(0.7, 0.6, 0.04), '#3a4048', { outline: 0.3 }), x + w * 0.22, y + 1.5, z - 1.81); }
  // the family house (the memory shot) a little apart: porch, a chair, a doorway
  { const { x, z } = CS.HOME, y = CS.h(x, z); put(g, tmesh(rbox(5, 2.8, 4, 0.06), '#e8b8a0', { outline: 1 }), x, y + 1.4, z + 1.5); put(g, tmesh(G.box(6, 0.12, 6.4), '#8a8a84', { outline: 0.5 }), x, y + 2.9, z + 0.6, 0.06, 0, 0);
    for (const dx of [-2.8, 2.8]) put(g, tmesh(G.cyl(0.07, 0.07, 2.8, 8), '#7a5a3a', { outline: 0.3 }), x + dx, y + 1.4, z - 2.4);
    put(g, tmesh(G.box(0.9, 2.0, 0.04), '#4a6a8a', { outline: 0.3 }), x, y + 1.0, z - 0.52); put(g, tmesh(G.box(1.0, 0.8, 0.04), '#3a4048', { outline: 0.3 }), x + 1.6, y + 1.6, z - 0.52);
    for (let k = 0; k < 4; k++) put(g, tmesh(G.cyl(0.18, 0.14, 0.32, 10), ['#c86a4a', '#b8925a'][k % 2], { outline: 0.3 }), x - 2.2 + k * 0.4, y + 0.16, z - 1.2); }
  trees(g, R, 70, -120, 120, 30, 60, CS.h, { h: [5, 10] });
  // green hills behind
  const hl = []; for (let i = 0; i < 26; i++) hl.push(M4(-400 + i * 32 + R() * 20, 6, 140 + R() * 60, 40 + R() * 30, 20 + R() * 22, 30 + R() * 20)); g.add(tinst(G.sphere(1, 14, 10), '#5a8a4a', hl, null, { outline: 0, fog: 1 }));
  g.userData = { ocean };
  return g;
}

// ===================== THE ISLET (a low coral islet in the Marshall Islands): white sand, shallow reef foam, dense trees,
// a small house with a tin roof, an outrigger canoe on the sand, the open sea toward -z (IS.h = ground height; shore z = 0) =====================
export const IS = { h: (x, z) => z < 0 ? -0.5 + z * 0.015 : Math.min(1.6, z * 0.09) + 0.05 * Math.sin(x * 0.3) * Math.min(1, z / 6), HOUSE: V(6, 0, 18), CANOE: V(-7, 0, 6) };
export function makeIslet() {
  const g = new THREE.Group(), R = rng(255);
  g.add(terrain(IS.h, 300, 140, '#f2ead2', 0, 40, { outline: 0 }));
  const ocean = makeOcean(3000, 120); ocean.position.set(0, 0, -1500 - 2); g.add(ocean);
  // pale shallow water over the reef in front of the beach and the foam lines of the breaking reef further out
  put(g, new THREE.Mesh(new THREE.PlaneGeometry(400, 16), glow('#8ad8d0', 0.45)), 0, 0.03, -8, -Math.PI / 2, 0, 0);
  for (let i = 0; i < 50; i++) put(g, tmesh(G.box(5 + R() * 6, 0.05, 0.6), '#f6f6f0', { outline: 0 }), -150 + i * 6 + R() * 2, 0.04, -16 - R() * 2);
  for (let i = 0; i < 30; i++) put(g, tmesh(G.box(3 + R() * 4, 0.03, 0.35), '#f6f6f0', { outline: 0 }), -90 + i * 6 + R() * 2, 0.03, -0.4 - R() * 0.6);
  // driftwood, coconuts-free shells and rocks on the sand
  const rk = []; for (let i = 0; i < 40; i++) { const x = -40 + R() * 80, z = 1 + R() * 8; rk.push(M4(x, IS.h(x, z) + 0.05, z, 0.2 + R() * 0.3, 0.12, 0.2 + R() * 0.3, R() * 3)); } g.add(tinst(G.sphere(1, 8, 6), '#c8c0b0', rk, null, { outline: 0.3 }));
  for (let i = 0; i < 6; i++) { const x = -30 + R() * 60, z = 3 + R() * 5; put(g, tmesh(G.cyl(0.08, 0.1, 2 + R() * 2, 6), '#b8a890', { outline: 0.3 }), x, IS.h(x, z) + 0.08, z, 0, R() * 3, Math.PI / 2); }
  // the small house: wooden walls, a tin roof, a water tank, washing on a line
  { const { x, z } = IS.HOUSE, y = IS.h(x, z);
    put(g, tmesh(rbox(5, 2.4, 4, 0.05), '#c8b898', { outline: 1 }), x, y + 1.2, z);
    put(g, tmesh(G.box(5.8, 0.1, 4.8), '#9aa0a4', { outline: 0.5 }), x, y + 2.55, z, 0.08, 0, 0);
    put(g, tmesh(G.box(0.9, 1.8, 0.04), '#5a4a3a', { outline: 0.3 }), x - 1, y + 0.9, z - 2.01);
    put(g, tmesh(G.box(0.8, 0.6, 0.04), '#3a4048', { outline: 0.3 }), x + 1.3, y + 1.4, z - 2.01);
    put(g, tmesh(G.cyl(0.8, 0.8, 1.8, 16), '#3a6a8a', { outline: 0.6 }), x + 3.4, y + 0.9, z + 0.5);
    put(g, tmesh(G.box(0.03, 0.03, 4), '#e8e4dc', { outline: 0 }), x - 3.4, y + 1.7, z - 1, 0, Math.PI / 2, 0);
    for (let k = 0; k < 4; k++) put(g, tmesh(G.box(0.5, 0.6, 0.02), ['#c84a4a', '#f2efe6', '#4a8ac8', '#e8c84a'][k], { outline: 0.2 }), x - 4.9 + k * 0.9, y + 1.38, z - 1); }
  // the outrigger canoe on the sand: a narrow hull, two booms, the float
  { const { x, z } = IS.CANOE, y = IS.h(x, z), c = new THREE.Group(); c.position.set(x, y + 0.2, z); c.rotation.y = 0.3; g.add(c);
    put(c, tmesh(G.capsule(0.28, 4.6), '#8a6a44', { outline: 0.6 }), 0, 0, 0, Math.PI / 2, 0, 0, 1, 1, 0.8);
    put(c, tmesh(G.capsule(0.12, 2.6), '#9a7a50', { outline: 0.4 }), 1.9, -0.05, 0, Math.PI / 2, 0, 0);
    for (const dz of [-0.8, 0.8]) put(c, tmesh(G.cyl(0.04, 0.04, 2.0, 6), '#7a5a3a', { outline: 0.3 }), 0.95, 0.2, dz, 0, 0, Math.PI / 2); }
  trees(g, R, 110, -150, 150, 10, 60, IS.h, { h: [6, 11], c: ['#3a7a34', '#4a8a3a', '#2e6a2e', '#6a9a3a'] });
  // low bushes at the edge of the trees
  const bs = []; for (let i = 0; i < 80; i++) { const x = -150 + R() * 300, z = 9 + R() * 4; bs.push(M4(x, IS.h(x, z) + 0.4, z, 1 + R(), 0.7 + R() * 0.5, 1 + R())); } g.add(tinst(G.sphere(1, 10, 8), '#4a8a3a', bs, null, { outline: 0.4 }));
  g.userData = { ocean };
  return g;
}

// ===================== THE FAR ISLET (seen from the boat: a low strip of sand and trees on the horizon) =====================
export function makeFarIslet() {
  const g = new THREE.Group(), R = rng(257);
  put(g, tmesh(G.box(160, 1.2, 26), '#f2ead2', { outline: 0, fog: 0.6 }), 0, 0.3, 0);
  trees(g, R, 70, -75, 75, -9, 9, () => 0.8, { h: [6, 11], c: ['#3a7a34', '#4a8a3a', '#2e6a2e'], fog: 0.6 });
  return g;
}

// ===================== THE DRIFT MAP (a stylised Pacific: the Americas on the right, islands on the left, the drift path) =====================
// map(k): redraws the path up to k (0..1). Texture coords: u 0..1 left->right, v 0..1 top->bottom.
export const MAP = { MEX: [0.86, 0.42], MAR: [0.17, 0.53] };
function drawMap(c, k) {
  const W = c.canvas.width, H = c.canvas.height, X = (u) => u * W, Y = (v) => v * H;
  const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#8ab8d8'); gr.addColorStop(1, '#5a90b8'); c.fillStyle = gr; c.fillRect(0, 0, W, H);
  // faint current arrows
  c.strokeStyle = 'rgba(255,255,255,0.28)'; c.lineWidth = W * 0.003;
  for (let j = 0; j < 5; j++) for (let i = 0; i < 9; i++) { const u = 0.1 + i * 0.09, v = 0.3 + j * 0.1 + 0.02 * Math.sin(i); c.beginPath(); c.moveTo(X(u + 0.05), Y(v)); c.lineTo(X(u), Y(v + 0.005)); c.stroke(); c.beginPath(); c.moveTo(X(u), Y(v + 0.005)); c.lineTo(X(u + 0.015), Y(v - 0.012)); c.stroke(); }
  // land: the Americas on the right, Asia and Australia on the left (plain shapes, no borders, no flags)
  c.fillStyle = '#d8c89a'; c.strokeStyle = '#8a7a5a'; c.lineWidth = W * 0.002;
  const poly = (pts) => { c.beginPath(); pts.forEach(([u, v], i) => (i ? c.lineTo(X(u), Y(v)) : c.moveTo(X(u), Y(v)))); c.closePath(); c.fill(); c.stroke(); };
  poly([[0.78, 0], [1, 0], [1, 1], [0.99, 1], [0.96, 0.7], [0.93, 0.6], [0.9, 0.5], [0.86, 0.44], [0.84, 0.4], [0.8, 0.3], [0.76, 0.18], [0.74, 0.08]]);
  poly([[0, 0], [0.12, 0], [0.13, 0.12], [0.1, 0.26], [0.06, 0.36], [0.03, 0.42], [0, 0.44]]);
  poly([[0, 0.78], [0.07, 0.74], [0.13, 0.8], [0.14, 0.92], [0.1, 1], [0, 1]]);
  c.fillStyle = '#d8c89a'; for (const [u, v, r] of [[0.17, 0.53, 0.006], [0.2, 0.5, 0.004], [0.15, 0.49, 0.004], [0.24, 0.58, 0.004], [0.28, 0.62, 0.003], [0.33, 0.4, 0.004], [0.4, 0.66, 0.004], [0.22, 0.66, 0.005], [0.12, 0.6, 0.006]]) { c.beginPath(); c.arc(X(u), Y(v), W * r, 0, 6.28); c.fill(); }
  // labels
  c.fillStyle = '#2a3a4a'; c.font = `800 ${Math.round(W * 0.022)}px Poppins`; c.textAlign = 'center';
  c.fillText('MEXICO', X(0.9), Y(0.36)); c.fillText('MARSHALL ISLANDS', X(0.19), Y(0.6)); c.fillText('PACIFIC OCEAN', X(0.5), Y(0.2));
  // the drift path: from the Mexican coast, out to sea, a loop, then west to the islands
  const P = []; for (let i = 0; i <= 200; i++) { const t = i / 200, u = MAP.MEX[0] + (MAP.MAR[0] - MAP.MEX[0]) * t, v = MAP.MEX[1] + (MAP.MAR[1] - MAP.MEX[1]) * t + 0.09 * Math.sin(t * Math.PI) + 0.025 * Math.sin(t * 18) * Math.sin(t * Math.PI); P.push([u + 0.015 * Math.cos(t * 18) * Math.sin(t * Math.PI), v]); }
  const n = Math.floor(P.length * Math.max(0, Math.min(1, k)));
  c.strokeStyle = '#c83a2a'; c.lineWidth = W * 0.005; c.setLineDash([W * 0.012, W * 0.008]); c.beginPath();
  for (let i = 0; i < n; i++) (i ? c.lineTo(X(P[i][0]), Y(P[i][1])) : c.moveTo(X(P[i][0]), Y(P[i][1]))); c.stroke(); c.setLineDash([]);
  c.fillStyle = '#c83a2a'; c.beginPath(); c.arc(X(MAP.MEX[0]), Y(MAP.MEX[1]), W * 0.008, 0, 6.28); c.fill();
  if (k >= 1) { c.strokeStyle = '#c83a2a'; c.lineWidth = W * 0.004; c.beginPath(); c.arc(X(MAP.MAR[0]), Y(MAP.MAR[1]), W * 0.02, 0, 6.28); c.stroke(); }
}
export function makeMapSheet(w = 2.4, h = 1.4) {
  const cv = document.createElement('canvas'); cv.width = 2048; cv.height = Math.round(2048 * h / w); const c = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex }));
  let last = -1; m.userData = { w, h, draw(k) { const q = Math.round(k * 200) / 200; if (q === last) return; last = q; drawMap(c, q); tex.needsUpdate = true; } };
  m.userData.draw(1);
  return m;
}

// ===================== THE SCIENTISTS' ROOM: a big table with the drift map, screens with current swirls, shelves, a globe =====================
// LB.TABLE = centre of the map on the table (world), the map lies flat (u to +x, v to +z). LB.pt(u, v) = a point on the map.
export const LB = { TABLE: V(0, 0.92, 0), W: 2.4, H: 1.4 };
LB.pt = (u, v) => V(LB.TABLE.x + (u - 0.5) * LB.W, LB.TABLE.y + 0.01, LB.TABLE.z + (v - 0.5) * LB.H);
function screenTex(seed) {
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 320; const c = cv.getContext('2d'), R = rng(seed);
  c.fillStyle = '#0e2a3e'; c.fillRect(0, 0, 512, 320);
  for (let i = 0; i < 70; i++) { let x = R() * 512, y = R() * 320; c.strokeStyle = `rgba(${120 + R() * 100},${200 + R() * 55},255,0.7)`; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 14; k++) { const a = Math.sin(y * 0.02) * 1.2 + Math.cos(x * 0.015) * 0.8 + Math.PI; x += Math.cos(a) * 9; y += Math.sin(a) * 9; c.lineTo(x, y); } c.stroke(); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function makeLab25() {
  const g = new THREE.Group(), R = rng(259);
  put(g, tmesh(G.box(10, 0.1, 8), '#8a8478', { outline: 0 }), 0, -0.05, 0);
  for (const [x, z, w, d] of [[0, -4, 10, 0.2], [0, 4, 10, 0.2], [-5, 0, 0.2, 8], [5, 0, 0.2, 8]]) put(g, tmesh(G.box(w, 3.2, d), '#e8e2d4', { outline: 0.8 }), x, 1.6, z);
  put(g, tmesh(G.box(10, 0.1, 8), '#f2efe6', { outline: 0 }), 0, 3.2, 0);
  for (let i = 0; i < 4; i++) put(g, new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.25), glow('#fff8e8')), -3 + i * 2, 3.14, 0, Math.PI / 2, 0, 0);
  // windows with blinds on the back wall (-z), the sea outside as a pale band
  for (const x of [-2.6, 0, 2.6]) { put(g, tmesh(G.box(1.8, 1.4, 0.06), '#5a6a74', { outline: 0.4 }), x, 1.9, -3.88); put(g, new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.3), glow('#b8d8e8')), x, 1.9, -3.84); for (let k = 0; k < 9; k++) put(g, tmesh(G.box(1.7, 0.03, 0.02), '#e8e4dc', { outline: 0 }), x, 1.3 + k * 0.15, -3.8); }
  // the map table with the map sheet on it
  put(g, tmesh(rbox(2.8, 0.08, 1.8, 0.02), '#6a5a48', { outline: 0.6 }), LB.TABLE.x, LB.TABLE.y - 0.05, LB.TABLE.z);
  for (const [dx, dz] of [[-1.3, -0.8], [1.3, -0.8], [-1.3, 0.8], [1.3, 0.8]]) put(g, tmesh(G.box(0.08, 0.86, 0.08), '#4a3e32', { outline: 0.3 }), LB.TABLE.x + dx, 0.43, LB.TABLE.z + dz);
  const map = makeMapSheet(LB.W, LB.H); map.rotation.x = -Math.PI / 2; map.position.copy(LB.TABLE).add(V(0, 0.002, 0)); g.add(map);
  // a desk along the right wall with two screens (current swirls), keyboards, papers, mugs
  put(g, tmesh(rbox(0.9, 0.06, 3.2, 0.02), '#d8d2c2', { outline: 0.5 }), 4.3, 0.76, -0.5);
  for (const z of [-1.4, 0.2]) { put(g, tmesh(G.box(0.06, 0.62, 0.95), '#2a2e34', { outline: 0.4 }), 4.55, 1.2, z); put(g, new THREE.Mesh(new THREE.PlaneGeometry(0.88, 0.55), new THREE.MeshBasicMaterial({ map: screenTex(259 + Math.round(z * 10)) })), 4.51, 1.2, z, 0, -Math.PI / 2, 0); put(g, tmesh(G.box(0.25, 0.02, 0.6), '#3a3e44', { outline: 0.2 }), 4.1, 0.8, z); }
  // shelves with binders on the left wall, a globe, plants, a big printed chart on the wall
  for (let s = 0; s < 4; s++) { put(g, tmesh(G.box(0.35, 0.03, 3.4), '#8a6a44', { outline: 0.3 }), -4.7, 0.5 + s * 0.6, 0); const bn = []; const bc = []; for (let i = 0; i < 18; i++) { bn.push(M4(-4.72, 0.68 + s * 0.6, -1.6 + i * 0.18 + R() * 0.02, 0.28, 0.3 + R() * 0.05, 0.08)); bc.push(col(['#c83a2a', '#2a5a8a', '#e8c84a', '#3a6a3a', '#f2efe6'][Math.floor(R() * 5)])); } g.add(tinst(G.box(1, 1, 1), '#c83a2a', bn, bc, { outline: 0.2 })); }
  put(g, tmesh(G.cyl(0.03, 0.12, 0.9, 10), '#5a5a5a', { outline: 0.3 }), -3.6, 0.45, 2.8); put(g, tmesh(G.sphere(0.34, 24, 16), '#5a90b8', { outline: 0.5 }), -3.6, 1.15, 2.8);
  for (const [x, z] of [[-4.4, -3.4], [4.4, 3.4]]) { put(g, tmesh(G.cyl(0.25, 0.2, 0.45, 12), '#b8704a', { outline: 0.4 }), x, 0.22, z); put(g, tmesh(G.sphere(0.5, 12, 8), '#4a8a3a', { outline: 0.5 }), x, 0.85, z, 0, 0, 0, 1, 1.2, 1); }
  const wall = makeMapSheet(2.6, 1.5); wall.position.set(0, 1.9, 3.88); wall.rotation.y = Math.PI; g.add(wall);
  g.userData = { map, wall };
  return g;
}
