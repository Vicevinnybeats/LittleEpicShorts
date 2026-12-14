// 3D toon sets for Day 6 (Nicholas Alkemade, RAF tail gunner, fell about 18,000 ft without a parachute into pine
// trees and snow, March 1944). Owner rules: dense backgrounds, no faces in clouds or skies, no victims shown (only
// Nick, the villagers and the officers), no gore (burns = smoke), no national insignia, roundels, crosses or flags:
// every aircraft and uniform is plain. Reusable later: 4-engine bomber, twin-engine fighter, night sky with cloud
// deck, rear gun turret interior, snowy pine forest, village, office, crash wreck in snow, a paper certificate.
import * as THREE from 'three';
import { rng } from './draw.js';
import { part } from './layer.js';
import { tmesh, tinst, G, rbox } from './toon.js';
import { put, txt, makeStars } from './sets_ep3.js';
import { cloud3d } from './sets3d.js';
import { terrain, makeFlames, makeSmoke } from './sets_ep4.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const glow = (col, op = 1, add = false) => new THREE.MeshBasicMaterial({ color: col, transparent: op < 1 || add, opacity: op, depthWrite: !(op < 1 || add), blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, fog: false });
const M4 = (x, y, z, sx, sy, sz, ry = 0, rx = 0, rz = 0) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(sx, sy, sz));
const GLASS = () => new THREE.MeshBasicMaterial({ color: '#a8d0dc', transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide });
function strut(parent, a, b, r, col, ol = 0.4) {
  const d = b.clone().sub(a), L = d.length(); const m = tmesh(G.cyl(r, r, L, 6), col, { outline: ol });
  m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); parent.add(m); return m;
}
// a tapered wing panel (top view trapezoid) extruded to a thickness; root at x = 0, tip at x = span (sign s)
function wingGeo(span, rootC, tipC, th, sweep = 0) {
  const sh = new THREE.Shape(); sh.moveTo(0, -rootC / 2); sh.lineTo(span, -tipC / 2 + sweep); sh.lineTo(span, tipC / 2 + sweep); sh.lineTo(0, rootC / 2); sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, { depth: th, bevelEnabled: true, bevelSize: th * 0.3, bevelThickness: th * 0.3, bevelSegments: 2 });
  g.rotateX(Math.PI / 2); g.translate(0, th / 2, 0); return g; // shape y -> world z
}
function prop(r = 1.7, col = '#1d1d22') {
  const p = new THREE.Group();
  put(p, tmesh(G.sphere(0.32, 14, 10), col, { outline: 0.5 }), 0, 0, -0.1, 0, 0, 0, 1, 1, 1.5);
  for (let i = 0; i < 3; i++) { const b = new THREE.Group(); b.rotation.z = (i / 3) * Math.PI * 2; p.add(b); put(b, tmesh(G.box(0.22, r, 0.05), col, { outline: 0.4 }), 0, r / 2, 0, 0, 0.25, 0); }
  const disc = new THREE.Mesh(new THREE.CircleGeometry(r, 32), glow('#c8ccd0', 0.1)); disc.material.side = THREE.DoubleSide; p.add(disc); p.userData.disc = disc;
  return p;
}

