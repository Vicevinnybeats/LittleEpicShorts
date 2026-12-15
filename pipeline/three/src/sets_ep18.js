// 3D toon sets for Day 18 (British Airways Flight 5390, 10 June 1990). Owner rules: no airline logos, no livery, no
// registration, no flags, no insignia (plain uniforms), no real signs, no faces in clouds or sky, no gore, dense sets.
// - makeOneEleven(): a plain twin-jet with the engines at the back and a T-tail (sets_ep2 makeDC9, recoloured to plain
//   white + grey, no red fin band), real windscreen panes on the nose (the captain's pane can blow out), landing gear,
//   a burst of white puffs + flying pane pieces.
// - makeCockpit18(): a 1980s cockpit in the PLANE's local frame (child of the plane, nose toward -z): round dials,
//   control columns with yokes, centre pedestal with throttles, overhead panel, the cockpit door (blows in), checklist
//   papers (fly in the wind), jump seat. Floor at CK.F. The left front pane is a hole when blown.
// - makeHangar18(): the night hangar the day before: the plane on its gear, a work platform at the nose, lamps, a tool
//   cart, a parts carousel with drawers of bolts, a bolt tray.
// - makeBolts18(): two bolts side by side for the twist (one a tiny bit thinner).
// - makeHosp18(): a hospital room in daylight (bed with rails, drip stand, monitor, flowers, curtain, window).
// - makeAirfield18(): a runway with plain markings, taxiway, small terminal, tower, hangars, fire engines and an
//   ambulance (plain, no words), stairs; it sits on the England-from-the-air ground of sets_ep8 makeCountry.
import * as THREE from 'three';
import { rng } from './draw.js';
import { part } from './layer.js';
import { tmesh, tinst, G, rbox } from './toon.js';
import { put, txt } from './sets_ep3.js';
import { makeDC9 } from './sets_ep2.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const glow = (col, op = 1, add = false) => new THREE.MeshBasicMaterial({ color: col, transparent: op < 1 || add, opacity: op, depthWrite: !(op < 1 || add), blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, fog: false });
const glass = (op = 0.14, col = '#bfe0f0') => new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, depthWrite: false, side: THREE.DoubleSide });
const M4 = (x, y, z, sx, sy, sz, ry = 0, rx = 0, rz = 0) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(sx, sy, sz));
const col = (h) => new THREE.Color(h);

// ===================== THE PLANE (metres, nose toward -z; fuselage radius 1.65, nose ellipsoid centre z -16) =====================
export const NOSE = { R: 1.65, C: -16, L: 3.135, GEAR_Y: -3.2 };
// point on the nose surface at (x, y), and its outward normal
export const noseZ = (x, y) => NOSE.C - NOSE.L * Math.sqrt(Math.max(0, 1 - (x * x + y * y) / (NOSE.R * NOSE.R)));
export const noseN = (x, y) => { const z = noseZ(x, y); return V(x / NOSE.R ** 2, y / NOSE.R ** 2, (z - NOSE.C) / NOSE.L ** 2).normalize(); };
export function makeOneEleven({ ol = 2, fog = 0.3 } = {}) {
  const g = makeDC9({ ol, fog });
  // plain colours: grey cheatline, grey fin (no red band, no logo)
  g.traverse((o) => { const u = o.material && o.material.uniforms; if (!u || !u.uColor) return; const h = u.uColor.value.getHexString(); if (h === '2c4a7a') u.uColor.value.set('#8a96a4'); if (h === 'c23a2c') u.uColor.value.set('#b8c0c6'); });
  const front = g.userData.front;
  // hide the DC-9's small dark cockpit glass, put real panes on the nose (two front, two side each way)
  front.children.forEach((c) => { if (c.position.z < -18 && c.position.y > 0.4) c.visible = false; });
  const pane = (x, y, w, h, colr = '#2a3440') => { const p = V(x, y, noseZ(x, y)), n = noseN(x, y); const m = tmesh(rbox(w, h, 0.04, 0.03), colr, { outline: 0.5, fog }); m.position.copy(p).addScaledVector(n, 0.012); m.lookAt(p.clone().add(n)); front.add(m); return m; };
  const paneL = pane(-0.42, 0.95, 0.66, 0.44), paneR = pane(0.42, 0.95, 0.66, 0.44);
  pane(-0.98, 0.78, 0.42, 0.34); pane(0.98, 0.78, 0.42, 0.34); pane(-1.25, 0.62, 0.34, 0.3); pane(1.25, 0.62, 0.34, 0.3);
  // the hole where the left pane was: dark inside, a frame rim
  const hole = pane(-0.42, 0.95, 0.6, 0.38, '#0e1014'); hole.visible = false;
  const HOLE = V(-0.42, 0.95, noseZ(-0.42, 0.95)), HOLE_N = noseN(-0.42, 0.95);
  // landing gear (wheels touch at local y GEAR_Y)
  const gear = new THREE.Group(); g.add(gear); gear.visible = false;
  for (const [x, z, n] of [[0, -14.2, 1], [-2.4, 1.0, 2], [2.4, 1.0, 2]]) {
    put(gear, tmesh(G.cyl(0.1, 0.1, 1.3, 10), '#a9b3b8', { outline: 0.6, fog }), x, -2.3, z);
    for (let i = 0; i < n; i++) for (const q of [-1, 1]) put(gear, tmesh(G.cyl(0.36, 0.36, 0.26, 18), '#1d1d22', { outline: 0.6, fog }), x + q * 0.2, NOSE.GEAR_Y + 0.36, z + (n > 1 ? (i - 0.5) * 0.85 : 0), 0, 0, Math.PI / 2);
  }
  // the burst: white puffs + the pane in two pieces flying off (k 0..1)
  const burst = new THREE.Group(); g.add(burst);
  for (let i = 0; i < 14; i++) { const m = tmesh(G.sphere(1, 12, 9), i % 3 ? '#f4f6f8' : '#d8e2ea', { outline: 0.6, fog }); m.userData.o = V(Math.cos(i * 2.4) * 0.5, 0.3 + (i % 4) * 0.25, -0.2 - (i % 5) * 0.2); burst.add(m); }
  const bits = []; for (let i = 0; i < 2; i++) { const b = tmesh(rbox(0.34, 0.4, 0.03, 0.02), '#3a4652', { outline: 0.6, fog }); g.add(b); bits.push(b); }
  const doBurst = (k) => {
    burst.visible = k > 0.001 && k < 1; bits.forEach((b) => (b.visible = k > 0.001 && k < 1));
    burst.children.forEach((m) => { const o = m.userData.o; m.position.copy(HOLE).addScaledVector(HOLE_N, (0.3 + o.y * 2.2) * Math.min(1, k * 3)).add(V(o.x * (0.3 + k * 1.5), 0, k * k * 7 * (0.5 + o.y))); m.scale.setScalar(0.1 + k * 0.4); });
    bits.forEach((b, i) => { b.position.copy(HOLE).add(V(-0.2 - i * 0.5 * k, 0.3 + k * (2.5 + i), k * (6 + i * 3))); b.rotation.set(k * 7 + i, k * 5, k * 3 * (i ? -1 : 1)); });
  };
  doBurst(0);
  g.userData = { ...g.userData, front, paneL, paneR, hole, HOLE, HOLE_N, gear, burst: doBurst, setBlown: (b) => { paneL.visible = !b; hole.visible = b; } };
  return g;
}

