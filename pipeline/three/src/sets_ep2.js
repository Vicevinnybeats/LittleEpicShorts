// 3D toon sets for Day 2 (Vesna Vulovic, 1972). Owner rule (2026-12-13): no empty backgrounds, so every set is
// dressed in depth: foreground props, mid-ground furniture and people, background buildings / trees / mountains.
// Everything is drawn in code. No faces in clouds or skies.
import * as THREE from 'three';
import { rng, canvas, line } from './draw.js';
import { part, texFrom, layerMaterial, SCENE_U } from './layer.js';
import { tmesh, G, rbox } from './toon.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
function put(parent, obj, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
  obj.position.set(x, y, z); obj.rotation.set(rx, ry, rz); obj.scale.set(sx, sy, sz); parent.add(obj); return obj;
}
const glow = (col, op = 1) => new THREE.MeshBasicMaterial({ color: col, transparent: op < 1, opacity: op, depthWrite: op >= 1 });
function txt(c, s, x, y, size, color = '#1a1720', font = '900 100px Poppins', align = 'center') {
  c.save(); c.translate(x, y); c.scale(size / 100, -size / 100);
  c.font = font; c.fillStyle = color; c.textAlign = align; c.textBaseline = 'middle'; c.fillText(s, 0, 0); c.restore();
}
// triangular prism (gable roof / house end) along z
function prism(w, h, d) {
  const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return g;
}
function gable(w, wallH, h, d) { // house shape: rectangle + triangle, extruded
  const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, wallH); s.lineTo(0, wallH + h); s.lineTo(-w / 2, wallH); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return g;
}

