// Day 20 (~85 s): "Her parachute failed at fourteen thousand feet... and what saved her was an ant hill." Joan Murray, a
// bank manager from Charlotte, North Carolina, and a weekend skydiver. 1999: she jumps from about 14,500 feet, her main
// parachute does not open, she spins; her reserve opens at about 700 feet and collapses; she hits the ground at about
// 80 mph on a fire ant mound; more than 200 stings; doctors believe the stings kept her heart beating until the
// paramedics came; two weeks in a coma, operation after operation; two years later she jumped again.
// Owner rules: no gore (no wounds, no blood, no impact close-up: the landing is a small figure and a puff of dust), the
// survivor is the hero, stylised likeness, no logos (plain plane, plain white van with an orange stripe and NO red cross),
// no flags (a plain windsock), no faces in the sky, no big centre counters, dense sets, hands touch.
// Frame: luck_base.js. Sets: sets_ep20.js. Shot times are VOICE times; scene time = voice + O.
import * as THREE from 'three';
import { luckInit, V, ease, lerp, lv, clamp01, TENSE, CALM, JOY, SHOCK } from './luck_base.js';
import { makeSky20, SKY, makeJumpPlane, PL, makeContainer, makeStreamer, makeCanopy, makeField20, FD, moundY, makeDZ, DZ, makeOffice20, OFF, makeHosp20, HO, drawMonitor, rod } from './sets_ep20.js';
import { tmesh, G, rbox } from './toon.js';
import { put } from './sets_ep3.js';

export const DURATION = 84.9;
const SKY_DAY = ['#eaf2f6', '#a0cce8', '#3f80bc'];
const L = (o) => ({ tint: [1, 1, 1], ...o });
const DAY = L({ key: [0.5, 0.8, 0.3], keyC: [1, 0.97, 0.9], shade: [0.58, 0.64, 0.78], rim: [1, 0.94, 0.84], fog: '#d4e0ea', dens: 0.006, sky: SKY_DAY, sun: [0.5, 0.5, -0.7] });
const LIGHTS = {
  sky: L({ ...DAY, fog: '#c8d8e6', dens: 0.0017 }),
  skyLow: L({ ...DAY, fog: '#d0dce6', dens: 0.0028 }),
  sky2: L({ ...DAY, keyC: [1, 0.93, 0.8], rim: [1, 0.86, 0.66], fog: '#e0d8d0', dens: 0.0017, sky: ['#f6e8d6', '#b0d4ec', '#4a8ac4'], sun: [-0.5, 0.4, -0.7] }),
  field: L({ ...DAY, fog: '#d8e2e6', dens: 0.007 }),
  dz: L({ ...DAY, fog: '#dce4e6', dens: 0.006 }),
  office: L({ key: [0.3, 0.9, -0.5], keyC: [1, 0.98, 0.94], shade: [0.6, 0.62, 0.7], rim: [0.95, 0.97, 1], fog: '#dfe6ec', dens: 0.008, sky: ['#eef2f4', '#b8d4e8', '#5a8ec0'], sun: [0.3, 0.6, -0.8] }),
  hosp: L({ key: [0.6, 0.8, -0.4], keyC: [1, 0.98, 0.92], shade: [0.62, 0.68, 0.72], rim: [1, 0.96, 0.88], fog: '#e2ecea', dens: 0.01, sky: ['#f2f4ee', '#b8d8ea', '#5a96cc'], sun: [0.6, 0.5, -0.7] }),
  hospNight: L({ key: [-0.4, 0.8, 0.3], keyC: [0.5, 0.58, 0.8], shade: [0.16, 0.2, 0.3], rim: [0.45, 0.9, 0.7], fog: '#101822', dens: 0.03, sky: ['#1a2236', '#141a2a', '#0a0e18'], sun: [0.3, -0.3, -1] }),
  hospMorning: L({ key: [0.7, 0.5, -0.5], keyC: [1, 0.9, 0.74], shade: [0.56, 0.56, 0.66], rim: [1, 0.86, 0.66], fog: '#e8e0d4', dens: 0.01, sky: ['#f8e4c8', '#c8d8e4', '#6a9ac8'], sun: [0.7, 0.25, -0.7] }),
};

