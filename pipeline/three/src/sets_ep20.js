// 3D toon sets for Day 20 (Joan Murray, a bank manager from Charlotte, North Carolina, and a weekend skydiver: in 1999 she
// jumped from about 14,500 feet, her main parachute failed, she spun, her reserve opened at about 700 feet and collapsed,
// she hit the ground at about 80 mph on a fire ant mound; more than 200 stings; doctors believe the stings kept her heart
// going until the paramedics came; two weeks in a coma, many operations; two years later she jumped again).
// Owner rules: dense sets, no logos (plain plane, plain van with no red cross and no text, plain bank office), no flags
// (the windsock is a plain orange sock), no faces in the sky, no gore (no wounds anywhere), stylised people.
// Sets: the sky (patchwork farmland far below, clouds), the jump plane (hollow cabin with an open door), canopies (the
// failed main = a closed bag and a pilot chute streaming; the reserve and the 2001 canopy = ram-air cells that open and
// collapse), the landing field with the ant mound + live ants, the drop zone (hangar, runway, windsock), her bank office,
// the hospital room. drawMonitor(c, ph, mode) paints the heart monitor.
import * as THREE from 'three';
import { rng } from './draw.js';
import { part } from './layer.js';
import { tmesh, tinst, G, rbox } from './toon.js';
import { put, txt } from './sets_ep3.js';
import { makeExtra } from './sets_ep2.js';
import { cloud3d } from './sets3d.js';
import { terrain, forest } from './sets_ep4.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const glow = (c, op = 1, add = false) => new THREE.MeshBasicMaterial({ color: c, transparent: op < 1 || add, opacity: op, depthWrite: !(op < 1 || add), blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, fog: false });
const M4 = (x, y, z, sx, sy, sz, ry = 0, rx = 0, rz = 0) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(sx, sy, sz));
const col = (h) => new THREE.Color(h);
const plane = (g, w, h, ppm, draw, x, y, z, ry = 0, opts = { fog: 0.3 }) => { const p = part(-w / 2, -h / 2, w / 2, h / 2, ppm, draw, opts); p.position.set(x, y, z); p.rotation.y = ry; g.add(p); return p; };
// a thin cylinder stretched between two points (lines, struts); move() re-aims it
const UP = V(0, 1, 0);
export function rod(parent, r, c, ol = 0.25) {
  const m = tmesh(G.cyl(r, r, 1, 5), c, { outline: ol }); parent.add(m);
  m.userData.move = (a, b) => { const d = b.clone().sub(a), L = Math.max(1e-4, d.length()); m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(UP, d.multiplyScalar(1 / L)); m.scale.set(1, L, 1); };
  return m;
}
// merge indexed geometries (each already moved by its matrix) into one
function merge(parts) {
  const pos = [], nor = [], idx = []; let off = 0;
  for (const [geo, m] of parts) { const g = geo.clone().applyMatrix4(m); const P = g.attributes.position, N = g.attributes.normal; for (let i = 0; i < P.count; i++) { pos.push(P.getX(i), P.getY(i), P.getZ(i)); nor.push(N.getX(i), N.getY(i), N.getZ(i)); } const I = g.index; for (let i = 0; i < I.count; i++) idx.push(I.getX(i) + off); off += P.count; }
  const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); out.setIndex(idx); return out;
}
// one ant, about 3.4 units long along +z: head, thorax, abdomen, six legs, two feelers (scale it by ~0.006)
function antGeo() {
  const P = [[G.sphere(0.5, 8, 6), M4(0, 0.15, 1.05, 1, 0.8, 1.0)], [G.sphere(0.42, 8, 6), M4(0, 0.2, 0.2, 0.9, 0.8, 1.3)], [G.sphere(0.75, 9, 7), M4(0, 0.25, -1.1, 0.9, 0.75, 1.25)]];
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) P.push([G.box(0.09, 0.09, 1.0), M4(s * 0.55, 0.05, 0.2 + (i - 1) * 0.35, 1, 1, 1, s * (0.9 + (i - 1) * 0.5), 0, s * 0.4)]);
  for (const s of [-1, 1]) P.push([G.box(0.06, 0.06, 0.8), M4(s * 0.25, 0.35, 1.7, 1, 1, 1, s * 0.4, -0.4, 0)]);
  return merge(P);
}
const setInst = (g, i, m) => g.children.forEach((c) => { if (c.isInstancedMesh) c.setMatrixAt(i, m); });
const doneInst = (g) => g.children.forEach((c) => { if (c.isInstancedMesh) { c.instanceMatrix.needsUpdate = true; c.computeBoundingSphere(); } });

// ===================== THE SKY: patchwork farmland far below, cloud layers; alt(h) puts the ground h metres down =====================
export const SKY = { HIGH: 430, MID: 230, LOW: 75 };
export function makeSky20() {
  const g = new THREE.Group(), R = rng(201);
  const ground = new THREE.Group(); g.add(ground);
  put(ground, tmesh(G.box(7000, 1, 7000), '#6a8a4a', { outline: 0, fog: 0.8 }), 0, -1.2, 0);
  const F = [], FC = [], cols = ['#7a9a4a', '#a8a050', '#c8b070', '#5a8040', '#8aa858', '#b89a5a', '#6a9050', '#d0c080', '#4e7a3a', '#9a8a50', '#c0a868'];
  const S = 64;
  for (let i = -24; i < 24; i++) for (let j = -24; j < 24; j++) { const w = S * (0.7 + R() * 0.5), d = S * (0.6 + R() * 0.6); F.push(M4(i * S + (R() - 0.5) * 12, 0, j * S + (R() - 0.5) * 12, w * 0.95, 0.5, d * 0.95, (R() - 0.5) * 0.12)); FC.push(col(cols[Math.floor(R() * cols.length)])); }
  ground.add(tinst(G.box(1, 1, 1), '#ffffff', F, FC, { outline: 0.12, fog: 0.8 }));
  // hedgerows / tree clumps along field edges, farm buildings, ponds, roads, a winding creek
  const T = [], TC = []; for (let i = 0; i < 2600; i++) { const a = Math.floor(R() * 48) - 24, b = (R() - 0.5) * 48 * S; const x = R() < 0.5 ? a * S + S * 0.5 : b, z = R() < 0.5 ? b : a * S + S * 0.5; const s = 4 + R() * 6; T.push(M4(x, s * 0.4, z, s, s * 0.8, s)); TC.push(col(['#3a6a34', '#2e5a2e', '#4a7a3a', '#35602f'][i % 4])); }
  ground.add(tinst(G.sphere(1, 9, 7), '#ffffff', T, TC, { outline: 0.4, fog: 0.8 }));
  const B = [], BR = []; for (let i = 0; i < 170; i++) { const x = (R() - 0.5) * 2600, z = (R() - 0.5) * 2600, ry = R() * 3; B.push(M4(x, 3, z, 10 + R() * 8, 6, 7 + R() * 5, ry)); BR.push(M4(x, 6.6, z, 11 + R() * 8, 1.4, 9 + R() * 4, ry)); }
  ground.add(tinst(G.box(1, 1, 1), '#e8e2d6', B, null, { outline: 0.4, fog: 0.8 }));
  ground.add(tinst(G.box(1, 1, 1), '#9a3a2e', BR, null, { outline: 0.3, fog: 0.8 }));
  const P = []; for (let i = 0; i < 26; i++) P.push(M4((R() - 0.5) * 2400, 0.4, (R() - 0.5) * 2400, 14 + R() * 20, 0.2, 10 + R() * 16, R() * 3));
  ground.add(tinst(G.cyl(1, 1, 1, 18), '#5a8aa8', P, null, { outline: 0.3, fog: 0.8 }));
  const Rd = []; for (let i = -3; i <= 3; i++) { Rd.push(M4(i * S * 7 + S * 0.5, 0.35, 0, 7, 0.3, 3200)); Rd.push(M4(0, 0.36, i * S * 7 + S * 0.5, 3200, 0.3, 7)); }
  ground.add(tinst(G.box(1, 1, 1), '#b8ae98', Rd, null, { outline: 0, fog: 0.8 }));
  const Cr = []; for (let i = 0; i < 140; i++) { const z = -1600 + i * 23; Cr.push(M4(220 * Math.sin(z * 0.004) - 300 + 60 * Math.sin(z * 0.013), 0.45, z, 10, 0.3, 26, Math.cos(z * 0.004) * 0.9)); }
  ground.add(tinst(G.box(1, 1, 1), '#4a7a98', Cr, null, { outline: 0, fog: 0.8 }));
  // clouds: a deck below (shown when high), a few above (for the looks up under the canopy)
  const below = new THREE.Group(), above = new THREE.Group(); g.add(below); g.add(above);
  const cl = [];
  for (let i = 0; i < 44; i++) { const c = cloud3d(20100 + i, { outline: 0, fog: 0.3, color: i % 3 ? '#f4f0e8' : '#e2e6ec', puffs: 6 }); const s = 16 + R() * 26; c.scale.set(s * 1.5, s * 0.55, s * 1.5); const a = R() * 6.28, r = 20 + R() * 320; c.userData.p = V(Math.cos(a) * r, -60 - R() * 220, Math.sin(a) * r); c.position.copy(c.userData.p); below.add(c); cl.push(c); }
  for (let i = 0; i < 14; i++) { const c = cloud3d(20200 + i, { outline: 0, fog: 0.3, color: '#f6f2ea', puffs: 6 }); const s = 20 + R() * 24; c.scale.set(s * 1.5, s * 0.5, s * 1.5); const a = R() * 6.28, r = 80 + R() * 300; c.position.set(Math.cos(a) * r, 110 + R() * 120, Math.sin(a) * r); above.add(c); }
  // wisps: small near puffs that rush up past the jumper (speed)
  const wisp = []; for (let i = 0; i < 16; i++) { const c = cloud3d(20300 + i, { outline: 0, fog: 0.2, color: '#f6f4ee', puffs: 5 }); c.scale.setScalar(2.5 + R() * 3); c.userData.p = V((R() - 0.5) * 40, -R() * 120, (R() - 0.5) * 40); g.add(c); wisp.push(c); }
  g.userData = {
    ground, below, above,
    alt(h) { ground.position.y = -h; below.visible = h > 200; },
    // tv-driven drift: the deck rises past while falling (speed m/s), the wisps loop through
    rush(tv, speed = 12, wisps = true) {
      cl.forEach((c) => { const y = c.userData.p.y + ((tv * speed * 0.35) % 60); c.position.set(c.userData.p.x, y, c.userData.p.z); });
      wisp.forEach((c) => { c.visible = wisps; const y = ((c.userData.p.y + tv * speed) % 120 + 120) % 120 - 70; c.position.set(c.userData.p.x, y, c.userData.p.z); });
    },
  };
  return g;
}