// ===================== COCKPIT (in the plane's local frame) =====================
// captain left (x -0.46), first officer right (x 0.46), facing -z. CK.HOLE_B / HOLE_T: bottom / top middle of the left
// front pane (the hole). YOKE_L/R: centre of each yoke wheel. DOOR: hinge of the cockpit door (back wall, right side).
export const CK = {
  F: -0.45, SEAT_Y: 0.05, CAPT: V(-0.46, -0.45, -16.95), FO: V(0.46, -0.45, -16.95),
  HOLE_B: V(-0.44, 0.62, -18.3), HOLE_T: V(-0.44, 1.28, -17.95), YOKE_L: V(-0.46, 0.42, -17.38), YOKE_R: V(0.46, 0.42, -17.38),
  GLARE: V(-0.44, 0.6, -18.0), THR: V(0, 0.38, -17.3), DOOR: V(0.78, -0.45, -15.55), JUMP: V(-0.62, -0.45, -15.85), BACK_Z: -15.55,
};
export function makeCockpit18() {
  const g = new THREE.Group(), o = { outline: 0.5, fog: 0.05 };
  const SH = '#8a8e96', SH2 = '#6a6e76', PANEL = '#3a3e44', F = CK.F;
  // floor, side walls, ceiling, back bulkhead with door gap
  put(g, tmesh(G.box(2.6, 0.08, 3.0), '#3a3c42', o), 0, F - 0.04, -16.95);
  put(g, tmesh(G.box(2.2, 0.01, 2.6), '#4a4652', { outline: 0 }), 0, F + 0.005, -16.9);
  for (const s of [-1, 1]) {
    put(g, tmesh(G.box(0.08, 1.05, 3.0), SH, o), s * 1.25, F + 0.52, -16.95);
    put(g, tmesh(G.box(0.08, 0.4, 3.0), SH, o), s * 1.12, 1.4, -16.95, 0, 0, s * 0.45);
    for (const z of [-17.75, -16.7, -15.9]) put(g, tmesh(G.box(0.08, 0.75, 0.1), SH2, o), s * 1.22, 0.95, z, 0, 0, s * 0.15);
    put(g, tmesh(G.box(0.1, 0.75, 0.1), SH2, o), s * 0.88, 0.95, -18.12, 0.5, 0, s * 0.3); // corner post
    // side windows (glass) between the posts
    const w = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.55), glass(0.1)); w.position.set(s * 1.2, 0.95, -17.2); w.rotation.set(0, s * Math.PI / 2, s * 0.15); g.add(w);
    // side consoles with a grab handle + a map pocket stuffed with papers
    put(g, tmesh(rbox(0.32, 0.55, 1.2, 0.03), PANEL, o), s * 1.02, F + 0.27, -17.0);
    put(g, tmesh(G.box(0.04, 0.3, 0.5), '#c8c0a8', { outline: 0.3, fog: 0.05 }), s * 1.18, F + 0.75, -16.6);
  }
  put(g, tmesh(G.box(2.3, 0.08, 2.6), SH, o), 0, 1.55, -16.75);
  // overhead panel with switches (sloping down to the windscreen)
  put(g, tmesh(G.box(1.3, 0.08, 1.1), PANEL, o), 0, 1.45, -17.25, -0.35, 0, 0);
  const sw = []; const R = rng(18); for (let i = 0; i < 64; i++) sw.push(M4(-0.56 + (i % 16) * 0.075, 1.39 - Math.floor(i / 16) * 0.06, -17.6 + Math.floor(i / 16) * 0.17, 0.025, 0.02, 0.035, 0, -0.35));
  g.add(tinst(G.box(1, 1, 1), '#d8dce0', sw, sw.map(() => col(R() < 0.18 ? '#f5cf5a' : R() < 0.2 ? '#e86a4a' : '#d8dce0')), { outline: 0, fog: 0.05 }));
  // windscreen: centre post, top frame, sill; glass panes (the left one can go)
  put(g, tmesh(G.box(0.1, 0.78, 0.1), SH2, o), 0, 0.95, -18.12, 0.5, 0, 0);
  put(g, tmesh(G.box(1.9, 0.1, 0.12), SH2, o), 0, 1.3, -17.93, 0.5, 0, 0);
  put(g, tmesh(G.box(1.9, 0.08, 0.14), SH2, o), 0, 0.6, -18.32, 0.5, 0, 0);
  const pane = (x) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.72), glass(0.12)); m.position.set(x, 0.95, -18.12); m.rotation.x = -0.5; g.add(m); return m; };
  const paneL = pane(-0.44), paneR = pane(0.44);
  // glare shield + main instrument panel with round dials (canvas)
  put(g, tmesh(rbox(2.0, 0.1, 0.55, 0.04), '#24272b', o), 0, 0.55, -17.98);
  put(g, tmesh(G.box(2.0, 0.62, 0.12), PANEL, o), 0, 0.22, -17.78, -0.12, 0, 0);
  const dials = part(-0.95, -0.28, 0.95, 0.28, 700, (c) => {
    c.fillStyle = '#26292d'; c.fillRect(-0.95, -0.28, 1.9, 0.56);
    const r2 = rng(5);
    for (let i = 0; i < 26; i++) {
      const x = -0.86 + (i % 13) * 0.143 + (Math.floor(i / 13) ? 0.05 : 0), y = Math.floor(i / 13) ? -0.13 : 0.11, r = i % 13 === 6 ? 0.03 : 0.052;
      c.fillStyle = '#101214'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.strokeStyle = '#8a9096'; c.lineWidth = 0.006; c.stroke();
      c.strokeStyle = '#e8e8e8'; c.lineWidth = 0.003; for (let k = 0; k < 10; k++) { const a = k * 0.63; c.beginPath(); c.moveTo(x + Math.cos(a) * r * 0.75, y + Math.sin(a) * r * 0.75); c.lineTo(x + Math.cos(a) * r * 0.92, y + Math.sin(a) * r * 0.92); c.stroke(); }
      const a = r2() * 6.28; c.strokeStyle = i % 5 === 2 ? '#f5cf5a' : '#f4f4f4'; c.lineWidth = 0.006; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8); c.stroke();
      if (i === 2 || i === 10) { c.fillStyle = '#2f6ab0'; c.beginPath(); c.arc(x, y, r * 0.85, Math.PI, 0); c.fill(); c.fillStyle = '#8a5a2a'; c.beginPath(); c.arc(x, y, r * 0.85, 0, Math.PI); c.fill(); }
    }
    c.fillStyle = '#e86a4a'; c.fillRect(-0.05, 0.2, 0.1, 0.03);
  }, { fog: 0, flash: 0 });
  dials.position.set(0, 0.22, -17.715); dials.rotation.x = -0.12; g.add(dials);
  // master warning lights (toggle)
  const warn = []; for (const s of [-1, 1]) { const w = new THREE.Mesh(G.box(0.07, 0.04, 0.02), glow('#ff3a2a')); w.position.set(s * 0.62, 0.53, -17.72); w.visible = false; g.add(w); warn.push(w); }
  // centre pedestal with two throttle levers, radio boxes
  put(g, tmesh(rbox(0.42, 0.72, 0.85, 0.04), PANEL, o), 0, F + 0.36, -17.25);
  put(g, tmesh(G.box(0.36, 0.04, 0.7), '#3a3e44', { outline: 0.3, fog: 0.05 }), 0, F + 0.73, -17.25, -0.08, 0, 0);
  for (const s of [-1, 1]) { put(g, tmesh(G.box(0.03, 0.2, 0.03), '#9aa0a8', { outline: 0.3, fog: 0.05 }), s * 0.06, 0.4, -17.32, -0.3, 0, 0); put(g, tmesh(G.box(0.06, 0.05, 0.05), '#1d1d22', { outline: 0.3, fog: 0.05 }), s * 0.06, 0.5, -17.37); }
  for (let i = 0; i < 4; i++) put(g, tmesh(G.box(0.3, 0.012, 0.1), '#1a1c20', { outline: 0 }), 0, F + 0.76, -17.0 + i * 0.13 - 0.3);
  // seats (captain, first officer) with headrests and armrests; control columns with yokes
  const yokes = [];
  for (const s of [-1, 1]) {
    const st = new THREE.Group(); st.position.set(s * 0.46, F, -16.95); g.add(st);
    put(st, tmesh(rbox(0.5, 0.12, 0.5, 0.04), '#3a3640', { outline: 0.6, fog: 0.05 }), 0, 0.44, 0);
    put(st, tmesh(rbox(0.5, 0.82, 0.12, 0.05), '#3a3640', { outline: 0.6, fog: 0.05 }), 0, 0.88, 0.27, -0.12, 0, 0);
    put(st, tmesh(rbox(0.34, 0.2, 0.1, 0.04), '#4a4652', { outline: 0.5, fog: 0.05 }), 0, 1.38, 0.33, -0.12, 0, 0);
    for (const q of [-1, 1]) put(st, tmesh(G.box(0.05, 0.05, 0.36), '#2a2a2e', { outline: 0.3, fog: 0.05 }), q * 0.27, 0.68, 0.02);
    put(st, tmesh(G.cyl(0.07, 0.1, 0.38, 12), '#2a2a2e', { outline: 0.4, fog: 0.05 }), 0, 0.19, 0);
    // harness straps (loose)
    for (const q of [-1, 1]) put(st, tmesh(G.box(0.05, 0.6, 0.012), '#5a6a8a', { outline: 0 }), q * 0.13, 0.95, 0.2, -0.12, 0, 0);
    const y = new THREE.Group(); y.position.set(s * 0.46, 0, -17.45); g.add(y);
    put(y, tmesh(G.box(0.07, 0.7, 0.07), '#2a2c30', { outline: 0.4, fog: 0.05 }), 0, F + 0.35 + 0.1, 0);
    const wh = new THREE.Group(); wh.position.set(0, 0.42, 0.07); y.add(wh);
    put(wh, tmesh(rbox(0.34, 0.05, 0.05, 0.02), '#1d1d22', { outline: 0.4, fog: 0.05 }), 0, 0, 0);
    for (const q of [-1, 1]) put(wh, tmesh(rbox(0.05, 0.16, 0.06, 0.02), '#1d1d22', { outline: 0.4, fog: 0.05 }), q * 0.16, 0.06, 0, 0, 0, -q * 0.15);
    put(wh, tmesh(G.cyl(0.03, 0.03, 0.04, 10), '#c8a030', { outline: 0.2, fog: 0.05 }), 0, 0, 0.03, Math.PI / 2);
    yokes.push(wh);
  }
  // the back wall with the door (hinged on the right; blown = it swings forward onto the pedestal)
  put(g, tmesh(G.box(1.05, 2.0, 0.08), '#6a6e74', o), -0.6, F + 1.0, CK.BACK_Z);
  put(g, tmesh(G.box(0.4, 2.0, 0.08), '#6a6e74', o), 1.05, F + 1.0, CK.BACK_Z);
  put(g, tmesh(G.box(0.8, 0.12, 0.08), '#6a6e74', o), 0.45, F + 1.95, CK.BACK_Z);
  const door = new THREE.Group(); door.position.copy(CK.DOOR); g.add(door);
  put(door, tmesh(rbox(0.68, 1.85, 0.05, 0.02), '#7a7e86', { outline: 0.6, fog: 0.05 }), -0.34, 0.93, 0);
  put(door, tmesh(G.box(0.12, 0.03, 0.04), '#c8ccd0', { outline: 0.3, fog: 0.05 }), -0.6, 1.0, -0.04);
  // jump seat (folded down) behind the captain
  put(g, tmesh(rbox(0.4, 0.08, 0.36, 0.03), '#3a3640', { outline: 0.5, fog: 0.05 }), CK.JUMP.x, F + 0.45, CK.JUMP.z);
  put(g, tmesh(rbox(0.4, 0.6, 0.08, 0.03), '#3a3640', { outline: 0.5, fog: 0.05 }), CK.JUMP.x, F + 0.85, CK.JUMP.z + 0.2);
  // two coffee cups in their holders, a headset hanging, checklist on a clip
  for (const s of [-1, 1]) put(g, tmesh(G.cyl(0.035, 0.03, 0.09, 12), '#f4efe6', { outline: 0.3, fog: 0.05 }), s * 1.02, F + 0.6, -17.35);
  put(g, tmesh(G.torus(0.09, 0.012, Math.PI), '#1d1d22', { outline: 0.3, fog: 0.05 }), 1.18, 1.05, -16.6, 0, Math.PI / 2, 0);
  // checklist papers (fly in the wind; positions set per frame)
  const papers = new THREE.Group(); g.add(papers);
  for (let i = 0; i < 9; i++) { const p = tmesh(G.box(0.21, 0.004, 0.29), i % 3 ? '#f4f2ea' : '#e8dca8', { outline: 0.3, fog: 0.05 }); p.userData.o = V(-0.8 + (i % 3) * 0.6, F + 0.3 + (i % 4) * 0.3, -16.2 - (i % 5) * 0.4); papers.add(p); }
  papers.visible = false;
  g.userData = { paneL, paneR, door, yokes, warn, papers, dials, setBlown: (b) => { paneL.visible = !b; } };
  return g;
}

