// 3D toon sets for the new Day 4 (Anna Bågenholm, near Narvik, Norway, 20 May 1999: skiing down a gully with two friends
// she falls head first through the ice of a frozen stream and the water pushes her under the ice; her friends hold her
// skis; she finds an air pocket and fights for about 40 minutes, then her circulation stops; the rescue team's shovel
// cannot break the ice; about 80 minutes after the fall a hole is cut and she is pulled out; no pulse, no breath; CPR, a
// helicopter to Tromsø; 13.7 °C; more than a hundred doctors and nurses in shifts; a heart-lung machine warms her blood;
// her heart starts again hours later; she wakes after about ten days, paralysed from the neck down, and recovers; the
// cold protected her brain; today she is a doctor at the same hospital).
// Owner rules: no gore, no blood (the heart-lung machine tubes are pale amber, never red), no logos, no flags, no faces
// in the sky, the survivor is the hero, friends and rescuers shown with respect.
// New here: the gully with the frozen stream (GY), the view from under the ice (UI), the resuscitation room with a
// heart-lung machine (OR4), a rehab gym (RB), the hospital corridor today (CO), the cold-head/brain picture (BR), skis,
// poles, a shovel, an ice saw, a foil blanket.
import * as THREE from 'three';
import { rng } from './draw.js';
import { part } from './layer.js';
import { tmesh, tinst, G as G0, rbox } from './toon.js';
import { put, txt } from './sets_ep3.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const M4 = (x, y, z, sx, sy, sz, ry = 0, rx = 0, rz = 0) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(sx, sy, sz));
const col = (h) => new THREE.Color(h);
const glow = (c, op = 1, add = false) => new THREE.MeshBasicMaterial({ color: c, transparent: op < 1 || add, opacity: op, depthWrite: !(op < 1 || add), blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, fog: false, side: THREE.DoubleSide });
const G = { ...G0, dodeca: (r) => new THREE.DodecahedronGeometry(r), sphere: (r, ws = 32, hs = 24, ...a) => new THREE.SphereGeometry(r, ws, hs, ...a), cyl: (r0, r1, h, s = 24, ...a) => new THREE.CylinderGeometry(r0, r1, h, s, ...a) };
const SNOW = '#eef2f6', ROCK = '#4a4a52';
const sp = (x) => (x > 12 ? x : Math.log1p(Math.exp(x)));
const sstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// a terrain whose grid is fine in the middle (0.2 m at the hole) and coarse far out (mountains)
function gridTerrain(H, S, n, color, p = 2.3, opts = {}) {
  const geo = new THREE.PlaneGeometry(2, 2, n, n); geo.rotateX(-Math.PI / 2);
  const q = geo.attributes.position;
  const m = (u) => Math.sign(u) * S * Math.pow(Math.abs(u), p);
  for (let i = 0; i < q.count; i++) { const x = m(q.getX(i)), z = m(q.getZ(i)); q.setXYZ(i, x, H(x, z), z); }
  geo.computeVertexNormals();
  return tmesh(geo, color, { outline: 0, ...opts });
}
// a far mountain (cone with a ragged snow skin and a dark rock face)
function peak(g, x, y, z, r, h, seed, fog = 0.9, ry = 0) {
  const R = rng(seed), geo = new THREE.ConeGeometry(r, h, 9, 6, false);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const yy = p.getY(i); if (yy < h / 2 - 1) { const k = 0.82 + 0.36 * R(); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * (0.8 + 0.3 * R())); p.setY(i, yy + (R() - 0.5) * h * 0.06); } }
  geo.computeVertexNormals();
  put(g, tmesh(geo, SNOW, { outline: 0.6, fog }), x, y + h / 2, z, 0, ry, 0);
  put(g, tmesh(new THREE.ConeGeometry(r * 0.72, h * 0.7, 3, 1, true, 0.4, 1.4), ROCK, { outline: 0.4, fog, side: THREE.DoubleSide }), x, y + h * 0.36, z, 0, ry + R() * 6, 0, 1.02, 1, 1.02);
}
// a painted view out of a window: sky, snowy mountains, the sea and a small town (Tromsø in late spring)
export function drawView(c, w, h) {
  const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#f4ece0'); gr.addColorStop(0.45, '#a8c8e4'); gr.addColorStop(1, '#5a86bc');
  c.fillStyle = gr; c.fillRect(-w / 2, 0, w, h);
  const R = rng(441);
  for (let k = 0; k < 2; k++) {
    c.fillStyle = k ? '#e8eef4' : '#c4d2e2'; c.beginPath(); c.moveTo(-w / 2, h * 0.28);
    for (let x = -w / 2; x <= w / 2 + 0.01; x += w / 14) c.lineTo(x, h * (0.34 + 0.16 * R() - k * 0.06));
    c.lineTo(w / 2, h * 0.2); c.lineTo(w / 2, 0); c.lineTo(-w / 2, 0); c.closePath(); c.fill();
  }
  c.fillStyle = '#3a6a9a'; c.fillRect(-w / 2, 0, w, h * 0.2);
  for (let i = 0; i < 26; i++) { const x = -w / 2 + R() * w, y = h * (0.06 + R() * 0.1), s = w * (0.012 + R() * 0.02); c.fillStyle = ['#e8dcc8', '#c86a4a', '#f4f0e6', '#d8b870'][i % 4]; c.fillRect(x, y, s, s * 0.8); }
}

