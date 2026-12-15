// Day 15 (~80 s): "The Titanic sank right under his feet. He stepped off into the freezing sea... and he lived."
// Charles Joughin, chief baker of the Titanic (14-15 April 1912): off duty in his bunk when the ship hit the iceberg; he
// sent his bakers up with bread for the lifeboats, helped women and children into the boats, went back to his cabin for
// a drink, threw deck chairs into the sea for people to float on, climbed to the very back of the ship, held the rail as
// the stern rose and stepped off as it slid under ("my head barely got wet"); about two hours in water below freezing;
// near dawn the overturned collapsible, a cook he knew (Isaac Maynard) holding his hand; another lifeboat took him in;
// the rescue ship at dawn; swollen feet. The twist: he had been put in charge of lifeboat No. 10, and stayed on the ship.
// Owner rules: no victims shown (nobody else in the water, no bodies; the sinking ship only from afar), no ship names,
// logos, livery or flags, no faces in the sky, stylised likeness, hands touch, dense sets. Rigs: person.js ('joughin',
// 'joughinCoat', 'baker', 'cook', 'seaman', 'officer', 'mother', kids). Sets: sets_ep15.js + sets_ep3.js (liner, deck,
// lifeboats, icebergs, ocean). Camera: Zelva layer (zcam.js). Shot times are VOICE times; scene time = voice + O.
import * as THREE from 'three';
THREE.ColorManagement.enabled = false;
import { PAL } from './draw.js';
import { SCENE_U } from './layer.js';
import { makePost } from './post.js';
import { makePerson } from './person.js';
import { LIGHT_U, tmesh, G, rbox } from './toon.js';
import { makeSky2 } from './sets_ep2.js';
import { makeOcean, makeStars, makeLiner, makeIceberg, makeLifeboat, makeDeck, floatBoat, oceanHoles, seaY } from './sets_ep3.js';
import { zelvaMove } from './zcam.js';
import { makeGalley, makeCabin, makeStern, makeCollapsible, makeBerg, GA, CB, SD, CO } from './sets_ep15.js';

const W = 1080, H = 1920;
const O = 0.3;
export const DURATION = 80.8;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const ease = (x) => (x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x));
const expoOut = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(2, -10 * x));
const lerp = (a, b, s) => a + (b - a) * s;
const lv = (a, b, s) => a.clone().lerp(b, s);
const clamp01 = (x) => Math.max(0, Math.min(1, x));

const NIGHT_SKY = ['#1a2a46', '#0c1528', '#04070f'];
const LIGHTS = {
  night: { key: [-0.4, 0.7, -0.3], keyC: [0.62, 0.7, 0.9], shade: [0.2, 0.26, 0.4], rim: [0.6, 0.75, 1], fog: '#0b1424', dens: 0.0016, tint: [1, 1, 1], sky: NIGHT_SKY, sea: 'night', stars: true },
  nightNear: { key: [0.3, 0.6, 0.6], keyC: [1, 0.8, 0.56], shade: [0.24, 0.3, 0.46], rim: [0.6, 0.75, 1], fog: '#0b1424', dens: 0.004, tint: [1, 1, 1], sky: NIGHT_SKY, sea: 'night', stars: true },
  nightWater: { key: [-0.3, 0.8, 0.4], keyC: [0.7, 0.78, 0.95], shade: [0.22, 0.3, 0.46], rim: [0.7, 0.85, 1], fog: '#0b1424', dens: 0.006, tint: [1, 1, 1], sky: NIGHT_SKY, sea: 'night', stars: true },
  predawn: { key: [-0.6, 0.45, -0.5], keyC: [0.9, 0.78, 0.8], shade: [0.34, 0.36, 0.52], rim: [1, 0.78, 0.7], fog: '#5a5a78', dens: 0.003, tint: [1, 1, 1], sky: ['#c89a9a', '#5a6088', '#1c2440'], sun: [-0.6, 0.02, -1], sea: 'dawn' },
  dawn: { key: [-0.6, 0.35, -0.6], keyC: [1, 0.8, 0.64], shade: [0.46, 0.5, 0.7], rim: [1, 0.72, 0.55], fog: '#e2c7bc', dens: 0.0011, tint: [1, 0.98, 0.96], sky: ['#f6c9a6', '#c4b6c8', '#5f6f98'], sun: [-0.6, 0.06, -1], sea: 'dawn' },
  dawnNear: { key: [-0.6, 0.4, 0.5], keyC: [1, 0.84, 0.68], shade: [0.5, 0.52, 0.7], rim: [1, 0.76, 0.6], fog: '#e2c7bc', dens: 0.003, tint: [1, 0.98, 0.96], sky: ['#f6c9a6', '#c4b6c8', '#5f6f98'], sun: [-0.6, 0.06, -1], sea: 'dawn' },
  galley: { key: [0.3, 0.9, 0.5], keyC: [1, 0.9, 0.74], shade: [0.5, 0.42, 0.42], rim: [1, 0.7, 0.45], fog: '#5a3a2a', dens: 0.012, tint: [1, 1, 1], clear: '#3a2418' },
  cabin: { key: [0.5, 0.8, -0.4], keyC: [1, 0.86, 0.66], shade: [0.36, 0.32, 0.4], rim: [1, 0.78, 0.55], fog: '#2a2026', dens: 0.03, tint: [1, 1, 1], clear: '#1a1418' },
  cabinDark: { key: [0.5, 0.8, -0.4], keyC: [0.66, 0.66, 0.84], shade: [0.2, 0.2, 0.32], rim: [0.6, 0.66, 0.9], fog: '#141622', dens: 0.04, tint: [1, 1, 1], clear: '#0c0e16' },
};

