// New Day 4 (~97 s): "Her heart has stopped. Her body is at thirteen point seven degrees." Anna Bågenholm, a young Swedish
// doctor, Norway, 20 May 1999: skiing down a gully with two friends she falls head first through the ice of a frozen
// stream; the water drags her under the ice; her friends hold her skis; under the ice she finds a pocket of air and
// fights about forty minutes, then her body goes still; her friends don't let go; the rescue team's shovel can't break
// the ice; eighty minutes after the fall they cut a hole and pull her out; no pulse, no breath; a helicopter to the
// hospital; more than a hundred doctors and nurses take turns; a heart-lung machine warms her blood; hours later her
// heart beats again; she wakes unable to move and learns to use her body again; the cold that stopped her heart also
// protected her brain; today she is a doctor in the same hospital.
// Owner rules: true facts only (brain/ep04b-anna-facts.md), no gore, no blood (pale amber tubes), no logos, no flags, no
// faces in clouds, the survivor is the hero, friends and rescuers shown with respect (CPR wide, from a respectful angle;
// the stillness under the ice is shown from ABOVE, never a lifeless close-up), hands really touch, people always move,
// feet never glide (the walk cycle is tied to the distance walked), people stand on the real ground height.
// Frame: luck_base.js. Sets: sets_ep4a.js (+ Day 27's helicopter and Day 20's hospital room, read-only).
// Shot times are VOICE times; scene time = voice + O.
import * as THREE from 'three';
import { luckInit, V, ease, lerp, lv, clamp01, TENSE, CALM, JOY, SHOCK } from './luck_base.js';
import { makeHosp20 } from './sets_ep20.js';
import { makeHeli27, HE } from './sets_ep27.js';
import { tmesh, G } from './toon.js';
import { put } from './sets_ep3.js';
import * as MAP from './ep4a_map.js';
import { makeGully, GY, makeUnderIce, UI, makeOR4, OR4, makeRehab, RB, makeCorridor, CO, makeBrainCold, BR, makeSki, makePole, makeShovel, makeSaw, makeFoil } from './sets_ep4a.js';

const OLD_DUR = 97.1; // the picture was timed on the Gemini take (96.5 s voice)
export const DURATION = MAP.NEW_DUR ? MAP.NEW_DUR + 0.6 : OLD_DUR;
const L = (o) => ({ tint: [1, 1, 1], ...o });
const LIGHTS = {
  cold: L({ key: [0.4, 0.85, 0.3], keyC: [0.84, 0.92, 1.0], shade: [0.42, 0.52, 0.68], rim: [0.8, 0.9, 1], fog: '#a4b8ca', dens: 0.012, tint: [0.92, 0.98, 1.08] }),
  warm: L({ key: [0.6, 0.8, 0.4], keyC: [1, 0.95, 0.86], shade: [0.6, 0.62, 0.66], rim: [1, 0.94, 0.86], fog: '#e6e8e2', dens: 0.01, tint: [1.03, 1, 0.96] }),
  snow: L({ key: [0.55, 0.6, 0.5], keyC: [1, 0.97, 0.9], shade: [0.56, 0.64, 0.82], rim: [1, 0.95, 0.88], fog: '#d4e0ee', dens: 0.0016, sky: ['#e8f0f8', '#6aa0d8', '#163a78'], sun: [0.5, 0.5, -0.6] }),
  grey: L({ key: [0.4, 0.75, 0.45], keyC: [0.86, 0.88, 0.94], shade: [0.48, 0.54, 0.68], rim: [0.86, 0.9, 0.98], fog: '#b6c2d0', dens: 0.006, sky: ['#c6ced8', '#8e9cb2', '#4a5a76'], sun: [0, -1, 0] }),
  under: L({ key: [0.15, 1, 0.25], keyC: [0.62, 0.86, 1.0], shade: [0.14, 0.32, 0.48], rim: [0.6, 0.9, 1], fog: '#1c5272', dens: 0.08, clear: '#163f5a', tint: [0.92, 1, 1.06] }),
  icu: L({ key: [0.6, 0.8, -0.4], keyC: [1, 0.98, 0.92], shade: [0.62, 0.68, 0.72], rim: [1, 0.96, 0.88], fog: '#e2ecea', dens: 0.01, sky: ['#f2f4ee', '#b8d8ea', '#5a96cc'], sun: [0.6, 0.5, -0.7] }),
  rehab: L({ key: [0.8, 0.6, 0.2], keyC: [1, 0.95, 0.86], shade: [0.6, 0.6, 0.64], rim: [1, 0.94, 0.84], fog: '#ece8e0', dens: 0.01, tint: [1.02, 1, 0.97] }),
  corr: L({ key: [0.8, 0.7, 0.2], keyC: [1, 0.97, 0.9], shade: [0.64, 0.66, 0.7], rim: [1, 0.96, 0.9], fog: '#eeeee8', dens: 0.012 }),
  brain: L({ key: [0.3, 0.6, 0.8], keyC: [0.7, 0.85, 1], shade: [0.2, 0.3, 0.5], rim: [0.6, 0.8, 1], fog: '#0e1c34', dens: 0.0, clear: '#0e1c34' }),
};

