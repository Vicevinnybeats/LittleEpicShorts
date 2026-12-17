// Day 7 RE-HOOK REMAKE (ep7r, scorecard): ep7.js + edit list (cut the setup line, true re-hooks with their own
// shots) + look v2. Old shot times stay; renderAt maps the new timeline onto them (ep7r_edl.js).
// Day 7 (~77 s): "A rock from space crashed through her roof... and hit her." Ann Hodges, Sylacauga, Alabama,
// 30 Nov 1954: napping on the couch, a meteorite smashes through the ceiling, bounces off the radio and bruises her
// hip. Police, reporters, the Air Force; it's real. Her landlady sues, Ann pays $500 to keep it, nobody buys it, she
// gives it to a museum; a farmer finds a smaller piece, sells it and buys a car. No skin/bruise shown, no logos,
// no insignia. 3D toon rigs (person.js), sets (sets_ep7.js). Camera: Zelva layer (zcam.js). Shot times are VOICE times.
import * as THREE from 'three';
THREE.ColorManagement.enabled = false;
import { PAL } from './draw.js';
import { SCENE_U } from './layer.js';
import { makePost } from './post.js';
import { makePerson } from './person.js';
import { LIGHT_U, tmesh, G, rbox } from './toon.js';
import { makeSky2 } from './sets_ep2.js';
import { zelvaMove } from './zcam.js';
import { makeLivingRoom, ROOM, makeTown, makeLawOffice, makeMuseum7, makeFarm, makeRock, makeDust, makeNewspaper } from './sets_ep7.js';
import { part } from './layer.js';
import { txt } from './sets_ep3.js';

const W = 1080, H = 1920;
const O = 0.3;
import { EDL, n2o, o2n, NEW_DUR } from './ep7r_edl.js';
const DURATION = 77.6; // old timeline
export { NEW_DUR as DURATION };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const ease = (x) => (x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x));
const expoOut = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(2, -10 * x));
const lerp = (a, b, s) => a + (b - a) * s;
const lv = (a, b, s) => a.clone().lerp(b, s);
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const bump = (t, c, w) => Math.max(0, 1 - Math.abs(t - c) / w);

const DAYSKY = ['#f4dcae', '#9ccbe0', '#5a8cc0'];
const LIGHTS = {
  day: { key: [0.5, 0.75, 0.5], keyC: [1, 0.93, 0.8], shade: [0.5, 0.52, 0.64], rim: [1, 0.92, 0.8], fog: '#cfe0ea', dens: 0.0025, tint: [1, 1, 1], sky: DAYSKY, sun: [0.4, 0.45, -0.7] },
  high: { key: [0.5, 0.8, 0.3], keyC: [1, 0.95, 0.85], shade: [0.48, 0.52, 0.66], rim: [1, 0.8, 0.6], fog: '#a8cce8', dens: 0.0012, tint: [1, 1, 1], sky: ['#a8cce8', '#3a6aa8', '#0c1a3a'], sun: [0.4, 0.3, -0.7] },
  room: { key: [0.55, 0.75, 0.6], keyC: [1, 0.9, 0.76], shade: [0.52, 0.46, 0.5], rim: [1, 0.88, 0.7], fog: '#3a3028', dens: 0.015, tint: [1, 1, 1], clear: '#3a3028' },
  roomHit: { key: [0.3, 0.9, 0.2], keyC: [1, 0.86, 0.7], shade: [0.48, 0.44, 0.48], rim: [1, 0.8, 0.6], fog: '#5a5046', dens: 0.03, tint: [1, 1, 1], clear: '#5a5046' },
  office: { key: [0.5, 0.8, 0.4], keyC: [1, 0.92, 0.78], shade: [0.46, 0.44, 0.5], rim: [1, 0.9, 0.75], fog: '#2a2622', dens: 0.02, tint: [1, 1, 1], clear: '#2a2622' },
  museum: { key: [0.2, 0.9, 0.4], keyC: [1, 0.94, 0.82], shade: [0.42, 0.4, 0.48], rim: [1, 0.9, 0.75], fog: '#2a2026', dens: 0.02, tint: [1, 1, 1], clear: '#2a2026' },
  farm: { key: [0.6, 0.7, 0.4], keyC: [1, 0.95, 0.84], shade: [0.52, 0.54, 0.66], rim: [1, 0.95, 0.85], fog: '#d4e2ea', dens: 0.002, tint: [1, 1, 1], sky: ['#f2e4c4', '#a8d0e4', '#5a90c4'], sun: [0.6, 0.35, -0.6] },
};

