// 3D toon sets for Day 9 (Flight 1549 "Miracle on the Hudson", 15 Jan 2009). Owner rules: dense backgrounds, no faces in
// clouds or skies, no brand logos (the airliner is plain white with a grey stripe, no airline name, no registration), no
// flags, no insignia (plain pilot uniforms), no real signs. Geese are stylised and there is no gore (thumps + feather puffs).
// Reusable later: plain twin-jet airliner (A320-size, under-wing engines, doors, slide rafts, walkable wings), cockpit
// interior (child of the airliner, so the real world shows through the windscreen), generic Manhattan/New Jersey river
// world with piers, water towers, ice floes and a suspension bridge, commuter ferries, airport with runway, terminal and
// control tower + its cab interior with a radar scope, Canada geese flock, feather puffs.
import * as THREE from 'three';
import { rng } from './draw.js';
import { part } from './layer.js';
import { tmesh, tinst, G, rbox } from './toon.js';
import { put, txt, makeOcean } from './sets_ep3.js';
import { makeExtra } from './sets_ep2.js';
import { cloud3d } from './sets3d.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const glow = (col, op = 1, add = false) => new THREE.MeshBasicMaterial({ color: col, transparent: op < 1 || add, opacity: op, depthWrite: !(op < 1 || add), blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, fog: false });
const M4 = (x, y, z, sx, sy, sz, ry = 0, rx = 0, rz = 0) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(sx, sy, sz));
const col = (h) => new THREE.Color(h);
const WHITE = '#f1eee8', STRIPE = '#7a8a9c', DARK = '#2a3038', GREY = '#a9b1b8', BELLY = '#c9ced2';

