// 3D toon sets for Day 4 (Roy Sullivan, Shenandoah park ranger, struck by lightning 7 times 1942-1977).
// Owner rules: dense backgrounds (instanced forests, layered blue ridges), no faces in clouds or skies, no gore
// (burns are shown only as smoke wisps). No brand logos: the record certificate says a generic WORLD RECORD.
// Reusable for later episodes: ridge rings, instanced forest, lightning bolt, rain, storm clouds, flames, smoke, pickup.
import * as THREE from 'three';
import { rng } from './draw.js';
import { part } from './layer.js';
import { tmesh, tinst, G, rbox } from './toon.js';
import { TEX } from './textures.js';
import { makeExtra } from './sets_ep2.js';
import { cloud3d } from './sets3d.js';
import { put, txt, makeOcean } from './sets_ep3.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const glow = (col, op = 1, add = false) => new THREE.MeshBasicMaterial({ color: col, transparent: op < 1 || add, opacity: op, depthWrite: !(op < 1 || add), blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, fog: false });
const M4 = (x, y, z, sx, sy, sz, ry = 0, rx = 0, rz = 0) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(sx, sy, sz));
function gable(w, wallH, h, d) {
  const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, wallH); s.lineTo(0, wallH + h); s.lineTo(-w / 2, wallH); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return g;
}
function prism(w, h, d) { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return g; }
// heightfield terrain (toon shaded) from a height function
export function terrain(H, size, seg, color, cx = 0, cz = 0, opts = {}) {
  const geo = new THREE.PlaneGeometry(size, size, seg, seg); geo.rotateX(-Math.PI / 2);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) + cx, z = p.getZ(i) + cz; p.setXYZ(i, x, H(x, z), z); }
  geo.computeVertexNormals();
  return tmesh(geo, color, { outline: 0, ...opts });
}

// ---------- layered blue ridges: rings of mountain silhouettes around the set (Blue Ridge haze comes from fog) ----------
export function makeRidges(seed = 41) {
  const g = new THREE.Group(), R = rng(seed);
  const L = [[430, 18, 34, '#3e5a4c'], [640, 40, 60, '#48667a'], [950, 70, 90, '#5a7a98'], [1350, 110, 120, '#7894b2']];
  L.forEach(([rad, base, amp, col], li) => {
    const N = 240, pos = [], idx = [];
    const ph = [R() * 6, R() * 6, R() * 6, R() * 6];
    for (let i = 0; i <= N; i++) {
      const a = (i / N) * Math.PI * 2;
      const h = base + amp * (0.5 * Math.sin(a * 3 + ph[0]) + 0.3 * Math.sin(a * 7 + ph[1]) + 0.15 * Math.sin(a * 17 + ph[2]) + 0.06 * Math.sin(a * 41 + ph[3]));
      pos.push(Math.cos(a) * rad, -80, Math.sin(a) * rad, Math.cos(a) * rad, h, Math.sin(a) * rad);
      if (i < N) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    const m = tmesh(geo, col, { outline: 0, flat: 1, side: THREE.DoubleSide, fog: 0.8 }); m.renderOrder = -5 + li; g.add(m);
    // forest fuzz on the nearest ridge (small cones along the crest)
    if (li === 0) {
      const mats = [];
      for (let i = 0; i < 700; i++) { const a = R() * Math.PI * 2, h = base + amp * (0.5 * Math.sin(a * 3 + ph[0]) + 0.3 * Math.sin(a * 7 + ph[1]) + 0.15 * Math.sin(a * 17 + ph[2]) + 0.06 * Math.sin(a * 41 + ph[3])); const s = 4 + R() * 4; mats.push(M4(Math.cos(a) * (rad - 2), h - s * 0.6 - R() * 6, Math.sin(a) * (rad - 2), s, s * 2.2, s)); }
      g.add(tinst(G.cyl(0, 1, 1, 6), '#36503f', mats, null, { outline: 0, flat: 1, fog: 0.8 }));
    }
  });
  return g;
}

// ---------- instanced mixed forest (pines + broadleaf), placed on a height function ----------
export function forest(H, n, [x0, x1, z0, z1], avoid, seed, { scale = 1, pineShare = 0.55, ol = 1.2 } = {}) {
  const R = rng(seed), g = new THREE.Group();
  const trunk = [], low = [], up = [], crown = [], crown2 = [], cl = [], cc = [];
  const greens = ['#3d6b4f', '#4a7a50', '#2f5a45', '#5a8a4a', '#43704a', '#6a8f4a'];
  let tries = 0;
  while (trunk.length < n && tries++ < n * 20) {
    const x = x0 + R() * (x1 - x0), z = z0 + R() * (z1 - z0);
    if (avoid && avoid(x, z)) continue;
    const y = H(x, z), s = (0.8 + R() * 0.8) * scale;
    trunk.push(M4(x, y + 1.4 * s, z, s, 3 * s, s, R() * 6));
    const c = new THREE.Color(greens[Math.floor(R() * greens.length)]);
    if (R() < pineShare) { low.push(M4(x, y + 4.2 * s, z, 2.2 * s, 5 * s, 2.2 * s, R() * 6)); up.push(M4(x, y + 7 * s, z, 1.5 * s, 3.6 * s, 1.5 * s, R() * 6)); cl.push(c); }
    else { crown.push(M4(x, y + 4.8 * s, z, 2.6 * s, 2.3 * s, 2.6 * s, R() * 6)); crown2.push(M4(x + (R() - 0.5) * 1.6 * s, y + 6 * s, z + (R() - 0.5) * 1.6 * s, 1.8 * s, 1.7 * s, 1.8 * s)); cc.push(c); }
  }
  g.add(tinst(G.cyl(0.22, 0.32, 1, 6), '#5a4030', trunk, null, { outline: ol * 0.6 }));
  const white = '#ffffff';
  if (low.length) { g.add(tinst(G.cyl(0, 1, 1, 9), white, low, cl, { outline: ol })); g.add(tinst(G.cyl(0, 1, 1, 9), white, up, cl, { outline: ol })); }
  if (crown.length) { g.add(tinst(G.sphere(1, 12, 9), white, crown, cc, { outline: ol })); g.add(tinst(G.sphere(1, 12, 9), white, crown2, cc, { outline: ol })); }
  return g;
}
// rocks + bushes scattered on the ground
export function scatter(H, n, [x0, x1, z0, z1], avoid, seed, { rock = '#8a8a84', bush = '#4f7a45' } = {}) {
  const R = rng(seed), g = new THREE.Group(), rk = [], bs = [], bc = [];
  let tries = 0;
  while (rk.length + bs.length < n && tries++ < n * 20) {
    const x = x0 + R() * (x1 - x0), z = z0 + R() * (z1 - z0);
    if (avoid && avoid(x, z)) continue;
    const y = H(x, z), s = 0.3 + R() * 0.9;
    if (R() < 0.4) rk.push(M4(x, y + s * 0.2, z, s * 1.3, s * 0.7, s, R() * 6, R() * 0.4, R() * 0.4));
    else { bs.push(M4(x, y + s * 0.3, z, s * 1.2, s * 0.8, s * 1.2, R() * 6)); bc.push(new THREE.Color(['#4f7a45', '#5e8a4a', '#3d6b45', '#6a8a4a'][Math.floor(R() * 4)])); }
  }
  if (rk.length) g.add(tinst(G.sphere(1, 7, 5), rock, rk, null, { outline: 0.8 }));
  if (bs.length) g.add(tinst(G.sphere(1, 9, 7), '#ffffff', bs, bc, { outline: 0.7 }));
  return g;
}

// ---------- lightning bolt: jagged main channel + branches from a pool of thin glowing cylinders ----------
export function makeBolt(pool = 90) {
  const g = new THREE.Group(); g.renderOrder = 20;
  const cyl = new THREE.CylinderGeometry(1, 1, 1, 6, 1, true); cyl.translate(0, 0.5, 0);
  const core = glow('#f6f9ff'), halo = glow('#8fb6ff', 0.35, true), halo2 = glow('#5f86ff', 0.12, true);
  const segs = [];
  for (let i = 0; i < pool; i++) { const a = new THREE.Mesh(cyl, core), b = new THREE.Mesh(cyl, halo), c = new THREE.Mesh(cyl, halo2); [a, b, c].forEach((m) => { m.visible = false; m.frustumCulled = false; g.add(m); }); segs.push([a, b, c]); }
  const glowBall = new THREE.Mesh(G.sphere(1, 16, 12), glow('#cfe0ff', 0.5, true)); glowBall.visible = false; g.add(glowBall);
  const up = V(0, 1, 0), tmp = V(0, 0, 0);
  // path from a to b, seed decides the shape, w = core width (m), k = 0..1 brightness
  g.userData.strike = (a, b, seed, w = 0.25, k = 1) => {
    const R = rng(seed * 977 + 13);
    const L = a.distanceTo(b);
    let pts = [a.clone(), b.clone()];
    for (let d = 0; d < 5; d++) {
      const nx = [];
      for (let i = 0; i < pts.length - 1; i++) {
        const p = pts[i], q = pts[i + 1], m = p.clone().lerp(q, 0.4 + R() * 0.2), len = p.distanceTo(q);
        m.x += (R() - 0.5) * len * 0.45; m.z += (R() - 0.5) * len * 0.45; m.y += (R() - 0.5) * len * 0.1;
        nx.push(p, m);
      }
      nx.push(pts[pts.length - 1]); pts = nx;
    }
    const lines = [[pts, w]];
    for (let bI = 0; bI < 4; bI++) {
      const st = Math.floor(2 + R() * (pts.length * 0.6)), o = pts[st].clone(), br = [o];
      let dir = pts[st + 1].clone().sub(o).normalize(); dir.x += (R() - 0.5) * 1.6; dir.z += (R() - 0.5) * 1.6; dir.normalize();
      const n = 4 + Math.floor(R() * 5), sl = L * 0.05;
      for (let i = 0; i < n; i++) { const p = br[br.length - 1].clone().addScaledVector(dir, sl * (0.6 + R() * 0.8)); p.x += (R() - 0.5) * sl; p.z += (R() - 0.5) * sl; br.push(p); }
      lines.push([br, w * 0.45]);
    }
    let si = 0;
    for (const [P, ww] of lines) for (let i = 0; i < P.length - 1 && si < pool; i++, si++) {
      const p = P[i], q = P[i + 1], len = p.distanceTo(q);
      tmp.copy(q).sub(p).normalize();
      const [c0, c1, c2] = segs[si];
      [[c0, ww], [c1, ww * 3], [c2, ww * 6]].forEach(([m, r]) => { m.visible = k > 0.02; m.position.copy(p); m.quaternion.setFromUnitVectors(up, tmp); m.scale.set(r, len, r); });
    }
    for (; si < pool; si++) segs[si].forEach((m) => (m.visible = false));
    halo.opacity = 0.35 * k; halo2.opacity = 0.14 * k; core.opacity = 1; core.transparent = k < 1; core.opacity = k;
    glowBall.visible = k > 0.02; glowBall.position.copy(b); glowBall.scale.setScalar(w * 14); glowBall.material.opacity = 0.45 * k;
    g.visible = k > 0.02;
  };
  g.userData.off = () => (g.visible = false);
  return g;
}

// ---------- rain streaks around the camera ----------
export function makeRain(n = 2600, box = [36, 26, 36], seed = 5) {
  const R = rng(seed), pos = new Float32Array(n * 6), base = [];
  for (let i = 0; i < n; i++) base.push([R() * box[0], R() * box[1], R() * box[2], 0.7 + R() * 0.6]);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.LineBasicMaterial({ color: '#c9d6e4', transparent: true, opacity: 0.55, depthWrite: false, fog: false });
  const m = new THREE.LineSegments(geo, mat); m.frustumCulled = false;
  m.userData.update = (t, c, amt = 1) => {
    m.visible = amt > 0.01; mat.opacity = 0.55 * amt;
    for (let i = 0; i < n; i++) {
      const [bx, by, bz, v] = base[i];
      const y = ((by - t * 19 * v) % box[1] + box[1]) % box[1];
      const x = c.x - box[0] / 2 + ((bx + t * 2.5 * v) % box[0]), z = c.z - box[2] / 2 + bz, yy = c.y - box[1] / 2 + y;
      pos.set([x, yy, z, x - 0.09, yy + 0.75, z], i * 6);
    }
    geo.attributes.position.needsUpdate = true;
  };
  return m;
}

// ---------- storm cloud deck: big dark cumulus puffs (no faces) ----------
export function makeStormClouds(seed = 61, n = 26, rad = 520, y = 140) {
  const g = new THREE.Group(), R = rng(seed);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + R() * 0.2, r = rad * (0.25 + R() * 0.85);
    const c = cloud3d(7000 + i, { outline: 0, fog: 0.4, color: ['#5a606c', '#4c525e', '#666c78'][i % 3], puffs: 7 });
    c.scale.set(110 + R() * 90, 60 + R() * 40, 110 + R() * 90); c.position.set(Math.cos(a) * r, y + R() * 40, Math.sin(a) * r); c.rotation.y = R() * 6; g.add(c);
  }
  return g;
}
// a single low storm cloud (the one that "followed" him in 1973)
export function makeChaseCloud(seed = 77) {
  const g = new THREE.Group();
  const c = cloud3d(seed, { outline: 6, fog: 0.15, color: '#4e5562', puffs: 9 }); c.scale.set(70, 34, 50); g.add(c);
  const c2 = cloud3d(seed + 1, { outline: 6, fog: 0.15, color: '#5a6170', puffs: 7 }); c2.scale.set(50, 26, 40); c2.position.set(30, 6, -10); g.add(c2);
  const c3 = cloud3d(seed + 2, { outline: 6, fog: 0.15, color: '#454c58', puffs: 7 }); c3.scale.set(46, 22, 36); c3.position.set(-34, 2, 8); g.add(c3);
  return g;
}

