// Day 5 RE-HOOK REMAKE (ep5r, 17 Dec): ep5.js + edit list (cut the name/place setup line, 2 true re-hooks with their own
// shots) + look v2. Old shot times stay; renderAt maps the new timeline onto them (ep5r_edl.js).
// Day 5 (~95 s): "He was trapped at the bottom of the sea." Harrison Okene, tugboat cook, about 60 hours in an air
// pocket of the capsized tug 30 m down off Nigeria (May 2013), found alive by divers, later a diver himself.
// No victims shown: only Harrison, the divers and the dive crew. 3D toon rigs (person.js), sets (sets_ep5.js).
// Camera: Zelva layer (zcam.js) on every shot. Shot times are VOICE times; scene time = voice + O.
import * as THREE from 'three';
THREE.ColorManagement.enabled = false;
import { PAL } from './draw.js';
import { SCENE_U } from './layer.js';
import { makePost } from './post.js';
import { makePerson } from './person.js';
import { LIGHT_U, tmesh, G } from './toon.js';
import { makeSky2 } from './sets_ep2.js';
import { zelvaMove } from './zcam.js';
import { floatBoat, seaY } from './sets_ep3.js';
import { makeRain, makeStormClouds } from './sets_ep4.js';
import { makeSeaSet, makeBathroom, makePocket, POCKET_WATER, makeSeabed, Hb, makeDiveDeck, makeChamberIn, makeHand } from './sets_ep5.js';

const W = 1080, H = 1920;
const O = 0.3;
import { EDL, n2o, o2n, NEW_DUR } from './ep5r_edl.js';
const DURATION = 95.7; // old timeline
export { NEW_DUR as DURATION };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const ease = (x) => (x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x));
const expoOut = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(2, -10 * x));
const lerp = (a, b, s) => a + (b - a) * s;
const lv = (a, b, s) => a.clone().lerp(b, s);
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const bump = (t, c, w) => Math.max(0, 1 - Math.abs(t - c) / w);

// light presets (key dir, colours, fog, sky [low, mid, top], sun, ocean look; storm = clouds + rain)
const NIGHT_SKY = ['#3a4454', '#232c3a', '#121822'];
const DEEP = { key: [0.2, 1, 0.3], keyC: [0.62, 0.84, 0.88], shade: [0.22, 0.38, 0.46], rim: [0.6, 0.9, 1], fog: '#0f4656', dens: 0.03, tint: [1, 1, 1], clear: '#0f4656' };
const LIGHTS = {
  dusk: { key: [-0.6, 0.35, -0.5], keyC: [1, 0.8, 0.62], shade: [0.46, 0.44, 0.62], rim: [1, 0.72, 0.5], fog: '#d6a890', dens: 0.0009, tint: [1, 1, 1], sky: ['#f2b48a', '#c89aa6', '#5a6a96'], sun: [-0.6, 0.08, -0.75], ocean: 'dawn' },
  night: { key: [0.3, 0.7, 0.4], keyC: [0.66, 0.74, 0.9], shade: [0.3, 0.36, 0.5], rim: [0.6, 0.75, 1], fog: '#2a3442', dens: 0.0022, tint: [1, 1, 1], sky: NIGHT_SKY, sun: [0, -1, 0], ocean: 'night', storm: 1, rain: 1 },
  bath: { key: [0.2, 1, 0.3], keyC: [1, 0.94, 0.82], shade: [0.6, 0.6, 0.66], rim: [0.8, 0.9, 1], fog: '#2a2e34', dens: 0.02, tint: [1, 1, 1], clear: '#20242a' },
  bathDark: { key: [-0.4, -0.6, 0.5], keyC: [0.4, 0.55, 0.62], shade: [0.12, 0.18, 0.24], rim: [0.4, 0.7, 0.8], fog: '#081418', dens: 0.09, tint: [1, 1, 1], clear: '#061014' },
  pocket: { key: [0.4, 0.5, 0.7], keyC: [0.5, 0.66, 0.74], shade: [0.13, 0.2, 0.26], rim: [0.45, 0.75, 0.85], fog: '#07131a', dens: 0.07, tint: [1, 1, 1], clear: '#050c10' },
  pocketDark: { key: [0.4, 0.5, 0.7], keyC: [0.36, 0.48, 0.56], shade: [0.08, 0.12, 0.16], rim: [0.35, 0.6, 0.7], fog: '#040a0e', dens: 0.1, tint: [1, 1, 1], clear: '#03080b' },
  pocketLight: { key: [-0.3, -0.1, 0.9], keyC: [1, 0.95, 0.8], shade: [0.2, 0.3, 0.36], rim: [0.6, 0.85, 0.95], fog: '#0a1a20', dens: 0.06, tint: [1, 1, 1], clear: '#061014' },
  torch: { key: [0.5, 0.3, 0.8], keyC: [1, 0.94, 0.8], shade: [0.2, 0.28, 0.34], rim: [0.7, 0.9, 1], fog: '#0a1a20', dens: 0.05, tint: [1, 1, 1], clear: '#061014' },
  deep: DEEP,
  deepTop: { ...DEEP, keyC: [0.75, 0.92, 0.95], shade: [0.3, 0.48, 0.56], fog: '#16607a', dens: 0.022, clear: '#16607a' },
  deepNight: { ...DEEP, keyC: [0.4, 0.58, 0.66], shade: [0.12, 0.22, 0.3], fog: '#082a36', dens: 0.036, clear: '#082a36' },
  inside: { ...DEEP, keyC: [0.8, 0.88, 0.84], shade: [0.12, 0.24, 0.3], fog: '#0c3a46', dens: 0.22, clear: '#0c3a46' },
  shallow: { key: [0.3, 1, 0.2], keyC: [1, 1, 0.92], shade: [0.42, 0.62, 0.7], rim: [0.8, 1, 1], fog: '#2a8aa6', dens: 0.014, tint: [1, 1, 1], clear: '#2a8aa6' },
  day: { key: [0.5, 0.75, 0.4], keyC: [1, 0.97, 0.9], shade: [0.58, 0.66, 0.8], rim: [1, 0.92, 0.8], fog: '#cfe2ee', dens: 0.0009, tint: [1, 1, 1], sky: ['#e6f0f4', '#9cc8e4', '#3f7fb4'], sun: [0.5, 0.5, -0.7], ocean: 'day' },
  golden: { key: [-0.6, 0.35, 0.55], keyC: [1, 0.84, 0.62], shade: [0.5, 0.48, 0.66], rim: [1, 0.75, 0.5], fog: '#e8c2a0', dens: 0.0011, tint: [1, 1, 1], sky: ['#f6c49a', '#e0a8a0', '#6a7aa6'], sun: [-0.6, 0.12, 0.6], ocean: 'dawn' },
  chamber: { key: [0.6, 0.5, 0.3], keyC: [1, 0.9, 0.76], shade: [0.5, 0.48, 0.52], rim: [1, 0.86, 0.7], fog: '#2a2420', dens: 0.04, tint: [1, 1, 1], clear: '#2a2420' },
};