export async function init(canvasEl, words) {
  const renderer = new THREE.WebGLRenderer({ canvas: canvasEl, antialias: false, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1); renderer.setSize(W, H, false);
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, W / H, 0.02, 9000);
  await document.fonts.load('900 100px Poppins');
  const sky = makeSky2(); sky.scale.setScalar(2.6); scene.add(sky);

  // ---------- sets ----------
  const room = makeLivingRoom(), town = makeTown(), law = makeLawOffice(), museum = makeMuseum7(), farm = makeFarm();
  [room, town, law, museum, farm].forEach((g) => scene.add(g));
  const SETS = { room: [room], town: [town], law: [law], museum: [museum], farm: [farm] };
  const ALL = [room, town, law, museum, farm];
  const RU = room.userData, TU = town.userData, LU = law.userData;
  const CHAIR_Z = -0.25; LU.chairs.forEach((c) => { c.position.z = CHAIR_Z; });
  const LINE_DROP = 0.2; // the yard's clothes line hangs lower here so Ann's hands really reach it
  town.traverse((o) => { if (o.isLine) { const a = o.geometry.attributes.position; if (a.count === 3 && Math.abs(a.getZ(0) + 3) < 0.01) { for (let i = 0; i < 3; i++) a.setY(i, a.getY(i) - LINE_DROP); a.needsUpdate = true; } }
    else if (o.isMesh && Math.abs(o.position.z + 3) < 0.01 && Math.abs(o.position.y - 1.62) < 0.01) o.position.y -= LINE_DROP; });
  town.updateMatrixWorld(true);
  const HOLE_W = new THREE.Vector3(); TU.roofHole.getWorldPosition(HOLE_W);
  // props that move between sets
  const hr = makeRock(7, 0.1); scene.add(hr); // the rock she holds / on tables
  const roofDust = makeDust(30, 21); roofDust.scale.setScalar(2.2); scene.add(roofDust);
  const paper = makeNewspaper(); scene.add(paper);
  const box = tmesh(rbox(0.42, 0.3, 0.32, 0.03), '#a8864e', { outline: 0.6 }); scene.add(box);
  const cams = [0, 1].map(() => { const c = new THREE.Group(); c.add(tmesh(rbox(0.16, 0.12, 0.1, 0.02), '#1d1d20', { outline: 0.4 })); const r = tmesh(new THREE.CylinderGeometry(0.09, 0.03, 0.06, 16, 1, true), '#d8dce0', { outline: 0.3 }); r.rotation.x = Math.PI / 2; r.position.set(0.05, 0.09, 0.05); c.add(r); const b = new THREE.Mesh(G.sphere(0.03, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffffff' })); b.position.set(0.05, 0.09, 0.07); c.add(b); c.userData.bulb = b; scene.add(c); return c; });
  const sale = part(-0.3, -0.2, 0.3, 0.2, 400, (c) => { c.fillStyle = '#f6efdc'; c.fillRect(-0.3, -0.2, 0.6, 0.4); c.strokeStyle = '#c8322c'; c.lineWidth = 0.02; c.strokeRect(-0.28, -0.18, 0.56, 0.36); txt(c, 'FOR SALE', 0, 0.06, 0.11, '#c8322c'); txt(c, 'SPACE ROCK', 0, -0.08, 0.07, '#2a2426'); }, { fog: 0.3 });
  scene.add(sale);
  const saleStand = tmesh(rbox(0.6, 0.06, 0.45, 0.02), '#6a4028', { outline: 0.5 }); scene.add(saleStand);
  const sparkle = new THREE.Mesh(G.sphere(0.25, 14, 10), new THREE.MeshBasicMaterial({ color: '#fff2c8', transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); scene.add(sparkle);

  // ---------- people ----------
  const ann = makePerson('ann'), annC = makePerson('annCoat'), lady = makePerson('landlady');
  const cop = makePerson('cop'), rp1 = makePerson('reporter'), rp2 = makePerson('reporter2');
  const af1 = makePerson('airman'), af2 = makePerson('airman2'), doc = makePerson('doctor'), lw = makePerson('lawyer'), fm = makePerson('farmer');
  const PEOPLE = { ann, annC, lady, cop, rp1, rp2, af1, af2, doc, lw, fm };
  Object.values(PEOPLE).forEach((p) => { p.root.rotation.order = 'YXZ'; scene.add(p.root); });
  const DEF = { walk: 0, walkAmt: 0, yaw: 0, pitch: 0, roll: 0, lookX: 0, lookY: 0, eyeOpen: 1, blink: 0, brow: 0, worry: 0, mouth: 'line', mouthOpen: 0, sit: 0, knee: null, crossR: 0, crossL: 0, armR: 0, armL: 0, elbowR: 0, elbowL: 0, talk: 0, shock: 0, bodyYaw: 0, hunch: 0, noBrows: 0, hatOff: 0 };
  const place = (p, x, y, z, ry = 0, rx = 0, rz = 0) => { p.root.visible = true; p.root.position.set(x, y, z); p.root.rotation.set(rx, ry, rz); };
  const placeC = (p, C, rx, ry, rz = 0) => { p.root.visible = true; p.root.rotation.set(rx, ry, rz); p.root.updateMatrixWorld(true); const off = V(0, 1.1, 0).applyEuler(p.root.rotation); p.root.position.copy(C).sub(off); };
  const blinkAt = (tv, seed) => { const ph = (tv + seed * 1.37) % 3.3; return bump(ph, 0.1, 0.08); };
  const front = (p, d, side = 0, up = 0) => { const a = p.root.rotation.y; return p.point('face').add(V(Math.sin(a) * d + Math.cos(a) * side, up, Math.cos(a) * d - Math.sin(a) * side)); };
  const face = (p) => p.point('face'), chest = (p) => p.point('chest');
  const hands = (p) => p.point('handR').lerp(p.point('handL'), 0.5);
  const HOLD = { armR: 0.75, armL: 0.75, elbowR: 1.45, elbowL: 1.45, crossR: 0.42, crossL: 0.42 };
  const HIP = { armR: 0.25, elbowR: 1.7, crossR: -0.25 }; // right hand on her hip
  const rotY = (p, v) => v.applyAxisAngle(V(0, 1, 0), p.root.rotation.y);
  const hipPt = (p) => chest(p).add(rotY(p, V(-0.22, -0.25, -0.08))); // outside of the right hip (torso radius ~0.19 + palm)
  const handHip = (p) => p.reach('R', hipPt(p)); // the palm really rests on the hip
  const fwdOf = (p) => rotY(p, V(0, 0, 1)), rightOf = (p) => rotY(p, V(-1, 0, 0));
  // both palms on the sides of a held object (rock radius ~0.1 m)
  const holdAt = (p, pos, half = 0.12) => { const r = rightOf(p); p.reach('R', pos.clone().addScaledVector(r, half)); p.reach('L', pos.clone().addScaledVector(r, -half)); };
  const rockFront = (p, d, dy) => chest(p).addScaledVector(fwdOf(p), d).add(V(0, dy, 0));
  const lineY = (x) => (x < 8.5 ? lerp(2.1, 1.9, (x - 5.5) / 3) : lerp(1.9, 2.1, (x - 8.5) / 3)) - LINE_DROP; // the yard's clothes line (sets_ep4 makeYard)
  const pinLine = (p) => { const x = p.root.position.x; p.reach('R', V(x - 0.2, lineY(x - 0.2) - 0.03, -3.0)); p.reach('L', V(x + 0.2, lineY(x + 0.2) - 0.03, -3.0)); };

  // ---------- Ann on the couch ----------
  const LIE_C = V(-0.42, 0.74, -1.98);
  const lieAnn = (s = {}) => { placeC(ann, LIE_C, -Math.PI / 2, Math.PI / 2); ann.root.rotateY(0.35); ann.set({ eyeOpen: 0, armR: 0, armL: 0, elbowR: 0.1, elbowL: 0.1, ...s }); RU.quilt.visible = true; RU.quilt.position.set(0.22, 0.76, -1.96); RU.quilt.rotation.set(0, 0, 0.03); };
  const sitAnn = (tv, s = {}) => { place(ann, -0.15, 0, -1.95, 0); ann.set({ sit: 1, blink: blinkAt(tv, 3), ...s }); ann.sitOn(COUCH_TOP); if (s.armR === HIP.armR && s.crossR === HIP.crossR) handHip(ann); };
  const COUCH_TOP = 0.54, CHAIR_TOP = 0.5, BOSS_TOP = 0.53; // seat tops (sets_ep7: couch cushion, client chairs, lawyer's chair)

  // ---------- meteor paths ----------
  const D = V(0.42, -0.82, 0.38).normalize();
  const aim = (m, pos, dir, sc) => { m.visible = true; m.position.copy(pos); m.scale.setScalar(sc); m.lookAt(pos.clone().sub(dir)); };
  const HOOK_A = V(-150, 330, -140);

  const post = makePost(renderer, W, H);
  // LOOK v2 (owner 17 Dec): brighter, richer colour, soft vignette, stronger rim + soft highlight spots
  post.fin.uniforms.uExpo.value = 1.07; post.fin.uniforms.uSat.value = 1.15; post.fin.uniforms.uVig.value = 0.84;
  LIGHT_U.uRimAmt.value = 0.34; LIGHT_U.uGloss.value = 0.16;

  // ---------- captions, title cards ----------
  const chunks = []; let cur = [];
  for (const w of words) { cur.push(w); if (cur.length === 3 || /[.,!?:]$/.test(w.w)) { chunks.push(cur); cur = []; } }
  if (cur.length) chunks.push(cur);
  const capChunks = chunks.map((c, i) => ({ text: c.map((w) => w.w).join(' '), s: c[0].s + O, e: Math.min((chunks[i + 1] ? chunks[i + 1][0].s : c[c.length - 1].e + 0.6) + O, c[c.length - 1].e + O + 0.9) }));
  const CARDS = [
    [1.08, 2.85, 'THROUGH THE ROOF'], [3.92, 5.35, 'SHE LIVED'], [9.74, 11.6, 'NOVEMBER 1954'], [11.66, 12.8, 'AFTERNOON'], [20.84, 21.6, 'BANG!'],
    [32.48, 34.1, '8.5 POUNDS'], [36.08, 37.2, 'A HUGE BRUISE'], [37.24, 39.0, 'NOTHING BROKEN'], [41.9, 42.6, 'POLICE'], [42.62, 43.3, 'REPORTERS'],
    [43.34, 44.6, 'THE AIR FORCE'], [46.68, 47.6, "IT'S REAL"], [47.68, 49.0, 'A METEORITE!'], [49.56, 52.4, 'THE FIRST EVER'], [53.32, 55.2, 'THE LANDLADY'],
    [56.44, 58.1, 'SHE SUES!'], [59.24, 60.7, '$500'], [62.54, 63.7, 'THE TWIST'], [63.74, 65.7, 'NO BUYERS'], [65.72, 67.6, 'A MUSEUM'],
    [67.94, 70.0, 'A FARMER'], [70.66, 72.0, 'A NEW CAR'], [72.1, 74.5, 'WOULD YOU KEEP IT?'],
  ].map(([s, e, text]) => ({ s: o2n(s + O, 'start'), e: o2n(e + O, 'end'), text })).filter((c) => c.e - c.s > 0.3);
  const LOWER = [{ s: 12.85 + O, e: 15.9 + O, text: "ANN HODGES", sub: "HOUSEWIFE, SYLACAUGA, ALABAMA" }].map((l) => ({ ...l, s: o2n(l.s, 'start'), e: o2n(l.e, 'end') }));
  let capKey = '';
  function drawText(t) {
    const ch = capChunks.find((c) => t >= c.s && t < c.e);
    const cd = CARDS.find((c) => t >= c.s && t < c.e);
    const lo = LOWER.find((c) => t >= c.s && t < c.e);
    const pop = ch ? Math.min(1, (t - ch.s) / 0.12) : 1;
    const cpop = cd ? Math.min(1, (t - cd.s) / 0.16) : 1;
    const lpop = lo ? Math.min(1, (t - lo.s) / 0.3) : 1;
    const key = (ch ? ch.text + pop.toFixed(2) : '') + '|' + (cd ? cd.text + cpop.toFixed(2) : '') + '|' + (lo ? lo.text + lpop.toFixed(2) : '');
    if (key === capKey) return;
    capKey = key;
    const g = post.capCanvas.getContext('2d');
    g.clearRect(0, 0, W, H);
    g.lineJoin = 'round'; g.textAlign = 'center'; g.textBaseline = 'middle';
    if (ch) {
      const size = 92 * (1.15 - 0.15 * pop);
      g.font = `900 ${size}px Poppins`;
      const tx = ch.text.replace(/[.,:]$/, '').replace(/\.\.\.$/, '...');
      const k = Math.min(1, 980 / (g.measureText(tx).width + 20));
      g.save(); g.translate(W / 2, H * 0.78); g.scale(k, k);
      g.fillStyle = 'rgba(15,20,26,0.55)'; g.fillText(tx, 6, 9);
      g.lineWidth = 16; g.strokeStyle = PAL.ink; g.strokeText(tx, 0, 0);
      g.fillStyle = PAL.butter; g.fillText(tx, 0, 0);
      g.restore();
    }
    if (cd) {
      g.save(); g.translate(W / 2, H * 0.17); g.rotate(-0.035); const sc = 1.25 - 0.25 * expoOut(cpop); g.scale(sc, sc);
      g.font = '900 104px Poppins'; const w = g.measureText(cd.text).width;
      const k = Math.min(1, 900 / (w + 68)); g.scale(k, k);
      g.fillStyle = PAL.ink; g.fillRect(-w / 2 - 34, -72, w + 68, 144);
      g.fillStyle = PAL.tangerine; g.fillRect(-w / 2 - 34, 56, w + 68, 16);
      g.fillStyle = PAL.cream; g.fillText(cd.text, 0, 4);
      g.restore();
    }
    if (lo) {
      const x = 70 - (1 - expoOut(lpop)) * 400, y = H * 0.635;
      g.textAlign = 'left'; g.font = '900 64px Poppins'; const w = g.measureText(lo.text).width;
      g.fillStyle = PAL.ink; g.fillRect(x - 24, y - 52, w + 48, 104);
      g.fillStyle = PAL.tangerine; g.fillRect(x - 24, y - 52, 12, 104);
      g.fillStyle = PAL.cream; g.fillText(lo.text, x, y + 2);
      g.font = '900 36px Poppins'; const w2 = g.measureText(lo.sub).width;
      g.fillStyle = PAL.butter; g.fillRect(x - 24, y + 52, w2 + 48, 56); g.fillStyle = PAL.ink; g.fillText(lo.sub, x, y + 82);
      g.textAlign = 'center';
    }
    post.capTex.needsUpdate = true;
  }

  // ---------- shots ----------
  const S = [];
  const shot = (s, e, set, light, cast, cam, extra = {}) => S.push({ s, e, set, light, cast, cam, ...extra });
  let fade = 0, flashW = 0;

  // ===== HOOK "A rock from space": high in the sky, the burning rock races down past the camera (loops from the end)
  const hookPos = (k) => HOOK_A.clone().add(D.clone().multiplyScalar(k * 60));
  const hook = (tv, k) => { aim(TU.meteor, hookPos(k), D, 0.3); TU.meteor.userData.flicker(tv); };
  const hookCam = (k) => { const p = hookPos(k); return { pos: p.clone().add(V(-3.0, -3.2, 2.2)).add(D.clone().multiplyScalar(2.0 * k)), look: p.clone().add(V(0, 0.6, 0)), lens: 22, focus: p, fstop: 8 }; };
  shot(-1, 1.08, 'town', 'high', (tv, u) => hook(tv, 0.3 + 0.7 * u), (tv, u) => hookCam(0.3 + 0.7 * u), { zm: { preset: 'pushFace', dolly: 0 } });
  // "crashed through her roof...": from the lawn, the fireball dives into the roof, a burst of dust
  const IMP = 2.12;
  shot(1.08, 2.9, 'town', 'day', (tv, u) => {
    const k = clamp01((tv - 1.08) / (IMP - 1.08)); if (k < 1) { aim(TU.meteor, HOLE_W.clone().sub(D.clone().multiplyScalar(lerp(70, 0, k))), D, 0.35); TU.meteor.userData.flicker(tv); }
    TU.roofHole.visible = tv > IMP; roofDust.position.copy(HOLE_W); roofDust.userData.update(clamp01((tv - IMP) / 1.4), tv - IMP, -3); flashW = 0.35 * bump(tv, IMP + 0.03, 0.12);
  }, (tv, u) => ({ pos: lv(V(-7.5, 1.4, -2.5), V(-7.0, 1.6, -3.5), (1 - ease(u))), look: V(1.5, 4.6, -13.5), lens: 22, focus: HOLE_W, fstop: 5.6, shake: tv > IMP && tv < IMP + 0.4 ? 0.02 : 0 }), { zm: { preset: 'pullReveal' } });
  // "and hit her.": inside, the rock slams the quilt at her hip, dust, she jolts awake
  shot(2.9, 3.92, 'room', 'roomHit', (tv, u) => { RU.hole(true); lieAnn({ eyeOpen: 1.3, mouth: 'open', mouthOpen: 0.6, brow: 0.9 });
    hr.visible = true; hr.position.copy(lv(ROOM.RADIO_TOP, ROOM.HIP.clone().add(V(0, 0.27, 0.05)), clamp01((tv - 2.9) / 0.25))).add(V(0, 0.35 * Math.sin(Math.PI * clamp01((tv - 2.9) / 0.25)), 0)); RU.dust2.position.copy(ROOM.HIP); RU.dust2.userData.update(clamp01(0.3 + (tv - 3.15) / 1.2), tv - 3.15, -0.6); },
    (tv, u) => ({ pos: lv(V(0.3, 1.55, -0.35), V(0.2, 1.5, -0.55), ease(u)), look: V(-0.45, 0.76, -1.95), lens: 22, focus: ROOM.HIP, fstop: 3.2, shake: 0.01 * (1 - u) }), { zm: { preset: 'pushFace', dolly: 0 } });
  // "And she lived.": she sits up holding her hip, eyes wide, in the settling dust
  shot(3.92, 5.42, 'room', 'roomHit', (tv, u) => { RU.hole(true); sitAnn(tv, { ...HIP, eyeOpen: 1.25, mouth: 'open', mouthOpen: 0.35, brow: 0.8, lookX: 0.2, lookY: 0.3 }); hr.visible = true; hr.position.copy(ROOM.FLOOR_ROCK); RU.dust2.position.copy(ROOM.HIP); RU.dust2.userData.update(clamp01(0.4 + u * 0.5), 2, -0.6); },
    (tv, u) => { const f = face(ann); return { pos: front(ann, lerp(1.5, 1.2, (1 - ease(u))), 0.35, -0.1), look: f.clone().add(V(0, -0.15, 0)), lens: 24, focus: f, fstop: 2.8 }; }, { zm: { preset: 'pullReveal', dolly: 0, crane: 0 } });
  // ===== "Ann Hodges.": on her porch, a friendly wave (before it happened)
  shot(5.42, 6.64, 'town', 'day', (tv, u) => { place(ann, 0.8, 0.42, -10.5, 0.15); ann.set({ armR: 2.5, elbowR: 0.4 + 0.3 * Math.sin(tv * 9), crossR: -0.2, mouth: 'open', mouthOpen: 0.25, brow: 0.4, blink: blinkAt(tv, 1) }); },
    (tv, u) => { const f = face(ann); return { pos: front(ann, lerp(3.4, 2.9, ease(u)), -0.6, -0.4), look: f.clone().add(V(0, -0.35, 0)), lens: 24, focus: f, fstop: 3.5 }; }, { zm: { preset: 'drift' } });
  // "A housewife...": pinning laundry on the line in the yard
  shot(6.64, 8.0, 'town', 'day', (tv, u) => { place(ann, 7.1, 0, -3.28, 0); ann.set({ armR: 2.4, armL: 2.3, elbowR: 0.6, elbowL: 0.7, crossR: 0.1, crossL: 0.1, lookY: 0.5, mouth: 'line', blink: blinkAt(tv, 2) }); pinLine(ann); },
    (tv, u) => { const f = face(ann); return { pos: lv(V(6.2, 1.4, -1.0), V(6.5, 1.45, -1.4), ease(u)), look: f.clone().add(V(0, 0.1, 0)), lens: 24, focus: f, fstop: 3.2 }; }, { zm: { preset: 'drift', dir: -1 } });
  // "...in a small town in Alabama.": the crane rises over the yard, neighbours, the forest
  shot(8.0, 9.6, 'town', 'day', (tv, u) => { place(ann, 8.1, 0, -3.28, 0); ann.set({ armR: 2.4, armL: 2.3, elbowR: 0.6, elbowL: 0.7 }); pinLine(ann); },
    (tv, u) => ({ pos: lv(V(-6, 6, 22), V(-12, 16, 34), ease(u)), look: V(0, 2.5, -10), lens: 22, focus: V(0, 2, -10), fstop: 8 }), { zm: { preset: 'craneUp', crane: 0.15 } });
  // ===== "November 1954.": the wall calendar
  shot(9.6, 11.66, 'room', 'room', (tv, u) => { lieAnn(); },
    (tv, u) => ({ pos: lv(V(2.1, 1.45, -1.55), V(2.3, 1.5, -1.75), ease(u)), look: V(2.55, 1.5, -2.6), lens: 28, focus: V(2.55, 1.5, -2.6), fstop: 3.5 }), { zm: { preset: 'drift' } });
  // "Afternoon.": the clock over the couch, quarter to two
  shot(11.66, 12.82, 'room', 'room', (tv, u) => { lieAnn(); RU.clock(1.74 + u * 0.01); },
    (tv, u) => ({ pos: lv(V(0.6, 1.7, -1.1), V(0.45, 1.8, -1.35), ease(u)), look: V(0, 1.95, -2.57), lens: 26, focus: V(0, 2.0, -2.57), fstop: 3 }), { zm: { preset: 'pushFace', dolly: 0 } });
  // "She's taking a nap on the couch,": the cosy room, radio glowing
  shot(12.82, 14.3, 'room', 'room', (tv, u) => { lieAnn(); },
    (tv, u) => ({ pos: lv(V(1.8, 1.5, 1.6), V(1.4, 1.4, 1.2), (1 - ease(u))), look: V(0, 0.8, -2.0), lens: 22, focus: LIE_C, fstop: 4 }), { zm: { preset: 'pullReveal', dolly: 0, crane: 0 } });
  // "under a blanket.": close on her sleeping face and the patchwork quilt
  shot(14.3, 16.02, 'room', 'room', (tv, u) => { lieAnn({ mouth: 'line', worry: -0.2 }); },
    (tv, u) => { const f = face(ann); return { pos: f.clone().add(V(lerp(0.75, 0.6, ease(u)), 0.45, 0.75)), look: f.clone().add(V(0.25, -0.05, 0)), lens: 26, focus: f, fstop: 2.4 }; }, { zm: { preset: 'pushFace', dolly: 0 } });
  // ===== "Across town, people": neighbours on the road stop and look up
  const SKY_A = V(-200, 150, -260), SKY_B = V(140, 80, -240);
  const streak = (tv, k) => { const d = SKY_B.clone().sub(SKY_A).normalize(); aim(TU.meteor, lv(SKY_A, SKY_B, k), d, 10); TU.meteor.userData.flicker(tv); };
  shot(16.02, 17.5, 'town', 'day', (tv, u) => { TU.crowd.visible = true; TU.crowd.children.forEach((c) => { if (c.position.z < 9.1 && c.position.x > -2.4 && c.position.x < 1.2) c.visible = false; }); /* no giant extra right in the lens */ streak(tv, 0.1 + 0.15 * u); place(rp2, -1.2, 0, 9.2, Math.PI + 0.3); rp2.set({ armR: 2.6, elbowR: 0.1, crossR: 0.1, lookY: 0.9, lookX: 0.3, mouth: 'open', mouthOpen: 0.4, brow: 0.9 }); place(doc, 0.4, 0, 9.6, Math.PI - 0.2); doc.set({ lookY: 0.55, mouth: 'o', mouthOpen: 0.4, brow: 0.8, armL: 0.6, elbowL: 1.4 }); },
    (tv, u) => { const f = face(rp2); return { pos: lv(V(-0.6, 0.85, 6.0), V(-0.5, 0.9, 6.6), ease(u)), look: V(-0.3, 2.3, 9.6), lens: 20, focus: f, fstop: 5 }; }, { zm: { preset: 'slideFaces', slide: 0.25, aim: 0.8 } });
  // "see a bright light streak across the sky.": low on the road, the fireball crosses over the rooftops
  shot(17.5, 20.28, 'town', 'day', (tv, u) => { TU.crowd.visible = true; streak(tv, 0.25 + 0.55 * u); place(rp2, -1.2, 0, 9.2, Math.PI + 0.3); rp2.set({ armR: 2.6, elbowR: 0.1, crossR: 0.1, lookY: 0.9 }); },
    (tv, u) => ({ pos: V(-0.6, 1.0, 12.5), look: lv(V(-40, 40, -250), lv(SKY_A, SKY_B, 0.25 + 0.55 * u), 0.75), lens: 20, focus: 200, fstop: 8 }), { zm: { preset: 'pullReveal', dolly: 0, crane: 0 } });
  // ===== "Then...": silence, she sleeps
  shot(20.28, 20.84, 'room', 'room', (tv, u) => { lieAnn(); },
    (tv, u) => { const f = face(ann); return { pos: f.clone().add(V(0.55, 0.35, 0.55)), look: f, lens: 30, focus: f, fstop: 2.2 }; }, { zm: 'still' });
  // "bang.": the ceiling bursts, white flash, shake
  const BANG = 20.88;
  shot(20.84, 21.6, 'room', 'roomHit', (tv, u) => { RU.hole(tv > BANG); lieAnn(); RU.dust.position.copy(ROOM.HOLE).add(V(0, -0.15, 0)); RU.dust.userData.update(clamp01((tv - BANG) / 1.6), tv - BANG, -2.6); flashW = 0.5 * bump(tv, BANG + 0.02, 0.12); },
    (tv, u) => ({ pos: V(0.6, 1.1, -0.6), look: ROOM.HOLE, lens: 20, focus: ROOM.HOLE, fstop: 4, shake: tv > BANG ? 0.025 : 0 }), { zm: { preset: 'crashFace', dolly: 0 } });
  // "A black rock smashes through her ceiling.": slow motion, the glowing rock drops through the dust and plaster
  shot(21.6, 24.16, 'room', 'roomHit', (tv, u) => { RU.hole(true); lieAnn(); const k = clamp01((tv - 21.6) / 2.6); RU.rock.visible = true; RU.rock.position.copy(lv(ROOM.HOLE.clone().add(V(0, -0.1, 0)), ROOM.RADIO_TOP.clone().add(V(0, 0.1, 0)), k)); RU.rock.rotation.set(tv * 2, tv * 1.4, 0); RU.fire.material.opacity = 0.35 * (1 - k);
      RU.dust.position.copy(ROOM.HOLE).add(V(0, -0.15, 0)); RU.dust.userData.update(clamp01(0.15 + (tv - 21.6) / 6), 0.3 + (tv - 21.6) * 0.25, -2.6); },
    (tv, u) => ({ pos: lv(V(2.4, 0.9, -0.9), V(2.3, 1.0, -1.1), ease(u)), look: lv(V(1.55, 2.2, -2.15), V(1.55, 1.3, -2.15), ease(u)), lens: 22, focus: lv(ROOM.HOLE, ROOM.RADIO_TOP, u), fstop: 3.2 }), { zm: { preset: 'followFall', crane: -0.2 } });
  // "It bounces off the big radio...": it hits the cabinet top, the dial flickers, the rock pops up toward her
  const RAD = 24.62;
  shot(24.16, 25.98, 'room', 'roomHit', (tv, u) => { RU.hole(true); lieAnn(); RU.dent.visible = tv > RAD; RU.rock.visible = true;
      if (tv < RAD) RU.rock.position.copy(lv(ROOM.RADIO_TOP.clone().add(V(0, 0.35, 0)), ROOM.RADIO_TOP.clone().add(V(0, 0.08, 0)), clamp01((tv - 24.16) / (RAD - 24.16))));
      else { const k = clamp01((tv - RAD) / 1.3); RU.rock.position.copy(lv(ROOM.RADIO_TOP.clone().add(V(0, 0.08, 0)), V(0.9, 1.0, -2.0), k)).add(V(0, 0.45 * Math.sin(Math.PI * k), 0)); }
      RU.rock.rotation.set(tv * 3, tv * 2, 0); RU.dust2.position.copy(ROOM.RADIO_TOP); RU.dust2.userData.update(0, tv - RAD, -1.0); flashW = 0.2 * bump(tv, RAD + 0.02, 0.1); },
    (tv, u) => ({ pos: lv(V(2.3, 1.3, -0.55), V(2.2, 1.25, -0.8), ease(u)), look: V(1.35, 0.95, -2.15), lens: 24, focus: ROOM.RADIO_TOP, fstop: 3, shake: tv > RAD && tv < RAD + 0.3 ? 0.015 : 0 }), { zm: { preset: 'drift', hand: 1.4 } });
  // "and slams into her hip.": the rock lands on the quilt at her hip, she jolts
  const HIT = 26.95;
  shot(25.98, 27.94, 'room', 'roomHit', (tv, u) => { RU.hole(true); const hit = tv > HIT; lieAnn(hit ? { eyeOpen: 1.3, mouth: 'open', mouthOpen: 0.6, brow: 0.9 } : {}); RU.rock.visible = true;
      const k = clamp01((tv - 25.98) / (HIT - 25.98)); RU.rock.position.copy(lv(V(0.9, 1.0, -2.0), ROOM.HIP.clone().add(V(0, 0.27, 0.05)), k)).add(V(0, 0.25 * Math.sin(Math.PI * k), 0)); RU.rock.rotation.set(tv * 3, tv * 2, 0);
      if (hit) { RU.quilt.position.y += 0.03 * Math.sin((tv - HIT) * 40) * Math.exp(-(tv - HIT) * 6); RU.dust2.position.copy(ROOM.HIP); RU.dust2.userData.update(clamp01((tv - HIT) / 1.2), tv - HIT, -0.6); }
      flashW = 0.25 * bump(tv, HIT + 0.02, 0.1); },
    (tv, u) => ({ pos: lv(V(0.3, 1.55, -0.35), V(0.2, 1.5, -0.55), ease(u)), look: V(-0.5, 0.76, -1.95), lens: 22, focus: ROOM.HIP, fstop: 3, shake: tv > HIT && tv < HIT + 0.35 ? 0.02 : 0 }), { zm: { preset: 'pushFace', dolly: 0 } });
  // "She wakes up in a cloud of dust.": sitting up, coughing, hand on her hip
  shot(27.94, 29.86, 'room', 'roomHit', (tv, u) => { RU.hole(true); sitAnn(tv, { ...HIP, armL: 1.6, elbowL: 2.2, crossL: 0.5, eyeOpen: 0.7 + 0.4 * u, mouth: 'o', mouthOpen: 0.4 + 0.2 * Math.abs(Math.sin(tv * 7)), brow: 0.6, worry: 0.6, pitch: 0.1 * Math.sin(tv * 7) }); hr.visible = true; hr.position.copy(ROOM.FLOOR_ROCK);
      RU.dust2.position.copy(chest(ann)).add(V(0.3, 0, 0.3)); RU.dust2.userData.update(clamp01(0.7 + u * 0.25), 2, -0.6); RU.dust.position.copy(V(0.6, 1.4, -1.6)); RU.dust.userData.update(clamp01(0.3 + u * 0.4), 0, -2); },
    (tv, u) => { const f = face(ann); return { pos: front(ann, lerp(1.6, 1.3, (1 - ease(u))), -0.4, 0.0), look: f.clone().add(V(0, -0.2, 0)), lens: 24, focus: f, fstop: 2.8 }; }, { zm: { preset: 'pullReveal', dolly: 0, crane: 0 } });
  // "A hole in the roof.": looking up past her at the broken ceiling and the sky
  shot(29.86, 31.06, 'room', 'room', (tv, u) => { RU.hole(true); place(ann, 0.35, 0, -1.3, 2.19); ann.set({ lookY: 1, pitch: -0.3, mouth: 'o', mouthOpen: 0.35, brow: 0.8, ...HIP }); handHip(ann); },
    (tv, u) => ({ pos: lv(V(0.95, 0.95, -0.25), V(1.0, 1.0, -0.45), ease(u)), look: ROOM.HOLE, lens: 20, focus: ROOM.HOLE, fstop: 5 }), { zm: { preset: 'groundLookUp', crane: 0 } });
  // "A rock on the floor.": close on the black rock on the rug, a last wisp of dust
  shot(31.06, 32.48, 'room', 'room', (tv, u) => { RU.hole(true); hr.visible = true; hr.position.copy(ROOM.FLOOR_ROCK).add(V(0, 0.03, 0)); hr.rotation.set(0.3, 0.8, 0); place(ann, 0.2, 0, -0.1, Math.PI); ann.set({ ...HIP }); handHip(ann); RU.dust2.position.copy(ROOM.FLOOR_ROCK); RU.dust2.userData.update(clamp01(0.6 + u * 0.3), 0, -0.1); },
    (tv, u) => ({ pos: ROOM.FLOOR_ROCK.clone().add(V(lerp(0.5, 0.42, ease(u)), 0.22, lerp(0.55, 0.45, ease(u)))), look: ROOM.FLOOR_ROCK.clone().add(V(-0.05, 0.05, -0.1)), lens: 28, focus: ROOM.FLOOR_ROCK, fstop: 2.2 }), { zm: { preset: 'pushFace', dolly: 0 } });
  // "Eight and a half pounds.": she lifts it with both hands - heavy
  shot(32.48, 34.18, 'room', 'room', (tv, u) => { RU.hole(true); place(ann, 0.3, 0, -0.12, 0.2); ann.set({ ...HOLD, armR: 0.55, armL: 0.55, elbowR: 1.2, elbowL: 1.2, hunch: 0.3, pitch: 0.25, lookY: -0.5, brow: 0.7, mouth: 'o', mouthOpen: 0.35, eyeOpen: 1.15 }); hr.visible = true; hr.position.copy(rockFront(ann, 0.26, -0.22)); holdAt(ann, hr.position, 0.11); },
    (tv, u) => { const f = face(ann); return { pos: front(ann, lerp(1.8, 1.5, ease(u)), 0.3, -0.2), look: f.clone().add(V(0, -0.22, 0)), lens: 24, focus: f, fstop: 2.8 }; }, { zm: { preset: 'drift' } });
  // "Her side turns black and blue.": she winces, hand pressed on her hip
  shot(34.18, 36.08, 'room', 'room', (tv, u) => { RU.hole(true); place(ann, 0.0, 0, -0.15, 0.35); ann.set({ ...HIP, armL: 0.3, elbowL: 1.5, crossL: 0.6, worry: 0.9, brow: -0.2, mouth: 'o', mouthOpen: 0.25, eyeOpen: 0.6, hunch: 0.25, roll: 0.08, blink: blinkAt(tv, 4) }); handHip(ann); },
    (tv, u) => { const c = chest(ann); return { pos: c.clone().add(V(lerp(0.9, 0.75, (1 - ease(u))), 0.15, lerp(1.6, 1.35, (1 - ease(u))))), look: c.clone().add(V(0, 0.05, 0)), lens: 24, focus: c, fstop: 2.8 }; }, { zm: { preset: 'pullReveal', dolly: 0, crane: 0 } });
  const docTouch = () => doc.reach('R', chest(ann).add(rotY(ann, V(0.21, 0.04, -0.08)))); // his palm on her left upper arm
  // "A huge bruise.": the doctor checks her (she sits on the couch, hand on her hip)
  shot(36.08, 37.24, 'room', 'room', (tv, u) => { RU.hole(true); sitAnn(tv, { ...HIP, worry: 0.6, mouth: 'o', mouthOpen: 0.2, lookX: 0.5 }); place(doc, 0.37, 0, -1.47, -2.4); doc.set({ hunch: 0.4, pitch: 0.3, armR: 0.9, elbowR: 0.8, crossR: 0.2, lookY: -0.4, brow: 0.5, mouth: 'line', blink: blinkAt(tv, 6) }); docTouch(); },
    (tv, u) => { const f = face(ann); return { pos: lv(V(-0.9, 1.3, -0.2), V(-0.75, 1.25, -0.45), ease(u)), look: lv(f, face(doc), 0.5).add(V(0, -0.2, 0)), lens: 22, focus: f, fstop: 3.2 }; }, { zm: { preset: 'pushFace', dolly: 0 } });
  // "But nothing broken.": relief - she smiles, the doctor nods
  shot(37.24, 39.08, 'room', 'room', (tv, u) => { RU.hole(true); sitAnn(tv, { armR: 0.3, elbowR: 0.9, mouth: 'open', mouthOpen: 0.3, brow: 0.5, lookX: 0.5, lookY: 0.2 }); place(doc, 0.37, 0, -1.47, -2.4); doc.set({ hunch: 0.3, pitch: 0.2 + 0.12 * Math.sin(tv * 8) * bump(u, 0.4, 0.4), armR: 0.9, elbowR: 0.8, crossR: 0.2, mouth: 'open', mouthOpen: 0.2, brow: 0.5 }); docTouch(); },
    (tv, u) => { const f = face(ann); return { pos: front(ann, lerp(1.3, 1.05, (1 - ease(u))), -0.35, 0.05), look: f, lens: 26, focus: f, fstop: 2.4 }; }, { zm: { preset: 'pullReveal', dolly: 0, crane: 0 } });
  // ===== "Within hours, the whole town is outside her house.": crowd at the fence, the roof with its hole
  const townBusy = () => { TU.crowd.visible = true; TU.roofHole.visible = true; TU.police.visible = true; };
  shot(39.08, 41.9, 'town', 'day', (tv, u) => { townBusy(); place(ann, 0.8, 0.42, -10.6, 0); ann.set({ ...HIP, mouth: 'o', mouthOpen: 0.3, brow: 0.7 }); },
    (tv, u) => ({ pos: lv(V(-3, 3.2, 17), V(-1.5, 4.2, 15), (1 - ease(u))), look: V(0.5, 2.5, -8), lens: 22, focus: V(0, 1.5, 6), fstop: 6 }), { zm: { preset: 'pullReveal' } });
  // "Police.": the officer at the gate, the patrol car light spinning
  shot(41.9, 42.62, 'town', 'day', (tv, u) => { townBusy(); place(cop, 0.0, 0, 6.8, Math.PI); cop.set({ armR: 0.4, elbowR: 1.2, crossR: -0.2, brow: -0.2, mouth: 'line', lookX: -0.2 }); if (TU.police.userData.beacon) TU.police.userData.beacon.visible = Math.sin(tv * 20) > 0; },
    (tv, u) => { const f = face(cop); return { pos: front(cop, lerp(1.8, 1.5, ease(u)), 0.6, -0.15), look: f.clone().add(V(0, -0.1, 0)), lens: 26, focus: f, fstop: 3 }; }, { zm: { preset: 'pushFace' } });
  // "Reporters.": two press photographers, flashbulbs popping
  shot(42.62, 43.34, 'town', 'day', (tv, u) => { townBusy(); [[rp1, -0.3, 4.5, -0.3], [rp2, 0.34, 4.8, 0.25]].forEach(([p, x, z, ry], i) => { place(p, x, 0, z, Math.PI + ry); p.set({ armR: 1.45, armL: 1.45, elbowR: 1.3, elbowL: 1.3, crossR: 0.4, crossL: 0.4, brow: 0.5, mouth: 'line' }); const c = cams[i]; c.visible = true; c.position.copy(hands(p)).add(V(0, 0.08, 0)); c.rotation.set(0, Math.PI + ry, 0); c.userData.bulb.material.color.set(bump(tv, 42.75 + i * 0.3, 0.06) > 0 ? '#ffffff' : '#d8dce0'); });
      flashW = 0.35 * (bump(tv, 42.75, 0.05) + bump(tv, 43.05, 0.05)); },
    (tv, u) => ({ pos: lv(V(0.2, 1.55, 2.5), V(0.1, 1.55, 2.8), ease(u)), look: V(0, 1.5, 4.3), lens: 24, focus: V(0, 1.6, 4.2), fstop: 3.5 }), { zm: { preset: 'drift' } });
  // "Even the Air Force.": the blue-grey truck, two airmen march up the path
  shot(43.34, 44.66, 'town', 'day', (tv, u) => { townBusy(); TU.truck.visible = true; [[af1, -0.45], [af2, 0.45]].forEach(([p, x], i) => { place(p, x, 0, lerp(9.5, 6.5, u) - i * 0.4, Math.PI); p.set({ walk: tv * 1.8 + i * 0.5, walkAmt: 0.7, brow: -0.3, mouth: 'line' }); }); },
    (tv, u) => ({ pos: lv(V(-1.4, 1.3, 3.6), V(-1.2, 1.35, 3.2), ease(u)), look: lv(V(0, 1.3, 9), V(0, 1.4, 6.4), ease(u)), lens: 26, focus: V(0, 1.5, 8), fstop: 3.5 }), { zm: { preset: 'groundLookUp' } });
  // "They take the rock away to check it.": an airman carries the box to the truck, Ann watches from the porch
  shot(44.66, 46.68, 'town', 'day', (tv, u) => { townBusy(); TU.truck.visible = true; place(af1, 0.2, 0, lerp(-6, 3, u), 0); af1.set({ walk: tv * 1.7, walkAmt: 0.6, ...HOLD, brow: -0.2 }); box.visible = true; box.position.copy(hands(af1)).add(V(0, 0.08, 0.12)); box.rotation.set(0, 0, 0);
      place(ann, 0.8, 0.42, -10.6, 0); ann.set({ mouth: 'o', mouthOpen: 0.3, brow: 0.8, worry: 0.4, armL: 0.6, elbowL: 1.8, crossL: 0.5 }); },
    (tv, u) => { const c = chest(af1); return { pos: c.clone().add(V(-1.6, 0.25, 2.2)), look: c.clone().add(V(0.3, 0.0, -1.0)), lens: 22, focus: c, fstop: 4 }; }, { zm: { preset: 'pullReveal' } });
  // ===== "It's real.": on a desk under a lamp, an airman with glasses studies it through a magnifier
  const LABR = V(0.15, 0.9, -1.1);
  shot(46.68, 47.68, 'law', 'office', (tv, u) => { hr.visible = true; hr.position.copy(LABR); hr.rotation.set(0.3, tv * 0.2, 0); place(af2, 0, 0, -2.0, 0); af2.set({ sit: 1, hunch: 0.5, pitch: 0.45, lookY: -0.6, armR: 0.8, elbowR: 1.3, crossR: 0.35, brow: 0.8, mouth: 'o', mouthOpen: 0.3 }); af2.sitOn(BOSS_TOP); af2.reach('R', V(0.1, 0.98, -1.5));
      LU.mag.visible = true; LU.mag.rotation.set(-0.7, 0, 0); LU.mag.position.copy(af2.point('handR')).sub(V(0, -0.17, 0).applyEuler(LU.mag.rotation)); }, // the handle sits in his hand
    (tv, u) => ({ pos: LABR.clone().add(V(lerp(0.6, 0.45, ease(u)), 0.35, lerp(0.75, 0.6, ease(u)))), look: LABR.clone().add(V(0, 0.15, -0.2)), lens: 26, focus: LABR, fstop: 2.4 }), { zm: { preset: 'pushFace', dolly: 0 } });
  // "A meteorite.": the rock in a pool of lamplight, a sparkle
  shot(47.68, 49.1, 'law', 'office', (tv, u) => { hr.visible = true; hr.position.copy(LABR); hr.rotation.set(0.3, 0.3 + tv * 0.4, 0); sparkle.visible = true; sparkle.position.copy(LABR); sparkle.scale.setScalar(0.8 + 0.3 * Math.sin(tv * 6)); place(af2, 0, 0, -2.0, 0); af2.set({ sit: 1, hunch: 0.3, pitch: 0.2, lookY: -0.4, brow: 0.9, mouth: 'open', mouthOpen: 0.4 }); af2.sitOn(BOSS_TOP); },
    (tv, u) => ({ pos: LABR.clone().add(V(lerp(-0.4, -0.32, ease(u)), 0.16, lerp(0.55, 0.45, ease(u)))), look: LABR, lens: 30, focus: LABR, fstop: 5 }), { zm: { preset: 'orbitHero' } });
  // ===== "She's the first person ever confirmed...": the newspaper headline, then Ann proud on her porch
  shot(49.1, 50.6, 'town', 'day', (tv, u) => { townBusy(); place(ann, 0.8, 0.42, -10.6, 0); ann.set({ ...HOLD, armR: 1.0, armL: 1.0, elbowR: 1.2, elbowL: 1.2, lookY: -0.3, mouth: 'open', mouthOpen: 0.3, brow: 0.6 }); paper.visible = true; paper.position.copy(hands(ann)).add(V(0, 0.15, 0.06)); paper.rotation.set(-0.15, 0, 0); },
    (tv, u) => ({ pos: paper.position.clone().add(V(0.05, 0.05, lerp(0.75, 0.6, ease(u)))), look: paper.position, lens: 26, focus: paper.position, fstop: 3 }), { zm: { preset: 'drift' } });
  shot(50.6, 52.42, 'town', 'day', (tv, u) => { townBusy(); place(ann, 0.8, 0.42, -10.6, 0); ann.set({ ...HOLD, armR: 0.6, armL: 0.6, elbowR: 1.0, elbowL: 1.0, mouth: 'open', mouthOpen: 0.3, brow: 0.6, blink: blinkAt(tv, 7) }); paper.visible = true; paper.position.copy(hands(ann)).add(V(0, -0.2, 0.08)); paper.rotation.set(-0.3, 0, 0); },
    (tv, u) => { const f = face(ann); return { pos: front(ann, lerp(2.2, 1.8, (1 - ease(u))), 0.5, -0.3), look: f.clone().add(V(0, -0.3, 0)), lens: 24, focus: f, fstop: 3 }; }, { zm: { preset: 'pullReveal' } });
  // ===== "But then...": her smile drops - someone is coming up the path
  shot(52.42, 53.32, 'town', 'day', (tv, u) => { townBusy(); place(ann, 0.8, 0.42, -10.6, 0); ann.set({ mouth: 'o', mouthOpen: 0.15, brow: -0.1, worry: 0.6, lookX: -0.2, lookY: -0.1 }); place(lady, 0.0, 0, lerp(-5, -6.6, u), Math.PI); lady.set({ walk: tv * 1.6, walkAmt: 0.5, brow: -0.5 }); },
    (tv, u) => { const f = face(ann); return { pos: V(0.7, 1.75, lerp(-3.6, -4.4, ease(u))), look: f.clone().add(V(-0.3, -0.25, 0)), lens: 26, focus: f, fstop: 2.8 }; }, { zm: { preset: 'whipTo' } });
  // "her landlady says the rock is hers.": she points at Ann, stern
  shot(53.32, 55.22, 'town', 'day', (tv, u) => { townBusy(); place(lady, 0.2, 0.0, -8.4, Math.PI - 0.2); lady.set({ armR: 1.5, elbowR: 0.15, crossR: 0.15, brow: -0.8, mouth: 'open', mouthOpen: 0.2 + 0.15 * Math.abs(Math.sin(tv * 9)), lookY: 0.2 }); place(ann, 0.8, 0.42, -10.6, 0); ann.set({ mouth: 'o', mouthOpen: 0.25, worry: 0.7, ...HOLD }); hr.visible = true; hr.position.copy(rockFront(ann, 0.26, -0.22)); holdAt(ann, hr.position, 0.11); },
    (tv, u) => { const f = face(lady); return { pos: front(lady, lerp(1.6, 1.3, ease(u)), 0.5, 0.0), look: f.clone().add(V(0, -0.1, 0)), lens: 24, focus: f, fstop: 3 }; }, { zm: { preset: 'pushFace' } });
  // "It fell on her house.": she jabs a finger up at the hole in the roof
  shot(55.22, 56.44, 'town', 'day', (tv, u) => { townBusy(); place(lady, 0.2, 0.0, -8.4, Math.PI - 0.3); lady.set({ armR: 2.5, elbowR: 0.1, crossR: -0.1, brow: -0.7, lookY: 0.6, mouth: 'open', mouthOpen: 0.25 }); },
    (tv, u) => ({ pos: lv(V(-2.2, 1.3, -1.6), V(-2.0, 1.35, -2.2), (1 - ease(u))), look: V(0.8, 2.2, -10), lens: 32, focus: V(0.2, 1.6, -8.4), fstop: 5 }), { zm: { preset: 'pullReveal' } });
  // ===== "So she sues.": in the law office, the lawyer slaps the paper on the desk
  const SUE = 56.9;
  shot(56.44, 58.16, 'law', 'office', (tv, u) => { place(lw, 0, 0, -2.0, 0); lw.set({ sit: 1, armR: 1.0 + 0.3 * bump(tv, SUE, 0.25), elbowR: 1.0, crossR: 0.3, brow: -0.4, mouth: 'line' }); lw.sitOn(BOSS_TOP); place(lady, 0.6, 0, CHAIR_Z, Math.PI); lady.set({ sit: 1, brow: -0.6, armL: 0.6, elbowL: 1.4 }); lady.sitOn(CHAIR_TOP);
      LU.suit.visible = true; LU.suit.position.set(0.05, lerp(1.1, 0.835, clamp01((tv - 56.5) / 0.4)), -1.05); LU.suit.rotation.set(-Math.PI / 2, 0, 0.1); flashW = 0.12 * bump(tv, SUE, 0.08); },
    (tv, u) => ({ pos: lv(V(-0.9, 1.5, 0.6), V(-0.75, 1.45, 0.35), ease(u)), look: V(0.05, 0.95, -1.3), lens: 22, focus: V(0, 0.85, -1.05), fstop: 3.2, shake: tv > SUE && tv < SUE + 0.2 ? 0.012 : 0 }), { zm: { preset: 'crashFace', dolly: 0 } });
  // ===== "In the end, Ann pays five hundred dollars...": she counts the notes onto the desk
  shot(58.16, 60.72, 'law', 'office', (tv, u) => { place(annC, -0.6, 0, CHAIR_Z, Math.PI); annC.set({ sit: 1, hunch: 0.3, pitch: 0.3, armR: 1.1, elbowR: 0.8, crossR: 0.2, lookY: -0.5, worry: 0.4, mouth: 'line' }); annC.sitOn(CHAIR_TOP); place(lady, 0.6, 0, CHAIR_Z, Math.PI); lady.set({ sit: 1, mouth: 'open', mouthOpen: 0.25, brow: 0.6, lookX: -0.4 }); lady.sitOn(CHAIR_TOP); place(lw, 0, 0, -2.0, 0); lw.set({ sit: 1 }); lw.sitOn(BOSS_TOP);
      const n = Math.floor(10 * clamp01((tv - 58.4) / 2.0)); LU.notes.forEach((m, i) => { m.visible = i < n; m.position.set(-0.36 + (i % 2) * 0.02, 0.83 + i * 0.005, -0.82 + (i % 3) * 0.01); m.rotation.set(0, (i % 4) * 0.1, 0); });
      const ph = (tv - 58.4) / 0.2 % 1; annC.reach('R', V(-0.35, 0.86 + Math.max(0, n - 1) * 0.005 + 0.04 * Math.sin(Math.PI * clamp01(ph)), -0.8)); }, // her palm lays each note on the stack
    (tv, u) => ({ pos: lv(V(0.55, 1.45, -1.65), V(0.45, 1.4, -1.45), ease(u)), look: V(-0.4, 0.95, -0.6), lens: 24, focus: V(-0.38, 0.92, -0.65), fstop: 3 }), { zm: { preset: 'drift' } });
  // "to keep her own space rock.": home again, she hugs the rock, a grin
  shot(60.72, 62.54, 'room', 'room', (tv, u) => { RU.hole(true); place(ann, 0.2, 0, -0.12, 0.15); ann.set({ ...HOLD, armR: 0.6, armL: 0.6, elbowR: 1.9, elbowL: 1.9, crossR: 0.6, crossL: 0.6, mouth: 'open', mouthOpen: 0.25, brow: 0.6, eyeOpen: 0.6, roll: 0.06 * Math.sin(tv * 3), blink: blinkAt(tv, 8) }); hr.visible = true; hr.position.copy(rockFront(ann, 0.2, -0.12)); holdAt(ann, hr.position); },
    (tv, u) => { const f = face(ann); return { pos: front(ann, lerp(1.5, 1.2, (1 - ease(u))), -0.3, -0.15), look: f.clone().add(V(0, -0.2, 0)), lens: 24, focus: f, fstop: 2.6 }; }, { zm: { preset: 'pullReveal', dolly: 0, crane: 0 } });
  // ===== "And the twist?": the rock on the coffee table, Ann on the couch, a slow push
  shot(62.54, 63.74, 'room', 'room', (tv, u) => { RU.hole(true); sitAnn(tv, { lookY: -0.4, lookX: 0.3, brow: 0.4, mouth: 'line' }); hr.visible = true; hr.position.set(0.15, 0.53, -0.75); },
    (tv, u) => ({ pos: lv(V(0.7, 1.15, 0.9), V(0.6, 1.1, 0.5), ease(u)), look: V(0.0, 0.75, -1.5), lens: 24, focus: V(0.15, 0.55, -0.75), fstop: 3.5 }), { zm: { preset: 'pushFace', dolly: 0 } });
  // "By then, nobody wanted to buy it.": a FOR SALE sign on the porch, an empty road
  shot(63.74, 65.72, 'town', 'day', (tv, u) => { TU.roofHole.visible = true; place(ann, 1.4, 0.42, -10.6, -0.2); ann.set({ sit: 0, armL: 0.6, elbowL: 1.8, crossL: 0.5, ...HIP, brow: -0.2, worry: 0.5, mouth: 'line', lookX: 0.4, blink: blinkAt(tv, 9) }); handHip(ann);
      saleStand.visible = true; saleStand.position.set(0.2, 1.1, -10.0); hr.visible = true; hr.position.set(0.2, 1.22, -10.0); sale.visible = true; sale.position.set(0.2, 0.8, -9.76); sale.rotation.set(0, 0, 0); },
    (tv, u) => ({ pos: lv(V(-1.2, 1.2, -6.6), V(-0.9, 1.25, -7.3), (1 - ease(u))), look: V(0.5, 1.1, -10.2), lens: 24, focus: V(0.2, 1.0, -10), fstop: 3.5 }), { zm: { preset: 'pullReveal' } });
  // "So she gave it to a museum.": the rock in its glass case, Ann (in her coat) and visitors
  shot(65.72, 67.64, 'museum', 'museum', (tv, u) => { place(annC, 0.35, 0, -2.05, Math.PI + 0.4); annC.set({ lookY: -0.1, mouth: 'open', mouthOpen: 0.15, brow: 0.5, blink: blinkAt(tv, 5) }); },
    (tv, u) => ({ pos: lv(V(-1.4, 1.6, 0.6), V(-1.1, 1.5, 0.1), (1 - ease(u))), look: V(0.45, 1.25, -2.6), lens: 22, focus: V(0, 1.2, -3.2), fstop: 4 }), { zm: { preset: 'pullReveal', dolly: 0, crane: 0 } });
  // ===== "But a farmer found a smaller piece the next day...": the rock on the dirt road, his boots stop; he picks it up
  const FR = V(-0.9, 0.1, 3);
  shot(67.64, 68.9, 'farm', 'farm', (tv, u) => { place(fm, -0.9, 0, lerp(6.0, 4.0, clamp01(u * 1.3)), Math.PI); fm.set({ walk: tv * 1.5, walkAmt: 0.6 * (1 - clamp01(u * 1.3)), lookY: -0.6, pitch: 0.2 }); },
    (tv, u) => ({ pos: FR.clone().add(V(0.5, 0.45, -1.0)), look: fm.root.position.clone().add(V(0, 0.95, 0)), lens: 20, focus: fm.root.position, fstop: 3.5 }), { zm: { preset: 'drift' } });
  shot(68.9, 70.06, 'farm', 'farm', (tv, u) => { farm.userData.rock.visible = false; place(fm, -0.9, 0, 3.6, Math.PI); fm.set({ armR: 1.6, elbowR: 0.7, crossR: 0.25, lookY: 0.1, lookX: 0.1, brow: 0.9, mouth: 'o', mouthOpen: 0.35, eyeOpen: 1.2 }); hr.visible = true; hr.position.copy(fm.point('handR')).add(V(0, 0.035, 0.01)); hr.scale.setScalar(0.6); },
    (tv, u) => { const f = face(fm); return { pos: front(fm, lerp(1.4, 1.15, ease(u)), 0.4, -0.1), look: lv(f, hr.position, 0.4), lens: 24, focus: f, fstop: 2.8 }; }, { zm: { preset: 'pushFace', dolly: 0, push: 0.1 } });
  // "sold it...": a man in a suit by a black car hands over notes, the farmer hands over the rock
  shot(70.06, 70.66, 'farm', 'farm', (tv, u) => { farm.userData.rock.visible = false; place(fm, -0.8, 0, 7.2, 0); fm.set({ armR: 1.2, elbowR: 0.4, crossR: 0.2, mouth: 'open', mouthOpen: 0.3, brow: 0.7 }); place(lw, -0.8, 0, 8.4, Math.PI); lw.set({ armR: 1.2, elbowR: 0.4, crossR: 0.2, mouth: 'line', brow: 0.3 });
      hr.visible = true; hr.scale.setScalar(0.6); hr.position.copy(fm.point('handR')).add(V(0, 0.05, 0)); LU.notes.forEach((m, i) => { m.visible = i < 3; m.position.copy(lw.point('handR')).add(V(0, 0.02 + i * 0.006, 0)); m.rotation.set(0, i * 0.2, 0); }); },
    (tv, u) => ({ pos: lv(V(-2.4, 1.5, 7.5), V(-2.3, 1.45, 7.8), ease(u)), look: V(-0.8, 1.2, 7.8), lens: 22, focus: V(-0.8, 1.2, 7.8), fstop: 3.5 }), { zm: { preset: 'drift' } });
  // "and bought a car.": proud beside his shiny new car, hand on the roof
  shot(70.66, 72.1, 'farm', 'farm', (tv, u) => { farm.userData.rock.visible = false; place(fm, 0.12, 0, -5.4, 0.2); fm.set({ armL: 1.4, elbowL: 0.3, crossL: -0.3, mouth: 'open', mouthOpen: 0.35, brow: 0.6, eyeOpen: 0.8, armR: 0.3, elbowR: 1.6, crossR: -0.2 }); farm.updateMatrixWorld(true); fm.reach('L', V(0.62, 1.6, -5.3)); }, // palm on the car roof
    (tv, u) => ({ pos: lv(V(-1.9, 1.35, -3.3), V(-1.6, 1.35, -3.7), (1 - ease(u))), look: V(0.3, 1.1, -5.6), lens: 24, focus: V(0, 1.2, -5.4), fstop: 3.5 }), { zm: { preset: 'pullReveal' } });
  // ===== "Would you have kept the rock? Tell me below.": Ann on the couch, the rock in her lap, looking at us
  shot(72.1, 74.54, 'room', 'room', (tv, u) => { RU.hole(true); sitAnn(tv, { ...HOLD, armR: 0.45, armL: 0.45, elbowR: 1.1, elbowL: 1.1, mouth: 'open', mouthOpen: 0.15 + 0.1 * Math.abs(Math.sin(tv * 5)) * bump(u, 0.6, 0.4), brow: 0.6 }); hr.visible = true; hr.position.copy(rockFront(ann, 0.22, -0.2)); holdAt(ann, hr.position, 0.1); },
    (tv, u) => { const f = face(ann); return { pos: front(ann, lerp(2.0, 1.6, (1 - ease(u))), -0.2, -0.3), look: f.clone().add(V(0, -0.35, 0)), lens: 24, focus: f, fstop: 2.8 }; }, { zm: { preset: 'pullReveal', dolly: 0, crane: 0 } });
  // "Because this is the true story of...": back up into the sky with the meteor (loops to frame 0)
  shot(74.54, 120, 'town', 'high', (tv) => hook(tv, 0.3 * clamp01((tv - 74.54) / 2.76)), (tv) => hookCam(0.3 * clamp01((tv - 74.54) / 2.76)), { zm: 'still' });

  // ---- RE-HOOK inserts (virtual times 300+, mapped from the new timeline by n2o) ----
  const [IA, IB, IC, ID] = ['A', 'B', 'C', 'D'].map((k) => EDL.find((e) => e.shot === k));
  // A "And that rock was only the start of her troubles.": the black rock on the rug under the hole, dust settling, slow push in
  shot(IA.vs, IA.vs + IA.d, 'room', 'room', (tv, u) => { RU.hole(true); hr.visible = true; hr.position.copy(ROOM.FLOOR_ROCK).add(V(0, 0.03, 0)); hr.rotation.set(0.3, 0.8, 0); RU.dust2.position.copy(ROOM.FLOOR_ROCK); RU.dust2.userData.update(clamp01(0.5 + u * 0.4), 0, -0.1); },
    (tv, u) => ({ pos: ROOM.FLOOR_ROCK.clone().add(V(lerp(0.75, 0.55, ease(u)), lerp(0.45, 0.3, ease(u)), lerp(0.7, 0.5, ease(u)))), look: ROOM.FLOOR_ROCK.clone().add(V(0, 0.05, 0)), lens: 26, focus: ROOM.FLOOR_ROCK, fstop: 3 }), { zm: { preset: 'drift' } });
  // B "So who does the rock belong to?": the rock alone on the desk in the lamplight, the camera circles it
  shot(IB.vs, IB.vs + IB.d, 'law', 'office', (tv, u) => { hr.visible = true; hr.position.copy(LABR); hr.rotation.set(0.3, 0.3 + tv * 0.3, 0); },
    (tv, u) => { const a = lerp(-0.6, 0.6, ease(u)); return { pos: LABR.clone().add(V(Math.sin(a) * 0.75, 0.3, Math.cos(a) * 0.75)), look: LABR, lens: 28, focus: LABR, fstop: 3.5 }; }, { zm: { preset: 'drift' } });

  const CUTS = S.slice(1).filter((s) => s.s < 200).map((s) => o2n(s.s + O, 'start')).concat(EDL.filter((e) => e.type === 'ins').map((e) => o2n(e.at, 'end')));
  const tmp = new THREE.Vector3();
  function noise(t, f, seed) { return Math.sin(t * f * 6.283 + seed) * 0.6 + Math.sin(t * f * 2.71 * 6.283 + seed * 1.7) * 0.4; }

  let curLight = null;
  function applyLight(name) {
    const Lt = LIGHTS[name]; curLight = Lt;
    LIGHT_U.uKey.value.set(...Lt.key).normalize();
    LIGHT_U.uKeyColor.value.setRGB(...Lt.keyC); LIGHT_U.uShadeColor.value.setRGB(...Lt.shade); LIGHT_U.uRimColor.value.setRGB(...Lt.rim); LIGHT_U.uShadeColor.value.lerp(new THREE.Color(1, 0.98, 0.95), 0.14); LIGHT_U.uKeyColor.value.multiplyScalar(1.04);
    SCENE_U.uFogColor.value.set(Lt.fog); SCENE_U.uFogDensity.value = Lt.dens; SCENE_U.uGlobalTint.value.setRGB(...Lt.tint);
    sky.visible = !!Lt.sky;
    if (Lt.sky) { const u = sky.userData.u; u.uLow.value.set(Lt.sky[0]); u.uMid.value.set(Lt.sky[1]); u.uTop.value.set(Lt.sky[2]); u.uSun.value.set(...(Lt.sun || [0.3, 0.25, -1])).normalize(); u.uSunAmt.value = Lt.sun && Lt.sun[1] > 0 ? 1 : 0; }
    renderer.setClearColor(new THREE.Color(Lt.clear || Lt.fog));
  }

  function renderAt(tNew) {
    const t = n2o(tNew);
    const tv = t - O;
    const si = Math.max(0, S.findIndex((s) => tv >= s.s && tv < s.e));
    const sh = S[si];
    const u = clamp01((tv - Math.max(sh.s, -O)) / (sh.e - Math.max(sh.s, -O)));
    ALL.forEach((g) => { g.visible = false; }); SETS[sh.set].forEach((g) => { g.visible = true; });
    Object.values(PEOPLE).forEach((p) => { p.root.visible = false; p.set({ ...DEF }); });
    // resets
    RU.hole(false); RU.quilt.visible = false; RU.rock.visible = false; RU.fire.material.opacity = 0; RU.dust.userData.update(0, 0); RU.dust2.userData.update(0, 0); RU.clock(1.75);
    TU.crowd.visible = false; TU.crowd.children.forEach((c) => { c.visible = true; }); TU.police.visible = false; TU.truck.visible = false; TU.roofHole.visible = false; TU.meteor.visible = false; TU.flashes.forEach((f) => { f.visible = false; });
    if (TU.police.userData.beacon) TU.police.userData.beacon.visible = true;
    hr.visible = false; hr.scale.setScalar(1); hr.rotation.set(0.3, 0.5, 0); roofDust.userData.update(0, 0); paper.visible = false; box.visible = false; cams.forEach((c) => { c.visible = false; });
    sale.visible = false; saleStand.visible = false; sparkle.visible = false; LU.mag.visible = false; LU.suit.visible = false; LU.notes.forEach((m) => { m.visible = false; });
    farm.userData.rock.visible = true;
    fade = 0; flashW = 0;
    applyLight(sh.light);
    sh.cast(tv, u);

    // camera + Zelva layer (push-in, diagonal pan/tilt, slow roll, handheld)
    const c = sh.cam(tv, u);
    camera.position.copy(c.pos);
    camera.up.set(0, 1, 0);
    if (Math.abs(c.look.clone().sub(c.pos).normalize().y) > 0.98) camera.up.set(0, 0, -1);
    camera.lookAt(c.look);
    const shk = 0.0015 + (c.shake || 0);
    camera.rotateX(noise(t, 0.7, 1) * shk); camera.rotateY(noise(t, 0.55, 2) * shk); camera.rotateZ((c.roll || 0) + noise(t, 0.4, 3) * shk * 0.6);
    const zk = sh.zm === 'still' ? 1 : zelvaMove(camera, sh, u, t, si, c.lens, c);
    const lens = c.lens * zk;
    camera.fov = (2 * Math.atan(18 / lens) * 180) / Math.PI; camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    sky.position.copy(camera.position);

    const dist = (f) => (typeof f === 'number' ? f : tmp.copy(f).sub(camera.position).length());
    const fd = dist(c.focus);
    const du = post.dof.uniforms;
    du.uFocus.value = fd; du.uF.value = lens / 1000; du.uA.value = lens / 1000 / (c.fstop || 2.8); du.uSeed.value = (t * 37.1) % 100;

    const dir = new THREE.Vector2();
    CUTS.forEach((ct, i) => { const k = Math.exp(-(((tNew - ct) / 0.05) ** 2)); dir.x += k * (i % 2 ? 0.05 : -0.05); });
    const f = post.fin.uniforms;
    f.uZoom.value = c.zoomBlur || 0; f.uDir.value.copy(dir);
    f.uFlashWhite.value = flashW; f.uFade.value = fade; f.uFlash.value = 0; f.uSeed.value = (t * 91.7) % 100;
    SCENE_U.uFlash.value = 0;
    drawText(tNew);
    post.render(scene, camera);
  }
  return { renderAt, DURATION: NEW_DUR, W, H, shots: S.map((s) => { if (s.s >= 200) { const e = EDL.find((x) => x.vs === s.s); const a = o2n(e.at, 'end'); return [a, a + e.d]; } return [o2n(s.s + O, 'start'), o2n(s.e + O, 'end')]; }), dbg: { camera, scene } };
}
