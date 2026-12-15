// Day 24 (~75 s): "Both of his parachutes failed... and a bush saved his life." Michael Holmes, a skydiving cameraman with
// thousands of jumps. December 2006, Lake Taupo, New Zealand: he jumps to film a group of skydivers; at about 4,000 ft his
// main parachute opens wrong, the lines tangle, he spins; he cannot cut it free; his reserve does not work either; his
// helmet camera keeps filming; he waves and says "Bye"; he crashes into a big blackberry bush next to a car park at Five
// Mile Bay; a punctured lung, a broken ankle, alive; the video goes around the world; the twist: he went back to skydiving.
// Owner rules: no gore (no wounds: the landing is a figure dropping into the bush and a burst of leaves; the injuries are a
// cast and a hospital bed), the survivor is the hero, stylised likeness, no logos, no flags, no faces in the sky, no big
// centre counters, dense sets, hands touch.
// Frame: luck_base.js. Sets: sets_ep24.js (+ Day 20's plane, pack, canopy, drop zone and hospital, read-only).
// Shot times are VOICE times; scene time = voice + O.
import * as THREE from 'three';
import { luckInit, V, ease, lerp, lv, clamp01, TENSE, CALM, JOY, SHOCK } from './luck_base.js';
import { SKY, makeJumpPlane, PL, makeContainer, makeCanopy, makeDZ, makeHosp20, drawMonitor } from './sets_ep20.js';
import { makeLakeSky24, makeBay24, BU, bushH, makeHelmetCam } from './sets_ep24.js';
import { tmesh, G, rbox } from './toon.js';
import { put } from './sets_ep3.js';
import { part } from './layer.js';

export const DURATION = 75.6;
const SKY_DAY = ['#eaf2f6', '#a0cce8', '#3f80bc'];
const L = (o) => ({ tint: [1, 1, 1], ...o });
const DAY = L({ key: [0.5, 0.8, 0.3], keyC: [1, 0.97, 0.9], shade: [0.58, 0.64, 0.78], rim: [1, 0.94, 0.84], fog: '#d4e0ea', dens: 0.006, sky: SKY_DAY, sun: [0.5, 0.5, -0.7] });
const LIGHTS = {
  sky: L({ ...DAY, fog: '#c8d8e6', dens: 0.0015 }),
  skyLow: L({ ...DAY, fog: '#d0dce6', dens: 0.0026 }),
  sky2: L({ ...DAY, keyC: [1, 0.93, 0.8], rim: [1, 0.86, 0.66], fog: '#e0d8d0', dens: 0.0015, sky: ['#f6e8d6', '#b0d4ec', '#4a8ac4'], sun: [-0.5, 0.4, -0.7] }),
  bay: L({ ...DAY, fog: '#d6e2ea', dens: 0.0045 }),
  dz: L({ ...DAY, fog: '#dce4e6', dens: 0.006 }),
  hosp: L({ key: [0.6, 0.8, -0.4], keyC: [1, 0.98, 0.92], shade: [0.62, 0.68, 0.72], rim: [1, 0.96, 0.88], fog: '#e2ecea', dens: 0.01, sky: ['#f2f4ee', '#b8d8ea', '#5a96cc'], sun: [0.6, 0.5, -0.7] }),
};

