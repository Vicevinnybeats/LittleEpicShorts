// 3D toon sets for Day 19 (Poon Lim, 24, a steward from China on a British cargo ship: torpedoed in the Atlantic on
// 23 November 1942, the ship sank in about two minutes; he swam to an empty wooden raft and drifted alone for 133 days,
// counting the days with knots in a rope; rain caught in his life-jacket canvas, a fishhook from the torch spring, fish,
// seabirds, a small shark; a ship passed and sailed on, planes circled and a storm hid him; on day 133 three Brazilian
// fishermen found him near the coast; he had lost 9 kg; "I hope no one will ever have to break that record").
// Owner rules: no flags, no insignia, no ship names, no logos; the torpedo is only a splash and a flash at the hull far
// away; no dead shown; no gore (the shark is a small grey shape on the line); stylised people; dense sets.
// Sets come with the episode (ep19.js): the night sea with the freighter, the freighter deck, the raft on the open sea,
// the fishing boat, the coast. Props here: the raft, the freighter deck, the fishing boat, a patrol plane, fish, shark.
import * as THREE from 'three';
import { rng } from './draw.js';
import { tmesh, tinst, G, rbox } from './toon.js';
import { put, makeOcean, makeLiner } from './sets_ep3.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const glow = (c, op = 1, add = false) => new THREE.MeshBasicMaterial({ color: c, transparent: op < 1 || add, opacity: op, depthWrite: !(op < 1 || add), blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, fog: false });
const M4 = (x, y, z, sx, sy, sz, ry = 0, rx = 0, rz = 0) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(sx, sy, sz));
const col = (h) => new THREE.Color(h);

// ===================== THE RAFT (about 2.4 m square, wooden deck on four drums; nothing written on it) =====================
// Deck top at RF.DECK_Y (local). Anchors (local): LOCKER (the box of tins), JUG, ROPE (the knotted rope along the front
// edge from ROPE[0] to ROPE[1]), CANVAS (the life-jacket canvas spread as a rain catcher). userData.knots(n) shows n knots.
export const RF = { DECK_Y: 0.42, LOCKER: V(-0.8, 0.42, -0.8), JUG: V(-0.35, 0.42, -0.9), ROPE: [V(-1.05, 0.47, 1.12), V(1.05, 0.47, 1.12)], CANVAS: V(0.55, 0.42, -0.5) };
export function makeRaft19({ ol = 0.6 } = {}) {
  const g = new THREE.Group(), R = rng(191);
  const WOOD = ['#8a6a44', '#7a5a3a', '#9a7a50'];
  for (let i = 0; i < 9; i++) put(g, tmesh(G.box(0.25, 0.06, 2.4), WOOD[i % 3], { outline: ol }), -1.08 + i * 0.27, RF.DECK_Y - 0.03, 0, 0, 0, (R() - 0.5) * 0.02);
  for (const z of [-1.05, 0, 1.05]) put(g, tmesh(G.box(2.45, 0.08, 0.14), '#6a4a2e', { outline: ol }), 0, RF.DECK_Y - 0.1, z);
  for (const [x, z] of [[-0.7, -0.7], [0.7, -0.7], [-0.7, 0.7], [0.7, 0.7]]) put(g, tmesh(G.cyl(0.28, 0.28, 1.0, 16), '#5a6a6a', { outline: ol }), x, 0.1, z, 0, 0, Math.PI / 2);
  // the locker with biscuit tins on top, the water jug, flares, the torch
  put(g, tmesh(rbox(0.5, 0.32, 0.4, 0.03), '#6a4a2e', { outline: ol }), RF.LOCKER.x, RF.DECK_Y + 0.16, RF.LOCKER.z);
  const tins = new THREE.Group(); g.add(tins);
  for (let i = 0; i < 3; i++) put(tins, tmesh(G.cyl(0.07, 0.07, 0.12, 12), '#b8b8b0', { outline: 0.3 }), RF.LOCKER.x - 0.13 + i * 0.13, RF.DECK_Y + 0.38, RF.LOCKER.z);
  const jug = new THREE.Group(); jug.position.copy(RF.JUG); g.add(jug);
  put(jug, tmesh(G.sphere(0.13, 14, 10), '#a87a50', { outline: 0.4 }), 0, 0.13, 0, 0, 0, 0, 1, 1.15, 1); put(jug, tmesh(G.cyl(0.04, 0.05, 0.1, 10), '#a87a50', { outline: 0.3 }), 0, 0.3, 0);
  const flares = new THREE.Group(); g.add(flares); for (let i = 0; i < 3; i++) put(flares, tmesh(G.cyl(0.025, 0.025, 0.3, 8), '#c83a2a', { outline: 0.3 }), -1.0 + i * 0.06, RF.DECK_Y + 0.03, -0.35, Math.PI / 2, 0.2, 0);
  // the knotted rope: tied between two cleats along the front edge; knots are little lumps that appear one by one
  for (const p of RF.ROPE) put(g, tmesh(G.box(0.08, 0.06, 0.06), '#4a3420', { outline: 0.3 }), p.x, RF.DECK_Y + 0.02, p.z);
  const rope = new THREE.Mesh(G.cyl(0.012, 0.012, 2.1, 6), new THREE.MeshBasicMaterial({ color: '#c8a870' })); rope.position.set(0, RF.ROPE[0].y, RF.ROPE[0].z); rope.rotation.z = Math.PI / 2; g.add(rope);
  const knots = []; for (let i = 0; i < 40; i++) { const k = tmesh(G.sphere(0.022, 8, 6), '#b89860', { outline: 0.2 }); k.position.set(-1.0 + i * 0.05, RF.ROPE[0].y, RF.ROPE[0].z); g.add(k); knots.push(k); }
  // the canvas of the life jacket spread over two sticks as a dish (rain catcher), hidden until used
  const canvas = new THREE.Group(); canvas.position.copy(RF.CANVAS); g.add(canvas);
  const dish = new THREE.Mesh(new THREE.SphereGeometry(0.4, 16, 8, 0, Math.PI * 2, Math.PI * 0.62, Math.PI * 0.38), new THREE.MeshBasicMaterial({ color: '#c8a858', side: THREE.DoubleSide })); dish.position.y = 0.5; canvas.add(dish);
  for (const sd of [-1, 1]) put(canvas, tmesh(G.cyl(0.015, 0.015, 0.5, 6), '#6a4a2e', { outline: 0.2 }), sd * 0.3, 0.25, 0);
  canvas.visible = false;
  g.userData = { beam: 2.6, len: 2.6, tins, jug, flares, canvas, knots,
    knotsN(n) { knots.forEach((k, i) => { k.visible = i < n; }); }, food(k) { tins.visible = k > 0; jug.visible = k > 0; } };
  g.userData.knotsN(0);
  return g;
}

