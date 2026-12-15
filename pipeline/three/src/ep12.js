// Day 12 (~88 s): "Thirty-three men were trapped deep under a mountain. For sixty-nine days. And every single one came
// out alive." The San Jose copper-gold mine, Atacama Desert, Chile: the collapse of 5 Aug 2010 seals the ramp; the 33 reach
// the emergency shelter ~700 m down with food for about two days; shift boss Luis Urzua rations it (two little spoons of
// tuna, a sip of milk, a biscuit every 48 h); boreholes miss; on day 17 (22 Aug) a drill breaks through, the men bang on
// it and tape on the note "we are well in the shelter, the 33"; food goes down the small hole; a rescue shaft is drilled;
// in October the capsule brings them up one by one; the last man out is Urzua. Owner rules: no flags (the capsule is
// plain grey/white), no logos, no insignia, no faces in the sky, no injuries, stylised likeness. Rigs: person.js ('miner',
// 'rescuer'). Sets: sets_ep12.js. Camera: Zelva layer (zcam.js presets). Shot times are VOICE times.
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
import { makeTunnel, makeShelter, makeSection, makeDesert, makeMiner, makeCapsule, makeNote, TN, SH, SC, DS } from './sets_ep12.js';

const W = 1080, H = 1920;
const O = 0.3;
export const DURATION = 88.8;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const ease = (x) => (x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x));
const expoOut = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(2, -10 * x));
const lerp = (a, b, s) => a + (b - a) * s;
const lv = (a, b, s) => a.clone().lerp(b, s);
const clamp01 = (x) => Math.max(0, Math.min(1, x));

const LIGHTS = {
  mine: { key: [0.3, 0.8, 0.45], keyC: [1, 0.86, 0.66], shade: [0.34, 0.28, 0.26], rim: [1, 0.8, 0.52], fog: '#1a1410', dens: 0.03, tint: [1, 1, 1] },
  dust: { key: [0.3, 0.8, 0.45], keyC: [0.96, 0.82, 0.64], shade: [0.42, 0.36, 0.3], rim: [1, 0.82, 0.6], fog: '#5a4a3a', dens: 0.06, tint: [1, 0.96, 0.9] },
  shelter: { key: [-0.2, 0.9, 0.45], keyC: [1, 0.9, 0.72], shade: [0.36, 0.32, 0.32], rim: [1, 0.85, 0.6], fog: '#201812', dens: 0.03, tint: [1, 1, 1] },
  dark: { key: [-0.2, 0.9, 0.45], keyC: [0.78, 0.68, 0.54], shade: [0.22, 0.2, 0.22], rim: [0.9, 0.75, 0.5], fog: '#0e0a08', dens: 0.05, tint: [0.92, 0.9, 0.9] },
  section: { key: [0.35, 0.6, 0.75], keyC: [1, 0.97, 0.9], shade: [0.62, 0.52, 0.48], rim: [1, 0.95, 0.85], fog: '#e8d0b0', dens: 0.00006, tint: [1, 1, 1], sky: ['#f0d8b0', '#a8c8e0', '#4a7ab8'], sun: [0.5, 0.4, -0.7] },
  day: { key: [-0.5, 0.75, 0.45], keyC: [1, 0.95, 0.85], shade: [0.56, 0.46, 0.44], rim: [1, 0.9, 0.7], fog: '#e8cfa8', dens: 0.0016, tint: [1, 1, 1], sky: ['#f2dcb4', '#9ac4e4', '#3a78c0'], sun: [-0.5, 0.45, -0.7] },
  night: { key: [0.25, 0.75, 0.55], keyC: [1, 0.93, 0.8], shade: [0.24, 0.26, 0.38], rim: [0.7, 0.8, 1], fog: '#141a2c', dens: 0.006, tint: [1, 1, 1], sky: ['#1e2640', '#10162c', '#04060e'], sun: [0, -1, 0] },
};