// ===================== 4-ENGINE NIGHT BOMBER (plain, no markings). Nose toward -z, tail +z, origin at the wing root =====================
// userData: props[] (spin on z), turret (rear turret pivot, yaw it), turretPos(), fire { update(t,k) } on the inner
// right engine + fuselage, smoke, doors (rear turret doors pivot), gunnerSeat (local point inside the rear turret).
export function makeBomber({ ol = 1.2, upper = '#4a4c34', belly = '#1b1b20' } = {}) {
  const g = new THREE.Group(), L = 21;
  // fuselage: slab-sided, rounded; dark green-brown top, black belly
  const fus = tmesh(rbox(2.0, 2.4, L - 2, 0.7), upper, { outline: ol }); put(g, fus, 0, 0.3, 0.6);
  put(g, tmesh(rbox(2.04, 1.0, L - 2.4, 0.45), belly, { outline: 0 }), 0, -0.55, 0.6);
  put(g, tmesh(G.sphere(1.1, 24, 16), upper, { outline: ol }), 0, 0.3, -9.2, 0, 0, 0, 0.95, 1.05, 1.4); // nose
  put(g, new THREE.Mesh(G.sphere(0.85, 20, 14), GLASS()), 0, 0.05, -10.4, 0, 0, 0, 1, 1, 1.1); // bomb aimer glazing
  put(g, new THREE.Mesh(G.sphere(0.6, 18, 12), GLASS()), 0, 1.0, -10.1); // front turret dome
  // cockpit canopy with frames
  const can = new THREE.Mesh(G.sphere(1.0, 24, 14), GLASS()); put(g, can, 0, 1.45, -6.2, 0, 0, 0, 0.9, 0.7, 1.8);
  for (const z of [-7.6, -6.6, -5.6, -4.8]) put(g, tmesh(G.torus(0.78, 0.035), '#2a2c22', { outline: 0 }), 0, 1.5, z, 0, 0, 0, 1.05, 0.9, 1);
  put(g, tmesh(G.sphere(0.7, 18, 12), upper, { outline: ol * 0.6 }), 0, 1.6, 3.2, 0, 0, 0, 1, 0.6, 1.2); // upper turret ring
  put(g, new THREE.Mesh(G.sphere(0.62, 18, 12), GLASS()), 0, 2.0, 3.2);
  for (const s of [-1, 1]) put(g, tmesh(G.cyl(0.04, 0.04, 1.2, 6), '#1a1a1e', { outline: 0.3 }), s * 0.12, 2.15, 3.9, Math.PI / 2, 0, 0);
  // wings: inner + outer panels each side, dihedral on the outer
  for (const s of [-1, 1]) {
    const inner = tmesh(wingGeo(6, 5.2, 4.4, 0.5, 0.2), upper, { outline: ol }); put(g, inner, s * 0.9, 0, -1.6, 0, s < 0 ? Math.PI : 0, 0);
    if (s < 0) inner.rotation.set(0, 0, 0), inner.scale.x = -1;
    const outer = tmesh(wingGeo(9, 4.4, 2.2, 0.36, 0.9), upper, { outline: ol }); put(g, outer, s * 6.85, 0.05, -1.4, 0, 0, s * 0.06); if (s < 0) outer.scale.x = -1;
  }
  // engines: 4 nacelles with props, exhaust glow
  const props = [], nac = [];
  for (const x of [-9.2, -4.6, 4.6, 9.2]) {
    const n = new THREE.Group(); n.position.set(x, -0.1, -3.4); g.add(n); nac.push(n);
    put(n, tmesh(G.capsule(0.62, 3.2), upper, { outline: ol * 0.8 }), 0, 0, 0.6, Math.PI / 2, 0, 0);
    put(n, tmesh(G.cyl(0.66, 0.6, 0.6, 18), belly, { outline: 0.5 }), 0, 0, -1.2, Math.PI / 2, 0, 0);
    const p = prop(1.75); put(n, p, 0, 0, -1.7); props.push(p);
    put(n, new THREE.Mesh(G.box(0.12, 0.08, 0.6), glow('#ff9a4a', 0.8)), 0.62 * Math.sign(x), 0.1, -0.3);
  }
  // tail: tailplane + twin oval fins
  put(g, tmesh(wingGeo(5.2, 2.6, 1.6, 0.28, 0.3), upper, { outline: ol }), 0, 0.8, 9.3);
  const tl = tmesh(wingGeo(5.2, 2.6, 1.6, 0.28, 0.3), upper, { outline: ol }); tl.scale.x = -1; put(g, tl, 0, 0.8, 9.3);
  for (const s of [-1, 1]) put(g, tmesh(G.cyl(1.35, 1.35, 0.2, 30), upper, { outline: ol }), s * 5.1, 1.4, 9.5, 0, 0, Math.PI / 2, 1, 1, 0.75);
  // rear turret (pivot at the very tail): ring, perspex dome with frames, 4 gun barrels pointing back (+z)
  const turret = new THREE.Group(); turret.position.set(0, 0.45, 10.55); g.add(turret);
  put(turret, tmesh(G.cyl(0.78, 0.82, 0.22, 26), '#2a2c24', { outline: 0.6 }), 0, -0.55, 0.15);
  put(turret, new THREE.Mesh(G.sphere(0.8, 24, 16), GLASS()), 0, 0.05, 0.35, 0, 0, 0, 1, 1.05, 1);
  for (let i = 0; i < 5; i++) { const a = -1.2 + i * 0.6; put(turret, tmesh(G.torus(0.8, 0.025, Math.PI), '#2a2c22', { outline: 0 }), 0, 0.05, 0.35, 0, a, Math.PI / 2); }
  for (const sx of [-0.28, -0.12, 0.12, 0.28]) put(turret, tmesh(G.cyl(0.035, 0.035, 1.4, 6), '#1a1a1e', { outline: 0.3 }), sx, 0.0, 1.35, Math.PI / 2, 0, 0);
  // turret doors (inside, behind the gunner): two half-doors that swing open
  const doors = new THREE.Group(); turret.add(doors); doors.position.set(0, 0.05, -0.35);
  const dl = new THREE.Group(), dr = new THREE.Group(); doors.add(dl, dr); dl.position.x = -0.4; dr.position.x = 0.4;
  put(dl, tmesh(G.box(0.4, 0.9, 0.04), '#3a3c30', { outline: 0.4 }), 0.2, 0, 0); put(dr, tmesh(G.box(0.4, 0.9, 0.04), '#3a3c30', { outline: 0.4 }), -0.2, 0, 0);
  doors.userData.open = (k) => { dl.rotation.y = -k * 1.6; dr.rotation.y = k * 1.6; };
  // fire: flames on the inner right engine + along the fuselage, smoke trail
  const fires = [];
  for (const [x, y, z, s] of [[4.6, 0.4, -3.0, 9], [4.0, 0.4, -1.6, 7], [-4.6, 0.4, -3.0, 7], [-1.2, 1.3, 7.6, 5], [0.9, 1.3, 4.5, 6], [0.6, 1.4, 6.8, 5], [-0.4, 1.4, 5.6, 5]]) { const f = makeFlames(); f.position.set(x, y, z); f.scale.setScalar(s); f.rotation.x = -0.5; g.add(f); fires.push(f); }
  const smoke = []; for (const [x, z] of [[4.6, -1], [0.6, 7]]) { const s = makeSmoke(14, 3 + x); s.position.set(x, 1.0, z); s.scale.set(26, 26, 26); s.rotation.x = -Math.PI / 2; g.add(s); smoke.push(s); }
  const fire = { update(t, k) { fires.forEach((f, i) => f.userData.update(t + i * 0.7, k)); smoke.forEach((s) => s.userData.update(t, k, 1.2)); } };
  fire.update(0, 0);
  g.userData = { props, turret, doors, fire, len: L, spin(t) { props.forEach((p, i) => { p.rotation.z = t * 38 + i; }); } };
  return g;
}

