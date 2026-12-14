// 3D toon sets for Day 5 (Harrison Okene: tugboat cook, about 60 hours in an air pocket of a capsized tug, 30 m down,
// off Nigeria, May 2013). Owner rules: dense backgrounds, no faces in clouds or skies, no victims shown (only the
// living hero, the divers and the dive crew). Generic vessels drawn in code: no company names or logos.
// Reusable later: tugboat, tanker, oil platform, dive support deck + decompression chamber, sea floor, fish schools,
// marine snow, big toon hands, an upside-down cabin with an air pocket.
import * as THREE from 'three';
import { rng } from './draw.js';
import { part } from './layer.js';
import { tmesh, tinst, G, rbox } from './toon.js';
import { TEX } from './textures.js';
import { put, txt, makeOcean } from './sets_ep3.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const glow = (col, op = 1, add = false) => new THREE.MeshBasicMaterial({ color: col, transparent: op < 1 || add, opacity: op, depthWrite: !(op < 1 || add), blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, fog: false });
const M4 = (x, y, z, sx, sy, sz, ry = 0, rx = 0, rz = 0) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(sx, sy, sz));
// a straight thin strut between two points (for lattices, rails, A-frames)
function strut(parent, a, b, r, col, ol = 0.4) {
  const d = b.clone().sub(a), L = d.length(); const m = tmesh(G.cyl(r, r, L, 6), col, { outline: ol });
  m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); parent.add(m); return m;
}
function rail(parent, x0, z0, x1, z1, y, h = 1.0, col = '#e8e2d2', step = 1.6) {
  const a = V(x0, y, z0), b = V(x1, y, z1), L = a.distanceTo(b), n = Math.max(1, Math.round(L / step));
  strut(parent, V(x0, y + h, z0), V(x1, y + h, z1), 0.035, col, 0.3); strut(parent, V(x0, y + h * 0.5, z0), V(x1, y + h * 0.5, z1), 0.025, col, 0.2);
  for (let i = 0; i <= n; i++) { const p = a.clone().lerp(b, i / n); strut(parent, p, p.clone().add(V(0, h, 0)), 0.03, col, 0.2); }
}
// top-view hull outline (pointed bow toward -z), extruded up; y from 0 (keel) to h
function hullGeo(L, B, h, bowK = 0.32) {
  const s = new THREE.Shape(), b = B / 2, l = L / 2;
  s.moveTo(-b, l); s.lineTo(b, l); s.lineTo(b, -l + L * bowK); s.quadraticCurveTo(b * 0.95, -l + 1, 0, -l); s.quadraticCurveTo(-b * 0.95, -l + 1, -b, -l + L * bowK); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelSize: 0.25, bevelThickness: 0.25, bevelSegments: 2, curveSegments: 16 });
  g.rotateX(-Math.PI / 2); return g; // shape y -> world -z, depth -> world +y
}

// ===================== TUGBOAT (anchor-handling style): orange-red hull, white house forward, long open aft deck =====================
export function makeTug({ ol = 1.2, lights = true } = {}) {
  const g = new THREE.Group(), L = 34, B = 10;
  put(g, tmesh(hullGeo(L, B, 4.2), '#b8402c', { outline: ol }), 0, -2.6, 0);
  put(g, tmesh(hullGeo(L - 0.4, B - 0.4, 0.5), '#1d1f24', { outline: 0 }), 0, -2.75, 0); // boot stripe
  put(g, tmesh(hullGeo(L - 1, B - 1, 0.25), '#6a6f74', { outline: 0.4 }), 0, 1.45, 0); // deck
  // bulwark along the sides + stern roller
  for (const s of [-1, 1]) put(g, tmesh(G.box(0.25, 1.1, L * 0.62), '#b8402c', { outline: 0.6 }), s * (B / 2 - 0.2), 2.2, 4.5);
  put(g, tmesh(G.cyl(0.7, 0.7, B * 0.5, 18), '#c9c6bc', { outline: 0.6 }), 0, 1.9, L / 2 - 0.4, 0, 0, Math.PI / 2);
  // fenders (tyres) along the hull
  for (const s of [-1, 1]) for (let i = 0; i < 7; i++) put(g, tmesh(G.torus(0.45, 0.2), '#1d1f24', { outline: 0.4 }), s * (B / 2 + 0.15), 0.6, -10 + i * 4, 0, Math.PI / 2, 0);
  // superstructure forward: two decks + wheelhouse with dark windows
  const house = new THREE.Group(); house.position.set(0, 1.6, -7); g.add(house);
  put(house, tmesh(rbox(8, 2.8, 9, 0.1), '#eeeae0', { outline: ol }), 0, 1.4, 0);
  put(house, tmesh(rbox(7, 2.6, 7, 0.1), '#eeeae0', { outline: ol }), 0, 4.1, -0.6);
  put(house, tmesh(rbox(7.6, 2.4, 5, 0.1), '#eeeae0', { outline: ol }), 0, 6.6, -1);
  put(house, tmesh(G.box(7.8, 0.25, 5.4), '#3a4048', { outline: 0.4 }), 0, 7.9, -1);
  const winMat = '#1d2a33';
  for (let i = 0; i < 5; i++) put(house, tmesh(G.box(1.1, 1.0, 0.06), winMat, { outline: 0.2 }), -2.8 + i * 1.4, 6.9, -3.52);
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) put(house, tmesh(G.box(0.06, 0.9, 1.0), winMat, { outline: 0.2 }), s * 3.82, 6.9, -2.6 + i * 1.5);
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) put(house, tmesh(G.cyl(0.25, 0.25, 0.06, 14), winMat, { outline: 0.2 }), s * 4.02, 1.6, -3 + i * 2, 0, 0, Math.PI / 2);
  // mast, radar, funnels, winch, crane, liferaft canisters, a rescue boat
  put(house, tmesh(G.cyl(0.12, 0.16, 6, 8), '#e8e2d2', { outline: 0.5 }), 0, 11, -1);
  put(house, tmesh(G.box(2.6, 0.18, 0.3), '#e8e2d2', { outline: 0.4 }), 0, 10.2, -1);
  put(house, tmesh(G.box(2.2, 0.12, 0.35), '#2a2a30', { outline: 0.4 }), 0, 12.6, -1);
  for (const s of [-1, 1]) put(g, tmesh(rbox(1.2, 3.4, 1.6, 0.2), '#eeeae0', { outline: 0.8 }), s * 2.6, 4.6, -1.5);
  for (const s of [-1, 1]) put(g, tmesh(G.cyl(0.45, 0.45, 0.6, 14), '#1d1f24', { outline: 0.3 }), s * 2.6, 6.5, -1.5);
  put(g, tmesh(G.cyl(1.2, 1.2, 5, 20), '#c8322c', { outline: 0.8 }), 0, 2.9, 2.5, 0, 0, Math.PI / 2);
  put(g, tmesh(G.box(6.4, 2.2, 1.4), '#5a6068', { outline: 0.6 }), 0, 2.6, 2.5);
  for (const s of [-1, 1]) put(g, tmesh(G.cyl(0.4, 0.4, 0.9, 12), '#5a6068', { outline: 0.4 }), s * 2.3, 2.1, 10);
  for (const s of [-1, 1]) put(g, tmesh(G.capsule(0.35, 1.0), '#eeeae0', { outline: 0.4 }), s * 4.2, 3.2, -9.5, 0, 0, Math.PI / 2);
  put(g, tmesh(G.capsule(0.9, 3), '#e8762c', { outline: 0.6 }), 3.6, 4.4, -2.2, Math.PI / 2, 0, 0);
  // navigation + deck lights (glow, no fog so they read at night)
  const lit = new THREE.Group(); g.add(lit);
  if (lights) {
    put(lit, new THREE.Mesh(G.sphere(0.22, 10, 8), glow('#fff6d8')), 0, 14.2, -8);
    put(lit, new THREE.Mesh(G.sphere(0.2, 10, 8), glow('#ff3a2a')), -4, 9.6, -9.5);
    put(lit, new THREE.Mesh(G.sphere(0.2, 10, 8), glow('#3aff6a')), 4, 9.6, -9.5);
    for (let i = 0; i < 5; i++) put(lit, new THREE.Mesh(G.box(1.0, 0.9, 0.02), glow('#ffd88a', 0.85)), -2.8 + i * 1.4, 8.5, -10.56);
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) put(lit, new THREE.Mesh(G.circle ? G.circle(0.22) : new THREE.CircleGeometry(0.22, 14), glow('#ffd88a', 0.9)), s * 4.06, 3.2, -10 + i * 2, 0, s * Math.PI / 2, 0);
    for (const z of [0, 6, 12]) put(lit, new THREE.Mesh(G.sphere(0.25, 10, 8), glow('#fff0c0')), 0, 6.5, z - 8 + 8);
  }
  g.userData.len = L; g.userData.beam = B; g.userData.lit = lit;
  return g;
}

