// Day 13 (~78 s): "She lost her wedding ring in the kitchen... and sixteen years later, it came back. On a carrot."
// Lena Pahlsson, a farm near Mora, Dalarna, Sweden. December 1995: baking for Christmas, she takes off her white-gold
// ring (seven small diamonds) and puts it down; later it is gone. They search the kitchen; years later they rebuild it,
// look behind the stove and under the floor: nothing. October 2011: pulling the last carrots of the year, she finds a
// small odd one with the ring wrapped tight around it; the carrot had grown through it. The family thinks it went out
// with the vegetable peels, into the compost and onto the garden. The ring is too small now, so she has it made bigger.
// Owner rules: no logos, no flags, no faces in the sky, stylised likeness, hands touch what they hold, subject in frame.
// Rigs: person.js ('mumW', 'dadW', 'dadB'). Sets: sets_ep13.js. Camera: Zelva layer (zcam.js). Shot times are VOICE times.
import * as THREE from 'three';
THREE.ColorManagement.enabled = false;
import { PAL } from './draw.js';
import { SCENE_U } from './layer.js';
import { makePost } from './post.js';
import { makePerson } from './person.js';
import { LIGHT_U, tmesh, G } from './toon.js';
import { makeSky2 } from './sets_ep2.js';
import { makeStars } from './sets_ep3.js';
import { zelvaMove } from './zcam.js';
import { makeRing, makeCarrot, makeKitchen, makeFarm, makeSoil, makeGoldsmith, KI, FA, SO, GS } from './sets_ep13.js';

const W = 1080, H = 1920;
const O = 0.3;
export const DURATION = 78.8;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const ease = (x) => (x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x));
const expoOut = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(2, -10 * x));
const lerp = (a, b, s) => a + (b - a) * s;
const lv = (a, b, s) => a.clone().lerp(b, s);
const clamp01 = (x) => Math.max(0, Math.min(1, x));

const LIGHTS = {
  kitchen: { key: [0.45, 0.8, 0.4], keyC: [1, 0.9, 0.74], shade: [0.44, 0.36, 0.36], rim: [1, 0.86, 0.6], fog: '#3a2a20', dens: 0.02, tint: [1, 1, 1] },
  back: { key: [0.45, 0.8, 0.4], keyC: [1, 0.88, 0.7], shade: [0.42, 0.34, 0.34], rim: [1, 0.84, 0.58], fog: '#3a2a20', dens: 0.02, tint: [1, 0.95, 0.86] },
  reno: { key: [0.4, 0.85, 0.35], keyC: [0.96, 0.92, 0.84], shade: [0.42, 0.4, 0.42], rim: [0.9, 0.9, 0.85], fog: '#4a4038', dens: 0.03, tint: [1, 1, 1] },
  kitchen11: { key: [0.5, 0.75, 0.45], keyC: [1, 0.96, 0.88], shade: [0.52, 0.46, 0.46], rim: [1, 0.92, 0.75], fog: '#5a4a3a', dens: 0.012, tint: [1, 1, 1] },
  dusk: { key: [-0.5, 0.5, -0.6], keyC: [1, 0.82, 0.72], shade: [0.42, 0.44, 0.6], rim: [1, 0.78, 0.66], fog: '#8a90b0', dens: 0.004, tint: [1, 1, 1], sky: ['#f0b89a', '#8a9ac8', '#2a3a70'], sun: [-0.4, 0.08, -0.9] },
  night: { key: [0.25, 0.75, 0.55], keyC: [0.9, 0.92, 1], shade: [0.26, 0.3, 0.44], rim: [0.7, 0.8, 1], fog: '#1a2238', dens: 0.006, tint: [1, 1, 1], sky: ['#26304e', '#141c34', '#060a16'], sun: [0, -1, 0] },
  winter: { key: [-0.4, 0.55, 0.6], keyC: [1, 0.96, 0.92], shade: [0.56, 0.6, 0.72], rim: [0.95, 0.95, 1], fog: '#c8d4e4', dens: 0.003, tint: [1, 1, 1], sky: ['#e8eef4', '#a8c0dc', '#5a80b8'], sun: [-0.4, 0.3, -0.8] },
  spring: { key: [-0.4, 0.7, 0.55], keyC: [1, 0.97, 0.9], shade: [0.52, 0.52, 0.56], rim: [1, 0.95, 0.85], fog: '#c8dce4', dens: 0.0022, tint: [1, 1, 1], sky: ['#e8f0e8', '#a0c8e4', '#4a80c4'], sun: [-0.4, 0.5, -0.8] },
  summer: { key: [-0.3, 0.85, 0.45], keyC: [1, 0.97, 0.86], shade: [0.5, 0.5, 0.5], rim: [1, 0.95, 0.8], fog: '#c8e0e8', dens: 0.0018, tint: [1, 1, 1], sky: ['#f0f4e4', '#94c4e8', '#3a78c8'], sun: [-0.3, 0.6, -0.8] },
  autumn: { key: [-0.5, 0.6, 0.55], keyC: [1, 0.9, 0.74], shade: [0.56, 0.48, 0.46], rim: [1, 0.88, 0.66], fog: '#e0d0b0', dens: 0.0022, tint: [1, 1, 1], sky: ['#f4dcb0', '#a8c4dc', '#4a78b4'], sun: [-0.5, 0.35, -0.8] },
  soil: { key: [0.4, 0.8, 0.5], keyC: [1, 0.94, 0.84], shade: [0.5, 0.44, 0.42], rim: [1, 0.9, 0.7], fog: '#2a3440', dens: 0.0, tint: [1, 1, 1], clear: '#2a3440' },
  smith: { key: [-0.3, 0.8, 0.5], keyC: [1, 0.94, 0.82], shade: [0.46, 0.42, 0.42], rim: [1, 0.88, 0.66], fog: '#3a3430', dens: 0.02, tint: [1, 1, 1] },
};
const SEASONS = ['winter', 'spring', 'summer', 'autumn'];

