// 3D toon sets for Day 29 (Alcides Moreno, a window washer from Ecuador in New York City: on 7 December 2007 his
// scaffold platform came loose from the roof rig of a 47-storey tower on the Upper East Side and fell about 47 floors,
// almost 500 feet; rescuers found him alive in the wreck of the metal platform; nine operations that month; on Christmas
// Day he spoke for the first time since the fall; doctors called it a miracle; window washers are taught to lie flat and
// hold on if the platform falls). Owner rules: his brother's death is NOT shown (one worker on the platform only), no
// gore (no wounds, no blood, no impact: the fall is cut before the ground; the patient in surgery is under green drapes),
// no logos (plain taxis, a plain white van with an orange stripe and NO red cross, plain fire engine), no flags, no
// faces in the sky, no big centre counters, dense sets, stylised people.
// Sets: the glass tower (47 floors, a roof rig with two davit arms, the street and plaza below, neighbours, a skyline
// ring) + the window-washing platform (makePlatform29) and its wreck (makeWreck29); the hospital room (Day 20's room in
// winter: a city outside, a small Christmas tree, a calendar); the operating room; a training roof with a platform on
// blocks and a whiteboard.
import * as THREE from 'three';
import { rng } from './draw.js';
import { part } from './layer.js';
import { tmesh, tinst, G, rbox } from './toon.js';
import { put, txt } from './sets_ep3.js';
import { makeExtra } from './sets_ep2.js';
import { cloud3d } from './sets3d.js';
import { makeHosp20 } from './sets_ep20.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const glow = (c, op = 1, add = false) => new THREE.MeshBasicMaterial({ color: c, transparent: op < 1 || add, opacity: op, depthWrite: !(op < 1 || add), blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, fog: false });
const M4 = (x, y, z, sx, sy, sz, ry = 0, rx = 0, rz = 0) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(sx, sy, sz));
const col = (h) => new THREE.Color(h);
const pick = (r, a) => a[Math.floor(r() * a.length)];

// ===================== THE TOWER: facade at z = 0 facing +z (south), x -HW..HW, 47 floors; the plaza and street in front =====================
// PZ: the platform deck centre z; PY: the deck height at work; DX: the stirrups / davit arms at x = +-DX; ARM: the arm tips
export const TW = { H: 150.4, FL: 3.2, HW: 18, D: 24, PZ: 0.62, PY: 146.0, DX: 1.85, ARM_Y: 153.0, STREET_Z: 18, WRECK: V(0.4, 0, 3.2) };
TW.ARM = (s) => V(s * TW.DX, TW.ARM_Y, TW.PZ);

