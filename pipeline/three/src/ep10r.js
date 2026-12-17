// Day 10 RE-HOOK REMAKE (ep10r, scorecard): ep10.js + edit list (cut the setup line, true re-hooks with their own
// shots) + look v2. Old shot times stay; renderAt maps the new timeline onto them (ep10r_edl.js).
// Day 10 (~84.6 s): "Their spaceship broke... two hundred thousand miles from home. And they made it back."
// Apollo 13, 11-17 Apr 1970: oxygen tank 2 explodes on 13 Apr about 200,000 miles out ("Houston, we've had a problem
// here."); Jim Lovell, Fred Haise and Jack Swigert live in the lunar module as a lifeboat (built for two men for a short
// trip, now three men for about four days), switch almost everything off, it gets close to freezing; the carbon dioxide
// builds up (square spare filters, round holes) until engineers on the ground build a fix from a plastic bag, cardboard
// and duct tape that the crew copies; the loop around the Moon, re-entry radio silence, three parachutes, splashdown in
// the Pacific 17 Apr. Twist: on that loop they were farther from Earth than any humans before, a record that stood 56
// years (until 6 Apr 2026). Owner rules: no logos, no flags, no mission patches, no insignia, no names on screens, plain
// white/grey spacecraft, plain grey recovery ship without a hull number, stylised crew (no real faces), no faces in the
// sky. Rigs: person.js (Day 10 presets added below). Sets: sets_ep10.js. Camera: Zelva layer (zcam.js v2 presets).
// Shot times are VOICE times (scene time = voice + O).
import * as THREE from 'three';
THREE.ColorManagement.enabled = false;
import { PAL } from './draw.js';
import { SCENE_U } from './layer.js';
import { makePost } from './post.js';
import { makePerson, PRESETS } from './person.js';
import { LIGHT_U, tmesh, G } from './toon.js';
import { makeSky2 } from './sets_ep2.js';
import { makeOcean, seaY } from './sets_ep3.js';
import { zelvaMove } from './zcam.js';
import { makeStarfield, makeEarth, makeMoon, makeStack, makeCapsule, makeChutes, makeCMCabin, makeLMCabin, makeMissionControl, makeEngRoom, makeRocket, makeLaunchPad, makeShipDeck, makeTape, CM, LMC, MC, ENG } from './sets_ep10.js';

// Day 10 people (white flight coveralls, no badges; controllers and engineers in white shirts and ties)
const SUIT = '#e8e8e2';
Object.assign(PRESETS, {
  lovell: { shirt: SUIT, trousers: SUIT, shoes: '#dcdcd4', hair: '#6a4a30', jacket: SUIT, tie: null, glasses: false, moustache: false, briefcase: false, watch: true, bandage: false, age: 0.45 },
  haise: { shirt: SUIT, trousers: SUIT, shoes: '#dcdcd4', hair: '#2a2024', jacket: SUIT, tie: null, glasses: false, moustache: false, briefcase: false, watch: false, bandage: false, age: 0.3 },
  swigert: { shirt: SUIT, trousers: SUIT, shoes: '#dcdcd4', hair: '#b08a5a', jacket: SUIT, tie: null, glasses: false, moustache: false, briefcase: false, watch: false, bandage: false, age: 0.3 },
  mcLead: { shirt: '#f2f0ea', trousers: '#4a4e5a', shoes: '#2a1f1c', hair: '#2a2426', jacket: '#f2f0ea', tie: '#2a3a5a', glasses: true, moustache: false, briefcase: false, watch: true, bandage: false, age: 0.45 },
  mcB: { shirt: '#eceae2', trousers: '#3a3e48', shoes: '#2a1f1c', hair: '#6a5a4a', jacket: '#eceae2', tie: '#7a2f2a', glasses: false, moustache: false, briefcase: false, watch: false, bandage: false, age: 0.3 },
  eng1: { shirt: '#f0eee6', trousers: '#4b4e5a', shoes: '#2a1f1c', hair: '#3a2a22', jacket: '#f0eee6', tie: '#2a3a5a', glasses: true, moustache: false, briefcase: false, watch: true, bandage: false, age: 0.4 },
  eng2: { shirt: '#dfe6ec', trousers: '#5a5248', shoes: '#2a1f1c', hair: '#8a7a6a', jacket: '#dfe6ec', tie: '#7a2f2a', glasses: false, moustache: false, briefcase: false, watch: false, bandage: false, age: 0.55 },
  eng3: { shirt: '#eceae2', trousers: '#3a3e48', shoes: '#2a1f1c', hair: '#1d1a24', jacket: '#eceae2', tie: '#2f4a3a', glasses: true, moustache: false, briefcase: false, watch: false, bandage: false, age: 0.25 },
});

const W = 1080, H = 1920;
const O = 0.3;
import { EDL, n2o, o2n, NEW_DUR } from './ep10r_edl.js';
const DURATION = 84.6; // old timeline
export { NEW_DUR as DURATION };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const ease = (x) => (x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x));
const expoOut = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(2, -10 * x));
const lerp = (a, b, s) => a + (b - a) * s;
const lv = (a, b, s) => a.clone().lerp(b, s);
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const bump = (t, c, w) => Math.max(0, 1 - Math.abs(t - c) / w);

const SUN = V(0.7, 0.35, 0.6).normalize();
const LIGHTS = {
  space: { key: [SUN.x, SUN.y, SUN.z], keyC: [1, 0.97, 0.92], shade: [0.3, 0.32, 0.42], rim: [0.6, 0.72, 0.95], fog: '#03050a', dens: 0, tint: [1, 1, 1], clear: '#03050a' },
  cm: { key: [0.2, 0.9, 0.4], keyC: [1, 0.95, 0.86], shade: [0.55, 0.55, 0.6], rim: [1, 0.95, 0.9], fog: '#3a3c40', dens: 0.02, tint: [1, 1, 1], clear: '#3a3c40' },
  cmWarn: { key: [0.2, 0.9, 0.4], keyC: [1, 0.82, 0.72], shade: [0.5, 0.42, 0.46], rim: [1, 0.5, 0.4], fog: '#3a3032', dens: 0.02, tint: [1, 0.93, 0.9], clear: '#3a3032' },
  cmDark: { key: [0.2, 0.9, 0.4], keyC: [0.55, 0.62, 0.78], shade: [0.24, 0.27, 0.36], rim: [0.5, 0.6, 0.8], fog: '#14161c', dens: 0.03, tint: [0.82, 0.88, 1], clear: '#14161c' },
  lm: { key: [-0.2, 0.9, 0.5], keyC: [0.95, 0.92, 0.85], shade: [0.45, 0.48, 0.55], rim: [0.9, 0.9, 1], fog: '#22262c', dens: 0.03, tint: [1, 1, 1], clear: '#22262c' },
  lmCold: { key: [-0.2, 0.9, 0.5], keyC: [0.72, 0.8, 0.95], shade: [0.3, 0.36, 0.48], rim: [0.7, 0.85, 1], fog: '#161c26', dens: 0.035, tint: [0.84, 0.92, 1.04], clear: '#161c26' },
  mc: { key: [0.1, 0.9, 0.4], keyC: [0.95, 0.97, 1], shade: [0.48, 0.5, 0.56], rim: [0.9, 0.95, 1], fog: '#34383e', dens: 0.025, tint: [1, 1, 1], clear: '#34383e' },
  eng: { key: [-0.3, 0.85, 0.45], keyC: [1, 0.94, 0.84], shade: [0.55, 0.52, 0.52], rim: [1, 0.92, 0.8], fog: '#a8a090', dens: 0.03, tint: [1, 1, 1], clear: '#a8a090' },
  fire: { key: [0.1, -0.9, 0.3], keyC: [1, 0.72, 0.45], shade: [0.26, 0.2, 0.3], rim: [1, 0.6, 0.3], fog: '#1a1428', dens: 0, tint: [1, 1, 1], sky: ['#e8803a', '#4a2a48', '#0a0e1e'], sun: [0, -0.4, -1] },
  sea: { key: [-0.5, 0.6, 0.55], keyC: [1, 0.96, 0.88], shade: [0.5, 0.56, 0.66], rim: [1, 0.95, 0.85], fog: '#c8d8e4', dens: 0.0004, tint: [1, 1, 1], sky: ['#eef2f2', '#9cc4dc', '#4a86b4'], sun: [-0.5, 0.45, 0.55] },
  florida: { key: [0.5, 0.55, 0.45], keyC: [1, 0.95, 0.85], shade: [0.52, 0.55, 0.64], rim: [1, 0.92, 0.8], fog: '#d8dce0', dens: 0.0004, tint: [1, 1, 1], sky: ['#f4e4c8', '#a8cce0', '#5090c0'], sun: [0.5, 0.3, -0.6] },
};