// ===================== THE JUMP PLANE: high wing, hollow cabin, open jump door on the right (+x); origin = cabin floor =====================
export const PL = { DOOR_X: 0.64, DOOR_Z0: -0.55, DOOR_Z1: 0.38, DOOR_Y1: 1.0, LEN: 8.2 };
export function makeJumpPlane({ ol = 0.9, fog = 0.3 } = {}) {
  const g = new THREE.Group(), O = { outline: ol, fog };
  const W = '#f2f0ea', BL = '#2f5a8a', GR = '#8a929a';
  // cabin floor, roof, left wall, right wall with the door hole, back bulkhead
  put(g, tmesh(G.box(1.28, 0.06, 2.3), '#4a4a50', O), 0, -0.03, -0.15);
  put(g, tmesh(rbox(1.34, 0.08, 2.4, 0.03), W, O), 0, 1.22, -0.15);
  put(g, tmesh(G.box(0.06, 1.22, 2.3), W, O), -0.64, 0.61, -0.15);
  put(g, tmesh(G.box(0.06, 1.22, 0.75), W, O), PL.DOOR_X, 0.61, -0.925);
  put(g, tmesh(G.box(0.06, 1.22, 0.62), W, O), PL.DOOR_X, 0.61, 0.69);
  put(g, tmesh(G.box(1.28, 1.22, 0.05), '#e2ded4', O), 0, 0.61, -1.28);
  put(g, tmesh(G.box(0.06, 0.22, 0.93), W, O), PL.DOOR_X, 1.11, -0.085);
  for (const s of [-1, 1]) put(g, tmesh(G.box(0.07, 0.09, 2.3), BL, { ...O, outline: 0.3 }), s * 0.66, 0.42, -0.15);
  // door frame + the roll-up door at the top, the step outside
  put(g, tmesh(G.box(0.08, 1.0, 0.05), '#5a5e66', O), PL.DOOR_X + 0.01, 0.5, PL.DOOR_Z1);
  put(g, tmesh(G.box(0.08, 1.0, 0.05), '#5a5e66', O), PL.DOOR_X + 0.01, 0.5, PL.DOOR_Z0);
  put(g, tmesh(rbox(0.12, 0.1, 0.95, 0.03), '#d8d4ca', O), PL.DOOR_X + 0.02, 1.0, -0.085);
  put(g, tmesh(G.box(0.34, 0.03, 0.24), GR, O), PL.DOOR_X + 0.3, -0.12, 0.05);
  // cockpit: pilot seat back, the pilot's head with a headset, the panel, windscreen frame
  put(g, tmesh(rbox(0.42, 0.7, 0.1, 0.03), '#3a3a40', O), -0.3, 0.45, 0.95);
  put(g, tmesh(G.sphere(0.13, 16, 12), '#4a3428', O), -0.3, 0.95, 1.02);
  put(g, tmesh(G.torus(0.14, 0.018, Math.PI), '#2a2a2e', { outline: 0.3 }), -0.3, 0.98, 1.02, 0, Math.PI / 2, 0);
  put(g, tmesh(G.box(1.2, 0.3, 0.12), '#2a2c32', O), 0, 0.72, 1.55);
  for (let i = 0; i < 6; i++) put(g, tmesh(G.cyl(0.035, 0.035, 0.02, 12), '#e8e4da', { outline: 0.2 }), -0.45 + i * 0.18, 0.74, 1.49, Math.PI / 2);
  put(g, tmesh(G.box(1.3, 0.05, 0.05), W, O), 0, 1.2, 1.65);
  // nose, cowling, propeller (spins), tail cone, fin, stabiliser, high wing + struts, wheels
  put(g, tmesh(rbox(1.3, 1.1, 1.1, 0.25), W, O), 0, 0.55, 1.6);
  put(g, tmesh(G.cyl(0.42, 0.58, 0.9, 20), W, O), 0, 0.55, 2.4, Math.PI / 2);
  put(g, tmesh(G.cyl(0.1, 0.42, 0.25, 16), '#c8ccd0', O), 0, 0.55, 2.95, Math.PI / 2);
  const prop = new THREE.Group(); prop.position.set(0, 0.55, 3.1); g.add(prop);
  put(prop, tmesh(rbox(0.12, 1.9, 0.04, 0.02), '#2a2a2e', { outline: 0.3 }), 0, 0, 0);
  const disc = new THREE.Mesh(new THREE.CircleGeometry(0.98, 32), glow('#c8ccd0', 0.18, false)); prop.add(disc);
  put(g, tmesh(G.cyl(0.62, 0.16, 4.4, 18), W, O), 0, 0.62, -3.45, Math.PI / 2, 0, 0, 1, 1, 0.75);
  put(g, tmesh(G.box(0.2, 0.1, 4.2), BL, { ...O, outline: 0.3 }), 0, 0.42, -3.3, 0.04);
  put(g, tmesh(rbox(0.08, 1.3, 1.1, 0.03), W, O), 0, 1.35, -5.3, -0.25);
  put(g, tmesh(rbox(0.09, 0.5, 0.6, 0.03), BL, O), 0, 1.75, -5.45, -0.25);
  put(g, tmesh(rbox(3.0, 0.06, 0.8, 0.03), W, O), 0, 0.72, -5.4);
  put(g, tmesh(rbox(11.2, 0.14, 1.5, 0.06), W, O), 0, 1.34, 0.35);
  for (const s of [-1, 1]) { put(g, tmesh(rbox(1.5, 0.15, 1.52, 0.06), BL, O), s * 4.9, 1.34, 0.35); put(g, tmesh(G.cyl(0.035, 0.035, 2.4, 8), GR, O), s * 1.55, 0.72, 0.45, 0, 0, s * 1.05); }
  for (const s of [-1, 1]) { put(g, tmesh(G.cyl(0.03, 0.03, 0.8, 8), GR, O), s * 0.75, -0.3, 0.4, 0, 0, s * 0.6); put(g, tmesh(G.cyl(0.22, 0.22, 0.12, 18), '#2a2a2e', O), s * 1.0, -0.6, 0.4, 0, 0, Math.PI / 2); }
  put(g, tmesh(G.cyl(0.13, 0.13, 0.1, 14), '#2a2a2e', O), 0, -0.45, 2.3, 0, 0, Math.PI / 2);
  // inside: a padded bench on the left wall, a second jumper's gear bag, the altimeter on the wall
  put(g, tmesh(rbox(0.3, 0.12, 1.6, 0.04), '#3a4a6a', O), -0.45, 0.12, -0.35);
  put(g, tmesh(rbox(0.3, 0.4, 0.25, 0.05), '#5a3a6a', O), -0.4, 0.2, -1.1);
  put(g, tmesh(G.cyl(0.06, 0.06, 0.03, 16), '#1a1a1e', { outline: 0.2 }), -0.6, 0.95, -0.5, 0, 0, Math.PI / 2);
  g.userData = { prop, spin(tv) { prop.rotation.z = tv * 40; } };
  return g;
}

