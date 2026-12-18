// 3D toon sets for Long-form 1 (16:9): Joe Simpson and Simon Yates, Siula Grande, Cordillera Huayhuash, Peru, June 1985.
// The unclimbed west face, the summit, the storm descent, the snow seat and the ice cliff, the crevasse with its snow bridge
// and the slope up to the light, the glacier, the moraine, base camp (day / night, the farewell fire), a study (the book).
// Owner rules: no logos, no flags, no faces in clouds or ice, no gore (the broken leg is never shown, only the fall, his face
// and the leg dragging), dense sets, the survivor is the hero, Simon is never a villain.
import * as THREE from 'three';
import { rng } from './draw.js';
import { tmesh, tinst, G as G0, rbox } from './toon.js';
import { put } from './sets_ep3.js';
import { terrain } from './sets_ep4.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const M4 = (x, y, z, sx, sy, sz, ry = 0, rx = 0, rz = 0) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(sx, sy, sz));
const col = (h) => new THREE.Color(h);
const G = { ...G0, dodeca: (r) => new THREE.DodecahedronGeometry(r), sphere: (r, ws = 32, hs = 24, ...a) => new THREE.SphereGeometry(r, ws, hs, ...a), cyl: (r0, r1, h, s = 24, ...a) => new THREE.CylinderGeometry(r0, r1, h, s, ...a) };
const SNOW = '#eef2f6', SNOW2 = '#dfe6ee', ROCK = '#4a4a52', ROCK2 = '#5e5a5a', ICE = '#a8cce4', ICE2 = '#7fb0d4', GRASS = '#b8a868';
const glow = (c, op = 0.9) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: op, depthWrite: false, fog: false, blending: THREE.AdditiveBlending });

// a mountain: a ragged cone with a snow skin and dark rock faces (far scenery); flutes = vertical ice runnels
export function peak(g, x, y, z, r, h, seed, fog = 0.9, ry = 0, flutes = 0, rock = true) {
  const R = rng(seed), geo = new THREE.ConeGeometry(r, h, 11, 8, false);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const yy = p.getY(i); if (yy >= h / 2 - 1) continue;
    const a = Math.atan2(p.getZ(i), p.getX(i)), k = 0.82 + 0.36 * R() + flutes * 0.05 * Math.sin(a * 22);
    p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * (0.8 + 0.3 * R())); p.setY(i, yy + (R() - 0.5) * h * 0.05);
  }
  geo.computeVertexNormals();
  put(g, tmesh(geo, SNOW, { outline: 0.6, fog }), x, y + h / 2, z, 0, ry, 0);
  if (rock) put(g, tmesh(new THREE.ConeGeometry(r * 0.72, h * 0.7, 3, 1, true, 0.4, 1.4), ROCK, { outline: 0.4, fog, side: THREE.DoubleSide }), x, y + h * 0.36, z, 0, ry + R() * 6, 0, 1.02, 1, 1.02);
}
// the sea of cloud far below the summit (a flat floor with soft mounds)
function cloudSea(g, y, R, n = 220, spread = 4800, c = '#f4f6fa') {
  put(g, tmesh(G.cyl(spread, spread, 4, 40), c, { outline: 0, fog: 0.85 }), 0, y, 0);
  const M = []; for (let i = 0; i < n; i++) { const a = R() * 6.28, r = 280 + Math.sqrt(R()) * spread * 0.9, s = 60 + R() * 160; M.push(M4(Math.cos(a) * r, y + s * 0.15, Math.sin(a) * r, s * 1.6, s * 0.45, s * 1.2, R() * 3)); }
  g.add(tinst(G.sphere(1, 12, 8), '#f8f9fb', M, null, { outline: 0.4, fog: 0.85 }));
}
// the Huayhuash skyline: a ring of sharp fluted peaks (the range around every set), centre c, radius rad
function range(g, R, cx, cz, rad, base, seed, fog = 0.92, n = 9, hk = 1) {
  for (let i = 0; i < n; i++) { const a = (i / n) * 6.28 + R() * 0.4, r = rad * (0.85 + R() * 0.4); peak(g, cx + Math.cos(a) * r, base, cz + Math.sin(a) * r, 260 + R() * 260, (520 + R() * 520) * hk, seed + i, fog, R() * 6, 1, false); }
}

// Siula Grande seen from the valley: a steep fluted pyramid (the west face toward the camp, +z), a long north ridge
export function makeSiula(g, x, y, z, s = 1, fog = 0.7) {
  const R = rng(911);
  peak(g, x, y, z, 520 * s, 1500 * s, 912, fog, 0.3, 3, false);
  peak(g, x - 620 * s, y - 80 * s, z - 120 * s, 420 * s, 1060 * s, 913, fog, 1.2, 2, false); // the north ridge shoulder
  peak(g, x + 560 * s, y - 120 * s, z - 60 * s, 380 * s, 900 * s, 914, fog, 2.1, 2, false);
  // ice flutings on the face: thin pale ridges down the front
  const fl = []; for (let i = 0; i < 26; i++) { const u = (i / 25 - 0.5) * 1.6; fl.push(M4(x + u * 300 * s, y + 520 * s, z + 300 * s - Math.abs(u) * 90 * s, 9 * s, 520 * s, 9 * s, 0, -0.32, u * 0.25)); }
  g.add(tinst(G.cyl(1, 1, 1, 6), '#f8fbff', fl, null, { outline: 0.3, fog }));
  return R;
}

