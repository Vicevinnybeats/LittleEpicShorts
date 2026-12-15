// 3D toon sets for Day 30 (the Tham Luang cave, Chiang Rai, northern Thailand, June-July 2018: twelve boys of a football
// team and their young coach go in after practice, the rain floods the cave behind them, they wait on a rock in the dark;
// thousands come to help; on day ten two British divers find them; the boys are put to sleep and carried out by divers;
// on day eighteen all thirteen are out; the twist: eleven of the boys became novice monks for nine days to honour Saman).
// Owner rules: Saman Kunan is named with respect and NEVER shown (no diver figure for him, no statue likeness: his line
// plays over the empty cave and its row of air tanks). No logos, no flags, no insignia, no club crest, no faces in the
// water or sky, no needles or medical close-ups, stylised people, dense sets.
// Sets: the cave passage (CV: dry chamber, the low sump that the flood seals, the far slope and the rock ledge), the
// flooded passage under water (SU), the cave mouth in the jungle hill with the bikes and later the rescue camp (OT),
// a temple courtyard for the novices (TM).
import * as THREE from 'three';
import { rng } from './draw.js';
import { tmesh, tinst, G as G0, rbox } from './toon.js';
import { put } from './sets_ep3.js';
import { terrain, forest, makeTruck } from './sets_ep4.js';
import { makeExtra } from './sets_ep2.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const M4 = (x, y, z, sx, sy, sz, ry = 0, rx = 0, rz = 0) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(sx, sy, sz));
const col = (h) => new THREE.Color(h);
const G = { ...G0, ico: (r, d = 1) => new THREE.IcosahedronGeometry(r, d), cone: (r, h, s = 10) => new THREE.ConeGeometry(r, h, s), sphere: (r, ws = 32, hs = 24, ...a) => new THREE.SphereGeometry(r, ws, hs, ...a), cyl: (r0, r1, h, s = 24, ...a) => new THREE.CylinderGeometry(r0, r1, h, s, ...a) };
const glow = (c, op = 1, add = false) => new THREE.MeshBasicMaterial({ color: c, transparent: op < 1 || add, opacity: op, depthWrite: !(op < 1 || add), blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, fog: false });
const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const LIME = '#8a8274', LIME2 = '#7a7064', WET = '#5e584e', MUD = '#6a5240', MUD2 = '#5a4434';

// a lumpy rock
function lumpGeo(seed, r = 0.5, squash = 0.8) {
  const geo = new THREE.IcosahedronGeometry(r, 1), p = geo.attributes.position, R = rng(seed), k = [R() * 6, R() * 6, R() * 6];
  for (let i = 0; i < p.count; i++) { const v = V(p.getX(i), p.getY(i), p.getZ(i)); v.multiplyScalar(1 + 0.22 * Math.sin(v.x * 7 + k[0]) * Math.cos(v.y * 6 + k[1]) + 0.12 * Math.sin(v.z * 9 + k[2])); v.y *= squash; p.setXYZ(i, v.x, v.y, v.z); }
  geo.computeVertexNormals(); return geo;
}
const LUMPS = [0, 1, 2, 3, 4, 5].map((i) => lumpGeo(300 + i));

// a cave shell swept along z with a per-z profile: floor f(z), half width hw(z), wall height wh(z), arch rise ar(z)
function caveShell({ z0, z1, nz, f, hw, wh, ar, amp, seed, n = 7, m = 16 }) {
  const pos = [], idx = []; let np = 0;
  const nse = (x, y, z) => Math.sin(x * 1.7 + seed) * Math.cos(z * 1.3 + y) * 0.5 + Math.sin(y * 2.3 + z * 0.7 + seed) * 0.3 + Math.sin(z * 3.1 + x * 2.2) * 0.2;
  for (let j = 0; j <= nz; j++) {
    const z = z0 + (z1 - z0) * j / nz, F = f(z) - 0.6, W = hw(z), H = wh(z) + 0.6, A = ar(z), P = [];
    for (let i = 0; i <= n; i++) P.push([-W, F + H * i / n]);
    for (let i = 1; i < m; i++) { const a = Math.PI - Math.PI * i / m; P.push([W * Math.cos(a), F + H + A * Math.sin(a)]); }
    for (let i = n; i >= 0; i--) P.push([W, F + H * i / n]);
    np = P.length; const cy = F + H * 0.6;
    for (const [x, y] of P) { const dx = x, dy = y - cy, L = Math.hypot(dx, dy) || 1, d = amp * nse(x, y, z); pos.push(x + dx / L * d, y + dy / L * d, z); }
  }
  for (let j = 0; j < nz; j++) for (let i = 0; i < np - 1; i++) { const a = j * np + i, b = a + 1, c = a + np, d = c + 1; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}

// a flashlight (small torch) with an additive beam cone; userData.beam(len, on)
export function makeTorch(c = '#3a6aa8') {
  const g = new THREE.Group();
  put(g, tmesh(G.cyl(0.022, 0.022, 0.16, 12), c, { outline: 0.4 }), 0, 0, 0, Math.PI / 2, 0, 0);
  put(g, tmesh(G.cyl(0.032, 0.024, 0.05, 14), '#2a2a2e', { outline: 0.4 }), 0, 0, 0.09, Math.PI / 2, 0, 0);
  put(g, new THREE.Mesh(G.cyl(0.026, 0.026, 0.005, 14), glow('#fff6d0')), 0, 0, 0.117, Math.PI / 2, 0, 0);
  const beam = new THREE.Mesh(G.cyl(0.03, 0.55, 1, 20, 1, true), glow('#fff0c0', 0.14, true)); beam.geometry.translate(0, 0.5, 0); beam.rotation.x = Math.PI / 2; beam.position.z = 0.12; g.add(beam);
  const spot = new THREE.Mesh(G.sphere(0.07, 12, 8), glow('#fff2c8', 0.5, true)); spot.position.z = 0.13; g.add(spot);
  g.userData.beam = (len = 4, on = true, op = 0.14) => { beam.visible = on; spot.visible = on; beam.scale.set(1 + len * 0.15, len, 1 + len * 0.15); beam.material.opacity = op; };
  g.userData.beam(4);
  return g;
}

// a plain bicycle (no brand): wheels, frame, seat, handlebar; stands on y 0, faces +z
export function makeBike(c = '#c8342a', seed = 0) {
  const g = new THREE.Group(), o = { outline: 0.5 };
  for (const z of [-0.5, 0.5]) { put(g, tmesh(G.torus(0.31, 0.025), '#1e1e22', o), 0, 0.33, z, 0, Math.PI / 2, 0); put(g, tmesh(G.cyl(0.03, 0.03, 0.06, 10), '#8a8a90', { outline: 0.3 }), 0, 0.33, z, 0, 0, Math.PI / 2); }
  const bar = (a, b, r = 0.022, cc = c) => { const d = b.clone().sub(a), m = tmesh(G.cyl(r, r, d.length(), 8), cc, { outline: 0.4 }); m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); g.add(m); };
  const BB = V(0, 0.3, -0.02), SEAT = V(0, 0.72, -0.18), HEAD = V(0, 0.74, 0.36);
  bar(V(0, 0.33, -0.5), BB); bar(V(0, 0.33, -0.5), SEAT.clone().add(V(0, -0.06, 0))); bar(BB, SEAT); bar(BB, HEAD); bar(SEAT.clone().add(V(0, -0.06, 0)), HEAD); bar(HEAD, V(0, 0.33, 0.5));
  put(g, tmesh(rbox(0.1, 0.04, 0.22, 0.02), '#2a2a2e', o), SEAT.x, SEAT.y + 0.02, SEAT.z);
  put(g, tmesh(G.cyl(0.018, 0.018, 0.5, 8), '#3a3a40', { outline: 0.4 }), HEAD.x, HEAD.y + 0.08, HEAD.z, 0, 0, Math.PI / 2);
  for (const s of [-1, 1]) put(g, tmesh(G.cyl(0.024, 0.024, 0.1, 8), '#1e1e22', { outline: 0.3 }), s * 0.25, HEAD.y + 0.08, HEAD.z, 0, 0, Math.PI / 2);
  put(g, tmesh(G.torus(0.07, 0.012), '#4a4a50', { outline: 0.3 }), 0.04, 0.3, -0.02, 0, Math.PI / 2, 0);
  g.rotation.z = 0.12 * (seed % 2 ? 1 : -1);
  return g;
}

