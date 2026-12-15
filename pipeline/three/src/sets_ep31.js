// 3D toon set for Day 31 (the recap "who was the luckiest?"): one long warm hall, a museum of luck, with 30 plinths along
// a centre aisle (Day 1 nearest the door, Day 30 at the far end) and 6 empty plinths beyond them with a "?" plate (season
// two). Each plinth has a small number plate on its front (the viewers vote by number; no big centre counter).
// Owner rules: no logos, no flags or insignia, no faces in the sky or in the paintings (the paintings are plain seas,
// skies and hills), stylised people, dense set (panelled walls, paintings, lamps, rope posts, benches by the walls).
// The props for each hero (one object each) are built here too: plain shapes, no brand marks, no text but the numbers.
import * as THREE from 'three';
import { rng } from './draw.js';
import { tmesh, tinst, G, rbox } from './toon.js';
import { put } from './sets_ep3.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const basic = (c, side = THREE.FrontSide) => new THREE.MeshBasicMaterial({ color: c, side });
const M4 = (x, y, z, sx, sy, sz, ry = 0, rx = 0, rz = 0) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(sx, sy, sz));
function canvasPlane(w, h, draw, px = 512) {
  const cv = document.createElement('canvas'); cv.width = px; cv.height = Math.round(px * h / w); const c = cv.getContext('2d'); draw(c, cv.width, cv.height);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t }));
}

