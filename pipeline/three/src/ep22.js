// Day 22 (~81 s): "Their ship was crushed by the ice. Twenty-eight men, stranded at the bottom of the world. And every
// single one came home." Shackleton's Endurance, 1915: the ship frozen into the Weddell Sea, squeezed by the ice until the
// wood cracks and she sinks; 28 men in tents on floating ice; three lifeboats to a rocky island (the first land in more
// than a year); Shackleton and five men sail one tiny boat 1,300 km in 16 days to South Georgia, land on the wrong side,
// walk 36 hours over mountains and glaciers, hear the whistle of a whaling station; months later he comes back for the
// other 22, all alive. Twist: in 2022 the wreck was found three kilometres down, almost perfect, her name still on the
// stern. Rules: no flags or insignia anywhere, the rescue tug has no markings, no dead, stylised likeness, hands touch,
// dense sets. Frame: luck_b.js. Sets: sets_ep22.js. Shot times are VOICE times; scene time = voice + O.
import * as THREE from 'three';
import { tmesh, G } from './toon.js';
import { put, seaY, floatBoat, oceanHoles, makeLiner, makeLifeboat } from './sets_ep3.js';
import { makeExtra, makeSnow } from './sets_ep2.js';
import { makeRain, makeStormClouds } from './sets_ep4.js';
import { luckInit, V, ease, lerp, lv, clamp01, TENSE, CALM, JOY, SHOCK } from './luck_b.js';
import { makeEndurance, EN, makePackIce, PI, makeFloeSea, makeElephantIsland, EI, makeCaird, JC, makeGeorgia, SG, makeWhalingStation, WS, makeDeep, makeSub } from './sets_ep22.js';

export const DURATION = 81.5;
const L = (o) => ({ tint: [1, 1, 1], sea: 'day', amp: 0.3, ...o });
const LIGHTS = {
  polar: L({ key: [-0.5, 0.45, 0.6], keyC: [1, 0.96, 0.9], shade: [0.56, 0.64, 0.8], rim: [1, 0.95, 0.88], fog: '#dce6ee', dens: 0.0016, sky: ['#f2f4f4', '#b8d4e8', '#5a8ac0'], sun: [-0.5, 0.18, -0.7] }),
  grey: L({ key: [0.3, 0.9, 0.3], keyC: [0.88, 0.9, 0.94], shade: [0.5, 0.56, 0.66], rim: [0.95, 0.96, 1], fog: '#b8c2ca', dens: 0.0022, sky: ['#c8d0d6', '#9aa8b4', '#6a7888'], sun: [0.3, -0.2, -1], amp: 0.5 }),
  dusk: L({ key: [-0.6, 0.25, 0.5], keyC: [1, 0.78, 0.66], shade: [0.42, 0.42, 0.6], rim: [1, 0.72, 0.6], fog: '#b098a8', dens: 0.002, sky: ['#f0b8a0', '#a890b0', '#3a4a7a'], sun: [-0.6, 0.06, -0.6], sea: 'dawn' }),
  night: L({ key: [-0.3, 0.8, 0.4], keyC: [0.62, 0.7, 0.9], shade: [0.22, 0.28, 0.44], rim: [0.6, 0.75, 1], fog: '#0e1a2a', dens: 0.004, sky: ['#1a2a40', '#0e1a2c', '#060c18'], sun: [0.3, -0.4, -1], sea: 'night' }),
  storm: L({ key: [0.3, 1, 0.2], keyC: [0.66, 0.72, 0.8], shade: [0.24, 0.28, 0.36], rim: [0.75, 0.85, 1], fog: '#3e4852', dens: 0.006, sky: ['#4e5662', '#363e4a', '#1e242c'], sun: [0.3, -0.3, -1], sea: 'night', amp: 2.6 }),
  golden: L({ key: [-0.6, 0.35, 0.55], keyC: [1, 0.88, 0.7], shade: [0.52, 0.52, 0.68], rim: [1, 0.8, 0.6], fog: '#e0c8b0', dens: 0.0016, sky: ['#f6d0a8', '#d8b0b0', '#6a7aa6'], sun: [-0.6, 0.12, -0.6], sea: 'dawn' }),
  moon: L({ key: [0.4, 0.6, 0.5], keyC: [0.7, 0.78, 0.95], shade: [0.3, 0.36, 0.52], rim: [0.75, 0.85, 1], fog: '#2a3448', dens: 0.003, sky: ['#3a4a66', '#243048', '#0e1626'], sun: [0.4, 0.3, -0.7], sea: 'night' }),
  deep: L({ key: [0.2, 1, 0.3], keyC: [0.5, 0.66, 0.72], shade: [0.12, 0.2, 0.26], rim: [0.5, 0.8, 0.9], fog: '#061620', dens: 0.018, clear: '#061620' }),
};

