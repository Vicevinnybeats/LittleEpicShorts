// 3D toon sets for Day 13 (Lena Pahlsson, a farm near Mora, Dalarna, Sweden: she took off her white-gold wedding ring
// while baking for Christmas in December 1995 and it vanished; years later they rebuilt the kitchen and looked behind
// the stove and under the floor, nothing; in October 2011 she pulled a small odd carrot in her vegetable garden and the
// ring was round it, the carrot had grown through it; the family thinks it went out with the vegetable peels, into the
// compost and onto the garden; the ring was too small for her by then, so she had it made bigger).
// Owner rules: dense sets, no brand logos (the flour bag, the tins and the stove are plain), no flags, no faces in the
// sky, stylised people. Sets: the farmhouse kitchen (1995 Christmas baking / the rebuild / 2011), the farm outside
// (falu-red house with white trim, barn, birches, a log fence, the garden beds, the compost heap) in four seasons, a soil
// cutaway (the carrot growing through the ring), a goldsmith's bench.
import * as THREE from 'three';
import { rng } from './draw.js';
import { part } from './layer.js';
import { tmesh, tinst, G, rbox } from './toon.js';
import { put, txt } from './sets_ep3.js';
import { terrain, forest } from './sets_ep4.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const glow = (c, op = 1, add = false) => new THREE.MeshBasicMaterial({ color: c, transparent: op < 1 || add, opacity: op, depthWrite: !(op < 1 || add), blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, fog: false });
const M4 = (x, y, z, sx, sy, sz, ry = 0, rx = 0, rz = 0) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(sx, sy, sz));
const col = (h) => new THREE.Color(h);
const FALU = '#9a3328', TRIM = '#f2eee4', ROOF = '#3a3a40';
function gableGeo(w, h, roofH, d) {
  const sh = new THREE.Shape(); sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(w / 2, h); sh.lineTo(0, h + roofH); sh.lineTo(-w / 2, h); sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return g;
}

// QA 2026-12-15: glint texture - radial glow + thin cross rays, transparent edges (additive)
let SPARK_TEX = null;
function sparkTex() {
  if (SPARK_TEX) return SPARK_TEX;
  const n = 128, cv = document.createElement('canvas'); cv.width = cv.height = n; const x = cv.getContext('2d');
  const rg = x.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); rg.addColorStop(0, 'rgba(255,255,255,1)'); rg.addColorStop(0.18, 'rgba(255,255,255,0.55)'); rg.addColorStop(0.5, 'rgba(255,255,255,0.08)'); rg.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = rg; x.fillRect(0, 0, n, n);
  for (const [w, h] of [[n, 3], [3, n]]) { const lg = w > h ? x.createLinearGradient(0, 0, n, 0) : x.createLinearGradient(0, 0, 0, n); lg.addColorStop(0, 'rgba(255,255,255,0)'); lg.addColorStop(0.5, 'rgba(255,255,255,0.9)'); lg.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = lg; x.fillRect((n - w) / 2, (n - h) / 2, w, h); }
  SPARK_TEX = new THREE.CanvasTexture(cv); SPARK_TEX.colorSpace = THREE.SRGBColorSpace; return SPARK_TEX;
}

// ---------- small props shared by the sets and the episode ----------
// the white-gold ring with seven small diamonds (scaled up a little so it reads on screen); origin = centre, axis z
export function makeRing(r = 0.0135) {
  const g = new THREE.Group();
  put(g, tmesh(G.torus(r, r * 0.2), '#e4e6ea', { outline: 0.25, fog: 0.3, spec: 0.6 }), 0, 0, 0);
  for (let i = 0; i < 7; i++) { const a = Math.PI / 2 + (i - 3) * 0.24; put(g, tmesh(G.sphere(r * 0.17, 8, 6), '#ffffff', { outline: 0.15, fog: 0.3 }), Math.cos(a) * r * 1.12, Math.sin(a) * r * 1.12, 0); }
  const sp = new THREE.Mesh(new THREE.PlaneGeometry(r * 5, r * 5), glow('#fff6dc', 0.0, true)); sp.position.set(0, r * 1.15, 0.004); g.add(sp);
  sp.material.map = sparkTex(); sp.material.needsUpdate = true; // QA 2026-12-15: soft 4-point star (the plain plane showed as a white square)
  g.userData.spark = sp; // the glint (opacity set by the episode)
  return g;
}
// a carrot (origin at the top of the root, pointing down -y), feathery top; odd = the small twisted one with a waist
export function makeCarrot({ len = 0.17, r = 0.022, odd = false, top = true } = {}) {
  const g = new THREE.Group();
  const pts = []; const n = 12;
  for (let i = 0; i <= n; i++) { const t = i / n; let w = r * (1 - t) ** 0.8; if (odd) w *= 1 - 0.45 * Math.exp(-(((t - 0.28) / 0.07) ** 2)) + 0.25 * Math.exp(-(((t - 0.55) / 0.15) ** 2)); pts.push(new THREE.Vector2(Math.max(0.0015, w), -t * len)); }
  pts.reverse(); // bottom to top: outward-facing lathe normals
  const geo = new THREE.LatheGeometry(pts, 14);
  if (odd) { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setX(i, p.getX(i) + Math.sin(-y * 22) * 0.008); } geo.computeVertexNormals(); }
  put(g, tmesh(geo, '#e8782a', { outline: 0.35, fog: 0.4 }), 0, 0, 0);
  for (let i = 0; i < 5; i++) put(g, tmesh(G.cyl(0.002, 0.003, len * 0.4, 5), '#c8601e', { outline: 0 }), 0, -len * (0.2 + i * 0.13), 0, 0, i * 1.3, Math.PI / 2, 1, 0.12, 1); // ring creases
  if (top) for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; put(g, tmesh(G.cyl(0.003, 0.012, 0.16, 5), '#5a8a3a', { outline: 0.3, fog: 0.4 }), Math.cos(a) * 0.012, 0.075, Math.sin(a) * 0.012, Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35); }
  return g;
}

