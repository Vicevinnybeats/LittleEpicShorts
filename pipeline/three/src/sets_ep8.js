// 3D toon sets for Day 8 (Laura Buxton, 2001: a ten-year-old in Staffordshire lets a red balloon go with a card,
// it lands 140 miles south in a hedge on a farm in Wiltshire, the farmer next door gives it to another Laura Buxton).
// Owner rules: dense backgrounds, no faces in clouds or skies, no brand logos (the bin, the car, the mug are plain),
// no flags. The address on the card is a scribble, never a real address.
// Reusable later: English terrace town with bottle kilns, back garden kit (fences, swing, shed, rotary airer),
// thatched cottage, farm lane with hedgerows, patchwork countryside from the air, map table, red balloon + tag,
// toon animals (black Labrador, grey rabbit, guinea pig), wheelie bin, 2001 hatchback.
import * as THREE from 'three';
import { rng } from './draw.js';
import { part } from './layer.js';
import { tmesh, tinst, G, rbox } from './toon.js';
import { TEX } from './textures.js';
import { put, txt } from './sets_ep3.js';
import { makeExtra } from './sets_ep2.js';
import { cloud3d } from './sets3d.js';
import { terrain, forest } from './sets_ep4.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const glow = (col, op = 1, add = false) => new THREE.MeshBasicMaterial({ color: col, transparent: op < 1 || add, opacity: op, depthWrite: !(op < 1 || add), blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, fog: false });
const M4 = (x, y, z, sx, sy, sz, ry = 0, rx = 0, rz = 0) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(sx, sy, sz));
function gable(w, wallH, h, d) { // body with gable ends in the x-y plane, depth along z, floor at y 0
  const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, wallH); s.lineTo(0, wallH + h); s.lineTo(-w / 2, wallH); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return g;
}
function prism(w, h, d) { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return g; }
// a ground layer painted in WORLD x/z metres (part() paints x/y; a flat plane maps y to -z)
function groundPart(x0, z0, x1, z1, ppm, draw, y = 0.02, opts = { fog: 0.5 }) {
  const m = part(x0, -z1, x1, -z0, ppm, (c) => { c.save(); c.scale(1, -1); draw(c); c.restore(); }, opts);
  m.rotation.x = -Math.PI / 2; m.position.set((x0 + x1) / 2, y, (z0 + z1) / 2); return m;
}
const line = (pts, col = '#2a2426') => new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: col }));

// ===================== BALLOON + CARD =====================
// The tag: "Please return to / LAURA BUXTON" + a scribbled address. k = how much is written (0..1). 16 x 10 cm.
export function drawCard(c, k = 1) {
  c.fillStyle = '#f6f0dc'; c.beginPath(); c.moveTo(-0.08, -0.05); c.lineTo(0.065, -0.05); c.lineTo(0.08, -0.035); c.lineTo(0.08, 0.035); c.lineTo(0.065, 0.05); c.lineTo(-0.08, 0.05); c.closePath(); c.fill();
  c.strokeStyle = '#c8b890'; c.lineWidth = 0.0015; c.stroke();
  c.fillStyle = '#c8b890'; c.beginPath(); c.arc(0.066, 0, 0.007, 0, 7); c.fill(); c.fillStyle = '#e8dfc4'; c.beginPath(); c.arc(0.066, 0, 0.004, 0, 7); c.fill();
  c.strokeStyle = '#d6cdb4'; c.lineWidth = 0.0008; for (let y = -0.034; y < 0.04; y += 0.017) { c.beginPath(); c.moveTo(-0.072, y); c.lineTo(0.052, y); c.stroke(); }
  const pen = '#2a3a8a';
  const write = (s, x, y, size, k0, k1, font) => {
    const kk = Math.max(0, Math.min(1, (k - k0) / (k1 - k0))); if (kk <= 0) return;
    c.save(); c.beginPath(); c.rect(-0.08, y - size, 0.075 + x + 0.13 * kk, size * 2); c.clip();
    c.save(); c.translate(x, y); c.scale(1, -1); c.rotate(-0.03); c.fillStyle = pen; c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = font; c.scale(size / 100, size / 100); c.fillText(s, 0, 0); c.restore();
    c.restore();
  };
  write('Please return to', -0.07, 0.03, 0.013, 0.0, 0.3, 'italic 600 100px Poppins');
  write('LAURA BUXTON', -0.07, 0.009, 0.019, 0.3, 0.62, '800 100px Poppins');
  // the address: a scribble only (never a real address)
  const kk = Math.max(0, Math.min(1, (k - 0.65) / 0.35));
  if (kk > 0) {
    c.strokeStyle = pen; c.lineWidth = 0.0018; c.lineJoin = 'round';
    for (let l = 0; l < 2; l++) { const y = -0.013 - l * 0.017, len = (l ? 0.085 : 0.11) * Math.max(0, Math.min(1, kk * 2 - l)); if (len <= 0) continue; c.beginPath(); for (let x = 0; x <= len; x += 0.002) c.lineTo(-0.07 + x, y + 0.004 * Math.sin(x * 520) * Math.sin(x * 97 + l)); c.stroke(); }
  }
}
export function makeCard(ppm = 4200) {
  const m = part(-0.08, -0.05, 0.08, 0.05, ppm, (c) => drawCard(c, 1), { fog: 0.2, side: THREE.DoubleSide });
  m.userData.write = (k) => { const q = Math.round(k * 60) / 60; if (m.userData.k === q) return; m.userData.k = q; m.userData.redraw((c) => drawCard(c, q)); };
  m.userData.k = 1;
  return m;
}
// red balloon (origin = balloon centre), knot, ribbon down to a card. userData.sway(t), .squash(s 0..1 = deflating)
export function makeBalloon({ card = true, len = 1.1, col = '#d8282c' } = {}) {
  const g = new THREE.Group();
  const geo = new THREE.SphereGeometry(0.16, 32, 24); const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i); const k = 1 + 0.12 * (y / 0.16); p.setXYZ(i, p.getX(i) * k, y * 1.18, p.getZ(i) * k); }
  geo.computeVertexNormals();
  const ball = tmesh(geo, col, { outline: 0.7, spec: 0.6 }); g.add(ball);
  const shine = new THREE.Mesh(G.sphere(0.035, 12, 8), glow('#ffd6d0', 0.8)); shine.position.set(-0.07, 0.08, 0.12); shine.scale.set(0.7, 1.3, 0.5); g.add(shine);
  put(g, tmesh(G.cyl(0.012, 0.026, 0.03, 10), col, { outline: 0.4 }), 0, -0.2, 0);
  const rib = new THREE.Group(); rib.position.set(0, -0.215, 0); g.add(rib);
  const pts = []; for (let i = 0; i <= 16; i++) pts.push(V(0, -i / 16 * len, 0));
  const rl = line(pts, '#f2efe6'); rib.add(rl);
  let tag = null;
  if (card) { tag = makeCard(2400); tag.position.set(0.055, -len - 0.045, 0); tag.rotation.z = Math.PI / 2 - 0.15; rib.add(tag); }
  g.userData = {
    ball, rib, tag, shine,
    sway(t, amp = 1) { const a = amp * 0.25 * Math.sin(t * 1.7), b = amp * 0.18 * Math.sin(t * 1.1 + 1); const pp = rl.geometry.attributes.position; for (let i = 0; i <= 16; i++) { const f = i / 16; pp.setXYZ(i, Math.sin(f * 2.5 + t * 2.2) * 0.04 * f * amp + a * f * f * 0.4, -f * len, b * f * f * 0.4); } pp.needsUpdate = true; if (tag) { tag.position.set(0.055 + a * 0.4, -len - 0.045, b * 0.4); tag.rotation.y = Math.sin(t * 1.3) * 0.6 * amp; } g.rotation.z = 0.06 * Math.sin(t * 0.9) * amp; },
    squash(s) { ball.scale.set(1 - 0.35 * s, 1 - 0.5 * s, 1 - 0.35 * s); shine.visible = s < 0.5; },
  };
  return g;
}
// the popped balloon: a crumpled red rubber scrap + knot + ribbon + the card
export function makePopped() {
  const g = new THREE.Group(), R = rng(81);
  const geo = new THREE.IcosahedronGeometry(0.06, 2); const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const v = V(p.getX(i), p.getY(i), p.getZ(i)); v.multiplyScalar(1 + 0.45 * Math.sin(v.x * 90 + 1) * Math.cos(v.z * 70)); v.y *= 0.45; p.setXYZ(i, v.x, v.y, v.z); }
  geo.computeVertexNormals();
  put(g, tmesh(geo, '#c8242a', { outline: 0.4 }), 0, 0, 0);
  for (let i = 0; i < 3; i++) put(g, tmesh(G.box(0.05, 0.004, 0.022), '#c8242a', { outline: 0.2 }), (R() - 0.5) * 0.08, -0.01, (R() - 0.5) * 0.08, R(), R() * 3, R());
  put(g, tmesh(G.cyl(0.01, 0.02, 0.025, 8), '#c8242a', { outline: 0.3 }), 0.06, 0.0, 0.02, 0, 0, 1.2);
  const rl = line([V(0.07, 0, 0.02), V(0.15, -0.1, 0.05), V(0.2, -0.25, 0.02), V(0.22, -0.34, 0)], '#f2efe6'); g.add(rl);
  const tag = makeCard(2400); tag.position.set(0.23, -0.39, 0); tag.rotation.z = Math.PI / 2 - 0.25; g.add(tag);
  g.userData = { tag };
  return g;
}

