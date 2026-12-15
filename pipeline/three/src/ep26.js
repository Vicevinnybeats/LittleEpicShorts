// Day 26 (~72.8 s): "She won the lottery... not once... but four times." Joan Ginther grew up in Bishop, a tiny farm town
// in Texas. 1993: a $5.4 million lotto jackpot (paid yearly). 2006: a $2 million scratch card. 2008: $3 million. 2010: a
// $50 scratch card, $10 million. Four wins, more than $20 million. Reporters came; newspapers called her the luckiest woman
// on Earth; she gave no interviews and never explained. Twist: two of the winning tickets came from the same little shop in
// her old hometown. "So how did she do it? Nobody knows. And she never said."
// Owner rules: facts only, NEVER a hint of cheating (she was never accused): the shop, the clerk and Joan are warm and
// ordinary, nobody whispers or points, no suspicious looks; the mystery is a friendly shrug. No lottery brand or logo (plain
// made-up cards with stars and coins, a plain draw on TV), no flags, no faces in the sky, no big centre counters, dense sets,
// hands touch. Frame: luck_base.js. Sets: sets_ep26.js (+ the living room from sets_ep23.js for 1993).
// Shot times are VOICE times; scene time = voice + O.
import * as THREE from 'three';
import { luckInit, V, ease, lerp, lv, clamp01, CALM, JOY, SHOCK } from './luck_base.js';
import { makeTown26, TOWN, makeStore26, SH, makeHouse26, HS, makeCard26, makePaper26, drawDraw26 } from './sets_ep26.js';
import { makeTVRoom, TVR } from './sets_ep23.js';
import { tmesh, G, rbox } from './toon.js';
import { put } from './sets_ep3.js';
import { part } from './layer.js';

export const DURATION = 72.8;
const L = (o) => ({ tint: [1, 1, 1], ...o });
const DAY = L({ key: [0.5, 0.8, 0.45], keyC: [1, 0.96, 0.86], shade: [0.6, 0.6, 0.7], rim: [1, 0.92, 0.8], fog: '#e8dcc4', dens: 0.006, sky: ['#f4e8d4', '#a8cce4', '#4a88c4'], sun: [0.5, 0.5, -0.7] });
const LIGHTS = {
  shop: L({ key: [0.3, 0.85, 0.45], keyC: [1, 0.95, 0.84], shade: [0.55, 0.5, 0.5], rim: [1, 0.88, 0.7], fog: '#d8c8a8', dens: 0.012, sky: null }),
  town: DAY,
  townEve: L({ ...DAY, key: [0.8, 0.35, 0.45], keyC: [1, 0.82, 0.6], shade: [0.5, 0.45, 0.56], rim: [1, 0.78, 0.5], fog: '#ecd0b0', sky: ['#f8d0a0', '#d8b0b0', '#6a7aa8'], sun: [0.8, 0.1, -0.6] }),
  townHot: L({ ...DAY, key: [0.35, 0.9, 0.35], keyC: [1, 0.98, 0.9], shade: [0.66, 0.64, 0.68], fog: '#f0e4cc', dens: 0.007, sky: ['#fff2dc', '#b8d8ec', '#5a98cc'] }),
  house: L({ ...DAY, fog: '#e4e0cc' }),
  houseEve: L({ ...DAY, key: [0.85, 0.3, 0.5], keyC: [1, 0.78, 0.55], shade: [0.48, 0.42, 0.55], rim: [1, 0.74, 0.46], fog: '#e8c8a4', sky: ['#f8c890', '#e0a0a0', '#5a6aa0'], sun: [0.8, 0.06, 0.6] }),
  tvroom: L({ key: [0.3, 0.6, -0.8], keyC: [0.9, 0.86, 0.95], shade: [0.4, 0.34, 0.36], rim: [1, 0.82, 0.6], fog: '#3a3028', dens: 0.01, sky: null }),
};

