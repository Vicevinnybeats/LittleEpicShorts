// Day 1 full episode (~93 s): "One man. Two atomic bombs." 3D toon characters (person.js), 3D sets (sets3d.js),
// the 1945 street (sets.js), 3D puff clouds. One shot every ~2 s, the camera never stops.
// Shot times are VOICE times (words.json); scene time = voice time + O.
import * as THREE from 'three';
import { zelvaMove } from './zcam.js';
THREE.ColorManagement.enabled = false;
import { PAL, rng } from './draw.js';
import { part, SCENE_U } from './layer.js';
import { makeStreet, makeSky, makeDust, makeBird } from './sets.js';
import { makePost } from './post.js';
import { drawClock } from './clock.js';
import { makePerson } from './person.js';
import { LIGHT_U, tmesh, G } from './toon.js';
import { cloud3d, mushroom, makeOffice, makeMap, makeDesk, makeShelter, makeTrain, makeHome, makeHanko } from './sets3d.js';

const W = 1080, H = 1920;
const O = 0.3;
export const DURATION = 93.2;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const ease = (x) => (x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x));
const expoOut = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(2, -10 * x));
const lerp = (a, b, s) => a + (b - a) * s;
const lv = (a, b, s) => a.clone().lerp(b, s);
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const bump = (t, c, w) => Math.max(0, 1 - Math.abs(t - c) / w);

// light presets: key direction (to the light), colours, fog, tint, clear colour, sky on/off
const LIGHTS = {
  day: { key: [0.55, 0.62, 0.5], keyC: [1, 0.95, 0.86], shade: [0.55, 0.68, 0.78], rim: [1, 0.82, 0.6], fog: '#f1d9ae', dens: 0.012, tint: [1, 1, 1], sky: true },
  dust: { key: [-0.4, 0.5, -0.7], keyC: [1, 0.78, 0.55], shade: [0.5, 0.42, 0.42], rim: [1, 0.6, 0.35], fog: '#c79f78', dens: 0.05, tint: [1, 0.93, 0.86], sky: true },
  memory: { key: [0.4, 0.6, 0.5], keyC: [1, 0.9, 0.8], shade: [0.6, 0.6, 0.66], rim: [1, 0.8, 0.6], fog: '#e6d3b4', dens: 0.006, tint: [0.97, 0.9, 0.84], sky: true },
  office: { key: [-0.45, 0.7, 0.55], keyC: [1, 0.94, 0.84], shade: [0.6, 0.66, 0.76], rim: [1, 0.85, 0.65], fog: '#e9dcc4', dens: 0.03, tint: [1, 1, 1], clear: '#e9dcc4' },
  after: { key: [0.1, 0.4, -0.9], keyC: [1, 0.82, 0.62], shade: [0.42, 0.42, 0.5], rim: [1, 0.7, 0.45], fog: '#b99a7c', dens: 0.12, tint: [1, 0.95, 0.9], clear: '#b99a7c' },
  map: { key: [-0.4, 0.8, 0.45], keyC: [1, 0.96, 0.88], shade: [0.62, 0.7, 0.78], rim: [1, 0.85, 0.65], fog: '#2a2226', dens: 0.004, tint: [1, 1, 1], clear: '#3a2a22' },
  desk: { key: [-0.5, 0.75, 0.4], keyC: [1, 0.95, 0.85], shade: [0.6, 0.64, 0.74], rim: [1, 0.85, 0.65], fog: '#3a2a22', dens: 0.0, tint: [1, 1, 1], clear: '#3a2a22' },
  shelter: { key: [0.75, 0.35, 0.55], keyC: [1, 0.72, 0.42], shade: [0.17, 0.19, 0.3], rim: [1, 0.6, 0.3], fog: '#10131c', dens: 0.1, tint: [1, 1, 1], clear: '#10131c' },
  train: { key: [0.85, 0.45, 0.2], keyC: [1, 0.93, 0.8], shade: [0.5, 0.6, 0.7], rim: [1, 0.85, 0.65], fog: '#d7e2d8', dens: 0.006, tint: [1, 1, 1], sky: true },
  home: { key: [0.6, 0.55, 0.55], keyC: [1, 0.9, 0.78], shade: [0.6, 0.58, 0.7], rim: [1, 0.85, 0.6], fog: '#f3dcb0', dens: 0.02, tint: [1, 1, 1], clear: '#f3dcb0' },
};