// ===================== THE FARMHOUSE KITCHEN =====================
// Back wall at z KI.BACK_Z with the worktop (top KI.TOP_Y) and the sink under the window; the old wood stove at the left
// end; the baking table in the middle (top KI.TABLE_Y); the loose floorboards in front of the stove (KI.HOLE).
export const KI = { BACK_Z: -3.0, TOP_Y: 0.9, TABLE: V(0.0, 0.78, -0.4), STOVE: V(-2.55, 0, -2.62), SAUCER: V(0.55, 0.905, -2.52), BOWL: V(0.98, 0.9, -2.56), HOLE: V(-1.75, 0, -1.3), WIN: V(1.2, 1.55, -3.0) };
export function makeKitchen() {
  const g = new THREE.Group(), R = rng(131);
  const o = { outline: 0.6, fog: 0.4 };
  // floor planks, walls (pale yellow panelling), ceiling with beams
  const floor = part(-4, -3.2, 4, 3.2, 90, (c) => { c.fillStyle = '#b88a58'; c.fillRect(-4, -3.2, 8, 6.4); for (let x = -4; x < 4; x += 0.18) { c.fillStyle = ['#a87a4a', '#b8885a', '#c09460'][Math.floor((x + 9) * 7) % 3]; c.fillRect(x + 0.006, -3.2, 0.168, 6.4); c.fillStyle = 'rgba(60,40,20,0.35)'; c.fillRect(x, -3.2, 0.008, 6.4); } }, { fog: 0.4 });
  floor.rotation.x = -Math.PI / 2; g.add(floor);
  // the rag rugs (striped, Swedish trasmattor)
  const rug = (x, z, w, d, cols) => { const r = part(-w / 2, -d / 2, w / 2, d / 2, 120, (c) => { for (let y = -d / 2, i = 0; y < d / 2; y += 0.06, i++) { c.fillStyle = cols[i % cols.length]; c.fillRect(-w / 2, y, w, 0.062); } }, { fog: 0.4 }); r.rotation.x = -Math.PI / 2; r.position.set(x, 0.006, z); g.add(r); };
  rug(0, 1.2, 1.1, 2.2, ['#c84a3a', '#e8dcc0', '#3a6a8a', '#e8dcc0', '#d8a040']); rug(2.4, -1.2, 0.8, 1.5, ['#4a7a5a', '#e8dcc0', '#c84a3a']);
  const wall = (w, h, draw) => part(-w / 2, 0, w / 2, h, 70, draw, { fog: 0.4 });
  const panel = (W) => (c) => { c.fillStyle = '#e8d8a8'; c.fillRect(-W / 2, 0, W, 2.6); c.fillStyle = '#d8c48e'; for (let x = -W / 2; x < W / 2; x += 0.12) c.fillRect(x, 0, 0.01, 1.0); c.fillStyle = '#7a9a8a'; c.fillRect(-W / 2, 0.98, W, 0.05); c.fillStyle = '#eadcb4'; for (let y = 1.15; y < 2.6; y += 0.34) for (let x = -W / 2 + ((y * 10) % 2) * 0.17; x < W / 2; x += 0.34) { c.beginPath(); c.arc(x, y, 0.035, 0, 7); c.fill(); } };
  const back = wall(8, 2.6, panel(8)); back.position.set(0, 0, KI.BACK_Z); g.add(back);
  const left = wall(6.4, 2.6, panel(6.4)); left.position.set(-3.6, 0, 0); left.rotation.y = Math.PI / 2; g.add(left);
  const right = wall(6.4, 2.6, panel(6.4)); right.position.set(3.6, 0, 0); right.rotation.y = -Math.PI / 2; g.add(right);
  const front = wall(8, 2.6, panel(8)); front.position.set(0, 0, 3.2); front.rotation.y = Math.PI; g.add(front);
  put(g, tmesh(G.box(8, 0.05, 6.4), '#efe6d0', { outline: 0, fog: 0.4 }), 0, 2.62, 0);
  const beams = []; for (let z = -2.6; z < 3; z += 0.9) beams.push(M4(0, 2.52, z, 7.4, 0.16, 0.14)); g.add(tinst(G.box(1, 1, 1), '#8a5a34', beams, null, o));
  // the window over the sink: white frame, mullions, the view outside (winter / autumn), the advent candle stand
  const W0 = KI.WIN;
  const view = (season) => { const p = part(-0.6, -0.5, 0.6, 0.5, 200, (c) => {
    const snow = season === 'winter';
    c.fillStyle = snow ? '#5a6a8a' : '#a8c4d8'; c.fillRect(-0.6, -0.5, 1.2, 1); c.fillStyle = snow ? '#3a4a6a' : '#88a8c8'; c.fillRect(-0.6, 0.15, 1.2, 0.35);
    c.fillStyle = snow ? '#2a3a3a' : '#3a5a3a'; for (let x = -0.6; x < 0.6; x += 0.05) { const h = 0.12 + 0.08 * Math.abs(Math.sin(x * 37)); c.beginPath(); c.moveTo(x, -0.05); c.lineTo(x + 0.025, -0.05 + h); c.lineTo(x + 0.05, -0.05); c.fill(); }
    c.fillStyle = snow ? '#e8eef4' : '#8a9a4a'; c.fillRect(-0.6, -0.5, 1.2, 0.46);
    if (!snow) { c.fillStyle = '#e8b830'; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(-0.5 + i * 0.12, -0.02 + 0.05 * Math.sin(i * 2), 0.05, 0, 7); c.fill(); } }
    else { c.fillStyle = '#ffffff'; for (let i = 0; i < 60; i++) { c.fillRect(-0.6 + ((i * 0.137) % 1.2), -0.5 + ((i * 0.311) % 1), 0.008, 0.008); } }
  }, { fog: 0, flash: 0 }); p.position.set(W0.x, W0.y, W0.z - 0.3); return p; };
  const viewW = view('winter'), viewA = view('autumn'); g.add(viewW); g.add(viewA);
  for (const [x, y, w, h] of [[0, -0.5, 1.24, 0.06], [0, 0.5, 1.24, 0.06], [-0.6, 0, 0.06, 1.06], [0.6, 0, 0.06, 1.06], [0, 0, 0.04, 1.0], [0, 0.05, 1.2, 0.04]]) put(g, tmesh(G.box(w, h, 0.1), TRIM, o), W0.x + x, W0.y + y, W0.z + 0.01);
  put(g, tmesh(G.box(1.4, 0.04, 0.22), TRIM, o), W0.x, W0.y - 0.54, W0.z + 0.1);
  // the electric advent candle stand (seven lights) on the sill; on in the 1995 Christmas state
  const advent = new THREE.Group(); advent.position.set(W0.x, W0.y - 0.52, W0.z + 0.12); g.add(advent);
  const arc = []; for (let i = 0; i < 7; i++) { const x = (i - 3) * 0.075, y = 0.05 + (3 - Math.abs(i - 3)) * 0.035; arc.push([x, y]); put(advent, tmesh(G.cyl(0.008, 0.008, y, 6), '#f2eee4', { outline: 0.2 }), x, y / 2, 0); put(advent, new THREE.Mesh(G.sphere(0.014, 8, 6), glow('#ffd890')), x, y + 0.02, 0); }
  put(advent, tmesh(G.box(0.55, 0.03, 0.06), '#f2eee4', { outline: 0.3 }), 0, 0.015, 0);
  const advGlow = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.5), glow('#ffb860', 0.35, true)); advGlow.position.set(0, 0.16, 0.03); advent.add(advGlow);
  // the worktop along the back wall: cabinets (old pale green), the sink, the tap, drawers
  const cab = new THREE.Group(); g.add(cab);
  put(cab, tmesh(G.box(5.0, 0.86, 0.6), '#8aa894', o), 0.8, 0.43, KI.BACK_Z + 0.3);
  put(cab, tmesh(G.box(5.04, 0.05, 0.64), '#c8a070', o), 0.8, 0.885, KI.BACK_Z + 0.32);
  const doors = []; for (let x = -1.5; x < 3.3; x += 0.5) doors.push(M4(x, 0.42, KI.BACK_Z + 0.605, 0.44, 0.7, 0.02)); cab.add(tinst(G.box(1, 1, 1), '#9ab8a4', doors, null, { outline: 0.4, fog: 0.4 }));
  const knobs = []; for (let x = -1.5; x < 3.3; x += 0.5) knobs.push(M4(x + 0.16, 0.65, KI.BACK_Z + 0.625, 0.025, 0.025, 0.025)); cab.add(tinst(G.sphere(1, 8, 6), '#4a4038', knobs, null, { outline: 0.2 }));
  put(g, tmesh(rbox(0.6, 0.06, 0.42, 0.02), '#c8ccd0', o), W0.x, 0.895, KI.BACK_Z + 0.3); put(g, tmesh(G.box(0.52, 0.02, 0.34), '#6a7078', { outline: 0 }), W0.x, 0.92, KI.BACK_Z + 0.3);
  put(g, tmesh(G.cyl(0.012, 0.012, 0.28, 8), '#c8ccd0', { outline: 0.3 }), W0.x, 1.04, KI.BACK_Z + 0.08); put(g, tmesh(G.cyl(0.012, 0.012, 0.16, 8), '#c8ccd0', { outline: 0.3 }), W0.x, 1.17, KI.BACK_Z + 0.15, Math.PI / 2, 0, 0);
  // upper cabinets and an open plate rack, jars and tins (plain), a wall clock, a straw star, a towel
  put(g, tmesh(G.box(1.6, 0.7, 0.34), '#8aa894', o), 2.8, 1.85, KI.BACK_Z + 0.17);
  put(g, tmesh(G.box(1.2, 0.04, 0.26), '#c8a070', o), -0.6, 1.62, KI.BACK_Z + 0.13); put(g, tmesh(G.box(1.2, 0.04, 0.26), '#c8a070', o), -0.6, 1.98, KI.BACK_Z + 0.13);
  const jars = [], jc = []; for (let i = 0; i < 12; i++) { const s = 0.05 + R() * 0.04; jars.push(M4(-1.1 + (i % 6) * 0.19, 1.64 + Math.floor(i / 6) * 0.36 + s, KI.BACK_Z + 0.13, s * 0.8, s * 1.8, s * 0.8)); jc.push(col(['#e8dcc0', '#c84a3a', '#d8a040', '#7a9a8a', '#f2eee4'][i % 5])); }
  g.add(tinst(G.cyl(1, 1, 1, 10), '#ffffff', jars, jc, { outline: 0.3, fog: 0.4 }));
  const plates = []; for (let i = 0; i < 7; i++) plates.push(M4(2.3 + i * 0.12, 1.32, KI.BACK_Z + 0.1, 0.11, 0.11, 0.015, 0, 0.15)); g.add(tinst(G.cyl(1, 1, 1, 16), '#f2eee4', plates, null, { outline: 0.3, fog: 0.4 }));
  const clock = part(-0.17, -0.17, 0.17, 0.17, 400, (c) => { c.fillStyle = '#f6f0e0'; c.beginPath(); c.arc(0, 0, 0.16, 0, 7); c.fill(); c.strokeStyle = '#3a2a22'; c.lineWidth = 0.012; c.stroke(); c.lineWidth = 0.006; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; c.beginPath(); c.moveTo(Math.sin(a) * 0.12, Math.cos(a) * 0.12); c.lineTo(Math.sin(a) * 0.145, Math.cos(a) * 0.145); c.stroke(); } c.lineWidth = 0.01; c.beginPath(); c.moveTo(0, 0); c.lineTo(0.05, 0.07); c.moveTo(0, 0); c.lineTo(-0.09, -0.02); c.stroke(); }, { fog: 0.4 });
  clock.position.set(-3.58, 1.9, -1.2); clock.rotation.y = Math.PI / 2; g.add(clock);
  const star = new THREE.Group(); star.position.set(-3.55, 1.5, 0.6); star.rotation.y = Math.PI / 2; g.add(star);
  for (let i = 0; i < 4; i++) put(star, tmesh(G.box(0.36, 0.012, 0.012), '#e8c87a', { outline: 0.2 }), 0, 0, 0, 0, 0, i * Math.PI / 4);
  put(g, tmesh(G.box(0.24, 0.42, 0.02), '#e8dcc0', o), 2.0, 0.55, KI.BACK_Z + 0.63); for (let y = 0.4; y < 0.75; y += 0.08) put(g, tmesh(G.box(0.24, 0.015, 0.022), '#c84a3a', { outline: 0 }), 2.0, y, KI.BACK_Z + 0.632);
  // the old wood stove (white enamel, black top, rail, stovepipe) - moves out in the rebuild
  const stove = new THREE.Group(); stove.position.copy(KI.STOVE); g.add(stove);
  put(stove, tmesh(rbox(0.9, 0.82, 0.62, 0.03), '#ece6da', o), 0, 0.41, 0); put(stove, tmesh(G.box(0.94, 0.05, 0.66), '#2a2a2e', o), 0, 0.845, 0);
  for (const x of [-0.22, 0.2]) put(stove, tmesh(G.cyl(0.13, 0.13, 0.012, 18), '#3a3a40', { outline: 0.3 }), x, 0.875, 0.02);
  put(stove, tmesh(G.box(0.36, 0.3, 0.02), '#2a2a2e', o), -0.18, 0.45, 0.315); put(stove, tmesh(G.box(0.3, 0.2, 0.02), '#2a2a2e', o), 0.25, 0.55, 0.315);
  put(stove, tmesh(G.cyl(0.012, 0.012, 0.96, 6), '#c8ccd0', { outline: 0.2 }), 0, 0.72, 0.36, 0, 0, Math.PI / 2);
  put(stove, tmesh(G.cyl(0.08, 0.08, 1.7, 14), '#2a2a2e', o), 0.3, 1.72, -0.2);
  put(stove, tmesh(G.box(0.4, 0.3, 0.3), '#7a6a5a', o), -0.75, 0.15, 0.0); // the wood box
  const logs = []; for (let i = 0; i < 6; i++) logs.push(M4(-0.75 + (i % 3 - 1) * 0.1, 0.33 + Math.floor(i / 3) * 0.07, 0, 0.035, 0.36, 0.035, 0, 0, Math.PI / 2 + 0.1)); stove.add(tinst(G.cyl(1, 1, 1, 8), '#8a6a44', logs, null, { outline: 0.3 }));
  // the baking table: tablecloth, flour dusting, the dough, rolling pin, cutters, the tray of gingerbread, a bowl
  const T = KI.TABLE, table = new THREE.Group(); table.position.set(T.x, 0, T.z); g.add(table);
  put(table, tmesh(G.box(1.7, 0.05, 0.95), '#c8a070', o), 0, T.y - 0.025, 0); for (const [x, z] of [[-0.78, -0.4], [0.78, -0.4], [-0.78, 0.4], [0.78, 0.4]]) put(table, tmesh(G.box(0.06, T.y - 0.05, 0.06), '#a87a4a', o), x, (T.y - 0.05) / 2, z);
  const flourTop = part(-0.6, -0.36, 0.6, 0.36, 500, (c) => { const r = rng(7); c.fillStyle = 'rgba(250,248,240,0.0)'; c.fillRect(-0.6, -0.36, 1.2, 0.72); for (let i = 0; i < 900; i++) { const x = (r() - 0.5) * 1.0, y = (r() - 0.5) * 0.6, s = 0.004 + r() * 0.02; c.fillStyle = `rgba(252,250,244,${0.3 + r() * 0.5})`; c.beginPath(); c.arc(x * (1 - 0.3 * r()), y, s, 0, 7); c.fill(); } }, { fog: 0.4 });
  flourTop.rotation.x = -Math.PI / 2; flourTop.position.set(-0.1, T.y + 0.002, 0); table.add(flourTop);
  const baking = new THREE.Group(); table.add(baking);
  put(baking, tmesh(G.cyl(0.24, 0.26, 0.018, 24), '#e8cfa0', { outline: 0.4, fog: 0.4 }), -0.15, T.y + 0.01, 0.05, 0, 0, 0, 1.25, 1, 0.9); // rolled-out dough sheet
  put(baking, tmesh(G.sphere(0.09, 16, 12), '#e0c08a', { outline: 0.4, fog: 0.4 }), 0.25, T.y + 0.04, -0.15, 0, 0, 0, 1, 0.55, 1);
  const pin = put(baking, new THREE.Group(), -0.15, T.y + 0.05, 0.05); put(pin, tmesh(G.cyl(0.03, 0.03, 0.34, 14), '#d8b07a', { outline: 0.4 }), 0, 0, 0, 0, 0, Math.PI / 2); for (const s of [-1, 1]) put(pin, tmesh(G.cyl(0.014, 0.014, 0.1, 8), '#b88a58', { outline: 0.3 }), s * 0.22, 0, 0, 0, 0, Math.PI / 2);
  const tray = put(baking, new THREE.Group(), 0.5, T.y + 0.01, 0.12); put(tray, tmesh(G.box(0.46, 0.015, 0.34), '#4a4a50', { outline: 0.4 }), 0, 0, 0);
  const cook = []; for (let i = 0; i < 12; i++) cook.push(M4(-0.16 + (i % 4) * 0.105, 0.012, -0.11 + Math.floor(i / 4) * 0.11, 0.04, 0.008, 0.04, i * 0.7)); tray.add(tinst(G.cyl(1, 1, 1, 6), '#a8602a', cook, null, { outline: 0.3 }));
  const icing = []; for (let i = 0; i < 12; i++) icing.push(M4(-0.16 + (i % 4) * 0.105, 0.018, -0.11 + Math.floor(i / 4) * 0.11, 0.028, 0.002, 0.028, i * 0.7)); tray.add(tinst(G.cyl(1, 1, 1, 6), '#f6f2ea', icing, null, { outline: 0 }));
  put(baking, tmesh(G.cyl(0.16, 0.1, 0.12, 20), '#f2eee4', { outline: 0.4 }), -0.6, T.y + 0.06, -0.25); put(baking, tmesh(G.cyl(0.14, 0.14, 0.01, 20), '#e8dcc0', { outline: 0 }), -0.6, T.y + 0.11, -0.25);
  put(baking, tmesh(rbox(0.16, 0.24, 0.1, 0.02), '#f2eee4', { outline: 0.4 }), -0.6, T.y + 0.12, 0.2); // plain paper flour bag
  for (let i = 0; i < 3; i++) put(baking, tmesh(G.torus(0.025, 0.004), '#c8ccd0', { outline: 0.2 }), 0.08 + i * 0.08, T.y + 0.006, 0.3, Math.PI / 2, 0, 0);
  // two chairs (one pulled out), the door to the hall with coats, a radio (plain), a pot of red tulips? (no: a red amaryllis)
  const chair = (x, z, ry) => { const ch = new THREE.Group(); ch.position.set(x, 0, z); ch.rotation.y = ry; g.add(ch); put(ch, tmesh(G.box(0.42, 0.04, 0.42), '#a87a4a', o), 0, 0.46, 0); for (const [a, b] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]]) put(ch, tmesh(G.box(0.035, 0.46, 0.035), '#8a5a34', { outline: 0.3 }), a, 0.23, b); put(ch, tmesh(G.box(0.42, 0.5, 0.035), '#a87a4a', o), 0, 0.73, -0.2); return ch; };
  chair(-1.15, -0.25, Math.PI / 2 - 0.3); chair(1.2, 0.5, -Math.PI / 2 + 0.2);
  put(g, tmesh(G.box(0.9, 2.05, 0.06), '#7a9a8a', o), 3.57, 1.02, 1.6, 0, Math.PI / 2, 0);
  for (let i = 0; i < 3; i++) put(g, tmesh(rbox(0.3, 0.7, 0.12, 0.05), ['#4a5a6a', '#8a4a3a', '#5a6a4a'][i], { outline: 0.4 }), 3.5, 1.35, -0.2 + i * 0.38, 0, Math.PI / 2, 0);
  const amar = new THREE.Group(); amar.position.set(-0.2, 0.905, KI.BACK_Z + 0.3); g.add(amar); put(amar, tmesh(G.cyl(0.07, 0.055, 0.12, 12), '#c84a3a', { outline: 0.3 }), 0, 0.06, 0); put(amar, tmesh(G.cyl(0.008, 0.008, 0.4, 6), '#5a8a3a', { outline: 0.2 }), 0, 0.32, 0); for (let i = 0; i < 4; i++) put(amar, tmesh(G.cyl(0.0, 0.05, 0.1, 6), '#d8282c', { outline: 0.25 }), Math.cos(i * 1.57) * 0.05, 0.53, Math.sin(i * 1.57) * 0.05, Math.sin(i * 1.57) * 1.0, 0, -Math.cos(i * 1.57) * 1.0);
  // the saucer by the sink (where she put the ring) and the bowl of vegetable peels next to it
  put(g, tmesh(G.cyl(0.07, 0.05, 0.012, 18), '#f2eee4', { outline: 0.3 }), KI.SAUCER.x, KI.SAUCER.y, KI.SAUCER.z);
  const bowl = new THREE.Group(); bowl.position.copy(KI.BOWL); g.add(bowl);
  put(bowl, tmesh(G.cyl(0.15, 0.1, 0.1, 20), '#d8d0c0', { outline: 0.4 }), 0, 0.05, 0);
  const peel = [], pc = []; for (let i = 0; i < 26; i++) { const a = R() * 6.28, r = R() * 0.11; peel.push(M4(Math.cos(a) * r, 0.09 + R() * 0.03, Math.sin(a) * r, 0.05, 0.008, 0.016, R() * 6, R() * 0.6, R() * 0.6)); pc.push(col(['#e8782a', '#c89a5a', '#d8c070', '#8a6a3a'][i % 4])); }
  bowl.add(tinst(G.box(1, 1, 1), '#ffffff', peel, pc, { outline: 0.2, fog: 0.4 }));
  // a ceiling lamp (warm), its glow
  put(g, tmesh(G.cyl(0.05, 0.28, 0.18, 20), '#e8dcc0', o), 0, 2.2, -0.4); put(g, tmesh(G.cyl(0.006, 0.006, 0.3, 4), '#2a2a2a', { outline: 0 }), 0, 2.45, -0.4);
  const lampGlow = new THREE.Mesh(G.cyl(0.26, 0.26, 0.01, 20), glow('#fff0c8')); lampGlow.position.set(0, 2.11, -0.4); g.add(lampGlow);
  // ---- the rebuild: the stove pulled out, floorboards up over a dark gap, a ladder, tools, bare wall boards ----
  const reno = new THREE.Group(); g.add(reno);
  const H0 = KI.HOLE;
  put(reno, new THREE.Mesh(G.box(1.1, 0.02, 0.62), glow('#1a120c')), H0.x, 0.004, H0.z);
  put(reno, tmesh(G.box(1.1, 0.35, 0.62), '#3a2a1e', { outline: 0, side: THREE.BackSide }), H0.x, -0.17, H0.z);
  const joists = []; for (let x = -0.5; x <= 0.5; x += 0.5) joists.push(M4(H0.x + x, -0.08, H0.z, 0.06, 0.16, 0.66)); reno.add(tinst(G.box(1, 1, 1), '#7a5a3a', joists, null, { outline: 0.3 }));
  const boards = []; for (let i = 0; i < 4; i++) boards.push(M4(H0.x + 1.0, 0.012 + i * 0.022, H0.z + 0.8 + (i % 2) * 0.03, 1.1, 0.02, 0.17, 0.08 * i)); reno.add(tinst(G.box(1, 1, 1), '#c09460', boards, null, { outline: 0.3 }));
  const lad = new THREE.Group(); lad.position.set(-3.1, 0, 1.6); lad.rotation.set(0, 0.3, -0.2); reno.add(lad); for (const s of [-1, 1]) put(lad, tmesh(G.box(0.05, 2.3, 0.05), '#c8a070', { outline: 0.3 }), s * 0.2, 1.15, 0); for (let y = 0.3; y < 2.2; y += 0.3) put(lad, tmesh(G.box(0.4, 0.03, 0.04), '#c8a070', { outline: 0.2 }), 0, y, 0);
  put(reno, tmesh(G.box(0.45, 0.2, 0.22), '#c84a3a', o), 2.6, 0.1, 1.2); put(reno, tmesh(G.box(0.9, 0.02, 0.2), '#c8c4b8', { outline: 0.2 }), 2.4, 0.02, 1.7, 0, 0.6, 0);
  const bare = part(-1.0, 0, 1.0, 2.6, 60, (c) => { c.fillStyle = '#b89a70'; c.fillRect(-1, 0, 2, 2.6); c.fillStyle = '#a0845c'; for (let x = -1; x < 1; x += 0.16) c.fillRect(x, 0, 0.012, 2.6); }, { fog: 0.4 }); bare.position.set(-2.4, 0, KI.BACK_Z + 0.012); reno.add(bare);
  // ---- 2011: new white cabinet fronts over the old green ones, a modern cooker in place of the wood stove ----
  const modern = new THREE.Group(); g.add(modern);
  const nd = []; for (let x = -1.5; x < 3.3; x += 0.5) nd.push(M4(x, 0.42, KI.BACK_Z + 0.615, 0.46, 0.74, 0.02)); modern.add(tinst(G.box(1, 1, 1), '#f2f0ea', nd, null, { outline: 0.4, fog: 0.4 }));
  put(modern, tmesh(rbox(0.62, 0.86, 0.6, 0.02), '#f2f0ea', o), -2.3, 0.43, KI.BACK_Z + 0.3); put(modern, tmesh(G.box(0.6, 0.02, 0.56), '#2a2a2e', { outline: 0.2 }), -2.3, 0.87, KI.BACK_Z + 0.3);
  const xmas = [advent, baking, flourTop];
  const restore = { stove: KI.STOVE.clone() };
  g.userData = {
    bowl, stove, table, viewW, viewA, pin, advent, baking,
    state(st) { // '1995' | 'reno' | '2011'
      const is95 = st === '1995', isR = st === 'reno', is11 = st === '2011';
      xmas.forEach((m) => { m.visible = is95; }); reno.visible = isR; modern.visible = is11; stove.visible = !is11;
      stove.position.copy(restore.stove); stove.rotation.set(0, 0, 0); if (isR) { stove.position.add(V(0.45, 0, 0.75)); stove.rotation.y = 0.35; }
      viewW.visible = is95 || isR; viewA.visible = is11; bowl.visible = is95;
    },
  };
  g.userData.state('1995');
  return g;
}