// ===================== THE GULLY: the slope comes down along +z to the frozen stream that runs along x at z = sz(x) ===========
// GY.h: ground height; the stream bed lies below GY.ICE and the ice ribbon covers it; HOLE: where she went through the ice;
// HOLE2: where the rescuers cut the second hole (downstream, shown by setHole2(true)).
export const GY = {
  ICE: -0.42,
  sz: (x) => 0.9 * Math.sin(x * 0.045),
  HOLE: V(0, -0.42, 0), HOLE2: V(3.4, -0.42, 0.9 * Math.sin(3.4 * 0.045)),
  h: (x, z) => {
    const d = z - 0.9 * Math.sin(x * 0.045);
    const t = Math.exp(-Math.pow(d / 1.5, 4));
    const base = 0.2 * sp(-d - 2) + 0.08 * sp(d - 2) - 0.12;
    const wall = sstep(-6, -28, d) * Math.pow(Math.max(0, Math.abs(x) - 7) * 0.32, 1.45);
    const far = Math.max(0, Math.hypot(x * 0.8, z) - 150) * 0.28;
    const n = (0.16 * Math.sin(x * 0.31) * Math.cos(z * 0.23) + 0.07 * Math.sin(x * 0.9 + z * 0.7)) * (1 - t) * sstep(2, 6, Math.abs(d) + Math.abs(x) * 0.3);
    return base + wall + far + n - 0.75 * t;
  },
};
export function makeGully() {
  const g = new THREE.Group(), R = rng(404);
  g.add(gridTerrain(GY.h, 520, 300, SNOW, 2.3, { fog: 0.5 }));
  // the ice ribbon along the stream (pale blue, a few darker cracks and snow drifts on it)
  const L = 300, n = 900, geo = new THREE.PlaneGeometry(L, 2.9, n, 2); geo.rotateX(-Math.PI / 2);
  const q = geo.attributes.position; for (let i = 0; i < q.count; i++) { const x = q.getX(i); q.setZ(i, q.getZ(i) + GY.sz(x)); q.setY(i, GY.ICE); }
  geo.computeVertexNormals(); g.add(tmesh(geo, '#cfe2ee', { outline: 0, fog: 0.5 }));
  const cr = []; for (let i = 0; i < 90; i++) { const x = (R() - 0.5) * 120; if (Math.abs(x) < 1.2) continue; cr.push(M4(x, GY.ICE + 0.004, GY.sz(x) + (R() - 0.5) * 1.6, 0.6 + R() * 1.6, 0.004, 0.025, R() * 3)); }
  g.add(tinst(G.box(1, 1, 1), '#8fb4cc', cr, null, { outline: 0 }));
  const dr = []; for (let i = 0; i < 70; i++) { const x = (R() - 0.5) * 140; if (Math.hypot(x, 0) < 2.2 || Math.abs(x - GY.HOLE2.x) < 1.6) continue; dr.push(M4(x, GY.ICE, GY.sz(x) + (R() - 0.5) * 1.8, 0.4 + R() * 1.2, 0.05 + R() * 0.05, 0.3 + R() * 0.5, R() * 3)); }
  g.add(tinst(G.sphere(1, 12, 8), '#f4f7fa', dr, null, { outline: 0.25 }));
  // the hole she fell through: dark moving water, a jagged rim of broken ice, floating shards
  const hole = new THREE.Group(); hole.position.copy(GY.HOLE); g.add(hole);
  const water = put(hole, tmesh(new THREE.CircleGeometry(0.62, 28), '#1c3646', { outline: 0 }), 0, 0.012, 0, -Math.PI / 2, 0, 0, 1, 0.8, 1);
  const rim = []; for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283, r = 0.64 + R() * 0.08; rim.push(M4(Math.cos(a) * r, 0.02, Math.sin(a) * r * 0.82, 0.1 + R() * 0.12, 0.04, 0.06 + R() * 0.08, -a, (R() - 0.5) * 0.6, (R() - 0.5) * 0.6)); }
  hole.add(tinst(G.box(1, 1, 1), '#e4f0f6', rim, null, { outline: 0.35 }));
  const shards = []; for (let i = 0; i < 6; i++) { const s = new THREE.Group(); put(s, tmesh(G.box(0.14 + R() * 0.08, 0.03, 0.1), '#e8f4fa', { outline: 0.3 }), 0, 0, 0); s.userData.a = R() * 6.28; s.userData.r = 0.15 + R() * 0.35; hole.add(s); shards.push(s); }
  // the rescuers' hole (a square cut, the cut blocks beside it)
  const hole2 = new THREE.Group(); hole2.position.copy(GY.HOLE2); g.add(hole2); hole2.visible = false;
  put(hole2, tmesh(G.box(1.1, 0.02, 0.9), '#1c3646', { outline: 0.4 }), 0, 0.012, 0);
  for (const [x, z, ry] of [[0.95, 0.75, 0.3], [-0.9, 0.8, -0.2], [0.2, 1.0, 1.2]]) put(hole2, tmesh(rbox(0.5, 0.18, 0.4, 0.03), '#d8eaf4', { outline: 0.5 }), x, 0.12, z, 0.1, ry, 0.08);
  // rocks on the banks and the slopes (with snow caps), mountain birches (bare in May), a few pines
  const rk = [], cap = []; for (let i = 0; i < 260; i++) { const x = (R() - 0.5) * 160, z = -70 + R() * 90; const d = z - GY.sz(x); if (Math.abs(d) < 1.6 || (Math.abs(x) < 6 && d < 2 && d > -60) || Math.hypot(x, d) < 5) continue; const s = 0.2 + R() * (Math.abs(d) < 4 ? 0.4 : 1.1); const y = GY.h(x, z); rk.push(M4(x, y + s * 0.2, z, s * 1.3, s * 0.8, s, R() * 3)); cap.push(M4(x, y + s * 0.62, z, s * 1.05, s * 0.3, s * 0.85, R() * 3)); }
  g.add(tinst(G.dodeca(1), ROCK, rk, null, { outline: 0.6, fog: 0.5 })); g.add(tinst(G.sphere(1, 10, 6), '#f6f8fa', cap, null, { outline: 0.3, fog: 0.5 }));
  const tr = [], cr2 = [], tcol = []; for (let i = 0; i < 220; i++) { const x = (R() - 0.5) * 220, z = -110 + R() * 150; const d = z - GY.sz(x); if (Math.abs(d) < 3.5 || (Math.abs(x) < 9 && d < 3 && d > -70)) continue; const y = GY.h(x, z), s = 0.8 + R() * 0.9; tr.push(M4(x, y + 1.6 * s, z, s, 3.2 * s, s, 0, (R() - 0.5) * 0.2, (R() - 0.5) * 0.2)); cr2.push(M4(x, y + 3.6 * s, z, 1.3 * s, 1.5 * s, 1.3 * s, R() * 3)); tcol.push(col(['#6a5048', '#5a4644', '#7a5a4c'][i % 3])); }
  g.add(tinst(G.cyl(0.07, 0.11, 1, 6), '#ebe6dc', tr, null, { outline: 0.6, fog: 0.5 }));
  g.add(tinst(G.dodeca(1), '#ffffff', cr2, tcol, { outline: 0.7, fog: 0.5 }));
  const pn = [], pnc = []; for (let i = 0; i < 70; i++) { const a = R() * 6.28, r = 40 + R() * 120, x = Math.cos(a) * r, z = Math.sin(a) * r - 20; if (Math.abs(x) < 12 && z < 10) continue; const s = 2 + R() * 1.5; pn.push(M4(x, GY.h(x, z) + 2.6 * s, z, 1.4 * s, 3.8 * s, 1.4 * s, R() * 3)); pnc.push(col(['#24463a', '#2c5040'][i % 2])); }
  g.add(tinst(G.cyl(0, 1, 1, 8), '#ffffff', pn, pnc, { outline: 0.8, fog: 0.5 }));
  // the mountains all round (Narvik: steep white peaks)
  for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283 + R() * 0.2, r = 300 + R() * 160; peak(g, Math.cos(a) * r, -10, Math.sin(a) * r, 120 + R() * 80, 180 + R() * 160, 410 + i, 0.75, R() * 6); }
  g.userData = {
    hole, water, shards, hole2,
    // the water in the hole moves (churning k 0..1); the shards bob
    churn(tv, k = 1) { water.scale.set(1 + 0.03 * Math.sin(tv * 5) * k, 0.8, 1); shards.forEach((s, i) => { const a = s.userData.a + tv * 0.4 * k * (i % 2 ? 1 : -1); s.position.set(Math.cos(a) * s.userData.r, 0.025 + 0.012 * Math.sin(tv * 3 + i) * k, Math.sin(a) * s.userData.r * 0.75); s.rotation.y = a; }); },
    setHole2(v) { hole2.visible = v; },
  };
  return g;
}

