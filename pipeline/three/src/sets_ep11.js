// 3D toon sets for Day 11 (Stanislav Petrov, 26 Sept 1983: the early-warning system in the command bunker near Moscow
// reports one launch, then five; he calls it a false alarm; the cause was sunlight on high clouds). Owner rules: dense
// sets, no flags, no insignia, no stars or hammer-and-sickle, no logos, no faces in the sky, no explosions (only a dim
// "what if" glow of arcs on the wall map). Generic world map (no borders, no names), English "LAUNCH" text only.
// Sets: command bunker (big wall map, LAUNCH lightbox, two rows of consoles, the raised duty desk with the phone, a coffee
// cup and the ground-radar scope, red alarm beacons, wall clock), the autumn night outside (bunker mound, antenna masts,
// a big radar dish, forest, far city glow), orbit (generic satellite), a sea of sunlit high clouds, a modest flat (later
// years), a small award hall.
import * as THREE from 'three';
import { rng } from './draw.js';
import { part } from './layer.js';
import { tmesh, tinst, G, rbox } from './toon.js';
import { put, txt } from './sets_ep3.js';
import { makeExtra } from './sets_ep2.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const glow = (col, op = 1, add = false) => new THREE.MeshBasicMaterial({ color: col, transparent: op < 1 || add, opacity: op, depthWrite: !(op < 1 || add), blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, fog: false });
const M4 = (x, y, z, sx, sy, sz, ry = 0, rx = 0, rz = 0) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(sx, sy, sz));
const col = (h) => new THREE.Color(h);
const CONC = '#7a7e74', CONC2 = '#6a6e66', STEEL = '#4a4e52', UNI = '#5a6458';