// ===================== ANIMALS =====================
const eye = (parent, x, y, z, r = 0.014) => { put(parent, tmesh(G.sphere(r, 12, 10), '#1a1416', { outline: 0 }), x, y, z); put(parent, new THREE.Mesh(G.sphere(r * 0.35, 8, 6), glow('#ffffff')), x + r * 0.3, y + r * 0.35, z + r * 0.7); };
// black Labrador (standing or sitting), faces +z. userData.anim(t, {sit, wag, pant, tilt})
export function makeDog(col = '#26222a', collar = '#c8322c') {
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const D = '#1a171d';
  const torso = put(body, tmesh(G.capsule(0.15, 0.34), col, { outline: 0.8 }), 0, 0.5, 0, Math.PI / 2, 0, 0);
  put(body, tmesh(G.sphere(0.16, 20, 14), col, { outline: 0.8 }), 0, 0.53, 0.2, 0, 0, 0, 1, 1.05, 1);
  const legs = [];
  for (const [x, z] of [[-0.09, 0.22], [0.09, 0.22], [-0.09, -0.2], [0.09, -0.2]]) { const L = new THREE.Group(); L.position.set(x, 0.42, z); body.add(L); put(L, tmesh(G.capsule(0.045, 0.3), col, { outline: 0.6 }), 0, -0.2, 0); put(L, tmesh(G.sphere(0.05, 10, 8), D, { outline: 0.4 }), 0, -0.4, 0.02, 0, 0, 0, 1, 0.6, 1.3); legs.push(L); }
  const neck = new THREE.Group(); neck.position.set(0, 0.62, 0.3); body.add(neck);
  put(neck, tmesh(G.cyl(0.085, 0.1, 0.18, 14), col, { outline: 0.6 }), 0, 0.05, 0, 0.5, 0, 0);
  put(neck, tmesh(G.torus(0.088, 0.016), collar, { outline: 0.3 }), 0, 0.04, 0.0, Math.PI / 2 + 0.5, 0, 0); put(neck, tmesh(G.sphere(0.018, 8, 6), '#e8c86a', { outline: 0.2 }), 0, -0.01, 0.09);
  const head = new THREE.Group(); head.position.set(0, 0.16, 0.06); neck.add(head);
  put(head, tmesh(G.sphere(0.115, 20, 16), col, { outline: 0.8 }), 0, 0, 0, 0, 0, 0, 1, 0.95, 1.05);
  put(head, tmesh(rbox(0.12, 0.09, 0.14, 0.04), col, { outline: 0.7 }), 0, -0.035, 0.12);
  put(head, tmesh(G.sphere(0.028, 12, 10), '#0e0c10', { outline: 0.3 }), 0, -0.01, 0.195);
  put(head, new THREE.Mesh(G.sphere(0.009, 8, 6), glow('#8a8a90')), 0.008, 0.0, 0.22);
  const tongue = put(head, tmesh(G.box(0.045, 0.008, 0.06), '#e06a7a', { outline: 0.3 }), 0, -0.085, 0.15, 0.5, 0, 0);
  for (const s of [-1, 1]) { put(head, tmesh(G.sphere(0.02, 12, 10), '#4a3022', { outline: 0 }), s * 0.05, 0.03, 0.095); put(head, new THREE.Mesh(G.sphere(0.0075, 8, 6), glow('#ffffff')), s * 0.05 + 0.006, 0.037, 0.112); }
  const ears = [-1, 1].map((s) => { const e = new THREE.Group(); e.position.set(s * 0.095, 0.05, -0.01); head.add(e); put(e, tmesh(G.sphere(0.06, 12, 10), D, { outline: 0.5 }), s * 0.02, -0.06, 0, 0, 0, s * 0.2, 0.45, 1.2, 0.85); return e; });
  const tail = new THREE.Group(); tail.position.set(0, 0.56, -0.33); body.add(tail); put(tail, tmesh(G.capsule(0.03, 0.26), col, { outline: 0.5 }), 0, 0.12, -0.08, -0.6, 0, 0);
  g.userData = {
    head, tail, tongue,
    anim(t, { sit = 0, wag = 1, pant = 1, tilt = 0, walk = 0, lookY = 0 } = {}) {
      tail.rotation.y = Math.sin(t * 14) * 0.6 * wag; tail.rotation.x = -0.4 * wag;
      tongue.visible = pant > 0.3; tongue.position.y = -0.085 - 0.01 * Math.sin(t * 12) * pant;
      head.rotation.set(-lookY * 0.5 + 0.03 * Math.sin(t * 12) * pant, 0, tilt * 0.35);
      ears.forEach((e, i) => (e.rotation.z = (i ? 1 : -1) * 0.1 * Math.sin(t * 3)));
      body.rotation.x = -0.55 * sit; body.position.y = -0.12 * sit; body.position.z = 0.05 * sit;
      legs.forEach((L, i) => { if (i >= 2) L.rotation.x = sit * 1.2; else L.rotation.x = sit * 0.55 + Math.sin(t * 9 + i * Math.PI) * 0.5 * walk; if (i >= 2 && walk) L.rotation.x += Math.sin(t * 9 + i * Math.PI + 1) * 0.5 * walk; });
    },
  };
  g.userData.anim(0);
  return g;
}
// grey rabbit, faces +z. anim(t,{hop, twitch})
export function makeRabbit(col = '#9a98a0') {
  const g = new THREE.Group(), b = new THREE.Group(); g.add(b);
  put(b, tmesh(G.sphere(0.11, 20, 14), col, { outline: 0.6 }), 0, 0.1, -0.02, 0, 0, 0, 0.95, 0.9, 1.25);
  put(b, tmesh(G.sphere(0.05, 12, 10), '#f4f0ea', { outline: 0.4 }), 0, 0.12, -0.15);
  for (const s of [-1, 1]) put(b, tmesh(G.sphere(0.045, 12, 10), col, { outline: 0.4 }), s * 0.06, 0.035, -0.06, 0, 0, 0, 1, 0.7, 1.6);
  const head = new THREE.Group(); head.position.set(0, 0.17, 0.1); b.add(head);
  put(head, tmesh(G.sphere(0.07, 18, 14), col, { outline: 0.6 }), 0, 0, 0, 0, 0, 0, 1, 0.95, 1.1);
  put(head, tmesh(G.sphere(0.035, 12, 10), '#c8c6cc', { outline: 0.3 }), 0, -0.025, 0.055);
  const nose = put(head, tmesh(G.sphere(0.011, 8, 6), '#e48a9a', { outline: 0.2 }), 0, -0.01, 0.083);
  for (const s of [-1, 1]) eye(head, s * 0.045, 0.012, 0.045, 0.013);
  const ears = [-1, 1].map((s) => { const e = new THREE.Group(); e.position.set(s * 0.025, 0.05, -0.01); head.add(e); put(e, tmesh(G.capsule(0.022, 0.11), col, { outline: 0.4 }), 0, 0.075, 0, 0, 0, 0, 1, 1, 0.6); put(e, tmesh(G.capsule(0.012, 0.09), '#e8b8c0', { outline: 0 }), 0, 0.075, 0.012, 0, 0, 0, 1, 1, 0.4); return e; });
  g.userData = {
    head,
    anim(t, { hop = 0, twitch = 1 } = {}) {
      nose.position.y = -0.01 + 0.003 * Math.sin(t * 25) * twitch;
      ears.forEach((e, i) => (e.rotation.set(-0.15 + 0.08 * Math.sin(t * 2.3 + i), 0, (i ? -1 : 1) * (0.18 + 0.05 * Math.sin(t * 1.7 + i * 2)))));
      const h = hop * Math.max(0, Math.sin(t * 6)); b.position.y = h * 0.12; b.rotation.x = -h * 0.3;
    },
  };
  g.userData.anim(0);
  return g;
}
// guinea pig: round, two-tone patches, tiny ears, no tail
export function makeGuineaPig(a = '#c88a4a', b = '#f4efe6', seed = 3) {
  const g = new THREE.Group(), R = rng(seed);
  put(g, tmesh(G.sphere(0.085, 20, 14), b, { outline: 0.6 }), 0, 0.07, 0, 0, 0, 0, 0.95, 0.8, 1.35);
  for (let i = 0; i < 3; i++) put(g, tmesh(G.sphere(0.06, 14, 10), a, { outline: 0 }), (R() - 0.5) * 0.08, 0.1, -0.05 + i * 0.05, 0, 0, 0, 0.9, 0.7, 1.0);
  const head = new THREE.Group(); head.position.set(0, 0.08, 0.1); g.add(head);
  put(head, tmesh(G.sphere(0.055, 16, 12), a, { outline: 0.5 }), 0, 0, 0, 0, 0, 0, 1, 0.9, 1.1);
  put(head, tmesh(G.sphere(0.03, 12, 10), b, { outline: 0.2 }), 0, -0.012, 0.045);
  const nose = put(head, tmesh(G.sphere(0.008, 8, 6), '#d88a8a', { outline: 0 }), 0, -0.005, 0.072);
  for (const s of [-1, 1]) { eye(head, s * 0.035, 0.014, 0.035, 0.011); put(head, tmesh(G.sphere(0.018, 10, 8), '#d8a08a', { outline: 0.2 }), s * 0.04, 0.045, -0.005, 0, 0, s * 0.5, 1, 0.6, 0.4); }
  g.userData = { head, anim(t) { nose.position.y = -0.005 + 0.002 * Math.sin(t * 22); head.rotation.y = 0.15 * Math.sin(t * 0.9 + seed); } };
  return g;
}