// ===================== THE FARM OUTSIDE (four seasons) =====================
// The red farmhouse faces +z (front at z FA.HOUSE.z + 3); the garden beds lie in front of it; the compost heap at
// FA.COMPOST; carrot rows run along x at the z values in FA.ROWS; a log fence, a barn, birches, the lake and the hills.
export const FA = { HOUSE: V(0, 0, -12), COMPOST: V(6.2, 0, 0.6), ROWS: [1.2, 2.0, 2.8, 3.6], ROW_X: [-3.2, 2.6], PULL: V(0.3, 0, 2.8), BARROW: V(4.6, 0, 4.2),
  h: (x, z) => { const r = Math.hypot(x, z + 4); const d = Math.max(0, r - 34); return d * 0.07 + 1.4 * Math.sin(x * 0.045) * Math.cos(z * 0.05) * Math.min(1, d / 25) - Math.max(0, -z - 140) * 0.12; } };
export function makeFarm() {
  const g = new THREE.Group(), R = rng(132);
  const o = { outline: 1.0, fog: 0.6 };
  const grass = terrain(FA.h, 700, 140, '#7a8a4a'), snowT = terrain((x, z) => FA.h(x, z) + 0.03, 700, 140, '#e8eef2');
  g.add(grass); g.add(snowT);
  const lake = new THREE.Mesh(new THREE.PlaneGeometry(900, 260), glow('#5a7a9a')); lake.rotation.x = -Math.PI / 2; lake.position.set(0, -4, -290); g.add(lake);
  const ice = new THREE.Mesh(new THREE.PlaneGeometry(900, 260), glow('#c8d4e0')); ice.rotation.x = -Math.PI / 2; ice.position.set(0, -3.98, -290); g.add(ice);
  // far ridges (dark pine hills)
  for (let i = 0; i < 3; i++) { const sh = new THREE.Shape(); sh.moveTo(-900, -20); for (let x = -900; x <= 900; x += 30) sh.lineTo(x, 30 + i * 18 + 22 * Math.sin(x * 0.006 + i * 2) + 10 * Math.sin(x * 0.019 + i)); sh.lineTo(900, -20); const m = tmesh(new THREE.ShapeGeometry(sh), ['#3a5a4a', '#4a6a5a', '#5a7a6a'][i], { outline: 0, fog: 1 }); m.position.set(0, -8, -420 - i * 120); g.add(m); }
  g.add(forest(FA.h, 420, [-260, 260, -230, 200], (x, z) => Math.hypot(x, z + 4) < 48 || z < -150, 1301, { pineShare: 0.85 }));
  // the farmhouse: two storeys, falu red, white corner boards and window frames, dark roof, chimney, porch
  const hs = new THREE.Group(); hs.position.copy(FA.HOUSE); g.add(hs);
  put(hs, tmesh(gableGeo(9, 5.0, 2.6, 6), FALU, o), 0, 0, 0, 0, 0, 0);
  for (const s of [-1, 1]) put(hs, tmesh(G.box(0.22, 5.0, 0.22), TRIM, { outline: 0.6, fog: 0.6 }), s * 4.5, 2.5, 3.0), put(hs, tmesh(G.box(0.22, 5.0, 0.22), TRIM, { outline: 0.6, fog: 0.6 }), s * 4.5, 2.5, -3.0);
  const roofs = []; for (const s of [-1, 1]) { const rf = put(hs, tmesh(G.box(9.8, 0.16, 3.6), ROOF, o), 0, 6.3, s * 1.55, 0, 0, 0); rf.rotation.set(s * 1.05, 0, 0); roofs.push(rf); }
  const roofSnow = new THREE.Group(); hs.add(roofSnow); for (const s of [-1, 1]) put(roofSnow, tmesh(G.box(9.9, 0.14, 3.62), '#f2f6f8', { outline: 0.6, fog: 0.6 }), 0, 6.42, s * 1.6, s * 1.05, 0, 0);
  put(hs, tmesh(G.box(0.7, 1.6, 0.7), '#8a3a2a', o), 2.2, 7.0, -0.6);
  const win = []; const lit = [];
  for (const [x, y] of [[-3.0, 1.6], [-1.3, 1.6], [1.3, 1.6], [3.0, 1.6], [-3.0, 3.9], [-1.0, 3.9], [1.0, 3.9], [3.0, 3.9]]) { win.push([x, y]); }
  const facade = part(-4.4, 0, 4.4, 5.0, 60, (c) => { c.fillStyle = 'rgba(0,0,0,0)'; c.fillRect(-4.4, 0, 8.8, 5); c.strokeStyle = '#7a2a20'; c.lineWidth = 0.03; for (let x = -4.4; x < 4.4; x += 0.2) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 5); c.stroke(); } }, { fog: 0.6 }); facade.position.set(0, 0, 3.02); hs.add(facade);
  for (const [x, y] of win) { put(hs, tmesh(G.box(0.95, 1.25, 0.08), TRIM, { outline: 0.6, fog: 0.6 }), x, y, 3.03); put(hs, tmesh(G.box(0.75, 1.05, 0.06), '#3a4a5a', { outline: 0, fog: 0.6 }), x, y, 3.07); put(hs, tmesh(G.box(0.05, 1.05, 0.08), TRIM, { outline: 0.3, fog: 0.6 }), x, y, 3.09); put(hs, tmesh(G.box(0.75, 0.05, 0.08), TRIM, { outline: 0.3, fog: 0.6 }), x, y + 0.1, 3.09); const L = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 1.0), glow('#ffcf80')); L.position.set(x, y, 3.08); hs.add(L); lit.push(L); }
  put(hs, tmesh(G.box(1.1, 2.1, 0.1), TRIM, o), 0, 1.05, 3.03); put(hs, tmesh(G.box(0.9, 1.95, 0.08), '#3a6a6a', o), 0, 1.0, 3.07);
  put(hs, tmesh(G.box(2.2, 0.2, 1.4), '#8a7a6a', o), 0, 0.1, 3.7); put(hs, tmesh(G.box(2.2, 0.12, 1.5), ROOF, o), 0, 2.5, 3.75, 0.25, 0, 0); for (const s of [-1, 1]) put(hs, tmesh(G.box(0.1, 2.4, 0.1), TRIM, { outline: 0.4 }), s * 1.0, 1.2, 4.35);
  // the barn (red, white trim), a woodshed, the log fence (gardsgard), the mailbox post, a sledge in winter
  const barn = new THREE.Group(); barn.position.set(-15, 0, -16); barn.rotation.y = 0.35; g.add(barn);
  put(barn, tmesh(gableGeo(8, 4, 3, 11), FALU, o), 0, 0, 0, 0, Math.PI / 2, 0); for (const s of [-1, 1]) put(barn, tmesh(G.box(11.6, 0.18, 5.0), ROOF, o), 0, 5.5, s * 2.05, s * 0.64, 0, 0);
  const barnSnow = new THREE.Group(); barn.add(barnSnow); for (const s of [-1, 1]) put(barnSnow, tmesh(G.box(11.7, 0.14, 5.0), '#f2f6f8', { outline: 0.6, fog: 0.6 }), 0, 5.62, s * 2.08, s * 0.64, 0, 0);
  put(barn, tmesh(G.box(0.1, 3.0, 3.0), TRIM, o), 5.52, 1.5, 0); put(barn, tmesh(G.box(0.1, 2.8, 2.8), '#7a2a20', o), 5.56, 1.45, 0);
  const shed = new THREE.Group(); shed.position.set(12, 0, -10); shed.rotation.y = -0.5; g.add(shed); put(shed, tmesh(G.box(4, 2.4, 2.6), '#8a3a2a', o), 0, 1.2, 0); put(shed, tmesh(G.box(4.4, 0.14, 3.2), ROOF, o), 0, 2.5, 0, 0.18, 0, 0);
  const logsS = []; for (let i = 0; i < 24; i++) logsS.push(M4(-1.6 + (i % 8) * 0.45, 0.2 + Math.floor(i / 8) * 0.38, 1.45, 0.18, 0.9, 0.18, 0, Math.PI / 2)); shed.add(tinst(G.cyl(1, 1, 1, 8), '#b8905a', logsS, null, { outline: 0.4 }));
  const fence = []; const F = (x0, z0, x1, z1) => { const n = Math.floor(Math.hypot(x1 - x0, z1 - z0) / 0.6); const a = Math.atan2(x1 - x0, z1 - z0); for (let i = 0; i < n; i++) { const t = i / n, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t; fence.push(M4(x, 0.55, z, 0.07, 1.6, 0.07, a, 0.55)); if (i % 2 === 0) fence.push(M4(x, 0.8, z, 0.08, 1.2, 0.08, a + Math.PI / 2, 0, 0.0)); } };
  F(-16, 9, 16, 9); F(16, 9, 18, -20); F(-16, 9, -20, -6);
  g.add(tinst(G.cyl(1, 1, 1, 6), '#8a7a62', fence, null, { outline: 0.4, fog: 0.6 }));
  // the garden: beds of dark soil, rows (carrot tops by season), a little path, the compost heap, a wheelbarrow, a fork
  const soil = part(-4.2, -4.4, 3.4, -0.6, 60, (c) => { c.fillStyle = '#4a3a2a'; c.fillRect(-4.2, -4.4, 7.6, 3.8); c.fillStyle = '#3a2c20'; for (const z of FA.ROWS) c.fillRect(-4.2, -z - 0.12, 7.6, 0.24); const r = rng(5); c.fillStyle = '#5a4a36'; for (let i = 0; i < 400; i++) c.fillRect(-4.2 + r() * 7.6, -4.4 + r() * 3.8, 0.03, 0.03); }, { fog: 0.6 });
  soil.rotation.x = -Math.PI / 2; soil.position.y = 0.045; g.add(soil);
  const edge = []; for (const [x, z, w, d] of [[-0.4, 0.55, 7.7, 0.08], [-0.4, 4.45, 7.7, 0.08], [-4.25, 2.5, 0.08, 3.9], [3.45, 2.5, 0.08, 3.9]]) edge.push(M4(x, 0.08, z, w, 0.16, d)); g.add(tinst(G.box(1, 1, 1), '#8a6a44', edge, null, { outline: 0.4 }));
  const tops = (h, c1, c2, seed) => { const rr = rng(seed), m = [], cc = []; for (const z of FA.ROWS) for (let x = FA.ROW_X[0]; x < FA.ROW_X[1]; x += 0.11) { for (let k = 0; k < 3; k++) { m.push(M4(x + (rr() - 0.5) * 0.05, 0.05 + h * 0.5, z + (rr() - 0.5) * 0.06, 0.02, h * (0.7 + rr() * 0.5), 0.02, rr() * 6, (rr() - 0.5) * 0.7, (rr() - 0.5) * 0.7)); cc.push(col(rr() < 0.5 ? c1 : c2)); } } return tinst(G.cyl(0.4, 1, 1, 4), '#ffffff', m, cc, { outline: 0.25, fog: 0.6 }); };
  const topsSummer = tops(0.34, '#4a8a3a', '#5a9a44', 11), topsAutumn = tops(0.24, '#6a8a3a', '#8a9a3a', 12);
  g.add(topsSummer); g.add(topsAutumn);
  const crowns = (seedCol) => { const m = []; for (const z of FA.ROWS) for (let x = FA.ROW_X[0]; x < FA.ROW_X[1]; x += 0.11) m.push(M4(x, 0.055, z, 0.022, 0.012, 0.022)); return tinst(G.cyl(1, 1, 1, 8), seedCol, m, null, { outline: 0.2, fog: 0.6 }); };
  const crownsA = crowns('#e8782a'); g.add(crownsA);
  const spread = part(-4.2, -4.4, 3.4, -0.6, 30, (c) => { const r = rng(9); for (let i = 0; i < 160; i++) { c.fillStyle = ['#2a1e14', '#3a2a1a', '#5a4a2a'][i % 3]; c.beginPath(); c.arc(-4.2 + r() * 7.6, -4.4 + r() * 3.8, 0.08 + r() * 0.2, 0, 7); c.fill(); } }, { fog: 0.6 }); spread.rotation.x = -Math.PI / 2; spread.position.y = 0.05; g.add(spread);
  // compost heap: a low frame of planks, the heap of peels, leaves and soil
  const cp = new THREE.Group(); cp.position.copy(FA.COMPOST); g.add(cp);
  const planks = []; for (let y = 0.1; y < 0.7; y += 0.17) for (const [x, z, w, d] of [[0, -0.7, 1.6, 0.05], [0, 0.7, 1.6, 0.05], [-0.8, 0, 0.05, 1.4], [0.8, 0, 0.05, 1.4]]) planks.push(M4(x, y, z, w, 0.14, d)); cp.add(tinst(G.box(1, 1, 1), '#8a6a44', planks, null, { outline: 0.4 }));
  put(cp, tmesh(G.sphere(0.85, 16, 10), '#4a3a28', { outline: 0.6, fog: 0.6 }), 0, 0.35, 0, 0, 0, 0, 0.95, 0.5, 0.8);
  const bits = [], bc = []; for (let i = 0; i < 60; i++) { const a = R() * 6.28, r = R() * 0.6; bits.push(M4(Math.cos(a) * r, 0.55 + (0.6 - r) * 0.35, Math.sin(a) * r * 0.8, 0.09, 0.015, 0.03, R() * 6, R() * 0.5)); bc.push(col(['#e8782a', '#c89a5a', '#8a6a3a', '#6a8a3a', '#d8c070'][i % 5])); } cp.add(tinst(G.box(1, 1, 1), '#ffffff', bits, bc, { outline: 0.2, fog: 0.6 }));
  const compSnow = put(cp, tmesh(G.sphere(0.86, 16, 10), '#f2f6f8', { outline: 0.6, fog: 0.6 }), 0, 0.42, 0, 0, 0, 0, 0.95, 0.45, 0.8);
  const barrow = new THREE.Group(); barrow.position.copy(FA.BARROW); barrow.rotation.y = -0.6; g.add(barrow);
  put(barrow, tmesh(new THREE.CylinderGeometry(0.42, 0.28, 0.3, 16, 1, true), '#3a6a8a', { outline: 0.5, side: THREE.DoubleSide }), 0, 0.5, 0, 0, 0, 0, 1.3, 1, 1); put(barrow, tmesh(G.cyl(0.4, 0.4, 0.06, 16), '#3a2a1e', { outline: 0 }), 0, 0.6, 0, 0, 0, 0, 1.25, 1, 0.95);
  put(barrow, tmesh(G.torus(0.17, 0.04), '#2a2a2a', { outline: 0.3 }), 0, 0.17, 0.62, 0, Math.PI / 2, 0); for (const s of [-1, 1]) put(barrow, tmesh(G.cyl(0.018, 0.018, 1.3, 6), '#8a6a44', { outline: 0.3 }), s * 0.26, 0.42, -0.25, 1.35, 0, 0);
  // birches: white trunks with dark marks, crowns by season (summer green, autumn yellow, winter bare)
  const birchPos = [[8.5, -5], [-7.5, -3.5], [10.5, 3.5], [-9.5, 5.5], [13, -2], [-12, -8], [7, 8.0], [-5, 10.5], [15.5, 6], [3, -7]];
  const trunks = [], marks = [], cS = [], cA = [], cSc = [], cAc = [], twig = [];
  birchPos.forEach(([x, z], i) => { const h = 6 + (i % 3) * 1.4; trunks.push(M4(x, h / 2, z, 0.16, h, 0.16)); for (let k = 0; k < 6; k++) marks.push(M4(x, 0.6 + k * h / 7, z, 0.17, 0.05, 0.17, k)); for (let k = 0; k < 5; k++) { const a = k * 1.3 + i, rr = 0.9 + (k % 2) * 0.5, y = h * 0.6 + k * 0.45; const m = M4(x + Math.cos(a) * rr * 0.6, y, z + Math.sin(a) * rr * 0.6, rr, rr * 1.2, rr); cS.push(m); cA.push(m); cSc.push(col(['#5a8a3a', '#4a7a34', '#6a9a44'][k % 3])); cAc.push(col(['#e8b830', '#d8a028', '#f0c848', '#c89a28'][k % 4])); twig.push(M4(x + Math.cos(a) * 0.6, y, z + Math.sin(a) * 0.6, 0.03, 1.6, 0.03, a, 0.5, 0.5)); } });
  g.add(tinst(G.cyl(0.8, 1, 1, 8), '#f2eee4', trunks, null, { outline: 0.6, fog: 0.6 }));
  g.add(tinst(G.cyl(1, 1, 1, 8), '#2a2a2a', marks, null, { outline: 0 }));
  const crownS = tinst(G.sphere(1, 10, 8), '#ffffff', cS, cSc, { outline: 0.8, fog: 0.6 }), crownA = tinst(G.sphere(1, 10, 8), '#ffffff', cA, cAc, { outline: 0.8, fog: 0.6 }), bareT = tinst(G.cyl(0.5, 1, 1, 4), '#6a5a4a', twig, null, { outline: 0.3, fog: 0.6 });
  g.add(crownS); g.add(crownA); g.add(bareT);
  // fallen yellow leaves (autumn), snow mounds on the beds (winter)
  const lv = [], lc = []; for (let i = 0; i < 500; i++) { const x = -18 + R() * 36, z = -8 + R() * 18; if (x > -4.3 && x < 3.5 && z > 0.5 && z < 4.5) continue; lv.push(M4(x, 0.03, z, 0.08, 0.01, 0.06, R() * 6)); lc.push(col(['#e8b830', '#d8a028', '#c87a28'][i % 3])); }
  const leaves = tinst(G.box(1, 1, 1), '#ffffff', lv, lc, { outline: 0, fog: 0.6 }); g.add(leaves);
  const snowBeds = put(g, tmesh(G.box(7.7, 0.1, 3.95), '#f2f6f8', { outline: 0.4, fog: 0.6 }), -0.4, 0.1, 2.5);
  // basket and a spade by the rows (autumn harvest), a garden bench
  const basket = new THREE.Group(); basket.position.set(-0.6, 0, 3.25); g.add(basket); put(basket, tmesh(new THREE.CylinderGeometry(0.22, 0.17, 0.2, 16, 1, true), '#b88a4a', { outline: 0.4, side: THREE.DoubleSide }), 0, 0.1, 0); put(basket, tmesh(G.cyl(0.17, 0.17, 0.02, 16), '#8a6a3a', { outline: 0 }), 0, 0.01, 0); put(basket, tmesh(G.torus(0.2, 0.012, Math.PI), '#8a6a3a', { outline: 0.3 }), 0, 0.2, 0);
  const inb = []; for (let i = 0; i < 9; i++) inb.push(M4((i % 3 - 1) * 0.09, 0.17, (Math.floor(i / 3) - 1) * 0.09, 0.025, 0.14, 0.025, i, Math.PI / 2 - 0.3, (i % 2) * 0.4)); basket.add(tinst(G.cyl(1, 0.3, 1, 8), '#e8782a', inb, null, { outline: 0.25 }));
  put(g, tmesh(G.box(0.2, 0.02, 0.28), '#8a8e94', { outline: 0.3 }), 1.6, 0.6, 4.7, 0.2, 0, 0); put(g, tmesh(G.cyl(0.018, 0.018, 1.0, 6), '#8a6a44', { outline: 0.3 }), 1.6, 1.1, 4.62, 0.2, 0, 0);
  const bench = new THREE.Group(); bench.position.set(-5.8, 0, -4.8); bench.rotation.y = 0.4; g.add(bench); put(bench, tmesh(G.box(1.6, 0.06, 0.45), '#8a6a44', o), 0, 0.45, 0); put(bench, tmesh(G.box(1.6, 0.4, 0.05), '#8a6a44', o), 0, 0.72, -0.2); for (const s of [-1, 1]) put(bench, tmesh(G.box(0.06, 0.45, 0.4), '#6a4a34', { outline: 0.3 }), s * 0.7, 0.22, 0);
  const SEASON = {
    winter: [snowT, roofSnow, barnSnow, compSnow, snowBeds, bareT, ice],
    spring: [bareT, spread, crownS], summer: [topsSummer, crownS], autumn: [topsAutumn, crownsA, crownA, leaves, basket],
  };
  const all = new Set(Object.values(SEASON).flat());
  g.userData = {
    lit, barrow, compost: cp, basket, house: hs,
    season(name) { all.forEach((m) => { m.visible = false; }); SEASON[name].forEach((m) => { m.visible = true; }); grass.visible = name !== 'winter'; lake.visible = name !== 'winter'; },
    night(on) { lit.forEach((l) => { l.visible = on; }); },
  };
  g.userData.season('autumn'); g.userData.night(false);
  return g;
}