// ===================== BASE CAMP (BC): the tent at TENT, the fire ring at FIRE; Siula Grande up the valley (-z) ===========
export const BC = { TENT: V(0, 0, 0), FIRE: V(2.6, 0, 2.2), ROCK: V(-2.2, 0, 2.4), h: (x, z) => 0.12 * Math.sin(x * 0.4) * Math.cos(z * 0.3) + 0.05 * Math.sin(x * 1.3 + z) + Math.pow(Math.max(0, Math.abs(x) - 30) * 0.12, 2) + Math.max(0, -z - 60) * 0.08 };
export function makeCamp() {
  const g = new THREE.Group(), R = rng(901);
  g.add(terrain(BC.h, 260, 130, '#9a9a72', 0, -40, { outline: 0, fog: 0.5 }));
  // puna grass tufts, stones, boulders, the moraine walls on both sides
  const gr = [], gc = []; for (let i = 0; i < 900; i++) { const x = (R() - 0.5) * 90, z = 20 - R() * 110; if (Math.hypot(x - BC.TENT.x, z - BC.TENT.z) < 2.2 || Math.hypot(x - BC.FIRE.x, z - BC.FIRE.z) < 1) continue; const s = 0.12 + R() * 0.22; gr.push(M4(x, BC.h(x, z) + s * 0.3, z, s, s * (1 + R()), s, R() * 3)); gc.push(col(R() < 0.6 ? GRASS : '#9a9050')); }
  g.add(tinst(new THREE.ConeGeometry(1, 1.4, 6), '#ffffff', gr, gc, { outline: 0.5, fog: 0.5 }));
  const st = [], sc = []; for (let i = 0; i < 700; i++) { const x = (R() - 0.5) * 120, z = 25 - R() * 140; if (Math.hypot(x - BC.TENT.x, z - BC.TENT.z) < 2.4) continue; const s = 0.08 + R() * R() * (Math.abs(x) > 18 ? 2.4 : 0.6); st.push(M4(x, BC.h(x, z) + s * 0.2, z, s, s * (0.6 + R() * 0.5), s, R() * 3, R(), R())); sc.push(col(R() < 0.5 ? '#7a7670' : R() < 0.5 ? '#8a847a' : '#6a6660')); }
  g.add(tinst(G.dodeca(1), '#ffffff', st, sc, { outline: 0.7, fog: 0.5 }));
  const mw = []; for (let i = 0; i < 140; i++) { const s = i % 2 ? 1 : -1, z = 10 - R() * 160, x = s * (26 + R() * 14); mw.push(M4(x, BC.h(x, z) + 1, z, 4 + R() * 6, 3 + R() * 4, 4 + R() * 6, R() * 3, R(), R())); }
  g.add(tinst(G.dodeca(1), '#8a847a', mw, null, { outline: 0.6, fog: 0.5 }));
  // the tent: an orange dome with two poles, a door, guy lines; the door glows at night (lit 0..1)
  const tent = new THREE.Group(); tent.position.set(BC.TENT.x, BC.h(BC.TENT.x, BC.TENT.z) - 0.04, BC.TENT.z); tent.rotation.y = 0.35; g.add(tent);
  put(tent, tmesh(G.sphere(1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), '#e8743b', { outline: 1, fog: 0.45 }), 0, 0, 0, 0, 0, 0, 1.25, 1.05, 1.05);
  for (const a of [0.7, -0.7]) put(tent, tmesh(G.torus(1.1, 0.016, Math.PI), '#2a2a30', { outline: 0.2, fog: 0.45 }), 0, 0, 0, 0, a + Math.PI / 2, 0, 1.15, 0.97, 0.97);
  put(tent, tmesh(G.sphere(1, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), '#e8743b', { outline: 0.8, fog: 0.45 }), 0, 0, 1.0, 0, 0, 0, 0.55, 0.7, 0.5);
  const door = put(tent, tmesh(G.sphere(1, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), '#3a3030', { outline: 0.3, fog: 0.45 }), 0, 0, 1.3, 0, 0, 0, 0.3, 0.55, 0.22);
  const doorLit = new THREE.Mesh(G.sphere(1, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), glow('#ffc870', 0.95)); doorLit.position.set(0, 0, 1.31); doorLit.scale.set(0.29, 0.54, 0.22); tent.add(doorLit);
  const tentGlow = new THREE.Mesh(G.sphere(1, 18, 10), glow('#ff9a40', 0.22)); tentGlow.scale.set(1.5, 1.2, 1.4); tentGlow.position.y = 0.3; tent.add(tentGlow);
  const gl = []; for (let k = 0; k < 4; k++) { const a = k * 1.57 + 0.78; gl.push(M4(Math.cos(a) * 1.6, 0.35, Math.sin(a) * 1.4, 0.012, 0.9, 0.012, 0, Math.cos(a) * 0.95, -Math.sin(a) * 0.95)); }
  tent.add(tinst(G.box(1, 1, 1), '#e8e4da', gl, null, { outline: 0, fog: 0.45 }));
  // camp things: two packs, a stove with a pot, a water bottle, a sitting rock, a rope coil, a clothes line
  const T = (dx, dz) => { const x = BC.TENT.x + dx, z = BC.TENT.z + dz; return [x, BC.h(x, z), z]; };
  { const [x, y, z] = T(1.7, 1.2); put(g, tmesh(rbox(0.36, 0.56, 0.24, 0.06), '#3a4a6a', { outline: 0.7, fog: 0.45 }), x, y + 0.28, z, 0, 0.4, -0.15); }
  { const [x, y, z] = T(-1.6, 1.4); put(g, tmesh(rbox(0.34, 0.52, 0.22, 0.06), '#5a3a3a', { outline: 0.7, fog: 0.45 }), x, y + 0.26, z, 0, -0.3, 0.12); }
  { const [x, y, z] = T(0.9, 2.0); put(g, tmesh(G.cyl(0.09, 0.1, 0.1, 16), '#8a8a92', { outline: 0.6, fog: 0.45 }), x, y + 0.05, z); put(g, tmesh(G.cyl(0.11, 0.1, 0.12, 16), '#5a5a62', { outline: 0.6, fog: 0.45 }), x, y + 0.16, z); }
  { const [x, y, z] = T(BC.ROCK.x, BC.ROCK.z); put(g, tmesh(G.dodeca(0.5), '#7a7670', { outline: 0.9, fog: 0.45 }), x, y + 0.12, z, 0.2, 0.4, 0, 1.2, 0.55, 1); }
  { const [x, y, z] = T(-0.9, 1.9); put(g, tmesh(G.torus(0.22, 0.04), '#3a7ab8', { outline: 0.5, fog: 0.45 }), x, y + 0.04, z, Math.PI / 2, 0, 0, 1, 1, 0.5); put(g, tmesh(G.torus(0.2, 0.04), '#3a7ab8', { outline: 0.5, fog: 0.45 }), x, y + 0.09, z, Math.PI / 2, 0, 0, 1, 1, 0.5); }
  // the fire ring (stones) + the flames (fire(k, tv): k 0 = out .. 1 = burning) + its glow on the ground
  const ring = []; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28; ring.push(M4(BC.FIRE.x + Math.cos(a) * 0.42, BC.h(BC.FIRE.x, BC.FIRE.z) + 0.06, BC.FIRE.z + Math.sin(a) * 0.42, 0.13, 0.1, 0.12, R() * 3, R(), R())); }
  g.add(tinst(G.dodeca(1), '#6a6660', ring, null, { outline: 0.6, fog: 0.45 }));
  const logs = new THREE.Group(); logs.position.set(BC.FIRE.x, BC.h(BC.FIRE.x, BC.FIRE.z) + 0.06, BC.FIRE.z); g.add(logs);
  for (let i = 0; i < 4; i++) put(logs, tmesh(G.cyl(0.035, 0.04, 0.6, 8), '#4a3020', { outline: 0.5, fog: 0.45 }), 0, 0.03, 0, Math.PI / 2, i * 0.8, 0.2);
  const flames = new THREE.Group(); logs.add(flames);
  const FL = []; for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.5, 10, 1, true), glow(i < 3 ? '#ff8a30' : '#ffd870', i < 3 ? 0.7 : 0.9)); m.userData.p = [(R() - 0.5) * 0.25, (R() - 0.5) * 0.25, R() * 6, 0.7 + R() * 0.6, i < 3 ? 1.3 : 0.8]; flames.add(m); FL.push(m); }
  const fGlow = new THREE.Mesh(G.sphere(1, 16, 10), glow('#ff9a40', 0.25)); fGlow.scale.set(1.6, 0.9, 1.6); flames.add(fGlow);
  // the clothes he left at camp (burned as a farewell): a folded jacket + trousers on the rocks by the fire (cloth.visible)
  const cloth = new THREE.Group(); logs.add(cloth);
  put(cloth, tmesh(rbox(0.34, 0.06, 0.26, 0.03), '#3a5a7a', { outline: 0.6, fog: 0.45 }), 0, 0.08, 0, 0, 0.4, 0);
  put(cloth, tmesh(rbox(0.3, 0.05, 0.22, 0.03), '#6a5a44', { outline: 0.6, fog: 0.45 }), 0.02, 0.14, 0.01, 0, -0.2, 0);
  // the mountain up the valley + the range
  const far = new THREE.Group(); g.add(far);
  makeSiula(far, -40, -40, -1700, 1, 0.75);
  range(far, R, 0, -600, 2400, -60, 930, 0.9, 10, 0.8);
  const fire = (k, tv) => {
    flames.visible = k > 0.01; if (!flames.visible) return;
    FL.forEach((m, i) => { const [x, z, ph, sp, sz] = m.userData.p; const f = 0.75 + 0.25 * Math.sin(tv * 11 * sp + ph) + 0.15 * Math.sin(tv * 23 + i); m.position.set(x * 0.8, 0.22 * sz * f * k, z * 0.8); m.scale.set(sz * k, sz * f * k, sz * k); m.rotation.z = 0.15 * Math.sin(tv * 5 + ph); });
    fGlow.scale.set(1.6 * k, 0.9 * k, 1.6 * k); fGlow.material.opacity = 0.18 + 0.06 * Math.sin(tv * 9);
  };
  g.userData = { tent, door, doorLit, tentGlow, cloth, fire, flames, lit: (k) => { doorLit.visible = k > 0.01; tentGlow.visible = k > 0.01; doorLit.material.opacity = 0.95 * k; tentGlow.material.opacity = 0.22 * k; } };
  g.userData.lit(0); fire(0, 0);
  return g;
}

