// 3D toon sets for Day 22 (Shackleton's Endurance, Antarctica 1914-16: the ship beset and crushed in the Weddell Sea ice,
// 28 men camped on the drifting pack ice, three lifeboats to Elephant Island, the James Caird 1,300 km in 16 days to South
// Georgia, the 36-hour crossing of the mountains to the whaling station, the rescue of all 22 left on the island; the
// wreck found in 2022 three kilometres down, upright, her name still on the stern).
// Owner rules: no flags (the expedition's flag is never shown), the rescue tug has no markings, no dead, stylised people,
// dense sets. Sets: the pack ice (ship + camp), the open sea, Elephant Island, South Georgia (snow and glaciers), the
// whaling station, the deep sea floor. Props: the ship (afloat / wreck), the James Caird, the tug, the submersible.
import * as THREE from 'three';
import { rng } from './draw.js';
import { tmesh, tinst, G, rbox } from './toon.js';
import { put, makeOcean, makeLifeboat } from './sets_ep3.js';
import { terrain } from './sets_ep4.js';
import { makeBerg } from './sets_ep15.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const glow = (c, op = 1, add = false) => new THREE.MeshBasicMaterial({ color: c, transparent: op < 1 || add, opacity: op, depthWrite: !(op < 1 || add), blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, fog: false });
const M4 = (x, y, z, sx, sy, sz, ry = 0, rx = 0, rz = 0) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(sx, sy, sz));
const col = (h) => new THREE.Color(h);
function strut(parent, a, b, r, c, ol = 0.4) {
  const d = b.clone().sub(a), L = d.length(); const m = tmesh(G.cyl(r, r, L, 6), c, { outline: ol });
  m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); parent.add(m); return m;
}
function gableGeo(w, h, roofH, d) {
  const sh = new THREE.Shape(); sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(w / 2, h); sh.lineTo(0, h + roofH); sh.lineTo(-w / 2, h); sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return g;
}
function nameplate(text, w, h, colr = '#d8c08a', bg = null) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 160; const g = c.getContext('2d');
  if (bg) { g.fillStyle = bg; g.fillRect(0, 0, 1024, 160); }
  g.font = '800 112px Poppins'; g.fillStyle = colr; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 512, 84);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace;
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: !bg, depthWrite: !!bg }));
}