// ===================== distant tanker (dark hull, white aft house, deck lights) =====================
export function makeTanker() {
  const g = new THREE.Group(), L = 180, B = 30;
  put(g, tmesh(hullGeo(L, B, 14, 0.12), '#2a2e36', { outline: 3 }), 0, -8, 0);
  put(g, tmesh(hullGeo(L - 2, B - 2, 1.2, 0.12), '#7a2e2a', { outline: 0 }), 0, -8.4, 0);
  put(g, tmesh(G.box(B - 2, 0.4, L - 30), '#6a4a3a', { outline: 1 }), 0, 6.2, -10);
  const house = put(g, tmesh(rbox(26, 18, 14, 0.4), '#eeeae0', { outline: 2 }), 0, 15, L / 2 - 14);
  put(g, tmesh(G.box(8, 12, 6), '#2a2e36', { outline: 1.5 }), 0, 28, L / 2 - 10);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) put(g, new THREE.Mesh(G.box(2.4, 1.4, 0.1), glow('#ffd88a', 0.9)), -9.6 + j * 4.8, 10 + i * 3.6, L / 2 - 21.1);
  for (let z = -80; z < 60; z += 12) put(g, new THREE.Mesh(G.sphere(0.6, 8, 6), glow('#fff0c0')), 0, 8, z);
  for (let z = -70; z < 60; z += 20) put(g, tmesh(G.cyl(0.3, 0.3, 4, 6), '#c9c6bc', { outline: 0.5 }), 0, 8, z);
  g.userData.len = L; g.userData.beam = B; return g;
}

// ===================== oil platform: legs, two decks, derrick, crane, flare boom with a flame, helideck =====================
export function makePlatform({ flare = true } = {}) {
  const g = new THREE.Group(), col = '#e0b23a', steel = '#7a8288';
  for (const [x, z] of [[-18, -18], [18, -18], [-18, 18], [18, 18]]) {
    put(g, tmesh(G.cyl(2.2, 2.6, 60, 14), col, { outline: 1.5 }), x, -10, z);
    strut(g, V(x, 2, z), V(-x * 0.1, 14, z), 0.6, col, 1);
  }
  for (const y of [-4, 6]) { strut(g, V(-18, y, -18), V(18, y, 18), 0.7, col, 1); strut(g, V(18, y, -18), V(-18, y, 18), 0.7, col, 1); }
  put(g, tmesh(G.box(48, 2.4, 44), steel, { outline: 2 }), 0, 20, 0);
  put(g, tmesh(G.box(46, 2.0, 40), '#5a6068', { outline: 1.5 }), 0, 30, 0);
  // modules (containers, tanks, pipes)
  const R = rng(81);
  for (let i = 0; i < 14; i++) put(g, tmesh(rbox(5 + R() * 6, 3 + R() * 4, 4 + R() * 6, 0.2), ['#eeeae0', '#c9c6bc', '#8aa0b0', '#d9682a'][i % 4], { outline: 1 }), -18 + R() * 36, 23 + R() * 2, -16 + R() * 32);
  for (let i = 0; i < 4; i++) put(g, tmesh(G.cyl(2, 2, 8, 16), '#c9c6bc', { outline: 1 }), -14 + i * 4.5, 35, -12, 0, 0, Math.PI / 2);
  // derrick (lattice tower)
  const d = new THREE.Group(); d.position.set(8, 31, 6); g.add(d);
  for (const [x, z] of [[-4, -4], [4, -4], [-4, 4], [4, 4]]) strut(d, V(x, 0, z), V(x * 0.25, 34, z * 0.25), 0.3, '#e8e2d2', 0.6);
  for (let y = 4; y < 34; y += 5) { const k = 1 - y / 34 * 0.75; for (const [a, b] of [[[-4, -4], [4, -4]], [[4, -4], [4, 4]], [[4, 4], [-4, 4]], [[-4, 4], [-4, -4]]]) strut(d, V(a[0] * k, y, a[1] * k), V(b[0] * k, y, b[1] * k), 0.18, '#e8e2d2', 0.4); }
  // crane
  const cr = new THREE.Group(); cr.position.set(-16, 31, 14); g.add(cr);
  put(cr, tmesh(G.cyl(1.2, 1.4, 5, 12), '#d9682a', { outline: 0.8 }), 0, 2.5, 0);
  strut(cr, V(0, 4, 0), V(18, 20, -8), 0.6, '#d9682a', 0.8);
  // helideck (plain circle mark, no text)
  const hd = new THREE.Group(); hd.position.set(-14, 34, -14); g.add(hd);
  put(hd, tmesh(G.cyl(9, 9, 0.6, 8), '#3a4048', { outline: 1 }), 0, 0, 0);
  put(hd, new THREE.Mesh(G.torus(5, 0.35).rotateX(Math.PI / 2), glow('#f5cf5a')), 0, 0.4, 0);
  // flare boom + flame
  const fb = new THREE.Group(); fb.position.set(24, 30, -10); g.add(fb);
  strut(fb, V(0, 0, 0), V(34, 26, -6), 0.8, '#c9c6bc', 0.8);
  const flame = new THREE.Group(); flame.position.set(34, 27, -6); fb.add(flame);
  const fl = [];
  if (flare) for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(G.cyl(0, 1, 1, 8), glow(['#ff7a1a', '#ffb02e', '#ffe27a'][i % 3], 0.9)); flame.add(m); fl.push(m); }
  const halo = new THREE.Mesh(G.sphere(1, 12, 10), glow('#ffb050', 0.22, true)); flame.add(halo);
  // lights all over
  for (let i = 0; i < 40; i++) put(g, new THREE.Mesh(G.sphere(0.35, 6, 5), glow(i % 7 ? '#fff0c0' : '#ff5a3a')), -22 + R() * 44, 21.5 + (i % 3) * 9, -20 + R() * 40);
  g.userData.update = (t) => {
    fl.forEach((m, i) => { const h = 7 + 2.5 * Math.sin(t * 9 + i * 1.7) + 1.5 * Math.sin(t * 15 + i); m.position.set(Math.sin(i * 2.1) * 1.2, h / 2, Math.cos(i * 2.1) * 1.2); m.scale.set(1.6 + i * 0.3, h, 1.6 + i * 0.3); });
    halo.scale.setScalar(8 + Math.sin(t * 7) * 0.6); halo.position.y = 3;
  };
  return g;
}