export async function init(canvasEl, words) {
  const ctx = await luckInit(canvasEl, words, { DURATION });
  const { scene, K, place, face, fwdOf, rightOf, front, rel, walkTo, stand, kneel, seatAt, blinkAt } = ctx;

  // ---------- sets ----------
  const SETS = { ice: makePackIce(), sea: makeFloeSea(), island: makeElephantIsland(), georgia: makeGeorgia(), station: makeWhalingStation(), deep: makeDeep() };
  Object.values(SETS).forEach((g) => scene.add(g));
  const ocean = SETS.sea.userData.ocean, iOcean = SETS.island.userData.ocean, sOcean = SETS.station.userData.ocean;
  const OCEANS = [ocean, iOcean, sOcean];
  const IU = SETS.ice.userData, DU = SETS.deep.userData;
  // ---------- props ----------
  const ship = makeEndurance(); ship.rotation.order = 'YXZ'; scene.add(ship);
  const caird = makeCaird(); scene.add(caird);
  const tug = makeLiner({ L: 130, B: 24, funnels: 1, funnel: '#2e2e30', ol: 3, seed: 22 }); tug.scale.setScalar(0.28); scene.add(tug);
  const coats = ['#4a4038', '#3e4650', '#5a5048', '#6a5a44', '#4a4a40'];
  const lboats = [0, 1, 2].map((i) => makeLifeboat({ len: 6.8, beam: 1.9, people: 5, lantern: false, seed: 70 + i, coats }));
  lboats.forEach((b) => scene.add(b));
  const rowboat = makeLifeboat({ len: 6.0, beam: 1.8, people: 3, lantern: false, seed: 77, coats }); scene.add(rowboat);
  // the squeeze: big slabs of ice pushing up against the hull (scaled by the pressure k)
  const squeeze = new THREE.Group(); for (let i = 0; i < 14; i++) { const sd = i % 2 ? 1 : -1; const s = tmesh(G.box(4 + (i % 3), 0.9, 3 + (i % 4)), '#e2ecf2', { outline: 0.8 }); s.userData.b = [sd * (EN.B / 2 + 1.4 + (i % 3) * 0.8), -16 + i * 2.4, sd]; squeeze.add(s); } scene.add(squeeze);
  const setSqueeze = (k) => { squeeze.visible = true; squeeze.position.copy(ship.position); squeeze.rotation.y = ship.rotation.y; squeeze.children.forEach((s, i) => { const [x, z, sd] = s.userData.b; s.position.set(x - sd * k * 0.8, 0.3 + k * (1.2 + (i % 3) * 0.6), z); s.rotation.set(0, 0, -sd * (0.3 + k * 0.9) * (0.6 + (i % 4) * 0.15)); }); };
  const crowd = new THREE.Group(); for (let i = 0; i < 16; i++) { const e = makeExtra(2200 + i, { coat: coats[i % 5], hair: ['#2a2426', '#5a3a24', '#7a6a5a'][i % 3], hat: i % 3 ? '#3a3a36' : null }); e.position.set((i % 8) * 1.1 - 4, 0, Math.floor(i / 8) * 1.4); e.rotation.y = (i % 5 - 2) * 0.15; crowd.add(e); } scene.add(crowd);
  const crowdAt = (x, y, z, ry) => { crowd.visible = true; crowd.position.set(x, y, z); crowd.rotation.set(0, ry, 0); crowd.updateMatrixWorld(true); };
  const sub = makeSub(); scene.add(sub);
  const snow = makeSnow(900, V(0, 0, 0), V(30, 16, 30), 22, 0.05); scene.add(snow);
  const rain = makeRain(1800, [30, 22, 30], 22); scene.add(rain);
  const storm = makeStormClouds(222, 24, 420, 90); scene.add(storm);
  const bino = new THREE.Group(); for (const sd of [-1, 1]) put(bino, tmesh(G.cyl(0.03, 0.035, 0.13, 10), '#2a2e34', { outline: 0.3 }), sd * 0.035, 0, 0, Math.PI / 2, 0, 0); scene.add(bino);
  const rope = new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(0, 0, 0), V(1, 0, 0), V(2, 0, 0)]), new THREE.LineBasicMaterial({ color: '#8a6a44' })); rope.frustumCulled = false; scene.add(rope);
  const PROPS = [ship, caird, tug, ...lboats, rowboat, squeeze, crowd, sub, snow, rain, storm, bino, rope];

  // ---------- people ----------
  const shack = ctx.person('shack', 'joughinCoat', { jacket: '#4a4038', hair: '#3a2a22', fur: '#e8e0cc', boots: true, shoes: '#3a2a1e', trousers: '#4a4438', age: 0.35 });
  const M = coats.map((c, i) => ctx.person('m' + i, 'seaman', { jacket: c, trousers: ['#3a3a36', '#4a4438', '#3a4048'][i % 3], flatcap: i % 2 ? '#3a3a36' : null, fur: i % 3 === 0 ? '#ddd4c0' : null, boots: true, shoes: '#3a2a1e', hair: ['#5a3a24', '#2a2426', '#7a5a3a', '#3a2a22', '#6a4a30'][i], moustache: i === 2, age: 0.2 + 0.1 * (i % 3) }));
  const [m0, m1, m2, m3, m4] = M;

  // ---------- helpers ----------
  const cam = (target, off, lens = 26, fstop = 3, lookOff = null) => ({ pos: target.clone().add(off), look: lookOff ? target.clone().add(lookOff) : target.clone(), lens, focus: target, fstop });
  const camP = (p, d, side = 0, up = 0, lens = 26, fstop = 2.8, lookUp = 0) => { const f = face(p); return { pos: front(p, d, side, up), look: f.clone().add(V(0, lookUp, 0)), lens, focus: f, fstop }; };
  let AMP = 0.3;
  // the ship frozen in the pack at the origin (heel k: 0 upright .. 1 crushed and listing), or sinking (s 0..1)
  const shipIce = (heel = 0, s = 0) => { ship.visible = true; ship.position.set(0, -0.2 - s * 9, 0); ship.rotation.set(-0.12 * s, 0.4, -0.3 * heel - 0.15 * s); ship.updateMatrixWorld(true); };
  const deckW = (lx, lz) => ship.localToWorld(V(lx, EN.DECK_Y + 0.08, lz));
  const onDeck = (p, lx, lz, ry, tv, seed, s = {}) => { const w = deckW(lx, lz); stand(p, w.x, w.z, ry + ship.rotation.y, tv, seed, s); p.root.position.y = w.y; p.root.updateMatrixWorld(true); };
  const onIce = (p, x, z, ry, tv, seed, s = {}) => stand(p, x, z, ry, tv, seed, s);
  const C = PI.CAMP;
  const binoAt = (p) => { bino.visible = true; bino.position.copy(face(p).addScaledVector(fwdOf(p), 0.12).add(V(0, -0.01, 0))); bino.rotation.set(-0.15, p.root.rotation.y, 0); p.set({ handR: 'grip', handL: 'grip' }); p.reach('R', bino.position.clone().addScaledVector(rightOf(p), 0.05)); p.reach('L', bino.position.clone().addScaledVector(rightOf(p), -0.05)); };
  const boatsAt = (tv, pts, amp = AMP) => { lboats.forEach((b, i) => { if (!pts[i]) { b.visible = false; return; } floatBoat(b, pts[i][0], pts[i][1], pts[i][2], tv + i, amp); b.userData.row(tv + i * 0.7); }); };
  const cairdAt = (tv, x, z, ry, amp = AMP) => { floatBoat(caird, x, z, ry, tv, amp); caird.userData.tiller.rotation.y = 0.3 * Math.sin(tv * 0.8); };
  const atHelm = (tv, s = {}) => { const a = caird.localToWorld(JC.SEATS[0].clone()), b = caird.localToWorld(JC.SEATS[1].clone()); seatAt(shack, a.x, a.z, caird.rotation.y + Math.PI, a.y, tv, 1, { ...TENSE, ...s }); shack.root.rotation.x = caird.rotation.x; shack.root.rotation.z = caird.rotation.z; shack.root.updateMatrixWorld(true); caird.updateMatrixWorld(true); const t = caird.userData.tiller.localToWorld(V(0, 0.03, -0.33)); /* QA: grip the swinging tiller end (a fixed point left the hand 12-19 cm off it) */ shack.set({ handL: 'grip' }); shack.reach('L', t, { fixed: true }); seatAt(m1, b.x, b.z, caird.rotation.y + Math.PI, b.y, tv, 3, { ...TENSE, hunch: 0.5 }); m1.root.rotation.x = caird.rotation.x; m1.root.rotation.z = caird.rotation.z; m1.root.updateMatrixWorld(true); K.face = face(shack); };
  const walk3 = (tv, x0, u, s = {}) => { const P = [[shack, 0], [m1, -2.6], [m2, -5.2]]; const pts = []; for (const [p, d] of P) { const x = x0 + d + u * 2.4, z = 0.6 * Math.sin(x * 0.2); place(p, x, 0, z, Math.PI / 2 + 0.1); p.set({ walk: u * 5 + d, walkAmt: 0.9, hunch: 0.35, blink: blinkAt(tv, 3 + d), ...TENSE, ...s }); pts.push(rel(p, -0.05, 0, -0.1)); } rope.visible = true; rope.geometry.setFromPoints(pts.reverse()); K.face = face(shack); };

  // ---------- shots ----------
  const { shot } = ctx;
  // ===== HOOK "Their ship was crushed": the slabs heaving against the black hull, the ship listing
  const crush = (tv, k) => { shipIce(k); setSqueeze(k); K.h = deckW(EN.B / 2, -4); };
  shot(-1, 1.3, 'ice', 'grey', (tv, u) => crush(tv, 0.6 + 0.25 * u), () => ({ pos: ship.localToWorld(V(EN.B / 2 + 9, 1.6, 4)), look: ship.localToWorld(V(EN.B / 2, 1.8, -4)), lens: 22, focus: ship.localToWorld(V(EN.B / 2, 1.8, -4)), fstop: 6, shake: 0.003 }), { zm: { preset: 'rushAtLens' } });
  // "by the ice.": wide, the ship crooked in an endless white plain
  shot(1.3, 2.32, 'ice', 'grey', (tv, u) => crush(tv, 0.85), () => cam(V(0, 6, 0), V(-40, 22, 60), 22, 10), { zm: { preset: 'pullReveal', dolly: -0.2 } });
  // "Twenty-eight men,": the men in a line on the ice looking at their ship
  const lineup = (tv, s = {}) => { crush(tv, 0.85); const P = [shack, m0, m1, m2, m3, m4]; P.forEach((p, i) => onIce(p, -6 + i * 1.15, 26 + (i % 2) * 0.5, Math.PI + 0.1 * (i - 2.5), tv, i + 1, { ...TENSE, lookY: 0.15, ...s })); crowdAt(-5, 0, 28.6, Math.PI); K.f = lv(face(m0), face(m3), 0.5); };
  shot(2.32, 3.8, 'ice', 'grey', (tv) => lineup(tv), () => cam(K.f, V(-3.2, 0.1, -3.2), 24, 4), { zm: { preset: 'slideFaces' } });
  // "stranded at the bottom of the world.": crane up high, the tiny group and the ship in the endless ice
  shot(3.8, 5.32, 'ice', 'grey', (tv) => lineup(tv), () => cam(V(-3, 1, 22), V(10, 14, 22), 22, 10, V(0, 0, -8)), { zm: { preset: 'craneUp', dist: 60 } });
  // "And every single one came home.": Shackleton, close, wind in the fur collar, steady
  shot(5.32, 7.74, 'ice', 'polar', (tv) => { lineup(tv); shack.set({ ...CALM, brow: 0.15, lookY: 0.1, lookX: -0.1 }); snow.visible = true; snow.position.copy(face(shack)); },
    () => camP(shack, 1.3, -0.3, 0.05, 30, 2.4), { zm: { preset: 'pushFace' } });
  // ===== CONTEXT "1915.": the ship under sail among the floes
  const sail = (tv) => { ship.visible = true; floatBoat(ship, 0, -tv * 3, 0, tv, 0.3); ship.position.y -= 0.3; ship.updateMatrixWorld(true); K.s = ship.position.clone().add(V(0, 8, 0)); };
  shot(7.74, 9.14, 'sea', 'polar', (tv) => sail(tv), () => cam(K.s, V(34, 4, 40), 24, 10), { zm: { preset: 'drift' } });
  // "Antarctica.": very wide, icebergs, the ship small
  shot(9.14, 10.0, 'sea', 'polar', (tv) => sail(tv), () => cam(K.s, V(-90, 50, 120), 24, 12, V(0, -8, -40)), { zm: { preset: 'pullReveal', dolly: -0.15 } });
  // "The ship Endurance,": low along the black hull from the water, the masts towering
  shot(10.0, 11.4, 'sea', 'polar', (tv) => sail(tv), () => { const p = ship.localToWorld(V(EN.B / 2 + 4, 1.2, 14)); const l = ship.localToWorld(V(0, 18, -4)); return { pos: p, look: l, lens: 22, focus: ship.position.clone(), fstop: 8 }; }, { zm: { preset: 'groundLookUp' } });
  // "led by the explorer Ernest Shackleton.": on deck by the rail, binoculars
  const deckLook = (tv, s = {}) => { sail(tv); onDeck(shack, 1.9, -6, Math.PI + 0.3, tv, 1, { ...CALM, lookY: 0.05, ...s }); onDeck(m0, -1.2, -3.6, Math.PI - 0.2, tv, 2, CALM); onDeck(m1, 0.6, 1.5, Math.PI + 0.6, tv, 3, CALM); };
  shot(11.4, 13.9, 'sea', 'polar', (tv) => { deckLook(tv); binoAt(shack); K.face = face(shack); },
    () => cam(K.face, V(-1.5, 0.1, -1.6), 28, 2.6), { zm: { preset: 'pushFace' } });
  // "They want to be the first to cross Antarctica on foot.": he points to the white land ahead, the men look
  shot(13.9, 17.08, 'sea', 'polar', (tv) => { deckLook(tv, { ...JOY, mouthOpen: 0.2, lookX: -0.2 }); shack.set({ handR: 'point' }); shack.reach('R', rel(shack, 0.55, 0.15, 0.25)); m0.set({ lookX: 0.4, lookY: 0.1 }); K.f = lv(face(shack), face(m0), 0.5); },
    () => cam(K.f, V(2.6, 0.4, -2.2), 24, 3.5), { zm: { preset: 'slideFaces' } });
  // "But the sea freezes around the ship.": up and away, the ice closing in on the hull
  shot(17.08, 19.46, 'ice', 'polar', (tv) => { shipIce(0); K.s = V(0, 6, 0); }, () => cam(K.s, V(18, 8, 26), 22, 8), { zm: { preset: 'craneUp', dist: 40 } });
  // "For months, it can't move.": the light turns from day to dusk to night over the frozen ship
  const monthsL = (tv) => (tv < 20.1 ? 'polar' : tv < 20.75 ? 'dusk' : 'night');
  shot(19.46, 21.42, 'ice', monthsL, (tv) => { shipIce(0.1); }, () => cam(V(0, 10, 0), V(-36, 6, 38), 22, 10), { zm: { preset: 'drift' } });
  // "Then the ice starts to squeeze.": low at the hull, the slabs rising
  shot(21.42, 23.52, 'ice', 'grey', (tv, u) => { crush(tv, 0.2 + 0.4 * u); onIce(shack, 9, 10, Math.PI + 0.9, tv, 1, { ...TENSE, lookY: 0.2 }); onIce(m2, 10.4, 11.3, Math.PI + 0.7, tv, 3, { ...TENSE, lookY: 0.25 }); },
    () => ({ pos: ship.localToWorld(V(EN.B / 2 + 5, 0.6, 9)), look: ship.localToWorld(V(EN.B / 2, 4, -6)), lens: 22, focus: ship.localToWorld(V(EN.B / 2, 2, -2)), fstop: 6 }), { zm: { preset: 'groundLookUp' } });
  // "The wood cracks...": closer, the hull lurches, the masts tilt, a shake
  shot(23.52, 24.92, 'ice', 'grey', (tv, u) => crush(tv, 0.6 + 0.35 * u), () => ({ ...cam(deckW(0, -2), V(-16, 4, 14), 24, 6, V(0, 6, 0)), shake: 0.004 }), { zm: { preset: 'crashFace', push: 0.3 } });
  // "and the ship sinks.": wide, she slips under the ice, the men small in front watching
  shot(24.92, 26.26, 'ice', 'grey', (tv, u) => { shipIce(1, ease(u) * 0.9); setSqueeze(1); [shack, m0, m1, m2].forEach((p, i) => onIce(p, -4 + i * 1.3, 30, Math.PI, tv, i + 1, { ...TENSE, lookY: 0.1 })); crowdAt(-3, 0, 32, Math.PI); },
    () => cam(V(-2, 3, 14), V(-14, 6, 34), 24, 8), { zm: { preset: 'pullReveal', dolly: -0.2 } });
  // ===== "Now twenty-eight men live on the ice.": the camp, men at the stove, the boats on sledges
  const camp = (tv, s = {}) => { IU.smoke(tv); onIce(shack, C.x + 1.6, C.z + 0.6, -1.9, tv, 1, { ...CALM, ...s }); onIce(m0, C.x - 0.8, C.z + 0.9, 1.7, tv, 2, CALM); onIce(m3, C.x + 0.4, C.z + 1.9, Math.PI, tv, 4, CALM); onIce(m4, C.x + 0.6, C.z - 1.6, 0.1, tv, 5, CALM); crowdAt(C.x - 5, 0, C.z + 9, 0.2); };
  shot(26.26, 28.64, 'ice', 'polar', (tv) => camp(tv), () => cam(V(C.x, 1, C.z), V(10, 9, 16), 22, 8), { zm: { preset: 'craneDown', dist: 8 } });
  // "In tents.": a man crawls into a tent, another holds the flap
  shot(28.64, 29.58, 'ice', 'polar', (tv) => { camp(tv); const T = IU.TENTS[1], tx = C.x + T[0], tz = C.z + T[1]; const fx = tx + Math.sin(T[2]) * 1.45, fz = tz + Math.cos(T[2]) * 1.45; onIce(m1, fx + 0.5, fz + 0.5, Math.PI + T[2] - 0.6, tv, 3, CALM); m1.set({ handR: 'grip' }); m1.reach('R', V(fx + 0.3, 0.8, fz + 0.05)); K.f = face(m1); },
    () => cam(K.f, V(1.8, 0.2, 2.2), 24, 3.5, V(-0.6, -0.3, -0.5)), { zm: { preset: 'drift' } });
  // "On floating ice that can crack open any night.": night, top-down, the crack splits open between the tents
  shot(29.58, 32.36, 'ice', 'night', (tv, u) => { IU.crack(ease(u)); onIce(shack, C.x + 2.2, C.z + 1.4, -2.4, tv, 1, { ...SHOCK, shock: 0.3, lookY: -0.5 }); K.c = V(C.x + 0.5, 0, C.z); },
    () => { const f = face(shack); const l = lv(f, K.c, 0.35); return { pos: l.clone().add(V(1.6, 4.2, 2.4)), look: l, lens: 24, focus: f, fstop: 5 }; }, { zm: { preset: 'topDownSpin' } });
  // ===== "Months later, they climb into three small lifeboats...": the three boats pushing out among the floes
  shot(32.36, 35.38, 'sea', 'grey', (tv, u) => { boatsAt(tv, [[0, 10 - u * 4, 0.1], [-7, 16 - u * 4, 0.05], [6, 20 - u * 4, -0.1]]); K.b = lboats[0].position.clone(); },
    () => cam(K.b, V(8, 4, 12), 24, 6), { zm: { preset: 'craneUp', dist: 20 } });
  // "and row to a rocky island.": the island set, the boats nearing the black cliffs
  shot(35.38, 37.09, 'island', 'grey', (tv, u) => { boatsAt(tv, [[-6, 40 - u * 8, 0], [4, 48 - u * 8, 0.05], [12, 55 - u * 8, -0.05]], 0.4); K.b = lboats[0].position.clone(); },
    () => cam(K.b, V(14, 6, 26), 24, 8, V(-8, 10, -40)), { zm: { preset: 'pullReveal', dolly: -0.15 } });
  // "The first land under their feet in more than a year.": low, a man kneels on the gravel, his hand on the stones
  shot(37.09, 39.91, 'island', 'grey', (tv) => { kneel(m0, 2, 8, Math.PI + 0.2, tv, 2, { ...JOY, mouthOpen: 0.2, lookY: -0.4 }); m0.set({ handR: 'flat' }); m0.reach('R', V(2.15, EI.h(2.15, 7.6) + 0.06, 7.6)); stand(shack, 3.4, 9.6, Math.PI - 0.3, tv, 1, CALM); stand(m2, 0.6, 9.8, Math.PI + 0.4, tv, 3, JOY); K.face = face(m0); },
    () => cam(K.face, V(0.7, -0.7, -1.6), 22, 3.5, V(0, -0.1, 0)), { zm: { preset: 'groundLookUp' } });
  // "But nobody will ever look for them there.": high and wide, the island alone in the grey sea
  shot(39.91, 42.12, 'island', 'grey', (tv) => { crowdAt(EI.HUT.x - 1, EI.h(EI.HUT.x, EI.HUT.z + 5), EI.HUT.z + 5, Math.PI); }, () => cam(V(-4, 4, 4), V(60, 30, 90), 24, 10, V(0, 10, -30)), { zm: { preset: 'craneUp', dist: 120 } });
  // ===== "So Shackleton takes five men...": on the beach before the small boat, five men behind him
  const beach = (tv, s = {}) => { const y = (x, z) => EI.h(x, z); stand(shack, -1, 9.5, Math.PI - 0.2, tv, 1, { ...CALM, brow: 0.2, ...s }); M.forEach((p, i) => stand(p, -3.2 + i * 1.1, 11.0 + (i % 2) * 0.5, Math.PI + 0.1 * (i - 2), tv, i + 2, CALM)); cairdAt(tv, 0, 15.5, 0.3, 0.2); };
  shot(42.12, 43.98, 'island', 'grey', (tv) => beach(tv), () => camP(shack, 1.6, 0.4, 0.05, 28, 3), { zm: { preset: 'pushFace' } });
  // "and one tiny boat.": the little boat in the sea under the cliffs
  shot(43.98, 45.52, 'island', 'grey', (tv, u) => { cairdAt(tv, 0, 16 + u * 6, Math.PI + 0.1, 0.35); K.b = caird.position.clone(); }, () => cam(K.b, V(4, 2.4, 7), 24, 6), { zm: { preset: 'pullReveal', dolly: -0.2 } });
  // "Thirteen hundred kilometres": huge grey waves, the boat climbing one
  const wild = (tv, s = {}) => { AMP = 2.6; cairdAt(tv, 0, -tv * 1.5, 0, 2.6); atHelm(tv, s); storm.visible = true; rain.userData.update(tv, caird.position, 0.8); K.b = caird.position.clone(); };
  shot(45.52, 47.52, 'sea', 'storm', (tv) => wild(tv), () => ({ ...cam(K.b, V(9, 2.5, 8), 24, 6, V(0, 1, 0)), shake: 0.003 }), { zm: { preset: 'drift' } });
  // "across the wildest sea on Earth.": Shackleton at the tiller, spray, eyes narrowed
  shot(47.52, 49.37, 'sea', 'storm', (tv) => wild(tv, { eyeOpen: 0.6, brow: 0.4 }), () => camP(shack, 1.1, -0.4, 0.15, 28, 2.6), { zm: { preset: 'pushFace' } });
  // "Sixteen days.": the light runs day - dusk - night - day while the boat sails on
  const daysL = (tv) => (tv < 49.7 ? 'grey' : tv < 50.0 ? 'dusk' : tv < 50.3 ? 'moon' : 'grey');
  shot(49.37, 50.57, 'sea', daysL, (tv) => { AMP = 1.2; cairdAt(tv, 0, -tv * 1.5, 0, 1.2); atHelm(tv); K.b = caird.position.clone(); }, () => cam(K.b, V(-6, 4, 9), 24, 6), { zm: { preset: 'craneUp', dist: 18 } });
  // "They reach the island of South Georgia...": the boat under snowy cliffs, golden light
  shot(50.57, 52.38, 'island', 'golden', (tv, u) => { cairdAt(tv, 4, 22 - u * 4, 0.2, 0.4); K.b = caird.position.clone(); }, () => cam(K.b, V(10, 4, 16), 24, 8, V(-4, 8, -20)), { zm: { preset: 'pullReveal', dolly: -0.12 } });
  // "on the wrong side.": on the beach, they look up at the mountains in their way
  shot(52.38, 54.06, 'island', 'golden', (tv) => { stand(shack, 0, 8, Math.PI, tv, 1, { ...TENSE, lookY: 0.55 }); stand(m1, 1.2, 8.6, Math.PI + 0.2, tv, 3, { ...TENSE, lookY: 0.5 }); stand(m2, -1.1, 8.8, Math.PI - 0.2, tv, 4, { ...TENSE, lookY: 0.5 }); K.face = face(shack); },
    () => cam(K.face, V(0.8, -1.2, -1.8), 22, 4, V(0, 0.3, 0)), { zm: { preset: 'groundLookUp' } });
  // "So they walk.": three men roped together in the snow
  shot(54.06, 55.1, 'georgia', 'polar', (tv, u) => walk3(tv, 0, u), () => cam(K.face, V(2.4, 0.4, 3.2), 24, 4, V(-2.2, -0.3, 0)), { zm: { preset: 'drift' } });
  // "Over mountains and glaciers.": very wide, three dots above the glacier
  shot(55.1, 56.88, 'georgia', 'polar', (tv, u) => walk3(tv, 4, u), () => cam(K.face, V(-30, 60, 40), 24, 10, V(10, -5, -20)), { zm: { preset: 'craneUp', dist: 40 } });
  // "Thirty-six hours, without stopping.": by moonlight, his tired face, breath, snow
  shot(56.88, 58.86, 'georgia', 'moon', (tv, u) => { walk3(tv, 30, u, { eyeOpen: 0.6, brow: 0.35 }); snow.visible = true; snow.position.copy(face(shack)); }, () => camP(shack, 1.4, -0.35, 0.05, 28, 2.6), { zm: { preset: 'pushFace' } });
  // "Then they hear a whistle.": morning, the three stop and lift their heads
  const stop3 = (tv, s = {}) => { [[shack, 60], [m1, 58.8], [m2, 57.6]].forEach(([p, x], i) => { place(p, x, 0, 0.6 * Math.sin(x * 0.2) + (i - 1) * 0.5, Math.PI / 2 + 0.2 - i * 0.15); p.set({ blink: blinkAt(tv, i + 1), ...SHOCK, shock: 0.3, lookY: 0.15, ...s }); }); rope.visible = false; K.f = lv(face(shack), face(m2), 0.5); };
  shot(58.86, 60.4, 'georgia', 'golden', (tv) => stop3(tv), () => cam(K.f, V(3.2, 0.1, 2.0), 24, 4), { zm: { preset: 'slideFaces' } });
  // "A whaling station.": from the slope above, the station below, steam from the whistle, smoke
  shot(60.4, 61.79, 'station', 'golden', (tv, u) => { SETS.station.userData.whistle(clamp01(u * 1.4), tv); [[shack, 0], [m1, -1.3], [m2, 1.2]].forEach(([p, x], i) => { stand(p, x, -60 - i * 0.6, 0.0, tv, i + 1, { ...JOY, mouthOpen: 0.3, lookY: -0.3 }); }); K.s = V(0, 4, -12); },
    () => cam(V(0, WS.h(0, -60), -60), V(-3, 3.2, -4.5), 22, 10, V(0, -8, 30)), { zm: { preset: 'pullReveal', dolly: -0.15 } });
  // ===== "Months later, Shackleton comes back for the others...": a small steamer nears the island, a boat rows in
  const rescue = (tv, u) => { AMP = 0.35; tug.visible = true; floatBoat(tug, 24, 22, -Math.PI / 2 + 0.3, tv, 0.2); tug.position.y -= 0.6; tug.updateMatrixWorld(true); floatBoat(rowboat, 4, 46 - u * 10, 0, tv, 0.3); rowboat.userData.row(tv); };
  shot(61.79, 64.27, 'island', 'grey', (tv, u) => { rescue(tv, u); crowdAt(-6, EI.h(-6, 7), 7, 0); K.b = rowboat.position.clone(); }, () => cam(K.b, V(-18, 10, 30), 24, 8, V(0, 0, -10)), { zm: { preset: 'craneDown', dist: 10 } });
  // "and all twenty-two are still alive.": the men on the beach wave their arms
  shot(64.27, 66.51, 'island', 'grey', (tv, u) => { rescue(tv, 0.6 + u * 0.3); M.forEach((p, i) => { stand(p, -3 + i * 1.3, 9.0 + (i % 2) * 0.5, -0.1 * (i - 2), tv, i + 2, { ...JOY, mouthOpen: 0.45 }); p.set({ handR: 'open' }); p.reach('R', face(p).add(V(0, 0.42 + 0.05 * Math.sin(tv * 9 + i), 0)).addScaledVector(rightOf(p), 0.22)); }); crowdAt(-6, EI.h(-6, 7), 7, 0); K.f = lv(face(m1), face(m3), 0.5); },
    () => cam(K.f, V(1.6, 0.3, 4.2), 24, 4), { zm: { preset: 'slideFaces' } });
  // "Not one man was lost.": Shackleton standing in the boat's bow, a smile at last
  shot(66.51, 68.26, 'island', 'grey', (tv) => { rescue(tv, 0.95); const b = rowboat.localToWorld(V(0, 0.15, -2.0)); stand(shack, b.x, b.z, Math.PI, tv, 1, { ...JOY, mouthOpen: 0.25, lookY: 0.05 }); shack.root.position.y = b.y; shack.root.updateMatrixWorld(true); shack.set({ handL: 'grip' }); shack.reach('L', rowboat.localToWorld(V(-0.78, 0.58, -2.0))); },
    () => camP(shack, 1.6, 0.35, 0.1, 26, 2.8), { zm: { preset: 'pullReveal', dolly: -0.2 } });
  // ===== TWIST "And the twist?": whip down into the dark sea
  const subAt = (pos, ry = 0.3) => { sub.visible = true; sub.position.copy(pos); sub.rotation.set(0.15, ry, 0); sub.updateMatrixWorld(true); };
  shot(68.26, 69.3, 'deep', 'deep', (tv, u) => { subAt(V(6, 30 - u * 4, 22)); }, () => cam(V(6, 26, 22), V(5, 2, 7), 24, 6), { zm: { preset: 'whipTo' } });
  // "In 2022, explorers": the robot sub sinks through the black water, lamps on
  shot(69.3, 70.8, 'deep', 'deep', (tv, u) => { subAt(V(6, 24 - u * 8, 22)); K.s = sub.position.clone(); }, () => cam(K.s, V(2, 3.5, 3), 24, 4), { zm: { preset: 'followFall' } });
  // "found the Endurance.": the light finds the wreck standing upright on the floor
  shot(70.8, 72.44, 'deep', 'deep', (tv, u) => { subAt(V(5, 12, 26 - u * 3), 0.2); }, () => cam(V(0, 2, 0), V(9, 6, 30), 24, 8), { zm: { preset: 'pullReveal', dolly: -0.2 } });
  // "Three kilometres deep.": straight down from high above, the ship small in the dark
  shot(72.44, 73.8, 'deep', 'deep', (tv) => { subAt(V(4, 9, 14), 0.1); }, () => cam(V(0, 0, 0), V(6, 34, 10), 24, 10), { zm: { preset: 'craneUp', dist: 20 } });
  // "Almost perfect.": along the deck in the lamp light: the wheel, the rail
  shot(73.8, 74.94, 'deep', 'deep', (tv) => { subAt(DU.wreck.localToWorld(V(-4, EN.DECK_Y + 5, 9)), 2.6); }, () => { const w = DU.wreck.localToWorld(V(0, EN.DECK_Y + 2.5, 16.6)); return cam(w, V(4, 1.6, 4), 24, 3.5); }, { zm: { preset: 'drift' } });
  // "Her name still on the back.": the stern, the letters in the light
  shot(74.94, 76.56, 'deep', 'deep', (tv) => { subAt(DU.wreck.localToWorld(V(-2, EN.DECK_Y, EN.L / 2 + 6)), 0.3); }, () => { const n = DU.wreck.localToWorld(V(0, EN.DECK_Y - 0.3, EN.L / 2)); const p = DU.wreck.localToWorld(V(1.2, EN.DECK_Y + 0.2, EN.L / 2 + 6.5)); return { pos: p, look: n, lens: 26, focus: n, fstop: 4 }; }, { zm: { preset: 'pushFace' } });
  // "Would you have followed him? Tell me below.": Shackleton on the ice by his ship, looking at us
  shot(76.56, 78.24, 'ice', 'polar', (tv) => { shipIce(0); onIce(shack, -3, 25, 0.2, tv, 1, { ...CALM, mouth: 'line', brow: 0.1 }); K.face = face(shack); }, () => camP(shack, 1.3, 0.25, 0.05, 30, 2.6), { zm: { preset: 'pushFace' } });
  // ===== LOOP "Because this is the true story of...": back to the crushing ice
  shot(78.24, 81.2, 'ice', 'grey', (tv, u) => crush(tv, 0.55 + 0.1 * u), () => ({ pos: ship.localToWorld(V(EN.B / 2 + 9, 1.6, 4)), look: ship.localToWorld(V(EN.B / 2, 1.8, -4)), lens: 22, focus: ship.localToWorld(V(EN.B / 2, 1.8, -4)), fstop: 6, shake: 0.003 }), { zm: { preset: 'rushAtLens' } });

  const before = (sh, tv, u, Lt) => {
    AMP = Lt.amp ?? 0.3;
    for (const oc of OCEANS) { oc.userData.u.uTime.value = tv; oc.userData.preset(Lt.sea || 'day'); }
    const set = sh.set;
    if (set === 'ice') ctx.GROUND = PI.h;
    if (set === 'island') ctx.GROUND = EI.h;
    if (set === 'georgia') ctx.GROUND = SG.h;
    if (set === 'station') ctx.GROUND = WS.h;
    IU.crack(0); SETS.station.userData.whistle(0, tv);
    rope.visible = false;
  };
  const after = (sh, tv) => { if (snow.visible) snow.userData.update(tv, ctx.camera); for (const oc of OCEANS) oc.userData.u.uAmp.value = AMP; oceanHoles(ocean, [...lboats, caird]); oceanHoles(iOcean, [...lboats, caird, rowboat]); };
  const CARDS = [[7.74, 9.14, '1915'], [9.14, 10.0, 'ANTARCTICA'], [45.52, 49.37, '1,300 KM'], [49.37, 50.57, '16 DAYS'], [56.88, 58.86, '36 HOURS'], [69.3, 70.8, '2022'], [72.44, 73.8, '3 KM DEEP']];
  const LOWER = [{ s: 11.4, e: 13.9, text: 'ERNEST SHACKLETON', sub: 'EXPLORER' }];
  return ctx.finish({ SETS, PROPS, LIGHTS, CARDS, LOWER, before, after });
}
