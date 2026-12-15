// 3D toon sets for Day 27 (Beck Weathers, a doctor from Dallas, on Mount Everest in May 1996: half blind after eye surgery,
// he waits on the ridge; a huge storm; he falls in the snow, his hands freeze; in the morning climbers think he is too far
// gone; his wife is told he is dead; he opens his eyes, sees his family in his mind, gets up and walks into camp alone;
// climbers help him down, his wife pushes for a helicopter, a pilot makes the highest rescue flight until then; the frost
// took his right hand; alive; the twist: he would do it all again).
// Owner rules: never show the dead (no other figure ever lies in the snow), dense sets, no logos, no flags (no prayer flags
// either), no faces in the sky, no gore (frostbite = frosted mitts and white bandages), stylised people.
// New here: the summit ridge over a sea of clouds (RG), the South Col camp in the saddle (SC), the glacier valley where the
// helicopter lands (CW), a plain red and white helicopter, a Dallas living room (1996), blowing snow.
import * as THREE from 'three';
import { rng } from './draw.js';
import { tmesh, tinst, G as G0, rbox } from './toon.js';
import { put } from './sets_ep3.js';
import { terrain } from './sets_ep4.js';
import { makePhone } from './sets_ep11.js';
import { part } from './layer.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const M4 = (x, y, z, sx, sy, sz, ry = 0, rx = 0, rz = 0) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(sx, sy, sz));
const col = (h) => new THREE.Color(h);
// local geometry helpers: the toon G plus a dodecahedron and the partial sphere / open cylinder forms
const G = { ...G0, dodeca: (r) => new THREE.DodecahedronGeometry(r), sphere: (r, ws = 32, hs = 24, ...a) => new THREE.SphereGeometry(r, ws, hs, ...a), cyl: (r0, r1, h, s = 24, ...a) => new THREE.CylinderGeometry(r0, r1, h, s, ...a) };
const SNOW = '#eef2f6', SNOW2 = '#dfe6ee', ROCK = '#4a4a52', ROCK2 = '#5e5a5a';

// a mountain made of a cone with a ragged snow skin and dark rock bands (far scenery)
function peak(g, x, y, z, r, h, seed, fog = 0.9, ry = 0) {
  const R = rng(seed), geo = new THREE.ConeGeometry(r, h, 9, 6, false);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const yy = p.getY(i); if (yy < h / 2 - 1) { const k = 0.82 + 0.36 * R(); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * (0.8 + 0.3 * R())); p.setY(i, yy + (R() - 0.5) * h * 0.06); } }
  geo.computeVertexNormals();
  put(g, tmesh(geo, SNOW, { outline: 0.6, fog }), x, y + h / 2, z, 0, ry, 0);
  const geo2 = geo.clone(); const q = geo2.attributes.position; for (let i = 0; i < q.count; i++) { q.setX(i, q.getX(i) * 1.012); q.setZ(i, q.getZ(i) * 1.012); }
  // rock faces: a darker slab on one side of each peak
  put(g, tmesh(new THREE.ConeGeometry(r * 0.72, h * 0.7, 3, 1, true, 0.4, 1.4), ROCK, { outline: 0.4, fog, side: THREE.DoubleSide }), x, y + h * 0.36, z, 0, ry + R() * 6, 0, 1.02, 1, 1.02);
}

// the sea of clouds far below (a big flat floor with soft mounds) + its far peaks poking through
function cloudSea(g, y, R, n = 260, spread = 5200) {
  put(g, tmesh(G.cyl(spread, spread, 4, 40), '#f4f6fa', { outline: 0, fog: 0.85 }), 0, y, 0);
  const M = []; for (let i = 0; i < n; i++) { const a = R() * 6.28, r = 300 + Math.sqrt(R()) * spread * 0.9, s = 60 + R() * 160; M.push(M4(Math.cos(a) * r, y + s * 0.15, Math.sin(a) * r, s * 1.6, s * 0.45, s * 1.2, R() * 3)); }
  g.add(tinst(G.sphere(1, 12, 8), '#f8f9fb', M, null, { outline: 0.4, fog: 0.85 }));
}

