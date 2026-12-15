// 3D toon sets for Day 24 (Michael Holmes, a skydiving cameraman: December 2006 over Lake Taupo, New Zealand, his main
// parachute tangled and spun, the reserve did not work properly either, his helmet camera filmed it all, he waved and said
// "bye", and a big blackberry bush next to a car park at Five Mile Bay broke his fall: a punctured lung, a broken ankle,
// alive; he went back to skydiving).
// Owner rules: dense sets, no logos (plain cars, plain plane), no flags, no faces in the sky, no gore, stylised people.
// Reused read-only from Day 20 (sets_ep20.js): the sky over farmland, the jump plane, the pack, the canopy, the drop zone,
// the hospital. New here: the lake (Lake Taupo) laid into that sky, with its shore towns and the far volcanoes, and the
// landing site at the lakeside: grass, a gravel car park with plain cars, the big blackberry bush (BU), trees, the water.
import * as THREE from 'three';
import { rng } from './draw.js';
import { tmesh, tinst, G, rbox } from './toon.js';
import { put } from './sets_ep3.js';
import { makeExtra } from './sets_ep2.js';
import { terrain, forest } from './sets_ep4.js';
import { makeSky20 } from './sets_ep20.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const M4 = (x, y, z, sx, sy, sz, ry = 0, rx = 0, rz = 0) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(sx, sy, sz));
const col = (h) => new THREE.Color(h);
const pick = (r, a) => a[Math.floor(r() * a.length)];