// ===================== UNDER THE ICE: the ice ceiling at y = 0 seen from below, the stream bed, the air pocket =========================
// UI.HOLE: the bright hole she came in through (x, z); UI.POCKET: the air pocket under the ice (her face goes there)
export const UI = { HOLE: V(-2.4, 0, 0.2), POCKET: V(0, 0, 0), BED: -1.7 };
export function makeUnderIce() {
  const g = new THREE.Group(), R = rng(405);
  // the ice ceiling: bright diffuse blue, darker where snow lies on top, white cracks
  const ice = part(-30, -30, 30, 30, 22, (c) => {
    c.fillStyle = '#86c2dc'; c.fillRect(-30, -30, 60, 60);
    for (let i = 0; i < 140; i++) { c.fillStyle = i % 3 ? 'rgba(70,130,170,0.25)' : 'rgba(200,236,250,0.35)'; c.beginPath(); c.ellipse((R() - 0.5) * 60, (R() - 0.5) * 60, 1 + R() * 4, 0.6 + R() * 2.5, R() * 3, 0, 6.3); c.fill(); }
    c.strokeStyle = 'rgba(236,250,255,0.85)'; c.lineWidth = 0.035;
    for (let i = 0; i < 70; i++) { let x = (R() - 0.5) * 56, y = (R() - 0.5) * 56; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (R() - 0.5) * 2.4; y += (R() - 0.5) * 2.4; c.lineTo(x, y); } c.stroke(); }
  }, { fog: 0.6 });
  ice.rotation.x = Math.PI / 2; g.add(ice);
  // ice thickness lumps hanging down a little, the bright hole, the air pocket (a silver dome)
  const lumps = []; for (let i = 0; i < 160; i++) { const x = (R() - 0.5) * 40, z = (R() - 0.5) * 30; if (Math.hypot(x - UI.POCKET.x, z - UI.POCKET.z) < 1.2 || Math.hypot(x - UI.HOLE.x, z - UI.HOLE.z) < 1) continue; lumps.push(M4(x, -0.02, z, 0.3 + R() * 0.9, 0.05 + R() * 0.07, 0.3 + R() * 0.7, R() * 3)); }
  g.add(tinst(G.sphere(1, 12, 8), '#a8d8ec', lumps, null, { outline: 0.25, fog: 0.6 }));
  const holeL = new THREE.Mesh(new THREE.CircleGeometry(0.62, 28), glow('#f2fbff')); holeL.rotation.x = Math.PI / 2; holeL.position.set(UI.HOLE.x, -0.01, UI.HOLE.z); holeL.scale.set(1, 0.8, 1); g.add(holeL);
  const pocket = new THREE.Group(); pocket.position.copy(UI.POCKET); g.add(pocket);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.5, 28, 14, 0, 6.283, Math.PI / 2, Math.PI / 2), glow('#d8f0fa', 0.92)); dome.scale.set(1.25, 0.22, 0.9); dome.position.y = 0.005; pocket.add(dome);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.025, 8, 40), glow('#ffffff', 0.9)); ring.rotation.x = Math.PI / 2; ring.scale.set(1.25, 0.9, 1); ring.position.y = -0.005; pocket.add(ring);
  // light shafts from the hole and through thin ice
  const shafts = [];
  for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.5 + R() * 0.6, 3.2), glow('#c8ecff', 0.1, true)); const x = i < 2 ? UI.HOLE.x + (R() - 0.5) * 0.4 : (R() - 0.5) * 9, z = i < 2 ? UI.HOLE.z : (R() - 0.5) * 6; m.position.set(x + 0.4, -1.5, z); m.rotation.set(0, R() * 3, 0.25); g.add(m); shafts.push(m); }
  // the stream bed: stones and gravel, weed
  const bedH = (x, z) => UI.BED + 0.12 * Math.sin(x * 0.7) * Math.cos(z * 0.9) - Math.max(0, Math.abs(z) - 3) * 0.1;
  const bgeo = new THREE.PlaneGeometry(60, 40, 120, 80); bgeo.rotateX(-Math.PI / 2); const bq = bgeo.attributes.position; for (let i = 0; i < bq.count; i++) bq.setY(i, bedH(bq.getX(i), bq.getZ(i))); bgeo.computeVertexNormals();
  g.add(tmesh(bgeo, '#5a6a5a', { outline: 0, fog: 1 }));
  const st = [], stc = []; for (let i = 0; i < 420; i++) { const x = (R() - 0.5) * 40, z = (R() - 0.5) * 22, s = 0.06 + R() * 0.3; st.push(M4(x, bedH(x, z) + s * 0.3, z, s * 1.3, s * 0.7, s, R() * 3)); stc.push(col(['#6a6a62', '#4e5458', '#7a6e5e', '#5a5a50'][i % 4])); }
  g.add(tinst(G.dodeca(1), '#ffffff', st, stc, { outline: 0.4, fog: 1 }));
  const wd = []; for (let i = 0; i < 80; i++) { const x = (R() - 0.5) * 30, z = (R() - 0.5) * 18; wd.push(M4(x, bedH(x, z) + 0.25, z, 0.03, 0.5 + R() * 0.4, 0.03, R() * 3, 0, 0.6)); }
  g.add(tinst(G.cyl(0.5, 1, 1, 5), '#3e6a4a', wd, null, { outline: 0.3, fog: 1 }));
  // bubbles (rise, then run along under the ice with the current) and drifting specks
  const NB = 90, bub = new THREE.InstancedMesh(G.sphere(1, 10, 8), glow('#eaf8ff', 0.85), NB); bub.frustumCulled = false; g.add(bub);
  const NS = 260, spk = new THREE.InstancedMesh(G.sphere(1, 6, 4), glow('#cfe6f0', 0.5), NS); spk.frustumCulled = false; g.add(spk);
  const BP = Array.from({ length: NB }, () => [R(), R(), R(), 0.012 + R() * 0.03]);
  const SP = Array.from({ length: NS }, () => [R(), R(), R(), 0.006 + R() * 0.01]);
  const m4 = new THREE.Matrix4(), qq = new THREE.Quaternion();
  g.userData = { noGround: true, // under water: geo_check skips the ground tests

    pocket, dome, shafts,
    // src: where her bubbles come from (null = none); k: how many
    update(tv, src = null, k = 1) {
      for (let i = 0; i < NB; i++) {
        const [a, b, c, s] = BP[i]; let p;
        if (src && i < NB * k) { const ph = (tv * (0.5 + a) + b) % 1; p = V(src.x + (c - 0.5) * 0.25 + ph * 0.9, Math.min(-0.03, src.y + ph * 0.8), src.z + (a - 0.5) * 0.25); }
        else { const ph = (tv * 0.12 + a) % 1; p = V(-12 + ph * 24, -0.04 - b * 0.03, (c - 0.5) * 8); }
        m4.compose(p, qq, V(s, s * 0.8, s)); bub.setMatrixAt(i, m4);
      }
      bub.instanceMatrix.needsUpdate = true;
      for (let i = 0; i < NS; i++) { const [a, b, c, s] = SP[i]; const ph = (tv * 0.05 + a) % 1; m4.compose(V(-10 + ph * 20, UI.BED + 0.2 + b * 1.4, (c - 0.5) * 7), qq, V(s, s, s)); spk.setMatrixAt(i, m4); }
      spk.instanceMatrix.needsUpdate = true;
      shafts.forEach((m, i) => { m.material.opacity = 0.07 + 0.04 * Math.sin(tv * 1.3 + i); });
    },
  };
  return g;
}