// ===================== SMALL PROPS =====================
// plain green wheelie bin (no logo); userData.lid (rotation.x opens it)
export function makeBin(col = '#3a5a3a') {
  const g = new THREE.Group();
  put(g, tmesh(rbox(0.58, 0.95, 0.72, 0.04), col, { outline: 0.7 }), 0, 0.55, 0, -0.04, 0, 0, 1, 1, 1);
  put(g, tmesh(G.box(0.62, 0.06, 0.08), '#2a3a2a', { outline: 0.4 }), 0, 0.98, -0.36);
  for (const s of [-1, 1]) put(g, tmesh(G.cyl(0.1, 0.1, 0.06, 14), '#1d1d20', { outline: 0.3 }), s * 0.3, 0.1, -0.3, 0, 0, Math.PI / 2);
  const lid = new THREE.Group(); lid.position.set(0, 1.03, -0.38); g.add(lid);
  put(lid, tmesh(rbox(0.64, 0.05, 0.78, 0.02), col, { outline: 0.6 }), 0, 0, 0.39);
  put(lid, tmesh(G.box(0.3, 0.04, 0.05), '#2a3a2a', { outline: 0.3 }), 0, 0.02, 0.78);
  const inside = put(g, tmesh(G.box(0.5, 0.02, 0.6), '#1a1a1c', { outline: 0 }), 0, 0.99, 0);
  g.userData = { lid, inside };
  return g;
}
// 2001 hatchback (plain, no badge)
export function makeHatch(body = '#3a6aa8') {
  const g = new THREE.Group();
  put(g, tmesh(rbox(3.8, 0.7, 1.7, 0.28), body, { outline: 0.9 }), 0, 0.68, 0);
  put(g, tmesh(rbox(2.3, 0.62, 1.56, 0.26), body, { outline: 0.9 }), -0.35, 1.25, 0);
  put(g, tmesh(G.box(2.2, 0.46, 1.58), '#2f4250', { outline: 0 }), -0.35, 1.27, 0);
  put(g, tmesh(G.box(0.06, 0.5, 1.42), '#2f4250', { outline: 0 }), 0.82, 1.22, 0, 0, 0, -0.6);
  for (const z of [-0.6, 0.6]) { put(g, new THREE.Mesh(G.sphere(0.11, 12, 10), glow('#fff4d0')), 1.9, 0.78, z); put(g, new THREE.Mesh(G.box(0.04, 0.16, 0.2), glow('#c8322c')), -1.9, 0.85, z); }
  put(g, tmesh(G.box(0.08, 0.14, 1.2), '#2a2a2e', { outline: 0.3 }), 1.92, 0.55, 0);
  const wheels = [];
  for (const [x, z] of [[-1.2, 0.8], [1.2, 0.8], [-1.2, -0.8], [1.2, -0.8]]) { const w = new THREE.Group(); w.position.set(x, 0.33, z); g.add(w); put(w, tmesh(G.cyl(0.33, 0.33, 0.22, 18), '#1d1d20', { outline: 0.5 }), 0, 0, 0, Math.PI / 2); put(w, tmesh(G.cyl(0.18, 0.18, 0.24, 12), '#b8bcc0', { outline: 0 }), 0, 0, 0, Math.PI / 2); wheels.push(w); }
  g.userData = { wheels, roll: (d) => wheels.forEach((w) => (w.rotation.z = -d / 0.33)) };
  return g;
}
function bush(g, x, y, z, s, col = '#4f7a45', ol = 0.6) { put(g, tmesh(G.sphere(s, 12, 9), col, { outline: ol }), x, y, z, 0, 0, 0, 1.1, 0.85, 1.1); }
function flowers(g, x0, x1, z0, z1, n, seed, y = 0) {
  const R = rng(seed), lv = [], fl = [], fc = [];
  for (let i = 0; i < n; i++) { const x = x0 + R() * (x1 - x0), z = z0 + R() * (z1 - z0), s = 0.18 + R() * 0.22; lv.push(M4(x, y + s * 0.6, z, s, s * 0.9, s)); if (R() < 0.8) { for (let k = 0; k < 3; k++) { fl.push(M4(x + (R() - 0.5) * s, y + s * 1.2 + R() * 0.12, z + (R() - 0.5) * s, 0.05, 0.05, 0.05)); fc.push(new THREE.Color(['#e84a6a', '#f5cf5a', '#f2efe6', '#a86ad8', '#e8743b', '#5a8ae8'][Math.floor(R() * 6)])); } } }
  g.add(tinst(G.sphere(1, 10, 8), '#4f7a45', lv, null, { outline: 0.5 }));
  g.add(tinst(G.sphere(1, 8, 6), '#ffffff', fl, fc, { outline: 0.25 }));
}
function tree(g, x, z, s, seed, cols = ['#4f7a3e', '#5e8a45', '#43704a'], fruit = null) {
  const R = rng(seed), t = new THREE.Group(); t.position.set(x, 0, z); g.add(t);
  put(t, tmesh(G.cyl(0.18 * s, 0.3 * s, 2.6 * s, 8), '#5a4030', { outline: 0.7 }), 0, 1.3 * s, 0);
  for (let i = 0; i < 6; i++) put(t, tmesh(G.sphere((1.2 + R() * 0.5) * s, 12, 9), cols[i % cols.length], { outline: 0.9 }), (R() - 0.5) * 2 * s, (3.2 + R() * 1.2) * s, (R() - 0.5) * 2 * s);
  if (fruit) for (let i = 0; i < 10; i++) put(t, tmesh(G.sphere(0.09, 8, 6), fruit, { outline: 0.3 }), (R() - 0.5) * 2.6 * s, (2.6 + R() * 1.6) * s, (R() - 0.5) * 2.6 * s);
  return t;
}
// wooden fence panels along a line (x0,z0)->(x1,z1)
function fenceLine(g, x0, z0, x1, z1, h = 1.8, col = '#8a5e3c') {
  const L = Math.hypot(x1 - x0, z1 - z0), a = Math.atan2(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 1.8)), pan = [], post = [];
  for (let i = 0; i < n; i++) { const f = (i + 0.5) / n; pan.push(M4(x0 + (x1 - x0) * f, h / 2, z0 + (z1 - z0) * f, 0.05, h, L / n - 0.04, a)); }
  for (let i = 0; i <= n; i++) { const f = i / n; post.push(M4(x0 + (x1 - x0) * f, h / 2 + 0.05, z0 + (z1 - z0) * f, 0.1, h + 0.1, 0.1, a)); }
  g.add(tinst(G.box(1, 1, 1), col, pan, null, { outline: 0.5 }));
  g.add(tinst(G.box(1, 1, 1), '#6a4630', post, null, { outline: 0.4 }));
}
// clipped hedge along a line: boxy core + bumpy top
function hedgeLine(g, x0, z0, x1, z1, h = 1.6, w = 1.0, seed = 3, col = '#3f6a3a', wild = 0) {
  const L = Math.hypot(x1 - x0, z1 - z0), a = Math.atan2(x1 - x0, z1 - z0), R = rng(seed);
  put(g, tmesh(rbox(w, h, L, 0.25), col, { outline: 0.7 }), (x0 + x1) / 2, h / 2, (z0 + z1) / 2, 0, a, 0);
  const b = [], bc = [], fl = [];
  for (let d = 0; d < L; d += 0.55) { const f = d / L, x = x0 + (x1 - x0) * f, z = z0 + (z1 - z0) * f, s = 0.45 + R() * 0.3 + wild * R() * 0.5; b.push(M4(x + (R() - 0.5) * w * 0.5, h - 0.1 + R() * 0.2 * (1 + wild * 2), z, s, s * 0.8, s)); bc.push(new THREE.Color(['#3f6a3a', '#4a7a40', '#36603a', '#557f45'][Math.floor(R() * 4)])); if (wild && R() < 0.5) fl.push(M4(x + (R() - 0.5) * w, h * (0.3 + R() * 0.8), z + (R() - 0.5) * 0.3, 0.04, 0.04, 0.04)); }
  g.add(tinst(G.sphere(1, 10, 8), '#ffffff', b, bc, { outline: 0.6 }));
  if (fl.length) g.add(tinst(G.sphere(1, 6, 5), '#f4f0e6', fl, null, { outline: 0 }));
}

