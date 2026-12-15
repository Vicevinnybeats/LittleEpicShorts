// Day 28 (~89 s): "His boat sank in the middle of the Atlantic. He drifted for 76 days on a rubber raft... and the fish he
// was eating saved his life." Steven Callahan: February 1982 sailing alone across the Atlantic in a little boat he built;
// one night a huge bang, probably a whale; water pours in; he jumps into his life raft (about 2 m), dives back for his
// emergency bag; solar stills for water; dorados under the raft, hunted with a spear gun; the raft gets a hole, he pumps
// and patches; ships pass, nobody sees him; day 76 an island and a fishing boat coming straight at him: the birds circling
// over his raft, hunting the fish under it; the fishermen came for the fish and found him. Twist: years later the director
// Ang Lee asked him to help make the film Life of Pi, about a boy lost on a raft at sea.
// Rules: no flags / logos / boat names / film posters, the whale is only a dark back and a fluke at night, the speared
// fish is a gold flash (no blood), stylised likeness, hands touch, dense sets.
// Frame: luck_b.js. Sets: sets_ep28.js + sets_ep19/ep25/ep14/ep3. Shot times are VOICE times; scene time = voice + O.
import * as THREE from 'three';
import { tmesh, G } from './toon.js';
import { put, seaY, floatBoat, oceanHoles, makeGulls } from './sets_ep3.js';
import { makeExtra } from './sets_ep2.js';
import { makeWhale } from './sets_ep14.js';
import { luckInit, V, ease, lerp, lv, clamp01, TENSE, CALM, JOY, SHOCK } from './luck_b.js';
import { makeOpenSea, makeFreighter, makeRaft19 } from './sets_ep19.js';
import { makePanga, PG, makeFarIslet } from './sets_ep25.js';
import { makeSloop, SL, makeLifeRaft, LR, makeStill, makePump, makeBag, makeSpearGun, makeDorado, makeStudio28, ST } from './sets_ep28.js';

export const DURATION = 89.5;
const L = (o) => ({ tint: [1, 1, 1], sea: 'day', amp: 0.3, ...o });
const LIGHTS = {
  day: L({ key: [0.4, 0.8, 0.3], keyC: [1, 0.97, 0.9], shade: [0.55, 0.64, 0.78], rim: [1, 0.95, 0.85], fog: '#d8e2e8', dens: 0.0012, sky: ['#eef2f2', '#a8cce4', '#4a86bc'], sun: [0.4, 0.5, -0.7] }),
  noon: L({ key: [0.1, 1, 0.15], keyC: [1, 0.95, 0.8], shade: [0.6, 0.6, 0.66], rim: [1, 0.92, 0.75], fog: '#e8e4d4', dens: 0.0012, sky: ['#f4eedc', '#b8d4e4', '#5a92c4'], sun: [0.1, 0.9, -0.3], tint: [1.04, 1.0, 0.94], amp: 0.2 }),
  grey: L({ key: [0.3, 0.9, 0.3], keyC: [0.9, 0.92, 0.94], shade: [0.5, 0.55, 0.64], rim: [0.95, 0.95, 1], fog: '#b8c0c8', dens: 0.0018, sky: ['#c8ced4', '#9aa6b2', '#6a7686'], sun: [0.3, -0.2, -1], amp: 0.5 }),
  night: L({ key: [0.4, 0.6, 0.5], keyC: [0.7, 0.78, 0.95], shade: [0.3, 0.36, 0.52], rim: [0.75, 0.85, 1], fog: '#2a3448', dens: 0.003, sky: ['#3a4a66', '#243048', '#0e1626'], sun: [0.4, 0.3, -0.7], sea: 'night', amp: 0.4 }),
  golden: L({ key: [-0.6, 0.4, 0.55], keyC: [1, 0.86, 0.66], shade: [0.52, 0.5, 0.66], rim: [1, 0.78, 0.55], fog: '#d8b896', dens: 0.0016, sky: ['#f6c89e', '#e2aaa0', '#6a7aa6'], sun: [-0.6, 0.12, -0.6], sea: 'dawn' }),
  dusk: L({ key: [-0.6, 0.3, 0.5], keyC: [1, 0.78, 0.62], shade: [0.4, 0.38, 0.55], rim: [1, 0.7, 0.5], fog: '#a890a0', dens: 0.002, sky: ['#f0b890', '#a888a8', '#3a4a7a'], sun: [-0.6, 0.06, -0.6], sea: 'dawn' }),
  morning: L({ key: [-0.5, 0.55, 0.6], keyC: [1, 0.93, 0.8], shade: [0.5, 0.56, 0.66], rim: [1, 0.88, 0.7], fog: '#d8dcd0', dens: 0.0014, sky: ['#f4e8d8', '#a8cce4', '#4a86bc'], sun: [-0.5, 0.25, -0.7], sea: 'aegean', amp: 0.2 }),
  studio: L({ key: [0.3, 1, 0.5], keyC: [1, 0.97, 0.92], shade: [0.5, 0.52, 0.6], rim: [0.95, 0.95, 1], fog: '#4a4e58', dens: 0.006, sky: ['#5a5e68', '#3a3e48', '#22262e'], sun: [0.2, 0.9, 0.4], amp: 0.25 }),
};

