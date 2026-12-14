// 3D toon sets for Day 7 (Ann Hodges, Sylacauga, Alabama, 30 Nov 1954: a meteorite came through the roof, bounced off
// the radio and bruised her hip while she napped on the couch). Owner rules: dense backgrounds, no faces in clouds
// or skies, no gore (the bruise is never shown on skin), no brand logos (the radio and the cars are generic, the
// newspaper has a made-up plain masthead), no insignia on the Air Force or police uniforms and vehicles.
// Reusable later: 1950s living room (couch, console radio, wall clock), meteor with fire trail, falling space rock,
// plaster dust + debris, 1950s car, law office, natural history museum case, farm field with barn.
import * as THREE from 'three';
import { rng } from './draw.js';
import { part } from './layer.js';
import { tmesh, tinst, G, rbox } from './toon.js';
import { TEX } from './textures.js';
import { put, txt } from './sets_ep3.js';
import { makeExtra } from './sets_ep2.js';
import { cloud3d } from './sets3d.js';
import { terrain, forest, makeYard, makeTruck } from './sets_ep4.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const glow = (col, op = 1, add = false) => new THREE.MeshBasicMaterial({ color: col, transparent: op < 1 || add, opacity: op, depthWrite: !(op < 1 || add), blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, fog: false });
const M4 = (x, y, z, sx, sy, sz, ry = 0, rx = 0, rz = 0) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(sx, sy, sz));
function gableGeo(w, h, roofH, d) { // house body with a gable end, centred, floor at y 0, depth along z
  const sh = new THREE.Shape(); sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(w / 2, h); sh.lineTo(0, h + roofH); sh.lineTo(-w / 2, h); sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return g;
}

// ---------- the space rock: lumpy black fusion crust, a few brown pits ----------
export function makeRock(seed = 7, r = 0.11) {
  const g = new THREE.Group(), R = rng(seed);
  const geo = new THREE.IcosahedronGeometry(r, 2); const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const v = V(p.getX(i), p.getY(i), p.getZ(i)); const k = 1 + 0.18 * Math.sin(v.x * 40 + seed) * Math.cos(v.y * 33) + 0.1 * Math.sin(v.z * 51); v.multiplyScalar(k); v.y *= 0.82; p.setXYZ(i, v.x, v.y, v.z); }
  geo.computeVertexNormals();
  put(g, tmesh(geo, '#2a2628', { outline: 0.7 }), 0, 0, 0);
  for (let i = 0; i < 6; i++) { const a = R() * 6.28, b = R() * 3.14; put(g, tmesh(G.sphere(r * 0.16, 8, 6), '#5a4a40', { outline: 0 }), Math.sin(b) * Math.cos(a) * r * 0.95, Math.cos(b) * r * 0.78, Math.sin(b) * Math.sin(a) * r * 0.95); }
  return g;
}

// ---------- meteor: glowing rock + flame head + long fading trail + smoke ribbon (all along local -z = travel dir) ----------
export function makeMeteor() {
  const g = new THREE.Group();
  const rock = makeRock(3, 0.6); g.add(rock);
  const head = new THREE.Mesh(G.sphere(1.1, 18, 14), glow('#ffc060', 0.6, true)); g.add(head);
  const halo = new THREE.Mesh(G.sphere(2.2, 18, 14), glow('#ff7a2a', 0.12, true)); g.add(halo);
  const trail = new THREE.Group(); g.add(trail);
  const cols = ['#ffd080', '#ff8a3a', '#ff5a2a'];
  cols.forEach((c, i) => { const len = 26 + i * 16, rr = 1.1 + i * 0.6; const m = new THREE.Mesh(new THREE.ConeGeometry(rr, len, 16, 1, true), glow(c, 0.42 - i * 0.12, true)); m.rotation.x = Math.PI / 2; m.position.z = len / 2 + 0.4; trail.add(m); });
  const smoke = new THREE.Group(); g.add(smoke);
  for (let i = 0; i < 26; i++) { const m = new THREE.Mesh(G.sphere(1, 10, 8), new THREE.MeshBasicMaterial({ color: '#cfc8c0', transparent: true, opacity: 0.45 * (1 - i / 26), depthWrite: false })); m.position.set(Math.sin(i * 1.7) * 0.6, Math.cos(i * 2.3) * 0.6, 6 + i * 4.2); m.scale.setScalar(1.4 + i * 0.22); smoke.add(m); }
  g.userData = { rock, head, halo, trail, smoke, flicker: (t) => { const k = 1 + 0.12 * Math.sin(t * 41) + 0.08 * Math.sin(t * 67); head.scale.setScalar(k); halo.scale.setScalar(1 + 0.06 * Math.sin(t * 29)); trail.scale.set(1, 1, k); rock.rotation.set(t * 3, t * 2.2, 0); } };
  return g;
}

// ---------- plaster dust cloud + debris chunks (driven by k 0..1) ----------
export function makeDust(n = 34, seed = 5) {
  const g = new THREE.Group(), R = rng(seed);
  const puffs = [], chunks = [];
  for (let i = 0; i < n; i++) { const m = new THREE.Mesh(G.sphere(1, 10, 8), new THREE.MeshBasicMaterial({ color: '#e8e0d0', transparent: true, opacity: 0.7, depthWrite: false })); m.userData.d = V((R() - 0.5) * 1.4, R() * 0.8 - 0.3, (R() - 0.5) * 1.4); m.userData.s = 0.1 + R() * 0.14; g.add(m); puffs.push(m); }
  for (let i = 0; i < 18; i++) { const m = tmesh(G.box(0.05 + R() * 0.06, 0.02 + R() * 0.02, 0.04 + R() * 0.05), R() < 0.5 ? '#efe6d4' : '#b89a72', { outline: 0.2 }); m.userData.v = V((R() - 0.5) * 2.4, -R() * 1.5, (R() - 0.5) * 2.4); m.userData.r = V(R() * 9, R() * 9, R() * 9); g.add(m); chunks.push(m); }
  g.userData = {
    puffs, chunks,
    // kD = dust age (0..1), kC = chunk fall time (s), floorY = local floor height
    update(kD, kC, floorY = -3) {
      puffs.forEach((m) => { m.visible = kD > 0 && kD < 1; m.position.copy(m.userData.d).multiplyScalar(0.3 + 1.6 * (1 - Math.pow(1 - kD, 3))); m.position.y -= kD * 0.6; m.scale.setScalar(m.userData.s * (1 + 2.0 * kD)); m.material.opacity = 0.45 * (1 - kD) * Math.min(1, kD * 12); });
      chunks.forEach((m) => { m.visible = kC > 0; const tt = Math.max(0, kC); const p = m.userData.v.clone().multiplyScalar(tt); p.y = Math.max(floorY, m.userData.v.y * tt - 4.9 * tt * tt); m.position.copy(p); const r = m.userData.r; m.rotation.set(r.x * Math.min(tt, 0.6), r.y * Math.min(tt, 0.6), r.z * Math.min(tt, 0.6)); });
    },
  };
  return g;
}

