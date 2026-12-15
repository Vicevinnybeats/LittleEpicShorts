// Day 25 (~82 s): "He went out fishing for one day... and drifted across the Pacific for 438 days. And he lived."
// Jose Salvador Alvarenga, a fisherman from El Salvador working on the coast of Mexico: November 2012 a quick shark-fishing
// trip (about 30 hours) in a small open boat; a storm, huge waves, the motor dies; the wind pushes the boat out to sea; no
// land, no ships; fish, turtles, seabirds, rain; he talks to himself, thinks of his family; day 100, 300, 400; one morning
// trees, a tiny island; he swims ashore; two islanders find him; he draws pictures; the Marshall Islands, about 10,000 km;
// doubted at first. Twist: scientists checked the winds and currents: a boat drifting from Mexico would end up right there.
// Rules: no flags / logos / boat names, nobody else adrift shown, the turtle is held and let go, the bird only lands and is
// reached for, no gore; stylised likeness (beard grows with the days), hands touch, dense sets.
// Frame: luck_b.js. Sets: sets_ep25.js + sets_ep19.js (open sea, fish, seabird). Shot times are VOICE times; scene = voice + O.
import * as THREE from 'three';
import { tmesh, G } from './toon.js';
import { put, seaY, floatBoat, oceanHoles, makeGulls } from './sets_ep3.js';
import { makeExtra } from './sets_ep2.js';
import { makeRain, makeStormClouds } from './sets_ep4.js';
import { luckInit, V, ease, lerp, lv, clamp01, TENSE, CALM, JOY, SHOCK } from './luck_b.js';
import { makeOpenSea, makeFish, makeSeabird } from './sets_ep19.js';
import { makePanga, PG, makeTurtle, makeFishingBeach, CS, makeIslet, IS, makeFarIslet, makeLab25, LB, MAP } from './sets_ep25.js';

export const DURATION = 82.5;
const L = (o) => ({ tint: [1, 1, 1], sea: 'day', amp: 0.3, ...o });
const LIGHTS = {
  dawn: L({ key: [-0.6, 0.35, -0.6], keyC: [1, 0.84, 0.66], shade: [0.5, 0.48, 0.64], rim: [1, 0.78, 0.55], fog: '#e0c0a0', dens: 0.0018, sky: ['#f8d0a0', '#e8b0a0', '#7a8ab0'], sun: [-0.5, 0.1, -0.85], sea: 'dawn', amp: 0.15 }),
  day: L({ key: [0.4, 0.8, 0.3], keyC: [1, 0.97, 0.9], shade: [0.55, 0.64, 0.78], rim: [1, 0.95, 0.85], fog: '#d8e2e8', dens: 0.0012, sky: ['#eef2f2', '#a8cce4', '#4a86bc'], sun: [0.4, 0.5, -0.7] }),
  noon: L({ key: [0.1, 1, 0.15], keyC: [1, 0.95, 0.8], shade: [0.6, 0.6, 0.66], rim: [1, 0.92, 0.75], fog: '#e8e4d4', dens: 0.0012, sky: ['#f4eedc', '#b8d4e4', '#5a92c4'], sun: [0.1, 0.9, -0.3], tint: [1.04, 1.0, 0.94], amp: 0.2 }),
  grey: L({ key: [0.3, 0.9, 0.3], keyC: [0.9, 0.92, 0.94], shade: [0.5, 0.55, 0.64], rim: [0.95, 0.95, 1], fog: '#b8c0c8', dens: 0.0018, sky: ['#c8ced4', '#9aa6b2', '#6a7686'], sun: [0.3, -0.2, -1], amp: 0.6 }),
  rain: L({ key: [0.3, 0.9, 0.3], keyC: [0.8, 0.84, 0.9], shade: [0.42, 0.48, 0.58], rim: [0.85, 0.9, 1], fog: '#8a949e', dens: 0.006, sky: ['#9aa2ac', '#7a848e', '#5a646e'], sun: [0.3, -0.2, -1], sea: 'night', amp: 0.4 }),
  storm: L({ key: [0.3, 1, 0.2], keyC: [0.62, 0.68, 0.78], shade: [0.22, 0.26, 0.34], rim: [0.75, 0.85, 1], fog: '#3a424c', dens: 0.006, sky: ['#4a525e', '#343a46', '#1e2228'], sun: [0.3, -0.3, -1], sea: 'night', amp: 1.4 }),
  golden: L({ key: [-0.6, 0.4, 0.55], keyC: [1, 0.86, 0.66], shade: [0.52, 0.5, 0.66], rim: [1, 0.78, 0.55], fog: '#d8b896', dens: 0.0016, sky: ['#f6c89e', '#e2aaa0', '#6a7aa6'], sun: [-0.6, 0.12, -0.6], sea: 'dawn' }),
  dusk: L({ key: [-0.6, 0.3, 0.5], keyC: [1, 0.78, 0.62], shade: [0.4, 0.38, 0.55], rim: [1, 0.7, 0.5], fog: '#a890a0', dens: 0.002, sky: ['#f0b890', '#a888a8', '#3a4a7a'], sun: [-0.6, 0.06, -0.6], sea: 'dawn' }),
  night: L({ key: [0.4, 0.6, 0.5], keyC: [0.7, 0.78, 0.95], shade: [0.3, 0.36, 0.52], rim: [0.75, 0.85, 1], fog: '#2a3448', dens: 0.003, sky: ['#3a4a66', '#243048', '#0e1626'], sun: [0.4, 0.3, -0.7], sea: 'night', amp: 0.25 }),
  morning: L({ key: [-0.5, 0.55, 0.6], keyC: [1, 0.93, 0.8], shade: [0.5, 0.56, 0.66], rim: [1, 0.88, 0.7], fog: '#d8dcd0', dens: 0.0014, sky: ['#f4e8d8', '#a8cce4', '#4a86bc'], sun: [-0.5, 0.25, -0.7], sea: 'aegean', amp: 0.2 }),
  memory: L({ key: [-0.6, 0.45, 0.55], keyC: [1, 0.86, 0.68], shade: [0.6, 0.56, 0.66], rim: [1, 0.82, 0.6], fog: '#f0d4b0', dens: 0.004, sky: ['#fae0b8', '#f0c4a8', '#b8a8c8'], sun: [-0.6, 0.2, -0.6], sea: 'dawn', tint: [1.06, 1.0, 0.92], amp: 0.1 }),
  lab: L({ key: [0.2, 1, 0.4], keyC: [1, 0.98, 0.94], shade: [0.62, 0.64, 0.7], rim: [0.95, 0.97, 1], fog: '#d8dcdc', dens: 0.002, sky: ['#e8eaea', '#d0d8dc', '#b8c4cc'], sun: [0.3, 0.8, 0.4] }),
};