export async function init(canvasEl, words) {
  const renderer = new THREE.WebGLRenderer({ canvas: canvasEl, antialias: false, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1); renderer.setSize(W, H, false);
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, W / H, 0.02, 9000);
  await document.fonts.load('900 100px Poppins'); await document.fonts.load('800 100px Poppins');
  const sky = makeSky2(); sky.scale.setScalar(4); scene.add(sky);
  const stars = makeStars(2200, 1400, 15); scene.add(stars);

  // ---------- sets ----------
  // the open sea at real scale: the liner (no name, no livery: pale funnels), the iceberg, lifeboats, small floes, the
  // overturned collapsible, the grey rescue ship
  const sea = new THREE.Group(); scene.add(sea);
  const ocean = makeOcean(); sea.add(ocean);
  const LN = makeLiner({ funnel: '#d8cfbc', top: '#3a3a3e', seed: 15 }); LN.rotation.order = 'YXZ'; sea.add(LN); LN.userData.setNight(true);
  const RS = makeLiner({ L: 160, B: 20, funnels: 1, funnel: '#8a9096', top: '#2a2a2e', ol: 4, seed: 16 }); sea.add(RS);
  const berg = makeBerg(21, 18); sea.add(berg);
  const bergs = new THREE.Group(); sea.add(bergs);
  for (let i = 0; i < 7; i++) { const b = makeBerg(30 + i, 10 + (i % 3) * 8, 3); const a = i * 0.85 + 0.3; b.position.set(Math.cos(a) * (420 + i * 80), 0, -Math.sin(a) * (420 + i * 80)); bergs.add(b); }
  const floes = new THREE.Group(); sea.add(floes);
  for (let i = 0; i < 14; i++) { const f = makeIceberg(60 + i, 0.8 + (i % 4) * 0.5, 0.6); f.userData.o = V(Math.cos(i * 2.4) * (5 + (i % 5) * 4), 0, Math.sin(i * 2.4) * (5 + (i % 5) * 4)); floes.add(f); }
  const boats = []; for (let i = 0; i < 5; i++) { const b = makeLifeboat({ people: i === 0 ? 4 : 7, seed: 150 + i, lantern: i < 4 }); sea.add(b); boats.push(b); }
  const colB = makeCollapsible(); sea.add(colB);
  // a few floating deck chairs (the ones he threw)
  const makeChair = (ol = 0.5) => { const c = new THREE.Group();
    put(c, tmesh(G.box(0.6, 0.05, 0.9), '#c9a273', { outline: ol }), 0, 0, 0.15); put(c, tmesh(G.box(0.6, 0.05, 0.7), '#c9a273', { outline: ol }), 0, 0.3, -0.5, -0.9, 0, 0);
    for (const s of [-1, 1]) { put(c, tmesh(G.box(0.05, 0.05, 1.3), '#8a5a3c', { outline: ol * 0.6 }), s * 0.3, 0.05, -0.05, 0.12, 0, 0); put(c, tmesh(G.box(0.05, 0.4, 0.05), '#8a5a3c', { outline: ol * 0.6 }), s * 0.3, -0.18, 0.55); }
    for (let k = 0; k < 5; k++) put(c, tmesh(G.box(0.56, 0.012, 0.06), '#e8dcc0', { outline: 0 }), 0, 0.03, -0.15 + k * 0.15);
    return c; };
  const seaChairs = new THREE.Group(); sea.add(seaChairs); for (let i = 0; i < 6; i++) { const c = makeChair(0.4); c.userData.o = V(Math.cos(i * 1.9) * (3 + i * 1.6), 0, Math.sin(i * 1.9) * (3 + i * 1.6)); c.userData.r = i * 1.3; seaChairs.add(c); }
  const splash = new THREE.Group(); sea.add(splash);
  for (let i = 0; i < 18; i++) { const m = tmesh(G.sphere(1, 14, 10), i % 4 ? '#f4fafc' : '#cfe6f0', { outline: 2, fog: 0.4 }); m.userData.o = V(Math.cos(i * 2.4) * 0.6, (i % 5) * 0.3, Math.sin(i * 2.4) * 0.6); splash.add(m); }

  // the boat deck at human scale (sets_ep3): pale funnel base, no far ship; a dark hull side below the rail with lit portholes
  const dk = makeDeck(); scene.add(dk.group);
  dk.group.traverse((o) => { const u = o.material && o.material.uniforms; if (u && u.uColor && u.uColor.value.getHexString() === 'c9963f') u.uColor.value.set('#d8cfbc'); });
  dk.far.visible = false; dk.extras.forEach((e) => (e.visible = false));
  const hullSide = new THREE.Group(); dk.group.add(hullSide);
  put(hullSide, tmesh(G.box(0.3, 18, 26), '#1d1f24', { outline: 1 }), 4.25, -9.0, 0);
  for (let i = 0; i < 18; i++) { const m = new THREE.Mesh(G.cyl(0.14, 0.14, 0.02, 12), new THREE.MeshBasicMaterial({ color: '#ffd88a', fog: false })); m.rotation.z = Math.PI / 2; m.position.set(4.41, -2.2 - (i % 3) * 2.6, -11 + Math.floor(i / 3) * 4.2); hullSide.add(m); }
  // the small painted number on the bow of the middle boat (lifeboat No. 10)
  const numTex = (() => { const c = document.createElement('canvas'); c.width = 128; c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#f2efe6'; g.font = '900 52px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('10', 64, 34); const t = new THREE.CanvasTexture(c); return t; })();
  const num = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.17), new THREE.MeshBasicMaterial({ map: numTex, transparent: true, depthWrite: false }));
  const B10 = dk.davBoats[1]; num.position.set(-0.86, 0.33, -3.2); num.rotation.y = -Math.PI / 2; B10.add(num);
  const deckChair = makeChair(0.5); scene.add(deckChair);
  const galley = makeGalley(); scene.add(galley);
  const cabin = makeCabin(); scene.add(cabin);
  // the stern at human scale, on a pivot that tilts it (stern end up) and sinks it; its own night sea and far lifeboats
  const stern = new THREE.Group(); scene.add(stern);
  const SP = new THREE.Group(); stern.add(SP); SP.add(makeStern());
  const sOcean = makeOcean(3000, 160); stern.add(sOcean);
  const sBoats = []; for (let i = 0; i < 3; i++) { const b = makeLifeboat({ people: 6, seed: 170 + i, lantern: true, ol: 1.2 }); stern.add(b); sBoats.push(b); }
  const SETS = { sea, deck: dk.group, galley, cabin, stern };
  const OCEANS = [ocean, dk.ocean, sOcean];
  const GU = galley.userData, CU = cabin.userData;
  const PROPS = [deckChair, splash];

  // ---------- people ----------
  const jo = makePerson('joughin');
  const joC = makePerson('joughinCoat');
  const bk1 = makePerson('baker');
  const bk2 = makePerson('baker', { hair: '#7a5a3a', age: 0.2 });
  const cook = makePerson('cook');
  const sm1 = makePerson('seaman');
  const sm2 = makePerson('seaman', { flatcap: '#3a3a3e', hair: '#2a2220', jacket: '#3a3a44', age: 0.15 });
  const off = makePerson('officer');
  const mum = makePerson('mother');
  const mum2 = makePerson('mother', { shirt: '#3a4a6a', trousers: '#3a4a6a', jacket: '#2a3a5a', shawl: '#c8b48a', hair: '#7a5a3a', age: 0.25 });
  const kid = makePerson('laura1', { shirt: '#c8a0a0', jacket: '#6a3a4a', trousers: '#4a3a4a' });
  const kid2 = makePerson('laura2Coat', { jacket: '#3a5a6a', shirt: '#d8c8a8' });
  const PEOPLE = { jo, joC, bk1, bk2, cook, sm1, sm2, off, mum, mum2, kid, kid2 };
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
  const DEF = { walk: 0, walkAmt: 0, yaw: 0, pitch: 0, roll: 0, lookX: 0, lookY: 0, eyeOpen: 1, blink: 0, brow: 0, worry: 0, mouth: 'line', mouthOpen: 0, sit: 0, knee: null, crossR: 0, crossL: 0, armR: 0, armL: 0, elbowR: 0, elbowL: 0, talk: 0, shock: 0, bodyYaw: 0, hunch: 0, handR: null, handL: null };
  const place = (p, x, y, z, ry = 0, rx = 0) => { p.root.visible = true; p.root.position.set(x, y, z); p.root.rotation.set(rx, ry, 0); p.root.updateMatrixWorld(true); };
  const bump = (t, c, w) => Math.max(0, 1 - Math.abs(t - c) / w);
  const blinkAt = (tv, seed) => { const q = (tv + seed * 1.37) % 3.3; return bump(q, 0.1, 0.08); };
  const face = (p) => p.point('face');
  const fwdOf = (p) => { const a = p.root.rotation.y; return V(Math.sin(a), 0, Math.cos(a)); };
  const rightOf = (p) => { const a = p.root.rotation.y; return V(-Math.cos(a), 0, Math.sin(a)); };
  const front = (p, d, side = 0, up = 0) => face(p).add(fwdOf(p).multiplyScalar(d)).add(rightOf(p).multiplyScalar(side)).add(V(0, up, 0));
  const rel = (p, d, s = 0, h = 0) => p.point('chest').add(fwdOf(p).multiplyScalar(d)).add(rightOf(p).multiplyScalar(s)).add(V(0, h, 0));
  const walkTo = (p, A, B, u, speed = 9) => { const pos = lv(A, B, u); const d = B.clone().sub(A); place(p, pos.x, pos.y, pos.z, Math.atan2(d.x, d.z)); p.set({ walk: u * speed, walkAmt: 1 }); };
  const TENSE = { brow: 0.45, worry: 0.45, mouth: 'flat' };
  const CALM = { brow: -0.05, mouth: 'line' };
  const JOY = { brow: -0.25, mouth: 'open', mouthOpen: 0.4 };
  const SHOCK = { brow: -0.4, eyeOpen: 1.25, mouth: 'o', mouthOpen: 0.6, shock: 0.6 };
  const stand = (p, x, z, ry, tv, seed, s = {}) => { place(p, x, 0, z, ry); p.set({ blink: blinkAt(tv, seed), ...CALM, ...s }); };
  const kneelAt = (p, x, y, z, ry, tv, seed, s = {}) => { place(p, x, y - 0.25, z, ry); p.set({ sit: 0.55, knee: 1.05, hunch: 0.3, blink: blinkAt(tv, seed), ...CALM, ...s }); };
  const seatAt = (p, x, z, ry, y, tv, seed, s = {}) => { place(p, x, 0, z, ry); p.set({ sit: 1, blink: blinkAt(tv, seed), armR: 0.3, elbowR: 0.9, armL: 0.3, elbowL: 0.9, ...CALM, ...s }); p.sitOn(y); };
  const hold = (a, sa, b, sb, up = 0, bias = 0.5) => { const M = lv(a.point('chest'), b.point('chest'), bias).add(V(0, up, 0)); a.set({ ['hand' + sa]: 'grip' }); b.set({ ['hand' + sb]: 'grip' }); a.reach(sa, M); b.reach(sb, M); return M; };
  const K = {};

  // ---- the open sea ----
  // the liner: bow toward -z; tilt > 0 lifts the stern; sink lowers it
  const liner = (tilt = 0, sink = 0, x = 0, z = 0) => { LN.visible = true; LN.rotation.set(-tilt, 0, 0); LN.position.set(x, -sink, z); LN.updateMatrixWorld(true); };
  const sternTop = () => LN.localToWorld(V(0, 16, LN.userData.L / 2 - 8));
  const boatAt = (b, x, z, ry, tv, amp = 0.4) => floatBoat(b, x, z, ry, tv, amp);
  const inBoat = (p, b, seat, side, faceBow, extraY = 0) => { b.updateMatrixWorld(true); const loc = V(side * 0.42, 0.38 - 0.48 + extraY, b.userData.seats[seat] + 0.1); const w = b.localToWorld(loc); p.root.visible = true; p.root.position.copy(w); p.root.rotation.set(b.rotation.x, b.rotation.y + (faceBow ? Math.PI : 0), b.rotation.z); p.set({ sit: 1 }); p.root.updateMatrixWorld(true); };
  // Joughin in the water: head and shoulders out, treading water
  const inWater = (p, x, z, ry, tv, s = {}, amp = 0.25) => { place(p, x, seaY(x, z, tv, amp) - 1.12, z, ry); p.set({ blink: blinkAt(tv, 4), armR: 0.7 + 0.25 * Math.sin(tv * 2.2), armL: 0.7 + 0.25 * Math.sin(tv * 2.2 + 1.5), elbowR: 0.5, elbowL: 0.5, crossR: -0.3, crossL: -0.3, walk: tv * 1.6, walkAmt: 0.3, ...CALM, ...s }); };
  const floesAt = (c, tv, amp = 0.25) => { floes.visible = true; floes.children.forEach((f, i) => { const p = c.clone().add(f.userData.o); f.position.set(p.x, seaY(p.x, p.z, tv, amp) - 0.15, p.z); f.rotation.y = i * 1.3; }); };
  const chairsAt = (c, tv, amp = 0.25) => { seaChairs.visible = true; seaChairs.children.forEach((ch) => { const p = c.clone().add(ch.userData.o); ch.position.set(p.x, seaY(p.x, p.z, tv, amp) + 0.02, p.z); ch.rotation.set(0.05 * Math.sin(tv + ch.userData.r), ch.userData.r, 0.08 * Math.sin(tv * 1.3 + ch.userData.r)); }); };
  const hideSea = () => { [LN, RS, berg, bergs, floes, colB, seaChairs, splash].forEach((o) => (o.visible = false)); boats.forEach((b) => (b.visible = false)); };
  const splashAt = (c, k, r = 6, hgt = 4) => { splash.visible = k > 0.01 && k < 1; splash.children.forEach((m) => { const o = m.userData.o; m.position.set(c.x + o.x * r * (0.3 + k), c.y + o.y * hgt * Math.sin(Math.PI * k), c.z + o.z * r * (0.3 + k)); m.scale.setScalar(1.2 + k * 1.5); }); };

  // ---- the stern deck (human scale) ----
  // the rail along the rounded stern end: z of the rail at x (ellipse from z = 3 at the sides to SD.END at the centre)
  const zr = (x) => 3.0 + (SD.END - 3.0) * Math.sqrt(Math.max(0, 1 - (x / SD.HALF) ** 2));
  const sternPose = (tilt, endY) => { SP.rotation.set(-tilt, 0, 0); SP.position.set(0, 0, 0); SP.updateMatrixWorld(true); const w = SP.localToWorld(V(0, 0, SD.END)); SP.position.y = endY - w.y; SP.updateMatrixWorld(true); K.tilt = tilt; };
  const SW = (v) => SP.localToWorld(v.clone());
  const JX = 0.55; // where along the end rail he stands
  // standing at the end rail, facing aft (+z), both hands on the rail; the body leans with the deck
  const atRail = (p, tv, s = {}, back = 0.5) => {
    const lf = V(JX, 0, zr(JX) - back); const w = SW(lf); p.root.visible = true; p.root.position.copy(w); p.root.rotation.set(-K.tilt * 0.85, 0, 0); p.root.updateMatrixWorld(true);
    p.set({ blink: blinkAt(tv, 2), hunch: 0.15, ...TENSE, ...s, handR: 'grip', handL: 'grip' });
    const rR = SW(V(JX - 0.24, SD.RAIL_Y + 0.02, zr(JX - 0.24))), rL = SW(V(JX + 0.24, SD.RAIL_Y + 0.02, zr(JX + 0.24)));
    p.reach('R', rR); p.reach('L', rL); K.face = face(p); K.rail = lv(rR, rL, 0.5);
  };
  // the stern camera: in the ship's frame (local offsets), so the deck tilt reads in the picture
  const sCam = (posL, lookW, lens, fstop = 3, extra = {}) => ({ pos: SW(posL), look: lookW, lens, focus: lookW, fstop, ...extra });

  // ---- the boat deck (sets_ep3 makeDeck: rail at x = 4, boats in the davits at x = 5.2) ----
  const B10Z = 2.5;
  const people2Deck = (tv, mode) => {
    // a few passengers waiting further along the deck (life jackets on, calm), a seaman at the davit
    stand(mum2, 2.2, -4.6, Math.PI / 2 - 0.3, tv, 7, { worry: 0.4, brow: 0.2, lookX: 0.2 });
    stand(kid2, 2.0, -4.0, Math.PI / 2 - 0.1, tv, 8, { worry: 0.3 }); hold(mum2, 'L', kid2, 'R', -0.1);
    stand(sm1, 3.3, B10Z - 3.0, Math.PI / 2, tv, 9, { lookY: 0.1 }); sm1.set({ handR: 'grip', handL: 'grip' }); sm1.reach('R', V(3.4, 1.55, B10Z - 3.55)); sm1.reach('L', V(3.4, 1.25, B10Z - 3.55));
  };

  const post = makePost(renderer, W, H);

  // ---------- captions, word cards, lower thirds ----------
  const chunks = []; let cur = [];
  for (const w of words) { cur.push(w); if (cur.length === 3 || /[.,!?:]$/.test(w.w) || /\.\.\.$/.test(w.w)) { chunks.push(cur); cur = []; } }
  if (cur.length) chunks.push(cur);
  const capChunks = chunks.map((c, i) => ({ text: c.map((w) => w.w).join(' '), s: c[0].s + O, e: Math.min((chunks[i + 1] ? chunks[i + 1][0].s : c[c.length - 1].e + 0.6) + O, c[c.length - 1].e + O + 0.9) }));
  const CARDS = [
    [11.0, 12.3, 'APRIL 1912'], [12.36, 13.4, 'NORTH ATLANTIC'], [47.4, 49.5, '-2 °C'], [51.58, 53.2, 'ABOUT 2 HOURS'], [67.42, 68.6, 'THE TWIST'], [70.6, 71.9, 'LIFEBOAT No. 10'],
  ].map(([s, e, text]) => ({ s: s + O, e: e + O, text }));
  const LOWER = [{ s: 7.34 + O, e: 10.9 + O, text: 'CHARLES JOUGHIN', sub: 'CHIEF BAKER, TITANIC' }];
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

  // ===== HOOK "The Titanic sank": at the stern rail, the deck tilted up, close on his face, the lamps behind him
  const hookCast = (tv) => { sternPose(0.36, 14); atRail(joC, tv, { lookY: -0.25, lookX: 0.15, ...TENSE, worry: 0.6 }); sternBoats(tv); };
  const sternBoats = (tv) => sBoats.forEach((b, i) => { boatAt(b, -60 + i * 55, 140 + i * 40, 0.4 + i * 0.5, tv, 0.3); b.userData.row(tv + i, 0.6); });
  const hookCam = () => { const f = K.face; return { pos: SW(V(JX - 0.35, SD.RAIL_Y + 0.75, zr(JX) + 0.95)), look: f.clone().add(V(0, -0.1, 0)), lens: 24, focus: f, fstop: 2.8 }; };
  shot(-1, 1.40, 'stern', 'nightNear', hookCast, () => hookCam(), { zm: { preset: 'pushFace', dolly: 0 } });
  // "right under his feet.": from the water, the great stern high in the air, its lights still on
  shot(1.40, 2.82, 'sea', 'night', (tv) => { liner(0.2, 14); berg.visible = false; boats.slice(0, 3).forEach((b, i) => { boatAt(b, 70 + i * 30, 240 + i * 35, 1.2 + i * 0.3, tv); b.userData.row(tv + i); }); },
    () => { const s = sternTop(); return { pos: V(48, 3, 215), look: s.clone().add(V(0, -12, 0)), lens: 28, focus: s, fstop: 8 }; }, { zm: { preset: 'pullReveal', dolly: -0.12 } });
  // "He stepped off into the freezing sea...": the rail at the water now, he steps over it into the black sea
  const stepOff = (tv, u, a = 0.15, b = 0.75) => {
    const k = ease((u - a) / (b - a)); sternPose(0.4, lerp(1.0, -0.7, ease(u))); sternBoats(tv);
    if (k < 0.35) { atRail(joC, tv, { ...TENSE, worry: 0.6, lookY: -0.4 }, 0.42); }
    else {
      const rail = SW(V(JX, SD.RAIL_Y, zr(JX))); const w0 = rail.clone().add(V(0, -1.0, 0.3)); const w1 = V(rail.x, seaY(rail.x, rail.z + 1.1, tv, 0.25) - 1.12, rail.z + 1.1);
      const kk = ease((k - 0.35) / 0.65); const w = lv(w0, w1, kk); place(joC, w.x, w.y, w.z, 0, lerp(-0.25, 0, kk));
      joC.set({ blink: 0, ...SHOCK, shock: 0.3, armR: lerp(0.9, 1.1, kk), armL: lerp(0.9, 1.1, kk), elbowR: 0.3, elbowL: 0.3, crossR: -0.6, crossL: -0.6, handR: 'open', handL: 'open', walk: tv * 3, walkAmt: 0.5 * (1 - kk) });
    }
    K.face = face(joC);
  };
  shot(2.82, 5.28, 'stern', 'nightNear', (tv, u) => stepOff(tv, u),
    () => { const f = K.face; const r = SW(V(JX, SD.RAIL_Y, zr(JX))); return { pos: V(r.x + 3.2, 1.6, r.z + 2.6), look: lv(r, f, 0.6), lens: 22, focus: f, fstop: 4 }; }, { zm: { preset: 'followFall' } });
  // "and he lived.": first light, in the water, breathing, the overturned boat behind him
  const C0 = V(0, 0, 0);
  const dawnWater = (tv, s = {}) => { inWater(joC, 1.6, 0.6, Math.PI / 2 + 0.5, tv, { lookY: 0.2, ...s }); colB.visible = true; colB.position.set(-2.2, seaY(-2.2, 0, tv, 0.25) - 0.05, 0); colB.rotation.set(0, 0.3, 0.03 * Math.sin(tv)); floesAt(C0, tv); bergs.visible = true; };
  shot(5.28, 7.34, 'sea', 'predawn', (tv) => { dawnWater(tv, { ...JOY, mouthOpen: 0.25, lookY: 0.35 }); colMen(tv, false); },
    () => { const f = face(joC); return { pos: f.clone().add(V(1.2, 0.45, 1.3)), look: f.clone().add(V(-0.2, -0.05, 0)), lens: 24, focus: f, fstop: 3 }; }, { zm: { preset: 'orbitHero', orbit: 18, push: -0.12 } });
  // the men on the overturned boat (living, kneeling on the keel), the cook at the edge
  const colMen = (tv, holding) => {
    colB.updateMatrixWorld(true);
    const ck = colB.localToWorld(V(0.62, 0.0, 0.6)); kneelAt(cook, ck.x, ck.y + 0.18, ck.z, colB.rotation.y + Math.PI / 2, tv, 5, { hunch: 0.5, ...CALM });
    const a = colB.localToWorld(V(-0.1, 0, -1.6)); kneelAt(sm1, a.x, a.y + 0.32, a.z, colB.rotation.y + 1.2, tv, 6, { hunch: 0.4, lookX: 0.2 }); sm1.set({ handR: 'open', handL: 'open' }); sm1.reach('R', colB.localToWorld(V(-0.25, CO.TOP + 0.05, -1.25))); sm1.reach('L', colB.localToWorld(V(0.15, CO.TOP + 0.02, -1.3)));
    const b = colB.localToWorld(V(0.05, 0, -3.0)); kneelAt(sm2, b.x, b.y + 0.3, b.z, colB.rotation.y + 2.2, tv, 7, { hunch: 0.4, lookX: -0.2 }); sm2.set({ handR: 'open', handL: 'open' }); sm2.reach('R', colB.localToWorld(V(-0.2, CO.TOP + 0.02, -2.7))); sm2.reach('L', colB.localToWorld(V(0.25, CO.TOP + 0.0, -2.65)));
    if (!holding) { cook.set({ handR: 'open', handL: 'open' }); cook.reach('R', colB.localToWorld(V(0.45, 0.28, 0.35))); cook.reach('L', colB.localToWorld(V(0.52, 0.3, 0.8))); }
  };
  // "Charles Joughin.": in the galley in his toque, by the open oven, a tray of loaves in his hands
  const trayP = new THREE.Group(); scene.add(trayP); PROPS.push(trayP);
  put(trayP, tmesh(G.box(0.62, 0.03, 0.42), '#6a6a6e', { outline: 0.4 }), 0, 0, 0);
  for (let i = 0; i < 6; i++) put(trayP, tmesh(G.sphere(1, 14, 10), '#c88a48', { outline: 0.4 }), -0.2 + (i % 3) * 0.2, 0.05, -0.1 + Math.floor(i / 3) * 0.2, 0, 0, 0, 0.085, 0.06, 0.09);
  const trayHold = (p, d = 0.42, h = -0.2) => { const c = rel(p, d, 0, h); trayP.visible = true; trayP.position.copy(c); trayP.rotation.set(0, p.root.rotation.y, 0); const r = rightOf(p); p.set({ handR: 'flat', handL: 'flat' }); p.reach('R', c.clone().addScaledVector(r, 0.3).add(V(0, -0.02, 0))); p.reach('L', c.clone().addScaledVector(r, -0.3).add(V(0, -0.02, 0))); };
  const bakersWork = (tv) => {
    stand(bk1, -1.0, -0.65, 0, tv, 3, { hunch: 0.35, lookY: -0.5, ...CALM }); bk1.set({ handR: 'flat', handL: 'flat' }); bk1.reach('R', V(-1.12, 0.96, 0.25 + 0.04 * Math.sin(tv * 5))); bk1.reach('L', V(-0.7, 0.96, 0.3 - 0.04 * Math.sin(tv * 5)));
    stand(bk2, -3.9, 0.5, -Math.PI / 2, tv, 4, { lookY: 0.1, ...CALM }); bk2.set({ handR: 'grip', handL: 'grip' }); bk2.reach('R', V(-4.25, 1.38, 0.2)); bk2.reach('L', V(-4.25, 1.38, 0.8));
  };
  shot(7.34, 8.32, 'galley', 'galley', (tv) => { stand(jo, 0.1, -2.0, 0.35, tv, 1, { ...JOY, mouthOpen: 0.2, lookX: 0.1 }); trayHold(jo); bakersWork(tv); K.face = face(jo); },
    () => { const f = K.face; return { pos: front(jo, 1.25, -0.35, -0.05), look: f.clone().add(V(0, -0.18, 0)), lens: 24, focus: f, fstop: 2.8 }; }, { zm: { preset: 'pushFace', dolly: 0 } });
  // "The chief baker on the Titanic.": the whole galley: three ovens, racks of bread, his bakers at work
  shot(8.32, 11.08, 'galley', 'galley', (tv, u) => { stand(jo, 0.1, -2.0, 0.35 - 0.5 * ease(u), tv, 1, { ...CALM, lookX: 0.2 }); trayHold(jo); bakersWork(tv); K.face = face(jo); },
    () => ({ pos: V(3.4, 1.75, 3.1), look: V(-0.6, 1.1, -1.4), lens: 18, focus: K.face, fstop: 5 }), { zm: { preset: 'pullReveal', dolly: 0, crane: 0 } });
  // "April 1912.": the liner at night under the stars, every porthole lit, a calm black sea
  shot(11.08, 12.36, 'sea', 'night', (tv) => { liner(0, 0, 0, 60 - tv * 9); },
    () => { const p = LN.position; return { pos: p.clone().add(V(-150, 20, -40)), look: p.clone().add(V(0, 14, 10)), lens: 26, focus: p, fstop: 10 }; }, { zm: { preset: 'drift' } });
  // "Just before midnight,": along the bow in the dark, a pale shape ahead in the water
  shot(12.36, 13.48, 'sea', 'night', (tv, u) => { liner(0, 0, 0, 60 - tv * 9); berg.visible = true; const bw = LN.localToWorld(V(0, 0, -LN.userData.L / 2)); berg.position.set(bw.x + 20, 0, bw.z - 72 + 22 * u); berg.rotation.y = 0.6; K.berg = berg.position.clone(); },
    () => { const b = LN.localToWorld(V(0, 12, -LN.userData.L / 2 + 10)); return { pos: b.clone().add(V(60, -2, -135)), look: lv(b, K.berg.clone().add(V(0, 6, 0)), 0.5), lens: 26, focus: K.berg, fstop: 8 }; }, { zm: { preset: 'craneDown', crane: -0.15 } });
  // "the ship hits an iceberg.": low by the water, the ice scraping down the side, spray
  shot(13.48, 15.60, 'sea', 'night', (tv, u) => { liner(0, 0, 0, 60 - tv * 9); berg.visible = true; const bz = LN.position.z - 110 + 120 * u; berg.position.set(17, 0, bz); berg.rotation.y = 0.6; splashAt(V(13, 0, bz - 4), clamp01(u * 1.6), 7, 6); K.b = V(14, 6, bz); },
    () => ({ pos: K.b.clone().add(V(36, 3, 44)), look: K.b.clone().add(V(-4, 2, -6)), lens: 22, focus: K.b, fstop: 8, shake: 0.006 }), { zm: { preset: 'whipTo' } });
  // "Joughin is off duty, in his bunk.": asleep in the lower bunk, the cabin lamp low
  const inBunk = (tv, s = {}) => { place(joC, CB.BUNK.x, CB.BUNK.y + 0.12, 0.9, 0, -Math.PI / 2); joC.set({ eyeOpen: 0.05, ...CALM, armR: 0.15, armL: 0.15, elbowR: 0.4, elbowL: 0.4, ...s }); K.face = face(joC); };
  shot(15.60, 17.72, 'cabin', 'cabinDark', (tv, u) => inBunk(tv, { eyeOpen: u > 0.6 ? 1 : 0.05, brow: u > 0.6 ? 0.3 : 0 }),
    () => { const f = K.face; return { pos: f.clone().add(V(0.95, 0.35, 0.55)), look: f, lens: 24, focus: f, fstop: 2.6 }; }, { zm: { preset: 'pushFace', dolly: 0 } });
  // "He gets up...": he sits up on the edge of the bunk
  shot(17.72, 18.60, 'cabin', 'cabin', (tv, u) => { seatAt(joC, CB.BUNK.x + 0.2, 0.2, Math.PI / 2, CB.BUNK.y, tv, 2, { hunch: 0.35, ...TENSE, lookX: 0.2 }); joC.set({ handR: 'flat', handL: 'flat' }); joC.reach('R', V(CB.BUNK.x + 0.28, CB.BUNK.y + 0.02, 0.62)); joC.reach('L', V(CB.BUNK.x + 0.28, CB.BUNK.y + 0.02, -0.2)); K.face = face(joC); },
    () => { const f = K.face; return { pos: V(1.2, 1.05, 1.15), look: f.clone().add(V(0, -0.25, 0)), lens: 22, focus: f, fstop: 3 }; }, { zm: { preset: 'craneUp', dolly: 0, crane: 0.1 } });
  // "and goes to work.": back in the galley, he strides in through the door, his bakers look up
  shot(18.60, 20.14, 'galley', 'galley', (tv, u) => { walkTo(jo, V(3.9, 0, 2.4), V(2.0, 0, 0.9), u, 7); jo.set({ ...CALM, brow: 0.2, lookX: -0.2 }); bakersWork(tv); bk1.set({ lookY: 0.1, lookX: 0.4 }); K.face = face(jo); },
    () => { const f = K.face; return { pos: f.clone().add(V(-2.0, 0.1, 1.6)), look: f.clone().add(V(0, -0.3, 0)), lens: 22, focus: f, fstop: 3.5 }; }, { zm: { preset: 'slideFaces' } });
  // "He sends his bakers up": he hands a full bread basket across to a baker; four hands on the basket
  const handOver = (tv, u) => {
    const B = V(2.05, 1.02 + 0.06 * ease(u), 0.2); const bs = GU.basket; bs.position.copy(B);
    stand(jo, 2.05, -0.38, 0, tv, 1, { ...CALM, brow: 0.25, mouth: 'open', mouthOpen: 0.3, talk: tv, lookY: -0.05 }); stand(bk1, 2.05, 0.78, Math.PI, tv, 3, { ...CALM, lookY: 0.05 });
    jo.set({ handR: 'grip', handL: 'grip' }); bk1.set({ handR: 'grip', handL: 'grip' });
    jo.reach('R', B.clone().add(V(-0.32, 0.17, -0.09))); jo.reach('L', B.clone().add(V(0.32, 0.17, -0.09)));
    bk1.reach('R', B.clone().add(V(0.32, 0.17, 0.09))); bk1.reach('L', B.clone().add(V(-0.32, 0.17, 0.09)));
    stand(bk2, -3.9, 0.5, -Math.PI / 2, tv, 4); bk2.set({ handR: 'grip', handL: 'grip' }); bk2.reach('R', V(-4.25, 1.38, 0.2)); bk2.reach('L', V(-4.25, 1.38, 0.8));
    K.face = face(jo); K.b = B;
  };
  shot(20.14, 21.50, 'galley', 'galley', (tv, u) => handOver(tv, u),
    () => { const b = K.b; return { pos: b.clone().add(V(1.5, 0.35, 0.45)), look: lv(b, K.face, 0.45), lens: 24, focus: b, fstop: 3 }; }, { zm: { preset: 'pushFace', dolly: 0 } });
  // "with bread for the lifeboats.": on the boat deck at night, a baker stows loaves in a lifeboat
  const bread = new THREE.Group(); scene.add(bread); PROPS.push(bread);
  for (let i = 0; i < 5; i++) put(bread, tmesh(G.sphere(1, 14, 10), '#c88a48', { outline: 0.4 }), (i % 3) * 0.14 - 0.14, Math.floor(i / 3) * 0.07, (i % 2) * 0.1, 0, i, 0, 0.11, 0.07, 0.13);
  shot(21.50, 23.44, 'deck', 'nightNear', (tv, u) => {
    const b = dk.davBoats[0]; const tgt = b.localToWorld(V(-0.4, 0.62, 0.4)); stand(bk2, 3.45, b.position.z + 0.4, Math.PI / 2, tv, 4, { hunch: 0.35, lookY: -0.35, ...CALM });
    const hp = lv(rel(bk2, 0.3, 0, -0.1), tgt, ease(u)); bread.visible = true; bread.position.copy(hp).add(V(0, -0.05, 0)); bk2.set({ handR: 'grip', handL: 'grip' }); bk2.reach('R', hp.clone().add(V(0, 0.02, 0.17))); bk2.reach('L', hp.clone().add(V(0, 0.02, -0.17)));
    stand(bk1, 2.4, b.position.z + 1.6, Math.PI / 2 + 0.6, tv, 3, { lookX: -0.3 }); GU.basket.visible = false; people2Deck(tv); K.face = face(bk2); K.h = hp;
  }, () => ({ pos: K.h.clone().add(V(-2.6, 1.0, 3.3)), look: lv(K.h, K.face, 0.4), lens: 20, focus: K.h, fstop: 4 }), { zm: { preset: 'pullReveal', dolly: -0.1 } });
  // "He helps women and children": a mother already in the boat, he holds her hand over the rail
  const boardB10 = (tv, k = 0) => {
    const b = B10; b.updateMatrixWorld(true);
    inBoat(mum, b, 2, -1, true); mum.set({ blink: blinkAt(tv, 5), worry: 0.5, brow: 0.3, lookY: 0.25, lookX: -0.2 });
    inBoat(kid, b, 1, -1, true); kid.set({ blink: blinkAt(tv, 6), worry: 0.4, lookY: 0.3 });
    inBoat(mum2, b, 3, 1, true); mum2.set({ blink: blinkAt(tv, 7), worry: 0.3, lookX: -0.3 });
  };
  shot(23.44, 24.98, 'deck', 'nightNear', (tv, u) => { boardB10(tv); stand(joC, 3.62, mum.root.position.z + 0.15, Math.PI / 2, tv, 1, { hunch: 0.3, ...CALM, brow: 0.2, lookY: -0.3, mouth: 'open', mouthOpen: 0.2 }); const M = hold(joC, 'R', mum, 'L', 0.1, 0.55); K.h = M; K.face = face(joC); },
    () => ({ pos: K.h.clone().add(V(0.9, 1.1, -1.7)), look: lv(K.h, K.face, 0.35), lens: 22, focus: K.h, fstop: 3 }), { zm: { preset: 'slideFaces' } });
  // "into the boats.": wider: the boat full of women and children, he holds the girl's hand as she settles
  shot(24.98, 26.38, 'deck', 'nightNear', (tv, u) => { boardB10(tv); stand(joC, 3.62, kid.root.position.z + 0.1, Math.PI / 2, tv, 1, { hunch: 0.35, ...JOY, mouthOpen: 0.2, lookY: -0.35 }); hold(joC, 'R', kid, 'L', 0.1, 0.55); people2Deck(tv); K.face = face(joC); },
    () => { const f = K.face; return { pos: f.clone().add(V(-2.2, 0.9, 3.4)), look: f.clone().add(V(0.9, -0.6, 0)), lens: 20, focus: f, fstop: 5 }; }, { zm: { preset: 'craneUp', dolly: 0, crane: 0.12 } });
  // "Then he goes back to his cabin...": he sits down at the little table, alone
  const atTable = (tv, k, s = {}) => {
    seatAt(joC, CB.CHAIR.x, CB.CHAIR.z, Math.PI, CB.CHAIR.y, tv, 2, { hunch: 0.25, ...CALM, ...s });
    const g0 = CB.GLASS.clone(), g1 = front(joC, 0.12, 0.0, -0.21); const gp = lv(g0, g1, ease(k)); CU.glass.position.copy(gp);
    joC.set({ handR: 'grip', handL: 'flat' }); joC.reach('R', gp.clone().add(V(0, 0.05, 0))); joC.reach('L', V(CB.TABLE.x - 0.18, CB.TABLE.y + 0.03, CB.TABLE.z + 0.12)); K.face = face(joC); K.g = gp;
  };
  shot(26.38, 27.92, 'cabin', 'cabin', (tv, u) => atTable(tv, 0, { lookY: -0.3, worry: 0.3 }),
    () => { const f = K.face; return { pos: V(-0.4, 1.45, -1.05), look: f.clone().add(V(0, -0.2, 0)), lens: 20, focus: f, fstop: 3 }; }, { zm: { preset: 'drift' } });
  // "and has a drink.": close, the glass comes up
  shot(27.92, 29.02, 'cabin', 'cabin', (tv, u) => { CU.glass.position.copy(CB.GLASS); atTable(tv, clamp01(u * 1.4), { lookY: -0.1, eyeOpen: 0.8 }); },
    () => { const f = K.face; return { pos: f.clone().add(V(0.55, -0.05, -0.75)), look: lv(f, K.g, 0.4), lens: 26, focus: f, fstop: 2.4 }; }, { zm: { preset: 'pushFace', dolly: 0 } });
  // "The ship is going down.": from afar, the bow under, the stern lifting, lifeboats rowing away
  shot(29.02, 31.18, 'sea', 'night', (tv, u) => { liner(lerp(0.06, 0.1, u), lerp(6, 8, u)); boats.slice(0, 4).forEach((b, i) => { boatAt(b, 60 + i * 26, 120 + i * 30 + (tv - 29) * 2, 1.0 + i * 0.3, tv); b.userData.row(tv + i); }); bergs.visible = true; },
    () => ({ pos: V(95, 10, 285), look: V(0, 10, 50), lens: 28, focus: V(0, 8, 0), fstop: 10 }), { zm: { preset: 'pullReveal', dolly: -0.12 } });
  // "He throws deck chairs into the sea,": he heaves a deck chair over the rail
  const throwChair = (tv, u) => {
    const z = -7.0; dk.davBoats[0].visible = false; stand(joC, 3.32, z, Math.PI / 2, tv, 1, { ...TENSE, brow: 0.3, mouth: 'flat', lookY: 0.1 });
    const k = ease((u - 0.55) / 0.4); const c0 = V(3.95, 1.32 + 0.15 * ease(u / 0.55), z), c1 = V(7.5, -6, z + 1.2);
    const c = k > 0 ? lv(c0, c1, k).add(V(0, Math.sin(Math.PI * k) * 1.2, 0)) : c0; deckChair.visible = true; deckChair.position.copy(c); deckChair.rotation.set(-0.3 - 2 * k, Math.PI / 2, 0.2 * k);
    if (k < 0.25) { joC.set({ handR: 'grip', handL: 'grip' }); joC.reach('R', c.clone().add(V(-0.12, 0.08, 0.3))); joC.reach('L', c.clone().add(V(-0.12, 0.08, -0.3))); }
    else joC.set({ armR: 1.3, armL: 1.3, elbowR: 0.2, elbowL: 0.2, handR: 'open', handL: 'open' });
    for (let i = 0; i < 2; i++) { /* chairs already thrown, floating far below */ }
    K.face = face(joC); K.c = c;
  };
  shot(31.18, 32.82, 'deck', 'nightNear', (tv, u) => { throwChair(tv, u); people2Deck(tv); },
    () => { const f = K.face; return { pos: f.clone().add(V(-1.6, 0.35, 2.6)), look: lv(f, K.c, 0.4), lens: 22, focus: f, fstop: 3.5 }; }, { zm: { preset: 'orbitHero', orbit: 14, push: -0.1 } });
  // "so people have something to float on.": looking down the black hull, chairs floating on the water far below
  const chairsBelow = new THREE.Group(); dk.group.add(chairsBelow); for (let i = 0; i < 5; i++) { const c = makeChair(0.8); c.userData.o = V(6 + (i % 3) * 2.2, 0, -10.5 + i * 1.8); c.userData.r = i * 1.7; chairsBelow.add(c); }
  shot(32.82, 35.12, 'deck', 'nightNear', (tv, u) => {
    chairsBelow.visible = true; chairsBelow.children.forEach((c) => { const o = c.userData.o; c.position.set(o.x, -18 + seaY(o.x, o.z, tv, 0.3) + 0.05, o.z); c.rotation.set(0.05 * Math.sin(tv + c.userData.r), c.userData.r, 0.06 * Math.sin(tv * 1.2 + c.userData.r)); });
    const k = clamp01(u * 1.2); dk.davBoats[0].visible = false; deckChair.visible = k < 1; deckChair.position.set(8.0, lerp(-4, -17.9, ease(k)), -6.4); deckChair.rotation.set(-2.4 + k * 2.4, Math.PI / 2 + k, 0);
    stand(joC, 3.5, -7.0, Math.PI / 2, tv, 1, { hunch: 0.25, lookY: -0.6, ...CALM, worry: 0.4 }); joC.set({ handR: 'grip', handL: 'grip' }); joC.reach('R', V(4.0, 1.12, -6.75)); joC.reach('L', V(4.0, 1.12, -7.25)); K.face = face(joC);
  }, () => ({ pos: V(17, -15.9, 2.0), look: V(9.6, -16.9, -7.5), lens: 22, focus: V(8, -17.5, -7), fstop: 6 }), { zm: { preset: 'drift' } });
  // "Then he climbs to the very back of the ship.": up the sloping stern deck toward the end rail
  shot(35.12, 37.78, 'stern', 'nightNear', (tv, u) => {
    sternPose(0.2, 17); sternBoats(tv);
    const a = V(JX - 0.4, 0, zr(JX) - 4.5), b = V(JX, 0, zr(JX) - 0.5); const p = lv(a, b, ease(u)); const w = SW(p);
    joC.root.visible = true; joC.root.position.copy(w); joC.root.rotation.set(-0.2 * 0.85, Math.atan2(b.x - a.x, b.z - a.z), 0); joC.set({ walk: u * 9, walkAmt: 1 - ease((u - 0.8) / 0.2), hunch: 0.3, ...TENSE, lookY: 0.2 });
    if (u > 0.85) { joC.set({ handR: 'grip' }); joC.reach('R', SW(V(JX - 0.24, SD.RAIL_Y + 0.02, zr(JX - 0.24)))); }
    K.face = face(joC);
  }, () => { const f = K.face; return { pos: SW(V(JX + 1.6, 0.35, zr(JX) - 1.2)), look: f.clone().add(V(0, -0.2, 0)), lens: 20, focus: f, fstop: 3.5 }; }, { zm: { preset: 'groundLookUp' } });
  // "The stern rises high into the air.": far, from the water, the stern climbing against the stars
  shot(37.78, 40.02, 'sea', 'night', (tv, u) => { liner(lerp(0.12, 0.3, ease(u)), lerp(10, 22, ease(u))); boats.slice(0, 3).forEach((b, i) => { boatAt(b, 50 + i * 30, 200 + i * 30, 1.2 + i * 0.3, tv); b.userData.row(tv + i); }); bergs.visible = true; },
    () => { const s = sternTop(); return { pos: V(80, 3, 290), look: s.clone().add(V(0, -18, -30)), lens: 26, focus: s, fstop: 10 }; }, { zm: { preset: 'craneUp', dolly: 0, crane: 0.12 } });
  // "He holds on to the rail.": tight on his hands on the rail, the deck steep, the sea far below
  shot(40.02, 42.02, 'stern', 'nightNear', (tv) => { sternPose(0.42, 16); sternBoats(tv); atRail(joC, tv, { lookY: -0.5, worry: 0.7 }); },
    () => { const r = K.rail; return { pos: SW(V(JX + 0.9, SD.RAIL_Y + 0.55, zr(JX) + 0.7)), look: lv(r, K.face, 0.35), lens: 24, focus: r, fstop: 2.8 }; }, { zm: { preset: 'pushFace', dolly: 0 } });
  // "And as the ship slides under...": from far, the last of the stern sliding down into the sea
  shot(42.02, 43.68, 'sea', 'night', (tv, u) => { liner(0.32, lerp(26, 46, ease(u))); boats.slice(0, 3).forEach((b, i) => { boatAt(b, 50 + i * 30, 200 + i * 30, 1.2 + i * 0.3, tv); }); bergs.visible = true; },
    () => { const s = sternTop(); return { pos: V(70, 4, 255), look: V(s.x, Math.max(6, s.y - 10), s.z), lens: 28, focus: s, fstop: 10 }; }, { zm: { preset: 'pullReveal', dolly: -0.1 } });
  // "he steps off.": side, low by the water: the rail meets the sea and he steps over into it
  shot(43.68, 44.92, 'stern', 'nightNear', (tv, u) => stepOff(tv, u, 0.0, 0.85),
    () => { const f = K.face; const r = SW(V(JX, SD.RAIL_Y, zr(JX))); return { pos: V(r.x - 2.4, 0.9, r.z + 2.4), look: lv(r, f, 0.7), lens: 22, focus: f, fstop: 3.5 }; }, { zm: { preset: 'rushAtLens', push: 0.3, dolly: 0.08 } });
  // "He says his head barely got wet.": calm, head up out of the black water, his hair dry
  const nightWater = (tv, s = {}) => { inWater(joC, 0, 0, Math.PI - 0.4, tv, { ...s }); floesAt(C0, tv); chairsAt(C0, tv); boats.slice(1, 4).forEach((b, i) => { boatAt(b, -80 + i * 50, -140 - i * 40, 0.8 + i * 0.4, tv); }); };
  shot(44.92, 47.40, 'sea', 'nightWater', (tv) => nightWater(tv, { ...CALM, lookY: 0.2, brow: 0.2, mouth: 'open', mouthOpen: 0.15 }),
    () => { const f = face(joC); return { pos: f.clone().add(V(-0.45, 0.12, -1.05)), look: f, lens: 26, focus: f, fstop: 2.4 }; }, { zm: { preset: 'pushFace' } });
  // "The water is below freezing.": wide and high: one small figure in the black water, ice all around
  shot(47.40, 49.64, 'sea', 'nightWater', (tv) => nightWater(tv, { ...TENSE, worry: 0.6 }),
    () => { const f = face(joC); return { pos: f.clone().add(V(2.0, 1.6, -2.8)), look: f.clone().add(V(0, 0.1, 0)), lens: 22, focus: f, fstop: 5 }; }, { zm: { preset: 'pullReveal', dolly: -0.15 } });
  // "And he swims, and treads water...": side on, his arms working, the floes drifting past
  shot(49.64, 51.58, 'sea', 'nightWater', (tv) => nightWater(tv, { ...TENSE, worry: 0.5, armR: 0.9 + 0.3 * Math.sin(tv * 3), armL: 0.9 + 0.3 * Math.sin(tv * 3 + 1.6) }),
    () => { const f = face(joC); return { pos: f.clone().add(V(1.6, 0.25, -0.6)), look: f.clone().add(V(0, -0.15, 0)), lens: 24, focus: f, fstop: 3 }; }, { zm: { preset: 'slideFaces' } });
  // "for about two hours.": the camera rises away above him, the dark sea, a far lantern
  shot(51.58, 53.24, 'sea', 'nightWater', (tv) => nightWater(tv, { ...CALM, eyeOpen: 0.7, worry: 0.6 }),
    () => { const f = face(joC); return { pos: f.clone().add(V(-2.2, 3.0, -3.2)), look: f, lens: 22, focus: f, fstop: 5 }; }, { zm: { preset: 'craneUp', dolly: 0, crane: 0.15 } });
  // "As the sky gets light,": the first pink on the horizon, him small in the water
  shot(53.24, 54.66, 'sea', 'predawn', (tv) => { inWater(joC, 0, 0, Math.PI + 0.8, tv, { ...CALM, lookY: 0.15 }); floesAt(C0, tv); bergs.visible = true; },
    () => { const f = face(joC); return { pos: f.clone().add(V(2.6, 0.7, 3.4)), look: f.clone().add(V(-2, 0.6, -6)), lens: 22, focus: f, fstop: 6 }; }, { zm: { preset: 'drift' } });
  // "he finds an upside-down lifeboat.": the overturned boat, a few men kneeling on its keel; he swims up to it
  shot(54.66, 56.82, 'sea', 'predawn', (tv, u) => { colB.visible = true; colB.position.set(-2.2, seaY(-2.2, 0, tv, 0.25) - 0.05, 0); colB.rotation.set(0, 0.3, 0.03 * Math.sin(tv)); colMen(tv, false); inWater(joC, lerp(4.2, 2.1, ease(u)), lerp(1.6, 0.9, ease(u)), -Math.PI / 2 - 0.3, tv, { ...TENSE, lookY: 0.15 }); floesAt(C0, tv); bergs.visible = true; K.face = face(joC); },
    () => { const c = colB.position.clone().add(V(0, 0.6, 0)); return { pos: V(5.4, 1.4, 5.2), look: lv(c, K.face, 0.5), lens: 22, focus: c, fstop: 5 }; }, { zm: { preset: 'slideFaces' } });
  // "A cook he knows holds his hand.": the cook leans down from the keel; their hands lock
  const handHold = (tv) => { colB.visible = true; colB.position.set(-2.2, seaY(-2.2, 0, tv, 0.25) - 0.05, 0); colB.rotation.set(0, 0.3, 0); colMen(tv, true); inWater(joC, -0.55, 0.85, -Math.PI / 2 - 0.3, tv, { ...CALM, brow: 0.2, lookY: 0.35, lookX: 0.1 }); cook.set({ hunch: 0.6, lookY: -0.4, ...JOY, mouthOpen: 0.2 }); const M = hold(cook, 'R', joC, 'R', 0.0, 0.5); cook.set({ handL: 'open' }); cook.reach('L', colB.localToWorld(V(0.52, 0.3, 0.8))); K.h = M; K.face = face(joC); K.cf = face(cook); floesAt(C0, tv); };
  shot(56.82, 58.90, 'sea', 'dawnNear', (tv) => handHold(tv),
    () => { const h = K.h; return { pos: h.clone().add(V(0.4, 0.35, 1.5)), look: lv(h, lv(K.face, K.cf, 0.5), 0.4), lens: 22, focus: h, fstop: 3 }; }, { zm: { preset: 'pushFace' } });
  // "Then another boat takes him in.": in a lifeboat now, a blanket round him, a seaman's hand on his shoulder
  const blanket = new THREE.Group(); scene.add(blanket); PROPS.push(blanket);
  put(blanket, tmesh(G.torus(0.19, 0.075), '#8a7a62', { outline: 0.5 }), 0, 0.1, -0.02, Math.PI / 2, 0, 0, 1.15, 1, 1); put(blanket, tmesh(G.sphere(0.24, 16, 12), '#8a7a62', { outline: 0.5 }), 0, -0.05, -0.12, 0, 0, 0, 1.0, 1.1, 0.45);
  const wrap = (p) => { const c = p.point('chest'); blanket.visible = true; blanket.position.copy(c); blanket.rotation.set(0, p.root.rotation.y, 0); };
  const rowIn = (tv) => { const b = boats[0]; boatAt(b, 0, 0, 0.6, tv, 0.25); b.userData.row(tv, 0.8); inBoat(joC, b, 3, 1, true); joC.set({ blink: blinkAt(tv, 2), ...CALM, eyeOpen: 0.8, lookY: 0.05, hunch: 0.35, armR: 0.35, elbowR: 1.4, armL: 0.35, elbowL: 1.4, crossR: 0.6, crossL: 0.6 }); wrap(joC);
    inBoat(sm2, b, 3, -1, true); sm2.set({ ...CALM, lookX: -0.4, handR: 'open' }); sm2.reach('R', joC.point('chest').addScaledVector(rightOf(joC), -0.14).add(V(0, 0.2, 0))); K.face = face(joC); K.b = b.position.clone(); floesAt(V(0, 0, 0), tv); bergs.visible = true; };
  shot(58.90, 61.22, 'sea', 'dawn', (tv) => rowIn(tv),
    () => { const f = K.face; return { pos: f.clone().add(V(1.5, 1.6, -2.4)), look: f.clone().add(V(0, -0.15, 0)), lens: 22, focus: f, fstop: 3.5 }; }, { zm: { preset: 'craneDown', crane: -0.12 } });
  // "At dawn, a rescue ship arrives.": wide: the grey one-funnel ship among pink icebergs, the boats rowing to her
  shot(61.22, 63.84, 'sea', 'dawn', (tv) => { RS.visible = true; RS.position.set(60, 0, -300); RS.rotation.set(0, 1.25, 0); bergs.visible = true; boats.forEach((b, i) => { boatAt(b, -40 + i * 26 + (tv - 61) * 2, -60 - i * 28 - (tv - 61) * 3, 0.9, tv); b.userData.row(tv + i); }); },
    () => ({ pos: V(-60, 14, 90), look: V(40, 10, -260), lens: 24, focus: V(40, 10, -260), fstop: 10 }), { zm: { preset: 'pullReveal', dolly: -0.12 } });
  // "His feet are swollen.": on the rescue ship's deck, a blanket round him; a steward wraps his feet in a towel
  const towel = new THREE.Group(); scene.add(towel); PROPS.push(towel); put(towel, tmesh(rbox(0.36, 0.12, 0.3, 0.04), '#f2efe6', { outline: 0.5 }), 0, 0, 0);
  const onDeckDawn = (tv, s = {}) => { seatAt(joC, -3.72, -3.5, Math.PI / 2, 0.49, tv, 2, { ...CALM, hunch: 0.25, armR: 0.35, elbowR: 1.4, armL: 0.35, elbowL: 1.4, crossR: 0.6, crossL: 0.6, ...s }); wrap(joC);
    const ft = joC.root.position.clone().addScaledVector(fwdOf(joC), 0.62); ft.y = 0.1; towel.visible = true; towel.position.copy(ft); towel.rotation.y = joC.root.rotation.y;
    kneelAt(cook, ft.x + 0.55, 0, ft.z + 0.25, -Math.PI / 2 - 0.2, tv, 5, { hunch: 0.55, lookY: -0.4, ...CALM }); cook.set({ handR: 'flat', handL: 'flat' }); cook.reach('R', ft.clone().add(V(0.02, 0.07, 0.13))); cook.reach('L', ft.clone().add(V(0.02, 0.07, -0.13)));
    K.face = face(joC); K.ft = ft; };
  shot(63.84, 65.52, 'deck', 'dawnNear', (tv) => onDeckDawn(tv, { lookY: -0.45, worry: 0.4 }),
    () => { const f = K.face; return { pos: lv(K.ft, f, 0.5).add(V(1.5, 0.4, -1.5)), look: lv(K.ft, f, 0.45), lens: 22, focus: f, fstop: 3 }; }, { zm: { preset: 'pushFace' } });
  // "But he is alive.": he lifts his face to the sunrise and smiles
  shot(65.52, 67.42, 'deck', 'dawnNear', (tv) => onDeckDawn(tv, { ...JOY, mouthOpen: 0.25, lookY: 0.25, lookX: 0.1 }),
    () => { const f = K.face; return { pos: f.clone().add(V(1.3, 0.1, -0.9)), look: f.clone().add(V(0, -0.1, 0)), lens: 24, focus: f, fstop: 2.8 }; }, { zm: { preset: 'craneUp', dolly: 0, crane: 0.1 } });
  // "And the twist?": back to that night on the boat deck, tight on his face
  shot(67.42, 68.66, 'deck', 'nightNear', (tv) => { boardB10(tv); stand(joC, 3.0, B10Z + 0.3, Math.PI / 2 - 0.5, tv, 1, { ...CALM, brow: 0.3, lookX: 0.2 }); K.face = face(joC); },
    () => { const f = K.face; return { pos: front(joC, 0.75, 0.1, 0.02), look: f, lens: 28, focus: f, fstop: 2.2 }; }, { zm: { preset: 'crashFace', dolly: 0 } });
  // "He was put in charge of a lifeboat.": the officer points him to the boat
  shot(68.66, 70.68, 'deck', 'nightNear', (tv) => { boardB10(tv); stand(joC, 3.0, B10Z + 0.3, -0.49, tv, 1, { ...CALM, brow: 0.2, lookY: 0.1 }); stand(off, 2.3, B10Z + 1.6, 2.65, tv, 6, { mouth: 'open', talk: tv, brow: 0.3, armR: 1.4, elbowR: 0.1, crossR: -0.4, handR: 'point' }); K.face = lv(face(joC), face(off), 0.5); people2Deck(tv); },
    () => { const f = K.face; return { pos: f.clone().add(V(-2.1, 0.3, -1.1)), look: f.clone().add(V(0.2, -0.2, 0)), lens: 22, focus: f, fstop: 3.5 }; }, { zm: { preset: 'orbitHero', orbit: 14, push: -0.1 } });
  // "Number ten.": the bow of the boat with its small painted number, the women aboard
  shot(70.68, 71.92, 'deck', 'nightNear', (tv) => { boardB10(tv); B10.updateMatrixWorld(true); K.n = B10.localToWorld(num.position.clone()); },
    () => { const n = K.n; return { pos: n.clone().add(V(-2.3, 0.55, 1.0)), look: n.clone().add(V(0, 0.15, 0.5)), lens: 28, focus: n, fstop: 3.5 }; }, { zm: { preset: 'pushFace', dolly: 0 } });
  // "And he stayed on the ship.": the boat lowered away; he stays at the rail and waves it off
  shot(71.92, 73.92, 'deck', 'nightNear', (tv, u) => {
    const y0 = B10.position.y; B10.position.y = 1.0 - 3.5 * ease(u); B10.updateMatrixWorld(true); boardB10(tv); mum.set({ lookY: 0.5, lookX: -0.4 }); kid.set({ lookY: 0.5 });
    stand(joC, 3.55, B10Z, Math.PI / 2, tv, 1, { ...CALM, lookY: -0.45, brow: 0.2, armR: 2.2 + 0.2 * Math.sin(tv * 7), elbowR: 0.5, crossR: -0.2, handR: 'open' }); joC.set({ handL: 'grip' }); joC.reach('L', V(4.0, 1.12, B10Z - 0.4)); K.face = face(joC); K.b = B10.position.clone();
  }, () => { const f = K.face; return { pos: f.clone().add(V(-2.4, 1.4, 3.6)), look: lv(f, K.b, 0.4), lens: 20, focus: f, fstop: 5 }; }, { zm: { preset: 'pullReveal', dolly: -0.12 } });
  // "Would you have stayed?": close on him at the rail, the boat gone below
  shot(73.92, 76.16, 'deck', 'nightNear', (tv) => { B10.visible = false; stand(joC, 3.55, B10Z, Math.PI / 2 - 0.25, tv, 1, { ...CALM, lookY: -0.2, lookX: 0.35 }); joC.set({ handL: 'grip', handR: 'grip' }); joC.reach('L', V(4.0, 1.12, B10Z - 0.35)); joC.reach('R', V(4.0, 1.12, B10Z + 0.35)); K.face = face(joC); },
    () => { const f = K.face; return { pos: front(joC, 0.95, -0.25, 0.05), look: f, lens: 26, focus: f, fstop: 2.4 }; }, { zm: { preset: 'drift' } });
  // "Tell me below.": far out: the ship's lights on the dark sea, the boats around her
  shot(76.16, 78.26, 'sea', 'night', (tv) => { liner(0.04, 3); boats.slice(0, 4).forEach((b, i) => { boatAt(b, 50 + i * 28, 110 + i * 26, 1.0 + i * 0.3, tv); b.userData.row(tv + i); }); bergs.visible = true; },
    () => ({ pos: V(110, 10, 235), look: V(0, 14, 0), lens: 26, focus: V(0, 10, 0), fstop: 10 }), { zm: { preset: 'craneUp', dolly: 0, crane: 0.15 } });
  // "Because this is the true story of...": back at the stern rail, blending into the hook framing (loop)
  const ENDK0 = 78.26;
  shot(78.26, 80.51, 'stern', 'nightNear', (tv) => hookCast(tv),
    (tv) => { const h = hookCam(), w = ease(clamp01((tv - ENDK0) / 1.6)); const f = K.face; const a = { pos: SW(V(JX + 2.4, SD.RAIL_Y + 1.6, zr(JX) + 3.2)), look: f.clone().add(V(0, -0.3, 0)) }; return { pos: lv(a.pos, h.pos, w), look: lv(a.look, h.look, w), lens: lerp(20, 24, w), focus: f, fstop: 2.8 }; }, { zm: 'still' });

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
    if (Lt.sky) { const u = sky.userData.u; u.uLow.value.set(Lt.sky[0]); u.uMid.value.set(Lt.sky[1]); u.uTop.value.set(Lt.sky[2]); u.uSun.value.set(...(Lt.sun || [0.3, 0.25, -1])).normalize(); u.uSunAmt.value = Lt.stars ? 0 : 1; }
    if (Lt.sea) OCEANS.forEach((o) => o.userData.preset(Lt.sea));
    stars.visible = !!Lt.stars; dk.stars.visible = false;
    renderer.setClearColor(new THREE.Color(Lt.clear || Lt.fog));
  }

  function renderAt(t) {
    const tv = t - O;
    globalThis.__renderT = t.toFixed(2);
    const si = Math.max(0, S.findIndex((s) => tv >= s.s && tv < s.e));
    const sh = S[si];
    const u = clamp01((tv - Math.max(sh.s, -O)) / (sh.e - Math.max(sh.s, -O)));
    Object.values(SETS).forEach((g) => { g.visible = false; }); SETS[sh.set].visible = true;
    Object.values(PEOPLE).forEach((p) => { p.root.visible = false; p.root.position.set(0, 0, 0); p.root.rotation.set(0, 0, 0); p.touches = []; p.set({ ...DEF }); });
    PROPS.forEach((p) => { p.visible = false; });
    hideSea(); chairsBelow.visible = false; dk.davBoats[0].visible = true; B10.visible = true; B10.position.y = 1.0; GU.basket.visible = true; GU.basket.position.copy(GA.BASKET); CU.glass.position.copy(CB.GLASS);
    for (const oc of OCEANS) { oc.userData.u.uTime.value = tv; oc.userData.u.uAmp.value = 0.4; }
    sOcean.userData.u.uAmp.value = 0.25; ocean.userData.u.uAmp.value = sh.set === 'sea' ? 0.25 : 0.4;
    applyLight(typeof sh.light === 'function' ? sh.light(tv) : sh.light);
    sh.cast(tv, u);
    oceanHoles(ocean, boats); oceanHoles(sOcean, sBoats);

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
    sky.position.copy(camera.position); stars.position.copy(camera.position);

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