// ===================== THE FREIGHTER (about 130 m, black hull, one funnel, no name, no flag) =====================
export function makeFreighter() { return makeLiner({ L: 130, B: 17, funnels: 1, funnel: '#2e2e30', hull: 'black', ol: 3, seed: 19 }); }

// ===================== THE FREIGHTER DECK (human scale): steel deck, hatch covers, a mast with booms, the white deckhouse,
// a rail with life rings, the raft on its rack; the sea far below. The deckhouse door is at DK.DOOR, the rail at x = DK.RAIL.
export const DK = { DOOR: V(-3.6, 0, 1.5), RAIL: 4.2, RACK: V(3.6, 0, -4.5) };
export function makeFreighterDeck() {
  const g = new THREE.Group(), R = rng(193);
  put(g, tmesh(G.box(9, 0.2, 30), '#6a645a', { outline: 0 }), 0, -0.1, 0);
  for (let z = -14; z < 15; z += 1.2) put(g, tmesh(G.box(8.6, 0.01, 0.03), '#4a463e', { outline: 0 }), 0.2, 0.005, z);
  // hatch covers (dark green) with tarps and ropes
  for (const z of [-9, 8]) { put(g, tmesh(rbox(4.2, 0.9, 5, 0.06), '#3a4a3a', { outline: 1 }), 0.6, 0.45, z); for (let k = -2; k <= 2; k++) put(g, tmesh(G.box(4.3, 0.04, 0.05), '#c8b890', { outline: 0 }), 0.6, 0.92, z + k); }
  // the deckhouse on the inboard side: white wall with portholes, a door, a ladder, ventilators
  put(g, tmesh(G.box(1.2, 3.2, 12), '#eeeae0', { outline: 1.2 }), -4.4, 1.6, 0);
  for (let z = -5; z <= 5; z += 1.6) { if (Math.abs(z - DK.DOOR.z) < 0.8) continue; put(g, tmesh(G.torus(0.18, 0.04), '#8a8a84', { outline: 0.3 }), -3.79, 1.8, z, 0, Math.PI / 2, 0); put(g, new THREE.Mesh(new THREE.CircleGeometry(0.17, 16), glow('#e8d8a0')), -3.78, 1.8, z, 0, Math.PI / 2, 0); }
  put(g, tmesh(rbox(0.06, 2.0, 0.9, 0.02), '#5a5a58', { outline: 0.6 }), -3.79, 1.0, DK.DOOR.z);
  for (const z of [-11, 11]) { put(g, tmesh(G.cyl(0.3, 0.3, 1.6, 12), '#eeeae0', { outline: 0.7 }), -2.6, 0.8, z); put(g, tmesh(G.torus(0.3, 0.12, 0.5), '#eeeae0', { outline: 0.6 }), -2.6, 1.6, z + 0.15, 0, 0, Math.PI / 2); }
  // the mast with two booms and rigging
  put(g, tmesh(G.cyl(0.18, 0.22, 14, 12), '#8a5a3a', { outline: 0.9 }), -1.6, 7, -2.5);
  for (const sd of [-1, 1]) { const b = put(g, tmesh(G.cyl(0.08, 0.1, 9, 8), '#8a5a3a', { outline: 0.6 }), -1.6, 3.5, -2.5 + sd * 3.6, sd * 0.9, 0, 0); b.position.y = 3.2; }
  // rail on the sea side with posts, life rings (no lettering), the raft on its sloping rack
  for (let z = -14; z <= 14; z += 1.2) put(g, tmesh(G.cyl(0.03, 0.03, 1.1, 6), '#eeeae0', { outline: 0.4 }), DK.RAIL, 0.55, z);
  for (const y of [0.5, 1.1]) put(g, tmesh(G.box(0.06, 0.06, 28), '#eeeae0', { outline: 0.4 }), DK.RAIL, y, 0);
  for (const z of [-2, 5]) { put(g, tmesh(G.torus(0.33, 0.08), '#f4efe6', { outline: 0.5 }), DK.RAIL + 0.05, 0.85, z, 0, Math.PI / 2, 0); for (let k = 0; k < 4; k++) put(g, tmesh(G.torus(0.33, 0.085, 0.5), '#c8322c', { outline: 0 }), DK.RAIL + 0.06, 0.85, z, 0, Math.PI / 2, k * Math.PI / 2 + 0.6); }
  const raft = makeRaft19(); raft.position.copy(DK.RACK).add(V(0, 0.9, 0)); raft.rotation.set(0, 0, -0.6); raft.scale.setScalar(0.9); g.add(raft);
  for (const z of [-5.4, -3.6]) put(g, tmesh(G.box(0.1, 1.4, 0.1), '#5a5a58', { outline: 0.4 }), DK.RACK.x - 0.6, 0.7, z);
  // crates, coiled ropes, drums
  const cr = []; for (let i = 0; i < 8; i++) cr.push(M4(-2.6 + R() * 1.2, 0.3, -13 + R() * 3, 0.6, 0.6, 0.6, R())); g.add(tinst(G.box(1, 1, 1), '#8a6a44', cr, null, { outline: 0.6 }));
  for (const [x, z] of [[2.6, 12], [-2.2, 4.5]]) for (let k = 0; k < 4; k++) put(g, tmesh(G.torus(0.3 - k * 0.04, 0.03), '#b89860', { outline: 0.3 }), x, 0.04 + k * 0.05, z, Math.PI / 2, 0, 0);
  // the sea far below and a few far ships of the convoy-less night (plain hulls)
  const ocean = makeOcean(3000, 120); ocean.position.y = -9; g.add(ocean);
  g.userData = { ocean, raft };
  return g;
}

