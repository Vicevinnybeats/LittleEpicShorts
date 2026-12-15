// 3D toon sets for Day 21 (Saroo Brierley: lost on a train at five in 1986, adopted in Tasmania, found his home town on
// a satellite map 25 years later, February 2012). Owner rules: no logos (a plain laptop, a generic satellite map with
// no app UI, no brand), no flags, no faces in the sky, no big centre counters, stylised people, dense sets.
// Sets: the small station at dusk (platform, canopy, benches, a tea stall, the train), the empty carriage (sets3d
// train + bars and fans), the big city street (tall old houses, balconies, wires, rickshaws, yellow taxis, a steel
// bridge in the haze), the Tasmanian house (garden by the water) and his room at night (desk, laptop, lamp), the
// satellite map (land, rivers, railway lines, towns; a search circle around the city), the home town lane (small
// houses, a hand pump, charpoys, neem trees, the blue door).
import * as THREE from 'three';
import { rng } from './draw.js';
import { part } from './layer.js';
import { tmesh, tinst, G, rbox } from './toon.js';
import { TEX } from './textures.js';
import { put } from './sets_ep3.js';
import { makeTrain } from './sets3d.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const glow = (c, op = 1, add = false) => new THREE.MeshBasicMaterial({ color: c, transparent: op < 1 || add, opacity: op, depthWrite: !(op < 1 || add), blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, fog: false });
const M4 = (x, y, z, sx, sy, sz, ry = 0, rx = 0, rz = 0) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(sx, sy, sz));
const pick = (r, a) => a[Math.floor(r() * a.length)];

// ---------- background people (one mesh tree each, Indian skin tones; walk + sit) ----------
const SKINS = ['#c98e62', '#b47a50', '#a8704a', '#d29a6e', '#9a6440'];
export function extra21(seed, { coat, trousers, hair = '#1a1416', skin, sari = null, kid = false } = {}) {
  const r = rng(seed);
  const cols = ['#d8d2c4', '#c8643a', '#3a6a8a', '#e8c04a', '#6a8a5a', '#b8484a', '#8a6aa8', '#e8e0d0', '#5a7aa0'];
  const c = coat || pick(r, cols), sk = skin || pick(r, SKINS), tr = trousers || (sari ? sari : pick(r, ['#3a3a44', '#5a4a3a', '#e8e2d4', '#4a5a6a']));
  const g = new THREE.Group();
  const legs = [];
  for (const s of [-1, 1]) { const hp = new THREE.Group(); hp.position.set(s * 0.09, 0.82, 0); g.add(hp); put(hp, tmesh(G.capsule(0.065, 0.62), sari ? sk : tr, { outline: 0.8 }), 0, -0.4, 0); put(hp, tmesh(G.sphere(0.07, 12, 8), '#3a2a22', { outline: 0.5 }), 0, -0.8, 0.04, 0, 0, 0, 0.85, 0.55, 1.4); legs.push(hp); }
  if (sari) put(g, tmesh(G.cyl(0.17, 0.27, 0.86, 18), sari, { outline: 0.8 }), 0, 0.5, 0);
  put(g, tmesh(G.capsule(0.17, 0.42), c, { outline: 1 }), 0, 1.15, 0, 0, 0, 0, 1.1, 1, 0.78);
  if (sari) put(g, tmesh(G.box(0.12, 0.62, 0.36), sari, { outline: 0.7 }), 0.1, 1.2, 0, 0, 0, 0.5);
  const arms = [];
  for (const s of [-1, 1]) { const sh = new THREE.Group(); sh.position.set(s * 0.22, 1.42, 0); g.add(sh); put(sh, tmesh(G.capsule(0.05, 0.42), sari ? sk : c, { outline: 0.7 }), 0, -0.26, 0); put(sh, tmesh(G.sphere(0.05, 10, 8), sk, { outline: 0.5 }), 0, -0.53, 0); sh.rotation.z = s * 0.1; arms.push(sh); }
  const head = new THREE.Group(); head.position.set(0, 1.72, 0); g.add(head);
  put(head, tmesh(G.sphere(0.15, 20, 14), sk, { outline: 1 }), 0, 0, 0);
  put(head, tmesh(G.sphere(0.155, 20, 12), hair, { outline: 0.9 }), 0, 0.03, -0.03, 0, 0, 0, 1.02, 0.92, 1.0);
  if (sari) put(head, tmesh(G.sphere(0.07, 10, 8), hair, { outline: 0.6 }), 0, 0.02, -0.15);
  for (const s of [-1, 1]) put(head, tmesh(G.sphere(0.018, 8, 6), '#1a1720', { outline: 0 }), s * 0.05, 0.01, 0.14);
  if (kid) { g.scale.setScalar(0.62); head.scale.setScalar(1.3); }
  g.userData.walk = (ph, amt = 1) => {
    legs.forEach((L, i) => (L.rotation.x = Math.sin(ph + i * Math.PI) * 0.45 * amt));
    arms.forEach((A, i) => (A.rotation.x = -Math.sin(ph + i * Math.PI) * 0.35 * amt));
  };
  g.userData.sit = () => { legs.forEach((L) => (L.rotation.x = -1.5)); g.position.y -= 0.36 * g.scale.y; };
  g.userData.head = head; g.userData.arms = arms;
  return g;
}

// a broad leafy tree (neem / gum): trunk + a few lumpy crowns
export function tree21(seed, h = 6, col = '#5a7a3a', ol = 2) {
  const r = rng(seed), g = new THREE.Group();
  put(g, tmesh(G.cyl(0.14 * h / 6, 0.24 * h / 6, h * 0.55, 8), '#5a4232', { outline: ol }), 0, h * 0.27, 0, 0, 0, (r() - 0.5) * 0.15);
  for (let i = 0; i < 5; i++) { const s = (0.9 + r() * 0.6) * h / 6; put(g, tmesh(G.sphere(1, 12, 9), i % 2 ? col : '#6a8a44', { outline: ol, fog: 0.4 }), (r() - 0.5) * 2 * s, h * 0.62 + r() * 1.2 * s, (r() - 0.5) * 2 * s, 0, 0, 0, 1.6 * s, 1.1 * s, 1.5 * s); }
  return g;
}

// a small house box with a flat roof, a parapet, a door and windows (front faces +z)
function house21(parent, x, z, w, h, d, col, r, ry = 0, door = '#3a5a8a', doorX = null) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; parent.add(g);
  put(g, tmesh(G.box(w, h, d), col, { outline: 1.2 }), 0, h / 2, 0);
  put(g, tmesh(G.box(w + 0.1, 0.18, d + 0.1), '#d8d0c0', { outline: 0.8 }), 0, h + 0.09, 0);
  const dx = (r() - 0.5) * (w - 1.4); g.userData.door = put(g, tmesh(G.box(0.9, 1.9, 0.08), door, { outline: 0.7 }), doorX === null ? dx : doorX, 0.95, d / 2 + 0.03);
  for (let i = 0; i < Math.floor(w / 1.6); i++) {
    const wx = -w / 2 + 0.9 + i * 1.6; if (Math.abs(wx) < 0.7) continue;
    put(g, tmesh(G.box(0.7, 0.8, 0.06), '#2a3036', { outline: 0.5 }), wx, h * 0.6, d / 2 + 0.03);
    put(g, tmesh(G.box(0.86, 0.08, 0.14), '#e8e0d0', { outline: 0.4 }), wx, h * 0.6 - 0.44, d / 2 + 0.07);
    for (let b = -1; b <= 1; b++) put(g, tmesh(G.box(0.03, 0.8, 0.03), '#4a4a4a', { outline: 0 }), wx + b * 0.2, h * 0.6, d / 2 + 0.08);
  }
  if (h > 4) for (let f = 1; f < Math.floor(h / 3); f++) put(g, tmesh(G.box(w * 0.7, 0.1, 0.7), '#c8c0b0', { outline: 0.6 }), 0, f * 3, d / 2 + 0.35); // balconies
  return g;
}