// ===================== AIRLINER (A320 size, metres; nose toward -z, fuselage centre at y 0) =====================
// userData: exterior (group hidden in cockpit shots), cockpit (child group), engL/engR {fan, smoke(t, amt)}, doorL/doorR,
// raftL/raftR, overL/overR (over-wing exits), wingPt(side, s, c) -> local point on the wing top (s span 0..1, c chord 0..1)
export function makeAirliner({ ol = 2.2, fog = 0.35, cockpit = true } = {}) {
  const g = new THREE.Group(), ext = new THREE.Group(); g.add(ext);
  const R = 2.0, o = { outline: ol, fog };
  // fuselage: cylinder z -13..14, nose and tail cones
  put(ext, tmesh(G.cyl(R, R, 27, 32), WHITE, { ...o, spec: 0.35 }), 0, 0, 0.5, Math.PI / 2);
  put(ext, tmesh(G.sphere(R, 32, 20), WHITE, { ...o, spec: 0.35 }), 0, 0, -13, 0, 0, 0, 1, 0.98, 2.6);
  put(ext, tmesh(G.cyl(R, 0.45, 9, 32), WHITE, { ...o, spec: 0.35 }), 0, 0.55, 18.5, Math.PI / 2 + 0.08);
  put(ext, tmesh(G.cyl(R + 0.03, R + 0.03, 27, 32, 1, true), BELLY, { outline: 0, fog }), 0, -0.05, 0.5, Math.PI / 2, 0, 0, 1, 1, 0.55); // grey belly
  put(ext, tmesh(G.cyl(R + 0.035, R + 0.035, 27, 32, 1, true), STRIPE, { outline: 0, fog }), 0, -0.25, 0.5, Math.PI / 2, 0, 0, 1, 1, 0.08); // plain stripe
  // cockpit windows (dark band), cabin windows
  for (const s of [-1, 1]) {
    put(ext, tmesh(G.box(0.5, 0.42, 1.0), DARK, { outline: 0, fog }), s * 1.05, 0.95, -16.0, 0.2, s * 0.6, 0);
    put(ext, tmesh(G.box(0.55, 0.4, 0.7), DARK, { outline: 0, fog }), s * 1.45, 0.75, -15.0, 0, s * 0.25, 0);
  }
  put(ext, tmesh(G.box(1.2, 0.4, 0.6), DARK, { outline: 0, fog }), 0, 1.12, -16.3, 0.45, 0, 0);
  const wins = []; for (let z = -11; z < 13; z += 0.53) if (Math.abs(z + 0.5) > 0.9) for (const s of [-1, 1]) wins.push(M4(s * (R - 0.03), 0.45, z, 0.06, 0.26, 0.2));
  ext.add(tinst(G.sphere(1, 10, 8), DARK, wins, null, { outline: 0, fog }));
  // doors: front left/right (hinged, swing out), over-wing exits
  const door = (s, z) => { const d = new THREE.Group(); d.position.set(s * (R - 0.02), 0, z); ext.add(d); const p = new THREE.Group(); p.position.set(0, 0, 0.45); d.add(p); put(p, tmesh(rbox(0.1, 1.9, 0.9, 0.05), WHITE, { outline: 0.6, fog }), 0, 0.1, -0.45); put(p, tmesh(G.box(0.12, 0.25, 0.2), DARK, { outline: 0, fog }), s * 0.01, 0.6, -0.45); put(ext, tmesh(G.box(0.08, 2.0, 1.0), DARK, { outline: 0, fog }), s * (R - 0.08), 0.1, z); return p; };
  const doorL = door(-1, -11.2), doorR = door(1, -11.2);
  const overL = door(-1, -0.5), overR = door(1, -0.5); overL.scale.set(1, 0.55, 0.6); overR.scale.set(1, 0.55, 0.6);
  // wings: flat trapezoids, top at local y 0 of the wing group (dihedral ~5 deg)
  const wingShape = new THREE.Shape(); wingShape.moveTo(1.6, -4.2); wingShape.lineTo(16.8, 2.6); wingShape.lineTo(16.8, 4.2); wingShape.lineTo(1.6, 3.0); wingShape.closePath();
  const wgeo = new THREE.ExtrudeGeometry(wingShape, { depth: 0.38, bevelEnabled: false }); wgeo.rotateX(Math.PI / 2);
  const wings = {};
  for (const s of [-1, 1]) {
    const wg = new THREE.Group(); wg.position.set(0, -1.1, 0.3); wg.rotation.z = s * 0.085; ext.add(wg);
    const geo = s < 0 ? wgeo.clone().scale(-1, 1, 1) : wgeo; if (s < 0) geo.computeVertexNormals();
    put(wg, tmesh(geo, WHITE, { ...o, side: THREE.DoubleSide }), 0, 0, 0);
    // walkway marks + grey flap line + winglet
    put(wg, tmesh(G.box(13.5, 0.02, 0.5), GREY, { outline: 0, fog }), s * 9.2, 0.012, 2.2 + 0.2, 0, -s * 0.42, 0);
    put(wg, tmesh(G.box(0.25, 2.2, 1.4), WHITE, { outline: ol * 0.6, fog }), s * 16.9, 1.0, 3.6, 0, 0, s * 0.1);
    wings[s] = wg;
  }
  // wing-body fairing
  put(ext, tmesh(G.sphere(1, 18, 12), BELLY, { outline: ol * 0.6, fog }), 0, -1.45, 0.3, 0, 0, 0, 2.2, 0.7, 5.5);
  // engines under the wings: nacelle, pylon, fan (spins), exhaust; smoke puffs trail behind
  const eng = {};
  for (const s of [-1, 1]) {
    const e = new THREE.Group(); e.position.set(s * 5.7, -2.35, -2.6); ext.add(e);
    put(e, tmesh(G.cyl(1.05, 0.85, 4.2, 28), WHITE, { ...o, spec: 0.4 }), 0, 0, 0.6, Math.PI / 2);
    put(e, tmesh(G.torus(0.98, 0.14), GREY, { outline: ol * 0.6, fog }), 0, 0, -1.5);
    put(e, tmesh(G.cyl(0.55, 0.32, 1.2, 20), GREY, { outline: ol * 0.5, fog }), 0, 0, 3.1, Math.PI / 2);
    put(e, tmesh(G.box(0.3, 1.1, 2.6), WHITE, { outline: ol * 0.6, fog }), 0, 1.15, 0.9);
    const fan = new THREE.Group(); fan.position.set(0, 0, -1.35); e.add(fan);
    put(fan, tmesh(G.cyl(0.92, 0.92, 0.06, 24), '#3a4048', { outline: 0, fog }), 0, 0, 0, Math.PI / 2);
    put(fan, tmesh(G.cone ? G.cone : new THREE.ConeGeometry(0.28, 0.5, 16), '#d8dce0', { outline: 0.4, fog }), 0, 0, -0.25, -Math.PI / 2);
    for (let i = 0; i < 12; i++) put(fan, tmesh(G.box(0.12, 0.8, 0.03), '#8a929a', { outline: 0, fog }), Math.cos(i * 0.5236) * 0.5, Math.sin(i * 0.5236) * 0.5, -0.02, 0, 0, i * 0.5236 - Math.PI / 2 + 0.4);
    // smoke: grey puffs behind the exhaust (positions set per frame)
    const sm = new THREE.Group(); e.add(sm);
    for (let i = 0; i < 26; i++) put(sm, tmesh(G.sphere(0.6, 14, 10), i % 3 ? '#9a9a9c' : '#7a7a7e', { outline: 0.25, fog }), 0, 0, 0);
    const smoke = (t, amt = 1) => { sm.visible = amt > 0.01; sm.children.forEach((m, i) => { const k = ((t * 0.7 + i / 26) % 1); m.position.set(Math.sin(i * 2.1 + t * 0.5) * 0.25 * (0.3 + k * 5), 0.2 * k * 5 + Math.cos(i * 1.3) * 0.25 * k, 3.4 + k * 30); m.scale.setScalar(amt * (0.5 + k * 2.6) * (1 - k * k * 0.6)); }); };
    eng[s] = { group: e, fan, smoke, spin: (a) => { fan.rotation.z = a; } };
  }
  // tail: fin + stabilisers
  const fin = new THREE.Shape(); fin.moveTo(0, 0); fin.lineTo(5.8, 0); fin.lineTo(7.6, 6.4); fin.lineTo(5.4, 6.4); fin.closePath();
  const fgeo = new THREE.ExtrudeGeometry(fin, { depth: 0.36, bevelEnabled: false }); fgeo.rotateY(-Math.PI / 2); fgeo.translate(0.18, 0, 0);
  put(ext, tmesh(fgeo, WHITE, o), 0, 1.2, 12.6);
  put(ext, tmesh(G.box(0.38, 2.2, 3.0), STRIPE, { outline: 0, fog }), 0, 3.4, 16.4, 0.3, 0, 0); // plain grey fin band, no logo
  for (const s of [-1, 1]) put(ext, tmesh(G.box(6.2, 0.25, 2.6), WHITE, o), s * 3.4, 0.5, 17.0, 0, s * -0.38, s * 0.05);
  // landing gear (wheels touch the ground at local y -3.9); hidden in flight
  const gear = new THREE.Group(); ext.add(gear); gear.visible = false;
  for (const [x, z, n] of [[0, -10.6, 1], [-3.8, 1.0, 2], [3.8, 1.0, 2]]) {
    put(gear, tmesh(G.cyl(0.12, 0.12, 1.7, 10), GREY, { outline: 0.6, fog }), x, -2.9, z);
    for (let i = 0; i < n; i++) for (const q of [-1, 1]) put(gear, tmesh(G.cyl(0.42, 0.42, 0.3, 18), '#1d1d22', { outline: 0.6, fog }), x + q * 0.25, -3.48, z + (n > 1 ? (i - 0.5) * 1.0 : 0), 0, 0, Math.PI / 2);
  }
  // slide rafts at the front doors (yellow, inflated), hidden until the doors open
  const raft = (s) => { const r = new THREE.Group(); r.position.set(s * (R + 2.0), -1.95, -11.2); ext.add(r); put(r, tmesh(G.torus(1.0, 0.32), '#f2c230', { outline: 1, fog, spec: 0.4 }), 0, 0, 0, Math.PI / 2, 0, 0, 1.5, 2.4, 1); put(r, tmesh(G.box(2.6, 0.12, 4.4), '#e8b420', { outline: 0.6, fog }), 0, -0.2, 0); put(r, tmesh(G.box(0.4, 0.4, 2.0), '#f2c230', { outline: 0.6, fog }), -s * 1.3, 0.75, 0.0, 0, 0, s * 0.55); r.visible = false; return r; };
  const raftL = raft(-1), raftR = raft(1);
  const wingPt = (s, sp, ch) => { const x = 1.8 + sp * 14.6, le = -4.2 + (x - 1.6) / 15.2 * 6.8, te = 3.0 + (x - 1.6) / 15.2 * 1.2; const w = wings[s]; w.updateMatrixWorld(true); const p = w.localToWorld(V(s * x, 0, lerp(le, te, ch))); return g.worldToLocal(p); };
  // cockpit interior as a child: shown alone (exterior hidden) so the real world shows through the windscreen
  let cp = null; if (cockpit) { cp = makeCockpit(); cp.position.set(0, -0.75, -14.6); cp.visible = false; g.add(cp); }
  g.userData = { exterior: ext, gear, cockpit: cp, engL: eng[-1], engR: eng[1], doorL, doorR, overL, overR, raftL, raftR, wingPt, wings };
  return g;
}
const lerp = (a, b, s) => a + (b - a) * s;