// ===================== 1950s LIVING ROOM: couch + quilt, console radio, ceiling (intact / holed), window to the yard =====================
// Couch against the back wall (z -2.6) facing +z. Ann lies along x (head at -x). The rock: ceiling hole above the radio
// (HOLE) -> radio top (RADIO_TOP) -> her hip (HIP). Room 6.4 x 6.4, ceiling 2.7.
export const ROOM = { HOLE: V(1.55, 2.7, -2.15), RADIO_TOP: V(1.55, 1.0, -2.15), HIP: V(0.05, 0.66, -1.95), FLOOR_ROCK: V(0.55, 0.06, -1.0), COUCH: V(0, 0, -2.05) };
export function makeLivingRoom() {
  const g = new THREE.Group(), R = rng(71);
  const fl = part(-3.2, -3.2, 3.2, 3.2, 70, (c) => TEX.woodFloor(c, -3.2, -3.2, 3.2, 3.2, { tone: 'oak', seed: 7 }), { fog: 0.3 }); fl.rotation.x = -Math.PI / 2; g.add(fl);
  const rug = part(-1.6, -1.1, 1.6, 1.1, 90, (c) => TEX.rug(c, -1.6, -1.1, 1.6, 1.1, { base: '#6a3a3a', border: '#d8b46a', ink: '#2f4a5a' }), { fog: 0.3 }); rug.rotation.x = -Math.PI / 2; rug.position.set(0, 0.008, -0.6); g.add(rug);
  const paper = (c, x0, x1) => { TEX.wallpaper(c, x0, 0, x1, 2.7, { base: '#e6d6b0', ink: '#b98f6a', motif: 'flower', step: 0.26 }); c.fillStyle = '#8a6a4a'; c.fillRect(x0, 0, x1 - x0, 0.14); };
  // back wall: window (left), wall clock over the couch, two framed pictures, calendar
  const back = part(-3.2, 0, 3.2, 2.7, 90, (c) => {
    paper(c, -3.2, 3.2);
    TEX.windowPanes(c, -2.75, 1.0, -1.55, 2.25, { frame: '#f2efe6', view: '#a8cce0', cols: 2, rows: 2 });
    c.fillStyle = '#7da55a'; c.fillRect(-2.69, 1.06, 1.08, 0.32); c.fillStyle = '#5e8a45'; c.beginPath(); c.arc(-2.3, 1.38, 0.22, 0, 7); c.fill();
    c.fillStyle = '#f2efe6'; c.fillRect(-2.19, 1.06, 0.04, 1.13); c.fillRect(-2.69, 1.6, 1.08, 0.04);
    for (const [x, y, w, h, col] of [[-0.75, 1.85, 0.5, 0.4, '#8aa0b8'], [0.9, 1.9, 0.42, 0.52, '#c8a070']]) { c.fillStyle = '#5e4430'; c.fillRect(x - w / 2 - 0.04, y - h / 2 - 0.04, w + 0.08, h + 0.08); c.fillStyle = col; c.fillRect(x - w / 2, y - h / 2, w, h); c.fillStyle = '#5a7a5a'; c.fillRect(x - w / 2, y - h / 2, w, h * 0.35); }
    c.fillStyle = '#f6efdc'; c.fillRect(2.3, 1.2, 0.5, 0.66); c.fillStyle = '#c8322c'; c.fillRect(2.3, 1.72, 0.5, 0.14); txt(c, 'NOV', 2.55, 1.79, 0.09, '#f6efdc'); txt(c, '1954', 2.55, 1.64, 0.07, '#2a2426');
    c.fillStyle = '#2a2426'; for (let r = 0; r < 5; r++) for (let k = 0; k < 7; k++) c.fillRect(2.34 + k * 0.064, 1.52 - r * 0.06, 0.035, 0.03);
  }, { fog: 0.3 });
  back.position.set(0, 1.35, -2.6); g.add(back);
  // curtains at the window
  for (const x of [-2.9, -1.4]) { const cu = part(-0.2, 0, 0.2, 1.5, 80, (c) => TEX.curtain(c, -0.2, 0, 0.2, 1.5, { col: '#b8604a' }), { fog: 0.3 }); cu.position.set(x, 1.6, -2.56); g.add(cu); }
  put(g, tmesh(G.cyl(0.02, 0.02, 1.9, 6), '#5e4430', { outline: 0.2 }), -2.15, 2.38, -2.55, 0, 0, Math.PI / 2);
  // side walls: left with a bookcase + lamp, right with a doorway + a coat rack
  const left = part(-3.2, 0, 3.2, 2.7, 60, (c) => { paper(c, -3.2, 3.2); c.fillStyle = '#5e4430'; c.fillRect(0.3, 1.5, 0.7, 0.55); c.fillStyle = '#9ab8c8'; c.fillRect(0.36, 1.56, 0.58, 0.43); }, { fog: 0.3 });
  left.rotation.y = Math.PI / 2; left.position.set(-3.2, 1.35, 0); g.add(left);
  const right = part(-3.2, 0, 3.2, 2.7, 60, (c) => { paper(c, -3.2, 3.2); c.fillStyle = '#6a4a34'; c.fillRect(-0.4, 0, 0.95, 2.1); c.fillStyle = '#5a3e2c'; c.fillRect(-0.32, 0.08, 0.79, 1.96); c.fillStyle = '#e8c86a'; c.beginPath(); c.arc(0.36, 1.0, 0.04, 0, 7); c.fill(); }, { fog: 0.3 });
  right.rotation.y = -Math.PI / 2; right.position.set(3.2, 1.35, 0); g.add(right);
  const front = part(-3.2, 0, 3.2, 2.7, 50, (c) => { paper(c, -3.2, 3.2); TEX.windowPanes(c, -0.8, 1.0, 0.8, 2.2, { frame: '#f2efe6', view: '#b8d6e6', cols: 3, rows: 2 }); }, { fog: 0.3 });
  front.rotation.y = Math.PI; front.position.set(0, 1.35, 3.2); g.add(front);
  // ceiling: intact and holed versions (the hole shows sky through broken laths)
  const ceilDraw = (holed) => (c) => {
    c.fillStyle = '#f2ece0'; c.fillRect(-3.2, -3.2, 6.4, 6.4); c.strokeStyle = '#ded6c6'; c.lineWidth = 0.01; for (let x = -3.2; x < 3.2; x += 0.8) { c.beginPath(); c.moveTo(x, -3.2); c.lineTo(x, 3.2); c.stroke(); }
    c.fillStyle = '#e4dccb'; c.beginPath(); c.arc(0, 0.6, 0.25, 0, 7); c.fill();
    if (holed) { const hx = ROOM.HOLE.x, hz = ROOM.HOLE.z; const Rr = rng(4);
      c.fillStyle = '#d8cdb8'; c.beginPath(); for (let i = 0; i < 18; i++) { const a = (i / 18) * 6.283, r = 0.36 + Rr() * 0.12; c.lineTo(hx + Math.cos(a) * r, hz + Math.sin(a) * r); } c.fill();
      c.fillStyle = '#5a4430'; c.beginPath(); for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.283, r = 0.2 + Rr() * 0.1; c.lineTo(hx + Math.cos(a) * r, hz + Math.sin(a) * r); } c.fill();
      c.fillStyle = '#a8d0ea'; c.beginPath(); for (let i = 0; i < 14; i++) { const a = (i / 14) * 6.283, r = 0.13 + Rr() * 0.05; c.lineTo(hx + Math.cos(a) * r, hz + Math.sin(a) * r); } c.fill();
      c.strokeStyle = '#8a6a4a'; c.lineWidth = 0.025; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(hx - 0.25, hz - 0.15 + i * 0.1); c.lineTo(hx + 0.25, hz - 0.12 + i * 0.1); c.stroke(); }
      c.strokeStyle = '#b8ab94'; c.lineWidth = 0.008; for (let i = 0; i < 9; i++) { const a = i * 0.7; c.beginPath(); c.moveTo(hx + Math.cos(a) * 0.4, hz + Math.sin(a) * 0.4); c.lineTo(hx + Math.cos(a) * (0.7 + Rr() * 0.3), hz + Math.sin(a) * (0.7 + Rr() * 0.3)); c.stroke(); } }
  };
  const ceilA = part(-3.2, -3.2, 3.2, 3.2, 70, ceilDraw(false), { fog: 0.3 }); ceilA.rotation.x = Math.PI / 2; ceilA.position.y = 2.7; g.add(ceilA);
  const ceilB = part(-3.2, -3.2, 3.2, 3.2, 70, ceilDraw(true), { fog: 0.3 }); ceilB.rotation.x = Math.PI / 2; ceilB.position.y = 2.7; g.add(ceilB);
  // ceiling lamp
  put(g, tmesh(G.cyl(0.02, 0.02, 0.3, 6), '#8a7a5a', { outline: 0 }), 0, 2.55, 0.6); put(g, tmesh(G.sphere(0.2, 16, 10), '#f4ead0', { outline: 0.5 }), 0, 2.35, 0.6, 0, 0, 0, 1, 0.6, 1);

  // couch (1950s, rounded arms, tufted back), cushions, a quilt on the back
  const couch = new THREE.Group(); couch.position.copy(ROOM.COUCH); g.add(couch);
  const cc = '#6a8a6a', ccD = '#5a7a5a';
  put(couch, tmesh(rbox(2.3, 0.3, 0.85, 0.08), ccD, { outline: 0.9 }), 0, 0.25, 0);
  put(couch, tmesh(rbox(2.1, 0.16, 0.7, 0.07), cc, { outline: 0.8 }), 0, 0.46, 0.06);
  put(couch, tmesh(rbox(2.3, 0.55, 0.22, 0.1), cc, { outline: 0.9 }), 0, 0.72, -0.34, -0.1, 0, 0);
  for (const s of [-1, 1]) put(couch, tmesh(rbox(0.22, 0.5, 0.85, 0.1), ccD, { outline: 0.9 }), s * 1.18, 0.5, 0);
  for (let i = 0; i < 6; i++) put(couch, tmesh(G.sphere(0.018, 8, 6), '#3e5a3e', { outline: 0 }), -0.85 + i * 0.34, 0.8, -0.22);
  for (const x of [-0.9, 0.9]) put(couch, tmesh(G.box(0.07, 0.1, 0.07), '#4a3424', { outline: 0.3 }), x, 0.05, 0.3);
  put(couch, tmesh(rbox(0.4, 0.14, 0.32, 0.06), '#d8a84a', { outline: 0.6 }), -0.92, 0.6, 0.05, 0, 0, 0.25); // pillow under her head
  // the quilt (patchwork top) - ep7 places it over Ann; userData.quilt
  const quilt = new THREE.Group(); g.add(quilt);
  put(quilt, tmesh(rbox(1.35, 0.14, 0.62, 0.06), '#c8604a', { outline: 0.7 }), 0, 0, 0);
  const qtop = part(-0.66, -0.3, 0.66, 0.3, 200, (c) => { const cols = ['#c8604a', '#f2d06a', '#6f97b4', '#f2efe6', '#7aa05a', '#b8604a']; let k = 0; for (let x = -0.66; x < 0.66; x += 0.165) for (let y = -0.3; y < 0.3; y += 0.15) { c.fillStyle = cols[(k++ * 7) % 6]; c.fillRect(x, y, 0.165, 0.15); } c.strokeStyle = '#f6efdc'; c.lineWidth = 0.006; for (let x = -0.66; x < 0.66; x += 0.165) { c.beginPath(); c.moveTo(x, -0.3); c.lineTo(x, 0.3); c.stroke(); } }, { fog: 0.3 });
  qtop.rotation.x = -Math.PI / 2; qtop.position.y = 0.072; quilt.add(qtop);
  // console radio (no brand): wood cabinet, cloth speaker grille, glowing dial, knobs; a dent appears after the hit
  const radio = new THREE.Group(); radio.position.set(ROOM.RADIO_TOP.x, 0, ROOM.RADIO_TOP.z); g.add(radio);
  put(radio, tmesh(rbox(0.85, 0.92, 0.45, 0.06), '#7a4a2a', { outline: 0.9 }), 0, 0.5, 0);
  for (const x of [-0.36, 0.36]) put(radio, tmesh(G.box(0.06, 0.06, 0.4), '#5a3420', { outline: 0.3 }), x, 0.03, 0);
  const grille = part(-0.32, -0.25, 0.32, 0.25, 300, (c) => { c.fillStyle = '#c8b48a'; c.fillRect(-0.32, -0.25, 0.64, 0.5); c.strokeStyle = '#a8946a'; c.lineWidth = 0.004; for (let y = -0.24; y < 0.25; y += 0.02) { c.beginPath(); c.moveTo(-0.32, y); c.lineTo(0.32, y); c.stroke(); } c.strokeStyle = '#7a4a2a'; c.lineWidth = 0.03; for (const x of [-0.11, 0.11]) { c.beginPath(); c.moveTo(x, -0.25); c.lineTo(x, 0.25); c.stroke(); } }, { fog: 0.3 });
  grille.position.set(0, 0.38, 0.231); radio.add(grille);
  const dial = new THREE.Mesh(new THREE.CircleGeometry(0.07, 24), glow('#f6d68a')); dial.position.set(-0.15, 0.76, 0.232); radio.add(dial);
  put(radio, tmesh(G.box(0.25, 0.05, 0.01), '#f6e6b8', { outline: 0.2 }), 0.12, 0.76, 0.232);
  for (const x of [0.06, 0.2]) put(radio, tmesh(G.cyl(0.03, 0.03, 0.04, 12), '#3a2418', { outline: 0.3 }), x, 0.68, 0.24, Math.PI / 2, 0, 0);
  const dent = put(radio, tmesh(G.cyl(0.09, 0.05, 0.02, 10), '#3a2418', { outline: 0 }), 0.05, 0.965, 0.0, 0, 0, 0, 1, 1, 0.8);
  put(radio, tmesh(G.cyl(0.07, 0.09, 0.03, 12), '#c8a060', { outline: 0.3 }), -0.25, 0.975, -0.05); put(radio, tmesh(G.cyl(0.05, 0.06, 0.18, 10), '#f2efe6', { outline: 0.4 }), -0.25, 1.07, -0.05); // vase
  // side table (left of couch): lamp + phone + photo frames; floor lamp; coffee table with magazines + ashtray-free bowl
  const st = new THREE.Group(); st.position.set(-1.6, 0, -2.2); g.add(st);
  put(st, tmesh(rbox(0.5, 0.06, 0.45, 0.02), '#6a4028', { outline: 0.6 }), 0, 0.62, 0); for (const [x, z] of [[-0.2, -0.18], [0.2, -0.18], [-0.2, 0.18], [0.2, 0.18]]) put(st, tmesh(G.cyl(0.02, 0.015, 0.6, 6), '#5a3420', { outline: 0.3 }), x, 0.3, z);
  put(st, tmesh(G.cyl(0.07, 0.09, 0.22, 12), '#d8c8a8', { outline: 0.4 }), -0.1, 0.76, -0.05); put(st, tmesh(new THREE.CylinderGeometry(0.1, 0.17, 0.2, 16, 1, true), '#f4e6c0', { outline: 0.5 }), -0.1, 0.98, -0.05);
  put(st, tmesh(rbox(0.16, 0.08, 0.2, 0.03), '#1d1d20', { outline: 0.4 }), 0.12, 0.69, 0.05); put(st, tmesh(G.capsule(0.022, 0.14), '#1d1d20', { outline: 0.3 }), 0.12, 0.76, 0.05, 0, 0, Math.PI / 2);
  for (const x of [-0.05, 0.12]) { put(st, tmesh(G.box(0.1, 0.13, 0.015), '#c9a24a', { outline: 0.3 }), x, 0.72, 0.16, -0.2, 0, 0); }
  const ct = new THREE.Group(); ct.position.set(0, 0, -0.75); g.add(ct);
  put(ct, tmesh(rbox(1.1, 0.05, 0.5, 0.03), '#6a4028', { outline: 0.6 }), 0, 0.4, 0); for (const [x, z] of [[-0.48, -0.2], [0.48, -0.2], [-0.48, 0.2], [0.48, 0.2]]) put(ct, tmesh(G.cyl(0.02, 0.012, 0.4, 6), '#5a3420', { outline: 0.3 }), x, 0.2, z);
  put(ct, tmesh(G.box(0.26, 0.012, 0.34), '#c8604a', { outline: 0.2 }), -0.25, 0.43, 0.02, 0, 0.3, 0); put(ct, tmesh(G.box(0.26, 0.012, 0.34), '#6f97b4', { outline: 0.2 }), -0.2, 0.44, -0.02, 0, -0.1, 0);
  put(ct, tmesh(G.cyl(0.12, 0.07, 0.06, 16), '#e8e2d2', { outline: 0.4 }), 0.3, 0.45, 0); for (let i = 0; i < 4; i++) put(ct, tmesh(G.sphere(0.035, 8, 6), ['#c8322c', '#f2c84a', '#7aa05a', '#e88a3a'][i], { outline: 0.2 }), 0.27 + (i % 2) * 0.06, 0.5, -0.03 + (i > 1 ? 0.05 : 0));
  // armchair (right front), floor lamp, bookcase on the left wall, plant, wall clock (hands set by ep7)
  const ac = new THREE.Group(); ac.position.set(2.1, 0, -0.2); ac.rotation.y = -0.9; g.add(ac);
  put(ac, tmesh(rbox(0.85, 0.42, 0.8, 0.1), '#b8604a', { outline: 0.8 }), 0, 0.3, 0); put(ac, tmesh(rbox(0.85, 0.5, 0.18, 0.08), '#b8604a', { outline: 0.8 }), 0, 0.72, -0.32); for (const s of [-1, 1]) put(ac, tmesh(rbox(0.16, 0.3, 0.8, 0.06), '#a85440', { outline: 0.6 }), s * 0.4, 0.6, 0);
  const fl2 = new THREE.Group(); fl2.position.set(-2.6, 0, -0.6); g.add(fl2); put(fl2, tmesh(G.cyl(0.15, 0.18, 0.04, 16), '#2a2426', { outline: 0.3 }), 0, 0.02, 0); put(fl2, tmesh(G.cyl(0.015, 0.015, 1.5, 6), '#c9a24a', { outline: 0.2 }), 0, 0.77, 0); put(fl2, tmesh(new THREE.CylinderGeometry(0.14, 0.24, 0.26, 16, 1, true), '#f4e6c0', { outline: 0.5 }), 0, 1.6, 0);
  const bc = new THREE.Group(); bc.position.set(-3.0, 0, 1.0); g.add(bc); put(bc, tmesh(G.box(0.35, 1.8, 1.2), '#6a4028', { outline: 0.7 }), 0, 0.9, 0); const books = part(-0.55, 0, 0.55, 1.7, 120, (c) => TEX.bookSpines(c, -0.55, 0, 0.55, 1.7, { seed: 7 }), { fog: 0.3 }); books.rotation.y = Math.PI / 2; books.position.set(0.18, 0.88, 0); bc.add(books);
  const pl = new THREE.Group(); pl.position.set(2.7, 0, -2.2); g.add(pl); put(pl, tmesh(G.cyl(0.16, 0.12, 0.3, 12), '#a65a3f', { outline: 0.4 }), 0, 0.15, 0); for (let i = 0; i < 7; i++) put(pl, tmesh(G.sphere(0.13, 10, 8), i % 2 ? '#4f7a3e' : '#5e8a45', { outline: 0.4 }), Math.sin(i * 2.4) * 0.12, 0.42 + i * 0.07, Math.cos(i * 2.4) * 0.12, 0, 0, 0, 0.7, 1.4, 0.7);
  const clock = new THREE.Group(); clock.position.set(0, 2.0, -2.57); g.add(clock);
  put(clock, tmesh(G.cyl(0.2, 0.2, 0.04, 28), '#5e4430', { outline: 0.5 }), 0, 0, 0, Math.PI / 2, 0, 0);
  const cf = part(-0.17, -0.17, 0.17, 0.17, 400, (c) => { c.fillStyle = '#f6efdc'; c.beginPath(); c.arc(0, 0, 0.17, 0, 7); c.fill(); c.fillStyle = '#2a2426'; for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; c.fillRect(Math.sin(a) * 0.14 - 0.006, Math.cos(a) * 0.14 - 0.006, 0.012, 0.012); } }, { fog: 0.3 });
  cf.position.z = 0.022; clock.add(cf);
  const hh = new THREE.Group(), mh = new THREE.Group(); hh.position.z = 0.03; mh.position.z = 0.032; clock.add(hh, mh);
  put(hh, tmesh(G.box(0.016, 0.09, 0.006), '#2a2426', { outline: 0 }), 0, 0.045, 0); put(mh, tmesh(G.box(0.012, 0.13, 0.006), '#2a2426', { outline: 0 }), 0, 0.065, 0);
  // the falling rock, the floor rock, dust (world space, moved by ep7)
  const rock = makeRock(7, 0.1); g.add(rock);
  const fire = new THREE.Mesh(G.sphere(0.2, 12, 10), glow('#ffb45a', 0.0, true)); rock.add(fire);
  const dust = makeDust(); g.add(dust);
  const dust2 = makeDust(26, 9); g.add(dust2);
  // sky patch above the hole (seen when looking up)
  const skyP = new THREE.Mesh(G.box(3, 0.02, 3), glow('#a8d0ea')); skyP.position.set(ROOM.HOLE.x, 3.6, ROOM.HOLE.z); g.add(skyP);
  const setTime = (hours) => { hh.rotation.z = -(hours / 12) * Math.PI * 2; mh.rotation.z = -(hours % 1) * Math.PI * 2; };
  setTime(1.75);
  g.userData = { couch, quilt, radio, dent, rock, fire, dust, dust2, clock: setTime, hole: (on) => { ceilA.visible = !on; ceilB.visible = on; dent.visible = on; }, ceilA, ceilB };
  g.userData.hole(false);
  return g;
}