export async function init(canvasEl, words) {
  const renderer = new THREE.WebGLRenderer({ canvas: canvasEl, antialias: false, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1); renderer.setSize(W, H, false);
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, W / H, 0.02, 16000);
  await document.fonts.load('900 100px Poppins'); await document.fonts.load('italic 600 100px Poppins'); await document.fonts.load('800 100px Poppins');
  const sky = makeSky2(); sky.scale.setScalar(5); scene.add(sky);

  // ---------- regions: space (high above everything), interiors, the sea at the origin, the launch pad far east ----------
  const SP = V(0, 60000, 0);
  const EARTH_P = SP.clone().add(V(-6000, -2400, -300)), MOON_P = SP.clone().add(V(5200, 1500, -6400)), MOON_R = 300;
  const stars = makeStarfield(); scene.add(stars);
  const earth = makeEarth(640, SUN); earth.position.copy(EARTH_P); earth.rotation.y = 2.2;
  const moon = makeMoon(MOON_R, SUN); moon.position.copy(MOON_P);
  const stack = makeStack(); stack.rotation.order = 'YXZ'; const SU = stack.userData;
  const space = new THREE.Group(); space.add(earth, moon); scene.add(space, stack);
  const cmCab = makeCMCabin(); cmCab.position.set(5000, 30000, 0);
  const lmCab = makeLMCabin(); lmCab.position.set(5100, 30000, 0);
  const mcRoom = makeMissionControl(); mcRoom.position.set(-5000, 30000, 0);
  const engRoom = makeEngRoom(); engRoom.position.set(-5100, 30000, 50);
  const ocean = makeOcean(); ocean.userData.preset('day'); const OCU = ocean.userData.u;
  const SHIP = V(-260, 12, -430), SHIPYAW = 0.5;
  const deck = makeShipDeck(); deck.position.copy(SHIP); deck.rotation.y = SHIPYAW;
  const PAD = V(20000, 0, 0);
  const pad = makeLaunchPad(); pad.position.copy(PAD);
  const rocket = makeRocket(); scene.add(rocket);
  const capsule = makeCapsule(); scene.add(capsule);
  const chutes = makeChutes(); scene.add(chutes);
  [cmCab, lmCab, mcRoom, engRoom, ocean, deck, pad].forEach((g) => scene.add(g));
  const SETS = { space: [space, stars], cm: [cmCab], lm: [lmCab], mc: [mcRoom], eng: [engRoom], sea: [ocean, deck], pad: [pad, ocean], fire: [stars] };
  const ALL = [space, stars, cmCab, lmCab, mcRoom, engRoom, ocean, deck, pad];
  const CMU = cmCab.userData, LMU = lmCab.userData, MCU = mcRoom.userData, EU = engRoom.userData, DU = deck.userData;
  const CW = (x, y, z) => cmCab.localToWorld(V(x, y, z));
  const LW = (x, y, z) => lmCab.localToWorld(V(x, y, z));
  const MW = (x, y, z) => mcRoom.localToWorld(V(x, y, z));
  const EW = (x, y, z) => engRoom.localToWorld(V(x, y, z));
  const DW = (x, y, z) => deck.localToWorld(V(x, y, z));
  const ST = (x, y, z) => stack.localToWorld(V(x, y, z));
  const KW = (x, y, z) => capsule.localToWorld(V(x, y, z));
  // the stack: standing (lander up, engine down, bay toward world +x rotated by yaw)
  const stackAt = (p, yaw = 0, rx = Math.PI / 2, rz = 0) => { stack.visible = true; stack.position.copy(p); stack.rotation.set(rx, yaw, rz); stack.updateMatrixWorld(true); };
  const drift = (tv) => V(0, Math.sin(tv * 0.3) * 0.3, 0);
  const hookStack = (tv) => { stackAt(SP.clone().add(drift(tv)), 0.05 * Math.sin(tv * 0.2), Math.PI / 2 + 0.03 * Math.sin(tv * 0.25)); SU.blow(1.6); SU.vent(tv, 1); };

  // ---------- people ----------
  const lovell = makePerson('lovell'), haise = makePerson('haise'), swigert = makePerson('swigert');
  const lead = makePerson('mcLead'), ctlB = makePerson('mcB');
  const eng1 = makePerson('eng1'), eng2 = makePerson('eng2'), eng3 = makePerson('eng3');
  const PEOPLE = { lovell, haise, swigert, lead, ctlB, eng1, eng2, eng3 };
  Object.values(PEOPLE).forEach((p) => { p.root.rotation.order = 'YXZ'; scene.add(p.root); });
  // headsets for the controllers (band over the head, ear cup, mic boom), parented to the head
  for (const p of [lead, ctlB]) { const hd = p.head; const o = { outline: 0.4 }; const band = tmesh(G.torus(0.168, 0.012, Math.PI), '#2a2a2e', o); band.position.set(0, 0.0, -0.01); hd.add(band); const cup = tmesh(G.cyl(0.05, 0.05, 0.03, 16), '#2a2a2e', o); cup.position.set(0.165, -0.02, 0); cup.rotation.z = Math.PI / 2; hd.add(cup); const boom = tmesh(G.cyl(0.006, 0.006, 0.16, 6), '#2a2a2e', o); boom.position.set(0.12, -0.09, 0.08); boom.rotation.set(1.1, 0, 0.5); hd.add(boom); const mic = tmesh(G.sphere(0.014, 8, 6), '#1a1a1a', o); mic.position.set(0.07, -0.12, 0.14); hd.add(mic); }
  const DEF = { walk: 0, walkAmt: 0, yaw: 0, pitch: 0, roll: 0, lookX: 0, lookY: 0, eyeOpen: 1, blink: 0, brow: 0, worry: 0, mouth: 'line', mouthOpen: 0, sit: 0, knee: null, crossR: 0, crossL: 0, armR: 0, armL: 0, elbowR: 0, elbowL: 0, talk: 0, shock: 0, bodyYaw: 0, hunch: 0, noBrows: 0, hatOff: 0, handR: null, handL: null };
  const place = (p, x, y, z, ry = 0, rx = 0) => { p.root.visible = true; p.root.position.set(x, y, z); p.root.rotation.set(rx, ry, 0); p.root.updateMatrixWorld(true); };
  const placeV = (p, v, ry = 0, rx = 0) => place(p, v.x, v.y, v.z, ry, rx);
  const blinkAt = (tv, seed) => { const ph = (tv + seed * 1.37) % 3.3; return bump(ph, 0.1, 0.08); };
  const face = (p) => p.point('face');
  const front = (p, d, side = 0, up = 0) => { const a = p.root.rotation.y; return p.point('face').add(V(Math.sin(a) * d + Math.cos(a) * side, up, Math.cos(a) * d - Math.sin(a) * side)); };
  const fwdOf = (p) => { const a = p.root.rotation.y; return V(Math.sin(a), 0, Math.cos(a)); };
  const CALM = { brow: -0.1, mouth: 'line' };
  const WORRY = { worry: 0.6, brow: 0.2 };
  const SMILE = { mouth: 'open', mouthOpen: 0.15, brow: 0.3 };
  const HUG = { armR: 0.55, elbowR: 2.1, crossR: 0.75, armL: 0.55, elbowL: 2.1, crossL: 0.75 };
  const holdAt = (obj, p, side, off = V(0, 0, 0)) => { obj.visible = true; obj.position.copy(p.point('hand' + side)).add(off); if (obj.parent && obj.parent !== scene) obj.parent.worldToLocal(obj.position); };

  // ---------- capsule cabin: the crew in their couches (commander left, command module pilot centre, lander pilot right) ----------
  const COUCH = [lovell, swigert, haise];
  const couches = (tv, s = [{}, {}, {}], hands = [1, 1, 1]) => {
    COUCH.forEach((p, i) => {
      const w = CW(CM.X[i], 0, 0.02); place(p, w.x, w.y, w.z, Math.PI, -0.32);
      p.set({ sit: 1, blink: blinkAt(tv, i + 1), armR: 0.4, elbowR: 0.9, armL: 0.4, elbowL: 0.9, lookY: 0.15, ...CALM, ...s[i] }); p.sitOn(CW(0, CM.SEAT_Y, 0).y);
      if (hands[i]) { p.reach('R', CW(...CM.GRIP(i, 1).toArray())); p.reach('L', CW(...CM.GRIP(i, -1).toArray())); }
    });
  };
  // ---------- lander cabin: Lovell and Haise standing at the windows, Swigert behind ----------
  const LMPOS = { lovell: V(-0.52, 0, -0.22), haise: V(0.52, 0, -0.22), swigert: V(0.05, 0, 0.42) };
  const lmCrew = (tv, s = {}, { three = true, hands = true, sw = {} } = {}) => {
    const L = LW(...LMPOS.lovell.toArray()), Hh = LW(...LMPOS.haise.toArray());
    place(lovell, L.x, L.y, L.z, Math.PI); lovell.set({ blink: blinkAt(tv, 1), lookY: 0.05, ...CALM, ...(s.lovell || {}) });
    place(haise, Hh.x, Hh.y, Hh.z, Math.PI); haise.set({ blink: blinkAt(tv, 2), lookY: 0.05, ...CALM, ...(s.haise || {}) });
    if (hands) { const B = LMC.BARS; lovell.reach('L', LW(B[0].x, B[0].y, B[0].z)); lovell.reach('R', LW(B[1].x, B[1].y, B[1].z)); haise.reach('L', LW(B[2].x, B[2].y, B[2].z)); haise.reach('R', LW(B[3].x, B[3].y, B[3].z)); }
    if (three) { const S = LW(...LMPOS.swigert.toArray()); place(swigert, S.x, S.y, S.z, Math.PI + 0.2); swigert.set({ blink: blinkAt(tv, 3), lookY: 0.1, ...CALM, ...HUG, ...(s.swigert || {}) }); }
  };
  // breath puffs (the cold cabin)
  const puffs = new THREE.Group(); for (let i = 0; i < 18; i++) { const m = tmesh(G.sphere(1, 10, 8), '#eef4fa', { outline: 0.2 }); m.userData.i = i; puffs.add(m); } scene.add(puffs);
  const breath = (tv, ps) => { puffs.visible = true; puffs.children.forEach((m) => { const p = ps[m.userData.i % ps.length]; const ph = (tv * 0.5 + m.userData.i * 0.17) % 1; const f = p.point('face'); const d = fwdOf(p); m.position.copy(f).addScaledVector(d, 0.1 + ph * 0.14).add(V(Math.sin(m.userData.i * 3.1) * 0.08 * ph, -0.05 + ph * 0.18, 0)); m.scale.setScalar(Math.max(0.001, (0.008 + ph * 0.022) * (1 - ph * 0.6))); }); };
  const tape = makeTape(); scene.add(tape);

  // ---------- mission control: two named-free controllers at row 2, centre station; the extras around them ----------
  const R2 = 2, y2 = MC.STEP * R2, zr = MC.ROWS[R2];
  const ctlSeat = (p, dx, tv, s = {}, hands = true) => { const w = MW(dx, y2, zr + 0.85); place(p, w.x, w.y, w.z, Math.PI); p.set({ sit: 1, hunch: 0.3, blink: blinkAt(tv, 5 + dx), armR: 0.5, elbowR: 1.1, armL: 0.5, elbowL: 1.1, lookY: 0.1, ...CALM, ...s }); p.sitOn(MW(0, y2 + MC.SEAT_Y, 0).y); if (hands) { p.reach('R', MW(dx - 0.17, y2 + MC.DESK + 0.05, zr + 0.42)); p.reach('L', MW(dx + 0.17, y2 + MC.DESK + 0.05, zr + 0.42)); } };
  MCU.extras.forEach((e) => { e.userData.hideMe = e.userData.row === R2 && Math.abs(e.userData.x) < 0.5; });
  const controllers = (tv, a = {}, b = {}, hands = true) => { MCU.extras.forEach((e) => { e.visible = !e.userData.hideMe; e.userData.head.rotation.y = 0.2 * Math.sin(tv * 0.5 + e.userData.x); }); ctlSeat(lead, -0.35, tv, a, hands); ctlSeat(ctlB, 0.35, tv, b, hands); };

  // ---------- engineers around the table ----------
  const engineers = (tv, s = [{}, {}, {}], hands = [1, 1, 1]) => {
    const P = EU.parts;
    const a = EW(-0.45, 0, 0.66); place(eng1, a.x, a.y, a.z, Math.PI); eng1.set({ blink: blinkAt(tv, 1), hunch: 0.35, lookY: -0.45, ...CALM, ...s[0] });
    const b = EW(0.55, 0, 0.62); place(eng2, b.x, b.y, b.z, Math.PI - 0.3); eng2.set({ blink: blinkAt(tv, 2), hunch: 0.3, lookY: -0.4, ...CALM, ...s[1] });
    const c = EW(-0.05, 0, -0.6); place(eng3, c.x, c.y, c.z, 0.1); eng3.set({ blink: blinkAt(tv, 3), hunch: 0.35, lookY: -0.45, ...CALM, ...s[2] });
    if (hands[0]) { eng1.reach('R', EW(-0.22, ENG.TOP + 0.13, 0.26)); eng1.reach('L', EW(-0.6, ENG.TOP + 0.02, 0.36)); }
    if (hands[1]) { eng2.reach('L', EW(0.34, ENG.TOP + 0.04, 0.4)); eng2.reach('R', EW(0.66, ENG.TOP + 0.1, 0.4)); }
    if (hands[2]) { eng3.reach('R', EW(-0.24, ENG.TOP + 0.12, -0.36)); eng3.reach('L', EW(0.16, ENG.TOP + 0.12, -0.38)); }
  };

  // ---------- the sea: capsule, chutes, spray ----------
  const CAPS = V(0, 0, 0);
  const capAt = (p, rx = 0, rz = 0, ry = 0) => { capsule.visible = true; capsule.position.copy(p); capsule.rotation.set(rx, ry, rz); capsule.updateMatrixWorld(true); };
  const floatCap = (tv) => { const y = seaY(CAPS.x, CAPS.z, tv, 1) - 0.9; capAt(V(CAPS.x, y, CAPS.z), 0.05 * Math.sin(tv * 0.9), 0.06 * Math.sin(tv * 0.7), 0.4); capsule.userData.collar.visible = true; };
  const chutesOn = (k) => { chutes.visible = true; chutes.position.copy(KW(0, 3.6, 0)); chutes.userData.open(k); };
  const spray = new THREE.Group(); { const r = (i) => Math.abs(Math.sin(i * 12.9898) * 43758.5) % 1; for (let i = 0; i < 40; i++) { const m = tmesh(G.sphere(1, 12, 8), i % 4 ? '#f2f6f6' : '#d8e6ea', { outline: 0.5, fog: 0.5 }); m.userData.d = V((r(i) - 0.5) * 2, 0.4 + r(i + 7) * 0.9, (r(i + 3) - 0.5) * 2).normalize(); spray.add(m); } } scene.add(spray);
  const sprayAt = (p, k) => { spray.visible = k > 0 && k < 1.8; spray.position.copy(p); spray.children.forEach((m) => { const d = m.userData.d, kk = Math.min(k, 1.8); m.position.set(d.x * (2 + kk * 5), d.y * kk * 7 - kk * kk * 3, d.z * (2 + kk * 5)); m.scale.setScalar(Math.max(0.01, (0.4 + kk * 0.8) * (1 - clamp01((k - 0.8) / 1.0)))); }); };
  // ship deck crew: the three astronauts (white coveralls) waving, sailors around
  const deckCrew = (tv, s = {}) => {
    [[lovell, -1.1, 1.5], [swigert, 0, 1.9], [haise, 1.1, 1.5]].forEach(([p, x, z], i) => { const w = DW(x, 0, z); place(p, w.x, w.y, w.z, SHIPYAW + (i - 1) * -0.15); p.set({ blink: blinkAt(tv, i), ...SMILE, ...(s[i] || {}) }); });
    lovell.set({ armR: 2.7 + 0.25 * Math.sin(tv * 7), elbowR: 0.4, crossR: -0.2, handR: 'open' });
    haise.set({ armL: 2.6 + 0.25 * Math.sin(tv * 7 + 1), elbowL: 0.4, crossL: -0.2, handL: 'open' });
  };

  const post = makePost(renderer, W, H);
  // LOOK v2 (owner 17 Dec): brighter, richer colour, soft vignette, stronger rim + soft highlight spots
  post.fin.uniforms.uExpo.value = 1.07; post.fin.uniforms.uSat.value = 1.15; post.fin.uniforms.uVig.value = 0.84;
  LIGHT_U.uRimAmt.value = 0.34; LIGHT_U.uGloss.value = 0.16;

  // ---------- captions, word cards, lower thirds ----------
  const chunks = []; let cur = [];
  for (const w of words) { cur.push(w); if (cur.length === 3 || /[.,!?:"]$/.test(w.w)) { chunks.push(cur); cur = []; } }
  if (cur.length) chunks.push(cur);
  const capChunks = chunks.map((c, i) => ({ text: c.map((w) => w.w).join(' '), s: c[0].s + O, e: Math.min((chunks[i + 1] ? chunks[i + 1][0].s : c[c.length - 1].e + 0.6) + O, c[c.length - 1].e + O + 0.9) }));
  const CARDS = [
    [1.77, 3.6, '200,000 MILES OUT'], [7.01, 8.29, 'APOLLO 13'], [10.54, 12.1, 'APRIL 1970'], [16.1, 17.95, 'OXYGEN TANK'],
    [26.84, 28.3, 'THE LIFEBOAT'], [29.04, 30.95, 'BUILT FOR TWO'], [31.83, 33.95, '3 MEN · 4 DAYS'], [37.44, 38.55, 'NEAR FREEZING'],
    [42.46, 43.4, 'CARBON DIOXIDE'], [44.62, 45.7, 'SQUARE'], [46.13, 47.1, 'ROUND'], [50.31, 52.7, 'BAG · CARDBOARD · TAPE'], [54.33, 55.1, 'IT WORKS'],
    [58.22, 59.0, 'RE-ENTRY'], [66.75, 68.05, 'PACIFIC OCEAN'], [68.45, 69.85, 'ALL THREE ALIVE'], [70.19, 70.95, 'THE TWIST'],
    [73.14, 75.3, '400,171 KM FROM EARTH'], [77.28, 78.8, '56 YEARS'],
  ].map(([s, e, text]) => ({ s: o2n(s + O, 'start'), e: o2n(e + O, 'end'), text })).filter((c) => c.e - c.s > 0.3);
  const LOWER = [{ s: 12.25 + O, e: 13.36 + O, text: "LOVELL, HAISE, SWIGERT", sub: "THE APOLLO 13 CREW" }].map((l) => ({ ...l, s: o2n(l.s, 'start'), e: o2n(l.e, 'end') }));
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
  const cv = (pos, look, lens = 24, fstop = 4, focus = null, extra = {}) => ({ pos, look, lens, focus: focus || look, fstop, ...extra });

  // ===== HOOK "Their spaceship broke...": the open bay, the panel gone, oxygen spraying out; Earth far behind
  const hookCam = () => cv(ST(7.5, 6.5, 2.5), ST(1.6, 0, 6.6), 26, 5);
  shot(-1, 1.77, 'space', 'space', (tv, u) => { hookStack(tv); }, (tv, u) => hookCam(), { zm: { preset: 'pushFace', dolly: 0.08 } });
  // "two hundred thousand miles from home.": back away: the small broken ship, the blue Earth behind it
  shot(1.77, 4.03, 'space', 'space', (tv, u) => { hookStack(tv); },
    (tv, u) => cv(ST(30, 4, -3), ST(0, 0, 2).lerp(EARTH_P, 0.0012), 28, 11, ST(0, 0, 2)), { zm: { preset: 'pullReveal' } });
  // "And they made it back.": three striped parachutes over the blue Pacific, the capsule swinging under them
  const descY = (tv) => 160 - (tv - 4.03) * 6;
  shot(4.03, 5.63, 'sea', 'sea', (tv, u) => { capAt(V(0, descY(tv), 0), 0.04 * Math.sin(tv * 1.3), 0.04 * Math.sin(tv), 0.3); chutesOn(1); },
    (tv, u) => cv(KW(0, 3, 0).add(V(-36, 2, 52)), KW(0, 12, 0), 22, 8, KW(0, 3, 0)), { zm: { preset: 'craneDown' } });
  // "Jim Lovell.": the commander in his couch (lower third)
  shot(5.63, 6.69, 'cm', 'cm', (tv, u) => { couches(tv, [{ lookY: 0.25, lookX: 0.1 }, {}, {}]); },
    (tv, u) => { const f = face(lovell); return cv(front(lovell, 0.55, 0.1, 0.06), f, 22, 2.4); }, { zm: { preset: 'pushFace', dolly: 0 } });
  // "Commander of Apollo Thirteen.": the whole ship coasting toward the Moon, rising up past us
  shot(6.69, 8.29, 'space', 'space', (tv, u) => { stackAt(SP.clone().add(V(0, 0, 0)), -0.6, Math.PI / 2 - 0.25); },
    (tv, u) => cv(ST(14, -10, 9), ST(0, 0, 0), 24, 9), { zm: { preset: 'craneUp' } });
  // "With Fred Haise and Jack Swigert.": along the three couches (lower thirds)
  shot(8.29, 10.5, 'cm', 'cm', (tv, u) => { couches(tv, [{}, { lookX: -0.2 }, { lookX: -0.25 }]); },
    (tv, u) => { const a = face(haise), b = face(swigert); const m = lv(a, b, ease(u)); return cv(CW(0.36, 1.5, -0.6), m, 20, 3, m); }, { zm: { preset: 'slideFaces', dir: -1, slide: 0.15 } });
  // "April 1970.": the moon rocket climbs off the pad on a pillar of fire
  const rocketY = (tv) => Math.max(0, (tv - 10.3) * (tv - 10.3) * 9);
  shot(10.5, 12.21, 'pad', 'florida', (tv, u) => { rocket.visible = true; rocket.position.copy(PAD).add(V(0, 10 + rocketY(tv), 0)); rocket.userData.flame.visible = true; pad.userData.smokeAt(clamp01((tv - 10.3) / 1.2), tv); },
    (tv, u) => cv(PAD.clone().add(V(170, 22, 330)), PAD.clone().add(V(0, 50 + rocketY(tv) * 0.6, 0)), 30, 11), { zm: { preset: 'craneUp' } });
  // "Three astronauts...": inside, calm, the three of them side by side
  shot(12.21, 13.36, 'cm', 'cm', (tv, u) => { couches(tv, [{ lookX: 0.1 }, { lookX: 0.05 }, { lookX: -0.1, ...SMILE }]); },
    (tv, u) => cv(CW(0.1, 1.45, -0.75), CW(0, 1.1, 0.05), 16, 4), { zm: { preset: 'pullReveal', dolly: 0, crane: 0 } });
  // "...on their way to the Moon.": the ship from behind, the Moon ahead
  shot(13.36, 14.63, 'space', 'space', (tv, u) => { const p = lv(SP, MOON_P, 0.75); stackAt(p, 0, Math.PI / 2); stack.lookAt(MOON_P); stack.rotateX(Math.PI); stack.updateMatrixWorld(true); },
    (tv, u) => { const b = ST(0, 0, 0), d = MOON_P.clone().sub(b).normalize(); return cv(b.clone().addScaledVector(d, -46).add(V(0, 9, 0)), b.clone().addScaledVector(d, 60), 34, 11, b); }, { zm: { preset: 'drift' } });
  // "Then...": quiet: the service module panel, intact
  shot(14.63, 15.23, 'space', 'space', (tv, u) => { stackAt(SP, 0, Math.PI / 2); SU.blow(0); },
    (tv, u) => cv(ST(7.5, 5.5, 3.5), ST(1.6, 0, 6.8), 26, 5), { zm: { preset: 'pushFace' } });
  // "bang.": a white flash, the panel blows off
  const BANG = 15.23, blowK = (tv) => clamp01((tv - BANG) / 2.6);
  shot(15.23, 15.86, 'space', 'space', (tv, u) => { stackAt(SP, 0, Math.PI / 2); SU.blow(expoOut(blowK(tv))); SU.vent(tv, clamp01((tv - BANG) * 3)); SU.flash.visible = true; SU.flash.scale.setScalar(1 + (tv - BANG) * 12); SU.flash.material.opacity = 0.9 * (1 - clamp01((tv - BANG) / 0.6)); flashW = Math.max(0, 0.8 - (tv - BANG) * 3); },
    (tv, u) => cv(ST(7.5, 7.5, 3.5), ST(1.6, 0, 6.8), 26, 5, null, { shake: 0.02 * (1 - u) }), { zm: { preset: 'crashFace' } });
  // "An oxygen tank explodes.": wider: the panel tumbling away, debris, the white spray
  shot(15.86, 18.03, 'space', 'space', (tv, u) => { stackAt(SP, 0, Math.PI / 2); SU.blow(expoOut(blowK(tv)) * (1 + clamp01(tv - 17))); SU.vent(tv, 1); },
    (tv, u) => cv(ST(22, -6, 0), ST(4, 0, 5), 24, 9, null, { shake: 0.006 }), { zm: { preset: 'pullReveal' } });
  // "Warning lights everywhere.": the panel lights up amber and red, the crew look up (camera below the panel: it hid their faces)
  shot(18.03, 19.39, 'cm', 'cmWarn', (tv, u) => { couches(tv, [{ ...WORRY, lookY: 0.4 }, { ...WORRY, lookY: 0.35 }, { ...WORRY, lookY: 0.4 }]); CMU.warn(Math.sin(tv * 14) > -0.3); },
    (tv, u) => cv(CW(0.55, 1.45, -0.75), CW(-0.3, 1.35, 0.1), 17, 4, null, { shake: 0.006 }), { zm: { preset: 'pushFace', dolly: 0 } });
  // '"Houston, we've had a problem here."': Swigert on the radio (hand mic), warnings blinking behind
  const micAt = (tv) => { const m = CMU.mic; const f = face(swigert); m.position.copy(cmCab.worldToLocal(f.clone().add(V(0.06, -0.13, -0.02)))); m.rotation.set(0.3, 0, 0); };
  shot(19.39, 21.30, 'cm', 'cmWarn', (tv, u) => { couches(tv, [{ ...WORRY }, { brow: 0.2, talk: tv, mouth: 'line', lookY: 0.2 }, { ...WORRY, lookX: -0.3 }], [1, 0, 1]); swigert.set({ handR: 'fist' }); swigert.reach('R', front(swigert, 0.3, 0.1, -0.16)); CMU.mic.position.copy(cmCab.worldToLocal(swigert.point('handR').add(V(0, 0.05, 0)))); CMU.mic.rotation.set(0.3, 0, 0); CMU.warn(Math.sin(tv * 14) > -0.3); },
    (tv, u) => { const f = face(swigert); return cv(front(swigert, 0.55, -0.2, -0.05), f, 22, 2.6); }, { zm: { preset: 'groundLookUp', dolly: 0, crane: 0 } });
  // "Their main ship is losing oxygen.": outside: the spray streaming from the open bay
  shot(21.30, 22.47, 'space', 'space', (tv, u) => { stackAt(SP, 0.4, Math.PI / 2 + 0.1); SU.blow(1.6); SU.vent(tv, 1); },
    (tv, u) => cv(ST(12, -7, 12), ST(2, 0, 7), 24, 8), { zm: { preset: 'pullReveal' } });
  // "...oxygen.": the gauge needle sinking toward the red
  shot(22.47, 23.57, 'cm', 'cmWarn', (tv, u) => { couches(tv, [{}, {}, {}]); CMU.gaugeAt(lerp(0.55, 0.12, ease(u))); CMU.warn(Math.sin(tv * 14) > -0.3); },
    (tv, u) => { const g = CMU.secs[1].localToWorld(V(0.32, 0.02, 0.07)); const n = CMU.secs[1].localToWorld(V(0.32, 0.02, 0.45)); return cv(n, g, 30, 2.8); }, { zm: { preset: 'pushFace', dolly: 0 } });
  // "And power.": the cabin lights die, faces in the dark
  shot(23.57, 24.41, 'cm', 'cmDark', (tv, u) => { couches(tv, [{ ...WORRY, lookX: 0.2 }, { ...WORRY }, { ...WORRY, lookX: -0.2 }]); CMU.lampM.forEach((m) => { m.visible = false; }); CMU.gaugeAt(0.08); },
    (tv, u) => cv(CW(0, 1.42, -0.72), CW(0, 1.1, 0.05), 17, 3), { zm: { preset: 'drift' } });
  // "So they climb into the tiny Moon lander...": down through the hatch into the lander, Lovell first
  shot(24.41, 26.66, 'lm', 'lm', (tv, u) => {
    const k = ease(clamp01(u * 1.2)); const p = LW(-0.15, lerp(0.72, 0.5, k), lerp(0.42, 0.34, k)); place(lovell, p.x, p.y, p.z, Math.PI + 0.3); lovell.set({ blink: blinkAt(tv, 1), lookY: 0.1, ...CALM, armR: 2.6, elbowR: 0.3, armL: 2.6, elbowL: 0.3 });
    const hr = LW(LMC.HATCH.x + 0.3, LMC.HATCH.y + 0.1, LMC.HATCH.z), hl = LW(LMC.HATCH.x - 0.3, LMC.HATCH.y + 0.1, LMC.HATCH.z); lovell.reach('R', hr); lovell.reach('L', hl);
    LMU.lampsOn(1); LMU.winAt(0);
  }, (tv, u) => cv(LW(0.6, 1.25, -0.6), face(lovell), 18, 3), { zm: { preset: 'craneDown', crane: -0.15 } });
  // "...and use it as a lifeboat.": outside: the lander's windows glow, the command module dark
  shot(26.66, 28.40, 'space', 'space', (tv, u) => { stackAt(SP, -0.5, Math.PI / 2 - 0.15); SU.blow(1.6); SU.vent(tv, 0.6); SU.lmGlow.forEach((m) => { m.visible = true; }); },
    (tv, u) => { const w = SU.lmWin[0].getWorldPosition(V(0, 0, 0)), n = V(0, 0, 1).transformDirection(SU.lmWin[0].matrixWorld); return cv(w.clone().addScaledVector(n, 14).add(V(0, 2, 0)), ST(0, 0, -3.5), 26, 8, w); }, { zm: { preset: 'pullReveal' } });
  // "It was built for two men, for a short trip.": the two stations at the windows
  shot(28.40, 31.08, 'lm', 'lm', (tv, u) => { lmCrew(tv, { lovell: { lookX: 0.2 }, haise: { lookX: -0.2 } }, { three: false }); LMU.lampsOn(1); },
    (tv, u) => cv(LW(0.78, 1.75, -0.68), LW(-0.2, 1.45, -0.2), 16, 4), { zm: { preset: 'slideFaces', slide: 0.06 } });
  // "Now it has to keep three men alive for four days.": back out: three squeezed in
  shot(31.08, 34.06, 'lm', 'lm', (tv, u) => { lmCrew(tv, { lovell: { lookX: 0.4 }, haise: { lookX: -0.4 }, swigert: { lookY: 0.15 } }); LMU.lampsOn(1); },
    (tv, u) => cv(LW(-0.9, 1.8, -0.62), LW(0.15, 1.3, 0.1), 15, 4), { zm: { preset: 'pullReveal', dolly: 0, crane: 0 } });
  // "They switch almost everything off.": Haise's hand on the side panel, the lamps go out one by one
  shot(34.06, 36.07, 'lm', 'lm', (tv, u) => { lmCrew(tv, { haise: { lookY: -0.3, lookX: 0.4 } }, { three: false, hands: false }); lovell.reach('L', LW(-0.88, 1.02, -0.5)); lovell.reach('R', LW(-0.22, 1.02, -0.55)); { const h = LW(0.45, 0, -0.4); place(haise, h.x, h.y, h.z, Math.PI); } haise.reach('R', LW(0.88, 1.02, -0.5)); haise.reach('L', LW(0.2 - 0.22 * u, 1.13, -0.74)); haise.set({ handL: 'point' }); LMU.lampsOn(1 - u); },
    (tv, u) => cv(LW(-0.3, 1.8, 0.35), LW(0.5, 1.15, -0.55), 18, 4), { zm: { preset: 'pushFace', dolly: 0 } });
  // "It gets cold.": dim blue cabin, frost on the walls, arms hugged
  shot(36.07, 37.44, 'lm', 'lmCold', (tv, u) => { lmCrew(tv, { lovell: { ...HUG, worry: 0.4 }, haise: { ...HUG, worry: 0.4 }, swigert: { worry: 0.5 } }, { hands: false }); LMU.frostAt(1); LMU.lampsOn(0.25); breath(tv, [lovell, haise, swigert]); },
    (tv, u) => cv(LW(-0.3, 1.7, -0.7), LW(0.05, 1.35, 0.0), 17, 4), { zm: { preset: 'pullReveal', dolly: 0, crane: 0 } });
  // "Close to freezing.": Lovell's face, his breath, frost on the window
  shot(37.44, 38.62, 'lm', 'lmCold', (tv, u) => { lmCrew(tv, { lovell: { ...HUG, worry: 0.5, lookX: 0.3 } }, { hands: false, three: false }); haise.root.visible = false; LMU.frostAt(1); LMU.lampsOn(0.25); breath(tv, [lovell]); },
    (tv, u) => { const f = face(lovell); return cv(front(lovell, 0.45, -0.3, 0.04), f, 24, 2.2); }, { zm: { preset: 'pushFace' } });
  // "Then a new danger.": the carbon dioxide gauge needle creeps up
  shot(38.62, 39.75, 'lm', 'lmCold', (tv, u) => { lmCrew(tv, {}, { hands: false, three: false }); LMU.frostAt(1); LMU.lampsOn(0.25); LMU.gaugeAt(lerp(0.4, 0.62, u)); },
    (tv, u) => cv(LW(0.0, LMC.GAUGE.y, -0.3), LW(LMC.GAUGE.x, LMC.GAUGE.y, LMC.GAUGE.z), 30, 2.4), { zm: { preset: 'whipTo', dolly: 0 } });
  // "The air is filling up with their own breath.": three tired faces, breath clouds
  shot(39.75, 42.46, 'lm', 'lmCold', (tv, u) => { lmCrew(tv, { lovell: { eyeOpen: 0.6, worry: 0.4, lookX: 0.3 }, haise: { eyeOpen: 0.55, worry: 0.5, lookX: -0.3 }, swigert: { eyeOpen: 0.6, worry: 0.4 } }); LMU.frostAt(1); LMU.lampsOn(0.25); breath(tv, [lovell, haise, swigert]); },
    (tv, u) => cv(LW(0.1, 1.68, -0.66), lv(face(lovell), face(haise), ease(u)), 19, 3), { zm: { preset: 'slideFaces', dir: 1 } });
  // "Carbon dioxide.": the needle in the red, a warning light
  shot(42.46, 43.44, 'lm', 'lmCold', (tv, u) => { lmCrew(tv, {}, { hands: false, three: false }); LMU.frostAt(1); LMU.lampsOn(0.25); LMU.gaugeAt(0.8 + 0.02 * Math.sin(tv * 9)); },
    (tv, u) => cv(LW(0.12, LMC.GAUGE.y + 0.04, -0.36), LW(LMC.GAUGE.x, LMC.GAUGE.y, LMC.GAUGE.z), 34, 2.2), { zm: { preset: 'pushFace', dolly: 0 } });
  // "The spare air filters are square.": Swigert holds up the command module's square canister
  const holdCan = (p, tv) => { const c = LMU.canister; c.visible = true; const a = p.point('handR'), b = p.point('handL'); const m = a.clone().add(b).multiplyScalar(0.5); c.position.copy(lmCab.worldToLocal(m)); c.rotation.set(0, p.root.rotation.y, 0); };
  shot(43.44, 45.75, 'lm', 'lmCold', (tv, u) => { lmCrew(tv, { swigert: { lookY: -0.3, lookX: 0.0, armR: 0, armL: 0, crossR: 0, crossL: 0, elbowR: 0, elbowL: 0 } }, { hands: true }); const S = LW(0.05, 0, 0.3); place(swigert, S.x, S.y, S.z, Math.PI); const ctr = front(swigert, 0.32, 0, -0.42); swigert.reach('R', ctr.clone().add(V(0.13, 0, 0))); swigert.reach('L', ctr.clone().add(V(-0.13, 0, 0))); holdCan(swigert, tv); lovell.root.visible = false; haise.root.visible = false; LMU.frostAt(1); LMU.lampsOn(0.25); },
    (tv, u) => { const c = LMU.canister.getWorldPosition(V(0, 0, 0)); return cv(LW(0.35, 1.55, -0.5), lv(c, face(swigert), 0.35), 22, 3, c); }, { zm: { preset: 'pullReveal', dolly: 0, crane: 0 } });
  // "The holes are round.": the square canister against the round socket: it doesn't fit
  shot(45.75, 47.16, 'lm', 'lmCold', (tv, u) => { const S = LW(-0.5, 0, 0.22); place(swigert, S.x, S.y, S.z, -Math.PI / 2 - 0.2); swigert.set({ blink: blinkAt(tv, 3), lookY: -0.2, lookX: 0.0, worry: 0.5 }); const sk = LW(LMC.SOCKET.x + 0.36 - 0.03 * Math.sin(tv * 4), LMC.SOCKET.y + 0.1, LMC.SOCKET.z); swigert.reach('R', sk.clone().add(V(0, 0.0, 0.13))); swigert.reach('L', sk.clone().add(V(0, 0.0, -0.13))); const c = LMU.canister; c.visible = true; c.position.copy(lmCab.worldToLocal(sk)); c.rotation.set(0, 0, Math.PI / 2); LMU.frostAt(1); LMU.lampsOn(0.25); },
    (tv, u) => cv(LW(-0.68, 1.5, -0.7), LW(LMC.SOCKET.x + 0.35, LMC.SOCKET.y + 0.22, LMC.SOCKET.z + 0.12), 17, 3), { zm: { preset: 'pushFace', dolly: 0 } });
  // "So on the ground,": Mission Control, rows of consoles
  shot(47.16, 48.22, 'mc', 'mc', (tv, u) => { controllers(tv, { lookY: 0.2 }, { lookX: -0.2 }); MCU.wallAt(0.32); },
    (tv, u) => cv(MW(2.4, 3.4, 6.6), MW(0, 1.4, -4), 20, 8), { zm: { preset: 'craneDown', crane: -0.15 } });
  // "engineers build a fix...": the workroom table, the parts, hands at work
  shot(48.22, 49.86, 'eng', 'eng', (tv, u) => { engineers(tv); },
    (tv, u) => cv(EW(1.5, 1.7, 1.6), EW(0, 1.05, 0), 24, 4), { zm: { preset: 'orbitHero', orbit: 22 } });
  // "out of a plastic bag,": the bag lifted from the table
  shot(49.86, 50.86, 'eng', 'eng', (tv, u) => { engineers(tv, [{ lookY: -0.2 }, {}, {}], [0, 1, 1]); const P = EU.parts; eng1.reach('R', EW(-0.25, ENG.TOP + 0.3, 0.3)); eng1.reach('L', EW(-0.55, ENG.TOP + 0.3, 0.32)); P.bag.position.copy(engRoom.worldToLocal(eng1.point('handR').add(eng1.point('handL')).multiplyScalar(0.5))); P.bag.rotation.set(Math.PI / 2, 0, 0); },
    (tv, u) => { const b = EU.parts.bag.getWorldPosition(V(0, 0, 0)); return cv(EW(-0.4, 1.4, -0.4), b, 26, 2.8); }, { zm: { preset: 'pullReveal', dolly: 0 } });
  // "cardboard...": the cardboard pieces under a hand
  shot(50.86, 51.84, 'eng', 'eng', (tv, u) => { engineers(tv, [{ lookY: -0.55 }, {}, {}], [0, 1, 1]); eng1.reach('L', EW(-0.6, ENG.TOP + 0.03, 0.34)); eng1.reach('R', EW(-0.36, ENG.TOP + 0.03 + 0.03 * Math.sin(tv * 6), 0.3)); },
    (tv, u) => cv(EW(-0.95, 1.45, -0.25), EW(-0.5, ENG.TOP + 0.15, 0.35), 26, 2.6), { zm: { preset: 'drift' } });
  // "and duct tape.": a strip pulled off the roll
  shot(51.84, 52.78, 'eng', 'eng', (tv, u) => { engineers(tv, [{}, { lookY: -0.3, lookX: -0.2 }, {}], [1, 0, 1]); const T = EU.parts.tape; eng2.reach('L', EW(0.3, ENG.TOP + 0.22, 0.3)); eng2.reach('R', EW(0.74 + 0.08 * u, ENG.TOP + 0.28, 0.34)); T.position.copy(engRoom.worldToLocal(eng2.point('handL'))); T.rotation.set(0, 0.3, 0); },
    (tv, u) => { const tp = EU.parts.tape.getWorldPosition(V(0, 0, 0)); return cv(EW(1.0, 1.6, -0.05), lv(tp, face(eng2), 0.5), 20, 3, tp); }, { zm: { preset: 'groundLookUp', dolly: 0, crane: 0 } });
  // "The crew copies it.": in the cold cabin, Swigert and Lovell tape the fix together on the back wall
  const fixWork = (tv, u) => { LMU.fix.visible = true; LMU.hose.visible = true; const F = LW(LMC.FIX.x, LMC.FIX.y, LMC.FIX.z); const S = LW(LMC.FIX.x - 0.05, 0, 0.42); place(swigert, S.x, S.y, S.z, 0); swigert.set({ blink: blinkAt(tv, 3), lookY: -0.25, worry: 0.3 }); swigert.reach('R', F.clone().add(V(-0.16, 0.05, 0))); swigert.reach('L', F.clone().add(V(0.16, 0.02 + 0.02 * Math.sin(tv * 5), 0))); const L = LW(LMC.FIX.x - 0.55, 0, 0.5); place(lovell, L.x, L.y, L.z, 0.6); lovell.set({ blink: blinkAt(tv, 1), lookY: -0.2, lookX: 0.2 }); lovell.reach('L', F.clone().add(V(-0.16, 0.12, -0.05))); };
  shot(52.78, 54.10, 'lm', 'lmCold', (tv, u) => { fixWork(tv, u); LMU.frostAt(1); LMU.lampsOn(0.25); breath(tv, [swigert]); },
    (tv, u) => cv(LW(0.88, 1.6, 0.45), lv(LW(LMC.FIX.x - 0.05, 1.1, 0.72), face(swigert), 0.6), 17, 3), { zm: { preset: 'pullReveal', dolly: 0, crane: 0 } });
  // "And it works.": the needle drops back, a tired smile
  shot(54.10, 55.12, 'lm', 'lmCold', (tv, u) => { lmCrew(tv, { lovell: { ...SMILE, lookX: 0.4 }, haise: { ...SMILE, lookX: -0.3 } }, { three: false }); LMU.frostAt(1); LMU.lampsOn(0.25); LMU.gaugeAt(lerp(0.78, 0.25, ease(u * 1.4))); },
    (tv, u) => { const f = face(haise); return cv(front(haise, 0.8, -0.2, 0.02), f, 28, 2.4); }, { zm: { preset: 'pushFace' } });
  // "They swing around the Moon...": the ship low over the grey craters
  const MOONTOP = MOON_P.clone().add(V(0, MOON_R + 26, 0));
  shot(55.12, 56.98, 'space', 'space', (tv, u) => { stackAt(MOONTOP.clone().add(V(lerp(-10, 10, u), 0, 0)), Math.PI / 2, 0, 0); SU.blow(1.6); SU.vent(tv, 0.25); SU.lmGlow.forEach((m) => { m.visible = true; }); },
    (tv, u) => cv(ST(0, 0, 0).add(V(-6, 10, 30)), ST(0, 0, 0), 22, 9), { zm: { preset: 'orbitHero', orbit: 30 } });
  // "...and head for home.": the Earth rises over the Moon's edge, the ship heads for it
  const toE = EARTH_P.clone().sub(MOON_P).normalize();
  const nrm = SUN.clone().addScaledVector(toE, -SUN.dot(toE)).normalize().addScaledVector(toE, 0.06).normalize();
  const HOR = MOON_P.clone().addScaledVector(nrm, MOON_R + 8);
  shot(56.98, 58.22, 'space', 'space', (tv, u) => { const p = HOR.clone().addScaledVector(toE, 40 + 6 * u).addScaledVector(nrm, 6); stackAt(p, 0, 0, 0); stack.lookAt(p.clone().sub(toE)); stack.updateMatrixWorld(true); SU.blow(1.6); SU.lmGlow.forEach((m) => { m.visible = true; }); },
    (tv, u) => { const c = HOR.clone().addScaledVector(toE, -8).addScaledVector(nrm, 3); return cv(c, c.clone().addScaledVector(toE, 100).addScaledVector(nrm, 6), 26, 11, ST(0, 0, 0), { up: nrm.clone() }); }, { zm: { preset: 'craneUp', crane: 0.2 } });
  // "Re-entry.": the capsule alone, a ball of fire around it
  const RE = V(0, 40000, 0);
  shot(58.22, 59.02, 'fire', 'fire', (tv, u) => { capAt(RE, 0.55, 0.1, 0.3); capsule.userData.plasmaAt(1, tv); flashW = 0.08 * (0.5 + 0.5 * Math.sin(tv * 30)); },
    (tv, u) => cv(KW(0, 4, 0).add(V(4, -14, 18)), KW(0, 2, 0), 26, 8, null, { shake: 0.012 }), { zm: { preset: 'rushAtLens' } });
  // "The radio goes silent.": a controller, headset on, listening to nothing
  shot(59.02, 60.73, 'mc', 'mc', (tv, u) => { controllers(tv, { lookY: 0.15, worry: 0.5, eyeOpen: 0.9 }, { lookY: 0.1, worry: 0.3 }); MCU.wallAt(0.97); },
    (tv, u) => { const f = face(lead); return cv(front(lead, 0.5, 0.5, 0.12), f, 26, 2.4); }, { zm: { preset: 'pushFace' } });
  // "Mission Control waits.": the whole room, still
  shot(60.73, 63.01, 'mc', 'mc', (tv, u) => { controllers(tv, { lookY: 0.3, worry: 0.4 }, { lookY: 0.3, worry: 0.4 }); MCU.wallAt(0.97); },
    (tv, u) => cv(MW(-1.8, 2.6, -8.4), MW(0, 1.4, 1.0), 20, 8), { zm: { preset: 'pullReveal', dolly: 0, crane: 0.1 } });
  // "Then...": the controller holds his breath
  shot(63.01, 64.14, 'mc', 'mc', (tv, u) => { controllers(tv, { lookY: 0.2, worry: 0.6, eyeOpen: 1.1 }, { lookY: 0.2, worry: 0.4 }); MCU.wallAt(0.97); },
    (tv, u) => { const f = face(ctlB); return cv(front(ctlB, 0.5, -0.5, 0.1), f, 28, 2.2); }, { zm: { preset: 'drift' } });
  // "a voice.": inside the swinging capsule, Lovell talks on the radio again
  shot(64.14, 64.96, 'cm', 'cmDark', (tv, u) => { couches(tv, [{ talk: tv, brow: 0.3, lookY: 0.2 }, { ...SMILE }, { ...SMILE }]); CMU.lampM.forEach((m) => { m.visible = false; }); },
    (tv, u) => { const f = face(lovell); return cv(front(lovell, 0.85, 0.2, 0.0), f, 28, 2.4); }, { zm: { preset: 'pushFace', dolly: 0 } });
  // "Three parachutes.": from below: three canopies blossom open
  shot(64.96, 66.75, 'sea', 'sea', (tv, u) => { capAt(V(0, 120 - (tv - 64.96) * 6, 0), 0.03 * Math.sin(tv), 0.03 * Math.sin(tv * 1.3), 0.3); chutesOn(lerp(0.15, 1, expoOut(clamp01(u * 1.6)))); },
    (tv, u) => cv(KW(0, 0, 0).add(V(10, -22, 12)), KW(0, 12, 0), 22, 11, KW(0, 3, 0)), { zm: { preset: 'groundLookUp' } });
  // "Splashdown in the Pacific.": the capsule hits the water, spray, the grey ship waiting far off
  const SPL = 67.1;
  shot(66.75, 68.11, 'sea', 'sea', (tv, u) => { const k = (tv - SPL); if (k < 0) { capAt(V(0, -k * 9 + 0.2, 0), 0, 0, 0.4); chutesOn(1); } else { floatCap(tv); capsule.userData.collar.visible = false; chutes.visible = true; chutes.position.copy(KW(0, 3.6, 0)).add(V(6 * k, -k * 6, 0)); chutes.userData.open(Math.max(0.3, 1 - k)); } sprayAt(V(0, 0, 0), Math.max(0, k * 1.3)); },
    (tv, u) => cv(V(-30, 6, 48), V(0, 4, 0), 24, 11, V(0, 1, 0)), { zm: { preset: 'pullReveal' } });
  // "All three alive.": on the recovery ship's deck, the three of them, waving
  shot(68.11, 69.92, 'sea', 'sea', (tv, u) => { deckCrew(tv); floatCap(tv); },
    (tv, u) => cv(DW(0.6, 1.5, 7.5), DW(0, 1.45, 1.7), 26, 4), { zm: { preset: 'orbitHero' } });
  // "And the twist?": a quick turn to the far side of the Moon
  shot(69.92, 70.96, 'space', 'space', (tv, u) => { stackAt(MOONTOP.clone().add(V(0, 20, 0)), Math.PI / 2, 0, 0); SU.blow(1.6); SU.lmGlow.forEach((m) => { m.visible = true; }); },
    (tv, u) => cv(MOONTOP.clone().add(V(30, 30, 60)), MOONTOP.clone().add(V(0, 10, 0)), 24, 11), { zm: { preset: 'whipTo' } });
  // "On that loop around the Moon,": the ship rounds the curve of the Moon, small against it
  shot(70.96, 72.84, 'space', 'space', (tv, u) => { const a = lerp(-0.12, 0.08, u); const p = MOON_P.clone().add(V(Math.sin(a) * (MOON_R + 30), Math.cos(a) * (MOON_R + 30), 0)); stackAt(p, Math.PI / 2, 0, -a); SU.blow(1.6); SU.lmGlow.forEach((m) => { m.visible = true; }); },
    (tv, u) => cv(MOON_P.clone().add(V(12, MOON_R + 48, 75)), ST(0, 0, 0), 26, 11), { zm: { preset: 'craneUp', crane: 0.2 } });
  // "they flew farther from Earth than any humans ever had.": far out: the Moon, the tiny ship, the Earth a small blue dot
  shot(72.84, 75.26, 'space', 'space', (tv, u) => { const p = MOON_P.clone().add(V(-40, MOON_R + 50, 160)); stackAt(p, Math.PI / 2, 0, 0); SU.blow(1.6); SU.lmGlow.forEach((m) => { m.visible = true; }); },
    (tv, u) => { const p = ST(0, 0, 0), dE = EARTH_P.clone().sub(p).normalize(); return cv(p.clone().addScaledVector(dE, -30).add(V(4, 7, 0)), p.clone().lerp(EARTH_P, 0.6), 24, 11, p); }, { zm: { preset: 'pullReveal', dolly: 0, crane: 0 } });
  // "A record that stood...": Lovell at the triangular window, looking back at the little Earth
  shot(75.26, 77.02, 'lm', 'lmCold', (tv, u) => { lmCrew(tv, { lovell: { lookX: 0.05, lookY: 0.2, brow: 0.2 } }, { three: false }); haise.root.visible = false; LMU.winAt('earth'); LMU.frostAt(1); LMU.lampsOn(0.25); },
    (tv, u) => { const f = face(lovell); return cv(LW(-0.35, 1.5, -0.72), f, 24, 2.4); }, { zm: { preset: 'pushFace', dolly: 0 } });
  // "...for fifty-six years.": the window and the Earth in it, out to the cabin
  shot(77.02, 78.83, 'lm', 'lmCold', (tv, u) => { lmCrew(tv, { lovell: { lookY: 0.2 } }, { three: false }); haise.root.visible = false; LMU.winAt('earth'); LMU.frostAt(1); LMU.lampsOn(0.25); },
    (tv, u) => cv(LW(0.25, 1.65, -0.25), LW(-0.6, 1.62, -0.78), 20, 6, LW(-0.55, 1.6, -0.6)), { zm: { preset: 'pullReveal', dolly: 0, crane: 0 } });
  // "Would you have gone back to space?": Lovell on the ship's deck, sun on his face, looking at us
  shot(78.83, 80.53, 'sea', 'sea', (tv, u) => { deckCrew(tv, [{ armR: 0.1, elbowR: 0.2, mouth: 'line', brow: 0.2 }, {}, {}]); lovell.set({ armR: 0.1, elbowR: 0.2, crossR: 0, handR: null }); floatCap(tv); },
    (tv, u) => { const f = face(lovell); return cv(front(lovell, 1.2, -0.15, 0.0), f, 30, 2.8); }, { zm: { preset: 'pushFace' } });
  // "Tell me below.": up and away: the ship, the capsule, the wide blue Pacific
  shot(80.53, 81.48, 'sea', 'sea', (tv, u) => { deckCrew(tv); floatCap(tv); },
    (tv, u) => cv(V(60, 45, 110), lv(V(0, 0, 0), SHIP, 0.5), 24, 11), { zm: { preset: 'craneUp' } });
  // "Because this is the true story of...": back to the broken ship in space, ending on the hook framing (loops)
  const ENDK0 = DURATION - O - 1.6;
  shot(81.48, DURATION - O + 0.01, 'space', 'space', (tv, u) => { hookStack(tv); },
    (tv, u) => { const h = hookCam(), w = ease(clamp01((tv - ENDK0) / 1.6)); const a = cv(ST(26, 6, -2), ST(0, 0, 2), 26, 9); return cv(lv(a.pos, h.pos, w), lv(a.look, h.look, w), lerp(a.lens, h.lens, w), lerp(9, 5, w), lv(a.focus, h.focus, w)); }, { zm: 'still' });

  // ---- RE-HOOK inserts (virtual times 300+, mapped from the new timeline by n2o) ----
  const [IA, IB, IC, ID] = ['A', 'B', 'C', 'D'].map((k) => EDL.find((e) => e.shot === k));
  // A "Getting home will take almost four days. In a broken ship.": the small broken ship venting, the camera pulls far back, Earth behind
  shot(IA.vs, IA.vs + IA.d, 'space', 'space', (tv, u) => { hookStack(tv); },
    (tv, u) => { const k = ease(u); return cv(ST(lerp(16, 55, k), lerp(3, 9, k), lerp(4, -6, k)), ST(0, 0, 2).lerp(EARTH_P, 0.0012), 28, 11, ST(0, 0, 2)); }, { zm: { preset: 'drift' } });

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
    stack.visible = false; SU.blow(0); SU.vent(0, 0); SU.flash.visible = false; SU.lmGlow.forEach((m) => { m.visible = false; });
    rocket.visible = false; capsule.visible = false; capsule.userData.plasmaAt(0, 0); capsule.userData.collar.visible = false; chutes.visible = false; spray.visible = false; puffs.visible = false; tape.visible = false;
    CMU.warn(false); CMU.lampM.forEach((m) => { m.visible = true; }); CMU.gaugeAt(0.55); CMU.mic.position.set(-0.35, 1.1, -0.5);
    LMU.frostAt(0); LMU.lampsOn(1); LMU.gaugeAt(0.15); LMU.winAt(0); LMU.canister.visible = false; LMU.fix.visible = false; LMU.hose.visible = false;
    { const P = EU.parts; P.bag.position.set(0.15, ENG.TOP + 0.01, 0.3); P.bag.rotation.set(0, 0.3, 0); P.tape.position.set(0.1, ENG.TOP + 0.06, -0.3); P.tape.rotation.set(0, 0, 0); }
    MCU.extras.forEach((e) => { e.visible = true; });
    OCU.uTime.value = t;
    fade = 0; flashW = 0;
    applyLight(sh.light);
    sh.cast(tv, u);

    let c = sh.cam(tv, u);
    if (globalThis.__dbgCam) { const d = globalThis.__dbgCam; c = { pos: V(...d.pos), look: V(...d.look), lens: d.lens || 24, focus: V(...d.look), fstop: 16 }; }
    camera.position.copy(c.pos);
    camera.up.copy(c.up || V(0, 1, 0));
    if (Math.abs(c.look.clone().sub(c.pos).normalize().y) > 0.98) camera.up.set(0, 0, -1);
    camera.lookAt(c.look);
    const shk = 0.0015 + (c.shake || 0);
    camera.rotateX(noise(t, 0.7, 1) * shk); camera.rotateY(noise(t, 0.55, 2) * shk); camera.rotateZ((c.roll || 0) + noise(t, 0.4, 3) * shk * 0.6);
    const zk = sh.zm === 'still' || globalThis.__dbgCam ? 1 : zelvaMove(camera, sh, u, t, si, c.lens, c);
    const lens = c.lens * zk;
    camera.fov = (2 * Math.atan(18 / lens) * 180) / Math.PI; camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    sky.position.copy(camera.position); stars.position.copy(camera.position);
    ocean.position.set(Math.round(camera.position.x / 50) * 50, 0, Math.round(camera.position.z / 50) * 50);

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
  return { renderAt, DURATION: NEW_DUR, W, H, shots: S.map((s) => { if (s.s >= 200) { const e = EDL.find((x) => x.vs === s.s); const a = o2n(e.at, 'end'); return [a, a + e.d]; } return [o2n(s.s + O, 'start'), o2n(s.e + O, 'end')]; }), dbg: { camera, scene, PEOPLE, stack } };
}