// ===================== the container (parachute pack) worn on the back; attach to a person's root =====================
export function makeContainer(c = '#2a2a34') {
  const g = new THREE.Group();
  put(g, tmesh(rbox(0.36, 0.52, 0.18, 0.06), c, { outline: 0.6 }), 0, 0, 0);
  put(g, tmesh(rbox(0.3, 0.14, 0.05, 0.03), '#3a3a46', { outline: 0.4 }), 0, 0.12, -0.1);
  put(g, tmesh(G.cyl(0.03, 0.03, 0.03, 10), '#e8b830', { outline: 0.2 }), 0.1, -0.24, -0.08, Math.PI / 2);
  return g;
}

// ===================== the failed main: a closed bag + a pilot chute streaming on the bridle (origin = her back, +y = up) =====================
export function makeStreamer() {
  const g = new THREE.Group();
  const bag = put(g, tmesh(rbox(0.36, 0.5, 0.2, 0.06), '#7a2a5a', { outline: 0.6 }), 0, 2.2, 0);
  const pc = new THREE.Group(); g.add(pc);
  put(pc, tmesh(new THREE.SphereGeometry(0.5, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), '#f2ece0', { outline: 0.6, side: THREE.DoubleSide }), 0, 0, 0);
  for (let i = 0; i < 8; i++) put(pc, tmesh(G.box(0.012, 0.012, 0.5), '#7a2a5a', { outline: 0 }), Math.cos(i * 0.785) * 0.48, 0.02, Math.sin(i * 0.785) * 0.48, 0, -i * 0.785, 0);
  const l1 = rod(g, 0.008, '#e8e4da', 0.1), l2 = rod(g, 0.008, '#e8e4da', 0.1);
  const lines = []; for (let i = 0; i < 4; i++) lines.push(rod(g, 0.006, '#e8e4da', 0));
  g.userData = {
    set(tv) {
      const sw = (a, f, p) => a * Math.sin(tv * f + p);
      const b = V(sw(0.18, 7, 0), 2.1, sw(0.15, 5.3, 1)); bag.position.copy(b); bag.rotation.set(sw(0.4, 6, 2), tv * 3, sw(0.4, 5, 0));
      const p = V(sw(0.35, 4.1, 0.5), 3.6, sw(0.3, 3.7, 2)); pc.position.copy(p); pc.rotation.set(sw(0.25, 3, 0), tv * 2, sw(0.25, 3.4, 1));
      l1.userData.move(V(0, 0.2, 0), b.clone().add(V(0, -0.22, 0))); l2.userData.move(b.clone().add(V(0, 0.22, 0)), p.clone().add(V(0, -0.15, 0)));
      lines.forEach((l, i) => l.userData.move(p.clone().add(V(0, -0.15, 0)), p.clone().add(V(Math.cos(i * 1.57) * 0.48, 0.02, Math.sin(i * 1.57) * 0.48))));
    },
  };
  return g;
}

// ===================== a ram-air canopy (7 cells) on its lines; origin = between her shoulders, +y up, +z = flying forward ==========
// set(open 0..1, crumple 0..1, tv): open grows it from a bundle, crumple deflates and folds it (the collapse)
export function makeCanopy(colors = ['#f2ece0', '#e8c040'], seed = 7) {
  const g = new THREE.Group(), R = rng(seed), N = 7, cells = [], lines = [];
  for (let i = 0; i < N; i++) { const c = tmesh(rbox(0.86, 0.34, 2.3, 0.12), colors[i % colors.length], { outline: 0.8, fog: 0.3 }); g.add(c); c.userData.r = [R() - 0.5, R() - 0.5, R() - 0.5, R()]; cells.push(c); }
  for (let i = 0; i < N * 2; i++) lines.push(rod(g, 0.006, '#4a4a50', 0));
  const ris = [rod(g, 0.014, '#2a2a34', 0.2), rod(g, 0.014, '#2a2a34', 0.2)];
  g.userData = {
    cells,
    set(open = 1, crumple = 0, tv = 0) {
      const o = Math.max(0.02, open), k = crumple, top = 4.3 * (0.35 + 0.65 * o) - 1.1 * k;
      const RA = 7.5;
      cells.forEach((c, i) => {
        const a = (i - 3) * 0.12 * (0.4 + 0.6 * o) * (1 - 0.45 * k), r = c.userData.r;
        const fl = Math.sin(tv * (9 + i) + i * 1.7) * k;
        c.position.set(RA * Math.sin(a) + r[0] * 1.2 * k + 0.2 * fl, top - RA * (1 - Math.cos(a)) + r[1] * 0.9 * k + 0.25 * fl, r[2] * 1.0 * k);
        c.rotation.set(r[0] * 1.6 * k + 0.4 * fl, r[2] * 1.2 * k, -a + r[1] * 1.8 * k);
        c.scale.set(0.3 + 0.7 * o, (0.25 + 0.75 * o) * (1 - 0.65 * k), (0.25 + 0.75 * o) * (1 - 0.45 * k));
      });
      const sh = [V(-0.17, 0.08, 0), V(0.17, 0.08, 0)], rt = [V(-0.2, 0.55, 0), V(0.2, 0.55, 0)];
      ris.forEach((l, i) => l.userData.move(sh[i], rt[i]));
      cells.forEach((c, i) => { for (let j = 0; j < 2; j++) { const end = c.position.clone().add(V(0, -0.15 * c.scale.y, (j ? -0.8 : 0.8) * c.scale.z)); lines[i * 2 + j].userData.move(rt[c.position.x < 0 ? 0 : 1], end); } });
    },
  };
  g.userData.set(1, 0, 0);
  return g;
}