// ===================== HANGAR (the night before): plane on its gear, work platform at the nose =====================
// floor y 0; the plane at HG.PLANE (nose toward -z). HG.DECK: top of the platform deck (world). HG.CORNER: lower outer
// corner of the left pane (world) where the bolts go. HG.TRAY: the bolt tray on the deck rail.
export const HG = { PLANE: V(0, 3.2, 0), DECK_Y: 2.75 };
export function makeHangar18() {
  const g = new THREE.Group(), R = rng(81), o = { outline: 1, fog: 0.4 };
  put(g, tmesh(G.box(70, 0.1, 80), '#5a5c60', { outline: 0 }), 0, -0.05, -10);
  // painted floor lines (plain)
  for (const x of [-8, 8]) put(g, tmesh(G.box(0.25, 0.01, 60), '#d8b84a', { outline: 0 }), x, 0.005, -10);
  // walls with ribs, roof trusses, high windows (night), big doors open at the back
  for (const s of [-1, 1]) {
    put(g, tmesh(G.box(0.4, 18, 80), '#6a7078', o), s * 30, 9, -10);
    for (let z = -46; z <= 26; z += 8) put(g, tmesh(G.box(0.8, 18, 0.6), '#4a5058', o), s * 29.5, 9, z);
    for (let z = -44; z <= 24; z += 8) { const w = new THREE.Mesh(new THREE.PlaneGeometry(5, 2.2), glow('#1a2a4a')); w.position.set(s * 29.7, 14, z); w.rotation.y = -s * Math.PI / 2; g.add(w); }
  }
  put(g, tmesh(G.box(60, 0.4, 80), '#4a5058', o), 0, 18.2, -10);
  for (let z = -46; z <= 26; z += 6) { put(g, tmesh(G.box(60, 0.5, 0.4), '#3a4048', { outline: 0.8, fog: 0.4 }), 0, 17.4, z); for (let x = -27; x <= 27; x += 4.5) put(g, tmesh(G.box(0.15, 2.2, 0.15), '#3a4048', { outline: 0.4, fog: 0.4 }), x, 16.6, z, 0, 0, (x / 4.5) % 2 ? 0.6 : -0.6); }
  put(g, tmesh(G.box(60, 18, 0.4), '#6a7078', o), 0, 9, -50);
  // the back doors (open), the night apron and runway lights beyond
  put(g, tmesh(G.box(14, 18, 0.5), '#5a6068', o), -23, 9, 30); put(g, tmesh(G.box(14, 18, 0.5), '#5a6068', o), 23, 9, 30);
  const apron = []; for (let i = 0; i < 40; i++) apron.push(M4(-60 + (i % 20) * 6, 0.2, 60 + Math.floor(i / 20) * 40, 0.25, 0.25, 0.25));
  g.add(tinst(G.sphere(1, 8, 6), '#ffd88a', apron, null, { outline: 0, fog: 0.2 }));
  // hanging work lamps (glows) and their light pools
  const lamps = [];
  for (const [x, z] of [[-5, -22], [5, -22], [-5, -8], [5, -8], [-5, 6], [5, 6]]) {
    put(g, tmesh(G.cyl(0.02, 0.02, 9, 6), '#2a2a2e', { outline: 0 }), x, 13.5, z);
    put(g, tmesh(G.cyl(0.25, 0.9, 0.6, 16), '#3a3e44', { outline: 0.5, fog: 0.4 }), x, 9, z);
    const b = new THREE.Mesh(G.sphere(0.35, 12, 8), glow('#fff0c8')); b.position.set(x, 8.7, z); g.add(b); lamps.push(b);
    const pool = new THREE.Mesh(new THREE.CircleGeometry(4.5, 32), glow('#fff2d0', 0.12, true)); pool.rotation.x = -Math.PI / 2; pool.position.set(x, 0.01, z); g.add(pool);
  }
  // the work platform at the nose (left side): deck, rails, stairs, wheels
  const P = HG.PLANE, D = HG.DECK_Y;
  const pf = new THREE.Group(); g.add(pf);
  put(pf, tmesh(G.box(1.5, 0.1, 2.6), '#d8a028', { outline: 0.6, fog: 0.3 }), P.x - 1.9, D - 0.05, P.z - 18.5);
  for (const [dx, dz] of [[-0.7, -1.25], [-0.7, 1.25], [0.7, -1.25], [0.7, 1.25]]) put(pf, tmesh(G.box(0.08, D, 0.08), '#a8781a', { outline: 0.4, fog: 0.3 }), P.x - 1.9 + dx, D / 2, P.z - 18.5 + dz);
  put(pf, tmesh(G.box(0.05, 0.05, 2.6), '#d8a028', { outline: 0.4, fog: 0.3 }), P.x - 2.62, D + 1.0, P.z - 18.5);
  for (const dz of [-1.25, 1.25]) put(pf, tmesh(G.box(1.5, 0.05, 0.05), '#d8a028', { outline: 0.4, fog: 0.3 }), P.x - 1.9, D + 1.0, P.z - 18.5 + dz);
  for (const dz of [-1.25, 0, 1.25]) put(pf, tmesh(G.box(0.05, 1.0, 0.05), '#d8a028', { outline: 0.3, fog: 0.3 }), P.x - 2.62, D + 0.5, P.z - 18.5 + dz);
  for (let i = 0; i < 9; i++) put(pf, tmesh(G.box(1.0, 0.06, 0.3), '#a8781a', { outline: 0.3, fog: 0.3 }), P.x - 1.9, D - 0.3 - i * 0.3, P.z - 16.95 + i * 0.3);
  // the bolt tray on the deck + a clip lamp on the rail
  const tray = new THREE.Group(); tray.position.set(P.x - 2.3, D + 0.02, P.z - 18.0); pf.add(tray);
  put(tray, tmesh(rbox(0.36, 0.05, 0.24, 0.01), '#7a8088', { outline: 0.3, fog: 0.2 }), 0, 0.025, 0);
  const bm = []; for (let i = 0; i < 30; i++) bm.push(M4(-0.14 + (i % 6) * 0.055, 0.055, -0.08 + Math.floor(i / 6) * 0.04, 0.008, 0.03, 0.008, 0, Math.PI / 2 * (i % 2), 0.3));
  tray.add(tinst(G.cyl(1, 1, 1, 8), '#c8ccd0', bm, null, { outline: 0, fog: 0.2 }));
  const clip = new THREE.Mesh(G.sphere(0.12, 10, 8), glow('#fff4d8')); clip.position.set(P.x - 2.62, D + 1.25, P.z - 17.6); pf.add(clip);
  const clipPool = new THREE.Mesh(G.sphere(1.2, 16, 12), glow('#fff2d0', 0.06, true)); clipPool.position.copy(clip.position); pf.add(clipPool);
  // tool cart, parts carousel (drawers), toolboxes, ladders, stands, a tug, cones
  const cart = new THREE.Group(); cart.position.set(-5.2, 0, -16.5); g.add(cart);
  put(cart, tmesh(rbox(1.2, 0.9, 0.6, 0.03), '#c83a2c', { outline: 0.6, fog: 0.3 }), 0, 0.55, 0);
  for (let i = 0; i < 4; i++) put(cart, tmesh(G.box(1.1, 0.012, 0.01), '#2a2a2e', { outline: 0 }), 0, 0.3 + i * 0.18, 0.305);
  put(cart, tmesh(G.box(1.25, 0.06, 0.65), '#3a3a40', { outline: 0.4, fog: 0.3 }), 0, 1.03, 0);
  for (const [x, z] of [[-0.5, -0.25], [0.5, -0.25], [-0.5, 0.25], [0.5, 0.25]]) put(cart, tmesh(G.cyl(0.07, 0.07, 0.05, 10), '#1d1d22', { outline: 0.3, fog: 0.3 }), x, 0.07, z, 0, 0, Math.PI / 2);
  const car = new THREE.Group(); car.position.set(-8.5, 0, -20); g.add(car);
  put(car, tmesh(G.cyl(0.9, 0.9, 1.9, 8), '#3a5a8a', { outline: 0.6, fog: 0.3 }), 0, 0.95, 0);
  for (let i = 0; i < 24; i++) { const a = (i % 8) * Math.PI / 4, y = 0.35 + Math.floor(i / 8) * 0.55; put(car, tmesh(G.box(0.5, 0.4, 0.04), '#5a7aaa', { outline: 0.3, fog: 0.3 }), Math.sin(a) * 0.92, y, Math.cos(a) * 0.92, 0, a, 0); put(car, tmesh(G.box(0.16, 0.03, 0.03), '#e8e8e8', { outline: 0 }), Math.sin(a) * 0.95, y + 0.08, Math.cos(a) * 0.95, 0, a, 0); }
  for (let i = 0; i < 6; i++) put(g, tmesh(rbox(0.7, 0.4, 0.4, 0.03), ['#c83a2c', '#3a5a8a', '#d8a028'][i % 3], { outline: 0.5, fog: 0.4 }), -14 + i * 1.1, 0.2, -40 + (i % 2) * 0.5);
  for (let i = 0; i < 3; i++) { const l = new THREE.Group(); l.position.set(12 + i * 3, 0, -30); g.add(l); for (const q of [-1, 1]) put(l, tmesh(G.box(0.06, 3.2, 0.06), '#c8ccd0', { outline: 0.3, fog: 0.4 }), q * 0.25, 1.6, 0, 0.12); for (let k = 0; k < 8; k++) put(l, tmesh(G.box(0.5, 0.04, 0.04), '#c8ccd0', { outline: 0 }), 0, 0.3 + k * 0.38, -0.04 * k); }
  for (let i = 0; i < 6; i++) put(g, tmesh(G.cyl(0.03, 0.18, 0.5, 10), '#f07a2a', { outline: 0.4, fog: 0.4 }), -4 + i * 1.6, 0.25, 9.5);
  const tug = new THREE.Group(); tug.position.set(9, 0, -12); g.add(tug);
  put(tug, tmesh(rbox(2.4, 0.9, 3.6, 0.1), '#d8a028', { outline: 0.6, fog: 0.4 }), 0, 0.75, 0); put(tug, tmesh(rbox(1.6, 0.9, 1.2, 0.08), '#3a3e44', { outline: 0.5, fog: 0.4 }), 0, 1.6, 0.8);
  for (const [x, z] of [[-1.1, -1.1], [1.1, -1.1], [-1.1, 1.1], [1.1, 1.1]]) put(tug, tmesh(G.cyl(0.4, 0.4, 0.3, 14), '#1d1d22', { outline: 0.4, fog: 0.4 }), x, 0.4, z, 0, 0, Math.PI / 2);
  // shelves of parts boxes along the left wall
  const sb = [], sc = []; for (let i = 0; i < 90; i++) { sb.push(M4(-28.6, 0.4 + Math.floor(i / 30) * 1.1, -40 + (i % 30) * 2.2, 0.8, 0.6, 1.6)); sc.push(col(['#a8885a', '#8a6a4a', '#c8a878', '#6a7a8a'][Math.floor(R() * 4)])); }
  g.add(tinst(G.box(1, 1, 1), '#ffffff', sb, sc, { outline: 0.5, fog: 0.4 }));
  for (let k = 0; k < 4; k++) put(g, tmesh(G.box(1.2, 0.06, 66), '#5a5e64', { outline: 0.4, fog: 0.4 }), -28.6, 0.05 + k * 1.1, -7);
  g.userData = { lamps, tray, clip, cart };
  return g;
}