// ---------- 1950s car (generic, rounded, two-tone, chrome bumpers). Faces +x. ----------
export function makeCar(body = '#c84a4a', top = '#f2efe6', { police = false } = {}) {
  const g = new THREE.Group();
  put(g, tmesh(rbox(4.6, 0.62, 1.9, 0.26), body, { outline: 0.9 }), 0, 0.72, 0);
  put(g, tmesh(rbox(2.4, 0.58, 1.66, 0.22), top, { outline: 0.9 }), -0.25, 1.3, 0);
  put(g, tmesh(G.box(2.3, 0.42, 1.68), '#2f4250', { outline: 0 }), -0.25, 1.32, 0);
  put(g, tmesh(G.box(0.08, 0.44, 1.5), '#2f4250', { outline: 0 }), 0.95, 1.3, 0, 0, 0, -0.45);
  for (const s of [-1, 1]) { put(g, tmesh(G.box(4.7, 0.1, 0.12), '#d8dce0', { outline: 0.3 }), 0, 0.5, s * 0.92); put(g, tmesh(G.cyl(0.1, 0.1, 1.9, 10), '#d8dce0', { outline: 0.4 }), s * 2.32, 0.55, 0, Math.PI / 2, 0, 0); }
  for (const z of [-0.65, 0.65]) { put(g, new THREE.Mesh(G.sphere(0.13, 12, 10), glow('#fff4d0')), 2.3, 0.82, z); put(g, new THREE.Mesh(G.sphere(0.08, 10, 8), glow('#c8322c')), -2.32, 0.82, z); }
  const wheels = [];
  for (const [x, z] of [[-1.45, 0.86], [1.45, 0.86], [-1.45, -0.86], [1.45, -0.86]]) { const w = new THREE.Group(); w.position.set(x, 0.38, z); g.add(w); put(w, tmesh(G.cyl(0.38, 0.38, 0.26, 18), '#1d1d20', { outline: 0.5 }), 0, 0, 0, Math.PI / 2, 0, 0); put(w, tmesh(G.cyl(0.2, 0.2, 0.28, 14), '#f2efe6', { outline: 0 }), 0, 0, 0, Math.PI / 2, 0, 0); wheels.push(w); }
  let beacon = null;
  if (police) { put(g, tmesh(G.box(1.8, 0.06, 1.7), '#f2efe6', { outline: 0.3 }), -0.25, 1.6, 0); beacon = put(g, new THREE.Mesh(G.cyl(0.1, 0.12, 0.16, 12), glow('#e83a2a')), -0.25, 1.72, 0); }
  g.userData = { wheels, beacon, roll: (d) => wheels.forEach((w) => (w.rotation.z = -d / 0.38)) };
  return g;
}

