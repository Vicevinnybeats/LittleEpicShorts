// Day 29 (~68.7 s): "He fell forty-seven floors... and lived." Alcides Moreno, a window washer from Ecuador in New York
// City. 7 December 2007, a morning on the Upper East Side: his platform, 47 floors up (almost 500 feet), comes loose from
// the roof rig and drops; rescuers find him alive in the wreck of the metal platform; broken bones, critical condition;
// nine operations in one month; on Christmas Day he speaks for the first time since the fall; his doctors call it a
// miracle. Nobody knows how he survived; maybe he lay flat and rode the platform down. The twist: window washers are taught
// exactly that: if the platform falls, lie down and hold on.
// Owner rules: his brother's death is NOT shown or voiced (one worker on the platform, always); no gore (no wounds, no
// blood, the fall is cut before the ground, the patient in surgery is under green drapes); the survivor is the hero;
// stylised likeness; no logos (plain taxis, plain white van with an orange stripe and NO red cross, plain fire engine);
// no flags; no faces in the sky; no big centre counters; dense sets; hands touch what they hold.
// Frame: luck_base.js. Sets: sets_ep29.js. Shot times are VOICE times; scene time = voice + O.
import * as THREE from 'three';
import { luckInit, V, ease, lerp, lv, clamp01, TENSE, CALM, JOY, SHOCK } from './luck_base.js';
import { makeTower29, TW, makePlatform29, PF, makeSqueegee, makeWreck29, WR, makeHosp29, HZ, drawCal29, makeOR29, OR, makeRoof29, TR } from './sets_ep29.js';
import { makeVan, rod, drawMonitor } from './sets_ep20.js';
import { tmesh, G, rbox } from './toon.js';
import { put } from './sets_ep3.js';

export const DURATION = 68.7;
const L = (o) => ({ tint: [1, 1, 1], ...o });
const WINTER = ['#eef2f4', '#b4cce0', '#4a7ab4'];
const LIGHTS = {
  high: L({ key: [0.45, 0.5, 0.75], keyC: [1, 0.95, 0.86], shade: [0.56, 0.62, 0.76], rim: [1, 0.92, 0.8], fog: '#cfd9e4', dens: 0.0012, sky: WINTER, sun: [0.4, 0.3, 0.8] }),
  street: L({ key: [0.45, 0.5, 0.75], keyC: [1, 0.94, 0.84], shade: [0.54, 0.58, 0.72], rim: [1, 0.9, 0.78], fog: '#d2d8de', dens: 0.0032, sky: WINTER, sun: [0.4, 0.3, 0.8] }),
  rescue: L({ key: [0.3, 0.6, 0.75], keyC: [0.98, 0.94, 0.88], shade: [0.5, 0.54, 0.66], rim: [1, 0.86, 0.7], fog: '#d8d6d2', dens: 0.006, sky: ['#eceae6', '#bccad8', '#5a82b0'], sun: [0.3, 0.3, 0.8] }),
  dream: L({ key: [0.3, 0.7, 0.6], keyC: [0.82, 0.9, 1.0], shade: [0.4, 0.48, 0.7], rim: [0.8, 0.9, 1], fog: '#b8c8e0', dens: 0.0016, sky: ['#dce4f2', '#94acd4', '#3a5a9a'], sun: [0.3, 0.5, 0.8], tint: [0.94, 0.97, 1.05] }),
  roof: L({ key: [0.5, 0.55, 0.65], keyC: [1, 0.96, 0.88], shade: [0.58, 0.62, 0.74], rim: [1, 0.92, 0.8], fog: '#d4dce4', dens: 0.0016, sky: WINTER, sun: [0.5, 0.35, 0.7] }),
  hosp: L({ key: [0.6, 0.8, -0.4], keyC: [1, 0.98, 0.94], shade: [0.62, 0.66, 0.74], rim: [0.96, 0.96, 1], fog: '#e2e8ec', dens: 0.01, sky: ['#f0f2f2', '#c0d2e2', '#6a92c0'], sun: [0.6, 0.4, -0.7] }),
  hospX: L({ key: [0.5, 0.7, -0.5], keyC: [1, 0.92, 0.8], shade: [0.6, 0.56, 0.6], rim: [1, 0.86, 0.66], fog: '#ece0d0', dens: 0.01, sky: ['#f6e6d4', '#c8d4e0', '#6a8ec0'], sun: [0.6, 0.3, -0.7] }),
  or: L({ key: [0.05, 1, 0.2], keyC: [1, 1, 0.96], shade: [0.56, 0.68, 0.7], rim: [0.9, 1, 0.96], fog: '#bcd8d4', dens: 0.02, clear: '#a8ccc6' }),
};