export async function init(canvasEl, words) {
  const ctx = await luckInit(canvasEl, words, { DURATION });
  const { scene, camera, K, O, place, face, fwdOf, rightOf, front, rel, walkTo, stand, kneel, seatAt, blinkAt } = ctx;
  const shot = ctx.shot;

  // ---------- sets ----------
  const sky = makeSky20(), field = makeField20(), dz = makeDZ(), office = makeOffice20(), hosp = makeHosp20();
  const SETS = { sky, field, dz, office, hosp };
  Object.values(SETS).forEach((g) => scene.add(g));
  const SU = sky.userData, FU = field.userData, DU = dz.userData, HU = hosp.userData;
  const plane = makeJumpPlane({ ol: 1.1 }); sky.add(plane);

  // ---------- props: the failed main, the reserve, the 2001 canopy, the canopy on the grass, dust, the medics' kit + board, chart, pen
  const streamer = makeStreamer(); scene.add(streamer);
  const reserve = makeCanopy(['#f2ece0', '#e8c040'], 7); scene.add(reserve);
  const happy = makeCanopy(['#3a6ac8', '#e8c040', '#d8452f', '#f2ece0'], 9); scene.add(happy);
  const drape = new THREE.Group(); scene.add(drape);
  for (let i = 0; i < 7; i++) put(drape, tmesh(rbox(0.9, 0.06, 1.7, 0.03), i % 2 ? '#e8c040' : '#f2ece0', { outline: 0.5 }), -1.4 + i * 0.42 + Math.sin(i * 2.1) * 0.15, 0.05 + 0.04 * (i % 3), -i * 0.35 + Math.cos(i * 1.7) * 0.3, 0.05 * Math.sin(i), 0.5 + 0.35 * Math.sin(i * 1.3), 0.06 * Math.cos(i));
  const dLines = []; for (let i = 0; i < 6; i++) dLines.push(rod(drape, 0.005, '#4a4a50', 0));
  const dust = new THREE.Group(); scene.add(dust);
  for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(G.sphere(0.25, 12, 8), new THREE.MeshBasicMaterial({ color: '#c8b090', transparent: true, opacity: 0.5, depthWrite: false })); m.userData.d = V(Math.cos(i * 0.52) * (0.5 + (i % 3) * 0.2), 0.15 + (i % 4) * 0.1, Math.sin(i * 0.52) * (0.5 + (i % 3) * 0.2)); dust.add(m); }
  const kit = new THREE.Group(); scene.add(kit);
  put(kit, tmesh(rbox(0.5, 0.26, 0.32, 0.05), '#2a3a5a', { outline: 0.6 }), 0, 0.13, 0); put(kit, tmesh(G.box(0.52, 0.04, 0.05), '#e8743b', { outline: 0.2 }), 0, 0.2, 0.15);
  const board = new THREE.Group(); scene.add(board);
  put(board, tmesh(rbox(0.5, 0.05, 1.9, 0.04), '#e8a830', { outline: 0.6 }), 0, 0.04, 0); for (let i = 0; i < 3; i++) put(board, tmesh(G.box(0.54, 0.02, 0.06), '#2a2a34', { outline: 0.2 }), 0, 0.075, -0.6 + i * 0.6);
  const chart = new THREE.Group(); scene.add(chart);
  put(chart, tmesh(rbox(0.24, 0.32, 0.012, 0.01), '#8a6a48', { outline: 0.4 }), 0, 0, 0); put(chart, tmesh(G.box(0.2, 0.26, 0.004), '#f6f2e8', { outline: 0.1 }), 0, -0.01, 0.009); put(chart, tmesh(G.box(0.08, 0.025, 0.02), '#a8acb0', { outline: 0.2 }), 0, 0.15, 0.01);
  const pen = tmesh(G.cyl(0.005, 0.005, 0.14, 8), '#1a2a4a', { outline: 0.3 }); scene.add(pen);
  const PROPS = [streamer, reserve, happy, drape, dust, kit, board, chart, pen];

  // ---------- people (stylised: a woman in her forties, short brown hair; skydiving: jumpsuit, harness, soft helmet, pack) ----------
  const hair = '#6a4a30', skin = { skin: '#f0c8a8', skinD: '#d8a888' };
  const jo = { ...skin, hair, age: 0.4, female: true, skirt: false, bun: false, glasses: false, jacket: null };
  const joanJ = ctx.person('joanJ', 'mumB', { ...jo, shirt: '#2f7a8a', trousers: '#2f7a8a', harness: '#2a2a34', shoes: '#2a2a2e' });  // 1999 jumpsuit
  const joan2 = ctx.person('joan2', 'mumB', { ...jo, shirt: '#7a3a8a', trousers: '#7a3a8a', harness: '#2a2a34', shoes: '#2a2a2e' });  // 2001 jumpsuit
  const joanO = ctx.person('joanO', 'mumB', { ...jo, shirt: '#ecebe4', jacket: '#3a4a6a', trousers: '#3a4a6a' });                     // the bank
  const joanH = ctx.person('joanH', 'mumB', { ...jo, shirt: '#a8c8d0', trousers: '#a8c8d0', shoes: '#e8e4da' });                       // hospital gown
  const helmet = (p, c) => {
    const h = new THREE.Group(); p.head.add(h);
    put(h, tmesh(G.sphere(0.182, 30, 18), c, { outline: 1 }), 0, 0.05, -0.02, 0, 0, 0, 1.02, 0.86, 1.04);
    for (const s of [-1, 1]) put(h, tmesh(G.sphere(0.07, 16, 12), c, { outline: 0.7 }), s * 0.155, -0.03, 0, 0, 0, 0, 0.5, 1, 0.95);
    put(h, tmesh(G.torus(0.09, 0.012, Math.PI), '#1a1a1e', { outline: 0.3 }), 0, 0.12, 0.08, -0.3, 0, 0, 1.3, 0.6, 1);
    for (const s of [-1, 1]) put(h, tmesh(G.cyl(0.045, 0.045, 0.02, 16), '#9ac8d8', { outline: 0.4 }), s * 0.055, 0.13, 0.15, Math.PI / 2 - 0.5, 0, 0);
    return h;
  };
  helmet(joanJ, '#1e1e24'); helmet(joan2, '#e8e4da');
  const pack = (p, c) => { const k = makeContainer(c); p.root.add(k); place(p, 0, 0, 0, 0); p.set({}); const cp = p.root.worldToLocal(p.point('chest')); k.position.set(0, cp.y - 0.12, cp.z - 0.32); p.root.visible = false; return k; };
  const packJ = pack(joanJ, '#2a2a34'); pack(joan2, '#3a3a46');
  const medA = { shirt: '#f2f0ea', trousers: '#2a3a5a', jacket: '#2a3a5a', shoes: '#1a1a1e', glasses: false, moustache: false, age: 0.3 };
  const med1 = ctx.person('med1', 'mate', { ...medA, hair: '#3a2a22' });
  const med2 = ctx.person('med2', 'mumB', { ...medA, hair: '#8a6a40', female: true, skirt: false, bun: true, skin: '#c8956a', skinD: '#a8784e' });
  const doc = ctx.person('doc', 'doctor', {});
  const nurse = ctx.person('nurse', 'mumB', { shirt: '#7ab0b8', trousers: '#7ab0b8', jacket: null, hair: '#2a1a14', skin: '#7a4a30', skinD: '#603a26', female: true, skirt: false, bun: true, age: 0.2 });
  const pal = ctx.person('pal', 'mate', { shirt: '#e8743b', trousers: '#e8743b', jacket: null, harness: '#2a2a34', hair: '#2a1a14', age: 0.25 });
  pack(pal, '#2a4a6a');

  // ---------- helpers ----------
  const C0 = V(0, 0, 0);
  const dirs = (yaw) => [V(Math.sin(yaw), 0, Math.cos(yaw)), V(-Math.cos(yaw), 0, Math.sin(yaw))];
  const redraw = (mesh, key, fn) => { if (mesh.userData.k !== key) { mesh.userData.k = key; mesh.userData.redraw(fn); } };
  const monitor = (tv, mode = 0) => redraw(HU.screen, `${mode}|${Math.floor(tv * 12)}`, (c) => drawMonitor(c, tv * 0.9, mode));
  // freefall: belly to earth, head along yaw, arms out and up, knees bent (the arch); chest at pos
  const arch = (p, pos, yaw, tv, s = {}, tilt = 0, arms = 'spread') => {
    place(p, 0, 0, 0, 0); p.set({ blink: blinkAt(tv, 2), ...TENSE, knee: 0.75, ...s });
    p.root.rotation.set(Math.PI / 2 - 0.22 + tilt, yaw, 0); p.root.updateMatrixWorld(true);
    p.root.position.add(pos.clone().sub(p.point('chest'))); p.root.updateMatrixWorld(true);
    const [f, r] = dirs(yaw);
    p.set({ handR: 'open', handL: 'open' });
    if (arms === 'pull') { p.set({ handR: 'grip' }); packJ.updateMatrixWorld(true); p.reach('R', packJ.localToWorld(V(-0.1, -0.24, -0.1)), { fixed: true, quiet: true }); }
    else p.reach('R', pos.clone().addScaledVector(r, 0.55).addScaledVector(f, 0.22).add(V(0, 0.2, 0)), { fixed: true, quiet: true });
    p.reach('L', pos.clone().addScaledVector(r, -0.55).addScaledVector(f, 0.22).add(V(0, 0.2, 0)), { fixed: true, quiet: true });
    K.c = pos.clone(); K.f = f; K.r = r; K.face = face(p);
  };
  // the failed main streams straight up from the pack
  const stream = (tv) => { packJ.updateMatrixWorld(true); streamer.visible = true; streamer.position.copy(packJ.localToWorld(V(0, 0.1, -0.1))); streamer.rotation.set(0, 0, 0); streamer.userData.set(tv); };
  // hanging under a canopy: upright, hands on the risers; open 0..1, crumple 0..1
  const hang = (p, pos, yaw, tv, can, open = 1, crumple = 0, s = {}, tilt = 0) => {
    place(p, 0, 0, 0, yaw); p.set({ blink: blinkAt(tv, 2), knee: 0.2, ...s }); p.root.rotation.set(tilt, yaw, 0); p.root.updateMatrixWorld(true);
    p.root.position.add(pos.clone().sub(p.point('chest'))); p.root.updateMatrixWorld(true);
    const [f] = dirs(yaw);
    can.visible = true; can.position.copy(p.point('chest')).add(V(0, 0.16, 0)).addScaledVector(f, -0.08); can.rotation.set(tilt * 0.4, yaw, 0); can.userData.set(open, crumple, tv); can.updateMatrixWorld(true);
    p.set({ handR: 'grip', handL: 'grip' });
    p.reach('R', can.localToWorld(V(-0.2, 0.47, 0)), { fixed: true, quiet: true }); p.reach('L', can.localToWorld(V(0.2, 0.47, 0)), { fixed: true, quiet: true });
    K.c = pos.clone(); K.f = f; K.face = face(p);
  };
  const flyPlane = (pos, tv, pitch = 0.04) => { plane.visible = true; plane.position.copy(pos); plane.rotation.set(-pitch + 0.01 * Math.sin(tv), 0, 0.02 * Math.sin(tv * 0.7)); plane.userData.spin(tv); plane.updateMatrixWorld(true); };
  // the plane at the origin (still), the jumper kneeling in the door, hands on both sides of the frame
  const inDoor = (p, tv, s = {}) => {
    flyPlane(C0, tv, 0); plane.rotation.set(0, 0, 0); plane.updateMatrixWorld(true);
    kneel(p, 0.34, -0.08, Math.PI / 2, tv, 2, { ...JOY, lookY: -0.2, ...s }, 0);
    p.set({ handR: 'grip', handL: 'grip' });
    p.reach('R', V(PL.DOOR_X - 0.02, 0.62, PL.DOOR_Z1 - 0.035)); p.reach('L', V(PL.DOOR_X - 0.02, 0.62, PL.DOOR_Z0 + 0.035));
    K.face = face(p); K.c = p.point('chest');
  };
  // lying on the mound, face up, head on the mound top, feet on the grass
  const LY = 0.6; // yaw of the body (feet direction)
  const onMound = (p, tv, s = {}) => {
    const [f] = dirs(LY); place(p, 0, 0, 0, LY);
    p.set({ blink: 0, eyeOpen: 0.02, ...CALM, mouth: 'flat', worry: 0.4, knee: 0.15, ...s });
    p.root.rotation.set(-Math.PI / 2 + 0.2, LY + Math.PI, 0); p.root.updateMatrixWorld(true);
    // head over the mound, feet out on the grass
    const hd = p.point('head'), want = V(FD.MOUND.x, 0.55, FD.MOUND.z).addScaledVector(f, 0.1);
    p.root.position.add(want.sub(hd)); p.root.updateMatrixWorld(true);
    const ch = p.point('chest'), [, r] = dirs(LY);
    p.set({ handR: 'flat', handL: 'flat' });
    const hR = ch.clone().addScaledVector(r, -0.36).addScaledVector(f, 0.25), hL = ch.clone().addScaledVector(r, 0.36).addScaledVector(f, 0.25);
    hR.y = moundY(hR.x, hR.z) + 0.06; hL.y = moundY(hL.x, hL.z) + 0.06;
    p.reach('R', hR, { fixed: true, quiet: true }); p.reach('L', hL, { fixed: true, quiet: true });
    K.face = face(p); K.c = ch; K.hR = p.point('handR'); K.hL = p.point('handL');
    // the canopy lies on the grass beyond her head, lines to her shoulders
    drape.visible = true; drape.position.set(FD.MOUND.x, 0.02, FD.MOUND.z).addScaledVector(f, -2.2); drape.rotation.set(0, LY, 0); drape.updateMatrixWorld(true);
    const sh = ch.clone().addScaledVector(f, -0.25).add(V(0, 0.05, 0));
    dLines.forEach((l, i) => l.userData.move(drape.worldToLocal(sh.clone()), V(-1.2 + i * 0.45, 0.06, 0.6)));
  };
  const antsOn = (tv, k) => { const m = (a, b, w) => lv(a, b, w).add(V(0, 0.04, 0)); FU.ants(tv, [K.hR, K.hL, m(K.hR, K.c, 0.35), m(K.hL, K.c, 0.35), m(K.hR, K.c, 0.65), K.c.clone().add(V(0, 0.06, 0))], k * 0.5); };
  const lieBed = (p, tv, s = {}) => {
    place(p, 0, 0, 0.88, 0); p.set({ blink: 0, ...CALM, armR: 0, armL: 0, ...s }); p.root.rotation.set(-Math.PI / 2 + 0.06, 0, 0); p.root.position.y = 0.76; p.root.updateMatrixWorld(true);
    HU.blanket.position.set(0, 0.88, 0.3); HU.blanket.scale.set(1.02, 2.2, 1.0); HU.foot.visible = true; // arms rest by her sides under the blanket
    K.face = face(p);
  };
  const camAt = (pos, look, lens = 26, fstop = 4, focus = null) => ({ pos, look, lens, focus: focus || look, fstop });
  const camFace = (p, d, side = 0, up = 0, lens = 26, fstop = 2.8, lookUp = 0) => { const f = face(p); return { pos: front(p, d, side, up), look: f.clone().add(V(0, lookUp, 0)), lens, focus: f, fstop }; };

  // ===== HOOK "Her parachute failed at fourteen thousand feet...": in freefall, the main is a closed bag streaming on its line
  const hookCast = (tv) => { SU.alt(SKY.HIGH); SU.rush(tv, 40); arch(joanJ, C0, 0.4 + 0.15 * Math.sin(tv * 1.3), tv, { ...SHOCK, shock: 0.5, mouth: 'o', mouthOpen: 0.4, lookY: 0.4 }, 0.1 * Math.sin(tv * 2)); stream(tv); };
  const hookCam = () => ({ pos: K.face.clone().addScaledVector(K.f, 0.95).addScaledVector(K.r, 0.25).add(V(0, -0.5, 0)), look: K.face.clone().add(V(0, 0.15, 0)), lens: 22, focus: K.face, fstop: 3.2 });
  shot(-1, 1.4, 'sky', 'sky', (tv0) => hookCast(tv0), () => hookCam(), { zm: { preset: 'crashFace', dolly: 0 } });
  // "...fourteen thousand feet": from below, her small shape and the streaming bag against the sky
  shot(1.4, 2.95, 'sky', 'sky', (tv0) => { hookCast(tv0); SU.rush(tv0, 40, false); }, () => camAt(V(1.2, -3.0, 1.9), V(0, 1.2, 0), 22, 6, C0), { zm: { preset: 'pullReveal', dolly: -0.2 } });

  // ===== "and what saved her was an ant hill.": the mound in the pasture, the ants busy on it
  shot(2.95, 4.25, 'field', 'field', (tv0) => { FU.ants(tv0, [], 0); },
    () => camAt(V(0.9, 0.55, 1.1), V(0, 0.2, 0), 30, 3), { zm: { preset: 'craneDown', crane: -0.15, dolly: 0 } });
  shot(4.25, 6.0, 'field', 'field', (tv0) => { FU.ants(tv0, [], 0); },
    () => camAt(V(-2.8, 1.5, 5.0), V(0.5, 0.6, -2), 22, 8, V(0, 0.3, 0)), { zm: { preset: 'pullReveal', dolly: -0.12 } });

  // ===== the bank: "Joan Murray.": at her desk, looks up from the papers
  const atDesk = (tv0, s = {}) => {
    seatAt(joanO, OFF.CHAIR.x, OFF.CHAIR.z + 0.09, 0, OFF.SEAT_Y, tv0, 3, { ...JOY, lookY: 0.0, ...s });
    const pp = V(0.12, OFF.DESK.y + 0.02, OFF.DESK.z - 0.3);
    pen.visible = true; pen.position.copy(pp).add(V(0.04, 0.05, 0.02)); pen.rotation.set(0.6, 0, -0.3);
    joanO.set({ handR: 'grip', handL: 'flat' }); joanO.reach('R', pen.position.clone().add(V(0.0, 0.02, 0.0)), { fixed: true }); joanO.reach('L', V(0.3, OFF.DESK.y + 0.015, OFF.DESK.z - 0.34), { fixed: true });
  };
  shot(6.0, 7.15, 'office', 'office', (tv0, u) => { atDesk(tv0, { lookY: lerp(-0.5, 0.05, ease(u * 2)) }); },
    () => camFace(joanO, 1.3, 0.2, -0.1, 26, 2.8, -0.1), { zm: { preset: 'pushFace', dolly: 0 } });
  // "A bank manager from Charlotte, North Carolina.": the office, the towers through the window behind her
  shot(7.15, 9.6, 'office', 'office', (tv0) => { atDesk(tv0, { lookY: -0.45, lookX: 0.1 }); },
    () => camAt(V(-1.1, 1.35, 2.3), V(0.3, 1.3, -1.6), 22, 5, V(0, 1.0, -1.0)), { zm: { preset: 'slideFaces', slide: 0.3, push: -0.08, dolly: 0 } });

  // ===== "1999. On weekends,": the drop zone: grass runway, the plane, the hangar, the windsock
  shot(9.6, 11.9, 'dz', 'dz', (tv0) => { DU.wind(tv0); stand(joanJ, 0, 2.5, 2.6, tv0, 2, { ...JOY }); stand(pal, 1.0, 1.8, -2.4, tv0, 5, { ...JOY, mouthOpen: 0.2 }); },
    () => camAt(V(-6, 2.2, 13), V(2, 2.2, -4), 22, 8, V(1, 1, 0)), { zm: { preset: 'craneUp', crane: 0.3 } });
  // "she's a skydiver.": gearing up in front of the hangar, pulling the chest strap tight
  shot(11.9, 14.4, 'dz', 'dz', (tv0, u) => {
    DU.wind(tv0); stand(joanJ, 0, 0, 0.3, tv0, 2, { ...JOY, mouthOpen: 0.15, lookY: -0.1 });
    const c = rel(joanJ, 0.1, 0, 0.05), [, r] = dirs(0.3);
    joanJ.set({ handR: 'grip', handL: 'grip' }); joanJ.reach('R', c.clone().addScaledVector(r, 0.03 + 0.03 * ease(u)).add(V(0, -0.02, 0))); joanJ.reach('L', c.clone().addScaledVector(r, -0.05).add(V(0, -0.02, 0)));
    stand(pal, 1.6, -1.6, -0.5, tv0, 5, { ...CALM });
  }, () => camFace(joanJ, 1.5, -0.4, -0.15, 26, 3, -0.1), { zm: { preset: 'orbitHero', orbit: 14, dolly: 0 } });

  // ===== the climb: the little plane over the patchwork
  shot(14.4, 15.75, 'sky', 'sky', (tv0) => { SU.alt(SKY.HIGH); SU.rush(tv0, 0, false); flyPlane(C0, tv0, 0.06); },
    () => camAt(V(9, 1.5, 7), V(0, 0.4, 0), 24, 8, C0), { zm: { preset: 'pullReveal', dolly: -0.15 } });
  // "She jumps from the plane,": kneeling in the door, then out into the air
  shot(15.75, 17.3, 'sky', 'sky', (tv0, u) => {
    SU.alt(SKY.HIGH); SU.rush(tv0, 0, false); kneel(pal, -0.3, -0.85, Math.PI / 2, tv0, 5, { ...JOY, mouthOpen: 0.3 }, 0); pal.set({ handR: 'flat' }); pal.reach('R', V(-0.05, 0.005, -0.75));
    if (u < 0.45) inDoor(joanJ, tv0, { mouthOpen: 0.3 });
    else { flyPlane(C0, tv0, 0); plane.rotation.set(0, 0, 0); const k = (u - 0.45) / 0.55; arch(joanJ, V(1.3 + 1.6 * k, 0.2 - 1.8 * k * k, -0.2 - 2.6 * k), Math.PI / 2 - 0.6 * k, tv0, { ...JOY, mouthOpen: 0.4 }, 0.4 * (1 - k)); }
  }, () => { const t = lv(V(0.9, 0.6, -0.2), K.c, 0.6); return camAt(V(3.6, 0.9, 2.4), t, 22, 4, t); }, { zm: { preset: 'slideFaces', slide: 0.25, dolly: 0 } });
  // "fourteen and a half thousand feet up.": from above, she falls away, the plane flies on
  shot(17.3, 19.3, 'sky', 'sky', (tv0, u) => { SU.alt(SKY.HIGH); SU.rush(tv0, 20); arch(joanJ, C0, 0.3, tv0, { ...JOY, mouthOpen: 0.3, lookY: 0.3 }); flyPlane(V(-3, 9 + 8 * u, 6 + 30 * u), tv0, 0.04); },
    () => camAt(V(0.6, 3.6, -2.0), V(0, -1, 1.2), 24, 5, C0), { zm: { preset: 'craneUp', crane: 0.3 } });
  // "The ground is a patchwork far below.": over her shoulder, straight down at the fields
  shot(19.3, 21.6, 'sky', 'sky', (tv0) => { SU.alt(SKY.HIGH); SU.rush(tv0, 30); arch(joanJ, C0, 0.3, tv0, { ...CALM, lookY: 0.2 }); },
    () => ({ pos: K.c.clone().addScaledVector(K.f, -1.5).add(V(0.4, 1.7, 0)), look: K.c.clone().addScaledVector(K.f, 2.5).add(V(0, -4, 0)), lens: 20, focus: K.c, fstop: 6 }), { zm: { preset: 'drift', push: -0.1 } });

  // ===== "She pulls her main parachute.": her hand goes back to the handle on the pack
  shot(21.6, 24.0, 'sky', 'sky', (tv0, u) => { SU.alt(SKY.HIGH - 40); SU.rush(tv0, 40); arch(joanJ, C0, 0.3, tv0, { ...TENSE, lookY: 0.2 }, 0, u > 0.25 ? 'pull' : 'spread'); if (u > 0.75) stream(tv0); },
    () => ({ pos: K.c.clone().addScaledVector(K.r, 1.3).addScaledVector(K.f, -0.4).add(V(0, 0.75, 0)), look: K.c.clone().addScaledVector(K.f, -0.25).add(V(0, 0.15, 0)), lens: 26, focus: K.c, fstop: 3 }), { zm: { preset: 'pushFace', dolly: 0 } });
  // "Nothing.": the closed bag flaps on its line above her
  shot(24.0, 25.4, 'sky', 'sky', (tv0) => { SU.alt(SKY.HIGH - 60); SU.rush(tv0, 40); arch(joanJ, C0, 0.3, tv0, { ...SHOCK, shock: 0.3 }); stream(tv0); },
    () => ({ pos: K.c.clone().addScaledVector(K.r, -1.6).addScaledVector(K.f, -2.2).add(V(0, 0.1, 0)), look: K.c.clone().add(V(0, 1.6, 0)), lens: 18, focus: K.c.clone().add(V(0, 1.5, 0)), fstop: 6 }), { zm: { preset: 'drift' } });
  // "It doesn't open.": her face in the wind
  shot(25.4, 26.4, 'sky', 'sky', (tv0) => { SU.alt(SKY.HIGH - 80); SU.rush(tv0, 40, false); /* QA: no wisps - one flew through the close camera (white flash at 26.5) */ arch(joanJ, C0, 0.3, tv0, { ...SHOCK, shock: 0.6, mouth: 'o', mouthOpen: 0.5, lookY: 0.3 }); stream(tv0); },
    () => ({ pos: K.face.clone().addScaledVector(K.f, 0.75).add(V(0, -0.35, 0)), look: K.face.clone().add(V(0, 0.05, 0)), lens: 26, focus: K.face, fstop: 2.6 }), { zm: { preset: 'crashFace', dolly: 0 } });
  shot(26.4, 28.4, 'sky', 'sky', (tv0) => { SU.alt(SKY.HIGH - 100); SU.rush(tv0, 40); arch(joanJ, C0, 0.3 + 0.3 * Math.sin(tv0), tv0, { ...SHOCK, shock: 0.5 }); stream(tv0); },
    () => camAt(V(3.2, -1.2, 3.0), V(0, 1.2, 0), 22, 6, C0), { zm: { preset: 'pullReveal', dolly: -0.2 } });

  // ===== "She starts to spin.": from above, she turns round and round over the fields
  const spin = (tv0, rate, s = {}) => { arch(joanJ, C0, tv0 * rate, tv0, { ...SHOCK, shock: 0.6, ...s }, 0.15 * Math.sin(tv0 * 3)); stream(tv0); };
  shot(28.4, 30.6, 'sky', 'sky', (tv0, u) => { SU.alt(SKY.HIGH - 140); SU.rush(tv0, 40); spin(tv0, 1.5 + 1.5 * u); },
    () => camAt(V(1.9, 3.6, 0.9), V(0, -1.2, 0), 24, 5, C0), { zm: { preset: 'topDownSpin', roll: 14, dolly: 0 } });
  // "Faster and faster.": close, her and the line whipping round
  shot(30.6, 32.6, 'sky', 'sky', (tv0, u) => { SU.alt(SKY.HIGH - 180); SU.rush(tv0, 45); spin(tv0, 3.5 + 2 * u, { mouth: 'o', mouthOpen: 0.5 }); },
    () => camAt(V(1.6, 1.4, 1.8), V(0, 0.3, 0), 22, 4, C0), { zm: { preset: 'followFall', dolly: 0.1 } });

  // ===== "At seven hundred feet...": the fields are big now, the farms, the trees
  shot(32.6, 35.2, 'sky', 'skyLow', (tv0) => { SU.alt(150 - (tv0 - 33) * 4); SU.rush(tv0, 20, false); spin(tv0, 2); },
    () => camAt(V(2.2, 1.1, 2.6), V(-0.4, -2.4, -1.6), 20, 8, C0), { zm: { preset: 'pullReveal', dolly: -0.15 } });
  // "her reserve opens.": from below, the white and yellow canopy bursts open above her
  shot(35.2, 37.1, 'sky', 'skyLow', (tv0, u) => { SU.alt(125); hang(joanJ, C0, 0.5, tv0, reserve, ease(clamp01(u * 2.2)), 0, { ...SHOCK, shock: 0.2, lookY: 0.5 }, 0.3 * (1 - u)); },
    () => camAt(V(1.6, -2.6, 2.6), V(0, 3.0, 0), 20, 6, V(0, 2, 0)), { zm: { preset: 'craneUp', crane: 0.25 } });
  // "Then it collapses.": the cells fold and flap
  shot(37.1, 38.9, 'sky', 'skyLow', (tv0, u) => { SU.alt(120 - u * 10); hang(joanJ, C0, 0.5 + u * 0.8, tv0, reserve, 1, ease(clamp01(u * 1.5)), { ...SHOCK, shock: 0.5, mouth: 'o', mouthOpen: 0.5, lookY: 0.6 }, 0.2 * Math.sin(tv0 * 3)); },
    () => camAt(V(3.4, 0.6, 4.0), V(0, 2.0, 0), 20, 6, V(0, 2, 0)), { zm: { preset: 'pushFace', dolly: 0 } });
  // "She falls the last stretch": down under the broken canopy, the ground rushing up
  shot(38.9, 40.6, 'sky', 'skyLow', (tv0, u) => { SU.alt(95 - u * 40); hang(joanJ, C0, 1.3 + tv0, tv0, reserve, 1, 1, { ...SHOCK, shock: 0.7, mouth: 'o', mouthOpen: 0.5 }, 0.3 * Math.sin(tv0 * 4)); },
    () => camAt(V(3.6, 1.6, 2.6), V(0, -0.6, 0), 22, 6, C0), { zm: { preset: 'followFall', dolly: 0.1 } });
  // "at about eighty miles an hour.": from the grass beside the mound, looking up as she comes down
  shot(40.6, 42.9, 'field', 'field', (tv0, u) => { FU.ants(tv0, [], 0); hang(joanJ, V(1.0, 9 - 4 * u, -1.6), tv0 * 1.5, tv0, reserve, 1, 1, { ...SHOCK, shock: 0.7, mouth: 'o' }, 0.3 * Math.sin(tv0 * 4)); },
    () => camAt(V(-0.6, 0.35, 1.3), V(1.0, 7.5, -1.6), 20, 8, V(1.0, 7, -1.6)), { zm: { preset: 'groundLookUp' } });

  // ===== "And she lands...": wide on the pasture: a small figure drops onto the mound, a puff of dust
  const puff = (k) => { dust.visible = k > 0; dust.position.copy(FD.MOUND); dust.children.forEach((m) => { m.position.copy(m.userData.d).multiplyScalar(0.4 + 1.6 * k); m.scale.setScalar(0.5 + 2 * k); m.material.opacity = 0.55 * (1 - k); }); };
  shot(42.9, 45.3, 'field', 'field', (tv0, u) => {
    FU.ants(tv0, [], 0);
    if (u < 0.6) { const k = u / 0.6; hang(joanJ, V(0.2, lerp(8.5, 1.3, k * k), lerp(-0.5, 0, k)), tv0, tv0, reserve, 1, 1, { ...SHOCK, shock: 0.6 }, 0.3); }
    else { onMound(joanJ, tv0); puff(clamp01((u - 0.6) / 0.4)); }
  }, () => camAt(V(-7, 2.4, 13), V(0, 3.2, 0), 24, 8, V(0, 0.4, 0)), { zm: { preset: 'pullReveal', dolly: -0.1 } });
  // "right on top of a mound of fire ants.": down onto her, lying still on the red-brown mound, the canopy on the grass
  shot(45.3, 48.0, 'field', 'field', (tv0, u) => { onMound(joanJ, tv0); antsOn(tv0, 0.1 + 0.1 * u); puff(0.75 + 0.25 * u); },
    () => camAt(V(1.6, 2.1, 2.2), V(0, 0.4, 0.2), 24, 4, V(0, 0.45, 0.2)), { zm: { preset: 'craneDown', crane: -0.25 } });
  // "The ants attack.": close on her hand and sleeve, the ants pouring over them
  shot(48.0, 50.85, 'field', 'field', (tv0, u) => { onMound(joanJ, tv0); antsOn(tv0, 0.25 + 0.35 * u); },
    () => camAt(K.hR.clone().add(V(0.35, 0.3, 0.3)), K.hR.clone().add(V(0, -0.02, 0)), 30, 2.4, K.hR), { zm: { preset: 'pushFace', dolly: 0 } });
  // "Again and again.": her face, eyes shut, the ants on the collar and shoulder
  shot(50.85, 52.3, 'field', 'field', (tv0) => { onMound(joanJ, tv0, { worry: 0.8, brow: -0.2 }); antsOn(tv0, 0.65); },
    () => camAt(K.face.clone().addScaledVector(dirs(LY)[0], -0.45).addScaledVector(dirs(LY)[1], 0.35).add(V(0, 0.4, 0)), K.face.clone().addScaledVector(dirs(LY)[0], -0.15), 26, 2.6, K.face), { zm: { preset: 'drift' } });
  // "More than two hundred stings.": straight above her on the mound, ants everywhere
  shot(52.3, 55.0, 'field', 'field', (tv0) => { onMound(joanJ, tv0); antsOn(tv0, 0.8); },
    () => camAt(V(0.15, 3.0, 0.65), V(0, 0.3, 0.55), 26, 6, V(0, 0.4, 0.5)), { zm: { preset: 'craneUp', crane: 0.3, dolly: 0 } });

  // ===== "And doctors believe that's what saved her.": the hospital, the doctor at her bed with the chart
  const docChart = (tv0, s = {}) => {
    stand(doc, 0.95, 0.1, -Math.PI / 2 + 0.35, tv0, 6, { ...CALM, lookY: -0.4, ...s });
    const c = rel(doc, 0.32, 0, -0.1); chart.visible = true; chart.position.copy(c); chart.rotation.set(-0.6, doc.root.rotation.y, 0, 'YXZ'); chart.updateMatrixWorld(true);
    doc.set({ handR: 'grip', handL: 'grip' }); doc.reach('R', chart.localToWorld(V(-0.11, -0.05, 0.0))); doc.reach('L', chart.localToWorld(V(0.11, -0.05, 0.0)));
  };
  shot(55.0, 58.6, 'hosp', 'hosp', (tv0) => { monitor(tv0, 0); lieBed(joanH, tv0, { eyeOpen: 0.02 }); docChart(tv0, { lookY: -0.2, lookX: -0.3 }); stand(nurse, -0.85, 0.7, Math.PI / 2 - 0.3, tv0, 7, { ...CALM, lookY: -0.3 }); nurse.set({ handR: 'flat' }); nurse.reach('R', V(-0.52, 0.84, 0.45)); },
    () => camAt(V(-1.2, 1.55, 2.6), V(0.3, 1.0, -0.4), 22, 5, V(0, 0.9, 0)), { zm: { preset: 'slideFaces', slide: 0.3, push: -0.06, dolly: 0 } });

  // ===== "The stings shocked her body...": back in the grass, her face, still; the ants
  shot(58.6, 62.0, 'field', 'field', (tv0) => { onMound(joanJ, tv0, { worry: 0.6 }); antsOn(tv0, 0.6); },
    () => camAt(K.face.clone().addScaledVector(dirs(LY)[0], -0.55).add(V(0, 0.5, 0)), K.face.clone(), 28, 2.4, K.face), { zm: { preset: 'pushFace', dolly: 0 } });
  // "and kept her heart beating...": the van comes up the farm track, lights flashing
  const van = (t, tv0) => { const p = FD.TRACK(t); FU.van.position.set(p.x, 0, p.z); FU.van.userData.flash(tv0); };
  shot(62.0, 63.0, 'field', 'field', (tv0, u) => { onMound(joanJ, tv0); antsOn(tv0, 0.5); van(0.55 + 0.3 * u, tv0); },
    () => camAt(V(2.6, 1.3, -1.4), V(-9, 0.4, 8), 22, 8, V(-6, 0.5, 6)), { zm: { preset: 'pullReveal', dolly: -0.1 } });
  // "until the paramedics arrived.": two medics kneel at her side, hands on her shoulder and arm, the kit and the board
  shot(63.0, 65.35, 'field', 'field', (tv0) => {
    onMound(joanJ, tv0); antsOn(tv0, 0.2); van(1, tv0);
    const [f, r] = dirs(LY), c = K.c;
    kneel(med1, c.x + r.x * 0.75, c.z + r.z * 0.75, LY + Math.PI / 2, tv0, 4, { ...TENSE, lookY: -0.6 }); med1.set({ handR: 'flat', handL: 'flat' });
    med1.reach('R', c.clone().addScaledVector(r, 0.2).addScaledVector(f, -0.15).add(V(0, 0.02, 0))); med1.reach('L', K.hL.clone().add(V(0, 0.03, 0)));
    kneel(med2, c.x - r.x * 0.8 + f.x * 0.5, c.z - r.z * 0.8 + f.z * 0.5, LY - Math.PI / 2, tv0, 6, { ...TENSE, lookY: -0.5 }); med2.set({ handR: 'flat' });
    med2.reach('R', K.hR.clone().add(V(0, 0.03, 0)));
    kit.visible = true; kit.position.copy(c).addScaledVector(r, 1.0).addScaledVector(f, 0.6); kit.position.y = 0; kit.rotation.y = LY;
    board.visible = true; board.position.copy(c).addScaledVector(r, -1.3).addScaledVector(f, 0.3); board.position.y = 0.02; board.rotation.y = LY;
  }, () => camAt(V(2.6, 1.5, 2.6), V(0.2, 0.55, 0.3), 24, 4, V(0.2, 0.5, 0.3)), { zm: { preset: 'orbitHero', orbit: 14, dolly: 0 } });

  // ===== "She's in a coma for two weeks.": night, the monitor's green line, the empty chair
  shot(65.35, 67.7, 'hosp', 'hospNight', (tv0) => { monitor(tv0, 0); lieBed(joanH, tv0, { eyeOpen: 0.02 }); },
    () => camAt(V(1.6, 2.1, 2.4), V(-0.3, 0.9, -0.5), 22, 5, V(0, 0.9, -0.4)), { zm: { preset: 'craneDown', crane: -0.25, dolly: 0 } });
  // "Then... she opens her eyes.": morning, her eyes open
  shot(67.7, 69.85, 'hosp', 'hospMorning', (tv0, u) => { monitor(tv0, 0); lieBed(joanH, tv0, { eyeOpen: lerp(0.02, 1, ease(clamp01((u - 0.3) * 2.5))), lookY: 0.3, mouth: 'line' }); },
    () => { const f = K.face; return camAt(f.clone().add(V(0.35, 0.55, 0.5)), f.clone(), 28, 2.4, f); }, { zm: { preset: 'pushFace', dolly: 0 } });
  // "Operation after operation.": the doctor and the nurse at her bed, day after day
  shot(69.85, 71.75, 'hosp', 'hosp', (tv0) => { monitor(tv0, 0); lieBed(joanH, tv0, { eyeOpen: 0.8, lookX: 0.5, lookY: 0.3 }); docChart(tv0); stand(nurse, -0.85, 0.7, Math.PI / 2 - 0.3, tv0, 7, { ...JOY, lookY: -0.3 }); nurse.set({ handR: 'flat' }); nurse.reach('R', V(-0.52, 0.84, 0.45)); },
    () => camAt(V(0.6, 1.5, 3.0), V(0, 1.0, -0.4), 24, 5, V(0, 1.0, 0)), { zm: { preset: 'pullReveal', dolly: 0 } });
  // "Month after month.": on her feet with a walking frame, the nurse beside her
  const walking = (tv0, u) => {
    const A = V(1.2, 0, 1.6), B = V(1.2, 0, -0.6); const p = lv(A, B, u * 0.55);
    stand(joanH, p.x, p.z, Math.PI, tv0, 2, { ...JOY, lookY: -0.1, walk: u * 2, walkAmt: 0.4 });
    HU.frame.position.copy(p).add(V(0, 0, -0.4)); HU.frame.rotation.y = 0; HU.frame.updateMatrixWorld(true);
    joanH.set({ handR: 'grip', handL: 'grip' }); joanH.reach('R', HU.frame.localToWorld(V(0.25, 0.88, 0))); joanH.reach('L', HU.frame.localToWorld(V(-0.25, 0.88, 0)));
    stand(nurse, p.x - 0.75, p.z + 0.25, Math.PI - 0.3, tv0, 7, { ...JOY, mouthOpen: 0.15, lookX: 0.4 }); nurse.set({ handR: 'flat' }); nurse.reach('R', joanH.point('chest').addScaledVector(rightOf(joanH), 0.18).add(V(0, 0.08, 0.1)));
  };
  shot(71.75, 73.6, 'hosp', 'hosp', (tv0, u) => { walking(tv0, u); },
    () => camAt(V(-1.0, 1.5, -1.6), V(1.2, 1.1, 0.8), 22, 4, V(1.2, 1.0, 0.8)), { zm: { preset: 'drift', push: -0.08, dolly: 0 } });
  // "And the twist?": her face, a grin
  shot(73.6, 74.75, 'hosp', 'hosp', (tv0) => { walking(tv0, 1); joanH.set({ ...JOY, mouthOpen: 0.35 }); },
    () => camFace(joanH, 0.85, 0.1, 0, 28, 2.4), { zm: { preset: 'crashFace', dolly: 0 } });

  // ===== 2001: "Two years later, she went back up in a plane...": the plane in the golden sky
  shot(74.75, 76.8, 'sky', 'sky2', (tv0) => { SU.alt(SKY.HIGH); SU.rush(tv0, 0, false); flyPlane(C0, tv0, 0.05); },
    () => camAt(V(-7, -1.6, 9), V(0, 0.6, 0), 24, 8, C0), { zm: { preset: 'craneUp', crane: 0.3 } });
  // "...and she jumped again.": out of the door, arms wide, laughing
  shot(76.8, 79.25, 'sky', 'sky2', (tv0, u) => {
    SU.alt(SKY.HIGH); SU.rush(tv0, 0, false);
    if (u < 0.35) inDoor(joan2, tv0, { mouthOpen: 0.4 });
    else { flyPlane(C0, tv0, 0); plane.rotation.set(0, 0, 0); const k = (u - 0.35) / 0.65; arch(joan2, V(1.3 + 1.8 * k, 0.2 - 2.4 * k * k, -0.2 - 3 * k), Math.PI / 2 - 0.5 * k, tv0, { ...JOY, mouthOpen: 0.5 }, 0.3 * (1 - k)); }
  }, () => camAt(V(2.8, 0.9, 2.6), V(1.2, 0.2, -0.8), 22, 4, V(1.0, 0.4, -0.5)), { zm: { preset: 'pullReveal', dolly: -0.15 } });
  // "Would you ever jump again?": under a bright canopy, smiling into the lens
  const flying = (tv0, s = {}) => { SU.alt(160); hang(joan2, C0, 0.3 + 0.05 * Math.sin(tv0), tv0, happy, 1, 0, { ...JOY, mouthOpen: 0.4, lookY: 0.05, ...s }); };
  shot(79.25, 80.9, 'sky', 'sky2', (tv0) => flying(tv0),
    () => ({ pos: K.face.clone().addScaledVector(K.f, 1.3).add(V(0.2, 0.1, 0)), look: K.face.clone().add(V(0, 0.4, 0)), lens: 22, focus: K.face, fstop: 3 }), { zm: { preset: 'pushFace' } });
  // "Tell me below.": wide, her and the canopy over the fields
  shot(80.9, 82.0, 'sky', 'sky2', (tv0) => flying(tv0, { mouthOpen: 0.5 }),
    () => camAt(V(4.2, 0.5, 5.6), V(0, 2.4, 0), 22, 6, V(0, 2, 0)), { zm: { preset: 'drift', push: -0.08 } });
  // "Because this is the true story of...": back into the freefall, blending into the hook framing (loop)
  const ENDK0 = 82.0;
  shot(82.0, DURATION - O + 0.01, 'sky', 'sky', (tv0) => hookCast(tv0),
    (tv0) => { const h = hookCam(), w = ease(clamp01((tv0 - ENDK0 - O) / 1.8)); const a = { pos: V(2.2, -4.5, 3.4), look: V(0, 0.9, 0) }; return { pos: lv(a.pos, h.pos, w), look: lv(a.look, h.look, w), lens: lerp(24, 22, w), focus: K.face, fstop: 3.2 }; }, { zm: 'still' });

  const CARDS = [[10.0, 11.6, '1999'], [17.4, 19.2, '14,500 FT'], [33.9, 35.4, '700 FT'], [39.2, 42.1, '80 MPH'], [52.5, 54.6, '200+ STINGS'], [65.6, 67.5, '2 WEEKS'], [73.7, 74.6, 'THE TWIST'], [75.0, 76.6, '2001']];
  const LOWER = [{ s: 6.2, e: 9.4, text: 'JOAN MURRAY', sub: 'CHARLOTTE, NORTH CAROLINA' }];

  return ctx.finish({
    SETS, PROPS, LIGHTS, CARDS, LOWER,
    reset: () => {
      plane.visible = false; SU.alt(SKY.HIGH); SU.rush(0, 0, false); FU.van.position.copy(FD.VAN0); FU.ants(0, [], 0);
      HU.blanket.position.set(0, 0.74, 0.32); HU.blanket.scale.set(1, 1, 1); HU.foot.visible = false; HU.frame.position.set(1.7, 0, 2.2); HU.frame.rotation.y = 0;
      DU.wind(0);
    },
  });
}