// ===================== THE WEST FACE (WF): a steep ice face rising toward -z; FACE.h = height of the ice at (x, z) ===========
// The climbers stand on small steps; the axes go in above them. The valley floor and the glacier lie 900 m below (+z).
export const WF = { h: (x, z) => -1.55 * z + 0.5 * Math.sin(x * 1.25) * Math.min(1, Math.max(0, -z * 0.1)) + 0.12 * Math.sin(x * 0.4 + z * 0.9) - Math.max(0, z - 2) * 0.6 };
export function makeFace() {
  const g = new THREE.Group(), R = rng(941);
  g.add(terrain(WF.h, 120, 220, '#e8eef6', 0, -40, { outline: 0, fog: 0.5 }));
  // ice bulges and blue ice where the snow is thin; flutings (vertical runnels) as soft ridges; rock bands
  const ib = []; for (let i = 0; i < 160; i++) { const x = (R() - 0.5) * 100, z = 4 - R() * 90; const s = 0.4 + R() * 1.8; ib.push(M4(x, WF.h(x, z) + s * 0.1, z, s * 1.2, s * 0.35, s * 0.8, R() * 3, -1.0, 0)); }
  g.add(tinst(G.sphere(1, 12, 8), ICE, ib, null, { outline: 0.5, fog: 0.5 }));
  const fl = []; for (let i = 0; i < 60; i++) { const x = -50 + i * 1.66 + (R() - 0.5) * 0.4, z0 = -6 - R() * 10; fl.push(M4(x, WF.h(x, z0 - 20) + 0.25, z0 - 20, 0.35, 0.35, 22 + R() * 14, 0, Math.atan(1.55), 0)); }
  g.add(tinst(G.sphere(1, 8, 6), '#f6f9fc', fl, null, { outline: 0.4, fog: 0.5 }));
  const rk = []; for (let i = 0; i < 90; i++) { const x = (R() - 0.5) * 110, z = -30 - R() * 60; if (Math.abs(x) < 8) continue; const s = 0.6 + R() * 2.4; rk.push(M4(x, WF.h(x, z), z, s, s * 0.7, s, R() * 3, R(), R())); }
  g.add(tinst(G.dodeca(1), ROCK, rk, null, { outline: 0.6, fog: 0.5 }));
  // the drop below: the glacier far down (+z, y -900), the range across the valley
  const far = new THREE.Group(); g.add(far);
  put(far, tmesh(G.cyl(3000, 3000, 4, 40), '#dfe6ee', { outline: 0, fog: 0.9 }), 0, -900, 800);
  range(far, R, 0, 1400, 1900, -980, 950, 0.9, 8, 1);
  // the axes they leave in the ice (posed by the episode): userData.axe(i) -> a group with a shaft + a pick
  const axes = []; for (let i = 0; i < 4; i++) { const a = makeAxe(); g.add(a); axes.push(a); }
  g.userData = { axes };
  return g;
}
// an ice axe: wooden shaft (0.6 m), steel head with a pick; local origin = the pick tip, shaft along +y
export function makeAxe() {
  const a = new THREE.Group();
  put(a, tmesh(G.cyl(0.016, 0.018, 0.58, 10), '#8a5a34', { outline: 0.5 }), 0, 0.33, -0.04);
  put(a, tmesh(G.box(0.03, 0.03, 0.16), '#8a8a92', { outline: 0.5 }), 0, 0.03, -0.04, -0.25, 0, 0);
  put(a, tmesh(G.box(0.025, 0.04, 0.06), '#8a8a92', { outline: 0.5 }), 0, 0.04, -0.12);
  put(a, tmesh(G.cyl(0.02, 0.012, 0.06, 8), '#5a5a62', { outline: 0.4 }), 0, 0.64, -0.04);
  a.userData.grip = V(0, 0.5, -0.04); // where the hand closes on the shaft (local)
  return a;
}