// window grid for a plain building face (w x h metres), drawn at low ppm
function windows(c, w, h, base, win, r, cols = 1.6, rows = 3.2, lit = 0.08) {
  c.fillStyle = base; c.fillRect(-w / 2, 0, w, h);
  for (let y = 1.0; y < h - 1; y += rows) for (let x = -w / 2 + 0.5; x < w / 2 - 0.9; x += cols) { c.fillStyle = r() < lit ? '#f2dca0' : win; c.fillRect(x, y, cols * 0.62, rows * 0.55); }
}
// a plain city block building: box + window faces on +z, -z, +x, -x; flat roof with a box or a water tank
function bldg(g, r, x, z, w, d, h, base, win, { ppm = 2.2, tank = false, crown = null } = {}) {
  const b = new THREE.Group(); b.position.set(x, 0, z); g.add(b);
  put(b, tmesh(G.box(w, h, d), base, { outline: 1.2, fog: 0.6 }), 0, h / 2, 0);
  const face = (fw, ry, ox, oz) => { const p = part(-fw / 2, 0, fw / 2, h, ppm, (c) => windows(c, fw, h, base, win, r), { fog: 0.6 }); p.position.set(ox, h / 2, oz); p.rotation.y = ry; b.add(p); };
  face(w, 0, 0, d / 2 + 0.02); face(w, Math.PI, 0, -d / 2 - 0.02); face(d, Math.PI / 2, w / 2 + 0.02, 0); face(d, -Math.PI / 2, -w / 2 - 0.02, 0);
  put(b, tmesh(G.box(w + 0.4, 0.5, d + 0.4), crown || base, { outline: 0.8, fog: 0.6 }), 0, h + 0.25, 0);
  if (tank) { // a New York wooden water tank on legs
    const t = new THREE.Group(); t.position.set((r() - 0.5) * w * 0.4, h + 0.5, (r() - 0.5) * d * 0.4); b.add(t);
    for (const [a, c] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(t, tmesh(G.cyl(0.12, 0.12, 3.0, 6), '#3a3430', { outline: 0.5 }), a * 1.3, 1.5, c * 1.3);
    put(t, tmesh(G.cyl(2.0, 2.0, 4.2, 18), '#8a6a4a', { outline: 0.9 }), 0, 5.1, 0);
    for (let k = 0; k < 3; k++) put(t, tmesh(G.torus(2.02, 0.05), '#3a3430', { outline: 0 }), 0, 3.6 + k * 1.4, 0, Math.PI / 2);
    put(t, tmesh(G.cyl(0.2, 2.2, 1.4, 18), '#5a4a3a', { outline: 0.9 }), 0, 7.9, 0);
  } else if (r() < 0.6) put(b, tmesh(G.box(w * 0.35, 2.4, d * 0.3), '#8a8a8e', { outline: 0.8, fog: 0.6 }), (r() - 0.5) * w * 0.3, h + 1.7, (r() - 0.5) * d * 0.3);
  return b;
}
// a ring of far towers (instanced boxes + a few spires), the skyline in every direction
function skyline(g, r, n, rMin, rMax, hMin, hMax, skip = null) {
  const mats = [], cols = [], tops = [], tc = [];
  const C = ['#9aa4b0', '#b8b0a4', '#8a96a6', '#c4bcb0', '#7c8898', '#a89c90', '#b4bcc4'];
  for (let i = 0; i < n; i++) {
    const a = r() * Math.PI * 2, d = rMin + r() * (rMax - rMin), x = Math.cos(a) * d, z = Math.sin(a) * d;
    if (skip && skip(x, z)) continue;
    const w = 14 + r() * 26, dd = 14 + r() * 26, h = hMin + Math.pow(r(), 1.6) * (hMax - hMin);
    mats.push(M4(x, h / 2, z, w, h, dd, r() * 0.3)); cols.push(col(pick(r, C)));
    if (r() < 0.12) { tops.push(M4(x, h + 6, z, 3, 12, 3)); tc.push(col('#8a8e94')); }
  }
  g.add(tinst(G.box(1, 1, 1), '#ffffff', mats, cols, { outline: 1.4, fog: 0.9 }));
  if (tops.length) g.add(tinst(G.cyl(0.2, 0.5, 1, 6), '#ffffff', tops, tc, { outline: 0.8, fog: 0.9 }));
}
// bare December street trees: a trunk and a few branches (instanced)
function bareTrees(g, pts, seed = 1) {
  const r = rng(seed), tr = [], br = [];
  for (const [x, z] of pts) {
    const h = 4.5 + r() * 2.5; tr.push(M4(x, h / 2, z, 1, h, 1));
    for (let k = 0; k < 7; k++) { const a = k * 0.9 + r(), y = h * (0.55 + r() * 0.4), L = 1.2 + r() * 1.4; br.push(M4(x + Math.cos(a) * L * 0.35, y + L * 0.3, z + Math.sin(a) * L * 0.35, 1, L, 1, -a, 0, 0.9)); }
  }
  const trunk = tinst(G.cyl(0.09, 0.14, 1, 6), '#4a3e36', tr, null, { outline: 0.6 }); g.add(trunk);
  // branch boxes tilted outwards (rz 0.9 then yaw)
  const bm = br.map((m) => m);
  g.add(tinst(G.cyl(0.025, 0.05, 1, 5), '#5a4c42', bm, null, { outline: 0.4 }));
}

export function makeTower29() {
  const g = new THREE.Group(), r = rng(2901), H = TW.H, HW = TW.HW;
  // ---- ground: plaza in front of the tower (z 0..12), the avenue (z 12..24), the far sidewalk, the city floor ----
  put(g, tmesh(G.box(1400, 0.1, 1400), '#8a8a88', { outline: 0, fog: 1 }), 0, -0.06, 0);
  const plaza = part(-40, -1, 40, 12, 12, (c) => { c.fillStyle = '#b8b2a8'; c.fillRect(-40, -1, 80, 13); c.strokeStyle = '#9a948a'; c.lineWidth = 0.04; for (let x = -40; x < 40; x += 1.2) { c.beginPath(); c.moveTo(x, -1); c.lineTo(x, 12); c.stroke(); } for (let y = -1; y < 12; y += 1.2) { c.beginPath(); c.moveTo(-40, y); c.lineTo(40, y); c.stroke(); } }, { fog: 0.5 });
  plaza.rotation.x = -Math.PI / 2; plaza.position.y = 0.01; g.add(plaza);
  const road = part(-300, 12, 300, 24, 6, (c) => { c.fillStyle = '#4e5054'; c.fillRect(-300, 12, 600, 12); c.fillStyle = '#e8e4d8'; for (let x = -300; x < 300; x += 6) c.fillRect(x, 17.9, 3, 0.15); c.fillStyle = '#e8c040'; c.fillRect(-300, 17.6, 600, 0.12); for (const cx of [-46, 46]) for (let y = 12.4; y < 23.6; y += 0.9) c.fillRect(cx - 2, y, 4, 0.45); }, { fog: 0.6 });
  road.rotation.x = -Math.PI / 2; road.position.y = 0.012; g.add(road);
  put(g, tmesh(G.box(600, 0.16, 0.25), '#a8a49c', { outline: 0.5 }), 0, 0.08, 12); put(g, tmesh(G.box(600, 0.16, 0.25), '#a8a49c', { outline: 0.5 }), 0, 0.08, 24);
  put(g, tmesh(G.box(600, 0.15, 5), '#b0aaa0', { outline: 0.4, fog: 0.6 }), 0, 0.075, 26.6);
  // ---- the tower: glass facade + mullions + floor bands; stone sides; roof slab, parapet, mechanical box ----
  const glass = part(-HW, 3.6, HW, H, 3, (c) => {
    const gr = c.createLinearGradient(0, 3.6, 0, H); gr.addColorStop(0, '#5a7088'); gr.addColorStop(0.5, '#7c98b4'); gr.addColorStop(1, '#a8c0d6'); c.fillStyle = gr; c.fillRect(-HW, 3.6, 2 * HW, H);
    for (let i = 0; i < 26; i++) { c.fillStyle = `rgba(230,240,250,${0.05 + r() * 0.09})`; const x = -HW + r() * 2 * HW, y = 3.6 + r() * H; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 3 + r() * 5, y + 9); c.lineTo(x + 5 + r() * 5, y + 9); c.lineTo(x + 2, y); c.fill(); }
    for (let y = 3.6; y < H; y += TW.FL) for (let x = -HW; x < HW; x += 1.5) if (r() < 0.18) { c.fillStyle = r() < 0.5 ? 'rgba(40,50,60,0.25)' : 'rgba(240,220,170,0.18)'; c.fillRect(x + 0.1, y + 0.4, 1.3, 2.2); }
  }, { fog: 0.5 });
  glass.position.z = 0.0; g.add(glass);
  const vm = [], hm = [];
  for (let x = -HW; x <= HW + 0.01; x += 1.5) vm.push(M4(x, H / 2 + 1.8, 0.06, 1, H - 3.6, 1));
  for (let k = 1; k <= 47; k++) hm.push(M4(0, 3.6 + (k - 1) * TW.FL, 0.08, 1, 1, 1));
  g.add(tinst(G.box(0.09, 1, 0.12), '#4e5864', vm, null, { outline: 0.25, fog: 0.5 }));
  g.add(tinst(G.box(2 * HW + 0.3, 0.32, 0.16), '#8e98a2', hm, null, { outline: 0.35, fog: 0.5 }));
  for (const s of [-1, 1]) {
    put(g, tmesh(G.box(0.9, H, TW.D), '#c8c0b4', { outline: 1, fog: 0.5 }), s * (HW + 0.45), H / 2, -TW.D / 2);
    const side = part(-TW.D / 2, 0, TW.D / 2, H, 2.2, (c) => windows(c, TW.D, H, '#c8c0b4', '#5a6a7a', r, 1.5, TW.FL, 0.04), { fog: 0.5 });
    side.position.set(s * (HW + 0.92), H / 2, -TW.D / 2); side.rotation.y = s * Math.PI / 2; g.add(side);
  }
  put(g, tmesh(G.box(2 * HW, H, 0.4), '#6a7a8a', { outline: 0 }), 0, H / 2, -TW.D);
  // ground floor lobby: dark glass, a canopy over the door, planters
  put(g, tmesh(G.box(2 * HW, 3.6, 0.2), '#2e3a44', { outline: 0.8 }), 0, 1.8, -0.1);
  for (let x = -HW + 1.5; x < HW; x += 3) put(g, tmesh(G.box(0.18, 3.6, 0.3), '#8e98a2', { outline: 0.5 }), x, 1.8, 0.05);
  put(g, tmesh(G.box(8, 0.25, 3.2), '#3a4048', { outline: 0.8 }), -8, 3.3, 1.6);
  for (const x of [-11.6, -4.4]) put(g, tmesh(G.cyl(0.07, 0.07, 3.2, 8), '#3a4048', { outline: 0.5 }), x, 1.6, 3.0);
  for (const x of [-15, 4, 9, 14]) { put(g, tmesh(rbox(2.2, 0.7, 1.0, 0.08), '#8a8478', { outline: 0.7 }), x, 0.35, 8.5); put(g, tmesh(G.sphere(0.6, 12, 8), '#5a6a4a', { outline: 0.7 }), x, 0.85, 8.5, 0, 0, 0, 1.6, 0.5, 0.7); }
  // roof: slab, parapet (front edge at z 0), the rig (two davit arms out over the facade), mechanical box, vents
  put(g, tmesh(G.box(2 * HW + 1.8, 0.4, TW.D), '#9a948c', { outline: 1 }), 0, H + 0.2, -TW.D / 2);
  put(g, tmesh(G.box(2 * HW + 1.8, 1.1, 0.35), '#b8b2a8', { outline: 0.9 }), 0, H + 0.95, -0.17);
  for (const s of [-1, 1]) put(g, tmesh(G.box(0.35, 1.1, TW.D), '#b8b2a8', { outline: 0.9 }), s * (HW + 0.72), H + 0.95, -TW.D / 2);
  put(g, tmesh(G.box(14, 6, 9), '#a8a298', { outline: 1 }), 5, H + 3.4, -14);
  put(g, tmesh(G.box(5, 2.4, 4), '#8a8e94', { outline: 0.8 }), -10, H + 1.6, -9);
  for (let i = 0; i < 6; i++) put(g, tmesh(G.cyl(0.35, 0.35, 1.2, 10), '#8a8e94', { outline: 0.6 }), -12 + i * 2.2, H + 1.0, -5);
  for (const s of [-1, 1]) {
    const x = s * TW.DX;
    put(g, tmesh(G.box(0.7, 0.4, 0.7), '#5a5e66', { outline: 0.6 }), x, H + 0.6, -1.5);
    put(g, tmesh(G.box(0.18, TW.ARM_Y - H, 0.18), '#d8a028', { outline: 0.6 }), x, (H + TW.ARM_Y) / 2, -1.5);
    put(g, tmesh(G.box(0.16, 0.16, 2.3), '#d8a028', { outline: 0.6 }), x, TW.ARM_Y + 0.05, -0.38);
    put(g, tmesh(G.box(0.08, 0.08, 1.4), '#d8a028', { outline: 0.4 }), x, TW.ARM_Y - 0.55, -0.9, 0.55);
    put(g, tmesh(G.cyl(0.08, 0.08, 0.12, 10), '#3a3a40', { outline: 0.4 }), x, TW.ARM_Y - 0.06, TW.PZ, 0, 0, Math.PI / 2);
  }
  // ---- neighbours: the block beside the tower, the far side of the avenue, behind ----
  const COL = ['#c8b8a0', '#b8a48c', '#a89c94', '#d0c4b0', '#9aa4ac', '#c0a890', '#b4b0a8'], WIN = ['#4a5664', '#3e4a58', '#56606a'];
  for (const s of [-1, 1]) { let x = s * 22; while (Math.abs(x) < 150) { const w = 12 + r() * 14, h = 30 + r() * 70; bldg(g, r, x + s * w / 2, -12, w, 22, h, pick(r, COL), pick(r, WIN), { tank: r() < 0.5 }); x += s * (w + 1); } }
  { let x = -150; while (x < 150) { const w = 12 + r() * 16, h = 20 + r() * 90; bldg(g, r, x + w / 2, 40, w, 22, h, pick(r, COL), pick(r, WIN), { tank: r() < 0.45 }); x += w + 1; } }
  { let x = -120; while (x < 120) { const w = 16 + r() * 18, h = 40 + r() * 80; bldg(g, r, x + w / 2, -50, w, 22, h, pick(r, COL), pick(r, WIN)); x += w + 2; } }
  skyline(g, r, 340, 170, 900, 25, 190);
  skyline(g, r, 30, 500, 900, 120, 260, (x, z) => !(x < 0 && z > 0)); // midtown taller to the south-west
  // the river far to the east
  put(g, tmesh(G.box(120, 0.05, 1400), '#6a8aa4', { outline: 0, fog: 1 }), 620, 0.02, 0);
  // street life: lamps, bare trees, plain taxis and cars, people in winter coats
  bareTrees(g, [[-30, 10.5], [-22, 10.5], [-14, 10.8], [14, 10.8], [22, 10.5], [30, 10.5], [-26, 25.8], [-10, 25.8], [6, 25.8], [22, 25.8], [38, 25.8]], 291);
  for (const x of [-36, -18, 0.5, 18, 36]) { put(g, tmesh(G.cyl(0.07, 0.09, 6.5, 8), '#2e343a', { outline: 0.5 }), x, 3.25, 11.4); put(g, tmesh(G.box(0.9, 0.12, 0.25), '#2e343a', { outline: 0.4 }), x, 6.45, 11.75); }
  const cars = [], cc = [];
  for (let i = 0; i < 34; i++) { const lane = i % 3, x = -260 + i * 16 + r() * 6, z = [14.0, 16.4, 20.6][lane]; const taxi = r() < 0.45; cars.push(M4(x, 0.75, z, 4.4, 1.3, 1.9)); cc.push(col(taxi ? '#e8b830' : pick(r, ['#2a3a5a', '#8a2a2a', '#c8c8cc', '#3a3a40', '#5a6a4a']))); }
  g.add(tinst(rbox(1, 1, 1, 0.12), '#ffffff', cars, cc, { outline: 0.9 }));
  const roofs = cars.map((m) => { const p = V(0, 0, 0); p.setFromMatrixPosition(m); return M4(p.x - 0.2, 1.55, p.z, 2.4, 0.6, 1.7); });
  g.add(tinst(rbox(1, 1, 1, 0.1), '#2a3440', roofs, null, { outline: 0.6 }));
  const folk = [];
  for (let i = 0; i < 16; i++) { const e = makeExtra(2900 + i, { coat: pick(r, ['#2a2a34', '#5a3a3a', '#3a4a5a', '#7a6a5a', '#8a2f2a', '#3a3a30']), trousers: '#2a2a30' }); const side = i % 2 ? 26.4 : 9.6 + (i % 3) * 0.7; e.position.set(-34 + i * 4.6 + r() * 2, 0, side); e.rotation.y = r() < 0.5 ? Math.PI / 2 : -Math.PI / 2; g.add(e); folk.push(e); }
  // the far clouds (no faces: long flat banks)
  for (let i = 0; i < 12; i++) { const c = cloud3d(29100 + i, { outline: 0, fog: 0.4, color: '#eef0f2', puffs: 6 }); const s = 30 + r() * 40; c.scale.set(s * 1.8, s * 0.35, s); const a = r() * Math.PI * 2; c.position.set(Math.cos(a) * 1200, 300 + r() * 200, Math.sin(a) * 1200 - 200); g.add(c); }
  g.userData = { folk };
  return g;
}

