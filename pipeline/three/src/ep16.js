// Day 16 (~82 s): "She fell three kilometres out of a storm... still strapped to her seat. And she lived." Juliane
// Koepcke, 17: Christmas Eve 1971, Lima to Pucallpa with her mother; the turboprop flies into a thunderstorm, lightning
// hits it, it breaks apart; she falls ~3,000 m in her seat row into the rainforest; wakes alone (broken collarbone, a deep
// cut on the arm, one eye swollen shut); her father's rule "find water, rivers lead to people"; walks, wades, floats;
// finds a boat and a hut; forest workers find her the next day and take her to safety; the only survivor of 92. Twist:
// Werner Herzog was meant to be on that flight; years later he made a film about her; today she runs her parents' research
// station. Rules: no gore (no wounds shown: she ties a strip of cloth round the arm, shades the eye), nobody else from the
// plane is shown after the crash, stylised likeness, no logos / flags / faces in the sky, hands touch, dense sets.
// Frame: luck_b.js (copy of the ep14 frame). Sets: sets_ep16.js. Shot times are VOICE times; scene time = voice + O.
import * as THREE from 'three';
import { tmesh, G } from './toon.js';
import { put } from './sets_ep3.js';
import { makeBolt, makeRain } from './sets_ep4.js';
import { luckInit, V, ease, lerp, lv, clamp01, TENSE, CALM, JOY, SHOCK } from './luck_b.js';
import { makeAirliner, makeSeatRow, SR, CB, makeCabin16, makeStormSky, makeFallSky, FL, makeForestFloor, FF, makeRiver, RV, makeAirport16, AP, makeStation, ST } from './sets_ep16.js';

export const DURATION = 82.0;
const L = (o) => ({ tint: [1, 1, 1], ...o });
const LIGHTS = {
  day: L({ key: [0.5, 0.75, 0.4], keyC: [1, 0.97, 0.9], shade: [0.58, 0.66, 0.8], rim: [1, 0.92, 0.8], fog: '#dfe2dc', dens: 0.0016, sky: ['#eef0ea', '#a8cce4', '#4a86bc'], sun: [0.5, 0.5, -0.7] }),
  cabin: L({ key: [0.3, 1, 0.4], keyC: [1, 0.95, 0.86], shade: [0.56, 0.54, 0.62], rim: [1, 0.95, 0.9], fog: '#c8c0b0', dens: 0.02, clear: '#c8c0b0' }),
  cabinDark: L({ key: [0.6, 0.8, 0.2], keyC: [0.72, 0.74, 0.84], shade: [0.26, 0.28, 0.36], rim: [0.8, 0.88, 1], fog: '#3a3e48', dens: 0.03, clear: '#3a3e48' }),
  storm: L({ key: [0.3, 1, 0.2], keyC: [0.66, 0.7, 0.8], shade: [0.22, 0.24, 0.32], rim: [0.75, 0.85, 1], fog: '#30353f', dens: 0.006, sky: ['#3e4450', '#2c313b', '#1a1d24'], sun: [0.3, -0.3, -1] }),
  fall: L({ key: [0.3, 1, 0.3], keyC: [0.94, 0.95, 0.98], shade: [0.46, 0.5, 0.6], rim: [1, 1, 1], fog: '#aab2bc', dens: 0.0022, sky: ['#cdd1d6', '#9ea8b6', '#5a6a84'], sun: [0.3, -0.2, -1] }),
  jungle: L({ key: [0.3, 0.9, 0.3], keyC: [1, 0.96, 0.82], shade: [0.34, 0.46, 0.38], rim: [0.9, 1, 0.8], fog: '#7a9a6a', dens: 0.03, sky: ['#d8ecd8', '#a8d0e0', '#4a8ac0'], sun: [0.3, 0.7, -0.4] }),
  river: L({ key: [0.4, 0.8, 0.3], keyC: [1, 0.96, 0.86], shade: [0.42, 0.52, 0.5], rim: [1, 0.95, 0.85], fog: '#a8b8a0', dens: 0.008, sky: ['#e8eee0', '#a8cce0', '#4a86bc'], sun: [0.4, 0.6, -0.6] }),
  memory: L({ key: [-0.6, 0.45, 0.6], keyC: [1, 0.86, 0.66], shade: [0.6, 0.5, 0.56], rim: [1, 0.8, 0.6], fog: '#e8c8a0', dens: 0.012, tint: [1.05, 0.98, 0.9], sky: ['#f8d8b0', '#e8b8a0', '#8a90b8'], sun: [-0.6, 0.15, -0.7] }),
  golden: L({ key: [-0.6, 0.4, 0.55], keyC: [1, 0.86, 0.66], shade: [0.52, 0.5, 0.66], rim: [1, 0.78, 0.55], fog: '#d8b896', dens: 0.008, sky: ['#f6c89e', '#e2aaa0', '#6a7aa6'], sun: [-0.6, 0.12, -0.6] }),
  dusk: L({ key: [-0.6, 0.3, 0.5], keyC: [1, 0.78, 0.62], shade: [0.4, 0.38, 0.55], rim: [1, 0.7, 0.5], fog: '#a890a0', dens: 0.01, sky: ['#f0b890', '#a888a8', '#3a4a7a'], sun: [-0.6, 0.08, -0.6] }),
  morning: L({ key: [-0.5, 0.55, 0.6], keyC: [1, 0.93, 0.8], shade: [0.5, 0.56, 0.66], rim: [1, 0.88, 0.7], fog: '#c8d0c0', dens: 0.01, sky: ['#f4e8d8', '#a8cce4', '#4a86bc'], sun: [-0.5, 0.25, -0.7] }),
  wide: L({ key: [0.4, 0.8, 0.3], keyC: [1, 0.92, 0.8], shade: [0.5, 0.52, 0.62], rim: [1, 0.9, 0.75], fog: '#c8c4b0', dens: 0.0016, sky: ['#f2dcc0', '#b0c8dc', '#5a7aa6'], sun: [-0.5, 0.15, -0.7] }),
};