// ===================== COMMAND BUNKER =====================
// Faces -z (the wall map is on the front wall z -11.85). Two rows of consoles (operators sit facing the map). The duty
// officer's raised platform (top y BK.PLAT) with the desk: Petrov sits at BK.SEAT facing -z, desk top y BK.DESK_Y.
export const BK = {
  PLAT: 0.7, DESK_Y: 1.48, SEAT: V(0, 0.7, 0.95), SEAT_Y: 1.18, PHONE: V(-0.62, 1.48, 0.4), CUP: V(0.64, 1.48, 0.38), LOG: V(0.12, 1.48, 0.5),
  RAIL_Z: -1.15, RAIL_Y: 1.72, ROWS: [-8.2, -5.0], STX: [-5.2, -2.6, 0, 2.6, 5.2], ODESK: 0.78, OSEAT: 0.48,
  SCOPE_SEAT: V(2.5, 0.7, 1.0), SCOPE: V(2.5, 1.62, 0.18), MAP: V(0, 3.0, -11.8), BANNER: V(0, 5.55, -11.7), CLOCK: V(-6.2, 4.3, -11.7),
};
export function makeBunker() {
  const g = new THREE.Group(), o = { outline: 0.6, fog: 0.3 }, R = rng(111);
  // shell: floor, ceiling, walls (concrete), pilasters, ceiling beams
  put(g, tmesh(G.box(17, 0.1, 19), '#4e524c', o), 0, -0.05, -2.5);
  put(g, tmesh(G.box(17, 0.1, 19), '#3e423c', o), 0, 6.25, -2.5);
  for (const s of [-1, 1]) put(g, tmesh(G.box(0.2, 6.3, 19), CONC, o), s * 8.4, 3.1, -2.5);
  put(g, tmesh(G.box(17, 6.3, 0.2), CONC2, o), 0, 3.1, -12);
  put(g, tmesh(G.box(17, 6.3, 0.2), CONC, o), 0, 3.1, 7);
  const pil = []; for (const s of [-1, 1]) for (let i = 0; i < 7; i++) pil.push(M4(s * 8.2, 3.1, -11 + i * 3, 0.3, 6.2, 0.5));
  for (let i = 0; i < 6; i++) pil.push(M4(-7.5 + i * 3, 3.1, 6.8, 0.5, 6.2, 0.3));
  g.add(tinst(G.box(1, 1, 1), '#6e7268', pil, null, o));
  const beams = []; for (let i = 0; i < 7; i++) beams.push(M4(0, 6.05, -11 + i * 3, 16.6, 0.35, 0.4)); g.add(tinst(G.box(1, 1, 1), '#5e625a', beams, null, o));
  // pipes + cable trays along the walls and ceiling
  const pipes = []; for (const s of [-1, 1]) for (let k = 0; k < 3; k++) pipes.push(M4(s * (7.9 - k * 0.22), 5.4 - k * 0.25, -2.5, 0.09, 18.6, 0.09, 0, Math.PI / 2));
  for (let k = 0; k < 4; k++) pipes.push(M4(-3 + k * 2, 5.8, -2.5, 0.07, 18.6, 0.07, 0, Math.PI / 2));
  g.add(tinst(G.cyl(1, 1, 1, 10), '#8a8a7a', pipes, pipes.map((_, i) => col(['#8a8a7a', '#7a6a5a', '#6a7a6a'][i % 3])), { outline: 0.4, fog: 0.3 }));
  const trays = []; for (const s of [-1, 1]) trays.push(M4(s * 7.95, 4.6, -2.5, 0.3, 0.08, 18.6)); g.add(tinst(G.box(1, 1, 1), '#5a5a52', trays, null, o));
  // fluorescent ceiling lights (on in normal mode)
  const lamps = []; for (let i = 0; i < 6; i++) for (const x of [-4.5, 0, 4.5]) { const m = new THREE.Mesh(G.box(2.2, 0.05, 0.3), glow('#e8f0e8')); m.position.set(x, 5.85, -10 + i * 3); g.add(m); lamps.push(m); }
  // wall map (front) + the LAUNCH lightbox above it
  put(g, tmesh(G.box(12.6, 4.6, 0.15), '#1a1c1e', { outline: 0.6, fog: 0.3 }), BK.MAP.x, BK.MAP.y, -11.9);
  const map = part(-6, -2.1, 6, 2.1, 170, (c) => drawWarMap(c, {}), { fog: 0, flash: 0 }); map.position.copy(BK.MAP); g.add(map);
  put(g, tmesh(G.box(3.6, 1.0, 0.3), '#2a2a2a', { outline: 0.6, fog: 0.3 }), BK.BANNER.x, BK.BANNER.y, BK.BANNER.z - 0.12);
  const banner = part(-1.6, -0.4, 1.6, 0.4, 300, (c) => drawBanner(c, 0), { fog: 0, flash: 0 }); banner.position.copy(BK.BANNER).add(V(0, 0, 0.05)); g.add(banner);
  // side status boards (generic bars) left and right of the map
  const sideB = []; for (const s of [-1, 1]) { put(g, tmesh(G.box(1.5, 3.2, 0.12), '#1a1c1e', o), s * 7.3, 3.0, -11.85); const b = part(-0.65, -1.5, 0.65, 1.5, 160, (c) => drawStatus(c, s, 0), { fog: 0, flash: 0 }); b.position.set(s * 7.3, 3.0, -11.78); g.add(b); sideB.push(b); }
  // wall clock (hands are meshes; setTime)
  const clock = makeClock(); clock.position.copy(BK.CLOCK); g.add(clock);
  // red alarm beacons on the walls
  const beacons = []; for (const [x, y, z, ry] of [[-8.25, 4.9, -9, Math.PI / 2], [8.25, 4.9, -9, -Math.PI / 2], [-8.25, 4.9, -3, Math.PI / 2], [8.25, 4.9, -3, -Math.PI / 2], [-3.4, 5.7, -11.8, 0], [3.4, 5.7, -11.8, 0], [-8.25, 4.9, 3, Math.PI / 2], [8.25, 4.9, 3, -Math.PI / 2]]) { const b = makeBeacon(); b.position.set(x, y, z); b.rotation.y = ry; g.add(b); beacons.push(b); }
  // operator consoles (two rows), chairs, screens (shared textures), lit buttons
  const scrA = part(-0.24, -0.17, 0.24, 0.17, 260, (c) => drawOpScreen(c, 1, 0), { fog: 0, flash: 0 });
  const scrB = part(-0.24, -0.17, 0.24, 0.17, 260, (c) => drawOpScreen(c, 2, 0), { fog: 0, flash: 0 });
  const desks = [], tops = [], chs = [], bks = [], legs = [], btn = [], btnC = [], papers = [];
  BK.ROWS.forEach((z, ri) => BK.STX.forEach((x, si) => {
    desks.push(M4(x, BK.ODESK / 2, z, 2.2, BK.ODESK, 0.9));
    tops.push(M4(x, BK.ODESK + 0.32, z - 0.28, 2.2, 0.64, 0.32, 0, 0.32));
    for (const dx of [-0.45, 0.45]) { const m = new THREE.Mesh(((si + ri) % 2 ? scrA : scrB).geometry, ((si + ri) % 2 ? scrA : scrB).material); m.position.set(x + dx, BK.ODESK + 0.36, z - 0.1); m.rotation.x = -0.32; g.add(m); }
    for (let k = 0; k < 10; k++) { btn.push(M4(x - 0.9 + k * 0.2, BK.ODESK + 0.02, z + 0.12, 0.08, 0.03, 0.06)); btnC.push(col(['#e8d070', '#7ad890', '#e8e8e0', '#d86a5a'][Math.floor(R() * 4)])); }
    if (R() < 0.6) papers.push(M4(x + (R() - 0.5) * 1.2, BK.ODESK + 0.005, z + 0.28, 0.3, 0.01, 0.22, R() - 0.5));
    for (const dx of [-0.5, 0.5]) { chs.push(M4(x + dx, BK.OSEAT - 0.04, z + 0.85, 0.48, 0.08, 0.46)); bks.push(M4(x + dx, BK.OSEAT + 0.36, z + 1.1, 0.48, 0.56, 0.07, 0, -0.1)); legs.push(M4(x + dx, BK.OSEAT / 2 - 0.04, z + 0.85, 0.05, BK.OSEAT - 0.08, 0.05)); }
  }));
  g.add(tinst(G.box(1, 1, 1), '#8a9286', desks, null, o));
  g.add(tinst(G.box(1, 1, 1), '#6a7468', tops, null, o));
  g.add(tinst(G.box(1, 1, 1), '#ffffff', btn, btnC, { outline: 0.2, fog: 0.3 }));
  g.add(tinst(G.box(1, 1, 1), '#f2eee2', papers, null, { outline: 0.2, fog: 0.3 }));
  g.add(tinst(rbox(1, 1, 1, 0.1), '#3a3e3a', chs, null, o)); g.add(tinst(rbox(1, 1, 1, 0.1), '#3a3e3a', bks, null, o)); g.add(tinst(G.box(1, 1, 1), '#5a5a5a', legs, null, o));
  // background operators (plain grey-green shirts, no badges), seated; their heads can turn (userData.head)
  const extras = []; const hairs = ['#2a2426', '#4a3a2c', '#6a5a4a', '#1d1a24', '#8a8478'];
  BK.ROWS.forEach((z, ri) => BK.STX.forEach((x, si) => { for (const dx of [-0.5, 0.5]) { const id = ri * 10 + si * 2 + (dx > 0); if (ri === 1 && si === 2) continue; if (R() < 0.25) continue; const e = makeExtra(300 + id, { coat: R() < 0.7 ? UNI : '#6a7466', trousers: '#3a3e38', hair: hairs[Math.floor(R() * hairs.length)] }); e.position.set(x + dx, 0, z + 0.85); e.rotation.y = Math.PI; e.userData.sit(); e.position.y += 0.06; g.add(e); extras.push(e); } }));
  // the raised duty platform: deck, steps, rail
  put(g, tmesh(G.box(9, BK.PLAT, 5.2), '#5a5e58', o), 0, BK.PLAT / 2, 1.3);
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) put(g, tmesh(G.box(1.2, BK.PLAT * (k + 1) / 3, 0.35), '#5a5e58', o), s * 5.1, BK.PLAT * (k + 1) / 6, -0.7 + k * 0.35 - 0.7);
  const rail = []; for (let i = 0; i <= 12; i++) rail.push(M4(-4.4 + i * 0.733, BK.PLAT + 0.5, BK.RAIL_Z, 0.05, 1.0, 0.05));
  rail.push(M4(0, BK.RAIL_Y, BK.RAIL_Z, 8.8, 0.07, 0.07)); rail.push(M4(0, BK.PLAT + 0.5, BK.RAIL_Z, 8.8, 0.04, 0.04));
  g.add(tinst(G.box(1, 1, 1), '#8a8c84', rail, null, { outline: 0.4, fog: 0.3 }));
  // the duty officer's desk: body, top, sloped panel with the screen + buttons, phone, cup, logbook, lamp
  const DY = BK.DESK_Y;
  put(g, tmesh(G.box(2.4, DY - BK.PLAT, 0.85), '#7a8478', o), 0, (DY + BK.PLAT) / 2, 0.2);
  put(g, tmesh(rbox(2.5, 0.05, 0.95, 0.02), '#9a9a8a', o), 0, DY, 0.2);
  put(g, tmesh(G.box(2.4, 0.6, 0.3), '#5e685c', o), 0, DY + 0.28, -0.18, 0.3, 0, 0);
  const dscr = part(-0.26, -0.18, 0.26, 0.18, 400, (c) => drawDeskScreen(c, 0), { fog: 0, flash: 0 }); dscr.position.set(0, DY + 0.3, -0.02); dscr.rotation.x = -0.3; g.add(dscr);
  const db = []; const dbc = []; for (let k = 0; k < 14; k++) { db.push(M4(-1.05 + (k % 7) * 0.12 + (k < 7 ? 0 : 1.4), DY + 0.2 + Math.floor((k % 14) / 7) * 0, -0.06 + (k < 7 ? 0 : 0), 0.07, 0.07, 0.03, 0, 0.3)); dbc.push(col(['#e8d070', '#7ad890', '#d86a5a', '#e8e8e0'][k % 4])); }
  g.add(tinst(G.box(1, 1, 1), '#ffffff', db, dbc, { outline: 0.2, fog: 0.3 }));
  const phone = makePhone(); phone.position.copy(BK.PHONE); phone.rotation.y = 0.25; g.add(phone);
  const cup = new THREE.Group(); put(cup, tmesh(G.cyl(0.045, 0.038, 0.1, 14), '#f2eee2', { outline: 0.4, fog: 0.3 }), 0, 0.05, 0); put(cup, tmesh(new THREE.TorusGeometry(0.03, 0.008, 6, 12), '#f2eee2', { outline: 0.3, fog: 0.3 }), 0.05, 0.055, 0, 0, 0, Math.PI / 2);
  put(cup, new THREE.Mesh(G.cyl(0.04, 0.04, 0.005, 14), glow('#4a2a1a')), 0, 0.09, 0); put(cup, tmesh(G.cyl(0.07, 0.07, 0.008, 16), '#f2eee2', { outline: 0.3, fog: 0.3 }), 0, 0.004, 0); cup.position.copy(BK.CUP); g.add(cup);
  const log = new THREE.Group(); put(log, tmesh(G.box(0.42, 0.03, 0.3), '#3a4a5a', { outline: 0.4, fog: 0.3 }), 0, 0.015, 0); put(log, tmesh(G.box(0.4, 0.012, 0.28), '#f2eee2', { outline: 0.2, fog: 0.3 }), 0, 0.034, 0); log.position.copy(BK.LOG); g.add(log);
  const pen = tmesh(G.cyl(0.006, 0.006, 0.14, 6), '#2a2a2a', { outline: 0.2, fog: 0.3 }); pen.position.copy(BK.LOG).add(V(0.12, 0.05, 0.02)); pen.rotation.set(Math.PI / 2, 0, 0.6); g.add(pen);
  put(g, tmesh(G.cyl(0.08, 0.1, 0.03, 12), '#2a2e2a', o), 1.0, DY + 0.015, 0.0); put(g, tmesh(G.cyl(0.012, 0.012, 0.4, 6), '#2a2e2a', o), 1.0, DY + 0.2, 0.0, 0, 0, 0.3); put(g, tmesh(G.cyl(0.05, 0.1, 0.1, 12, 1, true), '#3a5a3a', o), 0.93, DY + 0.38, 0.0, 0, 0, 0.9);
  // his chair
  const ch = new THREE.Group(); ch.position.copy(BK.SEAT); g.add(ch);
  put(ch, tmesh(rbox(0.52, 0.1, 0.5, 0.04), '#2a2e2a', o), 0, BK.SEAT_Y - BK.PLAT - 0.05, 0); put(ch, tmesh(rbox(0.52, 0.66, 0.08, 0.04), '#2a2e2a', o), 0, BK.SEAT_Y - BK.PLAT + 0.38, 0.28, -0.1, 0, 0); put(ch, tmesh(G.cyl(0.04, 0.04, 0.42, 8), '#5a5a60', o), 0, 0.22, 0);
  // the ground-radar console on the platform (right): scope + its chair
  put(g, tmesh(G.box(1.3, DY - BK.PLAT, 0.8), '#7a8478', o), BK.SCOPE.x, (DY + BK.PLAT) / 2, 0.3);
  put(g, tmesh(rbox(1.36, 0.05, 0.9, 0.02), '#9a9a8a', o), BK.SCOPE.x, DY, 0.3);
  put(g, tmesh(rbox(0.74, 0.74, 0.14, 0.04), '#2a2e34', o), BK.SCOPE.x, BK.SCOPE.y, BK.SCOPE.z - 0.06, -0.45, 0, 0);
  const scope = part(-0.32, -0.32, 0.32, 0.32, 480, (c) => drawEmptyScope(c, 0), { fog: 0, flash: 0 }); scope.position.copy(BK.SCOPE).add(V(0, 0.01, 0.02)); scope.rotation.x = -0.45; g.add(scope);
  const ch2 = ch.clone(); ch2.position.copy(BK.SCOPE_SEAT); g.add(ch2);
  // filing cabinets, a steel door with a wheel at the back, fire extinguisher, a coat rack
  const cab = []; for (let i = 0; i < 4; i++) cab.push(M4(-7.6, 0.7, 2 + i * 0.75, 0.6, 1.4, 0.7)); for (let i = 0; i < 3; i++) cab.push(M4(7.6, 0.7, -10.6 + i * 0.75, 0.6, 1.4, 0.7)); g.add(tinst(G.box(1, 1, 1), '#6a7262', cab, null, o));
  put(g, tmesh(G.box(1.6, 2.4, 0.2), STEEL, o), 4, 1.2, 6.85); put(g, tmesh(new THREE.TorusGeometry(0.3, 0.04, 6, 16), '#8a8a82', { outline: 0.4, fog: 0.3 }), 4, 1.3, 6.7);
  put(g, tmesh(G.cyl(0.08, 0.08, 0.5, 10), '#b83a2a', o), 3, 0.25, 6.7);
  g.userData = { map, banner, beacons, lamps, extras, dscr, scope, sideB, clock, phone, cup, log, ch };
  return g;
}
export function makeClock() {
  const g = new THREE.Group(), o = { outline: 0.5, fog: 0.3 };
  put(g, tmesh(G.cyl(0.55, 0.55, 0.08, 32), '#2a2a2a', o), 0, 0, 0, Math.PI / 2, 0, 0);
  put(g, tmesh(G.cyl(0.5, 0.5, 0.02, 32), '#eeeae0', { outline: 0, fog: 0.3 }), 0, 0, 0.045, Math.PI / 2, 0, 0);
  const tk = []; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; tk.push(M4(Math.sin(a) * 0.42, Math.cos(a) * 0.42, 0.06, 0.03, i % 3 ? 0.06 : 0.11, 0.01, 0, 0, -a)); } g.add(tinst(G.box(1, 1, 1), '#1a1a1a', tk, null, { outline: 0, fog: 0.3 }));
  const hand = (len, w, c, z) => { const p = new THREE.Group(); p.position.z = z; const m = new THREE.Mesh(G.box(w, len, 0.01), glow(c)); m.position.y = len / 2 - 0.04; p.add(m); g.add(p); return p; };
  const hh = hand(0.26, 0.04, '#1a1a1a', 0.07), mh = hand(0.38, 0.028, '#1a1a1a', 0.075), sh = hand(0.42, 0.012, '#c82a2a', 0.08);
  g.userData.setTime = (h, m, s) => { sh.rotation.z = -s / 60 * Math.PI * 2; mh.rotation.z = -(m + s / 60) / 60 * Math.PI * 2; hh.rotation.z = -((h % 12) + m / 60) / 12 * Math.PI * 2; };
  return g;
}
export function makeBeacon() {
  const g = new THREE.Group(), o = { outline: 0.4, fog: 0.3 };
  put(g, tmesh(G.box(0.3, 0.3, 0.1), '#3a3a3a', o), 0, 0, 0.05);
  const dome = new THREE.Mesh(G.sphere(0.14, 16, 10), glow('#5a1a14')); dome.position.set(0, 0, 0.2); dome.scale.set(1, 1.2, 1); g.add(dome);
  const halo = new THREE.Mesh(G.sphere(0.6, 16, 10), glow('#ff2a1a', 0.0, true)); halo.position.copy(dome.position); g.add(halo);
  const beam = new THREE.Mesh(new THREE.ConeGeometry(0.9, 3.2, 16, 1, true), glow('#ff3a2a', 0.0, true)); beam.geometry.translate(0, -1.6, 0); beam.position.copy(dome.position); g.add(beam);
  g.userData.set = (tv, on) => { const s = 0.5 + 0.5 * Math.sin(tv * 9); dome.material.color.set(on ? (s > 0.4 ? '#ff3a24' : '#a82018') : '#5a1a14'); halo.material.opacity = on ? 0.15 + 0.25 * s : 0; beam.material.opacity = on ? 0.06 * s : 0; beam.rotation.set(Math.PI / 2, 0, tv * 6); };
  return g;
}
// a desk telephone with a handset (userData.handset, local rest pose) and a coiled cord (userData.cord(worldEnd))
export function makePhone() {
  const g = new THREE.Group(), o = { outline: 0.4, fog: 0.3 };
  put(g, tmesh(rbox(0.24, 0.08, 0.22, 0.03), '#e8e2cc', o), 0, 0.04, 0);
  put(g, tmesh(rbox(0.2, 0.05, 0.12, 0.02), '#e8e2cc', o), 0, 0.09, -0.02, -0.25, 0, 0);
  put(g, tmesh(G.cyl(0.055, 0.055, 0.01, 18), '#2a2a2a', o), 0, 0.12, 0.05, -0.25, 0, 0);
  const handset = new THREE.Group(); g.add(handset);
  put(handset, tmesh(rbox(0.24, 0.035, 0.05, 0.015), '#e8e2cc', o), 0, 0, 0);
  for (const s of [-1, 1]) put(handset, tmesh(G.cyl(0.032, 0.028, 0.04, 12), '#e8e2cc', o), s * 0.11, -0.025, 0);
  const REST = { pos: V(0, 0.145, 0.0), rot: new THREE.Euler(0, 0, 0) };
  handset.position.copy(REST.pos);
  const cordMat = tmesh(G.box(0.01, 0.01, 0.01), '#e8e2cc', { outline: 0.3, fog: 0.3 }).children[0].material;
  let cordMesh = null;
  // coil from the phone's side to the handset's end (world end point): helix along a sagging curve
  g.userData = { handset, REST,
    rest() { handset.position.copy(REST.pos); handset.rotation.copy(REST.rot); handset.updateMatrixWorld(true); this.cord(handset.localToWorld(V(-0.12, -0.02, 0))); },
    cord(endW) {
      g.updateMatrixWorld(true);
      const a = g.localToWorld(V(-0.13, 0.03, 0.02)), b = endW.clone();
      const mid = a.clone().lerp(b, 0.5).add(V(0, -0.12 - a.distanceTo(b) * 0.2, 0));
      const base = new THREE.QuadraticBezierCurve3(a, mid, b);
      const pts = []; const N = 140, turns = 30;
      for (let i = 0; i <= N; i++) { const u = i / N, p = base.getPoint(u), tg = base.getTangent(u); const n1 = V(0, 1, 0).cross(tg).normalize(); if (n1.lengthSq() < 0.1) n1.set(1, 0, 0); const n2 = tg.clone().cross(n1).normalize(); const ang = u * turns * Math.PI * 2; pts.push(p.add(n1.multiplyScalar(Math.cos(ang) * 0.008)).add(n2.multiplyScalar(Math.sin(ang) * 0.008))); }
      const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), N * 2, 0.003, 5, false);
      if (!cordMesh) { cordMesh = new THREE.Mesh(geo, cordMat); cordMesh.frustumCulled = false; g.parent ? g.parent.add(cordMesh) : g.add(cordMesh); } else { cordMesh.geometry.dispose(); cordMesh.geometry = geo; }
      // cordMesh lives in the parent's space: convert world points to parent local
      if (cordMesh.parent) { cordMesh.parent.updateMatrixWorld(true); const inv = cordMesh.parent.matrixWorld.clone().invert(); cordMesh.matrix.copy(inv); cordMesh.matrixAutoUpdate = false; }
    },
  };
  return g;
}