export async function init(canvasEl, words) {
  const ctx = await luckInit(canvasEl, words, { DURATION });
  const { scene, K, place, face, fwdOf, rightOf, front, rel, walkTo, stand, kneel, seatAt, blinkAt } = ctx;

  // ---------- sets ----------
  const SETS = { sea: makeOpenSea(), studio: makeStudio28() };
  Object.values(SETS).forEach((g) => scene.add(g));
  const ocean = SETS.sea.userData.ocean, tank = SETS.studio.userData.water;
  const OCEANS = [ocean, tank];
  // ---------- props ----------
  const sloop = makeSloop(); scene.add(sloop); const SU = sloop.userData;
  const raft = makeLifeRaft(); scene.add(raft); const RU = raft.userData;
  const still = makeStill(); scene.add(still);
  const pump = makePump(); scene.add(pump);
  const bag = makeBag(); scene.add(bag);
  const gun = makeSpearGun(); scene.add(gun);
  const fishes = []; for (let i = 0; i < 9; i++) { const f = makeDorado(280 + i); scene.add(f); fishes.push(f); }
  const whale = makeWhale(); scene.add(whale);
  const ship = makeFreighter(); scene.add(ship);
  const fboat = makePanga({ hull: '#7ab0d8', band: '#2a5a3a', seed: 282 }); scene.add(fboat);
  const isle = makeFarIslet(); scene.add(isle);
  const gulls = makeGulls(8, 28); scene.add(gulls);
  const pRaft = makeRaft19(); pRaft.scale.setScalar(0.8); scene.add(pRaft); // the film's raft in the tank
  const crew = []; for (let i = 0; i < 5; i++) { const e = makeExtra(2800 + i, { coat: ['#2a2e34', '#5a6a7a', '#8a6a44', '#3a5a4a', '#6a3a3a'][i], hair: ['#2a2426', '#5a3a24', '#1a1416'][i % 3], hat: i % 2 ? '#2a2a2e' : null }); scene.add(e); crew.push(e); }
  const bubbles = new THREE.Group(); for (let i = 0; i < 10; i++) put(bubbles, tmesh(G.sphere(0.03 + (i % 3) * 0.015, 8, 6), '#e8f4f6', { outline: 0.15 }), 0, 0, 0); scene.add(bubbles);
  const PROPS = [sloop, raft, still, pump, bag, gun, ...fishes, whale, ship, fboat, isle, gulls, pRaft, ...crew, bubbles];

  // ---------- people ----------
  const cD = { shirt: '#4a6a8a', trousers: '#8a7a5a', shoes: '#c8a888', hair: '#6a4a30', jacket: null, briefcase: false, watch: false, moustache: true, age: 0.1 };
  const cal = ctx.person('cal', 'tsutomu', cD); sloop.add(cal.root); // on his sloop
  const calJ = ctx.person('calJ', 'tsutomu', cD); // jumping, diving back for the bag
  const calR = ctx.person('calR', 'tsutomu', { ...cD, shirt: '#7a8a96', trousers: '#7a6e58' }); raft.add(calR.root); // on the raft
  const calO = ctx.person('calO', 'tsutomu', { ...cD, hair: '#a8a49a', shirt: '#e8e2d2', jacket: '#4a5a6a', age: 0.55, glasses: true }); // years later
  const beard = (p, c, k) => put(p.head, tmesh(G.sphere(1, 16, 12), c, { outline: 0.3 }), 0, -0.1 - 0.02 * k, 0.07, 0, 0, 0, 0.1 + 0.015 * k, 0.06 + 0.03 * k, 0.085);
  beard(calR, '#5a3e28', 0.6); beard(calO, '#b8b4aa', 0.3);
  const lee = ctx.person('lee', 'tsutomu', { shirt: '#2a2e34', trousers: '#2a2e34', jacket: '#3a3e44', hair: '#1a1416', glasses: true, age: 0.4, briefcase: false, watch: false, skin: '#e0b890', skinD: '#c09870' });
  const boy = ctx.person('boy', 'tsutomu', { kid: true, shirt: '#f2efe6', trousers: '#c8b89a', skin: '#a87050', skinD: '#8a5a3c', hair: '#141018', briefcase: false, watch: false }); pRaft.add(boy.root);
  const tan = { skin: '#9a6440', skinD: '#7a4c2e' };
  const f1 = ctx.person('f1', 'farmer', { ...tan, shirt: '#e8dcc0', apron: null, fedora: '#d8c08a', straw: true, trousers: '#3e5a7a' }); fboat.add(f1.root);
  const f2 = ctx.person('f2', 'crew', { ...tan, shirt: '#c8603a', trousers: '#4a4a52', jacket: null, hair: '#1a1416' }); fboat.add(f2.root);

  // ---------- helpers ----------
  const cam = (target, off, lens = 26, fstop = 3, lookOff = null) => ({ pos: target.clone().add(off), look: lookOff ? target.clone().add(lookOff) : target.clone(), lens, focus: target, fstop });
  const camP = (p, d, side = 0, up = 0, lens = 26, fstop = 2.8, lookUp = 0) => { const f = face(p); return { pos: front(p, d, side, up), look: f.clone().add(V(0, lookUp, 0)), lens, focus: f, fstop }; };
  let AMP = 0.3;
  const S = (x, y, z) => sloop.localToWorld(V(x, y, z));
  const RW = (x, y, z) => raft.localToWorld(V(x, y, z));
  // the sloop sails / sinks at (x, z), bow toward -z (k: 0 afloat .. 1 nearly gone, bow first)
  const sloopAt = (tv, x = 0, z = 0, k = 0, water = 0) => { sloop.visible = true; sloop.rotation.order = 'YXZ'; floatBoat(sloop, x, z, 0, tv, AMP); sloop.position.y -= k * 1.5; sloop.rotation.x -= 0.25 * ease(k); sloop.rotation.z += 0.08 * Math.sin(tv * 0.7) + 0.05 * k; sloop.updateMatrixWorld(true); SU.water(water); };
  const raftAt = (tv, x = 0, z = 0, k = {}) => { raft.visible = true; raft.position.set(x, seaY(x, z, tv, AMP) - 0.12, z); raft.rotation.set(0.04 * Math.sin(tv * 0.9) * (AMP / 0.3), 0, 0.05 * Math.sin(tv * 1.1) * (AMP / 0.3)); raft.updateMatrixWorld(true); RU.sag(k.sag || 0); RU.patch(!!k.patch); };
  const kneelR = (tv, x, z, ry, s = {}) => { kneel(calR, x, z, ry, tv, 2, { ...CALM, ...s }, LR.FLOOR); calR.root.updateMatrixWorld(true); K.face = face(calR); };
  const atTiller = (tv, s = {}) => { seatAt(cal, SL.COCKPIT.x, 1.95, Math.PI / 2, S(0, SL.COCKPIT.y, 1.95).y, tv, 2, { ...CALM, ...s }); cal.set({ handR: 'grip' }); cal.reach('R', S(SL.TILLER.x, SL.TILLER.y, SL.TILLER.z)); cal.set({ handL: 'flat' }); cal.reach('L', S(SL.COCKPIT.x + 0.05, SL.COCKPIT.y + 0.01, 1.55)); K.face = face(cal); };
  const fishAround = (tv, c, n = 9, r = 1.6, y = -0.02) => fishes.forEach((f, i) => { f.visible = i < n; const a = tv * 0.6 + i * 0.7, rr = r + 0.4 * Math.sin(i * 1.7); f.position.set(c.x + Math.cos(a) * rr, c.y + y + 0.04 * Math.sin(tv * 3 + i), c.z + Math.sin(a) * rr); f.rotation.set(0, -a, 0.15 * Math.sin(tv * 6 + i)); });
  const stillAt = (tv) => { const p = RW(1.15, 0, 0.9); still.visible = true; still.position.set(p.x, seaY(p.x, p.z, tv, AMP) - 0.05, p.z); };
  const fboatAt = (tv, x, z, ry) => { fboat.visible = true; floatBoat(fboat, x, z, ry, tv, AMP); fboat.updateMatrixWorld(true); };
  const crewF = (tv, s = {}) => { stand(f1, 0.2, -1.6, 0.0, tv, 5, { ...JOY, ...s }, PG.FLOOR); stand(f2, -0.25, 0.6, 0.2, tv, 6, { ...CALM, ...s }, PG.FLOOR); [f1, f2].forEach((p) => p.root.updateMatrixWorld(true)); };

  // ---------- shots ----------
  const { shot } = ctx;
  // ===== HOOK "His boat sank": night, the sloop going down bow first, the raft beside it
  const sinkHook = (tv, k) => { AMP = 0.4; sloopAt(tv, 0, 0, k, 1); raftAt(tv, 3.6, 2.5); kneelR(tv, 0, 0.15, -1.2, { ...SHOCK, shock: 0.3, lookY: 0.1 }); K.s = S(0, 1, 0); };
  shot(-1, 1.45, 'sea', 'night', (tv, u) => sinkHook(tv, 0.55 + 0.15 * u), () => cam(K.s, V(9, 1.2, 9), 24, 6, V(0, 0.8, 0)), { zm: { preset: 'rushAtLens' } });
  // "in the middle of the Atlantic.": very high, a tiny light on black water
  shot(1.45, 3.37, 'sea', 'night', (tv, u) => sinkHook(tv, 0.7 + 0.1 * u), () => cam(K.s, V(-60, 60, 80), 24, 12), { zm: { preset: 'pullReveal', dolly: -0.2 } });
  // "He drifted for seventy-six days": top-down into the open raft, him curled inside
  shot(3.37, 5.56, 'sea', 'noon', (tv) => { raftAt(tv, 0, 0); kneelR(tv, 0, 0.2, 0, { ...TENSE, hunch: 0.6, lookY: 0.4, eyeOpen: 0.6 }); }, () => ({ pos: K.face.clone().add(V(0.1, 3.2, 0.6)), look: K.face, lens: 24, focus: K.face, fstop: 4 }), { zm: { preset: 'topDownSpin' } });
  // "on a rubber raft...": through the door of the canopy, his face
  shot(5.56, 7.2, 'sea', 'day', (tv) => { raftAt(tv, 0, 0); kneelR(tv, 0, 0.1, 0, { ...TENSE, lookY: 0.1 }); }, () => camP(calR, 1.4, 0.3, 0.05, 28, 2.6), { zm: { preset: 'pushFace' } });
  // "and the fish he was eating": the dorados circling just under the raft, from above
  shot(7.2, 9.04, 'sea', 'day', (tv) => { raftAt(tv, 0, 0); kneelR(tv, 0, 0.3, 0, { ...CALM, lookY: -0.6 }); fishAround(tv, raft.position); K.r = raft.position.clone(); }, () => cam(K.r, V(1.6, 3.2, 2.4), 24, 5), { zm: { preset: 'craneUp', dist: 3 } });
  // "saved his life.": birds over the raft, a fishing boat coming
  shot(9.04, 10.46, 'sea', 'morning', (tv) => { raftAt(tv, 0, 0); kneelR(tv, 0, 0.3, 0.4, { ...JOY, lookY: 0.3 }); gulls.visible = true; gulls.userData.update(tv, V(0, 6, 0)); fboatAt(tv, -6, 22, Math.PI + 0.2); K.r = raft.position.clone(); }, () => cam(K.r, V(2.2, 1.0, -3.4), 24, 6, V(-1, 1.2, 6)), { zm: { preset: 'pullReveal', dolly: -0.15 } });
  // ===== CONTEXT "February 1982.": the little sloop under sail on a blue sea
  shot(10.46, 12.5, 'sea', 'day', (tv) => { AMP = 0.3; sloopAt(tv, 0, 0); atTiller(tv, JOY); K.s = S(0, 2, 0); }, () => cam(K.s, V(24, 6, -16), 24, 10), { zm: { preset: 'drift' } });
  // "Steven Callahan": at the tiller, smiling into the wind
  shot(12.5, 13.49, 'sea', 'day', (tv) => { sloopAt(tv, 0, 0); atTiller(tv, { ...JOY, mouthOpen: 0.2, lookX: 0.3 }); }, () => camP(cal, 1.4, -0.4, 0.1, 30, 2.6), { zm: { preset: 'pushFace' } });
  // "is sailing alone across the Atlantic.": up and away, the boat alone on the ocean
  shot(13.49, 16.23, 'sea', 'day', (tv) => { sloopAt(tv, 0, 0); atTiller(tv, JOY); K.s = S(0, 2, 0); }, () => cam(K.s, V(-14, 10, 18), 24, 10), { zm: { preset: 'craneUp', dist: 30 } });
  // "In a little boat he built himself.": along the cabin side, his hand pats the cabin top
  shot(16.23, 18.42, 'sea', 'golden', (tv) => { sloopAt(tv, 0, 0); seatAt(cal, -0.35, 1.0, Math.PI, S(0, SL.DECK + 0.02, 1.0).y, tv, 2, { ...JOY, lookY: -0.1, lookX: 0.3 }); cal.set({ handR: 'flat' }); cal.reach('R', S(0.25, SL.DECK + 0.42, 0.55)); K.face = face(cal); }, () => cam(K.face, V(-1.6, 0.2, -1.8), 24, 3.5, V(0.4, -0.2, 0)), { zm: { preset: 'slideFaces' } });
  // ===== "One night...": the sloop under the moon, he dozes at the tiller
  shot(18.42, 19.33, 'sea', 'night', (tv) => { sloopAt(tv, 0, 0); atTiller(tv, { ...CALM, eyeOpen: 0.15, hunch: 0.4 }); K.s = S(0, 2, 0); }, () => cam(K.s, V(10, 3, 9), 24, 8), { zm: { preset: 'pullReveal', dolly: -0.12 } });
  // "a huge bang.": the boat jolts, flash, his eyes snap open
  shot(19.33, 20.8, 'sea', 'night', (tv) => { sloopAt(tv, 0, 0); sloop.rotation.z += 0.1 * Math.max(0, 1 - (tv - 19.63) / 0.4); sloop.updateMatrixWorld(true); atTiller(tv, { ...SHOCK, shock: 0.6, lookX: -0.4 }); K.fl = Math.max(0, 1 - Math.abs(tv - 19.75) / 0.15); }, () => ({ ...camP(cal, 1.2, 0.3, 0.05, 28, 2.6), shake: 0.006 * K.fl + 0.001, flashWhite: K.fl * 0.35 }), { zm: { preset: 'crashFace', push: 0.35 } });
  // "Probably a whale.": a dark back and a fluke slide past the hull in the moonlight
  shot(20.8, 22.08, 'sea', 'night', (tv, u) => { sloopAt(tv, 0, 0); atTiller(tv, { ...SHOCK, shock: 0.4, lookX: 0.6 }); whale.visible = true; whale.position.set(3.4, -1.3, 4 - u * 8); whale.rotation.set(0.05, Math.PI, 0); whale.userData.fluke(tv, 0.35); K.w = whale.position.clone(); }, () => cam(lv(S(0, 1, 0), K.w, 0.5), V(6, 4.5, 8), 24, 6), { zm: { preset: 'drift' } });
  // "Water pours in.": into the cockpit, the water rising round his legs
  shot(22.08, 23.49, 'sea', 'night', (tv, u) => { sloopAt(tv, 0, 0, 0.1 * u, 0.3 + 0.5 * u); stand(cal, 0.38, 1.6, Math.PI, tv, 2, { ...SHOCK, shock: 0.5, lookY: -0.5 }, 0.22); K.face = face(cal); K.w = S(0, 0.4, 1.4); } /* QA: off the centre line, the boom (x 0, 1.35 m above the cockpit floor) ran through his shoulder */, () => cam(lv(K.face, K.w, 0.5), V(0.9, 0.9, 1.6), 24, 3), { zm: { preset: 'craneDown', dist: 1.5 } });
  // "The boat starts to sink.": wide, the sloop low in the water, bow down
  shot(23.49, 25.65, 'sea', 'night', (tv, u) => { sloopAt(tv, 0, 0, 0.25 + 0.25 * u, 1); raftAt(tv, 3.6, 2.5); K.s = S(0, 1, 0); }, () => cam(K.s, V(-12, 3, 10), 24, 8), { zm: { preset: 'pullReveal', dolly: -0.2 } });
  // "He jumps into his life raft.": from the side deck down into the raft beside the boat
  shot(25.65, 26.95, 'sea', 'night', (tv, u) => { sloopAt(tv, 0, 0, 0.5, 1); raftAt(tv, 2.6, 1.6); const a = S(1.0, SL.DECK, 1.2), b = RW(0, LR.FLOOR, 0); const q = lv(a, b, ease(u)); place(calJ, q.x, 0, q.z, Math.PI / 2); calJ.root.position.y = q.y + 0.6 * Math.sin(u * Math.PI); calJ.root.rotation.set(0.25, Math.PI / 2, 0); calJ.set({ ...SHOCK, sit: 0.3, knee: 0.7, armR: 2.2, armL: 2.2, elbowR: 0.3, elbowL: 0.3, handR: 'open', handL: 'open' }); calJ.root.updateMatrixWorld(true); K.face = face(calJ); }, () => ({ pos: K.face.clone().add(V(-0.5, 1.6, 3.0)), look: K.face, lens: 22, focus: K.face, fstop: 4 }), { zm: { preset: 'followFall' } });
  // "About two metres wide.": up and over, the round raft and him kneeling in it
  shot(26.95, 28.59, 'sea', 'night', (tv) => { sloopAt(tv, 0, 0, 0.55, 1); raftAt(tv, 2.6, 1.6); kneelR(tv, 0, 0.15, -1.0, { ...TENSE, lookY: 0.2, lookX: 0.4 }); K.r = raft.position.clone(); }, () => cam(K.r, V(0.8, 3.0, 2.2), 24, 5), { zm: { preset: 'craneUp', dist: 4 } });
  // "Then he dives back into the sinking boat...": back on the half-sunk deck, kneeling at the hatch, reaching in
  const atHatch = (tv, u, s = {}) => { sloopAt(tv, 0, 0, 0.6, 1); raftAt(tv, 2.6, 1.6); const h = S(0, SL.DECK + 0.44, 0.75); kneel(calJ, h.x + 0.1, h.z + 0.55, Math.PI, tv, 2, { ...TENSE, hunch: 0.7, lookY: -0.6, ...s }, h.y - 0.44); calJ.root.updateMatrixWorld(true); K.face = face(calJ); K.h = h; };
  shot(28.59, 30.95, 'sea', 'night', (tv, u) => { atHatch(tv, u); calJ.set({ handR: 'grip', handL: 'grip' }); calJ.reach('R', K.h.clone().add(V(-0.2, 0.0, -0.05))); calJ.reach('L', K.h.clone().add(V(0.25, 0.0, -0.05))); }, () => cam(K.face, V(1.8, 0.6, 1.6), 24, 4, V(-0.3, -0.3, -0.3)), { zm: { preset: 'drift' } });
  // "to grab his emergency bag.": close: his hands pull the yellow bag up out of the hatch
  shot(30.95, 32.63, 'sea', 'night', (tv, u) => { atHatch(tv, u, { lookY: -0.4 }); const b = K.h.clone().add(V(0.05, -0.3 + 0.55 * ease(u), 0.1)); bag.visible = true; bag.position.copy(b); bag.rotation.set(0, 0.2, 0); calJ.set({ handR: 'grip', handL: 'grip' }); calJ.reach('R', b.clone().add(V(-0.07, 0.17, 0))); calJ.reach('L', b.clone().add(V(0.07, 0.17, 0))); K.b = b; }, () => cam(lv(K.b, K.face, 0.4), V(0.9, 0.3, -0.9), 26, 2.8), { zm: { preset: 'pushFace' } });
  // ===== "Now he's alone.": grey dawn, the raft alone on the sea, the boat gone
  shot(32.63, 33.93, 'sea', 'grey', (tv) => { raftAt(tv, 0, 0); kneelR(tv, 0, 0.15, 0.3, { ...TENSE, lookY: 0.05 }); bag.visible = true; bag.position.copy(RW(-0.35, LR.FLOOR + 0.15, -0.3)); K.r = raft.position.clone(); }, () => cam(K.r, V(-6, 3, 8), 24, 8), { zm: { preset: 'pullReveal', dolly: -0.2 } });
  // "In a rubber raft.": inside, close, the orange canopy over him
  shot(33.93, 35.41, 'sea', 'grey', (tv) => { raftAt(tv, 0, 0); kneelR(tv, 0, 0.1, 0, { ...TENSE, lookY: 0.1, lookX: -0.2 }); }, () => camP(calR, 1.2, -0.3, 0.05, 28, 2.6), { zm: { preset: 'pushFace' } });
  // "Far from any land.": straight up, only sea
  shot(35.41, 36.87, 'sea', 'grey', (tv) => { raftAt(tv, 0, 0); kneelR(tv, 0, 0.1, 0, TENSE); K.r = raft.position.clone(); }, () => ({ pos: K.r.clone().add(V(0.5, 30, 1)), look: K.r, lens: 24, focus: K.r, fstop: 10 }), { zm: { preset: 'craneUp', dist: 40 } });
  // ===== "He makes drinking water from seawater,": at the door, his hands on the floating still
  const atStill = (tv, s = {}) => { raftAt(tv, 0, 0); stillAt(tv); kneelR(tv, 0.25, 0.35, 0.8, { ...CALM, lookY: -0.4, ...s }); const t = still.position.clone().add(V(0, 0.3, 0)); calR.set({ handR: 'flat', handL: 'flat' }); calR.reach('R', t.clone().add(V(-0.12, 0.1, -0.16))); calR.reach('L', t.clone().add(V(-0.2, 0.05, 0.1))); K.st = t; K.face = face(calR); };
  shot(36.87, 38.97, 'sea', 'day', (tv) => atStill(tv), () => cam(lv(K.face, K.st, 0.5), V(1.2, 0.8, 1.8), 24, 4), { zm: { preset: 'drift' } });
  // "with little solar stills.": close on the still, the sun on it, droplets
  shot(38.97, 40.81, 'sea', 'noon', (tv) => atStill(tv, { lookY: -0.3 }), () => cam(K.st, V(1.1, 0.6, 1.3), 26, 2.4, V(-0.1, 0.1, -0.1)), { zm: { preset: 'pushFace' } });
  // "Fish come to live under the raft.": high over the raft, the dorados circling
  shot(40.81, 42.97, 'sea', 'day', (tv) => { raftAt(tv, 0, 0); kneelR(tv, 0, 0.3, 0, { ...CALM, lookY: -0.6 }); fishAround(tv, raft.position, 9, 1.7); K.r = raft.position.clone(); }, () => ({ pos: K.r.clone().add(V(0.4, 4.5, 1.2)), look: K.r, lens: 24, focus: K.r, fstop: 5 }), { zm: { preset: 'pullReveal', dolly: -0.15 } });
  // "Dorados.": one leaps, gold and green
  shot(42.97, 43.86, 'sea', 'day', (tv, u) => { raftAt(tv, 0, 0); fishAround(tv, raft.position, 6, 1.7); const f = fishes[8]; f.visible = true; const p = RW(1.6, 0.0, 1.2); f.position.set(p.x, p.y + 0.7 * Math.sin(Math.min(1, u * 1.2) * Math.PI) - 0.05, p.z); f.rotation.set(-0.9 + 1.8 * u, 0.6, 0); K.f = f.position.clone(); }, () => cam(K.f, V(1.1, 0.75, 1.7), 26, 3), { zm: { preset: 'slideFaces' } });
  // "He hunts them with a spear gun.": at the door, the spear gun aimed down into the water
  shot(43.86, 45.44, 'sea', 'day', (tv, u) => { raftAt(tv, 0, 0); fishAround(tv, raft.position, 6, 1.4); kneelR(tv, 0, 0.35, 0, { ...TENSE, brow: 0.3, lookY: -0.7 }); const g0 = rel(calR, 0.3, -0.05, -0.1); gun.visible = true; gun.position.copy(g0); gun.lookAt(RW(0, -0.6, 1.6)); calR.set({ handR: 'grip', handL: 'grip' }); calR.reach('R', g0); calR.reach('L', g0.clone().add(RW(0, -0.6, 1.6).sub(g0).normalize().multiplyScalar(0.35))); }, () => camP(calR, 1.3, 0.5, 0.15, 28, 3), { zm: { preset: 'orbitHero', orbit: 20 } });
  // ===== "Then the raft gets a hole.": the tube sags, bubbles, he turns
  shot(45.44, 47.3, 'sea', 'grey', (tv, u) => { raftAt(tv, 0, 0, { sag: ease(u) }); kneelR(tv, 0, 0.1, 0.8, { ...SHOCK, shock: 0.4, lookY: -0.4 }); bubbles.visible = true; const h = RW(0.97, 0.3, 0.15); bubbles.children.forEach((b, i) => b.position.set(h.x + 0.05 * Math.sin(i), h.y - 0.25 + ((tv * 0.8 + i * 0.1) % 0.4), h.z + 0.05 * Math.cos(i))); K.h = h; }, () => cam(lv(K.face, K.h, 0.5), V(0.9, 0.7, 1.7), 24, 4), { zm: { preset: 'craneUp', dist: 2 } });   /* him nearer the door, the camera on the door side: from outside the hole side the canopy hid him */
  // "For days, he pumps and patches.": the hand pump, both hands on the handle
  const pumping = (tv, s = {}) => { raftAt(tv, 0, 0, { sag: 0.5 }); kneelR(tv, 0, 0.1, 0, { ...TENSE, hunch: 0.5, lookY: -0.5, ...s }); const p = rel(calR, 0.35, 0, -0.65); pump.visible = true; pump.position.set(p.x, RW(0, LR.FLOOR, 0).y, p.z); pump.rotation.set(0, calR.root.rotation.y, 0); const k = 0.5 + 0.5 * Math.sin(tv * 6); pump.userData.stroke(k); pump.updateMatrixWorld(true); const hnd = pump.localToWorld(V(0, 0.65 - 0.22 * k, 0)); calR.set({ handR: 'grip', handL: 'grip' }); calR.reach('R', hnd.clone().add(V(0, 0.02, 0)).addScaledVector(rightOf(calR), 0.08)); calR.reach('L', hnd.clone().add(V(0, 0.02, 0)).addScaledVector(rightOf(calR), -0.08)); K.p = hnd; K.face = face(calR); };
  shot(47.3, 49.98, 'sea', 'noon', (tv) => pumping(tv), () => camP(calR, 1.5, 0.25, 0.35, 26, 3.5, -0.2), { zm: { preset: 'drift' } });   /* from his front, through the door, him at the door spot (yaw 0): the old side camera saw only the canopy over his face */
  // "Pumps and patches.": his palms press the patch onto the tube
  shot(49.98, 51.71, 'sea', 'dusk', (tv) => { raftAt(tv, 0, 0, { sag: 0.3, patch: true }); kneelR(tv, 0.5, 0.15, Math.PI / 2 - 0.15, { ...TENSE, lookY: -0.5 }); const p = RW(0.97, 0.42, 0.15); calR.set({ handR: 'flat', handL: 'flat' }); calR.reach('R', p.clone().add(V(0.02, 0.0, 0.07))); calR.reach('L', p.clone().add(V(0.02, 0.03, -0.07))); K.p = p; K.face = face(calR); }, () => cam(lv(K.p, K.face, 0.35), V(0.9, 0.3, 0.9), 26, 2.8), { zm: { preset: 'pushFace' } });
  // ===== "Ships pass by.": a big freighter crosses far off
  const shipBy = (tv, x) => { ship.visible = true; ship.position.set(x, 0.2 * Math.sin(tv * 0.5), -140); ship.rotation.set(0, Math.PI / 2, 0); ship.updateMatrixWorld(true); };
  shot(51.71, 52.92, 'sea', 'day', (tv, u) => { raftAt(tv, 0, 0); kneelR(tv, 0, -0.1, Math.PI, { ...SHOCK, shock: 0.3, lookY: 0.05 }); shipBy(tv, 40 - u * 20); K.s = ship.position.clone(); }, () => ({ pos: K.face.clone().addScaledVector(fwdOf(calR), -1.4).add(V(0.4, 0.3, 0)), look: lv(K.face, K.s, 0.7), lens: 26, focus: K.s, fstop: 8 }), { zm: { preset: 'pullReveal', dolly: -0.12 } });
  // "Nobody sees him.": he waves both arms, the ship goes on
  shot(52.92, 54.22, 'sea', 'day', (tv, u) => { raftAt(tv, 0, 0); kneelR(tv, 0, -0.1, Math.PI, { ...SHOCK, shock: 0.3, mouth: 'open', mouthOpen: 0.5, lookY: 0.2 }); calR.set({ handR: 'open', handL: 'open' }); const f = face(calR); calR.reach('R', f.clone().add(V(0, 0.4, 0)).addScaledVector(rightOf(calR), 0.25 + 0.06 * Math.sin(tv * 8)), { fixed: true }); calR.reach('L', f.clone().add(V(0, 0.4, 0)).addScaledVector(rightOf(calR), -0.25 - 0.06 * Math.sin(tv * 8)), { fixed: true }); shipBy(tv, 20 - u * 20); }, () => cam(K.face, V(0.6, -0.6, -1.8), 22, 6, V(0, 0.3, 0)), { zm: { preset: 'groundLookUp' } });
  // "Weeks go by.": top-down at dusk, the sagging raft turning
  shot(54.22, 55.37, 'sea', 'dusk', (tv) => { raftAt(tv, 0, 0, { sag: 0.2, patch: true }); kneelR(tv, 0, 0.1, 0.5, { ...TENSE, hunch: 0.7 }); K.r = raft.position.clone(); }, () => ({ pos: K.r.clone().add(V(0.1, 4, 0.2)), look: K.r, lens: 24, focus: K.r, fstop: 5 }), { zm: { preset: 'topDownSpin' } });
  // "Then months.": night, the raft a speck on the moonlit sea
  shot(55.37, 56.5, 'sea', 'night', (tv) => { raftAt(tv, 0, 0, { patch: true }); kneelR(tv, 0, 0.1, 0.5, { ...TENSE, hunch: 0.7 }); K.r = raft.position.clone(); }, () => cam(K.r, V(-6, 4, 9), 24, 8), { zm: { preset: 'pullReveal', dolly: -0.25 } });
  // ===== "Day seventy-six.": morning, he lifts his head
  shot(56.5, 58.08, 'sea', 'morning', (tv, u) => { raftAt(tv, 0, 0, { patch: true }); kneelR(tv, 0, 0.1, 0, { ...CALM, hunch: 0.6 - 0.4 * u, lookY: -0.3 + 0.45 * u, eyeOpen: 0.6 + 0.4 * u }); }, () => camP(calR, 1.3, 0.3, 0.05, 30, 2.6), { zm: { preset: 'pushFace' } });
  // "He sees an island.": over his shoulder, a green island on the horizon
  shot(58.08, 59.45, 'sea', 'morning', (tv) => { raftAt(tv, 0, 0, { patch: true }); kneelR(tv, 0, -0.1, Math.PI, { ...SHOCK, shock: 0.35, lookY: 0.05 }); isle.visible = true; isle.position.set(20, 0, -380); K.i = isle.position.clone().add(V(0, 6, 0)); }, () => ({ pos: K.face.clone().addScaledVector(fwdOf(calR), -1.4).add(V(0.45, 0.15, 0)), look: lv(K.face, K.i, 0.7), lens: 26, focus: K.i, fstop: 8 }), { zm: { preset: 'pullReveal', dolly: -0.12 } });
  // "And a fishing boat, coming straight at him.": low on the water, the small boat heading for the lens
  shot(59.45, 61.86, 'sea', 'morning', (tv, u) => { raftAt(tv, 0, 0, { patch: true }); kneelR(tv, 0, -0.1, Math.PI, { ...JOY, mouthOpen: 0.4 }); isle.visible = true; isle.position.set(20, 0, -380); fboatAt(tv, -1, -40 + u * 18, 0); crewF(tv); K.b = fboat.position.clone().add(V(0, 1.2, 0)); }, () => ({ pos: raft.position.clone().add(V(0.6, 0.6, -1.2)), look: K.b, lens: 26, focus: K.b, fstop: 6 }), { zm: { preset: 'rushAtLens' } });
  // "Why?": the fisherman points up
  shot(61.86, 62.87, 'sea', 'morning', (tv) => { fboatAt(tv, -1, -14, 0); crewF(tv, { lookY: 0.6 }); f1.set({ handR: 'point' }); f1.reach('R', face(f1).add(V(0, 0.5, 0)).addScaledVector(rightOf(f1), 0.2), { fixed: true }); K.face = face(f1); }, () => cam(K.face, V(0.9, -0.3, -1.6), 26, 3, V(0, 0.2, 0)), { zm: { preset: 'groundLookUp' } });
  // "Birds.": straight up from the raft: birds wheeling in the sky
  const birds = (tv) => { gulls.visible = true; gulls.userData.update(tv, raft.position.clone().add(V(0, 5, 0))); };
  shot(62.87, 63.58, 'sea', 'morning', (tv) => { raftAt(tv, 0, 0, { patch: true }); kneelR(tv, 0, 0.1, 0, { ...SHOCK, shock: 0.2, lookY: 0.9 }); birds(tv); }, () => cam(K.face, V(0.5, -0.5, 1.0), 22, 6, V(-0.2, 3, -1)), { zm: { preset: 'slideFaces' } });
  // "Birds circling over his raft...": up high: the birds circling, the raft below, the fish
  shot(63.58, 65.9, 'sea', 'morning', (tv) => { raftAt(tv, 0, 0, { patch: true }); kneelR(tv, 0, 0.1, 0, { ...CALM, lookY: 0.6 }); birds(tv); fishAround(tv, raft.position, 9, 1.7); K.r = raft.position.clone().add(V(0, 3, 0)); }, () => cam(K.r, V(7, 6, 9), 24, 8), { zm: { preset: 'craneUp', dist: 10 } });
  // "hunting the fish that lived under it.": a bird dives at the circling fish
  shot(65.9, 67.78, 'sea', 'morning', (tv, u) => { raftAt(tv, 0, 0, { patch: true }); kneelR(tv, 0, 0.1, 0.6, { ...CALM, lookY: -0.2 }); fishAround(tv, raft.position, 9, 1.7); birds(tv); const b = gulls.children[0]; if (b) { const f = fishes[3].position; b.position.set(f.x + 0.5, f.y + 4 * (1 - ease(u)) + 0.3, f.z + 0.4); } K.f = fishes[3].position.clone(); }, () => cam(K.f, V(2.2, 1.6, 2.4), 24, 5, V(0, 1, 0)), { zm: { preset: 'drift' } });
  // "The fishermen came for the fish.": the boat beside the raft, a line into the water
  shot(67.78, 69.58, 'sea', 'morning', (tv) => { raftAt(tv, 0, 0, { patch: true }); kneelR(tv, -0.2, -0.1, -0.9, { ...JOY, lookY: 0.1 }); fboatAt(tv, -3.3, -1.0, 0.1); crewF(tv, { lookY: -0.3 }); fishAround(tv, raft.position, 9, 1.6); K.f = lv(face(f1), face(f2), 0.5); }, () => cam(K.f, V(2.8, 0.6, 2.4), 24, 4), { zm: { preset: 'pullReveal', dolly: -0.15 } });
  // "And found him.": the fisherman's hand grips his: they pull him over
  shot(69.58, 71.95, 'sea', 'morning', (tv, u) => { AMP = 0.12; raftAt(tv, 0, 0, { patch: true }); fboatAt(tv, -2.3, -0.2, 0); kneelR(tv, -0.45, -0.1, -Math.PI / 2, { ...JOY, mouthOpen: 0.3, lookY: 0.25 }); stand(f1, 0.55, 0.3, Math.PI / 2, tv, 5, { ...JOY, lookY: -0.3 }, PG.FLOOR); f1.root.updateMatrixWorld(true); stand(f2, 0.3, -1.6, Math.PI / 2 + 0.4, tv, 6, JOY, PG.FLOOR); const m = lv(rel(calR, 0.3, 0.12, 0.15), rel(f1, 0.3, -0.12, -0.05), 0.5); calR.set({ handR: 'grip' }); f1.set({ handL: 'grip' }); calR.reach('R', m); f1.reach('L', m.clone().add(V(0, 0.04, 0))); K.f = lv(face(calR), face(f1), 0.5); }, () => cam(K.f, V(0.4, 0.3, 2.6), 26, 3), { zm: { preset: 'pushFace' } });
  // ===== TWIST "And the twist?": whip to a film studio, years later
  const studioCrew = () => crew.forEach((e, i) => { e.visible = true; e.position.set(i === 4 ? -8.6 : -6 + i * 2.6, 0, 3 + (i % 2) * 1.4); e.rotation.set(0, Math.PI + (i - 2) * 0.3, 0); });
  const tankRaft = (tv) => { const p = ST.TANK.clone().add(V(0, 0, 0)); pRaft.visible = true; pRaft.position.set(p.x, 0.75 + seaY(p.x, p.z, tv, AMP) - 0.06, p.z); pRaft.rotation.set(0.04 * Math.sin(tv), 0.4, 0.05 * Math.sin(tv * 1.2)); pRaft.updateMatrixWorld(true); kneel(boy, 0.1, 0.2, 0.3, tv, 9, { ...TENSE, lookY: 0.4 }, 0.42); boy.root.updateMatrixWorld(true); };
  const talkers = (tv, s = {}, t = {}) => { stand(lee, 2.4, 0.4, -Math.PI / 2 - 0.5, tv, 7, { ...CALM, ...t }); stand(calO, 1.3, 0.0, Math.PI / 2 + 0.4, tv, 8, { ...JOY, ...s }); K.f = lv(face(lee), face(calO), 0.5); };
  shot(71.95, 73.5, 'studio', 'studio', (tv) => { tankRaft(tv); studioCrew(); talkers(tv); }, () => cam(K.f, V(3, 1.4, 4), 24, 6), { zm: { preset: 'whipTo' } });
  // "Years later, the director Ang Lee": at the monitors, the director with his glasses, the crane behind
  shot(73.5, 75.4, 'studio', 'studio', (tv) => { tankRaft(tv); studioCrew(); talkers(tv, {}, { lookX: -0.2 }); }, () => cam(face(lee), V(-1.2, 0.1, 1.3), 28, 2.6), { zm: { preset: 'pushFace' } });
  // "asked him to help make the film Life of Pi...": the two talk, the older Callahan points at the raft in the tank
  shot(75.4, 78.73, 'studio', 'studio', (tv) => { tankRaft(tv); studioCrew(); talkers(tv, { mouth: 'open', mouthOpen: 0.15 + 0.2 * Math.abs(Math.sin(tv * 7)) }); calO.set({ handR: 'point' }); calO.reach('R', rel(calO, 0.45, 0.15, 0.25), { fixed: true }); }, () => cam(K.f, V(-0.6, 0.3, 2.8), 26, 3.5), { zm: { preset: 'slideFaces' } });
  // "about a boy lost on a raft at sea.": the boy on the little raft in the tank, waves; the crane camera; pull back
  shot(78.73, 82.19, 'studio', 'studio', (tv) => { AMP = 0.35; tankRaft(tv); studioCrew(); talkers(tv); SETS.studio.userData.arm.rotation.y = 0.2 * Math.sin(tv * 0.4); K.t = pRaft.position.clone().add(V(0, 0.8, 0)); }, () => cam(K.t, V(3, 2.2, 7), 24, 6), { zm: { preset: 'pullReveal', dolly: -0.2 } });
  // "Would you have kept fighting?": back on the raft at sea, he looks at us
  shot(82.19, 84.15, 'sea', 'golden', (tv) => { raftAt(tv, 0, 0, { patch: true }); kneelR(tv, 0, 0.1, 0, { ...CALM, mouth: 'line', lookY: 0.05 }); }, () => camP(calR, 1.3, 0.2, 0.05, 30, 2.6), { zm: { preset: 'pushFace' } });
  // "Tell me below.": pull back, the raft on the gold sea
  shot(84.15, 85.79, 'sea', 'golden', (tv) => { raftAt(tv, 0, 0, { patch: true }); kneelR(tv, 0, 0.1, 0, CALM); K.r = raft.position.clone().add(V(0, 0.6, 0)); }, () => cam(K.r, V(1.4, 1.0, 3.6), 24, 5), { zm: { preset: 'craneUp', dist: 6 } });
  // ===== LOOP "Because this is the true story of...": back to the night, the sloop going down
  shot(85.79, 89.2, 'sea', 'night', (tv, u) => sinkHook(tv, 0.45 + 0.1 * u), () => cam(K.s, V(9, 1.2, 9), 24, 6, V(0, 0.8, 0)), { zm: { preset: 'rushAtLens' } });

  // ocean time + colour + swell, boat holes
  const before = (sh, tv, u, Lt) => {
    AMP = Lt.amp ?? 0.3;
    for (const oc of OCEANS) { oc.userData.u.uTime.value = tv; oc.userData.u.uAmp.value = AMP; oc.userData.preset(Lt.sea || 'day'); }
  };
  const after = () => { ocean.userData.u.uAmp.value = AMP; tank.userData.u.uAmp.value = AMP; oceanHoles(ocean, [sloop, fboat]); };
  const CARDS = [[10.46, 12.5, 'FEBRUARY 1982'], [13.49, 16.23, 'ATLANTIC OCEAN'], [56.5, 58.08, 'DAY 76'], [71.95, 73.5, 'YEARS LATER']];
  const LOWER = [{ s: 12.5, e: 13.49 + 1.5, text: 'STEVEN CALLAHAN', sub: 'SAILOR' }];
  return ctx.finish({ SETS, PROPS, LIGHTS, CARDS, LOWER, before, after });
}