// ===================== THE PLATFORM: origin = deck centre (deck top y 0), length along x, outer side +z =====================
export const PF = { L: 4.0, D: 0.7, RAIL_Y: 1.05, OUT_Z: 0.33, IN_Z: -0.33, IN_Y: 0.75, STIR_Y: 1.9 };
PF.STIR = (s) => V(s * TW.DX, PF.STIR_Y, 0);
export function makePlatform29({ bucket = true } = {}) {
  const g = new THREE.Group(), O = { outline: 0.7, fog: 0.3 }, AL = '#b4bac0', AL2 = '#8e969e';
  put(g, tmesh(G.box(PF.L, 0.08, PF.D), AL2, O), 0, -0.04, 0);
  for (let i = 0; i < 9; i++) put(g, tmesh(G.box(0.02, 0.005, PF.D - 0.04), '#7a828a', { outline: 0 }), -1.8 + i * 0.45, 0.003, 0);
  put(g, tmesh(G.box(PF.L, 0.15, 0.03), AL, O), 0, 0.075, PF.OUT_Z); for (const s of [-1, 1]) put(g, tmesh(G.box(0.03, 0.15, PF.D), AL, O), s * PF.L / 2, 0.075, 0);
  for (const y of [PF.RAIL_Y, 0.55]) put(g, tmesh(G.box(PF.L, 0.05, 0.05), AL, O), 0, y, PF.OUT_Z);
  for (const s of [-1, 1]) for (const y of [PF.RAIL_Y, 0.55]) put(g, tmesh(G.box(0.05, 0.05, PF.D), AL, O), s * PF.L / 2, y, 0);
  put(g, tmesh(G.box(PF.L, 0.045, 0.045), AL, O), 0, PF.IN_Y, PF.IN_Z);
  for (const x of [-2, -1, 0, 1, 2]) put(g, tmesh(G.box(0.05, PF.RAIL_Y, 0.05), AL, O), x * 0.99, PF.RAIL_Y / 2, PF.OUT_Z);
  for (const x of [-2, 0, 2]) put(g, tmesh(G.box(0.045, PF.IN_Y, 0.045), AL, O), x * 0.99, PF.IN_Y / 2, PF.IN_Z);
  for (const s of [-1, 1]) { // stirrups with the hoist motors
    const x = s * TW.DX;
    for (const z of [PF.IN_Z, PF.OUT_Z]) put(g, tmesh(G.box(0.06, PF.STIR_Y, 0.06), '#d8a028', O), x, PF.STIR_Y / 2, z);
    put(g, tmesh(G.box(0.07, 0.07, PF.D + 0.02), '#d8a028', O), x, PF.STIR_Y, 0);
    put(g, tmesh(rbox(0.26, 0.42, 0.34, 0.04), '#4a6a8a', O), x, 1.12, 0);
    put(g, tmesh(G.cyl(0.07, 0.07, 0.3, 12), '#2a2a30', { outline: 0.4 }), x, 1.38, 0, Math.PI / 2);
  }
  if (bucket) {
    const b = new THREE.Group(); b.position.set(0.95, 0, 0.02); g.add(b);
    put(b, tmesh(G.cyl(0.16, 0.13, 0.3, 18), '#e8c040', { outline: 0.6 }), 0, 0.15, 0);
    put(b, tmesh(G.cyl(0.145, 0.145, 0.01, 18), '#a8c4d0', { outline: 0 }), 0, 0.27, 0);
    put(b, tmesh(G.torus(0.15, 0.008, Math.PI), '#3a3a40', { outline: 0.2 }), 0, 0.3, 0);
    put(g, tmesh(rbox(0.36, 0.22, 0.24, 0.04), '#3a4a3a', { outline: 0.6 }), -1.2, 0.11, 0.08);
  }
  g.userData = { PF };
  return g;
}
// the squeegee: handle along +y (grip at the origin), blade at the top, along x
export function makeSqueegee() {
  const g = new THREE.Group();
  put(g, tmesh(G.cyl(0.016, 0.016, 0.34, 8), '#3a3a42', { outline: 0.4 }), 0, 0.12, 0);
  put(g, tmesh(G.box(0.36, 0.035, 0.03), '#c8ccd0', { outline: 0.4 }), 0, 0.3, 0);
  put(g, tmesh(G.box(0.36, 0.018, 0.012), '#1a1a1e', { outline: 0.2 }), 0, 0.3, 0.02);
  return g;
}
// the wreck at the foot of the tower: the deck folded in four, rails bent, a stirrup on its side, the bucket rolled away.
// WR.BED: where he lies (the two middle deck pieces, about 0.3 m up), along x, head to -x
export const WR = { BED_Y: 0.32 };
export function makeWreck29() {
  const g = new THREE.Group(), O = { outline: 0.8, fog: 0.3 }, AL = '#a8aeb4', AL2 = '#848c94';
  const segs = [[-1.55, 0.36, -0.35, 0.25], [-0.5, 0.28, 0.05, -0.05], [0.5, 0.28, -0.04, 0.08], [1.5, 0.36, 0.35, -0.3]];
  segs.forEach(([x, y, rz, ry]) => { put(g, tmesh(G.box(1.05, 0.08, 0.72), AL2, O), x, y, 0, 0.06, ry, rz); put(g, tmesh(G.box(1.05, 0.06, 0.06), AL, O), x, y + 0.12, 0.38, 0.1, ry, rz); });
  // bent rails
  const rail = (a, b) => { const d = b.clone().sub(a), m = tmesh(G.box(0.05, 0.05, 1), AL, O); m.position.copy(a).addScaledVector(d, 0.5); m.lookAt(b); m.scale.z = d.length(); g.add(m); };
  rail(V(-2.0, 0.3, 0.5), V(-1.1, 0.9, 0.6)); rail(V(-1.1, 0.9, 0.6), V(-0.2, 0.55, 0.75)); rail(V(-0.2, 0.55, 0.75), V(1.0, 0.75, 0.62)); rail(V(1.0, 0.75, 0.62), V(2.0, 0.25, 0.9));
  rail(V(-1.6, 0.25, -0.45), V(0.3, 0.45, -0.55)); rail(V(0.3, 0.45, -0.55), V(1.9, 0.15, -0.3));
  for (const [x, rz] of [[-1.3, 0.4], [0.2, -0.3], [1.2, 0.5]]) put(g, tmesh(G.box(0.05, 0.8, 0.05), AL, O), x, 0.55, 0.62, 0.2, 0, rz);
  // a stirrup on its side with its motor, the other one crumpled
  const st = new THREE.Group(); st.position.set(2.5, 0.15, 0.3); st.rotation.set(0, 0.6, Math.PI / 2 - 0.2); g.add(st);
  for (const z of [-0.33, 0.33]) put(st, tmesh(G.box(0.06, 1.9, 0.06), '#d8a028', O), 0, 0.95, z);
  put(st, tmesh(G.box(0.07, 0.07, 0.7), '#d8a028', O), 0, 1.9, 0); put(st, tmesh(rbox(0.26, 0.42, 0.34, 0.04), '#4a6a8a', O), 0, 1.1, 0);
  put(g, tmesh(rbox(0.26, 0.42, 0.34, 0.04), '#4a6a8a', O), -2.35, 0.2, -0.2, 0.4, 0.3, 1.2);
  put(g, tmesh(G.box(0.06, 1.2, 0.06), '#d8a028', O), -2.2, 0.45, 0.3, 0.3, 0, 1.0);
  put(g, tmesh(G.cyl(0.16, 0.13, 0.3, 18), '#e8c040', { outline: 0.6 }), 3.1, 0.15, 1.6, Math.PI / 2, 0.4, 0);
  put(g, tmesh(rbox(0.36, 0.22, 0.24, 0.04), '#3a4a3a', { outline: 0.6 }), -2.9, 0.11, 1.4, 0, 0.7, 0);
  // the cables lying in loops
  for (let i = 0; i < 2; i++) put(g, tmesh(G.torus(0.6 + i * 0.25, 0.012), '#3a3a40', { outline: 0.2 }), -0.6 + i * 2.2, 0.03, -1.0, Math.PI / 2, 0, 0, 1, 0.7, 1);
  g.userData = { WR };
  return g;
}