// ===================== TERRACE TOWN (Staffordshire, Potteries) =====================
// rows of joined brick houses with slate roofs + chimneys (instanced); each house 5 m wide, 8 m deep.
// rows run along x at z = zRow, facing +z (gardens on +z), skipping |x| < gap around x=0 when skip is set.
function terraceRows(g, rows, seed, { range = 180, skip = null } = {}) {
  const R = rng(seed), body = [], bcol = [], roof = [], chim = [], win = [], door = [], doorC = [], pots = [];
  const bricks = ['#a65a3f', '#9a5038', '#b0654a', '#8e4a36', '#b8704f', '#a8604a'];
  for (const zr of rows) {
    for (let x = -range; x <= range; x += 5) {
      if (skip && skip(x, zr)) continue;
      const hgt = 5.2 + (R() < 0.15 ? 0.6 : 0);
      body.push(M4(x, hgt / 2, zr, 4.98, hgt, 8)); bcol.push(new THREE.Color(bricks[Math.floor(R() * bricks.length)]));
      roof.push(M4(x, hgt, zr, 8.3, 2.4, 5.02, Math.PI / 2));
      chim.push(M4(x - 2.5, hgt + 2.0, zr, 0.6, 1.4, 1.0)); pots.push(M4(x - 2.5, hgt + 2.8, zr - 0.2, 0.12, 0.3, 0.12)); pots.push(M4(x - 2.5, hgt + 2.8, zr + 0.2, 0.12, 0.3, 0.12));
      for (const s of [-1, 1]) { win.push(M4(x - 1.1, 1.4, zr + s * 4.02, 1.1, 1.2, 0.08)); win.push(M4(x - 1.1, 3.8, zr + s * 4.02, 1.0, 1.1, 0.08)); win.push(M4(x + 1.2, 3.8, zr + s * 4.02, 0.7, 1.1, 0.08)); door.push(M4(x + 1.2, 1.05, zr + s * 4.02, 0.95, 2.1, 0.08)); doorC.push(new THREE.Color(['#2a4a6a', '#7a2e2e', '#2f5a45', '#f2efe6', '#3a3a40'][Math.floor(R() * 5)])); }
    }
  }
  g.add(tinst(G.box(1, 1, 1), '#ffffff', body, bcol, { outline: 1.2 }));
  g.add(tinst(prism(1, 1, 1), '#4a4e58', roof, null, { outline: 1.1 }));
  g.add(tinst(G.box(1, 1, 1), '#8e4a36', chim, null, { outline: 0.7 }));
  g.add(tinst(G.cyl(1, 1, 1, 8), '#b8704f', pots, null, { outline: 0.4 }));
  g.add(tinst(G.box(1, 1, 1), '#2f4250', win, null, { outline: 0.5 }));
  g.add(tinst(G.box(1, 1, 1), '#ffffff', door, doorC, { outline: 0.5 }));
}
// a Potteries bottle kiln (brick bottle oven)
function bottleKiln(g, x, z, s = 1) {
  const pts = []; for (let i = 0; i <= 20; i++) { const f = i / 20; const r = f < 0.55 ? 5.5 - f * 2 : 4.4 * (1 - (f - 0.55) / 0.45) + 1.4 * ((f - 0.55) / 0.45); pts.push(new THREE.Vector2(r * s, f * 18 * s)); }
  put(g, tmesh(new THREE.LatheGeometry(pts, 24), '#9a5a40', { outline: 1.2 }), x, 0, z);
  put(g, tmesh(G.cyl(6.8 * s, 6.8 * s, 4 * s, 24), '#8e4a36', { outline: 1.0 }), x, 2 * s, z);
}
export const GARDEN = { TABLE: V(2.3, 0, -1.6), RELEASE: V(0.4, 0, 3.0), SWING: V(3.0, 0, 8.0), DOOR: V(-1.6, 0, -4.0) };
// Laura's back garden in Staffordshire: brick semi at z -8 (back wall at z -4), patio, lawn to the back fence (z 12),
// panel fences, flower beds, swing, shed, apple tree, rotary airer, garden table; terrace rows all around; kilns, church.
export function makeGarden() {
  const g = new THREE.Group(), R = rng(88);
  // ground: streets + back yards + green strips painted on one plane (rows every 30 m: z -8 + 30 k)
  g.add(groundPart(-240, -240, 240, 240, 4, (c) => {
    c.fillStyle = '#7a9a58'; c.fillRect(-240, -240, 480, 480);
    for (let zr = -248; zr < 260; zr += 30) { c.fillStyle = '#7da55a'; c.fillRect(-240, zr + 4, 480, 16); c.fillStyle = '#6a9450'; for (let x = -240; x < 240; x += 5) c.fillRect(x, zr + 4, 0.2, 16); c.fillStyle = '#5a5c60'; c.fillRect(-240, zr + 20.5, 480, 5); c.fillStyle = '#b8b4a8'; c.fillRect(-240, zr + 20, 480, 0.8); c.fillRect(-240, zr + 25.4, 480, 0.8); }
    for (let x = -240; x < 240; x += 60) { c.fillStyle = '#5a5c60'; c.fillRect(x - 3, -240, 6, 480); }
  }, -0.03, { fog: 0.6 }));
  // rows: our row at z -8 (skip our plot), others every 30 m; avoid the cross streets
  const rows = []; for (let zr = -218; zr <= 232; zr += 30) rows.push(zr);
  terraceRows(g, rows, 81, { range: 200, skip: (x, zr) => (zr === -8 && Math.abs(x) < 6) || ((x % 60) + 60) % 60 < 5 && false });
  // garden dividers (fences) for the whole row's back gardens + the next row's (cheap: instanced panels)
  const pan = []; for (let x = -197.5; x <= 197.5; x += 5) { if (Math.abs(x) < 6) continue; pan.push(M4(x, 0.9, 4, 0.05, 1.8, 16)); } for (let x = -200; x <= 200; x += 1) { if (Math.abs(x) < 5.5) continue; pan.push(M4(x, 0.9, 12.2, 1.0, 1.8, 0.05)); }
  g.add(tinst(G.box(1, 1, 1), '#8a5e3c', pan, null, { outline: 0.4 }));
  // neighbours' garden clutter: sheds, trampolines, washing, trees (instanced/simple)
  const sh = [], shc = [];
  for (let x = -97.5; x <= 97.5; x += 5) { if (Math.abs(x) < 8) continue; if (R() < 0.45) { sh.push(M4(x + (R() - 0.5) * 2, 1.0, 9.5 + R() * 1.5, 2.0, 2.0, 1.6)); shc.push(new THREE.Color(['#8a6a4a', '#6a7a5a', '#a8886a', '#5a6a7a'][Math.floor(R() * 4)])); } }
  g.add(tinst(G.box(1, 1, 1), '#ffffff', sh, shc, { outline: 0.6 }));
  const gTrees = []; for (let i = 0; i < 70; i++) { const x = (R() - 0.5) * 380, z = -230 + Math.floor(R() * 15) * 30 + 18 + (R() - 0.5) * 6; if (Math.abs(x) < 12 && Math.abs(z) < 20) continue; gTrees.push([x, z]); }
  const tk = [], tc = [], tcc = []; gTrees.forEach(([x, z]) => { const s = 0.8 + R() * 0.7; tk.push(M4(x, 1.3 * s, z, 0.3 * s, 2.6 * s, 0.3 * s)); for (let k = 0; k < 3; k++) { tc.push(M4(x + (R() - 0.5) * 2 * s, (3.4 + R()) * s, z + (R() - 0.5) * 2 * s, 1.5 * s, 1.3 * s, 1.5 * s)); tcc.push(new THREE.Color(['#4f7a3e', '#5e8a45', '#43704a', '#6a8f4a'][Math.floor(R() * 4)])); } });
  g.add(tinst(G.cyl(0.5, 0.7, 1, 6), '#5a4030', tk, null, { outline: 0.5 })); g.add(tinst(G.sphere(1, 10, 8), '#ffffff', tc, tcc, { outline: 0.8 }));
  // Potteries skyline: bottle kilns, a church spire, a chimney, hills
  [[-60, 70], [45, 130], [110, 60], [-130, 150]].forEach(([x, z], i) => bottleKiln(g, x, z, 0.9 + i * 0.1));
  const ch = new THREE.Group(); ch.position.set(70, 0, -70); g.add(ch); put(ch, tmesh(gable(9, 8, 4, 18), '#b8a888', { outline: 1.2 }), 0, 0, 0); put(ch, tmesh(G.box(5, 16, 5), '#b8a888', { outline: 1.2 }), 0, 8, 11); put(ch, tmesh(G.cyl(0, 2.8, 10, 8), '#5a5f6a', { outline: 1 }), 0, 21, 11);
  put(g, tmesh(G.cyl(1.2, 1.8, 36, 12), '#8e4a36', { outline: 1 }), -120, 18, -60);
  const Hh = (x, z) => { const d = Math.hypot(x, z); return d < 260 ? -5 : -5 + (d - 260) * 0.18 + 14 * Math.sin(x * 0.011) * Math.cos(z * 0.013); };
  g.add(terrain(Hh, 1400, 90, '#6a9050', 0, 0, { fog: 0.7 }));
  g.add(forest(Hh, 500, [-700, 700, -700, 700], (x, z) => Math.hypot(x, z) < 280, 811, { pineShare: 0.1, scale: 1.6 }));

  // ---------- our house: brick semi, back wall at z -4 ----------
  const h = new THREE.Group(); h.position.set(0, 0, -8); g.add(h);
  put(h, tmesh(gable(8, 5.4, 2.6, 7.4), '#a65a3f', { outline: 1.3 }), 0, 0, 0, 0, Math.PI / 2, 0);
  for (const s of [-1, 1]) put(h, tmesh(G.box(7.9, 0.16, 5.0), '#4a4e58', { outline: 1 }), 0, 6.7, s * 2.0, s * 0.57, 0, 0);
  put(h, tmesh(G.box(0.8, 1.6, 1.0), '#8e4a36', { outline: 0.7 }), 3.6, 8.2, 0); put(h, tmesh(G.cyl(0.12, 0.12, 0.35, 8), '#b8704f', { outline: 0.3 }), 3.6, 9.15, 0);
  const bw = part(-3.7, 0, 3.7, 5.4, 70, (c) => {
    TEX.brick(c, -3.7, 0, 3.7, 5.4, { col: '#a65a3f', mortar: '#d9c8b0', seed: 8 });
    c.fillStyle = '#d8d0c0'; c.fillRect(-3.7, 0, 7.4, 0.3);
    // patio door (left), kitchen window (right), two bedroom windows, drainpipe, outside light
    c.fillStyle = '#f2efe6'; c.fillRect(-2.55, 0.3, 1.9, 2.15); TEX.windowPanes(c, -2.47, 0.36, -0.73, 2.37, { frame: '#f2efe6', view: '#6a8aa0', cols: 2, rows: 1, bar: 0.06 });
    TEX.windowPanes(c, 0.6, 1.1, 2.6, 2.2, { frame: '#f2efe6', view: '#7a9ab0', cols: 3, rows: 1, bar: 0.06 }); c.fillStyle = '#e8e0d0'; c.fillRect(0.5, 1.0, 2.2, 0.1);
    for (const x of [-1.6, 1.6]) { TEX.windowPanes(c, x - 0.75, 3.3, x + 0.75, 4.6, { frame: '#f2efe6', view: '#8aa8c0', cols: 2, rows: 1, bar: 0.06 }); c.fillStyle = '#e8e0d0'; c.fillRect(x - 0.85, 3.2, 1.7, 0.1); c.fillStyle = '#e8c8d8'; c.fillRect(x - 0.69, 3.36, 0.25, 1.18); c.fillRect(x + 0.44, 3.36, 0.25, 1.18); }
    c.fillStyle = '#2a2a2e'; c.fillRect(3.3, 0, 0.1, 5.4); c.fillRect(3.2, 5.25, 0.3, 0.12);
    c.fillStyle = '#2a2a2e'; c.fillRect(-0.4, 2.55, 0.16, 0.2);
  }, { fog: 0.5 });
  bw.position.set(0, 2.7, 4.03); h.add(bw);
  // patio + garden table and chairs + parasol, plant pots, back step
  const pat = groundPart(-5, -4, 5, -1.2, 40, (c) => { c.fillStyle = '#c8c0b0'; c.fillRect(-5, -4, 10, 2.8); c.strokeStyle = '#a8a090'; c.lineWidth = 0.025; for (let x = -5; x < 5; x += 0.6) { c.beginPath(); c.moveTo(x, -4); c.lineTo(x, -1.2); c.stroke(); } for (let y = -4; y < -1.2; y += 0.6) { c.beginPath(); c.moveTo(-5, y); c.lineTo(5, y); c.stroke(); } });
  g.add(pat);
  const tbl = new THREE.Group(); tbl.position.copy(GARDEN.TABLE); g.add(tbl);
  put(tbl, tmesh(G.cyl(0.55, 0.55, 0.04, 24), '#f2efe6', { outline: 0.6 }), 0, 0.72, 0); put(tbl, tmesh(G.cyl(0.03, 0.03, 0.72, 8), '#d8d4cc', { outline: 0.3 }), 0, 0.36, 0);
  put(tbl, tmesh(G.cyl(0.02, 0.02, 2.2, 6), '#d8d4cc', { outline: 0.3 }), 0, 1.4, 0); put(tbl, tmesh(G.cyl(0.02, 1.3, 0.5, 8), '#2f6a8a', { outline: 0.7 }), 0, 2.4, 0);
  for (const [x, z, r] of [[-0.75, 0.2, Math.PI / 2 + 0.3], [0.7, 0.35, -Math.PI / 2 - 0.4], [0, 0.74, Math.PI]]) { const ch2 = new THREE.Group(); ch2.position.set(x, 0, z); ch2.rotation.y = r; tbl.add(ch2); put(ch2, tmesh(G.box(0.45, 0.04, 0.45), '#f2efe6', { outline: 0.4 }), 0, 0.45, 0); put(ch2, tmesh(G.box(0.45, 0.5, 0.04), '#f2efe6', { outline: 0.4 }), 0, 0.72, -0.22, -0.1); for (const [a, b] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) put(ch2, tmesh(G.cyl(0.02, 0.02, 0.45, 6), '#d8d4cc', { outline: 0 }), a, 0.22, b); }
  // on the table: a jug of squash, cups, crayons tin, a few balloons (the red one is the prop in ep8)
  put(tbl, tmesh(G.cyl(0.06, 0.07, 0.2, 14), '#f0a040', { outline: 0.4, spec: 0.4 }), 0.25, 0.84, -0.2); for (const [x, z] of [[0.05, -0.38], [0.4, 0.05]]) put(tbl, tmesh(G.cyl(0.035, 0.03, 0.09, 12), '#5a8ae8', { outline: 0.3 }), x, 0.785, z);
  put(tbl, tmesh(G.cyl(0.04, 0.04, 0.11, 12), '#c8322c', { outline: 0.3 }), -0.25, 0.795, -0.3);
  const pens = ['#c8322c', '#2a6ac8', '#3a9a4a', '#f5cf5a']; pens.forEach((c, i) => put(tbl, tmesh(G.cyl(0.006, 0.006, 0.12, 6), c, { outline: 0 }), -0.25 + (i - 1.5) * 0.012, 0.86, -0.3));
  for (const [x, z, c] of [[-4.3, -3.4, '#c84a5a'], [-3.6, -3.5, '#f5cf5a'], [4.4, -3.3, '#a86ad8'], [3.5, -3.5, '#e8743b']]) { put(g, tmesh(G.cyl(0.25, 0.18, 0.4, 12), '#b8704f', { outline: 0.5 }), x, 0.2, z); bush(g, x, 0.55, z, 0.3, '#4f7a45'); put(g, tmesh(G.sphere(0.12, 8, 6), c, { outline: 0.3 }), x + 0.05, 0.78, z + 0.1); }
  // lawn
  const lawn = groundPart(-5, -1.2, 5, 12, 30, (c) => { TEX.grass(c, -5, -1.2, 5, 12, { base: '#7da55a', dark: '#6a9450', light: '#9bc06e', seed: 4 }); c.fillStyle = 'rgba(255,255,255,0.06)'; for (let x = -5; x < 5; x += 1.2) c.fillRect(x, -1.2, 0.6, 13.2); }, 0.025);
  g.add(lawn);
  // our fences + beds
  fenceLine(g, -5, -4, -5, 12); fenceLine(g, 5, -4, 5, 12); fenceLine(g, -5, 12, 5, 12);
  flowers(g, -4.7, -3.9, 0, 11, 26, 5); flowers(g, 3.9, 4.7, 0, 6, 16, 6); flowers(g, -3, 3, 11.2, 11.8, 14, 7);
  // swing (A-frame), seat group exposed
  const sw = new THREE.Group(); sw.position.copy(GARDEN.SWING); g.add(sw);
  for (const s of [-1, 1]) for (const k of [-1, 1]) put(sw, tmesh(G.cyl(0.05, 0.05, 2.4, 8), '#3a6a8a', { outline: 0.4 }), s * 0.85, 1.15, k * 0.45, k * 0.38, 0, 0);
  put(sw, tmesh(G.cyl(0.05, 0.05, 1.9, 8), '#3a6a8a', { outline: 0.4 }), 0, 2.25, 0, 0, 0, Math.PI / 2);
  const seat = new THREE.Group(); seat.position.set(0, 2.25, 0); sw.add(seat);
  for (const s of [-1, 1]) seat.add(line([V(s * 0.22, 0, 0), V(s * 0.22, -1.8, 0)], '#6a6a70'));
  put(seat, tmesh(G.box(0.5, 0.04, 0.2), '#c8322c', { outline: 0.4 }), 0, -1.8, 0);
  // shed, apple tree, rotary airer with washing, bird table, ball, bike
  const shd = new THREE.Group(); shd.position.set(-3.3, 0, 10.6); g.add(shd); put(shd, tmesh(gable(2.4, 2, 0.6, 1.8), '#8a6a4a', { outline: 0.8 }), 0, 0, 0); put(shd, tmesh(G.box(0.8, 1.7, 0.04), '#6a4a34', { outline: 0.4 }), 0.4, 0.85, -0.92); put(shd, tmesh(G.box(0.5, 0.4, 0.04), '#9ab8c8', { outline: 0.4 }), -0.6, 1.3, -0.92);
  tree(g, -3.0, 6.5, 0.9, 12, ['#4f7a3e', '#5e8a45', '#43704a'], '#c8322c');
  const air = new THREE.Group(); air.position.set(2.6, 0, 3.4); g.add(air); put(air, tmesh(G.cyl(0.03, 0.03, 1.8, 6), '#d8d4cc', { outline: 0.3 }), 0, 0.9, 0);
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.4; put(air, tmesh(G.cyl(0.015, 0.015, 1.3, 4), '#d8d4cc', { outline: 0 }), Math.cos(a) * 0.62, 1.72, Math.sin(a) * 0.62, 0, -a, Math.PI / 2 - 0.12); }
  ['#f2efe6', '#e84a6a', '#5a8ae8', '#f5cf5a', '#7a9a5a'].forEach((c, i) => { const a = i * 1.2 + 0.2; put(air, tmesh(G.box(0.42, 0.5, 0.02), c, { outline: 0.3 }), Math.cos(a) * 0.75, 1.42, Math.sin(a) * 0.75, 0, -a + Math.PI / 2, 0); });
  const bt = new THREE.Group(); bt.position.set(-3.8, 0, 2.2); g.add(bt); put(bt, tmesh(G.cyl(0.04, 0.05, 1.5, 6), '#6a4a34', { outline: 0.3 }), 0, 0.75, 0); put(bt, tmesh(G.box(0.5, 0.04, 0.5), '#6a4a34', { outline: 0.4 }), 0, 1.5, 0); put(bt, tmesh(prism(0.6, 0.3, 0.55), '#7a2e2e', { outline: 0.4 }), 0, 1.75, 0);
  put(g, tmesh(G.sphere(0.11, 14, 10), '#f2efe6', { outline: 0.4 }), -1.2, 0.11, 7.5); put(g, tmesh(G.box(0.12, 0.02, 0.12), '#c8322c', { outline: 0 }), -1.2, 0.21, 7.5);
  const bike = new THREE.Group(); bike.position.set(-4.3, 0, -0.5); bike.rotation.set(0, 0.2, 0.25); g.add(bike); for (const z of [-0.45, 0.45]) put(bike, tmesh(G.torus(0.25, 0.025), '#1d1d20', { outline: 0.3 }), 0, 0.27, z, 0, Math.PI / 2, 0); put(bike, tmesh(G.box(0.04, 0.04, 0.9), '#a86ad8', { outline: 0.3 }), 0, 0.45, 0, 0.2); put(bike, tmesh(G.box(0.3, 0.03, 0.03), '#1d1d20', { outline: 0.2 }), 0, 0.75, 0.4);
  // clouds well away from every camera
  for (let i = 0; i < 9; i++) { const c = cloud3d(800 + i, { fog: 0.4, puffs: 6, outline: 6 }); c.position.set(-500 + i * 130, 140 + (i % 3) * 40, -420 + (i % 2) * 900); c.scale.setScalar(26 + (i % 3) * 8); g.add(c); }
  g.userData = { seat, house: h };
  return g;
}