export async function init(canvasEl, words) {
  const ctx = await luckInit(canvasEl, words, { DURATION });
  const { scene, K, O, place, face, fwdOf, rightOf, front, rel, walkTo, stand, seatAt, blinkAt } = ctx;
  const shot = ctx.shot;

  // ---------- sets ----------
  const town = makeTown26(), store = makeStore26(), house = makeHouse26(), tvroom = makeTVRoom();
  const SETS = { town, store, house, tvroom };
  Object.values(SETS).forEach((g) => scene.add(g));
  const TU = town.userData, SU = store.userData, HU = house.userData, RU = tvroom.userData;

  // ---------- props ----------
  const card06 = makeCard26(0), card08 = makeCard26(1), card10 = makeCard26(2); card10.scale.setScalar(1.4);
  [card06, card08, card10].forEach((c) => scene.add(c));
  const coin = tmesh(G.cyl(0.013, 0.013, 0.003, 16), '#d8c890', { outline: 0.2 }); scene.add(coin);
  const slip = new THREE.Group(); scene.add(slip); // the 1993 lotto slip: a plain paper slip with six marked numbers
  { const p = part(-0.05, -0.08, 0.05, 0.08, 3000, (c) => { c.fillStyle = '#fbf6ea'; c.fillRect(-0.05, -0.08, 0.1, 0.16); c.fillStyle = '#e8a0a8'; c.fillRect(-0.05, 0.06, 0.1, 0.02); for (let i = 0; i < 42; i++) { const x = -0.04 + (i % 7) * 0.0133, y = 0.045 - Math.floor(i / 7) * 0.018; c.strokeStyle = '#e8a0a8'; c.lineWidth = 0.001; c.strokeRect(x - 0.004, y - 0.005, 0.008, 0.01); if ([6, 13, 18, 22, 30, 41].includes(i)) { c.fillStyle = '#1a1720'; c.fillRect(x - 0.0035, y - 0.0045, 0.007, 0.009); } } }, { fog: 0.2 }); slip.add(p); put(slip, tmesh(G.box(0.1, 0.16, 0.001), '#ece6d6', { outline: 0.1 }), 0, 0, -0.001); }
  const env = tmesh(G.box(0.22, 0.11, 0.006), '#f2eee4', { outline: 0.3 }); scene.add(env);
  put(env, tmesh(G.box(0.05, 0.03, 0.002), '#7a9ab0', { outline: 0 }), 0.07, 0.03, 0.004);
  const paper = makePaper26(); scene.add(paper);
  const can = new THREE.Group(); scene.add(can); // watering can: body, spout, handle (origin = the handle grip)
  put(can, tmesh(G.cyl(0.11, 0.12, 0.22, 16), '#4a8a7a', { outline: 0.5 }), 0, -0.16, 0); put(can, tmesh(G.cyl(0.015, 0.025, 0.36, 8), '#4a8a7a', { outline: 0.3 }), 0, -0.12, 0.22, 1.0, 0, 0);
  put(can, tmesh(G.torus(0.09, 0.014, Math.PI), '#3a7a6a', { outline: 0.3 }), 0, -0.05, -0.02, 0, Math.PI / 2, 0); put(can, tmesh(G.cyl(0.04, 0.03, 0.03, 10), '#3a7a6a', { outline: 0.2 }), 0, -0.02, 0.38, 1.0, 0, 0);
  const drops = new THREE.Group(); scene.add(drops); for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(G.sphere(0.012, 6, 4), new THREE.MeshBasicMaterial({ color: '#cfe8f8', transparent: true, opacity: 0.85, depthWrite: false })); m.userData.a = i / 14; drops.add(m); }
  const mic = new THREE.Group(); scene.add(mic); put(mic, tmesh(G.cyl(0.018, 0.014, 0.2, 10), '#2a2a2e', { outline: 0.3 }), 0, 0, 0, Math.PI / 2, 0, 0); put(mic, tmesh(G.sphere(0.035, 12, 8), '#4a4e54', { outline: 0.3 }), 0, 0, 0.12);
  const halos = new THREE.Group(); scene.add(halos); // soft gold glow under each winning ticket (the four wins)
  for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(G.cyl(0.12, 0.12, 0.002, 24), new THREE.MeshBasicMaterial({ color: '#ffd870', transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending })); halos.add(m); }
  const PROPS = [card06, card08, card10, coin, slip, env, paper, can, drops, mic, halos];

  // ---------- people (stylised) ----------
  const toddler = (p, s, hs) => { p.root.scale.multiplyScalar(s); p.head.scale.setScalar(hs); return p; };
  const joan = ctx.person('joan', 'mumW', { shirt: '#6a9ac0', jacket: '#d8c8a8', trousers: '#4a4a5a', skirt: false, hair: '#a8988a', age: 0.5, glasses: true, bun: false });
  const joan93 = ctx.person('joan93', 'mumW', { shirt: '#d86a8a', jacket: null, trousers: '#4a4a6a', hair: '#7a5a3a', age: 0.25, glasses: true, bun: false });
  const girl = toddler(ctx.person('girl', 'laura1', { shirt: '#e8a0b8', trousers: '#6a8ac8', hair: '#7a5a3a' }), 0.85, 1.25);
  const clerk = ctx.person('clerk', 'dadW', { shirt: '#c84a3a', jacket: null, hair: '#3a2a22', age: 0.3 });
  const townA = ctx.person('townA', 'dadB', { shirt: '#d8c8a0', jacket: '#8a5a3a', glasses: false, hair: '#b8b0a0', age: 0.6 });
  const townB = ctx.person('townB', 'mumB', { shirt: '#a84a6a', jacket: null, hair: '#c8c0b0', age: 0.6 });
  const rep = ctx.person('rep', 'clerk', { jacket: '#3a4a6a', tie: '#c84a3a', glasses: false, age: 0.2, hair: '#4a3020' });

  // ---------- helpers ----------
  const camAt = (pos, look, lens = 26, fstop = 4, focus = null) => ({ pos, look, lens, focus: focus || look, fstop });
  const camFace = (p, d, side = 0, up = 0, lens = 26, fstop = 2.8, lookUp = 0) => { const f = face(p); return { pos: front(p, d, side, up), look: f.clone().add(V(0, lookUp, 0)), lens, focus: f, fstop }; };
  const CY = SH.COUNTER_Y;
  // a card lying on the counter, face up, top towards the clerk
  const cardAt = (c, x, z) => { c.visible = true; c.position.set(x, CY + 0.003, z); c.rotation.set(-Math.PI / 2, 0, Math.PI); c.updateMatrixWorld(true); }; // top towards Joan: reads right way up from the clerk's side
  const spot = (c, i) => { const s = c.scale.x; return c.localToWorld(V((-0.027 + (i % 3) * 0.027), 0.008 - Math.floor(i / 3) * 0.03, 0.004 / s)); };
  const shopIn = (tv) => { SU.fan(tv); };
  const clerkAt = (tv, s = {}) => { stand(clerk, SH.CLERK.x, SH.CLERK.z, 0, tv, 5, { ...JOY, mouthOpen: 0.25, ...s }); clerk.set({ handR: 'flat', handL: 'flat' }); clerk.reach('R', V(SH.CLERK.x - 0.25, CY + 0.012, -1.3)); clerk.reach('L', V(SH.CLERK.x + 0.25, CY + 0.012, -1.3)); };
  // Joan scratches a card on the counter with a coin: k = how far (0..1)
  const scratch = (tv, c, k, s = {}) => {
    stand(joan, SH.BUYER.x, SH.BUYER.z, Math.PI, tv, 2, { ...CALM, lookY: -0.7, hunch: 0.25, ...s });
    cardAt(c, SH.CARD.x, SH.CARD.z); c.userData.set(k);
    const i = Math.min(5, Math.floor(k * 6)), f = k * 6 - i, p = spot(c, i).add(V(0.008 * Math.sin(tv * 26), 0.003, (f - 0.5) * 0.02 * c.scale.x));
    coin.visible = true; coin.position.copy(p); coin.rotation.set(0.25, 0, 0.1);
    joan.set({ handR: 'grip', handL: 'flat' }); joan.reach('R', p.clone().add(V(0.055, 0.03, 0.045)));
    joan.reach('L', c.position.clone().add(V(-0.14 * c.scale.x, 0.012, 0.05)));
    K.face = face(joan); K.c = c.position.clone();
  };
  // Joan holds a card up in both hands, face to the lens side (she faces -z, the card faces -z too)
  const showCard = (tv, c, s = {}, lit = 1) => {
    stand(joan, SH.BUYER.x, SH.BUYER.z, Math.PI, tv, 2, { ...JOY, ...s });
    const sc = c.scale.x; c.visible = true; c.userData.set(1, lit);
    c.position.copy(rel(joan, 0.32, 0, 0.2)); c.rotation.set(0, Math.PI, 0); c.rotateX(-0.2); c.updateMatrixWorld(true);
    joan.set({ handR: 'grip', handL: 'grip' });
    joan.reach('R', c.localToWorld(V(-0.045, -0.068, -0.004)).clone(), { fixed: true }); joan.reach('L', c.localToWorld(V(0.045, -0.068, -0.004)).clone(), { fixed: true });
    K.face = face(joan); K.c = c.position.clone(); void sc;
  };
  const mainStreet = (tv) => { TU.pump(tv); TU.press.visible = false; };
  const toShop = (tv, u, s = {}) => { const A = V(-6.5, 0.16, 1.2), B = V(TOWN.SHOP_DOOR.x + 0.4, 0.16, 0.7); walkTo(joan, A, B, Math.min(1, u), 8, { ...CALM, mouth: 'line', ...s }); joan.root.position.y = 0.16; joan.set({ walkAmt: 0.9 }); };
  const benchFolk = (tv, s = {}) => {
    seatAt(townA, -2.85, 0.62, 0.2, 0.51, tv, 7, { ...CALM, lookX: 0.4, ...s });
    seatAt(townB, -2.0, 0.62, -0.2, 0.51, tv, 8, { ...CALM, lookX: -0.4, ...s });
    townA.set({ handR: 'flat', handL: 'flat' }); townA.reach('R', rel(townA, 0.15, 0.12, -0.38), { fixed: true }); townA.reach('L', rel(townA, 0.15, -0.12, -0.38), { fixed: true });
  };
  const holdPaper = (p, tv) => { paper.visible = true; paper.scale.setScalar(0.85); paper.position.copy(rel(p, 0.36, 0, 0.02)); paper.rotation.set(0, p.root.rotation.y, 0); paper.rotateX(-0.25); paper.updateMatrixWorld(true);
    p.set({ handR: 'grip', handL: 'grip' }); p.reach('R', paper.localToWorld(V(-0.2, -0.05, 0.01)), { fixed: true }); p.reach('L', paper.localToWorld(V(0.2, -0.05, 0.01)), { fixed: true }); };
  const draw93 = (tv, n) => { const key = `${Math.floor(tv * 10)}_${n}`; if (RU.screen.userData.k !== key) { RU.screen.userData.k = key; RU.screen.userData.redraw((c) => drawDraw26(c, tv, n)); } };
  const sofa93 = (tv, s = {}, hands = 'slip') => {
    seatAt(joan93, 0.0, TVR.SOFA_Z + 0.05, Math.PI, TVR.SEAT_Y, tv, 3, { ...CALM, lookY: -0.05, ...s });
    if (hands === 'slip') { slip.visible = true; slip.position.copy(rel(joan93, 0.25, 0, -0.2)); slip.rotation.set(0, Math.PI, 0); slip.rotateX(0.5); slip.updateMatrixWorld(true); joan93.set({ handR: 'grip', handL: 'grip' }); joan93.reach('R', slip.localToWorld(V(-0.05, -0.04, 0)), { fixed: true }); joan93.reach('L', slip.localToWorld(V(0.05, -0.04, 0)), { fixed: true }); }
    else { const f = face(joan93), r = rightOf(joan93); joan93.set({ handR: 'flat', handL: 'flat' }); joan93.reach('R', f.clone().addScaledVector(r, 0.17).add(V(0, -0.1, 0)).addScaledVector(fwdOf(joan93), 0.06), { fixed: true }); joan93.reach('L', f.clone().addScaledVector(r, -0.17).add(V(0, -0.1, 0)).addScaledVector(fwdOf(joan93), 0.06), { fixed: true }); }
    K.face = face(joan93);
  };
  const porch = (tv, s = {}) => {
    HU.press.visible = false;
    const ch = HU.chair; ch.updateMatrixWorld(true);
    seatAt(joan, HS.CHAIR.x, HS.CHAIR.z, 0.35, HS.PORCH_Y + 0.54, tv, 2, { ...CALM, ...s });
    joan.set({ handR: 'flat', handL: 'flat' }); joan.reach('R', ch.localToWorld(V(-0.28, 0.69, 0.08)), { fixed: true }); joan.reach('L', ch.localToWorld(V(0.28, 0.69, 0.08)), { fixed: true });
    K.face = face(joan);
  };
  const fourOnCounter = (tv, n) => { // the four winning tickets laid out on the counter, lighting up one by one
    const xs = [-0.36, -0.12, 0.12, 0.38];
    slip.visible = true; slip.position.set(xs[0], CY + 0.003, -0.85); slip.rotation.set(-Math.PI / 2, 0, 0);
    cardAt(card06, xs[1], -0.85); cardAt(card08, xs[2], -0.85); cardAt(card10, xs[3], -0.86);
    card06.userData.set(1, n > 1 ? 1 : 0); card08.userData.set(1, n > 2 ? 1 : 0); card10.userData.set(1, n > 3 ? 1 : 0);
    halos.visible = true; halos.children.forEach((m, i) => { m.position.set(xs[i], CY + 0.002, -0.85); m.material.opacity = clamp01(n - i) * (0.4 + 0.1 * Math.sin(tv * 3 + i)); m.scale.setScalar(i === 3 ? 1.4 : 1); });
  };

  // ===== HOOK "She won the lottery...": a scratch card on the counter, a coin scratching the silver off
  const hookCast = (tv, k = 0.35) => { shopIn(tv); scratch(tv, card06, k); clerkAt(tv); };
  const hookCam = () => camAt(SH.CARD.clone().add(V(0.02, 0.44, -0.2)), SH.CARD.clone().add(V(0.0, 0, 0.0)), 28, 3.2, SH.CARD.clone());
  shot(-1, 1.55, 'store', 'shop', (tv, u) => hookCast(tv, 0.2 + 0.3 * u), () => hookCam(), { zm: { preset: 'craneDown', crane: -0.2, dolly: 0 } });
  // "not once...": she lifts the card, three gold stars in a row
  shot(1.55, 2.7, 'store', 'shop', (tv) => { shopIn(tv); showCard(tv, card06, { mouthOpen: 0.3 }); clerkAt(tv); },
    () => { const c = card06.position; return camAt(c.clone().add(V(0.1, 0.1, -0.55)), c.clone().add(V(0, 0.08, 0)), 26, 3, c); }, { zm: { preset: 'pullReveal', dolly: -0.2 } });
  // "but four times.": the four winning tickets on the counter, glowing one after another
  shot(2.7, 4.4, 'store', 'shop', (tv, u) => { shopIn(tv); fourOnCounter(tv, 1 + 3.2 * u); clerkAt(tv, { lookY: -0.6 }); },
    () => camAt(V(0.02, CY + 0.75, -0.45), V(0.02, CY, -0.86), 24, 4, V(0.02, CY, -0.86)), { zm: { preset: 'craneUp', crane: 0.3 } });

  // ===== "Joan Ginther.": her face in the shop, a quiet smile
  shot(4.4, 5.55, 'store', 'shop', (tv) => { shopIn(tv); stand(joan, SH.BUYER.x, SH.BUYER.z, Math.PI, tv, 2, { ...CALM, mouth: 'line', lookY: -0.05 }); joan.set({ handR: 'flat', handL: 'flat' }); joan.reach('R', V(SH.BUYER.x + 0.2, CY + 0.012, -0.72)); joan.reach('L', V(SH.BUYER.x - 0.2, CY + 0.012, -0.72)); },
    () => camFace(joan, 0.85, 0.15, 0.02, 28, 2.6), { zm: { preset: 'pushFace', dolly: 0 } });
  // "She grew up in Bishop,": a little girl leaning on the fence by the cotton fields
  shot(5.55, 7.2, 'town', 'town', (tv) => { mainStreet(tv); stand(girl, TOWN.GIRL.x, TOWN.GIRL.z + 0.15, 0, tv, 4, { ...JOY, mouthOpen: 0.25, lookY: 0.1 }); girl.set({ handR: 'flat', handL: 'flat' }); girl.reach('R', V(TOWN.GIRL.x - 0.18, 0.86, TOWN.FENCE_Z + 0.0)); girl.reach('L', V(TOWN.GIRL.x + 0.18, 0.86, TOWN.FENCE_Z + 0.0)); },
    () => { const f = face(girl); return camAt(f.clone().add(V(0.45, 0.25, 0.95)), f.clone().add(V(0.05, -0.08, 0)), 28, 2.8, f); }, { zm: { preset: 'slideFaces', slide: 0.3, dolly: 0 } });
  // "a tiny farm town in Texas.": up over main street: the little shop, the water tower, the grain elevator, the fields
  shot(7.2, 9.15, 'town', 'town', (tv) => { mainStreet(tv); toShop(tv, 0.2); },
    () => camAt(V(2, 8, 21), V(0, 3.0, -6), 22, 10, V(0, 2, 0)), { zm: { preset: 'craneUp', crane: 0.4 } });

  // ===== "1993.": a living room in 1993, the draw on the TV
  shot(9.15, 10.85, 'tvroom', 'tvroom', (tv) => { draw93(tv, 2); sofa93(tv, { ...CALM, mouth: 'line' }); },
    () => camAt(V(0.38, 1.3, 2.8), V(-0.1, 0.85, -1.4), 24, 5, V(0, 0.9, 1.3)), { zm: { preset: 'drift', push: -0.1, dolly: 0 } });
  // "Her first big win:": close on the TV, the drum turns, the balls come out one by one
  shot(10.85, 12.3, 'tvroom', 'tvroom', (tv, u) => { draw93(tv, 3 + Math.floor(u * 3.99)); sofa93(tv); },
    () => camAt(V(0.05, 0.85, -1.0), TVR.SCREEN.clone().add(V(-0.08, 0, 0)), 26, 4, TVR.SCREEN.clone()), { zm: { preset: 'rushAtLens', push: 0.35, dolly: 0 } });
  // "a lotto jackpot.": her face: hands to her cheeks, she can't believe it
  shot(12.3, 13.6, 'tvroom', 'tvroom', (tv) => { draw93(tv, 6); sofa93(tv, { ...SHOCK, shock: 0.5, mouthOpen: 0.5 }, 'cheeks'); },
    () => camFace(joan93, 0.85, -0.12, 0.0, 28, 2.6), { zm: { preset: 'crashFace', dolly: 0 } });
  // "Five point four million dollars.": the slip in her hands, she laughs
  shot(13.6, 16.1, 'tvroom', 'tvroom', (tv) => { draw93(tv, 6); sofa93(tv, { ...JOY, mouthOpen: 0.55, lookY: -0.4 }); },
    () => { const s = slip.position; return camAt(s.clone().add(V(0.25, 0.45, -0.6)), s.clone().add(V(0, 0.42, 0)), 26, 3.2, s); }, { zm: { preset: 'pullReveal', dolly: -0.2 } });   /* look higher: her face sat under the $5.4 MILLION title */
  // "She takes it in yearly payments.": at her mailbox, an envelope, year after year
  shot(16.1, 18.3, 'house', 'house', (tv, u) => {
    HU.press.visible = false; HU.light(false);
    const m = HS.MAILBOX; stand(joan, m.x - 0.05, m.z + 0.62, Math.PI, tv, 2, { ...JOY, mouthOpen: 0.25, lookY: -0.25 });
    HU.lid.position.set(0, 1.03, 0.28); HU.lid.rotation.set(Math.PI / 2, 0, 0);
    env.visible = true; env.position.copy(lv(m.clone().add(V(0, 1.15, 0.12)), rel(joan, 0.32, 0.05, -0.05), ease(clamp01(u * 1.6)))); env.rotation.set(-0.3, 0, 0.1);
    joan.set({ handR: 'grip', handL: 'flat' }); joan.reach('R', env.position.clone().add(V(0.08, 0.0, 0.02))); joan.reach('L', m.clone().add(V(-0.04, 1.27, -0.05)));
  }, () => camAt(V(HS.MAILBOX.x + 1.2, 1.5, HS.MAILBOX.z - 0.8), V(HS.MAILBOX.x, 1.3, HS.MAILBOX.z + 0.45), 26, 4, V(HS.MAILBOX.x, 1.35, HS.MAILBOX.z + 0.55)), { zm: { preset: 'slideFaces', slide: 0.3, dolly: 0 } });
  // "For most people, that would be the luck of a lifetime.": round her on main street, neighbours on the bench wave
  shot(18.3, 21.4, 'town', 'town', (tv, u) => { mainStreet(tv); benchFolk(tv, { ...JOY, mouthOpen: 0.3 }); const A = V(-6.0, 0.16, 1.3), B = V(-4.6, 0.16, 1.3); walkTo(joan, A, B, u, 6, { ...JOY, mouthOpen: 0.25, lookX: -0.3 }); joan.root.position.y = 0.16; joan.set({ walkAmt: 0.8 }); },
    () => camAt(V(-3.2, 1.5, 4.2), V(-5.0, 1.25, 1.2), 26, 4, V(-5.2, 1.2, 1.3)), { zm: { preset: 'orbitHero', orbit: 18, dolly: 0 } });

  // ===== "Thirteen years later.": her quiet house; up over the porch and the old oak
  shot(21.4, 23.1, 'house', 'house', (tv) => { porch(tv, { mouth: 'line', lookX: 0.2 }); HU.light(false); },
    () => camAt(V(-3.6, 1.9, 6.4), V(-1.2, 1.6, 0.6), 24, 6, V(-1.9, 1.5, 1.0)), { zm: { preset: 'craneUp', crane: 0.35 } });
  // "2006.": she walks into the little shop on main street
  shot(23.1, 24.35, 'town', 'town', (tv, u) => { mainStreet(tv); toShop(tv, 0.55 + 0.45 * u); },
    () => camAt(V(-1.5, 1.6, 6.6), V(0.4, 1.5, 0.4), 24, 6, V(0.5, 1.2, 0.8)), { zm: { preset: 'drift', push: -0.08 } });
  // "A scratch card.": the coin on the silver
  shot(24.35, 25.35, 'store', 'shop', (tv, u) => { shopIn(tv); scratch(tv, card06, 0.4 + 0.6 * u); clerkAt(tv, { lookY: -0.6 }); },
    () => camAt(SH.CARD.clone().add(V(-0.12, 0.4, -0.22)), SH.CARD.clone(), 28, 3, SH.CARD.clone()), { zm: { preset: 'pushFace', dolly: 0 } });
  // "Two million dollars.": her face, a hand over her mouth; the clerk grins
  shot(25.35, 26.8, 'store', 'shop', (tv) => { shopIn(tv); showCard(tv, card06, { ...SHOCK, shock: 0.4, mouthOpen: 0.45 }); clerkAt(tv, { mouthOpen: 0.55 }); },
    () => camAt(V(-0.75, 1.55, -1.35), V(-0.05, 1.45, -0.35), 26, 3.2, face(joan)), { zm: { preset: 'pullReveal', dolly: -0.2 } });
  // "2008.": the shop front in the evening light
  shot(26.8, 28.0, 'town', 'townEve', (tv, u) => { mainStreet(tv); toShop(tv, 0.6 + 0.4 * u); },
    () => camAt(V(-0.2, 2.6, 7.2), V(0.8, 1.4, 0.2), 24, 6, V(1.2, 1.2, 0.8)), { zm: { preset: 'craneDown', crane: -0.3 } });
  // "Another scratch card.": a purple card this time
  shot(28.0, 29.3, 'store', 'shop', (tv, u) => { shopIn(tv); scratch(tv, card08, 0.3 + 0.7 * u); clerkAt(tv, { lookY: -0.6 }); },
    () => camAt(SH.CARD.clone().add(V(0.14, 0.42, -0.2)), SH.CARD.clone().add(V(-0.02, 0, 0)), 28, 3, SH.CARD.clone()), { zm: { preset: 'slideFaces', slide: 0.2, dolly: 0 } });
  // "Three million.": she laughs and shakes her head, the clerk claps
  shot(29.3, 30.55, 'store', 'shop', (tv) => { shopIn(tv); showCard(tv, card08, { ...JOY, mouthOpen: 0.6, brow: -0.35 }); clerkAt(tv, { mouthOpen: 0.6 }); },
    () => camAt(V(0.7, 1.6, -1.45), V(0.0, 1.4, -0.4), 24, 4, face(joan)), { zm: { preset: 'pullReveal', dolly: -0.25 } });
  // "Then... the big one.": slowly towards the glass case of cards
  shot(30.55, 32.1, 'store', 'shop', (tv) => { shopIn(tv); clerkAt(tv, { lookY: -0.4 }); },
    () => camAt(SH.CASE.clone().add(V(0.35, 0.45, 0.75)), SH.CASE.clone().add(V(0, 0.12, 0)), 26, 3.5, SH.CASE.clone().add(V(0, 0.1, 0))), { zm: { preset: 'pushFace', dolly: 0 } });
  // "2010.": main street in the summer heat
  shot(32.1, 33.2, 'town', 'townHot', (tv, u) => { mainStreet(tv); toShop(tv, 0.75 + 0.25 * u); },
    () => camAt(V(-4.5, 1.2, 8.0), V(0.0, 2.2, 0.0), 22, 8, V(0.5, 1.5, 0.5)), { zm: { preset: 'craneUp', crane: 0.3 } });
  // "A fifty-dollar scratch card.": the big gold and black card, the coin goes fast
  shot(33.2, 35.2, 'store', 'shop', (tv, u) => { shopIn(tv); scratch(tv, card10, 0.1 + 0.9 * u, { lookY: -0.75 }); clerkAt(tv, { lookY: -0.6 }); },
    () => camAt(SH.CARD.clone().add(V(0.08, 0.5, -0.3)), SH.CARD.clone().add(V(0, 0, -0.03)), 26, 3, SH.CARD.clone()), { zm: { preset: 'rushAtLens', push: 0.3, dolly: 0 } });
  // "Ten million dollars.": she holds it up, stunned; the clerk's jaw drops (happily)
  shot(35.2, 36.9, 'store', 'shop', (tv) => { shopIn(tv); showCard(tv, card10, { ...SHOCK, mouthOpen: 0.55 }); clerkAt(tv, { ...SHOCK, shock: 0.3, mouthOpen: 0.5 }); },
    () => camAt(V(-0.55, 1.5, -1.45), V(0.0, 1.38, -0.35), 24, 3.5, face(joan)), { zm: { preset: 'pullReveal', dolly: -0.3 } });

  // ===== "Four wins.": the four tickets on the counter light up
  shot(36.9, 38.4, 'store', 'shop', (tv, u) => { shopIn(tv); fourOnCounter(tv, 4.2 * u); clerkAt(tv, { lookY: -0.6 }); },
    () => camAt(V(-0.45, CY + 0.32, -0.5), V(0.1, CY + 0.02, -0.86), 24, 4, V(0, CY, -0.86)), { zm: { preset: 'slideFaces', slide: 0.35, dolly: 0 } });
  // "More than twenty million dollars in total.": up and away from the counter, the whole little shop
  shot(38.4, 40.75, 'store', 'shop', (tv) => { shopIn(tv); fourOnCounter(tv, 4); clerkAt(tv, { lookY: -0.6 }); stand(joan, SH.BUYER.x + 0.1, SH.BUYER.z + 0.1, Math.PI, tv, 2, { ...JOY, mouthOpen: 0.35, lookY: -0.5 }); joan.set({ handR: 'flat', handL: 'flat' }); joan.reach('R', V(SH.BUYER.x + 0.35, CY + 0.012, -0.7)); joan.reach('L', V(SH.BUYER.x - 0.15, CY + 0.012, -0.7)); },
    () => camAt(V(1.2, 2.2, 1.2), V(0.0, 1.0, -0.9), 22, 6, V(0, 1, -0.8)), { zm: { preset: 'pullReveal', dolly: -0.3 } });
  // "People could hardly believe it.": the neighbours on the bench outside the shop, one with the paper
  shot(40.75, 42.55, 'town', 'town', (tv) => { mainStreet(tv); benchFolk(tv, { ...SHOCK, shock: 0.4, mouthOpen: 0.5, lookX: 0, lookY: 0 }); holdPaper(townB, tv); },
    () => camAt(V(-1.5, 1.2, 2.6), V(-2.45, 1.05, 0.6), 26, 3.5, V(-2.4, 1.0, 0.7)), { zm: { preset: 'slideFaces', slide: 0.3, dolly: 0 } });
  // "One lucky win is rare.": one card glowing in the glass case
  shot(42.55, 44.35, 'store', 'shop', (tv) => { shopIn(tv); clerkAt(tv, { lookY: -0.4 }); },
    () => camAt(SH.CASE.clone().add(V(-0.1, 0.42, 0.55)), SH.CASE.clone().add(V(-0.19, 0.08, -0.12)), 28, 3, SH.CASE.clone().add(V(-0.19, 0.08, -0.12))), { zm: { preset: 'pushFace', dolly: 0 } });
  // "Four is unheard of.": the four on the counter again, pulling away
  shot(44.35, 45.85, 'store', 'shop', (tv) => { shopIn(tv); fourOnCounter(tv, 4); clerkAt(tv, { ...JOY, mouthOpen: 0.4, lookY: -0.5 }); },
    () => camAt(V(0.15, CY + 0.45, -0.35), V(0.0, CY + 0.02, -0.86), 24, 4, V(0, CY, -0.86)), { zm: { preset: 'pullReveal', dolly: -0.25 } });

  // ===== "Reporters came to Bishop.": a TV van and cameras on main street, a reporter with a microphone
  const reporter = (tv, s = {}) => { stand(rep, -1.0, 1.6, 0.15, tv, 9, { ...CALM, talk: tv * 2.5, mouthOpen: 0.3, ...s }, 0.16); mic.visible = true; mic.position.copy(rel(rep, 0.25, 0.1, 0.12)); mic.lookAt(face(rep)); mic.updateMatrixWorld(true); rep.set({ handR: 'grip' }); rep.reach('R', mic.localToWorld(V(0, 0, -0.05))); };
  shot(45.85, 47.25, 'town', 'town', (tv) => { mainStreet(tv); TU.press.visible = true; reporter(tv); },
    () => camAt(V(2.5, 1.7, 6.0), V(-1.0, 1.8, 0.8), 24, 6, V(-1, 1.5, 1.6)), { zm: { preset: 'craneUp', crane: 0.3 } });
  // "Newspapers called her the luckiest woman on Earth.": the paper in the neighbour's hands, across the headline
  shot(47.25, 50.25, 'town', 'town', (tv) => { mainStreet(tv); benchFolk(tv, { ...CALM, lookY: -0.4 }); holdPaper(townB, tv); },
    () => { const p = paper.position; return camAt(p.clone().add(V(-0.25, 0.12, 0.6)), p.clone().add(V(0, 0.08, 0)), 28, 4, p); }, { zm: { preset: 'slideFaces', slide: 0.3, dolly: 0 } });
  // "But Joan didn't give interviews.": the press waits at her gate; on the porch she goes to her door
  shot(50.25, 52.1, 'house', 'house', (tv, u) => { HU.press.visible = true; HU.light(false); const A = V(-1.0, HS.PORCH_Y, 1.3), B = V(-0.1, HS.PORCH_Y, 0.55); walkTo(joan, A, B, u, 6, { ...CALM }); joan.root.position.y = HS.PORCH_Y; joan.set({ walkAmt: 0.7 }); },
    () => camAt(V(2.2, 1.7, 10.6), V(-0.3, 1.4, 1.0), 24, 6, V(-0.3, 1.2, 1.2)), { zm: { preset: 'slideFaces', slide: 0.25, dolly: 0 } });
  // "She didn't explain.": at the door she turns back, a polite little smile, her hand on the door frame
  shot(52.1, 53.3, 'house', 'house', (tv) => { HU.press.visible = true; HU.light(false); stand(joan, 0.12, 0.45, 0.15, tv, 2, { ...CALM, mouth: 'line', lookY: -0.05 }, HS.PORCH_Y); },
    () => camFace(joan, 1.0, 0.15, -0.05, 28, 2.6), { zm: { preset: 'pushFace', dolly: 0 } });
  // "She just kept living a quiet life.": a morning, she waters her flowers, the street is empty again
  shot(53.3, 55.75, 'house', 'house', (tv) => {
    HU.press.visible = false; HU.light(false); stand(joan, 3.3, 5.1, -Math.PI / 2 + 0.25, tv, 2, { ...CALM, mouth: 'line', lookY: -0.45 });
    can.visible = true; can.position.copy(rel(joan, 0.3, 0.12, -0.22)); can.rotation.set(0.35, joan.root.rotation.y, 0); can.updateMatrixWorld(true);
    joan.set({ handR: 'grip', handL: 'flat' }); joan.reach('R', can.position.clone()); joan.reach('L', can.localToWorld(V(0, -0.1, -0.12)));
    const sp = can.localToWorld(V(0, -0.05, 0.4)); drops.visible = true; drops.children.forEach((m) => { const k = (tv * 1.4 + m.userData.a) % 1; m.position.copy(sp).add(V(0.02 * Math.sin(m.userData.a * 20), -k * Math.max(0.05, sp.y - 0.2), 0.04 * k)); });
  }, () => camAt(V(1.2, 1.4, 6.6), V(3.0, 0.95, 5.1), 24, 5, V(3.1, 1.0, 5.1)), { zm: { preset: 'pullReveal', dolly: -0.2 } });

  // ===== "And the twist?": straight at the little shop's sign
  shot(55.75, 57.1, 'town', 'town', (tv) => { mainStreet(tv); }, () => camAt(V(0.6, 2.6, 4.5), V(0, 3.4, 0.0), 24, 4, V(0, 3.4, 0)), { zm: { preset: 'crashFace', dolly: 0 } });
  // "Two of those winning tickets came from the very same little shop...": down to the counter, two of the cards side by side, the friendly clerk
  shot(57.1, 60.35, 'store', 'shop', (tv) => { shopIn(tv); cardAt(card06, -0.12, -0.85); card06.userData.set(1, 1); cardAt(card10, 0.14, -0.86); card10.userData.set(1, 1); halos.visible = true; halos.children.forEach((m, i) => { m.visible = i < 2; m.position.set(i ? 0.14 : -0.12, CY + 0.002, -0.85); m.scale.setScalar(i ? 1.4 : 1); m.material.opacity = 0.4; }); clerkAt(tv, { mouth: 'line', lookY: -0.3 }); },
    () => camAt(V(0.0, 1.85, -0.05), V(0.05, 1.2, -1.15), 24, 4, V(0.05, 1.2, -1.1)), { zm: { preset: 'craneDown', crane: -0.3 } });
  // "in her old hometown.": out over main street, the shop, the water tower, the fields
  shot(60.35, 62.45, 'town', 'town', (tv) => { mainStreet(tv); toShop(tv, 0.3); }, () => camAt(V(2.5, 3.0, 9.0), V(0.0, 2.6, -2.0), 22, 10, V(0, 2, 0)), { zm: { preset: 'pullReveal', dolly: -0.2 } });

  // ===== "So how did she do it?": in her rocking chair on the porch at sunset
  shot(62.45, 64.2, 'house', 'houseEve', (tv) => { porch(tv, { mouth: 'line', lookX: 0.25, lookY: 0.05 }); HU.light(true); },
    () => camFace(joan, 1.2, -0.3, 0.05, 28, 2.8), { zm: { preset: 'slideFaces', slide: 0.3, dolly: 0 } });
  // "Nobody knows. And she never said.": a little smile to herself; the camera drifts back, the porch light on
  shot(64.2, 66.45, 'house', 'houseEve', (tv, u) => { porch(tv, { mouth: 'line', lookX: lerp(0.3, -0.1, ease(u)), brow: -0.15 }); HU.light(true); },
    () => camAt(V(-2.6, 1.5, 4.4), V(-1.9, 1.4, 1.0), 26, 4, V(-1.9, 1.4, 1.0)), { zm: { preset: 'drift', push: -0.12 } });
  // "Would you keep playing after your first win?": back in the shop, a new card in her hand, a look to the lens
  shot(66.45, 68.7, 'store', 'shop', (tv) => { shopIn(tv); showCard(tv, card06, { ...JOY, mouth: 'line', mouthOpen: 0.2, brow: -0.3 }, 0); card06.userData.set(0); clerkAt(tv); },
    () => camFace(joan, 0.9, 0.1, 0.0, 28, 2.6), { zm: { preset: 'pushFace', dolly: 0 } });
  // "Tell me below.": the clerk leans on the counter and smiles at the lens
  shot(68.7, 69.7, 'store', 'shop', (tv) => { shopIn(tv); clerkAt(tv, { mouth: 'line', mouthOpen: 0.3, lookY: 0 }); },
    () => camFace(clerk, 1.0, -0.2, 0.0, 28, 2.6), { zm: { preset: 'slideFaces', slide: 0.25, dolly: 0 } });

  // ===== "Because this is the true story of...": back to the card on the counter, blending into the hook framing (loop)
  const ENDK0 = 69.7;
  shot(69.7, DURATION - O + 0.01, 'store', 'shop', (tv) => hookCast(tv, 0.2),
    (tv) => { const h = hookCam(), w = ease(clamp01((tv - ENDK0) / 2.0)); const a = { pos: V(0.9, 1.75, -0.25), look: V(0.0, 1.05, -0.8) }; return { pos: lv(a.pos, h.pos, w), look: lv(a.look, h.look, w), lens: lerp(24, 28, w), focus: SH.CARD.clone(), fstop: lerp(5, 3.2, w) }; }, { zm: 'still' });

  const CARDS = [[9.3, 10.8, '1993'], [13.7, 16.0, '$5.4 MILLION'], [23.2, 24.3, '2006'], [25.45, 26.75, '$2 MILLION'], [26.9, 27.95, '2008'], [29.4, 30.5, '$3 MILLION'], [32.2, 33.15, '2010'], [35.3, 36.85, '$10 MILLION'], [37.7, 40.6, 'MORE THAN $20 MILLION'], [55.85, 57.0, 'THE TWIST']];
  const LOWER = [{ s: 4.5, e: 8.9, text: 'JOAN GINTHER', sub: 'BISHOP, TEXAS' }];

  return ctx.finish({
    SETS, PROPS, LIGHTS, CARDS, LOWER,
    reset: () => {
      TU.press.visible = false; HU.press.visible = false; HU.light(false);
      HU.lid.position.set(0, 1.15, 0.24); HU.lid.rotation.set(0, 0, 0);
      halos.children.forEach((m) => { m.visible = true; });
      [card06, card08, card10].forEach((c) => { c.rotation.set(0, 0, 0); });
    },
  });
}