// ---------- sky dome with per-preset colours ----------
export function makeSky2() {
  const u = { uFlash: SCENE_U.uFlash, uLow: { value: new THREE.Color('#f4dcae') }, uMid: { value: new THREE.Color('#8cc4c4') }, uTop: { value: new THREE.Color('#3f8197') }, uSun: { value: V(0.3, 0.25, -1).normalize() }, uSunAmt: { value: 1 } };
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, uniforms: u,
    vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); gl_Position.z = gl_Position.w; }`,
    fragmentShader: `uniform float uFlash, uSunAmt; uniform vec3 uSun, uLow, uMid, uTop; varying vec3 vDir;
      void main(){
        float y = vDir.y;
        vec3 c = mix(uLow, uMid, smoothstep(-0.05, 0.22, y));
        c = mix(c, uTop, smoothstep(0.22, 0.95, y));
        float s = max(dot(vDir, uSun), 0.0);
        c += vec3(1.0,0.88,0.65) * (pow(s, 80.0) * 0.9 + pow(s, 6.0) * 0.16) * uSunAmt;
        c = mix(c, vec3(1.0,0.99,0.96), uFlash);
        gl_FragColor = vec4(c, 1.0);
      }`,
  });
  const m = new THREE.Mesh(new THREE.SphereGeometry(1500, 32, 16), mat); m.renderOrder = -10;
  m.userData.u = u; return m;
}

// ---------- falling snow (soft flakes that become bokeh out of focus) ----------
export function makeSnow(n, center, spread, seed, size = 0.025) {
  const g = new THREE.Group(), r = rng(seed);
  const [c, cg] = canvas(64, 64);
  const gr = cg.createRadialGradient(32, 32, 2, 32, 32, 30); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.6, 'rgba(255,255,255,0.8)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  cg.fillStyle = gr; cg.fillRect(0, 0, 64, 64);
  const mat = layerMaterial(texFrom(c), { fog: 0, opacity: 0.95, flash: 0 });
  const geo = new THREE.PlaneGeometry(size, size);
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(geo, mat);
    m.userData.b = V(center.x + (r() - 0.5) * spread.x, r() * spread.y, center.z + (r() - 0.5) * spread.z);
    m.userData.ph = r() * 10; m.userData.v = 0.35 + r() * 0.4; g.add(m);
  }
  g.userData.update = (t, cam) => g.children.forEach((m) => {
    const b = m.userData.b;
    const y = ((b.y - t * m.userData.v) % spread.y + spread.y) % spread.y;
    m.position.set(b.x + Math.sin(t * 0.7 + m.userData.ph) * 0.15, center.y - spread.y / 2 + y, b.z + Math.cos(t * 0.5 + m.userData.ph) * 0.1);
    m.quaternion.copy(cam.quaternion);
  });
  return g;
}

// ---------- background people: simple toon figures (no faces needed at distance) ----------
const SKIN = '#f2a98a';
export function makeExtra(seed, { coat, trousers = '#3a4752', hair = '#2a2426', hat = null, vest = null } = {}) {
  const r = rng(seed);
  const cols = ['#b8533a', '#2f6267', '#6b5a4a', '#7c5a48', '#56606b', '#a8873c', '#5a4a6a', '#3d5a45'];
  const c = coat || cols[Math.floor(r() * cols.length)];
  const g = new THREE.Group();
  const legs = [];
  for (const s of [-1, 1]) { const hp = new THREE.Group(); hp.position.set(s * 0.09, 0.82, 0); g.add(hp); put(hp, tmesh(G.capsule(0.065, 0.62), trousers, { outline: 0.8 }), 0, -0.4, 0); put(hp, tmesh(G.sphere(0.07, 12, 8), '#2a1f1c', { outline: 0.5 }), 0, -0.8, 0.04, 0, 0, 0, 0.85, 0.55, 1.4); legs.push(hp); }
  put(g, tmesh(G.capsule(0.17, 0.42), c, { outline: 1 }), 0, 1.15, 0, 0, 0, 0, 1.1, 1, 0.78);
  if (vest) put(g, tmesh(G.capsule(0.175, 0.3), vest, { outline: 0.8 }), 0, 1.2, 0, 0, 0, 0, 1.12, 1, 0.8);
  const arms = [];
  for (const s of [-1, 1]) { const sh = new THREE.Group(); sh.position.set(s * 0.22, 1.42, 0); g.add(sh); put(sh, tmesh(G.capsule(0.05, 0.42), c, { outline: 0.7 }), 0, -0.26, 0); put(sh, tmesh(G.sphere(0.05, 10, 8), SKIN, { outline: 0.5 }), 0, -0.53, 0); sh.rotation.z = s * 0.1; arms.push(sh); }
  const head = new THREE.Group(); head.position.set(0, 1.72, 0); g.add(head);
  put(head, tmesh(G.sphere(0.15, 20, 14), SKIN, { outline: 1 }), 0, 0, 0);
  put(head, tmesh(G.sphere(0.155, 20, 12, ), hair, { outline: 0.9 }), 0, 0.03, -0.03, 0, 0, 0, 1.02, 0.92, 1.0);
  for (const s of [-1, 1]) put(head, tmesh(G.sphere(0.018, 8, 6), '#1a1720', { outline: 0 }), s * 0.05, 0.01, 0.14);
  if (hat) { put(head, tmesh(G.cyl(0.13, 0.15, 0.12), hat, { outline: 0.8 }), 0, 0.15, 0); put(head, tmesh(G.cyl(0.22, 0.22, 0.02), hat, { outline: 0.8 }), 0, 0.1, 0); }
  g.userData.walk = (ph, amt = 1) => {
    legs.forEach((L, i) => (L.rotation.x = Math.sin(ph + i * Math.PI) * 0.45 * amt));
    arms.forEach((A, i) => (A.rotation.x = -Math.sin(ph + i * Math.PI) * 0.35 * amt));
  };
  g.userData.sit = () => { legs.forEach((L) => (L.rotation.x = -1.5)); g.position.y -= 0.36; };
  g.userData.head = head; g.userData.arms = arms;
  return g;
}

// ---------- pine tree with snow ----------
export function pine(seed, h = 6, snow = true, ol = 2) {
  const r = rng(seed), g = new THREE.Group();
  put(g, tmesh(G.cyl(0.12 * h / 6, 0.18 * h / 6, h * 0.25, 8), '#4a3328', { outline: ol }), 0, h * 0.12, 0);
  const n = 4;
  for (let i = 0; i < n; i++) {
    const k = i / n, rad = (1 - k * 0.75) * h * 0.26, ht = h * 0.32;
    const y = h * 0.18 + k * h * 0.62;
    put(g, tmesh(G.cyl(0, rad, ht, 10), i % 2 ? '#2f5a45' : '#3d6b4f', { outline: ol }), 0, y + ht / 2, 0, 0, r() * 3, 0);
    if (snow) put(g, tmesh(G.cyl(0, rad * 0.8, ht * 0.45, 10), '#f4f6f8', { outline: 0 }), 0, y + ht * 0.78, 0, 0, r() * 3, 0);
  }
  return g;
}

// ---------- the DC-9: T-tail, two engines at the back, low swept wings. Real size (metres), nose toward -z.
// front + tail are separate groups so the plane can break apart.
export function makeDC9({ ol = 2, fog = 0.3, broken = false } = {}) {
  const WHITE = '#f1ede4', BLUE = '#2c4a7a', RED = '#c23a2c', GREY = '#a9b3b8', DARK = '#3a4048';
  const g = new THREE.Group();
  const front = new THREE.Group(), tail = new THREE.Group(); g.add(front); g.add(tail);
  const R = 1.65, split = 6; // split point (z) between the cabin and the tail section
  const o = { outline: ol, fog };
  // fuselage front (from nose z=-16 to split z=6)
  const fl = 16 + split;
  put(front, tmesh(G.cyl(R, R, fl, 28), WHITE, { ...o, spec: 0.3 }), 0, 0, -16 + fl / 2, Math.PI / 2);
  put(front, tmesh(G.sphere(R, 28, 18), WHITE, { ...o, spec: 0.3 }), 0, 0, -16, 0, 0, 0, 1, 1, 1.9);
  put(front, tmesh(G.sphere(R * 0.55, 18, 10), DARK, { outline: 0, fog }), 0, 0.55, -18.4, 0.5, 0, 0, 1.1, 0.5, 0.9); // cockpit glass
  // cheatline + windows
  put(front, tmesh(G.cyl(R + 0.02, R + 0.02, fl, 28, 1, true), BLUE, { outline: 0, fog }), 0, -0.05, -16 + fl / 2, Math.PI / 2, 0, 0, 1, 1, 0.12);
  for (let z = -13; z < split - 0.4; z += 0.9) for (const s of [-1, 1]) put(front, tmesh(G.sphere(0.16, 10, 8), DARK, { outline: 0, fog }), s * (R - 0.04), 0.42, z, 0, 0, 0, 0.3, 1.2, 0.85);
  // wings (low, swept)
  for (const s of [-1, 1]) {
    const w = tmesh(G.box(13, 0.32, 3.6), WHITE, o); put(front, w, s * 7.4, -1.1, 0.5, 0, s * -0.42, s * 0.06);
    put(front, tmesh(G.box(13, 0.34, 0.6), GREY, { outline: 0, fog }), s * 7.4, -1.1, 0.5 + 1.6, 0, s * -0.42, s * 0.06);
  }
  // door outline (front left)
  put(front, tmesh(rbox(0.05, 1.8, 0.9, 0.02), GREY, { outline: 0.4, fog }), -R + 0.01, 0.3, -12.5);
  // tail section (split z=6 to 15)
  const tl = 9;
  put(tail, tmesh(G.cyl(R, R * 0.55, tl, 28), WHITE, { ...o, spec: 0.3 }), 0, 0.2, split + tl / 2, Math.PI / 2);
  put(tail, tmesh(G.cyl(R + 0.02, R * 0.55 + 0.02, tl, 28, 1, true), BLUE, { outline: 0, fog }), 0, 0.15, split + tl / 2, Math.PI / 2, 0, 0, 1, 1, 0.1);
  for (let z = split + 0.4; z < 10.5; z += 0.9) for (const s of [-1, 1]) put(tail, tmesh(G.sphere(0.16, 10, 8), DARK, { outline: 0, fog }), s * (R - 0.08 - (z - split) * 0.03), 0.45, z, 0, 0, 0, 0.3, 1.2, 0.85);
  // engines on the rear sides
  for (const s of [-1, 1]) {
    put(tail, tmesh(G.box(1.6, 0.25, 1.0), WHITE, o), s * 1.9, 0.9, 11.2);
    put(tail, tmesh(G.cyl(0.62, 0.55, 3.6, 20), GREY, { ...o, spec: 0.4 }), s * 2.8, 0.95, 11.4, Math.PI / 2);
    put(tail, tmesh(G.cyl(0.5, 0.5, 0.1, 20), DARK, { outline: 0, fog }), s * 2.8, 0.95, 9.58, Math.PI / 2);
  }
  // T-tail: swept fin + stabiliser on top
  const fin = tmesh(G.box(0.3, 5.2, 3.4), WHITE, o); put(tail, fin, 0, 3.4, 13.4, 0.42, 0, 0);
  put(tail, tmesh(G.box(0.32, 2.4, 1.6), RED, { outline: 0, fog }), 0, 3.6, 13.75, 0.42, 0, 0);
  put(tail, tmesh(G.box(8.6, 0.22, 2.0), WHITE, o), 0, 5.6, 15.4, 0, 0, 0);
  // the break edge: a ragged dark ring on both parts (clean, stylised, no interior shown)
  const breakParts = [];
  if (broken) {
    const r = rng(9);
    for (const [grp, z] of [[front, split], [tail, split]]) for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      breakParts.push(put(grp, tmesh(G.box(0.7, 0.18, 0.5 + r() * 0.6), '#5a6066', { outline: 0.5, fog }), Math.cos(a) * R, Math.sin(a) * R, z, 0, 0, a + Math.PI / 2));
    }
    breakParts.push(put(tail, tmesh(G.cyl(R * 0.97, R * 0.97, 0.05, 28), '#2a2e34', { outline: 0, fog }), 0, 0, split + 0.05, Math.PI / 2));
    breakParts.push(put(front, tmesh(G.cyl(R * 0.97, R * 0.97, 0.05, 28), '#2a2e34', { outline: 0, fog }), 0, 0, split - 0.05, Math.PI / 2));
  }
  g.userData.front = front; g.userData.tail = tail; g.userData.split = split;
  g.userData.setBroken = (b) => breakParts.forEach((m) => (m.visible = b));
  return g;
}

// ---------- 1. Vesna's room in Belgrade: window onto snowy rooftops, globe, world map, suitcase ----------
export function makeRoom() {
  const g = new THREE.Group(), r = rng(21);
  const wall = part(-3, 0, 3, 2.9, 110, (c) => {
    c.fillStyle = '#e9d8b4'; c.fillRect(-3, 0, 6, 2.9);
    c.globalAlpha = 0.25; c.fillStyle = '#c79a6a';
    for (let x = -3; x < 3; x += 0.3) for (let y = 0.1; y < 2.9; y += 0.3) { c.beginPath(); c.arc(x + ((y * 10) % 2 ? 0.15 : 0), y, 0.035, 0, 7); c.fill(); }
    c.globalAlpha = 1; c.fillStyle = '#b98d66'; c.fillRect(-3, 0, 6, 0.12);
    c.clearRect(1.3 - 0.71, 0.85, 1.42, 1.5);
  }, { fog: 0 });
  wall.position.set(0, 1.45, -2.2); g.add(wall);
  const side = part(-3, 0, 3, 2.9, 80, (c) => { c.fillStyle = '#e3cfa8'; c.fillRect(-3, 0, 6, 2.9); c.fillStyle = '#b98d66'; c.fillRect(-3, 0, 6, 0.12); }, { fog: 0 });
  side.rotation.y = Math.PI / 2; side.position.set(-2.6, 1.45, 0.8); g.add(side);
  const floor = part(-3, -3, 3, 3, 90, (c) => { const rr = rng(5); c.fillStyle = '#9a6a48'; c.fillRect(-3, -3, 6, 6); for (let x = -3; x < 3; x += 0.2) line(c, [[x, -3], [x, 3]], 0.012, '#6e4630', rr); }, { fog: 0 });
  floor.rotation.x = -Math.PI / 2; g.add(floor);
  // rug
  put(g, tmesh(G.cyl(1.0, 1.0, 0.02, 32), '#b8533a', { outline: 0.4 }), 0.3, 0.01, 0.6, 0, 0, 0, 1.3, 1, 0.9);
  put(g, tmesh(G.cyl(0.75, 0.75, 0.025, 32), '#e0b25a', { outline: 0 }), 0.3, 0.012, 0.6, 0, 0, 0, 1.3, 1, 0.9);
  // window (right part of the back wall) with the city outside
  const win = new THREE.Group(); win.position.set(1.3, 0, -2.18); g.add(win);
  put(win, tmesh(G.box(1.5, 0.08, 0.08), '#f4efe6', { outline: 0.5 }), 0, 0.85, 0.02);
  put(win, tmesh(G.box(1.5, 0.08, 0.08), '#f4efe6', { outline: 0.5 }), 0, 2.35, 0.02);
  for (const x of [-0.71, 0, 0.71]) put(win, tmesh(G.box(0.08, 1.5, 0.08), '#f4efe6', { outline: 0.5 }), x, 1.6, 0.02);
  put(win, tmesh(G.box(1.7, 0.06, 0.3), '#f4efe6', { outline: 0.5 }), 0, 0.82, 0.12);
  put(win, tmesh(G.cyl(0.09, 0.07, 0.16), '#b8533a', { outline: 0.4 }), 0.5, 0.93, 0.12);
  for (let i = 0; i < 5; i++) put(win, tmesh(G.sphere(0.06, 10, 8), '#4f7d5f', { outline: 0.4 }), 0.5 + Math.cos(i * 1.3) * 0.05, 1.04 + (i % 2) * 0.05, 0.12 + Math.sin(i * 1.3) * 0.05);
  // curtains
  for (const s of [-1, 1]) put(win, tmesh(G.box(0.35, 1.9, 0.06), '#d8452f', { outline: 0.5 }), s * 0.95, 1.5, 0.1);
  put(win, tmesh(G.cyl(0.02, 0.02, 2.4), '#6e4630', { outline: 0.4 }), 0, 2.48, 0.12, 0, 0, Math.PI / 2);
  // cut the wall: a sky-coloured hole is faked by putting the city in front of a sky plane behind the window
  // the city: snowy rooftops, a church dome, chimneys with smoke; seen through the window (built behind the wall)
  const city = new THREE.Group(); g.add(city); city.position.set(1.3, -6, -9);
  const cols = ['#c98d62', '#b8533a', '#d9b48c', '#a06a49', '#e0c49a'];
  for (let i = 0; i < 40; i++) {
    const x = (r() - 0.5) * 34, z = -r() * 30, w = 2 + r() * 3, h = 3 + r() * 5, d = 3 + r() * 2;
    put(city, tmesh(G.box(w, h, d), cols[i % 5], { outline: 2, fog: 0.6 }), x, h / 2, z);
    put(city, tmesh(prism(w + 0.3, 1.4, d + 0.3), '#f4f6f8', { outline: 2, fog: 0.6 }), x, h, z);
    if (i % 3 === 0) put(city, tmesh(G.box(0.4, 1.2, 0.4), '#6e4630', { outline: 1.5, fog: 0.6 }), x + w * 0.25, h + 0.9, z);
  }
  put(city, tmesh(G.cyl(3, 3, 6, 20), '#e0c49a', { outline: 2, fog: 0.6 }), -8, 3, -16);
  put(city, tmesh(G.sphere(3.2, 24, 12, ), '#6f9a8a', { outline: 2, fog: 0.6 }), -8, 6, -16, 0, 0, 0, 1, 0.9, 1);
  put(city, tmesh(G.cyl(0.15, 0.15, 3), '#f5cf5a', { outline: 1, fog: 0.6 }), -8, 10, -16);
  const smoke = []; for (let i = 0; i < 10; i++) { const s = tmesh(G.sphere(0.6, 12, 8), '#e6e2dc', { outline: 1, fog: 0.7 }); city.add(s); smoke.push(s); }
  // wall: map poster, photos, shelf with books + a model plane
  const poster = part(-0.8, -0.5, 0.8, 0.5, 300, (c) => {
    const rr = rng(8); c.fillStyle = '#f3e8d4'; c.fillRect(-0.8, -0.5, 1.6, 1);
    c.fillStyle = '#9cc7cf'; c.fillRect(-0.74, -0.44, 1.48, 0.82);
    c.fillStyle = '#d9b48c';
    const blob = (x, y, rx, ry) => { c.beginPath(); for (let i = 0; i < 14; i++) { const a = (i / 14) * 6.283, k = 0.75 + rr() * 0.4; c.lineTo(x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k); } c.fill(); };
    blob(-0.42, 0.12, 0.18, 0.16); blob(-0.3, -0.18, 0.07, 0.16); blob(0.0, 0.16, 0.1, 0.1); blob(0.03, -0.1, 0.1, 0.17); blob(0.32, 0.12, 0.26, 0.15); blob(0.52, -0.25, 0.09, 0.06);
    for (const [x, y] of [[0.02, 0.2], [0.05, 0.12], [-0.45, 0.1], [0.4, 0.05]]) { c.fillStyle = '#d8452f'; c.beginPath(); c.arc(x, y, 0.018, 0, 7); c.fill(); }
    txt(c, 'THE WORLD', 0, 0.44, 0.06, '#1a1720');
  }, { fog: 0 });
  poster.position.set(-1.0, 1.75, -2.17); g.add(poster);
  for (let i = 0; i < 3; i++) {
    put(g, tmesh(rbox(0.26, 0.32, 0.03, 0.01), '#6e4630', { outline: 0.4 }), -2.0 + i * 0.32, 1.95 - (i % 2) * 0.4, -2.16);
    put(g, new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.26), glow(['#9cc7cf', '#e0b25a', '#c98d62'][i])), -2.0 + i * 0.32, 1.95 - (i % 2) * 0.4, -2.14);
  }
  // shelf + books on the side wall
  put(g, tmesh(G.box(0.3, 0.04, 1.4), '#6e4630', { outline: 0.5 }), -2.45, 1.4, -0.6);
  for (let i = 0; i < 11; i++) put(g, tmesh(G.box(0.2, 0.22 + r() * 0.08, 0.06), ['#b8533a', '#2f6267', '#e0b25a', '#5a4a6a', '#3d5a45'][i % 5], { outline: 0.4 }), -2.45, 1.54, -1.2 + i * 0.075, 0, 0, i === 10 ? 0.3 : 0);
  const mp = new THREE.Group(); mp.position.set(-2.45, 1.5, -0.1); mp.rotation.y = 0.8; mp.scale.setScalar(0.03); g.add(mp); mp.add(makeDC9({ ol: 0.3, fog: 0 }));
  // bed (left), wardrobe, desk with the globe (front right), lamp, chair, open suitcase
  put(g, tmesh(rbox(1.1, 0.35, 2.0, 0.05), '#6e4630', { outline: 0.6 }), -1.85, 0.2, 0.4);
  put(g, tmesh(rbox(1.0, 0.18, 1.9, 0.08), '#f4efe6', { outline: 0.6 }), -1.85, 0.45, 0.4);
  put(g, tmesh(rbox(1.02, 0.12, 1.3, 0.06), '#2f6267', { outline: 0.6 }), -1.85, 0.52, 0.72);
  put(g, tmesh(rbox(0.6, 0.15, 0.4, 0.07), '#f4efe6', { outline: 0.6 }), -1.85, 0.6, -0.3);
  put(g, tmesh(rbox(1.0, 2.0, 0.6, 0.03), '#8a5a3c', { outline: 0.6 }), 0.0, 1.0, -1.85);
  for (const x of [-0.2, 0.2]) put(g, tmesh(G.sphere(0.025, 8, 6), '#f5cf5a', { outline: 0 }), x * 0.3, 1.0, -1.54);
  put(g, tmesh(rbox(1.2, 0.06, 0.6, 0.02), '#8a5a3c', { outline: 0.6 }), 1.6, 0.75, -0.6);
  for (const [x, z] of [[1.05, -0.85], [2.15, -0.85], [1.05, -0.35], [2.15, -0.35]]) put(g, tmesh(G.box(0.05, 0.75, 0.05), '#4a3328', { outline: 0.4 }), x, 0.375, z);
  const globe = new THREE.Group(); globe.position.set(1.9, 0.98, -0.65); g.add(globe);
  put(globe, tmesh(G.cyl(0.08, 0.1, 0.03), '#4a3328', { outline: 0.4 }), 0, -0.2, 0);
  put(globe, tmesh(G.torus(0.17, 0.008, Math.PI), '#f5cf5a', { outline: 0.3 }), 0, 0, 0, 0, Math.PI / 2, 0.4);
  const [gc, gg] = canvas(512, 256); gg.fillStyle = '#5f9b98'; gg.fillRect(0, 0, 512, 256); gg.fillStyle = '#e0c49a';
  const rr2 = rng(31); for (let i = 0; i < 9; i++) { const x = rr2() * 512, y = 50 + rr2() * 150; gg.beginPath(); for (let k = 0; k < 16; k++) { const a = (k / 16) * 6.283; gg.lineTo(x + Math.cos(a) * (30 + rr2() * 40), y + Math.sin(a) * (20 + rr2() * 30)); } gg.fill(); }
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.15, 32, 20), layerMaterial(texFrom(gc), { fog: 0 })); ball.rotation.z = 0.4; globe.add(ball); globe.userData.ball = ball;
  put(g, tmesh(G.cyl(0.02, 0.02, 0.4), '#2a2226', { outline: 0.4 }), 1.25, 0.95, -0.75);
  put(g, tmesh(G.cyl(0.06, 0.14, 0.14, 16, ), '#e0b25a', { outline: 0.4 }), 1.25, 1.17, -0.75);
  put(g, new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), glow('#fff2c8')), 1.25, 1.12, -0.75);
  put(g, tmesh(rbox(0.25, 0.02, 0.3, 0.005), '#f4efe6', { outline: 0.3 }), 1.55, 0.79, -0.55, 0, 0.3, 0);
  // suitcase on the floor, open, uniform folded inside
  put(g, tmesh(rbox(0.7, 0.18, 0.45, 0.03), '#8a4b2b', { outline: 0.5 }), 0.9, 0.09, 1.0, 0, -0.3, 0);
  put(g, tmesh(rbox(0.62, 0.06, 0.38, 0.02), '#26364f', { outline: 0.4 }), 0.9, 0.17, 1.0, 0, -0.3, 0);
  put(g, tmesh(rbox(0.7, 0.45, 0.04, 0.03), '#8a4b2b', { outline: 0.5 }), 0.97, 0.38, 0.77, -0.25, -0.3, 0);
  // chair
  put(g, tmesh(rbox(0.45, 0.06, 0.45, 0.02), '#8a5a3c', { outline: 0.5 }), 1.6, 0.46, -0.05);
  put(g, tmesh(rbox(0.45, 0.5, 0.05, 0.02), '#8a5a3c', { outline: 0.5 }), 1.6, 0.74, 0.17);
  for (const [x, z] of [[1.4, -0.25], [1.8, -0.25], [1.4, 0.15], [1.8, 0.15]]) put(g, tmesh(G.box(0.04, 0.46, 0.04), '#4a3328', { outline: 0.4 }), x, 0.23, z);
  // ceiling lamp + radio
  put(g, tmesh(G.cyl(0.2, 0.35, 0.22, 20), '#f3e8d4', { outline: 0.5 }), 0.2, 2.7, 0.3);
  put(g, tmesh(rbox(0.36, 0.2, 0.14, 0.03), '#6b4a36', { outline: 0.4 }), -2.45, 1.56, -0.45);
  return { group: g, globe, smoke, city };
}

// ---------- 2. crew office: the roster board (two VESNA cards), desks, typewriters, phones, clerks, window on the apron ----------
export function makeCrewRoom() {
  const g = new THREE.Group(), r = rng(33);
  const wall = part(-4, 0, 4, 3, 90, (c) => { c.fillStyle = '#dfe3d6'; c.fillRect(-4, 0, 8, 3); c.fillStyle = '#7d8f86'; c.fillRect(-4, 0, 8, 1.0); c.fillStyle = '#5e7069'; c.fillRect(-4, 1.0, 8, 0.04); c.clearRect(1.4, 1.2, 2.0, 1.3); }, { fog: 0 });
  wall.position.set(0, 1.5, -3); g.add(wall);
  const lw = part(-4, 0, 4, 3, 70, (c) => { c.fillStyle = '#d6dbcc'; c.fillRect(-4, 0, 8, 3); c.fillStyle = '#7d8f86'; c.fillRect(-4, 0, 8, 1.0); }, { fog: 0 });
  lw.rotation.y = Math.PI / 2; lw.position.set(-3.6, 1.5, 0.6); g.add(lw);
  const floor = part(-4, -4, 4, 4, 60, (c) => { c.fillStyle = '#b9ab8e'; c.fillRect(-4, -4, 8, 8); c.fillStyle = '#a69878'; for (let x = -4; x < 4; x += 0.5) for (let y = -4; y < 4; y += 0.5) if ((Math.round(x * 2) + Math.round(y * 2)) % 2) c.fillRect(x, y, 0.5, 0.5); }, { fog: 0 });
  floor.rotation.x = -Math.PI / 2; g.add(floor);
  // roster board (canvas redrawn when the card moves)
  let boardDraw = null;
  const drawBoard = (swap) => (c) => {
    c.fillStyle = '#2a2e34'; c.fillRect(-1.3, -0.75, 2.6, 1.5);
    c.fillStyle = '#3a4048'; c.fillRect(-1.24, -0.69, 2.48, 1.38);
    txt(c, 'CREW ROSTER  -  JANUARY', 0, 0.58, 0.1, '#f5cf5a');
    const rows = [['JU 367', 'STOCKHOLM - COPENHAGEN - BELGRADE'], ['JU 214', 'BELGRADE - PARIS'], ['JU 450', 'BELGRADE - LONDON'], ['JU 118', 'ZAGREB - FRANKFURT']];
    rows.forEach(([n, route], i) => {
      const y = 0.36 - i * 0.27;
      c.fillStyle = '#f3e8d4'; c.fillRect(-1.18, y - 0.1, 1.5, 0.2);
      txt(c, n, -1.14, y, 0.075, '#1a1720', '900 100px Poppins', 'left');
      txt(c, route, -0.86, y, 0.045, '#1a1720', '900 100px Poppins', 'left');
      for (let k = 0; k < 2; k++) { c.fillStyle = '#9cc7cf'; c.fillRect(0.38 + k * 0.42, y - 0.09, 0.38, 0.18); }
    });
    const card = (x, y, name, col) => { c.fillStyle = col; c.fillRect(x, y - 0.09, 0.38, 0.18); txt(c, name, x + 0.19, y, 0.06, '#1a1720'); };
    card(0.38, 0.36, swap ? 'VESNA V.' : 'VESNA', swap ? '#e8743b' : '#f5cf5a');
    card(0.8, 0.36, 'MILAN', '#9cc7cf');
    card(0.38, 0.09, 'ANA', '#9cc7cf'); card(0.8, 0.09, swap ? 'VESNA' : 'VESNA V.', swap ? '#f5cf5a' : '#e8743b');
    card(0.38, -0.18, 'LJUBA', '#9cc7cf'); card(0.38, -0.45, 'GORAN', '#9cc7cf'); card(0.8, -0.45, 'DRAGAN', '#9cc7cf');
  };
  const board = part(-1.3, -0.75, 1.3, 0.75, 420, drawBoard(false), { fog: 0 });
  board.position.set(-0.6, 1.75, -2.94); g.add(board);
  put(g, tmesh(G.box(2.7, 1.6, 0.04), '#6e4630', { outline: 0.6 }), -0.6, 1.75, -2.99);
  // window to the apron (right), the plane tails outside
  for (const x of [1.4, 2.4, 3.4]) put(g, tmesh(G.box(0.07, 1.35, 0.08), '#5e7069', { outline: 0.4 }), x, 1.85, -2.95);
  for (const y of [1.2, 2.5]) put(g, tmesh(G.box(2.1, 0.07, 0.08), '#5e7069', { outline: 0.4 }), 2.4, y, -2.95);
  const out = new THREE.Group(); out.position.set(2.4, 0, -30); g.add(out);
  const p1 = makeDC9({ ol: 3, fog: 0.5 }); p1.rotation.y = 1.2; p1.position.set(-6, 1.8, -10); out.add(p1);
  const p2 = makeDC9({ ol: 3, fog: 0.6 }); p2.rotation.y = -0.4; p2.position.set(14, 1.8, -30); out.add(p2);
  put(out, tmesh(G.box(120, 0.2, 120), '#c9c7bf', { outline: 0, fog: 0.5 }), 0, -0.16, 0);
  // desks with typewriters, phones, papers, lamps
  const desk = (x, z, ry) => {
    const d = new THREE.Group(); d.position.set(x, 0, z); d.rotation.y = ry; g.add(d);
    put(d, tmesh(rbox(1.3, 0.06, 0.7, 0.02), '#8a5a3c', { outline: 0.5 }), 0, 0.75, 0);
    put(d, tmesh(G.box(0.4, 0.7, 0.65), '#6e4630', { outline: 0.5 }), 0.42, 0.37, 0);
    put(d, tmesh(G.box(0.05, 0.72, 0.6), '#4a3328', { outline: 0.4 }), -0.6, 0.36, 0);
    put(d, tmesh(rbox(0.36, 0.12, 0.28, 0.03), '#3a4048', { outline: 0.5 }), -0.1, 0.84, 0.05);
    put(d, tmesh(G.box(0.3, 0.2, 0.01), '#f4efe6', { outline: 0.3 }), -0.1, 0.95, -0.03, -0.3);
    put(d, tmesh(rbox(0.16, 0.08, 0.2, 0.03), '#1d1a24', { outline: 0.4 }), 0.4, 0.82, 0.1);
    put(d, tmesh(G.capsule(0.025, 0.12), '#1d1a24', { outline: 0.3 }), 0.4, 0.88, 0.1, 0, 0, Math.PI / 2);
    for (let i = 0; i < 4; i++) put(d, tmesh(G.box(0.22, 0.008, 0.3), '#f4efe6', { outline: 0.25 }), 0.25 - i * 0.01, 0.785 + i * 0.008, -0.15, 0, i * 0.15, 0);
    put(d, tmesh(G.cyl(0.07, 0.06, 0.1), '#f4efe6', { outline: 0.3 }), -0.45, 0.83, -0.2);
    return d;
  };
  desk(-2.2, -1.0, 0.3); desk(1.6, -0.4, -0.2); desk(-2.6, 1.6, 0.6);
  // filing cabinets, clock, posters, coat rack with uniform hats, plant, ceiling lamps
  for (let i = 0; i < 3; i++) { put(g, tmesh(rbox(0.5, 1.3, 0.55, 0.02), '#7d8f86', { outline: 0.5 }), -3.25, 0.65, -2.5 + i * 0.55); for (let k = 0; k < 3; k++) put(g, tmesh(G.box(0.2, 0.03, 0.02), '#d6dbcc', { outline: 0 }), -3.0, 0.3 + k * 0.4, -2.5 + i * 0.55, 0, Math.PI / 2, 0); }
  const clockFace = part(-0.22, -0.22, 0.22, 0.22, 400, (c) => { c.fillStyle = '#f4efe6'; c.beginPath(); c.arc(0, 0, 0.21, 0, 7); c.fill(); c.strokeStyle = '#1a1720'; c.lineWidth = 0.02; c.stroke(); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; c.fillStyle = '#1a1720'; c.fillRect(Math.cos(a) * 0.17 - 0.006, Math.sin(a) * 0.17 - 0.006, 0.012, 0.012); } c.lineWidth = 0.014; c.beginPath(); c.moveTo(0, 0); c.lineTo(0.08, 0.06); c.moveTo(0, 0); c.lineTo(-0.02, 0.15); c.stroke(); }, { fog: 0 });
  clockFace.position.set(0.95, 2.55, -2.96); g.add(clockFace);
  const pst = (x, col, label) => { const p = part(-0.35, -0.5, 0.35, 0.5, 200, (c) => { c.fillStyle = col; c.fillRect(-0.35, -0.5, 0.7, 1); c.fillStyle = '#f4efe6'; c.beginPath(); c.arc(0, 0.1, 0.22, 0, 7); c.fill(); c.fillStyle = col; c.fillRect(-0.25, 0.08, 0.5, 0.04); c.fillRect(-0.03, -0.05, 0.06, 0.3); txt(c, label, 0, -0.35, 0.09, '#f4efe6'); }, { fog: 0 }); p.rotation.y = Math.PI / 2; p.position.set(-3.58, 1.9, x); g.add(p); };
  pst(-1.0, '#2f6267', 'FLY'); pst(0.2, '#b8533a', 'TRAVEL');
  const rack = new THREE.Group(); rack.position.set(0.7, 0, -2.6); g.add(rack);
  put(rack, tmesh(G.cyl(0.025, 0.025, 1.9), '#2a2226', { outline: 0.4 }), 0, 0.95, 0);
  put(rack, tmesh(G.cyl(0.2, 0.2, 0.03), '#2a2226', { outline: 0.4 }), 0, 0.02, 0);
  put(rack, tmesh(G.cyl(0.09, 0.1, 0.06, 20), '#26364f', { outline: 0.4 }), 0.1, 1.85, 0.05, 0.3);
  put(rack, tmesh(G.capsule(0.15, 0.6), '#26364f', { outline: 0.5 }), -0.08, 1.35, 0.1, 0, 0, 0.1, 1.1, 1, 0.6);
  put(g, tmesh(G.cyl(0.16, 0.12, 0.32), '#b8533a', { outline: 0.5 }), 3.2, 0.16, -2.5);
  for (let i = 0; i < 8; i++) put(g, tmesh(G.sphere(0.14, 10, 8), '#4f7d5f', { outline: 0.5 }), 3.2 + Math.cos(i) * 0.14, 0.45 + (i % 3) * 0.15, -2.5 + Math.sin(i) * 0.14);
  for (const x of [-1.5, 1.5]) { put(g, tmesh(G.cyl(0.3, 0.45, 0.2, 20), '#f3e8d4', { outline: 0.4 }), x, 2.9, -0.5); put(g, new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), glow('#fff2c8')), x, 2.8, -0.5); }
  // background clerks at the desks (seated) + one at the filing cabinets
  const ex = [];
  const e1 = makeExtra(301, { coat: '#6b5a4a', hair: '#4a3328' }); e1.position.set(-2.2, 0, -0.45); e1.rotation.y = Math.PI + 0.3; e1.userData.sit(); g.add(e1); ex.push(e1);
  const e2 = makeExtra(302, { coat: '#26364f', hair: '#1d1a24' }); e2.position.set(-2.6, 0, 2.15); e2.rotation.y = Math.PI + 0.6; e2.userData.sit(); g.add(e2); ex.push(e2);
  const e3 = makeExtra(303, { coat: '#5a4a6a', hair: '#7a5a3a' }); e3.position.set(-2.8, 0, -1.9); e3.rotation.y = -Math.PI / 2; g.add(e3); ex.push(e3);
  return { group: g, board, setSwap: (k) => board.userData.redraw(drawBoard(k)), extras: ex, out };
}

// ---------- 3. Copenhagen harbour: coloured gabled houses, boats, snow, lamps, people ----------
export function makeHarbour() {
  const g = new THREE.Group(), r = rng(55);
  const cols = ['#e0b25a', '#d8452f', '#5f9b98', '#e8743b', '#c9a0c0', '#7fae8a', '#f3e8d4', '#2f6267', '#e9c46a'];
  const winTex = (() => { const [c, cg] = canvas(128, 256); cg.fillStyle = 'rgba(0,0,0,0)'; cg.clearRect(0, 0, 128, 256); for (let y = 0; y < 4; y++) for (let x = 0; x < 2; x++) { cg.fillStyle = '#f4efe6'; cg.fillRect(14 + x * 60, 16 + y * 60, 40, 44); cg.fillStyle = (x + y) % 3 ? '#3a4752' : '#ffd58a'; cg.fillRect(19 + x * 60, 21 + y * 60, 30, 34); } return texFrom(c); })();
  const row = (zSide, sgn) => {
    let x = -26;
    for (let i = 0; x < 26; i++) {
      const w = 3 + r() * 1.6, h = 7 + r() * 4, d = 6;
      const hs = put(g, tmesh(gable(w, h, w * 0.6, d), cols[(i * 4 + (sgn > 0 ? 1 : 0)) % cols.length], { outline: 1.6, fog: 0.4 }), x + w / 2, 0, zSide, 0, sgn > 0 ? 0 : Math.PI, 0);
      const wm = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.8, h * 0.85), layerMaterial(winTex, { fog: 0.4 })); wm.material.transparent = true;
      wm.position.set(x + w / 2, h * 0.5, zSide + sgn * (d / 2 + 0.02)); wm.rotation.y = sgn > 0 ? 0 : Math.PI; g.add(wm);
      put(g, tmesh(prism(w + 0.2, w * 0.6 + 0.12, d + 0.2), '#f4f6f8', { outline: 0, fog: 0.4 }), x + w / 2, h + 0.02, zSide, 0, 0, 0, 1, 0.35, 1);
      put(g, tmesh(G.box(w * 0.3, 0.9, 0.1), '#3a2a22', { outline: 0.6, fog: 0.4 }), x + w / 2, 0.45, zSide + sgn * (d / 2 + 0.05));
      x += w + 0.05; void hs;
    }
  };
  row(-10, 1); row(10, -1);
  // canal + quays with snow
  put(g, tmesh(G.box(60, 0.1, 9), '#2f6267', { outline: 0, fog: 0.5, spec: 0.6 }), 0, -0.8, 0);
  for (const s of [-1, 1]) {
    put(g, tmesh(G.box(60, 1.0, 2.6), '#9a8f84', { outline: 1, fog: 0.5 }), 0, -0.5, s * 5.8);
    put(g, tmesh(G.box(60, 0.08, 2.6), '#f4f6f8', { outline: 0, fog: 0.5 }), 0, 0.02, s * 5.8);
    for (let x = -24; x <= 24; x += 6) {
      put(g, tmesh(G.cyl(0.06, 0.08, 3.2, 8), '#1d1a24', { outline: 0.6, fog: 0.5 }), x, 1.6, s * 4.8);
      put(g, new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), glow('#ffd58a')), x, 3.3, s * 4.8);
      put(g, new THREE.Mesh(new THREE.SphereGeometry(0.55, 12, 10), glow('#ffcf7a', 0.15)), x, 3.3, s * 4.8);
    }
  }
  // boats with masts
  for (let i = 0; i < 7; i++) {
    const b = new THREE.Group(); b.position.set(-20 + i * 6.5 + r() * 2, -0.6, (i % 2 ? 2 : -2) + (r() - 0.5)); b.rotation.y = (r() - 0.5) * 0.1; g.add(b);
    put(b, tmesh(rbox(4.2, 0.9, 1.5, 0.3), ['#f3e8d4', '#2c4a7a', '#b8533a'][i % 3], { outline: 1, fog: 0.4 }), 0, 0.2, 0);
    put(b, tmesh(rbox(1.4, 0.7, 1.0, 0.1), '#f3e8d4', { outline: 0.8, fog: 0.4 }), -0.6, 0.9, 0);
    put(b, tmesh(G.cyl(0.05, 0.06, 6, 8), '#6e4630', { outline: 0.6, fog: 0.4 }), 0.6, 3.6, 0);
  }
  // string of lights over the canal
  for (let i = 0; i < 20; i++) put(g, new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), glow(i % 2 ? '#ffd58a' : '#f5cf5a')), -9.5 + i, 5.6 - Math.sin((i / 19) * Math.PI) * 0.9, 4.8);
  // people on the quay
  const people = [];
  for (let i = 0; i < 9; i++) { const p = makeExtra(560 + i, { hat: i % 3 === 0 ? '#3a2a22' : null }); p.position.set(-18 + i * 4.3 + r(), 0.05, 5.2 + (r() - 0.5) * 1.5); p.rotation.y = i % 2 ? Math.PI / 2 : -Math.PI / 2; p.userData.dir = i % 2 ? 1 : -1; p.userData.x0 = p.position.x; g.add(p); people.push(p); }
  // church spire far behind
  put(g, tmesh(G.box(4, 14, 4), '#c98d62', { outline: 2, fog: 0.6 }), 8, 7, -40);
  put(g, tmesh(G.cyl(0, 2.4, 10, 4), '#4f7d6a', { outline: 2, fog: 0.6 }), 8, 19, -40, 0, Math.PI / 4, 0);
  return { group: g, people };
}

// ---------- 4. the apron (Copenhagen, winter): the DC-9 with stairs, terminal, tower, baggage carts, ground crew ----------
export function makeApron() {
  const g = new THREE.Group(), r = rng(77);
  put(g, tmesh(G.box(400, 0.2, 400), '#bfc0bb', { outline: 0, fog: 0.4 }), 0, -0.1, 0);
  // painted lines + snow banks
  for (let z = -60; z < 60; z += 6) put(g, tmesh(G.box(0.25, 0.01, 3), '#f5cf5a', { outline: 0 }), -6, 0.01, z);
  for (let i = 0; i < 14; i++) put(g, tmesh(G.sphere(2, 14, 8), '#f4f6f8', { outline: 1.4, fog: 0.4 }), -40 + i * 7 + r() * 2, -0.6, -48 + r() * 3, 0, 0, 0, 1.6, 0.5, 1);
  const plane = makeDC9({ ol: 2.2 }); plane.position.set(0, 2.3, 0); plane.rotation.y = -0.35; g.add(plane);
  // boarding stairs at the front door
  const stairs = new THREE.Group(); g.add(stairs);
  const doorW = V(-1.65, 0.3, -12.5).applyAxisAngle(V(0, 1, 0), -0.35).add(V(0, 2.3, 0));
  stairs.position.set(doorW.x - 0.4, 0, doorW.z); stairs.rotation.y = -0.35;
  for (let i = 0; i < 10; i++) put(stairs, tmesh(G.box(1.2, 0.08, 0.32), '#d9dcd6', { outline: 0.5 }), -0.4 - i * 0.3, 2.2 - i * 0.24, 0, 0, Math.PI / 2, 0);
  for (const s of [-1, 1]) put(stairs, tmesh(G.box(3.4, 0.08, 0.08), '#d8452f', { outline: 0.5 }), -1.8, 2.15, s * 0.6, 0, 0, 0.62);
  put(stairs, tmesh(G.box(3.4, 0.8, 1.4), '#d8452f', { outline: 0.6 }), -1.8, 0.45, 0);
  put(stairs, tmesh(G.box(1.2, 0.1, 1.3), '#d9dcd6', { outline: 0.5 }), -0.15, 2.45, 0);
  // terminal building with windows + tower
  const term = new THREE.Group(); term.position.set(0, 0, -70); g.add(term);
  put(term, tmesh(G.box(90, 10, 14), '#e3ddd0', { outline: 3, fog: 0.6 }), 0, 5, 0);
  const tw = part(-45, 0, 45, 6, 14, (c) => { c.fillStyle = '#e3ddd0'; c.fillRect(-45, 0, 90, 6); for (let x = -44; x < 44; x += 2.2) { c.fillStyle = '#5f8a96'; c.fillRect(x, 1.0, 1.8, 4); } }, { fog: 0.6 });
  tw.position.set(0, 5, 7.02); term.add(tw);
  put(term, tmesh(G.cyl(2.2, 2.6, 26, 16), '#e3ddd0', { outline: 3, fog: 0.6 }), 30, 13, -4);
  put(term, tmesh(G.cyl(4.6, 3.6, 4, 12), '#5f8a96', { outline: 3, fog: 0.6 }), 30, 28, -4);
  put(term, tmesh(G.cyl(4.8, 4.8, 0.6, 12), '#e3ddd0', { outline: 3, fog: 0.6 }), 30, 30.3, -4);
  put(term, tmesh(G.box(30, 1.6, 0.3), '#2c4a7a', { outline: 1.5, fog: 0.6 }), -20, 11.2, 6.9);
  const sign = part(-15, -0.8, 15, 0.8, 30, (c) => { c.fillStyle = '#2c4a7a'; c.fillRect(-15, -0.8, 30, 1.6); txt(c, 'KØBENHAVN  LUFTHAVN', 0, 0, 1.0, '#f4efe6'); }, { fog: 0.6 });
  sign.position.set(-20, 11.2, 7.08); term.add(sign);
  // other planes far away
  for (let i = 0; i < 3; i++) { const p = makeDC9({ ol: 3, fog: 0.6 }); p.position.set(-60 + i * 34, 2.3, -40); p.rotation.y = 1.3 + i * 0.3; g.add(p); }
  // baggage carts + tug + fuel truck + cones
  const carts = new THREE.Group(); carts.position.set(6, 0, 6); carts.rotation.y = 0.4; g.add(carts);
  for (let k = 0; k < 3; k++) {
    put(carts, tmesh(G.box(1.6, 0.15, 2.4), '#6b6f6c', { outline: 0.6 }), 0, 0.55, k * 2.8);
    for (const [x, z] of [[-0.6, -0.9], [0.6, -0.9], [-0.6, 0.9], [0.6, 0.9]]) put(carts, tmesh(G.cyl(0.22, 0.22, 0.15, 12), '#1d1a24', { outline: 0.4 }), x, 0.22, k * 2.8 + z, 0, 0, Math.PI / 2);
    for (let i = 0; i < 6; i++) put(carts, tmesh(rbox(0.7, 0.45, 0.25, 0.05), ['#8a4b2b', '#2c4a7a', '#3a4048', '#b8533a', '#5a4a6a'][(i + k) % 5], { outline: 0.5 }), (i % 2 - 0.5) * 0.75, 0.86 + Math.floor(i / 4) * 0.46, k * 2.8 - 0.8 + (i % 4 > 1 ? 0.9 : 0) + (Math.floor(i / 4) * 0.4));
  }
  put(carts, tmesh(rbox(1.6, 1.3, 2.2, 0.15), '#f5cf5a', { outline: 0.7 }), 0, 0.85, -2.8);
  put(carts, tmesh(rbox(1.3, 0.8, 1.0, 0.1), '#3a4048', { outline: 0.6 }), 0, 1.7, -3.2);
  const truck = new THREE.Group(); truck.position.set(14, 0, -8); truck.rotation.y = -0.9; g.add(truck);
  put(truck, tmesh(rbox(2.4, 2.2, 3.0, 0.2), '#e8743b', { outline: 0.8 }), 0, 1.4, -3.2);
  put(truck, tmesh(G.cyl(1.2, 1.2, 6, 20), '#e9e2d4', { outline: 0.8, spec: 0.4 }), 0, 1.7, 1.6, Math.PI / 2);
  for (const z of [-3, 0, 3]) for (const s of [-1, 1]) put(truck, tmesh(G.cyl(0.5, 0.5, 0.3, 14), '#1d1a24', { outline: 0.4 }), s * 1.15, 0.5, z, 0, 0, Math.PI / 2);
  for (let i = 0; i < 6; i++) put(g, tmesh(G.cyl(0.03, 0.18, 0.5, 10), '#e8743b', { outline: 0.4 }), -4 + i * 1.2, 0.25, 9 + (i % 2) * 0.4);
  // ground crew in orange vests
  const crew = [];
  for (let i = 0; i < 4; i++) { const p = makeExtra(700 + i, { coat: '#3a4048', vest: '#e8743b', hat: i % 2 ? '#1d1a24' : null }); p.position.set(4 + i * 2.5, 0, 3 + (i % 2) * 2); p.rotation.y = -0.4 + i; g.add(p); crew.push(p); }
  // light poles
  for (let i = 0; i < 5; i++) { put(g, tmesh(G.cyl(0.15, 0.2, 18, 8), '#6b6f6c', { outline: 1.5, fog: 0.5 }), -40 + i * 20, 9, -30); put(g, tmesh(G.box(2.4, 0.8, 0.5), '#3a4048', { outline: 1.5, fog: 0.5 }), -40 + i * 20, 18, -30); }
  return { group: g, plane, stairs, crew, doorW, sign };
}

// ---------- 5. DC-9 cabin: 2+3 seats, passengers (alive, before), overhead bins, windows, the galley + food cart at the back ----------
export function makeCabin(makePerson) {
  const g = new THREE.Group();
  const R = 1.6;
  const shell = new THREE.CylinderGeometry(R, R, 18, 32, 1, true);
  put(g, tmesh(shell, '#e9e2d4', { outline: 0, side: THREE.BackSide }), 0, 1.15, -7, Math.PI / 2);
  put(g, tmesh(G.box(3.0, 0.1, 18), '#5a4a6a', { outline: 0 }), 0, -0.05, -7);
  put(g, tmesh(G.box(0.55, 0.012, 18), '#b8533a', { outline: 0 }), 0.0, 0.005, -7);
  // windows (lit, small clouds outside) + overhead bins + reading lights
  const [wc, wg] = canvas(64, 96); const gr = wg.createLinearGradient(0, 0, 0, 96); gr.addColorStop(0, '#6fa6c9'); gr.addColorStop(1, '#e6f1f4'); wg.fillStyle = gr; wg.fillRect(0, 0, 64, 96); wg.fillStyle = '#ffffff'; wg.beginPath(); wg.ellipse(30, 70, 26, 8, 0, 0, 7); wg.fill();
  const wtex = texFrom(wc);
  for (let z = 1; z > -14; z -= 0.85) for (const s of [-1, 1]) {
    const w = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.32), layerMaterial(wtex, { fog: 0, flash: 1 }));
    w.position.set(s * (R - 0.06), 1.25, z); w.rotation.y = -s * Math.PI / 2; w.userData.win = true; g.add(w);
    put(g, tmesh(G.torus(0.14, 0.025), '#cfc6b4', { outline: 0.3 }), s * (R - 0.07), 1.25, z, 0, s * Math.PI / 2, 0, 0.85, 1.2, 1);
  }
  for (const s of [-1, 1]) {
    put(g, tmesh(rbox(0.75, 0.42, 15, 0.08), '#f4efe6', { outline: 0.6 }), s * 1.05, 1.95, -6.5, 0, 0, s * -0.25);
    put(g, tmesh(G.box(0.05, 0.05, 15), '#2c4a7a', { outline: 0 }), s * 0.7, 1.74, -6.5);
  }
  put(g, tmesh(G.box(1.4, 0.04, 15), '#f3e8d4', { outline: 0 }), 0, 2.45, -6.5);
  // seats: rows from z=0 to z=-11; left pair at x -0.95..-0.45, right triple at x 0.45..1.25
  const seatCol = ['#2c4a7a', '#b8533a'];
  const seats = [];
  for (let row = 0; row < 13; row++) {
    const z = 0.2 - row * 0.85;
    for (const x of [-1.15, -0.62, 0.55, 1.0, 1.42]) {
      if (x > 1.3) continue; // narrow tube: 2 + 2 seen, the third hides in the wall
      const s = new THREE.Group(); s.position.set(x, 0, z); g.add(s);
      put(s, tmesh(rbox(0.46, 0.12, 0.46, 0.04), seatCol[row % 2], { outline: 0.5 }), 0, 0.45, 0);
      put(s, tmesh(rbox(0.46, 0.7, 0.12, 0.05), seatCol[row % 2], { outline: 0.5 }), 0, 0.8, 0.22, 0.12);
      put(s, tmesh(rbox(0.4, 0.14, 0.06, 0.03), '#f4efe6', { outline: 0.4 }), 0, 1.14, 0.25, 0.12);
      put(s, tmesh(G.box(0.05, 0.4, 0.4), '#3a4048', { outline: 0.4 }), 0, 0.2, 0);
      seats.push(V(x, 0, z));
    }
  }
  // passengers: a few real people up front, simple figures behind (all seated, calm: this is before)
  const pax = [];
  const presets = [{ shirt: '#e8743b' }, { shirt: '#5f9b98', jacket: '#6b5a4a', tie: '#b8533a' }, { shirt: '#e0b25a', hair: '#7a5a3a' }, { shirt: '#9cc7cf', jacket: '#3a4048', tie: '#2f6267', glasses: true }];
  const r = rng(91);
  seats.forEach((p, i) => {
    if (r() < 0.38) return;
    let m;
    if (i < 10 && pax.length < 4) { const pp = makePerson('tsutomu', { ...presets[pax.length % 4], briefcase: false, watch: false }); pp.root.position.copy(p).add(V(0, 0.05, 0.02)); pp.root.rotation.y = Math.PI; pp.set({ sit: 1, eyeOpen: 0.8, armR: 0.6, armL: 0.6, elbowR: 0.6, elbowL: 0.6, lookX: (r() - 0.5) * 0.6 }); m = pp.root; m.userData.person = pp; }
    else { m = makeExtra(900 + i, { hair: ['#2a2426', '#7a5a3a', '#c9a06a', '#4a3328'][i % 4] }); m.position.copy(p).add(V(0, 0.08, 0.05)); m.rotation.y = Math.PI; m.userData.sit(); m.position.y += 0.05; }
    g.add(m); pax.push(m);
  });
  // galley at the back (z -12 .. -15): cabinets, ovens, coffee pots, curtain, the food cart
  const gal = new THREE.Group(); gal.position.set(0, 0, -13.2); g.add(gal);
  put(gal, tmesh(G.box(3.0, 2.4, 0.1), '#cfc6b4', { outline: 0.5 }), 0, 1.2, -1.6);
  for (const s of [-1, 1]) {
    put(gal, tmesh(rbox(0.7, 1.0, 1.6, 0.03), '#b9c3bd', { outline: 0.6, spec: 0.5 }), s * 1.0, 0.5, -0.8);
    put(gal, tmesh(rbox(0.6, 0.7, 1.6, 0.03), '#b9c3bd', { outline: 0.6, spec: 0.5 }), s * 1.05, 1.75, -0.8);
    for (let i = 0; i < 3; i++) put(gal, tmesh(G.box(0.02, 0.18, 0.4), '#3a4048', { outline: 0 }), s * 0.64, 0.25 + i * 0.3, -0.8);
    put(gal, tmesh(G.cyl(0.07, 0.08, 0.2, 14), '#e6e2dc', { outline: 0.4, spec: 0.6 }), s * 0.95, 1.1, -0.4);
  }
  for (const s of [-1, 1]) put(gal, tmesh(G.box(0.7, 2.0, 0.04), '#2c4a7a', { outline: 0.5 }), s * 0.95, 1.2, 0.6);
  const cart = new THREE.Group(); cart.position.set(0.0, 0, -0.5); gal.add(cart);
  put(cart, tmesh(rbox(0.42, 1.0, 0.8, 0.03), '#b9c3bd', { outline: 0.7, spec: 0.6 }), 0, 0.55, 0);
  for (let i = 0; i < 4; i++) put(cart, tmesh(G.box(0.43, 0.015, 0.7), '#8f9aa0', { outline: 0 }), 0, 0.25 + i * 0.22, 0);
  put(cart, tmesh(G.box(0.44, 0.05, 0.05), '#3a4048', { outline: 0.3 }), 0, 1.0, 0.42);
  for (const [x, z] of [[-0.15, -0.3], [0.15, -0.3], [-0.15, 0.3], [0.15, 0.3]]) put(cart, tmesh(G.cyl(0.04, 0.04, 0.03, 10), '#1d1a24', { outline: 0.3 }), x, 0.04, z, 0, 0, Math.PI / 2);
  put(cart, tmesh(G.cyl(0.05, 0.06, 0.16, 12), '#e6e2dc', { outline: 0.3 }), 0.08, 1.13, -0.1);
  for (let i = 0; i < 3; i++) put(cart, tmesh(G.cyl(0.03, 0.025, 0.07, 10), '#f4efe6', { outline: 0.2 }), -0.1, 1.09, 0.15 - i * 0.1);
  // seatbelt sign + exit sign
  const sb = part(-0.2, -0.06, 0.2, 0.06, 600, (c) => { c.fillStyle = '#1d1a24'; c.fillRect(-0.2, -0.06, 0.4, 0.12); txt(c, 'FASTEN SEAT BELT', 0, 0, 0.035, '#f5cf5a'); }, { fog: 0, flash: 0 });
  sb.position.set(0, 2.35, -11.6); g.add(sb);
  const exit = part(-0.15, -0.05, 0.15, 0.05, 600, (c) => { c.fillStyle = '#c23a2c'; c.fillRect(-0.15, -0.05, 0.3, 0.1); txt(c, 'EXIT', 0, 0, 0.06, '#f4efe6'); }, { fog: 0, flash: 0 });
  exit.position.set(0, 2.2, -14.55); g.add(exit);
  // emergency light (red) used in the alarm shots
  const alarm = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), glow('#ff3a2a')); alarm.position.set(0, 2.3, -12.4); g.add(alarm);
  return { group: g, pax, cart, galley: gal, alarm };
}

// ---------- 6. cargo hold: suitcases in the dark ----------
export function makeHold() {
  const g = new THREE.Group(), r = rng(13);
  put(g, tmesh(new THREE.CylinderGeometry(1.4, 1.4, 8, 24, 1, true), '#4a4e54', { outline: 0, side: THREE.BackSide }), 0, 0.9, -2, Math.PI / 2);
  for (let z = -5; z < 2; z += 0.6) put(g, tmesh(new THREE.TorusGeometry(1.38, 0.04, 6, 24, Math.PI), '#2a2e34', { outline: 0.4 }), 0, 0.9, z, 0, 0, 0);
  put(g, tmesh(G.box(2.4, 0.1, 8), '#3a3e44', { outline: 0 }), 0, -0.05, -2);
  const cols = ['#8a4b2b', '#2c4a7a', '#3a4048', '#b8533a', '#5a4a6a', '#6b5a4a', '#7c5a48'];
  for (let i = 0; i < 34; i++) {
    const w = 0.5 + r() * 0.3, h = 0.3 + r() * 0.25, d = 0.2 + r() * 0.1;
    const x = -0.9 + (i % 4) * 0.6, y = h / 2 + Math.floor((i % 12) / 4) * 0.42, z = -0.4 - Math.floor(i / 12) * 1.2 - r() * 0.3;
    put(g, tmesh(rbox(w, h, d, 0.04), cols[i % 7], { outline: 0.5 }), x, y, z, 0, (r() - 0.5) * 0.3, (r() - 0.5) * 0.08);
    if (i % 3 === 0) put(g, tmesh(G.torus(0.06, 0.012, Math.PI), '#1d1a24', { outline: 0 }), x, y + h / 2, z);
  }
  // the briefcase in the middle of the pile (nothing else shown)
  const bc = put(g, tmesh(rbox(0.46, 0.34, 0.12, 0.03), '#5e3020', { outline: 0.6, spec: 0.3 }), 0.05, 0.62, 0.05, 0, 0.15, 0);
  put(g, tmesh(G.torus(0.05, 0.01, Math.PI), '#2a1f1c', { outline: 0 }), 0.05, 0.8, 0.05, 0, 0.15, 0);
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), glow('#ffd58a')); lamp.position.set(0, 2.15, 0.2); g.add(lamp);
  return { group: g, briefcase: bc };
}

// ---------- 7. snowy wooded mountainside + village (Srbska Kamenice, Czechoslovakia) ----------
export function makeHill() {
  const g = new THREE.Group(), r = rng(101);
  const slope = (x, z) => -z * 0.32 + Math.sin(x * 0.08) * 2 + Math.cos(z * 0.11 + x * 0.05) * 1.2; // ground height: rises toward -z
  const geo = new THREE.PlaneGeometry(400, 400, 100, 100); geo.rotateX(-Math.PI / 2);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, slope(p.getX(i), p.getZ(i)));
  geo.computeVertexNormals();
  put(g, tmesh(geo, '#eef2f6', { outline: 0, fog: 0.6 }), 0, 0, 0);
  // forest: dense pines on the slope (fewer near the camera path at x ~ 0, z ~ 0)
  const trees = [];
  for (let i = 0; i < 150; i++) {
    const x = (r() - 0.5) * 120, z = -70 + r() * 90;
    if (x > -16 && x < 24 && z > -12 && z < 22) continue;
    const t = pine(200 + i, 6 + r() * 6, true, 2.2); t.position.set(x, slope(x, z) - 0.2, z); t.rotation.y = r() * 6; g.add(t); trees.push(t);
  }
  // near trees around the wreck (these bend when it hits)
  const near = [];
  for (const [x, z, h] of [[-3.5, -5, 9], [5, -7, 10], [-9, -1, 8], [9, 7, 9], [2, -10, 11], [-4.5, -10, 10], [9, -9, 12], [-10, -6, 10], [14, 0, 11], [-13, 8, 9], [16, 12, 10], [-6, 14, 8]]) {
    const t = pine(400 + near.length, h, true, 1.6); t.position.set(x, slope(x, z) - 0.2, z); g.add(t); near.push(t);
  }
  // the village down the valley (+z): houses with lit windows, a church, chimney smoke
  const vil = new THREE.Group(); g.add(vil);
  const smoke = [];
  for (let i = 0; i < 22; i++) {
    const x = (r() - 0.5) * 90, z = 50 + r() * 50, w = 5 + r() * 3, h = 4 + r() * 2;
    const y = slope(x, z);
    put(vil, tmesh(G.box(w, h, w * 0.8), ['#e3ddd0', '#d9b48c', '#c98d62'][i % 3], { outline: 2, fog: 0.6 }), x, y + h / 2, z);
    put(vil, tmesh(prism(w + 0.8, 3, w * 0.8 + 0.6), '#f4f6f8', { outline: 2, fog: 0.6 }), x, y + h, z);
    for (const s of [-1, 1]) put(vil, new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.0), glow('#ffd58a')), x + s * w * 0.25, y + h * 0.5, z - w * 0.4 - 0.02, 0, Math.PI, 0);
    if (i % 2 === 0) { put(vil, tmesh(G.box(0.6, 2, 0.6), '#6e4630', { outline: 1.5, fog: 0.6 }), x + w * 0.25, y + h + 2, z); for (let k = 0; k < 4; k++) { const s = tmesh(G.sphere(0.9, 12, 8), '#e6e2dc', { outline: 1.5, fog: 0.7 }); s.userData.base = V(x + w * 0.25, y + h + 3.4, z); s.userData.k = k; vil.add(s); smoke.push(s); } }
  }
  const cx = 6, cz = 70, cy = slope(cx, cz);
  put(vil, tmesh(G.box(7, 8, 12), '#e3ddd0', { outline: 2, fog: 0.6 }), cx, cy + 4, cz);
  put(vil, tmesh(G.box(3.4, 14, 3.4), '#e3ddd0', { outline: 2, fog: 0.6 }), cx, cy + 7, cz - 7);
  put(vil, tmesh(G.cyl(0, 2.3, 7, 8), '#4f7d6a', { outline: 2, fog: 0.6 }), cx, cy + 17.5, cz - 7);
  put(vil, tmesh(G.sphere(1.8, 12, 10), '#4f7d6a', { outline: 2, fog: 0.6 }), cx, cy + 14.6, cz - 7);
  // fence posts on the slope + a path
  for (let i = 0; i < 18; i++) { const x = -20 + i * 2.2, z = 22 + Math.sin(i) * 0.6; put(g, tmesh(G.box(0.15, 1.2, 0.15), '#4a3328', { outline: 1 }), x, slope(x, z) + 0.5, z); }
  // mountains far behind
  for (let i = 0; i < 9; i++) put(g, tmesh(G.cyl(0, 60 + r() * 40, 80 + r() * 40, 8), i % 2 ? '#c8d4de' : '#b6c4d0', { outline: 4, fog: 0.85 }), -260 + i * 65, 40, -260 - r() * 60);
  // the tail section (broken plane, tail only) lodged in the trees
  const wreck = makeDC9({ ol: 1.6, broken: true }); wreck.userData.front.visible = false;
  const wreckG = new THREE.Group(); wreckG.add(wreck); wreck.position.z = -10.5; g.add(wreckG);
  const snowPuffs = [];
  for (let i = 0; i < 22; i++) { const s = tmesh(G.sphere(1, 14, 10), '#f4f6f8', { outline: 1.2, fog: 0.4 }); s.userData.o = V((r() - 0.5) * 2, r(), (r() - 0.5) * 2).normalize(); s.userData.s = 0.8 + r() * 1.4; g.add(s); snowPuffs.push(s); }
  // snow mound in front of the tail
  for (let i = 0; i < 6; i++) { const x = -4 + i * 1.3, z = -1.2 + (i % 3) * 0.4; put(g, tmesh(G.sphere(1.6, 14, 10), '#f4f6f8', { outline: 1, fog: 0.5 }), x, slope(x, z) - 0.55, z, 0, 0, 0, 1.4, 0.45, 1.2); }
  // ambulance (far, coming up the path) with a blue light
  const amb = new THREE.Group(); g.add(amb);
  put(amb, tmesh(rbox(2.2, 2.0, 4.6, 0.25), '#f4efe6', { outline: 1.2, fog: 0.5 }), 0, 1.3, 0);
  put(amb, tmesh(G.box(2.24, 0.3, 4.62), '#c23a2c', { outline: 0, fog: 0.5 }), 0, 1.2, 0);
  for (const z of [-1.6, 1.6]) for (const s of [-1, 1]) put(amb, tmesh(G.cyl(0.42, 0.42, 0.3, 12), '#1d1a24', { outline: 0.6, fog: 0.5 }), s * 1.1, 0.42, z, 0, 0, Math.PI / 2);
  const blue = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), glow('#5fb8ff')); blue.position.set(0, 2.45, -0.8); amb.add(blue);
  const blueHalo = new THREE.Mesh(new THREE.SphereGeometry(0.9, 10, 8), glow('#5fb8ff', 0.2)); blueHalo.position.copy(blue.position); amb.add(blueHalo);
  amb.userData.light = [blue, blueHalo];
  // Bruno's coat on the snow (Vesna lies wrapped in it): a soft blanket shape
  const coat = new THREE.Group(); g.add(coat);
  put(coat, tmesh(rbox(0.6, 0.18, 1.3, 0.08), '#5e4a36', { outline: 0.6 }), 0, 0.09, 0);
  put(coat, tmesh(G.capsule(0.08, 0.5), '#5e4a36', { outline: 0.5 }), 0.32, 0.12, 0.1, Math.PI / 2, 0, 0.2);
  const bag = put(g, tmesh(rbox(0.36, 0.22, 0.18, 0.05), '#6e4630', { outline: 0.5 }), 0, 0, 0);
  return { group: g, slope, trees, near, wreck, wreckG, snowPuffs, smoke, amb, coat, bag };
}

// ---------- 8. hospital room: bed, window with a snowy town, flowers, IV stand, cards, wheelchair, bars ----------
export function makeHospital() {
  const g = new THREE.Group(), r = rng(121);
  const wall = part(-4, 0, 4, 3, 80, (c) => { c.fillStyle = '#dfeae2'; c.fillRect(-4, 0, 8, 3); c.fillStyle = '#a9c4b6'; c.fillRect(-4, 0, 8, 0.9); c.fillStyle = '#8fae9f'; c.fillRect(-4, 0.9, 8, 0.03); c.clearRect(0.6, 1.1, 1.6, 1.3); }, { fog: 0 });
  wall.position.set(0, 1.5, -2.5); g.add(wall);
  const lw = part(-5, 0, 5, 3, 60, (c) => { c.fillStyle = '#d6e3da'; c.fillRect(-5, 0, 10, 3); c.fillStyle = '#a9c4b6'; c.fillRect(-5, 0, 10, 0.9); }, { fog: 0 });
  lw.rotation.y = Math.PI / 2; lw.position.set(-3.2, 1.5, 2.0); g.add(lw);
  const floor = part(-5, -5, 5, 5, 50, (c) => { c.fillStyle = '#cfc9b8'; c.fillRect(-5, -5, 10, 10); c.fillStyle = '#bdb6a2'; for (let x = -5; x < 5; x += 0.4) for (let y = -5; y < 5; y += 0.4) if ((Math.round(x * 2.5) + Math.round(y * 2.5)) % 2) c.fillRect(x, y, 0.4, 0.4); }, { fog: 0 });
  floor.rotation.x = -Math.PI / 2; g.add(floor);
  // window with the snowy town outside
  for (const x of [0.6, 1.4, 2.2]) put(g, tmesh(G.box(0.07, 1.4, 0.07), '#f4efe6', { outline: 0.4 }), x, 1.75, -2.46);
  for (const y of [1.1, 2.4]) put(g, tmesh(G.box(1.7, 0.07, 0.07), '#f4efe6', { outline: 0.4 }), 1.4, y, -2.46);
  for (const s of [-1, 1]) put(g, tmesh(G.box(0.3, 1.8, 0.05), '#f3e8d4', { outline: 0.4 }), 1.4 + s * 1.0, 1.65, -2.4);
  const town = new THREE.Group(); town.position.set(1.4, -4, -14); g.add(town);
  for (let i = 0; i < 26; i++) { const x = (r() - 0.5) * 26, z = -r() * 16, w = 2 + r() * 2.5, h = 2 + r() * 4; put(town, tmesh(G.box(w, h, 3), ['#e3ddd0', '#d9b48c', '#c98d62'][i % 3], { outline: 1.5, fog: 0.6 }), x, h / 2, z); put(town, tmesh(prism(w + 0.4, 1.4, 3.4), '#f4f6f8', { outline: 1.5, fog: 0.6 }), x, h, z); }
  for (let i = 0; i < 8; i++) { const t = pine(800 + i, 4 + r() * 3, true, 1.2); t.position.set(-12 + i * 3.5, 0, -3 - r() * 4); town.add(t); }
  // bed: frame, mattress, blanket, pillow, rails
  const bed = new THREE.Group(); bed.position.set(-0.6, 0, -0.4); g.add(bed);
  put(bed, tmesh(rbox(1.0, 0.1, 2.1, 0.03), '#b9c3bd', { outline: 0.6 }), 0, 0.5, 0);
  for (const [x, z] of [[-0.45, -1.0], [0.45, -1.0], [-0.45, 1.0], [0.45, 1.0]]) put(bed, tmesh(G.cyl(0.03, 0.03, 0.5), '#8f9aa0', { outline: 0.4 }), x, 0.25, z);
  put(bed, tmesh(G.box(1.0, 0.8, 0.05), '#b9c3bd', { outline: 0.5 }), 0, 0.85, -1.05);
  put(bed, tmesh(rbox(0.95, 0.15, 2.0, 0.06), '#f4efe6', { outline: 0.5 }), 0, 0.62, 0);
  put(bed, tmesh(rbox(0.6, 0.14, 0.38, 0.07), '#f4f6f8', { outline: 0.5 }), 0, 0.74, -0.78);
  const blanket = put(bed, tmesh(rbox(1.0, 0.1, 1.35, 0.05), '#9cc7cf', { outline: 0.5 }), 0, 0.74, 0.3);
  put(bed, tmesh(G.box(1.0, 0.012, 0.1), '#f4efe6', { outline: 0 }), 0, 0.8, -0.35);
  // IV stand, side table with flowers + cards + radio, chair, curtain rail, wheelchair, physio bars, door
  put(g, tmesh(G.cyl(0.015, 0.015, 1.9), '#8f9aa0', { outline: 0.4 }), -1.35, 0.95, -1.0);
  put(g, tmesh(G.cyl(0.25, 0.25, 0.02, 5), '#8f9aa0', { outline: 0.4 }), -1.35, 0.02, -1.0);
  put(g, tmesh(rbox(0.12, 0.2, 0.05, 0.03), '#e3ecef', { outline: 0.4 }), -1.35, 1.75, -1.0);
  put(g, tmesh(rbox(0.5, 0.6, 0.45, 0.02), '#e3ddd0', { outline: 0.5 }), 0.3, 0.3, -1.3);
  put(g, tmesh(G.cyl(0.07, 0.05, 0.22, 14), '#5f9b98', { outline: 0.4 }), 0.22, 0.72, -1.35);
  for (let i = 0; i < 7; i++) put(g, tmesh(G.sphere(0.05, 10, 8), ['#e8743b', '#f5cf5a', '#d8452f', '#c9a0c0'][i % 4], { outline: 0.3 }), 0.22 + Math.cos(i) * 0.07, 0.9 + (i % 2) * 0.05, -1.35 + Math.sin(i) * 0.07);
  for (let i = 0; i < 3; i++) put(g, tmesh(G.box(0.1, 0.13, 0.005), ['#f5cf5a', '#9cc7cf', '#e8743b'][i], { outline: 0.25 }), 0.38 + i * 0.07, 0.66, -1.2 - i * 0.04, -0.2, 0.3 - i * 0.2, 0);
  put(g, tmesh(rbox(0.5, 0.06, 0.5, 0.02), '#8a5a3c', { outline: 0.5 }), 0.9, 0.46, 0.5);
  put(g, tmesh(rbox(0.5, 0.5, 0.05, 0.02), '#8a5a3c', { outline: 0.5 }), 0.9, 0.74, 0.73);
  for (const [x, z] of [[0.7, 0.3], [1.1, 0.3], [0.7, 0.7], [1.1, 0.7]]) put(g, tmesh(G.box(0.04, 0.46, 0.04), '#4a3328', { outline: 0.4 }), x, 0.23, z);
  put(g, tmesh(G.cyl(0.015, 0.015, 3), '#8f9aa0', { outline: 0.3 }), -0.6, 2.6, 0.9, 0, 0, Math.PI / 2);
  for (let i = 0; i < 6; i++) put(g, tmesh(G.box(0.25, 1.7, 0.03), '#f3e8d4', { outline: 0.3 }), -2.0 + i * 0.12, 1.75, 0.9, 0, 0.5, 0);
  const wc = new THREE.Group(); wc.position.set(1.6, 0, -0.6); wc.rotation.y = -0.6; g.add(wc);
  for (const s of [-1, 1]) put(wc, tmesh(G.torus(0.3, 0.025), '#3a4048', { outline: 0.4 }), s * 0.28, 0.3, 0, 0, Math.PI / 2, 0);
  put(wc, tmesh(rbox(0.5, 0.06, 0.45, 0.02), '#26364f', { outline: 0.4 }), 0, 0.48, 0);
  put(wc, tmesh(rbox(0.5, 0.5, 0.05, 0.02), '#26364f', { outline: 0.4 }), 0, 0.75, -0.22, -0.1);
  // physio parallel bars along the side wall (for "she fights")
  const bars = new THREE.Group(); bars.position.set(-2.4, 0, 2.8); g.add(bars);
  for (const s of [-1, 1]) { put(bars, tmesh(G.cyl(0.025, 0.025, 2.6), '#d9dcd6', { outline: 0.4, spec: 0.5 }), s * 0.35, 0.95, 0, Math.PI / 2); for (const z of [-1.2, 1.2]) put(bars, tmesh(G.cyl(0.03, 0.03, 0.95), '#8f9aa0', { outline: 0.4 }), s * 0.35, 0.47, z); }
  put(bars, tmesh(G.box(1.0, 0.03, 2.8), '#5f9b98', { outline: 0.4 }), 0, 0.015, 0);
  // a nurse in the background + a doctor at the door
  const nurse = makeExtra(1201, { coat: '#f4efe6', trousers: '#f4efe6', hair: '#7a5a3a', hat: '#f4efe6' }); nurse.position.set(1.9, 0, 1.4); nurse.rotation.y = -2.4; g.add(nurse);
  const doc = makeExtra(1202, { coat: '#f4efe6', trousers: '#3a4752', hair: '#4a3328' }); doc.position.set(-2.6, 0, 4.8); doc.rotation.y = 2.4; g.add(doc);
  const door = part(-0.5, 0, 0.5, 2.1, 100, (c) => { c.fillStyle = '#9a8f84'; c.fillRect(-0.5, 0, 1, 2.1); c.fillStyle = '#e3ecef'; c.fillRect(-0.3, 1.3, 0.6, 0.5); }, { fog: 0 });
  door.rotation.y = Math.PI / 2; door.position.set(-3.18, 1.05, 4.4); g.add(door);
  return { group: g, bed, blanket, bars, nurse, doc };
}

// ---------- 9. map desk: Europe paper map (route Stockholm - Copenhagen - Zagreb - Belgrade), props,
// the newspaper (2009 claim) and the record book ----------
const LL = { STOCKHOLM: [18.07, 59.33], COPENHAGEN: [12.57, 55.68], ZAGREB: [15.98, 45.81], BELGRADE: [20.46, 44.79], CRASH: [14.35, 50.83] };
export const eu = ([lon, lat]) => V((lon - 16) * 0.13, 0.002, -(lat - 52) * 0.2);
export function makeMapDesk() {
  const g = new THREE.Group();
  const desk = part(-3, -2, 3, 2, 60, (c) => { const rr = rng(4); c.fillStyle = '#5b3d31'; c.fillRect(-3, -2, 6, 4); for (let y = -2; y < 2; y += 0.04) line(c, [[-3, y], [3, y + (rr() - 0.5) * 0.02]], 0.006, '#4a3328', rr); }, { fog: 0 });
  desk.rotation.x = -Math.PI / 2; desk.position.y = -0.01; g.add(desk);
  // the map: rough coastlines (stylised), countries tinted, the iron curtain line hidden; labels for the route
  const LAND = [
    // Scandinavia (Norway + Sweden)
    [[5, 58], [7, 62], [11, 64], [14, 67], [18, 69.5], [25, 70.5], [28, 69], [24, 66], [21, 65], [17, 62], [17.5, 60.5], [19, 59.8], [16.5, 57], [14, 55.4], [12.8, 55.6], [12, 57], [11, 59], [8, 58], [5, 58]],
    // Denmark (Jutland) + Zealand
    [[8.1, 55.5], [8.6, 57.1], [10.6, 57.7], [10.4, 56.2], [9.8, 55.0], [8.6, 54.9]],
    [[11.0, 55.3], [12.6, 56.0], [12.5, 55.2], [11.8, 54.9]],
    // continent
    [[-9, 43.5], [-1.5, 43.5], [-1, 46.5], [-4.5, 48.5], [1.5, 50.9], [4, 51.4], [6, 53.4], [8.6, 54.9], [9.9, 54.6], [11, 54], [14, 54], [18.5, 54.6], [21, 55.3], [21, 57], [24, 57.5], [24, 59.5], [28, 60], [31, 60], [31, 40], [26, 40.8], [23, 40], [24, 38], [22, 36.7], [20, 39.8], [19.5, 41.8], [16, 43.4], [13.6, 45.4], [12.4, 45.4], [13.8, 44], [16, 41.4], [18.5, 40.2], [15.7, 38], [12.5, 41.7], [10.2, 43.9], [7.5, 43.8], [3, 43.2], [3.2, 41.9], [0, 39], [-0.5, 37.6], [-5.6, 36], [-9, 37], [-9, 43.5]],
    // Britain
    [[-5.5, 50], [1.4, 51.1], [1.7, 52.7], [0, 53.5], [-1.6, 55.5], [-2, 57.7], [-5, 58.6], [-6, 56.5], [-5, 54.8], [-3, 53.4], [-4.6, 52.8], [-5.3, 51.7]],
    // Finland coast (partial)
    [[21.5, 61], [22, 63.5], [25, 65], [28, 66], [30, 63], [28, 60.5], [23, 60]],
  ];
  const BORDERS = [[[6, 53.4], [6.5, 50.3], [8.2, 49], [7.5, 47.6], [10.5, 47.5], [13, 47.5], [13.8, 48.7], [12.1, 50.3], [14.8, 50.9], [16.4, 50.6], [18.8, 49.5], [22.5, 49.1], [22.7, 47.9]], [[13.6, 45.4], [16.5, 46.5], [19, 46.1], [22.7, 44.5], [22.5, 42.3], [20.6, 41.9], [19.4, 41.8]], [[12.1, 50.3], [14.3, 51]]];
  const map = part(-2.0, -1.6, 2.0, 2.4, 400, (c) => {
    const rr = rng(6);
    c.fillStyle = '#e9dcc0'; c.fillRect(-2.0, -1.6, 4, 4);
    c.fillStyle = '#a9cdd1'; c.fillRect(-1.92, -1.52, 3.84, 3.84);
    const P = (ll) => { const v = eu(ll); return [v.x, -v.z]; };
    for (const poly of LAND) { c.beginPath(); poly.forEach((ll, i) => { const [x, y] = P(ll); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.closePath(); c.fillStyle = '#e8d7ae'; c.fill(); c.lineWidth = 0.012; c.strokeStyle = '#6e4630'; c.stroke(); }
    c.setLineDash([0.03, 0.02]); c.lineWidth = 0.008; c.strokeStyle = '#8a5a3c';
    for (const b of BORDERS) { c.beginPath(); b.forEach((ll, i) => { const [x, y] = P(ll); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.stroke(); }
    c.setLineDash([]);
    // Czechoslovakia tinted (where the plane came down)
    c.globalAlpha = 0.25; c.fillStyle = '#c98d62'; c.beginPath(); [[12.1, 50.3], [14.3, 51], [16.4, 50.6], [18.8, 49.5], [22.5, 49.1], [22.1, 48.4], [18.8, 47.8], [17, 48], [15, 48.8], [13.8, 48.7], [12.1, 50.3]].forEach((ll, i) => { const [x, y] = P(ll); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.fill(); c.globalAlpha = 1;
    for (let i = 0; i < 40; i++) { c.globalAlpha = 0.08; c.fillStyle = '#6e4630'; c.beginPath(); c.arc((rr() - 0.5) * 3.8, rr() * 3.8 - 1.5, 0.05 + rr() * 0.1, 0, 7); c.fill(); }
    c.globalAlpha = 1;
    const lab = (k, name, dx, dy) => { const [x, y] = P(LL[k]); c.fillStyle = '#1a1720'; c.beginPath(); c.arc(x, y, 0.022, 0, 7); c.fill(); txt(c, name, x + dx, y + dy, 0.075, '#1a1720'); };
    lab('STOCKHOLM', 'STOCKHOLM', 0.05, 0.08); lab('COPENHAGEN', 'COPENHAGEN', -0.2, 0.08); lab('ZAGREB', 'ZAGREB', -0.15, -0.07); lab('BELGRADE', 'BELGRADE', 0.12, -0.08);
    txt(c, 'CZECHOSLOVAKIA', P([17.2, 49.2])[0], P([17.2, 49.2])[1], 0.05, '#6e4630');
    txt(c, 'EUROPE  1972', -1.3, 2.18, 0.1, '#6e4630');
  }, { fog: 0 });
  map.rotation.x = -Math.PI / 2; map.position.set(0, 0, -0.4); g.add(map);
  // route tube (grows) + plane marker + crash X
  const pts = [LL.STOCKHOLM, LL.COPENHAGEN, LL.CRASH, LL.ZAGREB, LL.BELGRADE].map((ll) => eu(ll).add(V(0, 0.01, 0)));
  const curve = new THREE.CatmullRomCurve3([pts[0], pts[0].clone().lerp(pts[1], 0.5).add(V(0, 0.05, 0)), pts[1], pts[1].clone().lerp(pts[2], 0.5).add(V(0, 0.06, 0)), pts[2], pts[2].clone().lerp(pts[3], 0.5).add(V(0, 0.05, 0)), pts[3], pts[3].clone().lerp(pts[4], 0.5).add(V(0, 0.03, 0)), pts[4]]);
  const route = new THREE.Mesh(new THREE.TubeGeometry(curve, 240, 0.012, 8), glow('#d8452f')); g.add(route);
  route.geometry.setDrawRange(0, 0);
  const total = route.geometry.index.count;
  const marker = new THREE.Group(); g.add(marker);
  const mp = makeDC9({ ol: 0.25, fog: 0 }); mp.scale.setScalar(0.006); mp.rotation.y = Math.PI; marker.add(mp);
  const X = new THREE.Group(); X.position.copy(eu(LL.CRASH)).add(V(0, 0.01, 0)); g.add(X);
  for (const a of [0.785, -0.785]) put(X, new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.012, 0.03), glow('#1a1720')), 0, 0, 0, 0, a, 0);
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.06, 0.08, 40), new THREE.MeshBasicMaterial({ color: '#d8452f', transparent: true, side: THREE.DoubleSide })); ring.rotation.x = -Math.PI / 2; X.add(ring);
  // props round the map: coffee cup, pen, compass, passport, photo, lamp, books
  put(g, tmesh(G.cyl(0.1, 0.085, 0.16, 20), '#f4efe6', { outline: 0.5 }), 1.6, 0.08, -0.9);
  put(g, tmesh(G.cyl(0.085, 0.085, 0.005, 20), '#5b3d31', { outline: 0 }), 1.6, 0.155, -0.9);
  put(g, tmesh(G.torus(0.04, 0.012), '#f4efe6', { outline: 0.3 }), 1.71, 0.08, -0.9, 0, 0, Math.PI / 2);
  put(g, tmesh(G.capsule(0.012, 0.3), '#2c4a7a', { outline: 0.3 }), 1.3, 0.015, 0.4, Math.PI / 2, 0, 0.6);
  put(g, tmesh(G.cyl(0.12, 0.12, 0.03, 24), '#a06a49', { outline: 0.4 }), -1.7, 0.015, 1.2);
  put(g, tmesh(rbox(0.22, 0.02, 0.32, 0.01), '#7c2f2a', { outline: 0.4 }), -1.6, 0.01, -1.1, 0, 0.3, 0);
  put(g, tmesh(rbox(0.3, 0.01, 0.22, 0.005), '#f4efe6', { outline: 0.3 }), 1.75, 0.006, 1.0, 0, -0.4, 0);
  for (let i = 0; i < 4; i++) put(g, tmesh(rbox(0.6, 0.12, 0.42, 0.02), ['#2f6267', '#b8533a', '#e0b25a', '#5a4a6a'][i], { outline: 0.5 }), -2.3, 0.06 + i * 0.12, 0.2, 0, (i % 2) * 0.12, 0);
  put(g, tmesh(G.cyl(0.02, 0.02, 0.8), '#2a2226', { outline: 0.4 }), 2.4, 0.4, -1.4);
  put(g, tmesh(G.cyl(0.1, 0.25, 0.22, 20), '#2f6267', { outline: 0.4 }), 2.3, 0.82, -1.3, 0, 0, 0.5);
  // newspaper (the 2009 low-altitude claim), folded
  const news = new THREE.Group(); news.position.set(0.9, 0.01, 1.15); news.rotation.y = -0.25; g.add(news);
  const np = part(-0.45, -0.32, 0.45, 0.32, 700, (c) => {
    c.fillStyle = '#efe8d8'; c.fillRect(-0.45, -0.32, 0.9, 0.64);
    txt(c, 'THE DAILY REPORT  -  2009', 0, 0.27, 0.04, '#1a1720');
    c.fillStyle = '#1a1720'; c.fillRect(-0.42, 0.235, 0.84, 0.004);
    txt(c, 'DID THE PLANE', 0, 0.15, 0.085, '#1a1720'); txt(c, 'BREAK UP LOWER?', 0, 0.05, 0.085, '#1a1720');
    c.fillStyle = '#b9b1a0'; c.fillRect(-0.42, -0.28, 0.4, 0.26);
    for (let i = 0; i < 9; i++) { c.fillStyle = '#8a8478'; c.fillRect(0.02, -0.03 - i * 0.028, 0.38, 0.01); }
  }, { fog: 0 });
  np.rotation.x = -Math.PI / 2; news.add(np);
  // the record book: cover + two pages, opens (book.userData.open(k))
  const book = new THREE.Group(); book.position.set(-0.2, 0.01, 1.1); g.add(book);
  put(book, tmesh(rbox(0.62, 0.05, 0.84, 0.01), '#7c2f2a', { outline: 0.6 }), 0.31, 0.025, 0);
  const leftCover = new THREE.Group(); book.add(leftCover);
  put(leftCover, tmesh(rbox(0.62, 0.05, 0.84, 0.01), '#7c2f2a', { outline: 0.6 }), -0.31, 0.025, 0);
  const coverTxt = part(-0.28, -0.38, 0.28, 0.38, 500, (c) => { c.fillStyle = '#7c2f2a'; c.fillRect(-0.28, -0.38, 0.56, 0.76); txt(c, 'WORLD', 0, 0.12, 0.11, '#f5cf5a'); txt(c, 'RECORDS', 0, 0, 0.09, '#f5cf5a'); c.strokeStyle = '#f5cf5a'; c.lineWidth = 0.01; c.strokeRect(-0.24, -0.34, 0.48, 0.68); }, { fog: 0 });
  coverTxt.rotation.x = Math.PI / 2; coverTxt.position.set(-0.31, -0.002, 0); leftCover.add(coverTxt); coverTxt.rotation.z = Math.PI;
  const pageR = part(-0.29, -0.4, 0.29, 0.4, 900, (c) => {
    c.fillStyle = '#f6efe0'; c.fillRect(-0.29, -0.4, 0.58, 0.8);
    txt(c, 'HIGHEST FALL', 0, 0.3, 0.05, '#7c2f2a'); txt(c, 'SURVIVED WITHOUT', 0, 0.24, 0.05, '#7c2f2a'); txt(c, 'A PARACHUTE', 0, 0.18, 0.05, '#7c2f2a');
    txt(c, '10,160 m', 0, 0.04, 0.11, '#1a1720'); txt(c, 'VESNA VULOVIĆ', 0, -0.08, 0.05, '#1a1720'); txt(c, '26 JANUARY 1972', 0, -0.14, 0.035, '#6e4630');
    for (let i = 0; i < 5; i++) { c.fillStyle = '#c9bfa8'; c.fillRect(-0.22, -0.22 - i * 0.03, 0.44, 0.008); }
  }, { fog: 0 });
  pageR.rotation.x = -Math.PI / 2; pageR.position.set(0.31, 0.052, 0); book.add(pageR);
  const pageL = part(-0.29, -0.4, 0.29, 0.4, 300, (c) => { c.fillStyle = '#f6efe0'; c.fillRect(-0.29, -0.4, 0.58, 0.8); for (let i = 0; i < 18; i++) { c.fillStyle = '#c9bfa8'; c.fillRect(-0.22, 0.3 - i * 0.035, 0.44, 0.008); } }, { fog: 0 });
  pageL.rotation.x = Math.PI / 2; pageL.position.set(-0.31, 0.052, 0); leftCover.add(pageL); pageL.rotation.z = Math.PI;
  book.userData.open = (k) => { leftCover.rotation.z = -Math.PI * (1 - k); pageL.visible = k > 0.5; coverTxt.visible = k < 0.5; };
  return {
    group: g, route, marker, X, ring, news, book, pts, curve,
    travel(k) { const n = Math.floor(total * Math.max(0, Math.min(1, k)) / 3) * 3; route.geometry.setDrawRange(0, n); const p = curve.getPointAt(Math.max(0.001, Math.min(0.999, k))); const p2 = curve.getPointAt(Math.min(1, Math.max(0.001, k) + 0.01)); marker.position.copy(p).add(V(0, 0.02, 0)); marker.lookAt(p2.add(V(0, 0.02, 0))); marker.rotateY(Math.PI); },
    kAt: (name) => { const target = eu(LL[name]); let best = 0, bd = 1e9; for (let i = 0; i <= 400; i++) { const d = curve.getPointAt(i / 400).distanceTo(target); if (d < bd) { bd = d; best = i / 400; } } return best; },
  };
}

// ---------- the sky set: sea of clouds below, distant snowy peaks, the plane cruising ----------
export function makeSkySet(cloud3d) {
  const g = new THREE.Group(), r = rng(141);
  const deck = [];
  for (let i = 0; i < 70; i++) {
    const c = cloud3d(1400 + i, { outline: 14, fog: 0.35, puffs: 7 });
    const a = r() * Math.PI * 2, d = 40 + r() * 900;
    c.position.set(Math.cos(a) * (d + 120), -190 - r() * 40, Math.sin(a) * (d + 120)); c.scale.setScalar(40 + r() * 50); c.rotation.y = r() * 6;
    g.add(c); deck.push(c);
  }
  // a flat cloud floor under the puffs so there is no gap
  put(g, tmesh(G.cyl(1400, 1400, 4, 48), '#f3ede2', { outline: 0, fog: 0.5 }), 0, -225, 0);
  for (let i = 0; i < 10; i++) put(g, tmesh(G.cyl(0, 120 + r() * 60, 160 + r() * 60, 7), '#e9eef3', { outline: 6, fog: 0.8 }), -1200 + i * 260, -170, -1100 - r() * 200);
  // high wisps (thin stretched puffs) for depth above
  for (let i = 0; i < 12; i++) { const c = cloud3d(1500 + i, { outline: 10, fog: 0.5, puffs: 5 }); c.position.set((r() - 0.5) * 1400, 120 + r() * 60, -300 - r() * 700); c.scale.set(90, 18, 40); g.add(c); }
  return { group: g, deck };
}