// ----- canvas drawings (y up) -----
function land(c, pts) { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); c.stroke(); }
// generic world map (no borders, no names): left landmass (west), big right landmass (east); satellite tracks; missile
// marks; st = { n: launch marks 0..5, ghost: 0..1 (the hundreds a real attack would show), what: 0..1 (dim arcs), alarm }
export const LAUNCH_PT = [-3.4, 0.55];
export function drawWarMap(c, st = {}) {
  const n = st.n || 0, alarm = st.alarm || 0;
  c.fillStyle = alarm ? '#1e1414' : '#0c1c1a'; c.fillRect(-6, -2.1, 12, 4.2);
  c.strokeStyle = alarm ? '#3a2422' : '#173a30'; c.lineWidth = 0.012;
  for (let x = -6; x <= 6; x += 0.5) { c.beginPath(); c.moveTo(x, -2.1); c.lineTo(x, 2.1); c.stroke(); }
  for (let y = -2; y <= 2.1; y += 0.5) { c.beginPath(); c.moveTo(-6, y); c.lineTo(6, y); c.stroke(); }
  c.fillStyle = alarm ? '#3a2a26' : '#1d3a30'; c.strokeStyle = alarm ? '#8a5a4a' : '#4a9a6a'; c.lineWidth = 0.03;
  land(c, [[-5.4, 1.5], [-4.2, 1.8], [-2.9, 1.6], [-2.2, 1.1], [-2.6, 0.6], [-2.4, 0.1], [-3.0, -0.2], [-3.4, -0.7], [-3.0, -1.0], [-2.6, -1.8], [-3.1, -1.9], [-3.6, -1.2], [-3.9, -0.4], [-4.6, 0.1], [-5.0, 0.8]]);
  land(c, [[-0.9, 1.7], [0.6, 1.9], [2.4, 1.85], [4.4, 1.6], [5.6, 1.2], [5.2, 0.5], [4.4, 0.2], [3.8, -0.4], [3.0, -0.1], [2.2, -0.5], [1.4, -0.2], [0.6, -0.4], [0.0, -1.6], [-0.5, -1.4], [-0.6, -0.4], [-1.0, 0.3], [-0.6, 0.9], [-1.1, 1.2]]);
  land(c, [[4.6, -1.0], [5.4, -1.1], [5.5, -1.6], [4.8, -1.7]]);
  // satellite tracks (dashed sine orbits) with the satellites on them
  c.setLineDash([0.08, 0.06]); c.lineWidth = 0.02;
  for (let k = 0; k < 3; k++) { c.strokeStyle = alarm ? '#c8786a' : '#6ad89a'; c.beginPath(); for (let i = 0; i <= 120; i++) { const x = -6 + i / 10, y = 1.2 * Math.sin(x * 0.7 + k * 2.1) + k * 0.15 - 0.1; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); }
  c.setLineDash([]);
  for (let k = 0; k < 3; k++) { const x = -3.8 + k * 3.6, y = 1.2 * Math.sin(x * 0.7 + k * 2.1) + k * 0.15 - 0.1; c.fillStyle = '#e8fff0'; c.beginPath(); c.arc(x, y, 0.07, 0, 6.3); c.fill(); }
  // the dim "what if" arcs (east -> west), no explosions
  if (st.what > 0) { const R = rng(41); c.lineWidth = 0.014; const m = Math.floor(160 * st.what); for (let i = 0; i < m; i++) { const ax = 0.2 + R() * 5, ay = -0.2 + R() * 1.8, bx = -5 + R() * 2.6, by = -1 + R() * 2.6; c.strokeStyle = `rgba(255,${90 + Math.floor(R() * 60)},60,${0.12 + R() * 0.18})`; c.beginPath(); c.moveTo(ax, ay); c.quadraticCurveTo((ax + bx) / 2, 2.4, bx, by); c.stroke(); } }
  // ghost marks: what hundreds would look like (outlined, faint)
  if (st.ghost > 0) { const R = rng(43); c.strokeStyle = `rgba(255,120,100,${0.5 * st.ghost})`; c.lineWidth = 0.012; for (let i = 0; i < 220; i++) { const x = -5.2 + R() * 3, y = -0.6 + R() * 2.2; c.beginPath(); c.arc(x, y, 0.035, 0, 6.3); c.stroke(); } }
  // launch marks: red triangles with a short climbing arc
  const P = [[0, 0], [0.25, 0.18], [-0.22, 0.2], [0.12, -0.2], [-0.1, -0.18]];
  for (let i = 0; i < n; i++) { const x = LAUNCH_PT[0] + P[i][0], y = LAUNCH_PT[1] + P[i][1]; c.strokeStyle = 'rgba(255,80,60,0.9)'; c.lineWidth = 0.025; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 0.4, y + 0.9, x + 1.1, y + 1.2); c.stroke(); c.fillStyle = '#ff4a34'; c.beginPath(); c.moveTo(x, y + 0.09); c.lineTo(x - 0.08, y - 0.06); c.lineTo(x + 0.08, y - 0.06); c.closePath(); c.fill(); c.strokeStyle = 'rgba(255,90,70,0.6)'; c.lineWidth = 0.015; c.beginPath(); c.arc(x, y, 0.16, 0, 6.3); c.stroke(); }
}
export function drawBanner(c, on) {
  c.fillStyle = on ? '#e82a1e' : '#3a1210'; c.fillRect(-1.6, -0.4, 3.2, 0.8);
  c.strokeStyle = on ? '#ffd0c0' : '#5a2a24'; c.lineWidth = 0.03; c.strokeRect(-1.52, -0.32, 3.04, 0.64);
  txt(c, 'LAUNCH', 0, -0.02, 0.5, on ? '#fff4ec' : '#6a2a24', '900 100px Poppins');
}
export function drawStatus(c, s, alarm) {
  c.fillStyle = '#0c1412'; c.fillRect(-0.65, -1.5, 1.3, 3);
  const R = rng(s > 0 ? 3 : 4);
  for (let i = 0; i < 14; i++) { const y = 1.3 - i * 0.2, on = alarm && i < 5; c.fillStyle = on ? '#ff4a34' : i % 3 ? '#3a7a5a' : '#c8b860'; c.beginPath(); c.arc(-0.5, y, 0.05, 0, 6.3); c.fill(); c.fillStyle = on ? 'rgba(255,90,70,0.8)' : 'rgba(120,220,160,0.6)'; c.fillRect(-0.38, y - 0.03, 0.2 + R() * 0.7, 0.06); }
}
export function drawOpScreen(c, v, alarm) {
  c.fillStyle = alarm ? '#1a0a08' : '#0a1410'; c.fillRect(-0.24, -0.17, 0.48, 0.34);
  const R = rng(v + 20); c.fillStyle = alarm ? '#ff7a5a' : '#7af0a8';
  for (let i = 0; i < 8; i++) { c.globalAlpha = 0.5 + R() * 0.5; c.fillRect(-0.2, 0.12 - i * 0.034, 0.05 + R() * 0.22, 0.012); c.fillRect(0.08, 0.12 - i * 0.034, 0.03 + R() * 0.08, 0.012); }
  c.globalAlpha = 1;
}
export function drawDeskScreen(c, mode) {
  c.fillStyle = mode ? '#2a0806' : '#0a1410'; c.fillRect(-0.26, -0.18, 0.52, 0.36);
  if (!mode) { const R = rng(9); c.fillStyle = '#7af0a8'; for (let i = 0; i < 9; i++) { c.globalAlpha = 0.5 + R() * 0.5; c.fillRect(-0.22, 0.14 - i * 0.034, 0.05 + R() * 0.3, 0.013); } c.globalAlpha = 1; return; }
  c.fillStyle = '#e82a1e'; c.fillRect(-0.22, 0.02, 0.44, 0.13);
  txt(c, 'LAUNCH', 0, 0.085, 0.1, '#fff4ec', '900 100px Poppins');
  c.fillStyle = '#ff7a5a'; const R = rng(10); for (let i = 0; i < 4; i++) c.fillRect(-0.22, -0.04 - i * 0.034, 0.08 + R() * 0.28, 0.013);
}
// ground radar scope: rings, a sweep at angle a, a little ground clutter in the middle, NO targets
export function drawEmptyScope(c, a) {
  c.fillStyle = '#0a1a14'; c.fillRect(-0.32, -0.32, 0.64, 0.64);
  c.fillStyle = '#0f2a20'; c.beginPath(); c.arc(0, 0, 0.3, 0, 6.3); c.fill();
  c.strokeStyle = '#2a6a4a'; c.lineWidth = 0.003; for (const rr of [0.075, 0.15, 0.225, 0.3]) { c.beginPath(); c.arc(0, 0, rr, 0, 6.3); c.stroke(); }
  c.beginPath(); c.moveTo(-0.3, 0); c.lineTo(0.3, 0); c.moveTo(0, -0.3); c.lineTo(0, 0.3); c.stroke();
  for (let i = 0; i < 26; i++) { const da = i / 26 * 0.9; c.fillStyle = `rgba(122,240,168,${0.28 * (1 - i / 26)})`; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 0.3, a - da - 0.04, a - da); c.closePath(); c.fill(); }
  c.strokeStyle = '#a8ffc8'; c.lineWidth = 0.006; c.beginPath(); c.moveTo(0, 0); c.lineTo(0.3 * Math.cos(a), 0.3 * Math.sin(a)); c.stroke();
  const R = rng(17); c.fillStyle = 'rgba(122,240,168,0.5)'; for (let i = 0; i < 18; i++) { const r = R() * 0.05, t = R() * 6.3; c.fillRect(r * Math.cos(t), r * Math.sin(t), 0.006, 0.006); }
}