// ---------- hair flames + smoke wisps (no injuries shown) ----------
export function makeFlames() {
  const g = new THREE.Group(); const fl = [];
  const cols = [['#ff7a1a', 0.95], ['#ffb02e', 0.95], ['#ffe27a', 0.9]];
  for (let i = 0; i < 9; i++) { const [c, o] = cols[i % 3]; const m = new THREE.Mesh(G.cyl(0, 1, 1, 7), glow(c, o, false)); const a = (i / 9) * Math.PI * 2; m.userData.b = [Math.cos(a) * 0.09 * (i % 3 === 2 ? 0.4 : 1), Math.sin(a) * 0.09 * (i % 3 === 2 ? 0.4 : 1), 0.05 + (i % 3) * 0.015, i * 1.7]; g.add(m); fl.push(m); }
  const halo = new THREE.Mesh(G.sphere(1, 14, 10), glow('#ffb050', 0.25, true)); g.add(halo);
  g.userData.update = (t, k = 1) => {
    g.visible = k > 0.01;
    fl.forEach((m) => { const [x, z, r, s] = m.userData.b; const h = (0.16 + 0.08 * Math.sin(t * 17 + s) + 0.05 * Math.sin(t * 29 + s * 2)) * k; m.position.set(x, h / 2, z); m.scale.set(r * k, h, r * k); m.rotation.set(Math.sin(t * 9 + s) * 0.15, 0, Math.cos(t * 11 + s) * 0.15); });
    halo.scale.setScalar(0.22 * k); halo.position.y = 0.06;
  };
  return g;
}
export function makeSmoke(n = 10, seed = 9) {
  const g = new THREE.Group(), R = rng(seed), P = [];
  for (let i = 0; i < n; i++) { const m = new THREE.Mesh(G.sphere(1, 10, 8), glow('#8a8e94', 0.4)); m.userData.b = [R() * 6, (R() - 0.5) * 0.06, (R() - 0.5) * 0.06]; g.add(m); P.push(m); }
  g.userData.update = (t, k = 1, rise = 0.5) => {
    g.visible = k > 0.01;
    P.forEach((m, i) => { const [ph, x, z] = m.userData.b; const u = ((t * 0.6 + ph / 6 + i / n) % 1); m.position.set(x + Math.sin(t * 2 + ph) * 0.05 * u, u * rise, z + u * 0.08); m.scale.setScalar((0.03 + u * 0.09) * k); m.material.opacity = 0.45 * (1 - u) * k; });
  };
  return g;
}

// ---------- 1960s pickup truck (generic, no logos). Faces +z. Cab interior: bench, steering wheel. ----------
export function makeTruck(color = '#5d6e4f', ol = 1) {
  const g = new THREE.Group();
  const body = new THREE.Group(); g.add(body);
  put(body, tmesh(rbox(2.0, 0.7, 1.9, 0.12), color, { outline: ol }), 0, 1.0, 1.55);                // hood
  put(body, tmesh(rbox(2.04, 0.18, 0.2, 0.05), '#c9c6bc', { outline: ol * 0.5 }), 0, 0.68, 2.52);    // bumper
  put(body, tmesh(G.box(1.5, 0.42, 0.04), '#2a2a2e', { outline: 0.3 }), 0, 1.02, 2.51);              // grille
  for (const s of [-1, 1]) { const hl = new THREE.Mesh(G.cyl(0.13, 0.13, 0.05, 16), glow('#fff4d0')); hl.rotation.x = Math.PI / 2; hl.position.set(s * 0.72, 1.05, 2.52); body.add(hl); }
  // cab: floor, back wall, roof, doors (with open side windows), A-pillars; windshield left open for the camera
  put(body, tmesh(G.box(2.0, 0.3, 1.5), color, { outline: ol }), 0, 0.65, 0.0);                      // cab floor
  put(body, tmesh(G.box(2.0, 1.1, 0.08), color, { outline: ol }), 0, 1.83, -0.71);                    // back wall
  put(body, tmesh(rbox(2.0, 0.1, 1.55, 0.04), color, { outline: ol }), 0, 2.42, 0.0);                 // roof
  for (const s of [-1, 1]) {
    put(body, tmesh(G.box(0.08, 1.15, 0.08), color, { outline: ol * 0.6 }), s * 0.96, 1.86, 0.72, -0.2, 0, 0);
    put(body, tmesh(G.box(0.08, 1.15, 0.08), color, { outline: ol * 0.6 }), s * 0.96, 1.86, -0.64);
    put(body, tmesh(G.box(0.08, 0.62, 1.4), color, { outline: ol * 0.6 }), s * 0.97, 1.08, 0.02);   // door panel
  }
  put(body, tmesh(G.box(1.8, 0.04, 0.05), color, { outline: 0.4 }), 0, 2.36, 0.84);
  put(body, tmesh(G.box(1.7, 0.03, 0.03), '#1a1a1e', { outline: 0 }), 0, 1.24, 0.86, 0.9, 0, 0); // wiper base
  const bench = new THREE.Group(); body.add(bench);
  put(bench, tmesh(rbox(1.7, 0.18, 0.55, 0.05), '#6a4a34', { outline: 0.5 }), 0, 1.2, -0.3);
  put(bench, tmesh(rbox(1.7, 0.6, 0.14, 0.05), '#6a4a34', { outline: 0.5 }), 0, 1.55, -0.58, -0.15, 0, 0);
  put(body, tmesh(rbox(1.9, 0.3, 0.35, 0.05), '#3a3a3e', { outline: 0.4 }), 0, 1.45, 0.62);            // dashboard
  const wheel = new THREE.Group(); wheel.position.set(-0.42, 1.68, 0.32); wheel.rotation.x = -1.0; body.add(wheel);
  put(wheel, tmesh(G.torus(0.2, 0.022), '#1a1a1e', { outline: 0.2 }), 0, 0, 0, Math.PI / 2, 0, 0);
  put(wheel, tmesh(G.cyl(0.02, 0.02, 0.4, 6), '#1a1a1e', { outline: 0 }), 0, 0, 0, 0, 0, Math.PI / 2);
  put(body, tmesh(G.cyl(0.03, 0.03, 0.5, 6), '#1a1a1e', { outline: 0 }), -0.42, 1.52, 0.5, -1.0, 0, 0);
  // bed
  put(body, tmesh(G.box(2.0, 0.5, 2.6), color, { outline: ol }), 0, 0.9, -2.1);
  for (const s of [-1, 1]) put(body, tmesh(G.box(0.1, 0.45, 2.6), color, { outline: ol * 0.6 }), s * 0.95, 1.37, -2.1);
  put(body, tmesh(G.box(2.0, 0.45, 0.1), color, { outline: ol * 0.6 }), 0, 1.37, -3.35);
  put(body, tmesh(G.box(1.8, 0.05, 2.5), '#4a4036', { outline: 0 }), 0, 1.16, -2.1);
  put(body, tmesh(G.box(0.5, 0.35, 0.4), '#a8784a', { outline: 0.5 }), 0.4, 1.36, -2.4, 0, 0.3, 0); // crate of tools
  put(body, tmesh(G.cyl(0.04, 0.04, 1.6, 6), '#9a6a3e', { outline: 0.3 }), -0.4, 1.3, -2.2, 0, 0, Math.PI / 2 - 0.2); // shovel handle
  // fenders + wheels
  const wheels = [];
  for (const [x, z] of [[-1, 1.6], [1, 1.6], [-1, -2.2], [1, -2.2]]) {
    put(body, tmesh(G.cyl(0.52, 0.52, 0.32, 20, 1, false), color, { outline: ol * 0.6 }), x * 0.92, 0.72, z, 0, 0, Math.PI / 2, 1, 1, 1.05);
    const w = new THREE.Group(); w.position.set(x * 0.95, 0.42, z); g.add(w);
    put(w, tmesh(G.cyl(0.42, 0.42, 0.28, 20), '#1d1d20', { outline: 0.6 }), 0, 0, 0, 0, 0, Math.PI / 2);
    put(w, tmesh(G.cyl(0.2, 0.2, 0.3, 12), '#c9c6bc', { outline: 0 }), 0, 0, 0, 0, 0, Math.PI / 2);
    put(w, tmesh(G.box(0.3, 0.06, 0.06), '#8a8a86', { outline: 0 }), x * 0.02, 0, 0);
    wheels.push(w);
  }
  g.userData = { wheels, body, wheel, seat: V(-0.42, 0.8, -0.18), roll: (d) => wheels.forEach((w) => (w.rotation.x = d / 0.42)) };
  return g;
}