// ===================== THE LANDING FIELD: a pasture, the fire ant mound at FD.MOUND, live ants; the van comes up the farm track ======
export const FD = { MOUND: V(0, 0, 0), MR: 0.75, MH: 0.34, VAN0: V(-34, 0, 22), VAN1: V(-5.5, 0, 6.5), TRACK: (t) => V(-34 + 28.5 * t, 0, 22 - 15.5 * t) };
export const fdH = (x, z) => { const r = Math.hypot(x, z); return 0.25 * Math.sin(x * 0.09) * Math.cos(z * 0.07) * Math.min(1, r / 12) + Math.max(0, r - 70) * 0.08; };
// height of the mound surface (0 outside it)
export const moundY = (x, z) => { const r = Math.hypot(x - FD.MOUND.x, z - FD.MOUND.z) / FD.MR; return r < 1 ? FD.MH * Math.sqrt(1 - r * r) : 0; };
export function makeField20() {
  const g = new THREE.Group(), R = rng(205);
  g.add(terrain(fdH, 320, 110, '#7f9e4c', 0, 0, { fog: 0.5 }));
  // grass tufts (denser near the mound), wild flowers, a dirt farm track for the van
  const tu = [], tc = []; for (let i = 0; i < 5200; i++) { const near = i < 1800; const a = R() * 6.28, r = near ? 0.8 + R() * 6 : 2 + R() * 60; const x = Math.cos(a) * r, z = Math.sin(a) * r; const s = 0.08 + R() * 0.12; tu.push(M4(x, fdH(x, z) + s * 0.4, z, s * 0.6, s * 1.6, s * 0.6, R() * 6, (R() - 0.5) * 0.4)); tc.push(col(['#6a8a3a', '#7e9e44', '#8eaa50', '#5a7a34', '#a0b058'][i % 5])); }
  g.add(tinst(G.cyl(0, 1, 1, 5), '#ffffff', tu, tc, { outline: 0.3 }));
  const fl = []; for (let i = 0; i < 400; i++) { const a = R() * 6.28, r = 2 + R() * 30, x = Math.cos(a) * r, z = Math.sin(a) * r; fl.push(M4(x, fdH(x, z) + 0.14, z, 0.03, 0.03, 0.03)); }
  g.add(tinst(G.sphere(1, 6, 5), ['#f2e070'][0], fl, null, { outline: 0.2 }));
  const tr = []; for (let i = 0; i <= 40; i++) { const p = FD.TRACK(i / 40 * 1.25 - 0.1); tr.push(M4(p.x, fdH(p.x, p.z) + 0.02, p.z, 2.0, 0.04, 2.8, Math.atan2(15.5, 28.5))); }
  g.add(tinst(G.box(1, 1, 1), '#b09a70', tr, null, { outline: 0 }));
  // the ant mound: a dome of loose red-brown soil, granules, entry holes
  put(g, tmesh(G.sphere(1, 28, 14), '#8a5034', { outline: 0.6 }), FD.MOUND.x, 0, FD.MOUND.z, 0, 0, 0, FD.MR, FD.MH, FD.MR);
  const gr = [], gc = []; for (let i = 0; i < 700; i++) { const a = R() * 6.28, r = Math.sqrt(R()) * FD.MR * 1.08, x = Math.cos(a) * r, z = Math.sin(a) * r; const s = 0.015 + R() * 0.025; gr.push(M4(x, moundY(x, z) + s * 0.3, z, s, s * 0.7, s)); gc.push(col(['#9a5a3a', '#7a4228', '#a86a44', '#6a3a24'][i % 4])); }
  g.add(tinst(G.sphere(1, 6, 5), '#ffffff', gr, gc, { outline: 0.15 }));
  for (let i = 0; i < 9; i++) { const a = i * 0.7 + 0.3, r = 0.2 + (i % 3) * 0.17, x = Math.cos(a) * r, z = Math.sin(a) * r; const h = new THREE.Mesh(new THREE.CircleGeometry(0.025, 10), glow('#2a1610')); h.rotation.x = -Math.PI / 2; h.position.set(x, moundY(x, z) + 0.006, z); g.add(h); }
  // the ants: 420 instanced little bodies; ants(tv, targets, k) swarms them over the mound and toward targets
  const NA = 420, am = [];
  for (let i = 0; i < NA; i++) am.push(M4(0, -5, 0, 0.001, 0.001, 0.001));
  const ants = tinst(antGeo(), '#3a1a10', am, null, { outline: 0.12 }); g.add(ants);
  const seeds = []; for (let i = 0; i < NA; i++) seeds.push([R(), R(), R(), R()]);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  // fence posts + wire along the far edge, a tree line round the field, a barn and silo, the drop zone hangar far off
  const fp = []; for (let i = 0; i < 40; i++) { const x = -40 + i * 2.2, z = -16 + Math.sin(i * 0.4) * 0.4; fp.push(M4(x, fdH(x, z) + 0.55, z, 0.06, 1.1, 0.06)); }
  g.add(tinst(G.box(1, 1, 1), '#6a5038', fp, null, { outline: 0.4 }));
  for (const y of [0.55, 0.95]) put(g, tmesh(G.box(88, 0.012, 0.012), '#8a8a84', { outline: 0 }), 4, y, -16);
  g.add(forest(fdH, 240, [-110, 110, -110, 110], (x, z) => Math.hypot(x, z) < 42, 2051, { scale: 1.3, pineShare: 0.55, ol: 1 }));
  put(g, tmesh(G.box(12, 6, 8), '#9a3a2e', { outline: 1, fog: 0.5 }), 34, 3, -38, 0, 0.4, 0);
  put(g, tmesh(G.box(12.6, 0.6, 8.6), '#5a5a5e', { outline: 1, fog: 0.5 }), 34, 6.2, -38, 0, 0.4, 0);
  put(g, tmesh(G.cyl(2, 2, 11, 18), '#c8ccd0', { outline: 1, fog: 0.5 }), 42, 5.5, -40);
  put(g, tmesh(G.sphere(2, 18, 10), '#a8acb0', { outline: 1, fog: 0.5 }), 42, 11, -40, 0, 0, 0, 1, 0.6, 1);
  put(g, tmesh(G.box(22, 7, 14), '#b8bcc0', { outline: 1, fog: 0.5 }), -48, 3.5, -46, 0, -0.3, 0);
  const van = makeVan(); van.position.copy(FD.VAN1); van.rotation.y = Math.atan2(28.5, -15.5); g.add(van);
  g.userData = {
    van, ants,
    // k: 0 = ants on the mound only; >0 = that share of them crawls out onto the target points (her sleeve, hand, leg)
    ants(tv, targets = [], k = 0) {
      for (let i = 0; i < NA; i++) {
        const s = seeds[i]; let x, y, z, yaw;
        const onT = targets.length && s[3] < k;
        if (onT) {
          const T = targets[i % targets.length], a = s[0] * 6.28 + tv * (0.5 + s[2] * 0.6), r = 0.04 + s[1] * 0.12;
          x = T.x + Math.cos(a) * r; z = T.z + Math.sin(a) * r; y = T.y + 0.006 + 0.02 * s[2]; yaw = -a;
        } else {
          const a = s[0] * 6.28 + tv * (0.3 + s[2] * 0.5) * (s[3] < 0.5 ? 1 : -1), r = Math.sqrt(s[1]) * FD.MR * (0.95 + 0.25 * k);
          x = FD.MOUND.x + Math.cos(a) * r; z = FD.MOUND.z + Math.sin(a) * r; y = moundY(x, z) + 0.008; yaw = -a + (s[3] < 0.5 ? 0 : Math.PI);
        }
        e.set(0, yaw, 0); q.setFromEuler(e); m.compose(V(x, y, z), q, V(0.0065, 0.0065, 0.0065)); setInst(ants, i, m);
      }
      doneInst(ants);
    },
  };
  g.userData.ants(0);
  return g;
}