// ===================== SKIS, POLES, SHOVEL, ICE SAW, FOIL BLANKET =====================================================
export function makeSki(c = '#d8452f') {
  const g = new THREE.Group();
  put(g, tmesh(rbox(0.085, 0.025, 1.65, 0.01), c, { outline: 0.4 }), 0, 0.012, 0);
  put(g, tmesh(rbox(0.085, 0.02, 0.18, 0.01), c, { outline: 0.4 }), 0, 0.05, 0.88, -0.5, 0, 0);
  put(g, tmesh(rbox(0.06, 0.06, 0.22, 0.02), '#2a2a30', { outline: 0.4 }), 0, 0.045, -0.02); // binding
  return g; // origin: under the boot; tip toward +z
}
export function makePole() {
  const g = new THREE.Group();
  put(g, tmesh(G.cyl(0.011, 0.011, 1.2, 8), '#c8ccd0', { outline: 0.3 }), 0, -0.6, 0);
  put(g, tmesh(G.cyl(0.02, 0.02, 0.14, 8), '#2a2a30', { outline: 0.3 }), 0, -0.02, 0);
  put(g, tmesh(G.torus(0.045, 0.008), '#2a2a30', { outline: 0.2 }), 0, -1.08, 0, Math.PI / 2, 0, 0);
  return g; // origin at the grip; the shaft hangs down -y
}
export function makeShovel() {
  const g = new THREE.Group();
  put(g, tmesh(G.cyl(0.018, 0.018, 0.95, 8), '#3a3a40', { outline: 0.4 }), 0, 0, 0);
  put(g, tmesh(rbox(0.14, 0.04, 0.05, 0.015), '#2a2a30', { outline: 0.4 }), 0, 0.49, 0);
  put(g, tmesh(rbox(0.24, 0.3, 0.03, 0.02), '#e8743b', { outline: 0.5 }), 0, -0.6, 0.02, 0.25, 0, 0);
  return g; // origin: middle of the shaft; grip at +y 0.49, blade at -y
}
export function makeSaw() {
  const g = new THREE.Group();
  put(g, tmesh(rbox(0.1, 0.12, 0.04, 0.02), '#4a3428', { outline: 0.4 }), 0, 0, 0);
  put(g, tmesh(G.box(0.012, 0.09, 0.9), '#c8ccd0', { outline: 0.4 }), 0, -0.02, 0.5);
  return g; // origin at the handle; blade toward +z
}
export function makeFoil() {
  const geo = new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2);
  const g = new THREE.Group(); put(g, tmesh(geo, '#e8b838', { outline: 0.6, spec: 0.6 }), 0, 0, 0, 0, 0, 0, 0.32, 0.18, 0.95);
  return g; // a gold rescue blanket over a lying body (centre on the body, long axis along z)
}