// ===================== YARD + TOWN: the Day 4 farmhouse yard re-dressed as the Hodges house, crowd, cars, a hole in the roof =====================
export function makeTown() {
  const y = makeYard(); const g = y.group, house = y.house;
  // roof hole (front slope) + a puff of dust there
  const front = house.children.find((c) => c.type === 'Group' && Math.abs(c.position.y - 3.7) < 0.01);
  const slope = front ? front.children[1] : null;
  const roofHole = new THREE.Group(); if (slope) slope.add(roofHole); roofHole.position.set(2.6, 0.09, 0.4);
  put(roofHole, tmesh(G.cyl(0.3, 0.3, 0.02, 12), '#1d1a1a', { outline: 0.4 }), 0, 0, 0, 0, 0, 0, 1, 1, 0.8);
  for (let i = 0; i < 7; i++) put(roofHole, tmesh(G.box(0.16, 0.03, 0.05), '#6a5a4a', { outline: 0.2 }), Math.cos(i) * 0.33, 0.02, Math.sin(i) * 0.26, 0, i, 0);
  // crowd at the fence and on the road (simple extras), plus named slots ep7 fills with rigs
  const crowd = new THREE.Group(); g.add(crowd); const R = rng(91);
  for (let i = 0; i < 26; i++) { const e = makeExtra(7100 + i, { coat: ['#7a4a2a', '#3a5a8a', '#c8a85a', '#5a6a4a', '#8a3a4a', '#6f97b4', '#d8c8a8', '#4a3a52'][i % 8], hair: ['#3a2219', '#6a4a2a', '#2a2426', '#9a948a', '#5a3424'][i % 5] }); const x = -12 + (i % 13) * 1.9 + R() * 0.6, z = 7.2 + Math.floor(i / 13) * 1.3 + R() * 0.5; e.position.set(x, 0, z); e.rotation.y = Math.PI + (R() - 0.5) * 0.8; crowd.add(e); }
  const police = makeCar('#1d1f26', '#f2efe6', { police: true }); police.position.set(-7.5, 0, 12.6); g.add(police);
  const truck = makeTruck('#5a6a80', 1); truck.position.set(6.5, 0, 12.4); truck.rotation.y = -Math.PI / 2; g.add(truck);
  const flashes = []; for (let i = 0; i < 3; i++) { const f = new THREE.Mesh(G.sphere(0.5, 12, 10), glow('#ffffff', 0.9, true)); f.visible = false; g.add(f); flashes.push(f); }
  const meteor = makeMeteor(); g.add(meteor);
  // a few big clouds high up (no faces)
  for (let i = 0; i < 6; i++) { const c = cloud3d(800 + i, { fog: 0.35, puffs: 6 }); c.position.set(-260 + i * 110, 120 + (i % 3) * 30, -380 - (i % 2) * 120); c.scale.setScalar(14 + (i % 3) * 4); g.add(c); }
  g.userData = { house, roofHole, crowd, police, truck, flashes, meteor };
  roofHole.visible = false;
  return g;
}

