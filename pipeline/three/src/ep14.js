// Day 14 (~78 s): "A whale caught him in its mouth... and spat him back out. And he lived." Michael Packard, a commercial
// lobster diver from Cape Cod, Massachusetts: on a calm sunny morning in June 2021, about 45 ft down off Provincetown, a
// feeding humpback scooped him up by accident; everything went black; he first thought of a shark but felt no teeth;
// he kept breathing from his regulator for 30-40 s, thinking of his family, until the whale rose, shook its head and
// spat him out; his crewmate pulled him into the boat and raced to shore; bruises, no broken bones. The twist: twenty
// years earlier he survived a plane crash in the jungle of Costa Rica. Owner rules: no gore, no teeth, the whale is never
// scary, no names or logos on the boat or gear, no flags, no faces in the sky, stylised likeness, hands touch, dense
// sets. Rigs: person.js ('packard' scuba, 'packardDry', 'mate'). Sets: sets_ep14.js. Camera: Zelva layer (zcam.js).
// Shot times are VOICE times; scene time = voice + O.
import * as THREE from 'three';
THREE.ColorManagement.enabled = false;
import { PAL } from './draw.js';
import { SCENE_U } from './layer.js';
import { makePost } from './post.js';
import { makePerson } from './person.js';
import { LIGHT_U, tmesh, G } from './toon.js';
import { makeSky2, makeHospital } from './sets_ep2.js';
import { floatBoat, oceanHoles, seaY } from './sets_ep3.js';
import { zelvaMove } from './zcam.js';
import { makeWhale, makeLobsterBoat, makeSeaFloor, makeMouthIn, makeBay, makeHarbour, makeJungle, LB, UW, MI, HB, JG } from './sets_ep14.js';

const W = 1080, H = 1920;
const O = 0.3;
export const DURATION = 78.8;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const ease = (x) => (x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x));
const expoOut = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(2, -10 * x));
const lerp = (a, b, s) => a + (b - a) * s;
const lv = (a, b, s) => a.clone().lerp(b, s);
const clamp01 = (x) => Math.max(0, Math.min(1, x));

const SEA = { key: [0.2, 1, 0.3], keyC: [0.7, 0.92, 0.9], shade: [0.26, 0.44, 0.5], rim: [0.7, 0.95, 1], fog: '#1f6e7e', dens: 0.045, tint: [1, 1, 1], clear: '#1f6e7e' };
const LIGHTS = {
  sea: SEA,
  seaDim: { ...SEA, keyC: [0.5, 0.7, 0.72], shade: [0.16, 0.3, 0.36], fog: '#134a58', dens: 0.06, clear: '#134a58' },
  seaUp: { ...SEA, keyC: [0.85, 1, 0.96], shade: [0.34, 0.55, 0.6], fog: '#3a9aa6', dens: 0.03, clear: '#3a9aa6' },
  mouth: { key: [0.3, 0.3, 0.9], keyC: [1, 0.9, 0.78], shade: [0.22, 0.13, 0.16], rim: [0.9, 0.55, 0.5], fog: '#1a080c', dens: 0.1, tint: [1, 1, 1], clear: '#0a0406' },
  mouthLight: { key: [0.1, 0.4, 0.9], keyC: [0.9, 1, 1], shade: [0.3, 0.32, 0.36], rim: [0.8, 1, 1], fog: '#3a5a62', dens: 0.08, tint: [1, 1, 1], clear: '#2a3a40' },
  day: { key: [0.5, 0.75, 0.4], keyC: [1, 0.97, 0.9], shade: [0.58, 0.66, 0.8], rim: [1, 0.92, 0.8], fog: '#d6e6f0', dens: 0.0012, tint: [1, 1, 1], sky: ['#eaf2f6', '#a0cce8', '#3f80bc'], sun: [0.5, 0.5, -0.7], ocean: 'day' },
  morning: { key: [-0.5, 0.55, 0.6], keyC: [1, 0.93, 0.8], shade: [0.56, 0.6, 0.78], rim: [1, 0.88, 0.7], fog: '#e6e2da', dens: 0.0012, tint: [1, 1, 1], sky: ['#f4e8d8', '#a8cce4', '#4a86bc'], sun: [-0.5, 0.25, -0.7], ocean: 'day' },
  memory: { key: [-0.6, 0.45, 0.6], keyC: [1, 0.86, 0.66], shade: [0.6, 0.5, 0.56], rim: [1, 0.8, 0.6], fog: '#f0d0a8', dens: 0.004, tint: [1.05, 0.98, 0.9], sky: ['#f8d8b0', '#e8b8a0', '#8a90b8'], sun: [-0.6, 0.15, -0.7], ocean: 'dawn' },
  golden: { key: [-0.6, 0.4, 0.55], keyC: [1, 0.86, 0.66], shade: [0.52, 0.5, 0.66], rim: [1, 0.78, 0.55], fog: '#ecc8a6', dens: 0.0014, tint: [1, 1, 1], sky: ['#f6c89e', '#e2aaa0', '#6a7aa6'], sun: [-0.6, 0.12, -0.6], ocean: 'dawn' },
  ward: { key: [0.3, 0.9, 0.4], keyC: [1, 0.98, 0.94], shade: [0.62, 0.66, 0.7], rim: [0.9, 0.95, 1], fog: '#c8d4d0', dens: 0.02, tint: [1, 1, 1], clear: '#c8d4d0' },
  jungle: { key: [0.3, 0.9, 0.3], keyC: [1, 0.96, 0.82], shade: [0.34, 0.46, 0.38], rim: [0.9, 1, 0.8], fog: '#7a9a6a', dens: 0.018, tint: [1, 1, 1], sky: ['#d8ecd8', '#a8d0e0', '#4a8ac0'], sun: [0.3, 0.7, -0.4] },
};