// ===================== THE RESUSCITATION / OPERATING ROOM with the heart-lung machine ==================================
// OR4.TABLE: the table centre (top at y = TOP), the head toward -z; HLM: the heart-lung machine; MON: the main monitor
export const OR4 = { TABLE: V(0, 0, 0), TOP: 0.92, HLM: V(1.65, 0, 0.25), MON: V(-1.0, 1.75, -0.95) };
export function drawMon(c, ph, beat) {
  c.fillStyle = '#0c1518'; c.fillRect(-0.3, -0.2, 0.6, 0.4);
  c.strokeStyle = '#18322c'; c.lineWidth = 0.002; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(-0.29, -0.18 + i * 0.045); c.lineTo(0.29, -0.18 + i * 0.045); c.stroke(); }
  c.strokeStyle = beat > 0 ? '#5ae890' : '#e8e070'; c.lineWidth = 0.008; c.beginPath();
  for (let i = 0; i <= 160; i++) { const x = -0.28 + i * 0.4 / 160; const t = ((i / 160) * 2.6 + ph) % 1; const b = t < 0.07 ? Math.sin(t / 0.07 * Math.PI) * (t < 0.035 ? 1 : -0.45) : 0; const y = 0.06 + beat * b * 0.1 + (beat > 0 && t > 0.3 && t < 0.4 ? 0.015 * Math.sin((t - 0.3) / 0.1 * Math.PI) : 0); if (i) c.lineTo(x, y); else c.moveTo(x, y); }
  c.stroke();
  // the heart symbol and a pulse bar (no numbers: the voice gives them)
  c.fillStyle = beat > 0 ? '#5ae890' : '#4a5a52'; c.beginPath(); const hx = 0.21, hy = 0.07, s = 0.03 * (1 + 0.15 * beat * Math.max(0, Math.sin(ph * 6.28 * 2.6))); c.moveTo(hx, hy - s); c.bezierCurveTo(hx + s * 1.6, hy + s * 0.4, hx + s * 0.5, hy + s * 1.4, hx, hy + s * 0.6); c.bezierCurveTo(hx - s * 0.5, hy + s * 1.4, hx - s * 1.6, hy + s * 0.4, hx, hy - s); c.fill();
  c.strokeStyle = '#4ab0e8'; c.lineWidth = 0.005; c.beginPath(); for (let i = 0; i <= 80; i++) { const x = -0.28 + i * 0.4 / 80; const y = -0.09 + (beat > 0 ? 0.02 * Math.sin(i * 0.25 + ph * 6) : 0); if (i) c.lineTo(x, y); else c.moveTo(x, y); } c.stroke();
}
// the heart-lung machine screen: a thermometer bar warming from blue to warm (k 0..1) and the core temperature
export function drawTemp(c, k, label) {
  c.fillStyle = '#0e1a20'; c.fillRect(-0.22, -0.16, 0.44, 0.32);
  const bx = -0.15, by = -0.12, bh = 0.24;
  c.fillStyle = '#1e2e36'; c.fillRect(bx - 0.025, by, 0.05, bh);
  const cl = `rgb(${Math.round(90 + 150 * k)},${Math.round(170 + 20 * k)},${Math.round(240 - 150 * k)})`;
  c.fillStyle = cl; c.fillRect(bx - 0.022, by, 0.044, bh * (0.12 + 0.8 * k)); c.beginPath(); c.arc(bx, by, 0.035, 0, 6.3); c.fill();
  txt(c, label, 0.06, 0.04, 0.085, cl, '900 100px Poppins');
  txt(c, '°C', 0.06, -0.06, 0.05, '#8ab0c0', '800 100px Poppins');
}
export function makeOR4() {
  const g = new THREE.Group(), R = rng(406), O = { outline: 0.7, fog: 0.2 };
  const floor = part(-5, -5, 5, 5, 40, (c) => { c.fillStyle = '#9cc0bc'; c.fillRect(-5, -5, 10, 10); c.strokeStyle = '#88aea9'; c.lineWidth = 0.02; for (let x = -5; x < 5; x += 0.5) { c.beginPath(); c.moveTo(x, -5); c.lineTo(x, 5); c.stroke(); c.beginPath(); c.moveTo(-5, x); c.lineTo(5, x); c.stroke(); } }, { fog: 0.1 });
  floor.rotation.x = -Math.PI / 2; g.add(floor);
  for (const [x, z, ry, w] of [[0, -3.2, 0, 8], [-3.6, 0, Math.PI / 2, 7], [3.6, 0, Math.PI / 2, 7], [0, 3.6, 0, 8]]) put(g, tmesh(G.box(w, 3.2, 0.12), '#c4dcd8', O), x, 1.6, z, 0, ry, 0);
  put(g, tmesh(G.box(8, 0.9, 0.04), '#a8c8c2', { outline: 0 }), 0, 0.45, -3.13);
  for (let i = 0; i < 5; i++) put(g, new THREE.Mesh(G.box(0.9, 0.04, 0.9), glow('#f4faf8')), -2 + i, 3.18, -1.2);
  for (let i = 0; i < 5; i++) put(g, new THREE.Mesh(G.box(0.9, 0.04, 0.9), glow('#f4faf8')), -2 + i, 3.18, 1.6);
  // the table with a white sheet
  const T = OR4.TABLE;
  put(g, tmesh(G.box(0.5, 0.75, 1.5), '#8a969c', O), T.x, 0.38, T.z);
  put(g, tmesh(rbox(0.8, 0.12, 2.1, 0.04), '#5a6670', O), T.x, 0.8, T.z);
  put(g, tmesh(rbox(0.78, 0.07, 2.05, 0.03), '#f2f4f4', O), T.x, OR4.TOP - 0.035, T.z);
  put(g, tmesh(rbox(0.45, 0.08, 0.3, 0.04), '#f4f6f8', O), T.x, OR4.TOP + 0.02, T.z - 0.85);
  const sheet = put(g, tmesh(rbox(0.86, 0.1, 1.3, 0.05), '#9cc4cc', O), T.x, OR4.TOP + 0.12, T.z + 0.32);
  // the big lamp on its arm
  put(g, tmesh(G.cyl(0.04, 0.04, 0.9, 8), '#c8ccd0', { outline: 0.4 }), 0.55, 2.85, -0.2, 0, 0, 0.8);
  const lamp = new THREE.Group(); lamp.position.set(0.1, 2.4, -0.1); g.add(lamp);
  put(lamp, tmesh(G.cyl(0.42, 0.5, 0.16, 28), '#dfe4e6', O), 0, 0, 0);
  const lens = new THREE.Mesh(new THREE.CircleGeometry(0.4, 28), glow('#fff8e8')); lens.rotation.x = Math.PI / 2; lens.position.y = -0.085; lamp.add(lens);
  // the monitor on a boom
  put(g, tmesh(G.cyl(0.025, 0.025, 1.3, 8), '#a8acb0', { outline: 0.3 }), OR4.MON.x, 2.5, OR4.MON.z - 0.05);
  const mon = new THREE.Group(); mon.position.copy(OR4.MON); mon.rotation.y = 0.55; g.add(mon);
  put(mon, tmesh(rbox(0.68, 0.48, 0.1, 0.03), '#d8dcd8', O), 0, 0, -0.06);
  const screen = part(-0.3, -0.2, 0.3, 0.2, 1000, (c) => drawMon(c, 0, 0), { fog: 0 }); screen.position.z = 0.002; mon.add(screen);
  // the heart-lung machine: a cart with four roller pumps, the warming unit, a screen and pale amber tubes to the table
  const H = new THREE.Group(); H.position.copy(OR4.HLM); H.rotation.y = -Math.PI / 2 + 0.25; g.add(H);
  put(H, tmesh(rbox(1.0, 0.85, 0.62, 0.05), '#e4e8ea', O), 0, 0.5, 0);
  for (const [x, z] of [[-0.42, -0.25], [0.42, -0.25], [-0.42, 0.25], [0.42, 0.25]]) put(H, tmesh(G.cyl(0.05, 0.05, 0.05, 12), '#2a2a30', { outline: 0.3 }), x, 0.04, z, Math.PI / 2, 0, 0);
  put(H, tmesh(rbox(1.02, 0.05, 0.64, 0.02), '#7aa8b8', { outline: 0.3 }), 0, 0.94, 0);
  const rotors = [];
  for (let i = 0; i < 4; i++) {
    const x = -0.36 + i * 0.24; put(H, tmesh(G.cyl(0.1, 0.1, 0.08, 24), '#c8ccd0', { outline: 0.5 }), x, 1.0, 0.05);
    put(H, tmesh(G.cyl(0.085, 0.085, 0.085, 24), '#3a4a54', { outline: 0 }), x, 1.003, 0.05);
    const r = new THREE.Group(); r.position.set(x, 1.05, 0.05); H.add(r); put(r, tmesh(rbox(0.16, 0.025, 0.035, 0.01), '#f2c030', { outline: 0.3 }), 0, 0, 0); rotors.push(r);
  }
  put(H, tmesh(G.cyl(0.015, 0.015, 0.6, 8), '#a8acb0', { outline: 0.3 }), 0.42, 1.25, -0.22);
  const scr = new THREE.Group(); scr.position.set(0.0, 1.32, -0.28); H.add(scr);
  put(scr, tmesh(rbox(0.5, 0.38, 0.06, 0.02), '#d8dcd8', O), 0, 0, -0.03);
  const temp = part(-0.22, -0.16, 0.22, 0.16, 1200, (c) => drawTemp(c, 0, '13.7'), { fog: 0 }); temp.position.z = 0.002; scr.add(temp);
  // the oxygenator (a clear drum) and the tubes
  put(H, tmesh(G.cyl(0.08, 0.08, 0.3, 16), '#d4ecf4', { outline: 0.5 }), -0.5, 1.2, 0.2);
  g.updateMatrixWorld(true);
  const tubeMat = (c) => tmesh(new THREE.TubeGeometry(c, 40, 0.016, 8, false), '#e8c890', { outline: 0.35 });
  const P = (x, y, z) => H.localToWorld(V(x, y, z));
  for (const [a, b, s] of [[[-0.36, 1.05, 0.12], [-0.1, OR4.TOP + 0.08, 0.55], 1], [[-0.12, 1.05, 0.12], [-0.14, OR4.TOP + 0.08, 0.4], -1], [[-0.5, 1.35, 0.2], [-0.12, OR4.TOP + 0.1, 0.62], 1]]) {
    const A = P(...a), B = V(T.x + 0.38 * Math.sign(OR4.HLM.x) + b[0] * 0, b[1], T.z + b[2]);
    const mid = lv2(A, B, 0.5).add(V(0, -0.25 + 0.08 * s, 0.1 * s));
    g.add(tubeMat(new THREE.CatmullRomCurve3([A, lv2(A, mid, 0.5).add(V(0, 0.05, 0)), mid, lv2(mid, B, 0.6).add(V(0, 0.08, 0)), B])));
  }
  // IV stand, trays, cabinets, a door with a round window, a wall clock (plain)
  put(g, tmesh(G.cyl(0.015, 0.015, 1.9, 8), '#a8acb0', { outline: 0.3 }), -0.85, 0.95, 1.2);
  for (const s of [-1, 1]) put(g, tmesh(rbox(0.12, 0.2, 0.04, 0.02), '#e8f0f2', { outline: 0.3 }), -0.85 + s * 0.08, 1.8, 1.2);
  for (const [x, z] of [[-1.25, 0.9], [1.4, -1.2]]) { put(g, tmesh(G.cyl(0.02, 0.02, 0.9, 8), '#a8acb0', { outline: 0.3 }), x, 0.45, z); put(g, tmesh(G.box(0.6, 0.03, 0.4), '#c8ccd0', O), x, 0.92, z); put(g, tmesh(G.box(0.58, 0.01, 0.38), '#3a7a8a', { outline: 0 }), x, 0.94, z); }
  put(g, tmesh(G.box(1.2, 1.8, 0.4), '#c8ccd0', O), 2.6, 0.9, -2.8); put(g, tmesh(G.box(1.2, 1.8, 0.4), '#c8ccd0', O), -2.6, 0.9, -2.8);
  put(g, tmesh(rbox(0.8, 1.2, 0.55, 0.04), '#b8c4c8', O), -1.7, 0.6, -1.6);
  put(g, tmesh(G.box(1.4, 2.2, 0.06), '#7aa8b8', { outline: 0.5 }), -1.8, 1.1, 3.52);
  put(g, new THREE.Mesh(G.cyl(0.18, 0.18, 0.02, 20), glow('#dff0f4')), -1.8, 1.6, 3.48, Math.PI / 2, 0, 0);
  const clock = part(-0.2, -0.2, 0.2, 0.2, 600, (c) => { c.fillStyle = '#f4f2ec'; c.beginPath(); c.arc(0, 0, 0.19, 0, 6.3); c.fill(); c.strokeStyle = '#2a2a30'; c.lineWidth = 0.015; c.stroke(); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; c.beginPath(); c.moveTo(Math.cos(a) * 0.15, Math.sin(a) * 0.15); c.lineTo(Math.cos(a) * 0.17, Math.sin(a) * 0.17); c.stroke(); } }, { fog: 0.1 });
  clock.position.set(0.8, 2.4, -3.13); g.add(clock);
  const hands = new THREE.Group(); hands.position.set(0.8, 2.4, -3.12); g.add(hands);
  const hh = put(hands, tmesh(G.box(0.012, 0.09, 0.005), '#2a2a30', { outline: 0 }), 0, 0.04, 0); const mh = new THREE.Group(); hands.add(mh); put(mh, tmesh(G.box(0.008, 0.14, 0.005), '#2a2a30', { outline: 0 }), 0, 0.065, 0.002);
  g.userData = {
    screen, temp, rotors, sheet, lamp, hlm: H,
    monitor(tv, beat) { const k = `${Math.floor(tv * 12)}_${beat.toFixed(2)}`; if (screen.userData.k !== k) { screen.userData.k = k; screen.userData.redraw((c) => drawMon(c, tv * 0.9, beat)); } },
    warm(k, label) { const kk = `${k.toFixed(3)}_${label}`; if (temp.userData.k !== kk) { temp.userData.k = kk; temp.userData.redraw((c) => drawTemp(c, k, label)); } },
    pump(tv, on = 1) { rotors.forEach((r, i) => { r.rotation.y = tv * 5 * on + i; }); },
    clockAt(h) { hands.rotation.z = -h * 6.283; mh.rotation.z = -h * 12 * 6.283 + h * 6.283; },
  };
  return g;
}
const lv2 = (a, b, s) => a.clone().lerp(b, s);