// ===================== THE SMALL STATION AT DUSK (track along z at x = 0, platform x 1.7..7, top y 0.8) =====================
export const ST = { PLAT_Y: 0.8, EDGE_X: 1.75, BENCH: V(5.2, 0.8, 2), STALL: V(6.4, 0.8, -6), TRAIN_X: 0 };
export function makeStation21() {
  const g = new THREE.Group(), r = rng(2101);
  // ground, ballast, rails, sleepers
  put(g, tmesh(G.box(400, 0.1, 400), '#8a7a5a', { outline: 0, fog: 0.6 }), 0, -0.05, 0);
  for (const tx of [0, -5]) {
    put(g, tmesh(G.box(3.2, 0.25, 300), '#7a726a', { outline: 0 }), tx, 0.12, 0);
    for (const s of [-1, 1]) put(g, tmesh(G.box(0.08, 0.12, 300), '#6a6a72', { outline: 0.3 }), tx + s * 0.8, 0.31, 0);
    const M = []; for (let z = -150; z < 150; z += 0.65) M.push(M4(tx, 0.26, z, 2.4, 0.08, 0.22));
    g.add(tinst(G.box(1, 1, 1), '#5a4a3a', M, null, { outline: 0 }));
  }
  // platform: brick face, concrete top, the yellow edge line
  put(g, tmesh(G.box(5.3, 0.8, 120), '#9a8a74', { outline: 1 }), 4.35, 0.4, 0);
  put(g, tmesh(G.box(5.5, 0.06, 120), '#c8bca4', { outline: 0.6 }), 4.4, 0.82, 0);
  put(g, tmesh(G.box(0.25, 0.02, 120), '#e0b840', { outline: 0 }), 2.05, 0.86, 0);
  // canopy on cast-iron posts
  for (let z = -48; z <= 48; z += 6) {
    put(g, tmesh(G.cyl(0.08, 0.1, 4.0, 10), '#3a5a4a', { outline: 0.6 }), 4.6, 2.8, z);
    put(g, tmesh(G.box(0.08, 0.6, 2.4), '#3a5a4a', { outline: 0.4 }), 4.6, 4.5, z, 0.0, 0, 0);
  }
  put(g, tmesh(G.box(6.2, 0.18, 100), '#7a5a4a', { outline: 1 }), 4.4, 4.9, 0, 0, 0, -0.06);
  put(g, tmesh(G.box(6.4, 0.25, 100), '#5a4a42', { outline: 0.6 }), 4.4, 4.72, 0, 0, 0, -0.06);
  // hanging lamps (warm glow at dusk)
  const lamps = [];
  for (let z = -45; z <= 45; z += 9) {
    put(g, tmesh(G.cyl(0.01, 0.01, 0.6, 4), '#222', { outline: 0 }), 3.6, 4.3, z);
    const L = new THREE.Mesh(G.sphere(0.13, 12, 8), glow('#ffd890')); L.position.set(3.6, 3.95, z); g.add(L); lamps.push(L);
    const H = new THREE.Mesh(G.sphere(0.6, 12, 8), glow('#ffc070', 0.18, true)); H.position.copy(L.position); g.add(H);
  }
  // benches, the tea stall, sacks and trunks, a scale, a water tap
  for (let z = -30; z <= 30; z += 8) {
    const b = new THREE.Group(); b.position.set(5.6, 0.85, z + 2); g.add(b);
    put(b, tmesh(rbox(0.5, 0.08, 1.8, 0.02), '#7a5a3a', { outline: 0.6 }), 0, 0.42, 0);
    put(b, tmesh(rbox(0.08, 0.5, 1.8, 0.02), '#7a5a3a', { outline: 0.6 }), 0.26, 0.72, 0, 0, 0, -0.15);
    for (const s of [-1, 1]) put(b, tmesh(G.box(0.46, 0.42, 0.06), '#2a2a2a', { outline: 0.4 }), 0, 0.21, s * 0.8);
  }
  const stall = new THREE.Group(); stall.position.copy(ST.STALL); g.add(stall);
  put(stall, tmesh(rbox(1.6, 1.0, 1.2, 0.04), '#8a5a3a', { outline: 1 }), 0, 0.5, 0);
  put(stall, tmesh(G.box(1.9, 0.08, 1.5), '#c8643a', { outline: 0.8 }), 0, 2.2, 0, 0.1);
  for (const sx of [-0.85, 0.85]) put(stall, tmesh(G.cyl(0.03, 0.03, 1.2, 6), '#4a3a2a', { outline: 0.3 }), sx, 1.6, 0.55);
  put(stall, tmesh(G.cyl(0.16, 0.18, 0.4, 14), '#b8b0a0', { outline: 0.5 }), -0.3, 1.2, 0);
  for (let i = 0; i < 8; i++) put(stall, tmesh(G.cyl(0.035, 0.03, 0.08, 8), '#d8c8a8', { outline: 0.3 }), 0.1 + (i % 4) * 0.1, 1.04, -0.2 + Math.floor(i / 4) * 0.12);
  for (let i = 0; i < 6; i++) put(g, tmesh(G.sphere(0.35, 10, 8), pick(r, ['#c8b48a', '#a8946a', '#d8c8a0']), { outline: 0.8 }), 6.3 + r() * 0.5, 1.05, 10 + i * 0.7, 0, r(), 0, 1, 0.65, 0.8);
  for (let i = 0; i < 3; i++) put(g, tmesh(rbox(0.9, 0.45, 0.5, 0.03), pick(r, ['#3a4a6a', '#6a3a2a', '#2a4a3a']), { outline: 0.8 }), 6.2, 1.05 + (i === 2 ? 0.45 : 0), -16 + (i % 2) * 0.95);
  // the station sign: a yellow board on two posts (unreadable painted marks, no real name)
  const sign = part(-1.6, -0.4, 1.6, 0.4, 200, (c) => { c.fillStyle = '#e8c43a'; c.fillRect(-1.6, -0.4, 3.2, 0.8); c.strokeStyle = '#1a1a1a'; c.lineWidth = 0.05; c.strokeRect(-1.55, -0.35, 3.1, 0.7); c.fillStyle = '#1a1a1a'; for (let i = 0; i < 6; i++) c.fillRect(-1.2 + i * 0.42, -0.12, 0.3, 0.24); }, { fog: 0.4 });
  sign.position.set(6.6, 3.0, 18); sign.rotation.y = -Math.PI / 2; g.add(sign);
  for (const s of [-1, 1]) put(g, tmesh(G.cyl(0.05, 0.05, 2.4, 6), '#2a2a2a', { outline: 0.4 }), 6.62, 2.0, 18 + s * 1.3);
  // the station building behind the platform: arches, red walls, a clock-less tower; a water tank on legs
  const bld = new THREE.Group(); bld.position.set(10.5, 0, -4); g.add(bld);
  put(bld, tmesh(G.box(6, 5.5, 28), '#b8644a', { outline: 1.5 }), 0, 2.75, 0);
  put(bld, tmesh(G.box(6.3, 0.4, 28.3), '#e8dcc4', { outline: 1 }), 0, 5.6, 0);
  for (let z = -12; z <= 12; z += 3) { put(bld, tmesh(G.box(0.1, 2.6, 1.6), '#3a2a24', { outline: 0.6 }), -3.02, 1.3, z); put(bld, tmesh(new THREE.CylinderGeometry(0.8, 0.8, 0.12, 16, 1, false, 0, Math.PI), '#e8dcc4', { outline: 0.6 }), -3.04, 2.6, z, 0, 0, Math.PI / 2); }
  put(bld, tmesh(G.box(4, 3, 4), '#b8644a', { outline: 1.2 }), 0, 7, 6); put(bld, tmesh(new THREE.ConeGeometry(3, 1.6, 4), '#7a3a2a', { outline: 1 }), 0, 9.3, 6, 0, Math.PI / 4);
  const tank = new THREE.Group(); tank.position.set(14, 0, 30); g.add(tank);
  for (const [a, b] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) put(tank, tmesh(G.cyl(0.12, 0.15, 9, 6), '#5a5a5a', { outline: 0.8 }), a * 1.5, 4.5, b * 1.5);
  put(tank, tmesh(G.cyl(2.4, 2.4, 2.4, 16), '#8a8a84', { outline: 1.2 }), 0, 10.2, 0);
  // trees, small houses and electric poles beyond (both sides)
  for (let i = 0; i < 26; i++) { const t = tree21(2110 + i, 6 + r() * 4); t.position.set((r() < 0.5 ? -1 : 1) * (16 + r() * 40), 0, -120 + i * 9 + r() * 4); g.add(t); }
  for (let i = 0; i < 18; i++) house21(g, -14 - r() * 20, -110 + i * 13, 4 + r() * 3, 3 + r() * 2, 4, pick(r, ['#d8c8a0', '#c8a888', '#a8c0b8', '#e0d0b8']), r, Math.PI / 2);
  for (let z = -140; z <= 140; z += 20) { put(g, tmesh(G.cyl(0.07, 0.1, 7.5, 6), '#4a4a4a', { outline: 0.8 }), -2.6, 3.75, z); put(g, tmesh(G.box(2.4, 0.08, 0.08), '#4a4a4a', { outline: 0.5 }), -1.6, 7.0, z); }
  for (const y of [6.6, 6.85]) put(g, tmesh(G.cyl(0.012, 0.012, 300, 4), '#222', { outline: 0 }), -0.6, y, 0, Math.PI / 2);
  g.userData = { lamps, sign };
  return g;
}

