// Day 19 (~82 s): "His ship sank in the middle of the ocean. He floated alone for 133 days... on a tiny wooden raft. And he
// lived." Poon Lim, 24, a steward from China on a British cargo ship: November 1942, the Atlantic; a torpedo hits, the ship
// goes down in about two minutes; he jumps, swims, finds an empty raft (about 2.5 m) with biscuit tins, a water jug, flares
// and a torch; one knot in a rope for every day; food then water run out; rain caught in the canvas of his life jacket, a
// fishhook from the torch spring, fish, seabirds, once a small shark; a ship passes and sails on; planes circle, a storm
// hides him; day 133: three fishermen near the coast of Brazil lift him off the raft; 9 kg lost, alive. Twist: "I hope no
// one will ever have to break that record." Rules: no flags / insignia / ship names / logos, the torpedo is only a spray
// column and a flash at the hull far away, nobody else from the ship is shown in the water, no gore (the shark is a grey
// shape by the raft, the bird is only reached for), stylised likeness, hands touch, dense sets.
// Frame: luck_b.js. Sets: sets_ep19.js + sets_ep3.js (ocean, liner). Shot times are VOICE times; scene time = voice + O.
import * as THREE from 'three';
import { tmesh, G } from './toon.js';
import { put, seaY, floatBoat, oceanHoles, makeLiner, makeGulls } from './sets_ep3.js';
import { makeRain, makeStormClouds } from './sets_ep4.js';
import { luckInit, V, ease, lerp, lv, clamp01, TENSE, CALM, JOY, SHOCK } from './luck_b.js';
import { makeRaft19, RF, makeFreighter, makeFreighterDeck, DK, makeFishBoat, FB, makeCoast19, makePatrolPlane, makeFish, makeShark, makeSeabird, makeOpenSea } from './sets_ep19.js';

export const DURATION = 82.5;
const L = (o) => ({ tint: [1, 1, 1], sea: 'day', amp: 0.3, ...o });
const LIGHTS = {
  day: L({ key: [0.4, 0.8, 0.3], keyC: [1, 0.97, 0.9], shade: [0.55, 0.64, 0.78], rim: [1, 0.95, 0.85], fog: '#d8e2e8', dens: 0.0012, sky: ['#eef2f2', '#a8cce4', '#4a86bc'], sun: [0.4, 0.5, -0.7] }),
  grey: L({ key: [0.3, 0.9, 0.3], keyC: [0.9, 0.92, 0.94], shade: [0.5, 0.55, 0.64], rim: [0.95, 0.95, 1], fog: '#b8c0c8', dens: 0.0018, sky: ['#c8ced4', '#9aa6b2', '#6a7686'], sun: [0.3, -0.2, -1], amp: 0.45 }),
  noon: L({ key: [0.1, 1, 0.15], keyC: [1, 0.95, 0.8], shade: [0.6, 0.6, 0.66], rim: [1, 0.92, 0.75], fog: '#e8e4d4', dens: 0.0012, sky: ['#f4eedc', '#b8d4e4', '#5a92c4'], sun: [0.1, 0.9, -0.3], tint: [1.04, 1.0, 0.94] }),
  rain: L({ key: [0.3, 0.9, 0.3], keyC: [0.8, 0.84, 0.9], shade: [0.42, 0.48, 0.58], rim: [0.85, 0.9, 1], fog: '#8a949e', dens: 0.006, sky: ['#9aa2ac', '#7a848e', '#5a646e'], sun: [0.3, -0.2, -1], sea: 'night', amp: 0.45 }),
  storm: L({ key: [0.3, 1, 0.2], keyC: [0.62, 0.68, 0.78], shade: [0.22, 0.26, 0.34], rim: [0.75, 0.85, 1], fog: '#3a424c', dens: 0.006, sky: ['#4a525e', '#343a46', '#1e2228'], sun: [0.3, -0.3, -1], sea: 'night', amp: 0.9 }),
  golden: L({ key: [-0.6, 0.4, 0.55], keyC: [1, 0.86, 0.66], shade: [0.52, 0.5, 0.66], rim: [1, 0.78, 0.55], fog: '#d8b896', dens: 0.0016, sky: ['#f6c89e', '#e2aaa0', '#6a7aa6'], sun: [-0.6, 0.12, -0.6], sea: 'dawn' }),
  dusk: L({ key: [-0.6, 0.3, 0.5], keyC: [1, 0.78, 0.62], shade: [0.4, 0.38, 0.55], rim: [1, 0.7, 0.5], fog: '#a890a0', dens: 0.002, sky: ['#f0b890', '#a888a8', '#3a4a7a'], sun: [-0.6, 0.06, -0.6], sea: 'dawn' }),
  morning: L({ key: [-0.5, 0.55, 0.6], keyC: [1, 0.93, 0.8], shade: [0.5, 0.56, 0.66], rim: [1, 0.88, 0.7], fog: '#d8dcd0', dens: 0.0014, sky: ['#f4e8d8', '#a8cce4', '#4a86bc'], sun: [-0.5, 0.25, -0.7] }),
};