// ===================== SUMMIT: fire lookout tower on a forested peak, trail, overlook wall =====================
export const Hs = (x, z) => { const r = Math.hypot(x, z); return 9 * (Math.exp(-r * r / 1400) - 1) - 0.09 * Math.max(r - 22, 0) + 1.4 * Math.sin(x * 0.09 + 1) * Math.cos(z * 0.07) * Math.min(r / 18, 1); };
export function makeSummit() {
  const g = new THREE.Group(), R = rng(31);
  g.add(terrain(Hs, 520, 150, '#6a8a4e'));
  // lookout tower (steel legs, braces, cab with windows all round, pyramid roof, zig-zag stairs)
  const tw = new THREE.Group(); tw.position.set(0, Hs(0, 0), 0); g.add(tw);
  const TH = 11;
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(tw, tmesh(G.cyl(0.09, 0.13, TH + 0.6, 6), '#6a6e72', { outline: 0.8 }), x * 1.75, TH / 2, z * 1.75, z * 0.04, 0, -x * 0.04);
  for (let k = 0; k < 4; k++) { const y = 1.5 + k * 2.6, w = 3.9 - k * 0.12; for (const [x, z, ry] of [[0, -1, 0], [0, 1, 0], [-1, 0, Math.PI / 2], [1, 0, Math.PI / 2]]) { put(tw, tmesh(G.box(w, 0.08, 0.08), '#6a6e72', { outline: 0.4 }), x * 1.9, y, z * 1.9, 0, ry, 0); put(tw, tmesh(G.box(0.05, 3.4, 0.05), '#6a6e72', { outline: 0 }), x * 1.9, y + 1.3, z * 1.9, 0, ry, 0.72); } }
  const cab = new THREE.Group(); cab.position.y = TH; tw.add(cab);
  put(cab, tmesh(G.box(4.2, 0.25, 4.2), '#7a5a3e', { outline: 1 }), 0, 0, 0);
  put(cab, tmesh(G.box(4.0, 1.0, 4.0), '#c9b48a', { outline: 1 }), 0, 0.62, 0);
  for (const [x, z, ry] of [[0, 2.0, 0], [0, -2.0, 0], [2.0, 0, Math.PI / 2], [-2.0, 0, Math.PI / 2]]) { put(cab, tmesh(G.box(3.8, 1.3, 0.06), '#2f4250', { outline: 0.6 }), x, 1.8, z, 0, ry, 0); for (let i = -1; i <= 1; i++) put(cab, tmesh(G.box(0.08, 1.3, 0.1), '#e8e2d2', { outline: 0 }), x + (ry ? 0 : i * 1.25), 1.8, z + (ry ? i * 1.25 : 0), 0, ry, 0); }
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(cab, tmesh(G.box(0.14, 1.5, 0.14), '#e8e2d2', { outline: 0.4 }), x * 1.98, 1.85, z * 1.98);
  put(cab, tmesh(G.box(4.1, 0.12, 4.1), '#e8e2d2', { outline: 0.6 }), 0, 2.5, 0);
  const roof = put(cab, tmesh(G.cyl(0.1, 3.4, 1.4, 4), '#5a3a2a', { outline: 1 }), 0, 3.25, 0, 0, Math.PI / 4, 0);
  put(cab, tmesh(G.cyl(0.03, 0.03, 1.2, 6), '#2a2a2e', { outline: 0 }), 0, 4.4, 0); // (no lightning rod in 1942: just a short flag pole)
  put(cab, tmesh(G.box(0.5, 0.3, 0.02), '#c8322c', { outline: 0.2 }), 0.26, 4.8, 0);
  // stairs: flights zig-zag up the outside
  for (let f = 0; f < 4; f++) { const y0 = f * 2.6, side = f % 2 ? -1 : 1; const st = new THREE.Group(); st.position.set(2.3, y0, 0); tw.add(st); put(st, tmesh(G.box(0.9, 0.08, 3.4), '#7a5a3e', { outline: 0.5 }), 0, 1.3, 0, side * 0.66, 0, 0); put(st, tmesh(G.box(0.04, 0.04, 3.6), '#6a6e72', { outline: 0 }), 0.45, 2.1, 0, side * 0.66, 0, 0); put(st, tmesh(G.box(1.0, 0.08, 1.0), '#7a5a3e', { outline: 0.4 }), 0, 2.6, side * -1.9); }
  // trail from the tower, a log bench, a sign post, an overlook stone wall
  const trailPts = []; for (let i = 0; i < 40; i++) { const a = 0.5 + i * 0.06, r = 5 + i * 2.2; trailPts.push([Math.cos(a) * r, Math.sin(a) * r]); }
  const tg = new THREE.Group(); g.add(tg);
  trailPts.forEach(([x, z], i) => { if (i % 1 === 0) put(tg, tmesh(G.cyl(1.0, 1.0, 0.06, 10), '#a8946a', { outline: 0 }), x, Hs(x, z) + 0.04, z, 0, 0, 0, 1, 1, 1.4); });
  const sp = new THREE.Group(); sp.position.set(-6, Hs(-6, -7), -7); sp.rotation.y = -2.4; g.add(sp); put(sp, tmesh(G.box(0.12, 1.6, 0.12), '#6a4a34', { outline: 0.5 }), 0, 0.8, 0);
  const sign = part(-0.6, -0.2, 0.6, 0.2, 200, (c) => { c.fillStyle = '#6a4a34'; c.fillRect(-0.6, -0.2, 1.2, 0.4); txt(c, 'LOOKOUT TRAIL', 0, 0, 0.13, '#f2e6c8'); }, { fog: 0.5 }); sign.position.set(0, 1.4, 0.07); sp.add(sign);
  for (let i = 0; i < 14; i++) { const a = -0.9 + i * 0.09; put(g, tmesh(rbox(1.1, 0.7, 0.6, 0.12), '#8a867c', { outline: 0.6 }), Math.cos(a) * 15, Hs(Math.cos(a) * 15, Math.sin(a) * 15) + 0.3, Math.sin(a) * 15, 0, -a, 0); }
  put(g, tmesh(G.cyl(0.25, 0.25, 2.2, 10), '#7a5a3e', { outline: 0.6 }), -4, Hs(-4, 4) + 0.3, 4, 0, 0.6, Math.PI / 2);
  // a few big boulders near the summit
  for (let i = 0; i < 8; i++) { const a = 0.9 + R() * 4.2, r = 6 + R() * 8; put(g, tmesh(G.sphere(1, 9, 7), '#8a8a84', { outline: 0.8 }), Math.cos(a) * r, Hs(Math.cos(a) * r, Math.sin(a) * r), Math.sin(a) * r, R(), R() * 6, R(), 1 + R(), 0.6 + R() * 0.5, 1 + R()); }
  const avoidS = (x, z) => { const r = Math.hypot(x, z); if (r < 12) return true; if (r < 34 && Math.atan2(z, x) > -1.1 && Math.atan2(z, x) < 0.5) return true; return trailPts.some(([a, b]) => Math.hypot(x - a, z - b) < 3); };
  g.add(forest(Hs, 950, [-240, 240, -240, 240], avoidS, 101));
  g.add(scatter(Hs, 260, [-40, 40, -40, 40], (x, z) => Math.hypot(x, z) < 5 || trailPts.some(([a, b]) => Math.hypot(x - a, z - b) < 1.5), 102));
  return { group: g, tower: tw, cabY: TH, trailPts };
}