// the train on the track at the station: plain maroon carriages with barred windows and open doors (no markings)
export function makeTrain21(n = 6) {
  const g = new THREE.Group();
  const cars = [];
  for (let i = 0; i < n; i++) {
    const c = new THREE.Group(); c.position.set(0, 0.35, -i * 21); g.add(c); cars.push(c);
    put(c, tmesh(rbox(3.0, 3.3, 20, 0.12), '#7a3a32', { outline: 1.4 }), 0, 2.0, 0);
    put(c, tmesh(new THREE.CylinderGeometry(1.6, 1.6, 20, 18, 1, false, -Math.PI / 2, Math.PI), '#5a5a5a', { outline: 1.2 }), 0, 3.4, 0, Math.PI / 2, 0, 0, 1, 1, 0.35);
    put(c, tmesh(G.box(3.04, 0.12, 20), '#e0b840', { outline: 0 }), 0, 1.15, 0);
    for (const s of [-1, 1]) {
      for (let z = -8.2; z <= 8.2; z += 1.4) {
        if (Math.abs(z - 7.6) < 0.8 || Math.abs(z + 7.6) < 0.8) continue;
        put(c, tmesh(G.box(0.04, 0.8, 0.9), '#1e2226', { outline: 0 }), s * 1.51, 2.4, z);
        for (let b = 0; b < 4; b++) put(c, tmesh(G.box(0.03, 0.04, 0.9), '#8a8a8a', { outline: 0 }), s * 1.54, 2.1 + b * 0.2, z);
      }
      for (const dz of [-8.9, 8.9]) put(c, tmesh(G.box(0.04, 2.1, 0.9), '#14181c', { outline: 0.4 }), s * 1.51, 1.75, dz);
    }
    for (const dz of [-7, 7]) for (const s of [-1, 1]) put(c, tmesh(G.cyl(0.45, 0.45, 0.2, 14), '#2a2a2a', { outline: 0.6 }), s * 1.0, 0.25, dz, 0, 0, Math.PI / 2);
  }
  g.userData = { cars };
  return g;
}

// ===================== THE EMPTY CARRIAGE (sets3d train: floor y 0, benches s*0.95, windows s*1.4, along z) =====================
export function makeCarriage21() {
  const T = makeTrain();
  const g = T.group;
  // bars across the open windows, ceiling fans, a light
  for (const s of [-1, 1]) for (let z = -6.3; z <= 6.3; z += 1.4) for (let b = 0; b < 5; b++) put(g, tmesh(G.cyl(0.012, 0.012, 0.95, 6), '#8a8a84', { outline: 0 }), s * 1.42, 1.45, z + 0.7 - 0.5 + b * 0.25);
  const fans = [];
  for (let z = -5; z <= 5; z += 3.4) {
    const f = new THREE.Group(); f.position.set(0, 2.22, z); g.add(f); fans.push(f);
    put(f, tmesh(G.cyl(0.12, 0.12, 0.1, 12), '#5a6a6a', { outline: 0.4 }), 0, 0, 0);
    for (let k = 0; k < 3; k++) put(f, tmesh(G.box(0.5, 0.01, 0.1), '#7a8a8a', { outline: 0.3 }), Math.cos(k * 2.09) * 0.25, -0.03, Math.sin(k * 2.09) * 0.25, 0, -k * 2.09, 0);
  }
  for (let z = -4; z <= 4; z += 4) { const L = new THREE.Mesh(G.box(0.08, 0.04, 0.8), glow('#fff0c8')); L.position.set(0, 2.29, z); g.add(L); }
  // a forgotten cloth bundle and a water pot on a bench (lived-in)
  put(g, tmesh(G.sphere(0.18, 10, 8), '#c8643a', { outline: 0.6 }), -0.95, 0.6, 3.5, 0, 0, 0, 1.2, 0.7, 1);
  put(g, tmesh(G.sphere(0.13, 12, 10), '#8a5a3a', { outline: 0.6 }), 0.95, 0.62, -2.3);
  return { group: g, outside: T.outside, fans };
}