// ===================== COCKPIT (two seats, panel, pedestal, sidesticks, overhead; windscreen open to the world) =====================
// local frame: floor y 0, captain seat left (x -0.55), first officer right (x 0.55), facing -z; windscreen at z ~ -1.0
export const CP = { CAPT: V(-0.55, 0, 0.25), FO: V(0.55, 0, 0.25), SEAT_Y: 0.52, STICK_L: V(-1.02, 0.72, -0.28), STICK_R: V(1.02, 0.72, -0.28), THRUST: V(0, 0.78, -0.35), RADIO: V(-0.38, 1.0, -0.62) };
export function makeCockpit() {
  const g = new THREE.Group(), o = { outline: 0.5, fog: 0.05 };
  const SH = '#4a5058', SH2 = '#3a3f46', PANEL = '#2e3238';
  put(g, tmesh(G.box(2.6, 0.08, 3.2), '#3a3e44', o), 0, -0.04, 0.4);
  // side walls with side windows (gaps), roof, back bulkhead with the door
  for (const s of [-1, 1]) {
    put(g, tmesh(G.box(0.08, 0.9, 3.2), SH, o), s * 1.25, 0.45, 0.4);
    put(g, tmesh(G.box(0.08, 0.35, 3.2), SH, o), s * 1.18, 1.85, 0.4, 0, 0, s * 0.35);
    put(g, tmesh(G.box(0.08, 0.95, 0.12), SH2, o), s * 1.22, 1.38, -0.15); // window post
    put(g, tmesh(G.box(0.08, 0.95, 0.12), SH2, o), s * 1.22, 1.38, 0.9);
    put(g, tmesh(G.box(0.1, 1.0, 0.1), SH2, o), s * 0.95, 1.42, -0.92, 0.35, 0, s * 0.25); // corner post
  }
  put(g, tmesh(G.box(2.4, 0.08, 2.4), SH, o), 0, 2.02, 0.7);
  put(g, tmesh(G.box(0.09, 1.0, 0.1), SH2, o), 0, 1.42, -1.02, 0.35, 0, 0); // centre post
  put(g, tmesh(G.box(2.4, 0.12, 0.3), SH2, o), 0, 1.92, -0.72, 0.4, 0, 0); // windscreen top frame
  put(g, tmesh(G.box(2.6, 2.1, 0.1), '#5a6068', o), 0, 1.0, 1.95);
  put(g, tmesh(rbox(0.8, 1.9, 0.06, 0.02), '#6a7078', { outline: 0.6, fog: 0.05 }), 0, 0.95, 1.89);
  // glare shield + main panel with six screens + pedestal with thrust levers + overhead panel
  put(g, tmesh(rbox(2.3, 0.12, 0.5, 0.04), PANEL, o), 0, 1.12, -0.72);
  put(g, tmesh(G.box(2.3, 0.55, 0.12), PANEL, o), 0, 0.82, -0.62, -0.25, 0, 0);
  const screens = [];
  for (const x of [-0.82, -0.5, -0.16, 0.16, 0.5, 0.82]) {
    const sc = part(-0.13, -0.13, 0.13, 0.13, 600, (c) => drawScreen(c, Math.abs(x) > 0.6 ? 'pfd' : Math.abs(x) > 0.3 ? 'nd' : 'eng', 0), { fog: 0, flash: 0 });
    sc.position.set(x, 0.85, -0.55); sc.rotation.x = -0.25; g.add(sc); screens.push(sc);
  }
  put(g, tmesh(rbox(0.5, 0.6, 0.8, 0.04), PANEL, o), 0, 0.42, -0.25);
  const thrust = new THREE.Group(); thrust.position.set(0, 0.74, -0.35); g.add(thrust);
  for (const s of [-1, 1]) put(thrust, tmesh(G.box(0.05, 0.22, 0.05), '#9aa0a8', { outline: 0.4, fog: 0.05 }), s * 0.07, 0.1, 0, -0.3, 0, 0);
  put(thrust, tmesh(G.box(0.2, 0.05, 0.08), '#c8ccd0', { outline: 0.4, fog: 0.05 }), 0, 0.22, -0.06);
  put(g, tmesh(G.box(1.6, 0.06, 1.0), PANEL, o), 0, 1.98, 0.05, -0.15, 0, 0);
  const sw = []; const r = rng(31); for (let i = 0; i < 70; i++) sw.push(M4(-0.7 + (i % 14) * 0.1, 1.94 - Math.floor(i / 14) * 0.015, -0.35 + Math.floor(i / 14) * 0.17, 0.03, 0.02, 0.04));
  g.add(tinst(G.box(1, 1, 1), '#d8dce0', sw, sw.map(() => col(r() < 0.15 ? '#f5cf5a' : r() < 0.2 ? '#7ac87a' : '#d8dce0')), { outline: 0, fog: 0.05 }));
  // seats (captain left, FO right), sidesticks at the outer sides, side consoles
  const sticks = [], cons = [];
  for (const s of [-1, 1]) {
    const st = new THREE.Group(); st.position.set(s * 0.55, 0, 0.25); g.add(st);
    put(st, tmesh(rbox(0.52, 0.12, 0.5, 0.04), '#3a3a40', { outline: 0.6, fog: 0.05 }), 0, CP.SEAT_Y - 0.06, 0);
    put(st, tmesh(rbox(0.52, 0.85, 0.12, 0.05), '#3a3a40', { outline: 0.6, fog: 0.05 }), 0, 0.95, 0.28, -0.12, 0, 0);
    put(st, tmesh(rbox(0.36, 0.2, 0.1, 0.04), '#4a4a52', { outline: 0.5, fog: 0.05 }), 0, 1.45, 0.34, -0.12, 0, 0);
    put(st, tmesh(G.cyl(0.08, 0.1, 0.46, 12), '#2a2a2e', { outline: 0.4, fog: 0.05 }), 0, 0.23, 0);
    const con = put(g, tmesh(rbox(0.28, 0.62, 0.9, 0.03), PANEL, o), s * 1.06, 0.31, -0.15); cons.push(con);
    const stick = new THREE.Group(); stick.position.copy(s < 0 ? CP.STICK_L : CP.STICK_R).add(V(0, -0.12, 0)); g.add(stick); sticks.push(stick);
    put(stick, tmesh(G.cyl(0.022, 0.03, 0.16, 10), '#1d1d22', { outline: 0.4, fog: 0.05 }), 0, 0.08, 0);
    put(stick, tmesh(G.sphere(0.035, 10, 8), '#1d1d22', { outline: 0.4, fog: 0.05 }), 0, 0.17, 0);
  }
  // radio hand mic on its hook (captain side) + two coffee cups
  put(g, tmesh(G.box(0.06, 0.1, 0.04), '#1d1d22', { outline: 0.4, fog: 0.05 }), CP.RADIO.x, CP.RADIO.y, CP.RADIO.z);
  for (const s of [-1, 1]) put(g, tmesh(G.cyl(0.035, 0.03, 0.09, 12), '#f4efe6', { outline: 0.3, fog: 0.05 }), s * 1.06, 0.66, 0.15);
  // master warning lights (red glows, toggled), a checklist binder (QRH)
  const warn = []; for (const s of [-1, 1]) { const w = new THREE.Mesh(G.box(0.06, 0.04, 0.02), glow('#ff3a2a')); w.position.set(s * 0.7, 1.15, -0.95); w.visible = false; g.add(w); warn.push(w); }
  const qrh = put(g, tmesh(rbox(0.22, 0.03, 0.3, 0.01), '#c8a030', { outline: 0.4, fog: 0.05 }), 0.12, 0.74, 0.0, 0, 0.3, 0);
  g.userData = { screens, warn, thrust, qrh, sticks, cons };
  return g;
}
// generic avionics screen: 'pfd' (horizon + tapes), 'nd' (arc), 'eng' (two dials); eng=1 normal, 0 = engines out (amber)
function drawScreen(c, kind, out = 0) {
  c.fillStyle = '#0c1014'; c.fillRect(-0.13, -0.13, 0.26, 0.26);
  if (kind === 'pfd') { c.fillStyle = '#2f6ab0'; c.fillRect(-0.09, 0, 0.18, 0.1); c.fillStyle = '#8a5a2a'; c.fillRect(-0.09, -0.1, 0.18, 0.1); c.strokeStyle = '#f5cf5a'; c.lineWidth = 0.006; c.beginPath(); c.moveTo(-0.05, 0); c.lineTo(-0.015, 0); c.moveTo(0.015, 0); c.lineTo(0.05, 0); c.stroke(); c.fillStyle = '#5a6068'; c.fillRect(-0.125, -0.1, 0.03, 0.2); c.fillRect(0.095, -0.1, 0.03, 0.2); }
  else if (kind === 'nd') { c.strokeStyle = '#e8e8e8'; c.lineWidth = 0.004; c.beginPath(); c.arc(0, -0.08, 0.15, 0.6, Math.PI - 0.6); c.stroke(); c.strokeStyle = '#7ac87a'; c.beginPath(); c.moveTo(0, -0.08); c.lineTo(0.02, 0.08); c.stroke(); c.fillStyle = '#f5cf5a'; c.beginPath(); c.moveTo(0, -0.07); c.lineTo(-0.012, -0.095); c.lineTo(0.012, -0.095); c.fill(); }
  else { for (const x of [-0.06, 0.06]) { c.strokeStyle = out ? '#f0a030' : '#e8e8e8'; c.lineWidth = 0.005; c.beginPath(); c.arc(x, 0.03, 0.045, 0, 6.3); c.stroke(); c.strokeStyle = out ? '#f0a030' : '#7ac87a'; c.beginPath(); c.moveTo(x, 0.03); c.lineTo(x + 0.035 * Math.cos(out ? 3.6 : 0.6), 0.03 + 0.035 * Math.sin(out ? 3.6 : 0.6)); c.stroke(); } c.fillStyle = out ? '#f0a030' : '#7ac87a'; c.fillRect(-0.1, -0.08, 0.2 * (out ? 0.15 : 0.7), 0.02); }
}
export { drawScreen };