// ===================== THE SKY OVER THE LAKE: Day 20's farmland sky + a big lake, shore towns, far volcanoes =====================
// The lake centre sits LK.C (in ground coordinates, the ground group is moved down by alt(h)); the landing bay is on the north
// shore near LK.BAY. Its glint follows the sun.
export const LK = { C: V(260, 0, -620), RX: 820, RZ: 560, BAY: V(120, 0, -70) };
export function makeLakeSky24() {
  const g = makeSky20(), SU = g.userData, R = rng(241);
  const lake = new THREE.Group(); SU.ground.add(lake);
  // the water: a wobbly ellipse (shape), two tones, a light beach rim
  const shape = (k, wob) => { const s = new THREE.Shape(); for (let i = 0; i <= 96; i++) { const a = (i / 96) * Math.PI * 2; const w = 1 + wob * (0.06 * Math.sin(a * 3 + 1) + 0.04 * Math.sin(a * 7 + 2) + 0.025 * Math.sin(a * 13)); const x = Math.cos(a) * LK.RX * k * w, z = Math.sin(a) * LK.RZ * k * w; i ? s.lineTo(x, z) : s.moveTo(x, z); } return s; };
  const flat = (shp, c, y, fogK = 0.8) => { const geo = new THREE.ShapeGeometry(shp, 2); geo.rotateX(Math.PI / 2); const m = tmesh(geo, c, { outline: 0, fog: fogK, side: THREE.DoubleSide }); m.position.set(LK.C.x, y, LK.C.z); lake.add(m); return m; };
  flat(shape(1.03, 1), '#d8cca8', 0.55);
  flat(shape(1.0, 1), '#3f7fa8', 0.62);
  flat(shape(0.72, 0.6), '#356f98', 0.66);
  // sun glints (small bright flecks on the water)
  const gl = []; for (let i = 0; i < 260; i++) { const a = R() * 6.28, r = Math.sqrt(R()) * 0.9; gl.push(M4(LK.C.x + Math.cos(a) * LK.RX * r, 0.7, LK.C.z + Math.sin(a) * LK.RZ * r, 6 + R() * 16, 0.05, 0.8 + R() * 1.5, R() * 0.3)); }
  lake.add(tinst(G.box(1, 1, 1), '#cfe6f2', gl, null, { outline: 0, fog: 0.8 }));
  // the shore town (north-east shore): blocks with red and grey roofs, a grid of streets, trees
  const B = [], BR = [], BC = [];
  for (let i = 0; i < 520; i++) { const a = -0.3 - R() * 1.5, r = 1.06 + R() * 0.16; const x = LK.C.x + Math.cos(a) * LK.RX * r, z = LK.C.z + Math.sin(a) * LK.RZ * r; const ry = R() * 0.4; B.push(M4(x, 2.5, z, 6 + R() * 6, 5, 6 + R() * 5, ry)); BR.push(M4(x, 5.4, z, 7 + R() * 6, 1.2, 7 + R() * 5, ry)); BC.push(col(pick(R, ['#9a3a2e', '#6a6e74', '#3a5a7a', '#a8a8a0']))); }
  lake.add(tinst(G.box(1, 1, 1), '#ece6da', B, null, { outline: 0.4, fog: 0.8 }));
  lake.add(tinst(G.box(1, 1, 1), '#ffffff', BR, BC, { outline: 0.3, fog: 0.8 }));
  // the landing bay on the north shore: a darker green clump (the bush and the trees) and the grey car park
  put(lake, tmesh(G.box(40, 0.4, 26), '#9a968c', { outline: 0, fog: 0.8 }), LK.BAY.x - 30, 0.7, LK.BAY.z + 12);
  const T = []; for (let i = 0; i < 160; i++) { const x = LK.BAY.x + (R() - 0.5) * 160, z = LK.BAY.z + 20 + R() * 70, s = 4 + R() * 5; T.push(M4(x, s, z, s, s * 1.2, s)); }
  lake.add(tinst(G.sphere(1, 9, 7), '#3e6a40', T, null, { outline: 0.4, fog: 0.8 }));
  // the far volcanoes to the south (snow caps), low hills round the lake
  const cone = (x, z, r, h, snow) => { put(lake, tmesh(G.cyl(r * 0.08, r, h, 12), '#6a7058', { outline: 0.4, fog: 0.95 }), x, h / 2, z); if (snow) put(lake, tmesh(G.cyl(r * 0.07, r * 0.32, h * 0.32, 12), '#f4f2ee', { outline: 0.3, fog: 0.95 }), x, h * 0.84, z); };
  cone(LK.C.x - 200, LK.C.z - 1900, 700, 520, true); cone(LK.C.x + 500, LK.C.z - 2100, 560, 380, true); cone(LK.C.x - 900, LK.C.z - 2000, 420, 260, false);
  const H = []; for (let i = 0; i < 40; i++) { const a = R() * 6.28, r = 1.25 + R() * 0.5; H.push(M4(LK.C.x + Math.cos(a) * LK.RX * r, 0, LK.C.z + Math.sin(a) * LK.RZ * r, 120 + R() * 160, 30 + R() * 50, 90 + R() * 120, R() * 3)); }
  lake.add(tinst(G.sphere(1, 12, 8), '#6a8a4e', H, null, { outline: 0.3, fog: 0.85 }));
  SU.lake = lake;
  return g;
}