// a plain white van with an orange stripe and a light bar (no cross, no words)
export function makeVan() {
  const g = new THREE.Group(), O = { outline: 0.9, fog: 0.4 };
  put(g, tmesh(rbox(2.1, 1.9, 4.8, 0.12), '#f2f0ea', O), 0, 1.35, -0.3);
  put(g, tmesh(rbox(2.0, 1.1, 1.4, 0.15), '#f2f0ea', O), 0, 0.95, 2.6);
  for (const s of [-1, 1]) put(g, tmesh(G.box(0.02, 0.22, 4.7), '#e8743b', { outline: 0 }), s * 1.06, 1.1, -0.3);
  put(g, tmesh(G.box(1.9, 0.5, 0.05), '#7a9ab0', { outline: 0.4 }), 0, 1.35, 3.28, -0.35);
  for (const s of [-1, 1]) put(g, tmesh(G.box(0.03, 0.42, 0.7), '#7a9ab0', { outline: 0.3 }), s * 1.01, 1.3, 2.55);
  const lights = [];
  for (const s of [-1, 1]) { const l = new THREE.Mesh(G.box(0.5, 0.14, 0.24), glow(s < 0 ? '#ff4a3a' : '#f4f4ff')); l.position.set(s * 0.45, 2.37, 1.4); g.add(l); lights.push(l); }
  put(g, tmesh(G.box(1.5, 0.08, 0.3), '#2a2a2e', { outline: 0.3 }), 0, 2.31, 1.4);
  for (const [x, z] of [[-0.95, 2.2], [0.95, 2.2], [-0.95, -1.8], [0.95, -1.8]]) put(g, tmesh(G.cyl(0.38, 0.38, 0.28, 18), '#22252a', O), x, 0.38, z, 0, 0, Math.PI / 2);
  put(g, tmesh(G.box(1.9, 0.18, 0.12), '#8a8e94', O), 0, 0.5, 3.32);
  for (const s of [-1, 1]) { const h = new THREE.Mesh(new THREE.CircleGeometry(0.13, 14), glow('#fff6d8')); h.position.set(s * 0.72, 0.85, 3.31); g.add(h); }
  g.userData = { lights, flash(tv) { lights.forEach((l, i) => { l.visible = Math.sin(tv * 14 + i * Math.PI) > 0; }); } };
  return g;
}

// ===================== THE DROP ZONE: grass runway, hangar with the packing mats, windsock, parked plane, cars, people =====================
export const DZ = { GEAR: V(0, 0, 0), PLANE: V(9, 0.65, -7), SOCK: V(-12, 0, 6) };
export function makeDZ() {
  const g = new THREE.Group(), R = rng(207);
  const H = (x, z) => 0.15 * Math.sin(x * 0.07) * Math.cos(z * 0.05) * Math.min(1, Math.hypot(x, z) / 15);
  g.add(terrain(H, 320, 90, '#86a452', 0, 0, { fog: 0.5 }));
  const rw = put(g, tmesh(G.box(14, 0.03, 220), '#9cb860', { outline: 0 }), 18, 0.05, -20, 0, 0.12, 0);
  const tu = []; for (let i = 0; i < 2400; i++) { const x = (R() - 0.5) * 80, z = (R() - 0.5) * 80, s = 0.08 + R() * 0.1; tu.push(M4(x, H(x, z) + s * 0.4, z, s * 0.6, s * 1.4, s * 0.6, R() * 6)); }
  g.add(tinst(G.cyl(0, 1, 1, 5), '#6e8e3e', tu, null, { outline: 0.3 }));
  // hangar: open front (+z), back + side walls, sloped roof, packing mats, gear on racks, a bench, a table
  const hg = new THREE.Group(); hg.position.set(-3, 0, -8); g.add(hg);
  put(hg, tmesh(G.box(14, 5, 0.2), '#c8ccd0', { outline: 1 }), 0, 2.5, -4);
  for (const s of [-1, 1]) put(hg, tmesh(G.box(0.2, 5, 8), '#c0c4c8', { outline: 1 }), s * 7, 2.5, 0);
  put(hg, tmesh(G.box(14.6, 0.25, 8.6), '#8a9298', { outline: 1 }), 0, 5.4, 0, 0.12);
  for (let i = 0; i < 8; i++) put(hg, tmesh(G.box(0.08, 5, 0.06), '#9aa2a8', { outline: 0.4 }), -6.4 + i * 1.83, 2.5, -3.88);
  put(hg, tmesh(G.box(13.6, 0.04, 7.6), '#7a7e84', { outline: 0 }), 0, 0.02, 0);
  for (let i = 0; i < 4; i++) put(hg, tmesh(G.box(1.2, 0.04, 2.8), ['#3a6aa8', '#e8743b', '#3a8a6a', '#a83a5a'][i], { outline: 0.3 }), -4.5 + i * 2.2, 0.05, -1.2);
  for (let i = 0; i < 9; i++) { put(hg, tmesh(rbox(0.36, 0.5, 0.18, 0.06), ['#2a2a34', '#5a3a6a', '#2a4a6a', '#6a2a2a'][i % 4], { outline: 0.5 }), -5.8 + i * 0.42, 1.55, -3.7); }
  put(hg, tmesh(G.box(4.2, 0.05, 0.3), '#6a5038', { outline: 0.4 }), -4.1, 1.28, -3.72);
  put(hg, tmesh(rbox(2.4, 0.08, 0.9, 0.03), '#8a6a48', { outline: 0.5 }), 3.4, 0.8, -2.8);
  for (const [x, z] of [[2.3, -3.15], [4.5, -3.15], [2.3, -2.45], [4.5, -2.45]]) put(hg, tmesh(G.box(0.06, 0.8, 0.06), '#5a4030', { outline: 0.3 }), x, 0.4, z);
  for (let i = 0; i < 5; i++) put(hg, tmesh(rbox(0.3, 0.2, 0.22, 0.05), ['#e8e4da', '#2a2a34', '#e8b830', '#3a6aa8', '#c8ccd0'][i], { outline: 0.4 }), 2.5 + i * 0.45, 0.94, -2.8);
  put(hg, tmesh(rbox(3, 0.1, 0.5, 0.03), '#6a5038', { outline: 0.4 }), -3, 0.45, 2.6);
  // windsock: a plain pole and an orange-and-white striped sock (not a flag)
  const sk = new THREE.Group(); sk.position.copy(DZ.SOCK); g.add(sk);
  put(sk, tmesh(G.cyl(0.05, 0.06, 6, 10), '#d8d8d8', { outline: 0.5 }), 0, 3, 0);
  const sock = new THREE.Group(); sock.position.set(0, 5.9, 0); sk.add(sock);
  for (let i = 0; i < 5; i++) put(sock, tmesh(G.cyl(0.32 - i * 0.045, 0.32 - (i + 1) * 0.045, 0.5, 14, 1), i % 2 ? '#f2f0ea' : '#e8743b', { outline: 0.4 }), 0, 0, 0.25 + i * 0.5, Math.PI / 2);
  // parked jump plane, two cars, picnic tables, trees round the edge, people in jumpsuits
  const pl = makeJumpPlane({ ol: 1 }); pl.position.copy(DZ.PLANE); pl.rotation.y = -2.4; g.add(pl);
  for (const [x, z, c] of [[-14, -2, '#7a2a2a'], [-14, 2.6, '#2a4a7a'], [-13, 8, '#c8b070']]) { const car = new THREE.Group(); car.position.set(x, 0, z); car.rotation.y = Math.PI / 2; g.add(car); put(car, tmesh(rbox(1.8, 0.7, 4.2, 0.15), c, { outline: 0.8 }), 0, 0.6, 0); put(car, tmesh(rbox(1.6, 0.55, 2.2, 0.15), '#7a9ab0', { outline: 0.6 }), 0, 1.15, -0.2); for (const [a, b] of [[-0.85, 1.3], [0.85, 1.3], [-0.85, -1.3], [0.85, -1.3]]) put(car, tmesh(G.cyl(0.32, 0.32, 0.22, 14), '#22252a', { outline: 0.5 }), a, 0.32, b, 0, 0, Math.PI / 2); }
  for (const [x, z] of [[6, 5], [8.5, 7.5]]) { put(g, tmesh(rbox(1.8, 0.06, 0.8, 0.02), '#8a6a48', { outline: 0.5 }), x, 0.75, z); for (const s of [-1, 1]) put(g, tmesh(rbox(1.8, 0.05, 0.3, 0.02), '#8a6a48', { outline: 0.4 }), x, 0.45, z + s * 0.6); }
  g.add(forest(H, 220, [-120, 120, -120, 120], (x, z) => Math.hypot(x, z) < 34 || Math.abs(x - 18 - (z + 20) * 0.12) < 12, 2071, { scale: 1.3, ol: 1 }));
  const extras = [];
  for (const [x, z, ry, c] of [[-6.5, -6, 0.4, '#3a6aa8'], [-5, -7.5, -0.6, '#e8743b'], [1.5, -9, 0.2, '#3a8a6a'], [4.2, 3.5, 2.6, '#5a3a6a'], [-9, 1, 1.2, '#c8b070']]) { const e = makeExtra(2070 + extras.length, { coat: c, trousers: c, hair: ['#3a2a22', '#8a6a40', '#1a1416'][extras.length % 3] }); e.position.set(x, 0, z); e.rotation.y = ry; g.add(e); extras.push(e); }
  g.userData = { sock, plane: pl, extras, wind(tv) { sock.rotation.set(0.05 * Math.sin(tv * 3), 0.6 + 0.12 * Math.sin(tv * 1.3), 0); pl.userData.spin(0); } };
  return g;
}