// ===================== OUTSIDE: autumn night, the bunker mound, antenna masts, a radar dish, forest, far city glow =====================
// The bunker portal faces +z at OUT.DOOR. The radar dish stands at OUT.RADAR. Terrain y from OUT.h(x, z).
export const OUT = { DOOR: V(0, 0, 9.2), RADAR: V(30, 0, 30), h: (x, z) => 0.6 * Math.sin(x * 0.03) * Math.cos(z * 0.025) + Math.max(0, Math.hypot(x, z) - 140) * 0.05 };
export function makeOutside() {
  const g = new THREE.Group(), R = rng(707), o = { outline: 1.0, fog: 0.8 };
  const geo = new THREE.PlaneGeometry(2400, 2400, 120, 120); geo.rotateX(-Math.PI / 2);
  const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, OUT.h(p.getX(i), p.getZ(i)));
  geo.computeVertexNormals(); g.add(tmesh(geo, '#3a3e2c', { outline: 0, fog: 0.9 }));
  // road to the portal
  put(g, tmesh(G.box(6, 0.05, 220), '#4a4a46', { outline: 0, fog: 0.9 }), 0, 0.04, 120);
  // the bunker: an earth mound with a concrete portal, steel blast door, lamp, wing walls
  put(g, tmesh(G.sphere(1, 32, 16), '#3e4a30', { outline: 1.2, fog: 0.8 }), 0, -2, -6, 0, 0, 0, 22, 9.5, 16);
  put(g, tmesh(G.box(12, 5.2, 4), CONC, o), 0, 2.6, 7.2);
  for (const s of [-1, 1]) put(g, tmesh(G.box(0.8, 3.2, 7), CONC2, o), s * 7.6, 1.6, 9.6, 0, s * 0.35, 0);
  put(g, tmesh(G.box(4.4, 3.6, 0.3), '#4a4e4a', o), 0, 1.8, 9.25);
  const rib = []; for (let i = 0; i < 6; i++) rib.push(M4(-1.8 + i * 0.72, 1.8, 9.42, 0.12, 3.4, 0.08)); g.add(tinst(G.box(1, 1, 1), '#3a3e3a', rib, null, o));
  const lamp = new THREE.Mesh(G.sphere(0.25, 12, 8), glow('#ffe0a0')); lamp.position.set(0, 4.1, 9.5); g.add(lamp);
  const pool = new THREE.Mesh(new THREE.CircleGeometry(7, 32), glow('#ffd890', 0.18, true)); pool.rotation.x = -Math.PI / 2; pool.position.set(0, 0.08, 12); g.add(pool);
  const lcone = new THREE.Mesh(new THREE.ConeGeometry(4, 4.2, 24, 1, true), glow('#ffe0a0', 0.07, true)); lcone.position.set(0, 2.0, 10.6); g.add(lcone);
  // vents + small blockhouses on the mound
  for (const [x, z] of [[-6, -4], [5, -8], [-2, -14]]) { put(g, tmesh(G.cyl(0.6, 0.6, 2.4, 12), CONC2, o), x, OUT.h(x, z) + 7.6 - Math.hypot(x / 22, (z + 6) / 16) * 6, z); }
  // antenna masts (lattice) with red top lights + wires
  const lat = [], tops = [];
  for (const [mx, mz, H] of [[-28, -22, 38], [26, -30, 44], [40, 10, 32], [-38, 18, 30]]) {
    const y0 = OUT.h(mx, mz);
    for (const [dx, dz] of [[-0.6, -0.6], [0.6, -0.6], [0.6, 0.6], [-0.6, 0.6]]) lat.push(M4(mx + dx, y0 + H / 2, mz + dz, 0.12, H, 0.12));
    for (let k = 0; k < H / 2.4; k++) { const y = y0 + 1 + k * 2.4; lat.push(M4(mx, y, mz - 0.6, 1.3, 0.08, 0.08, 0, 0, k % 2 ? 0.8 : -0.8)); lat.push(M4(mx, y, mz + 0.6, 1.3, 0.08, 0.08, 0, 0, k % 2 ? -0.8 : 0.8)); lat.push(M4(mx - 0.6, y, mz, 0.08, 0.08, 1.3, 0, k % 2 ? 0.8 : -0.8)); lat.push(M4(mx + 0.6, y, mz, 0.08, 0.08, 1.3, 0, k % 2 ? -0.8 : 0.8)); }
    for (let k = 0; k < 3; k++) lat.push(M4(mx, y0 + H - 2 - k * 4, mz, 6 - k, 0.1, 0.1));
    tops.push(V(mx, y0 + H + 0.4, mz));
  }
  g.add(tinst(G.box(1, 1, 1), '#6a6e70', lat, null, { outline: 0.6, fog: 0.8 }));
  const topL = tops.map((t) => { const m = new THREE.Mesh(G.sphere(0.35, 10, 8), glow('#ff4a34')); m.position.copy(t); g.add(m); const h = new THREE.Mesh(G.sphere(1.6, 10, 8), glow('#ff4a34', 0.25, true)); h.position.copy(t); g.add(h); return [m, h]; });
  // the big ground radar: lattice tower + a curved dish that turns (userData.dish.rotation.y)
  const rd = new THREE.Group(); rd.position.set(OUT.RADAR.x, OUT.h(OUT.RADAR.x, OUT.RADAR.z), OUT.RADAR.z); g.add(rd);
  const rl = []; for (const [dx, dz] of [[-2, -2], [2, -2], [2, 2], [-2, 2]]) rl.push(M4(dx * 0.8, 6, dz * 0.8, 0.25, 12, 0.25, 0, dz * 0.04, -dx * 0.04));
  for (let k = 0; k < 5; k++) { const y = 1 + k * 2.4; for (const s of [-1, 1]) { rl.push(M4(0, y, s * 1.6, 3.4, 0.15, 0.15, 0, 0, (k % 2 ? 0.6 : -0.6))); rl.push(M4(s * 1.6, y, 0, 0.15, 0.15, 3.4, 0, (k % 2 ? 0.6 : -0.6))); } }
  rd.add(tinst(G.box(1, 1, 1), '#7a7e80', rl, null, { outline: 0.8, fog: 0.8 }));
  put(rd, tmesh(G.cyl(1.4, 1.6, 1.2, 16), '#5a5e60', o), 0, 12.4, 0);
  const dish = new THREE.Group(); dish.position.y = 13.2; rd.add(dish);
  const dg = new THREE.SphereGeometry(10, 32, 12, -0.9, 1.8, Math.PI / 2 - 0.45, 0.9); const dm = tmesh(dg, '#c8ccc8', { outline: 1, fog: 0.8, side: THREE.DoubleSide }); dm.position.z = 9; dm.rotation.y = Math.PI; dish.add(dm);
  const ribs = []; for (let i = 0; i < 9; i++) ribs.push(M4(-7 + i * 1.75, 0.6, -0.6, 0.12, 4.6, 0.12)); ribs.push(M4(0, 0.6, -0.8, 15, 0.14, 0.14)); dish.add(tinst(G.box(1, 1, 1), '#8a8e90', ribs, null, { outline: 0.6, fog: 0.8 }));
  put(dish, tmesh(G.cyl(0.15, 0.15, 5, 8), '#6a6e70', o), 0, 0.6, 2.4, Math.PI / 2, 0, 0);
  // fence + lamp posts
  const fen = []; for (let i = 0; i < 64; i++) { const a = i / 64 * Math.PI * 2, r = 58; const x = Math.cos(a) * r, z = Math.sin(a) * r; if (Math.abs(x) < 5 && z > 0) continue; fen.push(M4(x, OUT.h(x, z) + 1.2, z, 0.12, 2.4, 0.12)); }
  g.add(tinst(G.box(1, 1, 1), '#5a5a56', fen, null, { outline: 0.5, fog: 0.85 }));
  const posts = []; const plights = []; for (const [x, z] of [[-5, 22], [5, 40], [-5, 58], [12, -2], [-14, 4]]) { posts.push(M4(x, 3, z, 0.12, 6, 0.12)); const m = new THREE.Mesh(G.sphere(0.22, 10, 8), glow('#ffe0a0')); m.position.set(x, 6.1, z); g.add(m); plights.push(m); }
  g.add(tinst(G.box(1, 1, 1), '#3a3a3a', posts, null, { outline: 0.5, fog: 0.85 }));
  // forest: pines and autumn birches outside the fence
  const trunk = [], cone1 = [], cone2 = [], ccol = [], btr = [], bcr = [], bcol = [];
  const greens = ['#1e3a2e', '#24443a', '#1a3328', '#2a4a3a'], golds = ['#c89a3a', '#d8a848', '#b8822a', '#a89a3a', '#8a6a2a'];
  let tries = 0;
  while (trunk.length + btr.length < 1500 && tries++ < 30000) {
    const r = 64 + Math.pow(R(), 0.7) * 520, a = R() * Math.PI * 2, x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (Math.abs(x) < 9 && z > 0) continue; // the road
    const y = OUT.h(x, z), s = 1.4 + R() * 1.4;
    if (R() < 0.62) { trunk.push(M4(x, y + 1.5 * s, z, s, 3 * s, s)); cone1.push(M4(x, y + 4.4 * s, z, 2.3 * s, 5 * s, 2.3 * s, R() * 6)); cone2.push(M4(x, y + 7.6 * s, z, 1.5 * s, 3.6 * s, 1.5 * s, R() * 6)); ccol.push(col(greens[Math.floor(R() * 4)])); }
    else { btr.push(M4(x, y + 3.2 * s, z, s * 0.7, 6.4 * s, s * 0.7)); for (let k = 0; k < 3; k++) { bcr.push(M4(x + (R() - 0.5) * 2 * s, y + (5 + k * 1.3 + R()) * s, z + (R() - 0.5) * 2 * s, 1.6 * s, 1.4 * s, 1.6 * s)); bcol.push(col(golds[Math.floor(R() * golds.length)])); } }
  }
  g.add(tinst(G.cyl(0.18, 0.28, 1, 6), '#3a2a22', trunk, null, { outline: 0.6, fog: 0.85 }));
  const cone = G.cyl(0, 1, 1, 8);
  g.add(tinst(cone, '#ffffff', cone1, ccol, { outline: 0.9, fog: 0.85 })); g.add(tinst(cone, '#ffffff', cone2, ccol, { outline: 0.9, fog: 0.85 }));
  g.add(tinst(G.cyl(0.14, 0.18, 1, 6), '#e8e4da', btr, null, { outline: 0.6, fog: 0.85 }));
  g.add(tinst(G.sphere(1, 10, 8), '#ffffff', bcr, bcol, { outline: 0.8, fog: 0.85 }));
  // fallen leaves on the ground near the portal
  const lv = [], lvc = []; for (let i = 0; i < 260; i++) { const x = (R() - 0.5) * 40, z = 4 + R() * 40; lv.push(M4(x, OUT.h(x, z) + 0.06, z, 0.25, 0.02, 0.18, R() * 6)); lvc.push(col(golds[Math.floor(R() * golds.length)])); }
  g.add(tinst(G.box(1, 1, 1), '#ffffff', lv, lvc, { outline: 0, fog: 0.85 }));
  // the far city glow on the horizon (north-east) + window dots
  const cg = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12), glow('#ffb070', 0.22, true)); cg.scale.set(900, 70, 200); cg.position.set(600, 0, -1100); g.add(cg);
  const cp = []; const cc = []; for (let i = 0; i < 900; i++) { const a = -1.2 + R() * 0.7, r = 1150 + R() * 200; cp.push(Math.cos(a) * r, 2 + R() * 18, Math.sin(a) * r); const b = 0.7 + R() * 0.3; cc.push(1 * b, 0.8 * b, 0.5 * b); }
  const cgeo = new THREE.BufferGeometry(); cgeo.setAttribute('position', new THREE.Float32BufferAttribute(cp, 3)); cgeo.setAttribute('color', new THREE.Float32BufferAttribute(cc, 3));
  g.add(new THREE.Points(cgeo, new THREE.PointsMaterial({ size: 2, sizeAttenuation: false, vertexColors: true, fog: false })));
  g.userData = { dish, rd, topL, lamp, pool, lcone, plights };
  return g;
}