// ===================== THE HALL =====================
// Aisle along z (door at z = +6, far end at z = HL.Z(35) - 4). Plinth i (Day i+1, i = 0..35): odd days on the left
// (x = -HL.X), even days on the right (x = +HL.X); top at y = HL.TOP. HL.RY(i) = the way a hero on plinth i faces
// (mostly toward the door, a little toward the aisle). HL.N = 30 heroes, 36 plinths.
export const HL = { N: 30, ALL: 36, X: 1.75, TOP: 0.5, STEP: 2.3, W: 4.3, H: 5.2, Z: (i) => -i * 2.3, SIDE: (i) => (i % 2 ? 1 : -1), RY: (i) => (i % 2 ? -0.55 : 0.55) };
HL.P = (i) => V(HL.SIDE(i) * HL.X, HL.TOP, HL.Z(i));
export function makeHall31() {
  const g = new THREE.Group(), R = rng(31);
  const z0 = 6, z1 = HL.Z(HL.ALL - 1) - 5, L = z0 - z1, zc = (z0 + z1) / 2;
  // floor: warm boards + a long runner carpet down the aisle
  put(g, tmesh(G.box(HL.W * 2, 0.1, L), '#8a5e3a', { outline: 0 }), 0, -0.05, zc);
  const boards = []; for (let x = -HL.W + 0.12; x < HL.W; x += 0.24) boards.push(M4(x, 0.002, zc, 0.012, 0.004, L));
  g.add(tinst(G.box(1, 1, 1), '#6a4428', boards, null, { outline: 0 }));
  put(g, tmesh(G.box(1.3, 0.02, L - 1), '#8a2a2a', { outline: 0.3 }), 0, 0.01, zc);
  put(g, tmesh(G.box(1.1, 0.021, L - 1), '#a83a32', { outline: 0 }), 0, 0.012, zc);
  // walls: dark wainscot, warm upper wall, a cornice; the ceiling with beams
  for (const s of [-1, 1]) {
    put(g, tmesh(G.box(0.2, HL.H, L), '#d8b88a', { outline: 0.5 }), s * HL.W, HL.H / 2, zc);
    put(g, tmesh(G.box(0.24, 1.1, L), '#5a3a26', { outline: 0.5 }), s * (HL.W - 0.04), 0.55, zc);
    put(g, tmesh(G.box(0.3, 0.18, L), '#f0dcb8', { outline: 0.4 }), s * (HL.W - 0.06), HL.H - 0.3, zc);
  }
  put(g, tmesh(G.box(HL.W * 2, 0.2, L), '#c8a878', { outline: 0.4 }), 0, HL.H, zc);
  const beams = []; for (let z = z0 - 1; z > z1; z -= 4.6) beams.push(M4(0, HL.H - 0.22, z, HL.W * 2, 0.3, 0.3));
  g.add(tinst(G.box(1, 1, 1), '#7a5232', beams, null, { outline: 0.4 }));
  // end walls (the door end has a tall doorway with light behind it; the far end a big plain window of sky)
  put(g, tmesh(G.box(HL.W * 2, HL.H, 0.2), '#d8b88a', { outline: 0.5 }), 0, HL.H / 2, z1);
  const win = canvasPlane(3.4, 3.0, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#9ac4e4'); gr.addColorStop(0.7, '#f4e2c4'); gr.addColorStop(1, '#e8c898'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = '#5a7a9a'; c.fillRect(0, h * 0.78, w, h * 0.22); c.strokeStyle = '#4a3020'; c.lineWidth = w * 0.03; c.strokeRect(0, 0, w, h); c.beginPath(); c.moveTo(w / 2, 0); c.lineTo(w / 2, h); c.moveTo(0, h / 2); c.lineTo(w, h / 2); c.stroke(); });
  put(g, win, 0, 2.4, z1 + 0.11);
  for (const s of [-1, 1]) put(g, tmesh(G.box(HL.W - 1, HL.H, 0.2), '#d8b88a', { outline: 0.5 }), s * (HL.W / 2 + 0.75), HL.H / 2, z0);
  put(g, tmesh(G.box(1.6, HL.H - 3.3, 0.2), '#d8b88a', { outline: 0.5 }), 0, HL.H - (HL.H - 3.3) / 2, z0);
  put(g, new THREE.Mesh(new THREE.PlaneGeometry(1.5, 3.3), basic('#fff4dc')), 0, 1.65, z0 + 0.12, 0, Math.PI);
  // paintings on both walls between the plinths: plain seas, skies, hills (no faces, no text)
  const PAL = [['#6a9ac4', '#e8d8b0', '#3a6a8a'], ['#e8a878', '#f4d8a8', '#5a7a4a'], ['#8ab8d8', '#ffffff', '#4a7a5a'], ['#2a3a5a', '#e8e0c8', '#1a2a3a'], ['#c8d8e8', '#f0f0f0', '#7a8a9a']];
  for (let i = 0; i < HL.ALL + 1; i++) for (const s of [-1, 1]) {
    const pal = PAL[(i * 2 + (s > 0 ? 1 : 0)) % PAL.length], wd = 1.0 + R() * 0.5, ht = 0.8 + R() * 0.4;
    const p = canvasPlane(wd, ht, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, pal[0]); gr.addColorStop(1, pal[1]); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = pal[2]; c.beginPath(); c.moveTo(0, h * 0.7); for (let k = 0; k <= 8; k++) c.lineTo(w * k / 8, h * (0.62 + 0.1 * Math.sin(k * 1.7 + i))); c.lineTo(w, h); c.lineTo(0, h); c.fill(); }, 256);
    const z = HL.Z(i) + HL.STEP / 2, x = s * (HL.W - 0.12);
    put(g, tmesh(G.box(0.06, ht + 0.14, wd + 0.14), '#b8863a', { outline: 0.3 }), x, 2.55, z);
    put(g, p, x - s * 0.035, 2.55, z, 0, -s * Math.PI / 2);
  }
  // pendant lamps (glowing shades) along the aisle, wall sconces
  const cords = [], shades = [];
  for (let z = z0 - 2; z > z1; z -= 4.6) { cords.push(M4(0, HL.H - 0.9, z, 0.02, 1.6, 0.02)); shades.push(M4(0, HL.H - 1.75, z, 1, 1, 1)); }
  g.add(tinst(G.box(1, 1, 1), '#2a2420', cords, null, { outline: 0 }));
  for (const m of shades) { const p = new THREE.Vector3().setFromMatrixPosition(m); put(g, tmesh(G.cyl(0.12, 0.38, 0.3, 20), '#3a5a4a', { outline: 0.4 }), p.x, p.y, p.z); put(g, new THREE.Mesh(new THREE.CircleGeometry(0.34, 20), basic('#fff0c8')), p.x, p.y - 0.16, p.z, Math.PI / 2); }
  for (let i = 0; i < HL.ALL; i += 2) for (const s of [-1, 1]) { const z = HL.Z(i) + HL.STEP / 2; put(g, new THREE.Mesh(G.sphere(0.1, 12, 8), basic('#ffe8b0')), s * (HL.W - 0.2), 3.5, z); put(g, tmesh(G.box(0.08, 0.3, 0.08), '#b8863a', { outline: 0.3 }), s * (HL.W - 0.14), 3.3, z); }
  // benches against the walls, rope posts along the aisle
  for (let i = 1; i < HL.ALL; i += 3) for (const s of [-1, 1]) { const z = HL.Z(i) + HL.STEP / 2; put(g, tmesh(G.box(0.5, 0.08, 1.4), '#6a4428', { outline: 0.4 }), s * (HL.W - 0.5), 0.45, z); for (const dz of [-0.6, 0.6]) put(g, tmesh(G.box(0.4, 0.42, 0.08), '#4a2e1c', { outline: 0.3 }), s * (HL.W - 0.5), 0.21, z + dz); }
  const posts = [], knobs = [];
  for (let i = 0; i <= HL.ALL; i++) for (const s of [-1, 1]) { const z = HL.Z(i) + HL.STEP / 2; posts.push(M4(s * 0.85, 0.45, z, 0.05, 0.9, 0.05)); knobs.push(M4(s * 0.85, 0.92, z, 1, 1, 1)); }
  g.add(tinst(G.box(1, 1, 1), '#b8863a', posts, null, { outline: 0.25 }));
  g.add(tinst(G.sphere(0.06, 10, 8), '#d8a84a', knobs, null, { outline: 0.2 }));
  for (let i = 0; i < HL.ALL; i++) for (const s of [-1, 1]) {
    const a = V(s * 0.85, 0.82, HL.Z(i) + HL.STEP / 2), b = V(s * 0.85, 0.82, HL.Z(i) - HL.STEP / 2);
    const pts = []; for (let k = 0; k <= 10; k++) { const t = k / 10; pts.push(V(a.x, a.y - 0.18 * Math.sin(t * Math.PI), a.z + (b.z - a.z) * t)); }
    put(g, tmesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 12, 0.018, 6), '#8a2a2a', { outline: 0 }), 0, 0, 0);
  }
  // the plinths with their number plates (Days 1-30) and "?" plates (season two)
  for (let i = 0; i < HL.ALL; i++) {
    const p = HL.P(i);
    put(g, tmesh(rbox(1.3, HL.TOP - 0.06, 1.3, 0.04), '#ece0c8', { outline: 0.6 }), p.x, (HL.TOP - 0.06) / 2, p.z);
    put(g, tmesh(rbox(1.42, 0.07, 1.42, 0.02), '#b89a6a', { outline: 0.5 }), p.x, HL.TOP - 0.035, p.z);
    put(g, tmesh(rbox(1.42, 0.06, 1.42, 0.02), '#b89a6a', { outline: 0.5 }), p.x, 0.03, p.z);
    const lab = i < HL.N ? String(i + 1) : '?';
    const pl = canvasPlane(0.36, 0.22, (c, w, h) => { c.fillStyle = '#2a2420'; c.fillRect(0, 0, w, h); c.strokeStyle = '#d8a84a'; c.lineWidth = w * 0.04; c.strokeRect(w * 0.04, h * 0.06, w * 0.92, h * 0.88); c.fillStyle = '#f2d48a'; c.font = `900 ${Math.round(h * 0.66)}px Poppins`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(lab, w / 2, h * 0.54); }, 256);
    put(g, pl, p.x, 0.24, p.z + 0.656);
  }
  g.userData = { z0, z1 };
  return g;
}