// ===================== THE RIDGE NEAR THE TOP (RG): his rock at the origin, the crest climbs toward -z to the summit =========
// +x = the drop to the east, the sea of clouds and the far peaks; -x = the steep west face. Fixed rope along the crest.
export const RG = { SEAT: V(0.35, 0, 0.2), ROCK_Y: 0.42, SUMMIT: V(-30, 210, -620), h: (x, z) => -0.22 * z + 0.04 * Math.sin(z * 0.3) - Math.pow(Math.abs(x) * 0.9, 1.25) * (x > 0 ? 0.62 : 0.95) + 0.06 * Math.sin(x * 1.3 + z * 0.7) };
export function makeRidge27() {
  const g = new THREE.Group(), R = rng(271);
  g.add(terrain(RG.h, 240, 200, SNOW, 0, -40, { outline: 0, fog: 0.5 }));
  // the long summit ridge beyond the near crest (a rising rock and snow spine) + the summit pyramid
  const sp = []; for (let i = 0; i < 70; i++) { const z = -120 - i * 7.5, x = -4 + 8 * Math.sin(i * 0.21); sp.push(M4(x, -0.22 * z - 6 + 3 * Math.sin(i), z, 14 + R() * 10, 12 + R() * 10, 10 + R() * 8, R() * 3)); }
  g.add(tinst(G.sphere(1, 9, 7), SNOW2, sp, null, { outline: 0.6, fog: 0.5 }));
  const rk = []; for (let i = 0; i < 50; i++) { const z = -100 - i * 10, x = -10 - R() * 16; rk.push(M4(x, -0.22 * z - 10, z, 6 + R() * 8, 10 + R() * 14, 6 + R() * 8, R() * 3, R(), R())); }
  g.add(tinst(G.dodeca(1), ROCK, rk, null, { outline: 0.6, fog: 0.5 }));
  peak(g, RG.SUMMIT.x, 60, RG.SUMMIT.z, 200, 190, 272, 0.55);
  // rocks on the near crest + scattered on the slopes
  const near = [], cn = [];
  for (let i = 0; i < 160; i++) { const x = (R() - 0.5) * (i < 50 ? 6 : 60), z = 8 - R() * 110; if (Math.hypot(x - RG.SEAT.x, z - RG.SEAT.z) < 1.2) continue; const s = 0.15 + R() * (i < 50 ? 0.5 : 1.6); near.push(M4(x, RG.h(x, z) + s * 0.25, z, s, s * (0.6 + R() * 0.6), s, R() * 3, R(), R())); cn.push(col(R() < 0.5 ? ROCK : ROCK2)); }
  g.add(tinst(G.dodeca(1), '#ffffff', near, cn, { outline: 0.8, fog: 0.5 }));
  // his rock (a flat-topped boulder to sit on)
  put(g, tmesh(G.dodeca(0.55), ROCK2, { outline: 1, fog: 0.4 }), RG.SEAT.x, RG.ROCK_Y - 0.55 * 0.55, RG.SEAT.z, 0.3, 0.5, 0, 1.1, 0.55, 0.9);
  // the fixed rope up the crest (stakes + a sagging line), old footprints in the snow
  const st = [], pts = [];
  for (let i = 0; i <= 14; i++) { const z = 14 - i * 9, x = -0.9 + 0.3 * Math.sin(i * 1.7), y = RG.h(x, z); st.push(M4(x, y + 0.3, z, 0.04, 0.6, 0.04)); pts.push(V(x, y + 0.55, z)); if (i < 14) { const z2 = z - 4.5, x2 = x + 0.1; pts.push(V(x2, RG.h(x2, z2) + 0.25, z2)); } }
  g.add(tinst(G.box(1, 1, 1), '#8a8a90', st, null, { outline: 0.4, fog: 0.5 }));
  put(g, tmesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 200, 0.014, 5, false), '#d8452f', { outline: 0.3, fog: 0.5 }), 0, 0, 0);
  const fp = []; for (let i = 0; i < 90; i++) { const z = 10 - i * 1.1, x = -0.35 + 0.18 * Math.sin(i * 0.9) + (i % 2) * 0.24; fp.push(M4(x, RG.h(x, z) + 0.01, z, 0.14, 0.03, 0.3, 0)); }
  g.add(tinst(G.sphere(1, 8, 6), '#c8d4e2', fp, null, { outline: 0, fog: 0.5 }));
  // the drop and the view: the sea of clouds 900 m below, far peaks rising out of it
  const far = new THREE.Group(); g.add(far);
  cloudSea(far, -900, R);
  const P = [[1400, -500, 700, 620, 0.9], [2200, -900, 900, 900, 0.92], [900, 900, 520, 480, 0.9], [2600, 600, 700, 560, 0.94], [-1800, -1200, 800, 720, 0.94], [-2400, 400, 900, 640, 0.95], [3000, -2000, 1000, 820, 0.95], [400, -2600, 900, 700, 0.95], [1700, 1900, 600, 520, 0.94]];
  P.forEach(([x, z, r, h, f], i) => peak(far, x, -980, z, r, h + 300, 280 + i, f, i));
  // the storm: a wall of dark cloud that climbs out of the sea toward the ridge (rise 0..1)
  const storm = new THREE.Group(); g.add(storm);
  const sc = []; for (let i = 0; i < 90; i++) { const a = -1.2 + R() * 2.4, r = 260 + R() * 500, s = 60 + R() * 110; sc.push(M4(Math.cos(a) * r, R() * 260, Math.sin(a) * r * 0.9 - 60, s * 1.4, s, s * 1.2, R() * 3)); }
  storm.add(tinst(G.sphere(1, 12, 9), '#5a6270', sc, null, { outline: 0.6, fog: 0.6 }));
  const sc2 = []; for (let i = 0; i < 60; i++) { const a = -1.4 + R() * 2.8, r = 200 + R() * 380, s = 40 + R() * 90; sc2.push(M4(Math.cos(a) * r, 120 + R() * 220, Math.sin(a) * r * 0.9 - 60, s * 1.4, s * 0.8, s * 1.2, R() * 3)); }
  storm.add(tinst(G.sphere(1, 12, 9), '#7a8290', sc2, null, { outline: 0.5, fog: 0.6 }));
  g.userData = { storm, far, rise: (k) => { storm.visible = k > 0; storm.position.y = -1100 + k * 1020; } };
  g.userData.rise(0);
  return g;
}