// ===================== THE CAVE PASSAGE (CV) =====================
// Runs along -z (deeper). z > -7: the dry walking chamber (floor 0). z -8..-15: the low sump (floor -1.3, ceiling ~0.55):
// water above y ~0.45 seals the way out. z -16..-26: the far passage (floor -0.5..0), z -26..-33: a mud slope up to the
// rock ledge (floor 1.4) where they wait (CV.LEDGE). The flood level is a flat water plane: userData.flood(level y).
const fCV = (z) => -1.3 * sm(-6.5, -9.5, z) * (1 - sm(-14.5, -17.5, z)) - 0.5 * sm(-14.5, -17.5, z) * (1 - sm(-18, -26, z)) + 1.4 * sm(-25.5, -33, z);
const hwCV = (z) => 3.1 - 0.9 * sm(-7, -10, z) * (1 - sm(-14, -16.5, z)) + 1.9 * sm(-24, -31, z);
const whCV = (z) => 2.4 - 1.25 * sm(-7.5, -10.5, z) * (1 - sm(-13.5, -16, z)) + 1.2 * sm(-25, -31, z);
const arCV = (z) => 1.4 - 0.55 * sm(-7.5, -10.5, z) * (1 - sm(-13.5, -16, z)) + 1.2 * sm(-25, -31, z);
export const CV = {
  f: fCV, hw: hwCV,
  h: (x, z) => fCV(z) + 0.05 * Math.sin(x * 2.1 + z * 1.3) + 0.04 * Math.sin(z * 2.7) + Math.max(0, Math.abs(x) - (hwCV(z) - 0.9)) * 0.7,
  LEDGE: V(0.3, 1.4, -37.5), SLOPE: V(0, 0.3, -27.5), SUMP: V(0, -1.3, -11.5), DRY: V(0, 0, -2), TANKS: V(-1.6, 0, -21),
  W_DRY: -1.05, W_FLOOD: 0.75,
};
export function makeCave30() {
  const g = new THREE.Group(), R = rng(3030), o = { outline: 0.6, fog: 0.5 };
  g.add(tmesh(caveShell({ z0: 8, z1: -46, nz: 150, f: fCV, hw: hwCV, wh: whCV, ar: arCV, amp: 0.32, seed: 3 }), LIME, { outline: 0, side: THREE.DoubleSide, fog: 0.5 }));
  put(g, tmesh(G.box(12, 9, 0.3), LIME2, { outline: 0, fog: 0.5 }), 0, 2, 8); put(g, tmesh(G.box(14, 12, 0.3), LIME2, { outline: 0, fog: 0.5 }), 0, 3, -46);
  // the floor: mud with ripples, rising at the walls
  { const geo = new THREE.PlaneGeometry(14, 56, 70, 220); geo.rotateX(-Math.PI / 2); const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i) - 19; p.setXYZ(i, x, CV.h(x, z), z); } geo.computeVertexNormals(); g.add(tmesh(geo, MUD, { outline: 0, fog: 0.5 })); }
  // wet dark streaks on the walls, lumps, flowstone
  const lumps = [], lc = [];
  for (let i = 0; i < 420; i++) {
    const z = 7 - R() * 52, W = hwCV(z), F = fCV(z), a = R() * Math.PI, side = R() < 0.5 ? -1 : 1, wall = a < 0.5 || a > 2.64;
    const x = wall ? side * (W - 0.05) : W * Math.cos(a) * 0.96, y = wall ? F + 0.1 + R() * whCV(z) : F + whCV(z) + arCV(z) * Math.sin(a) * 0.95;
    const s = 0.18 + R() * 0.45; lumps.push(M4(x, y, z, s * 1.4, s, s * 1.2, R() * 6, R(), R())); lc.push(col([LIME, '#948a7a', '#7e7466', WET, '#a09684'][Math.floor(R() * 5)]));
  }
  g.add(tinst(LUMPS[0], '#ffffff', lumps, lc, { outline: 0.45, fog: 0.5 }));
  // stalactites from the roof + stalagmites on the floor near the walls
  const st = [], sc = [], sg = [], gc = [];
  for (let i = 0; i < 300; i++) {
    const z = 7 - R() * 52, W = hwCV(z), F = fCV(z), x = (R() - 0.5) * 2 * W * 0.85, top = F + whCV(z) + arCV(z) * Math.sqrt(Math.max(0, 1 - (x / W) ** 2)) - 0.05;
    const L = 0.15 + R() * R() * 1.1; st.push(M4(x, top - L / 2, z, 0.05 + L * 0.12, L, 0.05 + L * 0.12, R() * 6, Math.PI)); sc.push(col(['#b8ae9c', '#a89e8c', '#c8bea8'][i % 3]));
  }
  for (let i = 0; i < 120; i++) { const z = 7 - R() * 52, side = R() < 0.5 ? -1 : 1, x = side * (hwCV(z) - 0.4 - R() * 0.6), y = CV.h(x, z), L = 0.15 + R() * 0.7; sg.push(M4(x, y + L / 2 - 0.05, z, 0.08 + L * 0.14, L, 0.08 + L * 0.14, R() * 6)); gc.push(col(['#a89e8c', '#988e7c'][i % 2])); }
  g.add(tinst(G.cone(1, 1, 8), '#ffffff', st, sc, { outline: 0.4, fog: 0.5 }));
  g.add(tinst(G.cone(1, 1, 8), '#ffffff', sg, gc, { outline: 0.4, fog: 0.5 }));
  // boulders on the floor (not on the walking line or the ledge seats)
  const bo = [], bc = [];
  for (let i = 0; i < 140; i++) { const z = 7 - R() * 52, side = R() < 0.5 ? -1 : 1, x = side * (0.9 + R() * (hwCV(z) - 1.0)); if (z < -33 && Math.abs(x) < 3.0) continue; if (z < -24 && z > -33 && Math.abs(x) < 1.6) continue; const s = 0.12 + R() * 0.5; bo.push(M4(x, CV.h(x, z) + s * 0.25, z, s * 1.3, s, s * 1.15, R() * 6)); bc.push(col(['#8a8070', '#7a7062', '#9a9080', '#6a6256'][Math.floor(R() * 4)])); }
  g.add(tinst(LUMPS[2], '#ffffff', bo, bc, { outline: 0.5, fog: 0.5 }));
  // the ledge: a big flat-topped rock shelf at the back (they sit on it) + a smaller step
  put(g, tmesh(lumpGeo(331, 1, 0.35), '#8e8474', o), CV.LEDGE.x, 1.25, CV.LEDGE.z + 0.6, 0, 0.3, 0, 3.6, 1, 2.6);
  put(g, tmesh(lumpGeo(332, 1, 0.4), '#867c6c', o), CV.LEDGE.x - 2.6, 1.3, CV.LEDGE.z - 1.5, 0, 1.2, 0, 1.6, 1, 1.4);
  // footprints in the mud along the walking line + on the slope
  const fp = []; for (let z = 4; z > -36; z -= 0.55) { const s = (Math.round(z / 0.55) % 2) ? 1 : -1, x = 0.12 * s + 0.4 * Math.sin(z * 0.15); if (z < -7 && z > -16) continue; fp.push(M4(x, CV.h(x, z) + 0.012, z, 0.09, 0.01, 0.2, 0.1 * s)); }
  g.add(tinst(G.box(1, 1, 1), MUD2, fp, null, { outline: 0, fog: 0.5 }));
  // the divers' guide line along the right wall (white rope on small pegs), from the sump to the slope
  { const pts = []; for (let z = -6; z >= -29; z -= 1) pts.push(V(hwCV(z) - 0.25, Math.max(fCV(z), -0.6) + 1.05 + 0.08 * Math.sin(z), z)); const line = new THREE.Group(); g.add(line); line.visible = false;
    for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], d = b.clone().sub(a), m = tmesh(G.cyl(0.012, 0.012, d.length(), 6), '#f2efe4', { outline: 0.2, fog: 0.5 }); m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); line.add(m); }
    for (const p of pts) put(line, tmesh(G.cyl(0.02, 0.02, 0.12, 6), '#c8a040', { outline: 0.2, fog: 0.5 }), p.x + 0.05, p.y, p.z, 0, 0, Math.PI / 2);
    g.userData.line = line; }
  // a row of air tanks against the wall in the far passage (the Saman line shows only these and the lamp)
  const tanks = new THREE.Group(); g.add(tanks); tanks.visible = false;
  for (let i = 0; i < 9; i++) { const x = CV.TANKS.x - 0.3 * Math.sin(i), z = CV.TANKS.z + i * 0.42, y = CV.h(x, z); put(tanks, tmesh(G.capsule(0.11, 0.5), i % 3 ? '#e8c23a' : '#d8d6cf', { outline: 0.6, fog: 0.5 }), x, y + 0.36, z, 0, 0, 0.12 * Math.sin(i * 2)); put(tanks, tmesh(G.cyl(0.03, 0.03, 0.1, 8), '#3a3a40', { outline: 0.3, fog: 0.5 }), x - 0.04 * Math.sin(i * 2), y + 0.72, z); }
  const lamp = makeTorch('#e8c23a'); lamp.position.set(CV.TANKS.x + 0.45, CV.h(CV.TANKS.x + 0.45, CV.TANKS.z + 2) + 0.05, CV.TANKS.z + 2); lamp.rotation.set(0.15, Math.PI + 0.5, 0); tanks.add(lamp); lamp.userData.beam(3.2, true, 0.1);
  // the water: a flat plane at the flood level (dark green-grey, see-through) + slow ripple rings
  const wmat = new THREE.MeshBasicMaterial({ color: '#30484a', transparent: true, opacity: 0.84, depthWrite: false, fog: true, side: THREE.DoubleSide });
  const water = new THREE.Mesh(new THREE.PlaneGeometry(14, 54), wmat); water.rotation.x = -Math.PI / 2; water.position.set(0, CV.W_DRY, -19); g.add(water);
  const sheen = new THREE.Mesh(new THREE.PlaneGeometry(14, 54), new THREE.MeshBasicMaterial({ color: '#8ab0b0', transparent: true, opacity: 0.08, depthWrite: false, blending: THREE.AdditiveBlending, fog: true })); sheen.rotation.x = -Math.PI / 2; g.add(sheen);
  const rings = []; for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(G.torus(1, 0.02), new THREE.MeshBasicMaterial({ color: '#b8d0cc', transparent: true, opacity: 0.25, depthWrite: false, fog: true })); m.rotation.x = Math.PI / 2; m.userData.p = [(R() - 0.5) * 3, -8 - R() * 20, R() * 3]; g.add(m); rings.push(m); }
  // drips: small falling drops in the dry chamber and at the ledge
  const drips = []; for (let i = 0; i < 26; i++) { const z = i < 13 ? 4 - R() * 10 : -32 - R() * 10, x = (R() - 0.5) * 4; const m = new THREE.Mesh(G.capsule(0.008, 0.04), glow('#c8dce0', 0.6)); m.userData.p = [x, z, R() * 3, CV.h(x, z), fCV(z) + whCV(z) + arCV(z) * 0.8]; g.add(m); drips.push(m); }
  let W = CV.W_DRY;
  const flood = (y) => { W = y; water.position.y = y; sheen.position.set(0, y + 0.004, -19); };
  const update = (t) => {
    rings.forEach((m) => { const [x, z, ph] = m.userData.p, k = ((t * 0.35 + ph) % 3) / 3; const zz = z, fl = CV.h(x, zz); m.visible = W > fl + 0.05; m.position.set(x, W + 0.006, zz); m.scale.setScalar(0.1 + k * 1.2); m.material.opacity = 0.25 * (1 - k); });
    drips.forEach((m) => { const [x, z, ph, yb, yt] = m.userData.p, k = ((t * 0.7 + ph) % 1.6) / 1.6; m.position.set(x, yt - (yt - Math.max(yb, W)) * k * k, z); m.visible = k < 0.98; });
  };
  flood(CV.W_DRY); update(0);
  g.userData = { ...g.userData, flood, update, tanks, lamp, water };
  return g;
}