// ===================== THE HOSPITAL ROOM in winter (Day 20's room, read-only import): a city outside, a Christmas tree, a calendar =====================
export const HZ = { TREE: V(-1.62, 0, -1.85), CAL: V(-2.13, 1.55, 0.95), CHAIR_SEAT: 0.49 };
export function drawCal29(c, k = 0) {
  c.fillStyle = '#f6f2e8'; c.fillRect(-0.21, -0.26, 0.42, 0.52);
  c.fillStyle = '#c83a2a'; c.fillRect(-0.21, 0.15, 0.42, 0.11);
  txt(c, 'DECEMBER 2007', 0, 0.205, 0.05, '#f6f2e8');
  c.strokeStyle = '#b8b0a0'; c.lineWidth = 0.002;
  for (let i = 0; i <= 7; i++) { c.beginPath(); c.moveTo(-0.2 + i * 0.4 / 7, -0.25); c.lineTo(-0.2 + i * 0.4 / 7, 0.13); c.stroke(); }
  for (let j = 0; j <= 5; j++) { c.beginPath(); c.moveTo(-0.2, -0.25 + j * 0.076); c.lineTo(0.2, -0.25 + j * 0.076); c.stroke(); }
  // December 2007 starts on a Saturday; the days after the 7th get a cross, k = how many are crossed
  for (let d = 1; d <= 31; d++) {
    const i = (d + 5) % 7, j = Math.floor((d + 5) / 7), x = -0.2 + (i + 0.5) * 0.4 / 7, y = 0.13 - (j + 0.5) * 0.076;
    txt(c, String(d), x - 0.012, y + 0.018, 0.02, '#3a3a40', '800 100px Poppins');
    if (d >= 7 && d < 7 + k) { c.strokeStyle = '#2a4a8a'; c.lineWidth = 0.004; c.beginPath(); c.moveTo(x - 0.018, y - 0.022); c.lineTo(x + 0.018, y + 0.022); c.moveTo(x + 0.018, y - 0.022); c.lineTo(x - 0.018, y + 0.022); c.stroke(); }
    if (d === 25) { c.strokeStyle = '#2a8a4a'; c.lineWidth = 0.004; c.beginPath(); c.arc(x, y, 0.024, 0, Math.PI * 2); c.stroke(); }
  }
}
export function makeHosp29() {
  const g = makeHosp20(), r = rng(2929);
  // the summer view (Day 20) goes; a winter city goes in its place
  const old = g.children.find((c) => c.isGroup && Math.abs(c.position.z + 18) < 0.01); if (old) old.visible = false;
  const out = new THREE.Group(); out.position.set(1.4, -12, -18); g.add(out);
  put(out, tmesh(G.box(120, 0.2, 60), '#8a8a88', { outline: 0 }), 0, 0, -10);
  const COL = ['#c8b8a0', '#b8a48c', '#a89c94', '#d0c4b0', '#9aa4ac'];
  for (let i = 0; i < 9; i++) bldg(out, r, -24 + i * 6.2, -8 - r() * 14, 5.5, 8, 14 + r() * 26, pick(r, COL), '#4a5664', { ppm: 4, tank: i % 3 === 1 });
  skyline(out, r, 60, 70, 300, 30, 140);
  // a small Christmas tree in a pot, lights, a star
  const tree = new THREE.Group(); tree.position.copy(HZ.TREE); g.add(tree);
  put(tree, tmesh(G.cyl(0.16, 0.13, 0.26, 16), '#a83a2a', { outline: 0.6 }), 0, 0.13, 0);
  for (let i = 0; i < 4; i++) put(tree, tmesh(G.cyl(0.03, 0.42 - i * 0.08, 0.36, 14), ['#2e6a3a', '#357a42', '#2e6a3a', '#3a8448'][i], { outline: 0.7 }), 0, 0.42 + i * 0.22, 0);
  const lights = [];
  for (let i = 0; i < 26; i++) { const a = i * 2.4, y = 0.32 + (i / 26) * 0.85, rr = 0.36 * (1 - (y - 0.3) / 1.0) + 0.04; const l = new THREE.Mesh(G.sphere(0.022, 8, 6), glow(['#ffd860', '#ff7a5a', '#7ad0ff', '#a8ff8a'][i % 4])); l.position.set(Math.cos(a) * rr, y, Math.sin(a) * rr); tree.add(l); lights.push(l); }
  for (let i = 0; i < 10; i++) { const a = i * 1.7 + 0.4, y = 0.36 + (i / 10) * 0.7, rr = 0.36 * (1 - (y - 0.3) / 1.0) + 0.02; put(tree, tmesh(G.sphere(0.035, 10, 8), ['#d8452f', '#e8c040', '#3a6ac8'][i % 3], { outline: 0.3 }), Math.cos(a) * rr, y, Math.sin(a) * rr); }
  put(tree, tmesh(new THREE.OctahedronGeometry(0.07), '#f2c030', { outline: 0.4 }), 0, 1.26, 0);
  // fairy lights along the window head, paper snowflakes on the glass, cards on the sill
  for (let i = 0; i < 18; i++) { const l = new THREE.Mesh(G.sphere(0.018, 8, 6), glow(['#ffd860', '#ff8a6a', '#8ad8ff'][i % 3])); l.position.set(0.6 + i * 0.095, 2.3 - 0.04 * Math.sin(i * 0.9), -2.42); g.add(l); lights.push(l); }
  for (let i = 0; i < 5; i++) { const sf = part(-0.08, -0.08, 0.08, 0.08, 600, (c) => { c.strokeStyle = '#ffffff'; c.lineWidth = 0.008; for (let k = 0; k < 6; k++) { c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(k * Math.PI / 3) * 0.07, Math.sin(k * Math.PI / 3) * 0.07); c.stroke(); } }, { fog: 0 }); sf.position.set(0.85 + i * 0.32, 1.95 - (i % 2) * 0.35, -2.43); g.add(sf); }
  // the wall calendar (redrawn with k crosses), a small TV on an arm, a get-well balloon (plain)
  const cal = part(-0.21, -0.26, 0.21, 0.26, 1400, (c) => drawCal29(c, 0), { fog: 0.1 });
  cal.position.copy(HZ.CAL); cal.rotation.y = Math.PI / 2; g.add(cal);
  put(g, tmesh(G.box(0.05, 0.6, 0.05), '#8f9aa0', { outline: 0.3 }), -2.1, 2.2, -0.6, 0, 0, 0.6);
  put(g, tmesh(rbox(0.5, 0.32, 0.08, 0.02), '#2a2a30', { outline: 0.6 }), -1.85, 2.0, -0.6, 0, 1.2, 0);
  put(g, tmesh(G.sphere(0.16, 16, 12), '#e85a7a', { outline: 0.5 }), 2.2, 1.45, 1.6); put(g, tmesh(G.cyl(0.003, 0.003, 0.5, 4), '#f2f0ea', { outline: 0 }), 2.15, 1.1, 1.6, 0, 0, 0.1);
  // the x-ray light box on the right wall (a leg with pins, plain)
  const xr = part(-0.3, -0.22, 0.3, 0.22, 900, (c) => { c.fillStyle = '#1a2026'; c.fillRect(-0.3, -0.22, 0.6, 0.44); c.strokeStyle = '#c8d8e0'; c.lineWidth = 0.022; c.lineCap = 'round'; c.beginPath(); c.moveTo(-0.22, -0.16); c.lineTo(0.0, -0.02); c.lineTo(0.22, 0.14); c.stroke(); c.lineWidth = 0.008; c.strokeStyle = '#f2f6f8'; c.beginPath(); c.moveTo(-0.1, -0.1); c.lineTo(0.1, 0.05); c.stroke(); for (const t of [-0.12, -0.04, 0.05, 0.12]) { c.beginPath(); c.arc(t, t * 0.7 - 0.01, 0.006, 0, 7); c.stroke(); } }, { fog: 0 });
  xr.position.set(2.54, 1.6, -0.4); xr.rotation.y = -Math.PI / 2; g.add(xr);
  put(g, tmesh(G.box(0.06, 0.5, 0.66), '#dfe4e6', { outline: 0.5 }), 2.57, 1.6, -0.4);
  const U = g.userData;
  g.userData = { ...U, tree, lights, cal, twinkle(tv) { lights.forEach((l, i) => { l.visible = Math.sin(tv * 3 + i * 1.7) > -0.6; }); } };
  return g;
}

