// Day 23 (~77.5 s): "She fell into a hole just eight inches wide... and the whole world held its breath." Jessica McClure,
// 18 months old, Midland, Texas, October 1987: playing in her aunt's backyard she slips into an old well with an opening of
// about 8 inches and is stuck about 22 feet down; rescuers drill a second shaft next to the well and tunnel across through
// hard rock; firefighters, drillers, miners and neighbours take turns day and night; a microphone lets them hear her
// singing "Winnie the Pooh"; after 58 hours, on the third night, a paramedic brings her up into the lights, live on TV.
// Twist: she grew up, has children of her own and remembers none of it.
// Owner rules: she is a child, keep it gentle (the fall is NEVER shown: a ball left by the hole; no pain, no injuries; she
// is calm in the well, she sings; she comes up wrapped on a small board), the survivor is the hero, no logos (plain TV
// vans, plain fire engine, plain white ambulance with an orange stripe and NO red cross), no flags, no faces in the sky,
// no big centre counters, dense sets, hands touch. No Winnie the Pooh imagery (only small light notes for her song).
// Frame: luck_base.js. Sets: sets_ep23.js. Shot times are VOICE times; scene time = voice + O.
import * as THREE from 'three';
import { luckInit, V, ease, lerp, lv, clamp01, TENSE, CALM, JOY, SHOCK } from './luck_base.js';
import { makeYard23, YD, makeCut23, UG, makeTVRoom, TVR, drawTV, makeGarden23, pumpAll, rod23 } from './sets_ep23.js';
import { tmesh, G, rbox } from './toon.js';
import { put } from './sets_ep3.js';

export const DURATION = 77.5;
const L = (o) => ({ tint: [1, 1, 1], ...o });
const DAY = L({ key: [0.5, 0.8, 0.45], keyC: [1, 0.96, 0.86], shade: [0.6, 0.6, 0.7], rim: [1, 0.92, 0.8], fog: '#e2dacb', dens: 0.006, sky: ['#f2e8d8', '#a8cce4', '#4a88c4'], sun: [0.5, 0.5, -0.7] });
const NIGHT = L({ key: [0.2, 0.85, -0.45], keyC: [0.95, 0.92, 0.84], shade: [0.2, 0.24, 0.36], rim: [0.6, 0.72, 1], fog: '#141a28', dens: 0.012, sky: ['#2a3048', '#161c30', '#0a0e1a'], sun: [0.3, -0.3, -1] });
const LIGHTS = {
  yard: DAY,
  yardEve: L({ ...DAY, key: [0.8, 0.4, 0.4], keyC: [1, 0.84, 0.64], shade: [0.5, 0.46, 0.56], rim: [1, 0.8, 0.56], fog: '#e8d0b4', sky: ['#f8d8b0', '#d8b8b8', '#6a7aa8'], sun: [0.8, 0.12, -0.6] }),
  yardNight: NIGHT,
  cut: L({ ...DAY, key: [0.35, 0.65, 0.75], fog: '#e2dacb', dens: 0.004 }),
  cutNight: L({ ...NIGHT, key: [0.3, 0.6, 0.75], keyC: [0.92, 0.9, 0.86], shade: [0.34, 0.34, 0.46], fog: '#1a2030', dens: 0.006 }),
  tvroom: L({ key: [0.3, 0.5, -0.8], keyC: [0.78, 0.84, 1.0], shade: [0.32, 0.27, 0.3], rim: [1, 0.8, 0.55], fog: '#2a2420', dens: 0.01, sky: null }),
  garden: L({ key: [0.5, 0.8, 0.5], keyC: [1, 0.97, 0.9], shade: [0.6, 0.66, 0.72], rim: [1, 0.95, 0.85], fog: '#e0ecf0', dens: 0.006, sky: ['#f0f4f0', '#a8d0ec', '#3a84cc'], sun: [0.4, 0.6, -0.7] }),
};