// ===================== MOUNTAIN ROAD: winding two-lane road in a forested valley, guard posts, a ranger cabin =====================
export const roadX = (z) => 7 * Math.sin(z * 0.018) + 3 * Math.sin(z * 0.047 + 1);
export const roadY = (z) => 2.5 * Math.sin(z * 0.012);
export const Hr = (x, z) => { const d = Math.abs(x - roadX(z)); return roadY(z) + Math.max(0, d - 5.5) * 0.32 + Math.max(0, d - 30) * 0.25 + Math.min(1, Math.max(0, d - 6) / 10) * 2.2 * Math.sin(x * 0.08) * Math.cos(z * 0.05) - (d < 5.5 ? 0.05 : 0); };
export function makeRoad() {
  const g = new THREE.Group(), R = rng(32);
  g.add(terrain(Hr, 560, 160, '#6a8a4e', 0, 0));
  // asphalt ribbon + centre dashes + gravel shoulders
  const N = 220, pos = [], idx = [], dash = [];
  for (let i = 0; i <= N; i++) { const z = -260 + i * (520 / N), x = roadX(z), y = roadY(z) + 0.03; pos.push(x - 3.6, y, z, x + 3.6, y, z); if (i < N) { const k = i * 2; idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); } if (i % 3 === 0) dash.push(M4(x, y + 0.01, z, 0.14, 0.02, 1.4, Math.atan(Math.cos(z * 0.018) * 0.126 + Math.cos(z * 0.047 + 1) * 0.141))); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
  g.add(tmesh(geo, '#4a4c50', { outline: 0 }));
  g.add(tinst(G.box(1, 1, 1), '#f2d36a', dash, null, { outline: 0, flat: 1 }));
  const posts = []; for (let i = 0; i < 110; i++) { const z = -250 + i * 4.6, s = i % 2 ? 1 : -1; if (Math.abs(z) < 12 && s > 0) continue; posts.push(M4(roadX(z) + s * 4.4, roadY(z) + 0.4, z, 0.14, 0.8, 0.14)); }
  g.add(tinst(G.box(1, 1, 1), '#e8e2d2', posts, null, { outline: 0.5 }));
  // ranger cabin with a porch by the road
  const cab = new THREE.Group(); cab.position.set(roadX(-6) + 12, Hr(roadX(-6) + 12, -6), -6); cab.rotation.y = -Math.PI / 2; g.add(cab);
  put(cab, tmesh(gable(7, 3, 2, 5), '#7a5a3e', { outline: 1.2 }), 0, 0, 0);
  put(cab, tmesh(G.box(7.6, 0.18, 6), '#4a3a2e', { outline: 1 }), 0, 4.0, 0, 0, 0, 0); // eave line
  put(cab, tmesh(prism(8, 2.3, 6), '#4a3a2e', { outline: 1 }), 0, 3.0, 0);
  const fr = part(-3.5, 0, 3.5, 3, 60, (c) => { c.fillStyle = '#7a5a3e'; c.fillRect(-3.5, 0, 7, 3); c.strokeStyle = '#5e4430'; c.lineWidth = 0.03; for (let y = 0.25; y < 3; y += 0.25) { c.beginPath(); c.moveTo(-3.5, y); c.lineTo(3.5, y); c.stroke(); } c.fillStyle = '#4a3020'; c.fillRect(-0.5, 0, 1, 2.1); for (const x of [-2.4, 1.4]) { c.fillStyle = '#f2e6c8'; c.fillRect(x - 0.06, 0.94, 1.12, 1.02); c.fillStyle = '#ffd890'; c.fillRect(x, 1.0, 1.0, 0.9); c.fillStyle = '#f2e6c8'; c.fillRect(x + 0.47, 1.0, 0.06, 0.9); } }, { fog: 0.6 });
  fr.position.set(0, 1.5, 2.52); cab.add(fr);
  put(cab, tmesh(G.box(7, 0.15, 2), '#6a4a34', { outline: 0.8 }), 0, 0.1, 3.5);
  for (const x of [-3.3, 0, 3.3]) put(cab, tmesh(G.cyl(0.08, 0.08, 2.9, 8), '#5e4430', { outline: 0.5 }), x, 1.5, 4.4);
  put(cab, tmesh(G.box(7.4, 0.12, 2.3), '#4a3a2e', { outline: 0.8 }), 0, 2.95, 3.6, 0.15, 0, 0);
  put(cab, tmesh(G.box(0.7, 1.4, 0.7), '#8a867c', { outline: 0.6 }), 2.5, 4.6, -1);
  const rs = part(-0.9, -0.3, 0.9, 0.3, 160, (c) => { c.fillStyle = '#5e4430'; c.fillRect(-0.9, -0.3, 1.8, 0.6); c.strokeStyle = '#e8d8b0'; c.lineWidth = 0.03; c.strokeRect(-0.85, -0.25, 1.7, 0.5); txt(c, 'RANGER STATION', 0, 0, 0.17, '#f2e6c8'); }, { fog: 0.5 });
  rs.position.set(0, 2.6, 2.55); cab.add(rs);
  const avoidR = (x, z) => Math.abs(x - roadX(z)) < 8 || Math.hypot(x - (roadX(-6) + 12), z + 6) < 9;
  g.add(forest(Hr, 1100, [-260, 260, -260, 260], avoidR, 201));
  g.add(scatter(Hr, 220, [-30, 30, -80, 80], (x, z) => Math.abs(x - roadX(z)) < 5, 202));
  // telephone poles along the road + wire
  const poles = []; const wire = [];
  for (let i = 0; i < 26; i++) { const z = -240 + i * 19, x = roadX(z) - 6.2, y = Hr(x, z); poles.push(M4(x, y + 4, z, 0.16, 8, 0.16)); poles.push(M4(x, y + 7.6, z, 1.6, 0.12, 0.12)); wire.push(V(x - 0.6, y + 7.7, z)); }
  g.add(tinst(G.box(1, 1, 1), '#5e4a3a', poles, null, { outline: 0.6 }));
  const wl = new THREE.Line(new THREE.BufferGeometry().setFromPoints(wire), new THREE.LineBasicMaterial({ color: '#2a2426' })); g.add(wl);
  return { group: g, cabin: cab };
}