// ===================== ORBIT: a generic early-warning satellite (no markings) =====================
export function makeSatellite() {
  const g = new THREE.Group(), o = { outline: 0.6, fog: 0 };
  put(g, tmesh(G.cyl(0.7, 0.7, 2.6, 16), '#c9a03a', o), 0, 0, 0, Math.PI / 2, 0, 0);
  for (let i = 0; i < 6; i++) put(g, tmesh(G.cyl(0.71, 0.71, 0.05, 16), '#9a7426', { outline: 0.2, fog: 0 }), 0, 0, -1.1 + i * 0.44, Math.PI / 2, 0, 0);
  put(g, tmesh(G.cyl(0.45, 0.55, 1.4, 16), '#d8d8d0', o), 0, 0, -1.9, Math.PI / 2, 0, 0);
  put(g, new THREE.Mesh(G.cyl(0.4, 0.4, 0.02, 16), glow('#1a2a3a')), 0, 0, -2.61, Math.PI / 2, 0, 0);
  const panelTex = part(-2.4, -0.7, 2.4, 0.7, 120, (c) => { c.fillStyle = '#1e2e5a'; c.fillRect(-2.4, -0.7, 4.8, 1.4); c.strokeStyle = '#7a8ab8'; c.lineWidth = 0.02; for (let x = -2.4; x <= 2.4; x += 0.3) { c.beginPath(); c.moveTo(x, -0.7); c.lineTo(x, 0.7); c.stroke(); } for (let y = -0.7; y <= 0.7; y += 0.35) { c.beginPath(); c.moveTo(-2.4, y); c.lineTo(2.4, y); c.stroke(); } }, { fog: 0, flash: 0 });
  for (const s of [-1, 1]) { const p = new THREE.Mesh(panelTex.geometry, panelTex.material); p.material.side = THREE.DoubleSide; p.position.set(s * 3.4, 0, 0.3); p.rotation.x = -Math.PI / 2; g.add(p); put(g, tmesh(G.box(4.9, 0.06, 1.5), '#2a2a34', { outline: 0.5, fog: 0 }), s * 3.4, -0.04, 0.3); put(g, tmesh(G.cyl(0.05, 0.05, 1.0, 6), '#aaaaaa', o), s * 0.95, 0, 0.3, 0, 0, Math.PI / 2); }
  put(g, tmesh(G.cyl(0.02, 0.02, 1.2, 6), '#cccccc', o), 0, 0.9, 1.0); put(g, tmesh(G.sphere(0.35, 16, 8, ), '#e8e8e0', o), 0, 1.5, 1.0, 0, 0, 0, 1, 0.3, 1);
  return g;
}