// ===================== THE SUMMIT (SU): the top at the origin, a corniced crest dropping along +z (the way down) ==========
export const SU = { TOP: V(0, 0, 0), h: (x, z) => -0.18 * Math.abs(z) - 0.004 * z * z * (z < 0 ? 2 : 0.3) - Math.pow(Math.abs(x) * 0.9, 1.3) * (x > 0 ? 0.7 : 1.1) + 0.05 * Math.sin(x * 1.2 + z * 0.6) };
export function makeSummit() {
  const g = new THREE.Group(), R = rng(961);
  g.add(terrain(SU.h, 200, 200, SNOW, 0, 20, { outline: 0, fog: 0.5 }));
  // cornices: rolled snow lips hanging over the east side of the crest
  const cn = []; for (let i = 0; i < 50; i++) { const z = -30 + i * 2.2, x = 1.4 + 0.3 * Math.sin(i * 0.7); cn.push(M4(x, SU.h(0, z) - 0.25, z, 1.3 + R() * 0.5, 0.45, 1.4, 0, 0, -0.35)); }
  g.add(tinst(G.sphere(1, 14, 8), '#f6f9fc', cn, null, { outline: 0.6, fog: 0.5 }));
  const rk = []; for (let i = 0; i < 120; i++) { const x = (R() - 0.5) * 60, z = (R() - 0.5) * 120 + 20; if (Math.abs(x) < 3) continue; const s = 0.3 + R() * 1.8; rk.push(M4(x, SU.h(x, z), z, s, s * 0.7, s, R() * 3, R(), R())); }
  g.add(tinst(G.dodeca(1), ROCK, rk, null, { outline: 0.6, fog: 0.5 }));
  const fp = []; for (let i = 0; i < 40; i++) { const z = 2 + i * 0.7, x = -0.3 + (i % 2) * 0.28; fp.push(M4(x, SU.h(x, z) + 0.01, z, 0.13, 0.03, 0.28, 0)); }
  g.add(tinst(G.sphere(1, 8, 6), '#c8d4e2', fp, null, { outline: 0, fog: 0.5 }));
  const far = new THREE.Group(); g.add(far);
  cloudSea(far, -1100, R);
  range(far, R, 0, 0, 2200, -1180, 970, 0.9, 11, 1.1);
  // the storm clouds rolling in (rise 0..1)
  const storm = new THREE.Group(); g.add(storm);
  const sc = []; for (let i = 0; i < 90; i++) { const a = R() * 6.28, r = 160 + R() * 420, s = 50 + R() * 110; sc.push(M4(Math.cos(a) * r, R() * 200, Math.sin(a) * r, s * 1.4, s, s * 1.2, R() * 3)); }
  storm.add(tinst(G.sphere(1, 12, 9), '#6a7280', sc, null, { outline: 0.5, fog: 0.6 }));
  g.userData = { storm, rise: (k) => { storm.visible = k > 0; storm.position.y = -1200 + k * 1180; } };
  g.userData.rise(0);
  return g;
}

