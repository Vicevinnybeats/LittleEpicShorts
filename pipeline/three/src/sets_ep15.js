// 3D toon sets for Day 15 (Charles Joughin, chief baker of the Titanic, 14-15 April 1912: he sent his bakers up with
// bread for the lifeboats, helped women and children into the boats, had a drink in his cabin, threw deck chairs into
// the sea, rode the stern down holding the rail and stepped off; about two hours in the freezing water, then the
// overturned collapsible, a cook holding his hand, another boat, the rescue ship at dawn). Owner rules: no victims shown
// (nobody else in the water, no bodies), no ship names, no logos, no company livery, no flags, no faces in the sky,
// stylised people, dense sets, hands touch.
// Sets: the bakery galley (ovens, dough tables, racks of loaves), the crew cabin (bunks, a lamp, a porthole), the stern
// deck at human scale (rail, capstans, docking bridge; the whole deck tilts as the stern rises), the overturned
// collapsible boat on the night sea. The ship, the iceberg, the boat deck, the lifeboats and the ocean come from
// sets_ep3.js (Day 3).
import * as THREE from 'three';
import { rng } from './draw.js';
import { part } from './layer.js';
import { tmesh, tinst, G, rbox } from './toon.js';
import { TEX } from './textures.js';
import { put } from './sets_ep3.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const glow = (c, op = 1, add = false) => new THREE.MeshBasicMaterial({ color: c, transparent: op < 1 || add, opacity: op, depthWrite: !(op < 1 || add), blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, fog: false });
const M4 = (x, y, z, sx, sy, sz, ry = 0, rx = 0, rz = 0) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(sx, sy, sz));

// a round loaf (bloomer) and a long baguette-like loaf, as instanced bread
function loaves(parent, list, color = '#c88a48') {
  const r = [], l = [];
  for (const [x, y, z, k, ry] of list) (k ? l : r).push(M4(x, y, z, k ? 0.07 : 0.09, 0.06, k ? 0.22 : 0.1, ry || 0));
  if (r.length) parent.add(tinst(G.sphere(1, 14, 10), color, r, null, { outline: 0.4 }));
  if (l.length) parent.add(tinst(G.sphere(1, 14, 10), '#b87a3a', l, null, { outline: 0.4 }));
}

