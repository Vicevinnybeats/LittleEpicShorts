// Day 30 (~76 s): "Twelve boys trapped in a flooded cave... and the whole world came to get them out." The Wild Boars, a
// boys' football team from northern Thailand, and their young coach. June 2018: after practice they leave their bikes outside
// Tham Luang cave, just a quick look inside; the rain comes, the water rises behind them and blocks the way out; they climb
// deeper onto a rock in the dark, no food, just their flashlights; the coach, once a monk, teaches them to sit still and
// breathe slowly; outside thousands come to help (pumps, soldiers, divers from all over the world); on day ten two British
// divers come up out of the water ("How many of you?" "Thirteen." "Brilliant."); the way out is four kilometres of dark
// flooded tunnels; a former Navy diver, Saman Kunan, gives his life bringing air into the cave (a statue of him stands near
// the cave today); the boys are put to sleep and carried out one by one; day eighteen, all thirteen out, alive; the twist:
// eleven of the boys became monks for nine days to honour Saman.
// Owner rules: Saman Kunan named with respect and NEVER shown (his lines play over the empty passage with the row of air
// tanks, then the flowers and candles at the cave mouth: no statue, no likeness). No logos, no flags, no insignia, no club
// crest, no faces in the water or sky, no needles or medical close-ups (sleep = a calm face in a dive mask), stylised people.
// Frame: luck_base.js. Sets: sets_ep30.js. Shot times are VOICE times; scene time = voice + O.
import * as THREE from 'three';
import { luckInit, V, ease, lerp, lv, clamp01, TENSE, CALM, JOY, SHOCK } from './luck_base.js';
import { makeCave30, CV, makeSump30, SU, makeMouth30, OT, makeTemple30, TM, makeNovice, makeTorch } from './sets_ep30.js';
import { makeRain } from './sets_ep4.js';
import { makeExtra } from './sets_ep2.js';
import { tmesh, G, rbox } from './toon.js';
import { put } from './sets_ep3.js';

export const DURATION = 76.6;
const L = (o) => ({ tint: [1, 1, 1], ...o });
const LIGHTS = {
  day: L({ key: [0.45, 0.8, 0.45], keyC: [1, 0.95, 0.86], shade: [0.5, 0.58, 0.56], rim: [1, 0.94, 0.82], fog: '#c8d6cc', dens: 0.006, sky: ['#eef0e0', '#a8c8d0', '#4a86b0'], sun: [0.5, 0.5, 0.6] }),
  rain: L({ key: [0.3, 0.9, 0.3], keyC: [0.68, 0.72, 0.74], shade: [0.34, 0.4, 0.42], rim: [0.76, 0.82, 0.86], fog: '#6e7c7e', dens: 0.018, sky: ['#8e9a9c', '#6a7678', '#40494c'], sun: [0, -1, 0] }),
  camp: L({ key: [0.4, 0.8, 0.4], keyC: [0.86, 0.86, 0.82], shade: [0.42, 0.48, 0.48], rim: [0.9, 0.9, 0.86], fog: '#9aa6a2', dens: 0.012, sky: ['#c4ccc8', '#94a2a4', '#5a6a70'], sun: [0, -1, 0] }),
  night: L({ key: [-0.3, 0.7, 0.7], keyC: [0.62, 0.6, 0.56], shade: [0.08, 0.1, 0.17], rim: [0.6, 0.68, 0.86], fog: '#0e1420', dens: 0.022, tint: [0.86, 0.92, 1.08], sky: ['#26324a', '#141c2e', '#070a14'], sun: [0, -1, 0] }),
  cave: L({ key: [0.3, 0.55, 0.75], keyC: [0.86, 0.76, 0.6], shade: [0.13, 0.12, 0.11], rim: [0.55, 0.48, 0.36], fog: '#0b0907', dens: 0.07, sky: null, clear: '#0a0806' }),
  caveWide: L({ key: [0.3, 0.6, 0.75], keyC: [0.8, 0.72, 0.58], shade: [0.12, 0.11, 0.1], rim: [0.5, 0.44, 0.34], fog: '#0b0907', dens: 0.04, sky: null, clear: '#0a0806' }),
  calm: L({ key: [0.3, 0.6, 0.75], keyC: [0.92, 0.8, 0.6], shade: [0.16, 0.14, 0.12], rim: [0.62, 0.52, 0.36], fog: '#0e0b08', dens: 0.06, sky: null, clear: '#0c0906', tint: [1.04, 1.0, 0.92] }),
  torch: L({ key: [0.3, 0.6, 0.75], keyC: [0.94, 0.82, 0.62], shade: [0.3, 0.26, 0.22], rim: [0.66, 0.56, 0.4], fog: '#120e0a', dens: 0.03, sky: null, clear: '#14100b', tint: [1.04, 1.0, 0.92] }),   // QA: the torch close-up read as black
  under: L({ key: [0.2, 1, 0.2], keyC: [0.62, 0.86, 0.84], shade: [0.18, 0.28, 0.3], rim: [0.5, 0.82, 0.8], fog: '#10302f', dens: 0.08, sky: null, clear: '#0a2022' }),
  temple: L({ key: [0.5, 0.65, 0.6], keyC: [1, 0.93, 0.8], shade: [0.56, 0.54, 0.56], rim: [1, 0.92, 0.78], fog: '#ece4cc', dens: 0.006, sky: ['#f6eed8', '#bcd4dc', '#5a8cb8'], sun: [0.5, 0.45, 0.6] }),
};