// ===================== HER BANK OFFICE (1999): desk, a beige computer, papers, a window over a city of plain towers =====================
export const OFF = { DESK: V(0, 0.78, -0.4), CHAIR: V(0, 0, -1.02), SEAT_Y: 0.5, WIN_Z: -2.9, PHOTO: V(-2.38, 1.55, -1.2) };
export function makeOffice20() {
  const g = new THREE.Group(), R = rng(209), O = { outline: 0.7, fog: 0.3 };
  const floor = part(-4, -4, 4, 4, 40, (c) => { c.fillStyle = '#7a6a5a'; c.fillRect(-4, -4, 8, 8); c.fillStyle = 'rgba(40,30,20,0.12)'; for (let i = 0; i < 40; i++) c.fillRect(-4, -4 + i * 0.2, 8, 0.012); }, { fog: 0.2 });
  floor.rotation.x = -Math.PI / 2; g.add(floor);
  put(g, tmesh(G.box(8, 3, 0.1), '#d8d2c4', O), 0, 1.5, 3.2);
  put(g, tmesh(G.box(0.1, 3, 6.2), '#d4cebf', O), -2.5, 1.5, 0.1);
  put(g, tmesh(G.box(0.1, 3, 6.2), '#d4cebf', O), 2.5, 1.5, 0.1);
  put(g, tmesh(G.box(5.1, 0.12, 6.4), '#ece8de', { outline: 0 }), 0, 3.0, 0.1);
  // the window wall: frame + mullions, a city of plain towers outside (no signs), blinds at the top
  for (const [x, w] of [[-2.05, 0.9], [2.05, 0.9]]) put(g, tmesh(G.box(w, 3, 0.1), '#d8d2c4', O), x, 1.5, OFF.WIN_Z);
  put(g, tmesh(G.box(3.2, 0.7, 0.1), '#d8d2c4', O), 0, 0.35, OFF.WIN_Z); put(g, tmesh(G.box(3.2, 0.35, 0.1), '#d8d2c4', O), 0, 2.83, OFF.WIN_Z);
  for (const x of [-1.6, -0.53, 0.53, 1.6]) put(g, tmesh(G.box(0.07, 2.0, 0.08), '#8a8e94', { outline: 0.4 }), x, 1.7, OFF.WIN_Z + 0.02);
  for (let i = 0; i < 8; i++) put(g, tmesh(G.box(3.2, 0.025, 0.04), '#ece8de', { outline: 0.15 }), 0, 2.6 - i * 0.03, OFF.WIN_Z + 0.08);
  const city = new THREE.Group(); city.position.set(0, -14, -40); g.add(city);
  const tw = [], tc = [];
  for (let i = 0; i < 60; i++) { const x = (R() - 0.5) * 90, z = -R() * 50, w = 4 + R() * 6, h = 14 + R() * (Math.abs(x) < 18 ? 46 : 22); tw.push(M4(x, h / 2, z, w, h, w * (0.8 + R() * 0.4))); tc.push(col(['#a8b4c0', '#c0c4c4', '#8a9aa8', '#b8aa98', '#d0ccc0'][i % 5])); }
  city.add(tinst(G.box(1, 1, 1), '#ffffff', tw, tc, { outline: 0.9, fog: 0.5 }));
  const wn = []; for (let i = 0; i < 900; i++) { const b = tw[i % tw.length], p = new THREE.Vector3(), s = new THREE.Vector3(); b.decompose(p, new THREE.Quaternion(), s); const y = p.y - s.y / 2 + 2 + R() * (s.y - 4); wn.push(M4(p.x + (R() - 0.5) * s.x * 0.8, y, p.z + s.z / 2 + 0.05, 0.6, 0.5, 0.05)); }
  city.add(tinst(G.box(1, 1, 1), '#5a6a7a', wn, null, { outline: 0, fog: 0.5 }));
  // desk with papers, a beige monitor + keyboard, a phone, a pen cup, a plain nameplate, an in-tray
  put(g, tmesh(rbox(2.0, 0.08, 0.95, 0.02), '#6a4a34', O), OFF.DESK.x, OFF.DESK.y - 0.04, OFF.DESK.z);
  for (const s of [-1, 1]) put(g, tmesh(G.box(0.5, 0.74, 0.88), '#5a3e2c', O), s * 0.72, 0.37, OFF.DESK.z);
  put(g, tmesh(rbox(0.42, 0.36, 0.4, 0.04), '#d8d0bc', O), -0.55, OFF.DESK.y + 0.22, OFF.DESK.z - 0.0);
  plane(g, 0.32, 0.24, 400, (c) => { c.fillStyle = '#2a4a6a'; c.fillRect(-0.16, -0.12, 0.32, 0.24); c.fillStyle = '#8ab0d0'; for (let i = 0; i < 7; i++) c.fillRect(-0.13, 0.08 - i * 0.03, 0.12 + (i % 3) * 0.05, 0.012); }, -0.55, OFF.DESK.y + 0.24, OFF.DESK.z - 0.202, Math.PI, { fog: 0 });
  put(g, tmesh(rbox(0.42, 0.03, 0.15, 0.01), '#d8d0bc', { outline: 0.3 }), -0.4, OFF.DESK.y + 0.015, OFF.DESK.z - 0.32);
  put(g, tmesh(rbox(0.2, 0.08, 0.22, 0.03), '#2a2a2e', { outline: 0.4 }), 0.7, OFF.DESK.y + 0.04, OFF.DESK.z - 0.1);
  put(g, tmesh(G.cyl(0.04, 0.04, 0.1, 12), '#3a5a6a', { outline: 0.3 }), 0.45, OFF.DESK.y + 0.05, OFF.DESK.z - 0.3);
  const papers = []; for (let i = 0; i < 4; i++) papers.push(put(g, tmesh(G.box(0.21, 0.004, 0.29), '#f6f2e8', { outline: 0.15 }), 0.15 + i * 0.03, OFF.DESK.y + 0.003 + i * 0.002, OFF.DESK.z - 0.12 - i * 0.01, 0, 0.1 - i * 0.12, 0));
  put(g, tmesh(rbox(0.3, 0.06, 0.24, 0.01), '#4a4a50', { outline: 0.3 }), 0.72, OFF.DESK.y + 0.03, OFF.DESK.z + 0.22);
  plane(g, 0.3, 0.07, 600, (c) => { c.fillStyle = '#3a2e22'; c.fillRect(-0.15, -0.035, 0.3, 0.07); txt(c, 'J. MURRAY', 0, 0, 0.03, '#e8d8a8'); }, 0.0, OFF.DESK.y + 0.04, OFF.DESK.z + 0.47, 0, { fog: 0 });
  // her chair (seat at SEAT_Y), two guest chairs, a bookcase, a file cabinet, a plant, a framed photo of a canopy (her hobby)
  put(g, tmesh(rbox(0.52, 0.08, 0.5, 0.03), '#2a2a34', O), OFF.CHAIR.x, OFF.SEAT_Y - 0.04, OFF.CHAIR.z);
  put(g, tmesh(rbox(0.5, 0.62, 0.08, 0.04), '#2a2a34', O), OFF.CHAIR.x, OFF.SEAT_Y + 0.36, OFF.CHAIR.z - 0.27, 0.1);
  put(g, tmesh(G.cyl(0.03, 0.03, 0.42, 8), '#5a5e66', { outline: 0.3 }), OFF.CHAIR.x, 0.25, OFF.CHAIR.z);
  for (const s of [-1, 1]) { const x = s * 0.55, z = 0.75; put(g, tmesh(rbox(0.5, 0.08, 0.5, 0.03), '#7a3a2e', O), x, 0.46, z); put(g, tmesh(rbox(0.5, 0.5, 0.08, 0.03), '#7a3a2e', O), x, 0.75, z + 0.25); for (const [a, b] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) put(g, tmesh(G.box(0.04, 0.44, 0.04), '#3a2a22', { outline: 0.3 }), x + a, 0.22, z + b); }
  const bc = new THREE.Group(); bc.position.set(2.25, 0, -1.4); bc.rotation.y = -Math.PI / 2; g.add(bc);
  put(bc, tmesh(G.box(1.6, 2.1, 0.4), '#5a3e2c', O), 0, 1.05, 0);
  for (let s = 0; s < 4; s++) for (let i = 0; i < 12; i++) put(bc, tmesh(G.box(0.08 + R() * 0.04, 0.32, 0.26), ['#7a2a2a', '#2a4a6a', '#3a6a4a', '#c8b070', '#4a3a5a'][(i + s) % 5], { outline: 0.25 }), -0.68 + i * 0.12, 0.3 + s * 0.5, 0.05);
  put(g, tmesh(G.box(0.5, 1.3, 0.6), '#8a8e94', O), -2.15, 0.65, 1.8);
  put(g, tmesh(G.cyl(0.2, 0.15, 0.36, 14), '#a86a44', O), 1.9, 0.18, 1.0);
  const lv = []; for (let i = 0; i < 26; i++) { const a = i * 2.4, h = 0.4 + (i % 7) * 0.12; lv.push(M4(1.9 + Math.cos(a) * 0.15, 0.36 + h, 1.0 + Math.sin(a) * 0.15, 0.09, h, 0.03, a, 0.2 * Math.cos(a), 0.2 * Math.sin(a))); }
  g.add(tinst(G.sphere(1, 8, 6), '#4a7a3a', lv, null, { outline: 0.3 }));
  plane(g, 0.7, 0.52, 300, (c) => { c.fillStyle = '#3a2e22'; c.fillRect(-0.35, -0.26, 0.7, 0.52); c.fillStyle = '#9acbe8'; c.fillRect(-0.31, -0.22, 0.62, 0.44); c.fillStyle = '#7a9a4a'; c.fillRect(-0.31, -0.22, 0.62, 0.12); c.fillStyle = '#e8c040'; c.beginPath(); c.ellipse(0, 0.1, 0.2, 0.06, 0, Math.PI, 0); c.fill(); c.fillStyle = '#f2ece0'; c.fillRect(-0.03, 0.1, 0.06, 0.012); c.strokeStyle = '#3a3a40'; c.lineWidth = 0.004; c.beginPath(); c.moveTo(-0.19, 0.1); c.lineTo(0, -0.03); c.lineTo(0.19, 0.1); c.stroke(); c.fillStyle = '#2a4a6a'; c.fillRect(-0.012, -0.05, 0.024, 0.03); }, OFF.PHOTO.x + 0.06, OFF.PHOTO.y, OFF.PHOTO.z, Math.PI / 2, { fog: 0 });
  plane(g, 0.6, 0.45, 200, (c) => { c.fillStyle = '#5a3e2c'; c.fillRect(-0.3, -0.225, 0.6, 0.45); c.fillStyle = '#c8b090'; c.fillRect(-0.26, -0.185, 0.52, 0.37); c.fillStyle = '#7a8a6a'; c.fillRect(-0.26, -0.185, 0.52, 0.15); }, -2.44, 1.6, 0.6, Math.PI / 2, { fog: 0 });
  put(g, tmesh(G.box(0.9, 2.1, 0.06), '#8a6a48', O), 1.3, 1.05, 3.15);
  g.userData = { papers };
  return g;
}