// ===================== THE FISHING BOAT (about 7 m open wooden sailing boat, one mast, one sail; no name) =====================
// Bow toward -z. BENCH = the two thwarts (local, top y), FLOOR = floorboards (local y), SAIL = the sail group.
export const FB = { BENCH: [V(0, 0.5, 1.3), V(0, 0.5, -1.0)], FLOOR: 0.1, GUN: 0.78 };
export function makeFishBoat({ ol = 0.8 } = {}) {
  const g = new THREE.Group(); const len = 7, beam = 2.1;
  const hullGeo = new THREE.SphereGeometry(1, 28, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2);
  put(g, tmesh(hullGeo, '#3a6a8a', { outline: ol, side: THREE.DoubleSide }), 0, 0.78, 0, 0, 0, 0, beam / 2, 0.85, len / 2);
  put(g, tmesh(G.torus(1, 0.05), '#e8e2d2', { outline: ol * 0.5 }), 0, 0.79, 0, Math.PI / 2, 0, 0, beam / 2, len / 2, 1);
  put(g, tmesh(G.box(beam * 0.62, 0.04, len * 0.7), '#8a6a44', { outline: 0 }), 0, FB.FLOOR, 0);
  for (const b of FB.BENCH) put(g, tmesh(G.box(beam * 0.86, 0.06, 0.26), '#9a7a50', { outline: ol * 0.4 }), b.x, b.y - 0.03, b.z);
  const sail = new THREE.Group(); sail.position.set(0, 0.1, -1.9); g.add(sail);
  put(sail, tmesh(G.cyl(0.05, 0.06, 6.0, 8), '#8a6a44', { outline: 0.6 }), 0, 3.0, 0);
  const sh = new THREE.Shape(); sh.moveTo(0, 0.9); sh.lineTo(0, 5.8); sh.lineTo(2.9, 1.0); sh.closePath();
  const s = new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshBasicMaterial({ color: '#e8dcc0', side: THREE.DoubleSide })); s.rotation.y = -Math.PI / 2 + 0.3; sail.add(s);
  put(sail, tmesh(G.cyl(0.035, 0.035, 2.9, 6), '#8a6a44', { outline: 0.3 }), Math.sin(0.3) * 1.45, 0.95, Math.cos(0.3) * 1.45, Math.PI / 2, 0.3, 0);
  // a heap of net, a basket and a water jar on the floorboards
  put(g, tmesh(G.sphere(0.36, 10, 8), '#a89870', { outline: 0.4 }), 0.35, FB.FLOOR + 0.12, 2.4, 0, 0, 0, 1.2, 0.4, 1);
  put(g, tmesh(G.cyl(0.22, 0.18, 0.24, 12), '#b8925a', { outline: 0.4 }), -0.4, FB.FLOOR + 0.12, 2.3);
  put(g, tmesh(G.sphere(0.14, 12, 8), '#b0704a', { outline: 0.3 }), 0.45, FB.FLOOR + 0.14, -0.2, 0, 0, 0, 1, 1.2, 1);
  g.userData = { beam, len, sail };
  return g;
}