// ===================== THE DESCENT (DS): a 37-degree snow slope falling toward +z; Simon's snow seat at SEAT (z = 0); the ====
// slope ends at the ice cliff (LIP, z = 30): an overhanging lip, a 30 m wall of ice, the glacier and the crevasse below.
export const DS = { SEAT: V(0, 0, 0), LIP: 30, DROP: 32, h: (x, z) => (z < 30 ? -0.75 * z : -0.75 * 30 - Math.min(32, (z - 30) * 40)) + 0.15 * Math.sin(x * 0.7 + z * 0.3) + 0.06 * Math.sin(x * 2.1) + Math.pow(Math.abs(x) * 0.08, 2) * 2 };
DS.lipY = DS.h(0, 29.9);
DS.HANG = V(0, DS.lipY - 6.5, DS.LIP + 1.6); // where Joe hangs in the air below the lip
DS.BRIDGE = V(0, DS.lipY - DS.DROP + 0.2, DS.LIP + 9); // the crevasse mouth (where he falls in) on the glacier below
export function makeDescent() {
  const g = new THREE.Group(), R = rng(981);
  g.add(terrain(DS.h, 160, 260, '#e6ecf4', 0, 10, { outline: 0, fog: 0.5 }));
  // the snow seat: a hollow dug into the slope with a pile of dug snow on its sides
  const seatY = DS.h(0, 0);
  put(g, tmesh(G.sphere(1, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), '#cfdbe8', { outline: 0.6, fog: 0.45 }), 0, seatY - 0.05, -0.35, Math.PI, 0, 0, 0.6, 0.18, 0.4);
  for (const s of [-1, 1]) put(g, tmesh(G.sphere(1, 12, 8), '#f2f6fa', { outline: 0.7, fog: 0.45 }), s * 0.62, seatY + 0.05, -0.2, 0, 0, 0, 0.28, 0.18, 0.42);
  put(g, tmesh(G.sphere(1, 12, 8), '#f2f6fa', { outline: 0.7, fog: 0.45 }), 0, seatY + 0.32, -0.75, 0, 0, 0, 0.6, 0.2, 0.25);
  // rocks poking out of the slope, wind ripples
  const rk = []; for (let i = 0; i < 140; i++) { const x = (R() - 0.5) * 70, z = -40 + R() * 70; if (Math.abs(x) < 16) continue; const s = 0.2 + R() * 1.4; rk.push(M4(x, DS.h(x, z), z, s, s * 0.6, s, R() * 3, R(), R())); }
  g.add(tinst(G.dodeca(1), ROCK, rk, null, { outline: 0.6, fog: 0.5 }));
  const rp = []; for (let i = 0; i < 160; i++) { const x = (R() - 0.5) * 30, z = -20 + R() * 48; rp.push(M4(x, DS.h(x, z) + 0.01, z, 0.9 + R(), 0.02, 0.06, R() * 0.4 - 0.2)); }
  g.add(tinst(G.sphere(1, 8, 4), '#d2dce8', rp, null, { outline: 0, fog: 0.5 }));
  // the lip: a rolled snow cornice hanging out over the drop, icicles under it, the ice wall below
  const lip = []; for (let i = 0; i < 40; i++) { const x = -20 + i, w = 1.3 + R() * 0.6; lip.push(M4(x, DS.lipY - 0.2, DS.LIP + 0.9, w, 0.7, 1.6 + R() * 0.4, 0, 0, 0)); }
  g.add(tinst(G.sphere(1, 12, 8), '#f4f8fc', lip, null, { outline: 0.6, fog: 0.5 }));
  const ic = []; for (let i = 0; i < 90; i++) { const x = -20 + R() * 40, l = 0.4 + R() * 1.4; ic.push(M4(x, DS.lipY - 0.7 - l / 2, DS.LIP + 0.7 + R() * 1.2, 0.08, l, 0.08, 0, 0, 0)); }
  g.add(tinst(new THREE.ConeGeometry(1, 1, 6).rotateX(Math.PI), ICE, ic, null, { outline: 0.4, fog: 0.5 }));
  const wall = []; for (let i = 0; i < 70; i++) { const x = -24 + R() * 48, y = DS.lipY - 2 - R() * (DS.DROP - 2); wall.push(M4(x, y, DS.LIP + 0.2 + R() * 0.6, 1.5 + R() * 2.5, 1.5 + R() * 3, 0.6, R() * 0.5, 0, R())); }
  g.add(tinst(G.sphere(1, 10, 8), ICE2, wall, null, { outline: 0.5, fog: 0.5 }));
  // the glacier below the cliff, with the crevasse mouth (a dark slot with a snow roof and a hole)
  const gy = DS.lipY - DS.DROP;
  put(g, tmesh(G.box(240, 1, 200), '#dfe7f0', { outline: 0, fog: 0.5 }), 0, gy - 0.5, DS.LIP + 100);
  put(g, tmesh(G.box(70, 0.2, 3.2), '#0e1622', { outline: 0.4, fog: 0.5 }), 0, gy + 0.02, DS.BRIDGE.z);
  for (const s of [-1, 1]) put(g, tmesh(G.box(70, 0.5, 0.6), '#f2f6fa', { outline: 0.6, fog: 0.5 }), 0, gy + 0.1, DS.BRIDGE.z + s * 1.7);
  put(g, tmesh(G.box(70, 0.35, 2.4), '#e8eef4', { outline: 0.5, fog: 0.5 }), -37.2 + 35, gy + 0.18, DS.BRIDGE.z); // the snow roof over most of it..
  put(g, tmesh(G.box(30, 0.35, 2.4), '#e8eef4', { outline: 0.5, fog: 0.5 }), 20, gy + 0.18, DS.BRIDGE.z); // ..with a hole near x = 0
  // the far range across the valley and a cloud floor
  const far = new THREE.Group(); g.add(far);
  range(far, R, 0, 600, 1600, -700, 990, 0.9, 9, 1);
  put(far, tmesh(G.cyl(3000, 3000, 4, 40), '#cfd8e2', { outline: 0, fog: 0.9 }), 0, -620, 900);
  g.userData = { gy };
  return g;
}