// ===================== THE TWO BOLTS (for the twist): right one is the correct one, left one a tiny bit thinner =====================
// lying on a palm-sized cloth; y 0 = the cloth top. Each bolt along x, head at -x.
export function makeBolts18() {
  const g = new THREE.Group();
  put(g, tmesh(rbox(0.16, 0.004, 0.11, 0.002), '#3a4a6a', { outline: 0.2 }), 0, -0.002, 0);
  const bolt = (r, len, z) => {
    const b = new THREE.Group(); b.position.set(0, r, z); g.add(b);
    put(b, tmesh(G.cyl(r * 1.9, r * 1.9, r * 1.4, 6), '#c8ccd2', { outline: 0.12, spec: 0.6 }), -len / 2 - r * 0.7, 0, 0, 0, 0, Math.PI / 2);
    put(b, tmesh(G.cyl(r, r, len, 16), '#b8bec6', { outline: 0.12, spec: 0.6 }), 0, 0, 0, 0, 0, Math.PI / 2);
    const th = []; for (let i = 0; i < 14; i++) th.push(M4(len * 0.05 + i * len * 0.032, 0, 0, r * 1.08, r * 0.25, r * 1.08, 0, 0, Math.PI / 2 + 0.12));
    b.add(tinst(G.cyl(1, 1, 1, 14), '#9aa2aa', th, null, { outline: 0 }));
    return b;
  };
  const thin = bolt(0.0034 * 0.8, 0.05, -0.022), good = bolt(0.0034, 0.05, 0.022);
  return Object.assign(g, { userData: { thin, good } });
}