// ===================== NEW YORK RIVER WORLD (metres). Hudson along z (north = -z), centre x 0, width 600 m. =====================
// Manhattan east (x > 300), New Jersey west (x < -300), the bridge far north (z -3400), the ditching point near z 0.
export const NY = { RIVER_W: 600, BRIDGE_Z: -3400, BRIDGE_DECK: 64, DITCH: V(-40, 0, 0), PIER_X: 300 };
export function makeNY() {
  const g = new THREE.Group(), r = rng(901);
  const ocean = makeOcean(14000, 260); ocean.userData.u.uAmp.value = 0.25; g.add(ocean);
  ocean.userData.u.uDeep.value.set('#3e5a62'); ocean.userData.u.uShallow.value.set('#58767c'); ocean.userData.u.uHi.value.set('#93aab0'); ocean.userData.u.uFoam.value.set('#eef2f2');
  // land slabs (snowy-grey ground) on both banks + streets painted as darker strips
  const landM = col('#cfd2d0');
  put(g, tmesh(G.box(5200, 3, 14000), '#c9ccca', { outline: 0, fog: 0.6 }), NY.PIER_X + 2600, 1.5, 0);
  put(g, tmesh(G.box(5200, 3, 14000), '#cfd0c8', { outline: 0, fog: 0.6 }), -NY.PIER_X - 2600, 1.5, 0);
  // Manhattan: dense grid of towers, taller around midtown (z -600..600), avenue gaps every ~60 m
  const bodies = [], cols = [], caps = [], strips = [], tanks = [];
  const pal = ['#c8b8a0', '#9aa4ae', '#b89a80', '#d8d0c0', '#8a96a4', '#a88a70', '#c0c4c4', '#7a8696', '#d4c4a8'];
  const addB = (x, z, w, d, h, side) => {
    bodies.push(M4(x, 3 + h / 2, z, w, h, d)); cols.push(col(pal[Math.floor(r() * pal.length)]));
    caps.push(M4(x, 3 + h + 0.4, z, w * 0.98, 0.8, d * 0.98));
    const face = x - side * w / 2; // the face that looks at the river
    for (let y = 6; y < h - 2; y += 4.2) strips.push(M4(face - side * 0.15, 3 + y, z, 0.3, 1.6, d * 0.86));
    for (let y = 6; y < h - 2; y += 8.4) strips.push(M4(x, 3 + y, z + d / 2 + 0.15, w * 0.86, 1.6, 0.3));
    if (h < 90 && r() < 0.35) tanks.push(V(x + (r() - 0.5) * w * 0.4, 3 + h, z + (r() - 0.5) * d * 0.4));
  };
  for (let z = -5200; z < 4200; z += 62) for (let i = 0; i < 18; i++) {
    const x = NY.PIER_X + 40 + i * 70 + r() * 8; if (r() < 0.12) continue;
    const mid = Math.exp(-(((z + 300) / 2600) ** 2)), down = Math.exp(-(((z - 3800) / 900) ** 2));
    const h = 26 + r() * 55 + (mid + down) * (r() < 0.45 ? 110 + r() * 190 : 60 * r()) * Math.exp(-i * 0.025);
    addB(x, z, 30 + r() * 26, 36 + r() * 16, h, 1);
  }
  // New Jersey: low-rise + a few mid towers, Palisades cliffs in the north
  for (let z = -1400; z < 4200; z += 58) for (let i = 0; i < 10; i++) {
    const x = -NY.PIER_X - 40 - i * 64 - r() * 8; if (r() < 0.2) continue;
    const h = 10 + r() * 22 + (r() < 0.07 ? 60 + r() * 60 : 0);
    addB(x, z, 26 + r() * 24, 30 + r() * 18, h, -1);
  }
  g.add(tinst(G.box(1, 1, 1), '#c0b8a8', bodies, cols, { outline: 6, fog: 0.75 }));
  g.add(tinst(G.box(1, 1, 1), '#f4f6f8', caps, null, { outline: 0, fog: 0.75 })); // snow on the roofs
  g.add(tinst(G.box(1, 1, 1), '#3e4a5a', strips, null, { outline: 0, fog: 0.75 }));
  const tm = [], tl = []; tanks.forEach((p) => { tm.push(M4(p.x, p.y + 4.5, p.z, 3.2, 5, 3.2)); tl.push(M4(p.x, p.y + 1.2, p.z, 3.6, 2.4, 3.6)); });
  g.add(tinst(G.cyl(1, 1, 1, 12), '#7a5a42', tm, null, { outline: 2, fog: 0.75 }));
  g.add(tinst(new THREE.ConeGeometry(0.6, 0.5, 12), '#5a4434', tm.map((m) => m.clone().multiply(new THREE.Matrix4().makeTranslation(0, 0.75, 0))), null, { outline: 1, fog: 0.75 }));
  g.add(tinst(G.box(1, 1, 1), '#3a3a3e', tl, null, { outline: 1, fog: 0.75 }));
  // Palisades cliffs (west bank, north) with snow streaks
  for (let i = 0; i < 26; i++) put(g, tmesh(G.box(140, 70 + r() * 40, 220), i % 2 ? '#7a6a5a' : '#6a5c4e', { outline: 5, fog: 0.75 }), -NY.PIER_X - 70 - r() * 20, 40, -1500 - i * 200);
  for (let i = 0; i < 40; i++) put(g, tmesh(G.sphere(30, 10, 8), '#f2f4f4', { outline: 0, fog: 0.75 }), -NY.PIER_X - 120 - r() * 60, 95 + r() * 20, -1500 - r() * 5200, 0, 0, 0, 2, 0.25, 2);
  // piers + pier sheds along Manhattan; a few on the NJ side
  for (let z = -2600; z < 3800; z += 260 + r() * 120) {
    put(g, tmesh(G.box(70, 3, 26), '#8a8278', { outline: 2, fog: 0.7 }), NY.PIER_X - 30, 1.5, z);
    put(g, tmesh(G.box(60, 10, 20), r() < 0.5 ? '#a8a092' : '#8a96a0', { outline: 2.5, fog: 0.7 }), NY.PIER_X - 32, 8, z);
    put(g, tmesh(G.box(60, 0.6, 20), '#f4f6f8', { outline: 0, fog: 0.7 }), NY.PIER_X - 32, 13.3, z);
  }
  for (let z = -900; z < 3800; z += 420 + r() * 200) put(g, tmesh(G.box(50, 3, 18), '#8a8278', { outline: 2, fog: 0.7 }), -NY.PIER_X + 22, 1.5, z);
  // ferry terminal (NJ side, Weehawken) near the ditching point
  put(g, tmesh(G.box(46, 14, 30), '#c8c0b0', { outline: 2.5, fog: 0.7 }), -NY.PIER_X + 10, 7, 120);
  put(g, tmesh(new THREE.ConeGeometry(30, 10, 4), '#5a6a7a', { outline: 2, fog: 0.7 }), -NY.PIER_X + 10, 19, 120, 0, Math.PI / 4, 0, 1, 1, 0.75);
  // ice floes on the water near both banks
  const ice = []; for (let i = 0; i < 260; i++) { const s = r() < 0.5 ? -1 : 1; ice.push(M4(s * (NY.PIER_X - 10 - r() * 160), 0.25, -4000 + r() * 8000, 3 + r() * 14, 0.5, 2 + r() * 9, r() * 3)); }
  g.add(tinst(G.cyl(0.5, 0.5, 1, 7), '#eef2f4', ice, null, { outline: 0.6, fog: 0.7 }));
  // the suspension bridge (generic: two steel towers, deck, main cables, hangers)
  const BR = new THREE.Group(); BR.position.set(0, 0, NY.BRIDGE_Z); g.add(BR);
  const steel = '#8a9298';
  for (const s of [-1, 1]) {
    const tw = new THREE.Group(); tw.position.set(s * 330, 0, 0); BR.add(tw);
    for (const q of [-1, 1]) put(tw, tmesh(G.box(9, 180, 9), steel, { outline: 3, fog: 0.7 }), 0, 90, q * 16);
    for (let y = 20; y < 180; y += 36) { put(tw, tmesh(G.box(6, 4, 36), steel, { outline: 2, fog: 0.7 }), 0, y, 0); put(tw, tmesh(G.box(3, 40, 3), steel, { outline: 1.5, fog: 0.7 }), 0, y + 18, 0, 0.7, 0, 0); put(tw, tmesh(G.box(3, 40, 3), steel, { outline: 1.5, fog: 0.7 }), 0, y + 18, 0, -0.7, 0, 0); }
    put(tw, tmesh(G.box(12, 6, 40), steel, { outline: 2.5, fog: 0.7 }), 0, 180, 0);
    put(g, tmesh(G.box(60, 70, 60), '#8a8278', { outline: 2.5, fog: 0.7 }), s * 760, 35, NY.BRIDGE_Z); // anchorages
  }
  put(BR, tmesh(G.box(1500, 6, 36), '#6a7076', { outline: 3, fog: 0.7 }), 0, NY.BRIDGE_DECK, 0);
  put(BR, tmesh(G.box(1500, 1.2, 38), '#a8aeb2', { outline: 0, fog: 0.7 }), 0, NY.BRIDGE_DECK + 3.2, 0);
  for (const q of [-1, 1]) {
    const pts = []; for (let i = 0; i <= 40; i++) { const x = -760 + i * 38; const ax = Math.abs(x); const y = ax > 330 ? lerp(183, 70, (ax - 330) / 430) : NY.BRIDGE_DECK + 14 + (183 - NY.BRIDGE_DECK - 14) * (x / 330) ** 2; pts.push(V(x, y, q * 16)); }
    const curve = new THREE.CatmullRomCurve3(pts); put(BR, tmesh(new THREE.TubeGeometry(curve, 120, 1.0, 8), steel, { outline: 1.5, fog: 0.7 }), 0, 0, 0);
    const hang = []; for (let x = -320; x <= 320; x += 16) { const y = NY.BRIDGE_DECK + 14 + (183 - NY.BRIDGE_DECK - 14) * (x / 330) ** 2; hang.push(M4(x, (NY.BRIDGE_DECK + y) / 2, q * 16, 0.4, y - NY.BRIDGE_DECK, 0.4)); }
    BR.add(tinst(G.box(1, 1, 1), steel, hang, null, { outline: 0, fog: 0.7 }));
  }
  // cars on the bridge deck
  const cars = []; for (let i = 0; i < 70; i++) cars.push(M4(-720 + r() * 1440, NY.BRIDGE_DECK + 4.6, (r() - 0.5) * 30, 4.4, 1.5, 1.9)); BR.add(tinst(G.box(1, 1, 1), '#8a3a3a', cars, cars.map(() => col(['#8a3a3a', '#3a5a8a', '#e8e4dc', '#2a2a2e', '#c8a030'][Math.floor(r() * 5)])), { outline: 0.6, fog: 0.7 }));
  // clouds high up (no faces), winter haze
  for (let i = 0; i < 14; i++) { const c = cloud3d(1900 + i, { fog: 0.4, puffs: 7, outline: 12 }); c.position.set(-3000 + r() * 6000, 900 + r() * 400, -5500 + r() * 6000); c.scale.set(260 + r() * 200, 80, 160); g.add(c); }
  // tugs and small boats moored at the piers
  const boats = []; for (let i = 0; i < 10; i++) { const b = makeTug(400 + i); b.position.set((i % 2 ? 1 : -1) * (NY.PIER_X - 50), 0.2, -2400 + i * 560 + r() * 90); b.rotation.y = r() * 3; g.add(b); boats.push(b); }
  g.userData = { ocean, bridge: BR, boats };
  return g;
}
function makeTug(seed) {
  const g = new THREE.Group(), r = rng(seed);
  put(g, tmesh(rbox(5, 2, 14, 0.6), r() < 0.5 ? '#8a2a2a' : '#2a3a5a', { outline: 1, fog: 0.7 }), 0, 0.8, 0);
  put(g, tmesh(rbox(4, 2.4, 5, 0.2), '#e8e4dc', { outline: 1, fog: 0.7 }), 0, 2.8, 1);
  put(g, tmesh(G.cyl(0.5, 0.5, 2.4, 10), '#2a2a2e', { outline: 0.8, fog: 0.7 }), 0, 4.6, 2.2);
  return g;
}