// ===================== THE FLOODED PASSAGE UNDER WATER (SU) =====================
// A narrow rock tube along -z, all under water (floor 0, roof ~2.2), the guide line on the right wall at SU.LINE_Y, silt
// in the water and bubbles. The divers swim along it toward +z (the way out) carrying the sleeping boys.
export const SU = { HW: 1.7, LINE_Y: 1.25, h: (x, z) => 0.06 * Math.sin(x * 2 + z) + Math.max(0, Math.abs(x) - 1.0) * 0.6 };
export function makeSump30() {
  const g = new THREE.Group(), R = rng(3031), o = { outline: 0.5, fog: 0.6 };
  g.add(tmesh(caveShell({ z0: 12, z1: -40, nz: 120, f: () => 0, hw: (z) => SU.HW + 0.35 * Math.sin(z * 0.37) - 0.5 * Math.exp(-((z + 8) ** 2) / 6), wh: (z) => 1.4 - 0.35 * Math.exp(-((z + 8) ** 2) / 6), ar: () => 0.8, amp: 0.3, seed: 7 }), '#6e7a74', { outline: 0, side: THREE.DoubleSide, fog: 0.6 }));
  { const geo = new THREE.PlaneGeometry(6, 54, 30, 200); geo.rotateX(-Math.PI / 2); const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i) - 14; p.setXYZ(i, x, SU.h(x, z), z); } geo.computeVertexNormals(); g.add(tmesh(geo, '#5a5a48', { outline: 0, fog: 0.6 })); }
  const rk = [], rc = []; for (let i = 0; i < 260; i++) { const z = 11 - R() * 50, side = R() < 0.5 ? -1 : 1, a = R() * Math.PI, x = side * (1.2 + R() * 0.5) * (a < 1.4 ? 1 : 0.6), y = a < 1.4 ? R() * 1.4 : 1.5 + R() * 0.7; const s = 0.12 + R() * 0.35; rk.push(M4(x, y, z, s * 1.3, s, s * 1.1, R() * 6, R(), R())); rc.push(col(['#6a766e', '#5e6a62', '#7a8478', '#4e5a54'][Math.floor(R() * 4)])); }
  g.add(tinst(LUMPS[3], '#ffffff', rk, rc, { outline: 0.4, fog: 0.6 }));
  // the guide line on pegs along the right wall
  { const pts = []; for (let z = 11; z >= -39; z -= 1.2) pts.push(V(1.25 + 0.12 * Math.sin(z * 0.37), SU.LINE_Y + 0.08 * Math.sin(z * 0.8), z));
    for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], d = b.clone().sub(a), m = tmesh(G.cyl(0.012, 0.012, d.length(), 6), '#f2efe4', { outline: 0.2, fog: 0.6 }); m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); g.add(m); }
    for (const p of pts) put(g, tmesh(G.cyl(0.02, 0.02, 0.14, 6), '#c8a040', { outline: 0.2, fog: 0.6 }), p.x + 0.06, p.y, p.z, 0, 0, Math.PI / 2); }
  // a spare air tank clipped to the line (staged along the way)
  for (const z of [4, -10, -24]) put(g, tmesh(G.capsule(0.1, 0.46), '#e8c23a', { outline: 0.5, fog: 0.6 }), 1.0, 0.26, z, Math.PI / 2, 0, 0.3);
  // silt motes + bubbles (updated in update(t))
  const silt = []; for (let i = 0; i < 200; i++) silt.push([(R() - 0.5) * 3, R() * 2.2, 11 - R() * 50, R() * 6]);
  const sm2 = new THREE.InstancedMesh(G.sphere(0.012, 6, 4), new THREE.MeshBasicMaterial({ color: '#c8d8cc', transparent: true, opacity: 0.55, depthWrite: false }), silt.length); g.add(sm2);
  const bub = []; for (let i = 0; i < 60; i++) bub.push([R(), R() * 6, R()]);
  const bm = new THREE.InstancedMesh(G.sphere(0.02, 8, 6), new THREE.MeshBasicMaterial({ color: '#e8f4f4', transparent: true, opacity: 0.7, depthWrite: false }), bub.length); g.add(bm);
  const mt = new THREE.Matrix4();
  let src = [];
  const update = (t) => {
    silt.forEach(([x, y, z, ph], i) => { mt.makeTranslation(x + 0.1 * Math.sin(t * 0.3 + ph), y + 0.08 * Math.sin(t * 0.4 + ph * 2), z + 0.1 * Math.cos(t * 0.2 + ph)); sm2.setMatrixAt(i, mt); }); sm2.instanceMatrix.needsUpdate = true;
    bub.forEach(([a, ph, r], i) => { const s = src.length ? src[i % src.length] : null; if (!s) { mt.makeScale(0, 0, 0); bm.setMatrixAt(i, mt); return; } const k = ((t * 0.8 + ph) % 1.2) / 1.2; mt.makeTranslation(s.x + (a - 0.5) * 0.15 + 0.05 * Math.sin(t * 5 + ph), Math.min(2.1, s.y + k * 1.6), s.z + (r - 0.5) * 0.15); mt.scale(V(0.6 + r, 0.6 + r, 0.6 + r)); bm.setMatrixAt(i, mt); }); bm.instanceMatrix.needsUpdate = true;
  };
  update(0);
  g.userData = { update, bubbles: (pts) => { src = pts || []; } };
  return g;
}