// ===================== THE REHAB GYM: parallel bars along z at x = 0, a treatment table with a soft ball, a big window ==========
export const RB = { BARS: V(0, 0, 0), BAR_H: 0.92, BAR_W: 0.34, LEN: 3.2, TABLE: V(-1.9, 0, -1.2), TABLE_Y: 0.74, STOOL: V(-1.9, 0, -0.55), STOOL_Y: 0.5 };
export function makeRehab() {
  const g = new THREE.Group(), O = { outline: 0.6, fog: 0.15 };
  const floor = part(-5, -5, 5, 5, 40, (c) => { c.fillStyle = '#d8b88a'; c.fillRect(-5, -5, 10, 10); c.strokeStyle = '#c4a476'; c.lineWidth = 0.01; for (let y = -5; y < 5; y += 0.18) { c.beginPath(); c.moveTo(-5, y); c.lineTo(5, y); c.stroke(); } }, { fog: 0.1 });
  floor.rotation.x = -Math.PI / 2; g.add(floor);
  put(g, tmesh(G.box(0.1, 3, 9), '#e8ece6', O), -3.2, 1.5, 0); put(g, tmesh(G.box(9, 3, 0.1), '#e8ece6', O), 0, 1.5, 3.6);
  // the window wall (right) with the painted view
  put(g, tmesh(G.box(0.1, 0.8, 9), '#e8ece6', O), 3.2, 0.4, 0); put(g, tmesh(G.box(0.1, 0.5, 9), '#e8ece6', O), 3.2, 2.75, 0);
  for (let i = 0; i < 5; i++) put(g, tmesh(G.box(0.12, 1.7, 0.08), '#f4f2ec', { outline: 0.3 }), 3.2, 1.65, -4 + i * 2);
  const view = part(-6, 0, 6, 5, 90, (c) => drawView(c, 12, 5), { fog: 0 }); view.position.set(6, -0.6, 0); view.rotation.y = -Math.PI / 2; g.add(view);
  put(g, tmesh(G.box(9, 3, 0.1), '#e8ece6', O), 0, 1.5, -4.4);
  put(g, tmesh(G.box(6, 0.12, 0.03), '#7aa8b8', { outline: 0 }), -0.5, 1.0, -4.34);
  // parallel bars
  const B = RB.BARS;
  for (const s of [-1, 1]) {
    put(g, tmesh(G.cyl(0.022, 0.022, RB.LEN, 12), '#c8ccd0', { outline: 0.4 }), B.x + s * RB.BAR_W, RB.BAR_H, B.z, Math.PI / 2, 0, 0);
    for (const z of [-RB.LEN / 2 + 0.1, 0, RB.LEN / 2 - 0.1]) put(g, tmesh(G.cyl(0.025, 0.03, RB.BAR_H, 10), '#8a9096', { outline: 0.3 }), B.x + s * RB.BAR_W, RB.BAR_H / 2, B.z + z);
  }
  put(g, tmesh(G.box(0.9, 0.03, RB.LEN + 0.4), '#5a8ab0', { outline: 0.3 }), B.x, 0.015, B.z);
  // treatment table, a stool, the soft ball, wall bars, an exercise mat, a big ball
  put(g, tmesh(rbox(1.1, 0.1, 0.6, 0.03), '#5a8a9a', O), RB.TABLE.x, RB.TABLE_Y - 0.05, RB.TABLE.z);
  for (const [x, z] of [[-0.45, -0.22], [0.45, -0.22], [-0.45, 0.22], [0.45, 0.22]]) put(g, tmesh(G.box(0.05, RB.TABLE_Y - 0.1, 0.05), '#8a9096', { outline: 0.3 }), RB.TABLE.x + x, (RB.TABLE_Y - 0.1) / 2, RB.TABLE.z + z);
  put(g, tmesh(G.cyl(0.2, 0.2, 0.06, 16), '#4a5a6a', O), RB.STOOL.x, RB.STOOL_Y - 0.03, RB.STOOL.z); put(g, tmesh(G.cyl(0.03, 0.03, RB.STOOL_Y - 0.06, 8), '#8a9096', { outline: 0.3 }), RB.STOOL.x, (RB.STOOL_Y - 0.06) / 2, RB.STOOL.z);
  const ball = put(g, tmesh(G.sphere(0.06, 16, 12), '#e8743b', { outline: 0.4 }), RB.TABLE.x + 0.05, RB.TABLE_Y + 0.06, RB.TABLE.z + 0.05);
  for (let i = 0; i < 10; i++) put(g, tmesh(G.cyl(0.02, 0.02, 1.2, 8), '#c89a5a', { outline: 0.3 }), -3.1, 0.2 + i * 0.22, 1.4, 0, 0, Math.PI / 2);
  for (const z of [0.8, 2.0]) put(g, tmesh(G.box(0.06, 2.3, 0.06), '#c89a5a', { outline: 0.3 }), -3.1, 1.15, z);
  put(g, tmesh(rbox(1.0, 0.04, 1.8, 0.02), '#4a8a6a', { outline: 0.3 }), -1.8, 0.02, 1.6);
  put(g, tmesh(G.sphere(0.32, 24, 16), '#5a9ad0', { outline: 0.5 }), 1.9, 0.32, -2.8);
  g.userData = { ball };
  return g;
}

