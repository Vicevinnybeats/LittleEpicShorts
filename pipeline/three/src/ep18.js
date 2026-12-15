// Day 18 (~76 s): "The window blew out at seventeen thousand feet... and the pilot was sucked out of the plane."
// British Airways Flight 5390, 10 June 1990, Birmingham -> Malaga, 81 passengers + 6 crew. Climbing through about
// 17,300 ft over Oxfordshire the captain's windscreen blew out; Captain Tim Lancaster was pulled out of his seat and
// through the window, his legs caught inside; flight attendant Nigel Ogden grabbed him and held on; the cabin crew took
// turns (Simon Rogers, John Heward); they thought he was gone but did not let go; first officer Alastair Atchison flew
// down and landed at Southampton about twenty minutes later. Lancaster: frostbite, fractures - alive; flying again five
// months later. The twist: the windscreen had been fitted the day before, and 84 of its 90 bolts were a tiny bit too
// thin. Owner rules: no airline logos, livery, registration, flags or insignia (plain uniforms, plain white jet), no
// gore (he is outside, wind-blown, never hurt on screen), no faces in the sky, stylised likeness, hands touch, dense
// sets. Rigs: person.js ('lancaster', 'lancasterJacket', 'atchison', 'ogden', 'steward', 'mechanic', 'doctor').
// Sets: sets_ep18.js (+ sets_ep2 sky set and cabin, sets_ep8 England from the air). Camera: Zelva layer (zcam.js).
// Shot times are VOICE times; scene time = voice + O.
import * as THREE from 'three';
THREE.ColorManagement.enabled = false;
import { PAL } from './draw.js';
import { SCENE_U } from './layer.js';
import { makePost } from './post.js';
import { makePerson } from './person.js';
import { LIGHT_U, tmesh, G } from './toon.js';
import { makeSky2, makeSkySet, makeCabin } from './sets_ep2.js';
import { cloud3d } from './sets3d.js';
import { makeCountry } from './sets_ep8.js';
import { zelvaMove } from './zcam.js';
import { makeOneEleven, makeCockpit18, makeHangar18, makeBolts18, makeHosp18, makeAirfield18, CK, HG, HS, AF, noseZ, noseN, NOSE } from './sets_ep18.js';

const W = 1080, H = 1920;
const O = 0.3;
export const DURATION = 76.4;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const ease = (x) => (x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x));
const expoOut = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(2, -10 * x));
const lerp = (a, b, s) => a + (b - a) * s;
const lv = (a, b, s) => a.clone().lerp(b, s);
const clamp01 = (x) => Math.max(0, Math.min(1, x));

const DAY_SKY = ['#eef4f6', '#a6cbe6', '#4f8ccc'];
const LIGHTS = {
  sky: { key: [0.4, 0.8, -0.35], keyC: [1, 0.96, 0.88], shade: [0.56, 0.64, 0.8], rim: [1, 0.92, 0.78], fog: '#d4e4f0', dens: 0.0005, tint: [1, 1, 1], sky: DAY_SKY, sun: [0.4, 0.3, -1] },
  skyLow: { key: [0.4, 0.8, -0.35], keyC: [0.96, 0.94, 0.9], shade: [0.52, 0.6, 0.74], rim: [0.95, 0.92, 0.85], fog: '#c8d6e2', dens: 0.0009, tint: [1, 1, 1], sky: ['#dfe8ee', '#a8c4dc', '#6a94c0'], sun: [0.4, 0.3, -1] },
  cock: { key: [0.3, 0.9, -0.6], keyC: [1, 0.95, 0.86], shade: [0.54, 0.54, 0.62], rim: [1, 0.93, 0.8], fog: '#b8d0e4', dens: 0.0015, tint: [1, 1, 1], sky: DAY_SKY, sun: [0.3, 0.35, -1] },
  cockWind: { key: [0.3, 0.9, -0.6], keyC: [0.95, 0.97, 1], shade: [0.5, 0.53, 0.64], rim: [0.85, 0.92, 1], fog: '#b8d0e4', dens: 0.0015, tint: [0.96, 0.98, 1.02], sky: DAY_SKY, sun: [0.3, 0.35, -1] },
  cabin: { key: [0.3, 0.9, 0.3], keyC: [1, 0.94, 0.84], shade: [0.5, 0.48, 0.54], rim: [1, 0.9, 0.74], fog: '#d8d0c0', dens: 0.02, tint: [1, 1, 1], clear: '#d8d0c0' },
  apron: { key: [-0.5, 0.6, -0.4], keyC: [1, 0.92, 0.8], shade: [0.5, 0.54, 0.68], rim: [1, 0.86, 0.7], fog: '#dce2e6', dens: 0.0012, tint: [1, 1, 1], sky: ['#f4e6cc', '#b8d2e6', '#5a8ec4'], sun: [-0.5, 0.25, -1] },
  hangar: { key: [0.15, 1, 0.25], keyC: [1, 0.9, 0.72], shade: [0.3, 0.32, 0.42], rim: [1, 0.8, 0.55], fog: '#1a1e26', dens: 0.012, tint: [1, 1, 1], clear: '#0e1218' },
  hosp: { key: [-0.8, 0.6, 0.2], keyC: [1, 0.96, 0.9], shade: [0.56, 0.6, 0.66], rim: [1, 0.94, 0.84], fog: '#e8ece4', dens: 0.01, tint: [1, 1, 1], clear: '#e8ece4' },
  macro: { key: [0.2, 0.9, 0.4], keyC: [1, 0.92, 0.78], shade: [0.34, 0.36, 0.46], rim: [1, 0.85, 0.6], fog: '#1a1e26', dens: 0.0, tint: [1, 1, 1], clear: '#14181e' },
};