// ===================== SEA SURFACE (night storm + day): rough ocean, tug, tanker, platform, dive ship =====================
export function makeSeaSet() {
  const g = new THREE.Group();
  const ocean = makeOcean(6000, 240); g.add(ocean);
  const tug = makeTug(); g.add(tug);
  const tanker = makeTanker(); tanker.position.set(-160, 0, -320); tanker.rotation.y = 0.4; g.add(tanker);
  const platform = makePlatform(); platform.position.set(260, 0, -620); platform.rotation.y = -0.3; g.add(platform);
  const platform2 = makePlatform({ flare: false }); platform2.position.set(-700, 0, -1300); platform2.scale.setScalar(0.8); g.add(platform2);
  const dsv = makeDiveShip(); dsv.position.set(30, 0, -10); g.add(dsv);
  // marker buoys for the wreck site (day)
  const buoys = new THREE.Group(); g.add(buoys);
  for (let i = 0; i < 3; i++) { const b = new THREE.Group(); put(b, tmesh(G.sphere(0.8, 14, 10), '#e8762c', { outline: 0.6 }), 0, 0.3, 0); put(b, tmesh(G.cyl(0.08, 0.08, 1.6, 6), '#2a2a30', { outline: 0.3 }), 0, 1.4, 0); b.position.set(-20 + i * 9, 0, 20 + i * 5); buoys.add(b); }
  return { group: g, ocean, tug, tanker, platform, platform2, dsv, buoys };
}

// ===================== DIVE SUPPORT SHIP (exterior, for wides): blue hull, white bridge forward, A-frame + crane aft =====================
export function makeDiveShip() {
  const g = new THREE.Group(), L = 80, B = 18;
  put(g, tmesh(hullGeo(L, B, 8, 0.2), '#2f4f7a', { outline: 2 }), 0, -4.5, 0);
  put(g, tmesh(hullGeo(L - 1, B - 1, 0.4, 0.2), '#6a6f74', { outline: 0.6 }), 0, 3.6, 0);
  put(g, tmesh(rbox(16, 10, 18, 0.3), '#eeeae0', { outline: 1.5 }), 0, 9, -24);
  put(g, tmesh(rbox(14, 4, 10, 0.3), '#eeeae0', { outline: 1.5 }), 0, 16, -26);
  for (let i = 0; i < 6; i++) put(g, tmesh(G.box(1.6, 1.4, 0.08), '#1d2a33', { outline: 0.2 }), -5 + i * 2, 16.5, -31.05);
  put(g, tmesh(G.cyl(0.2, 0.3, 10, 8), '#e8e2d2', { outline: 0.5 }), 0, 23, -25);
  // helideck over the bow
  put(g, tmesh(G.cyl(9, 9, 0.5, 8), '#3a4048', { outline: 1 }), 0, 15, -36);
  // A-frame + crane + chamber containers aft
  for (const s of [-1, 1]) strut(g, V(s * 6, 4, 34), V(s * 3, 16, 39), 0.5, '#e8762c', 0.8);
  strut(g, V(-3, 16, 39), V(3, 16, 39), 0.5, '#e8762c', 0.8);
  put(g, tmesh(G.cyl(1, 1.2, 4, 10), '#e8762c', { outline: 0.6 }), 6, 6, 18);
  strut(g, V(6, 8, 18), V(-4, 20, 30), 0.45, '#e8762c', 0.6);
  for (let i = 0; i < 3; i++) put(g, tmesh(rbox(6, 3, 2.6, 0.1), ['#eeeae0', '#e0b23a', '#8aa0b0'][i], { outline: 0.6 }), -5, 5.5, 4 + i * 4);
  put(g, tmesh(G.cyl(1.2, 1.2, 6, 18), '#e0b23a', { outline: 0.8 }), 4, 5.4, 8, Math.PI / 2, 0, 0);
  g.userData.len = L; g.userData.beam = B; return g;
}