// ===================== THE SHIP (a three-masted wooden barquentine, about 44 m; bow toward -z; waterline y = 0) =====================
// wreck: dark, weathered, the foremast broken, the name still on the stern. userData: L, B, DECK_Y, masts.
export const EN = { L: 44, B: 7.6, DECK_Y: 2.6 };
export function makeEndurance({ wreck = false, ol = 1.4 } = {}) {
  const g = new THREE.Group(), R = rng(22);
  const { L, B, DECK_Y } = EN; const half = B / 2, bz = -L / 2, sz = L / 2;
  const shape = new THREE.Shape();
  shape.moveTo(0, bz); shape.bezierCurveTo(half * 0.6, bz + L * 0.06, half, bz + L * 0.18, half, bz + L * 0.3);
  shape.lineTo(half, sz - L * 0.12); shape.bezierCurveTo(half, sz - L * 0.02, half * 0.7, sz, 0, sz);
  shape.bezierCurveTo(-half * 0.7, sz, -half, sz - L * 0.02, -half, sz - L * 0.12); shape.lineTo(-half, bz + L * 0.3);
  shape.bezierCurveTo(-half, bz + L * 0.18, -half * 0.6, bz + L * 0.06, 0, bz);
  const slab = (y0, y1, c, s = 1) => { const geo = new THREE.ExtrudeGeometry(shape, { depth: y1 - y0, bevelEnabled: false, curveSegments: 14 }); geo.rotateX(Math.PI / 2); geo.translate(0, y1, 0); geo.scale(s, 1, s); return put(g, tmesh(geo, c, { outline: ol }), 0, 0, 0); };
  const HULL = wreck ? '#2a3434' : '#1e2024', WOOD = wreck ? '#4a5048' : '#a8885a', TRIM = wreck ? '#5a5a4e' : '#e8dcc0', MAST = wreck ? '#3a3a34' : '#8a6a44';
  slab(-3.2, -0.2, wreck ? '#3a3a34' : '#6a2e2a', 0.93);
  slab(-0.2, DECK_Y, HULL);
  slab(DECK_Y, DECK_Y + 0.08, WOOD, 0.96);
  // the bulwark: a ring (the outline with the same outline shrunk as a hole), so the wooden deck shows inside
  const ring = new THREE.Shape(shape.getPoints(40)); ring.holes.push(new THREE.Path(shape.getPoints(40).map((p) => new THREE.Vector2(p.x * 0.9, p.y * 0.96)).reverse()));
  { const geo = new THREE.ExtrudeGeometry(ring, { depth: 0.85, bevelEnabled: false }); geo.rotateX(Math.PI / 2); geo.translate(0, DECK_Y + 0.93, 0); put(g, tmesh(geo, HULL, { outline: ol * 0.6 }), 0, 0, 0); }
  { const geo = new THREE.ExtrudeGeometry(ring, { depth: 0.06, bevelEnabled: false }); geo.rotateX(Math.PI / 2); geo.translate(0, DECK_Y + 0.97, 0); put(g, tmesh(geo, TRIM, { outline: 0.4 }), 0, 0, 0); }
  // deckhouse aft, a skylight, the wheel, boats on deck (three, under covers)
  put(g, tmesh(rbox(4.6, 2.0, 6, 0.1), wreck ? '#3e443e' : '#d8ccb0', { outline: ol * 0.7 }), 0, DECK_Y + 1.0, 12);
  put(g, tmesh(G.box(1.4, 0.5, 2), WOOD, { outline: 0.5 }), 0, DECK_Y + 2.25, 12);
  const wheel = new THREE.Group(); wheel.position.set(0, DECK_Y + 2.0, 16.6); g.add(wheel); put(wheel, tmesh(G.torus(0.5, 0.05), MAST, { outline: 0.4 }), 0, 0.6, 0);
  for (let k = 0; k < 4; k++) put(wheel, tmesh(G.cyl(0.03, 0.03, 1.1, 6), MAST, { outline: 0.2 }), 0, 0.6, 0, 0, 0, k * Math.PI / 4);
  if (!wreck) for (const [x, z] of [[-2.2, -2], [2.2, -2], [0, 5]]) { put(g, tmesh(G.capsule(0.75, 4.4), '#d8d0bc', { outline: 0.6 }), x, DECK_Y + 1.2, z, Math.PI / 2, 0, 0, 1, 1, 0.6); }
  // masts (fore, main, mizzen), yards with furled sails, bowsprit, shrouds
  const masts = [];
  for (const [z, h, sq] of [[-12, 28, true], [-1, 30, true], [9, 22, false]]) {
    const mh = wreck && z === -12 ? 9 : h; const m = new THREE.Group(); m.position.set(0, DECK_Y, z); g.add(m); masts.push(m);
    put(m, tmesh(G.cyl(0.22, 0.32, mh, 10), MAST, { outline: 0.8 }), 0, mh / 2, 0);
    if (sq && !(wreck && z === -12)) for (let k = 0; k < 4; k++) { const y = 9 + k * 5, w = 15 - k * 2.6; put(m, tmesh(G.cyl(0.12, 0.12, w, 8), MAST, { outline: 0.5 }), 0, y, 0, 0, 0, Math.PI / 2); if (!wreck) put(m, tmesh(G.capsule(0.28, w - 1.4), '#e8e0cc', { outline: 0.4 }), 0, y - 0.3, 0.05, 0, 0, Math.PI / 2); }
    if (!sq) { put(m, tmesh(G.cyl(0.1, 0.1, 9, 8), MAST, { outline: 0.4 }), 0, 4, 4.4, Math.PI / 2 - 0.15, 0, 0); }
    if (!wreck || z !== -12) for (const sd of [-1, 1]) for (let k = 0; k < 4; k++) strut(g, V(sd * (half + 0.2), DECK_Y + 0.9, z - 1.5 + k), V(sd * 0.3, DECK_Y + mh * 0.62, z), 0.025, '#2a2420', 0);
  }
  if (wreck) put(g, tmesh(G.cyl(0.24, 0.26, 7, 8), MAST, { outline: 0.6 }), 2.6, DECK_Y + 1.2, -14, 0.2, 0, 1.3); // the broken foremast lying across the bow
  put(g, tmesh(G.cyl(0.14, 0.22, 10, 8), MAST, { outline: 0.6 }), 0, DECK_Y + 2.6, bz - 3.6, Math.PI / 2 - 0.25, 0, 0);
  // the name on the stern (the twist: "her name still on the back")
  const np = nameplate('ENDURANCE', 5.2, 0.8, wreck ? '#c8b070' : '#e0c890'); np.position.set(0, DECK_Y - 0.3, sz + 0.06); g.add(np);
  if (wreck) { const sp = [], R2 = rng(23); for (let i = 0; i < 120; i++) sp.push(M4((R2() - 0.5) * B, R2() * DECK_Y, (R2() - 0.5) * L * 0.9, 0.15 + R2() * 0.3, 0.1, 0.15 + R2() * 0.3)); g.add(tinst(G.sphere(1, 8, 6), '#6a8a7a', sp, null, { outline: 0 })); }
  g.userData = { L, B, DECK_Y, masts, beam: B, len: L };
  return g;
}