// ===================== WILTSHIRE: thatched cottage + garden, the lane, the hedgerow, the farm next door =====================
// Cottage back wall at z -4 (garden on +z, x -6..6), gate in the right hedge at x 6, lane x 8..11 along z,
// hedgerow along the lane's east side (x 12.4) with the farm gate at z -6..-2, farmhouse at x 22 z -9, barn, field + sheep.
export const WILTS = { HEDGE_HIT: V(11.15, 1.75, 7.5), BIN: V(14.3, 0, -4.6), FARM_DOOR: V(20.0, 0, -4.6), DOOR: V(-1.4, 0, -4.0), GATE: V(6.0, 0, 3.0), HUTCH: V(-4.2, 0, 3.0), RUN: V(-3.2, 0, 7.5), BENCH: V(2.8, 0, 9.8) };
const Hw = (x, z) => { const d = Math.hypot(x - 10, z); return d < 70 ? 0 : (d - 70) * 0.06 + 10 * Math.sin(x * 0.006 + 1) * Math.cos(z * 0.008) * Math.min(1, (d - 70) / 200) + 30 * Math.max(0, (d - 400) / 600); };
export function makeWilts() {
  const g = new THREE.Group(), R = rng(91);
  g.add(terrain(Hw, 2400, 120, '#7aa055', 10, 0, { fog: 0.7 }));
  // patchwork fields beyond the farm (painted), lawn, lane
  const fields = part(-160, -160, 160, 160, 5, (c) => {
    const Rf = rng(5); c.fillStyle = '#86a85a'; c.fillRect(-160, -160, 320, 320);
    for (let x = -160; x < 160; x += 40) for (let y = -160; y < 160; y += 34) { c.fillStyle = ['#86a85a', '#9ab862', '#c8b86a', '#a8a050', '#76984e', '#b8c878'][Math.floor(Rf() * 6)]; c.fillRect(x + 1, y + 1, 38, 32); if (Rf() < 0.4) { c.strokeStyle = 'rgba(80,100,50,0.4)'; c.lineWidth = 0.4; for (let k = 2; k < 38; k += 2) { c.beginPath(); c.moveTo(x + k, y + 1); c.lineTo(x + k, y + 33); c.stroke(); } } }
  }, { fog: 0.6 });
  fields.rotation.x = -Math.PI / 2; fields.position.set(10, 0.01, 0); g.add(fields);
  const lawn = groundPart(-7, -4, 6, 13, 30, (c) => { TEX.grass(c, -7, -4, 6, 13, { base: '#80a85c', dark: '#6a9450', light: '#a0c470', seed: 11 }); c.fillStyle = '#c8bca4'; for (let i = 0; i < 9; i++) { c.beginPath(); c.ellipse(-1.4 + Math.sin(i) * 0.2, -3.5 + i * 0.9, 0.32, 0.25, 0, 0, 7); c.fill(); } for (let i = 0; i < 5; i++) { c.beginPath(); c.ellipse(1.5 + i * 0.9, 3.0, 0.3, 0.25, 0, 0, 7); c.fill(); } }, 0.03);
  g.add(lawn);
  const lane = part(7.5, -60, 12, 60, 20, (c) => { c.fillStyle = '#6a6a66'; c.fillRect(7.5, -60, 4.5, 120); c.fillStyle = '#7a7a74'; const Rl = rng(3); for (let i = 0; i < 400; i++) c.fillRect(7.5 + Rl() * 4.5, -60 + Rl() * 120, 0.15, 0.08); c.fillStyle = '#6a9450'; c.fillRect(9.5, -60, 0.4, 120); c.fillStyle = '#7da55a'; c.fillRect(7.5, -60, 0.5, 120); c.fillRect(11.5, -60, 0.5, 120); }, { fog: 0.5 });
  lane.rotation.x = -Math.PI / 2; lane.position.set(9.75, 0.035, 0); g.add(lane);
  // the cottage: cream render, thick thatch, a brick chimney, small windows, stable back door
  const h = new THREE.Group(); h.position.set(0, 0, -8); g.add(h);
  put(h, tmesh(gable(8, 4.0, 3.0, 9.4), '#efe4cc', { outline: 1.3 }), 0, 0, 0, 0, Math.PI / 2, 0);
  for (const s of [-1, 1]) put(h, tmesh(rbox(10.2, 0.55, 5.6, 0.25), '#c8a060', { outline: 1.2 }), 0, 5.45, s * 2.25, s * 0.62, 0, 0);
  put(h, tmesh(rbox(10.3, 0.5, 0.9, 0.25), '#b08850', { outline: 1 }), 0, 7.0, 0);
  put(h, tmesh(G.box(0.9, 2.0, 1.0), '#9a5a40', { outline: 0.7 }), -4.0, 7.4, 0); put(h, tmesh(G.cyl(0.12, 0.12, 0.35, 8), '#b8704f', { outline: 0.3 }), -4.0, 8.55, 0);
  const cw = part(-4.7, 0, 4.7, 4.0, 70, (c) => {
    c.fillStyle = '#efe4cc'; c.fillRect(-4.7, 0, 9.4, 4); const Rw = rng(9); c.fillStyle = 'rgba(160,140,110,0.12)'; for (let i = 0; i < 200; i++) c.fillRect(-4.7 + Rw() * 9.4, Rw() * 4, 0.2 + Rw() * 0.3, 0.06);
    c.fillStyle = '#8a8478'; c.fillRect(-4.7, 0, 9.4, 0.35);
    c.fillStyle = '#2a2226'; c.fillRect(-1.95, 0.35, 1.1, 2.05); c.fillStyle = '#e8dcc4'; c.fillRect(-2.05, 0.35, 0.1, 2.15); c.fillRect(-0.85, 0.35, 0.1, 2.15); c.fillRect(-2.05, 2.4, 1.3, 0.1);
    for (const [x, y, w, hh] of [[1.4, 1.2, 1.4, 1.0], [-3.4, 1.2, 1.2, 1.0], [-2.2, 2.9, 1.0, 0.8], [1.6, 2.9, 1.0, 0.8]]) { TEX.windowPanes(c, x - w / 2, y, x + w / 2, y + hh, { frame: '#f2efe6', view: '#7a9ab0', cols: 3, rows: 2, bar: 0.04 }); }
    c.fillStyle = '#6a8a5a'; for (let i = 0; i < 40; i++) { c.beginPath(); c.arc(3.6 + Math.sin(i * 2.1) * 0.6, 0.3 + i * 0.07, 0.14, 0, 7); c.fill(); } c.fillStyle = '#e06a8a'; for (let i = 0; i < 16; i++) { c.beginPath(); c.arc(3.6 + Math.sin(i * 3.3) * 0.6, 0.5 + i * 0.16, 0.06, 0, 7); c.fill(); }
  }, { fog: 0.5 });
  cw.position.set(0, 2.0, 4.03); h.add(cw);
  const door = new THREE.Group(); door.position.set(-1.95, 0.35, 4.06); h.add(door); // stable door, opens inward (rotation.y > 0)
  put(door, tmesh(G.box(1.1, 2.05, 0.06), '#4a6a5a', { outline: 0.5 }), 0.55, 1.025, 0); put(door, tmesh(G.box(1.1, 0.06, 0.08), '#3a5a4a', { outline: 0.2 }), 0.55, 1.05, 0.01); put(door, tmesh(G.sphere(0.04, 8, 6), '#e8c86a', { outline: 0.2 }), 0.95, 0.95, 0.06);
  put(h, tmesh(G.box(1.1, 0.06, 1.0), '#5a4a3a', { outline: 0 }), -1.4, 0.36, 3.6); // hall floor
  const hall = part(-0.6, 0, 0.6, 2.2, 60, (c) => { c.fillStyle = '#d8c8a8'; c.fillRect(-0.6, 0, 1.2, 2.2); c.fillStyle = '#6a4a34'; c.fillRect(-0.5, 0, 0.3, 1.6); c.fillStyle = '#c8a060'; c.fillRect(0.15, 1.2, 0.3, 0.4); }, { fog: 0.4 }); hall.position.set(-1.4, 1.45, 3.1); h.add(hall);
  put(g, tmesh(G.box(1.4, 0.12, 0.08), '#5a4a3a', { outline: 0.3 }), -1.4, 2.5, -3.9); // door hood
  // garden: box hedges on three sides with a gate on the right, borders, hutch, guinea pig run, bench, birdbath, trees
  hedgeLine(g, -7, -4, -7, 13, 1.7, 1.0, 21); hedgeLine(g, -7, 13, 7, 13, 1.7, 1.0, 22); hedgeLine(g, 6.5, -4, 6.5, 2.2, 1.5, 0.9, 23); hedgeLine(g, 6.5, 3.8, 6.5, 13, 1.5, 0.9, 24);
  const gate = new THREE.Group(); gate.position.set(6.5, 0, 2.2); g.add(gate); for (let i = 0; i < 6; i++) put(gate, tmesh(G.box(0.06, 1.1, 0.08), '#f2efe6', { outline: 0.3 }), 0, 0.6, 0.15 + i * 0.27); for (const y of [0.35, 0.9]) put(gate, tmesh(G.box(0.05, 0.08, 1.6), '#f2efe6', { outline: 0.3 }), 0, y, 0.8);
  flowers(g, -6.2, -5.2, -2, 12, 24, 15); flowers(g, -4, 4, 11.6, 12.3, 18, 16); flowers(g, 4.6, 5.9, 4.5, 12, 16, 17);
  const hu = new THREE.Group(); hu.position.copy(WILTS.HUTCH); hu.rotation.y = Math.PI / 2; g.add(hu);
  put(hu, tmesh(G.box(1.6, 0.8, 0.7), '#a8784a', { outline: 0.6 }), 0, 0.75, 0); put(hu, tmesh(G.box(1.75, 0.06, 0.85), '#5a5f6a', { outline: 0.4 }), 0, 1.18, 0, 0.12); for (const x of [-0.75, 0.75]) for (const z of [-0.3, 0.3]) put(hu, tmesh(G.box(0.07, 0.4, 0.07), '#8a5e3c', { outline: 0.2 }), x, 0.2, z);
  const mesh = part(-0.5, -0.32, 0.5, 0.32, 200, (c) => { c.fillStyle = 'rgba(40,40,40,0.25)'; c.fillRect(-0.5, -0.32, 1, 0.64); c.strokeStyle = '#6a6a6a'; c.lineWidth = 0.008; for (let x = -0.5; x < 0.5; x += 0.04) { c.beginPath(); c.moveTo(x, -0.32); c.lineTo(x, 0.32); c.stroke(); } for (let y = -0.32; y < 0.32; y += 0.04) { c.beginPath(); c.moveTo(-0.5, y); c.lineTo(0.5, y); c.stroke(); } }, { fog: 0.4, transparent: true }); mesh.position.set(-0.25, 0.75, 0.36); hu.add(mesh);
  const run = new THREE.Group(); run.position.copy(WILTS.RUN); g.add(run); for (const [x, z, ry] of [[0, -0.7, 0], [0, 0.7, 0], [-1.0, 0, Math.PI / 2], [1.0, 0, Math.PI / 2]]) { put(run, tmesh(G.box(Math.abs(ry) ? 1.4 : 2.0, 0.05, 0.05), '#8a5e3c', { outline: 0.2 }), x, 0.45, z, 0, ry, 0); put(run, tmesh(G.box(Math.abs(ry) ? 1.4 : 2.0, 0.42, 0.01), '#9aa0a8', { outline: 0 }), x, 0.22, z, 0, ry, 0); }
  put(run, tmesh(G.box(0.5, 0.3, 0.4), '#a8784a', { outline: 0.4 }), -0.6, 0.15, 0); // little hide
  const bench = new THREE.Group(); bench.position.copy(WILTS.BENCH); bench.rotation.y = Math.PI; g.add(bench);
  put(bench, tmesh(G.box(1.6, 0.06, 0.45), '#a8784a', { outline: 0.5 }), 0, 0.45, 0); put(bench, tmesh(G.box(1.6, 0.4, 0.05), '#a8784a', { outline: 0.5 }), 0, 0.75, -0.22, -0.12); for (const x of [-0.7, 0.7]) put(bench, tmesh(G.box(0.07, 0.45, 0.45), '#8a5e3c', { outline: 0.3 }), x, 0.22, 0);
  const bb = new THREE.Group(); bb.position.set(3.7, 0, 6.6); g.add(bb); put(bb, tmesh(G.cyl(0.08, 0.14, 0.8, 10), '#c8c0b0', { outline: 0.4 }), 0, 0.4, 0); put(bb, tmesh(G.cyl(0.4, 0.25, 0.12, 16), '#c8c0b0', { outline: 0.5 }), 0, 0.85, 0); put(bb, tmesh(G.cyl(0.33, 0.33, 0.02, 16), '#8ab0c8', { outline: 0 }), 0, 0.9, 0);
  tree(g, -4.6, 10.5, 1.0, 31, ['#4f7a3e', '#5e8a45', '#3d6b45']); tree(g, 4.3, -1.0, 0.7, 32, ['#6a8f4a', '#5e8a45'], '#e8c84a');
  // the hedgerow along the lane (wild, with hawthorn blossom), the farm gate gap, field gate, oak trees in it
  hedgeLine(g, 12.4, -60, 12.4, -6.2, 2.0, 1.3, 41, '#3f6a3a', 1); hedgeLine(g, 12.4, -1.8, 12.4, 60, 2.0, 1.3, 42, '#3f6a3a', 1);
  hedgeLine(g, 7.3, 13.5, 7.3, 60, 1.8, 1.1, 43, '#3f6a3a', 1); hedgeLine(g, 7.3, -60, 7.3, -6, 1.8, 1.1, 44, '#3f6a3a', 1);
  for (const z of [-30, 22, 45]) tree(g, 12.6, z, 1.6, 50 + z, ['#3d6b45', '#4a7a40', '#36603a']);
  // the farmhouse next door: stone, slate roof, porch, the wheelie bin by the gate
  const fh = new THREE.Group(); fh.position.set(22, 0, -10); g.add(fh);
  put(fh, tmesh(gable(7, 5.2, 2.6, 10), '#c8b898', { outline: 1.3 }), 0, 0, 0, 0, Math.PI / 2, 0);
  for (const s of [-1, 1]) put(fh, tmesh(G.box(10.6, 0.16, 4.6), '#4a4e58', { outline: 1 }), 0, 6.5, s * 1.85, s * 0.62, 0, 0);
  for (const x of [-4.5, 4.5]) put(fh, tmesh(G.box(0.9, 1.8, 1.0), '#a89878', { outline: 0.7 }), x, 7.6, 0);
  const fw = part(-5, 0, 5, 5.2, 50, (c) => { c.fillStyle = '#c8b898'; c.fillRect(-5, 0, 10, 5.2); const Rs = rng(12); for (let y = 0; y < 5.2; y += 0.25) for (let x = -5 + (y * 4 % 2) * 0.2; x < 5; x += 0.45 + Rs() * 0.2) { c.fillStyle = ['#bca888', '#d0c0a0', '#b4a080'][Math.floor(Rs() * 3)]; c.fillRect(x, y, 0.4, 0.22); }
    c.fillStyle = '#6a3a2a'; c.fillRect(-2.5, 0, 1.0, 2.1); for (const [x, y] of [[-4, 1.2], [0.5, 1.2], [3.2, 1.2], [-3.5, 3.3], [0, 3.3], [3.2, 3.3]]) TEX.windowPanes(c, x - 0.55, y, x + 0.55, y + 1.0, { frame: '#f2efe6', view: '#6a8aa0', cols: 2, rows: 2, bar: 0.05 }); }, { fog: 0.5 });
  fw.position.set(0, 2.6, 3.53); fh.add(fw);
  put(fh, tmesh(G.box(1.6, 0.1, 1.0), '#4a4e58', { outline: 0.5 }), -2.0, 2.4, 4.0, 0.15);
  const bin = makeBin(); bin.position.copy(WILTS.BIN); bin.rotation.y = -Math.PI / 2; g.add(bin);
  const bin2 = makeBin('#2a3a52'); bin2.position.copy(WILTS.BIN).add(V(0.8, 0, -0.8)); bin2.rotation.y = -Math.PI / 2 + 0.2; g.add(bin2);
  // farmyard: gravel, barn, tractor, hay bales, field gate, sheep in the field, a dog kennel
  const yard = groundPart(12.5, -16, 32, 4, 12, (c) => { c.fillStyle = '#b0a890'; c.fillRect(12.5, -16, 19.5, 20); const Ry = rng(7); for (let i = 0; i < 900; i++) { c.fillStyle = Ry() < 0.5 ? '#9a927a' : '#c4bca4'; c.fillRect(12.5 + Ry() * 19.5, -16 + Ry() * 20, 0.08, 0.08); } }, 0.04);
  g.add(yard);
  const barn = new THREE.Group(); barn.position.set(34, 0, -6); g.add(barn); put(barn, tmesh(gable(10, 5, 3, 16), '#8a3a2e', { outline: 1.3 }), 0, 0, 0); put(barn, tmesh(G.box(3.8, 4, 0.1), '#5a2a22', { outline: 0.5 }), 0, 2, 8.02);
  for (let i = 0; i < 7; i++) put(g, tmesh(G.cyl(0.7, 0.7, 1.2, 16), '#d8b86a', { outline: 0.6 }), 27 + (i % 4) * 1.5, 0.7 + Math.floor(i / 4) * 1.35, 2.5, Math.PI / 2, 0, 0);
  const tr = new THREE.Group(); tr.position.set(27, 0, -6); tr.rotation.y = 0.5; g.add(tr);
  put(tr, tmesh(rbox(2.4, 0.9, 1.2, 0.15), '#3a7a3a', { outline: 0.7 }), 0, 1.2, 0); put(tr, tmesh(rbox(1.2, 1.3, 1.2, 0.1), '#3a7a3a', { outline: 0.7 }), -0.6, 2.2, 0); put(tr, tmesh(G.box(1.1, 1.0, 1.22), '#2f4250', { outline: 0 }), -0.6, 2.3, 0);
  for (const s of [-1, 1]) { put(tr, tmesh(G.cyl(0.85, 0.85, 0.45, 18), '#1d1d20', { outline: 0.5 }), -0.7, 0.85, s * 0.75, Math.PI / 2); put(tr, tmesh(G.cyl(0.5, 0.5, 0.35, 16), '#1d1d20', { outline: 0.5 }), 1.0, 0.5, s * 0.7, Math.PI / 2); put(tr, tmesh(G.cyl(0.4, 0.4, 0.47, 12), '#e8c84a', { outline: 0 }), -0.7, 0.85, s * 0.75, Math.PI / 2); }
  const sheep = [], sc = [], sh = []; for (let i = 0; i < 40; i++) { const x = 16 + R() * 60, z = 8 + R() * 50; sheep.push(M4(x, 0.55, z, 0.55, 0.45, 0.8, R() * 6)); sh.push(M4(x + 0.0, 0.7, z, 0.18, 0.18, 0.22, R() * 6)); }
  g.add(tinst(G.sphere(1, 12, 9), '#f2efe6', sheep, null, { outline: 0.6 })); g.add(tinst(G.sphere(1, 8, 6), '#2a2426', sh.map((m, i) => { const p = new THREE.Vector3().setFromMatrixPosition(sheep[i]); return M4(p.x + 0.5, 0.75, p.z + 0.4, 0.17, 0.17, 0.22); }), null, { outline: 0.4 }));
  hedgeLine(g, 13, 6, 80, 6, 1.6, 1.0, 45, '#3f6a3a', 1); hedgeLine(g, 13, -16, 80, -16, 1.6, 1.0, 46, '#3f6a3a', 1);
  const fg = new THREE.Group(); fg.position.set(12.4, 0, 30); g.add(fg); for (let i = 0; i < 5; i++) put(fg, tmesh(G.box(0.06, 0.08, 3.4), '#b8b4a8', { outline: 0.3 }), 0, 0.3 + i * 0.25, 0);
  // more of the village: cottages along the lane, a church tower, woods, the downs behind
  [[-14, -30, 0], [-16, 22, 0.2], [-24, 50, -0.3], [18, 34, Math.PI / 2], [26, 70, 0.1], [-30, -70, 0.4]].forEach(([x, z, ry], i) => { const c = new THREE.Group(); c.position.set(x, Hw(x, z), z); c.rotation.y = ry; g.add(c); put(c, tmesh(gable(6, 3.6, 2.6, 8), ['#efe4cc', '#e8d8b8', '#c8b898', '#f2ead8'][i % 4], { outline: 1.2 }), 0, 0, 0, 0, Math.PI / 2, 0); put(c, tmesh(rbox(8.8, 0.5, 4.2, 0.2), i % 2 ? '#c8a060' : '#5a5f6a', { outline: 1 }), 0, 4.8, 0, 0, 0, 0); put(c, tmesh(rbox(8.8, 0.5, 4.2, 0.2), i % 2 ? '#c8a060' : '#5a5f6a', { outline: 1 }), 0, 4.8, 0, 0.0, 0, 0); });
  const tw = new THREE.Group(); tw.position.set(-60, 0, -40); g.add(tw); put(tw, tmesh(G.box(5, 18, 5), '#b8a888', { outline: 1.2 }), 0, 9, 0); for (const x of [-2, 2]) for (const z of [-2, 2]) put(tw, tmesh(G.box(0.8, 1.6, 0.8), '#b8a888', { outline: 0.6 }), x, 18.8, z);
  g.add(forest(Hw, 650, [-500, 600, -500, 500], (x, z) => (x > -40 && x < 90 && z > -60 && z < 70) || Math.hypot(x - 10, z) < 70, 911, { pineShare: 0.05, scale: 1.5 }));
  for (let i = 0; i < 9; i++) { const c = cloud3d(950 + i, { fog: 0.4, puffs: 6, outline: 6 }); c.position.set(-600 + i * 150, 150 + (i % 3) * 40, -500 + (i % 2) * 1000); c.scale.setScalar(28 + (i % 3) * 8); g.add(c); }
  g.userData = { bin, gate, door, cottage: h, farmhouse: fh };
  return g;
}

