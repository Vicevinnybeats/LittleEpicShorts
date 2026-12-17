// Day 9 RE-HOOK REMAKE (ep9r, scorecard): ep9.js + edit list (cut the setup line, true re-hooks with their own
// shots) + look v2. Old shot times stay; renderAt maps the new timeline onto them (ep9r_edl.js).
// Day 9 (~86 s): "His plane lost both engines over New York City, with 155 people on board. And everyone lived."
// 15 Jan 2009: a twin-jet airliner takes off from LaGuardia, hits a flock of Canada geese at about 2,800 ft, both engines
// go quiet; Captain Chesley "Sully" Sullenberger and First Officer Jeffrey Skiles glide over the city, can't make it back,
// and ditch on the Hudson 208 s after the bird strike. People stand on the wings and in the rafts, the ferries come, all 155
// survive; Sully walks the sinking cabin twice. Owner rules: plain white airliner with a grey stripe (no airline name,
// logo or registration), plain uniforms (no wings, no insignia), stylised geese (thumps + feather puffs, no gore), generic
// skyline, bridge and ferries, water only "freezing", injuries left out. Rigs: person.js. Sets: sets_ep9.js.
// Camera: Zelva layer (zcam.js v2 presets). Shot times are VOICE times (scene time = voice + O).
import * as THREE from 'three';
THREE.ColorManagement.enabled = false;
import { PAL } from './draw.js';
import { SCENE_U } from './layer.js';
import { makePost } from './post.js';
import { makePerson } from './person.js';
import { LIGHT_U, tmesh, G, rbox } from './toon.js';
import { makeSky2, makeCabin } from './sets_ep2.js';
import { seaY } from './sets_ep3.js';
import { zelvaMove } from './zcam.js';
import { makeAirliner, makeNY, makeFerry, makeAirport, makeTowerCab, drawScope, drawScreen, makeFlock, makePuff, makeWingCrowd, NY, AP, TC, CP } from './sets_ep9.js';

const W = 1080, H = 1920;
const O = 0.3;
import { EDL, n2o, o2n, NEW_DUR } from './ep9r_edl.js';
const DURATION = 86.1; // old timeline
export { NEW_DUR as DURATION };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const ease = (x) => (x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x));
const expoOut = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(2, -10 * x));
const lerp = (a, b, s) => a + (b - a) * s;
const lv = (a, b, s) => a.clone().lerp(b, s);
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const bump = (t, c, w) => Math.max(0, 1 - Math.abs(t - c) / w);

const WSKY = ['#e6dfd4', '#b4c4d2', '#7890a8'];
const LIGHTS = {
  winter: { key: [-0.5, 0.42, 0.62], keyC: [1, 0.93, 0.84], shade: [0.5, 0.55, 0.66], rim: [1, 0.9, 0.8], fog: '#c8ccd2', dens: 0.00032, tint: [1, 1, 1], sky: WSKY, sun: [-0.5, 0.22, 0.62] },
  cabin: { key: [0.3, 0.9, 0.35], keyC: [1, 0.95, 0.86], shade: [0.6, 0.58, 0.62], rim: [1, 0.95, 0.9], fog: '#d8d4cc', dens: 0.004, tint: [1, 1, 1], clear: '#d8d4cc' },
  sink: { key: [0.2, 0.8, 0.4], keyC: [0.72, 0.82, 0.92], shade: [0.34, 0.42, 0.52], rim: [0.6, 0.8, 0.95], fog: '#4a5a66', dens: 0.016, tint: [0.86, 0.93, 1], clear: '#4a5a66' },
  late: { key: [-0.62, 0.3, 0.5], keyC: [1, 0.86, 0.72], shade: [0.52, 0.52, 0.64], rim: [1, 0.82, 0.62], fog: '#d4c8c0', dens: 0.0003, tint: [1, 0.98, 0.95], sky: ['#f0d0b0', '#b8bcc8', '#6a7c98'], sun: [-0.62, 0.14, 0.5] },
};