export async function init(canvasEl, words) {
  const ctx = await luckInit(canvasEl, words, { DURATION, toOld: MAP.toOld, toNew: MAP.toNew });
  ctx.reachNoY = true; // reaching hands never pull a standing/kneeling body down into the ice
  const { K, place, face, fwdOf, rightOf, rel, stand, kneel, blinkAt } = ctx;
  const shot = ctx.shot;

  // ---------- sets ----------
  const gully = makeGully(), under = makeUnderIce(), or = makeOR4(), icu = makeHosp20(), rehab = makeRehab(), corr = makeCorridor(), brain = makeBrainCold();
  const SETS = { gully, under, or, icu, rehab, corr, brain };
  Object.values(SETS).forEach((g) => ctx.scene.add(g));
  const GU = gully.userData, UU = under.userData, OU = or.userData, HU = icu.userData, BU = brain.userData;
  const heli = makeHeli27(); ctx.scene.add(heli);
  const sk = (c) => { const s = makeSki(c); ctx.scene.add(s); return s; };
  const pole = () => { const s = makePole(); ctx.scene.add(s); return s; };
  const SK = { anna: [sk('#d8452f'), sk('#d8452f')], f1: [sk('#2a5aa8'), sk('#2a5aa8')], f2: [sk('#2a8a6a'), sk('#2a8a6a')] };
  const PL = { anna: [pole(), pole()], f1: [pole(), pole()], f2: [pole(), pole()] };
  const shovel = makeShovel(); ctx.scene.add(shovel);
  const saw = makeSaw(); ctx.scene.add(saw);
  const foil = makeFoil(); ctx.scene.add(foil);
  // the splash when she goes through the ice
  const spray = new THREE.Group(); ctx.scene.add(spray);
  const SPR = []; for (let i = 0; i < 40; i++) { const m = tmesh(G.sphere(0.03 + (i % 5) * 0.012, 8, 6), '#f4fbff', { outline: 0.3 }); spray.add(m); const a = i * 2.4, r = 0.4 + (i % 7) * 0.15; SPR.push([m, V(Math.cos(a) * r, 2.2 + (i % 4) * 0.6, Math.sin(a) * r)]); }
  const PROPS = [heli, ...SK.anna, ...SK.f1, ...SK.f2, ...PL.anna, ...PL.f1, ...PL.f2, shovel, saw, foil, spray];

  // ---------- people ----------
  const HAIR = '#c89a5a';
  const anna = ctx.person('anna', 'mumB', { shirt: '#2a8a9a', trousers: '#2a3446', jacket: '#2a8a9a', shoes: '#e8e4da', boots: true, hair: HAIR, age: 0, female: true, skirt: false, bun: false, pony: true });
  const annaH = ctx.person('annaH', 'vesnaHosp', { hair: HAIR, age: 0 });
  const annaR = ctx.person('annaR', 'mumB', { shirt: '#d88a9a', trousers: '#4a5a7a', jacket: null, shoes: '#e8e4da', hair: HAIR, age: 0, female: true, skirt: false, bun: false, pony: true });
  const annaD = ctx.person('annaD', 'doctor', { shirt: '#8aa8c8', trousers: '#3a4a5a', jacket: '#f6f4ee', tie: null, hair: HAIR, glasses: false, moustache: false, watch: true, age: 0.3, female: true, skirt: false, bun: false, pony: true });
  const f1 = ctx.person('f1', 'mate', { shirt: '#c8342a', trousers: '#2a2a34', jacket: '#c8342a', shoes: '#2a2a30', boots: true, hair: '#5a3a24', age: 0.1 });
  const f2 = ctx.person('f2', 'mumB', { shirt: '#e8b830', trousers: '#2a3a5a', jacket: '#e8b830', shoes: '#2a2a30', boots: true, hair: '#3a2418', age: 0.05, female: true, skirt: false, bun: true });
  const resc = (n, hair, skin) => ctx.person(n, 'mate', { shirt: '#d8452f', trousers: '#2a2a30', jacket: '#d8452f', shoes: '#2a2a30', boots: true, hair, age: 0.35, ...(skin ? { skin, skinD: skin } : {}) });
  const r1 = resc('r1', '#3a2a22'), r2 = resc('r2', '#8a6a4a'), r3 = resc('r3', '#1a1416', '#d8a888');
  const pilot = ctx.person('pilot', 'mechanic', { shirt: '#3a4a3a', trousers: '#3a4a3a', jacket: '#3a4a3a', hair: '#4a3a2c', age: 0.35 });
  const scrub = (n, c, ex = {}) => ctx.person(n, 'doctor', { shirt: c, trousers: c, jacket: null, tie: null, moustache: false, glasses: false, watch: false, age: 0.3, ...ex });
  const dA = scrub('dA', '#5a9aa8', { hair: '#3a2a22', glasses: true, age: 0.5 });
  const dB = scrub('dB', '#6aa89a', { hair: '#8a5a32', female: true, skirt: false, bun: true });
  const dC = scrub('dC', '#4a7a9a', { hair: '#1a1416', skin: '#c08458', skinD: '#9e6a44', age: 0.25 });
  const dD = scrub('dD', '#5a9aa8', { hair: '#6a6458', age: 0.6, glasses: true });
  const dE = scrub('dE', '#7ab0b8', { hair: '#c8a060', female: true, skirt: false, bun: false, pony: true, age: 0.15 });
  const dF = scrub('dF', '#4a7a9a', { hair: '#4a2e20', female: true, skirt: false, bun: true, age: 0.35, skin: '#d8a888', skinD: '#c08868' });
  const dG = scrub('dG', '#6aa89a', { hair: '#2a2426', age: 0.2 });
  const nurse = scrub('nurse', '#7ab0b8', { hair: '#5a3424', female: true, skirt: false, bun: true, age: 0.2 });
  const ther = ctx.person('ther', 'dadB', { shirt: '#3a8a7a', trousers: '#3a4048', jacket: null, glasses: false, hair: '#3a2a22', age: 0.2 });
  const colA = ctx.person('colA', 'doctor', { shirt: '#c8d0d8', trousers: '#4a4a52', jacket: '#f6f4ee', tie: null, moustache: false, glasses: true, age: 0.45, hair: '#5a4a3a' });
  const colB = scrub('colB', '#5a9aa8', { hair: '#1a1416', female: true, skirt: false, bun: true, skin: '#c08458', skinD: '#9e6a44' });
  // knitted hats for the skiers and the rescuers; the pilot's white helmet
  const beanie = (p, c) => { const h = new THREE.Group(); p.head.add(h); put(h, tmesh(new THREE.SphereGeometry(0.188, 26, 14, 0, Math.PI * 2, 0, 1.25), c, { outline: 0.8 }), 0, 0.03, -0.015, -0.18, 0, 0, 1.03, 1.02, 1.06); put(h, tmesh(G.torus(0.165, 0.025), c, { outline: 0.5 }), 0, 0.085, 0.0, Math.PI / 2 - 0.18, 0, 0, 1.03, 1.08, 1); return h; };
  beanie(anna, '#e8e4da'); beanie(f1, '#2a2a34'); beanie(f2, '#c8342a'); [r1, r2, r3].forEach((p) => beanie(p, '#2a2a30'));
  { const h = new THREE.Group(); pilot.head.add(h); put(h, tmesh(G.sphere(0.19, 28, 18), '#f2efe8', { outline: 1 }), 0, 0.08, -0.05, 0, 0, 0, 1.03, 0.85, 1.02); put(h, tmesh(G.torus(0.12, 0.02, Math.PI), '#2a3a4a', { outline: 0.4 }), 0, 0.2, 0.08, -0.4, 0, 0, 1.2, 0.7, 1); }

  // ---------- helpers ----------
  const camAt = (pos, look, lens = 26, fstop = 4, focus = null, extra = {}) => ({ pos, look, lens, focus: focus || look, fstop, ...extra });
  const camFace = (p, d, side = 0, up = 0, lens = 26, fstop = 2.8, lookUp = 0, extra = {}) => { const f = face(p); return { pos: ctx.front(p, d, side, up), look: f.clone().add(V(0, lookUp, 0)), lens, focus: f, fstop, ...extra }; };
  // outdoors: never put the camera into the snow (it stays 0.25 m over the ground under it)
  const camG = (c, H = GY.h) => { const g = Math.max(H(c.pos.x, c.pos.z), GY.ICE) + 0.25; if (c.pos.y < g) c.pos.y = g; return c; };
  const gIce = (x, z) => Math.max(GY.h(x, z), GY.ICE);
  // walking with the step cycle tied to the distance (one full cycle = two steps = 1.3 m): no gliding feet
  const walkM = (p, A, B, u, s = {}, stride = 1.3) => ctx.walkTo(p, A, B, u, A.distanceTo(B) / stride, s);
  const sole = (p) => Math.min(...p.legs.map((Lg) => Lg.knee.localToWorld(V(0, -0.44, 0)).y));
  const plant = (p, H, lift = 0.03) => { p.root.updateMatrixWorld(true); const P = p.root.position; P.y += H(P.x, P.z) + lift - sole(p); p.root.updateMatrixWorld(true); };
  // a ski on a boot: aligned with the shin's foot (any pose); on the snow it lies flat along the slope
  const skiOn = (p, s, side, ground = null) => {
    p.root.updateMatrixWorld(true); const kn = p.legs[side === 'R' ? 0 : 1].knee; s.visible = true;
    kn.getWorldQuaternion(s.quaternion); s.position.copy(kn.localToWorld(V(0, -0.44, 0.05)));
    if (ground) { const f = V(0, 0, 1).applyQuaternion(s.quaternion).setY(0).normalize(); const q = s.position; const dy = ground(q.x + f.x * 0.5, q.z + f.z * 0.5) - ground(q.x - f.x * 0.5, q.z - f.z * 0.5); s.quaternion.setFromEuler(new THREE.Euler(0, Math.atan2(f.x, f.z), 0, 'YXZ')); s.rotateX(Math.atan2(-dy, 1)); q.y = ground(q.x, q.z) + 0.004; }
    s.updateMatrixWorld(true);
  };
  const poleIn = (p, pl, side, dir) => { pl.visible = true; pl.position.copy(p.point('hand' + side)); pl.quaternion.setFromUnitVectors(V(0, -1, 0), dir.clone().normalize()); };
  // a skier carving down the gully: the line, the lean into each turn, the pole plants, crouched, the skis on the snow
  const zAt = (tv, z0, t0, v) => z0 + (tv - t0) * v;
  const skiRun = (p, who, tv, { lane = 0, z0 = -52, t0 = 14, v = 6.8, amp = 1.1, ph = 0, s = {} } = {}) => {
    const z = zAt(tv, z0, t0, v), w = 0.3, a = z * w + ph, x = lane + amp * Math.sin(a);
    const yaw = Math.atan(amp * w * Math.cos(a)) * 0.9, roll = -0.2 * Math.sin(a);
    ctx.GROUND = GY.h; place(p, x, 0, z, yaw);
    p.set({ blink: blinkAt(tv, 3), ...CALM, sit: 0.3 + 0.06 * Math.cos(a * 2), hunch: 0.28, lookY: -0.05, ...s });
    p.root.rotation.set(0.12, yaw, roll); p.root.updateMatrixWorld(true);
    const f = fwdOf(p), r = rightOf(p), plantSide = Math.sin(a) > 0 ? 1 : -1;
    p.set({ handR: 'grip', handL: 'grip' });
    for (const [sd, sg] of [['R', 1], ['L', -1]]) { const fw = sg === plantSide ? 0.42 : 0.26; p.reach(sd, rel(p, fw, sg * 0.3, -0.3 + (sg === plantSide ? 0.05 : 0)), { fixed: true, quiet: true }); }
    plant(p, GY.h);
    const [sR, sL] = SK[who], [pR, pL] = PL[who];
    skiOn(p, sR, 'R', GY.h); skiOn(p, sL, 'L', GY.h);
    for (const [sd, sg, pl] of [['R', 1, pR], ['L', -1, pL]]) poleIn(p, pl, sd, f.clone().multiplyScalar(sg === plantSide ? 0.1 : -0.55).addScaledVector(r, sg * 0.18).add(V(0, -1, 0)));
    return { x, z };
  };
  const trio = (tv, s = {}) => { const a = skiRun(anna, 'anna', tv, { lane: 0, s: { ...JOY, mouthOpen: 0.25, ...s } }); skiRun(f1, 'f1', tv, { lane: -2.6, z0: -58, ph: 1.4, s: { ...JOY, mouthOpen: 0.2 } }); skiRun(f2, 'f2', tv, { lane: 2.4, z0: -62, ph: 2.6, s: { ...JOY, mouthOpen: 0.3 } }); K.face = face(anna); K.c = anna.point('chest'); K.m = anna.root.position.clone(); return a; };
  // ---- in the hole: head first, the body under the ice (hidden by the water), the boots and skis out; k: the kicking ----
  const inHole = (tv, depth = 1, kick = 1, still = false) => {
    ctx.GROUND = () => 0; const H = GY.HOLE; place(anna, H.x, 0, H.z, 0);
    anna.root.rotation.set(Math.PI - 0.55, 0.15, 0); anna.root.position.y = GY.ICE + lerp(1.7, 0.42, depth); anna.root.updateMatrixWorld(true);
    const ph = tv * 2.3; anna.set({ eyeOpen: 1, blink: 0, ...TENSE, walk: still ? 0 : ph * 0.5, walkAmt: still ? 0 : 0.7 * kick, knee: still ? 0.25 : 0.3 + 0.45 * Math.abs(Math.sin(ph)) * kick });
    skiOn(anna, SK.anna[0], 'R'); skiOn(anna, SK.anna[1], 'L');
    GU.hole.visible = true; GU.churn(tv, still ? 0.15 : 1);
    K.feet = lv(anna.point('footR'), anna.point('footL'), 0.5);
  };
  const skiPt = (i, z) => SK.anna[i].localToWorld(V(0, 0.03, z));
  // the friends at the hole: kneeling / standing on the ice, both hands on her skis; pull 0..1 = leaning back hard
  const hold = (p, i, pos, ry, tv, seed, pull = 0, s = {}) => {
    ctx.GROUND = gIce; const k = Math.sin(tv * 4.2 + seed) * 0.5 + 0.5;
    if (pull > 0) { stand(p, pos.x, pos.z, ry, tv, seed, { ...TENSE, worry: 0.6, brow: 0.6, mouth: 'flat', sit: 0.3 * pull, hunch: -0.05, lookY: 0.1, ...s }); p.root.rotation.x = -0.28 * pull * (0.7 + 0.3 * k); p.root.updateMatrixWorld(true); plant(p, gIce, 0); }
    else kneel(p, pos.x, pos.z, ry, tv, seed, { ...TENSE, worry: 0.7, brow: 0.5, mouth: 'flat', lookY: 0.1, ...s });
    p.set({ handR: 'grip', handL: 'grip' });
    p.reach('R', skiPt(i, 0.42 + 0.02 * k * pull), { quiet: true, fixed: true }); p.reach('L', skiPt(i, 0.62 + 0.02 * k * pull), { quiet: true, fixed: true });
  };
  const friendsHold = (tv, pull = 0, s1 = {}, s2 = {}) => {
    // each friend beside their ski (never under it), on the side away from the other ski, outside the hole's rim
    const spot = (i) => {
      const g = skiPt(i, 0.52), o = skiPt(1 - i, 0.52), d = skiPt(i, 1).sub(skiPt(i, 0)).setY(0).normalize();
      const n = V(-d.z, 0, d.x); let sg = Math.sign(g.clone().sub(o).dot(n)) || (i ? 1 : -1);
      const pos = g.clone().addScaledVector(n, sg * (pull > 0 ? 0.68 : 0.6)).setY(0);
      const r = pos.clone().sub(V(GY.HOLE.x, 0, GY.HOLE.z)); if (r.length() < 0.95) pos.copy(V(GY.HOLE.x, 0, GY.HOLE.z).addScaledVector(r.normalize(), 0.95));
      return [pos, Math.atan2(g.x - pos.x, g.z - pos.z)];
    };
    const [pa, ra] = spot(0), [pb, rb] = spot(1);
    hold(f1, 0, pa, ra, tv, 3, pull, s1);
    hold(f2, 1, pb, rb, tv, 5, pull, s2);
    K.f1 = face(f1); K.f2 = face(f2);
  };
  // ---- under the ice: lying face up along +x (head toward the pocket), turned a little toward the camera (twist) ----
  const underAt = (tv, hx, twist, s = {}, handsUp = 1, kick = 0.6, breathe = 0) => {
    ctx.GROUND = () => 0; anna.root.visible = true; anna.root.position.set(hx - 1.52, -0.3, UI.POCKET.z);
    anna.root.quaternion.setFromEuler(new THREE.Euler(-Math.PI / 2, -Math.PI / 2, 0, 'YXZ')); anna.root.rotateY(twist); anna.root.updateMatrixWorld(true);
    anna.set({ blink: blinkAt(tv, 2), ...TENSE, worry: 0.5, brow: 0.55, mouth: breathe > 0 ? 'open' : 'flat', mouthOpen: breathe * (0.35 + 0.25 * Math.sin(tv * 6)), walk: tv * 0.9, walkAmt: kick, ...s });
    const c = anna.point('chest'); anna.set({ handR: 'open', handL: 'open' });
    for (const [sd, sg] of [['R', -1], ['L', 1]]) { const k = Math.sin(tv * 3 + sg) * 0.06; const tgt = V(c.x + 0.25 + k, lerp(c.y + 0.1, -0.03, handsUp), c.z + sg * 0.32); anna.reach(sd, tgt, { fixed: true, quiet: true }); }
    K.face = face(anna); K.c = c;
    SK.anna.forEach((s, i) => skiOn(anna, s, i ? 'L' : 'R'));
  };
  // ---- the hospital: lying on the table (head toward -z, on the pillow), the hands on the sheet ----
  const onTable = (p, tv, s = {}, eyes = 0) => {
    ctx.GROUND = () => 0; place(p, OR4.TABLE.x, 0, OR4.TABLE.z + 0.78, 0); p.set({ blink: 0, eyeOpen: eyes, ...CALM, mouth: 'line', ...s });
    p.root.rotation.set(-Math.PI / 2, 0, 0); p.root.position.y = OR4.TOP + 0.1; p.root.updateMatrixWorld(true);
    const c = p.point('chest'); p.set({ handR: 'relax', handL: 'relax' });
    p.reach('R', c.clone().add(V(-0.22, -0.02, 0.32)), { fixed: true, quiet: true }); p.reach('L', c.clone().add(V(0.22, -0.02, 0.32)), { fixed: true, quiet: true });
    K.face = face(p); K.c = c; K.hand = p.point('handR');
  };
  // the team: who stands where around the table (pos, yaw, a hand on her or on the machine)
  const T = OR4.TABLE;
  const team = (tv, mood = {}, set = 'all') => {
    const at = (p, x, z, ry, seed, s = {}) => { stand(p, x, z, ry, tv, seed, { ...TENSE, worry: 0.45, brow: 0.35, ...mood, ...s }); };
    at(dB, T.x - 0.72, T.z - 0.1, Math.PI / 2, 4, { lookY: -0.45, lookX: 0.1 }); dB.set({ handR: 'open', handL: 'open' });
    dB.reach('R', annaH.point('chest').add(V(-0.17, 0.06, 0.1))); dB.reach('L', V(T.x - 0.32, OR4.TOP + 0.18, T.z + 0.5));
    at(dC, T.x + 0.74, T.z - 0.45, -Math.PI / 2, 5, { lookY: -0.4 }); dC.set({ handR: 'open', handL: 'open' });
    dC.reach('L', annaH.point('chest').add(V(0.16, 0.05, -0.05))); dC.reach('R', V(T.x + 0.34, OR4.TOP + 0.18, T.z + 0.2));
    const hl = OU.hlm; hl.updateMatrixWorld(true);
    at(dD, OR4.HLM.x - 0.15, OR4.HLM.z + 0.95, Math.PI - 0.25, 6, { lookY: -0.2, lookX: -0.2 }); dD.set({ handR: 'grip', handL: 'open' });
    dD.reach('R', hl.localToWorld(V(0.36 + 0.02 * Math.sin(tv * 1.3), 1.06, 0.15))); dD.reach('L', hl.localToWorld(V(0.48, 0.92, 0.28)));
    if (set === 'all') {
      at(dA, T.x - 0.35, T.z - 1.5, 0.35, 7, { lookX: -0.6, lookY: 0.15 }); dA.set({ handR: 'open', handL: 'open' }); dA.reach('R', V(T.x - 0.18, OR4.TOP + 0.12, T.z - 1.0)); dA.reach('L', rel(dA, 0.25, -0.2, -0.25), { fixed: true });
      at(dE, T.x + 0.45, T.z + 1.65, Math.PI + 0.2, 8, { lookY: -0.3 }); dE.set({ handR: 'grip', handL: 'grip' }); dE.reach('R', rel(dE, 0.3, 0.12, -0.12), { fixed: true }); dE.reach('L', rel(dE, 0.3, -0.12, -0.12), { fixed: true });
    }
  };
  const lieTable = (tv, s = {}, eyes = 0) => { onTable(annaH, tv, { ...s }, eyes); OU.sheet.visible = true; };
  // ---- the ICU bed (Day 20's room): lying, the head raised a little ----
  const lieBed = (p, tv, s = {}) => {
    ctx.GROUND = () => 0; place(p, 0, 0, 0.88, 0); p.set({ blink: blinkAt(tv, 2), ...CALM, ...s }); p.root.rotation.set(-Math.PI / 2 + 0.3, 0, 0); p.root.position.y = 0.82; p.root.updateMatrixWorld(true);
    HU.blanket.position.set(0, 0.86, 0.45); HU.blanket.scale.set(1.02, 1.6, 0.85);
    const c = p.point('chest'); p.set({ handR: 'relax', handL: 'relax' }); p.reach('R', c.clone().add(V(-0.2, 0.03, 0.28)), { fixed: true, quiet: true }); p.reach('L', c.clone().add(V(0.2, 0.03, 0.28)), { fixed: true, quiet: true });
    K.face = face(p); K.hands = lv(p.point('handR'), p.point('handL'), 0.5);
  };
  // ---- the helicopter (Day 27's, plain, no markings): pilot in his seat, hands on the controls ----
  const heliAt = (pos, ry, tv, pitch = 0) => {
    heli.visible = true; heli.position.copy(pos); heli.rotation.set(pitch, ry, 0, 'YXZ'); heli.userData.spin(tv, 1); heli.updateMatrixWorld(true);
    const sp = heli.localToWorld(HE.PILOT.clone()); ctx.GROUND = () => 0;
    ctx.seatAt(pilot, sp.x, sp.z, ry, sp.y, tv, 7, { ...TENSE, worry: 0.2, brow: 0.4, lookY: -0.1, lookX: 0.15 * Math.sin(tv * 0.9) });
    pilot.set({ handR: 'grip', handL: 'grip' });
    pilot.reach('R', heli.localToWorld(V(0.42, 0.95, 1.38 + 0.02 * Math.sin(tv * 3))), { fixed: true, quiet: true }); pilot.reach('L', heli.localToWorld(V(0.12, 0.82, 1.0)), { fixed: true, quiet: true });
    K.pf = face(pilot); K.hp = heli.position.clone();
  };
  const heliPath = (tv) => V(-150 + (tv - 55.0) * 34, 24 + 3 * Math.sin(tv * 0.8), GY.sz(0) + 6);

  // ======================= HOOK =======================
  // "Her heart has stopped.": cold blue light; her face on the table, the flat line, the team round her
  const hookCast = (tv) => { lieTable(tv, { eyeOpen: 0 }); OU.monitor(tv, 0); OU.warm(0, '13.7'); OU.pump(tv, 0.3); team(tv, { worry: 0.7, brow: 0.55 }); };
  const hookCam = () => ({ pos: K.face.clone().add(V(-0.08, 0.66, 0.74)), look: K.face.clone().add(V(0, -0.02, 0.05)), lens: 28, focus: K.face, fstop: 2.6 });
  shot(-1, 2.2, 'or', 'cold', (tv) => hookCast(tv), () => hookCam(), { zm: { preset: 'pushFace', dolly: 0 } });
  // "Her body is at thirteen point seven degrees.": high and wide: the team round the table, the machine, the monitor
  shot(2.2, 5.94, 'or', 'cold', (tv, u) => { hookCast(tv); dC.set({ lookX: 0.3 * Math.sin(u * 3) }); },
    () => camAt(V(T.x - 1.9, 2.75, T.z + 2.6), V(T.x + 0.2, 0.95, T.z - 0.1), 20, 6, V(T.x, 1, T.z)), { zm: { preset: 'craneDown', crane: -0.25 } });
  // "No one had ever come back from that cold.": the frozen stream, the dark hole in the ice, blowing snow
  shot(5.94, 9.2, 'gully', 'grey', (tv) => { GU.hole.visible = true; GU.churn(tv, 0.2); K.snow = 0.4; },
    () => camG(camAt(V(GY.HOLE.x + 1.3, GY.ICE + 0.9, GY.HOLE.z + 1.6), V(GY.HOLE.x, GY.ICE + 0.05, GY.HOLE.z), 22, 4, GY.HOLE)), { zm: { preset: 'pullReveal', dolly: -0.3 } });
  // "And in ten days,": warm light; her hand on the sheet, the fingers stir
  shot(9.2, 11.2, 'or', 'warm', (tv, u) => { lieTable(tv, { eyeOpen: 0 }); annaH.set({ handR: u > 0.35 ? 'open' : 'relax' }); OU.monitor(tv, 1); OU.pump(tv, 1); OU.warm(1, '37'); team(tv, { ...CALM }, 'side'); dB.root.visible = false; }, // hand close-up: dB would stand in the lens
    () => camAt(K.hand.clone().add(V(-0.5, 0.42, 0.35)), K.hand.clone(), 30, 2.4, K.hand), { zm: { preset: 'drift', push: 0.06 } });
  // "she will open her eyes.": her face; the eyes open
  shot(11.2, 14.04, 'or', 'warm', (tv, u) => { lieTable(tv, { blink: 0 }, ease(clamp01((u - 0.45) * 2.5)) * 0.85); annaH.set({ lookX: 0.2 * ease(clamp01((u - 0.7) * 3)) }); OU.monitor(tv, 1); OU.pump(tv, 1); OU.warm(1, '37'); team(tv, { ...CALM }, 'side'); },
    () => ({ pos: K.face.clone().add(V(-0.42, 0.55, 0.3)), look: K.face.clone(), lens: 30, focus: K.face, fstop: 2.4 }), { zm: { preset: 'pushFace', dolly: 0 } });

  // ======================= NORWAY, 1999: the gully =======================
  // "Norway, 1999.": high over the gully, the three skiers carving down toward the frozen stream
  shot(14.04, 16.42, 'gully', 'snow', (tv) => { trio(tv); },
    () => camG(camAt(K.m.clone().add(V(9, 12, 14)), K.m.clone().add(V(0, -1, 6)), 22, 10, K.m)), { zm: { preset: 'craneDown', crane: -0.25 } });
  // "A young doctor": alongside her, the face, a smile
  shot(16.42, 18.2, 'gully', 'snow', (tv) => { trio(tv); },
    () => { const r = rightOf(anna), f = fwdOf(anna); return camG(camAt(K.c.clone().addScaledVector(r, -1.8).addScaledVector(f, 1.3).add(V(0, 0.35, 0)), K.face.clone().add(V(0, -0.1, 0)), 26, 2.8, K.face)); }, { zm: { preset: 'slideFaces', slide: 0.2, dolly: 0 } });
  // "is skiing down a gully with two friends.": low in front, the three coming at the lens, the stream below
  shot(18.2, 20.16, 'gully', 'snow', (tv) => { trio(tv); },
    () => { const z = zAt(20.16, -52, 14, 6.8); return camG(camAt(V(0.8, GY.h(0.8, z + 6) + 0.45, z + 6), V(0, GY.h(0, z - 8) + 1.6, z - 8), 22, 6, K.c)); }, { zm: { preset: 'groundLookUp' } });
  // "She falls head first into a frozen stream...": at the bottom the tips catch the ice and she pitches forward
  shot(20.16, 21.9, 'gully', 'snow', (tv, u) => {
    const z = lerp(-4.6, -1.1, ease(clamp01(u / 0.55))), k = ease(clamp01((u - 0.5) / 0.45));
    ctx.GROUND = GY.h; place(anna, 0, 0, z, 0); anna.set({ blink: 0, ...SHOCK, shock: 0.5 * k, sit: 0.3 - 0.2 * k, hunch: 0.28 + 0.3 * k });
    anna.root.rotation.set(0.12 + 1.35 * k, 0, 0.05 * k); anna.root.updateMatrixWorld(true); plant(anna, GY.h);
    anna.set({ handR: 'open', handL: 'open' }); const f = fwdOf(anna);
    for (const [sd, sg] of [['R', 1], ['L', -1]]) anna.reach(sd, rel(anna, 0.35 + 0.25 * k, sg * 0.32, -0.25 + 0.35 * k), { fixed: true, quiet: true });
    skiOn(anna, SK.anna[0], 'R', GY.h); skiOn(anna, SK.anna[1], 'L', GY.h);
    poleIn(anna, PL.anna[0], 'R', f.clone().multiplyScalar(-0.6).add(V(0.2, -1, 0))); poleIn(anna, PL.anna[1], 'L', f.clone().multiplyScalar(-0.6).add(V(-0.2, -1, 0)));
    K.c = anna.point('chest'); K.face = face(anna);
    skiRun(f1, 'f1', tv, { lane: -2.6, z0: -58, ph: 1.4, s: { ...TENSE } }); skiRun(f2, 'f2', tv, { lane: 2.4, z0: -62, ph: 2.6, s: { ...TENSE } });
  }, () => camG(camAt(V(1.5, GY.ICE + 0.95, 2.4), V(0, GY.ICE + 0.75, -2.6), 24, 4, V(0, 0, -2.2))), { zm: { preset: 'drift', push: 0.05 } }); // on the ice in front of her: she comes at us and pitches forward
  // "...": crash! through the ice, the splash, head first
  shot(21.9, 22.98, 'gully', 'snow', (tv, u) => {
    inHole(tv, ease(clamp01(u * 1.6)), 1); const k = clamp01(u * 1.2);
    spray.visible = true; spray.position.copy(GY.HOLE); SPR.forEach(([m, v]) => { m.position.set(v.x * k, v.y * k - 4.9 * k * k * 0.6, v.z * k); m.visible = m.position.y > -0.05; });
  }, () => camG(camAt(V(GY.HOLE.x - 1.6, GY.ICE + 1.2, GY.HOLE.z - 2.3), V(GY.HOLE.x, GY.ICE + 0.5, GY.HOLE.z), 24, 4, GY.HOLE, { shake: 0.004 })), { zm: { preset: 'crashFace', dolly: 0 } });
  // "and the water drags her under the ice.": from above: only her boots and skis out of the water, kicking
  shot(22.98, 24.6, 'gully', 'snow', (tv) => { inHole(tv, 1, 1); skiRun(f1, 'f1', Math.min(tv, 22.4), { lane: -2.6, z0: -58, ph: 1.4, s: { ...SHOCK } }); skiRun(f2, 'f2', Math.min(tv, 22.4), { lane: 2.4, z0: -62, ph: 2.6, s: { ...SHOCK } }); },
    () => camG(camAt(V(GY.HOLE.x + 0.4, GY.ICE + 4.2, GY.HOLE.z + 1.2), V(GY.HOLE.x, GY.ICE, GY.HOLE.z - 0.2), 22, 6, GY.HOLE)), { zm: { preset: 'craneUp', crane: 0.3 } });
  // under the ice: the current pulls her from the bright hole along under the ice
  shot(24.6, 26.64, 'under', 'under', (tv, u) => { underAt(tv, lerp(UI.HOLE.x + 0.6, UI.HOLE.x + 1.4, u), 0.7, { ...SHOCK, shock: 0.3, mouth: 'flat' }, 0.3, 1); UU.update(tv, face(anna), 1); },
    () => camAt(K.c.clone().add(V(0.4, -0.75, 1.5)), K.c.clone().add(V(0.2, 0.1, 0)), 22, 4, K.face), { zm: { preset: 'pullReveal', dolly: -0.15 } });

  // ======================= THE FRIENDS HOLD ON =======================
  // "Her friends grab her skis.": they throw themselves down at the hole, hands on the skis
  shot(26.64, 28.4, 'gully', 'snow', (tv) => { inHole(tv, 1, 0.8); friendsHold(tv, 0, { ...SHOCK, shock: 0.3, mouth: 'open', mouthOpen: 0.3 }); },
    () => { const m = lv(K.feet, K.f1, 0.5); return camG(camAt(m.clone().add(V(-0.4, 0.55, 2.0)), m.clone().add(V(0, -0.05, 0)), 24, 3.2, m)); }, { zm: { preset: 'whipTo' } });
  // "They pull with everything they have.": standing on the ice, leaning back, straining
  shot(28.4, 30.4, 'gully', 'snow', (tv) => { inHole(tv, 1, 0.7); friendsHold(tv, 1, { mouth: 'open', mouthOpen: 0.35 }, { mouth: 'open', mouthOpen: 0.3 }); },
    () => camG(camAt(V(GY.HOLE.x + 0.3, GY.ICE + 0.35, GY.HOLE.z + 2.6), lv(K.f1, K.f2, 0.5).add(V(0, -0.35, -0.3)), 20, 5, K.feet)), { zm: { preset: 'groundLookUp' } });
  // "She doesn't move.": her friend's face, straining; the ski does not move
  shot(30.4, 32.34, 'gully', 'snow', (tv) => { inHole(tv, 1, 0.5); friendsHold(tv, 1, {}, { worry: 0.9, brow: 0.7, eyeOpen: 0.6 + 0.3 * Math.sin(tv * 5) }); },
    () => camG(camFace(f2, 1.15, -0.45, 0.0, 26, 2.6, -0.05)), { zm: { preset: 'pushFace', dolly: 0 } });

  // ======================= UNDER THE ICE =======================
  // "Under the ice, she finds a tiny pocket of air.": she pulls herself along under the ice toward the silver pocket
  shot(32.34, 34.6, 'under', 'under', (tv, u) => { underAt(tv, lerp(-0.95, -0.1, ease(u)), 0.75, { lookX: 0.3, lookY: 0.4 }, 1, 0.5); UU.update(tv, face(anna), 0.5); },
    () => camAt(K.c.clone().add(V(0.9, -0.7, 1.45)), K.c.clone().add(V(0.6, 0.15, 0)), 22, 4, K.face), { zm: { preset: 'slideFaces', slide: 0.25, dolly: 0 } });
  // "She breathes.": her face in the air pocket, breathing
  shot(34.6, 36.5, 'under', 'under', (tv) => { underAt(tv, 0.02, 0.85, { brow: 0.3, worry: 0.4, eyeOpen: 0.8 }, 0.9, 0.25, 1); UU.update(tv, null, 0); },
    () => camAt(K.face.clone().add(V(0.15, -0.38, 0.62)), K.face.clone().add(V(0, 0.02, 0)), 28, 2.4, K.face), { zm: { preset: 'pushFace', dolly: 0 } });
  // "She fights.": both hands push at the ice, the legs kick
  shot(36.5, 37.88, 'under', 'under', (tv) => { underAt(tv, 0.0 + 0.05 * Math.sin(tv * 4), 0.8, { brow: 0.7, worry: 0.6, mouth: 'flat' }, 1, 1.1); UU.update(tv, face(anna), 0.6); },
    () => camAt(K.c.clone().add(V(0.2, -0.9, 1.6)), K.c.clone().add(V(0.3, 0.1, 0)), 22, 4, K.face, { shake: 0.003 }), { zm: { preset: 'orbitHero', orbit: 20 } });

  // ======================= FORTY MINUTES (seen from above) =======================
  shot(37.88, 39.4, 'gully', 'grey', (tv) => { inHole(tv, 1, 0.5); friendsHold(tv, 0.6); K.snow = 0.5; },
    () => camAt(GY.HOLE.clone().add(V(0.15, 5.2, 0.4)), GY.HOLE.clone().add(V(0, 0, 0.1)), 22, 8, GY.HOLE), { zm: { preset: 'topDownSpin' } });
  // "Then her body goes still.": higher and wider: the skis no longer move; the friends hold on
  shot(39.4, 41.5, 'gully', 'grey', (tv) => { inHole(tv, 1, 0, true); friendsHold(tv, 0.4, { worry: 0.9, brow: 0.6, lookY: -0.2 }, { worry: 0.9, brow: 0.6, lookY: -0.2 }); K.snow = 0.5; },
    () => camG(camAt(GY.HOLE.clone().add(V(-2.6, 3.4, 3.8)), GY.HOLE.clone().add(V(0, 0.3, 0)), 22, 6, GY.HOLE)), { zm: { preset: 'craneUp', crane: 0.3 } });
  // "Her friends still don't let go.": round the two of them, the grip on the skis
  shot(41.5, 44.02, 'gully', 'grey', (tv) => { inHole(tv, 1, 0, true); friendsHold(tv, 0.5, { worry: 0.8, brow: 0.7, mouth: 'flat', lookY: 0 }, { worry: 0.8, brow: 0.7, mouth: 'flat' }); K.snow = 0.6; },
    () => { const m = lv(K.f1, K.feet, 0.5); return camG(camAt(m.clone().add(V(-1.0, 0.2, 1.5)), m.clone().add(V(0, -0.15, 0)), 24, 3, K.f1)); }, { zm: { preset: 'orbitHero', orbit: 24 } });

  // ======================= THE RESCUE TEAM =======================
  // "The rescue team arrives.": three in red coming fast down the slope to the stream
  shot(44.02, 45.58, 'gully', 'grey', (tv, u) => {
    inHole(tv, 1, 0, true); friendsHold(tv, 0.4, { lookX: -0.6, lookY: 0.3 }, { lookX: 0.6, lookY: 0.3 });
    ctx.GROUND = GY.h; const A = V(-1.2, 0, -14), B = V(-1.0, 0, -4.2), uu = u * 0.9;
    walkM(r1, A, B, uu, { ...TENSE, worry: 0.3 }); walkM(r2, A.clone().add(V(1.4, 0, -1.6)), B.clone().add(V(1.4, 0, -1.6)), uu, { ...TENSE }); walkM(r3, A.clone().add(V(-1.1, 0, -2.6)), B.clone().add(V(-1.1, 0, -2.6)), uu, { ...TENSE });
    shovel.visible = true; r1.set({ handR: 'grip' }); shovel.position.copy(rel(r1, 0.12, 0.36, -0.3)); shovel.rotation.set(0.5, r1.root.rotation.y, 0, 'YXZ'); shovel.updateMatrixWorld(true); r1.reach('R', shovel.localToWorld(V(0, 0.1, 0)), { fixed: true, quiet: true });
    K.m = r1.root.position.clone(); K.snow = 0.4;
  }, () => camG(camAt(V(1.6, GY.ICE + 1.0, 1.6), K.m.clone().add(V(0, 1.0, -2)), 22, 6, K.m)), { zm: { preset: 'pullReveal', dolly: -0.12 } });
  // "Their shovel can't break the ice.": the strike, the blade bounces off the ice
  const strike = (tv, u) => {
    ctx.GROUND = gIce; const P = V(1.7, 0, -0.55); stand(r1, P.x, P.z, 0.25, tv, 2, { ...TENSE, worry: 0.4, brow: 0.6, mouth: 'flat', lookY: -0.4 });
    const cyc = (u * 2.2) % 1, hit = cyc < 0.45 ? -Math.pow(1 - cyc / 0.45, 2) : 0;
    const bounce = cyc >= 0.45 ? Math.sin((cyc - 0.45) / 0.55 * Math.PI) * 0.6 : 0;
    const ang = 0.55 + 0.9 * (-hit) + bounce * 0.5;
    const f = fwdOf(r1); const tip = V(P.x, GY.ICE, P.z).addScaledVector(f, 1.0); // far enough out that the handle stays in front of him tip.y += 0.02 + (-hit) * 0.7 + bounce * 0.25;
    shovel.visible = true; shovel.quaternion.setFromEuler(new THREE.Euler(-ang, r1.root.rotation.y, 0, 'YXZ'));
    const dir = V(0, -1, 0).applyQuaternion(shovel.quaternion); shovel.position.copy(tip.clone().addScaledVector(dir, -0.62)); shovel.updateMatrixWorld(true);
    r1.set({ handR: 'grip', handL: 'grip', hunch: 0.25 + 0.2 * (1 - ang / 2) }); r1.reach('R', shovel.localToWorld(V(0, 0.45, 0)), { quiet: true }); r1.reach('L', shovel.localToWorld(V(0, 0.0, 0)), { quiet: true });
    K.tip = tip; K.r1 = face(r1);
    stand(r2, 3.1, -1.4, -0.4, tv, 4, { ...TENSE, worry: 0.6, brow: 0.5, lookY: -0.3 }); r2.set({ handR: 'open', handL: 'open' }); r2.reach('R', rel(r2, 0.2, 0.25, -0.35), { fixed: true }); r2.reach('L', rel(r2, 0.2, -0.25, -0.35), { fixed: true });
  };
  shot(45.58, 48.0, 'gully', 'grey', (tv, u) => { inHole(tv, 1, 0, true); friendsHold(tv, 0.4, { lookX: 0.5 }, { lookX: -0.4 }); strike(tv, u); K.snow = 0.3; },
    () => camG(camAt(K.tip.clone().add(V(-1.3, 0.35, 1.4)), lv(K.tip, K.r1, 0.45), 22, 4, K.tip)), { zm: { preset: 'drift', push: 0.08 } });
  // "Eighty minutes after she fell, they finally cut a hole": downstream, kneeling, the saw going back and forth
  const H2 = GY.HOLE2;
  const sawing = (tv) => {
    ctx.GROUND = gIce; kneel(r2, H2.x - 0.1, H2.z - 0.78, 0.15, tv, 4, { ...TENSE, worry: 0.4, brow: 0.6, mouth: 'flat', lookY: -0.5, hunch: 0.8 });
    const k = Math.sin(tv * 7) * 0.18; saw.visible = true; saw.position.set(H2.x + k, GY.ICE + 0.2, H2.z - 0.45); saw.rotation.set(0.5, Math.PI / 2, 0); saw.updateMatrixWorld(true);
    r2.set({ handR: 'grip', handL: 'open' }); r2.reach('R', saw.localToWorld(V(0, 0.02, 0)), { fixed: true }); r2.reach('L', saw.localToWorld(V(0, 0.02, 0)).add(V(0.1, 0.02, -0.04)), { fixed: true }); // both hands on the saw
    kneel(r3, H2.x + 0.95, H2.z + 0.2, -1.4, tv, 5, { ...TENSE, worry: 0.5, brow: 0.5, lookY: -0.5 }); r3.set({ handR: 'open', handL: 'open' }); r3.reach('R', V(H2.x + 0.5, GY.ICE + 0.03, H2.z + 0.1), { fixed: true, quiet: true }); r3.reach('L', V(H2.x + 0.5, GY.ICE + 0.03, H2.z - 0.3), { fixed: true, quiet: true });
    K.r2 = face(r2); K.h2 = H2.clone();
  };
  shot(48.0, 50.0, 'gully', 'grey', (tv, u) => { GU.setHole2(u > 0.55); inHole(tv, 1, 0, true); friendsHold(tv, 0.4); sawing(tv); },
    () => camG(camAt(K.h2.clone().add(V(-0.9, 1.15, 1.5)), lv(K.h2, K.r2, 0.5), 22, 3.5, K.h2)), { zm: { preset: 'slideFaces', slide: 0.25, dolly: 0 } });
  // "and pull her out.": two rescuers lift her out of the cut hole onto the ice; the gold blanket goes over her
  const outOf = (tv, k) => {
    ctx.GROUND = () => 0; place(anna, H2.x, 0, H2.z + 0.2, 0);
    anna.root.rotation.set(-Math.PI / 2 + lerp(0.9, 0.05, k), Math.PI, 0); anna.root.position.set(H2.x, GY.ICE + lerp(-0.85, 0.12, k), H2.z + lerp(-0.45, -1.7, k)); anna.root.updateMatrixWorld(true);
    anna.set({ blink: 0, eyeOpen: 0, ...CALM, mouth: 'line', knee: 0.15 });
    const c = anna.point('chest'), r = rightOf(anna);
    anna.set({ handR: 'relax', handL: 'relax' }); anna.reach('R', c.clone().addScaledVector(r, 0.25).add(V(0, -0.05, 0.2)), { fixed: true, quiet: true }); anna.reach('L', c.clone().addScaledVector(r, -0.25).add(V(0, -0.05, 0.2)), { fixed: true, quiet: true });
    K.c = c; K.face = face(anna);
  };
  shot(50.0, 52.72, 'gully', 'grey', (tv, u) => {
    GU.setHole2(true); const k = ease(clamp01(u * 1.25)); outOf(tv, k);
    ctx.GROUND = gIce; const c = K.c, sh = anna.point('chest').add(V(0, 0.05, 0));
    stand(r1, H2.x - 0.62, sh.z, Math.PI / 2, tv, 2, { ...TENSE, worry: 0.5, brow: 0.6, mouth: 'flat', sit: 0.35, hunch: 0.5, lookY: -0.5 }); plant(r1, gIce, 0);
    stand(r3, H2.x + 0.62, sh.z, -Math.PI / 2, tv, 5, { ...TENSE, worry: 0.5, brow: 0.6, mouth: 'flat', sit: 0.35, hunch: 0.5, lookY: -0.5 }); plant(r3, gIce, 0);
    for (const [p, sg] of [[r1, -1], [r3, 1]]) { p.set({ handR: 'grip', handL: 'grip' }); p.reach('R', sh.clone().add(V(sg * 0.2, 0, sg > 0 ? -0.1 : 0.1)), { fixed: true, quiet: true }); p.reach('L', sh.clone().add(V(sg * 0.2, -0.02, sg > 0 ? 0.12 : -0.12)), { fixed: true, quiet: true }); }
    if (u > 0.78) { foil.visible = true; const w = ease(clamp01((u - 0.78) / 0.2)); foil.position.copy(anna.point('waist').add(V(0, 0.02, 0.15))); foil.rotation.set(0, 0, 0); foil.scale.set(1, w, 1); }
    K.m = lv(c, K.face, 0.5);
  }, () => camG(camAt(K.m.clone().add(V(-0.4, 1.9, 2.4)), K.m.clone().add(V(0, -0.1, 0)), 22, 4, K.m)), { zm: { preset: 'craneDown', crane: -0.2 } });
  // "No pulse. No breath.": CPR, wide and from behind the rescuer; her friends stand close by
  shot(52.72, 55.12, 'gully', 'grey', (tv) => {
    GU.setHole2(true); outOf(tv, 1); foil.visible = true; foil.position.copy(anna.point('waist').add(V(0, 0.0, 0.45))); foil.rotation.set(0, 0, 0); foil.scale.set(1, 1, 0.75);
    ctx.GROUND = gIce; const c = K.c, ph = (tv * 1.8) % 1, push = ph < 0.5 ? Math.sin(ph / 0.5 * Math.PI) : 0;
    kneel(r1, c.x - 0.62, c.z + 0.05, Math.PI / 2, tv, 2, { ...TENSE, worry: 0.5, brow: 0.6, mouth: 'flat', lookY: -0.6, hunch: 0.45 + 0.12 * push });
    r1.set({ handR: 'open', handL: 'flat' }); const hp = c.clone().add(V(0, 0.12 - 0.06 * push, -0.02)); r1.reach('R', hp); r1.reach('L', hp.clone().add(V(0, 0.03, 0)));
    kneel(r3, c.x + 0.25, c.z - 0.75, -0.3, tv, 5, { ...TENSE, worry: 0.6, brow: 0.5, lookY: -0.5 }); r3.set({ handR: 'open', handL: 'open' }); r3.reach('R', K.face.clone().add(V(0.18, -0.02, 0.0))); r3.reach('L', rel(r3, 0.2, -0.2, -0.3), { fixed: true });
    stand(f2, c.x - 1.0, c.z - 2.0, 0.5, tv, 5, { ...TENSE, worry: 0.9, brow: 0.6, lookY: -0.4 }); f2.set({ handR: 'grip', handL: 'grip' }); f2.reach('R', rel(f2, 0.28, 0.06, -0.08), { fixed: true }); f2.reach('L', rel(f2, 0.28, -0.06, -0.08), { fixed: true });
    stand(f1, c.x - 1.6, c.z - 1.6, 0.7, tv, 3, { ...TENSE, worry: 0.9, brow: 0.6, lookY: -0.4 }); f1.set({ handR: 'open', handL: 'open' }); f1.reach('R', rel(f1, 0.18, 0.2, -0.32), { fixed: true }); f1.reach('L', f2.point('chest').add(V(0.0, 0.08, -0.12)), { quiet: true });
    K.m = c.clone();
  }, () => camG(camAt(K.m.clone().add(V(-3.2, 1.6, 2.6)), K.m.clone().add(V(0, 0.25, -0.3)), 22, 5, K.m)), { zm: { preset: 'pullReveal', dolly: -0.1 } });

  // ======================= THE HELICOPTER =======================
  shot(55.12, 56.6, 'gully', 'grey', (tv) => { heliAt(heliPath(tv), Math.PI / 2, tv, 0.15); },
    () => camG(camAt(V(-60, GY.h(-60, -14) + 2.5, -14), K.hp.clone(), 26, 10, K.hp)), { zm: { preset: 'craneUp', crane: 0.25 } });
  shot(56.6, 57.8, 'gully', 'grey', (tv) => { heliAt(heliPath(tv), Math.PI / 2, tv, 0.12); },
    () => { const f = fwdOf(pilot); return camAt(K.pf.clone().addScaledVector(f, 1.5).add(V(0, 0.08, 0.3)), K.pf.clone(), 26, 2.8, K.pf); }, { zm: { preset: 'pushFace', dolly: 0 } });

  // ======================= THE HOSPITAL =======================
  // "More than a hundred doctors and nurses take turns.": along the team round the table
  const orCast = (tv, mood = {}, warmK = 0.3, label = '13.7', beat = 0) => { lieTable(tv, { eyeOpen: 0 }); OU.monitor(tv, beat); OU.warm(warmK, label); OU.pump(tv, 1); team(tv, mood); };
  shot(57.8, 59.4, 'or', 'warm', (tv, u) => { orCast(tv, { worry: 0.4 }); walkM(dF, V(T.x - 3.0, 0, T.z + 0.6), V(T.x - 1.7, 0, T.z + 0.15), u, { ...TENSE, worry: 0.3, lookY: -0.2 }); },
    () => camAt(V(T.x - 2.0, 1.7, T.z + 1.6), V(T.x + 0.4, 1.1, T.z - 0.3), 22, 5, V(T.x, 1.1, T.z)), { zm: { preset: 'slideFaces', slide: 0.35, dolly: 0 } });
  // the hand-over: a fresh doctor comes in and touches dB's shoulder; dB turns
  shot(59.4, 60.82, 'or', 'warm', (tv, u) => {
    orCast(tv, { worry: 0.35 });
    const k = clamp01(u * 1.6); walkM(dG, V(T.x - 2.3, 0, T.z + 1.1), V(T.x - 1.3, 0, T.z + 0.2), k, { ...CALM, brow: 0.2, lookX: 0.3 });
    if (k >= 1) { dG.set({ walkAmt: 0, handR: 'open' }); dG.reach('R', dB.point('chest').add(V(-0.1, 0.12, 0.12))); }
    dB.set({ lookX: -0.5 * ease(clamp01((u - 0.5) * 3)), lookY: -0.1, mouth: 'open', mouthOpen: 0.15 });
    K.m = lv(face(dB), face(dG), 0.5);
  }, () => camAt(K.m.clone().add(V(-0.4, 0.15, 1.9)), K.m.clone().add(V(0, -0.1, 0)), 26, 3, K.m), { zm: { preset: 'whipTo' } });
  // "A machine warms her blood,": the heart-lung machine: the pumps turn, the pale tubes, a hand on the controls
  shot(60.82, 62.7, 'or', 'warm', (tv) => { orCast(tv, { worry: 0.3 }, 0.15, '13.9'); OU.hlm.updateMatrixWorld(true); K.m = OU.hlm.localToWorld(V(0, 1.05, 0.05)); },
    () => camAt(K.m.clone().add(V(-0.6, 0.55, 0.85)), K.m.clone().add(V(0, -0.05, 0)), 26, 3, K.m), { zm: { preset: 'drift', push: 0.08 } });
  // "slowly, one degree at a time.": the warming screen: the bar fills, the number climbs a degree at a time
  shot(62.7, 64.5, 'or', 'warm', (tv, u) => { const k = 0.2 + 0.25 * u; orCast(tv, { worry: 0.25 }, k, String(14 + Math.floor(u * 3.99))); OU.hlm.updateMatrixWorld(true); K.m = OU.hlm.localToWorld(V(0, 1.32, -0.25)); K.n = OU.hlm.localToWorld(V(0, 1.32, 0.6)); },
    () => camAt(K.n.clone().add(V(0, 0.08, 0)), K.m.clone(), 30, 2.6, K.m), { zm: { preset: 'pushFace', dolly: 0 } });
  // her face, the warm light growing; a nurse tucks the sheet
  shot(64.5, 66.04, 'or', 'warm', (tv) => { orCast(tv, { ...CALM, worry: 0.3 }, 0.5, '24'); stand(nurse, T.x - 0.6, T.z + 0.75, Math.PI / 2 - 0.3, tv, 6, { ...CALM, lookY: -0.5 }); nurse.set({ handR: 'open', handL: 'open' }); nurse.reach('R', V(T.x - 0.3, OR4.TOP + 0.18, T.z + 0.6 + 0.05 * Math.sin(tv * 2))); nurse.reach('L', V(T.x - 0.32, OR4.TOP + 0.18, T.z + 0.95)); },
    () => ({ pos: K.face.clone().add(V(-0.5, 0.85, 0.6)), look: K.face.clone(), lens: 26, focus: K.face, fstop: 2.6 }), { zm: { preset: 'craneDown', crane: -0.2, dolly: 0 } });
  // "Hours later... her heart beats again.": the monitor: the flat line jumps into a beat
  const BEAT = 67.05;
  shot(66.04, 67.6, 'or', 'warm', (tv) => { orCast(tv, { worry: 0.4 }, 0.9, '30', tv > BEAT ? 1 : 0); },
    () => { const m = OR4.MON.clone(), n = V(Math.sin(0.55), 0, Math.cos(0.55)); return camAt(m.clone().addScaledVector(n, 0.95).add(V(0, -0.05, 0)), m, 28, 2.6, m); }, { zm: { preset: 'rushAtLens', push: 0.35, dolly: 0.1 } });
  // relief: the faces round the table, smiles, a hand on a colleague's shoulder
  shot(67.6, 69.04, 'or', 'warm', (tv) => {
    orCast(tv, { ...JOY, mouthOpen: 0.3 + 0.15 * Math.sin(tv * 5) }, 0.9, '30', 1);
    stand(dE, T.x + 0.45, T.z + 1.65, Math.PI + 0.2, tv, 8, { ...JOY, mouthOpen: 0.4, lookY: 0.1 }); dE.set({ handR: 'open', handL: 'open' }); dE.reach('R', dC.point('chest').add(V(0.1, 0.12, 0.12))); dE.reach('L', rel(dE, 0.25, -0.2, -0.3), { fixed: true });
    dA.set({ ...JOY, mouthOpen: 0.4, lookX: 0.3, lookY: -0.2 });
  }, () => camAt(V(T.x + 1.3, 1.6, T.z + 2.7), V(T.x - 0.1, 1.35, T.z - 0.4), 22, 4, V(T.x, 1.4, T.z)), { zm: { preset: 'pullReveal', dolly: -0.12 } });

  // ======================= THE STRANGEST PART =======================
  // "But the strangest part of her story is still coming.": the ICU room, she sleeps; down to the bed
  shot(69.04, 72.52, 'icu', 'icu', (tv) => { lieBed(annaH, tv, { eyeOpen: 0, blink: 0, mouth: 'line' }); stand(nurse, 0.85, 0.2, -Math.PI / 2 + 0.3, tv, 6, { ...CALM, lookY: -0.3 }); nurse.set({ handR: 'open', handL: 'grip' }); nurse.reach('R', V(0.75, 1.72, -0.95)); nurse.reach('L', rel(nurse, 0.3, -0.12, -0.2), { fixed: true }); },
    () => camAt(V(-1.4, 2.2, 2.8), V(0, 0.9, -0.1), 22, 5, K.face), { zm: { preset: 'craneDown', crane: -0.3 } });
  // "She wakes up unable to move.": the eyes open; only the eyes move
  shot(72.52, 75.7, 'icu', 'icu', (tv, u) => { lieBed(annaH, tv, { eyeOpen: ease(clamp01(u * 3)), blink: blinkAt(tv, 3), lookX: 0.5 * Math.sin(u * 4), lookY: 0.1, brow: 0.2, worry: 0.4 }); stand(nurse, 0.85, 0.2, -Math.PI / 2 + 0.3, tv, 6, { ...JOY, mouthOpen: 0.2, lookY: -0.3 }); nurse.set({ handR: 'open' }); nurse.reach('R', annaH.point('chest').add(V(0.2, 0.02, 0.25))); nurse.reach('L', rel(nurse, 0.25, -0.2, -0.3), { fixed: true }); },
    () => ({ pos: K.face.clone().add(V(0.1, 0.35, 0.75)), look: K.face.clone(), lens: 28, focus: K.face, fstop: 2.4 }), { zm: { preset: 'drift', push: 0.08 } });
  // "Slowly, she learns to use her body again.": rehab: the hand squeezes the soft ball
  shot(75.7, 77.1, 'rehab', 'rehab', (tv) => {
    ctx.GROUND = () => 0; ctx.seatAt(annaR, RB.STOOL.x, RB.STOOL.z, Math.PI, RB.STOOL_Y, tv, 3, { ...TENSE, worry: 0.2, brow: 0.4, lookY: -0.45, mouth: 'flat' });
    const sq = Math.sin(tv * 3.2) > 0; annaR.set({ handR: sq ? 'fist' : 'grip', handL: 'open' });
    const ball = rehab.userData.ball; ball.scale.set(1, sq ? 0.8 : 1, 1); annaR.reach('R', ball.getWorldPosition(V(0, 0, 0)).add(V(0, 0.04, 0)), { fixed: true, quiet: true }); annaR.reach('L', V(RB.TABLE.x - 0.3, RB.TABLE_Y + 0.02, RB.TABLE.z + 0.1), { fixed: true, quiet: true });
    stand(ther, RB.TABLE.x + 0.75, RB.TABLE.z + 0.3, -Math.PI / 2 - 0.3, tv, 5, { ...JOY, mouthOpen: 0.25, lookY: -0.3 }); ther.set({ handR: 'open', handL: 'open' }); ther.reach('L', annaR.point('handR').add(V(0.12, 0.05, 0.08))); ther.reach('R', rel(ther, 0.25, 0.2, -0.3), { fixed: true });
    K.h = annaR.point('handR'); K.face = face(annaR);
  }, () => camAt(K.h.clone().add(V(0.55, 0.45, -0.6)), lv(K.h, K.face, 0.35), 26, 2.8, K.h), { zm: { preset: 'pushFace', dolly: 0 } });
  // walking between the parallel bars (short slow steps), the therapist beside her
  shot(77.1, 78.6, 'rehab', 'rehab', (tv, u) => {
    ctx.GROUND = () => 0; walkM(annaR, V(RB.BARS.x, 0, 1.4), V(RB.BARS.x, 0, -0.4), lerp(0.15, 0.6, u), { ...TENSE, worry: 0.2, brow: 0.4, lookY: -0.1 }, 0.8); annaR.set({ walkAmt: 0.55, hunch: 0.12 });
    const c = annaR.point('chest'); annaR.set({ handR: 'grip', handL: 'grip' });
    annaR.reach('R', V(RB.BARS.x - RB.BAR_W, RB.BAR_H + 0.03, c.z - 0.12), { fixed: true, quiet: true }); annaR.reach('L', V(RB.BARS.x + RB.BAR_W, RB.BAR_H + 0.03, c.z - 0.12), { fixed: true, quiet: true });
    walkM(ther, V(-0.85, 0, 1.6), V(-0.85, 0, -0.2), lerp(0.1, 0.55, u), { ...JOY, mouthOpen: 0.3, lookX: 0.5 }, 0.9); ther.set({ walkAmt: 0.5, handL: 'open' }); ther.reach('L', V(RB.BARS.x - RB.BAR_W, RB.BAR_H + 0.03, ther.point('chest').z + 0.05));
    K.face = face(annaR); K.c = c;
  }, () => camAt(K.c.clone().add(V(0.9, 0.2, -2.4)), K.c.clone().add(V(0, 0.1, 0)), 24, 3.2, K.face), { zm: { preset: 'pullReveal', dolly: -0.1 } });

  // ======================= THE COLD PROTECTED HER BRAIN =======================
  shot(78.6, 81.2, 'brain', 'brain', (tv, u) => { BU.update(tv, 0.3 + 0.5 * u); },
    () => camAt(BR.HEAD.clone().add(V(1.6, 0.1, 2.6)), BR.HEAD.clone().add(V(0, -0.2, 0)), 26, 8, BR.HEAD), { zm: { preset: 'orbitHero', orbit: 30 } });
  shot(81.2, 84.18, 'brain', 'brain', (tv, u) => { BU.update(tv, 0.8 + 0.2 * u); },
    () => camAt(BR.HEAD.clone().add(V(-0.5, 0.35, 1.7)), BR.HEAD.clone().add(V(0, 0.12, 0)), 28, 8, BR.HEAD), { zm: { preset: 'pushFace', push: 0.25, dolly: 0.1 } });

  // ======================= TODAY =======================
  // "Today she's a doctor": walking down the corridor in her white coat, smiling
  const DA = V(-0.2, 0, -2), DB = V(-0.2, 0, -14);
  const walkD = (tv, u, s = {}) => { ctx.GROUND = () => 0; walkM(annaD, DA, DB, u, { ...JOY, mouthOpen: 0.25, ...s }); annaD.set({ walkAmt: 0.8 }); K.face = face(annaD); K.c = annaD.point('chest'); };
  shot(84.18, 86.1, 'corr', 'corr', (tv, u) => { walkD(tv, lerp(0.0, 0.25, u), { lookX: 0.2 * Math.sin(u * 3) }); },
    () => { const f = fwdOf(annaD); return camAt(K.c.clone().addScaledVector(f, 1.9).add(V(0.7, 0.25, 0)), K.face.clone().add(V(0, -0.12, 0)), 26, 2.8, K.face); }, { zm: { preset: 'slideFaces', slide: 0.2, dolly: 0 } });
  // "in the same hospital that brought her back.": toward us; a colleague passes and they nod
  shot(86.1, 87.94, 'corr', 'corr', (tv, u) => {
    walkD(tv, lerp(0.25, 0.48, u), { lookX: lerp(0, 0.6, ease(clamp01((u - 0.3) * 2))), mouthOpen: 0.35 });
    walkM(colA, V(0.45, 0, -12), V(0.45, 0, 2), lerp(0.25, 0.5, u), { ...JOY, mouthOpen: 0.3, lookX: -0.5 }); colA.set({ walkAmt: 0.8 });
    walkM(colB, V(-0.5, 0, -24), V(-0.5, 0, -10), lerp(0.2, 0.4, u), { ...CALM }); colB.set({ walkAmt: 0.8 });
  }, () => camAt(K.c.clone().add(V(0.15, 0.25, -3.2)), K.c.clone().add(V(0, 0.15, 0)), 26, 3.5, K.face), { zm: { preset: 'pullReveal', dolly: -0.1 } });
  // "So was the ice the thing that killed her?": at the window, the snowy mountains outside
  shot(87.94, 90.48, 'corr', 'corr', (tv, u) => { ctx.GROUND = () => 0; stand(annaD, CO.X1 - 0.5, -9.8, Math.PI / 2 - 0.15, tv, 3, { ...CALM, mouth: 'line', brow: 0.15, lookY: 0.05, lookX: -0.15 * Math.sin(u * 2) }); annaD.set({ handR: 'open', handL: 'open' }); annaD.reach('R', V(CO.X1 - 0.04, 0.82, -9.5)); annaD.reach('L', rel(annaD, 0.2, -0.22, -0.32), { fixed: true }); K.face = face(annaD); },
    () => camAt(K.face.clone().add(V(-0.85, 0.05, 0.75)), K.face.clone().add(V(0.25, -0.02, 0)), 28, 2.6, K.face), { zm: { preset: 'pushFace', dolly: 0 } });
  // "Or the thing that saved her?": the frozen stream in the sun
  shot(90.48, 92.62, 'gully', 'snow', () => { GU.hole.visible = false; },
    () => camG(camAt(V(-4, GY.ICE + 0.6, 2.4), V(3, GY.ICE + 0.1, -0.5), 22, 6, V(0, GY.ICE, 0))), { zm: { preset: 'craneUp', crane: 0.35 } });
  // "Tell me below.": she turns to us and smiles
  shot(92.62, 93.88, 'corr', 'corr', (tv, u) => { ctx.GROUND = () => 0; stand(annaD, CO.X1 - 0.5, -9.8, lerp(Math.PI / 2 - 0.15, Math.PI - 0.3, ease(clamp01(u * 2))), tv, 3, { ...JOY, mouthOpen: 0.35, lookX: -0.1 }); annaD.set({ handR: 'open', handL: 'open' }); annaD.reach('R', rel(annaD, 0.2, 0.22, -0.32), { fixed: true }); annaD.reach('L', rel(annaD, 0.2, -0.22, -0.32), { fixed: true }); K.face = face(annaD); },
    () => camAt(K.face.clone().add(V(-0.3, -0.05, -1.25)), K.face.clone().add(V(0, -0.03, 0)), 28, 2.6, K.face), { zm: { preset: 'drift', push: 0.05 } });
  // "Because this is the true story of...": back to the hook (loop): the cold room, her face
  const ENDK0 = 93.88;
  shot(93.88, OLD_DUR - ctx.O + 6, 'or', 'cold', (tv) => hookCast(tv),
    (tv) => { const h = hookCam(), w = ease(clamp01((tv - ENDK0) / 2.2)); const a = { pos: K.face.clone().add(V(-1.6, 1.6, 1.8)), look: K.face.clone().add(V(0, 0.1, 0)) }; return { pos: lv(a.pos, h.pos, w), look: lv(a.look, h.look, w), lens: lerp(22, 28, w), focus: K.face, fstop: 2.6 }; }, { zm: 'still' });

  const CARDS = [[-0.3, 5.0, '13.7 °C'], [14.1, 16.2, '20 MAY 1999'], [37.95, 39.9, '40 MIN'], [48.05, 50.4, '80 MIN'], [57.9, 60.6, 'ABOUT 9 HOURS'], [72.6, 74.6, '10 DAYS LATER']];
  const LOWER = [{ s: 16.45, e: 19.9, text: 'ANNA BÅGENHOLM', sub: '29, FROM SWEDEN' }, { s: 84.3, e: 87.7, text: 'ANNA BÅGENHOLM', sub: 'RADIOLOGIST, TROMSØ' }];

  // blowing snow (a light drift of flakes past the lens) on the grey gully shots
  const flakes = new THREE.InstancedMesh(G.sphere(1, 6, 4), new THREE.MeshBasicMaterial({ color: '#f4f8fc', transparent: true, opacity: 0.85, depthWrite: false, fog: false }), 500); flakes.frustumCulled = false; ctx.scene.add(flakes);
  const FL = Array.from({ length: 500 }, (_, i) => [Math.sin(i * 12.9898) * 0.5 + 0.5, Math.sin(i * 78.233) * 0.5 + 0.5, Math.sin(i * 37.719) * 0.5 + 0.5, 0.008 + 0.012 * (Math.sin(i * 3.1) * 0.5 + 0.5)]);
  const m4 = new THREE.Matrix4(), q0 = new THREE.Quaternion();

  return ctx.finish({
    SETS, PROPS, LIGHTS, CARDS, LOWER,
    reset: () => {
      K.snow = 0; GU.hole.visible = false; GU.setHole2(false); OU.sheet.visible = false; spray.visible = false;
      HU.blanket.position.set(0, 0.74, 0.32); HU.blanket.scale.set(1, 1, 1); HU.foot.visible = false; anna.root.quaternion.identity();
      rehab.userData.ball.scale.set(1, 1, 1); shovel.rotation.set(0, 0, 0);
    },
    after: (sh, tv, u, t) => {
      const k = K.snow; flakes.visible = k > 0; if (!k) return;
      const c = ctx.camera.position, f = (x) => ((x % 1) + 1) % 1;
      for (let i = 0; i < 500; i++) { const [a, b, e, s] = FL[i]; if (i > 500 * k) { m4.makeScale(0, 0, 0); flakes.setMatrixAt(i, m4); continue; } m4.compose(V(c.x + (f(a + t * 0.05) - 0.5) * 14, c.y + (f(b - t * 0.07) - 0.5) * 9, c.z + (f(e + t * 0.03) - 0.5) * 14), q0, V(s, s, s)); flakes.setMatrixAt(i, m4); }
      flakes.instanceMatrix.needsUpdate = true;
    },
  });
}