// ===================== HOSPITAL ROOM (daylight): bed along z, head at -z, window on the left =====================
export const HS = { BED: V(0, 0, 0), MATTRESS_Y: 0.62, PILLOW: V(0, 0.74, -0.8), CHAIR: V(0.95, 0, 0.15), RAIL_R: V(0.5, 0.86, 0.1) };
export function makeHosp18() {
  const g = new THREE.Group(), o = { outline: 0.6, fog: 0.1 };
  put(g, tmesh(G.box(6, 0.08, 6), '#c8ccc4', { outline: 0 }), 0, -0.04, 0);
  put(g, tmesh(G.box(0.1, 3, 6), '#e6ece4', o), -2.5, 1.5, 0); put(g, tmesh(G.box(6, 3, 0.1), '#dfe6e0', o), 0, 1.5, -1.9); put(g, tmesh(G.box(0.1, 3, 6), '#e6ece4', o), 2.6, 1.5, 0);
  put(g, tmesh(G.box(6, 0.3, 0.12), '#a8c0b8', { outline: 0 }), 0, 1.0, -1.84);
  // window with a sunny sky and trees
  const win = part(-0.9, -0.65, 0.9, 0.65, 400, (c) => { const gr = c.createLinearGradient(0, -0.65, 0, 0.65); gr.addColorStop(0, '#d8eef4'); gr.addColorStop(1, '#7ab0d8'); c.fillStyle = gr; c.fillRect(-0.9, -0.65, 1.8, 1.3); c.fillStyle = '#6a9a4a'; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(-0.9 + i * 0.22, -0.55 + (i % 3) * 0.05, 0.16, 0, 7); c.fill(); } c.fillStyle = '#c8b8a0'; c.fillRect(0.3, -0.65, 0.4, 0.3); }, { fog: 0, flash: 0 });
  win.position.set(-2.44, 1.55, 0.2); win.rotation.y = Math.PI / 2; g.add(win);
  put(g, tmesh(G.box(0.12, 1.4, 0.08), '#f4f4f0', o), -2.42, 1.55, 0.2); put(g, tmesh(G.box(0.12, 0.08, 1.9), '#f4f4f0', o), -2.42, 1.55, 0.2);
  // curtain rail + curtain on the right
  put(g, tmesh(G.box(0.04, 0.04, 3.2), '#b8bcc0', { outline: 0 }), 1.5, 2.5, 0.2);
  for (let i = 0; i < 6; i++) put(g, tmesh(G.box(0.05, 2.2, 0.28), i % 2 ? '#8ab8c0' : '#7aa8b0', { outline: 0.3, fog: 0.1 }), 1.5 + (i % 2) * 0.04, 1.4, 1.0 + i * 0.25, 0, 0.3 * (i % 2 ? 1 : -1), 0);
  // bed
  const bed = new THREE.Group(); g.add(bed);
  put(bed, tmesh(rbox(1.0, 0.1, 2.1, 0.03), '#b9c3bd', o), 0, 0.5, 0);
  for (const [x, z] of [[-0.45, -1.0], [0.45, -1.0], [-0.45, 1.0], [0.45, 1.0]]) put(bed, tmesh(G.cyl(0.03, 0.03, 0.5), '#8f9aa0', { outline: 0.4 }), x, 0.25, z);
  put(bed, tmesh(G.box(1.0, 0.8, 0.05), '#b9c3bd', o), 0, 0.85, -1.05);
  put(bed, tmesh(rbox(0.95, 0.15, 2.0, 0.06), '#f4efe6', o), 0, 0.6, 0);
  put(bed, tmesh(rbox(0.6, 0.16, 0.4, 0.07), '#f4f6f8', o), 0, 0.74, -0.78, 0.35, 0, 0);
  const blanket = put(bed, tmesh(rbox(1.0, 0.08, 1.3, 0.04), '#9cc7cf', o), 0, 0.74, 0.35);
  for (const s of [-1, 1]) { put(bed, tmesh(G.box(0.03, 0.03, 1.1), '#c8ccd0', { outline: 0.3 }), s * 0.5, 0.86, 0.1); for (const z of [-0.4, 0.6]) put(bed, tmesh(G.cyl(0.015, 0.015, 0.25), '#c8ccd0', { outline: 0.2 }), s * 0.5, 0.74, z); }
  // drip stand, monitor on a trolley, side table with flowers + water jug, visitor chair, get-well cards
  put(g, tmesh(G.cyl(0.015, 0.015, 1.9), '#c8ccd0', { outline: 0.3 }), -0.8, 0.95, -0.9); put(g, tmesh(rbox(0.12, 0.18, 0.04, 0.02), '#e8f0f4', { outline: 0.3 }), -0.8, 1.75, -0.9);
  put(g, tmesh(G.cyl(0.25, 0.25, 0.03, 5), '#8a9096', { outline: 0.3 }), -0.8, 0.02, -0.9);
  put(g, tmesh(rbox(0.45, 0.9, 0.4, 0.03), '#d8dcd8', o), 1.0, 0.45, -1.4); const scr = put(g, tmesh(rbox(0.4, 0.3, 0.08, 0.02), '#2a3038', o), 1.0, 1.1, -1.4);
  const ecg = part(-0.16, -0.1, 0.16, 0.1, 900, (c) => { c.fillStyle = '#0a1a14'; c.fillRect(-0.16, -0.1, 0.32, 0.2); c.strokeStyle = '#5ae87a'; c.lineWidth = 0.006; c.beginPath(); for (let x = -0.15; x < 0.15; x += 0.004) { const k = ((x + 0.15) * 12) % 1; c.lineTo(x, k > 0.45 && k < 0.5 ? 0.06 : k > 0.5 && k < 0.55 ? -0.05 : 0); } c.stroke(); }, { fog: 0, flash: 0 });
  ecg.position.set(1.0, 1.1, -1.355); g.add(ecg);
  put(g, tmesh(rbox(0.5, 0.6, 0.45, 0.03), '#c8b898', o), -0.95, 0.3, -0.1);
  put(g, tmesh(G.cyl(0.06, 0.05, 0.2, 12), '#bfe0f0', { outline: 0.3 }), -0.85, 0.7, -0.2);
  const fl = []; for (let i = 0; i < 9; i++) fl.push(M4(-1.05 + Math.cos(i * 0.7) * 0.08, 0.85 + (i % 3) * 0.04, 0.05 + Math.sin(i * 0.7) * 0.08, 0.045, 0.045, 0.045));
  g.add(tinst(G.sphere(1, 8, 6), '#ffffff', fl, fl.map((_, i) => col(['#f0c040', '#e86a6a', '#f4f4f0'][i % 3])), { outline: 0.3 }));
  put(g, tmesh(G.cyl(0.05, 0.06, 0.2, 10), '#6a8ab0', { outline: 0.3 }), -1.05, 0.7, 0.05);
  for (let i = 0; i < 4; i++) put(g, tmesh(G.box(0.12, 0.16, 0.01), ['#f4e8c8', '#c8e0f0', '#f0c8c8', '#d8f0c8'][i], { outline: 0.2 }), -1.15 + i * 0.1, 0.68, -0.32, -0.2, 0.2 * (i - 1.5), 0);
  const ch = new THREE.Group(); ch.position.copy(HS.CHAIR); g.add(ch);
  put(ch, tmesh(rbox(0.48, 0.08, 0.46, 0.03), '#5a7a9a', o), 0, 0.46, 0); put(ch, tmesh(rbox(0.48, 0.55, 0.07, 0.03), '#5a7a9a', o), 0.0, 0.76, 0.22);
  for (const [x, z] of [[-0.2, -0.18], [0.2, -0.18], [-0.2, 0.18], [0.2, 0.18]]) put(ch, tmesh(G.cyl(0.02, 0.02, 0.44), '#8a9096', { outline: 0.2 }), x, 0.22, z);
  g.userData = { bed, blanket, scr };
  return g;
}