// ===================== THE BAKERY GALLEY (about 9 x 7 m; floor y 0; ovens along the back wall at z = -3) =====================
// GA.TABLE: the dough table top centre (y = top). GA.BASKET: where the bread basket stands on the table.
export const GA = { TABLE: V(0, 0.92, 0.2), BASKET: V(0.9, 0.92, 0.2), DOOR: V(3.6, 0, 2.6), RACK: V(-3.4, 0, 0.6) };
export function makeGalley() {
  const g = new THREE.Group(), R = rng(151);
  const floor = part(-5, -4, 5, 4, 40, (c) => TEX.checkerTiles(c, -5, -4, 5, 4, { a: '#e6ded0', b: '#8a3a32', size: 0.3, diagonal: false }), { fog: 0.3 }); floor.rotation.x = -Math.PI / 2; g.add(floor);
  // walls: white-painted steel with rivet seams, a low ceiling with pipes
  const wallDraw = (w, h) => (c) => { c.fillStyle = '#ece6d8'; c.fillRect(-w / 2, 0, w, h); c.fillStyle = '#d4ccbc'; for (let x = -w / 2; x < w / 2; x += 1.2) c.fillRect(x, 0, 0.03, h); c.fillRect(-w / 2, 1.1, w, 0.04); c.fillStyle = '#b8b0a0'; for (let x = -w / 2 + 0.1; x < w / 2; x += 0.15) { c.beginPath(); c.arc(x, 1.12, 0.012, 0, 7); c.fill(); } };
  const back = part(-5, 0, 5, 2.8, 40, wallDraw(10, 2.8), { fog: 0.3 }); back.position.set(0, 0, -3.6); g.add(back);
  const left = part(-4, 0, 4, 2.8, 40, wallDraw(8, 2.8), { fog: 0.3 }); left.rotation.y = Math.PI / 2; left.position.set(-5, 0, 0); g.add(left);
  const right = part(-4, 0, 4, 2.8, 40, wallDraw(8, 2.8), { fog: 0.3 }); right.rotation.y = -Math.PI / 2; right.position.set(5, 0, 0); g.add(right);
  put(g, tmesh(G.box(10, 0.1, 8), '#e2dccc', { outline: 0.5 }), 0, 2.85, 0);
  for (const z of [-2.6, -1.2, 0.6, 2.2]) put(g, tmesh(G.cyl(0.06, 0.06, 10, 8), '#8a8a84', { outline: 0.3 }), 0, 2.62, z, 0, 0, Math.PI / 2);
  for (const x of [-3.5, 0, 3.5]) { put(g, tmesh(G.cyl(0.18, 0.12, 0.14, 14), '#3a3a3e', { outline: 0.4 }), x, 2.7, 0.6); const b = new THREE.Mesh(G.sphere(0.1, 12, 8), glow('#ffe6b0')); b.position.set(x, 2.58, 0.6); g.add(b); const h = new THREE.Mesh(G.sphere(0.55, 12, 8), glow('#ffd88a', 0.12)); h.position.set(x, 2.58, 0.6); g.add(h); }
  // the ovens: three brick-faced ovens with iron doors, the middle one open and glowing
  const ovens = [];
  for (let i = 0; i < 3; i++) {
    const x = -2.6 + i * 2.6, o = new THREE.Group(); o.position.set(x, 0, -3.1); g.add(o);
    put(o, tmesh(rbox(2.2, 2.0, 1.0, 0.06), '#a65a3f', { outline: 0.8 }), 0, 1.0, 0);
    const br = part(-1.1, 0, 1.1, 2.0, 50, (c) => TEX.brick(c, -1.1, 0, 1.1, 2.0, {}), { fog: 0.3 }); br.position.set(0, 0, 0.505); o.add(br);
    put(o, tmesh(G.box(1.3, 0.7, 0.06), '#2a2628', { outline: 0.6 }), 0, 1.1, 0.53);
    const mouth = new THREE.Mesh(G.box(1.1, 0.5, 0.02), glow(i === 1 ? '#ff9a3a' : '#3a1a10')); mouth.position.set(0, 1.1, 0.55); o.add(mouth);
    if (i === 1) { const h = new THREE.Mesh(G.sphere(0.9, 12, 8), glow('#ff9a3a', 0.16)); h.position.set(0, 1.1, 0.9); o.add(h); }
    put(o, tmesh(G.box(1.4, 0.06, 0.4), '#3a3a3e', { outline: 0.4 }), 0, 0.72, 0.7);
    for (const s of [-1, 1]) put(o, tmesh(G.cyl(0.03, 0.03, 0.2, 6), '#c9a05a', { outline: 0.3 }), s * 0.5, 1.48, 0.6, Math.PI / 2);
    ovens.push(o);
  }
  // the long dough table (steel top on wooden legs), dough, a rolling pin, flour, trays of loaves
  put(g, tmesh(rbox(3.6, 0.08, 1.2, 0.03), '#c8ccd0', { outline: 0.7 }), 0, 0.88, 0.2);
  for (const [x, z] of [[-1.7, -0.3], [1.7, -0.3], [-1.7, 0.7], [1.7, 0.7]]) put(g, tmesh(G.box(0.08, 0.86, 0.08), '#8a5a3c', { outline: 0.4 }), x, 0.43, z);
  put(g, tmesh(G.box(3.4, 0.04, 1.0), '#8a5a3c', { outline: 0.3 }), 0, 0.22, 0.2);
  put(g, tmesh(G.sphere(0.2, 16, 10), '#f0e2c4', { outline: 0.5 }), -0.9, 0.95, 0.3, 0, 0, 0, 1.4, 0.4, 1);
  put(g, tmesh(G.cyl(0.035, 0.035, 0.5, 10), '#c9a273', { outline: 0.4 }), -0.4, 0.96, 0.45, 0, 0.3, Math.PI / 2);
  put(g, tmesh(G.sphere(0.25, 12, 8), '#f8f4ea', { outline: 0 }), -1.3, 0.93, -0.1, 0, 0, 0, 1.4, 0.08, 1);
  const tray = (x, y, z, n = 8) => { put(g, tmesh(G.box(0.7, 0.03, 0.45), '#6a6a6e', { outline: 0.4 }), x, y, z); const L = []; for (let i = 0; i < n; i++) L.push([x - 0.24 + (i % 4) * 0.16, y + 0.05, z - 0.1 + Math.floor(i / 4) * 0.2, 0]); loaves(g, L); };
  tray(0.3, 0.94, 0.0); tray(1.2, 0.94, 0.45);
  // the bread basket (wicker) that the bakers carry up
  const basket = new THREE.Group(); basket.position.copy(GA.BASKET); g.add(basket);
  put(basket, tmesh(G.cyl(0.26, 0.2, 0.22, 16, true), '#b8884a', { outline: 0.6, side: THREE.DoubleSide }), 0, 0.11, 0, 0, 0, 0, 1.3, 1, 0.9);
  for (let i = 0; i < 6; i++) put(basket, tmesh(G.torus(0.25 - i * 0.008, 0.008), '#9a6a3a', { outline: 0 }), 0, 0.03 + i * 0.035, 0, Math.PI / 2, 0, 0, 1.3, 0.9, 1);
  put(basket, tmesh(G.torus(0.22, 0.015, Math.PI), '#8a5a2a', { outline: 0.4 }), 0, 0.22, 0, 0, 0, 0, 1.3, 1.4, 1);
  loaves(basket, [[-0.12, 0.22, 0, 1, 0.2], [0.1, 0.23, 0.04, 1, -0.3], [0, 0.26, -0.06, 0], [0.18, 0.24, -0.08, 0], [-0.2, 0.24, 0.08, 0]]);
  // racks of finished loaves (left wall) and flour sacks (right)
  for (const [x, z] of [[-4.5, -1.4], [-4.5, 0.4], [-4.5, 2.0]]) {
    const r = new THREE.Group(); r.position.set(x, 0, z); g.add(r);
    for (const s of [-1, 1]) for (const d of [-0.6, 0.6]) put(r, tmesh(G.box(0.05, 2.1, 0.05), '#8a5a3c', { outline: 0.3 }), s * 0.22, 1.05, d);
    for (let k = 0; k < 5; k++) { put(r, tmesh(G.box(0.48, 0.03, 1.3), '#a8784a', { outline: 0.3 }), 0, 0.3 + k * 0.42, 0); const L = []; for (let j = 0; j < 6; j++) L.push([-0.1 + (j % 2) * 0.2, 0.36 + k * 0.42, -0.5 + Math.floor(j / 2) * 0.45 + (R() - 0.5) * 0.1, k % 2, 0.2]); loaves(r, L); }
  }
  for (let i = 0; i < 6; i++) put(g, tmesh(G.sphere(0.3, 12, 8), '#e8dcc4', { outline: 0.6 }), 4.3 - (i % 2) * 0.5, 0.3 + Math.floor(i / 2) * 0.12, -2.2 + i * 0.4, 0.2, R(), 0, 1, 1.2, 0.8);
  // pots and pans on hooks, a clock-free shelf of tins, a sink, a door to the passage (right front)
  for (let i = 0; i < 6; i++) { const x = -1.6 + i * 0.6; put(g, tmesh(G.cyl(0.005, 0.005, 0.3, 4), '#3a3a3e', { outline: 0 }), x, 2.45, -1.4); put(g, tmesh(G.cyl(0.14 - (i % 3) * 0.02, 0.12, 0.14, 14), i % 2 ? '#c88a48' : '#8a8a90', { outline: 0.5 }), x, 2.22, -1.4); }
  put(g, tmesh(G.box(0.4, 0.04, 2.6), '#8a5a3c', { outline: 0.4 }), 4.75, 1.7, 0.4);
  for (let i = 0; i < 8; i++) put(g, tmesh(G.cyl(0.07, 0.07, 0.18, 10), ['#c8322c', '#d8a028', '#4a6a8a', '#e8e2d2'][i % 4], { outline: 0.3 }), 4.75, 1.81, -0.6 + i * 0.28);
  put(g, tmesh(rbox(0.8, 0.9, 0.6, 0.03), '#c8ccd0', { outline: 0.5 }), 4.6, 0.45, -2.6);
  const door = part(-0.5, 0, 0.5, 2.0, 50, (c) => { c.fillStyle = '#8a5a3c'; c.fillRect(-0.5, 0, 1, 2); c.fillStyle = '#6a4228'; c.fillRect(-0.42, 0.1, 0.84, 0.8); c.fillRect(-0.42, 1.05, 0.84, 0.8); c.fillStyle = '#c9a05a'; c.beginPath(); c.arc(0.36, 1.0, 0.04, 0, 7); c.fill(); }, { fog: 0.3 }); door.rotation.y = -Math.PI / 2; door.position.set(4.97, 0, 2.6); g.add(door);
  for (const z of [-2.0, 0.5]) { put(g, tmesh(G.torus(0.16, 0.035), '#c9a05a', { outline: 0.4 }), -4.97, 1.8, z, 0, Math.PI / 2, 0); put(g, new THREE.Mesh(G.cyl(0.15, 0.15, 0.01, 16), glow('#1a2230')), -4.96, 1.8, z, 0, 0, Math.PI / 2); }
  g.userData = { basket, ovens };
  return g;
}