// ===================== FRONT YARD (1970): white farmhouse, porch, picket fence, mailbox, vegetable garden, power pole =====================
export const Hy = (x, z) => { const r = Math.hypot(x, z + 10); return Math.max(0, r - 45) * 0.12 + Math.max(0, r - 45) * 0.04 * Math.sin(x * 0.05) * 6; };
export function makeYard() {
  const g = new THREE.Group(), R = rng(33);
  g.add(terrain(Hy, 520, 120, '#7a9a54'));
  const lawn = part(-14, -12, 14, 12, 14, (c) => TEX.grass(c, -14, -12, 14, 12, { base: '#7da55a', dark: '#6a9450', light: '#9bc06e' }), { fog: 0.6 }); lawn.rotation.x = -Math.PI / 2; lawn.position.set(0, 0.02, -6); g.add(lawn);
  // house
  const h = new THREE.Group(); h.position.set(0, 0, -16); g.add(h);
  put(h, tmesh(gable(10, 3.4, 2.8, 7), '#efeae0', { outline: 1.4 }), 0, 0.3, 0);
  put(h, tmesh(G.box(10.4, 0.3, 7.4), '#b8b2a4', { outline: 1 }), 0, 0.15, 0);
  const roof = new THREE.Group(); roof.position.set(0, 3.7, 0); h.add(roof);
  for (const s of [-1, 1]) put(roof, tmesh(G.box(11, 0.16, 4.5), '#5a5f6a', { outline: 1 }), 0, 1.36, s * 1.98, s * 0.69, 0, 0);
  put(h, tmesh(G.box(0.8, 2.2, 0.8), '#a65a3f', { outline: 0.8 }), 3, 6, -1);
  const fr = part(-5, 0, 5, 3.4, 60, (c) => { c.fillStyle = '#efeae0'; c.fillRect(-5, 0, 10, 3.4); c.strokeStyle = '#d6d0c2'; c.lineWidth = 0.025; for (let y = 0.2; y < 3.4; y += 0.2) { c.beginPath(); c.moveTo(-5, y); c.lineTo(5, y); c.stroke(); } c.fillStyle = '#7a2e2e'; c.fillRect(-0.5, 0, 1, 2.2); c.fillStyle = '#f5cf5a'; c.beginPath(); c.arc(0.32, 1.05, 0.05, 0, 7); c.fill(); for (const x of [-3.6, 1.6]) { c.fillStyle = '#2f5a45'; c.fillRect(x - 0.35, 1.0, 0.28, 1.3); c.fillRect(x + 1.4 + 0.07, 1.0, 0.28, 1.3); c.fillStyle = '#f2efe6'; c.fillRect(x - 0.06, 0.96, 1.52, 1.38); c.fillStyle = '#9ab8c8'; c.fillRect(x, 1.02, 1.4, 1.26); c.fillStyle = '#f2efe6'; c.fillRect(x + 0.67, 1.02, 0.06, 1.26); c.fillRect(x, 1.62, 1.4, 0.05); } }, { fog: 0.6 });
  fr.position.set(0, 2.0, 3.52); h.add(fr);
  put(h, tmesh(G.box(10, 0.15, 2.6), '#8a7a6a', { outline: 0.8 }), 0, 0.35, 4.8);
  for (const x of [-4.8, -1.6, 1.6, 4.8]) put(h, tmesh(G.cyl(0.09, 0.09, 2.9, 8), '#f2efe6', { outline: 0.5 }), x, 1.8, 5.9);
  put(h, tmesh(G.box(10.4, 0.14, 2.8), '#5a5f6a', { outline: 0.8 }), 0, 3.3, 4.9, 0.12, 0, 0);
  put(h, tmesh(G.box(1.4, 0.4, 0.5), '#8a5a3c', { outline: 0.5 }), -3, 0.75, 5.0); // porch bench
  put(h, tmesh(G.cyl(0.25, 0.3, 0.5, 12), '#a65a3f', { outline: 0.4 }), 3.6, 0.7, 5.3); put(h, tmesh(G.sphere(0.4, 12, 8), '#c84a5a', { outline: 0.5 }), 3.6, 1.1, 5.3);
  // picket fence along the road edge with a gate gap, mailbox, path
  const pick = []; for (let x = -14; x <= 14; x += 0.32) { if (Math.abs(x) < 1.0) continue; pick.push(M4(x, 0.5, 6, 0.09, 1.0, 0.04)); }
  g.add(tinst(G.box(1, 1, 1), '#f4f0e6', pick, null, { outline: 0.35 }));
  for (const s of [-1, 1]) for (const y of [0.3, 0.75]) put(g, tmesh(G.box(13, 0.07, 0.04), '#f4f0e6', { outline: 0.2 }), s * 7.5, y, 5.96);
  const mb = new THREE.Group(); mb.position.set(2.2, 0, 7.2); g.add(mb); put(mb, tmesh(G.box(0.1, 1.1, 0.1), '#6a4a34', { outline: 0.4 }), 0, 0.55, 0); put(mb, tmesh(rbox(0.28, 0.26, 0.55, 0.1), '#8a8e94', { outline: 0.5 }), 0, 1.2, 0); put(mb, tmesh(G.box(0.03, 0.18, 0.06), '#c8322c', { outline: 0.2 }), 0.16, 1.32, -0.1);
  for (let i = 0; i < 12; i++) put(g, tmesh(G.cyl(0.35, 0.35, 0.04, 10), '#c8bca4', { outline: 0 }), 0, 0.03, 5.4 - i * 0.85, 0, 0, 0, 1, 1, 1);
  // vegetable garden: soil rows with plants; clothes line; an apple tree; a parked car by the road
  for (let r = 0; r < 5; r++) { put(g, tmesh(G.box(5, 0.16, 0.55), '#6a4a34', { outline: 0.3 }), -8.5, 0.08, -2 + r * 1.1); for (let k = 0; k < 7; k++) put(g, tmesh(G.sphere(0.22 + R() * 0.12, 9, 7), ['#5e8a45', '#7aa05a', '#4f7a3e'][k % 3], { outline: 0.4 }), -10.6 + k * 0.7, 0.32, -2 + r * 1.1); }
  for (const x of [5.5, 11.5]) put(g, tmesh(G.cyl(0.05, 0.05, 2.2, 6), '#7a5a3e', { outline: 0.3 }), x, 1.1, -3);
  g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(5.5, 2.1, -3), V(8.5, 1.9, -3), V(11.5, 2.1, -3)]), new THREE.LineBasicMaterial({ color: '#f2efe6' })));
  ['#f2efe6', '#7f97b0', '#c84a3a', '#f5cf5a'].forEach((c, i) => put(g, tmesh(G.box(0.6, 0.7, 0.02), c, { outline: 0.3 }), 6.4 + i * 1.4, 1.62, -3));
  const tree = new THREE.Group(); tree.position.set(9, 0, 2); g.add(tree); put(tree, tmesh(G.cyl(0.25, 0.4, 3, 8), '#5a4030', { outline: 0.8 }), 0, 1.5, 0); for (let i = 0; i < 5; i++) put(tree, tmesh(G.sphere(1.5 + R() * 0.6, 12, 9), i % 2 ? '#4f7a3e' : '#5e8a45', { outline: 1 }), (R() - 0.5) * 2.4, 3.8 + R() * 1.2, (R() - 0.5) * 2.4);
  for (let i = 0; i < 8; i++) put(tree, tmesh(G.sphere(0.12, 8, 6), '#c8322c', { outline: 0.3 }), (R() - 0.5) * 3, 3.0 + R() * 2, 1.2 + R() * 0.8);
  // road in front + power pole with a transformer and wires to the house
  const rd = part(-200, -3.5, 200, 3.5, 6, (c) => { c.fillStyle = '#4a4c50'; c.fillRect(-200, -3.5, 400, 7); c.fillStyle = '#f2d36a'; for (let x = -200; x < 200; x += 4) c.fillRect(x, -0.06, 2, 0.12); }, { fog: 0.6 }); rd.rotation.x = -Math.PI / 2; rd.position.set(0, 0.03, 11); g.add(rd);
  const pp = new THREE.Group(); pp.position.set(-6, 0, 8); g.add(pp);
  put(pp, tmesh(G.cyl(0.14, 0.18, 9, 8), '#5e4a3a', { outline: 0.6 }), 0, 4.5, 0); put(pp, tmesh(G.box(2.2, 0.14, 0.14), '#5e4a3a', { outline: 0.4 }), 0, 8.4, 0);
  put(pp, tmesh(G.cyl(0.32, 0.32, 0.9, 12), '#8a8e94', { outline: 0.5 }), 0.4, 7.2, 0.25);
  const wires = [[V(-1, 8.5, 8), V(-6, 8.5, 8), V(-30, 8.5, 8)], [V(-6, 8.4, 8), V(-3, 5.5, -5), V(-2, 5.4, -12.4)]]; wires.forEach((w) => g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(w), new THREE.LineBasicMaterial({ color: '#2a2426' }))));
  const car = new THREE.Group(); car.position.set(-10, 0, 9.5); g.add(car); put(car, tmesh(rbox(4.4, 0.8, 1.8, 0.2), '#6a8aa0', { outline: 0.8 }), 0, 0.7, 0); put(car, tmesh(rbox(2.4, 0.7, 1.6, 0.2), '#6a8aa0', { outline: 0.8 }), -0.2, 1.3, 0); put(car, tmesh(G.box(2.3, 0.5, 1.62), '#2f4250', { outline: 0 }), -0.2, 1.32, 0); for (const [x, z] of [[-1.4, 0.9], [1.4, 0.9], [-1.4, -0.9], [1.4, -0.9]]) put(car, tmesh(G.cyl(0.35, 0.35, 0.25, 14), '#1d1d20', { outline: 0.4 }), x, 0.35, z, Math.PI / 2, 0, 0);
  // neighbours far away, hills with forest
  for (let i = 0; i < 4; i++) { const n = new THREE.Group(); n.position.set(-60 + i * 40, Hy(-60 + i * 40, -50), -50 - (i % 2) * 20); g.add(n); put(n, tmesh(gable(8, 3, 2.4, 6), ['#e8dcc4', '#c8a88a', '#dfe6e0', '#e8c8a4'][i], { outline: 1.4 }), 0, 0, 0); put(n, tmesh(prism(8.6, 2.6, 6.6), '#5a5f6a', { outline: 1.2 }), 0, 3, 0, 0, Math.PI / 2, 0, 1, 1, 1); }
  g.add(forest(Hy, 700, [-240, 240, -240, 240], (x, z) => Math.hypot(x, z + 10) < 42 || (z > 4 && z < 18), 301));
  g.add(scatter(Hy, 60, [-30, 30, -40, 30], (x, z) => Math.hypot(x, z + 6) < 15 || (z > 4 && z < 18), 302));
  return { group: g, house: h, pole: pp };
}