export async function init(canvasEl, words) {
  const renderer = new THREE.WebGLRenderer({ canvas: canvasEl, antialias: false, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1); renderer.setSize(W, H, false);
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, W / H, 0.02, 6000);
  await document.fonts.load('900 100px Poppins');
  const sky = makeSky2(); sky.scale.setScalar(2.6); scene.add(sky);

  // ---------- sets ----------
  const sea = makeSeaSet(), bath = makeBathroom(), pocket = makePocket(), bed = makeSeabed(), deck = makeDiveDeck(), chin = makeChamberIn();
  const SETS = { sea: sea.group, bath: bath.group, pocket: pocket.group, bed: bed.group, deck: deck.group, chin: chin.group };
  Object.values(SETS).forEach((g) => scene.add(g));
  const storm = makeStormClouds(61, 26, 520, 120); scene.add(storm);
  const rain = makeRain(); scene.add(rain);
  // flooded-room water (world space, used with the upside-down bathroom)
  const bwater = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.6), new THREE.MeshBasicMaterial({ color: '#0f3a44', transparent: true, opacity: 0.86, side: THREE.DoubleSide, fog: false }));
  bwater.rotation.x = -Math.PI / 2; scene.add(bwater);
  // diver torch beams (additive cones) + a sand cloud for the landing + hands for the rescue close-up
  const beams = [0, 1].map(() => { const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 1.5, 7, 20, 1, true).translate(0, -3.5, 0).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#fff2c8', transparent: true, opacity: 0.14, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })); g.add(m); const core = new THREE.Mesh(G.sphere(0.06, 10, 8), new THREE.MeshBasicMaterial({ color: '#fffbe8', fog: false })); g.add(core); scene.add(g); return g; });
  const sand = new THREE.Group(); scene.add(sand);
  for (let i = 0; i < 26; i++) { const m = new THREE.Mesh(G.sphere(1, 10, 8), new THREE.MeshBasicMaterial({ color: '#b8a87a', transparent: true, opacity: 0.5, depthWrite: false })); m.userData.a = (i / 26) * Math.PI * 2; m.userData.r = 0.6 + (i % 4) * 0.25; sand.add(m); }
  const dHand = makeHand('#22262c', { glove: true, scale: 3 }), hHand = makeHand('#8a5538', { scale: 3 });
  scene.add(dHand); scene.add(hHand);
  const HANDS = V(-40, Hb(-40, 40) + 8, 40);
  // "about four feet": a yellow measuring marker from the water to the old floor overhead
  const meter = new THREE.Group(); scene.add(meter);
  { const mat = new THREE.MeshBasicMaterial({ color: '#f5cf5a', fog: false }); const L = 2.4 - POCKET_WATER;
    const bar = new THREE.Mesh(G.cyl(0.012, 0.012, L - 0.12, 8), mat); bar.position.y = L / 2; meter.add(bar);
    const c1m = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.08, 10), mat); c1m.position.y = L - 0.04; meter.add(c1m);
    const c2m = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.08, 10), mat); c2m.position.y = 0.04; c2m.rotation.x = Math.PI; meter.add(c2m);
    for (const y of [0, L]) { const t = new THREE.Mesh(G.box(0.2, 0.012, 0.012), mat); t.position.y = y; meter.add(t); }
    meter.position.set(0.95, POCKET_WATER, 0.0); }
  // a light under the water (the divers' torches arriving)
  const uglow = new THREE.Mesh(G.sphere(1, 16, 12), new THREE.MeshBasicMaterial({ color: '#ffe8b0', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); scene.add(uglow);

  // ---------- people ----------
  const hS = makePerson('harrison'), hW = makePerson('harrisonWet'), hD = makePerson('harrisonDiver'), dv1 = makePerson('diver'), dv2 = makePerson('diver', { skin: '#c8906e', skinD: '#b07a5a' });
  const c1 = makePerson('crew'), c2 = makePerson('crew', { skin: '#5a3a26', skinD: '#4a2e1e', shirt: '#e8c23a', jacket: '#e8c23a', trousers: '#2f3a4a' });
  const hB = makePerson('harrison'); bath.room.add(hB.root); // the cook in the bathroom moves with the room when it rolls
  const PEOPLE = { hS, hW, hD, dv1, dv2, c1, c2, hB };
  Object.values(PEOPLE).forEach((p) => { p.root.rotation.order = 'YXZ'; if (p !== hB) scene.add(p.root); });
  const HELM = { hS: 0, hW: 0, hD: 0, dv1: 1, dv2: 1, c1: 0, c2: 0, hB: 0 };
  const DEF = { walk: 0, walkAmt: 0, yaw: 0, pitch: 0, roll: 0, lookX: 0, lookY: 0, eyeOpen: 1, blink: 0, brow: 0, worry: 0, mouth: 'line', mouthOpen: 0, sit: 0, knee: null, crossR: 0, crossL: 0, armR: 0, armL: 0, elbowR: 0, elbowL: 0, talk: 0, shock: 0, bodyYaw: 0, hunch: 0, noBrows: 0, hatOff: 0 };
  const place = (p, x, y, z, ry = 0, rx = 0, rz = 0) => { p.root.visible = true; p.root.position.set(x, y, z); p.root.rotation.set(rx, ry, rz); };
  const blinkAt = (tv, seed) => { const ph = (tv + seed * 1.37) % 3.3; return bump(ph, 0.1, 0.08); };
  const front = (p, d, side = 0, up = 0) => { const a = p.root.rotation.y; return p.point('face').add(V(Math.sin(a) * d + Math.cos(a) * side, up, Math.cos(a) * d - Math.sin(a) * side)); };
  const face = (p) => p.point('face'), head = (p) => p.point('head'), chest = (p) => p.point('chest');
  const swim = (p, x, y, z, ry, tv, down = 0) => { place(p, x, y, z, ry, Math.PI / 2 + down); p.set({ walk: tv * 1.6, walkAmt: 0.5, armR: 0.5, armL: 0.5, elbowR: 0.4, elbowL: 0.4, pitch: -0.9, lookY: 0.4 }); };
  const beamAt = (i, from, dir, k = 1) => { const b = beams[i]; b.visible = k > 0.01; b.position.copy(from); b.lookAt(from.clone().add(dir)); b.children[0].material.opacity = 0.14 * k; };
  const lampOf = (p) => p.root.visible ? p.head.localToWorld(V(0.15, 0.2, 0.12)) : V(0, 0, 0);
  // the pocket hero: standing on debris so the water line sits just under his chin
  const PH = V(0.2, -0.22, 0.3);
  const inPocket = (tv, ry = 0.35, s = {}) => { place(hW, PH.x, PH.y + Math.sin(tv * 1.1) * 0.012, PH.z, ry); hW.set({ blink: blinkAt(tv, 2), ...s }); };
  // hands that must touch things: fwd/right unit vectors of a person, and a shoulder-ish point for a hand to rest on
  const fwdOf = (p) => { const a = p.root.rotation.y; return V(Math.sin(a), 0, Math.cos(a)); };
  const rightOf = (p) => { const a = p.root.rotation.y; return V(-Math.cos(a), 0, Math.sin(a)); };
  const shoulderOf = (p, side) => chest(p).add(V(0, 0.12, 0)).addScaledVector(rightOf(p), side === 'R' ? 0.19 : -0.19).addScaledVector(fwdOf(p), -0.02);
  const nearShoulder = (p, from) => { const a = shoulderOf(p, 'R'), b = shoulderOf(p, 'L'); return a.distanceTo(from) < b.distanceTo(from) ? a : b; };
  // a hand resting ON a body point: back it off the surface toward the toucher by the hand's thickness
  const onSurf = (pt, from, d = 0.06) => pt.clone().add(from.clone().sub(pt).setY(0).normalize().multiplyScalar(d));
  // tug on the sea + a person on its aft deck (tug-local coordinates)
  const tugAt = (tv, amp, roll = 0, sink = 0) => { floatBoat(sea.tug, 0, 0, 0, tv, amp); sea.tug.rotation.z += roll; sea.tug.position.y -= sink; sea.tug.updateMatrixWorld(true); };
  const onTug = (p, lx, lz, ry) => { const w = sea.tug.localToWorld(V(lx, 1.62, lz)); place(p, w.x, w.y, w.z, ry); };
  // bathroom: upright (roll 0) or upside down; camera/targets given in room-local coordinates
  const bathRoll = (r) => { bath.group.position.set(0, 1.15, 0); bath.group.rotation.set(0, 0, r); bath.group.updateMatrixWorld(true); };
  const R2W = (x, y, z) => bath.room.localToWorld(V(x, y, z));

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
    [2.4, 3.8, 'ALMOST 3 DAYS'], [4.4, 6.0, 'CAME BACK ALIVE'], [12.44, 13.9, 'MAY 2013'], [14.1, 16.0, 'ROUGH SEAS'],
    [20.2, 21.8, '30 METERS DOWN'], [26.0, 28.9, 'TOTAL DARKNESS'], [33.74, 35.3, 'AN AIR POCKET'], [35.52, 37.2, 'ABOUT 4 FEET'], [43.7, 45.4, 'HOUR AFTER HOUR'],
    [49.8, 51.1, 'DAY 1'], [51.26, 53.0, 'DAY 2'], [56.48, 57.7, 'DIVERS'], [68.24, 69.8, "HE'S ALIVE!"], [70.24, 72.6, '60 HOURS'], [72.78, 74.6, 'THE ONLY SURVIVOR'],
    [78.74, 81.6, '2.5 DAYS IN A CHAMBER'], [83.0, 84.3, 'THE TWIST'], [84.4, 85.9, '2 YEARS LATER'], [86.9, 88.1, 'A DIVER HIMSELF'], [90.04, 91.6, 'WOULD YOU?'],
  ].map(([s, e, text]) => ({ s: o2n(s + O, 'start'), e: o2n(e + O, 'end'), text })).filter((c) => c.e - c.s > 0.3);
  const LOWER = [{ s: 16.65 + O, e: 18.0 + O, text: 'HARRISON OKENE', sub: "SHIP'S COOK, TUGBOAT OFF NIGERIA" }].map((l) => ({ ...l, s: o2n(l.s, 'start'), e: o2n(l.e, 'end') }));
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
  const SIDE2 = 1;
  let glowAt = 0; let wLight = 0; // light in the pocket water (the divers' torch arriving)

  // ===== HOOK "He was trapped at the bottom of the sea.": his face just above the black water, looking up
  const hook = (tv) => inPocket(tv, 0.35, { lookY: 0.55, pitch: 0.25, worry: 0.75, brow: 0.1, mouth: 'o', mouthOpen: 0.25, eyeOpen: 1.15 });
  const hookCam = (k) => { const f = face(hW); return { pos: lv(front(hW, 1.15, -0.3, 0.02), front(hW, 0.8, -0.22, 0.02), k), look: f.clone().add(V(0, 0.08, 0)), lens: 30, focus: f, fstop: 2.4 }; };
  shot(-1, 1.95, 'pocket', 'pocket', (tv) => hook(tv), (tv, u) => hookCam(ease(u)), { zm: { preset: 'pushFace' } });
  // "For almost three days.": the upside-down tug on the sea floor, fish passing
  shot(1.95, 3.7, 'bed', 'deep', (tv) => {}, (tv, u) => ({ pos: lv(V(-27, 4, 25), V(-23, 5.5, 21), ease(u)), look: V(0, 6.5, 0), lens: 22, focus: V(0, 6, 0), fstop: 5.6 }), { zm: { preset: 'pullReveal' } });
  // "And he came back up alive.": out of the decompression chamber into the sun on the dive ship
  shot(3.7, 6.5, 'deck', 'day', (tv, u) => {
    const k = ease(u * 1.6); place(hW, lerp(1.4, 2.4, k), 0, lerp(-3, -2.4, k), Math.PI / 2 + 0.5); hW.set({ walk: tv * 2.2, walkAmt: 0.5 * (1 - k), mouth: 'open', mouthOpen: 0.25, brow: 0.5, eyeOpen: 0.9, lookY: 0.2, blink: blinkAt(tv, 3) });
    place(c1, 3.4, 0, -0.9, -2.2); c1.set({ armR: 2.6, elbowR: 0.6, mouth: 'open', mouthOpen: 0.3, brow: 0.4 }); place(c2, 0.4, 0, -0.9, 2.4); c2.set({ armL: 1.2, elbowL: 1.4, crossL: 0.3, mouth: 'open', mouthOpen: 0.2 });
  }, (tv, u) => { const f = face(hW); return { pos: lv(V(5.6, 1.45, -4.9), V(4.9, 1.5, -4.4), ease(u)), look: f.clone().add(V(0, -0.3, 0)), lens: 36, focus: f, fstop: 2.8 }; }, { zm: { preset: 'groundLookUp' } });

  // ===== "Harrison Okene.": evening before, the cook on the aft deck of the tug
  shot(6.5, 8.4, 'sea', 'dusk', (tv, u) => { tugAt(tv, 0.5); onTug(hS, 1.2, 9, Math.PI + 0.5); hS.set({ mouth: 'open', mouthOpen: 0.15, brow: 0.3, lookY: 0.05, blink: blinkAt(tv, 4), armR: 0.3, elbowR: 1.4, crossR: 0.4 }); },
    (tv, u) => { const f = face(hS); return { pos: front(hS, lerp(2.6, 2.1, ease(u)), 0.6, -0.25), look: f.clone().add(V(0, -0.3, 0)), lens: 28, focus: f, fstop: 2.6 }; }, { zm: { preset: 'drift' } });
  // "A cook on a tugboat,": drone over the tug
  shot(8.4, 10.0, 'sea', 'dusk', (tv, u) => { tugAt(tv, 0.5); onTug(hS, 1.2, 9, Math.PI + 0.5); },
    (tv, u) => ({ pos: lv(V(-44, 32, 46), V(-36, 27, 38), ease(u)), look: V(0, 1, 2), lens: 30, focus: V(0, 2, 0), fstop: 8 }), { zm: { preset: 'pullReveal' } });
  // "off the coast of Nigeria.": low wide, the tug, a tanker and a platform flare on the horizon
  shot(10.0, 12.2, 'sea', 'dusk', (tv, u) => { tugAt(tv, 0.5); onTug(hS, 1.2, 9, Math.PI + 0.5); },
    (tv, u) => ({ pos: lv(V(10, 3.5, 42), V(8, 4, 38), ease(u)), look: V(14, 8, -300), lens: 24, focus: V(0, 3, 0), fstop: 5.6 }), { zm: { preset: 'drift' } });
  // ===== "May 2013. Before sunrise, in rough seas.": storm night, the tug pitching
  shot(12.2, 14.05, 'sea', 'night', (tv, u) => { tugAt(tv, 2.2); },
    (tv, u) => ({ pos: lv(V(-60, 18, 40), V(-50, 15, 32), ease(u)), look: V(0, 2, 0), lens: 26, focus: V(0, 2, 0), fstop: 5.6, shake: 0.004 }), { zm: { preset: 'drift', hand: 1.4 } });
  shot(14.05, 16.6, 'sea', 'night', (tv, u) => { tugAt(tv, 2.6); },
    (tv, u) => ({ pos: V(-16 + u * 3, 1.0 + seaY(-16, 18, tv, 2.6) * 0.6, 18), look: V(0, 3, -2), lens: 22, focus: V(0, 3, 0), fstop: 4, shake: 0.01 }), { zm: { preset: 'whipTo', hand: 1.5 } });
  // ===== "He's in the bathroom...": at the sink, the lamp swaying with the swell
  shot(16.6, 18.05, 'bath', 'bath', (tv, u) => { bathRoll(Math.sin(tv * 1.3) * 0.07); place(hB, 0.55, 0, -0.64, Math.PI); hB.set({ armR: 0.9, elbowR: 1.2, crossR: 0.35, armL: 0.9, elbowL: 1.2, crossL: 0.35, pitch: 0.35, lookY: -0.4, mouth: 'line', blink: blinkAt(tv, 5) }); hB.reach('R', R2W(0.74, 0.955, -0.87)); hB.reach('L', R2W(0.36, 0.955, -0.87)); },
    (tv, u) => { const f = face(hB); return { pos: R2W(-0.15, 1.55, -1.05), look: f.clone().add(V(0, -0.15, 0)), lens: 24, focus: f, fstop: 2.4 }; }, { zm: { preset: 'pushFace' } });
  // "when the boat flips": the room rolls (camera stays level), things fly, he is thrown
  shot(18.05, 19.1, 'bath', 'bath', (tv, u) => { const r = ease(u) * 1.5 + Math.sin(tv * 1.3) * 0.07; bathRoll(r); place(hB, 0.55 - u * 0.3, 0.1 * u, -0.5, Math.PI, 0, -r * 0.7); hB.set({ shock: 1, armR: 2.4, elbowR: 0.6, armL: 2.2, elbowL: 0.5, mouth: 'o', mouthOpen: 0.8, eyeOpen: 1.4, worry: 1 }); bath.loose.children.forEach((o, i) => { o.rotation.set(u * 3 + i, u * 2, u * 4); }); },
    (tv, u) => ({ pos: V(-0.3, 1.55, 1.05), look: V(0.3, 1.2, -0.6), lens: 18, focus: V(0.4, 1.3, -0.5), fstop: 2.8, shake: 0.03 }), { zm: 'still' });
  // "over.": outside, the tug rolls over in the waves
  shot(19.1, 20.15, 'sea', 'night', (tv, u) => { tugAt(tv, 2.4, ease(u * 1.1) * Math.PI * 0.95, u * 1.5); },
    (tv, u) => ({ pos: V(-24, 4, 16), look: V(0, 0, 0), lens: 24, focus: V(0, 1, 0), fstop: 5.6, shake: 0.012 }), { zm: { preset: 'pullReveal' } });
  // ===== "It sinks thirty meters.": from below, the upside-down tug comes down out of the light
  const wreckAt = (y, ry = 0.5, rz = Math.PI - 0.12) => { bed.wreck.position.set(0, y, 0); bed.wreck.rotation.set(0, ry, rz); };
  shot(20.15, 21.9, 'bed', 'deepTop', (tv, u) => { wreckAt(lerp(30, 20, u), 0.5 + u * 0.1, Math.PI - 0.3 + u * 0.15); bed.group.userData.bubbles(tv, 1, 0, 0); },
    (tv, u) => ({ pos: V(-16, 4, 14), look: V(0, lerp(26, 18, u), 0), lens: 20, focus: V(0, 22, 0), fstop: 8 }), { zm: { preset: 'pullReveal' } });
  // "All the way down to the sea floor.": it lands, a cloud of sand
  shot(21.9, 24.4, 'bed', 'deep', (tv, u) => { const k = clamp01((tv - 21.9) / 1.3); wreckAt(lerp(16, 8, expoOut(k)), 0.6, Math.PI - 0.12); bed.group.userData.bubbles(tv, 1 - u * 0.6, 0, 0);
    const d = tv - 23.2; sand.visible = d > 0; sand.children.forEach((m) => { const r = (6 + d * 9) * m.userData.r; m.position.set(Math.cos(m.userData.a) * r, 0.8 + d * 1.5 * m.userData.r, Math.sin(m.userData.a) * r); m.scale.setScalar(1.5 + d * 3); m.material.opacity = 0.5 * Math.exp(-d * 0.8); }); },
    (tv, u) => ({ pos: lv(V(-26, 2.2, 20), V(-24, 2.6, 18), ease(u)), look: V(0, 5, 0), lens: 22, focus: V(0, 6, 0), fstop: 5.6, shake: tv > 23.2 && tv < 23.8 ? 0.012 : 0 }), { zm: { preset: 'drift', hand: 1.5 } });
  // ===== "Water rushes in.": the upside-down bathroom filling up in the dark
  shot(24.4, 26.0, 'bath', 'bathDark', (tv, u) => { bathRoll(Math.PI); bwater.visible = true; bwater.position.set(0, lerp(0.3, 1.3, ease(u)), 0); place(hW, 0.62, 0, -0.2, 0.4); hW.set({ shock: 0.8, worry: 1, mouth: 'o', mouthOpen: 0.6, eyeOpen: 1.3, armR: 1.6, elbowR: 1.0, armL: 1.4, elbowL: 1.0, lookY: -0.3, blink: blinkAt(tv, 6) }); hW.reach('L', R2W(-1.15, 1.0, -0.12)); },
    (tv, u) => { const f = face(hW); return { pos: V(-0.85, 1.65, 1.0), look: f.clone().add(V(0, -0.25, 0)), lens: 18, focus: f, fstop: 2.8, shake: 0.006 }; }, { zm: { preset: 'crashFace' } });
  // "In total darkness, he feels his way along the walls...": wading, hand on the wall
  shot(26.0, 29.9, 'bath', 'bathDark', (tv, u) => { bathRoll(Math.PI); bwater.visible = true; bwater.position.set(0, 1.3, 0); place(hW, lerp(0.75, -0.12, u), 0, -0.95, -Math.PI / 2 + 0.25); hW.set({ walk: tv * 1.4, walkAmt: 0.25, armR: 1.5, elbowR: 0.4, crossR: -0.6, lookX: 0.3, worry: 0.9, eyeOpen: 1.3, mouth: 'o', mouthOpen: 0.2, blink: blinkAt(tv, 7) }); hW.reach('R', V(hW.root.position.x - 0.36, 1.55 + Math.sin(tv * 2.2) * 0.03, -1.265)); },
    (tv, u) => { const f = face(hW); return { pos: f.clone().add(V(lerp(-1.2, -1.0, u), 0.05, 1.0)), look: f.clone().add(V(0.05, -0.1, -0.1)), lens: 20, focus: f, fstop: 2.4 }; }, { zm: { preset: 'drift', pan: 0 } });
  // ===== "into a small cabin.": the upside-down cabin, furniture overhead
  shot(29.9, 31.7, 'pocket', 'pocket', (tv, u) => { place(hW, lerp(1.4, 0.5, ease(u)), PH.y, 0.4, -Math.PI / 2 - 0.3); hW.set({ walk: tv * 1.3, walkAmt: 0.25, lookY: 0.3, worry: 0.7, eyeOpen: 1.2, blink: blinkAt(tv, 8) }); },
    (tv, u) => { const f = face(hW); return { pos: f.clone().add(V(lerp(-1.5, -1.3, u), 0.2, 1.5)), look: f.clone().add(V(0.3, 0.05, -0.3)), lens: 18, focus: f, fstop: 3.5 }; }, { zm: { preset: 'pullReveal', dolly: 0, crane: 0 } });
  // "And there, up by the ceiling...": his look goes up; camera tilts to the old floor overhead
  shot(31.7, 33.7, 'pocket', 'pocket', (tv, u) => inPocket(tv, 0.35, { lookY: 0.7, pitch: 0.45 * ease(u), worry: 0.5, brow: 0.3, eyeOpen: 1.25, mouth: 'o', mouthOpen: 0.3 }),
    (tv, u) => { const f = face(hW); return { pos: front(hW, 1.2, -0.5, 0.05), look: lv(f, V(-0.4, 2.4, -0.6), ease(u * 1.2) * 0.15), lens: 18, focus: f, fstop: 2.8 }; }, { zm: { preset: 'groundLookUp', crane: 0 } });
  // "a pocket of air.": a gasp, head just above the water
  shot(33.7, 35.4, 'pocket', 'pocket', (tv, u) => inPocket(tv, 0.35, { lookY: 0.2, pitch: 0.15, mouth: 'open', mouthOpen: 0.7 * bump(u, 0.3, 0.5) + 0.2, brow: 0.6, eyeOpen: 1.3 }),
    (tv, u) => { const f = face(hW); return { pos: front(hW, lerp(1.0, 0.75, ease(u)), 0.25, 0.0), look: f.clone().add(V(0, -0.05, 0)), lens: 30, focus: f, fstop: 2.2 }; }, { zm: { preset: 'pushFace' } });
  // "About four feet high.": side view of the gap between the water and the old floor
  shot(35.4, 37.2, 'pocket', 'pocket', (tv, u) => { inPocket(tv, Math.PI / 2, { lookY: 0.3, worry: 0.6 }); meter.visible = true; meter.scale.y = ease(clamp01(u * 2.5)); },
    (tv, u) => ({ pos: lv(V(-1.7, 1.75, 0.0), V(-1.6, 1.8, 0.1), u), look: V(0.4, 1.78, 0.3), lens: 16, focus: V(0.2, 1.5, 0.3), fstop: 5 }), { zm: { preset: 'drift' } });
  // "Just enough to keep his head above the water.": chin at the surface
  shot(37.2, 39.9, 'pocket', 'pocket', (tv, u) => inPocket(tv, 0.35, { pitch: 0.3, lookY: 0.3, worry: 0.8, mouth: 'line', eyeOpen: 1.1 }),
    (tv, u) => { const f = face(hW); return { pos: front(hW, 0.95, -0.35, 0.02), look: f.clone().add(V(0, -0.12, 0)), lens: 28, focus: f, fstop: 2.2 }; }, { zm: { preset: 'pullReveal', dolly: 0, crane: 0 } });
  // ===== "Cold. Dark. Alone. Hour after hour."
  shot(39.9, 41.1, 'pocket', 'pocket', (tv, u) => inPocket(tv, 0.35, { crossR: 0.9, crossL: 0.9, armR: 0.7, armL: 0.7, elbowR: 2.0, elbowL: 2.0, worry: 1, eyeOpen: 0.8, mouth: 'line', hunch: 0.3, roll: Math.sin(tv * 40) * 0.015 }),
    (tv, u) => { const f = face(hW); return { pos: front(hW, 0.7, 0.2, 0.02), look: f, lens: 32, focus: f, fstop: 2.0, shake: 0.004 }; }, { zm: { preset: 'pushFace' } });
  shot(41.1, 42.0, 'pocket', 'pocketDark', (tv, u) => inPocket(tv, 0.35, { worry: 0.8, eyeOpen: 1.1, lookX: -0.4 }),
    (tv, u) => ({ pos: V(1.5, 1.45, 1.4), look: V(0.2, 1.4, 0.2), lens: 20, focus: V(0.2, 1.4, 0.3), fstop: 4 }), { zm: { preset: 'drift' } });
  shot(42.0, 43.6, 'pocket', 'pocket', (tv, u) => inPocket(tv, 0.35, { worry: 0.9, eyeOpen: 0.9, pitch: -0.2 }),
    (tv, u) => ({ pos: lv(V(1.6, 2.25, 1.45), V(1.5, 2.2, 1.35), u), look: V(0.15, 1.2, 0.25), lens: 15, focus: V(0.2, 1.35, 0.3), fstop: 5 }), { zm: { preset: 'pullReveal', dolly: 0, crane: 0 } });
  shot(43.6, 45.6, 'pocket', 'pocket', (tv, u) => inPocket(tv, 0.35, { eyeOpen: 0.45, worry: 0.6, pitch: 0.1, mouth: 'line' }),
    (tv, u) => { const f = face(hW); return { pos: front(hW, lerp(1.4, 1.0, u), -0.3, 0.0), look: f, lens: 28, focus: f, fstop: 2.4 }; }, { zm: { preset: 'drift' } });
  // ===== "He prays. He listens. And he waits."
  shot(45.6, 46.9, 'pocket', 'pocket', (tv, u) => { inPocket(tv, 0.35, { armR: 1.3, armL: 1.3, elbowR: 2.1, elbowL: 2.1, crossR: 0.8, crossL: 0.8, eyeOpen: 0.05, pitch: 0.2, talk: tv * 0.7, worry: 0.4 }); const m = face(hW).addScaledVector(fwdOf(hW), 0.13).add(V(0, -0.17, 0)); hW.reach('R', m.clone().addScaledVector(rightOf(hW), 0.035)); hW.reach('L', m.clone().addScaledVector(rightOf(hW), -0.035)); },
    (tv, u) => { const f = face(hW); return { pos: front(hW, 0.9, 0.3, 0.03), look: f.clone().add(V(0, -0.08, 0)), lens: 30, focus: f, fstop: 2.2 }; }, { zm: { preset: 'pushFace' } });
  shot(46.9, 48.0, 'pocket', 'pocket', (tv, u) => inPocket(tv, 0.35, { yaw: 0.55, lookX: 0.9, brow: 0.5, eyeOpen: 1.2, roll: 0.15 }),
    (tv, u) => { const f = face(hW); return { pos: front(hW, 0.8, -0.6, 0.0), look: f, lens: 28, focus: f, fstop: 2.2 }; }, { zm: { preset: 'drift' } });
  shot(48.0, 49.7, 'pocket', 'pocketDark', (tv, u) => inPocket(tv, 0.35, { eyeOpen: 0.7, worry: 0.5 }),
    (tv, u) => { const f = face(hW); return { pos: front(hW, lerp(1.7, 1.5, u), 0.7, 0.2), look: f.clone().add(V(0, -0.1, 0)), lens: 22, focus: f, fstop: 3 }; }, { zm: { preset: 'pullReveal', dolly: 0, crane: 0 } });
  // ===== "Day one. Day two.": outside the wreck, the light above changes
  shot(49.7, 51.2, 'bed', 'deep', (tv) => wreckAt(8, 0.6), (tv, u) => ({ pos: lv(V(22, 5, 26), V(19, 5.5, 23), u), look: V(0, 6, 0), lens: 22, focus: V(0, 6, 0), fstop: 5.6 }), { zm: { preset: 'drift' } });
  shot(51.2, 53.7, 'bed', 'deepNight', (tv) => wreckAt(8, 0.6), (tv, u) => ({ pos: lv(V(-24, 9, 32), V(-21, 8.5, 28), u), look: V(0, 5, 0), lens: 22, focus: V(0, 6, 0), fstop: 5.6 }), { zm: { preset: 'drift', dir: -1 } });
  // ===== "Then... a light in the water.": the water glows; he turns to it
  shot(53.7, 56.4, 'pocket', 'pocketLight', (tv, u) => { wLight = ease(clamp01((tv - 54.3) / 1.6)); glowAt = 1; inPocket(tv, 0.35 - 0.5 * ease(u), { lookY: -0.5, pitch: -0.25, mouth: 'o', mouthOpen: 0.4, brow: 0.7, eyeOpen: 1.3, worry: 0.2 }); },
    (tv, u) => { const f = face(hW); return { pos: front(hW, 1.25, 0.5, 0.15), look: f.clone().add(V(-0.2, -0.3, -0.2)), lens: 24, focus: f, fstop: 2.6 }; }, { zm: { preset: 'pushFace', dolly: 0 } });
  // "Divers.": two divers coming down the line, lamps on
  shot(56.4, 57.75, 'bed', 'deep', (tv, u) => { wreckAt(8, 0.6); swim(dv1, 6.2, lerp(20, 17, u), 9.6, Math.PI + 0.5, tv, 0.9); swim(dv2, 7.4, lerp(22.2, 19.2, u), 8.6, Math.PI + 0.3, tv + 1, 0.8); beamAt(0, lampOf(dv1), V(-0.3, -1, -0.5), 1); beamAt(1, lampOf(dv2), V(-0.2, -1, -0.6), 1); },
    (tv, u) => { const h = head(dv1); return { pos: h.clone().add(V(-2.6, -1.4, 2.6)), look: h.clone().add(V(0.4, 0.9, -0.4)), lens: 24, focus: h, fstop: 3.5 }; }, { zm: { preset: 'followFall', crane: -0.3 } });
  // ===== "They were sent to bring the crew home.": on the dive ship, a diver steps off; crew at the panel
  shot(57.75, 60.0, 'deck', 'day', (tv, u) => { place(dv1, 8, 0, 8.5, 0.2); dv1.set({ walk: tv * 2, walkAmt: 0.4, lookY: 0.1 }); place(c1, 2.5, 0, -1.27, Math.PI); c1.set({ armR: 1.3, elbowR: 1.2, crossR: 0.4, lookY: -0.1, mouth: 'line' }); c1.reach('R', V(2.3, 1.35, -1.53)); place(c2, 9.5, 0, 5.8, 2.6); c2.set({ armR: 0.6, elbowR: 0.8, mouth: 'open', mouthOpen: 0.2, talk: tv }); },
    (tv, u) => ({ pos: lv(V(4.4, 1.8, 12.6), V(5.0, 1.75, 12.0), ease(u)), look: V(8, 1.3, 8.5), lens: 26, focus: V(8, 1.4, 8), fstop: 4 }), { zm: { preset: 'slideFaces' } });
  // "They didn't expect to find anyone alive.": a diver swims through the flooded room, torch beam
  shot(60.0, 63.4, 'bed', 'deepNight', (tv, u) => { wreckAt(8, 0.6); swim(dv1, lerp(-9, -6, u), 6.5, lerp(5, 3.5, u), 2.2, tv, 0.1); beamAt(0, lampOf(dv1), V(0.8, -0.2, -0.5), 1); },
    (tv, u) => { const h = head(dv1); return { pos: h.clone().add(V(-0.6, -1.5, 2.4)), look: h.clone().add(V(0.3, 0, -0.2)), lens: 22, focus: h, fstop: 3 }; }, { zm: { preset: 'pullReveal', dolly: 0, crane: 0 } });
  // ===== "A diver reaches into the dark... and a hand grabs his."
  shot(63.4, 66.05, 'bed', 'deepNight', (tv, u) => { dHand.visible = true; dHand.position.copy(HANDS).add(V(lerp(-1.4, -0.35, ease(u)), 0, 0)); dHand.rotation.set(0, -Math.PI / 2, 0); dHand.userData.curl(0.15); beamAt(0, HANDS.clone().add(V(-2.2, 0.6, 0.4)), V(1, -0.25, -0.1), 1); },
    (tv, u) => ({ pos: HANDS.clone().add(V(0.3, 0.5, 1.5)), look: HANDS.clone().add(V(-0.3, 0, 0)), lens: 30, focus: HANDS.clone().add(V(-0.5, 0, 0)), fstop: 2.8 }), { zm: { preset: 'pushFace' } });
  shot(66.05, 68.2, 'bed', 'deepNight', (tv, u) => { const g = ease(clamp01((tv - 66.4) / 0.25)); dHand.visible = true; dHand.position.copy(HANDS).add(V(-0.35 + g * 0.05, 0, 0)); dHand.rotation.set(0, -Math.PI / 2, 0); dHand.userData.curl(0.15 + 0.5 * g);
    hHand.visible = true; hHand.position.copy(HANDS).add(V(lerp(0.9, 0.12, g), lerp(0.3, 0.02, g), 0)); hHand.rotation.set(0, Math.PI / 2, Math.PI); hHand.userData.curl(0.9 * g); beamAt(0, HANDS.clone().add(V(-2.2, 0.6, 0.4)), V(1, -0.25, -0.1), 1); },
    (tv, u) => ({ pos: HANDS.clone().add(V(0.1, 0.45, 1.3)), look: HANDS.clone().add(V(0, 0, 0)), lens: 32, focus: HANDS, fstop: 2.8, shake: tv > 66.5 && tv < 67.0 ? 0.02 : 0 }), { zm: { preset: 'crashFace' } });
  // ===== "He's alive!": the diver's head comes up into the pocket, the torch on Harrison
  shot(68.2, 69.9, 'pocket', 'torch', (tv, u) => { wLight = 1; inPocket(tv, 0.35, { lookX: 0.5, mouth: 'open', mouthOpen: 0.5, brow: 0.8, eyeOpen: 1.3 }); place(dv1, 0.7, PH.y + 0.05, 0.76, -2.4); dv1.set({ helmet: 1, shock: 0.7, mouth: 'o', mouthOpen: 0.7, brow: 0.8, eyeOpen: 1.4, armR: 1.4, elbowR: 0.3 }); dv1.reach('R', onSurf(nearShoulder(hW, chest(dv1)), chest(dv1))); },
    (tv, u) => { const f = face(dv1); return { pos: front(dv1, 0.95, 0.6, 0.0), look: f.clone().add(V(0, -0.05, 0)), lens: 26, focus: f, fstop: 2.4 }; }, { zm: { preset: 'pushFace' } });
  // "About sixty hours under the sea.": two-shot, relief, warm torch light
  shot(69.9, 72.7, 'pocket', 'torch', (tv, u) => { wLight = 1; inPocket(tv, 0.6, { lookX: 0.6, mouth: 'open', mouthOpen: 0.3, brow: 0.6, eyeOpen: 0.95, worry: 0.2 }); place(dv1, 0.66, PH.y + 0.05, 0.74, -2.4); dv1.set({ helmet: 1, mouth: 'open', mouthOpen: 0.3, armR: 1.2, elbowR: 0.8, crossR: 0.5 }); dv1.reach('R', onSurf(nearShoulder(hW, chest(dv1)), chest(dv1))); },
    (tv, u) => { const f = face(hW), h = face(dv1); const n = h.clone().sub(f).setY(0).normalize(); const side = V(n.z, 0, -n.x).multiplyScalar(SIDE2); return { pos: h.clone().addScaledVector(n, lerp(0.55, 0.45, u)).addScaledVector(side, 0.62).add(V(0, 0.3, 0)), look: f.clone().add(V(0, -0.02, 0)), lens: 26, focus: f, fstop: 3.5 }; }, { zm: { preset: 'pullReveal', dolly: 0, crane: 0 } });
  // "The only one who made it.": close on him, eyes closed
  shot(72.7, 74.7, 'pocket', 'torch', (tv, u) => { wLight = 1; inPocket(tv, 0.6, { eyeOpen: 0.05, worry: 0.7, pitch: 0.15, mouth: 'line' }); },
    (tv, u) => { const f = face(hW); return { pos: front(hW, lerp(1.0, 0.8, u), -0.3, 0.02), look: f, lens: 30, focus: f, fstop: 2.2 }; }, { zm: { preset: 'pushFace' } });
  // ===== "They fit him with a diving helmet and bring him up.": up the line toward the light
  shot(74.7, 77.9, 'bed', 'deepTop', (tv, u) => { wreckAt(8, 0.6); const y = lerp(12, 17, u); place(hW, 6.04, y, 8.79, 0.4); hW.set({ helmet: 1, armR: 2.6, elbowR: 0.3, armL: 2.0, elbowL: 0.6, lookY: 0.6, pitch: 0.3 }); hW.reach('R', V(6, y + 1.8, 9)); hW.reach('L', V(6, y + 1.5, 9)); place(dv1, 6.42, y - 0.42, 9.12, -0.9); dv1.set({ helmet: 1, armL: 0.6, elbowL: 0.5, armR: 1.8, elbowR: 0.4, lookY: 0.4, walk: tv * 1.2, walkAmt: 0.3 }); { const w = chest(hW).add(V(0, -0.32, 0)); dv1.reach('R', onSurf(w, chest(dv1), 0.2)); } bed.group.userData.bubbles(tv, 0.5, 6, 9); },
    (tv, u) => { const c = V(6, lerp(12.5, 17.5, u), 9); return { pos: c.clone().add(V(-2.4, -0.9, 2.2)), look: c.clone().add(V(0, 0.7, 0)), lens: 24, focus: c, fstop: 4 }; }, { zm: { preset: 'craneUp' } });
  // ===== "Then another two and a half days in a pressure chamber,": the yellow chamber on deck
  shot(77.9, 80.0, 'deck', 'day', (tv, u) => { place(c1, 2.95, 0, -1.26, Math.PI - 0.15); c1.set({ armR: 1.4, elbowR: 1.2, crossR: 0.3, lookY: 0.1, mouth: 'line' }); c1.reach('R', V(2.9, 1.35, -1.53)); place(c2, -4.6, 0, -0.8, 0.8); c2.set({ armR: 0.4, armL: 0.4 }); },
    (tv, u) => ({ pos: lv(V(-6.5, 2.6, 5.5), V(-5.2, 2.3, 4.6), ease(u)), look: V(-1.2, 1.2, -3), lens: 22, focus: V(-1.5, 1.4, -3), fstop: 4 }), { zm: { preset: 'drift' } });
  // "so his body could adjust.": inside, sitting on the bench, a tired smile
  shot(80.0, 82.8, 'chin', 'chamber', (tv, u) => { place(hW, -0.6, 0, -0.6, 0); hW.set({ sit: 1, armR: 0.5, elbowR: 1.5, crossR: 0.6, armL: 0.5, elbowL: 1.5, crossL: 0.6, mouth: 'open', mouthOpen: 0.15, brow: 0.3, eyeOpen: 0.75, blink: blinkAt(tv, 9), pitch: 0.1 }); hW.sitOn(0.635); { const t = hW.point('seat').add(V(0, 0.16, 0.3)); hW.reach('R', t.clone().add(V(-0.09, 0, 0))); hW.reach('L', t.clone().add(V(0.09, 0, 0))); } },
    (tv, u) => { const f = face(hW); return { pos: lv(V(0.9, 1.25, 0.5), V(0.6, 1.25, 0.45), ease(u)), look: f.clone().add(V(0, -0.15, 0)), lens: 22, focus: f, fstop: 2.6 }; }, { zm: { preset: 'pushFace', dolly: 0 } });
  // ===== "And the twist? Two years later... Harrison became a diver himself."
  shot(82.8, 84.35, 'deck', 'golden', (tv, u) => { place(hD, 6, 0, 10.6, Math.PI); hD.set({ helmet: 0, lookY: 0.1 }); },
    (tv, u) => ({ pos: lv(V(4.6, 1.9, 6.0), V(4.9, 1.85, 6.8), u), look: V(7, 1.4, 14), lens: 24, focus: V(6, 1.5, 10.6), fstop: 3.5 }), { zm: { preset: 'whipTo' } });
  shot(84.35, 86.0, 'deck', 'golden', (tv, u) => { const k = ease(u * 1.5); place(hD, 6, 0, 10.6, Math.PI - k * Math.PI * 0.85); hD.set({ helmet: 0, mouth: 'open', mouthOpen: 0.25, brow: 0.4, blink: blinkAt(tv, 10) }); },
    (tv, u) => { const f = face(hD); return { pos: V(5.1, 1.75, 8.6), look: f.clone().add(V(0, -0.25, 0)), lens: 28, focus: f, fstop: 2.8 }; }, { zm: { preset: 'groundLookUp' } });
  shot(86.0, 88.2, 'bed', 'shallow', (tv, u) => { wreckAt(8, 0.6); swim(hD, lerp(-30, -26, u), 12, -26, 0.9, tv, -0.1); hD.set({ helmet: 1 }); },
    (tv, u) => { const c = head(hD); return { pos: c.clone().add(V(2.4, 0.6, 2.6)), look: c.clone().add(V(0, -0.3, 0)), lens: 24, focus: c, fstop: 3.5 }; }, { zm: { preset: 'pullReveal' } });
  // ===== "Would you ever go back into the sea? Tell me below."
  shot(88.2, 90.1, 'deck', 'golden', (tv, u) => { place(hD, 6, 0, 10.6, -0.4); hD.set({ helmet: 0, brow: 0.6, mouth: 'open', mouthOpen: 0.2, lookY: 0.05, blink: blinkAt(tv, 11) }); },
    (tv, u) => { const f = face(hD); return { pos: front(hD, lerp(2.4, 1.8, ease(u)), 0.5, -0.3), look: f.clone().add(V(0, -0.2, 0)), lens: 28, focus: f, fstop: 2.6 }; }, { zm: { preset: 'pushFace' } });
  shot(90.1, 92.75, 'deck', 'golden', (tv, u) => { place(hD, 6, 0, 10.6, -0.4); const k = bump(u, 0.45, 0.45); hD.set({ helmet: 0, mouth: 'open', mouthOpen: 0.35, brow: 0.5, talk: tv, armR: 2.4 * k, elbowR: 1.6 * k, crossR: 0.25 * k, blink: blinkAt(tv, 12) }); },
    (tv, u) => { const f = face(hD); return { pos: front(hD, 1.6, -0.2, -0.15), look: f.clone().add(V(0, -0.2, 0)), lens: 28, focus: f, fstop: 2.6 }; }, { zm: { preset: 'pullReveal' } });
  // "Because this is the true story of...": back to the pocket, push in (loops to frame 0)
  shot(92.75, 120, 'pocket', 'pocket', (tv) => hook(tv), (tv, u) => hookCam(ease(clamp01((tv - 92.75) / 2.6)) * 0.6), { zm: 'still' });

  // ---- RE-HOOK inserts (virtual times 300+, mapped from the new timeline by n2o) ----
  const IB = EDL.find((e) => e.shot === 'B'), ID = EDL.find((e) => e.shot === 'D');
  // B "And nobody up there knows he's alive.": the empty night sea where the tug went down, rain, the camera rises and pulls back
  shot(IB.vs, IB.vs + IB.d, 'sea', 'night', (tv, u) => { sea.tug.visible = false; },
    (tv, u) => { const k = ease(u); return { pos: V(lerp(-10, -16, k), lerp(4, 9, k) + seaY(-10, 14, tv, 2.2) * 0.3, lerp(14, 24, k)), look: V(0, 0.5, 0), lens: 24, focus: V(0, 0, 0), fstop: 5.6, shake: 0.004 }; }, { zm: { preset: 'drift' } });
  // D "But just bringing him up could kill him.": from the wreck, the long way up the line to the faint light
  shot(ID.vs, ID.vs + ID.d, 'bed', 'deepTop', (tv, u) => { wreckAt(8, 0.6); bed.group.userData.bubbles(tv, 0.4, 6, 9); },
    (tv, u) => { const k = ease(u); return { pos: V(lerp(11, 12, k), lerp(8.2, 7.6, k), lerp(16, 18, k)), look: V(6, lerp(17, 23, k), 9), lens: 20, focus: V(6, 14, 9), fstop: 5.6 }; }, { zm: { preset: 'drift' } });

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
    if (Lt.ocean) { sea.ocean.userData.preset(Lt.ocean); deck.ocean.userData.preset(Lt.ocean); }
    storm.visible = !!Lt.storm;
    renderer.setClearColor(new THREE.Color(Lt.clear || Lt.fog));
  }

  function renderAt(tNew) {
    const t = n2o(tNew);
    const tv = t - O;
    const si = Math.max(0, S.findIndex((s) => tv >= s.s && tv < s.e));
    const sh = S[si];
    const u = clamp01((tv - Math.max(sh.s, -O)) / (sh.e - Math.max(sh.s, -O)));
    for (const k in SETS) SETS[k].visible = k === sh.set;
    Object.entries(PEOPLE).forEach(([n, p]) => { p.root.visible = false; p.set({ ...DEF, helmet: HELM[n] }); });
    hB.root.visible = false; meter.visible = false;
    beams.forEach((b) => { b.visible = false; }); sand.visible = false; dHand.visible = false; hHand.visible = false; bwater.visible = false;
    bed.group.userData.bubbles(tv, 0); wLight = 0; glowAt = 0;
    sea.tug.visible = true; sea.tug.rotation.set(0, 0, 0); sea.tug.position.set(0, 0, 0);
    bathRoll(0); bath.loose.children.forEach((o) => o.rotation.set(0, 0, 0));
    sea.dsv.visible = false; sea.buoys.visible = false;
    applyLight(sh.light);
    sh.cast(tv, u);
    sea.ocean.userData.u.uTime.value = t; deck.ocean.userData.u.uTime.value = t;
    sea.ocean.userData.u.uAmp.value = sh.light === 'night' ? 2.4 : 0.5;
    deck.ocean.userData.u.uAmp.value = 0.4;
    sea.platform.userData.update(t);
    pocket.group.userData.update(t);
    uglow.visible = sh.set === 'pocket' && wLight > 0.01; if (glowAt) { const gp = front(hW, 0.75, -0.3, -0.3); uglow.position.copy(gp); pocket.wu.uLightPos.value.copy(gp); } else { uglow.position.set(-1.0, 0.75, -0.5); } uglow.scale.setScalar(glowAt ? 0.25 + 0.3 * wLight : 0.35 + 0.15 * wLight); uglow.material.opacity = (glowAt ? 0.8 : 0.55) * wLight;
    pocket.wu.uLight.value = wLight; if (!glowAt) pocket.wu.uLightPos.value.set(-1.2, 1.2, -0.6);
    bath.lamp.visible = sh.light === 'bath';

    // camera + Zelva layer (push-in, diagonal pan/tilt, slow roll, handheld)
    const c = sh.cam(tv, u);
    camera.position.copy(c.pos);
    camera.lookAt(c.look);
    const shk = 0.0015 + (c.shake || 0);
    camera.rotateX(noise(t, 0.7, 1) * shk); camera.rotateY(noise(t, 0.55, 2) * shk); camera.rotateZ((c.roll || 0) + noise(t, 0.4, 3) * shk * 0.6);
    const zk = zelvaMove(camera, sh, u, t, si, c.lens, c);
    const lens = c.lens * zk;
    camera.fov = (2 * Math.atan(18 / lens) * 180) / Math.PI; camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    sky.position.copy(camera.position);
    bed.group.userData.update(t, camera.position);
    rain.userData.update(t, camera.position, curLight.rain && sh.set === 'sea' ? curLight.rain : 0);

    const dist = (f) => (typeof f === 'number' ? f : tmp.copy(f).sub(camera.position).length());
    const fd = dist(c.focus);
    const du = post.dof.uniforms;
    du.uFocus.value = fd; du.uF.value = lens / 1000; du.uA.value = lens / 1000 / (c.fstop || 2.8); du.uSeed.value = (t * 37.1) % 100;

    const dir = new THREE.Vector2();
    CUTS.forEach((ct, i) => { const k = Math.exp(-(((tNew - ct) / 0.05) ** 2)); dir.x += k * (i % 2 ? 0.05 : -0.05); });
    const f = post.fin.uniforms;
    f.uZoom.value = c.zoomBlur || 0; f.uDir.value.copy(dir);
    f.uFlashWhite.value = 0; f.uFade.value = 0; f.uFlash.value = 0; f.uSeed.value = (t * 91.7) % 100;
    SCENE_U.uFlash.value = 0;
    drawText(tNew);
    post.render(scene, camera);
  }
  return { renderAt, DURATION: NEW_DUR, W, H, shots: S.map((s) => { if (s.s >= 200) { const e = EDL.find((x) => x.vs === s.s); const a = o2n(e.at, 'end'); return [a, a + e.d]; } return [o2n(s.s + O, 'start'), o2n(s.e + O, 'end')]; }), dbg: { camera, scene, sea, bath, pocket, bed, deck, chin } };
}