// ===================== THE CREW CABIN (about 3 x 2.6 m; floor y 0; the bunks along x = -1.1) =====================
// CB.BUNK: the lower bunk's mattress top (he sits on its edge). CB.GLASS: the glass on the little table.
export const CB = { BUNK: V(-1.15, 0.46, 0), UPPER: 1.6, CHAIR: V(0.5, 0.47, -0.1), GLASS: V(0.45, 0.78, -0.75), TABLE: V(0.45, 0.74, -0.85) };
export function makeCabin() {
  const g = new THREE.Group(), R = rng(152);
  const floor = part(-1.6, -1.4, 1.6, 1.4, 60, (c) => TEX.woodFloor(c, -1.6, -1.4, 1.6, 1.4, { tone: 'teak', plank: 0.12, len: 1.4, caulk: '#2a2420' }), { fog: 0.3 }); floor.rotation.x = -Math.PI / 2; g.add(floor);
  const wd = (w, h) => (c) => { c.fillStyle = '#e8e0cc'; c.fillRect(-w / 2, 0, w, h); c.fillStyle = '#8a5a3c'; c.fillRect(-w / 2, 0, w, 0.12); c.fillStyle = '#d4caB4'; for (let x = -w / 2; x < w / 2; x += 0.4) c.fillRect(x, 0.12, 0.02, h); };
  const back = part(-1.6, 0, 1.6, 2.3, 60, wd(3.2, 2.3), { fog: 0.3 }); back.position.set(0, 0, -1.4); g.add(back);
  const left = part(-1.4, 0, 1.4, 2.3, 60, wd(2.8, 2.3), { fog: 0.3 }); left.rotation.y = Math.PI / 2; left.position.set(-1.6, 0, 0); g.add(left);
  const right = part(-1.4, 0, 1.4, 2.3, 60, wd(2.8, 2.3), { fog: 0.3 }); right.rotation.y = -Math.PI / 2; right.position.set(1.6, 0, 0); g.add(right);
  put(g, tmesh(G.box(3.2, 0.06, 2.8), '#ece6d6', { outline: 0.4 }), 0, 2.33, 0);
  // two-tier bunk: wooden frame, mattresses, grey blankets, a pillow
  for (const y of [0.3, 1.6]) {
    put(g, tmesh(G.box(0.8, 0.12, 1.95), '#8a5a3c', { outline: 0.6 }), -1.15, y, 0);
    put(g, tmesh(rbox(0.72, 0.1, 1.85, 0.04), '#d8d0bc', { outline: 0.5 }), -1.15, y + 0.1, 0);
    put(g, tmesh(rbox(0.74, 0.05, 1.2, 0.03), '#5a6070', { outline: 0.4 }), -1.15, y + 0.17, 0.3, 0, 0, 0.02);
    put(g, tmesh(G.sphere(0.2, 14, 10), '#f2eee4', { outline: 0.4 }), -1.15, y + 0.2, -0.7, 0, 0, 0, 1.3, 0.35, 0.8);
  }
  for (const z of [-1.0, 1.0]) put(g, tmesh(G.box(0.06, 2.1, 0.06), '#8a5a3c', { outline: 0.4 }), -0.76, 1.05, z);
  put(g, tmesh(G.box(0.05, 0.05, 2.0), '#8a5a3c', { outline: 0.3 }), -0.76, 1.95, 0);
  // the little table with a glass and a plain bottle (no label), a chair, a coat on a hook, a lamp, the porthole
  put(g, tmesh(rbox(0.6, 0.05, 0.45, 0.02), '#8a5a3c', { outline: 0.5 }), CB.TABLE.x, CB.TABLE.y, CB.TABLE.z);
  put(g, tmesh(G.box(0.05, 0.72, 0.05), '#8a5a3c', { outline: 0.3 }), CB.TABLE.x, 0.36, CB.TABLE.z);
  const glass = new THREE.Group(); glass.position.copy(CB.GLASS); g.add(glass);
  put(glass, tmesh(G.cyl(0.035, 0.03, 0.1, 14, true), '#cfe2e8', { outline: 0.4, side: THREE.DoubleSide }), 0, 0.05, 0);
  put(glass, tmesh(G.cyl(0.031, 0.029, 0.05, 14), '#c88a3a', { outline: 0 }), 0, 0.03, 0);
  put(g, tmesh(G.cyl(0.04, 0.045, 0.22, 12), '#3a5a3a', { outline: 0.5 }), CB.GLASS.x + 0.16, CB.GLASS.y + 0.11, CB.GLASS.z - 0.05);
  put(g, tmesh(G.cyl(0.015, 0.02, 0.06, 8), '#3a5a3a', { outline: 0.3 }), CB.GLASS.x + 0.16, CB.GLASS.y + 0.25, CB.GLASS.z - 0.05);
  put(g, tmesh(G.box(0.4, 0.04, 0.4), '#8a5a3c', { outline: 0.4 }), CB.CHAIR.x, 0.45, CB.CHAIR.z); for (const [dx, dz] of [[-0.17, -0.17], [0.17, -0.17], [-0.17, 0.17], [0.17, 0.17]]) put(g, tmesh(G.box(0.04, 0.45, 0.04), '#8a5a3c', { outline: 0.2 }), CB.CHAIR.x + dx, 0.22, CB.CHAIR.z + dz);
  put(g, tmesh(G.box(0.4, 0.45, 0.04), '#8a5a3c', { outline: 0.3 }), CB.CHAIR.x, 0.68, CB.CHAIR.z + 0.2);
  put(g, tmesh(G.sphere(0.2, 12, 10), '#3a4050', { outline: 0.6 }), 1.5, 1.4, -0.6, 0, 0, 0, 0.4, 1.4, 0.8);
  put(g, tmesh(G.cyl(0.02, 0.02, 0.1, 6), '#c9a05a', { outline: 0 }), 1.56, 1.75, -0.6, 0, 0, Math.PI / 2);
  put(g, tmesh(G.cyl(0.06, 0.1, 0.16, 12), '#c9a05a', { outline: 0.4 }), 0.6, 2.22, -1.3);
  const bulb = new THREE.Mesh(G.sphere(0.07, 12, 8), glow('#ffe6b0')); bulb.position.set(0.6, 2.12, -1.28); g.add(bulb);
  const halo = new THREE.Mesh(G.sphere(0.5, 12, 8), glow('#ffd88a', 0.14)); halo.position.copy(bulb.position); g.add(halo);
  put(g, tmesh(G.torus(0.17, 0.04), '#c9a05a', { outline: 0.4 }), 1.59, 1.5, 0.6, 0, Math.PI / 2, 0);
  put(g, new THREE.Mesh(G.cyl(0.16, 0.16, 0.01, 18), glow('#121a28')), 1.58, 1.5, 0.6, 0, 0, Math.PI / 2);
  put(g, tmesh(G.box(0.5, 1.6, 0.4), '#7a5a3a', { outline: 0.5 }), 1.3, 0.8, -1.15);
  for (let i = 0; i < 3; i++) put(g, tmesh(G.box(0.18, 0.24, 0.1), ['#6a4a3a', '#3a4a5a', '#5a5a4a'][i], { outline: 0.3 }), -0.2 + i * 0.22, 2.0, -1.33);
  put(g, tmesh(G.box(0.8, 0.03, 0.18), '#8a5a3c', { outline: 0.3 }), 0.0, 1.87, -1.32);
  g.userData = { glass, bulb };
  return g;
}