// ===================== THE SOUTH COL (SC): the broad saddle between two peaks; FALL = where he lay, CAMP = the tents ===========
// +z = toward the summit slope (rising), -z = the far side (Lhotse face). The camp is 26 m from FALL toward -x.
export const SC = { FALL: V(0, 0, 0), CAMP: V(-26, 0, -6), TENT: V(-22.5, 0, -4.2), h: (x, z) => 0.18 * Math.sin(x * 0.11) * Math.cos(z * 0.13) + 0.07 * Math.sin(x * 0.6 + z * 0.45) + Math.max(0, z - 30) * 0.55 + Math.max(0, -z - 50) * 0.45 + Math.max(0, Math.abs(x + 10) - 90) * 0.2 };
export function makeCol27() {
  const g = new THREE.Group(), R = rng(273);
  g.add(terrain(SC.h, 420, 160, '#e6ecf2', -10, 0, { outline: 0, fog: 0.5 }));
  // the two great slopes: the summit pyramid behind (+z) and the Lhotse wall in front (-z), snow with dark rock bands
  peak(g, 30, -40, 520, 420, 900, 274, 0.6, 0.4); peak(g, -120, -60, -560, 460, 780, 275, 0.6, 1.1); peak(g, -520, -80, 120, 300, 520, 276, 0.7, 2);
  // scree and rocks across the saddle (the col is wind-scoured: rock and hard ice)
  const sr = [], sn = [];
  for (let i = 0; i < 900; i++) { const x = -10 + (R() - 0.5) * 160, z = (R() - 0.5) * 120; if (Math.hypot(x - SC.FALL.x, z - SC.FALL.z) < 1.6) continue; if (Math.hypot(x - SC.CAMP.x, z - SC.CAMP.z) < 7 && R() < 0.8) continue; const s = 0.06 + R() * R() * 0.9; sr.push(M4(x, SC.h(x, z) + s * 0.2, z, s, s * (0.5 + R() * 0.5), s, R() * 3, R(), R())); sn.push(col(R() < 0.6 ? ROCK : R() < 0.5 ? ROCK2 : '#6a6670')); }
  g.add(tinst(G.dodeca(1), '#ffffff', sr, sn, { outline: 0.7, fog: 0.5 }));
  // hard blue ice patches
  const ic = []; for (let i = 0; i < 60; i++) { const x = -10 + (R() - 0.5) * 140, z = (R() - 0.5) * 100; ic.push(M4(x, SC.h(x, z) + 0.01, z, 1 + R() * 4, 0.02, 1 + R() * 3, R() * 3)); }
  g.add(tinst(G.sphere(1, 10, 6), '#c4d8ea', ic, null, { outline: 0, fog: 0.5 }));
  // the camp: dome tents (yellow, orange, red), guy lines, orange oxygen bottles, packs
  const tents = [];
  const TP = [[0, 0, 0.3, '#e8b830'], [3.6, 1.8, -0.4, '#e8743b'], [-3.4, 2.4, 0.9, '#e8b830'], [1.2, -3.6, 0.1, '#d8452f'], [-2.8, -3.0, -0.6, '#e8743b'], [5.2, -2.2, 0.5, '#e8b830'], [-6.0, -0.4, 0.2, '#3a7ab8']];
  for (const [dx, dz, ry, c] of TP) {
    const t = new THREE.Group(); const x = SC.CAMP.x + dx, z = SC.CAMP.z + dz; t.position.set(x, SC.h(x, z) - 0.05, z); t.rotation.y = ry; g.add(t);
    const body = new THREE.Group(); t.add(body);
    put(body, tmesh(G.sphere(1, 22, 12, 0, Math.PI * 2, 0, Math.PI / 2), c, { outline: 1, fog: 0.45 }), 0, 0, 0, 0, 0, 0, 1.15, 1.05, 1.3);
    put(body, tmesh(G.sphere(1, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), c, { outline: 0.8, fog: 0.45 }), 0, 0, 1.2, 0, 0, 0, 0.6, 0.7, 0.55);
    put(body, tmesh(G.sphere(1, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), '#3a3a44', { outline: 0.3, fog: 0.45 }), 0, 0, 1.52, 0, 0, 0, 0.3, 0.52, 0.22);
    for (const a of [0.6, -0.6]) put(body, tmesh(G.torus(1.12, 0.018, Math.PI), '#2a2a30', { outline: 0.2, fog: 0.45 }), 0, 0, 0, 0, a + Math.PI / 2, 0, 1.03, 0.95, 1.18);
    const gl = []; for (let k = 0; k < 4; k++) { const a = k * 1.57 + 0.78; gl.push(M4(Math.cos(a) * 1.5, 0.4, Math.sin(a) * 1.7, 0.012, 0.95, 0.012, 0, Math.cos(a) * 0.9, -Math.sin(a) * 0.9)); }
    t.add(tinst(G.box(1, 1, 1), '#e8e4da', gl, null, { outline: 0, fog: 0.45 }));
    t.userData.body = body; tents.push(t);
  }
  const ob = [], obc = []; for (let i = 0; i < 22; i++) { const x = SC.CAMP.x + (R() - 0.5) * 12, z = SC.CAMP.z + (R() - 0.5) * 9; ob.push(M4(x, SC.h(x, z) + 0.1, z, 0.1, 0.6, 0.1, R() * 3, Math.PI / 2, 0)); obc.push(col(R() < 0.7 ? '#e8743b' : '#8a8a92')); }
  g.add(tinst(G.capsule(1, 0.6), '#ffffff', ob, obc, { outline: 0.5, fog: 0.45 }));
  const pk = []; for (let i = 0; i < 8; i++) { const x = SC.CAMP.x + (R() - 0.5) * 10, z = SC.CAMP.z + (R() - 0.5) * 8; pk.push(M4(x, SC.h(x, z) + 0.3, z, 0.35, 0.5, 0.25, R() * 3)); }
  g.add(tinst(rbox(1, 1, 1, 0.2), '#3a4a6a', pk, null, { outline: 0.6, fog: 0.45 }));
  // a low stone wall the climbers built against the wind
  const wl = []; for (let i = 0; i < 40; i++) { const a = -0.6 + i * 0.05, x = SC.CAMP.x + Math.cos(a) * 9, z = SC.CAMP.z + Math.sin(a) * 9; wl.push(M4(x, SC.h(x, z) + 0.2, z, 0.35, 0.3, 0.3, R() * 3, R(), R())); }
  g.add(tinst(G.dodeca(1), ROCK2, wl, null, { outline: 0.6, fog: 0.45 }));
  // the snow drift that half buries him (placed over his legs by the episode), the hollow where he lay
  const drift = tmesh(G.sphere(1, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), '#f2f5f8', { outline: 0.8, fog: 0.45 }); g.add(drift); drift.visible = false;
  g.userData = { tents, drift, flap: (tv, k = 1) => tents.forEach((t, i) => { const b = t.userData.body; b.scale.set(1 + 0.04 * k * Math.sin(tv * 13 + i), 1 - 0.05 * k * Math.abs(Math.sin(tv * 11 + i * 2)), 1 + 0.03 * k * Math.sin(tv * 9 + i)); }) };
  return g;
}