// ===================== HIGH CLOUDS lit by a low sun (glints = the false "launches") =====================
export function makeCloudSea() {
  const g = new THREE.Group(), R = rng(919);
  const m = [], c = []; const cols = ['#f6efe6', '#f2e2d2', '#e8d8cc', '#f8f2ea', '#dccfc8'];
  for (let i = 0; i < 1400; i++) { const x = (R() - 0.5) * 3000, z = -R() * 3000 + 300, s = 30 + R() * 70; m.push(M4(x, (R() - 0.5) * 12, z, s * (1.4 + R()), s * 0.4, s * (1 + R()))); c.push(col(cols[Math.floor(R() * cols.length)])); }
  g.add(tinst(G.sphere(1, 14, 10), '#ffffff', m, c, { outline: 1.2, fog: 0.7 }));
  const tall = []; const tc = []; for (let i = 0; i < 40; i++) { const x = (R() - 0.5) * 2400, z = -200 - R() * 2400, s = 60 + R() * 80; for (let k = 0; k < 4; k++) { tall.push(M4(x + (R() - 0.5) * s, 10 + k * s * 0.45, z + (R() - 0.5) * s, s * 0.8, s * 0.55, s * 0.8)); tc.push(col(cols[(i + k) % 5])); } }
  g.add(tinst(G.sphere(1, 14, 10), '#ffffff', tall, tc, { outline: 1.2, fog: 0.7 }));
  // glints: bright additive flares on the cloud tops, toward the sun (userData.glint(tv, k))
  const gl = []; for (let i = 0; i < 9; i++) { const f = new THREE.Mesh(G.sphere(1, 12, 8), glow('#fff6d8', 0.0, true)); f.position.set(-260 + R() * 520, 40 + R() * 30, -520 - R() * 700); f.userData.s = 40 + R() * 40; g.add(f); gl.push(f); }
  g.userData = { gl, glint: (tv, k) => gl.forEach((f, i) => { const fl = 0.5 + 0.5 * Math.sin(tv * (2 + i * 0.7) + i); f.material.opacity = k * (0.35 + 0.5 * fl); f.scale.setScalar(f.userData.s * (0.7 + 0.5 * fl)); }) };
  return g;
}