// ===================== ENGLAND FROM THE AIR: patchwork fields, hedgerows, villages, a river, clouds =====================
// Flat ground at y 0, about 3 x 3 km, painted fields + instanced hedgerow trees + village roofs. Balloon route along +z.
export function makeCountry() {
  const g = new THREE.Group(), R = rng(61);
  const S = 1500;
  const fieldCols = ['#86a85a', '#9ab862', '#c8b86a', '#a8a050', '#76984e', '#b8c878', '#d8c878', '#6a904a', '#a8b870'];
  const cells = [];
  const ground = part(-S, -S, S, S, 0.66, (c) => {
    c.fillStyle = '#7a9a52'; c.fillRect(-S, -S, 2 * S, 2 * S);
    for (let x = -S; x < S; x += 60) for (let y = -S; y < S; y += 50) {
      const jx = (R() - 0.5) * 20, jy = (R() - 0.5) * 18, w = 60 + (R() - 0.5) * 16, h = 50 + (R() - 0.5) * 14;
      c.fillStyle = fieldCols[Math.floor(R() * fieldCols.length)]; c.save(); c.translate(x + jx, y + jy); c.rotate((R() - 0.5) * 0.25); c.fillRect(-w / 2, -h / 2, w, h);
      if (R() < 0.35) { c.strokeStyle = 'rgba(70,90,40,0.35)'; c.lineWidth = 1.2; for (let k = -w / 2; k < w / 2; k += 4) { c.beginPath(); c.moveTo(k, -h / 2); c.lineTo(k, h / 2); c.stroke(); } }
      c.strokeStyle = '#3f6a3a'; c.lineWidth = 2.5; c.strokeRect(-w / 2, -h / 2, w, h); c.restore();
      cells.push([x + jx, y + jy]);
    }
    // a river and two lanes
    c.strokeStyle = '#5a8ab0'; c.lineWidth = 14; c.beginPath(); for (let y = -S; y <= S; y += 40) c.lineTo(-300 + 180 * Math.sin(y * 0.003) + 60 * Math.sin(y * 0.011), y); c.stroke();
    c.strokeStyle = '#8a8a84'; c.lineWidth = 5; c.beginPath(); for (let y = -S; y <= S; y += 50) c.lineTo(220 + 120 * Math.sin(y * 0.004 + 1), y); c.stroke(); c.beginPath(); for (let x = -S; x <= S; x += 50) c.lineTo(x, -400 + 90 * Math.sin(x * 0.005)); c.stroke();
  }, { fog: 0.8 });
  ground.rotation.x = -Math.PI / 2; g.add(ground);
  // hedgerow trees along the field edges (instanced), copses, villages
  const tk = [], tc = [], tcc = [];
  for (let i = 0; i < 2600; i++) { const [x, z] = cells[Math.floor(R() * cells.length)]; const side = R() < 0.5; const xx = x + (side ? (R() - 0.5) * 60 : (R() < 0.5 ? -30 : 30)), zz = -(z + (side ? (R() < 0.5 ? -25 : 25) : (R() - 0.5) * 50)); const s = 2.4 + R() * 2.6; tc.push(M4(xx, s * 1.2, zz, s, s * 0.9, s)); tcc.push(new THREE.Color(['#3d6b45', '#4a7a40', '#36603a', '#557f45'][Math.floor(R() * 4)])); }
  g.add(tinst(G.sphere(1, 9, 7), '#ffffff', tc, tcc, { outline: 0.7, fog: 0.8 }));
  const hb = [], hc = [], hr = [];
  for (let v = 0; v < 22; v++) { const cx = (R() - 0.5) * 2600, cz = (R() - 0.5) * 2600; for (let i = 0; i < 26; i++) { const x = cx + (R() - 0.5) * 90, z = cz + (R() - 0.5) * 90, a = R() < 0.5 ? 0 : Math.PI / 2; hb.push(M4(x, 2.6, z, 7, 5.2, 10, a)); hc.push(new THREE.Color(['#efe4cc', '#c8b898', '#a65a3f', '#e8d8b8'][Math.floor(R() * 4)])); hr.push(M4(x, 5.2, z, 10.4, 3, 7.2, a + Math.PI / 2)); } }
  g.add(tinst(G.box(1, 1, 1), '#ffffff', hb, hc, { outline: 0.8, fog: 0.8 })); g.add(tinst(prism(1, 1, 1), '#5a5f6a', hr, null, { outline: 0.8, fog: 0.8 }));
  // high clouds (kept away from the balloon path x in [-60, 60])
  const clouds = [];
  for (let i = 0; i < 28; i++) { const c = cloud3d(1200 + i, { fog: 0.5, puffs: 7, outline: 8 }); let x = (R() - 0.5) * 1600; if (Math.abs(x) < 120) x += Math.sign(x || 1) * 140; c.position.set(x, 260 + R() * 240, (R() - 0.5) * 2400); c.scale.setScalar(50 + R() * 40); g.add(c); clouds.push(c); }
  g.userData = { clouds };
  return g;
}