// ===================== THE CAVE MOUTH IN THE JUNGLE HILL (OT) =====================
// The valley floor around y 0; the hill rises behind (-z) to a limestone cliff with the cave mouth at OT.MOUTH (the
// opening faces +z). The path runs from +z to the mouth. Bikes lean by the mouth (userData.bikes). Rescue camp
// (userData.camp(on)): tents, trucks, pumps and hoses into the cave, floodlights, piles of air tanks, helpers.
// The memorial table with flowers and candles at the mouth (userData.memorial(on)): no statue, no likeness.
export const OT = {
  MOUTH: V(0, 0.4, -9.2), PATH: V(0, 0, 4), BIKES_Z: -5.8, TABLE: V(2.6, 0, -6.6),
  h: (x, z) => 0.05 * Math.sin(x * 0.7) * Math.cos(z * 0.5) + 0.4 * sm(-4, -9, z) + Math.max(0, -z - 9) * 1.6 + Math.max(0, Math.abs(x) - 10) * 0.25 + 0.02 * Math.sin(x * 3 + z * 2),
};
export function makeMouth30() {
  const g = new THREE.Group(), R = rng(3032), o = { outline: 0.8, fog: 0.4 };
  g.add(terrain(OT.h, 160, 120, '#5a7a3c', 0, -20, { outline: 0, fog: 0.4 }));
  // the path (packed brown earth) + puddles
  { const pts = []; for (let z = 40; z > -8; z -= 0.5) pts.push(M4(0.6 * Math.sin(z * 0.08), OT.h(0, z) + 0.02, z, 2.6, 0.02, 0.56, 0.08 * Math.cos(z * 0.08))); g.add(tinst(G.box(1, 1, 1), '#8a6a4a', pts, null, { outline: 0, fog: 0.4 })); }
  const pud = []; for (let i = 0; i < 10; i++) { const z = 10 - R() * 17, x = (R() - 0.5) * 2.4; pud.push(M4(x, OT.h(x, z) + 0.03, z, 0.4 + R() * 0.6, 0.01, 0.3 + R() * 0.4, R() * 3)); }
  const puddles = tinst(G.cyl(1, 1, 1, 16), '#6a8a9a', pud, null, { outline: 0, fog: 0.4 }); g.add(puddles); puddles.visible = false;
  // the cliff: big limestone blocks stacked into a face behind the mouth, moss on top, the dark opening
  const cl = [], cc = [];
  for (let i = 0; i < 160; i++) { const x = (R() - 0.5) * 44, y = R() * 22, z = -10.5 - R() * 4 - y * 0.35; if (Math.abs(x) < 3.6 && y < 5.2) continue; const s = 1.4 + R() * 2.8; cl.push(M4(x, y, z, s * 1.2, s, s, R() * 6, R() * 0.5, R() * 0.5)); cc.push(col(['#9a9484', '#8a8474', '#a8a290', '#7a7466', '#8e8a78'][Math.floor(R() * 5)])); }
  g.add(tinst(LUMPS[1], '#ffffff', cl, cc, { outline: 0.7, fog: 0.4 }));
  // the arch over the opening + the black inside (a recessed dark half-dome) + the floor running in
  for (let i = 0; i <= 12; i++) { const a = Math.PI * i / 12, x = 3.3 * Math.cos(a), y = 0.3 + 4.6 * Math.sin(a); put(g, tmesh(LUMPS[i % 6], ['#8a8474', '#9a9484', '#7a7466'][i % 3], o), x, y, -9.6 - 0.2 * Math.sin(a), R(), R(), R(), 1.6, 1.3, 1.4); }
  put(g, new THREE.Mesh(G.sphere(1, 30, 16, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#0c0a08', side: THREE.BackSide, fog: false })), 0, 0.2, -11.4, -Math.PI / 2, 0, 0, 3.2, 2.8, 4.6);
  put(g, new THREE.Mesh(new THREE.CircleGeometry(1, 30, 0, Math.PI), new THREE.MeshBasicMaterial({ color: '#0e0b08', fog: false })), 0, 0.25, -10.6, 0, 0, 0, 3.1, 4.4, 1);
  // moss and hanging vines over the cliff, ferns at its foot
  const ms = [], mc = []; for (let i = 0; i < 130; i++) { const x = (R() - 0.5) * 46, y = 4 + R() * 20, z = -11 - y * 0.35 + 1.2; ms.push(M4(x, y, z, 0.8 + R() * 1.6, 0.4 + R() * 0.5, 0.8 + R() * 1.2, R() * 6)); mc.push(col(['#4a7a34', '#5a8a3c', '#3e6a2e'][i % 3])); }
  g.add(tinst(G.sphere(1, 10, 7), '#ffffff', ms, mc, { outline: 0.6, fog: 0.4 }));
  const vn = []; for (let i = 0; i < 70; i++) { const x = (R() - 0.5) * 30, y = 6 + R() * 12, L = 1 + R() * 4; if (Math.abs(x) < 3.4 && y - L < 5.4) continue; vn.push(M4(x, y - L / 2, -9.4 - y * 0.35 + 1.6, 0.04, L, 0.04, 0, 0, (R() - 0.5) * 0.1)); }
  g.add(tinst(G.cyl(1, 1, 1, 5), '#3e6a2e', vn, null, { outline: 0.3, fog: 0.4 }));
  const fn = [], fc = []; for (let i = 0; i < 160; i++) { const x = (R() - 0.5) * 40, z = -7.8 - R() * 2 + (Math.abs(x) > 6 ? 4 * R() : 0); if (Math.abs(x) < 3.6 && z > -9) continue; const y = OT.h(x, z), s = 0.4 + R() * 0.8; fn.push(M4(x, y + s * 0.3, z, s, s * 0.7, s, R() * 6)); fc.push(col(['#4e8a3a', '#5e9a44', '#3e7a32', '#6aa04a'][i % 4])); }
  g.add(tinst(G.cone(1, 1, 7), '#ffffff', fn, fc, { outline: 0.5, fog: 0.4 }));
  // jungle: broadleaf trees on the slopes around and on top of the hill, banana-like big leaves near the path
  g.add(forest(OT.h, 90, [-40, 40, -40, -12], null, 3033, { scale: 1.5, pineShare: 0 }));
  g.add(forest(OT.h, 60, [-40, 40, -8, 30], (x, z) => Math.abs(x - 0.6 * Math.sin(z * 0.08)) < 5.5 || (Math.abs(x) < 14 && z < 6 && z > -8), 3034, { scale: 1.2, pineShare: 0 }));
  const lv = [], lc = []; for (let i = 0; i < 90; i++) { const z = 12 - R() * 19, side = R() < 0.5 ? -1 : 1, x = side * (2.4 + R() * 5); if (z < 1.5) continue; const y = OT.h(x, z); for (let k = 0; k < 4; k++) { const a = R() * 6.28; lv.push(M4(x + Math.cos(a) * 0.3, y + 0.5 + R() * 0.6, z + Math.sin(a) * 0.3, 0.22, 0.02, 0.9, a, -0.5, 0)); lc.push(col(['#4e8a3a', '#5e9a44', '#6aa04a'][k % 3])); } }
  g.add(tinst(G.sphere(1, 10, 6), '#ffffff', lv, lc, { outline: 0.4, fog: 0.4 }));
  // a wooden fence rail along the path (plain, no signs)
  for (let z = 6; z > -6; z -= 2) { const x = -2.2; put(g, tmesh(G.box(0.1, 0.9, 0.1), '#7a5a3a', { outline: 0.4, fog: 0.4 }), x, OT.h(x, z) + 0.45, z); }
  put(g, tmesh(G.box(0.08, 0.08, 12), '#8a6a44', { outline: 0.4, fog: 0.4 }), -2.2, 0.82 + OT.h(-2.2, 0), 0, 0.03, 0, 0);
  // the 13 bikes by the mouth (12 boys + the coach), leaning in a loose row
  const bikes = new THREE.Group(); g.add(bikes);
  const bc = ['#c8342a', '#2a6ab0', '#e8b830', '#3a8a4a', '#1e1e22', '#c85a8a', '#e8742a', '#4a4ab0', '#8a8a90', '#2a9aa0', '#a83a2a', '#5a3a8a', '#3a5a3a'];
  for (let i = 0; i < 13; i++) { const x = -5.2 + i * 0.62 + (i > 6 ? 3.6 : 0), z = OT.BIKES_Z + 0.25 * Math.sin(i * 1.7); const b = makeBike(bc[i], i); b.position.set(x, OT.h(x, z), z); b.rotation.y = Math.PI / 2 + 0.15 * Math.sin(i * 2.3); bikes.add(b); }
  // a small heap of bags and boots by the bikes
  for (let i = 0; i < 6; i++) put(bikes, tmesh(rbox(0.36, 0.22, 0.26, 0.06), ['#2a3a5a', '#5a2a2a', '#3a3a3a'][i % 3], { outline: 0.6, fog: 0.4 }), 4.4 + i * 0.3, OT.h(4.4, -6.6) + 0.11, -6.6 + (i % 2) * 0.3, 0, i, 0);
  // ---- the rescue camp ----
  const camp = new THREE.Group(); g.add(camp); camp.visible = false;
  const tent = (x, z, w, d, c, ry = 0) => { const t = new THREE.Group(); put(t, tmesh(rbox(w, 0.12, d, 0.05), c, { outline: 0.7, fog: 0.4 }), 0, 2.4, 0); put(t, tmesh(G.box(w + 0.1, 0.35, 0.05), c, { outline: 0.4, fog: 0.4 }), 0, 2.2, d / 2); for (const sx of [-1, 1]) for (const sz of [-1, 1]) put(t, tmesh(G.cyl(0.04, 0.04, 2.4, 8), '#d8d6cf', { outline: 0.3, fog: 0.4 }), sx * (w / 2 - 0.1), 1.2, sz * (d / 2 - 0.1)); put(t, tmesh(rbox(w * 0.6, 0.06, 0.8, 0.02), '#d8d0bc', { outline: 0.4, fog: 0.4 }), 0, 0.78, 0); put(t, tmesh(G.box(w * 0.55, 0.74, 0.7), '#a89a80', { outline: 0.3, fog: 0.4 }), 0, 0.37, 0); t.position.set(x, OT.h(x, z), z); t.rotation.y = ry; camp.add(t); };
  tent(-7.5, 4, 4, 3, '#2a6ab0'); tent(-8.5, 9, 4.5, 3.2, '#3a7a4a', 0.2); tent(7.5, 5, 4, 3, '#e8e4dc', -0.2); tent(9, 10.5, 4.6, 3.4, '#2a6ab0', -0.3); tent(-12, 14, 5, 3.5, '#e8e4dc', 0.4); tent(13, 15, 4.4, 3, '#3a7a4a', -0.5);
  const tr1 = makeTruck('#5d6e4f', 0.8); tr1.position.set(-6, 0, 17); tr1.rotation.y = 0.4; camp.add(tr1);
  const tr2 = makeTruck('#e8e4dc', 0.8); tr2.position.set(6.5, 0, 19); tr2.rotation.y = -2.6; camp.add(tr2);
  const tr3 = makeTruck('#5d6e4f', 0.8); tr3.position.set(11, 0, 24); tr3.rotation.y = -0.6; camp.add(tr3);
  // pumps (boxy engines on skids) and the thick hoses running out of the cave mouth across the ground
  for (const [x, z] of [[3.6, -2.5], [4.8, -1.2], [-4.6, -2.0]]) { const p = new THREE.Group(); put(p, tmesh(rbox(0.9, 0.6, 0.6, 0.05), '#c84a2a', { outline: 0.6, fog: 0.4 }), 0, 0.42, 0); put(p, tmesh(G.cyl(0.18, 0.18, 0.7, 14), '#3a3a40', { outline: 0.5, fog: 0.4 }), 0, 0.42, 0, 0, 0, Math.PI / 2); put(p, tmesh(G.box(1.1, 0.1, 0.7), '#2a2a2e', { outline: 0.3, fog: 0.4 }), 0, 0.06, 0); p.position.set(x, OT.h(x, z), z); camp.add(p); }
  const hose = (pts, c, r = 0.09) => { for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], d = b.clone().sub(a), m = tmesh(G.cyl(r, r, d.length() + 0.05, 10), c, { outline: 0.4, fog: 0.4 }); m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); camp.add(m); } };
  const hpath = (x0, x1, c, r) => { const pts = []; for (let k = 0; k <= 20; k++) { const z = -11 + k * 1.5, x = x0 + (x1 - x0) * k / 20 + 0.4 * Math.sin(k * 0.9); pts.push(V(x, OT.h(x, z) + r, z)); } hose(pts, c, r); };
  hpath(-1.1, -9, '#e8742a', 0.1); hpath(1.2, 6, '#2a6ab0', 0.09); hpath(0.4, 14, '#e8742a', 0.08);
  // floodlights on tall poles, aimed at the mouth (lit at night)
  const flights = []; for (const [x, z] of [[-5, -1], [5.5, 0.5], [-2.8, 8], [3, 9]]) { const y = OT.h(x, z); put(camp, tmesh(G.cyl(0.06, 0.08, 5, 8), '#8a8a90', { outline: 0.3, fog: 0.4 }), x, y + 2.5, z); const hd = put(camp, tmesh(rbox(0.6, 0.4, 0.25, 0.04), '#2a2a2e', { outline: 0.4, fog: 0.4 }), x, y + 5.1, z, 0.4, Math.atan2(-x, -9 - z), 0); const lens = new THREE.Mesh(G.box(0.5, 0.3, 0.02), glow('#fff4d8')); lens.position.set(0, 0, 0.14); hd.add(lens); const halo = new THREE.Mesh(G.sphere(1.1, 14, 10), glow('#fff0c8', 0.16, true)); halo.position.set(0, 0, 0.2); hd.add(halo); flights.push([lens, halo]); }
  // piles of yellow air tanks, crates of gear
  for (const [x, z, n] of [[-3.2, 1.0, 10], [3.0, 2.4, 8], [-6.2, 6.5, 12]]) for (let i = 0; i < n; i++) put(camp, tmesh(G.capsule(0.1, 0.5), i % 4 ? '#e8c23a' : '#d8d6cf', { outline: 0.5, fog: 0.4 }), x + (i % 4) * 0.24, OT.h(x, z) + 0.11 + Math.floor(i / 4) * 0.2, z, Math.PI / 2, 0, 0);
  for (let i = 0; i < 6; i++) put(camp, tmesh(rbox(0.6, 0.4, 0.45, 0.04), ['#3a4a5a', '#4a5a3a', '#5a4a3a'][i % 3], { outline: 0.5, fog: 0.4 }), 5 + (i % 3) * 0.7, 0.2 + Math.floor(i / 3) * 0.4, 7 + (i % 2) * 0.2);
  // helpers: soldiers in plain olive (no insignia), rescuers in orange, divers in black, people in rain ponchos
  const crowd = [];
  const OL = { coat: '#5a6a44', trousers: '#4a5a3a', hat: '#4a5a3a' };
  const kinds = [OL, { coat: '#e8742a', trousers: '#3a3a40' }, OL, { coat: '#22262c', trousers: '#22262c' }, OL, { coat: '#2a6ab0', trousers: '#3a4048' }];
  const spots = [[-2.1, 1.6], [-2.7, 4.4], [-2.4, 11], [2.3, 2.2], [3.0, 5.2], [2.6, 12.5], [-6.6, 9.5], [7.8, 12], [-9.5, 12.5], [9.5, 8], [-1.8, 15], [1.8, 16.5], [-5, 15.5], [4.8, 15], [0.5, 20], [-7.6, 19], [8, 17.5], [-10.4, 6.5], [11, 4], [-3, 18.5]];
  spots.forEach(([x, z], i) => { const k = kinds[i % kinds.length]; const e = makeExtra(3100 + i, { coat: k.coat, trousers: k.trousers, hat: k.hat || null, hair: '#1a1416' }); e.position.set(x, OT.h(x, z), z); e.rotation.y = Math.atan2(-x, -9 - z) + (R() - 0.5) * 0.8; e.userData.walk(i, 0); camp.add(e); crowd.push(e); });
  // an ambulance (plain white van with an orange stripe, no emblem) near the path
  const amb = makeTruck('#f2f0ea', 0.8); amb.position.set(-3.6, 0, 22); amb.rotation.y = Math.PI + 0.2; camp.add(amb);
  put(amb, tmesh(G.box(2.08, 0.16, 3.6), '#e8742a', { outline: 0.3, fog: 0.4 }), 0, 1.05, -0.4);
  const beacon = new THREE.Mesh(G.sphere(0.45, 12, 8), glow('#ffb060', 0.2, true)); beacon.position.set(0, 2.6, 0.6); amb.add(beacon);
  // ---- the memorial at the mouth: a low table, marigold garlands, white flowers, candles (no statue, no picture) ----
  const memorial = new THREE.Group(); g.add(memorial); memorial.visible = false;
  { const T = OT.TABLE, y = OT.h(T.x, T.z); put(memorial, tmesh(rbox(1.6, 0.08, 0.8, 0.03), '#e8e4dc', { outline: 0.5, fog: 0.4 }), T.x, y + 0.6, T.z); put(memorial, tmesh(G.box(1.62, 0.5, 0.82), '#f2efe6', { outline: 0.4, fog: 0.4 }), T.x, y + 0.32, T.z);
    for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2; put(memorial, tmesh(G.sphere(0.05, 10, 8), i % 2 ? '#e8a02a' : '#e87a1a', { outline: 0.3, fog: 0.4 }), T.x + Math.cos(a) * 0.5, y + 0.7, T.z + Math.sin(a) * 0.22); }
    for (let i = 0; i < 9; i++) { const x = T.x - 0.65 + i * 0.16, z = T.z + 0.25; put(memorial, tmesh(G.cyl(0.025, 0.025, 0.14, 10), '#f6f2e8', { outline: 0.3, fog: 0.4 }), x, y + 0.71, z); const fl = new THREE.Mesh(G.sphere(0.022, 8, 6), glow('#ffd070')); fl.position.set(x, y + 0.81, z); memorial.add(fl); const h = new THREE.Mesh(G.sphere(0.09, 10, 8), glow('#ffb850', 0.25, true)); h.position.copy(fl.position); memorial.add(h); }
    for (let i = 0; i < 14; i++) put(memorial, tmesh(G.sphere(0.07, 10, 8), '#f6f2ea', { outline: 0.3, fog: 0.4 }), T.x - 0.7 + (i % 7) * 0.22, y + 0.68, T.z - 0.2 - Math.floor(i / 7) * 0.12); }
  g.userData = { ...g.userData, bikes, camp, crowd, flights, memorial, puddles, beacon, amb };
  return g;
}