// ===================== A MODEST FLAT (later years): sofa, armchair, shelves, wall rug, old TV, window to the night blocks =====================
// The sofa stands against the back wall (z -1.9), facing +z; seat top y FL.SEAT_Y at FL.SOFA. Window on the right wall.
export const FL = { SOFA: V(-0.2, 0, -1.45), SEAT_Y: 0.46, TABLE: V(-0.2, 0.5, -0.4), WIN: V(2.45, 1.45, 0.2), SILL_Y: 0.98 };
export function makeFlat() {
  const g = new THREE.Group(), o = { outline: 0.5, fog: 0.15 }, R = rng(1212);
  put(g, tmesh(G.box(5.2, 0.08, 4.6), '#8a6a4a', o), 0, -0.04, 0);
  const boards = []; for (let i = 0; i < 12; i++) boards.push(M4(-2.6 + i * 0.44 + 0.22, 0.003, 0, 0.02, 0.005, 4.6)); g.add(tinst(G.box(1, 1, 1), '#6a4e36', boards, null, { outline: 0, fog: 0.15 }));
  put(g, tmesh(G.box(5.2, 0.08, 4.6), '#e8e0d0', o), 0, 2.74, 0);
  const wp = part(-2.6, 0, 2.6, 2.7, 80, (c) => { c.fillStyle = '#c8b894'; c.fillRect(-2.6, 0, 5.2, 2.7); c.fillStyle = '#b8a47c'; for (let x = -2.6; x < 2.6; x += 0.24) c.fillRect(x, 0, 0.08, 2.7); }, { fog: 0.1, flash: 0 });
  wp.position.set(0, 0, -2.29); g.add(wp);
  put(g, tmesh(G.box(5.2, 2.8, 0.1), '#c8b894', o), 0, 1.35, -2.35);
  put(g, tmesh(G.box(0.1, 2.8, 4.6), '#c4b490', o), -2.6, 1.35, 0); put(g, tmesh(G.box(0.1, 2.8, 4.6), '#c4b490', o), 2.6, 1.35, 0);
  // wall rug above the sofa (geometric pattern, no symbols)
  const rug = part(-1.1, -0.75, 1.1, 0.75, 160, (c) => { c.fillStyle = '#7a2a24'; c.fillRect(-1.1, -0.75, 2.2, 1.5); c.strokeStyle = '#d8b060'; c.lineWidth = 0.04; c.strokeRect(-1.0, -0.65, 2.0, 1.3); c.fillStyle = '#2a3a5a'; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * 0.38, 0.3); c.lineTo(i * 0.38 + 0.16, 0); c.lineTo(i * 0.38, -0.3); c.lineTo(i * 0.38 - 0.16, 0); c.closePath(); c.fill(); } c.fillStyle = '#d8b060'; for (let i = -2; i <= 2; i++) { c.beginPath(); c.arc(i * 0.38, 0, 0.05, 0, 6.3); c.fill(); } }, { fog: 0.1, flash: 0 });
  rug.position.set(-0.2, 1.65, -2.27); g.add(rug);
  // sofa
  const S = FL.SOFA; put(g, tmesh(rbox(2.0, 0.24, 0.8, 0.06), '#5a6a4a', o), S.x, FL.SEAT_Y - 0.12, S.z); put(g, tmesh(rbox(2.0, 0.22, 0.7, 0.05), '#4a5a3a', o), S.x, 0.17, S.z);
  put(g, tmesh(rbox(2.0, 0.6, 0.2, 0.06), '#5a6a4a', o), S.x, FL.SEAT_Y + 0.25, S.z - 0.38, -0.1, 0, 0); for (const s of [-1, 1]) put(g, tmesh(rbox(0.18, 0.62, 0.8, 0.06), '#4e5e40', o), S.x + s * 1.06, 0.34, S.z);
  put(g, tmesh(rbox(0.4, 0.36, 0.14, 0.06), '#c8a060', o), S.x + 0.7, FL.SEAT_Y + 0.16, S.z - 0.2, -0.2, 0, 0.1);
  // coffee table with a teacup, a newspaper (no readable text), glasses
  put(g, tmesh(rbox(1.0, 0.05, 0.55, 0.02), '#6a4a32', o), FL.TABLE.x, FL.TABLE.y - 0.025, FL.TABLE.z); for (const [dx, dz] of [[-0.42, -0.22], [0.42, -0.22], [0.42, 0.22], [-0.42, 0.22]]) put(g, tmesh(G.cyl(0.025, 0.02, 0.47, 6), '#5a3a26', o), FL.TABLE.x + dx, 0.24, FL.TABLE.z + dz);
  put(g, tmesh(G.cyl(0.04, 0.032, 0.07, 12), '#f2eee2', o), FL.TABLE.x + 0.25, FL.TABLE.y + 0.035, FL.TABLE.z); put(g, tmesh(G.cyl(0.065, 0.065, 0.006, 14), '#f2eee2', o), FL.TABLE.x + 0.25, FL.TABLE.y + 0.003, FL.TABLE.z);
  put(g, tmesh(G.box(0.36, 0.01, 0.26), '#e8e4d8', o), FL.TABLE.x - 0.2, FL.TABLE.y + 0.005, FL.TABLE.z + 0.05, 0, 0.2, 0);
  // armchair (right), standing lamp (left, glowing shade)
  put(g, tmesh(rbox(0.8, 0.24, 0.75, 0.06), '#7a4a3a', o), 1.6, 0.34, -1.2, 0, -0.5, 0); put(g, tmesh(rbox(0.8, 0.6, 0.18, 0.06), '#7a4a3a', o), 1.78, 0.72, -1.5, -0.1, -0.5, 0);
  put(g, tmesh(G.cyl(0.02, 0.02, 1.5, 6), '#3a3a3a', o), -1.75, 0.75, -1.8); const shade = new THREE.Mesh(G.cyl(0.14, 0.24, 0.3, 14, 1, true), glow('#ffd88a')); shade.material.side = THREE.DoubleSide; shade.position.set(-1.75, 1.6, -1.8); g.add(shade);
  const lampG = new THREE.Mesh(G.sphere(1.3, 16, 10), glow('#ffcf7a', 0.1, true)); lampG.position.copy(shade.position); g.add(lampG);
  // bookshelf (left wall) with books
  put(g, tmesh(G.box(0.4, 2.0, 1.4), '#5a3e2a', o), -2.35, 1.0, 0.6);
  const bk = [], bc = []; const bcols = ['#8a3a2a', '#2a4a6a', '#3a5a3a', '#c8a060', '#5a3a5a', '#e0d8c8', '#2a2a2a'];
  for (let sh = 0; sh < 5; sh++) { let z = 0.0; while (z < 1.3) { const w = 0.03 + R() * 0.05, h = 0.22 + R() * 0.1; bk.push(M4(-2.25, 0.12 + sh * 0.38 + h / 2, z + w / 2, 0.24, h, w)); bc.push(col(bcols[Math.floor(R() * bcols.length)])); z += w + 0.005; } }
  for (const b of bk) b.elements[14] -= 0.05; // shift the rows onto the shelf
  g.add(tinst(G.box(1, 1, 1), '#ffffff', bk, bc, { outline: 0.3, fog: 0.15 }));
  // old TV on a cabinet (front-right), screen glow
  put(g, tmesh(G.box(0.9, 0.55, 0.45), '#5a3e2a', o), 1.4, 0.28, 1.6); put(g, tmesh(rbox(0.6, 0.48, 0.45, 0.05), '#3a2a22', o), 1.4, 0.8, 1.6);
  const tv = new THREE.Mesh(G.box(0.46, 0.34, 0.02), glow('#8aa8b8')); tv.position.set(1.4, 0.82, 1.37); tv.rotation.y = Math.PI; g.add(tv);
  // the window (right wall) with the night blocks outside
  put(g, tmesh(G.box(0.14, 1.3, 1.5), '#e8e4dc', o), 2.55, FL.WIN.y, FL.WIN.z);
  const view = part(-0.7, -0.6, 0.7, 0.6, 300, (c) => { c.fillStyle = '#1a2440'; c.fillRect(-0.7, -0.6, 1.4, 1.2); const r = rng(5); for (let b = 0; b < 7; b++) { const x = -0.7 + b * 0.22, w = 0.18, h = 0.4 + r() * 0.5; c.fillStyle = '#2a3048'; c.fillRect(x, -0.6, w, h); c.fillStyle = '#ffd88a'; for (let i = 0; i < 12; i++) if (r() < 0.45) c.fillRect(x + 0.02 + (i % 3) * 0.055, -0.56 + Math.floor(i / 3) * 0.09, 0.03, 0.04); } }, { fog: 0, flash: 0 });
  view.position.set(2.47, FL.WIN.y, FL.WIN.z); view.rotation.y = -Math.PI / 2; g.add(view);
  const frm = []; frm.push(M4(2.46, FL.WIN.y, FL.WIN.z, 0.06, 1.3, 0.06)); frm.push(M4(2.46, FL.WIN.y, FL.WIN.z, 0.06, 0.06, 1.5)); g.add(tinst(G.box(1, 1, 1), '#e8e4dc', frm, null, o));
  for (const s of [-1, 1]) put(g, tmesh(G.box(0.06, 1.7, 0.5), '#9a5a4a', o), 2.42, 1.4, FL.WIN.z + s * 0.95);
  put(g, tmesh(rbox(0.3, 0.05, 1.6, 0.02), '#e8e4dc', o), 2.36, FL.SILL_Y - 0.025, FL.WIN.z); // the sill his hands rest on
  // framed pictures (plain landscapes), a plant, a clock on the wall
  for (const [x, y] of [[1.1, 1.75], [1.6, 1.45]]) { put(g, tmesh(G.box(0.4, 0.3, 0.03), '#5a3e2a', o), x, y, -2.28); const p = part(-0.17, -0.12, 0.17, 0.12, 200, (c) => { c.fillStyle = '#9ab8c8'; c.fillRect(-0.17, -0.12, 0.34, 0.24); c.fillStyle = '#5a7a4a'; c.fillRect(-0.17, -0.12, 0.34, 0.1); }, { fog: 0, flash: 0 }); p.position.set(x, y, -2.26); g.add(p); }
  put(g, tmesh(G.cyl(0.14, 0.1, 0.3, 12), '#8a4a2a', o), 2.1, 0.15, -1.9); put(g, tmesh(G.sphere(0.3, 12, 8), '#3a6a3a', o), 2.1, 0.55, -1.9);
  const clk = makeClock(); clk.scale.setScalar(0.4); clk.position.set(-1.4, 2.1, -2.26); g.add(clk);
  g.userData = { tv, clk, shade };
  return g;
}