// ===================== TWIN-ENGINE NIGHT FIGHTER (plain dark grey, no markings). Nose toward -z =====================
export function makeFighter({ ol = 1 } = {}) {
  const g = new THREE.Group(), col = '#4a5058', dk = '#2c3036';
  put(g, tmesh(rbox(1.3, 1.5, 13, 0.5), col, { outline: ol }), 0, 0, 0);
  put(g, tmesh(G.sphere(0.75, 20, 14), col, { outline: ol }), 0, 0, -6.5, 0, 0, 0, 0.9, 1, 1.5);
  put(g, new THREE.Mesh(G.sphere(0.7, 20, 12), GLASS()), 0, 0.75, -3.2, 0, 0, 0, 0.8, 0.7, 2.2);
  for (const s of [-1, 1]) {
    const w = tmesh(wingGeo(9.5, 3.4, 1.6, 0.3, 0.6), col, { outline: ol }); put(g, w, s * 0.6, -0.2, -1.0); if (s < 0) w.scale.x = -1;
    const n = new THREE.Group(); n.position.set(s * 3.1, -0.2, -2.0); g.add(n);
    put(n, tmesh(G.capsule(0.55, 3.4), col, { outline: ol * 0.8 }), 0, 0, 0.6, Math.PI / 2, 0, 0);
    const p = prop(1.5, dk); put(n, p, 0, 0, -1.9); (g.userData.props = g.userData.props || []).push(p);
    put(n, new THREE.Mesh(G.box(0.1, 0.07, 0.5), glow('#ff9a4a', 0.8)), s * 0.55, 0.05, -0.4);
  }
  put(g, tmesh(wingGeo(3.2, 1.8, 1.0, 0.2, 0.3), col, { outline: ol }), 0, 0.2, 6.0);
  const tl = tmesh(wingGeo(3.2, 1.8, 1.0, 0.2, 0.3), col, { outline: ol }); tl.scale.x = -1; put(g, tl, 0, 0.2, 6.0);
  put(g, tmesh(wingGeo(2.4, 2.2, 1.2, 0.2, 0.6), col, { outline: ol }), 0, 0.5, 5.8, 0, 0, Math.PI / 2);
  for (const sx of [-0.3, 0.3]) put(g, tmesh(G.cyl(0.04, 0.04, 1.2, 6), '#1a1a1e', { outline: 0.3 }), sx, -0.5, -7.2, Math.PI / 2, 0, 0);
  g.userData.spin = (t) => g.userData.props.forEach((p, i) => { p.rotation.z = t * 40 + i; });
  return g;
}

// ===================== NIGHT SKY SET: stars, moon (plain disc), a moonlit cloud deck far below, tracer pool =====================
export function makeNightSky() {
  const g = new THREE.Group(), R = rng(66);
  g.add(makeStars(2600, 1600, 11));
  const moon = new THREE.Mesh(G.sphere(30, 24, 16), glow('#f4ecd0')); moon.position.set(-500, 520, -1100); g.add(moon);
  const halo = new THREE.Mesh(G.sphere(90, 24, 16), glow('#9ab0d0', 0.18, true)); halo.position.copy(moon.position); g.add(halo);
  // cloud deck 300-400 m below: big flat puffs lit cold blue from above
  const deck = new THREE.Group(); g.add(deck);
  for (let i = 0; i < 70; i++) {
    const c = cloud3d(9000 + i, { outline: 0, fog: 0.7, color: ['#5a6a88', '#647494', '#4e5c7a'][i % 3], puffs: 7 });
    const a = R() * Math.PI * 2, r = 60 + R() * 1300; c.scale.set(120 + R() * 140, 30 + R() * 30, 120 + R() * 140);
    c.position.set(Math.cos(a) * r, -380 - R() * 60, Math.sin(a) * r); c.rotation.y = R() * 6; deck.add(c);
  }
  // a few wisps at flight level for speed
  const wisps = new THREE.Group(); g.add(wisps);
  for (let i = 0; i < 18; i++) { const c = cloud3d(9500 + i, { outline: 0, fog: 0.5, color: '#6a7898', puffs: 5 }); c.scale.set(30 + R() * 30, 8 + R() * 6, 30 + R() * 30); c.position.set((R() < 0.5 ? -1 : 1) * (90 + R() * 220), -30 + R() * 60, (R() - 0.5) * 900); wisps.add(c); }
  // tracer pool: short glowing dashes, placed per frame by the shot
  const tracers = []; for (let i = 0; i < 24; i++) { const m = new THREE.Mesh(G.cyl(0.08, 0.08, 4, 6), glow(i % 2 ? '#ffd27a' : '#ff8a4a')); m.visible = false; g.add(m); tracers.push(m); }
  g.userData = { moon, deck, wisps, tracers };
  return g;
}

