// Day 27 (~84 s): "They left him for dead on Mount Everest... and he walked back into camp." Beck Weathers, a doctor from
// Dallas, Texas. May 1996: near the top his eyes fail (eye surgery months before; in the thin air he can barely see), so he
// stops and waits on the ridge; a huge storm; wind, snow, darkness; he cannot see the way down, falls in the snow, his hands
// freeze; in the morning climbers find him and think he is too far gone; his wife is told on the phone that he is dead; he
// opens his eyes, sees his family in his mind, gets up and walks into camp alone; climbers help him down, his wife pushes for
// a helicopter, a pilot flies higher than any rescue before and lifts him off; the frost took his right hand; alive; the
// twist: he would do it all again, in a heartbeat.
// Owner rules: NEVER show or voice the dead: he is alone on the ridge and in the storm, no other figure ever lies in the snow,
// no guide is shown. No gore (frostbite = frosted mitts, then white bandages), the survivor is the hero, stylised likeness,
// no logos, no flags (no prayer flags), no faces in the sky, no big centre counters, dense sets, hands touch.
// Frame: luck_base.js. Sets: sets_ep27.js (+ Day 20's hospital and monitor, read-only).
// Shot times are VOICE times; scene time = voice + O.
import * as THREE from 'three';
import { luckInit, V, ease, lerp, lv, clamp01, TENSE, CALM, JOY, SHOCK } from './luck_base.js';
import { makeHosp20, drawMonitor } from './sets_ep20.js';
import { makeRidge27, RG, makeCol27, SC, makeCwm27, CW, makeHeli27, HE, makeHome27, HM, makeBlizzard } from './sets_ep27.js';
import { tmesh, G, rbox } from './toon.js';
import { put } from './sets_ep3.js';

export const DURATION = 84.6;
const L = (o) => ({ tint: [1, 1, 1], ...o });
const LIGHTS = {
  dawn: L({ key: [0.7, 0.35, 0.45], keyC: [1, 0.86, 0.7], shade: [0.5, 0.56, 0.74], rim: [1, 0.84, 0.64], fog: '#d8d4e0', dens: 0.0006, sky: ['#f6d4b0', '#8eb2da', '#1e3e7a'], sun: [0.7, 0.18, -0.5] }),
  peak: L({ key: [0.45, 0.8, 0.35], keyC: [1, 0.97, 0.92], shade: [0.56, 0.64, 0.82], rim: [1, 0.95, 0.88], fog: '#d4e0ee', dens: 0.0006, sky: ['#e8f0f8', '#6aa0d8', '#163a78'], sun: [0.5, 0.5, -0.6] }),
  gather: L({ key: [0.4, 0.6, 0.5], keyC: [0.8, 0.8, 0.82], shade: [0.4, 0.44, 0.54], rim: [0.8, 0.84, 0.92], fog: '#7a8492', dens: 0.0016, sky: ['#a4acb8', '#646e7e', '#2e3644'], sun: [0, -1, 0] }),
  storm: L({ key: [0.3, 1, 0.2], keyC: [0.56, 0.62, 0.72], shade: [0.2, 0.23, 0.32], rim: [0.62, 0.72, 0.92], fog: '#3a4452', dens: 0.03, sky: ['#4a5462', '#323a48', '#1a2028'], sun: [0, -1, 0] }),
  night: L({ key: [-0.3, 0.8, 0.4], keyC: [0.4, 0.46, 0.62], shade: [0.12, 0.15, 0.24], rim: [0.5, 0.62, 0.9], fog: '#18202e', dens: 0.035, sky: ['#222c3c', '#141c2a', '#080c16'], sun: [0, -1, 0] }),
  morning: L({ key: [0.6, 0.4, 0.6], keyC: [0.96, 0.9, 0.86], shade: [0.5, 0.56, 0.72], rim: [1, 0.9, 0.84], fog: '#c4cedc', dens: 0.008, sky: ['#ecd8d0', '#a8bcd6', '#5a7aa8'], sun: [0.6, 0.2, 0.6] }),
  late: L({ key: [-0.6, 0.4, 0.5], keyC: [1, 0.86, 0.7], shade: [0.44, 0.48, 0.64], rim: [1, 0.84, 0.66], fog: '#bcbcc8', dens: 0.01, sky: ['#ecccaa', '#9aaac4', '#4a5a84'], sun: [-0.6, 0.25, 0.5] }),
  cwm: L({ key: [0.4, 0.85, 0.3], keyC: [1, 0.98, 0.94], shade: [0.6, 0.68, 0.84], rim: [1, 0.96, 0.9], fog: '#dce6f0', dens: 0.0014, sky: ['#eef4fa', '#8ab8e8', '#2a5aa0'], sun: [0.4, 0.6, -0.6] }),
  home: L({ key: [0.4, 0.8, 0.5], keyC: [1, 0.9, 0.76], shade: [0.54, 0.5, 0.52], rim: [1, 0.9, 0.72], fog: '#e8d8c0', dens: 0.02, sky: ['#f2e4cc', '#c8b090', '#8a7050'], sun: [0.4, 0.5, -0.7] }),
  memory: L({ key: [0.4, 0.8, 0.5], keyC: [1, 0.92, 0.74], shade: [0.66, 0.6, 0.56], rim: [1, 0.92, 0.7], fog: '#f4e4c4', dens: 0.03, sky: ['#f8ecd4', '#e0c898', '#b0905a'], sun: [0.4, 0.5, -0.7], tint: [1.06, 1.0, 0.9] }),
  hosp: L({ key: [0.6, 0.8, -0.4], keyC: [1, 0.98, 0.92], shade: [0.62, 0.68, 0.72], rim: [1, 0.96, 0.88], fog: '#e2ecea', dens: 0.01, sky: ['#f2f4ee', '#b8d8ea', '#5a96cc'], sun: [0.6, 0.5, -0.7] }),
};