// ===================== THE CORRIDOR TODAY: along -z, doors left (x = -1.3), windows right (x = +1.3) onto the mountains ==========
export const CO = { W: 2.6, X0: -1.3, X1: 1.3, Z0: 6, Z1: -34, WIN: V(1.3, 1.4, -6) };
export function makeCorridor() {
  const g = new THREE.Group(), R = rng(408), O = { outline: 0.6, fog: 0.3 };
  const len = CO.Z0 - CO.Z1, zc = (CO.Z0 + CO.Z1) / 2;
  const floor = part(-1.3, -CO.Z0, 1.3, -CO.Z1, 30, (c) => { c.fillStyle = '#c8d4d0'; c.fillRect(-1.3, -CO.Z0, 2.6, len); c.fillStyle = '#7aa8b8'; c.fillRect(-0.9, -CO.Z0, 0.08, len); c.fillRect(0.82, -CO.Z0, 0.08, len); c.strokeStyle = '#b8c4c0'; c.lineWidth = 0.01; for (let z = -CO.Z0; z < -CO.Z1; z += 0.6) { c.beginPath(); c.moveTo(-1.3, z); c.lineTo(1.3, z); c.stroke(); } }, { fog: 0.3 });
  floor.rotation.x = -Math.PI / 2; g.add(floor);
  put(g, tmesh(G.box(2.7, 0.08, len), '#eef0ec', { outline: 0 }), 0, 2.8, zc);
  // left wall with doors (plain colours, no signs), a handrail
  put(g, tmesh(G.box(0.1, 2.8, len), '#e4e8e2', O), CO.X0 - 0.05, 1.4, zc);
  put(g, tmesh(G.box(0.04, 1.0, len), '#cfe0dc', { outline: 0 }), CO.X0 + 0.01, 0.5, zc);
  for (let z = CO.Z0 - 2; z > CO.Z1 + 1; z -= 4.2) { put(g, tmesh(rbox(0.06, 2.1, 1.0, 0.02), ['#6a9ab8', '#7ab09a', '#c8a06a'][Math.abs(Math.round(z)) % 3], { outline: 0.5 }), CO.X0 + 0.02, 1.05, z); put(g, tmesh(G.box(0.05, 0.05, 0.12), '#c8ccd0', { outline: 0.3 }), CO.X0 + 0.07, 1.0, z + 0.38); }
  put(g, tmesh(G.cyl(0.025, 0.025, len, 8), '#c89a5a', { outline: 0.3 }), CO.X0 + 0.09, 0.9, zc, Math.PI / 2, 0, 0);
  // right wall: windows with the painted view behind them
  put(g, tmesh(G.box(0.1, 0.8, len), '#e4e8e2', O), CO.X1 + 0.05, 0.4, zc); put(g, tmesh(G.box(0.1, 0.5, len), '#e4e8e2', O), CO.X1 + 0.05, 2.55, zc);
  for (let z = CO.Z0; z >= CO.Z1; z -= 2.5) put(g, tmesh(G.box(0.12, 1.5, 0.22), '#e4e8e2', { outline: 0.4 }), CO.X1 + 0.05, 1.55, z);
  const view = part(-24, 0, 24, 9, 40, (c) => drawView(c, 48, 9), { fog: 0 }); view.position.set(9, -2.2, zc); view.rotation.y = -Math.PI / 2; g.add(view);
  // ceiling lights, the bright end window, a bench, a plant, a trolley
  for (let z = CO.Z0 - 1; z > CO.Z1; z -= 3) put(g, new THREE.Mesh(G.box(0.5, 0.03, 1.2), glow('#fbfaf2')), 0, 2.75, z);
  put(g, new THREE.Mesh(G.box(2.6, 2.8, 0.05), glow('#f4f6f2')), 0, 1.4, CO.Z1);
  put(g, tmesh(rbox(0.4, 0.08, 1.5, 0.02), '#8a6a48', O), CO.X1 - 0.3, 0.45, -9); for (const dz of [-0.6, 0.6]) put(g, tmesh(G.box(0.3, 0.42, 0.05), '#4a4a52', { outline: 0.3 }), CO.X1 - 0.3, 0.21, -9 + dz);
  put(g, tmesh(G.cyl(0.18, 0.14, 0.35, 12), '#b85a3a', { outline: 0.4 }), CO.X1 - 0.3, 0.18, -13); put(g, tmesh(G.sphere(0.35, 14, 10), '#4a7a4a', { outline: 0.5 }), CO.X1 - 0.3, 0.62, -13);
  put(g, tmesh(rbox(0.5, 0.9, 0.8, 0.03), '#d8dcd8', O), CO.X0 + 0.35, 0.45, -16);
  g.userData = {};
  return g;
}