// ===================== REAR TURRET INTERIOR (life size): seat, guns, hand grips, perspex ribs; doors behind =====================
// gunner sits at the origin facing +z (backwards along the plane). Fuselage tube runs toward -z behind the doors,
// with the parachute stowage on the wall at (-0.55, 0.9, -1.6). userData.pack (parachute pack), packFire, doors.open(k)
export function makeTurretIn() {
  const g = new THREE.Group();
  put(g, tmesh(G.cyl(0.92, 0.95, 0.12, 30), '#2a2c24', { outline: 0.5 }), 0, 0.02, 0.15); // turret floor ring
  // perspex bubble around the front (+z) with frames
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1.05, 28, 20, 0, Math.PI * 2, 0, Math.PI * 0.62), GLASS()); put(g, dome, 0, 0.55, 0.2, Math.PI / 2 - 0.15, 0, 0);
  for (let i = 0; i < 7; i++) { const a = -1.35 + i * 0.45; const r = new THREE.Group(); r.position.set(0, 0.55, 0.2); r.rotation.y = a; g.add(r); put(r, tmesh(G.torus(1.03, 0.022, Math.PI * 0.85), '#2e3026', { outline: 0 }), 0, 0, 0, 0, Math.PI / 2, -0.3); }
  put(g, tmesh(G.torus(1.03, 0.03), '#2e3026', { outline: 0 }), 0, 0.55, 0.2, Math.PI / 2, 0, 0);
  // seat + back pad, gun cradle, four guns out through the front, grips, ammo chutes
  put(g, tmesh(rbox(0.5, 0.1, 0.45, 0.03), '#4a3a2a', { outline: 0.5 }), 0, 0.42, -0.05);
  put(g, tmesh(rbox(0.5, 0.55, 0.08, 0.03), '#4a3a2a', { outline: 0.5 }), 0, 0.75, -0.3);
  put(g, tmesh(rbox(0.9, 0.16, 0.4, 0.04), '#3a3c34', { outline: 0.5 }), 0, 0.8, 0.7);
  for (const sx of [-0.36, -0.2, 0.2, 0.36]) { put(g, tmesh(G.box(0.08, 0.12, 0.7), '#26262a', { outline: 0.4 }), sx, 0.8, 0.9); put(g, tmesh(G.cyl(0.025, 0.025, 1.6, 6), '#1a1a1e', { outline: 0.3 }), sx, 0.81, 1.85, Math.PI / 2, 0, 0); }
  for (const sx of [-0.2, 0.2]) put(g, tmesh(G.cyl(0.03, 0.03, 0.2, 8), '#5a4030', { outline: 0.4 }), sx, 0.92, 0.42);
  put(g, tmesh(G.cyl(0.06, 0.06, 0.12, 12), '#c8c0a0', { outline: 0.4 }), 0.25, 0.98, 0.55); // reflector sight
  for (const s of [-1, 1]) put(g, tmesh(G.box(0.06, 0.6, 0.06), '#7a6a4a', { outline: 0.3 }), s * 0.52, 0.75, 0.3, 0.6, 0, 0);
  // doors behind him
  const doors = new THREE.Group(); doors.position.set(0, 0.85, -0.5); g.add(doors);
  const dl = new THREE.Group(), dr = new THREE.Group(); doors.add(dl, dr); dl.position.x = -0.45; dr.position.x = 0.45;
  put(dl, tmesh(G.box(0.45, 1.0, 0.04), '#3a3c30', { outline: 0.5 }), 0.225, 0, 0); put(dr, tmesh(G.box(0.45, 1.0, 0.04), '#3a3c30', { outline: 0.5 }), -0.225, 0, 0);
  doors.userData.open = (k) => { dl.rotation.y = k * 1.7; dr.rotation.y = -k * 1.7; };
  // fuselage tube behind: ribs, floor, a stowage rack with the parachute pack (burning)
  const tube = new THREE.Group(); g.add(tube);
  put(tube, tmesh(G.box(1.4, 0.06, 5), '#3a3a30', { outline: 0.4 }), 0, 0.3, -3.0);
  const shell = tmesh(new THREE.CylinderGeometry(1.05, 1.05, 5, 24, 1, true), '#2e3228', { outline: 0 }); shell.userData.mesh ? (shell.userData.mesh.material.side = THREE.BackSide) : 0; put(tube, shell, 0, 0.95, -3.0, Math.PI / 2, 0, 0);
  for (let i = 0; i < 7; i++) put(tube, tmesh(G.torus(1.0, 0.04), '#4a4c3e', { outline: 0 }), 0, 0.95, -0.9 - i * 0.65);
  for (let i = 0; i < 4; i++) put(tube, tmesh(G.cyl(0.02, 0.02, 4.6, 6), '#5a5c4e', { outline: 0 }), -0.9 + i * 0.6, 1.7, -3.0, Math.PI / 2, 0, 0);
  put(tube, tmesh(G.box(0.08, 0.5, 0.7), '#5a5c4e', { outline: 0.4 }), -0.82, 0.95, -1.6); // rack
  const pack = new THREE.Group(); pack.position.set(-0.62, 0.95, -1.6); tube.add(pack);
  put(pack, tmesh(rbox(0.32, 0.38, 0.5, 0.06), '#b8a878', { outline: 0.7 }), 0, 0, 0);
  for (const z of [-0.12, 0.12]) put(pack, tmesh(G.box(0.34, 0.03, 0.04), '#8a7a5a', { outline: 0.2 }), 0, 0, z);
  put(pack, tmesh(G.cyl(0.035, 0.035, 0.03, 12), '#c8ccd0', { outline: 0.3 }), 0.17, 0.08, 0, 0, 0, Math.PI / 2); // ripcord handle
  const packFire = makeFlames(); packFire.scale.setScalar(2.6); packFire.position.set(-0.55, 1.1, -1.6); tube.add(packFire);
  const tubeFire = []; for (const [x, z] of [[0.4, -2.6], [-0.3, -3.4], [0.5, -4.2], [0.0, -4.8]]) { const f = makeFlames(); f.scale.setScalar(4); f.position.set(x, 0.35, z); tube.add(f); tubeFire.push(f); }
  const smoke = makeSmoke(14, 5); smoke.scale.setScalar(6); smoke.position.set(0, 0.5, -3); tube.add(smoke);
  const fireLight = new THREE.Mesh(G.sphere(1, 16, 12), glow('#ff9a40', 0.18, true)); fireLight.position.set(0, 1.0, -2.6); fireLight.scale.set(1.2, 1.0, 2.4); tube.add(fireLight);
  const fire = { update(t, k, kPack = k) { packFire.userData.update(t, kPack); tubeFire.forEach((f, i) => f.userData.update(t + i, k)); smoke.userData.update(t, k, 1.6); fireLight.visible = k > 0.01; fireLight.material.opacity = 0.2 * k * (0.85 + 0.15 * Math.sin(t * 23)); } };
  fire.update(0, 0);
  g.userData = { doors, pack, fire, tube };
  return g;
}