export async function init(canvasEl, words) {
  const ctx = await luckInit(canvasEl, words, { DURATION });
  const { K, O, place, face, fwdOf, rightOf, front, rel, stand, kneel, blinkAt } = ctx;
  const shot = ctx.shot;

  // ---------- sets ----------
  const sky = makeLakeSky24(), bay = makeBay24(), dz = makeDZ(), hosp = makeHosp20();
  const SETS = { sky, bay, dz, hosp };
  Object.values(SETS).forEach((g) => ctx.scene.add(g));
  const SU = sky.userData, BY = bay.userData, DU = dz.userData, HU = hosp.userData;
  const plane = makeJumpPlane({ ol: 1.1 }); sky.add(plane);

  // ---------- props: his main (tangled), his reserve, the 'back again' canopy, a leaf burst, the cast, the camera screen ----------
  const main = makeCanopy(['#d8452f', '#2a2a34', '#e8b830'], 24); ctx.scene.add(main);
  const res = makeCanopy(['#f2ece0', '#8a929a'], 25); res.scale.setScalar(0.85); ctx.scene.add(res);
  const happy = makeCanopy(['#e8b830', '#d8452f', '#2a2a34', '#f2ece0'], 26); ctx.scene.add(happy);
  const leaves = new THREE.Group(); ctx.scene.add(leaves);
  for (let i = 0; i < 26; i++) { const m = tmesh(G.sphere(0.07 + (i % 4) * 0.025, 8, 6), ['#2f5a34', '#3a6a3a', '#466e3a', '#264c2c'][i % 4], { outline: 0.3 }); const a = i * 2.4; m.userData.d = V(Math.cos(a) * (0.6 + (i % 5) * 0.25), 0.6 + (i % 6) * 0.35, Math.sin(a) * (0.5 + (i % 3) * 0.3)); leaves.add(m); }
  const cast = tmesh(rbox(0.16, 0.16, 0.34, 0.06), '#f4f2ee', { outline: 0.6 }); ctx.scene.add(cast);
  const camScr = new THREE.Group(); ctx.scene.add(camScr);
  put(camScr, tmesh(rbox(0.16, 0.1, 0.04, 0.012), '#2a2a2e', { outline: 0.5 }), 0, 0, 0);
  const scr = part(-0.06, -0.038, 0.06, 0.038, 1600, (c) => {
    // the frame from his helmet camera: sky, the lake, a small tangled canopy shape (drawn, no text)
    c.fillStyle = '#a8d0ea'; c.fillRect(-0.06, -0.038, 0.12, 0.076); c.fillStyle = '#3f7fa8'; c.fillRect(-0.06, -0.038, 0.12, 0.03);
    c.fillStyle = '#8aa656'; c.fillRect(-0.06, -0.008, 0.12, 0.006);
    c.fillStyle = '#d8452f'; c.beginPath(); c.ellipse(0.01, 0.02, 0.022, 0.008, 0.4, 0, 6.28); c.fill();
    c.strokeStyle = '#2a2a34'; c.lineWidth = 0.0015; c.beginPath(); c.moveTo(0.01, 0.014); c.lineTo(-0.002, -0.004); c.moveTo(0.02, 0.016); c.lineTo(0.004, -0.004); c.stroke();
  }, { fog: 0 });
  scr.position.set(0, 0, 0.021); camScr.add(scr);
  const PROPS = [main, res, happy, leaves, cast, camScr];

  // ---------- people (stylised: a young man, short brown hair; jumpsuit, harness, soft helmet with a camera on top) ----------
  const mk = { hair: '#4a3020', skin: '#f0c8a8', skinD: '#d8a888', age: 0.15, glasses: false, moustache: false, jacket: null };
  const mike = ctx.person('mike', 'mate', { ...mk, shirt: '#2a2a34', trousers: '#2a2a34', harness: '#e8b830', shoes: '#2a2a2e' });     // 2006 jumpsuit
  const mike2 = ctx.person('mike2', 'mate', { ...mk, shirt: '#d8452f', trousers: '#2a2a34', harness: '#2a2a34', shoes: '#2a2a2e' });  // back again
  const mikeH = ctx.person('mikeH', 'mate', { ...mk, shirt: '#a8c8d0', trousers: '#a8c8d0', shoes: '#e8e4da', boots: false });       // hospital gown
  const helmet = (p, c, withCam = true) => {
    const h = new THREE.Group(); p.head.add(h);
    put(h, tmesh(G.sphere(0.182, 30, 18), c, { outline: 1 }), 0, 0.1, -0.06, 0, 0, 0, 1.02, 0.8, 1.0);
    for (const s of [-1, 1]) put(h, tmesh(G.sphere(0.07, 16, 12), c, { outline: 0.7 }), s * 0.155, -0.03, 0, 0, 0, 0, 0.5, 1, 0.95);
    put(h, tmesh(G.torus(0.09, 0.012, Math.PI), '#1a1a1e', { outline: 0.3 }), 0, 0.16, 0.05, -0.3, 0, 0, 1.3, 0.6, 1);
    for (const s of [-1, 1]) put(h, tmesh(G.cyl(0.032, 0.032, 0.016, 16), '#9ac8d8', { outline: 0.4 }), s * 0.05, 0.19, 0.11, Math.PI / 2 - 0.9, 0, 0);
    let cam = null; if (withCam) { cam = makeHelmetCam(); cam.position.set(0, 0.25, -0.02); h.add(cam); }
    return cam;
  };
  const hcam = helmet(mike, '#1e1e24'); helmet(mike2, '#e8b830');
  const packs = {};
  const pack = (p, c, key) => { const k = makeContainer(c); p.root.add(k); place(p, 0, 0, 0, 0); p.set({}); const cp = p.root.worldToLocal(p.point('chest')); k.position.set(0, cp.y - 0.12, cp.z - 0.32); p.root.visible = false; packs[key] = k; return k; };
  const packM = pack(mike, '#2a2a34', 'mike'); pack(mike2, '#3a3a46', 'mike2');
  // a tandem pair to film: the instructor (pack) and the passenger strapped in front of him; one more jumper
  const tin = ctx.person('tin', 'mate', { shirt: '#3a6aa8', trousers: '#3a6aa8', harness: '#2a2a34', hair: '#2a1a14', age: 0.35, jacket: null });
  const tpa = ctx.person('tpa', 'mumB', { shirt: '#e8743b', trousers: '#2a3a5a', harness: '#2a2a34', hair: '#8a6a40', female: true, skirt: false, bun: true, glasses: false, jacket: null, skin: '#e8b898', skinD: '#c89878' });
  helmet(tin, '#e8e4da', false); pack(tin, '#2a4a6a', 'tin');
  const doc = ctx.person('doc', 'doctor', {});
  const nurse = ctx.person('nurse', 'mumB', { shirt: '#7ab0b8', trousers: '#7ab0b8', jacket: null, hair: '#2a1a14', skin: '#7a4a30', skinD: '#603a26', female: true, skirt: false, bun: true, age: 0.2 });
  const pal = ctx.person('pal', 'mate', { shirt: '#3a8a6a', trousers: '#3a8a6a', jacket: null, harness: '#2a2a34', hair: '#8a5a30', age: 0.3 });
  pack(pal, '#5a3a6a', 'pal');

  // ---------- helpers ----------
  const C0 = V(0, 0, 0);
  const dirs = (yaw) => [V(Math.sin(yaw), 0, Math.cos(yaw)), V(-Math.cos(yaw), 0, Math.sin(yaw))];
  const monitor = (tv) => { const k = `${Math.floor(tv * 12)}`; if (HU.screen.userData.k !== k) { HU.screen.userData.k = k; HU.screen.userData.redraw((c) => drawMonitor(c, tv * 0.9, 0)); } };
  // freefall: belly to earth, head along yaw, arms out (the arch); chest at pos. arms: 'spread' | 'pull' (hand to the pack)
  const arch = (p, pos, yaw, tv, s = {}, tilt = 0, arms = 'spread', pk = packM) => {
    place(p, 0, 0, 0, 0); p.set({ blink: blinkAt(tv, 2), ...TENSE, knee: 0.75, ...s });
    p.root.rotation.set(Math.PI / 2 - 0.22 + tilt, yaw, 0); p.root.updateMatrixWorld(true);
    p.root.position.add(pos.clone().sub(p.point('chest'))); p.root.updateMatrixWorld(true);
    const [f, r] = dirs(yaw);
    p.set({ handR: 'open', handL: 'open' });
    if (arms === 'pull') { p.set({ handR: 'grip' }); pk.updateMatrixWorld(true); p.reach('R', pk.localToWorld(V(-0.1, -0.24, -0.1)), { fixed: true, quiet: true }); }
    else p.reach('R', pos.clone().addScaledVector(r, 0.55).addScaledVector(f, 0.22).add(V(0, 0.2, 0)), { fixed: true, quiet: true });
    p.reach('L', pos.clone().addScaledVector(r, -0.55).addScaledVector(f, 0.22).add(V(0, 0.2, 0)), { fixed: true, quiet: true });
    if (p === mike) { K.c = pos.clone(); K.f = f; K.r = r; K.face = face(p); }
  };
  // the tandem pair: passenger in front of and below the instructor, same heading
  const tandem = (pos, yaw, tv, s = {}) => { const [f] = dirs(yaw); arch(tin, pos, yaw, tv, { ...JOY, mouthOpen: 0.25, ...s }, 0, 'spread', packs.tin); arch(tpa, pos.clone().addScaledVector(f, 0.28).add(V(0, -0.3, 0)), yaw, tv, { ...JOY, mouthOpen: 0.6, shock: 0.2 }, 0.05); K.tc = pos.clone(); K.tf = face(tpa); };
  // hanging under a canopy: upright, hands on the risers; open 0..1, crumple 0..1. hands: 'risers' | 'cut' | 'reserve' | 'wave'
  const hang = (p, pos, yaw, tv, can, open = 1, crumple = 0, s = {}, tilt = 0, hands = 'risers', k = 0) => {
    place(p, 0, 0, 0, yaw); p.set({ blink: blinkAt(tv, 2), knee: 0.2, ...s }); p.root.rotation.set(tilt, yaw, 0); p.root.updateMatrixWorld(true);
    p.root.position.add(pos.clone().sub(p.point('chest'))); p.root.updateMatrixWorld(true);
    const [f, r] = dirs(yaw);
    can.visible = true; can.position.copy(p.point('chest')).add(V(0, 0.16, 0)).addScaledVector(f, -0.08); can.rotation.set(tilt * 0.4, yaw, 0); can.userData.set(open, crumple, tv); can.updateMatrixWorld(true);
    const ch = p.point('chest');
    p.set({ handR: 'grip', handL: 'grip' });
    const rR = can.localToWorld(V(-0.2, 0.47, 0)), rL = can.localToWorld(V(0.2, 0.47, 0));
    if (hands === 'cut') { p.reach('R', ch.clone().addScaledVector(r, 0.09).addScaledVector(f, 0.13 + 0.12 * k).add(V(0, -0.05, 0)), { fixed: true, quiet: true }); p.reach('L', rL, { fixed: true, quiet: true }); }
    else if (hands === 'reserve') { p.reach('L', ch.clone().addScaledVector(r, -0.09).addScaledVector(f, 0.13 + 0.15 * k).add(V(0, -0.02, 0)), { fixed: true, quiet: true }); p.reach('R', rR, { fixed: true, quiet: true }); }
    else if (hands === 'wave') { p.set({ handR: 'open' }); p.reach('R', face(p).addScaledVector(f, 0.3).addScaledVector(r, 0.42 + 0.14 * Math.sin(tv * 9)).add(V(0, 0.22, 0)), { fixed: true, quiet: true }); p.reach('L', rL, { fixed: true, quiet: true }); }
    else if (hands === 'lift') { p.set({ handR: 'open' }); p.reach('R', lv(rR, face(p).addScaledVector(f, 0.42).addScaledVector(r, 0.2).add(V(0, 0.12, 0)), k), { fixed: true, quiet: true }); p.reach('L', rL, { fixed: true, quiet: true }); }
    else { p.reach('R', rR, { fixed: true, quiet: true }); p.reach('L', rL, { fixed: true, quiet: true }); }
    if (p === mike) { K.c = pos.clone(); K.f = f; K.r = r; K.face = face(p); }
  };
  // the reserve, out but tangled into the main: hung off to one side and twisted
  const tangle = (tv, open = 1) => { res.visible = true; res.position.copy(main.position).add(V(0.5 * Math.sin(tv * 3), 0.3, 0.4 * Math.cos(tv * 3))); res.rotation.set(0.6 + 0.2 * Math.sin(tv * 5), main.rotation.y + 1.2, 0.5); res.userData.set(open, 0.85, tv * 1.3); };
  // the spin: tangled main, yaw turning faster and faster
  const spin = (tv, rate, s = {}, hands = 'risers', k = 0, reserve = false) => { hang(mike, C0, tv * rate, tv, main, 0.85, 0.55, { ...SHOCK, shock: 0.4, ...s }, 0.25 * Math.sin(tv * 3), hands, k); if (reserve) tangle(tv); };
  const flyPlane = (pos, tv, pitch = 0.04) => { plane.visible = true; plane.position.copy(pos); plane.rotation.set(-pitch + 0.01 * Math.sin(tv), 0, 0.02 * Math.sin(tv * 0.7)); plane.userData.spin(tv); plane.updateMatrixWorld(true); };
  const inDoor = (p, tv, s = {}) => {
    flyPlane(C0, tv, 0); plane.rotation.set(0, 0, 0); plane.updateMatrixWorld(true);
    kneel(p, 0.34, -0.08, Math.PI / 2, tv, 2, { ...JOY, lookY: -0.2, ...s }, 0);
    p.set({ handR: 'grip', handL: 'grip' });
    p.reach('R', V(PL.DOOR_X - 0.02, 0.62, PL.DOOR_Z1 - 0.035)); p.reach('L', V(PL.DOOR_X - 0.02, 0.62, PL.DOOR_Z0 + 0.035));
    if (p === mike || p === mike2) { K.face = face(p); K.c = p.point('chest'); }
  };
  // lying in the hospital bed, the cast on his right ankle out from under the blanket
  const lieBed = (p, tv, s = {}) => {
    place(p, 0, 0, 0.88, 0); p.set({ blink: blinkAt(tv, 2), ...CALM, armR: 0, armL: 0, ...s }); p.root.rotation.set(-Math.PI / 2 + 0.06, 0, 0); p.root.position.y = 0.76; p.root.updateMatrixWorld(true);
    HU.blanket.position.set(0, 0.88, 0.2); HU.blanket.scale.set(1.02, 2.2, 0.85);
    cast.visible = true; cast.position.copy(p.point('footR')).add(V(0, 0.02, -0.08)); cast.rotation.set(0.1, 0, 0);
    K.face = face(p);
  };
  const camAt = (pos, look, lens = 26, fstop = 4, focus = null) => ({ pos, look, lens, focus: focus || look, fstop });
  const camFace = (p, d, side = 0, up = 0, lens = 26, fstop = 2.8, lookUp = 0) => { const f = face(p); return { pos: front(p, d, side, up), look: f.clone().add(V(0, lookUp, 0)), lens, focus: f, fstop }; };

  // ===== HOOK "Both of his parachutes failed...": spinning under the tangled canopies, the lake shore below
  const hookCast = (tv) => { SU.alt(SKY.LOW); SU.rush(tv, 8, false); spin(tv, 2.2, { mouth: 'o', mouthOpen: 0.45, lookY: -0.3 }, 'risers', 0, true); };
  const hookCam = () => ({ pos: K.face.clone().addScaledVector(K.f, 1.0).addScaledVector(K.r, 0.3).add(V(0, -0.35, 0)), look: K.face.clone().add(V(0, 0.3, 0)), lens: 22, focus: K.face, fstop: 3.2 });
  shot(-1, 2.3, 'sky', 'skyLow', (tv) => hookCast(tv), () => hookCam(), { zm: { preset: 'pushFace', dolly: 0 } });
  // "...and a bush saved his life.": the blackberry bush by the lake, out from the berries to the car park
  shot(2.3, 4.25, 'bay', 'bay', () => {}, () => camAt(V(1.4, 2.4, 3.2), V(0, 1.5, 0), 24, 5, V(0, 1.6, 0)), { zm: { preset: 'pullReveal', dolly: -0.15 } });

  // ===== "Michael Holmes.": the drop zone, he does up his helmet strap, the camera on top
  shot(4.25, 6.3, 'dz', 'dz', (tv) => {
    DU.wind(tv); stand(mike, 0, 0, 0.3, tv, 2, { ...JOY, mouthOpen: 0.15, lookY: -0.05 });
    const c = rel(mike, 0.1, 0, 0.05), [, r] = dirs(0.3), u2 = clamp01((tv - 4.6) / 1.2);
    mike.set({ handR: 'grip', handL: 'grip' }); mike.reach('R', c.clone().addScaledVector(r, 0.03 + 0.03 * ease(u2)).add(V(0, -0.02, 0))); mike.reach('L', c.clone().addScaledVector(r, -0.05).add(V(0, -0.02, 0)));
    stand(pal, 1.6, -1.6, -0.5, tv, 5, { ...CALM });
  }, () => camFace(mike, 1.4, 0.3, -0.1, 26, 2.8, -0.05), { zm: { preset: 'pushFace', dolly: 0 } });
  // "A skydiving cameraman in New Zealand,": he checks the little camera on his helmet, the hangar behind
  shot(6.3, 8.6, 'dz', 'dz', (tv, u) => {
    DU.wind(tv); stand(mike, 0.4, 0.4, -0.4, tv, 2, { ...CALM, lookY: -0.1 });
    mike.set({ handR: 'grip' }); hcam.updateMatrixWorld(true); mike.reach('R', hcam.localToWorld(V(0.04, 0, 0)));
    stand(pal, -1.6, -1.0, 0.6, tv, 5, { ...JOY, mouthOpen: 0.2 });
  }, () => { const f = face(mike); return camAt(f.clone().add(V(-0.9, 0.05, 1.5)), f.clone().add(V(0.1, -0.1, 0)), 24, 3, f); }, { zm: { preset: 'slideFaces', slide: 0.3, push: -0.05, dolly: 0 } });
  // "with thousands of jumps behind him.": wide, the jumpers walk out to the plane
  shot(8.6, 11.64, 'dz', 'dz', (tv, u) => {
    DU.wind(tv); const A = V(-1, 0, 2), B = V(4.5, 0, -3.5);
    ctx.walkTo(mike, A, B, u * 0.6, 9, { ...JOY }); ctx.walkTo(pal, A.clone().add(V(-1, 0, 0.8)), B.clone().add(V(-1, 0, 0.8)), u * 0.6, 9, { ...JOY });
    K.m = mike.root.position.clone();
  }, () => camAt(V(-5, 1.8, 10), V(3, 2.4, -4), 22, 8, V(1.5, 1, -1)), { zm: { preset: 'craneUp', crane: 0.3 } });

  // ===== "December, two thousand six. Lake Taupo.": the little plane high over the big lake
  shot(11.64, 14.74, 'sky', 'sky', (tv) => { SU.alt(SKY.HIGH); SU.rush(tv, 0, false); flyPlane(C0, tv, 0.06); },
    () => camAt(V(10, 2.5, 8), V(0, -0.5, -2), 24, 8, C0), { zm: { preset: 'pullReveal', dolly: -0.15 } });

  // ===== "He jumps out of a plane, high above the lake, to film a group of skydivers.": the tandem goes, he follows
  shot(14.74, 17.0, 'sky', 'sky', (tv, u) => {
    SU.alt(SKY.HIGH); SU.rush(tv, 0, false);
    if (u < 0.5) inDoor(mike, tv, { mouthOpen: 0.3, lookX: 0.4 });
    else { flyPlane(C0, tv, 0); plane.rotation.set(0, 0, 0); const k = (u - 0.5) / 0.5; arch(mike, V(1.3 + 1.6 * k, 0.2 - 1.8 * k * k, -0.2 - 2.6 * k), Math.PI / 2 - 0.6 * k, tv, { ...JOY, mouthOpen: 0.4 }, 0.4 * (1 - k)); }
    const k2 = clamp01(u * 1.3); tandem(V(1.8 + 2.4 * k2, -0.4 - 3 * k2 * k2, -0.6 - 3.2 * k2), Math.PI / 2 - 0.5 * k2, tv);
  }, () => { const t = lv(V(0.9, 0.6, -0.2), K.c, 0.6); return camAt(V(3.6, 0.9, 2.4), t, 22, 4, t); }, { zm: { preset: 'slideFaces', slide: 0.25, dolly: 0 } });
  // "...to film a group of skydivers.": over his shoulder, the camera on his helmet, the tandem pair laughing below
  shot(17.0, 19.82, 'sky', 'sky', (tv) => { SU.alt(SKY.HIGH - 20); SU.rush(tv, 30); arch(mike, C0, 0.2, tv, { ...JOY, mouthOpen: 0.25, lookY: 0.5 }); const [f, r] = dirs(0.2); tandem(C0.clone().addScaledVector(f, 2.6).addScaledVector(r, 0.4).add(V(0, -0.9, 0)), 0.2 + Math.PI, tv); },
    () => ({ pos: K.c.clone().addScaledVector(K.f, -1.3).add(V(0.35, 1.15, 0)), look: K.tc.clone().add(V(0, 0.1, 0)), lens: 22, focus: K.tc, fstop: 5 }), { zm: { preset: 'drift', push: -0.08 } });
  // "Free fall.": round him, wind in the suit, a grin
  shot(19.82, 20.94, 'sky', 'sky', (tv) => { SU.alt(SKY.HIGH - 40); SU.rush(tv, 40); arch(mike, C0, 0.3, tv, { ...JOY, mouthOpen: 0.4, lookY: 0.35 }); },
    () => camFace(mike, 0.95, 0.2, -0.3, 24, 3), { zm: { preset: 'orbitHero', orbit: 16, dolly: 0 } });
  // "The water shining far below.": up and away, him small over the lake
  shot(20.94, 23.28, 'sky', 'sky', (tv) => { SU.alt(SKY.HIGH - 60); SU.rush(tv, 30); arch(mike, C0, 0.3, tv, { ...CALM, lookY: 0.3 }); },
    () => ({ pos: V(0.8, 3.0, 2.2), look: V(0, -2, -3), lens: 20, focus: C0, fstop: 7 }), { zm: { preset: 'craneUp', crane: 0.35 } });

  // ===== "At four thousand feet, he pulls his main parachute.": his hand goes back to the handle
  shot(23.28, 26.84, 'sky', 'sky', (tv, u) => { SU.alt(SKY.MID); SU.rush(tv, 40); arch(mike, C0, 0.3, tv, { ...TENSE, worry: 0.2, lookY: 0.25 }, 0, u > 0.3 ? 'pull' : 'spread'); },
    () => ({ pos: K.c.clone().addScaledVector(K.r, 1.3).addScaledVector(K.f, -0.4).add(V(0, 0.75, 0)), look: K.c.clone().addScaledVector(K.f, -0.25).add(V(0, 0.15, 0)), lens: 26, focus: K.c, fstop: 3 }), { zm: { preset: 'pushFace', dolly: 0 } });
  // "But it opens wrong.": from below: the canopy comes out half collapsed
  shot(26.84, 28.4, 'sky', 'sky', (tv, u) => { SU.alt(SKY.MID - 10); hang(mike, C0, 0.4, tv, main, ease(clamp01(u * 1.8)) * 0.85, 0.55 * ease(u), { ...SHOCK, shock: 0.3, lookY: -0.5 }, 0.3 * (1 - u)); },
    () => camAt(V(1.6, -2.6, 2.6), V(0, 2.6, 0), 20, 6, V(0, 2, 0)), { zm: { preset: 'craneUp', crane: 0.2 } });
  // "The lines tangle...": close on the twisted lines over his head
  shot(28.4, 29.8, 'sky', 'sky', (tv) => { SU.alt(SKY.MID - 14); hang(mike, C0, 0.4 + 0.6 * (tv - 28.7), tv, main, 0.85, 0.6, { ...SHOCK, shock: 0.4, lookY: -0.7 }, 0.15 * Math.sin(tv * 4)); },
    () => ({ pos: K.face.clone().addScaledVector(K.f, 0.9).add(V(0.3, 0.2, 0)), look: K.face.clone().add(V(0, 1.3, 0)), lens: 20, focus: K.face.clone().add(V(0, 1, 0)), fstop: 4 }), { zm: { preset: 'drift', push: -0.05 } });
  // "...and he starts to spin.": from above, round and round over the shore
  shot(29.8, 31.7, 'sky', 'sky', (tv, u) => { SU.alt(SKY.MID - 20); const d = Math.max(0, tv - 29.8); spin(tv, 1.5 + 0.75 * d * d / Math.max(tv, 1)); },   // angle = 1.5 tv + 0.75 d^2: speeds up 1.5 -> ~4.4 rad/s (rate * tv with a rising rate spun ~26 rad/s = strobing canopy)
    () => camAt(V(1.2, 6.0, 0.8), V(0, 0, 0), 24, 6, C0), { zm: { preset: 'topDownSpin', roll: 14, dolly: 0 } });
  // "He tries to cut it free.": his hand on the cutaway handle, pulling
  shot(31.7, 33.26, 'sky', 'sky', (tv, u) => { SU.alt(SKY.MID - 30); spin(tv, 2.6, { ...TENSE, worry: 0.7, lookY: 0.45 }, 'cut', Math.abs(Math.sin(u * 9))); },
    () => ({ pos: K.c.clone().addScaledVector(K.f, 0.9).addScaledVector(K.r, 0.35).add(V(0, 0.1, 0)), look: K.c.clone().add(V(0, 0.15, 0)), lens: 24, focus: K.c, fstop: 3 }), { zm: { preset: 'pullReveal', dolly: -0.1 } });
  // "It won't let go.": his face, straining
  shot(33.26, 34.64, 'sky', 'sky', (tv, u) => { SU.alt(SKY.MID - 40); spin(tv, 2.8, { ...TENSE, worry: 0.9, brow: 0.6, mouth: 'flat', lookY: 0.4 }, 'cut', Math.abs(Math.sin(u * 7))); },
    () => ({ pos: K.face.clone().addScaledVector(K.f, 0.75).add(V(0, -0.1, 0)), look: K.face.clone().add(V(0, 0.02, 0)), lens: 26, focus: K.face, fstop: 2.6 }), { zm: { preset: 'pushFace', dolly: 0 } });
  // "He pulls his reserve.": the other hand to the reserve handle
  shot(34.64, 36.26, 'sky', 'sky', (tv, u) => { SU.alt(SKY.MID - 50); spin(tv, 3, { ...TENSE, worry: 0.6, lookY: 0.45 }, 'reserve', ease(u)); },
    () => ({ pos: K.c.clone().addScaledVector(K.f, 1.0).addScaledVector(K.r, -0.45).add(V(0, 0.05, 0)), look: K.c.clone().add(V(0, 0.1, 0)), lens: 24, focus: K.c, fstop: 3 }), { zm: { preset: 'slideFaces', slide: 0.2, dolly: 0 } });
  // "It doesn't work either.": the reserve comes out and twists into the main
  shot(36.26, 38.04, 'sky', 'sky', (tv, u) => { SU.alt(SKY.MID - 60); spin(tv, 3.2, { ...SHOCK, shock: 0.6, lookY: -0.6 }, 'risers', 0, true); res.userData.set(ease(clamp01(u * 2)), 0.85, tv); },
    () => camAt(V(3.0, 0.4, 3.2), V(0, 2.4, 0), 20, 6, V(0, 2, 0)), { zm: { preset: 'craneUp', crane: 0.2 } });

  // ===== "Now he is spinning toward the ground. Fast.": low over the shore, the lake rushing up
  shot(38.04, 40.1, 'sky', 'skyLow', (tv) => { SU.alt(140 - (tv - 38.3) * 12); SU.rush(tv, 20, false); spin(tv, 3.4, { mouth: 'o', mouthOpen: 0.4 }, 'risers', 0, true); },
    () => camAt(V(2.4, 1.6, 2.8), V(-0.4, -2.4, -1.8), 20, 8, C0), { zm: { preset: 'pullReveal', dolly: -0.15 } });
  shot(40.1, 41.08, 'sky', 'skyLow', (tv) => { SU.alt(110); spin(tv, 4.2, { mouth: 'o', mouthOpen: 0.5 }, 'risers', 0, true); },
    () => camAt(V(1.4, 0.8, 1.6), V(0, 0.4, 0), 22, 4, C0), { zm: { preset: 'followFall', dolly: 0.1 } });

  // ===== "And the camera on his helmet is still filming.": close on the little camera, its red light on
  shot(41.08, 44.16, 'sky', 'skyLow', (tv) => { SU.alt(100); spin(tv, 2.0, { ...TENSE, worry: 0.5, lookY: 0.1 }, 'risers', 0, true); hcam.updateMatrixWorld(true); K.hc = hcam.localToWorld(V(0, 0, 0)); },
    () => ({ pos: K.hc.clone().addScaledVector(K.f, 0.45).add(V(0.15, 0.12, 0)), look: K.hc, lens: 30, focus: K.hc, fstop: 2.4 }), { zm: { preset: 'drift', push: -0.06 } });
  // "He lifts his hand...": his hand comes up in front of him
  shot(44.16, 46.2, 'sky', 'skyLow', (tv, u) => { SU.alt(90); spin(tv, 1.6, { ...CALM, worry: 0.4, lookY: 0.1 }, 'lift', ease(u * 1.3), true); },
    () => camFace(mike, 1.2, 0.35, -0.1, 24, 3, -0.05), { zm: { preset: 'orbitHero', orbit: 14, dolly: 0 } });
  // "waves... and says one word.": the wave, from out in front
  shot(46.2, 48.06, 'sky', 'skyLow', (tv) => { SU.alt(80); spin(tv, 1.4, { ...CALM, worry: 0.3, brow: -0.1, lookY: 0.05 }, 'wave', 0, true); },
    () => camFace(mike, 1.6, -0.3, 0.1, 22, 4, 0.1), { zm: { preset: 'pullReveal', dolly: -0.1 } });
  // "Bye.": close, a small smile
  shot(48.06, 49.5, 'sky', 'skyLow', (tv, u) => { SU.alt(72); spin(tv, 1.2, { ...CALM, mouth: u < 0.4 ? 'o' : 'line', mouthOpen: u < 0.4 ? 0.35 : 0, brow: -0.2, worry: 0.2, lookY: 0.05 }, 'wave', 0, true); },
    () => camFace(mike, 0.7, 0.05, 0, 28, 2.4), { zm: { preset: 'crashFace', dolly: 0 } });

  // ===== the bay. "Below him, next to a car park, there's a big blackberry bush.": straight down past his boots at the bay
  const drop = (y, tv, rate = 1.2) => { hang(mike, V(0.3, y, 0.4), tv * rate, tv, main, 0.85, 0.6, { ...SHOCK, shock: 0.4, mouth: 'o', mouthOpen: 0.3, lookY: -0.6 }, 0.2 * Math.sin(tv * 3)); tangle(tv); };
  shot(49.5, 51.4, 'bay', 'bay', (tv, u) => { drop(48 - 8 * u, tv); },
    () => ({ pos: K.c.clone().add(V(0.6, 3.2, 1.2)), look: V(0, 0, 3), lens: 20, focus: V(0, 1, 2), fstop: 10 }), { zm: { preset: 'craneUp', crane: 0.2 } });
  // ...the walkers in the car park look up at him coming down over the bush
  shot(51.4, 53.67, 'bay', 'bay', (tv, u) => { drop(28 - 9 * u, tv); BY.extras.forEach((e) => { e.rotation.y = Math.PI + 0.3; }); },
    () => camAt(V(-1.6, 1.3, 6.8), lv(V(0, 1.4, 0), K.c, 0.22), 18, 8, V(0, 3, 0)), { zm: { preset: 'slideFaces', slide: 0.25 } });
  // "He crashes straight into it.": wide from the car park: the figure drops into the bush, a burst of leaves
  const burst = (k) => { leaves.visible = k > 0 && k < 1; leaves.position.set(BU.BUSH.x + 0.2, 0, BU.BUSH.z + 0.3); leaves.children.forEach((m) => { const d = m.userData.d; m.position.set(d.x * (0.3 + k * 1.4), BU.TOP * 0.7 + d.y * Math.sin(Math.min(1, k * 1.2) * Math.PI) * 1.4, d.z * (0.3 + k * 1.4)); m.rotation.set(k * 6 + d.x, k * 4, 0); }); };
  // lying in the top of the bush after the hit, the canopies draped over the far side
  const inBush = (tv, s = {}) => {
    const p = mike; place(p, 0, 0, 0, 0.4); p.set({ blink: 0, eyeOpen: 0.3, ...CALM, mouth: 'flat', worry: 0.6, knee: 0.4, ...s });
    p.root.rotation.set(-Math.PI / 2 + 0.35, 0.4 + Math.PI, 0); p.root.updateMatrixWorld(true);
    const want = V(BU.BUSH.x + 0.2, BU.TOP + 0.38, BU.BUSH.z + 0.25); p.root.position.add(want.sub(p.point('chest'))); p.root.updateMatrixWorld(true);
    p.set({ handR: 'open', handL: 'open' });
    const ch = p.point('chest'), [f, r] = dirs(0.4);
    const hR = ch.clone().addScaledVector(r, 0.42).addScaledVector(f, 0.1), hL = ch.clone().addScaledVector(r, -0.42).addScaledVector(f, 0.15);
    hR.y = bushH(hR.x, hR.z) + 0.4; hL.y = bushH(hL.x, hL.z) + 0.4;
    p.reach('R', hR, { fixed: true, quiet: true }); p.reach('L', hL, { fixed: true, quiet: true });
    main.visible = true; main.position.copy(ch).add(V(-0.6, -1.0, -0.9)); main.rotation.set(-1.25, 0.4, 0.2); main.userData.set(0.8, 1, 0);
    K.face = face(p); K.c = ch;
  };
  shot(53.67, 55.68, 'bay', 'bay', (tv, u) => {
    const hit = 0.45;
    if (u < hit) { const k = u / hit; drop(lerp(16, BU.TOP + 0.6, k * k), tv, 2); }
    else { inBush(tv); res.visible = false; }
    const k2 = clamp01((u - hit) / 0.5); burst(k2); BY.shake(tv, u > hit ? (1 - k2) : 0);
  }, () => camAt(V(-2.6, 1.7, 7.6), V(0.2, 2.8, 0), 22, 8, V(0, 1.8, 0)), { zm: { preset: 'pullReveal', dolly: -0.1 } });
  // "The branches and the thorns slow him down... just enough.": close over the canes and berries, him lying on top
  shot(55.68, 58.96, 'bay', 'bay', (tv, u) => { inBush(tv, { eyeOpen: lerp(0.1, 0.6, ease(u)) }); BY.shake(tv, 0.15 * (1 - u)); },
    () => camAt(K.c.clone().add(K.c.clone().sub(K.face).multiplyScalar(0.9)).add(V(0.35, 1.05, 0)), K.face.clone(), 24, 3, K.face), { zm: { preset: 'craneDown', crane: -0.2, dolly: 0 } });

  // ===== hospital. "A punctured lung. A broken ankle.": the bed, the cast, the doctor with the chart
  const chart = new THREE.Group(); ctx.scene.add(chart); PROPS.push(chart);
  put(chart, tmesh(rbox(0.24, 0.32, 0.012, 0.01), '#8a6a48', { outline: 0.4 }), 0, 0, 0); put(chart, tmesh(G.box(0.2, 0.26, 0.004), '#f6f2e8', { outline: 0.1 }), 0, -0.01, 0.009);
  const docChart = (tv, s = {}) => {
    stand(doc, 0.95, 0.1, -Math.PI / 2 + 0.35, tv, 6, { ...CALM, lookY: -0.4, ...s });
    const c = rel(doc, 0.32, 0, -0.1); chart.visible = true; chart.position.copy(c); chart.rotation.set(-0.6, doc.root.rotation.y, 0, 'YXZ'); chart.updateMatrixWorld(true);
    doc.set({ handR: 'grip', handL: 'grip' }); doc.reach('R', chart.localToWorld(V(-0.11, -0.05, 0.0))); doc.reach('L', chart.localToWorld(V(0.11, -0.05, 0.0)));
  };
  shot(58.96, 61.52, 'hosp', 'hosp', (tv) => { monitor(tv); lieBed(mikeH, tv, { eyeOpen: 0.6, lookX: 0.4 }); docChart(tv, { lookY: -0.2, lookX: -0.3 }); },
    () => camAt(V(-1.7, 2.0, 1.1), V(0.15, 0.85, -0.05), 22, 5, V(0, 0.9, 0)), { zm: { preset: 'slideFaces', slide: 0.3, push: -0.06, dolly: 0 } });
  // "And he is alive.": his face, the eyes open, a breath, a small smile
  shot(61.52, 63.02, 'hosp', 'hosp', (tv, u) => { monitor(tv); lieBed(mikeH, tv, { eyeOpen: lerp(0.5, 1, ease(u)), lookY: 0.3, mouth: u > 0.5 ? 'open' : 'line', mouthOpen: 0.15, brow: -0.2 }); },
    () => { const f = K.face; return camAt(f.clone().add(V(0.35, 0.55, 0.5)), f.clone(), 28, 2.4, f); }, { zm: { preset: 'pushFace', dolly: 0 } });
  // "His video goes around the world.": sitting up, he watches the clip on the camera's little screen
  const watching = (tv, s = {}) => {
    ctx.seatAt(mikeH, -0.05, 0.25, 0, 0.78, tv, 2, { ...CALM, lookY: 0.45, ...s }); cast.visible = true; cast.position.copy(mikeH.point('footR')).add(V(0, 0.02, -0.08)); cast.rotation.set(0, 0, 0);
    HU.blanket.position.set(0, 0.84, 0.6); HU.blanket.scale.set(1.02, 1.4, 0.55);
    const c = rel(mikeH, 0.34, 0, 0.12); camScr.visible = true; camScr.scale.setScalar(1.8); camScr.position.copy(c); camScr.rotation.set(0.35, Math.PI, 0, 'YXZ'); camScr.updateMatrixWorld(true);
    mikeH.set({ handR: 'grip', handL: 'grip' }); mikeH.reach('R', camScr.localToWorld(V(-0.08, 0, 0))); mikeH.reach('L', camScr.localToWorld(V(0.08, 0, 0)));
    K.face = face(mikeH); K.scr = camScr.position.clone();
  };
  shot(63.02, 65.24, 'hosp', 'hosp', (tv) => { monitor(tv); watching(tv, { mouth: 'open', mouthOpen: 0.12, brow: -0.2 }); },
    () => camAt(K.face.clone().add(V(0.5, 0.05, 0.95)), lv(K.face, K.scr, 0.5), 26, 3.2, K.face), { zm: { preset: 'pullReveal', dolly: -0.08 } });
  // "And the twist?": he looks up from the screen, a grin
  shot(65.24, 66.24, 'hosp', 'hosp', (tv) => { monitor(tv); watching(tv, { ...JOY, mouthOpen: 0.35, lookY: 0 }); },
    () => camFace(mikeH, 0.8, 0.1, 0, 28, 2.4), { zm: { preset: 'crashFace', dolly: 0 } });

  // ===== "He never thought about quitting.": back at the drop zone, kit on, walking to the plane
  shot(66.24, 68.0, 'dz', 'dz', (tv, u) => { DU.wind(tv); ctx.walkTo(mike2, V(-2, 0, 3), V(2.5, 0, -2), u * 0.5, 9, { ...JOY, mouthOpen: 0.25 }); K.m = mike2.root.position.clone(); },
    () => camAt(V(-4.5, 1.2, 6.5), V(0.5, 1.5, 0), 22, 5, K.m), { zm: { preset: 'craneUp', crane: 0.25 } });
  // "He went back to skydiving.": out of the door, arms wide
  shot(68.0, 69.96, 'sky', 'sky2', (tv, u) => {
    SU.alt(SKY.HIGH); SU.rush(tv, 0, false);
    if (u < 0.35) inDoor(mike2, tv, { mouthOpen: 0.4 });
    else { flyPlane(C0, tv, 0); plane.rotation.set(0, 0, 0); const k = (u - 0.35) / 0.65; arch(mike2, V(1.3 + 1.8 * k, 0.2 - 2.4 * k * k, -0.2 - 3 * k), Math.PI / 2 - 0.5 * k, tv, { ...JOY, mouthOpen: 0.5 }, 0.3 * (1 - k), 'spread', packs.mike2); K.c = mike2.point('chest'); }
  }, () => camAt(V(2.8, 0.9, 2.6), V(1.2, 0.2, -0.8), 22, 4, V(1.0, 0.4, -0.5)), { zm: { preset: 'slideFaces', slide: 0.25, dolly: 0 } });
  // "Would you ever jump again?": under a bright canopy over the lake, smiling into the lens
  const flying = (tv, s = {}) => { SU.alt(SKY.LOW + 60); hang(mike2, C0, 0.3 + 0.05 * Math.sin(tv), tv, happy, 1, 0, { ...JOY, mouthOpen: 0.4, lookY: 0.05, ...s }); K.face = face(mike2); K.f = dirs(0.3)[0]; };
  shot(69.96, 71.36, 'sky', 'sky2', (tv) => flying(tv),
    () => ({ pos: K.face.clone().addScaledVector(K.f, 1.3).add(V(0.2, 0.1, 0)), look: K.face.clone().add(V(0, 0.4, 0)), lens: 22, focus: K.face, fstop: 3 }), { zm: { preset: 'pushFace' } });
  // "Tell me below.": wide, him and the canopy over the water
  shot(71.36, 72.62, 'sky', 'sky2', (tv) => flying(tv, { mouthOpen: 0.5 }),
    () => camAt(V(4.2, 0.5, 5.6), V(0, 2.4, 0), 22, 6, V(0, 2, 0)), { zm: { preset: 'drift', push: -0.08 } });
  // "Because this is the true story of...": back into the spin, blending into the hook framing (loop)
  const ENDK0 = 72.62;
  shot(72.62, DURATION - O + 0.01, 'sky', 'skyLow', (tv) => hookCast(tv),
    (tv) => { const h = hookCam(), w = ease(clamp01((tv - ENDK0 - O) / 1.8)); const a = { pos: V(2.4, -3.0, 3.4), look: V(0, 1.2, 0) }; return { pos: lv(a.pos, h.pos, w), look: lv(a.look, h.look, w), lens: lerp(24, 22, w), focus: K.face, fstop: 3.2 }; }, { zm: 'still' });

  const CARDS = [[11.7, 13.2, 'DECEMBER 2006'], [13.25, 14.7, 'LAKE TAUPO'], [23.4, 25.6, '4,000 FT'], [48.1, 49.4, '"BYE."'], [65.25, 66.2, 'THE TWIST']];
  const LOWER = [{ s: 5.3, e: 8.5, text: 'MICHAEL HOLMES', sub: 'SKYDIVING CAMERAMAN' }];

  return ctx.finish({
    SETS, PROPS, LIGHTS, CARDS, LOWER,
    reset: () => {
      plane.visible = false; SU.alt(SKY.HIGH); SU.rush(0, 0, false); BY.shake(0, 0); burst(0);
      BY.extras.forEach((e, i) => { e.rotation.y = [3.0, 2.6, -2.6][i]; });
      HU.blanket.position.set(0, 0.74, 0.32); HU.blanket.scale.set(1, 1, 1); HU.foot.visible = false;
      DU.wind(0);
    },
  });
}