// ===================== LAW OFFICE (1954): panelled walls, bookcases, desk, blinds; also the "is it real?" lab desk =====================
export function makeLawOffice() {
  const g = new THREE.Group();
  const fl = part(-4, -4, 4, 4, 50, (c) => TEX.woodFloor(c, -4, -4, 4, 4, { tone: 'walnut', seed: 3 }), { fog: 0.3 }); fl.rotation.x = -Math.PI / 2; g.add(fl);
  const wallD = (c, x0, x1) => TEX.wall(c, x0, 0, x1, 3, { top: '#d8ccb0', low: '#6a4a34', dado: 1.1, rail: '#4a3424', panels: true });
  const back = part(-4, 0, 4, 3, 70, (c) => { wallD(c, -4, 4); c.fillStyle = '#4a3424'; c.fillRect(0.9, 1.15, 1.8, 1.4); c.fillStyle = '#dce8ee'; c.fillRect(0.98, 1.23, 1.64, 1.24); c.fillStyle = '#c8b890'; for (let y = 1.26; y < 2.47; y += 0.08) c.fillRect(0.98, y, 1.64, 0.045); for (const x of [-1.6, -0.9]) { c.fillStyle = '#c9a24a'; c.fillRect(x - 0.25, 1.6, 0.5, 0.38); c.fillStyle = '#f6efdc'; c.fillRect(x - 0.21, 1.64, 0.42, 0.3); c.fillStyle = '#2a2426'; c.fillRect(x - 0.15, 1.82, 0.3, 0.03); c.fillRect(x - 0.12, 1.74, 0.24, 0.02); } }, { fog: 0.3 });
  back.position.set(0, 1.5, -3); g.add(back);
  for (const s of [-1, 1]) { const w = part(-4, 0, 4, 3, 40, (c) => wallD(c, -4, 4), { fog: 0.3 }); w.rotation.y = -s * Math.PI / 2; w.position.set(s * 3.4, 1.5, 0); g.add(w); }
  for (const x of [-3.0, 3.0]) { const bc = new THREE.Group(); bc.position.set(x, 0, -2.2); bc.rotation.y = x < 0 ? Math.PI / 2 : -Math.PI / 2; g.add(bc); put(bc, tmesh(G.box(1.4, 2.2, 0.4), '#4a3424', { outline: 0.7 }), 0, 1.1, 0); const b = part(-0.65, 0, 0.65, 2.1, 120, (c) => TEX.bookSpines(c, -0.65, 0, 0.65, 2.1, { seed: x > 0 ? 5 : 6 }), { fog: 0.3 }); b.position.set(0, 1.1, 0.21); bc.add(b); }
  // desk + green lamp + papers + a nameplate (blank) + pen stand; two client chairs
  put(g, tmesh(rbox(2.2, 0.08, 1.0, 0.03), '#5a3a26', { outline: 0.7 }), 0, 0.78, -1.2); put(g, tmesh(G.box(2.1, 0.72, 0.9), '#4a3020', { outline: 0.6 }), 0, 0.38, -1.25);
  const lamp = new THREE.Group(); lamp.position.set(-0.75, 0.82, -1.45); g.add(lamp); put(lamp, tmesh(G.cyl(0.08, 0.1, 0.03, 14), '#c9a24a', { outline: 0.3 }), 0, 0.015, 0); put(lamp, tmesh(G.cyl(0.012, 0.012, 0.3, 6), '#c9a24a', { outline: 0.2 }), 0, 0.16, 0); put(lamp, tmesh(new THREE.CylinderGeometry(0.06, 0.12, 0.12, 14, 1, true), '#2a6a4a', { outline: 0.4 }), 0, 0.33, 0.04, 0.3, 0, 0);
  put(g, tmesh(G.box(0.36, 0.08, 0.06), '#c9a24a', { outline: 0.3 }), 0.55, 0.86, -0.82, -0.3, 0, 0);
  for (let i = 0; i < 3; i++) put(g, tmesh(G.box(0.3, 0.005, 0.4), '#f2ecdc', { outline: 0.2 }), -0.2 + i * 0.04, 0.83 + i * 0.005, -1.1, 0, i * 0.15, 0);
  const chairs = []; for (const x of [-0.6, 0.6]) { const ch = new THREE.Group(); ch.position.set(x, 0, 0.15); g.add(ch); put(ch, tmesh(rbox(0.5, 0.08, 0.5, 0.03), '#6a3a2a', { outline: 0.5 }), 0, 0.46, 0); put(ch, tmesh(rbox(0.5, 0.55, 0.06, 0.03), '#6a3a2a', { outline: 0.5 }), 0, 0.78, 0.24); for (const [a, b] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) put(ch, tmesh(G.cyl(0.02, 0.02, 0.45, 6), '#4a2a1a', { outline: 0.2 }), a, 0.22, b); chairs.push(ch); }
  const boss = new THREE.Group(); boss.position.set(0, 0, -2.0); g.add(boss); put(boss, tmesh(rbox(0.6, 0.1, 0.55, 0.04), '#3a2a22', { outline: 0.5 }), 0, 0.48, 0); put(boss, tmesh(rbox(0.6, 0.75, 0.1, 0.05), '#3a2a22', { outline: 0.5 }), 0, 0.9, -0.25);
  // the five hundred dollars: a stack of plain green notes (no real bill art) + a magnifier for the lab use
  const cash = new THREE.Group(); g.add(cash); const notes = [];
  for (let i = 0; i < 10; i++) { const n = tmesh(G.box(0.16, 0.004, 0.07), i % 2 ? '#7aa07a' : '#8ab08a', { outline: 0.15 }); cash.add(n); notes.push(n); }
  const mag = new THREE.Group(); g.add(mag); put(mag, tmesh(G.torus(0.07, 0.01), '#2a2426', { outline: 0 }), 0, 0, 0); put(mag, new THREE.Mesh(new THREE.CircleGeometry(0.07, 20), new THREE.MeshBasicMaterial({ color: '#cfe6f0', transparent: true, opacity: 0.25, depthWrite: false })), 0, 0, 0); put(mag, tmesh(G.cyl(0.012, 0.012, 0.14, 6), '#5a3420', { outline: 0.2 }), 0, -0.14, 0);
  // the lawsuit paper (plain words only)
  const suit = part(-0.15, -0.2, 0.15, 0.2, 700, (c) => { c.fillStyle = '#f6efdc'; c.fillRect(-0.15, -0.2, 0.3, 0.4); txt(c, 'LAWSUIT', 0, 0.15, 0.045, '#2a2426'); c.fillStyle = '#8a8478'; for (let k = 0; k < 9; k++) c.fillRect(-0.12, 0.08 - k * 0.028, k % 3 === 2 ? 0.14 : 0.24, 0.008); c.strokeStyle = '#2a2426'; c.lineWidth = 0.004; c.beginPath(); c.moveTo(0.02, -0.17); c.bezierCurveTo(0.05, -0.14, 0.07, -0.19, 0.12, -0.16); c.stroke(); }, { fog: 0.2 });
  g.add(suit);
  g.userData = { chairs, cash, notes, mag, suit };
  return g;
}