// ===================== SNOWY PINE FOREST at night/dawn: snow terrain, dense instanced pines with snow caps =====================
export const Hf = (x, z) => 2.2 * Math.sin(x * 0.04) * Math.cos(z * 0.05) + 1.2 * Math.sin(x * 0.11 + z * 0.07) + Math.max(0, Math.hypot(x, z) - 90) * 0.12;
export function makeSnowForest() {
  const g = new THREE.Group(), R = rng(606);
  g.add(terrain(Hf, 900, 260, '#e4ecf4'));
  const clear = (x, z) => Math.hypot(x, z) < 6.5; // landing clearing
  const trunk = [], low = [], mid = [], top = [], snow = [], snow2 = [], cols = [];
  const greens = ['#24463a', '#2c5040', '#1e3c34', '#335a46'];
  let tries = 0;
  while (trunk.length < 1700 && tries++ < 40000) {
    const r = 6 + Math.pow(R(), 0.8) * 330, a = R() * Math.PI * 2, x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (clear(x, z)) continue;
    const y = Hf(x, z), s = 1.6 + R() * 1.3;
    trunk.push(M4(x, y + 1.6 * s, z, s, 3.2 * s, s, R() * 6));
    low.push(M4(x, y + 4.0 * s, z, 2.4 * s, 4.0 * s, 2.4 * s, R() * 6)); mid.push(M4(x, y + 6.4 * s, z, 1.8 * s, 3.4 * s, 1.8 * s, R() * 6)); top.push(M4(x, y + 8.6 * s, z, 1.1 * s, 2.6 * s, 1.1 * s, R() * 6));
    snow.push(M4(x, y + 4.55 * s, z, 1.9 * s, 2.6 * s, 1.9 * s, R() * 6)); snow2.push(M4(x, y + 9.1 * s, z, 0.8 * s, 1.5 * s, 0.8 * s, R() * 6));
    cols.push(new THREE.Color(greens[Math.floor(R() * greens.length)]));
  }
  g.add(tinst(G.cyl(0.18, 0.28, 1, 6), '#4a3428', trunk, null, { outline: 0.6 }));
  const cone = G.cyl(0, 1, 1, 9);
  g.add(tinst(cone, '#ffffff', low, cols, { outline: 1 })); g.add(tinst(cone, '#ffffff', mid, cols, { outline: 1 })); g.add(tinst(cone, '#ffffff', top, cols, { outline: 1 }));
  g.add(tinst(cone, '#f2f6fa', snow, null, { outline: 0 })); g.add(tinst(cone, '#f2f6fa', snow2, null, { outline: 0 }));
  // the tree he crashes through, right at the clearing edge: a tall pine with breakable branch tiers
  const hero = new THREE.Group(); hero.position.set(-3.0, Hf(-3, 1.5), 1.5); g.add(hero);
  put(hero, tmesh(G.cyl(0.3, 0.45, 22, 8), '#4a3428', { outline: 0.8 }), 0, 11, 0);
  const tiers = [];
  for (let i = 0; i < 8; i++) { const t = new THREE.Group(); t.position.y = 7 + i * 2.0; hero.add(t); const s = 3.0 - i * 0.3; put(t, tmesh(G.cyl(0, s, 2.6, 10), greens[i % 4], { outline: 1 }), 0, 1.0, 0); put(t, tmesh(G.cyl(0, s * 0.82, 1.6, 10), '#f2f6fa', { outline: 0 }), 0, 1.6, 0); tiers.push(t); }
  // landing: soft snow mound + the body-shaped dent
  put(g, tmesh(G.sphere(3.2, 24, 12), '#eef3f8', { outline: 0.6 }), 0.6, Hf(0.6, -0.5) - 1.9, -0.5, 0, 0, 0, 1.3, 0.75, 1.1);
  const dent = tmesh(G.sphere(0.9, 18, 10), '#b8c8d8', { outline: 0 }); put(g, dent, 0.6, Hf(0.6, -0.5) + 0.42, -0.5, 0, 0.3, 0, 1.0, 0.18, 0.5); dent.visible = false;
  // broken branches + snow chunks scattered in the clearing
  const bits = []; for (let i = 0; i < 26; i++) { const a = R() * 6.3, r = R() * 4.5; bits.push(M4(Math.cos(a) * r, Hf(0, 0) + 0.15, Math.sin(a) * r, 0.08 + R() * 0.1, 0.6 + R() * 1.2, 0.08, R() * 6, Math.PI / 2, R())); }
  g.add(tinst(G.cyl(0.6, 1, 1, 5), '#4a3428', bits, null, { outline: 0.4 }));
  // distant village: houses with lit windows, a church-less hamlet, smoke from chimneys
  const vil = new THREE.Group(); vil.position.set(70, 0, -150); g.add(vil);
  for (let i = 0; i < 9; i++) {
    const h = new THREE.Group(); const x = (i % 3) * 14 + R() * 4, z = Math.floor(i / 3) * 12 + R() * 4; h.position.set(x, Hf(70 + x, -150 + z), z); h.rotation.y = R() * 0.6; vil.add(h);
    put(h, tmesh(rbox(6, 4, 7, 0.1), ['#d8ccb4', '#c8b8a0', '#e0d4bc'][i % 3], { outline: 0.8 }), 0, 2, 0);
    put(h, tmesh(G.cyl(0, 5.2, 3, 4), '#5a3a30', { outline: 0.8 }), 0, 5.4, 0, 0, Math.PI / 4, 0, 1, 1, 1.3);
    put(h, tmesh(G.cyl(0, 5.0, 1.4, 4), '#f2f6fa', { outline: 0 }), 0, 6.3, 0, 0, Math.PI / 4, 0, 1, 1, 1.3);
    for (const wx of [-1.5, 1.5]) put(h, new THREE.Mesh(G.box(0.9, 1.0, 0.05), glow('#ffcf7a')), wx, 2.2, 3.52);
  }
  g.userData = { hero, tiers, dent, vil };
  return g;
}