// ===================== THE PACK ICE: endless white ice with pressure ridges, leads of black water, far icebergs;
// the ship frozen in at the origin; THE CAMP at CAMP (tents, the three boats on sledges, crates, a stove), a crack that opens.
export const PI = { CAMP: V(70, 0, 60), h: (x, z) => 0.15 * Math.sin(x * 0.11) * Math.cos(z * 0.09) + 0.08 * Math.sin(x * 0.4 + z * 0.3) };
export function makePackIce() {
  const g = new THREE.Group(), R = rng(221);
  g.add(terrain(PI.h, 1600, 160, '#eef2f4', 0, 0, { outline: 0, fog: 1 }));
  // pressure ridges: lines of tilted slabs
  const sl = [];
  for (let r = 0; r < 26; r++) { const a = R() * 6.28, x0 = (R() - 0.5) * 500, z0 = (R() - 0.5) * 500, n = 10 + Math.floor(R() * 20);
    for (let i = 0; i < n; i++) { const x = x0 + Math.cos(a) * i * 1.6, z = z0 + Math.sin(a) * i * 1.6; if (Math.hypot(x, z) < 26 || Math.hypot(x - PI.CAMP.x, z - PI.CAMP.z) < 16) continue; sl.push(M4(x, 0.4, z, 1.2 + R() * 1.6, 0.3 + R() * 0.4, 1 + R() * 1.4, R() * 3, (R() - 0.5) * 1.4, (R() - 0.5) * 1.2)); } }
  g.add(tinst(G.box(1, 1, 1), '#dfe8ee', sl, null, { outline: 0.6, fog: 1 }));
  // snow lumps, small blocks
  const lu = []; for (let i = 0; i < 500; i++) { const x = (R() - 0.5) * 400, z = (R() - 0.5) * 400; if (Math.hypot(x, z) < 12) continue; lu.push(M4(x, 0, z, 0.4 + R() * 1.4, 0.2 + R() * 0.4, 0.4 + R() * 1.4, R() * 3)); }
  g.add(tinst(G.sphere(1, 10, 6), '#f4f7f8', lu, null, { outline: 0.4, fog: 1 }));
  // leads of black water
  for (let i = 0; i < 9; i++) { const a = R() * 6.28, d = 60 + R() * 300; put(g, new THREE.Mesh(new THREE.PlaneGeometry(6 + R() * 10, 80 + R() * 160), new THREE.MeshBasicMaterial({ color: '#1a2a36' })), Math.cos(a) * d, 0.03, Math.sin(a) * d, -Math.PI / 2, 0, R() * 3); }
  // far icebergs on the horizon
  for (let i = 0; i < 8; i++) { const a = R() * 6.28, d = 380 + R() * 260; const b = makeBerg(300 + i, 22 + R() * 30, 2); b.position.set(Math.cos(a) * d, -2, Math.sin(a) * d); g.add(b); }
  // THE CAMP: ridge tents, the three boats on sledges, crates, a blubber stove with a thin smoke line, a crack
  const camp = new THREE.Group(); camp.position.copy(PI.CAMP); g.add(camp);
  const TENTS = [[-6, -3, 0.2], [-2, -5, -0.1], [2.5, -4, 0.15], [6.5, -2, -0.2], [-4, 3, 0.4]];
  for (const [x, z, ry] of TENTS) { put(camp, tmesh(gableGeo(2.2, 0.15, 1.5, 2.8), '#e4dcc4', { outline: 0.8 }), x, 0, z, 0, ry, 0); put(camp, tmesh(G.box(0.7, 1.0, 0.02), '#6a5a44', { outline: 0.2 }), x + Math.sin(ry) * 1.41, 0.5, z + Math.cos(ry) * 1.41, 0, ry, 0); }
  const boats = [];
  for (const [x, z, ry] of [[-1, 6, 1.4], [3, 7, 1.5], [7, 5.5, 1.3]]) { const b = makeLifeboat({ len: 6.8, beam: 1.9, people: 0, lantern: false, seed: 40 + x }); b.position.set(x, 0.35, z); b.rotation.y = ry; camp.add(b); boats.push(b); for (const sd of [-1, 1]) put(camp, tmesh(G.box(0.08, 0.12, 6), '#6a4a2e', { outline: 0.3 }), x + sd * 0.6 * Math.cos(ry), 0.06, z - sd * 0.6 * Math.sin(ry), 0, ry, 0); }
  const cr = []; for (let i = 0; i < 16; i++) cr.push(M4(-9 + R() * 4, 0.25, 2 + R() * 6, 0.5, 0.5, 0.7, R())); camp.add(tinst(G.box(1, 1, 1), '#8a6a44', cr, null, { outline: 0.5 }));
  put(camp, tmesh(G.cyl(0.35, 0.4, 0.6, 12), '#3a3a3a', { outline: 0.4 }), 0.5, 0.3, -0.5); put(camp, tmesh(G.cyl(0.06, 0.06, 1.4, 8), '#3a3a3a', { outline: 0.3 }), 0.5, 1.1, -0.5);
  const smoke = []; for (let i = 0; i < 8; i++) smoke.push(put(camp, tmesh(G.sphere(0.25 + i * 0.06, 10, 8), '#c8ccd0', { outline: 0 }), 0.5, 2 + i * 0.6, -0.5));
  // the crack: a dark split in the ice between the tents that widens (userData.crack(k))
  const crack = new THREE.Mesh(new THREE.PlaneGeometry(1, 26), new THREE.MeshBasicMaterial({ color: '#0e1a24' })); crack.rotation.set(-Math.PI / 2, 0, 0.5); crack.position.set(0.5, 0.04, 0); camp.add(crack);
  const lips = []; for (const sd of [-1, 1]) { const l = tmesh(G.box(0.2, 0.25, 26), '#cfe0ea', { outline: 0.5 }); l.rotation.y = 0.5; camp.add(l); lips.push([l, sd]); }
  g.userData = { camp, boats, TENTS, crack(k, t = 0) { const w = 0.05 + k * 1.6; crack.scale.x = w; lips.forEach(([l, sd]) => { l.position.set(0.5 + sd * Math.cos(0.5) * w / 2, 0.06, -sd * Math.sin(0.5) * w / 2); }); },
    smoke(t) { smoke.forEach((s, i) => { s.position.x = 0.5 + Math.sin(t * 0.6 + i) * 0.2 * i * 0.3; }); } };
  g.userData.crack(0);
  return g;
}