// ===================== MUSEUM: the meteorite on a plinth in a glass case, labels, photos, visitors =====================
export function makeMuseum7() {
  const g = new THREE.Group();
  const floor = part(-7, -8, 7, 8, 40, (c) => TEX.checkerTiles(c, -7, -8, 7, 8, { a: '#e9e2d0', b: '#4a5a6a', size: 0.6, diagonal: false }), { fog: 0.3 }); floor.rotation.x = -Math.PI / 2; g.add(floor);
  const wall = (c, x0, x1) => { c.fillStyle = '#6a3a3a'; c.fillRect(x0, 0, x1 - x0, 4.5); c.fillStyle = '#5a2e2e'; c.fillRect(x0, 0, x1 - x0, 1.0); c.fillStyle = '#c9a24a'; c.fillRect(x0, 1.0, x1 - x0, 0.04); };
  const back = part(-7, 0, 7, 4.5, 60, (c) => {
    wall(c, -7, 7); txt(c, 'METEORITES', 0, 3.8, 0.3, '#f2e2b0');
    for (const [x, kind] of [[-4.4, 0], [-2.4, 1], [2.4, 2], [4.4, 1]]) { c.fillStyle = '#c9a24a'; c.fillRect(x - 0.7, 1.6, 1.4, 1.3); c.fillStyle = kind === 0 ? '#1f2a3a' : kind === 1 ? '#f2efe6' : '#8aa0b8'; c.fillRect(x - 0.62, 1.68, 1.24, 1.14);
      if (kind === 0) { c.strokeStyle = '#ffd88a'; c.lineWidth = 0.05; c.beginPath(); c.moveTo(x - 0.5, 2.7); c.lineTo(x + 0.3, 1.9); c.stroke(); c.fillStyle = '#ffb45a'; c.beginPath(); c.arc(x + 0.32, 1.88, 0.07, 0, 7); c.fill(); }
      if (kind === 1) { c.fillStyle = '#2a2426'; c.fillRect(x - 0.5, 2.55, 1.0, 0.12); for (let k = 0; k < 7; k++) c.fillRect(x - 0.5, 2.4 - k * 0.1, 1.0 * (k % 3 === 2 ? 0.6 : 1), 0.03); }
      if (kind === 2) { c.fillStyle = '#efeae0'; c.fillRect(x - 0.4, 1.75, 0.8, 0.5); c.fillStyle = '#5a5f6a'; c.beginPath(); c.moveTo(x - 0.5, 2.25); c.lineTo(x, 2.6); c.lineTo(x + 0.5, 2.25); c.fill(); c.fillStyle = '#1d1a1a'; c.beginPath(); c.arc(x + 0.2, 2.35, 0.05, 0, 7); c.fill(); } }
  }, { fog: 0.3 });
  back.position.set(0, 2.25, -6); g.add(back);
  for (const s of [-1, 1]) { const w = part(-8, 0, 8, 4.5, 30, (c) => { wall(c, -8, 8); for (let x = -6; x < 8; x += 3.2) { c.fillStyle = '#e8e2d2'; c.fillRect(x - 0.6, 1.4, 1.2, 0.9); c.fillStyle = '#5a4a40'; c.beginPath(); c.arc(x, 1.85, 0.25, 0, 7); c.fill(); } }, { fog: 0.3 }); w.rotation.y = -s * Math.PI / 2; w.position.set(s * 7, 2.25, 0); g.add(w); }
  const ceil = part(-7, -8, 7, 8, 10, (c) => { c.fillStyle = '#2a2026'; c.fillRect(-7, -8, 14, 16); }, { fog: 0.3 }); ceil.rotation.x = Math.PI / 2; ceil.position.y = 4.5; g.add(ceil);
  const cs = new THREE.Group(); cs.position.set(0, 0, -3.2); g.add(cs);
  put(cs, tmesh(rbox(1.2, 1.0, 1.2, 0.03), '#e8e2d2', { outline: 0.8 }), 0, 0.5, 0);
  put(cs, tmesh(G.box(1.1, 0.04, 1.1), '#2a1e18', { outline: 0 }), 0, 1.02, 0);
  const gl = new THREE.Mesh(G.box(1.12, 0.9, 1.12), new THREE.MeshBasicMaterial({ color: '#cfe6f0', transparent: true, opacity: 0.14, depthWrite: false })); gl.position.y = 1.49; cs.add(gl);
  const ed = new THREE.LineSegments(new THREE.EdgesGeometry(G.box(1.12, 0.9, 1.12)), new THREE.LineBasicMaterial({ color: '#e8f4f8' })); ed.position.y = 1.49; cs.add(ed);
  const rock = makeRock(7, 0.17); rock.position.set(0, 1.2, 0); cs.add(rock);
  put(cs, tmesh(G.cyl(0.12, 0.16, 0.05, 14), '#c9a24a', { outline: 0.3 }), 0, 1.06, 0);
  const lab = part(-0.35, -0.12, 0.35, 0.12, 300, (cc) => { cc.fillStyle = '#f6efdc'; cc.fillRect(-0.35, -0.12, 0.7, 0.24); txt(cc, 'METEORITE', 0, 0.04, 0.08, '#2a2426'); txt(cc, 'FELL 30 NOV 1954, ALABAMA', 0, -0.06, 0.035, '#5e4430', '700 100px Poppins'); }, { fog: 0.2 });
  lab.position.set(0, 0.72, 0.605); cs.add(lab);
  for (const x of [-1.4, 1.4]) { put(g, tmesh(G.cyl(0.04, 0.06, 0.95, 10), '#c9a24a', { outline: 0.3 }), x, 0.47, -1.8); put(g, tmesh(G.sphere(0.06, 10, 8), '#c9a24a', { outline: 0.2 }), x, 0.97, -1.8); }
  put(g, tmesh(new THREE.TorusGeometry(1.4, 0.025, 6, 20, Math.PI), '#8a2a2a', { outline: 0 }), 0, 0.92, -1.8, Math.PI, 0, 0, 1, 0.12, 1);
  const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 1.3, 4.2, 20, 1, true), glow('#fff4d8', 0.07, true)); sp.position.set(0, 2.4, -3.2); g.add(sp); put(g, tmesh(G.cyl(0.1, 0.14, 0.25, 12), '#1a1a1e', { outline: 0.3 }), 0, 4.4, -3.2);
  for (const x of [-4.4, 4.4]) { const c2 = new THREE.Group(); c2.position.set(x, 0, -4.6); g.add(c2); put(c2, tmesh(rbox(0.9, 0.9, 0.7, 0.03), '#e8e2d2', { outline: 0.6 }), 0, 0.45, 0); const r2 = makeRock(x > 0 ? 11 : 12, 0.1); r2.position.y = 1.0; c2.add(r2); }
  const visitors = []; for (let i = 0; i < 5; i++) { const e = makeExtra(7500 + i, { coat: ['#7a4a2a', '#3a5a8a', '#c8a85a', '#5a6a4a', '#8a3a4a'][i], hair: ['#3a2219', '#6a4a2a', '#2a2426', '#c9a24a', '#5a3424'][i] }); e.position.set([-4, 3.8, -2.6, 4.8, 1.8][i], 0, [1.5, 0.8, 3.2, 3, 4.6][i]); e.rotation.y = [Math.PI - 0.5, Math.PI + 0.6, Math.PI, Math.PI + 0.3, Math.PI][i]; g.add(e); visitors.push(e); }
  put(g, tmesh(rbox(2.4, 0.45, 0.7, 0.05), '#5e4430', { outline: 0.6 }), 0, 0.23, 3.4);
  g.userData = { rock, visitors, cs };
  return g;
}