export async function init(canvasEl, words) {
  const ctx = await luckInit(canvasEl, words, { DURATION });
  const { scene, K, O, place, face, fwdOf, rightOf, front, rel, walkTo, stand, kneel, blinkAt } = ctx;
  const shot = ctx.shot;

  // ---------- sets ----------
  const tower = makeTower29(), hosp = makeHosp29(), orr = makeOR29(), roof = makeRoof29();
  const SETS = { tower, hosp, or: orr, roof };
  Object.values(SETS).forEach((g) => scene.add(g));
  const HU = hosp.userData, OU = orr.userData;
  const plat = makePlatform29(); scene.add(plat);
  const tplat = makePlatform29({ bucket: false }); tplat.position.copy(TR.PLAT); roof.add(tplat);
  const wreck = makeWreck29(); wreck.position.copy(TW.WRECK); tower.add(wreck);
  const van = makeVan(); tower.add(van);
  // a plain red fire engine (no text, no badge): cab, body, ladder, lights
  const engine = new THREE.Group(); tower.add(engine);
  put(engine, tmesh(rbox(2.4, 2.5, 7.5, 0.12), '#b8302a', { outline: 0.9 }), 0, 1.55, -0.6);
  put(engine, tmesh(rbox(2.4, 2.2, 2.0, 0.15), '#b8302a', { outline: 0.9 }), 0, 1.5, 4.1);
  put(engine, tmesh(G.box(2.2, 0.6, 0.05), '#7a9ab0', { outline: 0.4 }), 0, 2.1, 5.12);
  put(engine, tmesh(G.box(0.6, 0.25, 6.5), '#c8ccd0', { outline: 0.6 }), 0, 3.0, -0.6); for (let i = 0; i < 12; i++) put(engine, tmesh(G.box(0.62, 0.05, 0.05), '#c8ccd0', { outline: 0.3 }), 0, 3.1, -3.6 + i * 0.55);
  put(engine, tmesh(G.box(2.45, 0.12, 7.4), '#f2f0ea', { outline: 0 }), 0, 1.05, -0.6);
  for (const [x, z] of [[-1.05, 3.6], [1.05, 3.6], [-1.05, -2.4], [1.05, -2.4], [-1.05, -3.6], [1.05, -3.6]]) put(engine, tmesh(G.cyl(0.48, 0.48, 0.32, 18), '#22252a', { outline: 0.8 }), x, 0.48, z, 0, 0, Math.PI / 2);
  const eLights = []; for (const s of [-1, 1]) { const l = new THREE.Mesh(G.box(0.4, 0.14, 0.2), new THREE.MeshBasicMaterial({ color: s < 0 ? '#ff4a3a' : '#ffffff', fog: false })); l.position.set(s * 0.6, 2.7, 4.8); engine.add(l); eLights.push(l); }
  engine.position.set(13, 0, 15.2); engine.rotation.y = -Math.PI / 2;
  // dust over the wreck (soft, settling), the stretcher board, a medic bag
  const dust = new THREE.Group(); tower.add(dust);
  for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(G.sphere(0.6, 12, 8), new THREE.MeshBasicMaterial({ color: '#cfc8bc', transparent: true, opacity: 0.35, depthWrite: false })); m.userData.d = V(Math.cos(i * 0.9) * (1 + (i % 3) * 0.8), 0.4 + (i % 4) * 0.5, Math.sin(i * 0.9) * (0.8 + (i % 2))); dust.add(m); }
  const setDust = (k) => { dust.visible = k > 0.01; dust.position.copy(TW.WRECK); dust.children.forEach((m, i) => { m.position.copy(m.userData.d).multiplyScalar(1 + 0.4 * (1 - k)); m.scale.setScalar(1 + (1 - k) * 0.8 + (i % 3) * 0.2); m.material.opacity = 0.32 * k; }); };
  const board = new THREE.Group(); scene.add(board);
  put(board, tmesh(rbox(0.5, 0.05, 1.9, 0.04), '#e8a830', { outline: 0.6 }), 0, 0.03, 0); for (let i = 0; i < 3; i++) put(board, tmesh(G.box(0.54, 0.02, 0.06), '#2a2a34', { outline: 0.2 }), 0, 0.065, -0.6 + i * 0.6);
  const kit = new THREE.Group(); scene.add(kit);
  put(kit, tmesh(rbox(0.5, 0.26, 0.32, 0.05), '#2a3a5a', { outline: 0.6 }), 0, 0.13, 0); put(kit, tmesh(G.box(0.52, 0.04, 0.05), '#e8743b', { outline: 0.2 }), 0, 0.2, 0.15);
  // ropes: the two hoist wires from the davit arms to the stirrups (re-aimed every frame)
  const ropes = [rod(scene, 0.011, '#2a2a30', 0.3), rod(scene, 0.011, '#2a2a30', 0.3)];
  const sq = makeSqueegee(); scene.add(sq);
  const pen = tmesh(G.cyl(0.005, 0.005, 0.14, 8), '#1a2a4a', { outline: 0.3 }); scene.add(pen);
  const chart = new THREE.Group(); scene.add(chart);
  put(chart, tmesh(rbox(0.24, 0.32, 0.012, 0.01), '#8a6a48', { outline: 0.4 }), 0, 0, 0); put(chart, tmesh(G.box(0.2, 0.26, 0.004), '#f6f2e8', { outline: 0.1 }), 0, -0.01, 0.009);
  // the leg cast on top of the blanket, its sling from a traction bar over the bed
  const cast = new THREE.Group(); hosp.add(cast);
  put(cast, tmesh(G.capsule(0.085, 0.62), '#f6f4ee', { outline: 0.6 }), -0.14, 0.98, 0.62, Math.PI / 2 - 0.12, 0, 0);
  put(cast, tmesh(G.box(0.05, 1.5, 0.05), '#a8acb0', { outline: 0.3 }), 0, 1.6, 1.02); put(cast, tmesh(G.box(0.05, 1.5, 0.05), '#a8acb0', { outline: 0.3 }), 0, 1.6, -1.02);
  put(cast, tmesh(G.box(0.04, 0.04, 2.05), '#a8acb0', { outline: 0.3 }), 0, 2.33, 0);
  put(cast, tmesh(G.cyl(0.005, 0.005, 1.2, 4), '#f2f0ea', { outline: 0 }), -0.14, 1.72, 0.78);
  put(cast, tmesh(G.torus(0.1, 0.02), '#f2f0ea', { outline: 0.2 }), -0.14, 1.06, 0.78, 0, Math.PI / 2, 0);
  const PROPS = [plat, wreck, van, engine, dust, board, kit, ...ropes, sq, pen, chart];

  // ---------- people (stylised): Alcides, 37, from Ecuador: dark hair, moustache, navy work jacket, yellow harness, a red knit cap ----------
  const skin = { skin: '#c48c62', skinD: '#a4704a' };
  const alc = ctx.person('alc', 'dadB', { ...skin, hair: '#1a1416', moustache: true, glasses: false, watch: false, shirt: '#5a6a7a', jacket: '#2a3a5a', trousers: '#4a4a52', harness: '#e8c040', boots: true, age: 0.25 });
  const alcH = ctx.person('alcH', 'dadB', { ...skin, hair: '#1a1416', moustache: true, glasses: false, watch: false, shirt: '#a8c8d0', jacket: null, trousers: '#a8c8d0', age: 0.25 });
  const beanie = (p, c) => { const h = new THREE.Group(); p.head.add(h); put(h, tmesh(new THREE.SphereGeometry(0.19, 26, 12, 0, Math.PI * 2, 0, Math.PI * 0.46), c, { outline: 0.9 }), 0, 0.03, -0.015, -0.12, 0, 0, 1.0, 1.05, 1.06); put(h, tmesh(G.torus(0.178, 0.028), c, { outline: 0.6 }), 0, 0.055, -0.005, Math.PI / 2 - 0.12, 0, 0, 1, 1.06, 1); return h; };
  beanie(alc, '#8a2f2a');
  const brace = put(alcH.head, tmesh(G.cyl(0.11, 0.12, 0.11, 20), '#f2f0ea', { outline: 0.6 }), 0, -0.2, -0.02);
  const wife = ctx.person('wife', 'mumB', { ...skin, hair: '#1a1416', shirt: '#b8303a', jacket: null, trousers: '#2a2a34', age: 0.2 });
  const doc = ctx.person('doc', 'doctor', {});
  const nurse = ctx.person('nurse', 'mumB', { shirt: '#7ab0b8', trousers: '#7ab0b8', jacket: null, hair: '#2a1a14', skin: '#7a4a30', skinD: '#603a26', female: true, skirt: false, bun: true, age: 0.2 });
  const scrub = (name, s) => { const p = ctx.person(name, 'doctor', { shirt: '#5a9a9a', jacket: '#5a9a9a', trousers: '#5a9a9a', tie: null, glasses: false, moustache: false, watch: false, ...s }); put(p.head, tmesh(new THREE.SphereGeometry(0.192, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.42), '#4a8a9a', { outline: 0.8 }), 0, 0.035, -0.01, -0.1, 0); put(p.head, tmesh(rbox(0.21, 0.12, 0.08, 0.035), '#a8d0e0', { outline: 0.5 }), 0, -0.085, 0.13, 0.1); return p; };
  const surg1 = scrub('surg1', { hair: '#3a2a22' }), surg2 = scrub('surg2', { hair: '#8a6a40', female: true, skirt: false, bun: true }), surg3 = scrub('surg3', { hair: '#2a1a14', skin: '#7a4a30', skinD: '#603a26' });
  const fireA = { trousers: '#b89a60', jacket: '#b89a60', shirt: '#b89a60', hardhat: '#1e1e22', boots: true };
  const fire1 = ctx.person('fire1', 'rescuer', { ...fireA, hair: '#3a2a22', skin: '#e8b898', skinD: '#c89878' });
  const fire2 = ctx.person('fire2', 'rescuer', { ...fireA, hair: '#1a1416', skin: '#7a4a30', skinD: '#603a26' });
  const fire3 = ctx.person('fire3', 'rescuer', { ...fireA, hair: '#6a4a30', skin: '#d8a888', skinD: '#b88868' });
  const instr = ctx.person('instr', 'rescuer', { jacket: '#2a4a7a', trousers: '#3a3a44', shirt: '#2a4a7a', hardhat: '#f2f0ea', harness: '#e8c040', hair: '#4a3a2c', skin: '#d8a888', skinD: '#b88868', age: 0.45 });
  const trainee = ctx.person('trainee', 'mate', { jacket: '#5a6a3a', trousers: '#3a3a44', shirt: '#5a6a3a', harness: '#e8743b', hair: '#2a1a14', skin: '#a8704a', skinD: '#885434', age: 0.05 });
  beanie(trainee, '#2a6aa8');
  const tr2 = ctx.person('tr2', 'mate', { jacket: '#8a3a3a', trousers: '#3a3a44', shirt: '#8a3a3a', harness: '#e8c040', hair: '#6a4a30', age: 0.1 });
  const tr3 = ctx.person('tr3', 'mumB', { jacket: '#3a5a6a', trousers: '#3a3a44', shirt: '#3a5a6a', harness: '#e8c040', hair: '#1a1416', skin: '#c48c62', skinD: '#a4704a', bun: true, age: 0.05 });
  beanie(tr2, '#3a3a40'); beanie(tr3, '#e8743b');

  // ---------- helpers ----------
  const camAt = (pos, look, lens = 26, fstop = 4, focus = null) => ({ pos, look, lens, focus: focus || look, fstop });
  const camFace = (p, d, side = 0, up = 0, lens = 26, fstop = 2.8, lookUp = 0) => { const f = face(p); return { pos: front(p, d, side, up), look: f.clone().add(V(0, lookUp, 0)), lens, focus: f, fstop }; };
  const PL = (x, y, z) => plat.localToWorld(V(x, y, z));
  // the platform at deck height y (tilt about z, pivot = deck centre), the wires from the arms to the stirrups
  // ropeMode: 'both' (hanging), 'left' (the right wire snapped: its end hangs from the arm), 'none' (falling: short loose ends)
  const hang = (y, tilt = 0, ropeMode = 'both', tv = 0) => {
    plat.visible = true; plat.position.set(0, y, TW.PZ); plat.rotation.set(0, 0, tilt); plat.updateMatrixWorld(true);
    ropes.forEach((r, i) => {
      const s = i ? 1 : -1, top = TW.ARM(s), st = PL(s * TW.DX, PF.STIR_Y, 0);
      r.visible = true;
      if (ropeMode === 'both' || (ropeMode === 'left' && s < 0)) r.userData.move(top, st);
      else if (ropeMode === 'left') r.userData.move(top, top.clone().add(V(0.4 * Math.sin(tv * 5), -6, 0.3 * Math.cos(tv * 4))));
      else r.userData.move(st, st.clone().add(V(0.5 * Math.sin(tv * 9 + i), 5, 0.6 * Math.cos(tv * 7 + i))));
    });
  };
  // the platform pivoting on the left stirrup (the right wire gone): deck centre placed so the left stirrup stays under its arm
  const hangLeft = (y0, tilt, tv) => {
    hang(y0, tilt, 'left', tv);
    const want = V(-TW.DX, y0 + PF.STIR_Y, TW.PZ), have = PL(-TW.DX, PF.STIR_Y, 0);
    plat.position.add(want.sub(have)); plat.updateMatrixWorld(true);
    ropes[0].userData.move(TW.ARM(-1), PL(-TW.DX, PF.STIR_Y, 0));
  };
  const fallY = (t) => TW.PY - 0.5 * 9.8 * Math.max(0, t) * t;
  const T0 = 23.95; // the platform starts to drop
  // standing on the deck at local x, facing the glass (ry PI) or out over the city (ry 0)
  const onDeck = (p, lx, lz, ry, tv, seed, s = {}) => { const w = PL(lx, 0, lz); stand(p, w.x, w.z, ry, tv, seed, s, w.y); };
  // working: facing the glass, the squeegee in the right hand on the glass, the left hand on the inner rail
  const work = (p, tv, s = {}, lx = -0.35, wipe = 0.3) => {
    onDeck(p, lx, 0.0, Math.PI, tv, 2, { ...CALM, lookY: 0.15, ...s });
    const gx = lx + 0.3 + wipe * Math.sin(tv * 1.6), g0 = PL(gx, 1.32, -0.12);
    sq.visible = true; sq.position.copy(g0); sq.rotation.set(-0.62, 0, 0.12 * Math.sin(tv * 1.6)); sq.updateMatrixWorld(true);
    p.set({ handR: 'grip', handL: 'grip' });
    p.reach('R', g0.clone().add(V(0, 0.02, 0))); p.reach('L', PL(lx - 0.28, PF.IN_Y + 0.02, PF.IN_Z));
    K.face = face(p);
  };
  // facing out, both hands on the top of the outer rail
  const atRail = (p, tv, s = {}, lx = -0.3, kneelIt = false) => {
    if (kneelIt) { const w = PL(lx, 0, -0.02); kneel(p, w.x, w.z, 0, tv, 2, s, w.y); }
    else onDeck(p, lx, -0.05, 0, tv, 2, { ...CALM, ...s });
    const ry = kneelIt ? 0.55 : PF.RAIL_Y;
    p.set({ handR: 'grip', handL: 'grip' });
    p.reach('R', PL(lx - 0.24, ry + 0.02, PF.OUT_Z - 0.01)); p.reach('L', PL(lx + 0.24, ry + 0.02, PF.OUT_Z - 0.01));
    K.face = face(p);
  };
  // lying flat, face up, head toward -x at world point head, body along +x; hands: R grips the outer edge, L the inner edge
  const lieFlat = (p, head, tv, s = {}, grip = null) => {
    place(p, 0, 0, 0, 0); p.set({ blink: blinkAt(tv, 2), ...CALM, knee: 0.08, ...s });
    p.root.rotation.set(-Math.PI / 2, Math.PI / 2, 0); p.root.updateMatrixWorld(true);
    p.root.position.add(head.clone().sub(p.point('head'))); p.root.updateMatrixWorld(true);
    if (grip) { const c = p.point('chest'); const [gr, gl] = grip(c); p.set({ handR: 'grip', handL: 'grip' }); p.reach('R', gr, { fixed: true }); p.reach('L', gl, { fixed: true }); }
    K.face = face(p); K.c = p.point('chest');
  };
  const lieDeck = (p, tv, s = {}) => lieFlat(p, PL(-0.95, 0.15, 0.0), tv, { eyeOpen: 0.15, ...s }, (c) => { const lc = plat.worldToLocal(c.clone()); return [PL(lc.x + 0.32, 0.14, PF.OUT_Z - 0.02), PL(lc.x + 0.32, 0.04, PF.IN_Z + 0.02)]; });
  const lieWreck = (p, tv, s = {}) => lieFlat(p, wreck.localToWorld(V(-0.8, WR.BED_Y + 0.15, 0.02)), tv, { eyeOpen: 0.55, worry: 0.3, mouth: 'flat', ...s }, (c) => { const lc = wreck.worldToLocal(c.clone()); return [wreck.localToWorld(V(lc.x + 0.32, WR.BED_Y + 0.05, 0.28)), wreck.localToWorld(V(lc.x + 0.36, WR.BED_Y + 0.05, -0.28))]; });
  // in the hospital bed (Day 20 pose), the blanket up to his chest, the cast and the sling, the monitor
  const monitor = (tv) => { const k = `${Math.floor(tv * 12)}`; if (HU.screen.userData.k !== k) { HU.screen.userData.k = k; HU.screen.userData.redraw((c) => drawMonitor(c, tv * 0.9, 0)); } };
  const inBed = (tv, s = {}) => {
    place(alcH, 0, 0, 0.88, 0); alcH.set({ blink: blinkAt(tv, 3), ...CALM, armR: 0, armL: 0, ...s }); alcH.root.rotation.set(-Math.PI / 2 + 0.06, 0, 0); alcH.root.position.y = 0.76; alcH.root.updateMatrixWorld(true);
    HU.blanket.position.set(0, 0.88, 0.3); HU.blanket.scale.set(1.02, 2.2, 1.0); HU.foot.visible = true;
    monitor(tv); HU.twinkle(tv);
    K.face = face(alcH);
  };
  // his left hand out on the blanket (bed's +x side), someone holding it
  const handOut = () => { alcH.set({ handL: 'relax' }); const c = alcH.point('chest'); const t = V(0.3, 0.86, c.z + 0.38); alcH.reach('L', t, { fixed: true }); return alcH.point('handL'); };
  const fireAt = (p, x, z, ry, tv, seed, s = {}) => stand(p, x, z, ry, tv, seed, { ...TENSE, ...s });

  // ===== HOOK "He fell forty-seven floors...": the platform dropping, he grips the rail, the glass streaming past
  const HOOK_T = (tv) => 0.3 + (tv + 1); // seconds into the drop
  const hookCast = (tv, y = null, s = { ...SHOCK, shock: 0.6, lookY: -0.5, lookX: 0.1 }) => { const yy = y === null ? fallY(HOOK_T(tv)) : y; hang(yy, y === TW.PY ? 0 : 0.04 * Math.sin(tv * 3), y === TW.PY ? 'both' : 'none', tv); atRail(alc, tv, s, -0.3, true); };
  const hookCam = () => { const f = K.face; return camAt(V(f.x + 1.35, f.y + 0.55, f.z + 2.1), f.clone().add(V(0.15, -0.25, -0.1)), 22, 3.2, f); };
  shot(-1, 2.5, 'tower', 'high', (tv) => hookCast(tv), () => ({ ...hookCam(), shake: 0.004 }), { zm: { preset: 'craneDown', crane: -0.15, dolly: 0 } });
  // "...and lived.": the hospital, his eyes open
  shot(2.5, 3.55, 'hosp', 'hosp', (tv, u) => { inBed(tv, { eyeOpen: lerp(0.15, 0.9, ease(u * 1.6)), lookY: 0.2, mouth: 'line' }); },
    () => camFace(alcH, 0.9, -0.25, 0.35, 26, 2.8), { zm: { preset: 'pullReveal', dolly: -0.15 } });

  // ===== "Alcides Moreno.": at work, the squeegee on the glass; he turns to us
  shot(3.55, 5.2, 'tower', 'high', (tv) => { hang(TW.PY); work(alc, tv, { ...JOY, mouthOpen: 0.15, lookX: -0.55, lookY: 0.1 }); },
    () => { const f = K.face; return camAt(V(f.x + 1.35, f.y + 0.05, f.z + 0.3), f.clone().add(V(0.1, -0.05, 0)), 26, 2.8, f); }, { zm: { preset: 'pushFace', dolly: 0 } });
  // "A window washer in New York City.": the tower, the little platform high on the glass, the city all round
  shot(5.2, 7.25, 'tower', 'high', (tv) => { hang(TW.PY); work(alc, tv); },
    () => camAt(V(9, TW.PY - 5, 24), V(0, TW.PY - 3, 0.6), 22, 10, V(0, TW.PY, 0.6)), { zm: { preset: 'craneUp', crane: 0.3 } });

  // ===== "December 2007.": the street, a winter morning, he walks to work with his bucket
  shot(7.25, 9.25, 'tower', 'street', (tv, u) => {
    hang(TW.PY);
    walkTo(alc, V(9.5, 0, 6.2), V(5.2, 0, 6.0), u, 7, { ...CALM, lookX: 0.15 });
    alc.set({ handR: 'grip' });
    sq.visible = true; sq.position.copy(rel(alc, 0.05, 0.28, -0.42)); sq.rotation.set(Math.PI, 0, 0.1); sq.updateMatrixWorld(true);
    alc.reach('R', sq.position.clone());
  }, () => camAt(V(4.2, 1.5, 9.6), V(7.2, 1.25, 6.1), 24, 4, V(7.2, 1.3, 6.1)), { zm: { preset: 'slideFaces', slide: 0.3, dolly: 0 } });
  // "A morning on the Upper East Side.": up the glass from the plaza, people passing
  shot(9.25, 11.2, 'tower', 'street', () => { hang(TW.PY); stand(alc, 3.2, 4.5, Math.PI + 0.3, 0, 2, { lookY: 0.5 }); },
    () => camAt(V(7.5, 1.1, 10.5), V(0, 40, 0), 20, 16, V(0, 60, 0)), { zm: { preset: 'groundLookUp', dolly: 0 } });

  // ===== "He steps onto the platform...": the roof, the rig; he has just stepped down onto the deck
  shot(11.2, 12.85, 'tower', 'high', (tv) => {
    hang(TW.H + 0.45);
    onDeck(alc, -0.4, 0.05, Math.PI, tv, 2, { ...CALM, lookY: -0.3, lookX: 0.3 });
    alc.set({ handR: 'grip', handL: 'grip' });
    alc.reach('R', V(-0.12, TW.H + 1.52, -0.1)); alc.reach('L', PL(-0.75, PF.IN_Y + 0.02, PF.IN_Z));
    K.face = face(alc);
  }, () => { const f = K.face; return camAt(V(f.x + 1.1, TW.H + 2.0, -2.6), f.clone().add(V(0, -0.2, 0)), 24, 3.5, f); }, { zm: { preset: 'slideFaces', slide: 0.3, dolly: 0 } });
  // "...forty-seven floors up.": looking down past him, down the glass, to the street far below
  shot(12.85, 14.75, 'tower', 'high', (tv) => { hang(TW.PY); atRail(alc, tv, { lookY: -0.6, lookX: 0.1 }); },
    () => { const f = K.face; return camAt(V(f.x + 0.3, f.y + 2.0, f.z + 1.0), V(f.x + 0.3, f.y - 8, f.z + 1.2), 20, 8, f); }, { zm: { preset: 'pullReveal', dolly: -0.05, crane: 0.04 } });
  // "Almost five hundred feet above the street.": from across the avenue, the tower and the tiny platform
  shot(14.75, 17.1, 'tower', 'high', (tv) => { hang(TW.PY); work(alc, tv); },
    () => camAt(V(-26, 110, 52), V(0, 128, 0), 26, 16, V(0, 140, 0)), { zm: { preset: 'craneUp', crane: 0.3 } });

  // ===== "It's a job he knows well.": the squeegee sweeping, calm
  shot(17.1, 18.65, 'tower', 'high', (tv) => { hang(TW.PY); work(alc, tv, { ...CALM, mouth: 'line', lookY: 0.2 }, -0.35, 0.4); },
    () => { const f = K.face; return camAt(V(f.x + 1.6, f.y + 0.15, f.z + 0.15), f.clone().add(V(-0.1, 0.05, -0.2)), 24, 3.2, f); }, { zm: { preset: 'orbitHero', orbit: 14, dolly: 0 } });
  // "Ropes.": up the wire to the arm and the sky
  shot(18.65, 19.4, 'tower', 'high', (tv) => { hang(TW.PY); work(alc, tv); },
    () => camAt(PL(-1.3, 0.7, 1.3), V(0.9, TW.PY + 3.2, TW.PZ), 20, 6, V(0, TW.PY + 1.5, TW.PZ)), { zm: { preset: 'craneUp', crane: 0.25 } });
  // "Bucket.": he dips the squeegee
  shot(19.4, 20.1, 'tower', 'high', (tv, u) => {
    hang(TW.PY);
    const b = PL(0.95, 0, 0.02); kneel(alc, b.x - 0.5, b.z + 0.02, Math.PI / 2, tv, 2, { ...CALM, lookY: -0.45 }, b.y);
    const g0 = b.clone().add(V(0.02, 0.42 - 0.08 * ease(u), 0)); sq.visible = true; sq.position.copy(g0); sq.rotation.set(Math.PI, 0, 0.15); sq.updateMatrixWorld(true);
    alc.set({ handR: 'grip', handL: 'grip' }); alc.reach('R', g0); alc.reach('L', PL(0.6, PF.IN_Y + 0.02, PF.IN_Z));
    K.face = face(alc);
  }, () => { const b = PL(0.95, 0.25, 0.02); return camAt(b.clone().add(V(0.35, 0.55, 0.95)), b.clone().add(V(-0.3, 0.2, 0)), 24, 3, b); }, { zm: { preset: 'pushFace', dolly: 0 } });
  // "Sky.": far out in the air, the man on the glass and the winter sky
  shot(20.1, 20.85, 'tower', 'high', (tv) => { hang(TW.PY); atRail(alc, tv, { ...JOY, mouthOpen: 0.1, lookY: 0.3 }); },
    () => camAt(V(4, TW.PY - 2.5, 11), V(0, TW.PY + 3.5, 0.6), 20, 8, V(0, TW.PY + 1, 0.6)), { zm: { preset: 'pullReveal', dolly: -0.2 } });

  // ===== "Then... a jolt.": the deck kicks, he grabs the rail
  shot(20.85, 22.3, 'tower', 'high', (tv, u) => { const k = u > 0.5 ? 1 : 0; hang(TW.PY - 0.15 * k, -0.06 * k); atRail(alc, tv, k ? { ...SHOCK, lookY: -0.2 } : { ...CALM, lookY: 0.1 }); },
    (tv) => { const f = K.face; const c = camAt(V(f.x - 0.2, f.y + 0.15, f.z + 1.5), f.clone(), 26, 2.8, f); c.shake = tv > 21.6 ? 0.03 : 0.002; return c; }, { zm: { preset: 'crashFace', dolly: 0 } });
  // "The platform comes loose.": the right wire lets go, the deck swings down on one side, he hangs on
  shot(22.3, 23.95, 'tower', 'high', (tv, u) => {
    hangLeft(TW.PY - 0.15, -0.3 * ease(clamp01(u * 2.5)) + 0.03 * Math.sin(tv * 6), tv);
    atRail(alc, tv, { ...SHOCK, shock: 0.7, lookY: -0.3 }, -0.9, true);
    alc.root.rotation.z = plat.rotation.z * 0.6; alc.root.updateMatrixWorld(true);
    alc.reach('R', PL(-1.14, 0.57, PF.OUT_Z - 0.01)); alc.reach('L', PL(-0.66, 0.57, PF.OUT_Z - 0.01));
    K.face = face(alc);
  }, () => camAt(V(8, TW.PY + 1.5, 9), V(-0.6, TW.PY - 0.4, 0.6), 24, 8, V(-0.6, TW.PY, 0.6)), { zm: { preset: 'slideFaces', slide: 0.25, dolly: 0 } });
  // "And it drops.": from the roof edge, the platform falls away down the glass
  shot(23.95, 25.25, 'tower', 'high', (tv) => { hang(fallY(tv - T0), -0.12, 'none', tv); atRail(alc, tv, { ...SHOCK, shock: 0.8, lookY: 0.5 }, -0.3, true); },
    () => camAt(V(0.9, TW.H + 1.9, 2.8), plat.position.clone().add(V(0, 0.4, 0)), 22, 6, plat.position.clone()), { zm: { preset: 'pullReveal', dolly: 0 } });
  // "Forty-seven floors.": falling with him, the glass streaming up
  shot(25.25, 27.1, 'tower', 'high', (tv) => hookCast(tv, fallY(tv - T0)), () => ({ ...hookCam(), shake: 0.006 }), { zm: { preset: 'followFall', crane: -0.2, dolly: 0 } });
  // "In just a few seconds.": from the street, the platform falling along the glass (cut long before the ground)
  shot(27.1, 28.7, 'tower', 'street', (tv) => { hang(fallY(tv - T0), -0.1, 'none', tv); atRail(alc, tv, { ...SHOCK }, -0.3, true); stand(fire1, 9, 11.6, Math.PI, tv, 4, { ...SHOCK, lookY: 0.8 }); },
    () => camAt(V(7, 1.6, 12.5), plat.position.clone(), 50, 12, plat.position.clone()), { zm: { preset: 'groundLookUp', dolly: 0 } });

  // ===== "When the rescuers reach the bottom...": firefighters run in through the dust
  shot(28.7, 30.6, 'tower', 'rescue', (tv, u) => {
    wreck.visible = true; setDust(1 - 0.4 * u); engine.visible = true; tower.userData.folk.forEach((e) => { e.visible = Math.hypot(e.position.x - 4, e.position.z - 10.6) > 4; }); eLights.forEach((l, i) => { l.visible = Math.sin(tv * 12 + i * Math.PI) > 0; });
    lieWreck(alc, tv, { eyeOpen: 0.3 });
    walkTo(fire1, V(-9, 0, 5.6), V(-1.6, 0, 5.4), clamp01(u * 1.1), 11, { ...TENSE, lookY: -0.3 });
    walkTo(fire2, V(-11, 0, 6.9), V(-3.2, 0, 6.6), clamp01(u * 1.05), 11, { ...TENSE, lookY: -0.2 });
  }, () => camAt(V(4.0, 2.2, 10.6), V(-2.0, 0.8, 5.0), 22, 6, V(-0.5, 0.6, 4.5)), { zm: { preset: 'slideFaces', slide: 0.15, dolly: 0 } });
  // "he's alive.": in the wreck, his eyes open; a firefighter's hand on his shoulder
  const kneelBy = () => { const c = alc.point('chest'); kneel(fire1, c.x + 0.05, c.z + 0.72, Math.PI, 0, 4, { ...TENSE, worry: 0.5, lookY: -0.6 }, 0); fire1.set({ handR: 'flat' }); fire1.reach('R', c.clone().add(V(-0.02, 0.07, 0.2))); };
  shot(30.6, 31.75, 'tower', 'rescue', (tv, u) => {
    wreck.visible = true; setDust(0.5); lieWreck(alc, tv, { eyeOpen: lerp(0.3, 0.75, ease(u)), lookX: 0.4, mouth: 'line' }); kneelBy();
  }, () => { const f = K.face; return camAt(f.clone().add(V(1.0, 0.75, -0.35)), f.clone().add(V(0.1, 0, 0.05)), 26, 2.8, f); }, { zm: { preset: 'pushFace', dolly: 0 } });
  // "Lying in the wreck of the metal platform.": from above, the folded deck, the rescuers, the board
  shot(31.75, 34.0, 'tower', 'rescue', (tv) => {
    wreck.visible = true; setDust(0.35); engine.visible = true; lieWreck(alc, tv, { eyeOpen: 0.6 }); kneelBy();
    const c = alc.point('chest'); board.visible = true; board.position.set(c.x - 0.1, 0.0, c.z - 1.05); board.rotation.set(0, Math.PI / 2, 0);
    kneel(fire2, c.x - 0.4, c.z - 1.6, 0, tv, 5, { ...TENSE, lookY: -0.5 }, 0); fire2.set({ handR: 'flat', handL: 'flat' }); fire2.reach('R', board.position.clone().add(V(-0.6, 0.06, -0.1))); fire2.reach('L', board.position.clone().add(V(-0.1, 0.06, -0.1)));
    stand(fire3, c.x + 1.8, c.z + 0.3, -Math.PI / 2 - 0.3, tv, 6, { ...TENSE, lookY: -0.5 });
    kit.visible = true; kit.position.set(c.x + 1.2, 0, c.z + 0.9);
  }, () => { const c = K.c; return camAt(c.clone().add(V(0.5, 3.8, 1.7)), c.clone().add(V(0.2, 0, -0.3)), 22, 6, c); }, { zm: { preset: 'craneUp', crane: 0.35 } });

  // ===== "He's rushed to the hospital.": the van along the avenue, lights flashing
  shot(34.0, 35.6, 'tower', 'street', (tv, u) => {
    hang(TW.PY); plat.visible = false; ropes.forEach((r) => { r.visible = false; });
    van.visible = true; van.position.set(lerp(-26, 4, u), 0, 15.4); van.rotation.set(0, Math.PI / 2, 0); van.userData.flash(tv);
    stand(fire3, -7, 10.9, 0.4, tv, 6, { ...TENSE, lookX: -0.5 });
    tower.userData.folk.forEach((e) => { e.visible = Math.hypot(e.position.x - 3, e.position.z - 9.0) > 5; }); /* QA: an extra 2 m in front of the lens showed as a black shell */
  }, () => ({ ...camAt(V(3, 1.3, 9.0), V(lerp(-14, 2, 0.5), 1.4, 15.4), 22, 8, V(-6, 1.2, 15.4)), look: van.position.clone().add(V(0, 1.4, 0)) }), { zm: { preset: 'drift' } });

  // ===== "Broken bones everywhere. Critical condition.": the bed, the cast, the monitor, the doctor with the chart
  shot(35.6, 38.35, 'hosp', 'hosp', (tv) => {
    inBed(tv, { eyeOpen: 0.05, mouth: 'flat' });
    stand(doc, 0.2, 1.75, Math.PI, tv, 4, { ...TENSE, lookY: -0.45 });
    chart.visible = true; chart.position.copy(rel(doc, 0.32, 0.0, -0.1)); chart.rotation.set(-0.7, Math.PI, 0); chart.updateMatrixWorld(true);
    doc.set({ handR: 'grip', handL: 'grip' }); doc.reach('R', chart.localToWorld(V(0.1, -0.04, 0))); doc.reach('L', chart.localToWorld(V(-0.1, -0.04, 0)));
  }, () => camAt(V(-1.4, 1.7, 2.6), V(0.1, 1.0, -0.2), 22, 5, V(0, 0.9, 0)), { zm: { preset: 'pullReveal', dolly: -0.15 } });
  // "Operation after operation.": the lamp, the team in masks and caps (the patient all under green drapes)
  const team = (tv, look = -0.55) => {
    stand(surg1, -0.75, 0.15, Math.PI / 2, tv, 3, { ...TENSE, lookY: look }); stand(surg2, 0.75, 0.1, -Math.PI / 2, tv, 5, { ...TENSE, lookY: look }); stand(surg3, 0.1, 1.45, Math.PI, tv, 7, { ...TENSE, lookY: look });
    for (const [p, s] of [[surg1, -1], [surg2, 1]]) { p.set({ handR: 'flat', handL: 'flat' }); p.reach('R', V(s * 0.18, 1.1, 0.25 * -s)); p.reach('L', V(s * 0.2, 1.1, 0.25 * s)); }
  };
  shot(38.35, 40.25, 'or', 'or', (tv) => { team(tv); }, () => camAt(V(1.3, 2.4, 2.4), V(0, 1.35, 0.1), 22, 5, V(0, 1.4, 0)), { zm: { preset: 'craneDown', crane: -0.3 } });
  // "Nine in one month.": the December calendar, the nurse crosses off the days
  shot(40.25, 41.8, 'hosp', 'hosp', (tv, u) => {
    inBed(tv, { eyeOpen: 0.05 });
    const k = Math.round(lerp(8, 18, u)); if (HU.cal.userData.k !== k) { HU.cal.userData.k = k; HU.cal.userData.redraw((c) => drawCal29(c, k)); }
    stand(nurse, HZ.CAL.x + 0.5, HZ.CAL.z + 0.32, -Math.PI / 2 + 0.25, tv, 5, { ...CALM, lookX: 0.2 });
    const tgt = V(HZ.CAL.x + 0.03, HZ.CAL.y - 0.08 + 0.05 * Math.sin(tv * 4), HZ.CAL.z + 0.02 + 0.05 * Math.cos(tv * 4));
    pen.visible = true; pen.position.copy(tgt).add(V(0.05, 0.0, 0)); pen.rotation.set(0, 0, Math.PI / 2 - 0.5);
    nurse.set({ handR: 'grip' }); nurse.reach('R', tgt.clone().add(V(0.09, -0.03, 0)));
  }, () => camAt(V(-0.85, 1.65, 0.2), V(-2.0, 1.45, 1.0), 24, 4, HZ.CAL.clone()), { zm: { preset: 'slideFaces', slide: 0.25, dolly: 0 } });

  // ===== "Then... on Christmas Day...": the tree, the lights, his wife by the bed
  const wifeHolds = (tv, s = {}) => { const h = handOut(); stand(wife, 0.82, h.z + 0.32, -Math.PI / 2 + 0.35, tv, 4, { ...JOY, mouthOpen: 0.2, lookY: -0.35, ...s }); wife.set({ handR: 'grip' }); wife.reach('R', h.clone().add(V(0.02, 0.035, 0))); };
  shot(41.8, 43.75, 'hosp', 'hospX', (tv) => { inBed(tv, { eyeOpen: 0.4 }); wifeHolds(tv, { ...CALM, mouth: 'line' }); },
    () => camAt(V(-1.0, 2.3, 0.4), V(-1.25, 0.9, -1.6), 22, 4, V(-0.5, 0.9, -0.8)), { zm: { preset: 'craneDown', crane: -0.3 } });
  // "he speaks.": his eyes open, he talks
  shot(43.75, 44.8, 'hosp', 'hospX', (tv) => { inBed(tv, { ...JOY, eyeOpen: 0.9, mouth: 'open', mouthOpen: 0.25 + 0.2 * Math.abs(Math.sin(tv * 9)), lookX: 0.5, lookY: 0.1 }); wifeHolds(tv); },
    () => camFace(alcH, 0.75, -0.3, 0.3, 26, 2.8), { zm: { preset: 'pushFace', dolly: 0 } });
  // "For the first time since the fall.": wide, his wife, the nurse at the door, the tree
  shot(44.8, 46.75, 'hosp', 'hospX', (tv) => { inBed(tv, { ...JOY, eyeOpen: 0.85, mouthOpen: 0.3, lookX: 0.4 }); wifeHolds(tv, { ...JOY, mouthOpen: 0.5 }); stand(nurse, 1.4, 2.6, Math.PI + 0.4, tv, 5, { ...JOY, mouthOpen: 0.3 }); },
    () => camAt(V(-1.6, 1.55, 2.4), V(0.2, 1.0, -0.4), 22, 5, V(0.2, 0.9, -0.2)), { zm: { preset: 'pullReveal', dolly: -0.15 } });
  // "His doctors call it a miracle.": the x-ray on the light box, the doctor smiling
  shot(46.75, 48.7, 'hosp', 'hosp', (tv) => {
    inBed(tv, { eyeOpen: 0.85, lookX: -0.4 });
    stand(doc, 1.85, 0.3, Math.PI / 2 + 0.5, tv, 4, { ...JOY, mouthOpen: 0.35, lookX: -0.3 });
    doc.set({ handR: 'point' }); doc.reach('R', V(2.48, 1.58, -0.3));
    stand(nurse, 1.25, 0.9, Math.PI / 2 + 0.4, tv, 5, { ...JOY, mouthOpen: 0.25 });
  }, () => camAt(V(1.0, 1.65, -1.05), V(2.15, 1.5, 0.1), 24, 4, V(2.0, 1.5, 0.1)), { zm: { preset: 'slideFaces', slide: 0.25, dolly: 0 } });

  // ===== "So how did he survive?": he looks out at the city
  shot(48.7, 50.3, 'hosp', 'hosp', (tv) => { inBed(tv, { eyeOpen: 0.8, lookX: -0.5, lookY: 0.3, mouth: 'line' }); },
    () => camAt(V(-0.95, 1.55, 0.35), V(0.45, 1.15, -1.8), 22, 4, V(0, 0.9, -0.75)), { zm: { preset: 'pullReveal', dolly: -0.15 } });
  // "Even he doesn't know.": a small shake of the head
  shot(50.3, 51.7, 'hosp', 'hosp', (tv) => { inBed(tv, { eyeOpen: 0.8, brow: -0.3, lookX: 0.15 * Math.sin(tv * 5), mouth: 'flat' }); },
    () => camFace(alcH, 0.7, 0.25, 0.3, 26, 2.8), { zm: { preset: 'pushFace', dolly: 0 } });

  // ===== "Maybe he lay flat on the platform...": the dream: lying flat, holding on, falling quietly
  const DREAM_Y = (tv) => 120 - 6 * (tv - 51.7);
  shot(51.7, 53.55, 'tower', 'dream', (tv) => { hang(DREAM_Y(tv), 0, 'none', tv); lieDeck(alc, tv, { ...CALM, eyeOpen: 0.1 }); },
    () => { const c = K.c; return camAt(c.clone().add(V(0.2, 1.7, 0.75)), c.clone().add(V(0.05, 0, 0)), 24, 4, c); }, { zm: { preset: 'craneUp', crane: 0.3 } });
  // "...and rode it all the way down.": from the side, the platform riding down the glass
  shot(53.55, 55.4, 'tower', 'dream', (tv) => { hang(DREAM_Y(tv), 0, 'none', tv); lieDeck(alc, tv, { ...CALM, eyeOpen: 0.1 }); },
    () => { const c = K.c; return camAt(c.clone().add(V(2.7, 0.7, 2.7)), c.clone().add(V(0.2, -0.1, 0)), 24, 5, c); }, { zm: { preset: 'slideFaces', slide: 0.3, dolly: 0 } });

  // ===== "And the twist?": the training roof, the whiteboard: a platform, a figure lying flat
  const board29 = (tv, s = {}) => { const b = TR.BOARD; stand(instr, b.x + 0.95, b.z + 0.35, -Math.PI / 2 + 0.9, tv, 3, { ...JOY, mouthOpen: 0.3, ...s }); instr.set({ handR: 'point' }); instr.reach('R', V(b.x + 0.3, 1.42, b.z + 0.2)); };
  const class3 = (tv) => { stand(trainee, -0.9, 1.6, -2.4, tv, 4, { ...CALM, lookY: 0.1 }); stand(tr2, -1.7, 2.1, -2.6, tv, 5, { ...CALM }); stand(tr3, -0.3, 2.3, -2.7, tv, 6, { ...CALM }); };
  shot(55.4, 56.7, 'roof', 'roof', (tv) => { board29(tv); class3(tv); },
    () => camAt(V(TR.BOARD.x + 0.9, 1.55, TR.BOARD.z + 1.6), V(TR.BOARD.x + 0.1, 1.45, TR.BOARD.z), 26, 3, V(TR.BOARD.x, 1.45, TR.BOARD.z)), { zm: { preset: 'crashFace', dolly: 0 } });
  // "Window washers are taught exactly that.": the class on the roof, the city all round
  shot(56.7, 59.2, 'roof', 'roof', (tv) => { board29(tv, { mouthOpen: 0.4 }); class3(tv); },
    () => camAt(V(-3.3, 2.1, 3.3), V(-2.6, 1.2, -1.2), 22, 5, V(-2.6, 1.2, -1.2)), { zm: { preset: 'pullReveal', dolly: -0.2 } });   /* from the left of the class: the rig post hid the board and the instructor */
  // "If the platform falls...": the trainee on the training deck, the instructor points
  shot(59.2, 60.7, 'roof', 'roof', (tv) => {
    const w = tplat.localToWorld(V(-0.2, 0, 0)); stand(trainee, w.x, w.z, 0, tv, 4, { ...CALM, lookX: 0.4 }, w.y);
    trainee.set({ handR: 'grip', handL: 'grip' }); trainee.reach('R', tplat.localToWorld(V(-0.45, PF.RAIL_Y + 0.02, PF.OUT_Z - 0.01))); trainee.reach('L', tplat.localToWorld(V(0.05, PF.RAIL_Y + 0.02, PF.OUT_Z - 0.01)));
    stand(instr, 1.6, 1.3, -Math.PI / 2 - 0.5, tv, 3, { ...JOY, mouthOpen: 0.35 }); instr.set({ handR: 'point' }); instr.reach('R', instr.point('chest').add(V(-0.45, 0.05, -0.3)));
  }, () => camAt(V(1.0, 3.6, 4.2), V(0.6, 1.1, 0.5), 22, 5, V(0.4, 1.2, 0.3)), { zm: { preset: 'craneDown', crane: -0.3 } });   /* aimed between the trainee and the instructor: he was cut off at the right edge */
  // "...lie down and hold on.": flat on the deck, both hands holding the edges; the instructor checks
  shot(60.7, 62.35, 'roof', 'roof', (tv) => {
    lieFlat(trainee, tplat.localToWorld(V(-0.95, 0.15, 0.0)), tv, { ...CALM, eyeOpen: 0.7, lookY: 0.3 }, (c) => { const lc = tplat.worldToLocal(c.clone()); return [tplat.localToWorld(V(lc.x + 0.32, 0.14, PF.OUT_Z - 0.02)), tplat.localToWorld(V(lc.x + 0.32, 0.04, PF.IN_Z + 0.02))]; });
    const c = trainee.point('chest'); kneel(instr, c.x + 0.3, c.z + 0.95, Math.PI, tv, 3, { ...JOY, mouthOpen: 0.2, lookY: -0.5 }, 0); instr.set({ handR: 'grip' }); instr.reach('R', tplat.localToWorld(V(tplat.worldToLocal(c.clone()).x + 0.3, PF.RAIL_Y + 0.02, PF.OUT_Z)));
  }, () => { const f = K.face; return camAt(f.clone().add(V(0.4, 0.9, -1.3)), f.clone().add(V(0.3, 0.25, 0.3)), 21, 3, f); } /* lower, further and wider: the instructor's head was cut at the top */, { zm: { preset: 'pushFace', dolly: 0 } });

  // ===== "Would you work forty-seven floors up?": up on the glass, a washer looks out over the city
  shot(62.35, 64.65, 'tower', 'high', (tv) => { hang(TW.PY); atRail(trainee, tv, { ...JOY, mouthOpen: 0.25, lookY: 0.15 }, -0.3); },
    () => { const f = K.face; return camAt(V(f.x + 0.9, f.y + 0.25, f.z + 1.6), f.clone().add(V(0.1, -0.15, 0)), 24, 3, f); }, { zm: { preset: 'pullReveal', dolly: -0.25 } });
  // "Tell me below.": Alcides in his bed by the tree, a smile
  shot(64.65, 65.8, 'hosp', 'hospX', (tv) => { inBed(tv, { ...JOY, eyeOpen: 0.9, mouthOpen: 0.3, lookX: 0.3, lookY: 0.2 }); },
    () => camAt(V(-0.7, 1.6, 0.6), V(-0.2, 1.0, -0.6), 24, 3, V(0, 0.95, -0.6)), { zm: { preset: 'slideFaces', slide: 0.3, dolly: 0 } });

  // ===== "Because this is the true story of...": back up on the glass, at the rail, blending into the hook framing (loop)
  const ENDK0 = 65.8;
  shot(65.8, DURATION - O + 0.01, 'tower', 'high', (tv) => hookCast(tv, TW.PY, { ...TENSE, worry: 0.3, lookY: -0.55, lookX: 0.1 }),
    (tv) => { const h = hookCam(), w = ease(clamp01((tv - ENDK0) / 2.2)), f = K.face; const a = { pos: V(f.x + 2.6, f.y + 0.4, f.z + 3.4), look: f.clone().add(V(0.4, -0.5, -0.4)) }; return { pos: lv(a.pos, h.pos, w), look: lv(a.look, h.look, w), lens: lerp(22, h.lens, w), focus: f, fstop: 3.2 }; }, { zm: 'still' });

  const CARDS = [[7.45, 9.1, 'DECEMBER 2007'], [14.9, 16.95, 'ALMOST 500 FEET'], [25.45, 27.0, '47 FLOORS'], [40.4, 41.75, '9 OPERATIONS'], [42.55, 43.7, 'CHRISTMAS DAY'], [55.55, 56.65, 'THE TWIST']];
  const LOWER = [{ s: 3.7, e: 7.1, text: 'ALCIDES MORENO', sub: 'NEW YORK CITY' }];

  return ctx.finish({
    SETS, PROPS, LIGHTS, CARDS, LOWER,
    reset: () => {
      wreck.visible = false; van.visible = false; engine.visible = false; dust.visible = false; tower.userData.folk.forEach((e) => { e.visible = true; });
      plat.rotation.set(0, 0, 0); HU.foot.visible = false; cast.visible = true;
    },
  });
}