// ===================== THE OPEN SEA with ice floes (the boat journeys) =====================
export function makeFloeSea() {
  const g = new THREE.Group(), R = rng(223);
  const ocean = makeOcean(5000, 200); g.add(ocean);
  const fl = []; for (let i = 0; i < 140; i++) { const a = R() * 6.28, d = 25 + R() * 600; fl.push(M4(Math.cos(a) * d, 0.1, Math.sin(a) * d, 2 + R() * 9, 0.5, 2 + R() * 7, R() * 3)); }
  g.add(tinst(G.cyl(1, 1, 1, 7), '#eef2f4', fl, null, { outline: 0.6, fog: 1 }));
  for (let i = 0; i < 5; i++) { const a = R() * 6.28, d = 300 + R() * 400; const b = makeBerg(330 + i, 20 + R() * 25, 2); b.position.set(Math.cos(a) * d, -2, Math.sin(a) * d); g.add(b); }
  g.userData = { ocean };
  return g;
}

// ===================== ELEPHANT ISLAND: a gravel spit under black cliffs with snow and a glacier tongue; the two
// upturned boats as a hut, the sea in front. Beach toward +z, sea from z > EI.SEA_Z.
export const EI = { SEA_Z: 14, HUT: V(-4, 0, 2), h: (x, z) => (z < 10 ? Math.max(0, -z - 6) * 0.9 * (1 + 0.3 * Math.sin(x * 0.13)) + 0.4 * Math.sin(x * 0.3) * Math.cos(z * 0.4) : Math.max(-1.5, (10 - z) * 0.12)) };
export function makeElephantIsland() {
  const g = new THREE.Group(), R = rng(225);
  g.add(terrain(EI.h, 700, 180, '#5a5652', 0, -200, { outline: 0, fog: 1 }));
  // snow on the high ledges and a glacier tongue
  const sn = []; for (let i = 0; i < 260; i++) { const x = (R() - 0.5) * 500, z = -20 - R() * 250; sn.push(M4(x, EI.h(x, z) + 0.2, z, 3 + R() * 9, 0.6 + R() * 1.2, 3 + R() * 8, R() * 3)); }
  g.add(tinst(G.sphere(1, 10, 6), '#f2f4f6', sn, null, { outline: 0.5, fog: 1 }));
  put(g, tmesh(G.box(40, 50, 160), '#dce8f0', { outline: 1 }), 60, 10, -80, 0.35, 0.2, 0);
  // rocks on the beach, a few penguins (small, far)
  const rk = []; for (let i = 0; i < 160; i++) { const x = (R() - 0.5) * 120, z = -6 + R() * 18; if (Math.hypot(x - EI.HUT.x, z - EI.HUT.z) < 5) continue; rk.push(M4(x, EI.h(x, z), z, 0.3 + R() * 1.2, 0.2 + R() * 0.8, 0.3 + R() * 1.2, R() * 3, R(), R())); }
  g.add(tinst(G.dodeca ? G.dodeca(1) : new THREE.DodecahedronGeometry(1, 0), '#3e3c3a', rk, null, { outline: 0.6 }));
  const pg = []; for (let i = 0; i < 30; i++) { const x = 18 + R() * 30, z = 4 + R() * 6; pg.push(M4(x, EI.h(x, z) + 0.3, z, 0.18, 0.3, 0.16)); } g.add(tinst(G.sphere(1, 8, 6), '#1e1e22', pg, null, { outline: 0.3 }));
  // the hut: two boats upside down on stone walls, canvas between, a thin smoke
  const hut = new THREE.Group(); hut.position.copy(EI.HUT); g.add(hut);
  for (const sd of [-1, 1]) { const b = makeLifeboat({ len: 6.8, beam: 1.9, people: 0, lantern: false, seed: 50 + sd }); b.rotation.set(Math.PI, 0.1, 0); b.position.set(sd * 1.0, 1.6, 0); hut.add(b); }
  const wl = []; for (let i = 0; i < 40; i++) { const sd = i % 2 ? 1 : -1; wl.push(M4(sd * 2.0, 0.3 + (i % 3) * 0.3, -3 + (i / 40) * 6, 0.35, 0.3, 0.4, R())); } hut.add(tinst(G.box(1, 1, 1), '#4a4642', wl, null, { outline: 0.4 }));
  put(hut, tmesh(G.box(4.2, 0.9, 0.06), '#c8bca0', { outline: 0.3 }), 0, 0.45, 3.3);
  const ocean = makeOcean(4000, 160); ocean.position.z = EI.SEA_Z + 1990; g.add(ocean); // ocean starts at the waterline
  g.userData = { ocean, hut };
  return g;
}