// ===================== THE STERN DECK at human scale (the poop deck; origin at the deck centre, the stern end toward +z) =====================
// The whole group is tilted by the episode (rotation.x < 0 lifts the +z end... see ep15 sternTilt). SD.RAIL: the stern rail
// top at the very end (z = SD.END), y = SD.RAIL_Y. Deck planks, a curved rail, capstans, bollards, the docking bridge,
// cranes, a flagstaff with NO flag, deck lamps, the wake far below.
export const SD = { RAIL_Y: 1.1, END: 7.2, HALF: 5.2 };
export function makeStern() {
  const g = new THREE.Group(), R = rng(153);
  const deck = part(-6, -8, 6, 8, 30, (c) => TEX.woodFloor(c, -6, -8, 6, 8, { tone: 'teak', plank: 0.16, len: 4, caulk: '#2a2420' }), { fog: 0.5 }); deck.rotation.x = -Math.PI / 2; g.add(deck);
  // the deck outline: straight sides that round off at the stern end
  const outline = []; for (let i = 0; i <= 40; i++) { const a = -Math.PI / 2 + (i / 40) * Math.PI; outline.push(V(Math.sin(a) * SD.HALF, 0, 3.0 + Math.cos(a) * (SD.END - 3.0))); }
  const sides = [V(-SD.HALF, 0, -8), V(-SD.HALF, 0, 3.0)]; const sidesR = [V(SD.HALF, 0, 3.0), V(SD.HALF, 0, -8)];
  const path = [...sides, ...outline.reverse(), ...sidesR];
  // hull top edge (black) below the rail + the rail posts and the wooden top rail
  for (let i = 0; i < path.length - 1; i++) {
    const a = path[i], b = path[i + 1], m = a.clone().add(b).multiplyScalar(0.5), d = b.clone().sub(a), L = d.length(); if (L < 0.01) continue;
    const ry = Math.atan2(d.x, d.z);
    put(g, tmesh(G.box(0.2, 0.5, L + 0.05), '#1d1f24', { outline: 0.6 }), m.x, 0.25 - 0.3, m.z, 0, ry, 0);
    put(g, tmesh(G.box(0.08, 0.06, L + 0.02), '#9a6a3e', { outline: 0.4 }), m.x, SD.RAIL_Y, m.z, 0, ry, 0);
    put(g, tmesh(G.box(0.03, 0.03, L), '#f2efe6', { outline: 0.2 }), m.x, 0.6, m.z, 0, ry, 0);
    const n = Math.max(1, Math.round(L / 0.9)); for (let k = 0; k < n; k++) { const p = a.clone().lerp(b, (k + 0.5) / n); put(g, tmesh(G.cyl(0.025, 0.025, SD.RAIL_Y, 6), '#f2efe6', { outline: 0.3 }), p.x, SD.RAIL_Y / 2, p.z); }
  }
  // the hull below the deck edge, seen when the stern rises (black, red below the waterline far down)
  put(g, tmesh(G.box(SD.HALF * 2 - 0.2, 14, 15), '#1d1f24', { outline: 1.2 }), 0, -7.3, -0.5);
  put(g, tmesh(G.cyl(SD.HALF - 0.1, SD.HALF - 0.1, 14, 24, 1, false, -Math.PI / 2, Math.PI), '#1d1f24', { outline: 1.2 }), 0, -7.3, 3.0, 0, 0, 0, 1, 1, (SD.END - 3.0) / (SD.HALF - 0.1));
  // capstans, bollards, coiled ropes, a docking bridge across the deck, two small cranes, the flagstaff (no flag)
  for (const x of [-2.2, 2.2]) { put(g, tmesh(G.cyl(0.35, 0.45, 0.6, 16), '#3a3a3e', { outline: 0.6 }), x, 0.3, 4.5); put(g, tmesh(G.cyl(0.42, 0.42, 0.06, 16), '#5a5a5e', { outline: 0.3 }), x, 0.62, 4.5); }
  for (const [x, z] of [[-4.4, 5.6], [4.4, 5.6], [-4.7, 0.5], [4.7, 0.5], [-4.7, -4], [4.7, -4]]) { put(g, tmesh(G.cyl(0.13, 0.15, 0.4, 12), '#2a2a2e', { outline: 0.4 }), x - 0.15, 0.2, z); put(g, tmesh(G.cyl(0.13, 0.15, 0.4, 12), '#2a2a2e', { outline: 0.4 }), x + 0.15, 0.2, z); }
  for (const [x, z] of [[-3.2, 2.6], [3.0, 2.0], [0.8, 6.2]]) for (let k = 0; k < 3; k++) put(g, tmesh(G.torus(0.28 - k * 0.06, 0.04), '#c8b48a', { outline: 0.3 }), x, 0.04 + k * 0.05, z, Math.PI / 2);
  const br = new THREE.Group(); br.position.set(0, 0, -2.2); g.add(br);
  put(br, tmesh(G.box(SD.HALF * 2, 0.15, 1.2), '#f2efe6', { outline: 0.6 }), 0, 2.4, 0);
  for (const x of [-4.4, -1.5, 1.5, 4.4]) put(br, tmesh(G.box(0.12, 2.4, 0.12), '#f2efe6', { outline: 0.4 }), x, 1.2, 0);
  for (let x = -5; x <= 5; x += 0.6) put(br, tmesh(G.cyl(0.02, 0.02, 0.9, 6), '#f2efe6', { outline: 0.2 }), x, 2.9, 0.55);
  put(br, tmesh(G.box(SD.HALF * 2, 0.05, 0.05), '#9a6a3e', { outline: 0.3 }), 0, 3.35, 0.55);
  put(br, tmesh(G.box(1.2, 1.1, 0.9), '#f2efe6', { outline: 0.6 }), 0, 3.0, -0.1);
  for (const x of [-3.6, 3.6]) { put(g, tmesh(G.cyl(0.12, 0.15, 3, 8), '#b89060', { outline: 0.4 }), x, 1.5, -5.8); put(g, tmesh(G.cyl(0.08, 0.08, 3, 8), '#b89060', { outline: 0.4 }), x + (x < 0 ? 1 : -1), 2.6, -5.8, 0, 0, (x < 0 ? -1 : 1) * 1.0); }
  put(g, tmesh(G.cyl(0.05, 0.08, 4.5, 8), '#c9a273', { outline: 0.4 }), 0, 2.25, SD.END - 0.4);
  put(g, tmesh(G.sphere(0.08, 10, 8), '#d8b04a', { outline: 0.3 }), 0, 4.5, SD.END - 0.4);
  for (const [x, z] of [[-4.6, 3.5], [4.6, 3.5], [0, -2.0]]) { const b = new THREE.Mesh(G.sphere(0.09, 10, 8), glow('#ffe0a0')); b.position.set(x, z === -2.0 ? 2.25 : 1.5, z); g.add(b); const h = new THREE.Mesh(G.sphere(0.5, 12, 8), glow('#ffd88a', 0.14)); h.position.copy(b.position); g.add(h); }
  // benches and a few deck chairs that are still here, a skylight, vents
  for (const z of [-3.6, -0.6]) { put(g, tmesh(rbox(1.6, 0.08, 0.45, 0.02), '#9a6a3e', { outline: 0.5 }), -3.6, 0.45, z, 0, Math.PI / 2, 0); put(g, tmesh(rbox(1.6, 0.08, 0.45, 0.02), '#9a6a3e', { outline: 0.5 }), 3.6, 0.45, z, 0, Math.PI / 2, 0); }
  put(g, tmesh(rbox(1.8, 0.5, 1.2, 0.06), '#9a6a3e', { outline: 0.6 }), 0, 0.25, 1.2); put(g, new THREE.Mesh(G.box(1.6, 0.02, 1.0), glow('#ffd88a')), 0, 0.51, 1.2);
  for (const x of [-1.2, 1.2]) { put(g, tmesh(G.cyl(0.25, 0.25, 1.4, 14), '#f2efe6', { outline: 0.6 }), x, 0.7, -4.6); put(g, tmesh(G.sphere(0.4, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), '#f2efe6', { outline: 0.6, side: THREE.DoubleSide }), x, 1.5, -4.45, -1.2); }
  // the ship forward of the stern: the aft deckhouse wall and the mast, blocking the view forward
  put(g, tmesh(G.box(SD.HALF * 2, 3.2, 0.3), '#f2efe6', { outline: 1 }), 0, 1.6, -8);
  put(g, tmesh(G.box(SD.HALF * 2 - 1, 2.8, 4), '#f2efe6', { outline: 1 }), 0, 4.6, -10);
  for (let x = -4; x <= 4; x += 1.2) { put(g, new THREE.Mesh(G.box(0.5, 0.5, 0.02), glow('#ffd88a')), x, 1.9, -7.84); }
  put(g, tmesh(G.cyl(0.3, 0.4, 26, 10), '#b89060', { outline: 0.6 }), 0, 13, -14);
  return g;
}