// ===================== THE GLACIER VALLEY (CW): the helicopter lands at LZ; walls rise on both sides; camp tents up-valley =====
export const CW = { LZ: V(0, 0, 0), WALK: V(-5, 0, -18), h: (x, z) => 0.25 * Math.sin(x * 0.07) * Math.cos(z * 0.05) + 0.1 * Math.sin(x * 0.3 + z * 0.2) + Math.pow(Math.max(0, Math.abs(x) - 70) * 0.09, 2) * 1.2 - z * 0.03 };
export function makeCwm27() {
  const g = new THREE.Group(), R = rng(277);
  g.add(terrain(CW.h, 600, 180, '#eef2f6', 0, -120, { outline: 0, fog: 0.4 }));
  // the great walls (left: a long fluted face; right: a rock-banded wall) and the head of the valley
  peak(g, -330, -60, -120, 300, 900, 278, 0.55, 0.3); peak(g, -300, -60, -420, 280, 800, 279, 0.55, 1.2);
  peak(g, 330, -60, -60, 300, 860, 280, 0.55, 2.1); peak(g, 320, -60, -380, 300, 980, 281, 0.55, 0.7);
  peak(g, 40, -40, -900, 520, 1100, 282, 0.6, 1.7);
  // crevasses: dark blue cuts across the glacier, with snow lips
  const cv = [], cl = []; for (let i = 0; i < 70; i++) { const x = (R() - 0.5) * 150, z = 30 - R() * 300; if (Math.hypot(x, z) < 14 || Math.hypot(x - CW.WALK.x, z - CW.WALK.z) < 10) continue; const L = 4 + R() * 14, ry = (R() - 0.5) * 0.5; cv.push(M4(x, CW.h(x, z) - 0.02, z, L, 0.06, 0.35 + R() * 0.4, ry)); cl.push(M4(x, CW.h(x, z) + 0.04, z + 0.45, L * 1.05, 0.12, 0.25, ry)); }
  g.add(tinst(G.box(1, 1, 1), '#4a7ab0', cv, null, { outline: 0.3, fog: 0.4 })); g.add(tinst(G.sphere(1, 8, 6), '#f8fafc', cl, null, { outline: 0.3, fog: 0.4 }));
  // seracs (ice blocks) and rocks along the sides, the climbers' camp up the valley
  const se = []; for (let i = 0; i < 120; i++) { const s = R() < 0.5 ? -1 : 1, x = s * (40 + R() * 40), z = 40 - R() * 340, k = 1 + R() * 5; se.push(M4(x, CW.h(x, z) + k * 0.4, z, k, k * (0.8 + R()), k, R() * 3, R() * 0.3, R() * 0.3)); }
  g.add(tinst(G.box(1, 1, 1), '#d4e2ee', se, null, { outline: 0.7, fog: 0.4 }));
  const tc = [], tcc = []; for (let i = 0; i < 9; i++) { const x = -16 + (i % 3) * 4 + R(), z = -58 - Math.floor(i / 3) * 4 + R(); tc.push(M4(x, CW.h(x, z), z, 1.15, 1.0, 1.3, R())); tcc.push(col(['#e8b830', '#e8743b', '#d8452f'][i % 3])); }
  g.add(tinst(G.sphere(1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), '#ffffff', tc, tcc, { outline: 0.9, fog: 0.4 }));
  // a marked landing spot: a ring of packs and orange bottles (no letters)
  const lm = []; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28; lm.push(M4(Math.cos(a) * 7, CW.h(Math.cos(a) * 7, Math.sin(a) * 7) + 0.12, Math.sin(a) * 7, 0.12, 0.5, 0.12, 0, Math.PI / 2, a)); }
  g.add(tinst(G.capsule(1, 0.6), '#e8743b', lm, null, { outline: 0.5, fog: 0.4 }));
  return g;
}