// ===================== THE TEMPLE COURTYARD (TM) =====================
// An open pavilion (sala) on a raised floor at TM.FLOOR_Y: the novices sit in a row on mats facing +z; a white chedi with a
// gold spire behind it, frangipani trees, lotus bowls, candles. Plain: no text, no flags, no images of anyone.
export const TM = { FLOOR_Y: 0.55, ROW_Z: -1.2, h: (x, z) => 0.03 * Math.sin(x * 0.6 + z * 0.4) };
export function makeTemple30() {
  const g = new THREE.Group(), R = rng(3035), o = { outline: 0.8, fog: 0.4 };
  g.add(terrain(TM.h, 140, 60, '#7a8a4a', 0, -10, { outline: 0, fog: 0.4 }));
  // the courtyard: light stone tiles
  const tl = [], tc = []; for (let x = -9; x <= 9; x += 1) for (let z = -6; z <= 9; z += 1) { tl.push(M4(x, 0.02, z, 0.96, 0.04, 0.96)); tc.push(col((x + z) % 2 ? '#e8e0cc' : '#dcd2bc')); }
  g.add(tinst(G.box(1, 1, 1), '#ffffff', tl, tc, { outline: 0.15, fog: 0.4 }));
  // the pavilion: floor, white columns, the two-tier red roof with gold edges
  put(g, tmesh(rbox(10, TM.FLOOR_Y, 6.4, 0.04), '#f2efe6', o), 0, TM.FLOOR_Y / 2, -1.6);
  put(g, tmesh(G.box(10.1, 0.06, 6.5), '#b89a5a', { outline: 0.3, fog: 0.4 }), 0, TM.FLOOR_Y + 0.01, -1.6);
  for (let i = 0; i < 4; i++) put(g, tmesh(G.box(1.2, 0.12, 0.6), '#f2efe6', { outline: 0.4, fog: 0.4 }), 0, 0.07 + i * 0.13, 1.9 + (3 - i) * 0.3 - 0.4);
  for (const x of [-4.6, -2.3, 0, 2.3, 4.6]) for (const z of [-4.5, 1.3]) put(g, tmesh(G.cyl(0.14, 0.16, 3.6, 14), '#f6f2ea', { outline: 0.6, fog: 0.4 }), x, TM.FLOOR_Y + 1.8, z);
  for (const z of [-4.5, 1.3]) put(g, tmesh(G.box(10, 0.3, 0.3), '#c8342a', { outline: 0.5, fog: 0.4 }), 0, TM.FLOOR_Y + 3.6, z);
  const roof = (y, w, d, h, c) => { for (const s of [-1, 1]) { const m = put(g, tmesh(G.box(w, 0.14, d / 2 / Math.cos(Math.atan2(h, d / 2)) + 0.3), c, { outline: 0.7, fog: 0.4 }), 0, y + h / 2, -1.6 + s * d / 4, s * Math.atan2(h, d / 2), 0, 0); m.position.z = -1.6 + s * d / 4; } put(g, tmesh(G.box(w + 0.2, 0.1, 0.12), '#d8a838', { outline: 0.4, fog: 0.4 }), 0, y + h + 0.06, -1.6); for (const s of [-1, 1]) put(g, tmesh(G.box(w + 0.1, 0.08, 0.1), '#d8a838', { outline: 0.3, fog: 0.4 }), 0, y + 0.02, -1.6 + s * (d / 2 + 0.12)); };
  roof(TM.FLOOR_Y + 3.75, 11.2, 7.6, 1.6, '#b8342a'); roof(TM.FLOOR_Y + 5.2, 7.6, 5.2, 1.4, '#c8462a');
  // the gable ends: dark green with gold finials (chofa) curling up at the ridge ends
  for (const x of [-3.8, 3.8, -5.6, 5.6]) { const y = TM.FLOOR_Y + (Math.abs(x) > 4 ? 5.35 : 6.6); put(g, tmesh(G.cone(0.08, 0.7, 8), '#d8a838', { outline: 0.3, fog: 0.4 }), x, y + 0.3, -1.6, 0, 0, -Math.sign(x) * 0.5); }
  // the mats for the novices, lotus bowls and candles on the floor in front of them
  for (let i = 0; i < 11; i++) put(g, tmesh(rbox(0.7, 0.03, 0.7, 0.02), '#a8742a', { outline: 0.3, fog: 0.4 }), -4 + i * 0.8, TM.FLOOR_Y + 0.02, TM.ROW_Z);
  for (let i = 0; i < 6; i++) { const x = -3.6 + i * 1.45, z = TM.ROW_Z + 1.3; put(g, tmesh(G.cyl(0.14, 0.1, 0.1, 14), '#c8a040', { outline: 0.3, fog: 0.4 }), x, TM.FLOOR_Y + 0.05, z); for (let k = 0; k < 5; k++) { const a = k / 5 * 6.28; put(g, tmesh(G.sphere(0.05, 10, 8), '#f0b8c8', { outline: 0.3, fog: 0.4 }), x + Math.cos(a) * 0.06, TM.FLOOR_Y + 0.15, z + Math.sin(a) * 0.06, 0, 0, 0, 1, 1.6, 1); } const fl = new THREE.Mesh(G.sphere(0.02, 8, 6), glow('#ffd070')); fl.position.set(x + 0.3, TM.FLOOR_Y + 0.2, z); g.add(fl); put(g, tmesh(G.cyl(0.02, 0.02, 0.12, 8), '#f6f2e8', { outline: 0.2, fog: 0.4 }), x + 0.3, TM.FLOOR_Y + 0.1, z); const h = new THREE.Mesh(G.sphere(0.08, 10, 8), glow('#ffb850', 0.25, true)); h.position.copy(fl.position); g.add(h); }
  // the chedi behind (white bell with a gold spire)
  { const c = new THREE.Group(); g.add(c); c.position.set(-1, 0, -13); put(c, tmesh(G.box(6, 0.8, 6), '#f2efe6', o), 0, 0.4, 0); put(c, tmesh(G.box(4.6, 0.7, 4.6), '#f2efe6', o), 0, 1.15, 0); put(c, tmesh(G.cyl(1.9, 2.1, 0.6, 24), '#f6f2ea', o), 0, 1.8, 0); put(c, tmesh(G.sphere(2, 28, 18, 0, Math.PI * 2, 0, Math.PI / 2), '#f8f4ec', o), 0, 2.1, 0, 0, 0, 0, 1, 1.25, 1); put(c, tmesh(G.cyl(0.6, 0.7, 0.6, 16), '#f6f2ea', o), 0, 4.7, 0); for (let i = 0; i < 6; i++) put(c, tmesh(G.torus(0.45 - i * 0.06, 0.06), '#d8a838', { outline: 0.4, fog: 0.4 }), 0, 5.1 + i * 0.3, 0, Math.PI / 2, 0, 0); put(c, tmesh(G.cone(0.2, 2.4, 12), '#d8a838', { outline: 0.5, fog: 0.4 }), 0, 7.9, 0); }
  // frangipani trees (grey trunks, white-yellow flowers), hedges, hills of jungle behind
  for (const [x, z, s] of [[-8, 3, 1.1], [8.4, 2.5, 1.2], [-7, -8, 1], [7, -9, 1.3], [-11, -2, 1], [11, -3, 1.1]]) { const t = new THREE.Group(); t.position.set(x, 0, z); t.scale.setScalar(s); g.add(t); put(t, tmesh(G.cyl(0.12, 0.18, 1.6, 8), '#8a8478', { outline: 0.6, fog: 0.4 }), 0, 0.8, 0); for (let k = 0; k < 4; k++) { const a = k * 1.6 + R(); put(t, tmesh(G.cyl(0.07, 0.1, 1.2, 6), '#8a8478', { outline: 0.5, fog: 0.4 }), Math.cos(a) * 0.35, 1.9, Math.sin(a) * 0.35, Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5); put(t, tmesh(G.sphere(0.6, 12, 9), '#4a7a3a', { outline: 0.6, fog: 0.4 }), Math.cos(a) * 0.75, 2.5, Math.sin(a) * 0.75, 0, 0, 0, 1, 0.6, 1); for (let f = 0; f < 4; f++) put(t, tmesh(G.sphere(0.07, 8, 6), '#fff6e0', { outline: 0.3, fog: 0.4 }), Math.cos(a) * 0.75 + (R() - 0.5) * 0.8, 2.8, Math.sin(a) * 0.75 + (R() - 0.5) * 0.8); } }
  g.add(forest(TM.h, 70, [-60, 60, -60, -18], null, 3036, { scale: 1.6, pineShare: 0 }));
  g.add(forest(TM.h, 40, [-60, 60, -16, 30], (x, z) => Math.abs(x) < 14 && z < 14, 3037, { scale: 1.3, pineShare: 0 }));
  const hg = []; for (let x = -9; x <= 9; x += 0.9) for (const z of [9.6]) hg.push(M4(x, 0.4, z, 0.6, 0.5, 0.5, R() * 3)); g.add(tinst(G.sphere(1, 10, 8), '#4a7a3a', hg, null, { outline: 0.5, fog: 0.4 }));
  return g;
}