// ===================== THE COLD THAT PROTECTED HER BRAIN: a cold blue glass head and shoulders, a warm glowing brain, frost =====
export const BR = { HEAD: V(0, 1.6, 0) };
export function makeBrainCold() {
  const g = new THREE.Group(), R = rng(409);
  const H = new THREE.Group(); H.position.copy(BR.HEAD); g.add(H);
  const glass = (c, op) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: op, depthWrite: false, fog: false });
  const shell = (geo, x, y, z, sx, sy, sz) => { const m = new THREE.Mesh(geo, glass('#7ab8e8', 0.22)); m.position.set(x, y, z); m.scale.set(sx, sy, sz); H.add(m); const e = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 25), new THREE.LineBasicMaterial({ color: '#cfeeff', transparent: true, opacity: 0.35 })); e.position.copy(m.position); e.scale.copy(m.scale); H.add(e); return m; };
  shell(new THREE.SphereGeometry(0.5, 28, 20), 0, 0.08, 0, 1, 1.05, 1.12);
  shell(new THREE.SphereGeometry(0.33, 20, 14), 0, -0.32, 0.12, 1, 1.0, 1.0);
  shell(new THREE.CylinderGeometry(0.2, 0.24, 0.5, 18), 0, -0.68, -0.02, 1, 1, 1);
  shell(new THREE.SphereGeometry(0.7, 24, 12, 0, 6.283, 0, Math.PI / 2), 0, -1.05, -0.02, 1.4, 0.5, 0.7);
  // the brain: a bumpy warm glow (the cold kept it safe)
  const bg = new THREE.IcosahedronGeometry(0.33, 4); const bp = bg.attributes.position; const v = V(0, 0, 0);
  for (let i = 0; i < bp.count; i++) { v.fromBufferAttribute(bp, i); const n = 1 + 0.06 * Math.sin(v.x * 40) * Math.sin(v.y * 37) * Math.sin(v.z * 43) + 0.04 * Math.sin(v.y * 90 + v.z * 30); v.multiplyScalar(n); bp.setXYZ(i, v.x, v.y * 0.85, v.z * 1.18); }
  bg.computeVertexNormals();
  const brain = new THREE.Group(); brain.position.set(0, 0.14, -0.02); H.add(brain);
  put(brain, tmesh(bg, '#f0a890', { outline: 0.6, fog: 0 }), 0, 0, 0);
  const halo = new THREE.Mesh(new THREE.SphereGeometry(0.46, 24, 16), glow('#ffb870', 0.22, true)); brain.add(halo);
  put(brain, tmesh(G.box(0.008, 0.3, 0.62), '#c87a70', { outline: 0.3, fog: 0 }), 0, 0.12, 0);
  // the small heart in the chest: dim and blue (stopped)
  const heart = new THREE.Group(); heart.position.set(0.12, -1.0, 0.2); H.add(heart);
  const hs = new THREE.Shape(); hs.moveTo(0, -0.08); hs.bezierCurveTo(0.12, 0.0, 0.08, 0.1, 0, 0.05); hs.bezierCurveTo(-0.08, 0.1, -0.12, 0.0, 0, -0.08);
  const heartM = new THREE.Mesh(new THREE.ShapeGeometry(hs, 16), glow('#6a9ac8', 0.85)); heartM.scale.setScalar(1.3); heart.add(heartM);
  // frost crystals that grow over the outside of the head (k 0..1)
  const NF = 160, fro = new THREE.InstancedMesh(new THREE.OctahedronGeometry(1), glass('#eaf8ff', 0.85), NF); fro.frustumCulled = false; H.add(fro);
  const FP = []; for (let i = 0; i < NF; i++) { const a = R() * 6.283, b = Math.acos(2 * R() - 1); FP.push([V(Math.sin(b) * Math.cos(a) * 0.5, Math.cos(b) * 0.52 + 0.08, Math.sin(b) * Math.sin(a) * 0.56), R(), 0.015 + R() * 0.03]); }
  // drifting snow specks in the dark
  const NS = 220, spk = new THREE.InstancedMesh(G.sphere(1, 6, 4), glow('#dff2ff', 0.7), NS); spk.frustumCulled = false; g.add(spk);
  const SP = Array.from({ length: NS }, () => [R(), R(), R(), 0.006 + R() * 0.012]);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
  // a dark backdrop disc behind (so the glow reads)
  put(g, new THREE.Mesh(new THREE.PlaneGeometry(40, 30), glow('#0e1c34')), 0, 1.6, -6);
  g.userData = {
    brain, halo, heart, heartM,
    update(tv, k) {
      for (let i = 0; i < NF; i++) { const [p, d, s] = FP[i]; const w = Math.max(0, Math.min(1, (k * 1.3 - d * 0.8) * 2)); m4.compose(p, q.setFromEuler(new THREE.Euler(d * 6, d * 3, 0)), V(s * w, s * w * 1.8, s * w)); fro.setMatrixAt(i, m4); }
      fro.instanceMatrix.needsUpdate = true;
      halo.material.opacity = 0.16 + 0.08 * Math.sin(tv * 2.2) + 0.08 * k;
      for (let i = 0; i < NS; i++) { const [a, b, c, s] = SP[i]; m4.compose(V((a - 0.5) * 6, 3.6 - ((tv * 0.12 + b) % 1) * 4.2, (c - 0.5) * 4 - 0.5), q.identity(), V(s, s, s)); spk.setMatrixAt(i, m4); }
      spk.instanceMatrix.needsUpdate = true;
    },
  };
  return g;
}