// ===================== THE HELICOPTER: plain red and white, no numbers, no markings; skids at y 0; nose toward +z ============
export const HE = { PILOT: V(0.42, 0.74, 1.0), REAR: V(-0.35, 0.74, 0.1), DOOR: V(-1.0, 0.5, 0.35) };
export function makeHeli27() {
  const g = new THREE.Group(), o = { outline: 1, fog: 0.3 };
  const RED = '#c8342a', WH = '#f2efe8', GL = '#8ab8d4', DK = '#2a2a30';
  // the cabin: an egg shape open at the front (the glass bubble), red at the back and roof, white under the nose
  const P = Math.PI, F = 1.05, B = (c, ps, pl, ts, tl, ol = 1) => put(g, tmesh(G.sphere(1, 28, 18, ps, pl, ts, tl), c, { outline: ol, fog: 0.3, side: THREE.DoubleSide }), 0, 1.25, 0.3, 0, 0, 0, 0.95, 0.85, 1.55);
  B(RED, P / 2 + F, 2 * P - 2 * F, 0, P);
  B(RED, P / 2 - F, 2 * F, 0, 0.32, 0.6);
  B(WH, P / 2 - F, 2 * F, 1.72, P - 1.72, 0.6);
  const glass = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 18, P / 2 - F, 2 * F, 0.32, 1.4), new THREE.MeshBasicMaterial({ color: GL, transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide }));
  glass.position.set(0, 1.25, 0.3); glass.scale.set(0.95, 0.85, 1.55); g.add(glass);
  put(g, tmesh(G.box(0.04, 0.9, 0.04), DK, { outline: 0.3, fog: 0.3 }), 0, 1.55, 1.6, -0.7, 0, 0);
  put(g, tmesh(G.cyl(0.32, 0.16, 4.2, 12), RED, o), 0, 1.45, -2.9, Math.PI / 2, 0, 0);
  put(g, tmesh(rbox(0.08, 1.1, 0.8, 0.04), RED, o), 0, 1.95, -4.85, 0.25, 0, 0);
  put(g, tmesh(rbox(1.2, 0.06, 0.4, 0.03), RED, o), 0, 1.5, -4.3);
  put(g, tmesh(rbox(1.0, 0.36, 1.2, 0.15), RED, o), 0, 2.08, -0.15);
  put(g, tmesh(G.cyl(0.1, 0.1, 0.35, 10), DK, o), 0, 2.4, 0.05);
  const rotor = new THREE.Group(); rotor.position.set(0, 2.6, 0.05); g.add(rotor);
  for (let i = 0; i < 3; i++) put(rotor, tmesh(G.box(5.0, 0.04, 0.3), DK, { outline: 0.5, fog: 0.3 }), Math.cos(i * 2.094) * 2.5, 0, Math.sin(i * 2.094) * 2.5, 0, -i * 2.094, 0);
  put(rotor, tmesh(G.cyl(0.18, 0.18, 0.12, 12), DK, o), 0, 0, 0);
  const blur = new THREE.Mesh(new THREE.CircleGeometry(5.1, 48), new THREE.MeshBasicMaterial({ color: '#3a3a40', transparent: true, opacity: 0.18, depthWrite: false, side: THREE.DoubleSide })); blur.rotation.x = -Math.PI / 2; rotor.add(blur);
  const tail = new THREE.Group(); tail.position.set(0.12, 1.9, -4.9); g.add(tail);
  for (let i = 0; i < 2; i++) put(tail, tmesh(G.box(0.03, 1.0, 0.12), DK, { outline: 0.3, fog: 0.3 }), 0, 0, 0, i * Math.PI / 2, 0, 0);
  for (const s of [-1, 1]) {
    put(g, tmesh(G.cyl(0.05, 0.05, 3.0, 8), DK, o), s * 0.95, 0.05, 0.3, Math.PI / 2, 0, 0);
    for (const z of [-0.4, 1.0]) put(g, tmesh(G.cyl(0.04, 0.04, 0.6, 8), DK, o), s * 0.8, 0.35, z, 0, 0, s * 0.4);
  }
  // the open sliding door on the left side + a seat inside
  put(g, tmesh(rbox(0.06, 0.8, 0.9, 0.03), RED, o), -0.98, 1.25, -0.4);
  put(g, tmesh(rbox(0.7, 0.12, 0.5, 0.04), '#4a4a54', { outline: 0.4, fog: 0.3 }), -0.3, 0.62, 0.05);
  put(g, tmesh(rbox(0.5, 0.12, 0.45, 0.04), '#4a4a54', { outline: 0.4, fog: 0.3 }), 0.42, 0.62, 0.95);
  put(g, tmesh(G.box(1.6, 0.08, 2.6), '#3a3a42', { outline: 0, fog: 0.3 }), 0, 0.5, 0.3);
  g.userData = { rotor, tail, spin: (tv, rate = 1) => { rotor.rotation.y = tv * 31 * rate; tail.rotation.x = tv * 47 * rate; blur.material.opacity = 0.18 * Math.min(1, rate); } };
  return g;
}