export async function init(canvasEl, words) {
  const renderer = new THREE.WebGLRenderer({ canvas: canvasEl, antialias: false, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1); renderer.setSize(W, H, false);
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, W / H, 0.02, 16000);
  await document.fonts.load('900 100px Poppins'); await document.fonts.load('italic 600 100px Poppins'); await document.fonts.load('800 100px Poppins');
  const sky = makeSky2(); sky.scale.setScalar(5); scene.add(sky);

  // ---------- sets ----------
  const ny = makeNY(), ap = makeAirport(), tcab = makeTowerCab(), cab = makeCabin(makePerson);
  const TCO = V(AP.TOWER.x, AP.CAB_Y + 1.0, AP.TOWER.z); tcab.position.copy(TCO); tcab.rotation.y = Math.PI / 2; // the scope desk looks west, at the river
  const CO = V(6000, 1500, 6000); cab.group.position.copy(CO);
  [ny, ap, tcab, cab.group].forEach((g) => scene.add(g));
  const SETS = { ny: [ny, ap, tcab], cabin: [cab.group] };
  const ALL = [ny, ap, tcab, cab.group];
  const OC = ny.userData.ocean.userData.u;
  // cabin extras: aft bulkhead, rising water for the sinking cabin
  const aft = tmesh(G.box(3.4, 3.2, 0.1), '#d8d0c0', { outline: 0 }); cab.group.add(aft); aft.position.set(0, 1.2, 1.9);
  const water = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.02, 17.6), new THREE.MeshBasicMaterial({ color: '#3e6a78', transparent: true, opacity: 0.72, depthWrite: false, fog: false })); water.position.set(0, 0.2, -7); cab.group.add(water);
  const C = (x, y, z) => cab.group.localToWorld(V(x, y, z));
  const TW = (x, y, z) => tcab.localToWorld(V(x, y, z));

  // ---------- the airliner (one rig: exterior, cockpit, rafts) ----------
  const AL = makeAirliner(); AL.rotation.order = 'YXZ'; scene.add(AL);
  const AU = AL.userData, CK = AU.cockpit, CKU = CK.userData;
  const plane = (x, y, z, yaw, pitch = 0, roll = 0, { gear = false, ck = false } = {}) => {
    AL.visible = true; AL.position.set(x, y, z); AL.rotation.set(pitch, yaw, roll); AU.gear.visible = gear; AU.exterior.visible = !ck; CK.visible = ck; AL.updateMatrixWorld(true);
  };
  const PL = (x, y, z) => AL.localToWorld(V(x, y, z)); // airliner local -> world
  const CKW = (x, y, z) => CK.localToWorld(V(x, y, z)); // cockpit local -> world
  const fwdP = () => V(-Math.sin(AL.rotation.y), 0, -Math.cos(AL.rotation.y));
  const engines = (tv, mode, smoke = 0.5) => { for (const e of [AU.engL, AU.engR]) { const sp = mode === 'run' ? 55 : mode === 'spin' ? 14 : 1.6; e.spin(tv * sp); e.smoke(tv, mode === 'run' ? 0 : smoke); } };
  // the glide: south down the Hudson, over the bridge at ~270 m, onto the water near midtown
  const gx = (z) => lerp(-120, -60, clamp01((z + 6500) / 6650));
  const gy = (z) => Math.max(0.95, z < NY.BRIDGE_Z ? 270 + (NY.BRIDGE_Z - z) * 0.12 : 270 * Math.pow(Math.max(0, (150 - z) / (150 - NY.BRIDGE_Z)), 1.3));
  const glideAt = (z) => V(gx(z), gy(z), z);
  const glide = (z, tv, smoke = 0.4) => { const p = glideAt(z); plane(p.x, p.y, z, Math.PI, 0.035, 0.01 * Math.sin(tv * 0.7)); engines(tv, 'dead', smoke); };
  const FL = V(-58, 0.85, 230), FLYAW = Math.PI + 0.12; // floating
  const float = (tv, sink = 0) => { plane(FL.x, FL.y - sink + seaY(FL.x, FL.z, tv, 0.25) * 0.5, FL.z, FLYAW, 0.03 + 0.005 * Math.sin(tv * 0.8), 0.01 * Math.sin(tv * 0.6)); engines(tv, 'dead', 0); };
  // where the strike happens: climbing north-west over the Bronx
  const P0 = V(1300, 860, -4600), Y0 = 0.6;

  // ---------- props ----------
  const ferries = [makeFerry(1, '#2a5a8a'), makeFerry(2, '#3a6a4a'), makeFerry(3, '#2a3a5a'), makeFerry(4, '#7a3a3a')];
  ferries.forEach((f) => { f.rotation.order = 'YXZ'; scene.add(f); });
  const flock = makeFlock(15, 3); scene.add(flock);
  const puffL = makePuff(5), puffR = makePuff(6); scene.add(puffL, puffR);
  const bag = new THREE.Group(); { bag.add(tmesh(rbox(0.36, 0.5, 0.22, 0.04), '#1d2228', { outline: 0.5 })); bag.children[0].position.y = 0.3; for (const s of [-1, 1]) { const r = tmesh(G.cyl(0.008, 0.008, 0.4, 8), '#9aa0a8', { outline: 0.3 }); r.position.set(s * 0.1, 0.75, 0.1); bag.add(r); const w = tmesh(G.cyl(0.035, 0.035, 0.03, 10), '#111', { outline: 0.3 }); w.position.set(s * 0.14, 0.035, 0.08); w.rotation.z = Math.PI / 2; bag.add(w); } const hd = tmesh(G.box(0.24, 0.03, 0.035), '#2a2e34', { outline: 0.3 }); hd.position.set(0, 0.95, 0.1); bag.add(hd); } scene.add(bag);
  const BAG_TOP = V(0, 0.95, 0.1);
  const binder = tmesh(rbox(0.22, 0.03, 0.3, 0.01), '#c8a030', { outline: 0.4 }); scene.add(binder);
  const spray = new THREE.Group(); { const r = (i) => Math.abs(Math.sin(i * 12.9898) * 43758.5) % 1; for (let i = 0; i < 46; i++) { const m = tmesh(G.sphere(1, 12, 8), i % 4 ? '#f2f4f4' : '#d8e2e4', { outline: 0.6, fog: 0.5 }); m.userData.d = V((r(i) - 0.5) * 2, 0.3 + r(i + 7) * 0.9, (r(i + 3) - 0.5) * 2).normalize(); m.userData.z = -14 + r(i + 11) * 30; spray.add(m); } } scene.add(spray);
  const sprayAt = (k) => { spray.visible = k > 0 && k < 1.6; spray.position.copy(AL.position); spray.rotation.y = AL.rotation.y; spray.children.forEach((m) => { const d = m.userData.d; const kk = Math.min(k, 1.6); m.position.set(d.x * (2.4 + kk * 6), -0.9 + d.y * kk * 6 - kk * kk * 3.2, m.userData.z + kk * 4); m.scale.setScalar(Math.max(0.01, (0.35 + kk * 0.9) * (1 - clamp01((k - 0.7) / 0.9)))); }); };
  const roof = new THREE.Group(); { const o = { outline: 3, fog: 0.75 }; roof.add(tmesh(G.box(34, 120, 34), '#b89a80', o)); roof.children[0].position.y = 63; const t = tmesh(G.box(34.4, 0.8, 34.4), '#f4f6f8', { outline: 0, fog: 0.75 }); t.position.y = 123.4; roof.add(t); const tank = tmesh(G.cyl(2.2, 2.2, 4, 14), '#7a5a42', { outline: 1.2, fog: 0.75 }); tank.position.set(-6, 129, 4); roof.add(tank); const cone = tmesh(new THREE.ConeGeometry(2.5, 1.6, 14), '#5a4434', { outline: 1, fog: 0.75 }); cone.position.set(-6, 131.8, 4); roof.add(cone); for (const [x, z] of [[-7.6, 2.4], [-4.4, 2.4], [-7.6, 5.6], [-4.4, 5.6]]) { const l = tmesh(G.box(0.3, 3.4, 0.3), '#3a3a3e', { outline: 0.6, fog: 0.75 }); l.position.set(x, 125.3, z); roof.add(l); } for (const s of [-1, 1]) { const p = tmesh(G.box(34, 1.2, 0.5), '#9a8070', { outline: 1, fog: 0.75 }); p.position.set(0, 124.2, s * 16.8); roof.add(p); } const c = tmesh(G.box(3, 3, 3), '#8a6a5a', { outline: 1, fog: 0.75 }); c.position.set(9, 125, -9); roof.add(c); } roof.position.set(420, 0, -4700); scene.add(roof);
  const ROOFTOP = V(420, 123.8, -4700);

  // ---------- people ----------
  const sully = makePerson('officer', { hair: '#cfcbc4', moustache: true, peaked: null, age: 0.55, watch: true });
  const skiles = makePerson('officer', { hair: '#7a6a58', peaked: null, age: 0.4 });
  const fa1 = makePerson('vesna', { cap: false, scarf: '#3a5a8a', hair: '#c8a060' });
  const ctl = makePerson('clerk', { jacket: null, shirt: '#8a9ab0', tie: null, glasses: true, hair: '#4a3a2c' });
  const pA = makePerson('annCoat', { jacket: '#7a3a3a', hair: '#3a2219' });
  const pB = makePerson('tsutomu', { jacket: '#2a3a5a', shirt: '#d8d0c0', briefcase: false, watch: false, hair: '#5a4a3a' });
  const deck = makePerson('honke', { jacket: '#2a3a5a', scarf: null, flatcap: '#2a2a2e', shirt: '#f2c230', age: 0.3 });
  const PEOPLE = { sully, skiles, fa1, ctl, pA, pB, deck };
  Object.values(PEOPLE).forEach((p) => { p.root.rotation.order = 'YXZ'; scene.add(p.root); });
  const DEF = { walk: 0, walkAmt: 0, yaw: 0, pitch: 0, roll: 0, lookX: 0, lookY: 0, eyeOpen: 1, blink: 0, brow: 0, worry: 0, mouth: 'line', mouthOpen: 0, sit: 0, knee: null, crossR: 0, crossL: 0, armR: 0, armL: 0, elbowR: 0, elbowL: 0, talk: 0, shock: 0, bodyYaw: 0, hunch: 0, noBrows: 0, hatOff: 0 };
  const place = (p, x, y, z, ry = 0) => { p.root.visible = true; p.root.position.set(x, y, z); p.root.rotation.set(0, ry, 0); };
  const placeV = (p, v, ry = 0) => place(p, v.x, v.y, v.z, ry);
  const blinkAt = (tv, seed) => { const ph = (tv + seed * 1.37) % 3.3; return bump(ph, 0.1, 0.08); };
  const front = (p, d, side = 0, up = 0) => { const a = p.root.rotation.y; return p.point('face').add(V(Math.sin(a) * d + Math.cos(a) * side, up, Math.cos(a) * d - Math.sin(a) * side)); };
  const face = (p) => p.point('face');
  const fwdOf = (p) => { const a = p.root.rotation.y; return V(Math.sin(a), 0, Math.cos(a)); };
  const rightOf = (p) => { const a = p.root.rotation.y; return V(-Math.cos(a), 0, Math.sin(a)); };
  const rel = (p, d, s = 0, h = 0) => { const k = p.root.scale.x; return p.point('chest').add(fwdOf(p).multiplyScalar(d * k)).add(rightOf(p).multiplyScalar(s * k)).add(V(0, h * k, 0)); };
  const walkTo = (p, A, B, u, speed = 9) => { const pos = lv(A, B, u); const d = B.clone().sub(A); place(p, pos.x, pos.y, pos.z, Math.atan2(d.x, d.z)); p.set({ walk: u * speed, walkAmt: 1 }); };
  const SMILE = { mouth: 'line', brow: 0.25 };
  const CALM = { brow: -0.1, mouth: 'line' };
  const HUG = { armR: 0.55, elbowR: 2.1, crossR: 0.75, armL: 0.55, elbowL: 2.1, crossL: 0.75 }; // arms hugged across the chest (cold)

  // ---------- cockpit: pilots seated, hands on the sidesticks (sticks placed where the hands are) ----------
  const seatW = (side) => CK.localToWorld((side < 0 ? CP.CAPT : CP.FO).clone());
  const knob = (i) => CK.localToWorld(CKU.sticks[i].position.clone().add(V(0, 0.17, 0)));
  const pilots = (tv, sS = {}, kS = {}, { sHand = 1, kHand = 1 } = {}) => {
    const a = AL.rotation.y + Math.PI, sy = CKW(0, CP.SEAT_Y, 0).y;
    const c = seatW(-1), f = seatW(1);
    place(sully, c.x, c.y, c.z, a); sully.set({ sit: 1, blink: blinkAt(tv, 1), armL: 0.5, elbowL: 1.0, armR: 0.35, elbowR: 1.3, crossR: 0.3, ...CALM, ...sS }); sully.sitOn(sy);
    place(skiles, f.x, f.y, f.z, a); skiles.set({ sit: 1, blink: blinkAt(tv, 2), armR: 0.5, elbowR: 1.0, armL: 0.35, elbowL: 1.3, crossL: 0.3, ...CALM, ...kS }); skiles.sitOn(sy);
    if (sHand) sully.reach('L', knob(0)); if (kHand) skiles.reach('R', knob(1));
  };
  { // calibrate the sticks: on the outer console, a comfortable reach forward-down from each pilot's shoulder
    plane(0, 0, 0, 0, 0, 0, { ck: true }); pilots(0, {}, {}, { sHand: 0, kHand: 0 });
    [[0, sully, -1], [1, skiles, 1]].forEach(([i, p, s]) => { p.reach(s < 0 ? 'L' : 'R', rel(p, 0.3, s * 0.36, -0.34), { quiet: true }); const w = p.point(s < 0 ? 'handL' : 'handR'); const l = CK.worldToLocal(w.clone()); const st = CKU.sticks[i]; st.position.set(l.x, l.y - 0.17, l.z); const con = CKU.cons[i]; const h = l.y - 0.17; con.position.set(l.x + s * 0.04, h / 2, l.z + 0.05); con.scale.set(1, h / 0.62, 1); });
    CKU.qrh.visible = false;
  }
  const warnOn = (tv, on) => { CKU.warn.forEach((w) => { w.visible = on && Math.sin(tv * 12) > -0.2; }); };
  let scrOut = -1;
  const screensOut = (out) => { const o = out ? 1 : 0; if (o === scrOut) return; scrOut = o; CKU.screens.forEach((sc, i) => { const x = [-0.82, -0.5, -0.16, 0.16, 0.5, 0.82][i]; sc.userData.redraw((c) => drawScreen(c, Math.abs(x) > 0.6 ? 'pfd' : Math.abs(x) > 0.3 ? 'nd' : 'eng', o)); }); };
  let scopeK = -1;
  const scope = (k) => { const q = Math.round(k * 60) / 60; if (q === scopeK) return; scopeK = q; tcab.userData.scope.userData.redraw((c) => drawScope(c, q)); };
  // the tower controller, seated at the scope desk
  const controller = (tv, s = {}, hand = true) => { const p = TW(TC.SEAT.x, 0, TC.SEAT.z); place(ctl, p.x, p.y, p.z, tcab.rotation.y + Math.PI); ctl.set({ sit: 1, blink: blinkAt(tv, 4), armR: 0.6, elbowR: 1.1, armL: 0.6, elbowL: 1.1, lookY: -0.35, ...s }); ctl.sitOn(TW(0, TC.SEAT_Y, 0).y); if (hand) { ctl.reach('R', TW(0.32, TC.DESK_Y + 0.02, 0.5)); ctl.reach('L', TW(-0.36, TC.DESK_Y + 0.02, 0.55)); } };
  // cabin passengers (my two, in row 3; the generic ones near them are hidden)
  const ROWZ = (r) => 0.2 - r * 0.85;
  const SEAT_A = V(-0.62, 0, ROWZ(3)), SEAT_B = V(-1.15, 0, ROWZ(3));
  cab.pax.forEach((m) => { const p = m.position; if (Math.abs(p.z - SEAT_A.z) < 0.3 && p.x < 0) m.userData.hide = true; });
  const backTop = (x, row) => C(x, 1.06, ROWZ(row) + 0.29); // rear face of the seat back of a row (the row in front of row r is r + 1: they face -z)
  const paxSeat = (p, seat, tv, s = {}, seed = 3) => { const w = C(seat.x, 0, seat.z + 0.02); place(p, w.x, w.y, w.z, Math.PI); p.set({ sit: 1, blink: blinkAt(tv, seed), armR: 0.5, elbowR: 1.2, armL: 0.5, elbowL: 1.2, ...s }); p.sitOn(C(0, 0.51, 0).y); };
  const brace = (p, seat) => { p.reach('R', backTop(seat.x + 0.1, 4)); p.reach('L', backTop(seat.x - 0.1, 4)); };

  // wing crowds and raft crowds (local points on the wings, computed once)
  plane(0, 0, 0, 0);
  const crowdW = makeWingCrowd(16, 1), crowdR = makeWingCrowd(10, 2); scene.add(crowdW, crowdR);
  const WPTS = []; [[1, 0.12, 0.5], [1, 0.22, 0.35], [1, 0.3, 0.62], [1, 0.4, 0.45], [1, 0.5, 0.3], [1, 0.58, 0.55], [1, 0.68, 0.4], [1, 0.16, 0.75], [-1, 0.14, 0.45], [-1, 0.26, 0.6], [-1, 0.36, 0.35], [-1, 0.46, 0.55], [-1, 0.56, 0.4], [-1, 0.66, 0.6], [-1, 0.22, 0.25], [-1, 0.74, 0.45]].forEach(([s, sp, ch]) => WPTS.push(AU.wingPt(s, sp, ch)));
  const RPTS = []; for (let i = 0; i < 10; i++) { const s = i < 5 ? 1 : -1, j = i % 5; RPTS.push([s, V(s * (2.0 + 2.0) + ((j % 2) - 0.5) * 1.0, -0.6, -11.2 - 1.6 + j * 0.8)]); }
  const crowdOn = (tv, wing = 1, rafts = 0) => {
    crowdW.visible = wing > 0; crowdR.visible = rafts > 0;
    crowdW.userData.ppl.forEach((e, i) => { const n = Math.ceil(16 * wing); e.visible = i < n; const w = PL(WPTS[i].x, WPTS[i].y, WPTS[i].z); e.position.copy(w); e.rotation.set(0, AL.rotation.y + (i % 3 - 1) * 0.9 + (WPTS[i].x > 0 ? -1 : 1) * 0.6, 0); e.userData.head.rotation.y = 0.3 * Math.sin(tv * 0.7 + i); });
    crowdR.userData.ppl.forEach((e, i) => { const [s, l] = RPTS[i]; e.visible = rafts > 0 && (s > 0 ? AU.raftR.visible : AU.raftL.visible); e.position.copy(PL(l.x, l.y, l.z)); e.rotation.set(0, AL.rotation.y + Math.PI * 0.5 * s + (i % 2) * 0.5, 0); });
  };
  const rafts = (on, k = 1) => { for (const r of [AU.raftL, AU.raftR]) { r.visible = on; r.position.y = -0.62; r.scale.set(k, k, k); } AU.doorL.rotation.y = on ? -1.9 : 0; AU.doorR.rotation.y = on ? 1.9 : 0; AU.overL.rotation.y = on ? -1.6 : 0; AU.overR.rotation.y = on ? 1.6 : 0; };
  // ferries: bob on the river; ferryAt puts the bow at a world point, heading toward yaw
  const ferryAt = (f, pt, yaw, tv, bobK = 1) => { f.visible = true; f.position.set(0, 0, 0); f.rotation.set(0, yaw, 0); f.updateMatrixWorld(true); const off = f.localToWorld(f.userData.bowPt.clone().setY(0)); f.position.set(pt.x - off.x, seaY(pt.x, pt.z, tv, 0.25) * bobK - 0.2, pt.z - off.z); f.rotation.set(0.01 * Math.sin(tv * 0.9 + pt.x), yaw, 0.012 * Math.sin(tv * 1.1)); f.updateMatrixWorld(true); };
  const FW = (f, x, y, z) => f.localToWorld(V(x, y, z));
  const fleet = (tv, k = 1) => { // the boats closing in on the plane (k 0 far .. 1 alongside)
    const T = PL(17, 0, -2); ferryAt(ferries[0], lv(T.clone().add(V(-160, 0, 40)), T.clone().add(V(-6, 0, 2)), ease(k)), -Math.PI / 2 + 0.2, tv);
    ferryAt(ferries[1], lv(PL(-18, 0, 30).add(V(150, 0, 140)), PL(-12, 0, 18), ease(k)), Math.PI * 0.8, tv);
    ferryAt(ferries[2], lv(PL(0, 0, -40).add(V(60, 0, 260)), PL(-8, 0, -30), ease(k)), Math.PI + 0.4, tv);
    ferryAt(ferries[3], lv(PL(20, 0, 30).add(V(-200, 0, 200)), PL(16, 0, 26), ease(k)), -0.6, tv);
  };

  const post = makePost(renderer, W, H);
  // LOOK v2 (owner 17 Dec): brighter, richer colour, soft vignette, stronger rim + soft highlight spots
  post.fin.uniforms.uExpo.value = 1.07; post.fin.uniforms.uSat.value = 1.15; post.fin.uniforms.uVig.value = 0.84;
  LIGHT_U.uRimAmt.value = 0.34; LIGHT_U.uGloss.value = 0.16;

  // ---------- captions, word cards, lower thirds ----------
  const chunks = []; let cur = [];
  for (const w of words) { cur.push(w); if (cur.length === 3 || /[.,!?:]$/.test(w.w)) { chunks.push(cur); cur = []; } }
  if (cur.length) chunks.push(cur);
  const capChunks = chunks.map((c, i) => ({ text: c.map((w) => w.w).join(' '), s: c[0].s + O, e: Math.min((chunks[i + 1] ? chunks[i + 1][0].s : c[c.length - 1].e + 0.6) + O, c[c.length - 1].e + O + 0.9) }));
  const CARDS = [
    [2.66, 4.3, 'NEW YORK CITY'], [4.5, 6.9, '155 ON BOARD'], [14.48, 16.0, 'JANUARY 2009'], [19.14, 20.8, 'LAGUARDIA'], [20.88, 22.2, 'TWO MINUTES LATER'],
    [23.4, 25.0, 'CANADA GEESE'], [30.33, 31.7, 'UNDER 3,000 FEET'], [43.4, 44.8, 'THE HUDSON'], [47.56, 49.2, 'BRACE FOR IMPACT'], [58.6, 60.0, 'FREEZING'],
    [67.6, 69.6, '208 SECONDS'], [69.74, 72.4, 'ALL 155 SURVIVE'], [72.8, 73.7, 'THE TWIST'], [77.12, 77.9, 'TWICE'],
  ].map(([s, e, text]) => ({ s: o2n(s + O, 'start'), e: o2n(e + O, 'end'), text })).filter((c) => c.e - c.s > 0.3);
  const LOWER = [{ s: 36.45 + O, e: 38.3 + O, text: "CAPTAIN CHESLEY 'SULLY' SULLENBERGER", sub: "AIRLINE CAPTAIN" }].map((l) => ({ ...l, s: o2n(l.s, 'start'), e: o2n(l.e, 'end') }));
  let capKey = '';
  function drawText(t) {
    const ch = capChunks.find((c) => t >= c.s && t < c.e);
    const cd = CARDS.find((c) => t >= c.s && t < c.e);
    const lo = LOWER.find((c) => t >= c.s && t < c.e);
    const pop2 = ch ? Math.min(1, (t - ch.s) / 0.12) : 1;
    const cpop = cd ? Math.min(1, (t - cd.s) / 0.16) : 1;
    const lpop = lo ? Math.min(1, (t - lo.s) / 0.3) : 1;
    const key = (ch ? ch.text + pop2.toFixed(2) : '') + '|' + (cd ? cd.text + cpop.toFixed(2) : '') + '|' + (lo ? lo.text + lpop.toFixed(2) : '');
    if (key === capKey) return;
    capKey = key;
    const g = post.capCanvas.getContext('2d');
    g.clearRect(0, 0, W, H);
    g.lineJoin = 'round'; g.textAlign = 'center'; g.textBaseline = 'middle';
    if (ch) {
      const size = 92 * (1.15 - 0.15 * pop2);
      g.font = `900 ${size}px Poppins`;
      const tx = ch.text.replace(/[.,:]$/, '');
      const k = Math.min(1, 980 / (g.measureText(tx).width + 20));
      g.save(); g.translate(W / 2, H * 0.78); g.scale(k, k);
      g.fillStyle = 'rgba(15,20,26,0.55)'; g.fillText(tx, 6, 9);
      g.lineWidth = 16; g.strokeStyle = PAL.ink; g.strokeText(tx, 0, 0);
      g.fillStyle = PAL.butter; g.fillText(tx, 0, 0);
      g.restore();
    }
    if (cd) {
      g.save(); g.translate(W / 2, H * 0.17); g.rotate(-0.035); const sc = 1.25 - 0.25 * expoOut(cpop); g.scale(sc, sc);
      g.font = '900 104px Poppins'; const w = g.measureText(cd.text).width;
      const k = Math.min(1, 900 / (w + 68)); g.scale(k, k);
      g.fillStyle = PAL.ink; g.fillRect(-w / 2 - 34, -72, w + 68, 144);
      g.fillStyle = '#d8282c'; g.fillRect(-w / 2 - 34, 56, w + 68, 16);
      g.fillStyle = PAL.cream; g.fillText(cd.text, 0, 4);
      g.restore();
    }
    if (lo) {
      const x = 70 - (1 - expoOut(lpop)) * 400, y = H * 0.635;
      g.textAlign = 'left'; g.font = '900 64px Poppins'; const w0 = g.measureText(lo.text).width; const kk = Math.min(1, 900 / (w0 + 48)); g.font = `900 ${Math.floor(64 * kk)}px Poppins`; const w = g.measureText(lo.text).width;
      g.fillStyle = PAL.ink; g.fillRect(x - 24, y - 52, w + 48, 104);
      g.fillStyle = '#d8282c'; g.fillRect(x - 24, y - 52, 12, 104);
      g.fillStyle = PAL.cream; g.fillText(lo.text, x, y + 2);
      g.font = '900 36px Poppins'; const w2 = g.measureText(lo.sub).width;
      g.fillStyle = PAL.butter; g.fillRect(x - 24, y + 52, w2 + 48, 56); g.fillStyle = PAL.ink; g.fillText(lo.sub, x, y + 82);
      g.textAlign = 'center';
    }
    post.capTex.needsUpdate = true;
  }

  // ---------- shots ----------
  const S = [];
  const shot = (s, e, set, light, cast, cam, extra = {}) => S.push({ s, e, set, light, cast, cam, ...extra });
  let fade = 0, flashW = 0;

  // ===== HOOK "His plane lost both engines": the right engine, fan windmilling, a thin smoke trail; skyline behind
  const HZ0 = -2100;
  const hookPlane = (k, tv) => glide(HZ0 + 70 * k, tv, 0.45);
  const hookCam = () => ({ pos: PL(11.5, -1.2, -11.5), look: PL(5.7, -2.2, -3.0), lens: 22, focus: PL(5.7, -2.35, -4.0), fstop: 5 });
  const LOOPK = (tv) => tv + 0.3 + 1.6;
  shot(-1, 1.06, 'ny', 'winter', (tv, u) => { hookPlane(LOOPK(tv), tv); }, (tv, u) => hookCam(), { zm: { preset: 'pushFace' } });
  // "...over": the whole plane gliding, both engines trailing smoke, Manhattan behind
  shot(1.06, 2.66, 'ny', 'winter', (tv, u) => { hookPlane(LOOPK(tv), tv); },
    (tv, u) => ({ pos: PL(34, -7, -30), look: PL(0, -1, 0), lens: 24, focus: PL(0, 0, 0), fstop: 8 }), { zm: { preset: 'pullReveal' } });
  // "Over New York City.": high above the river: the plane small between the skylines, the bridge far behind
  shot(2.66, 4.3, 'ny', 'winter', (tv, u) => { hookPlane(LOOPK(tv), tv); },
    (tv, u) => { const p = AL.position.clone(); return { pos: p.clone().add(V(50, 55, -150)), look: p.clone().add(V(0, -25, 160)), lens: 24, focus: p, fstop: 11 }; }, { zm: { preset: 'craneUp' } });
  // "With 155 people on board.": the cabin, rows of faces
  const cabinCast = (tv, s = {}) => { cab.pax.forEach((m) => { m.visible = !m.userData.hide; }); paxSeat(pA, SEAT_A, tv, { lookX: 0.1, hunch: 0.3, ...s }, 3); paxSeat(pB, SEAT_B, tv, { lookX: 0.2, lookY: 0.1 }, 5); };
  shot(4.3, 5.7, 'cabin', 'cabin', (tv, u) => { cabinCast(tv); pA.reach('R', backTop(SEAT_A.x + 0.1, 4)); },
    (tv, u) => ({ pos: C(0.1, 1.4, ROWZ(5) - 0.1), look: C(-0.85, 1.0, ROWZ(3)), lens: 22, focus: face(pA), fstop: 2.8 }), { zm: { preset: 'slideFaces' } });
  // "...on board.": her hands grip the seat back in front
  shot(5.7, 7.08, 'cabin', 'cabin', (tv, u) => { cabinCast(tv, { brow: 0.5, worry: 0.4, lookY: -0.1 }); brace(pA, SEAT_A); },
    (tv, u) => { const h = pA.point('handR'); return { pos: C(0.05, 1.3, ROWZ(4) - 0.35), look: lv(h, face(pA), 0.45), lens: 26, focus: h, fstop: 2.4 }; }, { zm: { preset: 'pushFace' } });
  // "And everyone lived.": the plane floating in the river, people on the wings, a ferry closing in
  shot(7.08, 9.16, 'ny', 'winter', (tv, u) => { float(tv); rafts(true); crowdOn(tv, 1, 1); fleet(tv, 0.45 + 0.1 * u); },
    (tv, u) => ({ pos: PL(-26, 12, -24), look: PL(0, 0, 4), lens: 22, focus: PL(0, 0, 0), fstop: 8 }), { zm: { preset: 'pullReveal' } });

  // ===== "Chesley Sullenberger.": the captain in his seat (climbing out over the city)
  const ck = (pos, yaw) => plane(pos.x, pos.y, pos.z, yaw, 0, 0, { ck: true });
  shot(9.16, 10.8, 'ny', 'winter', (tv, u) => { ck(P0, Y0); engines(tv, 'run'); pilots(tv, { lookX: 0.05 }); screensOut(0); },
    (tv, u) => { const f = face(sully); return { pos: CKW(-0.32, 1.33, -0.42), look: f.clone().add(V(0, -0.05, 0)), lens: 24, focus: f, fstop: 2.4 }; }, { zm: { preset: 'orbitHero' } });
  // "Everyone calls him Sully.": a small smile, window light
  shot(10.8, 12.5, 'ny', 'winter', (tv, u) => { ck(P0, Y0); engines(tv, 'run'); pilots(tv, { ...SMILE, lookX: 0.25 }); screensOut(0); },
    (tv, u) => { const f = face(sully); return { pos: CKW(-1.0, 1.42, -0.32), look: f, lens: 28, focus: f, fstop: 2.4 }; }, { zm: { preset: 'drift' } });
  // "An airline captain.": he walks the snowy apron, flight bag in hand, the plane at the gate behind
  const APW = (x, y, z) => V(x, y, z).add(AP.O);
  const sullyWalk = (u) => { walkTo(sully, APW(-181, AP.RWY_Y, 300), APW(-175, AP.RWY_Y, 300), u, 7); sully.set({ ...CALM, lookX: 0.1 }); const r = rightOf(sully), b = fwdOf(sully); const top = sully.root.position.clone().addScaledVector(r, 0.3).addScaledVector(b, -0.12).add(V(0, 0.86, 0)); bag.visible = true; bag.rotation.set(0.18, sully.root.rotation.y, 0); bag.position.set(0, 0, 0); bag.updateMatrixWorld(true); const off = bag.localToWorld(BAG_TOP.clone()); bag.position.copy(top).sub(off); bag.position.y = Math.max(bag.position.y, AP.RWY_Y + 0.0); sully.reach('R', top); };
  shot(12.5, 14.35, 'ny', 'winter', (tv, u) => { plane(AP.O.x - 220, AP.RWY_Y + 3.9, AP.O.z + 330, Math.PI, 0, 0, { gear: true }); engines(tv, 'run'); sullyWalk(u); },
    (tv, u) => { const f = face(sully); const s0 = sully.root.position; return { pos: s0.clone().add(V(2.6, 0.45, -1.8)), look: lv(f, AL.position, 0.02), lens: 20, focus: f, fstop: 4 }; }, { zm: { preset: 'groundLookUp' } });
  // "January 2009.": the airport in the snow, the plane taxiing out, the skyline far off in the haze
  const TAXI = (u) => APW(lerp(300, 180, u), AP.RWY_Y + 3.9, 140);
  shot(14.35, 16.22, 'ny', 'winter', (tv, u) => { const p = TAXI(u); plane(p.x, p.y, p.z, Math.PI / 2, 0, 0, { gear: true }); engines(tv, 'run'); },
    (tv, u) => { const p = AL.position.clone(); return { pos: p.clone().add(V(34, 14, 38)), look: p.clone().add(V(-12, 0, -4)), lens: 22, focus: p, fstop: 8 }; }, { zm: { preset: 'pullReveal' } });
  // "A cold afternoon.": the control tower, steam from the vents, the plane below
  shot(16.22, 17.86, 'ny', 'winter', (tv, u) => { const p = TAXI(0.6 + 0.2 * u); plane(p.x, p.y, p.z, Math.PI / 2, 0, 0, { gear: true }); engines(tv, 'run'); controller(tv, { lookX: -0.3 }); },
    (tv, u) => ({ pos: TCO.clone().add(V(-34, 10, 22)), look: TCO.clone().add(V(0, 1.5, 0)), lens: 26, focus: TCO, fstop: 8 }), { zm: { preset: 'craneDown' } });
  // "His plane takes off from": the take-off run, straight at the lens
  const RWX = (u) => lerp(-560, -660, u);
  shot(17.86, 19.14, 'ny', 'winter', (tv, u) => { plane(AP.O.x + RWX(u), AP.RWY_Y + 3.9, AP.O.z, Math.PI / 2, 0, 0, { gear: true }); engines(tv, 'run'); },
    (tv, u) => ({ pos: APW(-740, AP.RWY_Y + 1.6, 9), look: AL.position.clone().add(V(0, 1, 0)), lens: 24, focus: AL.position, fstop: 6 }), { zm: { preset: 'rushAtLens' } });
  // "LaGuardia airport.": lift-off, wheels leaving the runway, the skyline far beyond
  shot(19.14, 20.88, 'ny', 'winter', (tv, u) => { const x = lerp(-660, -820, u); plane(AP.O.x + x, AP.RWY_Y + 3.9 + 14 * u * u, AP.O.z, Math.PI / 2, 0.06 + 0.08 * u, 0, { gear: true }); engines(tv, 'run'); },
    (tv, u) => ({ pos: APW(-700, AP.RWY_Y + 5, 46), look: AL.position.clone().add(V(-14, 3, 0)), lens: 24, focus: AL.position, fstop: 8 }), { zm: { preset: 'pullReveal' } });

  // ===== "Two minutes later...": in the cockpit, Skiles flying, the city below the windscreen
  const D = (tv) => 75 * (25.2 - tv); // distance from the nose to the flock (the hit at 25.2)
  const geese = (tv, dd = null) => { flock.visible = true; const d = dd ?? D(tv); const p = AL.position.clone().addScaledVector(fwdP(), d + 6).add(V(0, -1.6, 0)); flock.position.copy(p); flock.rotation.set(0, AL.rotation.y + Math.PI, 0); flock.userData.update(tv); };
  shot(20.88, 22.22, 'ny', 'winter', (tv, u) => { ck(P0, Y0); engines(tv, 'run'); pilots(tv, { lookX: -0.15 }, { lookY: 0.05 }); screensOut(0); },
    (tv, u) => ({ pos: CKW(0.05, 1.55, 1.05), look: CKW(0.3, 0.55, -1.8), lens: 22, focus: face(skiles), fstop: 3.2 }), { zm: { preset: 'drift' } });
  // "birds.": dark dots ahead, filling the windscreen
  shot(22.22, 22.77, 'ny', 'winter', (tv, u) => { ck(P0, Y0); engines(tv, 'run'); pilots(tv, { lookY: 0.1, brow: 0.5 }, { lookY: 0.1, brow: 0.6, eyeOpen: 1.2 }); geese(tv, lerp(34, 24, u)); screensOut(0); },
    (tv, u) => { const g = flock.position.clone(); return { pos: CKW(0.25, 1.4, -0.05), look: g, lens: 30, focus: g, fstop: 8 }; }, { zm: { preset: 'crashFace' } });
  // "A flock of big Canada geese.": alongside the flock in their V, the plane coming up behind them
  plane(P0.x, P0.y, P0.z, Y0);
  shot(22.77, 24.14, 'ny', 'winter', (tv, u) => { plane(P0.x, P0.y, P0.z, Y0, 0.08); engines(tv, 'run'); geese(tv); },
    (tv, u) => { const g = flock.position.clone(); const r = V(Math.cos(Y0), 0, -Math.sin(Y0)); return { pos: g.clone().addScaledVector(r, 9).add(V(0, 1.2, 0)).addScaledVector(fwdP(), 4), look: g.clone().addScaledVector(fwdP(), 3), lens: 24, focus: g, fstop: 5.6 }; }, { zm: { preset: 'slideFaces' } });
  // "...geese.": ahead of the flock looking back: the geese at the lens, the plane's nose growing behind them
  shot(24.14, 25.16, 'ny', 'winter', (tv, u) => { plane(P0.x, P0.y, P0.z, Y0, 0.08); engines(tv, 'run'); geese(tv); },
    (tv, u) => { const g = flock.position.clone(); const r = V(Math.cos(Y0), 0, -Math.sin(Y0)); return { pos: AL.position.clone().addScaledVector(fwdP(), Math.max(D(tv) + 14, 40)).addScaledVector(r, -4).add(V(0, 1.0, 0)), look: lv(g, AL.position, 0.35), lens: 22, focus: g, fstop: 6 }; }, { zm: { preset: 'rushAtLens' } });
  // "Thump.": a goose into the left engine, a feather puff, the camera jolts
  const strike = (tv) => { const kL = (tv - 25.2) / 0.7, kR = (tv - 25.98) / 0.7; puffL.userData.set(kL); puffL.position.copy(PL(-5.7, -2.35, -4.3)); puffR.userData.set(kR); puffR.position.copy(PL(5.7, -2.35, -4.3)); };
  shot(25.16, 25.95, 'ny', 'winter', (tv, u) => { plane(P0.x, P0.y, P0.z, Y0, 0.08); engines(tv, tv < 25.2 ? 'run' : 'spin', 0.25 * clamp01((tv - 25.25) / 0.4)); geese(tv); strike(tv); },
    (tv, u) => ({ pos: PL(-12, -1.0, -14), look: PL(-5.7, -2.3, -3.6), lens: 24, focus: PL(-5.7, -2.35, -4), fstop: 5, shake: bump(tv, 25.25, 0.2) * 0.03 }), { zm: { preset: 'whipTo' } });
  // "Thump.": the right engine, wider: the whole wing shudders
  shot(25.95, 26.54, 'ny', 'winter', (tv, u) => { plane(P0.x, P0.y, P0.z, Y0, 0.08, 0.03 * Math.sin(tv * 30) * bump(tv, 26.0, 0.3)); engines(tv, 'spin', 0.35); strike(tv); },
    (tv, u) => ({ pos: PL(20, 2, -22), look: PL(6, -1.5, -2), lens: 24, focus: PL(5.7, -2.35, -4), fstop: 6, shake: bump(tv, 26.03, 0.2) * 0.03 }), { zm: { preset: 'pullReveal' } });
  // "Both engines swallow them...": Sully looks up, the warning lights flash, he takes the controls
  shot(26.54, 28.56, 'ny', 'winter', (tv, u) => { ck(P0, Y0); engines(tv, 'spin', 0.4); pilots(tv, { lookY: 0.15, brow: 0.7, worry: 0.3 }, { lookX: -0.4, brow: 0.6 }, { sHand: 1, kHand: 0 }); warnOn(tv, true); screensOut(1); },
    (tv, u) => { const f = face(sully); return { pos: CKW(-0.38, 1.36, -0.46), look: f.clone().add(V(0, -0.03, 0)), lens: 24, focus: f, fstop: 2.4 }; }, { zm: { preset: 'pushFace' } });
  // "and go quiet.": behind the right engine: the fan stopped, smoke thinning, the city far below
  shot(28.56, 29.99, 'ny', 'winter', (tv, u) => { plane(P0.x, P0.y, P0.z, Y0 + 0.08 * u, 0.02, 0.12 * u); engines(tv, 'dead', 0.5); },
    (tv, u) => ({ pos: PL(13, 1.5, 14), look: PL(5.7, -2.4, -2), lens: 22, focus: PL(5.7, -2.35, -2), fstop: 6 }), { zm: { preset: 'pullReveal' } });
  // "They're under three thousand feet.": from above, banking left over the city toward the river
  const T1 = V(900, 760, -5300);
  shot(29.99, 31.81, 'ny', 'winter', (tv, u) => { plane(T1.x - 60 * u, T1.y - 10 * u, T1.z, 1.2 + 0.2 * u, 0.0, 0.32); engines(tv, 'dead', 0.35); },
    (tv, u) => { const p = AL.position.clone(); return { pos: p.clone().add(V(40, 70, 60)), look: p.clone().add(V(-10, -20, -10)), lens: 24, focus: p, fstop: 8 }; }, { zm: { preset: 'craneUp' } });
  // "Over the biggest city in America.": from a rooftop by a water tank, the plane passes overhead, silent
  shot(31.81, 34.02, 'ny', 'winter', (tv, u) => { const p = ROOFTOP.clone().add(V(lerp(80, -60, u), 55 - 6 * u, lerp(-110, -70, u))); plane(p.x, p.y, p.z, 2.0, 0.0, 0.3); engines(tv, 'dead', 0.3); },
    (tv, u) => ({ pos: ROOFTOP.clone().add(V(5, 1.4, 11)), look: lv(ROOFTOP.clone().add(V(-6, 3, -4)), AL.position, 0.42), lens: 18, focus: AL.position, fstop: 8 }), { zm: { preset: 'groundLookUp' } });
  // "And now, they're gliding.": alongside, silent, over the Hudson heading south
  shot(34.02, 36.42, 'ny', 'winter', (tv, u) => { glide(-4700 + 60 * u, tv, 0.05); },
    (tv, u) => ({ pos: PL(-36, 5, -6), look: PL(0, 0, -2), lens: 24, focus: PL(0, 0, 0), fstop: 8 }), { zm: { preset: 'orbitHero' } });
  // ===== "Sully has seconds to decide.": his eyes
  const CK2 = glideAt(-4300);
  shot(36.42, 38.36, 'ny', 'winter', (tv, u) => { ck(CK2, Math.PI); engines(tv, 'dead', 0.2); pilots(tv, { brow: 0.35, lookX: -0.05 }, { lookY: -0.4 }, { kHand: 0 }); warnOn(tv, true); screensOut(1); },
    (tv, u) => { const f = face(sully); return { pos: CKW(-0.45, 1.34, -0.4), look: f.clone().add(V(0, 0.02, 0)), lens: 26, focus: f, fstop: 2.2 }; }, { zm: { preset: 'crashFace' } });
  // "Go back to the airport?": the radar scope in the tower, the blip turning back, then the controller
  shot(38.36, 39.84, 'ny', 'winter', (tv, u) => { scope(0.55 + 0.1 * u); controller(tv, { lookY: -0.5, brow: 0.4 }); glide(-4200, tv); },
    (tv, u) => { const s = TW(TC.SCOPE.x, TC.SCOPE.y + 0.2, TC.SCOPE.z - 0.25); return { pos: TW(0.25, 1.55, 0.75), look: s, lens: 24, focus: s, fstop: 3 }; }, { zm: { preset: 'pullReveal' } });
  // "He can't make it.": Skiles with the checklist, Sully flying
  const qrh = (tv) => { const k = 0.2; binder.visible = true; binder.position.copy(rel(skiles, 0.3, -0.02, -0.18)); binder.rotation.set(-0.6, skiles.root.rotation.y, 0, 'YXZ'); skiles.reach('R', binder.position.clone().addScaledVector(rightOf(skiles), 0.1)); skiles.reach('L', binder.position.clone().addScaledVector(rightOf(skiles), -0.1)); };
  shot(39.84, 41.18, 'ny', 'winter', (tv, u) => { ck(CK2, Math.PI); engines(tv, 'dead', 0.2); pilots(tv, { brow: 0.3, lookX: 0.1 }, { lookY: -0.5, brow: 0.3 }, { kHand: 0 }); qrh(tv); warnOn(tv, true); screensOut(1); },
    (tv, u) => ({ pos: lv(CKW(-0.4, 1.4, -0.5), CKW(0.4, 1.4, -0.5), ease(u)), look: lv(face(sully), face(skiles), ease(u)).add(V(0, -0.06, 0)), lens: 22, focus: u < 0.5 ? face(sully) : face(skiles), fstop: 3.2 }), { zm: { preset: 'slideFaces' } });
  // "So he tells the tower:": he speaks, steady
  shot(41.18, 42.78, 'ny', 'winter', (tv, u) => { ck(CK2, Math.PI); engines(tv, 'dead', 0.2); pilots(tv, { talk: 1, mouth: 'open', mouthOpen: 0.25 + 0.2 * Math.abs(Math.sin(tv * 9)), lookX: 0.05 }, { lookY: -0.5 }, { kHand: 0 }); qrh(tv); screensOut(1); },
    (tv, u) => { const f = face(sully); return { pos: CKW(-0.62, 1.38, -0.5), look: f, lens: 26, focus: f, fstop: 2.4 }; }, { zm: { preset: 'pushFace' } });
  // "We're gonna be in the Hudson.": the controller freezes
  shot(42.78, 44.9, 'ny', 'winter', (tv, u) => { scope(0.7); controller(tv, { lookY: -0.1, brow: 0.9, eyeOpen: 1.25, mouth: 'o', mouthOpen: 0.3 }); glide(-4000, tv); },
    (tv, u) => { const f = face(ctl); return { pos: front(ctl, 0.85, 0.5, 0.02), look: f, lens: 24, focus: f, fstop: 2.8 }; }, { zm: { preset: 'pullReveal' } });
  // "A river.": high above the Hudson, the plane a white dot heading for it
  shot(44.9, 45.78, 'ny', 'winter', (tv, u) => { glide(-3900 + 60 * u, tv, 0.15); },
    (tv, u) => { const p = AL.position.clone(); return { pos: p.clone().add(V(60, 260, -180)), look: p.clone().add(V(0, -120, 260)), lens: 22, focus: p, fstop: 11 }; }, { zm: { preset: 'craneDown' } });
  // "In the middle of winter.": ice floes along the bank, piers under snow
  shot(45.78, 47.56, 'ny', 'winter', (tv, u) => { glide(-3700 + 60 * u, tv, 0.15); },
    (tv, u) => ({ pos: V(NY.PIER_X - 170, 6, -2250), look: lv(V(NY.PIER_X - 230, 3, -2600), AL.position, 0.5), lens: 22, focus: V(NY.PIER_X - 110, 1, -2500), fstop: 8 }), { zm: { preset: 'pullReveal' } });
  // "Brace for impact.": heads down, hands on the seat backs
  shot(47.56, 49.32, 'cabin', 'cabin', (tv, u) => { cabinCast(tv, { hunch: 0.6, pitch: 0.4, lookY: -0.6, brow: 0.6, worry: 0.6, eyeOpen: 0.5 }); brace(pA, SEAT_A); pB.set({ hunch: 0.6, pitch: 0.4, lookY: -0.6 }); brace(pB, SEAT_B); },
    (tv, u) => { const f = face(pA); return { pos: C(0.02, 1.2, ROWZ(4) - 0.3), look: f.clone().add(V(0, -0.15, 0)), lens: 22, focus: f, fstop: 2.6 }; }, { zm: { preset: 'pushFace' } });
  // "The plane glides down...": chase, falling with it toward the water
  shot(49.32, 51.22, 'ny', 'winter', (tv, u) => { glide(-3720 + 70 * (tv - 49.32), tv, 0.1); },
    (tv, u) => ({ pos: PL(-18, 16, 48), look: PL(0, -2, -10), lens: 22, focus: PL(0, 0, 0), fstop: 8 }), { zm: { preset: 'followFall' } });
  // "over the bridge...": from the bridge deck, the plane passes high overhead
  shot(51.22, 52.26, 'ny', 'winter', (tv, u) => { glide(NY.BRIDGE_Z - 160 + 300 * u, tv, 0.1); },
    (tv, u) => ({ pos: V(-300, NY.BRIDGE_DECK + 4.8, NY.BRIDGE_Z + 12), look: lv(V(-330, 150, NY.BRIDGE_Z), AL.position, 0.65), lens: 20, focus: AL.position, fstop: 8 }), { zm: { preset: 'groundLookUp' } });
  // "and slides onto the water.": touchdown, spray along the belly
  const TD = 52.9;
  shot(52.26, 53.94, 'ny', 'winter', (tv, u) => { const z = lerp(20, 210, clamp01((tv - 52.26) / 1.68) ** 0.7); const p = glideAt(Math.min(z, 150)); plane(p.x, Math.max(FL.y, p.y), z, Math.PI, 0.06, 0); engines(tv, 'dead', 0); sprayAt(tv - TD); },
    (tv, u) => ({ pos: V(-100, 4.5, 262), look: AL.position.clone().add(V(0, 1, 6)), lens: 24, focus: AL.position, fstop: 6 }), { zm: { preset: 'pullReveal' } });
  // "It floats.": the plane at rest on the grey river, rising up
  shot(53.94, 55.32, 'ny', 'winter', (tv, u) => { float(tv); },
    (tv, u) => ({ pos: PL(-30, 6, -42), look: PL(0, 0, 0), lens: 24, focus: PL(0, 0, 0), fstop: 8 }), { zm: { preset: 'craneUp' } });
  // "The doors open.": the front door swings out, the yellow slide-raft fills
  shot(55.32, 56.52, 'ny', 'winter', (tv, u) => { float(tv); const k = ease(clamp01((tv - 55.4) / 0.6)); AU.doorR.rotation.y = 1.9 * k; AU.raftR.visible = k > 0.2; AU.raftR.position.y = -0.62; AU.raftR.scale.setScalar(Math.max(0.05, k)); place(fa1, ...PL(2.04, -0.9, -11.2).toArray(), FLYAW + Math.PI / 2); fa1.set({ armR: 1.2, elbowR: 0.4, crossR: -0.2, brow: 0.5, mouth: 'open', mouthOpen: 0.35 }); },
    (tv, u) => { const d = PL(2.1, 0.2, -11.2); return { pos: PL(15, 4.5, -19), look: d, lens: 24, focus: d, fstop: 4 }; }, { zm: { preset: 'pushFace' } });
  // "People climb out onto the wings.": along the left wing, the line of people standing in coats
  shot(56.52, 58.32, 'ny', 'winter', (tv, u) => { float(tv); rafts(true); crowdOn(tv, 0.5 + 0.5 * u, 1); },
    (tv, u) => ({ pos: PL(-13, 2.0, 7), look: PL(-8, 0.9, -1), lens: 22, focus: PL(-8, 0, 0), fstop: 5 }), { zm: { preset: 'slideFaces' } });
  // "The water is freezing.": knee-deep at the wing root, arms hugged
  const WROOT = () => { const w = AU.wingPt(-1, 0.06, 0.55); return PL(w.x, w.y, w.z); };
  shot(58.32, 60.08, 'ny', 'winter', (tv, u) => { float(tv); rafts(true); crowdOn(tv, 1, 1); const p = WROOT(); place(pB, p.x, p.y, p.z, FLYAW - Math.PI / 2 + 0.3); pB.set({ ...HUG, brow: 0.6, worry: 0.6, mouth: 'line', hunch: 0.25, lookX: -0.2 }); },
    (tv, u) => { const f = face(pB); return { pos: front(pB, 2.0, 0.4, -0.5), look: f.clone().add(V(0, -0.5, 0)), lens: 24, focus: f, fstop: 3.2 }; }, { zm: { preset: 'pushFace' } });
  // "And then...": she looks up across the river
  shot(60.08, 60.78, 'ny', 'winter', (tv, u) => { float(tv); rafts(true); crowdOn(tv, 1, 1); const p = PL(-7.5, -0.6, 0.8); const w = AU.wingPt(-1, 0.38, 0.45); const q = PL(w.x, w.y, w.z); place(pA, q.x, q.y, q.z, FLYAW + 1.4); pA.set({ ...HUG, lookY: 0.15, lookX: -0.2, brow: 0.5, blink: blinkAt(tv, 3) }); fleet(tv, 0.3); },
    (tv, u) => { const f = face(pA); return { pos: front(pA, 1.3, -0.25, -0.1), look: f, lens: 26, focus: f, fstop: 2.8 }; }, { zm: { preset: 'drift' } });
  // "the ferries come.": a ferry bow pushing through the ice-grey water, straight at us
  shot(60.78, 62.1, 'ny', 'winter', (tv, u) => { float(tv); rafts(true); crowdOn(tv, 1, 1); fleet(tv, 0.35 + 0.35 * u); },
    (tv, u) => { const f = ferries[0], b = FW(f, 0, 2, -15); return { pos: FW(f, 2.5, 1.2, -40), look: b, lens: 24, focus: b, fstop: 6 }; }, { zm: { preset: 'rushAtLens' } });
  // "Boats from everywhere.": rising over the river, ferries converging on the plane
  shot(62.1, 63.2, 'ny', 'winter', (tv, u) => { float(tv); rafts(true); crowdOn(tv, 1, 1); fleet(tv, 0.72 + 0.1 * u); },
    (tv, u) => ({ pos: PL(-60, 40, 70), look: PL(0, 0, 0), lens: 22, focus: PL(0, 0, 0), fstop: 8 }), { zm: { preset: 'craneUp' } });
  // "Within minutes, they start pulling people out.": a deckhand grips a passenger's hand at the ferry ladder
  const rescue = (tv, u) => { float(tv); rafts(true); crowdOn(tv, 1, 1); fleet(tv, 1); const f = ferries[0];
    const dk = FW(f, -3.85, 2.45, -11.3); place(deck, dk.x, dk.y, dk.z, f.rotation.y - Math.PI / 2); deck.set({ hunch: 0.6, pitch: 0.25, armR: 1.4, elbowR: 0.4, armL: 0.6, elbowL: 0.8, lookY: -0.6, brow: 0.4, mouth: 'open', mouthOpen: 0.2 });
    const pb = FW(f, -4.95, 1.6 + 0.2 * ease(u), -11.95); place(pB, pb.x, pb.y, pb.z, f.rotation.y + Math.PI / 2); pB.set({ armR: 2.6, elbowR: 0.3, armL: 1.6, elbowL: 0.6, lookY: 0.6, brow: 0.6, worry: 0.5 });
    const M = FW(f, -4.5, 3.3 + 0.15 * ease(u), -11.62); deck.reach('R', M.clone().add(V(0, 0.03, 0))); pB.reach('R', M.clone().add(V(0, -0.03, 0))); pB.reach('L', FW(f, -4.7, 2.75 + 0.2 * ease(u), -12.2)); };
  shot(63.2, 65.68, 'ny', 'winter', rescue,
    (tv, u) => { const f = ferries[0]; const m = FW(f, -4.45, 3.0, -11.35); return { pos: FW(f, -8.2, 3.5, -14.2), look: m, lens: 24, focus: m, fstop: 3.5 }; }, { zm: { preset: 'pushFace' } });
  // "From bird strike to splashdown:": the scope again, the whole track: up, around, down the river
  shot(65.68, 67.6, 'ny', 'winter', (tv, u) => { scope(1); controller(tv, { lookY: -0.55, brow: 0.3 }); glide(-3000, tv); },
    (tv, u) => { const s = TW(TC.SCOPE.x, TC.SCOPE.y + 0.2, TC.SCOPE.z - 0.25); return { pos: TW(0.3, 1.75, 1.3), look: s, lens: 26, focus: s, fstop: 3 }; }, { zm: { preset: 'pullReveal' } });
  // "just two hundred and eight seconds.": Sully's hand on the stick, the watch on his wrist
  shot(67.6, 69.74, 'ny', 'winter', (tv, u) => { ck(CK2, Math.PI); engines(tv, 'dead', 0.1); pilots(tv, { lookY: -0.1 }, { lookY: -0.4 }, { kHand: 0 }); qrh(tv); screensOut(1); },
    (tv, u) => { const h = sully.point('handL'); return { pos: h.clone().addScaledVector(rightOf(sully), 0.55).add(V(0, 0.26, 0)).addScaledVector(fwdOf(sully), 0.25), look: h.clone().addScaledVector(fwdOf(sully), -0.05), lens: 30, focus: h, fstop: 2.4 }; }, { zm: { preset: 'drift' } });
  // "All one hundred fifty-five people survive.": wide, wings full, rafts, ferries alongside
  shot(69.74, 72.56, 'ny', 'late', (tv, u) => { float(tv); rafts(true); crowdOn(tv, 1, 1); fleet(tv, 1); },
    (tv, u) => ({ pos: PL(-55, 26, -60), look: PL(0, -2, 6), lens: 22, focus: PL(0, 0, 0), fstop: 8 }), { zm: { preset: 'craneUp' } });
  // ===== "And the twist?": the empty cabin, water on the floor, Sully in the aisle
  const sinkCab = (tv, k) => { cab.pax.forEach((m) => { m.visible = false; }); water.visible = true; water.position.y = lerp(0.12, 0.42, k) + 0.01 * Math.sin(tv * 2); };
  const sullyAisle = (tv, z, ry, s = {}, hands = true) => { const p = C(-0.03, 0, z); place(sully, p.x, p.y, p.z, ry); sully.set({ ...CALM, blink: blinkAt(tv, 1), armR: 0.4, elbowR: 0.6, armL: 0.4, elbowL: 0.6, ...s });
    if (hands) { const fw = Math.cos(ry) > 0 ? 1 : -1; const row = Math.round((0.42 - z - 0.2 * fw) / 0.85); const zr = 0.42 - 0.85 * row; if (sully.reach('R', C(fw > 0 ? -0.42 : 0.35, 1.13, zr), { quiet: true }) > 0.03) sully.set({ armR: 0.4, elbowR: 0.6, crossR: 0 }); if (sully.reach('L', C(fw > 0 ? 0.35 : -0.42, 1.13, zr), { quiet: true }) > 0.03) sully.set({ armL: 0.4, elbowL: 0.6, crossL: 0 }); } }; // QA 2026-12-15: a hand that cannot reach the seat back hangs relaxed (was hovering 5-11 cm off it)
  shot(72.56, 73.78, 'cabin', 'sink', (tv, u) => { sinkCab(tv, 0.2); sullyAisle(tv, -9.4, 0, { lookX: 0.2 }, false); },
    (tv, u) => { const f = face(sully); return { pos: C(0.1, 1.5, -6.4), look: f.clone().add(V(0, -0.2, 0)), lens: 24, focus: f, fstop: 3.2 }; }, { zm: { preset: 'drift' } });
  // "Before he leaves, Sully": at the front galley, he looks back down the empty aisle
  shot(73.78, 75.16, 'cabin', 'sink', (tv, u) => { sinkCab(tv, 0.25); sullyAisle(tv, -11.4, 0, { lookY: -0.05, brow: 0.3 }, false); },
    (tv, u) => { const f = face(sully); return { pos: front(sully, 1.1, 0.15, -0.08), look: f, lens: 26, focus: f, fstop: 2.6 }; }, { zm: { preset: 'pushFace' } });
  // "walks through the sinking cabin.": down the aisle, a hand on each seat back
  shot(75.16, 77.12, 'cabin', 'sink', (tv, u) => { sinkCab(tv, 0.3 + 0.1 * u); const z = lerp(-8.6, -6.4, u); sullyAisle(tv, z, 0, { walk: u * 6, walkAmt: 0.6, lookX: 0.3 * Math.sin(tv * 2) }); },
    (tv, u) => { const f = face(sully); return { pos: C(0.0, 1.55, -3.6), look: f.clone().add(V(0, -0.3, 0)), lens: 22, focus: f, fstop: 3.5 }; }, { zm: { preset: 'pullReveal' } });
  // "Twice.": his face, determined
  shot(77.12, 77.94, 'cabin', 'sink', (tv, u) => { sinkCab(tv, 0.42); sullyAisle(tv, -5.4, Math.PI, { brow: 0.4, lookX: -0.1 }); },
    (tv, u) => { const f = face(sully); return { pos: front(sully, 0.9, 0.1, -0.05), look: f, lens: 26, focus: f, fstop: 2.2 }; }, { zm: { preset: 'crashFace' } });
  const z0 = (u) => lerp(-2.6, -5.0, u);
  // "To make sure nobody is left behind.": along the rows, he leans in to check each one
  shot(77.94, 80.48, 'cabin', 'sink', (tv, u) => { sinkCab(tv, 0.45); const z = lerp(-2.6, -5.0, u); sullyAisle(tv, z, Math.PI, { walk: u * 6, walkAmt: 0.5, lookX: 0.6 * Math.sin(tv * 1.7), brow: 0.3 }); },
    (tv, u) => { const f = face(sully); return { pos: C(0.9, 1.45, z0(u) - 2.2), look: f.clone().add(V(0, -0.15, 0)), lens: 22, focus: f, fstop: 3.2 }; }, { zm: { preset: 'slideFaces' } });
  // "Would you have trusted the river?": Sully at the open front door, the last one out, looks at us
  shot(80.48, 82.12, 'ny', 'late', (tv, u) => { float(tv); rafts(true); crowdOn(tv, 1, 0); fleet(tv, 1); const p = PL(2.04, -0.9, -11.2); place(sully, p.x, p.y, p.z, FLYAW + Math.PI / 2); sully.set({ ...CALM, brow: 0.15, blink: blinkAt(tv, 1), armR: 0.3, elbowR: 0.5 }); AU.raftR.visible = false; sully.reach('R', PL(2.12, 0.6, -10.6)); },
    (tv, u) => { const f = face(sully); const o = fwdOf(sully), n = rightOf(sully); return { pos: f.clone().addScaledVector(o, 1.9).addScaledVector(n, 0.55).add(V(0, 0.12, 0)), look: f.clone().add(V(0, -0.2, 0)), lens: 28, focus: f, fstop: 2.8 }; }, { zm: { preset: 'pushFace' } });
  // "Tell me below.": wide over the river, the plane and the boats, the skyline
  shot(82.12, 83.07, 'ny', 'late', (tv, u) => { float(tv); rafts(true); crowdOn(tv, 1, 1); fleet(tv, 1); },
    (tv, u) => ({ pos: PL(-80, 30, 40), look: PL(10, 0, -10), lens: 22, focus: PL(0, 0, 0), fstop: 8 }), { zm: { preset: 'pullReveal' } });
  // "Because this is the true story of...": back in the sky, the glide, ending on the engine (loops to the start)
  const ENDK0 = DURATION - O - 1.6;
  shot(83.07, DURATION - O + 0.01, 'ny', 'winter', (tv, u) => { hookPlane(tv - ENDK0, tv); },
    (tv, u) => { const h = hookCam(), w = ease(clamp01((tv - ENDK0) / 1.6)); return { pos: lv(PL(30, -4, -24), h.pos, w), look: lv(PL(0, -1, 0), h.look, w), lens: 22, focus: lv(PL(0, 0, 0), h.focus, w), fstop: 5 }; }, { zm: 'still' });

  // ---- RE-HOOK inserts (virtual times 300+, mapped from the new timeline by n2o) ----
  const [IA, IB, IC, ID] = ['A', 'B', 'C', 'D'].map((k) => EDL.find((e) => e.shot === k));
  // A "And he has less than four minutes to get them down.": the silent plane gliding over the city, the camera pulls far back
  shot(IA.vs, IA.vs + IA.d, 'ny', 'winter', (tv, u) => { glide(-4700 + 60 * u, tv, 0.05); },
    (tv, u) => { const k = ease(u); return { pos: PL(lerp(-30, -80, k), lerp(18, 70, k), lerp(-14, -55, k)), look: PL(0, lerp(-4, -25, k), 0), lens: 24, focus: PL(0, 0, 0), fstop: 8 }; }, { zm: { preset: 'drift' } });

  const CUTS = S.slice(1).filter((s) => s.s < 200).map((s) => o2n(s.s + O, 'start')).concat(EDL.filter((e) => e.type === 'ins').map((e) => o2n(e.at, 'end')));
  const tmp = new THREE.Vector3();
  function noise(t, f, seed) { return Math.sin(t * f * 6.283 + seed) * 0.6 + Math.sin(t * f * 2.71 * 6.283 + seed * 1.7) * 0.4; }

  function applyLight(name) {
    const Lt = LIGHTS[name];
    LIGHT_U.uKey.value.set(...Lt.key).normalize();
    LIGHT_U.uKeyColor.value.setRGB(...Lt.keyC); LIGHT_U.uShadeColor.value.setRGB(...Lt.shade); LIGHT_U.uRimColor.value.setRGB(...Lt.rim); LIGHT_U.uShadeColor.value.lerp(new THREE.Color(1, 0.98, 0.95), 0.14); LIGHT_U.uKeyColor.value.multiplyScalar(1.04);
    SCENE_U.uFogColor.value.set(Lt.fog); SCENE_U.uFogDensity.value = Lt.dens; SCENE_U.uGlobalTint.value.setRGB(...Lt.tint);
    sky.visible = !!Lt.sky;
    if (Lt.sky) { const u = sky.userData.u; u.uLow.value.set(Lt.sky[0]); u.uMid.value.set(Lt.sky[1]); u.uTop.value.set(Lt.sky[2]); u.uSun.value.set(...(Lt.sun || [0.3, 0.25, -1])).normalize(); u.uSunAmt.value = Lt.sun && Lt.sun[1] > 0 ? 1 : 0; }
    renderer.setClearColor(new THREE.Color(Lt.clear || Lt.fog));
  }

  function renderAt(tNew) {
    const t = n2o(tNew);
    const tv = t - O;
    globalThis.__renderT = t.toFixed(2);
    const si = Math.max(0, S.findIndex((s) => tv >= s.s && tv < s.e));
    const sh = S[si];
    const u = clamp01((tv - Math.max(sh.s, -O)) / (sh.e - Math.max(sh.s, -O)));
    ALL.forEach((g) => { g.visible = false; }); SETS[sh.set].forEach((g) => { g.visible = true; });
    Object.values(PEOPLE).forEach((p) => { p.root.visible = false; p.set({ ...DEF }); });
    // resets
    AL.visible = false; rafts(false); AU.raftL.scale.setScalar(1); AU.raftR.scale.setScalar(1); warnOn(tv, false);
    ferries.forEach((f) => { f.visible = false; }); flock.visible = false; puffL.visible = false; puffR.visible = false; bag.visible = false; binder.visible = false; spray.visible = false;
    crowdW.visible = false; crowdR.visible = false; water.visible = false; roof.visible = sh.set === 'ny';
    OC.uTime.value = t;
    fade = 0; flashW = 0;
    applyLight(sh.light);
    sh.cast(tv, u);

    let c = sh.cam(tv, u);
    if (globalThis.__dbgCam) { const d = globalThis.__dbgCam; c = { pos: V(...d.pos), look: V(...d.look), lens: d.lens || 24, focus: V(...d.look), fstop: 16 }; } // debug views (scratch checks only)
    camera.position.copy(c.pos);
    camera.up.set(0, 1, 0);
    if (Math.abs(c.look.clone().sub(c.pos).normalize().y) > 0.98) camera.up.set(0, 0, -1);
    camera.lookAt(c.look);
    const shk = 0.0015 + (c.shake || 0);
    camera.rotateX(noise(t, 0.7, 1) * shk); camera.rotateY(noise(t, 0.55, 2) * shk); camera.rotateZ((c.roll || 0) + noise(t, 0.4, 3) * shk * 0.6);
    const zk = sh.zm === 'still' || globalThis.__dbgCam ? 1 : zelvaMove(camera, sh, u, t, si, c.lens, c);
    const lens = c.lens * zk;
    camera.fov = (2 * Math.atan(18 / lens) * 180) / Math.PI; camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    sky.position.copy(camera.position);

    const dist = (f) => (typeof f === 'number' ? f : tmp.copy(f).sub(camera.position).length());
    const fd = dist(c.focus);
    const du = post.dof.uniforms;
    du.uFocus.value = fd; du.uF.value = lens / 1000; du.uA.value = lens / 1000 / (c.fstop || 2.8); du.uSeed.value = (t * 37.1) % 100;

    const dir = new THREE.Vector2();
    CUTS.forEach((ct, i) => { const k = Math.exp(-(((tNew - ct) / 0.05) ** 2)); dir.x += k * (i % 2 ? 0.05 : -0.05); });
    const f = post.fin.uniforms;
    f.uZoom.value = c.zoomBlur || 0; f.uDir.value.copy(dir);
    f.uFlashWhite.value = flashW; f.uFade.value = fade; f.uFlash.value = 0; f.uSeed.value = (t * 91.7) % 100;
    SCENE_U.uFlash.value = 0;
    drawText(tNew);
    post.render(scene, camera);
  }
  return { renderAt, DURATION: NEW_DUR, W, H, shots: S.map((s) => { if (s.s >= 200) { const e = EDL.find((x) => x.vs === s.s); const a = o2n(e.at, 'end'); return [a, a + e.d]; } return [o2n(s.s + O, 'start'), o2n(s.e + O, 'end')]; }), dbg: { camera, scene, PEOPLE, AL } };
}