// ===================== PROPS (one per hero; origin at the base, +z = toward the door) =====================
const P = {};
P.bolt = () => { const s = new THREE.Shape(); s.moveTo(0.05, 0.5); s.lineTo(-0.12, 0.02); s.lineTo(0.02, 0.04); s.lineTo(-0.08, -0.5); s.lineTo(0.14, 0.08); s.lineTo(0.0, 0.06); s.lineTo(0.12, 0.5); s.closePath(); const g = new THREE.Group(); put(g, tmesh(new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: false }), '#f2c832', { outline: 0.4 }), 0, 0, -0.025); return g; };
P.plane = (dark = false) => { const g = new THREE.Group(); put(g, tmesh(G.capsule(0.07, 0.6), dark ? '#c8ccd4' : '#f2f0ea', { outline: 0.4 }), 0, 0, 0, Math.PI / 2); put(g, tmesh(G.box(0.9, 0.02, 0.16), '#d8dce4', { outline: 0.3 }), 0, 0, 0.02); put(g, tmesh(G.box(0.32, 0.02, 0.1), '#d8dce4', { outline: 0.3 }), 0, 0.02, 0.36); put(g, tmesh(G.box(0.02, 0.16, 0.12), '#d8dce4', { outline: 0.3 }), 0, 0.09, 0.36); return g; };
P.stand = (h = 0.5) => { const g = new THREE.Group(); put(g, tmesh(G.cyl(0.12, 0.16, 0.04, 16), '#3a2a20', { outline: 0.3 }), 0, 0.02, 0); put(g, tmesh(G.cyl(0.015, 0.015, h, 8), '#b8863a', { outline: 0.2 }), 0, h / 2, 0); return g; };
P.buoy = () => { const g = new THREE.Group(); for (let k = 0; k < 8; k++) put(g, tmesh(G.torus(0.26, 0.07, Math.PI / 4 + 0.01), k % 2 ? '#f4f0e6' : '#c83a2a', { outline: 0.3 }), 0, 0, 0, 0, 0, k * Math.PI / 4); return g; };
P.pot = () => { const g = new THREE.Group(); put(g, tmesh(G.cyl(0.2, 0.17, 0.26, 20), '#8a8e96', { outline: 0.4 }), 0, 0.13, 0); put(g, tmesh(G.torus(0.2, 0.015), '#6a6e76', { outline: 0.2 }), 0, 0.26, 0, Math.PI / 2); put(g, tmesh(G.box(0.03, 0.4, 0.03), '#8a6a44', { outline: 0.2 }), 0.06, 0.36, 0, 0, 0, -0.3); return g; };
P.tree = (snow = true, h = 1.4) => { const g = new THREE.Group(); put(g, tmesh(G.cyl(0.05, 0.07, 0.3, 8), '#5a3a24', { outline: 0.3 }), 0, 0.15, 0); for (let k = 0; k < 3; k++) { put(g, tmesh(G.cyl(0.02, 0.42 - k * 0.1, h * 0.32, 12), '#2e5a3a', { outline: 0.4 }), 0, 0.3 + k * h * 0.22 + h * 0.16, 0); if (snow) put(g, tmesh(G.cyl(0.02, 0.3 - k * 0.08, 0.05, 12), '#f4f6f8', { outline: 0 }), 0, 0.3 + k * h * 0.22 + h * 0.3, 0); } return g; };
P.sofa = () => { const g = new THREE.Group(); put(g, tmesh(rbox(1.1, 0.22, 0.5, 0.05), '#8a5a3a', { outline: 0.5 }), 0, 0.2, 0); put(g, tmesh(rbox(1.1, 0.4, 0.14, 0.05), '#8a5a3a', { outline: 0.5 }), 0, 0.42, -0.2); for (const s of [-1, 1]) put(g, tmesh(rbox(0.12, 0.32, 0.5, 0.04), '#7a4a2e', { outline: 0.4 }), s * 0.55, 0.3, 0); put(g, tmesh(rbox(0.42, 0.08, 0.42, 0.03), '#c8a06a', { outline: 0.3 }), -0.24, 0.33, 0.02); put(g, tmesh(rbox(0.42, 0.08, 0.42, 0.03), '#c8a06a', { outline: 0.3 }), 0.24, 0.33, 0.02); return g; };
P.SOFA_SEAT = 0.37;
P.rock = (r = 0.12) => { const m = tmesh(new THREE.IcosahedronGeometry(r, 1), '#3a3430', { outline: 0.4 }); m.scale.set(1, 0.8, 0.9); return m; };
P.balloon = (c = '#d83a3a') => { const g = new THREE.Group(); put(g, tmesh(G.sphere(0.2, 20, 16), c, { outline: 0.4 }), 0, 0, 0, 0, 0, 0, 1, 1.18, 1); put(g, tmesh(G.cyl(0.004, 0.004, 0.9, 4), '#f4f0e6', { outline: 0 }), 0, -0.68, 0); return g; };
P.river = () => { const g = new THREE.Group(); put(g, new THREE.Mesh(new THREE.CircleGeometry(0.5, 32), basic('#5a8ab0')), 0, 0.005, 0, -Math.PI / 2); return g; };
P.capsule = (c = '#d8d8d4') => { const g = new THREE.Group(); put(g, tmesh(G.cyl(0.08, 0.28, 0.36, 20), c, { outline: 0.4 }), 0, 0.18, 0); put(g, tmesh(G.cyl(0.05, 0.08, 0.06, 12), '#5a5a5e', { outline: 0.2 }), 0, 0.39, 0); return g; };
P.console = () => { const g = new THREE.Group(); put(g, tmesh(rbox(0.6, 0.5, 0.36, 0.03), '#6a7a7a', { outline: 0.4 }), 0, 0.25, 0); put(g, tmesh(rbox(0.6, 0.06, 0.4, 0.02), '#5a6a6a', { outline: 0.3 }), 0, 0.52, 0.02, -0.4); put(g, new THREE.Mesh(G.sphere(0.035, 10, 8), basic('#ff3a2a')), 0.12, 0.56, 0.08); put(g, new THREE.Mesh(G.sphere(0.03, 10, 8), basic('#f2d848')), -0.1, 0.55, 0.06); put(g, new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.14), basic('#2a4a3a')), 0, 0.4, 0.181); return g; };
P.rescueCap = () => { const g = new THREE.Group(); put(g, tmesh(G.cyl(0.13, 0.13, 0.8, 18), '#ece6d6', { outline: 0.4 }), 0, 0.42, 0); for (const y of [0.15, 0.7]) put(g, tmesh(G.cyl(0.135, 0.135, 0.06, 18), '#c83a2a', { outline: 0.2 }), 0, y, 0); put(g, tmesh(G.cone ? G.cone(0.13, 0.12) : G.cyl(0.02, 0.13, 0.12, 18), '#c8c2b0', { outline: 0.3 }), 0, 0.88, 0); return g; };
P.carrot = () => { const g = new THREE.Group(); put(g, tmesh(G.cyl(0.05, 0.005, 0.34, 12), '#e8782a', { outline: 0.3 }), 0, 0, 0); for (let k = 0; k < 3; k++) put(g, tmesh(G.box(0.02, 0.14, 0.01), '#4a8a3a', { outline: 0.2 }), 0.02 * (k - 1), 0.23, 0, 0, 0, 0.3 * (k - 1)); put(g, tmesh(G.torus(0.04, 0.008), '#f2c832', { outline: 0.15 }), 0, -0.02, 0, Math.PI / 2); return g; };
P.fluke = () => { const g = new THREE.Group(); put(g, tmesh(G.cyl(0.08, 0.16, 0.7, 14), '#3a4452', { outline: 0.5 }), 0, 0.35, 0); for (const s of [-1, 1]) put(g, tmesh(G.sphere(0.3, 16, 10), '#3a4452', { outline: 0.5 }), s * 0.26, 0.78, 0, 0, 0, s * 0.35, 1, 0.22, 0.4); return g; };
P.berg = () => { const g = new THREE.Group(); const m = tmesh(new THREE.IcosahedronGeometry(0.32, 0), '#e8f4f8', { outline: 0.5 }); m.scale.set(1.2, 0.8, 1); put(g, m, 0, 0.22, 0); put(g, new THREE.Mesh(new THREE.CircleGeometry(0.5, 28), basic('#4a7a9a')), 0, 0.01, 0, -Math.PI / 2); return g; };
P.plant = () => { const g = new THREE.Group(); put(g, tmesh(G.cyl(0.16, 0.12, 0.24, 14), '#8a5a3a', { outline: 0.3 }), 0, 0.12, 0); for (let k = 0; k < 7; k++) { const a = k * 0.9; put(g, tmesh(G.sphere(0.22, 12, 8), k % 2 ? '#3a7a3a' : '#2e6a34', { outline: 0.3 }), Math.cos(a) * 0.16, 0.5 + 0.06 * (k % 3), Math.sin(a) * 0.16, 0.6 * Math.sin(a), a, 0.6 * Math.cos(a), 0.4, 0.08, 1.1); } return g; };
P.ticket = (w = 0.36, h = 0.18, seed = 1) => canvasPlane(w, h, (c, W, H) => { c.fillStyle = '#f4ecd0'; c.fillRect(0, 0, W, H); c.fillStyle = '#d8a84a'; c.fillRect(0, 0, W * 0.18, H); c.strokeStyle = '#8a6a3a'; c.setLineDash([W * 0.02, W * 0.015]); c.lineWidth = W * 0.01; c.beginPath(); c.moveTo(W * 0.2, 0); c.lineTo(W * 0.2, H); c.stroke(); c.setLineDash([]); c.fillStyle = '#6a5a4a'; for (let k = 0; k < 4; k++) c.fillRect(W * 0.28, H * (0.2 + k * 0.17), W * (0.6 - 0.1 * ((k + seed) % 3)), H * 0.07); }, 256);
P.window = () => { const g = new THREE.Group(); const s = new THREE.Shape(); s.moveTo(-0.45, -0.3); s.lineTo(0.45, -0.3); s.lineTo(0.35, 0.3); s.lineTo(-0.35, 0.3); s.closePath(); const hol = new THREE.Path(); hol.moveTo(-0.37, -0.24); hol.lineTo(0.37, -0.24); hol.lineTo(0.29, 0.24); hol.lineTo(-0.29, 0.24); hol.closePath(); s.holes.push(hol); put(g, tmesh(new THREE.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: false }), '#d8dce4', { outline: 0.4 }), 0, 0, -0.03); put(g, new THREE.Mesh(new THREE.PlaneGeometry(0.66, 0.46), basic('#9ac4e4')), 0, 0, -0.02); return g; };
P.parachute = (c1 = '#e8783a', c2 = '#f4ecd8') => { const g = new THREE.Group(); for (let k = 0; k < 8; k++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.6, 6, 8, k * Math.PI / 4, Math.PI / 4, 0, Math.PI / 2.6), basic(k % 2 ? c1 : c2, THREE.DoubleSide)); m.scale.set(1, 0.6, 1); g.add(m); } for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + 0.39; const pts = [V(Math.cos(a) * 0.5, 0.15, Math.sin(a) * 0.5), V(0, -0.9, 0)]; g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: '#4a4a4a' }))); } return g; };
P.laptop = () => { const g = new THREE.Group(); put(g, tmesh(rbox(0.44, 0.03, 0.3, 0.01), '#5a5e66', { outline: 0.3 }), 0, 0.015, 0); put(g, tmesh(rbox(0.44, 0.3, 0.02, 0.01), '#4a4e56', { outline: 0.3 }), 0, 0.17, -0.15, -0.2); const scr = canvasPlane(0.4, 0.26, (c, W, H) => { c.fillStyle = '#c8d8a8'; c.fillRect(0, 0, W, H); c.fillStyle = '#8aa86a'; for (let k = 0; k < 9; k++) { c.beginPath(); c.arc(W * ((k * 37) % 100) / 100, H * ((k * 53) % 100) / 100, W * 0.08, 0, 6.3); c.fill(); } c.strokeStyle = '#d8d0b8'; c.lineWidth = W * 0.012; c.beginPath(); c.moveTo(0, H * 0.6); c.lineTo(W * 0.4, H * 0.5); c.lineTo(W, H * 0.55); c.moveTo(W * 0.5, 0); c.lineTo(W * 0.45, H); c.stroke(); c.fillStyle = '#c83a2a'; c.beginPath(); c.arc(W * 0.46, H * 0.52, W * 0.03, 0, 6.3); c.fill(); }, 256); put(g, scr, 0, 0.17, -0.137, -0.2); return g; };
P.well = () => { const g = new THREE.Group(); const sh = new THREE.Shape(); sh.absarc(0, 0, 0.32, 0, Math.PI * 2); const h = new THREE.Path(); h.absarc(0, 0, 0.22, 0, Math.PI * 2, true); sh.holes.push(h); put(g, tmesh(new THREE.ExtrudeGeometry(sh, { depth: 0.24, bevelEnabled: false, curveSegments: 24 }), '#9a8e7e', { outline: 0.4 }), 0, 0.24, 0, Math.PI / 2); put(g, new THREE.Mesh(new THREE.CircleGeometry(0.22, 20), basic('#1a1614')), 0, 0.02, 0, -Math.PI / 2); return g; };
P.bush = () => { const g = new THREE.Group(), R = rng(24); for (let k = 0; k < 9; k++) put(g, tmesh(G.sphere(0.18 + R() * 0.08, 12, 8), k % 3 ? '#3a6a32' : '#2e5a2a', { outline: 0.3 }), (R() - 0.5) * 0.6, 0.18 + R() * 0.25, (R() - 0.5) * 0.4); const b = []; for (let k = 0; k < 22; k++) b.push(M4((R() - 0.5) * 0.7, 0.12 + R() * 0.45, (R() - 0.5) * 0.5 + 0.12, 1, 1, 1)); g.add(tinst(G.sphere(0.03, 8, 6), '#2a1a3a', b, null, { outline: 0 })); return g; };
P.peak = () => { const g = new THREE.Group(); put(g, tmesh(G.cyl(0.02, 0.5, 0.9, 7), '#7a7e86', { outline: 0.5 }), 0, 0.45, 0); put(g, tmesh(G.cyl(0.02, 0.22, 0.38, 7), '#f4f6f8', { outline: 0.3 }), 0, 0.72, 0); return g; };
P.platform = () => { const g = new THREE.Group(); put(g, tmesh(G.box(0.9, 0.05, 0.3), '#9aa2aa', { outline: 0.4 }), 0, 0.5, 0); for (const s of [-1, 1]) { put(g, tmesh(G.box(0.03, 0.3, 0.3), '#8a9298', { outline: 0.2 }), s * 0.45, 0.65, 0); put(g, tmesh(G.cyl(0.006, 0.006, 1.4, 4), '#3a3a3a', { outline: 0 }), s * 0.45, 1.3, 0); } put(g, tmesh(G.box(0.9, 0.03, 0.03), '#8a9298', { outline: 0.2 }), 0, 0.8, 0.15); return g; };
P.cave = () => { const g = new THREE.Group(); put(g, tmesh(G.torus(0.55, 0.18, Math.PI), '#5a5450', { outline: 0.5 }), 0, 0, -0.3); put(g, new THREE.Mesh(new THREE.CircleGeometry(0.5, 24, 0, Math.PI), basic('#1a2028')), 0, 0, -0.32); put(g, new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.5), basic('#4a6a7a')), 0, 0.005, 0.0, -Math.PI / 2); return g; };
P.ball = () => tmesh(G.sphere(0.09, 16, 12), '#f4f4f0', { outline: 0.4 });
P.suitcase = () => tmesh(rbox(0.4, 0.3, 0.12, 0.03), '#6a4a2a', { outline: 0.4 });
export const PROPS31 = P;