// ===================== THE BIG CITY STREET (street along z, x -5..5; houses both sides; the bridge far at -z) =====================
export function makeCity21() {
  const g = new THREE.Group(), r = rng(2121);
  put(g, tmesh(G.box(12, 0.1, 400), '#6a6460', { outline: 0, fog: 0.6 }), 0, -0.05, 0);
  for (const s of [-1, 1]) put(g, tmesh(G.box(2.4, 0.2, 400), '#9a9088', { outline: 0.5 }), s * 6.2, 0.05, 0);
  for (const s of [-1, 1]) put(g, tmesh(G.box(0.08, 0.04, 400), '#8a8a90', { outline: 0 }), s * 0.75, 0.02, 0); // tram rails
  const COLS = ['#d8b890', '#c8a878', '#9ab0a0', '#d8a0a0', '#e0d0a8', '#b8c4cc', '#c89a7a', '#a8b890'];
  for (const s of [-1, 1]) {
    let z = -180;
    while (z < 60) {
      const w = 6 + r() * 6, h = 7 + r() * 9, d = 8;
      const hs = house21(g, s * (7.4 + d / 2), z + w / 2, w, h, d, pick(r, COLS), r, s < 0 ? Math.PI / 2 : -Math.PI / 2, pick(r, ['#3a5a4a', '#5a3a2a', '#3a4a6a']));
      // painted shop boards (blank colours), awnings, hanging laundry
      put(hs, tmesh(G.box(w * 0.8, 0.7, 0.1), pick(r, ['#c83a2a', '#2a6a8a', '#e8c040', '#3a8a5a']), { outline: 0.7 }), 0, 2.6, d / 2 + 0.1);
      put(hs, tmesh(G.box(w * 0.8, 0.06, 1.4), pick(r, ['#5a8a6a', '#c8642a', '#4a6a9a']), { outline: 0.6 }), 0, 2.1, d / 2 + 0.7, 0.25);
      for (let k = 0; k < 4; k++) put(hs, tmesh(G.box(0.4, 0.55, 0.02), pick(r, COLS), { outline: 0.3 }), -w * 0.3 + k * 0.5, 3.8 + Math.floor(h / 3) * 0, d / 2 + 0.75);
      z += w + 0.4;
    }
  }
  // wires across the street, poles
  for (let z = -170; z <= 50; z += 14) { for (const s of [-1, 1]) put(g, tmesh(G.cyl(0.08, 0.1, 8, 6), '#3a3a3a', { outline: 0.8 }), s * 5.4, 4, z); for (let k = 0; k < 3; k++) put(g, tmesh(G.cyl(0.012, 0.012, 11, 4), '#222', { outline: 0 }), 0, 6.8 + k * 0.25 - Math.abs(k - 1) * 0.1, z + k * 0.3, 0, 0, Math.PI / 2); }
  // rickshaws, yellow taxis, a handcart
  const rick = (x, z, ry) => { const k = new THREE.Group(); k.position.set(x, 0, z); k.rotation.y = ry; g.add(k); for (const s of [-1, 1]) put(k, tmesh(G.torus(0.42, 0.04), '#2a2a2a', { outline: 0.4 }), s * 0.55, 0.45, 0, 0, Math.PI / 2); put(k, tmesh(rbox(1.0, 0.5, 0.6, 0.05), '#b83a2a', { outline: 0.8 }), 0, 0.85, 0); put(k, tmesh(new THREE.CylinderGeometry(0.55, 0.55, 1.1, 14, 1, false, 0, Math.PI), '#2a3a2a', { outline: 0.8 }), 0, 1.15, -0.15, 0, 0, Math.PI / 2, 1, 1, 0.9); for (const s of [-1, 1]) put(k, tmesh(G.cyl(0.025, 0.025, 1.8, 6), '#6a4a2a', { outline: 0.3 }), s * 0.45, 0.6, 1.1, Math.PI / 2 - 0.15); };
  const taxi = (x, z, ry) => { const k = new THREE.Group(); k.position.set(x, 0, z); k.rotation.y = ry; g.add(k); put(k, tmesh(rbox(1.7, 0.75, 4.2, 0.3), '#e8c03a', { outline: 1 }), 0, 0.75, 0); put(k, tmesh(rbox(1.5, 0.6, 2.2, 0.3), '#2a2a2a', { outline: 0.8 }), 0, 1.35, -0.2); put(k, tmesh(rbox(1.52, 0.62, 2.0, 0.28), '#e8c03a', { outline: 0 }), 0, 1.38, -0.2, 0, 0, 0, 1, 0.92, 0.6); for (const [a, b] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) put(k, tmesh(G.cyl(0.33, 0.33, 0.2, 14), '#1e1e1e', { outline: 0.4 }), a * 0.8, 0.33, b * 1.3, 0, 0, Math.PI / 2); };
  for (let i = 0; i < 9; i++) rick(pick(r, [-3.6, -2.4, 2.4, 3.6]), -140 + i * 17 + r() * 5, r() < 0.5 ? 0 : Math.PI);
  for (let i = 0; i < 7; i++) taxi(pick(r, [-2.2, 2.2]), -150 + i * 23 + r() * 6, r() < 0.5 ? 0 : Math.PI);
  // the crowd (walkers), stall umbrellas
  const crowd = [];
  for (let i = 0; i < 70; i++) { const e = extra21(2140 + i, { sari: r() < 0.3 ? pick(r, ['#c8643a', '#3a8a6a', '#b83a6a', '#e8b83a', '#5a5aa8']) : null }); const s = r() < 0.5 ? -1 : 1; e.position.set(s * (4.4 + r() * 2.4), 0.1, -150 + r() * 190); e.rotation.y = r() < 0.5 ? 0 : Math.PI; e.userData.ph = r() * 6; e.userData.v = (0.7 + r() * 0.6) * (e.rotation.y ? 1 : -1); g.add(e); crowd.push(e); }
  for (let i = 0; i < 10; i++) { const u = new THREE.Group(); u.position.set(pick(r, [-5.6, 5.6]), 0, -120 + i * 16); g.add(u); put(u, tmesh(G.cyl(0.03, 0.03, 2.3, 6), '#3a3a3a', { outline: 0.3 }), 0, 1.15, 0); put(u, tmesh(new THREE.ConeGeometry(1.3, 0.5, 10), pick(r, ['#c83a2a', '#3a6a9a', '#e8c040']), { outline: 0.7 }), 0, 2.45, 0); put(u, tmesh(rbox(1.2, 0.8, 0.8, 0.04), '#8a6a4a', { outline: 0.6 }), 0, 0.4, 0); }
  // the big steel bridge in the haze at the end of the street (generic cantilever truss)
  const br = new THREE.Group(); br.position.set(0, 0, -260); g.add(br);
  for (const s of [-1, 1]) { put(br, tmesh(G.box(3, 60, 3), '#6a7078', { outline: 2, fog: 0.8 }), s * 40, 30, 0); for (let k = 0; k < 6; k++) put(br, tmesh(G.box(1.2, 70, 1.2), '#6a7078', { outline: 1.5, fog: 0.8 }), s * (40 + (k + 1) * 14), 22, 0, 0, 0, s * (0.6 - k * 0.08)); }
  put(br, tmesh(G.box(260, 3, 14), '#5a6068', { outline: 1.6, fog: 0.8 }), 0, 12, 0);
  put(br, tmesh(G.box(84, 2, 2), '#6a7078', { outline: 1.2, fog: 0.8 }), 0, 58, 0);
  g.userData = { crowd };
  return g;
}

// ===================== THE TASMANIAN HOUSE AND GARDEN (house at the origin, garden to +z, water far +z) =====================
export const TH = { DOOR: V(0, 0.6, 4.05), PORCH_Y: 0.6, LAWN: V(0, 0, 9) };
export function makeTasHouse21() {
  const g = new THREE.Group(), r = rng(2131);
  put(g, part(-60, -60, 60, 60, 16, (c) => TEX.grass(c, -60, -60, 60, 60, { base: '#7aa55a', dark: '#5e8a45', light: '#98c070' }), { fog: 0.4 }), 0, 0, 0, -Math.PI / 2);
  // weatherboard house with a veranda and a tin roof
  const hs = new THREE.Group(); g.add(hs);
  put(hs, part(-6, 0, 6, 3.2, 60, (c) => { c.fillStyle = '#e8e2d4'; c.fillRect(-6, 0, 12, 3.2); c.strokeStyle = '#c8c0b0'; c.lineWidth = 0.025; for (let y = 0.6; y < 3.2; y += 0.18) { c.beginPath(); c.moveTo(-6, y); c.lineTo(6, y); c.stroke(); } }, { z: 3.0 }), 0, 0, 0);
  put(hs, tmesh(G.box(12, 3.2, 6), '#e8e2d4', { outline: 1.4 }), 0, 1.6, -0.02);
  put(hs, tmesh(G.box(12.8, 0.6, 2.4), '#8a6a4a', { outline: 1 }), 0, 0.3, 4.2);
  for (let x = -6; x <= 6; x += 2) put(hs, tmesh(G.cyl(0.07, 0.07, 2.6, 8), '#f0ece4', { outline: 0.6 }), x, 1.9, 5.25);
  put(hs, tmesh(G.box(13, 0.12, 9.2), '#a84a3a', { outline: 1.2 }), 0, 3.5, 1.2, 0.12);
  put(hs, tmesh(G.box(13, 0.12, 4), '#a84a3a', { outline: 1 }), 0, 3.1, 4.6, -0.05);
  put(hs, tmesh(G.box(1.0, 2.1, 0.08), '#3a5a6a', { outline: 0.8 }), 0, 1.65, 3.04);
  for (const x of [-3.5, 3.5]) put(hs, part(-0.8, -0.6, 0.8, 0.6, 120, (c) => TEX.windowPanes(c, -0.8, -0.6, 0.8, 0.6, { frame: '#f2efe6', view: '#a8c8d8', cols: 2, rows: 2 }), { z: 3.04 }), x, 1.8, 0);
  // garden: gum trees, a fence, a washing line, a bike, flower beds; hills and the water far away
  for (let i = 0; i < 12; i++) { const t = tree21(2132 + i, 9 + r() * 6, '#6a8a6a'); const a = r() * Math.PI * 2; t.position.set((r() < 0.5 ? -1 : 1) * (12 + r() * 25), 0, -20 + r() * 40); g.add(t); }
  for (let x = -18; x <= 18; x += 1.2) put(g, tmesh(G.box(0.1, 1.1, 0.06), '#c8b89a', { outline: 0.4 }), x, 0.55, 18);
  put(g, tmesh(G.box(36, 0.08, 0.06), '#b8a88a', { outline: 0.3 }), 0, 0.9, 18);
  for (let i = 0; i < 14; i++) put(g, tmesh(G.sphere(0.25, 8, 6), pick(r, ['#e8604a', '#e8c040', '#c86aa8', '#f0f0e0']), { outline: 0.5 }), -5 + (i % 7) * 1.6, 0.2, 5.8 + Math.floor(i / 7) * 0.5);
  const bike = new THREE.Group(); bike.position.set(4.5, 0, 7); bike.rotation.y = 0.6; g.add(bike);
  for (const s of [-1, 1]) put(bike, tmesh(G.torus(0.3, 0.03), '#2a2a2a', { outline: 0.3 }), 0, 0.33, s * 0.5, 0, Math.PI / 2);
  put(bike, tmesh(G.box(0.05, 0.05, 1.0), '#c83a2a', { outline: 0.3 }), 0, 0.6, 0);
  for (let i = 0; i < 7; i++) put(g, tmesh(G.sphere(30 + r() * 30, 16, 10), pick(r, ['#5a7a5a', '#6a8a6a', '#4a6a5a']), { outline: 3, fog: 0.8 }), -200 + i * 70, -18, -160 - r() * 60, 0, 0, 0, 1.8, 0.7, 1);
  put(g, tmesh(G.box(600, 0.2, 300), '#5a8aa8', { outline: 0, fog: 0.8 }), 0, -0.3, 180);
  g.userData = {};
  return g;
}