// ===================== COMMUTER FERRY (generic, no operator name): ~30 m, bow toward -z =====================
// userData: bowPt (local point at the open bow gate, deck height), deckY
export function makeFerry(seed = 1, band = '#2a5a8a') {
  const g = new THREE.Group(), r = rng(seed), o = { outline: 1.4, fog: 0.5 };
  put(g, tmesh(rbox(9, 2.6, 30, 1.0), '#f1eee8', o), 0, 1.0, 0);
  put(g, tmesh(G.box(9.1, 0.7, 29.6), band, { outline: 0, fog: 0.5 }), 0, 1.6, 0);
  put(g, tmesh(G.box(9.2, 0.25, 30.2), '#2a2e34', { outline: 0, fog: 0.5 }), 0, 0.1, 0);
  put(g, tmesh(G.box(8.4, 0.2, 28), '#8a8e92', { outline: 0.6, fog: 0.5 }), 0, 2.35, 0); // main deck
  put(g, tmesh(rbox(7.6, 2.6, 18, 0.25), '#f1eee8', o), 0, 3.7, 2.0); // cabin
  const w = []; for (let z = -6; z < 10.5; z += 1.4) for (const s of [-1, 1]) w.push(M4(s * 3.82, 3.9, z, 0.08, 1.2, 1.0)); g.add(tinst(G.box(1, 1, 1), '#2e3a48', w, null, { outline: 0, fog: 0.5 }));
  put(g, tmesh(rbox(5.6, 2.0, 6, 0.2), '#f1eee8', o), 0, 6.0, 4.0); // upper deck house
  put(g, tmesh(G.box(5.7, 0.7, 6.1), '#2e3a48', { outline: 0, fog: 0.5 }), 0, 6.3, 4.0);
  put(g, tmesh(G.cyl(0.25, 0.25, 2.2, 8), '#d8d4cc', { outline: 0.6, fog: 0.5 }), 0, 8.0, 5.5);
  // bow rails with a gap (the gate), rescue ladder hanging at the bow side, life rings
  const rails = []; for (let z = -13.5; z < -8; z += 0.9) for (const s of [-1, 1]) rails.push(M4(s * 4.1, 3.0, z, 0.08, 1.1, 0.08));
  for (const s of [-1, 1]) rails.push(M4(s * 4.1, 3.55, -10.8, 0.08, 0.08, 5.6));
  g.add(tinst(G.box(1, 1, 1), '#d8d4cc', rails, null, { outline: 0.5, fog: 0.5 }));
  for (const s of [-1, 1]) put(g, tmesh(G.torus(0.35, 0.09), '#e8742a', { outline: 0.5, fog: 0.5 }), s * 3.85, 4.0, -5.5, 0, Math.PI / 2, 0);
  const lad = []; for (let i = 0; i < 6; i++) lad.push(M4(-4.7, 2.2 - i * 0.35, -12.2, 0.06, 0.06, 0.7)); g.add(tinst(G.box(1, 1, 1), '#8a8e92', lad, null, { outline: 0.4, fog: 0.5 }));
  g.userData = { bowPt: V(0, 2.45, -12.5), deckY: 2.45, ladder: V(-4.7, 1.0, -12.2) };
  return g;
}