// ===================== MAP TABLE: a paper map of England with the route drawn on (stylised coastline) =====================
// lon/lat outline of Great Britain (rough), projection x = lon * 0.62, y = lat; map units -> metres * MS
const COAST = [[-5.7, 50.05], [-5.2, 49.96], [-4.1, 50.35], [-3.64, 50.22], [-3.4, 50.62], [-2.45, 50.55], [-1.95, 50.7], [-1.3, 50.78], [-0.15, 50.82], [0.25, 50.74], [1.35, 51.13], [1.45, 51.38], [0.6, 51.5], [1.15, 51.79], [1.35, 51.96], [1.75, 52.48], [1.3, 52.94], [0.3, 52.85], [0.34, 53.14], [0.12, 53.58], [-0.08, 54.12], [-0.61, 54.49], [-1.2, 54.69], [-1.42, 55.0], [-2.0, 55.77], [-2.13, 55.92], [-3.0, 56.0], [-3.5, 56.4], [-4.9, 56.4],
  [-4.9, 55.8], [-4.65, 55.45], [-5.1, 54.9], [-4.86, 54.64], [-3.6, 54.95], [-3.64, 54.49], [-3.2, 54.1], [-2.9, 54.07], [-3.05, 53.82], [-3.05, 53.42], [-3.1, 53.33], [-3.83, 53.33], [-4.57, 53.4], [-4.7, 53.15], [-4.75, 52.8], [-4.05, 52.72], [-4.08, 52.41], [-4.67, 52.1], [-5.3, 51.88], [-5.05, 51.7], [-4.7, 51.67], [-4.3, 51.56], [-3.95, 51.6], [-3.17, 51.45], [-2.65, 51.62], [-2.95, 51.45], [-3.0, 51.35], [-3.48, 51.2], [-4.53, 51.02], [-4.94, 50.55], [-5.08, 50.41], [-5.48, 50.21]];