export async function init(canvasEl, words) {
  const ctx = await luckInit(canvasEl, words, { DURATION });
  const { scene, K, place, face, fwdOf, rightOf, front, rel, walkTo, stand, kneel, seatAt, blinkAt } = ctx;

  // ---------- sets ----------
  const SETS = { sea: makeOpenSea(), coast: makeFishingBeach(), island: makeIslet(), lab: makeLab25() };
  Object.values(SETS).forEach((g) => scene.add(g));
  const OCEANS = [SETS.sea.userData.ocean, SETS.coast.userData.ocean, SETS.island.userData.ocean];
  const ocean = SETS.sea.userData.ocean;
  const LU = SETS.lab.userData;
  // ---------- props ----------
  const boat = makePanga(); scene.add(boat); const BU = boat.userData;
  const turtle = makeTurtle(); scene.add(turtle);
  const fish = makeFish('#9ab8c0'); scene.add(fish);
  const bird = makeSeabird(); scene.add(bird);
  const islet = makeFarIslet(); scene.add(islet);
  const storm = makeStormClouds(251, 26, 420, 90); scene.add(storm);
  const rain = makeRain(2200, [30, 22, 30], 25); scene.add(rain);
  const gulls = makeGulls(6, 25); scene.add(gulls);
  // a stick for drawing in the sand, the lines he draws (a boat, waves, the sun, an arrow), a pointer, notebooks, a camera
  const stick = new THREE.Group(); put(stick, tmesh(G.cyl(0.012, 0.016, 0.9, 6), '#8a6a44', { outline: 0.2 }), 0, -0.45, 0); scene.add(stick);
  const drawG = new THREE.BufferGeometry(); const drawing = new THREE.LineSegments(drawG, new THREE.LineBasicMaterial({ color: '#7a6a4a' })); drawing.frustumCulled = false; scene.add(drawing);
  const SK = []; { const seg = (a, b) => SK.push([a, b]); const pts = [[-0.5, 0.0], [-0.35, -0.18], [0.35, -0.18], [0.5, 0.0], [-0.5, 0.0]]; for (let i = 0; i < 4; i++) seg(pts[i], pts[i + 1]); for (let i = 0; i < 6; i++) seg([-0.7 + i * 0.25, -0.3 + 0.04 * (i % 2)], [-0.575 + i * 0.25, -0.3 - 0.04 * (i % 2)]); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; seg([0.55 + Math.cos(a) * 0.1, 0.4 + Math.sin(a) * 0.1], [0.55 + Math.cos(a) * 0.17, 0.4 + Math.sin(a) * 0.17]); } seg([0.3, 0.2], [-0.4, 0.2]); seg([-0.4, 0.2], [-0.3, 0.27]); seg([-0.4, 0.2], [-0.3, 0.13]); }
  const setDrawing = (c, ry, k) => { const n = Math.floor(SK.length * clamp01(k)); const a = []; const cs = Math.cos(ry), sn = Math.sin(ry); const P = ([x, z]) => V(c.x + x * cs + z * sn, c.y + 0.012, c.z - x * sn + z * cs); for (let i = 0; i < n; i++) { const p = P(SK[i][0]), q = P(SK[i][1]); a.push(p.x, p.y, p.z, q.x, q.y, q.z); } drawG.setAttribute('position', new THREE.Float32BufferAttribute(a.length ? a : [0, -99, 0, 0, -99, 0], 3)); drawing.visible = true; };
  const pointer = new THREE.Group(); put(pointer, tmesh(G.cyl(0.006, 0.01, 1.0, 6), '#3a3e44', { outline: 0.15 }), 0, 0.5, 0); scene.add(pointer);
  const pointAt = (from, to) => { pointer.visible = true; pointer.position.copy(from); pointer.quaternion.setFromUnitVectors(V(0, 1, 0), to.clone().sub(from).normalize()); pointer.scale.set(1, from.distanceTo(to), 1); };
  const pads = [0, 1].map(() => { const g = new THREE.Group(); put(g, tmesh(G.box(0.12, 0.17, 0.012), '#f4f0e6', { outline: 0.2 }), 0, 0, 0); scene.add(g); return g; });
  const camBox = new THREE.Group(); put(camBox, tmesh(G.box(0.16, 0.1, 0.08), '#2a2e34', { outline: 0.3 }), 0, 0, 0); put(camBox, tmesh(G.cyl(0.035, 0.035, 0.08, 12), '#1a1c20', { outline: 0.2 }), 0, 0, 0.07, Math.PI / 2, 0, 0); scene.add(camBox);
  // fishermen on the beach (simple extras) and two people at the house in the memory shot
  const beachX = []; for (let i = 0; i < 6; i++) { const e = makeExtra(2500 + i, { coat: ['#c8503a', '#e8e2d2', '#4a8ac8', '#6a8a5a'][i % 4], hair: '#1a1416', trousers: ['#3a4a5a', '#5a4a3a'][i % 2], hat: i % 2 ? '#d8c08a' : null }); scene.add(e); beachX.push(e); }
  const chair = new THREE.Group(); put(chair, tmesh(G.box(0.48, 0.05, 0.46), '#8a6a44', { outline: 0.3 }), 0, 0.44, 0); for (const [x, z] of [[-0.2, -0.19], [0.2, -0.19], [-0.2, 0.19], [0.2, 0.19]]) put(chair, tmesh(G.box(0.04, 0.44, 0.04), '#6a4a2e', { outline: 0.2 }), x, 0.22, z); put(chair, tmesh(G.box(0.48, 0.5, 0.04), '#8a6a44', { outline: 0.3 }), 0, 0.7, -0.22); scene.add(chair);
  const PROPS = [chair, boat, turtle, fish, bird, islet, storm, rain, gulls, stick, drawing, pointer, ...pads, camBox, ...beachX];

  // ---------- people ----------
  const tan = { skin: '#b07850', skinD: '#8e5e3c' };
  const aD = { ...tan, shirt: '#c8503a', trousers: '#3a4a5a', shoes: '#c89a70', hair: '#1a1416', jacket: null, briefcase: false, watch: false, moustache: true, age: 0.1 };
  const alv = ctx.person('alv', 'tsutomu', aD); boat.add(alv.root); // in the boat, the first days
  const alvB = ctx.person('alvB', 'tsutomu', { ...aD, shirt: '#b8806a', trousers: '#4a5260' }); boat.add(alvB.root); // months adrift: short beard
  const alvC = ctx.person('alvC', 'tsutomu', { ...aD, shirt: '#a89482', trousers: '#4e555e', age: 0.2 }); boat.add(alvC.root); // more than a year: long beard
  const alvW = ctx.person('alvW', 'tsutomu', aD); // on the beach in Mexico
  const alvS = ctx.person('alvS', 'tsutomu', { ...aD, shirt: '#a89482', trousers: '#4e555e', age: 0.2 }); // swimming, on the islet, later
  const beard = (p, k) => { put(p.head, tmesh(G.sphere(1, 16, 12), '#1a1416', { outline: 0.3 }), 0, -0.1 - 0.03 * k, 0.07, 0, 0, 0, 0.1 + 0.02 * k, 0.06 + 0.05 * k, 0.085 + 0.01 * k); };
  beard(alvB, 0.3); beard(alvC, 1); beard(alvS, 1);
  const isl = { skin: '#8a5a3a', skinD: '#6a4228' };
  const i1 = ctx.person('i1', 'crew', { ...isl, shirt: '#4a8ac8', trousers: '#3a3a3a', jacket: null, hair: '#141018', shoes: '#3a2a20' });
  const i2 = ctx.person('i2', 'villagerW', { ...isl, shirt: '#e8743b', trousers: '#4a3a52', jacket: null, hair: '#141018' });
  const sci1 = ctx.person('sci1', 'doctor', {});
  const sci2 = ctx.person('sci2', 'laura2', { jacket: '#f2f0ea' });
  const rep1 = ctx.person('rep1', 'reporter2', { fedora: null });
  const rep2 = ctx.person('rep2', 'clerk', { glasses: false });
  const mom = ctx.person('mom', 'mumW', { ...tan, jacket: null, shirt: '#e8a0a0', hair: '#1a1416' });
  const girl = ctx.person('girl', 'laura1', { ...tan, kid: true, hair: '#1a1416', shirt: '#f2c84a' });

  // ---------- helpers ----------
  const cam = (target, off, lens = 26, fstop = 3, lookOff = null) => ({ pos: target.clone().add(off), look: lookOff ? target.clone().add(lookOff) : target.clone(), lens, focus: target, fstop });
  const camP = (p, d, side = 0, up = 0, lens = 26, fstop = 2.8, lookUp = 0) => { const f = face(p); return { pos: front(p, d, side, up), look: f.clone().add(V(0, lookUp, 0)), lens, focus: f, fstop }; };
  let AMP = 0.3;
  const B = (x, y, z) => boat.localToWorld(V(x, y, z));
  // the boat rides the swell at (x, z), always bow toward -z (the people in it are parented to it: local coordinates)
  const boatAt = (tv, x = 0, z = 0, k = {}) => { boat.visible = true; floatBoat(boat, x, z, 0, tv, AMP); if (k.tilt) boat.rotation.z += k.tilt; boat.updateMatrixWorld(true); BU.spin(tv, !!k.motor); BU.water.visible = !!k.water; };
  const flat = (fn) => { const g = ctx.GROUND; ctx.GROUND = () => 0; fn(); ctx.GROUND = g; };
  const atMotor = (p, tv, s = {}) => flat(() => { seatAt(p, -0.12, PG.STERN.z + 0.1, Math.PI / 2, B(0, PG.STERN.y, PG.STERN.z).y, tv, 2, { ...CALM, ...s }); p.set({ handR: 'grip' }); p.reach('R', B(PG.TILLER.x, PG.TILLER.y, PG.TILLER.z)); p.set({ handL: 'flat' }); p.reach('L', B(0.05, PG.STERN.y + 0.02, PG.STERN.z - 0.3)); K.face = face(p); });
  const onBox = (p, tv, ry, s = {}) => flat(() => { seatAt(p, PG.BOX.x, PG.BOX.z, ry, B(0, PG.BOX.y, PG.BOX.z).y, tv, 2, { ...CALM, ...s }); K.face = face(p); });
  const kneelB = (p, tv, x, z, ry, s = {}) => flat(() => { kneel(p, x, z, ry, tv, 2, { ...CALM, ...s }, PG.FLOOR); p.root.updateMatrixWorld(true); K.face = face(p); });
  const standB = (p, tv, x, z, ry, s = {}) => flat(() => { stand(p, x, z, ry, tv, 2, { ...CALM, ...s }, PG.FLOOR); p.root.updateMatrixWorld(true); K.face = face(p); });
  const lieB = (p, tv, s = {}) => flat(() => { place(p, 0.05, PG.FLOOR + 0.12, 2.3, 0); p.root.rotation.set(-1.4, 0, 0); p.set({ blink: blinkAt(tv, 2), ...CALM, armR: 0.3, armL: 0.3, ...s }); p.root.updateMatrixWorld(true); K.face = face(p); });
  const swim = (p, x, z, ry, tv, s = {}) => { place(p, x, 0, z, ry); p.root.position.y = seaY(x, z, tv, AMP) - 0.12; p.root.rotation.set(1.3, ry, 0.12 * Math.sin(tv * 3)); p.set({ blink: blinkAt(tv, 1), ...TENSE, lookY: 0.9, ...s }); p.root.updateMatrixWorld(true);
    const h = p.point('head'), f = fwdOf(p); p.set({ handR: 'open', handL: 'open' }); p.reach('R', h.clone().addScaledVector(f, 0.35 + 0.15 * Math.sin(tv * 4)).addScaledVector(rightOf(p), 0.22).add(V(0, -0.1, 0)), { fixed: true }); p.reach('L', h.clone().addScaledVector(f, 0.35 - 0.15 * Math.sin(tv * 4)).addScaledVector(rightOf(p), -0.22).add(V(0, -0.1, 0)), { fixed: true }); K.face = face(p); };
  const extrasAt = (list) => list.forEach(([i, x, z, ry]) => { const e = beachX[i]; e.visible = true; e.position.set(x, CS.h(x, z), z); e.rotation.set(0, ry, 0); });

  // ---------- shots ----------
  const { shot } = ctx;
  // ===== HOOK "He went out fishing for one day...": dawn, the boat leaving the beach, him at the motor
  const leave = (tv, u, z0 = -6, sp = 3) => { AMP = 0.12; boatAt(tv, 2, z0 - u * sp, { motor: true }); atMotor(alv, tv, { ...JOY, lookY: 0.05 }); extrasAt([[0, -3, 3, Math.PI + 0.3], [1, 6, 4, Math.PI - 0.2]]); };
  shot(-1, 2.3, 'coast', 'dawn', (tv, u) => leave(tv, u), () => camP(alv, 1.6, -0.4, 0.1, 28, 3), { zm: { preset: 'pushFace' } });
  // "and drifted across the Pacific": very high, the little boat alone on endless water
  shot(2.3, 3.96, 'sea', 'day', (tv) => { boatAt(tv, 0, 0); onBox(alvB, tv, -0.6, { ...TENSE, lookY: -0.2 }); K.b = boat.position.clone(); },
    () => cam(K.b, V(-16, 20, 26), 24, 12), { zm: { preset: 'pullReveal', dolly: -0.2 } });
  // "for four hundred and thirty-eight days.": top-down, he lies in the boat, long beard, eyes open
  shot(3.96, 6.75, 'sea', 'noon', (tv) => { boatAt(tv, 0, 0); lieB(alvC, tv, { ...TENSE, eyeOpen: 0.6, lookY: 0.4 }); },
    () => ({ pos: K.face.clone().add(V(0.15, 3.0, 0.3)), look: K.face, lens: 24, focus: K.face, fstop: 4 }), { zm: { preset: 'topDownSpin' } });
  // "And he lived.": low on the islet beach, he stands against the trees and the sky
  shot(6.75, 8.32, 'island', 'morning', (tv) => { stand(alvS, 1, 4, Math.PI + 0.3, tv, 2, { ...CALM, lookY: 0.15, eyeOpen: 0.9 }); K.face = face(alvS); },
    () => cam(K.face, V(-1.2, -1.4, -2.2), 22, 4, V(0, -0.2, 0)), { zm: { preset: 'groundLookUp' } });
  // ===== CONTEXT "November 2012.": the fishing beach at dawn, boats on the sand, men carrying gear
  const beachLife = (tv) => { extrasAt([[0, -12, 9, 0.4], [1, -6, 12, -0.6], [2, 3, 10, Math.PI], [3, 9, 13, 2.2], [4, 15, 9, 0.9], [5, -18, 14, -2]]); gulls.visible = true; gulls.position.set(0, 18, -10); if (gulls.userData.update) gulls.userData.update(tv); };
  shot(8.32, 9.7, 'coast', 'dawn', (tv) => { beachLife(tv); stand(alvW, -1, 7, Math.PI, tv, 2, CALM); }, () => cam(V(0, 2, 10), V(10, 3, -14), 24, 8), { zm: { preset: 'craneUp', dist: 14 } });
  // "The coast of Mexico.": high and wide: beach, huts, green hills, the Pacific
  shot(9.7, 11.27, 'coast', 'dawn', (tv) => { beachLife(tv); }, () => cam(V(0, 0, 20), V(-70, 60, -90), 24, 12, V(0, 0, 30)), { zm: { preset: 'pullReveal', dolly: -0.15 } });
  // "Jose Salvador Alvarenga": by his boat on the sand, coiling line, he looks up and smiles
  const byBoat = (p, tv, s = {}) => { stand(p, 0.6, 7.4, Math.PI - 0.3, tv, 2, { ...JOY, ...s }); p.set({ handR: 'grip', handL: 'grip' }); const r = rel(p, 0.3, 0, -0.1); p.reach('R', r.clone().addScaledVector(rightOf(p), 0.1), { fixed: true }); p.reach('L', r.clone().addScaledVector(rightOf(p), -0.12), { fixed: true }); K.face = face(p); };
  shot(11.27, 12.87, 'coast', 'dawn', (tv) => { beachLife(tv); byBoat(alvW, tv, { mouthOpen: 0.25, lookY: 0.05 }); }, () => camP(alvW, 1.3, -0.35, 0.05, 30, 2.6), { zm: { preset: 'pushFace' } });
  // "is a fisherman from El Salvador.": he and another fisherman carry a fish box to the water
  shot(12.87, 15.14, 'coast', 'dawn', (tv, u) => { beachLife(tv); beachX[2].visible = false; walkTo(alvW, V(-0.4, 0, 6.5), V(-0.2, 0, 4.2), u, 2, { ...JOY, lookX: 0.3 }); K.f = face(alvW); },
    () => cam(K.f, V(2.4, 0.2, -1.8), 24, 4, V(-0.4, -0.1, 0)), { zm: { preset: 'slideFaces' } });
  // "He heads out in a small open boat": from the beach, the boat motoring out, the camera pulls back up the sand
  shot(15.14, 16.92, 'coast', 'dawn', (tv, u) => { beachLife(tv); leave(tv, u, -10, 8); K.b = boat.position.clone(); }, () => cam(K.b, V(-3, 2.6, 9), 24, 8, V(0, 0.4, 0)), { zm: { preset: 'pullReveal', dolly: -0.2 } });
  // "for a quick shark-fishing trip.": at sea, he pays out the long line with its orange floats
  const fishing = (p, tv, s = {}) => flat(() => { seatAt(p, -0.05, PG.BENCH[1].z, Math.PI / 2, B(0, PG.BENCH[1].y, PG.BENCH[1].z).y, tv, 2, { ...CALM, lookY: -0.35, knee: 2.0, ...s }); /* QA: inboard + feet tucked under the thwart (at x 0.2 with straight shins his feet poked out under the hull) */ const a = B(0.82, PG.GUN + 0.12, PG.BENCH[1].z); p.set({ handR: 'grip', handL: 'grip' }); p.reach('R', a.clone().add(V(0, 0, 0.08))); p.reach('L', a.clone().add(V(-0.12, -0.08, -0.1))); K.a = a; K.face = face(p); });
  shot(16.92, 18.82, 'sea', 'day', (tv) => { boatAt(tv, 0, 0); fishing(alv, tv, { ...JOY, lookX: 0.2 }); }, () => cam(lv(K.face, K.a, 0.5), V(1.6, 0.7, 2.2), 24, 4), { zm: { preset: 'drift' } });
  // "About thirty hours.": the low sun, the boat small on the gold water
  shot(18.82, 20.12, 'sea', 'golden', (tv) => { boatAt(tv, 0, 0); atMotor(alv, tv, { lookY: 0.05 }); K.b = B(0, 1, 0); }, () => cam(K.b, V(-4, 1.6, -7), 24, 8, V(0, 0.4, 0)), { zm: { preset: 'craneUp', dist: 12 } });
  // ===== "Then a storm hits.": black clouds, rain, a flash; he grips the tiller
  const stormy = (tv, p, s = {}) => { boatAt(tv, 0, 0, { tilt: 0.12 * Math.sin(tv * 1.7), motor: s.motor }); atMotor(p, tv, { ...SHOCK, shock: 0.3, ...s }); storm.visible = true; rain.userData.update(tv, K.face, 1); };
  shot(20.12, 21.96, 'sea', 'storm', (tv) => { stormy(tv, alv, { motor: true }); K.fl = Math.min(1, Math.max(0, 1.25 - Math.abs(tv - 20.9) / 0.16));  /* flat-topped lightning: a sharp triangle peak read as a one-frame flicker spike */ }, () => ({ ...camP(alv, 1.3, 0.35, 0.05, 28, 2.6), flashWhite: K.fl * 0.4 }), { zm: { preset: 'crashFace', push: 0.3 } });
  // "Huge waves.": low and wide, the boat climbing a big swell
  shot(21.96, 23.06, 'sea', 'storm', (tv) => { stormy(tv, alv, { motor: true }); K.b = boat.position.clone(); }, () => ({ ...cam(K.b, V(7, 0.6, -6), 22, 6, V(0, 1.2, 0)), shake: 0.003 }), { zm: { preset: 'drift' } });
  // "And the motor dies.": close on the motor, the propeller stops; he pulls at the cord
  shot(23.06, 24.2, 'sea', 'storm', (tv) => { stormy(tv, alv, { motor: false, lookY: -0.3, lookX: 0.4 }); K.m = BU.motor.localToWorld(V(0, 0.2, 0)); }, () => cam(K.m, V(1.4, 0.5, 1.2), 26, 3, V(-0.2, 0, -0.4)), { zm: { preset: 'whipTo' } });
  // "The wind pushes the boat out to sea.": high, grey, the boat sliding away on the rough water
  shot(24.2, 26.91, 'sea', 'grey', (tv, u) => { boatAt(tv, 0, -u * 5); onBox(alv, tv, -0.4, { ...TENSE, lookY: 0.05 }); K.b = boat.position.clone(); }, () => cam(K.b, V(10, 12, 18), 24, 10), { zm: { preset: 'pullReveal', dolly: -0.2 } });
  // "Further... and further.": higher still, the boat a speck
  shot(26.91, 28.29, 'sea', 'grey', (tv) => { boatAt(tv, 0, 0); onBox(alv, tv, -0.4, TENSE); K.b = boat.position.clone(); }, () => cam(K.b, V(-30, 20, 40), 24, 12), { zm: { preset: 'craneUp', dist: 40 } });
  // "No land.": he stands, turns, looks around (the faces slide)
  shot(28.29, 29.27, 'sea', 'day', (tv, u) => { boatAt(tv, 0, 0); standB(alv, tv, 0, 0.9, -0.6 + u * 1.2, { ...TENSE, lookY: 0.1 }); }, () => cam(K.face, V(1.4, 0.1, -2.2), 24, 4), { zm: { preset: 'slideFaces' } });
  // "No ships.": over his shoulder, the empty horizon
  shot(29.27, 30.17, 'sea', 'day', (tv) => { boatAt(tv, 0, 0); standB(alv, tv, 0, 0.9, Math.PI + 0.4, { ...TENSE, lookY: 0.05 }); }, () => ({ pos: K.face.clone().addScaledVector(fwdOf(alv), -1.7).addScaledVector(rightOf(alv), 0.7).add(V(0, 0.25, 0)), look: K.face.clone().addScaledVector(fwdOf(alv), 20).addScaledVector(rightOf(alv), -3), lens: 26, focus: K.face, fstop: 6 }), { zm: { preset: 'drift' } });
  // "Just water.": straight up and away, only sea
  shot(30.17, 31.26, 'sea', 'day', (tv) => { boatAt(tv, 0, 0); standB(alv, tv, 0, 0.9, Math.PI + 0.4, TENSE); K.b = boat.position.clone(); }, () => ({ pos: K.b.clone().add(V(0.5, 40, 1)), look: K.b, lens: 24, focus: K.b, fstop: 10 }), { zm: { preset: 'pullReveal', dolly: -0.3 } });
  // ===== "So he survives with his bare hands.": low, his face set; he looks at his hands
  shot(31.26, 33.54, 'sea', 'day', (tv) => { boatAt(tv, 0, 0); kneelB(alvB, tv, 0, 1.1, Math.PI, { brow: 0.25, mouth: 'line', lookY: -0.3 }); alvB.set({ handR: 'open', handL: 'open' }); alvB.reach('R', rel(alvB, 0.32, 0.12, -0.05), { fixed: true }); alvB.reach('L', rel(alvB, 0.32, -0.12, -0.05), { fixed: true }); }, () => camP(alvB, 1.2, 0.3, 0.0, 30, 2.6), { zm: { preset: 'pushFace' } });
  // "He catches fish.": the line jerks, a fish leaps at the side
  shot(33.54, 34.82, 'sea', 'day', (tv, u) => { boatAt(tv, 0, 0); fishing(alvB, tv, { ...JOY, mouthOpen: 0.25 }); const fp = B(1.5, 0.3 + 0.6 * Math.sin(Math.min(1, u * 1.3) * Math.PI), PG.BENCH[1].z + 0.4); fish.visible = true; fish.position.copy(fp); fish.rotation.set(-0.6 + u, 0.4, 0.3 * Math.sin(tv * 12)); K.f = fp; }, () => cam(lv(K.face, K.f, 0.5), V(1.6, 0.5, 2.0), 24, 4), { zm: { preset: 'slideFaces' } });
  // "He grabs turtles from the water.": leaning over the side, a turtle in both hands
  shot(34.82, 36.93, 'sea', 'day', (tv, u) => { boatAt(tv, 0, 0); kneelB(alvB, tv, 0.3, 0.0, Math.PI / 2, { ...TENSE, lookY: -0.45 }); { const f = B(0.3, PG.FLOOR, 0.0); alvB.root.position.y += f.y - PG.FLOOR; alvB.root.updateMatrixWorld(true); K.face = face(alvB); } /* QA: kneel on the floor as the boat heaves (his boots poked out under the hull) */ const t = B(1.0, PG.GUN + 0.05 + 0.25 * ease(u), 0.0); turtle.visible = true; turtle.position.copy(t); turtle.rotation.set(0.2, -Math.PI / 2, 0); /* QA: head away from his face */ turtle.userData.paddle(tv); alvB.set({ handR: 'grip', handL: 'grip' }); alvB.reach('R', t.clone().add(V(-0.05, 0.02, 0.3)), { fixed: true }); alvB.reach('L', t.clone().add(V(-0.05, 0.02, -0.3)), { fixed: true }); K.t = t; },
    () => cam(lv(K.face, K.t, 0.5), V(1.4, 0.9, -1.8), 24, 4), { zm: { preset: 'drift' } });
  // "Seabirds land on the boat...": a white bird drops onto the bow; he turns slowly
  shot(36.93, 38.41, 'sea', 'day', (tv, u) => { boatAt(tv, 0, 0); onBox(alvB, tv, Math.PI, { ...CALM, lookY: -0.1 }); const b = B(0, PG.GUN + 0.12 + 0.8 * (1 - ease(Math.min(1, u * 1.6))), -2.9); bird.visible = true; bird.position.copy(b); bird.rotation.set(0, 0.3, 0); K.b = b; }, () => cam(lv(K.face, K.b, 0.4), V(-1.6, 1.2, 3.4), 24, 5), { zm: { preset: 'pullReveal', dolly: -0.15 } });
  // "and he catches them too.": his hands close in around the bird (it is only reached for)
  shot(38.41, 39.8, 'sea', 'day', (tv, u) => { boatAt(tv, 0, 0); kneelB(alvB, tv, 0, -2.1, Math.PI, { ...TENSE, lookY: -0.4 }); const b = B(0, PG.GUN + 0.12, -2.9); bird.visible = true; bird.position.copy(b); bird.rotation.set(0, 0.3, 0); alvB.set({ handR: 'open', handL: 'open' }); alvB.reach('R', lv(rel(alvB, 0.25, 0.1, 0), b.clone().add(V(0.12, 0.05, 0.05)), 0.4 + 0.5 * ease(u)), { fixed: true }); alvB.reach('L', lv(rel(alvB, 0.25, -0.1, 0), b.clone().add(V(-0.12, 0.05, 0.05)), 0.4 + 0.5 * ease(u)), { fixed: true }); K.b = b; }, () => cam(lv(K.face, K.b, 0.55), V(0.9, 0.4, -1.1), 26, 3), { zm: { preset: 'pushFace' } });
  // "When it rains, he drinks the rain.": face up, mouth open, the bucket filling
  shot(39.8, 41.84, 'sea', 'rain', (tv) => { boatAt(tv, 0, 0, { water: true }); kneelB(alvB, tv, 0, -1.6, Math.PI, { ...CALM, lookY: 0.8, mouth: 'open', mouthOpen: 0.4, eyeOpen: 0.5 }); alvB.set({ handR: 'open', handL: 'open' }); alvB.reach('R', rel(alvB, 0.28, 0.12, 0.22), { fixed: true }); alvB.reach('L', rel(alvB, 0.28, -0.12, 0.22), { fixed: true }); rain.userData.update(tv, K.face, 1); }, () => cam(K.face, V(1.3, 0.5, -1.4), 24, 3.5, V(0, -0.2, 0.2)), { zm: { preset: 'craneUp', dist: 3 } });
  // "When it doesn't... there's almost nothing.": high, the hard sun, he lies by the fish box
  shot(41.84, 43.84, 'sea', 'noon', (tv) => { boatAt(tv, 0, 0); lieB(alvB, tv, { ...TENSE, eyeOpen: 0.5 }); K.b = B(0, 0.5, 0.5); }, () => cam(K.b, V(2, 6, 5), 24, 6), { zm: { preset: 'pullReveal', dolly: -0.2 } });
  // "He talks to himself.": night, close, his lips moving
  shot(43.84, 45.3, 'sea', 'night', (tv) => { boatAt(tv, 0, 0); onBox(alvB, tv, Math.PI + 0.3, { ...CALM, mouth: 'open', mouthOpen: 0.1 + 0.2 * Math.abs(Math.sin(tv * 7)), lookY: -0.05, eyeOpen: 0.8 }); }, () => camP(alvB, 1.1, -0.3, 0.05, 30, 2.4), { zm: { preset: 'pushFace' } });
  // "He thinks about his family.": a warm memory: the house, a woman and a small girl waving from the porch
  shot(45.3, 46.94, 'coast', 'memory', (tv) => { const h = CS.HOME; stand(mom, h.x - 0.15, h.z - 1.3, Math.PI + 0.15, tv, 4, { ...JOY, mouthOpen: 0.2 }); stand(girl, h.x + 0.5, h.z - 1.6, Math.PI - 0.1, tv, 5, { ...JOY, mouthOpen: 0.3 }); girl.set({ handR: 'open' }); girl.reach('R', face(girl).add(V(0, 0.3, 0)).addScaledVector(rightOf(girl), 0.2 + 0.05 * Math.sin(tv * 8)), { fixed: true }); mom.set({ handR: 'flat' }); mom.reach('R', girl.point('head').add(V(0, 0.09, 0.0))); K.f = lv(face(mom), face(girl), 0.5); },
    () => cam(K.f, V(-0.6, 0.0, -3.6), 26, 2.4), { zm: { preset: 'drift' } });
  // "He keeps going.": dawn, he sits up at the bow, looking ahead
  shot(46.94, 48.05, 'sea', 'golden', (tv) => { boatAt(tv, 0, 0); onBox(alvB, tv, Math.PI, { ...CALM, brow: 0.2, lookY: 0.1 }); }, () => cam(K.face, V(0.6, -0.9, -1.5), 24, 3, V(0, -0.1, 0)), { zm: { preset: 'groundLookUp' } });
  // ===== "Day one hundred.": top-down, he sits by the box, the beard grown
  shot(48.05, 49.3, 'sea', 'noon', (tv) => { boatAt(tv, 0, 0); kneelB(alvB, tv, 0, 0.8, Math.PI, { ...TENSE, hunch: 0.5, lookY: -0.2 }); K.b = B(0, 0.5, 0.2); }, () => ({ pos: K.b.clone().add(V(0.1, 5, 0.2)), look: K.b, lens: 24, focus: K.b, fstop: 5 }), { zm: { preset: 'topDownSpin' } });
  // "Day three hundred.": dusk, long beard, the boat dark against the sky
  shot(49.3, 50.24, 'sea', 'dusk', (tv) => { boatAt(tv, 0, 0); onBox(alvC, tv, -0.8, { ...TENSE, hunch: 0.5, lookY: -0.1 }); K.b = B(0, 1, 0); }, () => cam(K.b, V(4, 1.4, 6), 24, 6), { zm: { preset: 'craneUp', dist: 10 } });
  // "Day four hundred.": night, the moonlit sea, the boat tiny
  shot(50.24, 51.44, 'sea', 'night', (tv) => { boatAt(tv, 0, 0); lieB(alvC, tv, { ...TENSE, eyeOpen: 0.5 }); K.b = boat.position.clone(); }, () => cam(K.b, V(-8, 6, 12), 24, 8), { zm: { preset: 'pullReveal', dolly: -0.25 } });
  // ===== "Then, one morning...": he lifts his head
  shot(51.44, 53.1, 'sea', 'morning', (tv, u) => { boatAt(tv, 0, 0); onBox(alvC, tv, Math.PI - 0.2, { ...CALM, hunch: 0.6 - 0.4 * u, lookY: -0.3 + 0.45 * u, eyeOpen: 0.6 + 0.4 * u }); }, () => camP(alvC, 1.2, 0.3, 0.05, 30, 2.6), { zm: { preset: 'pushFace' } });
  // "trees.": over his shoulder: a low line of trees on the horizon
  shot(53.1, 53.8, 'sea', 'morning', (tv) => { boatAt(tv, 0, 0); standB(alvC, tv, 0, -1.4, Math.PI, { ...SHOCK, shock: 0.35, lookY: 0.05 }); islet.visible = true; islet.position.set(-20, 0, -420); K.i = islet.position.clone().add(V(0, 6, 0)); }, () => ({ pos: K.face.clone().addScaledVector(fwdOf(alvC), -1.6).addScaledVector(rightOf(alvC), 0.35).add(V(0, 0.3, 0)), look: K.face.clone().addScaledVector(fwdOf(alvC), 20).addScaledVector(rightOf(alvC), -1.2).add(V(0, 0.5, 0)), lens: 26, focus: K.i, fstop: 8 }), { zm: { preset: 'pullReveal', dolly: -0.12 } });
  // "A tiny island.": high and wide: the boat, the islet, the empty ocean all round
  shot(53.8, 55.22, 'sea', 'morning', (tv) => { boatAt(tv, 0, 0); standB(alvC, tv, 0, -1.4, Math.PI, { ...JOY, mouthOpen: 0.4 }); islet.visible = true; islet.position.set(-20, 0, -220); K.b = boat.position.clone(); }, () => cam(K.b, V(24, 30, 40), 24, 10, V(-8, 0, -90)), { zm: { preset: 'craneUp', dist: 30 } });
  // ===== "He jumps into the water": off the side of the boat near the reef
  shot(55.22, 56.5, 'island', 'morning', (tv, u) => { AMP = 0.15; boatAt(tv, 3, -24); const y0 = B(0.9, PG.GUN, -0.5).y; place(alvS, 3 + 0.9 + 1.4 * u, 0, -24.5, Math.PI / 2); alvS.root.position.y = y0 + 0.4 * Math.sin(u * Math.PI) - 1.6 * u * u; alvS.root.rotation.set(0.5 * u, Math.PI / 2, 0); alvS.set({ ...SHOCK, armR: 2.6, armL: 2.6, elbowR: 0.2, elbowL: 0.2, handR: 'flat', handL: 'flat', lookY: -0.3 }); alvS.root.updateMatrixWorld(true); K.face = face(alvS); },
    () => ({ pos: K.face.clone().add(V(-1.8, 1.8, 2.6)), look: K.face, lens: 22, focus: K.face, fstop: 4 }), { zm: { preset: 'followFall' } });
  // "and swims to the beach.": in front of him, the beach and trees behind the camera... he swims toward us
  shot(56.5, 57.85, 'island', 'morning', (tv, u) => { AMP = 0.15; swim(alvS, 0.5, -10 + u * 3, 0, tv); }, () => cam(K.face, V(-0.8, 0.5, 2.8), 24, 4, V(0, -0.1, -1)), { zm: { preset: 'drift' } });
  // "Two islanders find him.": he kneels on the sand, the man and the woman come from the trees
  const found = (tv, u, s = {}) => { kneel(alvS, 0.5, 2.5, 0.2, tv, 2, { ...TENSE, hunch: 0.5, lookY: 0.2, ...s }); walkTo(i1, V(-1.5, 0, 8), V(-0.6, 0, 4.2), u, 6, { ...SHOCK, shock: 0.2 }); walkTo(i2, V(2.5, 0, 8.4), V(1.6, 0, 4.5), u, 7, { ...SHOCK, shock: 0.2 }); K.f = lv(face(i1), face(i2), 0.5); K.face = face(alvS); };
  shot(57.85, 59.39, 'island', 'morning', (tv, u) => found(tv, 0.4 + 0.6 * u), () => cam(lv(K.f, K.face, 0.5), V(3.2, 0.6, -2.6), 24, 5), { zm: { preset: 'slideFaces' } });
  // "He doesn't speak their language,": close, he talks with his hands, they frown, puzzled
  const talkHands = (tv) => { alvS.set({ handR: 'open', handL: 'open', talk: 0.6, mouth: 'open', mouthOpen: 0.15 + 0.2 * Math.abs(Math.sin(tv * 7)) }); alvS.reach('R', rel(alvS, 0.35, 0.18, 0.18 + 0.05 * Math.sin(tv * 5)), { fixed: true }); alvS.reach('L', rel(alvS, 0.35, -0.18, 0.12 + 0.05 * Math.cos(tv * 5)), { fixed: true }); };
  shot(59.39, 60.79, 'island', 'morning', (tv) => { found(tv, 1, { lookY: 0.35 }); i1.set({ brow: -0.3, lookY: -0.3 }); i2.set({ brow: -0.3, lookY: -0.3 }); talkHands(tv); }, () => camP(alvS, 1.3, -0.4, 0.1, 28, 2.6), { zm: { preset: 'pushFace' } });
  // "so he draws pictures to explain.": top-down: a stick, a boat, waves, the sun, an arrow in the sand
  const sandC = () => V(0.5, IS.h(0.5, 3.4), 3.4);
  shot(60.79, 62.78, 'island', 'morning', (tv, u) => { found(tv, 1, { lookY: -0.6 }); i1.set({ lookY: -0.6 }); i2.set({ lookY: -0.6 }); const c = sandC(); setDrawing(c, 0, 0.15 + 0.85 * u); const n = Math.max(1, Math.floor(SK.length * (0.15 + 0.85 * u))); const tip = SK[n - 1][1]; const tp = V(c.x + tip[0], c.y + 0.01, c.z + tip[1]); const hand = tp.clone().add(V(-0.25, 0.7, -0.35)); stick.visible = true; stick.position.copy(hand); stick.quaternion.setFromUnitVectors(V(0, -1, 0), tp.clone().sub(hand).normalize()); stick.scale.set(1, hand.distanceTo(tp) / 0.9, 1); alvS.set({ handR: 'grip' }); alvS.reach('R', hand, { fixed: false }); K.c = c; },
    () => ({ pos: K.c.clone().add(V(0.2, 3.4, 0.6)), look: K.c, lens: 24, focus: K.c, fstop: 4 }), { zm: { preset: 'topDownSpin' } });
  // "He's in the Marshall Islands.": up and away: the beach, the trees, the reef, the ocean
  shot(62.78, 64.62, 'island', 'morning', (tv) => { found(tv, 1, { lookY: 0.1 }); setDrawing(sandC(), 0, 1); K.c = V(0.5, 1, 3); }, () => cam(K.c, V(-6, 8, -14), 24, 10, V(0, 0, 8)), { zm: { preset: 'pullReveal', dolly: -0.3 } });
  // "About ten thousand kilometres from where he started.": the drift map, the whole red path from Mexico
  shot(64.62, 67.44, 'lab', 'lab', () => { LU.map.userData.draw(1); K.m = LB.pt(0.5, 0.48); }, () => cam(K.m, V(0, 1.3, 0.9), 24, 6), { zm: { preset: 'craneUp', dist: 1.2 } });
  // "At first, people don't believe him.": seated, reporters with notebooks and a camera, one shakes his head
  const press = (tv) => { const cx = 3, cz = 12, y = IS.h(cx, cz); chair.visible = true; chair.position.set(cx, y, cz); chair.rotation.set(0, Math.PI, 0); seatAt(alvS, cx, cz, Math.PI, y + 0.46, tv, 2, { ...CALM, lookX: -0.3 }); stand(rep1, cx - 1.1, cz - 1.5, 0.5, tv, 5, { brow: -0.35, mouth: 'line', lookY: -0.1 }, 0); stand(rep2, cx + 1.0, cz - 1.6, -0.6, tv, 6, { brow: -0.2, lookY: -0.1 }, 0);
    const n = rel(rep1, 0.3, 0, -0.08); pads[0].visible = true; pads[0].position.copy(n); pads[0].rotation.set(-0.8, rep1.root.rotation.y, 0); rep1.set({ handL: 'grip', handR: 'grip' }); rep1.reach('L', n.clone().addScaledVector(rightOf(rep1), -0.06)); rep1.reach('R', n.clone().addScaledVector(rightOf(rep1), 0.07).add(V(0, 0.03, 0)));
    const c = face(rep2).addScaledVector(fwdOf(rep2), 0.12).add(V(0, -0.02, 0)); camBox.visible = true; camBox.position.copy(c); camBox.rotation.set(0, rep2.root.rotation.y, 0); rep2.set({ handR: 'grip', handL: 'grip' }); rep2.reach('R', c.clone().addScaledVector(rightOf(rep2), 0.09)); rep2.reach('L', c.clone().addScaledVector(rightOf(rep2), -0.09)); K.face = face(alvS); K.f = lv(face(rep1), face(rep2), 0.5); };
  shot(67.44, 69.54, 'island', 'golden', (tv) => { press(tv); K.fl = (Math.floor(tv * 1.5) % 2 === 0 && (tv * 1.5) % 1 < 0.12) ? 0.25 : 0; }, () => ({ ...cam(lv(K.face, K.f, 0.5), V(0.9, 0.8, -3.0), 24, 4), flashWhite: K.fl }), { zm: { preset: 'slideFaces' } });
  // ===== TWIST "And the twist?": whip to the scientists' room
  const labPeople = (tv, s = {}) => { stand(sci1, -1.0, -1.25, 0.15, tv, 5, { ...CALM, lookY: -0.55, ...s }); stand(sci2, 0.9, -1.3, -0.2, tv, 6, { ...CALM, lookY: -0.55, lookX: -0.2 }); K.f = lv(face(sci1), face(sci2), 0.5); };
  shot(69.54, 70.88, 'lab', 'lab', (tv) => { LU.map.userData.draw(0); labPeople(tv); }, () => cam(K.f, V(-1.2, 0.4, 3.2), 24, 4), { zm: { preset: 'whipTo' } });
  // "Scientists checked the winds and the ocean currents.": the room opens up: screens with currents, the map table
  shot(70.88, 73.98, 'lab', 'lab', (tv) => { LU.map.userData.draw(0); labPeople(tv, { lookX: 0.2 }); sci2.set({ handR: 'point' }); sci2.reach('R', LB.pt(0.62, 0.4).add(V(0, 0.15, 0))); K.m = LB.TABLE.clone(); }, () => cam(K.m, V(1.6, 1.2, 2.4), 24, 5), { zm: { preset: 'pullReveal', dolly: -0.2 } });
  // "A boat drifting from Mexico would end up...": over the map, the red path crawls west, the pointer following its tip
  shot(73.98, 76.2, 'lab', 'lab', (tv, u) => { const k = 0.1 + 0.8 * u; LU.map.userData.draw(k); labPeople(tv); const tip = LB.pt(lerp(MAP.MEX[0], MAP.MAR[0], k), lerp(MAP.MEX[1], MAP.MAR[1], k) + 0.09 * Math.sin(k * Math.PI)); const hand = rel(sci1, 0.35, 0.15, -0.05); pointAt(hand, tip); sci1.set({ handR: 'grip' }); sci1.reach('R', hand, { fixed: true }); K.m = tip; }, () => cam(K.m, V(0.1, 1.2, 0.7), 26, 4), { zm: { preset: 'drift' } });
  // "right there.": the path reaches the circled islands, crash in on the dot
  shot(76.2, 77.55, 'lab', 'lab', (tv) => { LU.map.userData.draw(1); labPeople(tv, { ...JOY }); const tip = LB.pt(MAP.MAR[0], MAP.MAR[1]); const hand = rel(sci1, 0.35, 0.15, -0.05); pointAt(hand, tip); sci1.set({ handR: 'grip' }); sci1.reach('R', hand, { fixed: true }); K.m = tip; }, () => cam(K.m, V(0.15, 0.7, 0.5), 26, 3), { zm: { preset: 'crashFace', push: 0.35 } });
  // "Would you have made it?": on the islet beach, he looks at us
  shot(77.55, 78.65, 'island', 'morning', (tv) => { stand(alvS, 1, 4, Math.PI + 0.3, tv, 2, { ...CALM, mouth: 'line', lookY: 0.0 }); }, () => camP(alvS, 1.3, 0.2, 0.05, 30, 2.6), { zm: { preset: 'pushFace' } });
  // "Tell me below.": pull back, the beach and the sea he crossed
  shot(78.65, 79.86, 'island', 'morning', (tv) => { stand(alvS, 1, 4, Math.PI + 0.3, tv, 2, { ...CALM, lookY: 0.0 }); K.face = face(alvS); }, () => cam(K.face, V(-1.4, 0.8, -4.2), 24, 5), { zm: { preset: 'pullReveal' } });
  // ===== LOOP "Because this is the true story of...": back to the dawn beach, the boat leaving
  shot(79.86, 82.2, 'coast', 'dawn', (tv, u) => leave(tv, u), () => camP(alv, 1.6, -0.4, 0.1, 28, 3), { zm: { preset: 'pushFace' } });

  // ocean time + colour + swell, ground height per set, boat holes
  const before = (sh, tv, u, Lt) => {
    AMP = Lt.amp ?? 0.3;
    for (const oc of OCEANS) { oc.userData.u.uTime.value = tv; oc.userData.u.uAmp.value = AMP; oc.userData.preset(Lt.sea || 'day'); }
    ctx.GROUND = sh.set === 'coast' ? CS.h : sh.set === 'island' ? IS.h : () => 0;
  };
  const after = (sh) => { for (const oc of OCEANS) { oc.userData.u.uAmp.value = AMP; oceanHoles(oc, [boat]); } };
  const CARDS = [[8.32, 9.7, 'NOVEMBER 2012'], [9.7, 11.27, 'MEXICO'], [18.82, 20.12, '30 HOURS'], [48.05, 49.3, 'DAY 100'], [49.3, 50.24, 'DAY 300'], [50.24, 51.44, 'DAY 400'], [62.78, 64.62, 'MARSHALL ISLANDS'], [64.62, 67.44, '10,000 KM']];
  const LOWER = [{ s: 11.27, e: 15.14, text: 'JOSE SALVADOR ALVARENGA', sub: 'FISHERMAN' }];
  return ctx.finish({ SETS, PROPS, LIGHTS, CARDS, LOWER, before, after });
}