export async function init(canvasEl, words) {
  const renderer = new THREE.WebGLRenderer({ canvas: canvasEl, antialias: false, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1); renderer.setSize(W, H, false);
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, W / H, 0.02, 2600);
  await document.fonts.load('900 100px Poppins');

  const sky = makeSky(); scene.add(sky);

  // ---------- STREET (+ a mirrored copy so the street runs both ways) ----------
  const street = new THREE.Group(); scene.add(street);
  street.add(makeStreet());
  const st2 = makeStreet(); st2.rotation.y = Math.PI; st2.position.set(0, -0.012, 16); street.add(st2);
  const clockPos = V(-1.25, 2.6, 2.0);
  const rod = new THREE.Mesh(new THREE.BoxGeometry(0.035, 1.6, 0.035), new THREE.MeshBasicMaterial({ color: '#3a2a22' }));
  rod.position.set(-1.25, 3.75, 1.99); street.add(rod);
  const sclock = part(-0.36, -0.36, 0.36, 0.36, 1200, drawClock(50), { side: THREE.DoubleSide, fog: 0 });
  sclock.position.copy(clockPos); street.add(sclock);
  // 3D puff clouds all round the sky
  const clouds = [];
  const cr = rng(400);
  for (let i = 0; i < 22; i++) {
    const c = cloud3d(410 + i, { outline: 22 }); const s = 34 + cr() * 40;
    const a = (i / 22) * Math.PI * 2 + cr() * 0.2, el = 0.15 + cr() * 0.75, R = 280;
    c.position.set(Math.cos(a) * R * Math.cos(el), 60 + Math.sin(el) * 170, Math.sin(a) * R * Math.cos(el));
    c.scale.setScalar(s); c.rotation.y = cr() * 3;
    clouds.push(c); street.add(c);
  }
  for (let i = 0; i < 8; i++) { const c = cloud3d(450 + i, { outline: 26 }); c.scale.setScalar(60); c.position.set(-240 + i * 70, 38 + (i % 2) * 14, i % 2 ? -330 : 330); street.add(c); }
  // the plane and the two parachutes (3D)
  const plane = makePlane3d(); plane.scale.setScalar(26); street.add(plane);
  const chutes = [makeChute3d(), makeChute3d()]; chutes.forEach((c) => { c.scale.setScalar(9); street.add(c); });
  const birds = [0, 1, 2, 3, 4].map((i) => { const b = makeBird(500 + i); street.add(b); return b; });
  // the mushroom cloud far down the street (stylised, no faces)
  const bigM = mushroom(7, 60); bigM.scale.setScalar(190); bigM.position.set(-10, -20, -420); street.add(bigM);
  // blast dust wave (toon puffs)
  const wave = new THREE.Group(); street.add(wave);
  const wr = rng(77);
  for (let i = 0; i < 34; i++) {
    const m = tmesh(G.sphere(1, 18, 12), i % 3 ? '#cfa77f' : '#b98d66', { outline: 1.5, fog: 0.5 });
    m.userData.o = V((wr() - 0.5) * 9, wr() * 2.5, wr() * 10); m.userData.s = 0.8 + wr() * 1.6; wave.add(m);
  }
  const sdust = makeDust(80, V(0.4, 1.5, -6), V(4, 2.4, 8), 600); street.add(sdust);

  // ---------- other sets ----------
  const office = makeOffice(); scene.add(office.group);
  const odust = makeDust(60, V(0.8, 1.4, -0.5), V(5, 2.4, 4), 610); office.group.add(odust);
  const map = makeMap(); scene.add(map.group);
  const miniM = [mushroom(11, 1.2), mushroom(12, 1.2)]; miniM.forEach((m) => { m.scale.setScalar(0.9); map.group.add(m); });
  miniM[0].position.copy(map.b); miniM[1].position.copy(map.a);
  const desk = makeDesk(); scene.add(desk.group);
  const hand = makeHand(); desk.group.add(hand);
  const shelter = makeShelter(); scene.add(shelter.group);
  const train = makeTrain(); scene.add(train.group);
  const home = makeHome(); scene.add(home.group);
  const SETS = { street, office: office.group, map: map.group, desk: desk.group, shelter: shelter.group, train: train.group, home: home.group };

  // ---------- people ----------
  const tsu = makePerson('tsutomu');
  const tsuB = makePerson('tsutomu', { bandage: true, briefcase: false });
  const boss = makePerson('boss');
  const old = makePerson('old');
  const PEOPLE = { tsu, tsuB, boss, old };
  Object.values(PEOPLE).forEach((p) => { p.root.rotation.order = 'YXZ'; scene.add(p.root); });
  const DEF = { walk: 0, walkAmt: 0, yaw: 0, pitch: 0, roll: 0, lookX: 0, lookY: 0, eyeOpen: 1, blink: 0, brow: 0, worry: 0, mouth: 'line', mouthOpen: 0, sit: 0, knee: null, crossR: 0, crossL: 0, armR: 0, armL: 0, elbowR: 0, elbowL: 0, talk: 0, shock: 0, bodyYaw: 0 };
  const place = (p, x, y, z, ry = 0, rx = 0, rz = 0) => { p.root.visible = true; p.root.position.set(x, y, z); p.root.rotation.set(rx, ry, rz); };
  const off = (p, x, y, z) => V(x, y, z).applyQuaternion(p.root.quaternion);
  const blinkAt = (tv, seed) => { const ph = (tv + seed * 1.37) % 3.3; return bump(ph, 0.1, 0.08); };

  // his walk on the street: segment A toward +z (to the station), stop; B: turn round, walk back (-z), stop
  const seg = (t, tA, z0, v, tS, d) => { const tt = Math.min(t, tS) - tA; const s = Math.max(0, Math.min(t, tS + d) - tS); return z0 + v * tt + v * (s - s * s / (2 * d)); };
  const zA = (tv) => seg(Math.max(tv, 20.0), 20.0, -8.6, 1.1, 23.7, 0.5);          // stops at ~ -4.25
  const zStop = zA(30);
  const zB = (tv) => seg(Math.max(tv, 30.8), 30.8, 0, -1.1, 33.9, 0.6) + zStop;    // stops at ~ -8.0
  const zHere = zB(40);
  const CX = 0.4;
  const skyDir = V(0.12, 0.86, -0.5).normalize();

  const post = makePost(renderer, W, H);

  // ---------- captions + title cards ----------
  const chunks = []; let cur = [];
  for (const w of words) { cur.push(w); if (cur.length === 3 || /[.,!?:]$/.test(w.w)) { chunks.push(cur); cur = []; } }
  if (cur.length) chunks.push(cur);
  const capChunks = chunks.map((c, i) => ({ text: c.map((w) => w.w).join(' '), s: c[0].s + O, e: Math.min((chunks[i + 1] ? chunks[i + 1][0].s : c[c.length - 1].e + 0.6) + O, c[c.length - 1].e + O + 0.9) }));
  const CARDS = [
    [0.15, 4.2, 'AND HE LIVED?'], [8.0, 9.9, 'AUGUST 1945'], [16.62, 18.25, '3 MONTHS'], [18.3, 19.3, 'AUGUST 6'],
    [32.66, 33.72, '8:15'], [40.95, 42.7, '3 KM AWAY'], [55.84, 57.2, 'NAGASAKI'], [57.24, 58.22, 'AUGUST 9'],
    [61.14, 62.0, '1 BOMB'], [66.28, 67.42, '11:02'], [70.6, 72.7, 'AGAIN: 3 KM'], [75.6, 77.05, 'AGE 93'],
    [77.82, 79.3, 'NEVER AGAIN'], [79.32, 81.9, '2009'], [81.92, 84.9, 'THE ONLY ONE'], [84.96, 87.1, 'LUCKIEST?'], [87.16, 89.1, 'UNLUCKIEST?'],
  ].map(([s, e, text]) => ({ s: s + O, e: e + O, text }));
  const LOWER = [{ s: 10.0 + O, e: 12.25 + O, text: 'TSUTOMU YAMAGUCHI, 29', sub: 'SHIP ENGINEER, MITSUBISHI' }];
  let capKey = '';
  function drawText(t) {
    const ch = capChunks.find((c) => t >= c.s && t < c.e);
    const cd = CARDS.find((c) => t >= c.s && t < c.e);
    const lo = LOWER.find((c) => t >= c.s && t < c.e);
    const pop = ch ? Math.min(1, (t - ch.s) / 0.12) : 1;
    const cpop = cd ? Math.min(1, (t - cd.s) / 0.16) : 1;
    const lpop = lo ? Math.min(1, (t - lo.s) / 0.3) : 1;
    const key = (ch ? ch.text + pop.toFixed(2) : '') + '|' + (cd ? cd.text + cpop.toFixed(2) : '') + '|' + (lo ? lpop.toFixed(2) : '');
    if (key === capKey) return;
    capKey = key;
    const g = post.capCanvas.getContext('2d');
    g.clearRect(0, 0, W, H);
    g.lineJoin = 'round'; g.textAlign = 'center'; g.textBaseline = 'middle';
    if (ch) {
      const size = 92 * (1.15 - 0.15 * pop);
      g.font = `900 ${size}px Poppins`;
      const txt = ch.text.replace(/[.,:]$/, '');
      const y = H * 0.78;
      g.fillStyle = 'rgba(15,20,26,0.55)'; g.fillText(txt, W / 2 + 6, y + 9);
      g.lineWidth = 16; g.strokeStyle = PAL.ink; g.strokeText(txt, W / 2, y);
      g.fillStyle = PAL.butter; g.fillText(txt, W / 2, y);
    }
    if (cd) {
      g.save(); g.translate(W / 2, H * 0.17); g.rotate(-0.035); const sc = 1.25 - 0.25 * expoOut(cpop); g.scale(sc, sc);
      g.font = '900 104px Poppins'; const w = g.measureText(cd.text).width;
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
      g.font = '900 36px Poppins'; g.fillStyle = PAL.ink; const w2 = g.measureText(lo.sub).width;
      g.fillStyle = PAL.butter; g.fillRect(x - 24, y + 52, w2 + 48, 56); g.fillStyle = PAL.ink; g.fillText(lo.sub, x, y + 82);
    }
    post.capTex.needsUpdate = true;
  }

  // ---------- shots (voice times) ----------
  // cast(tv,u) poses people/props; cam(tv,u) returns {pos, look, lens, focus | focusA/focusB/focusMix, roll, shake, zoomBlur}
  const face = (p) => p.point('face'), eye = (p) => p.point('eye'), head = (p) => p.point('head');
  const S = [];
  const shot = (s, e, set, light, cast, cam, extra = {}) => S.push({ s, e, set, light, cast, cam, ...extra });

  // 1 HOOK: eye extreme close-up with white light in it, crash zoom OUT
  shot(-1, 1.28, 'street', 'day', (tv, u) => {
    place(tsu, CX, 0, zStop, 0); tsu.set({ eyeOpen: 1.15, brow: 0.6, worry: 0.5, mouth: 'o', mouthOpen: 0.3, lookX: -0.15 });
  }, (tv, u) => {
    const k = expoOut(clamp01((tv + 0.0) / 1.1));
    const e = eye(tsu);
    return { pos: e.clone().add(off(tsu, lerp(0.02, 0.35, k), lerp(0.0, 0.12, k), lerp(0.085, 1.3, k))), look: lv(e, face(tsu), k), lens: lerp(90, 34, k), focus: e, focusMix: k, focusA: e, focusB: face(tsu), zoomBlur: (1 - k) * 0.18 };
  }, { flash: 0.55 });
  // 2 "Two atomic bombs": two small mushroom clouds rise out of the map
  shot(1.28, 2.76, 'map', 'map', (tv, u) => {
    map.travel(0, 1); map.pinN.visible = map.pinH.visible = false;
    miniM[0].visible = miniM[1].visible = true;
    miniM[0].userData.grow(expoOut(clamp01((tv - 1.45) / 0.7)) * 0.95 + 0.05, tv); miniM[1].userData.grow(expoOut(clamp01((tv - 1.9) / 0.7)) * 0.95 + 0.05, tv);
    map.pulse(map.ringH, clamp01((tv - 1.45) / 0.9), 2.5); map.pulse(map.ringN, clamp01((tv - 1.9) / 0.9), 2.5); map.ring3.visible = false;
  }, (tv, u) => ({ pos: lv(V(-0.4, 4.2, 6.2), V(-1.2, 3.2, 4.4), ease(u)), look: V(-1.4, 0.9, -0.3), lens: 30, focus: V(-1.4, 0.8, -0.3), roll: lerp(0.06, -0.03, u) }));
  // 3 "Three days apart": the desk calendar flips 6 -> 9
  shot(2.76, 4.3, 'desk', 'desk', (tv, u) => {
    const f = clamp01((u - 0.12) / 0.8) * 3; const d = Math.min(8, 6 + Math.floor(f)); desk.setCal(d, f >= 3 ? 0 : ease(f - Math.floor(f)));
    if (f >= 3) desk.setCal(9, 0);
    hideDeskExtras();
  }, (tv, u) => { const c = desk.cal.position.clone().add(V(0, 0.11, 0)); return { pos: c.clone().add(V(lerp(0.14, -0.05, u), lerp(0.07, 0.03, u), lerp(0.62, 0.44, ease(u)))), look: c, lens: 50, focus: c, fstop: 5.6 }; });
  // 4 "And he's only there because he forgot": walking to camera, stops, pats his pocket
  shot(4.3, 6.4, 'street', 'day', (tv, u) => {
    const z = seg(tv, 3.6, -7.2, 1.0, 5.75, 0.45);
    place(tsu, CX, 0, z, 0);
    const stop = ease((tv - 5.7) / 0.4);
    tsu.set({ walk: z / 1.3, walkAmt: 1 - stop, brow: stop * 0.5, worry: stop * 0.7, eyeOpen: 1 + stop * 0.15, mouth: stop > 0.5 ? 'o' : 'line', mouthOpen: 0.3, armR: stop * 0.95, elbowR: stop * 1.3, crossR: stop * 0.35, pitch: -0.1 + stop * 0.25, lookY: -stop * 0.4 });
  }, (tv, u) => { const f = face(tsu); return { pos: f.clone().add(V(lerp(0.9, 0.35, ease(u)), lerp(-0.45, -0.1, u), lerp(2.6, 1.3, ease(u)))), look: f.clone().add(V(0, -0.25 + u * 0.2, 0)), lens: 32, focus: f }; });
  // 5 "a tiny stamp": macro on the hanko, rack focus from the paper edge
  shot(6.4, 8.0, 'desk', 'desk', (tv, u) => {
    hideDeskExtras(); desk.hanko.visible = true; desk.hanko.position.set(-0.03, 0, 0.12); desk.hanko.rotation.set(0, 0.4, 0); desk.setSeal(0);
  }, (tv, u) => { const h = V(-0.03, 0.035, 0.12); return { pos: h.clone().add(V(lerp(0.2, 0.07, ease(u)), lerp(0.06, 0.03, u), lerp(0.22, 0.13, ease(u)))), look: h.clone().add(V(0, lerp(-0.01, 0.005, u), 0)), lens: 60, focusMix: ease((u - 0.1) / 0.5), focusA: 0.05, focusB: h, fstop: 8 }; });
  // 6 "August 1945": establishing crane over the roofs, down the street
  shot(8.0, 10.0, 'street', 'day', (tv, u) => { place(tsu, CX, 0, -14 + u * 1.6, 0); tsu.set({ walk: (u * 1.6) / 1.3, walkAmt: 1 }); },
    (tv, u) => ({ pos: lv(V(1.5, 15, 10), V(0.6, 3.2, 1.0), ease(u)), look: lv(V(0, 0, -20), V(0.3, 1.6, -14), ease(u)), lens: 30, focus: V(0.4, 1, -13) }));
  // 7 "Tsutomu Yamaguchi, 29": portrait in the drafting office, push in
  shot(10.0, 12.28, 'office', 'office', (tv, u) => {
    place(tsu, 0.2, 0, 0.6, 0.15); tsu.set({ eyeOpen: 1.05, brow: 0.15, lookX: -0.05, mouth: 'line', blink: bump(tv, 11.2, 0.08) });
  }, (tv, u) => { const f = face(tsu); return { pos: f.clone().add(V(lerp(0.55, 0.12, ease(u)), lerp(-0.15, 0.02, u), lerp(2.3, 0.95, ease(u)))), look: f.clone().add(V(0, -0.08 + u * 0.06, 0)), lens: 40, focus: f }; });
  // 8 "He designs ships in Nagasaki": over the drafting board, ship drawing sharp, then rack to him
  const board = V(-2.2, 0, -1.4), bRot = 0.5;
  const bL = (x, y, z) => V(x, y, z).applyAxisAngle(V(0, 1, 0), bRot).add(board);
  shot(12.28, 14.72, 'office', 'office', (tv, u) => {
    const p = bL(0.05, 0, 0.72); place(tsu, p.x, 0, p.z, bRot + Math.PI);
    tsu.set({ pitch: 0.55, lookY: -0.5, armR: 0.95 + Math.sin(tv * 5) * 0.05, elbowR: 0.55, crossR: 0.1 + Math.sin(tv * 3) * 0.05, armL: 0.6, elbowL: 0.5, brow: 0.2 });
  }, (tv, u) => {
    const d = bL(lerp(-0.2, 0.1, ease(u)), 1.0, 0.05);
    return { pos: bL(lerp(0.95, 0.72, u), lerp(1.35, 1.45, u), lerp(0.15, 0.4, u)), look: lv(d, face(tsu), ease((u - 0.35) / 0.5)), lens: 32, focusMix: ease((u - 0.4) / 0.4), focusA: d, focusB: face(tsu) };
  });
  // 9 "His company sends him to Hiroshima": the map, a line from Nagasaki to Hiroshima
  shot(14.72, 16.62, 'map', 'map', (tv, u) => {
    miniM.forEach((m) => (m.visible = false)); map.pinN.visible = map.pinH.visible = true; map.ring3.visible = false;
    const k = ease(clamp01((u - 0.1) / 0.75)); map.travel(k, 1); map.pinH.scale.setScalar(1 + bump(u, 0.88, 0.1) * 0.4);
    map.pulse(map.ringN, -1); map.pulse(map.ringH, clamp01((u - 0.85) / 0.4), 2);
  }, (tv, u) => ({ pos: lv(V(-4.2, 2.6, 3.6), V(0.4, 3.4, 2.2), ease(u)), look: lv(map.a.clone(), map.b.clone(), ease(u)).add(V(0, 0.3, 0)), lens: 32, focus: lv(map.a, map.b, ease(u)), roll: lerp(-0.08, 0.04, u) }));
  // 10 "Three months of work": time-lapse at his desk, the light swings across the room
  shot(16.62, 18.3, 'office', 'office', (tv, u) => {
    place(tsu, 1.45, 0, 1.25, Math.PI); tsu.set({ pitch: 0.5, lookY: -0.6, armR: 0.8 + Math.sin(tv * 9) * 0.08, elbowR: 0.6, armL: 0.5, elbowL: 0.5 });
    LIGHT_U.uKey.value.set(lerp(-0.9, 0.9, u), 0.55, 0.4).normalize();
  }, (tv, u) => ({ pos: lv(V(0.2, 1.5, -0.7), V(0.9, 1.35, -0.55), u), look: V(1.4, 1.1, 1.0), lens: 34, focus: face(tsu) }), { keepKey: true });
  // 11 "August sixth": calendar on 6, push in
  shot(18.3, 19.32, 'desk', 'desk', (tv, u) => { desk.setCal(6, 0); hideDeskExtras(); },
    (tv, u) => { const c = desk.cal.position.clone().add(V(0, 0.1, 0)); return { pos: c.clone().add(V(lerp(-0.1, -0.03, u), 0.03, lerp(0.42, 0.24, expoOut(u)))), look: c, lens: 55, focus: c, fstop: 5.6, zoomBlur: (1 - expoOut(u * 2)) * 0.1 }; });
  // 12 "His last day": he picks up his briefcase and turns to go, smiling
  shot(19.32, 20.58, 'office', 'office', (tv, u) => {
    place(tsu, 1.3, 0, 1.45, lerp(-0.9, -0.2, ease(u))); tsu.set({ eyeOpen: 1, brow: 0.3, mouth: 'line', armL: lerp(0.5, 0.1, u), elbowL: 0.3, lookX: 0.2 });
  }, (tv, u) => { const f = face(tsu); return { pos: f.clone().add(V(lerp(-1.4, -0.9, u), lerp(-0.4, -0.25, u), lerp(1.0, 1.3, u))), look: f.clone().add(V(0, -0.3, 0)), lens: 32, focus: f }; });
  // 13 "Tomorrow, he goes home.": walking to camera in the morning sun, tracking back
  shot(20.58, 22.44, 'street', 'day', (tv, u) => {
    const z = zA(tv); place(tsu, CX, 0, z, 0); tsu.set({ walk: z / 1.3, walkAmt: 1, eyeOpen: 1, brow: 0.25, lookX: 0.1 * Math.sin(tv), blink: blinkAt(tv, 1) });
  }, (tv, u) => { const f = face(tsu); return { pos: f.clone().add(V(lerp(-0.6, 0.4, u), lerp(-0.7, -0.35, u), 1.9)), look: f.clone().add(V(0, -0.35, 0)), lens: 30, focus: f, roll: lerp(0.04, -0.03, u) }; });
  // 14 "On the way to the station, he stops.": side dolly, then push as he stops
  shot(22.44, 24.54, 'street', 'day', (tv, u) => {
    const z = zA(tv); place(tsu, CX, 0, z, 0); const st = ease((tv - 23.6) / 0.5);
    tsu.set({ walk: z / 1.3, walkAmt: 1 - st, brow: st * 0.4, lookX: st * 0.3, blink: blinkAt(tv, 2) });
  }, (tv, u) => { const f = face(tsu); const st = ease((tv - 23.6) / 0.6); return { pos: V(lerp(3.0, 2.0, st), lerp(1.25, 1.5, st), f.z + lerp(1.4, 0.8, st)), look: lv(f.clone().add(V(0, -0.6, 0)), f, st), lens: lerp(26, 38, st), focus: f }; });
  // 15 "His name stamp.": realises, crash zoom on his face
  shot(24.54, 25.94, 'street', 'day', (tv, u) => {
    place(tsu, CX, 0, zStop, 0); const k = ease(u / 0.3);
    tsu.set({ eyeOpen: 1 + k * 0.22, brow: k * 0.9, worry: k * 0.6, mouth: 'o', mouthOpen: k * 0.6, armR: k * 1.0, elbowR: k * 1.35, crossR: k * 0.4, pitch: -0.05 });
  }, (tv, u) => { const f = face(tsu), k = expoOut(u / 0.4); return { pos: f.clone().add(V(lerp(0.3, 0.1, k), lerp(-0.15, -0.05, k), lerp(1.6, 0.75, k))), look: f.clone().add(V(0, -0.04, 0)), lens: lerp(32, 48, k), focus: eye(tsu), zoomBlur: (1 - k) * 0.15 }; });
  // 16 "In Japan, that little stamp is his signature.": ink pad, then the red seal on paper
  shot(25.94, 28.62, 'desk', 'desk', (tv, u) => {
    hideDeskExtras(); desk.hanko.visible = true; hand.visible = true;
    const pad = V(-0.14, 0.015, 0.06), spot = desk.sealPos.clone();
    const up = 0.07;
    let p, h = 0;
    if (u < 0.2) { p = lv(V(-0.06, 0, 0.12), pad, ease(u / 0.2)); h = up * (1 - ease(u / 0.2)) + 0.01; }
    else if (u < 0.32) { p = pad; h = (1 - bump(u, 0.26, 0.06)) * 0.03; }
    else if (u < 0.55) { p = lv(pad, spot, ease((u - 0.32) / 0.23)); h = up * Math.sin(Math.PI * (u - 0.32) / 0.23) + 0.03 * (1 - ease((u - 0.32) / 0.23)); }
    else { p = spot; h = u < 0.7 ? (1 - bump(u, 0.62, 0.07)) * 0.03 : ease((u - 0.7) / 0.2) * 0.08 + 0.001; }
    desk.hanko.position.set(p.x, p.y * 0 + h + (p === pad ? 0.015 : 0.0015), p.z); desk.hanko.rotation.set(0, 0.3, 0);
    hand.position.copy(desk.hanko.position).add(V(0, 0.062, 0));
    desk.setSeal(u > 0.62 ? 1 : 0);
  }, (tv, u) => { const spot = desk.sealPos; const c = lv(V(-0.12, 0.02, 0.07), spot, ease((u - 0.25) / 0.4)); return { pos: c.clone().add(V(lerp(0.2, 0.1, u), lerp(0.26, 0.2, u), lerp(0.3, 0.22, u))), look: c, lens: 45, focus: c, fstop: 8 }; });
  // 17 "He left it at the office.": the empty desk, the hanko lying by the papers, slow push + rack
  shot(28.62, 30.32, 'office', 'office', (tv, u) => {}, (tv, u) => {
    const hk = V(1.88, 0.78, 0.72);
    return { pos: hk.clone().add(lv(V(0.6, 0.22, 0.65), V(0.26, 0.1, 0.3), ease(u))), look: hk, lens: 42, focusMix: ease((u - 0.05) / 0.35), focusA: 0.2, focusB: hk, fstop: 4 };
  });
  // 18 "So he walks back.": he turns round and walks away down the street
  shot(30.32, 31.58, 'street', 'day', (tv, u) => {
    const z = zB(tv); const turn = ease((tv - 30.32) / 0.5);
    place(tsu, CX, 0, z, turn * Math.PI); tsu.set({ walk: -z / 1.3, walkAmt: ease((tv - 30.6) / 0.3), brow: 0.4, worry: 0.3 });
  }, (tv, u) => { const h = head(tsu); return { pos: V(CX + lerp(0.9, 0.5, u), lerp(1.4, 1.65, u), zStop + 1.6 - u * 0.5), look: h.clone().add(V(0, -0.3, 0)), lens: 30, focus: h }; });
  // 19 "Alone.": very high, the tiny man on the empty street
  shot(31.58, 32.66, 'street', 'day', (tv, u) => {
    const z = zB(tv); place(tsu, CX, 0, z, Math.PI); tsu.set({ walk: -z / 1.3, walkAmt: 1 });
  }, (tv, u) => { const z = zB(tv); return { pos: V(CX + lerp(2, 1, u), lerp(17, 19, u), z + lerp(5, 3, u)), look: V(CX, 0, z - 1.5), lens: 30, focus: V(CX, 0, z), roll: lerp(0.12, 0.0, u) }; });
  // 20 "Eight fifteen.": the street clock, rack focus to him walking away
  shot(32.66, 33.74, 'street', 'day', (tv, u) => {
    const z = zB(tv); place(tsu, CX, 0, z, Math.PI); tsu.set({ walk: -z / 1.3, walkAmt: 1 - ease((tv - 33.5) / 0.6) });
  }, (tv, u) => {
    const f = face(tsu);
    return { pos: lv(V(-1.27, 2.66, 2.9), V(-0.75, 2.3, 3.4), ease(u)), look: lv(clockPos, f, ease((u - 0.3) / 0.6)), lens: 40, focusMix: ease((u - 0.35) / 0.5), focusA: clockPos, focusB: f };
  });
  // 21 "He hears a plane.": ground level in front of him, he stops and listens
  shot(33.74, 34.72, 'street', 'day', (tv, u) => {
    const z = zB(tv); place(tsu, CX, 0, z, Math.PI); const l = ease((tv - 33.9) / 0.4);
    tsu.set({ walk: -z / 1.3, walkAmt: 1 - ease((tv - 33.5) / 0.6), yaw: l * 0.35, lookX: l * 0.5, lookY: l * 0.4, brow: l * 0.6 });
  }, (tv, u) => { const f = face(tsu); return { pos: f.clone().add(off(tsu, lerp(0.35, 0.2, u), lerp(-1.3, -1.15, u), 1.05)), look: f.clone().add(V(0, -0.1, 0)), lens: 28, focus: f }; });
  // 22 "He looks up.": circle from behind his shoulder round to his face as he looks up
  shot(34.72, 36.06, 'street', 'day', (tv, u) => {
    place(tsu, CX, 0, zHere, Math.PI); const up = ease((tv - 34.85) / 0.5);
    tsu.set({ pitch: up, lookY: Math.max(0.4, up), yaw: 0.35 * (1 - up * 0.7), lookX: 0.5 * (1 - up), brow: 0.6 + up * 0.4, worry: up * 0.4, eyeOpen: 1 + up * 0.18, mouth: up > 0.6 ? 'o' : 'line', mouthOpen: 0.4 });
  }, (tv, u) => {
    const c = head(tsu); const a = lerp(0.1, Math.PI * 0.88, ease(u)); const rad = lerp(1.2, 0.9, u);
    return { pos: c.clone().add(off(tsu, Math.sin(a) * rad, lerp(0.15, -0.2, u), -Math.cos(a) * rad)), look: c.clone().add(V(0, lerp(0.15, 0.05, u), 0)), lens: 32, focus: eye(tsu) };
  });
  // 23 "Two tiny parachutes.": the sky; focus wrong first, then racks onto the chutes
  shot(36.06, 38.02, 'street', 'day', (tv, u) => {
    place(tsu, CX, 0, zHere, Math.PI); tsu.set({ pitch: 1, lookY: 1 });
  }, (tv, u) => {
    const base = V(CX, 1.75, zHere);
    const look = base.clone().add(skyDir.clone().multiplyScalar(150)).add(V(lerp(0, 4, u), lerp(4, 3, u), 0));
    return { pos: base.clone().add(V(0, 0.3 + u * 0.25, 0.15)), look, lens: lerp(34, 60, ease(u)), roll: lerp(-0.06, 0.05, u), focusMix: ease(u / 0.5), focusA: 3, focusB: 125, zoomBlur: 0.015 };
  });
  // 24 "Then a flash": crash zoom into his eye; the flash hits from the left
  shot(38.02, 38.9, 'street', 'day', (tv, u) => {
    place(tsu, CX, 0, zHere, Math.PI); const k = ease((tv - 38.34) / 0.3);
    tsu.set({ pitch: lerp(1, 0.3, k), lookY: 1 - k, eyeOpen: lerp(1.18, 0.5, k), brow: 0.9, worry: 0.5 + k * 0.5, mouth: 'o', mouthOpen: 0.5 });
  }, (tv, u) => { const e = eye(tsu), k = expoOut(u / 0.35); return { pos: e.clone().add(off(tsu, lerp(0.15, 0.03, k), lerp(-0.25, -0.02, k), lerp(1.5, 0.4, k))), look: e, lens: lerp(32, 85, k), focus: e, zoomBlur: (1 - k) * 0.2 }; });
  // 25 "brighter than a thousand suns": dolly zoom, face burns white on one side, shake, white-out
  shot(38.9, 40.92, 'street', 'day', (tv, u) => {
    place(tsu, CX, 0, zHere, Math.PI); tsu.set({ eyeOpen: 0.42, brow: 0.3, worry: 1, mouth: 'open', mouthOpen: 0.7, pitch: 0.15, yaw: -0.25 });
  }, (tv, u) => {
    const f = face(tsu); const lens = lerp(60, 28, ease(u * 1.3)), dist = 0.62 * lens / 60, ang = lerp(-0.35, -0.55, u);
    return { pos: f.clone().add(off(tsu, Math.sin(ang) * dist, 0.02, Math.cos(ang) * dist)), look: f, lens, focus: eye(tsu), shake: Math.max(0, 1 - u * 1.5) * 0.018, zoomBlur: 0.03 * Math.max(0, 1 - u * 3) };
  });
  // 26 "He's three kilometres away.": crane up behind him, the cloud rises far beyond the hills
  shot(40.92, 42.76, 'street', 'day', (tv, u) => {
    place(tsu, CX, 0, zHere, Math.PI); tsu.set({ pitch: 0.2, armR: 0.3, armL: 0.3, shock: 1 });
  }, (tv, u) => {
    const h = head(tsu);
    return { pos: h.clone().add(V(lerp(0.6, 1.2, u), lerp(0.4, 5.5, ease(u)), lerp(2.5, 6.5, ease(u)))), look: lv(h, V(-10, 140, -420), lerp(0.3, 0.8, ease(u))), lens: lerp(26, 30, u), focus: h, roll: lerp(0.05, -0.02, u) };
  });
  // 27 "The blast throws him to the ground.": dust wave from the cloud, he is thrown back
  shot(42.76, 45.14, 'street', 'dust', (tv, u) => {
    const k = ease((tv - 43.35) / 0.45);
    place(tsu, CX + k * 0.3, 0.12 * k + Math.sin(Math.PI * k) * 0.35, zHere + k * 1.3, Math.PI, -1.48 * k);
    tsu.set({ eyeOpen: lerp(0.6, 0.1, k), worry: 1, brow: 0.4, mouth: 'open', mouthOpen: 0.6, armR: Math.sin(Math.PI * k) * 1.4 + k * 0.2, armL: Math.sin(Math.PI * k) * 1.2 + k * 0.2, shock: 1 - k, elbowR: 0.3, elbowL: 0.3 });
  }, (tv, u) => { const h = tsu.point('chest'); return { pos: V(CX - lerp(2.5, 2.3, u), lerp(1.05, 0.9, u), h.z + 0.2), look: h, lens: 28, focus: h, shake: 0.012 + bump(tv, 43.45, 0.5) * 0.06 }; });
  // 28 "His face and left arm are burned.": sitting up in the dust, wincing, holding his left arm
  const sitGround = () => { place(tsu, CX + 0.3, -0.38, zHere + 1.0, Math.PI); };
  shot(45.14, 46.88, 'street', 'dust', (tv, u) => {
    sitGround(); tsu.set({ sit: 1, knee: 0.25, eyeOpen: 0.15 + Math.sin(tv * 3) * 0.05, worry: 1, brow: 0.2, mouth: 'open', mouthOpen: 0.4, armR: 0.95, elbowR: 1.45, crossR: 0.75, pitch: 0.15, yaw: -0.2 });
  }, (tv, u) => { const f = face(tsu); return { pos: f.clone().add(off(tsu, lerp(0.3, 0.15, u), lerp(-0.05, -0.02, u), lerp(0.85, 0.6, ease(u)))), look: f.clone().add(V(0, -0.08, 0)), lens: 38, focus: f, roll: lerp(0.06, 0.02, u) }; });
  // 29 "His ears are ringing.": push to his ear, the world pulses
  shot(46.88, 48.04, 'street', 'dust', (tv, u) => {
    sitGround(); tsu.set({ sit: 1, knee: 0.25, eyeOpen: 0.25, worry: 0.8, mouth: 'line', pitch: 0.1, yaw: 0.15 });
  }, (tv, u) => { const h = head(tsu); return { pos: h.clone().add(off(tsu, lerp(-0.75, -0.5, ease(u)), lerp(0.06, 0.03, u), lerp(0.5, 0.32, u))), look: h, lens: lerp(34, 44, u), focus: h, zoomBlur: 0.035 + 0.045 * Math.abs(Math.sin(tv * 7)), roll: Math.sin(tv * 2.3) * 0.06 }; });
  // 30 "But he's alive.": his eyes open, he looks up into the light; low angle
  shot(48.04, 49.36, 'street', 'dust', (tv, u) => {
    sitGround(); const s = ease((tv - 48.5) / 0.6);
    tsu.set({ sit: 1, knee: 0.25, eyeOpen: ease((tv - 48.15) / 0.3) * 0.85 + 0.1, worry: 0.5 - s * 0.2, brow: 0.3 + s * 0.3, pitch: 0.05 + s * 0.35, lookY: s * 0.4, armR: 0.3, armL: 0.3 });
  }, (tv, u) => { const f = face(tsu); return { pos: f.clone().add(off(tsu, lerp(0.35, 0.2, u), lerp(-0.4, -0.3, u), lerp(0.95, 0.7, ease(u)))), look: f.clone().add(V(0, 0.03, 0)), lens: 34, focus: f }; });
  // 31 "He spends the night in a shelter.": lantern light, bandaged, push in
  shot(49.36, 51.46, 'shelter', 'shelter', (tv, u) => {
    place(tsuB, -0.4, -0.18, -0.05, 0.25); tsuB.set({ sit: 1, knee: 0.35, eyeOpen: 0.55, worry: 0.6, pitch: 0.15, yaw: 0.3, lookX: 0.35, hunch: 0.25, blink: blinkAt(tv, 3) });
    shelter.lantern.rotation.z = Math.sin(tv * 1.4) * 0.06;
  }, (tv, u) => { const f = face(tsuB); return { pos: lv(V(0.3, 1.18, 1.35), V(0.55, 1.25, 2.3), ease(u)), look: f.clone().add(V(0, -0.15, 0)), lens: 35, focus: f }; });
  // 32 "Next day, covered in bandages, he takes a train.": track up the aisle to him
  const trainSeat = V(0.95, 0, 0.78);
  shot(51.46, 53.98, 'train', 'train', (tv, u) => {
    place(tsuB, trainSeat.x, 0.03, trainSeat.z, 0); tsuB.set({ sit: 1, eyeOpen: 0.7, worry: 0.4, yaw: lerp(0.3, 0.8, u), lookX: 0.5, blink: blinkAt(tv, 4) });
  }, (tv, u) => ({ pos: lv(V(-0.2, 1.45, 4.8), V(0.1, 1.35, 2.8), ease(u)), look: face(tsuB).add(V(-0.1, -0.15, 0)), lens: 32, focus: face(tsuB), shake: 0.004 }));
  // 33 "Home.": close profile by the window, fields sliding past behind
  shot(53.98, 55.02, 'train', 'train', (tv, u) => {
    place(tsuB, trainSeat.x, 0.03, trainSeat.z, 0); tsuB.set({ sit: 1, eyeOpen: 0.75, worry: 0.2, yaw: 1.0, lookX: 0.6, brow: 0.1 });
  }, (tv, u) => { const f = face(tsuB); return { pos: f.clone().add(V(lerp(-0.8, -0.65, u), 0.04, lerp(0.5, 0.38, u))), look: f.clone().add(V(0.12, -0.02, 0)), lens: 42, focus: f, shake: 0.003 }; });
  // 34 "Home... is Nagasaki.": the map, the line back to Nagasaki, the pin bounces
  shot(55.02, 57.24, 'map', 'map', (tv, u) => {
    miniM.forEach((m) => (m.visible = false)); map.pinN.visible = map.pinH.visible = true; map.ring3.visible = false;
    map.travel(ease(clamp01((tv - 55.1) / 0.75)), -1);
    map.pinN.scale.setScalar(1 + bump(tv, 55.95, 0.15) * 0.6); map.pinH.scale.setScalar(1);
    map.pulse(map.ringH, -1); map.pulse(map.ringN, clamp01((tv - 55.84) / 0.7), 2.2);
  }, (tv, u) => ({ pos: lv(V(1.6, 3.6, 2.0), V(-2.5, 1.6, 2.4), ease(u)), look: lv(map.b, map.a, ease(u / 0.5)).add(V(0, 0.4, 0)), lens: 32, focus: lv(map.b, map.a, ease(u / 0.5)), roll: lerp(0.05, -0.05, u) }));
  // 35 "August ninth.": calendar flips 8 -> 9
  shot(57.24, 58.24, 'desk', 'desk', (tv, u) => { hideDeskExtras(); desk.setCal(8, ease(clamp01((u - 0.05) / 0.45))); if (u > 0.5) desk.setCal(9, 0); },
    (tv, u) => { const c = desk.cal.position.clone().add(V(0, 0.1, 0)); return { pos: c.clone().add(V(lerp(0.1, 0.02, u), 0.04, lerp(0.5, 0.36, ease(u)))), look: c, lens: 55, focus: c, fstop: 5.6 }; });
  // 36 "He goes back to work.": walks into the Nagasaki office, bandaged
  const walkIn = (tv) => clamp01((tv - 57.9) / 2.0);
  shot(58.24, 59.66, 'office', 'office', (tv, u) => {
    office.view.visible = true;
    sitBoss(tv); const k = walkIn(tv); const p = lv(V(2.9, 0, 2.2), V(0.75, 0, -0.75), k);
    place(tsuB, p.x, 0, p.z, Math.atan2(-2.15, -2.95)); tsuB.set({ walk: k * 2.4, walkAmt: 1 - ease((k - 0.85) / 0.15), eyeOpen: 0.85, worry: 0.3 });
  }, (tv, u) => { const f = face(tsuB); return { pos: f.clone().add(V(lerp(-0.3, -0.6, u), lerp(-0.25, -0.15, u), lerp(-1.4, -1.1, u))), look: f.clone().add(V(0, -0.2, 0)), lens: 30, focus: f }; });
  // 37 "He tells his boss": over the boss's shoulder to him talking
  shot(59.66, 61.14, 'office', 'office', (tv, u) => {
    sitBoss(tv); standTalk(tv, 0.6);
  }, (tv, u) => { const f = face(tsuB); return { pos: V(lerp(1.58, 1.5, u), 1.32, lerp(-2.62, -2.52, u)), look: f.clone().add(V(0.12, -0.1, 0)), lens: 32, focus: f }; });
  // 38 "one bomb": close on him, one finger up
  shot(61.14, 62.04, 'office', 'office', (tv, u) => {
    sitBoss(tv); standTalk(tv, 1.0); tsuB.set({ armR: 1.55, elbowR: 1.2, crossR: 0.15, brow: 0.6, worry: 0.8, eyeOpen: 1.05 });
  }, (tv, u) => { const f = face(tsuB); return { pos: f.clone().add(V(lerp(0.15, 0.08, u), -0.02, lerp(-0.75, -0.55, ease(u)))), look: f.clone().add(V(-0.05, -0.05, 0)), lens: 40, focus: f }; });
  // 39 "one whole city. Gone.": the memory: the cloud over the hills, slow push, no people
  shot(62.04, 64.22, 'street', 'memory', (tv, u) => { bigM.userData.grow(1, tv); },
    (tv, u) => ({ pos: V(lerp(0.5, 0.3, u), lerp(9, 8, u), lerp(-20, -40, u)), look: V(-10, 150, -420), lens: lerp(30, 34, u), focus: 420, roll: -0.02 }));
  // 40 "His boss doesn't believe him.": the boss shakes his head, Tsutomu soft in the foreground
  shot(64.22, 66.28, 'office', 'office', (tv, u) => {
    sitBoss(tv); boss.set({ yaw: Math.sin((tv - 64.4) * 9) * 0.35 * clamp01((tv - 64.4) * 3) * (1 - ease((tv - 65.6) / 0.4)), brow: -0.4, worry: -0.4, eyeOpen: 0.78, mouth: 'line', pitch: -0.1 });
    standTalk(tv, 0);
  }, (tv, u) => { const f = face(boss); return { pos: f.clone().add(V(lerp(-0.4, -0.3, u), 0.08, lerp(1.08, 0.88, ease(u)))), look: f.clone().add(V(0.05, -0.02, 0)), lens: 42, focus: f }; });
  // 41 "Eleven oh two.": the wall clock, rack to the window
  shot(66.28, 67.44, 'office', 'office', (tv, u) => { sitBoss(tv); standTalk(tv, 0.5); },
    (tv, u) => { const c = V(-3.98, 2.45, -1.2); return { pos: lv(V(-3.25, 2.5, -1.0), V(-3.1, 2.3, -0.55), ease(u)), look: lv(c, V(-1.6, 1.9, -2.2), ease((u - 0.55) / 0.45)), lens: 40, focusMix: ease((u - 0.55) / 0.4), focusA: c, focusB: V(0.6, 1.6, -1.6) }; });
  // 42 "The window turns white.": wide from behind him, the window floods white
  shot(67.44, 69.18, 'office', 'office', (tv, u) => {
    sitBoss(tv); standTalk(tv, 0.3); const w = ease((tv - 67.95) / 0.45);
    boss.set({ yaw: -0.6 * w, eyeOpen: 1.1, brow: 0.8 * w, mouth: w > 0.3 ? 'o' : 'line', mouthOpen: 0.5 }); tsuB.set({ talk: 0, eyeOpen: 1.1, brow: 0.8 * w, shock: w });
  }, (tv, u) => ({ pos: lv(V(0.2, 1.55, 1.9), V(0.45, 1.5, 1.2), ease(u)), look: V(0.6, 1.5, -2.6), lens: 30, focus: face(tsuB), shake: ease((tv - 68.4) / 0.4) * 0.02 }), { winFlash: true });
  // 43 "The second bomb.": white, the room shakes, papers fly, the camera tumbles
  shot(69.18, 70.6, 'office', 'after', (tv, u) => { office.debris.visible = true; office.debris.children.forEach((d, i) => { d.position.y = 0.02 + Math.max(0, Math.sin(u * Math.PI + i)) * 0.8 * (1 - u); d.rotation.z = u * (i % 5); }); },
    (tv, u) => ({ pos: V(lerp(-0.6, 0.4, u), lerp(1.2, 1.6, u), lerp(1.8, 1.0, u)), look: V(0.4, 1.4, -2.8), lens: 26, focus: 3, roll: lerp(0.35, -0.1, ease(u)), shake: 0.05 * (1 - u) + 0.01 }));
  // 44 "Again, three kilometres away.": the map, a 3 km ring around Nagasaki, the second cloud
  shot(70.6, 72.78, 'map', 'map', (tv, u) => {
    map.travel(0, 1); map.pinH.visible = true; map.pinN.visible = false; miniM[0].visible = false; miniM[1].visible = true;
    miniM[1].userData.grow(0.3 + 0.7 * expoOut(clamp01(u / 0.6)), tv); map.pulse(map.ringN, -1); map.pulse(map.ringH, -1);
    map.ring3.visible = true; map.ring3.scale.setScalar(0.05 + 0.6 * ease(u / 0.5)); map.ring3.material.opacity = 0.95;
  }, (tv, u) => ({ pos: map.a.clone().add(V(lerp(1.4, 1.8, u), lerp(2.4, 2.9, ease(u)), lerp(2.8, 3.3, u))), look: map.a.clone().add(V(0, 0.7, 0)), lens: 32, focus: map.a, roll: lerp(-0.05, 0.03, u) }));
  // 45 "And again... he survives.": the room in dust, he rises from behind his desk
  shot(72.78, 75.48, 'office', 'after', (tv, u) => {
    office.debris.visible = true; office.debris.children.forEach((d) => (d.position.y = 0.02));
    const s = ease((tv - 73.6) / 0.9);
    place(tsuB, 1.4, 0, 1.4, 0.6); tsuB.set({ sit: (1 - s) * 0.85, knee: (1 - s) * 1.1, hunch: 0.4 * (1 - s), eyeOpen: 0.4 + s * 0.55, worry: 0.7, brow: 0.3, armR: (1 - s) * 0.8, armL: (1 - s) * 0.8, pitch: 0.1 - s * 0.15 });
  }, (tv, u) => { const f = face(tsuB); return { pos: V(lerp(2.9, 2.5, u), lerp(0.45, 0.7, u), lerp(2.6, 2.3, u)), look: f.clone().add(V(0, -0.1, 0)), lens: 30, focus: f }; });
  // 46 "He lives to 93,": the old man in his room, slow orbit
  const sitOld = (tv, talk) => {
    place(old, 0, 0.03, 0.05, 0); old.set({ sit: 1, hunch: 0.15, eyeOpen: 0.82, brow: 0.2, talk, mouth: 'line', armR: 0.9, elbowR: 0.6, armL: 0.9, elbowL: 0.6, blink: blinkAt(tv, 5) });
  };
  shot(75.48, 77.1, 'home', 'home', (tv, u) => sitOld(tv, 0), (tv, u) => { const f = face(old); const a = lerp(-0.6, -0.25, u); return { pos: f.clone().add(V(Math.sin(a) * 1.9, lerp(0.0, -0.1, u), Math.cos(a) * 1.9)), look: f.clone().add(V(0, -0.25, 0)), lens: 35, focus: f }; });
  // 47 "telling the world: never again.": close, earnest, talking
  shot(77.1, 79.32, 'home', 'home', (tv, u) => { sitOld(tv, tv < 78.9 ? tv : 0); old.set({ brow: 0.5, worry: 0.4, eyeOpen: 0.95 }); },
    (tv, u) => { const f = face(old); return { pos: f.clone().add(V(lerp(0.25, 0.1, u), -0.02, lerp(0.85, 0.6, ease(u)))), look: f, lens: 45, focus: f }; });
  // 48 "In 2009, Japan makes it official.": the certificate gets its red seal (bookend with the hanko)
  shot(79.32, 81.92, 'desk', 'desk', (tv, u) => {
    hideDeskExtras(); desk.hanko.visible = true; hand.visible = true;
    const spot = desk.certPos.clone(); const h = u < 0.45 ? lerp(0.12, 0.002, ease(u / 0.45)) : u < 0.6 ? 0.002 : ease((u - 0.6) / 0.25) * 0.12 + 0.002;
    desk.hanko.position.set(spot.x, h, spot.z); desk.hanko.rotation.set(0, 0.2, 0); desk.hanko.scale.setScalar(2.2);
    hand.position.copy(desk.hanko.position).add(V(0, 0.062 * 2.2, 0)); hand.scale.setScalar(2.2);
    desk.setCertSeal(u > 0.47 ? 1 : 0);
  }, (tv, u) => { const c = V(0.5, 0, 0.12); return { pos: c.clone().add(V(lerp(0.06, -0.03, u), lerp(0.78, 0.64, ease(u)), lerp(0.44, 0.36, u))), look: c, lens: 40, focus: c, fstop: 8 }; });
  // 49 "The only person ever recognised as surviving both.": old man, gentle smile, slow orbit
  shot(81.92, 84.96, 'home', 'home', (tv, u) => { sitOld(tv, 0); old.set({ eyeOpen: 0.7, brow: 0.3, lookX: -0.2 }); },
    (tv, u) => { const f = face(old); const a = lerp(0.5, 0.15, u); return { pos: f.clone().add(V(Math.sin(a) * 1.0, -0.05, Math.cos(a) * 1.0)), look: f.clone().add(V(0, -0.05, 0)), lens: 42, focus: f }; });
  // 50 "So... the luckiest man alive?": young, sunny street, smiling
  shot(84.96, 87.16, 'street', 'day', (tv, u) => { place(tsu, CX, 0, zStop, 0); tsu.set({ eyeOpen: 0.9, brow: 0.3, lookX: 0.1, blink: blinkAt(tv, 6) }); },
    (tv, u) => { const f = face(tsu); return { pos: f.clone().add(V(lerp(0.5, 0.25, u), lerp(-0.2, -0.05, u), lerp(1.6, 1.0, ease(u)))), look: f.clone().add(V(0, -0.05, 0)), lens: 38, focus: f }; });
  // 51 "Or the unluckiest?": bandaged, in the dust
  shot(87.16, 89.18, 'street', 'dust', (tv, u) => { place(tsuB, CX, 0, zHere, Math.PI); tsuB.set({ eyeOpen: 0.7, worry: 0.9, brow: 0.2, lookX: -0.2, blink: blinkAt(tv, 7) }); },
    (tv, u) => { const f = face(tsuB); return { pos: f.clone().add(off(tsuB, lerp(-0.3, -0.45, u), lerp(-0.05, -0.15, u), lerp(1.0, 1.35, ease(u)))), look: f.clone().add(V(0, -0.05, 0)), lens: 38, focus: f }; });
  // 52 "Tell me below.": the old man looks into the lens and smiles
  shot(89.18, 90.54, 'home', 'home', (tv, u) => { sitOld(tv, 0); old.set({ eyeOpen: 0.78, brow: 0.35, pitch: -0.05 + bump(u, 0.6, 0.3) * 0.12 }); },
    (tv, u) => { const f = face(old); return { pos: f.clone().add(V(0.04, -0.02, lerp(0.9, 0.62, ease(u)))), look: f, lens: 45, focus: f }; });
  // 53 "Because this is the true story of...": crash zoom INTO his eye with the white light (loops to frame 0)
  shot(90.54, 99, 'street', 'day', (tv, u) => {
    place(tsu, CX, 0, zStop, 0); tsu.set({ eyeOpen: 1.15, brow: 0.6, worry: 0.5, mouth: 'o', mouthOpen: 0.3, lookX: -0.15 });
  }, (tv, u) => {
    const k = ease(clamp01((tv - 90.7) / (DURATION - O - 90.7)));
    const kk = 1 - expoOut(1 - k);
    const e = eye(tsu);
    return { pos: e.clone().add(off(tsu, lerp(0.35, 0.02, kk), lerp(0.12, 0.0, kk), lerp(1.3, 0.085, kk))), look: lv(face(tsu), e, kk), lens: lerp(34, 90, kk), focus: e, focusMix: 1 - kk, focusA: e, focusB: face(tsu), zoomBlur: kk * 0.12 };
  }, { flashRamp: [91.2, 92.9, 0.55] });

  // ---------- Zelva camera grammar (brain/zelva-camera-v2.md, zcam.js presets), one entry per shot in order ----------
  // Built-in moves of a shot stay; a preset that would double them (crash zooms, orbits, far looks) is scaled down.
  // Far-away looks (the clouds) get no dolly/crane: those pivot around c.look and would travel hundreds of metres.
  const CAM = [
    /* 1 hook eye, crash OUT */          { zm: { preset: 'pullReveal', push: -0.06, dolly: 0, crane: 0 } },
    /* 2 two bombs, map */               { zm: { preset: 'drift' } },
    /* 3 three days apart */             { zm: { preset: 'whipTo' } },
    /* 4 he forgot */                    { zm: { preset: 'pushFace', push: 0.1, dolly: 0, whip: 'in' } },
    /* 5 a tiny stamp */                 { zm: { preset: 'drift' } },
    /* 6 August 1945 establishing */     { zm: { preset: 'drift', roll: 1.2 } },
    /* 7 Tsutomu Yamaguchi, 29 */        { zm: { preset: 'pushFace', dolly: 0.05 } },
    /* 8 designs ships */                { zm: { preset: 'drift', pan: 0.02 } },
    /* 9 map to Hiroshima */             { zm: { preset: 'pullReveal' } },
    /* 10 three months of work */        { zm: { preset: 'drift' } },
    /* 11 August sixth */                { zm: { preset: 'pushFace', push: 0.12, dolly: 0 } },
    /* 12 his last day */                { zm: { preset: 'pullReveal' } },
    /* 13 tomorrow he goes home */       { zm: { preset: 'pullReveal', dolly: -0.2, crane: 0.05 } },
    /* 14 he stops */                    { zm: { preset: 'pushFace', push: 0.12, dolly: 0 } },
    /* 15 his name stamp (shock) */      { zm: { preset: 'crashFace', push: 0.25, dolly: 0 } },
    /* 16 the seal */                    { zm: { preset: 'drift' } },
    /* 17 left it at the office */       { zm: { preset: 'drift', push: 0.06 } },
    /* 18 so he walks back */            { zm: { preset: 'pullReveal' } },
    /* 19 alone */                       { zm: { preset: 'craneUp', crane: 0.15, dolly: -0.05 } },
    /* 20 eight fifteen */               { zm: { preset: 'drift' } },
    /* 21 he hears a plane */            { zm: { preset: 'groundLookUp' } },
    /* 22 he looks up (built-in circle) */ { zm: { preset: 'orbitHero', orbit: 0, crane: 0 } },
    /* 23 two tiny parachutes */         { zm: { preset: 'drift' } },
    /* 24 then a flash (shock) */        { zm: { preset: 'crashFace', push: 0.15, dolly: 0 } },
    /* 25 brighter than 1000 suns */     { zm: { preset: 'drift', roll: 0.3 } },
    /* 26 three kilometres away */       { zm: { preset: 'craneUp', crane: 0, dolly: 0, push: -0.15 } },
    /* 27 the blast throws him */        { zm: { preset: 'rushAtLens', push: 0.15, dolly: 0 } },
    /* 28 face and arm burned */         { zm: { preset: 'pushFace', dolly: 0.06 } },
    /* 29 ears ringing */                { zm: { preset: 'drift' } },
    /* 30 but he's alive (low) */        { zm: { preset: 'groundLookUp' } },
    /* 31 night in a shelter */          { zm: { preset: 'pullReveal' } },
    /* 32 takes a train */               { zm: { preset: 'drift' } },
    /* 33 home (profile) */              { zm: { preset: 'pushFace', push: 0.1, dolly: 0, pan: 0 } },
    /* 34 home is Nagasaki, map */       { zm: { preset: 'pullReveal' } },
    /* 35 August ninth */                { zm: { preset: 'whipTo' } },
    /* 36 back to work */                { zm: { preset: 'drift', whip: 'in' } },
    /* 37 tells his boss (OTS) */        { zm: { preset: 'slideFaces', slide: 0.12, aim: 1 } },
    /* 38 one bomb */                    { zm: { preset: 'pushFace' } },
    /* 39 one whole city. Gone. */       { zm: { preset: 'pullReveal', dolly: 0, crane: 0, push: -0.2 } },
    /* 40 boss doesn't believe */        { zm: { preset: 'pushFace', dolly: 0.06 } },
    /* 41 eleven oh two */               { zm: { preset: 'drift' } },
    /* 42 window turns white */          { zm: { preset: 'rushAtLens', push: 0.35, dolly: 0.1 } },
    /* 43 the second bomb */             { zm: { preset: 'drift', roll: 0.4 } },
    /* 44 again 3 km, map */             { zm: { preset: 'pullReveal' } },
    /* 45 he survives, rises */          { zm: { preset: 'groundLookUp' } },
    /* 46 lives to 93 (built-in orbit) */ { zm: { preset: 'pullReveal', crane: 0.05 } },
    /* 47 never again */                 { zm: { preset: 'pushFace', dolly: 0.06 } },
    /* 48 Japan makes it official */     { zm: { preset: 'craneUp', crane: 0.25 } },
    /* 49 only person (built-in orbit) */ { zm: { preset: 'orbitHero', orbit: 0 } },
    /* 50 luckiest man alive? */         { zm: { preset: 'pushFace' } },
    /* 51 or the unluckiest? */          { zm: { preset: 'pullReveal' } },
    /* 52 tell me below */               { zm: { preset: 'drift' } },
    /* 53 loop: crash into the eye */    { zm: { preset: 'crashFace', push: 0.12, dolly: 0 } },
  ];
  if (CAM.length !== S.length) console.warn(`ep1 CAM has ${CAM.length} entries for ${S.length} shots`);
  S.forEach((sh, i) => Object.assign(sh, CAM[i] || {}));

  function hideDeskExtras() { desk.hanko.visible = false; hand.visible = false; desk.hanko.scale.setScalar(1); hand.scale.setScalar(1); desk.setSeal(0); desk.setCertSeal(0); }
  function sitBoss(tv) {
    place(boss, 0.9, 0.02, -2.2, 0); boss.set({ sit: 1, eyeOpen: 0.85, brow: -0.1, armR: 1.1, elbowR: 0.4, armL: 1.1, elbowL: 0.4, blink: blinkAt(tv, 8), lookX: -0.12, lookY: 0.15, pitch: -0.05 });
  }
  function standTalk(tv, talk) {
    place(tsuB, 0.7, 0, -0.75, Math.PI + 0.12); tsuB.set({ eyeOpen: 0.9, worry: 0.7, brow: 0.4, talk: talk ? tv * talk : 0, armR: talk ? 0.6 + Math.sin(tv * 3) * 0.2 : 0, elbowR: talk ? 0.9 : 0, blink: blinkAt(tv, 9) });
  }

  const CUTS = S.slice(1).map((s) => s.s + O);
  const tmp = new THREE.Vector3();
  function noise(t, f, seed) { return Math.sin(t * f * 6.283 + seed) * 0.6 + Math.sin(t * f * 2.71 * 6.283 + seed * 1.7) * 0.4; }
  let clockSec = -1, oclockSec = -1;

  function applyLight(name, sh) {
    const L = LIGHTS[name];
    if (!sh.keepKey) LIGHT_U.uKey.value.set(...L.key).normalize();
    LIGHT_U.uKeyColor.value.setRGB(...L.keyC); LIGHT_U.uShadeColor.value.setRGB(...L.shade); LIGHT_U.uRimColor.value.setRGB(...L.rim);
    SCENE_U.uFogColor.value.set(L.fog); SCENE_U.uFogDensity.value = L.dens; SCENE_U.uGlobalTint.value.setRGB(...L.tint);
    sky.visible = !!L.sky; renderer.setClearColor(new THREE.Color(L.clear || PAL.skyLow));
  }

  function renderAt(t) {
    const tv = t - O;
    const sh = S.find((s) => tv >= s.s && tv < s.e) || S[S.length - 1];
    const u = clamp01((tv - Math.max(sh.s, -O)) / (sh.e - Math.max(sh.s, -O)));
    for (const k in SETS) SETS[k].visible = k === sh.set;
    tsu.briefcase.visible = sh.set !== 'office'; Object.values(PEOPLE).forEach((p) => { p.root.visible = false; p.set({ ...DEF, hunch: p === old ? 0.15 : 0 }); });
    office.debris.visible = false; office.white.material.opacity = 0;
    miniM.forEach((m) => (m.visible = false)); bigM.userData.grow(clamp01((tv - 40.3) / 3.2) * 0.85 + 0.15 * clamp01((tv - 44) / 4), tv);
    bigM.visible = tv > 40.4; wave.visible = false;
    applyLight(sh.light, sh);
    sh.cast(tv, u);

    // street props
    if (sh.set === 'street') {
      const base = V(CX, 1.7, zHere);
      plane.position.copy(base).add(skyDir.clone().multiplyScalar(230)).add(V(-34 + (tv - 34) * 5, 26, 0));
      plane.lookAt(base); plane.rotateX(-Math.PI / 2);
      chutes.forEach((c, i) => {
        c.position.copy(base).add(skyDir.clone().multiplyScalar(118)).add(V(i ? 6 : -4, (i ? -3 : 3) - (tv - 34) * 0.6, i ? 3 : 0));
        c.rotation.set(0, tv * 0.2 + i, Math.sin(tv * 1.3 + i * 2) * 0.12);
      });
      birds.forEach((b, i) => {
        b.position.set(-14 + ((tv * 5 + i * 2.2) % 30), 10 + i * 0.7 + Math.sin(tv * 2 + i) * 0.3, zStop - 22 - i * 2);
        b.scale.set(1.4, 1.4 * (0.5 + 0.5 * Math.abs(Math.sin(tv * 9 + i))), 1); b.lookAt(camera.position);
        b.visible = tv < 38.3 || tv > 84;
      });
      clouds.forEach((c, i) => (c.position.x += 0)); // clouds are still; the camera moves
      const sec = 50 + (tv - 32.66);
      if (Math.floor(sec * 4) !== clockSec) { clockSec = Math.floor(sec * 4); sclock.userData.redraw(drawClock(sec)); }
      if (tv > 42.6 && tv < 45.2) {
        wave.visible = true; const k = clamp01((tv - 42.76) / 0.9);
        wave.children.forEach((m) => { const o = m.userData.o; m.visible = o.x > -1.2; m.position.set(CX + o.x, o.y + 0.5, zHere - 40 + k * 46 + o.z * (1 - k * 0.5)); m.scale.setScalar(m.userData.s * (0.6 + k * 0.9)); });
      }
    }
    if (sh.set === 'office') {
      const sec = Math.max(0, tv - 66.28) + 3;
      if (Math.floor(sec * 4) !== oclockSec) { oclockSec = Math.floor(sec * 4); office.clock.userData.redraw(drawClock(sec, 11, 2)); }
    }
    if (sh.set === 'train') train.outside.position.z = -((tv * 9) % 30);

    // camera
    const c = sh.cam(tv, u);
    camera.position.copy(c.pos);
    camera.lookAt(c.look);
    const shk = 0.0025 + (c.shake || 0);
    camera.rotateX(noise(t, 0.7, 1) * shk); camera.rotateY(noise(t, 0.55, 2) * shk); camera.rotateZ((c.roll || 0) + noise(t, 0.4, 3) * shk * 0.6);
    // Zelva camera grammar (zcam.js presets): dolly / orbit / crane / slide pivot around c.look
    const si = Math.max(0, S.indexOf(sh));
    const zk = zelvaMove(camera, sh, u, t, si, c.lens, c);
    const lens = c.lens * zk;
    camera.fov = (2 * Math.atan(18 / lens) * 180) / Math.PI; camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    sky.position.copy(camera.position);
    sdust.userData.update(t, camera); odust.userData.update(t, camera);

    // the flash comes from screen-left: direction to the light = camera left (+ a bit toward the camera)
    const right = V(1, 0, 0).applyQuaternion(camera.quaternion), back = V(0, 0, 1).applyQuaternion(camera.quaternion);
    LIGHT_U.uFlashDir.value.copy(right.multiplyScalar(-1).add(back.multiplyScalar(0.35))).normalize();
    let flash = 0, white = 0;
    if (sh.flash) flash = sh.flash;
    if (sh.flashRamp) { const [a, b, m] = sh.flashRamp; flash = m * ease((tv - a) / (b - a)); }
    if (tv > 38.3 && tv < 40.95) flash = ease((tv - 38.32) / 0.15) * (1 - 0.3 * ease((tv - 38.7) / 0.6));
    white = ease((tv - 39.95) / 0.35) * (1 - ease((tv - 40.95) / 0.5));
    if (sh.winFlash) {
      const w = ease((tv - 67.95) / 0.45); office.white.material.opacity = w;
      LIGHT_U.uFlashDir.value.set(0, 0.25, -1).normalize(); flash = w * 0.85;
    }
    white = Math.max(white, ease((tv - 68.55) / 0.35) * (1 - ease((tv - 69.25) / 0.55)));

    // focus
    const dist = (f) => (typeof f === 'number' ? f : tmp.copy(f).sub(camera.position).length());
    let fd;
    if (c.focusMix !== undefined) fd = 1 / ((1 - c.focusMix) / dist(c.focusA) + c.focusMix / dist(c.focusB));
    else fd = dist(c.focus);
    const du = post.dof.uniforms;
    du.uFocus.value = fd; du.uF.value = lens / 1000; du.uA.value = lens / 1000 / (c.fstop || 2.8); du.uSeed.value = (t * 37.1) % 100;

    // whip blur around every cut
    const dir = new THREE.Vector2();
    CUTS.forEach((ct, i) => { const k = Math.exp(-(((t - ct) / 0.05) ** 2)); dir.x += k * (i % 2 ? 0.05 : -0.05); });
    const f = post.fin.uniforms;
    f.uZoom.value = c.zoomBlur || 0; f.uDir.value.copy(dir);
    f.uFlashWhite.value = white; f.uFade.value = 0; f.uFlash.value = flash; f.uSeed.value = (t * 91.7) % 100;
    SCENE_U.uFlash.value = flash;
    drawText(t);
    post.render(scene, camera);
  }
  return { renderAt, DURATION, W, H, shots: S.map((s) => [s.s + O, s.e + O]), dbg: { office, tsu, camera, scene } };
}