// ===================== TUG BATHROOM (+ corridor) : the room he was in when it flipped =====================
export function makeBathroom() {
  const g = new THREE.Group(); // pivot at the room centre so the capsize roll turns around it
  const room = new THREE.Group(); room.position.set(0, -1.15, 0); g.add(room);
  const tiles = (c, x0, y0, x1, y1) => TEX.checkerTiles(c, x0, y0, x1, y1, { a: '#e6eef0', b: '#cfdde2', size: 0.15 });
  const floor = part(-1.2, -1.3, 1.2, 1.3, 120, (c) => TEX.checkerTiles(c, -1.2, -1.3, 1.2, 1.3, { a: '#7a8a90', b: '#5e6c72', size: 0.2 }), { fog: 0.2 }); floor.rotation.x = -Math.PI / 2; room.add(floor);
  const back = part(-1.2, 0, 1.2, 2.3, 110, (c) => { tiles(c, -1.2, 0, 1.2, 2.3); }, { fog: 0.2 }); back.position.set(0, 1.15, -1.3); room.add(back);
  const left = part(-1.3, 0, 1.3, 2.3, 110, (c) => { tiles(c, -1.3, 0, 1.3, 2.3); c.fillStyle = '#3a4a50'; c.beginPath(); c.arc(0.2, 1.6, 0.2, 0, 7); c.fill(); c.strokeStyle = '#c9c6bc'; c.lineWidth = 0.05; c.stroke(); }, { fog: 0.2 }); left.rotation.y = Math.PI / 2; left.position.set(-1.2, 1.15, 0); room.add(left);
  const right = part(-1.3, 0, 1.3, 2.3, 110, (c) => { tiles(c, -1.3, 0, 1.3, 2.3); c.fillStyle = '#8a9298'; c.fillRect(-0.7, 0, 0.8, 2.0); c.strokeStyle = '#5a6268'; c.lineWidth = 0.03; c.strokeRect(-0.65, 0.05, 0.7, 1.9); c.fillStyle = '#c9c6bc'; c.fillRect(-0.0, 0.95, 0.04, 0.16); }, { fog: 0.2 }); right.rotation.y = -Math.PI / 2; right.position.set(1.2, 1.15, 0); room.add(right);
  const front = part(-1.2, 0, 1.2, 2.3, 60, (c) => tiles(c, -1.2, 0, 1.2, 2.3), { fog: 0.2 }); front.rotation.y = Math.PI; front.position.set(0, 1.15, 1.3); room.add(front);
  const ceil = part(-1.2, -1.3, 1.2, 1.3, 30, (c) => { c.fillStyle = '#d8dcd8'; c.fillRect(-1.2, -1.3, 2.4, 2.6); }, { fog: 0.2 }); ceil.rotation.x = Math.PI / 2; ceil.position.y = 2.3; room.add(ceil);
  // fittings: steel toilet, sink + mirror, pipes, towel, ceiling lamp, handrail, soap, a calendar
  const wc = new THREE.Group(); wc.position.set(-0.6, 0, -0.95); room.add(wc);
  put(wc, tmesh(G.cyl(0.2, 0.16, 0.42, 16), '#c9ccd0', { outline: 0.5 }), 0, 0.21, 0.1);
  put(wc, tmesh(G.torus(0.19, 0.04).rotateX(Math.PI / 2), '#e8e8e4', { outline: 0.3 }), 0, 0.44, 0.12);
  put(wc, tmesh(rbox(0.42, 0.45, 0.2, 0.03), '#c9ccd0', { outline: 0.5 }), 0, 0.65, -0.15);
  const sink = new THREE.Group(); sink.position.set(0.55, 0, -1.1); room.add(sink);
  put(sink, tmesh(rbox(0.6, 0.14, 0.4, 0.04), '#e8e8e4', { outline: 0.5 }), 0, 0.85, 0.05);
  put(sink, tmesh(G.cyl(0.05, 0.07, 0.8, 10), '#c9ccd0', { outline: 0.3 }), 0, 0.4, 0);
  put(sink, tmesh(G.cyl(0.015, 0.015, 0.18, 6), '#c9ccd0', { outline: 0.2 }), 0, 0.98, -0.1, 0.6, 0, 0);
  put(sink, tmesh(G.box(0.55, 0.7, 0.03), '#9fc6d6', { outline: 0.5 }), 0, 1.45, -0.17);
  for (const x of [-1.1, 1.1]) put(room, tmesh(G.cyl(0.04, 0.04, 2.3, 8), '#8a8a84', { outline: 0.3 }), x, 1.15, -1.22);
  put(room, tmesh(G.cyl(0.03, 0.03, 2.4, 8), '#8a8a84', { outline: 0.3 }), 0, 2.15, -1.22, 0, 0, Math.PI / 2);
  put(room, tmesh(G.capsule(0.06, 0.4), '#c8322c', { outline: 0.3 }), 1.15, 1.3, 0.4, Math.PI / 2, 0, 0);
  put(room, tmesh(G.cyl(0.02, 0.02, 0.6, 6), '#c9ccd0', { outline: 0.2 }), -1.15, 1.0, -0.2, Math.PI / 2, 0, 0);
  const lamp = put(room, new THREE.Mesh(G.cyl(0.18, 0.18, 0.06, 16), glow('#fff2d0')), 0, 2.27, 0);
  // loose things that fly when the boat flips
  const loose = new THREE.Group(); room.add(loose);
  put(loose, tmesh(G.cyl(0.06, 0.06, 0.1, 10), '#f4efe6', { outline: 0.3 }), 0.4, 0.97, -1.0);
  put(loose, tmesh(rbox(0.12, 0.05, 0.08, 0.02), '#5ab0d6', { outline: 0.2 }), 0.7, 0.95, -0.95);
  put(loose, tmesh(G.box(0.3, 0.5, 0.06), '#e8762c', { outline: 0.3 }), -0.2, 1.2, 1.1);
  // water that rushes in (a rising sheet with foam) + bubbles
  const water = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.6, 20, 20), new THREE.MeshBasicMaterial({ color: '#1d5a6a', transparent: true, opacity: 0.82, side: THREE.DoubleSide, fog: false }));
  water.rotation.x = -Math.PI / 2; room.add(water); water.visible = false;
  const foam = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.6), new THREE.MeshBasicMaterial({ color: '#cfeef0', transparent: true, opacity: 0.35, side: THREE.DoubleSide, fog: false }));
  foam.rotation.x = -Math.PI / 2; room.add(foam); foam.visible = false;
  return { group: g, room, lamp, loose, water, foam, door: right };
}