export const MAPPT = { STAFFS: [-2.15, 52.98], WILTS: [-1.73, 51.34] };
const MS = 0.19; // metres per map unit
export const mapXY = ([lon, lat]) => [lon * 0.62 * MS - (-1.9 * 0.62 * MS), (lat - 52.6) * MS];
function drawMap(c, k = 0, pins = 1) {
  c.fillStyle = '#cfe0e0'; c.fillRect(-0.62, -0.62, 1.24, 1.24);
  c.strokeStyle = 'rgba(90,130,150,0.25)'; c.lineWidth = 0.002; for (let i = -0.6; i < 0.62; i += 0.08) { c.beginPath(); c.moveTo(-0.62, i); c.lineTo(0.62, i); c.stroke(); c.beginPath(); c.moveTo(i, -0.62); c.lineTo(i, 0.62); c.stroke(); }
  c.fillStyle = '#efe6c8'; c.strokeStyle = '#6a7a5a'; c.lineWidth = 0.004; c.beginPath(); COAST.forEach((p) => { const [x, y] = mapXY(p); c.lineTo(x, y); }); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = 'rgba(120,160,90,0.25)'; const Rm = rng(4); for (let i = 0; i < 40; i++) { const [x, y] = mapXY([-3.5 + Rm() * 4, 50.6 + Rm() * 4]); c.beginPath(); c.arc(x, y, 0.01 + Rm() * 0.02, 0, 7); c.fill(); }
  const [ax, ay] = mapXY(MAPPT.STAFFS), [bx, by] = mapXY(MAPPT.WILTS);
  // the route: dashed red line drawn by k, wiggling with the wind
  if (k > 0) { c.strokeStyle = '#d8282c'; c.lineWidth = 0.006; c.setLineDash([0.014, 0.009]); c.beginPath(); for (let f = 0; f <= k + 1e-6; f += 0.02) { const x = ax + (bx - ax) * f + 0.025 * Math.sin(f * Math.PI * 2), y = ay + (by - ay) * f; c.lineTo(x, y); } c.stroke(); c.setLineDash([]); }
  const dot = (x, y, col, lab) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, 0.012, 0, 7); c.fill(); c.strokeStyle = '#1a1720'; c.lineWidth = 0.002; c.stroke(); txt(c, lab, x + 0.03, y + 0.002, 0.022, '#1a1720', '800 100px Poppins', 'left'); };
  if (pins > 0) dot(ax, ay, '#d8282c', 'STAFFORDSHIRE');
  if (pins > 1 || k >= 1) dot(bx, by, '#2a6ac8', 'WILTSHIRE');
  txt(c, 'N', 0.5, 0.5, 0.04, '#3a4a5a'); c.strokeStyle = '#3a4a5a'; c.lineWidth = 0.004; c.beginPath(); c.moveTo(0.5, 0.42); c.lineTo(0.5, 0.47); c.stroke();
}
export function makeMapTable() {
  const g = new THREE.Group();
  const fl = part(-4, -4, 4, 4, 50, (c) => TEX.woodFloor(c, -4, -4, 4, 4, { tone: 'walnut', seed: 3 }), { fog: 0.3 }); fl.rotation.x = -Math.PI / 2; g.add(fl);
  const wall = part(-4, 0, 4, 3, 60, (c) => { TEX.wallpaper(c, -4, 0, 4, 3, { base: '#d8c8a8', ink: '#b8a080', motif: 'diamond', step: 0.3 }); TEX.windowPanes(c, 0.8, 1.2, 2.4, 2.5, { frame: '#f2efe6', view: '#a8cce0', cols: 2, rows: 2 }); TEX.bookSpines(c, -3.2, 0.9, -1.0, 2.4, { seed: 5 }); }, { fog: 0.3 });
  wall.position.set(0, 1.5, -1.4); g.add(wall);
  // desk + map + pins + mug + pencils + magnifier + compass + lamp + plant
  put(g, tmesh(rbox(2.2, 0.08, 1.4, 0.02), '#6a4028', { outline: 0.8 }), 0, 0.78, 0); for (const x of [-1, 1]) for (const z of [-0.6, 0.6]) put(g, tmesh(G.box(0.08, 0.78, 0.08), '#5a3420', { outline: 0.4 }), x, 0.39, z);
  const map = part(-0.62, -0.62, 0.62, 0.62, 1500, (c) => drawMap(c, 0, 1), { fog: 0.15 });
  map.rotation.x = -Math.PI / 2; map.position.set(0, 0.825, 0); g.add(map);
  map.userData.set = (k, pins) => { const q = Math.round(k * 50) / 50 + pins * 10; if (map.userData.q === q) return; map.userData.q = q; map.userData.redraw((c) => drawMap(c, k, pins)); };
  const mug = new THREE.Group(); mug.position.set(0.82, 0.82, -0.35); g.add(mug); put(mug, tmesh(G.cyl(0.05, 0.05, 0.11, 16), '#e8e4dc', { outline: 0.4 }), 0, 0.055, 0); put(mug, tmesh(G.torus(0.03, 0.008), '#e8e4dc', { outline: 0.3 }), 0.055, 0.06, 0, 0, 0, Math.PI / 2); put(mug, tmesh(G.cyl(0.045, 0.045, 0.01, 16), '#6a4a30', { outline: 0 }), 0, 0.1, 0);
  ['#c8322c', '#2a6ac8', '#f5cf5a'].forEach((col, i) => put(g, tmesh(G.cyl(0.006, 0.006, 0.18, 6), col, { outline: 0.2 }), 0.75 + i * 0.02, 0.83, 0.25 + i * 0.03, Math.PI / 2, 0.3 + i * 0.2, 0));
  const mag = new THREE.Group(); mag.position.set(-0.85, 0.83, 0.35); mag.rotation.y = 0.6; g.add(mag); put(mag, tmesh(G.torus(0.07, 0.01), '#2a2426', { outline: 0.3 }), 0, 0.01, 0, Math.PI / 2, 0, 0); put(mag, tmesh(G.cyl(0.012, 0.012, 0.14, 8), '#6a4028', { outline: 0.3 }), 0.13, 0.01, 0, 0, 0, Math.PI / 2);
  const cp = new THREE.Group(); cp.position.set(-0.8, 0.83, -0.4); g.add(cp); put(cp, tmesh(G.cyl(0.06, 0.06, 0.025, 20), '#c8a050', { outline: 0.4 }), 0, 0.012, 0); put(cp, tmesh(G.cyl(0.05, 0.05, 0.005, 20), '#f2efe6', { outline: 0 }), 0, 0.026, 0); put(cp, tmesh(G.box(0.008, 0.004, 0.08), '#c8322c', { outline: 0 }), 0, 0.03, 0, 0, 0.4, 0);
  const lamp = new THREE.Group(); lamp.position.set(-0.85, 0.82, -0.55); g.add(lamp); put(lamp, tmesh(G.cyl(0.1, 0.12, 0.03, 16), '#2a4a3a', { outline: 0.4 }), 0, 0.015, 0); put(lamp, tmesh(G.cyl(0.012, 0.012, 0.5, 8), '#2a4a3a', { outline: 0.3 }), 0, 0.27, 0, 0, 0, 0.25); put(lamp, tmesh(G.cyl(0.06, 0.13, 0.14, 16, 1), '#2a4a3a', { outline: 0.4 }), 0.12, 0.5, 0.0, 0, 0, -0.6);
  const balloonPin = new THREE.Group(); g.add(balloonPin); put(balloonPin, tmesh(G.sphere(0.022, 14, 10), '#d8282c', { outline: 0.4 }), 0, 0.045, 0, 0, 0, 0, 1, 1.2, 1); balloonPin.add(line([V(0, 0.018, 0), V(0, -0.02, 0)], '#f2efe6'));
  put(g, tmesh(G.cyl(0.12, 0.09, 0.22, 12), '#b8704f', { outline: 0.4 }), 1.6, 0.11, -0.9); bush(g, 1.6, 0.5, -0.9, 0.35, '#4f7a45');
  g.userData = { map, balloonPin, mapAt: (p) => { const [x, y] = mapXY(p); return V(x, 0.83, -y); } };
  return g;
}