// ===================== THE OPERATING ROOM: a table under green drapes, the big lamp, monitors, trays, gowned team =====================
export const OR = { TABLE: V(0, 0.95, 0), LAMP: V(0, 2.35, 0) };
export function makeOR29() {
  const g = new THREE.Group(), O = { outline: 0.7, fog: 0.2 };
  const floor = part(-5, -5, 5, 5, 40, (c) => { c.fillStyle = '#8ab4b0'; c.fillRect(-5, -5, 10, 10); c.strokeStyle = '#78a29e'; c.lineWidth = 0.02; for (let x = -5; x < 5; x += 0.5) { c.beginPath(); c.moveTo(x, -5); c.lineTo(x, 5); c.stroke(); c.beginPath(); c.moveTo(-5, x); c.lineTo(5, x); c.stroke(); } }, { fog: 0.1 });
  floor.rotation.x = -Math.PI / 2; g.add(floor);
  for (const [x, z, ry, w] of [[0, -3.2, 0, 8], [-3.6, 0, Math.PI / 2, 7], [3.6, 0, Math.PI / 2, 7], [0, 3.6, 0, 8]]) put(g, tmesh(G.box(w, 3.2, 0.12), '#a8ccc6', O), x, 1.6, z, 0, ry, 0);
  for (let i = 0; i < 5; i++) put(g, tmesh(G.box(0.9, 0.04, 0.9), '#eef4f2', { outline: 0.3 }), -2 + i, 3.18, -1.2); // ceiling lights
  // the table under green drapes (the patient is all covered)
  put(g, tmesh(G.box(0.6, 0.8, 1.9), '#8a969c', O), 0, 0.45, 0);
  put(g, tmesh(rbox(0.95, 0.22, 2.2, 0.08), '#3a8a6a', O), 0, 0.95, 0);
  put(g, tmesh(G.sphere(0.4, 18, 12), '#3a8a6a', O), 0, 1.07, 0.15, 0, 0, 0, 0.8, 0.3, 1.8);
  put(g, tmesh(G.box(1.1, 0.02, 0.5), '#3a8a6a', O), 0, 1.0, -1.2, 0.0);
  put(g, tmesh(G.box(0.9, 0.6, 0.02), '#3a8a6a', O), 0, 1.25, -0.75); // the screen drape at the head end
  // the big round lamp on its arm
  put(g, tmesh(G.cyl(0.04, 0.04, 0.8, 8), '#c8ccd0', { outline: 0.4 }), 0.6, 2.8, 0, 0, 0, 0.7);
  const lamp = new THREE.Group(); lamp.position.copy(OR.LAMP); g.add(lamp);
  put(lamp, tmesh(G.cyl(0.42, 0.5, 0.16, 28), '#dfe4e6', O), 0, 0, 0);
  const lens = new THREE.Mesh(new THREE.CircleGeometry(0.4, 28), glow('#fff8e8')); lens.rotation.x = Math.PI / 2; lens.position.y = -0.085; lamp.add(lens);
  for (let i = 0; i < 6; i++) { const b = new THREE.Mesh(new THREE.CircleGeometry(0.07, 14), glow('#ffffff')); b.rotation.x = Math.PI / 2; b.position.set(Math.cos(i) * 0.24, -0.09, Math.sin(i) * 0.24); lamp.add(b); }
  const pool = new THREE.Mesh(new THREE.CircleGeometry(0.7, 28), glow('#fff6d8', 0.25, true)); pool.rotation.x = -Math.PI / 2; pool.position.set(0, 1.09, 0.1); g.add(pool);
  // monitors, the anaesthesia cart, trays of instruments, a stand of bags, cables
  const mon = part(-0.3, -0.2, 0.3, 0.2, 800, (c) => { c.fillStyle = '#0e1a1c'; c.fillRect(-0.3, -0.2, 0.6, 0.4); c.lineWidth = 0.006; for (const [y, cl] of [[0.1, '#5ae890'], [0.0, '#4ab0e8'], [-0.1, '#e8e070']]) { c.strokeStyle = cl; c.beginPath(); for (let i = 0; i <= 60; i++) { const x = -0.27 + i * 0.009; const t = (i % 15) / 15; c.lineTo(x, y + (t < 0.1 ? 0.05 * Math.sin(t / 0.1 * Math.PI) : 0.005 * Math.sin(i))); } c.stroke(); } }, { fog: 0 });
  mon.position.set(-1.25, 1.75, -1.05); mon.rotation.y = 0.5; g.add(mon);
  put(g, tmesh(rbox(0.7, 0.5, 0.1, 0.03), '#c8ccd0', O), -1.27, 1.75, -1.1, 0, 0.5, 0);
  put(g, tmesh(rbox(0.7, 1.2, 0.6, 0.05), '#c8ccd0', O), -1.5, 0.6, -1.4);
  put(g, tmesh(G.cyl(0.02, 0.02, 1.2, 8), '#a8acb0', { outline: 0.3 }), -1.25, 1.2, -1.05);
  for (const [x, z] of [[1.05, 0.6], [1.15, -0.5]]) {
    put(g, tmesh(G.cyl(0.02, 0.02, 0.9, 8), '#a8acb0', { outline: 0.3 }), x, 0.45, z);
    put(g, tmesh(G.box(0.6, 0.03, 0.4), '#c8ccd0', O), x, 0.92, z); put(g, tmesh(G.box(0.58, 0.01, 0.38), '#3a7a8a', { outline: 0 }), x, 0.94, z);
    for (let i = 0; i < 6; i++) put(g, tmesh(G.box(0.012, 0.01, 0.18), '#d8dce0', { outline: 0.15 }), x - 0.2 + i * 0.08, 0.955, z);
  }
  put(g, tmesh(G.cyl(0.015, 0.015, 1.9, 8), '#a8acb0', { outline: 0.3 }), -0.9, 0.95, 1.4);
  for (const s of [-1, 1]) put(g, tmesh(rbox(0.12, 0.2, 0.04, 0.02), '#e8f0f2', { outline: 0.3 }), -0.9 + s * 0.08, 1.8, 1.4);
  put(g, tmesh(G.box(1.2, 1.8, 0.4), '#c8ccd0', O), 2.6, 0.9, -2.8); put(g, tmesh(G.box(1.2, 1.8, 0.4), '#c8ccd0', O), -2.6, 0.9, -2.8);
  put(g, tmesh(G.box(1.6, 2.2, 0.06), '#8ab0c0', { outline: 0.5 }), 0, 1.1, 3.52);
  g.userData = { lamp, pool };
  return g;
}