// ===================== LANTERN (hand-held, warm glow) =====================
export function makeLantern() {
  const g = new THREE.Group();
  put(g, tmesh(G.cyl(0.07, 0.08, 0.04, 12), '#2a2a2a', { outline: 0.3 }), 0, -0.11, 0);
  put(g, new THREE.Mesh(G.cyl(0.06, 0.06, 0.16, 12), glow('#ffd27a')), 0, 0, 0);
  put(g, tmesh(G.cyl(0.02, 0.08, 0.06, 12), '#2a2a2a', { outline: 0.3 }), 0, 0.11, 0);
  put(g, tmesh(G.torus(0.06, 0.008), '#2a2a2a', { outline: 0 }), 0, 0.18, 0);
  const halo = new THREE.Mesh(G.sphere(1, 14, 10), glow('#ffb860', 0.22, true)); halo.scale.setScalar(0.5); g.add(halo);
  return g;
}

// ===================== OFFICE (interrogation): plain walls, desk, lamp, chairs, window, cabinet, wall map =====================
// desk centre at (0, 0, 0); officer sits at z = -1.1 facing +z; Nick sits at z = +1.2 facing -z. No flags or insignia.
export function makeOffice() {
  const g = new THREE.Group();
  const wall = '#8a9484', wallD = '#6a7466';
  put(g, tmesh(G.box(9, 0.1, 9), '#6a5038', { outline: 0 }), 0, -0.05, 0);
  for (let i = 0; i < 18; i++) put(g, tmesh(G.box(0.02, 0.005, 9), '#4a3828', { outline: 0 }), -4.4 + i * 0.5, 0.002, 0);
  put(g, tmesh(G.box(9, 3.4, 0.2), wall, { outline: 0.6 }), 0, 1.7, -3.6);
  put(g, tmesh(G.box(0.2, 3.4, 9), wall, { outline: 0.6 }), -3.6, 1.7, 0);
  put(g, tmesh(G.box(0.2, 3.4, 9), wall, { outline: 0.6 }), 3.6, 1.7, 0);
  put(g, tmesh(G.box(9, 3.4, 0.2), wall, { outline: 0.6 }), 0, 1.7, 3.8);
  for (const [w, x, z, ry] of [[9, 0, -3.48, 0], [9, -3.48, 0, Math.PI / 2], [9, 3.48, 0, Math.PI / 2]]) put(g, tmesh(G.box(w, 1.0, 0.04), wallD, { outline: 0.3 }), x, 0.5, z, 0, ry, 0);
  // window with bars on the back wall (pale snow light)
  put(g, new THREE.Mesh(G.box(1.6, 1.3, 0.05), glow('#cfdcea')), 1.6, 2.0, -3.48);
  for (let i = 0; i < 5; i++) put(g, tmesh(G.cyl(0.02, 0.02, 1.3, 6), '#2a2a2a', { outline: 0 }), 1.0 + i * 0.3, 2.0, -3.44);
  put(g, tmesh(G.box(1.8, 0.1, 0.2), '#5a4a3a', { outline: 0.4 }), 1.6, 1.3, -3.4);
  // desk + papers + typewriter + lamp + phone
  put(g, tmesh(rbox(2.2, 0.08, 1.1, 0.02), '#5e4230', { outline: 0.6 }), 0, 0.78, 0);
  for (const [x, z] of [[-1.0, -0.45], [1.0, -0.45], [-1.0, 0.45], [1.0, 0.45]]) put(g, tmesh(G.box(0.08, 0.76, 0.08), '#4a3424', { outline: 0.4 }), x, 0.38, z);
  put(g, tmesh(G.box(2.1, 0.5, 0.04), '#4a3424', { outline: 0.4 }), 0, 0.5, -0.5);
  for (let i = 0; i < 4; i++) put(g, tmesh(G.box(0.3, 0.005, 0.4), '#f2ecdc', { outline: 0.2 }), -0.6 + i * 0.05, 0.83 + i * 0.006, -0.05 + i * 0.02, 0, i * 0.12, 0);
  put(g, tmesh(rbox(0.42, 0.14, 0.35, 0.03), '#2a2a2e', { outline: 0.5 }), 0.6, 0.89, -0.2);
  put(g, tmesh(G.box(0.36, 0.1, 0.02), '#f2ecdc', { outline: 0.2 }), 0.6, 1.0, -0.33, -0.2, 0, 0);
  const lamp = new THREE.Group(); lamp.position.set(-0.75, 0.82, -0.3); g.add(lamp);
  put(lamp, tmesh(G.cyl(0.1, 0.12, 0.03, 16), '#2a3a2a', { outline: 0.4 }), 0, 0.015, 0);
  put(lamp, tmesh(G.cyl(0.015, 0.015, 0.4, 8), '#2a3a2a', { outline: 0.3 }), 0, 0.22, 0, 0, 0, 0.3);
  put(lamp, tmesh(new THREE.CylinderGeometry(0.05, 0.14, 0.14, 16, 1, true), '#2a5a3a', { outline: 0.4 }), 0.12, 0.4, 0.05, 0.5, 0, 0);
  put(lamp, new THREE.Mesh(G.sphere(0.05, 10, 8), glow('#fff2c8')), 0.12, 0.36, 0.08);
  put(lamp, new THREE.Mesh(G.sphere(0.6, 14, 10), glow('#ffd890', 0.12, true)), 0.15, 0.2, 0.15);
  put(g, tmesh(rbox(0.2, 0.08, 0.14, 0.03), '#1a1a1e', { outline: 0.4 }), 0.95, 0.86, 0.15);
  // chairs
  const chair = (x, z, ry) => { const c = new THREE.Group(); c.position.set(x, 0, z); c.rotation.y = ry; g.add(c); put(c, tmesh(G.box(0.45, 0.05, 0.45), '#5e4230', { outline: 0.4 }), 0, 0.46, 0); put(c, tmesh(G.box(0.45, 0.5, 0.05), '#5e4230', { outline: 0.4 }), 0, 0.74, -0.2); for (const [a, b] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) put(c, tmesh(G.box(0.04, 0.46, 0.04), '#4a3424', { outline: 0.3 }), a, 0.23, b); return c; };
  chair(0, -1.1, 0); chair(0, 1.2, Math.PI);
  // filing cabinet, coat stand, wall map (plain landmasses), a clock, a door
  put(g, tmesh(rbox(0.6, 1.4, 0.6, 0.03), '#5a6458', { outline: 0.6 }), -2.9, 0.7, -2.9);
  for (let i = 0; i < 3; i++) put(g, tmesh(G.box(0.2, 0.04, 0.02), '#c8c0a0', { outline: 0 }), -2.9, 0.35 + i * 0.42, -2.59);
  const map = part(-1.1, -0.8, 1.1, 0.8, 120, (c) => { c.fillStyle = '#e8dcbc'; c.fillRect(-1.1, -0.8, 2.2, 1.6); c.fillStyle = '#b8c8a0'; c.beginPath(); c.ellipse(-0.3, 0.1, 0.6, 0.45, 0.3, 0, 7); c.fill(); c.beginPath(); c.ellipse(0.5, -0.25, 0.35, 0.3, -0.4, 0, 7); c.fill(); c.strokeStyle = '#8a7a5a'; c.lineWidth = 0.01; for (let i = -1; i <= 1; i += 0.25) { c.beginPath(); c.moveTo(i, -0.8); c.lineTo(i, 0.8); c.stroke(); } });
  put(g, map, -1.5, 2.1, -3.47);
  put(g, tmesh(G.cyl(0.18, 0.18, 0.04, 24), '#f2ecdc', { outline: 0.5 }), -3.47, 2.6, 1.0, 0, 0, Math.PI / 2);
  put(g, tmesh(G.box(0.05, 2.2, 1.0), '#5e4230', { outline: 0.6 }), 3.48, 1.1, 1.6);
  put(g, tmesh(G.cyl(0.03, 0.03, 1.8, 8), '#3a2a20', { outline: 0.3 }), 2.9, 0.9, 2.9);
  put(g, tmesh(G.sphere(0.2, 12, 10), '#4a4c44', { outline: 0.5 }), 2.9, 1.7, 2.9, 0, 0, 0, 1, 1.4, 0.8);
  // ceiling lamp
  put(g, tmesh(new THREE.CylinderGeometry(0.08, 0.3, 0.2, 16, 1, true), '#2a2a2a', { outline: 0.4 }), 0, 3.0, 0);
  put(g, new THREE.Mesh(G.sphere(0.08, 10, 8), glow('#fff2c8')), 0, 2.92, 0);
  g.userData = { lamp };
  return g;
}