// ===================== AWARD HALL: a small stage, curtain, warm spot, rows of seated guests =====================
// Stage top y HL.STAGE at z < -2; the honoree stands at HL.SPOT. Guests sit in rows facing -z.
export const HL = { STAGE: 0.8, SPOT: V(0, 0.8, -3.6), ROWS: [0.6, 1.8, 3.0, 4.2, 5.4] };
export function makeHall() {
  const g = new THREE.Group(), o = { outline: 0.6, fog: 0.25 }, R = rng(1313);
  put(g, tmesh(G.box(14, 0.1, 16), '#5a3a2e', o), 0, -0.05, 0);
  put(g, tmesh(G.box(10, HL.STAGE, 4.5), '#6a4632', o), 0, HL.STAGE / 2, -4.25);
  for (const s of [-1, 1]) put(g, tmesh(G.box(0.2, 7, 16), '#c8b8a0', o), s * 7, 3.5, 0);
  put(g, tmesh(G.box(14, 7, 0.2), '#3a2a2a', o), 0, 3.5, -6.6);
  const cur = []; for (let i = 0; i < 40; i++) cur.push(M4(-6.6 + i * 0.34, 4.0, -6.3 + (i % 2) * 0.08, 0.22, 6.4, 0.22)); g.add(tinst(G.cyl(1, 1, 1, 10), '#7a1e24', cur, cur.map((_, i) => col(i % 2 ? '#6a1a20' : '#8a2a2e')), o));
  put(g, tmesh(G.box(13, 0.6, 0.5), '#6a1a20', o), 0, 7.0, -6.0);
  // flowers on stands, a small table with a jug
  for (const s of [-1, 1]) { put(g, tmesh(G.cyl(0.18, 0.12, 0.8, 10), '#d8d0c0', o), s * 3.6, HL.STAGE + 0.4, -4.4); for (let k = 0; k < 7; k++) put(g, tmesh(G.sphere(0.13, 10, 8), ['#e84a5a', '#f2e8e0', '#f2c84a'][k % 3], { outline: 0.4, fog: 0.25 }), s * 3.6 + (R() - 0.5) * 0.3, HL.STAGE + 0.9 + R() * 0.25, -4.4 + (R() - 0.5) * 0.3); }
  put(g, tmesh(rbox(1.2, 0.05, 0.6, 0.02), '#e8e4dc', o), 2.2, HL.STAGE + 0.75, -4.8); put(g, tmesh(G.box(1.2, 0.72, 0.6), '#e8e4dc', o), 2.2, HL.STAGE + 0.36, -4.8);
  put(g, tmesh(G.cyl(0.07, 0.09, 0.26, 12), '#9ac8d8', o), 2.0, HL.STAGE + 0.9, -4.8);
  // warm spot: cone + floor pool
  const spot = new THREE.Mesh(new THREE.ConeGeometry(1.6, 6.5, 24, 1, true), glow('#ffe0a0', 0.09, true)); spot.position.set(0, HL.STAGE + 3.25, -3.6); g.add(spot);
  const pool = new THREE.Mesh(new THREE.CircleGeometry(1.6, 28), glow('#ffe8b0', 0.22, true)); pool.rotation.x = -Math.PI / 2; pool.position.set(0, HL.STAGE + 0.01, -3.6); g.add(pool);
  // ceiling lamps
  for (let i = 0; i < 4; i++) for (const x of [-4, 0, 4]) { const m = new THREE.Mesh(G.sphere(0.2, 10, 8), glow('#ffe8c0')); m.position.set(x, 6.4, -2 + i * 2.5); g.add(m); }
  // rows of chairs + seated guests (applause pose: hands together in front)
  const chs = [], bks = []; const guests = [];
  HL.ROWS.forEach((z, ri) => { for (let i = 0; i < 10; i++) { const x = -4.5 + i; if (Math.abs(x) < 0.6) continue; chs.push(M4(x, 0.44, z, 0.46, 0.06, 0.44)); bks.push(M4(x, 0.8, z + 0.22, 0.46, 0.6, 0.06)); if (R() < 0.85) { const e = makeExtra(500 + ri * 10 + i, { coat: ['#4a4a5a', '#6a4a3a', '#3a4a5a', '#5a5a4a', '#7a3a3a', '#2a2a32'][Math.floor(R() * 6)], trousers: '#2a2a30', hair: ['#2a2426', '#6a5a4a', '#9a948a', '#3a2a22'][Math.floor(R() * 4)] }); e.position.set(x, 0, z); e.rotation.y = Math.PI; e.userData.sit(); e.position.y += 0.08; g.add(e); guests.push(e); } } });
  g.add(tinst(rbox(1, 1, 1, 0.1), '#7a2a2a', chs, null, o)); g.add(tinst(rbox(1, 1, 1, 0.1), '#7a2a2a', bks, null, o));
  g.userData = { guests, spot, pool, clap: (tv, on) => guests.forEach((e, i) => { const a = e.userData.arms; if (!a) return; const k = on ? 0.5 + 0.5 * Math.sin(tv * 16 + i * 1.3) : 0; a.forEach((A, j) => { A.rotation.x = on ? -1.1 : 0; A.rotation.z = on ? (j ? 1 : -1) * (0.35 + 0.18 * k) : 0; }); }) };
  return g;
}
// the award: a plain glass block on a dark base (no text, no logo)
export function makeAward() {
  const g = new THREE.Group();
  put(g, tmesh(G.box(0.16, 0.04, 0.1), '#2a2a2e', { outline: 0.3, fog: 0.2 }), 0, 0.02, 0);
  const gl = new THREE.Mesh(G.box(0.12, 0.22, 0.04), new THREE.MeshBasicMaterial({ color: '#bfe8f2', transparent: true, opacity: 0.75, fog: false })); gl.position.y = 0.15; g.add(gl);
  const hl = new THREE.Mesh(G.box(0.02, 0.2, 0.042), glow('#ffffff', 0.6, true)); hl.position.set(-0.03, 0.15, 0); g.add(hl);
  return g;
}