// ===================== THE SOIL CUTAWAY (the carrot grows through the ring) =====================
// A block of garden soil cut open at the front (z = 0.3); the ring lies at SO.RING; grow(k) pushes the carrot down
// through it; season(winter/summer/autumn) changes the surface.
export const SO = { RING: V(0.02, -0.14, 0.35), TOP: 0.0 };
export function makeSoil() {
  const g = new THREE.Group();
  const face = part(-0.6, -0.6, 0.6, 0.02, 900, (c) => { c.fillStyle = '#4a3624'; c.fillRect(-0.6, -0.6, 1.2, 0.62); const r = rng(13); for (let i = 0; i < 22; i++) { c.fillStyle = ['#5a4430', '#3a2a1c', '#6a5038'][i % 3]; c.fillRect(-0.6, -0.6 + i * 0.03 + r() * 0.01, 1.2, 0.012); } for (let i = 0; i < 300; i++) { c.fillStyle = ['#8a7a6a', '#a89a8a', '#2a1e14', '#6a5a4a'][i % 4]; c.beginPath(); c.ellipse(-0.6 + r() * 1.2, -0.6 + r() * 0.6, 0.004 + r() * 0.012, 0.003 + r() * 0.008, r() * 3, 0, 7); c.fill(); } c.strokeStyle = '#c8b89a'; c.lineWidth = 0.002; for (let i = 0; i < 14; i++) { c.beginPath(); let x = -0.6 + r() * 1.2, y = -0.02; c.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (r() - 0.5) * 0.06; y -= 0.02 + r() * 0.03; c.lineTo(x, y); } c.stroke(); } }, { fog: 0.3 });
  face.position.set(0, 0, 0.3); g.add(face);
  put(g, tmesh(G.box(1.2, 0.62, 0.6), '#3a2a1c', { outline: 0.8, fog: 0.3 }), 0, -0.29, 0);
  const topS = part(-0.6, -0.3, 0.6, 0.3, 400, (c) => { c.fillStyle = '#5a4430'; c.fillRect(-0.6, -0.3, 1.2, 0.6); const r = rng(3); for (let i = 0; i < 200; i++) { c.fillStyle = ['#6a5038', '#4a3624', '#8a6a3a'][i % 3]; c.beginPath(); c.arc(-0.6 + r() * 1.2, -0.3 + r() * 0.6, 0.006 + r() * 0.02, 0, 7); c.fill(); } }, { fog: 0.3 });
  topS.rotation.x = -Math.PI / 2; topS.position.y = 0.022; g.add(topS);
  const snow = put(g, tmesh(G.box(1.22, 0.06, 0.62), '#f2f6f8', { outline: 0.6, fog: 0.3 }), 0, 0.05, 0);
  const ring = makeRing(0.03); ring.position.copy(SO.RING); ring.rotation.set(Math.PI / 2 - 0.15, 0, 0.1); g.add(ring);
  const carrot = new THREE.Group(); carrot.position.set(SO.RING.x, 0.02, SO.RING.z); g.add(carrot);
  const root = makeCarrot({ len: 0.42, r: 0.05, odd: true, top: false }); carrot.add(root);
  const leaves = new THREE.Group(); carrot.add(leaves); for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283; put(leaves, tmesh(G.cyl(0.004, 0.02, 0.3, 5), '#5a8a3a', { outline: 0.3 }), Math.cos(a) * 0.03, 0.14, Math.sin(a) * 0.03, Math.sin(a) * 0.4, 0, -Math.cos(a) * 0.4); }
  // pebbles and a few small stones in front, grass tufts on the edge
  const peb = []; const r = rng(31); for (let i = 0; i < 40; i++) peb.push(M4(-0.55 + r() * 1.1, 0.03, -0.28 + r() * 0.56, 0.015 + r() * 0.02, 0.01, 0.015 + r() * 0.02, r() * 6)); g.add(tinst(G.sphere(1, 6, 5), '#8a7a6a', peb, null, { outline: 0.2 }));
  const tuft = []; for (let i = 0; i < 40; i++) tuft.push(M4(-0.58 + r() * 1.16, 0.06, (r() < 0.5 ? -1 : 1) * (0.25 + r() * 0.04), 0.008, 0.1, 0.008, 0, (r() - 0.5) * 0.6, (r() - 0.5) * 0.6)); g.add(tinst(G.cyl(0.3, 1, 1, 4), '#6a9a44', tuft, null, { outline: 0.2 }));
  g.userData = {
    ring, carrot, root, leaves, snow,
    grow(k) { const s = Math.max(0.001, k); root.scale.set(0.35 + 0.65 * s, s, 0.35 + 0.65 * s); root.visible = k > 0.01; leaves.scale.setScalar(0.3 + 0.7 * Math.min(1, k * 1.4)); leaves.visible = k > 0.01; },
    winter(on) { snow.visible = on; },
  };
  g.userData.grow(1); g.userData.winter(false);
  return g;
}