// ===================== HIS ROOM AT NIGHT (desk against the wall at z = -1.6, laptop on it; window to the left) =====================
export const RM = { DESK_Y: 0.76, LAP: V(0, 0.76, -1.25), CHAIR: V(0, 0, -0.45), SCREEN_W: 0.34, SCREEN_H: 0.22 };
export function makeRoom21(screenTex) {
  const g = new THREE.Group(), r = rng(2141);
  put(g, part(-3, -3, 3, 3, 120, (c) => TEX.woodFloor(c, -3, -3, 3, 3, { tone: 'oak', plank: 0.14 })), 0, 0, 0, -Math.PI / 2);
  put(g, part(-3, 0, 3, 2.7, 100, (c) => TEX.wall(c, -3, 0, 3, 2.7, { top: '#c8d0d4', low: '#a8b4b8', dado: 0.9, rail: '#8a989c', panels: false })), 0, 0, -1.9);
  const side = part(-3, 0, 3, 2.7, 100, (c) => TEX.wall(c, -3, 0, 3, 2.7, { top: '#c8d0d4', low: '#a8b4b8', dado: 0.9, rail: '#8a989c', panels: false }));
  side.position.set(-1.9, 1.35, 0.9); side.rotation.y = Math.PI / 2; g.add(side);
  // the window (night, hills and a few house lights) in the side wall
  const win = part(-0.7, -0.6, 0.7, 0.6, 200, (c) => { c.fillStyle = '#16203a'; c.fillRect(-0.7, -0.6, 1.4, 1.2); c.fillStyle = '#243048'; c.beginPath(); c.moveTo(-0.7, -0.2); c.quadraticCurveTo(-0.2, 0.05, 0.2, -0.12); c.quadraticCurveTo(0.5, -0.22, 0.7, -0.1); c.lineTo(0.7, -0.6); c.lineTo(-0.7, -0.6); c.fill(); c.fillStyle = '#ffd890'; for (let i = 0; i < 9; i++) c.fillRect(-0.6 + i * 0.14, -0.35 + (i % 3) * 0.05, 0.012, 0.012); c.fillStyle = '#e8eef4'; for (let i = 0; i < 30; i++) c.fillRect(-0.68 + ((i * 37) % 136) / 100, 0.05 + ((i * 53) % 52) / 100, 0.006, 0.006); c.strokeStyle = '#e8e2d4'; c.lineWidth = 0.06; c.strokeRect(-0.67, -0.57, 1.34, 1.14); c.beginPath(); c.moveTo(0, -0.6); c.lineTo(0, 0.6); c.stroke(); });
  win.position.set(-1.88, 1.5, -0.6); win.rotation.y = Math.PI / 2; g.add(win);
  // desk, chair, lamp, books, a mug, a pinboard with blank papers and a hand-drawn train line, a clock
  const desk = new THREE.Group(); g.add(desk);
  put(desk, tmesh(rbox(1.6, 0.05, 0.75, 0.01), '#8a6a4a', { outline: 0.8 }), 0, RM.DESK_Y - 0.025, -1.45);
  for (const [a, b] of [[-0.75, -1.75], [0.75, -1.75], [-0.75, -1.15], [0.75, -1.15]]) put(desk, tmesh(G.box(0.05, RM.DESK_Y - 0.05, 0.05), '#6a4a34', { outline: 0.5 }), a, (RM.DESK_Y - 0.05) / 2, b);
  const lap = new THREE.Group(); lap.position.copy(RM.LAP); g.add(lap);
  put(lap, tmesh(rbox(0.36, 0.02, 0.25, 0.008), '#5a5e66', { outline: 0.4 }), 0, 0.01, 0);
  put(lap, tmesh(G.box(0.3, 0.003, 0.11), '#2a2c30', { outline: 0 }), 0, 0.021, -0.03);
  const lid = new THREE.Group(); lid.position.set(0, 0.02, -0.125); lid.rotation.x = -0.32; lap.add(lid);
  put(lid, tmesh(rbox(0.36, 0.25, 0.012, 0.008), '#5a5e66', { outline: 0.4 }), 0, 0.125, -0.006);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(RM.SCREEN_W, RM.SCREEN_H), new THREE.MeshBasicMaterial({ map: screenTex, fog: false, toneMapped: false })); scr.position.set(0, 0.125, 0.002); lid.add(scr);
  const scrGlow = new THREE.Mesh(G.sphere(0.5, 12, 8), glow('#7aa8d8', 0.08, true)); scrGlow.position.set(0, 0.15, 0.25); lid.add(scrGlow);
  const lamp = new THREE.Group(); lamp.position.set(0.6, RM.DESK_Y, -1.6); g.add(lamp);
  put(lamp, tmesh(G.cyl(0.08, 0.09, 0.03, 14), '#2a2a2a', { outline: 0.4 }), 0, 0.015, 0);
  put(lamp, tmesh(G.cyl(0.012, 0.012, 0.42, 6), '#2a2a2a', { outline: 0.3 }), 0, 0.22, 0, 0, 0, 0.2);
  put(lamp, tmesh(new THREE.CylinderGeometry(0.04, 0.1, 0.12, 14, 1, true), '#3a5a4a', { outline: 0.5 }), -0.06, 0.44, 0.05, 0.4);
  const bulb = new THREE.Mesh(G.sphere(0.035, 10, 8), glow('#fff0c0')); bulb.position.set(-0.07, 0.4, 0.08); lamp.add(bulb);
  const halo = new THREE.Mesh(G.sphere(0.5, 12, 8), glow('#ffc880', 0.12, true)); halo.position.copy(bulb.position); lamp.add(halo);
  for (let i = 0; i < 5; i++) put(g, tmesh(G.box(0.05 + r() * 0.03, 0.24 + r() * 0.06, 0.18), pick(r, ['#a83a2a', '#2a5a8a', '#e8c040', '#3a6a4a', '#d8d0c0']), { outline: 0.4 }), -0.72 + i * 0.065, RM.DESK_Y + 0.13, -1.7);
  const mug = put(g, tmesh(G.cyl(0.04, 0.035, 0.09, 14), '#e8e0d0', { outline: 0.4 }), 0.35, RM.DESK_Y + 0.045, -1.15);
  const pin = part(-0.6, -0.4, 0.6, 0.4, 300, (c) => { c.fillStyle = '#b8946a'; c.fillRect(-0.6, -0.4, 1.2, 0.8); c.fillStyle = '#f2ece0'; [[-0.5, 0.05, 0.3, 0.28], [-0.12, -0.3, 0.34, 0.25], [0.28, 0.02, 0.26, 0.3]].forEach(([x, y, w, h]) => c.fillRect(x, y, w, h)); c.strokeStyle = '#2a2a2a'; c.lineWidth = 0.008; c.beginPath(); c.moveTo(-0.45, 0.25); c.lineTo(-0.35, 0.15); c.lineTo(-0.28, 0.2); c.stroke(); c.strokeStyle = '#c83a2a'; c.beginPath(); c.arc(0.05, -0.18, 0.08, 0, 6.28); c.stroke(); c.fillStyle = '#c83a2a'; for (const [x, y] of [[-0.35, 0.31], [0.05, -0.07], [0.41, 0.3]]) { c.beginPath(); c.arc(x, y, 0.015, 0, 6.28); c.fill(); } });
  pin.position.set(-0.2, 1.55, -1.88); g.add(pin);
  const clock = new THREE.Group(); clock.position.set(0.75, 1.9, -1.88); g.add(clock);
  put(clock, tmesh(G.cyl(0.14, 0.14, 0.03, 20), '#f2ece0', { outline: 0.6 }), 0, 0, 0, Math.PI / 2);
  const hH = put(clock, tmesh(G.box(0.012, 0.07, 0.006), '#1a1a1a', { outline: 0 }), 0, 0, 0.02); const hM = put(clock, tmesh(G.box(0.008, 0.11, 0.006), '#1a1a1a', { outline: 0 }), 0, 0, 0.024);
  const setClock = (h, m) => { const a = -(h % 12 + m / 60) / 12 * Math.PI * 2, b = -m / 60 * Math.PI * 2; hH.rotation.z = a; hH.position.set(-Math.sin(a) * 0.035, Math.cos(a) * 0.035, 0.02); hM.rotation.z = b; hM.position.set(-Math.sin(b) * 0.055, Math.cos(b) * 0.055, 0.024); };
  setClock(3, 0);
  const chair = new THREE.Group(); chair.position.copy(RM.CHAIR); g.add(chair);
  put(chair, tmesh(rbox(0.46, 0.06, 0.44, 0.02), '#2a3a4a', { outline: 0.6 }), 0, 0.46, 0);
  put(chair, tmesh(rbox(0.44, 0.5, 0.05, 0.02), '#2a3a4a', { outline: 0.6 }), 0, 0.76, 0.22, -0.1);
  put(chair, tmesh(G.cyl(0.03, 0.03, 0.4, 8), '#3a3a3a', { outline: 0.3 }), 0, 0.23, 0);
  // a bed and a shelf behind him (dense room)
  put(g, tmesh(rbox(1.0, 0.45, 2.0, 0.05), '#5a7a9a', { outline: 0.8 }), 1.4, 0.23, 1.4);
  put(g, tmesh(rbox(0.6, 0.12, 0.4, 0.05), '#e8e2d4', { outline: 0.5 }), 1.4, 0.52, 0.6);
  const shelf = part(-0.5, 0, 0.5, 1.6, 160, (c) => TEX.bookSpines(c, -0.5, 0, 0.5, 1.6, { shelf: 0.4 }));
  shelf.position.set(1.88, 0, -1.0); shelf.rotation.y = -Math.PI / 2; g.add(shelf);
  g.userData = { lap, lid, scr, lamp, mug, setClock };
  return g;
}