// ===================== THE TRAINING ROOF: a low roof, the training platform on blocks, a whiteboard, coils of rope; the skyline =====================
export const TR = { PLAT: V(0, 0.45, 0), BOARD: V(-3.8, 0, -2.2) };   // board 0.6 m clear of the rig's yellow post (it covered a third of the twist shot)
export function drawBoard29(c) {
  c.fillStyle = '#f6f6f2'; c.fillRect(-0.6, -0.4, 1.2, 0.8);
  c.strokeStyle = '#2a4a8a'; c.lineWidth = 0.012; c.lineCap = 'round';
  // a platform (a long box with rails) and a stick figure lying flat on it, hands on the rail; an arrow down
  c.strokeRect(-0.45, -0.12, 0.8, 0.06); c.beginPath(); c.moveTo(-0.45, -0.06); c.lineTo(-0.45, 0.12); c.lineTo(0.35, 0.12); c.lineTo(0.35, -0.06); c.stroke();
  c.beginPath(); c.arc(-0.33, -0.01, 0.03, 0, 7); c.stroke();
  c.beginPath(); c.moveTo(-0.3, -0.03); c.lineTo(0.12, -0.03); c.lineTo(0.25, -0.04); c.moveTo(-0.2, -0.02); c.lineTo(-0.15, 0.1); c.moveTo(-0.05, -0.02); c.lineTo(0.0, 0.1); c.stroke();
  c.strokeStyle = '#c83a2a'; c.beginPath(); c.moveTo(0.48, 0.2); c.lineTo(0.48, -0.25); c.moveTo(0.43, -0.18); c.lineTo(0.48, -0.25); c.lineTo(0.53, -0.18); c.stroke();
  c.strokeStyle = '#2a8a4a'; c.lineWidth = 0.016; c.beginPath(); c.moveTo(-0.42, 0.26); c.lineTo(-0.36, 0.2); c.lineTo(-0.26, 0.32); c.stroke();
  c.fillStyle = '#2a4a8a'; c.fillRect(-0.2, 0.25, 0.42, 0.015); c.fillRect(-0.2, 0.3, 0.3, 0.015);
}
export function makeRoof29() {
  const g = new THREE.Group(), r = rng(2930), O = { outline: 0.8, fog: 0.4 };
  const deck = part(-14, -14, 14, 14, 14, (c) => { c.fillStyle = '#a8a29a'; c.fillRect(-14, -14, 28, 28); for (let i = 0; i < 900; i++) { c.fillStyle = r() < 0.5 ? '#9a948c' : '#b4aea4'; c.fillRect(-14 + r() * 28, -14 + r() * 28, 0.12, 0.12); } }, { fog: 0.3 });
  deck.rotation.x = -Math.PI / 2; g.add(deck);
  for (const [x, z, w, d] of [[0, -14, 28, 0.35], [0, 14, 28, 0.35], [-14, 0, 0.35, 28], [14, 0, 0.35, 28]]) put(g, tmesh(G.box(w, 1.0, d), '#b8b2a8', O), x, 0.5, z);
  // the training platform on wooden blocks, its rig, coils of rope, a rack of harnesses, cones
  for (const x of [-1.5, 0, 1.5]) put(g, tmesh(G.box(0.4, 0.45, 0.8), '#8a6a48', O), x, 0.225, 0);
  put(g, tmesh(G.box(0.18, 3.2, 0.18), '#d8a028', O), -2.6, 1.6, -1.2); put(g, tmesh(G.box(0.16, 0.16, 1.8), '#d8a028', O), -2.6, 3.2, -0.4);
  for (let i = 0; i < 3; i++) { put(g, tmesh(G.torus(0.35, 0.05), ['#d8452f', '#2a6aa8', '#e8c040'][i], { outline: 0.4 }), 3.0 + i * 0.85, 0.05 + 0.0, 1.6, Math.PI / 2); put(g, tmesh(G.torus(0.25, 0.05), ['#d8452f', '#2a6aa8', '#e8c040'][i], { outline: 0.4 }), 3.0 + i * 0.85, 0.12, 1.6, Math.PI / 2); }
  const rack = new THREE.Group(); rack.position.set(4.2, 0, -2.4); g.add(rack);
  put(rack, tmesh(G.box(2.0, 0.06, 0.06), '#4a4a52', O), 0, 1.7, 0); for (const s of [-1, 1]) put(rack, tmesh(G.box(0.06, 1.7, 0.06), '#4a4a52', O), s, 0.85, 0);
  for (let i = 0; i < 4; i++) { put(rack, tmesh(G.box(0.05, 0.7, 0.03), ['#e8743b', '#e8c040', '#2a6aa8', '#e8743b'][i], { outline: 0.3 }), -0.7 + i * 0.45, 1.3, 0.05); put(rack, tmesh(G.sphere(0.11, 12, 8), '#f2f0ea', { outline: 0.4 }), -0.7 + i * 0.45, 1.85, 0.06); }
  for (const [x, z] of [[-5, 3], [5.5, 3.5], [-6, -4]]) { put(g, tmesh(G.cyl(0.04, 0.18, 0.5, 14), '#e8743b', { outline: 0.5 }), x, 0.25, z); put(g, tmesh(G.cyl(0.11, 0.15, 0.08, 14), '#f2f0ea', { outline: 0 }), x, 0.25, z); }
  // the whiteboard on its easel
  const bd = new THREE.Group(); bd.position.copy(TR.BOARD); bd.rotation.y = 0.5; g.add(bd);
  for (const s of [-1, 1]) put(bd, tmesh(G.box(0.05, 1.9, 0.05), '#5a5e66', O), s * 0.62, 0.95, -0.05, -0.08);
  put(bd, tmesh(G.box(1.3, 0.9, 0.04), '#d8dce0', O), 0, 1.45, 0);
  const face = part(-0.6, -0.4, 0.6, 0.4, 900, drawBoard29, { fog: 0.1 }); face.position.set(0, 1.45, 0.025); bd.add(face);
  // the stair box and a vent
  put(g, tmesh(G.box(4, 3, 3.5), '#b0a898', O), -9, 1.5, -9); put(g, tmesh(G.box(1.2, 2.2, 0.06), '#5a4a3a', { outline: 0.5 }), -9, 1.1, -7.22);
  put(g, tmesh(G.box(3, 1.6, 2), '#8a8e94', O), 8, 0.8, -9);
  // the city all round: neighbours (some with water tanks) and the far skyline
  const COL = ['#c8b8a0', '#b8a48c', '#a89c94', '#d0c4b0', '#9aa4ac', '#c0a890'];
  const grp = new THREE.Group(); grp.position.y = -30; g.add(grp);
  for (let i = 0; i < 22; i++) { const a = (i / 22) * Math.PI * 2 + r() * 0.2, d = 30 + r() * 30; bldg(grp, r, Math.cos(a) * d, Math.sin(a) * d, 12 + r() * 10, 12 + r() * 10, 20 + r() * 50, pick(r, COL), '#4a5664', { tank: r() < 0.5 }); }
  put(grp, tmesh(G.box(1400, 0.1, 1400), '#8a8a88', { outline: 0, fog: 1 }), 0, 0, 0);
  skyline(grp, r, 260, 120, 800, 30, 200);
  for (let i = 0; i < 10; i++) { const c = cloud3d(29300 + i, { outline: 0, fog: 0.4, color: '#eef0f2', puffs: 6 }); const s = 30 + r() * 40; c.scale.set(s * 1.8, s * 0.35, s); const a = r() * Math.PI * 2; c.position.set(Math.cos(a) * 1100, 250 + r() * 200, Math.sin(a) * 1100); g.add(c); }
  g.userData = { board: face };
  return g;
}