// ===================== AIRFIELD (on the England ground of sets_ep8 makeCountry): runway along z through the origin =====================
export const AF = { RWY_W: 46, RWY_L: 1800, STAND: V(90, 0, 120), FIRE: V(70, 0, -260) };
export function makeAirfield18() {
  const g = new THREE.Group(), R = rng(185), o = { outline: 1.2, fog: 0.6 };
  put(g, tmesh(G.box(AF.RWY_W, 0.2, AF.RWY_L), '#4a4c52', { outline: 0, fog: 0.7 }), 0, 0.1, 0);
  put(g, tmesh(G.box(AF.RWY_W + 160, 0.1, AF.RWY_L + 200), '#7a9a52', { outline: 0, fog: 0.8 }), 0, 0.05, 0);
  const marks = []; for (let z = -AF.RWY_L / 2 + 60; z < AF.RWY_L / 2 - 60; z += 40) marks.push(M4(0, 0.22, z, 0.9, 0.02, 18));
  for (const e of [-1, 1]) for (let i = 0; i < 8; i++) marks.push(M4(-17 + i * 4.8 + (i > 3 ? 1.2 : 0), 0.22, e * (AF.RWY_L / 2 - 30), 1.8, 0.02, 30));
  g.add(tinst(G.box(1, 1, 1), '#f2f0ea', marks, null, { outline: 0, fog: 0.7 }));
  // edge lights
  const el = []; for (let z = -AF.RWY_L / 2; z <= AF.RWY_L / 2; z += 30) for (const s of [-1, 1]) el.push(M4(s * (AF.RWY_W / 2 + 1), 0.35, z, 0.35, 0.35, 0.35));
  g.add(tinst(G.sphere(1, 8, 6), '#ffe8a8', el, null, { outline: 0, fog: 0.6 }));
  // taxiway + apron, terminal (plain), tower, hangars, parked plain planes, stairs truck
  put(g, tmesh(G.box(24, 0.18, AF.RWY_L * 0.7), '#55575c', { outline: 0, fog: 0.7 }), 70, 0.1, 0);
  put(g, tmesh(G.box(120, 0.18, 220), '#5a5c60', { outline: 0, fog: 0.7 }), 140, 0.11, 120);
  put(g, tmesh(rbox(30, 9, 140, 0.4), '#d8d2c4', o), 215, 4.5, 120);
  const tw = []; for (let i = 0; i < 26; i++) tw.push(M4(199.8, 5.2, 60 + i * 4.8, 0.2, 2.6, 3.4));
  g.add(tinst(G.box(1, 1, 1), '#2a3e5a', tw, null, { outline: 0, fog: 0.6 }));
  put(g, tmesh(G.cyl(3, 4, 26, 10), '#d8d2c4', o), 180, 13, -60); put(g, tmesh(G.cyl(6.5, 5.5, 5, 10), '#2a3e5a', o), 180, 28, -60); put(g, tmesh(G.cyl(7, 7, 0.8, 10), '#e8e4da', o), 180, 31, -60);
  for (let i = 0; i < 3; i++) { put(g, tmesh(G.box(50, 16, 40), '#8a9aa8', o), 190, 8, -180 - i * 60); put(g, tmesh(new THREE.CylinderGeometry(25, 25, 40, 16, 1, false, 0, Math.PI), '#7a8a98', o), 190, 16, -180 - i * 60, Math.PI / 2, 0, Math.PI / 2); }
  // fire engines (red, plain) + an ambulance (white, plain stripe), lights on top (toggle)
  const trucks = [], beacons = [];
  const truck = (x, z, colr, ry = 0, len = 9) => { const t = new THREE.Group(); t.position.set(x, 0, z); t.rotation.y = ry; g.add(t); put(t, tmesh(rbox(2.6, 2.4, len, 0.2), colr, { outline: 0.8, fog: 0.6 }), 0, 1.7, 0); put(t, tmesh(rbox(2.5, 1.2, 2.4, 0.15), '#2a3038', { outline: 0.6, fog: 0.6 }), 0, 2.4, -len / 2 + 1.3); for (const [dx, dz] of [[-1.2, -len * 0.32], [1.2, -len * 0.32], [-1.2, len * 0.32], [1.2, len * 0.32]]) put(t, tmesh(G.cyl(0.55, 0.55, 0.4, 14), '#1d1d22', { outline: 0.4, fog: 0.6 }), dx, 0.55, dz, 0, 0, Math.PI / 2); const b = new THREE.Mesh(G.box(1.6, 0.25, 0.35), glow('#4a8aff')); b.position.set(0, 3.05, -len / 2 + 1.3); t.add(b); beacons.push(b); trucks.push(t); return t; };
  for (let i = 0; i < 4; i++) truck(AF.FIRE.x + (i % 2) * 6, AF.FIRE.z + i * 14, '#c8322c', -0.2);
  const amb = truck(AF.FIRE.x + 14, AF.FIRE.z + 40, '#f2f0ea', -0.3, 6.5); put(amb, tmesh(G.box(2.62, 0.3, 6.5), '#2a8a5a', { outline: 0 }), 0, 1.6, 0);
  const stairs = new THREE.Group(); g.add(stairs);
  put(stairs, tmesh(rbox(2.4, 1.2, 6, 0.1), '#f2f0ea', o), 0, 0.8, 0); for (let i = 0; i < 12; i++) put(stairs, tmesh(G.box(1.4, 0.08, 0.4), '#8a9096', { outline: 0.3, fog: 0.6 }), 0, 1.4 + i * 0.22, -2.6 + i * 0.32);
  for (const s of [-1, 1]) put(stairs, tmesh(G.box(0.06, 0.06, 4.2), '#c8ccd0', { outline: 0.3, fog: 0.6 }), s * 0.75, 3.4, -0.6, -0.6, 0, 0);
  // service vans, baggage carts, cones on the apron
  for (let i = 0; i < 8; i++) put(g, tmesh(rbox(2, 1.6, 4, 0.15), ['#f2f0ea', '#d8a028', '#8a9096'][i % 3], { outline: 0.6, fog: 0.6 }), 110 + (i % 4) * 14, 1.0, 40 + Math.floor(i / 4) * 150 + R() * 10);
  for (let i = 0; i < 10; i++) put(g, tmesh(rbox(1.4, 0.8, 2.6, 0.08), '#6a7a8a', { outline: 0.5, fog: 0.6 }), 160 + (i % 5) * 3, 0.6, 180 + Math.floor(i / 5) * 4);
  g.userData = { trucks, beacons, stairs };
  return g;
}