// ===================== THE GOLDSMITH'S BENCH =====================
export const GS = { BENCH: V(0, 0.92, 0), MANDREL: V(0.1, 0.98, 0.05) };
export function makeGoldsmith() {
  const g = new THREE.Group(), R = rng(134);
  const o = { outline: 0.6, fog: 0.4 };
  const floor = part(-3, -3, 3, 3, 40, (c) => { c.fillStyle = '#8a7a6a'; c.fillRect(-3, -3, 6, 6); c.fillStyle = '#7a6a5a'; for (let x = -3; x < 3; x += 0.4) for (let y = -3; y < 3; y += 0.4) if (((x + y) * 5) % 2 < 1) c.fillRect(x, y, 0.4, 0.4); }, { fog: 0.4 }); floor.rotation.x = -Math.PI / 2; g.add(floor);
  const wallD = (c) => { c.fillStyle = '#c8b8a0'; c.fillRect(-3, 0, 6, 2.8); c.fillStyle = '#b8a890'; for (let y = 0; y < 2.8; y += 0.3) c.fillRect(-3, y, 6, 0.01); };
  const back = part(-3, 0, 3, 2.8, 50, wallD, { fog: 0.4 }); back.position.z = -0.75; g.add(back);
  const side = part(-3, 0, 3, 2.8, 50, wallD, { fog: 0.4 }); side.position.x = -1.6; side.rotation.y = Math.PI / 2; g.add(side);
  // the window (a quiet street outside, plain), the bench with its cut-out, the lamp, the tools, the ring sizes
  const view = part(-0.7, -0.5, 0.7, 0.5, 120, (c) => { c.fillStyle = '#b8ccd8'; c.fillRect(-0.7, -0.5, 1.4, 1); c.fillStyle = '#c89a7a'; c.fillRect(-0.7, -0.5, 0.5, 0.8); c.fillStyle = '#e8dcc0'; c.fillRect(0.0, -0.5, 0.7, 0.65); c.fillStyle = '#5a6a7a'; for (let i = 0; i < 4; i++) c.fillRect(-0.62 + (i % 2) * 0.22, -0.3 + Math.floor(i / 2) * 0.35, 0.14, 0.2); for (let i = 0; i < 3; i++) c.fillRect(0.08 + i * 0.2, -0.2, 0.12, 0.22); c.fillStyle = '#8a8a8a'; c.fillRect(-0.7, -0.5, 1.4, 0.12); }, { fog: 0 });
  view.position.set(0.3, 1.65, -0.78); g.add(view);
  for (const [x, y, w, h] of [[0, -0.52, 1.46, 0.06], [0, 0.52, 1.46, 0.06], [-0.72, 0, 0.06, 1.1], [0.72, 0, 0.06, 1.1], [0, 0, 0.04, 1.04]]) put(g, tmesh(G.box(w, h, 0.08), '#f2eee4', o), 0.3 + x, 1.65 + y, -0.72);
  const B = GS.BENCH;
  put(g, tmesh(G.box(1.6, 0.06, 0.7), '#b8885a', o), 0, B.y - 0.03, -0.3); for (const [x, z] of [[-0.75, -0.6], [0.75, -0.6], [-0.75, 0.0], [0.75, 0.0]]) put(g, tmesh(G.box(0.07, B.y - 0.06, 0.07), '#8a5a34', o), x, (B.y - 0.06) / 2, z);
  put(g, tmesh(G.box(0.16, 0.05, 0.12), '#c8a070', o), 0.1, B.y + 0.02, 0.06); // the bench pin
  put(g, tmesh(G.box(1.4, 0.4, 0.06), '#8a5a34', o), 0, B.y + 0.2, -0.66);
  const drawers = []; for (let i = 0; i < 8; i++) drawers.push(M4(-0.6 + (i % 4) * 0.4, B.y + 0.12 + Math.floor(i / 4) * 0.18, -0.6, 0.34, 0.14, 0.04)); g.add(tinst(G.box(1, 1, 1), '#a87a4a', drawers, null, { outline: 0.3 }));
  const lamp = new THREE.Group(); lamp.position.set(-0.45, B.y, -0.35); g.add(lamp); put(lamp, tmesh(G.cyl(0.08, 0.1, 0.03, 14), '#3a3a40', { outline: 0.3 }), 0, 0.015, 0); put(lamp, tmesh(G.cyl(0.012, 0.012, 0.5, 6), '#3a3a40', { outline: 0.2 }), 0.05, 0.27, 0.05, 0.3, 0, -0.2); put(lamp, tmesh(G.cyl(0.04, 0.11, 0.12, 14), '#3a5a4a', { outline: 0.3 }), 0.18, 0.5, 0.2, 0.9, 0, 0); const lg = new THREE.Mesh(G.cyl(0.1, 0.1, 0.005, 14), glow('#fff2d0')); lg.position.set(0.21, 0.46, 0.25); lg.rotation.x = 0.9; lamp.add(lg);
  const tools = []; for (let i = 0; i < 9; i++) tools.push(M4(-0.55 + i * 0.13, B.y + 0.3, -0.62, 0.012, 0.18, 0.012, 0, 0, (R() - 0.5) * 0.3)); g.add(tinst(G.cyl(1, 1, 1, 6), '#8a8e94', tools, null, { outline: 0.2 }));
  const handles = []; for (let i = 0; i < 9; i++) handles.push(M4(-0.55 + i * 0.13, B.y + 0.42, -0.62, 0.02, 0.09, 0.02)); g.add(tinst(G.cyl(1, 1, 1, 6), '#c84a3a', handles, null, { outline: 0.2 }));
  // the ring mandrel (a tapered steel cone with size marks) on the bench, a ring sizer set, a small anvil, a tray
  const man = new THREE.Group(); man.position.copy(GS.MANDREL); man.rotation.set(0, 0.2, Math.PI / 2 - 0.08); g.add(man);
  put(man, tmesh(G.cyl(0.008, 0.016, 0.3, 16), '#c8ccd0', { outline: 0.3, spec: 0.5 }), 0, 0, 0); for (let i = 0; i < 8; i++) put(man, tmesh(G.cyl(0.0102 + i * 0.001, 0.0102 + i * 0.001, 0.002, 16), '#6a6e74', { outline: 0 }), 0, 0.12 - i * 0.03, 0);
  put(man, tmesh(G.cyl(0.02, 0.02, 0.12, 10), '#8a5a34', { outline: 0.3 }), 0, -0.21, 0);
  const sizer = []; for (let i = 0; i < 10; i++) sizer.push(M4(0.45 + (i % 5) * 0.045, B.y + 0.01, -0.15 + Math.floor(i / 5) * 0.05, 0.018, 0.003, 0.018, 0, Math.PI / 2)); g.add(tinst(G.torus(1, 0.15), '#d8b860', sizer, null, { outline: 0.15 }));
  put(g, tmesh(G.box(0.12, 0.06, 0.08), '#4a4a50', { outline: 0.3 }), -0.25, B.y + 0.03, -0.05); put(g, tmesh(G.box(0.22, 0.015, 0.16), '#2a3a5a', { outline: 0.3 }), 0.55, B.y + 0.008, 0.08);
  // shelves with small boxes, a safe, a chair
  const sh = []; for (let i = 0; i < 18; i++) sh.push(M4(-1.55, 1.3 + Math.floor(i / 6) * 0.35, -0.5 + (i % 6) * 0.25, 0.2, 0.12, 0.18)); g.add(tinst(G.box(1, 1, 1), '#e8dcc0', sh, null, { outline: 0.3 }));
  for (let y = 1.22; y < 2.2; y += 0.35) put(g, tmesh(G.box(0.3, 0.03, 1.6), '#8a5a34', { outline: 0.3 }), -1.5, y, 0.1);
  put(g, tmesh(rbox(0.6, 0.8, 0.55, 0.03), '#4a5a5a', o), 1.3, 0.4, -0.4); put(g, tmesh(G.cyl(0.06, 0.06, 0.03, 14), '#c8ccd0', { outline: 0.2 }), 1.3, 0.5, -0.11, Math.PI / 2, 0, 0);
  const chair = new THREE.Group(); chair.position.set(0.05, 0, 0.55); g.add(chair); put(chair, tmesh(G.cyl(0.22, 0.22, 0.06, 16), '#3a3a40', o), 0, 0.56, 0); put(chair, tmesh(G.cyl(0.03, 0.03, 0.5, 8), '#2a2a2e', { outline: 0.3 }), 0, 0.28, 0);
  g.userData = { mandrel: man };
  return g;
}