// ===================== THE AIR POCKET: a small officer's cabin turned upside down, water up to his chest =====================
// Built the right way up inside `inv`, then inv is turned over (rotation.z = PI). World y=0 is the old ceiling (now the
// bottom), the old floor is overhead at y = 2.4. The water surface sits at y = WATER, leaving an air gap of about 1.2 m.
export const POCKET_WATER = 1.2;
export function makePocket() {
  const g = new THREE.Group(), R = rng(55);
  const inv = new THREE.Group(); inv.position.set(0, 2.4, 0); inv.rotation.z = Math.PI; g.add(inv); // upright room, flipped
  const wall = (c, x0, x1) => { c.fillStyle = '#c9c2b0'; c.fillRect(x0, 0, x1 - x0, 2.4); c.fillStyle = '#9a8f78'; c.fillRect(x0, 0, x1 - x0, 0.12); c.strokeStyle = 'rgba(80,70,60,0.35)'; c.lineWidth = 0.015; for (let x = x0; x < x1; x += 0.6) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 2.4); c.stroke(); } };
  const floor = part(-1.8, -1.6, 1.8, 1.6, 70, (c) => { TEX.woodFloor(c, -1.8, -1.6, 1.8, 1.6, { tone: 'grey', plank: 0.14 }); }, { fog: 0.4 }); floor.rotation.x = -Math.PI / 2; inv.add(floor);
  const back = part(-1.8, 0, 1.8, 2.4, 70, (c) => { wall(c, -1.8, 1.8); c.fillStyle = '#efe6cf'; c.fillRect(0.3, 1.2, 0.5, 0.65); c.fillStyle = '#c8322c'; c.fillRect(0.3, 1.75, 0.5, 0.1); c.fillStyle = '#5e6c72'; for (let i = 0; i < 4; i++) c.fillRect(0.36, 1.3 + i * 0.1, 0.38, 0.02); }, { fog: 0.4 }); back.position.set(0, 1.2, -1.6); inv.add(back);
  const left = part(-1.6, 0, 1.6, 2.4, 70, (c) => { wall(c, -1.6, 1.6); c.fillStyle = '#2a3a44'; c.beginPath(); c.arc(-0.2, 1.5, 0.22, 0, 7); c.fill(); c.strokeStyle = '#b8b2a0'; c.lineWidth = 0.06; c.stroke(); }, { fog: 0.4 }); left.rotation.y = Math.PI / 2; left.position.set(-1.8, 1.2, 0); inv.add(left);
  const right = part(-1.6, 0, 1.6, 2.4, 70, (c) => { wall(c, -1.6, 1.6); c.fillStyle = '#8a8f94'; c.fillRect(-0.9, 0, 0.8, 2.0); c.strokeStyle = '#6a6f74'; c.lineWidth = 0.03; c.strokeRect(-0.86, 0.04, 0.72, 1.9); }, { fog: 0.4 }); right.rotation.y = -Math.PI / 2; right.position.set(1.8, 1.2, 0); inv.add(right);
  const front = part(-1.8, 0, 1.8, 2.4, 40, (c) => wall(c, -1.8, 1.8), { fog: 0.4 }); front.rotation.y = Math.PI; front.position.set(0, 1.2, 1.6); inv.add(front);
  const ceil = part(-1.8, -1.6, 1.8, 1.6, 30, (c) => { c.fillStyle = '#d8d4c8'; c.fillRect(-1.8, -1.6, 3.6, 3.2); c.fillStyle = '#b8b2a0'; for (let x = -1.8; x < 1.8; x += 0.6) c.fillRect(x, -1.6, 0.03, 3.2); }, { fog: 0.4 }); ceil.rotation.x = Math.PI / 2; ceil.position.y = 2.4; inv.add(ceil);
  // bolted furniture (now hanging overhead): bunk, desk + shelf, locker, chair (bolted), lamp, pipes
  put(inv, tmesh(rbox(0.9, 0.45, 2.0, 0.04), '#6a5a48', { outline: 0.6 }), -1.3, 0.25, -0.4);
  put(inv, tmesh(rbox(0.85, 0.16, 1.9, 0.06), '#5a7a9a', { outline: 0.5 }), -1.3, 0.55, -0.4);
  put(inv, tmesh(rbox(0.4, 0.12, 0.3, 0.05), '#e8e2d2', { outline: 0.4 }), -1.3, 0.68, -1.2);
  put(inv, tmesh(rbox(1.2, 0.06, 0.6, 0.02), '#7a6a54', { outline: 0.5 }), 0.9, 0.78, -1.25);
  for (const x of [0.4, 1.4]) put(inv, tmesh(G.box(0.06, 0.76, 0.55), '#6a5a48', { outline: 0.4 }), x, 0.38, -1.25);
  put(inv, tmesh(G.box(1.2, 0.04, 0.25), '#7a6a54', { outline: 0.4 }), 0.9, 1.7, -1.45);
  ['#3a5a8a', '#c8322c', '#e0b23a', '#3a6a4a'].forEach((c, i) => put(inv, tmesh(G.box(0.07, 0.25, 0.18), c, { outline: 0.2 }), 0.45 + i * 0.1, 1.85, -1.45));
  put(inv, tmesh(rbox(0.6, 1.9, 0.5, 0.03), '#8a8f94', { outline: 0.5 }), 1.45, 0.95, 0.9);
  put(inv, tmesh(G.cyl(0.05, 0.05, 3.6, 8), '#8a8a84', { outline: 0.3 }), 0, 2.25, -1.5, 0, 0, Math.PI / 2);
  put(inv, tmesh(G.cyl(0.04, 0.04, 3.0, 8), '#8a8a84', { outline: 0.3 }), -1.7, 2.25, 0, Math.PI / 2, 0, 0);
  put(inv, tmesh(G.cyl(0.16, 0.2, 0.08, 14), '#d8d4c8', { outline: 0.3 }), 0, 2.36, 0);
  // floating debris on the water: a mattress, a cushion, a bottle, papers, a boot
  const debris = new THREE.Group(); g.add(debris);
  const fl = (o, x, z, ry) => { o.userData.b = [x, z, ry, R() * 6]; debris.add(o); return o; };
  fl(tmesh(rbox(0.8, 0.14, 1.6, 0.06), '#5a7a9a', { outline: 0.5 }), -1.1, -0.6, 0.3);
  fl(tmesh(rbox(0.35, 0.1, 0.35, 0.05), '#c8a24a', { outline: 0.3 }), 0.9, -0.9, 0.7);
  fl(tmesh(G.capsule(0.04, 0.16), '#4a8a5a', { outline: 0.2 }), 1.2, 0.6, 1.3);
  fl(tmesh(G.box(0.25, 0.01, 0.32), '#efe6cf', { outline: 0.2 }), 0.6, 0.9, 0.4);
  fl(tmesh(G.box(0.25, 0.01, 0.32), '#efe6cf', { outline: 0.2 }), -0.2, 1.2, -0.5);
  fl(tmesh(rbox(0.14, 0.14, 0.3, 0.05), '#2a2420', { outline: 0.3 }), 1.4, -0.2, 2);
  // the water: dark, glossy surface (no fog so it stays readable in the dark) + soft ripples around him
  const wu = { uTime: { value: 0 }, uLight: { value: 0 }, uLightPos: { value: V(0, 0, 0) } };
  const water = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 3.2, 40, 40), new THREE.ShaderMaterial({
    uniforms: wu, transparent: true,
    vertexShader: `uniform float uTime; varying vec3 vW; void main(){ vec3 p = position; p.z += 0.012*sin(p.x*7.0+uTime*1.3)+0.01*sin(p.y*9.0-uTime*1.1); vec4 w = modelMatrix*vec4(p,1.0); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `uniform float uTime, uLight; uniform vec3 uLightPos; varying vec3 vW;
      void main(){ float r = length(vW.xz); float ring = 0.5+0.5*sin(r*18.0 - uTime*2.0); ring *= exp(-r*1.2);
        float s = 0.5+0.5*sin(vW.x*9.0+uTime*0.9)*sin(vW.z*11.0-uTime*0.7);
        vec3 col = mix(vec3(0.03,0.12,0.15), vec3(0.10,0.30,0.34), s*0.5 + ring*0.4);
        float L = uLight * exp(-length(vW.xz - uLightPos.xz)*0.7);
        col += vec3(0.9,0.85,0.7) * L * (0.4 + 0.6*s);
        gl_FragColor = vec4(col, 0.9); }`,
  }));
  water.material.side = THREE.DoubleSide; water.rotation.x = -Math.PI / 2; water.position.y = POCKET_WATER; g.add(water);
  // a few bubbles rising to the surface
  const bubbles = new THREE.Group(); g.add(bubbles);
  for (let i = 0; i < 18; i++) { const b = new THREE.Mesh(G.sphere(0.012 + R() * 0.02, 8, 6), glow('#bfe6f0', 0.7)); b.userData.b = [(R() - 0.5) * 3, (R() - 0.5) * 2.6, R() * 6]; bubbles.add(b); }
  g.userData.update = (t) => {
    wu.uTime.value = t;
    debris.children.forEach((o) => { const [x, z, ry, ph] = o.userData.b; o.position.set(x + Math.sin(t * 0.3 + ph) * 0.05, POCKET_WATER + 0.03 + Math.sin(t * 1.1 + ph) * 0.015, z); o.rotation.set(Math.sin(t * 0.8 + ph) * 0.05, ry + Math.sin(t * 0.2 + ph) * 0.1, 0); });
    bubbles.children.forEach((b, i) => { const [x, z, ph] = b.userData.b; const u = (t * 0.25 + ph) % 1; b.position.set(x, u * POCKET_WATER, z); b.visible = u < 0.98; });
  };
  return { group: g, water, wu, debris };
}

// ===================== SEA FLOOR 30 m down: sand, rocks, weed, fish schools, marine snow, light shafts, the wreck =====================
export const Hb = (x, z) => 0.6 * Math.sin(x * 0.07) * Math.cos(z * 0.05) + 0.3 * Math.sin(x * 0.21 + z * 0.13) + Math.max(0, Math.hypot(x, z) - 60) * 0.06;
export function makeSeabed() {
  const g = new THREE.Group(), R = rng(71);
  const geo = new THREE.PlaneGeometry(400, 400, 160, 160); geo.rotateX(-Math.PI / 2);
  const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, Hb(p.getX(i), p.getZ(i)));
  geo.computeVertexNormals(); put(g, tmesh(geo, '#b8a87a', { outline: 0 }), 0, 0, 0);
  // sand ripples (dark stripes)
  const rip = []; for (let i = 0; i < 220; i++) { const x = (R() - 0.5) * 120, z = (R() - 0.5) * 120; rip.push(M4(x, Hb(x, z) + 0.03, z, 1.5 + R() * 2, 0.04, 0.12, R() * 0.4)); }
  g.add(tinst(G.box(1, 1, 1), '#9a8a60', rip, null, { outline: 0 }));
  // rocks + weed + sponges + starfish
  const rocks = []; for (let i = 0; i < 160; i++) { const x = (R() - 0.5) * 140, z = (R() - 0.5) * 140; if (Math.abs(x) < 9 && Math.abs(z) < 22) continue; const s = 0.3 + R() * 1.6; rocks.push(M4(x, Hb(x, z), z, s, s * 0.6, s, R() * 6)); }
  g.add(tinst(G.sphere(1, 9, 7), '#6a6a5e', rocks, null, { outline: 1 }));
  const weed = [], wcol = []; for (let i = 0; i < 380; i++) { const x = (R() - 0.5) * 140, z = (R() - 0.5) * 140; if (Math.abs(x) < 8 && Math.abs(z) < 20) continue; const h = 0.6 + R() * 2.2; weed.push(M4(x, Hb(x, z) + h / 2, z, 0.06, h, 0.06, 0, (R() - 0.5) * 0.4, (R() - 0.5) * 0.4)); wcol.push(new THREE.Color(['#4a7a4a', '#6a8a3a', '#3a6a5a'][i % 3])); }
  const weedM = tinst(G.capsule(1, 1), '#4a7a4a', weed, wcol, { outline: 0.4 }); g.add(weedM);
  const spong = [], scol = []; for (let i = 0; i < 90; i++) { const x = (R() - 0.5) * 100, z = (R() - 0.5) * 100; if (Math.abs(x) < 8 && Math.abs(z) < 20) continue; const s = 0.2 + R() * 0.5; spong.push(M4(x, Hb(x, z) + s * 0.6, z, s, s * 1.4, s)); scol.push(new THREE.Color(['#d9682a', '#c8506a', '#e0b23a', '#8a5aa0'][i % 4])); }
  g.add(tinst(G.cyl(0.6, 1, 1, 8), '#d9682a', spong, scol, { outline: 0.5 }));
  // the wreck: the tug lying upside down, half in the sand, with a slight list
  const wreck = makeTug({ lights: false, ol: 1.4 }); wreck.rotation.set(0, 0.5, Math.PI - 0.12); wreck.position.set(0, 3.4, 0); g.add(wreck);
  // a down-line from the surface with a weight, for the divers
  const line = new THREE.Group(); line.position.set(6, 0, 9); g.add(line);
  put(line, tmesh(G.cyl(0.03, 0.03, 40, 5), '#e8e2d2', { outline: 0.2 }), 0, 20, 0);
  put(line, tmesh(G.box(0.6, 0.4, 0.6), '#3a3a40', { outline: 0.4 }), 0, Hb(6, 9) + 0.2, 0);
  // fish schools (instanced, swim in loops) + a few big fish
  const school = []; const N = 140; const fishGeo = G.cone ? G.cone(0.08, 0.3) : new THREE.ConeGeometry(0.08, 0.3, 6); fishGeo.rotateX(Math.PI / 2);
  const fishM = new THREE.InstancedMesh(fishGeo, new THREE.MeshBasicMaterial({ color: '#c8d6dc', fog: true }), N); fishM.frustumCulled = false; g.add(fishM);
  for (let i = 0; i < N; i++) school.push([R() * 6.28, 6 + R() * 6, 4 + R() * 9, (R() - 0.5) * 3, (R() - 0.5) * 3, i < 70 ? 0 : 1]);
  // marine snow (drifting specks) + light shafts from above
  const snN = 900, snPos = new Float32Array(snN * 3), snB = []; for (let i = 0; i < snN; i++) snB.push([(R() - 0.5) * 60, R() * 30, (R() - 0.5) * 60, R()]);
  const snGeo = new THREE.BufferGeometry(); snGeo.setAttribute('position', new THREE.BufferAttribute(snPos, 3));
  const snow = new THREE.Points(snGeo, new THREE.PointsMaterial({ color: '#cfe6ea', size: 0.06, transparent: true, opacity: 0.7, fog: true })); snow.frustumCulled = false; g.add(snow);
  const shafts = new THREE.Group(); g.add(shafts);
  for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 3, 60, 10, 1, true), new THREE.MeshBasicMaterial({ color: '#cfeef4', transparent: true, opacity: 0.05, depthWrite: false, side: THREE.DoubleSide, fog: false })); m.position.set(-30 + i * 5 + R() * 3, 30, -20 + R() * 30); m.rotation.z = 0.2; shafts.add(m); }
  const surface = new THREE.Mesh(new THREE.PlaneGeometry(800, 800), new THREE.MeshBasicMaterial({ color: '#6ab4c4', side: THREE.DoubleSide, fog: false })); surface.rotation.x = Math.PI / 2; surface.position.y = 32; g.add(surface);
  // bubbles streaming out of the wreck as it settles
  const bub = new THREE.Group(); g.add(bub);
  for (let i = 0; i < 70; i++) { const b = new THREE.Mesh(G.sphere(0.05 + R() * 0.15, 8, 6), glow('#dff4f8', 0.75)); b.userData.b = [(R() - 0.5) * 8, (R() - 0.5) * 20, R(), 0.6 + R()]; bub.add(b); }
  const dm = new THREE.Object3D();
  g.userData.update = (t, cam) => {
    for (let i = 0; i < N; i++) { const [ph, r, y, cx, cz, grp] = school[i]; const a = ph + t * (grp ? 0.18 : 0.25) * (grp ? -1 : 1); const ox = grp ? 18 : -14, oz = grp ? -12 : 10;
      dm.position.set(ox + cx + Math.cos(a) * r, y + Math.sin(t * 0.7 + ph) * 0.4, oz + cz + Math.sin(a) * r); dm.lookAt(ox + cx + Math.cos(a + 0.1 * (grp ? -1 : 1)) * r, dm.position.y, oz + cz + Math.sin(a + 0.1 * (grp ? -1 : 1)) * r); dm.updateMatrix(); fishM.setMatrixAt(i, dm.matrix); }
    fishM.instanceMatrix.needsUpdate = true;
    const c = cam || V(0, 0, 0);
    for (let i = 0; i < snN; i++) { const [x, y, z, s] = snB[i]; snPos[i * 3] = c.x + ((x + Math.sin(t * 0.3 + s * 6) * 0.5 + 90) % 60) - 30; snPos[i * 3 + 1] = ((y - t * 0.15 * (0.5 + s)) % 30 + 30) % 30; snPos[i * 3 + 2] = c.z + ((z + 90) % 60) - 30; }
    snGeo.attributes.position.needsUpdate = true;
  };
  g.userData.bubbles = (t, k, x = 0, z = 0) => { bub.visible = k > 0.01; bub.children.forEach((b) => { const [bx, bz, ph, v] = b.userData.b; const u = (t * 0.12 * v + ph) % 1; b.position.set(x + bx + Math.sin(t * 2 + ph * 9) * 0.2, 2 + u * 30, z + bz); b.scale.setScalar(k * (0.6 + u)); }); };
  return { group: g, wreck, surface, shafts, bub, line };
}

// ===================== DIVE SHIP DECK: decompression chamber, dive control, umbilicals, helmets, gas quads, crane =====================
export function makeDiveDeck() {
  const g = new THREE.Group(), R = rng(91);
  const deck = part(-14, -12, 14, 12, 40, (c) => TEX.metal ? TEX.metal(c, -14, -12, 14, 12, {}) : (c.fillStyle = '#7a8288', c.fillRect(-14, -12, 28, 24)), { fog: 0.3 }); deck.rotation.x = -Math.PI / 2; g.add(deck);
  put(g, tmesh(G.box(28, 0.6, 24), '#5a6068', { outline: 0.6 }), 0, -0.31, 0);
  // painted walkway lines
  for (const x of [-5.5, 5.5]) put(g, new THREE.Mesh(G.box(0.15, 0.01, 22), glow('#f5cf5a')), x, 0.02, 0);
  // the decompression chamber: a long yellow cylinder with domed ends, portholes, hatch, gauges, pipes
  const ch = new THREE.Group(); ch.position.set(-2, 1.35, -3); g.add(ch);
  put(ch, tmesh(G.cyl(1.15, 1.15, 5, 28), '#e0b23a', { outline: 1.1 }), 0, 0, 0, 0, 0, Math.PI / 2);
  for (const s of [-1, 1]) put(ch, tmesh(G.sphere(1.15, 28, 18), '#e0b23a', { outline: 1.1 }), s * 2.5, 0, 0, 0, 0, 0, 0.45, 1, 1);
  for (const x of [-1.5, 0, 1.5]) { put(ch, tmesh(G.cyl(0.24, 0.24, 0.12, 18), '#5a6068', { outline: 0.4 }), x, 0.25, 1.1, Math.PI / 2, 0, 0); put(ch, new THREE.Mesh(G.cyl(0.17, 0.17, 0.02, 18), glow('#ffe8b0', 0.95)), x, 0.25, 1.17, Math.PI / 2, 0, 0); }
  put(ch, tmesh(G.cyl(0.55, 0.55, 0.15, 22), '#c99a2a', { outline: 0.5 }), 3.05, 0, 0, 0, 0, Math.PI / 2);
  for (const x of [-1.8, 1.8]) put(ch, tmesh(G.box(0.3, 1.0, 1.6), '#5a6068', { outline: 0.5 }), x, -1.0, 0);
  const panel = new THREE.Group(); panel.position.set(4.6, 0, 1.2); ch.add(panel);
  put(panel, tmesh(rbox(1.2, 1.6, 0.4, 0.05), '#8aa0b0', { outline: 0.5 }), 0, -0.3, 0);
  for (let i = 0; i < 4; i++) { put(panel, tmesh(G.cyl(0.12, 0.12, 0.05, 16), '#f4efe6', { outline: 0.3 }), -0.3 + (i % 2) * 0.6, 0 - Math.floor(i / 2) * 0.45, 0.21, Math.PI / 2, 0, 0); put(panel, tmesh(G.box(0.02, 0.09, 0.01), '#c8322c', { outline: 0 }), -0.3 + (i % 2) * 0.6, 0.03 - Math.floor(i / 2) * 0.45, 0.25, 0, 0, i); }
  for (let i = 0; i < 3; i++) put(ch, tmesh(G.cyl(0.05, 0.05, 3, 6), ['#3a6a4a', '#d8d6cf', '#c8322c'][i], { outline: 0.2 }), 1 + i * 0.25, 1.3, -0.4, 0, 0, Math.PI / 2);
  // dive control container, gas quads, umbilical coils, helmet rack, crane, liferaft, bollards, rails
  put(g, tmesh(rbox(6, 2.8, 2.5, 0.1), '#eeeae0', { outline: 0.8 }), 6, 1.4, -8);
  for (let i = 0; i < 3; i++) put(g, tmesh(G.box(1.2, 0.8, 0.05), '#1d2a33', { outline: 0.2 }), 4.2 + i * 1.6, 1.8, -6.74);
  for (let q = 0; q < 2; q++) { const qd = new THREE.Group(); qd.position.set(-10 + q * 2.4, 0, -9); g.add(qd); put(qd, tmesh(G.box(2, 0.2, 1.4), '#5a6068', { outline: 0.4 }), 0, 0.1, 0); for (let i = 0; i < 8; i++) put(qd, tmesh(G.capsule(0.16, 1.4), q ? '#3a6a4a' : '#d8d6cf', { outline: 0.3 }), -0.7 + (i % 4) * 0.46, 1.1, -0.3 + Math.floor(i / 4) * 0.6); }
  for (let c = 0; c < 3; c++) { const coil = new THREE.Group(); coil.position.set(7 + c * 2.2, 0, 2); g.add(coil); for (let i = 0; i < 6; i++) put(coil, tmesh(G.torus(0.8, 0.07).rotateX(Math.PI / 2), ['#e8c23a', '#3a5a8a', '#e8c23a'][c], { outline: 0.3 }), 0, 0.08 + i * 0.13, 0); }
  const rack = new THREE.Group(); rack.position.set(9, 0, -3.5); g.add(rack); put(rack, tmesh(G.box(3, 0.08, 0.6), '#5a6068', { outline: 0.4 }), 0, 1.3, 0); for (const x of [-1.4, 1.4]) put(rack, tmesh(G.box(0.08, 1.3, 0.6), '#5a6068', { outline: 0.3 }), x, 0.65, 0);
  for (let i = 0; i < 3; i++) { put(rack, tmesh(G.sphere(0.24, 18, 14), '#e8b83a', { outline: 0.6 }), -0.9 + i * 0.9, 1.6, 0); put(rack, tmesh(G.sphere(0.13, 14, 10), '#1d2a33', { outline: 0.3 }), -0.9 + i * 0.9, 1.6, 0.18, 0, 0, 0, 1, 0.95, 0.55); }
  const crane = new THREE.Group(); crane.position.set(-10, 0, 6); g.add(crane); put(crane, tmesh(G.cyl(0.9, 1.1, 3, 12), '#e8762c', { outline: 0.6 }), 0, 1.5, 0); strut(crane, V(0, 2.8, 0), V(6, 12, 5), 0.35, '#e8762c', 0.6); strut(crane, V(6, 12, 5), V(6, 4, 5), 0.02, '#2a2a30', 0);
  for (const [x, z] of [[-13, -10], [-13, 10], [13, 10]]) put(g, tmesh(G.cyl(0.3, 0.35, 0.6, 10), '#2a2a30', { outline: 0.4 }), x, 0.3, z);
  rail(g, -14, 12, 14, 12, 0, 1.1, '#e8e2d2', 2); rail(g, 14, -12, 14, 12, 0, 1.1, '#e8e2d2', 2); rail(g, -14, -12, -14, 12, 0, 1.1, '#e8e2d2', 2);
  put(g, tmesh(G.capsule(0.5, 1.4), '#eeeae0', { outline: 0.4 }), 12.5, 0.6, 6, 0, 0, Math.PI / 2);
  // the ship's white house behind (fills the background)
  const house = new THREE.Group(); house.position.set(0, 0, -15); g.add(house);
  put(house, tmesh(rbox(26, 9, 6, 0.2), '#eeeae0', { outline: 1.2 }), 0, 4.5, 0);
  put(house, tmesh(rbox(18, 4, 5, 0.2), '#eeeae0', { outline: 1.2 }), 0, 11, -0.5);
  for (let i = 0; i < 8; i++) put(house, tmesh(G.box(1.6, 1.2, 0.06), '#1d2a33', { outline: 0.2 }), -10.5 + i * 3, 6.2, 3.04);
  for (let i = 0; i < 6; i++) put(house, tmesh(G.box(1.8, 1.4, 0.06), '#1d2a33', { outline: 0.2 }), -7.5 + i * 3, 11.4, 2.04);
  put(house, tmesh(G.cyl(0.15, 0.2, 7, 8), '#e8e2d2', { outline: 0.4 }), 0, 16.5, -0.5);
  // the open sea around the deck
  const ocean = makeOcean(4000, 140); ocean.position.y = -2.2; g.add(ocean);
  return { group: g, chamber: ch, ocean, house };
}

// ===================== INSIDE THE DECOMPRESSION CHAMBER =====================
export function makeChamberIn() {
  const g = new THREE.Group();
  const shell = new THREE.CylinderGeometry(1.15, 1.15, 5, 30, 1, true); shell.rotateZ(Math.PI / 2); shell.scale(1, 1, -1); // faces inward
  put(g, tmesh(shell, '#dcd8cc', { outline: 0 }), 0, 1.15, 0);
  for (const s of [-1, 1]) { const cap = new THREE.CircleGeometry(1.15, 30); put(g, tmesh(cap, '#c9c4b4', { outline: 0 }), s * 2.5, 1.15, 0, 0, -s * Math.PI / 2, 0); }
  // ribs, two benches with blue pads, a porthole with warm light outside, an intercom, pipes, a blanket, a water bottle
  for (let x = -2; x <= 2; x += 1) put(g, tmesh(G.torus(1.13, 0.03).rotateY(Math.PI / 2), '#a8a294', { outline: 0 }), x, 1.15, 0);
  for (const z of [-0.62, 0.62]) { put(g, tmesh(rbox(4.4, 0.1, 0.5, 0.03), '#7a8a94', { outline: 0.4 }), 0, 0.5, z); put(g, tmesh(rbox(4.2, 0.1, 0.44, 0.05), '#3a5a8a', { outline: 0.3 }), 0, 0.58, z); }
  put(g, tmesh(G.box(4.8, 0.06, 0.9), '#8a8f94', { outline: 0.3 }), 0, 0.1, 0);
  put(g, tmesh(G.torus(0.3, 0.05), '#5a6068', { outline: 0.3 }), 2.46, 1.35, 0, 0, Math.PI / 2, 0);
  const port = put(g, new THREE.Mesh(new THREE.CircleGeometry(0.28, 24), glow('#ffe4b0')), 2.47, 1.35, 0, 0, -Math.PI / 2, 0);
  put(g, tmesh(rbox(0.2, 0.3, 0.08, 0.02), '#2a2a30', { outline: 0.3 }), -2.3, 1.6, -0.6, 0, Math.PI / 2, 0);
  put(g, tmesh(G.cyl(0.04, 0.04, 4.6, 8), '#b8b2a0', { outline: 0.2 }), 0, 2.15, -0.35, 0, 0, Math.PI / 2);
  put(g, new THREE.Mesh(G.cyl(0.12, 0.12, 0.04, 14), glow('#fff4dc')), 0, 2.26, 0);
  put(g, tmesh(G.capsule(0.04, 0.16), '#5ab0d6', { outline: 0.2 }), -1.4, 0.72, 0.6, 0, 0, Math.PI / 2);
  return { group: g, port };
}

// ===================== big toon hands for the rescue close-up (fingers curl) =====================
export function makeHand(col, { glove = false, scale = 1 } = {}) {
  const g = new THREE.Group(); g.scale.setScalar(scale);
  const palm = put(g, tmesh(rbox(0.1, 0.03, 0.11, 0.014), col, { outline: 0.5 }), 0, 0, 0);
  if (glove) put(g, tmesh(G.cyl(0.06, 0.065, 0.12, 14), col, { outline: 0.5 }), 0, 0, 0.11, Math.PI / 2, 0, 0);
  else put(g, tmesh(G.cyl(0.035, 0.04, 0.12, 12), col, { outline: 0.5 }), 0, 0, 0.11, Math.PI / 2, 0, 0);
  const fingers = [];
  for (let i = 0; i < 4; i++) { const f = new THREE.Group(); f.position.set(-0.036 + i * 0.024, 0, -0.055); g.add(f); const a = put(f, tmesh(G.capsule(0.011, 0.03), col, { outline: 0.4 }), 0, 0, -0.024, Math.PI / 2, 0, 0); const k = new THREE.Group(); k.position.set(0, 0, -0.045); f.add(k); put(k, tmesh(G.capsule(0.01, 0.024), col, { outline: 0.4 }), 0, 0, -0.018, Math.PI / 2, 0, 0); fingers.push([f, k]); }
  const th = new THREE.Group(); th.position.set(0.05, 0, 0.0); g.add(th); put(th, tmesh(G.capsule(0.012, 0.03), col, { outline: 0.4 }), 0.012, 0, -0.02, Math.PI / 2, 0, -0.6);
  g.userData.curl = (k) => { fingers.forEach(([f, kn], i) => { f.rotation.x = -k * (1.1 + i * 0.05); kn.rotation.x = -k * 1.3; }); th.rotation.y = k * 0.9; };
  return g;
}