export async function init(canvasEl, words) {
  const renderer = new THREE.WebGLRenderer({ canvas: canvasEl, antialias: false, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1); renderer.setSize(W, H, false);
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, W / H, 0.02, 16000);
  await document.fonts.load('900 100px Poppins'); await document.fonts.load('italic 600 100px Poppins'); await document.fonts.load('800 100px Poppins'); await document.fonts.load('italic 800 100px Poppins');
  const sky = makeSky2(); sky.scale.setScalar(5); scene.add(sky);
  const stars = makeStars(2400, 1400, 12); scene.add(stars);

  // ---------- sets ----------
  const tun = makeTunnel(), shel = makeShelter(), sect = makeSection(), des = makeDesert();
  [tun, shel, sect, des].forEach((g) => scene.add(g));
  const SETS = { tunnel: tun, shelter: shel, section: sect, desert: des };
  const TU = tun.userData, SU = shel.userData, XU = sect.userData, DU = des.userData;
  const cap = makeCapsule(); scene.add(cap);
  const note = makeNote(); scene.add(note);
  // hand props: a hammer, a cup, a spoon, the biscuit halves, the supply tube, a control box at the rig
  const hammer = new THREE.Group(); put(hammer, tmesh(G.cyl(0.018, 0.018, 0.4, 8), '#8a6a44', { outline: 0.3, fog: 0.4 }), 0, 0, 0); put(hammer, tmesh(G.box(0.05, 0.05, 0.14), '#4a4e52', { outline: 0.4, fog: 0.4 }), 0, 0.2, 0.02); scene.add(hammer);
  const cup = new THREE.Group(); put(cup, tmesh(G.cyl(0.035, 0.03, 0.07, 14), '#f2eee2', { outline: 0.3, fog: 0.4 }), 0, 0, 0); scene.add(cup);
  const spoon = new THREE.Group(); put(spoon, tmesh(G.box(0.012, 0.006, 0.13), '#c8ccd0', { outline: 0.2, fog: 0.4 }), 0, 0, 0); put(spoon, tmesh(G.sphere(0.022, 10, 8), '#c8ccd0', { outline: 0.2, fog: 0.4 }), 0, 0.004, 0.075, 0, 0, 0, 1, 0.35, 1.3); scene.add(spoon);
  const halves = [0, 1].map(() => { const b = new THREE.Group(); put(b, tmesh(G.box(0.07, 0.012, 0.06), '#d8a858', { outline: 0.3, fog: 0.4 }), 0, 0, 0); scene.add(b); return b; });
  const tube = new THREE.Group(); put(tube, tmesh(G.cyl(0.07, 0.07, 1.0, 14), '#e8b83a', { outline: 0.4, fog: 0.4 }), 0, 0, 0); put(tube, tmesh(G.cyl(0.072, 0.072, 0.06, 14), '#4a4e52', { outline: 0.3, fog: 0.4 }), 0, 0.45, 0); scene.add(tube);
  const ctrl = new THREE.Group(); put(ctrl, tmesh(G.box(0.5, 0.35, 0.3), '#5a5e62', { outline: 0.5, fog: 0.6 }), 0, 0.95, 0); put(ctrl, tmesh(G.cyl(0.04, 0.05, 0.95, 8), '#4a4e52', { outline: 0.4, fog: 0.6 }), 0, 0.47, 0); put(ctrl, tmesh(G.cyl(0.012, 0.012, 0.22, 6), '#2a2a2a', { outline: 0.2, fog: 0.6 }), 0.1, 1.2, 0.05, 0.4, 0, 0); scene.add(ctrl);
  const PROPS = [cap, note, hammer, cup, spoon, ...halves, tube, ctrl];

  // shelter crowd: background miners seated on the benches and on the cardboard (plain clothes, hard hats with lamps)
  const crowd = [];
  const backX = [-3.9, -3.3, -2.7, -2.1, -0.9, -0.3, 0.3, 1.5, 3.0], sideZ = [-1.9, 1.0, 1.6];
  backX.forEach((x, i) => { const e = makeMiner(1200 + i); e.position.set(x, 0, SH.BACK_Z + 0.05); e.userData.sit(); e.position.y += 0.05; shel.add(e); crowd.push(e); });
  sideZ.forEach((z, i) => { const e = makeMiner(1220 + i); e.position.set(SH.SIDE_X + 0.05, 0, z); e.rotation.y = Math.PI / 2; e.userData.sit(); e.position.y += 0.05; shel.add(e); crowd.push(e); });
  [[2.4, -0.4, -2.3], [3.2, 0.4, -2.0], [2.2, 1.3, 2.6], [-2.6, 1.9, 0.9], [-2.0, 1.1, 1.5], [3.0, 1.5, -2.6]].forEach(([x, z, ry], i) => { const e = makeMiner(1240 + i); e.position.set(x, 0, z); e.rotation.y = ry; e.userData.sit(); e.position.y -= 0.4; shel.add(e); crowd.push(e); });
  // tunnel crowd: a few men resting against the walls on the deep side
  [[-2.0, 9.5, Math.PI / 2, 1], [2.0, 11.0, -Math.PI / 2, 1], [-1.9, 13.5, Math.PI / 2, 0], [1.6, 14.5, Math.PI, 0]].forEach(([x, z, ry, sit], i) => { const e = makeMiner(1260 + i); e.position.set(x, 0, z); e.rotation.y = ry; if (sit) { e.userData.sit(); e.position.y -= 0.4; } tun.add(e); });
  // rescuers in the camp (orange coveralls, white hats), around the rig and the shaft
  [[DS.RIG.x - 4, DS.RIG.z + 4, 0.6], [DS.RIG.x + 5, DS.RIG.z + 3, -0.8], [DS.SHAFT.x + 4, DS.SHAFT.z + 3, -2.2], [DS.SHAFT.x - 4.5, DS.SHAFT.z + 2.5, 2.4], [DS.SHAFT.x - 3, DS.SHAFT.z + 5.5, 3.0]].forEach(([x, z, ry], i) => { const e = makeMiner(1280 + i, { coat: '#d9682a', trousers: '#c85a22', hat: '#f2f0ea', lamp: false }); e.position.set(x, DS.h(x, z), z); e.rotation.y = ry; des.add(e); });

  // ---------- people ----------
  const urz = makePerson('miner', { hardhat: '#f2f0ea', moustache: true, hair: '#2a2426', age: 0.55, shirt: '#5a6a7a' });
  const oje = makePerson('miner', { hardhat: '#e8c84a', hair: '#3a2a22', age: 0.45, shirt: '#8a7a64' });
  const avl = makePerson('miner', { hardhat: '#d8682a', hair: '#1d1a24', age: 0.12, shirt: '#6a6e5a' });
  const mC = makePerson('miner', { hardhat: '#ece6d6', hair: '#5a4a3a', age: 0.35, moustache: true, shirt: '#4e5a5e' });
  const mD = makePerson('miner', { hardhat: '#e8c84a', hair: '#2a2426', age: 0.25, shirt: '#9a8a70' });
  const res1 = makePerson('rescuer', { hair: '#3a2a22', moustache: true, age: 0.4 });
  const res2 = makePerson('rescuer', { hair: '#1d1a24', age: 0.25, hardhat: '#e8c84a' });
  const PEOPLE = { urz, oje, avl, mC, mD, res1, res2 };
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
  const walkTo = (p, A, B, u, speed = 9) => { const pos = lv(A, B, u); const d = B.clone().sub(A); place(p, pos.x, pos.y, pos.z, Math.atan2(d.x, d.z)); p.set({ walk: u * speed, walkAmt: 1 }); };
  const lamp = (p, on = true) => { if (p.lamp) p.lamp.visible = on; };
  const armsUp = (p) => { const h = face(p); p.set({ handR: 'open', handL: 'open' }); p.reach('R', h.clone().addScaledVector(rightOf(p), 0.24).addScaledVector(fwdOf(p), 0.08).add(V(0, 0.22, 0))); p.reach('L', h.clone().addScaledVector(rightOf(p), -0.24).addScaledVector(fwdOf(p), 0.08).add(V(0, 0.22, 0))); };
  const TENSE = { brow: 0.45, worry: 0.35, mouth: 'flat' };
  const CALM = { brow: -0.05, mouth: 'line' };
  const JOY = { brow: -0.2, mouth: 'open', mouthOpen: 0.45 };
  // hands on the knees (seated)
  const knees = (p) => { const b = p.root.position, f = fwdOf(p), r = rightOf(p); for (const [s, sd] of [['R', 0.12], ['L', -0.12]]) p.reach(s, b.clone().addScaledVector(f, 0.3).addScaledVector(r, sd).setY(p.point('seat').y + 0.17)); };
  const seat = (p, x, z, ry, tv, seed, s = {}, hands = 'knees') => { place(p, x, 0, z, ry); p.set({ sit: 1, blink: blinkAt(tv, seed), armR: 0.4, elbowR: 1.0, armL: 0.4, elbowL: 1.0, ...CALM, ...s }); p.sitOn(SH.BENCH_Y); if (hands === 'knees') knees(p); };
  const stand = (p, x, z, ry, tv, seed, s = {}) => { place(p, x, 0, z, ry); p.set({ blink: blinkAt(tv, seed), ...CALM, ...s }); };
  // raycast a hand onto real geometry (rock walls, boulders): first front-facing surface along dir
  const ray = new THREE.Raycaster();
  const surf = (group, from, dir, far = 2.5) => {
    group.updateMatrixWorld(true); const d = dir.clone().normalize(); ray.set(from, d); ray.far = far;
    const h = ray.intersectObject(group, true).find((i) => i.object.isMesh && i.object.visible && i.object.material && i.object.material.side !== THREE.BackSide && !i.object.material.transparent);
    return h ? h.point.clone().addScaledVector(d, -0.035) : from.clone().addScaledVector(d, 0.5);
  };
  const hold = (p, obj, d, s, h, spread = 0.07) => { const c = rel(p, d, s, h); obj.visible = true; obj.position.copy(c); obj.rotation.set(0, p.root.rotation.y, 0); p.set({ handR: 'grip', handL: 'grip' }); p.reach('R', c.clone().addScaledVector(rightOf(p), spread)); p.reach('L', c.clone().addScaledVector(rightOf(p), -spread)); return c; };

  // ---------- shelter states ----------
  const shelterCrew = (tv, o = {}) => {
    if (o.urz !== false) seat(urz, 0.9, SH.BACK_Z + 0.05, 0, tv, 1, { lookY: -0.1, ...TENSE, brow: 0.2 });
    if (o.oje !== false) seat(oje, -1.5, SH.BACK_Z + 0.05, 0, tv, 2, { lookY: -0.05, lookX: 0.2 });
    if (o.mC !== false) seat(mC, 2.4, SH.BACK_Z + 0.05, 0, tv, 3, { lookY: -0.1, lookX: -0.3 });
    if (o.avl !== false) seat(avl, SH.SIDE_X + 0.05, 0.4, Math.PI / 2, tv, 4, { lookX: 0.2 });
    if (o.mD !== false) seat(mD, SH.SIDE_X + 0.05, -1.0, Math.PI / 2, tv, 5, { lookX: 0.4 });
    Object.values(PEOPLE).forEach((p) => lamp(p, !!o.lamps));
    SU.tube.visible = o.tube !== false; SU.tubeH.visible = o.tube !== false;
  };
  const urzCan = (tv, s = {}) => { seat(urz, 0.9, SH.BACK_Z + 0.05, 0, tv, 1, { lookY: -0.55, ...CALM, brow: 0.15, ...s }, 'none'); const c = rel(urz, 0.2, 0.02, -0.12); SU.can.position.copy(c); urz.set({ handL: 'grip', handR: 'grip' }); urz.reach('L', c.clone().add(V(-0.05, 0.01, 0))); return c; };

  // ---------- tunnel states ----------
  const tunnelLamps = (on) => TU.lamps.forEach(([m, h]) => { m.visible = on; h.visible = on; });
  const DRILL_TIP = (k = 1) => TN.DRILL.clone().addScaledVector(TN.DAX, 1.45 * k);
  const noteW = () => TN.DRILL.clone().addScaledVector(TN.DAX, 1.1);

  const post = makePost(renderer, W, H);

  // ---------- captions, word cards, lower thirds ----------
  const chunks = []; let cur = [];
  for (const w of words) { cur.push(w); if (cur.length === 3 || /[.,!?:]$/.test(w.w) || /\.\.\.$/.test(w.w)) { chunks.push(cur); cur = []; } }
  if (cur.length) chunks.push(cur);
  const capChunks = chunks.map((c, i) => ({ text: c.map((w) => w.w).join(' '), s: c[0].s + O, e: Math.min((chunks[i + 1] ? chunks[i + 1][0].s : c[c.length - 1].e + 0.6) + O, c[c.length - 1].e + O + 0.9) }));
  const CARDS = [
    [11.13, 13.4, 'ATACAMA DESERT, CHILE'], [13.5, 15.4, 'AUGUST 2010'], [24.5, 26.7, '700 M UNDERGROUND'], [27.9, 29.5, 'FOOD FOR 2 DAYS'],
    [52.7, 54.1, 'DAY 10'], [54.14, 55.2, 'DAY 15'], [57.04, 58.3, 'DAY 17'], [74.12, 75.8, 'OCTOBER 2010'], [78.74, 79.6, 'THE TWIST'],
  ].map(([s, e, text]) => ({ s: s + O, e: e + O, text }));
  const LOWER = [{ s: 32.7 + O, e: 34.9 + O, text: 'LUIS URZUA', sub: 'SHIFT BOSS' }];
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

  // ===== HOOK "Thirty-three men were trapped": the crowded shelter, Urzua's face in the lamp light
  const hookCast = (tv) => { shelterCrew(tv, { lamps: true, tube: false }); urz.set({ lookY: 0.02, lookX: 0.05, ...TENSE, brow: 0.35 }); knees(urz); };
  const hookCam = () => { const f = face(urz); return { pos: front(urz, 1.05, -0.32, 0.08), look: f.clone().add(V(0, -0.05, 0)), lens: 26, focus: f, fstop: 2.6 }; };
  shot(-1, 1.58, 'shelter', 'shelter', hookCast, () => hookCam(), { zm: { preset: 'pushFace', dolly: 0 } });
  // "deep under a mountain.": the cutaway: the mountain, the tiny lit shelter far down
  shot(1.58, 3.3, 'section', 'section', () => XU.draw({ collapse: 1 }),
    () => ({ pos: V(150, -230, 640), look: V(70, -300, 0), lens: 24, focus: V(70, -300, 0), fstop: 16 }), { zm: { preset: 'pullReveal', dolly: -0.15 } });
  // "For sixty-nine days.": the dim shelter, the men slumped, lamps
  shot(3.3, 5.18, 'shelter', 'dark', (tv) => { shelterCrew(tv, { lamps: true, tube: false }); [urz, oje, mC].forEach((p) => p.set({ lookY: -0.5, hunch: 0.2, ...TENSE, brow: 0.2 })); [urz, oje, mC].forEach(knees); },
    () => ({ pos: V(-2.2, 1.55, 1.9), look: V(0.6, 0.95, -2.2), lens: 22, focus: V(0.6, 1, -2.2), fstop: 5 }), { zm: { preset: 'drift' } });
  // "And every single one came out": night, the capsule rises out of the shaft under the floodlights
  const nightSet = (on = true) => { DU.night(on); DU.hf.visible = on; };
  const capAt = (base, y) => { cap.visible = true; cap.position.set(base.x, base.y + y, base.z); cap.rotation.set(0, 0.4, 0); };
  shot(5.18, 6.74, 'desert', 'night', (tv, u) => { nightSet(true); capAt(DS.SHAFT, lerp(-1.2, 0.35, ease(u))); DU.hf.userData.setCable(cap.position.y + 3.9); DU.hf.userData.wheel.rotation.x = tv * 2; stand(res1, DS.SHAFT.x + 1.6, DS.SHAFT.z + 1.2, -2.3, tv, 6, { lookY: -0.1 }); stand(res2, DS.SHAFT.x - 1.5, DS.SHAFT.z + 1.5, 2.4, tv, 7, { lookY: 0.1 }); },
    () => ({ pos: V(DS.SHAFT.x - 2.5, 1.5, DS.SHAFT.z + 8.5), look: V(DS.SHAFT.x, 2.6, DS.SHAFT.z), lens: 24, focus: V(DS.SHAFT.x, 2, DS.SHAFT.z), fstop: 6 }), { zm: { preset: 'craneUp' } });
  // "alive.": a young miner steps out of the capsule, arms up; a rescuer holds his shoulder
  const outOfCap = (tv, p, s = {}) => { nightSet(true); capAt(DS.SHAFT, 0.35); DU.hf.userData.setCable(4.25); stand(p, DS.SHAFT.x + 0.95, DS.SHAFT.z + 0.5, 0.5, tv, 4, { ...JOY, lookY: 0.15, ...s }); p.root.position.y = 0.2; };
  shot(6.74, 8.22, 'desert', 'night', (tv) => { outOfCap(tv, avl); armsUp(avl); stand(res1, DS.SHAFT.x + 1.45, DS.SHAFT.z + 0.9, -2.0, tv, 6, { ...JOY, mouthOpen: 0.25 }); res1.root.position.y = 0.2; res1.reach('R', avl.point('chest').addScaledVector(rightOf(avl), -0.2).add(V(0, 0.1, -0.04))); },
    () => { const f = face(avl); return { pos: front(avl, 2.4, 0.7, 0.1), look: f.clone().add(V(0, -0.15, 0)), lens: 26, focus: f, fstop: 4 }; }, { zm: { preset: 'orbitHero' } });

  // ===== "They were miners.": three men walk up the tunnel toward us, lamps on
  shot(8.22, 9.4, 'tunnel', 'mine', (tv, u) => { [[urz, -0.6, 0], [oje, 0.7, 0.6], [mC, -0.1, 1.6]].forEach(([p, x, dz], i) => { walkTo(p, V(x, 0, -1 - dz), V(x, 0, 1.4 - dz), u, 7); p.set({ ...CALM, lookY: 0.05, blink: blinkAt(tv, i) }); lamp(p); }); },
    () => ({ pos: V(0.6, 1.55, 6.8), look: V(0, 1.45, 0.5), lens: 26, focus: V(0, 1.5, 1), fstop: 4 }), { zm: { preset: 'slideFaces', dir: 1 } });
  // "In a copper and gold mine": his hand on the rock, the green copper streaks
  shot(9.4, 11.13, 'tunnel', 'mine', (tv) => { const w = surf(tun, V(-1.2, 1.5, 3.35), V(-1, 0.03, -0.15), 4); stand(oje, w.x + 0.44, w.z - 0.1, -Math.PI / 2 + 0.3, tv, 2, { lookX: 0.0, lookY: -0.05, ...CALM }); lamp(oje); oje.set({ handL: 'flat' }); oje.reach('L', w); },
    () => { const f = face(oje); return { pos: V(-0.45, 1.55, 4.6), look: lv(f, oje.point('handL'), 0.5), lens: 24, focus: oje.point('handL'), fstop: 3.5 }; }, { zm: { preset: 'drift' } });
  // "in the Atacama Desert, in Chile.": the bare desert, the mine portal in the brown mountain
  const dayEarly = () => { nightSet(false); DU.rig.visible = false; DU.crowd.forEach((e) => { e.visible = false; }); };
  shot(11.13, 13.5, 'desert', 'day', (tv) => { dayEarly(); },
    () => ({ pos: V(40, 26, 70), look: V(-30, 6, -60), lens: 22, focus: V(-30, 0, -60), fstop: 16 }), { zm: { preset: 'pullReveal' } });
  // "August 2010.": the portal close, two men walk in
  shot(13.5, 15.46, 'desert', 'day', (tv, u) => { dayEarly(); const P = DS.PORTAL; [[mC, -1.0, 0], [mD, 0.9, 1.2]].forEach(([p, x, dz], i) => { walkTo(p, V(P.x + x, 0, P.z + 11 + dz), V(P.x + x * 0.6, 0, P.z + 6 + dz), u, 7); p.set({ ...CALM, blink: blinkAt(tv, i + 3) }); }); },
    () => { const P = DS.PORTAL; return { pos: V(P.x + 9, 3.0, P.z + 21), look: V(P.x, 2.4, P.z + 4), lens: 24, focus: V(P.x, 1.5, P.z + 8), fstop: 6 }; }, { zm: { preset: 'craneDown', dist: 4 } });
  // "Deep in the tunnels...": Urzua deep in the tunnel, looking up at the roof
  shot(15.46, 16.64, 'tunnel', 'mine', (tv) => { stand(urz, 0.3, 1.5, Math.PI, tv, 1, { lookY: 0.35, ...TENSE, brow: 0.2 }); lamp(urz); stand(oje, -1.1, 2.6, Math.PI + 0.3, tv, 2, { lookY: 0.3 }); lamp(oje); TU.collapse(0, 0); },
    () => { const f = face(urz); return { pos: front(urz, 1.5, 0.45, 0.12), look: f.clone().add(V(0, -0.05, 0)), lens: 26, focus: f, fstop: 3 }; }, { zm: { preset: 'pushFace' } });
  // "the mountain gives way.": the roof caves in up the ramp, rocks and dust; the men turn
  const COL_T = 16.7;
  shot(16.64, 18.34, 'tunnel', 'dust', (tv) => { const k = clamp01((tv - COL_T) / 2.4); TU.collapse(k * 0.72, k); stand(urz, 0.5, 0.6, Math.PI, tv, 1, { ...TENSE, brow: 0.7, shock: 1, mouth: 'open', mouthOpen: 0.4, lookY: 0.2 }); lamp(urz); stand(oje, -0.9, 1.3, Math.PI - 0.2, tv, 2, { shock: 1, mouth: 'open', mouthOpen: 0.3 }); lamp(oje); },
    (tv) => ({ pos: V(-0.4, 1.75, 3.6), look: V(0.2, 2.2, -12), lens: 22, focus: V(0, 2, -11), fstop: 5, shake: tv > COL_T ? 0.012 : 0 }), { zm: { preset: 'crashFace', dolly: 0 } });
  // "A wall of rock": wide, the boulders pile up and close the tunnel
  shot(18.34, 19.4, 'tunnel', 'dust', (tv) => { const k = clamp01((tv - COL_T) / 2.4); TU.collapse(Math.min(1, k * 0.72 + Math.max(0, tv - 18.34) * 0.3), 1.05 + (tv - 18.34) * 0.05); stand(urz, -0.75, -7.0, Math.PI, tv, 1, { ...TENSE, brow: 0.6 }); lamp(urz); },
    (tv) => ({ pos: V(-1.65, 1.45, -4.7), look: V(-0.1, 1.65, -11), lens: 22, focus: V(0, 1.6, -11), fstop: 5, shake: 0.006 }), { zm: { preset: 'pullReveal', dolly: -0.15 } });
  // "seals the only way out.": his hand on the rock wall, his lamp on the stones
  shot(19.4, 21.76, 'tunnel', 'dust', (tv) => { TU.collapse(1, 1.1 + (tv - 19.4) * 0.15); const w = surf(tun, V(0.2, 1.5, -8.5), V(0, 0.02, -1), 5); stand(urz, 0.02, w.z + 0.42, Math.PI, tv, 1, { ...TENSE, brow: 0.55, lookY: 0.15 }); lamp(urz); urz.set({ handR: 'flat' }); urz.reach('R', w); stand(mD, -1.1, -9.0, Math.PI + 0.4, tv, 5, { ...TENSE, lookY: 0.2 }); lamp(mD); },
    () => { const f = face(urz); return { pos: V(-1.5, 1.45, -7.4), look: lv(f, V(0.2, 1.7, -12), 0.4), lens: 24, focus: f, fstop: 3.5 }; }, { zm: { preset: 'drift' } });
  // "The men run to a small": running down the tunnel past the camera
  shot(21.76, 23.0, 'tunnel', 'mine', (tv, u) => { TU.collapse(1, 2); [[urz, -0.5, 0], [oje, 0.6, 0.9], [mC, -0.2, 1.8], [mD, 0.7, 2.6]].forEach(([p, x, dz], i) => { walkTo(p, V(x, 0, 0.5 - dz), V(x, 0, 4.5 - dz), u, 12); p.set({ ...TENSE, blink: blinkAt(tv, i) }); lamp(p); }); },
    () => ({ pos: V(1.5, 1.35, 8.6), look: V(-0.1, 1.3, 2.0), lens: 24, focus: V(0, 1.3, 3), fstop: 4 }), { zm: { preset: 'whipTo' } });
  // "emergency shelter.": the shelter, the men coming in and sitting down
  shot(23.0, 24.5, 'shelter', 'shelter', (tv, u) => { shelterCrew(tv, { urz: false, lamps: true }); walkTo(urz, V(1.2, 0, 3.4), V(0.9, 0, 0.6), u, 7); urz.set({ ...TENSE }); lamp(urz); },
    () => ({ pos: V(2.5, 1.75, 3.9), look: V(-0.4, 1.0, -1.6), lens: 22, focus: V(0, 1, -1), fstop: 5 }), { zm: { preset: 'pullReveal', dolly: 0, crane: 0.05 } });
  // "Seven hundred meters underground.": the cutaway, down from the surface to the shelter
  shot(24.5, 26.82, 'section', 'section', () => XU.draw({ collapse: 1 }),
    () => ({ pos: V(170, -170, 520), look: V(120, -530, 0), lens: 24, focus: V(120, -530, 0), fstop: 16 }), { zm: { preset: 'craneDown', crane: -0.18 } });
  // "Inside, there's food for": the open food cabinet, nearly empty
  shot(26.82, 28.4, 'shelter', 'shelter', (tv) => { shelterCrew(tv, { lamps: false }); stand(mC, SH.CAB.x - 0.4, SH.CAB.z + 0.45, Math.PI - 0.2, tv, 3, { lookY: -0.25, ...TENSE }); mC.set({ handR: 'grip' }); mC.reach('R', V(SH.CAB.x - 0.2, 1.22, SH.CAB.z + 0.05)); },
    () => { const c = SH.CAB.clone(); return { pos: c.clone().add(V(0.45, 1.45, 1.35)), look: lv(V(c.x - 0.2, 1.2, c.z), face(mC), 0.35), lens: 24, focus: c.clone().add(V(0, 0.9, 0)), fstop: 3.5 }; }, { zm: { preset: 'pushFace', dolly: 0 } });
  // "just two days.": the small tuna can in Urzua's hands
  shot(28.4, 29.52, 'shelter', 'shelter', (tv) => { shelterCrew(tv, { lamps: false, urz: false }); const c = urzCan(tv); urz.reach('R', c.clone().add(V(0.06, 0.02, 0.02))); },
    () => { const f = face(urz); return { pos: front(urz, 0.95, 0.3, -0.05), look: lv(f, SU.can.position, 0.45), lens: 26, focus: SU.can.position, fstop: 3 }; }, { zm: { preset: 'pullReveal', dolly: -0.1 } });
  // "For thirty-three men.": wide: the whole crowded room
  shot(29.52, 31.54, 'shelter', 'shelter', (tv) => { shelterCrew(tv, { lamps: true }); },
    () => ({ pos: V(2.4, 1.85, 2.9), look: V(-0.9, 0.85, -1.4), lens: 20, focus: V(0, 1, -1), fstop: 6 }), { zm: { preset: 'craneUp', dolly: 0, crane: 0.08 } });
  // "So their shift boss,": Urzua stands up in front of the table
  const urzUp = (tv, u, s = {}) => { shelterCrew(tv, { urz: false, lamps: true }); stand(urz, 0.2, -1.05, 0, tv, 1, { ...CALM, brow: 0.25, lookY: 0.05, ...s }); lamp(urz); };
  shot(31.54, 32.7, 'shelter', 'shelter', (tv, u) => urzUp(tv, u),
    () => { const f = face(urz); return { pos: front(urz, 1.4, 0.35, 0.0), look: f.clone().add(V(0, -0.1, 0)), lens: 26, focus: f, fstop: 3 }; }, { zm: { preset: 'pushFace', dolly: 0 } });
  // "Luis Urzua, makes a": low, looking up at him
  shot(32.7, 34.02, 'shelter', 'shelter', (tv, u) => urzUp(tv, u, { lookY: 0.1, talk: tv > 33.6 ? tv : 0 }),
    () => { const f = face(urz); return { pos: front(urz, 1.5, -0.45, -0.95), look: f.clone().add(V(0, -0.15, 0)), lens: 24, focus: f, fstop: 3 }; }, { zm: { preset: 'groundLookUp', crane: 0.04 } });
  // "rule. Everyone": wide: he talks to the men, one hand open
  shot(34.02, 35.18, 'shelter', 'shelter', (tv, u) => { urzUp(tv, u, { talk: tv, lookX: 0.3 }); urz.set({ handR: 'open' }); urz.reach('R', rel(urz, 0.4, 0.25, -0.05)); },
    () => ({ pos: V(-2.6, 1.7, 2.6), look: V(0.3, 1.2, -1.2), lens: 22, focus: face(urz), fstop: 5 }), { zm: { preset: 'pullReveal', dolly: 0, crane: 0.05 } });
  // "shares.": the men nod, along the back bench
  shot(35.18, 36.39, 'shelter', 'shelter', (tv) => { shelterCrew(tv, { urz: false, lamps: true }); stand(urz, 0.2, -1.05, 0, tv, 1); lamp(urz); [oje, mC].forEach((p, i) => p.set({ pitch: 0.12 * Math.sin(tv * 7 + i), lookY: -0.05, brow: -0.1 })); },
    () => ({ pos: V(-1.2, 1.3, -0.4), look: face(oje).add(V(0.4, -0.1, 0)), lens: 24, focus: face(oje), fstop: 3.5 }), { zm: { preset: 'slideFaces', dolly: 0 } });
  // "Two little spoons of tuna.": the spoon into the can
  shot(36.39, 38.36, 'shelter', 'shelter', (tv) => { shelterCrew(tv, { urz: false, lamps: true }); const c = urzCan(tv, { lookY: -0.6 }); const k = 0.5 + 0.5 * Math.sin((tv - 36.4) * 4.5); spoon.visible = true; const sp = c.clone().add(V(0.02, 0.03 + 0.1 * k, 0.03)); spoon.position.copy(sp); spoon.rotation.set(0.5, 0.4, 0); urz.reach('R', sp.clone().add(V(0.03, 0.0, -0.06))); },
    () => { const c = SU.can.position.clone(), f = face(urz); return { pos: lv(c, f, 0.5).add(V(-0.35, 0.12, 0.95)), look: lv(c, f, 0.45), lens: 24, focus: c, fstop: 2.8 }; }, { zm: { preset: 'pushFace', dolly: 0 } });
  // "A sip of milk.": a young miner sips from a small cup
  shot(38.36, 39.36, 'shelter', 'shelter', (tv) => { shelterCrew(tv, { lamps: true }); seat(avl, SH.SIDE_X + 0.05, 0.4, Math.PI / 2, tv, 4, { lookY: -0.1, eyeOpen: 0.6 }, 'none'); const m = face(avl).addScaledVector(fwdOf(avl), 0.1).add(V(0, -0.08, 0)); cup.visible = true; cup.position.copy(m); cup.rotation.set(0, 0, -0.35); avl.set({ handR: 'grip', handL: 'grip' }); avl.reach('R', m.clone().addScaledVector(rightOf(avl), 0.045)); avl.reach('L', m.clone().addScaledVector(rightOf(avl), -0.045).add(V(0, -0.03, 0))); },
    () => { const f = face(avl); return { pos: front(avl, 0.95, 0.35, 0.02), look: f.clone().add(V(0, -0.06, 0)), lens: 26, focus: f, fstop: 2.6 }; }, { zm: { preset: 'drift' } });
  // "A biscuit.": a biscuit broken in two
  shot(39.36, 40.22, 'shelter', 'shelter', (tv, u) => { shelterCrew(tv, { lamps: true }); seat(oje, -1.5, SH.BACK_Z + 0.05, 0, tv, 2, { lookY: -0.5 }, 'none'); const c = rel(oje, 0.26, 0, -0.12), sp = 0.04 + 0.05 * ease(u); halves.forEach((b, i) => { b.visible = true; b.position.copy(c).addScaledVector(rightOf(oje), (i ? -1 : 1) * sp); b.rotation.set(0, 0, (i ? -1 : 1) * 0.3 * ease(u)); }); oje.set({ handR: 'grip', handL: 'grip' }); oje.reach('R', halves[0].position.clone().addScaledVector(rightOf(oje), 0.03)); oje.reach('L', halves[1].position.clone().addScaledVector(rightOf(oje), -0.03)); },
    () => { const f = face(oje); return { pos: front(oje, 0.9, -0.25, -0.12), look: lv(f, halves[0].position, 0.5), lens: 26, focus: halves[0].position, fstop: 3 }; }, { zm: { preset: 'pullReveal', dolly: -0.1 } });
  // "Every two days.": the shelter darker, the men waiting
  shot(40.22, 42.04, 'shelter', 'dark', (tv) => { shelterCrew(tv, { lamps: true, tube: false }); [urz, oje, mC, avl, mD].forEach((p) => { p.set({ lookY: -0.45, hunch: 0.15 }); knees(p); }); },
    () => ({ pos: V(-0.6, 2.25, 2.4), look: V(0.4, 0.8, -2.1), lens: 22, focus: V(0.4, 1, -2.1), fstop: 5 }), { zm: { preset: 'craneDown', crane: -0.2 } });

  // ===== the drilling
  const rigCast = (tv, k = 1) => { nightSet(false); DU.rig.visible = true; DU.crowd.forEach((e) => { e.visible = true; }); DU.rig.userData.set(k); const R0 = DS.RIG; stand(res1, R0.x + 2.2, R0.z + 2.4, -2.4, tv, 6, { lookY: 0.05, ...TENSE, brow: 0.2 }); const f = fwdOf(res1); ctrl.visible = true; ctrl.position.copy(res1.root.position).addScaledVector(f, 0.5); ctrl.rotation.set(0, res1.root.rotation.y, 0); res1.set({ handR: 'grip' }); res1.reach('R', ctrl.position.clone().add(V(0, 1.15, 0)).addScaledVector(rightOf(res1), 0.12)); res1.reach('L', ctrl.position.clone().add(V(0, 1.13, 0)).addScaledVector(rightOf(res1), -0.15)); stand(res2, R0.x - 2.6, R0.z + 2.0, 2.2, tv, 7, { lookY: 0.2 }); };
  shot(42.04, 43.74, 'desert', 'day', (tv) => rigCast(tv, 0.2 + (tv - 42) * 0.15),
    () => ({ pos: V(DS.RIG.x + 13, 5.5, DS.RIG.z + 17), look: V(DS.RIG.x - 1, 5.5, DS.RIG.z - 1), lens: 22, focus: DS.RIG, fstop: 8 }), { zm: { preset: 'pullReveal' } });
  shot(43.74, 44.74, 'desert', 'day', (tv) => { rigCast(tv, 0.5 + (tv - 43.7) * 0.3); DU.rig.userData.rod.rotation.y = tv * 12; },
    () => { const p = res1.point('handR'); return { pos: res1.root.position.clone().addScaledVector(fwdOf(res1), -1.3).addScaledVector(rightOf(res1), 0.55).add(V(0, 1.85, 0)), look: lv(p, DS.RIG.clone().add(V(0, 2.0, 0)), 0.35), lens: 24, focus: p, fstop: 4, shake: 0.004 }; }, { zm: { preset: 'pushFace' } });
  // "Hole after hole.": the cutaway: drill lines going down
  shot(44.74, 45.84, 'section', 'section', (tv) => XU.draw({ holes: Math.round((0.5 + (tv - 44.74) * 2.2) * 10) / 10 }),
    () => ({ pos: V(90, -230, 700), look: V(90, -320, 0), lens: 24, focus: V(90, -320, 0), fstop: 16 }), { zm: { preset: 'pullReveal', dolly: -0.1 } });
  // "They keep missing.": close on the shelter: the lines pass it by
  shot(45.84, 47.36, 'section', 'section', (tv) => XU.draw({ holes: Math.min(4, Math.round((3 + (tv - 45.84) * 0.9) * 10) / 10) }),
    () => ({ pos: V(140, -520, 260), look: V(130, -590, 0), lens: 24, focus: V(130, -590, 0), fstop: 16 }), { zm: { preset: 'drift' } });
  // "Down below,": the dark shelter from above, the men look up
  shot(47.36, 48.54, 'shelter', 'dark', (tv) => { shelterCrew(tv, { lamps: true, tube: false }); [urz, oje, mC, avl].forEach((p) => p.set({ lookY: 0.55, ...TENSE })); },
    () => ({ pos: V(0.8, 2.3, 1.1), look: V(0.4, 0.95, -2.0), lens: 22, focus: V(0.4, 1, -2), fstop: 4 }), { zm: { preset: 'craneDown', crane: -0.25 } });
  // "the men can hear the drills.": an ear and a hand on the rock
  shot(48.54, 50.16, 'tunnel', 'mine', (tv) => { TU.collapse(1, 2); const w = surf(tun, V(-1.4, 1.6, 7.15), V(-1, 0.03, -0.05), 4); stand(mC, w.x + 0.48, w.z - 0.15, -Math.PI / 2, tv, 3, { ...TENSE, eyeOpen: 0.25, yaw: 0.5, roll: -0.15 }); lamp(mC); mC.set({ handL: 'flat' }); mC.reach('L', w); },
    () => { const f = face(mC); return { pos: f.clone().add(V(0.75, 0.0, 0.55)), look: f.clone().add(V(-0.15, -0.05, -0.1)), lens: 26, focus: f, fstop: 2.8 }; }, { zm: { preset: 'pushFace', dolly: 0 } });
  // "Getting closer...": men look up at the roof, dust trickling
  const lookUp = (tv, s = {}) => { TU.collapse(1, 2); [[urz, 0.2, 6.0, Math.PI + 0.2], [oje, 1.0, 7.0, Math.PI - 0.4], [avl, -0.7, 7.4, Math.PI + 0.6], [mD, 0.4, 8.4, Math.PI]].forEach(([p, x, z, ry], i) => { stand(p, x, z, ry, tv, i, { lookY: 0.6, ...TENSE, ...s }); lamp(p); }); };
  shot(50.16, 51.2, 'tunnel', 'mine', (tv) => { lookUp(tv, { brow: 0.6, mouth: 'open', mouthOpen: 0.15 }); TU.drill(0, 0, (tv - 50.2) * 1.2); },
    () => { const f = face(urz); return { pos: V(0.9, 0.85, 4.4), look: lv(f, face(oje), 0.4).add(V(0, 0.15, 0)), lens: 22, focus: f, fstop: 4 }; }, { zm: { preset: 'groundLookUp' } });
  shot(51.2, 52.7, 'tunnel', 'mine', (tv) => { lookUp(tv, { lookY: lerp(0.6, -0.3, clamp01((tv - 51.3) / 1.0)), brow: 0.3, worry: 0.6 }); },
    () => ({ pos: V(-0.8, 1.75, 1.2), look: V(0.4, 1.4, 7.0), lens: 22, focus: V(0.3, 1.4, 7), fstop: 5 }), { zm: { preset: 'pullReveal', dolly: 0 } });
  // "Day ten.": a man asleep on the bench in the dark
  shot(52.7, 54.14, 'shelter', 'dark', (tv) => { shelterCrew(tv, { lamps: false, tube: false }); [avl, mD].forEach((p) => { p.set({ eyeOpen: 0.05, lookY: -0.6, hunch: 0.25, roll: 0.15 }); knees(p); }); lamp(mC); },
    () => { const f = face(avl); return { pos: f.clone().add(V(1.6, 0.15, 0.6)), look: lv(f, face(mD), 0.4), lens: 24, focus: f, fstop: 3.5 }; }, { zm: { preset: 'drift' } });
  // "Day fifteen.": Urzua, head in his hands
  shot(54.14, 55.2, 'shelter', 'dark', (tv) => { shelterCrew(tv, { lamps: false, tube: false }); seat(urz, 0.9, SH.BACK_Z + 0.05, 0, tv, 1, { lookY: -0.6, pitch: 0.25, hunch: 0.3, ...TENSE, eyeOpen: 0.3 }, 'none'); const f = face(urz); urz.set({ handR: 'flat', handL: 'flat' }); urz.reach('R', f.clone().addScaledVector(rightOf(urz), 0.12).add(V(0, 0.02, -0.03))); urz.reach('L', f.clone().addScaledVector(rightOf(urz), -0.12).add(V(0, 0.02, -0.03))); lamp(urz); },
    () => { const f = face(urz); return { pos: front(urz, 1.1, 0.35, 0.05), look: f.clone().add(V(0, -0.12, 0)), lens: 26, focus: f, fstop: 3 }; }, { zm: { preset: 'orbitHero', orbit: 18 } });
  // "Nothing.": the quiet tunnel, one man sitting under the lamp
  shot(55.2, 56.3, 'tunnel', 'mine', (tv) => { TU.collapse(1, 2); place(mC, TN.CRATE.x, 0, TN.CRATE.z, -Math.PI / 2); mC.set({ sit: 1, armR: 0.4, elbowR: 1.0, armL: 0.4, elbowL: 1.0, blink: blinkAt(tv, 3), lookY: -0.5, hunch: 0.2, ...TENSE }); mC.sitOn(TN.CRATE.y); knees(mC); lamp(mC); },
    () => ({ pos: V(0.0, 1.45, 4.7), look: V(1.7, 0.95, 7.6), lens: 24, focus: V(1.8, 1, 7.6), fstop: 4 }), { zm: { preset: 'pullReveal', dolly: -0.1 } });

  // ===== "Then, on day seventeen...": a rumble, dust from the wall
  const DRILL_T = 58.6;
  const drillCrew = (tv, o = {}) => { TU.collapse(1, 2); stand(avl, 0.6, 6.4, Math.PI - 0.5, tv, 4, { lookY: 0.35, lookX: 0.3, ...TENSE }); lamp(avl); stand(mD, -0.5, 6.0, Math.PI - 1.0, tv, 5, { lookY: 0.3, ...TENSE }); lamp(mD); stand(urz, 0.0, 3.6, -0.3, tv, 1, { lookY: 0.25, ...TENSE }); lamp(urz); if (o.oje !== false) { stand(oje, 0.95, 4.35, 0.85, tv, 2, { lookY: 0.15, ...TENSE }); lamp(oje); } };
  shot(56.3, 58.34, 'tunnel', 'mine', (tv) => { drillCrew(tv); TU.drill(0, 0, ((tv - 56.4) % 1.2) * 1.0); },
    (tv) => ({ pos: V(-1.3, 1.4, 8.6), look: V(1.4, 1.8, 5.0), lens: 22, focus: V(1, 1.5, 5.4), fstop: 5, shake: 0.003 }), { zm: { preset: 'drift' } });
  // "a drill breaks through": the bit punches out of the rock
  shot(58.34, 59.78, 'tunnel', 'dust', (tv) => { drillCrew(tv); const k = clamp01((tv - DRILL_T) / 0.7); TU.drill(ease(k), tv, tv > DRILL_T ? tv - DRILL_T : -1); [avl, mD, urz, oje].forEach((p) => p.set({ shock: tv > DRILL_T ? 1 : 0, mouth: 'open', mouthOpen: 0.3 })); },
    (tv) => { const tip = DRILL_TIP(1); return { pos: tip.clone().add(V(0.15, 0.45, 1.3)), look: tip.clone().add(V(-0.2, 0.1, 0)), lens: 24, focus: tip, fstop: 3.5, shake: tv > DRILL_T ? 0.01 : 0.003 }; }, { zm: { preset: 'crashFace', dolly: 0 } });
  // "into their tunnel.": wide, the men rush to it
  shot(59.78, 60.92, 'tunnel', 'mine', (tv, u) => { TU.drill(1, tv * 0.2, tv - DRILL_T); [[avl, V(-0.2, 0, 6.8), V(0.9, 0, 5.9)], [mD, V(-1.0, 0, 6.6), V(0.4, 0, 6.2)], [urz, V(-0.6, 0, 3.0), V(0.8, 0, 4.3)]].forEach(([p, A, B], i) => { walkTo(p, A, B, u, 8); p.set({ ...JOY, mouthOpen: 0.3, lookY: 0.3 }); lamp(p); }); stand(oje, 1.0, 4.4, 0.9, tv, 2, { ...JOY, lookY: 0.2 }); lamp(oje); },
    () => ({ pos: V(0.1, 2.05, 9.0), look: V(1.0, 1.4, 5.0), lens: 22, focus: V(1, 1.4, 5), fstop: 5 }), { zm: { preset: 'pullReveal', dolly: 0 } });
  // "The men bang on it with hammers.": a hammer swings onto the bit
  shot(60.92, 62.72, 'tunnel', 'mine', (tv) => { TU.drill(1, 0, -1); const tip = DRILL_TIP(1); const hitP = tip.clone().addScaledVector(TN.DAX, -0.15); stand(oje, hitP.x - 0.15, hitP.z + 0.42, Math.PI, tv, 2, { ...JOY, mouth: 'open', mouthOpen: 0.25, lookY: -0.1 }); lamp(oje); const ph = (tv - 60.92) * 3.2 % 1, sw = ph < 0.25 ? 1 - ph / 0.25 : (ph - 0.25) / 0.75; const hand = hitP.clone().add(V(0, 0.04 + 0.15 * sw, 0.06 + 0.05 * sw)); oje.set({ handR: 'grip' }); oje.reach('R', hand); hammer.visible = true; hammer.position.copy(hand); hammer.lookAt(hitP); hammer.rotateX(Math.PI / 2); stand(avl, tip.x + 0.1, tip.z + 0.95, Math.PI - 0.2, tv, 4, { ...JOY, mouthOpen: 0.35 }); lamp(avl); },
    (tv) => { const tip = DRILL_TIP(1); return { pos: tip.clone().add(V(-0.35, 0.4, -1.2)), look: lv(tip, face(oje), 0.4), lens: 24, focus: tip, fstop: 3.5, shake: 0.003 }; }, { zm: { preset: 'pushFace', dolly: 0 } });
  // "And they tape a note to the drill.": the paper wrapped round the rod, both hands on it
  shot(62.72, 64.74, 'tunnel', 'mine', (tv, u) => { TU.drill(1, 0, -1); TU.note(u > 0.25); const n = noteW(); stand(oje, n.x - 0.12, n.z + 0.4, Math.PI, tv, 2, { ...CALM, brow: 0.2, lookY: 0.05 }); lamp(oje); oje.set({ handR: 'flat', handL: 'flat' }); const r = rightOf(oje); oje.reach('R', n.clone().addScaledVector(r, 0.075).add(V(0, 0.03, 0.06))); oje.reach('L', n.clone().addScaledVector(r, -0.075).add(V(0, -0.03, 0.06))); stand(urz, n.x - 1.5, n.z - 0.4, Math.PI * 0.4, tv, 1, { ...CALM, lookY: 0.1, lookX: -0.2 }); lamp(urz); },
    () => { const n = noteW(); return { pos: n.clone().add(V(-0.75, 0.3, -0.7)), look: lv(n, face(oje), 0.3), lens: 24, focus: n, fstop: 3.5 }; }, { zm: { preset: 'slideFaces', dolly: 0 } });
  // "When it comes back up,": on the surface, the rod comes up out of the hole
  shot(64.74, 66.0, 'desert', 'day', (tv, u) => { rigCast(tv, 1 - ease(u)); res1.set({ lookY: -0.2 }); },
    () => ({ pos: V(DS.RIG.x - 5, 1.3, DS.RIG.z + 7.5), look: V(DS.RIG.x, 2.8, DS.RIG.z), lens: 22, focus: DS.RIG, fstop: 6 }), { zm: { preset: 'craneUp' } });
  // "the note says:": a rescuer unfolds the note
  const noteHold = (tv, s = {}) => { rigCast(tv, 0); stand(res1, DS.RIG.x - 1.4, DS.RIG.z + 4.0, 0.3, tv, 6, { lookY: -0.45, ...CALM, ...s }); const c = rel(res1, 0.24, 0, -0.04); note.visible = true; note.position.copy(c); note.rotation.order = 'YXZ'; note.rotation.set(-0.3, res1.root.rotation.y, 0); res1.set({ handR: 'grip', handL: 'grip' }); const r = rightOf(res1); res1.reach('R', c.clone().addScaledVector(r, -0.145)); res1.reach('L', c.clone().addScaledVector(r, 0.145)); ctrl.visible = false; stand(res2, DS.RIG.x - 2.3, DS.RIG.z + 4.6, 0.9, tv, 7, { lookY: -0.4, lookX: 0.3 }); return c; };
  shot(66.0, 67.0, 'desert', 'day', (tv) => noteHold(tv),
    () => { const f = face(res1); return { pos: front(res1, 1.3, 0.5, 0.15), look: lv(f, note.position, 0.5), lens: 26, focus: note.position, fstop: 4 }; }, { zm: { preset: 'pushFace' } });
  // "We are well in the shelter.": the note, read over his shoulder
  shot(67.0, 68.42, 'desert', 'day', (tv) => noteHold(tv),
    () => { const n = note.position.clone(), f = face(res1); return { pos: n.clone().add(V(0, 0.14, 0)).addScaledVector(fwdOf(res1), 0.62).addScaledVector(rightOf(res1), 0.1), look: n, lens: 30, focus: n, fstop: 5 }; }, { zm: { preset: 'drift' } });
  // "The thirty-three.": the rescuers cheer, arms up
  shot(68.42, 69.9, 'desert', 'day', (tv) => { noteHold(tv, { ...JOY, lookY: 0.2 }); stand(res2, DS.RIG.x - 2.6, DS.RIG.z + 4.4, 0.9, tv, 7, { ...JOY }); armsUp(res2); },
    () => ({ pos: V(DS.RIG.x + 1.5, 1.8, DS.RIG.z + 9.5), look: V(DS.RIG.x - 2.0, 1.7, DS.RIG.z + 4.2), lens: 22, focus: face(res1), fstop: 5 }), { zm: { preset: 'craneUp', crane: 0.3 } });
  // "Food and water go down through the tiny hole.": a supply tube slides out of the drill hole into his hands
  shot(69.9, 72.22, 'tunnel', 'mine', (tv, u) => { TU.drill(0, 0, -1); const k = ease(clamp01((tv - 70.0) / 1.2)); const at = TN.DRILL.clone().addScaledVector(TN.DAX, 0.5 + 0.75 * k); tube.visible = true; tube.position.copy(at); tube.quaternion.setFromUnitVectors(V(0, 1, 0), TN.DAX.clone().negate()); stand(avl, at.x - 0.45, 5.45, Math.atan2(0.45, -0.45) + 0.3, tv, 4, { ...JOY, mouthOpen: 0.2, lookY: 0.3 }); lamp(avl); const r = rightOf(avl); avl.set({ handR: 'grip', handL: 'grip' }); avl.reach('R', at.clone().addScaledVector(TN.DAX, -0.25).add(V(0.0, 0.0, 0.06)), { quiet: k < 0.6 }); avl.reach('L', at.clone().addScaledVector(TN.DAX, 0.2).add(V(0.0, 0.0, 0.06)), { quiet: k < 0.6 }); stand(urz, at.x - 1.1, 6.6, Math.PI * 0.75, tv, 1, { ...CALM, lookY: 0.2 }); lamp(urz); },
    () => ({ pos: V(-0.9, 1.6, 8.0), look: V(1.3, 1.5, 5.2), lens: 24, focus: V(1.4, 1.5, 5.2), fstop: 4 }), { zm: { preset: 'followFall', crane: -0.12 } });
  // "Then a long rescue shaft.": the cutaway: the wide shaft drilled down
  shot(72.22, 74.12, 'section', 'section', (tv, u) => XU.draw({ holes: 4, hit: 1, shaft: Math.round(ease(u) * 20) / 20 }),
    () => ({ pos: V(70, -200, 600), look: V(60, -300, 0), lens: 24, focus: V(60, -300, 0), fstop: 16 }), { zm: { preset: 'craneDown', crane: -0.15 } });
  // "In October, a narrow steel": night, the headframe lit, the capsule hanging over the shaft
  shot(74.12, 75.86, 'desert', 'night', (tv) => { nightSet(true); capAt(DS.SHAFT, 1.0); DU.hf.userData.setCable(4.9); stand(res1, DS.SHAFT.x + 0.85, DS.SHAFT.z + 0.45, -2.2, tv, 6, { lookY: 0.4 }); res1.root.position.y = 0.2; res1.set({ handL: 'grip' }); { const d = res1.root.position.clone().sub(cap.position).setY(0).normalize(); res1.reach('L', cap.position.clone().addScaledVector(d, 0.42).setY(1.65)); } /* hand on the cage (was 1 m out of reach above it) */ stand(res2, DS.SHAFT.x - 1.3, DS.SHAFT.z + 1.1, 2.4, tv, 7, { lookY: 0.3 }); res2.root.position.y = 0.2; },
    () => ({ pos: V(DS.SHAFT.x + 3.2, 0.7, DS.SHAFT.z + 6.0), look: V(DS.SHAFT.x, 5.5, DS.SHAFT.z), lens: 22, focus: V(DS.SHAFT.x, 3, DS.SHAFT.z), fstop: 6 }), { zm: { preset: 'groundLookUp' } });
  // "capsule pulls them up.": underground, the capsule rises into the shaft with a man inside
  shot(75.86, 77.26, 'tunnel', 'mine', (tv, u) => { TU.collapse(1, 2); const y = lerp(0, 2.2, ease(u)); capAt(V(TN.SHAFT.x, 0, TN.SHAFT.z), y); stand(mD, TN.SHAFT.x, TN.SHAFT.z, Math.PI * 0.85, tv, 5, { ...JOY, mouthOpen: 0.2, lookY: -0.1 }); mD.root.position.y = y + 0.18; lamp(mD); stand(urz, TN.SHAFT.x + 1.3, TN.SHAFT.z - 1.2, -0.7, tv, 1, { ...CALM, lookY: 0.3 }); lamp(urz); stand(avl, TN.SHAFT.x - 1.1, TN.SHAFT.z - 1.4, 0.6, tv, 4, { ...JOY, lookY: 0.35 }); lamp(avl); },
    () => ({ pos: V(TN.SHAFT.x + 0.9, 1.3, TN.SHAFT.z - 3.8), look: V(TN.SHAFT.x, 2.0, TN.SHAFT.z), lens: 22, focus: V(TN.SHAFT.x, 1.6, TN.SHAFT.z), fstop: 4 }), { zm: { preset: 'craneUp', dolly: 0, crane: 0.25 } });
  // "One by one.": on the surface another man steps out to the families behind the fence
  shot(77.26, 78.74, 'desert', 'night', (tv) => { outOfCap(tv, mD, { ...JOY }); stand(res2, DS.SHAFT.x + 1.9, DS.SHAFT.z + 0.4, -1.6, tv, 7, { ...JOY }); res2.root.position.y = 0.2; res2.set({ handR: 'grip' }); res2.reach('R', mD.point('chest').addScaledVector(rightOf(mD), -0.2).add(V(0, 0.05, -0.05))); },
    () => ({ pos: V(DS.SHAFT.x + 5, 2.6, DS.SHAFT.z + 8.5), look: V(DS.SHAFT.x, 1.6, DS.SHAFT.z), lens: 22, focus: face(mD), fstop: 6 }), { zm: { preset: 'pullReveal' } });
  // ===== "And the twist?": down below, the capsule waits; one man left
  const lastMan = (tv, u, inCap = false) => { TU.collapse(1, 2); capAt(V(TN.SHAFT.x, 0, TN.SHAFT.z), 0); stand(urz, TN.SHAFT.x + (inCap ? 0 : 0.6), TN.SHAFT.z + (inCap ? 0 : 1.2), inCap ? Math.PI : Math.PI + 0.4, tv, 1, { ...CALM, brow: 0.15, lookY: 0.05 }); if (inCap) urz.root.position.y = 0.18; lamp(urz); };
  shot(78.74, 79.6, 'tunnel', 'mine', (tv, u) => lastMan(tv, u),
    () => ({ pos: V(TN.SHAFT.x - 1.4, 1.6, TN.SHAFT.z - 3.8), look: V(TN.SHAFT.x + 0.3, 1.4, TN.SHAFT.z + 0.6), lens: 22, focus: face(urz), fstop: 4 }), { zm: { preset: 'whipTo' } });
  // "The last man out...": Urzua in the capsule
  shot(79.6, 80.54, 'tunnel', 'mine', (tv, u) => lastMan(tv, u, true),
    () => { const f = face(urz); return { pos: front(urz, 1.4, 0.2, 0.05), look: f.clone().add(V(0, -0.1, 0)), lens: 26, focus: f, fstop: 3 }; }, { zm: { preset: 'pushFace', dolly: 0 } });
  // "was the boss who made them share.": on the surface he steps out; his men cheer him
  shot(80.54, 82.88, 'desert', 'night', (tv) => { outOfCap(tv, urz, { ...JOY, mouthOpen: 0.2, lookY: 0.1 }); stand(res1, DS.SHAFT.x + 1.85, DS.SHAFT.z + 0.9, -1.9, tv, 6, { ...JOY }); res1.root.position.y = 0.2; res1.set({ handR: 'grip' }); res1.reach('R', urz.point('chest').addScaledVector(rightOf(urz), -0.2).add(V(0, 0.1, -0.05))); [[avl, 2.6, 2.6, -2.6], [oje, 1.0, 3.2, -3.0]].forEach(([p, dx, dz, ry], i) => { stand(p, DS.SHAFT.x + dx, DS.SHAFT.z + dz, ry, tv, 4 + i, { ...JOY }); armsUp(p); }); },
    () => ({ pos: V(DS.SHAFT.x + 4.5, 1.5, DS.SHAFT.z + 7.5), look: V(DS.SHAFT.x + 0.9, 1.6, DS.SHAFT.z + 1.2), lens: 24, focus: face(urz), fstop: 5 }), { zm: { preset: 'craneUp', crane: 0.3 } });
  // ===== "Would you have lasted seventeen days?": back in the shelter, he looks at us
  shot(82.88, 84.92, 'shelter', 'shelter', (tv) => { hookCast(tv); urz.set({ lookY: 0.0, lookX: 0.0, brow: 0.25, ...CALM }); },
    () => { const f = face(urz); return { pos: front(urz, 1.2, 0.25, 0.05), look: f.clone().add(V(0, -0.08, 0)), lens: 26, focus: f, fstop: 2.8 }; }, { zm: { preset: 'pushFace', dolly: 0 } });
  // "Tell me below.": the cutaway, wide: the whole mountain and the shaft
  shot(84.92, 86.24, 'section', 'section', () => XU.draw({ holes: 4, hit: 1, shaft: 1 }),
    () => ({ pos: V(100, -260, 700), look: V(60, -320, 0), lens: 24, focus: V(60, -320, 0), fstop: 16 }), { zm: { preset: 'pullReveal', dolly: -0.1 } });
  // "Because this is the true story of...": back in the shelter onto his face (loops to the start)
  const ENDK0 = DURATION - O - 1.6;
  shot(86.24, DURATION - O + 0.01, 'shelter', 'shelter', (tv) => hookCast(tv),
    (tv) => { const h = hookCam(), w = ease(clamp01((tv - ENDK0) / 1.6)); const f = face(urz); const a = { pos: V(2.0, 1.7, 2.2), look: f.clone().add(V(0, -0.15, 0)) }; return { pos: lv(a.pos, h.pos, w), look: lv(a.look, h.look, w), lens: lerp(22, 26, w), focus: f, fstop: 3 }; }, { zm: 'still' });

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
    Object.values(PEOPLE).forEach((p) => { p.root.visible = false; p.root.position.y = 0; p.set({ ...DEF }); lamp(p, false); });
    PROPS.forEach((p) => { p.visible = false; });
    // per-frame defaults of the sets
    TU.collapse(0, 0); TU.drill(0, 0, -1); TU.note(false); tunnelLamps(true);
    SU.can.position.copy(SH.CAN); SU.tube.visible = true; SU.tubeH.visible = true;
    DU.rig.visible = true; DU.rig.userData.set(1); DU.crowd.forEach((e) => { e.visible = true; }); DU.hf.userData.setCable(1.5);
    GROUND = sh.set === 'desert' ? (x, z) => (DU.hf.visible && Math.abs(x - DS.SHAFT.x) < 2.75 && Math.abs(z - DS.SHAFT.z) < 2.75 ? 0.2 : DS.h(x, z)) : () => 0;
    applyLight(typeof sh.light === 'function' ? sh.light(tv) : sh.light);
    if (sh.set === 'desert' && sh.light === 'day') nightSet(false);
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