// ===================== AIRPORT (generic, runway along x; placed far east of the river world) =====================
export const AP = { O: V(4200, 0, -1800), RWY_Y: 3.22, TOWER: V(4200 - 240, 0, -1800 + 380), CAB_Y: 52 };
export function makeAirport() {
  const g = new THREE.Group(), r = rng(77); g.position.copy(AP.O);
  put(g, tmesh(G.box(3200, 3, 1600), '#d4d6d2', { outline: 0, fog: 0.6 }), 0, 1.6, 200); // snowy field (top 3.1, above the city land at 3.0)
  put(g, tmesh(G.box(2400, 0.2, 46), '#4a4e54', { outline: 0, fog: 0.6 }), 0, 3.12, 0); // runway
  const dash = []; for (let x = -1150; x < 1150; x += 40) dash.push(M4(x, 3.24, 0, 20, 0.05, 0.9)); for (const s of [-1, 1]) dash.push(M4(0, 3.24, s * 21, 2400, 0.05, 0.8));
  for (let i = 0; i < 8; i++) for (const s of [-1, 1]) dash.push(M4(-1180 + 15, 3.24, s * (4 + i * 2.2), 30, 0.05, 1.2));
  g.add(tinst(G.box(1, 1, 1), '#f2f0ea', dash, null, { outline: 0, fog: 0.6 }));
  put(g, tmesh(G.box(2400, 0.2, 24), '#5a5e64', { outline: 0, fog: 0.6 }), 0, 3.11, 140); // taxiway
  put(g, tmesh(G.box(1400, 0.2, 130), '#8a8e92', { outline: 0, fog: 0.6 }), -100, 3.11, 330); // apron (cleared concrete)
  // snow banks along the runway, edge lights
  const banks = []; for (let x = -1180; x < 1180; x += 30) for (const s of [-1, 1]) banks.push(M4(x + r() * 10, 3.4, s * (36 + r() * 4), 22 + r() * 10, 1.6, 4 + r() * 3)); g.add(tinst(G.sphere(0.5, 12, 8), '#f4f6f8', banks, null, { outline: 1, fog: 0.6 }));
  const lights = []; for (let x = -1180; x < 1180; x += 60) for (const s of [-1, 1]) lights.push(M4(x, 3.5, s * 25, 0.5, 0.7, 0.5)); g.add(tinst(G.box(1, 1, 1), '#f5cf5a', lights, null, { outline: 0, fog: 0.6 }));
  // terminal with window band, jet bridges, parked plain airliners, hangars
  put(g, tmesh(G.box(700, 18, 60), '#d8d2c4', { outline: 4, fog: 0.6 }), -100, 12, 420);
  put(g, tmesh(G.box(702, 6, 2), '#4a6070', { outline: 0, fog: 0.6 }), -100, 14, 389);
  put(g, tmesh(G.box(700, 1, 60), '#f4f6f8', { outline: 0, fog: 0.6 }), -100, 21.5, 420);
  const parked = [];
  for (let i = 0; i < 4; i++) { const p = makeAirliner({ ol: 3, fog: 0.6, cockpit: false }); p.position.set(-380 + i * 160, 3.2 + 3.9, 330); p.rotation.y = Math.PI; p.userData.gear.visible = true; g.add(p); parked.push(p); put(g, tmesh(G.box(4, 4, 34), '#c8c4ba', { outline: 2, fog: 0.6 }), -380 + i * 160 - 8, 9, 372, 0, 0.3, 0); }
  for (let i = 0; i < 3; i++) { put(g, tmesh(G.box(120, 30, 90), '#9aa2aa', { outline: 4, fog: 0.6 }), 500 + i * 150, 18, 440); put(g, tmesh(G.cyl(60, 60, 120, 20, 1, false, 0, Math.PI), '#8a929a', { outline: 4, fog: 0.6 }), 500 + i * 150, 33, 440, 0, 0, Math.PI / 2); }
  // control tower (exterior): shaft + cab; the cab interior is makeTowerCab, placed at AP.TOWER / AP.CAB_Y
  const tw = new THREE.Group(); tw.position.set(AP.TOWER.x - AP.O.x, 0, AP.TOWER.z - AP.O.z); g.add(tw);
  put(tw, tmesh(G.cyl(5, 6.5, AP.CAB_Y, 16), '#d8d2c4', { outline: 3, fog: 0.6 }), 0, AP.CAB_Y / 2, 0);
  put(tw, tmesh(G.cyl(8.5, 7.5, 1.2, 16), '#5a6068', { outline: 2, fog: 0.6 }), 0, AP.CAB_Y + 0.4, 0);
  put(tw, tmesh(G.cyl(9.2, 8.6, 1.4, 16), '#5a6068', { outline: 2, fog: 0.6 }), 0, AP.CAB_Y + 5.2, 0);
  put(tw, tmesh(G.cyl(3, 3, 1.6, 12), '#d8d2c4', { outline: 1.5, fog: 0.6 }), 0, AP.CAB_Y + 6.5, 0);
  g.userData.towerExterior = tw; g.userData.parked = parked;
  // water around the field (bay) uses the river world's ocean, so the airport only needs its land slab
  for (let i = 0; i < 10; i++) { const c = cloud3d(2100 + i, { fog: 0.4, puffs: 6, outline: 10 }); c.position.set(-1500 + r() * 3000, 700 + r() * 300, -2500 - r() * 1500); c.scale.set(220, 70, 140); g.add(c); }
  return g;
}