// ===================== CRASH WRECK in snow (burned, broken, smoke). No crew shown. =====================
// the parachute pack remains + ripcord lie in a charred section at about (2.5, 0, 1.5): userData.packPos
export function makeWreck() {
  const g = new THREE.Group(), R = rng(707);
  const H0 = (x, z) => 0.4 * Math.sin(x * 0.08) * Math.cos(z * 0.06) + Math.max(0, Math.hypot(x, z) - 70) * 0.15;
  g.add(terrain(H0, 700, 200, '#e2eaf2'));
  // black scorched snow patch
  put(g, tmesh(G.cyl(9, 11, 0.06, 28), '#3a3a3c', { outline: 0 }), 0, 0.04, 0, 0, 0, 0, 1.3, 1, 0.8);
  put(g, tmesh(G.cyl(13, 15, 0.04, 28), '#8a8c90', { outline: 0 }), 0, 0.02, 0, 0, 0, 0, 1.3, 1, 0.8);
  const char = '#2c2c2a', charG = '#3e3e32';
  // fuselage tail section, tilted, broken end
  put(g, tmesh(rbox(2.0, 2.3, 7, 0.6), charG, { outline: 1 }), -4, 1.0, 2, 0.1, 0.5, 0.25);
  for (const s of [-1, 1]) put(g, tmesh(G.cyl(1.3, 1.3, 0.2, 26), charG, { outline: 1 }), -4 + s * 2.4, 2.2, 5.3, 0.1, 0.5, Math.PI / 2 + 0.2, 1, 1, 0.75);
  // wing piece + engine on its side, twisted prop, ribs sticking out
  put(g, tmesh(G.box(9, 0.4, 3.4), charG, { outline: 1 }), 5, 0.4, -3, 0.12, -0.4, 0.08);
  put(g, tmesh(G.capsule(0.62, 2.6), char, { outline: 0.8 }), 3, 0.7, -5, 0.1, 0.4, Math.PI / 2 + 0.2);
  const pr = prop(1.6, '#1a1a1e'); pr.rotation.set(0.6, 0.4, 0.3); pr.position.set(1.4, 0.9, -5.6); pr.userData.disc.visible = false; g.add(pr);
  for (let i = 0; i < 8; i++) put(g, tmesh(G.torus(1.0, 0.05, Math.PI), '#4a4a44', { outline: 0 }), -1 + i * 0.5, 0.2, 2.5, 0, Math.PI / 2 + 0.5, 0);
  // scattered debris
  const bits = []; for (let i = 0; i < 60; i++) { const a = R() * 6.3, r = 3 + R() * 14; bits.push(M4(Math.cos(a) * r, 0.1, Math.sin(a) * r, 0.2 + R() * 0.8, 0.08 + R() * 0.2, 0.2 + R() * 0.6, R() * 6, R() * 0.4, R() * 0.4)); }
  g.add(tinst(G.box(1, 1, 1), char, bits, null, { outline: 0.5 }));
  // the parachute pack remains: blackened canvas, burned edges, the metal ripcord handle still stowed
  const pack = new THREE.Group(); pack.position.set(2.5, 0.12, 1.5); g.add(pack);
  put(pack, tmesh(rbox(0.36, 0.14, 0.5, 0.05), '#4a4436', { outline: 0.6 }), 0, 0, 0, 0, 0.4, 0.05);
  put(pack, tmesh(G.sphere(0.12, 10, 8), '#22201c', { outline: 0.3 }), 0.08, 0.05, -0.1, 0, 0, 0, 1.2, 0.4, 1);
  put(pack, tmesh(G.box(0.3, 0.02, 0.06), '#8a7a5a', { outline: 0.2 }), -0.02, 0.08, 0.12, 0, 0.4, 0);
  put(pack, tmesh(G.cyl(0.035, 0.035, 0.03, 12), '#d8dce0', { outline: 0.3 }), 0.16, 0.09, 0.05, 0, 0, Math.PI / 2);
  put(pack, tmesh(G.cyl(0.006, 0.006, 0.25, 6), '#c8ccd0', { outline: 0 }), 0.1, 0.09, 0.15, Math.PI / 2, 0.3, 0);
  // smoke columns
  const smokes = []; for (const [x, z, s] of [[-4, 2, 40], [5, -3, 30], [2, -5, 22]]) { const sm = makeSmoke(16, x + z); sm.position.set(x, 0.5, z); sm.scale.setScalar(s); g.add(sm); smokes.push(sm); }
  // snowy pine treeline around
  const trunk = [], cone = [], snow = [];
  for (let i = 0; i < 600; i++) { const a = R() * 6.3, r = 30 + R() * 240, x = Math.cos(a) * r, z = Math.sin(a) * r, y = H0(x, z), s = 1.6 + R() * 1.4; trunk.push(M4(x, y + 1.6 * s, z, s, 3.2 * s, s)); cone.push(M4(x, y + 5 * s, z, 2.3 * s, 6 * s, 2.3 * s, R() * 6)); snow.push(M4(x, y + 6.2 * s, z, 1.5 * s, 3.4 * s, 1.5 * s, R() * 6)); }
  g.add(tinst(G.cyl(0.18, 0.28, 1, 6), '#4a3428', trunk, null, { outline: 0.6 }));
  g.add(tinst(G.cyl(0, 1, 1, 9), '#2a4a3c', cone, null, { outline: 1 }));
  g.add(tinst(G.cyl(0, 1, 1, 9), '#f2f6fa', snow, null, { outline: 0 }));
  g.userData = { pack, packPos: pack.position.clone(), update(t) { smokes.forEach((s, i) => s.userData.update(t + i, 1, 1.4)); } };
  return g;
}