// ===================== THE CREVASSE (CV): two ice walls (x = +-w), the snow bridge (LEDGE, y 0), the floor (y -18), the ===
// roof of snow at y 16 with the hole he fell through (HOLE), and far along (-z) the snow slope up to the sunlight (EXIT).
export const CV = { LEDGE: V(0, 0, 0), FLOOR: -18, ROOF: 16, HOLE: V(0, 16, 0.5), EXIT: V(0, 16, -48), w: (z, y) => 2.4 + 0.8 * Math.sin(z * 0.17) + 0.6 * Math.sin(z * 0.41 + 1) + (y > 6 ? -0.06 * (y - 6) : 0) + (y < -8 ? -0.05 * (y + 8) : 0) };
CV.slopeY = (z) => z > -26 ? CV.FLOOR : Math.min(CV.ROOF, CV.FLOOR + (-26 - z) * 1.5);
export function makeCrevasse() {
  const g = new THREE.Group(), R = rng(1001);
  // the walls: displaced planes (x = +-w(z, y)) with ice ripples, blue ice; and darker deep ice
  for (const s of [-1, 1]) {
    const geo = new THREE.PlaneGeometry(90, 40, 120, 60), p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const z = p.getX(i) - 20, y = p.getY(i); const w = CV.w(z, y) + 0.18 * Math.sin(y * 1.7 + z * 0.3 + s) + 0.1 * Math.sin(z * 2.3 + y * 0.5); p.setXYZ(i, s * w, y, z); }
    geo.computeVertexNormals();
    g.add(tmesh(geo, s < 0 ? '#8ec0e0' : '#9cc8e6', { outline: 0, fog: 0.4, side: THREE.DoubleSide }));
  }
  // icicles hanging from the walls near the roof, ice ribs
  const ic = []; for (let i = 0; i < 160; i++) { const z = 6 - R() * 60, s = R() < 0.5 ? -1 : 1, y = 6 + R() * 9, l = 0.3 + R() * 1.4; ic.push(M4(s * (CV.w(z, y) - 0.15), y - l / 2, z, 0.06, l, 0.06)); }
  g.add(tinst(new THREE.ConeGeometry(1, 1, 6).rotateX(Math.PI), '#d4ecfa', ic, null, { outline: 0.3, fog: 0.4 }));
  // the snow bridge (ledge) he lands on: a thick sagging slab wedged between the walls
  const bridge = put(g, tmesh(rbox(7, 0.8, 3.4, 0.3), '#e8f0f8', { outline: 0.8, fog: 0.35 }), 0, -0.4, 0.5);
  put(g, tmesh(G.sphere(1, 14, 8), '#f4f8fc', { outline: 0.6, fog: 0.35 }), 0.4, 0.02, 0.7, 0, 0, 0, 1.4, 0.15, 0.9); // the dent where he landed
  // the floor far below + the slope up to the light along -z
  const fgeo = new THREE.PlaneGeometry(10, 90, 10, 120); fgeo.rotateX(-Math.PI / 2); { const p = fgeo.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i) - 20; p.setY(i, CV.slopeY(z) + 0.15 * Math.sin(z * 1.3 + p.getX(i))); } fgeo.computeVertexNormals(); }
  g.add(tmesh(fgeo, '#dfe9f2', { outline: 0, fog: 0.4 }));
  // the roof of snow over the crevasse, with the hole above the bridge and the open slot far along (EXIT)
  for (const [z0, z1] of [[2.2, 30], [-1.2, -40]]) { const L = Math.abs(z1 - z0), zc = (z0 + z1) / 2; put(g, tmesh(G.box(9, 1.2, L), '#eef4fa', { outline: 0.6, fog: 0.4 }), 0, CV.ROOF + 0.6, zc); }
  for (const s of [-1, 1]) put(g, tmesh(G.box(3, 1.2, 3.4), '#eef4fa', { outline: 0.6, fog: 0.4 }), s * 2.4, CV.ROOF + 0.6, 0.5); // the hole is narrow (x -0.9..0.9)
  // the light: night sky through the hole (a dark disc with stars) / the sunlight shaft down the far slope (k 0..1)
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(2, 3.4), new THREE.MeshBasicMaterial({ color: '#1a2a4a', fog: false })); sky.rotation.x = Math.PI / 2; sky.position.set(0, CV.ROOF + 1.25, 0.5); g.add(sky);
  const stars = []; for (let i = 0; i < 8; i++) stars.push(M4((R() - 0.5) * 1.6, CV.ROOF + 1.22, 0.5 + (R() - 0.5) * 3, 0.03, 0.01, 0.03));
  const st = new THREE.InstancedMesh(G.sphere(1, 6, 4), new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false }), stars.length); stars.forEach((m, i) => st.setMatrixAt(i, m)); g.add(st);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 6, 38, 20, 1, true), glow('#fff0c0', 0.22)); shaft.position.set(0, 2, -46); shaft.rotation.x = -0.55; g.add(shaft);
  const exitSky = new THREE.Mesh(new THREE.PlaneGeometry(9, 14), new THREE.MeshBasicMaterial({ color: '#fff4d8', fog: false })); exitSky.position.set(0, CV.ROOF + 2, -46); exitSky.rotation.x = Math.PI / 2 - 0.3; g.add(exitSky);
  const spot = new THREE.Mesh(G.sphere(1, 18, 10), glow('#ffe8b0', 0.18)); spot.position.set(0, CV.slopeY(-36) + 0.5, -36); spot.scale.set(5, 1.2, 8); g.add(spot);
  g.userData = { bridge, sky, shaft, spot, light: (k) => { shaft.material.opacity = 0.22 * k; spot.material.opacity = 0.18 * k; shaft.visible = spot.visible = k > 0.01; } };
  return g;
}