// ===================== THE HOUSE IN DALLAS (1996): a living room; the phone on the side table at HM.PHONE; sofa at HM.SOFA ======
export const HM = { PHONE: V(-1.55, 0.62, -0.55), SOFA: V(0.2, 0, -1.6), SEAT_Y: 0.46, ARM: V(-1.25, 0, -0.2), PHOTO: V(0.2, 1.65, -2.45) };
export function makeHome27() {
  const g = new THREE.Group(), R = rng(279), O = { outline: 0.7, fog: 0.15 };
  const floor = part(-4, -3.5, 4, 3.5, 70, (c) => { c.fillStyle = '#b08a62'; c.fillRect(-4, -3.5, 8, 7); for (let x = -4; x < 4; x += 0.18) { c.fillStyle = ['#a27c56', '#b89268', '#a8845c'][Math.floor((x + 9) * 7) % 3]; c.fillRect(x + 0.01, -3.5, 0.16, 7); } }, { fog: 0.1 });
  floor.rotation.x = -Math.PI / 2; g.add(floor);
  const rug = part(-1.5, -1.0, 1.5, 1.0, 120, (c) => { c.fillStyle = '#3a5a6a'; c.fillRect(-1.5, -1, 3, 2); c.strokeStyle = '#e8d8b0'; c.lineWidth = 0.05; c.strokeRect(-1.3, -0.8, 2.6, 1.6); c.fillStyle = '#c8783a'; for (let i = 0; i < 8; i++) { c.beginPath(); c.arc(-1.05 + i * 0.3, 0, 0.07, 0, 6.28); c.fill(); } }, { fog: 0.1 });
  rug.rotation.x = -Math.PI / 2; rug.position.set(0.2, 0.006, -0.3); g.add(rug);
  // walls: warm cream, a wood skirting, a window with blinds (evening outside), a doorway
  put(g, tmesh(G.box(8, 2.8, 0.1), '#e8dcc0', { outline: 0, fog: 0.1 }), 0, 1.4, -2.55);
  put(g, tmesh(G.box(0.1, 2.8, 7), '#e2d4b4', { outline: 0, fog: 0.1 }), -3.2, 1.4, 0);
  put(g, tmesh(G.box(0.1, 2.8, 7), '#e2d4b4', { outline: 0, fog: 0.1 }), 3.4, 1.4, 0);
  put(g, tmesh(G.box(8, 0.12, 0.03), '#7a5a3a', { outline: 0.2, fog: 0.1 }), 0, 0.06, -2.49);
  put(g, tmesh(G.box(1.5, 1.3, 0.04), '#2a3a5a', { outline: 0.4, fog: 0.1 }), 2.1, 1.55, -2.5);
  const bl = []; for (let i = 0; i < 14; i++) bl.push(M4(2.1, 0.95 + i * 0.088, -2.47, 1.5, 0.03, 0.02)); g.add(tinst(G.box(1, 1, 1), '#f2ecdc', bl, null, { outline: 0.1, fog: 0.1 }));
  put(g, tmesh(G.box(1.6, 0.06, 0.12), '#f2ecdc', { outline: 0.3, fog: 0.1 }), 2.1, 0.88, -2.45);
  put(g, tmesh(G.box(0.12, 2.2, 1.1), '#6a4a30', { outline: 0.4, fog: 0.1 }), -3.14, 1.1, 1.6);
  // the sofa (back to the wall), an armchair, the coffee table with magazines and a bowl, a floor lamp
  const sofa = new THREE.Group(); sofa.position.copy(HM.SOFA); g.add(sofa);
  put(sofa, tmesh(rbox(2.3, 0.42, 0.85, 0.1), '#7a8a6a', O), 0, 0.21, 0); put(sofa, tmesh(rbox(2.3, 0.6, 0.22, 0.1), '#7a8a6a', O), 0, 0.68, -0.36);
  for (const s of [-1, 1]) put(sofa, tmesh(rbox(0.22, 0.62, 0.85, 0.1), '#6a7a5c', O), s * 1.16, 0.31, 0);
  for (let i = 0; i < 3; i++) put(sofa, tmesh(rbox(0.7, 0.12, 0.7, 0.06), '#8a9a78', O), -0.74 + i * 0.74, 0.47, 0.04);
  put(sofa, tmesh(rbox(0.4, 0.4, 0.12, 0.08), '#c8783a', O), -0.85, 0.68, -0.18, 0.1, 0.2, 0.15);
  const arm = new THREE.Group(); arm.position.set(1.9, 0, 0.3); arm.rotation.y = -1.1; g.add(arm);
  put(arm, tmesh(rbox(0.85, 0.42, 0.8, 0.1), '#8a5a44', O), 0, 0.21, 0); put(arm, tmesh(rbox(0.85, 0.6, 0.2, 0.1), '#8a5a44', O), 0, 0.68, -0.32);
  for (const s of [-1, 1]) put(arm, tmesh(rbox(0.18, 0.55, 0.8, 0.08), '#7a4e3a', O), s * 0.42, 0.3, 0);
  put(g, tmesh(rbox(1.2, 0.08, 0.6, 0.03), '#6a4a30', O), 0.2, 0.42, -0.25);
  for (const [x, z] of [[-0.35, -0.5], [0.75, -0.5], [-0.35, 0], [0.75, 0]]) put(g, tmesh(G.box(0.05, 0.4, 0.05), '#5a3e28', { outline: 0.3, fog: 0.1 }), x, 0.2, z);
  put(g, tmesh(G.box(0.3, 0.02, 0.22), '#d8452f', { outline: 0.2, fog: 0.1 }), 0.0, 0.47, -0.2, 0, 0.3, 0); put(g, tmesh(G.box(0.28, 0.02, 0.2), '#3a6ab0', { outline: 0.2, fog: 0.1 }), 0.05, 0.49, -0.18, 0, -0.2, 0);
  put(g, tmesh(G.sphere(0.16, 16, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), '#c8a060', { outline: 0.4, fog: 0.1 }), 0.5, 0.6, -0.3);
  put(g, tmesh(G.cyl(0.02, 0.02, 1.5, 8), '#3a3a3a', { outline: 0.3, fog: 0.1 }), 1.55, 0.75, -2.1); put(g, tmesh(G.cyl(0.18, 0.18, 0.04, 16), '#3a3a3a', { outline: 0.3, fog: 0.1 }), 1.55, 0.02, -2.1);
  const shade = tmesh(G.cyl(0.14, 0.24, 0.3, 18, 1, true), '#f2dca0', { outline: 0.5, fog: 0.1, side: THREE.DoubleSide }); put(g, shade, 1.55, 1.55, -2.1);
  // the side table with the phone (1990s desk phone, coiled cord) and a small lamp
  put(g, tmesh(rbox(0.55, 0.06, 0.55, 0.03), '#6a4a30', O), HM.PHONE.x, 0.58, HM.PHONE.z); put(g, tmesh(G.box(0.5, 0.55, 0.5), '#5a3e28', O), HM.PHONE.x, 0.28, HM.PHONE.z);
  const phone = makePhone(); phone.position.set(HM.PHONE.x + 0.05, 0.61, HM.PHONE.z + 0.05); phone.rotation.y = 0.5; g.add(phone);
  put(g, tmesh(G.cyl(0.06, 0.08, 0.3, 12), '#c8a060', { outline: 0.4, fog: 0.1 }), HM.PHONE.x - 0.15, 0.76, HM.PHONE.z - 0.15); put(g, tmesh(G.cyl(0.08, 0.14, 0.18, 14, 1, true), '#f2ecdc', { outline: 0.4, fog: 0.1, side: THREE.DoubleSide }), HM.PHONE.x - 0.15, 1.0, HM.PHONE.z - 0.15);
  // the bookshelf, framed pictures (a mountain picture over the sofa, family pictures without faces: a beach, a house), plant, TV
  const sh = new THREE.Group(); sh.position.set(-3.0, 0, -1.2); sh.rotation.y = Math.PI / 2; g.add(sh);
  put(sh, tmesh(G.box(1.6, 2.0, 0.36), '#6a4a30', O), 0, 1.0, 0);
  const bk = [], bc = []; for (let s = 0; s < 4; s++) for (let i = 0; i < 12; i++) { if (R() < 0.15) continue; const w = 0.04 + R() * 0.05, h = 0.22 + R() * 0.12; bk.push(M4(-0.68 + i * 0.12, 0.2 + s * 0.48 + h / 2, 0.08, w, h, 0.22)); bc.push(col(['#8a2a2a', '#2a4a6a', '#c8a060', '#3a6a4a', '#e8dcc0', '#5a3a6a'][Math.floor(R() * 6)])); }
  sh.add(tinst(G.box(1, 1, 1), '#ffffff', bk, bc, { outline: 0.3, fog: 0.1 }));
  const frame = (x, y, z, w, h, draw, ry = 0) => { const f = new THREE.Group(); f.position.set(x, y, z); f.rotation.y = ry; g.add(f); put(f, tmesh(G.box(w + 0.08, h + 0.08, 0.04), '#3a2a1e', { outline: 0.4, fog: 0.1 }), 0, 0, 0); const p = part(-w / 2, -h / 2, w / 2, h / 2, 160, draw, { fog: 0.1 }); p.position.z = 0.025; f.add(p); return f; };
  frame(HM.PHOTO.x, HM.PHOTO.y, HM.PHOTO.z, 1.1, 0.7, (c) => { c.fillStyle = '#5a8ac8'; c.fillRect(-0.55, -0.35, 1.1, 0.7); c.fillStyle = '#f4f6fa'; c.beginPath(); c.moveTo(-0.55, -0.35); c.lineTo(-0.2, 0.05); c.lineTo(0.02, -0.08); c.lineTo(0.22, 0.22); c.lineTo(0.55, -0.15); c.lineTo(0.55, -0.35); c.fill(); c.fillStyle = '#6a6a76'; c.beginPath(); c.moveTo(0.22, 0.22); c.lineTo(0.3, 0.02); c.lineTo(0.18, -0.1); c.fill(); });
  frame(-1.0, 1.7, -2.47, 0.4, 0.3, (c) => { c.fillStyle = '#e8c88a'; c.fillRect(-0.2, -0.15, 0.4, 0.3); c.fillStyle = '#4a8ac8'; c.fillRect(-0.2, 0.02, 0.4, 0.13); });
  frame(-1.0, 1.25, -2.47, 0.3, 0.38, (c) => { c.fillStyle = '#7aa85a'; c.fillRect(-0.15, -0.19, 0.3, 0.38); c.fillStyle = '#c84a3a'; c.fillRect(-0.08, -0.12, 0.16, 0.14); });
  put(g, tmesh(G.cyl(0.16, 0.12, 0.3, 14), '#b0603a', O), 2.9, 0.15, -2.1);
  const lv = []; for (let i = 0; i < 14; i++) { const a = i * 2.4; lv.push(M4(2.9 + Math.cos(a) * 0.15, 0.55 + (i % 5) * 0.12, -2.1 + Math.sin(a) * 0.15, 0.08, 0.32, 0.03, a, 0.4, 0)); }
  g.add(tinst(G.sphere(1, 8, 6), '#3a7a4a', lv, null, { outline: 0.4, fog: 0.1 }));
  put(g, tmesh(rbox(1.2, 0.5, 0.45, 0.04), '#5a3e28', O), 3.0, 0.25, 0.8, 0, -Math.PI / 2, 0);
  put(g, tmesh(rbox(0.7, 0.55, 0.55, 0.08), '#2a2a2e', O), 3.0, 0.78, 0.8, 0, -Math.PI / 2, 0);
  put(g, tmesh(G.box(0.56, 0.42, 0.02), '#3a4a58', { outline: 0, fog: 0.1 }), 2.71, 0.79, 0.8, 0, -Math.PI / 2, 0);
  // ceiling
  put(g, tmesh(G.box(8, 0.1, 7), '#f2ecdc', { outline: 0, fog: 0.1 }), 0, 2.85, 0);
  g.userData = { phone, shade };
  return g;
}