// ===================== THE SATELLITE MAP (a big lit board in the XZ plane; north = -z; 1 unit = ~5 km) =====================
// Map coordinates of the places (x, z): the big city on the east coast, the small station, the home town to its north.
export const MP = { SIZE: 520, CITY: V(150, 0, 40), STATION: V(-150, 0, 4), TOWN: V(-150, 0, -26), R: 302 };
export function drawMap21(c, x0, z0, x1, z1, W) {
  // paints the map region [x0..x1] x [z0..z1] (map units) onto a canvas of width W
  const s = W / (x1 - x0), H = Math.round((z1 - z0) * s);
  c.canvas.width = W; c.canvas.height = H;
  c.setTransform(s, 0, 0, s, -x0 * s, -z0 * s);
  const r = rng(2151);
  c.fillStyle = '#8a9a5a'; c.fillRect(x0, z0, x1 - x0, z1 - z0);
  // field patches (deterministic over the whole map, so every crop matches)
  for (let i = 0; i < 2600; i++) { const x = -260 + r() * 520, z = -260 + r() * 520, w = 3 + r() * 14, h = 3 + r() * 12; c.fillStyle = pick(r, ['#9aa86a', '#7a8a4a', '#a8a070', '#6a7a44', '#b0a478', '#8a9860']); c.fillRect(x, z, w, h); }
  for (let i = 0; i < 60; i++) { const x = -260 + r() * 520, z = -260 + r() * 520; c.fillStyle = '#5a7040'; c.beginPath(); c.ellipse(x, z, 8 + r() * 20, 5 + r() * 14, r() * 3, 0, 6.28); c.fill(); }
  // the sea to the south-east
  c.fillStyle = '#3a6a8a'; c.beginPath(); c.moveTo(170, 260); c.quadraticCurveTo(175, 120, 260, 70); c.lineTo(260, 260); c.fill();
  // rivers
  c.strokeStyle = '#4a7a9a'; c.lineCap = 'round';
  const river = (pts, w) => { c.lineWidth = w; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length - 1; i++) c.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2); c.lineTo(...pts[pts.length - 1]); c.stroke(); };
  river([[-260, 30], [-200, 20], [-150, 34], [-90, 40], [-20, 60], [60, 50], [140, 60], [175, 140]], 2.2);
  river([[-80, -260], [-60, -150], [20, -60], [100, 0], [148, 46]], 2.6);
  river([[-260, -60], [-190, -40], [-130, -48], [-60, -20]], 1.4);
  // the railway lines (dark with white ticks) out of the big city, and the line through the small station north to the town
  const rail = (pts) => { c.lineWidth = 1.4; c.strokeStyle = '#3a3430'; c.beginPath(); c.moveTo(...pts[0]); pts.slice(1).forEach((p) => c.lineTo(...p)); c.stroke(); c.lineWidth = 0.5; c.strokeStyle = '#d8d0c0'; c.setLineDash([0.6, 1.4]); c.stroke(); c.setLineDash([]); };
  const C = [MP.CITY.x, MP.CITY.z];
  rail([C, [90, 10], [20, 0], [-60, 10], [-110, 8], [MP.STATION.x, MP.STATION.z], [-152, -10], [MP.TOWN.x, MP.TOWN.z], [-160, -90], [-190, -200]]);
  rail([C, [110, -60], [60, -150], [20, -260]]);
  rail([C, [120, 110], [60, 170], [-20, 260]]);
  rail([C, [60, 70], [-40, 110], [-140, 150], [-260, 170]]);
  rail([[-60, 10], [-90, -80], [-120, -150], [-150, -260]]);
  rail([[MP.STATION.x, MP.STATION.z], [-200, 30], [-260, 40]]);
  // towns (grey blocks), the big city a large grey stain
  const town = (x, z, n, sp) => { for (let i = 0; i < n; i++) { c.fillStyle = pick(r, ['#b8b0a4', '#a8a098', '#c8c0b4', '#9a9088']); c.fillRect(x + (r() - 0.5) * sp, z + (r() - 0.5) * sp, 0.6 + r() * 1.4, 0.6 + r() * 1.4); } };
  town(C[0], C[1], 2600, 32); town(-60, 10, 300, 8); town(20, 0, 300, 9); town(-110, 8, 200, 6); town(60, -150, 260, 8); town(-140, 150, 200, 7);
  town(MP.STATION.x, MP.STATION.z, 120, 4); town(MP.TOWN.x, MP.TOWN.z, 420, 9); town(-120, -150, 200, 7);
  // the small station: a platform beside the line and a water tank (the shapes he remembers)
  c.fillStyle = '#d8d0c0'; c.fillRect(MP.STATION.x + 0.8, MP.STATION.z - 2, 0.7, 4); c.fillStyle = '#6a6a6a'; c.beginPath(); c.arc(MP.STATION.x + 2.6, MP.STATION.z + 1.2, 0.5, 0, 6.28); c.fill();
  // a small lake (a dam) next to the home town
  c.fillStyle = '#3a6a8a'; c.beginPath(); c.ellipse(MP.TOWN.x + 7, MP.TOWN.z - 6, 3.5, 2.2, 0.4, 0, 6.28); c.fill();
  return { s, H };
}
export function makeMap21() {
  const g = new THREE.Group();
  const cv = document.createElement('canvas'); const c = cv.getContext('2d');
  const half = MP.SIZE / 2; drawMap21(c, -half, -half, half, half, 4096);
  const tex = new THREE.CanvasTexture(cv); tex.anisotropy = 8; tex.colorSpace = THREE.NoColorSpace;
  const board = new THREE.Mesh(new THREE.PlaneGeometry(MP.SIZE, MP.SIZE), new THREE.MeshBasicMaterial({ map: tex, fog: false, toneMapped: false })); board.rotation.x = -Math.PI / 2; g.add(board);
  // the land goes on past the board (no edge into the dark when the camera is high): a low-res wider map underneath
  const cvO = document.createElement('canvas'); cvO.width = cvO.height = 2048; const cO = cvO.getContext('2d'); cO.setTransform(2048 / 2800, 0, 0, 2048 / 2800, 1024, 1024);
  { const r2 = rng(2153); cO.fillStyle = '#8a9a5a'; cO.fillRect(-1400, -1400, 2800, 2800);
    for (let i = 0; i < 9000; i++) { cO.fillStyle = pick(r2, ['#9aa86a', '#7a8a4a', '#a8a070', '#6a7a44', '#b0a478', '#8a9860']); cO.fillRect(-1400 + r2() * 2800, -1400 + r2() * 2800, 3 + r2() * 14, 3 + r2() * 12); }
    for (let i = 0; i < 700; i++) { cO.fillStyle = '#5a7040'; cO.beginPath(); cO.ellipse(-1400 + r2() * 2800, -1400 + r2() * 2800, 8 + r2() * 20, 5 + r2() * 14, r2() * 3, 0, 6.28); cO.fill(); }
    cO.fillStyle = '#3a6a8a'; cO.beginPath(); cO.moveTo(170, 262); cO.quadraticCurveTo(175, 120, 262, 70); cO.quadraticCurveTo(600, -120, 1400, -300); cO.lineTo(1400, 1400); cO.lineTo(60, 1400); cO.quadraticCurveTo(140, 700, 170, 262); cO.fill(); }
  const tO = new THREE.CanvasTexture(cvO); tO.anisotropy = 4; tO.colorSpace = THREE.NoColorSpace;
  const outer = new THREE.Mesh(new THREE.PlaneGeometry(2800, 2800), new THREE.MeshBasicMaterial({ map: tO, fog: false, toneMapped: false })); outer.rotation.x = -Math.PI / 2; outer.position.y = -0.4; outer.material.depthWrite = false; outer.renderOrder = -2; g.add(outer);
  // a sharp inset around the small station and the home town (close shots there)
  const D = [-190, -70, -110, 40]; const cv2 = document.createElement('canvas'); drawMap21(cv2.getContext('2d'), D[0], D[1], D[2], D[3], 2048);
  const t2 = new THREE.CanvasTexture(cv2); t2.anisotropy = 8; t2.colorSpace = THREE.NoColorSpace;
  const det = new THREE.Mesh(new THREE.PlaneGeometry(D[2] - D[0], D[3] - D[1]), new THREE.MeshBasicMaterial({ map: t2, fog: false, toneMapped: false })); det.rotation.x = -Math.PI / 2; det.position.set((D[0] + D[2]) / 2, 0.05, (D[1] + D[3]) / 2); g.add(det);
  // small 3D blocks for the towns (so a low camera reads depth), the station tank
  const r = rng(2152), M = [];
  for (const [p, n, sp] of [[MP.CITY, 400, 30], [MP.TOWN, 80, 8], [MP.STATION, 20, 3]]) for (let i = 0; i < n; i++) M.push(M4(p.x + (r() - 0.5) * sp, 0.15, p.z + (r() - 0.5) * sp, 0.6 + r(), 0.3 + r() * (p === MP.CITY ? 1.8 : 0.5), 0.6 + r()));
  g.add(tinst(G.box(1, 1, 1), '#c8c0b4', M, null, { outline: 0.15 }));
  // the search circle (a thin red ring, drawn as it grows) and his marker pin
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.985, 1, 160), glow('#e8402a', 0.95)); ring.rotation.x = -Math.PI / 2; ring.position.set(MP.CITY.x, 0.3, MP.CITY.z); ring.material.depthTest = false; ring.renderOrder = 4; g.add(ring);
  const ringArc = (k, R = MP.R, w = 1.6) => { ring.geometry.dispose(); ring.geometry = new THREE.RingGeometry(R - w, R, 200, 1, Math.PI / 2, Math.max(0.001, k * Math.PI * 2)); ring.scale.setScalar(1); };
  const pin = new THREE.Group(); g.add(pin);
  put(pin, tmesh(G.sphere(1.6, 16, 12), '#e8402a', { outline: 0.4 }), 0, 4.2, 0); put(pin, tmesh(new THREE.ConeGeometry(1.0, 3, 12), '#e8402a', { outline: 0.4 }), 0, 2.0, 0, Math.PI);
  const trace = new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(V(0, 0, 0), V(0, 0, 1)), 2, 0.4, 6), glow('#f0d040', 0.9)); g.add(trace);
  const setTrace = (pts, k) => { const n = Math.max(2, Math.floor(pts.length * k)); const cv2 = new THREE.CatmullRomCurve3(pts.slice(0, n).map((p) => V(p.x, 0.45, p.z)), false, 'centripetal', 0.1); trace.geometry.dispose(); trace.geometry = new THREE.TubeGeometry(cv2, Math.max(8, n * 6), 0.45, 6); };
  g.userData = { tex, canvas: cv, ring, ringArc, pin, trace, setTrace };
  return g;
}
// the laptop screen: a crop of the same map, redrawn around a centre and a zoom (km per screen width)
export function makeScreen21() {
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 660; const c = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.NoColorSpace;
  const big = document.createElement('canvas'); const bc = big.getContext('2d'); const half = MP.SIZE / 2; drawMap21(bc, -half, -half, half, half, 4096);
  let key = '';
  const draw = (cx, cz, span, circle = 0, cursor = null) => {
    const k = [cx, cz, span, circle, cursor && cursor.x, cursor && cursor.z].map((v) => (typeof v === 'number' ? v.toFixed(2) : v)).join(); if (k === key) return; key = k;
    const sp = 4096 / MP.SIZE, w = span, h = span * 660 / 1024;
    c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#1a1e24'; c.fillRect(0, 0, 1024, 660);
    c.drawImage(big, (cx - w / 2 + half) * sp, (cz - h / 2 + half) * sp, w * sp, h * sp, 0, 0, 1024, 660);
    const toS = (x, z) => [(x - cx + w / 2) / w * 1024, (z - cz + h / 2) / h * 660];
    if (circle > 0) { const [px, py] = toS(MP.CITY.x, MP.CITY.z); c.strokeStyle = '#e8402a'; c.lineWidth = 5; c.beginPath(); c.arc(px, py, MP.R / w * 1024, Math.PI / 2, Math.PI / 2 + circle * Math.PI * 2); c.stroke(); }
    if (cursor) { const [px, py] = toS(cursor.x, cursor.z); c.fillStyle = '#ffffff'; c.strokeStyle = '#1a1a1a'; c.lineWidth = 3; c.beginPath(); c.moveTo(px, py); c.lineTo(px + 16, py + 40); c.lineTo(px + 24, py + 26); c.lineTo(px + 40, py + 26); c.closePath(); c.fill(); c.stroke(); }
    // a plain frame (no app UI): thin dark edge + a tiny scale bar bottom-left
    c.fillStyle = 'rgba(20,24,30,0.7)'; c.fillRect(24, 610, 140, 8); c.fillStyle = '#e8e2d4'; c.fillRect(24, 610, 70, 8);
    tex.needsUpdate = true;
  };
  draw(MP.CITY.x, MP.CITY.z, 160);
  return { tex, draw };
}