// ===================== FARM: dirt road through cotton/stubble fields, a red barn, fences, hay, trees; the new car =====================
export const Hfarm = (x, z) => { const r = Math.hypot(x, z); return Math.max(0, r - 60) * 0.1 + Math.sin(x * 0.03) * Math.max(0, r - 60) * 0.05; };
export function makeFarm() {
  const g = new THREE.Group(), R = rng(81);
  g.add(terrain(Hfarm, 600, 120, '#a89a6a'));
  const field = part(-40, -40, 40, 40, 6, (c) => { c.fillStyle = '#8a7048'; c.fillRect(-40, -40, 80, 80); for (let y = -40; y < 40; y += 0.9) { c.fillStyle = '#6e5636'; c.fillRect(-40, y, 80, 0.32); } }, { fog: 0.6 }); field.rotation.x = -Math.PI / 2; field.position.set(-46, 0.02, -10); g.add(field);
  const field2 = part(-40, -40, 40, 40, 6, (c) => { c.fillStyle = '#b8a070'; c.fillRect(-40, -40, 80, 80); for (let y = -40; y < 40; y += 0.9) { c.fillStyle = '#9a8458'; c.fillRect(-40, y, 80, 0.3); } }, { fog: 0.6 }); field2.rotation.x = -Math.PI / 2; field2.position.set(46, 0.02, -10); g.add(field2);
  // cotton bolls on the left field (instanced white dots on stalks)
  const bolls = []; for (let i = 0; i < 900; i++) { const x = -8 - R() * 70, z = -45 + R() * 70; bolls.push(M4(x, 0.5 + R() * 0.3, z, 0.12, 0.12, 0.12)); }
  g.add(tinst(G.sphere(1, 6, 5), '#f6f2ea', bolls, null, { outline: 0 }));
  const road = part(-3, -200, 3, 200, 8, (c) => { c.fillStyle = '#b88a5a'; c.fillRect(-3, -200, 6, 400); c.fillStyle = '#a07648'; for (const x of [-1.4, 1.4]) c.fillRect(x - 0.3, -200, 0.6, 400); }, { fog: 0.6 }); road.rotation.x = -Math.PI / 2; road.position.set(0, 0.03, 0); g.add(road);
  // fence posts + wire both sides of the road
  const posts = []; for (let z = -120; z < 120; z += 3) for (const x of [-4.2, 4.2]) posts.push(M4(x, 0.6, z, 0.12, 1.2, 0.12));
  g.add(tinst(G.box(1, 1, 1), '#6a4a34', posts, null, { outline: 0.3 }));
  for (const x of [-4.2, 4.2]) for (const y of [0.55, 0.95]) g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(x, y, -120), V(x, y, 120)]), new THREE.LineBasicMaterial({ color: '#4a4a4a' })));
  // red barn + white trim, silo, hay bales, a farmhouse, an old wagon
  const barn = new THREE.Group(); barn.position.set(16, 0, -22); barn.rotation.y = -0.4; g.add(barn);
  put(barn, tmesh(gableGeo(9, 4.5, 3, 12), '#a63a2e', { outline: 1.4 }), 0, 0, 0, 0, Math.PI / 2, 0);
  for (const s of [-1, 1]) put(barn, tmesh(G.box(12.6, 0.2, 5.6), '#4a4a50', { outline: 1 }), 0, 6.0, s * 2.3, s * 0.59, 0, 0);
  const door = part(-1.6, 0, 1.6, 3.4, 60, (c) => { c.fillStyle = '#8a2e26'; c.fillRect(-1.6, 0, 3.2, 3.4); c.strokeStyle = '#f2efe6'; c.lineWidth = 0.12; c.strokeRect(-1.55, 0.05, 3.1, 3.3); c.beginPath(); c.moveTo(-1.55, 0.05); c.lineTo(1.55, 3.35); c.moveTo(1.55, 0.05); c.lineTo(-1.55, 3.35); c.moveTo(0, 0); c.lineTo(0, 3.4); c.stroke(); }, { fog: 0.6 });
  door.position.set(6.02, 1.7, 0); door.rotation.y = Math.PI / 2; barn.add(door);
  put(barn, tmesh(G.cyl(1.8, 1.8, 9, 20), '#c8c4b8', { outline: 1 }), -3, 4.5, 6.5); put(barn, tmesh(G.sphere(1.8, 20, 10), '#8a8e94', { outline: 1 }), -3, 9, 6.5, 0, 0, 0, 1, 0.5, 1);
  for (let i = 0; i < 7; i++) put(g, tmesh(G.cyl(0.7, 0.7, 1.2, 16), '#d8b860', { outline: 0.6 }), 8 + (i % 4) * 1.6, 0.7, -12 + Math.floor(i / 4) * 1.6, Math.PI / 2, 0, 0);
  const fh = new THREE.Group(); fh.position.set(-14, 0, -30); g.add(fh); put(fh, tmesh(gableGeo(8, 3, 2.2, 7), '#e8dcc4', { outline: 1.2 }), 0, 0, 0); for (const s of [-1, 1]) put(fh, tmesh(G.box(8.6, 0.14, 4.6), '#5a5f6a', { outline: 0.8 }), 0, 4.15, s * 1.75, s * 0.9, 0, 0);
  const wag = new THREE.Group(); wag.position.set(-6.5, 0, -6); wag.rotation.y = 0.5; g.add(wag); put(wag, tmesh(G.box(3, 0.5, 1.6), '#8a6a44', { outline: 0.7 }), 0, 0.9, 0); for (const [x, z] of [[-1, 0.9], [1, 0.9], [-1, -0.9], [1, -0.9]]) put(wag, tmesh(G.torus(0.45, 0.06), '#4a3424', { outline: 0.3 }), x, 0.5, z);
  // trees + forest on the far hills, power poles along the road
  g.add(forest(Hfarm, 600, [-280, 280, -280, 280], (x, z) => Math.hypot(x, z) < 70 || Math.abs(x) < 8, 401));
  for (let z = -100; z < 100; z += 22) { put(g, tmesh(G.cyl(0.14, 0.18, 8, 8), '#5e4a3a', { outline: 0.5 }), 5.6, 4, z); put(g, tmesh(G.box(1.8, 0.12, 0.12), '#5e4a3a', { outline: 0.3 }), 5.6, 7.6, z); }
  g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(5.6, 7.7, -100), V(5.6, 7.5, 0), V(5.6, 7.7, 100)]), new THREE.LineBasicMaterial({ color: '#2a2426' })));
  // the farmer's piece of the rock on the road, the shiny new car, the buyer's black car
  const rock = makeRock(11, 0.07); rock.position.set(-0.9, 0.1, 3); g.add(rock);
  const car = makeCar('#4aa0a8', '#f2efe6'); car.position.set(1.4, 0, -6); car.rotation.y = Math.PI / 2; g.add(car);
  const black = makeCar('#22242a', '#22242a'); black.position.set(1.6, 0, 9); black.rotation.y = -Math.PI / 2; g.add(black);
  for (let i = 0; i < 5; i++) { const c = cloud3d(900 + i, { fog: 0.35, puffs: 6 }); c.position.set(-250 + i * 120, 90 + (i % 2) * 30, -320); c.scale.setScalar(12 + (i % 3) * 3); g.add(c); }
  g.userData = { rock, car, black, barn };
  return g;
}