export async function init(canvasEl, words) {
  const ctx = await luckInit(canvasEl, words, { DURATION });
  const { K, O, place, face, fwdOf, rightOf, front, rel, stand, kneel, blinkAt } = ctx;
  const shot = ctx.shot;

  // ---------- sets ----------
  const cave = makeCave30(), sump = makeSump30(), out = makeMouth30(), temple = makeTemple30();
  const SETS = { cave, sump, out, temple };
  Object.values(SETS).forEach((g) => ctx.scene.add(g));
  const CU = cave.userData, SUU = sump.userData, OU = out.userData;
  const rain = makeRain(2600, [30, 22, 30], 30); ctx.scene.add(rain);
  const rainN = makeRain(2400, [9, 8, 9], 31); rainN.material.color.set('#eef4fa'); ctx.scene.add(rainN);

  // ---------- people ----------
  const SK = ['#c99468', '#b8845a', '#d0a070', '#c08a5e'], SKD = ['#a8764e', '#966844', '#ae8256', '#a06e48'];
  const JERSEY = '#c8342a';
  const kid = (name, i, extra = {}) => ctx.person(name, 'guddu', { shirt: JERSEY, trousers: ['#1e2230', '#2a2a36', '#1e2230', '#3a3a44'][i % 4], shoes: ['#e8e4dc', '#2a2a30', '#3a5a8a', '#e8e4dc'][i % 4], hair: '#1a1416', skin: SK[i % 4], skinD: SKD[i % 4], ...extra });
  const B = []; for (let i = 0; i < 8; i++) B.push(kid('b' + i, i));
  const coach = ctx.person('coach', 'guddu', { kid: false, shirt: '#6a6e74', trousers: '#2a2e36', jacket: '#5a5e66', shoes: '#2a2a30', hair: '#1a1416', age: 0.1, skin: SK[0], skinD: SKD[0] });
  const diver = (name, hair, skin, tankC) => ctx.person(name, 'packard', { hair, age: 0.35, tankC, ...(skin ? { skin, skinD: skin } : {}) });
  const dv1 = diver('dv1', '#6a4a30', null, '#e8c23a'), dv2 = diver('dv2', '#3a2a22', null, '#d8d6cf'), dv3 = diver('dv3', '#2a2426', '#c08a5e', '#e8c23a');
  const bs = ctx.person('bs', 'guddu', { shirt: '#1a1d22', trousers: '#1a1d22', jacket: null, hair: '#1a1416', skin: SK[1], skinD: SKD[1], scuba: '#1a1d22', tank: true, tankC: '#d8d6cf' });
  const r1 = ctx.person('r1', 'rescuer', { skin: SK[2], skinD: SKD[2] }), r2 = ctx.person('r2', 'rescuer', { skin: SK[3], skinD: SKD[3], hardhat: '#e8c23a' });
  const ROBE = '#e0862a';
  const NV = []; for (let i = 0; i < 4; i++) NV.push(ctx.person('nv' + i, 'guddu', { shirt: ROBE, trousers: '#d8782a', jacket: null, shawl: '#d0701e', hair: '#5a4436', shoes: '#c98e62', skin: SK[i], skinD: SKD[i] }));
  const coachNv = ctx.person('coachNv', 'guddu', { kid: false, shirt: ROBE, trousers: '#d8782a', jacket: null, shawl: '#c8661a', hair: '#5a4436', shoes: '#c98e62', age: 0.1, skin: SK[0], skinD: SKD[0] });

  // background boys (simple extras) and background novices
  const KX = []; for (let i = 0; i < 4; i++) { const e = makeExtra(3200 + i, { coat: JERSEY, trousers: '#1e2230', hair: '#1a1416' }); e.scale.setScalar(0.72); ctx.scene.add(e); KX.push(e); }
  const NX = []; for (let i = 0; i < 7; i++) { const n = makeNovice(3300 + i, SK[i % 4]); ctx.scene.add(n); NX.push(n); }

  // ---------- props ----------
  const T = [0, 1, 2, 3, 4].map((i) => { const t = makeTorch(['#3a6aa8', '#e8c23a', '#c8342a', '#2a2a2e', '#3a8a4a'][i]); ctx.scene.add(t); return t; });
  const HL = [0, 1, 2].map(() => { const t = makeTorch('#2a2a2e'); t.scale.setScalar(0.8); ctx.scene.add(t); return t; }); // dive headlamps
  const ball = new THREE.Group(); put(ball, tmesh(G.sphere(0.11, 20, 14), '#f4f2ec', { outline: 0.7 }), 0, 0, 0); for (let i = 0; i < 8; i++) { const a = i * 2.4, b = Math.acos(1 - 2 * (i + 0.5) / 8); put(ball, tmesh(G.sphere(0.035, 10, 8), '#1e1e22', { outline: 0 }), 0.1 * Math.sin(b) * Math.cos(a), 0.1 * Math.cos(b), 0.1 * Math.sin(b) * Math.sin(a)); } ctx.scene.add(ball);
  const stretcher = new THREE.Group(); put(stretcher, tmesh(rbox(0.62, 0.14, 1.9, 0.05), '#e8742a', { outline: 0.7 }), 0, 0, 0); for (const s of [-1, 1]) put(stretcher, tmesh(G.cyl(0.02, 0.02, 2.3, 8), '#b8b8be', { outline: 0.3 }), s * 0.33, 0.06, 0, Math.PI / 2, 0, 0); put(stretcher, tmesh(rbox(0.5, 0.08, 1.2, 0.04), '#c8ccd2', { outline: 0.5 }), 0, 0.13, -0.15); ctx.scene.add(stretcher);
  const PROPS = [rain, rainN, ...KX, ...NX, ...T, ...HL, ball, stretcher];

  // ---------- helpers ----------
  const camAt = (pos, look, lens = 26, fstop = 4, focus = null, extra = {}) => ({ pos, look, lens, focus: focus || look, fstop, ...extra });
  const camFace = (p, d, side = 0, up = 0, lens = 26, fstop = 2.8, lookUp = 0, extra = {}) => { const f = face(p); return { pos: front(p, d, side, up), look: f.clone().add(V(0, lookUp, 0)), lens, focus: f, fstop, ...extra }; };
  const gCV = (x, z) => CV.h(x, z), gOT = (x, z) => OT.h(x, z);
  // the top of the rock / floor under (x, z) in the cave (raycast once, cached): seats on the ledge rock
  const ray = new THREE.Raycaster(), topC = new Map();
  const topY = (x, z, y0 = 3.6) => {
    const k = `${x.toFixed(2)},${z.toFixed(2)}`; if (topC.has(k)) return topC.get(k);
    cave.updateMatrixWorld(true); ray.set(V(x, y0, z), V(0, -1, 0));
    const h = ray.intersectObject(cave, true).find((i) => i.object.isMesh && !(i.object.material && i.object.material.isMeshBasicMaterial) && !(i.object.material && i.object.material.transparent));
    const y = h ? h.point.y : CV.h(x, z); topC.set(k, y); return y;
  };
  // sitting on the rock/floor with the knees up, arms round the shins (a cold, tired hug)
  const hug = (p, x, z, ry, tv, seed, s = {}, arms = true) => {
    ctx.GROUND = () => 0; const y = topY(x, z); place(p, x, y, z, ry);
    p.set({ sit: 1.45, knee: 1.6, blink: blinkAt(tv, seed), hunch: 0.35, ...CALM, ...s }); p.sitOn(y + 0.02); p.root.updateMatrixWorld(true);
    if (arms) { p.set({ handR: 'relax', handL: 'relax' }); const f = fwdOf(p), r = rightOf(p); for (const [sd, sg] of [['R', 1], ['L', -1]]) { const ft = p.point('foot' + sd), c = p.point('chest'); const tg = lv(ft, c, 0.5).addScaledVector(r, sg * 0.03).addScaledVector(f, 0.06); p.reach(sd, tg, { fixed: true, quiet: true }); } }
    return p;
  };
  // sitting still, eyes closed, hands resting in the lap (meditation)
  const still = (p, x, z, ry, tv, seed, s = {}) => {
    ctx.GROUND = () => 0; const y = topY(x, z); place(p, x, y, z, ry);
    p.set({ sit: 1.25, knee: 1.75, eyeOpen: 0.05, blink: 0, ...CALM, hunch: 0.1, ...s }); p.sitOn(y + 0.02); p.root.updateMatrixWorld(true);
    const f = fwdOf(p), c = p.point('chest'), lap = lv(p.point('footR'), p.point('footL'), 0.5).lerp(c, 0.45).addScaledVector(f, 0.02); lap.y = Math.max(lap.y, p.point('seat').y + 0.12);
    p.set({ handR: 'relax', handL: 'relax' }); p.reach('R', lap.clone().addScaledVector(rightOf(p), 0.04), { fixed: true, quiet: true }); p.reach('L', lap.clone().addScaledVector(rightOf(p), -0.04).add(V(0, 0.02, 0)), { fixed: true, quiet: true });
    return p;
  };
  // the group on the rock (boys round the coach, facing the slope and the water at +z)
  const SEATS = [[-1.2, -35.4, 0.25], [-0.45, -35.2, 0.05], [0.4, -35.3, -0.1], [1.2, -35.6, -0.3], [-1.9, -36.4, 0.5], [1.9, -36.5, -0.55], [-0.9, -36.9, 0.2], [0.9, -37.0, -0.2]];
  const COACH = [0.0, -36.2, 0];
  const XSEATS = [[-2.6, -37.6, 0.7], [2.5, -37.7, -0.7], [-1.6, -38.2, 0.3], [1.5, -38.3, -0.3]];
  const torchAt = (t, p, side, aim, len = 4, op = 0.14) => { t.visible = true; t.position.copy(p.point('hand' + side)); t.lookAt(aim); t.userData.beam(len, true, op); };
  const kidsX = (mode, tv) => KX.forEach((e, i) => { const [x, z, ry] = XSEATS[i]; e.visible = true; const y = topY(x, z); e.userData.walk(0, 0); e.userData.sit(); e.position.set(x, y - 0.5, z); e.rotation.set(0, ry, 0); e.userData.head.rotation.set(mode === 'still' ? 0.35 : 0.1 * Math.sin(tv + i), 0, 0); });
  const group = (tv, mode = 'hug', s = {}) => {
    SEATS.forEach(([x, z, ry], i) => { const ex = { lookX: 0.15 * Math.sin(i * 1.7), ...(s[i] || s.all || {}) }; if (mode === 'still') still(B[i], x, z, ry, tv, i, ex); else hug(B[i], x, z, ry, tv, i, { ...TENSE, worry: 0.5, ...ex }, i !== 2); });
    if (mode === 'still') still(coach, COACH[0], COACH[1], COACH[2], tv, 9, { ...(s.coach || {}) }); else hug(coach, COACH[0], COACH[1], COACH[2], tv, 9, { ...CALM, ...(s.coach || {}) }, false);
    if (mode !== 'still') { coach.set({ handR: 'relax', handL: 'open' }); coach.reach('R', B[1].point('chest').add(V(0.05, 0.12, -0.05)), { fixed: true, quiet: true }); coach.reach('L', rel(coach, 0.25, -0.2, -0.25), { fixed: true, quiet: true }); }
    kidsX(mode, tv); K.cf = face(coach); K.g = lv(face(B[1]), face(coach), 0.5);
  };
  // the torch the boy b2 holds (beam out over the water) + one lying on the rock
  const groupTorch = (tv, len = 5) => { B[2].set({ handR: 'grip', handL: 'relax' }); const c = B[2].point('chest'); B[2].reach('R', c.clone().addScaledVector(fwdOf(B[2]), 0.3).add(V(0.08, -0.05, 0)), { fixed: true, quiet: true }); torchAt(T[0], B[2], 'R', V(0.6 + 1.2 * Math.sin(tv * 0.6), 0.4, -26), len); T[1].visible = true; const y = topY(1.5, -35.0); T[1].position.set(1.5, y + 0.03, -35.0); T[1].rotation.set(0, 0.4, 0); T[1].lookAt(V(4, y + 0.5, -32)); T[1].userData.beam(3, true, 0.1); };
  const walkers = (tv, u, A, B2, list, sp = 8, s = {}) => list.forEach(([p, dx, dz, ph], i) => { ctx.walkTo(p, A.clone().add(V(dx, 0, dz)), B2.clone().add(V(dx, 0, dz)), u, sp, { ...JOY, ...s, blink: blinkAt(tv, i) }); p.set({ walk: tv * 7.5 + ph, walkAmt: 1 }); });
  const xWalk = (tv, A, B2, u, offs) => KX.forEach((e, i) => { const o = offs[i]; if (!o) return; e.visible = true; const p = lv(A, B2, u).add(V(o[0], 0, o[1])); e.position.set(p.x, ctx.GROUND(p.x, p.z), p.z); const d = B2.clone().sub(A); e.rotation.set(0, Math.atan2(d.x, d.z), 0); e.userData.walk(tv * 7.5 + i * 1.3, 1); e.userData.head.rotation.set(0, 0, 0); });
  // divers: in the water at the foot of the slope (rise 0 under .. 1 head and shoulders out), facing the rock (-z)
  const SURF = [V(-0.6, 0, -24.6), V(0.9, 0, -25.2)];
  const surfaced = (p, i, rise, tv, s = {}, lamp = true) => {
    ctx.GROUND = () => 0; const P = SURF[i]; place(p, P.x, CV.h(P.x, P.z) - 1.55 + 1.05 * ease(rise) + 0.03 * Math.sin(tv * 1.6 + i), P.z, Math.PI + (i ? 0.12 : -0.1));
    p.set({ scuba: 1, hood: 1, blink: blinkAt(tv, 4 + i), ...CALM, armR: 0.5, elbowR: 0.6, armL: 0.5, elbowL: 0.6, ...s });
    if (lamp) { const h = HL[i], f = face(p); h.visible = true; h.position.copy(f).add(V(0, 0.16, 0)).addScaledVector(fwdOf(p), 0.06); h.lookAt(V(COACH[0], 1.8, COACH[1])); h.userData.beam(9, true, 0.12); }
    return p;
  };
  // swimming face down along the sump toward +z (the way out); pos = chest position
  const swim = (p, pos, tv, s = {}) => {
    ctx.GROUND = () => 0; p.root.visible = true; p.set({ scuba: 1, hood: 1, walk: tv * 5, walkAmt: 0.5, ...CALM, eyeOpen: 0.8, lookY: 0.6, ...s });
    p.root.position.set(0, 0, 0); p.root.rotation.set(Math.PI / 2 - 0.08, 0, 0); p.root.updateMatrixWorld(true);
    const c = p.point('chest'); p.root.position.copy(pos).sub(c); p.root.updateMatrixWorld(true);
  };
  // the sleeping boy in his dive mask, face up, carried in front of the diver
  const sleeper = (pos, tv, yaw = Math.PI) => {
    ctx.GROUND = () => 0; bs.root.visible = true; bs.set({ scuba: 1, hood: 1, eyeOpen: 0, blink: 0, ...CALM, armR: 0.15, armL: 0.15, elbowR: 0.4, elbowL: 0.4 });
    bs.root.position.set(0, 0, 0); bs.root.rotation.set(-Math.PI / 2 + 0.05, yaw, 0); bs.root.updateMatrixWorld(true);
    const c = bs.point('chest'); bs.root.position.copy(pos).sub(c); bs.root.updateMatrixWorld(true);
  };
  const carry = (tv, z, k = 0) => {
    const y = 1.0 + 0.06 * Math.sin(tv * 1.3), x = 0.1 * Math.sin(tv * 0.7);
    swim(dv3, V(x, y + 0.42, z), tv);
    sleeper(V(x + 0.05, y, z + 0.55), tv);
    dv3.set({ handR: 'grip', handL: 'grip' }); dv3.reach('R', bs.point('chest').add(V(0.1, 0.1, 0)), { fixed: true, quiet: true }); dv3.reach('L', V(1.22, SU.LINE_Y, z + 0.9 + 0.2 * Math.sin(tv)), { fixed: true, quiet: true });
    SUU.bubbles([face(dv3).add(V(0, 0.15, 0.1)), face(bs).add(V(0, 0.12, 0))]);
    const h = HL[2]; h.visible = true; h.position.copy(face(dv3)).add(V(0, 0.05, 0.12)); h.lookAt(V(0, 0.9, z + 8)); h.userData.beam(6, true, 0.1);
    K.d = face(dv3); K.b = face(bs);
  };
  // rain boxes centred on a point between the lens and the subject of each shot (update() takes a position)
  const wet = (tv, k = 1, C = V(0, 2, 2)) => { rain.visible = true; rain.userData.update(tv + 10, C, k); rainN.visible = true; rainN.userData.update(tv + 20, C, Math.min(1.6, k * 1.2)); OU.puddles.visible = true; };

  // ===== HOOK "Twelve boys trapped": on the rock in the dark, the water below, one torch beam; a frightened face
  const hookCast = (tv) => { CU.flood(CV.W_FLOOD); group(tv, 'hug', { 1: { ...TENSE, worry: 0.8, lookY: 0.1, lookX: 0.3 } }); groupTorch(tv); };
  const hookCam = () => { const f = face(B[1]); return { pos: f.clone().add(V(0.25, 0.04, 0.95)), look: f.clone().add(V(0, 0.01, 0)), lens: 28, focus: f, fstop: 2.2 }; };
  shot(-1, 1.4, 'cave', 'cave', (tv) => hookCast(tv), () => hookCam(), { zm: { preset: 'pushFace', dolly: 0.06 } });
  // "in a flooded cave...": wide down the dark passage: the black water, the small group high on the rock, the beam
  shot(1.4, 3.1, 'cave', 'caveWide', (tv) => { hookCast(tv); },
    () => camAt(V(1.2, 1.95, -24.0), V(0.1, 1.7, -35.8), 24, 6, V(0, 1.8, -36)), { zm: { preset: 'pullReveal', dolly: -0.12, crane: 0 } });
  // "and the whole world came to get them out.": night at the cave mouth, floodlights, the camp, people everywhere
  shot(3.1, 5.72, 'out', 'night', (tv) => { OU.camp.visible = true; OU.bikes.visible = true; },
    () => camAt(V(2.6, 5.0, 23), V(0, 2.2, -6), 20, 10, V(0, 1, 0)), { zm: { preset: 'craneUp', dolly: -0.1 } });

  // ===== "The Wild Boars.": the team on the path after practice, red shirts, a ball
  const team = (tv, u, A, Bp, sp = 8) => {
    ctx.GROUND = gOT;
    walkers(tv, u, A, Bp, [[B[0], -0.5, 0, 0], [B[1], 0.45, 0.3, 1.1], [B[2], -0.1, 1.0, 2.2], [B[3], 0.6, 1.4, 0.4], [B[4], -0.7, 1.9, 1.7], [B[5], 0.2, 2.4, 2.9], [coach, -0.1, 3.0, 0.8]], sp);
    xWalk(tv, A, Bp, u, [[-0.9, 3.4], [0.6, 3.6], [-0.4, 4.2], [0.7, 4.6]]);
    const k = B[1].point('footR'); ball.visible = true; ball.position.set(k.x + 0.05, OT.h(k.x, k.z) + 0.11 + 0.35 * Math.abs(Math.sin(tv * 3)), k.z + 0.35);
    K.t = lv(face(B[0]), face(B[1]), 0.5); K.tp = B[1].root.position.clone();
  };
  shot(5.72, 6.86, 'out', 'day', (tv, u) => { OU.bikes.visible = false; team(tv, u, V(0.2, 0, 18), V(0.2, 0, 15.5)); },
    () => camAt(K.t.clone().add(V(-1.2, -0.1, -2.7)), K.t.clone(), 26, 3, K.t), { zm: { preset: 'slideFaces', slide: 0.3, dolly: 0 } });
  // "A boys' football team from northern Thailand,": wide: the jungle hill, the path, the small red shirts
  shot(6.86, 9.18, 'out', 'day', (tv, u) => { OU.bikes.visible = false; team(tv, u, V(0.2, 0, 15.5), V(0.2, 0, 12)); },
    () => camAt(V(-2.6, 3.0, 24), V(0, 2.6, 4), 20, 8, K.tp), { zm: { preset: 'pullReveal', dolly: -0.15 } });
  // "and their young coach.": the coach at the back of the group, smiling
  shot(9.18, 11.16, 'out', 'day', (tv, u) => { OU.bikes.visible = false; team(tv, u, V(0.2, 0, 12), V(0.2, 0, 10)); coach.set({ ...JOY, mouthOpen: 0.3, lookX: -0.2 }); },
    () => camFace(coach, 1.3, -0.35, 0.05, 30, 2.6), { zm: { preset: 'pushFace' } });

  // ===== "June, twenty eighteen.": the cave mouth in the hill, the bikes already lined up, the boys walking up
  shot(11.16, 12.84, 'out', 'day', (tv, u) => { team(tv, u, V(0.2, 0, 2.5), V(0.2, 0, 0.5), 6); },
    () => camAt(V(4.5, 2.4, 9), V(0, 3.2, -8), 22, 8, V(0, 1, -6)), { zm: { preset: 'drift', push: 0.05 } });
  // "After practice, they leave their bikes": low along the row of bikes, legs walking past
  shot(12.84, 14.6, 'out', 'day', (tv, u) => { team(tv, u, V(-1.0, 0, -3.2), V(1.2, 0, -5.4), 5); },
    () => camAt(V(-5.7, 0.55, -4.6), V(-2.6, 0.6, -6.0), 24, 3, V(-3.0, 0.5, -5.8)), { zm: { preset: 'slideFaces', slide: 0.35, dolly: 0 } });
  // "outside a cave called Tham Luang.": from behind the boys, the huge dark mouth in front of them
  shot(14.6, 16.6, 'out', 'day', (tv, u) => { ctx.GROUND = gOT; walkers(tv, u, V(0.1, 0, -4.8), V(0.1, 0, -7.2), [[B[0], -0.6, 0, 0], [B[1], 0.5, 0.3, 1.1], [B[2], 0, 0.9, 2.2], [B[3], -0.9, 1.3, 0.4], [coach, 0.4, 1.6, 0.8]], 6); K.tp = B[1].root.position.clone(); },
    () => camAt(V(-0.6, 1.3, 1.5), V(0, 2.6, -10), 22, 6, V(0, 1, -6)), { zm: { preset: 'pullReveal', dolly: -0.12 } });
  // "Just a quick look inside.": inside, torches on, grinning, walking deeper
  shot(16.6, 18.18, 'cave', 'cave', (tv, u) => {
    ctx.GROUND = gCV; CU.flood(CV.W_DRY);
    walkers(tv, u, V(0, 0, 1.5), V(0, 0, -0.8), [[B[1], 0.2, 0, 0], [B[0], -0.6, 0.5, 1.2], [B[3], 0.7, 0.9, 2.1], [coach, -0.1, 1.5, 0.6]], 6, { ...JOY, mouthOpen: 0.4 });
    for (const [i, p] of [[0, B[1]], [2, B[3]]]) { p.set({ handR: 'grip' }); p.reach('R', rel(p, 0.32, 0.12, -0.05), { fixed: true, quiet: true }); torchAt(T[i], p, 'R', p.point('chest').addScaledVector(fwdOf(p), 4).add(V(0.4 * Math.sin(tv), 0.8, 0)), 5); }
    K.f = face(B[1]);
  }, () => { const f = K.f; return camAt(f.clone().add(V(0.5, 0.05, -1.7)), f.clone().add(V(0, -0.05, 0)), 26, 3, f); }, { zm: { preset: 'pushFace' } });

  // ===== "But then the rain comes.": the hill under a dark sky, rain on the jungle and the mouth
  shot(18.18, 19.84, 'out', 'rain', (tv) => { wet(tv, 1, V(2, 3, 3)); },
    () => camAt(V(3.2, 4.0, 8), V(0, 3.4, -8), 22, 8, V(0, 2, -8)), { zm: { preset: 'craneDown', crane: -0.2, dolly: 0 } });   /* QA: higher start - the crane went under the ground in the last 6 frames */
  // "Hard.": water pouring off the cliff, running in a stream into the dark mouth
  shot(19.84, 20.75, 'out', 'rain', (tv) => { wet(tv, 1.3, V(1, 1.5, -5)); },
    () => camAt(V(1.6, 0.9, -3.2), V(0, 1.2, -9.5), 24, 4, V(0, 1, -9)), { zm: { push: -0.12 } });
  // "The water rises behind them...": deep inside, the boys look back; the water climbs up the low sump behind them
  shot(20.75, 22.2, 'cave', 'cave', (tv, u) => {
    ctx.GROUND = gCV; CU.flood(lerp(-1.0, 0.05, ease(u)));
    [[B[0], -0.7, -21.6, 0.2], [B[1], 0.3, -21.2, -0.1], [B[3], 1.1, -22.0, -0.3], [coach, -0.2, -22.6, 0.05]].forEach(([p, x, z, ry], i) => stand(p, x, z, ry, tv, i, { ...TENSE, worry: 0.8, lookY: -0.1 }));
    B[1].set({ handR: 'grip' }); B[1].reach('R', rel(B[1], 0.3, 0.1, -0.05), { fixed: true, quiet: true }); torchAt(T[0], B[1], 'R', V(0, -0.3, -12), 6, 0.18);
    K.f = face(B[1]);
  }, () => camAt(V(-1.2, 1.15, -24.6), V(0.4, 0.6, -15), 22, 5, K.f), { zm: { preset: 'drift', push: 0.06 } });
  // "and blocks the way out.": the water meets the low rock roof of the sump: sealed
  shot(22.2, 23.98, 'cave', 'cave', (tv, u) => { ctx.GROUND = gCV; CU.flood(lerp(0.05, 0.75, ease(u))); stand(B[1], 0.3, -19.4, Math.PI - 0.15, tv, 1, { ...TENSE, worry: 1 }); B[1].set({ handR: 'grip' }); B[1].reach('R', rel(B[1], 0.3, 0.1, -0.05), { fixed: true, quiet: true }); torchAt(T[0], B[1], 'R', V(0, 0.4, -11), 8, 0.2); },
    () => camAt(V(0.9, 1.25, -17.2), V(-0.1, 0.55, -11.5), 26, 4, V(0, 0.6, -12)), { zm: { preset: 'crashFace', push: 0.35, dolly: 0 } });

  // ===== "They climb deeper, onto a rock in the dark.": up the mud slope toward the ledge, torches ahead
  shot(23.98, 26.27, 'cave', 'caveWide', (tv, u) => {
    ctx.GROUND = gCV; CU.flood(0.75);
    walkers(tv, u, V(0, 0, -27.4), V(0, 0, -32.2), [[B[0], -0.5, 0, 0], [B[1], 0.4, 0.5, 1.1], [B[2], -0.2, 1.1, 2.2], [B[3], 0.6, 1.6, 0.4], [coach, 0, 2.2, 0.8]], 5, { ...TENSE, worry: 0.6 });
    [B[0], B[1], B[2], B[3], coach].forEach((p) => { p.set({ hunch: 0.3, walkAmt: 0.8 }); });
    B[1].set({ handR: 'grip' }); B[1].reach('R', rel(B[1], 0.3, 0.1, 0.05), { fixed: true, quiet: true }); torchAt(T[0], B[1], 'R', V(0, 2.2, -37), 7, 0.16);
    K.tp = coach.root.position.clone();
  }, () => camAt(K.tp.clone().add(V(1.3, 1.3, 3.0)), K.tp.clone().add(V(0, 0.9, -4)), 22, 6, K.tp), { zm: { preset: 'craneUp', crane: 0.08, dolly: -0.1 } });
  // "No food.": two boys on the rock, an empty snack bag, a worried look
  shot(26.27, 27.58, 'cave', 'cave', (tv) => { CU.flood(CV.W_FLOOD); group(tv, 'hug', { 3: { ...TENSE, worry: 0.9, lookX: -0.4, lookY: -0.2 }, 1: { ...TENSE, worry: 0.7, lookX: 0.3 } }); groupTorch(tv); },
    () => { const f = lv(face(B[2]), face(B[3]), 0.5); return camAt(f.clone().add(V(0.6, 0.0, 1.6)), f, 28, 2.6, face(B[3])); }, { zm: { preset: 'pushFace' } });
  // "Just their flashlights.": close on the torch in a boy's hand, the beam sweeping the dark water
  shot(27.58, 29.1, 'cave', 'torch', (tv) => { CU.flood(CV.W_FLOOD); group(tv, 'hug'); groupTorch(tv, 8); K.h = T[0].position.clone(); },
    () => camAt(K.h.clone().add(V(-0.55, 0.22, -0.5)), K.h.clone().add(V(0.4, -0.1, 1.6)), 24, 3, K.h), { zm: { preset: 'drift', push: -0.06 } });

  // ===== "Their coach once lived as a monk.": the coach, calm, the boys round him
  shot(29.1, 31.02, 'cave', 'calm', (tv) => { CU.flood(CV.W_FLOOD); group(tv, 'hug', { coach: { lookX: -0.2, lookY: -0.1 } }); groupTorch(tv, 4); },
    () => camFace(coach, 1.15, 0.3, 0.02, 30, 2.6), { zm: { preset: 'pushFace' } });
  // "He teaches them to sit still... and breathe slowly.": all of them still, eyes closed; up and away, slowly
  shot(31.02, 34.19, 'cave', 'calm', (tv, u) => { CU.flood(CV.W_FLOOD); group(tv, 'still', { coach: { eyeOpen: 0.05 } }); [B[0], B[3], coach].forEach((p, i) => p.root.position.y += 0.012 * Math.sin(tv * 1.2 + i)); T[1].visible = true; const y = topY(1.5, -35.0); T[1].position.set(1.5, y + 0.03, -35.0); T[1].lookAt(V(0, y + 2.4, -38)); T[1].userData.beam(3.5, true, 0.12); },
    () => camAt(V(0.4, 3.6, -32.6), V(0, 1.75, -36.4), 22, 4, V(0, 1.8, -36.2)), { zm: { preset: 'craneUp', dolly: -0.08 } });

  // ===== "Outside, thousands of people come to help.": the camp in the rain, wide
  shot(34.19, 36.86, 'out', 'camp', (tv) => { OU.camp.visible = true; wet(tv, 0.6, V(-6, 5, 22)); },
    () => camAt(V(-3.0, 6.0, 28), V(0, 1.6, 4), 20, 10, V(0, 1, 6)), { zm: { preset: 'pullReveal', dolly: -0.15 } });
  // "Pumps.": a pump on its skid, the thick hose running into the mouth
  shot(36.86, 37.58, 'out', 'camp', (tv) => { OU.camp.visible = true; wet(tv, 0.5, V(5, 1.2, -0.5)); },
    () => camAt(V(5.8, 0.75, 0.6), V(3.8, 0.45, -2.6), 22, 3, V(4.2, 0.45, -2.2)), { zm: { preset: 'rushAtLens', push: 0.25, dolly: 0 } });
  // "Soldiers.": helpers in plain olive, in a line by the trucks
  shot(37.58, 38.5, 'out', 'camp', (tv) => { OU.camp.visible = true; wet(tv, 0.5, V(-0.5, 1.5, 8)); },
    () => camAt(V(1.0, 1.5, 6.4), V(-4.6, 1.2, 12.6), 22, 5, V(-4, 1.2, 12)), { zm: { preset: 'slideFaces', slide: 0.3, dolly: 0 } });
  // "Divers from all over the world.": two divers in black with yellow tanks walking up to the mouth, low angle
  shot(38.5, 40.3, 'out', 'camp', (tv, u) => {
    OU.camp.visible = true; wet(tv, 0.4, V(-0.2, 1.5, 0.5)); ctx.GROUND = gOT;
    walkers(tv, u, V(-0.6, 0, 3.0), V(-0.4, 0, 0.6), [[dv1, 0, 0, 0], [dv2, 1.0, 0.6, 1.4], [dv3, -0.9, 1.1, 0.7]], 6, { ...CALM, lookY: 0.1 });
    [dv1, dv2, dv3].forEach((p) => p.set({ scuba: 0, hood: 1, walkAmt: 0.7 })); K.dp = dv1.root.position.clone();
  }, () => camAt(K.dp.clone().add(V(0.9, 0.35, -2.4)), K.dp.clone().add(V(0.2, 1.4, 0)), 20, 4, K.dp.clone().add(V(0, 1.4, 0))), { zm: { preset: 'groundLookUp', dolly: 0 } });

  // ===== "On day ten, two British divers come up out of the water.": from the rock: two lights rise from the black water
  shot(40.3, 42.94, 'cave', 'cave', (tv, u) => { CU.flood(CV.W_FLOOD); group(tv, 'hug', { all: { ...SHOCK, lookY: -0.1 } }); surfaced(dv1, 0, clamp01(u * 1.6), tv); surfaced(dv2, 1, clamp01(u * 1.6 - 0.25), tv); K.dv = lv(face(dv1), face(dv2), 0.5); },
    () => camAt(V(-0.7, 2.0, -32.6), V(0.1, 0.95, -25), 32, 4, V(0.1, 1.0, -25)), { zm: { preset: 'pullReveal', push: -0.1, dolly: 0, crane: 0 } });
  // "How many of you?": the diver close, mask up, calling up to them
  shot(42.94, 44.5, 'cave', 'cave', (tv) => { CU.flood(CV.W_FLOOD); surfaced(dv1, 0, 1, tv, { scuba: 0, talk: tv < 44.1 ? 0.8 : 0, lookY: 0.3, ...JOY, mouthOpen: 0.3 }); surfaced(dv2, 1, 1, tv, { scuba: 0, lookY: 0.3 }); },
    () => { const f = face(dv1); return camAt(f.clone().add(V(0.55, 0.25, -1.35)), f, 28, 2.6, f); }, { zm: { preset: 'pushFace' } });
  // "Thirteen.": a boy answers, lit by the divers' lamps
  shot(44.5, 45.34, 'cave', 'cave', (tv) => { CU.flood(CV.W_FLOOD); group(tv, 'hug', { 1: { ...JOY, mouthOpen: 0.5, lookY: -0.15 } }); groupTorch(tv); },
    () => camFace(B[1], 0.9, 0.2, -0.1, 30, 2.4, 0.02), { zm: { preset: 'drift', push: 0.05 } });
  // "Brilliant.": both divers, grinning, a thumbs-up
  shot(45.34, 46.24, 'cave', 'cave', (tv) => { CU.flood(CV.W_FLOOD); surfaced(dv1, 0, 1, tv, { scuba: 0, ...JOY, mouthOpen: 0.45, lookY: 0.3 }); surfaced(dv2, 1, 1, tv, { scuba: 0, ...JOY, mouthOpen: 0.3, lookY: 0.3 }); dv1.set({ handR: 'fist' }); dv1.reach('R', face(dv1).addScaledVector(fwdOf(dv1), 0.35).add(V(0.25, -0.05, 0)), { fixed: true, quiet: true }); K.dv = lv(face(dv1), face(dv2), 0.5); },
    () => camAt(K.dv.clone().add(V(0.3, 0.35, -2.4)), K.dv, 26, 3, K.dv), { zm: { preset: 'pullReveal', push: -0.1, dolly: 0 } });

  // ===== "But the way out is four kilometres of dark, flooded tunnels.": under water, the guide line into the dark
  shot(46.24, 48.0, 'sump', 'under', (tv) => { SUU.bubbles([]); },
    () => camAt(V(0.2, 1.1, 8 - (0)), V(0.6, 1.1, -6), 22, 5, V(0.8, 1.2, 2)), { zm: { preset: 'drift', push: 0.08 } });
  shot(48.0, 50.14, 'sump', 'under', (tv, u) => { ctx.GROUND = () => 0; swim(dv1, V(0.1, 0.95, -6.5 + u * 1.2), tv); dv1.set({ handL: 'grip' }); dv1.reach('L', V(1.22, SU.LINE_Y, -5.6 + u * 1.2), { fixed: true, quiet: true }); SUU.bubbles([face(dv1).add(V(0, 0.15, 0.1))]); const h = HL[0]; h.visible = true; h.position.copy(face(dv1)).add(V(0, 0.05, 0.12)); h.lookAt(V(0, 0.9, 4)); h.userData.beam(6, true, 0.1); K.d = face(dv1); },
    () => camAt(K.d.clone().add(V(-0.45, 0.3, 1.8)), K.d.clone().add(V(0, -0.1, 0)), 22, 3.5, K.d), { zm: { preset: 'pullReveal', dolly: -0.15, crane: 0.04 } });

  // ===== "A former Navy diver, Saman Kunan,": the empty passage, the row of air tanks against the wall, one lamp (no figure)
  shot(50.14, 52.6, 'cave', 'caveWide', (tv) => { CU.flood(-0.2); CU.tanks.visible = true; CU.line.visible = true; },
    () => camAt(V(1.4, 1.2, -16.6), V(-1.4, 0.4, -20.4), 24, 4, V(-1.5, 0.4, -20)), { zm: { preset: 'drift', push: 0.04 } });
  // "gives his life bringing air into the cave.": slowly back from the tanks, quiet water
  shot(52.6, 55.04, 'cave', 'caveWide', (tv) => { CU.flood(-0.2); CU.tanks.visible = true; CU.line.visible = true; },
    () => camAt(V(0.2, 0.9, -23.4), V(-1.3, 0.35, -19.6), 22, 4, V(-1.5, 0.4, -20)), { zm: { preset: 'pullReveal', dolly: -0.12 } });
  // "Today, a statue of him stands near the cave.": the cave mouth in daylight, flowers and candles at the entrance
  shot(55.04, 57.64, 'out', 'day', (tv) => { OU.memorial.visible = true; OU.bikes.visible = false; },
    () => camAt(V(4.6, 1.2, -4.2), V(2.4, 0.9, -7.0), 24, 3, V(2.6, 0.8, -6.6)), { zm: { preset: 'craneUp', crane: 0.3, dolly: -0.1 } });

  // ===== "So the boys are put to sleep...": a boy in a dive mask, eyes closed, calm; a diver's hand on his shoulder
  shot(57.64, 59.4, 'cave', 'cave', (tv, u) => {
    CU.flood(CV.W_FLOOD); ctx.GROUND = () => 0;
    const x = 0.2, z = -31.8, y = topY(x, z); place(bs, x, y, z, 0); bs.set({ sit: 1.45, knee: 1.6, scuba: 0, hood: 0, eyeOpen: clamp01(0.6 - u * 1.4), blink: 0, ...CALM, hunch: 0.2 }); bs.sitOn(y + 0.02);
    stand(dv1, 0.75, -31.0, -2.4, tv, 4, { scuba: 0, hood: 1, ...CALM, lookY: -0.4, lookX: -0.3 }, CV.h(0.75, -31) - CV.h(0.75, -31));
    dv1.root.position.y = CV.h(0.75, -31.0); dv1.set({ handR: 'open' }); dv1.reach('R', bs.point('chest').add(V(0.1, 0.13, -0.04)));
    K.b = face(bs);
  }, () => camAt(K.b.clone().add(V(-0.55, 0.05, 0.75)), K.b, 30, 2.4, K.b), { zm: { preset: 'pushFace' } });
  // "and divers carry them out, one by one.": under water along the line, a diver with a sleeping boy held in front
  shot(59.4, 61.9, 'sump', 'under', (tv, u) => carry(tv, -3 + u * 1.6),
    () => camAt(K.d.clone().add(V(-0.4, 0.15, 1.9)), lv(K.d, K.b, 0.5), 22, 3.5, K.d), { zm: { preset: 'slideFaces', slide: 0.12, dolly: 0 } });   /* QA: lens nearer the tube centre, smaller slide - the wall rocks crossed the lens */

  // ===== "On day eighteen, all thirteen are out.": night, floodlights, rescuers carry a stretcher out of the mouth
  const stretch = (tv, u) => {
    OU.camp.visible = true; ctx.GROUND = gOT;
    const z = lerp(-7.6, -4.4, u), x = 0.2; stretcher.visible = true;
    walkers(tv, u, V(x, 0, -6.6), V(x, 0, -3.4), [[r1, 0, 0, 0]], 7, { ...TENSE, worry: 0.3, lookY: -0.2 }); walkers(tv, u, V(x, 0, -8.6), V(x, 0, -5.4), [[r2, 0, 0, 1.6]], 7, { ...CALM });
    const sy = OT.h(x, z) + 0.85; stretcher.position.set(x, sy, z); stretcher.rotation.set(0, 0, 0);
    r1.set({ handR: 'grip', handL: 'grip' }); r1.reach('R', V(x + 0.33, sy + 0.06, z + 1.12)); r1.reach('L', V(x - 0.33, sy + 0.06, z + 1.12));
    r2.set({ handR: 'grip', handL: 'grip' }); r2.reach('R', V(x + 0.33, sy + 0.06, z - 1.12)); r2.reach('L', V(x - 0.33, sy + 0.06, z - 1.12));
    bs.root.visible = true; bs.set({ scuba: 0, hood: 0, eyeOpen: 0, blink: 0, ...CALM }); bs.root.position.set(0, 0, 0); bs.root.rotation.set(-Math.PI / 2, Math.PI, 0); bs.root.updateMatrixWorld(true);
    const c = bs.point('chest'); bs.root.position.set(x - c.x, sy + 0.25 - c.y, z + 0.35 - c.z); bs.root.updateMatrixWorld(true);
    K.sp = V(x, sy, z);
  };
  shot(61.9, 64.6, 'out', 'night', (tv, u) => stretch(tv, u),
    () => camAt(K.sp.clone().add(V(2.6, 1.9, 3.8)), K.sp.clone().add(V(0, 0.4, -0.5)), 22, 5, K.sp), { zm: { preset: 'craneUp', crane: 0.3, dolly: -0.1 } });
  // "Alive.": the crowd at the tents cheering, arms up, the ambulance beacon
  shot(64.6, 65.94, 'out', 'night', (tv, u) => { stretch(tv, 1); OU.crowd.forEach((e, i) => { e.userData.arms.forEach((a, k) => { a.rotation.x = -2.6 - 0.25 * Math.sin(tv * 6 + i + k); a.rotation.z = (k ? -1 : 1) * 0.3; }); }); OU.beacon.material.opacity = 0.2 + 0.15 * Math.sin(tv * 9); },
    () => camAt(V(0.4, 1.5, 8.6), V(0.2, 1.15, -4.4), 22, 4, V(0.2, 1.2, -3)), { zm: { preset: 'pushFace', push: 0.15, dolly: 0 } });

  // ===== "And the twist?": the temple; a novice in a saffron robe looks up
  const nvRow = (tv, s = {}) => {
    ctx.GROUND = () => 0; const y = TM.FLOOR_Y;
    const xs = [-0.8, 0, 0.8, 1.6];
    NV.forEach((p, i) => { kneel(p, xs[i], TM.ROW_Z, 0, tv, i, { ...CALM, eyeOpen: 0.25, lookY: -0.2, ...(s[i] || {}) }, y); wai(p); });
    kneel(coachNv, -2.0, TM.ROW_Z - 0.9, 0.25, tv, 7, { ...CALM, eyeOpen: 0.3, lookY: -0.2 }, y); wai(coachNv);
    NX.forEach((n, i) => { n.visible = true; const x = [-4, -3.2, -2.4, 2.4, 3.2, 4.0, -1.6][i]; n.position.set(x, y + 0.03, TM.ROW_Z + (i === 6 ? -1.6 : 0)); n.rotation.set(0, 0, 0); });
    K.n = face(NV[1]);
  };
  const wai = (p) => { p.set({ handR: 'flat', handL: 'flat' }); const c = p.point('chest'), f = fwdOf(p), r = rightOf(p); const tg = c.clone().addScaledVector(f, 0.16).add(V(0, 0.06, 0)); p.reach('R', tg.clone().addScaledVector(r, 0.012), { fixed: true, quiet: true }); p.reach('L', tg.clone().addScaledVector(r, -0.012), { fixed: true, quiet: true }); };
  shot(65.94, 67.04, 'temple', 'temple', (tv) => nvRow(tv, { 1: { eyeOpen: 1, lookY: 0.1, ...JOY, mouthOpen: 0.15 } }),
    () => camFace(NV[1], 0.95, 0.15, 0.02, 30, 2.4), { zm: { preset: 'crashFace', push: 0.4, dolly: 0 } });
  // "Eleven of the boys became monks for nine days...": along the row of novices, hands together
  shot(67.04, 68.8, 'temple', 'temple', (tv) => nvRow(tv),
    () => camAt(V(-1.6, 1.3, TM.ROW_Z + 2.2), V(0.4, 1.0, TM.ROW_Z), 24, 4, V(0.2, 1.0, TM.ROW_Z)), { zm: { preset: 'slideFaces', slide: 0.35, dolly: 0 } });
  // "to honour Saman.": back and up: the pavilion, the candles, the white chedi
  shot(68.8, 71.02, 'temple', 'temple', (tv) => nvRow(tv),
    () => camAt(V(2.4, 2.4, 9.5), V(-0.4, 2.6, -4), 22, 8, V(0, 1, TM.ROW_Z)), { zm: { preset: 'craneUp', dolly: -0.1 } });

  // ===== "Would you go inside that cave?": low on the path, looking into the dark mouth
  shot(71.02, 72.78, 'out', 'day', (tv) => { OU.bikes.visible = true; },
    () => camAt(V(0.4, 0.5, 2.5), V(0, 2.4, -10), 22, 6, V(0, 1.5, -9)), { zm: { preset: 'groundLookUp', dolly: 0 } });
  // "Tell me below.": wide, the jungle hill with the cave
  shot(72.78, 73.82, 'out', 'day', (tv) => { OU.bikes.visible = true; },
    () => camAt(V(-2.4, 4.2, 25), V(0, 4.4, -8), 20, 10, V(0, 2, -8)), { zm: { preset: 'drift', push: -0.08 } });
  // "Because this is the true story of...": back to the rock in the dark, blending into the hook framing (loop)
  const ENDK0 = 73.82;
  shot(73.82, DURATION - O + 0.01, 'cave', 'cave', (tv) => hookCast(tv),
    (tv) => { const h = hookCam(), w = ease(clamp01((tv - ENDK0 - O) / 1.8)); const f = face(B[1]); const a = { pos: f.clone().add(V(1.6, 0.9, 2.6)), look: K.g.clone() }; return { pos: lv(a.pos, h.pos, w), look: lv(a.look, h.look, w), lens: lerp(22, 28, w), focus: f, fstop: 2.6 }; }, { zm: 'still' });

  const CARDS = [[11.2, 12.8, 'JUNE 2018'], [40.4, 42.2, 'DAY 10'], [61.95, 63.9, 'DAY 18'], [65.95, 67.0, 'THE TWIST']];
  const LOWER = [{ s: 5.8, e: 9.0, text: 'THE WILD BOARS', sub: 'BOYS\' FOOTBALL TEAM, THAILAND' }, { s: 51.0, e: 54.6, text: 'SAMAN KUNAN', sub: 'FORMER NAVY DIVER' }];

  return ctx.finish({
    SETS, PROPS, LIGHTS, CARDS, LOWER,
    reset: () => {
      CU.flood(CV.W_DRY); CU.tanks.visible = false; CU.line.visible = false;
      OU.camp.visible = false; OU.bikes.visible = true; OU.memorial.visible = false; OU.puddles.visible = false;
      OU.crowd.forEach((e, i) => { e.userData.arms.forEach((a) => { a.rotation.set(0, 0, 0); }); e.userData.walk(i, 0); }); OU.beacon.material.opacity = 0.2;
      SUU.bubbles([]);
    },
    after: (sh, tv, u, t) => { if (sh.set === 'cave') CU.update(t); if (sh.set === 'sump') SUU.update(t); },
  });
}