export async function init(canvasEl, words) {
  const renderer = new THREE.WebGLRenderer({ canvas: canvasEl, antialias: false, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1); renderer.setSize(W, H, false);
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, W / H, 0.01, 16000);
  await document.fonts.load('900 100px Poppins'); await document.fonts.load('italic 600 100px Poppins'); await document.fonts.load('800 100px Poppins'); await document.fonts.load('italic 800 100px Poppins');
  const sky = makeSky2(); sky.scale.setScalar(5); scene.add(sky);
  const stars = makeStars(2400, 1400, 12); scene.add(stars);

  // ---------- sets ----------
  const kit = makeKitchen(), farm = makeFarm(), soil = makeSoil(), smith = makeGoldsmith();
  [kit, farm, soil, smith].forEach((g) => scene.add(g));
  const SETS = { kitchen: kit, farm, soil, smith };
  const KU = kit.userData, FU = farm.userData, SU = soil.userData, GU = smith.userData;

  // ---------- props ----------
  const QX = new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), Math.PI / 2);
  const ring = makeRing(); scene.add(ring); // the loose ring (on the finger, the saucer, in the hand)
  // the odd carrot with the ring wrapped round its waist (origin = top of the root, points -y)
  const oddC = new THREE.Group(); scene.add(oddC);
  const oddRoot = makeCarrot({ len: 0.15, r: 0.03, odd: true }); oddC.add(oddRoot); oddC.scale.setScalar(1.8); // big enough to read in the big Zelva hands
  const cRing = makeRing(); cRing.position.set(0.0064, -0.042, 0); cRing.rotation.x = Math.PI / 2; oddC.add(cRing);
  const dirt = []; for (let i = 0; i < 6; i++) dirt.push(put(oddC, tmesh(G.sphere(0.006, 6, 5), '#5a4430', { outline: 0.1 }), Math.sin(i * 2.1) * 0.02, -0.06 - i * 0.012, Math.cos(i * 2.1) * 0.02));
  const plainC = makeCarrot({ len: 0.18, r: 0.024 }); scene.add(plainC);
  // the peel bowl (carried out to the compost), falling peel bits, a torch with its beam, a floor board, the dough on hands
  const pbowl = new THREE.Group(); put(pbowl, tmesh(G.cyl(0.15, 0.1, 0.1, 20), '#d8d0c0', { outline: 0.4, fog: 0.4 }), 0, 0.05, 0);
  const pbits = []; for (let i = 0; i < 12; i++) pbits.push(put(pbowl, tmesh(G.box(0.05, 0.008, 0.016), ['#e8782a', '#c89a5a', '#d8c070', '#8a6a3a'][i % 4], { outline: 0.15 }), Math.cos(i * 2.4) * 0.08, 0.1, Math.sin(i * 2.4) * 0.08, 0, i, 0.3));
  scene.add(pbowl);
  const falls = []; for (let i = 0; i < 14; i++) { const m = tmesh(G.box(0.06, 0.01, 0.02), ['#e8782a', '#c89a5a', '#d8c070', '#8a6a3a', '#6a8a3a'][i % 5], { outline: 0.15 }); scene.add(m); falls.push(m); }
  const torch = new THREE.Group(); put(torch, tmesh(G.cyl(0.02, 0.025, 0.2, 10), '#3a3a40', { outline: 0.3 }), 0, 0, 0.0, Math.PI / 2, 0, 0); put(torch, tmesh(G.cyl(0.03, 0.03, 0.012, 12), '#fff4d0', { outline: 0.2 }), 0, 0, 0.1, Math.PI / 2, 0, 0);
  const beamG = new THREE.ConeGeometry(0.26, 1.3, 20, 1, true); beamG.rotateX(-Math.PI / 2); beamG.translate(0, 0, 0.65 + 0.1);
  put(torch, new THREE.Mesh(beamG, new THREE.MeshBasicMaterial({ color: '#fff0c0', transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })), 0, 0, 0);
  scene.add(torch);
  const spot = new THREE.Mesh(new THREE.CircleGeometry(0.2, 20), new THREE.MeshBasicMaterial({ color: '#fff0c0', transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); scene.add(spot);
  const plank = new THREE.Group(); put(plank, tmesh(G.box(1.1, 0.022, 0.17), '#c09460', { outline: 0.4 }), 0, 0, 0); scene.add(plank);
  const PROPS = [ring, oddC, plainC, pbowl, ...falls, torch, spot, plank];
  const RINGS = [ring, cRing, SU.ring];

  // ---------- people ----------
  const lena = makePerson('mumW', { shirt: '#b8383a', jacket: null, apron: '#f2eee4', hair: '#d8b878', skirt: true, bun: false, trousers: '#4a4a5a', age: 0.15 });
  const lenaC = makePerson('mumW', { shirt: '#b8383a', jacket: '#7a3a3a', hair: '#d8b878', skirt: false, bun: false, trousers: '#4a4a5a', boots: true, age: 0.15, scarf: '#e8dcc0' });
  const lena11 = makePerson('mumW', { shirt: '#e8dcc4', jacket: '#4a6a5a', hair: '#cdb490', skirt: false, bun: false, trousers: '#3a3a44', boots: true, age: 0.5 });
  const ola = makePerson('dadW', { shirt: '#5a6a8a', jacket: null, hair: '#7a5a3a', age: 0.2 });
  const ola11 = makePerson('dadW', { shirt: '#c8b89a', jacket: '#6a5a3a', hair: '#a8a090', age: 0.55, boots: true });
  const gold = makePerson('dadB', { apron: '#4a4a50', glasses: true, hair: '#5a4a3a', shirt: '#8aa0b8', age: 0.3 });
  const PEOPLE = { lena, lenaC, lena11, ola, ola11, gold };
  Object.values(PEOPLE).forEach((p) => { p.root.rotation.order = 'YXZ'; scene.add(p.root); });
  const DEF = { walk: 0, walkAmt: 0, yaw: 0, pitch: 0, roll: 0, lookX: 0, lookY: 0, eyeOpen: 1, blink: 0, brow: 0, worry: 0, mouth: 'line', mouthOpen: 0, sit: 0, knee: null, crossR: 0, crossL: 0, armR: 0, armL: 0, elbowR: 0, elbowL: 0, talk: 0, shock: 0, bodyYaw: 0, hunch: 0, noBrows: 0, hatOff: 0, handR: null, handL: null };
  let GROUND = () => 0;
  const place = (p, x, y, z, ry = 0) => { p.root.visible = true; p.root.position.set(x, y + GROUND(x, z), z); p.root.rotation.set(0, ry, 0); };
  const bump = (t, c, w) => Math.max(0, 1 - Math.abs(t - c) / w);
  const blinkAt = (tv, seed) => { const q = (tv + seed * 1.37) % 3.3; return bump(q, 0.1, 0.08); };
  const face = (p) => p.point('face');
  const fwdOf = (p) => { const a = p.root.rotation.y; return V(Math.sin(a), 0, Math.cos(a)); };
  const rightOf = (p) => { const a = p.root.rotation.y; return V(-Math.cos(a), 0, Math.sin(a)); };
  const front = (p, d, side = 0, up = 0) => face(p).add(fwdOf(p).multiplyScalar(d)).add(rightOf(p).multiplyScalar(side)).add(V(0, up, 0));
  const rel = (p, d, s = 0, h = 0) => p.point('chest').add(fwdOf(p).multiplyScalar(d)).add(rightOf(p).multiplyScalar(s)).add(V(0, h, 0));
  const flat = (p, d, s, y) => rel(p, d, s, 0).setY(y);
  const walkTo = (p, A, B, u, speed = 9) => { const pos = lv(A, B, u); const d = B.clone().sub(A); place(p, pos.x, 0, pos.z, Math.atan2(d.x, d.z)); p.set({ walk: u * speed, walkAmt: 1 }); };
  const TENSE = { brow: 0.45, worry: 0.45, mouth: 'flat' };
  const CALM = { brow: -0.05, mouth: 'line' };
  const JOY = { brow: -0.25, mouth: 'open', mouthOpen: 0.5 };
  const SHOCK = { brow: -0.4, eyeOpen: 1.25, mouth: 'o', mouthOpen: 0.6, shock: 0.6 };
  const stand = (p, x, z, ry, tv, seed, s = {}) => { place(p, x, 0, z, ry); p.set({ blink: blinkAt(tv, seed), ...CALM, ...s }); };
  const kneel = (p, x, z, ry, tv, seed, s = {}) => { place(p, x, -0.25, z, ry); p.set({ sit: 0.55, knee: 1.05, hunch: 0.3, blink: blinkAt(tv, seed), ...CALM, ...s }); };
  const seatAt = (p, x, z, ry, y, tv, seed, s = {}) => { place(p, x, 0, z, ry); p.set({ sit: 1, blink: blinkAt(tv, seed), armR: 0.3, elbowR: 0.9, armL: 0.3, elbowL: 0.9, ...CALM, ...s }); p.sitOn(y); };
  // the loose ring on a finger (along = 0 at the knuckle .. 0.05 at the tip), or in the pinch of the other hand
  const onFinger = (p, side, along, r = ring) => { const f = p.finger(side, 2, along); r.visible = true; r.position.copy(f.pos); r.quaternion.copy(f.quat).multiply(QX); K.fdir = V(0, -1, 0).applyQuaternion(f.quat); return f.pos; };
  const ringAt = (pos, face2 = null) => { ring.visible = true; ring.position.copy(pos); if (face2) ring.quaternion.copy(face2); else ring.rotation.set(-Math.PI / 2, 0, 0); };
  // the odd carrot in a hand: top in the right hand, the root hanging / tilted (tilt: 0 hangs, PI/2 sideways)
  const carrotIn = (p, side, c, tilt = 0.6, spin = 0) => { oddC.visible = true; oddC.position.copy(c); oddC.rotation.set(0, p.root.rotation.y + spin, 0); oddC.rotateZ((side === 'R' ? 1 : -1) * tilt); p.set({ [side === 'R' ? 'handR' : 'handL']: 'grip' }); p.reach(side, c.clone().add(V(0, 0.03, 0))); oddC.updateMatrixWorld(true); return cRing.getWorldPosition(V(0, 0, 0)); };
  const hold = (p, obj, c, spread = 0.12, ry = null) => { obj.visible = true; obj.position.copy(c); obj.rotation.set(0, ry === null ? p.root.rotation.y : ry, 0); p.set({ handR: 'grip', handL: 'grip' }); p.reach('R', c.clone().addScaledVector(rightOf(p), spread).add(V(0, 0.06, 0))); p.reach('L', c.clone().addScaledVector(rightOf(p), -spread).add(V(0, 0.06, 0))); return c; };
  const torchAt = (p, side, target, d = 0.32, s = 0.15, h = -0.05) => { const c = rel(p, d, side === 'R' ? s : -s, h); torch.visible = true; torch.position.copy(c); torch.lookAt(target); p.set({ [side === 'R' ? 'handR' : 'handL']: 'grip' }); p.reach(side, c); spot.visible = true; spot.position.copy(target).add(V(0, 0.01, 0)); spot.rotation.set(-Math.PI / 2, 0, 0); };
  const K = {}; // per-frame anchors filled by the casts (for the cameras)

  // ---------- kitchen states ----------
  const T = KI.TABLE;
  // the baking things turned round to the window side of the table, so Lena bakes facing the room (back wall behind her)
  KU.baking.rotation.y = Math.PI; KU.baking.position.z = -0.15;
  const BAKE = V(0.15, 0, -1.04);
  const pinHome = KU.pin.position.clone();
  const baking = (tv, rollAmt = 1, s = {}) => {
    stand(lena, BAKE.x, BAKE.z, 0, tv, 1, { hunch: 0.35, lookY: -0.55, ...CALM, ...s });
    const k = Math.sin(tv * 3.2) * 0.5 + 0.5; KU.pin.position.set(pinHome.x, pinHome.y, pinHome.z - 0.06 + 0.14 * k * rollAmt);
    kit.updateMatrixWorld(true); const pw = KU.pin.getWorldPosition(V(0, 0, 0));
    lena.set({ handR: 'flat', handL: 'flat' }); lena.reach('R', pw.clone().add(V(-0.12, 0.035, 0))); lena.reach('L', pw.clone().add(V(0.12, 0.035, 0)));
    K.pin = pw;
  };
  const hookCast = (tv) => {
    KU.state('1995'); KU.pin.position.copy(pinHome);
    stand(lena, BAKE.x, BAKE.z, 0, tv, 1, { ...TENSE, worry: 0.7, lookY: -0.3, lookX: -0.15 });
    lena.set({ handL: 'open', handR: 'flat' }); lena.reach('L', rel(lena, 0.3, -0.06, 0.08)); lena.reach('R', rel(lena, 0.13, 0.04, 0.03));
  };
  const hookCam = () => { const f = face(lena); return { pos: front(lena, 1.0, -0.32, 0.04), look: f.clone().add(V(0, -0.1, 0)), lens: 26, focus: f, fstop: 2.6 }; };
  const SINK = V(0.5, 0, -2.15);
  const atSink = (p, tv, s = {}) => stand(p, SINK.x, SINK.z, Math.PI, tv, 2, { hunch: 0.15, lookY: -0.5, ...s });

  // ---------- farm states ----------
  const PULL = FA.PULL; // the carrot row, Lena kneels at z +0.45 facing -z
  const KNEEL = V(PULL.x, 0, PULL.z + 0.42);
  const season = (name, night = false) => { FU.season(name); FU.night(night); FU.basket.position.set(-0.6, 0, 3.25); FU.barrow.position.copy(FA.BARROW); FU.barrow.rotation.set(0, -0.6, 0); };
  FU.barrow.rotation.order = 'YXZ';
  const pulling = (tv, k, s = {}) => { // k: 0 the hands on the tops .. 1 the root out of the soil
    kneel(lena11, KNEEL.x, KNEEL.z, Math.PI, tv, 3, { lookY: -0.6, hunch: 0.45, ...s });
    const top = V(PULL.x, lerp(0.32, 0.58, ease(k)), PULL.z + 0.2);
    plainC.visible = true; plainC.position.copy(top); plainC.rotation.set(0, 0, 0.1);
    lena11.set({ handR: 'grip', handL: 'grip' }); lena11.reach('R', top.clone().add(V(0.035, 0.03, 0.0))); lena11.reach('L', top.clone().add(V(-0.03, 0.06, 0.0)));
    K.top = top;
  };
  // Lena (2011) standing in the garden with the odd carrot up in her right hand, the left fingers at the ring
  const GARDEN = V(0.9, 0, 3.15);
  const showCarrot = (p, tv, ry, s = {}, d = 0.3, h = 0.12, tilt = 1.25) => {
    const c = rel(p, d, 0.1, h); const r = carrotIn(p, 'R', c, tilt, -0.7);
    p.set({ handL: 'point' }); p.reach('L', r.clone().addScaledVector(rightOf(p), -0.012).add(V(0, -0.012, 0.0)));
    K.ring = r; K.carrot = c; return r;
  };

  const post = makePost(renderer, W, H);

  // ---------- captions, word cards, lower thirds ----------
  const chunks = []; let cur = [];
  for (const w of words) { cur.push(w); if (cur.length === 3 || /[.,!?:]$/.test(w.w) || /\.\.\.$/.test(w.w)) { chunks.push(cur); cur = []; } }
  if (cur.length) chunks.push(cur);
  const capChunks = chunks.map((c, i) => ({ text: c.map((w) => w.w).join(' '), s: c[0].s + O, e: Math.min((chunks[i + 1] ? chunks[i + 1][0].s : c[c.length - 1].e + 0.6) + O, c[c.length - 1].e + O + 0.9) }));
  const CARDS = [
    [9.37, 11.15, 'MORA, SWEDEN'], [11.26, 13.0, 'DECEMBER 1995'], [36.31, 38.2, '16 YEARS LATER'], [38.32, 40.0, 'OCTOBER 2011'], [64.06, 65.1, 'THE TWIST'],
  ].map(([s, e, text]) => ({ s: s + O, e: e + O, text }));
  const LOWER = [{ s: 6.99 + O, e: 8.95 + O, text: 'LENA PÅHLSSON', sub: 'FARM NEAR MORA' }];
  let capKey = '';
  function drawText(t) {
    const ch = capChunks.find((c) => t >= c.s && t < c.e);
    const cd = CARDS.find((c) => t >= c.s && t < c.e);
    const lo = LOWER.find((c) => t >= c.s && t < c.e);
    const pop2 = ch ? Math.min(1, (t - ch.s) / 0.12) : 1;
    const cpop = cd ? Math.min(1, (t - cd.s) / 0.16) : 1;
    const lpop = lo ? Math.min(1, (t - lo.s) / 0.3) : 1;
    const key = (ch ? ch.text + pop2.toFixed(2) : '') + '|' + (cd ? cd.text + cpop.toFixed(2) : '') + '|' + (lo ? lo.text + lpop.toFixed(2) : '');
    if (key === capKey) return;
    capKey = key;
    const g = post.capCanvas.getContext('2d');
    g.clearRect(0, 0, W, H);
    g.lineJoin = 'round'; g.textAlign = 'center'; g.textBaseline = 'middle';
    if (ch) {
      const size = 92 * (1.15 - 0.15 * pop2);
      g.font = `900 ${size}px Poppins`;
      const tx = ch.text.replace(/[.,:]$/, '');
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
      g.fillStyle = '#d8a028'; g.fillRect(-w / 2 - 34, 56, w + 68, 16);
      g.fillStyle = PAL.cream; g.fillText(cd.text, 0, 4);
      g.restore();
    }
    if (lo) {
      const x = 70 - (1 - expoOut(lpop)) * 400, y = H * 0.635;
      g.textAlign = 'left'; g.font = '900 64px Poppins'; const w0 = g.measureText(lo.text).width; const kk = Math.min(1, 900 / (w0 + 48)); g.font = `900 ${Math.floor(64 * kk)}px Poppins`; const w = g.measureText(lo.text).width;
      g.fillStyle = PAL.ink; g.fillRect(x - 24, y - 52, w + 48, 104);
      g.fillStyle = '#d8a028'; g.fillRect(x - 24, y - 52, 12, 104);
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
  const ecu = (tgt, dir, dist, lens = 30, up = 0.0) => ({ pos: tgt.clone().addScaledVector(dir.clone().normalize(), dist).add(V(0, up, 0)), look: tgt.clone(), lens, focus: tgt.clone(), fstop: 2.2 });

  // ===== HOOK "She lost her wedding ring in the kitchen...": 1995, flour on the table, she stares at her bare hand
  shot(-1, 1.4, 'kitchen', 'kitchen', hookCast, () => hookCam(), { zm: { preset: 'pushFace', dolly: 0 } });
  // the ring on the saucer by the sink, the bowl of peels right beside it
  shot(1.4, 2.68, 'kitchen', 'kitchen', () => { KU.state('1995'); ringAt(KI.SAUCER.clone().add(V(0, 0.012, 0))); ring.scale.setScalar(1.4); ring.userData.spark.material.opacity = 0.4; },
    () => { const r = KI.SAUCER.clone().add(V(0.2, 0.02, 0)); return { pos: KI.SAUCER.clone().add(V(-0.3, 0.22, 0.38)), look: r, lens: 32, focus: KI.SAUCER, fstop: 2.0 }; }, { zm: { preset: 'drift' } });
  // "and sixteen years later": October 2011, the garden from above, Lena kneeling in the carrot rows
  shot(2.68, 3.76, 'farm', 'autumn', (tv, u) => { season('autumn'); pulling(tv, 0.1); },
    () => ({ pos: V(2.0, 5.0, 11), look: V(0.3, 0.4, 2.6), lens: 28, focus: V(0.3, 0.4, 2.8), fstop: 8 }), { zm: { preset: 'pullReveal', dolly: -0.15 } });
  shot(3.76, 4.66, 'farm', 'autumn', (tv, u) => { season('autumn'); pulling(tv, 0.1 + 0.5 * u, { ...TENSE, worry: 0.1, mouth: 'line' }); },
    () => { const f = face(lena11); return { pos: V(KNEEL.x + 0.85, 0.9, KNEEL.z - 0.8), look: lv(f, K.top, 0.5), lens: 26, focus: f, fstop: 3 }; }, { zm: { preset: 'pushFace' } });
  // "it came back.": the odd carrot comes up, the ring round it
  shot(4.66, 5.96, 'farm', 'autumn', (tv, u) => { season('autumn'); kneel(lena11, KNEEL.x, KNEEL.z, Math.PI, tv, 3, { lookY: -0.2, hunch: 0.25, ...SHOCK, shock: 0.3 }); showCarrot(lena11, tv, Math.PI, {}, 0.32, lerp(-0.1, 0.05, ease(u)), 1.2); },
    () => { const r = K.ring; return { pos: r.clone().addScaledVector(fwdOf(lena11), 0.42).addScaledVector(rightOf(lena11), 0.12).add(V(0, 0.06, 0)), look: r, lens: 32, focus: r, fstop: 2.0 }; }, { zm: { preset: 'rushAtLens' } });
  // "On a carrot."
  shot(5.96, 6.99, 'farm', 'autumn', (tv) => { season('autumn'); kneel(lena11, KNEEL.x, KNEEL.z, Math.PI, tv, 3, { lookY: -0.2, ...JOY }); showCarrot(lena11, tv, Math.PI, {}, 0.32, 0.05, 1.2); },
    () => { const r = K.ring; return { pos: r.clone().add(V(-0.3, 0.12, -0.42)), look: r.clone().add(V(0, 0.05, 0)), lens: 26, focus: r, fstop: 2.4 }; }, { zm: { preset: 'orbitHero', orbit: 16, push: -0.1 } });
  // "Lena Pahlsson.": her portrait in the garden, the carrot in her hand
  shot(6.99, 8.51, 'farm', 'autumn', (tv) => { season('autumn'); stand(lena11, GARDEN.x, GARDEN.z, 0.25, tv, 3, { ...JOY, mouthOpen: 0.3, lookY: 0.02 }); showCarrot(lena11, tv, 0.25, {}, 0.3, 0.05, 1.1); },
    () => { const f = face(lena11); return { pos: front(lena11, 1.35, 0.25, -0.12), look: f.clone().add(V(0, -0.16, 0)), lens: 28, focus: f, fstop: 3 }; }, { zm: { preset: 'pushFace', dolly: 0 } });
  // "She lives on a farm near Mora, in Sweden.": the red farmhouse, the garden, the birches; then out over the lake
  shot(8.51, 9.9, 'farm', 'autumn', (tv) => { season('autumn'); stand(lena11, GARDEN.x, GARDEN.z, Math.PI + 0.3, tv, 3, { lookY: 0.1 }); },
    () => ({ pos: V(-2, 2.6, 6.5), look: V(0.5, 2.2, -9), lens: 22, focus: V(0, 2, -6), fstop: 10 }), { zm: { preset: 'pullReveal', dolly: -0.1 } });
  shot(9.9, 11.26, 'farm', 'autumn', (tv) => { season('autumn'); stand(lena11, GARDEN.x, GARDEN.z, Math.PI + 0.3, tv, 3, { lookY: 0.1 }); },
    () => ({ pos: V(4, 7, 12), look: V(0, 2, -12), lens: 22, focus: V(0, 2, -12), fstop: 12 }), { zm: { preset: 'craneUp', crane: 0.3 } });
  // "December 1995.": the farm at dusk in snow, the windows lit
  shot(11.26, 13.16, 'farm', 'dusk', () => { season('winter', true); },
    () => ({ pos: V(-2.5, 3.0, 6), look: V(0, 2.6, -9), lens: 24, focus: V(0, 2.5, -9), fstop: 10 }), { zm: { preset: 'craneDown', crane: -0.2 } });
  // "It's Christmas, and Lena is baking.": the kitchen, the advent candles in the window, the dough
  shot(13.16, 14.23, 'kitchen', 'kitchen', (tv) => { KU.state('1995'); baking(tv); },
    () => ({ pos: V(2.5, 1.75, 2.2), look: V(-0.3, 1.0, -0.9), lens: 22, focus: face(lena), fstop: 5 }), { zm: { preset: 'slideFaces', dolly: 0 } });
  shot(14.23, 15.72, 'kitchen', 'kitchen', (tv) => { KU.state('1995'); baking(tv, 1, { lookY: -0.5, mouth: 'line', brow: -0.1 }); },
    () => { const f = face(lena); return { pos: front(lena, 1.15, 0.35, -0.02), look: lv(f, K.pin, 0.3), lens: 26, focus: f, fstop: 2.8 }; }, { zm: { preset: 'pushFace', dolly: 0 } });
  // "Flour everywhere.": from above the table, flour, gingerbread, the pin rolling
  shot(15.72, 17.42, 'kitchen', 'kitchen', (tv) => { KU.state('1995'); baking(tv); },
    () => ({ pos: V(0.2, 2.0, -0.25), look: V(0.12, 0.8, -0.68), lens: 20, focus: V(0.12, 0.8, -0.68), fstop: 6 }), { zm: { preset: 'topDownSpin' } });
  // "Dough on her hands.": she lifts her hands, sticky with dough
  const doughHands = (tv) => { KU.state('1995'); KU.pin.position.copy(pinHome); stand(lena, BAKE.x, BAKE.z, 0, tv, 1, { lookY: -0.45, brow: 0.15, mouth: 'flat' }); lena.set({ handR: 'open', handL: 'open' }); lena.reach('R', rel(lena, 0.24, 0.1, -0.05)); lena.reach('L', rel(lena, 0.24, -0.1, -0.05)); };
  shot(17.42, 18.68, 'kitchen', 'kitchen', doughHands,
    () => { const h = rel(lena, 0.3, 0, -0.05); const f = face(lena); return { pos: h.clone().addScaledVector(fwdOf(lena), 0.55).add(V(0.12, 0.02, 0)), look: lv(h, f, 0.35), lens: 28, focus: h, fstop: 2.4 }; }, { zm: { preset: 'craneUp', dolly: 0, crane: 0.06 } });
  // "So she takes off her ring...": the right hand slides it off the left ring finger
  const takeOff = (tv, u) => {
    KU.state('1995'); KU.pin.position.copy(pinHome); stand(lena, BAKE.x, BAKE.z, 0, tv, 1, { lookY: -0.55, hunch: 0.1 });
    lena.set({ handL: 'open', handR: 'point' }); lena.reach('L', rel(lena, 0.3, -0.04, -0.02));
    const a = lerp(0.0, 0.06, ease(u * 1.15)); const r = onFinger(lena, 'L', a); ring.scale.setScalar(1.6); lena.reach('R', r.clone().addScaledVector(K.fdir, 0.045).add(V(0, 0.02, 0)));
    K.ring = r;
  };
  shot(18.68, 20.24, 'kitchen', 'kitchen', takeOff,
    () => { const r = K.ring; return { pos: r.clone().addScaledVector(fwdOf(lena), 0.34).addScaledVector(rightOf(lena), -0.16).add(V(0, 0.12, 0)), look: r, lens: 32, focus: r, fstop: 2.0 }; }, { zm: { preset: 'pushFace' } });
  // "and puts it down.": on the saucer by the sink, next to the peel bowl
  shot(20.24, 21.4, 'kitchen', 'kitchen', (tv, u) => {
    KU.state('1995'); atSink(lena, tv, { lookY: -0.6, lookX: 0.1 });
    const sp = KI.SAUCER.clone().add(V(0, 0.012, 0)); const hi = sp.clone().add(V(-0.04, 0.12, 0.08)); const p = lv(hi, sp, ease(clamp01(u * 1.4)));
    ringAt(p); lena.set({ handR: 'grip', handL: 'flat' }); lena.reach('R', p.clone().add(V(-0.01, 0.025, 0.02))); lena.reach('L', V(SINK.x - 0.25, KI.TOP_Y + 0.03, KI.BACK_Z + 0.55)); K.ring = p;
  }, () => { const r = K.ring; return { pos: KI.SAUCER.clone().add(V(0.7, 0.45, 0.25)), look: lv(r, face(lena), 0.35), lens: 26, focus: r, fstop: 2.6 }; }, { zm: { preset: 'craneDown', crane: -0.15 } });
  // "Later, she looks for it.": the saucer is empty, the peel bowl is gone
  const looking = (tv, s = {}) => { KU.state('1995'); KU.bowl.visible = false; atSink(lena, tv, { lookY: -0.55, lookX: 0.15, ...TENSE, ...s }); lena.set({ handR: 'flat', handL: 'flat' }); lena.reach('R', V(SINK.x + 0.2, KI.TOP_Y + 0.025, KI.BACK_Z + 0.55)); lena.reach('L', V(SINK.x - 0.2, KI.TOP_Y + 0.025, KI.BACK_Z + 0.55)); };
  shot(21.4, 22.97, 'kitchen', 'back', (tv) => looking(tv),
    () => { const f = face(lena); return { pos: V(SINK.x - 1.0, 1.55, SINK.z - 0.05), look: lv(f, KI.SAUCER, 0.5), lens: 24, focus: f, fstop: 3 }; }, { zm: { preset: 'pullReveal', dolly: -0.15 } });
  // "It's gone."
  shot(22.97, 23.99, 'kitchen', 'back', (tv) => { looking(tv, { ...SHOCK, lookY: -0.1, lookX: 0.4 }); },
    () => { const f = face(lena); return { pos: f.clone().addScaledVector(rightOf(lena), 0.45).addScaledVector(fwdOf(lena), 0.4), look: f, lens: 30, focus: f, fstop: 2.2 }; }, { zm: { preset: 'crashFace', dolly: 0 } });
  // "They search the whole kitchen. Every corner.": Ola on his knees under the table, Lena at the drawers
  const searching = (tv) => {
    KU.state('1995'); KU.bowl.visible = false;
    kneel(ola, 0.95, 0.55, Math.PI + 0.5, tv, 5, { lookY: -0.4, hunch: 0.6, armR: 0.35, armL: 0.35, elbowR: 0.5, elbowL: 0.5, ...TENSE });
    stand(lena, 2.6, -2.05, Math.PI, tv, 2, { lookY: -0.5, hunch: 0.2, ...TENSE }); lena.set({ handR: 'grip', handL: 'flat' }); lena.reach('R', V(2.8, KI.TOP_Y + 0.025, KI.BACK_Z + 0.55)); lena.reach('L', V(2.35, KI.TOP_Y + 0.025, KI.BACK_Z + 0.55));
  };
  shot(23.99, 25.63, 'kitchen', 'back', searching,
    () => ({ pos: V(-2.4, 1.9, 2.4), look: V(1.4, 0.7, -1.2), lens: 22, focus: V(1.2, 0.7, -0.5), fstop: 5 }), { zm: { preset: 'whipTo' } });
  shot(25.63, 26.71, 'kitchen', 'back', (tv) => { KU.state('1995'); KU.bowl.visible = false; kneel(ola, -1.9, -1.75, Math.PI - 0.6, tv, 5, { lookY: -0.6, hunch: 0.7, ...TENSE }); torchAt(ola, 'R', V(-2.45, 0.05, -2.3), 0.3, 0.12, -0.15); },
    () => { const f = face(ola); return { pos: V(-1.0, 0.7, -1.05), look: f.clone().add(V(0, 0.05, 0)), lens: 22, focus: f, fstop: 2.6 }; }, { zm: { preset: 'groundLookUp' } });
  // "Years later, they even rebuild the kitchen.": the stove pulled out, floorboards up, a ladder
  shot(26.71, 28.0, 'kitchen', 'reno', (tv, u) => { KU.state('reno'); walkTo(ola, V(-0.3, 0, 1.6), V(0.9, 0, 0.9), u, 6); hold(ola, plank, rel(ola, 0.05, 0.0, 0.14), 0.25, ola.root.rotation.y + Math.PI / 2); ola.set({ ...CALM, lookY: -0.1 }); kneel(lena, KI.HOLE.x + 0.55, KI.HOLE.z + 0.15, -Math.PI / 2 - 0.2, tv, 2, { lookY: -0.6, hunch: 0.5 }); lena.set({ handR: 'relax', handL: 'relax' }); },
    () => ({ pos: V(2.6, 1.8, 0.2), look: V(-1.2, 0.7, -0.4), lens: 22, focus: V(0, 0.9, 0.5), fstop: 5 }), { zm: { preset: 'craneUp', dolly: 0, crane: 0.15 } });
  shot(28.0, 29.45, 'kitchen', 'reno', (tv) => { KU.state('reno'); kneel(lena, KI.HOLE.x + 0.55, KI.HOLE.z + 0.15, -Math.PI / 2 - 0.2, tv, 2, { lookY: -0.6, hunch: 0.5, ...TENSE, worry: 0.2 }); lena.set({ handR: 'relax', handL: 'relax' }); },
    () => { const f = face(lena); return { pos: f.clone().add(V(-0.7, 0.25, 0.75)), look: f.clone().add(V(-0.3, -0.35, 0)), lens: 24, focus: f, fstop: 3 }; }, { zm: { preset: 'orbitHero', orbit: 16, push: -0.1 } });
  // "They look behind the stove.": Ola shines the torch into the gap behind it
  const STV = KI.STOVE.clone().add(V(0.45, 0, 0.75));
  shot(29.45, 31.05, 'kitchen', 'reno', (tv) => { KU.state('reno'); stand(ola, STV.x + 0.55, STV.z - 0.55, -2.2, tv, 5, { lookY: -0.5, hunch: 0.4, ...TENSE }); torchAt(ola, 'R', V(KI.STOVE.x, 0.02, KI.STOVE.z - 0.15), 0.32, 0.1, -0.05); ola.set({ handL: 'flat' }); ola.reach('L', STV.clone().add(V(0.3, 0.88, -0.15))); },
    () => { const f = face(ola); return { pos: front(ola, 0.85, 0.35, 0.0), look: lv(f, V(KI.STOVE.x, 0.3, KI.STOVE.z), 0.25), lens: 26, focus: f, fstop: 2.8 }; }, { zm: { preset: 'pushFace' } });
  // "Under the floor.": from down in the gap, the two faces and the torch
  const underFloor = (tv) => { KU.state('reno'); kneel(ola, KI.HOLE.x - 0.1, KI.HOLE.z + 0.62, Math.PI, tv, 5, { lookY: -0.85, hunch: 0.6, ...TENSE }); torchAt(ola, 'R', V(KI.HOLE.x, -0.3, KI.HOLE.z), 0.3, 0.1, -0.15); kneel(lena, KI.HOLE.x + 0.72, KI.HOLE.z + 0.1, -Math.PI / 2, tv, 2, { lookY: -0.8, hunch: 0.55, ...TENSE }); lena.set({ handR: 'relax', handL: 'relax' }); };
  shot(31.05, 32.14, 'kitchen', 'reno', underFloor,
    () => { const m = lv(face(ola), face(lena), 0.5); return { pos: V(KI.HOLE.x + 0.15, 0.05, KI.HOLE.z - 0.15), look: m, lens: 20, focus: m, fstop: 4 }; }, { zm: { preset: 'groundLookUp', crane: 0.04 } });
  // "Nothing.": the empty gap, the torch spot
  shot(32.14, 33.1, 'kitchen', 'reno', underFloor,
    () => ({ pos: V(KI.HOLE.x, 1.6, KI.HOLE.z - 0.35), look: V(KI.HOLE.x, 0, KI.HOLE.z - 0.05), lens: 20, focus: V(KI.HOLE.x, -0.2, KI.HOLE.z), fstop: 6 }), { zm: { preset: 'topDownSpin' } });
  // "The ring is lost for good.": Lena at the window, the snowy garden outside
  shot(33.1, 34.16, 'kitchen', 'reno', (tv) => { KU.state('reno'); stand(lena, KI.WIN.x - 0.35, KI.BACK_Z + 0.85, Math.PI + 0.25, tv, 2, { ...TENSE, worry: 0.6, mouth: 'flat', lookY: 0.05 }); lena.set({ handR: 'flat', handL: 'flat' }); lena.reach('R', V(KI.WIN.x - 0.2, KI.TOP_Y + 0.025, KI.BACK_Z + 0.5)); lena.reach('L', V(KI.WIN.x - 0.6, KI.TOP_Y + 0.025, KI.BACK_Z + 0.5)); },
    () => { const f = face(lena); return { pos: f.clone().add(V(-0.85, 0.1, 0.55)), look: lv(f, KI.WIN, 0.4), lens: 26, focus: f, fstop: 2.8 }; }, { zm: { preset: 'pullReveal', dolly: -0.1 } });
  // the compost heap out in the snow at night, the house windows lit
  shot(34.16, 35.21, 'farm', 'night', () => { season('winter', true); },
    () => ({ pos: FA.COMPOST.clone().add(V(-1.4, 1.6, 3.0)), look: FA.COMPOST.clone().add(V(0, 0.3, 0)), lens: 24, focus: FA.COMPOST, fstop: 4 }), { zm: { preset: 'craneDown', crane: -0.15 } });
  // "Or is it?": the soil cutaway in winter, the ring lying down there
  shot(35.21, 36.31, 'soil', 'soil', (tv, u) => { SU.grow(0); SU.winter(true); SU.ring.rotation.set(0.5, 0, 0.1); SU.ring.userData.spark.material.opacity = bump(u, 0.35, 0.3); },
    () => { const r = SO.RING; return { pos: r.clone().add(V(0.05, 0.08, 0.42)), look: r.clone().add(V(0, 0.04, 0)), lens: 26, focus: r, fstop: 2.4 }; }, { zm: { preset: 'rushAtLens' } });
  // "Sixteen years pass.": the seasons go round over the garden, then the carrot grows down through the ring
  const seasonAt = (u, n = 7) => SEASONS[Math.floor(u * n) % 4];
  shot(36.31, 37.3, 'farm', (tv) => seasonAt(clamp01((tv - 36.31) / 0.99)), (tv) => { season(seasonAt(clamp01((tv - 36.31) / 0.99))); },
    () => ({ pos: V(9.5, 4.2, 9.5), look: V(1.5, 0.6, 1.2), lens: 22, focus: V(2, 0.5, 2), fstop: 8 }), { zm: { preset: 'pullReveal', dolly: -0.12 } });
  shot(37.3, 38.32, 'soil', 'soil', (tv, u) => { SU.grow(lerp(0.05, 0.7, u)); SU.winter(false); },
    () => { const r = SO.RING; return { pos: r.clone().add(V(-0.25, 0.25, 0.75)), look: r.clone().add(V(0, 0.06, 0)), lens: 24, focus: r, fstop: 3 }; }, { zm: { preset: 'craneUp', dolly: 0, crane: 0.06 } });
  // "October 2011.": the farm in autumn, yellow birches
  shot(38.32, 40.06, 'farm', 'autumn', (tv, u) => { season('autumn'); walkTo(lena11, V(-3.2, 0, -4.5), V(-1.6, 0, -1.0), u, 7); },
    () => ({ pos: V(-8, 5, 10), look: V(-1, 1.2, -3), lens: 22, focus: V(-1, 1, -3), fstop: 10 }), { zm: { preset: 'craneDown', crane: -0.2 } });
  // "Lena is out in the vegetable garden, pulling up the last carrots of the year."
  const basketAt = (p, side) => { const h = rel(p, 0.06, side === 'R' ? 0.24 : -0.24, -0.48); FU.basket.position.set(h.x, h.y - 0.22, h.z); FU.basket.rotation.y = p.root.rotation.y; p.set({ [side === 'R' ? 'handR' : 'handL']: 'grip' }); p.reach(side, h.clone().add(V(0, 0.0, 0))); };
  shot(40.06, 41.9, 'farm', 'autumn', (tv, u) => { season('autumn'); walkTo(lena11, V(2.4, 0, 3.2), V(0.55, 0, 3.2), u, 8); lena11.set({ lookY: -0.3, lookX: 0.2 }); basketAt(lena11, 'R'); },
    () => { const f = face(lena11); return { pos: f.clone().add(V(-0.6, 0.1, 1.6)), look: f.clone().add(V(0, -0.3, 0)), lens: 24, focus: f, fstop: 3.5 }; }, { zm: { preset: 'slideFaces', dir: 1 } });
  const basketBy = () => { FU.basket.position.set(KNEEL.x - 0.45, 0, KNEEL.z + 0.05); FU.basket.rotation.y = 0; };
  shot(41.9, 43.0, 'farm', 'autumn', (tv, u) => { season('autumn'); basketBy(); pulling(tv, u, { ...CALM, brow: 0.1 }); },
    () => { const f = face(lena11); return { pos: f.clone().add(V(-0.55, 0.0, -0.75)), look: lv(f, K.top, 0.45), lens: 26, focus: f, fstop: 2.8 }; }, { zm: { preset: 'pushFace', dolly: 0 } });
  shot(43.0, 44.26, 'farm', 'autumn', (tv, u) => { season('autumn'); basketBy(); kneel(lena11, KNEEL.x, KNEEL.z, Math.PI, tv, 3, { lookY: -0.5, lookX: -0.3, hunch: 0.35 }); const c = lv(rel(lena11, 0.35, -0.12, -0.2), FU.basket.position.clone().add(V(0, 0.4, 0)), ease(u)); plainC.visible = true; plainC.position.copy(c); plainC.rotation.set(0, 0, 0.2); lena11.set({ handL: 'grip' }); lena11.reach('L', c.clone().add(V(0, 0.02, 0))); K.top = c; },
    () => { const b = FU.basket.position.clone().add(V(0, 0.25, 0)); return { pos: b.clone().add(V(-0.55, 0.45, 0.65)), look: lv(b, face(lena11), 0.4), lens: 24, focus: b, fstop: 3 }; }, { zm: { preset: 'pullReveal', dolly: -0.1 } });
  // "One of them looks strange.": she holds it up, puzzled
  shot(44.26, 46.04, 'farm', 'autumn', (tv) => { season('autumn'); basketBy(); kneel(lena11, KNEEL.x, KNEEL.z, Math.PI, tv, 3, { lookY: -0.15, brow: 0.35, worry: 0.2, mouth: 'flat', hunch: 0.15 }); showCarrot(lena11, tv, Math.PI, {}, 0.3, 0.02, 1.3); },
    () => { const f = face(lena11); return { pos: lv(f, K.ring, 0.5).addScaledVector(fwdOf(lena11), 0.9).add(V(0.25, 0.05, 0)), look: lv(f, K.ring, 0.5), lens: 26, focus: f, fstop: 3 }; }, { zm: { preset: 'pushFace' } });
  // "Small. Funny shaped.": round the little carrot in her fingers
  shot(46.04, 47.66, 'farm', 'autumn', (tv, u) => { season('autumn'); basketBy(); kneel(lena11, KNEEL.x, KNEEL.z, Math.PI, tv, 3, { lookY: -0.2, brow: 0.3, hunch: 0.15 }); showCarrot(lena11, tv, Math.PI, {}, 0.3, 0.02, 1.3 + 0.2 * Math.sin(u * 3)); },
    () => { const c = K.ring; return { pos: c.clone().addScaledVector(fwdOf(lena11), 0.42).addScaledVector(rightOf(lena11), -0.1).add(V(0, 0.08, 0)), look: c, lens: 30, focus: c, fstop: 2.0 }; }, { zm: { preset: 'orbitHero', orbit: 18, push: -0.12 } });
  // "She almost throws it away.": up on her feet, the arm back toward the compost heap
  const THROW = V(3.0, 0, 2.3), tAng = Math.atan2(FA.COMPOST.x - THROW.x, FA.COMPOST.z - THROW.z);
  const throwing = (tv, k, s = {}) => { season('autumn'); stand(lena11, THROW.x, THROW.z, tAng, tv, 3, { lookY: -0.05, bodyYaw: -0.25 * k, ...s }); const c = rel(lena11, lerp(0.25, -0.1, k), 0.22, lerp(0.05, 0.42, k)); const r = carrotIn(lena11, 'R', c, 2.4, 0); lena11.set({ handL: 'relax' }); K.ring = r; K.carrot = c; };
  shot(47.66, 49.3, 'farm', 'autumn', (tv, u) => throwing(tv, ease(u * 1.3), { brow: 0.2, mouth: 'flat' }),
    () => ({ pos: V(0.6, 1.5, 4.6), look: V(4.2, 1.0, 1.6), lens: 22, focus: face(lena11), fstop: 5 }), { zm: { preset: 'whipTo' } });
  // "Then she sees something shine.": the glint, her eyes
  shot(49.3, 50.2, 'farm', 'autumn', (tv, u) => { throwing(tv, 0.6); cRing.userData.spark.material.opacity = bump(u, 0.55, 0.45); },
    () => { const r = K.ring; return { pos: r.clone().addScaledVector(fwdOf(lena11), 0.45).add(V(0, 0.05, 0)).addScaledVector(rightOf(lena11), 0.25), look: r, lens: 30, focus: r, fstop: 2.0 }; }, { zm: { preset: 'rushAtLens' } });
  shot(50.2, 51.16, 'farm', 'autumn', (tv) => { throwing(tv, 0.8, { ...SHOCK, lookY: 0.25, lookX: 0.35 }); },
    () => { const f = face(lena11); return { pos: front(lena11, 0.75, -0.2, -0.02), look: f, lens: 30, focus: f, fstop: 2.2 }; }, { zm: { preset: 'crashFace', dolly: 0 } });
  // "Her wedding ring. Wrapped tight around the carrot."
  shot(51.16, 52.31, 'farm', 'autumn', (tv) => { season('autumn'); stand(lena11, THROW.x, THROW.z, tAng, tv, 3, { lookY: -0.35, ...SHOCK, shock: 0.2 }); showCarrot(lena11, tv, tAng, {}, 0.28, 0.0, 1.35); cRing.userData.spark.material.opacity = 0.5; },
    () => { const r = K.ring; return { pos: r.clone().addScaledVector(fwdOf(lena11), 0.42).addScaledVector(rightOf(lena11), -0.22).add(V(0, -0.04, 0)), look: r, lens: 30, focus: r, fstop: 2.0 }; }, { zm: { preset: 'pullReveal', dolly: -0.1 } });
  shot(52.31, 53.93, 'farm', 'autumn', (tv) => { season('autumn'); stand(lena11, THROW.x, THROW.z, tAng, tv, 3, { lookY: -0.35, ...JOY, mouthOpen: 0.3 }); showCarrot(lena11, tv, tAng, {}, 0.28, 0.0, 1.35); },
    () => { const r = K.ring; return { pos: r.clone().addScaledVector(fwdOf(lena11), 0.5).addScaledVector(rightOf(lena11), -0.3).add(V(0, 0.02, 0)), look: lv(r, face(lena11), 0.25), lens: 28, focus: r, fstop: 2.2 }; }, { zm: { preset: 'orbitHero', orbit: 20 } });
  // "The carrot had grown right through it.": the cutaway, the root pushing down through the band
  shot(53.93, 56.1, 'soil', 'soil', (tv, u) => { SU.grow(lerp(0.35, 1, ease(u))); SU.winter(false); },
    () => { const r = SO.RING; return { pos: r.clone().add(V(0.25, 0.25, 0.6)), look: r.clone().add(V(0, -0.02, 0)), lens: 26, focus: r, fstop: 3 }; }, { zm: { preset: 'pullReveal', dolly: -0.12 } });
  // "So how did it get there?": Ola comes over, she shows him
  shot(56.1, 57.53, 'farm', 'autumn', (tv, u) => { season('autumn'); stand(lena11, THROW.x, THROW.z, tAng - 0.9, tv, 3, { lookY: -0.1, lookX: -0.3, ...JOY, mouthOpen: 0.25, talk: (tv * 3) % 1 }); showCarrot(lena11, tv, tAng - 0.9, {}, 0.3, 0.02, 1.3); const ap = THROW.clone().addScaledVector(fwdOf(lena11), 0.95).addScaledVector(rightOf(lena11), -0.1); stand(ola11, ap.x, ap.z, tAng - 0.9 + Math.PI, tv, 6, { lookY: -0.3, brow: 0.3, mouth: 'o', mouthOpen: 0.3 }); ola11.set({ handR: 'relax' }); },
    () => { const a = face(lena11), b = face(ola11); const m = lv(a, b, 0.5); const side = rightOf(lena11); return { pos: m.clone().addScaledVector(side, 1.55).add(V(0, -0.05, 0)), look: m.clone().add(V(0, -0.15, 0)), lens: 24, focus: m, fstop: 3.5 }; }, { zm: { preset: 'slideFaces', dolly: 0 } });
  // "The family thinks it fell in with the vegetable peels...": back to 1995, the ring slides into the peel bowl
  shot(57.53, 59.0, 'kitchen', 'back', (tv, u) => {
    KU.state('1995'); atSink(lena, tv, { lookY: -0.4, lookX: 0.5 });
    const sp = KI.SAUCER.clone().add(V(0, 0.012, 0)); const b = KI.BOWL.clone().add(V(-0.02, 0.1, 0)); const k = ease(clamp01((u - 0.1) / 0.6));
    const p = lv(sp, b, k).add(V(0, Math.sin(k * Math.PI) * 0.07, 0)); ring.visible = true; ring.position.copy(p); ring.rotation.set(-Math.PI / 2 + k * 2.5, k * 1.2, 0);
    lena.set({ handR: 'flat', handL: 'grip' }); lena.reach('R', lv(sp.clone().add(V(-0.12, 0.02, 0.03)), sp.clone().add(V(0.05, 0.02, 0.02)), ease(clamp01(u / 0.3)))); lena.reach('L', KI.BOWL.clone().add(V(0.12, 0.08, 0.1))); K.ring = p;
  }, () => { const c = lv(KI.SAUCER, KI.BOWL, 0.5).add(V(0, 0.06, 0)); return { pos: c.clone().add(V(0.55, 0.3, 0.15)), look: c, lens: 28, focus: c, fstop: 2.2 }; }, { zm: { preset: 'followFall', crane: -0.08 } });
  // out into the snowy dusk with the bowl, to the compost heap
  const toCompost = (tv, u) => { season('winter', true); const A = FA.COMPOST.clone().add(V(-3.6, 0, 2.6)), B = FA.COMPOST.clone().add(V(-0.95, 0, 0.75)); walkTo(lenaC, A, B, u, 7); lenaC.set({ lookY: -0.2, ...CALM }); hold(lenaC, pbowl, rel(lenaC, 0.3, 0, -0.22), 0.13); };
  shot(59.0, 60.49, 'farm', 'dusk', toCompost,
    () => { const f = face(lenaC); return { pos: f.clone().add(V(-1.6, 0.3, -1.0)), look: f.clone().add(V(0.4, -0.4, 0.2)), lens: 24, focus: f, fstop: 4 }; }, { zm: { preset: 'pullReveal', dolly: -0.1 } });
  // "went into the compost...": tip, the peels fall (and the ring with them)
  shot(60.49, 61.77, 'farm', 'dusk', (tv, u) => {
    season('winter', true); const P = FA.COMPOST.clone().add(V(-0.95, 0, 0.75)); stand(lenaC, P.x, P.z, Math.atan2(0.95, -0.75), tv, 2, { lookY: -0.5, hunch: 0.25 });
    const c = rel(lenaC, 0.36, 0, -0.1); pbowl.visible = true; pbowl.position.copy(c); pbowl.rotation.set(0, lenaC.root.rotation.y, 0); pbowl.rotateX(ease(clamp01(u * 2)) * 1.9);
    lenaC.set({ handR: 'grip', handL: 'grip' }); lenaC.reach('R', c.clone().addScaledVector(rightOf(lenaC), 0.14).add(V(0, 0.05, 0))); lenaC.reach('L', c.clone().addScaledVector(rightOf(lenaC), -0.14).add(V(0, 0.05, 0)));
    const tip = clamp01(u * 2 - 0.4); pbits.forEach((b) => { b.visible = tip < 0.05; });
    falls.forEach((m, i) => { const ti = clamp01(tip * 1.6 - i * 0.04); m.visible = ti > 0 && ti < 1; const st = c.clone().addScaledVector(fwdOf(lenaC), 0.12); const en = FA.COMPOST.clone().add(V(Math.sin(i * 1.7) * 0.3, 0.72, Math.cos(i * 1.7) * 0.25)); m.position.copy(lv(st, en, ti)).add(V(0, -ti * ti * 0.05, 0)); m.rotation.set(i + ti * 6, i * 0.7, ti * 4); });
    ring.visible = tip > 0.1 && tip < 0.75; const rt = clamp01((tip - 0.1) / 0.6); ring.position.copy(lv(c.clone().addScaledVector(fwdOf(lenaC), 0.12), FA.COMPOST.clone().add(V(0.05, 0.75, 0.05)), rt)); ring.rotation.set(rt * 9, rt * 4, 0); ring.userData.spark.material.opacity = 0.8 * bump(rt, 0.4, 0.3); K.ring = ring.position.clone();
  }, () => { const c = FA.COMPOST.clone().add(V(-0.4, 0.7, 0.4)); return { pos: c.clone().add(V(-0.5, 1.4, 1.5)), look: c, lens: 24, focus: c, fstop: 4 }; }, { zm: { preset: 'craneDown', crane: -0.15 } });
  // "and the compost went onto the garden.": spring, Ola wheels it out onto the beds
  const barrowRun = (tv, u) => {
    season('spring'); const A = V(5.2, 0, 3.6), B = V(2.0, 0, 3.0); const pos = lv(A, B, u); const a = Math.atan2(B.x - A.x, B.z - A.z), th = 0.45; const lift = 0.17 - (0.17 * Math.cos(th) - 0.62 * Math.sin(th));
    const bw = FU.barrow; bw.position.set(pos.x, lift + GROUND(pos.x, pos.z), pos.z); bw.rotation.set(th, a, 0); bw.updateMatrixWorld(true);
    const fw = V(Math.sin(a), 0, Math.cos(a)); const ob = pos.clone().addScaledVector(fw, -1.05); place(ola11, ob.x, 0, ob.z, a); ola11.set({ walk: u * 8, walkAmt: 0.8, hunch: 0.3, lookY: -0.2, ...CALM, handR: 'grip', handL: 'grip' });
    for (const [s, sd] of [['R', -1], ['L', 1]]) ola11.reach(s, bw.localToWorld(V(sd * 0.26, 0.277, -0.884))); K.bar = lv(pos, ob, 0.45).setY(0.6);
  };
  shot(61.77, 63.06, 'farm', 'spring', barrowRun,
    () => ({ pos: V(1.0, 1.4, 5.8), look: K.bar, lens: 22, focus: K.bar, fstop: 5 }), { zm: { preset: 'craneUp', dolly: 0, crane: 0.1 } });
  shot(63.06, 64.06, 'soil', 'soil', () => { SU.grow(0.06); SU.winter(false); },
    () => { const r = SO.RING; return { pos: r.clone().add(V(-0.35, 0.3, 0.7)), look: r.clone().add(V(0, 0.08, 0)), lens: 24, focus: r, fstop: 3 }; }, { zm: { preset: 'drift' } });
  // "And the twist?": 2011, the kitchen table, the cleaned ring in her hand
  const TCH = V(-1.15, 0, -0.25), tRy = Math.PI / 2 - 0.3;
  const twist = (tv, s = {}, along = null) => {
    KU.state('2011'); seatAt(lena11, TCH.x, TCH.z, tRy, 0.48, tv, 3, { lookY: -0.4, ...s });
    lena11.set({ handL: 'open', handR: 'grip' }); lena11.reach('L', rel(lena11, 0.34, -0.06, -0.02));
    let r;
    if (along === null) { r = rel(lena11, 0.3, 0.08, 0.05); ringAt(r); ring.scale.setScalar(1.5); ring.rotation.set(0, tRy + 1.3, 0); lena11.set({ handR: 'point' }); lena11.reach('R', r.clone().add(V(0, 0.045, 0)).addScaledVector(rightOf(lena11), 0.03)); }
    else { r = onFinger(lena11, 'L', along); lena11.reach('R', r.clone().addScaledVector(fwdOf(lena11), 0.025).add(V(0, 0.012, 0))); }
    stand(ola11, TCH.x - 0.35, TCH.z + 0.75, tRy + 0.5, tv, 6, { lookY: -0.35, ...JOY, mouthOpen: 0.25 });
    K.ring = r;
  };
  shot(64.06, 65.17, 'kitchen', 'kitchen11', (tv) => twist(tv, { ...CALM, brow: 0.15 }),
    () => { const f = face(lena11); return { pos: front(lena11, 1.2, 0.35, -0.1), look: lv(f, K.ring, 0.35), lens: 26, focus: f, fstop: 2.8 }; }, { zm: { preset: 'pushFace', dolly: 0 } });
  shot(65.17, 66.76, 'kitchen', 'kitchen11', (tv) => { twist(tv, { ...JOY, mouthOpen: 0.25, lookY: -0.3 }); ring.userData.spark.material.opacity = 0.35; },
    () => { const r = K.ring; return { pos: r.clone().add(V(0.55, 0.18, 0.55)), look: lv(r, face(lena11), 0.4), lens: 26, focus: r, fstop: 2.6 }; }, { zm: { preset: 'orbitHero', orbit: 16 } });
  shot(66.76, 68.72, 'kitchen', 'kitchen11', (tv) => twist(tv, { ...JOY, lookY: 0.0, lookX: 0.1 }),
    () => { const f = face(lena11); return { pos: front(lena11, 0.95, -0.3, 0.02), look: f.clone().add(V(0, -0.06, 0)), lens: 28, focus: f, fstop: 2.4 }; }, { zm: { preset: 'drift' } });
  // "but now it's too small for her finger.": stuck at the knuckle
  shot(68.72, 69.9, 'kitchen', 'kitchen11', (tv, u) => twist(tv, { lookY: -0.5, brow: 0.35, mouth: 'flat' }, 0.045 - 0.008 * Math.abs(Math.sin(u * 9))),
    () => { const r = K.ring; return { pos: r.clone().addScaledVector(fwdOf(lena11), 0.3).addScaledVector(rightOf(lena11), 0.12).add(V(0, 0.1, 0)), look: r, lens: 32, focus: r, fstop: 2.0 }; }, { zm: { preset: 'pushFace' } });
  shot(69.9, 70.98, 'kitchen', 'kitchen11', (tv) => twist(tv, { ...JOY, mouthOpen: 0.6, lookY: 0.1, lookX: -0.4 }, 0.045),
    () => { const a = face(lena11), b = face(ola11); const m = lv(a, b, 0.4); return { pos: m.clone().add(V(1.5, 0.05, 0.6)), look: m.clone().add(V(0, -0.2, 0)), lens: 26, focus: m, fstop: 3 }; }, { zm: { preset: 'pullReveal', dolly: -0.12 } });
  // "So she's having it made bigger.": the goldsmith slides it onto the ring mandrel
  shot(70.98, 72.59, 'smith', 'smith', (tv, u) => {
    seatAt(gold, 0.05, 0.42, Math.PI, 0.59, tv, 7, { lookY: -0.55, hunch: 0.35, brow: 0.1 });
    const m = GU.mandrel; m.updateMatrixWorld(true); const along = lerp(0.12, 0.04, ease(u)); const p = m.localToWorld(V(0, along, 0)); ring.visible = true; ring.position.copy(p); ring.quaternion.copy(m.getWorldQuaternion(new THREE.Quaternion())).multiply(QX);
    gold.set({ handR: 'grip', handL: 'grip' }); gold.reach('R', p.clone().add(V(0.0, 0.02, 0.02))); gold.reach('L', m.localToWorld(V(0, -0.2, 0)).add(V(0, 0.02, 0.01))); K.ring = p;
  }, () => { const r = K.ring; return { pos: r.clone().add(V(0.35, 0.25, -0.45)), look: lv(r, face(gold), 0.25), lens: 26, focus: r, fstop: 2.6 }; }, { zm: { preset: 'craneDown', crane: -0.12 } });
  // "Would you have kept looking for sixteen years?": the two of them in the garden, the ring back on
  const outro = (tv, s = {}) => { season('autumn'); stand(lena11, GARDEN.x, GARDEN.z, 0.2, tv, 3, { ...JOY, mouthOpen: 0.2, ...s }); lena11.set({ handL: 'open', handR: 'flat' }); lena11.reach('L', rel(lena11, 0.3, -0.06, -0.02)); onFinger(lena11, 'L', 0.012); lena11.reach('R', rel(lena11, 0.3, -0.02, -0.07)); stand(ola11, GARDEN.x + 0.75, GARDEN.z - 0.2, -0.3, tv, 6, { ...JOY, mouthOpen: 0.15, lookX: -0.3 }); ola11.set({ handL: 'flat' }); ola11.reach('L', lena11.point('chest').add(V(0.17, 0.14, -0.06))); };
  shot(72.59, 73.7, 'farm', 'autumn', (tv) => outro(tv),
    () => { const m = lv(face(lena11), face(ola11), 0.4); return { pos: m.clone().add(V(0.2, 0.3, 3.4)), look: m.clone().add(V(0, -0.35, 0)), lens: 24, focus: m, fstop: 4 }; }, { zm: { preset: 'pullReveal', dolly: -0.15 } });
  shot(73.7, 74.94, 'farm', 'autumn', (tv) => outro(tv, { lookY: 0.02, lookX: 0.02, mouthOpen: 0.3 }),
    () => { const f = face(lena11); return { pos: front(lena11, 1.0, 0.2, 0.0), look: f.clone().add(V(0, -0.08, 0)), lens: 28, focus: f, fstop: 2.4 }; }, { zm: { preset: 'pushFace', dolly: 0 } });
  // "Tell me below.": the ring on her finger again
  shot(74.94, 75.89, 'farm', 'autumn', (tv) => { outro(tv); ring.userData.spark.material.opacity = 0.4; },
    () => { const r = ring.position.clone(); return { pos: r.clone().addScaledVector(fwdOf(lena11), 0.32).addScaledVector(rightOf(lena11), -0.12).add(V(0, 0.1, 0)), look: r, lens: 30, focus: r, fstop: 2.0 }; }, { zm: { preset: 'drift' } });
  // "Because this is the true story of...": back in the 1995 kitchen onto her face (loops to the start)
  const ENDK0 = DURATION - O - 1.6;
  shot(75.89, DURATION - O + 0.01, 'kitchen', 'kitchen', (tv) => hookCast(tv),
    (tv) => { const h = hookCam(), w = ease(clamp01((tv - ENDK0) / 1.6)); const f = face(lena); const a = { pos: V(1.6, 1.85, 1.8), look: f.clone().add(V(0, -0.2, 0)) }; return { pos: lv(a.pos, h.pos, w), look: lv(a.look, h.look, w), lens: lerp(22, 26, w), focus: f, fstop: 3 }; }, { zm: 'still' });

  const CUTS = S.slice(1).map((s) => s.s + O);
  const tmp = new THREE.Vector3();
  function noise(t, f, seed) { return Math.sin(t * f * 6.283 + seed) * 0.6 + Math.sin(t * f * 2.71 * 6.283 + seed * 1.7) * 0.4; }
  function put(parent, obj, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) { obj.position.set(x, y, z); obj.rotation.set(rx, ry, rz); obj.scale.set(sx, sy, sz); parent.add(obj); return obj; }

  function applyLight(name) {
    const Lt = LIGHTS[name];
    LIGHT_U.uKey.value.set(...Lt.key).normalize();
    LIGHT_U.uKeyColor.value.setRGB(...Lt.keyC); LIGHT_U.uShadeColor.value.setRGB(...Lt.shade); LIGHT_U.uRimColor.value.setRGB(...Lt.rim);
    SCENE_U.uFogColor.value.set(Lt.fog); SCENE_U.uFogDensity.value = Lt.dens; SCENE_U.uGlobalTint.value.setRGB(...Lt.tint);
    sky.visible = !!Lt.sky; stars.visible = name === 'night';
    if (Lt.sky) { const u = sky.userData.u; u.uLow.value.set(Lt.sky[0]); u.uMid.value.set(Lt.sky[1]); u.uTop.value.set(Lt.sky[2]); u.uSun.value.set(...(Lt.sun || [0.3, 0.25, -1])).normalize(); u.uSunAmt.value = Lt.sun && Lt.sun[1] > 0 ? 1 : 0; }
    renderer.setClearColor(new THREE.Color(Lt.clear || Lt.fog));
  }

  function renderAt(t) {
    const tv = t - O;
    globalThis.__renderT = t.toFixed(2);
    const si = Math.max(0, S.findIndex((s) => tv >= s.s && tv < s.e));
    const sh = S[si];
    const u = clamp01((tv - Math.max(sh.s, -O)) / (sh.e - Math.max(sh.s, -O)));
    Object.values(SETS).forEach((g) => { g.visible = false; }); SETS[sh.set].visible = true;
    Object.values(PEOPLE).forEach((p) => { p.root.visible = false; p.root.position.y = 0; p.set({ ...DEF }); });
    PROPS.forEach((p) => { p.visible = false; });
    RINGS.forEach((r) => { r.userData.spark.material.opacity = 0; });
    pbits.forEach((b) => { b.visible = true; }); ring.scale.setScalar(1); SU.ring.rotation.set(Math.PI / 2 - 0.45, 0, 0.1);
    // per-frame defaults of the sets
    KU.state('1995'); KU.pin.position.copy(pinHome);
    season('autumn'); SU.grow(1); SU.winter(false);
    GROUND = sh.set === 'farm' ? FA.h : () => 0;
    applyLight(typeof sh.light === 'function' ? sh.light(tv) : sh.light);
    sh.cast(tv, u);

    let c = sh.cam(tv, u);
    if (globalThis.__dbgCam) { const d = globalThis.__dbgCam; c = { pos: V(...d.pos), look: V(...d.look), lens: d.lens || 24, focus: V(...d.look), fstop: 16 }; }
    camera.position.copy(c.pos);
    camera.up.set(0, 1, 0);
    if (Math.abs(c.look.clone().sub(c.pos).normalize().y) > 0.98) camera.up.set(0, 0, -1);
    camera.lookAt(c.look);
    const shk = 0.0015 + (c.shake || 0);
    camera.rotateX(noise(t, 0.7, 1) * shk); camera.rotateY(noise(t, 0.55, 2) * shk); camera.rotateZ((c.roll || 0) + noise(t, 0.4, 3) * shk * 0.6);
    const zk = sh.zm === 'still' || globalThis.__dbgCam ? 1 : zelvaMove(camera, sh, u, t, si, c.lens, c);
    const lens = c.lens * zk;
    camera.fov = (2 * Math.atan(18 / lens) * 180) / Math.PI; camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    sky.position.copy(camera.position);
    stars.position.copy(camera.position);
    // ring glints face the lens
    RINGS.forEach((r) => { const sp = r.userData.spark; if (sp.material.opacity > 0) sp.lookAt(camera.position); });

    const dist = (f) => (typeof f === 'number' ? f : tmp.copy(f).sub(camera.position).length());
    const fd = dist(c.focus);
    const du = post.dof.uniforms;
    du.uFocus.value = fd; du.uF.value = lens / 1000; du.uA.value = lens / 1000 / (c.fstop || 2.8); du.uSeed.value = (t * 37.1) % 100;

    const dir = new THREE.Vector2();
    CUTS.forEach((ct, i) => { const k = Math.exp(-(((t - ct) / 0.05) ** 2)); dir.x += k * (i % 2 ? 0.05 : -0.05); });
    const f = post.fin.uniforms;
    f.uZoom.value = c.zoomBlur || 0; f.uDir.value.copy(dir);
    f.uFlashWhite.value = 0; f.uFade.value = 0; f.uFlash.value = 0; f.uSeed.value = (t * 91.7) % 100;
    SCENE_U.uFlash.value = 0;
    drawText(t);
    post.render(scene, camera);
  }
  return { renderAt, DURATION, W, H, shots: S.map((s) => [s.s + O, s.e + O]), dbg: { camera, scene, PEOPLE } };
}