// ---------- a newspaper (made-up masthead, no real paper's name or logo) ----------
export function makeNewspaper() {
  return part(-0.22, -0.3, 0.22, 0.3, 600, (c) => {
    c.fillStyle = '#efe8d8'; c.fillRect(-0.22, -0.3, 0.44, 0.6);
    txt(c, 'THE DAILY NEWS', 0, 0.255, 0.05, '#1a1720'); c.fillStyle = '#1a1720'; c.fillRect(-0.2, 0.225, 0.4, 0.004);
    txt(c, 'SPACE ROCK', 0, 0.18, 0.06, '#1a1720'); txt(c, 'HITS WOMAN!', 0, 0.12, 0.06, '#1a1720');
    c.fillStyle = '#8a8478'; c.fillRect(-0.19, -0.08, 0.17, 0.16); c.fillStyle = '#5a5248'; c.beginPath(); c.arc(-0.105, 0.0, 0.05, 0, 7); c.fill();
    c.fillStyle = '#6a6458'; for (let k = 0; k < 14; k++) { c.fillRect(0.0, 0.07 - k * 0.025, 0.19, 0.008); } for (let k = 0; k < 7; k++) c.fillRect(-0.19, -0.11 - k * 0.025, 0.17, 0.008);
  }, { fog: 0.2 });
}