// ===================== THE CERTIFICATE: a typed paper with a round stamp (plain, no emblem) =====================
export function makeCertificate() {
  const g = new THREE.Group();
  const paper = part(-0.5, -0.7, 0.5, 0.7, 900, (c) => {
    c.fillStyle = '#f4ecd6'; c.fillRect(-0.5, -0.7, 1, 1.4);
    c.strokeStyle = '#8a7a5a'; c.lineWidth = 0.006; c.strokeRect(-0.46, -0.66, 0.92, 1.32);
    txt(c, 'CERTIFICATE', 0, 0.55, 0.12, '#2a2420', '900 100px Poppins');
    const L = ['Sgt. N. ALKEMADE, R.A.F.', 'fell about 18,000 feet', 'WITHOUT A PARACHUTE', 'and survived.', 'His statement has been', 'checked. It is TRUE.'];
    L.forEach((s, i) => txt(c, s, 0, 0.36 - i * 0.11, i === 2 || i === 5 ? 0.072 : 0.062, '#2a2420', (i === 2 || i === 5 ? '800' : '600') + ' 100px Poppins'));
    c.strokeStyle = '#2a3a6a'; c.lineWidth = 0.008; c.beginPath(); c.moveTo(-0.3, -0.42); for (let i = 0; i < 30; i++) c.lineTo(-0.3 + i * 0.012, -0.42 + Math.sin(i * 1.3) * 0.02 + (i % 7 === 0 ? 0.03 : 0)); c.stroke();
    c.fillStyle = '#2a2420'; c.fillRect(-0.32, -0.47, 0.4, 0.004);
  });
  g.add(paper);
  // stamp: a round ring, stamped on (userData.stamp(k) scales it in)
  const stamp = part(-0.16, -0.16, 0.16, 0.16, 900, (c) => { c.strokeStyle = 'rgba(176,40,40,0.85)'; c.lineWidth = 0.014; c.beginPath(); c.arc(0, 0, 0.13, 0, 7); c.stroke(); c.lineWidth = 0.006; c.beginPath(); c.arc(0, 0, 0.095, 0, 7); c.stroke(); txt(c, 'CHECKED', 0, 0, 0.045, 'rgba(176,40,40,0.9)', '900 100px Poppins'); }, { transparent: true });
  stamp.position.set(0.26, -0.45, 0.002); stamp.rotation.z = 0.25; g.add(stamp);
  g.userData = { stamp(k) { stamp.visible = k > 0.01; stamp.scale.setScalar(k < 1 ? 1.6 - 0.6 * k : 1); } };
  return g;
}