// ===================== THE JAMES CAIRD (about 7 m, decked with canvas, two small masts; bow toward -z) =====================
// SEATS (local): the helm in the little cockpit aft and the man beside it; HATCH = the opening amidships.
export const JC = { SEATS: [V(0.3, 0.55, 2.3), V(-0.35, 0.55, 1.6)], DECK: 0.92 };
export function makeCaird({ ol = 0.9 } = {}) {
  const g = new THREE.Group(); const len = 7, beam = 1.9;
  put(g, tmesh(new THREE.SphereGeometry(1, 28, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), '#6a5a48', { outline: ol, side: THREE.DoubleSide }), 0, 0.92, 0, 0, 0, 0, beam / 2, 0.92, len / 2);
  put(g, tmesh(G.torus(1, 0.05), '#3a2e24', { outline: ol * 0.5 }), 0, 0.93, 0, Math.PI / 2, 0, 0, beam / 2, len / 2, 1);
  put(g, tmesh(new THREE.CircleGeometry(1, 28, Math.PI * 1.08, Math.PI * 0.84), '#c8bca0', { outline: 0.4, side: THREE.DoubleSide }), 0, 0.95, 0, -Math.PI / 2, 0, 0, beam / 2 * 0.97, len / 2 * 0.97, 1);
  put(g, tmesh(G.box(beam * 0.7, 0.05, 2.6), '#7a6a52', { outline: 0 }), 0, 0.2, 1.8);
  for (const s of JC.SEATS) put(g, tmesh(G.box(0.4, 0.06, 0.4), '#8a6a44', { outline: 0.3 }), s.x, s.y - 0.03, s.z);
  for (const [z, h] of [[-1.8, 4.4], [0.6, 3.4]]) { put(g, tmesh(G.cyl(0.05, 0.06, h, 8), '#6a4a2e', { outline: 0.4 }), 0, 0.9 + h / 2, z); const sh = new THREE.Shape(); sh.moveTo(0, 0.4); sh.lineTo(0, h - 0.2); sh.lineTo(1.4, 0.5); sh.closePath(); const s = new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshBasicMaterial({ color: '#d0c4a8', side: THREE.DoubleSide })); s.position.set(0, 0.9, z); s.rotation.y = -Math.PI / 2 + 0.25; g.add(s); }
  const tiller = put(g, tmesh(G.box(0.05, 0.05, 0.8), '#6a4a2e', { outline: 0.3 }), 0, 0.95, 2.75);
  g.userData = { beam, len, tiller };
  return g;
}