// ===================== THE LANDING SITE: Five Mile Bay, the lakeside; BU.BUSH = the centre of the blackberry bush ==================
// +z = inland (the car park), -z = the lake. The bush is a long hump ~5 m x 3.5 m, ~2 m high.
export const BU = { BUSH: V(0, 0, 0), RX: 2.6, RZ: 1.8, TOP: 2.0, CAR: V(-3, 0, 7.5), WATER_Z: -22 };
export const bushH = (x, z) => { const u = (x - BU.BUSH.x) / BU.RX, w = (z - BU.BUSH.z) / BU.RZ, r = u * u + w * w; return r < 1 ? BU.TOP * Math.sqrt(1 - r) : 0; };
export function makeBay24() {
  const g = new THREE.Group(), R = rng(242);
  const H = (x, z) => 0.2 * Math.sin(x * 0.08) * Math.cos(z * 0.06) + Math.max(0, z - 30) * 0.06 - Math.max(0, -z - 14) * 0.05;
  g.add(terrain(H, 360, 120, '#8aa656', 0, 0, { fog: 0.5 }));
  // the lake: water, a strip of pale pumice sand, the far shore hills and the volcano
  put(g, tmesh(G.box(900, 0.1, 520), '#3f7fa8', { outline: 0, fog: 0.6 }), 0, -0.55, BU.WATER_Z - 260);
  put(g, tmesh(G.box(900, 0.06, 7), '#d8cca8', { outline: 0, fog: 0.5 }), 0, -0.45, BU.WATER_Z + 2);
  const wv = []; for (let i = 0; i < 500; i++) wv.push(M4((R() - 0.5) * 400, -0.48, BU.WATER_Z - 2 - R() * 160, 1 + R() * 4, 0.04, 0.12, (R() - 0.5) * 0.2));
  g.add(tinst(G.box(1, 1, 1), '#cfe6f2', wv, null, { outline: 0, fog: 0.6 }));
  const hills = []; for (let i = 0; i < 26; i++) hills.push(M4(-420 + i * 34 + (R() - 0.5) * 20, -2, -330 - R() * 60, 40 + R() * 50, 18 + R() * 26, 30, 0));
  g.add(tinst(G.sphere(1, 12, 8), '#6f8a5a', hills, null, { outline: 0.3, fog: 0.9 }));
  put(g, tmesh(G.cyl(14, 120, 80, 14), '#7a7e70', { outline: 0.4, fog: 0.95 }), 90, 36, -620);
  put(g, tmesh(G.cyl(12, 40, 26, 14), '#f2f0ec', { outline: 0.3, fog: 0.95 }), 90, 66, -620);
  // the gravel car park inland of the bush, lines, plain cars (no badges), a low fence of posts and rail, a bin, a table
  put(g, tmesh(G.box(22, 0.06, 11), '#b4ab9a', { outline: 0 }), -2, 0.04, 9.5);
  const grv = []; for (let i = 0; i < 900; i++) grv.push(M4(-2 + (R() - 0.5) * 21, 0.08, 9.5 + (R() - 0.5) * 10.5, 0.05 + R() * 0.12, 0.03, 0.05 + R() * 0.1, R() * 3));
  g.add(tinst(G.box(1, 1, 1), '#8f877a', grv, null, { outline: 0 }));
  for (let i = 0; i < 7; i++) put(g, tmesh(G.box(0.1, 0.02, 4.4), '#ece8de', { outline: 0 }), -11 + i * 3, 0.08, 11.6);
  const car = (x, z, c, ry) => { const k = new THREE.Group(); k.position.set(x, 0, z); k.rotation.y = ry; g.add(k); put(k, tmesh(rbox(1.8, 0.7, 4.2, 0.15), c, { outline: 0.8 }), 0, 0.6, 0); put(k, tmesh(rbox(1.6, 0.6, 2.2, 0.15), c, { outline: 0.8 }), 0, 1.15, -0.2); put(k, tmesh(G.box(1.62, 0.42, 2.0), '#3a4a5a', { outline: 0.3 }), 0, 1.18, -0.2); for (const [a, b] of [[-0.85, 1.3], [0.85, 1.3], [-0.85, -1.3], [0.85, -1.3]]) put(k, tmesh(G.cyl(0.33, 0.33, 0.22, 16), '#1e1e22', { outline: 0.4 }), a, 0.33, b, 0, 0, Math.PI / 2); return k; };
  car(-9.5, 11.5, '#7a2a2a', 0); car(-3.5, 11.8, '#e8e4da', 0.05); car(2.5, 11.4, '#2a4a7a', -0.04); car(5.5, 11.6, '#c8b070', 0);
  for (let i = 0; i < 16; i++) put(g, tmesh(G.cyl(0.07, 0.08, 0.8, 8), '#6a5038', { outline: 0.3 }), -13 + i * 1.6, 0.4, 3.7);
  put(g, tmesh(G.box(25, 0.08, 0.1), '#7a6048', { outline: 0.3 }), -1, 0.7, 3.7);
  put(g, tmesh(rbox(1.8, 0.06, 0.8, 0.02), '#8a6a48', { outline: 0.5 }), 9, 0.75, 4.5); for (const s of [-1, 1]) put(g, tmesh(rbox(1.8, 0.05, 0.3, 0.02), '#8a6a48', { outline: 0.4 }), 9, 0.45, 4.5 + s * 0.6);
  put(g, tmesh(G.cyl(0.25, 0.22, 0.8, 14), '#3a5a3a', { outline: 0.5 }), 7, 0.4, 4.2);
  // THE BLACKBERRY BUSH: a mass of dark leafy clumps on a hump, arching thorny canes, white flowers, red and black berries
  const bush = new THREE.Group(); bush.position.copy(BU.BUSH); g.add(bush);
  const L = [], LC = [], greens = ['#2f5a34', '#3a6a3a', '#264c2c', '#466e3a', '#33603a'];
  for (let i = 0; i < 420; i++) { const a = R() * 6.28, r = Math.sqrt(R()); const x = Math.cos(a) * BU.RX * r, z = Math.sin(a) * BU.RZ * r; const y = Math.max(0.15, bushH(BU.BUSH.x + x, BU.BUSH.z + z) - 0.15 + R() * 0.25); const s = 0.28 + R() * 0.34; L.push(M4(x, y, z, s * 1.3, s, s * 1.2, R() * 3)); LC.push(col(pick(R, greens))); }
  bush.add(tinst(G.sphere(1, 10, 8), '#ffffff', L, LC, { outline: 0.5 }));
  const canes = []; const CN = []; for (let i = 0; i < 46; i++) { const a = R() * 6.28, r = 0.4 + R() * 0.75; const x = Math.cos(a) * BU.RX * r, z = Math.sin(a) * BU.RZ * r; const y = bushH(BU.BUSH.x + x, BU.BUSH.z + z); const len = 0.9 + R() * 1.1; const m = M4(x, y + len * 0.3, z, 1, len, 1, a, 0.7 + R() * 0.5, 0); canes.push(m); CN.push([x, y, z, a, len]); }
  const caneMesh = tinst(G.cyl(0.018, 0.03, 1, 5), '#6a3a3a', canes, null, { outline: 0.3 }); bush.add(caneMesh);
  const thorn = []; for (const [x, y, z, a, len] of CN) for (let k = 0; k < 6; k++) { const t = 0.2 + k * 0.13; const p = V(0, len * (t - 0.5), 0).applyEuler(new THREE.Euler(0.7, a, 0)); thorn.push(M4(x + p.x + Math.sin(a) * 0.02, y + len * 0.3 + p.y, z + p.z, 0.012, 0.05, 0.012, R() * 6, R() * 2, 0)); }
  bush.add(tinst(G.cyl(0, 1, 1, 4), '#c8a088', thorn, null, { outline: 0 }));
  const ber = [], BC2 = []; for (let i = 0; i < 260; i++) { const a = R() * 6.28, r = Math.sqrt(R()) * 0.97; const x = Math.cos(a) * BU.RX * r, z = Math.sin(a) * BU.RZ * r; const y = bushH(BU.BUSH.x + x, BU.BUSH.z + z) + 0.05 + R() * 0.12; ber.push(M4(x, y, z, 0.045, 0.05, 0.045)); BC2.push(col(pick(R, ['#2a1a2e', '#3a1a2a', '#a8283a', '#1e1424']))); }
  bush.add(tinst(G.sphere(1, 8, 6), '#ffffff', ber, BC2, { outline: 0.2 }));
  const fl = []; for (let i = 0; i < 120; i++) { const a = R() * 6.28, r = Math.sqrt(R()) * 0.95; const x = Math.cos(a) * BU.RX * r, z = Math.sin(a) * BU.RZ * r; fl.push(M4(x, bushH(BU.BUSH.x + x, BU.BUSH.z + z) + 0.12, z, 0.06, 0.015, 0.06)); }
  bush.add(tinst(G.cyl(1, 1, 1, 6), '#f4eef0', fl, null, { outline: 0.15 }));
  // smaller bushes along the shore, flax clumps (spiky), long grass, trees (pines + broadleaf) round the bay
  const sb = [], SBC = []; for (let i = 0; i < 70; i++) { const x = (R() - 0.5) * 70, z = -6 - R() * 14; if (Math.abs(x) < 5 && z > -4) continue; const s = 0.5 + R() * 1.1; sb.push(M4(x, s * 0.5 + H(x, z), z, s * 1.4, s, s * 1.2, R() * 3)); SBC.push(col(pick(R, greens))); }
  g.add(tinst(G.sphere(1, 9, 7), '#ffffff', sb, SBC, { outline: 0.5 }));
  const fx = []; for (let i = 0; i < 40; i++) { const cx = (R() - 0.5) * 50, cz = -3 - R() * 16; for (let k = 0; k < 9; k++) fx.push(M4(cx, 0.5 + H(cx, cz), cz, 0.06, 1.1 + R() * 0.4, 0.14, k * 0.7, 0.35 + R() * 0.3, 0)); }
  g.add(tinst(G.box(1, 1, 1), '#4a6a3a', fx, null, { outline: 0.3 }));
  const tu = []; for (let i = 0; i < 2600; i++) { const x = (R() - 0.5) * 90, z = (R() - 0.5) * 70; if (Math.abs(x + 2) < 11.5 && Math.abs(z - 9.5) < 6) continue; if (z < BU.WATER_Z + 3) continue; const s = 0.08 + R() * 0.1; tu.push(M4(x, H(x, z) + s * 0.4, z, s * 0.6, s * 1.4, s * 0.6, R() * 6)); }
  g.add(tinst(G.cyl(0, 1, 1, 5), '#6e8e3e', tu, null, { outline: 0.3 }));
  g.add(forest(H, 260, [-140, 140, -12, 150], (x, z) => (Math.abs(x + 2) < 14 && Math.abs(z - 9.5) < 8) || Math.hypot(x - BU.BUSH.x, z - BU.BUSH.z) < 8 || (z < -8 && Math.abs(x) < 40), 2421, { scale: 1.4, ol: 1 }));
  // people in the car park (walkers who saw him come down)
  const extras = [];
  for (const [x, z, ry, c] of [[-6.5, 7.8, 3.0, '#3a6aa8'], [-5.6, 8.4, 2.6, '#e8743b'], [7.5, 6.8, -2.6, '#3a8a6a']]) { const e = makeExtra(2420 + extras.length, { coat: c, hair: pick(R, ['#3a2a22', '#8a6a40', '#2a1a14']) }); e.position.set(x, 0, z); e.rotation.y = ry; g.add(e); extras.push(e); }
  g.userData = {
    bush, caneMesh, extras, H,
    // shake the canes and the leaf clumps after the hit (k 0..1 decays)
    shake(tv, k) { bush.rotation.set(0.04 * k * Math.sin(tv * 31), 0, 0.05 * k * Math.sin(tv * 27 + 1)); bush.scale.set(1 + 0.04 * k * Math.sin(tv * 23), 1 - 0.08 * k, 1 + 0.04 * k * Math.cos(tv * 19)); },
  };
  return g;
}

// ===================== the helmet camera: a small box with a lens on top of a soft helmet (attach to a head) =====================
export function makeHelmetCam() {
  const g = new THREE.Group();
  put(g, tmesh(rbox(0.07, 0.06, 0.12, 0.015), '#2a2a2e', { outline: 0.5 }), 0, 0, 0);
  put(g, tmesh(G.cyl(0.024, 0.026, 0.03, 16), '#1a1a1e', { outline: 0.3 }), 0, 0, 0.07, Math.PI / 2);
  put(g, tmesh(G.cyl(0.015, 0.015, 0.006, 16), '#6a9ac8', { outline: 0 }), 0, 0, 0.086, Math.PI / 2);
  put(g, tmesh(G.box(0.012, 0.012, 0.012), '#e8402a', { outline: 0 }), 0.025, 0.033, -0.03);
  return g;
}