// a simple robed novice for the back of the row (saffron robe, shaven head): seated cross-legged on the floor, facing +z
export function makeNovice(seed, skin = '#c99468') {
  const g = new THREE.Group(), R = rng(seed + 77), o = { outline: 0.8 };
  put(g, tmesh(G.sphere(0.3, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), '#d8782a', o), 0, 0, 0.05, 0, 0, 0, 1.2, 0.55, 1.0);
  put(g, tmesh(G.capsule(0.15, 0.3), '#e0862a', o), 0, 0.35, 0, -0.05, 0, 0, 1.05, 1, 0.8);
  put(g, tmesh(G.sphere(0.16, 18, 12), '#c8701e', { outline: 0.6 }), -0.06, 0.48, 0.02, 0, 0, 0.5, 0.9, 1.3, 0.7);
  for (const s of [-1, 1]) put(g, tmesh(G.capsule(0.045, 0.26), s < 0 ? '#d8782a' : skin, { outline: 0.5 }), s * 0.15, 0.27, 0.12, -1.1, 0, s * 0.3);
  put(g, tmesh(G.sphere(0.05, 10, 8), skin, { outline: 0.4 }), 0, 0.3, 0.24);
  const head = put(g, new THREE.Group(), 0, 0.72, 0.01);
  put(head, tmesh(G.sphere(0.135, 20, 14), skin, { outline: 0.9 }), 0, 0, 0, 0, 0, 0, 0.95, 1.05, 1);
  put(head, tmesh(G.sphere(0.137, 20, 12, 0, Math.PI * 2, 0, 1.4), '#5a4436', { outline: 0 }), 0, 0.005, -0.01, -0.4, 0, 0);
  for (const s of [-1, 1]) { put(head, tmesh(G.box(0.04, 0.008, 0.01), '#1a1416', { outline: 0 }), s * 0.045, 0.0, 0.128); put(head, tmesh(G.sphere(0.03, 8, 6), skin, { outline: 0.3 }), s * 0.13, 0, 0); }
  head.rotation.x = 0.12 + R() * 0.08;
  return g;
}