// ===================== THE COAST (low green shore of Brazil, palms, a pale beach; far, for the horizon) =====================
export function makeCoast19() {
  const g = new THREE.Group(), R = rng(197);
  const sh = [], palms = [], pc = [];
  for (let i = 0; i < 60; i++) { const x = -900 + i * 30 + R() * 20; sh.push(M4(x, 0, 0, 40 + R() * 30, 6 + R() * 8, 30)); }
  g.add(tinst(G.sphere(1, 12, 8), '#4a7a3a', sh, null, { outline: 0, fog: 1 }));
  put(g, tmesh(G.box(1900, 0.6, 20), '#e8d8b0', { outline: 0, fog: 1 }), 0, 0.2, 22);
  for (let i = 0; i < 160; i++) { const x = -900 + R() * 1800, h = 10 + R() * 8; palms.push(M4(x, h / 2, 8 + R() * 10, 0.5, h, 0.5)); for (let k = 0; k < 6; k++) { palms.push(M4(x + Math.cos(k) * 3, h, 8 + Math.sin(k) * 3, 0.6, 0.15, 4, k + Math.PI / 2, 0.3)); } }
  g.add(tinst(G.box(1, 1, 1), '#3a6a2e', palms, null, { outline: 0, fog: 1 }));
  return g;
}