export async function init(canvasEl, words) {
  const ctx = await luckInit(canvasEl, words, { DURATION });
  const { K, O, place, face, fwdOf, rightOf, front, rel, stand, kneel, blinkAt } = ctx;
  const shot = ctx.shot;

  // ---------- sets ----------
  const ridge = makeRidge27(), col = makeCol27(), cwm = makeCwm27(), home = makeHome27(), hosp = makeHosp20();
  const SETS = { ridge, col, cwm, home, hosp };
  Object.values(SETS).forEach((g) => ctx.scene.add(g));
  const RU = ridge.userData, CU = col.userData, MU = home.userData, HU = hosp.userData;
  const heli = makeHeli27(); ctx.scene.add(heli);
  const snow = makeBlizzard(); ctx.scene.add(snow);
  const PROPS = [heli];

  // ---------- people ----------
  const SUIT = '#2f56a8';
  const beck = ctx.person('beck', 'mate', { shirt: SUIT, trousers: SUIT, jacket: SUIT, fur: '#e8e0cc', shoes: '#e8b830', boots: true, hair: '#7a6a5a', age: 0.5, glasses: false, moustache: false });
  const beckH = ctx.person('beckH', 'mate', { shirt: '#a8c8d0', trousers: '#a8c8d0', jacket: null, shoes: '#e8e4da', boots: false, hair: '#7a6a5a', age: 0.5 });
  const beckM = ctx.person('beckM', 'dadB', { shirt: '#7a3a3a', trousers: '#4a4a52', jacket: null, hair: '#7a6a5a', age: 0.5, glasses: false });
  const peach = ctx.person('peach', 'mumB', { shirt: '#c86a7a', trousers: '#4a5262', jacket: null, hair: '#d8b070', age: 0.35, skirt: false, bun: false });
  const meg = ctx.person('meg', 'mumB', { shirt: '#3a8a8a', trousers: '#3a4a6a', jacket: null, hair: '#6a4a30', age: 0, skirt: false, bun: true, pony: true });
  const bub = ctx.person('bub', 'dadB', { shirt: '#3a5a8a', trousers: '#4a4a52', jacket: null, hair: '#5a3a24', age: 0, glasses: false });
  meg.root.scale.setScalar(0.93); bub.root.scale.setScalar(0.97);
  const climber = (name, c, hair, skin) => ctx.person(name, 'mate', { shirt: c, trousers: c, jacket: c, fur: '#e8e0cc', shoes: '#2a2a30', boots: true, hair, age: 0.3, ...(skin ? { skin, skinD: skin } : {}) });
  const c1 = climber('c1', '#c8342a', '#2a2426'), c2 = climber('c2', '#e8b830', '#6a4a30');
  const c3 = climber('c3', '#3a7a5a', '#4a3020'), c4 = climber('c4', '#e8743b', '#1a1416');
  const pilot = ctx.person('pilot', 'mechanic', { shirt: '#5a6a4a', trousers: '#5a6a4a', jacket: '#5a6a4a', hair: '#1a1416', skin: '#c89068', skinD: '#a8744e', age: 0.35 });
  const doc = ctx.person('doc', 'doctor', {});

  // the down-suit hood (open face, fur ruff) + goggles pushed up on the forehead
  const hood = (p, c) => {
    const P = Math.PI, w = 1.0, h = new THREE.Group(); p.head.add(h);
    const hm = put(h, tmesh(new THREE.SphereGeometry(0.205, 30, 20, P / 2 + w, 2 * P - 2 * w, 0, 2.35), c, { outline: 1.0, side: THREE.DoubleSide }), 0, 0.02, -0.02, 0, 0, 0, 1, 1.06, 1.04);
    put(h, tmesh(G.torus(0.145, 0.04), '#e8e0cc', { outline: 0.7 }), 0, 0.0, 0.1, 0, 0, 0, 1, 1.22, 1);
    put(h, tmesh(G.torus(0.17, 0.012, Math.PI), '#2a2a30', { outline: 0.3 }), 0, 0.13, 0.03, -0.5, 0, 0, 1, 0.6, 1);
    for (const s of [-1, 1]) put(h, tmesh(G.cyl(0.04, 0.04, 0.02, 16), '#e89a3a', { outline: 0.5 }), s * 0.055, 0.2, 0.12, P / 2 - 1.0, 0, 0);
    return h;
  };
  [[beck, SUIT], [c1, '#c8342a'], [c2, '#e8b830'], [c3, '#3a7a5a'], [c4, '#e8743b']].forEach(([p, c]) => hood(p, c));
  // the pilot's white helmet, visor up
  { const h = new THREE.Group(); pilot.head.add(h); put(h, tmesh(G.sphere(0.19, 28, 18), '#f2efe8', { outline: 1 }), 0, 0.08, -0.05, 0, 0, 0, 1.03, 0.85, 1.02); put(h, tmesh(G.torus(0.12, 0.02, Math.PI), '#2a3a4a', { outline: 0.4 }), 0, 0.2, 0.08, -0.4, 0, 0, 1.2, 0.7, 1); }
  // mitts: a dark mitt on each hand (found in the rig by its wrist position) + a frost shell that grows over it (frost 0..1)
  const findHand = (p, side) => { p.root.updateMatrixWorld(true); const w = p.point('hand' + side); let f = null; p.root.traverse((o) => { if (f || o === p.root) return; const v = new THREE.Vector3(); o.getWorldPosition(v); if (v.distanceTo(w) < 1e-5) f = o; }); return f; };
  const mitts = (p, c, frost = false) => {
    const out = [];
    for (const side of ['R', 'L']) {
      const hnd = findHand(p, side); if (!hnd) continue;
      const m = new THREE.Group(); hnd.add(m);
      put(m, tmesh(rbox(0.1, 0.14, 0.08, 0.035), c, { outline: 0.6 }), 0, -0.06, 0.005);
      put(m, tmesh(G.cyl(0.058, 0.062, 0.08, 14), c, { outline: 0.5 }), 0, 0.02, 0);
      put(m, tmesh(rbox(0.035, 0.07, 0.04, 0.015), c, { outline: 0.4 }), 0.05, -0.04, 0.025, 0, 0, -0.5);
      let fr = null; if (frost) { fr = put(m, tmesh(rbox(0.112, 0.152, 0.092, 0.04), '#e6f0fa', { outline: 0.4 }), 0, -0.06, 0.005); fr.visible = false; }
      out.push({ m, fr });
    }
    return { set: (k) => out.forEach(({ fr }) => { if (!fr) return; fr.visible = k > 0.02; fr.scale.setScalar(0.88 + 0.12 * k); }) };
  };
  const BM = mitts(beck, '#2a2a30', true);
  [c1, c2, c3, c4].forEach((p) => mitts(p, '#2a2a30'));
  mitts(beckH, '#f4f2ee'); mitts(beckM, '#f4f2ee');
  // the pack with an orange oxygen bottle (on the back)
  const packOn = (p, c) => { const k = new THREE.Group(); p.root.add(k); place(p, 0, 0, 0, 0); p.set({}); const cp = p.root.worldToLocal(p.point('chest')); k.position.set(0, cp.y - 0.12, cp.z - 0.3); put(k, tmesh(rbox(0.36, 0.48, 0.2, 0.06), c, { outline: 0.8 }), 0, 0, 0); put(k, tmesh(G.capsule(0.06, 0.32), '#e8743b', { outline: 0.6 }), 0.1, 0.12, -0.08); put(k, tmesh(rbox(0.3, 0.08, 0.2, 0.03), '#3a3a44', { outline: 0.4 }), 0, 0.27, 0); p.root.visible = false; return k; };
  packOn(beck, '#3a3a44'); packOn(c1, '#3a4a6a'); packOn(c2, '#5a3a3a'); packOn(c3, '#3a3a44'); packOn(c4, '#3a4a6a');

  // ---------- helpers ----------
  const camAt = (pos, look, lens = 26, fstop = 4, focus = null, extra = {}) => ({ pos, look, lens, focus: focus || look, fstop, ...extra });
  const camFace = (p, d, side = 0, up = 0, lens = 26, fstop = 2.8, lookUp = 0, extra = {}) => { const f = face(p); return { pos: front(p, d, side, up), look: f.clone().add(V(0, lookUp, 0)), lens, focus: f, fstop, ...extra }; };
  const gRG = (x, z) => RG.h(x, z), gSC = (x, z) => SC.h(x, z), gCW = (x, z) => CW.h(x, z);
  const blow = (tv, k, dir) => { K.snow = [tv, k, dir]; };
  // on the ridge: standing on the crest (y from the slope), looking out
  const onRidge = (p, x, z, ry, tv, s = {}) => { ctx.GROUND = gRG; stand(p, x, z, ry, tv, 2, { ...CALM, ...s }); };
  const sitRock = (p, tv, s = {}) => { ctx.GROUND = () => 0; ctx.seatAt(p, RG.SEAT.x, RG.SEAT.z + 0.08, 1.3, RG.ROCK_Y, tv, 2, { ...CALM, ...s }); p.set({ handR: 'open', handL: 'open' }); p.reach('R', rel(p, 0.26, 0.17, -0.3), { fixed: true, quiet: true }); p.reach('L', rel(p, 0.26, -0.17, -0.3), { fixed: true, quiet: true }); };
  // lying on his back in the snow (the face to the sky), arms by his sides, the hands on the snow
  const lie = (p, pos, yaw, tv, s = {}, roll = 0.2) => {
    ctx.GROUND = () => 0; place(p, pos.x, 0, pos.z, yaw); p.set({ blink: 0, eyeOpen: 0, ...CALM, knee: 0.35, ...s });
    p.root.rotation.set(-Math.PI / 2 + 0.1, yaw, roll); p.root.updateMatrixWorld(true);
    const ch = p.point('chest'), gy = gSC(ch.x, ch.z); p.root.position.y += gy + 0.2 - ch.y; p.root.updateMatrixWorld(true);
    const f = fwdOf(p), r = rightOf(p), c = p.point('chest');
    p.set({ handR: 'open', handL: 'open' });
    for (const [sd, sg] of [['R', 1], ['L', -1]]) { const h = c.clone().addScaledVector(r, sg * 0.36).addScaledVector(f, 0.05).add(V(0, 0, 0)); const back = V(0, 0, 0); h.add(back); h.y = gSC(h.x, h.z) + 0.06; const hb = c.clone().sub(face(p)).setY(0).normalize(); h.addScaledVector(hb, 0.25); h.y = gSC(h.x, h.z) + 0.06; p.reach(sd, h, { fixed: true, quiet: true }); }
    K.face = face(p); K.c = p.point('chest');
  };
  const LIE = { pos: V(SC.FALL.x, 0, SC.FALL.z), yaw: 2.2 };
  const drift = (k = 1) => { const d = CU.drift; d.visible = k > 0; const fR = beck.point('footR'), fL = beck.point('footL'), kn = lv(fR, beck.point('chest'), 0.45); const m = lv(beck.point('chest'), lv(fR, fL, 0.5), 0.72); d.position.set(m.x, gSC(m.x, m.z) - 0.05, m.z); d.rotation.y = Math.atan2(fR.x - beck.point('chest').x, fR.z - beck.point('chest').z); d.scale.set(0.42, 0.3 * k, 0.7); };
  // walking through the storm / into camp: the right arm held out ahead (he cannot see), the left hand out to the side
  const stagger = (p, A, B, u, tv, s = {}, armOut = 1) => {
    ctx.GROUND = gSC; ctx.walkTo(p, A, B, u, 6, { ...TENSE, worry: 0.7, ...s }); p.set({ walkAmt: 0.6, hunch: 0.25 }); p.root.rotation.z = 0.06 * Math.sin(tv * 3.1); p.root.updateMatrixWorld(true);
    p.set({ handR: 'open', handL: 'open' });
    p.reach('R', rel(p, 0.5, 0.18, 0.05 + 0.04 * Math.sin(tv * 2) * armOut), { fixed: true, quiet: true });
    p.reach('L', rel(p, 0.25, -0.36, -0.25), { fixed: true, quiet: true });
    K.face = face(p); K.c = p.point('chest'); K.m = p.root.position.clone();
  };
  const camp = (tv, k = 0.4) => CU.flap(tv, k);
  // the helicopter: at pos with heading ry (nose toward +z rotated by ry); the pilot in his seat, hands on the controls
  const heliAt = (pos, ry, tv, rate = 1, pitch = 0) => {
    heli.visible = true; heli.position.copy(pos); heli.rotation.set(pitch, ry, 0, 'YXZ'); heli.userData.spin(tv, rate); heli.updateMatrixWorld(true);
    const sp = heli.localToWorld(HE.PILOT.clone()); ctx.GROUND = () => 0;
    ctx.seatAt(pilot, sp.x, sp.z, ry, sp.y, tv, 7, { ...CALM, lookY: 0.05 });
    pilot.set({ handR: 'grip', handL: 'grip' });
    pilot.reach('R', heli.localToWorld(V(0.42, 0.95, 1.38)), { fixed: true, quiet: true }); pilot.reach('L', heli.localToWorld(V(0.12, 0.82, 1.0)), { fixed: true, quiet: true });
    K.pf = face(pilot);
  };
  const monitor = (tv) => { const k = `${Math.floor(tv * 12)}`; if (HU.screen.userData.k !== k) { HU.screen.userData.k = k; HU.screen.userData.redraw((c) => drawMonitor(c, tv * 0.9, 0)); } };
  // the phone: k 0 in the cradle .. 1 at her left ear; her left hand holds it
  const PU = MU.phone.userData;
  const phoneLift = (p, k) => {
    MU.phone.updateMatrixWorld(true);
    const restW = MU.phone.localToWorld(PU.REST.pos.clone());
    const ear = face(p).add(rightOf(p).multiplyScalar(-0.13)).add(V(0, -0.06, 0)).add(fwdOf(p).multiplyScalar(-0.02));
    const target = lv(restW.clone().add(V(0, 0.03, 0)), ear, ease(k));
    p.set({ handL: 'grip' }); p.reach('L', target, { fixed: true, quiet: true });
    const hp = p.point('handL');
    PU.handset.position.copy(MU.phone.worldToLocal(hp.clone()));
    PU.handset.rotation.set(0, lerp(0, -0.25 + Math.PI / 2, ease(k)) - MU.phone.rotation.y + p.root.rotation.y, lerp(0, 1.35, ease(k)));
    PU.handset.updateMatrixWorld(true);
    PU.cord(PU.handset.localToWorld(V(-0.12, -0.02, 0)));
  };
  const atPhone = (p, tv, k, s = {}) => { ctx.GROUND = () => 0; stand(p, HM.PHONE.x + 0.3, HM.PHONE.z + 0.5, Math.PI / 2 + 0.35, tv, 3, { ...CALM, ...s }); phoneLift(p, k); K.face = face(p); };
  // the family on the sofa (the vision, and after): Beck (optional) + Peach + the two kids
  const sofa = (tv, withBeck, s = {}) => {
    ctx.GROUND = () => 0; const S = HM.SOFA, Y = HM.SEAT_Y + 0.02;
    const seat = (p, dx, sd, ex = {}) => { ctx.seatAt(p, S.x + dx, S.z + 0.1, 0, Y, tv, sd, { ...JOY, mouthOpen: 0.3, ...ex }); };
    if (withBeck) { seat(beckM, -0.25, 1, { mouthOpen: 0.45, ...s }); seat(peach, 0.45, 4, { lookX: -0.4 }); seat(meg, -0.95, 5, { lookX: 0.5 }); stand(bub, S.x + 1.35, S.z + 0.55, -0.5, tv, 6, { ...JOY, mouthOpen: 0.3, lookX: -0.4 }); K.face = face(beckM); }
    else { seat(peach, 0.0, 4, { ...s }); seat(meg, -0.7, 5, { ...s }); stand(bub, S.x + 0.95, S.z + 0.5, -0.35, tv, 6, { ...JOY, mouthOpen: 0.3, ...s }); K.face = face(peach); }
    for (const p of withBeck ? [beckM, peach, meg] : [peach, meg]) { p.set({ handR: 'open', handL: 'open' }); p.reach('R', rel(p, 0.22, 0.14, -0.28), { fixed: true, quiet: true }); p.reach('L', rel(p, 0.22, -0.14, -0.28), { fixed: true, quiet: true }); }
  };
  // the hospital bed: lying, the bandaged hands on the blanket; Peach at the bedside, her hand on his arm
  const lieBed = (p, tv, s = {}) => {
    ctx.GROUND = () => 0; place(p, 0, 0, 0.88, 0); p.set({ blink: blinkAt(tv, 2), ...CALM, ...s }); p.root.rotation.set(-Math.PI / 2 + 0.3, 0, 0); p.root.position.y = 0.82; p.root.updateMatrixWorld(true);
    HU.blanket.position.set(0, 0.86, 0.45); HU.blanket.scale.set(1.02, 1.6, 0.85);
    const c = p.point('chest'); p.set({ handR: 'open', handL: 'open' }); p.reach('R', c.clone().add(V(-0.2, 0.03, 0.28)), { fixed: true, quiet: true }); p.reach('L', c.clone().add(V(0.2, 0.03, 0.28)), { fixed: true, quiet: true });
    K.face = face(p); K.hands = lv(p.point('handR'), p.point('handL'), 0.5);
  };
  const bedside = (tv, s = {}) => { stand(peach, -0.85, 0.55, Math.PI / 2 - 0.2, tv, 4, { ...CALM, mouth: 'open', mouthOpen: 0.15, brow: -0.15, lookY: -0.35, ...s }); peach.set({ handR: 'open' }); peach.reach('R', beckH.point('chest').add(V(-0.12, 0.02, 0.12))); };

  // ===== HOOK "They left him for dead on Mount Everest...": the storm at night on the col, him alone in the snow
  const hookCast = (tv) => { camp(tv, 1); lie(beck, LIE.pos, LIE.yaw, tv, { eyeOpen: 0, worry: 0.7, brow: 0.4, mouth: 'flat' }); BM.set(0.7); blow(tv, 1, V(1, -0.1, 0.4)); };
  const feetDir = () => K.c.clone().sub(K.face).setY(0).normalize();
  const hookCam = () => ({ pos: K.face.clone().addScaledVector(feetDir(), 1.0).add(V(0, 0.75, 0)).addScaledVector(rightOf(beck), 0.25), look: K.face.clone().add(V(0, -0.05, 0)), lens: 24, focus: K.face, fstop: 2.8, shake: 0.002 });
  shot(-1, 2.84, 'col', 'storm', (tv) => hookCast(tv), () => hookCam(), { zm: { preset: 'pushFace', dolly: 0 } });
  // "...and he walked back into camp.": late light, he staggers toward the tents, arm out
  const intoCamp = (tv, u, s = {}) => { camp(tv, 0.4); const A = SC.CAMP.clone().add(V(14, 0, 3)), B = SC.CAMP.clone().add(V(4.5, 0, 1.2)); stagger(beck, A, B, u, tv, s); BM.set(1); blow(tv, 0.35, V(1, 0, 0.2)); };
  shot(2.84, 5.64, 'col', 'late', (tv, u) => intoCamp(tv, 0.15 + 0.35 * u), () => { const f = fwdOf(beck); return camAt(K.c.clone().addScaledVector(f, 3.0).add(V(0.8, 0.3, 0)), K.c.clone().add(V(0, 0.15, 0)), 22, 5, K.c); }, { zm: { preset: 'pullReveal', dolly: -0.12 } });

  // ===== "Beck Weathers.": the ridge at sunrise, goggles up, a smile
  shot(5.64, 6.9, 'ridge', 'dawn', (tv) => { RU.rise(0); onRidge(beck, -0.3, 2.5, 1.2, tv, { ...JOY, mouthOpen: 0.25, lookX: -0.2 }); },
    () => camFace(beck, 1.4, 0.35, -0.05, 26, 2.8, -0.05), { zm: { preset: 'pushFace', dolly: 0 } });
  // "A doctor from Dallas, Texas,": round him, the sea of clouds behind
  shot(6.9, 9.0, 'ridge', 'dawn', (tv) => { RU.rise(0); onRidge(beck, -0.3, 2.5, 1.2, tv, { ...CALM, mouth: 'open', mouthOpen: 0.12, brow: -0.15, lookX: 0.3, lookY: 0.05 }); beck.set({ handR: 'grip' }); beck.reach('R', rel(beck, 0.12, 0.12, -0.02)); },
    () => { const f = face(beck); return camAt(f.clone().add(V(1.8, -0.1, -0.9)), f.clone().add(V(0, -0.15, 0)), 24, 3.2, f); }, { zm: { preset: 'slideFaces', slide: 0.3, push: -0.05, dolly: 0 } });
  // "climbing the highest mountain on Earth.": huge and wide: the tiny figure on the crest, the summit, the clouds far below
  shot(9.0, 11.96, 'ridge', 'peak', (tv, u) => { RU.rise(0); ctx.GROUND = gRG; ctx.walkTo(beck, V(-0.5, 0, 6), V(-0.6, 0, 3.5), u, 6, { ...CALM }); K.m = beck.root.position.clone(); },
    () => camAt(K.m.clone().add(V(3.2, 0.9, 4.4)), K.m.clone().add(V(-1.2, 3.4, -9)), 20, 10, K.m), { zm: { preset: 'craneUp', crane: 0.3 } });
  // "May, nineteen ninety-six.": up the fixed rope, the mitt sliding on the line
  shot(11.96, 14.2, 'ridge', 'peak', (tv, u) => {
    RU.rise(0); ctx.GROUND = gRG; ctx.walkTo(beck, V(-0.45, 0, 9 - u), V(-0.55, 0, 4), u * 0.3, 5, { ...TENSE, worry: 0.2, lookY: 0.2 }); beck.set({ walkAmt: 0.5, hunch: 0.25 });
    const p = beck.point('chest').add(V(-0.38, 0.1, -0.3)); p.y = Math.max(p.y, gRG(p.x, p.z) + 0.5); beck.set({ handL: 'grip', handR: 'open' }); beck.reach('L', p, { quiet: true }); beck.reach('R', rel(beck, 0.15, 0.3, -0.3), { fixed: true, quiet: true });
  }, () => { const c = beck.point('chest'); return camAt(c.clone().add(V(2.2, 0.4, 1.6)), c.clone().add(V(0, 0.1, -0.6)), 24, 4, c); }, { zm: { preset: 'drift', push: -0.08 } });

  // ===== "Near the top, something goes wrong with his eyes.": he stops, the mitt to his eyes, squinting
  shot(14.2, 17.38, 'ridge', 'peak', (tv, u) => {
    RU.rise(0); onRidge(beck, -0.4, 1.6, 1.0, tv, { ...TENSE, worry: 0.6, eyeOpen: 0.45, brow: 0.5, lookY: 0.1 });
    beck.set({ handR: 'open' }); const f = face(beck), k = Math.abs(Math.sin(u * 4)); beck.reach('R', f.clone().addScaledVector(fwdOf(beck), 0.15 + 0.04 * k).addScaledVector(rightOf(beck), 0.13).add(V(0, 0.07, 0)));
  }, () => camFace(beck, 1.1, 0.25, -0.02, 26, 2.6), { zm: { preset: 'pushFace', dolly: 0 } });
  // "Months before, he had eye surgery...": close, the eyes blinking hard
  shot(17.38, 19.6, 'ridge', 'peak', (tv, u) => { RU.rise(0); onRidge(beck, -0.4, 1.6, 1.0, tv, { ...TENSE, worry: 0.7, eyeOpen: 0.5 + 0.4 * Math.abs(Math.sin(u * 6)), brow: 0.4, lookY: 0.1, lookX: 0.2 }); },
    () => camFace(beck, 0.6, -0.12, 0.02, 30, 2.4), { zm: { preset: 'drift', push: -0.06 } });
  // "and up here, in the thin air, he can barely see.": over his shoulder, his mitt out in front, the world a blur
  shot(19.6, 23.18, 'ridge', 'peak', (tv, u) => {
    RU.rise(0); onRidge(beck, -0.4, 1.6, 0.9, tv, { ...TENSE, worry: 0.6, eyeOpen: 0.5 }); beck.set({ handR: 'open' });
    beck.reach('R', rel(beck, 0.48, 0.12 + 0.08 * Math.sin(u * 3), 0.18)); K.h = beck.point('handR');
  }, () => { const f = face(beck), r = rightOf(beck); return camAt(f.clone().addScaledVector(r, 0.32).addScaledVector(fwdOf(beck), -0.45).add(V(0, 0.1, 0)), K.h.clone().addScaledVector(fwdOf(beck), 0.5), 24, 0.5, K.h); }, { zm: { preset: 'pullReveal', dolly: -0.06 } });
  // "So he stops.": he sits down on the rock
  shot(23.18, 24.56, 'ridge', 'peak', (tv, u) => {
    RU.rise(0);
    if (u < 0.35) onRidge(beck, RG.SEAT.x - 0.1, RG.SEAT.z + 0.5, 1.3, tv, { ...TENSE, worry: 0.5 });
    else sitRock(beck, tv, { ...TENSE, worry: 0.5, mouth: 'flat', lookY: -0.1 });
  }, () => camAt(V(RG.SEAT.x + 0.6, 1.25, RG.SEAT.z + 2.6), V(RG.SEAT.x, 0.8, RG.SEAT.z), 24, 4, V(RG.SEAT.x, 0.9, RG.SEAT.z)), { zm: { preset: 'slideFaces', slide: 0.25, dolly: 0 } });
  // "And he waits on the ridge.": wide, alone on his rock above the clouds
  shot(24.56, 26.7, 'ridge', 'peak', (tv) => { RU.rise(0); sitRock(beck, tv, { ...CALM, worry: 0.4, lookY: 0.05, lookX: 0.2 }); },
    () => camAt(V(RG.SEAT.x + 5.5, 1.8, RG.SEAT.z + 6.5), V(RG.SEAT.x - 1, 1.2, RG.SEAT.z - 3), 22, 8, V(RG.SEAT.x, 0.9, RG.SEAT.z)), { zm: { preset: 'pullReveal', dolly: -0.15 } });

  // ===== "Then a storm hits.": behind him, the dark cloud wall climbs out of the sea toward the ridge
  shot(26.7, 28.32, 'ridge', 'gather', (tv, u) => { RU.rise(0.35 + 0.35 * u); sitRock(beck, tv, { ...SHOCK, shock: 0.3, lookX: 0.3, lookY: -0.1 }); blow(tv, 0.25 * u, V(-1, 0.1, -0.2)); },
    () => camAt(V(RG.SEAT.x - 1.6, 1.5, RG.SEAT.z - 1.2), V(RG.SEAT.x + 30, -4, RG.SEAT.z + 14), 22, 8, V(RG.SEAT.x, 0.9, RG.SEAT.z)), { zm: { preset: 'craneUp', crane: 0.2 } });
  // "A huge one.": wide: the clouds swallow the ridge
  shot(28.32, 29.88, 'ridge', 'gather', (tv, u) => { RU.rise(0.75 + 0.25 * u); sitRock(beck, tv, { ...TENSE, worry: 0.7 }); blow(tv, 0.5, V(-1, 0.1, -0.2)); },
    () => camAt(V(RG.SEAT.x + 14, 4.5, RG.SEAT.z + 18), V(RG.SEAT.x - 2, 2, RG.SEAT.z - 4), 20, 10, V(RG.SEAT.x, 1, RG.SEAT.z), { shake: 0.002 }), { zm: { preset: 'pullReveal', dolly: -0.15 } });
  // "Wind.": close: snow racing past his face, the fur ruff shaking
  shot(29.88, 30.62, 'col', 'storm', (tv) => { camp(tv, 1); ctx.GROUND = gSC; stand(beck, 6, 4, -1.9, tv, 2, { ...TENSE, worry: 0.8, eyeOpen: 0.4, mouth: 'flat', lookY: 0.1 }); beck.set({ hunch: 0.3 }); blow(tv, 1, V(1, -0.05, 0.4)); },
    () => camFace(beck, 0.8, 0.25, 0.02, 28, 2.4, 0, { shake: 0.004 }), { zm: { preset: 'crashFace', dolly: 0 } });
  // "Snow.": his boots in the blowing snow
  shot(30.62, 31.36, 'col', 'storm', (tv, u) => { camp(tv, 1); stagger(beck, V(7, 0, 4), V(4, 0, 2), 0.1 + 0.3 * u, tv); blow(tv, 1, V(1, -0.05, 0.4)); },
    () => { const f = beck.point('footR'); return camAt(f.clone().add(V(0.9, 0.3, 1.1)), f.clone().add(V(0, 0.3, 0)), 22, 3, f, { shake: 0.003 }); }, { zm: { preset: 'drift', push: -0.08 } });
  // "Darkness.": wide in the night, the small figure, almost gone
  shot(31.36, 32.58, 'col', 'night', (tv, u) => { camp(tv, 1); stagger(beck, V(7, 0, 4), V(2, 0, 1.5), 0.3 + 0.2 * u, tv); blow(tv, 1, V(1, -0.05, 0.4)); },
    () => camAt(K.m.clone().add(V(-4.5, 2.0, 6.5)), K.m.clone().add(V(0, 0.8, 0)), 22, 6, K.m, { shake: 0.003 }), { zm: { preset: 'pullReveal', dolly: -0.15 } });
  // "He tries to get down, but he can't see a thing.": following him through the blizzard, the arm out
  shot(32.58, 36.06, 'col', 'storm', (tv, u) => { camp(tv, 1); stagger(beck, V(8, 0, 5), V(1.4, 0, 0.7), 0.25 + 0.65 * u, tv, { eyeOpen: 0.4 }); blow(tv, 1, V(1, -0.05, 0.4)); },
    () => { const f = fwdOf(beck), r = rightOf(beck); return camAt(K.c.clone().addScaledVector(f, 1.6).addScaledVector(r, 1.1).add(V(0, 0.25, 0)), K.c.clone().add(V(0, 0.2, 0)), 22, 3.2, K.c, { shake: 0.003 }); }, { zm: { preset: 'slideFaces', slide: 0.25, dolly: 0 } });
  // "He falls in the snow...": down to his knees, then forward onto his hands
  shot(36.06, 37.6, 'col', 'storm', (tv, u) => {
    camp(tv, 1); ctx.GROUND = gSC; const k = ease(clamp01(u * 2.2)), k2 = ease(clamp01((u - 0.3) / 0.55));
    const P = V(1.2, 0, 0.6); place(beck, P.x, -0.25 * k, P.z, 2.2); beck.set({ blink: 0, ...TENSE, worry: 0.9, eyeOpen: 0.3, sit: 0.55 * k, knee: 1.05 * k, hunch: 0.3 * k + 0.4 * k2 });
    beck.root.rotation.set(0.7 * k2, 2.2, 0); beck.root.updateMatrixWorld(true);
    const f = fwdOf(beck), c = beck.point('chest'); beck.set({ handR: 'open', handL: 'open' });
    for (const [sd, sg] of [['R', 1], ['L', -1]]) { const h = c.clone().addScaledVector(f, 0.25 + 0.2 * k2).addScaledVector(rightOf(beck), sg * 0.22); h.y = lerp(c.y - 0.3, gSC(h.x, h.z) + 0.05, k2); beck.reach(sd, h, { fixed: true, quiet: true }); }
    K.c = beck.point('chest'); blow(tv, 1, V(1, -0.05, 0.4));
  }, () => { const f = V(Math.sin(2.2), 0, Math.cos(2.2)), r = V(-Math.cos(2.2), 0, Math.sin(2.2)), P = V(1.2, 0, 0.6); return camAt(P.clone().addScaledVector(f, 2.4).addScaledVector(r, 1.0).add(V(0, 0.8, 0)), P.clone().add(V(0, 0.45, 0)), 22, 4, P.clone().add(V(0, 0.5, 0)), { shake: 0.003 }); }, { zm: { preset: 'followFall', dolly: 0.1 } });
  // "and his hands start to freeze.": lying in the snow, close on the mitts, frost growing over them
  shot(37.6, 39.78, 'col', 'night', (tv, u) => { camp(tv, 1); lie(beck, LIE.pos, LIE.yaw, tv, { eyeOpen: 0.15, worry: 0.6 }); BM.set(ease(u)); blow(tv, 0.8, V(1, -0.05, 0.4)); K.h = beck.point('handR'); },
    () => camAt(K.h.clone().add(V(0.5, 0.55, 0.35)), K.h.clone().add(V(0, 0.02, 0)), 28, 2.4, K.h), { zm: { preset: 'craneUp', crane: 0.15 } });

  // ===== "In the morning, climbers find him.": two climbers come across the col to him
  const finders = (tv, u, stage) => {
    if (stage === 0) { const A = V(-14, 0, -3), B = V(-2.2, 0, -0.6); ctx.GROUND = gSC; ctx.walkTo(c1, A, B, u, 8, { ...TENSE, worry: 0.5, lookY: -0.3 }); ctx.walkTo(c2, A.clone().add(V(-0.8, 0, -1.4)), B.clone().add(V(-0.8, 0, -1.4)), u, 8, { ...TENSE, worry: 0.5, lookY: -0.3 }); }
    else {
      ctx.GROUND = gSC; const k = clamp01((u - 0.55) / 0.45);
      if (k <= 0) { kneel(c1, -1.15, 0.1, 1.2, tv, 3, { ...TENSE, worry: 0.9, brow: 0.5, lookY: -0.5 }); c1.set({ handR: 'open' }); c1.reach('R', beck.point('chest').add(V(0, 0.1, 0))); }
      else ctx.walkTo(c1, V(-1.5, 0, 0.1), V(-6, 0, -1.6), k * 0.5, 8, { ...TENSE, worry: 1, brow: 0.6, mouth: 'flat', lookY: -0.2 });
      if (k <= 0) stand(c2, -2.2, -1.4, 0.9, tv, 4, { ...TENSE, worry: 0.9, brow: 0.6, mouth: 'flat', lookY: -0.4 });
      else ctx.walkTo(c2, V(-2.4, 0, -1.4), V(-7, 0, -3), k * 0.5, 8, { ...TENSE, worry: 1, brow: 0.6, mouth: 'flat', lookY: -0.2 });
    }
  };
  shot(39.78, 41.86, 'col', 'morning', (tv, u) => { camp(tv, 0.2); lie(beck, LIE.pos, LIE.yaw, tv, { eyeOpen: 0 }); BM.set(1); drift(1); finders(tv, u, 0); blow(tv, 0.2, V(1, 0, 0.2)); },
    () => camAt(V(4.2, 1.4, 3.4), V(-3, 0.8, -1), 22, 6, V(-1, 0.6, 0)), { zm: { preset: 'pullReveal', dolly: -0.12 } });
  // "They think he is too far gone to save.": one kneels by him, they look at each other, then turn away
  shot(41.86, 44.68, 'col', 'morning', (tv, u) => { camp(tv, 0.2); lie(beck, LIE.pos, LIE.yaw, tv, { eyeOpen: 0 }); BM.set(1); drift(1); finders(tv, u, 1); K.cf = face(c2); },
    () => { const b = beck.point('chest'); return camAt(b.clone().add(V(2.6, 1.0, 1.6)), lv(b, K.cf, 0.55), 22, 4, lv(b, K.cf, 0.5)); }, { zm: { preset: 'drift', push: -0.06 } });

  // ===== "Back home, his wife gets a phone call.": the living room in Dallas, she lifts the handset
  shot(44.68, 47.34, 'home', 'home', (tv, u) => atPhone(peach, tv, clamp01(u * 1.6), { mouth: 'open', mouthOpen: 0.15, lookX: 0.2 }),
    () => camAt(V(HM.PHONE.x + 2.3, 1.45, HM.PHONE.z + 1.9), V(HM.PHONE.x + 0.2, 1.15, HM.PHONE.z + 0.35), 24, 3.2, K.face), { zm: { preset: 'slideFaces', slide: 0.25, dolly: 0 } });
  // "Her husband is dead.": her face, the handset at her ear; her other hand comes up to her mouth
  shot(47.34, 49.26, 'home', 'home', (tv, u) => { atPhone(peach, tv, 1, { ...SHOCK, shock: 0.4, mouthOpen: 0.3, worry: 0.9, brow: 0.6, eyeOpen: 1.0 }); peach.set({ handR: 'open' }); peach.reach('R', lv(rel(peach, 0.25, 0.15, -0.3), face(peach).addScaledVector(fwdOf(peach), 0.16).add(V(0.0, -0.36, 0)), ease(u * 1.5))); /* hand to her chest, not her mouth: the open palm hid her face */ },
    () => camFace(peach, 0.95, 0.2, 0.02, 28, 2.4), { zm: { preset: 'pushFace', dolly: 0 } });

  // ===== "But on the mountain...": the col in the afternoon, him alone in the snow
  shot(49.26, 50.74, 'col', 'late', (tv) => { camp(tv, 0.3); lie(beck, LIE.pos, LIE.yaw, tv, { eyeOpen: 0 }); BM.set(1); drift(1); blow(tv, 0.3, V(1, 0, 0.2)); },
    () => camAt(V(3.2, 3.2, 2.4), V(0, 0.1, 0), 22, 6, K.c), { zm: { preset: 'craneDown', crane: -0.2, dolly: 0 } });
  // "Beck opens his eyes.": close, the eyes open
  shot(50.74, 52.62, 'col', 'late', (tv, u) => { camp(tv, 0.3); lie(beck, LIE.pos, LIE.yaw, tv, { eyeOpen: ease(clamp01((u - 0.15) * 2)), blink: 0, worry: 0.5, brow: 0.2, mouth: 'line', lookY: 0.2 }); BM.set(1); drift(1); },
    () => ({ pos: K.face.clone().addScaledVector(feetDir(), 0.55).add(V(0, 0.5, 0)), look: K.face.clone(), lens: 30, focus: K.face, fstop: 2.4 }), { zm: { preset: 'pushFace', dolly: 0 } });
  // "He sees his family in his mind.": the warm living room: Peach and the kids, smiling
  shot(52.62, 55.15, 'home', 'memory', (tv) => sofa(tv, false, { mouthOpen: 0.35 }),
    () => camAt(V(HM.SOFA.x + 0.1, 1.15, HM.SOFA.z + 2.6), V(HM.SOFA.x + 0.1, 0.95, HM.SOFA.z), 24, 3.2, V(HM.SOFA.x, 1, HM.SOFA.z + 0.2)), { zm: { preset: 'pullReveal', dolly: -0.08 } });
  // "And he gets up.": from one knee up onto his feet
  shot(55.15, 56.76, 'col', 'late', (tv, u) => {
    camp(tv, 0.3); ctx.GROUND = gSC; const k = ease(u); const P = V(0.6, 0, 0.3);
    place(beck, P.x, lerp(-0.25, 0, k), P.z, -1.6); beck.set({ blink: blinkAt(tv, 2), ...TENSE, worry: 0.6, brow: 0.3, sit: lerp(0.55, 0, k), knee: lerp(1.05, 0.1, k), hunch: lerp(0.5, 0.2, k), lookY: 0.1 });
    beck.set({ handR: 'open', handL: 'open' }); const kn = beck.point('chest').addScaledVector(fwdOf(beck), 0.25).add(V(0, -0.35, 0));
    if (u < 0.6) beck.reach('R', kn, { fixed: true, quiet: true }); else beck.reach('R', rel(beck, 0.45, 0.2, 0.05), { fixed: true, quiet: true });
    beck.reach('L', rel(beck, 0.15, -0.32, -0.3), { fixed: true, quiet: true }); K.c = beck.point('chest'); K.face = face(beck); BM.set(1); blow(tv, 0.3, V(1, 0, 0.2));
  }, () => camAt(V(0.6, 0, 0.3).add(V(-1.8, 0.6, 1.7)), lv(V(0.6, 0.8, 0.3), K.face, 0.6), 22, 3.2, K.face), { zm: { preset: 'craneUp', crane: 0.3 } });
  // "Alone, half blind,": wide, the small figure crossing the col toward the far tents
  shot(56.76, 58.55, 'col', 'late', (tv, u) => intoCamp(tv, 0.0 + 0.3 * u),
    () => camAt(K.m.clone().add(V(4.5, 2.2, 7)), lv(K.m.clone().add(V(0, 1, 0)), SC.CAMP, 0.35), 22, 8, K.m), { zm: { preset: 'pullReveal', dolly: -0.12 } });
  // "he walks into camp.": at the tents; a climber stands up, staring
  shot(58.55, 60.58, 'col', 'late', (tv, u) => {
    intoCamp(tv, 0.62 + 0.38 * u, { eyeOpen: 0.5 });
    ctx.GROUND = gSC; stand(c2, SC.TENT.x + 1.2, SC.TENT.z + 0.4, 1.0, tv, 4, { ...SHOCK, shock: 0.5, lookY: 0.1 });
    c2.set({ handR: 'open', handL: 'open' }); c2.reach('R', rel(c2, 0.35, 0.25, 0.05)); c2.reach('L', rel(c2, 0.3, -0.25, 0.05));
  }, () => { const m = lv(K.c, c2.point('chest'), 0.5); return camAt(m.clone().add(V(0.6, 0.5, 4.2)), m.clone().add(V(0, 0.1, 0)), 22, 4, m); }, { zm: { preset: 'slideFaces', slide: 0.25, dolly: 0 } });

  // ===== "Climbers help him down.": the glacier valley, one climber each side holding him up
  const helped = (tv, u, A, B) => {
    ctx.GROUND = gCW; ctx.walkTo(beck, A, B, u, 5, { ...TENSE, worry: 0.6, eyeOpen: 0.5 }); beck.set({ walkAmt: 0.5, hunch: 0.25 });
    const f = fwdOf(beck), r = rightOf(beck), P = beck.root.position;
    const side = (p, sg, sd) => { ctx.walkTo(p, A.clone().addScaledVector(r, sg * 0.62), B.clone().addScaledVector(r, sg * 0.62), u, 5, { ...TENSE, worry: 0.3, lookX: -sg * 0.4 }); p.set({ walkAmt: 0.6 }); p.set({ ['hand' + sd]: 'grip' }); p.reach(sd, beck.point('chest').addScaledVector(r, sg * 0.18).addScaledVector(f, -0.12).add(V(0, -0.05, 0)), { fixed: true, quiet: true }); };
    side(c3, 1, sg2(1)); side(c4, -1, sg2(-1));
    beck.set({ handR: 'open', handL: 'open' }); beck.reach('R', c3.point('chest').addScaledVector(r, -0.1).add(V(0, 0.18, -0.05)), { fixed: true, quiet: true }); beck.reach('L', c4.point('chest').addScaledVector(r, 0.1).add(V(0, 0.18, -0.05)), { fixed: true, quiet: true });
    K.c = beck.point('chest'); K.face = face(beck); BM.set(1); K.m = P.clone();
  };
  function sg2(sg) { return sg > 0 ? 'L' : 'R'; }
  shot(60.58, 62.28, 'cwm', 'cwm', (tv, u) => helped(tv, u * 0.4, V(-10, 0, -40), V(-6, 0, -26)),
    () => { const f = fwdOf(beck); return camAt(K.c.clone().addScaledVector(f, 3.0).add(V(0.8, 0.3, 0)), K.c.clone().add(V(0, 0.1, 0)), 22, 5, K.c); }, { zm: { preset: 'pullReveal', dolly: -0.12 } });
  // "His wife pushes for a helicopter.": at home, on the phone, standing, firm
  shot(62.28, 64.58, 'home', 'home', (tv) => { atPhone(peach, tv, 1, { ...TENSE, worry: 0.3, brow: 0.5, mouth: 'open', mouthOpen: 0.3 * Math.abs(Math.sin(tv * 7)), lookX: 0.3 }); peach.set({ handR: 'open' }); peach.reach('R', rel(peach, 0.35, 0.28, -0.05)); },
    () => camFace(peach, 1.5, -0.6, 0.05, 24, 3.2, -0.05), { zm: { preset: 'pullReveal', dolly: 0 } });

  // ===== "And a pilot flies higher than any rescue before...": the helicopter climbing up the valley between the walls
  shot(64.58, 66.1, 'cwm', 'cwm', (tv, u) => { heliAt(V(6, 60 + 12 * u, -160 + 50 * u), Math.PI, tv, 1, 0.1); K.hp = heli.position.clone(); },
    () => camAt(V(-10, 40, -78), K.hp.clone().add(V(0, 1, 0)), 34, 10, K.hp), { zm: { preset: 'craneUp', crane: 0.25 } });
  // the pilot in the bubble, intent
  shot(66.1, 67.34, 'cwm', 'cwm', (tv) => { heliAt(V(6, 70, -110), Math.PI, tv, 1, 0.08); pilot.set({ ...TENSE, worry: 0.2, brow: 0.4, lookY: -0.15 }); },
    () => { const f = fwdOf(pilot); return camAt(K.pf.clone().addScaledVector(f, 1.6).add(V(0.25, 0.05, 0)), K.pf.clone(), 26, 2.8, K.pf); }, { zm: { preset: 'pushFace', dolly: 0 } });
  // "and lifts him off the mountain.": on the snow, the climbers help him in at the open door; then it rises
  const HRY = -0.9;
  shot(67.34, 68.7, 'cwm', 'cwm', (tv, u) => {
    heliAt(V(0, CW.h(0, 0), 0), HRY, tv, 1);
    const d = heli.localToWorld(HE.DOOR.clone().add(V(-0.55, 0, 0))); ctx.GROUND = gCW; stand(beck, d.x, d.z, HRY + Math.PI / 2, tv, 2, { ...CALM, worry: 0.3 }); beck.set({ handR: 'grip', handL: 'open' });
    beck.reach('R', heli.localToWorld(V(-0.98, 1.1, -0.1)), { quiet: true });
    const r = rightOf(beck); stand(c3, d.x - r.x * 0.7 - fwdOf(beck).x * 0.5, d.z - r.z * 0.7 - fwdOf(beck).z * 0.5, HRY + Math.PI / 2 - 0.3, tv, 5, { ...JOY, mouthOpen: 0.2 });
    c3.set({ handR: 'open' }); c3.reach('R', beck.point('chest').addScaledVector(fwdOf(beck), -0.22).add(V(0, -0.05, 0)), { quiet: true });
    beck.reach('L', beck.point('chest').addScaledVector(r, -0.3).add(V(0, -0.2, 0.1)), { fixed: true, quiet: true });
    K.face = face(beck); K.c = beck.point('chest'); BM.set(1); blow(tv, 0.5, V(0.3, 0, 1));
  }, () => { const f = fwdOf(beck), r = rightOf(beck); return camAt(heli.localToWorld(V(-2.4, 1.45, 3.4)), K.c.clone().add(V(0, 0.05, 0)), 22, 4, K.face, { shake: 0.002 }); }, { zm: { preset: 'slideFaces', slide: 0.2, dolly: 0 } });
  shot(68.7, 69.82, 'cwm', 'cwm', (tv, u) => { const y = CW.h(0, 0) + 6 * ease(u); heliAt(V(0, y, 0), HRY, tv, 1, -0.05 * u); const s = heli.localToWorld(HE.REAR.clone()); ctx.GROUND = () => 0; ctx.seatAt(beck, s.x, s.z, HRY, s.y, tv, 2, { ...CALM }); BM.set(1); stand(c3, -5, 6, 2.4, tv, 5, { ...JOY, mouthOpen: 0.4, lookY: 0.4 }); stand(c4, -6.5, 4.6, 2.2, tv, 6, { ...JOY, mouthOpen: 0.4, lookY: 0.4 }); for (const p of [c3, c4]) { p.set({ handR: 'open' }); p.reach('R', face(p).add(V(0, 0.45, 0)).addScaledVector(rightOf(p), 0.25)); } K.hp = heli.position.clone(); blow(tv, 0.6, V(0.3, 0, 1)); },
    () => camAt(V(-12, 1.6, 12), K.hp.clone().add(V(0, 1.6, 0)), 22, 8, K.hp), { zm: { preset: 'pullReveal', dolly: -0.15 } });

  // ===== hospital. "The frost took his right hand.": the bandaged hands on the blanket
  shot(69.82, 72.02, 'hosp', 'hosp', (tv) => { monitor(tv); lieBed(beckH, tv, { eyeOpen: 0.7, lookY: -0.3 }); },
    () => camAt(K.hands.clone().add(V(-0.75, 0.6, 0.55)), K.hands.clone(), 26, 3, K.hands), { zm: { preset: 'craneDown', crane: -0.15, dolly: 0 } });
  // "But he is alive.": his face; Peach at the bedside, her hand on his arm
  shot(72.02, 73.62, 'hosp', 'hosp', (tv, u) => { monitor(tv); lieBed(beckH, tv, { eyeOpen: 1, lookX: -0.5, mouth: u > 0.3 ? 'open' : 'line', mouthOpen: 0.15, brow: -0.2 }); bedside(tv); },
    () => camAt(V(0.9, 1.55, 1.35), lv(K.face, face(peach), 0.45), 24, 3.2, K.face), { zm: { preset: 'pullReveal', dolly: 0 } });

  // ===== "And the twist?": home, on the sofa, a grin
  shot(73.62, 74.86, 'home', 'home', (tv) => sofa(tv, true, { ...JOY, mouthOpen: 0.35 }),
    () => camFace(beckM, 0.85, 0.12, 0.02, 28, 2.4), { zm: { preset: 'crashFace', dolly: 0 } });
  // "He says he would do it all again.": the family round him laughing
  shot(74.86, 77.2, 'home', 'home', (tv) => sofa(tv, true, { ...JOY, mouthOpen: 0.4 * Math.abs(Math.sin(tv * 5)) + 0.15 }),
    () => camAt(V(HM.SOFA.x + 1.2, 1.2, HM.SOFA.z + 2.5), V(HM.SOFA.x + 0.1, 0.95, HM.SOFA.z + 0.1), 24, 3.5, V(HM.SOFA.x, 1, HM.SOFA.z + 0.2)), { zm: { preset: 'slideFaces', slide: 0.3, push: -0.05, dolly: 0 } });
  // "In a heartbeat.": out to the mountain picture over the sofa
  shot(77.2, 78.86, 'home', 'home', (tv) => sofa(tv, true, { ...JOY, mouthOpen: 0.3, lookY: 0.2 }),
    () => camAt(V(HM.SOFA.x - 0.6, 1.3, HM.SOFA.z + 2.2), V(HM.SOFA.x + 0.1, 1.3, HM.SOFA.z - 0.3), 22, 5, V(HM.SOFA.x, 1.2, HM.SOFA.z)), { zm: { preset: 'pullReveal', dolly: 0 } });

  // ===== "Would you climb Everest?": sunrise on the ridge, he looks up at the summit
  shot(78.86, 80.54, 'ridge', 'dawn', (tv) => { RU.rise(0); onRidge(beck, -0.4, 3.2, Math.PI + 0.1, tv, { ...JOY, mouthOpen: 0.3, lookY: 0.35 }); },
    () => { const f = face(beck); return camAt(f.clone().add(V(0.9, -0.25, -1.4)), f.clone().add(V(0, 0.15, 0)), 24, 3, f); }, { zm: { preset: 'pushFace' } });
  // "Tell me below.": wide, him on the crest above the sea of clouds
  shot(80.54, 81.78, 'ridge', 'dawn', (tv) => { RU.rise(0); onRidge(beck, -0.4, 3.2, Math.PI + 0.1, tv, { ...JOY, mouthOpen: 0.35, lookY: 0.3 }); },
    () => camAt(V(9, 3, 12), V(-2, 4, -10), 20, 10, V(-0.4, 1, 3.2)), { zm: { preset: 'drift', push: -0.08 } });
  // "Because this is the true story of...": back into the storm on the col, blending into the hook framing (loop)
  const ENDK0 = 81.78;
  shot(81.78, DURATION - O + 0.01, 'col', 'storm', (tv) => hookCast(tv),
    (tv) => { const h = hookCam(), w = ease(clamp01((tv - ENDK0 - O) / 1.8)); const a = { pos: K.face.clone().add(V(3.2, 2.6, 2.4)), look: K.face.clone().add(V(0, 0.2, 0)) }; return { pos: lv(a.pos, h.pos, w), look: lv(a.look, h.look, w), lens: lerp(22, 24, w), focus: K.face, fstop: 2.8, shake: 0.002 }; }, { zm: 'still' });

  const CARDS = [[12.0, 14.1, 'MAY 1996'], [26.8, 28.3, 'THE STORM'], [73.65, 74.8, 'THE TWIST']];
  const LOWER = [{ s: 5.7, e: 9.0, text: 'BECK WEATHERS', sub: 'DOCTOR FROM DALLAS, TEXAS' }, { s: 44.9, e: 47.2, text: 'PEACH', sub: 'HIS WIFE, DALLAS' }];

  return ctx.finish({
    SETS, PROPS, LIGHTS, CARDS, LOWER,
    reset: () => {
      K.snow = null; BM.set(0); CU.drift.visible = false; RU.rise(0); CU.flap(0, 0);
      PU.rest && PU.rest(); HU.blanket.position.set(0, 0.74, 0.32); HU.blanket.scale.set(1, 1, 1); HU.foot.visible = false;
    },
    after: (sh, tv, u, t) => { const s = K.snow; if (s) snow.userData.update(t, ctx.camera, s[1], s[2]); else snow.userData.update(t, ctx.camera, 0); },
  });
}