// ===================== CONTROL TOWER CAB (interior; windows all around, consoles, radar scope) =====================
// local: floor y 0, the controller sits at the console facing -z (south-west, toward the river); scope at TC.SCOPE
export const TC = { SEAT: V(0, 0, 0.92), SEAT_Y: 0.5, SCOPE: V(0, 1.02, 0.25), DESK_Y: 0.78 };
export function makeTowerCab() {
  const g = new THREE.Group(), o = { outline: 0.6, fog: 0.1 };
  put(g, tmesh(G.cyl(7.2, 7.2, 0.12, 16), '#4a4e56', o), 0, -0.06, 0);
  put(g, tmesh(G.cyl(7.6, 7.6, 0.2, 16), '#3a3e44', o), 0, 3.6, 0);
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; put(g, tmesh(G.box(0.18, 2.7, 0.18), '#3a3e44', o), Math.cos(a) * 7.2, 2.15, Math.sin(a) * 7.2); }
  // console ring (desk + sloped panel), screens, strip boards, phones
  const desk = []; for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; desk.push(M4(Math.cos(a) * 6.3, 0.39, Math.sin(a) * 6.3, 1.4, 0.78, 2.9, -a)); }
  g.add(tinst(G.box(1, 1, 1), '#5a5e66', desk, null, { outline: 0.6, fog: 0.1 }));
  put(g, tmesh(rbox(2.6, 0.08, 1.1, 0.03), '#6a6e76', o), 0, TC.DESK_Y, 0.25);
  put(g, tmesh(G.box(2.6, 0.78, 1.0), '#4a4e56', o), 0, 0.39, 0.2);
  const scope = part(-0.32, -0.32, 0.32, 0.32, 520, (c) => drawScope(c, 0), { fog: 0, flash: 0 }); scope.position.copy(TC.SCOPE).add(V(0, 0.18, -0.25)); scope.rotation.x = -0.55; g.add(scope);
  put(g, tmesh(rbox(0.72, 0.72, 0.12, 0.04), '#2a2e34', o), TC.SCOPE.x, TC.SCOPE.y + 0.18, TC.SCOPE.z - 0.32, -0.55, 0, 0);
  for (const x of [-0.95, 0.95]) put(g, tmesh(rbox(0.5, 0.36, 0.06, 0.02), '#1d2228', o), x, 1.05, -0.1, -0.3, -x * 0.3, 0);
  const strips = []; const r = rng(5); for (let i = 0; i < 8; i++) strips.push(M4(-1.1 + i * 0.06, TC.DESK_Y + 0.05, 0.55, 0.05, 0.02, 0.32)); g.add(tinst(G.box(1, 1, 1), '#f2e8c8', strips, strips.map(() => col(r() < 0.5 ? '#f2e8c8' : '#d8e8f2')), { outline: 0.3, fog: 0.1 }));
  put(g, tmesh(G.box(0.18, 0.06, 0.1), '#1d1d22', o), 0.9, TC.DESK_Y + 0.05, 0.5);
  put(g, tmesh(G.cyl(0.04, 0.035, 0.1, 10), '#f4efe6', o), -0.7, TC.DESK_Y + 0.06, 0.6);
  // the controller's chair
  const ch = new THREE.Group(); ch.position.copy(TC.SEAT); g.add(ch);
  put(ch, tmesh(rbox(0.5, 0.1, 0.5, 0.04), '#2a2a30', o), 0, TC.SEAT_Y - 0.05, 0);
  put(ch, tmesh(rbox(0.5, 0.6, 0.08, 0.04), '#2a2a30', o), 0, 0.88, 0.26, -0.1, 0, 0);
  put(ch, tmesh(G.cyl(0.04, 0.04, 0.42, 8), '#5a5a60', o), 0, 0.24, 0);
  g.userData = { scope };
  return g;
}
// radar scope: dark green disc, range rings, the coastline + river, airport mark; k 0..1 moves the flight's blip from the
// airport north-west, then south down the river (the turn), trail behind it
export function drawScope(c, k) {
  c.fillStyle = '#0a1a14'; c.fillRect(-0.32, -0.32, 0.64, 0.64);
  c.fillStyle = '#0f2a20'; c.beginPath(); c.arc(0, 0, 0.3, 0, 6.3); c.fill();
  c.strokeStyle = '#2a6a4a'; c.lineWidth = 0.003; for (const rr of [0.1, 0.2, 0.3]) { c.beginPath(); c.arc(0, 0, rr, 0, 6.3); c.stroke(); }
  c.strokeStyle = '#3a8a5a'; c.lineWidth = 0.006; c.beginPath(); c.moveTo(-0.08, 0.3); c.bezierCurveTo(-0.07, 0.1, -0.1, -0.05, -0.06, -0.3); c.stroke(); // the river
  c.beginPath(); c.moveTo(-0.02, 0.3); c.bezierCurveTo(-0.01, 0.1, -0.04, -0.05, 0.0, -0.3); c.stroke();
  c.fillStyle = '#5ac88a'; c.fillRect(0.12, -0.02, 0.05, 0.012); // the airport
  const path = (u) => { if (u < 0.35) { const s = u / 0.35; return [0.14 - 0.1 * s, 0.0 + 0.12 * s]; } const s = (u - 0.35) / 0.65; return [0.04 - 0.08 * s, 0.12 - 0.16 * s]; };
  c.fillStyle = '#7af0a8'; for (let i = 0; i < 24; i++) { const u = k * i / 23; const [x, y] = path(u); c.globalAlpha = 0.2 + 0.8 * i / 23; c.beginPath(); c.arc(x, y, 0.004, 0, 6.3); c.fill(); }
  c.globalAlpha = 1; const [bx, by] = path(k); c.fillStyle = '#d8ffe8'; c.beginPath(); c.arc(bx, by, 0.009, 0, 6.3); c.fill();
  c.strokeStyle = 'rgba(122,240,168,0.25)'; c.lineWidth = 0.01; c.beginPath(); c.moveTo(0, 0); c.lineTo(0.3 * Math.cos(k * 20), 0.3 * Math.sin(k * 20)); c.stroke();
}