// ===================== THE GLACIER (GL): a long tongue of ice falling gently toward +z; crevasse lines; the face behind =====
export const GL = { h: (x, z) => -0.05 * z + 0.25 * Math.sin(x * 0.15) * Math.cos(z * 0.08) + 0.08 * Math.sin(x * 0.7 + z * 0.4) + Math.pow(Math.max(0, Math.abs(x) - 60) * 0.1, 2) };
export function makeGlacier() {
  const g = new THREE.Group(), R = rng(1021);
  g.add(terrain(GL.h, 300, 180, '#e4ecf4', 0, 20, { outline: 0, fog: 0.5 }));
  // crevasses: dark slots with snow lips, across the ice; blue ice patches; sun cups
  const cr = [], lp = []; for (let i = 0; i < 70; i++) { const x = (R() - 0.5) * 160, z = -80 + R() * 200; if (Math.abs(x) < 6 && z > -20 && z < 60) continue; const L = 4 + R() * 18, a = (R() - 0.5) * 0.5; cr.push(M4(x, GL.h(x, z) + 0.01, z, L, 0.05, 0.35 + R() * 0.8, a)); lp.push(M4(x, GL.h(x, z) + 0.06, z + 0.7, L, 0.12, 0.25, a)); }
  g.add(tinst(G.box(1, 1, 1), '#16202e', cr, null, { outline: 0.3, fog: 0.5 }));
  g.add(tinst(G.sphere(1, 10, 6), '#f4f8fc', lp, null, { outline: 0.4, fog: 0.5 }));
  const bi = []; for (let i = 0; i < 120; i++) { const x = (R() - 0.5) * 150, z = -80 + R() * 200; bi.push(M4(x, GL.h(x, z) + 0.01, z, 1 + R() * 5, 0.02, 1 + R() * 3, R() * 3)); }
  g.add(tinst(G.sphere(1, 10, 6), '#c4daec', bi, null, { outline: 0, fog: 0.5 }));
  const sc = []; for (let i = 0; i < 500; i++) { const x = (R() - 0.5) * 60, z = -30 + R() * 110; sc.push(M4(x, GL.h(x, z) + 0.015, z, 0.3 + R() * 0.4, 0.02, 0.25 + R() * 0.3, R() * 3)); }
  g.add(tinst(G.sphere(1, 8, 4), '#d4e0ec', sc, null, { outline: 0, fog: 0.5 }));
  // his track: the furrow he drags through the snow (track(k): shown up to k of its length behind the start)
  const tr = []; for (let i = 0; i < 160; i++) { const z = -40 + i * 0.6, x = 0.5 * Math.sin(z * 0.08); tr.push(M4(x, GL.h(x, z) + 0.005, z, 0.5, 0.03, 0.4)); }
  const track = tinst(G.sphere(1, 8, 4), '#b4c6da', tr, null, { outline: 0, fog: 0.5 }); g.add(track);
  // rock rubble on the glacier edges (lateral moraine)
  const mr = []; for (let i = 0; i < 300; i++) { const s = R() < 0.5 ? -1 : 1, x = s * (40 + R() * 40), z = -80 + R() * 200; const k = 0.2 + R() * 1.6; mr.push(M4(x, GL.h(x, z) + k * 0.2, z, k, k * 0.7, k, R() * 3, R(), R())); }
  g.add(tinst(G.dodeca(1), ROCK2, mr, null, { outline: 0.6, fog: 0.5 }));
  const far = new THREE.Group(); g.add(far);
  makeSiula(far, 0, -40, -1100, 0.9, 0.7);
  range(far, R, 0, 0, 2000, -80, 1030, 0.9, 10, 0.9);
  // Simon's boot prints down the glacier (Joe follows them until fresh snow fills them): snowed(k) 0 = sharp, 1 = gone
  const fp = []; for (let i = 0; i < 170; i++) { const z = -50 + i * 0.62, sd = i % 2 ? 1 : -1, x = 0.5 * Math.sin(z * 0.08) + 0.75 + sd * 0.11; fp.push(M4(x, GL.h(x, z) + 0.002, z, 0.06, 0.01, 0.13, 0.05 * sd)); }
  const prints = new THREE.Group(); prints.add(tinst(G.sphere(1, 10, 6), '#a8bad2', fp, null, { outline: 0, fog: 0.5 })); g.add(prints);
  g.userData = { track, prints, snowed: (k) => { prints.position.y = -0.045 * k; prints.visible = k < 0.999; } };
  return g;
}

// ===================== THE MORAINE (MO): miles of loose rock falling toward +z (toward camp); camp light far below at CAMP ==
export const MO = { CAMP: V(-30, -40, 420), h: (x, z) => -0.1 * z + 0.6 * Math.sin(x * 0.12) * Math.cos(z * 0.09) + 0.25 * Math.sin(x * 0.5 + z * 0.35) + Math.pow(Math.max(0, Math.abs(x) - 50) * 0.12, 2) };
export function makeMoraine() {
  const g = new THREE.Group(), R = rng(1041);
  g.add(terrain(MO.h, 320, 200, '#8a847c', 0, 60, { outline: 0, fog: 0.5 }));
  // rocks: thousands, every size, grey and brown
  const rk = [], rc = []; for (let i = 0; i < 3200; i++) { const x = (R() - 0.5) * 120, z = -60 + R() * 220; if (Math.abs(x - 0.4 * Math.sin(z * 0.06)) < 0.9 && z > -12 && z < 40 && R() < 0.8) continue; const s = 0.05 + R() * R() * (R() < 0.04 ? 2.4 : 0.6); rk.push(M4(x, MO.h(x, z) + s * 0.25, z, s, s * (0.5 + R() * 0.6), s, R() * 3, R(), R())); rc.push(col(R() < 0.4 ? '#6a6660' : R() < 0.5 ? '#7a7268' : R() < 0.5 ? '#5a5650' : '#8a8070')); }
  g.add(tinst(G.dodeca(1), '#ffffff', rk, rc, { outline: 0.6, fog: 0.5 }));
  // a trickle of meltwater between the rocks (the little water he finds)
  const wt = []; for (let i = 0; i < 80; i++) { const z = -10 + i * 0.5, x = 3 + 1.2 * Math.sin(z * 0.2); wt.push(M4(x, MO.h(x, z) + 0.02, z, 0.25, 0.02, 0.35)); }
  g.add(tinst(G.sphere(1, 8, 4), '#8ab4d0', wt, null, { outline: 0, fog: 0.5 }));
  // the valley far below with the camp: one tiny warm light (camp(k))
  const campLight = new THREE.Mesh(G.sphere(1, 12, 8), glow('#ffb860', 0.9)); campLight.position.copy(MO.CAMP); campLight.scale.setScalar(0.9); g.add(campLight);
  const campHalo = new THREE.Mesh(G.sphere(1, 12, 8), glow('#ff9a40', 0.18)); campHalo.position.copy(MO.CAMP); campHalo.scale.setScalar(5); g.add(campHalo);
  const far = new THREE.Group(); g.add(far);
  range(far, R, 0, 100, 1900, -200, 1050, 0.9, 10, 0.8);
  g.userData = { camp: (k) => { campLight.visible = campHalo.visible = k > 0.01; campLight.material.opacity = 0.9 * k; campHalo.material.opacity = 0.18 * k; } };
  g.userData.camp(0);
  return g;
}