// ===================== THE HOME TOWN LANE (lane along z, x -3..3; the blue door at x 3.1, z -6) =====================
export const HT = { DOOR: V(2.9, 0, -6), PUMP: V(-1.8, 0, 2), STEP_Y: 0.25 };
export function makeTown21() {
  const g = new THREE.Group(), r = rng(2161);
  put(g, tmesh(G.box(200, 0.1, 300), '#b8a07a', { outline: 0, fog: 0.6 }), 0, -0.05, 0);
  put(g, part(-3, -60, 3, 60, 30, (c) => { c.fillStyle = '#c8b088'; c.fillRect(-3, -60, 6, 120); for (let i = 0; i < 900; i++) { c.fillStyle = pick(r, ['#b8a078', '#d4bc94', '#a8906a']); c.fillRect(-3 + r() * 6, -60 + r() * 120, 0.08 + r() * 0.2, 0.06 + r() * 0.15); } }), 0, 0.01, 0, -Math.PI / 2);
  const COLS = ['#e0c8a0', '#a8c8c0', '#d8a888', '#c8b8d8', '#e8dcc0', '#9ac0c8', '#e0b0a0'];
  const doors = [];
  for (const s of [-1, 1]) {
    let z = -50;
    while (z < 40) {
      const w = 4 + r() * 2.5, h = 2.8 + (r() < 0.3 ? 2.8 : 0) + r() * 0.5, d = 5;
      const isHome = s > 0 && Math.abs(z + w / 2 - HT.DOOR.z) < w / 2 + 0.01 && !g.userData.home;
      const hs = house21(g, s * (3.2 + d / 2), z + w / 2, w, h, d, isHome ? '#e8dcc0' : pick(r, COLS), r, s < 0 ? Math.PI / 2 : -Math.PI / 2, isHome ? '#2a6ab8' : pick(r, ['#3a5a8a', '#6a3a2a', '#3a7a6a', '#8a4a3a']), isHome ? 0 : null);
      if (isHome) g.userData.home = hs;
      put(hs, tmesh(G.box(w, 0.25, 1.2), '#c8b8a0', { outline: 0.6 }), 0, 0.12, d / 2 + 0.6);
      // a curtain in the doorway, pots, a cot outside, laundry
      if (r() < 0.6) put(hs, tmesh(G.cyl(0.2, 0.15, 0.3, 10), '#a8583a', { outline: 0.5 }), w / 2 - 0.4, 0.4, d / 2 + 0.6);
      if (r() < 0.35) { const cot = new THREE.Group(); cot.position.set(-w / 2 + 1.2, 0, d / 2 + 1.0); hs.add(cot); put(cot, tmesh(G.box(1.9, 0.08, 0.8), '#c8b48a', { outline: 0.6 }), 0, 0.45, 0); for (const [a, b] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) put(cot, tmesh(G.cyl(0.04, 0.04, 0.45, 6), '#6a4a2a', { outline: 0.3 }), a * 0.9, 0.22, b * 0.36); }
      if (r() < 0.4) { for (let k = 0; k < 4; k++) put(hs, tmesh(G.box(0.4, 0.6, 0.02), pick(r, ['#c8643a', '#e8c040', '#3a8a6a', '#b83a6a', '#e8e2d4']), { outline: 0.3 }), -w / 2 + 0.6 + k * 0.6, 1.9, d / 2 + 1.8); put(hs, tmesh(G.cyl(0.01, 0.01, w, 4), '#3a3a3a', { outline: 0 }), 0, 2.22, d / 2 + 1.8, 0, 0, Math.PI / 2); }
      doors.push(hs);
      z += w + 0.2;
    }
  }
  // the hand pump, a few neem trees, a motorbike, a goat-free lane; the railway embankment and the tank far away
  const pump = new THREE.Group(); pump.position.copy(HT.PUMP); g.add(pump);
  put(pump, tmesh(G.box(1.2, 0.12, 1.2), '#9a9a94', { outline: 0.6 }), 0, 0.06, 0);
  put(pump, tmesh(G.cyl(0.08, 0.1, 1.0, 10), '#3a5a8a', { outline: 0.6 }), 0, 0.6, 0);
  put(pump, tmesh(G.box(0.05, 0.05, 0.7), '#3a5a8a', { outline: 0.4 }), 0, 1.05, 0.3, -0.3);
  for (let i = 0; i < 7; i++) { const t = tree21(2162 + i, 7 + r() * 3); t.position.set((i % 2 ? -1 : 1) * (2.6 + r() * 0.4), 0, -45 + i * 13); t.scale.setScalar(0.8); g.add(t); }
  const bike = new THREE.Group(); bike.position.set(-2.2, 0, -12); bike.rotation.y = 0.2; g.add(bike);
  for (const s of [-1, 1]) put(bike, tmesh(G.torus(0.3, 0.06), '#1e1e1e', { outline: 0.4 }), 0, 0.33, s * 0.65, 0, Math.PI / 2);
  put(bike, tmesh(rbox(0.3, 0.3, 1.2, 0.08), '#2a4a8a', { outline: 0.7 }), 0, 0.65, 0); put(bike, tmesh(G.box(0.25, 0.1, 0.5), '#1e1e1e', { outline: 0.5 }), 0, 0.85, -0.2);
  for (let i = 0; i < 20; i++) put(g, tmesh(G.box(6, 0.8, 4), '#8a7a5a', { outline: 0.5, fog: 0.8 }), -60 + i * 6, 0.4, -120);
  for (let i = 0; i < 16; i++) { const t = tree21(2180 + i, 8 + r() * 4); t.position.set(-70 + i * 9, 0, -100 - r() * 30); g.add(t); }
  const tank = new THREE.Group(); tank.position.set(20, 0, -125); g.add(tank);
  for (const [a, b] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) put(tank, tmesh(G.cyl(0.12, 0.15, 9, 6), '#5a5a5a', { outline: 0.8, fog: 0.6 }), a * 1.5, 4.5, b * 1.5);
  put(tank, tmesh(G.cyl(2.4, 2.4, 2.4, 16), '#8a8a84', { outline: 1.2, fog: 0.6 }), 0, 10.2, 0);
  // the neighbours (background extras)
  const folk = [];
  for (let i = 0; i < 16; i++) { const e = extra21(2170 + i, { sari: i % 2 ? pick(r, ['#c8643a', '#3a8a6a', '#b83a6a', '#e8b83a', '#5a5aa8']) : null, kid: i % 5 === 0 }); e.position.set((r() - 0.5) * 4.6, 0, -40 + r() * 70); e.rotation.y = r() * 6.28; g.add(e); folk.push(e); }
  g.userData.folk = folk; g.userData.pump = pump;
  return g;
}