// ===================== RANGER STATION INTERIOR (1972): desk, radio, maps, rainy window, hat rack, stove =====================
export function makeStation() {
  const g = new THREE.Group(), R = rng(34);
  const floor = part(-4, -4, 4, 4, 60, (c) => TEX.woodFloor(c, -4, -4, 4, 4, { tone: 'walnut', plank: 0.16 }), { fog: 0.3 }); floor.rotation.x = -Math.PI / 2; g.add(floor);
  const wallTex = (c, x0, x1) => { c.fillStyle = '#9a7450'; c.fillRect(x0, 0, x1 - x0, 3); c.strokeStyle = '#7a5838'; c.lineWidth = 0.03; for (let y = 0.22; y < 3; y += 0.22) { c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke(); } };
  const back = part(-4, 0, 4, 3, 70, (c) => {
    wallTex(c, -4, 4);
    // window (rainy forest outside) + map of the park + notice board
    c.fillStyle = '#e8e2d2'; c.fillRect(-3.3, 1.0, 2.2, 1.5); c.fillStyle = '#4a5a64'; c.fillRect(-3.2, 1.08, 2.0, 1.34); c.fillStyle = '#3a4a44'; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(-3.2 + i * 0.25, 1.08); c.lineTo(-3.08 + i * 0.25, 1.6 + (i % 3) * 0.15); c.lineTo(-2.96 + i * 0.25, 1.08); c.fill(); }
    c.strokeStyle = 'rgba(200,215,230,0.6)'; c.lineWidth = 0.008; for (let i = 0; i < 60; i++) { const x = -3.2 + R() * 2, y = 1.1 + R() * 1.3; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 0.02, y + 0.12); c.stroke(); }
    c.fillStyle = '#e8e2d2'; c.fillRect(-2.24, 1.08, 0.06, 1.34); c.fillRect(-3.2, 1.72, 2.0, 0.05);
    c.fillStyle = '#efe2c4'; c.fillRect(-0.6, 1.1, 1.9, 1.3); c.fillStyle = '#8fb06e'; c.beginPath(); c.moveTo(-0.5, 1.2); c.bezierCurveTo(0, 1.9, 0.4, 1.3, 1.2, 2.3); c.lineTo(1.2, 1.2); c.fill(); c.strokeStyle = '#c8322c'; c.lineWidth = 0.02; c.beginPath(); c.moveTo(-0.4, 2.2); c.bezierCurveTo(0.1, 1.6, 0.5, 1.9, 1.1, 1.3); c.stroke(); c.fillStyle = '#3a5a8a'; c.beginPath(); c.arc(0.4, 1.5, 0.08, 0, 7); c.fill(); txt(c, 'PARK MAP', 0.35, 2.3, 0.08, '#3a2a22');
    c.fillStyle = '#b8946a'; c.fillRect(1.7, 1.2, 1.6, 1.1); ['#f4efe6', '#f5cf5a', '#f4efe6', '#cfe0e6'].forEach((col, i) => { c.fillStyle = col; c.fillRect(1.8 + (i % 2) * 0.75, 1.3 + Math.floor(i / 2) * 0.5, 0.6, 0.42); });
  }, { fog: 0.3 });
  back.position.set(0, 1.5, -4); g.add(back);
  for (const s of [-1, 1]) { const w = part(-4, 0, 4, 3, 50, (c) => { wallTex(c, -4, 4); if (s > 0) { c.fillStyle = '#4a3020'; c.fillRect(0.5, 0, 1.1, 2.2); } else { c.fillStyle = '#e8e2d2'; c.fillRect(-1.2, 1.0, 1.6, 1.4); c.fillStyle = '#4a5a64'; c.fillRect(-1.12, 1.08, 1.44, 1.24); } }, { fog: 0.3 }); w.rotation.y = -s * Math.PI / 2; w.position.set(s * 4, 1.5, 0); g.add(w); }
  const ceil = part(-4, -4, 4, 4, 20, (c) => { c.fillStyle = '#7a5838'; c.fillRect(-4, -4, 8, 8); c.fillStyle = '#5e4430'; for (let y = -4; y < 4; y += 1.3) c.fillRect(-4, y, 8, 0.2); }, { fog: 0.3 }); ceil.rotation.x = Math.PI / 2; ceil.position.y = 3; g.add(ceil);
  // desk + chair + radio + phone + papers + lamp
  const desk = new THREE.Group(); desk.position.set(0.4, 0, -2.6); g.add(desk);
  put(desk, tmesh(rbox(2.2, 0.08, 0.9, 0.02), '#6a4a34', { outline: 0.6 }), 0, 0.78, 0);
  for (const x of [-0.95, 0.95]) put(desk, tmesh(G.box(0.25, 0.76, 0.85), '#5e4430', { outline: 0.5 }), x, 0.38, 0);
  const radio = new THREE.Group(); radio.position.set(-0.6, 0.82, -0.2); desk.add(radio);
  put(radio, tmesh(rbox(0.6, 0.32, 0.3, 0.03), '#4a5a4a', { outline: 0.5 }), 0, 0.16, 0);
  for (let i = 0; i < 3; i++) put(radio, tmesh(G.cyl(0.03, 0.03, 0.03, 10), '#e8e2d2', { outline: 0 }), -0.18 + i * 0.12, 0.12, 0.16, Math.PI / 2, 0, 0);
  put(radio, tmesh(G.box(0.2, 0.08, 0.01), '#f5cf5a', { outline: 0 }), 0.12, 0.22, 0.155);
  put(radio, tmesh(G.cyl(0.006, 0.006, 0.6, 4), '#2a2a2e', { outline: 0 }), 0.25, 0.6, 0);
  put(radio, tmesh(G.cyl(0.04, 0.05, 0.12, 10), '#2a2a2e', { outline: 0.3 }), -0.38, 0.06, 0.12);
  put(desk, tmesh(rbox(0.22, 0.08, 0.18, 0.03), '#1a1a1e', { outline: 0.3 }), 0.7, 0.86, -0.15);
  for (let i = 0; i < 4; i++) put(desk, tmesh(G.box(0.3, 0.005, 0.4), '#f4efe6', { outline: 0.2 }), 0.15 + i * 0.03, 0.825 + i * 0.006, 0.1, 0, R() * 0.4, 0);
  const lamp = new THREE.Group(); lamp.position.set(0.9, 0.82, -0.3); desk.add(lamp); put(lamp, tmesh(G.cyl(0.08, 0.1, 0.03, 12), '#2f5a45', { outline: 0.3 }), 0, 0.015, 0); put(lamp, tmesh(G.cyl(0.012, 0.012, 0.4, 6), '#c9a24a', { outline: 0 }), 0, 0.2, 0); put(lamp, tmesh(G.cyl(0.06, 0.14, 0.12, 14), '#2f5a45', { outline: 0.3 }), 0, 0.42, 0); const lb = new THREE.Mesh(G.sphere(0.05, 10, 8), glow('#fff0c0')); lb.position.set(0, 0.37, 0); lamp.add(lb);
  const chair = new THREE.Group(); chair.position.set(0.3, 0, -1.6); g.add(chair);
  put(chair, tmesh(rbox(0.5, 0.06, 0.48, 0.02), '#6a4a34', { outline: 0.4 }), 0, 0.46, 0); put(chair, tmesh(rbox(0.5, 0.5, 0.05, 0.02), '#6a4a34', { outline: 0.4 }), 0, 0.75, 0.24); for (const [x, z] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) put(chair, tmesh(G.cyl(0.02, 0.02, 0.46, 6), '#4a3020', { outline: 0 }), x, 0.23, z);
  // hat rack + coat, filing cabinet, wood stove with pipe, shelf with binoculars + jars, a fire extinguisher, rug
  const rack = new THREE.Group(); rack.position.set(-3.2, 0, -1.2); g.add(rack); put(rack, tmesh(G.cyl(0.03, 0.04, 1.8, 8), '#5e4430', { outline: 0.4 }), 0, 0.9, 0); put(rack, tmesh(G.cyl(0.25, 0.25, 0.04, 12), '#5e4430', { outline: 0.3 }), 0, 0.02, 0); for (let i = 0; i < 4; i++) put(rack, tmesh(G.cyl(0.012, 0.012, 0.2, 4), '#5e4430', { outline: 0 }), Math.cos(i * 1.57) * 0.08, 1.72, Math.sin(i * 1.57) * 0.08, Math.sin(i * 1.57) * 0.8, 0, -Math.cos(i * 1.57) * 0.8);
  const hat = new THREE.Group(); hat.position.set(0.08, 1.82, 0); hat.rotation.z = -0.3; rack.add(hat); put(hat, tmesh(G.cyl(0.29, 0.29, 0.014, 32), '#8a6a44', { outline: 0.6 }), 0, 0, 0); put(hat, tmesh(G.cyl(0.08, 0.2, 0.17, 4), '#8a6a44', { outline: 0.6 }), 0, 0.09, 0, 0, Math.PI / 4, 0);
  put(rack, tmesh(G.capsule(0.18, 0.6), '#5a6a4a', { outline: 0.6 }), -0.12, 1.25, 0.05, 0, 0, 0.1);
  put(g, tmesh(rbox(0.6, 1.3, 0.6, 0.03), '#7f8a8f', { outline: 0.6 }), 3.3, 0.65, -3.5); for (let i = 0; i < 3; i++) put(g, tmesh(G.box(0.2, 0.03, 0.02), '#c9c6bc', { outline: 0 }), 3.3, 0.3 + i * 0.4, -3.19);
  const stv = new THREE.Group(); stv.position.set(3.1, 0, 0.8); g.add(stv); put(stv, tmesh(rbox(0.7, 0.7, 0.6, 0.05), '#2a2a2e', { outline: 0.6 }), 0, 0.45, 0); put(stv, tmesh(G.cyl(0.08, 0.08, 2.2, 10), '#2a2a2e', { outline: 0.4 }), 0, 1.9, 0); const ember = new THREE.Mesh(G.box(0.3, 0.12, 0.01), glow('#ff8a3a')); ember.position.set(-0.36, 0.42, 0); ember.rotation.y = -Math.PI / 2; stv.add(ember);
  put(g, tmesh(G.box(1.6, 0.05, 0.3), '#6a4a34', { outline: 0.4 }), -2.2, 2.0, -3.84);
  ['#3a6a4a', '#7a4a2a', '#c9a24a', '#3a5a8a'].forEach((c, i) => put(g, tmesh(G.cyl(0.07, 0.07, 0.2, 10), c, { outline: 0.3 }), -2.8 + i * 0.35, 2.13, -3.84));
  put(g, tmesh(G.cyl(0.08, 0.08, 0.45, 10), '#c8322c', { outline: 0.4 }), 3.7, 0.25, 2.5);
  const rug = part(-1.2, -0.8, 1.2, 0.8, 50, (c) => TEX.rug(c, -1.2, -0.8, 1.2, 0.8, { base: '#7a3a2a', border: '#c9a24a', ink: '#2f4a3a' }), { fog: 0.3 }); rug.rotation.x = -Math.PI / 2; rug.position.set(0.3, 0.01, -0.8); g.add(rug);
  const lightWin = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 1.34), glow('#dfe8ff', 0, true)); lightWin.position.set(-2.2, 1.75, -3.98); g.add(lightWin);
  return { group: g, desk, chair, hat, lightWin };
}