// ===================== THE STUDY (ST): a desk by a window, a typewriter, a stack of typed pages, a plain closed book =======
export const ST = { DESK: V(0, 0, 0), CHAIR: V(0, 0, 0.75) };
export function makeStudy() {
  const g = new THREE.Group(), O = { outline: 0.7, fog: 0.2 };
  put(g, tmesh(G.box(8, 0.1, 8), '#8a6a4a', O), 0, -0.05, 0);
  put(g, tmesh(G.box(8, 3.2, 0.1), '#d8ccb4', O), 0, 1.6, -1.2);
  put(g, tmesh(G.box(0.1, 3.2, 8), '#cfc2a8', O), -3, 1.6, 0);
  // the window (a pale sky panel with a frame) + hills outside
  put(g, tmesh(G.box(1.8, 1.2, 0.04), '#cfe0ea', { outline: 0, fog: 0 }), 0.4, 1.7, -1.14);
  for (const [x, y, w, h] of [[0.4, 2.3, 1.9, 0.08], [0.4, 1.1, 1.9, 0.08], [-0.5, 1.7, 0.08, 1.2], [1.3, 1.7, 0.08, 1.2], [0.4, 1.7, 0.05, 1.2]]) put(g, tmesh(G.box(w, h, 0.08), '#f2ece0', O), x, y, -1.12);
  put(g, tmesh(G.sphere(1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), '#8aa070', { outline: 0.4, fog: 0 }), 0.6, 1.11, -1.15, 0, 0, 0, 0.9, 0.25, 0.02);
  // the desk + chair
  put(g, tmesh(rbox(1.6, 0.06, 0.8, 0.02), '#6a4a30', O), 0, 0.76, 0);
  for (const [x, z] of [[-0.74, -0.34], [0.74, -0.34], [-0.74, 0.34], [0.74, 0.34]]) put(g, tmesh(G.box(0.06, 0.74, 0.06), '#5a3a24', O), x, 0.37, z);
  put(g, tmesh(rbox(0.46, 0.06, 0.44, 0.02), '#5a3a24', O), ST.CHAIR.x, 0.46, ST.CHAIR.z);
  put(g, tmesh(rbox(0.46, 0.5, 0.05, 0.02), '#5a3a24', O), ST.CHAIR.x, 0.74, ST.CHAIR.z + 0.22);
  for (const [x, z] of [[-0.2, -0.18], [0.2, -0.18], [-0.2, 0.18], [0.2, 0.18]]) put(g, tmesh(G.box(0.04, 0.46, 0.04), '#4a2c1a', O), ST.CHAIR.x + x, 0.23, ST.CHAIR.z + z);
  // the typewriter (dark body, keys, a page in the roller), the typed pages, a plain book, a lamp, a mug
  const tw = new THREE.Group(); tw.position.set(0, 0.79, 0.05); g.add(tw);
  put(tw, tmesh(rbox(0.44, 0.12, 0.34, 0.03), '#2a3a34', O), 0, 0.06, 0);
  put(tw, tmesh(G.cyl(0.035, 0.035, 0.46, 16), '#1a1a1e', O), 0, 0.14, -0.1, 0, 0, Math.PI / 2);
  const page = put(tw, tmesh(G.box(0.24, 0.3, 0.004), '#f6f2e8', { outline: 0.4, fog: 0.2 }), 0, 0.28, -0.12, -0.2, 0, 0);
  const keys = []; for (let r = 0; r < 4; r++) for (let c = 0; c < 10; c++) keys.push(M4(-0.17 + c * 0.038, 0.125 + r * 0.008, 0.05 + r * 0.035, 0.026, 0.012, 0.026));
  tw.add(tinst(G.cyl(1, 1, 1, 10), '#e8e0cc', keys, null, { outline: 0.3, fog: 0.2 }));
  const pg = []; for (let i = 0; i < 24; i++) pg.push(M4(-0.5 + (i % 3) * 0.003, 0.795 + i * 0.004, 0.08, 0.21, 0.004, 0.29, (i % 5) * 0.02));
  g.add(tinst(G.box(1, 1, 1), '#f6f2e8', pg, null, { outline: 0.3, fog: 0.2 }));
  const book = put(g, tmesh(rbox(0.16, 0.035, 0.23, 0.008), '#7a2a2a', O), 0.52, 0.8, 0.1, 0, 0.3, 0);
  put(g, tmesh(G.cyl(0.05, 0.05, 0.1, 14), '#e8e0cc', O), 0.62, 0.84, -0.2);
  put(g, tmesh(G.cyl(0.08, 0.1, 0.02, 16), '#2a2a30', O), -0.62, 0.8, -0.25); put(g, tmesh(G.cyl(0.012, 0.012, 0.35, 8), '#2a2a30', O), -0.62, 0.97, -0.25); put(g, tmesh(new THREE.ConeGeometry(0.1, 0.12, 16, 1, true), '#c8a040', { ...O, side: THREE.DoubleSide }), -0.56, 1.15, -0.2, 0, 0, -0.6);
  // a coil of old rope and an ice axe on the wall (the memory of the mountain)
  put(g, tmesh(G.torus(0.22, 0.03), '#d8452f', O), -1.6, 1.7, -1.14); put(g, tmesh(G.torus(0.19, 0.03), '#d8452f', O), -1.6, 1.66, -1.12);
  const ax = makeAxe(); ax.position.set(-2.3, 1.3, -1.12); ax.rotation.z = -0.3; g.add(ax);
  g.userData = { page, book, tw };
  return g;
}