// ===================== A PATROL PLANE (generic twin-engine high-wing flying boat shape; no markings) =====================
export function makePatrolPlane({ ol = 1.0 } = {}) {
  const g = new THREE.Group(); const C = '#a8b0b8';
  put(g, tmesh(G.capsule(1.1, 12), C, { outline: ol }), 0, 0, 0, Math.PI / 2, 0, 0, 1, 1, 1.1);
  put(g, tmesh(G.box(30, 0.3, 2.6), C, { outline: ol }), 0, 1.6, 1);
  put(g, tmesh(G.box(0.4, 1.6, 0.6), C, { outline: ol * 0.6 }), 0, 0.9, 1);
  const props = [];
  for (const x of [-4, 4]) { put(g, tmesh(G.capsule(0.55, 2.2), C, { outline: ol * 0.7 }), x, 1.4, 2.2, Math.PI / 2, 0, 0); const p = new THREE.Group(); p.position.set(x, 1.4, 3.8); g.add(p); for (let k = 0; k < 3; k++) put(p, tmesh(G.box(0.18, 2.2, 0.05), '#2a3038', { outline: 0.3 }), 0, 0, 0, 0, 0, k * 2.09); props.push(p); }
  put(g, tmesh(G.box(0.25, 3, 2.4), C, { outline: ol * 0.7 }), 0, 1.8, -7.2); put(g, tmesh(G.box(7, 0.2, 1.8), C, { outline: ol * 0.7 }), 0, 0.8, -7.4);
  for (const x of [-13, 13]) put(g, tmesh(G.capsule(0.25, 1.2), C, { outline: 0.4 }), x, 0.6, 1, Math.PI / 2, 0, 0);
  g.userData = { spin(t) { props.forEach((p, i) => { p.rotation.z = t * 40 + i; }); } };
  return g;
}

// ===================== FISH, A SEABIRD, A SMALL SHARK (simple shapes, no blood) =====================
export function makeFish(c = '#8ab0a0') {
  const g = new THREE.Group(); put(g, tmesh(G.sphere(0.12, 12, 8), c, { outline: 0.4 }), 0, 0, 0, 0, 0, 0, 0.5, 0.8, 2.0);
  put(g, tmesh(G.box(0.01, 0.16, 0.12), c, { outline: 0.3 }), 0, 0, -0.27, 0.3, 0, 0); return g;
}
export function makeShark() {
  const g = new THREE.Group(); const C = '#7a8a94';
  put(g, tmesh(G.capsule(0.16, 0.9), C, { outline: 0.6 }), 0, 0, 0, Math.PI / 2, 0, 0);
  put(g, tmesh(G.box(0.03, 0.3, 0.25), C, { outline: 0.4 }), 0, 0.22, 0.05, -0.4, 0, 0);
  put(g, tmesh(G.box(0.03, 0.4, 0.2), C, { outline: 0.4 }), 0, 0.05, -0.72, -0.5, 0, 0);
  for (const sd of [-1, 1]) put(g, tmesh(G.box(0.3, 0.02, 0.15), C, { outline: 0.3 }), sd * 0.2, -0.08, 0.15, 0, sd * 0.4, sd * 0.3);
  return g;
}
export function makeSeabird() {
  const g = new THREE.Group(); put(g, tmesh(G.sphere(0.1, 10, 8), '#f2efe6', { outline: 0.4 }), 0, 0, 0, 0, 0, 0, 0.8, 0.8, 1.6);
  put(g, tmesh(G.sphere(0.06, 10, 8), '#f2efe6', { outline: 0.3 }), 0, 0.05, 0.16); put(g, tmesh(G.box(0.02, 0.02, 0.06), '#e8a83a', { outline: 0.2 }), 0, 0.04, 0.24);
  for (const sd of [-1, 1]) put(g, tmesh(G.box(0.36, 0.015, 0.12), '#d8d8d0', { outline: 0.3 }), sd * 0.2, 0.03, 0, 0, 0, sd * 0.2);
  return g;
}

// ===================== THE OPEN SEA (ocean + a far horizon band of cloud puffs, no faces) =====================
export function makeOpenSea() {
  const g = new THREE.Group(), R = rng(199);
  const ocean = makeOcean(5000, 200); g.add(ocean);
  const cl = [], cc = []; for (let i = 0; i < 70; i++) { const a = R() * 6.28, r = 900 + R() * 900; cl.push(M4(Math.cos(a) * r, 40 + R() * 80, Math.sin(a) * r, 60 + R() * 80, 18 + R() * 20, 50 + R() * 50)); cc.push(col(['#f2f0ea', '#e8e4dc', '#d8dce2'][i % 3])); }
  g.add(tinst(G.sphere(1, 12, 8), '#f2f0ea', cl, cc, { outline: 0, fog: 0.4 }));
  g.userData = { ocean };
  return g;
}