// ===================== CAMPGROUND TRAIL (1976): tents, picnic tables, fire rings, a car, trail into the forest =====================
export const Hc = (x, z) => { const r = Math.hypot(x, z); return Math.max(0, r - 28) * 0.18 + 1.2 * Math.sin(x * 0.07) * Math.cos(z * 0.06) * Math.min(1, r / 30); };
export function makeCamp() {
  const g = new THREE.Group(), R = rng(35);
  g.add(terrain(Hc, 520, 130, '#6a8a4e'));
  const trail = []; for (let i = 0; i < 50; i++) { const z = 30 - i * 2, x = 3 * Math.sin(i * 0.2); trail.push([x, z]); put(g, tmesh(G.cyl(0.9, 0.9, 0.05, 10), '#a8946a', { outline: 0 }), x, Hc(x, z) + 0.03, z, 0, 0, 0, 1, 1, 1.4); }
  const tentC = ['#d86a3a', '#3a6a8a', '#f5cf5a', '#5a8a4a', '#c8322c', '#7a5a9a'];
  const spots = [[-9, 6, 0.4], [-12, -6, -0.3], [9, -4, 2.6], [12, 9, 3.4], [-7, -18, 0.2], [10, -20, 2.9]];
  spots.forEach(([x, z, ry], i) => {
    const s = new THREE.Group(); s.position.set(x, Hc(x, z), z); s.rotation.y = ry; g.add(s);
    put(s, tmesh(prism(2.4, 1.6, 2.6), tentC[i], { outline: 0.8 }), 0, 0, 0);
    put(s, tmesh(G.box(0.7, 1.1, 0.02), '#2a2426', { outline: 0 }), 0, 0.4, 1.31);
    const tb = new THREE.Group(); tb.position.set(3, 0, 1); s.add(tb); put(tb, tmesh(G.box(1.8, 0.06, 0.8), '#8a6a4a', { outline: 0.4 }), 0, 0.75, 0); for (const z2 of [-0.65, 0.65]) put(tb, tmesh(G.box(1.8, 0.05, 0.3), '#8a6a4a', { outline: 0.3 }), 0, 0.45, z2); for (const x2 of [-0.7, 0.7]) put(tb, tmesh(G.box(0.06, 0.8, 1.6), '#7a5a3e', { outline: 0 }), x2, 0.38, 0, 0, 0, 0);
    if (i % 2 === 0) put(tb, tmesh(G.cyl(0.1, 0.1, 0.25, 12), '#c8322c', { outline: 0.3 }), 0.4, 0.9, 0.1);
    const fr = new THREE.Group(); fr.position.set(1.5, 0, 3); s.add(fr); for (let k = 0; k < 8; k++) put(fr, tmesh(G.sphere(0.16, 7, 5), '#7a7670', { outline: 0.3 }), Math.cos(k * 0.785) * 0.55, 0.08, Math.sin(k * 0.785) * 0.55); put(fr, tmesh(G.cyl(0.07, 0.07, 0.8, 6), '#5a4030', { outline: 0.3 }), 0, 0.12, 0, 0, 0.5, Math.PI / 2); put(fr, tmesh(G.cyl(0.07, 0.07, 0.8, 6), '#5a4030', { outline: 0.3 }), 0, 0.15, 0, 0, -0.6, Math.PI / 2);
  });
  const car = new THREE.Group(); car.position.set(-15, Hc(-15, 2), 2); car.rotation.y = 1.2; g.add(car); put(car, tmesh(rbox(4.6, 0.9, 1.9, 0.2), '#c8a85a', { outline: 0.8 }), 0, 0.75, 0); put(car, tmesh(rbox(2.8, 0.75, 1.7, 0.2), '#c8a85a', { outline: 0.8 }), -0.4, 1.45, 0); put(car, tmesh(G.box(2.7, 0.5, 1.72), '#2f4250', { outline: 0 }), -0.4, 1.45, 0); put(car, tmesh(G.box(2.2, 0.3, 1.4), '#5a6a8a', { outline: 0.5 }), -0.4, 1.95, 0); for (const [x, z] of [[-1.5, 0.95], [1.5, 0.95], [-1.5, -0.95], [1.5, -0.95]]) put(car, tmesh(G.cyl(0.36, 0.36, 0.25, 14), '#1d1d20', { outline: 0.4 }), x, 0.36, z, Math.PI / 2, 0, 0);
  const sp = new THREE.Group(); sp.position.set(4, Hc(4, 22), 22); g.add(sp); put(sp, tmesh(G.box(0.12, 1.7, 0.12), '#6a4a34', { outline: 0.5 }), 0, 0.85, 0);
  const sign = part(-0.7, -0.22, 0.7, 0.22, 200, (c) => { c.fillStyle = '#6a4a34'; c.fillRect(-0.7, -0.22, 1.4, 0.44); txt(c, 'CAMPGROUND', 0, 0, 0.15, '#f2e6c8'); }, { fog: 0.5 }); sign.position.set(0, 1.5, 0.07); sp.add(sign);
  const campers = [];
  for (let i = 0; i < 6; i++) { const e = makeExtra(4100 + i, { coat: ['#c8322c', '#3a6a8a', '#f5cf5a', '#5a8a4a', '#e8e2d2', '#7a5a9a'][i], hair: ['#3a2219', '#6a4a2a', '#2a2426'][i % 3] }); const [x, z] = spots[i]; e.position.set(x + 2.6, Hc(x, z), z + 2.2); e.rotation.y = R() * 6; g.add(e); campers.push(e); }
  g.add(forest(Hc, 900, [-240, 240, -240, 240], (x, z) => Math.hypot(x, z) < 24 || trail.some(([a, b]) => Math.hypot(x - a, z - b) < 3), 401));
  g.add(scatter(Hc, 160, [-30, 30, -40, 40], (x, z) => trail.some(([a, b]) => Math.hypot(x - a, z - b) < 1.6) || spots.some(([a, b]) => Math.hypot(x - a, z - b) < 4.5), 402));
  return { group: g, campers, trail };
}

// ===================== MOUNTAIN LAKE (1977): calm water, rocky shore, reeds, a dock, forest all round =====================
export const Hl = (x, z) => { const d = Math.hypot(x / 70, (z + 45) / 45); return d < 1 ? Math.max(-2.5, (d - 1) * 25) : Math.min((d - 1) * 30, 3 + (d - 1) * 14) + 0.6 * Math.sin(x * 0.2) * Math.cos(z * 0.17) * Math.min(1, (d - 1) * 4); };
export function makeLake() {
  const g = new THREE.Group(), R = rng(36);
  g.add(terrain(Hl, 520, 260, '#6a8a4e'));
  const water = makeOcean(600, 60); water.userData.u.uAmp.value = 0.06; water.position.set(0, -0.15, -45); g.add(water);
  water.userData.preset = () => { const u = water.userData.u; u.uDeep.value.set('#2a4a52'); u.uShallow.value.set('#3e6a6e'); u.uHi.value.set('#9cc0c4'); u.uFoam.value.set('#e8f2f0'); };
  // shore rocks, reeds, lily pads, a small dock, a tackle box, a canoe pulled up on the shore
  for (let i = 0; i < 40; i++) { const a = R() * Math.PI * 2, x = Math.cos(a) * 70 * (1.0 + R() * 0.05), z = -45 + Math.sin(a) * 45 * (1.0 + R() * 0.05); if (Math.abs(x) < 16 && z > -8) continue; put(g, tmesh(G.sphere(1, 8, 6), '#8a8a84', { outline: 0.7 }), x, Hl(x, z) - 0.1, z, R(), R() * 6, R(), 0.8 + R() * 1.4, 0.4 + R() * 0.5, 0.8 + R()); }
  const reeds = []; for (let i = 0; i < 260; i++) { const a = R() * Math.PI * 2, x = Math.cos(a) * 70 * (0.94 + R() * 0.08), z = -45 + Math.sin(a) * 45 * (0.94 + R() * 0.08); if (Math.hypot(x, z) < 2.5) continue; const h = 0.8 + R() * 0.9; reeds.push(M4(x, Math.max(-0.15, Hl(x, z)) + h / 2, z, 0.03, h, 0.03, 0, (R() - 0.5) * 0.3, (R() - 0.5) * 0.3)); }
  g.add(tinst(G.cyl(1, 1, 1, 4), '#7a8a4a', reeds, null, { outline: 0 }));
  const lily = []; for (let i = 0; i < 40; i++) lily.push(M4(-12 + R() * 9, -0.08, -6 - R() * 8, 0.35 + R() * 0.2, 0.02, 0.35 + R() * 0.2, R() * 6)); g.add(tinst(G.cyl(1, 1, 1, 10), '#5a8a4a', lily, null, { outline: 0.3 }));
  const dock = new THREE.Group(); dock.position.set(9, 0, -1); g.add(dock); put(dock, tmesh(G.box(2, 0.12, 8), '#8a6a4a', { outline: 0.6 }), 0, 0.35, -3.5); for (let k = 0; k < 4; k++) for (const s of [-1, 1]) put(dock, tmesh(G.cyl(0.1, 0.1, 1.6, 6), '#6a4a34', { outline: 0.3 }), s * 0.9, -0.3, -k * 2.4);
  const canoe = new THREE.Group(); canoe.position.set(-5, Hl(-5, 1.5) + 0.2, 1.5); canoe.rotation.set(0, 0.9, 0.08); g.add(canoe); put(canoe, tmesh(new THREE.SphereGeometry(1, 20, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), '#c8322c', { outline: 0.6, side: THREE.DoubleSide }), 0, 0.3, 0, 0, 0, 0, 0.45, 0.35, 2.4);
  put(g, tmesh(rbox(0.5, 0.25, 0.3, 0.04), '#3a6a4a', { outline: 0.4 }), 1.4, Hl(1.4, 3.4) + 0.12, 3.4, 0, 0.4, 0);
  put(g, tmesh(G.cyl(0.25, 0.25, 0.4, 12), '#8a8e94', { outline: 0.3 }), -1.3, Hl(-1.3, 3.6) + 0.2, 3.6); // bait bucket
  const fishers = []; for (let i = 0; i < 2; i++) { const e = makeExtra(4300 + i, { coat: ['#7a4a2a', '#3a5a8a'][i], hat: '#6a5a44' }); e.position.set(i ? 26 : -24, Hl(i ? 26 : -24, i ? 4 : 3), i ? 4 : 3); e.rotation.y = Math.PI + (i ? -0.4 : 0.3); g.add(e); fishers.push(e); }
  g.add(forest(Hl, 1000, [-260, 260, -260, 260], (x, z) => Math.hypot(x / 70, (z + 45) / 45) < 1.12 || Math.hypot(x, z) < 8, 501));
  g.add(scatter(Hl, 120, [-30, 30, -6, 20], (x, z) => Math.hypot(x / 70, (z + 45) / 45) < 1.02 || Math.hypot(x, z) < 1.5, 502));
  return { group: g, water, fishers };
}