// ===================== SOUTH GEORGIA: snow mountains and a glacier; the route runs along +x at z = 0 (gently rising) =====================
export const SG = { h: (x, z) => 0.045 * x + 0.6 * Math.sin(x * 0.05) + 0.3 * Math.sin(x * 0.17 + z * 0.2) + Math.max(0, Math.abs(z) - 10) * (0.35 + 0.25 * Math.sin(x * 0.02 + Math.sign(z))) + Math.max(0, Math.abs(z) - 60) * 0.9 * (0.6 + 0.4 * Math.sin(x * 0.04 + z * 0.03)) };
export function makeGeorgia() {
  const g = new THREE.Group(), R = rng(227);
  g.add(terrain(SG.h, 900, 200, '#f2f5f7', 0, 0, { outline: 0, fog: 1 }));
  // rock outcrops and ridges
  const rk = []; for (let i = 0; i < 320; i++) { const x = (R() - 0.5) * 700, z = (R() < 0.5 ? -1 : 1) * (16 + R() * 300); rk.push(M4(x, SG.h(x, z) - 1, z, 2 + R() * 8, 4 + R() * 16, 2 + R() * 8, R() * 3, (R() - 0.5) * 0.3, (R() - 0.5) * 0.3)); }
  g.add(tinst(G.cyl(0, 1, 1, 5), '#3e4046', rk, null, { outline: 0.8, fog: 1 }));
  // the glacier: a long icy blue tongue in the valley below the route
  const gl = []; for (let i = 0; i < 60; i++) { const x = -300 + i * 10, z = -38 + Math.sin(i * 0.3) * 6; gl.push(M4(x, SG.h(x, z) - 0.6, z, 9, 1.2, 14, 0.2)); }
  g.add(tinst(G.box(1, 1, 1), '#c8dcea', gl, null, { outline: 0.4, fog: 1 }));
  // crevasse lines on the glacier
  const cv = []; for (let i = 0; i < 80; i++) { const x = -300 + R() * 600, z = -44 + R() * 12; cv.push(M4(x, SG.h(x, z) + 0.05, z, 0.25, 0.05, 3 + R() * 3, 0.1)); }
  g.add(tinst(G.box(1, 1, 1), '#4a6a84', cv, null, { outline: 0 }));
  // far peaks
  for (let i = 0; i < 26; i++) { const a = R() * 6.28, d = 360 + R() * 200, h = 120 + R() * 160; put(g, tmesh(G.cyl(0, 1, 1, 6), '#e8eef2', { outline: 1.5, fog: 0.6 }), Math.cos(a) * d, h / 2 - 20, Math.sin(a) * d, 0, R() * 3, 0, 90 + R() * 80, h, 90 + R() * 80); }
  return g;
}