export async function init(canvasEl, words) {
  const ctx = await luckInit(canvasEl, words, { DURATION });
  const { scene, K, O, place, face, fwdOf, rightOf, front, rel, walkTo, stand, seatAt, blinkAt } = ctx;
  const shot = ctx.shot;

  // ---------- sets ----------
  const yard = makeYard23(), cut = makeCut23(), tvroom = makeTVRoom(), garden = makeGarden23();
  const SETS = { yard, cut, tvroom, garden };
  Object.values(SETS).forEach((g) => scene.add(g));
  const YU = yard.userData, CU = cut.userData, TU = tvroom.userData, GU = garden.userData;

  // ---------- props ----------
  const ball = tmesh(G.sphere(0.1, 20, 14), '#e85a6a', { outline: 0.6 }); scene.add(ball);
  put(ball, tmesh(G.torus(0.1, 0.008), '#f2f0ea', { outline: 0.1 }), 0, 0, 0, 0.4, 0, 0);
  const bucket = tmesh(G.cyl(0.09, 0.07, 0.13, 14), '#3a8ad8', { outline: 0.5 }); scene.add(bucket);
  const torch = new THREE.Group(); scene.add(torch);
  put(torch, tmesh(G.cyl(0.025, 0.025, 0.2, 10), '#2a2a2e', { outline: 0.4 }), 0, 0, 0, Math.PI / 2, 0, 0); put(torch, tmesh(G.cyl(0.04, 0.03, 0.06, 12), '#2a2a2e', { outline: 0.4 }), 0, 0, 0.12, Math.PI / 2, 0, 0);
  put(torch, new THREE.Mesh(G.cyl(0.11, 0.035, 0.6, 16, 1, true), new THREE.MeshBasicMaterial({ color: '#fff4c8', transparent: true, opacity: 0.18, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })), 0, 0, 0.45, -Math.PI / 2, 0, 0);
  const table = new THREE.Group(); scene.add(table);
  put(table, tmesh(rbox(1.2, 0.05, 0.75, 0.02), '#d8d4c8', { outline: 0.6 }), 0, 0.88, 0); for (const sx of [-1, 1]) put(table, tmesh(G.box(0.05, 0.86, 0.6), '#8a8e94', { outline: 0.3 }), sx * 0.52, 0.43, 0);
  put(table, tmesh(G.box(0.62, 0.006, 0.45), '#f2f0e6', { outline: 0.2 }), 0, 0.91, 0);
  for (let i = 0; i < 4; i++) put(table, tmesh(G.box(0.5 - i * 0.1, 0.002, 0.012), '#3a4a6a', { outline: 0 }), -0.02, 0.915, -0.15 + i * 0.07);
  put(table, tmesh(G.box(0.012, 0.002, 0.28), '#d8452f', { outline: 0 }), 0.12, 0.915, 0.0); put(table, tmesh(G.box(0.16, 0.002, 0.012), '#d8452f', { outline: 0 }), 0.05, 0.915, 0.13);
  const board = new THREE.Group(); scene.add(board); // the small board she is strapped to, wrapped in a blanket
  put(board, tmesh(rbox(0.3, 0.86, 0.04, 0.03), '#e8a830', { outline: 0.5 }), 0, 0, 0);
  const wrap = tmesh(G.capsule(0.12, 0.38), '#f2eee4', { outline: 0.6 }); scene.add(wrap);
  for (const y of [-0.12, 0.08]) put(wrap, tmesh(G.torus(0.125, 0.012), '#3a6ab8', { outline: 0.1 }), 0, y, 0, Math.PI / 2, 0, 0);
  const hammer = new THREE.Group(); scene.add(hammer);
  put(hammer, tmesh(rbox(0.12, 0.12, 0.42, 0.03), '#c8a83a', { outline: 0.5 }), 0, 0, 0); put(hammer, tmesh(G.cyl(0.015, 0.015, 0.3, 8), '#6a6e74', { outline: 0.3 }), 0, 0, -0.36, Math.PI / 2, 0, 0);
  put(hammer, tmesh(G.cyl(0.015, 0.015, 0.3, 8), '#2a2a2e', { outline: 0.3 }), 0, 0, 0.24, 0, 0, Math.PI / 2);
  const pail = tmesh(G.cyl(0.13, 0.11, 0.24, 14), '#5a5e64', { outline: 0.5 }); scene.add(pail);
  const bit = new THREE.Group(); scene.add(bit);
  put(bit, tmesh(G.cyl(0.38, 0.4, 0.3, 20), '#4a4e54', { outline: 0.6 }), 0, 0.15, 0); for (let i = 0; i < 10; i++) put(bit, tmesh(G.cyl(0, 0.05, 0.08, 6), '#8a8e94', { outline: 0.3 }), Math.cos(i * 0.63) * 0.3, -0.03, Math.sin(i * 0.63) * 0.3, Math.PI, 0, 0);
  const bitRod = rod23(scene, 0.07, '#6a6e74', 0.4);
  const dust = new THREE.Group(); scene.add(dust);
  for (let i = 0; i < 16; i++) { const m = new THREE.Mesh(G.sphere(0.12, 10, 8), new THREE.MeshBasicMaterial({ color: '#c8b090', transparent: true, opacity: 0.5, depthWrite: false })); m.userData.a = i * 0.39; dust.add(m); }
  const sparks = new THREE.Group(); scene.add(sparks);
  for (let i = 0; i < 10; i++) { const m = new THREE.Mesh(G.sphere(0.015, 6, 4), new THREE.MeshBasicMaterial({ color: '#ffd890', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); m.userData.a = i * 0.7; sparks.add(m); }
  const plan = new THREE.Group(); scene.add(plan); // the plan: a dotted line down the second shaft and across to her
  for (let i = 0; i < 30; i++) put(plan, new THREE.Mesh(G.sphere(0.045, 8, 6), new THREE.MeshBasicMaterial({ color: '#fff4b0', transparent: true, depthWrite: false })), 0, 0, 0);
  const cable = rod23(scene, 0.015, '#2a2a2e', 0.2);
  const PROPS = [ball, bucket, torch, table, board, wrap, hammer, pail, bit, bitRod, dust, sparks, plan, cable];

  // ---------- people (stylised) ----------
  const toddler = (p, s = 0.62, hs = 1.45) => { p.root.scale.multiplyScalar(s); p.head.scale.setScalar(hs); return p; };
  const jess = toddler(ctx.person('jess', 'laura2', { shirt: '#f2a0b8', trousers: '#9ac0e0', shoes: '#f2f0ea', hair: '#c8a060', bun: false, pony: false, skirt: false }));
  const kidA = toddler(ctx.person('kidA', 'laura1', { shirt: '#f2c84a', trousers: '#4a6a9a', hair: '#5a3a22' }), 0.75, 1.3);
  const kidB = toddler(ctx.person('kidB', 'dadB', { kid: true, glasses: false, watch: false, shirt: '#3a8a5a', trousers: '#4a5260', hair: '#3a2418', age: 0 }), 0.72, 1.3);
  const kidC = toddler(ctx.person('kidC', 'laura2', { shirt: '#a84ab8', trousers: '#3a4a6a', hair: '#2a1a14', skin: '#a8724e', skinD: '#8a5a3a' }), 0.78, 1.3);
  const mum = ctx.person('mum', 'mumB', { shirt: '#4a8ab0', trousers: '#3a4a6a', jacket: null, hair: '#3a2418', age: 0, bun: false });
  const aunt = ctx.person('aunt', 'mumW', { shirt: '#e8dcc4', jacket: '#b86a5a', hair: '#7a5a3a', age: 0.2 });
  const fire1 = ctx.person('fire1', 'rescuer', { shirt: '#2a2a30', jacket: '#2a2a30', trousers: '#2a2a30', hardhat: '#e8c040', moustache: true, hair: '#5a3a28', skin: '#f0c8a8', skinD: '#d8a888' });
  const driller = ctx.person('driller', 'miner', { shirt: '#3a4a6a', trousers: '#3a4048', hardhat: '#f2f0ea', hair: '#4a3020', skin: '#e0b090', skinD: '#c89a78' });
  const miner = ctx.person('miner', 'miner', { shirt: '#6a7a5a', trousers: '#3e4048', hardhat: '#e8c040', hair: '#2a2426' });
  const neigh = ctx.person('neigh', 'mate', { shirt: '#d8c8a0', jacket: '#8a5a3a', trousers: '#3e5a7a', hardhat: '#f2f0ea', hair: '#6a4a30' });
  const medic = ctx.person('medic', 'rescuer', { shirt: '#2a3a5a', jacket: '#2a3a5a', trousers: '#2a3a5a', hardhat: '#f2f0ea', hair: '#4a3020', skin: '#f0c8a8', skinD: '#d8a888' });
  const jessA = ctx.person('jessA', 'mumB', { shirt: '#e88aa8', trousers: '#3a4a6a', jacket: null, hair: '#b08050', age: 0.15, bun: false });
  const girl = toddler(ctx.person('girl', 'laura1', { shirt: '#4ab0a8', trousers: '#e8d8c0', hair: '#b08050' }), 0.8, 1.25);
  const boy = toddler(ctx.person('boy', 'dadB', { kid: true, glasses: false, watch: false, shirt: '#e8743b', trousers: '#3a5a7a', hair: '#b08050', age: 0 }), 0.7, 1.3);
  const tvDad = ctx.person('tvDad', 'dadW', { shirt: '#c8b89a', jacket: null });
  const tvMum = ctx.person('tvMum', 'mumW', { jacket: '#7a5a8a', bun: false });
  const tvKid = toddler(ctx.person('tvKid', 'laura1', { shirt: '#d8452f', trousers: '#3a4a6a', hair: '#6a4a30' }), 0.85, 1.25);
  // headphones on the rescuer who listens at the well
  const phones = new THREE.Group(); neigh.head.add(phones);
  put(phones, tmesh(G.torus(0.2, 0.018, Math.PI), '#2a2a2e', { outline: 0.4 }), 0, 0.02, 0, 0, Math.PI / 2, 0);
  for (const s of [-1, 1]) put(phones, tmesh(G.cyl(0.07, 0.07, 0.05, 16), '#2a2a2e', { outline: 0.5 }), s * 0.19, -0.02, 0, 0, 0, Math.PI / 2);
  phones.visible = false;

  // ---------- helpers ----------
  const SC = (p) => p.root.scale.x;
  const kneelS = (p, x, z, ry, tv, seed, s = {}, y = 0) => { place(p, x, y - 0.25 * SC(p), z, ry); p.set({ sit: 0.55, knee: 1.05, hunch: 0.3, blink: blinkAt(tv, seed), ...CALM, ...s }); };
  const camAt = (pos, look, lens = 26, fstop = 4, focus = null) => ({ pos, look, lens, focus: focus || look, fstop });
  const camFace = (p, d, side = 0, up = 0, lens = 26, fstop = 2.8, lookUp = 0) => { const f = face(p); return { pos: front(p, d, side, up), look: f.clone().add(V(0, lookUp, 0)), lens, focus: f, fstop }; };
  const day = (tv) => { YU.rescue(false); YU.night(false); YU.swings.userData.sway(tv); pumpAll(yard, tv); };
  const rescueDay = (tv) => { YU.rescue(true); YU.night(false); pumpAll(yard, tv); YU.flash(tv); YU.rig.userData.set(0.5 + 0.3 * Math.sin(tv * 0.3), tv); };
  const rescueNight = (tv) => { YU.rescue(true); YU.night(true); YU.flash(tv); YU.rig.userData.set(0.7, tv); };
  const ballAt = (x, z) => { ball.visible = true; ball.position.set(x, 0.1, z); ball.rotation.set(0.3, 0.7, 0); };
  // Jessica in the yard: toddling (walk) with the ball held in both hands
  const toddle = (tv, x, z, ry, s = {}, walk = 0) => {
    stand(jess, x, z, ry, tv, 1, { ...JOY, mouthOpen: 0.35, ...s, walk, walkAmt: walk ? 0.5 : 0 });
    ball.visible = true; ball.position.copy(rel(jess, 0.14, 0, -0.06)); jess.set({ handR: 'open', handL: 'open' });
    jess.reach('R', ball.position.clone().addScaledVector(rightOf(jess), 0.085)); jess.reach('L', ball.position.clone().addScaledVector(rightOf(jess), -0.085));
    ball.position.copy(lv(jess.point('handR'), jess.point('handL'), 0.5)); K.face = face(jess);
  };
  // Jessica in the well (cutaway): small and calm, both hands on the well walls; mood: 'calm' | 'sing' | 'sleep'
  const inWell = (tv, mood = 'calm') => {
    const z = -UG.NOTCH / 2; stand(jess, 0, z, 0, tv, 1, { ...CALM, worry: 0.3, lookY: 0.25, ...(mood === 'sing' ? { mouth: 'open', mouthOpen: 0.3 + 0.2 * Math.abs(Math.sin(tv * 5)), worry: 0, brow: -0.1 } : mood === 'sleep' ? { eyeOpen: 0.05, blink: 0 } : {}) }, UG.STUCK_Y);
    jess.set({ handR: 'flat', handL: 'flat' });
    const hy = jess.point('chest').y + 0.13;
    jess.reach('R', V(-UG.WW / 2 + 0.012, hy, z), { fixed: true, quiet: true }); jess.reach('L', V(UG.WW / 2 - 0.012, hy, z), { fixed: true, quiet: true });
    K.face = face(jess); K.c = jess.point('chest');
  };
  const cutCam = (pos, look, lens = 24, fstop = 6) => camAt(pos, look, lens, fstop, look);
  const planDots = (k) => { plan.visible = true; const P = []; for (let i = 0; i < 20; i++) P.push(V(UG.SH_X, -0.4 - i * 0.37, 0.04)); for (let i = 0; i < 10; i++) P.push(V(UG.SH_X - 0.15 - i * 0.14, -7.32, 0.04)); plan.children.forEach((m, i) => { m.position.copy(P[i]); m.visible = i / plan.children.length < k; }); };
  const drillBit = (tv, floor) => { bit.visible = true; bit.position.set(UG.SH_X, floor, -0.17); bit.rotation.y = tv * 8; bitRod.visible = true; bitRod.userData.move(V(UG.SH_X, floor + 0.3, -0.17), V(UG.SH_X, 1.5, -0.17)); dust.visible = true; sparks.visible = true;
    dust.children.forEach((m) => { const a = m.userData.a + tv * 1.7, k = (tv * 0.8 + m.userData.a) % 1; m.position.set(UG.SH_X + Math.cos(a) * (0.25 + 0.2 * k), floor + 0.1 + k * 0.6, -0.17 + Math.sin(a) * 0.12 + 0.12); m.scale.setScalar(0.6 + k); m.material.opacity = 0.45 * (1 - k); });
    sparks.children.forEach((m) => { const a = m.userData.a + tv * 9, k = (tv * 3 + m.userData.a) % 1; m.position.set(UG.SH_X + Math.cos(a) * (0.38 + 0.25 * k), floor + 0.02 + 0.2 * k, -0.05 + Math.abs(Math.sin(a)) * 0.1); m.material.opacity = 1 - k; }); };
  const listenAt = (tv, s = {}) => { // the rescuer with headphones lies at the well mouth, the mic cable runs down
    kneelS(neigh, -0.62, 0.08, Math.PI / 2, tv, 4, { ...CALM, lookY: -0.5, ...s }); phones.visible = true;
    neigh.set({ handR: 'flat', handL: 'grip' }); neigh.reach('R', V(-0.2, 0.012, 0.2)); neigh.reach('L', neigh.head.localToWorld(V(-0.2, -0.02, 0.02)), { fixed: true, quiet: true });
    cable.visible = true; cable.userData.move(V(-0.45, 0.02, 0.45), V(0.0, 0.03, 0.0));
  };
  const planners = (tv) => {
    const T = V(-3.8, 0, 1.0); table.visible = true; table.position.copy(T); table.rotation.y = 0.2; table.updateMatrixWorld(true);
    const P = (x, z) => table.localToWorld(V(x, 0.915, z));
    stand(fire1, T.x - 0.2, T.z + 0.75, Math.PI - 0.1, tv, 3, { ...TENSE, lookY: -0.6 }); fire1.set({ handR: 'flat', handL: 'point' }); fire1.reach('R', P(-0.25, 0.18)); fire1.reach('L', P(0.08, 0.05));
    stand(driller, T.x + 0.85, T.z - 0.1, -Math.PI / 2 + 0.2, tv, 5, { ...TENSE, lookY: -0.6, talk: tv * 2, mouthOpen: 0.25 }); driller.set({ handR: 'flat', handL: 'flat' }); driller.reach('R', P(0.28, 0.15)); driller.reach('L', P(0.28, -0.15));
    stand(miner, T.x - 0.3, T.z - 0.75, 0.15, tv, 7, { ...TENSE, lookY: -0.6 }); miner.set({ handR: 'flat' }); miner.reach('R', P(-0.15, -0.18));
  };
  // the driller at the controls on the back of the truck (yard rig at YD.SHAFT, rotation 0)
  const atControls = (tv, s = {}) => {
    const o = YD.SHAFT; stand(driller, o.x + 2.0, o.z - 0.2, Math.PI, tv, 5, { ...TENSE, lookY: -0.3, ...s }, 1.5);
    driller.set({ handR: 'grip', handL: 'grip' }); driller.reach('R', V(o.x + 1.88, 2.1, -0.72)); driller.reach('L', V(o.x + 2.12, 2.1, -0.72));
  };
  // the paramedic comes up out of the second shaft holding her on the board against his chest
  const upAndOut = (tv, k, s = {}) => {
    const o = YD.SHAFT, y = lerp(-1.25, 0.05, ease(k)); stand(medic, o.x, o.z, Math.PI + 0.4, tv, 6, { ...CALM, lookY: -0.2, ...s }, y);
    const c = rel(medic, 0.17, 0, -0.12), f = fwdOf(medic);
    board.visible = true; board.position.copy(c); board.rotation.set(0, medic.root.rotation.y, 0); board.updateMatrixWorld(true);
    stand(jess, c.x + f.x * 0.09, c.z + f.z * 0.09, medic.root.rotation.y, tv, 1, { ...CALM, eyeOpen: 0.85, lookY: 0.4, lookX: 0.2, armR: 0, armL: 0 }, c.y - 0.42);
    wrap.visible = true; wrap.position.copy(jess.point('chest')).add(V(0, -0.2, 0)).addScaledVector(f, 0.01); wrap.rotation.set(0, 0, 0);
    medic.set({ handR: 'grip', handL: 'grip' }); medic.reach('R', board.localToWorld(V(-0.16, -0.05, 0.0)), { fixed: true, quiet: true }); medic.reach('L', board.localToWorld(V(0.16, 0.12, 0.0)), { fixed: true, quiet: true });
    cable.visible = true; cable.userData.move(rel(medic, 0, 0, 0.25), V(o.x + 0.4, 9.5, 0));
    K.face = face(jess); K.m = face(medic);
  };

  // ===== HOOK "She fell into a hole just eight inches wide...": the little pipe opening in the dry grass, a ball beside it
  const hookCast = (tv) => { day(tv); ballAt(0.3, 0.16); };
  const hookCam = () => camAt(V(0.42, 0.5, 0.62), V(0.05, 0.0, 0.02), 26, 3, V(0.05, 0.02, 0.05));
  shot(-1, 1.95, 'yard', 'yard', (tv) => hookCast(tv), () => hookCam(), { zm: { preset: 'craneDown', crane: -0.25, dolly: 0 } });
  // "...wide": the cut: the narrow well going down and down, and far below, a little girl, calm
  shot(1.95, 3.94, 'cut', 'cut', (tv) => { CU.dig(0, 0); CU.night(false); inWell(tv); },
    () => cutCam(V(0.55, -5.4, 2.6), V(0.05, -6.2, -0.17), 24, 4), { zm: { preset: 'pullReveal', dolly: -0.5 } });
  // "and the whole world held its breath.": the yard at night: floodlights, the rig, the crowd, the TV vans
  shot(3.94, 5.86, 'yard', 'yardNight', (tv) => { rescueNight(tv); },
    () => camAt(V(-8.5, 3.2, 14.5), V(1.0, 2.2, 0), 22, 8, V(1, 1, 0)), { zm: { preset: 'craneUp', crane: 0.25 } });

  // ===== "Jessica McClure.": the toddler in the sunny yard with her ball
  shot(5.86, 7.8, 'yard', 'yard', (tv, u) => { day(tv); toddle(tv, -1.4, 1.6, 0.4, { lookY: 0.15 }); },
    () => camFace(jess, 0.75, 0.1, 0.02, 28, 2.6, -0.02), { zm: { preset: 'pushFace', dolly: 0 } });
  // "Eighteen months old.": she toddles across the grass with it
  shot(7.8, 9.35, 'yard', 'yard', (tv, u) => { day(tv); const p = lv(V(-1.8, 0, 2.2), V(-1.0, 0, 1.4), u); toddle(tv, p.x, p.z, 2.4, { mouthOpen: 0.5 }, u * 3); },
    () => camAt(V(-2.6, 0.55, 0.6), V(-1.4, 0.45, 1.8), 26, 3, V(-1.4, 0.45, 1.8)), { zm: { preset: 'slideFaces', slide: 0.3, aim: 0.8, dolly: 0 } });
  // "Midland, Texas.": up and out: the yard, the houses, the flat land and the pump jacks
  shot(9.35, 11.3, 'yard', 'yard', (tv) => { day(tv); toddle(tv, -1.0, 1.4, 2.0); },
    () => camAt(V(4.5, 3.8, 12), V(-1.5, 1.5, -6), 22, 8, V(-1, 0.5, 1.4)), { zm: { preset: 'pullReveal', dolly: -0.15 } });
  // "October 1987.": the back porch, the swings moving in the breeze, the washing on the line
  shot(11.3, 13.15, 'yard', 'yard', (tv) => { day(tv); stand(aunt, -1.2, -8.7, 0.2, tv, 8, { ...JOY, mouthOpen: 0.2 }, 0.18); },
    () => camAt(V(2.5, 1.5, 3.5), V(-3.5, 1.3, -6.5), 24, 8, V(-3, 1, -5)), { zm: { preset: 'drift', push: -0.08 } });
  // "She's playing in her aunt's backyard with the other kids.": round Jessica, the kids at play
  const kids = (tv, s = {}) => {
    kneelS(kidA, -2.6, 0.5, 0.9, tv, 2, { ...JOY, lookY: -0.4, ...s });
    bucket.visible = true; bucket.position.copy(rel(kidA, 0.28, 0, -0.38)); bucket.position.y = 0.065; kidA.set({ handR: 'grip', handL: 'flat' }); kidA.reach('R', bucket.position.clone().add(V(0, 0.06, 0))); kidA.reach('L', V(bucket.position.x - 0.12, 0.012, bucket.position.z + 0.12));
    stand(kidB, -0.75, 0.35, -2.5, tv, 3, { ...JOY, mouthOpen: 0.4, ...s });
    stand(kidC, -2.9, 2.6, 2.3, tv, 5, { ...JOY, mouthOpen: 0.3, armR: 1.2, armL: 1.0, elbowR: 0.4, ...s });
  };
  shot(13.15, 15.95, 'yard', 'yard', (tv, u) => { day(tv); kids(tv); toddle(tv, -1.6, 1.7, -0.6 + 0.4 * u); },
    () => camAt(V(-0.2, 1.0, 3.6), V(-1.6, 0.55, 1.6), 24, 4, V(-1.6, 0.5, 1.7)), { zm: { preset: 'orbitHero', orbit: 20, dolly: 0 } });

  // ===== "In the grass there's an old well.": low through the dry grass towards the little round opening
  shot(15.95, 18.0, 'yard', 'yard', (tv) => { day(tv); kids(tv); toddle(tv, -1.6, 1.7, -0.3); },
    () => camAt(V(0.6, 0.36, 1.15), V(0, 0.02, 0), 26, 3, V(0, 0.03, 0)), { zm: { preset: 'pushFace', dolly: 0 } });
  // "The opening is tiny.": straight down on it
  shot(18.0, 19.5, 'yard', 'yard', (tv) => { day(tv); ballAt(0.3, 0.16); },
    () => camAt(V(0.04, 0.95, 0.12), V(0.04, 0, 0.0), 26, 4, V(0, 0, 0)), { zm: { preset: 'craneUp', crane: 0.3 } });
  // "Just eight inches across.": low beside it, the ball is about the same size as the hole
  shot(19.5, 21.35, 'yard', 'yard', (tv) => { day(tv); ballAt(0.3, 0.16); },
    () => camAt(V(0.2, 0.2, 0.75), V(0.12, 0.04, 0.05), 28, 3, V(0.12, 0.05, 0.05)), { zm: { preset: 'slideFaces', slide: 0.3, aim: 0.8, dolly: 0 } });
  // "And Jessica slips in.": the ball is left by the hole; across the yard the kids turn round (her fall is never shown)
  shot(21.35, 22.95, 'yard', 'yard', (tv, u) => { day(tv); ballAt(0.3, 0.16); kids(tv, { ...SHOCK, shock: 0.4, mouth: 'o', mouthOpen: 0.4, lookX: 0.4 }); },
    () => camAt(V(0.6, 0.3, -1.4), V(-1.4, 0.35, 2.2), 24, 5, V(0, 0.1, 0)), { zm: { preset: 'drift', push: -0.1 } });

  // ===== "She slides down twenty-two feet...": the cut: down the narrow well to her
  shot(22.95, 25.74, 'cut', 'cut', (tv) => { CU.dig(0, 0); CU.night(false); inWell(tv); },
    () => cutCam(V(0.6, -3.6, 4.4), V(0.0, -4.0, -0.17), 24, 6), { zm: { preset: 'craneDown', crane: -0.55 } });
  // "and gets stuck.": her face, a little scared, her hands on the walls
  shot(25.74, 26.6, 'cut', 'cut', (tv) => { CU.dig(0, 0); CU.night(false); inWell(tv, 'calm'); jess.set({ worry: 0.6, brow: 0.3 }); },
    () => cutCam(K.face.clone().add(V(0.12, 0.05, 0.55)), K.face.clone().add(V(0, -0.02, 0)), 28, 2.6), { zm: { preset: 'pushFace', dolly: 0 } });

  // ===== "Her mother hears her crying.": she runs across the yard and kneels at the hole
  const mumAtHole = (tv, s = {}) => {
    kneelS(mum, -0.55, 0.12, Math.PI / 2, tv, 2, { ...TENSE, worry: 0.8, lookY: -0.6, ...s }); mum.set({ handR: 'flat', handL: 'flat' });
    mum.reach('R', V(-0.18, 0.012, 0.22)); mum.reach('L', V(-0.18, 0.012, -0.2));
  };
  shot(26.6, 28.5, 'yard', 'yard', (tv, u) => {
    day(tv); kids(tv, { ...TENSE, lookX: 0.4 });
    if (u < 0.5) { walkTo(mum, V(-3.6, 0, -5.5), V(-0.8, 0, -0.4), u / 0.5, 9, { ...TENSE, worry: 0.8 }); mum.set({ walkAmt: 1.3 }); } else mumAtHole(tv);
  }, () => camAt(V(0.9, 0.95, 1.7), V(-0.7, 0.55, -0.6), 24, 5, V(-0.5, 0.5, -0.2)), { zm: { preset: 'pullReveal', dolly: -0.15 } });
  // "But nobody can reach her.": her arm in the opening up to the shoulder of her sleeve, no further
  shot(28.5, 30.0, 'yard', 'yard', (tv) => {
    day(tv); kneelS(mum, -0.42, 0.06, Math.PI / 2, tv, 2, { ...TENSE, worry: 0.9, lookY: -0.7, hunch: 0.7 }); mum.set({ handR: 'open', handL: 'flat' });
    mum.reach('R', V(-0.02, -0.02, 0.02)); mum.reach('L', V(-0.25, 0.012, -0.22));
    kneelS(aunt, 0.45, -0.35, -Math.PI / 2 - 0.5, tv, 8, { ...TENSE, worry: 0.7, lookY: -0.5 }); aunt.set({ handR: 'flat', handL: 'flat' }); aunt.reach('R', V(0.22, 0.012, -0.25)); aunt.reach('L', V(0.22, 0.012, -0.0));
  }, () => camAt(V(0.3, 0.55, 1.35), V(-0.15, 0.3, 0), 26, 3, V(-0.1, 0.2, 0)), { zm: { preset: 'slideFaces', slide: 0.3, aim: 0.8, dolly: 0 } });
  // "The hole is too narrow for anyone.": a firefighter shines a torch down the pipe
  shot(30.0, 32.2, 'yard', 'yard', (tv) => {
    day(tv); kneelS(fire1, 0.5, 0.18, -Math.PI / 2, tv, 3, { ...TENSE, lookY: -0.6, hunch: 0.6 });
    torch.visible = true; torch.position.set(0.18, 0.22, 0.04); torch.lookAt(0, -0.4, 0); torch.updateMatrixWorld(true);
    fire1.set({ handR: 'grip', handL: 'flat' }); fire1.reach('R', torch.localToWorld(V(0, 0, -0.03))); fire1.reach('L', V(0.32, 0.012, -0.12));
    stand(mum, -1.0, -0.8, 0.9, tv, 2, { ...TENSE, worry: 0.9, lookY: -0.4 }); mum.set({ handR: 'grip', handL: 'grip' }); const hp = rel(mum, 0.22, 0, 0.1); mum.reach('R', hp.clone().addScaledVector(rightOf(mum), 0.02)); mum.reach('L', hp.clone().addScaledVector(rightOf(mum), -0.02));
  }, () => camAt(V(0.05, 0.75, 1.3), V(0.25, 0.45, 0.05), 24, 3, V(0.3, 0.5, 0.1)), { zm: { preset: 'pushFace', dolly: 0 } });
  // "So the rescuers make a plan.": round a folding table with a sketch: the well, a second shaft, a tunnel
  shot(32.2, 34.1, 'yard', 'yard', (tv) => { rescueDay(tv); planners(tv); },
    () => camAt(V(-2.0, 1.75, 2.8), V(-3.8, 1.05, 0.9), 26, 4, V(-3.8, 1.0, 1.0)), { zm: { preset: 'slideFaces', slide: 0.35, dolly: 0 } });

  // ===== "Dig a second shaft right next to the well...": the cut, the second shaft goes down beside the well
  shot(34.1, 36.68, 'cut', 'cut', (tv, u) => { CU.dig(0.15 + 0.45 * ease(u), 0); CU.night(false); inWell(tv); planDots(0.66 * ease(u * 1.3)); },
    () => cutCam(V(1.4, -3.2, 6.8), V(0.8, -3.9, -0.17), 22, 8), { zm: { preset: 'pullReveal', dolly: -0.2 } });
  // "then tunnel across to her.": the dotted line turns along the bottom, towards her
  shot(36.68, 38.2, 'cut', 'cut', (tv, u) => { CU.dig(0.62, 0); CU.night(false); inWell(tv); planDots(0.66 + 0.34 * ease(u * 1.5)); },
    () => cutCam(V(0.9, -6.0, 3.0), V(0.8, -7.0, -0.17), 24, 5), { zm: { preset: 'craneDown', crane: -0.2 } });
  // "But under the grass is hard rock.": the drill bit grinds on the rock, dust and sparks
  shot(38.2, 40.4, 'cut', 'cut', (tv, u) => { const fl = CU.dig(0.62 + 0.04 * u, 0); CU.night(false); inWell(tv); drillBit(tv, fl); },
    () => cutCam(V(2.7, -4.2, 2.0), V(1.6, -4.85, -0.1), 24, 3), { zm: { preset: 'rushAtLens', dolly: 0.2 } });

  // ===== "Day and night,": the yard in the evening light, the rig working
  shot(40.4, 41.55, 'yard', 'yardEve', (tv) => { rescueDay(tv); atControls(tv); },
    () => camAt(V(7.5, 1.6, 9.5), V(1.5, 3.0, 0), 22, 8, V(2, 2, 0)), { zm: { preset: 'craneUp', crane: 0.3 } });
  // "firefighters,": the firefighter at the well mouth in the floodlights
  shot(41.55, 42.6, 'yard', 'yardNight', (tv) => { rescueNight(tv); kneelS(fire1, 0.5, 0.18, -Math.PI / 2, tv, 3, { ...TENSE, lookY: -0.1 }); fire1.set({ handR: 'flat', handL: 'flat' }); fire1.reach('R', V(0.3, 0.012, 0.25)); fire1.reach('L', V(0.3, 0.012, -0.2)); },
    () => camFace(fire1, 0.95, 0.25, -0.12, 26, 2.8, -0.04), { zm: { preset: 'pushFace', dolly: 0 } });
  // "drillers,": the driller at the controls on the back of the truck
  shot(42.6, 43.35, 'yard', 'yardNight', (tv) => { rescueNight(tv); atControls(tv); },
    () => { const f = face(driller); return camAt(V(YD.SHAFT.x + 0.8, 2.8, -1.75), f.clone().add(V(0, -0.15, 0)), 24, 3, f); }, { zm: { preset: 'slideFaces', slide: 0.3, dolly: 0 } });
  // "miners and neighbours take turns.": the cut at night: a miner with a jackhammer at the tunnel, a neighbour on the ladder
  const tunnelWork = (tv, k) => {
    CU.dig(1, k); CU.night(true); inWell(tv, 'sleep');
    const x0 = UG.WW / 2 + (UG.SH_X - UG.SW / 2 - UG.WW / 2) * (1 - k);
    kneelS(miner, UG.SH_X + 0.05, -0.17, -Math.PI / 2, tv, 7, { ...TENSE, lookY: -0.1, hunch: 0.6 }, -UG.SH_D);
    hammer.visible = true; hammer.position.set(x0 + 0.33, UG.TUN_Y0 + 0.35, -0.17); hammer.rotation.set(0, Math.PI / 2, 0); hammer.position.x += 0.01 * Math.sin(tv * 60); hammer.updateMatrixWorld(true);
    miner.set({ handR: 'grip', handL: 'grip' }); miner.reach('R', hammer.localToWorld(V(0.11, 0, 0.24))); miner.reach('L', hammer.localToWorld(V(-0.11, 0, 0.24)));
    stand(neigh, UG.SH_X + 0.15, -0.17, Math.PI / 2, tv, 4, { ...TENSE, lookY: -0.6 }, -4.3); phones.visible = false;
    neigh.set({ handR: 'grip', handL: 'grip' }); neigh.reach('L', V(UG.SH_X + UG.SW / 2 - 0.12, -3.0, -0.12));
    pail.visible = true; pail.position.copy(rel(neigh, 0.15, 0.2, -0.3)); neigh.reach('R', pail.position.clone().add(V(0, 0.13, 0)));
  };
  shot(43.35, 45.3, 'cut', 'cutNight', (tv, u) => { tunnelWork(tv, 0.55 + 0.1 * u); },
    () => cutCam(V(1.3, -6.3, 2.2), V(1.1, -6.6, -0.17), 24, 4), { zm: { preset: 'pullReveal', dolly: -0.35 } });

  // ===== "They lower a microphone into the well...": the mic on its cable goes down the pipe
  shot(45.3, 47.8, 'cut', 'cutNight', (tv, u) => { CU.dig(1, 0.7); CU.night(true); inWell(tv); CU.lower(lerp(-0.5, K.face.y + 0.32, ease(u)), tv); },
    () => cutCam(V(0.45, -4.5, 2.6), V(0.0, -5.2, -0.17), 24, 4), { zm: { preset: 'craneDown', crane: -0.4 } });
  // "and they hear her singing.": at the top, the rescuer with headphones; his face lights up
  shot(47.8, 48.95, 'yard', 'yardNight', (tv, u) => { rescueNight(tv); listenAt(tv, { ...JOY, mouthOpen: lerp(0.0, 0.4, ease(u * 2)), lookY: -0.3 }); },
    () => camFace(neigh, 0.85, -0.3, 0.05, 28, 2.6, -0.05), { zm: { preset: 'pushFace', dolly: 0 } });
  // "Winnie the Pooh.": down the well, she sings; little notes of light float up the pipe
  shot(48.95, 50.45, 'cut', 'cutNight', (tv) => { CU.dig(1, 0.75); CU.night(true); inWell(tv, 'sing'); CU.lower(K.face.y + 0.32, tv); CU.sing(tv, 1, K.face.clone().add(V(0, 0.1, 0))); },
    () => cutCam(K.face.clone().add(V(0.15, 0.25, 0.9)), K.face.clone().add(V(0, 0.25, 0)), 26, 3), { zm: { preset: 'pullReveal', dolly: -0.3 } });

  // ===== "One day." / "Two days.": the same view of the yard from the porch, day, then night
  const fromPorch = () => camAt(V(-3.0, 1.9, -6.6), V(1.0, 0.9, 1.5), 22, 8, V(1, 0.8, 0));
  shot(50.45, 51.2, 'yard', 'yardEve', (tv) => { rescueDay(tv); atControls(tv); }, () => fromPorch(), { zm: { preset: 'drift' } });
  shot(51.2, 52.6, 'yard', 'yardNight', (tv) => { rescueNight(tv); atControls(tv); listenAt(tv); }, () => fromPorch(), { zm: { preset: 'drift' } });
  // "Fifty-eight hours.": the people at the fence wait in the night
  shot(52.6, 54.7, 'yard', 'yardNight', (tv) => { rescueNight(tv); stand(mum, -1.4, 8.6, Math.PI - 0.2, tv, 2, { ...TENSE, worry: 0.8, lookY: -0.2 }); mum.set({ handR: 'grip', handL: 'grip' }); const hp = rel(mum, 0.2, 0, 0.14); mum.reach('R', hp.clone().addScaledVector(rightOf(mum), 0.02)); mum.reach('L', hp.clone().addScaledVector(rightOf(mum), -0.02)); },
    () => camAt(V(1.5, 1.3, 4.5), V(-1.2, 1.5, 10.5), 22, 6, V(-1.4, 1.4, 8.6)), { zm: { preset: 'craneUp', crane: 0.3 } });
  // "Then, on the third night,": her mother's face in the floodlights, waiting
  shot(54.7, 56.25, 'yard', 'yardNight', (tv) => { rescueNight(tv); stand(mum, -1.4, 8.6, Math.PI - 0.2, tv, 2, { ...TENSE, worry: 0.7, lookY: -0.1 }); mum.set({ handR: 'grip', handL: 'grip' }); const hp = rel(mum, 0.2, 0, 0.14); mum.reach('R', hp.clone().addScaledVector(rightOf(mum), 0.02)); mum.reach('L', hp.clone().addScaledVector(rightOf(mum), -0.02)); },
    () => camFace(mum, 0.9, 0.2, 0.05, 28, 2.6), { zm: { preset: 'pushFace', dolly: 0 } });

  // ===== "a paramedic squeezes through the tunnel...": the cut, the medic crawls along the tunnel to her
  shot(56.25, 58.7, 'cut', 'cutNight', (tv, u) => {
    CU.dig(1, 1); CU.night(true); inWell(tv, 'calm'); jess.set({ worry: 0, lookY: -0.4, mouth: 'line' }); CU.lower(K.face.y + 0.32, tv);
    const cx = lerp(1.05, 0.48, ease(u)), cy = UG.TUN_Y0 + 0.2;
    place(medic, 0, 0, 0, 0); medic.set({ blink: blinkAt(tv, 6), ...CALM, lookY: 0.6, knee: 1.5, walk: u * 2, walkAmt: 0.15 }); medic.root.rotation.set(Math.PI / 2 - 0.05, -Math.PI / 2, 0); medic.root.updateMatrixWorld(true);
    medic.root.position.add(V(cx, cy, -0.17).sub(medic.point('chest'))); medic.root.updateMatrixWorld(true);
    medic.set({ handR: 'flat', handL: 'flat' });
    const reachX = Math.max(0.1, cx - 0.42);
    if (u < 0.85) { medic.reach('R', V(reachX, UG.TUN_Y0 + 0.012, -0.1), { fixed: true, quiet: true }); medic.reach('L', V(reachX + 0.12 * Math.sin(tv * 4), UG.TUN_Y0 + 0.012, -0.25), { fixed: true, quiet: true }); }
    else { medic.set({ handR: 'open', handL: 'open' }); medic.reach('R', V(0.05, UG.STUCK_Y + 0.12, -0.12), { fixed: true, quiet: true }); medic.reach('L', V(-0.05, UG.STUCK_Y + 0.12, -0.22), { fixed: true, quiet: true }); }
  }, () => cutCam(V(0.7, -6.6, 2.2), V(0.55, -7.1, -0.17), 24, 3), { zm: { preset: 'slideFaces', slide: 0.3, dolly: 0 } });
  // "and slowly, slowly, brings her up into the lights.": out of the shaft in the floodlights, wrapped up on a little board
  shot(58.7, 61.65, 'yard', 'yardNight', (tv, u) => { rescueNight(tv); YU.rig.userData.rod.visible = false; upAndOut(tv, u); },
    () => camAt(V(YD.SHAFT.x - 0.9, 1.0, -2.6), V(YD.SHAFT.x - 0.1, 0.55, -0.2), 24, 3, V(YD.SHAFT.x - 0.1, 0.6, -0.3)), { zm: { preset: 'craneUp', crane: 0.25 } });

  // ===== "Millions are watching live on TV.": a living room, a family watching the rescue on a 1987 TV
  const tvFamily = (tv, s = {}) => {
    TU.screen.userData.k !== Math.floor(tv * 8) && (TU.screen.userData.k = Math.floor(tv * 8), TU.screen.userData.redraw((c) => drawTV(c, tv, 1)));
    seatAt(tvMum, -0.35, TVR.SOFA_Z + 0.05, Math.PI, TVR.SEAT_Y, tv, 3, { ...TENSE, worry: 0.6, lookY: -0.05, ...s });
    tvMum.set({ handR: 'grip', handL: 'grip' }); const hp = tvMum.point('face').addScaledVector(fwdOf(tvMum), 0.13).add(V(0, -0.1, 0)); tvMum.reach('R', hp.clone().addScaledVector(rightOf(tvMum), 0.02), { fixed: true }); tvMum.reach('L', hp.clone().addScaledVector(rightOf(tvMum), -0.02), { fixed: true });
    seatAt(tvDad, 0.4, TVR.SOFA_Z + 0.05, Math.PI, TVR.SEAT_Y, tv, 5, { ...TENSE, lookY: -0.05, ...s });
    tvDad.set({ handL: 'flat' }); tvDad.reach('L', tvMum.point('chest').addScaledVector(rightOf(tvMum), 0.15).add(V(0, 0.14, 0.02)), { fixed: true });
    kneelS(tvKid, 0.05, 0.25, Math.PI, tv, 7, { ...JOY, mouthOpen: 0.3, lookY: 0.1, ...s }); tvKid.set({ handR: 'flat', handL: 'flat' }); tvKid.reach('R', rel(tvKid, 0.22, 0.09, -0.32)); tvKid.reach('L', rel(tvKid, 0.22, -0.09, -0.32));
  };
  shot(61.65, 64.25, 'tvroom', 'tvroom', (tv) => tvFamily(tv),
    () => camAt(V(0.85, 1.75, 2.75), V(-0.1, 0.85, -1.6), 24, 5, V(0, 0.9, 1.0)), { zm: { preset: 'pullReveal', dolly: 0 } });
  // "And the crowd cheers.": at the fence, arms in the air
  shot(64.25, 65.75, 'yard', 'yardNight', (tv, u) => { rescueNight(tv); YU.cheer(tv, ease(u * 2)); stand(mum, -1.4, 8.6, Math.PI - 0.2, tv, 2, { ...JOY, mouthOpen: 0.6, armR: 2.6, armL: 2.6, elbowR: 0.3, elbowL: 0.3 }); },
    () => camAt(V(1.4, 1.5, 5.0), V(-1.3, 1.6, 10.2), 22, 6, V(-1.4, 1.6, 9.5)), { zm: { preset: 'rushAtLens', push: 0.35, dolly: 0.1 } });

  // ===== "And the twist?": years later: Jessica, grown up, in a sunny garden
  const family = (tv, s = {}) => {
    stand(jessA, 0, 0, 0.15, tv, 2, { ...JOY, mouthOpen: 0.35, ...s });
    stand(girl, 0.5, 0.25, 0.0, tv, 4, { ...JOY, mouthOpen: 0.4, lookX: -0.3, lookY: 0.3 });
    stand(boy, -0.55, 0.2, 0.3, tv, 6, { ...JOY, mouthOpen: 0.5, lookY: 0.4 });
    jessA.set({ handR: 'grip', handL: 'flat' }); jessA.reach('L', girl.point('chest').addScaledVector(rightOf(girl), -0.1).add(V(0, 0.12, -0.03)));
    const T = lv(jessA.point('chest'), boy.point('chest'), 0.5).add(V(0, -0.28, 0.08)); jessA.reach('R', T); boy.set({ handL: 'grip' }); boy.reach('L', T.clone().add(V(0.0, 0.0, 0.03)));
    GU.swings.userData.sway(tv);
  };
  shot(65.75, 67.2, 'garden', 'garden', (tv) => family(tv), () => camFace(jessA, 0.95, 0.1, 0.02, 28, 2.6), { zm: { preset: 'crashFace', dolly: 0 } });
  // "Jessica grew up and has children of her own...": the three of them on the lawn
  shot(67.2, 70.1, 'garden', 'garden', (tv) => family(tv), () => camAt(V(0.5, 1.15, 2.5), V(0, 0.9, 0), 24, 4, V(0, 1, 0)), { zm: { preset: 'pullReveal', dolly: -0.2 } });
  // "and she doesn't remember any of it.": she laughs and shrugs
  shot(70.1, 71.85, 'garden', 'garden', (tv) => family(tv, { mouthOpen: 0.5, brow: -0.3, lookX: -0.2 }), () => camFace(jessA, 1.0, -0.25, 0.0, 28, 2.6), { zm: { preset: 'pushFace', dolly: 0 } });
  // "Were you watching that night?": the TV in the living room, the rescue on the screen
  shot(71.85, 73.45, 'tvroom', 'tvroom', (tv) => tvFamily(tv),
    () => camAt(V(0.35, 0.98, -1.05), V(-0.08, 0.8, -2.1), 26, 3, V(-0.08, 0.8, -2.08)), { zm: { preset: 'drift', push: -0.08, dolly: 0 } });
  // "Tell me below.": Jessica looks into the lens
  shot(73.45, 74.65, 'garden', 'garden', (tv) => family(tv, { lookX: 0, lookY: 0, mouthOpen: 0.3 }), () => camFace(jessA, 1.3, 0.3, 0.0, 26, 2.8), { zm: { preset: 'slideFaces', slide: 0.25, dolly: 0 } });

  // ===== "Because this is the true story of...": back to the hole in the grass, blending into the hook framing (loop)
  const ENDK0 = 74.65;
  shot(74.65, DURATION - O + 0.01, 'yard', 'yard', (tv) => hookCast(tv),
    (tv) => { const h = hookCam(), w = ease(clamp01((tv - ENDK0) / 1.9)); const a = { pos: V(2.2, 2.4, 4.2), look: V(-0.2, 0.3, -0.5) }; return { pos: lv(a.pos, h.pos, w), look: lv(a.look, h.look, w), lens: lerp(22, 26, w), focus: V(0.05, 0.02, 0.05), fstop: lerp(6, 3, w) }; }, { zm: 'still' });

  const CARDS = [[11.5, 13.1, 'OCTOBER 1987'], [19.7, 21.3, '8 INCHES'], [23.2, 25.7, '22 FEET'], [52.7, 54.6, '58 HOURS'], [65.85, 67.0, 'THE TWIST']];
  const LOWER = [{ s: 6.9, e: 11.2, text: 'JESSICA McCLURE', sub: 'MIDLAND, TEXAS' }];

  return ctx.finish({
    SETS, PROPS, LIGHTS, CARDS, LOWER,
    reset: () => {
      YU.rescue(false); YU.night(false); YU.cheer(0, 0); YU.rig.userData.rod.visible = true;
      CU.dig(1, 0); CU.night(false); CU.lower(1, 0); CU.sing(0, 0, V(0, 0, 0)); phones.visible = false;
    },
  });
}