// ===================== MUSEUM HALL: two burned ranger hats in glass cases, a WORLD RECORD certificate (generic, no logo) =====================
export function burnedHat(col = '#8a6a44', seed = 1) {
  const R = rng(seed), h = new THREE.Group();
  put(h, tmesh(G.cyl(0.29, 0.29, 0.014, 32), col, { outline: 0.6 }), 0, 0, 0);
  put(h, tmesh(G.cyl(0.08, 0.2, 0.17, 4), col, { outline: 0.6 }), 0, 0.09, 0, 0, Math.PI / 4, 0);
  put(h, tmesh(G.cyl(0.198, 0.202, 0.03, 4), '#5e3a24', { outline: 0.2 }), 0, 0.02, 0, 0, Math.PI / 4, 0);
  for (let i = 0; i < 6; i++) { const a = R() * 6.28, r = 0.12 + R() * 0.14; put(h, tmesh(G.cyl(0.03 + R() * 0.04, 0.03 + R() * 0.04, 0.02, 10), '#2a1a12', { outline: 0 }), Math.cos(a) * r, 0.006, Math.sin(a) * r, 0, 0, 0, 1, 1, 0.6 + R()); }
  put(h, tmesh(G.cyl(0.05, 0.05, 0.02, 10), '#2a1a12', { outline: 0 }), 0.06, 0.14, 0.08, 0.5, 0, 0);
  return h;
}
export function makeMuseum() {
  const g = new THREE.Group(), R = rng(37);
  const floor = part(-7, -8, 7, 8, 40, (c) => TEX.checkerTiles(c, -7, -8, 7, 8, { a: '#e9e2d0', b: '#5a4a3e', size: 0.6, diagonal: true }), { fog: 0.3 }); floor.rotation.x = -Math.PI / 2; g.add(floor);
  const wall = (c, x0, x1) => { c.fillStyle = '#2f4a5a'; c.fillRect(x0, 0, x1 - x0, 4.5); c.fillStyle = '#26404e'; c.fillRect(x0, 0, x1 - x0, 1.0); c.fillStyle = '#c9a24a'; c.fillRect(x0, 1.0, x1 - x0, 0.04); };
  const back = part(-7, 0, 7, 4.5, 60, (c) => {
    wall(c, -7, 7);
    // the certificate (centre): generic record certificate, gold border, no logo
    c.fillStyle = '#5e4430'; c.fillRect(-1.25, 1.45, 2.5, 1.85); c.fillStyle = '#f6efdc'; c.fillRect(-1.12, 1.58, 2.24, 1.59);
    c.strokeStyle = '#c9a24a'; c.lineWidth = 0.035; c.strokeRect(-1.04, 1.66, 2.08, 1.43);
    txt(c, 'WORLD RECORD', 0, 2.88, 0.2, '#2a2426'); txt(c, 'MOST LIGHTNING STRIKES', 0, 2.6, 0.09, '#5e4430', '700 100px Poppins'); txt(c, 'SURVIVED', 0, 2.47, 0.09, '#5e4430', '700 100px Poppins');
    txt(c, 'ROY C. SULLIVAN', 0, 2.22, 0.14, '#2a2426'); txt(c, '7', 0, 1.92, 0.3, '#c8322c');
    c.fillStyle = '#c9a24a'; c.beginPath(); c.arc(0.78, 1.86, 0.13, 0, 7); c.fill(); c.fillStyle = '#c8322c'; c.fillRect(0.72, 1.6, 0.05, 0.16); c.fillRect(0.8, 1.6, 0.05, 0.16);
    // other frames: lightning photo, newspaper, a mountain painting
    for (const [x, kind] of [[-4.6, 0], [-2.8, 1], [2.8, 2], [4.6, 0]]) { c.fillStyle = '#c9a24a'; c.fillRect(x - 0.6, 1.7, 1.2, 1.3); c.fillStyle = kind === 1 ? '#f2efe6' : kind === 2 ? '#8aa0b8' : '#1f2a3a'; c.fillRect(x - 0.52, 1.78, 1.04, 1.14);
      if (kind === 0) { c.strokeStyle = '#e8f0ff'; c.lineWidth = 0.025; c.beginPath(); c.moveTo(x - 0.1, 2.9); c.lineTo(x + 0.05, 2.5); c.lineTo(x - 0.08, 2.4); c.lineTo(x + 0.12, 1.85); c.stroke(); }
      if (kind === 1) { c.fillStyle = '#2a2426'; c.fillRect(x - 0.45, 2.7, 0.9, 0.12); for (let k = 0; k < 7; k++) c.fillRect(x - 0.45, 2.55 - k * 0.1, 0.9 * (k % 3 === 2 ? 0.6 : 1), 0.03); }
      if (kind === 2) { c.fillStyle = '#4f6a7a'; c.beginPath(); c.moveTo(x - 0.52, 1.78); c.lineTo(x - 0.2, 2.3); c.lineTo(x + 0.1, 2.05); c.lineTo(x + 0.52, 2.45); c.lineTo(x + 0.52, 1.78); c.fill(); c.fillStyle = '#3a5a4a'; c.fillRect(x - 0.52, 1.78, 1.04, 0.2); } }
    txt(c, 'HALL OF RECORDS', 0, 3.85, 0.26, '#e8d8b0');
  }, { fog: 0.3 });
  back.position.set(0, 2.25, -6); g.add(back);
  for (const s of [-1, 1]) { const w = part(-8, 0, 8, 4.5, 30, (c) => { wall(c, -8, 8); for (let x = -6; x < 8; x += 3.2) { c.fillStyle = '#c9a24a'; c.fillRect(x - 0.7, 1.6, 1.4, 1.4); c.fillStyle = ['#6a8aa0', '#a8784a', '#5a7a5a', '#8a5a6a'][Math.abs(Math.round(x)) % 4]; c.fillRect(x - 0.62, 1.68, 1.24, 1.24); } }, { fog: 0.3 }); w.rotation.y = -s * Math.PI / 2; w.position.set(s * 7, 2.25, 0); g.add(w); }
  const ceil = part(-7, -8, 7, 8, 10, (c) => { c.fillStyle = '#1e2a34'; c.fillRect(-7, -8, 14, 16); }, { fog: 0.3 }); ceil.rotation.x = Math.PI / 2; ceil.position.y = 4.5; g.add(ceil);
  // two glass cases on plinths with the burned hats, little labels, brass rope barriers, spotlights
  const cases = [], hats = [];
  [-1.6, 1.6].forEach((x, i) => {
    const c = new THREE.Group(); c.position.set(x, 0, -3.6); g.add(c);
    put(c, tmesh(rbox(1.0, 1.0, 1.0, 0.03), '#e8e2d2', { outline: 0.8 }), 0, 0.5, 0);
    put(c, tmesh(G.box(0.9, 0.04, 0.9), '#2a1e18', { outline: 0 }), 0, 1.02, 0);
    const glass = new THREE.Mesh(G.box(0.92, 0.8, 0.92), new THREE.MeshBasicMaterial({ color: '#cfe6f0', transparent: true, opacity: 0.16, depthWrite: false })); glass.position.y = 1.44; c.add(glass);
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(G.box(0.92, 0.8, 0.92)), new THREE.LineBasicMaterial({ color: '#e8f4f8' })); edges.position.y = 1.44; c.add(edges);
    const st = put(c, tmesh(G.cyl(0.03, 0.06, 0.2, 10), '#c9a24a', { outline: 0.3 }), 0, 1.14, 0);
    const h = burnedHat(i ? '#7a5a3a' : '#8a6a44', 20 + i); h.position.set(0, 1.26, 0); h.rotation.set(0.12, i ? -0.5 : 0.6, 0); c.add(h); hats.push(h);
    const lab = part(-0.3, -0.1, 0.3, 0.1, 300, (cc) => { cc.fillStyle = '#f6efdc'; cc.fillRect(-0.3, -0.1, 0.6, 0.2); txt(cc, i ? 'HAT, 1973' : 'HAT, 1972', 0, 0.02, 0.07, '#2a2426'); txt(cc, 'BURNED BY LIGHTNING', 0, -0.055, 0.035, '#5e4430', '700 100px Poppins'); }, { fog: 0.2 });
    lab.position.set(0, 0.75, 0.505); c.add(lab); cases.push(c);
  });
  for (const x of [-3.2, 0, 3.2]) { put(g, tmesh(G.cyl(0.04, 0.06, 0.95, 10), '#c9a24a', { outline: 0.3 }), x, 0.47, -2.2); put(g, tmesh(G.sphere(0.06, 10, 8), '#c9a24a', { outline: 0.2 }), x, 0.97, -2.2); }
  for (const s of [-1, 1]) put(g, tmesh(new THREE.TorusGeometry(1.6, 0.025, 6, 20, Math.PI), '#8a2a2a', { outline: 0 }), s * 1.6, 0.92, -2.2, Math.PI, 0, 0, 1, 0.12, 1);
  for (const x of [-1.6, 1.6, 0]) { const sp = new THREE.Mesh(G.cyl(0.02, 1.2, 4.2, 20, 1, true), glow('#fff4d8', 0.06, true)); sp.position.set(x, 2.4, x === 0 ? -5.7 : -3.6); g.add(sp); put(g, tmesh(G.cyl(0.1, 0.14, 0.25, 12), '#1a1a1e', { outline: 0.3 }), x, 4.4, x === 0 ? -5.5 : -3.6); }
  const visitors = []; for (let i = 0; i < 5; i++) { const e = makeExtra(4500 + i, { coat: ['#7a4a2a', '#3a5a8a', '#c8a85a', '#5a6a4a', '#8a3a4a'][i], hair: ['#3a2219', '#6a4a2a', '#2a2426', '#c9a24a', '#5a3424'][i] }); e.position.set([-5, 4.6, -3.8, 5.6, 0.2][i], 0, [1.5, 0.5, 3.5, 3, 5][i]); e.rotation.y = [Math.PI - 0.5, Math.PI + 0.6, Math.PI, Math.PI + 0.3, Math.PI][i]; g.add(e); visitors.push(e); }
  put(g, tmesh(rbox(2.4, 0.45, 0.7, 0.05), '#5e4430', { outline: 0.6 }), 0, 0.23, 3.4);
  return { group: g, cases, hats, visitors };
}