export async function init(canvasEl, words) {
  const renderer = new THREE.WebGLRenderer({ canvas: canvasEl, antialias: false, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1); renderer.setSize(W, H, false);
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, W / H, 0.01, 12000);
  await document.fonts.load('900 100px Poppins'); await document.fonts.load('800 100px Poppins');
  const sky = makeSky2(); sky.scale.setScalar(6); scene.add(sky);

  // ---------- sets ----------
  // in the air: the sea of clouds, England far below, the plane at the origin (nose toward -z); its cockpit is a child
  const air = new THREE.Group(); scene.add(air);
  const skySet = makeSkySet(cloud3d); air.add(skySet.group);
  // no snowy peaks over England: hide the sky set's cone mountains
  skySet.group.children.forEach((c) => { const m = c.userData && c.userData.mesh; if (m && m.geometry && m.geometry.parameters && m.geometry.parameters.radiusTop === 0) c.visible = false; });
  const below = makeCountry(); below.position.y = -1400; below.scale.setScalar(1.6); air.add(below);
  const PL = makeOneEleven(); PL.rotation.order = 'YXZ'; air.add(PL);
  const CKP = makeCockpit18(); PL.add(CKP);
  const PU = PL.userData, CU = CKP.userData;
  // on the ground: England + the airfield + a second plane (stand / take-off / landing)
  const field = new THREE.Group(); scene.add(field);
  const land = makeCountry(); field.add(land);
  // no hedgerow trees or village houses on the airfield (runway along z through the origin, apron to +x)
  land.traverse((o) => { if (!o.isInstancedMesh) return; const m4 = new THREE.Matrix4(), p = new THREE.Vector3(), q = new THREE.Quaternion(), sc = new THREE.Vector3(); for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, m4); m4.decompose(p, q, sc); if (p.x > -120 && p.x < 300 && Math.abs(p.z) < 1100) { o.setMatrixAt(i, m4.compose(p, q, sc.set(0, 0, 0))); } } o.instanceMatrix.needsUpdate = true; });
  const AFD = makeAirfield18(); field.add(AFD);
  const PF = makeOneEleven(); PF.rotation.order = 'YXZ'; field.add(PF); PF.userData.gear.visible = true;
  const fieldClouds = new THREE.Group(); field.add(fieldClouds);
  for (let i = 0; i < 16; i++) { const c = cloud3d(1800 + i, { outline: 8, fog: 0.5, puffs: 6 }); const a = i * 0.9; c.position.set(Math.cos(a) * (700 + i * 40), 320 + (i % 4) * 60, Math.sin(a) * (700 + i * 40)); c.scale.setScalar(40 + (i % 3) * 20); fieldClouds.add(c); }
  // the cabin (sets_ep2 DC-9 cabin: passengers face +z, galley at the back)
  const cab = makeCabin(makePerson); scene.add(cab.group);
  // the hangar the night before
  const hangar = makeHangar18(); scene.add(hangar);
  const PH = makeOneEleven({ ol: 1.4, fog: 0.2 }); PH.position.copy(HG.PLANE); hangar.add(PH); PH.userData.gear.visible = true;
  const HU = hangar.userData;
  // the two bolts on a cloth, on the workbench (macro)
  const macro = new THREE.Group(); scene.add(macro);
  const bolts = makeBolts18(); macro.add(bolts);
  put(macro, tmesh(G.box(1.2, 0.04, 0.8), '#6a5a48', { outline: 0 }), 0, -0.022, 0);
  for (let i = 0; i < 5; i++) put(macro, tmesh(G.cyl(0.004, 0.004, 0.06, 8), '#9aa2aa', { outline: 0.1 }), 0.1 + i * 0.012, 0.004, -0.06 + (i % 2) * 0.01, 0, 0.4 * i, Math.PI / 2);
  put(macro, tmesh(G.cyl(0.006, 0.006, 0.16, 10), '#c83a2c', { outline: 0.15 }), -0.12, 0.007, 0.05, 0, 0.5, Math.PI / 2);
  // the hospital
  const hosp = makeHosp18(); scene.add(hosp);
  const SETS = { air, field, cabin: cab.group, hangar, macro, hosp };

  // ---------- people ----------
  const lan = makePerson('lancaster');
  const lanJ = makePerson('lancasterJacket');
  const lanH = makePerson('lancaster', { bandage: true, jacket: null, shirt: '#d8e4ec', trousers: '#d8e4ec', tie: null, watch: false });
  const atc = makePerson('atchison');
  const ogd = makePerson('ogden');
  const ogdS = makePerson('ogden', { bandage: true, jacket: null, tie: null });
  const rog = makePerson('steward');
  const hew = makePerson('steward', { hair: '#8a8478', age: 0.45, glasses: true });
  const mech = makePerson('mechanic');
  const doc = makePerson('doctor');
  const pas1 = makePerson('mumB'), pas2 = makePerson('dadB'), pas3 = makePerson('laura2');
  const PEOPLE = { lan, lanJ, lanH, atc, ogd, ogdS, rog, hew, mech, doc, pas1, pas2, pas3 };
  Object.values(PEOPLE).forEach((p) => { p.root.rotation.order = 'YXZ'; scene.add(p.root); });
  // hands REALLY touch: every reach() of this frame is remembered per person; when a hand cannot land on its target,
  // the whole person is moved by the miss (a few cm) and all of that frame's hands are solved again, so no grip floats.
  Object.values(PEOPLE).forEach((p) => {
    const solve = p.reach.bind(p); p.touches = [];
    p.reach = (side, target, o = {}) => {
      const T = p.touches.filter((x) => x[0] !== side); T.push([side, target.clone()]); p.touches = T;
      let e = 0;
      for (let it = 0; it < 8; it++) {
        const d = V(0, 0, 0); let n = 0; e = 0;
        for (const [sd, tg] of T) { const m = solve(sd, tg, { quiet: true }); e = Math.max(e, m); if (m > 0.012) { d.add(tg.clone().sub(p.point('hand' + sd))); n++; } }
        if (!n) break;
        if (p.pinned) break;
        p.root.position.addScaledVector(d, 1 / T.length); p.root.updateMatrixWorld(true);
      }
      if (e > 0.012 && !o.quiet) console.warn(`reach ${side} still misses by ${e.toFixed(3)} m t=${globalThis.__renderT}`);
      return e;
    };
  });
  const DEF = { walk: 0, walkAmt: 0, yaw: 0, pitch: 0, roll: 0, lookX: 0, lookY: 0, eyeOpen: 1, blink: 0, brow: 0, worry: 0, mouth: 'line', mouthOpen: 0, sit: 0, knee: null, crossR: 0, crossL: 0, armR: 0, armL: 0, elbowR: 0, elbowL: 0, talk: 0, shock: 0, bodyYaw: 0, hunch: 0, handR: null, handL: null };
  const place = (p, x, y, z, ry = 0, rx = 0) => { p.root.visible = true; p.root.position.set(x, y, z); p.root.rotation.set(rx, ry, 0); p.root.updateMatrixWorld(true); };
  const bump = (t, c, w) => Math.max(0, 1 - Math.abs(t - c) / w);
  const blinkAt = (tv, seed) => { const q = (tv + seed * 1.37) % 3.3; return bump(q, 0.1, 0.08); };
  const face = (p) => p.point('face');
  const fwdOf = (p) => { const a = p.root.rotation.y; return V(Math.sin(a), 0, Math.cos(a)); };
  const rightOf = (p) => { const a = p.root.rotation.y; return V(-Math.cos(a), 0, Math.sin(a)); };
  const front = (p, d, side = 0, up = 0) => face(p).add(fwdOf(p).multiplyScalar(d)).add(rightOf(p).multiplyScalar(side)).add(V(0, up, 0));
  const walkTo = (p, A, B, u, speed = 9) => { const pos = lv(A, B, u); const d = B.clone().sub(A); place(p, pos.x, pos.y, pos.z, Math.atan2(d.x, d.z)); p.set({ walk: u * speed, walkAmt: 1 }); };
  const TENSE = { brow: 0.45, worry: 0.45, mouth: 'flat' };
  const CALM = { brow: -0.05, mouth: 'line' };
  const JOY = { brow: -0.25, mouth: 'open', mouthOpen: 0.4 };
  const SMILE = { brow: -0.25, mouth: 'line' };
  const SHOCK = { brow: -0.4, eyeOpen: 1.25, mouth: 'o', mouthOpen: 0.6, shock: 0.6 };
  const stand = (p, x, z, ry, tv, seed, s = {}) => { place(p, x, 0, z, ry); p.set({ blink: blinkAt(tv, seed), ...CALM, ...s }); };
  const seatAt = (p, x, y0, z, ry, seatY, tv, seed, s = {}) => { place(p, x, y0, z, ry); p.set({ sit: 1, blink: blinkAt(tv, seed), armR: 0.3, elbowR: 0.9, armL: 0.3, elbowL: 0.9, ...CALM, ...s }); p.sitOn(seatY); };
  const K = {};
  // a person posed by a hips point + body up axis + body forward axis given in a group's LOCAL frame
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion();
  const poseIn = (p, grp, hipsL, upL, fwdL, s = {}) => {
    const y = upL.clone().normalize(), z = fwdL.clone().addScaledVector(y, -fwdL.dot(y)).normalize(), x = y.clone().cross(z);
    Q.setFromRotationMatrix(M.makeBasis(x, y, z)); grp.updateMatrixWorld(true); const gq = grp.getWorldQuaternion(new THREE.Quaternion());
    p.root.visible = true; p.root.quaternion.copy(gq.multiply(Q)); const hw = grp.localToWorld(hipsL.clone());
    p.root.position.copy(hw).sub(V(0, 0.84, 0).applyQuaternion(p.root.quaternion)); p.root.updateMatrixWorld(true); p.set(s);
  };

  // ---- the plane in the air (PL local = world while PL sits at the origin, level) ----
  const plane = (pitch = 0, y = 0, roll = 0) => { PL.visible = true; PL.position.set(0, y, 0); PL.rotation.set(pitch, 0, roll); PL.updateMatrixWorld(true); };
  const PW = (v) => PL.localToWorld(v.clone());
  const exterior = (on) => { PU.front.visible = on; PU.tail.visible = on; CKP.visible = !on; };
  // the captain's pose: k 0 = in his seat (facing -z), k 1 = through the hole: hips on the sill, body up the outside of
  // the windscreen and over the roof, legs inside hanging over the controls. Interior and exterior use their own sill.
  const WS_UP = V(0, 0.883, 0.468), WS_OUT = V(0, 0.468, -0.883); // the windscreen slope (inside frame)
  const holeIn = () => CK.HOLE_B.clone().addScaledVector(WS_OUT, 0.14).addScaledVector(WS_UP, 0.06);
  const captIn = (p, k, tv, s = {}) => {
    const seatHips = V(CK.CAPT.x, CK.SEAT_Y + 0.12, CK.CAPT.z + 0.02);
    if (k <= 0) { seatAt(p, CK.CAPT.x, CK.F, CK.CAPT.z + 0.02, Math.PI, CK.SEAT_Y, tv, 1, s); return; }
    const up = lv(V(0, 1, 0), WS_UP, ease(k)), fw = lv(V(0, 0, -1), WS_OUT.clone().negate(), ease(k));
    poseIn(p, PL, lv(seatHips, holeIn(), ease(k)), up, fw, { sit: 1, knee: lerp(1.4, 0.25, ease(k)), armR: lerp(0.3, 2.9, k), armL: lerp(0.3, 2.7, k), elbowR: 0.3, elbowL: 0.4, ...(k > 0.5 ? { eyeOpen: 0.15, mouth: 'flat', brow: 0.2 } : {}), ...s });
  };
  // exterior: the hole on the nose surface; his body lies up the nose toward the roof, face down, arms flung back
  const HX = -0.42, HY0 = 0.76;
  const captOut = (p, k, tv, s = {}) => {
    const sill = V(HX, HY0, noseZ(HX, HY0)), n = noseN(HX, HY0);
    const roof = V(HX * 0.6, NOSE.R - 0.05, -16.4); const up = roof.clone().sub(sill).normalize();
    const hips = lv(sill.clone().addScaledVector(n, -0.5), sill.clone().addScaledVector(n, 0.13), ease(k));
    poseIn(p, PL, hips, up, n.clone().negate(), { sit: 1, knee: 0.25, armR: 2.9 + 0.15 * Math.sin(tv * 9), armL: 2.75 + 0.15 * Math.sin(tv * 8 + 1), elbowR: 0.2, elbowL: 0.3, crossR: 0.2 * Math.sin(tv * 7), crossL: -0.2 * Math.sin(tv * 6), eyeOpen: 0.2, ...s });
  };
  // the crew holding his ankles from inside (both hands, the grip a few cm above the shoes)
  const ankles = (p) => [p.point('footR').add(V(0, 0.07, 0.02)), p.point('footL').add(V(0, 0.07, 0.02))];
  const holdAnkles = (q) => { const [a, b] = ankles(lan); q.set({ handR: 'grip', handL: 'grip' }); q.reach('R', a); q.reach('L', b); };
  const papersFly = (tv, amt = 1) => { CU.papers.visible = amt > 0; CU.papers.children.forEach((p, i) => { p.visible = true; const o = p.userData.o; const k = ((tv * 0.9 + i * 0.37) % 1); const to = V(-0.44, 0.9, -18.1); p.position.copy(lv(o, to, k * amt)).add(V(0.15 * Math.sin(tv * 7 + i), 0.1 * Math.sin(tv * 9 + i * 2), 0)); p.rotation.set(tv * 5 + i, tv * 3 + i * 2, tv * 4); }); };
  const blown = (tv) => { PU.setBlown(true); CU.setBlown(true); CU.door.rotation.y = -1.25; papersFly(tv); CU.warn.forEach((w) => (w.visible = Math.floor(tv * 3) % 2 === 0)); };
  const pilots = (tv, s = {}) => {
    captIn(lan, 0, tv, { ...CALM, lookX: 0.1, ...s.lan }); lan.set({ handR: 'grip', handL: 'grip' });
    const [yl, yr] = CU.yokes; yl.updateMatrixWorld(true); yr.updateMatrixWorld(true);
    if (!s.noLanHands) { lan.reach('R', yl.localToWorld(V(0.16, 0.07, 0.0))); lan.reach('L', yl.localToWorld(V(-0.16, 0.07, 0.0))); }
    seatAt(atc, CK.FO.x, CK.F, CK.FO.z + 0.02, Math.PI, CK.SEAT_Y, tv, 3, { ...CALM, lookX: -0.1, ...s.atc }); atc.set({ handR: 'grip', handL: 'grip' });
    atc.reach('R', yr.localToWorld(V(0.16, 0.07, 0.0))); atc.reach('L', yr.localToWorld(V(-0.16, 0.07, 0.0)));
  };
  // Ogden kneeling on the captain's seat, leaning forward to the ankles
  const ogdenHold = (tv, s = {}) => { place(ogd, CK.CAPT.x + 0.12, CK.F + 0.12, CK.CAPT.z + 0.32, Math.PI); ogd.set({ sit: 0.55, knee: 1.1, hunch: 0.35, blink: blinkAt(tv, 5), ...TENSE, worry: 0.7, lookY: -0.2, lookX: -0.4, ...s }); holdAnkles(ogd); K.ogf = face(ogd); };

  const post = makePost(renderer, W, H);

  // ---------- captions, word cards, lower thirds ----------
  const chunks = []; let cur = [];
  for (const w of words) { cur.push(w); if (cur.length === 3 || /[.,!?:]$/.test(w.w) || /\.\.\.$/.test(w.w)) { chunks.push(cur); cur = []; } }
  if (cur.length) chunks.push(cur);
  const capChunks = chunks.map((c, i) => ({ text: c.map((w) => w.w).join(' '), s: c[0].s + O, e: Math.min((chunks[i + 1] ? chunks[i + 1][0].s : c[c.length - 1].e + 0.6) + O, c[c.length - 1].e + O + 0.9) }));
  const CARDS = [
    [11.0, 12.5, 'JUNE 1990'], [12.75, 14.8, 'BIRMINGHAM - MALAGA'], [15.2, 17.0, '81 PASSENGERS'], [36.4, 37.7, '17,000 FEET'], [50.3, 52.4, 'ABOUT 20 MINUTES'],
    [59.0, 61.6, '5 MONTHS LATER'], [62.2, 63.2, 'THE TWIST'], [67.5, 70.1, '84 OF 90 BOLTS'],
  ].map(([s, e, text]) => ({ s: s + O, e: e + O, text }));
  const LOWER = [
    { s: 7.5 + O, e: 10.9 + O, text: 'TIM LANCASTER', sub: 'CAPTAIN, FLIGHT 5390' },
    { s: 32.6 + O, e: 36.1 + O, text: 'NIGEL OGDEN', sub: 'FLIGHT ATTENDANT' },
    { s: 39.7 + O, e: 42.5 + O, text: 'ALASTAIR ATCHISON', sub: 'CO-PILOT' },
  ];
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
      g.fillStyle = '#d8a028'; g.fillRect(-w / 2 - 34, 56, w + 68, 16);
      g.fillStyle = PAL.cream; g.fillText(cd.text, 0, 4);
      g.restore();
    }
    if (lo) {
      const x = 70 - (1 - expoOut(lpop)) * 400, y = H * 0.635;
      g.textAlign = 'left'; g.font = '900 64px Poppins'; const w0 = g.measureText(lo.text).width; const kk = Math.min(1, 900 / (w0 + 48)); g.font = `900 ${Math.floor(64 * kk)}px Poppins`; const w = g.measureText(lo.text).width;
      g.fillStyle = PAL.ink; g.fillRect(x - 24, y - 52, w + 48, 104);
      g.fillStyle = '#d8a028'; g.fillRect(x - 24, y - 52, 12, 104);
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

  // ===== HOOK "The window blew out at seventeen thousand feet...": inside, the open window, Ogden gripping the
  // captain's ankles, the papers flying, the sky roaring past
  const hookCast = (tv) => { plane(0, 0); exterior(false); blown(tv); captIn(lan, 1, tv, { eyeOpen: 0.3 }); ogdenHold(tv); seatAt(atc, CK.FO.x, CK.F, CK.FO.z + 0.02, Math.PI, CK.SEAT_Y, tv, 3, { ...TENSE, lookX: -0.4 }); const [, yr] = CU.yokes; atc.set({ handR: 'grip', handL: 'grip' }); atc.reach('R', yr.localToWorld(V(0.16, 0.07, 0))); atc.reach('L', yr.localToWorld(V(-0.16, 0.07, 0))); };
  const hookCam = () => { const f = K.ogf; return { pos: V(0.14, 1.12, -16.55), look: lv(f, V(-0.44, 0.8, -17.95), 0.6), lens: 16, focus: f, fstop: 2.8, shake: 0.004 }; };
  shot(-1, 2.14, 'air', 'cockWind', hookCast, () => hookCam(), { zm: { preset: 'pushFace', dolly: 0 } });
  // "and the pilot was sucked out of the plane.": outside, above the clouds: the nose, his body over the windscreen
  shot(2.14, 5.6, 'air', 'sky', (tv) => { plane(0.08, 0); exterior(true); PU.setBlown(true); captOut(lan, 1, tv); },
    () => ({ pos: PW(V(-3.2, 1.9, -22.0)), look: PW(V(-0.4, 1.1, -17.4)), lens: 22, focus: PW(V(-0.4, 1.1, -18)), fstop: 5.6, shake: 0.003 }), { zm: { preset: 'pullReveal' } });
  // "And he lived.": months later, sunshine through a new windscreen, the captain at the controls, smiling
  const laterCast = (tv) => { plane(0, 0); exterior(false); pilots(tv, { lan: { ...SMILE, lookX: 0.35, lookY: 0.05 }, atc: { ...SMILE } }); K.lf = face(lan); };
  shot(5.6, 7.4, 'air', 'cock', laterCast,
    () => { const f = K.lf; return { pos: f.clone().add(V(0.55, -0.02, -0.75)), look: f.clone().add(V(0, -0.05, 0)), lens: 24, focus: f, fstop: 2.4 }; }, { zm: { preset: 'drift' } });

  // ===== "Tim Lancaster. A British Airways captain.": the apron in the morning, walking out to the plane in his jacket
  const standPlane = () => { PF.visible = true; PF.position.set(AF.STAND.x, -NOSE.GEAR_Y, AF.STAND.z); PF.rotation.set(0, Math.PI / 2, 0); PF.updateMatrixWorld(true); const st = AFD.userData.stairs; st.position.copy(PF.localToWorld(V(-NOSE.R - 2.8, NOSE.GEAR_Y, -13.4))); st.rotation.y = Math.PI / 2 + Math.PI / 2; };
  shot(7.4, 10.95, 'field', 'apron', (tv, u) => { standPlane(); const A = PF.localToWorld(V(-14, NOSE.GEAR_Y, -26)), B = PF.localToWorld(V(-9, NOSE.GEAR_Y, -18)); A.y = B.y = 0.2; walkTo(lanJ, A, B, u * 0.6 + 0.2, 6); lanJ.set({ ...SMILE, blink: blinkAt(tv, 2), lookX: 0.2 }); K.f = face(lanJ); },
    () => { const f = K.f; return { pos: f.clone().add(V(-2.6, 0.9, -2.2)), look: f.clone().add(V(0, -0.25, 0)), lens: 26, focus: f, fstop: 3.5 }; }, { zm: { preset: 'craneDown', crane: -0.25 } });
  // "June 1990.": wide: the plain white jet at the stand, passengers walking to the stairs, the terminal and tower
  const boarders = (tv, u) => { const st = AFD.userData.stairs; [pas1, pas2, pas3].forEach((p, i) => { const A = st.position.clone().add(V(-26 + i * 2.2, 0.2 - st.position.y, -4 - i * 1.5)), B = st.position.clone().add(V(-6 - i * 1.6, 0.2 - st.position.y, -1.2 - i * 0.6)); walkTo(p, A, B, clamp01(u * 0.7 + 0.15 + i * 0.05), 7); p.set({ blink: blinkAt(tv, 6 + i), ...SMILE }); }); };
  shot(10.95, 12.6, 'field', 'apron', (tv, u) => { standPlane(); boarders(tv, u); },
    () => { const p = PF.position.clone(); return { pos: p.clone().add(V(-70, 9, -40)), look: p.clone().add(V(-4, 2, -2)), lens: 30, focus: p, fstop: 10 }; }, { zm: { preset: 'craneUp', crane: 0.2 } });
  // "A holiday flight from Birmingham to Spain.": take-off: low by the runway edge, the jet lifting, gear still down
  shot(12.6, 14.95, 'field', 'apron', (tv, u) => { const z = lerp(200, -260, u); const h = Math.max(0, (u - 0.25)) * 30; PF.visible = true; PF.position.set(0, -NOSE.GEAR_Y + h, z); PF.rotation.set(0.12 * clamp01(u * 3), 0, 0); PF.userData.gear.visible = true; K.p = PF.position.clone(); },
    () => ({ pos: V(-32, 1.8, -110), look: K.p.clone().add(V(0, 2, -4)), lens: 34, focus: K.p, fstop: 8 }), { zm: { preset: 'groundLookUp' } });
  // "Eighty-one passengers on board.": the cabin, faces down the aisle (holiday clothes, a child at the window)
  shot(14.95, 17.1, 'cabin', 'cabin', (tv) => { },
    () => ({ pos: V(0.1, 1.4, -11.2), look: V(0.1, 0.95, -3.0), lens: 22, focus: V(0.1, 1.0, -8.5), fstop: 3.5 }), { zm: { preset: 'slideFaces', slide: 0.12 } });
  // "The plane is still climbing.": outside, the jet climbing out of the clouds into the blue
  shot(17.1, 18.85, 'air', 'sky', (tv, u) => { plane(0.14, lerp(-150, -90, u)); exterior(true); PU.setBlown(false); },
    () => ({ pos: PW(V(-32, -7, -38)), look: PW(V(0, 0, -5)), lens: 30, focus: PL.position, fstop: 10 }), { zm: { preset: 'pullReveal' } });
  // "A normal Sunday.": the cockpit, both pilots easy at the controls, sun on the panel
  shot(18.85, 20.75, 'air', 'cock', (tv) => { plane(0, 0); exterior(false); PU.setBlown(false); CU.setBlown(false); pilots(tv, { lan: { lookX: 0.25, ...SMILE }, atc: { lookX: -0.35, mouth: 'open', mouthOpen: 0.25 } }); K.lf = face(lan); K.af = face(atc); },
    () => ({ pos: V(0.3, 0.8, -17.62), look: lv(K.lf, K.af, 0.3).add(V(0, -0.08, 0)), lens: 14, focus: K.lf, fstop: 3.2 }), { zm: { preset: 'drift', push: -0.08 } });

  // ===== "Then... bang.": outside, close on the captain's window: it bursts outward
  const BANG = 21.5;
  shot(20.75, 22.0, 'air', 'sky', (tv) => { plane(0.1, 0); exterior(true); const k = clamp01((tv - BANG) / 0.9); PU.setBlown(tv >= BANG); PU.burst(k); captIn(lan, 0, tv); lan.root.visible = false; },
    () => ({ pos: PW(V(-2.6, 1.8, -21.2)), look: PW(V(-0.42, 0.95, -18.4)), lens: 26, focus: PW(V(-0.42, 0.95, -18.4)), fstop: 4, shake: 0.002 }), { zm: { preset: 'crashFace' } });
  // "The window in front of the captain blows out.": inside: the frame empty, the door flung in, papers flying, his
  // shocked face as the air drags at him
  shot(22.0, 24.95, 'air', 'cockWind', (tv, u) => { plane(0, 0); exterior(false); blown(tv); captIn(lan, 0.08 * u, tv, { ...SHOCK, lookY: 0.3 }); seatAt(atc, CK.FO.x, CK.F, CK.FO.z + 0.02, Math.PI, CK.SEAT_Y, tv, 3, { ...SHOCK, lookX: -0.6 }); K.lf = face(lan); },
    () => ({ pos: V(0.6, 0.75, -17.25), look: lv(K.lf, V(-0.44, 0.95, -18.1), 0.35), lens: 18, focus: K.lf, fstop: 2.8, shake: 0.006 }), { zm: { preset: 'pushFace', dolly: 0 } });
  // "The air rushes out... and pulls him with it.": he is lifted out of the seat toward the hole
  shot(24.95, 27.75, 'air', 'cockWind', (tv, u) => { plane(0, 0); exterior(false); blown(tv); captIn(lan, lerp(0.15, 0.85, ease(u)), tv, { ...SHOCK }); seatAt(atc, CK.FO.x, CK.F, CK.FO.z + 0.02, Math.PI, CK.SEAT_Y, tv, 3, { ...SHOCK, lookX: -0.7 }); K.lf = face(lan); },
    () => ({ pos: V(0.22, 1.15, -16.25), look: V(-0.42, 0.78, -17.6), lens: 16, focus: V(-0.4, 0.7, -17.5), fstop: 3.2, shake: 0.006 }), { zm: { preset: 'drift', push: -0.1 } });
  // "Out of his seat. Through the window.": outside: he comes out of the hole onto the nose
  shot(27.75, 30.2, 'air', 'sky', (tv, u) => { plane(0.08, 0); exterior(true); PU.setBlown(true); captOut(lan, lerp(0.3, 1, ease(clamp01(u * 1.6))), tv); },
    () => ({ pos: PW(V(-3.4, 3.4, -21.0)), look: PW(V(-0.4, 1.0, -17.8)), lens: 24, focus: PW(V(-0.4, 1.0, -18)), fstop: 5, shake: 0.004 }), { zm: { preset: 'pullReveal', dolly: -0.15 } });
  // "Only his legs are still inside.": inside: the empty seat, his legs through the frame, caught over the controls
  shot(30.2, 32.45, 'air', 'cockWind', (tv) => { plane(0, 0); exterior(false); blown(tv); CU.papers.children.forEach((p) => { p.visible = p.position.distanceTo(V(0.1, 0.48, -17.0)) > 0.8; }); /* no paper across the lens */ captIn(lan, 1, tv, { eyeOpen: 0.3 }); seatAt(atc, CK.FO.x, CK.F, CK.FO.z + 0.02, Math.PI, CK.SEAT_Y, tv, 3, { ...TENSE, lookX: -0.5, lookY: 0.3 }); },
    () => ({ pos: V(0.1, 0.48, -17.0), look: V(-0.44, 0.78, -17.85), lens: 16, focus: V(-0.44, 0.6, -17.7), fstop: 3.2, shake: 0.004 }), { zm: { preset: 'groundLookUp', dolly: 0 } });
  // "A flight attendant, Nigel Ogden, grabs him... and holds on.": Ogden lunges in and grips the ankles
  shot(32.45, 36.2, 'air', 'cockWind', (tv) => { plane(0, 0); exterior(false); blown(tv); CU.papers.visible = false; captIn(lan, 1, tv); ogdenHold(tv, { mouth: 'flat' }); seatAt(atc, CK.FO.x, CK.F, CK.FO.z + 0.02, Math.PI, CK.SEAT_Y, tv, 3, { ...TENSE, lookX: -0.3 }); },
    () => { const f = K.ogf; return { pos: V(-0.02, 0.95, -16.75), look: V(-0.5, 0.42, -17.75), lens: 16, focus: f, fstop: 2.8, shake: 0.004 }; }, { zm: { preset: 'pushFace', dolly: 0 } });
  // "Outside, it's freezing.": outside, close: his sleeves and hair whipping in the wind, frost on the frame
  shot(36.2, 37.75, 'air', 'sky', (tv) => { plane(0.04, -20); exterior(true); PU.setBlown(true); captOut(lan, 1, tv); K.c = lan.point('chest'); },
    () => ({ pos: K.c.clone().add(PW(V(-1.6, 1.1, -0.6)).sub(PL.position)), look: K.c.clone(), lens: 22, focus: K.c, fstop: 4, shake: 0.004 }), { zm: { preset: 'drift', push: -0.08 } });
  // "The wind is roaring.": wide from the side: the jet with the figure on its nose, clouds streaming past
  shot(37.75, 39.5, 'air', 'sky', (tv) => { plane(0.02, -40); exterior(true); PU.setBlown(true); captOut(lan, 1, tv); },
    () => ({ pos: PW(V(-15, 3, -24)), look: PW(V(0, 0.8, -14)), lens: 26, focus: PW(V(0, 0, -12)), fstop: 8, shake: 0.002 }), { zm: { preset: 'whipTo' } });
  // "The co-pilot, Alastair Atchison, takes the controls.": his hands on the yoke, eyes ahead
  shot(39.5, 42.55, 'air', 'cockWind', (tv) => { plane(0, 0); exterior(false); blown(tv); captIn(lan, 1, tv); ogdenHold(tv); pilotsFO(tv); K.af = face(atc); },
    () => { const f = K.af; return { pos: f.clone().add(V(-0.45, 0.02, -0.7)), look: f.clone().add(V(0.05, -0.1, 0)), lens: 22, focus: f, fstop: 2.6, shake: 0.003 }; }, { zm: { preset: 'pushFace', dolly: 0 } });
  // "And he heads down, fast.": the jet dives toward the cloud deck
  shot(42.55, 44.95, 'air', 'skyLow', (tv, u) => { plane(-0.3, lerp(-60, -165, u)); exterior(true); PU.setBlown(true); captOut(lan, 1, tv); },
    () => ({ pos: PW(V(-18, 14, -60)), look: PW(V(0, 0, -6)), lens: 26, focus: PL.position, fstop: 8, shake: 0.003 }), { zm: { preset: 'followFall', crane: -0.3 } });
  // "The crew take turns holding the captain.": Rogers strapped into the captain's seat holds the ankles, Ogden beside
  const crewCast = (tv) => { plane(0, 0); exterior(false); blown(tv); captIn(lan, 1, tv); seatAt(rog, CK.CAPT.x, CK.F, CK.CAPT.z + 0.08, Math.PI, CK.SEAT_Y, tv, 7, { ...TENSE, worry: 0.6, hunch: 0.3, lookY: -0.1, lookX: -1.6 }); holdAnkles(rog); K.rf = face(rog);
    place(ogd, -0.05, CK.F, -16.45, Math.PI - 0.35); ogd.set({ hunch: 0.35, ...TENSE, worry: 0.65, lookY: 0.3, lookX: 0.2, blink: blinkAt(tv, 5) }); ogd.set({ handR: 'grip' }); ogd.reach('R', rog.point('chest').add(V(0.12, 0.1, 0.12))); K.ogf = face(ogd);
    stand(hew, 0.45, -15.3, Math.PI - 0.2, tv, 9, { ...TENSE, worry: 0.6, lookY: 0.25 }); pilotsFO(tv); };
  const pilotsFO = (tv) => { seatAt(atc, CK.FO.x, CK.F, CK.FO.z + 0.02, Math.PI, CK.SEAT_Y, tv, 3, { ...TENSE, brow: 0.3, lookX: 0.05 }); const [, yr] = CU.yokes; atc.set({ handR: 'grip', handL: 'grip' }); atc.reach('R', yr.localToWorld(V(0.16, 0.07, 0))); atc.reach('L', yr.localToWorld(V(-0.16, 0.07, 0))); };
  shot(44.95, 47.25, 'air', 'cockWind', crewCast,
    () => ({ pos: V(0.38, 1.2, -17.5), look: V(-0.4, 0.55, -17.0), lens: 16, focus: V(-0.4, 0.5, -17.1), fstop: 3.2, shake: 0.003 }), { zm: { preset: 'pullReveal', dolly: 0, crane: 0 } });
  // "They think he's gone.": close on Rogers, looking up at the window
  shot(47.25, 48.45, 'air', 'cockWind', (tv) => { crewCast(tv); CU.papers.visible = false; rog.set({ worry: 0.85, brow: 0.6, mouth: 'flat' }); },
    () => { const f = K.rf; return { pos: V(0.22, 0.78, -16.45), look: f, lens: 20, focus: f, fstop: 2.2, shake: 0.003 }; }, { zm: { preset: 'pushFace', dolly: 0 } });
  // "But they don't let go.": the hands gripping the ankles
  shot(48.45, 50.15, 'air', 'cockWind', (tv) => { crewCast(tv); CU.papers.visible = false; K.h = lv(rog.point('handR'), rog.point('handL'), 0.5); },
    () => { const h = K.h; return { pos: h.clone().add(V(0.36, 0.06, -0.32)), look: h, lens: 22, focus: h, fstop: 2.4, shake: 0.004 }; }, { zm: { preset: 'drift', push: 0.06 } });

  // ===== "About twenty minutes later, the plane lands in Southampton.": the jet touching down, fire engines waiting
  shot(50.15, 53.4, 'field', 'apron', (tv, u) => { const z = lerp(-420, 10, u); const h = Math.max(0, 1 - u * 1.5) * 26; PF.visible = true; PF.position.set(0, -NOSE.GEAR_Y + h, z); PF.rotation.set(0.05, Math.PI, 0); PF.userData.setBlown(true); K.p = PF.position.clone(); AFD.userData.beacons.forEach((b) => (b.visible = Math.floor(tv * 4) % 2 === 0)); },
    () => ({ pos: K.p.clone().add(V(30, 3, 34)), look: K.p.clone().add(V(0, 2, 0)), lens: 28, focus: K.p, fstop: 8 }), { zm: { preset: 'pullReveal' } });
  // "And Tim Lancaster... is alive.": the hospital: he opens his eyes, daylight
  const bed = (tv, s = {}) => { const hips = V(0, 0.74, 0.0); lanH.root.visible = true; lanH.root.rotation.set(-Math.PI / 2 + 0.38, 0, 0); lanH.root.updateMatrixWorld(true); lanH.root.position.copy(hips).sub(V(0, 0.84, 0).applyEuler(lanH.root.rotation)); lanH.root.updateMatrixWorld(true); lanH.set({ blink: blinkAt(tv, 2), armR: 0, elbowR: 0.15, armL: 0, elbowL: 0.1, ...s }); hosp.userData.blanket.position.y = 0.86; K.lf = face(lanH); };
  shot(53.4, 55.95, 'hosp', 'hosp', (tv, u) => { bed(tv, { eyeOpen: lerp(0.15, 1, ease(clamp01(u * 2))), ...CALM, lookX: 0.2 }); stand(doc, 0.95, -0.35, -Math.PI / 2 - 0.3, tv, 4, { ...SMILE, lookY: -0.3 }); },
    () => { const f = K.lf; return { pos: f.clone().add(V(0.6, 0.55, 0.45)), look: f, lens: 26, focus: f, fstop: 2.6 }; }, { zm: { preset: 'pushFace', dolly: 0 } });
  // "Frostbite. Broken bones.": the bandaged arm, the plaster, the get-well cards
  shot(55.95, 57.5, 'hosp', 'hosp', (tv) => { bed(tv, { ...CALM, lookX: 0.3 }); K.h = lanH.point('handR'); },
    () => { const f = K.lf; return { pos: f.clone().add(V(0.4, 0.4, 0.95)), look: f.clone().add(V(0, -0.15, 0.3)), lens: 24, focus: f, fstop: 2.4 }; }, { zm: { preset: 'drift' } });
  // "But alive.": Ogden (his own arm bandaged) at the bedside, his hand on the captain's hand; both smile
  shot(57.5, 58.85, 'hosp', 'hosp', (tv) => { bed(tv, { ...SMILE, lookX: 0.45, lookY: 0.15 }); ['R', 'L'].forEach((k) => { const h = lanH.point('hand' + k); lanH.reach(k, V(h.x, 0.935, h.z + 0.12), { quiet: true }); }); /* QA: hands rest on the blanket (they poked through it) */ seatAt(ogdS, HS.CHAIR.x - 0.05, 0, HS.CHAIR.z - 0.15, -Math.PI / 2, 0.5, tv, 5, { ...SMILE, lookX: 0.1, hunch: 0.3 }); ogdS.set({ handR: 'open' }); ogdS.reach('R', lanH.point('handR').add(V(0.03, 0.05, 0))); K.of = face(ogdS); },
    () => { const f = K.of, l = K.lf; return { pos: lv(f, l, 0.5).add(V(-1.15, 0.55, 0.55)), look: lv(f, l, 0.5).add(V(0, -0.1, 0)), lens: 22, focus: f, fstop: 3 }; }, { zm: { preset: 'pullReveal', dolly: 0, crane: 0 } });
  // "Five months later, he was flying again.": outside in the sun, the jet above the clouds, banking
  shot(58.85, 62.15, 'air', 'sky', (tv, u) => { plane(0.05, 0, lerp(-0.12, 0.08, u)); exterior(true); PU.setBlown(false); },
    () => ({ pos: PW(V(-30, 6, -42)), look: PW(V(0, 0, -8)), lens: 30, focus: PL.position, fstop: 8 }), { zm: { preset: 'orbitHero', orbit: 16 } });

  // ===== THE TWIST: the hangar, the night before
  const hangarCast = (tv) => { const D = HG.DECK_Y; place(mech, HG.PLANE.x - 1.25, D, HG.PLANE.z - 18.4, Math.PI / 2); mech.set({ hunch: 0.25, ...CALM, brow: 0.15, lookY: -0.05, blink: blinkAt(tv, 8), handR: 'grip', handL: 'open' });
    const c = PH.localToWorld(V(-0.74, 0.8, noseZ(-0.74, 0.8) - 0.02)); mech.reach('R', c); mech.reach('L', PH.localToWorld(V(-0.62, 1.1, noseZ(-0.62, 1.1) - 0.02))); K.mf = face(mech); K.c = c; };
  shot(62.15, 63.25, 'hangar', 'hangar', hangarCast,
    () => ({ pos: V(-14, 9, -32), look: V(-1, 3.5, -18), lens: 24, focus: V(-1, 4, -18), fstop: 6 }), { zm: { preset: 'craneUp', dolly: 0, crane: 0.2 } });
  // "The window had been put in the day before.": the mechanic on the platform fitting the new pane
  shot(63.25, 65.7, 'hangar', 'hangar', hangarCast,
    () => { const f = K.mf; return { pos: f.clone().add(V(0.45, 0.25, -1.0)), look: lv(f, K.c, 0.45), lens: 20, focus: f, fstop: 2.8 }; }, { zm: { preset: 'pushFace' } });
  // "And almost every bolt holding it": close on his fingers and the screwdriver at the corner bolt, the tray
  shot(65.7, 67.4, 'hangar', 'hangar', hangarCast,
    () => { const c = HU.tray.getWorldPosition(new THREE.Vector3()); return { pos: c.clone().add(V(0.32, 0.36, -0.3)), look: c, lens: 26, focus: c, fstop: 2.2 }; }, { zm: { preset: 'drift', push: -0.08 } });
  // "was just a tiny bit too thin.": macro: the two bolts side by side
  shot(67.4, 70.3, 'macro', 'macro', () => { },
    () => ({ pos: V(0.0, 0.14, 0.012), look: V(0.0, 0.0, 0.0), lens: 34, focus: V(0, 0.003, 0), fstop: 4 }), { zm: { preset: 'pushFace', dolly: 0 } });
  // "Would you fly again?": the captain back at the controls in the sun, turning to us
  shot(70.3, 72.1, 'air', 'cock', laterCast,
    () => { const f = K.lf; return { pos: f.clone().add(V(0.42, 0.0, -0.62)), look: f, lens: 24, focus: f, fstop: 2.4 }; }, { zm: { preset: 'drift', push: -0.06 } });
  // "Tell me below.": the jet flying away over the clouds
  shot(72.1, 73.6, 'air', 'sky', (tv, u) => { plane(0.03, 0); exterior(true); PU.setBlown(false); },
    () => ({ pos: PW(V(12, 5, 40)), look: PW(V(0, 0, 0)), lens: 30, focus: PL.position, fstop: 8 }), { zm: { preset: 'pullReveal' } });
  // "Because this is the true story of...": back inside the open cockpit, blending into the hook framing (loop)
  const ENDK0 = 73.6;
  shot(73.6, 76.0, 'air', 'cockWind', (tv) => hookCast(tv),
    (tv) => { const h = hookCam(), w = ease(clamp01((tv - ENDK0) / 1.6)); const a = { pos: V(0.4, 1.25, -16.1), look: V(-0.3, 0.7, -17.6) }; return { pos: lv(a.pos, h.pos, w), look: lv(a.look, h.look, w), lens: lerp(16, 18, w), focus: K.ogf, fstop: 2.8, shake: 0.004 }; }, { zm: 'still' });

  const CUTS = S.slice(1).map((s) => s.s + O);
  const tmp = new THREE.Vector3();
  function noise(t, f, seed) { return Math.sin(t * f * 6.283 + seed) * 0.6 + Math.sin(t * f * 2.71 * 6.283 + seed * 1.7) * 0.4; }
  function put(parent, obj, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) { obj.position.set(x, y, z); obj.rotation.set(rx, ry, rz); obj.scale.set(sx, sy, sz); parent.add(obj); return obj; }

  function applyLight(name) {
    const Lt = LIGHTS[name];
    LIGHT_U.uKey.value.set(...Lt.key).normalize();
    LIGHT_U.uKeyColor.value.setRGB(...Lt.keyC); LIGHT_U.uShadeColor.value.setRGB(...Lt.shade); LIGHT_U.uRimColor.value.setRGB(...Lt.rim);
    SCENE_U.uFogColor.value.set(Lt.fog); SCENE_U.uFogDensity.value = Lt.dens; SCENE_U.uGlobalTint.value.setRGB(...Lt.tint);
    sky.visible = !!Lt.sky;
    if (Lt.sky) { const u = sky.userData.u; u.uLow.value.set(Lt.sky[0]); u.uMid.value.set(Lt.sky[1]); u.uTop.value.set(Lt.sky[2]); u.uSun.value.set(...(Lt.sun || [0.3, 0.25, -1])).normalize(); u.uSunAmt.value = 1; }
    renderer.setClearColor(new THREE.Color(Lt.clear || Lt.fog));
  }

  function renderAt(t) {
    const tv = t - O;
    globalThis.__renderT = t.toFixed(2);
    const si = Math.max(0, S.findIndex((s) => tv >= s.s && tv < s.e));
    const sh = S[si];
    const u = clamp01((tv - Math.max(sh.s, -O)) / (sh.e - Math.max(sh.s, -O)));
    Object.values(SETS).forEach((g) => { g.visible = false; }); SETS[sh.set].visible = true;
    Object.values(PEOPLE).forEach((p) => { p.root.visible = false; p.root.position.set(0, 0, 0); p.root.rotation.set(0, 0, 0); p.touches = []; p.set({ ...DEF }); });
    PU.setBlown(false); CU.setBlown(false); PU.burst(0); CU.door.rotation.y = 0; CU.papers.visible = false; CU.warn.forEach((w) => (w.visible = false));
    exterior(true); PF.userData.setBlown(false); PF.rotation.set(0, 0, 0); AFD.userData.beacons.forEach((b) => (b.visible = false));
    skySet.deck.forEach((c, i) => { c.position.x += 0; });
    applyLight(typeof sh.light === 'function' ? sh.light(tv) : sh.light);
    // the clouds stream past in the air (the plane flies at the origin): move the deck and the ground under it
    skySet.group.position.z = ((tv * 60) % 600) - 300; below.position.z = ((tv * 30) % 400) - 200;
    sh.cast(tv, u);

    let c = sh.cam(tv, u);
    if (globalThis.__dbgCam) { const d = globalThis.__dbgCam; c = { pos: V(...d.pos), look: V(...d.look), lens: d.lens || 24, focus: V(...d.look), fstop: 16 }; }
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
    CUTS.forEach((ct, i) => { const k = Math.exp(-(((t - ct) / 0.05) ** 2)); dir.x += k * (i % 2 ? 0.05 : -0.05); });
    const f = post.fin.uniforms;
    f.uZoom.value = c.zoomBlur || 0; f.uDir.value.copy(dir);
    f.uFlashWhite.value = 0; f.uFade.value = 0; f.uFlash.value = 0; f.uSeed.value = (t * 91.7) % 100;
    SCENE_U.uFlash.value = 0;
    // the bang: one short white flash on the burst
    if (Math.abs(tv - BANG) < 0.12) f.uFlashWhite.value = 0.35 * (1 - Math.abs(tv - BANG) / 0.12);
    drawText(t);
    post.render(scene, camera);
  }
  return { renderAt, DURATION, W, H, shots: S.map((s) => [s.s + O, s.e + O]), dbg: { camera, scene, PEOPLE } };
}