export async function init(canvasEl, words) {
  const ctx = await luckInit(canvasEl, words, { DURATION });
  const { scene, K, place, face, fwdOf, rightOf, front, rel, walkTo, stand, kneel, seatAt, blinkAt } = ctx;

  // ---------- sets ----------
  const SETS = { sea: makeOpenSea(), deck: makeFreighterDeck() };
  Object.values(SETS).forEach((g) => scene.add(g));
  const OCEANS = [SETS.sea.userData.ocean, SETS.deck.userData.ocean];
  const ocean = SETS.sea.userData.ocean;
  // ---------- props ----------
  const RG = makeRaft19(); scene.add(RG); const RU = RG.userData;
  const ship = makeFreighter(); scene.add(ship);
  const ship2 = makeLiner({ L: 110, B: 15, funnels: 1, funnel: '#7a3a2a', ol: 3, seed: 23 }); scene.add(ship2);
  const fboat = makeFishBoat(); scene.add(fboat);
  const coast = makeCoast19(); scene.add(coast);
  const plane = makePatrolPlane(); scene.add(plane);
  const storm = makeStormClouds(191, 26, 420, 90); scene.add(storm);
  const rain = makeRain(2200, [30, 22, 30], 19); scene.add(rain);
  const gulls = makeGulls(6, 19); scene.add(gulls);
  const fish = makeFish(); scene.add(fish);
  const shark = makeShark(); scene.add(shark);
  const bird = makeSeabird(); scene.add(bird);
  // the torpedo hit: a white spray column and foam at the hull, far away (no fire, nobody shown)
  const spray = new THREE.Group(); for (let i = 0; i < 14; i++) put(spray, tmesh(G.sphere(1, 12, 8), '#f4f6f6', { outline: 0.6 }), Math.sin(i * 2.3) * 3, i * 2.4, Math.cos(i * 1.7) * 2, 0, 0, 0, 3 + (i % 3), 3 + (i % 4), 3 + (i % 3)); scene.add(spray);
  // small props: a tray with two cups, a biscuit tin and the torch in his hands, a coil of spring wire, the fishing line
  const tray = new THREE.Group(); put(tray, tmesh(G.box(0.42, 0.02, 0.3), '#b8b8b0', { outline: 0.4 }), 0, 0, 0); for (const x of [-0.1, 0.1]) put(tray, tmesh(G.cyl(0.04, 0.035, 0.08, 12), '#f4f0e6', { outline: 0.3 }), x, 0.05, 0); scene.add(tray);
  const tin = new THREE.Group(); put(tin, tmesh(G.cyl(0.07, 0.07, 0.12, 12), '#b8b8b0', { outline: 0.3 }), 0, 0, 0); scene.add(tin);
  const torch = new THREE.Group(); put(torch, tmesh(G.cyl(0.03, 0.03, 0.2, 10), '#3a4048', { outline: 0.3 }), 0, 0, 0, 0, 0, Math.PI / 2); put(torch, tmesh(G.cyl(0.042, 0.03, 0.05, 10), '#c8c8c0', { outline: 0.3 }), 0.12, 0, 0, 0, 0, Math.PI / 2); scene.add(torch);
  const wire = new THREE.Group(); put(wire, tmesh(G.torus(0.025, 0.004, Math.PI * 1.4), '#d8d8d0', { outline: 0.15 }), 0, 0, 0); put(wire, tmesh(G.cyl(0.004, 0.004, 0.07, 6), '#d8d8d0', { outline: 0.15 }), 0.025, 0.035, 0); scene.add(wire);
  const lineGeo = new THREE.BufferGeometry().setFromPoints([V(0, 0, 0), V(0, 1, 0)]); const line = new THREE.Line(lineGeo, new THREE.LineBasicMaterial({ color: '#2a2420' })); line.frustumCulled = false; scene.add(line);
  const setLine = (a, b) => { line.visible = true; lineGeo.setFromPoints([a, b]); };
  const PROPS = [RG, ship, ship2, fboat, coast, plane, storm, rain, gulls, fish, shark, bird, spray, tray, tin, torch, wire, line];

  // ---------- people ----------
  const limD = { shirt: '#f2efe6', trousers: '#3a4752', shoes: '#2a2420', hair: '#1d1a24', jacket: null, briefcase: false, watch: false, age: 0 };
  const lim = ctx.person('lim', 'tsutomu', limD); // on the ship, then jumping and swimming
  const rawD = { ...limD, shirt: '#ddd4bc', trousers: '#4a5560', shoes: '#c89a70', hair: '#262028' }; // on the raft: barefoot, faded
  const limR = ctx.person('limR', 'tsutomu', rawD); RG.add(limR.root); // parented to the raft so he rides the swell with it
  const limS = ctx.person('limS', 'tsutomu', { ...rawD, shirt: '#d2c8ae' }); // day 133: with the fishermen
  const limJ = ctx.person('limJ', 'tsutomu', { ...limD, jacket: '#f2efe6', age: 0.05 }); // later, healthy, in his steward jacket
  const c1 = ctx.person('c1', 'seaman', { flatcap: null });
  const c2 = ctx.person('c2', 'cook', {});
  const rep = ctx.person('rep', 'reporter', {});
  const tan = { skin: '#b07850', skinD: '#8e5e3c' };
  const f1 = ctx.person('f1', 'farmer', { ...tan, shirt: '#e8dcc0', apron: null, fedora: '#d8c08a', straw: true, trousers: '#3e5a7a' });
  const f2 = ctx.person('f2', 'villager2', { ...tan, jacket: null, shirt: '#6a8aa0', scarf: null, flatcap: null, fedora: '#c8b080', straw: true, hair: '#1a1416' });
  const f3 = ctx.person('f3', 'crew', { ...tan, shirt: '#c8885a', trousers: '#4a4a52', jacket: null, hair: '#2a2024' });

  // ---------- helpers ----------
  const cam = (target, off, lens = 26, fstop = 3, lookOff = null) => ({ pos: target.clone().add(off), look: lookOff ? target.clone().add(lookOff) : target.clone(), lens, focus: target, fstop });
  const camP = (p, d, side = 0, up = 0, lens = 26, fstop = 2.8, lookUp = 0) => { const f = face(p); return { pos: front(p, d, side, up), look: f.clone().add(V(0, lookUp, 0)), lens, focus: f, fstop }; };
  let AMP = 0.3;
  const RW = (x, y, z) => RG.localToWorld(V(x, y, z));
  // the raft rides the swell at (x, z); its deck stays level enough for him to kneel and stand on
  const raftAt = (tv, x = 0, z = 0, k = {}) => { RG.visible = true; const y = seaY(x, z, tv, AMP); RG.position.set(x, y - 0.06, z); RG.rotation.set(0.03 * Math.sin(tv * 0.9) * (AMP / 0.3), 0, 0.04 * Math.sin(tv * 1.1) * (AMP / 0.3)); RG.updateMatrixWorld(true); RU.knotsN(k.knots ?? 20); RU.food(k.food ?? 1); RU.canvas.visible = !!k.canvas; };
  const kneelR = (tv, x, z, ry, s = {}) => { kneel(limR, x, z, ry, tv, 2, { ...CALM, ...s }, RF.DECK_Y); limR.root.updateMatrixWorld(true); K.face = face(limR); };
  const standR = (tv, x, z, ry, s = {}) => { stand(limR, x, z, ry, tv, 2, { ...CALM, ...s }, RF.DECK_Y); limR.root.updateMatrixWorld(true); K.face = face(limR); };
  const lieR = (tv, x, z, ry, s = {}) => { place(limR, x, RF.DECK_Y + 0.12, z, ry); limR.root.rotation.set(-1.4, ry, 0); limR.set({ blink: blinkAt(tv, 2), ...CALM, armR: 0.3, armL: 0.3, ...s }); limR.root.updateMatrixWorld(true); K.face = face(limR); };
  // the freighter: x, z, heading, sinking k (0 afloat .. 1 almost gone, bow first)
  const shipAt = (x, z, ry, k = 0, tv = 0) => { ship.visible = true; ship.rotation.order = 'YXZ'; ship.position.set(x, -k * 12 + 0.3 * Math.sin(tv * 0.5), z); ship.rotation.set(-0.42 * ease(k), ry, 0.08 * k); ship.updateMatrixWorld(true); };
  const fboatAt = (tv, x, z, ry) => { floatBoat(fboat, x, z, ry, tv, AMP); fboat.userData.sail.rotation.y = 0.05 * Math.sin(tv); };
  const FBW = (i) => fboat.localToWorld(FB.BENCH[i].clone());
  const planeAt = (tv, c, r, y) => { plane.visible = true; const a = tv * 0.35; plane.position.set(c.x + Math.cos(a) * r, y, c.z + Math.sin(a) * r); plane.rotation.set(0, Math.atan2(-Math.sin(a), Math.cos(a)), -0.3); plane.userData.spin(tv); plane.updateMatrixWorld(true); };
  const swim = (p, x, z, ry, tv, s = {}) => { place(p, x, 0, z, ry); p.root.position.y = seaY(x, z, tv, AMP) - 0.12; p.root.rotation.set(1.3, ry, 0.12 * Math.sin(tv * 3)); p.set({ blink: blinkAt(tv, 1), ...TENSE, lookY: 0.9, ...s }); p.root.updateMatrixWorld(true);
    const h = p.point('head'), f = fwdOf(p); p.set({ handR: 'open', handL: 'open' }); p.reach('R', h.clone().addScaledVector(f, 0.35 + 0.15 * Math.sin(tv * 4)).addScaledVector(rightOf(p), 0.22).add(V(0, -0.1, 0)), { fixed: true }); p.reach('L', h.clone().addScaledVector(f, 0.35 - 0.15 * Math.sin(tv * 4)).addScaledVector(rightOf(p), -0.22).add(V(0, -0.1, 0)), { fixed: true }); K.face = face(p); };

  // ---------- shots ----------
  const { shot } = ctx;
  // ===== HOOK "His ship sank": low over the water, the freighter going down bow first, very close
  const sinkHook = (tv, u) => { shipAt(60, -170, 1.1, 0.55 + u * 0.15, tv); K.s = V(60, 8, -170); };
  shot(-1, 1.5, 'sea', 'grey', sinkHook, () => ({ pos: V(10, 2.4, -60), look: V(60, 6, -170), lens: 24, focus: V(60, 6, -170), fstop: 10 }), { zm: { preset: 'rushAtLens' } });
  // "in the middle of the ocean.": very high and wide, the sinking ship tiny in endless grey water
  shot(1.5, 2.92, 'sea', 'grey', (tv, u) => { shipAt(60, -170, 1.1, 0.72 + u * 0.08, tv); },
    () => ({ pos: V(-120, 160, 150), look: V(60, 0, -170), lens: 24, focus: V(60, 0, -170), fstop: 12 }), { zm: { preset: 'pullReveal', dolly: -0.2 } });
  // "He floated alone": close, his face on the raft, sun-squint
  shot(2.92, 4.3, 'sea', 'noon', (tv) => { raftAt(tv, 0, 0, { knots: 30 }); kneelR(tv, 0.3, 0.35, Math.PI + 0.3, { ...TENSE, eyeOpen: 0.6, lookY: 0.15, lookX: 0.2 }); },
    () => camP(limR, 1.2, 0.3, 0.05, 30, 2.4), { zm: { preset: 'pushFace' } });
  // "for one hundred and thirty-three days...": top-down, the raft turning slowly, the knotted rope along the edge
  shot(4.3, 6.16, 'sea', 'noon', (tv) => { raftAt(tv, 0, 0, { knots: 40 }); kneelR(tv, 0.3, 0.35, Math.PI + 0.3, { ...TENSE, lookY: 0.4 }); K.r = RW(0, 0.4, 0); },
    () => ({ pos: K.r.clone().add(V(0.2, 7, 0.1)), look: K.r, lens: 24, focus: K.r, fstop: 6 }), { zm: { preset: 'topDownSpin' } });
  // "on a tiny wooden raft.": crane up and away, the raft small in the swell
  shot(6.16, 8.01, 'sea', 'noon', (tv) => { raftAt(tv, 0, 0, { knots: 40 }); kneelR(tv, 0.3, 0.35, Math.PI + 0.3, { ...TENSE, lookY: 0.2 }); K.r = RW(0, 0.6, 0); },
    () => cam(K.r, V(-4, 3, 6), 24, 6), { zm: { preset: 'craneUp', dist: 10 } });
  // "And he lived.": low, he stands on the raft against the sky
  shot(8.01, 9.7, 'sea', 'morning', (tv) => { raftAt(tv, 0, 0, { knots: 40 }); standR(tv, 0.2, 0.2, Math.PI - 0.4, { ...CALM, lookY: 0.15, eyeOpen: 0.9 }); },
    () => cam(K.face, V(1.4, -1.6, -2.2), 22, 4, V(0, -0.2, 0)), { zm: { preset: 'groundLookUp' } });
  // ===== CONTEXT "November 1942.": the freighter steaming through a grey sea, gulls
  const steam = (tv) => { shipAt(0, -60 - tv * 4, 0, 0, tv); gulls.visible = true; gulls.position.set(10, 30, -100 - tv * 4); if (gulls.userData.update) gulls.userData.update(tv); };
  shot(9.7, 11.28, 'sea', 'grey', (tv) => steam(tv), () => cam(V(0, 10, -100 - 10.5 * 4), V(70, 14, 90), 24, 10), { zm: { preset: 'drift' } });
  // "The Atlantic Ocean.": high and wide, the lone ship in the endless sea
  shot(11.28, 12.98, 'sea', 'grey', (tv) => steam(tv), () => cam(V(0, 0, -100 - 12 * 4), V(-160, 140, 200), 24, 12), { zm: { preset: 'pullReveal', dolly: -0.15 } });
  // "Poon Lim, twenty-four,": on deck with a tray of tea, smiling
  const trayWalk = (p, x, z, ry, tv, s = {}) => { const t = rel(p, 0.3, 0, -0.12); tray.visible = true; tray.position.copy(t); tray.rotation.set(0, p.root.rotation.y, 0); p.set({ handR: 'grip', handL: 'grip' }); p.reach('R', t.clone().addScaledVector(rightOf(p), 0.2)); p.reach('L', t.clone().addScaledVector(rightOf(p), -0.2)); };
  shot(12.98, 14.34, 'deck', 'grey', (tv) => { stand(lim, 2.2, 3.5, Math.PI + 0.2, tv, 1, { ...JOY, mouthOpen: 0.3, lookY: 0.05 }); trayWalk(lim, 0, 0, 0, tv); },
    () => camP(lim, 1.4, -0.35, 0.05, 30, 2.6), { zm: { preset: 'pushFace' } });
  // "a steward from China,": he walks the deck with the tray, a seaman nods to him
  shot(14.34, 15.7, 'deck', 'grey', (tv, u) => { walkTo(lim, V(2.4, 0, 3.8), V(2.0, 0, 1.6), u, 6, { ...JOY, lookX: 0.35 }); trayWalk(lim, 0, 0, 0, tv); stand(c1, 0.9, 1.4, 0.9, tv, 5, { ...JOY, lookX: -0.2 }); K.f = lv(face(lim), face(c1), 0.5); },
    () => cam(K.f, V(2.0, 0.1, -2.4), 24, 3.5), { zm: { preset: 'slideFaces' } });
  // "works on a British cargo ship.": crane up over the deck: hatches, mast, the sea all round
  shot(15.7, 17.76, 'deck', 'grey', (tv, u) => { walkTo(lim, V(2.0, 0, 1.4), V(1.8, 0, -0.6), u, 6, CALM); trayWalk(lim, 0, 0, 0, tv); stand(c2, -2.6, -6.5, 0.4, tv, 6, CALM); K.f = face(lim); },
    () => cam(K.f, V(3, 2.2, 6), 22, 8, V(0, 0, -3)), { zm: { preset: 'craneUp', dist: 14 } });
  // ===== "Then a torpedo": at the rail, he looks out at the sea; something is wrong
  const atRail = (p, z, tv, s = {}) => { stand(p, DK.RAIL - 0.42, z, Math.PI / 2, tv, 1, { ...TENSE, ...s }); p.set({ handR: 'grip', handL: 'grip' }); p.reach('R', V(DK.RAIL - 0.04, 1.1, z + 0.28)); p.reach('L', V(DK.RAIL - 0.04, 1.1, z - 0.28)); K.face = face(p); };
  shot(17.76, 18.9, 'deck', 'grey', (tv) => atRail(lim, 4.5, tv, { lookY: -0.2, lookX: -0.3 }),
    () => camP(lim, 1.3, 0.4, 0.0, 30, 2.4), { zm: { preset: 'pushFace' } });
  // "hits.": far away from the sea: a white column of spray at the hull, a flash
  shot(18.9, 19.7, 'sea', 'grey', (tv, u) => { shipAt(0, -200, 1.2, 0, tv); const h = ship.localToWorld(V(9, 2, 8)); spray.visible = true; spray.position.copy(h); spray.scale.setScalar(0.3 + ease(u * 2) * 1.0); K.k = Math.max(0, 1 - (tv - 18.95) / 0.35); },
    () => ({ ...cam(V(0, 10, -200), V(150, 8, 160), 24, 10), flashWhite: K.k * 0.45, shake: 0.004 * K.k }), { zm: { preset: 'crashFace', push: 0.35 } });
  // "The ship goes down": the deck leans, he holds on to the rail
  shot(19.7, 21.1, 'deck', 'grey', (tv, u) => atRail(lim, 4.5, tv, { ...SHOCK, lookY: -0.1 }),
    (tv, u) => ({ ...cam(face(lim), V(-2.4, 0.4, 2.6), 22, 3.5, V(0.6, -0.2, 0)), roll: -0.08 - 0.1 * u, shake: 0.002 }), { zm: { preset: 'drift' } });
  // "in about two minutes.": wide, the ship slides under bow first
  shot(21.1, 22.45, 'sea', 'grey', (tv, u) => shipAt(0, -200, 1.2, 0.2 + 0.5 * u, tv),
    () => cam(V(0, 4, -200), V(140, 22, 150), 24, 10), { zm: { preset: 'pullReveal', dolly: -0.2 } });
  // "Poon Lim jumps.": off the rail, down toward the water
  shot(22.45, 23.67, 'deck', 'grey', (tv, u) => { const y = 1.0 - 9.2 * u * u; place(lim, DK.RAIL + 0.3 + 1.6 * u, 0, 4.5, Math.PI / 2); lim.root.position.y = y; lim.root.rotation.set(0.35 + 0.5 * u, Math.PI / 2, 0); lim.set({ ...SHOCK, sit: 0.25, knee: 0.7, armR: 2.5, armL: 2.5, elbowR: 0.2, elbowL: 0.2, handR: 'open', handL: 'open', lookY: -0.4 }); lim.root.updateMatrixWorld(true); K.face = face(lim); },
    () => ({ pos: K.face.clone().add(V(-1.6, 2.2, 1.8)), look: K.face, lens: 22, focus: K.face, fstop: 4 }), { zm: { preset: 'followFall' } });
  // "He swims...": in the swell, the ship's stern behind him
  shot(23.67, 24.49, 'sea', 'grey', (tv, u) => { swim(lim, 0, 4 - u * 1.2, Math.PI, tv); shipAt(40, -150, 1.2, 0.85, tv); },
    () => cam(K.face, V(1.6, 0.5, -2.6), 24, 4, V(0, -0.1, 0)), { zm: { preset: 'drift' } });
  // "and finds an empty life raft.": his hands grab the edge of the empty raft
  shot(24.49, 26.47, 'sea', 'grey', (tv, u) => { raftAt(tv, 0, 0, { knots: 0 }); place(lim, 0.1, 0, 1.95, Math.PI); lim.root.position.y = seaY(0.1, 1.95, tv, AMP) - 1.15; lim.root.rotation.set(0.35, Math.PI, 0); lim.set({ blink: blinkAt(tv, 1), ...TENSE, lookY: 0.3, eyeOpen: 1.1 }); lim.root.updateMatrixWorld(true); const e = RW(0.0, RF.DECK_Y + 0.02, 1.2); lim.set({ handR: 'grip', handL: 'grip' }); lim.reach('R', e.clone().add(V(0.25, 0, 0))); lim.reach('L', e.clone().add(V(-0.25, 0, 0))); K.face = face(lim); },
    () => ({ pos: RW(1.3, 1.3, 2.9), look: K.face.clone().add(V(0, 0, -0.4)), lens: 26, focus: K.face, fstop: 3 }), { zm: { preset: 'pushFace' } });
  // "About two and a half metres wide.": up and away, him on his knees in the middle of the little square raft
  shot(26.47, 28.09, 'sea', 'grey', (tv) => { raftAt(tv, 0, 0, { knots: 0 }); kneelR(tv, 0.2, 0.5, Math.PI, { ...TENSE, lookY: -0.3 }); K.r = RW(0, 0.5, 0); },
    () => cam(K.r, V(1.2, 3.2, 3.2), 22, 6), { zm: { preset: 'craneUp', dist: 6 } });
  // "On it: tins of biscuits, a jug of water,": by the locker, his hand on the jug, the tins
  const atLocker = (tv, s = {}) => { kneelR(tv, -0.35, -0.25, Math.PI + 0.7, { ...CALM, lookY: -0.4, lookX: 0.1, ...s }); };
  shot(28.09, 30.78, 'sea', 'day', (tv) => { raftAt(tv, 0, 0, { knots: 1 }); atLocker(tv); limR.set({ handR: 'grip' }); limR.reach('R', RW(RF.JUG.x + 0.08, RF.DECK_Y + 0.3, RF.JUG.z + 0.05)); K.face = face(limR); K.l = RW(RF.LOCKER.x, 0.7, RF.LOCKER.z); },
    () => ({ pos: K.l.clone().add(V(-0.7, 0.8, -1.3)), look: lv(K.l, K.face, 0.55), lens: 24, focus: K.face, fstop: 3.5 }), { zm: { preset: 'drift' } });
  // "some flares, a torch.": he holds up the torch and looks at it
  shot(30.78, 32.47, 'sea', 'day', (tv) => { raftAt(tv, 0, 0, { knots: 1 }); atLocker(tv, { lookY: 0.05, lookX: -0.15 }); const t = rel(limR, 0.32, 0.02, 0.12); torch.visible = true; torch.position.copy(t); torch.rotation.set(0, limR.root.rotation.y + Math.PI / 2, 0.3); limR.set({ handR: 'grip' }); limR.reach('R', t, { fixed: true }); },
    () => camP(limR, 1.1, -0.3, 0.0, 30, 2.6), { zm: { preset: 'pushFace' } });
  // "He counts the days.": he ties a knot in the rope at the front edge
  const knotting = (tv, n, s = {}) => { const kx = -1.0 + Math.min(n, 39) * 0.05; kneelR(tv, Math.max(-0.75, Math.min(0.75, kx)), 0.72, 0, { ...CALM, hunch: 0.6, lookY: -0.55, ...s }); const k = RW(kx, RF.ROPE[0].y, RF.ROPE[0].z); limR.set({ handR: 'grip', handL: 'grip' }); limR.reach('R', k.clone().add(V(-0.05, 0.02, 0))); limR.reach('L', k.clone().add(V(0.07, 0.02, 0))); K.k = k; K.face = face(limR); };
  shot(32.47, 33.77, 'sea', 'day', (tv) => { raftAt(tv, 0, 0, { knots: 5 }); knotting(tv, 5); },
    () => ({ pos: K.k.clone().add(V(0.6, 0.55, 0.9)), look: lv(K.k, K.face, 0.4), lens: 26, focus: K.k, fstop: 3 }), { zm: { preset: 'drift' } });
  // "One knot in a rope for every day.": pull back, knots appear one by one along the rope
  shot(33.77, 35.78, 'sea', 'day', (tv, u) => { const n = 6 + Math.floor(u * 26); raftAt(tv, 0, 0, { knots: n }); knotting(tv, n); },
    () => ({ pos: K.k.clone().add(V(0.3, 1.3, 1.6)), look: K.k.clone().add(V(0.4, 0, -0.5)), lens: 24, focus: K.k, fstop: 4 }), { zm: { preset: 'pullReveal', dolly: -0.2 } });
  // "Then the food runs out.": he turns an empty tin upside down
  shot(35.78, 37.48, 'sea', 'noon', (tv) => { raftAt(tv, 0, 0, { knots: 33, food: 0 }); atLocker(tv, { ...TENSE, lookY: -0.1 }); const t = rel(limR, 0.3, 0.0, 0.05); tin.visible = true; tin.position.copy(t); tin.rotation.set(Math.PI * 0.85, 0, 0); limR.set({ handR: 'grip', handL: 'grip' }); limR.reach('R', t.clone().addScaledVector(rightOf(limR), 0.07), { fixed: true }); limR.reach('L', t.clone().addScaledVector(rightOf(limR), -0.07), { fixed: true }); },
    () => camP(limR, 1.2, 0.35, 0.0, 30, 2.6), { zm: { preset: 'pushFace' } });
  // "Then the water.": high behind him, the jug on its side, the sun hard on the sea
  shot(37.48, 38.54, 'sea', 'noon', (tv) => { raftAt(tv, 0, 0, { knots: 33, food: 0 }); kneelR(tv, 0.3, 0.3, Math.PI + 0.3, { ...TENSE, hunch: 0.5, lookY: -0.3 }); K.r = RW(0, 0.6, 0); },
    () => cam(K.r, V(-2.2, 2.4, 3.2), 24, 5), { zm: { preset: 'craneUp', dist: 6 } });
  // "So he learns.": low, his face set, determined
  shot(38.54, 39.78, 'sea', 'day', (tv) => { raftAt(tv, 0, 0, { knots: 34, food: 0 }); kneelR(tv, 0.3, 0.3, Math.PI + 0.3, { brow: 0.25, worry: 0.1, mouth: 'line', lookY: 0.2 }); },
    () => cam(K.face, V(0.5, -0.7, -1.4), 24, 3, V(0, -0.05, 0)), { zm: { preset: 'groundLookUp' } });
  // "He catches rain in the canvas of his life jacket.": the canvas spread as a dish, rain, his face up to the sky
  shot(39.78, 42.51, 'sea', 'rain', (tv) => { raftAt(tv, 0, 0, { knots: 36, food: 0, canvas: true }); kneelR(tv, RF.CANVAS.x, RF.CANVAS.z + 0.62, Math.PI, { ...CALM, lookY: 0.8, mouth: 'open', mouthOpen: 0.35, eyeOpen: 0.5 });
    const ry = RF.DECK_Y + 0.77; limR.set({ handR: 'grip', handL: 'grip' }); limR.reach('R', RW(RF.CANVAS.x - 0.2, ry, RF.CANVAS.z + 0.31), { fixed: true }); limR.reach('L', RW(RF.CANVAS.x + 0.2, ry, RF.CANVAS.z + 0.31), { fixed: true }); rain.userData.update(tv, K.face, 1); },
    () => cam(K.face, V(1.0, 0.2, -1.6), 24, 3.5, V(0, -0.25, 0.2)), { zm: { preset: 'pullReveal', dolly: -0.2 } });
  // "He turns the spring of the torch into a fishhook.": close on his hands bending the wire, the open torch on his knee
  shot(42.51, 45.15, 'sea', 'day', (tv) => { raftAt(tv, 0, 0, { knots: 40, food: 0 }); kneelR(tv, 0.3, 0.3, Math.PI + 0.3, { ...CALM, brow: 0.2, lookY: -0.55 }); const w = rel(limR, 0.3, 0.0, -0.1); wire.visible = true; wire.position.copy(w); wire.rotation.set(0.3, limR.root.rotation.y, tv * 0.4); limR.set({ handR: 'grip', handL: 'grip' }); limR.reach('R', w.clone().addScaledVector(rightOf(limR), 0.045), { fixed: true }); limR.reach('L', w.clone().addScaledVector(rightOf(limR), -0.045), { fixed: true }); const t = rel(limR, 0.32, -0.22, -0.38); torch.visible = true; torch.position.copy(t); torch.rotation.set(0, limR.root.rotation.y, 0); K.w = w; },
    () => ({ pos: K.w.clone().addScaledVector(fwdOf(limR), 0.55).add(V(0, 0.15, 0)).addScaledVector(rightOf(limR), 0.2), look: lv(K.w, K.face, 0.35), lens: 28, focus: K.w, fstop: 2.4 }), { zm: { preset: 'pushFace' } });
  // "He catches fish.": the line jerks, a silver fish leaps at the raft edge
  const fishing = (tv, u, s = {}) => { kneelR(tv, 0.6, 0.75, 0.2, { ...TENSE, lookY: -0.4, ...s }); const a = RW(0.75, RF.DECK_Y + 0.45, 1.05); limR.set({ handR: 'grip', handL: 'grip' }); limR.reach('R', a.clone().add(V(-0.05, 0, -0.02)), { fixed: true }); limR.reach('L', a.clone().add(V(0.06, -0.08, -0.12)), { fixed: true }); K.a = a; };
  shot(45.15, 46.27, 'sea', 'day', (tv, u) => { raftAt(tv, 0, 0, { knots: 45, food: 0 }); fishing(tv, u, { ...JOY, mouthOpen: 0.25 }); const fp = RW(1.1, 0.1 + 0.5 * Math.sin(Math.min(1, u * 1.3) * Math.PI), 2.1); fish.visible = true; fish.position.copy(fp); fish.rotation.set(-0.6 + u, 0.4, 0.3 * Math.sin(tv * 12)); setLine(K.a, fp); K.f = fp; },
    () => cam(lv(K.face, K.f, 0.5), V(1.8, 0.4, 1.2), 24, 4), { zm: { preset: 'slideFaces' } });
  // "Then seabirds.": a seabird lands on the corner of the raft; he reaches out slowly
  shot(46.27, 47.43, 'sea', 'day', (tv, u) => { raftAt(tv, 0, 0, { knots: 50, food: 0 }); kneelR(tv, -0.3, 0.3, -0.75, { ...CALM, lookY: -0.25 }); const b = RW(-1.05, RF.DECK_Y + 0.1 + 0.6 * (1 - ease(u * 1.6)), 1.05); bird.visible = true; bird.position.copy(b); bird.rotation.set(0, 2.4, 0); limR.set({ handR: 'open' }); limR.reach('R', lv(rel(limR, 0.25, 0, 0), b, 0.5), { fixed: true }); K.b = b; },
    () => cam(lv(K.face, K.b, 0.5), V(-0.6, 0.6, 2.2), 24, 4), { zm: { preset: 'drift' } });
  // "Once, even a small shark.": a grey fin circles by the raft, he holds the line tight
  shot(47.43, 49.1, 'sea', 'day', (tv, u) => { raftAt(tv, 0, 0, { knots: 55, food: 0 }); fishing(tv, u, { ...SHOCK, shock: 0.3 }); const a = 0.2 + u * 1.0; const sp = RW(Math.cos(a) * 1.9, 0.02, Math.sin(a) * 1.9); shark.visible = true; shark.position.copy(sp); shark.rotation.set(0, -a, 0); setLine(K.a, sp.clone().add(V(0, 0.1, 0))); },
    () => ({ pos: RW(2.4, 1.6, 2.4), look: K.face.clone().add(V(0, -0.4, 0)), lens: 24, focus: K.face, fstop: 4 }), { zm: { preset: 'orbitHero', orbit: 22 } });
  // "A ship passes close by...": a big freighter behind him, he stands and waves
  const wave = (tv, s = {}) => { standR(tv, 0.2, 0.2, -1.1, { ...SHOCK, shock: 0.2, mouth: 'open', mouthOpen: 0.5, ...s }); limR.set({ handR: 'open' }); limR.reach('R', face(limR).add(V(0, 0.42 + 0.06 * Math.sin(tv * 9), 0)).addScaledVector(rightOf(limR), 0.22), { fixed: true }); };
  const ship2At = (tv, x) => { ship2.visible = true; ship2.position.set(x, 0.2 * Math.sin(tv * 0.5), -80); ship2.rotation.set(0, Math.PI / 2, 0); ship2.updateMatrixWorld(true); };
  shot(49.1, 50.9, 'sea', 'day', (tv, u) => { raftAt(tv, 0, 0, { knots: 60, food: 0 }); wave(tv); ship2At(tv, 30 - u * 12); },
    () => cam(K.face, V(1.2, -1.4, 1.4), 22, 6, V(-1.5, 0.6, -3)), { zm: { preset: 'groundLookUp' } });
  // "and sails on.": wide behind the raft, the ship going away, smaller and smaller
  shot(50.9, 52.21, 'sea', 'day', (tv, u) => { raftAt(tv, 0, 0, { knots: 60, food: 0 }); standR(tv, 0.2, 0.2, -1.3, { ...TENSE, lookY: 0.05 }); ship2At(tv, -10 - u * 40); K.r = RW(0, 1.2, 0); },
    () => cam(K.r, V(6, 2.4, 9), 24, 8, V(-6, 0, -12)), { zm: { preset: 'pullReveal', dolly: -0.15 } });
  // "Planes circle above him...": a patrol plane low over the sea, circling; he waves both arms
  shot(52.21, 53.55, 'sea', 'grey', (tv) => { raftAt(tv, 0, 0, { knots: 65, food: 0 }); standR(tv, 0.2, 0.2, Math.PI - 0.2, { ...SHOCK, shock: 0.3, lookY: 0.7, mouth: 'open', mouthOpen: 0.6 }); limR.set({ handR: 'open', handL: 'open' }); const f = face(limR); limR.reach('R', f.clone().add(V(0, 0.45, 0)).addScaledVector(rightOf(limR), 0.26 + 0.06 * Math.sin(tv * 8)), { fixed: true }); limR.reach('L', f.clone().add(V(0, 0.45, 0)).addScaledVector(rightOf(limR), -0.26 - 0.06 * Math.sin(tv * 8)), { fixed: true }); planeAt(tv, V(-10, 0, -70), 22, 40); K.p = plane.position.clone(); },
    () => ({ pos: RW(0.9, 0.5, 2.7), look: lv(K.face, K.p, 0.2), lens: 22, focus: K.face, fstop: 8 }), { zm: { preset: 'drift' } });
  // "then a storm hides him again.": black clouds, heavy rain, high waves, the raft lost in it
  shot(53.55, 55.22, 'sea', 'storm', (tv) => { raftAt(tv, 0, 0, { knots: 66, food: 0 }); kneelR(tv, -0.35, -0.2, Math.PI + 0.7, { ...TENSE, hunch: 0.6, lookY: -0.3 }); limR.set({ handR: 'grip', handL: 'grip' }); limR.reach('R', RW(RF.LOCKER.x + 0.15, RF.DECK_Y + 0.32, RF.LOCKER.z + 0.2)); storm.visible = true; K.r = RW(0, 0.7, 0); rain.userData.update(tv, K.r, 1); },
    () => cam(K.r, V(2.6, 1.6, 4.2), 24, 6), { zm: { preset: 'pullReveal', dolly: -0.25 } });
  // ===== "Day one hundred.": top-down, he lies on the raft, thin and still, eyes open
  shot(55.22, 56.46, 'sea', 'noon', (tv) => { raftAt(tv, 0, 0, { knots: 40, food: 0 }); lieR(tv, 0.2, 0.55, 0.3, { eyeOpen: 0.55, lookY: 0.4, ...TENSE }); K.r = RW(0, 0.45, 0); },
    () => ({ pos: K.face.clone().add(V(0.1, 3.2, 0.2)), look: K.face, lens: 24, focus: K.face, fstop: 4 }), { zm: { preset: 'topDownSpin' } });
  // "Day one hundred and twenty.": the sun goes down, the raft a speck on the gold water
  shot(56.46, 57.87, 'sea', 'dusk', (tv) => { raftAt(tv, 0, 0, { knots: 40, food: 0 }); kneelR(tv, 0.3, 0.3, Math.PI + 0.3, { ...TENSE, hunch: 0.6, lookY: -0.1 }); K.r = RW(0, 0.6, 0); },
    () => cam(K.r, V(-3, 1.6, -6), 24, 8, V(0, 0.4, 0)), { zm: { preset: 'craneUp', dist: 12 } });
  // "Then, on day one hundred and thirty-three...": morning, he lifts his head
  shot(57.87, 59.83, 'sea', 'morning', (tv, u) => { raftAt(tv, 0, 0, { knots: 40, food: 0 }); kneelR(tv, 0.3, 0.3, Math.PI - 0.4, { ...CALM, hunch: 0.6 - 0.4 * u, lookY: -0.3 + 0.5 * u, eyeOpen: 0.6 + 0.4 * u }); },
    () => camP(limR, 1.2, 0.3, 0.05, 30, 2.6), { zm: { preset: 'pushFace' } });
  // "a small sail.": over his shoulder, a sail on the horizon
  shot(59.83, 60.95, 'sea', 'morning', (tv) => { raftAt(tv, 0, 0, { knots: 40, food: 0 }); kneelR(tv, 0.3, 0.3, Math.PI - 0.4, { ...SHOCK, shock: 0.3, lookY: 0.05 }); fboatAt(tv, -18, -60, 0.6); K.b = fboat.position.clone().add(V(0, 2.5, 0)); },
    () => ({ pos: K.face.clone().addScaledVector(fwdOf(limR), -1.5).add(V(0.45, 0.12, 0)), look: lv(K.face, K.b, 0.7), lens: 26, focus: K.b, fstop: 8 }), { zm: { preset: 'pullReveal', dolly: -0.12 } });
  // "Three fishermen.": the boat alongside, three men at the side, one waving
  const crew3 = (tv, s = {}) => { const fy = fboat.localToWorld(V(0, FB.FLOOR, 0)).y; const P = [[f1, -0.3, 1.9, 0.0], [f2, 0.35, 0.9, -0.3], [f3, -0.25, -0.4, 0.2]]; for (const [p, x, z, ry] of P) { const w = fboat.localToWorld(V(x, FB.FLOOR, z)); stand(p, w.x, w.z, fboat.rotation.y + Math.PI / 2 + 0.3 + ry, tv, 5, { ...JOY, ...s }, fy - 0.0); p.root.position.y = fy; p.root.updateMatrixWorld(true); } };
  shot(60.95, 61.85, 'sea', 'morning', (tv) => { raftAt(tv, 0, 0, { knots: 40, food: 0 }); kneelR(tv, 0.3, 0.3, Math.PI - 0.6, { ...JOY, mouthOpen: 0.3 }); fboatAt(tv, -4.5, -2.5, 0.25); crew3(tv); f1.set({ handR: 'open' }); f1.reach('R', face(f1).add(V(0, 0.4, 0)).addScaledVector(rightOf(f1), 0.24 + 0.05 * Math.sin(tv * 9)), { fixed: true }); K.f = lv(face(f1), face(f3), 0.5); },
    () => cam(K.f, V(3.6, 0.2, 2.6), 24, 4), { zm: { preset: 'slideFaces' } });
  // "Near the coast of Brazil.": high and wide, the green coast with palms, the boat beside the raft
  shot(61.85, 63.38, 'sea', 'morning', (tv) => { raftAt(tv, 0, 0, { knots: 40, food: 0 }); kneelR(tv, 0.3, 0.3, Math.PI - 0.6, JOY); fboatAt(tv, -3.2, -1.0, 0.25); crew3(tv); coast.visible = true; coast.position.set(0, 0, -520); K.r = RW(0, 0.6, 0); },
    () => cam(K.r, V(14, 10, 22), 24, 10, V(-6, 4, -60)), { zm: { preset: 'craneUp', dist: 30 } });
  // "They lift him off the raft.": two fishermen hold him under the arms and help him over into the boat
  const lift = (tv, u) => { AMP = 0.12; raftAt(tv, 0, 0, { knots: 40, food: 0 }); fboatAt(tv, -2.35, 0, 0); const fy = fboat.localToWorld(V(0, FB.FLOOR, 0)).y;
    stand(limS, -1.25 - 0.2 * ease(u), 0.15, -Math.PI / 2, tv, 2, { ...CALM, hunch: 0.3, eyeOpen: 0.75 }, RG.position.y + RF.DECK_Y - 0.06 * u); limS.root.position.y = RG.position.y + RF.DECK_Y + 0.25 * ease(u); limS.root.updateMatrixWorld(true);
    stand(f1, -2.2, 0.6, Math.PI / 2 + 0.3, tv, 5, { ...CALM, lookY: -0.1 }); f1.root.position.y = fy; stand(f2, -2.2, -0.35, Math.PI / 2 - 0.3, tv, 6, CALM); f2.root.position.y = fy; [f1, f2].forEach((p) => p.root.updateMatrixWorld(true));
    f1.set({ handR: 'grip', handL: 'flat' }); f2.set({ handL: 'grip', handR: 'flat' }); f1.reach('L', rel(limS, 0.0, -0.21, 0.08)); f2.reach('R', rel(limS, 0.0, 0.21, 0.08)); limS.set({ handR: 'grip', handL: 'grip' }); limS.reach('L', rel(f1, 0.05, 0.18, 0.12), { fixed: true }); limS.reach('R', rel(f2, 0.05, -0.18, 0.12), { fixed: true }); K.f = face(limS); };
  shot(63.38, 64.94, 'sea', 'morning', (tv, u) => lift(tv, u),
    () => cam(K.f, V(1.0, 0.4, 3.2), 24, 4, V(-0.4, -0.1, 0)), { zm: { preset: 'drift' } });
  // "He's lost nine kilos.": sitting in the boat, thin, a fisherman's hand on his shoulder
  const inBoat = (tv, s = {}) => { AMP = 0.18; fboatAt(tv, -2.35, 0, 0); const b = FBW(1); seatAt(limS, b.x, b.z, 0, b.y, tv, 2, { ...CALM, hunch: 0.4, eyeOpen: 0.8, ...s }); const fy = fboat.localToWorld(V(0, FB.FLOOR, 0)).y; stand(f1, b.x + 0.62, b.z - 0.5, 0.75, tv, 5, { ...CALM, lookY: -0.3 }); f1.root.position.y = fy; f1.root.updateMatrixWorld(true); f1.set({ handR: 'flat' }); f1.reach('R', limS.point('chest').addScaledVector(rightOf(limS), -0.16).add(V(0, 0.17, 0))); K.face = face(limS); }; // QA: f1 stands further to the side (behind Poon only his hat brim showed, like a halo)
  shot(64.94, 66.26, 'sea', 'morning', (tv) => { raftAt(tv, 0, 0, { knots: 40, food: 0 }); inBoat(tv, { lookY: -0.2 }); },
    () => camP(limS, 1.2, 0.35, 0.0, 30, 2.6), { zm: { preset: 'pushFace' } });
  // "But he's alive.": the sun on his face, a small smile, orbit
  shot(66.26, 67.4, 'sea', 'morning', (tv) => { raftAt(tv, 0, 0, { knots: 40, food: 0 }); inBoat(tv, { ...JOY, mouthOpen: 0.2, lookY: 0.25, eyeOpen: 0.9 }); },
    () => camP(limS, 1.4, -0.3, 0.1, 28, 2.6), { zm: { preset: 'orbitHero', orbit: 20 } });
  // ===== TWIST "And the twist?": whip to later: healthy, in his white steward jacket, at a ship's rail at sunset
  const later = (tv, s = {}) => { atRail(limJ, 2.0, tv, { ...CALM, ...s }); stand(rep, DK.RAIL - 1.25, 2.9, Math.PI / 2 + 0.75, tv, 8, { ...CALM, lookX: 0.2 }); rep.set({ handR: 'grip', handL: 'grip' }); const nb = rel(rep, 0.28, 0, -0.08); tin.visible = false; rep.reach('R', nb.clone().addScaledVector(rightOf(rep), 0.04)); rep.reach('L', nb.clone().addScaledVector(rightOf(rep), -0.08)); K.f = lv(face(limJ), face(rep), 0.5); };
  shot(67.4, 68.46, 'deck', 'golden', (tv) => later(tv, { lookY: 0.05 }),
    () => cam(face(limJ), V(1.7, 0.2, -1.3), 24, 4, V(-0.3, -0.1, 0)), { zm: { preset: 'whipTo' } });
  // "When they told him no one had ever survived that long": the man with the notebook talks, he listens
  shot(68.46, 70.1, 'deck', 'golden', (tv) => { later(tv, { lookX: 0.5, lookY: -0.05 }); rep.set({ talk: 0.5 + 0.5 * Math.sin(tv * 8), mouth: 'open', mouthOpen: 0.25 }); },
    () => cam(K.f, V(2.0, 0.1, -1.6), 26, 3.5), { zm: { preset: 'slideFaces' } });
  // "on a raft,": wide, the two small at the rail, the golden sea all around
  shot(70.1, 71.76, 'deck', 'golden', (tv) => later(tv, { lookX: 0.4 }),
    () => cam(K.f, V(-4.5, 2.4, -6), 22, 8), { zm: { preset: 'pullReveal', dolly: -0.18 } });
  // "he said: I hope no one will ever have to": close, he answers, quiet smile
  shot(71.76, 73.3, 'deck', 'golden', (tv) => later(tv, { ...JOY, mouth: 'open', mouthOpen: 0.15 + 0.2 * Math.abs(Math.sin(tv * 7)), lookX: 0.45 }),
    () => camP(limJ, 1.2, -0.5, 0.05, 30, 2.4), { zm: { preset: 'pushFace' } });
  // "break that record.": over his shoulder to the open sea
  shot(73.3, 74.88, 'deck', 'golden', (tv) => later(tv, { ...CALM, lookX: 0.0, lookY: -0.05 }),
    () => ({ pos: face(limJ).add(V(-1.1, 0.3, 0.55)), look: face(limJ).add(V(4, -1.2, -0.7)), lens: 24, focus: face(limJ), fstop: 3 }), { zm: { preset: 'drift' } });
  // "As far as we know...": the empty raft adrift at sunset, alone on the sea
  shot(74.88, 76.14, 'sea', 'dusk', (tv) => { raftAt(tv, 0, 0, { knots: 40, food: 0 }); knotting(tv, 39, { lookY: -0.3, ...CALM }); K.r = RW(0, 0.5, 0); },
    () => cam(K.r, V(3, 1.2, 5), 24, 8), { zm: { preset: 'craneUp', dist: 10 } });
  // "nobody has.": close along the knotted rope
  shot(76.14, 77.17, 'sea', 'dusk', (tv) => { raftAt(tv, 0, 0, { knots: 40, food: 0 }); knotting(tv, 30, { lookY: -0.5, ...CALM }); K.k = RW(0.3, RF.ROPE[0].y, RF.ROPE[0].z); },
    () => ({ pos: K.k.clone().add(V(1.2, 0.3, 0.5)), look: K.k.clone().add(V(-0.6, 0, 0)), lens: 26, focus: K.k, fstop: 3 }), { zm: { preset: 'drift' } });
  // "Would you have kept counting?": he kneels on the raft holding the knotted rope, looking at us
  shot(77.17, 78.65, 'sea', 'morning', (tv) => { raftAt(tv, 0, 0, { knots: 40, food: 0 }); knotting(tv, 20, { lookY: 0.05, ...CALM }); },
    () => camP(limR, 1.3, 0.2, 0.1, 30, 2.6), { zm: { preset: 'pushFace' } });
  // "Tell me below.": pull back, the raft on the wide sea
  shot(78.65, 79.5, 'sea', 'morning', (tv) => { raftAt(tv, 0, 0, { knots: 40, food: 0 }); knotting(tv, 20, { lookY: 0.05, ...CALM }); K.r = RW(0, 0.7, 0); },
    () => cam(K.r, V(1.2, 1.2, 3.6), 24, 5), { zm: { preset: 'pullReveal' } });
  // ===== LOOP "Because this is the true story of...": back to the hook, the ship going down
  shot(79.5, 82.2, 'sea', 'grey', (tv, u) => { shipAt(60, -170, 1.1, 0.4 + u * 0.15, tv); }, () => ({ pos: V(10, 2.4, -60), look: V(60, 6, -170), lens: 24, focus: V(60, 6, -170), fstop: 10 }), { zm: { preset: 'rushAtLens' } });

  // ocean time + colour, swell height, boat holes
  const before = (sh, tv, u, Lt) => {
    AMP = Lt.amp ?? 0.3;
    for (const oc of OCEANS) { oc.userData.u.uTime.value = tv; oc.userData.u.uAmp.value = AMP; oc.userData.preset(Lt.sea || 'day'); }
    SETS.deck.userData.ocean.userData.u.uAmp.value = 0.5;
  };
  const after = () => { ocean.userData.u.uAmp.value = AMP; oceanHoles(ocean, [fboat]); };
  const CARDS = [[9.7, 11.28, 'NOVEMBER 1942'], [11.28, 12.98, 'ATLANTIC OCEAN'], [55.22, 56.46, 'DAY 100'], [56.46, 57.87, 'DAY 120'], [57.87, 59.83, 'DAY 133'], [61.85, 63.38, 'BRAZIL']];
  const LOWER = [{ s: 12.98, e: 14.34, text: 'POON LIM', sub: '24 YEARS OLD' }];
  return ctx.finish({ SETS, PROPS, LIGHTS, CARDS, LOWER, before, after });
}