// ===================== THE WHALING STATION (shore, wooden sheds, a tall chimney, oil tanks, a jetty, boats; no names) =====================
// WHISTLE = the steam whistle on the boiler house roof; userData.whistle(k) puffs white steam.
export const WS = { WHISTLE: V(-6, 9.6, -14), h: (x, z) => (z < 8 ? Math.max(0, -z - 30) * 0.5 + 0.05 * Math.sin(x * 0.2) : Math.max(-2, (8 - z) * 0.2)) };
export function makeWhalingStation() {
  const g = new THREE.Group(), R = rng(229);
  g.add(terrain(WS.h, 800, 120, '#d8dcd8', 0, -150, { outline: 0, fog: 1 }));
  const ocean = makeOcean(3000, 120); ocean.position.z = 1500 + 10; g.add(ocean);
  const B = [[-6, -14, 9, 6, 12, '#8a5a3a'], [6, -12, 12, 5, 10, '#6a5a4a'], [-18, -10, 8, 4, 8, '#7a4a3a'], [18, -16, 10, 6, 14, '#8a6a4a'], [0, -26, 14, 7, 10, '#5a4a3a'], [-14, -28, 8, 5, 8, '#6a4a3a']];
  for (const [x, z, w, h, d, c] of B) { put(g, tmesh(gableGeo(w, h, 2.2, d), c, { outline: 1 }), x, 0, z); for (let k = 0; k < 3; k++) put(g, new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.1), glow('#f0d8a0')), x - w / 3 + k * w / 3, h * 0.55, z + d / 2 + 0.02); }
  put(g, tmesh(G.cyl(0.9, 1.1, 22, 12), '#5a3a2e', { outline: 1 }), 10, 11, -22);
  for (const [x, z] of [[-26, -18], [-30, -8], [26, -6]]) put(g, tmesh(G.cyl(4, 4, 6, 18), '#6a6a66', { outline: 0.9 }), x, 3, z);
  // the jetty and two small boats
  put(g, tmesh(G.box(3, 0.3, 26), '#6a4a2e', { outline: 0.6 }), 2, 1.2, 16); for (let z = 4; z < 29; z += 3) for (const sd of [-1, 1]) put(g, tmesh(G.cyl(0.15, 0.15, 3, 6), '#4a3420', { outline: 0.3 }), 2 + sd * 1.3, 0, z);
  for (const x of [-6, 9]) { const b = makeLifeboat({ len: 7, beam: 2.2, people: 0, lantern: false, seed: 60 + x }); b.position.set(x, -0.3, 20); g.add(b); }
  // the whistle pipe and its steam
  put(g, tmesh(G.cyl(0.12, 0.12, 1.4, 8), '#b8a060', { outline: 0.4 }), WS.WHISTLE.x, WS.WHISTLE.y - 0.7, WS.WHISTLE.z);
  const steam = []; for (let i = 0; i < 10; i++) { const s = tmesh(G.sphere(0.5, 10, 8), '#f4f6f6', { outline: 0.3 }); g.add(s); steam.push(s); }
  // smoke from the chimney
  const smoke = []; for (let i = 0; i < 10; i++) { const s = tmesh(G.sphere(1.6 + i * 0.4, 10, 8), '#b8bcc0', { outline: 0 }); s.position.set(10 + i * 1.6, 23 + i * 2.2, -22 - i * 0.6); g.add(s); smoke.push(s); }
  // snow hills behind
  for (let i = 0; i < 12; i++) put(g, tmesh(G.cyl(0, 1, 1, 6), '#eef2f4', { outline: 1.2, fog: 0.6 }), -260 + i * 46, 30, -170 - (i % 3) * 30, 0, i, 0, 60, 120 + (i % 4) * 30, 60);
  g.userData = { ocean, whistle(k, t = 0) { steam.forEach((s, i) => { const q = Math.max(0, k * 10 - i) / 10; s.visible = k > 0.02 && q > 0; s.position.set(WS.WHISTLE.x + i * 0.25, WS.WHISTLE.y + 0.3 + i * 0.45, WS.WHISTLE.z + Math.sin(t * 2 + i) * 0.1); s.scale.setScalar(0.5 + i * 0.25); }); } };
  g.userData.whistle(0);
  return g;
}