// ===================== BLOWING SNOW: streaks that race past the camera (dir = wind direction); update(t, cam, k) ==============
export function makeBlizzard(n = 700, box = V(26, 14, 26), seed = 283) {
  const R = rng(seed), g = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({ color: '#f4f8fc', transparent: true, opacity: 0.85, depthWrite: false, fog: false });
  const geo = new THREE.PlaneGeometry(1, 1);
  const mesh = new THREE.InstancedMesh(geo, mat, n); mesh.frustumCulled = false; g.add(mesh);
  const P = []; for (let i = 0; i < n; i++) P.push([R(), R(), R(), 0.6 + R() * 0.8, 0.02 + R() * 0.03]);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = V(1, 1, 1), p = V(0, 0, 0);
  g.userData.update = (t, cam, k = 1, dir = V(1, -0.15, 0.3)) => {
    g.visible = k > 0; if (!k) return;
    const d = dir.clone().normalize(), c = cam.position, sp = 22 * k;
    mat.opacity = 0.85 * Math.min(1, k);
    q.copy(cam.quaternion);
    // streak along the wind as seen from the camera: rotate the plane in screen space
    const sd = d.clone().applyQuaternion(cam.quaternion.clone().invert()); const ang = Math.atan2(sd.y, sd.x);
    q.multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), ang));
    for (let i = 0; i < n; i++) {
      const [a, b, e, v, w] = P[i];
      const f = (x) => ((x % 1) + 1) % 1;
      p.set(c.x + (f(a + t * v * sp / box.x * d.x) - 0.5) * box.x, c.y + (f(b + t * v * sp / box.y * d.y) - 0.5) * box.y, c.z + (f(e + t * v * sp / box.z * d.z) - 0.5) * box.z);
      const dd = p.distanceTo(c), nk = dd < 1.4 ? 0 : Math.min(1, (dd - 1.4) / 1.5);
      s.set(w * (4 + 6 * k) * nk, w * nk, 1);
      m.compose(p, q, s); mesh.setMatrixAt(i, m);
    }
    mesh.instanceMatrix.needsUpdate = true;
  };
  return g;
}