// ===================== THE HOSPITAL ROOM: bed (mattress top HO.BED_Y), heart monitor, IV, window with summer trees, flowers =====================
export const HO = { BED: V(0, 0, 0), BED_Y: 0.72, PILLOW_Z: -0.8, MON: V(-0.95, 1.55, -0.95), WIN: V(1.6, 1.6, -2.4) };
export function drawMonitor(c, ph = 0, mode = 0) {
  c.fillStyle = '#10181c'; c.fillRect(-0.2, -0.14, 0.4, 0.28);
  c.strokeStyle = '#1e3a34'; c.lineWidth = 0.002; for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(-0.19, -0.12 + i * 0.035); c.lineTo(0.19, -0.12 + i * 0.035); c.stroke(); }
  c.strokeStyle = mode === 2 ? '#e8e070' : '#5ae890'; c.lineWidth = 0.006; c.beginPath();
  for (let i = 0; i <= 120; i++) { const x = -0.19 + i * 0.38 / 120; const t = ((i / 120) * 3 + ph) % 1; const beat = t < 0.06 ? Math.sin(t / 0.06 * Math.PI) * (t < 0.03 ? 1 : -0.4) : 0; const y = 0.02 + beat * 0.07 + (t > 0.25 && t < 0.35 ? 0.012 * Math.sin((t - 0.25) / 0.1 * Math.PI) : 0); if (i) c.lineTo(x, y); else c.moveTo(x, y); }
  c.stroke();
  c.strokeStyle = '#4ab0e8'; c.lineWidth = 0.004; c.beginPath(); for (let i = 0; i <= 80; i++) { const x = -0.19 + i * 0.38 / 80; const y = -0.07 + 0.015 * Math.sin(i * 0.25 + ph * 6); if (i) c.lineTo(x, y); else c.moveTo(x, y); } c.stroke();
}
export function makeHosp20() {
  const g = new THREE.Group(), R = rng(211), O = { outline: 0.6, fog: 0.2 };
  const floor = part(-4, -4, 4, 4, 50, (c) => { c.fillStyle = '#d8d2c0'; c.fillRect(-4, -4, 8, 8); c.fillStyle = '#c8c0aa'; for (let x = -4; x < 4; x += 0.4) for (let y = -4; y < 4; y += 0.4) if ((Math.round(x * 2.5) + Math.round(y * 2.5)) % 2) c.fillRect(x, y, 0.4, 0.4); }, { fog: 0.1 });
  floor.rotation.x = -Math.PI / 2; g.add(floor);
  put(g, tmesh(G.box(0.1, 3, 6.5), '#dfe8e2', O), -2.2, 1.5, 0.6);
  put(g, tmesh(G.box(0.1, 3, 6.5), '#dfe8e2', O), 2.6, 1.5, 0.6);
  put(g, tmesh(G.box(4.9, 3.1, 0.1), '#dfe8e2', { outline: 0 }), 0.2, 1.5, 3.8);
  put(g, tmesh(G.box(5, 0.9, 0.04), '#a9c4b6', { outline: 0 }), 0.2, 0.45, -2.42);
  // back wall with a window hole (pieces), summer trees and low buildings outside
  put(g, tmesh(G.box(2.9, 3, 0.1), '#dfe8e2', O), -0.75, 1.5, -2.5);
  put(g, tmesh(G.box(0.5, 3, 0.1), '#dfe8e2', O), 2.35, 1.5, -2.5);
  put(g, tmesh(G.box(1.6, 0.85, 0.1), '#dfe8e2', O), 1.4 + 0.0, 0.42, -2.5); put(g, tmesh(G.box(1.6, 0.65, 0.1), '#dfe8e2', O), 1.4, 2.68, -2.5);
  for (const x of [0.62, 1.4, 2.18]) put(g, tmesh(G.box(0.06, 1.5, 0.08), '#f4efe6', { outline: 0.3 }), x, 1.6, -2.46);
  for (const s of [-1, 1]) put(g, tmesh(G.box(0.36, 2.0, 0.05), '#b8d0c8', { outline: 0.3 }), 1.4 + s * 1.0, 1.55, -2.38);
  const out = new THREE.Group(); out.position.set(1.4, -3, -18); g.add(out);
  put(out, tmesh(G.box(60, 0.2, 30), '#7a9a4a', { outline: 0 }), 0, 0, -6);
  for (let i = 0; i < 9; i++) put(out, tmesh(G.box(5 + R() * 4, 4 + R() * 6, 4), ['#c8b8a0', '#a8b4c0', '#d0c4b0'][i % 3], { outline: 1, fog: 0.5 }), -16 + i * 4.2, 3, -10 - R() * 6);
  const tr = [], tc = []; for (let i = 0; i < 26; i++) { const x = (R() - 0.5) * 34, z = 2 - R() * 8, s = 1.6 + R() * 1.4; tr.push(M4(x, 3 + s * 0.6, z, s, s * 1.1, s)); tc.push(col(['#4a7a3a', '#5a8a44', '#3e6a34'][i % 3])); }
  out.add(tinst(G.sphere(1, 12, 9), '#ffffff', tr, tc, { outline: 0.9, fog: 0.4 }));
  // bed
  const bed = new THREE.Group(); bed.position.copy(HO.BED); g.add(bed);
  put(bed, tmesh(rbox(1.0, 0.1, 2.1, 0.03), '#b9c3bd', O), 0, 0.5, 0);
  for (const [x, z] of [[-0.45, -1.0], [0.45, -1.0], [-0.45, 1.0], [0.45, 1.0]]) put(bed, tmesh(G.cyl(0.03, 0.03, 0.5), '#8f9aa0', { outline: 0.4 }), x, 0.25, z);
  put(bed, tmesh(G.box(1.0, 0.8, 0.05), '#b9c3bd', O), 0, 0.85, -1.05);
  put(bed, tmesh(G.box(1.0, 0.45, 0.05), '#b9c3bd', O), 0, 0.72, 1.05);
  put(bed, tmesh(rbox(0.95, 0.15, 2.0, 0.06), '#f4efe6', O), 0, 0.62, 0);
  put(bed, tmesh(rbox(0.6, 0.14, 0.38, 0.07), '#f4f6f8', O), 0, 0.74, HO.PILLOW_Z);
  for (const s of [-1, 1]) put(bed, tmesh(G.box(0.03, 0.18, 0.9), '#c8ccd0', { outline: 0.3 }), s * 0.5, 0.82, -0.3);
  const blanket = put(bed, tmesh(rbox(1.0, 0.08, 1.35, 0.04), '#9cc7cf', O), 0, 0.74, 0.32);
  const foot = put(bed, tmesh(rbox(1.02, 0.26, 0.42, 0.08), '#9cc7cf', O), 0, 0.86, 0.86); foot.visible = false; // the blanket over her feet
  // monitor on a stand (canvas screen), IV pole + bag, side table with flowers and cards, a chair, a curtain, a clock
  put(g, tmesh(G.cyl(0.025, 0.025, 1.4, 8), '#8f9aa0', { outline: 0.3 }), HO.MON.x, 0.7, HO.MON.z);
  put(g, tmesh(G.cyl(0.25, 0.25, 0.03, 5), '#8f9aa0', { outline: 0.3 }), HO.MON.x, 0.02, HO.MON.z);
  const mon = new THREE.Group(); mon.position.copy(HO.MON); mon.rotation.y = 0.5; g.add(mon);
  put(mon, tmesh(rbox(0.48, 0.36, 0.14, 0.03), '#d8dcd8', O), 0, 0, -0.04);
  const screen = part(-0.2, -0.14, 0.2, 0.14, 1200, (c) => drawMonitor(c, 0, 0), { fog: 0 });
  screen.position.set(0, 0, 0.035); mon.add(screen);
  put(g, tmesh(G.cyl(0.015, 0.015, 1.9), '#8f9aa0', { outline: 0.4 }), 0.75, 0.95, -0.95);
  put(g, tmesh(rbox(0.14, 0.22, 0.05, 0.03), '#e3ecef', { outline: 0.4 }), 0.75, 1.75, -0.95);
  put(g, tmesh(rbox(0.5, 0.6, 0.45, 0.02), '#e3ddd0', O), 1.0, 0.3, -1.6);
  put(g, tmesh(G.cyl(0.07, 0.05, 0.22, 14), '#5f9b98', { outline: 0.4 }), 0.9, 0.72, -1.65);
  for (let i = 0; i < 8; i++) put(g, tmesh(G.sphere(0.05, 10, 8), ['#e8743b', '#f5cf5a', '#d8452f', '#c9a0c0'][i % 4], { outline: 0.3 }), 0.9 + Math.cos(i) * 0.07, 0.9 + (i % 2) * 0.05, -1.65 + Math.sin(i) * 0.07);
  for (let i = 0; i < 3; i++) put(g, tmesh(G.box(0.1, 0.13, 0.005), ['#f5cf5a', '#9cc7cf', '#e8743b'][i], { outline: 0.25 }), 1.08 + i * 0.06, 0.66, -1.5 - i * 0.04, -0.2, 0.3 - i * 0.2, 0);
  put(g, tmesh(rbox(0.5, 0.06, 0.5, 0.02), '#8a5a3c', O), 1.4, 0.46, 0.6);
  put(g, tmesh(rbox(0.5, 0.5, 0.05, 0.02), '#8a5a3c', O), 1.65, 0.74, 0.6, 0, Math.PI / 2, 0);
  for (const [x, z] of [[1.2, 0.4], [1.6, 0.4], [1.2, 0.8], [1.6, 0.8]]) put(g, tmesh(G.box(0.04, 0.46, 0.04), '#4a3328', { outline: 0.3 }), x, 0.23, z);
  put(g, tmesh(G.cyl(0.015, 0.015, 3.6), '#8f9aa0', { outline: 0.3 }), 0.2, 2.6, 1.5, 0, 0, Math.PI / 2);
  for (let i = 0; i < 7; i++) put(g, tmesh(G.box(0.26, 1.8, 0.03), '#e8dcc4', { outline: 0.3 }), -2.0 + i * 0.13, 1.7, 1.5, 0, 0.5, 0);
  put(g, tmesh(G.cyl(0.18, 0.18, 0.04, 24), '#f4f2ec', { outline: 0.4 }), -2.14, 2.3, -0.5, 0, 0, Math.PI / 2);
  // a walking frame by the wall (for "month after month"), a wall cabinet, a sink
  const frame = new THREE.Group(); frame.position.set(1.7, 0, 2.2); g.add(frame);
  for (const [x, z] of [[-0.25, -0.2], [0.25, -0.2], [-0.25, 0.2], [0.25, 0.2]]) put(frame, tmesh(G.cyl(0.015, 0.015, 0.85, 8), '#a8acb0', { outline: 0.3 }), x, 0.42, z);
  for (const s of [-1, 1]) put(frame, tmesh(G.cyl(0.02, 0.02, 0.44, 8), '#5a5e66', { outline: 0.3 }), s * 0.25, 0.86, 0, Math.PI / 2);
  put(frame, tmesh(G.cyl(0.015, 0.015, 0.5, 8), '#a8acb0', { outline: 0.3 }), 0, 0.84, -0.2, 0, 0, Math.PI / 2);
  put(g, tmesh(G.box(1.2, 0.7, 0.35), '#e8ecea', O), -1.4, 2.1, -2.3);
  put(g, tmesh(rbox(0.6, 0.15, 0.45, 0.03), '#f4f6f8', O), -1.85, 0.85, 2.8);
  g.userData = { bed, blanket, foot, screen, frame };
  return g;
}