// ===================== THE DEEP: the sea floor three kilometres down, dark blue, marine snow; the wreck at the origin =====================
export function makeDeep() {
  const g = new THREE.Group(), R = rng(231);
  g.add(terrain((x, z) => -3.2 + 0.4 * Math.sin(x * 0.07) * Math.cos(z * 0.05) + 0.2 * Math.sin(x * 0.3 + z * 0.2), 600, 120, '#3a4a50', 0, 0, { outline: 0, fog: 1 }));
  const rk = []; for (let i = 0; i < 200; i++) { const x = (R() - 0.5) * 200, z = (R() - 0.5) * 200; if (Math.hypot(x / 6, z / 26) < 1.2) continue; rk.push(M4(x, -3.2, z, 0.3 + R(), 0.2 + R() * 0.5, 0.3 + R(), R() * 3)); }
  g.add(tinst(G.sphere(1, 8, 6), '#4a5a5e', rk, null, { outline: 0.4, fog: 1 }));
  const wreck = makeEndurance({ wreck: true }); wreck.position.y = -3.0; wreck.rotation.set(0, 0.3, 0.04); g.add(wreck);
  // marine snow
  const ps = new Float32Array(2400 * 3); for (let i = 0; i < 2400; i++) { ps[i * 3] = (R() - 0.5) * 120; ps[i * 3 + 1] = -3 + R() * 40; ps[i * 3 + 2] = (R() - 0.5) * 120; }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(ps, 3));
  const snow = new THREE.Points(pg, new THREE.PointsMaterial({ color: '#b8d0d8', size: 0.08, transparent: true, opacity: 0.7, depthWrite: false })); g.add(snow);
  g.userData = { wreck, snow };
  return g;
}
// a small deep-sea robot submersible (yellow frame, two lamps, a light cone); no logos
export function makeSub() {
  const g = new THREE.Group();
  put(g, tmesh(rbox(1.6, 1.0, 2.2, 0.12), '#e8b830', { outline: 0.8 }), 0, 0, 0);
  put(g, tmesh(G.box(1.7, 0.2, 2.3), '#2a2a2e', { outline: 0.4 }), 0, -0.6, 0);
  for (const x of [-0.5, 0.5]) { put(g, tmesh(G.cyl(0.14, 0.14, 0.12, 12), '#2a2a2e', { outline: 0.3 }), x, 0.1, -1.15, Math.PI / 2, 0, 0); put(g, new THREE.Mesh(new THREE.CircleGeometry(0.1, 12), glow('#fff4d0')), x, 0.1, -1.22, 0, Math.PI, 0); }
  const cone = new THREE.Mesh(new THREE.ConeGeometry(4, 16, 24, 1, true), glow('#e8f0e0', 0.1, true)); cone.rotation.x = Math.PI / 2; cone.position.set(0, 0.1, -9.2); g.add(cone);
  for (const sd of [-1, 1]) put(g, tmesh(G.cyl(0.18, 0.18, 0.5, 10), '#2a2a2e', { outline: 0.3 }), sd * 0.95, 0.2, 0.7, Math.PI / 2, 0, 0);
  return g;
}