export async function init(canvasEl, words) {
  const renderer = new THREE.WebGLRenderer({ canvas: canvasEl, antialias: false, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1); renderer.setSize(W, H, false);
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, W / H, 0.02, 9000);
  await document.fonts.load('900 100px Poppins'); await document.fonts.load('800 100px Poppins');
  const sky = makeSky2(); sky.scale.setScalar(4); scene.add(sky);

  // ---------- sets ----------
  const sea = makeSeaFloor(), mouth = makeMouthIn(), bay = makeBay(), harb = makeHarbour(), jung = makeJungle(), hosp = makeHospital();
  const SETS = { sea, mouth, bay, harbour: harb, jungle: jung, ward: hosp.group };
  Object.values(SETS).forEach((g) => scene.add(g));
  const SU = sea.userData, MU = mouth.userData, BU = bay.userData, HU = harb.userData, JU = jung.userData;
  hosp.group.position.set(0, 0, 0);
  [hosp.nurse, hosp.doc].forEach((x) => { if (x && x.root) x.root.visible = false; else if (x) x.visible = false; });
  const whale = makeWhale(); whale.rotation.order = 'YXZ'; scene.add(whale);
  const boat = makeLobsterBoat(); scene.add(boat);
  const WU = whale.userData;
  // props: the dive light (in his left hand, a soft beam), the catch bag, the bubbles, the splash, the bruise marks
  const torch = new THREE.Group(); put(torch, tmesh(G.cyl(0.025, 0.03, 0.16, 12), '#2a2e34', { outline: 0.4 }), 0, 0, 0, Math.PI / 2, 0, 0); put(torch, new THREE.Mesh(G.cyl(0.024, 0.024, 0.01, 12), new THREE.MeshBasicMaterial({ color: '#fff6d8' })), 0, 0, 0.082, Math.PI / 2, 0, 0); scene.add(torch);
  const beam = new THREE.Mesh(new THREE.ConeGeometry(0.55, 2.6, 20, 1, true), new THREE.MeshBasicMaterial({ color: '#fff2c8', transparent: true, opacity: 0.16, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }));
  beam.geometry.translate(0, -1.3, 0); beam.geometry.rotateX(-Math.PI / 2); torch.add(beam);
  const bag = new THREE.Group(); put(bag, tmesh(G.sphere(0.14, 12, 10), '#5a6a4a', { outline: 0.5 }), 0, -0.12, 0, 0, 0, 0, 1, 1.3, 0.8); put(bag, tmesh(G.torus(0.08, 0.012), '#2a2e34', { outline: 0.3 }), 0, 0.04, 0); scene.add(bag);
  const bubbles = new THREE.Group(); for (let i = 0; i < 26; i++) { const b = new THREE.Mesh(G.sphere(0.012 + (i % 5) * 0.008, 8, 6), new THREE.MeshBasicMaterial({ color: '#e8fbff', transparent: true, opacity: 0.8 })); b.userData.ph = i * 0.37; bubbles.add(b); } scene.add(bubbles);
  const splash = new THREE.Group(); for (let i = 0; i < 40; i++) { const b = new THREE.Mesh(G.sphere(0.12 + (i % 4) * 0.08, 8, 6), new THREE.MeshBasicMaterial({ color: '#f4fbfc', transparent: true, opacity: 0.9 })); b.userData.a = i * 2.39996; b.userData.v = 0.6 + (i % 7) * 0.12; splash.add(b); } scene.add(splash);
  const bruises = new THREE.Group(); for (let i = 0; i < 4; i++) bruises.add(new THREE.Mesh(G.sphere(0.022, 10, 8), new THREE.MeshBasicMaterial({ color: '#7a5a8a', transparent: true, opacity: 0.75 }))); scene.add(bruises);
  const PROPS = [whale, boat, torch, bag, bubbles, splash, bruises];

  // ---------- people ----------
  const mike = makePerson('packard');
  const mikeD = makePerson('packardDry');
  const mikeG = makePerson('packardDry', { shirt: '#a8c8d4', trousers: '#a8c8d4', jacket: null });
  const mike01 = makePerson('packardDry', { hair: '#5a4a3a', age: 0.2, shirt: '#e8e2d2', trousers: '#5a5444', watch: false });
  const mate = makePerson('mate');
  const wife = makePerson('mumW', { shirt: '#5a7a9a', jacket: null, hair: '#b89a70', bun: false, age: 0.5 });
  const son1 = makePerson('dadW', { shirt: '#c85a3a', jacket: null, hair: '#6a4a30', age: 0.05 });
  const son2 = makePerson('dadW', { shirt: '#3a6a5a', jacket: null, hair: '#8a6a40', age: 0.0 });
  const PEOPLE = { mike, mikeD, mikeG, mike01, mate, wife, son1, son2 };
  Object.values(PEOPLE).forEach((p) => { p.root.rotation.order = 'YXZ'; scene.add(p.root); });
  // hands REALLY touch: every reach() of this frame is remembered per person; when a hand cannot land on its target,
  // the whole person is moved by the miss (a few cm) and all of that frame's hands are solved again, so no grip floats.
  Object.values(PEOPLE).forEach((p) => {
    const solve = p.reach.bind(p); p.touches = [];
    p.reach = (side, target, o = {}) => {
      const T = p.touches.filter((x) => x[0] !== side); T.push([side, target.clone()]); p.touches = T;
      let e = 0;
      for (let it = 0; it < 8; it++) {
        const d = V(0, 0, 0); let n = 0; e = 0;
        for (const [sd, tg] of T) { const m = solve(sd, tg, { quiet: true }); e = Math.max(e, m); if (m > 0.012) { d.add(tg.clone().sub(p.point('hand' + sd))); n++; } }
        if (!n) break;
        p.root.position.addScaledVector(d, 1 / T.length); p.root.updateMatrixWorld(true);
      }
      if (e > 0.012 && !o.quiet) console.warn(`reach ${side} still misses by ${e.toFixed(3)} m t=${globalThis.__renderT}`);
      return e;
    };
  });
  const DEF = { walk: 0, walkAmt: 0, yaw: 0, pitch: 0, roll: 0, lookX: 0, lookY: 0, eyeOpen: 1, blink: 0, brow: 0, worry: 0, mouth: 'line', mouthOpen: 0, sit: 0, knee: null, crossR: 0, crossL: 0, armR: 0, armL: 0, elbowR: 0, elbowL: 0, talk: 0, shock: 0, bodyYaw: 0, hunch: 0, noBrows: 0, hatOff: 0, handR: null, handL: null, scuba: 1, hood: 1 };
  let GROUND = () => 0;
  const place = (p, x, y, z, ry = 0) => { p.root.visible = true; p.root.position.set(x, y + GROUND(x, z), z); p.root.rotation.set(0, ry, 0); };
  const bump = (t, c, w) => Math.max(0, 1 - Math.abs(t - c) / w);
  const blinkAt = (tv, seed) => { const q = (tv + seed * 1.37) % 3.3; return bump(q, 0.1, 0.08); };
  const face = (p) => p.point('face');
  const fwdOf = (p) => { const a = p.root.rotation.y; return V(Math.sin(a), 0, Math.cos(a)); };
  const rightOf = (p) => { const a = p.root.rotation.y; return V(-Math.cos(a), 0, Math.sin(a)); };
  const front = (p, d, side = 0, up = 0) => face(p).add(fwdOf(p).multiplyScalar(d)).add(rightOf(p).multiplyScalar(side)).add(V(0, up, 0));
  const rel = (p, d, s = 0, h = 0) => p.point('chest').add(fwdOf(p).multiplyScalar(d)).add(rightOf(p).multiplyScalar(s)).add(V(0, h, 0));
  const walkTo = (p, A, B, u, speed = 9) => { const pos = lv(A, B, u); const d = B.clone().sub(A); place(p, pos.x, 0, pos.z, Math.atan2(d.x, d.z)); p.set({ walk: u * speed, walkAmt: 1 }); };
  const TENSE = { brow: 0.45, worry: 0.45, mouth: 'flat' };
  const CALM = { brow: -0.05, mouth: 'line' };
  const JOY = { brow: -0.25, mouth: 'open', mouthOpen: 0.5 };
  const SHOCK = { brow: -0.4, eyeOpen: 1.25, mouth: 'o', mouthOpen: 0.6, shock: 0.6 };
  const stand = (p, x, z, ry, tv, seed, s = {}) => { place(p, x, 0, z, ry); p.set({ blink: blinkAt(tv, seed), ...CALM, ...s }); };
  const kneel = (p, x, z, ry, tv, seed, s = {}) => { place(p, x, -0.25, z, ry); p.set({ sit: 0.55, knee: 1.05, hunch: 0.3, blink: blinkAt(tv, seed), ...CALM, ...s }); };
  const seatAt = (p, x, z, ry, y, tv, seed, s = {}) => { place(p, x, 0, z, ry); p.set({ sit: 1, blink: blinkAt(tv, seed), armR: 0.3, elbowR: 0.9, armL: 0.3, elbowL: 0.9, ...CALM, ...s }); p.sitOn(y); };
  const K = {};
  // the dive light in a hand, pointing at a target
  const torchIn = (p, side, target, d = 0.3, s = 0.12, h = -0.1, beamOp = 0.16) => { const c = rel(p, d, side === 'R' ? s : -s, h); torch.visible = true; torch.position.copy(c); torch.lookAt(target); beam.material.opacity = beamOp; p.set({ [side === 'R' ? 'handR' : 'handL']: 'grip' }); p.reach(side, c); return c; };
  // regulator bubbles rising from his mouth
  const bubbleUp = (p, t, k = 1, top = 1.6) => { bubbles.visible = k > 0.01; const m = face(p).addScaledVector(fwdOf(p), 0.18).add(V(0, -0.1, 0)); bubbles.children.forEach((b) => { const u = ((t * 0.55 + b.userData.ph) % 1); b.position.copy(m).add(V(Math.sin(b.userData.ph * 7 + t * 3) * 0.05 + (b.userData.ph % 0.3) - 0.15, u * top, Math.cos(b.userData.ph * 5) * 0.05)); b.material.opacity = 0.8 * k * (1 - u * 0.7); }); };
  const splashAt = (c, k, r = 2.2, hgt = 2.4) => { splash.visible = k > 0.01 && k < 1; splash.children.forEach((b) => { const a = b.userData.a, v = b.userData.v; const rr = r * k * v; b.position.set(c.x + Math.cos(a) * rr, c.y + Math.sin(Math.PI * k) * hgt * v, c.z + Math.sin(a) * rr); b.scale.setScalar(1 - k * 0.6); b.material.opacity = 0.9 * (1 - k * k); }); };
  // the whale placed so that its mouth point lands on `target` (yaw = direction it swims, pitch + nose up)
  const whaleAt = (target, yaw, pitch, open = 0, gulp = 0, t = 0, roll = 0) => { whale.visible = true; whale.rotation.set(-pitch, yaw, roll); whale.position.set(0, 0, 0); whale.updateMatrixWorld(true); const m = whale.localToWorld(WU.MOUTH.clone()); whale.position.copy(target).sub(m); WU.jaw(open); WU.gulp(gulp); WU.fluke(t); whale.updateMatrixWorld(true); };
  const wPoint = (v) => whale.localToWorld(v.clone());

  // the diver on the bottom (kneeling by the big rock, the lobster in front of him)
  const DIVE = V(0.9, 0, 0.28); const dAng = Math.PI; const LOB0 = V(0.86, 0.47, -0.14);
  const atBottom = (tv, s = {}, hands = 'lobster') => {
    SU.lobs[0].position.copy(LOB0); SU.lobs[0].rotation.set(0, 2.6, 0); kneel(mike, DIVE.x, DIVE.z, dAng, tv, 1, { lookY: -0.45, hunch: 0.5, ...CALM, ...s });
    if (hands === 'lobster') { const L = SU.lobs[0].position.clone().add(V(0, 0.07, 0)); mike.set({ handR: 'grip', handL: 'grip' }); mike.reach('R', L); bag.visible = true; const bc = rel(mike, 0.22, -0.22, -0.35); bag.position.copy(bc); mike.reach('L', bc.clone().add(V(0, 0.04, 0))); K.lob = L; }
    K.face = face(mike);
  };
  // swimming / sinking: the body tipped forward by `pitch` (0 upright .. PI/2 flat, face down .. 2 head-down)
  const swim = (p, pos, ry, pitch, tv, s = {}) => { p.root.visible = true; p.root.position.copy(pos); p.root.rotation.set(pitch, ry, 0); p.set({ walk: tv * 2.2, walkAmt: 0.35, armR: 0.25, armL: 0.25, elbowR: 0.4, elbowL: 0.4, blink: blinkAt(tv, 2), ...CALM, ...s }); };
  // inside the mouth: kneeling on the tongue near the right-hand baleen wall, the light in his left hand
  const IN = V(-0.72, 0.12, -0.3), inAng = 0;
  const inside = (tv, s = {}, sq = 0, wall = true, lightOn = 1) => {
    MU.squeeze(sq); MU.open(0);
    const wx = -(1.45 * (1 - 0.28 * sq) - 0.05); place(mike, wx + 0.6, IN.y - 0.25, IN.z, inAng); mike.set({ sit: 0.55, knee: 1.05, hunch: 0.25, blink: blinkAt(tv, 3), ...TENSE, ...s });
    if (wall) { mike.set({ handR: 'open' }); mike.reach('R', V(wx - 0.02, 0.62, IN.z + 0.1 + Math.sin(tv * 1.3) * 0.05)); }
    torchIn(mike, 'L', V(0.4, 0.8, IN.z + 2.2), 0.24, 0.1, -0.12, 0.14 * lightOn);
    K.face = face(mike);
  };
  // the lobster boat on the calm bay (bow toward -z), people placed in boat coordinates
  const boatAt = (x, z, ry, t, amp = 0.05) => { floatBoat(boat, x, z, ry, t, amp); };
  const onBoat = (v) => boat.localToWorld(v.clone());
  const surfaceAt = (p, x, z, t, ry, s = {}, depth = 1.15) => { place(p, x, seaY(x, z, t, 0.4) - depth, z, ry); p.set({ blink: blinkAt(t, 4), ...s }); };

  const post = makePost(renderer, W, H);

  // ---------- captions, word cards, lower thirds ----------
  const chunks = []; let cur = [];
  for (const w of words) { cur.push(w); if (cur.length === 3 || /[.,!?:]$/.test(w.w) || /\.\.\.$/.test(w.w)) { chunks.push(cur); cur = []; } }
  if (cur.length) chunks.push(cur);
  const capChunks = chunks.map((c, i) => ({ text: c.map((w) => w.w).join(' '), s: c[0].s + O, e: Math.min((chunks[i + 1] ? chunks[i + 1][0].s : c[c.length - 1].e + 0.6) + O, c[c.length - 1].e + O + 0.9) }));
  const CARDS = [
    [8.87, 10.2, 'CAPE COD, USA'], [10.25, 11.8, 'JUNE 2021'], [14.74, 16.2, '45 FEET DOWN'], [64.91, 66.0, 'THE TWIST'], [68.41, 69.8, '2001'], [71.48, 73.0, 'COSTA RICA'],
  ].map(([s, e, text]) => ({ s: s + O, e: e + O, text }));
  const LOWER = [{ s: 5.96 + O, e: 8.8 + O, text: 'MICHAEL PACKARD', sub: 'LOBSTER DIVER, CAPE COD' }];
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

  // ===== HOOK "A whale caught him in its mouth...": on the bottom, the huge open mouth coming down over him from behind
  const hookCast = (tv, u = 0) => {
    atBottom(tv, { lookY: 0.15, lookX: 0.1, ...SHOCK, shock: 0.3 }, 'none'); mike.set({ handR: 'open', handL: 'grip' }); mike.reach('R', rel(mike, 0.32, 0.2, 0.15));
    torchIn(mike, 'L', SU.lobs[0].position, 0.25, 0.12, -0.15, 0.1);
    const tgt = face(mike).addScaledVector(rightOf(mike), 2.2).add(V(0, 0.5, 0)); whaleAt(tgt, -Math.PI / 2, 0.05, 1, 0.3, tv);
    bubbleUp(mike, tv, 1);
  };
  const hookCam = () => { const f = face(mike); return { pos: f.clone().addScaledVector(rightOf(mike), -1.9).addScaledVector(fwdOf(mike), 1.5).add(V(0, 0.35, 0)), look: f.clone().addScaledVector(rightOf(mike), 0.9).add(V(0, 0.35, 0)), lens: 18, focus: f, fstop: 3.2 }; };
  shot(-1, 1.66, 'sea', 'sea', hookCast, () => hookCam(), { zm: { preset: 'pushFace', dolly: 0 } });
  // "mouth...": the jaws shut, his face in the dive light
  shot(1.66, 2.58, 'mouth', 'mouth', (tv) => inside(tv, { ...SHOCK, lookX: -0.3 }, 0.2, false),
    () => { const f = K.face; return { pos: f.clone().addScaledVector(fwdOf(mike), 0.65).addScaledVector(rightOf(mike), -0.25).add(V(0, 0.05, 0)), look: f, lens: 28, focus: f, fstop: 2.2 }; }, { zm: { preset: 'crashFace', dolly: 0 } });
  // "and spat him back out.": the head out of the water, Michael thrown clear in a burst of spray
  const spit = (tv, k) => {
    BU.ocean.userData.u.uTime.value = tv; const W0 = V(6, 0, -2); whaleAt(W0.clone().add(V(0, 1.2, 0)), -0.4, 0.35, 0.5 * (1 - k), 0, tv);
    const mp = lv(W0.clone().add(V(0, 1.5, 0)), V(9.5, -0.9, 1.2), ease(k)); swim(mike, mp, -0.4 + 1.2, lerp(1.2, 0.2, k), tv, { ...SHOCK, handR: 'open', handL: 'open', armR: 0.9, armL: 0.9 }); mike.root.position.y = mp.y;
    splashAt(V(7.5, 0, 0), clamp01(k * 1.3), 3.0, 2.6); K.m = face(mike); K.w = W0;
  };
  shot(2.58, 4.43, 'bay', 'day', (tv, u) => spit(tv, u),
    () => ({ pos: V(1.5, 1.8, 8.5), look: V(7.5, 1.4, 0), lens: 26, focus: V(7.5, 1.4, 0), fstop: 6 }), { zm: { preset: 'pullReveal', dolly: -0.15 } });
  // "And he lived.": floating, breathing, the boat behind him
  shot(4.43, 5.96, 'bay', 'day', (tv, u) => { boatAt(-2, -6, 0.5, tv); surfaceAt(mike, 1.0, 1.0, tv, Math.PI - 0.4, { ...JOY, mouthOpen: 0.3, lookY: 0.15, scuba: 0, handR: 'open', handL: 'open', armR: 0.6, armL: 0.6 }); },
    () => { const f = face(mike); return { pos: f.clone().add(V(0.9, 0.35, -1.6)), look: f, lens: 26, focus: f, fstop: 3 }; }, { zm: { preset: 'orbitHero', orbit: 18, push: -0.12 } });
  // "Michael Packard.": on the pier, dry, his tank on his shoulder, the boat moored below
  const pierStand = (p, x, ry, tv, s = {}, z = 0.4) => { place(p, x, HB.PIER_Y + 0.09, z, ry); p.set({ blink: blinkAt(tv, 5), ...CALM, ...s }); };
  shot(5.96, 6.92, 'harbour', 'morning', (tv) => { boatAt(HB.BOAT.x, HB.BOAT.z, Math.PI / 2, tv); pierStand(mikeD, 6.2, 0.35, tv, { ...JOY, mouthOpen: 0.2, lookY: 0.02 }); const tk = rel(mikeD, 0.0, 0.28, 0.25); K.tk = tk; mikeD.set({ handR: 'grip', handL: 'relax' }); mikeD.reach('R', tk); bag.visible = true; bag.position.copy(tk.clone().add(V(0, -0.1, 0))); },
    () => { const f = face(mikeD); return { pos: front(mikeD, 1.1, -0.35, 0.0), look: f.clone().add(V(0, -0.15, 0)), lens: 26, focus: f, fstop: 2.8 }; }, { zm: { preset: 'pushFace' } });
  // "A lobster diver from Cape Cod,": he walks the pier toward the boat, traps stacked, the town behind
  shot(6.92, 8.87, 'harbour', 'morning', (tv, u) => { boatAt(HB.BOAT.x, HB.BOAT.z, Math.PI / 2, tv); walkTo(mikeD, V(3.5, 0, 0.3), V(7.2, 0, 0.6), u, 6); mikeD.root.position.y = HB.PIER_Y + 0.09; mikeD.set({ ...CALM, lookY: -0.05 });
    stand(mate, 0, 0, 0, tv, 6); mate.root.position.copy(onBoat(V(0.3, LB.DECK_Y, -2.0))); mate.root.rotation.y = -Math.PI / 2 + 0.3; mate.set({ lookY: 0.2, ...JOY, mouthOpen: 0.2 }); },
    () => ({ pos: V(1.0, 2.6, 7.5), look: V(7.5, 1.9, 0.5), lens: 24, focus: V(6.5, 2.2, 0.5), fstop: 5 }), { zm: { preset: 'craneUp', dolly: 0, crane: 0.12 } });
  // "in Massachusetts.": the harbour from the water: shingled houses, the pier, the lighthouse across the bay
  shot(8.87, 10.25, 'harbour', 'morning', (tv) => { boatAt(HB.BOAT.x, HB.BOAT.z, Math.PI / 2, tv); pierStand(mikeD, 9.5, 2.6, tv, { lookY: -0.2 }); },
    () => ({ pos: V(22, 3.2, 26), look: V(2, 3.5, -6), lens: 24, focus: V(9, 2, 0), fstop: 8 }), { zm: { preset: 'drift' } });
  // "June 2021.": the boat heading out on a calm, sunny sea
  shot(10.25, 11.84, 'bay', 'morning', (tv, u) => { const z = lerp(4, -2, u); boatAt(0, z, Math.PI, tv); stand(mate, 0, 0, 0, tv, 6); mate.root.position.copy(onBoat(V(0.5, LB.DECK_Y, 0.4))); mate.root.rotation.y = boat.rotation.y; mate.set({ lookY: 0.05 }); splashAt(onBoat(V(0, 0, 5.5)).setY(0), 0.5, 1.6, 0.35); K.b = boat.position.clone(); },
    () => ({ pos: K.b.clone().add(V(9, 4.5, 10)), look: K.b.clone().add(V(0, 1.2, 0)), lens: 26, focus: K.b, fstop: 8 }), { zm: { preset: 'pullReveal', dolly: -0.12 } });
  // "A calm, sunny morning.": on deck, Michael sits on the gunwale pulling on his mask, the mate at the wheelhouse door
  const kitUp = (tv, s = {}) => { boatAt(0, 0, Math.PI, tv, 0.02); seatAt(mike, 0, 0, 0, 0, tv, 1, { ...CALM, ...s }); const sp = onBoat(V(-1.5, LB.RAIL_Y + 0.02, -2.4)); mike.root.position.set(sp.x, 0, sp.z); mike.root.rotation.y = boat.rotation.y - Math.PI / 2; mike.sitOn(sp.y); K.face = face(mike);
    stand(mate, 0, 0, 0, tv, 6); const mp = onBoat(V(0.3, LB.DECK_Y, 0.2)); mate.root.position.copy(mp); mate.root.rotation.y = boat.rotation.y + 0.9; mate.set({ ...JOY, mouthOpen: 0.2, lookY: -0.05 }); };
  shot(11.84, 13.5, 'bay', 'morning', (tv) => { kitUp(tv, { ...JOY, mouthOpen: 0.15, scuba: 1 }); const f = face(mike); mike.set({ handR: 'open', handL: 'open' }); mike.reach('R', f.clone().addScaledVector(rightOf(mike), 0.12).addScaledVector(fwdOf(mike), 0.1)); mike.reach('L', f.clone().addScaledVector(rightOf(mike), -0.12).addScaledVector(fwdOf(mike), 0.1)); },
    () => { const f = K.face; return { pos: f.clone().addScaledVector(fwdOf(mike), 1.2).addScaledVector(rightOf(mike), 0.4).add(V(0, 0.15, 0)), look: f.clone().add(V(0, -0.15, 0)), lens: 24, focus: f, fstop: 3 }; }, { zm: { preset: 'slideFaces' } });
  // "He dives down,": under the boat, he sinks head-first through the green water, bubbles streaming up
  const sinkPos = (u) => V(lerp(0.8, 0.3, u), lerp(11.5, 6.0, ease(u)), lerp(2.2, 1.0, u));
  shot(13.5, 14.74, 'sea', 'seaUp', (tv, u) => { const p = sinkPos(u); swim(mike, p, dAng, 2.1, tv, { lookY: 0.3 }); bubbleUp(mike, tv, 1, 2.4); K.face = face(mike); },
    () => { const f = K.face; return { pos: f.clone().add(V(1.6, -1.2, 1.4)), look: f, lens: 24, focus: f, fstop: 4 }; }, { zm: { preset: 'followFall' } });
  // "about forty-five feet,": wide from the bottom: the tiny diver, the bright surface far above, light shafts
  shot(14.74, 16.22, 'sea', 'sea', (tv, u) => { const p = sinkPos(1).lerp(V(0.2, 1.6, 0.8), ease(u)); swim(mike, p, dAng, lerp(2.0, 0.8, u), tv, { lookY: -0.3 }); bubbleUp(mike, tv, 1, 3); K.p = p; },
    () => ({ pos: V(3.6, 0.9, 6.5), look: V(0.6, 5.5, 0.5), lens: 18, focus: K.p, fstop: 6 }), { zm: { preset: 'pullReveal', dolly: -0.15 } });
  // "looking for lobsters.": kneeling at the rock, his right hand on a lobster, the catch bag in his left
  shot(16.22, 18.0, 'sea', 'sea', (tv) => { atBottom(tv, { lookY: -0.5 }); bubbleUp(mike, tv, 1); },
    () => { const L = K.lob; return { pos: L.clone().addScaledVector(rightOf(mike), 0.55).addScaledVector(fwdOf(mike), 0.25).add(V(0, 0.3, 0)), look: lv(L, K.face, 0.35), lens: 24, focus: L, fstop: 2.6 }; }, { zm: { preset: 'pushFace' } });
  // "Then...": from low on the bottom: a huge dark shape gliding in above him
  shot(18.0, 18.89, 'sea', 'seaDim', (tv, u) => { atBottom(tv, { lookY: -0.5 }); bubbleUp(mike, tv, 1); const tgt = face(mike).addScaledVector(fwdOf(mike), -7 + 2 * u).add(V(0, 4.5 - u, 0)); whaleAt(tgt, dAng + 0.3, -0.25, 0.3 * u, 0.1, tv); },
    () => { const f = K.face; return { pos: f.clone().addScaledVector(fwdOf(mike), 1.3).addScaledVector(rightOf(mike), 0.5).add(V(0, -0.55, 0)), look: f.clone().add(V(0, 1.6, 0)).addScaledVector(fwdOf(mike), -1.5), lens: 18, focus: f, fstop: 4 }; }, { zm: { preset: 'groundLookUp' } });
  // "a huge bump.": the open mouth sweeps over him
  shot(18.89, 20.26, 'sea', 'seaDim', (tv, u) => { atBottom(tv, { ...SHOCK, lookY: 0.4 }, 'none'); mike.set({ handR: 'open', handL: 'open' }); mike.reach('R', rel(mike, 0.25, 0.25, 0.35)); mike.reach('L', rel(mike, 0.25, -0.25, 0.35)); const tgt = face(mike).addScaledVector(rightOf(mike), lerp(3.0, 0.9, ease(u))).add(V(0, lerp(0.8, 0.3, ease(u)), 0)); whaleAt(tgt, -Math.PI / 2, 0.05, 1, 0.4, tv); },
    () => { const f = K.face; return { pos: f.clone().addScaledVector(fwdOf(mike), 2.4).addScaledVector(rightOf(mike), -1.5).add(V(0, 0.5, 0)), look: f.clone().addScaledVector(rightOf(mike), 0.7).add(V(0, 0.3, 0)), lens: 18, focus: f, fstop: 4, shake: 0.01 }; }, { zm: { preset: 'rushAtLens', push: 0.3, dolly: 0.08 } });
  // "And everything goes black.": inside, only the dive light
  shot(20.26, 22.05, 'mouth', 'mouth', (tv, u) => inside(tv, { ...SHOCK, shock: 0.3, lookX: 0.2 }, 0.1, false, lerp(0.4, 1, u)),
    () => { const f = K.face; return { pos: V(0.45, 1.2, 1.7), look: f.clone().add(V(0, -0.1, 0)), lens: 22, focus: f, fstop: 3 }; }, { zm: { preset: 'pullReveal', dolly: -0.12 } });
  // "At first, he thinks it's a shark.": his face, eyes darting
  shot(22.05, 24.08, 'mouth', 'mouth', (tv) => inside(tv, { lookX: Math.sin(tv * 2.4) * 0.5, lookY: 0.1, worry: 0.7 }, 0.15, false),
    () => { const f = K.face; return { pos: f.clone().addScaledVector(fwdOf(mike), 0.7).addScaledVector(rightOf(mike), 0.25).add(V(0, 0.08, 0)), look: f, lens: 28, focus: f, fstop: 2.4 }; }, { zm: { preset: 'drift' } });
  // "But there are no teeth.": his gloved hand runs over the soft baleen fringe
  shot(24.08, 25.54, 'mouth', 'mouth', (tv) => inside(tv, { lookX: 0.6, lookY: -0.1 }, 0.2, true),
    () => { const h = mike.point('handR'); return { pos: h.clone().add(V(0.55, 0.25, 1.15)), look: lv(h, K.face, 0.3), lens: 22, focus: h, fstop: 2.4 }; }, { zm: { preset: 'pushFace' } });
  // "He feels the walls moving around him.": wider, the walls pressing in
  shot(25.54, 28.28, 'mouth', 'mouth', (tv, u) => inside(tv, { ...TENSE, lookX: 0.3 }, lerp(0.2, 0.6, u), true),
    () => { const f = K.face; return { pos: V(0.5, 1.0, 1.8), look: f.clone().add(V(-0.1, -0.1, -0.2)), lens: 20, focus: f, fstop: 3 }; }, { zm: { preset: 'orbitHero', orbit: 14, push: -0.1 } });
  // "Squeezing.": tight on his face
  shot(28.28, 29.15, 'mouth', 'mouth', (tv, u) => inside(tv, { ...TENSE, worry: 0.9, eyeOpen: 0.8 }, lerp(0.6, 0.85, u), true),
    () => { const f = K.face; return { pos: f.clone().addScaledVector(fwdOf(mike), 0.5).add(V(0, 0.04, 0)), look: f, lens: 30, focus: f, fstop: 2 }; }, { zm: { preset: 'crashFace', dolly: 0 } });
  // "And then he understands.": the eyes go wide
  shot(29.15, 30.86, 'mouth', 'mouth', (tv) => inside(tv, { ...SHOCK, shock: 0.4, lookY: 0.1 }, 0.7, true),
    () => { const f = K.face; return { pos: f.clone().addScaledVector(fwdOf(mike), 0.8).addScaledVector(rightOf(mike), -0.3).add(V(0, -0.05, 0)), look: f, lens: 26, focus: f, fstop: 2.4 }; }, { zm: { preset: 'pushFace' } });
  // "He's inside a whale's mouth.": outside, the whale gliding with its mouth shut, a glow of his light at the lips
  const glide = (tv, u, lift = 0) => { const tgt = V(lerp(-2, 2, u), 3.2 + lift, lerp(1, -1, u)); whaleAt(tgt, Math.PI / 2 + 0.2, 0.08, 0.05, 0.6, tv); K.w = whale.position.clone(); K.mouth = tgt; };
  shot(30.86, 33.12, 'sea', 'sea', (tv, u) => glide(tv, u),
    () => ({ pos: K.mouth.clone().add(V(4.5, -0.8, 11)), look: K.w.clone().add(V(0, 0.2, 0)), lens: 22, focus: K.w, fstop: 6 }), { zm: { preset: 'pullReveal', dolly: -0.1 } });
  // "A humpback whale was feeding...": the lunge through a bait ball, the throat ballooning
  shot(33.12, 35.02, 'sea', 'seaUp', (tv, u) => { const tgt = V(lerp(-6, -1, u), 6.5, 0); whaleAt(tgt, Math.PI / 2, 0.15, 0.9, lerp(0.3, 1, u), tv); K.w = whale.position.clone(); },
    () => ({ pos: K.w.clone().add(V(2, -1.5, 16)), look: K.w.clone().add(V(1.5, 0, 0)), lens: 22, focus: K.w, fstop: 6 }), { zm: { preset: 'drift' } });
  // "and scooped him up by accident.": the open mouth sweeps down over the kneeling diver
  shot(35.02, 36.98, 'sea', 'seaDim', (tv, u) => { atBottom(tv, { lookY: -0.5 }); const tgt = face(mike).add(V(lerp(-6.5, 0, ease(u)), lerp(2.2, 0.1, ease(u)), 0)); whaleAt(tgt, Math.PI / 2, -0.15, 1, 0.5, tv); bubbleUp(mike, tv, 1); },
    () => ({ pos: K.face.clone().add(V(1.5, 1.2, 9.5)), look: K.face.clone().add(V(-1.8, 1.0, 0)), lens: 20, focus: K.face, fstop: 6 }), { zm: { preset: 'whipTo' } });
  // "He still has his air.": the regulator, his hand on the hose, bubbles
  shot(36.98, 38.39, 'mouth', 'mouth', (tv) => { inside(tv, { ...TENSE, eyeOpen: 0.9, lookY: -0.2 }, 0.5, false); const f = face(mike); mike.set({ handR: 'grip' }); mike.reach('R', f.clone().addScaledVector(fwdOf(mike), 0.12).addScaledVector(rightOf(mike), 0.1).add(V(0, -0.15, 0))); bubbleUp(mike, tv, 1, 0.8); },
    () => { const f = K.face; return { pos: f.clone().addScaledVector(fwdOf(mike), 0.45).addScaledVector(rightOf(mike), 0.25).add(V(0, -0.1, 0)), look: f.clone().add(V(0, -0.08, 0)), lens: 30, focus: f, fstop: 2 }; }, { zm: { preset: 'pushFace' } });
  // "So he keeps breathing.": slow, eyes shut, the bubbles pulsing
  shot(38.39, 39.85, 'mouth', 'mouth', (tv) => { inside(tv, { ...TENSE, eyeOpen: 0.35 + 0.3 * Math.sin(tv * 2) ** 2, brow: 0.3 }, 0.5, true); bubbleUp(mike, tv, 0.5 + 0.5 * Math.sin(tv * 3) ** 2, 0.8); },
    () => { const f = K.face; return { pos: f.clone().addScaledVector(fwdOf(mike), 0.75).addScaledVector(rightOf(mike), -0.35).add(V(0, 0.15, 0)), look: f, lens: 26, focus: f, fstop: 2.4 }; }, { zm: { preset: 'drift' } });
  // "In the dark.": wide: one small lit figure in the black cave
  shot(39.85, 40.92, 'mouth', 'mouth', (tv) => inside(tv, { ...TENSE, eyeOpen: 0.7 }, 0.45, true, 0.7),
    () => { const f = K.face; return { pos: V(0.3, 1.0, 1.4), look: f.clone().add(V(0, -0.15, 0)), lens: 18, focus: f, fstop: 3 }; }, { zm: { preset: 'pullReveal', dolly: -0.15 } });
  // "He thinks about his family.": a warm memory: his wife and two sons on the porch of their shingled house
  const P0 = HB.PORCH.clone().add(V(0, 0, 0.8));
  shot(40.92, 42.61, 'harbour', 'memory', (tv) => {
    stand(wife, P0.x - 0.2, P0.z + 0.2, 0.1, tv, 7, { ...JOY, mouthOpen: 0.3 }); wife.root.position.y = HB.PORCH.y + 0.38;
    stand(son1, P0.x + 0.75, P0.z, -0.15, tv, 8, { ...JOY }); son1.root.position.y = HB.PORCH.y + 0.38;
    stand(son2, P0.x - 1.1, P0.z - 0.1, 0.3, tv, 9, { ...JOY, mouthOpen: 0.3 }); son2.root.position.y = HB.PORCH.y + 0.38;
    wife.set({ handR: 'open' }); wife.reach('R', face(wife).addScaledVector(rightOf(wife), 0.3).add(V(0, 0.25 + 0.05 * Math.sin(tv * 6), 0.05)));
    son1.set({ handL: 'open', handR: 'open' }); son1.reach('L', son1.point('chest').addScaledVector(rightOf(son1), -0.35).add(V(0, 0.05, 0.1))); son2.set({ handR: 'open' }); son2.reach('R', face(son2).addScaledVector(rightOf(son2), 0.3).add(V(0, 0.22, 0.05)));
    K.f = lv(face(wife), face(son1), 0.4);
  }, () => ({ pos: K.f.clone().add(V(0.1, 0.6, 3.0)), look: K.f.clone().add(V(-0.1, -0.25, 0)), lens: 22, focus: K.f, fstop: 3.5 }), { zm: { preset: 'craneDown', crane: -0.15 } });
  // "He thinks this is the end.": back inside, eyes closing, a hand on his chest
  shot(42.61, 44.48, 'mouth', 'mouth', (tv, u) => { inside(tv, { ...TENSE, eyeOpen: lerp(0.8, 0.3, u), brow: 0.5, lookY: -0.2 }, 0.55, false, 0.8); mike.set({ handR: 'flat' }); mike.reach('R', rel(mike, 0.12, -0.03, 0.02)); },
    () => { const f = K.face; return { pos: f.clone().addScaledVector(fwdOf(mike), 0.7).addScaledVector(rightOf(mike), 0.2).add(V(0, -0.02, 0)), look: f.clone().add(V(0, -0.1, 0)), lens: 28, focus: f, fstop: 2.2 }; }, { zm: { preset: 'pushFace' } });
  // "Thirty seconds.": outside, the whale slowly rising toward the bright surface
  shot(44.48, 45.72, 'sea', 'sea', (tv, u) => glide(tv, 0.6 + 0.2 * u, 2.5 * u),
    () => ({ pos: K.w.clone().add(V(-3, -3.2, 10)), look: K.w.clone().add(V(0, 1.5, 0)), lens: 20, focus: K.w, fstop: 6 }), { zm: { preset: 'craneUp', dolly: 0, crane: 0.15 } });
  // "Maybe forty.": his hand clamped on the regulator hose, the light shaking
  shot(45.72, 47.11, 'mouth', 'mouth', (tv) => { inside(tv, { ...TENSE, eyeOpen: 0.5 }, 0.6, false, 0.7 + 0.3 * Math.sin(tv * 9) ** 2); const f = face(mike); mike.set({ handR: 'grip' }); mike.reach('R', f.clone().addScaledVector(fwdOf(mike), 0.12).addScaledVector(rightOf(mike), 0.1).add(V(0, -0.15, 0))); bubbleUp(mike, tv, 0.7, 0.8); },
    () => { const h = mike.point('handR'); return { pos: h.clone().addScaledVector(fwdOf(mike), 0.4).addScaledVector(rightOf(mike), -0.25).add(V(0, 0.05, 0)), look: lv(h, K.face, 0.3), lens: 28, focus: h, fstop: 2.2 }; }, { zm: { preset: 'drift' } });
  // "Then...": the lips part, a slit of daylight
  shot(47.11, 47.63, 'mouth', 'mouthLight', (tv, u) => { inside(tv, { lookX: -0.4, lookY: 0.1, eyeOpen: 1.1 }, 0.4, false, 0.5); MU.open(0.15 + 0.4 * u); },
    () => { const f = K.face; return { pos: V(0.15, 1.05, -1.5), look: lv(f, V(0, 0.9, 2.9), 0.3), lens: 20, focus: f, fstop: 3 }; }, { zm: { preset: 'pullReveal', dolly: -0.1 } });
  // "light.": his face in the daylight
  shot(47.63, 48.33, 'mouth', 'mouthLight', (tv) => { inside(tv, { ...SHOCK, shock: 0.2, lookX: -0.5 }, 0.3, false, 0.2); MU.open(1); },
    () => { const f = K.face; return { pos: f.clone().addScaledVector(fwdOf(mike), 0.65).addScaledVector(rightOf(mike), -0.25).add(V(0, 0.05, 0)), look: f, lens: 28, focus: f, fstop: 2 }; }, { zm: { preset: 'crashFace', dolly: 0 } });
  // "The whale rises to the surface,": from below, the whale heading up into the bright surface
  shot(48.33, 50.61, 'sea', 'seaUp', (tv, u) => { const tgt = V(0, lerp(9, 13.6, ease(u)), 0); whaleAt(tgt, 0.3, 1.0, 0.05, 0.5, tv); K.w = whale.position.clone(); K.m = tgt; },
    () => ({ pos: V(5, 2.2, 7), look: K.m.clone().add(V(0, -2.5, 0)), lens: 20, focus: K.w, fstop: 6 }), { zm: { preset: 'groundLookUp' } });
  // "shakes its head...": at the surface, the big head out of the water, spray flying
  shot(50.61, 51.72, 'bay', 'day', (tv, u) => { BU.ocean.userData.u.uTime.value = tv; const W0 = V(6, 1.6, -2); whaleAt(W0, -0.4, 0.55, 0.3, 0, tv, Math.sin(tv * 9) * 0.12); splashAt(V(6.5, 0, -1), clamp01(u * 1.2), 3.5, 2.0); K.w = W0; boatAt(-6, 10, 0.4, tv); },
    () => ({ pos: K.w.clone().add(V(-6, 0.8, 10)), look: K.w.clone().add(V(0, 0.4, 0)), lens: 24, focus: K.w, fstop: 6 }), { zm: { preset: 'whipTo' } });
  // "and spits him out.": thrown clear into the sea
  shot(51.72, 52.92, 'bay', 'day', (tv, u) => { spit(tv, 0.35 + 0.65 * u); boatAt(-6, 10, 0.4, tv); },
    () => ({ pos: K.m.clone().add(V(-2.8, 0.6, 4.2)), look: K.m, lens: 22, focus: K.m, fstop: 4 }), { zm: { preset: 'pullReveal', dolly: -0.1 } });
  // "Up on the boat,": the boat, the mate at the rail, Michael in the water nearby
  const pick = (tv, u, s = {}) => { boatAt(0, 0, Math.PI, tv, 0.03);
    const mk = onBoat(V(-1.3, LB.DECK_Y, -3.6)); kneelMate(mk, tv, s); const hp = onBoat(V(-1.92, LB.RAIL_Y + 0.12 + 0.12 * u, -3.6));
    const mp = onBoat(V(-2.35, 0, -3.6)); place(mike, mp.x, lerp(-0.75, -0.45, ease(u)), mp.z, boat.rotation.y + Math.PI / 2); mike.set({ blink: blinkAt(tv, 3), scuba: 0, ...JOY, mouthOpen: 0.2, lookY: 0.4, handR: 'grip', handL: 'grip' });
    K.hp = hp; K.face = face(mike); K.mate = face(mate); return hp; };
  const kneelMate = (mk, tv, s) => { mate.root.visible = true; mate.root.position.copy(mk).add(V(0, -0.25, 0)); mate.root.rotation.set(0, boat.rotation.y - Math.PI / 2, 0); mate.set({ sit: 0.55, knee: 1.05, hunch: 0.4, blink: blinkAt(tv, 6), ...CALM, ...s }); };
  shot(52.92, 53.94, 'bay', 'day', (tv) => { pick(tv, 0, { ...SHOCK, lookY: -0.3 }); mate.set({ handR: 'grip', handL: 'grip' }); mate.reach('R', onBoat(V(-1.65, LB.RAIL_Y + 0.04, -3.4))); mate.reach('L', onBoat(V(-1.65, LB.RAIL_Y + 0.04, -3.8))); },
    () => ({ pos: onBoat(V(-7, 3.5, -9)), look: onBoat(V(-1.5, 0.9, -3.2)), lens: 22, focus: onBoat(V(-1.8, 0.8, -3.6)), fstop: 6 }), { zm: { preset: 'craneDown', crane: -0.15 } });
  // "his crewmate can't believe his eyes.": the mate's face
  shot(53.94, 56.22, 'bay', 'day', (tv) => { pick(tv, 0, { ...SHOCK, shock: 0.4, lookY: -0.35 }); mate.set({ handR: 'grip', handL: 'grip' }); mate.reach('R', onBoat(V(-1.65, LB.RAIL_Y + 0.04, -3.4))); mate.reach('L', onBoat(V(-1.65, LB.RAIL_Y + 0.04, -3.8))); },
    () => { const f = K.mate; return { pos: f.clone().addScaledVector(fwdOf(mate), 0.9).add(V(0, -0.3, 0)), look: f, lens: 26, focus: f, fstop: 2.6 }; }, { zm: { preset: 'pushFace' } });
  // "He pulls Michael out of the water": hands locked, up the ladder
  shot(56.22, 57.99, 'bay', 'day', (tv, u) => { const hp = pick(tv, u, { ...TENSE, lookY: -0.4 }); mate.set({ handR: 'grip', handL: 'grip' }); mate.reach('R', hp.clone().add(V(0, 0, 0.07))); mate.reach('L', hp.clone().add(V(0, 0, -0.07))); mike.reach('R', hp.clone().add(V(0, -0.04, 0.07))); mike.reach('L', hp.clone().add(V(0, -0.04, -0.07))); },
    () => { const h = K.hp; return { pos: h.clone().add(V(1.5, 0.45, 1.5)), look: lv(h, K.face, 0.4), lens: 22, focus: h, fstop: 3 }; }, { zm: { preset: 'orbitHero', orbit: 16, push: -0.1 } });
  // "and races to shore.": the boat at speed, a white wake
  shot(57.99, 59.32, 'bay', 'day', (tv, u) => { const z = lerp(0, -10, u); boatAt(0, z, Math.PI, tv, 0.08); boat.rotation.x -= 0.06; const mp = onBoat(V(0.4, LB.DECK_Y, 0.5)); stand(mate, mp.x, mp.z, boat.rotation.y, tv, 6, { ...TENSE }); mate.root.position.y = mp.y; splashAt(onBoat(V(0, 0, 5.2)).setY(0), 0.45 + 0.1 * Math.sin(tv * 8), 2.2, 0.6); K.b = boat.position.clone(); },
    () => ({ pos: K.b.clone().add(V(-7, 3.2, -14)), look: K.b.clone().add(V(0, 1, 0)), lens: 24, focus: K.b, fstop: 8 }), { zm: { preset: 'pullReveal', dolly: -0.12 } });
  // "At the hospital: bruises.": sitting on the bed edge, looking at his arms
  const B0 = hosp.bed.position.clone();
  const onBed = (tv, s = {}) => { seatAt(mikeG, B0.x + 0.55, B0.z + 0.1, -Math.PI / 2 + Math.PI, 0.62, tv, 2, { ...CALM, ...s }); mikeG.root.rotation.y = Math.PI / 2; mikeG.sitOn(0.62); K.face = face(mikeG); };
  const marks = (p) => { const hR = p.point('handR'), hL = p.point('handL'), c = p.point('chest'); bruises.visible = true; bruises.children.forEach((b, i) => { const h = i < 2 ? hR : hL; const sh = c.clone().addScaledVector(rightOf(p), i < 2 ? 0.2 : -0.2).add(V(0, 0.15, 0)); b.position.copy(lv(h, sh, 0.25 + 0.12 * (i % 2))).add(V(0, 0.03, 0)); b.scale.set(1.3, 0.6, 1.1); }); };
  shot(59.32, 60.63, 'ward', 'ward', (tv) => { onBed(tv, { lookY: -0.4, brow: 0.2, mouth: 'flat' }); mikeG.set({ handR: 'open', handL: 'flat' }); mikeG.reach('R', rel(mikeG, 0.3, 0.12, -0.15)); mikeG.reach('L', rel(mikeG, 0.3, -0.12, -0.12)); marks(mikeG); },
    () => { const f = K.face; return { pos: front(mikeG, 1.3, -0.5, 0.1), look: f.clone().add(V(0, -0.2, 0)), lens: 26, focus: f, fstop: 3 }; }, { zm: { preset: 'pushFace' } });
  // "Lots of bruises.": close on the forearms
  shot(60.63, 62.88, 'ward', 'ward', (tv) => { onBed(tv, { lookY: -0.5, brow: 0.3, mouth: 'flat' }); mikeG.set({ handR: 'open', handL: 'open' }); mikeG.reach('R', rel(mikeG, 0.32, 0.08, -0.1)); mikeG.reach('L', rel(mikeG, 0.32, -0.08, -0.1)); marks(mikeG); },
    () => { const h = lv(mikeG.point('handR'), mikeG.point('handL'), 0.5); return { pos: h.clone().addScaledVector(fwdOf(mikeG), 0.55).add(V(0.1, 0.25, 0)), look: h.clone().add(V(0, 0, 0)).addScaledVector(fwdOf(mikeG), -0.1), lens: 28, focus: h, fstop: 2.4 }; }, { zm: { preset: 'drift' } });
  // "But no broken bones.": he stands and stretches his arms, smiling
  shot(62.88, 64.91, 'ward', 'ward', (tv, u) => { stand(mikeG, B0.x + 0.9, B0.z + 0.1, Math.PI / 2, tv, 2, { ...JOY, mouthOpen: 0.35 }); const k = 0.5 + 0.5 * Math.sin(u * 6); mikeG.set({ handR: 'fist', handL: 'fist' }); mikeG.reach('R', rel(mikeG, 0.25, 0.35, 0.15 + 0.15 * k)); mikeG.reach('L', rel(mikeG, 0.25, -0.35, 0.15 + 0.15 * k)); K.face = face(mikeG); },
    () => { const f = K.face; return { pos: front(mikeG, 1.8, 0.4, -0.1), look: f.clone().add(V(0, -0.35, 0)), lens: 24, focus: f, fstop: 3.5 }; }, { zm: { preset: 'orbitHero', orbit: 18 } });
  // "And the twist?": back on the pier at golden hour, close on his face
  shot(64.91, 66.04, 'harbour', 'golden', (tv) => { boatAt(HB.BOAT.x, HB.BOAT.z, Math.PI / 2, tv); pierStand(mikeD, 9.0, Math.PI, tv, { lookY: 0.05, brow: 0.2, mouth: 'line' }, -1.05); mikeD.set({ handR: 'grip', handL: 'grip' }); mikeD.reach('R', V(9.3, HB.PIER_Y + 0.95, -1.45)); mikeD.reach('L', V(8.7, HB.PIER_Y + 0.95, -1.45)); K.face = face(mikeD); },
    () => { const f = K.face; return { pos: f.clone().add(V(0.25, 0.02, -0.75)), look: f, lens: 28, focus: f, fstop: 2.4 }; }, { zm: { preset: 'crashFace', dolly: 0 } });
  // "This wasn't his first lucky escape.": he leans on the rail, looking out at the bay
  shot(66.04, 68.41, 'harbour', 'golden', (tv) => { boatAt(HB.BOAT.x, HB.BOAT.z, Math.PI / 2, tv); pierStand(mikeD, 9.0, Math.PI, tv, { lookY: 0.0, ...JOY, mouthOpen: 0.15 }, -1.05); mikeD.set({ handR: 'grip', handL: 'grip', hunch: 0.15 }); mikeD.reach('R', V(9.25, HB.PIER_Y + 0.95, -1.45)); mikeD.reach('L', V(8.75, HB.PIER_Y + 0.95, -1.45)); K.face = face(mikeD); },
    () => { const f = K.face; return { pos: f.clone().add(V(1.4, 0.5, 2.2)), look: f.clone().add(V(-0.4, -0.2, -1.2)), lens: 24, focus: f, fstop: 4 }; }, { zm: { preset: 'pullReveal', dolly: -0.15 } });
  // "Twenty years earlier,": 2001, the jungle canopy, the white wing of a small plane down in the trees
  shot(68.41, 69.81, 'jungle', 'jungle', (tv) => { GROUND = JG.h; const d = jung.localToWorld(JU.DOOR.clone()); stand(mike01, d.x, d.z + 0.4, 2.4, tv, 3, { ...SHOCK, shock: 0.2, lookY: 0.2 }); },
    () => ({ pos: V(5, 9, 9), look: V(0, 1.0, 0), lens: 22, focus: V(0, 1, 0), fstop: 8 }), { zm: { preset: 'craneDown', crane: -0.2 } });
  // "he survived a plane crash": young Michael climbing out of the door, a hand on the frame
  shot(69.81, 71.48, 'jungle', 'jungle', (tv, u) => { GROUND = JG.h; const pl = JU.plane; pl.updateMatrixWorld(true); const dw = pl.localToWorld(V(0.75, 0.0, 0.55)); stand(mike01, dw.x + 0.55, dw.z + 0.25, 2.2, tv, 3, { ...TENSE, worry: 0.5, lookY: -0.1, lookX: -0.4 }); mike01.set({ handL: 'grip', handR: 'open' }); mike01.reach('L', pl.localToWorld(V(0.75, 0.35, 0.95))); K.face = face(mike01); },
    () => { const f = K.face; return { pos: front(mike01, 2.2, 0.9, 0.2), look: f.clone().add(V(-0.6, -0.3, 0)), lens: 22, focus: f, fstop: 3.5 }; }, { zm: { preset: 'pullReveal', dolly: -0.15 } });
  // "in the jungle of Costa Rica.": looking up at the green roof, alive
  shot(71.48, 73.06, 'jungle', 'jungle', (tv) => { GROUND = JG.h; const pl = JU.plane; pl.updateMatrixWorld(true); const dw = pl.localToWorld(V(0.75, 0.0, 0.55)); stand(mike01, dw.x + 1.2, dw.z + 0.6, 2.6, tv, 3, { ...JOY, mouthOpen: 0.3, lookY: 0.6 }); K.face = face(mike01); },
    () => { const f = K.face; return { pos: front(mike01, 1.0, -0.3, -0.75), look: f.clone().add(V(0, 0.9, 0)).addScaledVector(fwdOf(mike01), -1.0), lens: 20, focus: f, fstop: 3 }; }, { zm: { preset: 'groundLookUp' } });
  // "Would you go back in the water?": on the gunwale again, mask in hand, looking at the sea
  shot(73.06, 74.69, 'bay', 'golden', (tv) => { kitUp(tv, { lookY: -0.4, brow: 0.15, scuba: 0 }); mike.set({ handR: 'grip', handL: 'relax' }); mike.reach('R', rel(mike, 0.28, 0.08, -0.2)); },
    () => { const f = K.face; return { pos: f.clone().addScaledVector(fwdOf(mike), 1.1).addScaledVector(rightOf(mike), -0.3).add(V(0, 0.0, 0)), look: f.clone().add(V(0, -0.15, 0)), lens: 26, focus: f, fstop: 2.6 }; }, { zm: { preset: 'pushFace' } });
  // "Tell me below.": he looks up into the lens and grins
  shot(74.69, 75.78, 'bay', 'golden', (tv) => { kitUp(tv, { ...JOY, mouthOpen: 0.4, lookY: 0.1, scuba: 0 }); mike.set({ handR: 'grip' }); mike.reach('R', rel(mike, 0.28, 0.08, -0.2)); },
    () => { const f = K.face; return { pos: f.clone().addScaledVector(fwdOf(mike), 0.85).add(V(0, 0.05, 0)), look: f, lens: 26, focus: f, fstop: 2.4 }; }, { zm: { preset: 'craneUp', dolly: 0, crane: 0.1 } });
  // "Because this is the true story of...": back down on the bottom, blending into the hook framing (loop)
  const ENDK0 = 75.78;
  shot(75.78, DURATION - O + 0.01, 'sea', 'sea', (tv) => hookCast(tv),
    (tv) => { const h = hookCam(), w = ease(clamp01((tv - ENDK0) / 1.6)); const f = face(mike); const d = h.pos.clone().sub(h.look).setY(0).normalize(); const a = { pos: h.pos.clone().addScaledVector(d, 5).add(V(0, 1.4, 0)), look: h.look.clone().add(V(0, 0.4, 0)) }; /* pull back along the hook line so the move never crosses the whale */ return { pos: lv(a.pos, h.pos, w), look: lv(a.look, h.look, w), lens: lerp(18, 20, w), focus: f, fstop: 3.2 }; }, { zm: 'still' });

  const CUTS = S.slice(1).map((s) => s.s + O);
  const tmp = new THREE.Vector3();
  function noise(t, f, seed) { return Math.sin(t * f * 6.283 + seed) * 0.6 + Math.sin(t * f * 2.71 * 6.283 + seed * 1.7) * 0.4; }
  function put(parent, obj, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) { obj.position.set(x, y, z); obj.rotation.set(rx, ry, rz); obj.scale.set(sx, sy, sz); parent.add(obj); return obj; }

  function applyLight(name) {
    const Lt = LIGHTS[name];
    LIGHT_U.uKey.value.set(...Lt.key).normalize();
    LIGHT_U.uKeyColor.value.setRGB(...Lt.keyC); LIGHT_U.uShadeColor.value.setRGB(...Lt.shade); LIGHT_U.uRimColor.value.setRGB(...Lt.rim);
    SCENE_U.uFogColor.value.set(Lt.fog); SCENE_U.uFogDensity.value = Lt.dens; SCENE_U.uGlobalTint.value.setRGB(...Lt.tint);
    sky.visible = !!Lt.sky;
    if (Lt.sky) { const u = sky.userData.u; u.uLow.value.set(Lt.sky[0]); u.uMid.value.set(Lt.sky[1]); u.uTop.value.set(Lt.sky[2]); u.uSun.value.set(...(Lt.sun || [0.3, 0.25, -1])).normalize(); u.uSunAmt.value = Lt.sun && Lt.sun[1] > 0 ? 1 : 0; }
    if (Lt.ocean) { BU.ocean.userData.preset(Lt.ocean); HU.ocean.userData.preset(Lt.ocean); }
    renderer.setClearColor(new THREE.Color(Lt.clear || Lt.fog));
  }

  function renderAt(t) {
    const tv = t - O;
    globalThis.__renderT = t.toFixed(2);
    const si = Math.max(0, S.findIndex((s) => tv >= s.s && tv < s.e));
    const sh = S[si];
    const u = clamp01((tv - Math.max(sh.s, -O)) / (sh.e - Math.max(sh.s, -O)));
    Object.values(SETS).forEach((g) => { g.visible = false; }); SETS[sh.set].visible = true;
    Object.values(PEOPLE).forEach((p) => { p.root.visible = false; p.root.position.y = 0; p.touches = []; p.set({ ...DEF }); });
    PROPS.forEach((p) => { p.visible = false; });
    beam.material.opacity = 0.16; MU.squeeze(0); MU.open(0);
    for (const oc of [BU.ocean, HU.ocean]) { oc.userData.u.uTime.value = tv; oc.userData.u.uAmp.value = 0.4; }
    GROUND = sh.set === 'sea' ? UW.h : () => 0;
    applyLight(typeof sh.light === 'function' ? sh.light(tv) : sh.light);
    sh.cast(tv, u);
    oceanHoles(sh.set === 'harbour' ? HU.ocean : BU.ocean, [boat]);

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
    if (sh.set === 'sea') SU.update(t, camera.position);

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