// ===================== THE OVERTURNED COLLAPSIBLE (about 8.5 m, keel up; origin at the waterline) =====================
// A wooden bottom with canvas sides, floating keel-up, low in the water. CO.TOP: the keel line height.
export const CO = { TOP: 0.35, LEN: 8.4, BEAM: 2.3 };
export function makeCollapsible({ ol = 0.8 } = {}) {
  const g = new THREE.Group();
  const hull = new THREE.SphereGeometry(1, 28, 10, 0, Math.PI * 2, 0, Math.PI / 2);
  put(g, tmesh(hull, '#e8e2d2', { outline: ol }), 0, -0.1, 0, 0, 0, 0, CO.BEAM / 2, 0.45, CO.LEN / 2);
  put(g, tmesh(G.box(0.12, 0.08, CO.LEN * 0.9), '#8a5a3c', { outline: ol * 0.5 }), 0, CO.TOP, 0);
  for (let i = -3; i <= 3; i++) put(g, tmesh(G.box(CO.BEAM * 0.8, 0.02, 0.06), '#c8b48a', { outline: 0 }), 0, 0.3 - Math.abs(i) * 0.01, i * 1.1, 0, 0, 0);
  put(g, tmesh(G.torus(1, 0.04), '#5a5a5e', { outline: 0 }), 0, -0.08, 0, Math.PI / 2, 0, 0, CO.BEAM / 2, CO.LEN / 2, 1);
  return g;
}