// ---------- small 3D props ----------
function makePlane3d() {
  const g = new THREE.Group();
  const add = (m, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => { m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.scale.set(sx, sy, sz); g.add(m); };
  const col = '#b8c4c8';
  add(tmesh(G.capsule(0.06, 0.9), col, { outline: 10, fog: 0.15 }), 0, 0, 0);
  add(tmesh(G.box(1.25, 0.02, 0.12), col, { outline: 10, fog: 0.15 }), 0, 0.05, 0);
  add(tmesh(G.box(0.36, 0.015, 0.07), col, { outline: 10, fog: 0.15 }), 0, -0.44, 0);
  add(tmesh(G.box(0.015, 0.06, 0.12), col, { outline: 10, fog: 0.15 }), 0, -0.45, 0.05);
  for (const x of [-0.38, -0.2, 0.2, 0.38]) add(tmesh(G.cyl(0.025, 0.025, 0.12, 12), '#8fa0a6', { outline: 10, fog: 0.15 }), x, 0.09, 0);
  return g;
}
function makeChute3d() {
  const g = new THREE.Group();
  const canopy = new THREE.SphereGeometry(0.5, 24, 10, 0, Math.PI * 2, 0, Math.PI * 0.45);
  const m = tmesh(canopy, '#f3e8d4', { outline: 5, fog: 0.1, side: THREE.DoubleSide }); m.scale.set(1, 0.75, 1); g.add(m);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2, top = V(Math.cos(a) * 0.4, 0.18, Math.sin(a) * 0.4), bot = V(0, -0.75, 0);
    const len = top.distanceTo(bot);
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, len, 4), new THREE.MeshBasicMaterial({ color: '#2a2226' }));
    cord.position.copy(top).add(bot).multiplyScalar(0.5); cord.lookAt(bot); cord.rotateX(Math.PI / 2); g.add(cord);
  }
  const box = tmesh(G.box(0.12, 0.2, 0.12), '#8fa0a6', { outline: 5, fog: 0.1 }); box.position.y = -0.85; g.add(box);
  return g;
}
function makeHand() {
  // a hand holding the hanko from above, shirt cuff going up and back
  const g = new THREE.Group();
  const add = (m, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => { m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.scale.set(sx, sy, sz); g.add(m); return m; };
  add(tmesh(G.sphere(0.03, 20, 14), '#f2a98a', { outline: 0.25 }), 0, 0.0, 0, 0, 0, 0, 1, 0.8, 1.1);
  for (let i = 0; i < 3; i++) add(tmesh(G.capsule(0.007, 0.018), '#f2a98a', { outline: 0.2 }), -0.02 + i * 0.016, -0.02, 0.018, 0.4, 0, 0);
  add(tmesh(G.capsule(0.008, 0.02), '#f2a98a', { outline: 0.2 }), 0.022, -0.018, -0.006, 0, 0, -0.6);
  add(tmesh(G.cyl(0.03, 0.034, 0.2, 16), '#eee5d3', { outline: 0.3 }), 0.0, 0.08, -0.07, -0.9, 0, 0);
  add(tmesh(G.cyl(0.032, 0.032, 0.02, 16), '#f6efe2', { outline: 0.3 }), 0.0, 0.025, -0.02, -0.9, 0, 0);
  return g;
}
void makeHanko;