export async function init(canvasEl, words) {
  const ctx = await luckInit(canvasEl, words, { DURATION });
  const { scene, K, place, face, fwdOf, rightOf, front, rel, walkTo, stand, kneel, seatAt, blinkAt } = ctx;

  // ---------- sets ----------
  const SETS = { airport: makeAirport16(), cabin: makeCabin16(), storm: makeStormSky(), fall: makeFallSky(), forest: makeForestFloor(), river: makeRiver(), station: makeStation() };
  Object.values(SETS).forEach((g) => scene.add(g));
  SETS.storm.userData.near.forEach((c, i) => { c.position.y = i % 3 ? -16 - (i % 5) * 2 : 18 + (i % 4) * 3; c.position.x = (i % 2 ? -1 : 1) * (8 + (i % 7) * 6); });
  const APU = SETS.airport.userData, CU = SETS.cabin.userData, FU = SETS.forest.userData, RU = SETS.river.userData, STU = SETS.station.userData;
  const plane = makeAirliner(); plane.rotation.order = 'YXZ'; scene.add(plane);
  const bolt = makeBolt(); scene.add(bolt);
  const rain = makeRain(1800, [30, 22, 30], 16); scene.add(rain);
  // the falling seat row: a group holding the row and Juliane (julF), so the whole thing tumbles as one
  const fallG = new THREE.Group(); scene.add(fallG); const frow = makeSeatRow(); fallG.add(frow);
  // small props: a rolled diploma with a red ribbon, a suitcase, a ticket, a strip of cloth for the arm, binoculars
  const dip = new THREE.Group(); put(dip, tmesh(G.cyl(0.03, 0.03, 0.3, 12), '#f4f0e4', { outline: 0.4 }), 0, 0, 0, 0, 0, Math.PI / 2); put(dip, tmesh(G.cyl(0.033, 0.033, 0.03, 12), '#c83a3a', { outline: 0.2 }), 0, 0, 0, 0, 0, Math.PI / 2); scene.add(dip);
  const case1 = new THREE.Group(); put(case1, tmesh(G.box(0.5, 0.36, 0.16), '#7a5a3a', { outline: 0.6 }), 0, -0.2, 0); put(case1, tmesh(G.box(0.14, 0.04, 0.03), '#2a2420', { outline: 0.3 }), 0, 0.0, 0); scene.add(case1);
  const case2 = case1.clone(); case2.children[0].material = case1.children[0].material; scene.add(case2);
  const ticket = new THREE.Mesh(G.box(0.16, 0.002, 0.08), new THREE.MeshBasicMaterial({ color: '#f2e8c8' })); scene.add(ticket);
  const cloth = new THREE.Mesh(G.cyl(0.05, 0.05, 0.07, 12), new THREE.MeshBasicMaterial({ color: '#e8e2d2' })); scene.add(cloth);
  const bino = new THREE.Group(); for (const sd of [-1, 1]) put(bino, tmesh(G.cyl(0.03, 0.035, 0.13, 10), '#2a2e34', { outline: 0.3 }), sd * 0.035, 0, 0, Math.PI / 2, 0, 0); scene.add(bino);
  const PROPS = [plane, bolt, rain, fallG, dip, case1, case2, ticket, cloth, bino];

  // ---------- people ----------
  const julD = { female: true, skirt: true, shirt: '#e8dcae', trousers: '#e8dcae', jacket: null, collar: null, hair: '#b88a50', bun: false, age: 0 };
  const jul = ctx.person('jul', 'ann', julD);
  const julW = ctx.person('julW', 'ann', { ...julD, shirt: '#b0a880', trousers: '#b0a880', hair: '#8a6a40' }); // after the fall: dirty, wet
  const julF = ctx.person('julF', 'ann', julD); fallG.add(julF.root);
  const julK = ctx.person('julK', 'ann', { ...julD, shirt: '#c8d8a0', trousers: '#c8d8a0', age: 0 }); // the memory: at the station with her father
  const julO = ctx.person('julO', 'mumW', { shirt: '#7a8a5a', trousers: '#5a5444', jacket: null, skirt: false, hair: '#c8b8a0', bun: false, glasses: true, age: 0.6 });
  const mum = ctx.person('mum', 'mumB', { skirt: true, shirt: '#5a7a9a', trousers: '#5a7a9a', jacket: null, hair: '#4a3a2a', age: 0.35 });
  const dad = ctx.person('dad', 'dadB', { shirt: '#9aa385', trousers: '#5a5444', hair: '#8a7a6a', age: 0.45, watch: false });
  const wh = ctx.person('wh', 'dadW', { shirt: '#d8d0c0', jacket: '#3a3a40', trousers: '#3a3a40', moustache: false, hair: '#3a2a22', age: 0.3 });
  const tan = { skin: '#b07850', skinD: '#8e5e3c' };
  const w1 = ctx.person('w1', 'farmer', { ...tan, shirt: '#c8a070', apron: null });
  const w2 = ctx.person('w2', 'villager2', { ...tan, jacket: null, shirt: '#6a8a6a', scarf: null, flatcap: null, hair: '#1a1416' });
  const w3 = ctx.person('w3', 'crew', { ...tan, shirt: '#8a6a9a', trousers: '#4a4a52', jacket: null });

  // ---------- helpers ----------
  const cam = (target, off, lens = 26, fstop = 3, lookOff = null) => ({ pos: target.clone().add(off), look: lookOff ? target.clone().add(lookOff) : target.clone(), lens, focus: target, fstop });
  const camP = (p, d, side = 0, up = 0, lens = 26, fstop = 2.8, lookUp = 0) => { const f = face(p); return { pos: front(p, d, side, up), look: f.clone().add(V(0, lookUp, 0)), lens, focus: f, fstop }; };
  // the fall: Juliane strapped in the window seat (right), gripping the armrests; the row placed at pos with a tumble
  const fallAt = (tv, pos, rx, ry, rz, s = {}) => {
    fallG.visible = true; fallG.position.set(0, 0, 0); fallG.rotation.set(0, 0, 0); fallG.updateMatrixWorld(true);
    seatAt(julF, SR.SEATS[2].x, 0.05, 0, SR.SEAT_Y, tv, 1, { ...SHOCK, shock: 0.5, ...s });
    julF.set({ handR: 'grip', handL: 'grip' }); julF.reach('R', V(0.28, 0.65, 0.12), { fixed: true }); julF.reach('L', V(0.76, 0.65, 0.12), { fixed: true }); // facing +z: her right is -x
    fallG.position.copy(pos); fallG.rotation.set(rx, ry, rz); fallG.updateMatrixWorld(true); K.face = face(julF);
  };
  const lie = (p, x, z, ry, y, tv, s = {}) => { place(p, x, 0, z, ry); p.root.position.y = y; p.root.rotation.set(-1.4, ry, 0); p.set({ blink: blinkAt(tv, 3), ...CALM, armR: 0.3, armL: 0.3, ...s }); p.root.updateMatrixWorld(true); };
  const flyPlane = (pos, yaw, tv, split = 0) => { plane.visible = true; plane.position.copy(pos); plane.rotation.set(0.02 * Math.sin(tv), yaw, 0.04 * Math.sin(tv * 0.7)); plane.userData.spin(tv); plane.userData.split(split); plane.updateMatrixWorld(true); };
  const strike = (a, b, k, seed = 3) => { bolt.userData.strike(a, b, seed, 0.6, k); };
  const flash = (tv, t0, n = 2) => { let f = 0; for (let i = 0; i < n; i++) { const c = t0 + i * 0.24; if (tv >= c && tv < c + 0.08) f = 1 - i * 0.3; } return f; };
  const stairsY = (zl) => 0.28 + Math.max(0, Math.min(8, (2.4 - zl) / 0.3)) * 0.27; // the step top under a local z on the boarding stairs
  const boatBench = (i) => RU.boat.localToWorld(RU.boat.userData.BENCH[i].clone());

  // ---------- shots ----------
  const { shot } = ctx;
  // ===== HOOK "She fell three kilometres": below the falling row, looking up at her through the clouds
  const hook = (tv, u) => { fallAt(tv, V(0, -120 - tv * 6, 0), 0.25 + 0.1 * Math.sin(tv), tv * 0.35, 0.2 * Math.sin(tv * 0.8), { lookY: -0.4 }); };
  const hookCam = () => { const f = K.face; return { pos: fallG.localToWorld(V(1.3, -0.4, 2.6)), look: f, lens: 20, focus: f, fstop: 4 }; };
  shot(-1, 1.22, 'fall', 'fall', hook, hookCam, { zm: { preset: 'followFall', dolly: 0.1 } });
  // "out of a storm...": the plane in the black clouds, a bolt in the distance
  shot(1.22, 2.88, 'storm', 'storm', (tv, u) => { flyPlane(V(0, 0, tv * 20 - 40), 0, tv); strike(V(-60, 60, tv * 20 - 120), V(-40, -40, tv * 20 - 130), flash(tv, 1.9, 2), 7); rain.userData.update(tv, V(0, 0, tv * 20 - 30), 0.8); K.p = plane.position.clone(); },
    () => cam(K.p, V(14, 4, 16), 24, 8, V(0, 1, 0)), { zm: { preset: 'pullReveal', dolly: -0.2 } });
  // "still strapped to her seat.": her hands on the armrests, her face, the belt; clouds rushing past
  shot(2.88, 4.3, 'fall', 'fall', (tv) => fallAt(tv, V(0, -150, 0), 0.15, 0.3, -0.1, { ...TENSE, lookY: -0.2, eyeOpen: 1.1 }),
    () => { const f = K.face; const t = fallG.localToWorld(V(0.52, 0.7, 1.2)); return { pos: t, look: f.clone().add(V(0, -0.25, 0)), lens: 24, focus: f, fstop: 2.6 }; }, { zm: { preset: 'pushFace', dolly: 0.1 } });
  // "And she lived.": the forest floor, she sits up beside the seat row in the ferns, sunbeams
  const sitUp = (tv, s = {}) => { const x = FF.SEAT.x + 1.2, z = FF.SEAT.z + 0.7; kneel(julW, x, z, -0.8, tv, 2, { ...CALM, ...s }); K.face = face(julW); };
  shot(4.3, 5.92, 'forest', 'jungle', (tv) => { sitUp(tv, { lookY: 0.35, lookX: 0.2, eyeOpen: 0.85 }); },
    () => cam(K.face, V(-0.9, 0.25, 1.3), 24, 3.5), { zm: { preset: 'craneUp', dist: 3, crane: 0.35 } });
  // ===== CONTEXT "Christmas Eve, 1971.": the airport in Lima, the plane at the stairs, a van, the hills
  shot(5.92, 7.98, 'airport', 'day', (tv) => { APU.plane.userData.spin(0); stand(mum, -0.6, 11.5, Math.PI + 0.3, tv, 4, JOY); stand(jul, 0.1, 11.8, Math.PI - 0.2, tv, 1, JOY); case1.visible = true; case1.position.copy(rel(mum, 0.05, 0.27, -0.4)); mum.set({ handR: 'grip' }); mum.reach('R', case1.position.clone().add(V(0, 0.02, 0))); },
    () => cam(V(-2, 3, 4), V(9, 1.5, 16), 22, 8, V(0, 0, 0)), { zm: { preset: 'craneDown', dist: 6 } });
  // "Peru.": wide, the brown coastal hills behind the terminal
  shot(7.98, 9.12, 'airport', 'day', (tv) => { stand(mum, -0.6, 11.5, Math.PI + 0.3, tv, 4, JOY); stand(jul, 0.1, 11.8, Math.PI - 0.2, tv, 1, JOY); },
    () => cam(V(6, 4, -10), V(-22, 6, 44), 20, 10), { zm: { preset: 'pullReveal', dolly: -0.15 } });
  // "Juliane Koepcke is seventeen.": her face, smiling, the plane behind
  shot(9.12, 10.85, 'airport', 'day', (tv) => { stand(jul, 0.1, 11.8, Math.PI - 0.2, tv, 1, { ...JOY, mouthOpen: 0.25, lookY: 0.05 }); stand(mum, -0.6, 11.5, Math.PI + 0.3, tv, 4, JOY); },
    () => camP(jul, 1.3, 0.3, 0.05, 30, 2.4), { zm: { preset: 'pushFace' } });
  // "She finished school the day before.": she shows the rolled diploma, her mother smiles
  shot(10.85, 12.91, 'airport', 'day', (tv) => { stand(jul, 0.1, 11.8, Math.PI - 0.5, tv, 1, { ...JOY, mouthOpen: 0.35, lookX: -0.3 }); stand(mum, -0.6, 11.3, Math.PI + 0.6, tv, 4, { ...JOY, lookX: 0.3, lookY: -0.1 });
    const d = rel(jul, 0.3, 0.05, -0.05); dip.visible = true; dip.position.copy(d); dip.rotation.set(0, jul.root.rotation.y, 0.4); jul.set({ handR: 'grip', handL: 'grip' }); jul.reach('R', d.clone().addScaledVector(rightOf(jul), 0.09)); jul.reach('L', d.clone().addScaledVector(rightOf(jul), -0.09)); K.f = lv(face(jul), face(mum), 0.5); },
    () => cam(K.f, V(1.6, -0.1, -1.4), 26, 3, V(0, -0.1, 0)), { zm: { preset: 'slideFaces' } });
  // "She and her mother fly home for Christmas,": up the boarding stairs, mother ahead with the case, hands on the rail
  const climb = (p, zl, tv, seed, s = {}) => { const st = APU.stairs.position; place(p, st.x, 0, st.z + zl, Math.PI); p.root.position.y = stairsY(zl); p.set({ walk: zl * 4, walkAmt: 0.8, blink: blinkAt(tv, seed), ...JOY, ...s }); const ry = 1.2 + (2.5 - (zl - 0.25)) / 2.7 * 2.2; p.set({ handR: 'grip' }); p.reach('R', V(st.x + 0.58, ry, st.z + zl - 0.25)); };
  shot(12.91, 15.13, 'airport', 'day', (tv, u) => { climb(mum, lerp(1.2, 0.3, u), tv, 4); climb(jul, lerp(2.4, 1.4, u), tv, 1, { lookY: 0.1 }); case1.visible = true; case1.position.copy(rel(mum, 0.0, -0.27, -0.4)); mum.set({ handL: 'grip' }); mum.reach('L', case1.position.clone().add(V(0, 0.02, 0))); K.f = face(jul); },
    () => cam(APU.stairs.position.clone().add(V(0, 0, 3.8)), V(2.6, 0.2, 3.6), 22, 5, V(0, 2.2, -1.6)), { zm: { preset: 'groundLookUp' } });
  // "to the jungle station where her parents study animals.": the stilt house in the forest, her father on the porch
  shot(15.13, 18.17, 'station', 'jungle', (tv) => { const y = STU.FLOOR_Y; place(dad, -1.5, 0, 2.4, 0.3); dad.root.position.y = y; dad.set({ blink: blinkAt(tv, 5), ...CALM, lookY: 0.35 }); const b = rel(dad, 0.16, 0, 0.12); bino.visible = true; bino.position.copy(face(dad).addScaledVector(fwdOf(dad), 0.12).add(V(0, -0.01, 0))); bino.rotation.set(-0.35, dad.root.rotation.y, 0); dad.set({ handR: 'grip', handL: 'grip' }); dad.reach('R', bino.position.clone().addScaledVector(rightOf(dad), 0.05)); dad.reach('L', bino.position.clone().addScaledVector(rightOf(dad), -0.05)); place(mum, 1.6, 0, 2.35, Math.PI + 0.2); mum.root.position.y = y; mum.set({ ...CALM, lookY: -0.45, blink: blinkAt(tv, 4) }); const n = V(1.3, 2.3, 1.6); mum.set({ handR: 'flat' }); mum.reach('R', n); },
    () => cam(V(0, 2.6, 1.5), V(-3.5, 1.2, 9), 22, 8), { zm: { preset: 'craneUp', dist: 8 } });
  // ===== "Then... the plane flies into": the cabin, Juliane at the window, mother beside her, the window darkening
  const cabin = (tv, k, s = {}, sm = {}) => { CU.storm(k); seatAt(jul, CB.SEAT.x, CB.SEAT.z + 0.05, 0, SR.SEAT_Y, tv, 1, { ...CALM, lookX: 0.6, ...s }); seatAt(mum, CB.MUM.x, CB.MUM.z + 0.05, 0, SR.SEAT_Y, tv, 4, { ...CALM, lookX: 0.4, ...sm }); K.face = face(jul); };
  shot(18.17, 19.95, 'cabin', 'cabin', (tv, u) => cabin(tv, 0.25 - 0.2 * u, { lookY: 0.1 }, { lookX: 0.2 }),
    () => ({ pos: V(-0.3, 1.35, -2.55), look: K.face.clone().add(V(-0.15, -0.05, 0)), lens: 24, focus: K.face, fstop: 2.6 }), { zm: { preset: 'drift', dolly: 0 } });
  // "thunderstorm.": outside, the plane flies into the black cloud wall, rain
  shot(19.95, 21.08, 'storm', 'storm', (tv) => { flyPlane(V(0, 0, tv * 20 - 420), 0.1, tv); rain.userData.update(tv, plane.position, 1); K.p = plane.position.clone(); },
    () => cam(K.p, V(-18, -4, 30), 24, 8, V(0, 1, 0)), { zm: { preset: 'pullReveal', dolly: -0.18 } });
  // "Lightning hits it.": the bolt into the wing, white flash, inside the cabin lights up
  shot(21.08, 22.13, 'storm', 'storm', (tv) => { flyPlane(V(0, 0, tv * 20 - 460), 0.1, tv); const wg = plane.localToWorld(V(9, -0.6, 2.4)); const k = flash(tv, 21.2, 3); strike(wg.clone().add(V(14, 90, -20)), wg, k, 11); rain.userData.update(tv, plane.position, 1); K.p = plane.position.clone(); K.k = k; },
    () => ({ ...cam(K.p, V(16, 5, 16), 24, 8, V(4, 0, 2)), flashWhite: K.k * 0.5, shake: 0.004 * K.k }), { zm: { preset: 'crashFace', push: 0.35 } });
  // "The plane breaks apart in the sky.": the tail tears away, wide and slow
  shot(22.13, 24.53, 'storm', 'storm', (tv, u) => { flyPlane(V(0, -u * 8, tv * 20 - 470), 0.1, tv, ease(u) * 1.2); rain.userData.update(tv, plane.position, 1); K.p = plane.position.clone(); },
    () => cam(K.p, V(22, 8, 12), 22, 10, V(0, -2, -6)), { zm: { preset: 'pullReveal', dolly: -0.25 } });
  // "Suddenly Juliane is outside.": the row tumbles out of the cloud, her face in shock, orbit
  shot(24.53, 26.47, 'fall', 'fall', (tv, u) => fallAt(tv, V(0, -70 - u * 12, 0), 0.4 * Math.sin(tv * 1.3), tv * 0.8, 0.3 * Math.sin(tv), { lookY: 0.1 }),
    () => ({ pos: fallG.localToWorld(V(0.9, 1.3, 2.3)), look: K.face, lens: 24, focus: K.face, fstop: 3 }), { zm: { preset: 'orbitHero', orbit: 24 } });
  // "Still in her seat.": the hands gripping the armrests, the belt across her lap
  shot(26.47, 28.17, 'fall', 'fall', (tv) => fallAt(tv, V(0, -100, 0), 0.2, tv * 0.4, -0.15, { ...TENSE }),
    () => { const t = fallG.localToWorld(V(0.52, 0.6, 0.15)); return { pos: fallG.localToWorld(V(0.2, 1.3, 1.6)), look: t, lens: 26, focus: t, fstop: 3 }; }, { zm: { preset: 'drift' } });
  // "Falling... about three thousand": from above, the seat below, the green canopy far under it
  shot(28.17, 29.53, 'fall', 'fall', (tv, u) => fallAt(tv, V(0, -180 - u * 30, 0), 1.2, tv * 0.6, 0.2, { ...TENSE }),
    () => { const p = fallG.position; return { pos: p.clone().add(V(0.8, 6, 1.5)), look: p.clone(), lens: 22, focus: p.clone(), fstop: 6 }; }, { zm: { preset: 'followFall', crane: -0.3 } });
  // "metres.": very wide, a tiny seat above the endless forest
  shot(29.53, 30.51, 'fall', 'fall', (tv) => fallAt(tv, V(0, -230, 0), 1.0, tv * 0.6, 0.3),
    () => { const p = fallG.position; return { pos: p.clone().add(V(26, 14, 30)), look: p.clone().add(V(0, -20, 0)), lens: 22, focus: p.clone(), fstop: 10 }; }, { zm: { preset: 'pullReveal' } });
  // ===== "She wakes up on the jungle floor.": top-down, lying in the ferns by the seat row, eyes opening
  const LIE = V(FF.SEAT.x + 2.0, 0, FF.SEAT.z + 1.0);
  shot(30.51, 32.75, 'forest', 'jungle', (tv, u) => { lie(julW, LIE.x, LIE.z, -0.6, FF.h(LIE.x, LIE.z) + 0.12, tv, { eyeOpen: clamp01((u - 0.3) * 2.5), blink: 0, lookY: 0.2 }); K.face = face(julW); },
    () => ({ pos: K.face.clone().add(V(0.15, 2.1, 0.05)), look: K.face, lens: 24, focus: K.face, fstop: 3 }), { zm: { preset: 'topDownSpin' } });
  // "Alone. A broken collarbone.": wide and high, she sits up alone, her hand on her left shoulder
  shot(32.75, 34.61, 'forest', 'jungle', (tv) => { sitUp(tv, { ...TENSE, lookY: 0.1, lookX: -0.2 }); julW.set({ handR: 'flat' }); julW.reach('R', rel(julW, 0.16, -0.06, 0.0), { fixed: true }); },
    () => cam(K.face, V(-3, 1.4, 4), 22, 6, V(0, -0.2, 0)), { zm: { preset: 'craneUp', dist: 4.5 } });
  // "A deep cut on her arm.": she ties a strip of cloth round her forearm (no wound shown)
  shot(34.61, 36.15, 'forest', 'jungle', (tv, u) => { sitUp(tv, { ...TENSE, lookY: -0.45, lookX: -0.15 }); julW.set({ handR: 'relax', armR: 0.5, elbowR: 1.4, handL: 'grip' }); const a = rel(julW, 0.28, 0.0, -0.18); julW.reach('R', a, { fixed: true }); const c = julW.point('handR').lerp(julW.point('chest'), 0.18); cloth.visible = true; cloth.position.copy(c); cloth.rotation.set(0, julW.root.rotation.y, Math.PI / 2); julW.reach('L', c.clone().add(V(0, 0.05, 0)), { fixed: true }); }, // the cut was on her right arm
    () => { const f = K.face; return { pos: front(julW, 0.9, 0.25, -0.15), look: f.clone().add(V(0, -0.28, 0)), lens: 26, focus: f, fstop: 2.6 }; }, { zm: { preset: 'pushFace' } });
  // "One eye swollen shut.": close on her face, squinting, a hand shading the eye
  shot(36.15, 37.66, 'forest', 'jungle', (tv) => { sitUp(tv, { ...TENSE, eyeOpen: 0.45, lookY: 0.2 }); julW.set({ handR: 'flat', armR: 1.2, elbowR: 2.2, crossR: 0.6 }); julW.reach('R', face(julW).addScaledVector(fwdOf(julW), 0.1).addScaledVector(rightOf(julW), 0.06).add(V(0, -0.04, 0)), { fixed: true }); },
    () => camP(julW, 0.85, -0.3, 0.05, 30, 2.2), { zm: { preset: 'drift' } });
  // "But her parents had taught her the jungle.": memory, the station, her father shows her a leaf, both crouching
  const lesson = (tv, s = {}, sd = {}) => { stand(julK, -2.2, 6.2, 0.9, tv, 1, { ...JOY, lookY: -0.35, ...s }); kneel(dad, -1.4, 6.6, -1.9, tv, 5, { ...CALM, lookY: 0.15, talk: Math.sin(tv * 9) * 0.5 + 0.5, ...sd }); K.f = lv(face(julK), face(dad), 0.5); };
  shot(37.66, 39.62, 'station', 'memory', (tv) => { lesson(tv); const lf = rel(dad, 0.32, 0.1, -0.05); dad.set({ handR: 'grip' }); dad.reach('R', lf); },
    () => cam(K.f, V(2.6, 0.2, 2.2), 24, 3.5, V(0, -0.15, 0)), { zm: { preset: 'slideFaces' } });
  // "And her father once told her: if you're lost,": close on him, talking, kind
  shot(39.62, 42.12, 'station', 'memory', (tv) => lesson(tv, { lookY: -0.3 }, { lookY: 0.25, mouth: 'open', mouthOpen: 0.2 + 0.25 * Math.abs(Math.sin(tv * 8)) }),
    () => camP(dad, 0.8, -0.6, 0.1, 30, 2.4), { zm: { preset: 'pushFace' } });
  // "find water.": he points to the river; she turns
  shot(42.12, 43.04, 'river', 'memory', (tv) => { stand(julK, 10.4, -3.6, -1.75, tv, 1, { ...CALM, lookX: -0.2 }); stand(dad, 11.0, -2.8, -1.5, tv, 5, CALM); dad.set({ handR: 'point' }); dad.reach('R', rel(dad, 0.5, 0.1, 0.12)); K.f = lv(face(julK), face(dad), 0.5); },
    () => cam(K.f, V(3, 0.6, 2.2), 24, 5, V(-2.5, -0.6, 0)), { zm: { preset: 'pullReveal', dolly: -0.12 } });
  // "A small stream runs into a bigger one...": the stream in the forest, low over the water
  shot(43.04, 45.18, 'forest', 'jungle', (tv) => { const z = -6; stand(julW, FF.sx(z) + 1.4, z, Math.PI + 0.4, tv, 2, { ...TENSE, lookY: -0.2 }); K.s = V(FF.sx(-14), FF.WATER, -14); },
    () => ({ pos: V(FF.sx(2) - 0.4, FF.WATER + 0.6, 2), look: K.s.clone().add(V(0, 0.6, 0)), lens: 22, focus: K.s, fstop: 6 }), { zm: { preset: 'drift' } });
  // "and rivers lead to people.": the big brown river from above, the hut far on the bank
  shot(45.18, 46.72, 'river', 'river', () => { K.s = V(12.8, 1.5, -18); },
    () => cam(K.s, V(-12, 9, 22), 26, 10), { zm: { preset: 'craneUp', dist: 30 } });
  // "So she follows the water.": she walks along the bank, the stream beside her
  const bankWalk = (tv, u, s = {}) => { const z = lerp(-2, -7, u); const x = FF.sx(z) + 1.3; place(julW, x, 0, z, Math.PI + 0.25); julW.set({ walk: u * 6, walkAmt: 1, blink: blinkAt(tv, 2), ...TENSE, ...s }); K.face = face(julW); };
  shot(46.72, 48.26, 'forest', 'jungle', (tv, u) => bankWalk(tv, u, { lookY: -0.1 }),
    () => cam(K.face, V(-0.8, -0.7, -2.2), 22, 4, V(0, -0.1, 0)), { zm: { preset: 'groundLookUp' } });
  // "She walks.": following behind, the stream ahead
  shot(48.26, 49.3, 'forest', 'jungle', (tv, u) => bankWalk(tv, 0.4 + u * 0.3),
    () => cam(K.face, V(-0.8, 0.3, 2.4), 24, 5, V(0, -0.5, -1.5)), { zm: { preset: 'drift' } });
  // "She wades.": in the stream, knee deep, arms out for balance
  shot(49.3, 50.24, 'forest', 'jungle', (tv, u) => { const z = lerp(-10, -11.2, u); place(julW, FF.sx(z), 0, z, Math.PI + 0.2); julW.root.position.y = FF.h(FF.sx(z), z) + 0.02; julW.set({ walk: u * 3, walkAmt: 0.6, armR: 0.6, armL: 0.6, handR: 'open', handL: 'open', blink: blinkAt(tv, 2), ...TENSE }); K.face = face(julW); },
    () => camP(julW, 1.5, 0.5, -0.2, 26, 3), { zm: { preset: 'pushFace' } });
  // "She floats down the river.": on her back in the brown water, the forest walls passing
  const float = (tv, u, s = {}) => { const z = lerp(10, 2, u); lie(julW, -2, z, Math.PI, RV.WATER - 0.12 + 0.03 * Math.sin(tv * 2), tv, { eyeOpen: 0.7, lookY: 0.2, armR: 0.9, armL: 0.9, ...s }); K.face = face(julW); };
  shot(50.24, 51.73, 'river', 'river', (tv, u) => float(tv, u),
    () => cam(K.face, V(1.5, 2.2, 2.5), 24, 4), { zm: { preset: 'craneUp', dist: 4 } });
  // "Day after day after day.": the light turns golden, then dusk, then morning while she drifts on
  const dayL = (tv) => (tv < 52.31 ? 'golden' : tv < 52.93 ? 'dusk' : 'morning');
  shot(51.73, 53.65, 'river', dayL, (tv, u) => float(tv, 0.3 + u * 0.4, { eyeOpen: 0.5 }),
    () => cam(K.face, V(-6, 4, 7), 22, 6), { zm: { preset: 'drift' } });
  // "Then she sees a boat.": she has reached the bank, she looks up, hope
  shot(53.65, 54.57, 'river', 'morning', (tv) => { stand(julW, 9.7, -8, Math.PI + 0.25, tv, 2, { ...SHOCK, shock: 0.2, lookY: 0.05 }); K.face = face(julW); },
    () => camP(julW, 1.2, -0.35, 0.0, 28, 2.6), { zm: { preset: 'pushFace' } });
  // "And a little hut.": her view: the dugout tied up and the thatched shelter on the bank
  shot(54.57, 55.94, 'river', 'morning', (tv) => { stand(julW, 9.7, -8, Math.PI + 0.25, tv, 2, CALM); },
    () => cam(V(11.5, 1.4, -16), V(-3.3, 0.8, 9.2), 22, 8), { zm: { preset: 'pullReveal' } });
  // "The next day,": she rests on the platform of the shelter, morning mist
  const hutSit = (tv, s = {}) => { const x = 11.75, z = -17.6; seatAt(julW, x, z, -Math.PI / 2, RV.FLOOR_Y, tv, 2, { ...CALM, eyeOpen: 0.6, hunch: 0.3, ...s }); julW.set({ handR: 'flat', handL: 'flat' }); const sp = julW.point('seat'); julW.reach('R', sp.clone().addScaledVector(rightOf(julW), 0.22).addScaledVector(fwdOf(julW), 0.05).add(V(0, 0.08, 0)), { fixed: true }); julW.reach('L', sp.clone().addScaledVector(rightOf(julW), -0.22).addScaledVector(fwdOf(julW), 0.05).add(V(0, 0.08, 0)), { fixed: true }); K.face = face(julW); };
  shot(55.94, 56.84, 'river', 'morning', (tv) => hutSit(tv, { lookY: -0.2 }),
    () => cam(K.face, V(-3.2, 0.6, 1.6), 24, 5), { zm: { preset: 'drift' } });
  // "forest workers find her there.": three men come up from the river, she looks up
  shot(56.84, 58.36, 'river', 'morning', (tv, u) => { hutSit(tv, { ...JOY, eyeOpen: 1, mouthOpen: 0.2, lookX: 0.3, lookY: 0.1 }); const g = (x, z) => V(x, RV.h(x, z), z); walkTo(w1, g(9.6, -15.6), g(10.4, -16.8), u, 5); w1.set({ ...SHOCK, shock: 0.2 }); walkTo(w2, g(9.2, -14.4), g(9.9, -15.6), u, 5); walkTo(w3, g(8.6, -15.5), g(9.4, -16.6), u, 5); [w1, w2, w3].forEach((p) => { p.root.position.y = RV.h(p.root.position.x, p.root.position.z); }); K.f = lv(face(julW), face(w1), 0.5); },
    () => cam(K.f, V(-0.6, 0.4, 4.2), 22, 5), { zm: { preset: 'slideFaces' } });
  // "They take her to safety.": the dugout on the river, she sits in it, a worker at the motor
  const boatRide = (tv, u) => { RU.boat.position.set(lerp(4, 2, u), RV.WATER + 0.05 + 0.02 * Math.sin(tv * 3), lerp(-8, 6, u)); RU.boat.rotation.set(0, -0.12, 0.02 * Math.sin(tv * 2)); RU.boat.updateMatrixWorld(true);
    const b0 = boatBench(0), b1 = boatBench(1); seatAt(julW, b0.x, b0.z, -0.12, b0.y, tv, 2, { ...CALM, lookY: 0.1, hunch: 0.2 }); seatAt(w1, b1.x, b1.z, -0.12, b1.y, tv, 6, CALM); K.b = RU.boat.position.clone(); K.face = face(julW); };
  shot(58.36, 59.7, 'river', 'morning', (tv, u) => boatRide(tv, u),
    () => cam(K.b, V(-9, 7, 9), 22, 8, V(0, 0.6, 0)), { zm: { preset: 'craneUp', dist: 12 } });
  // "Of ninety-two people on board...": the endless forest canopy and the river, quiet, nobody shown
  shot(59.7, 61.44, 'fall', 'wide', () => { K.s = V(30, FL.CANOPY_Y, -60); },
    () => cam(K.s, V(-60, 70, 140), 24, 10, V(0, 0, -40)), { zm: { preset: 'drift' } });
  // "she is the only one who survived.": in the boat, sun on her face, orbit
  shot(61.44, 63.44, 'river', 'morning', (tv, u) => { boatRide(tv, 0.5 + u * 0.2); julW.set({ ...CALM, eyeOpen: 0.8, lookY: 0.25 }); },
    () => camP(julW, 1.3, 0.4, 0.1, 28, 2.6), { zm: { preset: 'orbitHero', orbit: 20 } });
  // ===== TWIST "And the twist?": whip back to the airport, the plane at the stairs
  shot(63.44, 64.58, 'airport', 'day', (tv) => { stand(wh, 1.2, 10.2, Math.PI, tv, 7, CALM); },
    () => cam(V(-3, 2.6, 4), V(5, 0.6, 12), 22, 8), { zm: { preset: 'whipTo' } });
  // "The film director Werner Herzog": a man with a case and a ticket at the foot of the stairs
  const herz = (tv, s = {}) => { stand(wh, 0.2, 10.4, Math.PI - 0.5, tv, 7, { ...CALM, lookY: -0.35, ...s }); wh.set({ handR: 'grip', handL: 'grip' }); case2.visible = true; case2.position.copy(rel(wh, 0.02, 0.27, -0.4)); case2.rotation.set(0, wh.root.rotation.y, 0); wh.reach('R', case2.position.clone().add(V(0, 0.02, 0))); const tk = rel(wh, 0.32, -0.05, -0.12); ticket.visible = true; ticket.position.copy(tk); ticket.rotation.set(0.6, wh.root.rotation.y, 0); wh.reach('L', tk); K.face = face(wh); };
  shot(64.58, 66.26, 'airport', 'day', (tv) => herz(tv),
    () => camP(wh, 1.4, -0.4, 0.0, 28, 2.6), { zm: { preset: 'pushFace' } });
  // "was supposed to be on that same flight.": wide, the man small in front of the big plane
  shot(66.26, 68.4, 'airport', 'day', (tv) => herz(tv, { lookY: 0.2 }),
    () => cam(V(-1, 2.5, 8), V(7, -1.6, 10), 22, 8), { zm: { preset: 'pullReveal', dolly: -0.15 } });
  // "His plans changed at the last minute.": he turns and walks away to the terminal with his case
  shot(68.4, 70.52, 'airport', 'day', (tv, u) => { walkTo(wh, V(0.4, 0, 10.6), V(3.6, 0, 13.2), u, 7); wh.set({ ...CALM, lookX: -0.2, handR: 'grip' }); case2.visible = true; case2.position.copy(rel(wh, 0.02, 0.27, -0.4)); case2.rotation.set(0, wh.root.rotation.y, 0); wh.reach('R', case2.position.clone().add(V(0, 0.02, 0))); K.face = face(wh); },
    () => cam(K.face, V(2.4, -0.4, 3.6), 24, 4, V(0, -0.2, 0)), { zm: { preset: 'drift' } });
  // "Years later, he made a film about her.": a film camera on a tripod at the station, him behind it, Juliane in front
  const film = (tv, s = {}) => { const C = ST.CAM; STU.filmCam.visible = true; stand(wh, C.x, C.z - 0.75, 0, tv, 7, { ...CALM, lookY: -0.05, age: 0.6 }); wh.set({ handR: 'grip', handL: 'flat' }); wh.reach('R', V(C.x - 0.13, 1.5, C.z - 0.1)); wh.reach('L', V(C.x + 0.05, 1.66, C.z - 0.15)); stand(julO, C.x - 0.6, C.z + 3.4, Math.PI + 0.2, tv, 3, { ...JOY, mouthOpen: 0.2, talk: 0.5 + 0.5 * Math.sin(tv * 7), ...s }); K.f = V(C.x, 1.5, C.z); K.o = face(julO); };
  shot(70.52, 72.66, 'station', 'golden', (tv) => film(tv),
    () => ({ pos: K.o.clone().add(V(0.7, 0.2, 1.4)), look: K.f.clone().add(V(0, 0.1, 0)), lens: 24, focus: K.f, fstop: 4 }), { zm: { preset: 'craneDown', dist: 3 } });
  // "Today she's a biologist...": dusk on the porch, binoculars up, bats over the clearing
  const porch = (tv, s = {}) => { const y = STU.FLOOR_Y; place(julO, -1.5, 0, 2.4, 0.15); julO.root.position.y = y; julO.set({ blink: blinkAt(tv, 3), ...CALM, lookY: 0.35, ...s }); K.face = face(julO); };
  shot(72.66, 74.24, 'station', 'dusk', (tv) => { porch(tv); bino.visible = true; bino.position.copy(face(julO).addScaledVector(fwdOf(julO), 0.12).add(V(0, -0.01, 0))); bino.rotation.set(-0.35, julO.root.rotation.y, 0); julO.set({ handR: 'grip', handL: 'grip' }); julO.reach('R', bino.position.clone().addScaledVector(rightOf(julO), 0.05)); julO.reach('L', bino.position.clone().addScaledVector(rightOf(julO), -0.05)); },
    () => cam(K.face, V(1.4, -1.5, 2.6), 22, 4, V(0, 0.1, 0)), { zm: { preset: 'groundLookUp' } });
  // "and runs her parents' research station in that same jungle.": wide, the house in the clearing, the lamp on
  shot(74.24, 77.07, 'station', 'dusk', (tv) => porch(tv, { lookY: 0.1 }),
    () => cam(V(0, 2.4, 0), V(10, 4, 16), 22, 8), { zm: { preset: 'craneUp', dist: 18 } });
  // "Would you ever go back?": she lowers the binoculars and looks at us
  shot(77.07, 78.39, 'station', 'dusk', (tv) => { porch(tv, { ...JOY, mouthOpen: 0.15, lookY: 0.0 }); bino.visible = true; const b = rel(julO, 0.25, 0.0, -0.32); bino.position.copy(b); bino.rotation.set(0.6, julO.root.rotation.y, 0); julO.set({ handR: 'grip', handL: 'grip' }); julO.reach('R', b.clone().addScaledVector(rightOf(julO), 0.05)); julO.reach('L', b.clone().addScaledVector(rightOf(julO), -0.05)); },
    () => camP(julO, 1.2, 0.2, 0.0, 30, 2.4), { zm: { preset: 'pushFace' } });
  // "Tell me below.": pull back from the porch, bats, the forest
  shot(78.39, 79.43, 'station', 'dusk', (tv) => porch(tv, { ...JOY, mouthOpen: 0.15, lookY: 0.0 }),
    () => cam(K.face, V(1.6, 0.2, 3.2), 24, 4), { zm: { preset: 'pullReveal' } });
  // ===== LOOP "Because this is the true story of...": back into the fall, the hook framing
  shot(79.43, 81.7, 'fall', 'fall', (tv) => fallAt(tv, V(0, -120 - (tv - 81) * 6, 0), 0.25 + 0.1 * Math.sin(tv), tv * 0.35, 0.2 * Math.sin(tv * 0.8), { lookY: -0.4 }), hookCam, { zm: { preset: 'followFall', dolly: 0.1 } });

  // set animation + ground per set
  const before = (sh, tv) => {
    const set = sh.set;
    if (set === 'forest') { ctx.GROUND = FF.h; FU.update(tv); }
    if (set === 'river') { ctx.GROUND = RV.h; RU.update(tv); }
    if (set === 'station') { ctx.GROUND = ST.h; STU.update(tv); STU.filmCam.visible = false; }
    if (set === 'cabin') CU.storm(0.2);
    if (set === 'river') { RU.boat.position.set(RV.BOAT.x, RV.WATER + 0.05, RV.BOAT.z); RU.boat.rotation.set(0, 0.12, 0); RU.boat.updateMatrixWorld(true); }
  };
  const CARDS = [[5.92, 7.98, 'CHRISTMAS EVE 1971'], [7.98, 9.12, 'LIMA, PERU'], [28.67, 30.51, '3,000 METRES'], [51.73, 53.65, '11 DAYS'], [72.66, 74.24, 'TODAY']];
  const LOWER = [{ s: 9.12, e: 10.85, text: 'JULIANE KOEPCKE', sub: '17 YEARS OLD' }, { s: 64.58, e: 66.26, text: 'WERNER HERZOG', sub: 'FILM DIRECTOR' }];
  return ctx.finish({ SETS, PROPS, LIGHTS, CARDS, LOWER, before });
}