// ===================== CANADA GEESE (stylised, no gore) =====================
export function makeGoose(seed = 1) {
  const g = new THREE.Group(), r = rng(seed), o = { outline: 0.7, fog: 0.5 };
  put(g, tmesh(G.sphere(0.22, 16, 12), '#7a6a5a', o), 0, 0, 0, 0, 0, 0, 0.9, 0.8, 2.0);
  put(g, tmesh(G.sphere(0.2, 14, 10), '#d8ccb8', { outline: 0, fog: 0.5 }), 0, -0.05, -0.1, 0, 0, 0, 0.85, 0.7, 1.4);
  put(g, tmesh(G.sphere(0.12, 10, 8), '#f2f0ea', { outline: 0, fog: 0.5 }), 0, -0.02, 0.38, 0, 0, 0, 0.9, 0.7, 0.8);
  put(g, tmesh(G.cyl(0.045, 0.06, 0.5, 8), '#1d1a1a', o), 0, 0.08, -0.6, -1.25, 0, 0);
  const head = new THREE.Group(); head.position.set(0, 0.18, -0.86); g.add(head);
  put(head, tmesh(G.sphere(0.075, 12, 10), '#1d1a1a', o), 0, 0, 0, 0, 0, 0, 0.9, 0.9, 1.3);
  put(head, tmesh(G.sphere(0.05, 10, 8), '#f2f0ea', { outline: 0, fog: 0.5 }), 0, -0.02, 0.01, 0, 0, 0, 1.6, 0.6, 1.0); // chinstrap
  put(head, tmesh(G.cyl(0.0, 0.03, 0.1, 8), '#1d1a1a', { outline: 0.4, fog: 0.5 }), 0, -0.01, -0.13, -Math.PI / 2);
  put(g, tmesh(G.sphere(0.09, 10, 8), '#1d1a1a', o), 0, 0.03, 0.46, 0, 0, 0, 1.2, 0.5, 0.8); // tail
  const wings = [];
  for (const s of [-1, 1]) { const w = new THREE.Group(); w.position.set(s * 0.15, 0.06, -0.05); g.add(w); put(w, tmesh(G.box(0.7, 0.04, 0.34), '#6a5a4a', o), s * 0.36, 0, 0); put(w, tmesh(G.box(0.36, 0.035, 0.26), '#3a302a', { outline: 0.4, fog: 0.5 }), s * 0.85, 0, 0.04); wings.push(w); }
  const ph = r() * 6;
  g.userData.flap = (t, amt = 1) => wings.forEach((w, i) => { w.rotation.z = (i ? 1 : -1) * Math.sin(t * 7 + ph) * 0.65 * amt; });
  return g;
}
// a V-flock; userData.update(t) flaps; members' offsets in userData.slots
export function makeFlock(n = 15, seed = 3) {
  const g = new THREE.Group(), r = rng(seed), birds = [];
  for (let i = 0; i < n; i++) { const b = makeGoose(seed * 50 + i); const k = Math.ceil(i / 2), s = i % 2 ? 1 : -1; b.position.set(s * k * 2.1 + (r() - 0.5) * 0.6, (r() - 0.5) * 0.8 - k * 0.15, k * 1.9 + (r() - 0.5) * 0.7); b.scale.setScalar(0.85); g.add(b); birds.push(b); }
  g.userData.birds = birds; g.userData.update = (t) => birds.forEach((b) => b.userData.flap(t));
  return g;
}
// feather puff: a burst of soft grey-white puffs + a few feathers (k 0..1 = time since the hit)
export function makePuff(seed = 1) {
  const g = new THREE.Group(), r = rng(seed), parts = [];
  for (let i = 0; i < 16; i++) { const m = tmesh(G.sphere(0.35, 12, 8), i % 3 ? '#e8e6e0' : '#b8b0a4', { outline: 0.5, fog: 0.5 }); g.add(m); parts.push({ m, d: V(r() - 0.5, r() - 0.3, r() - 0.2).normalize(), sp: 0.6 + r() }); }
  for (let i = 0; i < 10; i++) { const m = tmesh(G.box(0.05, 0.01, 0.22), '#7a6a5a', { outline: 0.3, fog: 0.5 }); g.add(m); parts.push({ m, d: V(r() - 0.5, r() - 0.2, r() - 0.3).normalize(), sp: 1.5 + r() * 2, f: true }); }
  g.userData.set = (k) => { g.visible = k > 0 && k < 1.5; parts.forEach((p, i) => { p.m.position.copy(p.d).multiplyScalar(k * p.sp * 3); p.m.scale.setScalar(p.f ? 1 : Math.max(0.01, (0.4 + k * 2.2) * (1 - k * 0.5))); if (p.f) p.m.rotation.set(k * 6 + i, k * 4, i); }); };
  return g;
}

// people on the wing (simple extras in winter coats), standing on given world points
export function makeWingCrowd(n, seed) {
  const g = new THREE.Group(), r = rng(seed), ppl = [];
  const coats = ['#3a4a5a', '#7a3a3a', '#5a4a3a', '#2a2e34', '#8a7a5a', '#4a5a4a', '#6a4a5a', '#c8b89a', '#2a3a5a'];
  for (let i = 0; i < n; i++) { const e = makeExtra(9300 + seed * 40 + i, { coat: coats[i % coats.length], hair: ['#2a2426', '#6a4a2a', '#9a948a', '#3a2219', '#c8a060'][i % 5], vest: r() < 0.6 ? '#f2c230' : null }); g.add(e); ppl.push(e); }
  g.userData.ppl = ppl; return g;
}