// ---------- a real-size iceberg: one jagged ice mountain plus shoulders, no visible base disk (sets_ep3's makeIceberg
// leaves its pieces at unit size, so at sea scale it reads as pebbles). size = rough height in metres. ----------
export function makeBerg(seed = 5, size = 30, ol = 4) {
  const g = new THREE.Group(), R = rng(seed);
  const lump = (sx, sy, sz, x, y, z, col) => {
    // the geometry is non-indexed: jitter by a hash of the vertex POSITION so shared corners move together (no cracks)
    const geo = new THREE.IcosahedronGeometry(1, 1); const p = geo.attributes.position; const sd = R() * 100;
    const h = (x, y, z) => { const v = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719 + sd) * 43758.5453; return v - Math.floor(v); };
    for (let k = 0; k < p.count; k++) { const X = p.getX(k), Y = p.getY(k), Z = p.getZ(k); const f = 0.8 + h(+X.toFixed(3), +Y.toFixed(3), +Z.toFixed(3)) * 0.4; p.setXYZ(k, X * f, Y * f * (Y > 0 ? 1 : 0.6), Z * f); }
    geo.computeVertexNormals();
    put(g, tmesh(geo, col, { outline: ol, fog: 0.5, flat: 0 }), x, y, z, R() * 0.2, R() * 3, R() * 0.2, sx, sy, sz);
  };
  lump(size * 0.55, size, size * 0.45, 0, 0, 0, '#f4fafc');
  for (let i = 0; i < 6; i++) { const a = i * 1.05 + R(); const r = size * (0.35 + R() * 0.3); const h = size * (0.25 + R() * 0.35); lump(h * 0.9, h, h * 0.8, Math.cos(a) * r, 0, Math.sin(a) * r * 0.7, i % 3 === 2 ? '#cfe6f0' : '#eef7fa'); }
  return g;
}
